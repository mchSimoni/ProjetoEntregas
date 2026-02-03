"""\nServiço responsável por integrar com Google Maps (com modo mock para testes):
- Geocoding de endereços
- Distance Matrix para obter distâncias / tempos

Observações:
- Requer variável de ambiente `GOOGLE_MAPS_API_KEY`.
- Modo mock está ATIVADO para demonstração (descomente `USE_MOCK` para desativar).
"""
from typing import List
import requests
import urllib.parse
from models import Location

# ========== MODO MOCK PARA DEMONSTRAÇÃO ==========
USE_MOCK = True  # Mude para False quando tiver a chave API ativa

MOCK_LOCATIONS = {
    "Av. Paulista, 1000, São Paulo, SP": Location(
        address="Avenida Paulista, 1000 - Bela Vista, São Paulo - SP, 01311-100, Brasil",
        lat=-23.5615,
        lng=-46.6560
    ),
    "Rua da Consolação, 200, São Paulo, SP": Location(
        address="Rua da Consolação, 200 - Centro, São Paulo - SP, 01302-000, Brasil",
        lat=-23.5510,
        lng=-46.6504
    ),
    "Praça da Sé, São Paulo, SP": Location(
        address="Praça da Sé - Centro, São Paulo - SP, 01001-900, Brasil",
        lat=-23.5505,
        lng=-46.6333
    ),
    "Avenida Ibirapuera, São Paulo, SP": Location(
        address="Avenida Ibirapuera - Vila Mariana, São Paulo - SP, Brasil",
        lat=-23.5891,
        lng=-46.6710
    ),
}

def mock_distance_matrix(origins: List[Location], destinations: List[Location]):
    """Simula matriz de distâncias (em metros) usando distância euclidiana aproximada."""
    matrix = []
    for origin in origins:
        row = []
        for dest in destinations:
            lat_diff = abs(origin.lat - dest.lat)
            lng_diff = abs(origin.lng - dest.lng)
            # Aproximação: ~111 km por grau de latitude/longitude em SP
            dist_km = ((lat_diff**2 + lng_diff**2)**0.5) * 111
            dist_m = int(dist_km * 1000)
            duration_s = int((dist_km / 40) * 3600)  # Assumindo 40 km/h
            row.append({"distance": dist_m, "duration": duration_s})
        matrix.append(row)
    return matrix

class MapsService:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.geocode_url = "https://maps.googleapis.com/maps/api/geocode/json"
        self.distance_url = "https://maps.googleapis.com/maps/api/distancematrix/json"

    def geocode_address(self, address: str) -> Location:
        """Geocodifica um endereço e retorna `Location` com endereço formatado e lat/lng."""
        if USE_MOCK:
            if address in MOCK_LOCATIONS:
                return MOCK_LOCATIONS[address]
            return Location(address=address, lat=-23.55, lng=-46.65)  # Coordenada padrão SP
        
        params = {"address": address, "key": self.api_key}
        resp = requests.get(self.geocode_url, params=params)
        data = resp.json()
        if data.get("status") != "OK":
            raise Exception(f"Geocoding failed: {data.get('status')}")
        r = data["results"][0]
        loc = r["geometry"]["location"]
        return Location(address=r.get("formatted_address", address), lat=loc["lat"], lng=loc["lng"])

    def distance_matrix(self, origins: List[Location], destinations: List[Location]):
        """Retorna matriz NxM com dicionários {'distance': meters, 'duration': seconds}.
        Usa lat,lng como coordenadas (mais robusto que usar string de endereço).
        """
        if USE_MOCK:
            return mock_distance_matrix(origins, destinations)
        
        origins_str = "|".join([f"{o.lat},{o.lng}" for o in origins])
        dests_str = "|".join([f"{d.lat},{d.lng}" for d in destinations])
        params = {"origins": origins_str, "destinations": dests_str, "key": self.api_key, "units": "metric"}
        resp = requests.get(self.distance_url, params=params)
        data = resp.json()
        if data.get("status") not in ("OK", None):
            raise Exception(f"Distance Matrix failed: {data.get('status')}")
        matrix = []
        for row in data.get("rows", []):
            row_elems = []
            for el in row.get("elements", []):
                if el.get("status") != "OK":
                    row_elems.append({"distance": float("inf"), "duration": float("inf")})
                else:
                    row_elems.append({
                        "distance": el["distance"]["value"],
                        "duration": el["duration"]["value"]
                    })
            matrix.append(row_elems)
        return matrix

    def make_directions_link(self, origin: str, destination: str, waypoints: str = "") -> str:
        """Gera um link do Google Maps Directions com waypoints (string separada por |)."""
        base = "https://www.google.com/maps/dir/?api=1"
        params = {"origin": origin, "destination": destination}
        if waypoints:
            params["waypoints"] = waypoints
        # URL encode values
        return base + "&" + "&".join(f"{k}={urllib.parse.quote(v)}" for k, v in params.items())
