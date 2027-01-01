# Theme Designer Pro

[![Build Bundles](https://github.com/silentoplayz/theme-designer-pro-presets/actions/workflows/build-bundles.yml/badge.svg)](https://github.com/silentoplayz/theme-designer-pro-presets/actions/workflows/build-bundles.yml)
![Canvas FX](https://img.shields.io/badge/Canvas_FX-137_animations-blue)
![Themes](https://img.shields.io/badge/Themes-133_themes-green)
![Gradients](https://img.shields.io/badge/Gradients-44_presets-orange)

Theme Designer Pro themes your whole [Open WebUI](https://github.com/open-webui/open-webui): a palette built from one hue, animated Canvas FX backgrounds, gradients and custom CSS. Admins set the theme every user sees, and each user can have a theme of their own. This repository holds Theme Designer Pro itself and its community presets.

**[Website](https://silentoplayz.github.io/theme-designer-pro-presets/)** · **[Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/)** · **[Preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/)** · **[Documentation](event-function/README.md)** · **[Discussions](https://github.com/silentoplayz/theme-designer-pro-presets/discussions)**

[![Theme Designer Pro: a theme designer inside Open WebUI](docs/og-preview.png)](https://silentoplayz.github.io/theme-designer-pro-presets/)

I make Theme Designer Pro in my spare time, and it's free for everyone. If it makes your Open WebUI nicer to look at, you can [buy me a coffee](https://buymeacoffee.com/iamg30). ☕

---

## ✨ Start here

| I want to… | Go to |
|---|---|
| Theme my Open WebUI | [Install the event function](#-install) |
| Design a theme without installing anything yet | The [Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/), which designs in your browser, tunes an animation's own settings, and downloads a theme file the designer imports |
| Find a ready-made look | The [preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/), with a live preview of every theme, animation and gradient |
| Change my theme from a chat | The [Launcher Tool](launcher/README.md) |
| Share a preset I made | **Submit to the gallery** in the Studio or the [theme submission form](https://github.com/silentoplayz/theme-designer-pro-presets/issues/new?template=theme-submission.yml) for a theme, the [preset submission form](https://github.com/silentoplayz/theme-designer-pro-presets/issues/new?template=preset-submission.yml) for an animation or a gradient, or [Contributing](CONTRIBUTING.md) |
| Ask a question or suggest an idea | [Discussions](https://github.com/silentoplayz/theme-designer-pro-presets/discussions): [Q&A](https://github.com/silentoplayz/theme-designer-pro-presets/discussions/categories/q-a), [Show and tell](https://github.com/silentoplayz/theme-designer-pro-presets/discussions/6) or [Ideas](https://github.com/silentoplayz/theme-designer-pro-presets/discussions/7). Bugs go to [Issues](https://github.com/silentoplayz/theme-designer-pro-presets/issues). |

---

## 🚀 Install

Theme Designer Pro is an event function for **Open WebUI v0.14.0 or later**. For Open WebUI 0.13 there is [version 1.29.4](https://github.com/silentoplayz/theme-designer-pro-presets/blob/4d0b494/event-function/theme_designer_pro_event.py).

1. **Add the event function.** Get it from [its community page](https://openwebui.com/posts/b44c56ec-1fbd-4b42-9787-2a4facd5f047), or create a function and paste in [`event-function/theme_designer_pro_event.py`](event-function/theme_designer_pro_event.py): **Settings > Functions > Create**.
2. **Turn it on** in the Functions list.
3. **Open the designer.** In **Settings**, choose the **Themes** tab after the admin **Interface** tab, or go to `/api/v1/theme-designer` for the full-screen designer. The **Themes** tab further up is for a theme of your own.

Every user gets a **Themes** tab in their own Settings too, for a theme that only they see. To keep everyone on the instance theme, turn off the event function's **Allow Personal Themes** valve.

> [!WARNING]
> **Behind a reverse proxy or a CDN?** Open pages get theme changes over a live connection, `/api/v1/theme-designer/events`, which must not be buffered. nginx doesn't buffer it, unless `proxy_ignore_headers` drops the `X-Accel-Buffering: no` the function sends. If something in between does, turn buffering off there (`proxy_buffering off;` in nginx). Until then an open page sees a change only after a reload, or when its tab comes back to the front.

The [event function's README](event-function/README.md) covers every feature, valve and setting.

---

## 📥 Importing presets

The quickest way: choose **Install on my Open WebUI** on any preset in the [gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/) or any theme in the [Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/). The first time, tell the site your Open WebUI address. It then opens your designer with the import ready, and you confirm it there.

By hand: every preset in the gallery has an import link. In Theme Designer Pro, open the **Import** dialog in the tab for that kind of preset (**Themes**, **Canvas FX** or **Gradient**), paste the link and choose **Load URL**. A regular GitHub page link works too: the designer turns it into the raw file link.

You can also drop any `.js` or `.json` file from this repository (an animation, a theme, a gradient or a bundle) anywhere on the designer, and it goes to the right gallery.

### Everything at once

Paste this link into the **Import** dialog in the **Themes** tab to get every animation, theme and gradient in one go (the Import dialogs in the other tabs take only their own kind):

```
https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/bundles/everything.json
```

### One kind at a time

| Bundle in [`bundles/`](bundles/) | Contains |
|---|---|
| **`everything.json`** | **Every preset: all Canvas FX scripts, themes and gradients** |
| `canvas-fx-all.json` | All Canvas FX scripts |
| `themes-all.json` | All themes |
| `gradients-all.json` | All gradients |
| `gradients-still.json` | Gradients that don't move |
| `gradients-animated.json` | Gradients that drift |

### One preset at a time

- **Canvas FX:** Canvas FX tab > Import, with a `.js` file from [`canvas-fx/`](canvas-fx/)
- **Themes:** Themes tab > Import, with a `.json` file from [`themes/`](themes/)
- **Gradients:** Gradient tab > Import, with a `.json` file from [`gradients/`](gradients/)

---

## 📁 What's in this repository

### The plugins

| Folder | What it is |
|---|---|
| [`event-function/`](event-function/) | **Theme Designer Pro**, the event function. The maintained version: the instance theme, personal themes, the designer in Settings, and live updates to every open page. Themes are served through Open WebUI's shared `/static/loader.js` and `/static/custom.css`, so it works alongside other plugins and adds nothing to the frontend build (it only removes the blocks that versions up to v1.6.2 wrote into `index.html`). |
| [`skills/`](skills/) | **Open WebUI skills**: `theme-designer-pro` teaches a chat model to design a whole theme with the Launcher, and to write a new Canvas FX animation when the catalog has nothing that fits. Import it from **Workspace > Skills**. |
| [`launcher/`](launcher/) | **Theme Designer Pro Launcher**, a companion Tool. It turns a description such as _"make my chat a koi pond"_ into a whole theme, with an animated background from this repository's catalog or a new one the chat model writes, and shows it in the chat as a card with a live preview and **Apply**. It also opens the designer inside a chat when asked. It needs the event function (v1.17.0 or later, and v1.18.0 or later to apply an animation the model wrote), and **iframe Sandbox Allow Same Origin** turned on in each user's **Settings > Preferences** (**Settings > Interface** before Open WebUI 0.14.0). |
| [`tools/`](tools/) | **Theme Designer Pro Tool**, the original chat-based version, which kept themes in one browser. **Legacy:** it gets no more updates, and the event function covers what it did. |

### The presets

| Folder | What's in it |
|---|---|
| [`themes/`](themes/) | Complete themes as `.json`: a palette and settings for each mode (Dark, OLED, Light and Her), with any Canvas FX, gradient and custom CSS they use. Each has an `updateUrl`, so the designer can check it for updates. |
| [`canvas-fx/`](canvas-fx/) | Animations as standalone `.js` files. They run behind the interface in a Web Worker on an OffscreenCanvas (or on the page itself when the browser can't, or the script uses `document`), and each has settings at its top that you can tune with sliders, switches and color pickers, in the designer and in the Studio. All of them draw in the theme's colors, except most of the ASCII scenes, which have colors of their own. |
| [`gradients/`](gradients/) | Gradient presets (linear, radial, conic or mesh), sorted by motion (`still/`, `animated/`) and then by type (`linear/`, `radial/`, `mesh/`). |
| [`bundles/`](bundles/) | The presets combined into single files for one import each. Built by CI; see [`bundles/README.md`](bundles/README.md). |

### Everything else

| Path | What it is |
|---|---|
| [`docs/`](docs/) | The [website](https://silentoplayz.github.io/theme-designer-pro-presets/): the home page, the Studio, the preset gallery and the documentation. [`docs/README.md`](docs/README.md) says how to run it locally. |
| [`manifest.json`](manifest.json) | Every theme with its current version and update link, so the designer can check all themes for updates in one request, and the newest event function, for the notice in its designer. Built by CI. |
| [`schemas/`](schemas/) | JSON schemas for themes, gradients, the Canvas FX and everything bundles, the manifest and the designer's CSS backups, and [`theme-format.md`](schemas/theme-format.md), the written spec of the theme format. |
| [`scripts/`](scripts/) | Validation, the build scripts CI runs, the submission bot's scripts, tools that split the designer's export files into presets, and one that prints a map of the event function's file. [`scripts/README.md`](scripts/README.md) describes each one. |
| [`tests/`](tests/) | End-to-end tests of the event function and the Launcher on a throwaway Open WebUI in headless Chrome, checks of the event function that need no Open WebUI, a harness that screenshots and measures one Canvas FX script, a comparison of the website's and the Launcher's previews with the designer, and the check that the theme format's spec, schema, designer and Studio agree. |
| [`.github/`](.github/) | Issue forms (bug report, preset and theme submissions), the pull request template, the security policy, and the workflows below. |

---

## ⚙️ How the repository runs itself

Four [GitHub Actions workflows](.github/workflows/) validate presets, build the generated files, process submissions, test the event function and publish the website.

### Validate & Build Bundles ([`build-bundles.yml`](.github/workflows/build-bundles.yml))

Runs on pushes to `main` that change a preset or a script: `.js` in `canvas-fx/`, `.json` in `themes/`, `gradients/` or `schemas/`, `.js` in `scripts/`, or `scripts/og-image.html`. Edits to documentation don't start it.

1. **Validate.** [`scripts/validate.js`](scripts/validate.js) checks every preset against its schema and these rules:
   - **Canvas FX:** the [house standard](canvas-fx/README.md): `init` and `resize` cases, no DOM access, no heartbeat, nothing loaded from the network, WebGL context loss handled, with warnings for no `theme` or `layout` case, no `requestAnimationFrame` loop, `'lighter'` drawing without a light theme check, a Description over more than one line, or more than 20 KB
   - **CSS** (every theme's custom CSS, in each mode): no rule on `#chat-input-container`, the square box inside the rounded input, and nothing loaded from another address, with warnings for selectors that match nothing in current Open WebUI and for blanket `input`, `textarea` or `*` rules
   - **Themes:** a `name` no other theme uses, an `updateUrl` that matches the file's raw GitHub link, Dark and Light modes, valid OKLCH color fields, and no Canvas FX script that uses the page, `eval` or `Function`
   - **Gradients:** the type, the stops (or mesh points), and the right folder, `still/` or `animated/`
   - **Bundles:** flags that match what each bundle contains
   - **Skills:** Open WebUI's frontmatter rules, examples that still match the `canvas-fx/` scripts they copy, templates that meet the house standard, and no symbolic links
   - **Manifest:** `manifest.json` against its schema
2. **Build** the bundles, `manifest.json`, the preset counts in this README's badges and on the website's Home page, `docs/catalog.json` (the list the website draws from), the pictures of new and changed themes and animations in `docs/cards`, and `docs/og-preview.png` (the site's link-preview image, drawn again only when the gallery's counts or its template change).
3. **Commit** the generated files when anything changed.

On pull requests that change a `.js` file in `canvas-fx/` or a `.json` file in `themes/` or `gradients/`, only the validation step runs, so contributors see right away whether their presets are formatted correctly.

### Theme Submission Bot ([`theme-submission.yml`](.github/workflows/theme-submission.yml))

Runs when someone opens a [theme submission](https://github.com/silentoplayz/theme-designer-pro-presets/issues/new?template=theme-submission.yml) issue, and again when it's reopened after an edit. It takes the theme JSON from the issue, holds it to the rules above for a theme and its CSS, and then either comments with what to fix or runs the full validation, screenshots the theme in each of its modes, and opens a pull request with the theme, the screenshots and a link that opens it in the Studio. Anyone can submit a theme this way without using git; see [CONTRIBUTING.md](CONTRIBUTING.md).

### Event Function Tests ([`event-function-tests.yml`](.github/workflows/event-function-tests.yml))

Runs on pushes to `main` and on pull requests that change `event-function/`, `tests/`, the theme schema or spec, the Studio's code, the website's preview or docs page, the submission bot or the Launcher, every Monday, and when started by hand. It checks that the theme format's spec, schema, designer and Studio agree ([`tests/theme-format/check.js`](tests/theme-format/check.js)), and that the website's preview and the Launcher's card show the designer's own colors and gradients ([`tests/previews/`](tests/previews/)), gives the submission bot themes as people send them ([`tests/scripts/check.js`](tests/scripts/check.js)), then installs the event function on a throwaway Open WebUI, the `main` image (the latest release), v0.14.0 and `dev`, where a failure only warns, and drives real pages in headless Chrome ([`tests/event-function/e2e.js`](tests/event-function/e2e.js)). The weekly run catches a new Open WebUI release that breaks the function even when nothing here changed.

### Deploy to GitHub Pages ([`deploy-pages.yml`](.github/workflows/deploy-pages.yml))

Publishes [`docs/`](docs/) as the [website](https://silentoplayz.github.io/theme-designer-pro-presets/). It runs after a successful build, so the site always has the latest catalog, and on any push that changes `docs/`, `event-function/`, `launcher/`, `tools/` or the workflow file itself. Only one deployment runs at a time, and a newer one cancels an older one.

### Checking presets locally

```bash
npm install
npm test
```

`npm test` runs `scripts/validate.js`, the check of the submission bot, the theme format check, the comparison of the previews with the designer and the event function's audit. `npm run validate` runs the validation alone.

> [!NOTE]
> Don't commit files you built locally. CI builds the bundles, manifest, badges, catalog and link-preview image on push, and a local copy causes merge conflicts on the next build. Run the build scripts to test if you need to, then discard what they changed before you commit.

---

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to submit presets, the quality bar, and how presets are reviewed. Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## 📜 License

[MIT](LICENSE). Free to use, change and share.

Some parts are by others and keep their own license: the mock Open WebUI on the website contains code of Open WebUI, and the website also uses fonts and icons by others. [docs/LICENSES.txt](docs/LICENSES.txt) lists them. The event function contains two blocks by Classic298, with their license above them, and animations based on someone's work name it at their top.

Theme Designer Pro is a community project and not an official product of Open WebUI Inc.
