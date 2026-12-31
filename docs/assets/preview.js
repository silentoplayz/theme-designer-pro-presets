// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/* ========================================
   Theme Designer Pro website
   Live preview engine: gradients, Canvas FX
   and themes
   ======================================== */

(function () {
  'use strict';

  // The mock's logo resolves against this script, so it loads from any page
  const LOGO = new URL('owui-logo.png', (document.currentScript && document.currentScript.src) || location.href).href;
  // Every rebuild of the mock would ask for it again, and one answer that doesn't come leaves empty boxes. So it
  // is loaded once, and each frame gets it along. Until then, and where fetch can't, the address does
  let logoRule = '';
  if (/^http/.test(LOGO) && typeof fetch === 'function') {
    fetch(LOGO).then((answer) => (answer.ok ? answer.blob() : Promise.reject(new Error(answer.status)))).then((file) => {
      const reader = new FileReader();
      reader.onload = () => { logoRule = `img[src="${LOGO}"]{content:url("${reader.result}")}[data-face]{background-image:url("${reader.result}")!important}`; };
      reader.readAsDataURL(file);
    }).catch(() => {});
  }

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
    if (layers.animated) el.style.animation = `tdp-preview-gradient-shift ${layers.speed}s ease-in-out infinite`;
  }

  // ---- Canvas FX engine (Worker-only, mirrors the designer's protocol) ----
  //
  // Scripts run in a Web Worker from a Blob URL with an OffscreenCanvas, the
  // same execution model the designer uses, in a sandboxed frame without an
  // origin, as on a gallery card. There is deliberately no main-thread eval
  // fallback here: on browsers without OffscreenCanvas the preview shows a
  // notice instead of executing gallery code in page scope.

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
  const CARD_SIZE = { width: 800, height: 500 };
  function cardScene({ hue, strength, middle }) {
    const vars = themeVars({ h: hue, c: 60, l: 20 }, 'dark');
    const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const toRgb = (value) => { brush.fillStyle = value; brush.fillRect(0, 0, 1, 1); return [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
    return { strength: strength || 1, middle: !!middle, theme: buildCanvasTheme((name) => vars[name] || '', toRgb, 'dark', hue, 60) };
  }

  // The frame hands its worker the pointer and what the page sends it, and says
  // what went wrong
  function engineSrcdoc(scriptText, scene) {
    const lift = scene && scene.strength > 1 ? `<svg width="0" height="0" style="position:absolute"><filter id="lift" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="${Number(scene.strength)}"/></feComponentTransfer></filter></svg><style>canvas{filter:url(#lift)}</style>` : '';
    return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Canvas FX</title><style>html,body{margin:0;height:100%;overflow:hidden}canvas{display:block;width:100%;height:100%}</style>${lift}<canvas id="c"></canvas>
<script type="application/json" id="scene">${JSON.stringify(scene || null)}<\/script>
<script type="application/json" id="src">${JSON.stringify(scriptText).replace(/</g, '\\u003c')}<\/script>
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
    worker.onerror = function (e) { say('Script error: ' + (e.message || 'the animation failed to run.')); };
    canvas.width = innerWidth; canvas.height = innerHeight;
    var off = canvas.transferControlToOffscreen();
    post({ type: 'init', canvas: off, width: innerWidth, height: innerHeight, env: { authToken: '', baseUrl: '', locale: navigator.language, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }, theme: theme, column: theme && { x: scene.middle ? innerWidth / 2 : -300, width: scene.middle ? -110 : 0, left: 0, right: innerWidth } }, [off]);
    if (theme) post({ type: 'context', messages: 24, chars: 240000, estimatedTokens: 60000 });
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

  // ---- Mock Open WebUI chat (inert sandboxed iframe) ----

  // Icon paths copied verbatim from Open WebUI's icon components so the mock
  // uses the same glyphs as the real app rather than lookalikes. Source paths:
  //   layout/Sidebar/icons/{EditPencil,Search,Notes,Workspace,Code,ChevronRight,Plus}.svelte
  //   icons/{Sidebar,PencilSquare,EllipsisHorizontal,Bolt,PlusAlt,Component,Mic,Voice}.svelte
  // Every one is a 24x24 stroke icon at stroke-width 1.5 (Voice overrides to 2.5).
  // Entries are path data strings; an entry may also be a raw element (Mic's
  // <rect>) so shapes stay byte-identical to the component they came from.
  function icon(shapes, opt) {
    const o = opt || {};
    return '<svg viewBox="' + (o.viewBox || '0 0 24 24') + '" aria-hidden="true" fill="' + (o.fill || 'none') +
      '" stroke="currentColor" stroke-width="' + (o.strokeWidth || '1.5') +
      '" stroke-linecap="round" stroke-linejoin="round">' +
      shapes.map(function (s) { return s.charAt(0) === '<' ? s : '<path d="' + s + '"/>'; }).join('') + '</svg>';
  }

  // Icons the mock's dialogs and newer menus use, copied from the DOM of
  // Open WebUI's dev branch (Settings nav, user menu, tab menus, toasts)
  const DEV_ICONS = {"set:back": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15.75 19.5 8.25 12l7.5-7.5\"></path></svg>", "set:search": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z\"></path></svg>", "user:Update your status": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16.5 14.5C16.5 14.5 15 16.5 12 16.5C9 16.5 7.5 14.5 7.5 14.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M15.5 9C15.2239 9 15 8.77614 15 8.5C15 8.22386 15.2239 8 15.5 8C15.7761 8 16 8.22386 16 8.5C16 8.77614 15.7761 9 15.5 9Z\" fill=\"currentColor\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8.5 9C8.22386 9 8 8.77614 8 8.5C8 8.22386 8.22386 8 8.5 8C8.77614 8 9 8.22386 9 8.5C9 8.77614 8.77614 9 8.5 9Z\" fill=\"currentColor\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Workspace": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M13.9922 17H16.9922M19.9922 17H16.9922M16.9922 17V14M16.9922 17V20\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 9.4V4.6C4 4.26863 4.26863 4 4.6 4H9.4C9.73137 4 10 4.26863 10 4.6V9.4C10 9.73137 9.73137 10 9.4 10H4.6C4.26863 10 4 9.73137 4 9.4Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path><path d=\"M4 19.4V14.6C4 14.2686 4.26863 14 4.6 14H9.4C9.73137 14 10 14.2686 10 14.6V19.4C10 19.7314 9.73137 20 9.4 20H4.6C4.26863 20 4 19.7314 4 19.4Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path><path d=\"M14 9.4V4.6C14 4.26863 14.2686 4 14.6 4H19.4C19.7314 4 20 4.26863 20 4.6V9.4C20 9.73137 19.7314 10 19.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path></svg>", "user:Notes": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M4 19V5C4 3.89543 4.89543 3 6 3H19.4C19.7314 3 20 3.26863 20 3.6V16.7143\" stroke=\"currentColor\" stroke-linecap=\"round\"></path><path d=\"M6 17L20 17\" stroke=\"currentColor\" stroke-linecap=\"round\"></path><path d=\"M6 21L20 21\" stroke=\"currentColor\" stroke-linecap=\"round\"></path><path d=\"M6 21C4.89543 21 4 20.1046 4 19C4 17.8954 4.89543 17 6 17\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 7L15 7\" stroke=\"currentColor\" stroke-linecap=\"round\"></path></svg>", "user:Calendar": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M15 4V2M15 4V6M15 4H10.5M3 10V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V10H3Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 10V6C3 4.89543 3.89543 4 5 4H7\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 2V6\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M21 10V6C21 4.89543 20.1046 4 19 4H18.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Automations": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M12 6L12 12L18 12\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Tasks": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 6L20 6\"></path><path d=\"M3.80002 5.79999L4.60002 6.59998L6.60001 4.59999\"></path><path d=\"M3.80002 11.8L4.60002 12.6L6.60001 10.6\"></path><path d=\"M3.80002 17.8L4.60002 18.6L6.60001 16.6\"></path><path d=\"M9 12L20 12\"></path><path d=\"M9 18L20 18\"></path></svg>", "user:Playground": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M13.5 6L10 18.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6.5 8.5L3 12L6.5 15.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17.5 8.5L21 12L17.5 15.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Admin Panel": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Settings": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z\"></path><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15 12a3 3 0 11-6 0 3 3 0 016 0z\"></path></svg>", "user:Sign Out": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M12 12H19M19 12L16 15M19 12L16 9\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 6V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V18\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Share": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M20 13V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 15V3M12 3L8.5 6.5M12 3L15.5 6.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Download": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M6 20L18 20\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Rename": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Copy": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184\"></path></svg>", "tabchat:Archive": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"></path></svg>", "tabchat:Delete": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0\"></path></svg>", "tabchat:Tags": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M4 12 L8 7 H21 V17 H8 L4 12 Z\" stroke=\"currentColor\" fill=\"none\"></path><circle cx=\"10\" cy=\"12\" r=\"0.75\" fill=\"currentColor\" stroke=\"currentColor\"></circle></svg>", "toast:check": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z\"></path></svg>", "toast:x": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"></line><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"></line></svg>", "set:p:Preferences": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75\"></path></svg>", "set:p:Keyboard": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M9 6V18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M15 6V18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 6C9 4.34315 7.65685 3 6 3C4.34315 3 3 4.34315 3 6C3 7.65685 4.34315 9 6 9H18C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 18C9 19.6569 7.65685 21 6 21C4.34315 21 3 19.6569 3 18C3 16.3431 4.34315 15 6 15H18C19.6569 15 21 16.3431 21 18C21 19.6569 19.6569 21 18 21C16.3431 21 15 19.6569 15 18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Audio": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M1 13.8571V10.1429C1 9.03829 1.89543 8.14286 3 8.14286H5.9C6.09569 8.14286 6.28708 8.08544 6.45046 7.97772L12.4495 4.02228C13.1144 3.5839 14 4.06075 14 4.85714V19.1429C14 19.9392 13.1144 20.4161 12.4495 19.9777L6.45046 16.0223C6.28708 15.9146 6.09569 15.8571 5.9 15.8571H3C1.89543 15.8571 1 14.9617 1 13.8571Z\"></path><path d=\"M17.5 7.5C17.5 7.5 19 9 19 11.5C19 14 17.5 15.5 17.5 15.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20.5 4.5C20.5 4.5 23 7 23 11.5C23 16 20.5 18.5 20.5 18.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Profile": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M7 18V17C7 14.2386 9.23858 12 12 12V12C14.7614 12 17 14.2386 17 17V18\" stroke-linecap=\"round\"></path><path d=\"M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"12\" cy=\"12\" r=\"10\"></circle></svg>", "set:p:Personalization": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 8L16 10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 8L8 10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 16C9 16 10 17 12 17C14 17 15 16 15 16\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 8L12 13L11 13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Themes": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"size-3.5\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z\"></path></svg>", "set:p:Notifications": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M19 8C20.6569 8 22 6.65685 22 5C22 3.34315 20.6569 2 19 2C17.3431 2 16 3.34315 16 5C16 6.65685 17.3431 8 19 8Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M21 12V15C21 18.3137 18.3137 21 15 21H9C5.68629 21 3 18.3137 3 15V9C3 5.68629 5.68629 3 9 3H12\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Archived Chats": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M7 6L17 6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 9L17 9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 17H15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 12H2.6C2.26863 12 2 12.2686 2 12.6V21.4C2 21.7314 2.26863 22 2.6 22H21.4C21.7314 22 22 21.7314 22 21.4V12.6C22 12.2686 21.7314 12 21.4 12H21M3 12V2.6C3 2.26863 3.26863 2 3.6 2H20.4C20.7314 2 21 2.26863 21 2.6V12M3 12H21\"></path></svg>", "set:p:Data Controls": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M8.5 11.5L11.5 14.5L16.5 9.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5 18L3.13036 4.91253C3.05646 4.39524 3.39389 3.91247 3.90398 3.79912L11.5661 2.09641C11.8519 2.03291 12.1481 2.03291 12.4339 2.09641L20.096 3.79912C20.6061 3.91247 20.9435 4.39524 20.8696 4.91252L19 18C18.9293 18.495 18.5 21.5 12 21.5C5.5 21.5 5.07071 18.495 5 18Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Usage": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M16 20V12M16 12L19 15M16 12L13 15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 14L12 6L15 9L20 4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:General": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Authentication": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"2 2 20 20\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Users": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z\"></path></svg>", "set:a:Teams": "<svg class=\"size-3.5\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1 20V19C1 15.134 4.13401 12 8 12C11.866 12 15 15.134 15 19V20\"></path><path d=\"M13 14C13 11.2386 15.2386 9 18 9C20.7614 9 23 11.2386 23 14V14.5\"></path><path d=\"M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z\"></path><path d=\"M18 9C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9Z\"></path></svg>", "set:a:Groups": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z\"></path></svg>", "set:a:Features": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path d=\"M14 20.4V14.6C14 14.2686 14.2686 14 14.6 14H20.4C20.7314 14 21 14.2686 21 14.6V20.4C21 20.7314 20.7314 21 20.4 21H14.6C14.2686 21 14 20.7314 14 20.4Z\"></path><path d=\"M3 20.4V14.6C3 14.2686 3.26863 14 3.6 14H9.4C9.73137 14 10 14.2686 10 14.6V20.4C10 20.7314 9.73137 21 9.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z\"></path><path d=\"M14 9.4V3.6C14 3.26863 14.2686 3 14.6 3H20.4C20.7314 3 21 3.26863 21 3.6V9.4C21 9.73137 20.7314 10 20.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z\"></path><path d=\"M3 9.4V3.6C3 3.26863 3.26863 3 3.6 3H9.4C9.73137 3 10 3.26863 10 3.6V9.4C10 9.73137 9.73137 10 9.4 10H3.6C3.26863 10 3 9.73137 3 9.4Z\"></path></svg>", "set:a:System Model": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" aria-hidden=\"true\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z\"></path></svg>", "set:a:Interface": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M2 19V5C2 3.89543 2.89543 3 4 3H20C21.1046 3 22 3.89543 22 5V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z\"></path><path d=\"M2 7L22 7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5 5.01L5.01 4.99889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 5.01L8.01 4.99889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M11 5.01L11.01 4.99889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Analytics": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M16 16L16 8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 16L12 11\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 16L8 13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z\"></path></svg>", "set:a:Database": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path d=\"M5 12V18C5 18 5 21 12 21C19 21 19 18 19 18V12\"></path><path d=\"M5 6V12C5 12 5 15 12 15C19 15 19 12 19 12V6\"></path><path d=\"M12 3C19 3 19 6 19 6C19 6 19 9 12 9C5 9 5 6 5 6C5 6 5 3 12 3Z\"></path></svg>", "set:a:Connections": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M8 15.4V8.6C8 8.26863 8.26863 8 8.6 8H15.4C15.7314 8 16 8.26863 16 8.6V15.4C16 15.7314 15.7314 16 15.4 16H8.6C8.26863 16 8 15.7314 8 15.4Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 4.6V19.4C20 19.7314 19.7314 20 19.4 20H4.6C4.26863 20 4 19.7314 4 19.4V4.6C4 4.26863 4.26863 4 4.6 4H19.4C19.7314 4 20 4.26863 20 4.6Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17 4V2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 4V2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 4V2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 20V22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 20V22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17 20V22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 17H22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 12H22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 7H22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 17H2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 12H2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 7H2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Models": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" aria-hidden=\"true\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M13.084 17.204 12 21l-1.084-3.796a6 6 0 0 0-4.12-4.12L3 12l3.796-1.084a6 6 0 0 0 4.12-4.12L12 3l1.084 3.796a6 6 0 0 0 4.12 4.12L21 12l-3.796 1.084a6 6 0 0 0-4.12 4.12Z\"></path></svg>", "set:a:Subagents": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M1 20V19C1 15.134 4.13401 12 8 12V12C11.866 12 15 15.134 15 19V20\" stroke-linecap=\"round\"></path><path d=\"M13 14V14C13 11.2386 15.2386 9 18 9V9C20.7614 9 23 11.2386 23 14V14.5\" stroke-linecap=\"round\"></path><path d=\"M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M18 9C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Integrations": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M4 14V18.4C4 18.7314 4.26863 19 4.6 19H10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 14V18.4C19 18.7314 18.7314 19 18.4 19H14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 5H18.4C18.7314 5 19 5.26863 19 5.6V10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 10V5.6C4 5.26863 4.26863 5 4.6 5H10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 19V20C14 21.1046 13.1046 22 12 22C10.8954 22 10 21.1046 10 20V19\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 10H5C6.10457 10 7 10.8954 7 12C7 13.1046 6.10457 14 5 14H4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 10H20C21.1046 10 22 10.8954 22 12C22 13.1046 21.1046 14 20 14H19\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 5V4C14 2.89543 13.1046 2 12 2C10.8954 2 10 2.89543 10 4V5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Documents": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M4 21.4V2.6C4 2.26863 4.26863 2 4.6 2H16.2515C16.4106 2 16.5632 2.06321 16.6757 2.17574L19.8243 5.32426C19.9368 5.43679 20 5.5894 20 5.74853V21.4C20 21.7314 19.7314 22 19.4 22H4.6C4.26863 22 4 21.7314 4 21.4Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 10L16 10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 18L16 18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 14L12 14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 2V5.4C16 5.73137 16.2686 6 16.6 6H20\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Web Search": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2.5 12.5L8 14.5L7 18L8 21\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17 20.5L16.5 18L14 17V13.5L17 12.5L21.5 13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 5.5L18.5 7L15 7.5V10.5L17.5 9.5H19.5L21.5 10.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2.5 10.5L5 8.5L7.5 8L9.5 5L8.5 3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Images & Videos": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 16L10 13L21 18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 10C14.8954 10 14 9.10457 14 8C14 6.89543 14.8954 6 16 6C17.1046 6 18 6.89543 18 8C18 9.10457 17.1046 10 16 10Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Audio": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M1 13.8571V10.1429C1 9.03829 1.89543 8.14286 3 8.14286H5.9C6.09569 8.14286 6.28708 8.08544 6.45046 7.97772L12.4495 4.02228C13.1144 3.5839 14 4.06075 14 4.85714V19.1429C14 19.9392 13.1144 20.4161 12.4495 19.9777L6.45046 16.0223C6.28708 15.9146 6.09569 15.8571 5.9 15.8571H3C1.89543 15.8571 1 14.9617 1 13.8571Z\"></path><path d=\"M17.5 7.5C17.5 7.5 19 9 19 11.5C19 14 17.5 15.5 17.5 15.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20.5 4.5C20.5 4.5 23 7 23 11.5C23 16 20.5 18.5 20.5 18.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Functions": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5\"></path></svg>", "set:a:Code Execution": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" aria-hidden=\"true\" stroke-width=\"2\" class=\"size-3.5\"><path d=\"M13 16H18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6 8L10 12L6 16\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2 18V6C2 4.89543 2.89543 4 4 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Pipelines": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><rect width=\"7\" height=\"5\" rx=\"0.6\" transform=\"matrix(0 -1 -1 0 22 21)\"></rect><rect width=\"7\" height=\"5\" rx=\"0.6\" transform=\"matrix(0 -1 -1 0 7 15.5)\"></rect><rect width=\"7\" height=\"5\" rx=\"0.6\" transform=\"matrix(0 -1 -1 0 22 10)\"></rect><path d=\"M17 17.5H13.5C12.3954 17.5 11.5 16.6046 11.5 15.5V8.5C11.5 7.39543 12.3954 6.5 13.5 6.5H17\"></path><path d=\"M11.5 12H7\"></path></svg>", "set:p:About": "<svg aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" stroke-width=\"2\"><path d=\"M12 11.5V16.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 7.51L12.01 7.49889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Themes": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"size-3.5\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z\"></path></svg>"};

  const SVG = {
    // Sidebar/icons/EditPencil.svelte — sidebar "New Chat"
    editPencil: icon(['M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942']),
    // Sidebar/icons/Search.svelte
    search: icon(['M17 17L21 21', 'M3 11C3 15.4183 6.58172 19 11 19C13.213 19 15.2161 18.1015 16.6644 16.6493C18.1077 15.2022 19 13.2053 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11Z']),
    // Sidebar/icons/Notes.svelte
    // Sidebar/icons/Workspace.svelte
    // Sidebar/icons/Code.svelte — "Playground"
    // icons/ChevronDown.svelte — the model selector's trigger caret
    // icons/Sidebar.svelte — sidebar collapse toggle
    panel: icon(['M19 21L5 21C3.89543 21 3 20.1046 3 19L3 5C3 3.89543 3.89543 3 5 3L19 3C20.1046 3 21 3.89543 21 5L21 19C21 20.1046 20.1046 21 19 21Z', 'M9.5 21V3', 'M5.5 10L7.25 12L5.5 14']),
    // InputMenu.svelte on dev: Capture, Attachments and Capture Audio
    // IntegrationsMenu.svelte: the Tools page's settings gear (Cog6)
    // layout/InboxPanel.svelte: Notifications, beside the sidebar toggle
    bell: icon(['M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0']),
    // chat/Tabs.svelte: the tab's chat glyph and New tab, both 14px
    chatRound: icon(['M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z']),
    tabChat: icon(['M8 10L12 10L16 10', 'M8 14L10 14L12 14', 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z']),
    tabPlus: icon(['M6 12H12M18 12H12M12 12V6M12 12V18']),
    // the tab bar's Status and Split screen buttons, at stroke-width 1
    status: icon(['<circle cx="5" cy="6.5" r="1.25"></circle>', '<circle cx="5" cy="12" r="1.25"></circle>', '<circle cx="5" cy="17.5" r="1.25"></circle>', 'M10 6.5h10M10 12h10M10 17.5h10'], { strokeWidth: '1' }),
    split: icon(['<rect x="4" y="4" width="16" height="16" rx="1.5"></rect>', 'M12 20V4'], { strokeWidth: '1' }),
    // MessageInput.svelte: Model controls, at stroke-width 1.5
    // icons/EllipsisHorizontal.svelte
    dots: icon(['M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z']),
    // icons/ChatPlus.svelte — mobile navbar "New Chat"
    chatPlus: icon(['M9 12H12M15 12H12M12 12V9M12 12V15', 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z']),
    // icons/ChatBubbleDotted.svelte — Temporary Chat (dashes are part of the glyph)
    chatBubbleDotted: icon(['<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.5 3.5"></path>']),
    // icons/PlusAlt.svelte — input bar "More"
    plusAlt: icon(['M6 12H12M18 12H12M12 12V6M12 12V18']),
    // icons/Mic.svelte — "Dictate"
    // Sidebar/icons/MoreHorizontal.svelte — the per-chat menu trigger
    moreHorizontal: icon([
      'M20 12.5C20.2761 12.5 20.5 12.2761 20.5 12C20.5 11.7239 20.2761 11.5 20 11.5C19.7239 11.5 19.5 11.7239 19.5 12C19.5 12.2761 19.7239 12.5 20 12.5Z',
      'M12 12.5C12.2761 12.5 12.5 12.2761 12.5 12C12.5 11.7239 12.2761 11.5 12 11.5C11.7239 11.5 11.5 11.7239 11.5 12C11.5 12.2761 11.7239 12.5 12 12.5Z',
      'M4 12.5C4.27614 12.5 4.5 12.2761 4.5 12C4.5 11.7239 4.27614 11.5 4 11.5C3.72386 11.5 3.5 11.7239 3.5 12C3.5 12.2761 3.72386 12.5 4 12.5Z',
    ], { fill: 'currentColor', strokeWidth: '2' }),
    // The input bar's menus (InputMenu.svelte, IntegrationsMenu.svelte,
    // ModelSelector/Selector.svelte) and their icons/*.svelte glyphs
    chevronRightAlt: icon(['m8.25 4.5 7.5 7.5-7.5 7.5']),
    // The feature pills draw their icons a little heavier (MessageInput.svelte)
    // Navbar: Temporary Chat on (ChatBubbleDottedChecked), the placeholder's
    // EyeSlash, and Chat Controls' collapsible chevrons
    chatBubbleDottedChecked: icon(['M8 12L11 15L16 10', '<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.5 3.5"></path>']),
    chevronUpSm: icon(['m4.5 15.75 7.5-7.5 7.5 7.5'], { strokeWidth: '2' }),
    chevronDownSm: icon(['m19.5 8.25-7.5 7.5-7.5-7.5'], { strokeWidth: '2' }),
    // Sidebar/icons for the chat menu and the user menu
    share: icon(['M18 22C19.6569 22 21 20.6569 21 19C21 17.3431 19.6569 16 18 16C16.3431 16 15 17.3431 15 19C15 20.6569 16.3431 22 18 22Z', 'M18 8C19.6569 8 21 6.65685 21 5C21 3.34315 19.6569 2 18 2C16.3431 2 15 3.34315 15 5C15 6.65685 16.3431 8 18 8Z', 'M6 15C7.65685 15 9 13.6569 9 12C9 10.3431 7.65685 9 6 9C4.34315 9 3 10.3431 3 12C3 13.6569 4.34315 15 6 15Z', '<path d="M15.5 6.5L8.5 10.5" stroke-linecap="butt" stroke-linejoin="miter"/>', '<path d="M8.5 13.5L15.5 17.5" stroke-linecap="butt" stroke-linejoin="miter"/>']),
    download: icon(['M6 20L18 20', 'M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5']),
    chatCheck: icon(['M8 12L11 15L16 10', 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z']),
    pin: icon(['M9.5 14.5L3 21', 'M5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.4974 13.1944L21.0065 8.5211L15.1568 2.67141L10.4834 8.18034L6.69713 7.78823L5.00007 9.48528Z']),
    pinSlash: icon(['M9.5 14.5L3 21', 'M7.67602 7.8896L6.69713 7.78823L5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.7879 16M11.4847 7L15.1568 2.67141L21.0065 8.5211L16.6991 12.175', 'M3 3L21 21']),
    copy: icon(['M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20Z', 'M15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9']),
    folder: icon(['M2 11V4.6C2 4.26863 2.26863 4 2.6 4H8.77805C8.92127 4 9.05977 4.05124 9.16852 4.14445L12.3315 6.85555C12.4402 6.94876 12.5787 7 12.722 7H21.4C21.7314 7 22 7.26863 22 7.6V11M2 11V19.4C2 19.7314 2.26863 20 2.6 20H21.4C21.7314 20 22 19.7314 22 19.4V11M2 11H22']),
    archiveBox: icon(['m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z'], { strokeWidth: '1.7' }),
    trash: icon(['M20 9L18.005 20.3463C17.8369 21.3026 17.0062 22 16.0353 22H7.96474C6.99379 22 6.1631 21.3026 5.99496 20.3463L4 9', 'M21 6L15.375 6M3 6L8.625 6M8.625 6V4C8.625 2.89543 9.52043 2 10.625 2H13.375C14.4796 2 15.375 2.89543 15.375 4V6M8.625 6L15.375 6']),
    emojiFace: icon(['M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22Z', 'M16.5 14.5C16.5 14.5 15 16.5 12 16.5C9 16.5 7.5 14.5 7.5 14.5', '<path fill="currentColor" d="M15.5 9C15.2239 9 15 8.77614 15 8.5C15 8.22386 15.2239 8 15.5 8C15.7761 8 16 8.22386 16 8.5C16 8.77614 15.7761 9 15.5 9Z"/>', '<path fill="currentColor" d="M8.5 9C8.22386 9 8 8.77614 8 8.5C8 8.22386 8.22386 8 8.5 8C8.77614 8 9 8.22386 9 8.5C9 8.77614 8.77614 9 8.5 9Z"/>']),
    // icons/XMark.svelte: a 20-unit filled glyph, unlike the stroked set
    xMark: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/></svg>',
  };

  // Sidebar/ChatItem.svelte. days and made: how long ago it was last used and begun
  const chatRow = (key, title, age, days, made, open, archived) => `<div class="side-item${open ? ' active selected' : ''}" id="sidebar-chat-item" data-chat="${key}" data-days="${days}" data-made="${made}"${archived ? ' data-archived hidden' : ''} draggable="true"><span class="chat-ico">${SVG.chatRound}</span><span class="label">${title}</span><span class="age">${age}</span>${CHAT_MENU}</div>`;
  // Days since last Friday, when the automation wrote its digest
  const FRIDAY = (new Date().getDay() + 2) % 7 || 7;
  const CHAT_MENU = '<span class="chat-actions"><span class="chat-menu-btn" data-tip="More">' + SVG.moreHorizontal + '</span></span>';

  // The mock's pages (mock/core.js), and what draws its messages (mock/messages.js)
  const PAGES = window.TDPMock;
  const DRAW = PAGES.draw(LOGO);
  const SURFACES = window.TDPSurfaces;
  // The chats of mock/contents/. Those that help a newcomer most stand in Pinned
  const CHATS = PAGES.contents.chats || [], PINNED = ['first-theme', 'share-theme'];
  const kept = (chat) => chatRow(chat.key, chat.title, chat.days < 7 ? chat.days + 'd' : Math.floor(chat.days / 7) + 'w', chat.days, chat.made, false, chat.archived);

  // What Preview Model answers when a follow-up is clicked, in the order new
  // follow-ups are offered. Every follow-up in the mock chats has an answer.
  const MOCK_REPLIES = [
    ['How do I import one of these presets into my instance?',
      '<p>Three ways, all from the designer in Open WebUI:</p><ul>' +
      '<li><b>Install on my Open WebUI</b> on any gallery preset opens your designer with the import ready. Nothing installs until you confirm it.</li>' +
      '<li>Download the preset and drop the file anywhere on the designer.</li>' +
      '<li>Paste a preset\'s address into its tab\'s <b>Import</b> dialog and choose <b>Load URL</b>.</li></ul>' +
      '<p>A theme with a Canvas FX script asks before it runs, since the script runs for everyone who sees the theme.</p>'],
    ['Which presets look best with Surfaces on?',
      '<p>The ones with something behind the interface to show: a Canvas FX animation or a gradient. The chat lets both through anyway. <b>Surfaces</b> does the same for the sidebar, the menus and the dialogs, each with its own opacity and blur.</p>' +
      '<p>Dark palettes with little chroma carry it best, because text stays readable over a busy background. To compare the four looks here, open <b>Settings</b>, then <b>Themes</b>, and pick one in the <b>Surfaces</b> tab.</p>'],
    ['Can I combine a Canvas FX script with a gradient background?',
      '<p>Yes. Each mode has its own gradient and its own Canvas FX, and both can be on. The gradient paints the page, and the animation draws on a canvas above it.</p>' +
      '<p>A script that clears its canvas each frame, rather than filling it, lets the gradient show through between its shapes. One that paints a full background covers it.</p>'],
    ['Can Dark and Light have different palettes?',
      '<p>Yes. Each mode has its own hue, chroma and lightness, and its own background. A palette that glows in the dark is often too strong on white, so Light usually wants less chroma.</p>' +
      '<p>In the Studio, switch off <b>Same palette in both modes</b> and design them one by one.</p>'],
    ['Do regenerated responses keep the same theme variables?',
      '<p>They do. The theme lives on the page, not in a message: every response, regenerated or not, reads the same <code>--color-base-*</code> variables. Switch branches with the pager and nothing changes but the text.</p>'],
    ['Which mode should I preview first for a new preset?',
      '<p>The one most of your users use. On most instances that\'s Dark, so start there, then check Light: a palette that looks right in the dark can wash out text once the surfaces turn pale.</p>'],
    ['Why OKLCH instead of HSL for the ramp?',
      '<p>In OKLCH, equal steps of lightness look equal. In HSL a yellow and a blue at the same lightness look nothing alike, so a ramp built on it jumps in brightness as the hue moves.</p>' +
      '<p>Open WebUI\'s own grays are OKLCH too, so a ramp without chroma looks like them, and every hue you pick keeps the same contrast between steps.</p>'],
    ['How do I keep contrast accessible across all twelve steps?',
      '<p>Watch the text-on-surface pairs rather than the steps one by one. The designer\'s contrast report rates each pair the theme actually uses against WCAG: 4.5 for AA and 7 for AAA, at normal text size.</p>' +
      '<p>Chroma is usually what breaks it. A strongly colored ramp can pass in Dark and fail in Light, so check both.</p>'],
    ['Can I pin a single step and regenerate the rest?',
      '<p>Yes: set the step\'s color in the variable grid and lock it with 🔒. Moving the hue, chroma or lightness sliders then regenerates every other step and leaves the locked one as you set it.</p>'],
    ['What data does the engine stream to my script?',
      '<p>Everything arrives through <code>self.onmessage</code>:</p><ul>' +
      '<li><code>init</code> with the canvas, its size and the theme\'s palette</li>' +
      '<li><code>resize</code>, and the mouse, click and touch events</li>' +
      '<li><code>theme</code> whenever the palette or the mode changes</li>' +
      '<li><code>context</code> as the chat grows: the message count, characters and estimated tokens, and the exact token count after each reply when the model reports usage</li></ul>' +
      DRAW.code('javascript', 'self.onmessage = (e) => {\n  if (e.data.type === \'context\') grow(e.data.estimatedTokens);\n};') +
      '<p>This chat is sending it right now: each answer here adds to the count.</p>'],
    ['How expensive are these effects on a laptop GPU?',
      '<p>It depends on the script. They run in a Web Worker on an <code>OffscreenCanvas</code>, so drawing never blocks the chat itself, but the device still does the work.</p>' +
      '<p>Particle fields and line drawings are light. Full-screen WebGL shaders are the heaviest. If a device struggles, turn Canvas FX off for that mode, or switch it off for everyone with the <b>Enable Canvas FX</b> valve.</p>'],
    ['Can a script react to which model is selected?',
      '<p>Not from the engine: it doesn\'t send the model. With the <b>Enable Canvas Api Access</b> valve on, a script gets the user\'s token and the instance address, and can ask Open WebUI\'s API for anything the user can see, the models included.</p>' +
      '<p>Leave that valve off unless you trust every script you install.</p>'],
    ['How do I animate a gradient without it feeling busy?',
      '<p>Slow it down and narrow it. A longer animation speed (the slider is in seconds per cycle) and stops close together in hue read as a slow drift rather than motion.</p>' +
      '<p>Lowering its Strength helps too: the gradient stays behind the chat instead of competing with it.</p>'],
    ['Which gradients hold up in light mode?',
      '<p>Pale ones with little chroma. In Light, the surfaces are near white, so a saturated gradient shows through as a tint on everything, text included.</p>' +
      '<p>Keep a separate gradient for Light, or lower its Strength there. Each mode has its own.</p>'],
    ['Can I export a gradient I built back out as a preset?',
      '<p>Yes. Save it to the gradient gallery from the Gradient tab, and its export button downloads it as a preset file anyone can import. The whole gallery exports at once too.</p>'],
    ['What Strength works best for mesh gradients?',
      '<p>Lower than you\'d think. A mesh stacks several soft color points, so it reads stronger than a linear gradient at the same Strength.</p>' +
      '<p>Start in the middle of the slider and raise it until the colors are as strong as you want.</p>'],
    ['Can the gradient animate only when the chat is idle?',
      '<p>Not the gradient itself: once it animates, it runs all the time. A Canvas FX script can, though, since it hears about the chat through <code>context</code> messages. It can pause while the count is changing and drift once it settles.</p>'],
    ['Which containers get transparency applied?',
      '<p>The app\'s wrapper, the chat and the panels of a page. The sidebar keeps its own color, and so do menus, dialogs and the sign-in card, until <b>Surfaces</b> changes that.</p>' +
      '<p>Buttons, inputs and labels keep theirs too, so controls stay visible over any background.</p>'],
    ['How do I keep code blocks readable over an effect?',
      '<p>They already are: a code block keeps its solid background, black in Dark and white in Light. To let a little of the effect through, add this to the theme\'s custom CSS:</p>' +
      DRAW.code('css', '.cm-editor, .cm-gutters {\n  background: color-mix(in srgb, var(--color-base-950) 70%, transparent) !important;\n}') +
      '<p>Stay above 60%, or the comments in the code get hard to read.</p>'],
    ['Does a glass sidebar cost much performance?',
      '<p>Some. A backdrop blur redraws whatever moves behind it, so it costs the most over an animation. On most devices it\'s fine.</p>' +
      '<p>If scrolling or the animation stutters, set the <b>Sidebar</b> row of the <b>Surfaces</b> tab to 100% to make the sidebar solid.</p>'],
    ['How do I submit a preset to this gallery?',
      '<p>For a theme, <b>Submit to the gallery</b> in the Studio opens the submission form with your theme filled in. A bot checks it, screenshots it in every mode and links a preview of it, and it opens the pull request for you.</p>' +
      '<p>Canvas FX scripts, CSS snippets and gradients go in through a pull request on GitHub.</p>'],
    ['Can I preview a preset before importing it?',
      '<p>Yes. Every preset in the gallery opens a live preview like this one: themes on a mock Open WebUI in each mode, and animations you can move the mouse over. Start one in the Studio to change it before you take it home.</p>'],
    ['What makes a good Canvas FX submission?',
      '<p>One that runs well in a Web Worker and fits any theme:</p><ul>' +
      '<li>no <code>document</code> or <code>window</code>: the canvas comes with <code>init</code></li>' +
      '<li>a <code>requestAnimationFrame</code> loop, and no heartbeat: the engine reads nothing a script posts back</li>' +
      '<li>handles <code>resize</code></li>' +
      '<li>its settings in a <code>CONFIG</code> object, so the designer can show them as sliders</li>' +
      '<li>colors from the theme\'s palette, so it suits every theme</li></ul>'],
  ].map(([q, body]) => ({ q, body: DRAW.prose(body) }));

  // What Preview Model says to a message of the visitor's own, picked by the
  // words in it. The first that fits counts, and the last one fits everything
  const MOCK_TOPICS = [
    ['poem|haiku|rhyme|verse|song',
      '<p>Here is one about your theme:</p><blockquote>A hue at dusk, a quiet gray,<br>the sidebar folds the light away.<br>One accent burns where links are read,<br>and all the rest stays calm instead.</blockquote>' +
      '<p>Quotes like that one take their border and their softer color from the palette.</p>'],
    ['table|compare|versus|spreadsheet',
      '<p>A table shows how the lines and the small text of your theme hold up:</p>' +
      DRAW.table(['Surface', 'Dark', 'Light'], [['Page', '<code>900</code>', '<code>0</code>'], ['Sidebar', '<code>950</code>', '<code>50</code>'],
        ['Your message', '<code>850</code>', '<code>50</code>'], ['Text', '<code>300</code>', '<code>700</code>']]) +
      '<p>The numbers are the steps of the palette each one reads.</p>'],
    ['code|css|script|function|python|javascript|html',
      '<p>Here is a small one. It tints the message box while you type in it:</p>' +
      DRAW.code('css', '#message-input-container:focus-within {\n  border-color: var(--tdp-accent);\n  box-shadow: 0 0 0 1px var(--tdp-accent);\n}') +
      '<p>Put it into the theme\'s <b>Custom CSS</b> and click into the box. The colors of the code itself belong to Open WebUI and stay the same in every theme.</p>'],
    ['list|steps?|checklist|to-?dos?|plan|how do i start',
      '<p>This order works well for a new theme:</p><ol>' +
      '<li><b>Hue and chroma</b> first, on Dark</li><li>Then the <b>lightness</b>, until the sidebar and the page part</li>' +
      '<li>The same for <b>Light</b>, which needs less chroma</li><li>A <b>gradient</b> or an animation, if you want one</li><li>A last look at the contrast report</li></ol>'],
    ['contrast|readab|legib|wcag|accessib',
      '<p>For text at normal size, WCAG asks for a contrast of <b>4.5</b> to 1 (AA), or <b>7</b> to 1 for AAA.</p>' +
      '<ul><li>Check the smallest text first: the ages in the sidebar, and this reply\'s details</li><li>Strong chroma costs contrast, most of all in Light</li><li>A gradient or an animation behind the text counts too</li></ul>' +
      '<p>The Studio rates every pair your theme uses while you change it.</p>'],
    ['dark|light|night|modes?',
      '<p>Dark and Light each have a palette of their own. Switch the mode above this preview: this chat, your draft and the open tabs stay as they are.</p>' +
      '<p>A hue that glows in Dark often looks washed out in Light. Lower its <b>chroma</b> there and keep the hue, and both still belong together.</p>'],
    ['colou?rs?|palettes?|hues?|themes?|shades?|gr[ae]ys?|teal|blue|green|red|purple|pink|orange',
      '<p>Three numbers make the whole palette:</p><ul>' +
      '<li><b>Hue</b> picks the family, from 0 to 360. 192 is a teal, 290 a violet</li>' +
      '<li><b>Chroma</b> says how strong it is. Surfaces stay calm up to about 30</li>' +
      '<li><b>Lightness</b> moves all twelve steps darker or brighter</li></ul>' +
      '<p>Everything here reads those steps, so one slider changes every surface at once.</p>'],
    ['thanks?|thank you|great|nice|cool|awesome|love it',
      '<p>Glad you like it. When the theme is ready, <b>Download</b> in the Studio saves it as a file you can import into Open WebUI.</p>'],
    ['hi|hello|hey|good (morning|afternoon|evening)|who are you|what are you',
      '<p>Hello! I\'m <b>Preview Model</b>. This is a mock of Open WebUI, so no real model answers here, and nothing you type leaves your browser.</p>' +
      '<p>Ask me about <b>colors</b>, <b>contrast</b> or <b>code</b>, or for a <b>table</b>, a <b>list</b> or a <b>poem</b>, and see how your theme wears each of them.</p>'],
    ['',
      '<p>I can\'t really answer that: this is a mock of Open WebUI without a model behind it, and what you type stays in your browser.</p>' +
      '<p>What I can do is show your theme on a reply. Ask about <b>colors</b>, <b>contrast</b> or <b>dark and light</b>, or for some <b>code</b>, a <b>table</b>, a <b>list</b> or a <b>poem</b>.</p>'],
  ].map(([words, body]) => ({ words, body: DRAW.prose(body) }));

  // The chats of mock/contents/, drawn like those written below
  const MORE_CHATS = Object.fromEntries([...(PAGES.contents.chats || []), ...(PAGES.contents.shared || [])].map((chat) => {
    let session = 0;
    return [chat.key, { title: chat.title, html: DRAW.from(chat.days, chat.rows.map((row, i) => {
      if (row.you) return DRAW.userRow(DRAW.marks(row.text).replace(/\n/g, '<br>'), i > 0);
      const tokens = Math.round(row.text.length / 3.8);
      session += tokens + 40;
      return DRAW.aiRow(`Response Speed: 98.6 t/s | Total Duration: ${(tokens / 98.6).toFixed(1)}s | Eval Count: ${tokens} | Session: ${session} tokens`, DRAW.markdown(row.text), i === chat.rows.length - 1 && chat.next.length ? chat.next : null);
    }).join('')) }];
  }));

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // What of the mock depends on the theme, apart from its mode. The frame is built with it, and takes that of
  // another theme while it runs (the message 'theme'), which is much faster than building it anew
  function themeParts(opts) {
    const varsOut = Object.assign({}, opts.vars);
    // A theme from before the base scale (only --color-gray-*) still paints
    // its steps
    STEPS.forEach((step) => { if (!varsOut[`--app-base-${step}`] && varsOut[`--color-gray-${step}`]) varsOut[`--app-base-${step}`] = varsOut[`--color-gray-${step}`]; });
    const varLines = Object.entries(varsOut).filter(([k]) => !/^--color-gray-\d+$/.test(k)).map(([k, v]) => `  ${k}: ${v};`).join('\n');
    const name = (on, text) => (on ? [text] : []);
    return {
      css: {
        'theme-vars': `:root {\n${varLines}\n}`,
        'theme-through': opts.transparent || opts.canvasScript
          ? `${opts.transparent ? 'body { background: transparent !important; }\n' : ''}.app, main, main nav { background: transparent !important; }\n.set-panel { background: transparent; }` : '',
        'theme-surfaces': opts.surfaces || '',
        'theme-gradient': gradientCss(opts.gradient),
        'theme-customCss': String(opts.customCSS || ''),
      },
      effects: [...name(opts.canvasScript, 'canvas'), ...name(opts.gradient, 'gradient'), ...name(opts.transparent, 'page')].join(' '),
      canvasScript: opts.canvasScript || '',
    };
  }

  function buildMockSrcdoc(opts) {
    // opts: { modeKey, vars, customCSS, surfaces, transparent, ... }.
    // Layout metrics mirror Open WebUI's components: 245px sidebar
    // (stores/index.ts), 13px sidebar rows, text-xs time-range labels,
    // max-w-3xl chat column, 0.9375rem prose (markdown-prose), size-7
    // rounded-2xl avatars, rounded-3xl gray-850 user bubbles, and the
    // translucent shadowed rounded-3xl input shell (MessageInput.svelte).
    const isLight = opts.modeKey === 'light';
    const parts = themeParts(opts), inStyle = (css) => css.replace(/<\//g, '<\\/');
    const htmlClass = isLight ? 'light' : 'dark';
    // tailwind.css on dev: every base-* utility reads --color-base-*, which
    // reads --app-base-* and falls back to grey. The designer points the old
    // --color-gray-* names at the base scale, so theme CSS that still reads
    // them gets the theme's colours.
    const baseLines = ['  --color-base-0: var(--app-base-0, #fff);']
      .concat(STEPS.map((step) => `  --color-base-${step}: var(--app-base-${step});\n  --color-gray-${step}: var(--app-base-${step});`))
      .concat(['  --color-base-1000: var(--app-base-1000, #000);']).join('\n');

    const bg = isLight ? 'var(--color-base-0)' : 'var(--color-base-900)';
    const sidebarBg = isLight ? 'var(--color-base-50)' : 'var(--color-base-950)';
    const textMain = isLight ? 'var(--color-base-800)' : 'var(--color-base-100)';
    const textSoft = isLight ? 'var(--color-base-700)' : 'var(--color-base-300)';
    const textMuted = isLight ? 'var(--color-base-500)' : 'var(--color-base-500)';
    const textFaint = isLight ? 'var(--color-base-400)' : 'var(--color-base-600)';
    const border = isLight ? 'var(--color-base-100)' : 'var(--color-base-800)';
    const borderSubtle = isLight
      ? 'color-mix(in srgb, var(--color-base-100) 40%, transparent)'
      : 'color-mix(in srgb, var(--color-base-850) 30%, transparent)';
    const bubble = isLight ? 'var(--color-base-50)' : 'var(--color-base-850)';
    const itemHover = isLight ? 'var(--color-base-50)' : 'var(--color-base-900)';
    const navHover = isLight
      ? 'color-mix(in srgb, var(--color-base-50) 40%, transparent)'
      : 'color-mix(in srgb, var(--color-base-800) 40%, transparent)';
    const activeItem = isLight ? 'rgb(0 0 0 / 0.035)' : 'rgb(255 255 255 / 0.045)';
    // Chat prose follows the theme on dev (tailwind.css's .prose block):
    // body base-700, or base-300 inverted in dark modes; bold, links and
    // headings base-900, or base-0 inverted
    const proseText = isLight ? 'var(--color-base-700)' : 'var(--color-base-300)';
    const ageText = isLight ? 'var(--color-base-400)' : 'var(--color-base-500)';

    return `<!DOCTYPE html>
<html lang="en" dir="ltr" class="${htmlClass}" data-theme="${htmlClass}">
<head><meta charset="utf-8"><title>Open WebUI</title><meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>${logoRule}</style>
<style id="theme-vars">
${inStyle(parts.css['theme-vars'])}
</style>
<style>
:root {
${baseLines}
}
/* In a layer, below those of Open WebUI's own rules (mock/open-webui.js) */
@layer mock {
  * { box-sizing: border-box; margin: 0; }
  svg { width: 1rem; height: 1rem; flex-shrink: 0; }
}
/* --app-text-scale is Open WebUI's UI Scale mechanism (app.css:27-36): the
   Interface-settings slider sets the var and html font-size scales every
   rem-based size. Px-based chrome (sidebar, nav) stays fixed, as upstream. */
:root { --app-text-scale: 1; }
html { font-size: calc(1rem * var(--app-text-scale, 1)); }
html, body { height: 100%; }
html { font-variant-ligatures: no-contextual; }
body { background: ${bg}; font-family: var(--app-font-family, -apple-system), BlinkMacSystemFont, 'Inter', ui-sans-serif, 'Segoe UI', Roboto, sans-serif; color: ${proseText}; overflow: hidden; font-size: 0.9375rem; -webkit-font-smoothing: antialiased; }
.app { display: flex; height: 100vh; position: relative; }

/* Sidebar.svelte: w-[var(--sidebar-width)]=245px, border-e, px-1 rows,
   rounded-xl px-2 py-1.5 nav items, size-4 icons, text-[13px] leading-5.
   Collapsing swaps it for the w-[42px] rail (Sidebar.svelte L806-974); the
   panel itself uses transition:slide{duration:250,axis:'x'}. */
/* Sidebar.svelte on dev: the expanded panel is solid bg-base-50
   dark:bg-base-950, with text-base-700 / base-300 at text-[0.8125rem] */
.sidebar-panel { width: var(--sidebar-width, 245px); flex-shrink: 0; background: ${sidebarBg}; border-right: 1px solid ${borderSubtle}; padding: 2px 0 0; font-size: 0.8125rem; line-height: 1.25rem; display: flex; flex-direction: column; overflow: hidden; transition: width 250ms ease, opacity 150ms ease; }
/* min-width:0 is required — flex items default to min-width:auto, which would
   floor the panel at its nowrap content width and defeat width:0 */
.app.collapsed .sidebar-panel { width: 0; min-width: 0; padding-left: 0; padding-right: 0; border-right-width: 0; opacity: 0; pointer-events: none; }

/* The collapsed rail: w-[42px] py-1 px-1, justify-between, border-e-[0.5px] */
/* Sidebar.svelte:808 — the rail carries no background class at all, just a
   hover tint, so whatever is behind the app shows straight through it */
.sidebar-rail { display: none; width: 42px; flex-shrink: 0; padding: 4px; flex-direction: column; justify-content: space-between; align-items: center; background: transparent; border-right: 0.5px solid ${borderSubtle}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-300)'}; overflow: hidden; cursor: pointer; transition: background 0.15s; }
.app.collapsed .sidebar-rail { display: flex; }
/* hover:bg-gray-50/30 dark:hover:bg-gray-800/30 — a tint, not a fill */
.sidebar-rail:hover { background: ${isLight ? 'color-mix(in srgb, var(--color-base-50) 30%, transparent)' : 'color-mix(in srgb, var(--color-base-800) 30%, transparent)'}; }
.rail-group { display: flex; flex-direction: column; align-items: center; }
/* size-8.5 / size-8 hit areas wrapping a size-[30px] rounded-lg hover target */
.rail-btn { width: 2rem; height: 2rem; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.rail-btn.lg { width: 2.125rem; height: 2.125rem; }
.rail-btn > span { width: 1.875rem; height: 1.875rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; transition: background 0.15s; }
.rail-btn:hover > span { background: ${navHover}; }
.rail-btn svg { width: 1rem; height: 1rem; }
/* the logo swaps to the sidebar-toggle glyph on hover (group-hover:hidden) */
.rail-logo img { width: 1.25rem; height: 1.25rem; border-radius: 50%; object-fit: cover; }
.rail-logo svg { display: none; }
.rail-logo:hover img { display: none; }
.rail-logo:hover svg { display: block; }
.rail-avatar { width: 1.375rem; height: 1.375rem; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #ec4899); }
.brand { position: relative; z-index: 10; display: flex; align-items: center; gap: 2px; padding: 0 4px 2px; color: ${textMain}; }
.brand-dot { width: 2.125rem; height: 2.125rem; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.brand-dot img { width: 1.25rem; height: 1.25rem; border-radius: 50%; object-fit: cover; }
.brand .brand-name { flex: 1; padding: 0 2px; font-size: 0.875rem; font-weight: 400; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brand .panel-icon { width: 1.875rem; height: 1.875rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: ${textMuted}; }
.brand .panel-icon svg { width: 1rem; height: 1rem; }
.brand .brand-bell { position: relative; width: 1.875rem; height: 1.875rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: ${textMuted}; cursor: pointer; transition: background 0.15s; }
.brand .brand-bell svg { width: 1rem; height: 1rem; }
.brand-dot:hover, .brand .panel-icon:hover, .brand .brand-bell:hover { background: ${navHover}; }
.side-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0.5rem; margin: 0 4px; border-radius: 12px; color: ${textSoft}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.8125rem; line-height: 1.25rem; }
.side-item svg { width: 1rem; height: 1rem; color: ${textSoft}; }
.side-item { cursor: pointer; transition: background 0.15s; }
.side-item:hover { background: ${navHover}; }
.side-scroll .side-item { padding: 6px 8px; }
.side-scroll .side-item:hover { background: ${itemHover}; }
.side-item.active, .side-scroll .side-item.active:hover { background: ${activeItem}; color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-200)'}; }
.side-item .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.side-item .age { flex-shrink: 0; padding-left: 8px; font-size: 0.625rem; color: ${ageText}; }
/* ChatItem.svelte: the menu sits absolute right-1 inset-y-0 mr-1.5 and is
   invisible until hover (or always, on the selected chat, which also swaps
   the time-ago indicator out and pads the title with pr-12) */
.side-scroll .side-item[data-chat] { position: relative; }
.chat-actions { position: absolute; top: 0; bottom: 0; right: 4px; margin-right: 6px; display: flex; align-items: center; visibility: hidden; }
.side-item:hover .chat-actions, .side-item.active .chat-actions { visibility: visible; }
.side-item:hover .age, .side-item.active .age { display: none; }
.side-item:hover .label, .side-item.active .label { padding-right: 20px; }
.chat-menu-btn { width: 1.25rem; height: 1.25rem; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: color 0.15s; }
.chat-menu-btn svg { width: 0.875rem; height: 0.875rem; }
.chat-menu-btn:hover { color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }
.side-item .add { margin-left: auto; color: ${textFaint}; }
.side-item .add svg { width: 0.75rem; height: 0.75rem; }
.side-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; scrollbar-width: none; padding-bottom: 10px; }
.side-scroll > * { flex-shrink: 0; }
.side-pages { padding-bottom: 10px; }
.side-pages > .side-item { height: 1.875rem; padding: 0 8px; }
.side-pages .side-item svg { width: 0.9375rem; height: 0.9375rem; }
.side-scroll::-webkit-scrollbar { display: none; }
.side-user { display: flex; align-items: center; gap: 8px; margin: 0 4px; padding: 6px 8px; border-radius: 12px; color: ${textMain}; font-weight: 400; font-size: 0.8125rem; line-height: 1.25rem; cursor: pointer; transition: background 0.15s; }
.side-user:hover { background: ${navHover}; }
.brand .panel-icon, .brand-dot { cursor: pointer; transition: background 0.15s, color 0.15s; }
.avatar { width: 1.375rem; height: 1.375rem; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #ec4899); flex-shrink: 0; }
/* a pinned model's picture, size-4 rounded (Sidebar/PinnedModelItem.svelte) */
.model-face { width: 1rem; height: 1rem; border-radius: 0.25rem; flex-shrink: 0; }

main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
/* Navbar.svelte: pt-0.5 pb-1, pl-1.5 pr-1, title text-[15px] gray-700/300,
   size-6 rounded-lg icon buttons, and the -bottom-10 gradient scrim */
/* chat/Tabs.svelte on dev: an h-9 bar (px-1.5 pr-10 gap-1) of h-7
   rounded-lg tabs, bg-base-100/40 dark:bg-base-800/25, text-sm
   base-700 / base-200, each with its chat glyph, a max-w-30 title and a
   size-4 Chat actions button; then New tab, and Status and Split screen
   on the right */
main > nav { height: 36px; padding: 0 8px 0 6px; display: flex; align-items: center; gap: 4px; color: ${textMain}; position: relative; z-index: 2; flex-shrink: 0; }
.panel-tab-strip { display: flex; align-items: center; gap: 2px; flex: 1; min-width: 0; }
.panel-tab { display: flex; align-items: center; gap: 6px; height: 28px; padding: 0 8px 0 10px; border-radius: 8px; font-size: 0.875rem; white-space: nowrap; flex-shrink: 0; cursor: pointer; background: ${isLight ? 'color-mix(in oklab, var(--color-base-1000) 3%, transparent)' : 'color-mix(in oklab, var(--color-base-0) 4.5%, transparent)'}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.panel-tab .tab-main { display: flex; align-items: center; gap: 6px; min-width: 0; height: 100%; }
.panel-tab .tab-main svg, .tab-new svg { width: 14px; height: 14px; }
.panel-tab .nav-chat-menu { display: flex; align-items: center; justify-content: center; width: 1rem; height: 1rem; border-radius: 4px; color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-400)'}; transition: background 0.1s, color 0.1s; }
.panel-tab .nav-chat-menu:hover { background: ${isLight ? 'var(--color-base-200)' : 'color-mix(in oklab, var(--color-base-0) 10%, transparent)'}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.panel-tab .nav-chat-menu svg { width: 0.75rem; height: 0.75rem; }
.tab-new { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0; color: var(--color-base-400); cursor: pointer; transition: color 0.1s; }
.tab-new:hover { color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; }
#nav-title { max-width: 7.5rem; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
nav .nav-btn { width: 1.5rem; height: 1.5rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; cursor: pointer; transition: background 0.15s, color 0.15s; }
nav .nav-btn svg { width: 1.125rem; height: 1.125rem; }
nav .nav-status svg, nav .nav-split svg { width: 1.125rem; height: 1.125rem; }
nav .nav-btn:hover { background: ${navHover}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
nav .right { margin-left: auto; display: flex; align-items: center; gap: 8px; padding-right: 4px; }
/* Temporary Chat only renders when there's no chat id — i.e. on New Chat */
nav .right .temp-chat { display: none; }
nav .right.is-new .temp-chat { display: flex; }
nav .right.is-new .nav-status { display: none; }
/* Navbar.svelte:117 gates the title block (and the chat menu inside it) on
   chat?.id, so New Chat shows neither */
nav.is-new .nav-chat-menu { display: none; }

/* Messages.svelte: rows are max-w-[58rem] px-5 mb-3 inside a full-width scroller */
#messages-container { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; padding: 8px 0 10px; display: flex; flex-direction: column; width: 100%; }
/* Only the first row is offset: the New Chat placeholder centres itself and
   must not be pushed off-centre */
#messages-container > .message-listitem:first-child { margin-top: 18px; }
/* DropdownMenu.svelte, portaled to <body> by Dropdown.svelte: rounded-xl p-0.5
   border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850
   dark:text-white shadow-lg, fixed at z-9999, flyAndScale in over 200ms */
.tdp-menu { position: fixed; z-index: 9999; display: flex; flex-direction: column; padding: 2px; border-radius: 12px; border: 1px solid ${border}; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-850)'}; color: ${isLight ? textMain : 'var(--color-base-0)'}; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); overflow: hidden; font-size: 0.8125rem; opacity: 0; transform: translateY(-8px) scale(0.95); transition: opacity 0.2s cubic-bezier(0.33, 1, 0.68, 1), transform 0.2s cubic-bezier(0.33, 1, 0.68, 1); }
.tdp-menu.in { opacity: 1; transform: none; }
/* Shortcut pills in menus: rounded-full bg-base-100 dark:bg-base-0/6 text-[0.625rem] */
.kbd { display: inline-flex; align-items: center; min-height: 1.125rem; padding: 2px 5px; border-radius: 9999px; font-size: 0.625rem; font-weight: 500; line-height: 1; white-space: nowrap; color: var(--color-base-500); background: ${isLight ? 'var(--color-base-100)' : 'color-mix(in oklab, var(--color-base-0) 6%, transparent)'}; }
.tdp-menu .mi .kbd { margin-left: auto; }
.tdp-menu .mi .chev { display: flex; margin-left: auto; color: var(--color-base-500); }

/* the sidebar's inbox: the bell swaps the rows for the notifications */
.sidebar-panel.inbox > .side-scroll { display: none; }
.side-inbox { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.side-inbox[hidden] { display: none; }
.brand .brand-bell.on { background: ${navHover}; }
/* ModelControls.svelte: a w-70 dropdown, at most 21rem tall */
#controls-pane.controls-pop { position: fixed; z-index: 9999; width: 17.5rem; max-width: calc(100vw - 2rem); max-height: min(21rem, var(--room, 100dvh)); overflow-y: auto; padding: 2px; border-radius: 12px; border: 1px solid var(--color-base-${isLight ? '100' : '800'}); background: var(--color-base-${isLight ? '0' : '850'}); color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); scrollbar-width: thin; }
#controls-pane.controls-pop[hidden] { display: none; }
.controls-pop .cc-top { display: flex; align-items: center; gap: 8px; width: 100%; height: 1.6875rem; padding: 0 8px; border: 0; border-radius: 12px; background: transparent; color: inherit; font: inherit; font-size: 0.8125rem; cursor: pointer; }
.controls-pop .cc-top span:first-child { margin-right: auto; color: var(--color-base-${isLight ? '700' : '100'}); font-size: 0.75rem; text-decoration: underline dotted ${isLight ? 'color-mix(in oklab, var(--color-base-400) 70%, transparent)' : 'var(--color-base-500)'}; text-underline-offset: 4px; }
.controls-pop .cc-top svg { width: 0.875rem; height: 0.875rem; color: var(--color-base-400); stroke-width: 1.5; }
.controls-pop .cc-top .down, .controls-pop.folded .cc-top .up { display: none; }
.controls-pop.folded .cc-top .down { display: flex; }
.controls-pop.folded .cc-body { display: none; }
.controls-pop .cc-body { flex: none; overflow: visible; padding: 2px 8px 6px; }
.controls-pop :is(.cc-head, .cc-content textarea) { line-height: 1rem; }
.controls-pop .cc-content textarea { appearance: none; resize: none; }
.controls-pop .cc-content { line-height: 1.25rem; }
.controls-pop .cc-content textarea::placeholder { color: var(--color-base-400); }
/* svelte-sonner, top right: rounded-2xl border p-3 text-[0.8125rem] */
.tdp-toasts { position: fixed; top: 32px; right: 32px; z-index: 10004; display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; width: 356px; max-width: calc(100vw - 32px); pointer-events: none; }
.tdp-toast { pointer-events: auto; display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 16px; border: 1px solid var(--color-base-${isLight ? '100' : '800'}); background: var(--color-base-${isLight ? '0' : '850'}); color: var(--color-base-${isLight ? '800' : '100'}); font-size: 0.8125rem; font-weight: 500; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1); animation: tdp-toast-in 0.2s ease-out; transition: opacity 0.2s, transform 0.2s; }
.tdp-toast.out { opacity: 0; transform: translateY(-6px); }
.tdp-toast .ok { display: flex; color: oklch(0.723 0.219 149.579); }
.tdp-toast .ok svg { width: 1rem; height: 1rem; }
.tdp-toast .t { flex: 1; }
.tdp-toast .x { display: flex; padding: 2px; color: var(--color-base-500); cursor: pointer; }
.tdp-toast .x svg { width: 12px; height: 12px; }
@keyframes tdp-toast-in { from { opacity: 0; transform: translateY(-8px); } }
/* the tab title while it's renamed, and Tags in the tab's menu */
.panel-tab.renaming { padding-right: 10px; }
.tab-rename { width: 13rem; min-width: 0; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 0.875rem; }
.tdp-tags { width: 13rem; padding: 4px 6px; font-size: 0.8125rem; }
.tdp-tags input { width: 100%; height: 1.6875rem; border: 0; outline: none; background: transparent; color: inherit; font: inherit; }
.tdp-tags input::placeholder { color: var(--color-base-${isLight ? '400' : '500'}); }
.tdp-tags-empty { padding: 4px 0 6px; font-size: 0.75rem; color: var(--color-base-500); }
.tdp-tag-list { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px 0 6px; }
.tdp-tag { padding: 2px 8px; border-radius: 9999px; font-size: 0.6875rem; background: var(--color-base-${isLight ? '100' : '800'}); }
/* ConfirmDialog: w-[32rem] rounded-3xl bg-base-0 dark:bg-base-950 */
.modal.tdp-modal.bare { padding: 0; }
.confirm-panel { margin: auto 8px; width: 32rem; max-width: calc(100% - 16px); padding: 20px; border-radius: 24px; border: 1px solid var(--color-base-${isLight ? '0' : '900'}); background: var(--color-base-${isLight ? '0' : '950'}); box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25); }
.cf-title { margin-bottom: 10px; font-size: 0.875rem; line-height: 1.25rem; font-weight: 500; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-200)'}; }
.cf-text { display: flow-root; font-size: 0.875rem; line-height: 1.25rem; color: var(--color-base-500); }
.cf-bar { display: flex; gap: 6px; margin-top: 20px; }
.cf-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font: inherit; font-size: 0.75rem; cursor: pointer; background: var(--color-base-${isLight ? '100' : '850'}); color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-0)'}; }
.cf-btn.yes { background: var(--color-base-${isLight ? '900' : '100'}); color: var(--color-base-${isLight ? '0' : '900'}); }
/* common/Modal.svelte: modal fixed inset-0 bg-base-1000/45 dark:bg-base-1000/60 */
:where(.modal.tdp-modal) { position: fixed; inset: 0; z-index: 9999; display: flex; justify-content: center; overflow-y: auto; padding: 12px; --tdp-modal-gap: 1.5rem; background: color-mix(in oklab, var(--color-base-1000) ${isLight ? '45' : '60'}%, transparent); }
/* SettingsModal.svelte: since 0.14.0 a page of its own over the whole window,
   with a nav like the sidebar's. The app behind it stays out of sight, but not
   the theme's animation or gradient */
.modal.tdp-modal.page { padding: 0; background: none; overflow: hidden; }
/* its parts too: some ask to be visible, as a message's buttons do in Accessibility Mode */
body:has(> .modal.tdp-modal.page) > .app, body:has(> .modal.tdp-modal.page) > .app * { visibility: hidden !important; }
.set-panel { position: relative; width: 100%; height: 100dvh; display: flex; background: ${bg}; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; overflow: hidden; }
.set-nav { width: 245px; flex-shrink: 0; display: flex; flex-direction: column; min-height: 0; padding-top: 4px; border-right: 1px solid ${borderSubtle}; background: ${sidebarBg}; }
.set-back, .set-search { display: flex; align-items: center; gap: 6px; height: 28px; margin: 4px 8px; padding: 0 8px; border: 0; border-radius: 8px; background: transparent; font: inherit; font-size: 0.75rem; color: var(--color-base-${isLight ? '600' : '400'}); cursor: pointer; flex-shrink: 0; }
.set-back:hover { color: var(--color-base-${isLight ? '900' : '100'}); }
.set-back svg, .set-search svg { width: 14px; height: 14px; }
.set-search { margin-top: 0; border: 1px solid ${isLight ? 'color-mix(in oklab, var(--color-base-100) 50%, transparent)' : 'color-mix(in oklab, var(--color-base-0) 4%, transparent)'}; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; cursor: text; color: var(--color-base-${isLight ? '400' : '600'}); }
.set-search input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; color: var(--color-base-${isLight ? '700' : '300'}); font: inherit; }
.set-search input::placeholder { color: var(--color-base-${isLight ? '300' : '700'}); }
.set-list { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.set-items { flex: 1; min-height: 0; overflow-y: auto; padding: 0 8px 8px; scrollbar-width: none; }
.set-group { margin: 10px 0 4px; padding: 0 8px; font-size: 0.6875rem; color: var(--color-base-${isLight ? '500' : '400'}); }
.set-group:first-child { margin-top: 4px; }
.set-group.admin { margin-top: 8px; padding-top: 12px; border-top: 1px solid ${isLight ? 'color-mix(in oklab, var(--color-base-100) 40%, transparent)' : 'color-mix(in oklab, var(--color-base-0) 2.5%, transparent)'}; }
.set-item { display: flex; align-items: center; gap: 6px; width: 100%; height: 28px; margin-bottom: 1px; padding: 0 8px; border: 0; border-radius: 8px; background: transparent; font: inherit; font-size: 0.75rem; text-align: left; color: var(--color-base-${isLight ? '700' : '300'}); cursor: pointer; }
.set-item:hover { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.set-item.active { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; background: ${activeItem}; }
.set-item svg { width: 14px; height: 14px; flex-shrink: 0; }
.set-item .set-dot { width: 6px; height: 6px; margin-left: auto; border-radius: 9999px; background: #22c55e; }
.set-item.legacy svg { width: 10px; height: 10px; margin: 0 2px; }
.set-item.legacy[aria-expanded="true"] svg { transform: rotate(90deg); }
.set-legacy[hidden] { display: none; }
.set-legacy .set-item { padding-left: 16px; }
.set-about { flex-shrink: 0; padding: 4px 8px 8px; }
.set-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.set-crumbs { display: flex; align-items: center; gap: 6px; flex-shrink: 0; height: 28px; margin-top: 8px; padding: 0 20px; font-size: 0.8125rem; line-height: 1.5; color: var(--color-base-${isLight ? '600' : '400'}); }
.set-crumbs svg { width: 12px; height: 12px; color: var(--color-base-${isLight ? '400' : '600'}); }
.set-crumbs b { font-weight: 400; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.set-scroll { flex: 1; min-height: 0; margin-top: 12px; padding: clamp(0px, calc((100% - 58rem) / 2), 24px) max(20px, calc((100% - 58rem) / 2)); overflow-y: auto; scrollbar-width: thin; }
.set-scroll.wide { margin: 4px 0 12px; padding: 0 20px; }
.set-foot { display: flex; justify-content: flex-end; flex-shrink: 0; padding: 12px 12px 12px 20px; }
.set-foot:empty { display: none; }
.set-empty { padding: 28px 0; text-align: center; font-size: 0.75rem; color: var(--color-base-500); }
/* The Themes tabs of Theme Designer Pro: the designer's own look, in the
   colors of the theme it shows. Its blue stays blue (--accent there) */
.td { color-scheme: ${isLight ? 'light' : 'dark'}; flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 12px; padding: 10px 12px 0; --td-accent: ${isLight ? '#2563eb' : '#3b82f6'}; --td-line: ${isLight ? 'rgb(0 0 0 / 0.08)' : 'rgb(255 255 255 / 0.08)'}; --td-deep: ${isLight ? 'var(--color-base-50)' : 'color-mix(in srgb, var(--color-base-950) 70%, transparent)'}; --td-text: var(--color-base-${isLight ? '800' : '200'}); }
:where(.td) button { font: inherit; color: inherit; cursor: pointer; }
:where(.td) :focus-visible { outline: 2px solid var(--td-accent); outline-offset: 2px; }
.td-head { display: flex; align-items: center; gap: 12px; flex-shrink: 0; min-height: 28px; font-size: 0.75rem; color: var(--td-text); }
.td-badge { padding: 4px 10px; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--td-accent) 45%, transparent); background: color-mix(in srgb, var(--td-accent) 18%, transparent); font-weight: 600; color: var(--color-base-${isLight ? '800' : '100'}); }
.td-modes { display: flex; gap: 2px; margin: 0 auto; }
.td-modes button { min-width: 120px; padding: 4px 14px; border: 0; border-radius: 8px; background: transparent; }
.td-modes button[aria-checked="true"] { background: ${isLight ? 'rgb(0 0 0 / 0.06)' : 'rgb(255 255 255 / 0.08)'}; }
.td-tabs { display: flex; flex-shrink: 0; padding: 6px; border: 1px solid var(--td-line); border-radius: 16px; background: var(--td-deep); overflow-x: auto; scrollbar-width: none; }
.td-tabs button { flex: 1 0 auto; padding: 14px 18px; border: 0; border-radius: 12px; background: transparent; font-size: 1rem; line-height: 1.2; font-weight: 700; white-space: nowrap; color: var(--color-base-${isLight ? '600' : '400'}); }
@media (max-width: 1370px) { .td-tabs button { padding: 9px 12px; font-size: 0.8125rem; } }  /* so that all seven fit */
.td-tabs button:hover { color: var(--td-text); }
.td-tabs button[aria-selected="true"] { background: ${isLight ? 'var(--color-base-0)' : 'rgb(255 255 255 / 0.09)'}; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; ${isLight ? 'box-shadow: 0 1px 4px rgb(0 0 0 / 0.1);' : ''} }
.td-body { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 4px 20px; scrollbar-width: thin; }
.td-title { margin: 4px 0 24px; font-size: 0.95rem; font-weight: 800; letter-spacing: 2.5px; text-transform: uppercase; color: var(--color-base-${isLight ? '600' : '400'}); }
.td-title span { opacity: 0.5; }
.td-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 12px; }
.td-card { position: relative; display: flex; flex-direction: column; justify-content: center; gap: 8px; min-height: 66px; padding: 12px; border: 1px solid var(--td-line); border-radius: 16px; background: var(--td-deep); font-size: 0.6875rem; text-align: center; color: var(--td-text); }
.td-card:hover { border-color: ${isLight ? 'rgb(0 0 0 / 0.2)' : 'rgb(255 255 255 / 0.22)'}; }
.td-card[aria-pressed="true"] { border-color: var(--td-accent); }
.td-card[aria-pressed="true"]::after { content: '\\2713'; position: absolute; right: 9px; bottom: 7px; font-size: 0.625rem; font-weight: 700; color: var(--td-accent); }
.td-card:disabled { opacity: 0.5; cursor: default; }
.td-card b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.td-card small { font-size: 0.5625rem; font-weight: 400; color: var(--color-base-500); }
.td-ramp { display: flex; height: 18px; border-radius: 5px; overflow: hidden; }
.td-ramp i { flex: 1; }
.td-tags { padding: 5px 6px; border: 1px solid var(--td-line); border-radius: 8px; font-size: 0.5625rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--color-base-${isLight ? '600' : '400'}); }
.td-box { padding: 36px; border: 1px solid var(--td-line); border-radius: 18px; background: var(--td-deep); }
.td-pal { display: grid; grid-template-columns: auto 1fr 1fr; gap: 22px 20px; align-items: center; }
.td-pal .wide { grid-column: 2 / 4; }
.td-pal .half { grid-column: span 1; }
.td-aa { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--td-line); background: ${bg}; font-size: 0.6875rem; font-weight: 700; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.td-slider { display: block; font-size: 0.8125rem; font-weight: 600; color: var(--td-text); }
.td-slider span { display: flex; justify-content: space-between; margin-bottom: 8px; }
.td-slider output { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--td-accent); }
.td-slider input { appearance: none; display: block; width: 100%; height: 22px; margin: 0; background: transparent; cursor: pointer; --bar: linear-gradient(90deg in oklch longer hue, oklch(0.7 0.16 0), oklch(0.7 0.16 359.9)); }
.td-slider [data-slide="c"] { --bar: linear-gradient(90deg, oklch(0.6 0 var(--td-hue)), oklch(0.6 0.2 var(--td-hue))); }
.td-slider [data-slide="l"] { --bar: linear-gradient(90deg, oklch(0.16 0.03 var(--td-hue)), oklch(0.98 0.03 var(--td-hue))); }
.td-slider input::-webkit-slider-runnable-track { height: 10px; border-radius: 5px; background: var(--bar); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 0.25); }
.td-slider input::-moz-range-track { height: 10px; border-radius: 5px; background: var(--bar); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 0.25); }
.td-slider input::-webkit-slider-thumb { appearance: none; width: 22px; height: 22px; margin-top: -6px; border: 3px solid #fff; border-radius: 50%; background: oklch(0.7 0.16 var(--td-hue)); box-shadow: 0 1px 8px rgb(0 0 0 / 0.5); }
.td-slider input::-moz-range-thumb { width: 16px; height: 16px; border: 3px solid #fff; border-radius: 50%; background: oklch(0.7 0.16 var(--td-hue)); box-shadow: 0 1px 8px rgb(0 0 0 / 0.5); }
.td-row { display: flex; justify-content: flex-end; margin-top: 18px; }
.td-btn { padding: 7px 14px; border: 1px solid var(--td-line); border-radius: 9999px; background: ${isLight ? 'var(--color-base-0)' : 'rgb(255 255 255 / 0.05)'}; font-size: 0.6875rem; font-weight: 700; }
.td-accents-head { display: flex; justify-content: space-between; margin: 24px 0 8px; font-size: 0.8125rem; font-weight: 600; color: var(--td-text); }
.td-accents-head span { cursor: pointer; }
.td-accents-head output { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--td-accent); }
.td-accents { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.td-in-app { width: fit-content; margin: 0 0 12px; }
.td-accent small { order: 1; flex-basis: 100%; color: var(--td-muted, inherit); opacity: 0.8; font-size: 0.65rem; }
.td-accent { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 16px; border: 1px solid var(--td-line); border-radius: 16px; }
.td-accent.on { border-color: var(--td-accent); }
.td-accent code { flex: 1; font: 500 0.625rem ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--td-text); }
.td-auto { padding: 4px; border: 0; background: none; border-radius: 6px; font-size: 0.875rem; line-height: 1; opacity: 0.4; }
.td-auto:hover { opacity: 1; }
.td-accent:not(.on) .td-auto { visibility: hidden; }
.td-swatch { position: relative; flex: none; width: 40px; height: 40px; }
.td-swatch span { position: absolute; inset: 0; display: grid; place-items: center; font-size: 0.5rem; font-weight: 800; color: rgb(${isLight ? '255 255 255 / 0.9' : '0 0 0 / 0.7'}); pointer-events: none; }
.td-swatch input { appearance: none; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 12px; overflow: hidden; background: none; cursor: pointer; }
.td-swatch input::-webkit-color-swatch-wrapper { padding: 0; }
.td-swatch input::-webkit-color-swatch { border: 2px solid rgb(128 128 128 / 0.3); border-radius: 10px; }
.td-swatch input::-moz-color-swatch { border: 2px solid rgb(128 128 128 / 0.3); border-radius: 10px; }
.td-steps { display: grid; grid-template-columns: repeat(12, 1fr); gap: 5px; }
.td-steps i { display: grid; place-items: center; height: 40px; border: 1px solid var(--td-line); border-radius: 8px; font: 700 0.6875rem ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.td-note { max-width: 46rem; font-size: 0.8125rem; line-height: 1.6; color: var(--td-text); }
.td-note p { margin: 0 0 10px; }
.td-note small { font-size: 0.75rem; color: var(--color-base-500); }
@media (max-width: 767px) {
  .set-panel { flex-direction: column; }
  .set-crumbs, .set-scroll.wide { padding-inline: 16px; }
  /* On a phone the tabs are one row to scroll through, without their headings */
  .set-nav { width: 100%; border-right: 0; border-bottom: 1px solid var(--color-base-${isLight ? '50' : '850'}); }
  .set-main { padding-top: 0; }
  .set-search, .set-group, .set-item.legacy, .set-legacy { display: none; }
  .set-list { flex: none; }
  .set-items { flex: none; display: flex; overflow: auto hidden; padding: 0 8px 4px; }
  .set-item { width: auto; flex-shrink: 0; }
  .set-item .set-dot { margin-left: 2px; }
  .set-about { display: none; }
}
/* Switch.svelte: a 28x16 track, bg-gray-900 dark:bg-white when on and
   bg-gray-300 dark:bg-gray-700 when off, with a 12px thumb at 2px or 14px */
.tdp-switch { position: relative; width: 28px; height: 16px; margin: 0 1px; flex-shrink: 0; border-radius: 9999px; background: ${isLight ? 'var(--color-base-300)' : 'var(--color-base-700)'}; transition: background-color 0.15s; }
.tdp-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 9999px; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-500)'}; transition: left 0.15s, background-color 0.15s; }
.tdp-switch.on { background: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.tdp-switch.on::after { left: 14px; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-1000)'}; }

/* ---- Sidebar sections (Sidebar/Section.svelte). Their heads, the channels
   and the folders have Open WebUI's own classes, from mock/places.js ---- */
.side-section[hidden], .side-item[hidden] { display: none; }
.side-section + .side-section { margin-top: 6px; }
.side-section-body { display: none; padding: 2px 6px 0; }
.side-section.open > .side-section-body { display: block; }
.side-section-body > .side-item, .folder-children > .side-item { margin: 0; padding: 6px 11px; }
.side-section[data-section-id="pinned"] > .side-section-body { padding-bottom: 6px; }
.side-section[data-section-id="chats"] > .side-section-body { padding-top: 6px; }
.time-label { padding: 0 0 4px 10px; font-size: 0.75rem; font-weight: 400; line-height: 1rem; color: var(--color-base-500); }
* + .time-label { padding-top: 16px; }
.chat-ico { display: none; }
.chat-ico svg { width: 0.875rem; height: 0.875rem; }
.side-section[data-section-id="pinned"] .chat-ico { display: flex; margin-right: 2px; }
.side-section[data-section-id="pinned"] .side-item { padding-left: 8px; }
/* RecursiveFolder.svelte: children behind a left rule */
.folder-children { display: none; margin-left: 16px; padding-left: 4px; margin-top: 1px; border-left: 1px solid ${isLight ? 'var(--color-base-100)' : 'var(--color-base-900)'}; }
.side-folder.open > .folder-children { display: block; }
/* ChatItem.svelte: a size-1.5 sky dot for unread chats */
.unread-dot { width: 6px; height: 6px; border-radius: 9999px; background: oklch(68.5% 0.169 237.323); flex-shrink: 0; margin-right: 2px; }
.side-item.unread .label { color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-200)'}; }
.side-item.menu-open { background: ${activeItem}; }
.side-item.menu-open .chat-actions { visibility: visible; }
.side-item.menu-open .age { display: none; }
.ap-add { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; margin: 4px 0 20px; cursor: pointer; }
.ap-add svg { width: 0.75rem; height: 0.75rem; }
.ap-switch { justify-content: space-between; margin-top: 4px; }
.side-item .rename { flex: 1; min-width: 0; margin-right: 40px; border: 0; outline: none; background: transparent; color: inherit; font: inherit; }
/* Avatars carry the green status dot (enable_user_status) */
.avatar-wrap { position: relative; display: flex; flex-shrink: 0; }
.status-dot { position: absolute; right: -2px; bottom: -2px; width: 10px; height: 10px; border-radius: 9999px; background: oklch(72.3% 0.219 149.579); border: 2px solid ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; }
.side-user .avatar { width: 1.375rem; height: 1.375rem; }
.side-user { gap: 12px; margin: 0; padding: 6px; }
.side-foot { position: relative; z-index: 10; margin-top: -8px; padding: 4px 4px 6px; }

/* ---- More dropdowns (common/DropdownMenu.svelte): ChatMenu, UserMenu, the
   Chats header's More, submenus and the reaction picker ---- */
.tdp-menu.chat-menu { min-width: 12.5rem; }
.tdp-menu.user-menu { font-size: 0.75rem; }
.tdp-menu.submenu { min-width: 10rem; max-width: 200px; z-index: 10000; }
.tdp-menu .mi { display: flex; align-items: center; gap: 8px; width: 100%; height: 1.6875rem; padding: 0 8px; border: 0; border-radius: 12px; background: transparent; color: inherit; font: inherit; font-size: 0.8125rem; text-align: left; cursor: pointer; user-select: none; flex-shrink: 0; transition: background 0.15s; }
.tdp-menu .mi svg { width: 0.875rem; height: 0.875rem; flex-shrink: 0; }
.tdp-menu .mi .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chat-menu .mi:hover, .submenu .mi:hover { background: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-900)'}; }
.user-menu .mi:hover, .user-menu .mi.hl { background: color-mix(in srgb, var(--color-base-${isLight ? '50' : '800'}) 60%, transparent); }
.chat-menu .mi.sub.hl { background: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-900)'}; }
.tdp-menu hr { border: 0; border-top: 1px solid color-mix(in srgb, var(--color-base-${isLight ? '50' : '800'}) 30%, transparent); margin: 2px 4px; }
.user-menu .mi.who, .user-menu .mi.status { font-size: 0.75rem; }
.user-menu .who img, .user-menu .who .avatar { width: 1.125rem; height: 1.125rem; }
.user-menu .who .ico, .user-menu .status .ico { width: 1.125rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.user-menu .active-users { margin-left: auto; display: flex; align-items: center; gap: 4px; padding: 2px 6px; font-size: 0.6875rem; line-height: 1; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.user-menu .active-users i { width: 6px; height: 6px; border-radius: 9999px; background: oklch(72.3% 0.219 149.579); }
.user-menu .status .clear { display: flex; align-items: center; justify-content: center; width: 1.25rem; height: 1.25rem; opacity: 0.5; }
.user-menu .status .clear:hover { opacity: 1; }
.tdp-menu.emoji-menu { flex-direction: row; gap: 2px; padding: 4px; }
.emoji-menu .em { width: 1.75rem; height: 1.75rem; display: flex; align-items: center; justify-content: center; border-radius: 8px; font-size: 1.05rem; cursor: pointer; }
.emoji-menu .em:hover { background: ${navHover}; }

/* ---- Temporary Chat: the checked icon, the placeholder's label, and a
   dashed message bar (MessageInput.svelte) ---- */
nav .temp-chat .on, nav .temp-chat.active .off { display: none; }
nav .temp-chat.active .on { display: flex; }
nav .temp-chat > span { display: flex; }
/* ---- Side panes: ChatControls sits after a resizer's border ---- */
.side-pane { flex: none; height: 100%; display: flex; flex-direction: column; min-height: 0; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; border-left: 1px solid ${isLight ? 'var(--color-base-50)' : 'color-mix(in srgb, var(--color-base-850) 30%, transparent)'}; position: relative; z-index: 10; }
.side-pane[hidden] { display: none; }
.controls-pane { width: 350px; }
@media (max-width: 1023px) {
  .side-pane { position: absolute; top: 0; right: 0; bottom: 0; z-index: 40; box-shadow: -10px 0 30px rgb(0 0 0 / 0.15); }
}
.cc-body { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 12px 16px; scrollbar-width: thin; font-size: 0.875rem; color: ${isLight ? 'inherit' : 'var(--color-base-200)'}; }
/* Collapsible.svelte headers: py-1 text-xs text-gray-500, a size-2.5 chevron
   (up while open) at the right */
.cc-sec + .cc-sec { margin-top: 4px; }
.cc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 4px 0; border: 0; background: none; font: inherit; font-size: 0.75rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; cursor: pointer; user-select: none; transition: color 0.15s; }
.cc-head:hover { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; }
.cc-head svg { width: 0.625rem; height: 0.625rem; transform: translateY(1px); }
.cc-head .up, .cc-sec.open .cc-head .down { display: none; }
.cc-sec.open .cc-head .up { display: flex; }
.cc-head .down { display: flex; }
.cc-content { display: none; padding: 4px 0; font-size: 0.75rem; }
.cc-sec.open .cc-content { display: block; }
.cc-content textarea { width: 100%; resize: vertical; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 0.75rem; padding: 4px 0; }
.cc-content textarea::placeholder, .cc-content input::placeholder { color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-500)'}; }
.cc-content select { flex: 1; min-width: 0; padding: 4px; border: 0; border-radius: 4px; outline: none; background: transparent; color: inherit; font: inherit; font-size: 0.75rem; }
.cc-valves { display: flex; gap: 8px; }
/* AdvancedParams.svelte: a label and a "Default" button per row, then a
   slider and number box once set */
.ap { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; }
.ap-row { padding: 2px 0; }
.ap-line { display: flex; justify-content: space-between; align-items: center; }
.ap-label { font-size: 0.75rem; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-400)'}; }
.ap-btn { padding: 4px 12px; font-size: 0.75rem; border-radius: 4px; flex-shrink: 0; cursor: pointer; }
.ap-custom { display: flex; gap: 8px; margin-top: 2px; align-items: center; }
.ap-custom input[type=range] { flex: 1; height: 8px; border-radius: 8px; appearance: none; -webkit-appearance: none; background: ${isLight ? 'var(--color-base-200)' : 'var(--color-base-700)'}; cursor: pointer; }
.ap-custom input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 9999px; background: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.ap-custom input[type=number], .ap-custom input[type=text] { background: transparent; border: 0; outline: none; color: inherit; font: inherit; font-size: 0.75rem; }
.ap-custom input[type=number] { width: 3.5rem; text-align: center; }
.ap-custom input[type=text] { width: 100%; font-size: 0.875rem; }

/* Tooltip.svelte -> tippy theme 'dark' (app.css:379): rounded-lg bg-gray-950
   text-xs border border-gray-900 shadow-xl, content padding 5px 9px */
#tdp-tooltip { position: fixed; z-index: 10003; width: max-content; max-width: 300px; pointer-events: none; opacity: 0; transition: opacity 0.1s; }
.tippy-box { color: #fff; line-height: 1.35; white-space: pre-line; }
.tippy-box[data-theme~='dark'] { border-radius: 8px; background: var(--color-base-950); border: 1px solid var(--color-base-900); font-size: 0.75rem; box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1); }
.tippy-content { padding: 5px 9px; }
/* Generation Info renders its usage block in a <pre> upstream */
#tdp-tooltip.pre { font-family: ui-monospace, 'JetBrains Mono', monospace; text-align: left; }
#tdp-tooltip.show { opacity: 1; }

/* Backdrop behind the mobile sidebar (Sidebar.svelte L767-776:
   fixed md:hidden z-40 inset-0 bg-black/60, closes on click) */
#backdrop { display: none; position: fixed; inset: 0; z-index: 40; background: rgb(0 0 0 / 0.6); }
/* Both are mobile-only upstream. Selectors must out-specify nav .nav-btn. */
nav .nav-toggle, nav .nav-newchat { display: none; }

/* --- Mobile: BREAKPOINT is 768 in routes/+layout.svelte --- */
@media (max-width: 767px) {
  /* no collapsed rail on mobile — it renders under {#if !$mobile && ...} */
  .sidebar-rail { display: none !important; }
  /* the panel becomes a fixed drawer, opaque rather than the 70% desktop wash */
  .sidebar-panel { position: fixed; top: 0; left: 0; height: 100%; z-index: 50; width: 245px; min-width: 245px;
    background: ${isLight ? 'var(--color-base-50)' : 'var(--color-base-950)'};
    transform: translateX(-100%); transition: transform 250ms ease; opacity: 1; pointer-events: auto;
    padding: 6px 4px 4px; border-right-width: 1px; }
  .app.collapsed .sidebar-panel { transform: translateX(-100%); }
  .app:not(.collapsed) .sidebar-panel { transform: translateX(0); }
  .app:not(.collapsed) #backdrop { display: block; }
  /* Navbar gains the sidebar toggle and a New Chat button, and px-2.5 pt-1.5 */
  main > nav { padding-left: 10px; padding-right: 10px; }
  nav .nav-toggle { display: flex; }
  .app:not(.collapsed) nav .nav-toggle { display: none; }
  nav .nav-newchat { display: flex; }
}

</style>
<style>
${PAGES.style()}
</style>
<style id="theme-through">
${parts.css['theme-through']}
</style>
<style>
${accentCss(isLight ? 'light' : 'dark')}
</style>
<style id="theme-surfaces">
${inStyle(parts.css['theme-surfaces'])}
</style>
<style id="theme-gradient">
${inStyle(parts.css['theme-gradient'])}
</style>
<style id="theme-customCss">
${inStyle(parts.css['theme-customCss'])}
</style>
</head>
<body data-initial-chat="${esc(opts.initialChat || 'default')}" data-sidebar-collapsed="${opts.initialCollapsed ? '1' : '0'}" data-effects="${parts.effects}">
<div class="app">
  <div class="sidebar-rail h-full">
    <div class="rail-group">
      <span class="rail-btn lg rail-logo" data-tip="Open Sidebar" data-tip-placement="right"><span><img src="${LOGO}" alt="">${SVG.panel}</span></span>
      <span class="rail-btn rail-action" data-chat="new" data-tip="New Chat" data-tip-placement="right" style="margin-top:4px"><span>${SVG.editPencil}</span></span>
      <span class="rail-btn rail-action" id="rail-search-button" data-tip="Search" data-tip-placement="right"><span>${SVG.search}</span></span>
      <div class="rail-pins"></div>
    </div>
    <span class="rail-btn lg rail-action" id="rail-user" role="button" aria-label="User menu"><span><span class="avatar-wrap"><span class="rail-avatar"></span><span class="status-dot"></span></span></span></span>
  </div>
  <div id="backdrop"></div>
  <div class="sidebar-panel owui bg-base-50 dark:bg-base-950" id="sidebar" data-state="true" role="navigation" aria-label="Sidebar">
    <div class="brand"><div class="brand-dot"><img src="${LOGO}" alt=""></div><span class="brand-name" data-brand-name>Open WebUI</span><span class="brand-bell" role="button" aria-label="Notifications" data-tip="Notifications">${SVG.bell}</span><span class="panel-icon" data-tip="Close Sidebar">${SVG.panel}</span></div>
    <!-- mock/places.js adds the pinned pages, the sections' heads, the channels
         and the folders, and makes them work -->
    <div class="side-scroll">
      <div class="side-pages" id="pinned-menu-items-list">
        <div class="side-item" id="sidebar-new-chat-button" data-chat="new">${SVG.editPencil} <span class="label">New Chat</span><span class="kbd" data-hotkey="New Chat"></span></div>
        <div class="side-item" id="sidebar-search-button" role="button">${SVG.search} <span class="label">Search</span><span class="kbd" data-hotkey="Search"></span></div>
      </div>
      <div class="side-section open" data-section-id="pinned">
        <div class="side-section-body">
          ${CHATS.filter((chat) => PINNED.includes(chat.key)).map(kept).join('')}
        </div>
      </div>
      <div class="side-section open" data-section-id="teams"><div class="side-section-body"></div></div>
      <div class="side-section open" data-section-id="models">
        <div class="side-section-body"><div class="side-item" data-chat="new"><img src="${LOGO}" alt="" class="model-face"> <span class="label">Preview Model</span></div></div>
      </div>
      <div class="side-section open" data-section-id="channels"><div class="side-section-body"></div></div>
      <div class="side-section open" data-section-id="folders"><div class="side-section-body"></div></div>
      <div class="side-section open" data-section-id="chats">
        <div class="side-section-body">
          <h3 class="time-label">Today</h3>
          ${chatRow('default', 'Theme preview chat', '3h', 0, 12, true)}
          <h3 class="time-label">Yesterday</h3>
          ${chatRow('oklch', 'OKLCH color ramps', '1d', 1, 1)}
          <h3 class="time-label">Previous 7 days</h3>
          ${chatRow('research', 'Researching colors', '2d', 2, 2)}
          ${chatRow('fx', 'Canvas FX ideas', '2d', 2, 9)}
          ${chatRow('gradient', 'Gradient inspiration', '3d', 3, 3)}
          ${chatRow('transparency', 'See-through panels', '4d', 4, 33)}
          ${chatRow('notes', 'Preset gallery notes', '6d', 6, 6)}
          ${chatRow('brand', 'Brand palette v2', '2w', 14, 40)}
          ${chatRow('digest', 'Weekly theme digest', FRIDAY < 7 ? FRIDAY + 'd' : '1w', FRIDAY, FRIDAY)}
          ${CHATS.filter((chat) => !chat.folder && !PINNED.includes(chat.key)).map(kept).join('')}
        </div>
      </div>
    </div>
    <div class="side-inbox" id="side-inbox" hidden></div>
    <div class="side-foot"><div class="side-user" id="side-user" role="button" aria-label="You, User menu"><span class="avatar-wrap"><span class="avatar"></span><span class="status-dot"></span></span> <span data-me>You</span></div></div>
  </div>
  <main>
    <nav data-panel-tab-bar><span class="nav-btn nav-toggle" data-tip="Open Sidebar">${SVG.panel}</span><div class="panel-tab-strip" role="tablist" aria-label="Tabs"><div class="panel-tab"><span class="tab-main" role="tab" aria-selected="true">${SVG.tabChat}<span id="nav-title">Theme preview chat</span></span><span class="nav-chat-menu" id="chat-context-menu-button" role="button" aria-label="Chat actions">${SVG.dots}</span></div><span class="tab-new" role="button" aria-label="New tab" data-tip="New tab">${SVG.tabPlus}</span></div><span class="right" id="nav-right"><span class="nav-btn nav-newchat" data-tip="New Chat">${SVG.chatPlus}</span><span class="nav-btn temp-chat" id="temporary-chat-button" role="button" aria-label="Temporary Chat" aria-pressed="false" data-tip="Temporary Chat"><span class="off">${SVG.chatBubbleDotted}</span><span class="on">${SVG.chatBubbleDottedChecked}</span></span><span class="nav-btn nav-status" role="button" aria-label="Status" data-tip="Status">${SVG.status}</span><span class="nav-btn nav-split" role="button" aria-label="Split screen" data-tip="Split screen">${SVG.split}</span></span></nav>
    <div id="messages-container" class="owui scrollbar-hidden">
      ${DRAW.from(0, DRAW.userRow('Show me what this preset looks like on a real conversation.') +
        DRAW.aiRow('Eval Count: 236 | Session: 1854 tokens',
          '<h2>Your theme at work</h2><p>This mock chat mirrors Open WebUI\'s layout: the <b>sidebar</b>, message bubbles, <code>inline code</code>, and the message box below.</p>' +
          DRAW.code('javascript', 'const theme = \'applied\';') +
          '<hr><p>Every surface is painted by the preset\'s <code>--app-base-*</code> scale, the same variables the designer generates.</p>',
          null,
          { seconds: 6, body: 'The user wants to see the preset on realistic chat content. I should show the layout pieces the theme actually paints: the sidebar, a user bubble, inline code, a code block, and the action row.' }) +
        DRAW.userRow('Nice. The palette applies to every surface?', true) +
        DRAW.aiRowMulti([
        {
          stats: 'Response Speed: 98.7 t/s | Total Duration: 1.9s | Eval Count: 164 | Session: 2018 tokens',
          body: '<p><b>Exactly.</b> Backgrounds, borders, and text all come from the preset, and Canvas FX or gradients render behind the whole interface.</p>',
          fups: [
            'How do I import one of these presets into my instance?',
            'Which presets look best with Surfaces on?',
            'Can I combine a Canvas FX script with a gradient background?',
            'Can Dark and Light have different palettes?',
          ],
        },
        {
          stats: 'Response Speed: 101.2 t/s | Total Duration: 2.3s | Eval Count: 189 | Session: 2043 tokens',
          body: '<p>It does. The designer emits one <code>--app-base-*</code> scale per mode, and every surface here reads from it: backgrounds, borders, bubbles, even this pager. Regenerate a response and the palette holds.</p>',
          fups: [
            'Do regenerated responses keep the same theme variables?',
            'Which mode should I preview first for a new preset?',
          ],
        },
      ]))}
    </div>
    <div class="input-wrap owui">${PAGES.box}</div>
  </main>
  <!-- ChatControls.svelte on desktop: a 350px pane after a resizer border -->
  <aside class="side-pane controls-pane" id="controls-pane" hidden aria-label="Controls"></aside>
</div>
<script type="application/json" id="tdp-designer">${JSON.stringify(opts.designer || null).replace(/</g, '\\u003c')}</script>
<script type="application/json" id="tdp-state">${JSON.stringify(opts.initialState || null).replace(/</g, '\\u003c')}</script>
<script>
// What you change in the mock (renamed, pinned, cloned or moved chats, your
// status, Chat Controls, channel messages) is sent up as you change it, and a
// rebuild for another mode or palette hands it back here, so switching modes
// keeps it. Each part registers a getter and reads its saved value on start.
(function () {
  var saved = null;
  try { saved = JSON.parse(document.getElementById('tdp-state').textContent); } catch (e) {}
  var parts = {}, queued = false;
  function post() {
    queued = false;
    var out = {};
    for (var k in parts) { try { out[k] = parts[k](); } catch (e) {} }
    try { parent.postMessage({ __tdpPreview: true, kind: 'mockstate', state: out }, '*'); } catch (e) {}
  }
  window.__tdpState = {
    saved: saved || {},
    add: function (name, get) { parts[name] = get; },
    save: function () { if (!queued) { queued = true; setTimeout(post, 0); } },
    // At once, for what makes the page build this anew
    send: post
  };
  // The sidebar's rows are restored as markup before anything binds to them
  var side = document.querySelector('.sidebar-panel .side-scroll');
  if (side && saved && typeof saved.side === 'string') side.innerHTML = saved.side;
  if (side) {
    window.__tdpState.add('side', function () {
      var copy = side.cloneNode(true);
      copy.querySelectorAll('input.rename').forEach(function (i) { i.remove(); });
      copy.querySelectorAll('.label[hidden]').forEach(function (l) { l.hidden = false; });
      copy.querySelectorAll('.menu-open').forEach(function (r) { r.classList.remove('menu-open'); });
      return copy.innerHTML;
    });
    new MutationObserver(window.__tdpState.save).observe(side, { subtree: true, childList: true, attributes: true, characterData: true });
  }
})();
</script>
<script type="application/json" id="cfx-src">${JSON.stringify(parts.canvasScript).replace(/</g, '\\u003c')}</script>
<script>
// The theme's animation. Another theme brings another one, or none
(function () {
  var report = function (text) { try { parent.postMessage({ __tdpPreview: true, kind: 'status', text: text }, '*'); } catch (e) {} };
  var px = null;
  var toRgb = function (value) {
    if (!px) { var c = document.createElement('canvas'); c.width = c.height = 1; px = c.getContext('2d', { willReadFrequently: true }); }
    px.clearRect(0, 0, 1, 1);
    px.fillStyle = '#808080';
    px.fillStyle = value;
    px.fillRect(0, 0, 1, 1);
    var d = px.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  };
  ${buildCanvasTheme}
  // What the mock chat says about itself (see sendContext), kept for the next
  // worker too
  var toWorker = null, waiting = null;
  window.addEventListener('tdp-context', function (e) {
    var m = Object.assign({ type: 'context' }, e.detail);
    if (toWorker) toWorker(m);
    if (!('exactTokens' in m)) waiting = m;
  });
  var stop = null;
  window.__tdpAnimation = function (src) {
  if (stop) stop();
  stop = null;
  if (!src) return;
  var canvas = document.createElement('canvas'), worker = null, ended = false, listening = new AbortController();
  canvas.id = 'owui-theme-canvas-bg';
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:0;pointer-events:none;';
  document.body.prepend(canvas);
  stop = function () { ended = true; toWorker = null; listening.abort(); if (worker) worker.terminate(); canvas.remove(); };
  if (!canvas.transferControlToOffscreen) { report('Live Canvas FX preview needs a browser with OffscreenCanvas support.'); return; }
  var hear = function (name, run, how) { window.addEventListener(name, run, Object.assign({ signal: listening.signal }, how)); };
  // A frame that was just added can run this before it has a size, and a
  // script started at 0x0 can divide by it, so wait until it has one
  var started = false;
  var start = function () {
    if (started || !window.innerWidth || !window.innerHeight) return;
    started = true;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    var url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
    try { worker = new Worker(url); } catch (e) { report('Could not start the animation worker: ' + e.message); return; }
    worker.onerror = function (e) { report('Script error: ' + (e.message || 'the animation failed to run.')); };
    var off = canvas.transferControlToOffscreen();
    var wpost = function (m, t) { try { worker.postMessage(m, t); } catch (e) {} };
    // The palette channel, as the designer sends it: with init, then on change
    var lastTheme = '';
    var theme = function () {
      try {
        var cs = getComputedStyle(document.documentElement);
        var mode = document.documentElement.getAttribute('data-theme');
        // Empty for a generated accent
        var set = { accent: cs.getPropertyValue('--tdp-set-accent').trim(), accent2: cs.getPropertyValue('--tdp-set-accent-2').trim(), accent3: cs.getPropertyValue('--tdp-set-accent-3').trim() };
        var t = buildCanvasTheme(function (n) { return cs.getPropertyValue(n).trim(); }, toRgb, mode,
          parseFloat(cs.getPropertyValue('--tdp-hue')) || 0, parseFloat(cs.getPropertyValue('--tdp-chroma')) || 0, set);
        lastTheme = JSON.stringify(t);
        return t;
      } catch (e) { return null; }
    };
    wpost({ type: 'init', canvas: off, width: window.innerWidth, height: window.innerHeight, env: { authToken: '', baseUrl: '', locale: navigator.language, timezone: '' }, theme: theme() }, [off]);
    toWorker = wpost;
    if (waiting) wpost(waiting);
    hear('tdp-palette', function () {
      var before = lastTheme, t = theme();
      if (t && lastTheme !== before) wpost(t);
    });
    var pend = null, raf = null;
    var pump = function () { raf = null; if (pend && !ended) { wpost(pend); pend = null; } };
    var qm = function (x, y) { pend = { type: 'mousemove', x: x, y: y }; if (!raf) raf = requestAnimationFrame(pump); };
    var xy = function (e) { try { return { x: e.clientX, y: e.clientY }; } catch (err) { return null; } };
    hear('mousemove', function (e) { var p = xy(e); if (p) qm(p.x, p.y); }, { passive: true });
    hear('click', function (e) { var p = xy(e); if (p) wpost({ type: 'click', x: p.x, y: p.y }); }, { capture: true });
    hear('mousedown', function (e) { var p = xy(e); if (p) wpost({ type: 'mousedown', x: p.x, y: p.y }); }, { capture: true });
    hear('mouseup', function (e) { var p = xy(e); if (p) wpost({ type: 'mouseup', x: p.x, y: p.y }); }, { capture: true });
    hear('touchstart', function (e) { try { var t = e.touches[0]; if (t) wpost({ type: 'mousedown', x: t.clientX, y: t.clientY }); } catch (err) {} }, { passive: true });
    hear('touchmove', function (e) { try { var t = e.touches[0]; if (t) qm(t.clientX, t.clientY); } catch (err) {} }, { passive: true });
    hear('resize', function () { if (window.innerWidth && window.innerHeight) wpost({ type: 'resize', width: window.innerWidth, height: window.innerHeight }); });
  };
  hear('resize', start);
  (function wait() { if (ended) return; start(); if (!started) requestAnimationFrame(wait); })();
  };
  try { window.__tdpAnimation(JSON.parse(document.getElementById('cfx-src').textContent)); } catch (e) {}
})();
</script>
<script>
(function () {
  var post = function (kind, data) {
    try { parent.postMessage(Object.assign({ __tdpPreview: true, kind: kind }, data), '*'); } catch (e) {}
  };
  var xy = function (e) { try { return { x: e.clientX, y: e.clientY }; } catch (err) { return null; } };
  window.addEventListener('mousemove', function (e) { var p = xy(e); if (p) post('mousemove', p); }, { passive: true });
  window.addEventListener('click', function (e) { var p = xy(e); if (p) post('click', p); }, true);
  window.addEventListener('mousedown', function (e) { var p = xy(e); if (p) post('mousedown', p); }, true);
  window.addEventListener('mouseup', function (e) { var p = xy(e); if (p) post('mouseup', p); }, true);
  var touchList = function (e) {
    try {
      var list = e.touches.length ? e.touches : e.changedTouches;
      var out = [];
      for (var i = 0; i < list.length; i++) out.push({ x: list[i].clientX, y: list[i].clientY });
      return out;
    } catch (err) { return []; }
  };
  window.addEventListener('touchstart', function (e) { post('touchstart', { touches: touchList(e) }); }, { passive: true });
  window.addEventListener('touchmove', function (e) { post('touchmove', { touches: touchList(e) }); }, { passive: true });
  window.addEventListener('touchend', function (e) { post('touchend', { touches: touchList(e) }); }, { passive: true });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') post('escape', {});
    // To the next preset of the gallery, while nothing in here has the keys
    var by = { ArrowLeft: -1, ArrowRight: 1 }[e.key], at = document.activeElement;
    if (!by || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (at && at !== document.body)) return;
    if (!document.querySelector('.tdp-modal, .tdp-menu')) post('step', { by: by });
  });
})();

${DRAW.script()}
(function () {
  var msgs = document.getElementById('messages-container');
  var navTitle = document.getElementById('nav-title');
  if (!msgs || !navTitle) return;

  var draw = window.__tdpDraw, user = draw.userRow, ai = draw.aiRow, aiMulti = draw.aiRowMulti;

  var CHATS = {
    research: { title: 'Researching colors', html: draw.research() },
    'default': { title: 'Theme preview chat', html: msgs.innerHTML },
    'oklch': {
      title: 'OKLCH color ramps',
      html: user('How does the 12-step gray ramp work?') +
        ai('Response Speed: 112.6 t/s | Total Duration: 3.1s | Eval Count: 301 | Session: 2410 tokens',
          '<p>Each mode generates twelve <code>--color-base-*</code> steps from a single OKLCH base. Tables inherit the palette too:</p>' +
          draw.table(['Step', 'Lightness', 'Typical use'], [['<code>50</code>', '98%', 'Light backgrounds'], ['<code>850</code>', '27%', 'Bubbles, panels'], ['<code>950</code>', '14%', 'Sidebar']]) +
          '<p>Lowering the <b>lightness</b> below its 20% default slides the whole ramp darker. Raising it lifts the background while the lightest step stays put, so text keeps its contrast all the way up.</p>',
          ['Why OKLCH instead of HSL for the ramp?',
           'How do I keep contrast accessible across all twelve steps?',
           'Can I pin a single step and regenerate the rest?'])
    },
    'fx': {
      title: 'Canvas FX ideas',
      html: user('Give me some Canvas FX concepts that react to the conversation.') +
        ai('Response Speed: 96.2 t/s | Total Duration: 4.7s | Eval Count: 412 | Session: 3188 tokens',
          '<p>A few <b>context-aware</b> favorites:</p>' +
          '<ul><li><b>Sunflower</b>: seed to full bloom as tokens accumulate</li>' +
          '<li><b>Mushroom farm</b>: mycelium spreads with every reply</li>' +
          '<li><b>Hourglass</b>: sand drains as the window fills</li></ul>' +
          '<blockquote>Any metaphor with a clear empty-to-full progression works. The engine streams live token counts to your script.</blockquote>' +
          '<p>All of them fall back to <code>estimatedTokens</code> when exact usage data is unavailable.</p>',
          ['What data does the engine stream to my script?',
           'How expensive are these effects on a laptop GPU?',
           'Can a script react to which model is selected?'])
    },
    'gradient': {
      title: 'Gradient inspiration',
      html: user('What kind of gradients look good behind a chat UI?') +
        aiMulti([
          {
            stats: 'Response Speed: 101.4 t/s | Total Duration: 2.2s | Eval Count: 198 | Session: 1544 tokens',
            body: '<p>Three directions worth trying:</p>' +
              '<ol><li><b>Deep linear</b>: near-black corners into a saturated core</li>' +
              '<li><b>Radial glow</b>: a soft light source behind the input bar</li>' +
              '<li><b>Mesh</b>: several drifting color points for an aurora feel</li></ol>' +
              '<p>Browse the preset gallery for ready-made packs. Every one imports with a single URL.</p>',
            fups: ['How do I animate a gradient without it feeling busy?',
              'Which gradients hold up in light mode?',
              'Can I export a gradient I built back out as a preset?'],
          },
          {
            stats: 'Response Speed: 97.8 t/s | Total Duration: 2.6s | Eval Count: 214 | Session: 1602 tokens',
            body: '<p>Regenerated take: anchor a <b>radial glow</b> behind the input bar first, then layer a slow mesh drift over it for depth without motion sickness.</p>' +
              '<p>Keep the darkest stop near the sidebar so text stays readable, and preview both <code>dark</code> and <code>light</code> before committing.</p>',
            fups: ['What Strength works best for mesh gradients?',
              'Can the gradient animate only when the chat is idle?'],
          },
        ])
    },
    'transparency': {
      title: 'See-through panels',
      html: user('How do effects show through the interface?') +
        ai('Response Speed: 108.9 t/s | Total Duration: 2.8s | Eval Count: 264 | Session: 2035 tokens',
          '<h2>What lets an effect through</h2>' +
          '<p>Over a Canvas FX animation or a gradient, the chat and the pages are <code>transparent</code>, so the effect shows behind them. The sidebar keeps its color. A gradient tints it, and <b>Surfaces</b> can turn it into glass.</p>' +
          '<p>Menus and dialogs live <b>outside</b> the app container, so they stay opaque and easy to read until Surfaces says otherwise.</p>',
          ['Which containers get transparency applied?',
           'How do I keep code blocks readable over an effect?',
           'Does a glass sidebar cost much performance?'],
          { seconds: 12, body: 'They want to know how an effect stays visible behind the interface. Three parts matter: the page, which turns clear, the sidebar, which keeps its color or takes a tint, and the menus, which sit outside the app and stay solid.' })
    },
    'notes': {
      title: 'Preset gallery notes',
      html: user('Remind me what this gallery can preview.') +
        ai('Response Speed: 99.1 t/s | Total Duration: 1.6s | Eval Count: 142 | Session: 1210 tokens',
          '<p>Everything, live:</p>' +
          '<ul><li><b>Themes</b>: full palette on this mock UI, per mode</li>' +
          '<li><b>Canvas FX</b>: real Web Worker execution behind the chat</li>' +
          '<li><b>Gradients</b>: exact designer math, animation included</li></ul>',
          ['How do I submit a preset to this gallery?',
           'Can I preview a preset before importing it?',
           'What makes a good Canvas FX submission?'])
    },
    brand: {
      title: 'Brand palette v2',
      html: user('Can you turn our brand teal into a full gray ramp?') +
        ai('Response Speed: 97.4 t/s | Total Duration: 1.9s | Eval Count: 171 | Session: 1402 tokens',
          '<p>Sure. Keep the hue and drop the chroma low, and the twelve steps stay readable in every mode:</p>' +
          '<ul><li><b>Hue</b>: 192, your teal</li><li><b>Chroma</b>: 0.022 for surfaces, the accent keeps its full color</li><li><b>Lightness</b>: 18% for Dark, 20% for Light</li></ul>',
          ['Show it on Light mode', 'Pick an accent that pairs with it'])
    },
    digest: {
      title: 'Weekly theme digest',
      html: user('Summarize what changed in the gallery this week.') +
        ai('Response Speed: 102.6 t/s | Total Duration: 2.1s | Eval Count: 204 | Session: 1688 tokens',
          '<p>A busy week:</p>' +
          '<ul><li><b>Koi Pond</b> and <b>Midsummer</b> got a new version</li>' +
          '<li>Twelve Canvas FX now <b>follow your theme</b></li>' +
          '<li>The Studio can tune an animation\\'s own settings</li></ul>',
          null)
    },
    launch: {
      title: 'Launch checklist',
      html: user('What should I check before I submit a theme?') +
        ai('Response Speed: 95.8 t/s | Total Duration: 1.7s | Eval Count: 158 | Session: 1290 tokens',
          '<ol><li>Both modes read well, Dark and Light</li>' +
          '<li>Text keeps its contrast over the background</li>' +
          '<li>The Canvas FX runs smoothly on a laptop</li>' +
          '<li>The preview link from the submission bot looks right</li></ol>',
          null)
    },
    'new': {
      title: 'Home',
      // Placeholder.svelte and its message box, from mock/composer.js, which fills them
      html: ${JSON.stringify(PAGES.home)}
    }
  };

  Object.assign(CHATS, ${JSON.stringify(MORE_CHATS).replace(/</g, '\\u003c')});

  var mainEl = document.querySelector('main');
  // back: a rebuild of the frame opens it, with everything as it was
  function openChat(key, back) {
    var chat = CHATS[key];
    if (!chat) return;
    stopReply();
    var was = CHATS[currentKey] || {};
    // Another new chat is an ordinary one again, or the other way around with Temporary Chat by Default
    if (key === 'new' && !back && window.__tdpTemp) window.__tdpTemp(pref('Temporary Chat by Default', false));
    if (was.temporary && key !== currentKey) delete CHATS[currentKey];
    currentKey = key;
    document.querySelectorAll('.side-scroll [data-chat].active').forEach(function (a) { a.classList.remove('active', 'selected'); });
    if (key !== 'new') {
      document.querySelectorAll('.side-scroll [data-chat="' + key + '"]').forEach(function (item) {
        item.classList.add('active', 'selected');
        item.classList.remove('unread');
        var dot = item.querySelector('.unread-dot');
        if (dot) dot.remove();
      });
    }
    // A saved chat is never temporary
    if (key !== 'new' && !chat.temporary && window.__tdpTemp) window.__tdpTemp(false);
    var row = document.querySelector('.side-scroll [data-chat="' + key + '"] .label');
    navTitle.textContent = key !== 'new' && row ? row.textContent : chat.title;
    // Navbar.svelte gates Temporary Chat on !chat?.id, so it shows only here
    var navRight = document.getElementById('nav-right');
    if (navRight) navRight.classList.toggle('is-new', key === 'new');
    // and :117 gates the title + chat menu on chat?.id — hidden on New Chat
    var navEl = document.querySelector('nav');
    if (navEl) navEl.classList.toggle('is-new', key === 'new');
    var inputWrap = document.querySelector('.input-wrap');
    if (inputWrap && msgs.contains(inputWrap)) mainEl.insertBefore(inputWrap, msgs.nextSibling);
    msgs.innerHTML = chat.html;
    var slot = msgs.querySelector('.ph-input-slot');
    if (slot && inputWrap) slot.appendChild(inputWrap);
    msgs.scrollTop = 0;
    sendContext(true);
    window.dispatchEvent(new CustomEvent('tdp:chat', { detail: { key: key, back: !!back } }));
    try { parent.postMessage({ __tdpPreview: true, kind: 'chatchange', chat: key }, '*'); } catch (e) {}
  }

  // Delegated, so rows the chat menu renames, clones or moves keep working
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-chat]') : null;
    if (!el || e.target.closest('.chat-actions, .ch-settings, input')) return;
    openChat(el.getAttribute('data-chat'));
  });
  window.__tdpOpenChat = openChat;
  window.__tdpChats = CHATS;

  // Each was written as long ago as the sidebar says
  Object.keys(CHATS).forEach(function (key) {
    var row = document.querySelector('.side-scroll [data-chat="' + key + '"][data-days]');
    if (row) CHATS[key].html = draw.from(Number(row.getAttribute('data-days')), CHATS[key].html);
  });

  // Preview Model answers what you send, and the follow-up you click, and offers
  // follow-ups of its own. The chat grows like a real one, so a Canvas FX
  // script that reacts to the chat has something to react to.
  // mock/composer.js, the message box, sends through window.__tdpChat.
  var REPLIES = ${JSON.stringify(MOCK_REPLIES)};
  var TOPICS = ${JSON.stringify(MOCK_TOPICS)};
  var currentKey = 'default';

  function escText(t) { return String(t).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;'); }
  // What you typed: your line breaks, and Markdown's marks for code, bold and quotes
  function said(t) {
    return escText(t).replace(/\`([^\`\\n]+)\`/g, '<code>$1</code>').replace(/\\*\\*([^*\\n]+)\\*\\*/g, '<b>$1</b>')
      .replace(/^&gt; .*(\\n&gt; .*)*\\n*/gm, function (lines) { return '<blockquote>' + lines.trim().replace(/^&gt; /gm, '') + '</blockquote>'; }).replace(/\\n/g, '<br>');
  }
  function textLength(html) { var d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').length; }
  // With the tags closed that are still open
  function whole(html) { var d = document.createElement('div'); d.innerHTML = html; return d.innerHTML; }
  function askedHere(list) {
    var out = {};
    list.querySelectorAll('.chat-user .msg-text').forEach(function (el) { out[(el.textContent || '').trim()] = true; });
    return out;
  }
  // The next questions not yet asked in this chat, after the one just asked
  function nextFollowUps(from, list) {
    var asked = askedHere(list), out = [];
    for (var n = 1; n <= REPLIES.length && out.length < 3; n++) {
      var r = REPLIES[(from + n) % REPLIES.length];
      if (!asked[r.q]) out.push(r.q);
    }
    return out;
  }
  // Tags whole, text a word at a time
  function pieces(html) {
    var out = [], i = 0;
    while (i < html.length) {
      var k;
      if (html.charAt(i) === '<') {
        k = html.indexOf('>', i);
        k = k < 0 ? html.length : k + 1;
      } else {
        k = i;
        while (k < html.length && html.charAt(k) !== '<' && html.charAt(k) !== ' ') k++;
        while (k < html.length && html.charAt(k) === ' ') k++;
      }
      out.push(html.slice(i, k));
      i = k;
    }
    return out;
  }
  function pref(label, start) { var T = window.__tdpPages; return T ? T.pref('Chat/' + label, start) : start; }
  // Whether a list goes along with the reply that is written into it
  function follows(list) { return pref('Response Auto-Scroll', true) && list.scrollHeight - list.scrollTop - list.clientHeight < 80; }
  // The first so many pieces, of which the last fade in (TextToken.svelte). born keeps when each one came
  function fading(parts, shown, born) {
    if (!pref('Fade Effect for Streaming Text', true)) return parts.slice(0, shown).join('');
    var now = performance.now();
    return parts.slice(0, shown).map(function (part, i) {
      var age = Math.round(now - (born[i] = born[i] || now));
      return age < 100 && part.charAt(0) !== '<' ? '<span class="fade-in-token" style="animation-delay:-' + age + 'ms">' + part + '</span>' : part;
    }).join('');
  }

  // The reply that streams into a list is kept on the list. The message box
  // hears of it through tdp:reply
  function setReply(list, reply) {
    list.tdpReply = reply;
    window.dispatchEvent(new CustomEvent('tdp:reply', { detail: list }));
  }
  // keep: Stop was pressed, so the reply stays as far as it got
  function stopReply(list, keep) {
    var reply = (list || msgs).tdpReply;
    if (!reply) return;
    clearTimeout(reply.timer);
    if (keep) reply.keep();
    setReply(list || msgs, null);
  }

  // opts: { list, key, model, files, again }, where files is the markup of what is attached,
  // and again says that the question is there already
  function answer(q, opts) {
    var list = opts && opts.list || msgs, chat = CHATS[opts && opts.key || currentKey];
    var model = opts && opts.model || window.__tdpChat.model, files = opts && opts.files;
    stopReply(list, true);
    var at = -1, asked = list.querySelectorAll('.chat-user').length;
    REPLIES.forEach(function (r, i) { if (r.q === q) at = i; });
    // The last topic fits everything
    var body = at >= 0 ? REPLIES[at].body : TOPICS.filter(function (t) { return new RegExp('\\\\b(' + t.words + ')', 'i').test(q.replace(/^> .*$/gm, '')); })[0].body;
    if (model) body = body.replace(/>Preview Model</, '>' + escText(model) + '<');
    if (files) body = '<p>I can\\'t look into attachments: this is a mock, and yours never left your browser. In Open WebUI the model would read them now.</p>' + body;
    if (!opts || !opts.again) list.insertAdjacentHTML('beforeend', user(said(q), asked > 0));
    if (files) list.lastElementChild.querySelector('.bubble-row').insertAdjacentHTML('beforebegin', files);
    if (!q) list.lastElementChild.querySelector('.bubble-row').remove();
    var fups = pref('Follow-Up Auto-Generation', true) ? nextFollowUps(at < 0 ? asked * 3 : at, list) : [];
    var promptTokens = Math.ceil(contextNow(list).chars / 4);
    var tokens = Math.ceil(textLength(body) / 4);
    var speed = 92 + Math.random() * 24;
    var stats = 'Response Speed: ' + speed.toFixed(1) + ' t/s | Total Duration: ' + (tokens / speed + 0.4).toFixed(2) +
      's | Eval Count: ' + tokens + ' | Session: ' + (promptTokens + tokens) + ' tokens';
    function reply(stats, body, fups) {
      var html = ai(stats, body, fups);
      return model ? html.replace(/(class="ai-model[^>]*>)[^<]*/, function (all, tag) { return tag + escText(model); }) : html;
    }
    function store(html) {
      chat.html = html;
      grown[opts && opts.key || currentKey] = true;
      if (window.__tdpState) window.__tdpState.save();
    }
    var done = reply(stats, body, fups.length ? fups : null);
    // The finished exchange is the chat's from now on, so switching chats or
    // modes mid-reply keeps it whole
    store(list.innerHTML + done);

    list.insertAdjacentHTML('beforeend', reply('', '', null));
    var row = list.lastElementChild;
    row.classList.add('streaming');
    var prose = row.querySelector('.markdown-prose');
    list.scrollTop = list.scrollHeight;
    var parts = pieces(body), shown = 0, born = [];
    function finish() {
      var stick = follows(list);
      row.outerHTML = done;
      setReply(list, null);
      if (stick) list.scrollTop = list.scrollHeight;
      // What the socket hook hands a script once the reply ends: the exact count
      sendContext(true);
      window.dispatchEvent(new CustomEvent('tdp-context', { detail: {
        exactTokens: promptTokens + tokens, promptTokens: promptTokens, completionTokens: tokens, source: 'socket'
      } }));
    }
    function tick() {
      var stick = follows(list);
      shown = Math.min(shown + 2, parts.length);
      prose.innerHTML = fading(parts, shown, born);
      if (stick) list.scrollTop = list.scrollHeight;
      if (shown < parts.length) list.tdpReply.timer = setTimeout(tick, 32);
      else finish();
    }
    setReply(list, {
      timer: setTimeout(tick, 550),
      keep: function () { row.outerHTML = reply(stats, whole(parts.slice(0, shown).join('')), null); store(list.innerHTML); }
    });
  }

  // A chat of the visitor's own, with a row under Today. A temporary one has
  // none, and is gone once another chat opens
  function startChat(title, html, temporary) {
    var key = 'own-' + Date.now().toString(36);
    CHATS[key] = { title: title, html: html || '', temporary: !!temporary };
    grown[key] = true;
    var like = document.querySelector('.side-scroll .side-item[data-days]');
    var today = [].filter.call(document.querySelectorAll('.side-scroll .time-label'), function (l) { return l.textContent === 'Today'; })[0];
    if (temporary || !like || !today) return key;
    var row = like.cloneNode(true);
    row.classList.remove('active', 'selected', 'unread', 'menu-open');
    row.removeAttribute('data-archived');
    row.hidden = false;
    row.dataset.days = row.dataset.made = 0;
    row.setAttribute('data-chat', key);
    row.querySelectorAll('.age, .unread-dot').forEach(function (x) { x.remove(); });
    row.querySelector('.label').textContent = title;
    today.hidden = false;
    today.after(row);
    return key;
  }
  function titleOf(q) {
    // Without a title of the model's own it is the message, as utils/middleware.py cuts it
    if (!pref('Title Auto-Generation', true) && q.trim()) return q.trim().length > 100 ? q.trim().slice(0, 100).trim() + '...' : q.trim();
    var t = q.replace(/[\`*#$@/]/g, '').trim().split(/\\s+/).slice(0, 6).join(' ').slice(0, 40).replace(/[?.!,:;\\s]+$/, '');
    return t.charAt(0).toUpperCase() + t.slice(1) || 'New Chat';
  }
  window.__tdpChat = {
    list: msgs,
    logo: '${LOGO}',
    key: function () { return currentKey; },
    title: function (key) { return CHATS[key] && CHATS[key].title; },
    temporary: function (key) { return CHATS[key] && CHATS[key].temporary; },
    html: function (key) { return CHATS[key].html; },
    busy: function (list) { return !!list.tdpReply; },
    stop: function (list) { stopReply(list, true); },
    start: function (q) { return startChat(titleOf(q)); },
    // From Home it starts a chat. Not through __tdpOpenChat: a page in front stays there
    send: function (q, opts) {
      if (currentKey === 'new') {
        var temporary = document.body.classList.contains('temp-chat');
        openChat(startChat(temporary ? 'Temporary Chat' : titleOf(q || opts.title), '', temporary));
      }
      answer(q, opts);
    },
    answer: answer,
    // For mock/messages.js: what it changed in a chat, a reply it writes, and a fork up to one message
    save: function (key, html) { CHATS[key].html = html; grown[key] = true; window.__tdpState.save(); },
    reply: setReply,
    pieces: pieces, fading: fading, follows: follows,
    fork: function (html, title) { openChat(startChat(title || navTitle.textContent + ' (fork)', html || msgs.innerHTML)); }
  };

  // What the bootloader sends a Canvas FX script about the chat: the message
  // count, characters and estimated tokens, at most every 2 seconds while the
  // chat changes, and straight away for another chat.
  function contextNow(list) {
    var chars = 0;
    list = list || msgs;
    list.querySelectorAll('.chat-user, .chat-assistant').forEach(function (el) { chars += (el.textContent || '').length; });
    // The text without its Markdown stands beside the other (mock/chat-settings.js)
    list.querySelectorAll('.raw-text').forEach(function (el) { chars -= el.textContent.length; });
    return { messages: list.querySelectorAll('.message-listitem').length, chars: chars, estimatedTokens: Math.ceil(chars / 4) };
  }
  var lastContext = '', contextTimer = 0;
  function sendContext(now) {
    if (!now) {
      if (!contextTimer) contextTimer = setTimeout(function () { contextTimer = 0; sendContext(true); }, 2000);
      return;
    }
    var c = contextNow(), sig = JSON.stringify(c);
    if (sig === lastContext) return;
    lastContext = sig;
    window.dispatchEvent(new CustomEvent('tdp-context', { detail: c }));
  }
  new MutationObserver(function () { sendContext(false); }).observe(msgs, { childList: true, subtree: true, characterData: true });

  // A chat grown here comes back after a rebuild for another mode or palette
  var grown = {};
  var savedChats = window.__tdpState && window.__tdpState.saved.chats;
  if (savedChats && typeof savedChats === 'object') {
    Object.keys(savedChats).forEach(function (k) {
      if (!CHATS[k] && k.indexOf('own-') !== 0) return;
      CHATS[k] = Object.assign(CHATS[k] || {}, savedChats[k]);
      grown[k] = true;
    });
    if (grown['default']) msgs.innerHTML = CHATS['default'].html;
  }
  if (window.__tdpState) window.__tdpState.add('chats', function () {
    var out = {};
    Object.keys(grown).forEach(function (k) { if (CHATS[k]) out[k] = { title: CHATS[k].title, html: CHATS[k].html, temporary: CHATS[k].temporary }; });
    return out;
  });

  var initial = document.body.getAttribute('data-initial-chat');
  // Channels, folders and teams are set up by later scripts, so they open once those have run
  if (initial && initial !== 'default') document.addEventListener('DOMContentLoaded', function () { openChat(initial, true); });
  else sendContext(true);
})();

// Sidebar collapse/expand. Open WebUI drives this from the showSidebar store:
// the expanded panel's header button closes it, and the collapsed rail (the
// whole column is a button) reopens it.
(function () {
  var app = document.querySelector('.app');
  var rail = document.querySelector('.sidebar-rail');
  var toggle = document.querySelector('.brand .panel-icon');
  if (!app || !rail || !toggle) return;

  var backdrop = document.getElementById('backdrop');
  var navToggle = document.querySelector('.nav-toggle');
  var MOBILE = 768; // routes/+layout.svelte BREAKPOINT

  // Sandboxed srcdoc frames run this script before layout, while innerWidth
  // is still 0 — which must not read as "mobile", or every mode-pill rebuild
  // would collapse an expanded sidebar.
  function isMobile() { return window.innerWidth > 0 && window.innerWidth < MOBILE; }

  var panel = document.querySelector('.sidebar-panel');

  // Upstream the rail (Sidebar.svelte:810) and the expanded panel (:983) are
  // separate elements behind an {#if}, but both carry id="sidebar" — so only
  // ever one exists and preset CSS written against #sidebar hits whichever is
  // showing. The mock keeps both in the DOM for the collapse transition, so
  // the id is moved to the visible one instead. Without this, a theme styling
  // #sidebar (rounding, borders, backgrounds) would skip the collapsed rail.
  function syncSidebarId(collapsed) {
    var active = collapsed ? rail : panel;
    var inactive = collapsed ? panel : rail;
    if (inactive) inactive.removeAttribute('id');
    if (active) active.id = 'sidebar';
  }

  var moved = false;
  function setCollapsed(on) {
    moved = true;
    app.classList.toggle('collapsed', on);
    syncSidebarId(on);
    try { parent.postMessage({ __tdpPreview: true, kind: 'sidebarchange', collapsed: on }, '*'); } catch (e) {}
  }

  window.__tdpSidebar = function () { setCollapsed(!app.classList.contains('collapsed')); };
  toggle.addEventListener('click', function (e) { e.stopPropagation(); setCollapsed(true); });

  // The rail expands when you click the logo or empty space, but its action
  // buttons don't. The New Chat
  // pencil therefore opens the New Chat view with the sidebar still collapsed,
  // and the user menu sits outside that button entirely.
  rail.addEventListener('click', function (e) { if (!e.target.closest('.rail-action')) setCollapsed(false); });
  if (navToggle) navToggle.addEventListener('click', function (e) { e.stopPropagation(); setCollapsed(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setCollapsed(true); });
  // On a phone it makes room for what was opened from it
  panel.addEventListener('click', function (e) {
    var hit = isMobile() && e.target.closest('[data-chat], [data-page], .chat-actions, button, input');
    if (hit && hit.matches('[data-chat], [data-page]')) setCollapsed(true);
  });

  // showSidebar defaults to false on mobile, and closes when crossing into it.
  // Applied twice: once synchronously (attr only, width may still be 0) and
  // once after first layout, when the mobile default can be judged for real.
  var attrCollapsed = document.body.getAttribute('data-sidebar-collapsed') === '1';
  var wasMobile = isMobile();
  function applyInitial() {
    var start = attrCollapsed || isMobile();
    app.classList.toggle('collapsed', start);
    syncSidebarId(start);
    wasMobile = isMobile();
  }
  applyInitial();
  requestAnimationFrame(applyInitial);
  window.addEventListener('resize', function () {
    var now = isMobile();
    if (now !== wasMobile) {
      wasMobile = now;
      if (now) setCollapsed(true);
      // Firefox can give a new frame its real width only after the first layout
      else if (!moved) applyInitial();
    }
  });
})();

// Tippy-style tooltips (Tooltip.svelte, theme 'dark'). One fixed element,
// delegated hover, placements top (default) / bottom / right matching the
// upstream call sites. Delegation keeps injected chat HTML working.
(function () {
  var tip = document.createElement('div');
  tip.id = 'tdp-tooltip';
  tip.setAttribute('aria-hidden', 'true');  // what it says is the button's name as well
  tip.innerHTML = '<div class="tippy-box" data-theme="dark" role="tooltip"><div class="tippy-content"></div></div>';
  document.body.appendChild(tip);
  var words = tip.querySelector('.tippy-content');
  var current = null;
  document.addEventListener('mouseover', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
    if (el === current) return;
    current = el;
    if (!el) { tip.classList.remove('show'); return; }
    words.textContent = el.getAttribute('data-tip');
    tip.classList.toggle('pre', words.textContent.indexOf('\\n') !== -1);
    tip.classList.add('show');
    var r = el.getBoundingClientRect();
    var p = el.getAttribute('data-tip-placement') || 'top';
    var tw = tip.offsetWidth, th = tip.offsetHeight, x, y;
    if (p === 'bottom') { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 6; }
    else if (p === 'right') { x = r.right + 6; y = r.top + r.height / 2 - th / 2; }
    else if (p === 'top-start') { x = r.left; y = r.top - th - 6; }
    else { x = r.left + r.width / 2 - tw / 2; y = r.top - th - 6; }
    x = Math.max(4, Math.min(x, window.innerWidth - tw - 4));
    y = Math.max(4, Math.min(y, window.innerHeight - th - 4));
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  });
  document.addEventListener('mouseleave', function () { current = null; tip.classList.remove('show'); }, true);
  // Tippy's hideOnClick: it comes back with the next hover
  document.addEventListener('mousedown', function () { tip.classList.remove('show'); }, true);
})();

// Menus open and close here: the sidebar's, and those that other parts register.
// Each is portaled to <body> and opens above its button where there is more
// room, as Dropdown.svelte does, and carries the upstream class names so a
// preset's CSS reaches it too.
(function () {
  var I = ${JSON.stringify({ share: SVG.share, download: SVG.download, editPencil: SVG.editPencil, chatCheck: SVG.chatCheck, pin: SVG.pin, pinSlash: SVG.pinSlash, copy: SVG.copy, folder: SVG.folder, archiveBox: SVG.archiveBox, trash: SVG.trash, emojiFace: SVG.emojiFace, panel: SVG.panel, chevronRightAlt: SVG.chevronRightAlt, xMark: SVG.xMark })};
  var D = ${JSON.stringify(DEV_ICONS)};

  var open = null;

  // ---- Opening, placing and closing ----

  function hideTip() { var t = document.getElementById('tdp-tooltip'); if (t) t.classList.remove('show'); }

  function close() {
    if (!open) return;
    closeSub();
    var hadFocus = open.el.contains(document.activeElement);
    open.el.remove();
    if (hadFocus) open.trigger.focus({ preventScroll: true });
    open.trigger.setAttribute('aria-expanded', 'false');
    if (open.ctx && open.ctx.onClose) open.ctx.onClose();
    open = null;
  }

  // Where each menu sits: Dropdown.svelte puts a menu's left edge (start) or
  // right edge (end) on its trigger, 4px off it and 16px from the window's
  // edges; Selector.svelte uses end, 2px and 8px
  var SPECS = {
    chat: { align: 'start', gap: 4, pad: 16 },
    user: { align: 'end', gap: 4, pad: 16 },
    emoji: { align: 'start', gap: 4, pad: 16 }
  };

  function show(kind, trigger, view, ctx) {
    var was = open && open.kind, wasTrigger = open && open.trigger;
    close();
    if (was === kind && wasTrigger === trigger && !view) return;
    hideTip();
    var el = document.createElement('div');
    open = { kind: kind, el: el, trigger: trigger, ctx: ctx || {} };
    trigger.setAttribute('aria-expanded', 'true');
    document.body.appendChild(el);
    RENDER[kind](el, open.ctx);
    place();
    el.addEventListener('click', onMenuClick);
    el.addEventListener('mouseover', onMenuHover);
    requestAnimationFrame(function () { if (open && open.el === el) el.classList.add('in'); });
    // Worked out once, it can be off: what is around the button, or in the menu, may still settle.
    // So an open menu stays with its button
    requestAnimationFrame(function follow() {
      if (!open || open.el !== el) return;
      place();
      requestAnimationFrame(follow);
    });
  }

  // Both open downward unless there is more room above (the input bar's and
  // the user menu flip up; a chat's opens down)
  function place() {
    if (!open) return;
    var el = open.el, r = open.trigger.getBoundingClientRect();
    if (!r.width && !r.height && el.style.left) return;  // the button was drawn anew under it, or is hidden
    var spec = SPECS[open.kind];
    // Not offsetWidth and offsetHeight: Firefox rounds them differently from place to place, so that
    // the menu would jitter, and they can be those of a menu that is still growing as it opens
    var size = getComputedStyle(el), w = parseFloat(size.width), h = parseFloat(size.height);
    // An end-aligned menu is placed by its right edge, so only that side
    // keeps the gap from the window
    var left = spec.align === 'end' ? r.right - w : r.left;
    var pad = open.ctx.pad || spec.pad;
    left = Math.min(left, window.innerWidth - w - pad);
    if (spec.align !== 'end') left = Math.max(pad, left);
    left = Math.max(4, left);
    var below = window.innerHeight - r.bottom;
    // Dropdown.svelte: upward only where it doesn't fit below and has more room above
    var up = open.ctx.side === 'top' ? r.top >= h + spec.gap || r.top > below : below < h + spec.gap && r.top > below;
    var gap = open.ctx.gap || spec.gap, top = up ? r.top - gap - h : r.bottom + gap;
    el.style.left = left + 'px';
    el.style.top = Math.max(8, top) + 'px';
  }

  // DropdownSub.svelte: opens on hover to the right of its row, 8px off,
  // flipping left when there is no room
  function openSub(row, html) {
    if (open.sub && open.sub.row === row) return;
    closeSub();
    var sub = document.createElement('div');
    sub.className = 'tdp-menu submenu app-dropdown-menu in';
    sub.setAttribute('role', 'group');
    sub.setAttribute('aria-label', row.textContent.trim());
    sub.innerHTML = html;
    document.body.appendChild(sub);
    var mr = open.el.getBoundingClientRect(), rr = row.getBoundingClientRect();
    sub.style.minWidth = mr.width + 'px';
    var left = mr.right + 8;
    if (left + sub.offsetWidth > window.innerWidth - 8) left = mr.left - 8 - sub.offsetWidth;
    sub.style.left = Math.max(8, left) + 'px';
    sub.style.top = Math.max(8, Math.min(rr.top - 3, window.innerHeight - sub.offsetHeight - 8)) + 'px';
    sub.addEventListener('click', onMenuClick);
    open.sub = { el: sub, row: row };
    row.classList.add('hl');
  }
  function closeSub() {
    if (!open || !open.sub) return;
    open.sub.row.classList.remove('hl');
    open.sub.el.remove();
    open.sub = null;
  }

  document.addEventListener('mousedown', function (e) {
    if (!open || open.el.contains(e.target) || open.trigger.contains(e.target)) return;
    if (open.sub && open.sub.el.contains(e.target)) return;
    close();
  }, true);
  // Escape closes the menu, and goes no further: the page around the
  // preview would take it as closing the whole preview
  window.addEventListener('keydown', function (e) {
    if (!open || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    // A menu with pages goes back one first
    if (!open.ctx.back || !open.ctx.back()) close();
  }, true);
  // Up and Down walk through its rows
  window.addEventListener('keydown', function (e) {
    if (!open || e.defaultPrevented || !/^Arrow(Up|Down)$/.test(e.key) || e.target.matches('input, textarea, [contenteditable]')) return;
    var box = open.sub && open.sub.el.contains(e.target) ? open.sub.el : open.el;
    var rows = [].slice.call(box.querySelectorAll('.mi')), at = rows.indexOf(e.target), down = e.key === 'ArrowDown';
    if (!rows.length) return;
    rows[at < 0 ? (down ? 0 : rows.length - 1) : (at + (down ? 1 : -1) + rows.length) % rows.length].focus();
    e.preventDefault();
  });
  // Right goes into a row's submenu, and Left comes back
  window.addEventListener('keydown', function (e) {
    if (!open || e.defaultPrevented || !/^Arrow(Left|Right)$/.test(e.key) || e.target.matches('input, textarea, [contenteditable]')) return;
    var row = e.target.closest('.mi[data-sub]');
    if (e.key === 'ArrowRight' && row && open.ctx.subs) {
      openSub(row, open.ctx.subs[row.dataset.sub]());
      var first = open.sub.el.querySelector('.mi');
      if (first) first.focus();
    } else if (e.key === 'ArrowLeft' && open.sub && open.sub.el.contains(e.target)) {
      var back = open.sub.row;
      closeSub();
      back.focus();
    } else return;
    e.preventDefault();
  });
  window.addEventListener('resize', place);

  // ---- Sidebar menus, the Chats header's More and the reaction picker ----

  // Settings > Features may have switched it off (mock/display.js)
  function has(name) { return !window.__tdpPages || window.__tdpPages.has(name); }
  // The same of Settings > Interface > Visible controls
  function shown(name) { return !window.__tdpPages || window.__tdpPages.shown(name); }
  function mi(act, ico, label, more) {
    return '<button type="button" class="mi" data-act="do:' + act + '">' + (ico || '') + '<span class="label">' + label + '</span>' + (more || '') + '</button>';
  }
  var RENDER = {
    // Sidebar/ChatMenu.svelte, for an admin with one folder
    chat: function (el, ctx) {
      el.className = 'tdp-menu chat-menu app-dropdown-menu select-none rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850 dark:text-white shadow-lg';
      el.setAttribute('role', 'menu');
      var pinned = ctx.pinned();
      el.innerHTML =
        mi('share', I.share, 'Share') +
        '<button type="button" class="mi sub" data-act="do:download" data-sub="download">' + I.download + '<span class="label">Download</span></button>' +
        mi('rename', I.editPencil, 'Rename') +
        mi('unread', I.chatCheck, 'Mark as unread') +
        '<hr>' +
        mi('pin', pinned ? I.pinSlash : I.pin, pinned ? 'Unpin' : 'Pin') +
        mi('clone', I.copy, 'Clone') +
        (has('Folders') ? '<button type="button" class="mi sub" data-act="do:move" data-sub="move">' + I.folder + '<span class="label">Move</span></button>' : '') +
        (shown('Chat/Archive') ? mi('archive', I.archiveBox, ctx.archived() ? 'Unarchive' : 'Archive') : '') +
        mi('delete', I.trash, 'Delete');
    },
    // Sidebar/UserMenu.svelte, an admin with user status on
    user: function (el, ctx) {
      el.className = 'tdp-menu user-menu app-dropdown-menu font-sans text-xs rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850 dark:text-white shadow-lg';
      el.setAttribute('role', 'group');  // of plain buttons
      el.setAttribute('aria-label', 'User menu');
      el.style.width = ctx.width + 'px';
      var st = ctx.status();
      el.innerHTML =
        '<button type="button" class="mi who" data-act="do:profile"><span class="ico"><span class="avatar"></span></span><span class="label" data-me>You</span><span class="active-users" data-tip="Active Users"><i></i>' + (window.__tdpActive ? window.__tdpActive() : 4) + '</span></button>' +
        (!has('User Status') ? '' : st
          ? '<button type="button" class="mi status" data-act="do:status"><span class="ico">' + st.emoji + '</span><span class="label">' + st.text + '</span><span class="clear" data-act="do:clear-status" data-tip="Clear status">' + I.xMark + '</span></button>'
          : '<button type="button" class="mi status" data-act="do:status"><span class="ico">' + I.emojiFace + '</span><span class="label">Update your status</span></button>') +
        (has('User Status') ? '<hr>' : '') +
        ['Workspace', 'Library', 'Calendar', 'Automations', 'Tasks', 'Playground'].filter(function (name) { return /^[WP]/.test(name) || has(name); }).map(function (name) { return mi('page:' + name.toLowerCase(), D['user:' + (name === 'Library' ? 'Notes' : name)], name, ctx.pin(name.toLowerCase())); }).join('') +
        '<button type="button" class="mi sub" data-act="do:sidebar" data-sub="sidebar">' + I.panel + '<span class="label">Sidebar</span><span class="chev">' + I.chevronRightAlt + '</span></button>' +
        '<hr>' +
        mi('users', D['user:Admin Panel'], 'User Management') +
        mi('settings', D['user:Settings'], 'Settings', '<span class="kbd" data-hotkey="Open Settings"></span>') +
        mi('signout', D['user:Sign Out'], 'Sign Out');
    },
    emoji: function (el) {
      el.className = 'tdp-menu emoji-menu rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850 shadow-lg';
      el.innerHTML = ['\ud83d\udc4d', '\u2764\ufe0f', '\ud83d\ude02', '\ud83c\udf89', '\ud83d\udc40', '\ud83c\udfa8'].map(function (em) {
        return '<span class="em" data-act="do:emoji" data-emoji="' + em + '">' + em + '</span>';
      }).join('');
    }
  };
  window.__tdpMenus = {
    show: show, close: close, place: place, item: mi,
    downloads: function () { return ['Export chat (.json)', 'Plain text (.txt)', 'PDF document (.pdf)'].map(function (name) { return mi('no-file', '', name); }).join(''); },
    // spec places it (align, gap, pad), render fills it, as the menus above
    register: function (kind, spec, render) { SPECS[kind] = spec; RENDER[kind] = render; }
  };

  // ---- Clicks inside a menu ----

  function onMenuHover(e) {
    var item = e.target.closest('.mi');
    if (item && open.ctx.subs) {
      if (item.dataset.sub) openSub(item, open.ctx.subs[item.dataset.sub]());
      else closeSub();
    }
  }

  function onMenuClick(e) {
    var a = e.target.closest('[data-act]');
    if (!a) return;
    var act = a.dataset.act;
    if (act === 'close') { close(); return; }
    if (act === 'do:no-file') { close(); window.__tdpDialogs.noFiles(); return; }
    if (act.indexOf('do:') === 0) {
      var ctx = open.ctx;
      if (a.dataset.sub) { openSub(a, ctx.subs[a.dataset.sub]()); return; }
      var keep = ctx.onAct && ctx.onAct(act.slice(3), a);
      if (!keep) close();
      return;
    }
  }
})();

// Each chat's More menu (Sidebar/ChatMenu.svelte) renames, pins, clones,
// moves, archives and deletes rows in the mock; Temporary Chat
// (Navbar.svelte) and the Chat Controls pane (ChatControls.svelte,
// Controls/Controls.svelte). The rest of the sidebar is in mock/places.js.
(function () {
  var M = window.__tdpMenus;
  var side = document.querySelector('.sidebar-panel .side-scroll');
  if (!M || !side) return;
  var I = ${JSON.stringify({ chevronDownSm: SVG.chevronDownSm, chevronUpSm: SVG.chevronUpSm, folder: SVG.folder, plusAlt: SVG.plusAlt })};

  function closest(e, sel) { return e.target && e.target.closest ? e.target.closest(sel) : null; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  side.addEventListener('click', function (e) {
    var btn = closest(e, '.chat-menu-btn');
    if (btn) chatMenu(btn, btn.closest('.side-item'));
  });

  // ---- A chat's More menu ----

  var pinnedList = side.querySelector('[data-section-id="pinned"] .side-section-body');
  // The headings by time and what the folders count follow (mock/places.js)
  function changed() { window.dispatchEvent(new Event('tdp:side')); ST.save(); }

  // In the sidebar, and in the list on a folder's page
  window.__tdpChatMenu = chatMenu;
  function chatMenu(btn, row) {
    row.classList.add('menu-open');
    M.show('chat', btn, null, {
      pinned: function () { return pinnedList.contains(row); },
      archived: function () { return row.hasAttribute('data-archived'); },
      subs: {
        download: M.downloads,
        move: function () {
          return (row.closest('.side-folder') ? M.item('move-out', '', 'No folder') : '') + [].map.call(side.querySelectorAll('.side-folder'), function (f) {
            return '<button type="button" class="mi" data-act="do:move-to" data-folder="' + esc(f.dataset.id) + '">' + I.folder + '<span class="label">' + esc(f.dataset.folder) + '</span></button>';
          }).join('');
        }
      },
      onAct: function (act, el) { chatAct(row, act, el); },
      onClose: function () { row.classList.remove('menu-open'); }
    });
  }

  window.__tdpChatDo = chatAct;
  function chatAct(row, act, el, many) {
    var chats = side.querySelector('[data-section-id="chats"] .side-section-body');
    // The list is sorted when the name is there: Chrome takes the focus from a field that moves
    if (act === 'rename') { rename(row); return; }
    if (act === 'unread') {
      if (!row.querySelector('.unread-dot')) row.insertAdjacentHTML('afterbegin', '<span class="unread-dot"></span>');
      row.classList.add('unread');
    } else if (act === 'pin') {
      if (pinnedList.contains(row)) chats.prepend(row);
      else pinnedList.prepend(row);
    } else if (act === 'clone') {
      var copy = row.cloneNode(true);
      copy.classList.remove('active', 'selected', 'unread', 'menu-open');
      ['.age', '.unread-dot'].forEach(function (s) { var x = copy.querySelector(s); if (x) x.remove(); });
      copy.dataset.days = copy.dataset.made = 0;
      copy.querySelector('.label').textContent = 'Clone of ' + row.querySelector('.label').textContent;
      chats.prepend(copy);
    } else if (act === 'move-to') {
      var folder = side.querySelector('.side-folder[data-id="' + el.dataset.folder + '"]');
      if (folder) folder.querySelector('.folder-children').appendChild(row);
    } else if (act === 'move-out') chats.prepend(row);
    // 'drop' is Delete with Shift held, or of several that were asked about together
    else if (act === 'archive' || act === 'delete' || act === 'drop') {
      var gone = function () {
        if (row.dataset.chat === window.__tdpChat.key()) window.__tdpOpenChat('new');
        var on = act === 'archive' && row.toggleAttribute('data-archived');
        if (act !== 'archive') row.remove();
        else if (!on) chats.prepend(row);
        changed();
        if (act === 'archive' && !many) window.__tdpPages.toast(on ? 'Chat archived.' : 'Chat unarchived.');
      };
      // DeleteConfirmDialog.svelte: Delete asks first, Archive doesn't
      if (act === 'delete' && window.__tdpDialogs) window.__tdpDialogs.confirm('Delete chat?', 'This will delete ' + row.querySelector('.label').textContent + '.', gone);
      else gone();
    } else if (act === 'share' && window.__tdpDialogs) {
      window.__tdpDialogs.share(row.dataset.chat);
    }
    changed();
  }
  // The tab bar's Chat actions act on the chat that is open
  window.__tdpChatAct = function (act) {
    var row = side.querySelector('.side-item.active');
    if (row) chatAct(row, act);
    return row;
  };

  // ChatItem.svelte: the title becomes an input in place; Enter or leaving
  // it saves, Escape cancels
  function rename(row) {
    var label = row.querySelector('.label');
    var old = label.textContent;
    var input = document.createElement('input');
    input.className = 'rename';
    input.value = old;
    input.setAttribute('aria-label', 'Rename');
    // Its text can be marked with the mouse then
    row.draggable = false;
    label.hidden = true;
    label.after(input);
    row.classList.add('menu-open');
    input.focus();
    input.select();
    var done = false;
    function finish(save) {
      if (done) return;
      done = true;
      var v = input.value.trim();
      if (save && v) {
        label.textContent = v;
        if (row.dataset.chat === window.__tdpChat.key()) document.getElementById('nav-title').textContent = v;
      }
      input.remove();
      label.hidden = false;
      row.classList.remove('menu-open');
      row.draggable = true;
      changed();
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
    });
    input.addEventListener('blur', function () { finish(true); });
  }

  var ST = window.__tdpState;

  // ---- Temporary Chat: only the icon changes on the button; the
  // placeholder gains its label and the message bar a dashed border ----

  var tempBtn = document.getElementById('temporary-chat-button');
  function setTemp(on) {
    document.body.classList.toggle('temp-chat', on);
    window.dispatchEvent(new CustomEvent('tdp:temporary'));
    if (!tempBtn) return;
    tempBtn.classList.toggle('active', on);
    tempBtn.setAttribute('aria-pressed', on);
  }
  window.__tdpTemp = setTemp;
  if (tempBtn) tempBtn.addEventListener('click', function () { setTemp(!document.body.classList.contains('temp-chat')); ST.save(); });
  if (ST.saved.temp) setTemp(true);
  ST.add('temp', function () { return document.body.classList.contains('temp-chat'); });

  // ---- Chat Controls ----

  var pane = document.getElementById('controls-pane');
  // The button it hangs on: each message box has one (mock/composer.js)
  var ctrlBtn = document.getElementById('chat-controls-button');

  // AdvancedParams.svelte for an admin, in order: cycling rows step through
  // their values, the rest turn from Default to a slider, a box or a switch
  var PARAMS = [
    ['Stream Chat Response', 'cycle', ['On', 'Off']],
    ['Stream Delta Chunk Size', 'range', [1, 128, 1, 1]],
    ['Context Compaction Threshold', 'text', ['Enter token threshold', '80000']],
    ['Function Calling', 'cycle', ['Native', 'Legacy']],
    ['Reasoning Tags', 'cycle', ['Custom', 'Enabled', 'Disabled']],
    ['Seed', 'text', ['Enter Seed', '0']],
    ['Stop Sequence', 'text', ['Enter stop sequence', '']],
    ['Temperature', 'range', [0, 2, 0.05, 0.8]],
    ['Reasoning Effort', 'text', ['Enter reasoning effort', 'medium']],
    ['logit_bias', 'text', ['Enter comma-separated "token:bias_value" pairs (example: 5432:100, 413:-100)', '']],
    ['max_tokens', 'range', [-2, 131072, 1, 128]],
    ['top_k', 'range', [0, 1000, 1, 40]],
    ['top_p', 'range', [0, 1, 0.05, 0.9]],
    ['min_p', 'range', [0, 1, 0.05, 0]],
    ['frequency_penalty', 'range', [-2, 2, 0.05, 1.1]],
    ['presence_penalty', 'range', [-2, 2, 0.05, 0]],
    ['mirostat', 'range', [0, 2, 1, 0]],
    ['mirostat_eta', 'range', [0, 1, 0.05, 0.1]],
    ['mirostat_tau', 'range', [0, 10, 0.5, 5]],
    ['repeat_last_n', 'range', [-1, 128, 1, 64]],
    ['tfs_z', 'range', [0, 2, 0.05, 1]],
    ['repeat_penalty', 'range', [-2, 2, 0.05, 1.1]],
    ['use_mmap', 'switch', []],
    ['use_mlock', 'switch', []],
    ['think (Ollama)', 'cycle', ['On', 'Custom', 'Off']],
    ['format (Ollama)', 'cycle', ['JSON']],
    ['num_keep (Ollama)', 'range', [-1, 10240000, 1, 24]],
    ['num_ctx (Ollama)', 'range', [-1, 10240000, 1, 2048]],
    ['num_batch (Ollama)', 'range', [256, 8192, 256, 512]],
    ['num_thread (Ollama)', 'range', [1, 256, 1, 2]],
    ['num_gpu (Ollama)', 'range', [0, 256, 1, 0]],
    ['keep_alive (Ollama)', 'text', ["e.g. '30s','10m'. Valid time units are 's', 'm', 'h'.", '5m']]
  ];

  function section(key, title, open, body) {
    return '<div class="cc-sec' + (open ? ' open' : '') + '" data-sec="' + key + '"><button type="button" class="cc-head" aria-expanded="' + open + '"><span>' + title + '</span><span class="down">' + I.chevronDownSm + '</span><span class="up">' + I.chevronUpSm + '</span></button><div class="cc-content">' + body + '</div></div>';
  }

  function buildControls() {
    var rows = PARAMS.map(function (p, i) {
      return '<div class="ap-row" data-p="' + i + '"><div class="ap-line"><div class="ap-label">' + esc(p[0]) + '</div><span class="ap-btn" role="button">Default</span></div><div class="ap-extra"></div></div>';
    }).join('');
    pane.innerHTML =
      '<button type="button" class="cc-top" aria-expanded="true"><span>Controls</span><span class="up">' + I.chevronUpSm + '</span><span class="down">' + I.chevronDownSm + '</span></button>' +
      '<div class="cc-body">' +
      section('valves', 'Valves', false, '<div class="cc-valves"><select><option>Tools</option><option>Functions</option></select><select><option disabled selected>Select a tool</option><option>Web Scraper</option><option>Calculator</option><option>Weather</option></select></div>') +
      section('system', 'System Prompt', true, '<textarea rows="3" placeholder="Enter system prompt"></textarea>') +
      section('params', 'Advanced Params', false, '<div class="ap">' + rows + '<div class="ap-add" role="button">' + I.plusAlt + '<span>Add Custom Parameter</span></div></div>') +
      '</div>';
  }

  function paramClick(row) {
    var p = PARAMS[Number(row.dataset.p)];
    var btn = row.querySelector('.ap-btn');
    var extra = row.querySelector('.ap-extra');
    if (p[1] === 'cycle') {
      var steps = ['Default'].concat(p[2]);
      btn.textContent = steps[(steps.indexOf(btn.textContent) + 1) % steps.length];
      return;
    }
    var on = btn.textContent === 'Default';
    btn.textContent = on ? 'Custom' : 'Default';
    if (!on) { extra.innerHTML = ''; return; }
    var a = p[2];
    if (p[1] === 'range') {
      extra.innerHTML = '<div class="ap-custom"><input type="range" min="' + a[0] + '" max="' + a[1] + '" step="' + a[2] + '" value="' + a[3] + '"><input type="number" min="' + a[0] + '" max="' + a[1] + '" step="any" value="' + a[3] + '"></div>';
    } else if (p[1] === 'text') {
      extra.innerHTML = '<div class="ap-custom"><input type="text" value="' + esc(a[1]) + '" placeholder="' + esc(a[0]) + '"></div>';
    } else {
      extra.innerHTML = '<div class="ap-custom ap-switch"><div class="ap-label">Enabled</div><span class="tdp-switch on" role="switch" aria-checked="true"></span></div>';
    }
  }

  // The pane is saved as markup, with what was typed, picked or slid
  // written back into it
  function controlsHtml() {
    var copy = pane.cloneNode(true);
    var live = pane.querySelectorAll('input, textarea, select');
    copy.querySelectorAll('input, textarea, select').forEach(function (el, i) {
      var v = live[i];
      if (el.tagName === 'TEXTAREA') el.textContent = v.value;
      else if (el.tagName === 'SELECT') [].forEach.call(el.options, function (o, j) { if (j === v.selectedIndex) o.setAttribute('selected', ''); else o.removeAttribute('selected'); });
      else el.setAttribute('value', v.value);
    });
    return copy.innerHTML;
  }

  // MessageInput.svelte on dev: Model controls opens ModelControls.svelte
  // as a w-70 dropdown by the button, right edge on right edge, not the side
  // pane it used to be
  function placeControls() {
    if (pane.hidden) return;
    var r = ctrlBtn.getBoundingClientRect();
    var left = Math.max(16, Math.min(r.right - pane.offsetWidth, window.innerWidth - pane.offsetWidth - 16));
    // Held by the edge at the button, it grows away from it as its sections open
    var room = { above: r.top - 12, below: window.innerHeight - r.bottom - 12 };
    var above = room.above >= room.below;
    pane.style.left = left + 'px';
    pane.style.top = above ? 'auto' : r.bottom + 4 + 'px';
    pane.style.bottom = above ? window.innerHeight - r.top + 4 + 'px' : 'auto';
    pane.style.setProperty('--room', Math.max(room.above, room.below) + 'px');
  }
  function setControls(open) {
    pane.hidden = !open;
    ctrlBtn.setAttribute('aria-expanded', open);
    if (open) placeControls();
  }
  if (pane && ctrlBtn) {
    pane.className = 'controls-pop app-dropdown-menu rounded-xl p-0.5 border border-base-100 dark:border-base-800 z-50 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg w-70';
    pane.setAttribute('role', 'dialog');
    if (ST.saved.controls && ST.saved.controls.html && ST.saved.controls.html.indexOf('cc-top') !== -1) pane.innerHTML = ST.saved.controls.html;
    else buildControls();
    if (ST.saved.controls && ST.saved.controls.open) requestAnimationFrame(function () { setControls(true); });
    window.addEventListener('resize', placeControls);
    document.addEventListener('mousedown', function (e) {
      if (!pane.hidden && !pane.contains(e.target) && !ctrlBtn.contains(e.target)) setControls(false);
    }, true);
    window.addEventListener('keydown', function (e) {
      if (!pane.hidden && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setControls(false); }
    }, true);
    ST.add('controls', function () { return { open: !pane.hidden, html: controlsHtml() }; });
    new MutationObserver(ST.save).observe(pane, { subtree: true, childList: true, attributes: true, characterData: true });
    pane.addEventListener('change', ST.save);
    pane.addEventListener('input', function (e) {
      var t = e.target, other = null;
      if (t.type === 'range') other = t.nextElementSibling;
      else if (t.type === 'number') other = t.previousElementSibling;
      if (other) other.value = t.value;
      ST.save();
    });
    document.addEventListener('click', function (e) {
      var button = closest(e, '[data-controls]');
      if (!button) return;
      var on = pane.hidden || button !== ctrlBtn;
      if (button !== ctrlBtn) { ctrlBtn.setAttribute('aria-expanded', 'false'); ctrlBtn = button; }
      setControls(on);
    });
    pane.addEventListener('click', function (e) {
      var top = closest(e, '.cc-top');
      if (top) { var on0 = !pane.classList.contains('folded'); pane.classList.toggle('folded', on0); top.setAttribute('aria-expanded', !on0); placeControls(); return; }
      var head = closest(e, '.cc-head');
      if (head) { var sec = head.parentElement; var on = !sec.classList.contains('open'); sec.classList.toggle('open', on); head.setAttribute('aria-expanded', on); return; }
      var b = closest(e, '.ap-btn');
      if (b) { paramClick(b.closest('.ap-row')); return; }
      var sw = closest(e, '.ap-switch .tdp-switch');
      if (sw) {
        var on2 = !sw.classList.contains('on');
        sw.classList.toggle('on', on2);
        sw.setAttribute('aria-checked', on2);
        sw.previousElementSibling.textContent = on2 ? 'Enabled' : 'Disabled';
      }
      placeControls();
    });
  }
})();

// Dialogs and smaller menus that work, as on Open WebUI's dev branch: the
// tab bar's Status, New tab and Chat actions menus, the sidebar's
// notifications, Settings (SettingsModal.svelte) and toasts. They carry the
// upstream class names so a preset's CSS that styles .modal or
// .app-dropdown-menu reaches them too. Search, the Share dialog and the pages
// of Settings are in mock/search.js.
(function () {
  var M = window.__tdpMenus;
  if (!M) return;
  var D = ${JSON.stringify(DEV_ICONS)};
  var I = ${JSON.stringify({ chevronRight: SVG.chevronRightAlt })};
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // ---- Toasts: svelte-sonner, top right, a check and a close button ----
  var toasts = document.createElement('ol');
  toasts.className = 'tdp-toasts';
  document.body.appendChild(toasts);
  function toast(text) {
    var li = document.createElement('li');
    li.className = 'tdp-toast';
    li.setAttribute('data-sonner-toast', '');
    li.innerHTML = '<span class="ok">' + D['toast:check'] + '</span><span class="t">' + esc(text) + '</span><span class="x" role="button" aria-label="Close">' + D['toast:x'] + '</span>';
    toasts.appendChild(li);
    var gone = function () { li.classList.add('out'); setTimeout(function () { li.remove(); }, 200); };
    li.querySelector('.x').addEventListener('click', gone);
    setTimeout(gone, 4000);
  }

  // ---- The tab bar: Status, New tab and the tab's Chat actions ----
  function subItem(key, ico, label) {
    return '<button type="button" class="mi sub" data-act="do:' + key + '" data-sub="' + key + '">' + ico + '<span class="label">' + label + '</span><span class="chev">' + I.chevronRight + '</span></button>';
  }
  M.register('tabchat', { align: 'start', gap: 4, pad: 16 }, function (el) {
    el.className = 'tdp-menu chat-menu app-dropdown-menu select-none rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 shadow-lg';
    el.innerHTML = M.item('share', D['tabchat:Share'], 'Share') + subItem('download', D['tabchat:Download'], 'Download') +
      M.item('rename', D['tabchat:Rename'], 'Rename') + M.item('copy', D['tabchat:Copy'], 'Copy') + '<hr>' +
      (!window.__tdpPages || window.__tdpPages.shown('Chat/Archive') ? M.item('archive', D['tabchat:Archive'], 'Archive') : '') + M.item('delete', D['tabchat:Delete'], 'Delete') + '<hr>' +
      subItem('tags', D['tabchat:Tags'], 'Tags');
  });
  // Tags.svelte: the chat's tags, an input that adds one on Enter
  var TAGS = window.__tdpState && window.__tdpState.saved.tags || { oklch: ['color'], research: ['color'], brand: ['color', 'design'], gradient: ['design'], notes: ['release'] };
  if (window.__tdpState) window.__tdpState.add('tags', function () { return TAGS; });
  function tagsHtml() {
    var list = TAGS[window.__tdpChat.key()] || [];
    return '<div class="tdp-tags"><input placeholder="Add tags..." autocomplete="off">' +
      (list.length ? '<div class="tdp-tag-list">' + list.map(function (t) { return '<span class="tdp-tag">' + esc(t) + '</span>'; }).join('') + '</div>'
        : '<div class="tdp-tags-empty">No tags yet. Type to create one.</div>') + '</div>';
  }
  document.addEventListener('keydown', function (e) {
    var input = e.target.closest && e.target.closest('.tdp-tags input');
    if (!input || e.key !== 'Enter' || !input.value.trim()) return;
    e.preventDefault();
    var key = window.__tdpChat.key();
    (TAGS[key] = TAGS[key] || []).push(input.value.trim());
    if (window.__tdpState) window.__tdpState.save();
    var box = input.closest('.tdp-tags');
    box.outerHTML = tagsHtml();
    var next = document.querySelector('.tdp-tags input');
    if (next) next.focus();
  }, true);
  var TAB_SUBS = {
    download: M.downloads,
    tags: tagsHtml
  };
  function onAct(act) {
    if (act === 'copy') window.__tdpPages.copy(window.__tdpChatText());
    if (act === 'share') window.__tdpDialogs.share();
    if (act === 'rename') renameTab();
    if ((act === 'archive' || act === 'delete') && window.__tdpChatAct) window.__tdpChatAct(act);
  }

  // Tabs.svelte: Rename turns the tab's title into an input, selected;
  // Enter or leaving it saves, Escape cancels, and the sidebar row follows
  function renameTab() {
    var title = document.getElementById('nav-title'), tab = title.closest('.panel-tab');
    var input = document.createElement('input');
    input.className = 'tab-rename';
    input.value = title.textContent;
    tab.classList.add('renaming');
    title.hidden = true;
    title.after(input);
    input.focus();
    input.select();
    var done = false;
    function finish(save) {
      if (done) return;
      done = true;
      var v = input.value.trim();
      if (save && v && v !== title.textContent) {
        title.textContent = v;
        var row = document.querySelector('.side-scroll .side-item.active .label');
        if (row) row.textContent = v;
      }
      input.remove();
      title.hidden = false;
      tab.classList.remove('renaming');
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
    });
    input.addEventListener('blur', function () { finish(true); });
  }
  var statusBtn = document.querySelector('.nav-status');
  if (statusBtn) statusBtn.addEventListener('click', function () { M.show('status', statusBtn); });
  var newTab = document.querySelector('.tab-new');
  if (newTab) newTab.addEventListener('click', function () { M.show('newtab', newTab, null, { onAct: window.__tdpNewTab }); });
  var tabMenu = document.getElementById('chat-context-menu-button');
  if (tabMenu) tabMenu.addEventListener('click', function (e) { e.stopPropagation(); M.show('tabchat', tabMenu, null, { onAct: onAct, subs: TAB_SUBS }); });

  // ---- Notifications: the bell swaps the sidebar for the inbox ----
  var bell = document.querySelector('.brand-bell');
  var sidebar = document.querySelector('.sidebar-panel');
  if (bell && sidebar) bell.addEventListener('click', function () {
    var on = !sidebar.classList.contains('inbox');
    sidebar.classList.toggle('inbox', on);
    bell.classList.toggle('on', on);
    document.getElementById('side-inbox').hidden = !on;
    window.dispatchEvent(new CustomEvent('tdp:inbox', { detail: on }));
  });

  // ---- Modals: modal fixed inset-0 bg-base-1000/45 dark:bg-base-1000/60 ----
  // One at a time, but Settings stays open under the dialogs it opens
  var openModal = null, below = null;
  // What lies under a dialog is out of the keyboard's reach
  function reach() {
    var all = [].slice.call(document.querySelectorAll('body > .modal')), top = all.pop(), app = document.querySelector('.app');
    all.forEach(function (one) { one.inert = true; });
    if (top) top.inert = false;
    if (app) app.inert = !!top;
  }
  new MutationObserver(reach).observe(document.body, { childList: true });
  function modal(cls, html) {
    if (cls === 'set-panel') closeModal(true);
    else if (openModal && openModal.classList.contains('page')) below = openModal;
    else if (openModal) openModal.remove();
    var m = document.createElement('div');
    // Open WebUI's rules (mock/open-webui.js) reach what stands inside .owui, the panel too
    m.className = 'modal tdp-modal' + (/\\bowui\\b/.test(cls) ? ' owui' : '');
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="' + cls + '">' + html + '</div>';
    var before = document.activeElement;
    document.body.appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) closeModal(); });
    m.before = before;
    // Whoever opens it can name it and put the focus into it first
    setTimeout(function () {
      if (!m.isConnected) return;
      if (!m.hasAttribute('aria-label') && !m.hasAttribute('aria-labelledby')) {
        var words = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), said = '';
        while (!said && words.nextNode()) said = words.currentNode.data.trim();
        m.setAttribute('aria-label', said || 'Dialog');
      }
      if (!document.hasFocus() || (document.activeElement !== document.body && !document.activeElement.closest('[inert]')) || m !== openModal) return;
      m.tabIndex = -1;
      m.style.outline = 'none';
      m.focus({ preventScroll: true });
    });
    openModal = m;
    M.close();
    return m;
  }
  function closeModal(all) {
    if (!openModal) return;
    var before = openModal.before;
    openModal.remove();
    reach();
    if (before && before.isConnected && document.hasFocus() && document.activeElement === document.body) before.focus({ preventScroll: true });
    openModal = below;
    below = null;
    if (openModal && all === true) closeModal();
    if (window.__tdpState) window.__tdpState.save();
  }
  window.addEventListener('keydown', function (e) {
    if (openModal && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!window.__tdpDialogs.escape() && !(isOpen() && openModal === shown.panel && shown.escape())) closeModal(); }
  }, true);

  ['sidebar-search-button', 'rail-search-button'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); window.__tdpDialogs.search(); });
  });

  // ---- Settings (SettingsModal.svelte): a page over the whole window ----
  var NAV = [
    ['Personal', ['p:Preferences', 'p:Keyboard', 'p:Audio', 'p:Profile', 'p:Personalization', 'p:Themes', 'p:Notifications']],
    ['Data', ['p:Archived Chats', 'p:Data Controls', 'p:Usage']],
    ['System', ['a:General', 'a:Authentication', 'a:Users', 'a:Groups', 'a:Teams', 'a:Features', 'a:System Model', 'a:Interface', 'a:Themes', 'a:Analytics', 'a:Database']],
    ['AI', ['a:Connections', 'a:Models', 'a:Subagents']],
    ['Capabilities', ['a:Integrations', 'a:Documents', 'a:Web Search', 'a:Images & Videos', 'a:Audio', 'a:Functions', 'Legacy']]
  ];
  var LEGACY = ['a:Code Execution', 'a:Pipelines'];
  // fullWidthTabs there: the others are as wide as a chat
  var WIDE = ['p:Archived Chats', 'p:Usage', 'a:Analytics', 'a:Models', 'a:Users', 'a:Groups', 'a:Teams', 'a:Functions'];
  function isLightNow() { return document.documentElement.classList.contains('light'); }
  // The pages but Themes, from mock/search.js and mock/places.js
  var PAGES = {};
  // The designer's tabs that have a file in mock/: draw(place, { lists, pick, mark }), show(now), and
  // escape() if there is something to close first. One that needs no catalog says so with \`alone\`
  var TABS = {};

  // ---- The Themes tabs of Theme Designer Pro ----
  // What there is to pick, and what is in use, comes from the page around this
  // preview. A pick goes there too, so this and the page's own controls agree.
  var designer = { part: 'themes', of: 'a', lists: null, now: {} };
  try { designer = Object.assign(designer, JSON.parse(document.getElementById('tdp-designer').textContent)); } catch (e) {}
  var PARTS = [['themes', '🎭 Themes'], ['lch', '🎨 Core Palette'], ['custom', '✏️ Style Overrides'], ['canvas', '✨ Canvas FX'], ['bg', '🌈 Gradient'], ['surfaces', '🪟 Surfaces'], ['backgrounds', '🖼️ Backgrounds']];
  var TOLD = {
    custom: ['Style Overrides', 'Write CSS for whatever the palette doesn\\'t reach, and keep your snippets in a gallery. Manual Overrides set single colors by name.']
  };
  function ownTab() { var tab = TABS[designer.part]; return tab && (designer.lists || tab.alone) ? tab : null; }
  var STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];
  var ACCENTS = [['accent', 'Accent'], ['accent2', 'Accent 2'], ['accent3', 'Accent 3']];
  function title(name, count) { return '<div class="td-title">' + name + (count ? ' <span>| ' + count + '</span>' : '') + '</div>'; }
  function card(kind, file, inside, off) {
    return '<button type="button" class="td-card" data-pick="' + kind + '" data-file="' + esc(file) + '" aria-pressed="false"' + (off ? ' disabled title="' + esc(off) + '"' : '') + '>' + inside + '</button>';
  }
  function slider(key, name, max) {
    return '<label class="td-slider' + (key === 'h' ? ' wide' : ' half') + '"><span>' + name + '<output data-out="' + key + '"></output></span><input type="range" min="0" max="' + max + '" step="1" data-slide="' + key + '" aria-label="' + name + '"></label>';
  }
  function partHtml() {
    var l = designer.lists, mode = isLightNow() ? 'light' : 'dark', told = TOLD[designer.part];
    if (ownTab()) return '';
    if (told) return title(told[0]) + '<div class="td-box td-note"><p>' + told[1] + '</p><small>This tab is in the real designer, but doesn\\'t work in this preview.</small></div>';
    if (designer.part === 'lch') {
      return '<div class="td-title td-bar"><span class="td-name">Core Palette</span><label class="td-switch" data-tip="Enable or disable the generated color palette for this mode"><input type="checkbox" data-palette-on> Enabled</label></div><div class="td-box"><div class="td-pal"><div class="td-aa">Aa</div>' + slider('h', 'Hue', 360) + '<span></span>' + slider('c', 'Chroma', 150) + slider('l', 'Lightness', 100) + '</div>' +
        '<div class="td-accents-head"><span data-accents-reset data-tip="Double-click to reset all three to automatic">Accent Colors</span><output data-accents></output></div><label class="td-switch td-in-app" data-tip="Color parts of Open WebUI itself with the accents: links, switches, the Send button and what is selected"><input type="checkbox" data-accents-in-app> Use accents in Open WebUI</label><div class="td-accents">' + ACCENTS.map(function (a) {
          return '<div class="td-accent"><code>' + a[1] + '</code><button type="button" class="td-auto" data-accent-reset="' + a[0] + '" data-tip="Back to automatic" aria-label="Set ' + a[1] + ' back to automatic">⟲</button><label class="td-swatch"><span></span><input type="color" data-accent="' + a[0] + '" aria-label="' + a[1] + ' color"></label><small></small></div>';
        }).join('') + '</div>' +
        '<div class="td-row"><button type="button" class="td-btn" data-random>✦ Randomize</button></div></div>' +
        '<div style="height:22px"></div>' + title('OKLCH Tonal Ramp') + '<div class="td-steps">' + STEPS.map(function (s, i) { return '<i style="background:var(--color-base-' + s + ');color:var(--color-base-' + (i < 6 ? '950' : '50') + ')">' + s + '</i>'; }).join('') + '</div>';
    }
    if (!l) return '<div class="set-empty">Loading the gallery…</div>';
    if (designer.part === 'canvas') {
      return title('Canvas FX', l.fx.length) + '<div class="td-grid">' + card('none', 'fx', '<b>None</b>') + l.fx.map(function (x) {
        return card('fx', x.file, '<span class="td-tags">' + esc(x.off || x.tags || 'Animation') + '</span><b>' + esc(x.name) + '</b>', x.off);
      }).join('') + '</div>';
    }
    return title('Theme Gallery', l.themes.length) + '<div class="td-grid">' + l.themes.map(function (x) {
      return card('theme', x.file, '<span class="td-ramp">' + x[mode].map(function (c) { return '<i style="background:' + esc(c) + '"></i>'; }).join('') + '</span><b>' + esc(x.name) + ' <small>v' + esc(x.version) + '</small></b>');
    }).join('') + '</div>';
  }
  function themesPage(scope) {
    var mode = isLightNow() ? 'light' : 'dark';
    return '<div class="td"><div class="td-head">' + (scope === 'p' ? '<span class="td-badge" data-tip="Only you see this theme">My theme</span>' : '') +
      '<div class="td-modes" role="radiogroup" aria-label="Theme mode">' + [['dark', '🌑 Dark'], ['light', '☀️ Light']].map(function (m) { return '<button type="button" role="radio" data-mode="' + m[0] + '" aria-checked="' + (m[0] === mode) + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="td-tabs" role="tablist" aria-label="Designer sections">' + PARTS.map(function (p) { return '<button type="button" role="tab" data-part="' + p[0] + '" aria-selected="' + (p[0] === designer.part) + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="td-body" role="tabpanel" aria-label="' + PARTS.filter(function (p) { return p[0] === designer.part; })[0][1] + '">' + partHtml() + '</div></div>';
  }
  // Marks what is in use, without drawing anything again
  function showNow(host) {
    var now = designer.now || {};
    host.querySelectorAll('.td-card').forEach(function (b) {
      var k = b.dataset.pick;
      // None has the part it empties in place of a file
      b.setAttribute('aria-pressed', k === 'none' ? !(now.on || now)[b.dataset.file] : !!now[k] && now[k] === b.dataset.file);
    });
    ['h', 'c', 'l'].forEach(function (k) {
      var input = host.querySelector('[data-slide="' + k + '"]'), v = Number(now[k]);
      if (!input || !isFinite(v)) return;
      if (Number(input.value) !== v) input.value = v;
      if (k === 'h') host.style.setProperty('--td-hue', v);
      host.querySelector('[data-out="' + k + '"]').textContent = k === 'h' ? Math.round(v) + '°' : k === 'c' ? (v / 1000).toFixed(3) : Math.round(v) + '%';
    });
    var isOn = host.querySelector('[data-palette-on]');
    if (isOn && now.auto) {
      isOn.checked = now.paletteEnabled;
      host.querySelector('[data-accents-in-app]').checked = now.accentsInApp;
      ACCENTS.forEach(function (a, i) {
        var input = host.querySelector('[data-accent="' + a[0] + '"]'), color = now[a[0]] || now.auto[i], row = input.closest('.td-accent');
        if (input.value !== color) input.value = color;
        row.classList.toggle('on', !!now[a[0]]);
        input.previousElementSibling.textContent = now[a[0]] ? '' : 'Auto';
        row.querySelector('small').textContent = now.accentUses[i].join(' · ') || 'Not used by this theme';
      });
      var set = ACCENTS.filter(function (a) { return now[a[0]]; }).length;
      host.querySelector('[data-accents]').textContent = set ? set + ' set' : 'Auto';
    }
    if (ownTab()) ownTab().show(now);
  }

  function navHtml(sel, q) {
    function item(id, label) {
      var on = sel === id, dot = id.slice(2) === 'Themes' && id[0] === designer.of;
      return '<button type="button" class="set-item' + (on ? ' active' : '') + '"' + (on ? ' aria-current="page"' : '') + ' data-tab="' + id + '">' + (D['set:' + id] || '') + '<span>' + (label || id.slice(2)) + '</span>' + (dot ? '<i class="set-dot" data-tip="In use"></i>' : '') + '</button>';
    }
    function has(id) { return (id !== 'p:Personalization' || window.__tdpPages.has('Memories')) && (id !== 'p:Usage' || window.__tdpPages.shown('Settings/Usage')) && (id !== 'a:Teams' || window.__tdpPages.has('Teams')) && (!q || id.replace(/^[pa]:/, '').toLowerCase().indexOf(q) !== -1 || window.__tdpDialogs.finds(id, q)); }
    var out = '';
    NAV.forEach(function (group) {
      var legacy = LEGACY.filter(has), open = !!q || LEGACY.indexOf(sel) !== -1;
      var items = group[1].map(function (id) {
        if (id !== 'Legacy') return has(id) ? item(id) : '';
        if (!legacy.length) return '';
        return '<button type="button" class="set-item legacy" data-legacy aria-expanded="' + open + '">' + I.chevronRight + '<span>Legacy</span></button><div class="set-legacy"' + (open ? '' : ' hidden') + '>' + legacy.map(function (l) { return item(l); }).join('') + '</div>';
      }).join('');
      if (items) out += '<div class="set-group' + (group[0] === 'System' && !q ? ' admin' : '') + '">' + group[0] + '</div>' + items;
    });
    return out || '<div class="set-group">No matches</div>';
  }
  // The open page: its tab, and how to draw it again
  var shown = null;
  function settings(tab, was) {
    var sel = tab || 'p:Preferences';
    var m = modal('set-panel', '<nav id="settings-tabs-container" class="set-nav"><button type="button" class="set-back">' + D['set:back'] + '<span>Back</span></button>' +
      '<label class="set-search">' + D['set:search'] + '<input placeholder="Search" aria-label="Search" autocomplete="off"></label><div class="set-list"><div class="set-items"></div>' + window.__tdpDialogs.fades + '</div>' +
      '<div class="set-about"></div></nav><div class="set-main"></div>');
    m.classList.add('page');
    m.setAttribute('aria-label', 'Settings');
    var items = m.querySelector('.set-items'), about = m.querySelector('.set-about'), main = m.querySelector('.set-main'), q = m.querySelector('.set-search input');
    function scroller() { return main.querySelector('.td-body') || main.querySelector('.set-scroll'); }
    function save() { if (window.__tdpState) window.__tdpState.save(); }
    function nav() {
      var top = items.scrollTop, left = items.scrollLeft;
      items.innerHTML = navHtml(sel, q.value.trim().toLowerCase());
      about.innerHTML = '<button type="button" class="set-item' + (sel === 'p:About' ? ' active' : '') + '" data-tab="p:About">' + D['set:p:About'] + '<span>About</span></button>';
      items.scrollTop = top;
      items.scrollLeft = left;
      fades();
    }
    function draw() {
      var isTheme = sel.slice(2) === 'Themes';
      nav();
      main.innerHTML = isTheme ? themesPage(sel[0]) :
        '<nav class="set-crumbs" aria-label="Breadcrumb"><span>Settings</span>' + I.chevronRight + '<b>' + sel.slice(2) + '</b></nav><div class="set-scroll' + (WIDE.indexOf(sel) !== -1 ? ' wide' : '') + '">' + PAGES[sel]() + '</div>' + window.__tdpDialogs.foot(sel);
      if (!isTheme && PAGES[sel].drawn) PAGES[sel].drawn();
      var at = null;
      scroller().addEventListener('scroll', function () { clearTimeout(at); at = setTimeout(save, 150); }, { passive: true });
      if (isTheme && ownTab()) ownTab().draw(main.querySelector('.td-body'), { lists: designer.lists, scope: sel[0], use: use, pick: pick, mark: function () { showNow(main); } });
      if (isTheme) showNow(main);
      save();
    }
    function go(id) { sel = id; draw(); }
    // The list fades out where there is more of it
    function fades() {
      m.querySelector('.sidebar-bg-gradient-to-b').classList.toggle('md:block', items.scrollTop > 0);
      m.querySelector('.sidebar-bg-gradient-to-t').classList.toggle('md:block', Math.ceil(items.scrollTop + items.clientHeight) < items.scrollHeight);
    }
    items.addEventListener('scroll', fades, { passive: true });
    new ResizeObserver(fades).observe(items);
    m.querySelector('.set-nav').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (b) { go(b.dataset.tab); return; }
      var l = e.target.closest('[data-legacy]');
      if (l) { var box = items.querySelector('.set-legacy'); box.hidden = !box.hidden; l.setAttribute('aria-expanded', !box.hidden); }
    });
    // The theme that is changed here, one's own or the instance's, is the one in use
    function use() { if (designer.of !== sel[0]) { designer.of = sel[0]; nav(); } }
    // isLive: the page answers without building this frame anew
    function pick(change, isLive) {
      use();
      if (window.__tdpState && !isLive) window.__tdpState.send();
      try { parent.postMessage({ __tdpPreview: true, kind: 'designer', pick: change }, '*'); } catch (e) {}
    }
    main.addEventListener('click', function (e) {
      var b = e.target.closest('.td button');
      if (!b || b.disabled) return;
      if (b.dataset.part) {
        designer.part = b.dataset.part;
        draw();
        main.querySelector('[data-part="' + designer.part + '"]').focus({ preventScroll: true });
      } else if (b.dataset.mode) {
        if (b.getAttribute('aria-checked') !== 'true') pick({ mode: b.dataset.mode });
      } else if (b.dataset.accentReset) {
        var auto = {};
        auto[b.dataset.accentReset] = '';
        pick(auto);
      } else if (b.dataset.random !== undefined) {
        pick({ h: Math.floor(Math.random() * 360), c: 10 + Math.floor(Math.random() * 55) });
      } else if (b.dataset.pick && b.getAttribute('aria-pressed') !== 'true') {
        var change = {};
        change[b.dataset.pick] = b.dataset.file || true;
        pick(change);
      }
    });
    main.addEventListener('input', function (e) {
      var set = e.target.dataset, change = {};
      if (set.slide) change[set.slide] = Number(e.target.value);
      else if (set.accent) change[set.accent] = e.target.value;
      else if (set.paletteOn !== undefined) change.paletteEnabled = e.target.checked;
      else if (set.accentsInApp !== undefined) change.accentsInApp = e.target.checked;
      else return;
      pick(change);
    });
    main.addEventListener('dblclick', function (e) {
      if (e.target.closest('[data-accents-reset]')) pick({ accent: '', accent2: '', accent3: '' });
    });
    main.addEventListener('tdp:pick', function (e) { pick(e.detail); });
    q.addEventListener('input', nav);
    window.addEventListener('tdp:features', function () { if (m.isConnected) nav(); });
    m.querySelector('.set-back').addEventListener('click', closeModal);
    // Where its lists have yet to go back to. Until then that is where they are,
    // or the next rebuild would open them at the top.
    var ahead = was ? { top: was.top || 0, nav: was.nav || 0, left: was.left || 0 } : null;
    shown = {
      panel: m,
      state: function () { return Object.assign({ tab: sel }, ahead || { top: scroller().scrollTop, nav: items.scrollTop, left: items.scrollLeft }); },
      now: function () { if (sel.slice(2) === 'Themes') showNow(main); },
      escape: function () { var tab = sel.slice(2) === 'Themes' && ownTab(); return !!tab && !!tab.escape && tab.escape(); },
      draw: draw
    };
    draw();
    if (was) {
      // A frame that was just added can run this before it has a size to scroll in
      (function back() {
        if (!window.innerHeight) { requestAnimationFrame(back); return; }
        items.scrollTop = ahead.nav;
        items.scrollLeft = ahead.left;
        scroller().scrollTop = ahead.top;
        ahead = null;
      })();
      var on = main.querySelector('.td-card[aria-pressed="true"]');
      if (on && document.hasFocus()) on.focus({ preventScroll: true });
    } else {
      // On a phone the tab that opens can be further along the row
      var open = items.querySelector('.active');
      if (open) items.scrollLeft = open.offsetLeft - items.offsetLeft - 60;
    }
  }
  function isOpen() { return !!shown && shown.panel.isConnected; }
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== parent || !d || d.__tdpPreview !== true || d.kind !== 'designer') return;
    if (d.now) designer.now = d.now;
    if (d.failed) window.__tdpPages.toast(d.failed, 'error');
    var waited = !designer.lists;
    if (d.lists) designer.lists = d.lists;
    if (d.open) settings('p:Themes');
    else if (isOpen() && waited && d.lists) shown.draw();
    else if (isOpen()) shown.now();
  });
  // A rebuild for another mode, theme or animation opens Settings where it was
  function reopenSettings() {
    if (!window.__tdpState) return;
    var was = window.__tdpState.saved.settings || {};
    if (was.part) designer.part = was.part;
    if (was.of) designer.of = was.of;
    window.__tdpState.add('settings', function () { return Object.assign({ part: designer.part, of: designer.of }, isOpen() ? shown.state() : {}); });
    if (was.tab) settings(was.tab, was);
  }
  // common/ConfirmDialog.svelte: a w-[32rem] rounded-3xl box, Cancel and Confirm
  function confirmBox(title, text, onYes, label) {
    var m = modal('confirm-panel bg-base-0 dark:bg-base-900', '<div class="cf-title">' + esc(title) + '</div><div class="cf-text">' + esc(text) + '</div>' +
      '<div class="cf-bar"><button type="button" class="cf-btn" data-do="no">Cancel</button><button type="button" class="cf-btn yes" data-do="yes">' + esc(label || 'Confirm') + '</button></div>');
    m.classList.add('bare');
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-do]');
      if (!b) return;
      closeModal();
      if (b.dataset.do === 'yes') onYes();
    });
    m.querySelector('.cf-btn.yes').focus();
  }
  window.__tdpDialogs = {
    // Whether the page around this holds a design of the visitor's own, which a theme would replace
    atStake: function () { return !!designer.now.changed; }, settings: settings, toast: toast, confirm: confirmBox, modal: modal, closeModal: closeModal, tags: TAGS,
    // mock/places.js and mock/search.js add the pages, the list's fades, search, share, escape
    // and foot. Then Settings is opened again if it was open
    pages: PAGES, parts: TABS, fades: '', reopen: reopenSettings };
})();

// What the page around this frame says: the text size, the palette and other parts of the theme
(function () {
  var root = document.documentElement;
  root.toggleAttribute('data-accents', getComputedStyle(root).getPropertyValue('--tdp-accents-in-app').trim() === '1');
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.__tdpPreview !== true) return;
    if (d.kind === 'textscale') {
      // Interface.svelte's UI Scale slider — setTextScale(scale) upstream
      var sc = Number(d.scale);
      if (!isFinite(sc) || sc < 1 || sc > 1.5) return;
      root.style.setProperty('--app-text-scale', String(sc));
    } else if (d.kind === 'vars' && d.vars && typeof d.vars === 'object') {
      // The home page's hue slider recolors the mock without rebuilding it
      Object.keys(d.vars).forEach(function (k) {
        var v = d.vars[k];
        if (/^--(color-gray-\\d+|app-base-\\d+|app-bg|app-fg|tdp-accent(-2|-3)?)$/.test(k) && typeof v === 'string' && !/[;{}<]/.test(v)) { if (!window.__tdpHold || !window.__tdpHold(k, v)) root.style.setProperty(k, v); }
        else if (/^--tdp-(hue|chroma)$/.test(k) && isFinite(Number(v))) root.style.setProperty(k, String(Number(v)));
        else if (k === '--tdp-accents-in-app') root.toggleAttribute('data-accents', v === '1');
      });
      window.dispatchEvent(new Event('tdp-palette'));
    } else if (d.kind === 'css' && /^theme-/.test(d.id) && typeof d.css === 'string') {
      // A part of the theme, such as the gradient, while somebody changes it
      var style = document.getElementById(d.id);
      if (style && style.tagName === 'STYLE') style.textContent = d.css;
    } else if (d.kind === 'theme' && e.source === parent) {
      // Another theme in the same mode. What was pushed onto <html> is of the one before,
      // unless a person's own colors are on, which stay
      var own = window.__tdpForget && window.__tdpForget();
      Array.from(root.style).forEach(function (k) {
        if (/^--(color-gray-\\d+|app-base-\\d+|tdp-.*)$/.test(k) || (!own && /^--app-(bg|fg)$/.test(k))) root.style.removeProperty(k);
      });
      Object.keys(d.css).forEach(function (id) {
        var style = document.getElementById(id);
        if (style.textContent !== d.css[id]) style.textContent = d.css[id];
      });
      root.toggleAttribute('data-accents', getComputedStyle(root).getPropertyValue('--tdp-accents-in-app').trim() === '1');
      document.body.dataset.effects = d.effects;
      window.__tdpAnimation(d.canvasScript);
      window.dispatchEvent(new Event('tdp-effects'));
      window.dispatchEvent(new Event('tdp-palette'));
    }
  });
})();
</script>
<script>
${PAGES.script()}
</script>
<script>
try { parent.postMessage({ __tdpPreview: true, kind: 'ready' }, '*'); } catch (e) {}
// The frame before this one goes away once this one is drawn
requestAnimationFrame(function () { requestAnimationFrame(function () { try { parent.postMessage({ __tdpPreview: true, kind: 'drawn' }, '*'); } catch (e) {} }); });
</script>
</body>
</html>`;
  }

  function mountMockFrame(stage, srcdoc) {
    const frame = document.createElement('iframe');
    frame.className = 'preview-frame';
    // An artifact in the mock's library can hand out files. No theme's script runs in this document
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    frame.setAttribute('title', 'Theme preview');
    frame.setAttribute('allowtransparency', 'true');
    frame.srcdoc = srcdoc;
    stage.appendChild(frame);
    return frame;
  }

  // The code of Theme Designer Pro and its Launcher, for the editor in the mock. It comes from GitHub, so
  // it is the latest there. This page keeps it, as the frame is built anew all the time
  const SOURCES = [...PAGES.contents.functions, ...(PAGES.contents.workspace.tools || []), ...PAGES.contents.machines.flatMap((it) => it.files), { source: 'event-function/CHANGELOG.md' }, { source: 'launcher/README.md' }].map((it) => it.source).filter(Boolean);
  const code = {};
  // One of the mock's machines is this repository: GitHub says which files it has now, and those can be asked for too
  let listed = null;
  const inRepo = new Set();
  const listRepo = () => listed = listed || fetch('https://api.github.com/repos/silentoplayz/theme-designer-pro-presets/git/trees/main?recursive=1').then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(({ tree }) => tree.filter((it) => it.type === 'blob').map((it) => { inRepo.add(it.path); return [it.path, it.size]; }));
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || d.__tdpPreview !== true) return;
    if (d.kind === 'repo') {
      const answer = (data) => { try { e.source.postMessage(Object.assign({ __tdpPreview: true, kind: 'repo' }, data), '*'); } catch (err) {} };
      listRepo().then((files) => answer({ files }), () => { listed = null; answer({ failed: true }); });
      return;
    }
    if (d.kind === 'bytes' && inRepo.has(d.source)) {
      const answer = (data) => { try { e.source.postMessage(Object.assign({ __tdpPreview: true, kind: 'bytes', source: d.source }, data), '*'); } catch (err) {} };
      fetch(window.TDPUI.RAW + d.source.split('/').map(encodeURIComponent).join('/')).then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.arrayBuffer(); }).then((bytes) => answer({ bytes }), () => answer({ failed: true }));
      return;
    }
    if (d.kind !== 'code' || !(SOURCES.includes(d.source) || inRepo.has(d.source))) return;
    code[d.source] = code[d.source] || fetch(window.TDPUI.RAW + d.source, { cache: 'no-cache' }).then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.text(); });
    const answer = (data) => { try { e.source.postMessage(Object.assign({ __tdpPreview: true, kind: 'code', source: d.source }, data), '*'); } catch (err) {} };
    code[d.source].then((text) => answer({ text }), () => { delete code[d.source]; answer({ failed: true }); });
  });

  // ---- Shared with the home page and the gallery cards ----

  window.TDPEngine = {
    themeVars,
    setBase,
    pickedLook,
    lookCode,
    readLook,
    lookNow,
    accentRules: { BLUES, ACCENTED },
    accentUses,
    followsTheme,
    gradientLayers,
    applyGradientToEl,
    buildMockSrcdoc,
    themeParts,
    mountMockFrame,
    supportsFx,
    mountEngineFrame,
    cardScene,
    CARD_SIZE,
  };

  // The home page has no full-screen preview
  if (!document.getElementById('preview-overlay')) return;

  // ---- Overlay shell ----

  const overlay = document.getElementById('preview-overlay');
  const stage = document.getElementById('preview-stage');
  const titleEl = document.getElementById('preview-title');
  const controlsEl = document.getElementById('preview-controls');
  const statusEl = document.getElementById('preview-status');
  const closeBtn = document.getElementById('preview-close-btn');
  const box = overlay.querySelector('.preview-box');
  const foldBtn = document.getElementById('preview-fold-btn');
  const moveBtn = document.getElementById('preview-move-btn'); // missing when the browser still has the page from before

  // A preview is built out of sight and shown once its mock is drawn, all of it at once. Until then
  // the one before it stays, or the gallery's page.
  // { el, controls, title, frame, destroy() }: el holds the gradient or the animation, and the mock
  let scene = null; // the newest
  let shownScene = null;
  let currentMockChat = 'default'; // survives mode-pill rebuilds within one preview
  let currentSidebarCollapsed = false; // ditto, so switching modes keeps the rail state
  let currentMockState = null; // ditto, for what was changed inside the mock
  let currentTextScale = 1; // UI Scale slider value, reapplied to rebuilt frames
  let showTextScale = () => {};
  let turn = 0; // an answer that comes after the next preview was opened, or none, is dropped

  // The Themes tab in the mock's Settings. A theme, animation or gradient
  // picked there is previewed in place of this one, in the same mock.
  let designer = null; // { now(), tune(palette), surface(change), gradient(settings), setMode(key), mode() } of what is shown
  let catalog = null;
  function catalogThen(use) {
    if (catalog) use(catalog);
    else window.TDPUI.loadCatalog().then((c) => { catalog = c; use(c); }).catch(() => {});
  }
  // For a frame that opens on Settings again, so that nothing is loaded in front of the viewer
  function designerData(now) {
    const open = currentMockState && currentMockState.settings && currentMockState.settings.tab;
    return { now, lists: open ? window.TDPUI.designerLists(catalog) : null };
  }
  function tellDesigner(win, data) {
    try { win.postMessage(Object.assign({ __tdpPreview: true, kind: 'designer', now: designer.now() }, data), '*'); } catch (e) {}
  }
  function onDesigner(win, data) {
    // What a mock says that is about to go comes too late
    if (!designer || !scene || !scene.frame || win !== scene.frame.contentWindow) return;
    catalogThen((all) => {
      if (!designer) return;
      const what = window.TDPUI.designerPick(data.pick, all);
      if (!what) return;
      if (what.mode) designer.setMode(what.mode);
      else if (what.palette) {
        const vars = designer.tune(what.palette);
        try { win.postMessage({ __tdpPreview: true, kind: 'vars', vars }, '*'); } catch (e) {}
        tellDesigner(win);
      }
      else if (what.surfaces) {
        const css = designer.surface(what.surfaces);
        try { win.postMessage({ __tdpPreview: true, kind: 'css', id: 'theme-surfaces', css }, '*'); } catch (e) {}
        tellDesigner(win);
      }
      else if (what.gradientSettings) {
        designer.gradient(what.gradientSettings);
        tellDesigner(win);
      }
      else if (what.theme) { moveTo(what.theme, 'themes'); previewTheme(what.theme, true); }
      else if (what.fx) { moveTo(what.fx, 'canvasFx'); previewCanvasFx(what.fx, true); }
      else if (what.gradient) { moveTo(what.gradient, 'gradients'); previewGradient(what.gradient, true); }
      else previewNothing();
    });
  }

  function setStatus(msg) {
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('visible', !!msg);
  }

  // ---- Back and forward ----

  // What the gallery showed when the preview was opened, as it was searched, filtered and sorted
  let series = null; // { items, category, at }
  const steps = document.getElementById('preview-steps'); // missing when the browser still has the page from before
  function showPlace() {
    if (!steps) return;
    steps.hidden = !series;
    if (!series) return;
    const { items, at } = series;
    document.getElementById('preview-place').textContent = `${at + 1} of ${items.length}`;
    steps.querySelectorAll('[data-step]').forEach((b) => {
      const by = Number(b.dataset.step), label = `${by < 0 ? 'Previous' : 'Next'}: ${window.TDPUI.displayName(neighbor(by))}`;
      b.setAttribute('aria-label', label);
      b.title = label;
    });
  }
  // The last is followed by the first
  function neighbor(by) {
    const { items, at } = series;
    return items[(at + by + items.length) % items.length];
  }
  // One picked in the mock's Themes tab may be in the list as well
  function moveTo(item, category) {
    const at = series && series.category === category ? series.items.findIndex((x) => x.file === item.file) : -1;
    if (at < 0) return;
    series.at = at;
  }
  // The mock stays on the page it is on
  function step(by) {
    if (!series) return;
    const item = neighbor(by);
    moveTo(item, series.category);
    open(item, series.category, STEP);
  }
  if (steps) steps.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (b) step(Number(b.dataset.step));
  });

  // ---- Shown all at once ----

  const SLOW = 2500; // from then on it says that it is loading
  let slowTimer = null;

  function newScene(title) {
    if (scene && scene !== shownScene) scrap(scene);
    const el = document.createElement('div'), controls = document.createElement('div');
    el.className = 'preview-scene coming';
    controls.className = 'preview-controls-box';
    stage.appendChild(el);
    scene = { el, controls, title, frame: null, destroy: null };
  }
  function scrap(old) {
    if (old.destroy) old.destroy();
    old.el.remove();
  }
  function setTitle(of, title) {
    of.title = title;
    if (of === shownScene) titleEl.textContent = title;
  }
  function reveal(of) {
    if (of !== scene || of === shownScene) return;
    const old = shownScene;
    shownScene = of;
    of.el.classList.remove('coming');
    controlsEl.replaceChildren(of.controls);
    titleEl.textContent = of.title;
    showPlace();
    // The buttons that go through the list keep the focus, so nothing else would say where they went
    const said = document.getElementById('preview-said');
    if (said) said.textContent = old ? [of.title, series && `${series.at + 1} of ${series.items.length}`].filter(Boolean).join(', ') : '';
    if (old) scrap(old);
    endWait();
  }
  function endWait() {
    clearTimeout(slowTimer);
    overlay.classList.remove('waiting', 'slow');
  }
  function whenDrawn(frame, use) {
    const done = () => {
      clearTimeout(timer);
      window.removeEventListener('message', onDrawn);
      use();
    };
    const onDrawn = (e) => {
      if (e.source === frame.contentWindow && e.data && e.data.__tdpPreview === true && e.data.kind === 'drawn') done();
    };
    const timer = setTimeout(done, 4000);
    window.addEventListener('message', onDrawn);
  }

  // The mock in another mode takes the place of the one before once it is drawn, together with
  // what `behind` changes under it
  function putMock(opts, behind = () => {}) {
    const of = scene, fresh = mountMock(opts), isFirst = !of.frame;
    of.frame = fresh;
    if (isFirst) behind();
    else fresh.classList.add('coming');
    whenDrawn(fresh, () => {
      if (of.frame !== fresh) return;
      if (!isFirst) behind();
      fresh.classList.remove('coming');
      of.el.querySelectorAll('.preview-frame').forEach((f) => { if (f !== fresh) f.remove(); });
      reveal(of);
    });
    return fresh;
  }

  function closePreview() {
    turn++;
    series = null;
    [scene, shownScene].forEach((of) => { if (of) scrap(of); });
    scene = shownScene = null;
    designer = null;
    controlsEl.innerHTML = '';
    setStatus('');
    endWait();
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    around(false);
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }

  // The page behind it is out of reach while it is open, and what opened it gets the focus back
  let opener = null;
  function around(isOff) {
    for (const el of document.body.children) if (el !== overlay && el.id !== 'toast' && !/^(SCRIPT|DIALOG)$/.test(el.tagName)) el.inert = isOff;
  }

  // `kept`: picked in the mock's own Themes tab, or STEP for back and forward, so the mock
  // stays as it is
  const STEP = 'step';
  function openOverlay(title, kept) {
    newScene(title);
    if (!kept) {
      currentMockChat = 'default';
      currentSidebarCollapsed = false;
      currentMockState = null;
      currentTextScale = 1;
      fold(false);
    }
    setStatus('');
    if (!shownScene) {
      titleEl.textContent = title;
      overlay.classList.add('waiting');
      clearTimeout(slowTimer);
      slowTimer = setTimeout(() => overlay.classList.add('slow'), SLOW);
    }
    if (!overlay.classList.contains('open')) opener = document.activeElement;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (!kept) closeBtn.focus();
    around(true);
  }

  // Opens the overlay and loads what it shows. One picked in the mock's Themes
  // tab stays out of sight until it is there. Null when it is no longer wanted.
  async function loadFor(item, asJSON, what, kept) {
    const mine = ++turn;
    if (!kept) {
      openOverlay(item.name || what.name);
      setStatus(what.loading);
    }
    let loaded;
    try {
      loaded = structuredClone(await window.TDPUI.fetchPreset(item, asJSON));
    } catch (err) {
      if (mine !== turn) return null;
      if (!kept) throw err;
      if (kept !== STEP) Array.from(stage.querySelectorAll('iframe')).forEach((f) => tellDesigner(f.contentWindow, { failed: window.TDPUI.LOAD_FAILED }));
      else setStatus(`${window.TDPUI.displayName(item)}: ${window.TDPUI.LOAD_FAILED}`);
      return null;
    }
    if (mine !== turn) return null;
    if (kept) openOverlay(item.name || what.name, true);
    setStatus('');
    return loaded;
  }

  function sendTextScale(win) {
    const msg = { __tdpPreview: true, kind: 'textscale', scale: currentTextScale };
    const targets = win ? [win] : Array.from(stage.querySelectorAll('iframe')).map((f) => f.contentWindow);
    targets.forEach((w) => { try { if (w) w.postMessage(msg, '*'); } catch (e) {} });
  }

  // The box lies over the mock, so it folds up to its two buttons
  function fold(on) {
    box.classList.toggle('folded', on);
    foldBtn.setAttribute('aria-expanded', String(!on));
    foldBtn.setAttribute('aria-label', on ? 'Show the preview\'s settings' : 'Hide the preview\'s settings');
  }
  foldBtn.addEventListener('click', () => fold(!box.classList.contains('folded')));

  // It can be dragged out of the way, and stays there until the page is left. A double click
  // brings it back to its corner
  const moved = { x: 0, y: 0 }; // in pixels of the window
  function putBox() {
    box.style.translate = '';
    if (!moved.x && !moved.y) return;
    // Where it would go, kept inside the window. The box has a zoom of its own on large screens
    const at = box.getBoundingClientRect(), zoom = at.width / box.offsetWidth || 1, edge = 8;
    const within = (by, from, to, size) => Math.max(edge - from, Math.min(size - edge - to, by));
    const x = within(moved.x, at.left, at.right, innerWidth), y = within(moved.y, at.top, at.bottom, innerHeight);
    box.style.translate = `${x / zoom}px ${y / zoom}px`;
    return { x, y };
  }
  box.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button, input, .preview-pills')) return;
    e.preventDefault();
    const from = { x: e.clientX, y: e.clientY }, start = putBox() || { x: 0, y: 0 };
    box.setPointerCapture(e.pointerId);
    box.classList.add('dragging');
    overlay.classList.add('box-moves');
    const move = (ev) => {
      moved.x = start.x + ev.clientX - from.x;
      moved.y = start.y + ev.clientY - from.y;
      putBox();
    };
    const end = () => {
      box.classList.remove('dragging');
      overlay.classList.remove('box-moves');
      box.removeEventListener('pointermove', move);
      ['pointerup', 'pointercancel'].forEach((type) => box.removeEventListener(type, end));
      Object.assign(moved, putBox());
    };
    box.addEventListener('pointermove', move);
    ['pointerup', 'pointercancel'].forEach((type) => box.addEventListener(type, end));
  });
  box.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, input, .preview-pills')) return;
    Object.assign(moved, { x: 0, y: 0 });
    putBox();
  });
  // The same without dragging: from corner to corner
  let corner = 0;
  if (moveBtn) moveBtn.addEventListener('click', () => {
    corner = moved.x || moved.y ? (corner + 1) % 4 : 1;
    const far = 1e5; // putBox() keeps it inside the window
    Object.assign(moved, [{ x: 0, y: 0 }, { x: 0, y: -far }, { x: -far, y: -far }, { x: -far, y: 0 }][corner]);
    putBox();
  });
  // Its size changes when it folds up, and with what the next preset has in it
  new ResizeObserver(() => { if (!box.classList.contains('dragging')) putBox(); }).observe(box);
  window.addEventListener('resize', putBox);

  function mountMock(opts) {
    return mountMockFrame(scene.el, buildMockSrcdoc(Object.assign({
      designer: designerData(designer.now()),
      initialChat: currentMockChat,
      initialCollapsed: currentSidebarCollapsed,
      initialState: currentMockState,
    }, opts)));
  }

  closeBtn.addEventListener('click', closePreview);
  window.addEventListener('message', (e) => {
    if (!e.data || e.data.__tdpPreview !== true || !overlay.classList.contains('open')) return;
    if (e.data.kind === 'escape') closePreview();
    if (e.data.kind === 'step') step(e.data.by === -1 ? -1 : 1);
    if (e.data.kind === 'chatchange' && typeof e.data.chat === 'string') currentMockChat = e.data.chat;
    if (e.data.kind === 'textscale' && e.data.scale >= 1 && e.data.scale <= 1.5) { currentTextScale = Number(e.data.scale); showTextScale(); }
    if (e.data.kind === 'sidebarchange') currentSidebarCollapsed = !!e.data.collapsed;
    if (e.data.kind === 'mockstate' && e.data.state) currentMockState = e.data.state;
    if (e.data.kind === 'designer') onDesigner(e.source, e.data);
    if (e.data.kind === 'status' && typeof e.data.text === 'string') setStatus(e.data.text);
    // a frame just mounted (including after a mode-pill rebuild) — answer it
    if (e.data.kind === 'ready') {
      if (currentTextScale !== 1) requestAnimationFrame(() => sendTextScale(e.source));
      catalogThen((all) => { if (designer) tellDesigner(e.source, { lists: window.TDPUI.designerLists(all) }); });
    }
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        e.stopImmediatePropagation();
        closePreview();
      }
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by || !series || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest('input')) return;
      e.preventDefault();
      step(by);
    },
    true
  );

  // Every preview type renders on the same mock chat, so the caveat applies to
  // all three, not just themes. Appended last so it trails any pills or
  // interaction hints the caller already added.
  function addMockNote() {
    // Open WebUI's UI Scale slider (Interface.svelte: range 1-1.5, step
    // 0.01, shown as "Nx") riding along in the preview's box. Every mock
    // preview gets it, so it mounts with the shared note.
    const wrap = document.createElement('label');
    wrap.className = 'preview-scale';
    wrap.innerHTML = '<span>UI Scale</span>';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '1';
    slider.max = '1.5';
    slider.step = '0.01';
    slider.value = String(currentTextScale);
    const out = document.createElement('output');
    const fmt = (v) => (Number(v) === 1 ? '1x' : Number(v).toFixed(2).replace(/0$/, '') + 'x');
    out.textContent = fmt(slider.value);
    slider.addEventListener('input', () => {
      currentTextScale = Number(slider.value);
      out.textContent = fmt(slider.value);
      sendTextScale();
    });
    // Changed in the mock's own Settings
    showTextScale = () => {
      slider.value = String(currentTextScale);
      out.textContent = fmt(currentTextScale);
    };
    wrap.appendChild(slider);
    wrap.appendChild(out);
    scene.controls.appendChild(wrap);

    const note = document.createElement('span');
    note.className = 'preview-hint';
    note.textContent = 'A mock of Open WebUI, so small details can differ';
    scene.controls.appendChild(note);
    return note;
  }

  function pillGroup(labels, activeLabel, onPick) {
    const wrap = document.createElement('div');
    wrap.className = 'preview-pills';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Mode to preview');
    labels.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(label === activeLabel));
      b.className = 'preview-pill' + (label === activeLabel ? ' active' : '');
      b.textContent = label.charAt(0).toUpperCase() + label.slice(1);
      b.addEventListener('click', () => {
        wrap.querySelectorAll('.preview-pill').forEach((p) => {
          p.classList.toggle('active', p === b);
          p.setAttribute('aria-pressed', String(p === b));
        });
        onPick(label);
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function pickPill(wrap, label) {
    const pill = Array.from(wrap.children).find((b) => b.textContent.toLowerCase() === label);
    if (pill && !pill.classList.contains('active')) pill.click();
  }
  const modeNow = (kept) => (kept && designer ? designer.mode() : 'dark');

  // Shared: mount the mock UI over an effect layer, with mode pills and what else goes in the box
  const plain = { h: 250, c: 0, l: 20 }; // the designer's start, which is Open WebUI's own grey
  let effectPalette = null; // null until something is picked or changed in the mock's Themes tab
  // inUse(gradient) says what is picked. `behind` is there when the effect is a gradient:
  // { settings, paint(settings, light) }
  function mockOverEffect(defaultMode, inUse, kept, controls = [], behind = null) {
    const before = kept && designer ? designer.now() : null;
    effectPalette = before && Object.assign({ h: before.h, c: before.c, l: before.l }, pickedLook(before));
    let surfaces = SURFACES.read(before && before.surfaces);
    // Without one, the builder keeps the last, turned off
    let gradient = behind ? behind.settings : GRADIENT.clean({ ...(before && before.gradientSettings), gradientEnabled: false });
    const mine = scene;
    let shown = defaultMode;
    const renderMode = (modeKey) => {
      shown = modeKey;
      // The mock body is transparent here, so the stage is the effect's
      // backdrop — it must match the app's body: white for light (scripts
      // that don't paint a background rely on it, and the light sidebar's
      // gray-50 wash only reads correctly over white).
      putMock({ modeKey, vars: themeVars(effectPalette, modeKey), surfaces: SURFACES.css(surfaces, modeKey), transparent: true }, () => {
        mine.el.style.background = modeKey === 'light' ? '#ffffff' : '';
        if (behind) behind.paint(gradient, modeKey === 'light');
      });
    };
    const pills = pillGroup(['dark', 'light'], defaultMode, renderMode);
    scene.controls.append(pills, ...controls);
    addMockNote();
    designer = {
      now: () => Object.assign({}, plain, effectPalette, lookNow(Object.assign({}, plain, effectPalette), shown), inUse(gradient), { gradientSettings: gradient, surfaces: SURFACES.now(surfaces) }),
      tune(palette) {
        effectPalette = Object.assign({}, plain, effectPalette, palette);
        return themeVars(effectPalette, shown);
      },
      surface(change) {
        surfaces = Object.assign({}, surfaces, change);
        return SURFACES.css(surfaces, shown);
      },
      gradient(settings) {
        gradient = { ...gradient, ...settings };
        if (behind) behind.paint(gradient, shown === 'light');
        else if (gradient.gradientEnabled) { // in place of the animation
          turn++;
          openOverlay(MADE, true);
          showGradient(gradient, modeNow(true), true);
        }
      },
      setMode: (key) => pickPill(pills, key),
      mode: () => shown,
    };
    renderMode(defaultMode);
  }

  // ---- Per-type preview flows ----

  // No background at all: what None in the mock's Themes tab shows
  function previewNothing() {
    turn++;
    const mode = modeNow(true);
    openOverlay('No background', true);
    mockOverEffect(mode, () => ({}), true);
  }

  async function previewGradient(item, kept) {
    try {
      const g = await loadFor(item, true, { name: 'Gradient', loading: 'Loading gradient…' }, kept);
      if (!g) return;
      // One picked in the mock stays in the mode it is in. One opened from its card, or the next one, starts in its own
      const mode = kept && kept !== STEP ? modeNow(kept) : item.mode || 'dark';
      const settings = GRADIENT.fromPreset(g);
      if (!gradientLayers(settings)) throw new Error('gradient has no renderable stops');
      showGradient(settings, mode, kept);
      setStatus('');
    } catch (err) {
      reveal(scene);
      setStatus('Could not load this gradient: ' + err.message);
    }
  }

  // A preset, or what somebody makes of one in the builder of the mock's Themes tab
  const MADE = 'Your gradient';
  function showGradient(settings, mode, kept) {
    const mine = scene, bgEl = document.createElement('div');
    bgEl.className = 'preview-gradient-bg';
    mine.el.appendChild(bgEl);
    const keepPace = GRADIENT.paced(bgEl);
    const itemOf = (gradient) => (catalog ? catalog.gradients : []).find((g) => g.file === GRADIENT.presetOf(gradient, catalog.gradients));
    mockOverEffect(mode, (gradient) => ({ gradient: gradient.gradientEnabled && (itemOf(gradient) || {}).file || '', on: { gradient: gradient.gradientEnabled } }), kept, [], {
      settings,
      paint(gradient, light) {
        applyGradientToEl(bgEl, gradient.gradientEnabled ? gradientLayers(gradient, light) : null);
        keepPace();
        if (catalog) setTitle(mine, (itemOf(gradient) || { name: MADE }).name);
      },
    });
  }

  async function previewCanvasFx(item, kept) {
    try {
      const src = await loadFor(item, false, { name: 'Canvas FX', loading: 'Loading script…' }, kept);
      if (src === null) return;
      const mode = modeNow(kept);
      const engine = startCanvasEngine(src, scene.el, setStatus);
      if (!engine) { reveal(scene); return; }
      scene.destroy = () => engine.destroy();
      const hint = document.createElement('span');
      hint.className = 'preview-hint';
      hint.textContent = 'Move, click, or touch to interact';
      const controls = [hint];

      if (/(case|===)\s*['"]context['"]/.test(src)) {
        const wrap = document.createElement('label');
        wrap.className = 'preview-context';
        wrap.innerHTML = '<span>Simulate context</span>';
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.value = '0';
        slider.addEventListener('input', () => {
          const pct = Number(slider.value) / 100;
          engine.sendContext({
            messages: Math.round(pct * 40),
            chars: Math.round(pct * 512000),
            estimatedTokens: Math.round(pct * 128000),
          });
        });
        wrap.appendChild(slider);
        controls.push(wrap);
      }

      mockOverEffect(mode, () => ({ fx: item.file }), kept, controls);
    } catch (err) {
      reveal(scene);
      setStatus('Could not load this script: ' + err.message);
    }
  }

  async function previewTheme(item, kept) {
    try {
      const theme = await loadFor(item, true, { name: 'Theme', loading: 'Loading theme…' }, kept);
      if (!theme) return;
      const present = ['dark', 'light'].filter((m) => theme[m] && typeof theme[m] === 'object');
      if (present.length === 0) throw new Error('no mode data found');

      const first = present.includes(modeNow(kept)) ? modeNow(kept) : present[0];
      let frame = null, shown = first, pills = null;
      designer = {
        now: () => ({ ...lookNow(theme[shown], shown), h: theme[shown].h, c: theme[shown].c, l: theme[shown].l, theme: item.file, on: { fx: !!theme[shown].canvasEnabled, gradient: !!theme[shown].gradientEnabled }, gradientSettings: GRADIENT.clean(theme[shown]), surfaces: SURFACES.now(theme[shown]) }),
        tune(palette) {
          setBase(theme[shown], palette);
          return themeVars(theme[shown], shown);
        },
        surface: (change) => SURFACES.css(Object.assign(theme[shown], change), shown),
        gradient(settings) {
          Object.assign(theme[shown], settings);
          const css = gradientCss(theme[shown].gradientEnabled ? gradientLayers(theme[shown], shown === 'light') : null);
          try { frame.contentWindow.postMessage({ __tdpPreview: true, kind: 'css', id: 'theme-gradient', css }, '*'); } catch (e) {}
        },
        setMode: (key) => { if (pills) pickPill(pills, key); },
        mode: () => shown,
      };

      const renderMode = (modeKey) => {
        shown = modeKey;
        setStatus('');

        const mode = theme[modeKey];
        const hasCanvas = mode.canvasEnabled && mode.canvasScript && mode.canvasScript.trim();
        const gLayers = mode.gradientEnabled ? gradientLayers(mode, modeKey === 'light') : null;

        frame = putMock({
          modeKey,
          vars: themeVars(mode, modeKey),
          customCSS: mode.customCssEnabled !== false ? mode.customCSS || '' : '',
          canvasScript: hasCanvas ? mode.canvasScript : null,
          gradient: gLayers,
          surfaces: SURFACES.css(mode, modeKey),
        });
      };

      if (present.length > 1) {
        pills = pillGroup(present, first, renderMode);
        scene.controls.appendChild(pills);
      }
      addMockNote();
      renderMode(first);
    } catch (err) {
      reveal(scene);
      setStatus('Could not load this theme: ' + err.message);
    }
  }

  // ---- Public entry ----

  function open(item, category, kept) {
    switch (category) {
      case 'gradients': return previewGradient(item, kept);
      case 'canvasFx': return previewCanvasFx(item, kept);
      case 'themes': return previewTheme(item, kept);
    }
  }

  // `items`: the list it is from, for the buttons that go back and forward
  window.openPreview = function (item, category, items = []) {
    const at = items.findIndex((x) => x.file === item.file);
    series = at >= 0 && items.length > 1 ? { items, category, at } : null;
    showPlace();
    return open(item, category);
  };
})();
