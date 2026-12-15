#!/usr/bin/env python3
"""Open the exported HTML with a private, read-only view of Spotify for macOS."""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import secrets
import subprocess
import time
from urllib.parse import urlsplit
import webbrowser

# Query a running app only. Don't launch Spotify, start music or read a
# playlist. Private files, podcasts, ads and paused tracks have no metadata.
SCRIPT = r"""
function run() {
  const app = Application('Spotify');
  if (!app.running()) return '{}';
  if (app.playerState() !== 'playing') return '{"playing":false}';
  const track = app.currentTrack();
  const match = /^spotify:track:([a-zA-Z0-9]{22})$/.exec(track.id());
  if (!match) return '{"playing":false}';
  return JSON.stringify({playing:true, id:match[1], title:track.name(), artist:track.artist()});
}
"""


def playing():
    try:
        raw = subprocess.check_output(
            ['/usr/bin/osascript', '-l', 'JavaScript', '-e', SCRIPT],
            stderr=subprocess.DEVNULL, timeout=4)
        return json.loads(raw)
    except (OSError, subprocess.SubprocessError, ValueError):
        return {}


def preview(file, launch):
    if not file.exists():
        raise SystemExit('Put mental-palace-entrance.html beside this launcher and try again.')
    source = file.read_bytes()
    marker = b'<meta name="palace-now-playing" content="">'
    if marker not in source:
        raise SystemExit('This preview needs the sitting room version of the HTML.')
    feed = '/preview-' + secrets.token_urlsafe(27)
    page = source.replace(marker, marker[:-2] + feed.encode() + b'">', 1)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def do_GET(self):
            if self.headers.get('Host') != host:
                return self.send_error(403)
            route = urlsplit(self.path).path
            if route == feed:
                # The capability lives only in this page in RAM. Reject direct
                # navigation and never expose the feed via cross-origin requests.
                if (self.headers.get('Sec-Fetch-Site', 'same-origin') != 'same-origin'
                        or self.headers.get('Sec-Fetch-Dest', 'empty') != 'empty'
                        or self.headers.get('Origin', origin) != origin):
                    return self.send_error(403)
                body = json.dumps(playing()).encode()
                kind = 'application/json'
            elif route == '/' or route.startswith(('/play/', '/catalog/')):
                body, kind = page, 'text/html'
            else:
                self.send_response(204)
                self.end_headers()
                return
            self.server.last_seen = time.monotonic()
            self.send_response(200)
            self.send_header('Content-Type', kind + '; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Referrer-Policy', 'no-referrer')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
            self.send_header('Content-Security-Policy', "frame-ancestors 'self'")
            self.end_headers()
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass

    # A speculative browser connection or a pending Spotify permission
    # prompt must not hold up the whole page on a refresh.
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        server.last_seen = time.monotonic()
        server.timeout = 2
        host = '127.0.0.1:' + str(server.server_port)
        origin = 'http://' + host
        print('Listening room  •  Spotify on this Mac only', flush=True)
        print('Closing this window stops the preview. It also stops after 30 minutes idle.')
        if launch:
            webbrowser.open(origin + '/')
        else:
            print(origin, flush=True)
        try:
            while time.monotonic() - server.last_seen < 1800:
                server.handle_request()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    script = Path(__file__).resolve()
    desktop = script.with_name('mental-palace-entrance.html')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', nargs='?', type=Path,
                        default=desktop if desktop.exists() else Path.home() / 'Downloads/mental-palace-entrance.html')
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    preview(args.file, not args.no_browser)
