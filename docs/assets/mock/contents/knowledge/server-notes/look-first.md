# Look first

All of these only read. Nothing can break.

- Does it run, and since when: `docker ps`
- The log of the last ten minutes: `docker logs --since 10m open-webui`
- How full the disk is: `df -h`
- What Docker takes of it: `docker system df`
- Does Open WebUI answer: `curl -s http://localhost:3000/health`. It says `{"status":true}` when all is well
