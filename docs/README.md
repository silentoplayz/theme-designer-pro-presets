# Theme Designer Pro website

The **[Theme Designer Pro website](https://silentoplayz.github.io/theme-designer-pro-presets/)**: a home page with a live demo and install steps, the **[Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/)**, where you design a theme in the browser and download it for the designer, the **[preset gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/)**, where you can search, filter and **live-preview** every theme, Canvas FX animation and gradient in this repository before importing it, and the **[documentation](https://silentoplayz.github.io/theme-designer-pro-presets/docs/)**. It's plain HTML, CSS and JavaScript, with no build step. The pages bring their own fonts, so nobody's visit reaches Google. The documentation loads `marked` and `DOMPurify` from cdnjs.

The [`deploy-pages.yml`](../.github/workflows/deploy-pages.yml) workflow publishes this directory to GitHub Pages after every successful bundle build, and on every push to `main` that touches `docs/`, `event-function/`, `launcher/`, `tools/` or the workflow itself. On the way it gives each script and stylesheet an address that changes with it ([`scripts/stamp-site.js`](../scripts/stamp-site.js)), so a browser never runs a page with old and new ones mixed.

---

## 🌐 Running the site locally

`fetch()` doesn't work over `file://`, so opening `index.html` by double-clicking it leaves the pages empty. Serve this `docs/` directory over HTTP instead, with whichever server you have, and open the URL it prints:

```bash
cd docs
python3 -m http.server 8000
# → http://localhost:8000
```

`npx serve .` and `php -S localhost:8000` work too.

> [!TIP]
> `catalog.json` is committed to the repo, so a fresh clone runs right away. You don't need to build anything first.

> [!NOTE]
> **Previews and the documentation need an internet connection.** Canvas FX scripts, themes, gradients and the documentation's Markdown load from this repository's `main` branch on `raw.githubusercontent.com`, not from your copy. On `localhost`, the Open WebUI logo inside the mock chat shows as a broken image: the browser won't let the sandboxed preview frame load anything from your own machine. It shows on the published site.

### Hard-refresh after editing

Browsers cache the scripts and the stylesheet hard. If a change doesn't show, hard-refresh with `Ctrl+Shift+R` (`Cmd+Shift+R` on a Mac).

---

## 🔄 Regenerating `catalog.json`

The home page, the Studio and the gallery draw from `catalog.json`, a list of every preset that [`scripts/build-catalog.js`](../scripts/build-catalog.js) builds. **CI rebuilds it** on every push to `main` that changes presets, schemas or scripts, so you don't normally edit it by hand.

To preview presets you just added, before you push:

```bash
# from the repo root
npm install          # first time only
npm run build:catalog
npm run build:badges  # the counts on the Home page
```

> [!WARNING]
> Don't commit a catalog you regenerated locally. CI regenerates it (and the bundles, manifest and badges) on push, and a local copy causes merge conflicts on the next build. Rebuild to test, then discard it with `git checkout docs/catalog.json docs/index.html README.md` before you commit.

---

## 📁 Files

| File | Purpose |
|---|---|
| `index.html` | The home page: live demo, features, install steps. Also forwards old gallery links (`/#canvasFx?q=…`) to the gallery. |
| `studio/index.html` | The Studio: a palette for each mode, a background made of a gradient, a Canvas FX animation or both, the gradient builder, the animation's own settings, Surfaces, a live preview, and a theme file to download or copy |
| `gallery/index.html` | The preset gallery: type tabs, categories of themes, search, sort, filters, the detail drawer and the full-screen preview |
| `docs/index.html` | The documentation: the repository's own Markdown files, with a table of contents and a search through all of them |
| `docs/start.md` | Its first page, from the install to a first theme |
| `404.html` | What GitHub Pages shows under an address that leads nowhere. Its links count from the site's folder, set in its `<base>` |
| `assets/site.css` | All styling for every page. `--zoom` makes the pages larger where there is room: 20% from 1536 px of width, in the Studio from 1920 |
| `assets/fonts.css`, `assets/fonts/` | The website's fonts, each with its license |
| `LICENSES.txt` | The licenses of what is by others: Open WebUI's code in the mock, and icons. A new file with code of Open WebUI says so in its first line, as the files in `assets/mock/` do |
| `assets/palette.js` | The site's own palette. Every color in `site.css` comes from one hue and one chroma, which the home page's sliders change and the browser remembers |
| `assets/engine.js` | The engine: the designer's palette math, gradients and Canvas FX, for cards and previews alike |
| `assets/preview.js` | The previews: the mock Open WebUI with its Settings, copied from a fresh 0.14.3, and the full-screen preview. The **Themes** tabs in those Settings are the designer itself, in `assets/mock/designer.js` |
| `assets/mock/gradient.js` | Gradients: the designer's math and limits, the short form they have in a link, and the builder in the Studio's panel |
| `assets/mock/designer.json` | The designer's page, taken out of the event function by `scripts/mock-designer.py`. GitHub does it after every push that changes the function |
| `assets/ui.js` | Pieces the pages share: theme thumbnails, gradient swatches, Canvas FX thumbnails, a picture that plays on hover, the install dialog, copying, the header |
| `assets/home.js` | The home page's demo, palette ramp and preset strips |
| `assets/studio.js` | The Studio's state, controls, animation settings, share links and export. Its theme file has the same shape as the designer's own export, so it imports like any other |
| `assets/gallery.js` | The gallery's featured theme (its animation runs by `world.js`), filtering, cards, drawer and shareable links. It loads the preview's scripts itself, after the cards: they are listed in its page as `text/later` |
| `assets/docs.js` | The list of Markdown files the documentation shows, how it draws them and their links, and the search |
| `catalog.json` | Generated list of every preset (see above) |
| `cards/` | The pictures on the cards of themes and animations, taken by [`scripts/render-cards.js`](../scripts/render-cards.js). The bundle build takes those of what is new or changed |
| `og-preview.png` | The image shown when someone shares a link to the site, drawn by [`scripts/render-og-image.js`](../scripts/render-og-image.js) from [`scripts/og-image.html`](../scripts/og-image.html). Its counts come from `catalog.json`, and the bundle build draws it again whenever they change. |

### Install links

**Install on my Open WebUI**, on gallery presets and in the Studio, opens the visitor's designer with an address ending in `#tdp-import=<kind>:<value>`. The visitor's Open WebUI address and whether to install to their own theme (`?scope=me`) or the instance theme are kept in this browser's `localStorage` under `tdp-install`, and nowhere else.

| Kind | Value | What the designer does (event function v1.11.0 or later) |
|---|---|---|
| `theme`, `bundle` | The preset's raw GitHub address | Opens the theme Import dialog with the address filled in |
| `canvas`, `css`, `gradient` | The preset's raw GitHub address | Opens that type's Import dialog with the address filled in |
| `json` | A Studio theme, as base64url UTF-8 JSON | Offers it like a pasted theme, with the Canvas FX warning when it has a script |

The visitor still chooses **Load URL** or confirms the import, so the designer's URL import valves apply. The Studio's **Submit to the gallery** opens the theme submission form with the name, author and JSON filled in from the address. When the JSON makes that address too long, it copies the JSON instead.

### Animation settings

The Studio reads the settings at the top of a Canvas FX script, either a `CONFIG` object (one line or many) or a block of constants, and shows each number as a slider, each `true`/`false` as a switch and each `'#rrggbb'` as a color. A range written in the setting's comment, such as `(0.5-3)`, sets the slider's range; without one it's sized from the default. A change rewrites only that value in the script, so the downloaded theme carries the tuned copy. Scripts that follow the theme's colors have a `FOLLOW_THEME` setting, and the preview passes them the palette the way the designer does, so they recolor as the sliders move.

### Studio links

The Studio opens with whatever a link hands it, so other pages can send a preset straight there:

```
studio/#preset=synthwave_1984.json     ← start from a theme
studio/#gradient=electric_aurora.json  ← use a gradient
studio/#gradient={"o":1,"a":20,…}       ← use one somebody made, as the home page demo sends
studio/#fx=firefly_meadow.js           ← use a Canvas FX script
studio/#h=200&c=40                     ← a hue and chroma, as the home page demo sends
studio/#preset=sapphire.json&surfaces=glass
                                       ← a look of Surfaces, alone or with any of these
studio/#s=…                            ← a whole design, from its share button
studio/#theme=https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/<commit>/themes/<file>.json
                                       ← a theme file in this repository, even one not in the gallery yet
```

A shared design carries its name and author, palette numbers, preset file names, any changed animation settings and Surfaces, and the colors and settings of a gradient somebody changed, never script text, so a link can only load scripts from this repository. A gradient out of a link is cleaned the way the designer cleans one out of a file. A `#theme=` link only opens raw files from this repository, too. The Theme Submission Bot puts one in its reply and in the pull request, pointing at the submission's commit, so the submitter and the reviewer can see the theme in every mode before it's merged. The link keeps working after the merge. Without a link, the Studio reopens the last design from this browser.

### Gallery links

The gallery keeps its state in the address, so any view can be shared:

```
gallery/#canvasFx?q=aurora&sort=newest
gallery/#themes?kind=Calm                    ← one category of themes
gallery/#themes?filter=canvas-fx
gallery/#themes?view=both                     ← pictures in Dark and Light, or view=light
gallery/#gradients?p=electric_aurora.json     ← opens that preset's details
```

---

## ✨ Live preview: how it works

The previews show how a preset looks **inside Open WebUI** without running the real app:

- **Themes** render on a mock of Open WebUI 0.14.3 that you can use: write in the chat, open its tabs, notes, workspace, calendar, channels and settings, and switch between Dark and Light, the two modes Open WebUI has. Nothing leaves the browser and no model runs, so its answers are written beforehand. A theme file holds OLED and Her too, for versions before 0.14.0. A preset that styles something the mock doesn't have has nothing to paint there.
- **Canvas FX** run in a real Web Worker on an `OffscreenCanvas`, the same way the designer runs them, with mouse and touch input passed in. There's deliberately **no fallback that runs them on the page itself**, so browsers without `OffscreenCanvas` see a notice instead. In the gallery, a script plays when you hover its card (or tap its play button), one at a time.
- **Gradients** use the designer's own math: intensity, linear, radial, conic, mesh and animation. `npm test` compares the two.
- The mock chat and the thumbnails that play on hover run in a sandboxed `<iframe>` with no origin of its own, and preset CSS can't break out of its `<style>` tag.

The home page's demo uses the same mock. Another theme, another mode and the sliders change the running mock instead of rebuilding it, and it stops its animation while it's scrolled out of view.

### Working on the mock

- `assets/preview.js` holds the chat, the sidebar and Settings, and builds the frame. Each page is a file in `assets/mock/`, on the framework in `core.js`, whose first lines explain it.
- The message box (`composer.js`) and Voice mode (`call.js`) follow Open WebUI's dev version of December 2026, commit `5a07623c`, the rest 0.14.3. Voice mode asks for no microphone and no camera: who calls is made up.
- The pages use Open WebUI's own markup and class names. Its rules for them are in `assets/mock/open-webui.js`, taken out of a running Open WebUI. After using a class for the first time, run `node scripts/mock-css.js http://address-of-an-open-webui`.
- The **Themes** tabs in Settings run the designer itself. `npm run build:designer` writes its page to `assets/mock/designer.json`, and `designer.js` puts it into a sandboxed frame and answers in place of the server. Saving, the gallery, scheduled themes and uploaded pictures work until the page is closed. What a change does to the theme goes to the page around the mock, and its changes come back. After a change to the function, run `npm run build:designer`. `npm test` fails until then.
- `surfaces.js` has the layers, looks and rules of Surfaces, for the mock and for the Studio's sidebar. `npm test` compares them with the event function. Where the mock's markup differs from Open WebUI's, add the place to `HERE`.
- `backgrounds.js` draws the pictures of the designer's **Backgrounds** tab. They stay in the mock: the downloaded theme and a shared link know nothing of them, because in the designer they aren't part of a theme either.
- `assets/mock/gradient.js` runs in the frame and on the page around it, so its `run` uses nothing but what it is given.
- A plain `<select>` is enough for a dropdown. `core.js` opens its list inside the frame and in the theme's colors, where the browser's own would lie over the page around it.
- What people find in it, such as the notes, small apps, skills, tools and the history of the channels, is one file each in [`assets/mock/contents/`](assets/mock/contents/README.md). Run `node scripts/mock-contents.js` after a change there. People copy from these files, so everything in them has to be true and work.
- Theme Designer Pro in Settings > Functions and its Launcher in the workspace's Tools show the code that is on `main` right now: the page loads it from GitHub when somebody opens it. Their versions and valves are packed by the same script, so run it after a change to either file, too. `npm test` fails until then.
- The pages are written as they look with every setting at its start. `assets/mock/display.js` has what Accessibility Mode changes in them, in one table, and `T.has('Notes')` tells a page what is switched off in Settings > Features.
- `node tests/mock/run.js` tries everything out in Chrome, and with `TEST_BROWSER=firefox` in Firefox. It needs `playwright-core`.

See [`../CONTRIBUTING.md`](../CONTRIBUTING.md) to submit presets that show up here.
