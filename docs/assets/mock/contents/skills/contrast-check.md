---
name: Contrast check
by: You
access: public, team Design write, team Accessibility write
age: 3h
about: How to rate text on a background
---
# Contrast check

Use this when someone asks whether a text is readable, or when you suggest a color for text.

## How

1. Take the text color and what is behind it. Over a gradient or a picture, take the spot where the two are closest
2. Work out the contrast ratio, with a tool if there is one:
   - turn each channel into 0 to 1. Up to 0.04045 divide by 12.92, above it ((v + 0.055) / 1.055) to the power of 2.4
   - luminance = 0.2126 R + 0.7152 G + 0.0722 B
   - ratio = (lighter + 0.05) / (darker + 0.05)
3. Compare it with what the text needs:
   - 4.5 for normal text
   - 3 for text from 24 px, or from 19 px in bold, and for icons and the edges of controls
   - 7 for the strict level
4. Under 4.5, suggest the nearest color that passes. Keep the hue and change the lightness

## How to answer

The number first, then passes or fails, then the better color. Round down: 4.499 doesn't pass.

## What people get wrong

- A color isn't accessible by itself. Only a pair is
- What passes in Dark usually fails in Light. Check both
- Disabled buttons and logos don't have to pass
