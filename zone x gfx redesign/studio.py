"""Zone X studio with append-only JSON saves. Local by default."""
import argparse
import json
import os
import re
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parent
LIMIT = 256 * 1024


def valid_level(data):
    if not isinstance(data, dict):
        return False
    tiles, colors = data.get("playfield_bytes"), data.get("colors")
    area = data.get("area", {"width": 62, "height": 32})
    if not isinstance(area, dict):
        return False
    w, h = area.get("width"), area.get("height")
    if type(w) is not int or type(h) is not int or not (13 <= w <= 62 and 9 <= h <= 32):
        return False
    if not isinstance(tiles, list) or len(tiles) != 62 * 32 or any(
        type(t) is not int or not 0 <= t <= 31 or ((i % 62 >= w or i // 62 >= h) and t != 1)
        for i, t in enumerate(tiles)
    ):
        return False
    if not isinstance(colors, list) or len(colors) != 4 or any(
        type(c) is not int or not 0 <= c <= 255 for c in colors
    ):
        return False
    for name, tile in (("player_start", 11), ("exit_pos", 22)):
        point = data.get(name)
        if not isinstance(point, dict):
            return False
        x, y = point.get("x"), point.get("y")
        if type(x) is not int or type(y) is not int or not (0 <= x < w and 0 <= y < h):
            return False
        shared = point == data.get("exit_pos") and point == data.get("player_start")
        if tiles[y * 62 + x] not in ((11, 22) if shared else (tile,)):
            return False
    return isinstance(data.get("title"), str) and len(data["title"]) <= 60


def save_level(data, directory):
    slug = re.sub("[^a-z0-9]+", "-", data["title"].lower()).strip("-") or "level"
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    name = f"{slug}-{stamp}-{uuid4().hex[:8]}.json"
    payload = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode()
    if len(payload) > LIMIT:
        raise ValueError("Too large")
    directory.mkdir(exist_ok=True)
    # Anchor creation in a real directory, rejecting links and existing filenames.
    folder = os.open(directory, os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        fd = os.open(name, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o644, dir_fd=folder)
        with os.fdopen(fd, "wb") as file:
            file.write(payload)
    finally:
        os.close(folder)
    return "levels/" + name


class EditorHandler(SimpleHTTPRequestHandler):
    def expected_origin(self):
        port = self.server.server_port
        host = self.headers.get("Host", "")
        if self.client_address[0] == "127.0.0.1" and host in (f"127.0.0.1:{port}", f"localhost:{port}"):
            return "http://" + host
        preview = getattr(self.server, "preview_host", None)
        if preview and host == preview:
            return "https://" + preview
        return None

    def send_head(self):
        if getattr(self.server, "preview_host", None):
            if not self.expected_origin():
                return self.send_error(403)
            # Share the game assets, never directory listings, saved levels or server code.
            root = Path(self.directory).resolve()
            target = Path(self.translate_path(self.path)).resolve()
            if target == root:
                target = (root / "index.html").resolve()
            if not target.is_file() or not (
                target in (root / "index.html", root / "orbit.html") or
                any(target.is_relative_to(root / name) for name in ("src", "css", "assets"))
            ):
                return self.send_error(404)
        return super().send_head()

    def do_POST(self):
        origin = self.expected_origin()
        if not origin or self.headers.get("Origin") != origin:
            return self.send_error(403)
        if self.path != "/api/levels":
            return self.send_error(404)
        if self.headers.get_content_type() != "application/json":
            return self.send_error(415)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= LIMIT:
                return self.send_error(413)
            data = json.loads(self.rfile.read(size))
            if not valid_level(data):
                return self.send_error(422)
            path = save_level(data, Path(self.directory) / "levels")
        except (ValueError, RecursionError):
            return self.send_error(400)
        except OSError:
            return self.send_error(500)
        response = json.dumps({"path": path}).encode()
        self.send_response(201)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--preview-host", help="Exact hostname of an authenticated Cloud HTTP preview")
    args = parser.parse_args()
    if args.preview_host is not None and not re.fullmatch(
        r"(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", args.preview_host
    ):
        parser.error("--preview-host requires a single DNS hostname without scheme, wildcard, port or path")
    bind = "0.0.0.0" if args.preview_host else "127.0.0.1"
    with ThreadingHTTPServer((bind, args.port), partial(EditorHandler, directory=ROOT)) as server:
        server.preview_host = args.preview_host
        print(f"Zone X Studio · http://127.0.0.1:{server.server_port}/?editor", flush=True)
        server.serve_forever()
