import requests
import json

url = "http://127.0.0.1:8000/rota/gerar"
with open("examples/sample_request.json","r",encoding="utf-8") as f:
    payload = json.load(f)

resp = requests.post(url, json=payload)
print("Status:", resp.status_code)
try:
    print(json.dumps(resp.json(), ensure_ascii=False, indent=2))
except Exception:
    print(resp.text)
