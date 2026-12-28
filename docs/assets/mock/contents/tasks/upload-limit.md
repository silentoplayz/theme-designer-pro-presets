---
title: Let nginx take pictures of more than 1 MB
folder: help-desk
number: 17
status: done
priority: high
by: Mia Chen
for: You
tags: server
age: 151d
made: 151d
since: 151d
---
Uploading a background fails with "413 Request Entity Too Large".

nginx stops at 1 MB unless it's told otherwise:

```
client_max_body_size 64M;
```

It goes into the `server` block. Reload nginx after that.
