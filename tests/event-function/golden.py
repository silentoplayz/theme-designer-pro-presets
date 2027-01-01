#!/usr/bin/env python3
"""
Golden check for the Theme Designer Pro event function

Runs the function's pure code over every gallery theme and the theme format's
fixtures and compares what comes out with the golden files in golden/, so a
refactor that changes behavior fails here.

Three parts of the function are run as they are, from the function file as Open
WebUI loads it:

- the designer page's scripts (theme import, the CSS generator, sanitizers, the
  contrast report, the Canvas FX settings parser), in headless Chrome
- the script on every page: the CSS it puts on a sign-in page and an app page,
  and its other pure helpers, in a page of its own
- the Python delivery path: saving a theme and what /theme.css, /state.json and
  /static/custom.css serve, for every combination of the valves it reads

rules.txt holds one section per bug fixed before, named by its rule: what the
fix makes the function do, on the smallest input that shows it. Where the
effect only shows on a page, the whole script of every page or the whole
designer page runs against a stand-in for the server.

A section keeps its name when a function is renamed, so some are called after a
function that has another name now.

Usage:
  python3 tests/event-function/golden.py            # check
  python3 tests/event-function/golden.py --update   # write the golden files
  python3 tests/event-function/golden.py --promises # only those, in a second
  FUNCTION_FILE=<path> python3 tests/event-function/golden.py

Needs node, Google Chrome and playwright-core (npm install --no-save
playwright-core@1.56.1), and pydantic for Python.
"""

import asyncio
import difflib
import hashlib
import importlib.util
import itertools
import json
import logging
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import types
import warnings
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FUNCTION_FILE = Path(os.environ.get("FUNCTION_FILE") or ROOT / "event-function" / "theme_designer_pro_event.py")
GOLDEN = Path(os.environ.get("GOLDEN_DIR") or HERE / "golden")
HARNESS = HERE / "golden-harness.js"
MODES = ("dark", "light", "oled", "her")


class Missing(AttributeError):
    """A name this check uses is gone from the function file."""


# ── Loading the function ──

def load_function(path, data_dir):
    """Imports the function file as Open WebUI would, with the open_webui
    modules it imports replaced by stubs: JSONCodec is the json module, and
    open_webui.env points DATA_DIR at a temporary folder."""
    def stub(name, **attrs):
        mod = types.ModuleType(name)
        mod.__dict__.update(attrs)
        sys.modules[name] = mod

    class JSONCodec:
        dumps = staticmethod(json.dumps)
        loads = staticmethod(json.loads)

    stub("open_webui")
    stub("open_webui.utils")
    stub("open_webui.utils.json_codec", JSONCodec=JSONCodec)
    stub("open_webui.env", DATA_DIR=str(data_dir), STATIC_DIR=str(data_dir), FRONTEND_BUILD_DIR=str(data_dir),
         REDIS_KEY_PREFIX="golden", WEBUI_SECRET_KEY="golden")
    spec = importlib.util.spec_from_file_location("function_theme_designer_pro", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)

    def gone(name):
        raise Missing(f"the function file no longer has {name}")
    module.__getattr__ = gone  # Python asks this for a name the module doesn't have
    return module


def designer_scripts(tdp):
    """The designer page as it is served, less everything but its scripts, and
    less the last of those, which starts the designer. The others do nothing
    but define their part."""
    page = tdp.render_designer(tdp.INSTANCE, tdp.Valves(), None, False)
    told = re.search(r'<script id="owui-valve-config">.*?</script>', page, re.S)
    if not told:
        raise Missing("the designer page no longer has the script owui-valve-config, which tells the others the settings")
    scripts, start = tdp.scripts_for(False), tdp.SCRIPT_TAG.fill(CODE=tdp.Source(tdp.START_JS))
    if not scripts.endswith(start):
        raise Missing("START_JS is no longer the last script of the designer page")
    return told.group() + scripts.removesuffix(start)


def page_script(tdp, **valves):
    """The script of every page as an app page gets it: the instance theme on,
    nothing saved in it."""
    return tdp.render_loader(tdp.page_facts(True, tdp.Valves(**valves), None))


def page_parts(tdp):
    """The same script, which holds all its parts in one function, with a
    return in front of the lines that start them: it hands four parts to the
    page and does nothing else."""
    parts = "\n".join(tdp.LOADER_PARTS) + "\nreturn Object.assign(window, { Worn, Look, Pictures, CanvasContext });\n"
    facts = tdp.page_facts(True, tdp.Valves(allow_personal_themes=False), None)
    return "<script>" + tdp.LOADER.fill(PAGE=facts, ELEMENTS=tdp.ELEMENTS, WRAPS=tdp.WRAPS, PARTS=tdp.Source(parts)) + "</script>"


# ── Inputs ──

def theme_inputs():
    files = sorted((ROOT / "themes").glob("*.json")) + sorted((ROOT / "tests" / "theme-format" / "fixtures").glob("*.json"))
    out = []
    for f in files:
        rel = f.relative_to(ROOT).as_posix()
        ident = ("fixture-" if "fixtures" in rel else "") + f.stem
        out.append({"id": ident, "file": rel, "data": json.loads(f.read_text(encoding="utf-8"))})
    return out


def run_harness(job):
    with tempfile.TemporaryDirectory() as tmp:
        job_path = Path(tmp) / "job.json"
        out_path = Path(tmp) / "out.json"
        job_path.write_text(json.dumps(job), encoding="utf-8")
        proc = subprocess.run(["node", str(HARNESS), str(job_path), str(out_path)], cwd=ROOT,
                              capture_output=True, text=True)
        if proc.returncode == 2:
            raise Missing(proc.stderr.strip())
        if proc.returncode != 0:
            raise RuntimeError(f"golden-harness.js failed:\n{proc.stderr}{proc.stdout}")
        return json.loads(out_path.read_text(encoding="utf-8"))


# ── Writing outputs down ──

def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def elide(value):
    """Strings over 400 characters (Canvas FX scripts, custom CSS) as their
    length and hash; the CSS they produce is kept in full elsewhere."""
    if isinstance(value, str) and len(value) > 400:
        return f"<{len(value)} chars, sha256 {sha(value)}>"
    if isinstance(value, list):
        return [elide(v) for v in value]
    if isinstance(value, dict):
        return {k: elide(v) for k, v in value.items()}
    return value


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(", ", ": "))


def pretty(value):
    return json.dumps(elide(value), ensure_ascii=False, indent=2)


def delta(text, refs):
    """text described against the closest of refs ([(name, text)]): '= ref'
    when equal, otherwise the lines it removes (by range), adds and changes."""
    best = None
    for ref_name, ref in refs:
        if text == ref:
            return f"= {ref_name}"
        out = [f"{ref_name}, changed:"]
        a, b = ref.split("\n"), text.split("\n")
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if tag in ("delete", "replace"):
                out.append(f"- lines {i1 + 1}-{i2} ({i2 - i1}): {a[i1][:100]!r} .. {a[i2 - 1][:100]!r}")
            if tag in ("insert", "replace"):
                out.extend("+ " + line for line in b[j1:j2])
        desc = "\n".join(out)
        if best is None or len(desc) < len(best):
            best = desc
    return best


def patch(old, new, path=""):
    """Every path where two JSON values differ."""
    if isinstance(old, dict) and isinstance(new, dict):
        out = []
        for k in list(old) + [k for k in new if k not in old]:
            p = f"{path}.{k}" if path else k
            if k not in new:
                out.append(f"{p}: removed")
            elif k not in old:
                out.append(f"{p}: added {js(elide(new[k]))}")
            else:
                out.extend(patch(old[k], new[k], p))
        return out
    if old != new or type(old) is not type(new):
        return [f"{path}: {js(elide(old))} -> {js(elide(new))}"]
    return []


# ── The Python half ──

def text_of(sent):
    """The text of an answer, or None when there is none."""
    return sent and sent.body


def sections_as_sent(tdp, sections, valves):
    """A theme's CSS sections less what the valves switch off."""
    return {**sections, "structural": tdp.css_as_sent(sections["structural"], valves, tdp.INSTANCE)}


def python_theme(tdp, data_dir, theme):
    """Save a theme the way the save route does, then everything the
    delivery routes serve for it under every valve combination."""
    out = {}
    css, sections, state = theme["css"], theme["sections"], theme["state"]
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    tdp.store_theme(tdp.INSTANCE, css, sections, state)
    out["python: _css_balanced"] = f"css {tdp.is_balanced(css)}, custom section {tdp.is_balanced(sections['custom'])}"

    valves = tdp.Valves()
    sent = sections_as_sent(tdp, sections, valves)
    for k in tdp.SECTIONS:
        out[f"python: _postprocess_sections default valves: {k}"] = delta(sent[k], [(f"designer {k}", sections[k])])
    processed = tdp.css_as_sent(css, valves, tdp.INSTANCE)
    joined = "".join(sent[k] for k in tdp.SECTIONS)
    out["python: _postprocess_css default valves"] = delta(
        processed, [("its _postprocess_sections, joined", joined), ("designer css", css)])
    out["python: /theme.css default valves"] = delta(
        text_of(tdp.delivered("theme.css", tdp.INSTANCE, valves)) or "none", [("_postprocess_css", processed)])
    fragment, safe = custom_css(tdp, valves)
    out["python: _safe_subset_css default valves"] = delta(safe, [("vars + custom", sections["vars"] + sections["custom"])])
    out["python: _custom_css_fragment default valves"] = delta(fragment, [("_safe_subset_css", safe)])

    # Enable Canvas FX off drops the clearing of canvas-only modes
    valves = tdp.Valves(enable_canvas_fx=False)
    no_fx = sections_as_sent(tdp, sections, valves)
    out["python: _postprocess_sections canvas_fx=off default valves: structural"] = delta(
        no_fx["structural"], [("structural of default valves", sent["structural"])])
    out["python: /theme.css canvas_fx=off default valves"] = delta(
        text_of(tdp.delivered("theme.css", tdp.INSTANCE, valves)), [("its _postprocess_sections, joined", "".join(no_fx[k] for k in tdp.SECTIONS))])

    for canvas, auth in itertools.product((True, False), (True, False)):
        pair = f"canvas_fx={'on' if canvas else 'off'} auth_theming={'on' if auth else 'off'}"
        valves = tdp.Valves(enable_canvas_fx=canvas, enable_auth_page_theming=auth)
        text = text_of(tdp.delivered("state.json", tdp.INSTANCE, valves))
        if text is None:
            out[f"python: /state.json {pair} default valves"] = "none"
            continue
        data = json.loads(text)
        # Byte for byte: compact JSON, its keys in this order, and the
        # contents described below
        compact = json.dumps(data, ensure_ascii=False, separators=(",", ":")) == text or json.dumps(data, separators=(",", ":")) == text
        lines = [("compact JSON" if compact else f"not compact JSON, sha256 {sha(text)}") + ", keys " + " ".join(data)]
        if "_cssSections" in data:
            got, want = data.pop("_cssSections"), sections_as_sent(tdp, sections, valves)
            label = "default valves" if want == sent else "canvas_fx=off default valves"
            lines.append(f"_cssSections = _postprocess_sections {label}" if got == want
                         else f"_cssSections differs from _postprocess_sections {label}: " + js(patch(want, got)))
        lines.append(f"rest = changes to the saved state, {pair}")
        out[f"python: /state.json changes to the saved state, {pair}"] = "\n".join(patch(json.loads(state), data)) or "state otherwise unchanged"
        out[f"python: /state.json {pair} default valves"] = "\n".join(lines)
    out["python: _strip_canvas_scripts"] = "\n".join(patch(json.loads(state), json.loads(tdp.for_first_paint(state))) or ["unchanged"])

    # Themes saved before the designer sent sections
    tdp.delete_file(tdp.INSTANCE.file("sections"))
    out["python: no sections file: _safe_subset_css default valves"] = delta(
        custom_css(tdp, tdp.Valves())[1], [("_safe_subset_css default valves", safe), ("vars + custom", sections["vars"] + sections["custom"])])
    out["python: no sections file: /state.json"] = delta(text_of(tdp.delivered("state.json", tdp.INSTANCE, tdp.Valves())) or "none", [("saved state", state)])
    return out


def custom_css(tdp, valves):
    """This function's part of custom.css, with its two marks and without."""
    part = text_of(tdp.delivered("custom.css", tdp.INSTANCE, valves)) or ""
    start, end = tdp.CSS_MARKS
    return part, part.removeprefix(start + "\n").removesuffix("\n" + end)


# When something was kept, in the name it got
def undated(text):
    return re.sub(r"[0-9]{8}-[0-9]{6}(-[0-9]+)?", "STAMP", str(text))


def kept_library(page):
    """The name of the damaged library a designer page tells of, or None."""
    return json.loads(re.search(r"__THEME_PRO_CONFIG__=(.*?);window", page).group(1))["libraryKeptAs"]


def python_units(tdp, data_dir):
    out = {}
    cases = ["", "{", "}", "a { b }", "a { /* } */ }", 'a { content: "}" }', "a { content: '\\'}' }", '"\nx"', "/* open",
             'a { content: "open }', "a {} }", "@media x { a { b: c } }"]
    out["_css_balanced"] = "\n".join(f"{js(c)} -> {tdp.is_balanced(c)}" for c in cases)
    # Only inside the structural block: a stray marker elsewhere can't widen the match
    flat = ('/*[OWUI_VARS_START]*/\nhtml.dark { --a"/*[OWUI_CLEAR_CANVAS_START]*/": red; }\n/*[OWUI_VARS_END]*/\n'
            '/*[OWUI_STRUCTURAL_START]*/\nbody { a: b }\n/*[OWUI_CLEAR_CANVAS_START]*/\n.app { c: d }\n/*[OWUI_CLEAR_CANVAS_END]*/\n'
            '/*[OWUI_CLEAR_CANVAS_GRADIENT_START]*/\n.app { e: f }\n/*[OWUI_CLEAR_CANVAS_GRADIENT_END]*/\n/*[OWUI_STRUCTURAL_END]*/\n'
            '/*[OWUI_CUSTOM_START]*/\n/*[OWUI_CLEAR_CANVAS_END]*/ .x { g: h }\n/*[OWUI_CUSTOM_END]*/\n')
    out["_drop_canvas_clearing"] = tdp.without_canvas_clearing(flat)

    def state_as_sent(state, **valves):
        return tdp.state_as_sent(state, None, tdp.Valves(**valves), tdp.INSTANCE)
    states = ['{"dark": {"canvasEnabled": true, "canvasScript": "x", "canvasShowAuth": true, "canvasAuthOnly": true}, "light": 5}',
              "not json", "[1]", '{"her": {"canvasScript": ""}}', "[" * 5000 + "]" * 5000,
              '{"dark": {"themeShowAuth": true}, "_hiddenBackgrounds": {"auth": {"url": "/x"}, "chat": 50}}',
              '{"_hiddenBackgrounds": 5}', '{"_cssSections": {"vars": "x"}, "oled": {"canvasScript": "y"}}']
    for name, change in (("_strip_canvas_from_state", lambda s: state_as_sent(s, enable_canvas_fx=False)),
                         ("_strip_auth_from_state", lambda s: state_as_sent(s, enable_auth_page_theming=False)),
                         ("_strip_canvas_scripts", tdp.for_first_paint)):
        out[name] = "\n".join(f"{js(s[:100])} -> {js(change(s)[:300])}" for s in states)
    for flag in (True, False):
        sent = [(s, state_as_sent(s, enable_canvas_fx=flag, enable_auth_page_theming=not flag)) for s in states + ["", None]]
        out[f"_postprocess_state canvas_fx={flag} auth_theming={not flag}"] = "\n".join(
            f"{js(s and s[:100])} -> {js(text and text[:300])}" for s, text in sent)
    # Uploaded pictures saved under another Designer Url, served at the current
    # one. (state, current base, personal); bases ending in /me must stay whole.
    def hb(**pictures):
        return json.dumps({"_hiddenBackgrounds": {k: {"source": "url", "url": u} for k, u in pictures.items()}})
    td, me = "/api/v1/theme-designer", "/api/v1/td/me"
    uploads = [
        (hb(auth="/api/v1/old/auth-background?v=1", pages="/api/v1/a/b/page-background?v=2"), td, False),
        (hb(pages=td + "/page-background?v=3"), td, False),
        (hb(pages="https://x/api/v1/a/page-background?v=4", auth="/api/v1/a/auth-background"), td, False),
        ('{"_hiddenBackgrounds": {"auth": "x-background?"}}', td, False), ('[1, "-background?"]', td, False),
        ("not json -background?", td, False),
        (hb(pages=me + "/page-background?v=5", auth=me + "/auth-background?v=5"), me, False),
        (hb(pages="/api/v1/old/me/page-background?v=6", auth="/api/v1/old/me/auth-background?v=6"), td, False),
        (hb(pages="/api/v1/a/me/page-background?v=7"), td, True),
        (hb(pages=me + "/me/page-background?v=8"), me, True),
        (hb(pages=me + "/page-background?v=9"), me, True),
        (hb(pages="/api/v1/old/me/me/page-background?v=10", auth="/api/v1/old/auth-background?v=10"), td, True),
        (hb(pages="/api/v1/old/page-background?v=11"), td, True),
        (hb(pages=td + "/page-background?v=12"), td, True),
        (hb(pages="/api/v1/a/b/page-background?v=13", auth="/api/v1/a/b/auth-background?v=13"), "/api/v1/x", True),
    ]

    def rebased(state, base, personal):
        # Two of the bases are none that Designer URL can give
        with mock.patch.object(tdp, "route_base", lambda valves: base):
            return tdp.deliver_state(state, None, tdp.Valves(), tdp.Scope("u1") if personal else tdp.INSTANCE)
    out["_rebase_uploads"] = "\n".join(f"{js(s)} at {b}{' personal' if p else ''} -> {js(rebased(s, b, p))}"
                                        for s, b, p in uploads)
    routes = ["/api/v1/theme-designer", "/api/v1/x/", "themes", "/themes", "/api/v1/a b<c>", "/api/v2/x", "",
              "/api/v1/td/me", "/api/v1/me/", "me", "/api/v1/me/x", "/api/v1/home"]
    out["_get_route_base"] = "\n".join(f"{js(r)} -> {js(tdp.route_base(tdp.Valves(designer_url=r)))}" for r in routes)
    out["_user_dir_name"] = "\n".join(f"{js(u)} -> {Path(tdp.Scope(u).folder).name}" for u in
                                      ["8c1e1c2a-1b2c-4d5e-9f00-123456789abc", "a/b", "../x", "", "x" * 65, "ok_id-1"])
    out["asset_strip_block"] = "\n".join(js(tdp.asset_strip_block(c, "/*S*/", "/*E*/")) for c in
                                         ["a/*S*/x/*E*/\nb/*S*/y/*E*/c", "a/*S*/x", "plain", "/*S*//*E*//*S*/z/*E*/\n"])
    # The shared-asset registry: a file on disk with a stale block, fragments
    # out of order, one failing and one empty
    static = Path(data_dir)
    for name, text in (("loader.js", "disk();\n/*A-S*/old/*A-E*/\n"), ("custom.css", ".disk{}\n/*A-S*/old/*A-E*/\n")):
        (static / name).write_text(text, encoding="utf-8")
    app = types.SimpleNamespace(state=types.SimpleNamespace())

    def boom():
        raise ValueError("x")
    for path in (tdp.LOADER_PATH, tdp.CUSTOM_CSS_PATH):
        bucket = tdp.asset_fragments(app, path)
        bucket["function_b"] = {"start": "/*B-S*/", "end": "/*B-E*/", "js": lambda: "/*B-S*/b()/*B-E*/", "order": 100}
        bucket["function_a"] = {"start": "/*A-S*/", "end": "/*A-E*/", "js": lambda: "  /*A-S*/a()/*A-E*/  ", "order": "x"}
        bucket["function_c"] = {"start": "/*C-S*/", "end": "/*C-E*/", "js": boom, "order": 0}
        bucket["function_d"] = {"start": "/*D-S*/", "end": "/*D-E*/", "js": lambda: "", "order": -1}
        out[f"asset_compose {path}"] = js(tdp.asset_compose(app, path))
    out["_completion_text"] = "\n".join(f"{c!r} -> {js(tdp.answer_text(c))}" for c in [
        {"choices": [{"message": {"content": "hi"}}]}, {"choices": []}, {"message": {"content": 5}}, None, "x",
        types.SimpleNamespace(body=b'{"choices": [{"message": {"content": "b"}}]}'), types.SimpleNamespace(body=b"nope"),
        {"choices": ["x"]}, {"choices": [{"message": "x"}]}, {"choices": [None]}, {"message": "x"},
        {"choices": [{"message": {"content": [{"type": "text", "text": "p"}, "q", {"text": 1}, {"text": "r"}]}}]}])
    # A library file that isn't a JSON object is kept aside, a second one
    # beside the first, and the designer is told its name
    lib_rows = []
    for uid in (None, "u1"):
        scope = tdp.Scope(uid)
        lib = Path(scope.file("library"))
        lib.parent.mkdir(parents=True, exist_ok=True)
        for text in ('{"snapshots": [', "[1]", "", " \n", '{"snapshots": []}'):
            lib.write_text(text, encoding="utf-8")
            loaded, kept = tdp.library_or_set_aside(scope)
            lib_rows.append(f"{uid} {js(text)} -> {js(loaded)}, kept as {undated(kept)}, file {'there' if lib.exists() else 'gone'}")
        lib_rows.append(f"{uid} kept: {sorted(undated(f.name) for f in lib.parent.glob('*.corrupt-*'))}")
        for f in lib.parent.glob("*.corrupt-*"):
            f.unlink()
        lib.unlink()
        Path(scope.file("library_notice")).unlink()
    lib.write_text("{oops", encoding="utf-8")
    kept = kept_library(tdp.designer_page(scope, tdp.Valves())) or ""
    lib_rows.append("designer config for a bad personal library: " + js(kept.split(".corrupt-")[0]))
    # The Launcher's hidden apply frame sets it aside too, and leaves the
    # notice for the next designer someone sees, which takes it
    lib.write_text("{oops", encoding="utf-8")
    for label, apply in (("apply frame", {"kind": "theme", "sha": "x", "mode": "all"}), ("next designer", None), ("one after", None)):
        kept = kept_library(tdp.designer_page(scope, tdp.Valves(), apply))
        lib_rows.append(f"{label}: library {'there' if lib.exists() else 'gone'}, told {undated(kept)}")
    for f in lib.parent.glob("*.corrupt-*"):
        f.unlink()
    out["_load_library_or_set_aside"] = "\n".join(lib_rows)
    # Stream ids bind through the map
    class Stream:
        def __init__(self, cid):
            self._tdp_cid = cid
    one, other = Stream("one-cid"), Stream("other-cid")
    sse_app = types.SimpleNamespace(state=types.SimpleNamespace(_theme_sse_clients={one, other}))
    tdp.Worker(sse_app).streams_by_id.update({"one-cid": one, "other-cid": other})
    out["_bind_stream"] = "\n".join(f"{cid} -> {tdp.claim(sse_app, cid, 'u1')}, user {getattr(s, '_tdp_user', None)}, "
                                    f"mapped {sorted(sse_app.state._theme_sse_cids)}"
                                    for cid, s in (("one-cid", one), ("other-cid", other), ("none", None)))
    out["_is_json_object"] = "\n".join(f"{repr(v)[:40]} -> {tdp.is_json_object(v)}" for v in
                                        ['{"a": 1}', "{}", "[1]", "5", "", " ", "{oops", "[" * 100000, {"a": 1}, 5, None])
    out["_parse_consult"] = "\n".join(f"{js(t)} -> {js(tdp.suggestion_in(t))}" for t in [
        '{"hue": 200, "chroma": 30, "lightness": 20, "gradient": true, "name": "Sea"}',
        '<think>{"hue": 1}</think> here: {"hue": "400", "chroma": -3, "lightness": 70.6, "gradient": "TRUE", "name": "  a \\n b  "}',
        '{"hue": null, "chroma": 1, "lightness": 1}', "no json", '[1, 2]', '{"hue": 1, "chroma": 1, "lightness": 1, "name": "' + "n" * 80 + '"}',
        '{"hue": 1e400, "chroma": 1, "lightness": 1}', None])
    # Which requests count as sent by a page on another origin, with Open
    # WebUI's WEBUI_URL unset and set
    class Config:
        url = ""

        @staticmethod
        async def get(key):
            return Config.url if key == "webui.url" else None
    sys.modules["open_webui.models"] = types.ModuleType("open_webui.models")
    sys.modules["open_webui.models.config"] = types.SimpleNamespace(Config=Config)
    origin_cases = [
        {"host": "192.168.1.5:3000", "origin": "http://192.168.1.5:3000"},
        {"host": "owui.lan", "origin": "http://owui.lan:8081"},
        {"host": "open-webui:8080", "origin": "http://owui.lan"},
        {"host": "chat.example.com", "origin": "https://chat.example.com"},
        {"host": "owui.lan:80", "origin": "http://owui.lan"},
        {"host": "OWUI.lan", "origin": "http://owui.lan"},
        {"origin": "http://owui.lan"},
        {"host": "[::1]:3000", "origin": "http://[::1]:3000"},
        {"host": "owui.lan", "origin": "http://evil.owui.lan"},
        {"host": "owui.lan", "origin": "http://lan"},
        {"host": "owui.lan", "origin": "null"},
        {"host": "owui.lan", "origin": "file://"},
        {"host": "owui.lan", "origin": "http://evil.lan", "x-forwarded-host": "evil.lan"},
        {"host": "evil.lan", "origin": "http://evil.lan", "sec-fetch-site": "same-site"},
        {"host": "owui.lan", "origin": "http://evil.lan", "sec-fetch-site": "cross-site"},
        {"host": "owui.lan", "sec-fetch-site": "none"},
        {"host": "owui.lan", "origin": "http://owui.lan", "sec-fetch-site": "same-origin"},
        {"host": "open-webui:8080", "origin": "https://owui.lan", "sec-fetch-site": "same-origin"},
        {"host": "owui.lan"},
        {},
    ]
    rows = []
    for url in ("", "https://OWUI.lan:8443/", "not a url"):
        Config.url = url
        for h in origin_cases:
            other = asyncio.run(tdp.from_other_origin(types.SimpleNamespace(headers=h)))
            rows.append(f"WEBUI_URL {js(url)} {js(h)} -> {'refused' if other else 'allowed'}")
    del sys.modules["open_webui.models.config"], sys.modules["open_webui.models"]
    out["_from_other_origin"] = "\n".join(rows)
    return out


# ── The rules ──
# One section per bug fixed before, named by its rule.

def attempt(fn):
    """What fn() returned, or how it failed."""
    try:
        return fn()
    except Missing:
        raise
    except Exception as e:
        return f"{type(e).__name__}: {e}"


@contextmanager
def windows():
    """The platform as code sees it on Windows: no fcntl and nothing else that
    only Unix has, and an msvcrt that locks bytes of an open file and refuses
    a byte someone else holds, as the real one does after ten tries."""
    held = {}  # (inode, byte) -> the descriptor that locked it

    def locking(fd, mode, count):
        at, inode = os.lseek(fd, 0, os.SEEK_CUR), os.fstat(fd).st_ino
        span = [(inode, at + n) for n in range(count)]
        if mode == msvcrt.LK_UNLCK:
            if any(held.get(b) != fd for b in span):
                raise PermissionError(13, "Permission denied")
            for b in span:
                del held[b]
        elif any(b in held for b in span):
            raise OSError(36, "Resource deadlock avoided")
        else:
            held.update((b, fd) for b in span)

    def drop_closed():
        """Windows lets go of a closed file's locks."""
        for b, fd in list(held.items()):
            try:
                os.fstat(fd)
            except OSError:
                del held[b]
    msvcrt = types.SimpleNamespace(locking=locking, LK_UNLCK=0, LK_LOCK=1, LK_NBLCK=2, LK_RLCK=3, LK_NBRLCK=4, drop_closed=drop_closed)
    unix_only = ("fcntl", "grp", "pwd", "resource", "termios")
    was = dict(sys.modules)
    names = os.name, sys.platform
    # Path() picks its class by os.name, and the Windows one can't open files here
    paths = [m for m in (pathlib, sys.modules.get("pathlib._local")) if m]
    windows_path = [m.WindowsPath for m in paths]
    try:
        for m in paths:
            m.WindowsPath = pathlib.PosixPath
        os.name, sys.platform = "nt", "win32"
        sys.modules.update({**{m: None for m in unix_only}, "msvcrt": msvcrt})
        yield msvcrt
    finally:
        os.name, sys.platform = names
        for m, w in zip(paths, windows_path):
            m.WindowsPath = w
        for m in set(sys.modules) - set(was):
            del sys.modules[m]
        sys.modules.update(was)


@contextmanager
def logged():
    """The messages the function logs meanwhile."""
    lines = []

    class Keep(logging.Handler):
        def emit(self, record):
            lines.append((record.levelname, record.getMessage()))
    root, keep, was = logging.getLogger(), Keep(), logging.root.manager.disable
    logging.disable(logging.NOTSET)
    root.addHandler(keep)
    try:
        yield lines
    finally:
        root.removeHandler(keep)
        logging.disable(was)


def rules_designer_page(tdp, data_dir):
    """The designer page of a theme whose two modes show some of the rules
    on it, over a library with one saved theme per case (golden-harness.js
    reads both off the page)."""
    gradient = {"gradientEnabled": True, "gradientStops": [{"color": "#101020", "position": 0}, {"color": "#203050", "position": 100}]}
    points = [{"color": "#6366f1", "x": 20, "y": 20, "spread": 50}, {"color": "#ec4899", "x": 80, "y": 20, "spread": 50}]
    plain = {"h": 200, "c": 20, "l": 14}
    modes = {
        "dark": {**plain, **gradient, "customCSS": "BODY { Background: Linear-Gradient(red, blue); }", "customCssEnabled": True,
                 "canvasEnabled": True, "canvasScript": "/* tdp:isolated */\nonmessage = () => {};"},
        "light": {"h": 200, "c": 20, "l": 95, **gradient,
                  "canvasEnabled": True, "canvasScript": "// no document here\nonmessage = () => {};"},
    }
    both = lambda mode: {"dark": {**plain, **mode}, "light": {**plain, "l": 95}}
    host = "https://themes.example.test"
    library = [
        {"name": "Linear gradient", **both(gradient)},
        {"name": "Mesh gradient", **both({"gradientEnabled": True, "gradientType": "mesh", "gradientStops": [], "gradientMeshPoints": points})},
        {"name": "Mesh of one point", **both({"gradientEnabled": True, "gradientType": "mesh", "gradientMeshPoints": points[:1]})},
        {"name": "Mesh switched off", **both({"gradientEnabled": False, "gradientType": "mesh", "gradientMeshPoints": points})},
        {"name": "Linear switched off", **both({**gradient, "gradientEnabled": False})},
        {"name": "Not downloaded yet", "version": "1.0.0", "updateUrl": f"{host}/listed.json", **both({})},
        {"name": "Odd values", "version": "1.0.0", "updateUrl": f"{host}/odd.json", **both({})},
        {"name": "Remote picture", "version": "1.0.0", "updateUrl": f"{host}/picture.json", **both({})},
    ]
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    tdp.store_theme(tdp.INSTANCE, "a{}", dict.fromkeys(tdp.SECTIONS, ""), json.dumps(modes))
    Path(tdp.INSTANCE.file("library")).write_text(json.dumps({"snapshots": library}), encoding="utf-8")
    html = tdp.designer_page(tdp.INSTANCE, tdp.Valves(enable_ai_consultant=True, enable_theme_update_checks=True))
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    return {"html": html, "host": host, "base": both({})}


def python_rules(tdp, data_dir):
    out = {}
    source = FUNCTION_FILE.read_text(encoding="utf-8")
    valves, no_sections = tdp.Valves(), dict.fromkeys(tdp.SECTIONS, "")

    rows = []
    with windows() as msvcrt, tempfile.TemporaryDirectory() as folder:
        try:
            other = load_function(FUNCTION_FILE, folder)
            rows.append("the file loads")
        except Exception as e:
            rows.append(f"the file doesn't load: {type(e).__name__}: {e}")
        else:
            lock = str(Path(folder) / "theme" / "a.lock")

            def save():
                other.store_theme(other.INSTANCE, "a{}", no_sections, "{}")
                return "saved" if other.delivered("theme.css", other.INSTANCE, other.Valves()) else "nothing saved"

            def take(meanwhile=lambda: "taken"):
                with other.locked(lock):
                    return meanwhile()
            rows.append(f"a save: {attempt(save)}")
            msvcrt.drop_closed()
            rows.append(f"the lock, taken by someone else while it is held: {attempt(lambda: take(lambda: attempt(take)))}")
            msvcrt.drop_closed()
            rows.append(f"the lock afterwards: {attempt(take)}")
    out["[I-003] loading, a save and the file lock on Windows, where fcntl doesn't exist"] = "\n".join(rows)

    # A change the clock doesn't show: the next request must still get the new file
    rows = []
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    tick = 1_700_000_000_000_000_000

    def write(path, text, at, in_place=False):
        if in_place:
            Path(path).write_text(text, encoding="utf-8")
        else:
            tdp.write_together([(path, text)])
        os.utime(path, ns=(at, at))
    css, state = (lambda n: "a { --v: %s }" % n), (lambda n: '{"dark": {"h": %s}}' % n)
    for what, name, scope, kind, text in (("theme.css", "theme.css", tdp.INSTANCE, "css", css),
                                          ("state.json", "state.json", tdp.INSTANCE, "state", state),
                                          ("custom.css", "custom.css", tdp.INSTANCE, "css", css),
                                          ("a personal theme.css", "theme.css", tdp.Scope("u1"), "css", css),
                                          ("a personal state.json", "state.json", tdp.Scope("u1"), "state", state)):
        for how, second, later, in_place in (("replaced by one of the same size in the same tick", 222, 0, False),
                                             ("edited in place to another size in the same tick", 22222, 0, True),
                                             ("edited in place to the same size, a second later", 222, 10 ** 9, True)):
            write(scope.file(kind), text(111), tick)
            first = tdp.delivered(name, scope, valves)
            write(scope.file(kind), text(second), tick + later, in_place)
            then = tdp.delivered(name, scope, valves)
            fresh = str(second) in then.body and then.tag != first.tag
            rows.append(f"{what}, {how}: {'the new one' if fresh else 'STILL THE OLD ONE'}")
    out["[I-008] a file changed without its time telling is served anew"] = "\n".join(rows)

    # Eight threads that lose their turn as often as Python allows, all adding to one full cache
    cap, keep = tdp.KEPT_AT_MOST, tdp.keep
    cache = {n: n for n in range(cap)}
    errors, puts = [], 2000

    def add(thread):
        for n in range(puts):
            try:
                keep(cache, (thread, n), n)
            except Exception as e:
                errors.append(type(e).__name__)
    was = sys.getswitchinterval()
    sys.setswitchinterval(1e-6)
    try:
        threads = [threading.Thread(target=add, args=(n,)) for n in range(8)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()
    finally:
        sys.setswitchinterval(was)
    # Two threads that evict at once can leave an entry too many, so the cap
    # isn't exact
    out["[I-012] a full cache of personal themes that eight threads add to"] = (
        f"errors: {', '.join(sorted(set(errors))) or 'none'}\n"
        f"{8 * puts} entries added to {cap}, kept: {'under twice the cap' if len(cache) < 2 * cap else len(cache)}")

    # The value as admins get it wrong, read three times, then a worker that
    # starts its Redis listener on it three times
    rows = []

    async def listeners():
        app = types.SimpleNamespace(state=types.SimpleNamespace(redis=None))
        for _ in range(3):
            tdp.start_relay(tdp.Now(app))
        running = asyncio.all_tasks() - {asyncio.current_task()}
        for t in running:
            t.cancel()
        await asyncio.gather(*running, return_exceptions=True)
        return len(running)
    for url in ('redis://:hunter2@host:6379/0', 'REDISS://:hunter2@host', 'unix:///run/redis.sock', ' redis://host ', '', ' ',
                '"redis://:hunter2@host:6379/0"', "'rediss://:hunter2@host'", ':hunter2@host:6379', 'hunter2@host:6379', 'host:6379',
                'http://:hunter2@host:6379', 'redis:/:hunter2@host', 'redis//:hunter2@host'):
        with mock.patch.dict(os.environ, REDIS_URL=url), logged() as lines:
            used = {tdp.redis_url() for _ in range(3)}
            running = asyncio.run(listeners())
        about = [text for _, text in lines if "REDIS_URL" in text]
        rows.append(f"{js(url)}: used as {' or '.join(js(u) for u in used)}, {running} listener{'' if running == 1 else 's'}, "
                    f"told {len(about)} time{'' if len(about) == 1 else 's'}{' ' + '/'.join(sorted({level for level, text in lines})) if lines else ''}"
                    f"{', PASSWORD IN THE LOG' if any('hunter2' in text for _, text in lines) else ''}")
    out["[I-042] a REDIS_URL that can't be used is told of once, without its password, and starts nothing"] = "\n".join(rows)

    # From each block's banner to its closing line. Their hashes change only
    # when Classic298 publishes a new version of them.
    rows = []
    for title, end in (("Live reload broadcast", "end live reload block"), ("Shared static-asset registry", "end shared asset block")):
        found = re.findall(r"^# =+\n# %s\n.*?^# =+ %s =+$" % (re.escape(title), re.escape(end)), source, re.M | re.S)
        rows.append(f"{title}: " + ("found %d times" % len(found) if len(found) != 1 else
                                    f"{len(found[0].splitlines())} lines, sha256 {hashlib.sha256(found[0].encode('utf-8')).hexdigest()}"))
    out["[I-046] the blocks shared with other plugins"] = "\n".join(rows)

    # Another plugin's rules come after this function's part of custom.css
    rows = []
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    (Path(data_dir) / "custom.css").write_text(".by-hand { a: b }\n", encoding="utf-8")
    app = types.SimpleNamespace(state=types.SimpleNamespace())
    parts = tdp.asset_fragments(app, tdp.CUSTOM_CSS_PATH)
    start, end = tdp.CSS_MARKS
    parts["function_tdp"] = {"start": start, "end": end, "js": lambda: custom_css(tdp, valves)[0], "order": 100}
    parts["function_other"] = {"start": "/*O-S*/", "end": "/*O-E*/", "js": lambda: "/*O-S*/.other { c: d }/*O-E*/", "order": 200}
    for label, snippet in (("balanced", ".x { e: f }"), ("a } too many", ".x { e: f } }"), ("a } missing", ".x { e: f"), ("an open comment", ".x { e: f } /* x"),
                           ("an open string", '.x { content: "x }'), ("braces in a string and a comment", '.x { content: "}" } /* { */')):
        section = {"vars": "/*[OWUI_VARS_START]*/\n:root { --a: 1 }\n/*[OWUI_VARS_END]*/\n", "structural": "", "gradient": "",
                   "custom": f"/*[OWUI_CUSTOM_START]*/\n{snippet}\n/*[OWUI_CUSTOM_END]*/\n"}
        tdp.store_theme(tdp.INSTANCE, "".join(section.values()), section, "{}")
        rows.append(f"{label}:\n{tdp.asset_compose(app, tdp.CUSTOM_CSS_PATH)}")
        tdp.delete_file(tdp.INSTANCE.file("sections"))
        rows.append(f"{label}, a theme saved without sections:\n{tdp.asset_compose(app, tdp.CUSTOM_CSS_PATH)}")
    (Path(data_dir) / "custom.css").unlink()
    out["[I-073] custom.css as served, for custom CSS with a brace, comment or string left open"] = "\n".join(rows)

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always")
        compile(source, "the function file", "exec")
    out["[I-074] warnings Python gives about the file"] = "\n".join(f"line {w.lineno}: {w.category.__name__}: {w.message}" for w in caught) or "none"
    return out


# ── Promises: true or not, so nothing is recorded for them ──

PROMISES = []


def promise(sentence):
    def add(check):
        PROMISES.append((sentence, check))
        return check
    return add


def broken_promises(tdp, data_dir):
    broken = []
    for sentence, check in PROMISES:
        shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
        with mock.patch.object(tdp, "reload_bootstrap"):
            tdp.Event()
        app = types.SimpleNamespace(state=types.SimpleNamespace(redis=None))
        tdp.reload_state(app)["active"] = True
        try:
            kept = check(tdp, app)
        except Missing:
            raise
        except Exception as e:
            kept, sentence = False, f"{sentence} ({type(e).__name__}: {e})"
        if not kept:
            broken.append(sentence)
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    return broken


def open_page(tdp, app, user=None):
    """The stream of a page, as the server keeps it: what is told to it queues up."""
    stream = asyncio.Queue()
    stream._tdp_user, stream._tdp_cid = user, f"{user}-{len(tdp.Worker(app).streams)}"
    tdp.Worker(app).streams.add(stream)
    return stream


def heard(stream):
    return [stream.get_nowait().split("\n")[0].removeprefix("event: ") for _ in range(stream.qsize())]


def save(tdp, scope, css="a{}", library='{"snapshots": [1]}'):
    tdp.store_theme(scope, css, dict.fromkeys(tdp.SECTIONS, ""), "{}", library)


def failing(tdp, name, kind, error=PermissionError):
    """`name` of the function file or of os, which fails for this kind of file."""
    where, _, name = name.rpartition(".")
    owner = getattr(tdp, where) if where else tdp
    real = getattr(owner, name)

    def fail(path, *args, **kwargs):
        if str(path).endswith(os.path.basename(tdp.INSTANCE.file(kind))):
            raise error(13, "no access", str(path))
        return real(path, *args, **kwargs)
    return mock.patch.object(owner, name, fail)


@promise("A user's folder that can't be reached doesn't open the designer as if nothing were saved: the first save would replace it all")
def _(tdp, app):
    user = tdp.Scope("u1")
    save(tdp, user)
    with failing(tdp, "os.stat", "css"):
        try:
            tdp.designer_page(user, tdp.valves_now())
        except OSError:
            return True
    return False


@promise("A reset that can't delete one of the files leaves the gallery")
def _(tdp, app):
    left = []
    for scope in (tdp.INSTANCE, tdp.Scope("u1")):
        for kind in ("css", "state", "sections"):
            save(tdp, scope)
            with failing(tdp, "delete_file", kind):
                try:
                    tdp.reset(scope, True)
                except OSError:
                    left.append(os.path.exists(scope.file("library")))
    return left == [True] * 6


@promise("The answer to a saved gallery names that gallery, also when another designer's is on the disk by then")
def _(tdp, app):
    def another_saves_too(scope, library, check):
        save(tdp, scope, library='{"snapshots": ["another"]}')
        return True
    ask = types.SimpleNamespace(scope=tdp.INSTANCE, request=types.SimpleNamespace(app=app))
    with mock.patch.object(tdp, "store_library", another_saves_too), mock.patch.object(tdp, "json_answer", lambda body: body):
        answer = asyncio.run(tdp.save_only_library(ask, {"library": '{"snapshots": ["mine"]}'}, {}))
    return answer["tag"] == tdp.version_of('{"snapshots": ["mine"]}')


def planned(tdp, start, end, zone="America/New_York", **more):
    """An entry of the schedule, with times as the clocks of its zone show them."""
    from zoneinfo import ZoneInfo
    start, end = (int(datetime.fromisoformat(at).replace(tzinfo=ZoneInfo(zone)).timestamp()) for at in (start, end))
    return tdp.cleaned_entry({"name": "One", "start": start, "end": end, "zone": zone, **more})


def begins(tdp, entry, count):
    from zoneinfo import ZoneInfo
    return [datetime.fromtimestamp(start, ZoneInfo(entry["zone"])).strftime("%Y-%m-%d %H:%M")
            for start, _ in itertools.islice(tdp.times_of(entry), count)]


@promise("A theme scheduled for every evening goes on at the same time of day before and after summer time begins")
def _(tdp, app):
    entry = planned(tdp, "2090-03-09T18:00", "2090-03-10T06:00", repeat="daily")
    lengths = {end - start for start, end in itertools.islice(tdp.times_of(entry), 4)}
    return {at[-5:] for at in begins(tdp, entry, 30)} == {"18:00"} and lengths == {12 * 3600, 11 * 3600}


@promise("A theme for the 31st of every month, or for a leap day of every year, is on the last day of a shorter one, and back on its own day after")
def _(tdp, app):
    monthly = begins(tdp, planned(tdp, "2090-01-31T00:00", "2090-02-01T00:00", repeat="monthly"), 3)
    yearly = begins(tdp, planned(tdp, "2084-02-29T00:00", "2084-03-01T00:00", yearly=True), 9)
    return [at[:10] for at in monthly] == ["2090-01-31", "2090-02-28", "2090-03-31"] and yearly[1][:10] == "2085-02-28" and yearly[8][:10] == "2092-02-29"


@promise("A theme for some days of every week is on those days alone, from its first")
def _(tdp, app):
    return [at[:10] for at in begins(tdp, planned(tdp, "2090-01-01T00:00", "2090-01-02T00:00", repeat="weekly", days=[5, 6]), 4)] \
        == ["2090-01-01", "2090-01-07", "2090-01-08", "2090-01-14"]


@promise("Of two scheduled themes that overlap the rarer goes on, of two alike the shorter, and none that is switched off")
def _(tdp, app):
    now = time.time()
    every = lambda name, repeat, hours, **more: {"id": name, "name": name, "start": now - 60, "end": now + hours * 3600, "repeat": repeat, **more}
    evening, holiday, winter = every("evening", "daily", 5), every("holiday", "yearly", 48), every("winter", "yearly", 900)
    due = lambda *entries: tdp.due_now({"entries": list(entries)})["id"]
    return due(evening, holiday) == due(winter, holiday, evening) == "holiday" and due(evening, {**holiday, "off": True}) == "evening" \
        and due({"id": "old", "start": now - 60, "end": now + 60, "yearly": True}, evening) == "old"


@promise("A schedule refuses what repeats before it is over, and an entry with the same times goes on counting from its first")
def _(tdp, app):
    refused = 0
    for start, end, more in (("2090-01-01T00:00", "2090-01-03T00:00", {"repeat": "daily"}), ("2090-01-01T00:00", "2090-01-09T00:00", {"repeat": "weekly"}),
                             ("2090-01-01T00:00", "2090-01-03T00:00", {"repeat": "weekly", "days": [4, 5]}), ("2090-01-01T00:00", "2090-02-01T00:00", {"repeat": "monthly"}),
                             ("2090-01-01T00:00", "2090-01-02T00:00", {"repeat": "sometimes"})):
        try:
            planned(tdp, start, end, **more)
        except tdp.NotPossible:
            refused += 1
    entry = planned(tdp, "2090-01-31T00:00", "2090-02-01T00:00", repeat="monthly")
    first = entry["first"]
    tdp.move_on(entry, 0)
    return refused == 5 and tdp.cleaned_entry({**entry, "first": None}, entry)["first"] == first


@promise("A theme for the 31st that is changed while a shorter month is next keeps its day, and isn't on sooner than it was")
def _(tdp, app):
    from zoneinfo import ZoneInfo
    first = int(datetime(2090, 1, 31, tzinfo=ZoneInfo("America/New_York")).timestamp())
    entry = planned(tdp, "2090-02-28T00:00", "2090-02-28T17:00", repeat="monthly", counted_from=first)
    start = datetime.fromtimestamp(entry["start"], ZoneInfo("America/New_York"))
    return [at[:10] for at in begins(tdp, entry, 3)] == ["2090-01-31", "2090-02-28", "2090-03-31"] and f"{start:%m-%d}" == "02-28" \
        and entry["end"] - entry["start"] == 17 * 3600


def scheduled_over(tdp, state, meanwhile):
    """The saved state after a scheduled theme was on over this one, and
    `meanwhile` ran while it was."""
    write = lambda state, css: tdp.store_theme(tdp.INSTANCE, css, dict.fromkeys(tdp.SECTIONS, ""), json.dumps(state), None)
    if state:
        write(state, "before{}")
    party = {"css": "party{}", "state": '{"dark": {"h": 300}, "light": {"h": 300}}', "sections": dict.fromkeys(tdp.SECTIONS, "")}
    now = time.time()
    plan = tdp.follow_plan(lambda plan: tdp.add_to_plan(plan, {"name": "Party", "start": now - 60, "end": now + 3600, **party}))
    meanwhile(write)
    tdp.follow_plan(lambda plan: tdp.end_in_plan(plan, {"id": plan["on"]["id"]}))
    text = tdp.read_file(tdp.INSTANCE.file("state"))
    return text and json.loads(text)


@promise("The theme that comes back after a scheduled one is linked to its gallery theme, and to none once the gallery has changed")
def _(tdp, app):
    link = {"dark": {"type": "snapshot", "id": 0}, "light": None}
    before = {"dark": {"h": 1}, "light": {"h": 1}, "_activeThemeRef": link, "_activeCssRef": {"dark": 2}}
    tdp.store_library(tdp.INSTANCE, '{"snapshots": ["a", "b"]}')
    same = scheduled_over(tdp, before, lambda write: None)
    other = scheduled_over(tdp, before, lambda write: tdp.store_library(tdp.INSTANCE, '{"snapshots": ["b"]}'))
    return same == before and other["dark"] == {"h": 1} and not any(other["_activeThemeRef"].values()) and not any(other["_activeCssRef"].values())


@promise("What the Backgrounds tab gets while a scheduled theme is on stays where there was no theme before, and without any there is none again")
def _(tdp, app):
    tdp.reset(tdp.INSTANCE, True)
    nothing = scheduled_over(tdp, None, lambda write: None)
    changed = {"dark": {"h": 300}, "light": {"h": 300}, "_hiddenBackgrounds": {"chat": 40}}
    # Of the same theme: another one would stay by itself
    left = scheduled_over(tdp, None, lambda write: write(changed, "party{}"))
    return nothing is None and left["_hiddenBackgrounds"] == {"chat": 40} and not left["dark"]["paletteEnabled"] \
        and not left["light"]["paletteEnabled"] and not os.path.exists(tdp.INSTANCE.file("css"))


@promise("Open pages hear of a scheduled theme that goes on right after a Factory Reset")
def _(tdp, app):
    scheduled_over(tdp, None, lambda write: None)
    told = tdp.read_plan()["turn"]
    tdp.reset(tdp.INSTANCE, True)
    turns = []
    scheduled_over(tdp, None, lambda write: turns.append(tdp.read_plan()["turn"]))
    return turns[0] > told


@promise("A save made from an older theme or gallery is refused before anything is written")
def _(tdp, app):
    save(tdp, tdp.INSTANCE, library='{"snapshots": ["theirs"]}')
    kinds = ("css", "state", "sections", "library")
    before = [open(tdp.INSTANCE.file(kind)).read() for kind in kinds]
    older, refused = tdp.made_from({"base": "older"}, lambda: "theirs"), 0
    for store in (lambda: tdp.store_library(tdp.INSTANCE, '{"snapshots": ["mine"]}', older), lambda: tdp.store_theme(tdp.INSTANCE, "mine{}", None, "{}", None, older)):
        try:
            store()
        except tdp.Outdated:
            refused += 1
    return refused == 2 and before == [open(tdp.INSTANCE.file(kind)).read() for kind in kinds]


@promise("No page hears of a theme while the function is off, or it would take the function for on again")
def _(tdp, app):
    page, user = open_page(tdp, app), tdp.Scope("u1")
    tdp.say_theme_saved(app, tdp.INSTANCE, {})
    on = heard(page)
    tdp.reload_state(app)["active"] = False
    tdp.say_theme_saved(app, tdp.INSTANCE, {})
    tdp.say_theme_saved(app, user, {})
    return on == ["theme-update"] and not heard(page)


@promise("Nothing waits before the routes and our pieces of the shared files are in place: meanwhile new code can put its own there")
def _(tdp, app):
    steps = tdp.LIFECYCLE["any event while it is on"].split()
    before = steps[:max(steps.index("move_routes"), steps.index("add_to_pages"))]
    return not any(asyncio.iscoroutinefunction(tdp.STEPS[step]) for step in before)


@promise("Users without a theme of their own take no place in the cache of those who have one")
def _(tdp, app):
    save(tdp, tdp.Scope("with"))
    for name in ("theme.css", "state.json"):
        for user in ("with", "without"):
            tdp.delivered(name, tdp.Scope(user), tdp.valves_now())
    return {scope.user_id for name, scope in tdp._kept_for_one} >= {"with"} and not any(scope.user_id == "without" for name, scope in tdp._kept_for_one)


@promise("After a gap in Redis every page is told, with one wait for all of them, and a library nobody can read costs only its own message")
def _(tdp, app):
    tdp.valves_now().allow_personal_themes = True
    pages = {user: open_page(tdp, app, user) for user in ("u1", "u2", "u3")}
    for scope in (tdp.INSTANCE, *map(tdp.Scope, pages)):
        save(tdp, scope)
    waits, real, unreadable = [], asyncio.to_thread, [scope.file("library") for scope in (tdp.INSTANCE, tdp.Scope("u2"))]

    async def to_thread(fn, *args):
        waits.append(fn)
        return await real(fn, *args)

    def read(path, real=tdp.read_file):
        if path in unreadable:
            raise PermissionError(13, "no access")
        return real(path)
    with mock.patch.object(asyncio, "to_thread", to_thread), mock.patch.object(tdp, "read_file", read):
        asyncio.run(tdp.say_what_is_saved(tdp.Now(app)))
    told = {user: heard(page) for user, page in pages.items()}
    return (all({"theme-update", "personal-theme-update"} <= set(names) for names in told.values())
            and [names.count("library-update") for names in told.values()] == [1, 0, 1] and len(waits) == 1)


@promise("A live connection doesn't begin with a theme older than a save that was announced on it, or the designer that saved would reload")
def _(tdp, app):
    save(tdp, tdp.INSTANCE, css="before{}")
    page, reads, library_tag = open_page(tdp, app), [], tdp.library_tag

    def and_a_save_lands(scope):
        reads.append(scope)
        if len(reads) == 1:  # the theme has been read by now
            save(tdp, scope, css="after{}")
            tdp.say_theme_saved(app, scope, tdp.tags_of(scope, tdp.valves_now()))
        return library_tag(scope)
    with mock.patch.object(tdp, "library_tag", and_a_save_lands):
        report = asyncio.run(tdp.first_report(page, tdp.INSTANCE, tdp.valves_now()))
    saved = json.dumps(tdp.tags_of(tdp.INSTANCE, tdp.valves_now())["cssTag"])
    return len(reads) == 2 and saved in report and report.count("event: ") == 2


@promise("No designer is told of half a save, the css of one theme with the settings of another: it would take that for another designer's")
def _(tdp, app):
    import threading
    user, valves, told = tdp.Scope("u1"), tdp.valves_now(), []
    for scope in (tdp.INSTANCE, user):
        tdp.store_theme(scope, "a{}", dict.fromkeys(tdp.SECTIONS, ""), '{"n": 1}')
    asks = [lambda: tdp.held_themes(tdp.INSTANCE, valves, user), lambda: tdp.held_themes(user, valves), lambda: tdp.what_is_saved(user, valves)]
    for ask in asks:
        real, asking = os.replace, []

        def replace(source, target):
            real(source, target)
            if target.endswith(os.path.basename(tdp.INSTANCE.file("css"))):
                asking.append(threading.Thread(target=lambda: told.append(ask())))
                asking[0].start()
                asking[0].join(0.3)  # time enough to answer, if it doesn't wait
        for scope in (tdp.INSTANCE, user):
            asking.clear()
            with mock.patch.object(tdp.os, "replace", replace):
                tdp.store_theme(scope, f"b{len(told)}{{}}", dict.fromkeys(tdp.SECTIONS, ""), json.dumps({"n": 2 + len(told)}))
            asking[0].join(5)
            if len(told) == 0 or told[-1] != ask():
                return False
    return len(told) == 6


@promise("After a gap in Redis no page hears of a theme or gallery older than a save announced meanwhile, or the designer that saved would reload; all else is told")
def _(tdp, app):
    tdp.valves_now().allow_personal_themes = True
    page, everyones, own = open_page(tdp, app, "u1"), tdp.INSTANCE, tdp.Scope("u1")
    tags, library_tag, kept = (lambda scope: tdp.tags_of(scope, tdp.valves_now())), tdp.library_tag, []
    usual = ["library-update", "library-update", "personal-theme-update", "theme-update"]
    for announced, told in [  # while the others are read, and all that the page hears then
        (lambda: None, usual),
        (lambda: tdp.say_theme_saved(app, everyones, tags(everyones)), usual),
        (lambda: tdp.say_theme_saved(app, own, tags(own)), usual),
        (lambda: tdp.say_library_saved(app, own, library_tag(own)), usual),
        (lambda: tdp.say_theme_is_reset(app), [*usual[:3], "theme-disable"]),
        # Designers don't reload for a save that another makes as it opens, so they are still told what they missed
        (lambda: tdp.say_theme_saved(app, everyones, tags(everyones), origin="x", settle=True), [*usual, "theme-update"]),
        (lambda: None, usual),
    ]:
        for scope in (everyones, own):
            save(tdp, scope, css="before{}")
        reads = []

        def and_a_save_lands(scope):
            reads.append(scope)
            tag = library_tag(scope)
            if len(reads) == 2:  # all has been read by now
                save(tdp, scope, css="after{}")
                announced()
            return tag
        with mock.patch.object(tdp, "library_tag", and_a_save_lands):
            asyncio.run(tdp.say_what_is_saved(tdp.Now(app)))
        kept.append(sorted(heard(page)) == told and tdp.Last.said_by_saves is None)
    return all(kept)


@promise("A file that is gone for a moment, as while a backup is put back, is read again the next time")
def _(tdp, app):
    save(tdp, tdp.INSTANCE)
    ask = [lambda name=name: tdp.delivered(name, tdp.INSTANCE, tdp.valves_now()) for name in ("theme.css", "state.json")]
    ask.append(lambda: tdp.library_tag(tdp.INSTANCE))
    with mock.patch.object(tdp, "read_file", lambda path: None):
        meanwhile = [one() for one in ask]
    return not any(meanwhile) and all(one() for one in ask)


@promise("A request goes by the settings of the moment, also when they change while its sign-in is checked")
def _(tdp, app):
    ask = tdp.Ask(None, None)
    tdp.Event.instance.valves = tdp.Valves(allow_personal_themes=not ask.valves.allow_personal_themes)
    return ask.valves is tdp.Event.instance.valves


@promise("The script that the Theme Designer Pro Tool leaves in index.html is taken out each time it is there, and nothing else changes, the file's permissions neither")
def _(tdp, app):
    page = Path(sys.modules["open_webui.env"].FRONTEND_BUILD_DIR) / "index.html"
    plain = "<!doctype html>\r\n<html>\n<head>\n<script>theirs()</script>\n%s</head>\n<body>h\u00e9</body></html>"
    tool = (ROOT / "tools" / "theme_designer_pro.py").read_text(encoding="utf-8")
    script = tool.split('BOOTLOADER_SCRIPT = """', 1)[1].split('"""', 1)[0]
    try:
        for left in ("", "x"):  # a second time, after the Tool was loaded again
            page.write_bytes((plain % (left + script)).encode())
            page.chmod(0o640)
            tdp.take_out_old_script()
            now = page.read_bytes().decode()
            if "owui-theme-bootloader" in now or "".join(now.split()) != "".join((plain % left).split()) or "\r\n" not in now or page.stat().st_mode & 0o777 != 0o640:
                return False
        clean = page.stat()
        tdp.take_out_old_script()
        return page.stat().st_ino == clean.st_ino  # left alone
    finally:
        page.unlink(missing_ok=True)


@promise("Marks without a counterpart leave the css as it is, and it is read once")
def _(tdp, app):
    css, started = "/*[OWUI_STRUCTURAL_START]*/" * 5_500, time.perf_counter()
    return tdp.without_canvas_clearing(css) == css and time.perf_counter() - started < 0.5


@promise("A theme that can be read but is nested too deep to be written anew is sent as saved, and with Canvas FX off without its script")
def _(tdp, app):
    state = '{"dark": {"canvasScript": "x", "canvasEnabled": true}, "_cssSections": 1}'
    calls = []

    def compact(data):
        calls.append(data)
        if len(calls) == 1:
            raise RecursionError
        return json.dumps(data)

    def with_failing_writer(run):
        calls.clear()
        with mock.patch.object(tdp, "compact", compact):
            return run()
    off = tdp.Valves(enable_canvas_fx=False)
    return (with_failing_writer(lambda: tdp.for_first_paint(state)) == state
            and with_failing_writer(lambda: tdp.without_sections(state)) == state
            and with_failing_writer(lambda: tdp.deliver_state(state, None, tdp.Valves(enable_auth_page_theming=False), tdp.INSTANCE)) == state
            and "canvasScript" not in with_failing_writer(lambda: tdp.deliver_state(state, None, off, tdp.INSTANCE)))


# ── The script of every page ──

def pages_of(tdp, data_dir, theme):
    """The pages to put a theme on: the CSS and state /theme.css and
    /state.json serve with default valves (and with every valve flipped),
    on a sign-in page and an app page, in each mode, from the sections in
    the state and from the flat CSS alone, and with a personal theme."""
    shutil.rmtree(Path(data_dir) / "theme", ignore_errors=True)
    tdp.store_theme(tdp.INSTANCE, theme["css"], theme["sections"], theme["state"])
    blobs, cases = {}, []

    def blob(text):
        key = sha(text)
        blobs[key] = text
        return key
    for label, valves in (("default valves", tdp.Valves()),
                          ("every valve flipped", tdp.Valves(enable_canvas_fx=False, enable_auth_page_theming=False))):
        css = blob(text_of(tdp.delivered("theme.css", tdp.INSTANCE, valves)))
        state_text = text_of(tdp.delivered("state.json", tdp.INSTANCE, valves))
        state = blob(state_text)
        legacy = json.loads(state_text)
        legacy.pop("_cssSections", None)
        legacy = blob(json.dumps(legacy, separators=(",", ":")))
        for path, mode in itertools.product(("/auth", "/"), ("dark", "light")):
            forms = [("sections", state), ("flat css only", legacy)] if label == "default valves" else [("sections", state)]
            for form, st in forms:
                cases.append({"id": f"{label}, {path}, {mode}, {form}", "path": path, "theme": mode, "css": css, "state": st})
            if path == "/" and label == "default valves":
                cases.append({"id": f"{label}, {path}, {mode}, personal theme", "path": path, "theme": mode, "css": css,
                              "state": state, "personal": True})
    return {"blobs": blobs, "cases": cases}


def page_outputs(results, groups):
    out = {}
    by_id = {c["id"]: (c, g["blobs"]) for g in groups for c in g["cases"]}
    seen = {}  # output -> the first case of its theme that put it on the page
    for r in results:
        c, blobs = by_id[r["id"]]
        if r.get("threw"):
            text = "threw " + r["threw"]
        elif r["css"] is None:
            text = "no style element"
        else:
            tid = r["id"].split(": ", 1)[0]
            first = seen.setdefault((tid, r["css"]), r["id"].split(": ", 1)[1])
            text = delta(r["css"], [("/theme.css", blobs[c["css"]])]) if first == r["id"].split(": ", 1)[1] else f"= the page of: {first}"
        out[f"bootloader: enforceTheme {r['id']}"] = f"data-theme {r['dataTheme']!r}, class {r['classes']!r}\n{text}"
    return out


# ── Golden files ──

SHARED_MIN = 300
MARK = "#=# "  # starts each section of a golden file


def designer_outputs(t, source):
    out = {}
    lines = [f"sha256 {sha(json.dumps(t['imported'], ensure_ascii=False))}"]
    # Fields the file leaves out come back as DEFAULT_MODE_DATA's, listed by name
    defaults = t["defaultModeData"]
    filled, rest = {}, []
    for line in patch(source, t["imported"]):
        m = re.match(r"(\w+)\.(\w+): added (.*)$", line)
        if m and m.group(1) in MODES and m.group(2) in defaults and json.loads(m.group(3)) == elide(defaults[m.group(2)]):
            filled.setdefault(m.group(1), []).append(m.group(2))
        else:
            rest.append(line)
    for mode, keys in filled.items():
        lines.append(f"{mode}: added from DEFAULT_MODE_DATA: {' '.join(keys)}")
    lines.extend(rest)
    if len(lines) == 1:
        lines.append("same as the file")
    out["designer: imported theme (ensureAllModes, normalizeModeData), against the file"] = "\n".join(lines)
    out["designer: normalizeSnapshot"] = t["normalizeSnapshot"] if isinstance(t["normalizeSnapshot"], str) else pretty(t["normalizeSnapshot"])
    out["designer: isThemeDuplicate of itself"] = js(t["isThemeDuplicate"])
    for k in ("vars", "structural", "gradient"):
        out[f"designer: generateThemeSections {k}"] = t["sections"][k]
    # The custom section against each mode's own customCSS, in the order the
    # generator writes them, twice each, for System
    modes = json.loads(t["state"])
    own = []
    for m in ("light", "dark"):
        d = modes[m]
        if d.get("customCSS") and d.get("customCssEnabled") is not False:
            own += [d["customCSS"]] * 2
    out["designer: generateThemeSections custom"] = delta(t["sections"]["custom"], [("each mode's customCSS", "\n".join(own))]) if own else t["sections"]["custom"]
    out["designer: generateCoreCSS"] = "= vars + structural + gradient + custom" if t["coreCssIsAssembled"] else t["css"]
    for m in MODES:
        d = t["modes"][m]
        lines = [f"_shippedVars: {d['shipped']['overridden']} overridden, defaults {js(d['shipped']['usingDefaults'])}"]
        if d["variables"] != d["shipped"]["vars"]:
            lines.append("getVariablesMap before overrides: " + js(d["variables"]))
        lines.append("accentVars: " + js(d["accents"]))
        for c in d["contrast"]:
            v = c["verdict"]
            lines.append(f"contrast {c['label']}: {c['fg']} on {c['bg']} = {c['ratio']} "
                         f"(aaa {js(v['aaa'])}, aa {js(v['aa'])}, aaLarge {js(v['aaLarge'])})")
        lines.append("detectWashedOut: " + js(d["washedOut"]))
        lines.append("buildGradientCss(.scope): " + (f"{len(d['gradient'])} chars, sha256 {sha(d['gradient'])}" if d["gradient"] else "''"))
        same = [p for p in MODES[:MODES.index(m)] if t["modes"][p]["canvasSettings"] == d["canvasSettings"]]
        if same and d["canvasSettings"]:
            lines.append(f"parseSettings: same as {same[0]} mode")
        else:
            lines.extend(f"parseSettings: line {e['line']} at {e['at']} len {e['len']} {e['key']} {e['kind']} {js(e['value'])}"
                         + (f" {e['min']}..{e['max']} step {e['step']}" if e["kind"] == "number" else "")
                         + (f" quote {e['quote']}" if "quote" in e else "")
                         + f" label {js(e['label'])} section {js(e['section'])} hint {js(e['hint'])}"
                         + "".join(f" {k} {js(v)}" for k, v in e.items() if k not in (
                             "line", "at", "len", "key", "kind", "value", "min", "max", "step", "quote", "label", "section", "hint"))
                         for e in d["canvasSettings"])
        out[f"designer: {m} mode"] = "\n".join(lines)
    return out


def row_text(row):
    """One case: its input and output as JSON, a multi-line string output
    as its lines, so a diff points at the line that changed."""
    if not isinstance(row, list):
        return js(row)
    *args, result = row
    head = " -> ".join(js(x) for x in args)
    if isinstance(result, str) and "\n" in result:
        return head + " ->\n" + "\n".join("  | " + line for line in result.split("\n"))
    return f"{head} -> {js(result)}" if args else js(result)


def units_text(units):
    out = {}
    for name, value in units.items():
        if isinstance(value, list):
            out[name] = "\n".join(row_text(row) for row in value)
        elif isinstance(value, dict):
            out[name] = "\n".join(f"{k}:\n{v}" if isinstance(v, str) else f"{k}: {js(v)}" for k, v in value.items())
        else:
            out[name] = value if isinstance(value, str) else js(value)
    return out


def collect():
    """Every output, as {file name: {section: text}}."""
    with tempfile.TemporaryDirectory() as data_dir:
        tdp = load_function(FUNCTION_FILE, data_dir)
        themes = theme_inputs()
        designer = run_harness({"phase": "designer", "scripts": designer_scripts(tdp), "themes": themes,
                                "designerPage": rules_designer_page(tdp, data_dir)})
        files = {}
        groups = []
        for t in themes:
            res = designer["themes"][t["id"]]
            files[f"themes/{t['id']}.txt"] = {**designer_outputs(res, t["data"]), **python_theme(tdp, data_dir, res)}
            group = pages_of(tdp, data_dir, res)
            for c in group["cases"]:
                c["id"] = f"{t['id']}: {c['id']}"
            groups.append(group)
        hostile = designer["units"].pop("generateThemeSections_hostile")
        fixture = designer["themes"]["fixture-every-field"]
        palettes = {m: {"settings": json.loads(fixture["state"])[m], "variables": fixture["modes"][m]["base"]} for m in MODES}
        pages = run_harness({"phase": "every page", "scripts": page_parts(tdp), "groups": groups, "palettes": palettes,
                             "loader": page_script(tdp, allow_personal_themes=True)})
        for key, text in page_outputs(pages["cases"], groups).items():
            tid, rest = key[len("bootloader: enforceTheme "):].split(": ", 1)
            files[f"themes/{tid}.txt"][f"bootloader: enforceTheme {rest}"] = text
        units = units_text(designer["units"])
        for k in ("vars", "structural", "gradient", "custom"):
            units[f"generateThemeSections over hostile mode data: {k}"] = hostile[k]
        files["designer-units.txt"] = units
        files["bootloader-units.txt"] = units_text(pages["units"])
        files["python-units.txt"] = python_units(tdp, data_dir)
        rules = {**python_rules(tdp, data_dir), **units_text(designer["rules"]), **units_text(pages["rules"])}
        files["rules.txt"] = dict(sorted(rules.items()))
        return files


def render(files):
    """{path: text} for the golden folder, long texts that repeat moved to
    shared.txt and referenced by hash."""
    counts = {}
    for sections in files.values():
        for text in sections.values():
            if len(text) >= SHARED_MIN:
                counts[text] = counts.get(text, 0) + 1
    shared = {sha(t): t for t, n in counts.items() if n > 1}
    out = {}
    for path, sections in files.items():
        parts = [f"# {path} - written by golden.py --update, do not edit\n"]
        for key, text in sections.items():
            h = sha(text)
            body = f"@shared {h}" if h in shared and shared[h] == text else text
            if MARK in body or MARK in key:
                raise RuntimeError(f"{path}: {key} contains the section marker")
            parts.append(f"\n{MARK}{key}\n{body}\n")
        out[path] = "".join(parts)
    out["shared.txt"] = "# shared.txt - long outputs that repeat across themes, by sha256 - written by golden.py --update\n" + "".join(
        f"\n{MARK}{h}\n{t}\n" for h, t in sorted(shared.items()))
    return out


HEADER = re.compile(r"^#=# (.+)$", re.M)


def parse(text):
    """{section: text} from a golden file; a section's text runs from its
    header to the next one, less the blank line render() puts before it."""
    marks = list(HEADER.finditer(text))
    out = {}
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(text)
        body = text[m.end() + 1:end]
        out[m.group(1)] = body[:-2] if i + 1 < len(marks) else body[:-1]
    return out


def load_golden():
    if not GOLDEN.is_dir():
        return None
    shared = parse((GOLDEN / "shared.txt").read_text(encoding="utf-8")) if (GOLDEN / "shared.txt").exists() else {}
    files = {}
    for f in sorted(GOLDEN.rglob("*.txt")):
        rel = f.relative_to(GOLDEN).as_posix()
        if rel == "shared.txt":
            continue
        sections = parse(f.read_text(encoding="utf-8"))
        for k, v in sections.items():
            if v.startswith("@shared "):
                sections[k] = shared.get(v[8:], f"<missing shared block {v[8:]}>")
        files[rel] = sections
    return files


def compare(expected, actual):
    """Readable differences, one per distinct change: the same change in
    several themes is printed once with every theme it affects."""
    groups = {}
    for path in sorted(set(expected) | set(actual)):
        e, a = expected.get(path), actual.get(path)
        if e is None or a is None:
            groups.setdefault(("file " + ("added" if e is None else "removed"), ""), []).append(path)
            continue
        for key in list(e) + [k for k in a if k not in e]:
            if key not in a:
                groups.setdefault((f"section removed: {key}", ""), []).append(path)
            elif key not in e:
                groups.setdefault((f"section added: {key}", a[key][:2000]), []).append(path)
            elif e[key] != a[key]:
                diff = "\n".join(difflib.unified_diff(e[key].split("\n"), a[key].split("\n"), "golden", "now", n=2, lineterm=""))
                if len(diff) > 6000:
                    diff = diff[:6000] + f"\n... ({len(diff) - 6000} more characters of diff)"
                groups.setdefault((key, diff), []).append(path)
    return groups


def main():
    started = time.time()
    # The function logs its warnings (a corrected designer_url, a failing
    # fragment the registry case feeds it); they're expected here
    logging.disable(logging.CRITICAL)
    update = "--update" in sys.argv[1:]
    try:
        with tempfile.TemporaryDirectory() as folder:
            broken = broken_promises(load_function(FUNCTION_FILE, folder), folder)
        if "--promises" in sys.argv[1:]:
            print("\n".join(broken) or f"{len(PROMISES)} promises kept")
            return 1 if broken else 0
        actual = collect()
    except AttributeError as e:
        print(f"FAIL: {e}\nThis check uses that name. If it was renamed, follow it here or in golden-harness.js, "
              "then see that the golden data still passes.", file=sys.stderr)
        return 2
    except RuntimeError as e:
        print(f"FAIL: {e}", file=sys.stderr)
        return 2
    if update:
        if GOLDEN.exists():
            shutil.rmtree(GOLDEN)
        for rel, text in render(actual).items():
            p = GOLDEN / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text, encoding="utf-8")
        n = sum(len(s) for s in actual.values())
        print(f"Wrote {n} outputs in {len(actual)} files to {GOLDEN} ({time.time() - started:.1f}s)")
        return 0
    expected = load_golden()
    if expected is None:
        print("No golden data: run with --update first", file=sys.stderr)
        return 2
    groups = compare(expected, actual)
    total = sum(len(s) for s in expected.values())
    for sentence in broken:
        print(f"BROKEN: {sentence}\n")
    if not groups:
        print(f"golden: {total} outputs in {len(expected)} files match, {len(PROMISES) - len(broken)} of {len(PROMISES)} promises kept ({time.time() - started:.1f}s)")
        return 1 if broken else 0
    print(f"golden: {sum(len(v) for v in groups.values())} differences from {FUNCTION_FILE}\n")
    for (key, diff), paths in groups.items():
        where = ", ".join(p.removeprefix("themes/").removesuffix(".txt") for p in paths)
        print(f"== {key}\n   in {len(paths)}: {where}")
        if diff:
            print("   " + diff.replace("\n", "\n   "))
        print()
    print(f"({time.time() - started:.1f}s) If the change is intended, run with --update and commit the golden data.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
