---
title: A list of all our theme files
by: Kenji Mori
days: 6
access: You, group Theme editors
---
## Kenji Mori
We have a folder full of theme files. I want a list with the name, the version and whether a theme has an animation.

## Preview Model
Each file is JSON with those in it. Run this in the folder:

```python
import json
from pathlib import Path

for file in sorted(Path(".").glob("*.json")):
    theme = json.loads(file.read_text(encoding="utf-8"))
    modes = [theme.get(name, {}) for name in ("dark", "light")]
    moves = any(mode.get("canvasEnabled") for mode in modes)
    print(f"{theme.get('name', file.stem):40} {theme.get('version', '-'):8} {'animated' if moves else ''}")
```

It only reads the files and changes nothing.

## Kenji Mori
Works. Can I keep the list?

## Preview Model
Yes, let the shell write it down. If the script is called `list_themes.py`:

```bash
python3 list_themes.py > themes.txt
```
