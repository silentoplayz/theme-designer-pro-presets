---
title: Moving to a new server
folder: help-desk
days: 33
made: 35
access: team Support
---
## You
In spring we get a new server. How do I take everything along, chats and accounts too?

## Preview Model
All of it is in the volume, `/app/backend/data` in the container. Stop Open WebUI first, so that the database isn't written to while you copy it:

```bash
docker stop open-webui
docker run --rm -v open-webui:/data:ro -v "$PWD":/backup alpine tar czf /backup/open-webui.tar.gz -C /data .
```

The first `open-webui` is the container, the second one the volume. `docker volume ls` shows what yours is called.

On the new server, before the first start:

```bash
docker volume create open-webui
docker run --rm -v open-webui:/data -v "$PWD":/backup alpine tar xzf /backup/open-webui.tar.gz -C /data
```

Then start the **same version** there. Update once you've seen that everything arrived.

## You
Is there anything that isn't in the volume?

## Preview Model
Two things to write down:

1. The settings you gave the container itself, such as `REDIS_URL`. `docker inspect open-webui` lists them
2. `WEBUI_SECRET_KEY`. If you never set one, Open WebUI made one up: `docker exec open-webui cat /app/backend/.webui_secret_key`. Set the same one on the new server, or everybody has to sign in again and stored secrets can't be read

If you use an outside database, it has a backup of its own.
