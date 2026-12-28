#!/usr/bin/env python3
"""
Quick checks of the Launcher, without an Open WebUI

Loads the Launcher with stand-ins for what it imports and tries what a chat
can't easily show: that no text keeps its checks busy, that it opens the
designer where the event function serves it, and that Open WebUI can read its
header and its tools' parameters. The rest is in e2e.js.

Usage:
  python3 tests/launcher/check.py
  LAUNCHER_FILE=<path> python3 tests/launcher/check.py

Needs nothing but Python.
"""

import ast
import asyncio
import importlib.util
import inspect
import json
import os
import re
import signal
import sys
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LAUNCHER = Path(os.environ.get("LAUNCHER_FILE") or ROOT / "launcher/theme_designer_pro_launcher.py")
FUNCTION = ROOT / "event-function/theme_designer_pro_event.py"
CATALOG = ROOT / "bundles/canvas-fx-all.json"

served = {}  # what the stand-in for the network answers, by address
proxied = {}  # whether the request for it would go through the server's proxy


class Page:
    def __init__(self, content="", headers=None):
        self.content = content


class Answer:
    """An aiohttp session, and what it gets, in one."""

    def __init__(self, *_, **settings):
        self.settings = settings

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_):
        pass

    def get(self, url):
        self.url = url
        proxied[url] = self.settings.get("trust_env") is True
        return self

    def raise_for_status(self):
        pass

    async def text(self):
        return served[self.url]


def load():
    stand_ins = {
        "fastapi": {}, "fastapi.responses": {"HTMLResponse": Page},
        "open_webui": {}, "open_webui.env": {"VERSION": "0.14.3", "WEBUI_SECRET_KEY": "tests"},
        "pydantic": {"BaseModel": type("BaseModel", (), {}), "Field": lambda default, description: default},
        "aiohttp": {"ClientSession": Answer, "ClientTimeout": Answer},
    }
    for name, holds in stand_ins.items():
        sys.modules[name] = types.ModuleType(name)
        vars(sys.modules[name]).update(holds)
    spec = importlib.util.spec_from_file_location("launcher", LAUNCHER)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


launcher = load()
tests = []


def test(name):
    return lambda run: tests.append((name, run))


def differ(found, wanted, what):
    if found != wanted:
        raise AssertionError(f"{what}: {found!r}, not {wanted!r}")


HEADER = "/**\n * Title: Pond\n * Description: Water\n */\n"
HANDLER = "self.onmessage = (e) => { if (e.data.type === 'init') c.getContext('2d'); if (e.data.type === 'resize') draw(); };\n"
SETTINGS = "".join(f"const {name} = 1; // (0-3)\n" for name in ("SPEED", "COUNT", "SIZE", "GLOW"))


@test("no text keeps a check busy: everybody on the server would wait for it")
def _():
    def full(piece, before="", after="", size=39_000):
        return before + piece * ((size - len(before + after)) // len(piece)) + after

    pieces = ["(", "((", "a(", " (", " ", "\n", "/*", "/* ", "*/", "//", "Title:", "Title: x ", "Description:", "/** Title: x ",
              "Title: x Description: x ", "onmessage ", "window ", "import ", "addEventListener( ", "const A ", "1", "0.", "1e1", "'", '"', "\\"]
    texts = [("_title", full(p, "Title: ")) for p in pieces]
    for p in pieces:
        texts += [("_check_animation", text) for text in (
            full(p, "/** "), full(p, HEADER), full(p, HEADER + "const A = ", "x\n" + HANDLER), full(p, HEADER + HANDLER), full(p, HEADER + SETTINGS + HANDLER))]
    css = ["(", "{", "}", "/*", " ", '"', "'", "\\", "\\a", "url(", 'url("', 'url("data:a")', "image-set(", 'image-set("a",', "src( ", "expression ", "a ", '"a" ']
    texts += [("_check_css", full(p, before, size=16_000)) for p in css for before in ("", "a{b:", "a{b:url(", "a{b:image-set(")]

    def ring(*_):
        raise TimeoutError
    signal.signal(signal.SIGALRM, ring)
    for name, text in texts:
        signal.setitimer(signal.ITIMER_REAL, 0.5)
        try:
            getattr(launcher, name)(text)
        except TimeoutError:
            raise AssertionError(f"{name} took over half a second for {text[:70]!r}...") from None
        finally:
            signal.setitimer(signal.ITIMER_REAL, 0)


@test("an animation needs its header, and its settings may be any number, switch or color")
def _():
    good = HEADER + SETTINGS + HANDLER
    differ(launcher._check_animation(good), "", "a good one")
    for header in ("", "/* Title: a\n Description: b */\n", "/** Title: a */\n// Description: b\n", "/** Description: b\n Title: a */\n", "/** Title: a\n Description: */\n"):
        if "header block" not in launcher._check_animation(good.replace(HEADER, header)):
            raise AssertionError(f"accepted with the header {header!r}")
    for value in ("0", "12", ".5", "1.25", "-3", "1e3", "1.5e-3", "true", "false", "'#fff'", '"#a1b2c3"'):
        differ(bool(launcher.SETTING_LINE.match(f"const A = {value};")), True, f"a setting of {value}")
    for value in ("1.", "1.2.3", "--1", "1e", "x", "'red'", "1 + 1"):
        differ(bool(launcher.SETTING_LINE.match(f"const A = {value};")), False, f"a setting of {value}")
    for text in ("// document\n", "/* document */", "/* a */ /* window.x */", "const GLYPHS = '/*';\n"):
        differ(launcher._check_animation(good + text), "", f"a good one with {text!r}")
    template = (ROOT / "skills/theme-designer-pro/templates/animation.js").read_text(encoding="utf-8")
    differ(launcher._check_animation(template), "", "the skill's template")
    differ(launcher._title("Title: Koi Pond (WebGL)\n"), "Koi Pond", "a title")


@test("the designer's address is the one the event function serves")
def _():
    tree = ast.parse(FUNCTION.read_text(encoding="utf-8"))
    source = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "route_base")
    scope = {"re": re, "warn_once": lambda *_: None, "ROUTE_PATH": "/api/v1/theme-designer"}
    exec(compile(ast.Module([source], []), "route_base", "exec"), scope)
    tool = launcher.Tools()
    for address in ("/api/v1/theme-designer", "/api/v1/theme-designer/", "/themes", "themes", "/api/v1/themes", "/api/v1/x/me", "/me", "", "/",
                    "https://example.test/x", "javascript:alert(1)", '/x"><script>alert(1)</script>', "/a b?c=d#e", "//example.test"):
        tool.valves.designer_url = address
        served_at = scope["route_base"](types.SimpleNamespace(designer_url=address))
        differ(tool._designer_url(False), served_at, f"the address for {address!r}")
        differ(tool._designer_url(True, "a&b"), served_at + "?scope=me&apply=a%26b", f"the address for {address!r}, with more")


@test("a script from another catalog runs isolated, and one from ours as it is. Both come through the server's proxy")
def _():
    ours = launcher.Tools().valves.canvas_catalog_url
    script = HEADER + HANDLER
    served.update({url: json.dumps({"canvas_presets": [{"name": "Pond", "script": script}]}) for url in (ours, "https://example.test/fx.json")})
    for url in served:
        tool = launcher.Tools()
        tool.valves.canvas_catalog_url = url
        (_, _, found), _ = asyncio.run(tool._animation("pond"))
        differ(found, script if url == ours else "/* tdp:isolated */\n" + script, f"the script from {url}")
        differ(proxied[url], True, f"{url} is asked for through the server's proxy")


@test("the designer opens in a chat at every Iframe Scale")
def _():
    for scale, shown in ((1.0, 1.0), (0.8, 0.8), (0, 1), (-1, 0.1), (float("nan"), 0.1), (float("inf"), 4)):
        tool = launcher.Tools()
        tool.valves.iframe_scale = scale
        page, _ = asyncio.run(tool.open_theme_designer())
        if f"transform: scale({shown});" not in page.content:
            raise AssertionError(f"scale {scale} isn't shown as {shown}")


@test("Open WebUI reads every parameter's description, and the header")
def _():
    for name in ("open_theme_designer", "create_theme"):
        run = getattr(launcher.Tools, name)
        named = [p for p in inspect.signature(run).parameters if p != "self" and not p.startswith("__")]
        # As parse_docstring in Open WebUI's utils/tools.py finds them
        differ(re.findall(r"^\s*:param (\w+):\s*\S", run.__doc__, re.M), named, f"the parameters {name} describes")
    # ... and extract_frontmatter in its utils/plugin.py reads the header by the line
    header = LAUNCHER.read_text(encoding="utf-8").split('"""')[1].strip().split("\n")
    if other := [line for line in header if not re.match(r"[a-z_]+: \S", line)]:
        raise AssertionError(f"lines of the header that are lost: {other}")


failed = 0
for name, run in tests:
    try:
        run()
    except Exception as e:
        failed += 1
        print(f"❌ {name}\n   {type(e).__name__}: {e}")
print(f"{'❌' if failed else '✅'} The Launcher: {len(tests) - failed} of {len(tests)} checks passed")
sys.exit(bool(failed))
