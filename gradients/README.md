# Gradients

Gradient presets for the page background behind Open WebUI. Each `.json` file defines a single gradient with its type, color stops, and animation settings.

## Directory Structure

```
gradients/
├── animated/           # Animated/transitioning gradients
│   ├── linear/
│   ├── mesh/
│   └── radial/
└── still/              # Non-animated gradients
    ├── linear/
    ├── mesh/
    └── radial/
```

## For Dark or for Light

Each gradient is made for one mode. A dark one behind Light's dark text can't be read, and the other way round. Which mode it is follows from its colors, and the [gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/#gradients) sorts them by it. Six places come as a pair, one for each mode: Atoll (Noon, Night), Desert (Morning, Midnight), Grove (Morning, Midnight), Harbor (Morning, Night), Lavender (Noon, Dusk) and Peony (Day, Night).

A new gradient lies behind small gray text on every page, so keep its brightest spots in Dark, and its darkest in Light, away from the left column and the middle.

## Importing

- **File**: Gradient tab → Import → select a `.json` file
- **URL**: Gradient tab → Import → paste a raw URL → Load URL
- **Drag & drop**: Drag any gradient `.json` onto the Theme Designer Pro interface
- **Bulk**: Import `bundles/gradients-all.json` for all gradients, or use the filtered bundles:
  - `bundles/gradients-still.json`: gradients that don't move
  - `bundles/gradients-animated.json`: animated gradients only

## Gradient Types

| Type | Description |
|---|---|
| `linear` | Directional gradient defined by angle and color stops |
| `radial` | Circular/elliptical gradient with configurable center, shape, and size |
| `conic` | Gradient swept around the center from a starting angle, with color stops. It comes from a file only: the Gradient tab builds the other three |
| `mesh` | Multi-point gradient with individually positioned color nodes and spread |

See [`schemas/gradient-preset.schema.json`](../schemas/gradient-preset.schema.json) for the full specification.
