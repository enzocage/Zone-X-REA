"""
build_bundle.py
Combines the clean ES6 modules under `zone x gfx redesign/src/` into
`zone x gfx redesign/src/bundle/zonex_gfx_redesign.bundle.js` so `index.html`
works both via HTTP server and directly via `file://` without CORS limits.
Pass --standalone Zone-X.html to include the game, styles and worker in one file.
"""

import argparse
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
MODULE_ORDER = [
    "config/Constants.js",
    "config/TileCatalog.js",
    "models/LevelMap.js",
    "models/GameState.js",
    "levels/BonusLevelPack.js",
    "audio/PokeyAudioSynthesizer.js",
    "audio/FmSynthesizerEngine.js",
    "graphics/AtariDisplayRenderer.js",
    "graphics/MeshGeometryBuilder.js",
    "graphics/SmoothAnimationTracker.js",
    "graphics/WebGL3DMeshRenderer.js",
    "engine/InputController.js",
    "engine/GameEngine.js",
    "editor/Puzzle.js",
    "editor/Generator.js",
    "editor/StudioView.js",
    "editor/LevelEditorController.js",
    "app/ZoneXApp.js",
]
WORKER_MODULES = [
    "config/Constants.js",
    "models/LevelMap.js",
    "editor/Puzzle.js",
    "editor/Generator.js",
    "editor/SearchWorker.js",
]


def bundle(modules) -> str:
    src_dir = ROOT / "src"
    parts = ['(function () {\n  "use strict";\n']

    for rel in modules:
        text = (src_dir / rel).read_text(encoding="utf-8")
        text = re.sub(
            r'^\s*import\s+[\s\S]*?from\s+["\'].*?["\'];?\s*$',
            "",
            text,
            flags=re.MULTILINE,
        )
        text = re.sub(
            r"^\s*export\s+(default\s+)?",
            "",
            text,
            flags=re.MULTILINE,
        )
        parts.append(
            f"  // =========================================================================\n"
            f"  // Module: {rel}\n"
            f"  // =========================================================================\n"
            f"{text}\n"
        )

    parts.append("})();\n")
    return "\n".join(parts)


def standalone_html() -> str:
    """Package only the app's static resources, never local saves or server files."""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = html.replace("<body>", "<body data-standalone>")
    for css in ("css/style.css", "css/studio.css"):
        style = (ROOT / css).read_text(encoding="utf-8")
        html = html.replace(f'<link rel="stylesheet" href="{css}">', f"<style>\n{style}\n</style>")
    assets = (ROOT / "assets/zonex_rom_bundle.js").read_text(encoding="utf-8")
    worker = bundle(WORKER_MODULES)
    app = bundle(MODULE_ORDER)
    if any("</script" in source.lower() for source in (assets, worker, app)):
        raise ValueError("An inline script contains a closing script tag")
    html = html.replace('<script src="assets/zonex_rom_bundle.js"></script>',
                        f"<script>\n{assets}\n</script>")
    html = html.replace('<script src="src/bundle/zonex_gfx_redesign.bundle.js"></script>',
                        f'<script type="text/plain" id="standalone-worker">\n{worker}\n</script>\n'
                        f"<script>\n{app}\n</script>")
    if '<script src=' in html or 'rel="stylesheet"' in html:
        raise ValueError("Standalone HTML still references an external script or stylesheet")
    return html


def build(standalone=None) -> None:
    if standalone is not None:
        out_path = standalone
        if out_path.suffix.lower() != ".html" or out_path.resolve() == ROOT / "index.html":
            raise ValueError("Choose a separate .html output file")
        out_path.write_text(standalone_html(), encoding="utf-8")
    else:
        out_path = ROOT / "src" / "bundle" / "zonex_gfx_redesign.bundle.js"
        out_path.write_text(bundle(MODULE_ORDER), encoding="utf-8")
    print(f"[BUILD OK] Generated {out_path} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--standalone", type=pathlib.Path, metavar="FILE.html")
    build(parser.parse_args().standalone)
