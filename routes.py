"""
Definição das rotas FastAPI.
Endpoint principal: POST /rota/gerar
"""
from fastapi import APIRouter, HTTPException
import os
from dotenv import load_dotenv
from typing import List
from models import RouteRequest, RouteResponse, RouteStep, Location
from services.maps_service import MapsService
from services.route_optimizer import nearest_neighbor_route

# Carrega variáveis de ambiente
load_dotenv()

router = APIRouter()

@router.post("/rota/gerar", response_model=RouteResponse)
def gerar_rota(request: RouteRequest):
    """Gera rota ordenada a partir da origem e lista de endereços de destino.

    Fluxo:
    1. Geocodifica origem e destinos
    2. Solicita Distance Matrix para todos os pontos (origem + destinos)
    3. Usa Nearest Neighbor para ordenar
    4. Soma distâncias/tempos e gera link do Google Maps
    """
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Google Maps API key not configured")

    maps = MapsService(api_key)

    try:
        origin_loc: Location = maps.geocode_address(request.origem)
        dest_locs: List[Location] = [maps.geocode_address(d) for d in request.destinos]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    points = [origin_loc] + dest_locs

    # Obtem matriz de distâncias (metros) e durações (segundos)
    matrix = maps.distance_matrix(points, points)

    # Calcula ordem usando NN (índice 0 = origem)
    order = nearest_neighbor_route(matrix)

    # Constrói rota ordenada (exclui a origem na lista de passos)
    rota_steps: List[RouteStep] = []
    for idx in order[1:]:
        p = points[idx]
        rota_steps.append(RouteStep(endereco=p.address, lat=p.lat, lng=p.lng))

    # Soma totais
    total_meters = 0.0
    total_seconds = 0.0
    for i in range(len(order) - 1):
        e = matrix[order[i]][order[i + 1]]
        total_meters += e.get("distance", 0)
        total_seconds += e.get("duration", 0)

    distancia_km = round(total_meters / 1000.0, 3)
    tempo_min = round(total_seconds / 60.0, 1)

    # Link para Google Maps
    origin_str = origin_loc.address
    destination_str = rota_steps[-1].endereco if rota_steps else origin_str
    waypoints = "|".join([r.endereco for r in rota_steps[:-1]]) if len(rota_steps) > 1 else ""
    google_maps_url = maps.make_directions_link(origin_str, destination_str, waypoints)

    return RouteResponse(
        rota=rota_steps,
        distancia_km=distancia_km,
        tempo_min=tempo_min,
        google_maps_url=google_maps_url,
    )
