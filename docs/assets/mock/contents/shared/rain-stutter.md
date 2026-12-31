---
title: My rain stutters every few seconds
by: Omar Haddad
days: 12
access: You, team Motion
---
## Omar Haddad
My rain runs fine, and every few seconds it hangs for a moment. What is that?

## Preview Model
Probably the garbage collector. It cleans up what your loop makes and throws away, and the animation waits for it. Look for `[`, `{`, `new` and `createLinearGradient` inside `frame()`.

Before:

```javascript
const drops = Array.from({ length: 200 }, () => ({ x: Math.random(), y: Math.random() }));
function move(dt) {
  return drops.map((d) => ({ x: d.x, y: (d.y + 0.4 * dt) % 1 })); // 200 new objects per frame
}
```

After, with nothing new in the loop:

```javascript
const COUNT = 200;
const xs = new Float32Array(COUNT).map(Math.random);
const ys = new Float32Array(COUNT).map(Math.random);
function fall(dt) {
  for (let i = 0; i < COUNT; i++) ys[i] = (ys[i] + 0.4 * dt) % 1;
}
```

## Omar Haddad
It's gone! Does the same go for colors? I build an `rgba()` for every drop.

## Preview Model
Yes, each of those is a new text. Set one `fillStyle` for all drops and change `globalAlpha`, which is only a number.
