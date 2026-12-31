---
title: Caddy instead of nginx?
archived: yes
days: 198
made: 199
---
## You
Is Caddy enough in front of Open WebUI? I don't want to look after certificates.

## Preview Model
Yes. This is a whole Caddyfile:

```
chat.example.com {
	reverse_proxy 127.0.0.1:3000
}
```

- It gets the certificate and renews it by itself, as long as the name points to your server and ports 80 and 443 can be reached
- WebSockets work without another line, and Open WebUI needs them
- `3000` is the port that Open WebUI has on this machine. Change it if yours is another one

After a change, `caddy reload` in the folder of the file is enough.

## You
That's shorter than my nginx file's first block
