"""Korant Online V51 — yerel ve yalnızca bu bilgisayara açık Astra adayı."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
import webbrowser
if __name__ == '__main__':
    game = Path(__file__).resolve().parent/'oyun'
    with ThreadingHTTPServer(('127.0.0.1', 3497), partial(SimpleHTTPRequestHandler,directory=str(game))) as server:
        url = 'http://127.0.0.1:3497/'
        print('Astra • '+url+' • Çıkmak için Ctrl+C')
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
