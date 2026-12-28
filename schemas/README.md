# Schemas

JSON Schema definitions (draft-07) describing the data formats used by Theme Designer Pro presets.

The theme format also has a written spec, [`theme-format.md`](theme-format.md): every field, its default, how a reader fills in what a file leaves out, and how the format is versioned.

## Available Schemas

| Schema | Describes |
|---|---|
| `theme.schema.json` | Individual theme preset: for each mode its OKLCH colors, accents, overrides, CSS, Canvas FX, gradient and Surfaces settings, and where each shows |
| `canvas-preset.schema.json` | Canvas FX backup bundle (`isCanvasBackup` format) |
| `css-preset.schema.json` | The designer's own CSS backup files (`isCssBackup` format); the gallery ships no CSS presets |
| `gradient-preset.schema.json` | Individual gradient preset — linear, radial, conic, and mesh types |
| `everything.schema.json` | Combined bundle with any of the preset types in a single file, each list with its backup flag |
| `manifest.schema.json` | Centralized theme update manifest for bulk version checking |

## Usage

These schemas document the expected structure of each file type. They can be used for:

- **Validation**: Verify preset files are correctly formatted before import
- **Editor support**: Reference in JSON files via `$schema` for autocomplete and inline validation
- **Documentation**: Understand the available fields and their types

### Example: Adding `$schema` to a theme file

```json
{
  "$schema": "https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/schemas/theme.schema.json",
  "name": "My Theme",
  "dark": { "h": 220, "c": 10, "l": 15 },
  "light": { "h": 220, "c": 8, "l": 90 }
}
```
