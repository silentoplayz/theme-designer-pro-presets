# ⚡ Theme Designer Pro (Event Function)

> Instance-wide theme designer for Open WebUI: an admin page in Settings or at its own URL, with server-side persistence, SSE live push, draft mode, optional personal themes for every user, and real-time theme enforcement across all users.

![Version](https://img.shields.io/badge/version-1.29.3-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Open WebUI](https://img.shields.io/badge/Open_WebUI-≥0.13.4-orange)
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
> | **Personal themes** | Yes: each user's own theme, saved with their account, once the admin turns on **Allow Personal Themes** | Per browser only, in `localStorage` |
> | **Where you design** | A **Themes** tab in Settings, a **Themes** page in the Admin Panel, the designer URL, or a chat through the Launcher Tool | Inside a chat, as a tool call |
> | **SSE live push** | Yes: every open page updates in real time | No |
> | **Draft mode** | Yes: preview the instance theme before publishing | No |
> | **Community Themes browser** | Yes: curated themes with one-click install | No |
> | **Sidebar / overlay transparency** | Yes: admin-controlled visual style valves, and per-theme **Surfaces** | No |
> | **Multi-worker support** | Yes: automatic Redis pub/sub for multi-worker SSE | No |
> | **AI-driven theming** | Yes: the **AI** button in the designer, or describing a theme in a chat with the Launcher Tool | Yes (`apply_theme()` tool method) |
> | **Development status** | Actively developed | Legacy, no longer updated |
>
> **Use this Event Function.** Since 1.10.0 it covers the Tool's personal themes too: an admin turns on **Allow Personal Themes**, and every user gets a **Themes** tab in their own Settings. A personal theme follows the user to every browser, instead of living in one. The [Tool variant](../tools/) is legacy and gets no more updates. Users moving from it can start their personal theme from the one the Tool left in their browser.
>
> Add the optional **[Launcher Tool](../launcher/)** companion to open the designer from a chat, or to describe a theme in a chat and have it applied, as the Tool did.

---

Theme Designer Pro (Event Function) is a professional-grade theming engine for Open WebUI. It registers an admin page at a configurable URL (default: `/api/v1/theme-designer`), which admins can also open from a **Themes** tab in Open WebUI's Settings, persists themes server-side, and pushes changes to all connected clients in real time via Server-Sent Events. Powered by the modern OKLCH color space, it generates perceptually uniform color palettes across Dark, OLED, Light, and Her modes simultaneously.

Unlike the [Tool variant](../tools/) which runs inside an AI chat iframe, this variant runs as a native ASGI route: no iframe sandbox flags needed, no "Same Origin" configuration required.

---

## ✨ Key Features

- ⚡ **Server-Side Persistence:** Themes are saved to `DATA_DIR/theme/` on the server and served through Open WebUI's shared static assets (`/static/loader.js` + `/static/custom.css`). Every user without a personal theme sees the instance theme from the first paint, across all browsers and devices. Nothing is written to the frontend build.
- 📡 **Real-Time SSE Push:** When you save a theme, all connected Open WebUI clients receive the update in real time via Server-Sent Events. No page refresh required. Multi-worker deployments are supported via automatic Redis pub/sub broadcasting when `REDIS_URL` is set.
- 📝 **Draft Mode:** Preview instance theme changes in your browser tab before publishing to all users. Draft mode keeps the theme CSS and state in `sessionStorage`, which only that tab can read, so other users see nothing until you publish. The designer talks to the bootloader through an `owui-theme-updated` CustomEvent for the live preview. Click **Publish** (or switch back to **Live**) to push to everyone the theme reaches; closing the tab without publishing discards the draft. Uploaded pictures are files on the server, so a draft leaves them alone: one it removes or resets is deleted on **Publish**, and uploading waits for Live mode. The personal designer has no Draft mode, because only its owner sees the result.
- 🌈 **OKLCH Color Engine:** Harness Tailwind v4's OKLCH color spaces. Adjust Hue, Chroma, and Lightness to generate mathematically perfect, accessible tonal ramps. Hit **✦ Randomize** to generate random base colors instantly, or **◎ Extract** to upload or paste an image and take its dominant color from a saturation-weighted hue histogram. Locked variables are protected from both. _(Pro-Tip: Double-click the label of the Hue, Chroma, Lightness, Gradient Direction, Strength, Animation Speed or any Surfaces slider to reset it to its default value.)_
- 🖥️☀️🌌🌙❤️ **Multi-Mode Design Engine:** Switch between System, Dark, OLED, Light, and the elusive Her mode design views using the segmented toggle. A unified OKLCH foundation ensures your colors look mathematically perfect across all environments. _(Note: When the page loads, the designer reads Open WebUI's `enable_easter_eggs` setting from `/api/config` and shows the Her tab if it's on, or if Open WebUI is already in Her mode.)_
- 🌓 **True OS Integration & System Mode:** The System mode acts as a proxy, automatically swapping between your Light and Dark designs based on Operating System preference. The engine generates CSS with native `@media (prefers-color-scheme)` blocks, so custom styles, variables, and Canvas FX adapt even if browser class management is delayed.
- 🔄 **Selective Cross-Mode Synchronization:** Duplicate your setup from one mode to another using the **Sync** button in the footer. The Selective Sync modal lets you copy exactly what you need (OKLCH Palette, Variable Overrides, Custom CSS Snippet, Canvas FX Script, Gradient Background, Surfaces, or Auth Page Visibility) to any combination of target modes at once. Colored delta badges show which settings differ between modes. When both modes show the same gallery theme, the target gets the theme's own version of each part, except for parts you left out or changed, which come from the current mode.
- 🔄 **Live Cross-UI Detection:** If you change the Open WebUI theme natively (via OS settings or keyboard shortcuts) while the designer is open, the designer instantly switches its internal tab to match your live environment.
- 🔑 **Auth Page Theming:** Selectively opt in your custom theme components (Foundation Colors, Custom CSS, Canvas FX, and Gradient Background) to display on the Open WebUI Login and Signup screens. Each component has its own **Shows on** choice: **App**, **App + sign-in** or **Sign-in only**, which keeps that component off the rest of Open WebUI. A new theme starts with its colors, custom CSS and gradient on both, and with its animation in the app only, because a hostile script on the sign-in page could read a password. For the same reason a theme from a file, the clipboard or an address comes in with its animation in the app only, and the notice says so. Themes published in this repository come in as they are, from Community Themes, an install link or their address on the `main` branch, and so does a gallery backup from disk. The **Backgrounds** tab can also give the sign-in page a picture of its own.
- 🎇 **Canvas FX Animations (Web Worker Powered):** Inject interactive JavaScript animations directly into the background of Open WebUI. Animations run on a Background Web Worker via `OffscreenCanvas`, so they don't block the page. A script that uses `document`, or a browser without `OffscreenCanvas`, runs on the main thread instead. A script whose first characters are `/* tdp:isolated */` always runs in a sandboxed frame with no cookies, storage, page or network access. The structural transparency layer makes native UI panels see-through so animations show behind the interface. Drag & drop `.js` files anywhere on the designer to import animations instantly.
- 🎨 **Theme-Aware Animations:** Canvas FX scripts can draw in the theme's own colors. The engine sends the active mode's palette (background, surface, text, muted and three accents in the theme's hue, as hex and as 0 to 1 floats for WebGL) with `init` and again whenever it changes, so a script that uses it recolors live as you edit the palette or switch modes. It's opt-in: scripts that ignore it keep their own colors.
- 🔊 **Context-Aware Animations:** Canvas FX scripts can react to conversation data in real time. A DOM observer scans chat messages for DOM-based token estimation (at most every 2 seconds, during streaming too), while a Socket.IO WebSocket interceptor extracts exact token counts from `chat:completion` responses. Both feed a `context` message to the animation for data-driven visual effects. External scripts can also dispatch custom context data via the `owui-canvas-context` CustomEvent API, which reaches scripts that read `context`.
- 🎭 **Community Themes Browser:** Browse and install curated community themes directly from the Themes tab. The grid reads the [presets repository](https://github.com/silentoplayz/theme-designer-pro-presets)'s `docs/catalog.json` and supports one-click install, install-all, and search. With **Enable Theme Update Checks** on, it also reads `manifest.json` to offer updates. The **Enable Community Themes** valve hides the grid and skips its catalog fetch.
- 🪟 **Sidebar & Overlay Transparency:** The **Surfaces** tab sets how see-through the sidebar, menus, dialogs and the other layers over the background are, per mode, with an opacity and a blur for each. With its switch off, a mode keeps Open WebUI's own solid look.
- 🪟 **Surfaces Tab:** Start from a look, **Solid**, **Frosted**, **Glass** or **Clear**, each with a preview, which sets every layer at once. Then fine-tune, per mode, how see-through each layer over the background is, with an **Opacity** slider (0% clear to 100% solid) and a **Blur** slider (up to 40px) per row: **Sidebar**, **Message input**, **Tabs drawer**, **Cards and panels**, **Buttons**, **Menus and tooltips**, **Dialogs**, **Behind dialogs** (how much the page behind a dialog darkens and blurs) and **Top fade** (opacity only; 0% hides it). Double-click a slider's label to reset it to its default, or press **Reset all** beside the switch to put every slider in the mode back at once. A row at its defaults keeps Open WebUI's own look, so turning the switch on changes nothing until you move a slider; with the switch off, every layer keeps it. Surfaces export with the theme and sync between modes.
- 🖼️ **Backgrounds Tab:** Fade Open WebUI's own background images into the theme: the **Chat Background Image** from Settings > Interface, every model with a background image, and in a personal theme every folder of yours with one, in the folder and in each chat inside it. **Dimming** sets how much of Open WebUI's dimming layer covers them, and a switch decides whether the Canvas FX animation draws over them. **Sign-in page** (instance theme only) and **Other pages** (Workspace, the Library, Tasks, Teams, the admin pages and the other pages without a chat, also when one is open as a tab beside a chat) take an uploaded PNG, JPEG, GIF or WebP of up to 5 MB, or an `https://` address, and Other pages can also show each viewer's own Chat Background Image.
- 🤖 **AI Consultant:** The **AI** header button turns a few words, such as "warm copper", into a palette and, when it suits, a matching gradient. A model on your instance answers: the one in the **AI Consultant Model** valve, or the System Model.
- 👤 **Personal Themes:** With **Allow Personal Themes** on, every user, admins included, gets a **Themes** tab in the *Personal* section of Settings for a theme only they see. It's saved with their account, so it follows them to every browser, and their saves update only their own open pages.
- 👩‍💻 **IDE-Grade Custom CSS Editor:** Write raw CSS directly within the tool. The editor features Tab trapping (2-space indent), smart auto-indentation, auto-closing pairs (brackets, quotes, parentheses), and a synced line number gutter. Save your favorite tweaks to your own Custom CSS Preset Gallery, which starts empty. Includes a smart parser that safely extracts and hoists `@keyframes`!
- 🛡️ **Auto-Scoped CSS Injection:** Write Custom CSS without fear of breaking other modes. The Auto-Scope toggle wraps your code in the mode's selector (for example `html.dark` or `html[data-theme="her"]`) as a native CSS nesting block, so tweaks only apply when they should. User CSS is automatically sanitized to prevent spoofing of the internal `OWUI_*` marker comments used for auth-page stripping and the `/*[FX]*/` marker the Sidebar Transparency valve rewrites.
- 🎯 **Variable Overrides & Manual CSS Variables:** Hand-pick and override color variables with a native color picker. Each swatch features an `Aa` contrast preview badge. Click directly on any variable name to instantly copy its CSS declaration (e.g., `--color-gray-800: #1a1a2e;`). The Manual Variable Overrides code editor lets you write raw CSS custom property declarations injected _after_ the generated palette, so they win over it. The palette's own twelve steps are the exception: while the palette is on, set those in **Core Palette**.
- 🔒 **Smart Locking / Pinning:** Lock specific color variables using the 🔒 icon (or bulk "Lock All" / "Unlock All" buttons). Locked colors are pinned and protected from sliders, randomization, or image extraction.
- 📋 **Smart Clipboard Parsing & Image Extraction:** Upload an image or press `Ctrl+V` to paste one from your clipboard to calculate dominant colors. The tool also features a Smart JSON paste listener: paste a Theme Designer JSON configuration, or a Canvas FX, CSS or gradient preset backup, and the tool will parse and prompt you to apply it (with a security warning if untrusted Canvas FX scripts are detected).
- 🎨 **Gradient Background Builder:** Design rich CSS gradient backgrounds using the dedicated Gradient tab. Choose between linear, radial, and mesh gradient types (conic ones come in through imported themes and presets), add and position color stops visually, control direction and strength, and enable smooth gradient animation with configurable speed. Ships with 12 built-in gradient presets: Midnight, Emerald, Amethyst, Sapphire, Aurora (animated), Sunset, Ocean, Neon, Nebula (mesh), Lagoon (mesh), Ember (mesh), and Arctic (mesh). Save, import, and export custom gradient presets. The gradient layer applies the same structural transparency rules as Canvas FX.

- 📋 **Theme Metadata & Versioning:** Attach rich metadata when saving: Name, Description, Author, Theme Version, Target Open WebUI Version, Repository URL, and Theme Update URL. Metadata is embedded in exported `.json` files and preserved through imports.
- 🔄 **OTA Theme Update Checking:** Themes with a Theme Update URL can be checked for updates against a remote JSON endpoint. Use the per-snapshot ⟳ button or the global "Updates" header button to check all themes at once. Shows a detailed update modal with version comparison. An update asks before it switches on parts you left out when you applied the theme. An update leaves the animation's **Shows on** choice as you have it. An animation that it adds to a mode without one goes where the theme's other modes have theirs, and a theme's first animation comes in as from an import. The warning says when the script would run on the sign-in page too. The **Enable Theme Update Checks** valve turns all of these requests off.
- 🌐 **Community Theme Import via URL:** Import themes directly from the web. The Import button opens a dual-mode dialog where you can paste a URL to a remote `theme.json` file, or use the classic file picker. Theme Designer Pro auto-converts `github.com` URLs to raw content.
- 📦 **JSON Viewer:** Inspect your current theme state at any time. The JSON Viewer modal displays your full configuration in a read-only, formatted code block with Copy and Collapse buttons.
- 📚 **Theme Library & Snapshots:** Save multiple "Snapshots" of your designs. Each snapshot captures your entire configuration (all modes, overrides, locks, manual variables, custom CSS, Canvas FX, and gradient background). Manage your library with inline Save, Import, Export, and Search buttons.
- 🔍 **Library Search, Filter & Sort:** Find saved themes using search, filter by feature tags (Custom CSS, Canvas FX, Overrides, Linked/URL themes), and sort alphabetically or by creation order. The CSS Snippet gallery has search and sort, and the Canvas Script gallery a type filter too. Rich tooltips show name, version, author, description, and feature tags.
- 📦 **Mass Import, Export & Wipe Portability:** Download your entire snapshot library (or individual items) as smart backups. Mass-import via file picker, or drag & drop `.json`, `.js`, and `.css` files directly anywhere onto the designer window: files are automatically routed to the correct gallery (themes, canvas scripts, CSS snippets, or gradient presets). An entry that isn't valid, such as a theme without Dark and Light modes or a preset whose code isn't text, is skipped, the rest of the file still imports, and the summary says how many were skipped as invalid. A preset without a name is named by its place in the file, such as **Animation 2**, **Snippet 3** or **Gradient 4**. Each gallery has a "Trash" icon to wipe specific collections. Individual CSS files can also be imported and exported.
- ⏪ **Undo & Redo History:** Step backward and forward through changes using the built-in Undo/Redo footer buttons or the `Ctrl+Z` / `Ctrl+Y` keyboard shortcuts, with `Ctrl+Shift+Z` also redoing (`Cmd` on macOS; not while typing in a field). Press `Escape` to close any open modal, or `Enter` to confirm the primary action. An open modal keeps `Tab` among its own controls, and closing it returns focus to the button that opened it (after a delete, to the same button of the theme now in its place). `Escape` or a click outside a JSON editor you typed in asks before it drops your edits.
- 📋 **CSS Export:** The header's **CSS** button shows the theme's CSS for every mode, with a Minify toggle, Copy to Clipboard, and Download as a `.css` file. It's the way to use a theme without the function, for example as Open WebUI's `custom.css`.
- 👁️‍🗨️ **Self-Adapting UI & Contrast Protection:** The designer interface dynamically themes _itself_ based on the colors you pick. Built-in contrast protection measures the designer's own text, muted text and accent against the backgrounds they sit on and picks colors that meet WCAG AA (4.5:1 for text, 3:1 for the accent and the keyboard focus ring), so it stays legible with ultra-washed-out palettes.
- 🪄 **Native Open WebUI Aesthetic:** Meticulously designed to feel like a native part of Open WebUI, complete with custom-built, dependency-free tooltips and styled code blocks.
- 📱 **Fully Responsive:** The designer adapts to mobile screens with three responsive breakpoints (≤768px tablets, ≤480px phones, ≤390px iPhone SE) including icon-only mode for narrow header buttons.
- 💾 **Session Persistence:** The designer remembers which tab you were on via `sessionStorage`, so refreshing the page returns you to exactly where you left off.
- ⏪ **Legacy Data Migration:** Automatically detects legacy data structures and gracefully migrates saved snapshots and active themes to the latest format without data loss. A theme in the single-palette format from before modes (a top-level `h`, `c` and `l`, and neither a `dark` nor a `light` mode) is read the same way from a file, a paste, a library backup or an install link.
- 🔌 **Function Lifecycle Integration:** Toggling the function OFF in the admin panel triggers a clean `function.disable_started` lifecycle event that withdraws the theme CSS from the shared `custom.css`, broadcasts `theme-disable` to all connected clients, and clears the theme's `localStorage` cache, with no page refresh needed. The loader fragment stays published in an inactive state so its SSE connection survives. Toggling back ON triggers `function.enable_started`, which republishes and broadcasts the theme to all clients immediately.
- ☢️ **Safe Nuclear & Factory Resets:** "Reset Mode" and "Global Reset" buttons safely clear all custom styling and restore Open WebUI to its original look. Confirmation dialogs offer pre-wipe backups. Factory Reset, in the Danger Zone at the end of the **📖 Docs** page, permanently wipes all data.

---

## 🎭 Preset Gallery

Browse and live-preview every community preset in the **[preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/)**, or design a theme in your browser in the **[Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/)** and drop the file it downloads on the designer. Their **Install on my Open WebUI** button opens your designer with the import ready, and nothing installs until you confirm it there. Anyone can write such a link, so the theme or CSS snippet it brings gets the check a chat theme gets (below), Manual Overrides included. The presets themselves live in **[this repository](https://github.com/silentoplayz/theme-designer-pro-presets)**: Canvas FX scripts, themes and gradients.

### Quick Import

**Import everything at once:** paste this URL into the Themes tab's Import modal and click **Load URL**:

```
https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/everything.json
```

Or import individual categories:

| Bundle | URL |
|---|---|
| All Canvas FX | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/canvas-fx-all.json` |
| All Themes | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/themes-all.json` |
| All Gradients | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/gradients-all.json` |
| Still Gradients | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/gradients-still.json` |
| Animated Gradients | `https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/gradients-animated.json` |

You can also import individual presets by pasting any file's GitHub URL directly: Theme Designer Pro auto-converts `github.com` URLs to raw content.

---

## 🚀 Installation

1. Open your Open WebUI **Admin Panel**
2. Go to **Functions**
3. Click **Create**
4. Give the function a name, ID and description. The starter selector next to them doesn't matter: Open WebUI reads the type (Event) from the code you paste
5. Replace the starter code with the contents of [`theme_designer_pro_event.py`](theme_designer_pro_event.py)
6. Save, then turn the function on in the **Functions** list (new functions start off). The designer is then available at `/api/v1/theme-designer`

> **No sandbox flags required.** Unlike the Tool variant, this event function serves a native page via ASGI routes: no iframe, no "Same Origin" configuration needed.

> [!WARNING]
> **Running behind nginx or another reverse proxy?** The live-push stream sends `X-Accel-Buffering: no` and `Content-Encoding: identity`, so stock nginx streams it even with `proxy_buffering` on. Add `proxy_buffering off;` (or your proxy's equivalent) when your proxy or CDN ignores that header, or when nginx has `proxy_ignore_headers` set to drop it. Without streaming, other users and devices see a theme change only after they reload. nginx also needs `client_max_body_size` raised from its 1 MB default: picture uploads go up to 5 MB and theme saves up to 64 MB, so `client_max_body_size 64M;` covers both. Over plain HTTP the proxy must also forward the original host (`proxy_set_header Host $host`), or `WEBUI_URL` must be set, or saves and uploads answer 403 (see the routes section). See the in-app documentation (📖 Docs → Section 21: Reverse Proxy Configuration) for nginx, Caddy, Apache, and Traefik examples.

### Optional: Launcher Companion Tool

The [Launcher Tool](../launcher/) is a lightweight companion that brings the designer into an Open WebUI chat:

- _"Open Theme Designer Pro"_ opens the designer inside the chat. Users get their own personal theme, which needs **Allow Personal Themes** on; admins get the instance theme, or their own when they ask for it.
- _"Make my chat a koi pond"_ or _"a warm copper theme"_ builds a whole theme (a palette and accent, an animated Canvas FX background from the presets catalog, frosted glass panels, or a gradient when it's still) and shows it as a card with a live preview. **Apply** puts it on the user's own personal theme and adds it to their gallery; **Undo** puts back what they had. An admin who asks for it _"for everyone"_ changes the instance theme instead.

Everyone who uses it needs **Settings > Interface > iframe Sandbox Allow Same Origin** turned on to apply a theme or open the designer in a chat. Without it, the card still previews the theme and names the setting. The [Launcher's README](../launcher/README.md) covers installing it, that setting, and why a link can't change anyone's theme.

A chat theme's custom CSS can't fetch anything: the designer refuses one with an `@import`, a `url()`, `image-set()` or `src()` that isn't a quoted `data:` URL such as `url("data:…")`, however it's escaped, or a comment or string left open, whichever Launcher signed it, and it brings no Manual Overrides. An install link's theme or CSS snippet gets the same check, its Manual Overrides included. CSS an admin writes in the designer, or brings in from a file, a paste or an address they type, isn't checked.

---

## 🛠️ Usage Instructions

1. **Open the Designer:** In Open WebUI, open **Settings** and choose **Themes** in the Admin section, after **Interface**. You can also go straight to the designer URL (default: `/api/v1/theme-designer`), which shows it full screen. Before Open WebUI 0.14.0, **Show In Admin Panel** also adds a **Themes** page to the Admin Panel's top bar.
   - **Personal themes:** with **Allow Personal Themes** on, every user, admins included, also gets a **Themes** tab in the *Personal* section of Settings, after **Interface**. It opens the same designer on their own theme, which only they see. Until they change something, they see the instance theme; their first change saves their personal theme. **Use instance theme** removes it again, with the pictures uploaded for it, and keeps their saved themes.
2. **Design your Theme:**
   - Use the **Segmented Toggle** to switch between System, Dark, OLED, Light, and Her mode design views
   - Use the **Themes** tab to browse, install, and manage community themes and saved snapshots
   - Use the sliders on the **Core Palette** tab to adjust your foundation colors, override individual color variables, and lock specific shades
   - Hover and click over the **Tonal Ramp** to quickly copy mathematically generated HEX values
   - Switch to the **Style Overrides** tab to write raw CSS tweaks
   - Switch to the **Canvas FX** tab to inject interactive JavaScript background animations
   - Switch to the **Gradient** tab to design gradient backgrounds using the visual builder
   - Switch to the **Surfaces** tab to set the opacity and blur of the sidebar, message input, Tabs drawer, cards, buttons, menus, dialogs, the page behind dialogs, and the top fade, per mode
   - Switch to the **Backgrounds** tab to fade Open WebUI's background images into the theme, set their **Dimming**, and give the sign-in page and the other pages a picture
   - Use the **AI** header button to describe a theme in words, such as "warm copper"; a model on your instance picks its palette and, when it suits, a matching gradient, for every mode or only the one you're editing
   - Use the **JSON** header button to inspect or copy your full theme state
   - Use the **Updates** header button to check all your themes for available updates
3. **Draft vs. Live:** Click the **Live / Draft** switch in the footer to preview changes before publishing. While in Draft mode, only that browser tab sees the changes. Click **Publish** to push them to everyone the theme reaches. The personal designer has no Draft mode.
4. **All changes auto-save.** Each change is saved on the server and broadcast to all connected clients. A change after a quiet spell goes out after 40 ms; changes in quick succession, such as a slider being dragged, wait for a 250 ms pause and go as one save. In Draft mode, nothing is sent to the server and changes stay in the tab. A personal theme is saved only once the user changes something. If the saved theme can't be read, the designer shows a message and opens on this tab's Draft or the defaults. While the file itself, or the gallery's, can't be read, as with a network drive that is away for a moment, the designer doesn't open and says so, and nothing is saved over it. The instance designer opens in Draft mode on every load until the theme is replaced, and **Publish** asks first; the personal designer holds its saves until the user changes something. The server never stores a `state` that isn't a JSON object: a theme save with one gets a 400. **Undo** on a chat card that applied a theme over one can't put it back, and says so. A theme save the server doesn't take, because the function is off or the save failed on the way (a server error or no connection), is never sent again on its own, since another designer may have saved since. The instance designer switches to Draft mode with a message, and the change waits there as a draft until you **Publish** it, after you turn the function back on if it was off. The personal designer holds its saves with a **Retry** bar; Retry sends them, and asks first if the theme was saved somewhere else since. The held theme is also kept in the browser tab, so a reload, or a designer in Settings that was closed, offers to save it when the personal designer next opens. A library change that fails waits on the page and goes with the next library change. When another designer saves the gallery, a page in Live mode reloads to show it. One that doesn't reload, in Draft mode or holding a personal save, pauses its gallery saves until it reloads, since each one sends the whole gallery: it keeps the draft or the unsaved theme and says so. A gallery change still waiting then, or made while paused, is not saved, and the page says so after it reloads. One the server refuses, such as one over the size limit, says why. Leaving or reloading the page asks first while a personal save or a library change waits, and in the moment any change takes to reach the server. While a personal save waits, the designer doesn't reload for another tab's save. A reset or **Use instance theme** drops what waits.

**Pro-Tip for Custom CSS:** Not sure what to target? Press `F12` (or right-click > Inspect) to open your browser's Developer Tools. Use the element picker to find the exact class names used by Open WebUI (e.g., `.chat-bubble` or `#sidebar`).

---

## 🎨 Custom CSS: Changing Fonts

You can change the global font family for your entire Open WebUI instance by pasting a CSS rule into the **Style Overrides** tab.

Set the font on the document root and the form controls, then let it **inherit** down. Form elements (`input`, `textarea`, `button`, `select`) are listed explicitly because they don't inherit `font-family` by default. Avoid painting the font onto the universal selector `*`: it clobbers icon fonts and code/math spans.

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

**3. The "Editorial" Vibe** (Clean, highly readable Serif font)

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

_Paste one of these into the Style Overrides editor for your desired mode, ensure "Enabled" is checked, and watch the UI font transform instantly!_

---

## 🔧 Valve Configuration

Valves are configured in the Admin Panel under **Functions → Theme Designer Pro → ⚙️**.

#### 🎛️ Feature Toggles

| Valve | Type | Default | Description |
|---|---|---|---|
| **Enable Canvas FX** | `bool` | `true` | Allow Canvas FX (JavaScript background animations). When disabled, the Canvas FX tab is hidden, running animations stop, and every theme is served without its Canvas FX. The scripts stay saved, so turning the valve back on restores them. |
| **Calm Chat Column** | `bool` | `false` | Let animations fade behind the chat, each by its own Center Calm setting. When disabled, every script's Center Calm counts as 0 as it loads, so animations show at full strength across the whole page. The valve works by rewriting a script's `const CENTER_CALM = <number>` line to 0, as the bundled presets write it; a script that keeps its calm amount anywhere else isn't affected. Applies on each page's next load. |
| **Enable Custom CSS** | `bool` | `true` | Allow the Style Overrides (custom CSS) editor. When disabled, the Style Overrides tab is hidden in the designer UI. Custom CSS that's already saved keeps being served. |
| **Enable Gradient Builder** | `bool` | `true` | Allow the Gradient Background builder. When disabled, the Gradient tab is hidden in the designer UI. Gradients that are already saved keep being served. |
| **Enable AI Consultant** | `bool` | `true` | Show the **AI** button in the designer, which turns a description into a theme's colors and gradient. Admins can always use it; users can when personal themes are on. Each request is one call to the model in **AI Consultant Model**, or the System Model. |
| **Enable Theme Update Checks** | `bool` | `true` | Let the designer check installed themes for newer versions: the **Updates** button, each theme's own update check, and the **Update** badges in Community Themes. When disabled, the designer makes none of these requests to GitHub or to a theme's update URL. The Community Themes browser is a separate valve. |
| **Enable Community Themes** | `bool` | `true` | Show the Community Themes browser in the Themes tab. When disabled, the whole Community Themes section, with its search, sort and buttons, is hidden and its catalog isn't fetched. |

#### 🖌️ UX Policy

| Valve | Type | Default | Description |
|---|---|---|---|
| **Enable Auth Page Theming** | `bool` | `true` | Allow theming the login/signup pages. When disabled, every **Shows on** choice is hidden and forced to **App**, on the server too, and the **Backgrounds** tab's sign-in page picture is hidden with them. |
| **Draft Mode Default** | `bool` | `false` | Open the instance designer in Draft mode. When enabled, it opens in Draft on every load, reloads included, even after you publish. Off, a reload keeps the tab in Draft only while it holds a draft. |
| **Allow Personal Themes** | `bool` | `true` | Let every user design a personal theme from a **Themes** tab in their own Settings. A personal theme replaces the instance theme for that user only and follows them to every browser. The other valves still apply to it: Canvas FX, Custom CSS, the gradient builder, community themes, URL import and the transparency styles. Off: everyone sees the instance theme, and personal themes are kept. |
| **Show In Admin Settings** | `bool` | `true` | Add a **Themes** tab to the Admin section of Open WebUI's Settings, after **Interface**, that opens the designer inside Settings. The designer stays available at its own URL either way. |
| **Show In Admin Panel** | `bool` | `false` | Add a **Themes** page to the Admin Panel's top bar, between **Functions** and **Settings**, that opens the instance designer there. **Settings** opens its dialog over it, and any other page of the bar closes it. The designer stays available at its own URL, and in Settings, either way. Open WebUI 0.14.0 and later have no Admin Panel top bar (its pages moved into Settings), so there this valve does nothing. |
| **Auto Sync** | `bool` | `true` | Skip the Selective Sync modal when syncing, and the Apply Library Theme dialog when applying a gallery theme. When enabled, a "Sync All" toggle appears in the designer footer: turn it on to propagate changes to all modes, or leave it off to apply only to the active mode. |

#### 🔒 Security

| Valve | Type | Default | Description |
|---|---|---|---|
| **Enable Canvas API Access** | `bool` | `false` | Off is no lock: a script can still call the API as whoever is viewing, because the browser sends their sign-in along, and before Open WebUI 0.14.2 it can also read their token. Only a script marked `/* tdp:isolated */` is cut off. ⚠️ On gives every Canvas FX script **each viewer's own auth token**, not just yours. Canvas FX scripts run on every user's page, so a script can call the API as whoever is viewing. Scripts referencing `document` run on the main thread, outside a Worker's isolation, and an installed theme can replace its script later via its update URL, so enabling this trusts every theme author on an ongoing basis. Only enable if you wrote or fully reviewed every installed script. When disabled (default), `env.authToken` is an empty string and everything else works. A script marked `/* tdp:isolated */` gets an empty token either way. On Open WebUI 0.14.2 and later the token is always empty, because the browser keeps the sign-in in a cookie scripts can't read. |
| **Enable URL Import** | `bool` | `true` | Allow importing themes, CSS snippets, and canvas scripts from remote URLs. When disabled, all URL import buttons are hidden. It's a convenience switch in the browser, not a security boundary. |
| **Allowed Import Domains** | `str` | `""` | Comma-separated allowlist of domains for URL imports (e.g., `raw.githubusercontent.com, openwebui.com`), each one with its subdomains. Empty = allow all. It also covers theme update checks and Community Themes, whether or not Enable URL Import is on. The browser enforces it as a guardrail, not a security control. |

#### 🛠️ Advanced

| Valve | Type | Default | Description |
|---|---|---|---|
| **AI Consultant Model** | `str` | `""` | The model the AI Consultant asks, by its ID. Empty: the System Model (the Task Model before Open WebUI 0.14.0) set under **Admin Settings > Interface**, local first, then external. An ID that isn't a model on this instance makes the AI Consultant answer with an error instead of falling back. Open WebUI asks the model as the signed-in person, so for users to use the AI button, they need access to this model, as they do for the System Model. |
| **Designer URL** | `str` | `/api/v1/theme-designer` | URL path where the designer and all its sub-routes are served. Pick a path Open WebUI doesn't use itself: where it does, its own page or API answers instead of the designer. Must start with `/api/v1/`: paths outside this prefix are auto-corrected to prevent the SPA catch-all from intercepting the route (a warning is logged), and characters other than letters, digits, `/`, `_`, `.` and `-` are removed. A path ending in `/me` is refused, with a warning logged once, and the default is used instead, because personal themes use that name. Changing this value re-registers the routes. Pages that were already open can keep fetching the theme and hearing live updates at the old URL until the next restart; the designer, saves and the library move to the new one. Uploaded sign-in and Other pages pictures move too: `state.json` and the designer point them at the new URL, saved themes included. |

> **Note:** Most valves default to their most permissive values. **Show In Admin Panel** and **Enable Canvas API Access** start off, and **Calm Chat Column** and **Draft Mode Default** start off too. Admins only need to change a valve to restrict a feature or turn one of those on.

> [!IMPORTANT]
> Valves take effect when you save them. Open WebUI runs the function on the save (`function.valves_updated`), and other workers pick the change up over Redis. Changes to **Enable Canvas FX** are pushed to open pages right away; other valve changes apply on each page's next load. An open designer reads the valves when its page loads, so reload it to see a change there. The function **ON/OFF toggle** triggers the `function.disable_started`/`function.enable_started` lifecycle events, which also take effect immediately.

---

## 📖 In-App Documentation

The designer includes **28 documentation sections**, opened with the **📖 Docs** button in the header. These cover:

1. Getting Started & Architecture
2. Valves
3. The Themes Tab in Settings and the Admin Panel
4. Personal Themes
5. AI Consultant
6. Theming From a Chat: the Launcher Tool
7. OKLCH Foundation & Modes
8. System Theme & OS Integration
9. Draft Mode & Publishing
10. Variable Overrides & Locks
11. Custom CSS & Auto-Scoping
12. Canvas FX Animations (incl. Worker Protocol & API contract)
13. Advanced Tools & Image Extraction
14. Libraries & Data Management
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
28. Danger Zone (Factory Reset)

---

## 🚀 How It Works (Under the Hood)

Theme Designer Pro persists themes on the server and pushes changes to every connected client. Unlike the Tool variant, which operates through an iframe and browser `localStorage`, the Event Function publishes into Open WebUI's two admin-extensible static assets and composes them per request.

> **Changed in 1.7.0.** Earlier versions wrote a bootloader and a `<style>` block directly into the frontend's `index.html`, under a cross-process file lock. That is gone. See [Shared Static Assets](#-shared-static-assets-170) below.

1. **Event-Driven Publishing:**
   The `event()` entry point runs on every Open WebUI event (chat messages, system events, valve saves) and re-points two *fragments* at the current function instance: one for `/static/loader.js`, one for `/static/custom.css`. Loading the function's code (at startup, or when you save it) publishes them too. Publishing is idempotent and costs two dict writes, so it runs unconditionally, which is also what makes a hot reload converge. Publishing touches no files.

2. **The Bootloader (composed into `/static/loader.js`):**
   A self-contained JavaScript block (about 2,000 lines) that runs on every page load. It handles:
   - **Theme state loading:** Reads config from `localStorage` + the state inlined into the loader fragment, then fetches `/theme.css` and `/state.json` from the server (and, with personal themes on, the signed-in user's `/me/theme.css` and `/me/state.json`). Both are applied **atomically**: CSS and state never land separately, so the page can never render one theme's colors against another's canvas. Uses a monotonic version counter to prevent stale fetch responses from overwriting fresher SSE data.
   - **SSE client:** Connects to the `/events` endpoint to receive real-time `theme-update` and `theme-disable` messages. When an update arrives, it applies the new CSS/state immediately, with no page refresh needed. Uses native `EventSource` auto-reconnect with a 3-second retry interval. Every stream opens with a `hello` naming a 2-second spread, the stream id, and the account its sign-in names (checked in full with personal themes on, by the token cookie's signature alone with them off). From its second open on, a page refetches over that spread, since nothing resends what was broadcast while it was down. The fixed spread holds while every page reconnects after a restart, when the client count that `refetch_over()` scales by is still climbing. The over-cap answer (`retry: 60000`) also carries a `hello`, so an over-cap page checks for missed saves each minute; a stopping worker's `retry: 3000` answer carries none, so the restarted worker's `hello` refetches once. Includes iOS PWA resilience: it re-opens the connection when the app returns to foreground after WebKit silently kills it. A signed-in page claims its stream at `/events/bind`, so what is its owner's alone reaches it: their personal saves, and a `backgrounds-update` when they save their settings (Open WebUI's `user.settings_updated`), after which a page that fades the Chat Background Image looks it up again. With personal themes off, only a page that fades the Chat Background Image claims, and only when the `hello` named another account or none. A model's change (`model.created`, `model.updated`, `model.deleted`, `model.imported`, `model.synced`) sends every page a `backgrounds-update` with a spread and the changed ids the instance theme fades, which its public `state.json` already names, and the pages that fade one of them look it up again; a hidden page waits until it is shown. Ids it doesn't name go to no signed-out page: with personal themes on, signed-in streams alone get a frame without ids, which a relay between workers marks `users:`. An event without ids, or with more than 50, sends every page a frame without ids. A reopened stream looks every faded model's background up again, for a change it missed. Each tab compares an answer with what it fades itself and keeps fading the last few addresses it faded, for a tab that still shows an older image.
   - **Socket interceptor:** Wraps `WebSocket.prototype.send` to attach a `message` listener to a socket on its first send, because engine.io-client keeps the `WebSocket` constructor it found when its module loaded, which can be before `loader.js` runs. It reads Socket.IO v4 frames that carry `chat:completion` usage data, keeps only frames for the chat in view, as Open WebUI does (on an address without a chat id, such as a new chat on `/`, only frames for a message on the page; never the `shared` copy of the user's own reply that the chat's room sends other tabs), finds `usage` up to 4 levels deep, and dispatches `owui-canvas-context` CustomEvents with `{ exactTokens, promptTokens, completionTokens, source: 'socket' }`. Exact counts are best-effort: a socket is heard from its first send after a context-reading script first starts. Open WebUI's socket sends every second while a reply this tab started streams, but a reply this tab didn't start (another tab's, one streaming across a reload, one started through the API) can be missed for about half a minute at default settings (`WEBSOCKET_SERVER_PING_INTERVAL` 25 s, heartbeat 30 s). The patch stays installed for the page's life and returns at once while no context observer runs.
   - **Context observer:** Runs, with the socket interceptor, only for a script that names the string `'context'` outside comments (the designer's **Context** badge uses the same test). `MutationObserver` on `#messages-container` that counts the `.chat-user` and `.chat-assistant` elements and their text for DOM-based token estimation (at most every 2 seconds, during streaming too). Navigation-aware: after each client-side navigation it re-attaches when the chat container was replaced, looking again over the next 10 seconds for a chat that renders late, and sends zero-state when navigating away from chat. While a chat page has no container yet (`/` before its first message, which in a temporary chat changes no address), it watches `#chat-pane`'s children for it.
   - **Canvas FX engine:** Runs a script as an `OffscreenCanvas` in a Web Worker when the browser supports it and the script doesn't use `document`, on the main thread when not, and in a sandboxed frame when its first characters are `/* tdp:isolated */`. Sends 13 message types (init, resize, mousemove, click, mousedown, mouseup, touchstart, touchmove, touchend, context, theme, motion, layout); click/mousedown/mouseup listeners use the capture phase so they fire even when UI elements stop propagation. Mousemove and touchmove are rAF-coalesced for efficient cross-thread messaging. Includes iframe mouse-event bridge for the Launcher Tool and the designer shown inside Settings.
   - **Theme enforcement:** `Look` injects/updates CSS `<style>` blocks, and `refresh()` re-applies theme and re-initializes canvas. Open WebUI calls `window.applyTheme()` after every mode switch, which the bootloader defines (chaining any earlier one) to call `refresh()`. A `MutationObserver` on `<html>` puts the mode back when another script writes a different one there, and `popstate`, `storage` and `prefers-color-scheme` listeners ensure the theme survives SPA navigations.

3. **Server-Side Persistence & FOUC Prevention:**
   Themes are saved in `DATA_DIR/theme/`:
   - `open_theme_designer.css`: the generated CSS served at `{designer_url}/theme.css`
   - `open_theme_designer.json`: the full theme state served at `{designer_url}/state.json`
   - `open_theme_designer_sections.json`: the structured CSS sections (`vars` / `structural` / `gradient` / `custom`) that consumers assemble selectively (auth-page stripping, flash-free inline subset)
   - `open_theme_designer_library.json`: the preset library
   - `open_theme_designer_reset.json`: a note that the theme was reset, after a Factory Reset or **Use instance theme**. A browser's copy of the theme brings it back when these files are lost, but not when it is from before that reset
   - `auth_background` and `page_background`: the uploaded sign-in page and Other pages pictures, when there are any
   - `.save.lock`: held during a save so two workers never write at once
   - `.index.lock`: taken by the check, once per start, that removes `index.html` blocks left by 1.6.2 or earlier
   - `users/<user id>/`: one folder per personal theme or library, with the same file names and its own `page_background`

   A theme file with bytes that aren't UTF-8 is read with those bytes replaced by `U+FFFD`, and the server logs a warning once per file; the next save that changes the theme writes it back as UTF-8.

   A library file that isn't a JSON object (cut short, or edited by hand) is renamed to `open_theme_designer_library.json.corrupt-<date>-<time>` when the designer opens, including the one the Launcher loads out of sight to apply a chat theme, so the next gallery save can't overwrite it. The server logs a warning, the next designer page you see says which file it kept, and the gallery starts empty.

   A file that is there but can't be read, because a network drive is away or Open WebUI has no permission, never counts as missing. The designer answers 503 with a short page then and changes nothing, so it can't save its defaults or an empty gallery over the file. The server logs which file it was.

   Delivery is cached on file mtime plus the valves that affect post-processing, so the steady-state cost of serving either composed asset is a `stat()`.

   **FOUC prevention:** `/static/custom.css` carries a safe subset of the theme (palette variables + custom CSS, with structural and gradient rules deferred so the page doesn't flash through to the background before the canvas starts). Open WebUI already loads that file as a render-blocking stylesheet, so the subset applies before first paint. The bootloader then fetches the full CSS and applies the deferred rules. Canvas FX scripts are deliberately **not** inlined: they are the bulk of the state, and the composed asset is rebuilt and hashed on every request, so they arrive with the `/state.json` fetch a moment later. As a **Watchtower recovery** fallback the bootloader writes theme data through to `localStorage`, so a client can re-apply the last known theme before the server files are refetched.

4. **SSE Push Architecture:**
   When the designer saves a theme, the POST handler writes CSS + state to disk and calls `say_theme_saved()`, which pushes a lightweight version token (with ETags) to all connected SSE clients; each client then refetches `/theme.css` and `/state.json`, with ETag revalidation so unchanged files cost a cheap 304. A tag a compressing proxy weakened to `W/"..."` counts as the same tag, both for the 304 and for the page's own comparisons with the broadcast tags. A personal theme's save goes only to its owner's pages. SSE clients are stored on `app.state` to survive function hot-reloads. The `theme-disable` event type is broadcast when the admin toggles the function OFF. A Global Reset sends it with `"reason":"reset"` and a `spread`, and pages refetch what is left over that spread, a hidden page only once it is shown. In multi-worker deployments, `relay_message()` broadcasts to the `<REDIS_KEY_PREFIX>:theme_pro_sse` Redis pub/sub channel (for example `open-webui:theme_pro_sse`), ensuring all workers relay updates to their local SSE clients. A worker relays the frames that have reached it as one batch, in order, and before the batch's first `theme-update` it rebuilds its delivery caches and both composed-asset fragments off the event loop, once for the whole batch, so the first page loads after a peer's save don't rebuild a large theme inside the request and a burst of saves doesn't queue up one rebuild per frame. It publishes and subscribes over Open WebUI's own Redis connection (`app.state.redis`), so Sentinel and Cluster setups work wherever Open WebUI's do, and the subscriber pings Redis when idle and reconnects if Redis goes quiet for 90 seconds. Pub/sub keeps nothing for a subscriber that is away, so after a reconnect (not the first subscribe, and not a new exec's subscriber) the worker resyncs its own clients with `say_what_is_saved()`. It re-reads the valves, then sends a local `theme-update` with the current ETags, a `library-update` with the instance library's tag, and to each signed-in stream a `personal-theme-update` and a `library-update` with that user's ETags and library tag (no ETags while personal themes are off, as `/me` then serves nothing), all marked `"resync":true`. A page acts only when the tags differ from what it shows: one showing a personal theme answers the personal frame and ignores the instance one, with the same check its stream claim uses, and the rest refetch over that spread (`refetch_over()`), a hidden page only once it is shown. A designer reloads only when a tag differs from the one it holds, which it takes from the page load, from every update it hears and from every answer to its own saves; it asks again once its own saves have answered. Each designer's own stream (`/events?_badge`) opens with the same frames for the theme and gallery it shows, from `what_is_saved()`, sent only to an admin (or, with `scope=me`, to the signed-in owner) while the function is on, so a designer that reconnects after a drop reloads for a save it missed. An HTTP error such as a proxy's 502 closes an `EventSource` for good, so the designer retries a closed stream with the bootloader's backoff (3 s doubling to 60 s, with jitter). Code saves and the on/off toggle reach the other workers on a second channel, `<REDIS_KEY_PREFIX>:live-reload:function_<function id>` (for example `open-webui:live-reload:function_theme_designer_pro`), over Open WebUI's own Redis connection.

   **Valve convergence (multi-worker):** Open WebUI reloads a function's valves only on the worker that served the change, so peers hold stale valves until their own next event. The changing worker detects that *any* valve differs from its last snapshot and publishes an internal `valvesync` control message on the same Redis channel. Peers intercept it before it reaches a browser, re-read their valves via `Functions.get_function_valves_by_id`, re-prime their delivery caches, and nudge their local clients, re-registering routes if `designer_url` moved. The control message is framed as an SSE comment, so a peer on an older build that forwards raw channel traffic delivers a harmless keep-alive. The whole path is fail-safe: a peer that cannot read or validate the stored valves keeps what it has and converges on its own next event, exactly as before this mechanism existed.

5. **Structural Transparency (CSS):**
   The generated CSS makes UI containers transparent so Canvas FX and gradient backgrounds show through. Transparency is scoped to `.app`, `#theme-designer-container` (the designer page root), and `#auth-page`, with the broad rule wrapped in `:where()` for zero specificity. Portaled UI (dropdown menus, modals, submenus) lives outside `.app` on `document.body`, so the structural layer never makes it transparent and no override rules are needed. The **Surfaces** tab styles those layers on its own.

6. **Selective Auth Page Stripping:**
   The bootloader assembles auth-page CSS from the structured sections delivered inside `state.json` (under the `_cssSections` key), honoring each feature's **Shows on** choice (colors, custom CSS, canvas, gradient). For themes saved by older versions without sections, it falls back to slicing the flat CSS by `/*[OWUI_*]*/` marker comments. The see-through rules of each mode sit between `/*[OWUI_CLEAR_<backgrounds>_START]*/` and `_END` markers that name the backgrounds they serve (`CANVAS`, `GRADIENT` or `CANVAS_GRADIENT`). Where none of those backgrounds shows (its **Shows on** set to **App** on a sign-in page, or to **Sign-in only** elsewhere), the bootloader drops that block and Open WebUI's panels keep their fill; the Surfaces rules stay. With **Enable Canvas FX** off, `/theme.css` and `_cssSections` leave out the `CANVAS` blocks, so a mode whose only background was the canvas keeps its panels. A theme saved before these markers existed is served as before until it is saved again.

7. **Function Lifecycle Integration:**
   When the admin toggles the function OFF, Open WebUI dispatches `function.disable_started` synchronously, before the toggle is committed. Theme Designer Pro sets a flag both fragment producers read at compose time, so the very next request serves a `custom.css` without its block and a `loader.js` that knows the function is off (which keeps SSE alive for the disable broadcast), and broadcasts `theme-disable` to all connected clients. When toggled back ON, `function.enable_started` republishes and broadcasts the saved theme to all clients immediately.

8. **Hot Reload Behavior:**
   When the event function is re-saved in the admin panel, Open WebUI loads the new code, and loading it republishes both fragments and re-registers the routes, leaving the registry holding the *new* instance's producers. With Redis, the other workers load the new code too. Route registration inserts ASGI routes *before* the SPA catch-all to ensure they take priority.

---

## 🧱 Shared Static Assets (1.7.0)

Open WebUI ships two intentionally-empty files that it loads on **every** page as admin extension points:

| Path | How it loads | Why it matters |
|---|---|---|
| `/static/loader.js` | `<script defer>` | The only hook that runs before the SvelteKit bundle hydrates |
| `/static/custom.css` | `<link rel="stylesheet">` | Render-blocking, so it applies before first paint |

Neither can have a single owner: any plugin wanting to reach the page pre-paint needs one of them. Theme Designer Pro therefore uses a **shared registry**, designed with [@Classic298](https://github.com/Classic298), that every participating plugin can publish into:

- Each plugin registers a *fragment* on `app.state`; a route composes all registered fragments into the response **per request**.
- Load order is irrelevant. A plugin that loads later needs no cooperation from one that loaded earlier, and a re-exec'd plugin replaces its own entry.
- Any content **you** have hand-written into those two files is preserved and served first; only the block between a plugin's own markers is ever replaced.
- Composition order is `(order, key)`. Theme Designer Pro registers at `order=100` so its custom CSS keeps the last word in the cascade, matching the documented CSS output order.
- A fragment whose producer raises is skipped and logged: one broken plugin cannot blank a page-wide asset.
- Producers run synchronously on the request path, so everything Theme Designer Pro publishes is memoized; the steady-state cost is a `stat()`.

The registry block is kept **byte-identical** across participating plugins, and carries an implementation version so a newer copy evicts an older one and the fleet converges on one implementation rather than whichever plugin booted first.

**What this replaced.** Up to 1.6.2 this function read-modify-wrote the frontend's `index.html` under a cross-process `fcntl` lock to inject its bootloader and a `<style>` block. That is gone entirely, along with the class of bugs that came with writing to a file the application also owns (duplicate block accumulation, stale embedded CSS that no save could refresh, and the need for write access to the frontend build). It also means themes now track the latest save on every page load rather than only after the next `event()`.

**Scope.** The two assets reach the SPA: the chat UI and the auth pages. The designer page is its own document and does not load them; it manages its own styling directly.

---

## 🔌 API Routes

All routes are registered under the configurable `designer_url` base (default: `/api/v1/theme-designer`). "Signed in" means any signed-in account except a pending one.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `{designer_url}` | Admin | Serves the Theme Designer Pro HTML page (503 with a short page while the saved theme or gallery can't be read) |
| GET | `{designer_url}?scope=me` | Signed in | Serves the designer on the signed-in user's personal theme (403 while personal themes are off: a short page for a browser, JSON otherwise; 503 as above) |
| GET | `{designer_url}?apply=…` | As above | Opens the designer for a theme from a chat. A Launcher 2.0 token carries the theme's SHA-256: the designer waits for the chat's card to send the theme and applies it only if it has that hash, for the same user, within 30 days. An older token carries colors and applies them on load within five minutes. Anything else is ignored |
| POST | `{designer_url}` | Admin | Saves CSS + state + library, broadcasts SSE update |
| POST | `{designer_url}/consult` | Admin, or signed in with personal themes on | The AI Consultant: `{"description": "..."}` in, `{"hue", "chroma", "lightness", "gradient", "name", "model"}` out. One request every 3 seconds per user; 403 while **Enable AI Consultant** is off |
| POST | `{designer_url}/me` | Signed in | Saves the user's personal theme or library; `{"reset": true}` removes the theme and its uploaded pictures and keeps the library (403 while personal themes are off) |
| GET | `{designer_url}/theme.css` | Public | Serves generated theme CSS (empty if inactive or missing) |
| GET | `{designer_url}/state.json` | Public | Serves saved theme state JSON (`{}` if inactive or missing) |
| GET | `{designer_url}/me/theme.css` | Signed in | The user's personal theme CSS (empty when they have none, or personal themes are off; 401 when the request carries no valid sign-in) |
| GET | `{designer_url}/me/state.json` | Signed in | The user's personal theme state (`{}` when they have none, or personal themes are off; 401 when the request carries no valid sign-in) |
| GET | `{designer_url}/me/library.json` | Signed in | The user's own preset library (`{}` when personal themes are off) |
| GET | `{designer_url}/events` | Public | SSE endpoint for real-time push updates; a signed-in page also hears about its own personal theme |
| POST | `{designer_url}/events/bind` | Signed in | Ties one open `/events` stream to the signed-in user, by the stream id its first message names, so their personal saves and Chat Background Image changes reach it |
| GET | `{designer_url}/library.json` | Admin | Serves the preset library (themes, canvas, CSS, gradients) |
| GET | `{designer_url}/auth-background` | Public | The sign-in page picture (404 when there is none) |
| POST, DELETE | `{designer_url}/auth-background` | Admin | Uploads (PNG, JPEG, GIF or WebP, up to 5 MB) or removes the sign-in page picture |
| GET | `{designer_url}/page-background` | Signed in | The instance theme's Other pages picture (404 when there is none) |
| POST, DELETE | `{designer_url}/page-background` | Admin | Uploads (PNG, JPEG, GIF or WebP, up to 5 MB) or removes the instance theme's Other pages picture |
| GET, POST, DELETE | `{designer_url}/me/page-background` | Signed in | The user's own Other pages picture, read, uploaded or removed (403 while personal themes are off) |

Saves (`POST {designer_url}`, `/me` and `/consult`) need `Content-Type: application/json`, or they answer 415. A save over 64 MB, or an AI Consultant request over 64 KB, answers 413. A save that sends a `library` that isn't a string holding a JSON object answers 400, and so does a save with `css` whose `state` isn't one. A save with an empty `css` saves only its `library` and ignores its `state`, and an empty `state` or `library` is ignored. When the model's answer has no theme in it, whatever shape the answer takes, `/consult` answers 502. A save can send `base`, the tag of the `library` it started from, or the two tags of the theme and its state. If something else has been saved since, it answers 409 and changes nothing. The designer sends it, and a save without `base` isn't checked.

Every route that changes something (the saves, `/consult`, `/events/bind`, and a POST or DELETE of a picture) answers 403 "Changes must come from Open WebUI's own pages" when a web page on another origin sent it. The browser sends the `token` cookie from sibling sites on the same domain too, and from any site under `WEBUI_AUTH_COOKIE_SAME_SITE=none`, while Open WebUI's default `CORS_ALLOW_ORIGIN='*'` passes their preflight. Over https and on localhost the browser's `Sec-Fetch-Site` decides, and anything but `same-origin` is refused. Over plain HTTP browsers send no `Sec-Fetch-Site`, so the check compares the hostname in the page's `Origin` with the hostname in the `Host` header the proxy forwards (port and case aside), or with the one in `WEBUI_URL` when it is set. A proxy must therefore forward the original host (`proxy_set_header Host $host`, the port may differ), or `WEBUI_URL` must be set to the address people open. `X-Forwarded-Host` is not used, and `Origin: null` (a sandboxed frame) is refused. A request with neither header, from `curl` or a script with a Bearer token, is unaffected.

Personal themes are stored per account in `DATA_DIR/theme/users/<user id>/`, with the same file names as the instance theme. When an account is deleted while the function is on, its folder is removed.

> **While the function is off:** the designer page, the saves (including `/me`), `/consult`, `library.json`, `auth-background`, `page-background` and `me/page-background` answer 503 "Theme Designer Pro is currently disabled". `theme.css` answers an empty 200, `state.json` answers `{}`, and the `/me` read routes answer empty. `/events` and `/events/bind` keep working, so open pages hear the theme come back.

> **After a Designer URL change:** the old base keeps its read-only routes (`theme.css`, `state.json`, `events`, `events/bind`, `me/theme.css`, `me/state.json` and reading `auth-background`) until Open WebUI restarts, so pages opened before the change keep working. Uploaded pictures are always served at the current base: the state each page and the designer receive points them there, whatever base they were uploaded under.

> **Graceful degradation:** Missing CSS or state files return an empty `200` (`""` or `{}`), never a 500. Corrupted JSON is served as-is, and the client handles parse errors.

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
    case 'touchend':   // { touches: [{x, y}, ...] }
    case 'context':    // { messages, chars, estimatedTokens } or { exactTokens, promptTokens, completionTokens, source }
    case 'theme':      // { mode, dark, hue, chroma, colors, rgb, ramp } (optional to handle)
    case 'motion':     // { reducedMotion }
    case 'layout':     // { column }
  }
};

// Use requestAnimationFrame for the render loop
// NO DOM access (no document, window, alert, localStorage)
```

> **Note:** The `init` message includes an `env` object with `{ authToken, baseUrl, locale, timezone }`. `authToken` is **the token of whichever user is viewing the page**, not the admin's, and is an empty string unless the `enable_canvas_api_access` valve is enabled. A script that receives it can call the Open WebUI API with that user's permissions, so treat any script you did not write as untrusted before turning the valve on.
>
> On Open WebUI 0.14.2 and later, `authToken` is always empty: the browser keeps the sign-in in a cookie that scripts can't read. A Worker or main-thread script calls the API with `fetch(env.baseUrl + path, { credentials: 'include' })`, and adds an `Authorization` header only when `authToken` isn't empty, so the same script works on older releases too. The browser sends the cookie whether or not the valve is on, so only an isolated script is kept from the API.

> **Theme palette:** `init` carries `theme`, the active mode's palette, and a `theme` message brings a new one whenever it changes while the script runs (a mode switch that keeps the same script, a theme update, or a palette edit in the designer). `colors` holds `background`, `surface`, `text`, `muted`, `accent`, `accent2` and `accent3` as `'#rrggbb'`, `rgb` holds the same as `[r, g, b]` from 0 to 1, `ramp` is Open WebUI's base scale (`'0'` to `'1000'`, as the page resolves `--color-base-*`), and `dark` is false on Light and Her. A script that follows it should keep its own colors as defaults, offer a `followTheme` setting, recolor without restarting, and avoid additive blending when `dark` is false. The **📖 Docs** page's **Theme-Aware Animations** section has the full pattern.

> **Taps and clicks:** answer a click or tap with `mousedown` alone, not `click`. A tap also sends a synthetic `mousedown`, and the browser can send its own, so a script that answers both acts twice.

> **No heartbeat:** a script never needs to post anything back to the page. The engine ignores a heartbeat, and the presets repository's validator fails a script that sends one.

> **Context:** `context` arrives in two shapes. `{ messages, chars, estimatedTokens }` is the engine's estimate from the page, sent after `init`, on a chat switch, and at most every 2 seconds while the chat changes. `{ exactTokens, promptTokens, completionTokens, source }` carries exact counts from the server after a reply.

> **Calm Chat Column:** while that valve is off (the default), the engine rewrites a script's `const CENTER_CALM = <number>` line to 0 before running it.

### Dual Execution Modes

| Mode | Condition | Canvas Type |
|---|---|---|
| **Worker** | Browser supports `OffscreenCanvas` + script doesn't reference `document` (comments don't count) | `OffscreenCanvas` transferred via `postMessage` |
| **Fallback** | No `OffscreenCanvas` support, the script references `document`, or the script throws in the Worker | Standard `<canvas>` DOM element; synthetic `self` object with `onmessage` and `addEventListener('message', …)` |
| **Isolated** | The script's first characters are `/* tdp:isolated */` | A sandboxed frame with no origin and a policy that allows no requests, which makes its own `OffscreenCanvas` and Worker. `env.authToken` is always empty. It needs `OffscreenCanvas`, and without it the script doesn't run |

The fallback is automatic: Worker errors are caught, the Worker is terminated, and the script is re-run on the main thread. An isolated script never moves to the main thread; a Worker error stops it instead. One that fails within five seconds of its start isn't started again until the page's mode has another script, or the page is loaded again.

---

## ❓ Troubleshooting & FAQ

- **My theme disappears after a container recreate.**
  - _Reason:_ Fragments live in process memory, so a fresh container serves the stock (empty) `loader.js` and `custom.css` until the function publishes again. Open WebUI dispatches `system.startup.completed` during boot, which republishes automatically; if you catch a page load inside that window, reload it.

- **Valve changes aren't taking effect.**
  - _Reason:_ Valves apply when you save them, but open pages pick up most of them on their next load, and an open designer reads them when it loads. Reload the page. Only **Enable Canvas FX** reaches open pages at once. With several workers and no Redis, the other workers catch up on their own next event.

- **The designer page returns a 404.**
  - _Fix:_ The event function registers its routes when it loads on a worker: at startup, when you turn it on, and when you save it. A 404 means it hasn't loaded on this worker since the last restart, for example because it was off at startup. Turn it on, or send a chat message to trigger `event()`.
  - _Also check:_ Ensure the `designer_url` valve matches the URL you're navigating to.

- **The designer says "The saved theme or the gallery can't be read right now."**
  - _Reason:_ A file in `DATA_DIR/theme/` is there, but Open WebUI couldn't read it. Nothing was changed.
  - _Fix:_ Reload in a moment. If it stays, Open WebUI's log names the file and the reason. Check that its drive is connected and that Open WebUI may read it.

- **My theme doesn't apply to other users.**
  - _Fix:_ If other pages update only after a reload, check your reverse proxy: see in-app Docs → Section 21. Also ensure the admin has published the theme from the designer (not left it in Draft mode). The bootloader serves the theme to all users on page load from `{designer_url}/theme.css`. If the theme files are missing from `DATA_DIR/theme/`, the bootloader has nothing to serve. Verify the endpoint works by navigating directly to `{designer_url}/theme.css` in your browser: it should return CSS content. A user with a personal theme sees theirs instead of the instance theme.

- **Canvas FX animations are lagging.**
  - _Fix:_ Heavy animations can drain resources. Ensure your browser supports `OffscreenCanvas` (indicated by the green "Background Worker" badge in the UI). If it says "Main Thread (Fallback)" or "Main Thread (DOM Access)", keep animations simple. "Isolated Frame" marks a script that starts with `/* tdp:isolated */` and runs in a sandboxed frame; "Won't Run (No OffscreenCanvas)" means that browser can't run it. The badge is a prediction, so a script that only fails at run time moves to the main thread without the badge changing; an isolated script that fails stops instead.

- **Leftover blocks in `index.html` after upgrading from 1.6.2 or earlier.**
  - _Reason:_ Older versions wrote directly into `index.html`, and that file survives an upgrade. Since 1.7.0 the function removes those blocks automatically, on its first event after each start, and logs that it did. Nothing else writes to `index.html`.

- **A theme I deleted keeps being served.**
  - _Reason:_ Deleting the function without disabling it first leaves its whole theme in memory: Open WebUI dispatches `function.deleted` after the row is gone, and only to active functions, so the plugin never receives it. Disable, then delete, to strip the theme; its bootloader then stays in `/static/loader.js`, inactive. Either way what is left serves until a container restart clears it, unless another installed plugin that shares the registry handles the deletion: it removes the fragments on the worker that handles it and turns them off on the others.

- **Theme works but not on the auth/login page.**
  - _Check:_ Ensure **Shows on** is **App + sign-in** or **Sign-in only** for each feature you want on auth pages (Colors, CSS, Canvas, Gradient). A new theme's animation starts on **App**. Also verify the `enable_auth_page_theming` valve is `true`.

- **Theme reverts after disabling the function.**
  - _Reason:_ Toggling the function OFF triggers the `function.disable_started` lifecycle event, which broadcasts a `theme-disable` SSE event to strip the theme from all clients and withdraws the CSS fragment from `custom.css`. When re-enabled, the `function.enable_started` event republishes everything automatically.

- **SSE connection keeps reconnecting.**
  - _Reason:_ SSE connections are long-lived. The server sends a keep-alive comment every 15 seconds, so an idle timeout longer than 15 seconds keeps the stream open. A proxy or CDN that limits a connection's total lifetime still ends it, and the page reconnects 3 seconds later. Raise that limit on the `/events` endpoint. Each worker also holds at most 8,192 streams; past that, a page waits 60 seconds before it retries, and fetches anything it missed each time.

- **Multi-worker deployment: themes only update on some users.**
  - _Fix:_ Set `REDIS_URL` in your environment (which Open WebUI already uses for WebSocket relay). Theme Designer Pro automatically uses Redis pub/sub to broadcast SSE events across all workers, through Sentinel when `REDIS_SENTINEL_HOSTS` is set. No additional configuration needed. Without Redis, other workers' pages update on their next load.

- **The log says `REDIS_URL must start with redis://, rediss:// or unix://`.**
  - _Reason:_ The value isn't a Redis URL, most often because it's wrapped in quotes. In a Docker Compose `environment:` list, quotes become part of the value, so `- REDIS_URL="redis://redis:6379/0"` passes `"redis://redis:6379/0"`, quotes included. Open WebUI itself quietly runs without Redis on that value, and a quoted `WEBSOCKET_MANAGER="redis"` turns off its Redis WebSocket relay the same way.
  - _Fix:_ Remove the quotes (`- REDIS_URL=redis://redis:6379/0`), or use the mapping form (`REDIS_URL: "redis://redis:6379/0"`), where quotes are YAML's and get removed. Theme Designer Pro logs the warning once and keeps live push within each worker until the value is fixed.

- **The Themes tab doesn't show in Settings.**
  - _Check:_ The tab is in the **Admin** section, so only admins see it, and the **Show In Admin Settings** valve must be on. It also hides while the Settings search box holds words that don't match it, such as "web".

- **Users don't get a Themes tab of their own.**
  - _Check:_ Turn on **Allow Personal Themes**. Each user's tab appears in the *Personal* section of Settings, after **Interface**, after they reload the page.

- **A user sees the instance theme, not the one they designed.**
  - _Check:_ A personal theme is saved on the user's first change in their own **Themes** tab, so merely opening it leaves them on the instance theme. If they clicked **Use instance theme**, their personal theme was removed; their saved themes are still in their gallery. Turning **Allow Personal Themes** off puts everyone back on the instance theme, without deleting anyone's personal theme.

---

## 🗑️ Uninstallation & Complete Removal

Disabling the function withdraws its theme immediately, but your saved themes, preset library, uploaded pictures and personal themes stay on the server. Follow these steps for complete removal:

**Step 1: Factory Reset (Purge All Data)**

The easiest way to wipe all saved data is to open Theme Designer Pro, click the **📖 Docs** button in the header, and click the red **Factory Reset (Wipe All Data)** button under the Danger Zone section (Section 28). This permanently deletes the instance theme, snapshots, presets, and uploaded pictures on the server, and this browser's copies of them. Each user's personal theme and pictures stay until Step 2.

**Step 2: Remove Server Files**

Delete the whole theme data folder from your container. It holds the instance theme and library, the uploaded pictures, the lock files, and `users/` with every personal theme:

```bash
docker exec <container_name> rm -rf /app/backend/data/theme
```

**Step 3: Disable the Function (before deleting it)**

Toggle the function **OFF** in the Admin Panel first. That strips the theme from every page and withdraws its CSS fragment immediately. Deleting it while still enabled leaves the whole theme serving until the process restarts, because Open WebUI dispatches `function.deleted` after the row is gone and only to active functions, so the plugin never receives its own deletion. Turned off first, its bootloader fragment stays in `/static/loader.js`, inactive. Either way what is left stays until the next restart, unless another installed plugin that shares the registry handles the deletion: it removes the fragments on the worker that handles it and turns them off on the others.

**Step 4: Remove the Function**

Delete the function from the Admin Panel under **Functions**. Nothing is left on disk in the frontend build: 1.7.0 and later never write there.

> Upgrading from 1.6.2 or earlier? Those versions did patch `index.html`. Since 1.7.0 the function cleans that up automatically, on its first event after each start; to check by hand, look for `<!-- OWUI Theme Pro Bootloader -->` in `/app/build/index.html`. It should be gone.

---

## 📝 What's New in 1.29.3

- **The designer no longer reloads for nothing when you change something right after it opens.** On a slow connection or a busy server it could take the save it makes while opening for another designer's, and reload a second or two after your change was saved. The change was kept, but Undo and the notice on the screen, such as "Published!", were gone.
- **The designer no longer reloads for nothing after Redis was away.** On an instance with several workers, a worker that gets Redis back tells its open pages what is saved now. When someone saved in that moment, their designer could hear of the version before it, take it for another designer's, and reload. A save made meanwhile now counts as the newer one.

## 📝 What's New in 1.29.2

- **Use instance theme deletes your uploaded pictures too.** In a personal **Themes** tab, the button removed your theme and left its pictures for Workspace, Notes and the other pages on the server, though nothing showed them any more. They now go with the theme, and the question before it says so. Your saved themes stay in your gallery, and the instance's pictures stay as they are. If the button left some behind earlier, using it again, or a Factory Reset in that tab, deletes those as well.

## 📝 What's New in 1.29.1

- **Factory Reset deletes uploaded pictures too.** The pictures for the sign-in page and the other pages stayed on the server, though nothing showed them any more. A Factory Reset now deletes them with the theme. In a personal **Themes** tab it deletes your own and leaves the instance's. The question before it says so, since the backup it offers doesn't include pictures. If an earlier Factory Reset left some behind, the next one deletes those as well.
- **The designer no longer reloads for nothing just after it opens.** On a busy server it could take its own first save for another designer's and reload about two seconds later. A theme update confirmed in those seconds wasn't installed, and a notice said that the gallery had changed.

## 📝 What's New in 1.29.0

The function has been rewritten from scratch, and many old bugs are fixed on the way. Your themes, gallery and settings stay as they are, and no published theme looks different. Paste the new file over the old one, as with any update. There is nothing to change by hand.

- **You can see what it does before you install it.** The file now starts with a guide: every address it answers and who may use it, every file it writes, everything it keeps in the browser, and every other site it asks. A test compares the guide with the code and fails when they don't agree.

Where animations run:

- **A new theme's animation runs in the app only,** not on the sign-in page, until you choose otherwise under **Shows on** in the Canvas FX tab. Themes you saved before keep their choice.
- **An imported theme starts the same way, and a notice says so.** That goes for a theme from a file, the clipboard, a link or an address, your own exports included. Themes published in this repository come in as they are, and so does a gallery backup from disk.
- **A theme update leaves your choice alone.** If the update brings a theme's first animation, it comes in as from an import.
- **Questions about a script now say when it would also run on the sign-in page,** before you apply a theme and before you update one.

Nothing gets lost:

- **A change made right before you leave is saved.** A slider, or text typed in an editor, needed up to half a second to be saved, and closing the tab or Settings in that time dropped it. If something still can't reach the server, the browser asks before you leave.
- **Text you just typed stays** when you go on to another control or another mode. A repaint could replace it with the text from before.
- **A Factory Reset stays.** Another open designer, or a browser that still had a copy, could bring the old theme and gallery back. The same goes for **Use instance theme**.
- **Opening your personal designer no longer gives you a theme of your own.** With **Enable Auth Page Theming** off it did, and you stopped following the instance's theme without having changed anything.
- **A worker keeps its settings when the database doesn't answer for a moment.** It went back to the defaults until its next event.

In the designer:

- **Ctrl+Z and Ctrl+Y work right after you used a slider, a switch or a color field,** and one press takes back one change. Undo starts greyed out, where the first two presses used to do nothing. A double-click that resets Hue, Chroma or Lightness can be undone too.
- **The designer in the Admin Panel stays open.** On Open WebUI up to 0.13.5 it could close by itself when you opened it while a page was still loading.
- **The Tab key gets into the designer in Settings,** and a search in Settings no longer closes it.
- **Messages show in front of the Docs and of dialogs,** and long ones are no longer cut off.
- **An import names the files it left out** and why. A file that was too large was called "Already in library", and a broken one beside a good one wasn't mentioned.
- **The contrast report rates the colors people really get.** With the palette on it counted Manual Overrides of the palette's own steps, which have no effect then. It now tells you so.
- **Random gives a mesh gradient a nearly black base,** as it was meant to. Two out of three were clearly colored.
- **When a proxy answers the AI Consultant with a page of its own, your colors stay.** It took hue, chroma and lightness out of every mode you had chosen.
- **Enable Canvas API Access now begins with "Off is no lock"** and says what a script can still reach. Nothing about the setting itself changed.

On every page:

- **A theme's custom CSS goes when the theme does.** Open pages kept the rules of the theme they were loaded with until their next reload.
- **An animation that fails right after its start rests** until its mode gets another one, or the page is loaded again. It was started again with every repaint.
- **A proxy's sign-in or error page is no longer taken for the theme.**

Smaller fixes: the animation, snippet or gradient in use keeps its mark when you delete another one. A gradient that differs only in its settings is imported. A gallery stays empty once you deleted its last animation. Palette steps from a theme file stay when you move a palette slider. A background picture without a strength shows fully in the designer, as it does on pages. The numbers on light palette steps are dark. A theme without a name is called "Unnamed" and no longer "undefined".

If you need to go back, paste 1.28.9 over it. Your themes and gallery stay.

## 📝 What's New in 1.28.9

This release fixes two bugs that could do real damage, so please update even if you haven't run into them.

- **A saved file that can't be read for a moment is no longer replaced.** If Open WebUI couldn't read the saved theme just as an admin opened the designer, for example because a network drive was away for a second, the designer opened on its default theme and saved that over everyone's. If it couldn't read the gallery, all your gallery themes and presets were replaced by an almost empty gallery, right then or with your next change to it. Opening the page was enough, without a click. The same could happen to a personal theme and its gallery. Now the designer doesn't open at such a moment. A short page says that the saved theme or the gallery can't be read right now, and your files stay as they are. Reload it a moment later. If the page stays, Open WebUI's log names the file.
- **Changing Designer URL no longer takes Open WebUI's own pages away.** With **Designer URL** set to `/` and then to something else, all of Open WebUI's pages were gone until a restart. From Open WebUI 0.14.0 on, most of its API went with them, so you couldn't even change the setting back. An address Open WebUI uses itself, such as `/api/v1/models`, stopped working as soon as you saved the setting. Now a change only moves the designer. At an address Open WebUI uses itself, Open WebUI goes on answering instead of the designer, so pick another one.

The update can't bring back a theme or gallery that was replaced earlier. If you have a backup of `DATA_DIR/theme/`, you can restore it from there.

## 📝 What's New in 1.28.8

- **A theme you apply from the chat is now in your gallery.** If your gallery already had themes, it was usually left out, and your theme was linked to another gallery theme, whose updates it then got. This has happened since 1.17.0. If you applied a theme from the chat before, open that chat in a new tab and click **Apply theme** once more, which puts both right. After 30 days that button no longer works, so ask for the theme again then. **Undo** still brings back the theme you had, and the new one stays in your gallery.
- **A gallery dialog stays with the theme you opened it on.** If an install or import finished while Apply Library Theme, Edit Theme, Overwrite or Delete was open, the button could change or delete the theme next to it. An imported theme could end up linked to the wrong gallery theme in the same way. Now each acts on its own theme, and if that theme is gone, nothing changes and the page says so.
- **Opening the designer no longer undoes what someone else just saved.** The designer saves its theme and gallery once as it opens. If its fonts loaded slowly, that could put back the theme and gallery from a few seconds before. Now the newer ones stay, and the designer reloads to show them.
- **A dialog you leave open no longer brings back an older theme.** The designer waits for you to close it before it shows a theme someone else saved. Until then, a switch between light and dark or a click in the dialog could put your older theme over theirs. Now theirs stays. **Save as New Theme** still saves yours, at the end of the gallery. Delete, Apply Library Theme, imports and the resets change nothing then and say so. Try again once the page has reloaded.
- **A theme you apply while someone else changes the gallery is no longer linked to the wrong gallery theme**, whose updates it then got. It has no link now, until you apply it again from the gallery.
- **An install, import or update that is cut off now says so**, when the page reloads to show someone else's change before the download is done.
- **Smaller fixes:** Delete All Themes no longer leaves old links behind, Diff in the list of updates compares with the right theme, and a theme installed while files are being imported is no longer lost.

## 📝 What's New in 1.28.7

- **Your gallery changes no longer undo someone else's.** With a dialog open or a download running, the designer waited to reload for a gallery change made in another tab, then saved its older gallery over it. That went for deleting, editing, saving, overwriting, importing, installing from Community Themes and a reset with a backup. Even opening the designer at that moment could do it, which 1.28.8 fixes completely. Now the other change stays and yours is left out. The reloaded page says so, and you can make your change again there.
- **Update All sticks to the list you started it from.** With **Check for Updates** pressed again while it ran, it could update a theme you hadn't picked, or skip some of those you had.
- **A theme that was just updated isn't offered again** in a list of updates made while its update was still running.

## 📝 What's New in 1.28.6

- **The sidebar is solid again on Open WebUI 0.13.4.** Since 1.23.0, a theme from the designer left the open sidebar and the page behind it without a color there. On a phone the chat showed through the sidebar, and on a wider screen the sidebar lost its own shade. Both have the theme's colors again. On Open WebUI 0.13.5 and later nothing changes.
- **On 0.13.4, open the designer once after updating.** That writes the saved theme again with the fix, with nothing to change first. If the designer opens in Draft, click **Publish**. A personal theme gets the fix when its owner opens their own **Themes** tab.
- **Update All leaves out the updates you ignored.** After **Ignore** on an update in the list, **Update All** installed it all the same.

## 📝 What's New in 1.28.5

- **A theme update asks before it switches on parts you left out.** Apply Library Theme lets you take only some parts of a theme, its palette without its Canvas FX script and custom CSS, for example. Until now, the next update of that theme replaced the whole mode, so those parts went live without a question. The update now lists them, with the modes they're in, and asks whether to use the theme's version. **Keep as they are** leaves them alone and installs the rest. It asks on every way to install an update, Update All included, and also about parts you changed yourself since you applied the theme, which an update used to overwrite. A theme you applied whole updates as before.
- **An update always goes to its own theme.** The designer remembered a theme by its place in the gallery. When a theme was installed above it while the check for updates was on its way or its results were open, the update replaced the theme that had taken that place. It now finds the theme itself.
- **An update no longer undoes a gallery change from another tab.** With a question open, the designer waited to reload for a change made in another tab, then saved its older gallery over it. The update is now left out, the page reloads with the other tab's change, and says so.
- **Questions come one at a time.** Clicking **Update** on two themes in quick succession could bring up two questions at once. Only the second was on screen, and its button answered the first. Each is now asked and answered on its own, and the second click of a double click no longer answers the next one.
- **Sync leaves off what you left out of a gallery theme.** With the same gallery theme in two modes, **Sync** copied the theme's own version of every part, whatever the current mode had. A Canvas FX script or custom CSS you had left out went live in the other mode, and an accent or palette variable you had changed since wasn't copied, though the dialog said In Sync. Now only the parts that are still as the theme made them come from the theme. A part you left out or changed comes from the current mode, and the dialog marks what will change. A changed accent takes the whole palette with it, so untick **OKLCH Palette** to keep the other mode's colors.

## 📝 What's New in 1.28.4

Security fixes, please update.

## 📝 What's New in 1.28.3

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

## 📝 What's New in 1.28.2

- **A Canvas FX animation no longer runs twice on the Themes page.** The designer in Settings' Themes tab and on the Admin Panel's Themes page is see-through, and it started its own copy of the theme's animation over the one the page behind it was already running. A Koi Pond set to 3 koi showed 6. The designer now leaves the animation to the page behind it. It still draws one of its own while you edit a script the page isn't running, such as a draft, and stops again once the page runs the same script.
- **The Library shows the Notes picture.** Open WebUI 0.14.2 moved Notes into a new Library page, which the Backgrounds tab didn't know, so it showed no picture. The Library now shows the picture set for Notes, and that row is called **Library (Notes)**. A picture you set before keeps working, and a single note still shows it.
- **Tasks gets a picture of its own.** The Backgrounds tab has a new **Tasks** row for Open WebUI's Tasks page, its Assigned and Created tabs, and a single task.

## 📝 What's New in 1.28.1

- **Themes reach every page again on Open WebUI 0.14.2 and later.** Open WebUI now keeps its sign-in in a cookie that page scripts can't read, instead of in the browser's storage. The function looked for it there, didn't find it, and treated every page as signed out, so a personal theme showed only in the designer. It now asks Open WebUI who's signed in, so a personal theme applies on every page, follows a sign-in without a reload, and live saves reach open tabs. Older Open WebUI releases work as before.
- **Canvas FX API access, explained for 0.14.2.** On Open WebUI 0.14.2 and later, scripts can't read the sign-in at all, so `env.authToken` is always empty, even with **Enable Canvas API Access** on. A script that calls the API sends `fetch(url, { credentials: 'include' })` and gets the viewer's sign-in cookie from the browser. The valve can't block that for a script that runs on the page. Only an isolated script is cut off. The valve, the README and the designer's Docs now say so. Living Water already works this way.

## 📝 What's New in 1.28.0

- **Open pages follow a slider while it moves.** A slider saves only once it stops, so Settings around the designer and other open tabs showed the change late. The Core Palette, Gradient and Surfaces sliders, and the Surfaces switch, now repaint those pages as they move, ahead of the save. A save that lands after the slider has moved on no longer snaps them back, and a save that fails puts them back on the saved theme. A theme saved by an older version picks up the Gradient and Surfaces part on its next save.
- **A page's picture is fetched once.** A picture uploaded for a page on the Backgrounds tab was downloaded again each time you came back to that page. It's now kept while the theme uses it.
- **Nothing of the chat shows through Settings.** With a gradient on, the buttons under a chat's last answer could show through Open WebUI's full-screen Settings page. The chat behind Settings is now hidden completely.
- **The designer fills Settings.** In Settings' Themes tabs the designer was held to a narrow column. It now takes the full width beside Settings' own tab list.
- **The community gallery isn't boxed in.** Community themes sat in a short scroll box inside the page. The gallery now shows at full height and scrolls with the page.
- **Saving the function's code reaches every worker.** On a setup with Redis and several workers, saving new code in the function editor now reloads it on every worker, as a valve change already did. A worker no longer reloads on its own message, and stored valves that no longer fit the function's settings fall back to the defaults instead of stopping the reload.

## 📝 What's New in 1.27.0

- **A picture for each page.** The Backgrounds tab had one **Other pages** picture for every page without a chat. It now has a row per page: **Workspace**, **Notes**, **Calendar**, **Channels**, **Settings**, **Automations** and **Playground** each take their own upload, the Chat Background Image, or nothing, with their own strength slider. A theme saved with the one Other pages picture carries it over to each page it showed on, and an uploaded picture is deleted only once no page uses it.
- **Themes reach Open WebUI's new Settings page.** On Open WebUI's dev branch, Settings is a full-screen page. Canvas FX and gradients now show behind it instead of the chat page, its tab list keeps the sidebar's backdrop, and the designer in its Themes tabs has square corners.
- **The sliders are smooth again.** The Core Palette's Hue, Chroma and Lightness sliders, and the Gradient and Surfaces sliders, lagged behind the pointer. On every tick the loader re-ran a cleanup of the retired hue-rotate rules that backtracked through every selector in the theme, about 10ms on a full theme, and it grew slower with each release as the CSS grew. It now scans the CSS once, with the same result, and the Canvas FX gallery no longer re-reads every script on each tick.
- **Turning the function off and on works on Open WebUI's dev branch.** Open WebUI renamed `function.disable_started` and `function.enable_started` to `function.disabling` and `function.enabling`, so the function missed both and kept its theme on screen after being turned off. It now listens for both names.

## 📝 What's New in 1.26.0

- **Surfaces starts from a look.** The tab opened on nine rows of greyed-out sliders, some showing values like 5% and 8px that did nothing while it was off. It now opens on four looks with a preview of each: **Solid** (Open WebUI's own look, the switch off), **Frosted**, **Glass** and **Clear**. One click sets every layer and turns the switch on, and menus and dialogs stay the most solid in each so their text reads. The sliders appear under **Fine-tune each layer** once a look is on, and moving one shows **Custom**. A look is one Undo step and saves nothing new, so themes and theme files are unchanged.
- **Preview a Community Theme before installing it.** Each Community Themes card has a **Preview on the gallery site** link that opens that theme's live preview on the [preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/) in a new tab, Canvas FX and gradient included, so you can see it before you install it.
- **Pictures, Surfaces and theme-following animations work on Open WebUI 0.13.4 again.** Since 1.23.0 their colors read Open WebUI's `--color-base-*` scale, which only exists from 0.13.5, so on 0.13.4 the browser dropped them: the Other pages, Chat Background Image and sign-in pictures didn't show, the Surfaces fills didn't apply, and Canvas FX scripts that follow the theme drew in grey. Each now falls back to the grey scale where the base scale is missing, as Open WebUI itself does.
- **Rough edges smoothed.** Canvas FX and CSS gallery cards show what they hold, such as "WebGL · Worker · Follows theme · 214 lines" or "12 rules · 40 lines", instead of an empty bar. Every tab's title sits at the same height and the same distance from what follows, the Custom CSS and Canvas FX editors included. On a phone, **Shows on** takes a row of its own instead of breaking or running off the edge. The empty Theme Gallery points to the **+** button and the Community Themes below it, not to a Snapshot button that doesn't exist. Selective Sync leaves out OLED where Open WebUI has retired it and keeps its buttons apart from the list scrolling above them. The AI Consultant's switch reads **Change only Dark** (or the mode you're editing), and the Save dialog's **Target Open WebUI Version** suggests the version your instance runs.
- **The designer's notices stay clear of its buttons.** A notice such as "Theme applied!" was centered on the footer, where a wide row of buttons on the left, as in Settings, ran under it, Undo and Redo included. It now sits in the free space between Undo and Redo and the Live/Draft switch, and floats just above the footer when that space is too narrow.

## 📝 What's New in 1.25.1

- **No more OLED tab on Open WebUI 0.13.5 and later.** Open WebUI 0.13.5 retired OLED Dark: it turns a saved OLED choice into Dark with the user's own Theme Colors set to black and white, and a user's own Theme Colors hide the palette from them. Clicking the designer's OLED tab in Live mode saved that choice, so on the next page load the admin lost the instance theme's Dark palette. From 0.13.5 the tab is hidden and the designer never switches anyone to OLED; on older versions nothing changes. A theme's OLED settings are kept for older instances and theme files.

## 📝 What's New in 1.25.0

- **Lightness keeps text readable all the way up.** It used to slide the whole palette, so above about 55% Dark's body text fell below 4.5:1 contrast and at 100% every step was the same off-white. Up to the 20% default it still slides the palette, so themes at or below it look the same. Above it, the lightest step stays put and the rest close in on it: Dark's background reaches 45% at most, with body text at about 7:1, and Light's darkest text stays at about 12:1 on white. Themes saved above 20% get the same background lift with better separation between text steps.
- **One Shows on choice per part.** The Core Palette, Custom CSS, Canvas FX and Gradient each had **Show on Auth Pages** and **Only on Auth Pages** switches, the second only working with the first. Each now has **Shows on: App, App + sign-in or Sign-in only**. The same two settings are saved, so nothing needs migrating.
- **Animate keeps the whole gradient on screen.** It drew the gradient three times the page's size and slid it around, so only about a third of the stops showed at once, and an animated mesh showed mostly its left-hand points. Now a linear or conic gradient's direction swings 20° each way, a radial's center drifts, and each mesh point drifts near where you placed it. Browsers without CSS `@property` show the gradient still. The gallery site's previews animate the same way.
- **The System button says what it edits.** System follows your device, so it edits Dark or Light, which the highlighted mode beside it shows. Its tooltip and screen reader label now say which in words.
- On narrow screens, a section's switches and its **Shows on** pills wrap under its title instead of running off the edge.

## 📝 What's New in 1.24.0

**Strength replaces Color Intensity on the Gradient tab.** Color Intensity pulled every color toward a flat middle gray, so lowering it dulled the gradient and 0% left solid `#808080` in every theme. **Strength** sets how strongly the gradient shows instead: below 100% each color fades toward what lies behind it, the page's own background (`--color-base-900` in Dark and OLED Dark, `--color-base-0` in Light and Her), or a mesh's base color. At 100% the colors show exactly as picked, and at 0% only the background is left. The sidebar and top fade tints made from the gradient's darkest color fade with it.

**It starts at 100%.** The default was 85%, so a gradient that never set the slider now shows its colors as picked, and so do the 12 built-in presets. A theme saved below 100% keeps its value, now as a fade into the background instead of toward gray. The setting keeps its saved name, `gradientIntensity`, so nothing needs migrating. The gallery site's previews and the Studio use Strength too.

**Fixes:**

- A side chat's message input takes the **Message input** row of the Surfaces tab, like the main chat's.
- The Chat Background Image stays in chats. Calendar, Notes, Workspace and the other pages Open WebUI opens as tabs open inside the chat, and the chat's own picture stayed drawn behind them: it covered the **Other pages** picture, and showed on those pages when no Other pages picture was set. Those pages now show their **Other pages** picture, or none.

## 📝 What's New in 1.23.0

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

## 📝 What's New in 1.22.0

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

## 📝 What's New in 1.21.0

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

## 📝 What's New in 1.20.6

Paste it in and save.

**Ready for Open WebUI's new grey classes.** Open WebUI's `dev` branch renamed the classes it paints its grey backgrounds with from `gray-*` to `base-*`, after 0.13.4. Theme Designer Pro finds those backgrounds by class name, so on a build with the rename, Canvas FX, gradients and the Other pages picture would sit behind solid panels, and the Surfaces rows and Overlay Transparency would change nothing. Every one of those rules now matches both names, so a theme looks the same on 0.13.4 and on the next release. The Themes link in the Admin Panel bar also reads which grey classes the bar uses, so the other links dim and undim correctly on both.

**Double-click a Surfaces slider's label to reset it.** Each Opacity and Blur slider in the Surfaces tab goes back to its default, the same as the Core Palette sliders.

## 📝 What's New in 1.20.5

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

## 📝 What's New in 1.20.4

Paste it in and save. Nothing changes until a theme moves the new rows.

**Cards and panels.** The rounded panels on a page, such as note cards, the calendar, and workspace and admin cards, kept Open WebUI's solid fill over a page background or Canvas FX, because the clearing leaves rounded pieces alone so they stay readable. A new **Cards and panels** row in the Surfaces tab sets how solid they are and how much they blur what shows through. A chat's messages, code blocks included, keep their own look.

**Buttons.** A new **Buttons** row does the same for the grey buttons on a page, such as Create, single or split. Toggle switches keep their fill, since it shows whether they're on, and so do the black and white action buttons such as Save.

Both rows start at 100% with no blur, which keeps Open WebUI's own look, and both travel with the theme like the other Surfaces. Over a bright picture in Light mode, set Cards and panels higher (around 60% or more) so the text stays readable.

## 📝 What's New in 1.20.3

Paste it in and save. Your saved CSS presets stay as they are.

**No CSS presets ship any more.** Custom CSS is left to each user. A new designer's CSS library starts empty, where it used to hold the built-in Tactical HUD preset. The preset gallery no longer carries CSS presets either. The `css-presets/` folder, its `css-presets-all.json` bundle and the gallery's CSS tab are gone, and `everything.json` now holds animations, themes and gradients. Most of what those presets did by hand, tinting and blurring the sidebar, input, menus and dialogs, is now the **Surfaces** tab's job.

**CSS presets are still a feature.** Save your own CSS to the library, import and export `.css` files and CSS backups, and wipe the library, as before. A theme can still carry its own custom CSS.

## 📝 What's New in 1.20.2

Paste it in and save. Nothing changes until a theme sets the new row.

**A picture behind the rest of Open WebUI.** Open WebUI draws its background images only on the home page and in chats. The Backgrounds tab has a new **Other pages** row, under the Chat Background Image, that gives the other pages a picture too: Workspace, Notes, Calendar, Automations, Channels, the admin pages and the rest. The home page, chats, folder pages, the sign-in page and shared chats keep Open WebUI's own background.

- **Use my Chat Background Image** shows the picture you set in Settings > Interface. In the instance designer, the button reads **Use each person's Chat Background Image**, and each person sees their own.
- **Upload picture** stores a PNG, JPEG, GIF or WebP of up to 5 MB with the function, checked by its content rather than its name. **Use URL** takes an `https://` address instead.

**The instance sets a default, and each person can set their own.** The instance theme's picture shows to everyone signed in, at `<designer URL>/page-background`, and only an admin can change it. With **Allow Personal Themes** on, a personal theme's picture is kept in that user's own folder and shown to them alone, at `<designer URL>/me/page-background`.

**It follows the rest of the tab.** The picture sits under the same dimming layer as Open WebUI's backgrounds, so **Dimming** and **Draw the Canvas FX animation over these images** apply to it, and its own **Opacity** slider fades it into the theme. Those pages' solid panels clear so the picture shows, as they do under Canvas FX. Rounded panels and controls, such as the calendar grid, keep their fill. **Remove**, **Reset Mode** and **Global Reset** delete an uploaded picture.

A Chat Background Image changed in Settings reaches the other pages on the next page load.

## 📝 What's New in 1.20.1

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

## 📝 What's New in 1.20.0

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

## 📝 What's New in 1.19.0

A fix release. Nothing to change on your side: paste it in and save.

**Animations stay bright in widescreen mode.** Since 1.15.0 every gallery animation keeps the chat column calm, and the column was measured from the message input. Widescreen mode stretches the input across the whole window, so the whole background dimmed to the column's level. The column now counts as no wider than Open WebUI's usual 58rem, so in widescreen mode the margins show at full strength again.

## 📝 What's New in 1.18.0

**Animations a chat model writes run isolated.** The Theme Designer Pro Launcher 2.1.0 lets a chat model write a new Canvas FX animation when the catalog has nothing that fits. The Launcher marks such a script with `/* tdp:isolated */` on its first line, and this version runs a marked script in a sandboxed frame with no origin and a Content Security Policy that allows no requests: it can draw, but it gets no cookies, no storage, no page and no network, and it never falls back to running on the page itself. The frame takes the background canvas's place and passes the usual messages through, so the script sees the same protocol as any other. Every other script runs exactly as before. The designer also tells the Launcher's card its version, so the card won't apply such a script to an older Theme Designer Pro.

## 📝 What's New in 1.17.0

**Whole themes from a chat, applied from a card.** With the Theme Designer Pro Launcher 2.0, asking a chat for a theme no longer opens this designer in the chat. The Launcher builds a whole theme, with a palette, an accent, an animated Canvas FX background from the presets catalog, frosted glass panels or a gradient, and shows it as a card with a live preview. **Apply** opens the designer out of sight, which applies and saves the theme the way an import would and adds it to the Theme Gallery; **Undo** puts back the theme from before. The designer applies a theme from a chat only when it has the SHA-256 the Launcher signed for that person. Links from older Launchers still work as before.

## 📝 What's New in 1.16.7

A fix release. Nothing to change on your side: paste it in and save.

**A shared chat keeps its own look with Overlay Transparency on.** The valve's frosted glass, meant for menus and dialogs, also reached every element of a chat opened from a share link, because that page sits outside the main app. Your message bubbles there turned into dark glass, colors from other plugins such as Texting Bubbles included, and the page behind them was blurred. The glass now stays on menus and dialogs, and a shared chat looks the way your theme shows chats everywhere else.

## 📝 What's New in 1.16.6

Native Windows installations can save themes again. The designer's save and legacy-cleanup locks now use Windows file locking when Open WebUI runs directly under Windows Python, while retaining Unix file locking for Linux, macOS, and Linux containers on Windows. This fixes the HTTP 500 caused by importing Unix-only `fcntl` during a save.

## 📝 What's New in 1.15.0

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

## 📝 What's New in 1.14.3

A fix release. Nothing to change on your side: paste it in and save.

**A Canvas FX animation you can't see no longer fills your memory.** Firefox doesn't pause an animation that runs in a worker when its tab is hidden or its window is covered by another app, so a Canvas FX script kept drawing frames nobody saw. When the page came back, Firefox handed the whole backlog to the graphics card at once: the page froze, and the graphics card's memory, then your RAM, filled until the system started closing apps. Canvas FX now holds every script's frames whenever the page stops getting frames, and resumes the animation where it left off when you come back. Every script gets this without changes, and a page on screen runs as before.

## 📝 What's New in 1.14.2

Theme Designer Pro now carries version 5 of the [Shared Assets Protocol](https://github.com/Classic298/open-webui-plugins/tree/main/shared-assets-protocol), the code that lets it share `/static/loader.js` and `/static/custom.css` with other plugins. Nothing to change on your side: paste it in and save.

**No plugin can overwrite another's code.** Each plugin's code in the shared files is now filed under its own Open WebUI ID, so two plugins can never claim the same slot. Updating from 1.14.1 or earlier removes the code that version left behind, without a restart.

**One plugin's script can't stop another's.** The scripts in `loader.js` are now separated so that one ending without a semicolon no longer runs into the next.

**A deleted plugin's code goes away.** Deleting a plugin that uses the protocol now removes its code from the shared files right away, instead of leaving it until the server restarts.

**Browsers behind a compressing proxy stay current.** A proxy that compresses responses no longer makes browsers download `loader.js` and `custom.css` again on every page load.

**Live updates come back after a Redis outage.** With several containers or workers, the live reload that carries your saves to every container now reconnects on its own when Redis comes back.

## 📝 What's New in 1.14.1

A fix release from an audit of the whole function. Nothing to change on your side: paste it in and save.

**A draft stays a draft.** Reloading the designer while in Draft mode published the draft to everyone, because the page repainted and saved before Draft switched back on. Draft is now restored first. A Publish also saves edits you make while it's still sending, instead of switching to Live without them.

**Restarts no longer hang.** Any open Open WebUI tab held a restart for about ten seconds until Docker killed the process, and Open WebUI's own shutdown cleanup never ran. Live update connections now close the moment Open WebUI is asked to stop.

**Custom CSS and Manual Overrides can't break the theme.** Typing `@keyframes` in custom CSS and pausing before the `{` froze the designer tab. A comment on a **Manual Overrides** line made that override lose to the palette, and an unclosed one swallowed every rule after it in the CSS every user receives. Several declarations on one line now all apply, and all count in the contrast report. Unbalanced braces in custom CSS no longer leak out of, or swallow, the part of `/static/custom.css` other plugins share.

**Turning Canvas FX off takes effect at once.** Each browser ran its saved copy of the animation one more time on its next page load after the **Enable Canvas FX** valve was switched off. Now a page sets that copy aside whenever the valve is off.

**Live updates come back on their own.** A page whose live connection was closed by a proxy error, for example while Open WebUI restarted, stayed out of date until it was reloaded or hidden and shown again. It now reconnects and fetches anything it missed. A proxy's 401 or 403 no longer wipes the theme from open pages, and pages that were open when **Designer URL** changed keep their theme and live updates until the next restart.

**Multi-worker and multi-container setups.** Two saves landing at once, or a save and a reset, could leave one save's CSS beside the other's state; saves and resets are now locked across every worker and container sharing the data folder. Live updates now reach other workers under Redis Sentinel, and a Redis connection dropped without notice is detected and reopened.

**The gallery stays right.** Saving, deleting or importing gallery themes could leave a mode marked as coming from the wrong theme after an Undo or a reload, so Update and Sync acted on that theme. Search and sort highlighted the wrong card. One malformed entry, from the JSON editors or an imported file, could blank the whole gallery or stop imports, search and **Check for Updates**; it's now repaired in place, and the JSON editors only accept themes. Library saves made close together no longer overwrite newer presets.

**Also fixed:** Canvas FX scripts on the main-thread fallback no longer keep every animation frame in memory, scripts using `self.addEventListener` start there, and a comment mentioning `document` no longer forces a script onto the main thread. The AI Consultant ignores an answer that arrives after **Cancel**. Applying a gallery theme keeps its palette switch. Three-digit hex gradient stops and percentage lightness read correctly. The update diff no longer fails on a malformed remote gradient, Factory Reset asks before wiping once its backup downloads have started, and a failed Publish says why. On the server, chunked uploads are held to the size limit, a body that isn't a JSON object gets a 400, the Canvas FX valve holds even for state the server can't read, and a trusted email header, when configured, is checked as Open WebUI checks it.

## 📝 What's New in 1.14.0

**Faster everywhere.** Every Open WebUI page with a theme repainted it on every frame for as long as it stayed open: each repaint touched the page's classes, and Theme Designer Pro took that for a mode switch and repainted again. An idle page now does no theme work at all, and a mode switch or a move to another page takes well under a millisecond instead of tens. A change in the designer reaches your other open pages in about a tenth of a second instead of up to two: pages fetch the new theme as soon as they hear of it, spread out only when many are connected, and a page in a background tab waits until it's shown. A single change in the designer saves at once, and a dragged slider still saves when you stop. A slider step in the designer does a third of the work, and a page load makes 5 requests to Theme Designer Pro instead of 9.

**Fade Open WebUI's own backgrounds.** In Open WebUI each person can set a Chat Background Image in **Settings > Interface**, and a model or a folder can have a background image of its own. Any of them covers the theme's gradient or Canvas FX in its chats. The **Backgrounds** tab lists the Chat Background Image, the models with one, and in a personal theme your folders with one. Each row's **Opacity** slider sets the opacity of that image and its dimming layer while the theme is in use, from 100% (as Open WebUI shows it) down to 0% (hidden). In the instance theme, the Chat Background Image slider applies to each person's own image. The instance designer's **Sign-in page** row gives the sign-in page a picture of its own: upload a PNG, JPEG, GIF or WebP of up to 5 MB, which the function serves to signed-out visitors, or use an `https://` address. It takes its own Opacity and shares the tab's Dimming. **Draw the Canvas FX animation over these images**, above the list, decides which is on top while an animation runs. It's on by default, so picking a Canvas FX script shows the animation over your pictures straight away. **Dimming**, under it, thins Open WebUI's dimming layer over every one of these images to brighten them: 100% keeps it as Open WebUI draws it, 0% shows them clear. Off, the images cover the animation, more of it the higher their opacity. On, the animation stays on top of them at any opacity. The list belongs to the live theme: applying a gallery theme keeps it, and exported theme files don't carry it.

**The designer no longer fills the browser's storage.** The designer kept a copy of every gallery (themes, Canvas FX scripts, CSS snippets and gradients) in the browser's storage, and a personal designer kept a second set. With scripts in them they filled the 5 MB a site gets, which Open WebUI shares, and every change after that showed "Browser storage full". The galleries now come with the designer page and stay in memory, and the old copies are removed once the server has them.

**A theme keeps its palette switch.** Importing a theme saved with its palette off turned the palette back on. It now stays off. The website's Studio also reads a theme's modes the way the designer does, and the theme file format is written down as a spec, [theme format 1.0](../schemas/theme-format.md).

**See which theme is in use from Settings.** With both **Themes** tabs in Settings, it was hard to tell whether you were looking at the instance theme or your own without opening the designer. Now a green dot marks the tab whose theme the page is showing: the Admin tab for the instance theme, the one under Basics for your own. While your own theme is showing, hovering the Admin tab says it replaces the instance theme for you. A user without the Admin tab sees a green ring on their **Themes** tab while the instance theme is in use, and a dot once they save a theme of their own. The marks move live when a theme changes, even with Settings open.

**Deleting and wiping leave the live theme alone.** Deleting a gallery theme that a mode came from used to run a Global Reset of all four modes, live for everyone. **Wipe CSS Snippets** and **Wipe Canvas Presets** also cleared the live theme's custom CSS and scripts in every mode, and deleting a single saved preset blanked the modes using it. Now each of these removes only the saved copy, and the live theme stays exactly as it was.

**Says who a save reaches.** The designer said changes are pushed "to all users". With personal themes on, an instance save only reaches people who aren't using a theme of their own, and in the personal designer a save only reaches your own open pages. The **Theme Active** badge, the Draft switch, the Publish button and its message now say which.

**A personal save never misses a page.** A personal theme saved while one of its owner's pages was still connecting never reached that page, which also lost saves made on another device during a page load. The page now checks for its theme once its connection is set up.

## 📝 What's New in 1.13.0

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

## 📝 What's New in 1.12.1

**Your personal theme is back as soon as you sign in.** Signing out and back in showed the instance theme instead of your own until you reloaded the page. Signing out reloads onto the sign-in page, which always shows the instance theme, but signing in doesn't reload, and the theme was never fetched again for the account that just signed in. The page now notices when the signed-in account changes and switches to that account's personal theme, or to the instance theme for an account without one. This browser's copy of your theme also survives signing out, so it shows the moment you sign back in. Another account signing in on the same browser still removes it.

**No auth page switches in a personal Themes tab.** The sign-in pages always show the instance theme, so the four **Show on Auth Pages** switches did nothing in the designer in a user's own Settings. They're hidden there now, along with **Auth Page Visibility** in the Sync dialog. The admin's designer keeps them, and a personal theme keeps its saved choices if it's later installed as the instance theme.

## 📝 What's New in 1.12.0

**Animations can follow your theme.** Canvas FX scripts now receive the active mode's palette: with `init`, and again whenever it changes. A script that uses it draws in the theme's colors, recolors live while you drag the palette sliders, and switches with your mode, so one animation fits every theme and every mode instead of needing a copy per palette. Twelve animations in the [preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/) follow it now, tagged **Follows your theme**: Firefly Meadow, Constellation Map, Aurora Borealis, Nebula Clouds, Fluid Ribbons, Lava Lamp, Ink Bloom, Voronoi Cells, Sacred Geometry, Neural Network, Topographic Map and Circuit Board. Each has a `followTheme` setting to keep its own colors. Scripts that don't use the palette, and every theme you already have, look exactly as before. The **📖 Docs** page has a new **Theme-Aware Animations** section with the payload and the pattern for your own scripts.

**Tune an animation without reading its code.** The Canvas FX tab now shows the script's own settings under the editor: each number as a slider, each `true`/`false` as a switch, and each color as a color picker, read from the script's `CONFIG` object or the constants at its top. Moving one rewrites that value in the script, as if you had typed it, so the animation restarts with it. **Reset to the script's values** puts back the script as it was before your first change, and **Undo** works too. 82 of the gallery's 84 animations have settings it can read. The tab also marks scripts that follow the theme with a **Follows Theme** badge, and the gallery's type filter has a **Follows Theme** option.

## 📝 What's New in 1.11.0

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

## 📝 What's New in 1.10.0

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

## 📝 What's New in 1.9.1

**Turning the function off works again on newer Open WebUI builds.** Open WebUI's development branch now loads each function under a module name with a random suffix, `function_<id>_<hex>` instead of `function_<id>`. The function worked out its own ID from that name, so on those builds it got the wrong one. It never recognized its own "being disabled" event, kept serving the theme after you turned it off, and logged `reload from db failed`. It now finds its ID under either name. Released Open WebUI versions up to v0.11.4 were not affected.

**Turning the function off hides the Themes tab in Settings.** Every open page drops the tab and the designer inside it, without a refresh. If the tab was open, Settings goes back to the tab you were on before. A Global Reset leaves the tab, since the function stays on.

**Two instances sharing one Redis server no longer hear each other.** Live updates between workers travel on a Redis channel that had the same name on every instance. Redis channels ignore the database number, so a second Open WebUI on the same Redis server, even on another database, received this one's theme updates and disables. A Global Reset on one stripped the theme from the other's open pages until they were refreshed. The channel is now named under each instance's `REDIS_KEY_PREFIX`, as Open WebUI names its own keys.

This release adds no valves and changes no theme settings.

---

## 📝 What's New in 1.9.0

**The designer opens inside Open WebUI's Settings.** Admins get a **Themes** tab in the Admin section of Settings, right after **Interface**, so the designer is one click from the rest of the instance's settings instead of a URL to remember. The tab shows the same designer, in a frame filling the panel. Its header row is styled like Open WebUI: the page title is left to the tab, and the mode buttons and the **Updates**, **JSON** and **Docs** buttons are smaller and borderless. Everything below the header looks as it does at the designer's own URL. Edits save live as before, so Settings restyles around the designer while you work. Switching to another tab and back keeps the designer where you left it. The search box in Settings finds the tab by words such as "theme", "designer", "palette" or "canvas". The new **Show In Admin Settings** valve, on by default, turns the tab off. The designer stays available at its own URL either way.

**The Themes tab follows the Overlay Transparency valve.** With the valve set to `translucent`, the designer's page in Settings turns clear, so Settings' frosted glass shows behind it as it does on Open WebUI's other overlays. The page stays solid while you edit a mode whose light or dark look differs from Open WebUI's, so its text stays readable.

**A `REDIS_URL` that isn't a Redis URL is reported once, not every 5 seconds** ([#9](https://github.com/silentoplayz/theme-designer-pro-presets/issues/9)). When the value was wrapped in quotes, as a Docker Compose `environment:` list passes `- REDIS_URL="redis://..."`, the function retried the connection every 5 seconds and logged `Redis subscriber lost connection` each time, forever. It now checks the value once, logs a single warning that names the likely cause without logging any password, and keeps live push within each worker. See Troubleshooting for the fix.

---

## 📝 What's New in 1.8.5

**Theme rules no longer style the page's root element in dark, OLED and Her modes.** Open WebUI marks each mode on the page's root element twice, with a class and with a `data-theme` attribute, and the theme's mode selectors list both. The rules that style elements inside the page put that list in front of the element they target, which scoped only the `data-theme` half. The class half matched the root element itself, so in those modes, the root element picked up rules meant for the sidebar, the chat area and the chat input. With a gradient theme, the root element carried the sidebar's tint and the chat input's fade. Each rule now reaches only the elements it names. The rules keep the same CSS priority, so a theme's own custom CSS wins exactly where it did before. Custom CSS written in Raw mode with `:root` in front of a selector gets the same fix. A theme saved before this update picks up the change the next time you open the designer.

**The heading of section 17c in the built-in documentation fits on one line again.** Its words had spread across the whole row around the two file names.

This release adds no valves and changes no theme settings.

---

## 📝 What's New in 1.8.4

**Code block headers stay solid over a Canvas FX or gradient background.** To let the background show through the chat's top bar, the theme clears the background of every sticky element in Open WebUI. The header above a code block, the bar with the language label and the **Copy** button, is sticky too. Once you scrolled partway into a long code block, the label and buttons sat on top of the code lines passing underneath. That header now keeps Open WebUI's own background, and the chat's top bar stays see-through. A theme saved before this update gets the change the next time you open the designer, which saves the theme again as it loads.

**The designer's switches and sliders read correctly under any theme.** Most community themes style every text field with a background marked `!important`. The designer previews your theme on its own page, so that rule also reached its switches and sliders. A switch that was on drew with a dark track and looked off, and the slider tracks almost disappeared. The designer's own controls now keep their colors.

This release adds no valves and changes no theme settings.

---

## 📝 What's New in 1.8.3

**Opening the designer no longer overwrites the live theme.** The designer kept its working copy of the theme in your browser and, in Live mode, saved that copy to the server as soon as the page opened. The main app refreshes that copy every time it loads, but the designer page never did. So a browser that hadn't loaded the main app since the last save pushed its own older copy over the theme every user sees. Opening the designer URL directly in a new browser reset the theme to the defaults. A second admin, or one admin on a second computer, put back whichever theme that browser saw last.

The designer now starts from the theme the server is serving, the same way the main app does. When no theme is saved, it starts from the defaults. Draft mode works as before, and your edits stay in the tab until you publish them.

This release adds no valves and changes no theme settings.

---

## 📝 What's New in 1.8.2

**Theme changes now reach every container.** If you run Open WebUI on more than one container with Redis, a theme save, a function toggle or a valve change made through one container used to show up on that container alone. Open tabs on the other containers were never told, and pages loaded from them kept the old state until that container restarted. All of these now reach every container within a few seconds. A single-container install behaves exactly as before.

Three things were in the way:

- **Every container ignored the others' live updates.** Each update sent over Redis carried the sender's process ID, so the sender could skip its own message. Inside a container the server is usually the first process and gets the same process ID in every container, so each one took the other containers' updates for its own and dropped them. The tag now includes the container's hostname.
- **Turning the function off or saving new code stayed on one container.** Theme Designer Pro now uses the live reload add-on from Classic298's [Shared Assets Protocol](https://github.com/Classic298/open-webui-plugins/tree/main/shared-assets-protocol). Turning the function off or on, or saving new code, reaches every container, and each container loads the new code from the database.
- **The 1.7.9 valve sync never worked.** It read the valves with a database call that is asynchronous in every Open WebUI release this function supports, so the other containers got back an unfinished result and kept their old valves. The read now waits for the database. A designer URL change also moves the designer page on every container now, and the old URL stops serving it.

**After you install 1.8.2,** a container still running 1.8.1 can't hear the new code. It picks up 1.8.2 the next time it handles any event, such as a new chat, or when it restarts. From then on, every update reaches it without help. A container that starts while the function is off also needs one event before it hears the function being turned back on.

This release adds no valves and changes no theme settings.

---

## 📝 What's New in 1.8.1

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

## 📝 What's New in 1.8.0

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

## 📝 What's New in 1.7.9

**Valve changes now converge across a multi-container deployment.** This only matters if you run Open WebUI as more than one container behind Redis; a single-container install is unaffected and takes no new code paths.

The problem: when you change a valve (say, overlay transparency, or the Canvas API access toggle), Open WebUI reloads the function on the *one* container that served your request. Every other container keeps its cached copy with the old value until something else happens to dispatch an event to it. Because nearly every valve changes what the composed `loader.js` serves, those other containers could keep serving the previous setting to their users for that window. It self-healed, but the window was real.

Now the container that saw the change signals its peers over the Redis channel the function already uses for live theme updates, and each peer re-reads its valves from the database and re-primes. The signal is a distinct control message that never reaches a browser, and it is framed as an SSE comment so that during a rolling upgrade a peer still running 1.7.8 treats it as a harmless keep-alive rather than a malformed event. If a peer cannot read the database, or reads something that no longer validates, it simply keeps its current valves — exactly the pre-1.7.9 behaviour, where it converges on its own next event. A `designer_url` change re-registers routes on the peers too, so even moving the designer path propagates.

There are no valve, UI, or theme-format changes in this release, and the designer page itself is byte-for-byte identical to 1.7.8.

---

## 📝 What's New in 1.7.8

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

## 📝 What's New in 1.7.7

**Clearer warning on the Canvas API Access valve.** No behaviour change — the valve still defaults to off and works exactly as before. The old description said it passes "the user's auth token", which reads as though it means the admin's. It does not: Canvas FX scripts run on every user's page, so the token handed to a script is *that viewer's*, and a script holding it can call the Open WebUI API with their permissions.

The description now says so plainly, and adds the two things that make the decision ongoing rather than one-off: scripts referencing `document` run on the main thread where a Worker's isolation does not apply, and an installed theme can replace its script later through its update URL. The Canvas FX protocol documentation and the valve reference table carry the same correction.

---

## 📝 What's New in 1.7.6

Two authorization fixes.

**Revoked tokens are now rejected.** The admin check verified a token's signature and expiry but never asked whether it had been *revoked*. Open WebUI revokes tokens on sign-out and on OIDC back-channel logout, and its own `get_current_user` checks this between decoding the token and loading the user. Theme Designer Pro skipped that step, so a token belonging to a session an admin had explicitly signed out of kept working against the designer and its save endpoint until it expired on its own. Revocation exists precisely for the case where a session is believed compromised, so ignoring it was the wrong default. The check now runs, fails closed on error, and is skipped only on Open WebUI builds that predate the feature.

**Allowed Import Domains now covers automated fetches.** The valve only ever wrapped the manual "Load from URL" button. Community theme installs and theme update checks fetch from URLs supplied by the catalog or by the installed theme itself, and those bypassed the allowlist entirely — the paths where the URL is *not* chosen by the admin, and therefore the ones that most needed gating. All remote theme fetches now share one host check. Blocked hosts are never contacted, so a restrictive allowlist also stops update checks beaconing to third-party hosts. The check runs after GitHub blob-to-raw rewriting, so the host validated is the host actually contacted. An empty valve still means unrestricted, as documented.

---

## 📝 What's New in 1.7.5

**Theme updates that add or change a Canvas FX script now warn you.** A Canvas FX script is JavaScript that runs in the browser of *every user* on the instance, not just the admin's; scripts that reference `document` run on the main thread rather than in a Worker; and with the Canvas API Access valve enabled they receive the viewer's auth token.

Importing a theme has always warned about this. Updating one did not. A theme that was benign when installed could later serve a hostile script simply by changing what its `updateUrl` returns, and that arrived as one unremarkable row inside a collapsed diff. Both the single-update modal and the "Update All" batch results now show an explicit security warning when an update introduces or replaces a script. Unchanged scripts, whitespace-only differences, and updates that *remove* a script do not warn, so the warning stays meaningful.

**Hardened the cross-frame mouse bridge.** The Canvas FX iframe bridge accepted `postMessage` coordinates from any frame without validating them. Open WebUI renders untrusted content in sandboxed iframes whose origin is `"null"`, so an origin allowlist cannot gate this — the coordinates are the entire payload, so they are now type-checked instead. Previously a non-numeric value could be forwarded into the Worker and throw inside the animation-frame loop, ending mouse tracking for the rest of the session.

---

## 📝 What's New in 1.7.4

**Security: CSS injection from imported themes.** Theme data was interpolated into CSS without sanitizing. That was safe while every theme was hand-authored locally, but community themes, "Install All", and per-theme update checks all fetch JSON from arbitrary `updateUrl`s, and the importer merged that JSON with a plain spread — no type or content validation. The preset repo's CI schema guards contributions *to the repo*; it never runs on what an installed theme points its update URL at.

Two scopes were affected:

- **Instance-wide (serious).** Colour-override values and several gradient fields flowed verbatim into the *generated theme CSS* — the stylesheet saved server-side and served to every user at `/theme.css` and via `/static/custom.css`. A crafted override value escaped its rule block and injected arbitrary CSS for everyone, enabling selector-based data exfiltration, UI spoofing, and content hiding.
- **Admin's browser.** The community themes browser and the theme update diff rendered remote values into `style=""` attributes, allowing attribute breakout in the admin's own session.

Fixed at both ends: values are validated on import, and sanitized again at every point they become CSS. Legitimate colour syntax is unaffected, including `#hex`, named colours, `rgb()`/`rgba()`, `oklch()`, `var(--x)`, `color-mix()`, and modern slash-alpha forms like `rgb(0 0 0 / 50%)`. `customCSS`, `canvasScript` and `manualOverrides` are deliberately left free-form — arbitrary CSS/JS there is the intended feature.

Verified against the full preset corpus: 33 themes, 132 modes, generated CSS byte-identical before and after.

**Also fixed:** `compareGradientProps` treated `null` and `false` as different values for boolean flags, so a theme loaded without normalization compared against a normalized one showed a "Diff" badge for a difference that did not exist.

---

## 📝 What's New in 1.7.3

Two fixes from a full audit pass:

- **Global Reset no longer jams saving.** A reset broadcasts the same `theme-disable` event as a function toggle, and since 1.7.1 the designer responded by holding every subsequent save — waiting for a re-enable that would never come, because the function was running the whole time. The broadcast now carries a `reason`, and the designer only holds saves on a real disable. Older payloads are treated as a real disable, so mixed versions fail safe.
- **The preset library gets the same disabled-state protection as themes.** Importing presets or saving snapshots while the function was toggled off fired into a `503` with a misleading "sync failed" toast and the data was lost. Library syncs are now held and replayed on re-enable, including the mid-flight case.

---

## 📝 What's New in 1.7.2

**Disabling the function now clears the theme on clients that were not watching.** Regression introduced in 1.7.0: the flash-free palette subset moved from an inline `<style>` block into the shared `/static/custom.css`. The disable handler strips its own elements by id, but that stylesheet belongs to Open WebUI and carries other plugins' fragments and any CSS you wrote there yourself, so it cannot simply be removed — and a `<link>` is only re-fetched on a full page load. The result was a partially themed UI (palette colours, no canvas or gradient) surviving a disable indefinitely.

Most visible on a phone PWA: iOS kills the SSE connection when the app is backgrounded, so the `theme-disable` broadcast never arrives and the client only learns of it on resume.

The bootloader now re-points that stylesheet at a cache-busting URL when the theme is switched off, re-fetching the freshly composed file without this plugin's block. Other plugins' fragments and your own hand-written CSS are preserved. This runs both on the `theme-disable` broadcast and on any fetch that comes back empty, which is the path a resuming PWA takes.

---

## 📝 What's New in 1.7.1

**Theme changes made while the function is disabled are no longer lost.** The save endpoint answers `503` whenever the function is toggled off, which is intended — a disabled function should not persist themes. But the designer went on accepting edits, fired each one into a rejection, and reported it as a generic "server sync failed". Toggling the function back on then made every client fetch the theme from *before* it was switched off, while the designer still displayed the newer one it had never managed to save.

The designer already knew the function was off (its status badge has its own SSE connection), it just wasn't acting on it. Now:

- Saves are held rather than fired into a `503`, with a message that says the function is disabled and the change is kept locally.
- Toggling the function back on republishes the theme you selected while it was off, and says so.
- A `503` arriving mid-flight (toggled off while a save was already in flight) latches the same state instead of reporting a network error.

---

## 📝 What's New in 1.7.0

**Themes no longer patch `index.html`.** The bootloader and theme CSS are published into Open WebUI's shared `/static/loader.js` and `/static/custom.css` and composed per request. See [Shared Static Assets](#-shared-static-assets-170). Upgrading is automatic: leftover blocks from 1.6.2 and earlier are removed once, on the first event.

Consequences worth knowing:

- The frontend build directory no longer needs to be writable.
- Themes reflect the latest save on every page load, instead of waiting for the next `event()`.
- The whole class of duplicate-block and stale-embedded-CSS bugs is gone, because nothing is written.
- Canvas FX scripts are no longer inlined into the page; they arrive with the `/state.json` fetch, so a background animation starts a fraction of a second later than before. Colors, layout and gradients are unaffected and still apply before first paint.

**Save-path fixes** (all pre-existing, most visible when the designer is open beside the main app):

- Saving a theme could persist the *previous* theme's state. The designer re-read its state from `localStorage` when its debounced POST fired, and any other tab's write-through could land in that window — so the POST paired the new CSS with the old state. The state is now captured at call time.
- The client applied `/theme.css` and `/state.json` from two independent fetches, so the page could render one theme's colors against another's canvas until the slower response arrived. Both are now applied atomically, and a failed half aborts the pair instead of being read as "no theme".
- Cross-tab `storage` events repainted on each key separately. Because the designer writes its two keys a network round trip apart, that published a half-updated pair. Storage events now coalesce into a single re-read of a coherent pair from the server, and no longer repaint the designer page out from under the admin.

---

## ⚖️ Compliance & Legal Disclaimer

**Theme Designer Pro is a tool provided for educational and customization purposes. By using this tool, you acknowledge and agree to the following:**

- **Compliance Responsibility:** Since Open WebUI v0.6.6, its license prohibits altering, removing, obscuring, or replacing any "Open WebUI" branding (including the name, logo, or other visual, textual or symbolic identifiers) in any deployment, with three exceptions: a deployment with **50 or fewer end users** (people with direct access to the application) in any rolling 30-day period, specific prior written permission from the copyright holder, or an enterprise license that permits the change.
- **Administrative Burden:** The responsibility to ensure compliance rests **entirely** with the server administrator. While modifying color palettes is permitted, you must ensure that the Style Overrides tab is not used to hide, obscure, or alter the Open WebUI logo and branding in violation of the license.
- **Liability Waiver:** The author of Theme Designer Pro (@g30) shall not be held liable for any material breach of license, legal action, or service termination resulting from use or misuse of this tool.
- **Safe Harbor:** If your deployment never has more than 50 end users in a rolling 30-day period, or you have the copyright holder's written permission or an enterprise license, the branding clause doesn't restrict you. Every other deployment must keep the branding.

This tool is provided "as is" without warranty of any kind. By using Theme Designer Pro, you acknowledge that serving instance-wide CSS and JavaScript may have security implications. Use only on trusted instances.

_For more information, see the official [Open WebUI License Guide](https://github.com/open-webui/docs/blob/main/docs/license.mdx)._

---

## ⚠️ Canvas FX Performance Disclaimer

Canvas FX allows you to inject custom JavaScript animations directly into the background of Open WebUI. Animations execute on a dedicated **Background Web Worker (`OffscreenCanvas`)** by default, so your chat interface stays smooth without blocking the main browser thread.

_(Note: If your browser doesn't support `OffscreenCanvas`, or a script uses `document`, the engine runs the script on the main thread instead. A script marked `/* tdp:isolated */` doesn't run at all without `OffscreenCanvas`.)_

Even with Web Workers, highly intensive animations (massive particle counts, heavy mathematical calculations) can consume significant CPU/GPU resources and drain battery life. Use this feature responsibly, test your scripts, and keep animations lightweight!

---

## 💡 Maintenance & Stability (PSA)

Open WebUI is a fast-moving project. Because this event function relies on the shared static assets and DOM observation to persist themes, future UI updates to Open WebUI may require adjustments. Use the export button to back up your favorite themes regularly!

---

```mermaid
graph TD
    %% Styling definitions
    classDef backend fill:#2b3a42,stroke:#3b82f6,stroke-width:2px,color:#fff
    classDef frontend fill:#1e1e1e,stroke:#10b981,stroke-width:2px,color:#fff
    classDef bootloader fill:#3a2b42,stroke:#8b5cf6,stroke-width:2px,color:#fff
    classDef storage fill:#422b2b,stroke:#ef4444,stroke-width:2px,color:#fff
    classDef endpoint fill:#1d4ed8,stroke:#93c5fd,stroke-width:2px,color:#fff
    classDef helper fill:#2b4242,stroke:#14b8a6,stroke-width:2px,color:#fff
    classDef sse fill:#42422b,stroke:#eab308,stroke-width:2px,color:#fff
    classDef redis fill:#422b3a,stroke:#ec4899,stroke-width:2px,color:#fff

    %% --- PYTHON BACKEND ---
    subgraph Backend ["Python Backend: Event Function"]
        EventFn(["async event()"]):::endpoint --> CheckLifecycle{"Lifecycle event?"}:::backend
        CheckLifecycle -->|"function.disable_started"| DisableCleanup["Mark inactive + broadcast theme-disable"]:::backend
        CheckLifecycle -->|"function.enable_started"| EnableReinject["Announce the theme again"]:::backend
        CheckLifecycle -->|"Other"| CheckRoutes{"Routes registered at this URL?"}:::backend
        EnableReinject --> CheckRoutes

        CheckRoutes -->|"No"| RegisterRoute["move_routes()"]:::helper
        CheckRoutes -->|"Yes"| Publish["add_to_pages()"]:::helper
        RegisterRoute --> Publish

        RegisterRoute --> FindSPA{"Find SPA catch-all"}:::backend
        FindSPA --> InsertRoutes["Insert ASGI routes before it"]:::backend

        Publish --> RegLoader["register loader.js fragment"]:::helper
        Publish --> RegCss["register custom.css fragment"]:::helper
        RegLoader --> Compose["Composed per request"]:::backend
        RegCss --> Compose

        Publish --> CheckBroadcast{"First publish, re-enabled, or Canvas FX / sidebar / overlay valve changed?"}:::backend
        CheckBroadcast -->|"Yes"| Broadcast

        InsertRoutes --> RoutePage(["GET /theme-designer"]):::endpoint
        InsertRoutes --> RouteSave(["POST /theme-designer"]):::endpoint
        InsertRoutes --> RouteCSS(["GET /theme.css"]):::endpoint
        InsertRoutes --> RouteState(["GET /state.json"]):::endpoint
        InsertRoutes --> RouteSSE(["GET /events"]):::endpoint
        InsertRoutes --> RouteLib(["GET /library.json"]):::endpoint
        InsertRoutes --> RouteMe(["/me, /consult, /events/bind"]):::endpoint
        InsertRoutes --> RoutePics(["/auth-background, /page-background"]):::endpoint

        RoutePage --> RequireAdmin["Admin check (signed-in user for ?scope=me)"]:::helper
        RequireAdmin --> BuildHTML["designer_page()"]:::helper
        BuildHTML --> ServeHTML(("HTMLResponse")):::frontend

        RouteSave --> SaveFiles["store_theme()"]:::helper
        RouteSave --> Broadcast["say_theme_saved()"]:::sse
    end

    %% --- SSE PUSH ---
    subgraph SSELayer ["Real-Time Push: Server-Sent Events"]
        Broadcast --> RedisPublish["relay_message()"]:::redis
        RedisPublish -.->|"Multi-worker"| RedisChannel[("Redis: {prefix}:theme_pro_sse")]:::redis
        RedisChannel -.-> OtherWorkers(("Other Workers")):::redis
        Broadcast --> SSEClients[("Local SSE Clients")]:::sse
        SSEClients --> Client1(("Browser 1")):::frontend
        SSEClients --> Client2(("Browser 2")):::frontend
        SSEClients --> ClientN(("Browser N")):::frontend
    end

    %% --- INJECTED BOOTLOADER ---
    subgraph Bootloader ["Bootloader: composed into /static/loader.js"]
        Compose -.->|"served"| BootInit["Bootloader IIFE"]:::bootloader

        BootInit --> LoadState["Load state from server + localStorage"]:::bootloader
        BootInit --> SSEConnect["Connect to /events SSE"]:::bootloader
        BootInit --> SocketIntercept["Socket Interceptor: WebSocket token extraction"]:::bootloader
        BootInit --> ContextObs["Context Observer: MutationObserver"]:::bootloader

        SSEConnect -->|"theme-update"| Refresh["refresh()"]:::bootloader
        SSEConnect -->|"theme-disable"| StripTheme["Strip all theme CSS"]:::bootloader

        Refresh --> Enforce["Look.enforce()"]:::bootloader
        Refresh --> CanvasInit["CanvasFx"]:::bootloader

        ContextObs --> CanvasInit

        SetupListeners["SPA Navigation Listeners"]:::bootloader
        SetupListeners --> MutObs["MutationObserver: html attrs"]:::bootloader
        SetupListeners --> PopState["popstate Listener"]:::bootloader
        SetupListeners --> MediaQuery["prefers-color-scheme Listener"]:::bootloader
        SetupListeners --> StorageEvent["storage + owui-theme-updated Listeners"]:::bootloader

        MutObs --> Refresh
        PopState --> Refresh
        MediaQuery --> Refresh
        StorageEvent --> Refresh

        Enforce --> DOMUpdate(("Apply CSS to DOM")):::frontend
        CanvasInit --> CanvasRender(("Worker / Fallback / Isolated Canvas")):::frontend
    end

    %% --- SERVER STORAGE ---
    subgraph ServerStorage ["Server-Side Storage: DATA_DIR/theme/"]
        SaveFiles --> CSSFile[("open_theme_designer.css")]:::storage
        SaveFiles --> StateFile[("open_theme_designer.json")]:::storage
        RouteCSS --> CSSFile
        RouteState --> StateFile
        RouteLib --> LibFile[("open_theme_designer_library.json")]:::storage
        RouteMe --> UserFiles[("users/(user id)/")]:::storage
        RoutePics --> PicFiles[("auth_background, page_background")]:::storage
    end

    %% --- DESIGNER UI ---
    subgraph DesignerUI ["Theme Designer UI: Standalone Page"]
        ServeHTML -.->|"Loads in browser"| UILoad["Initialize Designer App"]:::frontend
        UILoad --> FetchState["Fetch /state.json + /theme.css"]:::frontend
        FetchState --> Tabs{"7 UI Tabs"}:::frontend

        Tabs --> TabThemes["Themes"]:::frontend
        Tabs --> TabLCH["Core Palette"]:::frontend
        Tabs --> TabCSS["Style Overrides"]:::frontend
        Tabs --> TabCanvas["Canvas FX"]:::frontend
        Tabs --> TabBG["Gradient"]:::frontend
        Tabs --> TabSurfaces["Surfaces"]:::frontend
        Tabs --> TabBackgrounds["Backgrounds"]:::frontend

        DocsBtn["📖 Docs Button"]:::frontend --> DocsModal["Documentation Modal (28 sections)"]:::frontend

        TabThemes --> CommitChange["Theme.change()"]:::frontend
        TabLCH --> CommitChange
        TabCSS --> CommitChange
        TabCanvas --> CommitChange
        TabBG --> CommitChange
        TabSurfaces --> CommitChange
        TabBackgrounds --> CommitChange

        CommitChange --> GenerateCSS["Css.sections()"]:::frontend
        GenerateCSS --> SyncToServer["Saves.take(): POST /theme-designer"]:::frontend
        SyncToServer --> RouteSave
    end
```

---

## ⚠️ Important Notes & System Requirements

- **Required Open WebUI Version:** the first release after v0.13.4, with Open WebUI's base color system (`base-*` classes reading `--app-base-*`). The palette sets that system; on v0.13.4 and earlier it has nothing to set. The function also relies on the pre-toggle lifecycle events and on `/static/loader.js` + `/static/custom.css` being loaded by the frontend.
- **Admin access required for the instance theme:** the instance designer page and its save endpoint enforce admin authentication. With **Allow Personal Themes** on, any signed-in user except a pending account can open and save their own personal theme.
- **Server write access:** only `DATA_DIR/theme/` is needed, for the persistence files, the uploaded pictures and `users/`. As of 1.7.0 the function never writes to the frontend build, so a read-only frontend is fine. (One exception: on its first event after each start it tries to remove the leftover `index.html` blocks of 1.6.2 or earlier, and logs a warning and continues if it can't.)
- **No sandbox flags needed:** unlike the Tool variant, no "Same Origin" iframe configuration is required.
- **No additional Python dependencies:** uses only what Open WebUI provides (`pydantic`, `starlette`, and `redis` for multi-worker push).
- **Multi-worker deployments:** SSE broadcasting works across workers automatically when `REDIS_URL` is set (which Open WebUI already uses for WebSocket relay). No additional configuration needed.

---

## License

[MIT](../LICENSE) © [@G30](https://openwebui.com/u/g30)

**Support:** If you love this tool, consider supporting [Open WebUI](https://github.com/open-webui) or [buying me a coffee](https://buymeacoffee.com/iamg30).
