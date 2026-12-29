# How we test an animation

A script goes in once it runs on this laptop, on battery, with a long chat open.

1. Charge it, then pull the plug
2. Open the longest chat there is and scroll through it
3. Let the animation run for ten minutes. Listen for the fan
4. Write a message while an answer is still coming in. The letters have to keep up
5. Turn on Reduce motion in the system and look again. A script should hold still then, or nearly

## What usually helps

- Draw each shape once into a small canvas, then stamp it with drawImage
- No shadowBlur
- Fewer shapes on a small screen

## Omar Haddad, 30d
> stamp it with drawImage
This brought the snow from 9 ms to 3 ms a frame.

### Jonas Weber, 30d
Best trick on the list. I'd put it first.

## Mia Chen, 28d
> Listen for the fan
After a minute, with the old snow. That's how we noticed.
