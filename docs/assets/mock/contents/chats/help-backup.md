---
title: Backup before an update
folder: help-desk
days: 47
made: 251
---
## You
We're updating Open WebUI tomorrow. What should I save first?

## Preview Model
In this order:

1. **Look for the volume.** `/app/backend/data` has to be on one, or a new container starts empty, and that's about chats and accounts too
2. **Export All Backups**, in the designer's **Docs**. It saves a file for each gallery, and the theme in use with them
3. **Copy the folder**, if you've uploaded pictures or people have themes of their own. The export doesn't have those:

```bash
docker cp open-webui:/app/backend/data/theme ./theme-backup
```

Themes aren't touched by an update. This is for the day something else goes wrong.

## You
And if the theme is gone afterwards?

## Preview Model
First see whether the function is on, in **Settings > Functions**. If it is and the theme is still missing, drop the exported files on the designer, all of them. The theme goes on, and the galleries come back.

## Next
- How do I import one of these presets into my instance?
- Can I export a gradient I built back out as a preset?
