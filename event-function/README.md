# ⚡ Theme Designer Pro (Event Function)

> Instance-wide theme designer for Open WebUI: an admin page in Settings or at its own URL, themes saved on the server, live push to every open page (SSE), draft mode, and personal themes for every user.

![Version](https://img.shields.io/badge/version-1.33.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Open WebUI](https://img.shields.io/badge/Open_WebUI-≥0.14.0-orange)
![Type](https://img.shields.io/badge/type-Event_Function-teal)

---

> [!IMPORTANT]
> **Event Function vs. Tool: which should you use?**
>
> Theme Designer Pro is available in two forms that target different audiences:
>
> | | **Event Function** (this file) | **Tool** (legacy) |
> |---|---|---|
> | **Instance theme** | Yes: the admin's theme for every user | No |
> | **Personal themes** | Yes: each user's own theme, saved with their account. On by default (**Allow Personal Themes**) | Per browser only, in `localStorage` |
> | **Where you design** | A **Themes** tab in Settings, the designer's own URL, or a chat through the Launcher Tool | Inside a chat, as a tool call |
> | **SSE live push** | Yes: every open page updates in real time | No |
> | **Draft mode** | Yes: preview the instance theme before publishing | No |
> | **Community Themes browser** | Yes: curated themes with one-click install | No |
> | **Sidebar / overlay transparency** | Yes: each theme's **Surfaces**, per mode | No |
> | **Multi-worker support** | Yes: Redis pub/sub when `REDIS_URL` is set | No |
> | **AI-driven theming** | Yes: the **AI** button in the designer, or describing a theme in a chat with the Launcher Tool | Yes (`apply_theme()` tool method) |
> | **Development status** | Actively developed | Legacy, no longer updated |
>
> **Use this Event Function.** It covers the Tool's personal themes too: every user gets a **Themes** tab in their own Settings, unless an admin turns **Allow Personal Themes** off. A personal theme follows the user to every browser, instead of living in one. The [Tool variant](../tools/) is legacy and gets no more updates. Users moving from it can start their personal theme from the one the Tool left in their browser.
>
> Add the optional **[Launcher Tool](../launcher/)** companion to open the designer from a chat, or to describe a theme in a chat and have it applied, as the Tool did.

---

Theme Designer Pro (Event Function) is a theming engine for Open WebUI. Admins design the instance's theme on a page at a configurable URL (default: `/api/v1/theme-designer`), or in a **Themes** tab in Open WebUI's Settings. Themes are saved on the server and pushed to every open page in real time via Server-Sent Events. Palettes are built in the OKLCH color space, a separate one for each of Open WebUI's modes.

The [Tool variant](../tools/) runs inside a chat's iframe. This one is a page of its own: no iframe sandbox flags and no "Same Origin" setting needed.

---

## ✨ Key Features

- ⚡ **Server-Side Persistence:** Themes are saved to `DATA_DIR/theme/` on the server and served through Open WebUI's shared static assets (`/static/loader.js` + `/static/custom.css`). Every user sees the colors and custom CSS of the instance theme, or of their own, from the first paint. The gradient, the see-through panels and the animation follow as soon as the script runs. Nothing is written to the frontend build.
- 📡 **Real-Time SSE Push:** When you save a theme, every Open WebUI page that shows it gets the update via Server-Sent Events, without a refresh. With several workers, set `REDIS_URL`: saves then reach the pages of every worker over Redis pub/sub. Without it, pages connected to another worker get the theme on their next load.
- 📝 **Draft Mode:** Preview instance theme changes in your browser tab before publishing to all users. A draft lives in that tab's `sessionStorage`, so it survives a reload, other users see nothing of it, and closing the tab discards it. Click **Publish** (or switch back to **Live**, which asks first) to push it to everyone the theme reaches, or **Discard** to go back to the live theme. What you save to a gallery goes to the server in Draft too. Uploaded pictures are files on the server, so a draft leaves them alone: one it removes or resets is deleted on **Publish**, and uploading waits for Live mode. The personal designer has no Draft mode, because only its owner sees the result.
- 🌈 **OKLCH Color Engine:** Hue, Chroma and Lightness make a whole tonal ramp in the OKLCH color space, which Tailwind v4 uses too. Hit **✦ Randomize** for random base colors, or **◎ Extract** to take them from an image: its dominant color, from a saturation-weighted hue histogram, sets hue and chroma, and lightness goes back to the mode's default. Pasting an image with `Ctrl+V` does the same. _(Pro-Tip: Double-click the label of the Hue, Chroma, Lightness, Gradient Direction, Strength, Animation Speed or any Surfaces slider to reset it to its default value. The **Accent Colors** label resets all three accents.)_ Under each accent it says what of the theme uses it, and **Use accents in Open WebUI** gives them to links, switches, the Send button, selected items, marked text and quotes
- 🖥️☀️🌙 **Multi-Mode Design Engine:** Each mode has a design of its own: palette, overrides, custom CSS, animation, gradient and Surfaces. Switch between System, Dark and Light with the segmented toggle. Theme files also hold a design for **OLED** and **Her**, two modes that Open WebUI had before 0.14.0. A theme keeps both, in the gallery and in exported files, but the designer doesn't show them and pages don't get their CSS.
- 🌓 **True OS Integration & System Mode:** In System mode, Open WebUI follows the device's light or dark preference, and the designer edits the design in use at that moment. The generated CSS has native `@media (prefers-color-scheme)` blocks, so the colors fit even before Open WebUI has set its own mode class.
- 🔄 **Selective Cross-Mode Synchronization:** The **Sync** button in the footer copies the mode on screen to the others. With the **Auto Sync** valve on (the default), it copies everything to every other mode at once. A theme you apply from the gallery goes to the mode on screen, or, with the footer's **Themes on both modes** switch on, to every mode. It is on from the start. With the valve off, both open a dialog instead, where you choose the target modes and the parts: OKLCH Palette, Variable Overrides, Custom CSS Snippet, Canvas FX Script, Gradient Background, Surfaces and Auth Page Visibility. Colored badges show which parts differ, and each part's ▾ shows how. When both modes show the same gallery theme, the dialog gives the target the theme's own version of each part, except for parts you left out or changed, which come from the current mode.
- 🔄 **Live Cross-UI Detection:** Change Open WebUI's mode in another tab of this browser and the designer follows. In System mode it follows the device's setting too. It also works the other way: picking a mode in the designer switches Open WebUI to it in this browser, except in Draft.
- 🔑 **Auth Page Theming:** Choose which parts of your theme (Foundation Colors, Custom CSS, Canvas FX and Gradient Background) show on Open WebUI's login and signup screens. Each part has its own **Shows on** choice: **App**, **App + sign-in** or **Sign-in only**, which keeps that part off the rest of Open WebUI. A new theme starts with its colors, custom CSS and gradient on both, and with its animation in the app only, because a hostile script on the sign-in page could read a password. For the same reason a theme from a file, the clipboard or an address comes in with its animation in the app only, and the notice says so. Themes published in this repository come in as they are, from Community Themes, an install link or their address on the `main` branch, and so does a gallery backup from disk. The **Backgrounds** tab can also give the sign-in page a picture of its own.
- 🎇 **Canvas FX Animations (Web Worker Powered):** Put interactive JavaScript animations in the background of Open WebUI. They run in a Web Worker via `OffscreenCanvas`, so they don't block the page. A script that uses `document`, one that fails in the worker, or any script in a browser without `OffscreenCanvas` runs on the main thread instead. A script whose first characters are `/* tdp:isolated */` always runs in a sandboxed frame with no cookies, storage, page or network access, and doesn't run at all without `OffscreenCanvas`. Open WebUI's panels become see-through so the animation shows behind them. Drop `.js` files anywhere on the designer to import animations.
- 🎨 **Theme-Aware Animations:** Canvas FX scripts can draw in the theme's own colors. The engine sends the active mode's palette (background, surface, text, muted and the theme's three accents, as hex and as 0 to 1 floats for WebGL) with `init` and again whenever it changes, so a script that uses it recolors live as you edit the palette or switch modes. It's opt-in: scripts that ignore it keep their own colors.
- 📅 **Scheduled Themes:** Give a theme from your gallery a time, such as a holiday. It goes on for everyone by itself, once or every day, week, month or year, and afterwards the theme from before comes back. You see all of them in a month, where you click a day, or drag. No designer has to be open.
- 🌧️ **Animations That React to the AI:** Canvas FX scripts can show what the AI is doing. Rain falls with the words it writes, and koi circle while it thinks. Scripts are told the state and the number of characters, never the text.
- 🔊 **Context-Aware Animations:** Canvas FX scripts can react to the conversation. The engine estimates the tokens of the messages on the page (at most every 2 seconds, during streaming too) and reads exact counts from the model's answers as they come over Open WebUI's socket. Both arrive as `context` messages. Other scripts can send context data of their own with the `owui-canvas-context` CustomEvent. Only scripts that read `context` get any of it.
- 🎭 **Community Themes Browser:** Browse, search, sort, preview and install curated community themes in the Themes tab, one at a time or all at once. Installed themes go to your gallery and aren't applied until you pick one. **Remove** on an installed theme takes it out of the gallery again. The grid reads the [presets repository](https://github.com/silentoplayz/theme-designer-pro-presets)'s `docs/catalog.json`. With **Enable Theme Update Checks** on, it also reads `manifest.json` to offer updates. The **Enable Community Themes** valve hides the grid and skips its catalog fetch.
- 🪟 **Surfaces Tab:** Set, per mode, how see-through the sidebar, menus, dialogs and the other layers over the background are. Start from a look, **Solid**, **Frosted**, **Glass** or **Clear**, each with a preview, which sets every layer at once. **Solid** is Open WebUI's own look and turns the tab's switch off. The rows appear once the switch is on or another look is chosen. Then fine-tune each row with an **Opacity** slider (0% clear to 100% solid) and a **Blur** slider (up to 40px): **Sidebar**, **Message input**, **Tabs drawer**, **Cards and panels**, **Buttons**, **Menus and tooltips**, **Dialogs**, **Behind dialogs** (**Darkness** and blur of the page behind a dialog) and **Top fade** (opacity only; 0% hides it). Double-click a slider's label to reset it, or press **Reset all** beside the switch to put every slider in the mode back at once. A row at its defaults changes nothing, so turning the switch on has no effect until you move a slider, and with the switch off no row has any. Surfaces export with the theme and sync between modes.
- 🖼️ **Backgrounds Tab:** A card for each place that can have a picture, with a small view of the page that shows the picture, its **Opacity** and the **Dimming** as you change them. Fade Open WebUI's own background images into the theme: each person's **Chat Background Image** from Open WebUI's Settings (**Preferences**), every model with a background image, and in a personal theme every folder of yours with one, in the folder and in each chat inside it. **Dimming** sets how much of Open WebUI's dimming layer covers them, and a switch decides whether the Canvas FX animation draws over them. These pages can each have a picture of their own, also when one is open as a tab beside a chat: **Workspace**, **Library (Notes)**, **Calendar**, **Tasks**, **Teams**, **Channels**, **Settings**, **Automations** and **Playground**, plus the **Sign-in page** in the instance designer. A picture is an uploaded PNG, JPEG, GIF or WebP of up to 5 MB or an `https://` address, with its own **Opacity**. Any page but the sign-in page can also show each viewer's own Chat Background Image. The tab is one set for all modes. It isn't part of gallery themes, and Undo doesn't cover it.
- 🤖 **AI Consultant:** The **AI** header button turns a few words, such as "warm copper", into a palette and, when it suits, a matching gradient, for every mode or only the one on screen. A model on your instance answers: the one in the **AI Consultant Model** valve, or the System Model.
- 👤 **Personal Themes:** With **Allow Personal Themes** on (the default), every user, admins included, gets a **Themes** tab in the *Personal* section of Settings for a theme only they see. It's saved with their account, so it follows them to every browser, and their saves update only their own open pages.
- 🏠 **Themes Widget for Home:** People can put rows of the community themes on their Home and wear one with a click, with **Undo** beside it. Only their own theme changes.
- 👩‍💻 **Custom CSS Editor:** Write raw CSS in the Style Overrides tab. The editor indents with `Tab` (2 spaces; press `Escape` first to leave the editor with `Tab`), keeps the indentation on a new line, closes brackets, quotes and parentheses, and numbers the lines. Save your favorite tweaks to your own CSS snippet gallery, which starts empty.
- 🛡️ **Auto-Scoped CSS Injection:** The Auto-Scope toggle wraps your code in the mode's selector (for example `html.dark`) as a native CSS nesting block, so it applies in that mode only, and moves `@keyframes` out of the block, where they work. The `OWUI_*` marker comments that the function uses to take a theme apart for the sign-in page are made harmless in your CSS, so it can't pass for one of them.
- 🎯 **Variable Overrides & Manual CSS Variables:** Override single color variables with a color picker. Each swatch has an `Aa` contrast preview. Click a step's name in that list to copy its CSS declaration (e.g., `--app-base-800: #1a1a2e;`). The Manual Variable Overrides editor takes CSS custom property declarations that come _after_ the generated palette, so they win over it. The variables that the palette itself sets are the exception while it is on: its twelve steps, which you set in **Core Palette**, and `--app-bg` and `--app-fg`, which follow from it. Its two ends, `--app-base-0` and `--app-base-1000`, can be set there, also by their old names `--color-white` and `--color-black`.
- 🔒 **Smart Locking / Pinning:** Lock single color variables with the 🔒 icon, or all of them with "Lock All" / "Unlock All". Picking a color locks it. Locked colors keep their value when you move a palette slider, randomize or extract from an image; overrides that aren't locked are dropped then.
- 📋 **Smart Clipboard Parsing:** Paste a theme's JSON, or a Canvas FX, CSS or gradient preset backup, anywhere outside a text field. The designer reads it and asks before it imports anything, with a warning when a Canvas FX script comes along. **Import Without Applying** only adds a theme to the gallery.
- 🎨 **Gradient Background Builder:** Design gradient backgrounds in the Gradient tab. Choose linear, radial or mesh (conic ones come in through imported themes and presets), place up to 16 color stops, set direction and strength, and animate the gradient at a speed of your choice. Ships with 12 built-in presets: Midnight, Emerald, Amethyst, Sapphire, Aurora (animated), Sunset, Ocean, Neon, Nebula (mesh), Lagoon (mesh), Ember (mesh), and Arctic (mesh). Save, import, and export your own. Open WebUI's panels become see-through for a gradient as they do for Canvas FX.

- 📋 **Theme Metadata & Versioning:** Attach metadata when saving: Name, Description, Author, Theme Version, Target Open WebUI Version, Repository URL, and Theme Update URL. It's part of exported `.json` files and stays with a theme through imports.
- 🔔 **A word when a newer version is out:** The instance designer tells admins when a newer Theme Designer Pro is on GitHub, also when fixes came out under the same version number, with links to the release notes and the file. **Hide** puts it away until the next one. It reads the same list of versions as the theme updates do, sends nothing about your instance, and installs nothing by itself. A copy you edited is only compared by its version number. The **Enable Theme Update Checks** valve turns it off too.
- 🔄 **OTA Theme Update Checking:** A theme with a Theme Update URL can be checked for a newer version at that address: with the ⟳ button on its card, or for all themes with the **Updates** header button. The dialog compares the versions and can show what changes. An update asks before it switches on parts you left out when you applied the theme, and before it replaces parts you changed since, the three accents included. It leaves the animation's **Shows on** choice as you have it. An animation that it adds to a mode without one goes where the theme's other modes have theirs, and a theme's first animation comes in as from an import. The warning says when the script would run on the sign-in page too. The **Enable Theme Update Checks** valve turns all of these requests off.
- 🌐 **Community Theme Import via URL:** The Import button opens a dialog where you paste the address of a theme file and click **Load URL**, or pick a file from disk. CSS snippets, Canvas FX scripts and gradients have the same dialog. Addresses of files on `github.com` and of gists are converted to their raw content.
- 📦 **JSON Viewer:** The header's **JSON** button shows the current theme as formatted, read-only JSON, with a Minify toggle and a Copy button.
- 📚 **Theme Library & Snapshots:** Save as many versions of your design as you like. A snapshot holds every mode with its palette, overrides, locks, manual variables, custom CSS, Canvas FX, gradient, Surfaces and **Shows on** choices, but not the Backgrounds tab. The gallery's toolbar has search, sort, filter, import, export all, save as new and delete all.
- 🔍 **Library Search, Filter & Sort:** Search the theme gallery, filter it by feature (Palette, Custom CSS, Canvas FX, Gradient, Overrides, Linked), and sort it by name, up or down, or leave it in its own order, where a theme you save or import comes first. The Canvas FX and gradient galleries can be filtered by type, and the CSS snippet gallery has search and sort. Tooltips show a theme's name, version, author, description and feature tags.
- 📦 **Mass Import, Export & Wipe Portability:** Export a whole gallery or a single theme, script or snippet, and get a backup of the theme in use and every gallery at once with **Export All Backups** at the top of the 📖 Docs. The file with your themes starts with the theme in use, and with your draft if there is one. When you import that file, the designer asks whether to put its first theme on. Import with the file picker, or drop `.json`, `.js` and `.css` files (up to 16 MB each) anywhere on the designer: each goes to the gallery it belongs in. An entry that isn't valid, such as a theme without Dark and Light modes or a preset whose code isn't text, is skipped, the rest of the file still imports, and the summary says how many were skipped as invalid. Entries you already have are skipped too. A preset without a name is named by its place in the file, such as **Animation 2**, **Snippet 3** or **Gradient 4**. Each gallery's trash icon empties it.
- ⏪ **Undo & Redo History:** Step through the last 49 changes with the footer's Undo and Redo buttons or `Ctrl+Z` / `Ctrl+Y`, with `Ctrl+Shift+Z` also redoing (`Cmd` on macOS; not while typing in a field). The Backgrounds tab and the galleries aren't part of the history. `Escape` closes an open dialog, and `Enter` confirms it when no field or button has the focus. An open dialog keeps `Tab` among its own controls, and closing it returns focus to the button that opened it (after a delete, to the theme now in its place). `Escape` or a click outside a JSON editor you typed in asks before it drops your edits.
- 📋 **CSS Export:** The header's **CSS** button shows the theme's CSS for Dark, Light and System, with a Minify toggle, Copy to Clipboard, and Download as a `.css` file. It's the way to use a theme without the function, for example as Open WebUI's `custom.css`. An animation isn't CSS, so it isn't in it.
- 👁️‍🗨️ **Self-Adapting UI & Contrast Protection:** The designer takes on the colors you pick. It measures its own text, muted text and accent against the backgrounds they sit on and picks colors that meet WCAG AA (4.5:1 for text, 3:1 for the accent and the keyboard focus ring), so it stays legible with very washed-out palettes. A contrast report in the Core Palette tab rates the theme's own colors by WCAG levels.
- 🪄 **Native Open WebUI Aesthetic:** The designer looks like a part of Open WebUI and uses no outside libraries. Its font, Inter, comes from Open WebUI itself. Code shows in the device's own font.
- 📱 **Fully Responsive:** The designer adapts to tablets (768px and narrower) and small phones (390px and narrower). From 768px down, the header's buttons show only their icons.
- 💾 **Session Persistence:** A reload brings you back to the tab of the designer you were on, in each browser tab.
- ⏪ **Legacy Data Migration:** Galleries that old versions kept in the browser move to the server when the designer opens. A theme in the single-palette format from before modes (a top-level `h`, `c` and `l`, and neither a `dark` nor a `light` mode) can still be read from a file, a paste, a library backup or an install link.
- 🔌 **Function Lifecycle Integration:** Switching the function off takes the theme's CSS out of the shared `custom.css`, tells every open page to drop the theme (`theme-disable`), and clears its copies in `localStorage`, without a refresh. The loader script stays, idle, to keep the live connection. Switching the function back on publishes the theme to every page again.
- ☢️ **Safe Nuclear & Factory Resets:** **Reset Mode** puts the current mode back to the designer's defaults, Open WebUI's own look with everything off, and **Global Reset** does the same for every mode. Both also reset the Backgrounds tab and delete its uploaded pictures, keep your galleries, and offer to save a snapshot first. **Factory Reset**, at the top of the **📖 Docs** page, deletes everything that designer holds: its theme, its galleries and its uploaded pictures. In the instance designer, other people's personal themes stay. It offers to download a backup first, the same as **Export All Backups**: the theme in use and your galleries, but not the uploaded pictures or the settings of the Backgrounds tab.

---

## 🎭 Preset Gallery

Browse and live-preview every community preset in the **[preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/)**, or design a theme in your browser in the **[Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/)**. Their **Install on my Open WebUI** button opens your designer with the import ready, and nothing installs until you confirm it there. You can also download the file and drop it on the designer. Anyone can write an install link, so a theme or CSS snippet it brings gets [the check a chat theme gets](#optional-launcher-companion-tool), Manual Overrides included. The presets themselves live in **[this repository](https://github.com/silentoplayz/theme-designer-pro-presets)**: Canvas FX scripts, themes and gradients.

### Quick Import

**Import everything at once:** in the **Themes** tab, click the upload icon (**Import a theme or backup**) in the toolbar of your gallery, paste this URL and click **Load URL**:

```
https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/everything.json
```

Or import individual categories there:

| Bundle | URL |
|---|---|
| All Canvas FX | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/canvas-fx-all.json` |
| All Themes | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/themes-all.json` |
| All Gradients | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/gradients-all.json` |
| Still Gradients | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/gradients-still.json` |
| Animated Gradients | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/gradients-animated.json` |

Everything lands in your galleries. An import that brings new themes also applies the first of them to every mode, in place of the designs you have there. In Live mode everyone sees that, and **Undo** takes it back. If that theme runs a Canvas FX script, as the first one in these bundles does, the designer asks first: choose **Cancel** to only fill the galleries.

You can also import a single preset by pasting its file's GitHub URL into the Import dialog of its own tab: a theme in **Themes**, a script in **Canvas FX**, a gradient in **Gradient**. `github.com` file links and gist links are turned into raw ones for you.

---

## 🚀 Installation

1. As an admin, open **Settings** in Open WebUI and choose **Functions**
2. Click **+** (**Create**)
3. Select all of the starter code in the editor and paste the contents of [`theme_designer_pro_event.py`](theme_designer_pro_event.py) over it
4. The name, ID and description fill in from the code. Leave the starter selector (**Filter** or **Event**) alone: Open WebUI reads the type from the code you paste
5. Click **Save & Create** and confirm Open WebUI's warning about running code
6. Turn the function on in the **Functions** list (new functions start off). The designer is then available at `/api/v1/theme-designer`

> **No sandbox flags required.** Unlike the Tool variant, this event function serves a page of its own, so the designer needs no "Same Origin" setting. Only the optional Launcher below does.

> [!WARNING]
> **Running behind nginx, Cloudflare or another reverse proxy?** Check four things:
>
> - **Streaming.** Open pages hear of theme changes over a live stream. It sends `X-Accel-Buffering: no` and `Content-Encoding: identity`, so stock nginx passes it on at once, even with `proxy_buffering` on. Add `proxy_buffering off;` (or your proxy's equivalent) when your proxy or CDN ignores that header, or when nginx has `proxy_ignore_headers` set to drop it. Without streaming, other users and devices see a change only after they reload.
> - **Caches.** The function's answers say that nothing in between may keep them, and a CDN goes by that unless a rule of yours overrides it, such as one that keeps every `.css` and `.js` file. Pages notice an old copy of a theme and ask past it. An old copy of `/static/loader.js` they can't notice, and go on with the function's former version after an update. So leave `/static/loader.js`, `/static/custom.css` and everything under `/api/` out of such rules, and clear the cache once if they were in one.
> - **Size limits.** Picture uploads go up to 5 MB and theme saves up to 64 MB. nginx allows 1 MB by default, so set `client_max_body_size 64M;`.
> - **The host name, over plain HTTP.** If Open WebUI's **WebUI URL** setting (`WEBUI_URL`) is set, it must be the address people open, port included. If it is empty, the proxy must forward the host and port the browser asked for (`proxy_set_header Host $http_host;`). Otherwise saves and uploads answer 403 (see the [routes section](#-api-routes)).
>
> The in-app documentation (📖 Docs → Section 21: Reverse Proxy Configuration) has examples for nginx, Caddy, Apache, and Traefik.

### Optional: Launcher Companion Tool

The [Launcher Tool](../launcher/) is a small companion that brings the designer into an Open WebUI chat:

- _"Open Theme Designer Pro"_ opens the designer inside the chat. Users get their own personal theme, which needs **Allow Personal Themes** on; admins get the instance theme, or their own when they ask for it.
- _"Make my chat a koi pond"_ or _"a warm copper theme"_ builds a whole theme and shows it as a card with a live preview: a palette and accent, frosted glass panels, and an animated Canvas FX background or a gradient. The animation comes from the presets catalog, or the chat model writes a new one, which runs isolated and can only draw. **Apply** puts the theme on as the user's own personal theme and adds it to their gallery; **Undo** puts back what they had. An admin who asks for it _"for everyone"_ changes the instance theme instead.

To apply a theme or open the designer in a chat, everyone who uses it needs **iframe Sandbox Allow Same Origin** turned on in their own settings: **Settings > Preferences**, under **Previews** (**Artifacts** in 0.14.0). Without it, the card still previews the theme and says which setting is missing. It calls the place **Settings > Interface**, which is now **Settings > Preferences**. The [Launcher's README](../launcher/README.md) covers installing it, what that setting allows, and why a link can't change anyone's theme.

**The check on CSS from a chat or an install link:** it can't fetch anything. The designer refuses an `@import`, a `url()`, `image-set()` or `src()` that isn't a quoted `data:` URL such as `url("data:…")`, however it's escaped, and a comment or string left open. A chat theme also brings no Manual Overrides; those of an install link get the same check. CSS that you write in the designer, or bring in from a file, a paste or an address you type, isn't checked.

---

## 🛠️ Usage Instructions

1. **Open the Designer:** In Open WebUI, open **Settings** and choose **Themes** in the Admin section, after **Interface**. You can also go straight to the designer URL (default: `/api/v1/theme-designer`), which shows it full screen.
   - **Personal themes:** with **Allow Personal Themes** on, every user, admins included, also gets a **Themes** tab among their own settings, after **Personalization**, or after **Preferences** where there is no Personalization. It opens the same designer on their own theme, which only they see. Until they change something, they see the instance theme; their first change saves their personal theme. **Use instance theme** removes it again, with the pictures uploaded for it, and keeps their saved themes. An admin with a personal theme sees that one on their own pages, not the instance theme, and a bar in the instance designer says so.
2. **Design your Theme:**
   - Use the **Segmented Toggle** to choose the mode you design: **System**, **Dark** or **Light**. System edits whichever of Dark and Light your device is set to
   - Use the **Themes** tab to browse, install, and manage community themes and saved snapshots
   - Use the sliders on the **Core Palette** tab to adjust your foundation colors, override individual color variables, and lock specific shades
   - Under **Palette Steps**, click a hex value to copy it, or a color to change it
   - Switch to the **Style Overrides** tab to write raw CSS tweaks
   - Switch to the **Canvas FX** tab to add interactive JavaScript background animations
   - Switch to the **Gradient** tab to design gradient backgrounds using the visual builder
   - Switch to the **Surfaces** tab to set the opacity and blur of the sidebar, message input, Tabs drawer, cards, buttons, menus, dialogs, the page behind dialogs, and the top fade (opacity only), per mode
   - Switch to the **Backgrounds** tab to fade Open WebUI's background images into the theme, set their **Dimming**, and give the sign-in page (instance theme only) and the other pages a picture
   - Use the **AI** header button to describe a theme in words, such as "warm copper"; a model on your instance picks its palette and, when it suits, a matching gradient, for every mode or only the one you're editing
   - Use the **Updates** header button to check all your themes for available updates
   - Use the **JSON** header button to inspect or copy your full theme state, and the **CSS** button to copy or download the theme as a stylesheet
3. **Draft vs. Live:** Click the **Live / Draft** switch in the footer to preview changes before publishing. While in Draft mode, only that browser tab sees the changes. Click **Publish**, or the switch again, to push them to everyone the theme reaches. The personal designer has no Draft mode.
4. **All changes auto-save.** Each change is saved on the server and shown on every open page it reaches. A single change goes out after 40 ms. Changes in quick succession, such as a slider being dragged, go out as one save at the next short pause (up to 250 ms).
   - **In Draft mode** the theme stays in the tab. Gallery changes are still saved, and picture uploads wait until you publish.
   - **A theme save that fails** (the function is off, a server error, no connection) is never sent again on its own, since another designer may have saved since. The instance designer switches to Draft mode with a message and keeps the change as a draft until you **Publish** it. If the function was off, turn it on first. The personal designer shows a **Retry** bar and holds its saves until you press it. Retry asks first if the theme was saved somewhere else since. The change is also kept in the browser tab, so after a reload, or after Settings was closed, the personal designer offers to save it when it next opens. While it waits, the designer doesn't reload for another tab's save.
   - **A theme save that is refused**, for example because it is too large for the proxy or your sign-in has ended, is kept in the same way, and the message says why. Fix the cause, then press **Publish** or **Retry**.
   - **A gallery change that fails** waits on the page and goes with the next gallery change. One the server refuses, such as one over the size limit, says why.
   - **When another designer saves the gallery,** a page in Live mode reloads to show it. A page in Draft mode, or holding a personal save, keeps its theme, says so, and pauses its own gallery saves until you reload it, since each one sends the whole gallery. A gallery change that still waits then, or that you make while paused, is not saved, and the page says so after it reloads.
   - **Leaving or reloading the page** asks first while a personal save or a gallery change waits, and in the moment any change takes to reach the server.
   - **Global Reset**, **Factory Reset** and **Use instance theme** drop what waits.
   - **When the saved theme can't be read,** the designer says so and opens on this tab's Draft, else this browser's own copy, else the defaults. The instance designer opens in Draft mode on every load until the theme is replaced, and **Publish** asks first. The personal designer saves nothing until you change something. **Undo** on a chat card that applied a theme over an unreadable one can't put it back, and says so.
   - **When the file itself can't be read,** the theme's or the gallery's, as with a network drive that is away for a moment, the designer doesn't open and says so, and nothing is saved over it.

**Pro-Tip for Custom CSS:** Not sure what to target? Press `F12` (or right-click > Inspect) to open your browser's Developer Tools. Use the element picker to find the exact class names and IDs used by Open WebUI (e.g., `.user-message` or `#sidebar`).

---

## 🏠 The Themes Widget

Everyone can have the community themes on their Home. It needs Open WebUI 0.14.1 or later.

1. **Nothing to turn on:** An artifact called **Themes** is in everyone's Library from the start. If you don't want it, turn off **Show Themes Widget** in the function's valves.
2. **Put it on Home:** Each person clicks the pencil on their Home, then **Add widget**, and picks **Themes**. The function can't do that for them.
3. **Wear a theme:** A click on a card puts the theme on for that person alone, in Dark and Light, and saves it to their gallery. The theme they wear has a mark. **Undo** brings back what they had before, in the same browser tab.
4. **See them all:** Opened from the Library, the artifact is a page with every theme and a search.

People without the **Artifacts** permission don't see it. The list, the pictures and the themes come from this repository on GitHub, loaded by the browser of whoever uses the widget. If you set `IFRAME_CSP` for Open WebUI, it has to allow `https://raw.githubusercontent.com` in `connect-src` and `img-src`. Someone whose theme came from the widget can change it in their own **Themes** tab in Settings, like any other.

The artifact belongs to the function: an update of the function replaces its files, and it is removed when you turn off the valve or the function. To show it to some people only, change its access in the Library. That choice stays until it is removed.

The widget is made after [Theme Gallery by zmnatz](https://github.com/zmnatz/open-webui-plugin-protocol), under the MIT License.

---

## 🎨 Custom CSS: Changing Fonts

You can change the font of Open WebUI by pasting a CSS rule into the **Style Overrides** tab.

Set the font on the document root and the form controls, then let it **inherit** down. Form elements (`input`, `textarea`, `button`, `select`) are listed too, because browsers give them a font of their own by default. Avoid painting the font onto the universal selector `*`: it clobbers icon fonts and code/math spans.

**1. The "Native OS" Vibe** (Uses San Francisco on Mac, Segoe on Windows)

```css
html,
body,
input,
textarea,
button,
select {
	font-family:
		-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, Helvetica, sans-serif !important;
	letter-spacing: -0.01em !important;
}
```

**2. The "Hacker Terminal" Vibe** (Forces monospace coding fonts)

```css
html,
body,
input,
textarea,
button,
select {
	font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', 'Courier New', monospace !important;
}
```

**3. The "Editorial" Vibe** (A serif font with more line spacing)

```css
html,
body,
input,
textarea,
button,
select {
	font-family: 'Georgia', 'Cambria', 'Times New Roman', serif !important;
	line-height: 1.65 !important;
}
```

_Paste one of these into the Style Overrides editor and check "Enabled". It applies to the mode you're editing, so paste it in each mode you want it in, or turn "Auto-Scope" off to have it in all of them. The browser uses the first font in the list that the viewer's device has. Code keeps its own font._

---

## 🔧 Valve Configuration

In Open WebUI, open **Settings > Functions** and click the ⚙️ (**Valves**) of **Theme Designer Pro**. Open WebUI writes some names a little differently there, such as "Enable Canvas Fx".

#### 🎛️ Feature Toggles

| Valve | Type | Default | Description |
|---|---|---|---|
| **Enable Canvas FX** | `bool` | `true` | Allow Canvas FX (JavaScript background animations). When disabled, the Canvas FX tab is hidden, running animations stop, and every theme is served without its Canvas FX. The scripts stay saved, so turning the valve back on restores them. |
| **Calm Chat Column** | `bool` | `false` | Let animations fade behind the chat, each by its own Center Calm setting. When disabled, every script's Center Calm counts as 0, so animations show at full strength across the whole page. The valve works by setting a script's `const CENTER_CALM = <number>` line to 0 as the script loads. Every animation in this repository has that line; a script that keeps its calm amount anywhere else isn't affected. |
| **Enable Custom CSS** | `bool` | `true` | Allow the Style Overrides (custom CSS) editor. When disabled, the Style Overrides tab is hidden in the designer. Custom CSS that's already saved keeps being served. |
| **Enable Gradient Builder** | `bool` | `true` | Allow the Gradient Background builder. When disabled, the Gradient tab is hidden in the designer, and the AI Consultant sets no gradient. Gradients that are already saved keep being served. |
| **Enable AI Consultant** | `bool` | `true` | Show the **AI** button in the designer, which turns a description into a theme's colors and gradient. Admins can always use it; users can when personal themes are on. Each request is one call to the model in **AI Consultant Model**, or the System Model. |
| **Enable Theme Update Checks** | `bool` | `true` | Let the designer check installed themes for newer versions: the **Updates** button, each theme's own update check, and the **Update** badges in Community Themes. The instance designer also says when a newer Theme Designer Pro is out. When disabled, the designer makes none of these requests to GitHub or to a theme's update URL. The Community Themes browser has a valve of its own. |
| **Enable Community Themes** | `bool` | `true` | Show the Community Themes browser in the Themes tab. When disabled, the whole Community Themes section, with its search, sort and buttons, is hidden and its catalog isn't fetched. |

#### 🖌️ UX Policy

| Valve | Type | Default | Description |
|---|---|---|---|
| **Enable Auth Page Theming** | `bool` | `true` | Allow theming the login/signup pages. When disabled, every **Shows on** choice is hidden and forced to **App**, on the server too, and the sign-in page shows no picture, although its card stays in the **Backgrounds** tab. Opening the instance designer in Live mode while the valve is off saves those choices as **App**, so they stay there after you turn it back on, until you pick again. |
| **Draft Mode Default** | `bool` | `false` | Open the instance designer in Draft mode on every load, reloads included, even after you publish. When disabled, it opens in Live mode, and a tab you put in Draft stays there over reloads until you publish. |
| **Allow Personal Themes** | `bool` | `true` | Let every user design a personal theme from a **Themes** tab in their own Settings. A personal theme replaces the instance theme for that user only and follows them to every browser. The other valves, such as Enable Canvas FX and Enable URL Import, apply to it too. When disabled, everyone sees the instance theme, and personal themes are kept. |
| **Show Themes Widget** | `bool` | `true` | Offer everyone a **Themes** widget for their Home, from which a click puts a community theme on as their own personal theme. See [The Themes Widget](#-the-themes-widget). It needs **Allow Personal Themes** and **Enable Community Themes**, `raw.githubusercontent.com` in **Allowed Import Domains** if you list any, and Open WebUI 0.14.1 or later. When disabled, the widget is removed. |
| **Show In Admin Settings** | `bool` | `true` | Add a **Themes** tab to the Admin section of Open WebUI's Settings, after **Interface**, that opens the designer inside Settings. The designer stays available at its own URL either way. |
| **Auto Sync** | `bool` | `true` | Skip two dialogs. **Sync** copies everything from the current mode to all other modes at once, without the Selective Sync dialog. A theme you click in the gallery applies without the Apply Library Theme dialog, and a **Themes on both modes** switch in the footer, on from the start, decides whether it goes to every mode or only to the current one. When disabled, both dialogs ask what to copy and where. |

#### 🔒 Security

| Valve | Type | Default | Description |
|---|---|---|---|
| **Enable Canvas API Access** | `bool` | `false` | Give every Canvas FX script the Open WebUI token of **whoever is viewing the page**, not just yours, in `env.authToken`, so it can call the API as them. ⚠️ Turn it on only if you wrote or fully reviewed every installed script: they run on every user's page, one that uses `document` runs outside a Worker's isolation, and a theme can replace its script later through an update, so you trust every theme author from then on. When disabled, `env.authToken` is an empty string and everything else works. **Off is no lock:** a script can still call the API as the viewer, because the browser sends their sign-in along, and before Open WebUI 0.14.2 it can also read their token. Only a script marked `/* tdp:isolated */` is cut off, and it gets an empty token either way. On Open WebUI 0.14.2 and later the token is empty even with the valve on, because the browser keeps the sign-in in a cookie scripts can't read. |
| **Enable URL Import** | `bool` | `true` | Allow importing themes, CSS snippets, canvas scripts and gradients from an address. When disabled, the import dialogs have no URL field and no **Load URL** button, and an install link can't load a file by its address. It's a convenience switch in the browser, not a security boundary. |
| **Allowed Import Domains** | `str` | `""` | Comma-separated list of the domains URL imports may come from (e.g., `raw.githubusercontent.com, openwebui.com`), each one with its subdomains. Empty = allow all. It also covers theme update checks and Community Themes, whether or not Enable URL Import is on. Community Themes, and update checks for themes from this repository, need `raw.githubusercontent.com` in the list. The browser enforces it as a guardrail, not a security control. |

#### 🛠️ Advanced

| Valve | Type | Default | Description |
|---|---|---|---|
| **AI Consultant Model** | `str` | `""` | The model the AI Consultant asks, from a list of this instance's models. On **Default**, it asks the System Model from **Settings > System Model** in the Admin section, local first, then external. A model that is gone is marked "(not available)" in the list, and the AI Consultant answers with an error instead of falling back. Open WebUI asks the model as the signed-in person, so for users to use the AI button, they need access to this model, as they do for the System Model. |
| **Designer URL** | `str` | `/api/v1/theme-designer` | URL path where the designer and all its sub-routes are served. It must start with `/api/v1/`, because Open WebUI's own frontend answers everything else; another path gets that prefix, and the server logs a warning. Characters other than letters, digits, `/`, `_`, `.` and `-` are removed. A path ending in `/me` is refused with a warning and the default is used, because personal themes use that name. Pick a path Open WebUI doesn't use itself: where it does, its own API answers instead of the designer. After a change, the designer, saves, the library and uploaded pictures move to the new URL at once. Pages that were already open can keep fetching the theme and hearing live updates at the old one until the next restart. |

> **Note:** Most valves default to their most permissive values. Three start off: **Calm Chat Column**, **Draft Mode Default** and **Enable Canvas API Access**. Admins only need to change a valve to restrict a feature or turn one of those on.

> [!IMPORTANT]
> Valves take effect when you save them, with no restart. **Enable Canvas FX** reaches open pages right away, and **Designer URL** moves the addresses at once. Every other valve applies on each page's next load. An open designer reads the valves when its page loads, so reload it to see a change there. With several workers, the others hear of the change over Redis; without Redis, each picks it up on its own next event. The function's **ON/OFF switch** also works at once: open pages drop the theme when you turn it off, and get it back when you turn it on.

---

## 📖 In-App Documentation

The designer includes **27 documentation sections**, opened with the **📖 Docs** button in its header. **Export All Backups** and **Factory Reset** stay at the top, whichever section you read. The personal designer has the same ones:

1. Getting Started & Architecture
2. Valves
3. The Themes Tab in Settings
4. Personal Themes
5. AI Consultant
6. Theming From a Chat: the Launcher Tool
7. OKLCH Foundation & Modes
8. System Theme & OS Integration
9. Draft Mode & Publishing
10. Variable Overrides & Locks (incl. the contrast report)
11. Custom CSS & Auto-Scoping (incl. changing fonts)
12. Canvas FX Animations (incl. the Worker Protocol, scripts that react to the AI, context-aware and theme-aware scripts, WebGL)
13. Advanced Tools & Image Extraction
14. Libraries & Data Management (incl. scheduled themes)
15. Theme Updates
16. Reference: Available Variables
17. Gradient Backgrounds (incl. preset table and Open WebUI Backgrounds)
18. Structural Transparency & Layer Stack (incl. Surfaces)
19. Keyboard Shortcuts & Editor Tips
20. Community Presets (with import URLs)
21. Reverse Proxy Configuration
22. Multi-Worker Deployments
23. Sharing `loader.js` and `custom.css` With Other Plugins
24. Troubleshooting & FAQ
25. Uninstallation & Complete Removal
26. Portability & Backups
27. Compliance & Legal Disclaimer

---

## 🚀 How It Works (Under the Hood)

Theme Designer Pro saves themes on the server and tells every open page about a change. What it adds to a page goes into the two files that Open WebUI loads everywhere for admins to extend, `/static/loader.js` and `/static/custom.css`. Neither file is written to: both are put together in memory for each request. See [Shared Static Assets](#-shared-static-assets) below.

How a theme gets from the designer to every page:

```mermaid
flowchart TB
    D["<b>The designer</b><br/>in Settings, at its own URL or in a chat"]
    subgraph server["The function, on the server"]
        R["<b>Routes</b> under /api/v1/theme-designer<br/>check who is asking, save, answer"]
        F[("<b>DATA_DIR/theme</b><br/>theme, galleries, pictures,<br/>a folder for each user")]
        A["<b>Its part of loader.js and custom.css</b><br/>put together in memory"]
        S["<b>Live stream</b> /events"]
    end
    X[("<b>Redis</b>, if it's set up:<br/>the other workers")]
    subgraph page["Every open page of Open WebUI"]
        C["<b>Colors and custom CSS</b><br/>before the first paint"]
        B["<b>The script</b><br/>puts the theme on and keeps it on"]
        E["<b>Canvas FX</b><br/>in a Worker, on the page<br/>or in an isolated frame"]
    end
    D -->|"saves a change"| R
    R <--> F
    F --> A
    A -->|"with each page load"| C
    A -->|"with each page load"| B
    R -->|"something was saved"| S
    S <--> X
    S -->|"there is a new version"| B
    B -->|"fetches theme.css and state.json"| R
    B --> E
```

To check what the function does, read Part 1 of `theme_designer_pro_event.py` first (about 300 lines). It lists every route, file, browser storage key, outside address, page element and wrapped browser function, and the rest of the file runs from those lists.

1. **Event-Driven Publishing:**
   When a worker loads the function's code, at startup or when you save it, it publishes two *fragments*, one for each of the two files. Open WebUI also calls the function's `event()` for whatever happens on the instance, such as a chat reply or saved valves, and every call publishes them again. That writes no files and costs next to nothing.

2. **The Bootloader (composed into `/static/loader.js`):**
   One self-contained script (about 2,650 lines, 130 KB before compression) that runs on every page of Open WebUI, signed in or not. Its parts:

   - **Theme state:** The page starts with the copy of the theme that this browser keeps in `localStorage`, or without one with the state inlined into the loader. Then it fetches `/theme.css` and `/state.json` from the server, or with **Allow Personal Themes** on, the signed-in user's `/me/theme.css` and `/me/state.json` first. CSS and state are applied together or not at all, so a page never shows one theme's colors with another's animation, and an answer that something newer has overtaken is dropped.
   - **Live connection:** One Server-Sent Events stream per visible page, from `/events`. See item 4.
   - **Theme enforcement:** The theme sits in one `<style>` element in `<head>`, and comes back when something removes it. The bootloader wraps `window.applyTheme()`, which Open WebUI calls after each mode switch, and calls any earlier one first. It also follows navigation, the system's light or dark setting and mode changes in other tabs, and puts the stored mode back when another script writes a different one on `<html>`.
   - **Background pictures:** Fades Open WebUI's own chat, model and folder backgrounds, and draws the theme's pictures, as the **Backgrounds** tab sets them.
   - **Canvas FX engine:** Runs a script in one of three ways:
     - in a Web Worker with an `OffscreenCanvas`, which is the usual way;
     - on the main thread, when the script uses `document`, when it failed in the worker, or when the browser has no `OffscreenCanvas`;
     - in a sandboxed frame, when its first characters are `/* tdp:isolated */`. Such a script never moves to the main thread.

     It sends 14 types of messages (see [Canvas FX API Contract](#-canvas-fx-api-contract)). `mousemove` and `touchmove` come once per frame at most, and clicks arrive even when a part of the page stops them from bubbling. A page inside a frame can pass its pointer on by posting `{ type: 'owui-canvas-mousemove', x, y }` to the window around it, as the designer does in Settings and in a chat.
   - **Chat context:** Runs only for a script that names the string `'context'` outside comments, which is also when the designer shows the **Context** badge. Two sources send `context` messages:
     - *An estimate from the page.* A `MutationObserver` on `#messages-container` counts the `.chat-user` and `.chat-assistant` elements and their text, at most every 2 seconds, also while a reply streams. It follows navigation, and sends zeros when you leave a chat for a page without one.
     - *Exact token counts from Open WebUI's socket.* To find the socket, the bootloader wraps `WebSocket.prototype.send`. When a message for the chat in view brings `usage` data, it sends an `owui-canvas-context` event on `window` with `{ exactTokens, promptTokens, completionTokens, source: 'socket' }`. Other plugins can send that event too.

     Exact counts are best effort, because a socket is heard only from the next message it sends. That is within a second for a reply that this tab started. One that started elsewhere (in another tab, through the API, or before a reload) can be missed for about half a minute.
   - **Ways to the designer:** The **Themes** tabs in Settings, while the valves ask for them.

3. **Server-Side Persistence & FOUC Prevention:**
   Themes are saved in `DATA_DIR/theme/`:

   | File | What it holds |
   |---|---|
   | `open_theme_designer.css` | The generated CSS, served at `{designer_url}/theme.css` |
   | `open_theme_designer.json` | The full theme state, served at `{designer_url}/state.json` |
   | `open_theme_designer_sections.json` | The CSS in its four sections (`vars`, `structural`, `gradient`, `custom`), so that a page can leave one out |
   | `open_theme_designer_made_by.json` | Which version of the designer's scripts made that CSS, so that an update can tell whether to make it anew |
   | `open_theme_designer_library.json` | The gallery: saved themes and presets |
   | `open_theme_designer_library.json.corrupt-<date>-<time>` | A damaged gallery that was set aside (see below) |
   | `open_theme_designer_library.json.kept` | The names of those, until a designer has told you |
   | `open_theme_designer_reset.json` | A mark that a Factory Reset or **Use instance theme** leaves. A browser's copy from before it is deleted, and never brings the theme back |
   | `open_theme_designer_schedule.json` | Which themes are scheduled, and which one is on |
   | `open_theme_designer_scheduled_<id>` | One scheduled theme. `open_theme_designer_scheduled_before` is the theme that comes back after it |
   | `auth_background` | The picture uploaded for the sign-in page |
   | `page_background_<page>` | The pictures uploaded for other pages, such as `page_background_calendar`. A plain `page_background` is from before 1.27.0, when all pages shared one |
   | `.save.lock` | Held during a save, so that two workers never write at once |
   | `users/<user id>/` | One folder for each user who saved something of their own, with the same file names |

   A theme's files are first written in full under other names and then put in place, so a full disk leaves the old theme whole. A leftover `tmp*.tmp` is from a save that was cut off.

   When something is wrong with a file:

   - **Bytes that aren't UTF-8** are read as `U+FFFD`, and the server logs one warning per file. The next save that changes the theme writes it back as UTF-8.
   - **A gallery that isn't a JSON object** (cut short, or edited by hand) is renamed to the `.corrupt-` name above when a designer opens, so that the next save can't overwrite it. This includes the designer that the Launcher loads out of sight to apply a chat theme. The server logs a warning, the next designer you see says which file it kept, and the gallery starts empty.
   - **A file that can't be read**, because a network drive is away or Open WebUI has no permission, never counts as missing for the designer. It answers 503 with a short page and changes nothing, so it can't save its defaults or an empty gallery over the file. Other pages show no theme meanwhile, and get it back on their next load or when somebody comes back to them. The server logs which file it was.

   **What is sent:** While **Enable Canvas FX** is off, the server leaves the animations out of what it sends, and while **Enable Auth Page Theming** is off, it sends every **Shows on** choice as **App**. The server leaves the saved files as they are, so animations are back when the valve is on again. The **Shows on** choices are back too, unless a designer was opened in Live mode while the valve was off: that saves them as **App**, and you have to choose again.

   **Caching:** What pages are sent is kept in memory and made again only when a file (its time, size or inode) or a valve has changed. Until then an answer costs a few `stat()` calls, plus joining and hashing the two shared files, which can hold other plugins' parts. A backup you put back by hand is therefore served from the next page load on. Close every open designer first: one that is still open holds the theme from before, and its next change would save that over your backup. `theme.css`, `state.json`, `loader.js` and `custom.css` carry ETags, so an unchanged file costs the browser a cheap 304, also behind a compressing proxy that weakens the tag to `W/"..."`.

   **FOUC prevention:** `/static/custom.css` carries the part of the theme that is safe before anything else has loaded: the palette variables and the custom CSS. Open WebUI loads that file as a render-blocking stylesheet, so they apply before the first paint. The rest comes from the bootloader:

   - The see-through and gradient rules wait, because they would show the bare page until the animation or gradient behind them is there.
   - Custom CSS with unbalanced braces waits too, so that it can't swallow other plugins' rules in the same file.
   - Canvas FX scripts are **not** inlined into `loader.js`. They are the bulk of the state, and that file is put together and hashed on every request. On a first visit the animation starts when `/state.json` has arrived, and later at once from the browser's copy.

   Someone with a personal theme gets the colors and the custom CSS of that one. The server knows who asks by a cookie, `owui_tdp_own_theme`, which it sets when a page has read a personal theme and takes back when there is none any more. It holds the user's ID with this server's signature, opens nothing but these colors, can't be read by scripts, goes along only with requests for `/static`, and lasts 90 days. Without it, as on the first page in a new browser, and on the sign-in page, `custom.css` has the instance theme.

   Once the bootloader has put a personal theme on, it takes this part of `custom.css` out of that page again. It does the same where a **Shows on** choice hides the colors or the custom CSS.

   **The browser's copy:** The bootloader keeps the last theme in `localStorage`, so a page has it while the server doesn't answer, during a container update for example. A personal theme's copy is stored with the account it belongs to and shown to nobody else. When the server answers that there is no theme, pages take it off. What becomes of the copy depends on why:

   - **After a reset** (a Factory Reset, or **Use instance theme** for a personal theme) the copy is deleted, also in a browser that was closed at the time. The server names its last reset with every `state.json`, in the header `X-Theme-Last-Reset`, and a copy from before that never comes back.
   - **When the server has lost the theme's files,** the copy stays, out of sight. The next designer opened in that browser opens on it, saves it again and says so, whatever pages were opened before. In Draft, that waits for **Publish**.

   If several browsers have a copy, the first designer opened decides, even when another browser has a newer one. A copy holds the theme only: no gallery, no uploaded pictures, and no animations if **Enable Canvas FX** was off. To get rid of a theme, use a reset: files that are deleted by hand look like lost ones.

4. **SSE Push Architecture:**
   When a theme is saved, the server writes the files and `say_theme_saved()` sends open pages a short message with the versions (ETags) of the CSS and the state, never the theme itself. Every page that shows another version fetches it, without a page refresh. In the browser you design in, other tabs follow a slider while it still moves, through a `BroadcastChannel`.

   | Message | Who gets it | What happens |
   |---|---|---|
   | `hello` | Each new stream | Names the stream's id. After a reconnect, the page looks for what it missed |
   | `theme-update` | Every page | The page fetches the theme, unless it has that version already |
   | `personal-theme-update` | The pages of the theme's owner | The same for their own theme |
   | `theme-disable` | Every page | The page takes the theme off, as the function was switched off. With `"reason":"reset"`, after a Factory Reset, it fetches what is left |
   | `library-update` | Every page, or the gallery owner's | Open designers reload when the gallery was saved elsewhere |
   | `backgrounds-update` | A user's own pages after they saved settings, or pages that may fade a changed model | The page looks up the pictures it fades again |

   **Spread:** Pages wait a random moment before they fetch, so that they don't all ask at once: up to 8 ms for each page connected to the worker and 2 seconds at most, or always up to 2 seconds with Redis. A hidden page waits until it is shown.

   **Reconnecting:**
   - The browser opens a dropped stream again after 3 seconds. After an HTTP error, such as a proxy's 502, it gives up, so the page opens a new one itself: after about 3 seconds at first, then waiting longer each time, up to a minute or so.
   - A tab in the background closes its stream after 10 seconds, since a browser allows only six connections to a server over plain HTTP, for all its tabs together. A page that comes back to the front opens its stream again, also when the system closed it, as iOS does with an installed app, and checks its theme.
   - The server sends a comment every 15 seconds, so that proxies don't end a quiet connection.
   - Each worker holds up to 8,192 streams. A page over that limit tries again every minute, and checks for missed saves each time.
   - Streams are kept on `app.state`, so they survive an update of the function. When Open WebUI stops, they are ended first, so open pages don't hold up a restart.

   **Whose stream it is:** Anyone can open `/events`. A signed-in page claims its stream by posting the id from `hello` to `/events/bind`, and then also gets what is meant for its user alone. With **Allow Personal Themes** off, only pages that fade the user's Chat Background Image need to.

   **Open designers:** A designer reloads when another one has saved, also when it missed that while its stream was down. It waits while you type or a dialog is open, and in Draft it only says so.

   **Several workers:** With `REDIS_URL` set, `relay_message()` passes each message on over the Redis channel `<REDIS_KEY_PREFIX>:theme_pro_sse` (for example `open-webui:theme_pro_sse`), and every worker hands it to its own pages. It uses Open WebUI's own Redis connection (`app.state.redis`), so Sentinel and Cluster setups work wherever Open WebUI's do. Without Redis, a save reaches only the open pages of the worker that handled it, and all others with their next load.

   **A gap in Redis:** Redis keeps nothing for a worker that is away. A worker gives up a connection that was silent for 90 seconds, and tries again every 5 seconds. Once it is back, it reads the valves again and tells its own pages and designers which versions are saved now, marked `"resync":true`. Those that are up to date do nothing.

   **Valve convergence (multi-worker):** Open WebUI hands new valves only to the worker they were saved on. That worker sends the others an internal `valvesync` message, which never reaches a browser. They read the valves from the database, move their routes if **Designer URL** changed, and tell their pages. A worker that can't read them keeps the ones it has until its next event, and without Redis every other worker gets the new ones that way. Open pages follow a change of **Enable Canvas FX** at once, and any other valve with the next page load at the latest.

5. **Structural Transparency (CSS):**
   In a mode with an animation or a gradient, the generated CSS makes Open WebUI's panels transparent so that the background shows through. The rules are scoped to `.app`, `#theme-designer-container` (the designer page) and `#auth-page`. They also cover Settings, which Open WebUI draws as a full-screen dialog, and hide the page behind it.

   The broad rule for gray panels is wrapped in `:where()`, so it adds nothing to the specificity. Buttons, links, form fields, your own message bubble, rounded controls and everything in the message input keep their fill. Menus, tooltips and other dialogs hang on `document.body`, outside these scopes, so they stay solid. The **Surfaces** tab styles the sidebar, cards, menus, dialogs and other layers on its own, with or without a background.

6. **Selective Auth Page Stripping:**
   A theme's colors, custom CSS, animation and gradient each have a **Shows on** choice: **App**, **App + sign-in** or **Sign-in only**. The bootloader puts a page's CSS together from the four sections that `state.json` carries under `_cssSections`, and leaves out what doesn't belong on the page at hand. For a theme saved without sections, it cuts the flat CSS at its `/*[OWUI_*]*/` marks instead. A personal theme never shows on the sign-in page.

   The see-through rules sit between `/*[OWUI_CLEAR_<backgrounds>_START]*/` and `_END` marks that name the backgrounds they serve (`CANVAS`, `GRADIENT` or `CANVAS_GRADIENT`). Where none of those shows, that block is dropped and Open WebUI's panels keep their fill. The Surfaces rules stay, except on a page that shows neither the theme's colors nor its animation nor its gradient: there they are left out too. With **Enable Canvas FX** off, the server drops the `CANVAS` blocks itself. A theme from before these marks keeps its panels clear until it is saved again.

7. **Function Lifecycle Integration:**
   Before Open WebUI switches the function off, it calls the function with `function.disabling` and waits for it. From the next request on, `custom.css` comes without the theme and `loader.js` with a bootloader that knows the function is off. Open pages hear `theme-disable`, take the theme off at once and drop the browser's copy. They keep their stream, to hear when it is switched on again.

   When you switch it back on, `function.enabling` publishes everything again, and open pages fetch the saved theme.

   Open WebUI tells a function nothing about its own deletion. Switch it off before you delete it, or its theme can go on being served until Open WebUI restarts.

8. **Hot Reload Behavior:**
   Saving the function in **Settings > Functions** loads the new code without a restart. The new code puts its fragments and routes in place of the old ones and takes over the open streams. Routes go in *before* Open WebUI's catch-all for its frontend, or that would answer them.

   - If the new code fails to load, the editor shows the error and the version that was running stays.
   - With Redis, the other workers load the new code too, over the channel `<REDIS_KEY_PREFIX>:live-reload:function_<function id>` (for example `open-webui:live-reload:function_theme_designer_pro`), which also carries switching off and on. Without Redis, each loads it with the next event it handles.
   - A page that is open keeps the bootloader it was loaded with until it is reloaded.
   - A theme's CSS is made in the browser and saved with the theme. When a new version writes it differently, saved themes follow by themselves. The next page an admin loads makes the instance theme's CSS anew, in a hidden frame and from the saved settings, which stay as they are. A personal theme follows with the next page its owner loads. CSS that a script of yours saved through the API stays as it is.

---

## 🧱 Shared Static Assets

Open WebUI ships two empty files that it loads on **every** page, for admins and plugins to fill:

| Path | How it loads | Why it matters |
|---|---|---|
| `/static/loader.js` | `<script defer>` | The only script hook Open WebUI has. It runs once the page is parsed, as a rule before the app starts |
| `/static/custom.css` | `<link rel="stylesheet">` | Render-blocking, so it applies before first paint |

Neither can have a single owner: any plugin that wants to reach the page this early needs one of them. Theme Designer Pro therefore uses a **shared registry**, designed with [@Classic298](https://github.com/Classic298), that every participating plugin can publish into:

- Each plugin registers a *fragment* on `app.state`, and a route composes all registered fragments into the response **per request**. Each worker composes what it has loaded itself.
- Load order is irrelevant. A plugin that loads later needs no cooperation from one that loaded earlier, and a plugin that is loaded again replaces its own entry.
- The files on disk are never changed. What **you** have written into them is served first, without any block between the markers of a registered plugin. A symlinked file is ignored. Open WebUI itself replaces both files with the ones from its frontend build at every start.
- Composition order is `(order, key)`, lowest first. Theme Designer Pro registers at `order=100` so its custom CSS keeps the last word in the cascade, matching the documented CSS output order.
- A fragment whose producer raises is skipped and logged: one broken plugin cannot blank a page-wide asset.
- Producers run on the request path, so everything Theme Designer Pro publishes is kept in memory. While nothing changes, a request costs one `stat()` for each saved file the fragment is made from.

The registry block is **byte-identical** in every participating plugin and carries an implementation version. The newest copy takes over the two routes, whichever plugin loaded first.

**Always the latest save.** Every page load gets the theme as it was last saved, and the function never needs to write to the frontend.

**Scope.** The two assets reach Open WebUI's app: the chat UI and the sign-in pages. The designer page is its own document and does not load them; it manages its own styling directly.

---

## 🔌 API Routes

All routes are registered under the configurable `designer_url` base (default: `/api/v1/theme-designer`). "Signed in" means any signed-in account except a pending one. A route takes the session token as `Authorization: Bearer` or from the `token` cookie, not an Open WebUI API key (`sk-...`). Unless the table says otherwise, it answers 401 without a valid sign-in and 403 when the account may not use it. Every `GET` route answers `HEAD` too.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `{designer_url}` | Admin | Serves the designer for the instance theme (503 with a short page while the saved theme or gallery can't be read) |
| GET | `{designer_url}?scope=me` | Signed in | Serves the designer on the signed-in user's personal theme (403 while personal themes are off: a short page for a browser, JSON otherwise; 503 as above) |
| GET | `{designer_url}?apply=…` | As above | Opens the designer for a theme from a chat. A token from Launcher 2.0 or later carries the theme's SHA-256: the designer waits for the chat's card to send the theme and applies it only if it has that hash, for the same user, within 30 days. An older token carries colors and applies them on load within five minutes. Anything else is ignored |
| POST | `{designer_url}` | Admin | Saves the instance theme, its library or both, and tells open pages over SSE. `{"reset": true}` deletes the theme, its uploaded pictures and the library |
| POST | `{designer_url}/me` | Signed in | Saves the user's personal theme, library or both. `{"reset": true}` removes the theme and its uploaded pictures and keeps the library, unless `"wipe_library": true` comes with it (403 while personal themes are off) |
| POST | `{designer_url}/consult` | Admin, or signed in with personal themes on | The AI Consultant: `{"description": "..."}` in, of which the first 500 characters count, `{"hue", "chroma", "lightness", "gradient", "name", "model"}` out. One request every 3 seconds per user, or 429; 403 while **Enable AI Consultant** is off |
| GET | `{designer_url}/schedule` | Admin | The scheduled themes, by name and time. With `since` and `until` also when each is on in between |
| POST | `{designer_url}/schedule` | Admin | One change of the schedule: `{"do": "add"}` with a name, times and the theme, or `move`, `switch`, `end`, `remove`, `back` or `keep`. 400 with the reason when it can't be |
| GET | `{designer_url}/theme.css` | Public | The instance theme's CSS (empty when there is none) |
| GET | `{designer_url}/state.json` | Public | The instance theme's state (`{}` when there is none). The header `X-Theme-Last-Reset` names the theme's last reset, or says `none` |
| GET | `{designer_url}/me/theme.css` | Signed in | The user's personal theme CSS (empty when they have none, or personal themes are off; otherwise 401 without a valid sign-in) |
| GET | `{designer_url}/me/state.json` | Signed in | The user's personal theme state (`{}` when they have none, or personal themes are off; otherwise 401 without a valid sign-in) |
| GET | `{designer_url}/library.json` | Admin | The preset library: themes, canvas, CSS, gradients (`{}` when there is none, or when it can't be read at the moment) |
| GET | `{designer_url}/me/library.json` | Signed in | The user's own preset library (`{}` when there is none, when personal themes are off and without a valid sign-in) |
| GET | `{designer_url}/events` | Public | SSE endpoint for real-time push updates; a signed-in page also hears about its own personal theme. Each worker holds up to 8192 streams |
| POST | `{designer_url}/events/bind` | Signed in | Ties one open `/events` stream to the signed-in user, so their personal saves and Chat Background Image changes reach it. The body is `{"cid": "..."}`, the id from the stream's first message; anything else, or more than 4 KB, answers 400 |
| GET | `{designer_url}/renewal` | Admin | After an update: the page that makes the instance theme's CSS anew in a hidden frame (see [How It Works](#-how-it-works-under-the-hood)) |
| POST | `{designer_url}/renewal` | Admin | Takes that CSS. 409 when the theme's settings have changed meanwhile |
| GET, POST | `{designer_url}/me/renewal` | Signed in | The same for the user's personal theme (403 while personal themes are off) |
| GET | `{designer_url}/auth-background` | Public | The sign-in page picture (404 when there is none) |
| POST, DELETE | `{designer_url}/auth-background` | Admin | Uploads or removes the sign-in page picture |
| GET | `{designer_url}/page-background?page=…` | Signed in | The instance theme's picture for one of the Other pages (404 when there is none). `page` is `workspace`, `notes`, `calendar`, `tasks`, `teams`, `channels`, `settings`, `automations` or `playground`, and any other name answers 400. Without `page` it is the one picture that themes from before 1.27.0 have for all of them |
| POST, DELETE | `{designer_url}/page-background?page=…` | Admin | Uploads or removes that picture |
| GET | `{designer_url}/me/page-background?page=…` | Signed in | The user's own picture for one of the Other pages (403 while personal themes are off) |
| POST, DELETE | `{designer_url}/me/page-background?page=…` | Signed in | Uploads or removes that picture (403 while personal themes are off) |

**Uploads.** The body of a picture's `POST` is the file itself: a PNG, JPEG, GIF or WebP (anything else answers 415) of up to 5 MB (413). The answer's `url` is the address a theme names the picture by.

**Saves.** `POST {designer_url}` and `/me` take a JSON object with `css`, `state`, `sections` (the CSS in its four parts) and `library`. `css`, `state` and `library` are strings, and the last two hold a JSON object each.

- A save without `css`, or with an empty one, saves only its `library` and ignores its `state`. An empty `state` or `library` is ignored.
- Saves and `/consult` need `Content-Type: application/json`, or they answer 415.
- A `library` that isn't a string holding a JSON object answers 400, and so does a `state` that isn't one when it comes with `css`.
- 413 answers a save over 64 MB, `css`, `state` or `sections` over 5 MB each, a `library` over 20 MB and a `/consult` request over 64 KB.
- A save can name what it started from in `base`: `[css tag, state tag]` for a theme, which are the ETags of `theme.css` and `state.json`, or the `tag` of a `library` that is saved alone. If something else has been saved since, it answers 409 and changes nothing. The designer always sends it with a library, and with a theme only while nobody has edited it, so of two edited themes the last save wins. A save without `base` isn't checked.

**The AI Consultant's errors.** `/consult` answers 400 without a description, 409 when there is no model to ask, and 502 when the model fails or its answer has no theme in it.

**Requests from other sites.** Every route that changes something (the saves, `/consult`, `/events/bind`, and a POST or DELETE of a picture) answers 403 "Changes must come from Open WebUI's own pages" when a web page on another origin sent it. The cookie alone doesn't show who is asking, because the browser sends it from sibling sites on the same domain too, and from any site under `WEBUI_AUTH_COOKIE_SAME_SITE=none`.

- Over https and on localhost the browser's `Sec-Fetch-Site` decides, and anything but `same-origin` is refused.
- Over plain HTTP browsers send no `Sec-Fetch-Site`. Then the hostname in the page's `Origin` must be the one in the `Host` header the proxy forwards (port and case aside), or the one in Open WebUI's **WebUI URL** setting (`WEBUI_URL`). `X-Forwarded-Host` is not used, and `Origin: null` (a sandboxed frame) is refused.
- A request with neither header, from `curl` or a script with a Bearer token, is unaffected.

A proxy must therefore forward the original host, in nginx with `proxy_set_header Host $http_host;`, or **WebUI URL** must be set to the address people open.

Open WebUI 0.14.2 and later also check every write that carries the sign-in cookie, the designer's saves included, before it reaches the function, and answer 403 "Invalid request origin." Over plain HTTP that check is stricter: the page's origin, port included, must be **WebUI URL**, or the address the request arrived at while that setting is empty. So on a port other than 80 the proxy must forward the port too, which nginx's `$http_host` does and `$host` doesn't. A request with the cookie and neither header is refused there, so a script should send a Bearer token and no cookie.

Personal themes are stored per account in `DATA_DIR/theme/users/<user id>/`, with the same file names as the instance theme. When an account is deleted while the function is on, its folder is removed.

> **While the function is off:** the designer page, the saves (including `/me`), `/consult`, `/schedule`, `library.json`, `auth-background`, `page-background` and `me/page-background` answer 503 "Theme Designer Pro is currently disabled". `theme.css` answers an empty 200, `state.json` answers `{}`, and `me/theme.css`, `me/state.json` and `me/library.json` answer empty in the same way. `/events` and `/events/bind` keep working, so open pages hear the theme come back. If Open WebUI is restarted while the function is off, none of these routes exist until it is switched on.

> **After a Designer URL change:** the old base keeps answering for `theme.css`, `state.json`, `events`, `events/bind`, `me/theme.css`, `me/state.json` and reading `auth-background` until Open WebUI restarts, so pages opened before the change keep working. That goes for up to 16 earlier bases. Uploaded pictures are always served at the current base: the state each page and the designer receive points them there, whatever base they were uploaded under.

> **Graceful degradation:** A CSS or state file that is missing, or can't be read at the moment, gives an empty `200` (`""` or `{}`), never a 500. A state that isn't valid JSON is served as it is, and the page handles the error. Only while **Enable Canvas FX** is off is it left out, since a script could be in it.

---

## 🧩 Canvas FX API Contract

All Canvas FX scripts must follow this Web Worker contract:

```javascript
// Receive messages from the host
self.onmessage = (e) => {
  switch (e.data.type) {
    case 'init':       // { canvas: OffscreenCanvas, width, height, dpr, reducedMotion, column, env, theme }
    case 'resize':     // { width, height, dpr }
    case 'mousemove':  // { x, y }
    case 'click':      // { x, y }
    case 'mousedown':  // { x, y }
    case 'mouseup':    // { x, y }
    case 'touchstart': // { touches: [{x, y}, ...] }
    case 'touchmove':  // { touches: [{x, y}, ...] }
    case 'touchend':   // { touches: [{x, y}, ...] } the fingers that were lifted
    case 'context':    // { messages, chars, estimatedTokens } or { exactTokens, promptTokens, completionTokens, source }
    case 'activity':   // { state, chars, total, ended }: what the AI is doing
    case 'theme':      // { mode, dark, hue, chroma, colors, rgb, ramp } (optional to handle)
    case 'motion':     // { reducedMotion }
    case 'layout':     // { column }
  }
};

// Use requestAnimationFrame for the render loop
// NO DOM access (no document, window, alert, localStorage)
```

`init` comes first and once. Sizes and positions are in CSS pixels, and `dpr` is the screen's pixel ratio: the script sizes its canvas itself, at the start and after each `resize`. `resize` comes 150 ms after the window stops changing size, `mousemove` and `touchmove` at most once per frame. `column` is where the chat column sits, `{ x, width, left, right }`: its center and width, and the edges of the chat area without the sidebar. It is `null` on a page without a chat. [`canvas-fx/README.md`](../canvas-fx/README.md) has the full table and the house standard for scripts in this repository.

> **Note:** The `init` message includes an `env` object with `{ authToken, baseUrl, locale, timezone }`. `authToken` is **the token of whichever user is viewing the page**, not the admin's, and is an empty string unless the `enable_canvas_api_access` valve is enabled. A script that receives it can call the Open WebUI API with that user's permissions, so turn the valve on only if you trust every installed script. **With the valve off a script can still act as the viewer:** the browser sends their sign-in along with its requests, and before Open WebUI 0.14.2 a script on the main thread can also read the token. Only a script that starts with `/* tdp:isolated */` is kept from the API.
>
> On Open WebUI 0.14.2 and later, `authToken` is always empty: the browser keeps the sign-in in a cookie that scripts can't read. A Worker or main-thread script calls the API with `fetch(env.baseUrl + path, { credentials: 'include' })`, and adds an `Authorization` header only when `authToken` isn't empty, so the same script works on older releases too.

> **Theme palette:** `init` carries `theme`, the active mode's palette, or `null` in a browser where it can't be read. A `theme` message brings a new one whenever it changes while the script runs (a mode switch that keeps the same script, a theme update, or a palette edit in the designer). `colors` holds `background`, `surface`, `text`, `muted`, `accent`, `accent2` and `accent3` as `'#rrggbb'`, `rgb` holds the same as `[r, g, b]` from 0 to 1, `ramp` is Open WebUI's base scale (`'0'` to `'1000'`, as the page resolves `--color-base-*`), and `dark` is false on Light. A script that follows it should keep its own colors as defaults, offer a `FOLLOW_THEME` setting, recolor without restarting, and avoid additive blending when `dark` is false. **Theme-Aware Animations**, in section 12 of the designer's **📖 Docs**, has the full pattern.

> **Taps and clicks:** answer a click or tap with `mousedown` alone, not `click` or `touchstart` as well. The engine sends a `mousedown` with every `touchstart`, and the browser can add its own `mousedown`, `mouseup` and `click` after the tap. So a script that answers two of them acts twice, and `mousedown` itself can come twice for one tap: keep the answer gentle.

> **No heartbeat:** a script never needs to post anything back to the page. The engine reads nothing a script posts, and the presets repository's validator fails a script that sends a heartbeat.

> **Context:** `context` goes only to a script that has the string `'context'` in its code, outside comments. It arrives in two shapes. `{ messages, chars, estimatedTokens }` is the engine's estimate from the page: sent after `init` when a chat is open, on a chat switch, and at most every 2 seconds while the chat changes, each time only if a count changed. Leaving the chat sends zeros. `{ exactTokens, promptTokens, completionTokens, source }` carries exact counts from the server after a reply that reports its usage. Another plugin can send its own numbers with an `owui-canvas-context` event on `window`; the event's `detail` is passed on as it is.

> **Activity:** `activity` goes only to a script that has the string `'activity'` in its code, outside comments. `state` is `waiting`, `thinking`, `working` (a web search or a tool), `writing` or `idle`. `chars` counts the characters since the last message and `total` those of the reply so far. With `idle`, `ended` is `'done'`, `'stopped'`, `'error'` or `null`. The engine reads it from Open WebUI's socket and never passes the text on. Another plugin can send its own with an `owui-canvas-activity` event on `window`.

> **Calm Chat Column:** while that valve is off (the default), the engine sets the number in a script's `const CENTER_CALM = <number>` line to 0 before running it.

### Execution Modes

| Mode | Condition | Canvas Type |
|---|---|---|
| **Worker** | Browser supports `OffscreenCanvas` + script doesn't use the word `document` (comments don't count) | `OffscreenCanvas` transferred via `postMessage` |
| **Fallback** | No `OffscreenCanvas` support, the script uses the word `document`, or the script throws in the Worker | Standard `<canvas>` DOM element, which the engine resizes; synthetic `self` object with `onmessage` and `addEventListener('message', …)`. It has no `self.requestAnimationFrame`, so call `requestAnimationFrame` and the timers by their bare names |
| **Isolated** | The script's first characters are `/* tdp:isolated */` | A sandboxed frame with no origin and a policy that allows no requests, which makes its own `OffscreenCanvas` and Worker. `env.authToken` is always empty. It needs `OffscreenCanvas`, and without it the script doesn't run |

The fallback is automatic: an uncaught error in the Worker, at any time, ends the Worker, and the script is started again on the main thread. An isolated script never moves to the main thread; a Worker error stops it instead. One that fails within five seconds of its start isn't started again until the page wants another script or none, or is loaded again.

---

## ❓ Troubleshooting & FAQ

- **My theme disappears after a container recreate.**
  - _If it stays gone:_ The theme is saved in `DATA_DIR/theme/`, which is `/app/backend/data/theme` in the Docker image. Keep that folder on a volume, for example with `-v open-webui:/app/backend/data`. If your container has no volume yet, copy `/app/backend/data` out of it first (`docker cp`) and into the volume afterwards: by default it also holds your accounts and chats, and they are gone with the old container. Also check that the function is still on: starting Open WebUI with `SAFE_MODE=true` turns every function off. If the theme's files are gone, open the designer in a browser that has shown the theme: it still has a copy, and the designer saves it again. The gallery and uploaded pictures don't come back that way.
  - _If only the first page lacks it:_ `loader.js` and `custom.css` are put together in memory, and the function adds its part again on Open WebUI's startup events. A page loaded in the moment before that comes without the theme. Reload it.

- **Valve changes aren't taking effect.**
  - _Reason:_ Valves apply when you save them, but open pages pick up most of them on their next load, and an open designer reads them when it loads. Reload the page. Only **Enable Canvas FX** reaches open pages at once. With several workers and no Redis, the other workers catch up on their own next event.

- **The designer page returns a 404.**
  - _Reason:_ The function adds its routes when it loads on a worker: when Open WebUI starts, when you turn it on, and when you save it. Until then Open WebUI's frontend answers that address, with its own 404 page. That is so when the function was off at startup, for example.
  - _Fix:_ Turn it on. If it is on, any event loads it on a worker, so send a chat message.
  - _Also check:_ The address must be the one in the **Designer URL** valve. One that doesn't start with `/api/v1/` is moved there: `/themes` becomes `/api/v1/themes`.
  - _A 503 instead,_ "Theme Designer Pro is currently disabled", means that the function has been turned off.

- **The designer says "The saved theme or the gallery can't be read right now."**
  - _Reason:_ A file in `DATA_DIR/theme/` is there, but Open WebUI couldn't read it, so the designer doesn't open. Nothing was changed.
  - _Fix:_ Reload in a moment. If it stays, Open WebUI's log names the file and the reason. Check that its drive is connected and that Open WebUI may read it.

- **My theme doesn't apply to other users.**
  - _Is it published?_ A theme in **Draft** never leaves your browser tab. Click **Publish**.
  - _Is it served?_ Open `{designer_url}/theme.css` in your browser. It should show CSS. It is empty while the function is off, and when `DATA_DIR/theme/` holds no theme.
  - _Do pages follow only after a reload?_ Then your reverse proxy holds the live updates back (see the in-app Docs, Section 21), or Open WebUI runs with several workers and no Redis (see below).
  - _Does it affect only some users?_ A user with a personal theme sees theirs instead of the instance theme. Someone who picked their own **Colors** in Open WebUI's settings keeps those instead of the palette. And each mode has its own settings, so a change to Dark doesn't show in Light.

- **Canvas FX animations are lagging.**
  - _Fix:_ Heavy animations take a lot of CPU and GPU time. Look at the badge in the **Canvas FX** tab. The green "Background Worker" is the best case. With "Main Thread (Fallback)", where the browser has no `OffscreenCanvas`, or "Main Thread (DOM Access)", keep animations simple.
  - _The other badges:_ "Isolated Frame" marks a script that starts with `/* tdp:isolated */` and runs in a sandboxed frame. "Won't Run (No OffscreenCanvas)" means that this browser can't run such a script.
  - _The badge is a prediction:_ A script that fails while it runs moves to the main thread without the badge changing. An isolated script that fails stops instead.

- **A theme goes on and is gone again a second or two later.**
  - _Reason:_ The old [Theme Designer Pro Tool](../tools/) is, or was, on the same Open WebUI. It writes a script into Open WebUI's `index.html` that puts the browser's copy of the instance theme on every two seconds, over a personal theme and over a change that isn't saved yet. The script stays there after the Tool is switched off or deleted. Versions of this function before 1.7 left a similar one.
  - _Fix:_ This function takes the script out by itself, with the next thing that happens on the instance or the next page that loads. Reload the pages you have open. Turn the Tool off as well, or it writes its script again whenever Open WebUI loads it. If the server log says that the script could not be taken out, Open WebUI may not write to its `index.html`: update or recreate the container, which brings a fresh one.

- **The theme is still there after I deleted the function.**
  - _Reason:_ Open WebUI doesn't tell a function about its own deletion. Deleted while on, it stays in memory and goes on serving its whole theme.
  - _Fix:_ Restart Open WebUI. Next time, turn the function off first: that takes the theme off every page at once, and only an idle script stays in `/static/loader.js` until the restart. Another installed plugin that shares these files the same way can clear what is left earlier.

- **Theme works but not on the auth/login page.**
  - _Check:_ **Shows on** must be **App + sign-in** or **Sign-in only** for each part you want there: colors, custom CSS, animation and gradient. In a new theme, and in a single theme you import from a file, the clipboard or another website, the animation starts on **App**.
  - _Also check:_ The **Enable Auth Page Theming** valve must be on. While it is off, opening the designer in Live mode saves every part as **App**, so choose again after you turn it back on.

- **Theme reverts after disabling the function.**
  - _Reason:_ That is what turning it off does. Open pages drop the theme at once, and it leaves `custom.css`. Nothing is deleted: turn the function on again and the theme is back on every page.

- **SSE connection keeps reconnecting.**
  - _Reason:_ These connections are meant to stay open. The server sends a keep-alive comment every 15 seconds, so an idle timeout longer than that is fine. A proxy or CDN that limits a connection's total lifetime still ends it, and the page reconnects 3 seconds later. Raise that limit for the `/events` endpoint. Each worker holds at most 8,192 streams. Past that, a page waits 60 seconds before it retries, and fetches anything it missed each time.

- **Multi-worker deployment: themes only update on some users.**
  - _Fix:_ Set `REDIS_URL` in your environment. Theme Designer Pro then sends its updates to all workers through Open WebUI's own Redis connection, with nothing else to set up. With Redis Sentinel, set `REDIS_URL` as well as `REDIS_SENTINEL_HOSTS`. Without Redis, pages on the other workers update on their next load.

- **Several servers: a theme shows on some page loads and not on others.**
  - _Reason:_ Themes are saved in `DATA_DIR/theme`. When each server has a `DATA_DIR` of its own, a theme exists only on the one that saved it.
  - _Fix:_ Let every server use the same `DATA_DIR/theme`, for example on a shared drive. S3 storage isn't enough, because Open WebUI keeps only its own uploads there. Live updates between servers also need `REDIS_URL`.

- **After setting security headers, the designer doesn't open in Settings, or Community Themes stay empty.**
  - _Reason:_ Open WebUI's [hardening guide](https://docs.openwebui.com/getting-started/advanced-topics/hardening/#security-headers) shows `XFRAME_OPTIONS=DENY` and a sample `CONTENT_SECURITY_POLICY`. Open WebUI 0.14.0 and 0.14.1 put them in place of the designer's own headers, so the browser doesn't show it in Settings or in a chat. On every version, the sample policy blocks the requests to GitHub that Community Themes and update checks make, and pictures from other sites.
  - _Fix:_ On 0.14.0 and 0.14.1, set `XFRAME_OPTIONS=SAMEORIGIN`. In the policy, add `https://raw.githubusercontent.com` to `connect-src`, with any other address you import from, and `https:` to `img-src` if you use pictures from other sites.

- **The log says `REDIS_URL must start with redis://, rediss:// or unix://`.**
  - _Reason:_ The value isn't a Redis URL, most often because it's wrapped in quotes. In a Docker Compose `environment:` list, quotes become part of the value, so `- REDIS_URL="redis://redis:6379/0"` passes `"redis://redis:6379/0"`, quotes included. Open WebUI itself quietly runs without Redis on that value, and a quoted `WEBSOCKET_MANAGER="redis"` turns off its Redis WebSocket relay the same way.
  - _Fix:_ Remove the quotes (`- REDIS_URL=redis://redis:6379/0`), or use the mapping form (`REDIS_URL: "redis://redis:6379/0"`), where quotes are YAML's and get removed. Theme Designer Pro logs the warning once and keeps live push within each worker until the value is fixed.

- **The Themes tab doesn't show in Settings.**
  - _Check:_ The tab is among the **Admin** tabs, after **Interface**, so only admins see it. The function and its **Show In Admin Settings** valve must be on; reload the page after you change the valve. The tab also hides while the Settings search box holds words that don't match it, such as "web".

- **Users don't get a Themes tab of their own.**
  - _Check:_ **Allow Personal Themes** must be on, as it is by default. Each user's tab appears in the *Personal* section of Settings after they reload the page.

- **A user sees the instance theme, not the one they designed.**
  - _Check:_ A personal theme is saved on the user's first change in their own **Themes** tab, so merely opening it leaves them on the instance theme. If they clicked **Use instance theme**, their personal theme was removed, with the pictures uploaded for it; their saved themes are still in their gallery. Turning **Allow Personal Themes** off puts everyone back on the instance theme, without deleting anyone's personal theme.

---

## 🗑️ Uninstallation & Complete Removal

Turning the function off takes its theme off every page at once. Your saved themes, presets, uploaded pictures and personal themes stay on the server, and so they do when you delete the function. An update needs none of this: paste the new version over the old one and save. For complete removal, follow these steps in this order:

**Step 1: Factory Reset (Purge All Data)**

This is the easy way to save a backup and to clear your own browser. Open the instance designer: the **Themes** tab in the **Admin** section of Settings, or the designer's own URL. (The **Themes** tab among your personal settings has the same button, but there it deletes only your own theme and gallery, and its backup holds only those.) Click the **📖 Docs** button in the header, and click the red **Factory Reset** button at the top. It permanently deletes the instance theme, its gallery and presets, and its uploaded pictures on the server, and this browser's copies of them. The backup it offers to download first holds the theme in use, your draft if there is one, and your galleries. (Before version 1.29.4 the theme in use was missing from it, so update first.) It leaves out the uploaded pictures, the settings of the Backgrounds tab, everyone's personal themes and the valves. To keep everything but the valves, copy the theme folder before you start:

```bash
docker cp <container_name>:/app/backend/data/theme ./theme-backup
```

It doesn't touch anyone's personal theme. The designer then opens again on its default theme and, unless it opens in Draft, saves that one. So go on with the next steps.

**Step 2: Turn the Function Off (before deleting it)**

Toggle it **OFF** under **Settings > Functions**. The theme leaves every page, the **Themes** widget leaves the Library, and no open designer can save anything anymore. Deleted while still on, the function would go on serving its theme until a restart, because Open WebUI doesn't tell a function about its own deletion. With several workers and no Redis, only one of them hears of the switch; the restart in Step 3 takes care of the others.

**Step 3: Delete the Function and Restart**

Delete the function in the same list, then restart Open WebUI. Until the restart, an idle script stays in `/static/loader.js`, in memory only: the function writes nothing into Open WebUI's frontend. If you use the Launcher, delete it under **Workspace > Tools** too, and its skill under **Workspace > Skills**. Whoever turned on **iframe Sandbox Allow Same Origin** only for the Launcher can turn it off again.

**Step 4: Remove Server Files**

Nothing writes to it any more, so delete the whole theme data folder from your container. It holds the instance theme and library, the uploaded pictures, a few small files of the function's own such as its locks, and `users/` with every personal theme:

```bash
docker exec <container_name> rm -rf /app/backend/data/theme
```

If you set `DATA_DIR`, the folder is `theme` in there. Open WebUI itself keeps an empty folder for the function in `cache/functions`, and one for the Launcher in `cache/tools`.

**Step 5: Clear Browsers (optional)**

What stays in people's browsers does nothing without the function: copies of the last theme and a few small notes in `localStorage`, and for up to 90 days the cookie `owui_tdp_own_theme`. **Skip this step in a browser where somebody used the old Theme Designer Pro Tool:** the Tool keeps its themes and presets under the same names and nowhere else, so this would delete them. To remove the rest, open your Open WebUI in that browser, press `F12`, and paste this into the **Console**:

```js
Object.keys(localStorage)
	.filter((key) => /^(owui_(dev_theme|theme|tdp|canvas|css|gradient)_|ignored_updates$)/.test(key))
	.forEach((key) => localStorage.removeItem(key));
Object.keys(sessionStorage)
	.filter((key) => key.startsWith('owui_'))
	.forEach((key) => sessionStorage.removeItem(key));
```

**If you install the function again later,** open the designer first in the browser you have just reset and cleared. While the server has no theme, the first designer an admin opens puts its browser's copy back on, and a browser that was closed during the removal can still have the old theme. People's own themes come back in the same way, each in its owner's designer.

---

## 📝 What's New

The current version is **1.33.0**. It needs Open WebUI 0.14.0 or later. On Open WebUI 0.13, stay on [version 1.29.4](https://github.com/silentoplayz/theme-designer-pro-presets/blob/4d0b494/event-function/theme_designer_pro_event.py).

- **A Themes widget for Home,** with the community themes, on from the start. See [The Themes Widget](#-the-themes-widget).

New in 1.32.0, earlier the same day:

- **The designer uses the whole window.** In a large one the page no longer scrolls: what a tab starts with stays in view, and galleries scroll in themselves.
- **Core Palette, Gradient, Surfaces and Backgrounds have new designs,** with large colors, previews and text.
- **The code editors grow with your code** where the presets leave room.

New in 1.31.0, from December 30:

- **A theme you click goes on both modes,** Dark and Light. **Themes on both modes** in the footer turns this off.
- **Nothing you import goes live without a question.** It goes into your gallery, and the designer asks whether to apply it.
- **Themes follow an update by themselves.** Nobody has to open the designer for it.
- **The designer tells you when a newer version is out,** with links to the release notes and the file.
- **A draft can be discarded,** with a button beside **Publish**.

Version 1.30.0, from December 28, was a rewrite of the whole function: pages load about half the CSS, the designer no longer asks Google for its fonts, and the file starts with a guide to everything it does. **Coming from 1.20.6 or older,** restart Open WebUI once after the update.

The [release notes](CHANGELOG.md) have every change in every version.

---

## ⚖️ Compliance & Legal Disclaimer

**Open WebUI's license protects its branding, and a theme can violate that license.** Whoever runs the server is responsible for keeping to it, also for what others with access to the designer change.

Since version 0.6.6, [the license](https://github.com/open-webui/open-webui/blob/main/LICENSE) forbids altering, removing, obscuring or replacing any "Open WebUI" branding: the name, the logo and whatever else distinguishes it. That holds for every deployment and distribution, inside a company too, unless one of these is true:

- **At most 50 people** have direct access to it within any 30 days in a row.
- **Written permission:** the copyright holder, Open WebUI Inc., gave it to you beforehand and for this purpose.
- **An enterprise license** that expressly permits your changes.

The license itself doesn't mention colors. The right column follows [Open WebUI's guide to it](https://docs.openwebui.com/license), as of December 2026. It doesn't mention themes that stand for no organization: that they are allowed is what Open WebUI's team said when asked. The guide can change, and the license is what counts.

| Change | With one of the three | Without any of them |
|---|---|---|
| Keep every Open WebUI name and logo as it is | ✓ Allowed | ✓ Allowed |
| Set chat backgrounds and model icons in Open WebUI's own settings | ✓ Allowed | ✓ Allowed |
| Use a theme that stands for no organization, like a Christmas theme | ✓ Allowed | ✓ Allowed, as long as Open WebUI's name and logo stay as they are |
| Use your organization's color scheme | ✓ Allowed | ✗ Not allowed |
| Add your organization's name or logo, or "Managed by …", however small | ✓ Allowed | ✗ Not allowed, even beside Open WebUI's own |
| Hide, cover, shrink, move, recolor or replace Open WebUI's name or logo | ✓ Allowed | ✗ Not allowed |

Permission or an enterprise license covers only the changes it names. The designer doesn't check a theme for branding, so take care with Style Overrides, Canvas FX scripts, pictures and themes by others. If you aren't sure, ask Open WebUI before you publish: hello@openwebui.com.

- **Not an official product:** Theme Designer Pro is a community project and not an official product of Open WebUI Inc. It can't give you permission to change Open WebUI's branding.
- **No warranty, no liability:** it is provided "as is" under the [MIT License](../LICENSE), without warranty of any kind. Its author (@G30) is not liable for any claim or damage from using it, a breach of Open WebUI's license, legal action or the end of a service included.
- **Security:** a theme puts CSS and JavaScript on every page. Use only scripts that you trust.
- **Not legal advice:** this section sums up the license to help you. For a binding answer, read the license or ask a lawyer.

---

## ⚠️ Canvas FX Performance Disclaimer

Canvas FX puts custom JavaScript animations behind Open WebUI. By default they run in a **Background Web Worker (`OffscreenCanvas`)**, away from the page's own thread, so they don't block the chat.

_(Note: If your browser doesn't support `OffscreenCanvas`, or a script uses `document` or fails in its worker, the engine runs the script on the main thread instead. A script marked `/* tdp:isolated */` never runs there, and doesn't run at all without `OffscreenCanvas`.)_

Even in a worker, heavy animations (huge particle counts, long calculations) can take a lot of CPU and GPU time and drain batteries. Test your scripts, and keep animations light.

---

## 💡 Maintenance & Stability (PSA)

Open WebUI is a fast-moving project. This function relies on its two shared static files and on the structure and class names of its interface, so a future release may need a new version of the function. Back up your themes regularly: **Export All Backups (.JSON)** in the in-app Docs (Section 26) downloads the theme in use and your galleries. A copy of the `DATA_DIR/theme/` folder holds everything but the valves, uploaded pictures and personal themes included.

---

## ⚠️ Important Notes & System Requirements

- **Required Open WebUI Version:** 0.14.0 or later. Changes to the function are tested on the latest release, on 0.14.0 and on Open WebUI's `dev` image. For Open WebUI 0.13.4 and 0.13.5 there is [version 1.29.4](https://github.com/silentoplayz/theme-designer-pro-presets/blob/4d0b494/event-function/theme_designer_pro_event.py), which gets no more updates. The function relies on `/static/loader.js` and `/static/custom.css` being loaded by the frontend, and on the event that Open WebUI sends before it switches a function off or on.
- **Admin access required for the instance theme:** the instance designer page and its save endpoint enforce admin authentication. With **Allow Personal Themes** on, any signed-in user except a pending account can open and save their own personal theme.
- **Server write access:** only `DATA_DIR/theme/` is needed, for the saved themes, the uploaded pictures and `users/`. A read-only frontend is fine.
- **No sandbox flags needed:** the designer opens at its own address and in Settings, without any iframe setting. Only the optional [Launcher Tool](../launcher/) needs **iframe Sandbox Allow Same Origin**, to apply a theme or open the designer in a chat.
- **No additional Python dependencies:** the function uses only what Open WebUI brings along, its Redis connection included.
- **Multi-worker deployments:** live updates reach the pages of all workers when `REDIS_URL` is set. On one server, nothing else is needed. Several servers must also share `DATA_DIR/theme`, where the themes are saved.

---

## License

[MIT](../LICENSE) © [@G30](https://openwebui.com/u/g30)

**Support:** If you love this tool, consider supporting [Open WebUI](https://github.com/open-webui) or [buying me a coffee](https://buymeacoffee.com/iamg30).
