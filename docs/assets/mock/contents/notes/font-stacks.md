---
title: Fonts without loading anything
by: Mia Chen
access: team Design
age: 33d
made: 305d
tags: design, writing
folder: theme-work
---
A theme can use every font that's on the reader's device already. The browser takes the first one in the list that it finds. More in [Font pairings](/notes/fonts).

## The device's own

```css
html, body, input, textarea, button, select {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}
```

## A serif, only for replies

Nice for long answers. The interface keeps its own font:

```css
.chat-assistant .markdown-prose {
  font-family: Charter, 'Iowan Old Style', Georgia, serif;
}
.chat-assistant .markdown-prose :is(p, li) { line-height: 1.75; }
```

## A terminal

```css
html, body, input, textarea, button, select {
  font-family: ui-monospace, 'JetBrains Mono', Consolas, monospace;
}
```

## Things to know

- Set the font on the page and let it pass down. A rule on `*` breaks the icons and the math
- Form fields need naming, because browsers give them a font of their own
- Code blocks keep their own font either way
- Not every device has every font. That's why the list goes on after the first name, and ends with `serif`
