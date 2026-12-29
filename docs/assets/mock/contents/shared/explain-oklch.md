---
title: Explaining OKLCH to a client
by: Mia Chen
days: 3
access: You, Jonas Weber
---
## Mia Chen
A client asks why our theme settings say "hue, chroma, lightness" and not hex. I need three sentences without jargon.

## Preview Model
> A hex code tells a screen what to do, but it doesn't tell you what you'll see. Our settings describe a color the way you'd describe it yourself: which color it is, how strong it is, and how bright. So we can change one of the three, and the other two stay as they were.

## Mia Chen
They'll ask for an example.

## Preview Model
Take yellow and blue. In the older HSL, pure yellow and pure blue both have a lightness of 50%, although yellow looks far brighter. In OKLCH the numbers say what you see:

| Color | HSL lightness | OKLCH lightness |
|---|---|---|
| Yellow `#ffff00` | 50% | 97% |
| Blue `#0000ff` | 50% | 45% |

That's why text stays readable when we only turn the hue.
