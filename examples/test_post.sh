#!/usr/bin/env bash
# Exemplo de chamada usando curl
# Certifique-se de rodar o servidor: uvicorn main:app --reload
curl -X POST "http://127.0.0.1:8000/rota/gerar" \
  -H "Content-Type: application/json" \
  -d @examples/sample_request.json
