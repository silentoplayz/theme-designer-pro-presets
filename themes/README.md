# Themes

Complete theme configurations for Theme Designer Pro. Each `.json` file is a full theme with a palette and settings for each mode (Dark, Light, OLED and Her) and any gradient, custom CSS, Canvas FX and Surfaces settings it uses.

## Importing

- **File**: Themes tab → Import (upload icon) → Import File → select a `.json` file
- **URL**: Themes tab → Import → paste a raw URL → Load URL
- **Drag & drop**: Drag any `.json` theme file onto the Theme Designer Pro interface
- **Bulk**: Import `bundles/themes-all.json` or `bundles/everything.json` for all at once

## File Format

Each theme JSON contains:

| Field | Description |
|---|---|
| `name` | Display name |
| `dark`, `light` | Per-mode configurations, **both required** |
| `oled`, `her` | Optional. Without `oled`, OLED is Dark with a lightness of 0; without `her`, Her is the same as Light |
| `description`, `author`, `version` | Optional metadata |
| `repositoryUrl`, `targetVersion` | Optional: the source repository's URL, and the Open WebUI version the theme is made for |
| `updateUrl` | **Required** in this repository: the file's raw GitHub URL, where the designer looks for a newer version to offer |

Each mode object includes OKLCH color values (`h`, `c`, `l`), `overrides` for single palette steps, `customCSS`, `canvasScript`, the gradient and Surfaces settings, and the switches that turn each part on.

[`schemas/theme-format.md`](../schemas/theme-format.md) is the full specification: every field, its default, and how a reader fills in what a file leaves out. [`schemas/theme.schema.json`](../schemas/theme.schema.json) checks a file against it.
