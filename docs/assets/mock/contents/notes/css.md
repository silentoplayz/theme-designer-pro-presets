---
title: CSS we keep coming back to
by: Jonas Weber
access: public, group Theme editors write
age: 6d
made: 344d
tags: design
folder: theme-work
---
Paste these into **Style Overrides** in the designer and switch **Enabled** on. With **Auto-Scope** on they count for the mode you're in, so paste them in both, or switch it off.

They use `var(--tdp-accent)`, the theme's own accent, so they still fit after you change the palette. Open WebUI shows no accent by itself. It's there for CSS and animations.

## The message box lights up while you type

```css
#message-input-container:focus-within {
  border-color: var(--tdp-accent);
  box-shadow: 0 0 0 1px var(--tdp-accent);
}
```

## Links and quotes in the accent

```css
.markdown-prose a { color: var(--tdp-accent); }
.markdown-prose blockquote { border-inline-start-color: var(--tdp-accent); }
```

## An edge around your own messages

```css
.chat-user div:has(> .markdown-prose) {
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--tdp-accent) 35%, transparent);
}
```

## The open chat stands out in the sidebar

```css
#sidebar-chat-item.selected {
  box-shadow: inset 2px 0 0 var(--tdp-accent);
}
```

## Selected text and scrollbar

```css
::selection { background: color-mix(in oklab, var(--tdp-accent) 40%, transparent); }
html { scrollbar-color: color-mix(in oklab, var(--tdp-accent) 40%, transparent) transparent; }
```

## Darker small text in Light

Only for Light, and with **Auto-Scope** on. Open WebUI's gray text has a contrast between 2.0 and 2.7 there, and this lifts it to about 5.6:

```css
body {
  --app-base-400: var(--app-base-600);
  --app-base-500: var(--app-base-600);
}
```

## Before you add a rule of your own

1. Can the palette do it? Most of a look comes from there
2. Can **Surfaces** do it? See-through sidebars, menus and dialogs live there
3. Hold on to IDs and names such as `#sidebar` or `.markdown-prose`. The small utility classes change with every version
4. Leave `*` and plain `input` alone, or Settings falls apart
