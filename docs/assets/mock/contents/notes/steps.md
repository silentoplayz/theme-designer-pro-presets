---
title: Which step goes where
by: Jonas Weber
access: group Theme editors write
age: 15d
made: 212d
tags: css, color
folder: theme-work
---
Open WebUI has one scale of grays, `base-0` to `base-1000`, and builds everything from it. A theme colors that scale. This is where the steps end up, for when you write CSS or wonder why two things change together.

| Part | Dark | Light |
|---|---|---|
| The page | `900` | `0` |
| Sidebar | `950` | `50` |
| Your messages | `850` | `50` |
| Menus | `850` | `0` |
| Code blocks | `1000` | `0` |
| Bold text, headings | `0` | `900` |
| Text of an answer | `300` | `700` |
| Quiet text | `500` | `500` |
| Borders of menus | `800` | `100` |

## In your own CSS

```
#sidebar {
  border-right: 1px solid var(--color-base-800);
}
```

- `var(--color-base-800)` follows the theme, a hex color doesn't
- Most of the scale is turned around between the modes, so write both: 800 for a border in Dark is 100 in Light
- `var(--tdp-accent)` is the theme's own color, and there are `--tdp-accent-2` and `--tdp-accent-3`

> Our palette as hex colors, for slides and logos: I had it written out in [a chat](/chats/ramp-in-python).
