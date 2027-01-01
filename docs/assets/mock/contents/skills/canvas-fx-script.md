---
name: Canvas FX script
by: Jonas Weber
access: team Motion write
age: 22d
about: How to write an animated background that people can read over
---
# Canvas FX script

One JavaScript file, run in a Web Worker behind the chat.

## The frame of every script

```javascript
/**
 * Title: Slow Dots
 * Description: A few dots drift upward at the sides of the chat.
 */
const DOTS = 60;            // dots on screen (10-300)
const SPEED = 12;           // pixels per second (2-80)
const CENTER_CALM = 0.8;    // how much they fade behind the chat, with Calm Chat on (0-1)
const CALM_CHAT = false;    // the scene fades behind the chat, as strongly as Center calm says
const FOLLOW_THEME = true;  // take the color from the theme
const COLOR = '#8daae8';    // color when not following the theme

let ctx, canvas, w = 1, h = 1, dpr = 1, column = null, still = false, color = COLOR, last = 0;
const x = new Float32Array(DOTS), y = new Float32Array(DOTS);

function size(m) {
  w = m.width; h = m.height; dpr = Math.min(2, m.dpr || 1);
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function dress(theme) { if (FOLLOW_THEME && theme) color = theme.colors.accent; }
// 1 at the sides, less behind the chat
function calm(at) {
  const half = column ? column.width / 2 + 56 : 520, far = Math.abs(at - (column ? column.x : w / 2)) / half;
  return 1 - (CALM_CHAT ? CENTER_CALM : 0) * Math.min(1, Math.max(0, 1.4 - far));
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  for (let i = 0; i < DOTS; i++) {
    y[i] -= (still ? SPEED * 0.15 : SPEED) * dt;
    if (y[i] < -4) { y[i] = h + 4; x[i] = Math.random() * w; }
    ctx.globalAlpha = 0.6 * calm(x[i]);
    ctx.beginPath();
    ctx.arc(x[i], y[i], 2, 0, 7);
    ctx.fill();
  }
}
self.onmessage = ({ data: m }) => {
  if (m.type === 'init') {
    canvas = m.canvas; ctx = canvas.getContext('2d');
    still = m.reducedMotion; column = m.column;
    size(m); dress(m.theme);
    for (let i = 0; i < DOTS; i++) { x[i] = Math.random() * w; y[i] = Math.random() * h; }
    requestAnimationFrame((now) => { last = now; frame(now); });
  } else if (m.type === 'resize') size(m);
  else if (m.type === 'theme') dress(m);
  else if (m.type === 'motion') still = m.reducedMotion;
  else if (m.type === 'layout') column = m.column;
};
```

Paste it into the **Canvas FX** tab and switch it on. Its constants show up as sliders.

## What makes a good one

- People read over it for hours. If you notice it after a minute, it's too much
- It takes the theme's colors, and changes them without starting over
- It clears its canvas, so the theme's background shows through
- It makes nothing new inside the loop: no arrays, no gradients, no strings
- It works without a pointer, and gets calmer for people who asked for less motion
- On Light it's drawn with lower strength
