---
title: Contrast in plain numbers
by: Jonas Weber
access: public, team Accessibility write
age: 9d
made: 296d
tags: color, writing
folder: theme-work
---
Contrast is the brightness of the lighter color against the darker one. It runs from 1 (the same color) to 21 (black on white).

- **4.5** is the least for normal text. WCAG calls it AA
- **3** is enough for large text, from 24 px, or from 19 px when it's bold, and for the parts of buttons and icons you need to see
- **7** is AAA, for text people read all day

Measure any pair in [Contrast checker](/artifacts/contrast-checker). The designer's **Core Palette** tab has a report for the whole theme.

## What Open WebUI gives you

With its own gray, on the page behind a chat:

- Dark, the text of a reply: **11.9**
- Dark, small gray text: **6.7**, and the time beside a message: **3.2**
- Light, the text of a reply: **8.4**
- Light, small gray text: **2.7**, and dates and hints: **2.0**

The low ones are Open WebUI's own choice, and no slider fixes them. If your team needs more in Light, use the last snippet in [CSS we keep coming back to](/notes/css).

## What the lightness slider does to it

In Dark, a lower lightness moves the text down along with the page. The small gray text against the page:

1. Lightness 20: **6.5**
2. Lightness 15: **5.8**
3. Lightness 10: **5.0**
4. Lightness 5: **4.1**, which is under the line

So stay at 8 or above if people read on it. Above 20 it falls slowly too, to 5.5 at 40.

## Three habits

- Judge pairs, never one color alone
- Look at the smallest text first: dates, hints, placeholders
- Test on the brightest spot of a gradient or picture, not on the average
