---
title: Our palette as hex colors
folder: theme-work
days: 15
made: 15
access: group Theme editors
---
## You
I need our palette as hex colors for some slides. It's hue 192, chroma 20, lightness 15. Can I calculate them?

## Preview Model
Yes. The designer has a fixed lightness for each of its twelve steps, moves them all by your lightness, and gives them your hue and chroma. This does the same and turns the result into hex:

```python
from math import cos, radians, sin

RAMP = {50: .98, 100: .94, 200: .92, 300: .85, 400: .77, 500: .69,
        600: .51, 700: .42, 800: .32, 850: .27, 900: .18, 950: .14}

def to_hex(l, c, h):
    a, b = c * cos(radians(h)), c * sin(radians(h))
    x = (l + .3963377774 * a + .2158037573 * b) ** 3
    y = (l - .1055613458 * a - .0638541728 * b) ** 3
    z = (l - .0894841775 * a - 1.2914855480 * b) ** 3
    rgb = (4.0767416621 * x - 3.3077115913 * y + .2309699292 * z,
           -1.2684380046 * x + 2.6097574011 * y - .3413193965 * z,
           -.0041960863 * x - .7034186147 * y + 1.7076147010 * z)
    out = ""
    for v in rgb:
        v = 12.92 * v if v <= .0031308 else 1.055 * v ** (1 / 2.4) - .055
        out += f"{round(255 * min(1, max(0, v))):02x}"
    return "#" + out

hue, chroma, lightness = 192, 20, 15  # lightness up to 20
for step, l in RAMP.items():
    print(step, to_hex(l + (lightness - 20) / 100, chroma / 1000, hue))
```
```output
50 #daeceb
100 #cddfde
200 #c6d9d7
300 #b0c2c1
400 #97a9a8
500 #7f908f
600 #4c5c5b
700 #344342
800 #1b2a29
850 #0f1e1d
900 #010a09
950 #000303
```

It prints:

| Step | Color | Where you see it in Dark |
|---|---|---|
| 50 | `#daeceb` | hardly anywhere |
| 300 | `#b0c2c1` | the text of an answer |
| 500 | `#7f908f` | quiet text |
| 800 | `#1b2a29` | borders |
| 850 | `#0f1e1d` | your messages, menus |
| 900 | `#010a09` | the page |
| 950 | `#000303` | the sidebar |

## You
And if I set the lightness above 20?

## Preview Model
Then the last lines are off. **Up to 20** all steps move by the same amount, as here. **Above 20** the lightest step stays where it is and the others close in on it, so that text keeps its contrast. For such a palette, take the values from the designer instead: they are in the file its **CSS** button downloads.

## Next
- How do I keep contrast accessible across all twelve steps?
- Why OKLCH instead of HSL for the ramp?
