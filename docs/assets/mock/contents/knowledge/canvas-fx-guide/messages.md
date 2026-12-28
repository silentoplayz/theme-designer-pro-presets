# What a script is sent

Everything arrives in self.onmessage, as e.data.type:

| Type | With | When |
|---|---|---|
| init | canvas, width, height, dpr, reducedMotion, column, env, theme | once, first |
| resize | width, height, dpr | after the window changed size |
| theme | mode, dark, hue, chroma, colors, rgb, ramp | the palette or the mode changed |
| motion | reducedMotion | the viewer asked for less motion, or no longer does |
| layout | column | the chat column moved, as when the sidebar opens |
| mousemove | x, y | once a frame at most |
| mousedown, mouseup, click | x, y | also for touch |
| touchstart, touchmove, touchend | touches | for several fingers |
| context | messages, chars, estimatedTokens, or exactTokens | the chat grew. Only if the code has 'context' in it |

Sizes are in CSS pixels. column is { x, width, left, right }, or null on a page without a chat. theme can be null.

Nothing has to be sent back.
