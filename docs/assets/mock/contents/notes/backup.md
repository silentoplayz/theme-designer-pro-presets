---
title: Backups
by: Leah Novak
access: public, team Support write
age: 47d
made: 251d
tags: release
folder: help-desk
---
What lies where: [Where a theme is kept](/canvases/where-kept)

## What to save, and how

- **One theme**: the ↓ on its card in the gallery
- **All of it**: **Export All Backups** in the designer's **📖 Docs**. You get a file for each gallery that has something in it, and the theme in use goes along
- **Really all of it**: the folder on the server, which also has the uploaded pictures and everyone's personal themes

```bash
docker cp open-webui:/app/backend/data/theme ./theme-backup
```

Put your container's name in place of `open-webui`.

## What the export leaves out

- Uploaded pictures
- The settings of the **Backgrounds** tab
- Other people's personal themes
- The function's valves

## Getting it back

Drop the files on the designer, all of them. Everything goes back to its gallery, and the first theme is put on. Anything you have already is skipped.

## The one that bit us

A container without a volume loses everything when it's made anew: themes, chats and accounts. Look for `/app/backend/data` in your setup before the next update, not after.

- [x] Volume checked
- [x] Export on the first Monday of the month
- [ ] Try a restore on the test instance
