import os
import sys
from dotenv import load_dotenv
load_dotenv()

# Validar importação básica
try:
    from services.maps_service import MapsService
    from services.route_optimizer import nearest_neighbor_route
    from models import RouteRequest, Location
    print("✓ Imports OK")
except Exception as e:
    print(f"✗ Erro de import: {e}")
    sys.exit(1)

# Testar geocoding
try:
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    print(f"✓ API Key carregada: {api_key[:10]}...")
    
    maps = MapsService(api_key)
    origin = maps.geocode_address("Av. Paulista, 1000, São Paulo, SP")
    print(f"✓ Geocoding OK: {origin.address} ({origin.lat}, {origin.lng})")
except Exception as e:
    print(f"✗ Erro geocoding: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n✓ Tudo OK! Servidor pode rodar.")
