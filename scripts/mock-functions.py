#!/usr/bin/env python3
"""Gets the facts about G30's other event functions from openwebui.com for the mock's Settings > Functions.

    python3 scripts/mock-functions.py && node scripts/mock-contents.js

Writes docs/assets/mock/contents/functions/<id>.json: the name, version, description and valves. The code
stays on openwebui.com, where the mock gets it once somebody opens it. A new one also needs a line in _about.md.
"""

import ast
import json
import pathlib
import urllib.request

POSTS = {
    "chat_pets": "231903fd", "message_reactions": "19c9099a", "collapsed_sidebar_folders": "3199d6bd", "chat_message_rail": "117160cf",
    "chat_references": "cbc70965", "copy_menu": "0e169f2d", "tiling_panes": "9543ab2a", "interface_toggles": "91fec76f",
    "readable_generation_info": "ed480d8c", "texting_bubbles": "7f1d7df1", "compact_action_toolbar": "0f5a06d8", "message_loading_indicator": "4fdc6152",
}
API = "https://api.openwebui.com/api/v1/posts/"
OUT = pathlib.Path(__file__).resolve().parent.parent / "docs/assets/mock/contents/functions"


def get(address):
    request = urllib.request.Request(address, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=30) as answer:
        return answer.read().decode()


def valves_of(code):
    """The fields of class Valves, as Open WebUI's dialog gets them."""
    tree, found = ast.parse(code), []
    names = {t.id: n.value for n in tree.body if isinstance(n, ast.Assign) for t in n.targets if isinstance(t, ast.Name)}

    def value(node):
        return ast.literal_eval(names.get(node.id, node) if isinstance(node, ast.Name) else node)

    for cls in ast.walk(tree):
        if not (isinstance(cls, ast.ClassDef) and cls.name == "Valves"):
            continue
        for field in cls.body:
            if not isinstance(field, ast.AnnAssign):
                continue
            said, kind = {k.arg: k.value for k in field.value.keywords}, ast.unparse(field.annotation)
            default = value(said["default"] if "default" in said else field.value.args[0])
            one = {"key": field.target.id, "title": field.target.id.title().replace("_", " "), "type": kind if kind in ("bool", "int", "float") else "str",
                   "default": default, "about": value(said["description"]) if "description" in said else ""}
            if kind.startswith("Literal["):
                one["input"] = {"type": "select", "options": list(ast.literal_eval("(" + kind[8:-1] + ",)"))}
            found.append(one)
    return found


def main():
    for name, short in POSTS.items():
        slug = f"{name}_{short}"
        page = get(f"https://openwebui.com/posts/{slug}")
        start = page.index(short + "-")
        post = page[start:start + 36]
        function = json.loads(get(API + post))["data"]["function"]
        meta, code = function["meta"], function["content"]
        manifest = meta["manifest"]
        facts = {"title": function["name"], "version": manifest["version"], "description": meta["description"],
                 "home": f"https://openwebui.com/posts/{slug}", "source": API + post, "valves": valves_of(code)}
        if manifest.get("funding_url"):
            facts["funding"] = manifest["funding_url"]
        (OUT / f"{name}.json").write_text(json.dumps(facts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(name, manifest["version"], len(facts["valves"]), "valves")


if __name__ == "__main__":
    main()
