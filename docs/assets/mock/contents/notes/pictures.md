---
title: Pictures behind a page
by: Sofia Rossi
access: public, team Design write
age: 13d
made: 121d
tags: design
folder: theme-work
---
What I've learned since my first one, which had a lighthouse exactly where the sidebar is.

## Size

- 2560 by 1440 pixels is enough for nearly every screen
- Save it as **WebP**, quality 80. Mine end up between 200 and 500 KB. The designer takes PNG, JPEG, GIF and WebP up to 5 MB, but everyone loads what you upload
- No text in the picture. It gets cut off on somebody's screen, always

With ImageMagick, in one line:

```bash
magick hill.png -resize 2560x1440^ -gravity center -extent 2560x1440 -quality 80 hill.webp
```

## What goes where

- Left: quiet, the sidebar lies on it
- Middle: quieter still, that's where the text is
- Right and bottom: here you may show off

## Settings I start with

| Page | Opacity | Dimming |
|---|---|---|
| Workspace, Library | 35% | 20% |
| Calendar | 25% | 20% |

**Dimming** counts for all pages at once, so I change the **Opacity** of each picture afterwards.

## Before I say that it's done

1. Look at it in Light. Every time
2. Make the window narrow, half of it disappears
3. Send it to Amara, and wait for what she says
