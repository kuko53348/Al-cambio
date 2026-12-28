#!/bin/bash
set -e
PORT="${PORT:-8000}"
DIR="$(cd "$(dirname "$0")" && pwd)"

# Sirve la app y proxyea el endpoint oficial del BCC por el mismo origen.
# Así el navegador no se enfrenta al CORS de api.bc.gob.cu y el proxy puede
# enviar un User-Agent/navegador y cachear la respuesta.
exec python3 - "$DIR" "$PORT" <<'PY'
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

DIRECTORY = sys.argv[1]
PORT = int(sys.argv[2])
BCC_BASE = 'https://api.bc.gob.cu/v1'
CACHE_TTL = 10
_cache = {'at': 0, 'body': None}
USER_AGENT = (
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
    '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        if self.path.startswith('/api/bc/'):
            self.proxy_bcc()
            return
        # SPA fallback: /cambio, /contador y /ajustes son rutas del cliente.
        # Sin esto, un refresco o un enlace directo en esas rutas da 404.
        route = urllib.parse.urlsplit(self.path).path
        accepts_html = 'text/html' in (self.headers.get('Accept') or '')
        if (
            route != '/'
            and accepts_html
            and not os.path.exists(os.path.join(DIRECTORY, route.lstrip('/')))
        ):
            self.path = '/index.html'
        super().do_GET()

    def do_OPTIONS(self):
        if self.path.startswith('/api/bc/'):
            self.send_response(204)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Accept, Content-Type')
            self.end_headers()
        else:
            super().do_OPTIONS()

    def proxy_bcc(self):
        parsed = urllib.parse.urlsplit(self.path)
        suffix = parsed.path[len('/api/bc'):]
        target = BCC_BASE + suffix
        if parsed.query:
            target += '?' + parsed.query

        now = time.time()
        if _cache['body'] and now - _cache['at'] < CACHE_TTL:
            self.send_json(200, _cache['body'], {'X-Cache': 'hit'})
            return

        request = urllib.request.Request(
            target,
            headers={
                'User-Agent': USER_AGENT,
                'Accept': 'application/json',
                'Referer': 'https://www.bc.gob.cu/',
                'Accept-Encoding': 'identity',
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                body = response.read()
            _cache['at'] = time.time()
            _cache['body'] = body
            self.send_json(200, body, {'X-Cache': 'miss'})
        except Exception as error:
            if _cache['body']:
                self.send_json(200, _cache['body'], {'X-Cache': 'stale', 'Error': str(error)})
            else:
                self.send_json(502, {'error': 'No se pudo consultar el BCC', 'detail': str(error)})

    def send_json(self, status, body, extra_headers=None):
        data = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'public, max-age=60')
        self.send_header('Access-Control-Allow-Origin', '*')
        for key, value in (extra_headers or {}).items():
            self.send_header(key, value)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format, *args):
        print(f'{self.address_string()} - {format % args}')


if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    print(f'Al cambio en http://127.0.0.1:{PORT}/')
    print(f'Sirviendo {DIRECTORY}')
    print('Proxy BCC: /api/bc/tasas-de-cambio/activas')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY