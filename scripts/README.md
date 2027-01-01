# Scripts

Build, validation, and manifest tooling for the Theme Designer Pro presets.

| Script | Purpose |
|---|---|
| `build-bundles.js` | Regenerate all import-ready bundles from individual presets |
| `build-catalog.js` | Generate `docs/catalog.json` for the GitHub Pages preset gallery |
| `build-manifest.js` | Generate `manifest.json` for bulk theme update checking |
| `extract-curated.js` | Generate theme JSON files from the legacy Tool's 8 curated presets |
| `extract-presets.js` | Split bulk export files into individual preset files |
| `map-function.py` | Print a map of the event function's file: its parts, and the scripts and pages in them, with their line numbers |
| `mock-designer.py` | Take the designer's page out of the event function, for the website's mock Open WebUI (used by CI). Needs no package |
| `process-submission.js` | Process GitHub Issue theme submissions (used by CI) |
| `render-previews.js` | Screenshot a theme on the site's mock Open WebUI, one image in Dark and one in Light (used by CI) |
| `render-og-image.js` | Draw the site's link-preview image with the gallery's current counts (used by CI) |
| `render-cards.js` | Photograph the themes and animations for their cards in the gallery (used by CI) |
| `card-pictures.js` | What those pictures are called, for `render-cards.js` and `build-catalog.js` |
| `stamp-site.js` | Give the website's scripts and styles addresses that change with their content (used by CI) |
| `update-badges.js` | Update the preset counts in the badges of `README.md` and on the website's Home page |
| `canvas-script.js` | What a Canvas FX script's source says about it, for `build-catalog.js` and `checks.js`. Needs no package |
| `theme-categories.js` | The gallery's categories, and which theme or animation is in which. Add a new one here |
| `checks.js` | The rules for a theme, a script and custom CSS, for `validate.js` and `process-submission.js` |
| `validate.js` | Validate all preset files against JSON schemas (via Ajv) and quality rules |

---

## `extract-presets.js`

Splits Theme Designer Pro bulk export files into individual preset files, ready for curation.

### Why

Theme Designer Pro exports everything in bulk: a single JSON file containing all your Canvas FX scripts or themes. This script breaks those bulk files apart into individual files so you can review, rename, and curate them before committing to the gallery.

### Usage

```bash
node scripts/extract-presets.js <path-to-exports-directory> [--force]
```

### Arguments

| Argument | Required | Description |
|---|---|---|
| `<path>` | Yes | Path to the directory containing your Theme Designer Pro export files |
| `--force` | No | Overwrite existing files (by default, existing files are skipped) |

### What It Looks For

The script scans the given directory for these filename patterns:

| File Pattern | Extracts To | Format |
|---|---|---|
| `owui-canvas-backup-*.json` | `canvas-fx/*.js` | Raw JavaScript (the script source code) |
| `owui-themes-backup-*.json` | `themes/*.json` | JSON with full theme config (all modes) |

### Filename Generation

Display names are converted to filesystem-safe filenames:

| Display Name | Generated Filename |
|---|---|
| `Rosé Pine` | `rose_pine` |
| `NEO-TACTICAL // ARCHIVE 01` | `neo_tactical_archive_01` |
| `02: Aetheric Flow (Vector)` | `02_aetheric_flow_vector` |
| `@h4nn1b4l Custom CSS` | `h4nn1b4l_custom_css` |

**Rules applied:**
1. Unicode normalization — accented characters become ASCII equivalents (`é` → `e`)
2. `//` separators are removed
3. All remaining non-alphanumeric characters become spaces
4. Spaces collapse into single underscores
5. Truncated to 60 characters max
6. Duplicate names get `_2`, `_3`, etc. appended

### Example

```bash
# Extract from your exports directory
node scripts/extract-presets.js ~/exports/theme-designer-pro/

# Output:
# 📦 Canvas FX: owui-canvas-backup-2026-05-06.json
#    Found 17 presets
#
#   ✓ Tactical Liquid Grid: tactical_liquid_grid.js (2.6 KB)
#   ✓ The Genesis Lattice: the_genesis_lattice.js (8.9 KB)
#   ...
#
# 🎭 Themes: owui-themes-backup-2026-05-06.json
#    Found 24 themes
#   ...
#
# ──────────────────────────────────────────────────
# Extracted: 52 files
#
# Filename mapping:
#   "Tactical Liquid Grid" → canvas-fx/tactical_liquid_grid.js
#   ...
```

### After Extraction

1. **Review the files** — check the filename mapping printed at the end
2. **Rename anything** you don't like — the generated names are a starting point
3. **Delete presets** you don't want in the gallery
4. **Give each theme its `updateUrl`**, the raw GitHub address its file will have
5. **Validate**: `npm run validate`
6. **Commit and push the presets** when you're happy with the curation. CI builds the bundles, manifest, badges and catalog, so don't commit those

---

## `extract-curated.js`

Generates theme JSON files from the 8 curated presets of the [legacy Tool](../tools/). The script has its own copy of them.

### Usage

```bash
node scripts/extract-curated.js [--force]
```

### Arguments

| Argument | Required | Description |
|---|---|---|
| `--force` | No | Overwrite existing theme files (by default, existing files are skipped) |

Each curated preset (Midnight, Emerald, Amber, Amethyst, Ruby, Sapphire, Topaz, Obsidian) generates a complete theme file in `themes/` with all 4 modes and gradient configuration. Five of them (Emerald, Amethyst, Ruby, Sapphire and Obsidian) are in the gallery with newer designs, which `--force` replaces with the old ones.

---

## `build-bundles.js`

Scans all preset directories and generates combined import-ready JSON bundles in `bundles/`.

### Usage

```bash
npm run build
# or: node scripts/build-bundles.js
```

### What It Generates

| Bundle | Source | Description |
|---|---|---|
| `everything.json` | All directories | All preset types in one import |
| `canvas-fx-all.json` | `canvas-fx/*.js` | All Canvas FX animations |
| `gradients-all.json` | `gradients/**/*.json` | All gradients (recursive) |
| `gradients-still.json` | `gradients/still/**/*.json` | Static gradients only |
| `gradients-animated.json` | `gradients/animated/**/*.json` | Animated gradients only |
| `themes-all.json` | `themes/*.json` | All themes |

Bundles are checked into git so users can download them directly from GitHub without cloning.

### When To Run

The [CI workflow](../.github/workflows/build-bundles.yml) runs this on every push to `main` that changes a preset, a schema or a script. Run it yourself only to try a bundle before you push, then discard the result: a bundle you commit causes merge conflicts on the next build.

---

## `validate.js`

Validates all preset files against the repository's quality and schema rules. Used by CI to gate merges.

### Usage

```bash
npm run validate
# or: node scripts/validate.js
```

> **Prerequisite**: Run `npm install` first to install the Ajv schema validation dependency.

### What It Checks

| Category | Hard Errors | Warnings |
|---|---|---|
| Canvas FX | Missing `onmessage` handler or `init`/`resize` case, DOM access (`document`, `window`, `localStorage`, `alert`), a heartbeat, a request to the network, WebGL without `webglcontextlost` | No theme support, no `layout` case, no `requestAnimationFrame` loop, `'lighter'` without a light-theme check, a multi-line Description, over 20 KB |
| CSS (every theme's custom CSS, in each mode that has it on) | A rule on `#chat-input-container`, anything loaded from another address | Selectors that match nothing in current Open WebUI, blanket `input`, `textarea` or `*` rules |
| Themes | Invalid JSON, a `name` that is missing or that another theme has, an `updateUrl` that is missing or isn't the file's raw GitHub address, missing `dark`/`light` modes, OKLCH `h`/`c`/`l` fields (via JSON Schema), a Canvas FX script that uses the page (`document`, `window`, `localStorage`, `alert`), `eval` or `Function` | Missing `description`, `author` or `version` |
| Gradients | Invalid JSON, missing `name`/`type`, invalid type, not in `still/` or `animated/` as its `animation` says, missing stops/meshPoints | — |
| Bundles | Invalid JSON, backup flag without matching array, `everything.json` or `canvas-fx-all.json` against its schema | An array without its backup flag |
| Skills | Open WebUI's frontmatter rules, an example that no longer matches the `canvas-fx/` script it copies, a template that breaks the Canvas FX rules above, symbolic links | The Canvas FX warnings above, for a template |
| Manifest | Invalid JSON, `manifest.json` against its schema | None |

Exits with code `1` if any hard errors are found. Warnings are printed but don't fail the build.

---

## `build-manifest.js`

Generates a centralized `manifest.json` listing every theme with its version, author, and update URL, and the newest event function. Used by Theme Designer Pro's bulk update checker to compare versions in a single fetch.

### Usage

```bash
npm run build:manifest
# or: node scripts/build-manifest.js
```

### What It Generates

A `manifest.json` at the repo root with this structure:

```json
{
  "manifestVersion": "1.0",
  "generated": "2026-06-16T12:00:00.000Z",
  "manifestUrl": "https://raw.githubusercontent.com/silentoplayz/.../manifest.json",
  "function": {
    "version": "1.30.0",
    "date": "2026-12-30",
    "code": "242fe784a3e1275b",
    "earlier": ["42105cae8b98dc21"]
  },
  "themes": {
    "sovereign": {
      "name": "Sovereign",
      "version": "1.0.0",
      "updateUrl": "https://raw.githubusercontent.com/silentoplayz/.../themes/sovereign.json",
      "file": "themes/sovereign.json"
    }
  }
}
```

Themes without a `version` field default to `"0.0.0"`. Empty `author` and `description` fields are omitted for cleaner output. `generated` stays as it was when nothing changed.

`function` lets the designer tell admins that a newer version is out. `code` is the start of the file's SHA-256, and `earlier` has those of the files published before under the same version number, from the git history. A copy whose code is in neither was edited by somebody, and hears only of a higher version number.

---

## `process-submission.js`

Parses a GitHub Issue body (from the `theme-submission` issue template), extracts the embedded theme JSON, generates a clean filename, sets `updateUrl`, takes the name, author, description, `version`, `targetVersion` and `repositoryUrl` from the form (an empty field leaves what the JSON says), and writes the theme file to `themes/`.

Before it writes anything, the theme has to pass what `validate.js` checks in every theme, with a name that no theme in the gallery has. Otherwise it writes nothing, and the workflow answers in the issue with what to fix. A name without a letter from a to z or a digit gives the file `theme_<issue number>.json`.

This script is called automatically by the [`theme-submission.yml`](../.github/workflows/theme-submission.yml) GitHub Actions workflow — it is not intended to be run manually.

### Environment Variables

| Variable | Description |
|---|---|
| `ISSUE_BODY` | The raw GitHub Issue body markdown |
| `ISSUE_NUMBER` | The issue number (for PR references) |
| `ISSUE_AUTHOR` | The GitHub username who opened the issue |

### Outputs

Writes to `$GITHUB_OUTPUT`:

| Output | Description |
|---|---|
| `result` | `success` or `failure` |
| `filename` | The generated filename (on success) |
| `theme_name` | The theme's display name (on success) |
| `modes` | Comma-separated list of modes included (on success) |
| `size` | File size in KB (on success) |
| `errors` | Newline-separated error messages (on failure) |
| `warnings` | Newline-separated warning messages (on success, if any) |

---

## `render-previews.js`

Opens a theme in the site's Studio (`docs/studio/`) in headless Chrome and saves a screenshot of the mock Open WebUI for each mode the theme defines, after giving any Canvas FX script a few seconds to draw. The submission bot runs it so the PR and the issue show the theme without anyone opening the preview link.

The workflow pushes the screenshots to the `submission-previews` branch, in a folder named after the issue, and links them by commit, so `main` never carries the images.

### Usage

```bash
npm install --no-save playwright-core@1.56.1
node scripts/render-previews.js themes/koi_pond.json previews/
node scripts/render-previews.js --markdown <base-url> previews/
```

The first command writes `dark.png`, `oled.png`, `light.png` and `her.png` (for the modes present). The second prints a Markdown table of those images under `<base-url>`. It needs Google Chrome installed, which GitHub's Ubuntu runners have. WebGL scripts draw through SwiftShader.

---

## `update-badges.js`

Counts all presets and writes the current numbers into the shields.io badge URLs in `README.md` and into the website's Home page (`docs/index.html`, each element with `data-count`). The page is served with these numbers and doesn't count again in the browser.

### Usage

```bash
npm run build:badges
# or: node scripts/update-badges.js
```

Prints the counts, then `✅ README badges updated`, or `ℹ️  Badges already up to date` when nothing changed, and the same for the Home page.

---

## `build-catalog.js`

Scans all preset directories and generates a comprehensive `docs/catalog.json` used by the [Theme Designer Pro website](https://silentoplayz.github.io/theme-designer-pro-presets/): the gallery, the home page and the Studio.

### Usage

```bash
npm run build:catalog
# or: node scripts/build-catalog.js
```

### What It Generates

A single `docs/catalog.json` containing metadata for every preset in the repository:

| Section | Data Included |
|---|---|
| `themes` | Name, description, author, version, per-mode OKLCH colors, the gray steps a theme sets itself, feature flags (CSS, FX, gradient, overrides), import URL |
| `canvasFx` | Name (from JSDoc `Title:` or filename), description, whether it draws in the theme's colors, import URL |
| `gradients` | Name, type (linear/radial/conic/mesh), animated flag, color stops, and the angle, intensity, speed, radial and mesh settings the site needs to draw it exactly, import URL |
| `bundles` | Name, description, import URL |

Each entry also has its file and the date it was added. CI rebuilds the catalog on every push to `main` that changes a preset, a schema or a script. The static site in `docs/` fetches this file at runtime to draw the gallery, the home page's preset strips and the Studio's pickers.

---

## `stamp-site.js`

Adds a short hash of each script's and stylesheet's content to its address in the website's pages, as in `assets/ui.js?v=1a2b3c4d`. GitHub Pages lets a browser keep every file for ten minutes, each on its own, so right after an update a page could run a new script beside an old one, and its preview broke until the next reload.

The deployment runs it on its own copy of `docs/`. The pages in the repository stay without stamps, so don't run it on `docs/` itself.

### Usage

```bash
node scripts/stamp-site.js <folder of the website>
```

It stops with an error when a page names a script or a stylesheet that isn't there.

---

## `render-cards.js`

Photographs every theme in Dark and in Light on the website's mock Open WebUI, for its card in the gallery. A theme with an animation or a gradient is shown on an empty start page, any other on a chat with the sidebar.

The pictures are in `docs/cards`, named after the theme, the mode and a hash of the mode's settings. So only new and changed themes are photographed, and pictures no theme needs any more are deleted. `build-catalog.js` lists the pictures it finds, so run this before it. A card without a picture gets a sketch in its colors. The bundle build runs it on every push to `main` that changes the gallery.

An animation is photographed alone, in Dark: `fx-<script>-<hash>-x<strength>.webp`, with a hash of its code. Most are quiet, for behind a chat, and would be black on a card, so the script measures how far each is from the empty page and draws it up to six times as strong. The card plays it with the same strength, colors and size, which `catalog.json` tells it. The full-screen preview shows it as it is. A script whose scene is arranged around the chat is named in `isAroundChat` (`card-pictures.js`).

### Usage

```bash
npm install --no-save playwright-core@1.56.1
npm run build:cards
# or: node scripts/render-cards.js [--force] [--only=<part of a file name>]
```

`--force` photographs them all again, for a change to the mock. `CARDS_AT_ONCE=8` in the environment takes more than three at once, and `CARDS_GPU=1` lets Chrome use the graphics card. It needs Google Chrome installed, which GitHub's Ubuntu runners have.

---

## `render-og-image.js`

Draws `docs/og-preview.png`, the image shown when someone shares a link to the site, from [`og-image.html`](og-image.html) in headless Chrome. The template paints a canvas with the site's own palette code, and its chips count the gallery's Canvas FX, themes and gradients from `docs/catalog.json`, so run it after `build-catalog.js`.

The image is stamped with what it shows, the chips and a hash of the template, in a PNG text chunk. It's drawn again only when either changes, so a run with nothing new writes nothing and starts no browser. The bundle build runs it on every push to `main` that changes the gallery.

### Usage

```bash
npm install --no-save playwright-core@1.56.1
npm run build:og
# or: node scripts/render-og-image.js [--force]
```

`--force` draws it even when nothing changed, for an edit to the site's colors or fonts that the template picks up without changing. It needs Google Chrome installed, which GitHub's Ubuntu runners have. The fonts are the website's own.
