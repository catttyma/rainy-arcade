"""Static dev server (no cache). POST /__shot/<name> stores a capture, POST /__log/<name> its report."""
import http.server, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, 'shots')

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256  # the default of 5 refuses parallel module loads
    daemon_threads = True

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_POST(self):
        m = re.fullmatch(r'/__(shot|log)/([\w-]{1,80})', self.path)
        n = int(self.headers.get('Content-Length', 0))
        # Only same-origin pages may write, and only modest sizes.
        if not m or n > 30_000_000 or self.headers.get('Origin') != f"http://{self.headers.get('Host')}":
            self.send_error(400); return
        os.makedirs(SHOTS, exist_ok=True)
        path = os.path.join(SHOTS, m[2] + ('.jpg' if m[1] == 'shot' else '.log'))
        with open(path + '.part', 'wb') as f: f.write(self.rfile.read(n))
        os.replace(path + '.part', path)
        self.send_response(204); self.end_headers()
    def log_message(self, *a): pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5326
    print(f'http://127.0.0.1:{port}/', flush=True)
    Server(('127.0.0.1', port), H).serve_forever()
