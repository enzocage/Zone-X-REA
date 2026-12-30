"""Browser integration test. Serve the app with an isolated levels/ directory."""
import json
import shutil
import tempfile
import threading
import unittest
from contextlib import ExitStack
from functools import partial
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError

from playwright.sync_api import sync_playwright
from build_bundle import standalone_html
from studio import EditorHandler, ROOT, ThreadingHTTPServer


class QuietHandler(EditorHandler):
    def log_message(self, *args):
        pass


class StudioTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.folder = Path(cls.tmp.name)
        for name in ("index.html", "orbit.html", "assets", "css", "src"):
            (cls.folder / name).symlink_to(ROOT / name)
        handler = partial(QuietHandler, directory=cls.folder)
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        cls.origin = f"http://127.0.0.1:{cls.server.server_port}"
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.tmp.cleanup()

    def test_bad_writes(self):
        for origin, expected in (("https://example.org", 403), (self.origin, 422)):
            req = Request(self.origin + "/api/levels", data=b"{}",
                          headers={"Origin": origin, "Content-Type": "application/json"})
            with self.assertRaises(HTTPError) as error:
                urlopen(req, timeout=5)
            self.assertEqual(error.exception.code, expected)

    def test_preview_access(self):
        """Check the preview's forwarded Host and Origin locally, with no external listener."""
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text("Zone X")
            (root / "orbit.html").write_text("Orbit")
            (root / "internal.html").write_text("private")
            (root / "src").mkdir()
            (root / "src" / "app.js").write_text("const app = true")
            host = "studio.example.invalid"
            handler = partial(QuietHandler, directory=root)
            with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, ExitStack() as cleanup:
                server.preview_host = host
                threading.Thread(target=server.serve_forever, daemon=True).start()
                cleanup.callback(server.shutdown)
                base = f"http://127.0.0.1:{server.server_port}"
                headers = {"Host": host, "Origin": "https://" + host, "Content-Type": "application/json"}
                for uri in ("/", "/?editor", "/orbit.html", "/src/app.js"):
                    with urlopen(Request(base + uri, headers=headers), timeout=5) as res:
                        self.assertEqual(res.status, 200)
                tiles = [1] * (62 * 32)
                tiles[63:65] = [11, 22]
                zone = {"playfield_bytes": tiles, "colors": [1, 2, 3, 4], "title": "Test",
                        "player_start": {"x": 1, "y": 1}, "exit_pos": {"x": 2, "y": 1}}
                data = json.dumps(zone).encode()
                with urlopen(Request(base + "/api/levels", data, headers), timeout=5) as res:
                    self.assertEqual(res.status, 201)
                    saved = json.load(res)["path"]
                self.assertEqual(json.loads((root / saved).read_text()), zone)
                for uri, extra, body, code in (
                    ("/", {"Host": "wrong.example.invalid"}, None, 403),
                    ("/" + saved, {}, None, 404),
                    ("/src/", {}, None, 404),
                    ("/internal.html", {}, None, 404),
                    ("/api/levels", {"Origin": "http://" + host}, data, 403),
                    ("/api/levels", {"Origin": "https://wrong.example.invalid"}, data, 403),
                ):
                    with self.assertRaises(HTTPError) as error:
                        urlopen(Request(base + uri, body, headers | extra), timeout=5)
                    self.assertEqual(error.exception.code, code)

    def test_standalone_offline(self):
        """Use an opaque origin with no server, shared storage or network."""
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                         args=["--disable-webgl"])
            page = browser.new_page(offline=True)
            requests, workers, errors = [], [], []
            page.on("request", lambda req: requests.append(req.url))
            page.on("worker", lambda worker: workers.append(worker.url))
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.set_content(standalone_html())
            page.keyboard.press("Space")
            page.wait_for_function("zoneXApp.state.currentScreenMode === 'ingame'")
            page.click("#btn-open-editor")
            page.wait_for_selector("#suggestions button.active")
            self.assertEqual(page.locator("#suggestions button").count(), 3)
            self.assertFalse(page.is_visible(".brand .orbit-launch"))
            self.assertFalse(page.is_visible("#btn-editor-orbit"))
            self.assertFalse(page.is_visible("#repo-save"))
            self.assertFalse(page.is_visible("#autosave"))
            page.click("#solve")
            page.wait_for_function("!document.querySelector('#solve').disabled")
            page.locator("#timeline").press("End")
            self.assertIn("Ziel erreicht", page.inner_text("#inventory"))
            self.assertEqual(len(workers), 2)
            self.assertTrue(all(url.startswith("blob:") for url in workers + requests))
            self.assertEqual(errors, [])
            browser.close()

    def test_play_without_webgl(self):
        """Cloud Chrome can disable WebGL. Check the visible playfield, not just the HUD."""
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                         args=["--disable-webgl"])
            page = browser.new_page(viewport={"width": 1180, "height": 757})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(self.origin)
            page.wait_for_selector("#atari-canvas.viewport-2d-full")
            self.assertEqual(page.input_value("#ui-render-mode"), "classic_2d")
            self.assertFalse(page.is_visible("#btn-open-mesh-studio"))
            for width in (1024, 1180, 1280, 1364):
                page.set_viewport_size({"width": width, "height": 757})
                self.assertTrue(page.evaluate("""() => {
                    const stage = document.querySelector('#crt-container').getBoundingClientRect();
                    const start = document.querySelector('#btn-console-start').getBoundingClientRect();
                    return stage.width > 400 && stage.top < innerHeight / 2 &&
                           (innerWidth < 1080 || start.bottom <= innerHeight);
                }"""), width)
            page.click("#btn-console-start")
            page.wait_for_function("zoneXApp.state.currentScreenMode === 'ingame'")
            self.assertTrue(page.evaluate("""() => {
                const c = document.querySelector('#atari-canvas');
                const pixels = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
                return c.clientWidth > 400 && c.clientHeight > 240 &&
                       new Set(new Uint32Array(pixels.buffer)).size > 3;
            }"""))
            self.assertIn("KLASSIK 2D",page.inner_text("#ui-zone-banner"))
            page.click("#btn-open-editor")
            page.wait_for_selector("#suggestions button.active")
            page.click("#btn-editor-play")
            page.wait_for_selector("#atari-canvas.viewport-2d-full")
            self.assertTrue(page.evaluate("!!zoneXApp.engine.activeCustomZone"))
            self.assertEqual(errors, [])
            browser.close()

    def test_editor(self):
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                         args=["--enable-unsafe-swiftshader"])
            p = browser.new_page(viewport={"width": 1280, "height": 720})
            errors = []
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.goto(self.origin + "/?editor")
            p.wait_for_selector("#suggestions button.active")
            self.assertEqual(p.locator("#suggestions button").count(), 3)
            self.assertEqual(p.locator("#editor-palette button").count(), 23)
            p.click("#suggestions button:nth-child(2)")
            p.check("#show-path")
            p.click("#next")
            self.assertEqual(p.input_value("#timeline"), "1")
            p.locator("#timeline").press("End")
            self.assertIn("Ziel erreicht", p.inner_text("#inventory"))
            p.select_option("#speed","40")
            p.click("#run")
            p.wait_for_function("document.querySelector('#timeline').valueAsNumber < 50")
            p.wait_for_function("document.querySelector('#timeline').valueAsNumber >= 2")
            p.click("#run")
            p.click("#try")
            p.keyboard.press("Space")
            p.click("#try")
            for field, value in (("level-width", "13"), ("level-height", "9"), ("complexity", "0")):
                p.fill("#" + field, value)
            p.click("#btn-editor-random")
            p.wait_for_function("document.querySelector('#editor-status').textContent.startsWith('13 × 9')")
            p.click("#solve")
            p.wait_for_function("!document.querySelector('#solve').disabled")
            self.assertIn("Lösbar", p.inner_text("#solve-state"))
            p.fill("#level-name", "Probe / Test")
            p.click("#btn-editor-save-slot")
            with p.expect_download() as downloaded:
                p.click("#btn-editor-export")
            export = downloaded.value.path()
            zone = json.loads(export.read_text())
            self.assertEqual(zone["area"], {"width": 13, "height": 9})
            self.assertTrue(set(zone["playfield_bytes"]) <= {0, 1, 6, 11, 16, 22})
            p.click("#btn-editor-clear")
            p.click("#slot-load")
            self.assertEqual(p.input_value("#level-name"), zone["title"])
            p.set_input_files("#editor-file-import", {
                "name": "invalid.json", "mimeType": "application/json", "buffer": b"{}"
            })
            p.wait_for_function("document.querySelector('#studio-message').textContent.includes('fehlgeschlagen')")
            self.assertEqual(p.input_value("#level-name"), zone["title"])
            p.click("#btn-editor-clear")
            p.set_input_files("#editor-file-import", export)
            p.wait_for_function("document.querySelector('#studio-message').textContent.includes('JSON geladen')")
            with p.expect_response("**/api/levels") as req:
                p.click("#repo-save")
            self.assertEqual(req.value.status, 201)
            path = self.folder / req.value.json()["path"]
            self.assertEqual(path.parent, self.folder / "levels")
            self.assertEqual(zone, json.loads(path.read_text()))
            p.check("#autosave")
            p.click('[data-tile="4"]')
            with p.expect_response("**/api/levels") as auto:
                p.locator("#editor-canvas").click(position={"x": 10, "y": 10})
            p.uncheck("#autosave")
            other = self.folder / auto.value.json()["path"]
            self.assertNotEqual(path, other)
            self.assertEqual(json.loads(other.read_text())["playfield_bytes"][0], 4)
            self.assertEqual(json.loads(path.read_text()), zone)
            p.click("#undo")
            self.assertEqual(p.evaluate("zoneXApp.levelEditor.zone.playfield_bytes[0]"), 1)
            p.click("#redo")
            self.assertEqual(p.evaluate("zoneXApp.levelEditor.zone.playfield_bytes[0]"), 4)
            for template in range(1, 23):
                p.select_option("#editor-template-select", str(template))
                self.assertEqual(p.inner_text("#studio-message"), "Vorlage geladen.", template)
            p.click("#slot-load")
            for width in (390, 1024, 1280):
                p.set_viewport_size({"width":width, "height":800})
                self.assertTrue(p.evaluate("""[...document.querySelectorAll(
                    '#editor-modal,.studio-controls,.studio-results'
                )].every(e=>e.scrollWidth<=e.clientWidth+1)"""), width)
            p.locator("#btn-editor-play").dispatch_event("click")
            self.assertTrue(p.evaluate("""zoneXApp.state.currentScreenMode === 'ingame'
              && zoneXApp.engine.activeCustomZone.title === 'Probe / Test'
              && !!zoneXApp.renderer.gl"""))
            self.assertEqual(errors, [])
            browser.close()


if __name__ == "__main__":
    unittest.main()
