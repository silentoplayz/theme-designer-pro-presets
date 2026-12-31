---
title: Find every hex color in a file
archived: yes
days: 47
made: 47
---
## You
A regular expression that finds hex colors in CSS, short ones too

## Preview Model
This one takes three or six digits, and nothing in between:

```python
import re

css = "a { color: #0af; } .card { background: #1a1a2e; border-color: #12345; }"
print(re.findall(r"#(?:[0-9a-fA-F]{3}){1,2}\b", css))
```

```output
['#0af', '#1a1a2e']
```

`#12345` is left out, since it isn't a color. Colors with transparency have four or eight digits. For those, use `#(?:[0-9a-fA-F]{3,4}){1,2}\b`.

## You
Just what I needed for the old stylesheet
