#!/usr/bin/env python3
"""Print a live map of event-function/theme_designer_pro_event.py.

Line numbers drift with every edit, so nothing (people or agents) should
navigate this file by remembered line numbers. Run this instead:

    python3 scripts/map-function.py                    # parts, and the scripts and pages in them
    python3 scripts/map-function.py --symbols          # plus every function and class
    python3 scripts/map-function.py --only THEME_JS --symbols

Parts are found by the headings in the file, "# PART 6   LIVE CONNECTION".
"""

import argparse
import ast
import re
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / "event-function" / "theme_designer_pro_event.py"
PART = re.compile(r"^# (PART \d+)\s+(.+)")
JS_FUNCTION = re.compile(r"^\s*(?:async\s+)?function\*?\s+(\w+)\s*\(|^\s*const\s+(\w+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>")


def browser_constants(tree):
    """{first line: (name, last line)} of the scripts, styles and pages, which are raw strings."""
    return {node.lineno: (node.targets[0].id, node.end_lineno) for node in tree.body
            if isinstance(node, ast.Assign) and isinstance(node.value, ast.Constant)
            and isinstance(node.value.value, str) and node.end_lineno - node.lineno > 2}


def python_symbols(tree):
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            yield node.lineno, f"{'class' if isinstance(node, ast.ClassDef) else 'def'} {node.name}"
            for inner in node.body if isinstance(node, ast.ClassDef) else ():
                if isinstance(inner, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    yield inner.lineno, f"def {node.name}.{inner.name}"


def browser_symbols(lines, first, last):
    for number in range(first, last + 1):
        found = JS_FUNCTION.match(lines[number - 1])
        if found:
            yield number, f"fn {found.group(1) or found.group(2)}"


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--symbols", action="store_true", help="list functions and classes too")
    ap.add_argument("--only", help="one part or constant, such as 'PART 6' or THEME_JS")
    ap.add_argument("--file", default=str(SRC))
    args = ap.parse_args()

    source = Path(args.file).read_text(encoding="utf-8")
    lines, tree = source.splitlines(), ast.parse(source)
    version = re.search(r'^VERSION = "([^"]+)"', source, re.M)
    print(f"{args.file}: {len(lines)} lines\nVERSION {version.group(1) if version else '?'}\n")

    constants = browser_constants(tree)
    inside = {n for first, (_, last) in constants.items() for n in range(first, last + 1)}
    starts = [(n, *found.groups()) for n, line in enumerate(lines, 1) if n not in inside and (found := PART.match(line))]
    if not starts:
        raise SystemExit("no headings like '# PART 1   NAME' in this file")
    symbols = list(python_symbols(tree)) if args.symbols else []

    print(f"{'':44}{'start':>6} {'end':>6} {'lines':>6}")
    for (first, part, title), following in zip(starts, [*starts[1:], (len(lines) + 1, "", "")]):
        last = following[0] - 1
        whole = not args.only or args.only == part
        if whole:
            print(f"{part + '  ' + title.strip():44}{first:>6} {last:>6} {last - first + 1:>6}")
            for number, name in symbols:
                if first <= number <= last:
                    print(f"    {number:>6}  {name}")
        for begin, (name, end) in constants.items():
            if first <= begin <= last and (whole or args.only == name):
                print(f"  {name:42}{begin:>6} {end:>6} {end - begin + 1:>6}")
                if args.symbols and name.endswith("_JS"):
                    for number, symbol in browser_symbols(lines, begin, end):
                        print(f"    {number:>6}  {symbol}")


if __name__ == "__main__":
    main()
