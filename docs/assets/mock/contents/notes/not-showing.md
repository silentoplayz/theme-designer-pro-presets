---
title: A theme doesn't show
by: Priya Nair
access: public, team Support write
age: 8d
made: 279d
tags: writing
folder: help-desk
---
In the order that finds it fastest. The same as a picture: [Where did my theme go?](/canvases/where-it-went)

## Nobody sees it

1. Is it still a draft? **Publish** it
2. Is the function on? **Settings > Functions**
3. Was Open WebUI started with `SAFE_MODE=true`? That turns every function off

## Everyone but one person sees it

1. They have a theme of their own. In their **Themes** tab, **Use instance theme** takes it off
2. They picked their own **Colors** in Open WebUI's settings. Those win over the palette
3. They're in the other mode. Dark and Light have separate settings

## Only after a reload

A proxy is holding back the live updates, or Open WebUI runs with several workers and no `REDIS_URL`.

## Everything but the animation

1. **Enable Canvas FX** in the valves
2. The switch in the **Canvas FX** tab, for this mode
3. A solid background in custom CSS that covers it

## Not on the sign-in page

1. **Shows on** for each part
2. The valve **Enable Auth Page Theming**

## Gone after an update of the container

There's no volume on `/app/backend/data`. See [Backups](/notes/backup).
