#!/usr/bin/env python3
"""
The designer's page, for the website's mock Open WebUI

Takes the designer out of event-function/theme_designer_pro_event.py as it
serves it, and writes it to docs/assets/mock/designer.json. The Themes tabs in
the mock's Settings run it, with docs/assets/mock/designer.js in place of the
server, so what they show is the designer itself and never a copy that falls
behind.

Run by CI on every push to main. Here it is needed once after a change of the
function, to see it in the mock:

    python3 scripts/mock-designer.py

It needs no package: the two names the function imports are stood in for.
"""

import importlib.util
import json
import pathlib
import re
import sys
import tempfile
import types

ROOT = pathlib.Path(__file__).resolve().parent.parent
FUNCTION = ROOT / "event-function" / "theme_designer_pro_event.py"
OUT = ROOT / "docs" / "assets" / "mock" / "designer.json"

# What the mock fills in when it opens the page
SAVED, LIBRARY, FONT, HEAD = "@mock:saved@", "@mock:library@", "@mock:font@", "@mock:head@"

# What needs a page with an address, which a sandboxed frame hasn't, and how often each is there
OWN_LINES = {
    "if (!/(?:^|&)embed=settings(?:&|$)/.test(location.search.slice(1))) return;": ("", 1),
    "        location.reload();\n": ("        window.__reopen();\n", 1),
    ", location.origin)": (", 'https://open-webui.invalid')", 3),
}


def module(name, **names):
    sys.modules[name] = types.ModuleType(name)
    sys.modules[name].__dict__.update(names)


class BaseModel:
    """As much of pydantic's as the function's settings need"""

    def __init_subclass__(cls):
        cls.model_fields = {name: types.SimpleNamespace(annotation=kind, default=getattr(cls, name)) for name, kind in cls.__annotations__.items()}

    def __init__(self, **values):
        self.__dict__.update(values)


def load(folder):
    """The function as Open WebUI would load it, with its settings at their defaults"""
    module("pydantic", BaseModel=BaseModel, Field=lambda default=None, **_: default)
    module("open_webui")
    module("open_webui.utils")
    module("open_webui.utils.json_codec", JSONCodec=types.SimpleNamespace(dumps=json.dumps, loads=json.loads))
    module("open_webui.env", DATA_DIR=folder, STATIC_DIR=folder, FRONTEND_BUILD_DIR=folder, REDIS_KEY_PREFIX="mock", WEBUI_SECRET_KEY="mock")
    spec = importlib.util.spec_from_file_location("theme_designer_pro_event", FUNCTION)
    function = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(function)
    return function


def main():
    sys.dont_write_bytecode = True
    with tempfile.TemporaryDirectory() as folder:
        function = load(folder)
        valves = function.Valves()
        function.OPEN_WEBUI_FONT = FONT
        admin = function.render_designer(function.INSTANCE, valves, SAVED, True, LIBRARY)
        personal = function.render_designer(function.Scope("mock"), valves, SAVED, True, LIBRARY)
    # The two are nearly the same: the pieces that both have are kept once
    pieces, numbers = [], {}

    def numbered(page):
        for name in (SAVED, LIBRARY):
            if page.count(json.dumps(name)) != 1:
                sys.exit(f"The designer's page should have a place for {name} once")
        for line, (instead, times) in OWN_LINES.items():
            if page.count(line) != times:
                sys.exit(f"The designer's page should have this {times} times and has it {page.count(line)} times: {line.strip()}")
            page = page.replace(line, instead)
        page = page.replace("<head>", "<head>" + HEAD, 1)
        out = []
        for piece in re.split(r"(?=<script|<head>|<body )", page):
            if piece not in numbers:
                numbers[piece] = len(pieces)
                pieces.append(piece)
            out.append(numbers[piece])
        return out

    data = {"version": function.VERSION, "admin": numbered(str(admin)), "personal": numbered(str(personal)), "pieces": pieces}
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            sys.exit(f"{OUT.relative_to(ROOT)} is not the page of the event function as it is now. Run: npm run build:designer")
        return
    OUT.write_text(text, encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)}: version {function.VERSION}, {OUT.stat().st_size // 1024} KB")


main()
