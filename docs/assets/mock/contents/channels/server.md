---
people: You, Leah Novak, Kenji Mori
private: yes
---
## Leah Novak, 160d 08:40
What I do here, so that somebody else could: updates, copies, and looking at the disk once a week. Everything with a reason is in [How we've set the valves](/notes/our-valves) and [Backups](/notes/backup).
+ 👍 2 mine

## Leah Novak, 103d 07:55
The disk was 91% full this morning. Old images, not our data. How I looked, and what I cleared:

```bash
docker system df
docker image prune -a
```

The second one removes every image that no container uses. It asks first, and it leaves volumes alone.
### You, 103d 08:20
How much was it?
### Leah Novak, 103d 08:24
38 GB. We've updated a lot.
+ 😮 2 mine

## Kenji Mori, 64d 15:05
Can I look at the log without breaking anything?
### Leah Novak, 64d 15:09
You can, it only reads: `docker logs --since 10m -f open-webui`. `Ctrl` and `C` ends the looking, not the server.
### Kenji Mori, 64d 15:16
Good, because I just pressed it.
+ 😅 2 mine

## Leah Novak, 26d 18:02
Starting. Copy is done, the version from before is noted down.

## Leah Novak, 26d 18:21
Back. Seven minutes, four of them were the download. I've signed in, sent a message and opened the designer.
+ 🎉 2 mine

## You, 4d 17:30
For the new server: do we need more memory?

## Leah Novak, 4d 17:44
Not for Open WebUI. What we'll need is a faster disk, that's where it waits. I've put the plan into a task: [Plan the move](/tasks/spring-server)
+ 👍 1 mine

## Leah Novak, 1d 08:12
Disk at 44%, last copy opened and looked at, no surprises. That is how I like it.
+ 🙏 2 mine
