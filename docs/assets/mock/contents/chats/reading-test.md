---
title: A reading test for themes
days: 3
made: 3
---
## You
I'm checking a new theme. Give me one long answer with everything in it that an answer can hold: headings, lists, links, a quote, code, a wide table and a lot of plain text. I'll read all of it, in Dark and in Light.

## Preview Model
# A reading test

Read this at your usual distance and speed. If you slow down anywhere, or lean in, the theme is in the way at that place. **Bold words** should stand out without shouting, `inline code` should look like code, and a [link](/notes/contrast) should be easy to find without being the first thing you see.

## Plain text, and a lot of it

Most of what people look at in Open WebUI is this: paragraphs, one after another, for hours. That's why the text comes first and the picture behind it second. A background can be rich at the edges of the page and quiet in the middle, where the lines are. If shapes pass behind the words, the eye follows them, and the sentence has to be read twice.

Contrast is measured between the text and whatever is right behind it at that moment. A color that passes on the plain background can fail on a bright cloud, a wave or a leaf that drifts by. So measure at the brightest place in Dark, and at the darkest one in Light.

### What to look at

- The gray text, which is the first to go: dates, descriptions, placeholders and the names of settings that are off
- Lines that hold more than one kind of text, such as **bold**, `code` and [a link](/notes/light-mode) side by side
  - Points inside of points, which sit a little further in
  - And a second one, to see the distance between them
- The end of a long line, on the right, where many animations begin

### In this order

1. Read the first paragraph aloud.
2. Look away for a moment, and find your place again.
3. Scroll while something moves behind the text.
4. Do the same in the other mode.

> A theme is good when you forget about it after a minute, and are glad to see it again the next morning.
>
> Nobody has to like every color in it.

---

#### Numbers in a table

| Pair | Where | Dark | Light | Enough? |
|---|---|---|---|---|
| Answer on the page | every chat | 4.5 or more | 4.5 or more | **yes**, the higher the calmer |
| Large headings | from 24 px, or 18.7 px in bold | 3 or more | 3 or more | yes |
| Icons and the edges of fields | everywhere | 3 or more | 3 or more | yes |
| Text that is switched off | menus, forms | no rule | no rule | still nice to be able to read |

The limits are those of WCAG 2, level AA. This is how to work one out:

```python
def luminance(color):
    """How bright a color such as "#1e90ff" is, from 0 to 1."""
    parts = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [p / 12.92 if p <= 0.04045 else ((p + 0.055) / 1.055) ** 2.4 for p in parts]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast(one, two):
    high, low = sorted((luminance(one), luminance(two)), reverse=True)
    return (high + 0.05) / (low + 0.05)

print(round(contrast("#ffffff", "#767676"), 2))  # the lightest gray that passes on white
```
```output
4.54
```

And in CSS, a quiet place behind the text for a theme with a busy background:

```css
/* For the Dark mode: only behind the messages, and only a little */
#messages-container {
  background: color-mix(in oklab, var(--color-base-900) 60%, transparent);
}
```

## You
And something short after it? Not every answer is an essay.

## Preview Model
Sure. **Yes**, *mostly*, and it depends on the background.
