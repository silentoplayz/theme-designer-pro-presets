---
title: A backup on the first Monday, by itself
folder: help-desk
days: 6
made: 6
access: Leah Novak
---
## You
I want to copy the theme folder at 6 in the morning on the first Monday of each month, without thinking of it. Is that `0 6 1-7 * 1`?

## Preview Model
Nearly, and it would surprise you. When cron has both a day of the month and a day of the week, it runs when **either** fits: on the 1st to the 7th, and on every Monday.

Give cron the first seven days, and let the command look for the Monday:

```bash
0 6 1-7 * * [ "$(date +\%u)" = 1 ] && docker cp open-webui:/app/backend/data/theme "/srv/backups/theme-$(date +\%F)"
```

- `date +%u` prints 1 on a Monday. In a crontab every `%` needs the backslash
- Each copy gets a folder of its own with the date, so none is overwritten
- `/srv/backups` has to be there already, and the job belongs to a user who may use `docker`

## You
How do I know that it worked?

## Preview Model
Run the part after `&&` by hand once, without the backslashes, and look into the folder. After the first Monday, look again. A backup nobody has looked at is a hope.
