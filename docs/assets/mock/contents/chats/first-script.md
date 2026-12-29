---
title: Slow dots, my first script
access: team Motion
folder: canvas-fx
days: 22
made: 238
---
## You
I want a few dots that drift upward. How do I begin?

## Preview Model
With the messages a script gets. It has no page to look at, so the canvas and its size are sent to it:

```javascript
let ctx, w, h;
self.onmessage = ({ data: m }) => {
  if (m.type === 'init') {
    ctx = m.canvas.getContext('2d');
    w = m.canvas.width = m.width;
    h = m.canvas.height = m.height;
    requestAnimationFrame(frame);
  }
};
let y = 0, last = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  y = (y + 12 * dt) % h;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#8daae8';
  ctx.beginPath();
  ctx.arc(w * 0.1, h - y, 2, 0, 7);
  ctx.fill();
  requestAnimationFrame(frame);
}
```

That's one dot. Paste it into the **Canvas FX** tab and switch it on.

## You
And now properly, with all of them?

## Preview Model
The whole one is in the skill **Canvas FX script** in the [workspace](/workspace/skills): sixty dots, quieter behind the chat, in the theme's own color, and sharp on every screen. Copy it and change one constant at a time. The designer shows them as sliders.

## Next
- What data does the engine stream to my script?
- What makes a good Canvas FX submission?
