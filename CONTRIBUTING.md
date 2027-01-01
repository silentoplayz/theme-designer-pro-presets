# Contributing to Theme Designer Pro Presets

Thank you for your interest in contributing! This repository is a **curated gallery** — every preset is reviewed for quality, performance, and visual impact before being accepted.

By participating, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 📋 Submission Checklist

Before submitting a PR, ensure your preset meets these requirements:

### Canvas FX Scripts

Every script follows the house standard in [`canvas-fx/README.md`](canvas-fx/README.md). In short:

- [ ] **Runs in the worker:** no `document`, `window`, `alert` or `localStorage` in the code
- [ ] **Handles** `init`, `resize` (with `dpr`), `theme`, `motion`, `layout`, and the pointer or `context` messages it uses
- [ ] **No heartbeat:** the engine ignores anything a script posts back
- [ ] **Follows the theme:** its own colors as defaults, the theme's when `FOLLOW_THEME` is on, recolored in place, no `'lighter'` on light themes
- [ ] **Fits behind a chat:** a transparent canvas, a calm band (`CENTER_CALM`, behind the switch `CALM_CHAT`, which starts off) centered on the chat column the engine reports in `column`, focal points in the margins between the column and the chat area's edges or in the bottom fifth, no flashes
- [ ] **Answers taps through `mousedown` only,** gently, since every click on the page reaches it
- [ ] **Cheap:** elapsed-time motion with `dt` clamped to 0.1 s, nothing allocated per frame, sprites instead of per-particle gradients
- [ ] **Respects reduced motion** and the screen's pixel ratio
- [ ] **WebGL:** premultiplied alpha, `webglcontextlost` handled, shader errors to `console.error`
- [ ] **A header** with `Title:` and a one-line `Description:`, and **at least 10 settings** as top-level constants with `(min-max)` ranges
- [ ] **4 to 14 KB,** never over 20 KB, with no external imports
- [ ] **Named under one category** in `scripts/theme-categories.js` (`FX_CATEGORIES`), unless its file name begins with `ascii_`

### Themes

- [ ] Exported as valid JSON from Theme Designer Pro, with a `name`, `description`, `author` and `version`
- [ ] Includes an `updateUrl` field set to the raw GitHub URL for the file:
  ```
  https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/themes/your_theme.json
  ```
- [ ] In a pull request, named under one category in `scripts/theme-categories.js`. After a submission through the form, a maintainer adds it
- [ ] **The same background on every page:** swapping pages doesn't change, move or fade what is behind the text
- [ ] **Both modes designed:** Dark and Light each read well, and neither is a copy of the other's colors
- [ ] **Palette from hue, chroma and lightness;** step overrides only where the generator can't get there
- [ ] **Custom CSS follows the CSS rules below**
- [ ] **A version bump on every change,** or nobody who installed the theme is offered the update. Updating replaces every mode, so say what changed in the description or the release notes
- [ ] Tested on both desktop and mobile viewports

### Custom CSS in Themes

The gallery ships no CSS presets: custom CSS is left to each user. A theme can still carry its own custom CSS, which follows these rules. CI fails on the first and on anything loaded from another address, and warns about blanket rules and about selectors that match nothing in current Open WebUI.

- [ ] **Style the rounded input pill, `#message-input-container`,** never `#chat-input-container`, the square box inside it
- [ ] **Leave the Surfaces layers' background and blur to the Surfaces tab.** It sets how see-through the sidebar, message input, tabs drawer, cards and panels, buttons, menus, tooltips and dialogs are, per theme and per mode. A preset adds what Surfaces can't, such as edges, accents, shapes and fonts
- [ ] **Recolor through the palette first.** Open WebUI's surfaces read its base scale, which the palette sets, so most of a look comes from the palette, and CSS adds only what the palette can't. To use a palette step in CSS, read `var(--color-base-*)` (`var(--color-gray-*)` still works). For accent colors, use `var(--tdp-accent)`, `var(--tdp-accent-2)` and `var(--tdp-accent-3)` instead of hex: every mode defines them, with the accents the theme sets in the **Core Palette** tab or the ones generated from its palette
- [ ] **Stable hooks only:** IDs such as `#sidebar`, `#message-input-container`, `#sidebar-chat-item`, classes such as `.chat-user`, `.chat-assistant`, `.markdown-prose`. No Tailwind utility classes as selectors, and none of the stale ones CI warns about
- [ ] **Keep Open WebUI's shapes:** the input is a pill, bubbles and cards are rounded; don't square them off or box text in
- [ ] **No blanket `input`, `textarea` or `*` rules,** which restyle every field in Settings and hide focus rings
- [ ] **No `!important` unless a rule of the designer's own has to be beaten.** Open WebUI's Tailwind classes sit in a cascade layer, so a preset's rules already win over them. Only the rules of its own `app.css`, such as those for `code`, `textarea`, `select` and links in messages, sit outside a layer: there your selector has to be at least as specific
- [ ] Works in light and dark, with readable contrast in both

### Gradient Presets

- [ ] One gradient per file, as valid JSON. The Gradient tab exports all your gradients in one file: copy yours out of its `gradient_presets` list
- [ ] Includes a descriptive `name` field
- [ ] Has a valid `type` (`linear`, `radial`, `conic` or `mesh`)
- [ ] Placed in the correct subdirectory based on motion and type (CI checks the motion)

---

## 📁 File Placement

```
canvas-fx/your_animation.js              # Canvas FX scripts
themes/your_theme.json                    # Theme presets
gradients/still/linear/your_gradient.json # Still linear gradient
gradients/animated/mesh/your_gradient.json # Animated mesh gradient
```

### Naming Convention

Use `lowercase_with_underscores` for all filenames:

```
starfield_warp.js
midnight_ocean.json
```

### Where Files Go

| Preset type | Directory | Format |
|---|---|---|
| Canvas FX animation | `canvas-fx/` | `.js` |
| Complete theme | `themes/` | `.json` |
| Still gradient | `gradients/still/{linear,mesh,radial,conic}/` | `.json` |
| Animated gradient | `gradients/animated/{linear,mesh,radial,conic}/` | `.json` |

---

## 🎨 Quality Standards

### Visual

- **First impression matters:** polished and intentional, never a tech demo
- **Quiet behind the chat:** people read over this for hours. The chat column stays calm; the motion lives at the edges
- **The theme's colors:** a script that follows the palette matches every theme it is paired with
- **Smooth motion:** elapsed-time movement, no jitter, organic easing

### Performance

- **Smooth on a mid-range laptop** (2020-era i5, integrated GPU), and nearly free while the page is hidden
- **Memory stable:** pools with hard caps, nothing allocated per frame
- **Efficient rendering:** sprites for glows, one reused `ImageData` for per-pixel work, a reduced render scale for soft shader effects

### Interactivity

- **Influence, not control:** the cursor nudges the scene and its effect fades when the cursor stops
- **Taps stay gentle:** every click on the page reaches the script, the Send button's included
- **Beautiful with no input at all:** most of its life is spent unattended

---

## 💬 Questions & Ideas First

Not sure if your idea fits, or stuck on something? Start in [Discussions](https://github.com/silentoplayz/theme-designer-pro-presets/discussions): [Q&A](https://github.com/silentoplayz/theme-designer-pro-presets/discussions/categories/q-a) for help, [Ideas](https://github.com/silentoplayz/theme-designer-pro-presets/discussions/categories/ideas) to float a preset concept before building it, and [Show and tell](https://github.com/silentoplayz/theme-designer-pro-presets/discussions/categories/show-and-tell) for finished setups. Keep Issues for bug reports and the submission forms.

---

## 🤖 Automated Theme Submission (Recommended)

The easiest way to submit a theme — **no git required**:

1. Export your theme from Theme Designer Pro: in the **Themes** tab, press **↓** (Export theme) on its card in the Theme Gallery
2. Open a [Theme Submission issue](https://github.com/silentoplayz/theme-designer-pro-presets/issues/new?template=theme-submission.yml)
3. Paste the JSON from the file and fill in the name, description and author credit. The theme's version, the Open WebUI version it was made on and its repository are optional: a field you leave empty takes what the JSON says
4. Submit. A bot validates it and opens a PR for you

The bot will comment on your issue with the result:
- **✅ Valid** — a PR is created and linked, ready for maintainer review, with a link that previews your theme in the [Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/)
- **❌ Invalid**: specific errors are listed. Edit the issue to fix them, then close and reopen it to run the bot again

The form is for new themes: the bot turns down a name whose file is in `themes/` already. To change a theme that is there, open a PR.

---

## 📜 License

Whatever you contribute, by a form or a pull request, you share under this repository's [MIT License](LICENSE). Contribute only what you made yourself or may share under it. If it builds on someone else's work, name them and keep their license notice in the file.

---

## 🔄 Curation Process

1. **Submit** — via the automated [Theme Submission form](https://github.com/silentoplayz/theme-designer-pro-presets/issues/new?template=theme-submission.yml), the [preset submission form](https://github.com/silentoplayz/theme-designer-pro-presets/issues/new?template=preset-submission.yml) for an animation or a gradient, or a manual PR
2. **Maintainer review** — checked for quality, performance, API compliance, and visual polish
3. **Testing** — verified in Theme Designer Pro on the latest Open WebUI version
4. **Merge** — accepted presets are added and bundles are regenerated automatically

### What Gets Rejected

- Scripts that lag or stutter
- Animations that look unfinished or like a tutorial exercise
- Duplicate concepts without meaningful differentiation
- Presets that break Open WebUI's UI
- Files with external dependencies or network requests

---

## 🛠️ Before You Push

Run validation locally to catch errors before CI:

```bash
npm install   # first time only — installs validation dependencies
npm run validate
```

`npm test` also runs the theme format check, the comparison of the previews with the designer and the event function's audit.

> **Important**: Do **not** rebuild bundles, manifest, or badges locally — CI handles all generated files automatically on push to `main`. Committing generated files locally causes merge conflicts.

---

## 📝 Settings Block Template

The designer shows each top-level constant in the banner as a slider, switch or color picker, and a `(min-max)` range in its comment sets the slider's range. [`canvas-fx/nebula_webgl.js`](canvas-fx/nebula_webgl.js) is a complete example.

```javascript
/**
 * Title: Your Animation Name
 * Description: One line on what it draws and how it responds.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const INTENSITY    = 0.8;        // how strongly it shows (0-1)
const SPEED        = 1;          // overall speed (0-3)
const CENTER_CALM  = 0.7;        // how much it fades behind the chat column, with Calm Chat on (0-1)
const CALM_CHAT    = false;      // the scene fades behind the chat, as strongly as Center calm says
const FOLLOW_THEME = true;       // take the colors from the theme's palette
const COLOR_A      = '#7aa2ff';  // main color when not following the theme
/* ──────────────────────────────────────────── */
```
