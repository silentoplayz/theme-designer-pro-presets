---
title: Animation is slow on one laptop
folder: canvas-fx
days: 61
made: 61
---
## You
The new background stutters on Priya's laptop and nowhere else.

## Preview Model
Look at the badge in the **Canvas FX** tab on that laptop. It says where the animation runs:

- **Background Worker**: the best case. Then it's the graphics chip, and a lighter script helps
- **Main Thread**: the browser can't draw in a worker, so the animation shares its time with the page. Keep it simple there

Then try these, one at a time:

1. Fewer particles, if the script has a slider for it
2. No blur. Blurring something that moves is a lot of work. It's in **Surfaces**, or with most gallery themes in their CSS, in the lines with `backdrop-filter`
3. Canvas FX off, in a theme of Priya's own. Everyone else keeps it

## You
Number two was it.

## Preview Model
Then keep the glass and lose the blur. Raise the opacity to about 85% instead, so that text stays readable over what moves behind it.

## Next
- How expensive are these effects on a laptop GPU?
- Does a glass sidebar cost much performance?
