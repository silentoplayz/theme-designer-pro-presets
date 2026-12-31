---
title: A theme from a picture
access: Mia Chen, Jonas Weber
folder: theme-work
days: 9
made: 9
---
## You
Can I make a theme out of this?
![A harbor before sunrise](/pictures/harbor)

## Preview Model
You can, and most of it is one click. In the designer, **Extract** at the top of the Core Palette tab takes the strongest color of a picture as hue and chroma. Pasting the picture with `Ctrl+V` does the same.

What I'd take from yours:

| From the picture | For the theme | Value |
|---|---|---|
| The sky at the top | Hue | 220 |
| How little color the water has | Chroma | 18 |
| The pier | Lightness in Dark | 14 |
| The lamps | Accent | `#ffd9a0` |

[Try the palette](/palette/220-18-14)

1. **Extract** alone gives hue 203 and chroma 11 here, since it weighs the water and the hills as well. Mine is a little bluer and stronger
2. Set **Accent** by hand. A few warm dots never win against that much water
3. In Light the lamp color is too pale for links. Take a darker one there, `#8a5a14` for example
4. Want the picture itself behind the chat? That isn't part of a theme: each person sets a **Chat Background Image** in **Settings > Preferences**

> Lightness goes back to its default when you extract, so set it last.

## You
How would I start with the CSS for the lamps?

## Preview Model
With one line, in **Style Overrides**. The accent then glows around the message box while you type:

```css
#message-input-container:focus-within {
  box-shadow: 0 0 24px color-mix(in oklab, var(--tdp-accent) 35%, transparent);
}
```

## Next
- Can Dark and Light have different palettes?
- Which containers get transparency applied?
