"""
Simple local server for Sangita Scanner.
Usage:
  python server.py            # HTTP on http://localhost:8080
  python server.py --port 9000
"""
import argparse
import http.server
import socket
import socketserver
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        # Ensure proper MIME types for ES modules & PWA manifest
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


def get_lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('8.8.8.8', 80))
            return s.getsockname()[0]
    except OSError:
        return '127.0.0.1'


def main():
    parser = argparse.ArgumentParser(description='Serve Sangita Scanner web application')
    parser.add_argument('--host', default='0.0.0.0')
    parser.add_argument('--port', type=int, default=8080)
    args = parser.parse_args()

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer((args.host, args.port), QuietHandler) as httpd:
        lan_ip = get_lan_ip()
        print(f'Sangita Scanner running at:')
        print(f'  Desktop: http://localhost:{args.port}/')
        print(f'  LAN:     http://{lan_ip}:{args.port}/')
        print('  (Note: mobile browsers require HTTPS or localhost for live camera stream; on HTTP LAN you can use "Upload / Phone Camera Photo".)')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nShutting down.')


if __name__ == '__main__':
    main()
