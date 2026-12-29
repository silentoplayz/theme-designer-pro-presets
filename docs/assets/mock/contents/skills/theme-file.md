---
name: Theme file
by: You
access: group Theme editors
age: 13d
about: What a theme's JSON holds, and how to write one by hand
---
# Theme file

A theme for Theme Designer Pro is one JSON object. This is a complete one:

```json
{
  "name": "Harbor",
  "description": "Cold water and a lit window.",
  "version": "1.0.0",
  "dark": { "h": 220, "c": 18, "l": 14, "accent": "#5fd4e6" },
  "light": { "h": 220, "c": 11, "l": 20 }
}
```

Everything left out takes its default.

## A mode's fields

- `h`, `c`, `l`: hue 0 to 360, chroma 0 to 150 in thousandths, lightness 0 to 100. The only ones that are required
- `accent`, `accent2`, `accent3`: `#rrggbb`, or empty to have them made from the hue. Custom CSS and animations show them, and Open WebUI itself with `"accentsInApp": true`
- `gradientEnabled`, `gradientType` (`linear`, `radial`, `conic`, `mesh`), `gradientAngle`, `gradientStops` as `{ "color": "#0b1a24", "position": 0 }`, `gradientIntensity` 0 to 100. A `mesh` has `gradientMeshPoints` in place of stops
- `customCssEnabled` and `customCSS`
- `surfacesEnabled`, then an opacity and a blur for each layer, such as `surfaceSidebarOpacity` (0 to 100) and `surfaceSidebarBlur` (0 to 40)
- `canvasEnabled` and `canvasScript`, a whole Canvas FX script as text

## Mistakes to avoid

- `true` in quotes. Switches are `true` or `false`
- A chroma of 0.018. The file counts in thousandths, so that's 18
- Only one mode. A file without both `dark` and `light` isn't a theme
- Setting CSS or a gradient without its switch
