---
title: Same speed on a 60 Hz and a 144 Hz screen
folder: canvas-fx
number: 6
status: done
priority: medium
by: Jonas Weber
for: You
tags: scripts
age: 18d
made: 25d
since: 18d
---
Move by the time that went by, not by a fixed step per frame, and never by more than a tenth of a second:

```javascript
let last = 0;
function frame(now) {
  const seconds = Math.min((now - last) / 1000, 0.1);
  last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

Without the limit, everything jumps when you come back to the tab.
