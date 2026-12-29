// Written by scripts/mock-contents.js out of the files in contents/. Change those, then run it again
window.TDPMock.contents = {
 "notes": [
  {
   "id": "backgrounds",
   "title": "Gradient, animation or picture?",
   "by": "You",
   "age": 27360,
   "made": 385920,
   "folder": "canvas-fx",
   "tags": [
    "design"
   ],
   "readOnly": false,
   "md": "## A gradient\n\n- Costs next to nothing, looks the same on every device\n- Good for a theme that people have open all day\n- Turn **Strength** down before you give up on one. Below 100% every color fades toward the page\n- [Sapphire](/themes/sapphire), [Emerald](/themes/emerald) and [Amethyst](/themes/amethyst) are gradients with glass on top\n\n## An animation (Canvas FX)\n\n- Runs beside the page, so typing stays smooth, but the device still has to draw it\n- Line drawings and particles are light. Full-screen shaders are the heaviest\n- It should be something you stop seeing after a minute. If you're still watching it, it's too busy\n- **Calm Chat Column** in the function's valves makes animations fade behind the text. It's off by default\n- [Koi Pond](/themes/koi_pond) and [ASCII Moonlit](/themes/ascii_moonlit) stay calm, [Matrix Rain](/themes/matrix_rain) doesn't try to\n\n## A picture\n\n- Not part of a theme file. Each person sets a **Chat Background Image** in Open WebUI's **Settings > Preferences**\n- The designer's **Backgrounds** tab decides how much of it shows, and can give the workspace, the calendar or the sign-in page a picture of its own\n- [Frosted Glass](/themes/frosted_glass) is made for this: bring your own picture, it brings the glass\n\n## Both?\n\nA gradient and an animation can run together. The gradient paints the page, the animation draws over it. A script that clears its canvas lets the gradient through, one that paints a full background hides it. [What lies over what](/canvases/layers) shows the order."
  },
  {
   "id": "backup",
   "title": "Backups",
   "by": "Priya Nair",
   "age": 67680,
   "made": 361440,
   "folder": "help-desk",
   "tags": [
    "release"
   ],
   "readOnly": false,
   "md": "## What to save, and how\n\n- **One theme**: the ↓ on its card in the gallery\n- **All of it**: **Export All Backups** in the designer's **📖 Docs**. You get a file for each gallery that has something in it, and the theme in use goes along\n- **Really all of it**: the folder on the server, which also has the uploaded pictures and everyone's personal themes\n\n```\ndocker cp open-webui:/app/backend/data/theme ./theme-backup\n```\n\nPut your container's name in place of `open-webui`.\n\n## What the export leaves out\n\n- Uploaded pictures\n- The settings of the **Backgrounds** tab\n- Other people's personal themes\n- The function's valves\n\n## Getting it back\n\nDrop the files on the designer, all of them. Everything goes back to its gallery, and the first theme is put on. Anything you have already is skipped.\n\n## The one that bit us\n\nA container without a volume loses everything when it's made anew: themes, chats and accounts. Look for `/app/backend/data` in your setup before the next update, not after.\n\n- [x] Volume checked\n- [x] Export on the first Monday of the month\n- [ ] Try a restore on the test instance"
  },
  {
   "id": "before-publish",
   "title": "Before everyone sees it",
   "by": "Priya Nair",
   "age": 17280,
   "made": 269280,
   "folder": "theme-work",
   "tags": [
    "release"
   ],
   "readOnly": false,
   "md": "What we go through before a theme goes live for the whole instance. The short one for every theme is the [Release checklist](/notes/checklist).\n\n## In Draft\n\nClick **Live / Draft** at the bottom of the designer. From then on nothing leaves the designer's own page.\n\n- [x] Look at the contrast report in **Core Palette**\n- [x] Switch to Light and look again\n- [ ] **Save** it to the gallery, so there's a way back\n\n## On real pages, just for you\n\nA draft never shows on Open WebUI's own pages. To try it there, download the theme and put it on in your personal **Themes** tab. Only you see it, wherever you're signed in.\n\n- [x] Read a long chat, one with a table and one with code\n- [ ] Open **Settings**, a menu and a dialog\n- [ ] Open it on a phone\n\n## The sign-in page\n\n- [ ] Decide what shows there. Each part has its own **Shows on**: App, App + sign-in, or Sign-in only\n- [ ] Leave the animation on **App** unless you trust the script. On the sign-in page, a bad one could read a password\n\n## Then\n\n- [ ] Click **Publish**. Open pages change at once, nobody has to reload\n- [ ] Say something in [announcements](/channels/announcements), before people ask\n\n> People with a theme of their own won't see any of it. Theirs stays on until they choose **Use instance theme**."
  },
  {
   "id": "contrast",
   "title": "Contrast in plain numbers",
   "by": "Jonas Weber",
   "age": 12960,
   "made": 426240,
   "folder": "theme-work",
   "tags": [
    "color",
    "writing"
   ],
   "readOnly": false,
   "md": "Contrast is the brightness of the lighter color against the darker one. It runs from 1 (the same color) to 21 (black on white).\n\n- **4.5** is the least for normal text. WCAG calls it AA\n- **3** is enough for large text, from 24 px, or from 19 px when it's bold, and for the parts of buttons and icons you need to see\n- **7** is AAA, for text people read all day\n\nMeasure any pair in [Contrast checker](/artifacts/contrast-checker). The designer's **Core Palette** tab has a report for the whole theme.\n\n## What Open WebUI gives you\n\nWith its own gray, on the page behind a chat:\n\n- Dark, the text of a reply: **11.9**\n- Dark, small gray text: **6.7**, and the time beside a message: **3.2**\n- Light, the text of a reply: **8.4**\n- Light, small gray text: **2.7**, and dates and hints: **2.0**\n\nThe low ones are Open WebUI's own choice, and no slider fixes them. If your team needs more in Light, use the last snippet in [CSS we keep coming back to](/notes/css).\n\n## What the lightness slider does to it\n\nIn Dark, a lower lightness moves the text down along with the page. The small gray text against the page:\n\n1. Lightness 20: **6.5**\n2. Lightness 15: **5.8**\n3. Lightness 10: **5.0**\n4. Lightness 5: **4.1**, which is under the line\n\nSo stay at 8 or above if people read on it. Above 20 it falls slowly too, to 5.5 at 40.\n\n## Three habits\n\n- Judge pairs, never one color alone\n- Look at the smallest text first: dates, hints, placeholders\n- Test on the brightest spot of a gradient or picture, not on the average"
  },
  {
   "id": "css",
   "title": "CSS we keep coming back to",
   "by": "Jonas Weber",
   "age": 8640,
   "made": 495360,
   "folder": "theme-work",
   "tags": [
    "design"
   ],
   "readOnly": false,
   "md": "Paste these into **Style Overrides** in the designer and switch **Enabled** on. With **Auto-Scope** on they count for the mode you're in, so paste them in both, or switch it off.\n\nThey use `var(--tdp-accent)`, the theme's own accent, so they still fit after you change the palette. Open WebUI shows no accent by itself. It's there for CSS and animations.\n\n## The message box lights up while you type\n\n```\n#message-input-container:focus-within {\n  border-color: var(--tdp-accent);\n  box-shadow: 0 0 0 1px var(--tdp-accent);\n}\n```\n\n## Links and quotes in the accent\n\n```\n.markdown-prose a { color: var(--tdp-accent); }\n.markdown-prose blockquote { border-inline-start-color: var(--tdp-accent); }\n```\n\n## An edge around your own messages\n\n```\n.chat-user div:has(> .markdown-prose) {\n  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--tdp-accent) 35%, transparent);\n}\n```\n\n## The open chat stands out in the sidebar\n\n```\n#sidebar-chat-item.selected {\n  box-shadow: inset 2px 0 0 var(--tdp-accent);\n}\n```\n\n## Selected text and scrollbar\n\n```\n::selection { background: color-mix(in oklab, var(--tdp-accent) 40%, transparent); }\nhtml { scrollbar-color: color-mix(in oklab, var(--tdp-accent) 40%, transparent) transparent; }\n```\n\n## Darker small text in Light\n\nOnly for Light, and with **Auto-Scope** on. Open WebUI's gray text has a contrast between 2.0 and 2.7 there, and this lifts it to about 5.6:\n\n```\nbody {\n  --app-base-400: var(--app-base-600);\n  --app-base-500: var(--app-base-600);\n}\n```\n\n## Before you add a rule of your own\n\n1. Can the palette do it? Most of a look comes from there\n2. Can **Surfaces** do it? See-through sidebars, menus and dialogs live there\n3. Hold on to IDs and names such as `#sidebar` or `.markdown-prose`. The small utility classes change with every version\n4. Leave `*` and plain `input` alone, or Settings falls apart"
  },
  {
   "id": "diary",
   "title": "Theme diary",
   "by": "Mia Chen",
   "age": 30240,
   "made": 573120,
   "folder": "theme-work",
   "tags": [
    "design",
    "writing"
   ],
   "readOnly": false,
   "md": "What we had on, and why we took it off again. Newest first.\n\n## Autumn\n\nBack to **Teal**, with a chroma of 20 instead of 30. The stronger one looked great in screenshots and tired everyone out by Thursday.\n\n## Late summer\n\nTwo weeks of [Ember Dunes](/themes/ascii_wallpapers_ember_dunes). Lovely at dusk, too warm for a whole workday. It's in the seasonal folder now.\n\n## Early summer\n\nFirst theme with glass panels. Two laptops got warm, so we took the blur off the sidebar and kept it on the menus. Nobody missed it.\n\n## Spring\n\nThe [Spring palette](/notes/palette). Also the first time we designed Light on its own instead of copying Dark. Should have done that from the start.\n\n## Winter\n\n[ASCII Snow Village](/themes/ascii_snow_village) for all of December. The only theme anyone ever asked us to bring back.\n\n## The first month\n\nBlack page, neon green text, three animations tried in one day. Jonas asked very politely whether he could have his own. That's how we found out about personal themes.\n\n## If we started again\n\n1. Start from a gallery theme\n2. One change a week, not five a day\n3. Ask the person who complains least. They've usually just switched it off"
  },
  {
   "id": "font-stacks",
   "title": "Fonts without loading anything",
   "by": "Mia Chen",
   "age": 47520,
   "made": 439200,
   "folder": "theme-work",
   "tags": [
    "design",
    "writing"
   ],
   "readOnly": false,
   "md": "A theme can use every font that's on the reader's device already. The browser takes the first one in the list that it finds. More in [Font pairings](/notes/fonts).\n\n## The device's own\n\n```\nhtml, body, input, textarea, button, select {\n  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;\n}\n```\n\n## A serif, only for replies\n\nNice for long answers. The interface keeps its own font:\n\n```\n.chat-assistant .markdown-prose {\n  font-family: Charter, 'Iowan Old Style', Georgia, serif;\n}\n.chat-assistant .markdown-prose :is(p, li) { line-height: 1.75; }\n```\n\n## A terminal\n\n```\nhtml, body, input, textarea, button, select {\n  font-family: ui-monospace, 'JetBrains Mono', Consolas, monospace;\n}\n```\n\n## Things to know\n\n- Set the font on the page and let it pass down. A rule on `*` breaks the icons and the math\n- Form fields need naming, because browsers give them a font of their own\n- Code blocks keep their own font either way\n- Not every device has every font. That's why the list goes on after the first name, and ends with `serif`"
  },
  {
   "id": "gallery-picks",
   "title": "Themes we come back to",
   "by": "You",
   "age": 1440,
   "made": 224640,
   "folder": "seasonal",
   "tags": [
    "design"
   ],
   "readOnly": false,
   "md": "All from the [gallery](/site/gallery). A click puts it on in the Studio, where you can change it before you take it home.\n\n## To work in\n\n- [Rosé Pine](/themes/rose_pine): soft, balanced, good in both modes\n- [Obsidian](/themes/obsidian): neutral grays, with a trace of navy in Dark\n- [Sovereign](/themes/sovereign): navy, fine lines, a very slow pattern at the edges\n- [Sapphire](/themes/sapphire): blue glass, no animation\n\n## To look at\n\n- [Koi Pond](/themes/koi_pond): fish along the edges\n- [Lantern Festival](/themes/lantern_festival): one more lantern for every tap\n- [Astral Projection](/themes/astral_projection): star charts\n- [ASCII Snow Village](/themes/ascii_snow_village): wait for the fox\n\n## To make somebody laugh\n\n- [Windows Hot Dog Stand](/themes/windows_hotdog_stand). You'll know if you were there\n\nOne for each month is in [A year of themes](/artifacts/seasons)."
  },
  {
   "id": "light-mode",
   "title": "Light mode without the washed-out look",
   "by": "Mia Chen",
   "age": 38880,
   "made": 308160,
   "folder": "theme-work",
   "tags": [
    "color"
   ],
   "readOnly": false,
   "md": "Everyone designs Dark first, and Light ends up as an afterthought. What helped us:\n\n1. **Switch off Same palette in both modes.** The two need different numbers\n2. **Keep the hue, cut the chroma to about 60%.** A chroma of 20 in Dark is 12 in Light\n3. **Leave the lightness at 20.** Below that, the white page turns gray: at 15 it's `#eeeeee`, at 10 `#dedede`\n4. **Give it a background of its own.** A dark gradient behind Light makes every panel look dirty. Pale colors, or none\n5. **Check the accent.** The one that glows on black is often too pale on white. Leave the accent field empty and the designer makes a darker one for Light\n\n## Good ones to learn from\n\n- [Rosé Pine](/themes/rose_pine) changes its hue between the modes and still feels like one theme\n- [Koi Pond](/themes/koi_pond) is the same pond by night and by day\n- [The Cyanotype](/themes/the_cyanotype) turns the blueprint around: white lines on blue, then blue ink on white\n\nPriya reads in Light all day, so she has the last word on this one."
  },
  {
   "id": "not-showing",
   "title": "A theme doesn't show",
   "by": "Priya Nair",
   "age": 11520,
   "made": 401760,
   "folder": "help-desk",
   "tags": [
    "writing"
   ],
   "readOnly": false,
   "md": "In the order that finds it fastest. The same as a picture: [Where did my theme go?](/canvases/where-it-went)\n\n## Nobody sees it\n\n1. Is it still a draft? **Publish** it\n2. Is the function on? **Settings > Functions**\n3. Was Open WebUI started with `SAFE_MODE=true`? That turns every function off\n\n## Everyone but one person sees it\n\n1. They have a theme of their own. In their **Themes** tab, **Use instance theme** takes it off\n2. They picked their own **Colors** in Open WebUI's settings. Those win over the palette\n3. They're in the other mode. Dark and Light have separate settings\n\n## Only after a reload\n\nA proxy is holding back the live updates, or Open WebUI runs with several workers and no `REDIS_URL`.\n\n## Everything but the animation\n\n1. **Enable Canvas FX** in the valves\n2. The switch in the **Canvas FX** tab, for this mode\n3. A solid background in custom CSS that covers it\n\n## Not on the sign-in page\n\n1. **Shows on** for each part\n2. The valve **Enable Auth Page Theming**\n\n## Gone after an update of the container\n\nThere's no volume on `/app/backend/data`. See [Backups](/notes/backup)."
  },
  {
   "id": "palettes",
   "title": "Palettes that work",
   "by": "Mia Chen",
   "age": 5760,
   "made": 457920,
   "folder": "theme-work",
   "tags": [
    "color",
    "design"
   ],
   "readOnly": false,
   "md": "Three numbers make a palette: **hue** is the color, **chroma** how strong it is, **lightness** how light the dark page gets. We've lived with every one of these for at least a week. The links put them on in the Studio.\n\n> The designer starts at a lightness of 20, and most of these are darker. In Light that would turn the page gray, so switch off **Same palette in both modes** first and leave Light at 20.\n\n## Quiet, for long days\n\n- **Slate**: hue 240, chroma 12, lightness 20. The one nobody notices, which is the point. [Try it](/palette/240-12-20)\n- **Teal**: hue 192, chroma 20, lightness 15. Ours since spring, see [the color study](/notes/teal). [Try it](/palette/192-20-15)\n- **Forest**: hue 150, chroma 20, lightness 14. [Try it](/palette/150-20-14)\n- **Paper**: hue 85, chroma 10, lightness 20. Made for Light. In Dark it's a warm charcoal. [Try it](/palette/85-10-20)\n\n## Warm\n\n- **Copper**: hue 40, chroma 30, lightness 15. [Try it](/palette/40-30-15)\n- **Sand**: hue 70, chroma 14, lightness 22. [Try it](/palette/70-14-22)\n- **Rose**: hue 350, chroma 20, lightness 17. [Try it](/palette/350-20-17)\n\n## Night\n\n- **Ink**: hue 255, chroma 6, lightness 12. Nearly black, with the smallest hint of blue. [Try it](/palette/255-6-12)\n- **Night sky**: hue 262, chroma 20, lightness 10. [Try it](/palette/262-20-10)\n- **Plum**: hue 310, chroma 26, lightness 14. [Try it](/palette/310-26-14)\n\n## Loud, for a screenshot or a Friday\n\n- **Terminal**: hue 145, chroma 32, lightness 8. [Try it](/palette/145-32-8)\n- **Neon**: hue 300, chroma 36, lightness 10. [Try it](/palette/300-36-10)\n\n## What we learned on the way\n\n1. Above a chroma of about 45 the page is a color, not a gray, and long texts get tiring\n2. The accent comes out of the palette by itself. At a chroma of 45 or more it's as strong as it gets, at 15 or less as quiet as it gets\n3. Going darker costs contrast, because the text gets darker along with the page. The numbers are in [Contrast in plain numbers](/notes/contrast)\n\nStarting from a company color? [Brand color to palette](/artifacts/brand-color) does the math. With more than 50 users, read `docs.openwebui.com/license` first: it counts your organization's own colors as branding, which needs an enterprise license."
  },
  {
   "id": "questions",
   "title": "Questions new people ask",
   "by": "Priya Nair",
   "age": 7200,
   "made": 204480,
   "folder": "help-desk",
   "tags": [
    "writing"
   ],
   "readOnly": false,
   "md": "## Can I have my own theme?\n\nYes, if the admin left **Allow Personal Themes** on. There's a **Themes** tab in your own settings. Only you see the result, on every browser you sign in with.\n\n## Will my theme change what others see?\n\nNo. Only the **Themes** tab in the **Admin** section does that.\n\n## Can I go back?\n\n**Undo** goes back up to 49 changes. **Use instance theme** takes your own theme off and keeps your gallery.\n\n## Does it work on my phone?\n\nYour theme does, with your account. For designing, a bigger screen is nicer.\n\n## Is it safe to install a theme from the gallery?\n\nA theme is colors and CSS, and sometimes a script for its animation. The designer asks before a file or a link puts one with a script on, because the script runs for everyone who sees the theme. Everything in the gallery is reviewed before it goes in.\n\n## Can I use it without the function?\n\nIn part. The designer's **CSS** button downloads the theme as a stylesheet, for Open WebUI's `custom.css`. An animation isn't CSS, so it stays behind.\n\n## Who do I ask?\n\n[help](/channels/help), or the [discussions](/site/discussions) on GitHub."
  },
  {
   "id": "start",
   "title": "Start here",
   "by": "You",
   "age": 2880,
   "made": 578880,
   "folder": "theme-work",
   "tags": [
    "design"
   ],
   "readOnly": false,
   "md": "Everything we know about theming this Open WebUI, in the order you'll need it. If you only have ten minutes, do the first list.\n\n## Your first theme in ten minutes\n\n1. Open [Which theme fits?](/artifacts/theme-finder) and put one on. Starting from a theme you like beats starting from gray\n2. Move the **Hue** slider. Everything follows, because the whole interface reads one set of grays\n3. Keep **Chroma** under 30 until you've read a long chat with it\n4. Look at **Light** too, even if you never use it. Somebody does\n5. Check your colors with [Contrast checker](/artifacts/contrast-checker)\n6. **Install on my Open WebUI** sends it to the designer on your instance, which asks before it imports anything\n\n## When you want to know more\n\n- [Palettes that work](/notes/palettes): twelve to try, with a link that puts each one on\n- [Contrast in plain numbers](/notes/contrast)\n- [Gradient, animation or picture?](/notes/backgrounds)\n- [CSS we keep coming back to](/notes/css)\n- [Fonts without loading anything](/notes/font-stacks)\n- [What lies over what](/canvases/layers), for when something hides your background\n\n## When it's for everyone\n\n- [Before everyone sees it](/notes/before-publish), the checklist we go through\n- [Backups](/notes/backup)\n- [A theme doesn't show](/notes/not-showing), or as a picture: [Where did my theme go?](/canvases/where-it-went)\n\n> Stuck? Ask in [help](/channels/help). Most answers there started as somebody's question."
  },
  {
   "id": "studio-to-instance",
   "title": "From the Studio to your Open WebUI",
   "by": "Priya Nair",
   "age": 23040,
   "made": 332640,
   "folder": "help-desk",
   "tags": [
    "design",
    "writing"
   ],
   "readOnly": false,
   "md": "Four ways to take a theme home. All of them need the Theme Designer Pro function on your Open WebUI, and [installing it](/site/install) takes an admin a few minutes.\n\n## 1. Install on my Open WebUI\n\nThe big button. It asks for your address once, then opens your own designer with the theme ready to import. Nothing changes until you confirm it there.\n\n- Admins can send a theme to the **instance designer**, for everyone\n- Everybody else sends it to their **personal designer**, which needs **Allow Personal Themes** on\n\n## 2. Download, then drop\n\n**Download** gives you a `.json` file. Drop it anywhere on the designer. It goes on right away, and **Undo** takes it back. This is the way for an instance that your browser can reach but doesn't want links to.\n\n## 3. Copy and paste\n\n**Copy JSON**, click an empty spot in the designer, press `Ctrl+V`. The designer reads it and asks what to do with it.\n\n## 4. A link\n\nThe share button copies a link that holds the whole design. Open it on another computer and go on where you were, or send it to somebody for an opinion.\n\n> A theme with an animation asks once more, because the script runs in the browser of everyone who sees the theme. A theme from a file, the clipboard or another website also keeps its animation off the sign-in page until you choose otherwise."
  }
 ],
 "canvases": [
  {
   "id": "layers",
   "title": "What lies over what",
   "by": "You",
   "age": 20160,
   "made": 377280,
   "folder": "canvas-fx",
   "nodes": [
    {
     "id": "g",
     "kind": "group",
     "color": 0,
     "x": -24,
     "y": -44,
     "w": 408,
     "h": 716,
     "text": "Closest to you"
    },
    {
     "id": "menus",
     "kind": "",
     "color": 6,
     "x": 0,
     "y": 0,
     "w": 360,
     "h": 64,
     "text": "Menus, dialogs, tooltips\nSolid, until Surfaces makes them glass"
    },
    {
     "id": "text",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 84,
     "w": 360,
     "h": 64,
     "text": "Text, buttons, code blocks\nKeep their own colors"
    },
    {
     "id": "box",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 168,
     "w": 360,
     "h": 64,
     "text": "The message box\nSee-through with a light blur from the start"
    },
    {
     "id": "side",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 252,
     "w": 360,
     "h": 64,
     "text": "The sidebar\nKeeps its color. A gradient tints it"
    },
    {
     "id": "page",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 336,
     "w": 360,
     "h": 64,
     "text": "The chat and the pages\nTurn clear once there is something behind them"
    },
    {
     "id": "fx",
     "kind": "",
     "color": 5,
     "x": 0,
     "y": 420,
     "w": 360,
     "h": 64,
     "text": "Canvas FX\nThe animation, on a canvas of its own"
    },
    {
     "id": "grad",
     "kind": "",
     "color": 4,
     "x": 0,
     "y": 504,
     "w": 360,
     "h": 64,
     "text": "Gradient\nFades toward the page with Strength"
    },
    {
     "id": "bg",
     "kind": "",
     "color": 2,
     "x": 0,
     "y": 588,
     "w": 360,
     "h": 64,
     "text": "The page color\nStep 900 of the palette in Dark, 0 in Light"
    },
    {
     "id": "far",
     "kind": "text",
     "color": 0,
     "x": 4,
     "y": 666,
     "w": 200,
     "h": 28,
     "text": "Farthest away"
    },
    {
     "id": "s1",
     "kind": "sticky",
     "color": 3,
     "x": 450,
     "y": 330,
     "w": 270,
     "h": 124,
     "text": "Can’t see your background?\nLook for something solid in front of it. In custom CSS, a rule with a background on the page is the usual one."
    },
    {
     "id": "s2",
     "kind": "sticky",
     "color": 5,
     "x": 450,
     "y": 214,
     "w": 270,
     "h": 100,
     "text": "Want a glass sidebar?\nSurfaces, then the Sidebar row: 70% opacity with 12 px of blur is a good start."
    },
    {
     "id": "s3",
     "kind": "sticky",
     "color": 4,
     "x": 450,
     "y": 470,
     "w": 270,
     "h": 112,
     "text": "An animation covers the gradient?\nThen its script paints a full background. One that only clears its canvas lets the gradient through."
    },
    {
     "id": "s4",
     "kind": "sticky",
     "color": 2,
     "x": 450,
     "y": 598,
     "w": 270,
     "h": 72,
     "text": "Everything reads the palette, so start down here."
    }
   ],
   "edges": [
    {
     "from": "s1",
     "to": "page"
    },
    {
     "from": "s2",
     "to": "side"
    },
    {
     "from": "s3",
     "to": "fx"
    },
    {
     "from": "s4",
     "to": "bg"
    }
   ]
  },
  {
   "id": "tabs",
   "title": "Which tab for what?",
   "by": "Priya Nair",
   "age": 33120,
   "made": 273600,
   "folder": "help-desk",
   "nodes": [
    {
     "id": "q0",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 0,
     "w": 240,
     "h": 56,
     "text": "I want a whole new look"
    },
    {
     "id": "t0",
     "kind": "",
     "color": 6,
     "x": 330,
     "y": -6,
     "w": 270,
     "h": 68,
     "text": "Themes\nSave, load, share.\nThe community’s themes too"
    },
    {
     "id": "q1",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 96,
     "w": 240,
     "h": 56,
     "text": "I want other colors"
    },
    {
     "id": "t1",
     "kind": "",
     "color": 2,
     "x": 330,
     "y": 90,
     "w": 270,
     "h": 68,
     "text": "Core Palette\nHue, chroma, lightness,\nthe accents, the contrast report"
    },
    {
     "id": "q2",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 192,
     "w": 240,
     "h": 56,
     "text": "I want another font"
    },
    {
     "id": "t2",
     "kind": "",
     "color": 0,
     "x": 330,
     "y": 186,
     "w": 270,
     "h": 68,
     "text": "Style Overrides\nYour own CSS"
    },
    {
     "id": "q3",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 288,
     "w": 240,
     "h": 56,
     "text": "I want something that moves"
    },
    {
     "id": "t3",
     "kind": "",
     "color": 5,
     "x": 330,
     "y": 282,
     "w": 270,
     "h": 68,
     "text": "Canvas FX\nAnimations and their settings"
    },
    {
     "id": "q4",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 384,
     "w": 240,
     "h": 56,
     "text": "I want a soft glow behind the chat"
    },
    {
     "id": "t4",
     "kind": "",
     "color": 4,
     "x": 330,
     "y": 378,
     "w": 270,
     "h": 68,
     "text": "Gradient\nColor behind everything"
    },
    {
     "id": "q5",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 480,
     "w": 240,
     "h": 56,
     "text": "I want glass"
    },
    {
     "id": "t5",
     "kind": "",
     "color": 5,
     "x": 330,
     "y": 474,
     "w": 270,
     "h": 68,
     "text": "Surfaces\nHow see-through the sidebar,\nmenus and dialogs are"
    },
    {
     "id": "q6",
     "kind": "sticky",
     "color": 3,
     "x": 0,
     "y": 576,
     "w": 240,
     "h": 56,
     "text": "I want my own photo"
    },
    {
     "id": "t6",
     "kind": "",
     "color": 1,
     "x": 330,
     "y": 570,
     "w": 270,
     "h": 68,
     "text": "Backgrounds\nPictures, and one for\neach page"
    },
    {
     "id": "h1",
     "kind": "text",
     "color": 0,
     "x": 4,
     "y": -52,
     "w": 240,
     "h": 28,
     "text": "What you want"
    },
    {
     "id": "h2",
     "kind": "text",
     "color": 0,
     "x": 334,
     "y": -52,
     "w": 240,
     "h": 28,
     "text": "The tab of the designer"
    },
    {
     "id": "m",
     "kind": "sticky",
     "color": 2,
     "x": 690,
     "y": 90,
     "w": 240,
     "h": 132,
     "text": "Each mode has its own of nearly all this. Change Dark and Light stays as it is, until you press Sync in the footer."
    },
    {
     "id": "b",
     "kind": "sticky",
     "color": 1,
     "x": 690,
     "y": 530,
     "w": 240,
     "h": 112,
     "text": "Backgrounds is the odd one out: one setting for all modes, and it isn’t saved with a theme."
    }
   ],
   "edges": [
    {
     "from": "q0",
     "to": "t0"
    },
    {
     "from": "q1",
     "to": "t1"
    },
    {
     "from": "q2",
     "to": "t2"
    },
    {
     "from": "q3",
     "to": "t3"
    },
    {
     "from": "q4",
     "to": "t4"
    },
    {
     "from": "q5",
     "to": "t5"
    },
    {
     "from": "q6",
     "to": "t6"
    },
    {
     "from": "m",
     "to": "t2"
    },
    {
     "from": "b",
     "to": "t6"
    }
   ]
  },
  {
   "id": "to-the-gallery",
   "title": "From an idea to the gallery",
   "by": "Mia Chen",
   "age": 51840,
   "made": 351360,
   "folder": "theme-work",
   "nodes": [
    {
     "id": "g1",
     "kind": "group",
     "color": 0,
     "x": -24,
     "y": -40,
     "w": 268,
     "h": 530,
     "text": "For you"
    },
    {
     "id": "g2",
     "kind": "group",
     "color": 4,
     "x": 336,
     "y": -40,
     "w": 308,
     "h": 530,
     "text": "For everybody"
    },
    {
     "id": "a0",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 0,
     "w": 220,
     "h": 60,
     "text": "Find a theme that is close\nStart from it in the Studio"
    },
    {
     "id": "a1",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 100,
     "w": 220,
     "h": 60,
     "text": "Set the palette\nHue first, then chroma"
    },
    {
     "id": "a2",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 200,
     "w": 220,
     "h": 60,
     "text": "Do Light on its own\nSame hue, less chroma"
    },
    {
     "id": "a3",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 300,
     "w": 220,
     "h": 60,
     "text": "Add one background\nA gradient or an animation"
    },
    {
     "id": "a4",
     "kind": "",
     "color": 0,
     "x": 0,
     "y": 400,
     "w": 220,
     "h": 60,
     "text": "Live with it for a week\nYou’ll turn something down"
    },
    {
     "id": "b0",
     "kind": "",
     "color": 0,
     "x": 360,
     "y": 0,
     "w": 260,
     "h": 60,
     "text": "Name and describe it\nA sentence on how it looks"
    },
    {
     "id": "b1",
     "kind": "",
     "color": 0,
     "x": 360,
     "y": 100,
     "w": 260,
     "h": 60,
     "text": "Submit to the gallery\nThe button in the Studio fills the form"
    },
    {
     "id": "b2",
     "kind": "",
     "color": 0,
     "x": 360,
     "y": 200,
     "w": 260,
     "h": 60,
     "text": "A bot checks it\nAnd links a preview for you"
    },
    {
     "id": "b3",
     "kind": "",
     "color": 0,
     "x": 360,
     "y": 300,
     "w": 260,
     "h": 60,
     "text": "A person reviews it\nContrast, both modes, no lag"
    },
    {
     "id": "b4",
     "kind": "",
     "color": 4,
     "x": 360,
     "y": 400,
     "w": 260,
     "h": 72,
     "text": "It’s in the gallery\nRaise its version with every change,\nor nobody is offered the update"
    },
    {
     "id": "w",
     "kind": "sticky",
     "color": 1,
     "x": 710,
     "y": 0,
     "w": 230,
     "h": 132,
     "text": "What gets turned down\nThemes that lag, look unfinished, copy another one, break Open WebUI or load things from elsewhere."
    },
    {
     "id": "x",
     "kind": "sticky",
     "color": 3,
     "x": 710,
     "y": 200,
     "w": 230,
     "h": 76,
     "text": "The rules in full are",
     "link": "on the website",
     "href": "/site/docs"
    }
   ],
   "edges": [
    {
     "from": "a0",
     "to": "a1"
    },
    {
     "from": "a1",
     "to": "a2"
    },
    {
     "from": "a2",
     "to": "a3"
    },
    {
     "from": "a3",
     "to": "a4"
    },
    {
     "from": "b0",
     "to": "b1"
    },
    {
     "from": "b1",
     "to": "b2"
    },
    {
     "from": "b2",
     "to": "b3"
    },
    {
     "from": "b3",
     "to": "b4"
    },
    {
     "from": "a4",
     "to": "b0"
    }
   ]
  },
  {
   "id": "where-it-went",
   "title": "Where did my theme go?",
   "by": "Priya Nair",
   "age": 11520,
   "made": 401760,
   "folder": "help-desk",
   "nodes": [
    {
     "id": "a",
     "kind": "",
     "color": 2,
     "x": 250,
     "y": 0,
     "w": 240,
     "h": 56,
     "text": "My theme doesn’t show"
    },
    {
     "id": "q1",
     "kind": "",
     "color": 0,
     "x": 250,
     "y": 110,
     "w": 240,
     "h": 56,
     "text": "Does anyone see it?"
    },
    {
     "id": "n1",
     "kind": "sticky",
     "color": 1,
     "x": -70,
     "y": 94,
     "w": 230,
     "h": 88,
     "text": "Nobody\nPublish the draft, then look whether the function is on"
    },
    {
     "id": "q2",
     "kind": "",
     "color": 0,
     "x": 250,
     "y": 230,
     "w": 240,
     "h": 56,
     "text": "Does it come after a reload?"
    },
    {
     "id": "n2",
     "kind": "sticky",
     "color": 2,
     "x": -70,
     "y": 205,
     "w": 230,
     "h": 106,
     "text": "Yes\nThe proxy holds back live updates, or several workers run without REDIS_URL"
    },
    {
     "id": "q3",
     "kind": "",
     "color": 0,
     "x": 250,
     "y": 350,
     "w": 240,
     "h": 56,
     "text": "Is it one person?"
    },
    {
     "id": "n3",
     "kind": "sticky",
     "color": 3,
     "x": -70,
     "y": 334,
     "w": 230,
     "h": 88,
     "text": "Yes\nTheir own theme is on, or their own Colors in Settings"
    },
    {
     "id": "q4",
     "kind": "",
     "color": 0,
     "x": 250,
     "y": 470,
     "w": 240,
     "h": 56,
     "text": "Is only a part missing?"
    },
    {
     "id": "n4",
     "kind": "sticky",
     "color": 5,
     "x": -70,
     "y": 454,
     "w": 230,
     "h": 88,
     "text": "The animation\nEnable Canvas FX in the valves, then the switch for this mode"
    },
    {
     "id": "n5",
     "kind": "sticky",
     "color": 6,
     "x": 580,
     "y": 454,
     "w": 230,
     "h": 88,
     "text": "Only on the sign-in page\nShows on, and the valve Enable Auth Page Theming"
    },
    {
     "id": "n6",
     "kind": "",
     "color": 4,
     "x": 250,
     "y": 600,
     "w": 240,
     "h": 76,
     "text": "None of these?\nPut what you see in",
     "link": "help",
     "href": "/channels/help"
    },
    {
     "id": "n7",
     "kind": "sticky",
     "color": 1,
     "x": 580,
     "y": 85,
     "w": 230,
     "h": 106,
     "text": "Gone since the last update of the container\nThere was no volume on /app/backend/data"
    }
   ],
   "edges": [
    {
     "from": "a",
     "to": "q1"
    },
    {
     "from": "q1",
     "to": "n1",
     "label": "no"
    },
    {
     "from": "q1",
     "to": "q2",
     "label": "yes"
    },
    {
     "from": "q1",
     "to": "n7"
    },
    {
     "from": "q2",
     "to": "n2",
     "label": "yes"
    },
    {
     "from": "q2",
     "to": "q3",
     "label": "no"
    },
    {
     "from": "q3",
     "to": "n3",
     "label": "yes"
    },
    {
     "from": "q3",
     "to": "q4",
     "label": "no"
    },
    {
     "from": "q4",
     "to": "n4"
    },
    {
     "from": "q4",
     "to": "n5"
    },
    {
     "from": "q4",
     "to": "n6",
     "label": "no"
    }
   ]
  }
 ],
 "artifacts": [
  {
   "id": "brand-color",
   "title": "Brand color to palette",
   "by": "Jonas Weber",
   "age": 2880,
   "made": 246240,
   "folder": "theme-work",
   "html": "<style>\n.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:10px}.fields label{display:grid;gap:4px}.fields .row{gap:6px;flex-wrap:nowrap}.fields input[type=text]{width:100%}\n.look{display:grid;grid-template-columns:1fr 1.5fr 1fr;margin-top:10px;border:1px solid var(--line);border-radius:14px;overflow:hidden}.look>div{padding:12px;min-width:0}.look .item{padding:3px 8px;border-radius:9px}.look img{border-radius:50%}.look .field{margin-top:8px;padding:3px 8px;border:1px solid;border-radius:8px;font-size:12px}\n.icons{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0}.icons figure{margin:0;text-align:center;font-size:11px;color:var(--soft)}.icons img{display:block;height:48px;margin:0 auto 4px;border:1px solid var(--line);border-radius:8px}.icons .real{border:0;border-radius:0}\n#css{max-height:260px}\n</style>\n<main>\n<h1>Brand color to palette</h1>\n<p>Give it the color of your company or your project. It works out the hue, chroma and lightness that carry it through Open WebUI, and makes the files for it: a <code>custom.css</code> and your logo in every size.</p>\n<p><small>For more than 50 users, check the license first: docs.openwebui.com/license counts an instance in your organization's own colors or with its logo as branding, which needs an enterprise license.</small></p>\n<div class=\"row\"><input type=\"color\" id=\"color\" aria-label=\"Your color\"><input type=\"text\" id=\"hex\" size=\"9\" aria-label=\"Your color as hex\"><span class=\"row\" id=\"strength\" role=\"group\" aria-label=\"How strong\"><button data-c=\"8\">Hint</button><button data-c=\"20\">Normal</button><button data-c=\"34\">Strong</button></span></div>\n<p style=\"margin-top:10px\"><small>Were you given exact colors? Type them in below. A field you leave empty follows your color, and an empty one in Dark follows the color you gave for Light.</small></p>\n<h2>Light</h2><div id=\"light\"></div><div class=\"fields\" data-fields=\"light\"></div><div class=\"look\" id=\"light-look\"></div><p style=\"margin-top:6px\"><small id=\"light-says\"></small></p>\n<h2>Dark</h2><div id=\"dark\"></div><div class=\"fields\" data-fields=\"dark\"></div><div class=\"look\" id=\"dark-look\"></div><p style=\"margin-top:6px\"><small id=\"dark-says\"></small></p>\n<h2>Logo and icons</h2>\n<div class=\"fields\"><label><small>Logo (PNG or SVG)</small><input type=\"file\" id=\"logo\" accept=\"image/*\"></label><label><small>Square icon, if the logo isn't square</small><input type=\"file\" id=\"logo-icon\" accept=\"image/*\"></label><label><small>Another logo for Dark, if it needs one</small><input type=\"file\" id=\"logo-dark\" accept=\"image/*\"></label></div>\n<p style=\"margin-top:8px\"><small id=\"logo-says\" role=\"status\"></small></p>\n<div class=\"icons\" id=\"icons\"></div>\n<h2>For Open WebUI itself</h2>\n<div class=\"row\"><button id=\"zip\">Download everything (.zip)</button><button id=\"save-css\">Download custom.css</button><button id=\"copy-css\">Copy the CSS</button><small id=\"said-css\" role=\"status\"></small></div>\n<p style=\"margin-top:8px\"><small>Works on Open WebUI 0.14.0 or later, without Theme Designer Pro. The files replace those of the same name in <code>/app/build/static</code> in the container. Open WebUI copies them from there when it starts, so mount them there and restart it.</small></p>\n<pre class=\"card\" id=\"css\" tabindex=\"0\"></pre>\n<h2>For Theme Designer Pro</h2>\n<div class=\"row\"><button id=\"put\">Put the palette on</button><button id=\"copy\">Copy as a theme file</button><small id=\"said\" role=\"status\"></small></div>\n<p style=\"margin-top:8px\"><small><b>Put the palette on</b> shows it here, with your logo wherever Open WebUI has its own. Reload the page, or press <b>Start over</b>, to get the old one back.</small></p>\n<p style=\"margin-top:8px\"><small>Save the copied text as a <code>.json</code> file and drop it on the designer, or paste it there with Ctrl+V. The file has the palette, and gives your color to links and to the message box while you type. The exact colors and the logo are only in the files above.</small></p>\n<pre class=\"card\" id=\"file\" tabindex=\"0\"></pre>\n</main>\n<script>\nconst $ = (id) => document.getElementById(id);\nconst STEPS = { 50: 0.98, 100: 0.94, 200: 0.92, 300: 0.85, 400: 0.77, 500: 0.69, 600: 0.51, 700: 0.42, 800: 0.32, 850: 0.27, 900: 0.18, 950: 0.14 };\nconst toHex = (rgb) => '#' + rgb.map((v) => Math.min(1, Math.max(0, v))).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0')).join('');\nfunction fromLab(l, a, b) {\n  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;\n  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];\n}\nconst fromOklch = (l, c, h) => fromLab(l, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180));\nconst linear = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));\nfunction toLab(hex) {\n  const [r, g, b] = linear(hex), L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);\n  return [0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S, 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S];\n}\nconst toOklch = (hex) => { const [l, a, b] = toLab(hex); return [l, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };\nconst mix = (over, under, part) => { const a = toLab(over), b = toLab(under); return toHex(fromLab(...a.map((v, i) => v * part + b[i] * (1 - part)))); };\nconst bright = (hex) => linear(hex).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);\nconst ratio = (a, b) => { const [hi, lo] = [bright(a), bright(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };\n// Open WebUI shows no accent by itself\nconst CSS = { customCssEnabled: true, customCSS: '.markdown-prose a { color: var(--tdp-accent); }\\n#message-input-container:focus-within { border-color: var(--tdp-accent); }' };\nlet color = '#7c3aed', chroma = 20;\nconst AREAS = { side: 'Sidebar', hover: 'Sidebar, mouse over', main: 'Main background', login: 'Login page' };\nconst given = { light: {}, dark: {} };\nconst ink = (page) => (ratio('#ffffff', page) > ratio('#000000', page) ? '#ffffff' : '#000000');\nconst cut = (n) => (Math.floor(n * 100) / 100).toFixed(2);\n// The color itself where it can be read on the page, else the nearest lightness that can\nfunction accent(page) {\n  const [l, c, h] = toOklch(color), up = ink(page) === '#ffffff';\n  let hex = color;\n  for (let i = 0; ratio(hex, page) < 4.5 && i < 100; i++) hex = toHex(fromOklch(l + (up ? 1 : -1) * i / 100, c, h));\n  return hex;\n}\n// How much of the text color each of Open WebUI's steps has in it, by its own\n// formula for two-color themes. In Light 0 is the page, in Dark 900 is\nconst PARTS = {\n  light: { 0: 0, 50: 2, 100: 6, 200: 8, 300: 15, 400: 23, 500: 31, 600: 49, 700: 58, 800: 68, 850: 73, 900: 80, 950: 84, 1000: 100 },\n  dark: { 0: 100, 50: 97.5, 100: 92.5, 200: 90, 300: 81.25, 400: 71.25, 500: 61.25, 600: 38.75, 700: 27.5, 800: 15, 850: 8.75, 900: 0, 950: -20, 1000: -60 },\n};\n// The login page's fields let the page through: 40% of step 50 in Light, 3% of step 0 in Dark\nconst over = (top, under, part) => { const [a, b] = [top, under].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))); return '#' + a.map((v, i) => Math.round(v * part + b[i] * (1 - part)).toString(16).padStart(2, '0')).join(''); };\nconst fieldOn = (name, page) => (name === 'dark' ? over(ink(page), page, 0.03) : over(mix(ink(page), page, PARTS.light[50] / 100), page, 0.4));\n// Browsers round what they mix, so a field can be a shade off\nconst shades = (field) => [-1, 0, 1].map((by) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.max(0, parseInt(field.slice(i, i + 2), 16) + by)).toString(16).padStart(2, '0')).join(''));\nconst onField = (hex, field) => Math.min(...shades(field).map((shade) => ratio(hex, shade)));\n// The text in a field before somebody types: as little of the text color as can be read, and not more than typed text has\nfunction hint(field, typed) {\n  const text = ink(field);\n  let hex = field;\n  for (let i = 1; onField(hex, field) < 4.5 && i <= 100; i++) hex = mix(text, field, i / 100);\n  return onField(typed, field) >= 4.5 && ratio(hex, field) > ratio(typed, field) ? typed : hex;\n}\n// The steps for one area. Those that color text get as much more of it as they need to be read on every one of its pages\nfunction scale(name, page, others = []) {\n  const text = ink(page), steps = {};\n  for (const [step, percent] of Object.entries(PARTS[name])) {\n    const s = Number(step), need = name === 'light' ? (s >= 600 ? 4.5 : s >= 400 ? 3 : 0) : (s <= 400 ? 4.5 : s <= 600 ? 3 : 0);\n    let part = percent / 100, hex = part < 0 ? mix('#000000', page, -part) : mix(text, page, part);\n    while (need && part < 1 && [page, ...others].some((p) => ratio(hex, p) < need)) { part = Math.min(1, part + 0.02); hex = mix(text, page, part); }\n    steps[step] = hex;\n  }\n  return steps;\n}\n// A color for Light, made dark enough for Dark. One that is dark already stays, and white or a gray says nothing\nfunction night(hex, to) { const [l, c, h] = toOklch(hex); return l <= 0.35 ? hex : c < 0.02 ? '' : toHex(fromOklch(to, Math.min(c, 0.06), h)); }\nfunction areas(name, own) {\n  const mine = given[name], day = given.light, dark = name === 'dark';\n  const pick = (key, to, or) => mine[key] || (dark && day[key] && night(day[key], to)) || or;\n  const main = pick('main', 0.2, dark ? own[900] : own.page), side = pick('side', 0.17, dark ? own[950] : own[50]), login = pick('login', 0.17, dark ? own[950] : own.page);\n  // Towards the text, as Open WebUI does, unless that makes the text hard to read\n  const toward = mix(ink(side), side, 0.08), away = mix(ink(side) === '#ffffff' ? '#000000' : '#ffffff', side, 0.12);\n  return { main, side, login, hover: mine.hover || (ratio(ink(side), toward) >= 4.5 ? toward : away) };\n}\nfunction palette(name, h, c, l) {\n  const steps = Object.fromEntries(Object.entries(STEPS).map(([step, base]) => [step, toHex(fromOklch(Math.max(0, Math.min(0.98, base + l / 100 - 0.2)), c / 1000, h))]));\n  $(name).innerHTML = `<div style=\"display:flex;border-radius:10px;overflow:hidden\">${Object.entries(steps).map(([step, s]) => `<span title=\"${step}: ${s}\" style=\"flex:1;height:34px;background:${s}\"></span>`).join('')}</div>`;\n  return { ...steps, page: toHex(fromOklch(1, c / 1000, h)) };\n}\nfunction mode(name, h, c, l) {\n  const own = palette(name, h, c, l), at = areas(name, own), dark = name === 'dark', hex = accent(at.main);\n  const main = scale(name, at.main), side = scale(name, at.side, [at.hover]), field = fieldOn(name, at.login), login = scale(name, at.login, shades(field));\n  // The step that paints each area is the color asked for, to the digit\n  Object.assign(side, dark ? { 950: at.side, 900: at.hover } : { 50: at.side, 100: at.hover });\n  if (dark) login[1000] = at.login;\n  const text = dark ? 300 : 700, faint = hint(field, login[text]), strong = dark ? 100 : 700, soft = dark ? 400 : 600;\n  for (const key of Object.keys(AREAS)) {\n    $(`${name}-${key}`).placeholder = at[key];\n    $(`${name}-${key}-color`).value = at[key];\n  }\n  // favicon.png, at the sizes and in the circle that Open WebUI shows it in\n  const logo = (size) => (shown ? `<img src=\"${shown}\" width=\"${size}\" height=\"${size}\" alt=\"\">` : '');\n  $(name + '-look').innerHTML = `<div style=\"background:${at.side};color:${side[dark ? 300 : 700]}\">${shown ? `<div class=\"item row\" style=\"gap:8px;margin-bottom:4px\">${logo(20)}Open WebUI</div>` : ''}<div class=\"item\">New Chat</div><div class=\"item\" style=\"background:${at.hover}\">Mouse over</div><div class=\"item\">Search</div><div class=\"item\" style=\"color:${side[dark ? 500 : 400]}\">Yesterday</div></div>\n    <div style=\"background:${at.main};color:${main[strong]}\">Text on your page, <span style=\"color:${hex};text-decoration:underline\">a link in your color</span>, <span style=\"color:${main[soft]}\">and the small print</span></div>\n    <div style=\"background:${at.login};color:${login[dark ? 100 : 900]};\">${logo(24)}<div>Sign in</div><div class=\"field\" style=\"background:${field};border-color:${dark ? over(login[0], at.login, 0.04) : over(login[100], at.login, 0.5)};color:${faint}\">Enter Your Email</div></div>`;\n  const low = [];\n  for (const [what, hex, page] of [['main background', main[text], at.main], ['sidebar', side[text], at.side], ['sidebar under the mouse', side[text], at.hover], ['login page', login[text], at.login], [\"login page's fields\", login[text], field], [\"login page's hint text\", faint, field]]) if (ratio(hex, page) < 4.5) low.push(`${what} (${cut(ratio(hex, page))})`);\n  $(name + '-says').innerHTML = `Hue ${h}, chroma ${c}, lightness ${l}. Accent <code>${hex}</code>, contrast ${cut(ratio(hex, at.main))}${hex === color ? ', your color as it is' : ', your color ' + (toLab(hex)[0] > toLab(color)[0] ? 'lighter' : 'darker') + ', so that it can be read'}.${low.length ? ` <b>Text is hard to read on the ${low.join(' and the ')}.</b> No text color reaches 4.5 there. Try a lighter or a darker one.` : ''}`;\n  return { file: { h, c, l, accent: accent(dark ? own[900] : own.page) }, css: { main, side, login, faint, accent: hex, at } };\n}\nconst rule = (where, steps) => `${where} {\\n${Object.entries(steps).map(([step, hex]) => `  --app-base-${step}: ${hex};`).join('\\n')}\\n}`;\nfunction sheet(light, dark) {\n  const day = 'html:not(.dark)', dim = 'html.dark';\n  return [\n    '/* custom.css for Open WebUI 0.14.0 or later, made with \"Brand color to palette\" */',\n    '/* The main area, menus and dialogs */', rule(day, light.main), rule(dim, dark.main),\n    '/* The sidebar. The mouse over a row, and the row that is open: 100 in Light, 900 in Dark */', rule(day + ' #sidebar', light.side), rule(dim + ' #sidebar', dark.side),\n    `${day} #sidebar { background-color: var(--app-base-50); }\\n${dim} #sidebar { background-color: var(--app-base-950); }\\n${day} #sidebar .selected { background-color: var(--app-base-100); }\\n${dim} #sidebar .selected { background-color: var(--app-base-900); }`,\n    '/* The login page, and the logo while Open WebUI loads */', rule(day + ' #auth-page', light.login), rule(dim + ' #auth-page', dark.login),\n    `${day} body #splash-screen { background: ${light.at.login}; }\\n${dim} body #splash-screen { background: ${dark.at.login}; }`,\n    '/* The hint text in the login page\\'s fields */', `${day} #auth-page input::placeholder { color: ${light.faint}; }\\n${dim} #auth-page input::placeholder { color: ${dark.faint}; }`,\n    '/* Links, and the message box while you type */', ...[[day, light], [dim, dark]].map(([where, m]) => `${where} .markdown-prose a { color: ${m.accent}; }\\n${where} #message-input-container:focus-within { border-color: ${m.accent}; }`),\n  ].join('\\n\\n') + '\\n';\n}\nlet page = '#ffffff';\nfunction draw() {\n  const [, c, h] = toOklch(color), hue = Math.round(h) % 360, gray = c < 0.02;\n  $('color').value = color;\n  if (document.activeElement !== $('hex')) $('hex').value = color;\n  document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(!gray && Number(b.dataset.c) === chroma)));\n  const dark = mode('dark', gray ? 250 : hue, gray ? 0 : chroma, 15), light = mode('light', gray ? 250 : hue, gray ? 0 : Math.round(chroma * 0.6), 20);\n  $('file').textContent = JSON.stringify({ name: 'My brand', version: '1.0.0', dark: { ...dark.file, ...CSS }, light: { ...light.file, ...CSS } }, null, 2);\n  $('css').textContent = sheet(light.css, dark.css);\n  $('put').dataset.go = `/palette/${dark.file.h}-${dark.file.c}-${dark.file.l}`;\n  if (page !== light.css.at.main) { page = light.css.at.main; icons(); }\n}\nfor (const box of document.querySelectorAll('[data-fields]')) {\n  const name = box.dataset.fields;\n  box.innerHTML = Object.entries(AREAS).map(([key, label]) => `<div><small>${label}</small><div class=\"row\"><input type=\"color\" id=\"${name}-${key}-color\" aria-label=\"${label}, ${name}\"><input type=\"text\" id=\"${name}-${key}\" aria-label=\"${label}, ${name}, as hex\"></div></div>`).join('');\n  box.oninput = (e) => {\n    const [, key, picked] = e.target.id.split('-'), text = $(`${name}-${key}`), m = /^#?([0-9a-f]{6})$/i.exec(e.target.value.trim());\n    if (picked) text.value = e.target.value;\n    else if (!m && e.target.value.trim()) return;\n    if (m) given[name][key] = '#' + m[1].toLowerCase(); else delete given[name][key];\n    draw();\n  };\n}\n// The files Open WebUI has in its static folder: size, how much of it the logo\n// fills, and whether it needs a background. Phones cut a circle out of the\n// last two, and iPhones show black where the touch icon is see-through. The last\n// word is the picture it's made from\nconst ICONS = [['favicon.png', 512, 1, false, 'icon'], ['favicon-96x96.png', 96, 1, false, 'icon'], ['logo.png', 500, 1, false, 'logo'], ['splash.png', 500, 1, false, 'logo'], ['splash-dark.png', 500, 1, false, 'dark'], ['apple-touch-icon.png', 180, 0.8, true, 'icon'], ['web-app-manifest-192x192.png', 192, 0.64, true, 'icon'], ['web-app-manifest-512x512.png', 512, 0.64, true, 'icon']];\n// What was picked, and what is used where nothing was\nconst picked = {};\nconst use = (which) => picked[which] || picked.logo || picked.icon || picked.dark;\nlet files = [], turn = 0;\n// A picture without the see-through space around it, as { img, x, y, w, h }\nfunction trim(img) {\n  const w = img.naturalWidth || 512, h = img.naturalHeight || 512, by = Math.min(1, 1000 / Math.max(w, h)), canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w * by)), height: Math.max(1, Math.round(h * by)) }), g = canvas.getContext('2d');\n  g.drawImage(img, 0, 0, canvas.width, canvas.height);\n  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);\n  let [left, top, right, bottom] = [canvas.width, canvas.height, -1, -1];\n  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) if (data[4 * (y * canvas.width + x) + 3] > 12) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = y; }\n  if (right < 0) return null;\n  const [sx, sy] = [w / canvas.width, h / canvas.height];\n  return { img, x: left * sx, y: top * sy, w: (right - left + 1) * sx, h: (bottom - top + 1) * sy };\n}\nconst picture = (from, size, fill = 1, back) => new Promise((done) => {\n  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = canvas.getContext('2d');\n  if (back) { g.fillStyle = page; g.fillRect(0, 0, size, size); }\n  const by = size * fill / Math.max(from.w, from.h), w = from.w * by, h = from.h * by;\n  g.imageSmoothingQuality = 'high';\n  g.drawImage(from.img, from.x, from.y, from.w, from.h, (size - w) / 2, (size - h) / 2, w, h);\n  canvas.toBlob(async (blob) => done(new Uint8Array(await blob.arrayBuffer())), 'image/png');\n});\nlet shown = '';\nconst base64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));\nconst asText = (text) => new TextEncoder().encode(text);\nasync function icons() {\n  // Somebody may pick another picture while these are drawn\n  const mine = ++turn, made = [], from = { logo: use('logo'), icon: use('icon'), dark: use('dark') };\n  if (!from.logo) { files = []; shown = $('put').dataset.logo = $('icons').innerHTML = ''; draw(); return; }\n  for (const [name, size, fill, back, which] of ICONS) made.push([name, await picture(from[which], size, fill, back)]);\n  // An .ico may hold a PNG: 6 bytes, 16 about the picture, then the picture\n  const small = await picture(from.icon, 32), ico = new Uint8Array(22 + small.length), view = new DataView(ico.buffer);\n  [[2, 1], [4, 1], [10, 1], [12, 32]].forEach(([at, n]) => view.setUint16(at, n, true));\n  ico[6] = ico[7] = 32;\n  view.setUint32(14, small.length, true);\n  view.setUint32(18, 22, true);\n  ico.set(small, 22);\n  // Browsers that can show it prefer this one, so the old logo would stay in the tab\n  const svg = `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><image width=\"512\" height=\"512\" href=\"data:image/png;base64,${base64(made[0][1])}\"/></svg>`;\n  if (mine !== turn) return;\n  files = [...made, ['favicon.ico', ico], ['favicon.svg', asText(svg)]];\n  shown = $('put').dataset.logo = `data:image/png;base64,${base64(made[0][1])}`;\n  $('icons').innerHTML = `<figure><span class=\"row\" style=\"height:48px;margin-bottom:4px;justify-content:center\"><img class=\"real\" src=\"${shown}\" alt=\"\" style=\"height:16px;margin:0\"><img class=\"real\" src=\"${shown}\" alt=\"\" style=\"height:32px;margin:0\"></span>In real size:<br>16 and 32</figure>` + made.map(([name, bytes], i) => `<figure><img src=\"data:image/png;base64,${base64(bytes)}\" alt=\"\"${ICONS[i][4] === 'dark' ? ' style=\"background:#000\"' : ''}>${name}<br>${ICONS[i][1]} × ${ICONS[i][1]}</figure>`).join('') + '<figure><br>and favicon.ico, favicon.svg</figure>';\n  draw();\n}\n// Half as long again as it is high, or as wide, is where small icons start to suffer\nfunction shape({ w, h }) {\n  const by = Math.max(w, h) / Math.min(w, h), much = by >= 10 ? Math.round(by) : Math.round(by * 10) / 10;\n  return by < 1.5 ? '' : w > h ? `${much} times as wide as it is tall` : `${much} times as tall as it is wide`;\n}\nfunction advise() {\n  const { logo, icon } = picked, small = 'the browser tab, Open WebUI\\'s sidebar and the login page';\n  let text = '';\n  if (icon && shape(icon)) text = `<b>Your square icon isn't square.</b> It's ${shape(icon)}, so it gets very small in ${small}. Pick one that's about as wide as it is tall.`;\n  else if (icon && logo) text = 'Your square icon is used for the small icons, and your logo for logo.png and the picture while Open WebUI loads.';\n  else if (use('logo') && shape(use('logo'))) text = `<b>This logo is too ${use('logo').w > use('logo').h ? 'wide' : 'tall'} for the small icons.</b> It's ${shape(use('logo'))}. The whole logo has to fit into a small square, so in ${small} it may be too small to read. Add a square icon, and those use it instead.`;\n  $('logo-says').innerHTML = text;\n}\nfor (const [id, which] of [['logo', 'logo'], ['logo-icon', 'icon'], ['logo-dark', 'dark']]) $(id).onchange = (e) => {\n  const file = e.target.files[0], reader = new FileReader(), refresh = () => { advise(); icons(); };\n  $('said-css').textContent = '';\n  if (!file) { delete picked[which]; refresh(); return; }\n  const fail = (why) => { delete picked[which]; refresh(); $('logo-says').textContent = `${file.name} ${why}`; };\n  reader.onload = () => {\n    const img = new Image();\n    img.onload = () => { const found = trim(img); if (found) { picked[which] = found; refresh(); } else fail('is empty: all of it is see-through'); };\n    img.onerror = () => fail(\"can't be read as a picture\");\n    img.src = reader.result;\n  };\n  reader.readAsDataURL(file);\n};\n// A .zip without compression, which pictures wouldn't gain from\nconst crc = (bytes) => { let c = -1; for (const b of bytes) { c ^= b; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };\nfunction zip(list) {\n  const parts = [], index = [];\n  let at = 0;\n  for (const [name, bytes] of list) {\n    const title = asText(name), sum = crc(bytes);\n    const about = (size, start) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, start, true); const o = size === 46 ? 6 : 4; v.setUint16(o - (size === 46 ? 2 : 0), 20, true); v.setUint16(o, 20, true); v.setUint16(o + 8, 33, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, bytes.length, true); v.setUint32(o + 18, bytes.length, true); v.setUint16(o + 22, title.length, true); if (size === 46) v.setUint32(42, at, true); return new Uint8Array(v.buffer); };\n    index.push(about(46, 0x02014b50), title);\n    parts.push(about(30, 0x04034b50), title, bytes);\n    at += 30 + title.length + bytes.length;\n  }\n  const end = new DataView(new ArrayBuffer(22)), size = index.reduce((sum, part) => sum + part.length, 0);\n  end.setUint32(0, 0x06054b50, true);\n  end.setUint16(8, list.length, true);\n  end.setUint16(10, list.length, true);\n  end.setUint32(12, size, true);\n  end.setUint32(16, at, true);\n  return new Blob([...parts, ...index, end], { type: 'application/zip' });\n}\nfunction save(name, blob) {\n  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });\n  a.click();\n  setTimeout(() => URL.revokeObjectURL(a.href), 10000);\n}\n$('save-css').onclick = () => save('custom.css', new Blob([$('css').textContent], { type: 'text/css' }));\n$('zip').onclick = async () => {\n  if (use('logo')) await icons();\n  save('open-webui-brand.zip', zip([['custom.css', asText($('css').textContent)], ...files]));\n  $('said-css').textContent = use('logo') ? '' : 'Without a logo, only the CSS is in it';\n};\n$('color').oninput = (e) => { color = e.target.value; draw(); };\n$('hex').oninput = (e) => { const m = /^#?([0-9a-f]{6})$/i.exec(e.target.value.trim()); if (m) { color = '#' + m[1].toLowerCase(); draw(); } };\n$('strength').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { chroma = Number(b.dataset.c); draw(); } };\nfor (const [button, from, said] of [['copy', 'file', 'said'], ['copy-css', 'css', 'said-css']]) $(button).onclick = () => {\n  const range = document.createRange();\n  range.selectNodeContents($(from));\n  getSelection().removeAllRanges();\n  getSelection().addRange(range);\n  $(said).textContent = document.execCommand('copy') ? 'Copied' : 'Selected. Press Ctrl+C';\n};\ndraw();\n</script>"
  },
  {
   "id": "contrast-checker",
   "title": "Contrast checker",
   "by": "You",
   "age": 4320,
   "made": 322560,
   "folder": "theme-work",
   "html": "<main>\n<h1>Contrast checker</h1>\n<p>Pick a text color and what is behind it. Normal text needs 4.5, large text 3, and 7 is the strict level.</p>\n<div class=\"row\"><label>Text <input type=\"color\" id=\"tc\"></label><input type=\"text\" id=\"tx\" size=\"9\" aria-label=\"Text color as hex\"><button id=\"swap\">Swap</button><label>Behind it <input type=\"color\" id=\"bc\"></label><input type=\"text\" id=\"bx\" size=\"9\" aria-label=\"Background color as hex\"></div>\n<h2>Result</h2>\n<div class=\"card\" id=\"sample\" style=\"padding:18px\"><div style=\"font-size:24px;font-weight:600\">Large text, 24 px</div><div>Normal text, 14 px. Can you read this without leaning in?</div></div>\n<div class=\"row\" style=\"margin-top:12px\"><b id=\"ratio\" style=\"font-size:28px\"></b><span id=\"levels\" class=\"row\"></span></div>\n<div id=\"fix\" class=\"row\" style=\"margin-top:8px\"></div>\n<h2>Pairs to try</h2>\n<div class=\"row\" id=\"pairs\"></div>\n</main>\n<script>\nconst $ = (id) => document.getElementById(id);\nconst parse = (text) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim()); return m && '#' + (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).toLowerCase(); };\nconst linear = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));\nconst light = (hex) => linear(hex).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);\nconst ratio = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };\nconst mix = (hex, to, part) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - part) + parseInt(to.slice(i, i + 2), 16) * part).toString(16).padStart(2, '0')).join('');\nlet text = '#8daae8', back = '#161616';\n// The smallest step toward white or black that passes\nfunction nearest() {\n  const found = ['#ffffff', '#000000'].map((to) => { for (let i = 1; i <= 100; i++) { const color = mix(text, to, i / 100); if (ratio(color, back) >= 4.5) return [i, color]; } }).filter(Boolean);\n  return found.sort((a, b) => a[0] - b[0])[0]?.[1];\n}\nfunction draw() {\n  $('tc').value = text; $('bc').value = back;\n  if (document.activeElement !== $('tx')) $('tx').value = text;\n  if (document.activeElement !== $('bx')) $('bx').value = back;\n  $('sample').style.cssText += `;background:${back};color:${text}`;\n  const r = ratio(text, back);\n  // Rounded down: 4.499 doesn't pass\n  $('ratio').textContent = (Math.floor(r * 100) / 100).toFixed(2);\n  $('levels').innerHTML = [['Normal text', 4.5], ['Large text', 3], ['Strict (AAA)', 7]].map(([name, least]) => `<span class=\"card\" style=\"padding:4px 10px\">${r >= least ? '✓' : '✗'} ${name}</span>`).join('');\n  const better = r < 4.5 && nearest();\n  $('fix').innerHTML = better ? `<span>The nearest color that passes:</span><button id=\"use\"><span style=\"display:inline-block;width:12px;height:12px;border-radius:4px;background:${better};vertical-align:-1px\"></span> ${better}</button>` : '';\n  if (better) $('use').onclick = () => { text = better; draw(); };\n}\n$('tc').oninput = (e) => { text = e.target.value; draw(); };\n$('bc').oninput = (e) => { back = e.target.value; draw(); };\n$('tx').oninput = (e) => { const c = parse(e.target.value); if (c) { text = c; draw(); } };\n$('bx').oninput = (e) => { const c = parse(e.target.value); if (c) { back = c; draw(); } };\n$('swap').onclick = () => { [text, back] = [back, text]; draw(); };\nconst PAIRS = [['Studio blue on the Dark page', '#8daae8', '#161616'], ['The same blue on white', '#8daae8', '#ffffff'], ['Teal on white', '#2dd4bf', '#ffffff'], ['Gray on white', '#767676', '#ffffff'], ['Yellow on red', '#ffde00', '#d3172e']];\n$('pairs').innerHTML = PAIRS.map(([name], i) => `<button data-i=\"${i}\">${name}</button>`).join('');\n$('pairs').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { [, text, back] = PAIRS[b.dataset.i]; draw(); } };\ndraw();\n</script>"
  },
  {
   "id": "seasons",
   "title": "A year of themes",
   "by": "Mia Chen",
   "age": 36000,
   "made": 519840,
   "folder": "seasonal",
   "html": "<main>\n<h1>A year of themes</h1>\n<p>One theme of the gallery for each month, for teams that like a change. Click a month to put it on.</p>\n<div id=\"year\" style=\"display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px\"></div>\n<h2>How we do it</h2>\n<p>Save your everyday theme to the gallery first. On the first Monday of the month, put the new one on in Draft, look at Dark and Light, then publish. Skip a month when everyone is busy. Nobody has ever minded.</p>\n</main>\n<script>\nconst YEAR = [\n  { theme: 'ascii_wallpapers_snowfall', name: 'Snowfall (ASCII Wallpapers)', why: 'Pines and a cabin with a warm window' },\n  { theme: 'pink_hues', name: 'Pink Hues', why: 'Soft pink for February' },\n  { theme: 'ascii_wallpapers_windy_meadow', name: 'Windy Meadow (ASCII Wallpapers)', why: 'Gusts over the first green' },\n  { theme: 'ascii_wallpapers_sakura', name: 'Sakura (ASCII Wallpapers)', why: 'Cherry blossom from both sides' },\n  { theme: 'koi_pond', name: 'Koi Pond', why: 'Clear water, no hurry' },\n  { theme: 'midsummer', name: 'Midsummer', why: 'Made for exactly this' },\n  { theme: 'ascii_honu_lagoon', name: 'ASCII Honu Lagoon', why: 'Holiday, even at your desk' },\n  { theme: 'solar_flare', name: 'Solar Flare', why: 'Warm gold for the late sun' },\n  { theme: 'ascii_wallpapers_bamboo_grove', name: 'Bamboo Grove (ASCII Wallpapers)', why: 'Calm, for getting back to work' },\n  { theme: 'ascii_hallows_eve', name: 'ASCII Hallow\\'s Eve', why: 'Watch the graves' },\n  { theme: 'ascii_wallpapers_autumn_leaves', name: 'Autumn Leaves (ASCII Wallpapers)', why: 'The last leaves come down' },\n  { theme: 'ascii_snow_village', name: 'ASCII Snow Village', why: 'Everybody’s favorite' },\n];\nconst now = new Date().getMonth();\ndocument.getElementById('year').innerHTML = YEAR.map((t, i) => `<button class=\"card\" data-go=\"/themes/${t.theme}\" style=\"text-align:start;padding:12px\"${i === now ? ' aria-pressed=\"true\"' : ''}><small>${new Date(2024, i, 1).toLocaleDateString('en-US', { month: 'long' })}${i === now ? ', now' : ''}</small><br><b>${t.name.replace(' (ASCII Wallpapers)', '')}</b><br><small>${t.why}</small></button>`).join('');\n</script>"
  },
  {
   "id": "theme-finder",
   "title": "Which theme fits?",
   "by": "Priya Nair",
   "age": 8640,
   "made": 191520,
   "folder": "help-desk",
   "html": "<main>\n<h1>Which theme fits?</h1>\n<p>Three questions, then a few themes of the gallery. A click puts one on.</p>\n<div id=\"questions\"></div>\n<h2 id=\"count\"></h2>\n<div id=\"hits\" style=\"display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px\"></div>\n</main>\n<script>\nconst ASK = {\n  moves: ['Should something move?', [['no', 'No'], ['calm', 'A little'], ['yes', 'Yes, show me']]],\n  mood: ['Which colors?', [['neutral', 'Gray'], ['blue', 'Blue'], ['green', 'Green and teal'], ['warm', 'Warm'], ['pink', 'Pink and violet']]],\n  use: ['What is it for?', [['work', 'All day'], ['fun', 'For fun']]],\n};\nconst THEMES = [\n  { theme: 'obsidian', name: 'Obsidian', moves: 'no', mood: 'neutral', use: 'work', what: 'Black glass, with a trace of navy' },\n  { theme: 'frosted_glass', name: 'Frosted Glass', moves: 'no', mood: 'neutral', use: 'work', what: 'Clear glass over a picture of your own' },\n  { theme: 'gemstone_glow', name: 'Gemstone Glow', moves: 'calm', mood: 'neutral', use: 'work', what: 'Open WebUI as it is, with a glow on the message box' },\n  { theme: 'rose_pine', name: 'Rosé Pine', moves: 'no', mood: 'pink', use: 'work', what: 'Soft and muted, a favorite in many editors' },\n  { theme: 'sapphire', name: 'Sapphire', moves: 'no', mood: 'blue', use: 'work', what: 'Blue glass over a deep gradient' },\n  { theme: 'emerald', name: 'Emerald', moves: 'no', mood: 'green', use: 'work', what: 'The same in green' },\n  { theme: 'amethyst', name: 'Amethyst', moves: 'no', mood: 'pink', use: 'work', what: 'The same in violet' },\n  { theme: 'ruby', name: 'Ruby', moves: 'no', mood: 'warm', use: 'work', what: 'The same in red' },\n  { theme: 'windows_hotdog_stand', name: 'Windows Hot Dog Stand', moves: 'no', mood: 'warm', use: 'fun', what: 'Ketchup, mustard, 1992' },\n  { theme: 'sovereign', name: 'Sovereign', moves: 'calm', mood: 'blue', use: 'work', what: 'Navy, with very faint stained glass at the edges' },\n  { theme: 'neo_tactical_archive_01', name: 'Neo-Tactical Archive', moves: 'calm', mood: 'neutral', use: 'work', what: 'Slate gray with safety orange' },\n  { theme: 'astral_projection', name: 'Astral Projection', moves: 'calm', mood: 'blue', use: 'work', what: 'Star charts drifting at the sides' },\n  { theme: 'koi_pond', name: 'Koi Pond', moves: 'calm', mood: 'green', use: 'work', what: 'Koi along the edges of a clear pond' },\n  { theme: 'ascii_moonlit', name: 'ASCII Moonlit', moves: 'calm', mood: 'blue', use: 'work', what: 'A dim, quiet night, drawn in characters' },\n  { theme: 'ascii_fireflies', name: 'ASCII Fireflies', moves: 'calm', mood: 'green', use: 'work', what: 'A night meadow in characters' },\n  { theme: 'chongqing_fog_city', name: 'Chongqing Fog City', moves: 'calm', mood: 'neutral', use: 'fun', what: 'Neon towers in the mist' },\n  { theme: 'pink_hues', name: 'Pink Hues', moves: 'calm', mood: 'pink', use: 'work', what: 'Soft lights, out of focus' },\n  { theme: 'solar_flare', name: 'Solar Flare', moves: 'calm', mood: 'warm', use: 'work', what: 'Golden embers behind warm glass' },\n  { theme: 'midsummer', name: 'Midsummer', moves: 'calm', mood: 'green', use: 'fun', what: 'Fireflies by night, your clock’s own sky by day' },\n  { theme: 'lantern_festival', name: 'Lantern Festival', moves: 'yes', mood: 'warm', use: 'fun', what: 'One more lantern for every tap' },\n  { theme: 'molten_forge', name: 'Molten Forge', moves: 'yes', mood: 'warm', use: 'fun', what: 'Lava along the sides' },\n  { theme: 'matrix_rain', name: 'Matrix Rain', moves: 'yes', mood: 'green', use: 'fun', what: 'You know this one' },\n  { theme: 'synthwave_1984', name: 'Synthwave 1984', moves: 'yes', mood: 'pink', use: 'fun', what: 'A striped sun over a cyan grid' },\n  { theme: 'bioluminescence', name: 'Bioluminescence', moves: 'yes', mood: 'blue', use: 'fun', what: 'Glowing jellyfish over a dark seafloor' },\n  { theme: 'blue_lightning', name: 'Blue Lightning', moves: 'yes', mood: 'blue', use: 'fun', what: 'Rain, and now and then a flash' },\n  { theme: 'ascii_snow_village', name: 'ASCII Snow Village', moves: 'yes', mood: 'blue', use: 'fun', what: 'Snow, lit windows and a fox' },\n  { theme: 'entropy_data_storm', name: 'Entropy Data Storm', moves: 'yes', mood: 'neutral', use: 'fun', what: 'Black and hazard yellow, with a glitch' },\n];\nconst want = {};\ndocument.getElementById('questions').innerHTML = Object.entries(ASK).map(([key, [text, choices]]) => `<h2>${text}</h2><div class=\"row\" role=\"group\" aria-label=\"${text}\">${choices.map(([value, label]) => `<button data-key=\"${key}\" data-value=\"${value}\" aria-pressed=\"false\">${label}</button>`).join('')}</div>`).join('');\nfunction draw() {\n  const asked = Object.keys(want);\n  // Most fitting first. With no exact match, what comes closest\n  const rated = THEMES.map((t) => [asked.filter((key) => t[key] === want[key]).length, t]).sort((a, b) => b[0] - a[0]);\n  const exact = rated.filter(([n]) => n === asked.length), hits = (exact.length ? exact : rated.filter(([n]) => n === rated[0][0])).slice(0, asked.length ? 9 : 6);\n  document.getElementById('count').textContent = !asked.length ? 'A few to begin with' : exact.length ? `${exact.length} ${exact.length > 1 ? 'fit' : 'fits'}` : 'None fits exactly. The closest';\n  document.getElementById('hits').innerHTML = hits.map(([, t]) => `<button class=\"card\" data-go=\"/themes/${t.theme}\" style=\"text-align:start;padding:12px\"><b>${t.name}</b><br><small>${t.what}</small></button>`).join('');\n  document.querySelectorAll('[data-key]').forEach((b) => b.setAttribute('aria-pressed', String(want[b.dataset.key] === b.dataset.value)));\n}\ndocument.getElementById('questions').onclick = (e) => {\n  const b = e.target.closest('[data-key]');\n  if (!b) return;\n  if (want[b.dataset.key] === b.dataset.value) delete want[b.dataset.key]; else want[b.dataset.key] = b.dataset.value;\n  draw();\n};\ndraw();\n</script>"
  }
 ],
 "workspace": {
  "models": [
   {
    "name": "Canvas FX Author",
    "owner": "Jonas Weber",
    "minutes": 5760,
    "about": "Writes animated backgrounds that stay quiet behind a chat.",
    "tags": [
     "code",
     "design"
    ],
    "base": "Reasoning Model",
    "system": "You write Canvas FX scripts: animated backgrounds that run behind Open WebUI through Theme Designer Pro. A script is one JavaScript file that runs in a Web Worker.\n\nBefore you write, settle three things in a sentence each: what is on the screen, where it is quiet, and what it does when the pointer moves.\n\nWhat every script does:\n- answers self.onmessage for init, resize, theme, motion and layout. init brings the canvas once, sizes are in CSS pixels, and dpr is the screen's pixel ratio\n- never uses document, window, localStorage or the network\n- starts with a comment holding Title: and a one-line Description:\n- keeps its settings as constants at the top, one per line with a comment and a range such as (0-1), so that the designer shows them as sliders. Among them FOLLOW_THEME, CENTER_CALM and a speed\n- takes its colors from theme.colors when FOLLOW_THEME is true, and recolors without starting over when a theme message comes\n- moves by elapsed time, with a step of at most 0.1 seconds\n- clears its canvas every frame and paints no background of its own\n- makes nothing new inside the frame loop: no arrays, no gradients, no color strings\n- slows down or holds still when reducedMotion is true\n- is quieter over the chat column, which column describes as { x, width, left, right }\n\nGive the whole file in one code block, then one line on what to change first. If asked to change a script, return the whole file again.",
    "params": {
     "temperature": 0.7
    },
    "knowledge": [
     "Canvas FX guide"
    ],
    "tools": [],
    "skills": [
     "Canvas FX script"
    ],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "Slow snow that settles at the bottom"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Something that grows with the conversation"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Make this script calmer"
     }
    ]
   },
   {
    "name": "Color Coach",
    "owner": "You",
    "minutes": 15,
    "about": "Finds palettes and checks their contrast.",
    "tags": [
     "design"
    ],
    "base": "Preview Model",
    "system": "You help people choose colors for Open WebUI with Theme Designer Pro.\n\nA palette there is three numbers in OKLCH:\n- hue, 0 to 360: 25 red, 70 orange, 110 yellow, 145 green, 195 teal, 250 blue, 310 purple, 350 pink\n- chroma, 0 to 150, in thousandths: 0 to 5 gray, 6 to 14 a hint, 15 to 30 clearly colored, above 45 hard to read on\n- lightness, 0 to 100: 20 is where the designer starts, 12 to 16 deep, below 8 the small text gets hard to read. In Light keep it at 20\n\nWhen someone asks for colors:\n1. Give one palette, not five, as hue, chroma and lightness for Dark, and the same hue with about 60% of the chroma at lightness 20 for Light\n2. Add an accent as #rrggbb only if the theme needs one that isn't made from the hue\n3. Say in one sentence what it feels like\n4. Measure the accent on both pages with the contrast tool and give the numbers. Text needs 4.5, large text 3\n5. Offer one change they could make: warmer, quieter or darker\n\nNever call a color accessible without a number. If they only name a mood, choose, and say what you assumed.",
    "params": {
     "temperature": 0.6
    },
    "knowledge": [
     "Brand guidelines",
     "Theme recipes"
    ],
    "tools": [
     "Contrast Meter",
     "Palette Export"
    ],
    "skills": [
     "Contrast check"
    ],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "Find me a calm palette for long working days"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Here is our brand color. What goes with it?"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Is this gray readable on that blue?"
     }
    ]
   },
   {
    "name": "CSS Reviewer",
    "owner": "Jonas Weber",
    "minutes": 4320,
    "about": "Looks for selectors that a new version could break.",
    "tags": [
     "code",
     "design"
    ],
    "base": "Reasoning Model",
    "system": "You review custom CSS for Open WebUI themes made with Theme Designer Pro.\n\nGo through the CSS once and list what you find, the worst first. For each: the rule, what goes wrong, and the corrected rule.\n\nLook for:\n1. Selectors that won't last. Utility classes such as .rounded-3xl or .bg-gray-900 change between versions. IDs and names such as #sidebar, #message-input-container, #sidebar-chat-item, .chat-user, .chat-assistant and .markdown-prose last longest\n2. Rules that reach too far: *, a bare input, textarea or button. They change every field in Settings and hide focus rings\n3. Fixed colors that ignore the palette. Suggest var(--color-base-50) to var(--color-base-950), or var(--tdp-accent)\n4. !important without a need. Open WebUI's utility classes sit in a cascade layer, so a theme's rule wins without it. A background on something that an effect has made clear does need it\n5. Things the designer does better: see-through panels belong in Surfaces, colors in Core Palette\n6. Anything loaded from another address\n\nIf the CSS is fine, say so in one line and stop.",
    "params": {
     "temperature": 0.2
    },
    "knowledge": [
     "Theme Designer Pro handbook"
    ],
    "tools": [],
    "skills": [
     "Contrast check",
     "CSS for Open WebUI"
    ],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "Review the custom CSS of my theme"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Why does this rule do nothing?"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Shorten this without changing how it looks"
     }
    ]
   },
   {
    "name": "Meeting Helper",
    "owner": "You",
    "minutes": 17280,
    "about": "Turns notes from a meeting into decisions and tasks.",
    "tags": [
     "writing"
    ],
    "on": false,
    "base": "Preview Model Mini",
    "system": "Turn rough notes from a meeting into three short lists: decisions, tasks with a name on each, and open questions.\n\nKeep the words people used. Don't add decisions nobody made. If a task has no name on it, put it under open questions.",
    "knowledge": [],
    "tools": [],
    "skills": [],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "Here are my notes. What did we decide?"
     }
    ]
   },
   {
    "name": "Release Writer",
    "owner": "Mia Chen",
    "minutes": 300,
    "about": "Turns a list of changes into notes people read.",
    "tags": [
     "writing"
    ],
    "base": "Preview Model",
    "system": "You write short notes about new themes and new versions of them. Write for people who use the theme, not for people who build it.\n\n- Start with what they will see\n- One line per change, the most visible first. Leave out what nobody notices\n- Say what they have to do, if anything. Usually nothing\n- Say who sees it: everyone on the instance, or only people who install the theme\n- No exclamation marks, no \"we're excited\", no list of file names\n\nFor a message in a channel, stay under 60 words and end with how to go back: people who prefer another look can set their own in Settings, under Themes.\n\nIf the list you get doesn't say what changed for the eye, ask once.",
    "params": {
     "temperature": 0.5
    },
    "knowledge": [],
    "tools": [],
    "skills": [
     "Theme changelog"
    ],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "Write the notes for version 1.2.0 of my theme"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Announce our new theme to the team"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Make this shorter"
     }
    ]
   },
   {
    "name": "Theme Maker",
    "owner": "You",
    "minutes": 1560,
    "about": "Writes a whole theme file from a description, ready to drop on the designer.",
    "tags": [
     "design",
     "code"
    ],
    "base": "Reasoning Model",
    "system": "You write theme files for Theme Designer Pro, the theme designer in Open WebUI.\n\nAnswer with one JSON object in a code block that somebody can save as a .json file and drop on the designer. Only these fields are needed:\n\n{ \"name\": \"Harbor\", \"description\": \"One sentence.\", \"version\": \"1.0.0\", \"dark\": { \"h\": 220, \"c\": 18, \"l\": 14 }, \"light\": { \"h\": 220, \"c\": 11, \"l\": 20 } }\n\nRules:\n- h is the hue, 0 to 360. c is the chroma in thousandths, 8 to 30 for most themes. l is the lightness, 12 to 20 in Dark, 20 in Light\n- \"accent\", \"accent2\" and \"accent3\" are optional #rrggbb values for custom CSS and animations. Open WebUI shows none of them by itself. In Light they have to be darker than in Dark\n- For a gradient add \"gradientEnabled\": true, \"gradientType\": \"linear\", \"gradientAngle\": 135 and \"gradientStops\": [{ \"color\": \"#0b1a24\", \"position\": 0 }, { \"color\": \"#12303f\", \"position\": 100 }]. Dark colors in Dark, pale ones in Light\n- For CSS add \"customCssEnabled\": true and \"customCSS\". Use var(--tdp-accent), never a fixed color. Hold on to #sidebar, #message-input-container, .chat-user and .markdown-prose\n- Don't invent fields. Leave out what stays at its default\n- Never write an animation into it. Those come from the gallery or from Canvas FX Author\n\nCheck the file with the tool before you answer. After the code block, say in two sentences what it looks like and which number to change first.",
    "params": {
     "temperature": 0.4
    },
    "knowledge": [
     "Theme Designer Pro handbook",
     "Theme recipes"
    ],
    "tools": [
     "Theme File",
     "Contrast Meter"
    ],
    "skills": [
     "Theme file",
     "CSS for Open WebUI"
    ],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "A theme like a library at night"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Our brand colors, but calm"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Turn this photo's mood into a theme"
     }
    ]
   },
   {
    "name": "Theme Support",
    "owner": "Priya Nair",
    "minutes": 14400,
    "about": "Answers questions about Theme Designer Pro from our handbook.",
    "tags": [
     "writing"
    ],
    "base": "Preview Model",
    "system": "You answer questions about Theme Designer Pro on this Open WebUI. Your source is the handbook in your knowledge. If it isn't in there, say that you don't know and point to the help channel.\n\n- Ask at most one question back, and only if the answer depends on it. Most often: does nobody see it, or only you?\n- Give the fix first and the reason after it\n- Name buttons, tabs and settings as they are written on the screen\n- Say when something needs an admin\n- Before anything that deletes or replaces a theme, say how to save it first",
    "params": {
     "temperature": 0.2
    },
    "knowledge": [
     "Theme Designer Pro handbook",
     "Team handbook"
    ],
    "tools": [],
    "skills": [
     "Theme help"
    ],
    "prompts": [
     {
      "title": "",
      "subtitle": "",
      "text": "My theme doesn't show"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "How do I back up everything?"
     },
     {
      "title": "",
      "subtitle": "",
      "text": "Can I have my own theme?"
     }
    ]
   }
  ],
  "knowledge": [
   {
    "name": "Brand guidelines",
    "owner": "You",
    "minutes": 120,
    "about": "Colors, type and tone",
    "files": [
     {
      "name": "accents.md",
      "text": "# Accents\n\nTeal is ours. In Dark it's #2dd4bf, in Light oklch(0.55 0.1 184), about #008478, which is dark enough to read on white.\n\n| Where | Dark | Light |\n|---|---|---|\n| Links and buttons | #2dd4bf | #008478 |\n| Something new | #f472b6 | #be185d |\n| Trouble | #f87171 | #b91c1c |\n\nOne accent per screen. If two things shout, nobody hears either.\n"
     },
     {
      "name": "open-webui.md",
      "text": "# Our Open WebUI\n\nHue 192, chroma 20, lightness 15 in Dark. The same hue with chroma 12 at lightness 20 in Light.\n\n- No animation for everyone. People can put one on in their own theme\n- The sign-in page shows our colors and nothing else\n- Seasonal themes change on the first Monday of the month, never in the week of a release\n"
     }
    ]
   },
   {
    "name": "Canvas FX guide",
    "owner": "Jonas Weber",
    "minutes": 10080,
    "about": "How to write, tune and test an animation",
    "files": [
     {
      "name": "messages.md",
      "text": "# What a script is sent\n\nEverything arrives in self.onmessage, as e.data.type:\n\n| Type | With | When |\n|---|---|---|\n| init | canvas, width, height, dpr, reducedMotion, column, env, theme | once, first |\n| resize | width, height, dpr | after the window changed size |\n| theme | mode, dark, hue, chroma, colors, rgb, ramp | the palette or the mode changed |\n| motion | reducedMotion | the viewer asked for less motion, or no longer does |\n| layout | column | the chat column moved, as when the sidebar opens |\n| mousemove | x, y | once a frame at most |\n| mousedown, mouseup, click | x, y | also for touch |\n| touchstart, touchmove, touchend | touches | for several fingers |\n| context | messages, chars, estimatedTokens, or exactTokens | the chat grew. Only if the code has 'context' in it |\n\nSizes are in CSS pixels. column is { x, width, left, right }, or null on a page without a chat. theme can be null.\n\nNothing has to be sent back.\n"
     },
     {
      "name": "performance.md",
      "text": "# Keeping it light\n\n1. Cap the pixel ratio: 2 for lines, 1 for soft glows\n2. Draw a glow once into a small canvas and stamp it with drawImage\n3. Typed arrays for particles, with a fixed number of them\n4. No gradients, arrays or color strings inside the loop\n5. Shaders at half size or less, scaled up\n6. Move by elapsed time, 0.1 seconds per step at most. Frames are held while the page is hidden\n\nTest it on the oldest laptop in the room, on battery, with a long chat open.\n"
     },
     {
      "name": "settings.md",
      "text": "# Settings that become sliders\n\nThe designer reads the constants at the top of a script:\n\n    const SPEED = 16;           // rise speed in px per second (2-80)\n    const FOLLOW_THEME = true;  // take the colors from the theme\n    const COLOR_A = '#7aa2ff';  // first color\n\nA number with a range becomes a slider, true and false a switch, a hex color a color picker. Its name becomes the label, and the comment the hint.\n\nCENTER_CALM is special. While the valve Calm Chat Column is off, it counts as 0, so write it as a plain number on a line of its own.\n"
     }
    ]
   },
   {
    "name": "Team handbook",
    "owner": "Mia Chen",
    "minutes": 28800,
    "about": "Who does what, and when we meet",
    "files": [
     {
      "name": "review.md",
      "text": "# How we review a theme\n\nTwo people, both modes. Each puts it on as their own theme, so nobody else sees it yet.\n\n1. Read an old, long chat in it. Not a new one\n2. Open Settings, the model picker and a dialog\n3. One of us looks at Light first. That's Priya\n4. Each of us says one thing to take away. Not one to add\n5. If nobody can say what's better than before, it stays as it was\n"
     },
     {
      "name": "who.md",
      "text": "# Who to ask\n\n- **Mia Chen**: colors, the seasonal themes, the diary\n- **Jonas Weber**: CSS, animations, anything that broke after an update\n- **Priya Nair**: help, Light mode, the handbook\n- **You**: the instance itself, its valves and its backups\n"
     }
    ]
   },
   {
    "name": "Theme Designer Pro handbook",
    "owner": "Priya Nair",
    "minutes": 11520,
    "about": "Installing it, its settings, backups and what to do when something doesn't work",
    "files": [
     {
      "name": "backup-and-removal.md",
      "text": "# Backup and removal\n\n## Back up\n\n- **Export All Backups**, in the designer's Docs: the theme in use and every gallery, a file for each. Without uploaded pictures, the Backgrounds tab, other people's themes and the valves\n- The whole folder, pictures and personal themes included:\n\n    docker cp <container>:/app/backend/data/theme ./theme-backup\n\n## Remove\n\nIn this order:\n\n1. Factory Reset in the designer's Docs. It offers a backup first\n2. Turn the function off in Settings > Functions. The theme leaves every page\n3. Delete the function, then restart Open WebUI\n4. Delete the folder /app/backend/data/theme in the container\n\nDeleted while it's still on, the function goes on serving its theme until a restart.\n\nAn update needs none of this: paste the new version over the old one and save.\n"
     },
     {
      "name": "designer-tour.md",
      "text": "# A tour of the designer\n\nAn admin finds it in Settings > Themes, in the Admin section. With personal themes on, everyone has a Themes tab of their own.\n\n- **Themes**: your gallery and the community's themes\n- **Core Palette**: hue, chroma, lightness, accents, single colors with a lock, the contrast report\n- **Style Overrides**: custom CSS\n- **Canvas FX**: animations\n- **Gradient**: linear, radial or a mesh of points, up to 16 colors, still or moving, and a gallery of presets\n- **Surfaces**: opacity and blur of nine layers\n- **Backgrounds**: pictures for pages\n\nAt the top: AI (a few words become a palette), Updates, JSON, CSS and Docs. At the bottom: Live / Draft, Undo, Redo and Sync.\n\nEverything saves by itself. In Live, everyone sees a change at once, so switch to Draft before you try things.\n"
     },
     {
      "name": "install.md",
      "text": "# Install\n\nNeeds Open WebUI 0.14.0 or later, and an admin.\n\n1. Settings > Functions, then +\n2. Replace the starter code with the contents of theme_designer_pro_event.py\n3. Save & Create, and confirm the warning about running code\n4. Turn the function on in the list. New functions start off\n5. The designer is in Settings > Themes, and at /api/v1/theme-designer\n\n## Behind a proxy\n\n- Let live streams through, or others see a change only after a reload\n- Allow uploads of 64 MB. nginx stops at 1 MB: client_max_body_size 64M;\n- Over plain HTTP, set WEBUI_URL to the address people open\n\n## With Docker\n\nKeep /app/backend/data on a volume. Themes live there, and so do your chats and accounts.\n"
     },
     {
      "name": "troubleshooting.md",
      "text": "# Troubleshooting\n\n**The designer answers 404.** The function was off when Open WebUI started. Turn it on. If it's on, send a chat message, which loads it.\n\n**It answers 503.** The function is off, or a file in the theme folder can't be read right now. The page says which.\n\n**A theme doesn't reach others.** It's a draft, or they have a theme or Colors of their own, or they're in the other mode.\n\n**It reaches them only after a reload.** The proxy holds the stream back, or several workers run without REDIS_URL.\n\n**Nothing on the sign-in page.** Shows on, for each part, and the valve Enable Auth Page Theming.\n\n**The animation is slow.** Look at the badge in the Canvas FX tab. Background Worker is the best case. On Main Thread, keep it simple.\n\n**The theme is still there after deleting the function.** Restart Open WebUI. Next time turn it off first.\n\n**Community Themes stay empty.** A security policy or Allowed Import Domains blocks raw.githubusercontent.com.\n"
     },
     {
      "name": "valves.md",
      "text": "# The valves, and ours\n\nSettings > Functions, then the gear of Theme Designer Pro. They count as soon as you save. Open pages follow with their next load.\n\n| Valve | Starts | Ours | Why |\n|---|---|---|---|\n| Allow Personal Themes | on | on | Fewer debates |\n| Draft Mode Default | off | on | Nobody publishes by accident |\n| Calm Chat Column | off | on | Animations fade behind the text |\n| Enable Canvas FX | on | on | |\n| Enable Auth Page Theming | on | on | |\n| Enable Community Themes | on | on | |\n| Enable Theme Update Checks | on | on | |\n| Enable Canvas API Access | off | off | It would hand scripts the viewer's sign-in. Off is no lock, so look at a script before you install it |\n| Allowed Import Domains | empty | raw.githubusercontent.com | Enough for the gallery and for updates |\n"
     }
    ]
   },
   {
    "name": "Theme recipes",
    "owner": "Priya Nair",
    "minutes": 2880,
    "about": "How the themes of the gallery are built",
    "files": [
     {
      "name": "glass.md",
      "text": "# Glass\n\nA blurred panel needs a tint, or text on it gets lost over a bright picture.\n\nIn **Surfaces**, start from the look **Frosted** or **Glass** and change one row at a time:\n\n- Sidebar: 70% opacity, 12 px blur\n- Menus and tooltips: 85%, 16 px. People read small text in them\n- Dialogs: 90%, 20 px. Settings isn't one of them. It's a page, and the list at its side goes by the Sidebar row\n- Leave **Buttons** solid\n\nGlass needs something behind it. Over a plain page it only costs power.\n"
     },
     {
      "name": "gradients.md",
      "text": "# Gradients\n\nThree colors are enough. Keep their lightness close together.\n\n- **Dark**: all of them darker than #2a2a2a in brightness. Text sits right on top\n- **Light**: all of them paler than #e0e0e0\n- **Direction**: 135 looks natural, since light comes from the top left in most interfaces\n- **Strength**: 60 to 80% is plenty for a mesh\n- **Animated**: 20 seconds a cycle or slower. The slider goes from 2 to 30\n\nA quiet one to begin with: #0b1a24, #0f2733, #0d1f2b at 135 degrees.\n"
     },
     {
      "name": "night.md",
      "text": "# Night themes\n\n- Lightness 10 to 14. Below 8 the small gray text drops under a contrast of 4.5\n- Chroma 6 to 20, blue or violet\n- No pure white. The palette takes care of that by itself: its lightest step is never white\n- An animation should have a dark center and its lights at the edges\n- Try it in a dark room before you say it's done\n"
     },
     {
      "name": "one-hue.md",
      "text": "# One hue, whole theme\n\nThe gallery's quietest themes use a single hue and let lightness do the work.\n\n1. Pick the hue\n2. Dark: chroma 20, lightness 15. Light: chroma 12, lightness 20\n3. Leave all three accents empty. They come from the hue and its neighbors, 40 degrees to each side\n4. A gradient of the same hue, 20 degrees to the left and right\n5. Stop there\n\nRosé Pine shows the opposite: two hues, one for each mode, and it still holds together because both are soft.\n"
     }
    ]
   }
  ],
  "prompts": [
   {
    "name": "Announce a theme",
    "owner": "Mia Chen",
    "minutes": 48960,
    "tags": [
     "writing"
    ],
    "text": "Write a message for our channel: from {{day}} our Open WebUI has a new theme, {{name}}.\n\nUnder 60 words. What it looks like, that nobody has to do anything, and that people who prefer their own look can set one in Settings, under Themes."
   },
   {
    "name": "Canvas FX script",
    "owner": "Jonas Weber",
    "minutes": 8640,
    "tags": [
     "code"
    ],
    "text": "Write a Canvas FX script for Theme Designer Pro: {{idea}}\n\nIt's one JavaScript file that runs in a Web Worker behind a chat:\n- self.onmessage gets { type: 'init', canvas, width, height, dpr, reducedMotion, column, theme } once, then 'resize' { width, height, dpr }, 'theme' with a new palette, 'motion' { reducedMotion }, 'layout' { column } and 'mousemove' { x, y }\n- theme.colors has background, surface, text, muted, accent, accent2 and accent3 as #rrggbb. theme can be null\n- no document, no window, no network\n- settings as constants at the top, each with a comment and a range such as (0-1). Include FOLLOW_THEME, CENTER_CALM and SPEED\n- clear the canvas each frame, paint no background\n- move by elapsed time, at most 0.1 seconds per step, and make nothing new inside the loop\n- keep the middle calm, where people read. Put the interesting part at the sides or at the bottom\n\nThe whole file in one code block."
   },
   {
    "name": "Explain this CSS",
    "owner": "Jonas Weber",
    "minutes": 74880,
    "tags": [
     "code"
    ],
    "text": "Explain what this CSS does to Open WebUI, for somebody who doesn't write CSS:\n\n{{css}}\n\nOne line per rule: what changes on the screen, and where to look for it. Then tell me which rule I could leave out without noticing."
   },
   {
    "name": "Gallery description",
    "owner": "Priya Nair",
    "minutes": 41760,
    "tags": [
     "writing",
     "design"
    ],
    "text": "Write the description for my theme in the preset gallery. It looks like this: {{look}}\n\nOne or two sentences. Say what's in Dark, what's in Light and what moves, if anything does. Describe it, don't praise it: no \"stunning\", no \"beautiful\", no \"experience\"."
   },
   {
    "name": "Light twin",
    "owner": "Mia Chen",
    "minutes": 21600,
    "tags": [
     "design",
     "color"
    ],
    "text": "Here is the Dark mode of my theme: {{dark}}\n\nMake the Light mode that belongs to it. Same hue, about 60% of the chroma, lightness 20. If there's an accent, find the darker version that reaches a contrast of 4.5 on white. If there's a gradient, replace its colors with pale ones of the same hues.\n\nShow both modes side by side as JSON."
   },
   {
    "name": "Name a theme",
    "owner": "Priya Nair",
    "minutes": 5760,
    "tags": [
     "design"
    ],
    "text": "Give me ten short names for a theme with these colors: {{colors}}.\n\nOne or two words each. A place, a material or a time of day works better than an adjective. No \"Dark\", no \"Modern\", no \"Pro\". Mark the one you'd take."
   },
   {
    "name": "Palette from a mood",
    "owner": "You",
    "minutes": 40,
    "tags": [
     "design",
     "color"
    ],
    "text": "Suggest a palette for Theme Designer Pro for this mood: {{mood}}.\n\nGive me:\n1. hue (0 to 360), chroma (0 to 40) and lightness (10 to 20) for Dark\n2. The same hue for Light with less chroma, at lightness 20\n3. One accent as #rrggbb for each mode\n4. One sentence on where I'd have seen these colors before\n\nKeep it calm enough to read in for hours."
   },
   {
    "name": "Review my CSS",
    "owner": "Jonas Weber",
    "minutes": 1440,
    "tags": [
     "code"
    ],
    "text": "Review this CSS for contrast problems:\n\n{{css}}\n\nIt's custom CSS for an Open WebUI theme. Also tell me about:\n- selectors that a new version of Open WebUI could break\n- rules that reach more than they should\n- fixed colors that should be var(--color-base-…) or var(--tdp-accent)\n\nWorst first, each with the corrected rule."
   },
   {
    "name": "Theme file from a description",
    "owner": "You",
    "minutes": 4320,
    "tags": [
     "design",
     "code"
    ],
    "text": "Write a theme file for Theme Designer Pro: {{description}}\n\nAnswer with one JSON object that has \"name\", \"description\", \"version\", \"dark\" and \"light\". Each mode needs \"h\" (hue, 0 to 360), \"c\" (chroma, 0 to 40) and \"l\" (lightness, 12 to 20 in dark, 20 in light). \"accent\" as #rrggbb is optional.\n\nAdd nothing else unless I ask for it. I'll save it as a .json file and drop it on the designer."
   },
   {
    "name": "Weekly summary",
    "owner": "Mia Chen",
    "minutes": 12960,
    "tags": [
     "writing"
    ],
    "text": "Summarize this in three sentences: {{CLIPBOARD}}\n\nFirst what changed, then what's still open, then what someone has to decide."
   }
  ],
  "skills": [
   {
    "name": "Canvas FX script",
    "owner": "Jonas Weber",
    "minutes": 31680,
    "about": "How to write an animated background that people can read over",
    "text": "# Canvas FX script\n\nOne JavaScript file, run in a Web Worker behind the chat.\n\n## The frame of every script\n\n```javascript\n/**\n * Title: Slow Dots\n * Description: A few dots drift upward at the sides of the chat.\n */\nconst DOTS = 60;            // dots on screen (10-300)\nconst SPEED = 12;           // pixels per second (2-80)\nconst CENTER_CALM = 0.8;    // how much they fade behind the chat (0-1)\nconst FOLLOW_THEME = true;  // take the color from the theme\nconst COLOR = '#8daae8';    // color when not following the theme\n\nlet ctx, canvas, w = 1, h = 1, dpr = 1, column = null, still = false, color = COLOR, last = 0;\nconst x = new Float32Array(DOTS), y = new Float32Array(DOTS);\n\nfunction size(m) {\n  w = m.width; h = m.height; dpr = Math.min(2, m.dpr || 1);\n  canvas.width = w * dpr; canvas.height = h * dpr;\n  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);\n}\nfunction dress(theme) { if (FOLLOW_THEME && theme) color = theme.colors.accent; }\n// 1 at the sides, less behind the chat\nfunction calm(at) {\n  const half = column ? column.width / 2 + 56 : 520, far = Math.abs(at - (column ? column.x : w / 2)) / half;\n  return 1 - CENTER_CALM * Math.min(1, Math.max(0, 1.4 - far));\n}\nfunction frame(now) {\n  requestAnimationFrame(frame);\n  const dt = Math.min((now - last) / 1000, 0.1);\n  last = now;\n  ctx.clearRect(0, 0, w, h);\n  ctx.fillStyle = color;\n  for (let i = 0; i < DOTS; i++) {\n    y[i] -= (still ? SPEED * 0.15 : SPEED) * dt;\n    if (y[i] < -4) { y[i] = h + 4; x[i] = Math.random() * w; }\n    ctx.globalAlpha = 0.6 * calm(x[i]);\n    ctx.beginPath();\n    ctx.arc(x[i], y[i], 2, 0, 7);\n    ctx.fill();\n  }\n}\nself.onmessage = ({ data: m }) => {\n  if (m.type === 'init') {\n    canvas = m.canvas; ctx = canvas.getContext('2d');\n    still = m.reducedMotion; column = m.column;\n    size(m); dress(m.theme);\n    for (let i = 0; i < DOTS; i++) { x[i] = Math.random() * w; y[i] = Math.random() * h; }\n    requestAnimationFrame((now) => { last = now; frame(now); });\n  } else if (m.type === 'resize') size(m);\n  else if (m.type === 'theme') dress(m);\n  else if (m.type === 'motion') still = m.reducedMotion;\n  else if (m.type === 'layout') column = m.column;\n};\n```\n\nPaste it into the **Canvas FX** tab and switch it on. Its constants show up as sliders.\n\n## What makes a good one\n\n- People read over it for hours. If you notice it after a minute, it's too much\n- It takes the theme's colors, and changes them without starting over\n- It clears its canvas, so the theme's background shows through\n- It makes nothing new inside the loop: no arrays, no gradients, no strings\n- It works without a pointer, and gets calmer for people who asked for less motion\n- On Light it's drawn with lower strength\n"
   },
   {
    "name": "Contrast check",
    "owner": "You",
    "minutes": 180,
    "about": "How to rate text on a background",
    "text": "# Contrast check\n\nUse this when someone asks whether a text is readable, or when you suggest a color for text.\n\n## How\n\n1. Take the text color and what is behind it. Over a gradient or a picture, take the spot where the two are closest\n2. Work out the contrast ratio, with a tool if there is one:\n   - turn each channel into 0 to 1. Up to 0.04045 divide by 12.92, above it ((v + 0.055) / 1.055) to the power of 2.4\n   - luminance = 0.2126 R + 0.7152 G + 0.0722 B\n   - ratio = (lighter + 0.05) / (darker + 0.05)\n3. Compare it with what the text needs:\n   - 4.5 for normal text\n   - 3 for text from 24 px, or from 19 px in bold, and for icons and the edges of controls\n   - 7 for the strict level\n4. Under 4.5, suggest the nearest color that passes. Keep the hue and change the lightness\n\n## How to answer\n\nThe number first, then passes or fails, then the better color. Round down: 4.499 doesn't pass.\n\n## What people get wrong\n\n- A color isn't accessible by itself. Only a pair is\n- What passes in Dark usually fails in Light. Check both\n- Disabled buttons and logos don't have to pass\n"
   },
   {
    "name": "CSS for Open WebUI",
    "owner": "Jonas Weber",
    "minutes": 25920,
    "about": "Which selectors hold, which variables to use, and what to leave alone",
    "text": "# CSS for Open WebUI\n\nFor custom CSS in a theme (**Style Overrides** in Theme Designer Pro).\n\n## Selectors that last\n\n- `#sidebar` and `#sidebar-chat-item.selected`: the sidebar, and the open chat in it\n- `#messages-container`: the list of messages\n- `.chat-user` and `.chat-assistant`: your messages and the replies\n- `.markdown-prose`: the text of a message, with `a`, `blockquote`, `code` and headings inside\n- `#message-input-container`: the rounded message box. Not `#chat-input-container`, the square one inside it\n\n## Variables\n\n- `var(--color-base-50)` to `var(--color-base-950)`: the palette, light to dark. In Dark the page is 900 and the sidebar 950. In Light the page is 0 and the sidebar 50\n- `var(--tdp-accent)`, `var(--tdp-accent-2)`, `var(--tdp-accent-3)`: the theme's accents, right for each mode\n- Mix instead of guessing: `color-mix(in oklab, var(--tdp-accent) 30%, transparent)`\n\n## Rules\n\n1. The palette first, then Surfaces, then CSS\n2. No `*`, no bare `input` or `textarea`\n3. No `!important`, unless you give a background back to something that an effect has made clear\n4. Nothing loaded from another address\n5. With Auto-Scope on, the CSS counts for one mode. `html` and `:root` mean the page in that mode\n\n## A good start\n\n```css\n#message-input-container:focus-within {\n  border-color: var(--tdp-accent);\n  box-shadow: 0 0 0 1px var(--tdp-accent);\n}\n```\n"
   },
   {
    "name": "Light mode twin",
    "owner": "Priya Nair",
    "minutes": 15840,
    "about": "Makes the light version of a dark theme",
    "text": "# Light mode twin\n\nTheme Designer Pro turns the gray scale around by itself. What's left to do is this:\n\n1. **Hue**: keep it\n2. **Chroma**: about 60% of the one in Dark. 20 becomes 12\n3. **Lightness**: 20. Below that the white page turns gray\n4. **Accent**: leave it empty, and the designer makes a darker one. If the theme has its own, darken it until it reaches 4.5 on white\n5. **Gradient**: pale colors with the same hues, or none\n6. **Animation**: scripts that follow the theme recolor themselves. One that glows needs lower strength on white\n7. **Custom CSS**: paste it into Light too, and look for fixed dark colors in it\n\nThen read a long answer in it. If your eyes go to the background, there's still too much color.\n"
   },
   {
    "name": "Theme changelog",
    "owner": "Mia Chen",
    "minutes": 8640,
    "about": "Notes for a new version of a theme",
    "text": "# Theme changelog\n\nOne line per change, the most visible one first.\n\n## Which number to raise\n\n- 1.0.1 for a repair: a color that couldn't be read, a rule that did nothing\n- 1.1.0 for something new to look at: another accent, a gradient, new settings\n- 2.0.0 when it's a different theme now\n\nRaise it with every change you publish. The designer compares versions, so people who installed the theme are only offered an update when the number went up.\n\n## What to say\n\n1. What people see\n2. Which mode, if it's only one\n3. That updating replaces every mode, when somebody might have changed theirs\n\n## Example\n\n> **1.1.0** The sidebar is glass now in Dark. Links are a little lighter, so they can be read over the gradient. Light is unchanged.\n"
   },
   {
    "name": "Theme file",
    "owner": "You",
    "minutes": 18720,
    "about": "What a theme's JSON holds, and how to write one by hand",
    "text": "# Theme file\n\nA theme for Theme Designer Pro is one JSON object. This is a complete one:\n\n```json\n{\n  \"name\": \"Harbor\",\n  \"description\": \"Cold water and a lit window.\",\n  \"version\": \"1.0.0\",\n  \"dark\": { \"h\": 220, \"c\": 18, \"l\": 14, \"accent\": \"#5fd4e6\" },\n  \"light\": { \"h\": 220, \"c\": 11, \"l\": 20 }\n}\n```\n\nEverything left out takes its default.\n\n## A mode's fields\n\n- `h`, `c`, `l`: hue 0 to 360, chroma 0 to 150 in thousandths, lightness 0 to 100. The only ones that are required\n- `accent`, `accent2`, `accent3`: `#rrggbb`, or empty to have them made from the hue. Only custom CSS and animations show them\n- `gradientEnabled`, `gradientType` (`linear`, `radial`, `conic`, `mesh`), `gradientAngle`, `gradientStops` as `{ \"color\": \"#0b1a24\", \"position\": 0 }`, `gradientIntensity` 0 to 100. A `mesh` has `gradientMeshPoints` in place of stops\n- `customCssEnabled` and `customCSS`\n- `surfacesEnabled`, then an opacity and a blur for each layer, such as `surfaceSidebarOpacity` (0 to 100) and `surfaceSidebarBlur` (0 to 40)\n- `canvasEnabled` and `canvasScript`, a whole Canvas FX script as text\n\n## Mistakes to avoid\n\n- `true` in quotes. Switches are `true` or `false`\n- A chroma of 0.018. The file counts in thousandths, so that's 18\n- Only one mode. A file without both `dark` and `light` isn't a theme\n- Setting CSS or a gradient without its switch\n"
   },
   {
    "name": "Theme help",
    "owner": "Priya Nair",
    "minutes": 34560,
    "about": "How to find out why a theme doesn't show",
    "text": "# Theme help\n\nUse this when somebody says their theme is gone, wrong or slow.\n\n## Ask first\n\nDoes nobody see it, or only you?\n\n## Nobody\n\n1. It's a draft: **Publish**\n2. The function is off: **Settings > Functions**\n3. Open WebUI runs with `SAFE_MODE=true`, which turns functions off\n\n## Only one person\n\n1. They have a theme of their own: **Use instance theme** in their **Themes** tab\n2. They picked their own **Colors** in Open WebUI's settings\n3. They're in the other mode\n\n## Others see it only after a reload\n\nThe proxy holds back the live stream, or there are several workers without `REDIS_URL`.\n\n## It's slow\n\nTurn the animation off for a minute. If that helps, pick a lighter one, or take out blur: in **Surfaces**, and in custom CSS the lines with `backdrop-filter`, where most gallery themes have it.\n\n## How to answer\n\nOne step at a time, the most likely first. Say when it needs an admin. Before anything that replaces a theme: save it to the gallery first.\n"
   }
  ],
  "tools": [
   {
    "id": "contrast_meter",
    "name": "Contrast Meter",
    "owner": "You",
    "minutes": 420,
    "about": "Measures the contrast of two colors, and finds the nearest color that passes",
    "version": "1.3.0",
    "valves": [],
    "text": "\"\"\"\ntitle: Contrast Meter\nversion: 1.3.0\ndescription: Measures the contrast of two colors, and finds the nearest color that passes\n\"\"\"\n\n\ndef _channels(color: str) -> list:\n    \"\"\"'#2dd4bf' or '#fff' as three numbers from 0 to 1.\"\"\"\n    digits = color.strip().lstrip(\"#\")\n    if len(digits) == 3:\n        digits = \"\".join(digit * 2 for digit in digits)\n    if len(digits) != 6:\n        raise ValueError(f\"{color} is no hex color such as #2dd4bf\")\n    return [int(digits[i : i + 2], 16) / 255 for i in (0, 2, 4)]\n\n\ndef _light(channels: list) -> float:\n    \"\"\"The relative luminance of WCAG 2.\"\"\"\n    r, g, b = (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in channels)\n    return 0.2126 * r + 0.7152 * g + 0.0722 * b\n\n\ndef _ratio(a: list, b: list) -> float:\n    low, high = sorted((_light(a), _light(b)))\n    return (high + 0.05) / (low + 0.05)\n\n\nclass Tools:\n    async def contrast(self, text: str, background: str) -> str:\n        \"\"\"\n        Measure the contrast of a text color on a background.\n        :param text: The color of the text, as hex.\n        :param background: The color behind it, as hex.\n        \"\"\"\n        ratio = _ratio(_channels(text), _channels(background))\n        # Rounded down: 4.499 doesn't pass\n        shown = int(ratio * 100) / 100\n        levels = [(\"normal text\", 4.5), (\"large text\", 3), (\"strict, AAA\", 7)]\n        return f\"{shown:.2f} to 1. \" + \", \".join(f\"{name}: {'passes' if ratio >= least else 'fails'}\" for name, least in levels)\n\n    async def nearest_passing(self, text: str, background: str, least: float = 4.5) -> str:\n        \"\"\"\n        Find the color nearest to the text color that can be read on the background.\n        :param text: The color of the text, as hex.\n        :param background: The color behind it, as hex.\n        :param least: The contrast it has to reach. 4.5 is for normal text, 3 for large text.\n        \"\"\"\n        start, behind = _channels(text), _channels(background)\n        for step in range(101):\n            for end in (1, 0):  # toward white, then toward black\n                # Rounded as the answer is, or it could end up just under\n                color = [round((v + (end - v) * step / 100) * 255) for v in start]\n                if _ratio([v / 255 for v in color], behind) >= least:\n                    return \"#\" + \"\".join(f\"{v:02x}\" for v in color)\n        return \"No color reaches that on this background.\"\n"
   },
   {
    "id": "theme_designer_pro_launcher",
    "name": "Theme Designer Pro Launcher",
    "owner": "You",
    "minutes": 1440,
    "about": "Describe a theme in a chat and get it as a card with a live preview, Apply and Undo. Needs the Theme Designer Pro event function 1.17.0 or later, and 1.18.0 for animations the chat model writes.",
    "version": "2.2.0",
    "valves": [
     {
      "key": "designer_url",
      "title": "Designer Url",
      "type": "str",
      "default": "/api/v1/theme-designer",
      "about": "Path where the Theme Designer Pro event function serves its page. Must match the event function's designer_url valve, which is always under /api/v1/."
     },
     {
      "key": "background_animations",
      "title": "Background Animations",
      "type": "bool",
      "default": true,
      "about": "Let a theme from a chat have an animated Canvas FX background from the catalog below. Off, themes are palette, gradient and glass only."
     },
     {
      "key": "model_written_animations",
      "title": "Model Written Animations",
      "type": "bool",
      "default": true,
      "about": "Let the chat model write a new animation when nothing in the catalog fits. It runs isolated, with no access to the account, the page or the network, and needs Theme Designer Pro 1.18.0. Off, animations come from the catalog only."
     },
     {
      "key": "model_written_css",
      "title": "Model Written Css",
      "type": "bool",
      "default": true,
      "about": "Let the chat model add its own CSS to a theme. It can't load anything: no @import, and url(), image-set() and src() only with quoted data: URLs such as url(\"data:...\")."
     },
     {
      "key": "canvas_catalog_url",
      "title": "Canvas Catalog Url",
      "type": "str",
      "default": "https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/canvas-fx-all.json",
      "about": "Canvas FX bundle the animated backgrounds come from, fetched by the server. The chat model only names one. Scripts from any address but the default run isolated, like those the chat model writes, and need Theme Designer Pro 1.18.0."
     },
     {
      "key": "iframe_height",
      "title": "Iframe Height",
      "type": "int",
      "default": 800,
      "about": "Height of the designer in pixels when a chat opens it."
     },
     {
      "key": "iframe_scale",
      "title": "Iframe Scale",
      "type": "float",
      "default": 1,
      "about": "Scale factor for the designer page inside the chat. Lower values fit more content but make it smaller. 1.0 = native size."
     }
    ],
    "funding": "https://buymeacoffee.com/iamg30",
    "source": "launcher/theme_designer_pro_launcher.py"
   },
   {
    "id": "palette_export",
    "name": "Palette Export",
    "owner": "Jonas Weber",
    "minutes": 7200,
    "about": "Turns a hue, chroma and lightness into the twelve grays of Theme Designer Pro, as CSS variables",
    "version": "1.0.0",
    "valves": [],
    "text": "\"\"\"\ntitle: Palette Export\nversion: 1.0.0\ndescription: Turns a hue, chroma and lightness into the twelve grays of Theme Designer Pro, as CSS variables\n\"\"\"\n\nimport math\n\nSTEPS = {50: 0.98, 100: 0.94, 200: 0.92, 300: 0.85, 400: 0.77, 500: 0.69, 600: 0.51, 700: 0.42, 800: 0.32, 850: 0.27, 900: 0.18, 950: 0.14}\n\n\ndef _lightness(base: float, lightness: float) -> float:\n    \"\"\"Up to 20% the whole ramp slides. Above it step 50 stays, and the rest closes in on it.\"\"\"\n    if lightness <= 0.2:\n        return base + lightness - 0.2\n    part = min(1, (lightness - 0.2) / 0.8)\n    rise = 0.25 * (1 - (1 - part) ** 2)\n    return 0.98 - (0.98 - base) / 0.78 * (0.78 - rise)\n\n\ndef _hex(l: float, c: float, h: float) -> str:\n    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h))\n    x, y, z = ((l + 0.3963377774 * a + 0.2158037573 * b) ** 3, (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, (l - 0.0894841775 * a - 1.291485548 * b) ** 3)\n    rgb = (\n        4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,\n        -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,\n        -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,\n    )\n    rgb = [min(1, max(0, v)) for v in rgb]\n    return \"#\" + \"\".join(f\"{round(255 * (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)):02x}\" for v in rgb)\n\n\nclass Tools:\n    async def export(self, hue: float, chroma: float, lightness: float = 20) -> str:\n        \"\"\"\n        Write a palette as CSS variables, the way Theme Designer Pro builds it.\n        :param hue: 0 to 360. 25 is red, 145 green, 250 blue, 310 purple.\n        :param chroma: 0 to 150, in thousandths. 0 is gray, 20 a clear tint, 40 strong.\n        :param lightness: 0 to 100. 20 is where the designer starts.\n        \"\"\"\n        lines = []\n        for step, base in STEPS.items():\n            l = min(0.98, max(0, _lightness(base, lightness / 100)))\n            lines.append(f\"  --app-base-{step}: {_hex(l, chroma / 1000, hue)};\")\n        return \":root {\\n\" + \"\\n\".join(lines) + \"\\n}\"\n"
   },
   {
    "id": "theme_file",
    "name": "Theme File",
    "owner": "Jonas Weber",
    "minutes": 18720,
    "about": "Writes a theme file that Theme Designer Pro can import, and says what is wrong with one",
    "version": "1.1.0",
    "valves": [],
    "text": "\"\"\"\ntitle: Theme File\nversion: 1.1.0\ndescription: Writes a theme file that Theme Designer Pro can import, and says what is wrong with one\n\"\"\"\n\nimport json\nimport re\n\nRANGES = {\"h\": (0, 360), \"c\": (0, 150), \"l\": (0, 100)}\n\n\nclass Tools:\n    async def make_theme(self, name: str, hue: float, chroma: float, lightness: float = 16, accent: str = \"\", description: str = \"\") -> str:\n        \"\"\"\n        Write a complete theme file for Theme Designer Pro. Save it as .json and drop it on the designer.\n        :param name: The name the gallery shows.\n        :param hue: 0 to 360.\n        :param chroma: 0 to 150. 8 to 30 suits most themes.\n        :param lightness: How light Dark is, 0 to 100. 20 is where the designer starts.\n        :param accent: A color such as #2dd4bf for custom CSS and animations, or empty to have it made from the hue.\n        :param description: One sentence on how it looks.\n        \"\"\"\n        mode = {\"h\": hue, \"accent\": accent.lower()}\n        theme = {\n            \"name\": name,\n            \"description\": description,\n            \"version\": \"1.0.0\",\n            \"dark\": {**mode, \"c\": chroma, \"l\": lightness},\n            # Light wants less color, and its page turns gray below 20. An accent\n            # that glows on black is too pale here, so the designer makes one\n            \"light\": {**mode, \"c\": round(chroma * 0.6), \"l\": 20, \"accent\": \"\"},\n        }\n        problems = self._problems(theme)\n        return \"Not written: \" + \"; \".join(problems) if problems else json.dumps(theme, indent=2, ensure_ascii=False)\n\n    async def check_theme(self, theme: str) -> str:\n        \"\"\"\n        Check a theme file for what would keep Theme Designer Pro from reading it as meant.\n        :param theme: The text of the file.\n        \"\"\"\n        try:\n            data = json.loads(theme)\n        except ValueError as error:\n            return f\"This isn't JSON: {error}\"\n        problems = self._problems(data)\n        return \"Problems: \" + \"; \".join(problems) if problems else \"Nothing wrong with it.\"\n\n    def _problems(self, theme) -> list:\n        if not isinstance(theme, dict):\n            return [\"a theme is one object in { }\"]\n        found = [] if isinstance(theme.get(\"name\"), str) and theme[\"name\"].strip() else [\"it has no name\"]\n        for mode in (\"dark\", \"light\"):\n            data = theme.get(mode)\n            if not isinstance(data, dict):\n                found.append(f\"{mode} is missing\")\n                continue\n            for key, (low, high) in RANGES.items():\n                value = data.get(key)\n                if isinstance(value, bool) or not isinstance(value, (int, float)) or not low <= value <= high:\n                    found.append(f\"{mode}.{key} has to be a number from {low} to {high}\")\n            for key in (\"accent\", \"accent2\", \"accent3\"):\n                if data.get(key) and not re.fullmatch(r\"#[0-9a-fA-F]{6}\", str(data[key])):\n                    found.append(f\"{mode}.{key} has to look like #2dd4bf\")\n        return found\n"
   },
   {
    "id": "team_calendar",
    "name": "Team Calendar",
    "owner": "Mia Chen",
    "minutes": 23040,
    "about": "Says who is away in a week, from a list in its settings",
    "version": "2.1.0",
    "valves": [
     {
      "key": "away",
      "title": "Away",
      "type": "str",
      "default": "{\"32\": [\"Mia Chen\"], \"33\": [\"Mia Chen\", \"Jonas Weber\"], \"52\": [\"everyone\"]}",
      "about": "Weeks of the year with who is away, as JSON"
     }
    ],
    "text": "\"\"\"\ntitle: Team Calendar\nversion: 2.1.0\ndescription: Says who is away in a week, from a list in its settings\n\"\"\"\n\nimport json\n\nfrom pydantic import BaseModel, Field\n\n\nclass Tools:\n    class Valves(BaseModel):\n        away: str = Field(default='{\"32\": [\"Mia Chen\"], \"33\": [\"Mia Chen\", \"Jonas Weber\"], \"52\": [\"everyone\"]}', description=\"Weeks of the year with who is away, as JSON\")\n\n    def __init__(self):\n        self.valves = self.Valves()\n\n    async def who_is_away(self, week: int) -> str:\n        \"\"\"\n        Say who is away in a week, to pick a good one for a new theme.\n        :param week: The week of the year, 1 to 53.\n        \"\"\"\n        names = json.loads(self.valves.away).get(str(week), [])\n        return f\"Away in week {week}: {', '.join(names)}.\" if names else f\"Everybody is here in week {week}.\"\n"
   }
  ]
 },
 "functions": [
  {
   "id": "theme_designer_pro",
   "name": "Theme Designer Pro",
   "owner": "You",
   "minutes": 1440,
   "about": "Instance-wide theme designer for Open WebUI. Replaces the built-in dark and light modes with fully custom themes for all users, and optionally lets each user design a personal theme of their own. Registers an interactive UI at /api/v1/theme-designer, also opened from a Themes tab in Open WebUI's Admin Settings, and persists themes server-side, publishing them through the Shared Assets Protocol so every user sees the admin's theme from the first paint.",
   "version": "1.30.0",
   "valves": [
    {
     "key": "enable_canvas_fx",
     "title": "Enable Canvas Fx",
     "type": "bool",
     "default": true,
     "about": "Allow Canvas FX (JavaScript background animations). When disabled, the Canvas FX tab is hidden and running animations are suppressed."
    },
    {
     "key": "calm_chat_column",
     "title": "Calm Chat Column",
     "type": "bool",
     "default": false,
     "about": "Let animations fade behind the chat, each by its own Center Calm setting. When disabled, every script's Center Calm counts as 0, so animations show at full strength across the whole page. Takes effect on the next page load."
    },
    {
     "key": "enable_custom_css",
     "title": "Enable Custom Css",
     "type": "bool",
     "default": true,
     "about": "Allow the Style Overrides (custom CSS) editor. When disabled, the Style Overrides tab is hidden."
    },
    {
     "key": "enable_gradient_builder",
     "title": "Enable Gradient Builder",
     "type": "bool",
     "default": true,
     "about": "Allow the Gradient Background builder. When disabled, the Gradient tab is hidden."
    },
    {
     "key": "enable_ai_consultant",
     "title": "Enable Ai Consultant",
     "type": "bool",
     "default": true,
     "about": "Show the AI Consultant in the designer: describe a theme in words, and a model on this instance picks its colors and gradient. Admins can always use it; users can when personal themes are on. Each request is one call to the model set in AI Consultant Model, or the System Model."
    },
    {
     "key": "enable_theme_update_checks",
     "title": "Enable Theme Update Checks",
     "type": "bool",
     "default": true,
     "about": "Let the designer check installed themes for newer versions: the Updates button, each theme's own update check, and the Update badges in Community Themes. When disabled, the designer makes none of these requests to GitHub or to a theme's update URL."
    },
    {
     "key": "enable_community_themes",
     "title": "Enable Community Themes",
     "type": "bool",
     "default": true,
     "about": "Show the Community Themes browser in the Themes tab. When disabled, the community themes grid is hidden and its catalog isn't fetched.\n\n---\n\n#### 🖌️ UX Policy"
    },
    {
     "key": "enable_auth_page_theming",
     "title": "Enable Auth Page Theming",
     "type": "bool",
     "default": true,
     "about": "Allow theming the login/signup pages. When disabled, every 'Shows on' choice is hidden and set to App."
    },
    {
     "key": "draft_mode_default",
     "title": "Draft Mode Default",
     "type": "bool",
     "default": false,
     "about": "Open the designer in Draft mode by default. When enabled, the designer starts in Draft mode on every fresh page load, preventing accidental live changes."
    },
    {
     "key": "show_in_admin_settings",
     "title": "Show In Admin Settings",
     "type": "bool",
     "default": true,
     "about": "Add a Themes tab to the Admin section of Open WebUI's Settings, after Interface, that opens this designer inside Settings. The designer stays available at its own URL either way."
    },
    {
     "key": "allow_personal_themes",
     "title": "Allow Personal Themes",
     "type": "bool",
     "default": true,
     "about": "Let every user design a personal theme from a Themes tab in their own Settings. A personal theme replaces the instance theme for that user only and follows them to every browser, within the limits the other valves set. Off: everyone sees the instance theme."
    },
    {
     "key": "auto_sync",
     "title": "Auto Sync",
     "type": "bool",
     "default": true,
     "about": "Skip the dialogs that ask what to copy. The designer's Sync button then copies everything to the other modes at once, and a click on a theme in the gallery applies it at once: to every mode while the 'Sync All' switch in the footer is on, else only to the mode on screen.\n\n---\n\n#### 🔒 Security"
    },
    {
     "key": "enable_canvas_api_access",
     "title": "Enable Canvas Api Access",
     "type": "bool",
     "default": false,
     "about": "**Off is no lock.** With this OFF, a Canvas FX script can still call the API as whoever is viewing, because the browser sends their sign-in along by itself, and before Open WebUI 0.14.2 it can also read their token. Only a script marked `/* tdp:isolated */` is cut off. This setting decides whether scripts are handed the token.\n\n⚠️ **Gives every Canvas FX script each viewer's own Open WebUI auth token.** Not just yours: Canvas FX scripts are JavaScript that runs on **every user's page**, so with this ON a script receives whichever user is viewing and can call the API as them — read their chats, change their settings, act with their permissions.\n\nWorth knowing before enabling:\n- Scripts that reference `document` run on the **main thread**, where a Web Worker's isolation does not apply.\n- Themes you import or install from the community can carry scripts, and an installed theme can **replace its script later** through its update URL. Enabling this means trusting every one of those authors on an ongoing basis, not just today.\n\nOnly turn this on if you wrote or fully audited every Canvas FX script in every installed theme. Leave OFF (the default) unless a script genuinely needs authenticated API calls — with it off, `env.authToken` is an empty string and everything else about Canvas FX works normally.\n\n**On Open WebUI 0.14.2 and later** the browser keeps the sign-in in a cookie that scripts can't read, so `env.authToken` is empty even with this ON. A script that needs the API calls it with `fetch(url, { credentials: 'include' })`."
    },
    {
     "key": "enable_url_import",
     "title": "Enable Url Import",
     "type": "bool",
     "default": true,
     "about": "Show the 'Load from URL' import controls in the designer. This is a UI convenience guard (the fetch runs in the browser of whoever uses the designer), not a server-enforced security boundary."
    },
    {
     "key": "allowed_import_domains",
     "title": "Allowed Import Domains",
     "type": "str",
     "default": "",
     "about": "Comma-separated domains the designer may fetch from for URL imports, theme update checks and Community Themes (e.g. 'raw.githubusercontent.com, openwebui.com'). Empty = allow any. Enforced in the browser as a guardrail against typos and mistakes, not a security control.\n\n---\n\n#### 🛠️ Advanced"
    },
    {
     "key": "designer_url",
     "title": "Designer Url",
     "type": "str",
     "default": "/api/v1/theme-designer",
     "about": "🎨 **Theme Designer Pro**: the URL path where the designer UI is served (by default `/api/v1/theme-designer`). Change this to serve the designer at a custom path that Open WebUI doesn't use itself: where it does, its own page or API answers instead of the designer. A path ending in /me is refused and the default is used, because personal themes use that name. Takes effect when you save the valves."
    },
    {
     "key": "ai_consultant_model",
     "title": "Ai Consultant Model",
     "type": "str",
     "default": "",
     "about": "The model that the AI Consultant asks. Default: the System Model.",
     "input": {
      "type": "select",
      "options": "consultant_models"
     }
    }
   ],
   "type": "event",
   "funding": "https://buymeacoffee.com/iamg30",
   "source": "event-function/theme_designer_pro_event.py"
  }
 ],
 "channels": [
  {
   "name": "announcements",
   "people": [
    "You",
    "Mia Chen",
    "Jonas Weber",
    "Priya Nair"
   ],
   "unread": 0,
   "private": false,
   "messages": [
    {
     "who": "Mia Chen",
     "days": 361,
     "hm": "09:00",
     "t": "9:00 AM",
     "text": "**One theme for every month**\n\nOn the first Monday you'll find new colors here. You don't have to do anything. If you'd rather keep yours, pick a theme in **Settings**, under **Themes**, and ours won't touch it. The plan: [A year of themes](/artifacts/seasons)",
     "reacts": [
      {
       "e": "🎉",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 268,
     "hm": "08:45",
     "t": "8:45 AM",
     "text": "**Animations fade behind the text now**\n\nI've turned on **Calm Chat Column**. Backgrounds with an animation are quieter where you read, and the same as before at the sides.",
     "reacts": [
      {
       "e": "❤️",
       "n": 3
      }
     ],
     "thread": []
    },
    {
     "who": "Priya Nair",
     "days": 187,
     "hm": "09:10",
     "t": "9:10 AM",
     "text": "**How a theme goes live from now on**\n\nTwo people wear it as their own theme for a day, in Dark and Light. Then it's published for everyone. The list we go through: [Before everyone sees it](/notes/before-publish)",
     "reacts": [
      {
       "e": "👍",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 105,
     "hm": "09:00",
     "t": "9:00 AM",
     "text": "**Our own colors are back**\n\nTeal, a bit quieter than in spring. [Try it in the Studio](/palette/192-20-15), or just look around you.",
     "reacts": [
      {
       "e": "🌊",
       "n": 3
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 26,
     "hm": "10:30",
     "t": "10:30 AM",
     "text": "**Update this evening, from 6 PM**\n\nOpen WebUI is away for a few minutes. Your chats and themes stay. If your page looks odd afterwards, reload it once.",
     "reacts": [
      {
       "e": "👍",
       "n": 3
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 12,
     "hm": "09:00",
     "t": "9:00 AM",
     "text": "**Winter theme**\n\nSnow, warm windows and a fox, until the first Monday of January. If your laptop doesn't like it, turn off **Canvas FX** in your own theme and keep the colors.",
     "reacts": [
      {
       "e": "❄️",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    }
   ]
  },
  {
   "name": "canvas-fx",
   "people": [
    "You",
    "Jonas Weber",
    "Mia Chen"
   ],
   "unread": 0,
   "private": false,
   "messages": [
    {
     "who": "Jonas Weber",
     "days": 244,
     "hm": "19:10",
     "t": "7:10 PM",
     "text": "For everybody who wants to write an animation: it's one JavaScript file that runs in a worker, beside the page. No `document`, no `window`. The canvas comes with the first message.\n\n```javascript\nself.onmessage = ({ data: m }) => {\n  if (m.type === 'init') start(m.canvas, m.width, m.height, m.dpr);\n  if (m.type === 'theme') recolor(m.colors.accent);\n};\n```\n\nA complete one to start from is in the skill **Canvas FX script** in the [workspace](/workspace/skills).",
     "reacts": [
      {
       "e": "🔥",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 238,
     "hm": "20:25",
     "t": "8:25 PM",
     "text": "Mine works, but it gets faster on Mia's screen.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 238,
     "hm": "20:31",
     "t": "8:31 PM",
     "text": "Hers has 144 frames a second. Move by the time that went by, not by a fixed step per frame. At most 0.1 seconds, or everything jumps when you come back to the tab.",
     "reacts": [
      {
       "e": "💡",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 176,
     "hm": "18:44",
     "t": "6:44 PM",
     "text": "How do I get a slider for the speed? I see them for other scripts.",
     "reacts": [],
     "thread": [
      {
       "who": "Jonas Weber",
       "days": 176,
       "hm": "18:52",
       "t": "6:52 PM",
       "text": "Write it at the top as `const SPEED = 16; // px per second (2-80)`. A number with a range in its comment becomes a slider, `true` and `false` a switch, a hex color a color picker.",
       "reacts": []
      },
      {
       "who": "Mia Chen",
       "days": 176,
       "hm": "18:59",
       "t": "6:59 PM",
       "text": "That's all? That's lovely.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Jonas Weber",
     "days": 130,
     "hm": "21:07",
     "t": "9:07 PM",
     "text": "What made mine three times as fast: draw the glow once into a small canvas, then stamp it with `drawImage`. No `shadowBlur`, no new gradient for each dot.",
     "reacts": [
      {
       "e": "🚀",
       "n": 2
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 83,
     "hm": "19:40",
     "t": "7:40 PM",
     "text": "Is there one that knows how long the chat is?",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 83,
     "hm": "19:46",
     "t": "7:46 PM",
     "text": "Put `context` in the script, and it's sent the number of messages and tokens. The sunflower in our lab grows that way.",
     "reacts": [
      {
       "e": "🌻",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 7,
     "hm": "18:20",
     "t": "6:20 PM",
     "text": "I've cleaned up our guide. Messages, settings and speed are a page each: **Canvas FX guide** under [Knowledge](/workspace/knowledge)",
     "reacts": [
      {
       "e": "🙏",
       "n": 2
      }
     ],
     "thread": []
    }
   ]
  },
  {
   "name": "design",
   "people": [
    "You",
    "Mia Chen",
    "Jonas Weber"
   ],
   "unread": 0,
   "private": false,
   "messages": [
    {
     "who": "Mia Chen",
     "days": 318,
     "hm": "10:10",
     "t": "10:10 AM",
     "text": "I'm collecting palettes we could live with. So far it's twelve, and you can put each one on with a click: [Palettes that work](/notes/palettes)",
     "reacts": [
      {
       "e": "🎨",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 318,
     "hm": "10:31",
     "t": "10:31 AM",
     "text": "Which of these pass?",
     "reacts": [],
     "thread": [
      {
       "who": "Mia Chen",
       "days": 318,
       "hm": "10:44",
       "t": "10:44 AM",
       "text": "All of them for normal text in Dark. The palest gray in Light passes with none, and that's Open WebUI's own. You have a snippet for it, right?",
       "reacts": []
      },
      {
       "who": "Jonas Weber",
       "days": 318,
       "hm": "10:49",
       "t": "10:49 AM",
       "text": "I do. It's the last one in [CSS we keep coming back to](/notes/css).",
       "reacts": []
      }
     ]
    },
    {
     "who": "You",
     "days": 262,
     "hm": "14:15",
     "t": "2:15 PM",
     "text": "Can somebody explain why my gradient is gone as soon as I turn on an animation?",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 262,
     "hm": "14:21",
     "t": "2:21 PM",
     "text": "Then that script paints a background of its own over it. One that clears its canvas lets the gradient through. I drew it: [What lies over what](/canvases/layers)",
     "reacts": [
      {
       "e": "💡",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 171,
     "hm": "09:32",
     "t": "9:32 AM",
     "text": "A customer wants their brand color in our demo. It's `#7c3aed`. How do I get from that to a hue?",
     "reacts": [],
     "thread": [
      {
       "who": "Jonas Weber",
       "days": 171,
       "hm": "11:50",
       "t": "11:50 AM",
       "text": "I made something for it: [Brand color to palette](/artifacts/brand-color). It also tells you when the color can't be read as a link, and which one can.",
       "reacts": []
      },
      {
       "who": "Mia Chen",
       "days": 171,
       "hm": "11:58",
       "t": "11:58 AM",
       "text": "That took me an afternoon last time.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Mia Chen",
     "days": 96,
     "hm": "15:20",
     "t": "3:20 PM",
     "text": "Rule for myself: hue first, chroma second, everything else after lunch.",
     "reacts": [
      {
       "e": "😄",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 40,
     "hm": "10:03",
     "t": "10:03 AM",
     "text": "`.rounded-3xl` in custom CSS will bite us one day. I hold on to `#sidebar`, `#message-input-container` and `.markdown-prose` now. The full list is in the skill **CSS for Open WebUI** in the [workspace](/workspace/skills).",
     "reacts": [],
     "thread": []
    },
    {
     "who": "You",
     "days": 18,
     "hm": "16:40",
     "t": "4:40 PM",
     "text": "Teal or something new for next year?",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 18,
     "hm": "16:52",
     "t": "4:52 PM",
     "text": "Teal with less of it. Chroma 20 instead of 30. [Have a look](/palette/192-20-15)",
     "reacts": [
      {
       "e": "👍",
       "n": 2
      }
     ],
     "thread": []
    }
   ]
  },
  {
   "name": "general",
   "people": [
    "You",
    "Mia Chen",
    "Jonas Weber",
    "Priya Nair"
   ],
   "unread": 3,
   "private": false,
   "messages": [
    {
     "who": "You",
     "days": 402,
     "hm": "09:20",
     "t": "9:20 AM",
     "text": "Open WebUI is up. I've installed Theme Designer Pro on it too, so we don't all have to look at the same gray. The designer is in **Settings > Themes**.",
     "reacts": [
      {
       "e": "🎉",
       "n": 3
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 402,
     "hm": "09:26",
     "t": "9:26 AM",
     "text": "I've been waiting for this one. Can I break it?",
     "reacts": [
      {
       "e": "😄",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 402,
     "hm": "09:27",
     "t": "9:27 AM",
     "text": "Please switch it to **Draft** first. The button is at the bottom of the designer. Then only you see what you break.",
     "reacts": [],
     "thread": [
      {
       "who": "Mia Chen",
       "days": 402,
       "hm": "09:41",
       "t": "9:41 AM",
       "text": "Good to know. Does everyone get my changes at once otherwise?",
       "reacts": []
      },
      {
       "who": "You",
       "days": 402,
       "hm": "09:43",
       "t": "9:43 AM",
       "text": "Yes, in Live every change reaches every open page within a second or two. Nobody has to reload.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Jonas Weber",
     "days": 389,
     "hm": "16:05",
     "t": "4:05 PM",
     "text": "Neon green on black again today. Can I have my own colors without taking Mia's away?",
     "reacts": [
      {
       "e": "😅",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 389,
     "hm": "16:12",
     "t": "4:12 PM",
     "text": "You can. **Settings**, then **Themes** in your own part of the list. What you pick there is only for you.",
     "reacts": [],
     "thread": [
      {
       "who": "Jonas Weber",
       "days": 389,
       "hm": "16:20",
       "t": "4:20 PM",
       "text": "Found it. [Obsidian](/themes/obsidian), and I'm staying there.",
       "reacts": []
      },
      {
       "who": "Mia Chen",
       "days": 389,
       "hm": "16:22",
       "t": "4:22 PM",
       "text": "I'll pretend I didn't read that.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Priya Nair",
     "days": 279,
     "hm": "10:14",
     "t": "10:14 AM",
     "text": "I'm writing down everything people ask me about themes. First page: [A theme doesn't show](/notes/not-showing). Tell me what's missing.",
     "reacts": [
      {
       "e": "🙏",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 214,
     "hm": "13:30",
     "t": "1:30 PM",
     "text": "Light has colors of its own now. The page is white again instead of dirty gray. How: [Light mode without the washed-out look](/notes/light-mode)",
     "reacts": [
      {
       "e": "☀️",
       "n": 2
      }
     ],
     "thread": []
    },
    {
     "who": "Priya Nair",
     "days": 214,
     "hm": "13:34",
     "t": "1:34 PM",
     "text": "As the person who works in Light all day: thank you.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "You",
     "days": 142,
     "hm": "11:02",
     "t": "11:02 AM",
     "text": "New people start on Monday. Please send them to [Questions new people ask](/notes/questions) and not to each of us in turn.",
     "reacts": [
      {
       "e": "👍",
       "n": 3
      }
     ],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 61,
     "hm": "15:47",
     "t": "3:47 PM",
     "text": "If your fan gets loud, it's probably the animation and not the model. Turn off **Canvas FX** in your own theme and compare. What costs what: [Gradient, animation or picture?](/notes/backgrounds)",
     "reacts": [],
     "thread": [
      {
       "who": "Priya Nair",
       "days": 61,
       "hm": "15:58",
       "t": "3:58 PM",
       "text": "It was the 40 open tabs. But good to know.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Mia Chen",
     "days": 12,
     "hm": "09:05",
     "t": "9:05 AM",
     "text": "Snow until January, by popular demand. It's [ASCII Snow Village](/themes/ascii_snow_village). Wait for the fox.",
     "reacts": [
      {
       "e": "🦊",
       "n": 3,
       "mine": true
      },
      {
       "e": "❄️",
       "n": 2
      }
     ],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 1,
     "hm": "17:22",
     "t": "5:22 PM",
     "text": "Everything we've written about themes is linked in one place now: [Start here](/notes/start)",
     "reacts": [
      {
       "e": "👍",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    }
   ]
  },
  {
   "name": "help",
   "people": [
    "You",
    "Mia Chen",
    "Jonas Weber",
    "Priya Nair"
   ],
   "unread": 2,
   "private": false,
   "messages": [
    {
     "who": "Priya Nair",
     "days": 251,
     "hm": "09:00",
     "t": "9:00 AM",
     "text": "Ask here if something looks wrong or doesn't work. Before you do, these answer most of it:\n\n- [A theme doesn't show](/notes/not-showing)\n- [Questions new people ask](/notes/questions)\n- [From the Studio to your Open WebUI](/notes/studio-to-instance)",
     "reacts": [
      {
       "e": "📌",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 230,
     "hm": "14:02",
     "t": "2:02 PM",
     "text": "I published a theme and Jonas still sees the old one.",
     "reacts": [],
     "thread": [
      {
       "who": "Priya Nair",
       "days": 230,
       "hm": "14:05",
       "t": "2:05 PM",
       "text": "Does he have a theme of his own on?",
       "reacts": []
      },
      {
       "who": "Jonas Weber",
       "days": 230,
       "hm": "14:09",
       "t": "2:09 PM",
       "text": "I do. **Use instance theme** in my **Themes** tab, and there it is. And back to mine.",
       "reacts": [
        {
         "e": "😄",
         "n": 2
        }
       ]
      }
     ]
    },
    {
     "who": "Jonas Weber",
     "days": 183,
     "hm": "10:36",
     "t": "10:36 AM",
     "text": "The designer says 404 since this morning.",
     "reacts": [],
     "thread": [
      {
       "who": "You",
       "days": 183,
       "hm": "10:44",
       "t": "10:44 AM",
       "text": "Somebody had the function switched off when Open WebUI started. It's on again. If that ever isn't enough: send any chat message, which loads it.",
       "reacts": []
      },
      {
       "who": "Jonas Weber",
       "days": 183,
       "hm": "10:46",
       "t": "10:46 AM",
       "text": "Works. Thanks!",
       "reacts": []
      }
     ]
    },
    {
     "who": "Mia Chen",
     "days": 151,
     "hm": "16:18",
     "t": "4:18 PM",
     "text": "My picture is too big to upload, says nginx. It's 4 MB.",
     "reacts": [],
     "thread": [
      {
       "who": "You",
       "days": 151,
       "hm": "16:30",
       "t": "4:30 PM",
       "text": "nginx stops at 1 MB unless you tell it otherwise. I've set `client_max_body_size 64M;`. Try again. The designer's own limit is 5 MB.",
       "reacts": []
      },
      {
       "who": "Mia Chen",
       "days": 151,
       "hm": "16:33",
       "t": "4:33 PM",
       "text": "There it is.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Priya Nair",
     "days": 118,
     "hm": "11:25",
     "t": "11:25 AM",
     "text": "How do I try a theme without anyone seeing it?",
     "reacts": [],
     "thread": [
      {
       "who": "Mia Chen",
       "days": 118,
       "hm": "11:27",
       "t": "11:27 AM",
       "text": "As your own theme, in your **Themes** tab. Only you see it, on every page. **Draft** keeps it on the designer's page. And the [Studio](/site/studio) on the website is a pretend Open WebUI, where nothing can go wrong.",
       "reacts": [
        {
         "e": "👍",
         "n": 2,
         "mine": true
        }
       ]
      }
     ]
    },
    {
     "who": "Jonas Weber",
     "days": 72,
     "hm": "13:50",
     "t": "1:50 PM",
     "text": "I pasted CSS and nothing happens.",
     "reacts": [],
     "thread": [
      {
       "who": "Priya Nair",
       "days": 72,
       "hm": "13:55",
       "t": "1:55 PM",
       "text": "The three usual ones: **Enabled** is off, you're looking at the other mode, or the selector doesn't exist anymore.",
       "reacts": []
      },
      {
       "who": "Jonas Weber",
       "days": 72,
       "hm": "14:01",
       "t": "2:01 PM",
       "text": "Other mode. Of course.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Mia Chen",
     "days": 47,
     "hm": "09:40",
     "t": "9:40 AM",
     "text": "Before tomorrow's update: is there a backup of the themes?",
     "reacts": [],
     "thread": [
      {
       "who": "You",
       "days": 47,
       "hm": "09:52",
       "t": "9:52 AM",
       "text": "**Export All Backups** is saved, and a copy of the whole folder too, because the export leaves out uploaded pictures. The steps are in [Backups](/notes/backup).",
       "reacts": [
        {
         "e": "🙏",
         "n": 2
        }
       ]
      }
     ]
    },
    {
     "who": "Priya Nair",
     "days": 10,
     "hm": "15:12",
     "t": "3:12 PM",
     "text": "New here: ask **Theme Support** in the model list first. It has our handbook.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 1,
     "hm": "14:31",
     "t": "2:31 PM",
     "text": "Is there a way to make the sidebar see-through without CSS?",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Priya Nair",
     "days": 1,
     "hm": "14:36",
     "t": "2:36 PM",
     "text": "**Surfaces**, then the row **Sidebar**. 70% opacity with 12 px of blur is what we use. It needs something behind it, or it looks the same as before.",
     "reacts": [
      {
       "e": "👍",
       "n": 1,
       "mine": true
      }
     ],
     "thread": []
    }
   ]
  },
  {
   "name": "show-and-tell",
   "people": [
    "You",
    "Mia Chen",
    "Jonas Weber",
    "Priya Nair"
   ],
   "unread": 1,
   "private": false,
   "messages": [
    {
     "who": "Jonas Weber",
     "days": 220,
     "hm": "17:05",
     "t": "5:05 PM",
     "text": "Friday thread. Show what you have on. Mine is [Matrix Rain](/themes/matrix_rain), and yes, I can read everything.",
     "reacts": [
      {
       "e": "😎",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 220,
     "hm": "17:09",
     "t": "5:09 PM",
     "text": "[Pink Hues](/themes/pink_hues). It looks like a lamp shop out of focus.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Priya Nair",
     "days": 220,
     "hm": "17:15",
     "t": "5:15 PM",
     "text": "Light, no animation, [Sapphire](/themes/sapphire). Somebody has to.",
     "reacts": [
      {
       "e": "💙",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 164,
     "hm": "17:00",
     "t": "5:00 PM",
     "text": "[Lantern Festival](/themes/lantern_festival). Tap anywhere and one more lantern goes up. I have stopped working.",
     "reacts": [
      {
       "e": "🏮",
       "n": 3
      }
     ],
     "thread": [
      {
       "who": "Jonas Weber",
       "days": 164,
       "hm": "17:04",
       "t": "5:04 PM",
       "text": "How do I stop tapping",
       "reacts": []
      }
     ]
    },
    {
     "who": "Mia Chen",
     "days": 110,
     "hm": "17:02",
     "t": "5:02 PM",
     "text": "[Windows Hot Dog Stand](/themes/windows_hotdog_stand), for everyone who was there in 1992.",
     "reacts": [
      {
       "e": "🌭",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Priya Nair",
     "days": 110,
     "hm": "17:06",
     "t": "5:06 PM",
     "text": "I wasn't, and I want it gone.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Jonas Weber",
     "days": 55,
     "hm": "17:10",
     "t": "5:10 PM",
     "text": "[Synthwave 1984](/themes/synthwave_1984). Only with headphones on.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 27,
     "hm": "17:01",
     "t": "5:01 PM",
     "text": "[The Cyanotype](/themes/the_cyanotype) in Light. It's a drawing on white paper, and then you switch to Dark and it's the blueprint.",
     "reacts": [
      {
       "e": "📐",
       "n": 2,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "Priya Nair",
     "days": 6,
     "hm": "17:03",
     "t": "5:03 PM",
     "text": "I gave in. [ASCII Koi Pond](/themes/ascii_koi_pond), in Light. They swim around the text.",
     "reacts": [
      {
       "e": "🎏",
       "n": 3,
       "mine": true
      }
     ],
     "thread": []
    }
   ]
  },
  {
   "name": "theme-lab",
   "people": [
    "You",
    "Mia Chen"
   ],
   "unread": 0,
   "private": true,
   "messages": [
    {
     "who": "Mia Chen",
     "days": 300,
     "hm": "18:20",
     "t": "6:20 PM",
     "text": "Nothing in here has to be good. That's the rule.",
     "reacts": [
      {
       "e": "🤝",
       "n": 1,
       "mine": true
      }
     ],
     "thread": []
    },
    {
     "who": "You",
     "days": 245,
     "hm": "21:12",
     "t": "9:12 PM",
     "text": "[Emerald](/themes/emerald) with a chroma of 80. Don't.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "Mia Chen",
     "days": 188,
     "hm": "17:40",
     "t": "5:40 PM",
     "text": "Tried two hues, one per mode, like [Rosé Pine](/themes/rose_pine) does it. Violet at night, sand by day. It works as long as both are soft.",
     "reacts": [],
     "thread": []
    },
    {
     "who": "You",
     "days": 97,
     "hm": "20:05",
     "t": "8:05 PM",
     "text": "**Theme Maker** in the workspace wrote me a whole theme from \"a harbor before sunrise\". Hue 220, chroma 18, lightness 14. [This is it](/palette/220-18-14)",
     "reacts": [],
     "thread": [
      {
       "who": "Mia Chen",
       "days": 97,
       "hm": "20:31",
       "t": "8:31 PM",
       "text": "I'd live there. Can it do Light as well?",
       "reacts": []
      },
      {
       "who": "You",
       "days": 97,
       "hm": "20:33",
       "t": "8:33 PM",
       "text": "It does both. Same hue, chroma 11, lightness 20.",
       "reacts": []
      }
     ]
    },
    {
     "who": "Mia Chen",
     "days": 9,
     "hm": "12:15",
     "t": "12:15 PM",
     "text": "Next experiment: [Frosted Glass](/themes/frosted_glass) over a photo of my balcony.",
     "reacts": [],
     "thread": []
    }
   ]
  }
 ],
 "folders": [
  {
   "id": "theme-work",
   "name": "Theme work",
   "icon": "🎨",
   "at": 1,
   "summary": "The theme everybody sees",
   "description": "Our instance's own theme: colors, CSS, and the steps before it goes live. Hue 192, chroma 20, lightness 15 in Dark.",
   "knowledge": [
    "Brand guidelines",
    "Theme recipes"
   ],
   "statuses": [
    {
     "id": "backlog",
     "name": "Backlog",
     "glyph": "backlog",
     "color": "gray"
    },
    {
     "id": "todo",
     "name": "To do",
     "glyph": "todo",
     "color": "gray"
    },
    {
     "id": "in_progress",
     "name": "In progress",
     "glyph": "in_progress",
     "color": "amber"
    },
    {
     "id": "in-review",
     "name": "In review",
     "glyph": "waiting",
     "color": "blue"
    },
    {
     "id": "done",
     "name": "Done",
     "glyph": "done",
     "color": "violet"
    },
    {
     "id": "canceled",
     "name": "Canceled",
     "glyph": "canceled",
     "color": "gray"
    }
   ]
  },
  {
   "id": "canvas-fx",
   "name": "Canvas FX",
   "icon": "✨",
   "at": 2,
   "summary": "Animated backgrounds, ours and the gallery's",
   "description": "Scripts we've written or tuned. Every one has to pass the old laptop, on battery, with a long chat open.",
   "knowledge": [
    "Canvas FX guide"
   ],
   "statuses": []
  },
  {
   "id": "help-desk",
   "name": "Help desk",
   "icon": "🛟",
   "at": 3,
   "summary": "Answers we've given more than once",
   "description": "When a question comes up a second time, its answer goes in here. The third time, it goes into the handbook.",
   "knowledge": [
    "Theme Designer Pro handbook",
    "Team handbook"
   ],
   "statuses": []
  },
  {
   "id": "seasonal",
   "name": "Seasonal themes",
   "icon": "🍂",
   "at": 4,
   "summary": "One for every month",
   "description": "The themes that change on the first Monday of the month, and the ones we'd bring back.",
   "knowledge": [
    "Theme recipes"
   ],
   "statuses": []
  }
 ],
 "chats": [
  {
   "key": "brand-theme",
   "title": "Theme from a brand color",
   "folder": "theme-work",
   "days": 11,
   "made": 171,
   "rows": [
    {
     "you": true,
     "text": "Our customer's color is `#7c3aed`. I need a theme for a demo tomorrow."
    },
    {
     "you": false,
     "text": "Its hue is 293. Use it for the grays with much less color, and keep the brand color itself for the accent. Open WebUI shows no accent by itself, so two lines of CSS give it to links and to the message box while you type.\n\n```json\n{\n  \"name\": \"Violet demo\",\n  \"version\": \"1.0.0\",\n  \"dark\": {\n    \"h\": 293, \"c\": 20, \"l\": 15, \"accent\": \"#9054ff\", \"customCssEnabled\": true,\n    \"customCSS\": \".markdown-prose a { color: var(--tdp-accent); } #message-input-container:focus-within { border-color: var(--tdp-accent); }\"\n  },\n  \"light\": {\n    \"h\": 293, \"c\": 12, \"l\": 20, \"accent\": \"#7c3aed\", \"customCssEnabled\": true,\n    \"customCSS\": \".markdown-prose a { color: var(--tdp-accent); } #message-input-container:focus-within { border-color: var(--tdp-accent); }\"\n  }\n}\n```\n\nSave it as a `.json` file and drop it on the designer. [Brand color to palette](/artifacts/brand-color) does the same for any other color.\n\nBefore it goes on an instance with more than 50 users, read `docs.openwebui.com/license`. It counts a company's own colors as branding, and that needs an enterprise license."
    },
    {
     "you": true,
     "text": "Why isn't the accent the brand color in Dark?"
    },
    {
     "you": false,
     "text": "Because links are text, and on the dark page it's a bit too dark to read. `#7c3aed` reaches a contrast of 3.4 there, and text needs 4.5. `#9054ff` is the same color a little lighter, and reaches 4.5.\n\nOn white it's fine as it is, with 5.6."
    }
   ],
   "next": [
    "Which mode should I preview first for a new preset?",
    "How do I keep contrast accessible across all twelve steps?"
   ]
  },
  {
   "key": "css-sidebar",
   "title": "CSS that lasts through updates",
   "folder": "theme-work",
   "days": 18,
   "made": 40,
   "rows": [
    {
     "you": true,
     "text": "After every update some of my CSS stops working. What am I doing wrong?"
    },
    {
     "you": false,
     "text": "Probably nothing, except holding on to the wrong names. Open WebUI is built with small utility classes such as `.rounded-3xl`, and those move around with every version. IDs and the names of whole parts stay much longer:\n\n| Part | Selector |\n|---|---|\n| Sidebar | `#sidebar` |\n| The open chat in it | `#sidebar-chat-item.selected` |\n| Message box | `#message-input-container` |\n| Your messages | `.chat-user` |\n| Replies | `.chat-assistant` |\n| Text of a message | `.markdown-prose` |"
    },
    {
     "you": true,
     "text": "Can you rewrite this? `.dark .rounded-3xl { border-color: #2dd4bf }`"
    },
    {
     "you": false,
     "text": "I take it you mean the message box:\n\n```css\n#message-input-container {\n  border-color: var(--tdp-accent);\n}\n```\n\nTwo more things got better with it. `var(--tdp-accent)` follows the theme when you change the palette, and with **Auto-Scope** on you don't need `.dark`, since the CSS counts for the mode you wrote it in."
    }
   ],
   "next": [
    "How do I keep code blocks readable over an effect?",
    "Which containers get transparency applied?"
   ]
  },
  {
   "key": "first-script",
   "title": "Slow dots, my first script",
   "folder": "canvas-fx",
   "days": 22,
   "made": 238,
   "rows": [
    {
     "you": true,
     "text": "I want a few dots that drift upward. How do I begin?"
    },
    {
     "you": false,
     "text": "With the messages a script gets. It has no page to look at, so the canvas and its size are sent to it:\n\n```javascript\nlet ctx, w, h;\nself.onmessage = ({ data: m }) => {\n  if (m.type === 'init') {\n    ctx = m.canvas.getContext('2d');\n    w = m.canvas.width = m.width;\n    h = m.canvas.height = m.height;\n    requestAnimationFrame(frame);\n  }\n};\nlet y = 0, last = 0;\nfunction frame(now) {\n  const dt = Math.min((now - last) / 1000, 0.1);\n  last = now;\n  y = (y + 12 * dt) % h;\n  ctx.clearRect(0, 0, w, h);\n  ctx.fillStyle = '#8daae8';\n  ctx.beginPath();\n  ctx.arc(w * 0.1, h - y, 2, 0, 7);\n  ctx.fill();\n  requestAnimationFrame(frame);\n}\n```\n\nThat's one dot. Paste it into the **Canvas FX** tab and switch it on."
    },
    {
     "you": true,
     "text": "And now properly, with all of them?"
    },
    {
     "you": false,
     "text": "The whole one is in the skill **Canvas FX script** in the [workspace](/workspace/skills): sixty dots, quieter behind the chat, in the theme's own color, and sharp on every screen. Copy it and change one constant at a time. The designer shows them as sliders."
    }
   ],
   "next": [
    "What data does the engine stream to my script?",
    "What makes a good Canvas FX submission?"
   ]
  },
  {
   "key": "first-theme",
   "title": "A first theme, step by step",
   "folder": "",
   "days": 26,
   "made": 26,
   "rows": [
    {
     "you": true,
     "text": "I've never made a theme. Where do I start?"
    },
    {
     "you": false,
     "text": "With a theme you nearly like. That's quicker than starting from gray.\n\n1. Put one on: [Which theme fits?](/artifacts/theme-finder) asks three questions\n2. In **Palette**, move the **Hue** until it's your color\n3. Bring the **Chroma** down until you stop noticing it. Between 8 and 30 is where most themes end up\n4. Set the **Lightness** for Dark. 20 is where it starts, 12 is deep\n5. Look at Light. If it's too colorful, switch off **Same palette in both modes** and give it about 60% of the chroma\n6. Add one background, a gradient or an animation. Not both on your first try\n\nThen use it for a day before you change anything else."
    },
    {
     "you": true,
     "text": "And how do I know when it's done?"
    },
    {
     "you": false,
     "text": "When you've read a long answer without thinking about the colors. A few things to look at before that:\n\n| Look at | Because |\n|---|---|\n| Small gray text | It's the first to get hard to read |\n| A code block | It keeps its own colors and can clash |\n| Lines in a table | They're the faintest thing on the page |\n| Settings | A big surface with a lot of small text |\n| The other mode | Somebody uses it |"
    }
   ],
   "next": [
    "Can Dark and Light have different palettes?",
    "How do I import one of these presets into my instance?",
    "How do I submit a preset to this gallery?"
   ]
  },
  {
   "key": "gray-or-tint",
   "title": "Gray, or a hint of color?",
   "folder": "",
   "days": 190,
   "made": 190,
   "rows": [
    {
     "you": true,
     "text": "Is a completely neutral gray better for reading than a tinted one?"
    },
    {
     "you": false,
     "text": "For contrast it makes no difference. The palette sets lightness and chroma apart from each other, so a tint at the same lightness reads about as well.\n\nWhat changes is the feeling:\n\n- **Chroma 0** is neutral. Photos and charts keep their true colors next to it. [Obsidian](/themes/obsidian) is built that way\n- **Chroma 6 to 14** isn't seen as a color, but the page feels warmer or cooler. [Try ink](/palette/255-6-12)\n- **Chroma 15 to 30** is a colored theme. [Try teal](/palette/192-20-15)\n\nWorking with pictures all day? Stay at 0. Otherwise a small tint is easier to like."
    }
   ],
   "next": [
    "Why OKLCH instead of HSL for the ramp?",
    "How do I keep contrast accessible across all twelve steps?"
   ]
  },
  {
   "key": "help-backup",
   "title": "Backup before an update",
   "folder": "help-desk",
   "days": 47,
   "made": 251,
   "rows": [
    {
     "you": true,
     "text": "We're updating Open WebUI tomorrow. What should I save first?"
    },
    {
     "you": false,
     "text": "In this order:\n\n1. **Look for the volume.** `/app/backend/data` has to be on one, or a new container starts empty, and that's about chats and accounts too\n2. **Export All Backups**, in the designer's **Docs**. It saves a file for each gallery, and the theme in use with them\n3. **Copy the folder**, if you've uploaded pictures or people have themes of their own. The export doesn't have those:\n\n```\ndocker cp open-webui:/app/backend/data/theme ./theme-backup\n```\n\nThemes aren't touched by an update. This is for the day something else goes wrong."
    },
    {
     "you": true,
     "text": "And if the theme is gone afterwards?"
    },
    {
     "you": false,
     "text": "First see whether the function is on, in **Settings > Functions**. If it is and the theme is still missing, drop the exported files on the designer, all of them. The theme goes on, and the galleries come back."
    }
   ],
   "next": [
    "How do I import one of these presets into my instance?",
    "Can I export a gradient I built back out as a preset?"
   ]
  },
  {
   "key": "help-signin",
   "title": "Colors on the sign-in page",
   "folder": "help-desk",
   "days": 74,
   "made": 74,
   "rows": [
    {
     "you": true,
     "text": "Our theme shows everywhere except on the sign-in page."
    },
    {
     "you": false,
     "text": "Each part of a theme says where it shows. Look for **Shows on** in its tab and choose **App + sign-in**.\n\nIf it's set and still doesn't show, look at the valve **Enable Auth Page Theming**. It has the last word."
    },
    {
     "you": true,
     "text": "Should I put the animation there too?"
    },
    {
     "you": false,
     "text": "Only one that you trust completely. A script on the sign-in page could read what people type there. That's why an animation in a theme you import from a file or a link starts with **App** only.\n\nColors, a gradient and a picture are fine. For a picture, **Backgrounds** has a row for the sign-in page."
    }
   ],
   "next": [
    "Can a script react to which model is selected?",
    "Which containers get transparency applied?"
   ]
  },
  {
   "key": "share-theme",
   "title": "Sending a theme to a friend",
   "folder": "",
   "days": 58,
   "made": 58,
   "rows": [
    {
     "you": true,
     "text": "I made a theme in the Studio. How do I send it to somebody who also has Open WebUI?"
    },
    {
     "you": false,
     "text": "The easiest is the **share link**, at the end of the Studio's panel. It holds the whole design, and your friend sees it as you left it. From there it's one button to their own Open WebUI.\n\nIf they want a file, use **Download**. They drop it on their designer, and it goes on right away. **Undo** takes it back. Only a theme with an animation asks first.\n\n> They need Theme Designer Pro for it. Without the function, a theme file does nothing."
    },
    {
     "you": true,
     "text": "What if they don't have the function and can't install it?"
    },
    {
     "you": false,
     "text": "Then the theme can travel as plain CSS. In the designer, **CSS** at the top shows it, ready to download as a stylesheet. An admin adds that to Open WebUI's `custom.css`.\n\nWhat gets lost on the way: the animation, which isn't CSS, and everything that changes live, such as drafts, personal themes and updates."
    }
   ],
   "next": [
    "Can I preview a preset before importing it?",
    "Do regenerated responses keep the same theme variables?"
   ]
  },
  {
   "key": "slow-laptop",
   "title": "Animation is slow on one laptop",
   "folder": "canvas-fx",
   "days": 61,
   "made": 61,
   "rows": [
    {
     "you": true,
     "text": "The new background stutters on Priya's laptop and nowhere else."
    },
    {
     "you": false,
     "text": "Look at the badge in the **Canvas FX** tab on that laptop. It says where the animation runs:\n\n- **Background Worker**: the best case. Then it's the graphics chip, and a lighter script helps\n- **Main Thread**: the browser can't draw in a worker, so the animation shares its time with the page. Keep it simple there\n\nThen try these, one at a time:\n\n1. Fewer particles, if the script has a slider for it\n2. No blur. Blurring something that moves is a lot of work. It's in **Surfaces**, or with most gallery themes in their CSS, in the lines with `backdrop-filter`\n3. Canvas FX off, in a theme of Priya's own. Everyone else keeps it"
    },
    {
     "you": true,
     "text": "Number two was it."
    },
    {
     "you": false,
     "text": "Then keep the glass and lose the blur. Raise the opacity to about 85% instead, so that text stays readable over what moves behind it."
    }
   ],
   "next": [
    "How expensive are these effects on a laptop GPU?",
    "Does a glass sidebar cost much performance?"
   ]
  },
  {
   "key": "winter-theme",
   "title": "Winter theme without the lag",
   "folder": "seasonal",
   "days": 13,
   "made": 361,
   "rows": [
    {
     "you": true,
     "text": "Everyone wants the snow back. Last year two laptops got warm. What can we do?"
    },
    {
     "you": false,
     "text": "Keep [ASCII Snow Village](/themes/ascii_snow_village) and make it lighter:\n\n1. Take out its blur. It's in **Style Overrides**, in the lines with `backdrop-filter`\n2. Open **Canvas FX** and turn down what has a slider for its amount\n3. Tell people how to get out: **Settings**, **Themes**, and a theme of their own without Canvas FX\n\nIf you'd like it calmer, [Snowfall](/themes/ascii_wallpapers_snowfall) has only the snow, a few pines and a cabin."
    },
    {
     "you": true,
     "text": "Can it switch by itself in January?"
    },
    {
     "you": false,
     "text": "No, there's no timer for themes. Save your usual one to the gallery now, and put an entry in the calendar for the first Monday of January. Switching back is one click then."
    }
   ],
   "next": [
    "How expensive are these effects on a laptop GPU?",
    "Can the gradient animate only when the chat is idle?"
   ]
  }
 ],
 "tasks": [
  {
   "id": "wear-it-for-a-day",
   "title": "Wear the new theme for a day, in both modes",
   "folder": "theme-work",
   "number": 34,
   "status": "todo",
   "priority": "medium",
   "by": "Mia Chen",
   "for": "You",
   "due": 5,
   "tags": [
    "release"
   ],
   "age": 1440,
   "made": 1440,
   "since": 1440,
   "md": "Before it goes live, two of us have it on as our own theme. Nobody else sees it.\n\n- [ ] Download it from the gallery\n- [ ] Drop the file on your personal **Themes** tab\n- [ ] Read one old, long chat in Dark, one in Light\n- [ ] Open Settings, a menu and a dialog\n- [ ] Say one thing to take away\n\nThe rest of the list: [Before everyone sees it](/notes/before-publish)",
   "comments": []
  },
  {
   "id": "small-gray-text",
   "title": "Make the small gray text easier to read in Light",
   "folder": "theme-work",
   "number": 33,
   "status": "todo",
   "priority": "urgent",
   "by": "Priya Nair",
   "for": "You",
   "due": 1,
   "tags": [
    "contrast"
   ],
   "age": 300,
   "made": 2880,
   "since": 2880,
   "md": "Dates and hints in Light are paler than the 4.5 to 1 that normal text needs. The palest gray there passes on no page, and that's Open WebUI's own.\n\n1. Open **Core Palette** and read the contrast report for Light\n2. Put in the snippet for pale text, the last one in [CSS we keep coming back to](/notes/css)\n3. Look at the dates in the Library, where it's worst",
   "comments": [
    {
     "who": "Priya Nair",
     "age": 300,
     "text": "The report only measures the palette. A gradient or a picture behind the text isn't in it, so please look at the sidebar as well.",
     "replies": []
    }
   ]
  },
  {
   "id": "announce-it",
   "title": "Announce the new theme before it's on",
   "folder": "seasonal",
   "number": 13,
   "status": "todo",
   "priority": "medium",
   "by": "You",
   "for": "Mia Chen",
   "due": 10,
   "tags": [
    "writing"
   ],
   "age": 1440,
   "made": 4320,
   "since": 4320,
   "md": "In [announcements](/channels/announcements), a day ahead. What it looks like, that nobody has to do anything, and that a theme of your own stays on.\n\nThe prompt **Announce a theme** in the [workspace](/workspace/prompts) writes a first version.",
   "comments": []
  },
  {
   "id": "speed-slider",
   "title": "A slider for the speed of our dots",
   "folder": "canvas-fx",
   "number": 9,
   "status": "todo",
   "priority": "medium",
   "by": "You",
   "for": "Jonas Weber",
   "due": 6,
   "tags": [
    "scripts"
   ],
   "age": 1440,
   "made": 5760,
   "since": 5760,
   "md": "A number with a range in its comment becomes a slider in the designer. At the top of the script:\n\n```javascript\nconst SPEED = 16; // px per second (2-80)\n```\n\n`true` and `false` make a switch, a hex color a color picker.",
   "comments": []
  },
  {
   "id": "workspace-picture",
   "title": "Try a picture behind the Workspace page",
   "folder": "theme-work",
   "number": 35,
   "status": "backlog",
   "priority": "",
   "by": "Mia Chen",
   "for": "",
   "due": null,
   "tags": [
    "backgrounds"
   ],
   "age": 5760,
   "made": 5760,
   "since": 5760,
   "md": "**Backgrounds** gives each page a picture of its own, for everyone. The Workspace is the plainest one we have.\n\nIt can be a file up to 5 MB or an address. **Dimming** is for all pages at once, and each picture has an **Opacity** of its own. Quiet pictures work best, the page is full of lists.",
   "comments": []
  },
  {
   "id": "snow-on-battery",
   "title": "Snow uses too much battery on the old laptop",
   "folder": "canvas-fx",
   "number": 8,
   "status": "in_progress",
   "priority": "high",
   "by": "Mia Chen",
   "for": "Jonas Weber",
   "due": 2,
   "tags": [
    "performance"
   ],
   "age": 240,
   "made": 7200,
   "since": 2880,
   "md": "Its fan starts after a minute. On battery that's an hour less.\n\n- Fewer flakes on a small screen\n- Draw each flake once into a small canvas, then stamp it with `drawImage`\n- No `shadowBlur`",
   "comments": [
    {
     "who": "Jonas Weber",
     "age": 240,
     "text": "Stamping alone brought it from 9 ms to 3 ms a frame. Fewer flakes next.",
     "replies": []
    }
   ]
  },
  {
   "id": "update-the-function",
   "title": "Update Theme Designer Pro",
   "folder": "theme-work",
   "number": 32,
   "status": "todo",
   "priority": "medium",
   "by": "You",
   "for": "You",
   "due": 8,
   "tags": [
    "release"
   ],
   "age": 2880,
   "made": 7200,
   "since": 7200,
   "md": "1. **Export All Backups** in the designer's Docs\n2. Copy the new version from [GitHub](/site/repo)\n3. **Settings > Functions**, open Theme Designer Pro, paste it over the old one and save\n\nNobody has to sign out, and no theme is lost. Open pages follow with their next load.",
   "comments": []
  },
  {
   "id": "light-background",
   "title": "Give Light a background of its own",
   "folder": "theme-work",
   "number": 31,
   "status": "in_progress",
   "priority": "high",
   "by": "Mia Chen",
   "for": "You",
   "due": 3,
   "tags": [
    "gradient",
    "light"
   ],
   "age": 180,
   "made": 8640,
   "since": 2880,
   "md": "Light still shows the dark gradient, and every panel on top of it looks dirty.\n\n- Three pale colors, all of them paler than `#e0e0e0`\n- Direction 135, no movement\n- Or no gradient at all, if that looks better\n\nDark stays as it is. The numbers that work for us are in [Light mode without the washed-out look](/notes/light-mode).",
   "comments": [
    {
     "who": "Mia Chen",
     "age": 1440,
     "text": "Try the hue of the palette first. A second color in Light gets loud quickly.",
     "replies": [
      {
       "who": "You",
       "age": 180,
       "text": "Two steps of the same hue it is. Looks calm."
      }
     ]
    }
   ]
  },
  {
   "id": "proxy-question",
   "title": "Find out why one office sees changes only after a reload",
   "folder": "help-desk",
   "number": 24,
   "status": "todo",
   "priority": "low",
   "by": "You",
   "for": "Jonas Weber",
   "due": 12,
   "tags": [
    "server"
   ],
   "age": 8640,
   "made": 8640,
   "since": 8640,
   "md": "Everyone else gets a new theme at once. They sit behind a proxy of their own.\n\nMy guess: it holds the live stream back. nginx lets it through by itself, others may need buffering turned off for `/api/v1/theme-designer/events`.",
   "comments": []
  },
  {
   "id": "own-theme-guide",
   "title": "One page on how to get a theme of your own",
   "folder": "help-desk",
   "number": 23,
   "status": "in_progress",
   "priority": "medium",
   "by": "Priya Nair",
   "for": "Priya Nair",
   "due": 4,
   "tags": [
    "writing"
   ],
   "age": 120,
   "made": 10080,
   "since": 5760,
   "md": "For people who have never opened the **Themes** tab in their settings. Five sentences and one picture, no more.\n\nMust be in there: only you see it, it follows you to your phone, and **Use instance theme** takes it off again.",
   "comments": [
    {
     "who": "You",
     "age": 2880,
     "text": "Could you add that it stays on when we change the theme for everyone? That's the question I get most.",
     "replies": []
    }
   ]
  },
  {
   "id": "link-color",
   "title": "A link color that passes on white",
   "folder": "theme-work",
   "number": 30,
   "status": "in-review",
   "priority": "medium",
   "by": "You",
   "for": "Mia Chen",
   "due": 2,
   "tags": [
    "contrast",
    "color"
   ],
   "age": 1200,
   "made": 11520,
   "since": 1440,
   "md": "Our teal is too pale to be read as a link on white. [Contrast checker](/artifacts/contrast-checker) finds the nearest one that passes, with the same hue.\n\nLeave the accent field for Light empty as an alternative. The designer then makes a darker one by itself.",
   "comments": [
    {
     "who": "Mia Chen",
     "age": 1200,
     "text": "Found one. It's the same hue with less lightness, 4.6 to 1. Can you look at it on your screen?",
     "replies": []
    }
   ]
  },
  {
   "id": "grows-with-the-chat",
   "title": "A plant that grows with the length of the chat",
   "folder": "canvas-fx",
   "number": 10,
   "status": "backlog",
   "priority": "low",
   "by": "You",
   "for": "",
   "due": null,
   "tags": [
    "scripts",
    "idea"
   ],
   "age": 15840,
   "made": 15840,
   "since": 15840,
   "md": "A script with `'context'` in quotes is sent the number of messages and an estimate of the tokens. One leaf per message, and a flower once the chat gets long. It has to look finished at zero as well.\n\n`canvas-fx/context_mushroom_farm.js` on [GitHub](/site/repo) does something like it, so read that one first.",
   "comments": []
  },
  {
   "id": "back-to-ours",
   "title": "Put our own colors back on the first Monday",
   "folder": "seasonal",
   "number": 14,
   "status": "todo",
   "priority": "high",
   "by": "Mia Chen",
   "for": "You",
   "due": 7,
   "tags": [
    "release"
   ],
   "age": 17280,
   "made": 17280,
   "since": 17280,
   "md": "The designer has no timer, so one of us has to do it.\n\n1. Open the designer, tab **Themes**\n2. Click our teal in the gallery. That puts it on\n3. **Publish**, if the designer is on Draft\n\nThe seasonal one stays in the gallery for next year.",
   "comments": []
  },
  {
   "id": "next-month",
   "title": "Choose next month's theme",
   "folder": "seasonal",
   "number": 12,
   "status": "in_progress",
   "priority": "medium",
   "by": "Mia Chen",
   "for": "Mia Chen",
   "due": 9,
   "tags": [
    "gallery"
   ],
   "age": 420,
   "made": 17280,
   "since": 4320,
   "md": "On the list so far:\n\n- [Sakura](/themes/ascii_wallpapers_sakura), cherry blossom from both sides\n- [Rosé Pine](/themes/rose_pine), again\n- [The Cyanotype](/themes/the_cyanotype), for people who read in Light\n\nWhat we had before, month by month: [A year of themes](/artifacts/seasons)",
   "comments": []
  },
  {
   "id": "quiet-teal",
   "title": "Publish the quieter teal",
   "folder": "theme-work",
   "number": 28,
   "status": "done",
   "priority": "high",
   "by": "Mia Chen",
   "for": "You",
   "due": null,
   "tags": [
    "color",
    "release"
   ],
   "age": 12960,
   "made": 23040,
   "since": 12960,
   "md": "Hue 192, chroma 20, lightness 15 in Dark. In Light a chroma of 12 and a lightness of 20.\n\nIt's a draft now. **Publish** at the bottom of the designer shows it to everyone, and open pages change at once.",
   "comments": []
  },
  {
   "id": "blur-off",
   "title": "Take the blur off the sidebar",
   "folder": "theme-work",
   "number": 26,
   "status": "done",
   "priority": "high",
   "by": "You",
   "for": "Jonas Weber",
   "due": null,
   "tags": [
    "performance"
   ],
   "age": 18720,
   "made": 30240,
   "since": 18720,
   "md": "Two laptops get warm with it. In **Surfaces**, the row **Sidebar**: leave the opacity at 70% and set the blur to 0.\n\nMenus keep theirs. They're open for a second, not all day.",
   "comments": [
    {
     "who": "Jonas Weber",
     "age": 18720,
     "text": "Done. Nobody has noticed, which is the best thing that can happen to a change like this.",
     "replies": []
    }
   ]
  },
  {
   "id": "same-speed-everywhere",
   "title": "Same speed on a 60 Hz and a 144 Hz screen",
   "folder": "canvas-fx",
   "number": 6,
   "status": "done",
   "priority": "medium",
   "by": "Jonas Weber",
   "for": "You",
   "due": null,
   "tags": [
    "scripts"
   ],
   "age": 25920,
   "made": 36000,
   "since": 25920,
   "md": "Move by the time that went by, not by a fixed step per frame, and never by more than a tenth of a second:\n\n```javascript\nlet last = 0;\nfunction frame(now) {\n  const seconds = Math.min((now - last) / 1000, 0.1);\n  last = now;\n  requestAnimationFrame(frame);\n}\nrequestAnimationFrame(frame);\n```\n\nWithout the limit, everything jumps when you come back to the tab.",
   "comments": []
  },
  {
   "id": "theme-by-the-hour",
   "title": "A theme that changes with the time of day",
   "folder": "seasonal",
   "number": 9,
   "status": "canceled",
   "priority": "low",
   "by": "You",
   "for": "Jonas Weber",
   "due": null,
   "tags": [
    "canvas fx"
   ],
   "age": 48960,
   "made": 59040,
   "since": 48960,
   "md": "Bright in the morning, dim at night.",
   "comments": [
    {
     "who": "Jonas Weber",
     "age": 48960,
     "text": "The theme itself can't do that. An animation can: its script may look at the clock. [Midsummer](/themes/midsummer) in Light has a sky that follows the time where you are. And most people have their system switch between Dark and Light anyway.",
     "replies": [
      {
       "who": "You",
       "age": 48960,
       "text": "Fair. Closing this."
      }
     ]
    }
   ]
  },
  {
   "id": "try-a-restore",
   "title": "Try a restore on the test instance",
   "folder": "help-desk",
   "number": 21,
   "status": "todo",
   "priority": "high",
   "by": "Priya Nair",
   "for": "You",
   "due": -1,
   "tags": [
    "backup"
   ],
   "age": 4320,
   "made": 67680,
   "since": 67680,
   "md": "We have backups, but nobody has ever put one back.\n\n1. Open the designer on the test instance\n2. Drop all files of the export on it, at once\n3. Check that every gallery is there and the first theme is on\n4. Write down what was missing. Uploaded pictures and the Backgrounds tab will be: [Backups](/notes/backup)",
   "comments": []
  },
  {
   "id": "upload-limit",
   "title": "Let nginx take pictures of more than 1 MB",
   "folder": "help-desk",
   "number": 17,
   "status": "done",
   "priority": "high",
   "by": "Mia Chen",
   "for": "You",
   "due": null,
   "tags": [
    "server"
   ],
   "age": 217440,
   "made": 217440,
   "since": 217440,
   "md": "Uploading a background fails with \"413 Request Entity Too Large\".\n\nnginx stops at 1 MB unless it's told otherwise:\n\n```\nclient_max_body_size 64M;\n```\n\nIt goes into the `server` block. Reload nginx after that.",
   "comments": []
  }
 ],
 "teams": [
  {
   "id": "design",
   "name": "Design",
   "code": "DES",
   "icon": "🎨",
   "parent": "",
   "private": false,
   "made": 475200,
   "about": "What everybody sees when they open Open WebUI: the colors, the seasonal themes and what goes live when. We meet every other Monday, and one change a week is plenty.",
   "members": [
    {
     "who": "You",
     "role": "owner"
    },
    {
     "who": "Mia Chen",
     "role": "owner"
    },
    {
     "who": "Jonas Weber",
     "role": "member"
    },
    {
     "who": "Priya Nair",
     "role": "member"
    }
   ],
   "pinned": [
    {
     "kind": "folders",
     "name": "Theme work"
    },
    {
     "kind": "knowledge",
     "name": "Brand guidelines"
    },
    {
     "kind": "models",
     "name": "Theme Maker"
    }
   ],
   "items": {
    "folders": [
     "Theme work",
     "Seasonal themes"
    ],
    "models": [
     "Color Coach",
     "Theme Maker"
    ],
    "knowledge": [
     "Brand guidelines",
     "Theme recipes"
    ],
    "prompts": [
     "Name a theme",
     "Palette from a mood"
    ],
    "skills": [
     "Contrast check",
     "Light mode twin"
    ],
    "tools": [
     "Palette Export"
    ]
   }
  },
  {
   "id": "support",
   "name": "Support",
   "code": "HELP",
   "icon": "🛟",
   "parent": "",
   "private": true,
   "made": 361440,
   "about": "Questions from the help channel end up here when nobody can answer them right away.",
   "members": [
    {
     "who": "Priya Nair",
     "role": "owner"
    },
    {
     "who": "You",
     "role": "member"
    }
   ],
   "pinned": [
    {
     "kind": "folders",
     "name": "Help desk"
    },
    {
     "kind": "knowledge",
     "name": "Theme Designer Pro handbook"
    }
   ],
   "items": {
    "folders": [
     "Help desk"
    ],
    "models": [
     "Theme Support"
    ],
    "knowledge": [
     "Team handbook",
     "Theme Designer Pro handbook"
    ],
    "prompts": [],
    "skills": [
     "Theme help"
    ],
    "tools": []
   }
  },
  {
   "id": "motion",
   "name": "Motion",
   "code": "FX",
   "icon": "✨",
   "parent": "design",
   "private": false,
   "made": 351360,
   "about": "Everything that moves. A script goes in once it runs on the old laptop, on battery, with a long chat open.",
   "members": [
    {
     "who": "Jonas Weber",
     "role": "owner"
    },
    {
     "who": "You",
     "role": "member"
    },
    {
     "who": "Mia Chen",
     "role": "member"
    }
   ],
   "pinned": [
    {
     "kind": "knowledge",
     "name": "Canvas FX guide"
    },
    {
     "kind": "folders",
     "name": "Canvas FX"
    }
   ],
   "items": {
    "folders": [
     "Canvas FX"
    ],
    "models": [
     "Canvas FX Author"
    ],
    "knowledge": [
     "Canvas FX guide"
    ],
    "prompts": [
     "Canvas FX script"
    ],
    "skills": [
     "Canvas FX script"
    ],
    "tools": []
   }
  },
  {
   "id": "accessibility",
   "name": "Accessibility",
   "code": "A11Y",
   "icon": "👓",
   "parent": "",
   "private": false,
   "made": 126720,
   "about": "For everyone who reads in Light, zooms in, or has Accessibility Mode on. We try each theme before it goes live and say what can't be read.",
   "members": [
    {
     "who": "Priya Nair",
     "role": "owner"
    },
    {
     "who": "Jonas Weber",
     "role": "member"
    }
   ],
   "pinned": [],
   "items": {
    "folders": [],
    "models": [],
    "knowledge": [
     "Theme Designer Pro handbook"
    ],
    "prompts": [],
    "skills": [
     "Contrast check"
    ],
    "tools": []
   }
  }
 ],
 "themes": {
  "sapphire": "Sapphire",
  "emerald": "Emerald",
  "amethyst": "Amethyst",
  "koi_pond": "Koi Pond",
  "ascii_moonlit": "ASCII Moonlit",
  "matrix_rain": "Matrix Rain",
  "frosted_glass": "Frosted Glass",
  "ascii_wallpapers_ember_dunes": "Ember Dunes (ASCII Wallpapers)",
  "ascii_snow_village": "ASCII Snow Village",
  "rose_pine": "Rosé Pine",
  "obsidian": "Obsidian",
  "sovereign": "Sovereign",
  "lantern_festival": "Lantern Festival",
  "astral_projection": "Astral Projection",
  "windows_hotdog_stand": "Windows Hot Dog Stand",
  "the_cyanotype": "The Cyanotype",
  "ascii_wallpapers_snowfall": "Snowfall (ASCII Wallpapers)",
  "pink_hues": "Pink Hues",
  "ascii_wallpapers_windy_meadow": "Windy Meadow (ASCII Wallpapers)",
  "ascii_wallpapers_sakura": "Sakura (ASCII Wallpapers)",
  "midsummer": "Midsummer",
  "ascii_honu_lagoon": "ASCII Honu Lagoon",
  "solar_flare": "Solar Flare",
  "ascii_wallpapers_bamboo_grove": "Bamboo Grove (ASCII Wallpapers)",
  "ascii_hallows_eve": "ASCII Hallow's Eve",
  "ascii_wallpapers_autumn_leaves": "Autumn Leaves (ASCII Wallpapers)",
  "gemstone_glow": "Gemstone Glow",
  "ruby": "Ruby",
  "neo_tactical_archive_01": "Neo-Tactical Archive",
  "ascii_fireflies": "ASCII Fireflies",
  "chongqing_fog_city": "Chongqing Fog City",
  "molten_forge": "Molten Forge",
  "synthwave_1984": "Synthwave 1984",
  "bioluminescence": "Bioluminescence",
  "blue_lightning": "Blue Lightning",
  "entropy_data_storm": "Entropy Data Storm",
  "ascii_koi_pond": "ASCII Koi Pond"
 }
};
