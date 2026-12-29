---
people: You, Mia Chen, Jonas Weber, Priya Nair
unread: 2
---
## Priya Nair, 251d 09:00
Ask here if something looks wrong or doesn't work. Before you do, these answer most of it:

- [A theme doesn't show](/notes/not-showing)
- [Questions new people ask](/notes/questions)
- [From the Studio to your Open WebUI](/notes/studio-to-instance)
+ 📌 3 mine

## Mia Chen, 230d 14:02
I published a theme and Jonas still sees the old one.
### Priya Nair, 230d 14:05
Does he have a theme of his own on?
### Jonas Weber, 230d 14:09
I do. **Use instance theme** in my **Themes** tab, and there it is. And back to mine.
+ 😄 2

## Jonas Weber, 183d 10:36
The designer says 404 since this morning.
### You, 183d 10:44
Somebody had the function switched off when Open WebUI started. It's on again. If that ever isn't enough: send any chat message, which loads it.
### Jonas Weber, 183d 10:46
Works. Thanks!

## Mia Chen, 151d 16:18
My picture is too big to upload, says nginx. It's 4 MB.
### You, 151d 16:30
nginx stops at 1 MB unless you tell it otherwise. I've set `client_max_body_size 64M;`. Try again. The designer's own limit is 5 MB.
### Mia Chen, 151d 16:33
There it is.

## Priya Nair, 118d 11:25
How do I try a theme without anyone seeing it?
### Mia Chen, 118d 11:27
As your own theme, in your **Themes** tab. Only you see it, on every page. **Draft** keeps it on the designer's page. And the [Studio](/site/studio) on the website is a pretend Open WebUI, where nothing can go wrong.
+ 👍 2 mine

## Jonas Weber, 72d 13:50
I pasted CSS and nothing happens.
### Priya Nair, 72d 13:55
The three usual ones: **Enabled** is off, you're looking at the other mode, or the selector doesn't exist anymore.
### Jonas Weber, 72d 14:01
Other mode. Of course.

## Mia Chen, 63d 10:18
Links in answers are hard to see in Light. Is there something for that?
### Jonas Weber, 63d 10:26
In **Style Overrides**, with the Light mode open:

```css
.markdown-prose a {
  color: var(--tdp-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}
```
### Mia Chen, 63d 10:31
Underlined links. How modern.

## Mia Chen, 47d 09:40
Before tomorrow's update: is there a backup of the themes?
### You, 47d 09:52
**Export All Backups** is saved, and a copy of the whole folder too, because the export leaves out uploaded pictures. The steps are in [Backups](/notes/backup).
+ 🙏 2

## Priya Nair, 10d 15:12
New here: ask **Theme Support** in the model list first. It has our handbook.

## Jonas Weber, 1d 14:31
Is there a way to make the sidebar see-through without CSS?

## Priya Nair, 1d 14:36
**Surfaces**, then the row **Sidebar**. 70% opacity with 12 px of blur is what we use. It needs something behind it, or it looks the same as before.
+ 👍 1 mine
