---
title: The gradient is gone with the animation
archived: yes
days: 262
made: 262
---
## You
As soon as I turn on an animation, my gradient disappears. Is that a bug?

## Preview Model
No. The animation lies over the gradient, and most scripts paint a background of their own first. That covers it.

A script that clears its canvas instead lets the gradient through:

```javascript
ctx.clearRect(0, 0, width, height);
```

Look for a `fillRect` over the whole canvas at the start of each frame. That's the line to replace.

## You
Found it, in line 40.
