"""
Servidor HTTP simples para servir o frontend
Execute com: python -m http.server 8080 --directory frontend
"""
import http.server
import socketserver
import os
from pathlib import Path

PORT = 8080
FRONTEND_DIR = Path(__file__).parent / 'frontend'

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Headers para PWA
        self.send_header('Service-Worker-Allowed', '/')
        self.send_header('Cache-Control', 'public, max-age=3600')
        super().end_headers()

    def do_GET(self):
        # Redirecionar raiz para index.html
        if self.path == '/':
            self.path = '/index.html'
        return super().do_GET()

if __name__ == '__main__':
    os.chdir(FRONTEND_DIR)
    with socketserver.TCPServer(('', PORT), MyHTTPRequestHandler) as httpd:
        print(f'🚀 Servidor rodando em http://127.0.0.1:{PORT}')
        print(f'📁 Servindo arquivos de: {FRONTEND_DIR}')
        print(f'🎯 Abra http://127.0.0.1:{PORT} no seu navegador')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\n⛔ Servidor interrompido.')
