---
title: Find out why one office sees changes only after a reload
folder: help-desk
number: 24
status: todo
priority: low
by: You
for: Leah Novak
due: 12
tags: server
age: 6d
made: 6d
---
Everyone else gets a new theme at once. They sit behind a proxy of their own.

My guess: it holds the live stream back. nginx lets it through by itself, others may need buffering turned off for `/api/v1/theme-designer/events`.

## Leah Novak, 6d
Plausible. I'll ask who looks after that proxy, and try it with buffering off for that one address.
