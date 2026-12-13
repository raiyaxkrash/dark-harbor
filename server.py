"""Optional, dependency-free shared case journal for a private LAN."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import secrets
import socket
import threading
import time
from urllib.parse import urlsplit
import webbrowser

ROOT = Path(__file__).resolve().parent
PAGES = {"/" + name: ROOT / name for name in ("index.html", "cases.js", "stories.js", "city.js", "details.js", "secrets.js", "town3d.js", "noir.css", "game.js", "style.css")}
PAGES["/"] = ROOT / "index.html"
for asset in (ROOT / "assets").iterdir():
    if asset.suffix in {".svg", ".webp", ".woff2", ".js"}:
        PAGES["/assets/" + asset.name] = asset
rooms = {}
mutex = threading.Lock()


def local_ip():
    try:
        # Ask the OS which local interface it uses, without sending a packet.
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("192.0.2.1", 9))
            return sock.getsockname()[0]
    except OSError:
        return socket.gethostbyname(socket.gethostname())


def merge(state, changes):
    if type(changes.get("trail")) is int:
        state["trail"] = max(state["trail"], min(3, changes["trail"]))
    if changes.get("extra") is True:
        state["extra"] = True
    if type(changes.get("side")) is int:
        state["side"] = max(state["side"], min(4, changes["side"]))
    for field in ("city", "seen", "read", "asked", "links"):
        values = changes.get(field, [])
        if not isinstance(values, list):
            continue
        for item in values[:120]:
            if field == "city":
                valid = type(item) is int and 0 <= item < 108
            elif field == "seen":
                valid = type(item) is int and 0 <= item < 8
            elif field == "links":
                valid = type(item) is int and 0 <= item < 4
            elif field == "asked":
                valid = isinstance(item, str) and re.fullmatch(r"[0-9]{1,2}-[0-2]", item)
            else:
                valid = isinstance(item, str) and re.fullmatch("[a-z]{1,24}", item)
            if valid and item not in state[field] and len(state[field]) < 120:
                state[field].append(item)
    notes = changes.get("notes", [])
    if isinstance(notes, list):
        existing = {n["id"] for n in state["notes"]}
        for note in reversed(notes[:100]):
            if not isinstance(note, dict) or not all(isinstance(note.get(k), str) for k in ("id", "date", "text")):
                continue
            if note["id"] not in existing and len(state["notes"]) < 100:
                state["notes"].insert(0, {k: note[k][:limit] for k, limit in (("id", 64), ("date", 30), ("text", 3000))})
                existing.add(note["id"])
    if changes.get("solved") is True:
        state["solved"] = True


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def send_data(self, body, mime="application/json", status=200):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store" if mime == "application/json" else "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in PAGES:
            file = PAGES[path]
            mime = {".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2"}.get(file.suffix, mimetypes.guess_type(file.name)[0])
            return self.send_data(file.read_bytes(), mime or "application/octet-stream")
        self.room_request(path)

    def do_POST(self):
        path = urlsplit(self.path).path
        if re.fullmatch(r"/api/new/[0-8]", path):
            token = secrets.token_urlsafe(15)
            with mutex:
                rooms[token] = {"case": int(path[-1]), "players": {}, "data": dict(city=[], side=0, trail=0, extra=False, seen=[], read=[], asked=[], links=[], notes=[], solved=False)}
            return self.send_data({"id": token})
        self.room_request(path)

    def room_request(self, path):
        token = path.rsplit("/", 1)[-1]
        if path != "/api/room/" + token or token not in rooms:
            return self.send_data({}, status=404)
        body = None
        if self.command == "POST":
            try:
                size = int(self.headers.get("Content-Length", 0))
                if not 0 < size <= 1500000:
                    raise ValueError()
                body = json.loads(self.rfile.read(size))
                if not isinstance(body, dict) or not isinstance(body.get("data"), dict):
                    raise ValueError()
            except (ValueError, UnicodeError):
                return self.send_data({}, status=400)
        with mutex:
            room = rooms[token]
            now = time.monotonic()
            if body is not None:
                room["players"][str(body.get("player", ""))[:50]] = now
                merge(room["data"], body["data"])
            room["players"] = {p: ts for p, ts in room["players"].items() if now - ts < 12}
            payload = json.dumps({"case": room["case"], "online": len(room["players"]),
                                  "invite": self.server.base + "/#room=" + token,
                                  "data": room["data"]}, ensure_ascii=False).encode()
        self.send_data(payload)


if __name__ == "__main__":
    test = os.environ.get("HARBOR_TEST") == "1"
    host = "127.0.0.1" if test else "0.0.0.0"
    with ThreadingHTTPServer((host, 0), Handler) as server:
        server.base = "http://%s:%s" % (host if test else local_ip(), server.server_port)
        print(server.base, flush=True)
        if not test:
            print("Keep this window open while playing. Press Ctrl+C to stop.")
            webbrowser.open("http://127.0.0.1:%s/" % server.server_port)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass




