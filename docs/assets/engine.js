/* ========================================
   Theme Designer Pro website
   The engine: the designer's palette,
   gradients and Canvas FX, for cards and
   previews alike. preview.js adds the mock
   ======================================== */

(function () {
  'use strict';

  // ---- OKLCH palette math (mirrors the designer's generator) ----

  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950];
  const LIGHTNESS_MAP = {
    50: 0.98, 100: 0.94, 200: 0.92, 300: 0.85, 400: 0.77, 500: 0.69,
    600: 0.51, 700: 0.42, 800: 0.32, 850: 0.27, 900: 0.18, 950: 0.14,
  };

  // The designer's rampLightness: up to the 20% default the slider slides the
  // whole ramp; above it step 50 stays put and the rest close in on it
  function rampLightness(baseL, l) {
    if (!(l > 0.2)) return baseL + (l - 0.2);
    const u = Math.min(1, (l - 0.2) / 0.8);
    const rise = 0.25 * (1 - (1 - u) * (1 - u));
    return 0.98 - (0.98 - baseL) / 0.78 * (0.78 - rise);
  }

  // What the palette sets while it is on. Manual Overrides don't win over these.
  const PALETTE_VARS = new Set(['--app-bg', '--app-fg', ...STEPS.map((step) => `--color-gray-${step}`)]);
  // Its two ends, which they do set, and the old names for them
  const END_NAMES = { '--color-white': '--app-base-0', '--color-black': '--app-base-1000' };

  // The accents a theme's CSS reads: [mode field, custom property, hue shift]
  const ACCENTS = [['accent', '--tdp-accent', 0], ['accent2', '--tdp-accent-2', 40], ['accent3', '--tdp-accent-3', -40]];
  // What of Open WebUI has each, in a theme with accentsInApp
  const IN_APP = ['Links, switches, Send', 'Selected items', 'Marked text, quotes, lists'];

  // The designer's generated accent (generatedAccent), c in thousandths
  function accentColor(h, c, dark, shift) {
    const ac = c > 0 ? Math.min(0.18, Math.max(0.06, c / 250)) : 0;
    return `oklch(${dark ? 0.74 : 0.56} ${ac.toFixed(3)} ${((h + shift + 360) % 360).toFixed(1)})`;
  }

  // Changes any of h, c and l of a mode. The shades set by hand go with it, but
  // for the locked ones, as with the designer's sliders (its setBase). A theme
  // that says nothing of locks has them all locked
  function setBase(mode, base) {
    Object.assign(mode, base);
    // The switch and the accents leave the shades alone
    if (Object.keys(base).length && !['h', 'c', 'l'].some((key) => key in base)) return;
    Object.keys(mode.overrides || {}).forEach((step) => {
      if (mode.locks && mode.locks[step] !== true) delete mode.overrides[step];
    });
  }

  // The rest of the Core Palette tab: its switch, and the accents somebody set ('' is automatic)
  const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  // What of a pick is one of these. It comes from a frame or a link, so everything is checked
  function pickedLook(pick) {
    const look = {};
    if (typeof pick.paletteEnabled === 'boolean') look.paletteEnabled = pick.paletteEnabled;
    if (typeof pick.accentsInApp === 'boolean') look.accentsInApp = pick.accentsInApp;
    ACCENTS.forEach(([key]) => { if (pick[key] === '' || isHex(pick[key])) look[key] = pick[key].toLowerCase(); });
    return look;
  }
  // All of it for a link: 'on.ff8800..', with nothing between the dots for an automatic accent, and '.ui' behind it
  // when Open WebUI shows them
  const lookCode = (mode) => [mode.paletteEnabled === false ? 'off' : 'on', ...ACCENTS.map(([key]) => (isHex(mode[key]) ? mode[key].slice(1).toLowerCase() : '')), ...(mode.accentsInApp === true ? ['ui'] : [])].join('.');
  function readLook(code) {
    const parts = typeof code === 'string' && /^(on|off)(\.([0-9a-f]{6})?){3}(\.ui)?$/.test(code) ? code.split('.') : null;
    return parts ? Object.assign({ paletteEnabled: parts[0] === 'on', accentsInApp: parts[4] === 'ui' }, ...ACCENTS.map(([key], i) => ({ [key]: parts[i + 1] ? '#' + parts[i + 1] : '' }))) : {};
  }
  // As the controls show it. `auto`: what each accent is without one of its own, as a color field takes it
  function lookNow(mode, modeKey) {
    const m = mode || {}, on = m.paletteEnabled !== false;
    const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const auto = ACCENTS.map(([, , shift]) => {
      brush.fillStyle = accentColor(Number(m.h) || 0, on ? Number(m.c) || 0 : 0, modeKey !== 'light', shift);
      brush.fillRect(0, 0, 1, 1);
      return '#' + [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
    });
    return Object.assign({ paletteEnabled: on, auto, accentsInApp: m.accentsInApp === true, accentUses: accentUses(m) }, ...ACCENTS.map(([key]) => ({ [key]: isHex(m[key]) ? m[key].toLowerCase() : '' })));
  }

  // What shows each accent, as the designer says it (Css.accentUses)
  function accentUses(m) {
    const plain = (text) => (text || '').replace(/\/\*[\s\S]*?\*\//g, '');
    const script = m.canvasEnabled && m.canvasScript && followsTheme(m.canvasScript) ? plain(m.canvasScript).replace(/(^|\s)\/\/.*$/gm, '$1') : '';
    const css = m.customCssEnabled === false ? '' : plain(m.customCSS), set = m.manualOverridesEnabled ? plain(m.manualOverrides) : '';
    return ACCENTS.map(([key, name], i) => {
      const read = new RegExp(`var\\(\\s*${name}(?![\\w-])`);
      return [new RegExp(`\\b${key}\\b`).test(script) && 'Animation', read.test(css) && 'Custom CSS', read.test(set) && 'Manual Overrides', m.accentsInApp === true && IN_APP[i]].filter(Boolean);
    });
  }

  // The rules that color Open WebUI with them, the designer's (ACCENTED), which `npm test` compares. In the mock they
  // are always there and wait for data-accents on <html>, so that a pick needs no new frame. `here` are the places
  // that the mock builds another way
  const BLUES = ['blue', 'sky'].flatMap((name) => [[50, 'white 92%'], [100, 'white 84%'], [200, 'white 66%'], [300, 'white 40%'], [400, 'white 18%'], [500],
    [600, 'black 12%'], [700, 'black 28%'], [800, 'black 42%'], [900, 'black 54%'], [950, 'black 68%']]
    .map(([step, more]) => [`--color-${name}-${step}`, more ? `color-mix(in oklab, var(--tdp-accent), ${more})` : 'var(--tdp-accent)']));
  const PROSE = ':is(.markdown-prose, .input-prose, .input-prose-sm, .document-markdown, .prose, .ProseMirror)';
  const FILLED = 'background-color: var(--tdp-accent) !important; color: var(--tdp-on-accent) !important;';
  const ACCENTED = [
    [[`${PROSE} a:not([class*="bg-"])`], 'color: var(--tdp-accent) !important;'],
    [['[role="switch"][aria-checked="true"]', ':is(#send-message-button, [id$="-send-message-button"]):enabled'], FILLED],
    [['[role="switch"][aria-checked="true"] > *'], 'background-color: var(--tdp-on-accent) !important;'],
    [['[role="checkbox"][aria-checked="true"]'], `${FILLED} border-color: var(--tdp-accent) !important; outline-color: var(--tdp-accent) !important;`],
    [['input'], 'accent-color: var(--tdp-accent) !important;'],
    [[':focus-visible'], 'outline-color: var(--tdp-accent) !important;'],
    [['#sidebar :is(.selected, [class^="bg-base-1000/[0.035]"], [class*=" bg-base-1000/[0.035]"])', '#settings-tabs-container [aria-selected="true"]'], 'background-color: color-mix(in oklab, var(--tdp-accent-2) 20%, transparent) !important;'],
    [['::selection'], 'background-color: color-mix(in oklab, var(--tdp-accent-3) 45%, transparent) !important;'],
    [[`${PROSE} blockquote`], 'border-color: var(--tdp-accent-3) !important;'],
    [[`${PROSE} li::marker`], 'color: var(--tdp-accent-3) !important;'],
    [['.text-white:is(.bg-blue-500, .bg-blue-600, .bg-sky-500)'], 'color: var(--tdp-on-accent) !important;'],
  ];
  // The mock's sidebar and Settings have rows of their own. Its links lead somewhere in it or are text
  const HERE = { 0: [`${PROSE} a[href^="/"]`], 6: ['.side-item.active', '.set-item.active'] };
  function accentCss(modeKey) {
    const root = 'html[data-accents]', on = modeKey === 'light' ? '#fff' : '#000';
    // A theme's custom CSS comes later and wins with the same weight, as in the function, so the scope adds none.
    // Open WebUI's own markup sits in .owui, which has these blues once more (scripts/mock-css.js)
    return `${root}, ${root} .owui { ${BLUES.map(([name, value]) => `${name}: ${value} !important;`).join(' ')} --tdp-on-accent: ${on}; }
@supports (color: oklch(from red l c h)) { ${root} { --tdp-on-accent: oklch(from var(--tdp-accent) clamp(0, (0.66 - l) * 1000, 1) 0 0); } }
${ACCENTED.map(([places, declarations], i) => `${(i ? [...places, ...(HERE[i] || [])] : HERE[i]).map((place) => `:where(${root} body) ${place}`).join(', ')} { ${declarations} }`).join('\n')}`;
  }

  // Whether an animation takes the theme's colors, as scripts/canvas-script.js tells
  function followsTheme(source) {
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
    return /(?:case|===)\s*['"]theme['"]/.test(code)
      && /\.(?:colors|rgb|ramp|hue)\b|\{[^{}]*\b(?:colors|rgb|ramp|hue)\b[^{}]*\}\s*=/.test(code);
  }

  // modeKey ('dark' or 'light', Dark when left out) only decides how light the
  // generated accents are
  function themeVars(mode, modeKey) {
    const vars = {};
    const paletteOn = !mode || mode.paletteEnabled !== false;
    const h = mode && mode.h != null ? mode.h : 250;
    const c = paletteOn && mode ? (mode.c || 0) / 1000 : 0;
    const l = mode && mode.l != null ? mode.l / 100 : 0.2;
    const rampL = paletteOn ? l : 0.2;
    const ov = (paletteOn && mode && mode.overrides) || {};

    // Not colors: the frame reads these to give Canvas FX the theme's accents
    vars['--tdp-hue'] = String(h);
    vars['--tdp-chroma'] = String(paletteOn && mode ? (mode.c || 0) : 0);
    // Nor this, for the frame to put data-accents on <html>
    vars['--tdp-accents-in-app'] = mode && mode.accentsInApp === true ? '1' : '0';
    // Nor this: what its "Shows on" keeps off the sign-in page (mock/places.js)
    const off = ['canvas', 'customCss', 'gradient'].filter((part) => mode && mode[part + 'ShowAuth'] === false);
    if (off.length) vars['--tdp-not-on-auth'] = off.join(' ');
    STEPS.forEach((step) => {
      const targetL = Math.max(0, Math.min(0.98, rampLightness(LIGHTNESS_MAP[step], rampL)));
      const computed = `oklch(${targetL.toFixed(3)} ${c.toFixed(3)} ${c === 0 ? 0 : h})`;
      vars[`--color-gray-${step}`] = ov[`--color-gray-${step}`] || computed;
    });

    // The theme's accents for its CSS: a mode's own '#rrggbb', or the one
    // the designer generates from the hue (as buildCanvasTheme does)
    const dark = modeKey !== 'light';
    ACCENTS.forEach(([key, name, shift]) => {
      const set = mode && typeof mode[key] === 'string' && /^#[0-9a-fA-F]{6}$/.test(mode[key]) ? mode[key].toLowerCase() : '';
      vars[name] = set || accentColor(Number(h) || 0, paletteOn && mode ? Number(mode.c) || 0 : 0, dark, shift);
      // For the frame to tell Canvas FX: Manual Overrides change the CSS alone
      vars[name.replace('--tdp-', '--tdp-set-')] = set;
    });

    // Manual variable overrides win over the accents and Open WebUI's own
    // variables, but not over the palette: the designer's rule for that weighs
    // more. With the palette off they set its steps too, named the old way
    // (--color-gray-900) or the base scale's way (--app-base-900).
    const manual = {};
    if (mode && mode.manualOverridesEnabled !== false && typeof mode.manualOverrides === 'string') {
      mode.manualOverrides.split('\n').forEach((line) => {
        const t = line.trim();
        if (t.startsWith('--') && t.includes(':') && !/[{}]/.test(t)) {
          const idx = t.indexOf(':');
          const named = t.slice(0, idx).trim(), step = named.replace(/^--app-base-/, '--color-gray-');
          const name = PALETTE_VARS.has(step) ? step : named, value = t.slice(idx + 1).replace(/;\s*$/, '').trim();
          if (!(paletteOn && PALETTE_VARS.has(name))) manual[name] = value;
          if (END_NAMES[name]) manual[END_NAMES[name]] = value;
        }
      });
    }
    Object.assign(vars, manual);

    // Open WebUI's base scale (the designer's baseScaleVars): its UI reads
    // --app-base-0 to --app-base-1000, and the ramp gives 50 to 950. 0 is
    // the light end, 1000 the dark one; in Dark the dark end is the
    // background 60% toward black.
    const end = (x) => `oklch(${Math.max(0, Math.min(1, rampLightness(x, rampL))).toFixed(3)} ${c.toFixed(3)} ${c === 0 ? 0 : h})`;
    vars['--app-base-0'] = manual['--app-base-0'] || end(1);
    STEPS.forEach((step) => { vars[`--app-base-${step}`] = vars[`--color-gray-${step}`]; });
    vars['--app-base-1000'] = manual['--app-base-1000'] || (dark && (c > 0 || ov['--color-gray-900']) ? `color-mix(in oklab, ${vars['--color-gray-900']}, black 60%)` : end(0));
    const pageColor = (name, computed) => { vars[name] = (!paletteOn && manual[name]) || computed; };
    pageColor('--app-bg', dark ? vars['--color-gray-900'] : vars['--app-base-0']);
    pageColor('--app-fg', dark ? vars['--app-base-0'] : vars['--app-base-1000']);
    return vars;
  }

  // ---- Gradients (mock/gradient.js) ----

  const GRADIENT = window.TDPGradient;
  const { layers: gradientLayers, css: gradientCss } = GRADIENT;

  function applyGradientToEl(el, layers) {
    el.style.background = '';
    el.style.animation = '';
    if (!layers) return;
    if (layers.background) el.style.backgroundColor = layers.background;
    el.style.backgroundImage = layers.backgroundImage;
    if (layers.animated) el.style.animation = layers.timing;
  }

  // ---- Canvas FX engine (Worker-only, mirrors the designer's protocol) ----
  //
  // Scripts run in a Web Worker from a Blob URL with an OffscreenCanvas, the
  // same execution model the designer uses, in a sandboxed frame without an
  // origin, as on a gallery card. There is deliberately no main-thread eval
  // fallback here: on browsers without OffscreenCanvas the preview shows a
  // notice instead of executing gallery code in page scope.

  // Put before a script, it sets how often the script draws. A message { type: 'pace', gap } has the
  // milliseconds from one picture to the next: 0 draws every one, and -1 keeps the last. Then new colors
  // or another size still draw for a moment. With tell in its first message it says when the scene is there:
  // something is drawn, and no more of the canvas fills up (a picture may be left out). On one line, so that an error keeps its line number
  const paced = (source) => `(${function () {
    var frame = self.requestAnimationFrame.bind(self), runs = new Map(), id = 0, asked = false, gap = 0, last = 0, until = 0, canvas = null, small = null, filled = 0, same = 0;
    var ask = function () { if (!asked && runs.size && (gap >= 0 || performance.now() < until)) { asked = true; frame(tick); } };
    var tick = function (t) {
      asked = false;
      if (gap > 0 && t - last < gap - 4 && performance.now() > until) { ask(); return; }
      last = t;
      var now = Array.from(runs.values());
      runs.clear();
      try { now.forEach(function (run) { run(t); }); } finally { ask(); }
      if (canvas) look();
    };
    var look = function () {
      var full = 0;
      try {
        small = small || new OffscreenCanvas(32, 20).getContext('2d', { willReadFrequently: true });
        small.clearRect(0, 0, 32, 20);
        small.drawImage(canvas, 0, 0, 32, 20);
        for (var d = small.getImageData(0, 0, 32, 20).data, i = 3; i < d.length; i += 4) if (d[i] > 8) full++;
      } catch (e) { same = 9; }
      if (!full && same < 9) return;
      same = same > 8 || full <= filled * 1.03 ? same + 1 : 0;
      filled = full;
      if (same > 1) { canvas = small = null; self.postMessage({ tdpDrawn: true }); }
    };
    self.requestAnimationFrame = function (run) { runs.set(++id, run); ask(); return id; };
    self.cancelAnimationFrame = function (which) { runs.delete(which); };
    self.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type === 'init' && d.tell) canvas = d.canvas;
      if (d.type === 'pace') { gap = d.gap; e.stopImmediatePropagation(); } else if (/^(init|theme|resize|layout)$/.test(d.type)) until = performance.now() + (d.type === 'init' ? 1500 : 400);
      ask();
    });
  }.toString().replace(/\s*\n\s*/g, ' ')})();${source}`;

  const supportsFx = typeof HTMLCanvasElement !== 'undefined' && !!HTMLCanvasElement.prototype.transferControlToOffscreen;

  // The same colors as CanvasContext.palette (theme_designer_pro_event.py). The mock's frame gets
  // it as text, so it uses nothing from around it
  function buildCanvasTheme(readVar, toRgb, mode, hue, chroma, set) {
    var dark = mode === 'dark';
    var hex = function(c) { return '#' + c.map(function(v) { return (v < 16 ? '0' : '') + v.toString(16); }).join(''); };
    var ramp = {}, rampRgb = {};
    var ends = { 0: '#ffffff', 1000: '#000000' };
    [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950, 1000].forEach(function(s) {
      rampRgb[s] = toRgb(readVar('--color-base-' + s) || readVar('--color-gray-' + s) || ends[s] || '#808080');
      ramp[s] = hex(rampRgb[s]);
    });
    // Accents in the theme's hue, as colorful as the theme itself
    var ac = chroma > 0 ? Math.min(0.18, Math.max(0.06, chroma / 250)) : 0;
    var al = dark ? 0.74 : 0.56;
    var accent = function(dh) { return toRgb('oklch(' + al + ' ' + ac.toFixed(3) + ' ' + ((hue + dh + 360) % 360).toFixed(1) + ')'); };
    // A theme can set its own accents as '#rrggbb'. Checked again
    // here: the state can come from an older build or be edited.
    var pick = function(k, dh) {
      var v = set && set[k];
      return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? toRgb(v.toLowerCase()) : accent(dh);
    };
    var src = {
      background: rampRgb[dark ? 900 : 0], surface: rampRgb[dark ? 850 : 100],
      text: rampRgb[dark ? 100 : 900], muted: rampRgb[dark ? 400 : 500],
      accent: pick('accent', 0), accent2: pick('accent2', 40), accent3: pick('accent3', -40)
    };
    var colors = {}, rgb = {};
    Object.keys(src).forEach(function(k) {
      colors[k] = hex(src[k]);
      rgb[k] = src[k].map(function(v) { return Math.round(v / 2.55) / 100; });
    });
    return { type: 'theme', mode: mode, dark: dark, hue: hue, chroma: chroma / 1000, colors: colors, rgb: rgb, ramp: ramp };
  }

  // What a script gets on a card: colors as a theme with this hue has them, a long conversation, and
  // no chat column to keep quiet behind: it lies beside the card, or for a scene arranged around it (`middle`),
  // in the middle and with no width left, once a script has added its margin. `strength` lifts one that is drawn faintly for behind a chat
  const CARD_SIZE = { width: 800, height: 500 }, WIDE_SIZE = { width: 1600, height: 1000 };  // a scene fills a whole screen
  function cardScene({ hue, strength, middle }) {
    const vars = themeVars({ h: hue, c: 60, l: 20 }, 'dark');
    const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const toRgb = (value) => { brush.fillStyle = value; brush.fillRect(0, 0, 1, 1); return [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
    return { strength: strength || 1, middle: !!middle, theme: buildCanvasTheme((name) => vars[name] || '', toRgb, 'dark', hue, 60) };
  }

  // Whether a script is told what the AI is doing, as the engine in Open WebUI asks it
  const reactsToAI = (source) => /['"`]activity['"`]/.test(source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1'));

  // A made-up reply for one, like Play a Reply in the designer. `tell` gets each message
  const REPLY = [['waiting', 900], ['thinking', 4000], ['working', 1500], ['writing', 5000]];
  async function playReply(tell) {
    let total = 0;
    for (const [state, ms] of REPLY) {
      const chars = state === 'writing' ? 12 : 0, step = chars ? 100 : ms;
      for (let left = ms; left > 0; left -= step) {
        total += chars;
        tell({ state, chars, total, ended: null });
        await new Promise((resolve) => setTimeout(resolve, step));
      }
    }
    tell({ state: 'idle', chars: 0, total, ended: 'done' });
  }

  // The frame hands its worker the pointer and what the page sends it, and says
  // what went wrong
  function engineSrcdoc(scriptText, scene) {
    const lift = scene && scene.strength > 1 ? `<svg width="0" height="0" style="position:absolute"><filter id="lift" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="${Number(scene.strength)}"/></feComponentTransfer></filter></svg><style>canvas{filter:url(#lift)}</style>` : '';
    return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Canvas FX</title><style>html,body{margin:0;height:100%;overflow:hidden}canvas{display:block;width:100%;height:100%}</style>${lift}<canvas id="c"></canvas>
<script type="application/json" id="scene">${JSON.stringify(scene || null)}<\/script>
<script type="application/json" id="src">${JSON.stringify(paced(scriptText)).replace(/</g, '\\u003c')}<\/script>
<script>
(function () {
  var canvas = document.getElementById('c'), worker = null, waiting = [], scene = JSON.parse(document.getElementById('scene').textContent), theme = scene && scene.theme;
  var say = function (text) { parent.postMessage({ __tdpEngine: true, error: text }, '*'); };
  var post = function (m, t) { if (worker) { try { worker.postMessage(m, t); } catch (e) {} } else waiting.push(m); };
  addEventListener('message', function (e) { if (e.source === parent && e.data && e.data.__tdpEngine === true) post(e.data.message); });
  addEventListener('resize', function () { if (worker && innerWidth && innerHeight) post({ type: 'resize', width: innerWidth, height: innerHeight }); });
  var raf = null, move = null;
  addEventListener('mousemove', function (e) {
    move = { type: 'mousemove', x: e.clientX, y: e.clientY };
    if (!raf) raf = requestAnimationFrame(function () { raf = null; post(move); });
  }, { passive: true });
  ['mousedown', 'mouseup', 'click'].forEach(function (type) {
    addEventListener(type, function (e) { post({ type: type, x: e.clientX, y: e.clientY }); }, true);
  });
  // A script started at 0x0 can divide by it
  (function start() {
    if (!innerWidth || !innerHeight) { requestAnimationFrame(start); return; }
    try { worker = new Worker(URL.createObjectURL(new Blob([JSON.parse(document.getElementById('src').textContent)], { type: 'application/javascript' }))); }
    catch (e) { say('Could not start the animation worker: ' + e.message); return; }
    worker.onmessage = function (e) { if (e.data && e.data.tdpDrawn) parent.postMessage({ __tdpEngine: true, drawn: true }, '*'); };
    worker.onerror = function (e) { say('Script error: ' + (e.message || 'the animation failed to run.')); };
    canvas.width = innerWidth; canvas.height = innerHeight;
    var off = canvas.transferControlToOffscreen();
    post({ type: 'init', tell: !!(scene && scene.tell), canvas: off, width: innerWidth, height: innerHeight, env: { authToken: '', baseUrl: '', locale: navigator.language, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }, theme: theme, column: (scene && scene.column) || theme && { x: scene.middle ? innerWidth / 2 : -300, width: scene.middle ? -110 : 0, left: 0, right: innerWidth } }, [off]);
    if (theme) post({ type: 'context', messages: 24, chars: 240000, estimatedTokens: 60000 });
    // On a card one reply follows the other: it writes, rests and thinks
    if (theme && ${reactsToAI(scriptText)}) (function reply(at) {
      var beat = at % 120, state = beat < 50 ? 'writing' : beat < 75 ? 'idle' : 'thinking';
      if (beat < 50 || beat === 50 || beat === 75) post({ type: 'activity', state: state, chars: beat < 50 ? 12 : 0, total: 0, ended: beat === 50 ? 'done' : null });
      setTimeout(reply, 100, at + 1);
    })(0);
    waiting.splice(0).forEach(function (m) { post(m); });
  })();
})();
<\/script>`;
  }

  // On a gallery card, in its details and under the full-screen mock chat
  function mountEngineFrame(parentEl, scriptText, scene) {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('title', 'Canvas FX preview');
    frame.setAttribute('tabindex', '-1');
    frame.srcdoc = engineSrcdoc(scriptText, scene);
    parentEl.appendChild(frame);
    return frame;
  }

  function startCanvasEngine(scriptText, stage, statusFn) {
    if (!supportsFx) {
      statusFn('Live Canvas FX preview needs a browser with OffscreenCanvas support (Chrome, Edge, Firefox, Safari 17+).');
      return null;
    }

    const frame = mountEngineFrame(stage, scriptText);
    frame.className = 'preview-canvas';
    // What the page sends before the frame listens waits for it
    let early = [];
    const send = (message) => frame.contentWindow && frame.contentWindow.postMessage({ __tdpEngine: true, message }, '*');
    const post = (message) => { if (early) early.push(message); else send(message); };
    frame.addEventListener('load', () => { const held = early || []; early = null; held.forEach(send); }, { once: true });
    const onSaid = (e) => { if (e.source === frame.contentWindow && e.data && e.data.__tdpEngine === true) statusFn(String(e.data.error)); };
    window.addEventListener('message', onSaid);

    // rAF-coalesced pointer pump + immediate click/touch, per the engine contract
    let pendingMove = null;
    let rafId = null;
    const pump = () => {
      rafId = null;
      if (pendingMove) { post(pendingMove); pendingMove = null; }
    };
    const queueMove = (x, y) => {
      pendingMove = { type: 'mousemove', x, y };
      if (!rafId) rafId = requestAnimationFrame(pump);
    };

    const safeXY = (e) => { try { return { x: e.clientX, y: e.clientY }; } catch (_) { return null; } };
    const onMove = (e) => { const p = safeXY(e); if (p) queueMove(p.x, p.y); };
    const onClick = (e) => { const p = safeXY(e); if (p) post({ type: 'click', x: p.x, y: p.y }); };
    const onDown = (e) => { const p = safeXY(e); if (p) post({ type: 'mousedown', x: p.x, y: p.y }); };
    const onUp = (e) => { const p = safeXY(e); if (p) post({ type: 'mouseup', x: p.x, y: p.y }); };
    const touches = (e) => { try { return Array.from(e.touches.length ? e.touches : e.changedTouches).map((t) => ({ x: t.clientX, y: t.clientY })); } catch (_) { return []; } };
    const onTouchStart = (e) => {
      const c = touches(e);
      post({ type: 'touchstart', touches: c });
      if (c[0]) post({ type: 'mousedown', x: c[0].x, y: c[0].y });
    };
    const onTouchMove = (e) => {
      const c = touches(e);
      post({ type: 'touchmove', touches: c });
      if (c[0]) queueMove(c[0].x, c[0].y);
    };
    const onTouchEnd = (e) => {
      const c = touches(e);
      post({ type: 'touchend', touches: c });
      if (c[0]) post({ type: 'mouseup', x: c[0].x, y: c[0].y });
    };
    const onBridge = (e) => {
      const d = e.data;
      if (!d || d.__tdpPreview !== true) return;
      switch (d.kind) {
        case 'mousemove': queueMove(d.x, d.y); break;
        case 'activity': if (reactsToAI(scriptText)) post(Object.assign({ type: 'activity' }, d.detail)); break;
        case 'click': post({ type: 'click', x: d.x, y: d.y }); break;
        case 'mousedown': post({ type: 'mousedown', x: d.x, y: d.y }); break;
        case 'mouseup': post({ type: 'mouseup', x: d.x, y: d.y }); break;
        case 'touchstart':
          post({ type: 'touchstart', touches: d.touches });
          if (d.touches && d.touches[0]) post({ type: 'mousedown', x: d.touches[0].x, y: d.touches[0].y });
          break;
        case 'touchmove':
          post({ type: 'touchmove', touches: d.touches });
          if (d.touches && d.touches[0]) queueMove(d.touches[0].x, d.touches[0].y);
          break;
        case 'touchend':
          post({ type: 'touchend', touches: d.touches });
          if (d.touches && d.touches[0]) post({ type: 'mouseup', x: d.touches[0].x, y: d.touches[0].y });
          break;
      }
    };

    window.addEventListener('message', onBridge);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('click', onClick, true);
    window.addEventListener('mousedown', onDown, true);
    window.addEventListener('mouseup', onUp, true);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return {
      sendContext(detail) {
        post(Object.assign({ type: 'context' }, detail));
      },
      sendActivity(detail) {
        post(Object.assign({ type: 'activity' }, detail));
      },
      destroy() {
        window.removeEventListener('message', onBridge);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('click', onClick, true);
        window.removeEventListener('mousedown', onDown, true);
        window.removeEventListener('mouseup', onUp, true);
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
        window.removeEventListener('message', onSaid);
        if (rafId) cancelAnimationFrame(rafId);
        frame.remove();  // and its worker with it
      },
    };
  }

  window.TDPEngine = {
    themeVars,
    setBase,
    pickedLook,
    lookCode,
    readLook,
    lookNow,
    accentRules: { BLUES, ACCENTED },
    accentUses,
    accentCss,
    followsTheme,
    reactsToAI,
    playReply,
    gradientLayers,
    gradientCss,
    applyGradientToEl,
    supportsFx,
    paced,
    buildCanvasTheme,
    startCanvasEngine,
    mountEngineFrame,
    cardScene,
    CARD_SIZE,
    WIDE_SIZE,
    STEPS,
    ACCENTS,
  };
})();
