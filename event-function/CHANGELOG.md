# Theme Designer Pro: release notes

What changed in each version of the [event function](README.md), newest first. The [Launcher](../launcher/README.md) keeps its own.

To see what changed in the code, open [the file's history](https://github.com/silentoplayz/theme-designer-pro-presets/commits/main/event-function/theme_designer_pro_event.py) on GitHub and pick a version. Open WebUI's own comparison stops at 5,000 lines, and this file has more than 19,000.

## 1.33.0 (2026-12-31)

Your themes, gallery and settings stay as they are. Paste the new file over the old one, as with any update. **From 1.31.0 or older,** read [1.32.0](#1320-2026-12-31) as well.

- **A Themes widget for Home.** People can put the community themes on their Home: a picture of each, where a click puts a theme on for them alone, and **Undo** brings back what they had. It needs Open WebUI 0.14.1 or later, and is there from the start. To do without it, turn off **Show Themes Widget** in the function's valves. Made after [Theme Gallery by zmnatz](https://github.com/zmnatz/open-webui-plugin-protocol)
- **Scheduled themes have a calendar.** **Schedule** in the header shows a month with your themes in it. Click a day or drag over several to put a theme there, and drag a theme to other days. Beside it is what comes next, with a switch to leave one out for a while.
- **Scheduled themes can repeat every day, week or month,** not only every year: a dark theme every evening, or another one every Friday. They keep their time of day when summer time begins.
- **Scheduled themes may overlap.** The rarer one goes on, so a holiday wins over a theme for every evening. Until now the second one was refused.
- **Another theme for a scheduled one:** click it and choose it, also to take a newer version from your gallery. Before, you had to remove it and add it again.
- **After a theme from a chat, open pages follow the next change at once.** For up to half a minute they could go on showing that theme.
- **The Docs say that neutral themes are allowed,** like a Christmas theme, as long as Open WebUI's name and logo stay as they are. Under every section there is now a link to support my work.

If you updated to 1.33.0 on December 31, paste the file once more. These came later:

- **Scheduled themes:** the form keeps your days and times right in other time zones, over midnight and on the 31st, and the theme that comes back keeps its own link to your gallery and its backgrounds.
- **On a phone** dialogs open inside the window, the keyboard no longer hides the field you type in, small buttons are easier to hit, and a tap brings up no tips.
- **With a keyboard or a screen reader** the focus stays where you were, Escape closes what is open, the arrow keys move between tabs, and changes are read out.
- **A gallery change that the server didn't take** is sent again. If that fails too, the designer names it, and the browser asks before you leave.
- **A draft too large for the browser** is kept without the copy of its CSS, or the designer says that only the open page has it.
- **The live theme stays linked to the right theme in your gallery** when the gallery changes while you have a draft.
- **Overwrite asks in red and Apply in blue,** and a theme with half an emoji in its CSS, or a file whose name ends in .JSON, no longer fails.
- **Seven switches for easier reading** in the Animation Settings of every gallery theme with an animation, once you've updated the theme: **Text Edge**, **Answer Band**, **Dim Pages**, **Dim Settings**, **Home Panels**, **Menu Fade** and **Solid Fields**. All of them start off in every theme, so you see the scene as it is, and you turn on what helps you read.
- **No more band down the middle of a theme, and no valve for it.** The newer scenes and oil paintings dimmed their picture behind the chat even with the **Calm Chat Column** valve off. Now nothing does, for themes you installed earlier too. The valve is gone: in its place each animation has a switch, **Calm Chat**, in its Animation Settings under **Easier reading**, once you've updated the theme. It starts off. If you had the valve on, switch it on in the themes where you want it.
- **The sort buttons are menus now,** with the orders of the website's gallery: **Name, A to Z**, **Name, Z to A**, **Newest First** and **Oldest First**. They are above Theme Gallery, Community Themes, and the lists of animations, CSS snippets and gradients. Presets from the website go by the day they came there, and your own count as newer.
- **The built-in gradients work in Light.** All twelve are dark, and Light has dark text, so it was hard to read. In Light they now go on in the same colors but pale, and their cards show them that way. Gradients you saved stay as you saved them.
- **The designer says when Open WebUI's own colors win.** Colors set under **Preferences > Colors** hide a theme's palette in that browser. A line at the top now tells you, with a button that removes them.
- **Gray Hue, Chroma and Lightness sliders say why:** every palette step is locked. **Unlock All** is right there.
- **Undo survives closing Settings.** Come back in the same browser tab, or reload the page, and your steps are still there, unless the theme was changed elsewhere meanwhile.
- **Export All Backups says what it leaves out,** with the number of your scheduled themes.
- **Dark and Light picked in the designer are the whole page's again** when you have a color of your own under **Preferences > Colors**. The page kept the color of the mode before, and **Preferences** could show that mode until you reloaded.
- **Community Themes has a filter** for the themes you've installed and those you haven't.
- **OLED and Her are gone from the list of theme updates** and from the Docs, as Open WebUI no longer has these modes. A theme you export no longer holds settings for them, and neither do the themes in the repository. Files that do can still be imported.

## 1.32.0 (2026-12-31)

The designer has a new layout that uses the whole window. Your themes, gallery and settings stay as they are. Paste the new file over the old one, as with any update. **From 1.30.0 or older,** read [1.31.0](#1310-2026-12-30) as well.

- **Scheduled themes.** With **Schedule** in the header, a theme from your gallery goes on for everyone at a time you choose, once or every year, and off again. Then the theme from before comes back by itself. If you change the theme meanwhile, yours stays, and you can still bring the other one back. More in section 14 of the Docs.
- **Animations can react to the AI.** A Canvas FX script can be told when the AI waits, thinks, uses a tool, writes or is done, and how much it writes. Never what it says. In the new **Word Rain**, every few letters fall as one bright drop, and in **Koi Pond** the koi circle while the AI thinks. **Play a Reply** in the Canvas FX tab tries it out without a chat, and such scripts have the badge **Reacts to AI**. How to write one is in section 12 of the Docs.
- **In a large enough window, the page no longer scrolls.** What a tab starts with stays in view, and galleries and long lists scroll in themselves. Community Themes shares the Themes tab with your gallery half and half, and Core Palette shows its four parts beside each other. This starts at a designer 1000 pixels wide and 940 high. In a smaller one the page scrolls as before.
- **The Core Palette tab has a new design.** The twelve steps are large color fields, with the hex value, lock, copy and reset below each, where there used to be a ramp and a second list of the same colors. The accents show their color large, and the contrast check shows real text on its background.
- **The Gradient tab shows the gradient beside its settings,** in a large preview that turns with the direction. Before, it was a thin strip and you had to scroll. A long list of colors scrolls in itself, so the sliders and buttons stay in view.
- **Animated gradients really move.** Until now a gradient swayed a little to one side and back. Now there are four motions that loop without turning back: **Drift** lets the colors wander, **Flow** streams them across the page, **Spin** turns them round, and **Breathe** lets them swell and shrink. With them come Duration, Range and Reverse, and the preview moves too. Themes and presets that were animated before drift now, a third as fast as they swayed. For people whose system asks for less motion, the gradient stands still.
- **Canvas FX has new gallery cards.** Each shows its animation in the colors of the mode on screen, and plays it while you point at it, with what the script says about itself below. For that the script runs in a sealed frame, without network or sign-in. A script that needs the page itself has no picture.
- **Style Overrides has new gallery cards.** Each shows its first rules, the colors in it, and the parts of Open WebUI it changes.
- **A panel beside each editor.** In Canvas FX it holds the Animation Settings, which are now always open. In Style Overrides it lists the parts of Open WebUI: a click adds a rule for one, or goes to the rule you have. The editors are narrower for it, and in a small window the panel is below.
- **A palette step shows its lock at once.** It was locked as soon as you changed its color, but showed so only after the next change, like a moved slider.
- **The hex code of an accent copies on click,** like those of the palette's steps.
- **Hue, Chroma, Lightness, Randomize and Extract are off while every palette step is locked,** since they would change no step. They say why when you point at them, and so does the line above the steps. Unlock a step to use them again.
- **The Docs use the whole window.** All sections are listed on the left, below the search, and the one you pick is on the right. **Export All Backups** and **Factory Reset** are always in view at the top, each with a short explanation and a link to more, instead of at the very end.
- **A table in section 26 of the Docs** shows what a backup holds and what it doesn't, for the export and for a copy of the server folder.
- **More tables in the Docs, in place of long text:** what each reset clears, Live next to Draft, the instance theme next to a personal one, the Canvas FX badges, dropped files, theme updates, the addresses, proxy settings and Redis. The gradient presets and the palette's steps show their real colors.
- **Section 27 of the Docs, about Open WebUI's license, is rewritten:** when its branding rules apply to you, a table of what a theme may change, and where to take care in the designer. It follows Open WebUI's guide as of December 2026, which now also rules out your organization's name or logo beside Open WebUI's own.
- **The code in the Docs is colored** and larger, in Dark and Light.
- **One Minify switch for CSS and JSON.** The three JSON windows had a Collapse button that did the same as Minify in the CSS window. Now all four have the switch.
- **From and To line up in the sync and update dialogs,** also where a switch stands below other changes.
- **Reset All asks as soon as a palette step is locked.** You choose whether locked steps keep their colors or go back to the defaults too. With every step locked you can also take off only the locks. Until now it left locked steps alone without saying so.
- **Text Contrast says what it measures against:** WCAG 2.2, text contrast, with the ratios that AA and AAA need.
- **Remove on installed community themes.** It takes a theme out of your gallery again, after a question. If you're using the theme, it stays on.
- **A Palette filter in the Theme Gallery.** It finds the themes that have their color palette on. Community Themes says so on its cards too.
- **Surfaces shows its layers in two columns.**
- **The Backgrounds tab has a new design.** Every place that can have a picture has a card with a small view of it, which shows the picture, its opacity and the dimming as you change them. Drop a picture on a card, or use its buttons. Before, it was a long list of small rows.
- **The CSS and Canvas FX editors grow with your code**, up to about half of the tab, or more where the presets leave room.
- **Switches, labels and buttons on all tabs have larger text.**

If you updated to 1.31.0 on December 31, you may have some of these new designs already. The motions came a few hours after the first 1.32.0, so if you have that one, paste the file once more.

## 1.31.0 (2026-12-30)

A theme you click goes on both modes, nothing you import goes live before you say so, and saved themes follow an update by themselves. Your themes, gallery and settings stay as they are. Paste the new file over the old one, as with any update.

Before you update:

- **From 1.28.9 or older,** read what to do before you update under [1.30.0](#1300-2026-12-28) as well. It needs Open WebUI 0.14.0 or later.
- **If your 1.30.0 is from December 27 or 28,** you also get what came under that number until the 29th: colored bars for the palette sliders, see-through canvases, accents that can color Open WebUI, and an end to themes that go away again.

After you update, load any page of Open WebUI as an admin. Your theme's CSS is then made anew with this version, and open pages follow. A personal theme follows with the next page its owner loads.

New:

- **A theme you click goes on both modes, Dark and Light.** Until now it changed only the mode on screen, so half of your users kept the old one. The switch **Themes on both modes** in the footer (it was called **Sync All**) turns this off.
- **Nothing you import goes live without a question.** A theme from a file or an address was applied to everyone at once, and so was the first theme of a backup. Now it goes into your gallery, and the designer asks whether to apply it.
- **Themes follow an update by themselves.** A theme's CSS is saved with it, so until now a fix in it reached a theme only once somebody opened that theme's designer, and a personal theme only once its owner did. Now the next page of an admin, or of the owner, makes the CSS anew from the saved settings, which stay as they are. CSS that a script of yours saved through the API is left alone.
- **The designer tells you when a newer version is out.** Admins see a bar in the instance designer, with links to the release notes and the file on GitHub. **Hide** puts it away until the next one, and the **Enable Theme Update Checks** valve turns it off.
- **A draft can be discarded,** with a button beside **Publish**. Switching from Draft back to Live asks first if the draft differs from the live theme.
- **Three new themes in the gallery:** Window Light, Sunroom 76 and Salt Flat. You find them under **Community Themes**, also without this update.

Easier to use:

- **Dialogs are much larger,** more so on a large screen, and their text with them. The updates of your themes have a wide window where the buttons stay in view.
- **What a theme's update changes is easy to see.** One click on **▸ Diff** shows it, with only the lines that are added or removed. One new line used to color everything below it.
- **An updated theme leaves the list of updates.** In the results of **Check for Updates** it stayed there with **Updated!** on it. Now the list holds only what is left to update, counts down, and says at the end how many themes were updated. An ignored update leaves the list too.
- **Sync says where it copies to,** such as **Sync Dark → Light**. A gallery theme you haven't changed brings its own version for the other mode, so its text stays readable there.
- **The Docs start with your first theme in five steps,** and can be searched.
- **Saving a theme asks for a name and a description.** The rest is folded away.
- **Easier to read.** Larger and darker text on the theme cards, and switches and sliders you can see when they are off.
- **Better on phones and tablets.** Larger buttons on touch screens, where the buttons on the cards now show, and a designer that scrolls in a low window.
- **Better with a keyboard and a screen reader.** The mode buttons work with the arrow keys, and screen readers hear the notices, the theme in use and a name for every editor.

Fixed:

- **Today's date in the calendar and the count on the bell are readable on a light accent,** with **Use accents in Open WebUI** on. They are black or white, whichever is easier to read.
- **A designer no longer reloads for nothing when it opens during a save.** This was rare: it could read the new CSS with the old settings, take that for somebody else's change, and drop a click made just before. This fix came a few hours after the first 1.31.0, so if you already have that one, paste the file once more.

## 1.30.0 (2026-12-28)

The function has been rewritten from scratch, for **Open WebUI 0.14.0 or later**, and many old bugs are fixed on the way. Your themes, gallery and settings stay as they are. Paste the new file over the old one, as with any update.

Before you update:

- **On Open WebUI 0.13,** stay on [version 1.29.4](https://github.com/silentoplayz/theme-designer-pro-presets/blob/4d0b494/event-function/theme_designer_pro_event.py). It has the rewrite too, and gets no more updates.
- **From 1.20.6 or older,** restart Open WebUI once after the update, so that pages which are open hear of changes.
- **With a Launcher from before 2.0,** update it too. Its links to a few colors change nothing any more, and the designer says so.

Your theme's CSS is made anew with an update (by itself since 1.31.0). Two kinds of themes can look different then:

- **Themes that set white or black under Manual Overrides.** Open WebUI 0.14 calls them `--app-base-0` and `--app-base-1000`. The old names, `--color-white` and `--color-black`, did next to nothing there, and the new ones lost to the palette. Now both work. They color the strongest text and backgrounds, and in Light, white is also the page's background.
- **Themes with a gradient and a Strength below 100.** Strength now fades all of a gradient, and at 0 there is none. A mesh kept its base color at any Strength, and the sidebar and the list in Settings took the gradient's darkest color even at 0. At 100 nothing changes.

New:

- **You can see what it does before you install it.** The file starts with a guide: every address it answers and who may use it, every file it writes, everything it keeps in the browser, and every other site it asks. A test compares the guide with the code and fails when they don't agree.
- **Pages load about half the CSS.** Before compression, a published theme has 45 KB on average instead of 87, and with every row of the Surfaces tab in use 164 KB instead of 454.
- **The designer no longer asks Google for its fonts,** which told Google the IP address of whoever opened it. Its text uses the copy of Inter that comes with Open WebUI, and code shows in the device's own font.
- **Accents can color Open WebUI itself.** Until now only a theme's animation and custom CSS could show them, so in many themes they changed nothing. Each accent now says what uses it. With **Use accents in Open WebUI** in the Core Palette tab, the first colors links, switches, checkboxes, the Send button and the focus outline, the second what is selected in the sidebar and in Settings, and the third marked text, quotes and lists. It is off in every theme until you switch it on, for each mode.
- **AI Consultant Model is a list.** It offers the models of your instance by name, where you had to type an ID before. An ID you typed stays chosen. If there is no model with that ID, the list says "(not available)".
- **OLED and Her are no longer sent to pages,** because Open WebUI 0.14 has neither mode. A theme keeps its settings for both, in the gallery and in its file, so that it still works on an older instance. The designer has buttons for System, Dark and Light.
- **The Show In Admin Panel setting is gone,** with the page it added. Open WebUI 0.14 has no such bar. The **Themes** tab in Settings is the way in.

Where animations run:

- **A new theme's animation runs in the app only,** not on the sign-in page, until you choose otherwise under **Shows on** in the Canvas FX tab. Themes you saved before keep their choice.
- **An imported theme starts the same way, and a notice says so.** That goes for a theme from a file, the clipboard, a link or an address, your own exports included. Themes published in this repository come in as they are, and so does a gallery backup from disk.
- **A theme update leaves your choice alone.** If the update brings a theme's first animation, it comes in as from an import.
- **Questions about a script now say when it would also run on the sign-in page,** before you apply a theme and before you update one.

Nothing gets lost:

- **A change made right before you leave or sign out is saved.** A slider, or text typed in an editor, needed up to half a second to be saved, and closing the tab or Settings in that time dropped it. If something still can't reach the server, the browser asks before you leave.
- **A change that the server refuses is kept,** like one that didn't get through: as a draft in the instance designer, and behind the **Retry** bar in the personal one. The message says why it was refused. Someone else who signs in in the same tab isn't offered your change.
- **Text you just typed stays** when you go on to another control or another mode. A repaint could replace it with the text from before.
- **A theme that the server has lost comes back more reliably.** Every browser keeps a copy of the theme, and the designer saves it again when the server's files are gone. That worked only if the designer was the first page opened. It works for personal themes too now, and the designer says so when it brings one back, since a browser's copy can be older than the theme that was lost.
- **Backups hold the theme in use.** The backup before a Factory Reset and **Export All Backups** had your galleries only. Now the file with your themes starts with the theme in use, and with your draft or an unsaved theme if there is one. Uploaded pictures and the settings of the Backgrounds tab aren't included, and both dialogs say so.
- **A Factory Reset stays.** Another open designer, or a browser that still had a copy, could bring the old theme and gallery back. The same goes for **Use instance theme**. Both delete your uploaded pictures too now, which used to stay on the server.
- **Opening your personal designer no longer gives you a theme of your own.** With **Enable Auth Page Theming** off it did, and you stopped following the instance's theme without having changed anything.

In the designer:

- **Hue, Chroma and Lightness have colored bars,** as in the Studio on the website. Each shows what it changes, and Chroma and Lightness do so in the hue you picked.
- **Animated gradients move on their cards** in the Gradient tab, so you see what they do before you pick one. They keep still if your device asks for less motion.
- **Ctrl+Z and Ctrl+Y work right after you used a slider, a switch or a color field,** and one press takes back one change. Undo starts greyed out, where the first two presses used to do nothing. A double-click that resets Hue, Chroma or Lightness can be undone too.
- **The Themes tabs in Settings open at full size at once.** In Firefox, their text, buttons and cards grew into place each time.
- **Two open designers no longer fight over a theme.** With one open in a second tab, every change of yours was followed by that tab's older version: a gradient you had just switched off flashed up again, a gradient set to **Sign-in only** stayed on every page, and the instance theme covered people's own themes for up to half a minute. Now a designer sends nothing until you change something in it, and pages follow only the latest change.
- **The old Theme Designer Pro Tool no longer takes your theme off.** Its script, which it writes into Open WebUI's `index.html`, puts the instance theme on every two seconds: a personal theme, or any change to one, was gone again after a moment. The script even outlives the Tool. The function now takes it out, and looks again with every page. Earlier versions did so once per start, and the first 1.30.0 not at all.
- **A cache in front of Open WebUI no longer brings the old theme back.** A CDN or proxy with a rule that keeps every `.css` file answered pages with the theme from before a save, for as long as it kept the file: a change you made in a **Themes** tab showed for a moment and then went, although it was saved. Pages now notice an old copy and ask past it. Leave the function's paths out of such a rule all the same ([README](README.md#-installation), under Caches), or pages go on with the former version of its script after an update.
- **Tabs drawer in the Surfaces tab works.** On a narrow screen the drawer stayed solid at every setting.
- **"Shows on" works at once** on the pages you have open, not only after the next load.
- **Many open tabs no longer slow Open WebUI down.** Over plain HTTP a browser allows six connections to a server, and every tab held one or more for hearing of theme changes. A tab in the background now gives its own back after ten seconds, and catches up when you return to it.
- **The palette starts as Open WebUI's own colors,** so switching on **Core Palette** changes nothing by itself. Dark used to turn slightly lighter. The two darkest grays, `--app-base-900` and `--app-base-950`, are now slightly darker in every theme that doesn't set them, as they are in Open WebUI since 0.14.
- **Reset Mode and Global Reset switch the palette off** along with everything else. The first change to a slider or a color switches it back on.
- **Your own theme no longer shows through the admin designer in Settings.** An admin with a theme of their own saw both at once. Now it shows the instance theme alone, and a draft without the published theme behind it.
- **The designer no longer reloads for nothing** when you change something right after it opens, or after Redis was away. With several workers, a designer that missed a save in that time reloads when the next one opens.
- **An update asks before it replaces accents you changed,** and leaves a palette alone that you copied from another mode.
- **The Tab key gets into the designer in Settings,** and a search in Settings no longer closes it.
- **Messages show in front of the Docs and of dialogs,** and long ones are no longer cut off.
- **An import names the files it left out** and why. A file that was too large was called "Already in library", and a broken one beside a good one wasn't mentioned.
- **The contrast report rates the colors people really get.** With the palette on it counted Manual Overrides of the palette's own steps, which have no effect then. It now tells you so.
- **The "Follows Theme" badge** is only for animations that draw in the theme's colors.
- **Random gives a mesh gradient a nearly black base,** as it was meant to. Two out of three were clearly colored.
- **When a proxy answers the AI Consultant with a page of its own, your colors stay.** It took hue, chroma and lightness out of every mode you had chosen.
- **Enable Canvas API Access now begins with "Off is no lock"** and says what a script can still reach. Nothing about the setting itself changed.

On every page:

- **No more flicker for people with a theme of their own.** Every page that loaded showed them the instance theme's colors first. Now it has theirs from the start. For this the server sets a cookie, `owui_tdp_own_theme`, in the browser of anyone with a personal theme. The README says what is in it.
- **A theme goes on in one step.** The page around the designer and your other tabs got its colors at once, and the animation, custom CSS and see-through panels up to two seconds later. The animation also started twice in Settings.
- **Canvases show the theme.** In Dark, a layer of gray lay over the animation, gradient or picture behind a canvas, and with neither of them the canvas stayed gray whatever the palette was. The same goes for the overview of a chat. Boxes on a canvas stay solid, so that their text can be read.
- **A person's own Theme Colors in Open WebUI win over every color that Manual Overrides set.**
- **A theme's custom CSS goes when the theme does.** Open pages kept the rules of the theme they were loaded with until their next reload.
- **Composer in the Surfaces tab colors the message box alone,** also in a chat opened as a tab and in a note, where Open WebUI's dev version after 0.14.3 showed it as a square behind the box and the row below it. **Cards and panels** reaches the messages waiting above the box there again.
- **Surfaces show in the app** when both the animation and the gradient are set to **Sign-in only**.
- **An animation that fails right after its start rests** until its mode gets another one, or the page is loaded again. It was started again with every repaint.
- **A proxy's sign-in or error page is no longer taken for the theme.**

In a chat, with the Launcher:

- **Undo works for a theme that a chat applied to Dark and then to Light.** Each card takes back its own mode only. **Undo** can't take back a theme that was applied before the update. It says so and changes nothing.

For admins:

- **The README and the in-app Docs are up to date again.** They also say what a hardened server has to allow for the designer to open in Settings and to load Community Themes, and that several servers must share `DATA_DIR/theme`. For nginx they name `proxy_set_header Host $http_host;`, since Open WebUI 0.14.2 and later compare the port too.
- **They no longer say that changing color palettes is permitted.** Open WebUI's license doesn't mention palettes, and its guide lists changing the color scheme to your own branding as not allowed without an enterprise license.
- **Installing under another function ID after deleting an older copy opens the new designer.** The deleted copy's designer went on answering until Open WebUI was restarted.
- **A worker keeps its settings when the database doesn't answer for a moment.** It went back to the defaults until its next event.
- **Uploaded pictures answer `HEAD` requests**, as the other addresses do.

Smaller fixes: the animation, snippet or gradient in use keeps its mark when you delete another one. A gradient that differs only in its settings is imported. A gallery stays empty once you deleted its last animation. Palette steps from a theme file stay when you move a palette slider. A background picture without a strength shows fully in the designer, as it does on pages. The numbers on light palette steps are dark. A theme without a name is called "Unnamed" and no longer "undefined". A Her mode at lightness 0 comes back from a backup as it was.

If you need to go back, paste 1.28.9 over it. Your themes and gallery stay.

## 1.28.9 (2026-12-26)

This release fixes two bugs that could do real damage, so please update even if you haven't run into them.

- **A saved file that can't be read for a moment is no longer replaced.** If Open WebUI couldn't read the saved theme just as an admin opened the designer, for example because a network drive was away for a second, the designer opened on its default theme and saved that over everyone's. If it couldn't read the gallery, all your gallery themes and presets were replaced by an almost empty gallery, right then or with your next change to it. Opening the page was enough, without a click. The same could happen to a personal theme and its gallery. Now the designer doesn't open at such a moment. A short page says that the saved theme or the gallery can't be read right now, and your files stay as they are. Reload it a moment later. If the page stays, Open WebUI's log names the file.
- **Changing Designer URL no longer takes Open WebUI's own pages away.** With **Designer URL** set to `/` and then to something else, all of Open WebUI's pages were gone until a restart. From Open WebUI 0.14.0 on, most of its API went with them, so you couldn't even change the setting back. An address Open WebUI uses itself, such as `/api/v1/models`, stopped working as soon as you saved the setting. Now a change only moves the designer. At an address Open WebUI uses itself, Open WebUI goes on answering instead of the designer, so pick another one.

The update can't bring back a theme or gallery that was replaced earlier. If you have a backup of `DATA_DIR/theme/`, you can restore it from there.

## 1.28.8 (2026-12-25)

- **A theme you apply from the chat is now in your gallery.** If your gallery already had themes, it was usually left out, and your theme was linked to another gallery theme, whose updates it then got. This has happened since 1.17.0. If you applied a theme from the chat before, open that chat in a new tab and click **Apply theme** once more, which puts both right. After 30 days that button no longer works, so ask for the theme again then. **Undo** still brings back the theme you had, and the new one stays in your gallery.
- **A gallery dialog stays with the theme you opened it on.** If an install or import finished while Apply Library Theme, Edit Theme, Overwrite or Delete was open, the button could change or delete the theme next to it. An imported theme could end up linked to the wrong gallery theme in the same way. Now each acts on its own theme, and if that theme is gone, nothing changes and the page says so.
- **Opening the designer no longer undoes what someone else just saved.** The designer saves its theme and gallery once as it opens. If its fonts loaded slowly, that could put back the theme and gallery from a few seconds before. Now the newer ones stay, and the designer reloads to show them.
- **A dialog you leave open no longer brings back an older theme.** The designer waits for you to close it before it shows a theme someone else saved. Until then, a switch between light and dark or a click in the dialog could put your older theme over theirs. Now theirs stays. **Save as New Theme** still saves yours, at the end of the gallery. Delete, Apply Library Theme, imports and the resets change nothing then and say so. Try again once the page has reloaded.
- **A theme you apply while someone else changes the gallery is no longer linked to the wrong gallery theme**, whose updates it then got. It has no link now, until you apply it again from the gallery.
- **A designer that is open alone no longer thinks someone else saved.** If the server's first message came late, right after the designer had saved on opening, it named the older version. The page could then reload for nothing, put a new theme at the end of the gallery, or lose a change to the gallery.
- **An install, import or update that is cut off now says so**, when the page reloads to show someone else's change before the download is done.
- **Smaller fixes:** Delete All Themes no longer leaves old links behind, Diff in the list of updates compares with the right theme, and a theme installed while files are being imported is no longer lost.

## 1.28.7 (2026-12-25)

- **Your gallery changes no longer undo someone else's.** With a dialog open or a download running, the designer waited to reload for a gallery change made in another tab, then saved its older gallery over it. That went for deleting, editing, saving, overwriting, importing, installing from Community Themes and a reset with a backup. Even opening the designer at that moment could do it, which 1.28.8 fixes completely. Now the other change stays and yours is left out. The reloaded page says so, and you can make your change again there.
- **Update All sticks to the list you started it from.** With **Check for Updates** pressed again while it ran, it could update a theme you hadn't picked, or skip some of those you had.
- **A theme that was just updated isn't offered again** in a list of updates made while its update was still running.

## 1.28.6 (2026-12-25)

- **The sidebar is solid again on Open WebUI 0.13.4.** Since 1.23.0, a theme from the designer left the open sidebar and the page behind it without a color there. On a phone the chat showed through the sidebar, and on a wider screen the sidebar lost its own shade. Both have the theme's colors again. On Open WebUI 0.13.5 and later nothing changes.
- **On 0.13.4, open the designer once after updating.** That writes the saved theme again with the fix, with nothing to change first. If the designer opens in Draft, click **Publish**. A personal theme gets the fix when its owner opens their own **Themes** tab.
- **Update All leaves out the updates you ignored.** After **Ignore** on an update in the list, **Update All** installed it all the same.

## 1.28.5 (2026-12-25)

- **A theme update asks before it switches on parts you left out.** Apply Library Theme lets you take only some parts of a theme, its palette without its Canvas FX script and custom CSS, for example. Until now, the next update of that theme replaced the whole mode, so those parts went live without a question. The update now lists them, with the modes they're in, and asks whether to use the theme's version. **Keep as they are** leaves them alone and installs the rest. It asks on every way to install an update, Update All included, and also about parts you changed yourself since you applied the theme, which an update used to overwrite. A theme you applied whole updates as before.
- **An update always goes to its own theme.** The designer remembered a theme by its place in the gallery. When a theme was installed above it while the check for updates was on its way or its results were open, the update replaced the theme that had taken that place. It now finds the theme itself.
- **An update no longer undoes a gallery change from another tab.** With a question open, the designer waited to reload for a change made in another tab, then saved its older gallery over it. The update is now left out, the page reloads with the other tab's change, and says so.
- **Questions come one at a time.** Clicking **Update** on two themes in quick succession could bring up two questions at once. Only the second was on screen, and its button answered the first. Each is now asked and answered on its own, and the second click of a double click no longer answers the next one.
- **Sync leaves off what you left out of a gallery theme.** With the same gallery theme in two modes, **Sync** copied the theme's own version of every part, whatever the current mode had. A Canvas FX script or custom CSS you had left out went live in the other mode, and an accent or palette variable you had changed since wasn't copied, though the dialog said In Sync. Now only the parts that are still as the theme made them come from the theme. A part you left out or changed comes from the current mode, and the dialog marks what will change. A changed accent takes the whole palette with it, so untick **OKLCH Palette** to keep the other mode's colors.

## 1.28.4 (2026-12-25)

Security fixes, please update.

## 1.28.3 (2026-12-19)

A pass over everything Open WebUI changed from 0.14.0 through 0.14.3.

- **The AI Consultant works again on Open WebUI 0.14.0 and later.** Open WebUI renamed its Task Model to the System Model, and the consultant only knew the old name. With its own model valve empty, it found no model and answered that none was set. It now asks the System Model, uses the System Model's parameters, and loads Open WebUI's model list itself when no page has loaded it yet. Older releases still use the Task Model.
- **Personal themes and the designer work with `ENABLE_BEARER_SESSIONS` off.** With that setting off, Open WebUI takes a browser's sign-in only from its cookie, but the function passed the cookie on as if it had come in a header, so every signed-in route answered 401. The function now leaves the cookie for Open WebUI to read.
- **A code block's header keeps its fill.** Since Open WebUI 0.13.5 the header that stays on top while a code block scrolls is drawn with a new color class, which a background picture, gradient or Canvas FX theme cleared. It's opaque again, so code doesn't show through it.
- **The MFA QR code keeps its white backing** on a page with a background picture, so authenticator apps can scan it.
- **No Her tab on Open WebUI 0.14.0 and later.** Open WebUI removed Her mode in 0.14.0, so the designer hides its tab there, as it does OLED Dark's. A theme keeps its Her settings for older releases.
- **Light-mode background pictures match the chat again.** Open WebUI 0.14.0 dims a chat's background picture more in light mode. Page and sign-in pictures now use the same dimming, so a picture looks the same on every page.
- **The device approval page isn't treated as the sign-in page.** Open WebUI 0.14.2 added `/auth/sessions/...`, where a signed-in browser approves a new device. It now shows the signed-in theme.
- **A single canvas or artifact shows the Library picture**, as a single note does.
- **A page opened as a tab beside a chat shows its own picture.** Since 0.14.0 Notes, Workspace and the other pages can open as tabs next to a chat, and the address stays the chat's while one is in front. The theme went by the address, so it showed the chat's background behind the page. It now reads which page each tab shows from the tab layout Open WebUI saves, and shows that page's picture while its tab is in front.
- **Teams gets a picture row.** The Backgrounds tab has a new **Teams** row. A team's page is a chat's main tab, so without a Teams picture it now keeps the chat's own background, which the theme used to hide there.
- **A folder's fade reaches the chats inside it.** A chat opened from a folder shows the folder's background, but its address is the chat's, so the fade set for that folder only worked on the folder's own page. The theme now looks up each faded folder's picture and fades it wherever it shows.
- **A personal theme survives the sign-in cookie running out.** Since 0.14.2 the browser drops Open WebUI's 15-minute access cookie until Open WebUI renews it. A browser coming back after that, the next morning say, asked for its personal theme without a sign-in, got an empty answer, and showed the instance theme instead, deleting its own copy. The personal routes now answer 401 then, and the page keeps the personal theme on screen and asks again once Open WebUI has renewed the cookie. Background lookups retry the same way.
- **A chat opened as a tab keeps its composer's look.** Chats beside the main chat use their own element ids, which the theme's transparency and Surfaces rules didn't know, so with a gradient or Canvas FX a divider in their composer lost its fill. They're treated like the main chat now, a note's chat included.
- **Surfaces' Dialog fill skips a phone drawer's backdrop.** A drawer swiped in on a phone draws its own backdrop, which got the dialog's fill.
- **Surfaces' Buttons fill skips 0.14's black and white action buttons,** such as the round one in the Workspace model editor, whose text then sat on the button fill.
- **Show In Admin Panel** now says it does nothing on Open WebUI 0.14.0 and later, which have no Admin Panel top bar. The **Themes** tab in Settings is the way in there.
- The cross-origin notes in the designer's Docs now say that since 0.14.2 Open WebUI itself refuses a write sent from another site.

## 1.28.2 (2026-12-18)

- **A Canvas FX animation no longer runs twice on the Themes page.** The designer in Settings' Themes tab and on the Admin Panel's Themes page is see-through, and it started its own copy of the theme's animation over the one the page behind it was already running. A Koi Pond set to 3 koi showed 6. The designer now leaves the animation to the page behind it. It still draws one of its own while you edit a script the page isn't running, such as a draft, and stops again once the page runs the same script.
- **The Library shows the Notes picture.** Open WebUI 0.14.2 moved Notes into a new Library page, which the Backgrounds tab didn't know, so it showed no picture. The Library now shows the picture set for Notes, and that row is called **Library (Notes)**. A picture you set before keeps working, and a single note still shows it.
- **Tasks gets a picture of its own.** The Backgrounds tab has a new **Tasks** row for Open WebUI's Tasks page, its Assigned and Created tabs, and a single task.

## 1.28.1 (2026-12-18)

- **Themes reach every page again on Open WebUI 0.14.2 and later.** Open WebUI now keeps its sign-in in a cookie that page scripts can't read, instead of in the browser's storage. The function looked for it there, didn't find it, and treated every page as signed out, so a personal theme showed only in the designer. It now asks Open WebUI who's signed in, so a personal theme applies on every page, follows a sign-in without a reload, and live saves reach open tabs. Older Open WebUI releases work as before.
- **Canvas FX API access, explained for 0.14.2.** On Open WebUI 0.14.2 and later, scripts can't read the sign-in at all, so `env.authToken` is always empty, even with **Enable Canvas API Access** on. A script that calls the API sends `fetch(url, { credentials: 'include' })` and gets the viewer's sign-in cookie from the browser. The valve can't block that for a script that runs on the page. Only an isolated script is cut off. The valve, the README and the designer's Docs now say so. Living Water already works this way.

## 1.28.0 (2026-12-12)

- **Open pages follow a slider while it moves.** A slider saves only once it stops, so Settings around the designer and other open tabs showed the change late. The Core Palette, Gradient and Surfaces sliders, and the Surfaces switch, now repaint those pages as they move, ahead of the save. A save that lands after the slider has moved on no longer snaps them back, and a save that fails puts them back on the saved theme. A theme saved by an older version picks up the Gradient and Surfaces part on its next save.
- **A page's picture is fetched once.** A picture uploaded for a page on the Backgrounds tab was downloaded again each time you came back to that page. It's now kept while the theme uses it.
- **Nothing of the chat shows through Settings.** With a gradient on, the buttons under a chat's last answer could show through Open WebUI's full-screen Settings page. The chat behind Settings is now hidden completely.
- **The designer fills Settings.** In Settings' Themes tabs the designer was held to a narrow column. It now takes the full width beside Settings' own tab list.
- **The community gallery isn't boxed in.** Community themes sat in a short scroll box inside the page. The gallery now shows at full height and scrolls with the page.
- **Saving the function's code reaches every worker.** On a setup with Redis and several workers, saving new code in the function editor now reloads it on every worker, as a valve change already did. A worker no longer reloads on its own message, and stored valves that no longer fit the function's settings fall back to the defaults instead of stopping the reload.

## 1.27.0 (2026-12-03)

- **A picture for each page.** The Backgrounds tab had one **Other pages** picture for every page without a chat. It now has a row per page: **Workspace**, **Notes**, **Calendar**, **Channels**, **Settings**, **Automations** and **Playground** each take their own upload, the Chat Background Image, or nothing, with their own strength slider. A theme saved with the one Other pages picture carries it over to each page it showed on, and an uploaded picture is deleted only once no page uses it.
- **Themes reach Open WebUI's new Settings page.** On Open WebUI's dev branch, Settings is a full-screen page. Canvas FX and gradients now show behind it instead of the chat page, its tab list keeps the sidebar's backdrop, and the designer in its Themes tabs has square corners.
- **The sliders are smooth again.** The Core Palette's Hue, Chroma and Lightness sliders, and the Gradient and Surfaces sliders, lagged behind the pointer. On every tick the loader re-ran a cleanup of the retired hue-rotate rules that backtracked through every selector in the theme, about 10ms on a full theme, and it grew slower with each release as the CSS grew. It now scans the CSS once, with the same result, and the Canvas FX gallery no longer re-reads every script on each tick.
- **Turning the function off and on works on Open WebUI's dev branch.** Open WebUI renamed `function.disable_started` and `function.enable_started` to `function.disabling` and `function.enabling`, so the function missed both and kept its theme on screen after being turned off. It now listens for both names.

## 1.26.0 (2026-11-25)

- **Surfaces starts from a look.** The tab opened on nine rows of greyed-out sliders, some showing values like 5% and 8px that did nothing while it was off. It now opens on four looks with a preview of each: **Solid** (Open WebUI's own look, the switch off), **Frosted**, **Glass** and **Clear**. One click sets every layer and turns the switch on, and menus and dialogs stay the most solid in each so their text reads. The sliders appear under **Fine-tune each layer** once a look is on, and moving one shows **Custom**. A look is one Undo step and saves nothing new, so themes and theme files are unchanged.
- **Preview a Community Theme before installing it.** Each Community Themes card has a **Preview on the gallery site** link that opens that theme's live preview on the [preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/) in a new tab, Canvas FX and gradient included, so you can see it before you install it.
- **Pictures, Surfaces and theme-following animations work on Open WebUI 0.13.4 again.** Since 1.23.0 their colors read Open WebUI's `--color-base-*` scale, which only exists from 0.13.5, so on 0.13.4 the browser dropped them: the Other pages, Chat Background Image and sign-in pictures didn't show, the Surfaces fills didn't apply, and Canvas FX scripts that follow the theme drew in grey. Each now falls back to the grey scale where the base scale is missing, as Open WebUI itself does.
- **Rough edges smoothed.** Canvas FX and CSS gallery cards show what they hold, such as "WebGL · Worker · Follows theme · 214 lines" or "12 rules · 40 lines", instead of an empty bar. Every tab's title sits at the same height and the same distance from what follows, the Custom CSS and Canvas FX editors included. On a phone, **Shows on** takes a row of its own instead of breaking or running off the edge. The empty Theme Gallery points to the **+** button and the Community Themes below it, not to a Snapshot button that doesn't exist. Selective Sync leaves out OLED where Open WebUI has retired it and keeps its buttons apart from the list scrolling above them. The AI Consultant's switch reads **Change only Dark** (or the mode you're editing), and the Save dialog's **Target Open WebUI Version** suggests the version your instance runs.
- **The designer's notices stay clear of its buttons.** A notice such as "Theme applied!" was centered on the footer, where a wide row of buttons on the left, as in Settings, ran under it, Undo and Redo included. It now sits in the free space between Undo and Redo and the Live/Draft switch, and floats just above the footer when that space is too narrow.

## 1.25.1 (2026-11-25)

- **No more OLED tab on Open WebUI 0.13.5 and later.** Open WebUI 0.13.5 retired OLED Dark: it turns a saved OLED choice into Dark with the user's own Theme Colors set to black and white, and a user's own Theme Colors hide the palette from them. Clicking the designer's OLED tab in Live mode saved that choice, so on the next page load the admin lost the instance theme's Dark palette. From 0.13.5 the tab is hidden and the designer never switches anyone to OLED; on older versions nothing changes. A theme's OLED settings are kept for older instances and theme files.

## 1.25.0 (2026-11-25)

- **Lightness keeps text readable all the way up.** It used to slide the whole palette, so above about 55% Dark's body text fell below 4.5:1 contrast and at 100% every step was the same off-white. Up to the 20% default it still slides the palette, so themes at or below it look the same. Above it, the lightest step stays put and the rest close in on it: Dark's background reaches 45% at most, with body text at about 7:1, and Light's darkest text stays at about 12:1 on white. Themes saved above 20% get the same background lift with better separation between text steps.
- **One Shows on choice per part.** The Core Palette, Custom CSS, Canvas FX and Gradient each had **Show on Auth Pages** and **Only on Auth Pages** switches, the second only working with the first. Each now has **Shows on: App, App + sign-in or Sign-in only**. The same two settings are saved, so nothing needs migrating.
- **Animate keeps the whole gradient on screen.** It drew the gradient three times the page's size and slid it around, so only about a third of the stops showed at once, and an animated mesh showed mostly its left-hand points. Now a linear or conic gradient's direction swings 20° each way, a radial's center drifts, and each mesh point drifts near where you placed it. Browsers without CSS `@property` show the gradient still. The gallery site's previews animate the same way.
- **The System button says what it edits.** System follows your device, so it edits Dark or Light, which the highlighted mode beside it shows. Its tooltip and screen reader label now say which in words.
- On narrow screens, a section's switches and its **Shows on** pills wrap under its title instead of running off the edge.

## 1.24.0 (2026-11-25)

**Strength replaces Color Intensity on the Gradient tab.** Color Intensity pulled every color toward a flat middle gray, so lowering it dulled the gradient and 0% left solid `#808080` in every theme. **Strength** sets how strongly the gradient shows instead: below 100% each color fades toward what lies behind it, the page's own background (`--color-base-900` in Dark and OLED Dark, `--color-base-0` in Light and Her), or a mesh's base color. At 100% the colors show exactly as picked, and at 0% only the background is left. The sidebar and top fade tints made from the gradient's darkest color fade with it.

**It starts at 100%.** The default was 85%, so a gradient that never set the slider now shows its colors as picked, and so do the 12 built-in presets. A theme saved below 100% keeps its value, now as a fade into the background instead of toward gray. The setting keeps its saved name, `gradientIntensity`, so nothing needs migrating. The gallery site's previews and the Studio use Strength too.

**Fixes:**

- A side chat's message input takes the **Message input** row of the Surfaces tab, like the main chat's.
- The Chat Background Image stays in chats. Calendar, Notes, Workspace and the other pages Open WebUI opens as tabs open inside the chat, and the chat's own picture stayed drawn behind them: it covered the **Other pages** picture, and showed on those pages when no Other pages picture was set. Those pages now show their **Other pages** picture, or none.

## 1.23.0 (2026-11-22)

**The palette now drives Open WebUI's base color system.** After 0.13.4 every grey, white and black in Open WebUI's interface is a `base-*` class reading `--app-base-0` to `--app-base-1000`, mixed by default from two seeds, `--app-bg` and `--app-fg`. Each mode's palette now sets that scale and its seeds instead of overriding Tailwind's `--color-gray-*`. The two new ends follow the palette the way Open WebUI mixes them: `base-0` is the light end (the background in Light, the brightest text in Dark), and `base-1000` the dark end (black in Light, the background 60% toward black in Dark). So the white panels and black buttons that a theme couldn't reach before now take its colors too.

**A user's own Theme Colors win.** Open WebUI lets each user pick a background and text color in Settings > General. While they have one for the mode in view, the palette steps aside and Open WebUI mixes the scale from their colors; the theme's accents, Canvas FX, gradient and custom CSS still apply. This is also how Open WebUI now gives OLED Dark its black background.

**With the palette off, a mode sets none of the scale,** so Open WebUI's own colors show, a user's Theme Colors included.

**Theme CSS that reads `var(--color-gray-*)` keeps working:** the palette sets those names to the same steps. New theme CSS can read `var(--color-base-*)`. A Manual Variable Override written as `--color-gray-900` sets `--app-base-900`, and the step labels in the Core Palette copy `--app-base-*`. Saved themes keep their stored names, so nothing needs migrating.

**The Canvas FX palette** reads the base scale from the page, adds `'0'` and `'1000'` to `ramp`, and gives Light the page's `base-0` as `background`.

**The Surfaces tab drives every transparency.** The **Sidebar Transparency** and **Overlay Transparency** valves are gone. With a mode's **Surfaces** switch off, the sidebar, menus, dialogs and the fades keep Open WebUI's own solid look; turn the switch on to set each layer's opacity and blur. A theme that relied on the valves turns solid until you do. The old settings map to these rows:

| Old valve setting | Surfaces rows |
|---|---|
| Sidebar Transparency `translucent` | **Sidebar** 20%, blur 20px |
| Sidebar Transparency `transparent` | **Sidebar** 0%, blur 0px |
| Overlay Transparency `translucent` | **Menus and tooltips** and **Dialogs** 25%, blur 20px, **Top fade** 0% |

In Settings, the designer's own page is now always clear, so the dialog behind it shows as the **Dialogs** row draws it.

**Turning Surfaces on changes nothing by itself.** A row still at its defaults writes no CSS, so Open WebUI keeps its own look for that layer until you move one of its sliders. Before, switching Surfaces on repainted the sidebar, message input, menus, dialogs and the backdrop with the theme's colors even with every slider untouched.

**Reset all.** A **Reset all** button beside the Surfaces switch puts every slider in the mode back to its default in one step, which Undo takes back like any other change. It is greyed out while the switch is off or nothing has moved.

**Personal themes and Auto Sync start on.** **Allow Personal Themes** and **Auto Sync** now default to on. An instance that saved its valves keeps the values it saved.

**Fixes:**

- The dimming over the Other pages and Sign-in page pictures uses the strengths Open WebUI lays over a chat's background image, so the shared **Dimming** looks the same on every page.
- The Sign-in page picture shows again. Open WebUI changed the color classes of the sign-in page's backdrop after 0.13.4, and the picture was drawn on the old ones.
- The live reload is up to the shared protocol's version 2, so a function that is being turned off no longer switches itself back on from an event that was already on its way.

## 1.22.0 (2026-11-22)

Paste it in and save.

**A save the server doesn't take is never lost and never sent over someone else's.** If a save fails, or you edit while the function is off, the designer switches to Draft mode and keeps your change there until you press Publish. Nothing is sent again on its own, so another admin's newer save can't be overwritten behind their back. Leaving the page with a change held asks first, and a reload brings it back. Personal themes have no Draft: a failed save waits behind a Retry button, which checks that nothing newer was saved elsewhere before it sends. If another designer saves the gallery while yours is in Draft, gallery saves pause until you reload. A save the server refuses outright, such as one that is too large, says why.

**Saves can't be forged from another site.** Every route that changes something (saves, personal saves, the AI Consultant, picture uploads) now refuses a request a page on another site sends with your sign-in, which Open WebUI's default CORS setting let through. Over plain HTTP behind a reverse proxy, keep `proxy_set_header Host $host;` or set `WEBUI_URL`, or saves answer 403.

**Install links get the chat check.** A theme that arrives through a `#tdp-import=` link, which a chat model can write, may only use quoted data URLs in its custom CSS and manual overrides, the same rule as a chat-applied theme. Themes you import from your own files, paste, or load from an address you type stay unrestricted.

**Fixes you'd see:**

- The sign-in page keeps Open WebUI's backdrop when no background shows through it, and with **Enable Canvas FX** off no page ships the canvas's see-through rules. Themes saved before this version keep the old behavior until they're saved again.
- Opening the designer in a browser whose storage is full, such as an iPhone home-screen app, no longer saves the designer's defaults over your theme. Every save now sends the theme the page holds, never a copy read back from the browser's storage.
- Under Surfaces, every tab looks like the page or chat it shows. From 768px wide a new chat, Files, a file, a terminal, Notes, the calendar and workspace show the background, alone or in a split view, instead of a solid fill, and a file's code editor clears with the rest of the page. **Cards and panels** and **Buttons** reach the cards and buttons of pages open as tabs, such as the calendar grid, at every width. The **Side panel** row is now **Tabs drawer**: it sets the drawer tabs open in below 768px wide.
- The uploaded Other pages picture shows even when Open WebUI's sign-in cookie is missing.
- A gallery file that can't be read is kept aside as a `.corrupt-<date>-<time>` file, and the next designer you open names it, instead of the gallery starting empty and overwriting it.
- Remote themes, the catalog and update checks stop at 2 MB as they download and give up on a host that doesn't answer for 15 seconds, so Check for Updates always finishes.
- Imports skip a broken entry and import the rest, and every summary says how many were skipped. A preset without a name gets one, and a theme without a name exports.
- Old single-palette themes are recognized the same way everywhere, keep their chroma, and are found as duplicates. A theme with modes is never treated as one.
- Install All shows only when there is something to install, Update All says it asks once for the batch, and the Canvas FX badge shows **Isolated Frame** for isolated scripts.
- Conic gradient presets pass the preset validator, and pasting a gradient backup offers to import it.
- Every slider and icon button has an accessible name, tooltips show when you Tab to a control, and closed search boxes are skipped by Tab.

**With several workers,** a worker that hears about another's save rebuilds the theme off its event loop before telling its pages, and a burst of saves costs one rebuild per batch.

**Changes in behaviour:**

- Edits made while the function is off now wait as a draft until you Publish, instead of publishing when the function is turned back on.
- Undo of a chat theme applied over a saved theme the designer couldn't read refuses instead of saving the designer's defaults.
- A save whose `state` or `library` isn't a JSON object answers 400.

## 1.21.0

Paste it in and save. **This version needs Open WebUI 0.13.4 or later**: the code that kept older versions working is gone.

**Fixes that could lose or break a theme:**

- **An unreadable saved theme stays on the server.** The designer used to open on its defaults and save them over everyone's theme. It now opens in Draft mode with a warning, and the server refuses a saved state that isn't a theme.
- **A save that fails partway serves nothing half new.** The CSS and the saved state are written together, so a page never gets new CSS with the old state.
- **Undo keeps an edit you're still making.** Undo during a slider drag, a colour wheel or a gradient stop edit used to drop that edit and the step before it. Another designer's save no longer reloads this one while you type.
- **Reset Mode and Global Reset keep your uploaded pictures** in Draft mode, and Undo brings them back.
- **Importing a revised theme works.** A theme that differed only in a few settings was skipped as a duplicate.
- **A library backup with a broken entry imports the rest.** A theme without a Light mode no longer leaves the designer throwing on every repaint.
- **One bad byte in a saved file no longer blanks the page.** A byte that isn't UTF-8 is read as a replacement character, the server logs it once, and the next save writes the file back clean.

**Fixes you'd see:**

- **The Surfaces Side panel fill stays in the side panel** on Open WebUI 0.13.1 and later, instead of covering the whole chat on wide screens.
- **The sidebar transparency setting works with any gradient colour**, not only hex colours.
- **Canvas FX comes back** after the Enable Canvas FX valve is turned off and on again.
- **Uploaded pictures keep working after a Designer Url change.**
- **The designer is fully usable from the keyboard**: tabs, gallery controls, dialogs and their checkboxes, with focus kept inside an open dialog. The designer's own text and controls meet contrast targets in every mode.

**Several workers and proxies:**

- **Redis uses Open WebUI's own connection**, each worker has a unique id, and every worker catches up on what it missed after Redis reconnects.
- **Pages reconnect gradually** after a restart, so a worker isn't hit by every page at once, and a stopping worker ends its live connections cleanly.
- **Behind a compressing proxy, pages get cheap "not modified" answers again**, and skip refetching a theme they already have.

**Lighter on every page.** An idle page with no Canvas FX now runs no timers and reads no layout. The chat-reading machinery runs only for the Canvas FX scripts that use it, and the token counter follows the chat's own socket instead of polling. The Settings and Admin Panel tabs stopped re-rendering thousands of times a minute, and **Save** takes about half the time.

**Changes in behaviour:**

- Custom CSS a chat model applies accepts only quoted data URLs: `url("data:...")`. The model is told to quote them. CSS you write yourself in Style Overrides is unrestricted.
- A **Designer Url** whose last part is `/me` is refused, and the default address is used, because `/me` is where personal themes live.
- With two designers open on the same theme, the last save wins.
- Apply fills any setting the source theme leaves out with its default.

Under the hood, the function was rewritten for clarity and is about 1,300 lines shorter, with no other change in what it does.

## 1.20.6 (2026-11-20)

Paste it in and save.

**Ready for Open WebUI's new grey classes.** Open WebUI's `dev` branch renamed the classes it paints its grey backgrounds with from `gray-*` to `base-*`, after 0.13.4. Theme Designer Pro finds those backgrounds by class name, so on a build with the rename, Canvas FX, gradients and the Other pages picture would sit behind solid panels, and the Surfaces rows and Overlay Transparency would change nothing. Every one of those rules now matches both names, so a theme looks the same on 0.13.4 and on the next release. The Themes link in the Admin Panel bar also reads which grey classes the bar uses, so the other links dim and undim correctly on both.

**Double-click a Surfaces slider's label to reset it.** Each Opacity and Blur slider in the Surfaces tab goes back to its default, the same as the Core Palette sliders.

## 1.20.5 (2026-11-05)

Paste it in and save.

**Save keeps its look under Buttons.** The Buttons row in Surfaces turned some black and white action buttons see-through, such as Save at the bottom of a function's editor, because they're drawn with grey classes. The row now tells them apart by their text: white in Light mode, dark in Dark mode. Those buttons keep Open WebUI's fill, while grey buttons like Create still follow the row.

**The designer's Surfaces tab, tab bar and footer are see-through.** The Surfaces tab's panel now takes the same tint as the Core Palette, Gradient and Backgrounds panels: 45% black in Dark, 55% white in Light. The tab bar and the footer's buttons (Use instance theme, Global Reset, Reset Mode, Sync, Sync All) take it too, so the background shows through the whole designer, and the open tab is a lighter pane of the same glass. Publish keeps its accent color.

**Five fixes:**

- **Ctrl+Shift+Z redoes.** It never did, and Caps Lock stopped Ctrl+Z from undoing, because the shortcut only matched a lowercase "z".
- **Enable Community Themes off hides the whole section.** The title row with its search, sort, Install All and Refresh buttons used to stay on the page.
- **The Gradient tag and filter include mesh gradients.** A theme whose only gradient was a mesh got no Gradient tag and dropped out of the Gradient filter.
- **Dropping a gradient preset file works.** A gradient `.json` dropped onto the designer was read as a theme and refused with "No valid themes found". It now goes to the Gradient gallery.
- **Enter on a Sync dialog mode ticks it.** Pressing Enter on a mode button in the Sync dialog also ran the sync; now it only ticks or unticks that mode.

**The Documentation tab is up to date.** Every section was checked against the code and corrected, including:

- what answers while the function is off;
- the Redis channel name;
- what a reverse proxy needs: nginx's 1 MB upload limit and the paths to pass;
- how far Reset Mode and Global Reset reach;
- Open WebUI's branding license clause.

New entries cover:

- who can use each route;
- the Apply Library Theme dialog;
- the `/* tdp:isolated */` marker that sandboxes any Canvas FX script;
- how the Calm Chat Column valve reaches a script;
- where uploaded pictures are stored;
- import and save size limits.

The Minimal WebGL Template now passes the presets repository's validator, and both script templates fade behind the chat the way the reference animation does.

## 1.20.4 (2026-11-05)

Paste it in and save. Nothing changes until a theme moves the new rows.

**Cards and panels.** The rounded panels on a page, such as note cards, the calendar, and workspace and admin cards, kept Open WebUI's solid fill over a page background or Canvas FX, because the clearing leaves rounded pieces alone so they stay readable. A new **Cards and panels** row in the Surfaces tab sets how solid they are and how much they blur what shows through. A chat's messages, code blocks included, keep their own look.

**Buttons.** A new **Buttons** row does the same for the grey buttons on a page, such as Create, single or split. Toggle switches keep their fill, since it shows whether they're on, and so do the black and white action buttons such as Save.

Both rows start at 100% with no blur, which keeps Open WebUI's own look, and both travel with the theme like the other Surfaces. Over a bright picture in Light mode, set Cards and panels higher (around 60% or more) so the text stays readable.

## 1.20.3 (2026-11-05)

Paste it in and save. Your saved CSS presets stay as they are.

**No CSS presets ship any more.** Custom CSS is left to each user. A new designer's CSS library starts empty, where it used to hold the built-in Tactical HUD preset. The preset gallery no longer carries CSS presets either. The `css-presets/` folder, its `css-presets-all.json` bundle and the gallery's CSS tab are gone, and `everything.json` now holds animations, themes and gradients. Most of what those presets did by hand, tinting and blurring the sidebar, input, menus and dialogs, is now the **Surfaces** tab's job.

**CSS presets are still a feature.** Save your own CSS to the library, import and export `.css` files and CSS backups, and wipe the library, as before. A theme can still carry its own custom CSS.

## 1.20.2 (2026-11-05)

Paste it in and save. Nothing changes until a theme sets the new row.

**A picture behind the rest of Open WebUI.** Open WebUI draws its background images only on the home page and in chats. The Backgrounds tab has a new **Other pages** row, under the Chat Background Image, that gives the other pages a picture too: Workspace, Notes, Calendar, Automations, Channels, the admin pages and the rest. The home page, chats, folder pages, the sign-in page and shared chats keep Open WebUI's own background.

- **Use my Chat Background Image** shows the picture you set in Settings > Interface. In the instance designer, the button reads **Use each person's Chat Background Image**, and each person sees their own.
- **Upload picture** stores a PNG, JPEG, GIF or WebP of up to 5 MB with the function, checked by its content rather than its name. **Use URL** takes an `https://` address instead.

**The instance sets a default, and each person can set their own.** The instance theme's picture shows to everyone signed in, at `<designer URL>/page-background`, and only an admin can change it. With **Allow Personal Themes** on, a personal theme's picture is kept in that user's own folder and shown to them alone, at `<designer URL>/me/page-background`.

**It follows the rest of the tab.** The picture sits under the same dimming layer as Open WebUI's backgrounds, so **Dimming** and **Draw the Canvas FX animation over these images** apply to it, and its own **Opacity** slider fades it into the theme. Those pages' solid panels clear so the picture shows, as they do under Canvas FX. Rounded panels and controls, such as the calendar grid, keep their fill. **Remove**, **Reset Mode** and **Global Reset** delete an uploaded picture.

A Chat Background Image changed in Settings reaches the other pages on the next page load.

## 1.20.1 (2026-11-05)

Paste it in and save. Nothing changes until a theme turns Surfaces on, so existing themes look as they did.

**Set how see-through each layer is.** A new **Surfaces** tab, between Gradient and Backgrounds, gives each layer over the background an **Opacity** slider (0% clear, 100% solid) and a **Blur** slider (up to 40 px), per mode:

- **Sidebar**: the open sidebar. Its top and bottom fades show only at 100%, and the collapsed rail stays clear.
- **Message input**: the box you type in.
- **Side panel**: the tabs open beside the chat from 768px wide, and the whole **Tabs** drawer below that.
- **Menus and tooltips**: every dropdown and submenu, the model picker, **Model controls**, tooltips and toasts.
- **Dialogs**: Settings and the other windows that open over the page.
- **Behind dialogs**: how much the page behind an open dialog darkens and blurs.
- **Top fade**: the fade at the top of a chat, hidden at 0%.

Each layer is tinted with the color Open WebUI paints it, so the sliders follow the theme's palette.

**The valves become the default.** With the tab's switch off, a mode follows the **Sidebar Transparency** and **Overlay Transparency** valves as before. With it on, the mode's own values win over both. The first time you turn it on, the sliders start from what the valves draw, so nothing jumps.

**Surfaces travel with the theme.** They export and import with the theme file, **Sync** copies them between modes under a new **Surfaces** category, and **Reset Mode** clears them. Theme format version 1.2 adds `surfacesEnabled` and an opacity and blur for each layer. Files without them read as before.

**Limit:** on phone widths the Tabs panel opens as a drawer whose solid color uses Open WebUI's own `!important` classes, which the theme's CSS can't override, so it stays solid there.

## 1.20.0 (2026-11-04)

Paste it in and save, then open the designer once: it saves your theme again with this version's CSS, which several of the changes below need. A personal theme updates when its owner opens their own designer. Animations now show at full strength across the whole page, unless you turn on the new **Calm Chat Column** valve.

**Open WebUI's own backgrounds get a tab of their own.** Open WebUI lays a person's Chat Background Image, or a model's or folder's own background image, over the chat with a dimming layer, which covers the theme. The new **Backgrounds** tab lists all of them, and each now has an **Opacity** slider instead of a tick: at 100% the image and its dimming layer show as Open WebUI shows them, at 0% they're hidden, and in between the theme shows through. The **Chat Background Image** row is new. In the instance theme it applies to each person's own image, and in a personal theme to yours. Ticks saved by earlier versions read as 0%. The section used to sit at the bottom of the Gradient tab, so turning off **Enable Gradient Builder** hid it as well. It now stays.

**Canvas FX draws over your background images.** Picking a Canvas FX script while a background image was set made the image jump to full brightness and cover the animation, because the rule that clears Open WebUI's gradient strips for the animation also cleared the image's dimming layer. Turning on a gradient brightened it the same way, because the gradient recolors those strips with a lighter tint. The dimming layer now stays in both cases, and a new switch in the Backgrounds tab, **Draw the Canvas FX animation over these images**, puts every image behind the animation. It's on by default, so a new Canvas FX script shows straight away over your picture. Turn it off to put the images back in front. It only applies while an animation runs, so it's grayed out in a mode with no Canvas FX.

**A Dimming slider brightens the pictures.** **Dimming**, under that switch, sets how much of Open WebUI's dimming layer covers every listed image: at 100% it stays as Open WebUI draws it, lower brightens the pictures, and at 0% they show clear. It combines with each image's Opacity.

**A picture for the sign-in page.** Open WebUI's sign-in page has no background image of its own. The instance designer's Backgrounds tab now has a **Sign-in page** row: upload a PNG, JPEG, GIF or WebP of up to 5 MB, which the function keeps and serves to signed-out visitors at `<designer URL>/auth-background`, or use an `https://` address. It sits under the same dimming layer as Open WebUI's background images, so the tab's Dimming and Canvas FX switch apply to it, and its own Opacity slider fades it into the theme. Only an admin can set it, and **Enable Auth Page Theming** off hides it.

**The Backgrounds tab follows a reset.** **Reset Mode** and **Global Reset** put the whole tab back to its defaults, in every mode, since it has one set of settings for all of them. After **Use instance theme**, the tab shows the instance theme's settings. Before, neither reset touched the tab, and after Use instance theme the Dimming slider and the switch kept your personal theme's values.

**No more dim band down the middle.** Since 1.15.0 every gallery animation has faded behind the chat column by its own Center Calm setting, which left a dim band down the middle of every theme. The new **Calm Chat Column** valve is off by default. While it's off, every script loads with Center Calm at 0, so animations show at full strength across the page. Turn it on to bring back each script's own setting from the next page load.

**Bright margins in a narrow window.** When the chat column had no room beside it, as in a 1080 px window with widescreen mode on, the calm band still covered the whole scene. With **Calm Chat Column** on, the column now narrows so that a strip at each edge stays bright. Wide windows are unchanged.

**Canvas FX leaves Open WebUI's own controls alone.** Turning on Canvas FX, even with an empty script, cleared every gray surface in the app, so the message input lost its faint tint and the divider inside it, and pill buttons such as **Create** on Workspace pages lost their fill. Rounded controls and everything inside the message input now keep Open WebUI's look. The page and sidebar backgrounds still clear, so the animation shows through.

**The valves decide the fades.** The fades at the top and bottom of the sidebar now follow **Sidebar Transparency**, and the fade at the top of a chat, under its title, follows **Overlay Transparency**, instead of all of them vanishing when Canvas FX is on. While a valve is `opaque` its fades stay, in the gradient's own color while a gradient is on. With the valve set to `translucent` or `transparent` they go, since over a see-through surface they read as solid bands.

**The collapsed sidebar stays clear.** The narrow rail Open WebUI shows when the sidebar is collapsed has no background of its own, but it took the full sidebar's color in every theme. It's transparent again, as in Open WebUI without the function.

**CSS export moves to the header.** The **CSS Output** tab is gone: the new **CSS** button in the header, beside **JSON**, opens the same read-only CSS, with **Minify**, **Copy** and **Download**, and keeps it current while it's open, so the tab bar has one tab fewer. **Download** names the file after the active theme, now without a `-raw` suffix. The Tailwind v4 `@theme` block the tab also showed is gone too; the CSS carries the same palette variables.

**The designer looks the same with Canvas FX off.** Its panel was a step lighter than the page around it until Canvas FX was turned on. The panel now always shows the page's color, and the panels in Core Palette, Gradient and Backgrounds always take the tint they get under Canvas FX.

## 1.19.0 (2026-10-29)

A fix release. Nothing to change on your side: paste it in and save.

**Animations stay bright in widescreen mode.** Since 1.15.0 every gallery animation keeps the chat column calm, and the column was measured from the message input. Widescreen mode stretches the input across the whole window, so the whole background dimmed to the column's level. The column now counts as no wider than Open WebUI's usual 58rem, so in widescreen mode the margins show at full strength again.

## 1.18.0 (2026-10-27)

**Animations a chat model writes run isolated.** The Theme Designer Pro Launcher 2.1.0 lets a chat model write a new Canvas FX animation when the catalog has nothing that fits. The Launcher marks such a script with `/* tdp:isolated */` on its first line, and this version runs a marked script in a sandboxed frame with no origin and a Content Security Policy that allows no requests: it can draw, but it gets no cookies, no storage, no page and no network, and it never falls back to running on the page itself. The frame takes the background canvas's place and passes the usual messages through, so the script sees the same protocol as any other. Every other script runs exactly as before. The designer also tells the Launcher's card its version, so the card won't apply such a script to an older Theme Designer Pro.

## 1.17.0 (2026-10-27)

**Whole themes from a chat, applied from a card.** With the Theme Designer Pro Launcher 2.0, asking a chat for a theme no longer opens this designer in the chat. The Launcher builds a whole theme, with a palette, an accent, an animated Canvas FX background from the presets catalog, frosted glass panels or a gradient, and shows it as a card with a live preview. **Apply** opens the designer out of sight, which applies and saves the theme the way an import would and adds it to the Theme Gallery; **Undo** puts back the theme from before. The designer applies a theme from a chat only when it has the SHA-256 the Launcher signed for that person. Links from older Launchers still work as before.

## 1.16.7 (2026-10-22)

A fix release. Nothing to change on your side: paste it in and save.

**A shared chat keeps its own look with Overlay Transparency on.** The valve's frosted glass, meant for menus and dialogs, also reached every element of a chat opened from a share link, because that page sits outside the main app. Your message bubbles there turned into dark glass, colors from other plugins such as Texting Bubbles included, and the page behind them was blurred. The glass now stays on menus and dialogs, and a shared chat looks the way your theme shows chats everywhere else.

## 1.16.6 (2026-10-19)

Native Windows installations can save themes again. The designer's save and legacy-cleanup locks now use Windows file locking when Open WebUI runs directly under Windows Python, while retaining Unix file locking for Linux, macOS, and Linux containers on Windows. This fixes the HTTP 500 caused by importing Unix-only `fcntl` during a save.

## 1.15.0 (2026-10-16)

Canvas FX and the preset gallery fit Open WebUI better. Nothing to change on your side: paste it in and save.

**Your messages keep their bubble.** With a Canvas FX script or a gradient on, your own messages lost their bubble and their text floated on the animation. The bubble now stays, in Open WebUI's own shape.

**No dark band at the top of every chat.** The fade under the chat's top bar stayed solid over Canvas FX and gradients. It's cleared again.

**Sharper, calmer scripts.** Scripts now learn the screen's pixel ratio, so lines can be sharp on high-resolution screens, and whether you've asked your system to reduce motion, so they can slow down or hold still. A script that changes when you toggle the setting hears about it right away.

**Animations that make room for the chat.** Scripts now learn where the chat column is and where the sidebar ends, and hear about it again when you open the sidebar, resize the window or switch to a page without a chat. Every script in the gallery keeps the column calm wherever it sits and puts its suns, moons and other focal points in the visible margins beside it, never under the sidebar.

**Accent colors of your own.** The Design Studio has an Accent Colors row under the palette sliders: three swatches that follow your hue until you pick a color for one, per mode, and ⟲ sets it back. Themes whose look is two colors the hue can't give, such as amber with teal, no longer have to switch off a Canvas FX script's theme colors to get theirs: scripts that follow your theme draw in the accents you set. Theme CSS gets the same three as `var(--tdp-accent)`, `var(--tdp-accent-2)` and `var(--tdp-accent-3)` in every mode, on every page the theme's colors reach, so it no longer needs hex values. Theme files carry them as `accent`, `accent2` and `accent3` (theme format 1.1); a theme without them looks exactly as before.

**Questions that can't be silenced.** Update All, Use instance theme, Wipe Everything and applying an imported Canvas FX theme asked with the browser's own dialog. A browser lets you stop a page's dialogs, Firefox after a few in a row, and from then on every one of those answered no without asking: updates failed with "Updated 0 of 28" and Use instance theme did nothing. They now ask in the designer's own dialog, and Update All asks once for the whole batch instead of once per theme.

**The whole gallery imports in one go.** Importing a file, or a URL pasted under Import, now takes up to 16 MB instead of 2 MB, so a gallery bundle such as `everything.json` imports in one step.

**A fresh start that follows the rules.** A new designer starts with the rewritten Tactical Liquid Grid and Tactical HUD, which follow your theme's colors and keep the input's rounded shape.

**The gallery, rebuilt.** Every Canvas FX script, theme and CSS preset in the [gallery](https://github.com/silentoplayz/theme-designer-pro-presets) was rewritten to one standard: scripts take your theme's colors, keep the canvas transparent, stay quiet behind the chat column and cost little, and theme CSS styles Open WebUI's rounded input instead of drawing a box inside it. Duplicates were retired and new ones added: 47 scripts and 33 themes, each theme designed in every mode. Updating a theme you installed replaces all four of its modes, so changes you made to it are lost.

## 1.14.3 (2026-10-15)

A fix release. Nothing to change on your side: paste it in and save.

**A Canvas FX animation you can't see no longer fills your memory.** Firefox doesn't pause an animation that runs in a worker when its tab is hidden or its window is covered by another app, so a Canvas FX script kept drawing frames nobody saw. When the page came back, Firefox handed the whole backlog to the graphics card at once: the page froze, and the graphics card's memory, then your RAM, filled until the system started closing apps. Canvas FX now holds every script's frames whenever the page stops getting frames, and resumes the animation where it left off when you come back. Every script gets this without changes, and a page on screen runs as before.

## 1.14.2 (2026-10-15)

Theme Designer Pro now carries version 5 of the [Shared Assets Protocol](https://github.com/Classic298/open-webui-plugins/tree/main/shared-assets-protocol), the code that lets it share `/static/loader.js` and `/static/custom.css` with other plugins. Nothing to change on your side: paste it in and save.

**No plugin can overwrite another's code.** Each plugin's code in the shared files is now filed under its own Open WebUI ID, so two plugins can never claim the same slot. Updating from 1.14.1 or earlier removes the code that version left behind, without a restart.

**One plugin's script can't stop another's.** The scripts in `loader.js` are now separated so that one ending without a semicolon no longer runs into the next.

**A deleted plugin's code goes away.** Deleting a plugin that uses the protocol now removes its code from the shared files right away, instead of leaving it until the server restarts.

**Browsers behind a compressing proxy stay current.** A proxy that compresses responses no longer makes browsers download `loader.js` and `custom.css` again on every page load.

**Live updates come back after a Redis outage.** With several containers or workers, the live reload that carries your saves to every container now reconnects on its own when Redis comes back.

## 1.14.1 (2026-10-14)

A fix release from an audit of the whole function. Nothing to change on your side: paste it in and save.

**A draft stays a draft.** Reloading the designer while in Draft mode published the draft to everyone, because the page repainted and saved before Draft switched back on. Draft is now restored first. A Publish also saves edits you make while it's still sending, instead of switching to Live without them.

**Restarts no longer hang.** Any open Open WebUI tab held a restart for about ten seconds until Docker killed the process, and Open WebUI's own shutdown cleanup never ran. Live update connections now close the moment Open WebUI is asked to stop.

**Custom CSS and Manual Overrides can't break the theme.** Typing `@keyframes` in custom CSS and pausing before the `{` froze the designer tab. A comment on a **Manual Overrides** line made that override lose to the palette, and an unclosed one swallowed every rule after it in the CSS every user receives. Several declarations on one line now all apply, and all count in the contrast report. Unbalanced braces in custom CSS no longer leak out of, or swallow, the part of `/static/custom.css` other plugins share.

**Turning Canvas FX off takes effect at once.** Each browser ran its saved copy of the animation one more time on its next page load after the **Enable Canvas FX** valve was switched off. Now a page sets that copy aside whenever the valve is off.

**Live updates come back on their own.** A page whose live connection was closed by a proxy error, for example while Open WebUI restarted, stayed out of date until it was reloaded or hidden and shown again. It now reconnects and fetches anything it missed. A proxy's 401 or 403 no longer wipes the theme from open pages, and pages that were open when **Designer URL** changed keep their theme and live updates until the next restart.

**Multi-worker and multi-container setups.** Two saves landing at once, or a save and a reset, could leave one save's CSS beside the other's state; saves and resets are now locked across every worker and container sharing the data folder. Live updates now reach other workers under Redis Sentinel, and a Redis connection dropped without notice is detected and reopened.

**The gallery stays right.** Saving, deleting or importing gallery themes could leave a mode marked as coming from the wrong theme after an Undo or a reload, so Update and Sync acted on that theme. Search and sort highlighted the wrong card. One malformed entry, from the JSON editors or an imported file, could blank the whole gallery or stop imports, search and **Check for Updates**; it's now repaired in place, and the JSON editors only accept themes. Library saves made close together no longer overwrite newer presets.

**Also fixed:** Canvas FX scripts on the main-thread fallback no longer keep every animation frame in memory, scripts using `self.addEventListener` start there, and a comment mentioning `document` no longer forces a script onto the main thread. The AI Consultant ignores an answer that arrives after **Cancel**. Applying a gallery theme keeps its palette switch. Three-digit hex gradient stops and percentage lightness read correctly. The update diff no longer fails on a malformed remote gradient, Factory Reset asks before wiping once its backup downloads have started, and a failed Publish says why. On the server, chunked uploads are held to the size limit, a body that isn't a JSON object gets a 400, the Canvas FX valve holds even for state the server can't read, and a trusted email header, when configured, is checked as Open WebUI checks it.

## 1.14.0 (2026-10-11)

**Faster everywhere.** Every Open WebUI page with a theme repainted it on every frame for as long as it stayed open: each repaint touched the page's classes, and Theme Designer Pro took that for a mode switch and repainted again. An idle page now does no theme work at all, and a mode switch or a move to another page takes well under a millisecond instead of tens. A change in the designer reaches your other open pages in about a tenth of a second instead of up to two: pages fetch the new theme as soon as they hear of it, spread out only when many are connected, and a page in a background tab waits until it's shown. A single change in the designer saves at once, and a dragged slider still saves when you stop. A slider step in the designer does a third of the work, and a page load makes 5 requests to Theme Designer Pro instead of 9.

**Fade Open WebUI's own backgrounds.** In Open WebUI each person can set a Chat Background Image in **Settings > Interface**, and a model or a folder can have a background image of its own. Any of them covers the theme's gradient or Canvas FX in its chats. The **Backgrounds** tab lists the Chat Background Image, the models with one, and in a personal theme your folders with one. Each row's **Opacity** slider sets the opacity of that image and its dimming layer while the theme is in use, from 100% (as Open WebUI shows it) down to 0% (hidden). In the instance theme, the Chat Background Image slider applies to each person's own image. The instance designer's **Sign-in page** row gives the sign-in page a picture of its own: upload a PNG, JPEG, GIF or WebP of up to 5 MB, which the function serves to signed-out visitors, or use an `https://` address. It takes its own Opacity and shares the tab's Dimming. **Draw the Canvas FX animation over these images**, above the list, decides which is on top while an animation runs. It's on by default, so picking a Canvas FX script shows the animation over your pictures straight away. **Dimming**, under it, thins Open WebUI's dimming layer over every one of these images to brighten them: 100% keeps it as Open WebUI draws it, 0% shows them clear. Off, the images cover the animation, more of it the higher their opacity. On, the animation stays on top of them at any opacity. The list belongs to the live theme: applying a gallery theme keeps it, and exported theme files don't carry it.

**The designer no longer fills the browser's storage.** The designer kept a copy of every gallery (themes, Canvas FX scripts, CSS snippets and gradients) in the browser's storage, and a personal designer kept a second set. With scripts in them they filled the 5 MB a site gets, which Open WebUI shares, and every change after that showed "Browser storage full". The galleries now come with the designer page and stay in memory, and the old copies are removed once the server has them.

**A theme keeps its palette switch.** Importing a theme saved with its palette off turned the palette back on. It now stays off. The website's Studio also reads a theme's modes the way the designer does, and the theme file format is written down as a spec, [theme format 1.0](../schemas/theme-format.md).

**See which theme is in use from Settings.** With both **Themes** tabs in Settings, it was hard to tell whether you were looking at the instance theme or your own without opening the designer. Now a green dot marks the tab whose theme the page is showing: the Admin tab for the instance theme, the one under Basics for your own. While your own theme is showing, hovering the Admin tab says it replaces the instance theme for you. A user without the Admin tab sees a green ring on their **Themes** tab while the instance theme is in use, and a dot once they save a theme of their own. The marks move live when a theme changes, even with Settings open.

**Deleting and wiping leave the live theme alone.** Deleting a gallery theme that a mode came from used to run a Global Reset of all four modes, live for everyone. **Wipe CSS Snippets** and **Wipe Canvas Presets** also cleared the live theme's custom CSS and scripts in every mode, and deleting a single saved preset blanked the modes using it. Now each of these removes only the saved copy, and the live theme stays exactly as it was.

**Says who a save reaches.** The designer said changes are pushed "to all users". With personal themes on, an instance save only reaches people who aren't using a theme of their own, and in the personal designer a save only reaches your own open pages. The **Theme Active** badge, the Draft switch, the Publish button and its message now say which.

**A personal save never misses a page.** A personal theme saved while one of its owner's pages was still connecting never reached that page, which also lost saves made on another device during a page load. The page now checks for its theme once its connection is set up.

## 1.13.0 (2026-10-11)

**Only on Auth Pages.** Beside each **Show on Auth Pages** switch (Colors, Custom CSS, Canvas FX and Gradient) there's now **Only on Auth Pages**, which keeps that part off the rest of Open WebUI so it shows on the sign-in pages alone: an animation or a gradient for the sign-in page that stays out of your chats, for example. It needs **Show on Auth Pages**, signing in switches over without a reload, and personal themes ignore it, since they never reach the sign-in pages.

**The instance theme stays where it belongs.** Open WebUI loads `/static/custom.css` on every page, and Theme Designer Pro puts the instance theme's colors and custom CSS there for a first paint without a flash. So a user with a personal theme still got the instance theme's custom CSS after a reload, and a sign-in page set not to show the colors or the custom CSS showed them anyway. The instance theme in that file is now marked, and each page switches it off where it doesn't belong. Themes you already have get this without being saved again.

**The Enable Auth Page Theming valve works on its own.** Turned off, it now turns every auth page switch off when the theme is delivered. Before, nothing changed on the sign-in pages until an admin opened the designer.

**Fixes from a review of the whole function:**
- Undo right after opening the designer could restore this browser's older copy of the theme, or the defaults, and publish it to everyone.
- A Manual Override line with an unclosed `(` or `[` broke the whole stylesheet, and one already marked `!important` was dropped.
- Typing in an editor and switching modes within half a second saved that mode's text into the other one.
- Refreshing the designer in Draft mode lost the draft.
- Auto-Scope now treats `html` selectors like `:root`. Nested inside the mode's scope, they could never match, which silently broke rules in Windows Hotdog Stand, Pink Hues and Matrix Colors.
- Color pickers in the variable grid and on mesh points no longer close after the first moment of a drag.
- A pasted or linked theme can no longer skip the Canvas FX warning. The Community Themes **Update** button now asks first, like every other update.
- Installing or importing a theme no longer leaves the gallery highlighting, syncing and updating the wrong one.
- A Global Reset no longer strips users' personal themes from their open pages.
- An animation stops when the theme it belongs to is gone, and a server error while Open WebUI restarts no longer reads as "no theme".
- Chat-aware animations follow you to a new chat.
- With the sidebar transparency valve on, a long line of custom CSS could freeze a server worker for seconds to minutes. Saves now do their file work off the main thread.
- Live updates no longer stop on a worker after enough tabs close mid-connection, or after a Redis restart.
- Enter on a focused **Cancel** button no longer confirms the dialog, and a theme applied from a chat is applied once per link.

## 1.12.1 (2026-10-11)

**Your personal theme is back as soon as you sign in.** Signing out and back in showed the instance theme instead of your own until you reloaded the page. Signing out reloads onto the sign-in page, which always shows the instance theme, but signing in doesn't reload, and the theme was never fetched again for the account that just signed in. The page now notices when the signed-in account changes and switches to that account's personal theme, or to the instance theme for an account without one. This browser's copy of your theme also survives signing out, so it shows the moment you sign back in. Another account signing in on the same browser still removes it.

**No auth page switches in a personal Themes tab.** The sign-in pages always show the instance theme, so the four **Show on Auth Pages** switches did nothing in the designer in a user's own Settings. They're hidden there now, along with **Auth Page Visibility** in the Sync dialog. The admin's designer keeps them, and a personal theme keeps its saved choices if it's later installed as the instance theme.

## 1.12.0 (2026-10-11)

**Animations can follow your theme.** Canvas FX scripts now receive the active mode's palette: with `init`, and again whenever it changes. A script that uses it draws in the theme's colors, recolors live while you drag the palette sliders, and switches with your mode, so one animation fits every theme and every mode instead of needing a copy per palette. Twelve animations in the [preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/) follow it now, tagged **Follows your theme**: Firefly Meadow, Constellation Map, Aurora Borealis, Nebula Clouds, Fluid Ribbons, Lava Lamp, Ink Bloom, Voronoi Cells, Sacred Geometry, Neural Network, Topographic Map and Circuit Board. Each has a `followTheme` setting to keep its own colors. Scripts that don't use the palette, and every theme you already have, look exactly as before. The **📖 Docs** page has a new **Theme-Aware Animations** section with the payload and the pattern for your own scripts.

**Tune an animation without reading its code.** The Canvas FX tab now shows the script's own settings under the editor: each number as a slider, each `true`/`false` as a switch, and each color as a color picker, read from the script's `CONFIG` object or the constants at its top. Moving one rewrites that value in the script, as if you had typed it, so the animation restarts with it. **Reset to the script's values** puts back the script as it was before your first change, and **Undo** works too. 82 of the gallery's 84 animations have settings it can read. The tab also marks scripts that follow the theme with a **Follows Theme** badge, and the gallery's type filter has a **Follows Theme** option.

## 1.11.0 (2026-10-10)

**The built-in documentation is up to date.** The **📖 Docs** page described Theme Designer Pro as it was around version 1.8, and parts of it had changed since. It now has sections on the valves, the **Themes** tabs in Settings, personal themes, the AI Consultant and theming from a chat with the Launcher Tool. It also corrects statements that no longer matched the code, among them:
- who can open the designer
- when valve changes apply, which is as soon as you save them
- how the theme reaches pages
- where the Draft switch is
- how Canvas FX scripts run on the main thread, which is not a sandbox
- what the update checks fetch
- which browser keys and server files to remove when uninstalling

The Docs page now has a solid background, so the designer no longer shows through behind the text.

**The designer as a page of the Admin Panel.** Turn on the new **Show In Admin Panel** valve, and the Admin Panel's top bar gets a **Themes** page between **Functions** and **Settings**, with the instance designer filling it. **Settings** opens its dialog over it, and any other page of the bar closes it. It's off by default, and the **Themes** tab in Settings stays either way.

**Turn off theme update checks.** The new **Enable Theme Update Checks** valve, on by default, covers every update request the designer makes: the **Updates** button, each theme's own update check, and the **Update** badges in Community Themes. Turned off, it hides the button and the per-theme check. The designer then makes none of these requests to GitHub or to a theme's update URL. The Community Themes browser keeps its own valve.

**A theme from the Theme Designer Pro Tool lands in your gallery.** The personal **Themes** tab offers to start your personal theme from the one the Tool left in your browser. **Start from it** now also saves that theme to your theme gallery as "From the Theme Designer Pro Tool", and makes it the gallery's active theme. Before, **Use instance theme** removed it for good, and the offer came back on the next page load. Now the theme stays in your gallery, and the offer doesn't return in that browser.

**Designers open in several tabs stay in step.** Each designer kept the theme and the gallery it loaded, so a change saved in one tab, such as a Global Reset, didn't show in another until you reloaded it. Worse, editing in the stale tab saved its older copy over the change. Now every other open designer reloads when one saves the theme or its gallery. That covers designers at the designer URL, in Settings, on the Admin Panel's **Themes** page, or in another window. A designer waits while it's saving or has a dialog open, and keeps a draft in Draft mode. Open WebUI's own pages already updated live and still do.

**Install from the website in one click.** Every preset in the [preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/) and every theme made in its [Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/) now has an **Install on my Open WebUI** button. Tell the site your Open WebUI address once, and the button opens your designer with the import ready. A preset opens its own Import dialog with its address filled in, so the **Enable URL Import** and **Allowed Import Domains** valves still apply. A Studio theme is offered the way a pasted theme is, with the Canvas FX warning when it has a script. Nothing installs until you confirm it in the designer.

**Personal themes reach your other devices live.** Saving your personal theme on one device now updates your other signed-in devices at once, the way the instance theme always has. Before, those pages often heard nothing until they reloaded. The live connection told the server who you are only through Open WebUI's sign-in cookie, and a signed-in page doesn't always have one: when you signed in after the page loaded, when sign-ins don't expire so the cookie ends with the browser session, or when `WEBUI_AUTH_COOKIE_SECURE` is on and the instance is reached over plain http. Each page now identifies its connection with the same sign-in token it uses for everything else, and through Redis this works across workers too. After a dropped connection comes back, the page also checks for a change it missed.

**Use instance theme leaves nothing selected.** In a personal **Themes** tab, **Use instance theme**, or opening the tab before your first save, selected a theme in your gallery: whichever sat at the position the admin's theme had in the admin's own gallery. Now nothing is selected until you pick a theme, and an older copy of the designer in your browser can't bring back the selection of the personal theme you just removed.

**Fixes the documentation review turned up:**
- **Factory Reset in a personal Themes tab** now removes that user's library too. Before, it removed only the personal theme, and the library came back on the next load.
- **Importing a theme from a file or URL asks before applying a Canvas FX script.** Those imports applied the theme live at once, with no warning about its script, while the clipboard import already warned. If you decline, the theme stays in your gallery without being applied. URL imports also skip themes you already have, as file and clipboard imports do.
- **Saved themes keep their Manual Variable Overrides switch.** Every save and export dropped it, so a saved theme's overrides always loaded switched off. A theme saved by an earlier version loads its overrides switched on when it has any.
- **Theme versions with a leading `v` or a pre-release tag are compared properly.** `v1.2.0` or `1.2.0-beta` stopped update detection for that theme. A leading `v` is now ignored, and a pre-release counts as older than its release.
- **Context-aware Canvas FX scripts get updates during a streaming reply.** The chat scan waited for 2 seconds without changes, so a streaming reply sent nothing until it finished. It now runs at most every 2 seconds.
- **Escape closes the Themes, Style Overrides and Canvas FX import dialogs**, as it already did for the others.
- **No Python warning when the function loads.** Six regular expressions in the bootloader used backslash escapes that Python 3.12 and later warn about each time the function loads. They're now written so Python reads them the same way without a warning.
- **The Gradient tab's conflict warning names the right tab.** It said your Custom CSS Snippet was on the **CSS Output** tab, when it's on **Style Overrides**.

---

## 1.10.0 (2026-10-10)

**Every user can have a personal theme.** Turn on the new **Allow Personal Themes** valve, and every user, admins included, gets a **Themes** tab in the *Personal* section of Settings, right after **Interface**. It opens the same designer on their own theme:
- **Only they see it.** It replaces the instance theme for them alone, and everyone else keeps the instance theme.
- **It follows the account, not the browser.** It's saved on the server with their account, so it shows on every browser and device they sign in from. Saving it updates their other open pages live, and nobody else's.
- **It shows before Open WebUI draws its interface,** from a copy in the browser, the same way the instance theme does.
- **It stays within your valves.** Canvas FX, Custom CSS, the gradient builder, community themes, URL import and the transparency styles apply as they do for the instance theme.

**A personal theme starts from the instance theme, and only saves once the user changes something,** so opening the tab, or switching it between Dark and Light, leaves them on the instance theme and its later updates. The personal designer has no Draft mode, since only its owner sees the result. It has no Global Reset either: **Use instance theme** removes the personal theme and keeps the user's saved themes.

**Moving from the Theme Designer Pro Tool.** The Tool kept each browser's theme under the same browser keys this function uses for its own copy of the instance theme, so the first page load would overwrite it. This release keeps that theme aside the first time it loads in a browser. When the user then opens their personal **Themes** tab, the designer offers to start their personal theme from it. The Tool itself is now legacy: it gets no more updates, and its README points here.

**The AI Consultant from the Theme Designer Pro Tool is here too.** The new **AI** button in the designer's header opens a short form: describe the theme you want, such as "warm copper" or "calm ocean at night", and a model on your instance picks its hue, chroma and lightness, plus a matching gradient when the description suits one. You can apply it to every mode or only the one you're editing, then fine-tune it with the sliders. It works in the instance designer and in the personal one, so users can use it on their own theme. Where the Tool replaced each mode's whole settings, this changes only the palette and gradient, so custom CSS, Canvas FX and locked colors stay. It asks the model in the new **AI Consultant Model** valve, or the task model under **Admin Settings > Interface**, local first, then external. The **Enable AI Consultant** valve turns it off.

**Describe a theme in a chat again.** The Launcher Tool, now 1.1.0, brings back the Tool's `apply_theme`. Ask for _"a warm copper theme"_ in a chat with it turned on, and the chat model picks the colors and opens the designer with them applied, to fine-tune. It changes your own personal theme; an admin who asks for it _"for everyone"_ changes the instance theme. The Launcher also stopped being admin-only: users who ask to open the designer get their own personal theme.

**A deleted account's personal theme goes with it.** When an account is deleted, from the Users page or by SCIM, its personal theme and library are removed from `DATA_DIR/theme/users/`.

**Personal themes stay off until you turn them on.** With the valve off, nothing changes for anyone. Turning it off later puts everyone back on the instance theme, and keeps their personal themes for if you turn it back on.

---

## 1.9.1 (2026-10-10)

**Turning the function off works again on newer Open WebUI builds.** Open WebUI's development branch now loads each function under a module name with a random suffix, `function_<id>_<hex>` instead of `function_<id>`. The function worked out its own ID from that name, so on those builds it got the wrong one. It never recognized its own "being disabled" event, kept serving the theme after you turned it off, and logged `reload from db failed`. It now finds its ID under either name. Released Open WebUI versions up to v0.11.4 were not affected.

**Turning the function off hides the Themes tab in Settings.** Every open page drops the tab and the designer inside it, without a refresh. If the tab was open, Settings goes back to the tab you were on before. A Global Reset leaves the tab, since the function stays on.

**Two instances sharing one Redis server no longer hear each other.** Live updates between workers travel on a Redis channel that had the same name on every instance. Redis channels ignore the database number, so a second Open WebUI on the same Redis server, even on another database, received this one's theme updates and disables. A Global Reset on one stripped the theme from the other's open pages until they were refreshed. The channel is now named under each instance's `REDIS_KEY_PREFIX`, as Open WebUI names its own keys.

This release adds no valves and changes no theme settings.

---

## 1.9.0 (2026-10-09)

**The designer opens inside Open WebUI's Settings.** Admins get a **Themes** tab in the Admin section of Settings, right after **Interface**, so the designer is one click from the rest of the instance's settings instead of a URL to remember. The tab shows the same designer, in a frame filling the panel. Its header row is styled like Open WebUI: the page title is left to the tab, and the mode buttons and the **Updates**, **JSON** and **Docs** buttons are smaller and borderless. Everything below the header looks as it does at the designer's own URL. Edits save live as before, so Settings restyles around the designer while you work. Switching to another tab and back keeps the designer where you left it. The search box in Settings finds the tab by words such as "theme", "designer", "palette" or "canvas". The new **Show In Admin Settings** valve, on by default, turns the tab off. The designer stays available at its own URL either way.

**The Themes tab follows the Overlay Transparency valve.** With the valve set to `translucent`, the designer's page in Settings turns clear, so Settings' frosted glass shows behind it as it does on Open WebUI's other overlays. The page stays solid while you edit a mode whose light or dark look differs from Open WebUI's, so its text stays readable.

**A `REDIS_URL` that isn't a Redis URL is reported once, not every 5 seconds** ([#9](https://github.com/silentoplayz/theme-designer-pro-presets/issues/9)). When the value was wrapped in quotes, as a Docker Compose `environment:` list passes `- REDIS_URL="redis://..."`, the function retried the connection every 5 seconds and logged `Redis subscriber lost connection` each time, forever. It now checks the value once, logs a single warning that names the likely cause without logging any password, and keeps live push within each worker. See Troubleshooting for the fix.

---

## 1.8.5 (2026-10-05)

**Theme rules no longer style the page's root element in dark, OLED and Her modes.** Open WebUI marks each mode on the page's root element twice, with a class and with a `data-theme` attribute, and the theme's mode selectors list both. The rules that style elements inside the page put that list in front of the element they target, which scoped only the `data-theme` half. The class half matched the root element itself, so in those modes, the root element picked up rules meant for the sidebar, the chat area and the chat input. With a gradient theme, the root element carried the sidebar's tint and the chat input's fade. Each rule now reaches only the elements it names. The rules keep the same CSS priority, so a theme's own custom CSS wins exactly where it did before. Custom CSS written in Raw mode with `:root` in front of a selector gets the same fix. A theme saved before this update picks up the change the next time you open the designer.

**The heading of section 17c in the built-in documentation fits on one line again.** Its words had spread across the whole row around the two file names.

This release adds no valves and changes no theme settings.

---

## 1.8.4 (2026-10-05)

**Code block headers stay solid over a Canvas FX or gradient background.** To let the background show through the chat's top bar, the theme clears the background of every sticky element in Open WebUI. The header above a code block, the bar with the language label and the **Copy** button, is sticky too. Once you scrolled partway into a long code block, the label and buttons sat on top of the code lines passing underneath. That header now keeps Open WebUI's own background, and the chat's top bar stays see-through. A theme saved before this update gets the change the next time you open the designer, which saves the theme again as it loads.

**The designer's switches and sliders read correctly under any theme.** Most community themes style every text field with a background marked `!important`. The designer previews your theme on its own page, so that rule also reached its switches and sliders. A switch that was on drew with a dark track and looked off, and the slider tracks almost disappeared. The designer's own controls now keep their colors.

This release adds no valves and changes no theme settings.

---

## 1.8.3 (2026-10-05)

**Opening the designer no longer overwrites the live theme.** The designer kept its working copy of the theme in your browser and, in Live mode, saved that copy to the server as soon as the page opened. The main app refreshes that copy every time it loads, but the designer page never did. So a browser that hadn't loaded the main app since the last save pushed its own older copy over the theme every user sees. Opening the designer URL directly in a new browser reset the theme to the defaults. A second admin, or one admin on a second computer, put back whichever theme that browser saw last.

The designer now starts from the theme the server is serving, the same way the main app does. When no theme is saved, it starts from the defaults. Draft mode works as before, and your edits stay in the tab until you publish them.

This release adds no valves and changes no theme settings.

---

## 1.8.2 (2026-10-05)

**Theme changes now reach every container.** If you run Open WebUI on more than one container with Redis, a theme save, a function toggle or a valve change made through one container used to show up on that container alone. Open tabs on the other containers were never told, and pages loaded from them kept the old state until that container restarted. All of these now reach every container within a few seconds. A single-container install behaves exactly as before.

Three things were in the way:

- **Every container ignored the others' live updates.** Each update sent over Redis carried the sender's process ID, so the sender could skip its own message. Inside a container the server is usually the first process and gets the same process ID in every container, so each one took the other containers' updates for its own and dropped them. The tag now includes the container's hostname.
- **Turning the function off or saving new code stayed on one container.** Theme Designer Pro now uses the live reload add-on from Classic298's [Shared Assets Protocol](https://github.com/Classic298/open-webui-plugins/tree/main/shared-assets-protocol). Turning the function off or on, or saving new code, reaches every container, and each container loads the new code from the database.
- **The 1.7.9 valve sync never worked.** It read the valves with a database call that is asynchronous in every Open WebUI release this function supports, so the other containers got back an unfinished result and kept their old valves. The read now waits for the database. A designer URL change also moves the designer page on every container now, and the old URL stops serving it.

**After you install 1.8.2,** a container still running 1.8.1 can't hear the new code. It picks up 1.8.2 the next time it handles any event, such as a new chat, or when it restarts. From then on, every update reaches it without help. A container that starts while the function is off also needs one event before it hears the function being turned back on.

This release adds no valves and changes no theme settings.

---

## 1.8.1 (2026-09-02)

**List rows and menu items no longer render as dark blocks over a Canvas FX or gradient background.** Knowledge collections in the chat input's **More** menu, the **Download** and **Move** submenus inside a chat's ellipsis menu, and the chat rows in the search modal all sat as opaque slabs on top of the animated background, while the panel around them stayed correctly translucent.

The structural transparency rules matched any element whose `class` attribute contained `bg-gray-` anywhere. Tailwind writes state variants into that attribute as literal text, so `hover:bg-gray-50/40` and `dark:[&>button:hover]:bg-gray-800/60` matched exactly as readily as a real background utility. Elements that have no background at all until you hover them were being handed one permanently, backdrop blur and all. On Open WebUI's current `dev` branch, 452 elements carry a gray background only inside a hover variant.

Both transparency layers now match a background utility at a token boundary instead of anywhere in the string:

```css
[class^="bg-gray-"], [class*=" bg-gray-"],
[class^="dark:bg-gray-"], [class*=" dark:bg-gray-"]
```

A base utility either starts the attribute or follows a space, while a variant is always preceded by its own prefix, so the two separate exactly. No list of exceptions is required, and nothing that genuinely carries a background loses its glass treatment. Panels, modals and dropdown containers keep precisely what they had in 1.8.0.

**Hover highlights return inside the app.** The same over-match applied to the `.app` rule, which sets `background-color: transparent !important`. Since `!important` beats a Tailwind hover rule whatever its specificity, any row whose highlight lives in a hover variant had that highlight suppressed. Those rows now behave the way Open WebUI intends.

This release adds no valves and changes no theme settings.

---

## 1.8.0 (2026-08-09)

**Accessibility contrast checking.** The palette editor now shows a live WCAG contrast report directly under the tonal ramp. Because a Theme Designer Pro theme is applied to *every* user on the instance, a palette that renders text unreadable is an instance-wide accessibility problem — and until now nothing surfaced it.

The report scores the four text-on-background pairs Open WebUI renders for the active mode: main and muted text on the page background, main text on elevated surfaces, and main text on the sidebar. Each row shows a foreground-on-background swatch, the contrast ratio, the palette steps being compared (`50 on 900`, so you can check the comparison rather than take the label on trust), and a badge — **AAA** (≥7:1), **AA** (≥4.5:1), **AA large** (≥3:1, valid for large or bold text only), or **Fail**. A summary reports how many pairs clear AA. It recomputes the instant you move a slider, edit an override, or switch modes.

It measures the colors that **actually ship**, which is not simply the palette:

- **Manual Variable Overrides are applied first.** They are injected after the palette with `!important` and win outright, so a rating that ignored them would describe a color the override replaced. A note tells you how many measured values came from overrides.
- **A disabled palette reports the mode's defaults**, because that is what the theme emits when Enable Palette is off — not your slider values.
- **Colors that only resolve in the live page** — `var(--…)`, for instance — are reported as **Unknown** rather than scored. They resolve to black on the off-screen canvas used for measurement, which would otherwise produce a confident, false "Fail".
- **Contrast is measured against the solid background.** With a Canvas FX or gradient background active the visible backdrop is an animation WCAG cannot score, and the solid color is the fallback every user still sees.
- **Washed-out palettes are flagged**, since the built-in protection shifts text color at runtime and users may see better contrast than the palette alone scores.

The ratios use gamma-correct WCAG 2.x relative luminance, verified against the standard's reference boundaries: black on white is 21:1, `#767676` on white is 4.54:1 (the classic AA-normal edge), `#595959` on white is 7.0:1.

**Also fixed in this release, both pre-existing:**

- **The built-in contrast protection now sees Manual Variable Overrides.** It judged whether a palette was washed out by reading the palette alone, but overrides land in the same variables the designer page is themed from. An override such as `--color-gray-950: #ffffff` lightened the background while the check still read the palette's dark value, so protection stayed off and the designer could draw near-white text on a near-white background.
- **Three-digit hex overrides work properly.** `#abc` was never expanded to `#aabbcc`. Because the palette's color-picker inputs require six digits, a short-hex override made the picker display **black** instead of your color, and its "Aa" legibility badge picked the wrong text color. Colors with alpha also resolve consistently now; the scratch canvas used for resolution was never cleared, so a translucent value could blend into whatever the previous lookup left behind.

Resolved colors are cached, so the report reads values the tonal ramp already resolved rather than forcing its own round-trips to the GPU — dragging a color slider does less of that work per frame than it did in 1.7.9.

This release adds no valves and does not change a single byte of the generated theme CSS.

---

## 1.7.9 (2026-08-09)

**Valve changes now converge across a multi-container deployment.** This only matters if you run Open WebUI as more than one container behind Redis; a single-container install is unaffected and takes no new code paths.

The problem: when you change a valve (say, overlay transparency, or the Canvas API access toggle), Open WebUI reloads the function on the *one* container that served your request. Every other container keeps its cached copy with the old value until something else happens to dispatch an event to it. Because nearly every valve changes what the composed `loader.js` serves, those other containers could keep serving the previous setting to their users for that window. It self-healed, but the window was real.

Now the container that saw the change signals its peers over the Redis channel the function already uses for live theme updates, and each peer re-reads its valves from the database and re-primes. The signal is a distinct control message that never reaches a browser, and it is framed as an SSE comment so that during a rolling upgrade a peer still running 1.7.8 treats it as a harmless keep-alive rather than a malformed event. If a peer cannot read the database, or reads something that no longer validates, it simply keeps its current valves — exactly the pre-1.7.9 behaviour, where it converges on its own next event. A `designer_url` change re-registers routes on the peers too, so even moving the designer path propagates.

There are no valve, UI, or theme-format changes in this release, and the designer page itself is byte-for-byte identical to 1.7.8.

---

## 1.7.8 (2026-08-06)

A review pass over the 1.7.4 hardening found that some of it was wrong, and found more of the same class of problem elsewhere.

**Fixed a regression introduced in 1.7.4.** The sanitizer's numeric guard used `Number()`, and `Number(null)` is `0` — a finite number, so the guard accepted it. Every numeric theme field left unset therefore became `0` instead of falling back to its default. In practice: gradient angles snapped to `0deg`, `intensity` collapsed to grey, and animated gradients froze at `0s`. Any theme relying on a default for one of those fields rendered wrong from 1.7.4 onward. Unset now correctly means unset.

**Closed the remaining injection paths.** 1.7.4 sanitized the generated stylesheet; several surfaces in the admin's own browser were still rendering remote values raw. Theme names and versions went into inline `onclick` handlers in the update list, where a crafted name executed as JavaScript — those values now travel through escaped `data-` attributes read by a delegated handler, so they are never in executable position at all. The tonal-ramp preview, the gradient preset swatches and stop rows, and the mesh dots all sanitize now.

The theme library's rich tooltip was the worst of them: its markup was escaped into an attribute and then read back out with `getAttribute` and assigned to `innerHTML`. The HTML parser decodes entities when it builds an attribute value, so the escaping was undone before the markup reached the sink and a theme named `<img src=x onerror=...>` executed on hover. Rich tooltips are no longer round-tripped through the DOM at all.

**Updates that install code now ask, on every path.** 1.7.5 added a warning for updates that add or change a Canvas FX script. It compared script bodies, but catalog updates do not carry bodies — so it always concluded "no script change" and stayed silent on exactly the path where a hostile script would arrive. Catalog updates now report the risk as *unknown* rather than *none*.

More importantly, the confirmation itself now lives in the one function every update path funnels through. It used to sit on the catalog path alone, which meant the paths that had *already downloaded* the payload — "Update All" and the per-row Update button, where an added script is a known fact rather than a possibility — installed it with no prompt at all. An update that flips an existing script from disabled to enabled warns too, as does one that changes instance-wide custom CSS.

**Allowed Import Domains no longer has a bypass.** The check existed twice, and the older copy failed *open* on a URL it could not parse and matched hosts case-sensitively, so `EVIL.COM` passed an allowlist written in lowercase. There is now one check, and one URL rewriter feeding it: they used to be separate, and the manual import path had a `gist.github.com` rewrite the check did not know about, so a gist was approved against one host and fetched from another. Every remote fetch now re-validates after redirects, so an allowed host cannot hand off to a blocked one, and the community catalog, manifest and bundle go through the same gate — a restrictive allowlist stops the automatic update traffic too, not just the manual button. Every remote response is size-capped, which it was not on any of the automated paths.

**Gradient presets are validated on import.** They are a separate import format with their own file type, and nothing ever validated them — so a preset carrying a crafted colour reached the designer's own markup unchecked. They now go through the same normalization as everything else, at the one function through which every preset becomes live theme data. Themes restored from the server library and from older local storage are validated at the door as well.

**Also fixed:** conic gradients fell through to a linear gradient in one CSS builder and still previewed as linear in two others; the animation-speed clamp enforced its floor but not its ceiling; "Update All" reported success for updates that failed, and now reports what actually happened with a Retry Failed action that retries only the failures; a non-string value in remote theme JSON silently killed the update dialog; a malformed colour could abort CSS generation for a whole theme.

---

## 1.7.7 (2026-08-06)

**Clearer warning on the Canvas API Access valve.** No behaviour change — the valve still defaults to off and works exactly as before. The old description said it passes "the user's auth token", which reads as though it means the admin's. It does not: Canvas FX scripts run on every user's page, so the token handed to a script is *that viewer's*, and a script holding it can call the Open WebUI API with their permissions.

The description now says so plainly, and adds the two things that make the decision ongoing rather than one-off: scripts referencing `document` run on the main thread where a Worker's isolation does not apply, and an installed theme can replace its script later through its update URL. The Canvas FX protocol documentation and the valve reference table carry the same correction.

---

## 1.7.6 (2026-08-06)

Two authorization fixes.

**Revoked tokens are now rejected.** The admin check verified a token's signature and expiry but never asked whether it had been *revoked*. Open WebUI revokes tokens on sign-out and on OIDC back-channel logout, and its own `get_current_user` checks this between decoding the token and loading the user. Theme Designer Pro skipped that step, so a token belonging to a session an admin had explicitly signed out of kept working against the designer and its save endpoint until it expired on its own. Revocation exists precisely for the case where a session is believed compromised, so ignoring it was the wrong default. The check now runs, fails closed on error, and is skipped only on Open WebUI builds that predate the feature.

**Allowed Import Domains now covers automated fetches.** The valve only ever wrapped the manual "Load from URL" button. Community theme installs and theme update checks fetch from URLs supplied by the catalog or by the installed theme itself, and those bypassed the allowlist entirely — the paths where the URL is *not* chosen by the admin, and therefore the ones that most needed gating. All remote theme fetches now share one host check. Blocked hosts are never contacted, so a restrictive allowlist also stops update checks beaconing to third-party hosts. The check runs after GitHub blob-to-raw rewriting, so the host validated is the host actually contacted. An empty valve still means unrestricted, as documented.

---

## 1.7.5 (2026-08-06)

**Theme updates that add or change a Canvas FX script now warn you.** A Canvas FX script is JavaScript that runs in the browser of *every user* on the instance, not just the admin's; scripts that reference `document` run on the main thread rather than in a Worker; and with the Canvas API Access valve enabled they receive the viewer's auth token.

Importing a theme has always warned about this. Updating one did not. A theme that was benign when installed could later serve a hostile script simply by changing what its `updateUrl` returns, and that arrived as one unremarkable row inside a collapsed diff. Both the single-update modal and the "Update All" batch results now show an explicit security warning when an update introduces or replaces a script. Unchanged scripts, whitespace-only differences, and updates that *remove* a script do not warn, so the warning stays meaningful.

**Hardened the cross-frame mouse bridge.** The Canvas FX iframe bridge accepted `postMessage` coordinates from any frame without validating them. Open WebUI renders untrusted content in sandboxed iframes whose origin is `"null"`, so an origin allowlist cannot gate this — the coordinates are the entire payload, so they are now type-checked instead. Previously a non-numeric value could be forwarded into the Worker and throw inside the animation-frame loop, ending mouse tracking for the rest of the session.

---

## 1.7.4 (2026-08-06)

**Security: CSS injection from imported themes.** Theme data was interpolated into CSS without sanitizing. That was safe while every theme was hand-authored locally, but community themes, "Install All", and per-theme update checks all fetch JSON from arbitrary `updateUrl`s, and the importer merged that JSON with a plain spread — no type or content validation. The preset repo's CI schema guards contributions *to the repo*; it never runs on what an installed theme points its update URL at.

Two scopes were affected:

- **Instance-wide (serious).** Colour-override values and several gradient fields flowed verbatim into the *generated theme CSS* — the stylesheet saved server-side and served to every user at `/theme.css` and via `/static/custom.css`. A crafted override value escaped its rule block and injected arbitrary CSS for everyone, enabling selector-based data exfiltration, UI spoofing, and content hiding.
- **Admin's browser.** The community themes browser and the theme update diff rendered remote values into `style=""` attributes, allowing attribute breakout in the admin's own session.

Fixed at both ends: values are validated on import, and sanitized again at every point they become CSS. Legitimate colour syntax is unaffected, including `#hex`, named colours, `rgb()`/`rgba()`, `oklch()`, `var(--x)`, `color-mix()`, and modern slash-alpha forms like `rgb(0 0 0 / 50%)`. `customCSS`, `canvasScript` and `manualOverrides` are deliberately left free-form — arbitrary CSS/JS there is the intended feature.

Verified against the full preset corpus: 33 themes, 132 modes, generated CSS byte-identical before and after.

**Also fixed:** `compareGradientProps` treated `null` and `false` as different values for boolean flags, so a theme loaded without normalization compared against a normalized one showed a "Diff" badge for a difference that did not exist.

---

## 1.7.3 (2026-08-05)

Two fixes from a full audit pass:

- **Global Reset no longer jams saving.** A reset broadcasts the same `theme-disable` event as a function toggle, and since 1.7.1 the designer responded by holding every subsequent save — waiting for a re-enable that would never come, because the function was running the whole time. The broadcast now carries a `reason`, and the designer only holds saves on a real disable. Older payloads are treated as a real disable, so mixed versions fail safe.
- **The preset library gets the same disabled-state protection as themes.** Importing presets or saving snapshots while the function was toggled off fired into a `503` with a misleading "sync failed" toast and the data was lost. Library syncs are now held and replayed on re-enable, including the mid-flight case.

---

## 1.7.2 (2026-08-05)

**Disabling the function now clears the theme on clients that were not watching.** Regression introduced in 1.7.0: the flash-free palette subset moved from an inline `<style>` block into the shared `/static/custom.css`. The disable handler strips its own elements by id, but that stylesheet belongs to Open WebUI and carries other plugins' fragments and any CSS you wrote there yourself, so it cannot simply be removed — and a `<link>` is only re-fetched on a full page load. The result was a partially themed UI (palette colours, no canvas or gradient) surviving a disable indefinitely.

Most visible on a phone PWA: iOS kills the SSE connection when the app is backgrounded, so the `theme-disable` broadcast never arrives and the client only learns of it on resume.

The bootloader now re-points that stylesheet at a cache-busting URL when the theme is switched off, re-fetching the freshly composed file without this plugin's block. Other plugins' fragments and your own hand-written CSS are preserved. This runs both on the `theme-disable` broadcast and on any fetch that comes back empty, which is the path a resuming PWA takes.

---

## 1.7.1 (2026-08-05)

**Theme changes made while the function is disabled are no longer lost.** The save endpoint answers `503` whenever the function is toggled off, which is intended — a disabled function should not persist themes. But the designer went on accepting edits, fired each one into a rejection, and reported it as a generic "server sync failed". Toggling the function back on then made every client fetch the theme from *before* it was switched off, while the designer still displayed the newer one it had never managed to save.

The designer already knew the function was off (its status badge has its own SSE connection), it just wasn't acting on it. Now:

- Saves are held rather than fired into a `503`, with a message that says the function is disabled and the change is kept locally.
- Toggling the function back on republishes the theme you selected while it was off, and says so.
- A `503` arriving mid-flight (toggled off while a save was already in flight) latches the same state instead of reporting a network error.

---

## 1.7.0 (2026-08-05)

**Themes no longer patch `index.html`.** The bootloader and theme CSS are published into Open WebUI's shared `/static/loader.js` and `/static/custom.css` and composed per request. See [Shared Static Assets](README.md#-shared-static-assets). Upgrading is automatic: leftover blocks from 1.6.2 and earlier are removed once, on the first event.

Consequences worth knowing:

- The frontend build directory no longer needs to be writable.
- Themes reflect the latest save on every page load, instead of waiting for the next `event()`.
- The whole class of duplicate-block and stale-embedded-CSS bugs is gone, because nothing is written.
- Canvas FX scripts are no longer inlined into the page; they arrive with the `/state.json` fetch, so a background animation starts a fraction of a second later than before. Colors, layout and gradients are unaffected and still apply before first paint.

**Save-path fixes** (all pre-existing, most visible when the designer is open beside the main app):

- Saving a theme could persist the *previous* theme's state. The designer re-read its state from `localStorage` when its debounced POST fired, and any other tab's write-through could land in that window — so the POST paired the new CSS with the old state. The state is now captured at call time.
- The client applied `/theme.css` and `/state.json` from two independent fetches, so the page could render one theme's colors against another's canvas until the slower response arrived. Both are now applied atomically, and a failed half aborts the pair instead of being read as "no theme".
- Cross-tab `storage` events repainted on each key separately. Because the designer writes its two keys a network round trip apart, that published a half-updated pair. Storage events now coalesce into a single re-read of a coherent pair from the server, and no longer repaint the designer page out from under the admin.

