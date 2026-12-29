---
name: CSS for Open WebUI
by: Jonas Weber
access: public, group Theme editors write
age: 18d
about: Which selectors hold, which variables to use, and what to leave alone
---
# CSS for Open WebUI

For custom CSS in a theme (**Style Overrides** in Theme Designer Pro).

## Selectors that last

- `#sidebar` and `#sidebar-chat-item.selected`: the sidebar, and the open chat in it
- `#messages-container`: the list of messages
- `.chat-user` and `.chat-assistant`: your messages and the replies
- `.markdown-prose`: the text of a message, with `a`, `blockquote`, `code` and headings inside
- `#message-input-container`: the rounded message box. Not `#chat-input-container`, the square one inside it

## Variables

- `var(--color-base-50)` to `var(--color-base-950)`: the palette, light to dark. In Dark the page is 900 and the sidebar 950. In Light the page is 0 and the sidebar 50
- `var(--tdp-accent)`, `var(--tdp-accent-2)`, `var(--tdp-accent-3)`: the theme's accents, right for each mode
- Mix instead of guessing: `color-mix(in oklab, var(--tdp-accent) 30%, transparent)`

## Rules

1. The palette first, then Surfaces, then CSS
2. No `*`, no bare `input` or `textarea`
3. No `!important`, unless you give a background back to something that an effect has made clear
4. Nothing loaded from another address
5. With Auto-Scope on, the CSS counts for one mode. `html` and `:root` mean the page in that mode

## A good start

```css
#message-input-container:focus-within {
  border-color: var(--tdp-accent);
  box-shadow: 0 0 0 1px var(--tdp-accent);
}
```
