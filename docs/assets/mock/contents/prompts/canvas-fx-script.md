---
name: Canvas FX script
by: Jonas Weber
access: team Motion write
age: 6d
tags: code
---
Write a Canvas FX script for Theme Designer Pro: {{idea}}

It's one JavaScript file that runs in a Web Worker behind a chat:
- self.onmessage gets { type: 'init', canvas, width, height, dpr, reducedMotion, column, theme } once, then 'resize' { width, height, dpr }, 'theme' with a new palette, 'motion' { reducedMotion }, 'layout' { column } and 'mousemove' { x, y }
- theme.colors has background, surface, text, muted, accent, accent2 and accent3 as #rrggbb. theme can be null
- no document, no window, no network
- settings as constants at the top, each with a comment and a range such as (0-1). Include FOLLOW_THEME, CALM_CHAT (off at first) with CENTER_CALM, and SPEED
- clear the canvas each frame, paint no background
- move by elapsed time, at most 0.1 seconds per step, and make nothing new inside the loop
- keep the middle calm, where people read. Put the interesting part at the sides or at the bottom

The whole file in one code block.
