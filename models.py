from typing import List
from pydantic import BaseModel

# Request model: origem e lista de destinos (endereços livres)
class RouteRequest(BaseModel):
    origem: str
    destinos: List[str]

# Local com coordenadas e endereço formatado
class Location(BaseModel):
    address: str
    lat: float
    lng: float

# Passo da rota (destino ordenado)
class RouteStep(BaseModel):
    endereco: str
    lat: float
    lng: float

# Resposta da API
class RouteResponse(BaseModel):
    rota: List[RouteStep]
    distancia_km: float
    tempo_min: float
    google_maps_url: str
