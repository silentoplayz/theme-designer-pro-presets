# Canvas FX

Animated backgrounds that run behind Open WebUI through Theme Designer Pro. Each file is one standalone script. The engine runs it in a Web Worker with an `OffscreenCanvas`. It runs on the page itself when the browser has no `OffscreenCanvas`, when its code uses `document`, or when it fails in the worker.

These scripts live behind a chat that people read for hours. New ones follow the house standard below: they take their colors from the theme, stay quiet behind the chat column, and cost little when nobody is looking. Some in this folder are longer than it allows, and the ASCII scenes that credit another project at their top, all of `ascii_wallpapers_*.js` among them, are ported from it or built on it: they keep their own colors and have no `FOLLOW_THEME`.

The 47 **Scenes**, such as `balloon_morning.js`, are whole pictures, each made for the theme of the same name. They paint the page from edge to edge, so they look best with that theme's colors. Most of them are made shorter by a program. `src/` has those as they were written, easier to read and to change.

## Importing

- **File:** Canvas FX tab > Import > Import File, then pick a `.js` file
- **URL:** Canvas FX tab > Import, paste a raw URL, then Load URL
- **Drag and drop:** drop a `.js` file on the designer
- **All at once:** import `bundles/canvas-fx-all.json` or `bundles/everything.json`

Each script's settings show under the editor as sliders, switches and color pickers, read from the constants at its top.

A theme's CSS can go by the script's switches. While a script with `const ANSWER_BAND = true;` runs, `html[data-canvas-on~="ANSWER_BAND"]` matches, and with `false` it is `data-canvas-off`. Every gallery theme with an animation has seven such switches, under **Easier reading**, which work with the theme of the same name, whose CSS has the rules for them. Above them is an eighth, `CALM_CHAT`, for the script itself:

| Switch | What it does |
|---|---|
| `TEXT_EDGE` | letters over the scene have a thin edge in the page's color |
| `ANSWER_BAND` | a tinted band behind each answer in Widescreen Mode |
| `DIM_PAGES` | dims the scene on channels, lists and other full pages |
| `DIM_SETTINGS` | dims the scene while Settings are open |
| `HOME_PANELS` | panels behind what is on the start page |
| `MENU_FADE` | a soft fade behind the closed sidebar and the tabs |
| `SOLID_FIELDS` | solid plates behind fields, tags and boxes |
| `CALM_CHAT` | the scene fades behind the chat, as strongly as the script's `CENTER_CALM` or `TEXT_CALM` says |

The script does the last one itself, without the theme.

All eight start as `false` in every script, and `scripts/checks.js` keeps it that way: people see the picture as it is, and turn on what helps them read. In Widescreen Mode, where messages fill the page, a calm middle is a band through it.


## What a script receives

The engine sends messages to `self.onmessage`. A script handles `init` and `resize`, and whichever others it uses.

| Type | Payload | When |
|---|---|---|
| `init` | `{ canvas, width, height, dpr, reducedMotion, column, env, theme }` | Once, at start. `width` and `height` are in CSS pixels. `dpr` is the screen's pixel ratio, `reducedMotion` whether the viewer asked their system to reduce motion, `column` where the chat column sits, `env` where the script runs, `theme` the palette (all below). |
| `resize` | `{ width, height, dpr }` | 150 ms after the window stops resizing, and after a zoom |
| `theme` | `{ mode, dark, hue, chroma, colors, rgb, ramp }` | When the palette changes while the script runs |
| `motion` | `{ reducedMotion }` | When the viewer turns reduce motion on or off |
| `layout` | `{ column }` | When the chat column moves or changes width: the sidebar opening, a resize, a page with or without a chat |
| `mousemove` | `{ x, y }` | At most once per frame |
| `mousedown`, `mouseup` | `{ x, y }` | On a press and release, and on a touch's start and end |
| `click` | `{ x, y }` | On a click. Also fires after a `mousedown` and `mouseup` |
| `touchstart`, `touchmove`, `touchend` | `{ touches: [{ x, y }, ...] }` | For multi-touch effects |
| `context` | `{ messages, chars, estimatedTokens }` or `{ exactTokens, ... }` | At most every 2 s while the chat changes, and only to a script whose code has `'context'` in quotes |
| `activity` | `{ state, chars, total, ended }` | What the AI is doing in the chat on screen, only to a script whose code has `'activity'` in quotes. See [Scripts that react to the AI](#scripts-that-react-to-the-ai) |

`column` is `{ x, width, left, right }` in CSS pixels: the column's center and width, and the left and right edges of the chat area around it, which leave out the sidebar. It is `null` on a page without a chat. With the sidebar open, the column sits right of the screen's center and the sidebar covers the screen's left edge.

`env` is `{ authToken, baseUrl, locale, timezone }`. `authToken` is empty unless an admin turned on **Enable Canvas Api Access**, and always empty on Open WebUI 0.14.2 and later and for an isolated script.

`theme.colors` holds `background`, `surface`, `text`, `muted`, `accent`, `accent2` and `accent3` as `#rrggbb`, and `theme.rgb` the same colors as `[r, g, b]` from 0 to 1, ready for a WebGL uniform. `theme.dark` is false in Light. `theme` is `null` in a browser that won't let a canvas be read, so keep the script's own colors for that.

A theme can set its own accents per mode (Core Palette tab > Accent Colors). A set accent arrives in `colors.accent`, `accent2` or `accent3` (and `rgb`) in place of the generated one, so keep `FOLLOW_THEME` on rather than hard-coding a theme's colors. Theme CSS gets the same three as `var(--tdp-accent)`, `var(--tdp-accent-2)` and `var(--tdp-accent-3)`.

The engine listens to nothing a script posts back, so a script needs no heartbeat.

A script fades behind the chat only while its switch `const CALM_CHAT = false;` is turned on. In a script without that switch the engine puts 0 in place of the number in `const CENTER_CALM = ...;` and `const TEXT_CALM = ...;`. So write the strength as a plain number on its own line, use it as `(CALM_CHAT ? CENTER_CALM : 0)`, and design for both.

## The house standard

### Shape

- A header comment with `Title:` and a one-line `Description:` that claims only what the code does.
- The settings block, framed by the `CONFIGURABLE VARIABLES` banner, one constant per line with a short comment and its range as `(min-max)`. At least ten settings, including `FOLLOW_THEME`, `CALM_CHAT` with `CENTER_CALM`, and a motion or speed setting.
- One `self.onmessage` switch. No `document`, `window` or `localStorage` in the code, so the script runs in the worker. Tabs for indentation, 4 to 14 KB, never over 20 KB.

### Color

- Keep the script's own colors as the defaults for `FOLLOW_THEME = false`, and take `theme.colors` or `theme.rgb` when it is true, from `init` and from every `theme` message.
- Map roles, not hues: `muted` for structure, the three accents for highlights, `text` sparingly for bright cores, `background` only to fade toward.
- Recolor in place. Rebuild cached colors, gradients and sprites on a theme change; never restart the scene.
- When `theme.dark` is false, draw with `source-over`, never `'lighter'`, and keep alphas lower, since light backgrounds show everything.

### Composition

- Keep the canvas transparent. Clear each frame, or fade trails with `globalCompositeOperation = 'destination-out'`. Never paint a backdrop: the theme's own background shows through.
- Be able to keep the chat column calm, with `CALM_CHAT`. Open WebUI's messages and input sit in a column up to 928 px wide. Scale alpha and density there by `1 - CENTER_CALM * band(x)`, where `band` is 1 over the column and falls off smoothly beyond it. Center the band on `column.x` with a half-width of `column.width / 2 + 56`, falling back to the screen's center and 520 px when `column` is `null`, and rebuild anything cached from it on a `layout` message. Put focal points (a sun, a core, a bloom) in the margins beside the column, measured from `column.left` and `column.right` so the sidebar doesn't cover them, or in the bottom fifth.
- Start the cursor off screen and let its effect fade once it stops moving.
- Every click on the page reaches the script, the Send button's included. Answer taps through `mousedown` alone, which also fires on touch, so one tap never acts twice, and keep the answer gentle.
- No full-screen flashes or strobes, and no noise over the column.

### Cost

- Drive everything by elapsed time: `dt = Math.min((now - last) / 1000, 0.1)`. The clamp matters, because the engine holds a script's frames while its page is hidden or covered and releases them when it returns.
- Allocate nothing per frame: no `new`, no `[]` or `{}`, no `create*Gradient`, no color strings built in the loop. Precompute colors at theme changes and glows as small sprites drawn with `drawImage`. Pool particles in typed arrays with a hard cap.
- Size the canvas at `width * dpr`, with `dpr` capped (2 for line art, 1 for soft effects), and `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`. Soft shader effects render at a fraction of the screen with a `RENDER_SCALE` setting, and slow ones cap their frame rate with `MAX_FPS`.
- With `reducedMotion`, slow down to a drift or hold still, and drop sudden movement.

### WebGL

- Ask for `webgl2`, then `webgl`, with `premultipliedAlpha: true` and `antialias: false`, and output premultiplied color with an alpha that lets the theme show.
- One fullscreen triangle; set uniforms only per frame. Keep `u_time` bounded so noise keeps its precision.
- Handle `webglcontextlost` (call `preventDefault`) and rebuild on `webglcontextrestored`.
- Report shader errors with `console.error`. A canvas that holds a WebGL context can't fall back to 2D.

[`nebula_webgl.js`](nebula_webgl.js) follows every point and is the reference to copy. The **Docs** button at the top of the designer opens the full protocol and a minimal template.

## Scripts that react to the AI

A script that handles `activity` is told what the AI is doing while it answers. `state` is `waiting` (nothing has come back yet), `thinking` (it reasons), `working` (a web search or a tool), `writing` or `idle`. `chars` is how many characters came since the last message, about ten messages a second while it writes, and `total` how many in all. With `idle`, `ended` is `'done'`, `'stopped'` or `'error'`, or `null` when the viewer left the chat. The text itself is never sent.

- Ease from state to state in the render loop, and spread out what the characters cause. Words come in bursts.
- Keep what happens beside the chat column. This is when people read.
- With `reducedMotion`, leave out bursts and finales.
- The animation must look finished while the AI rests, since it rests most of the time.
- **Play a Reply** in the designer's Canvas FX tab tries it without a chat. So does the test harness, which adds four pictures of a reply.

[`word_rain.js`](word_rain.js) and [`koi_pond_webgl.js`](koi_pond_webgl.js) show how.

## Context-aware scripts

Files starting with `context_` grow with the conversation through the `context` message. Prefer `exactTokens` when it arrives, fall back to `estimatedTokens`, ease toward each new value instead of jumping, and return to the empty state when `messages` drops to 0 on a new chat. They must still look finished at zero.
