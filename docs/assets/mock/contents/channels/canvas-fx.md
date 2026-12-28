---
people: You, Jonas Weber, Mia Chen
---
## Jonas Weber, 244d 19:10
For everybody who wants to write an animation: it's one JavaScript file that runs in a worker, beside the page. No `document`, no `window`. The canvas comes with the first message.

```javascript
self.onmessage = ({ data: m }) => {
  if (m.type === 'init') start(m.canvas, m.width, m.height, m.dpr);
  if (m.type === 'theme') recolor(m.colors.accent);
};
```

A complete one to start from is in the skill **Canvas FX script** in the [workspace](/workspace/skills).
+ 🔥 2 mine

## You, 238d 20:25
Mine works, but it gets faster on Mia's screen.

## Jonas Weber, 238d 20:31
Hers has 144 frames a second. Move by the time that went by, not by a fixed step per frame. At most 0.1 seconds, or everything jumps when you come back to the tab.
+ 💡 2 mine

## Mia Chen, 176d 18:44
How do I get a slider for the speed? I see them for other scripts.
### Jonas Weber, 176d 18:52
Write it at the top as `const SPEED = 16; // px per second (2-80)`. A number with a range in its comment becomes a slider, `true` and `false` a switch, a hex color a color picker.
### Mia Chen, 176d 18:59
That's all? That's lovely.

## Jonas Weber, 130d 21:07
What made mine three times as fast: draw the glow once into a small canvas, then stamp it with `drawImage`. No `shadowBlur`, no new gradient for each dot.
+ 🚀 2

## You, 83d 19:40
Is there one that knows how long the chat is?

## Jonas Weber, 83d 19:46
Put `context` in the script, and it's sent the number of messages and tokens. The sunflower in our lab grows that way.
+ 🌻 2 mine

## Jonas Weber, 7d 18:20
I've cleaned up our guide. Messages, settings and speed are a page each: **Canvas FX guide** under [Knowledge](/workspace/knowledge)
+ 🙏 2
