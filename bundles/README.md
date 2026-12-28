# Bundles

Pre-built import-ready JSON files generated from the individual presets in this repository. Import one into Theme Designer Pro to load all its presets at once.

## Available Bundles

| Bundle | Description |
|---|---|
| **`everything.json`** | **All presets combined: animations, themes and gradients in one import** |
| `canvas-fx-all.json` | All Canvas FX scripts |
| `themes-all.json` | All themes |
| `gradients-all.json` | All gradient presets |
| `gradients-still.json` | Static (non-animated) gradients only |
| `gradients-animated.json` | Animated gradients only |

## Usage

1. Download the bundle `.json` file you want
2. Open **Theme Designer Pro** in Open WebUI
3. In the **Themes** tab, choose **Import**, then **Import File**, and select the file. This dialog takes every bundle; the ones in the **Canvas FX** and **Gradient** tabs take only their own kind
4. All presets from the bundle are added to your galleries

You can also paste a bundle's GitHub address into the same dialog and choose **Load URL**. Both the raw file's address and the regular GitHub page's work.

## Regenerating

The [CI workflow](../.github/workflows/build-bundles.yml) builds all bundles again on every push to `main` that changes a preset, a schema or a script. To try a bundle before you push, build them yourself from the repo root, then discard the result with `git checkout bundles/`:

```bash
node scripts/build-bundles.js
```

> **Note**: Bundle files are checked into git so users can download them directly from GitHub without cloning the repo. Don't commit bundles you built locally: they cause merge conflicts on the next build.
