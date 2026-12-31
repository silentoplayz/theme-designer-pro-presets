---
title: What is wrong in this log?
by: Leah Novak
days: 2.3
grade: 9
reason: accurate_information
tag: server
comment: It skipped forty warnings and found the one line
---
## Leah Novak
What is wrong in this log?

```
WARNING  deprecated setting, ignored
WARNING  deprecated setting, ignored
ERROR    OSError: [Errno 28] No space left on device
ERROR    could not save upload
```

## Log Reader
This line, and everything after it follows from it:

`OSError: [Errno 28] No space left on device`

See which disk is full. This only reads:

```bash
df -h
```

The warnings above it are old settings that nobody uses. They can wait.

## Reasoning Model
The log contains several warnings about deprecated settings and two errors. I'd go through them in order, beginning with the deprecated settings, since they appear first.

## Leah Novak
The volume with the backups. What takes the most room?

## Log Reader
```bash
du -h --max-depth=1 /path/to/backups | sort -h
```

The largest folder is in the last line. Look into it before you delete anything, and keep at least the newest backup.
