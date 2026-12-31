---
title: See where you are when you use the keyboard
folder: theme-work
number: 29
status: done
priority: high
by: Amara Okafor
for: Jonas Weber
tags: contrast, css
age: 17d
made: 24d
since: 17d
---
With `Tab` I lose my place on our dark theme. The ring is there, only too faint.

In **Style Overrides**, for both modes:

```css
:focus-visible {
  outline: 2px solid var(--tdp-accent);
  outline-offset: 2px;
}
```

It shows for the keyboard and not for a click on a button, so nobody else gets rings everywhere.

## Jonas Weber, 17d
In. I've been through Settings with it, and I didn't get lost once.

### Amara Okafor, 17d
Now I can. Thank you!
