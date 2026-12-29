---
name: Theme help
by: Priya Nair
access: public, team Support write
age: 24d
about: How to find out why a theme doesn't show
---
# Theme help

Use this when somebody says their theme is gone, wrong or slow.

## Ask first

Does nobody see it, or only you?

## Nobody

1. It's a draft: **Publish**
2. The function is off: **Settings > Functions**
3. Open WebUI runs with `SAFE_MODE=true`, which turns functions off

## Only one person

1. They have a theme of their own: **Use instance theme** in their **Themes** tab
2. They picked their own **Colors** in Open WebUI's settings
3. They're in the other mode

## Others see it only after a reload

The proxy holds back the live stream, or there are several workers without `REDIS_URL`.

## It's slow

Turn the animation off for a minute. If that helps, pick a lighter one, or take out blur: in **Surfaces**, and in custom CSS the lines with `backdrop-filter`, where most gallery themes have it.

## How to answer

One step at a time, the most likely first. Say when it needs an admin. Before anything that replaces a theme: save it to the gallery first.
