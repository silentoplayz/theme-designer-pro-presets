#!/usr/bin/env python3
"""Checks that what the top of the function file says about it is true.

The file starts with a guide for whoever wants to know what it does to an Open
WebUI: words to search for with the only places they are in, and the lists the
code runs from. This reads both out of the file and compares them with the rest
of it. Nothing is run, and it needs only Python.

Usage:
  python3 tests/event-function/audit.py            # check
  python3 tests/event-function/audit.py --prove    # also try contradictions,
                                                   # and expect each to be found

FUNCTION_FILE=<path> checks another function file.
"""

import ast
import io
import itertools
import os
import re
import sys
import tokenize
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FUNCTION_FILE = Path(os.environ.get("FUNCTION_FILE") or ROOT / "event-function" / "theme_designer_pro_event.py")
BROWSER = re.compile(r"_(JS|MARKUP|STYLE|DOCS)$")  # constants that hold what a browser gets
SHARED = 10  # the part with the blocks other plugins carry too, which nobody changes here


class File:
    """The function file, taken apart once for all checks."""

    def __init__(self, source):
        self.source = source
        self.lines = source.split("\n")
        self.tree = ast.parse(source)
        self.top = [n for n in self.tree.body if not isinstance(n, ast.Expr)]
        self.code = self.without_comments()
        self.text = "\n".join(self.code)
        self.places = self.name_the_places()
        self.parts = {int(m[2]): (source.count("\n", 0, m.start()) + 1, m[3].strip())
                      for m in re.finditer(r"^(# )PART (\d+)   (.+)$", source, re.M)}

    def without_comments(self):
        """The lines with comments and docstrings blanked. In browser code only
        whole lines of comment: `//` in the middle of one may be an address."""
        lines = list(self.lines)

        def blank(start, end):
            for i in range(start[0] - 1, end[0]):
                a = start[1] if i == start[0] - 1 else 0
                b = end[1] if i == end[0] - 1 else len(lines[i])
                lines[i] = lines[i][:a] + " " * (b - a) + lines[i][b:]

        for token in tokenize.generate_tokens(io.StringIO(self.source).readline):
            if token.type == tokenize.COMMENT:
                blank(token.start, token.end)
        for node in ast.walk(self.tree):
            if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                blank((node.lineno, node.col_offset), (node.end_lineno, node.end_col_offset))
        return [re.sub(r"^(\s*)//.*$", r"\1", line) for line in lines]

    def name_the_places(self):
        """What a reader would call the place of each line: a function, a class
        with its method, a table, or a browser constant with the last function
        that starts above the line."""
        places = {}
        for node in self.top:
            label = getattr(node, "name", None) or assigned(node)
            if not label:
                continue
            inner = ""
            for i in range(node.lineno, node.end_lineno + 1):
                if BROWSER.search(label) or isinstance(node, ast.ClassDef):
                    m = re.search(r"\b(?:function\*?|def) (\w+)\(", self.lines[i - 1])
                    inner = m[1] if m else inner
                places[i] = (label, inner)
        return places

    def table(self, name):
        """The node of one of Part 1's lists."""
        for node in self.top:
            if assigned(node) == name:
                return node.value
        sys.exit(f"the file has no list {name}")

    def keys(self, name):
        return {key.value for key in self.table(name).keys}

    def browser_code(self):
        """constant -> its code without comments"""
        return {assigned(n): "\n".join(self.code[n.lineno - 1:n.end_lineno]) for n in self.top
                if isinstance(n, ast.Assign) and BROWSER.search(assigned(n)) and isinstance(n.value, ast.Constant)}

    def in_shared_blocks(self, line):
        return self.parts[SHARED][0] <= line < self.parts[SHARED + 1][0]


def assigned(node):
    """The name a top-level assignment gives, or ""."""
    if isinstance(node, (ast.Assign, ast.AnnAssign)):
        return getattr(node.targets[0] if isinstance(node, ast.Assign) else node.target, "id", "")
    return ""


# ── The checks: each yields what isn't true ──

def searches(f):
    """"Search for / Found only in", both ways."""
    head = f.source[f.source.index("#   Search for"):].split("\n\n")[0]
    head = re.sub(r",\n#\s{20,}", ", ", head)  # a list that goes on in the next line
    claims = re.findall(r"^#   (?!---|Search for)(\S.*?) {2,}(\S.*)$", head, re.M)
    if len(claims) < 5:
        yield "the list of searches wasn't found"
    for words, where in claims:
        allowed = {tuple(place.split()) for place in where.split(", ") if place != "nowhere"}
        used = set()
        for i, line in enumerate(f.code, 1):
            if not re.search(r"(?<!\w)" + re.escape(words), line):
                continue
            label, inner = f.places.get(i, ("the top level", ""))
            if re.match(r"\s*(async )?def ", line) and words.rstrip("(") == label:
                continue  # where it is defined
            hit = next((a for a in allowed if a in ((label,), (label, inner), (inner,))), None)
            used.add(hit)
            if hit is None:
                yield f"line {i}: `{words}` in {label} {inner}".rstrip() + ", which the top of the file doesn't say"
        for place in allowed - used:
            yield f"the top of the file says `{words}` is in {' '.join(place)}, and it isn't"


def parts(f):
    """The table of parts, and what is said about their size."""
    head = f.source[:f.source.index("#   Search for")]
    said = {int(n): name.strip() for n, name in re.findall(r"^#   Part (\d+) {2,}(.+?)(?: {2,}.*)?$", head, re.M)}
    if list(said) != sorted(f.parts) or sorted(f.parts) != list(f.parts):
        yield f"the top of the file lists the parts {list(said)}, and it has {list(f.parts)}"
    for n, name in said.items():
        if n in f.parts and name.upper() != f.parts[n][1].upper():
            yield f"Part {n} is called {name!r} at the top and {f.parts[n][1]!r} where it starts"
    starts = [line for line, _ in f.parts.values()] + [len(f.lines)]
    sizes = {n: b - a for n, a, b in zip(f.parts, starts, starts[1:])}
    about = re.search(r"Part 1 is about (\d+) lines", head)
    if not about or abs(sizes[1] - int(about[1])) > 50:
        yield f"Part 1 has {sizes[1]} lines, and the top of the file says something else"
    if "two thirds of the file" in head and not 0.6 < sizes[12] / len(f.lines) < 0.73:
        yield f"Part 12 is {sizes[12] / len(f.lines):.0%} of the file, not two thirds"


def lifecycle(f):
    rows = {row.value: row_steps for row, row_steps in zip(f.table("LIFECYCLE").keys, ast.literal_eval(f.table("LIFECYCLE")).values())}
    run = set(re.findall(r"\brun(?:_at_once)?(?:\(|, )\"([^\"]+)\"", f.text))
    for moment in rows.keys() - run:
        yield f"nothing runs the row {moment!r} of 1.7"
    for moment in run - rows.keys():
        yield f"the code runs {moment!r}, which 1.7 doesn't list"
    steps = {n.name for n in f.top if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
             and any(getattr(d, "id", "") == "step" for d in n.decorator_list)}
    for name in steps ^ set(" ".join(rows.values()).split()):
        yield f"the step {name} is in 1.7 or in Part 9, but not in both"


def used_and_listed(f, name, used, where, listed=None):
    listed = f.keys(name) if listed is None else listed
    for one in sorted(used - listed):
        yield f"{one!r} is used, and {where} doesn't list it"
    for one in sorted(listed - used):
        yield f"{where} lists {one!r}, and nothing uses it"


def lists(f):
    """The lists of 1.1, 1.3, 1.4 and 1.5 against the code that uses them.
    A name the code puts together or hands on is found as a word in quotes."""
    browser = f.browser_code()
    python = "\n".join(line for i, line in enumerate(f.code, 1) if f.places.get(i, ("",))[0] not in browser)
    after_the_lists = python[python.index("class Valves"):]

    scripts = "\n".join(browser.values())

    def through(table):
        """The names read off a table: by the server, by a script it put the
        table into, and by the designer, which has it in its CONFIG."""
        yield from re.findall(r'\b%s\["(\w+)"\]' % table, after_the_lists)
        for code in browser.values():
            for variable in re.findall(r"const (\w+) = \{\{js:%s\}\}" % table, code):
                yield from re.findall(r"(?<![\w.])%s\.(\w+)" % variable, code)
        for member in re.findall(r'"(\w+)": %s,' % table, after_the_lists):
            yield from re.findall(r"\b%s\.(\w+)" % member, scripts)
            for taken_apart in re.findall(r"\{([\w, ]+)\} = \w+\.%s\b" % member, scripts):
                yield from re.findall(r"\w+", taken_apart)
    yield from used_and_listed(f, "ELEMENTS", set(re.findall(r"\bELEMENTS\.(\w+)", scripts)), "1.1")
    yield from used_and_listed(f, "OPEN_WEBUI_API", set(through("OPEN_WEBUI_API")), "1.5")
    yield from used_and_listed(f, "OUTSIDE", set(through("OUTSIDE")), "1.5")

    files = f.keys("FILES")
    quoted = set(re.findall(r'"(\w+)"', after_the_lists))
    named = set(re.findall(r'\.file\("(\w+)"', after_the_lists))
    yield from used_and_listed(f, "FILES", named | (files & quoted), "1.3")

    kept, theirs = f.keys("BROWSER_KEYS"), f.keys("OWUI_KEYS")
    named = set(re.findall(r"\bStored\.\w+\('(\w+)'", scripts))
    in_quotes = {word for quote in re.findall(r"'([\w ]+)'", scripts) for word in quote.split()}
    # Old versions left some that only Factory Reset still knows
    wiped = {key.value for key, row in zip(f.table("BROWSER_KEYS").keys, f.table("BROWSER_KEYS").values)
             if any(k.arg == "wiped" for k in row.keywords)} if "Stored.wipe()" in scripts else set()
    yield from used_and_listed(f, "BROWSER_KEYS", named | wiped | ((kept | theirs) & in_quotes), "1.4", kept | theirs)
    in_docs = set(re.findall(r"\w+", re.sub(r"//.*|own:", "", ast.literal_eval(f.table("KEYS_IN_DOCS")))))
    for key, row in zip(f.table("BROWSER_KEYS").keys, f.table("BROWSER_KEYS").values):
        in_tab = any(k.arg == "lasts" and k.value.value == "tab" for k in row.keywords)
        if not in_tab and key.value not in in_docs and key.value != "account":
            yield f"the Docs' list of what to delete leaves out {key.value!r}"


def events(f):
    """The events and the channel of 1.1, by the names scripts send and hear."""
    code = "\n".join(code for name, code in f.browser_code().items() if name.endswith("_JS"))
    used = set(re.findall(r"\b(?:new (?:Custom)?Event|new BroadcastChannel|addEventListener)\('([a-z]+-[\w-]+)'", code))
    yield from used_and_listed(f, "EVENTS", used, "1.1", set(ast.literal_eval(f.table("EVENTS"))))


def on_window(f):
    """What a page finds on `window`, and which functions are wrapped."""
    scripts = {name: code for name, code in f.browser_code().items() if name.endswith("_JS")}
    code = "\n".join(scripts.values())
    names = set(ast.literal_eval(f.table("ON_WINDOW")))
    left = set(re.findall(r"\bwindow\.(\w+)\s*(?:\?\?|\|\|)?=(?!=)", code))
    for i, line in enumerate(f.code, 1):
        if re.search(r"\bwindow\[\w+\]\s*=(?!=)", line):  # the name comes from the callers
            left |= set(re.findall(r"\b%s\('(\w+)'" % f.places[i][1], code)) or {f"[...] in line {i}"}
    for name in sorted(left - names):
        yield f"window.{name} is set, and 1.1 doesn't list it"
    for name in sorted(n for n in names if not re.search(r"\b%s\b" % n, code)):
        yield f"1.1 lists window.{name}, and nothing uses it"
    listed = set(ast.literal_eval(f.table("WRAPS")))
    wrapped = set(re.findall(r"\bwrap\('([\w.]+)'", code)) | {name for name in listed if f"'{name}'" in code}
    yield from used_and_listed(f, "WRAPS", wrapped, "1.1", listed)


def names_in_part_1(f):
    """Functions Part 1 names in its comments, and the numbers it gives."""
    first, last = f.parts[1][0], f.parts[2][0]
    comments = "\n".join(line for line in f.lines[first:last] if line.startswith("#"))
    comments = re.sub(r"\n#\s*", " ", comments)
    browser = "\n".join(f.browser_code().values())
    for module, name in re.findall(r"\(([A-Z]\w+)\.(\w+)\)", comments):
        body = re.search(r"^const %s = .*?(?=^const [A-Z]|\Z)" % module, browser, re.M | re.S)
        handed_out = body and body[0][body[0].rindex("return {"):]
        if not body or not re.search(r"\bfunction\*? %s\(" % name, body[0]) and not re.search(r"[{,]\s*%s\b" % name, handed_out):
            yield f"Part 1 names {module}.{name}, which doesn't exist"
    functions = {n.name for n in f.top if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))}
    for name in re.findall(r"\(([a-z]+_\w+)\)|\band ([a-z]+_\w+_\w+) ", comments):
        if (name[0] or name[1]) not in functions:
            yield f"Part 1 names {name[0] or name[1]}, which doesn't exist"
    streams = ast.literal_eval(f.table("STREAMS_AT_MOST"))
    if f"({streams} at once per worker)" not in comments:
        yield f"a worker holds {streams} streams, and 1.6 gives another number"


def silence(f):
    """No failure is passed over without a word on why that is fine. The
    shared blocks, which are the same in every plugin, are left as they are."""
    for node in ast.walk(f.tree):
        if isinstance(node, ast.ExceptHandler) and not f.in_shared_blocks(node.lineno):
            if node.type is None:
                yield f"line {node.lineno}: a bare except catches even what stops the server"
            if all(isinstance(n, ast.Pass) for n in node.body):
                yield f"line {node.lineno}: an error is passed over without a word"
    empty = r"catch\s*(?:\([^)]*\))?\s*\{\s*\}|\.catch\(\s*(?:\(\s*\w*\s*\)|\w+)\s*=>\s*\{\s*\}\s*\)"
    for node in f.top:
        name = assigned(node)
        if name.endswith("_JS") and isinstance(node.value, ast.Constant):
            code = "\n".join(f.code[node.lineno - 1:node.end_lineno])
            for m in re.finditer(empty, code):
                yield f"line {node.lineno + code.count(chr(10), 0, m.start())}: an error is passed over without a word"


def index(f):
    """The lists at the head of Parts 11 and 12 name every script, stylesheet and
    piece of markup, in the order they are in, and each of them is used."""
    for number in (11, 12):
        start = f.parts[number][0]
        end = f.parts[number + 1][0]
        head = "\n".join(itertools.takewhile(lambda line: line.startswith("#"), f.lines[start:]))
        said = re.findall(r"^#   ([A-Z][A-Z_]+) {2,}\S", head, re.M)
        there = [assigned(n) for n in f.top if start <= n.lineno < end and isinstance(n, ast.Assign)
                 and f.lines[n.lineno - 1].startswith(f'{assigned(n)} = r"""')]
        for name in there:
            if name not in said:
                yield f"the list at the head of Part {number} lacks {name}"
            elif len(re.findall(rf"\b{name}\b", "\n".join(line for line in f.code if not re.match(rf"{name} = ", line)))) < 1:
                yield f"nothing uses {name}"
        for name in said:
            if name not in there:
                yield f"Part {number} lists {name}, which isn't in it"
        if sorted(said) == sorted(there) and said != there:
            yield f"Part {number} lists its scripts in another order than they are in"


def one_name(f):
    """What a script part hands out has the name it has inside, so that the
    search the head of Part 11 describes finds it: `what`, or a short function
    right there, but not `what: another`."""
    for name, code in f.browser_code().items():
        for m in re.finditer(r"(?ms)^    return \{(.*?)\}?;\n\}\)\(\);", code):
            for given, inner in re.findall(r"(?<![\w.?])(\w+): ([A-Za-z_$][\w$]*)(?=\s*[,}\n]|\s*$)", m[1]):
                if given != inner and inner not in ("null", "true", "false"):
                    yield f"{name} hands out {inner} under another name, {given}"


def last_line(f):
    last = f.tree.body[-1]
    if not (isinstance(last, ast.Expr) and ast.unparse(last) == "rehearse()"):
        yield "the file doesn't end with rehearse(), which compares the routes, gates and handlers as it loads"


CHECKS = (searches, parts, lifecycle, lists, events, on_window, names_in_part_1, silence, index, one_name, last_line)


def problems(source):
    f = File(source)
    return [problem for check in CHECKS for problem in check(f)]


# ── Proof that the checks find something ──

def in_python(code):
    return lambda source: re.sub(r"(?m)^(?=# =+\n# PART 13 )", lambda _: code + "\n\n\n", source, count=1)


def in_browser(code):
    return lambda source: re.sub(r'(?m)^(CONTROLS_JS = r""")$', lambda m: f"{m[1]}\nfunction tried_out() {{\n    {code}\n}}", source, count=1)


def in_page_scripts(code):
    return lambda source: re.sub(r"(?m)^(?=START_JS = )", lambda _: code + "\n\n\n", source, count=1)


def instead(old, new):
    return lambda source: source.replace(old, new, 1)


CONTRADICTIONS = (  # what, the words the finding has to have, how
    ("a second place that writes files", "`os.replace` in tried_out", in_python('def tried_out():\n    os.replace("a", "b")')),
    ("a second place that reads files", "`with open(` in tried_out", in_python('def tried_out():\n    with open("a") as f:\n        return f')),
    ("a route added elsewhere", "`Route(` in tried_out", in_python('def tried_out():\n    return Route("/x", None)')),
    ("a connection of the server's own", "`httpx` in tried_out", in_python("def tried_out():\n    import httpx")),
    ("a message to pages from elsewhere", "`tell(` in tried_out", in_python('def tried_out(app):\n    tell(app, "x")')),
    ("a request to a new host", "`https://` in CONTROLS_JS tried_out", in_browser("return Net.outside('https://evil.test/');")),
    ("a request past the one place", "`fetch(` in CONTROLS_JS tried_out", in_browser("return fetch('/api/v1/users/');")),
    ("markup put on the page elsewhere", "`innerHTML` in CONTROLS_JS tried_out", in_browser("document.body.innerHTML = CONFIG.name;")),
    ("storage touched directly", "`localStorage` in CONTROLS_JS tried_out", in_browser("localStorage.setItem('x', '1');")),
    ("a claim that is no longer true", "says `os.replace` is in write_together", instead("os.replace(", "replace_file(")),
    ("a storage key nobody listed", "'secret' is used", in_browser("Stored.write('secret', '1');")),
    ("a listed storage key nobody uses", "lists 'tried_out'", instead("BROWSER_KEYS = {\n", 'BROWSER_KEYS = {\n    "tried_out": Key("tried_out"),\n')),
    ("a storage key the Docs leave out", "leaves out 'ignored_updates'", instead(" ignored_updates\n", "\n")),
    ("a file nobody listed", "'secret' is used", in_python('def tried_out():\n    return INSTANCE.file("secret")')),
    ("an element nobody listed", "'tried_out' is used", in_browser("return ELEMENTS.tried_out;")),
    ("an event nobody listed", "'owui-tried-out' is used", in_browser("window.dispatchEvent(new Event('owui-tried-out'));")),
    ("a name left on window", "window.tried_out is set", in_browser("window.tried_out = {};")),
    ("a function wrapped in secret", "'history.back' is used", in_browser("Look.wrap('history.back', (go) => go);")),
    ("a lifecycle row nobody runs", "nothing runs the row 'tried_out'", instead("LIFECYCLE = {\n", 'LIFECYCLE = {\n    "tried_out": "start_relay",\n')),
    ("a moment 1.7 doesn't list", "the code runs 'tried_out'", in_python('async def tried_out(now):\n    await run("tried_out", now)')),
    ("a step 1.7 doesn't list", "the step tried_out", in_python("@step\ndef tried_out(now):\n    return now")),
    ("a part under another name", "Part 4 is called", instead("# PART 4   FILES", "# PART 4   STORAGE")),
    ("a function Part 1 names wrongly", "Part 1 names Format.wash", instead("(Format.fromFile)", "(Format.wash)")),
    ("a limit that is another one", "streams, and 1.6 gives another number", instead("(8192 at once", "(4096 at once")),
    ("a silent except", "without a word", in_python("def tried_out():\n    try:\n        return 1\n    except ValueError:\n        pass")),
    ("a bare except", "a bare except", in_python("def tried_out():\n    try:\n        return 1\n    except:\n        return 2")),
    ("a silent catch", "without a word", in_browser("try { steps(); } catch (error) {\n    }")),
    ("a silent promise", "without a word", in_browser("send('/x').catch(() => {});")),
    ("a script the index lacks", "lacks TRIED_OUT_JS", in_page_scripts('TRIED_OUT_JS = r"""\nstart();\n"""')),
    ("a script nothing uses", "nothing uses TRIED_OUT_JS", lambda source: in_page_scripts('TRIED_OUT_JS = r"""\nstart();\n"""')(
        source.replace("#   START_JS  ", "#   TRIED_OUT_JS        an addition\n#   START_JS  "))),
    ("an index with a script that is gone", "lists GONE_JS", instead("#   START_JS  ", "#   GONE_JS             nothing\n#   START_JS  ")),
    ("a function handed out under another name", "under another name", instead("return { start, rich, clear };", "return { start, rich, clean: clear };")),
    ("the checks at load left out", "doesn't end with rehearse()", lambda source: source.rstrip().removesuffix("rehearse()")),
)


def attempt(n):
    """Puts contradiction n into a copy of the text, and what was found then."""
    source, (what, words, put_in) = FUNCTION_FILE.read_text(encoding="utf-8"), CONTRADICTIONS[n]
    changed = put_in(source)
    if changed == source:
        return what, "no place found to try it"
    return what, next((p for p in problems(changed) if words in p), None)


def prove():
    """The contradictions that weren't found."""
    missed = []
    with ProcessPoolExecutor(6) as pool:
        for what, hit in pool.map(attempt, range(len(CONTRADICTIONS))):
            print(f"  tried {what}: {hit or 'NOT FOUND'}")
            missed += [] if hit and not hit.startswith("no place") else [what]
    return missed


def main():
    source = FUNCTION_FILE.read_text(encoding="utf-8")
    found = problems(source)
    print("\n".join(found) or "What the top of the file says is what the file does.")
    if "--prove" in sys.argv[1:]:
        found = [*found, *prove()]
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
