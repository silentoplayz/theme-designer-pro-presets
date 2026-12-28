# Backup and removal

## Back up

- **Export All Backups**, in the designer's Docs: the theme in use and every gallery, a file for each. Without uploaded pictures, the Backgrounds tab, other people's themes and the valves
- The whole folder, pictures and personal themes included:

    docker cp <container>:/app/backend/data/theme ./theme-backup

## Remove

In this order:

1. Factory Reset in the designer's Docs. It offers a backup first
2. Turn the function off in Settings > Functions. The theme leaves every page
3. Delete the function, then restart Open WebUI
4. Delete the folder /app/backend/data/theme in the container

Deleted while it's still on, the function goes on serving its theme until a restart.

An update needs none of this: paste the new version over the old one and save.
