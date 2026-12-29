---
title: Theme from a brand color
access: team Design
folder: theme-work
days: 11
made: 171
---
## You
Our customer's color is `#7c3aed`. I need a theme for a demo tomorrow.

## Preview Model
Its hue is 293. Use it for the grays with much less color, and keep the brand color itself for the accent. Open WebUI shows no accent by itself, so two lines of CSS give it to links and to the message box while you type.

```json
{
  "name": "Violet demo",
  "version": "1.0.0",
  "dark": {
    "h": 293, "c": 20, "l": 15, "accent": "#9054ff", "customCssEnabled": true,
    "customCSS": ".markdown-prose a { color: var(--tdp-accent); } #message-input-container:focus-within { border-color: var(--tdp-accent); }"
  },
  "light": {
    "h": 293, "c": 12, "l": 20, "accent": "#7c3aed", "customCssEnabled": true,
    "customCSS": ".markdown-prose a { color: var(--tdp-accent); } #message-input-container:focus-within { border-color: var(--tdp-accent); }"
  }
}
```

Save it as a `.json` file and drop it on the designer. [Brand color to palette](/artifacts/brand-color) does the same for any other color.

Before it goes on an instance with more than 50 users, read `docs.openwebui.com/license`. It counts a company's own colors as branding, and that needs an enterprise license.

## You
Why isn't the accent the brand color in Dark?

## Preview Model
Because links are text, and on the dark page it's a bit too dark to read. `#7c3aed` reaches a contrast of 3.4 there, and text needs 4.5. `#9054ff` is the same color a little lighter, and reaches 4.5.

On white it's fine as it is, with 5.6.

## Next
- Which mode should I preview first for a new preset?
- How do I keep contrast accessible across all twelve steps?
