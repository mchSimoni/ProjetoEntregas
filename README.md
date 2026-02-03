# Roteirização de Entregas (FastAPI)

API simples para gerar rotas de entregas usando Google Maps.

## Setup rápido

1. Copie `.env.example` para `.env` e coloque sua chave `GOOGLE_MAPS_API_KEY`:
   ```
   GOOGLE_MAPS_API_KEY=sua_chave_aqui
   ```

2. Crie um ambiente virtual e instale dependências:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Rodar localmente:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

   Ou simplesmente:
   ```bash
   python main.py
   ```

## Endpoint

**POST /rota/gerar**

Recebe JSON com `origem` (string de endereço) e `destinos` (lista de endereços).

### Request
```json
{
  "origem": "Av. Paulista, 1000, São Paulo, SP",
  "destinos": [
    "Rua da Consolação, 200, São Paulo, SP",
    "Praça da Sé, São Paulo, SP",
    "Avenida Ibirapuera, São Paulo, SP"
  ]
}
```

### Response
```json
{
  "rota": [
    {
      "endereco": "Rua da Consolação, 200 - Centro, São Paulo - SP, 01302-000, Brasil",
      "lat": -23.551,
      "lng": -46.6504
    },
    {
      "endereco": "Praça da Sé - Centro, São Paulo - SP, 01001-900, Brasil",
      "lat": -23.5505,
      "lng": -46.6333
    },
    {
      "endereco": "Avenida Ibirapuera - Vila Mariana, São Paulo - SP, Brasil",
      "lat": -23.5891,
      "lng": -46.671
    }
  ],
  "distancia_km": 9.207,
  "tempo_min": 13.8,
  "google_maps_url": "https://www.google.com/maps/dir/?api=1&origin=..."
}
```

## Interfaces Web

Após rodar o servidor, acesse:

- **Swagger UI**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc

## Testing

Execute o script de teste:
```bash
python examples/test_post.py
```

Ou via curl:
```bash
curl -X POST "http://127.0.0.1:8000/rota/gerar" \
  -H "Content-Type: application/json" \
  -d @examples/sample_request.json
```

## Configuração do Google Maps API

Para usar com sua chave real:

1. Crie um projeto no [Google Cloud Console](https://console.cloud.google.com)
2. Habilite as APIs:
   - **Geocoding API**
   - **Distance Matrix API**
3. Crie uma chave de API (tipo: API key)
4. Coloque a chave no arquivo `.env`
5. Edite `services/maps_service.py` e mude `USE_MOCK = False` para usar a API real

## Modo Mock

Por padrão, o serviço roda em **MODO MOCK** para demonstração (sem chamar Google Maps).
Para desativar o mock e usar a API real, edite `services/maps_service.py`:

```python
USE_MOCK = False  # Desativar mock
```

## Estrutura

```
.
├── main.py                      # Aplicação FastAPI
├── routes.py                    # Definição de rotas
├── models.py                    # Modelos Pydantic (request/response)
├── services/
│   ├── maps_service.py         # Integração com Google Maps (com mock)
│   └── route_optimizer.py       # Algoritmo de otimização (Nearest Neighbor)
├── examples/
│   ├── sample_request.json     # Exemplo de payload
│   ├── test_post.py            # Script de teste em Python
│   └── test_post.sh            # Script de teste em Bash
├── requirements.txt             # Dependências Python
├── .env                         # Variáveis de ambiente (não commitr)
├── .env.example                 # Template de .env
└── README.md                    # Este arquivo
```

## Notas

- O serviço usa algoritmo **Nearest Neighbor** para otimizar a rota (vizinho mais próximo).
- Estrutura pensada para evoluir com:
  - **Autenticação** (JWT, API keys)
  - **Cobrança** (integração com Stripe/PayPal)
  - **Persistência** (banco de dados para histórico de rotas)
  - **Melhorias de algoritmo** (TSP solver, OSRM, etc.)

## Licença

Livre para usar e modificar.

