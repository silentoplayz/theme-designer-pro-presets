---
title: Snow uses too much battery on the old laptop
folder: canvas-fx
number: 8
status: in_progress
priority: high
by: Mia Chen
for: Jonas Weber
due: 2
tags: performance
age: 4h
made: 5d
since: 2d
---
Its fan starts after a minute. On battery that's an hour less.

- Fewer flakes on a small screen
- Draw each flake once into a small canvas, then stamp it with `drawImage`
- No `shadowBlur`

## Jonas Weber, 4h
Stamping alone brought it from 9 ms to 3 ms a frame. Fewer flakes next.
