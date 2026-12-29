---
title: Upload stops with a 413
archived: yes
days: 151
made: 151
---
## You
Mia can't upload a background of 4 MB. The page says "413 Request Entity Too Large".

## Preview Model
That answer comes from a proxy in front of Open WebUI, and nginx is the usual one. It takes 1 MB unless you tell it otherwise:

```nginx
client_max_body_size 64M;
```

Put it into the `server` block, then `nginx -t` and `nginx -s reload`.

## You
Works. What's the limit after that?

## Preview Model
The designer's own, 5 MB for a picture. Few backgrounds need more than one.
