---
name: Auto
---
## Color Coach
Asked: Does our teal pass 4.5:1 on white?

Not the one we use in Dark. In Light we have a darker one for that reason:

| Teal | On white | Good for |
|---|---|---|
| `#2dd4bf` | 1.86 | nothing one has to read |
| `#008478` | 4.59 | links, buttons and small text |

So `#008478` passes, but only just. If you change it, go darker, never lighter.

Next: What contrast do small labels need? | Write a line that says our new theme is live
## Color Coach
Asked: What contrast do small labels need?

The same as all other text at normal size: **4.5** to 1.

- **3** to 1 is enough from 24 px on, or from about 18.7 px if the text is bold
- **3** to 1 also holds for icons and the edges of fields one has to find
- Text on a button that is switched off has no minimum

Small labels are where themes fail first, so measure those before the headings.

Next: Does our teal pass 4.5:1 on white? | Plan a theme week for our team
## Color Coach
For contrast I need two colors: the text, and what stands behind it. Then it's one number:

1. **Below 3** nobody should have to read it
2. **3 to 4.5** is enough for large text only
3. **4.5 and more** passes AA, and **7** passes AAA

A background that moves has no single number. Measure against its brightest spot in Dark, and its darkest in Light.

Next: Does our teal pass 4.5:1 on white? | What contrast do small labels need?
## Theme Support
Asked: My theme is gone. Where do I look first?

First find out whether it's gone for everybody or only for you.

**Only for you:**
- You're in the other mode. Dark and Light can look quite different
- You have a theme or Colors of your own, and those win over the one for everybody

**For everybody:**
- Theme Designer Pro is switched off. An admin finds it in **Settings**, then **Functions**
- What was changed last is still a draft, so only the admin sees it

Next: How do I back up my themes? | Can I have a theme of my own?
## Theme Support | back ?up|export|restore|update
Asked: How do I back up my themes?

An admin does it in the designer, under **Docs**, with **Export All Backups**. That saves the theme in use and every gallery, one file for each.

It leaves out uploaded pictures and other people's own themes. For those, copy the whole folder:

```bash
docker cp <container>:/app/backend/data/theme ./theme-backup
```

Do both before an update. It takes a minute.

Next: My theme is gone. Where do I look first? | Can I have a theme of my own?
## Theme Support | of my own|personal theme|own theme
Asked: Can I have a theme of my own?

Yes, if an admin has left **Allow Personal Themes** on. Then **Settings** has a **Themes** tab for you, with the same designer.

Only you see what you make there. To go back to the theme everybody has, use **Use Instance Theme** there. It removes your theme and keeps what you've saved in your galleries.

Next: How do I back up my themes? | My theme is gone. Where do I look first?
## Theme Support | designer|valves?|function|sign-?in|install|gallery|canvas fx|surfaces
That's a question about Theme Designer Pro, so I'd start in our [handbook](/workspace/knowledge). It has a page for each of these: installing, a tour of the designer, its valves, backups, and what to do when something doesn't show.

If you tell me what you see and what you expected instead, name the tab you're on. Most answers begin there.

Next: My theme is gone. Where do I look first? | How do I back up my themes?
## Reasoning Model | plan|steps?|strategy|roadmap
Asked: Plan a theme week for our team

One idea a day, and one decision at the end:

1. **Monday:** everybody names one theme they'd like to wear. Five at most, so that each gets a day
2. **Tuesday to Thursday:** one or two themes a day. People write down what bothered them, not only what they liked
3. **Friday morning:** Amara measures the smallest text of the favorites, and Omar runs them on the old laptop
4. **Friday noon:** everybody gives up to 5 points for each

Publish the winner on Monday, not on Friday afternoon. If something is wrong with it, you want people around.

Next: Should we design Dark or Light first? | Write a line that says our new theme is live
## Reasoning Model | should (we|i)|which is better|decide|weigh|pros and cons|why
Asked: Should we design Dark or Light first?

Both orders work, so it depends on what goes wrong more easily.

- **Dark first:** most people here work in it, and backgrounds look their best. But it hides colors that are too strong for Light
- **Light first:** harder, because every weak gray shows. What works there nearly always works in Dark

I'd begin with **Dark**, since most of us see that one, and make Light on the same day. A week later nobody remembers why a color was chosen.

What would change my mind: a team that works in Light all day.

Next: Plan a theme week for our team | Does our teal pass 4.5:1 on white?
## Preview Model
Asked: Write a line that says our new theme is live

Here are three, from calm to cheerful:

- The new theme is live. If something is hard to read, tell us in **#help**.
- Open WebUI has new colors today. Reload the page if you still see the old ones.
- Fresh paint! Have a look around, and tell us what you'd change.

I'd take the first. It says what to do when something is wrong.

Next: Plan a theme week for our team | My theme is gone. Where do I look first?
## Preview Model | hi|hello|hey|good (morning|afternoon|evening)|who are you|what are you
Hello! You've picked **Auto**, which reads your message and passes it on. The name beside it says who answered. This time it's me, Preview Model, because a greeting needs nobody special.

- **Contrast** goes to Color Coach
- Trouble with **Theme Designer Pro** goes to Theme Support
- **Plans** and decisions go to Reasoning Model

This is a mock, so these answers were written beforehand.

Next: Does our teal pass 4.5:1 on white? | My theme is gone. Where do I look first? | Plan a theme week for our team
## Preview Model
None of Auto's rules fit this one, so it came to me, the model it falls back on. And I have to admit that this is a mock: my answers were written beforehand, and there's none for this question.

Ask something that one of the rules is made for, and watch the name beside **Auto** change.

Next: Should we design Dark or Light first? | What contrast do small labels need? | How do I back up my themes?
