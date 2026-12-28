/* ========================================
   Theme Designer Pro website
   Live preview engine: gradients, Canvas FX
   and themes
   ======================================== */

(function () {
  'use strict';

  // The mock's logo resolves against this script, so it loads from any page
  const LOGO = new URL('owui-logo.png', (document.currentScript && document.currentScript.src) || location.href).href;

  // ---- OKLCH palette math (mirrors the designer's generator) ----

  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950];
  const LIGHTNESS_MAP = {
    50: 0.98, 100: 0.94, 200: 0.92, 300: 0.85, 400: 0.77, 500: 0.69,
    600: 0.51, 700: 0.42, 800: 0.32, 850: 0.27, 900: 0.2, 950: 0.16,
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

  // The designer's generated accent (generatedAccent), c in thousandths
  function accentColor(h, c, dark, shift) {
    const ac = c > 0 ? Math.min(0.18, Math.max(0.06, c / 250)) : 0;
    return `oklch(${dark ? 0.74 : 0.56} ${ac.toFixed(3)} ${((h + shift + 360) % 360).toFixed(1)})`;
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
    vars['--app-base-1000'] = manual['--app-base-1000'] || (dark ? `color-mix(in oklab, ${vars['--color-gray-900']}, black 60%)` : end(0));
    const pageColor = (name, computed) => { vars[name] = (!paletteOn && manual[name]) || computed; };
    pageColor('--app-bg', dark ? vars['--color-gray-900'] : vars['--app-base-0']);
    pageColor('--app-fg', dark ? vars['--app-base-0'] : vars['--app-base-1000']);
    return vars;
  }

  // ---- Gradient CSS (mirrors the designer's buildGradientCss) ----

  // Strength (saved as intensity / gradientIntensity) fades every color toward
  // the page's, a mesh's base color too; 100 leaves them as picked
  function gradientBackdrop(dark) {
    return dark ? 'var(--color-base-900, var(--color-gray-900, #171717))' : 'var(--color-base-0, #ffffff)';
  }

  function gradientStrengthColor(color, strength, behind) {
    const pct = Math.max(0, Math.min(100, Number(strength)));
    if (!(pct < 100)) return color;
    return `color-mix(in oklab, ${color} ${pct}%, ${behind})`;
  }

  // The designer's gradientDrift: an animated gradient sways around its
  // layout through custom properties the keyframes move
  const GRADIENT_KEYFRAMES = "@property --owui-gradient-turn { syntax: '<angle>'; inherits: false; initial-value: 0deg; } " +
    "@property --owui-gradient-dx { syntax: '<percentage>'; inherits: false; initial-value: 0%; } " +
    "@property --owui-gradient-dy { syntax: '<percentage>'; inherits: false; initial-value: 0%; } " +
    '@keyframes tdp-preview-gradient-shift { 0%, 100% { --owui-gradient-turn: -20deg; --owui-gradient-dx: -6%; --owui-gradient-dy: 6%; } ' +
    '50% { --owui-gradient-turn: 20deg; --owui-gradient-dx: 6%; --owui-gradient-dy: -6%; } }';
  function gradientAt(value, animated, axis, i) {
    if (!animated) return `${value}%`;
    const sign = (axis === 'x' ? i % 2 : (i >> 1) % 2) ? '-' : '+';
    return `calc(${value}% ${sign} var(--owui-gradient-d${axis}, 0%))`;
  }

  // The sidebar over a gradient: its dark end (a mesh's base color, or the
  // darkest stop) at 75%, so that the gradient shines through. With Strength it
  // fades back to the sidebar's own color, and to a solid one.
  const HEX = /^#(?:[0-9a-f]{3}){1,2}$/i;
  const channels = (hex) => [1, 3, 5].map((i) => parseInt((hex.length === 4 ? hex.replace(/\w/g, '$&$&') : hex).slice(i, i + 2), 16));
  function sidebarOver(darkEnd, strength, light) {
    if (!(strength < 100) && HEX.test(darkEnd)) return `rgba(${channels(darkEnd).join(', ')}, 0.75)`;
    const own = light ? 'var(--color-base-50, var(--color-gray-50))' : 'var(--color-base-950, var(--color-gray-950))';
    return `color-mix(in srgb, ${gradientStrengthColor(darkEnd, strength, own)} ${Math.round(100 - Math.min(100, strength) / 4)}%, transparent)`;
  }

  // As in the designer, a color that can't be measured is passed over
  function darkestStop(stops) {
    const brightness = ({ color }) => { const [r, g, b] = channels(color); return 0.299 * r + 0.587 * g + 0.114 * b; };
    const measured = stops.filter((s) => HEX.test(s.color));
    return measured.length ? measured.reduce((a, b) => (brightness(b) < brightness(a) ? b : a)).color : stops[0].color;
  }

  // Accepts a full gradient preset object (raw file) or a theme mode's gradient* fields.
  // light: draw it for a Light or Her mode, which fades toward white.
  // null: there is nothing to draw, as with a Strength of 0.
  function gradientLayers(g, light) {
    const type = g.type || g.gradientType || 'linear';
    const intensity = firstOf(g.intensity, g.gradientIntensity, 100);
    if (Number(intensity) <= 0) return null;
    const faded = (color) => gradientStrengthColor(color, intensity, gradientBackdrop(!light));
    const animated = !!(g.animation || g.gradientAnimation || g.animated);
    const speed = firstOf(g.speed, g.gradientAnimationSpeed, 8);

    if (type === 'mesh') {
      const points = g.meshPoints || g.gradientMeshPoints || [];
      if (points.length < 2) return null;
      const base = g.meshBgColor || g.gradientMeshBgColor || '#0a0a12', bg = faded(base);
      const layers = points
        .map((p, i) => `radial-gradient(at ${gradientAt(p.x, animated, 'x', i)} ${gradientAt(p.y, animated, 'y', i)}, ${faded(p.color)} 0%, transparent ${p.spread}%)`)
        .join(', ');
      return { background: bg, backgroundImage: layers, animated, speed, sidebar: sidebarOver(base, intensity, light) };
    }

    const stops = g.stops || g.gradientStops || [];
    if (stops.length < 2) return null;
    const inOrder = [...stops].sort((a, b) => (a.position || 0) - (b.position || 0));
    const stopsStr = inOrder
      .map((s) => `${faded(s.color)} ${s.position || 0}%`)
      .join(', ');

    let fn;
    if (type === 'radial') {
      const shape = firstOf(g.radialShape, g.gradientRadialShape, 'ellipse');
      const size = firstOf(g.radialSize, g.gradientRadialSize, 'farthest-corner');
      const x = firstOf(g.radialPosX, g.gradientRadialPosX, 50);
      const y = firstOf(g.radialPosY, g.gradientRadialPosY, 50);
      fn = `radial-gradient(${shape} ${size} at ${gradientAt(x, animated, 'x', 0)} ${gradientAt(y, animated, 'y', 0)}, ${stopsStr})`;
    } else {
      const angle = firstOf(g.angle, g.gradientAngle, 135);
      const direction = animated ? `calc(${angle}deg + var(--owui-gradient-turn, 0deg))` : `${angle}deg`;
      fn = type === 'conic' ? `conic-gradient(from ${direction}, ${stopsStr})` : `linear-gradient(${direction}, ${stopsStr})`;
    }
    return { background: null, backgroundImage: fn, animated, speed, sidebar: sidebarOver(darkestStop(inOrder), intensity, light) };
  }

  function firstOf() {
    for (const v of arguments) if (v != null) return v;
  }

  function applyGradientToEl(el, layers) {
    el.style.background = '';
    el.style.animation = '';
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

  // The frame hands its worker the pointer and what the page sends it, and says
  // what went wrong
  function engineSrcdoc(scriptText) {
    return `<!DOCTYPE html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden}canvas{display:block;width:100%;height:100%}</style><canvas id="c"></canvas>
<script type="application/json" id="src">${JSON.stringify(scriptText).replace(/</g, '\\u003c')}<\/script>
<script>
(function () {
  var canvas = document.getElementById('c'), worker = null, waiting = [];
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
    post({ type: 'init', canvas: off, width: innerWidth, height: innerHeight, env: { authToken: '', baseUrl: '', locale: navigator.language, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } }, [off]);
    waiting.splice(0).forEach(function (m) { post(m); });
  })();
})();
<\/script>`;
  }

  // On a gallery card, in its details and under the full-screen mock chat
  function mountEngineFrame(parentEl, scriptText) {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('title', 'Canvas FX preview');
    frame.setAttribute('tabindex', '-1');
    frame.srcdoc = engineSrcdoc(scriptText);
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
  // The pages of Settings on a fresh Open WebUI 0.14.3, as its admin sees them.
  // s: a section's heading. t: a row's label, c: its control (a switch's state,
  // a choice, a small field, a key or a button's text), f: a wide field's
  // placeholder, b: a badge, d: the description. Pages with lists are written
  // out further down, in the mock's script.
  const SETTINGS_PAGES = {"p:Preferences":[{"s":"Theme & Language"},{"t":"Theme","c":"@mode","d":"Choose the color theme used by the interface."},{"t":"Colors","c":"@colors","d":"Pick a background and text color for the current mode. The rest of the palette is mixed from them."},{"t":"Language","c":{"sel":"English (US)"},"d":"Choose the language used for interface text. Couldn't find your language? Help us translate Open WebUI!"},{"s":"Display"},{"t":"UI Scale","c":"Default","d":"Set a local zoom level for the app interface."},{"t":"Font Family","c":"Default","d":"Use a local font family for the app interface."},{"t":"Accessibility Mode","c":false,"d":"Enable accessibility-focused visual enhancements."},{"t":"Display Chat Title in Tab","c":true,"d":"Use the active chat title as the browser tab title."},{"t":"Allow User Location","c":false,"d":"Share your current location with features that can use it."},{"t":"Haptic Feedback (Android)","c":false,"d":"Use device vibration feedback on supported Android devices."},{"t":"Copy Formatted Text","c":false,"d":"Copy rich formatted content instead of plain text."},{"t":"Toast Notifications for New Updates","c":true,"d":"Show update toasts to admins when new versions are available."},{"t":"Show \"What's New\" Modal on Login","c":true,"d":"Open the changelog modal after sign-in when enabled."},{"s":"Chat"},{"t":"Enable Message Queue","c":true,"d":"Queue outgoing messages instead of interrupting active responses."},{"t":"Chat Direction","c":"Auto","d":"Choose automatic, left-to-right, or right-to-left text flow."},{"t":"Landing Page Mode","c":"Default","d":"Choose whether the app opens to the default home or chat view."},{"t":"Chat Background Image","c":"Upload","d":"Upload or reset the image shown behind chat content."},{"t":"Chat Bubble UI","c":true,"d":"Render messages in compact bubble containers."},{"t":"Widescreen Mode","c":false,"d":"Use a wider chat layout on large displays."},{"t":"Temporary Chat by Default","c":false,"d":"Start new chats as temporary unless changed."},{"t":"Fade Effect for Streaming Text","c":true,"d":"Fade streaming text as it arrives."},{"t":"Render Markdown in User Messages","c":true,"d":"Format Markdown syntax in your own messages."},{"t":"Render Markdown in Assistant Messages","c":true,"d":"Format Markdown syntax in assistant responses."},{"t":"Render Markdown in Previews","c":true,"d":"Format Markdown in previews and compact content surfaces."},{"t":"Title Auto-Generation","c":true,"d":"Generate chat titles automatically from conversation content."},{"t":"Follow-Up Auto-Generation","c":true,"d":"Generate suggested follow-up prompts after responses."},{"t":"Chat Tags Auto-Generation","c":true,"d":"Generate tags for chats automatically."},{"t":"Auto-Copy Response to Clipboard","c":false,"d":"Copy the latest assistant response when it completes."},{"t":"Response Auto-Scroll","c":true,"d":"Follow assistant responses as they are generated."},{"t":"Scroll On Branch Change","c":true,"d":"Scroll to the active branch when switching response branches."},{"t":"Insert Suggestion Prompt to Input","c":false,"d":"Place selected suggestion text into the composer."},{"t":"Keep Follow-Up Prompts in Chat","c":false,"d":"Keep generated follow-up prompts visible in the chat."},{"t":"Insert Follow-Up Prompt to Input","c":false,"d":"Insert selected follow-up prompts directly into the composer."},{"t":"Regenerate Menu","c":true,"d":"Show the regenerate action menu for assistant responses."},{"t":"Always Collapse Code Blocks","c":false,"d":"Collapse code blocks by default."},{"t":"Always Expand Details","c":false,"d":"Open detail blocks by default."},{"t":"Collapse Intermediate Steps","c":false,"d":"When a reply with tool calls finishes, fold its steps into one row above the final answer."},{"t":"Chat Hover Previews","c":true,"d":"Show a floating preview of recent messages when hovering a chat in the sidebar."},{"t":"Display Multi-model Responses in Tabs","c":false,"d":"Group multi-model responses into tabs."},{"t":"Stylized PDF Export","c":true,"d":"Use styled formatting when exporting chats to PDF."},{"t":"Floating Quick Actions","c":true,"d":"Show the floating quick-action toolbar in chat."},{"s":"Input"},{"t":"Enter Key Behavior","c":"Enter to Send","d":"Choose whether Enter sends immediately or uses Ctrl+Enter."},{"t":"Show Input Selections","c":false,"d":"Show selected tools, skills, filters, and capabilities beside the + menu. Hiding them preserves your selections."},{"t":"Rich Text Input for Chat","c":true,"d":"Use the rich composer instead of a plain textarea."},{"t":"Show Formatting Toolbar","c":false,"d":"Show formatting controls in the rich text composer."},{"t":"Insert Prompt as Rich Text","c":false,"d":"Paste inserted prompts as rich text when possible."},{"t":"Paste Large Text as File","c":false,"d":"Convert long pasted text into a file attachment."},{"s":"Previews"},{"t":"Open Previews Automatically","c":true,"d":"Open a preview beside the chat when a model writes a page."},{"t":"iframe Sandbox Allow Scripts","c":true,"d":"Allow scripts inside sandboxed iframes."},{"t":"iframe Sandbox Allow Same Origin","c":false,"d":"Allow previews to access same-origin browser APIs inside the sandbox."},{"t":"iframe Sandbox Allow Forms","c":true,"d":"Allow forms inside sandboxed previews."},{"t":"iframe Sandbox Allow Downloads","c":true,"d":"Allow downloads inside sandboxed iframes."},{"s":"Voice"},{"t":"Allow Voice Interruption in Call","c":false,"d":"Let speech interrupt the assistant during a voice call."},{"t":"Display Emoji in Call","c":false,"d":"Show emoji feedback in the call interface."},{"s":"File"},{"t":"Default Upload Mode","c":"Relevant passages","d":"Attach files with full content or focused retrieval by default."},{"t":"Image Compression","c":false,"d":"Compress uploaded images before sending or storage."}],"p:Keyboard":[{"s":"Shortcuts"},{"t":"Enable Keyboard Shortcuts","c":true,"d":"When disabled, keyboard shortcuts will not trigger any actions."},{"s":"Global"},{"t":"Voice Note","c":{"k":"Ctrl+Alt+M"},"d":"Record a voice note in a side panel tab."},{"t":"Quick Open","c":{"k":"Ctrl+P"},"d":"Find and open a file in the side panel."},{"t":"Files","c":{"k":"Ctrl+Shift+E"},"d":"Open the Files tab in the side panel."},{"t":"Desktop","c":{"k":"Ctrl+Alt+D"},"d":"Open the Desktop tab for the connected machine."},{"t":"Git","c":{"k":"Ctrl+Shift+G"},"d":"Open the Git tab for the current repository."},{"t":"New Chat Tab","c":{"k":"Ctrl+Alt+O"},"d":"Open a new chat in a side panel tab."},{"t":"New Note","c":{"k":"Ctrl+Alt+Shift+N"},"d":"Create a note and open it in a new tab."},{"t":"New Canvas","c":{"k":"Ctrl+Alt+Shift+C"},"d":"Create a canvas and open it in a new tab."},{"t":"Comments","c":{"k":"Ctrl+Shift+Y"},"d":"Open the Comments tab in the side panel."},{"t":"New File","c":{"k":"Ctrl+Alt+N"},"d":"Create a new file in a side panel tab."},{"t":"New Terminal","c":{"k":"Ctrl+`"},"d":"Open a new terminal in a side panel tab."},{"t":"New Browser","c":{"k":"Ctrl+Shift+B"},"d":"Open a new browser in a side panel tab."},{"t":"Close Tab","c":{"k":"Ctrl+W"},"d":"Close the active side panel tab."},{"t":"Next Tab","c":{"k":"Ctrl+Shift+]"},"d":"Switch to the next side panel tab."},{"t":"Previous Tab","c":{"k":"Ctrl+Shift+["},"d":"Switch to the previous side panel tab."},{"t":"Toggle Split","c":{"k":"Ctrl+\\"},"d":"Switch the side panel between full width and split view."},{"t":"Search","c":{"k":"Ctrl+K"},"d":"Search your chats."},{"t":"Open Settings","c":{"k":"Ctrl+."},"d":"Open settings."},{"t":"Show Shortcuts","c":{"k":"Ctrl+/"},"d":"Show all keyboard shortcuts."},{"t":"Toggle Sidebar","c":{"k":"Ctrl+Shift+S"},"d":"Show or hide the sidebar."},{"t":"Toggle Controls","c":{"k":"Unassigned"},"d":"Show or hide the side panel next to the chat."},{"t":"Close Modal","c":{"k":"Esc"},"d":"Close the open dialog."},{"s":"Chat"},{"t":"New Chat","c":{"k":"Ctrl+Shift+O"},"d":"Start a new chat."},{"t":"New Temporary Chat","c":{"k":"Ctrl+Shift+'"},"d":"Start a new chat that isn't saved to your history."},{"t":"Delete Chat","c":{"k":"Ctrl+Shift+Backspace"},"d":"Delete the current chat."},{"t":"Open Model Selector","c":{"k":"Ctrl+Shift+M"},"d":"Open the model selector to switch models."},{"t":"Toggle Dictation","c":{"k":"Ctrl+Shift+L"},"d":"Start or stop voice dictation in the chat input."},{"t":"Navigate to Previous Chat","c":{"k":"Unassigned"},"d":"Go to the chat above the current one in the sidebar."},{"t":"Navigate to Next Chat","c":{"k":"Unassigned"},"d":"Go to the chat below the current one in the sidebar."},{"s":"Input"},{"t":"Focus Chat Input","c":{"k":"Shift+Esc"},"d":"Move the cursor to the chat input."},{"t":"Clear Input Selections","c":{"k":"Esc"},"d":"Remove the model override, deselect tools and filters, and turn off web search, image generation, and code interpreter. Only active when the chat input is in focus."},{"t":"Accept Autocomplete Generation / Jump to Prompt Variable","c":{"k":"Tab"},"d":"Accept the suggested completion, or jump to the next variable in a prompt."},{"t":"Prevent File Creation","c":{"k":"Ctrl + Shift + V"},"d":"Paste long text into the message instead of attaching it as a file. Only active when \"Paste Large Text as File\" setting is toggled on."},{"t":"Attach File From Knowledge","c":{"k":"#"},"d":"Type # to attach a file or document from your knowledge."},{"t":"Add Custom Prompt","c":{"k":"/"},"d":"Type / to insert one of your saved prompts."},{"t":"Talk to Model","c":{"k":"@"},"d":"Type @ to send your message to a different model."},{"s":"Message"},{"t":"Generate Message Pair","c":{"k":"Ctrl+Shift+Enter"},"d":"Add your message and a model response to the chat as a new pair. Only active when the chat input is in focus."},{"t":"Regenerate Response","c":{"k":"Ctrl+R"},"d":"Generate a new version of the last response."},{"t":"Allow Tool Call","c":{"k":"Ctrl+Alt+Enter"},"d":"Approve the pending tool call. Only active when a tool call is waiting for approval."},{"t":"Deny Tool Call","c":{"k":"Ctrl+Alt+Backspace"},"d":"Reject the pending tool call. Only active when a tool call is waiting for approval."},{"t":"Stop Generating","c":{"k":"Esc"},"d":"Stop the response that's being generated. Only active when the chat input is in focus and an LLM is generating a response."},{"t":"Edit Last Message","c":{"k":"↑"},"d":"Edit the last message you sent. Only can be triggered when the chat input is in focus."},{"t":"Copy Last Response","c":{"k":"Ctrl+Shift+C"},"d":"Copy the last response to the clipboard."},{"t":"Copy Last Code Block","c":{"k":"Ctrl+Shift+;"},"d":"Copy the last code block to the clipboard."},{"s":"Voice"},{"t":"Toggle Mute","c":{"k":"M"},"d":"Mute or unmute your microphone. Only active during Voice Mode."}],"p:Audio":[{"s":"Speech-to-Text"},{"t":"Speech-to-Text Engine","c":{"sel":"Default"},"d":"Choose the engine used to transcribe voice input."},{"t":"Language","c":{"i":"e.g. en"},"d":"Set a speech recognition language or leave it blank to detect automatically."},{"t":"Instant Auto-Send After Voice Transcription","c":false,"d":"Send transcribed voice input immediately after speech recognition finishes."},{"s":"Text-to-Speech"},{"t":"Text-to-Speech Engine","c":{"sel":"Default"},"d":"Choose the engine used to read assistant responses aloud."},{"t":"Auto-Playback Response","c":false,"d":"Play assistant responses aloud automatically."},{"t":"Speech Playback Speed","c":{"i":""},"d":"Adjust how quickly spoken responses are played."},{"s":"Voice"},{"t":"Allow non-local voices","c":false,"d":"Include voices that are not provided by a local speech service."}],"p:Personalization":[{"s":"Personalization"},{"t":"Memory","c":true,"d":"You can personalize your interactions with LLMs by adding memories through the 'Add Memory' button below, making them more helpful and tailored to you.","b":"EXPERIMENTAL"}],"p:Notifications":[{"s":"Notifications"},{"t":"Browser Notifications","c":false,"d":"Allow browser notifications for completed responses."},{"t":"Notification Sound","c":true,"d":"Play a sound when a response is ready."},{"t":"Notification sound style","c":{"sel":"Chime"},"d":"Choose a sound and use the play button to preview it."}],"p:Data Controls":[{"s":"Chats"},{"t":"Import Chats","c":"Import","d":"Import chat history from a JSON export file."},{"t":"Export Chats","c":"Export","d":"Download your chat history as a JSON export."},{"t":"Shared Chats","c":"Manage","d":"Review and manage chats you have shared."},{"t":"Archive All Chats","c":"Archive All","d":"Move every chat into the archive after confirmation."},{"t":"Delete All Chats","c":"Delete All","d":"Permanently delete every chat after confirmation."},{"s":"Files"},{"t":"Manage Files","c":"Manage","d":"Open the file manager for uploaded files."}],"a:Authentication":[{"s":"User Access"},{"t":"Default User Role","c":{"sel":"pending"},"d":"Role assigned to new users when they create an account."},{"t":"Default Group","c":{"sel":"None"},"d":"Group assigned to new users by default."},{"t":"Login Form","c":true,"d":"Show email and password sign-in on the login page. Set up SSO or LDAP before disabling. Disabling also blocks local sign-ups; password API access is unchanged."},{"t":"New Sign Ups","c":false,"d":"Allow new users to create accounts."},{"t":"API Keys","c":false,"d":"Allow users to create API keys for programmatic access."},{"t":"Browser Session Max Age","f":"4w","d":"How long users can stay signed in to the browser, even while active. Use s, m, h, d or w. Set -1 or 0 to use SESSION_MAX_AGE."},{"t":"Require reauthentication","c":true,"d":"Ask users to confirm their identity before sensitive actions such as creating API keys or signing in on a new device."},{"t":"Reauthentication window","f":"5m","d":"How long a verified sign-in counts for sensitive actions. Enter a duration such as 5m or 1h."},{"s":"Multi-factor authentication"},{"t":"Require an authenticator for all users","c":false,"d":"Changes sign out all devices. Users enroll on their next sign-in."},{"s":"Pending Accounts"},{"t":"Admin Details","c":true,"d":"Show admin contact details while an account waits for approval."},{"t":"Admin Contact Email","f":"Leave empty to use first admin user","d":"Email shown in the pending account overlay."},{"t":"Pending User Overlay Title","f":"Enter a title for the pending user info overlay. Leave empty for default.","d":"Custom title shown while an account waits for approval."},{"t":"Pending User Overlay Content","f":"Enter content for the pending user info overlay. Leave empty for default.","d":"Custom message shown while an account waits for approval."},{"s":"LDAP"},{"t":"LDAP","c":false,"d":"Allow users to authenticate with an LDAP directory."},{"s":"OAuth / OIDC"},{"t":"OAuth / OIDC","c":true,"d":"Allow users to authenticate with an OAuth / OIDC provider. Restart all Open WebUI instances to apply changes to the provider connection settings."},{"t":"Provider Name","f":"SSO","d":"Display name shown for the OAuth provider."},{"t":"Provider URL","f":"https://accounts.google.com/.well-known/openid-configuration","d":"OpenID discovery URL for this provider."},{"t":"Client ID","f":"Enter Client ID","d":"OAuth client identifier from the provider."},{"t":"Enter Client Secret","f":"Enter Client Secret","d":"OAuth client secret from the provider."},{"t":"Redirect URI","f":"Enter Redirect URI","d":"Callback URI registered with the provider."},{"t":"Scopes","f":"openid email profile","d":"OAuth scopes requested during sign-in."},{"t":"Email Claim","f":"email","d":"Claim used as the user email address."},{"t":"Username Claim","f":"name","d":"Claim used as the display name."},{"t":"Picture Claim","f":"picture","d":"Claim used as the profile picture URL."},{"t":"Sub Claim","f":"sub","d":"Claim used as the stable user identifier."},{"t":"OAuth Signup","c":false,"d":"Allow users to create accounts through OAuth."},{"t":"Merge Accounts by Email","c":false,"d":"Link OAuth sign-ins to existing accounts with the same email."},{"t":"Auto Redirect","c":false,"d":"Send users directly to the OAuth provider from the sign-in page."},{"t":"Allowed Domains","f":"* (all domains)","d":"Email domains allowed to sign in with OAuth."},{"t":"Role Mapping","c":false,"d":"Map OAuth claims to Open WebUI roles."},{"t":"Group Mapping","c":false,"d":"Map OAuth claims to Open WebUI groups."},{"t":"Update Email","c":false,"d":"Refresh the account email from OAuth on sign-in."},{"t":"Update Name","c":false,"d":"Refresh the account name from OAuth on sign-in."},{"t":"Update Picture","c":false,"d":"Refresh the profile picture from OAuth on sign-in."}],"a:Features":[{"s":"Features"},{"t":"Notes","c":true,"d":"Allow users to create and manage notes."},{"t":"Channels","c":false,"d":"Allow users to use channels for shared conversations."},{"t":"Teams","c":false,"d":"Allow users to form teams and share items with them."},{"t":"Tasks","c":false,"d":"Allow users to track work as tasks in folders and hand it to models and agents."},{"t":"Canvas","c":true,"d":"Allow users to draw shared whiteboards of boxes, arrows and ink that models can read and edit."},{"t":"Artifacts","c":true,"d":"Allow users to save, share and reuse pages and small apps that models build."},{"t":"User Status","c":true,"d":"Show user status information in the app."},{"t":"Calendar","c":true,"d":"Allow users to access calendar features."},{"t":"Calendar Subscriptions","c":true,"d":"Allow users to subscribe to calendars from an iCal link. The server fetches the link in the background."},{"t":"Calendar Publishing","c":true,"d":"Allow users to publish a calendar as an iCal link. Anyone with the link can see its events."},{"t":"CalDAV Calendars","c":true,"d":"Allow users to connect calendars on a CalDAV server, such as iCloud, Fastmail or Nextcloud. Changes go both ways."},{"t":"Automations","c":true,"d":"Allow users to create and run automations."},{"t":"Automation Webhooks","c":true,"d":"Allow automations to be started by a webhook URL. Anyone with the URL can start the automation and send it text."},{"t":"Automation Code Timeout","c":{"i":""},"d":"Seconds a code automation may run each time, not counting time spent waiting on tools. A scheduled run also stops before its next run is due."},{"t":"Apps","c":false,"d":"Allow admins to connect external apps to Open WebUI."},{"t":"Tether","c":true,"d":"Allow users to connect their computers with the Tether desktop app."},{"s":"Chats"},{"t":"Folders","c":true,"d":"Allow users to organize chats into folders."},{"t":"Folder Max File Count","c":{"i":"Leave empty for unlimited"},"d":"Maximum number of files allowed per folder."},{"t":"Memories","c":true,"d":"Allow users to save memories for more personalized responses."},{"t":"Memory System Context","c":true,"d":"Include saved memories in the system context."},{"t":"Comments","c":false,"d":"Allow users to comment on workspace items, notes, and chats they can access."},{"t":"Message Rating","c":true,"d":"Let users rate assistant responses."},{"t":"Community Sharing","c":true,"d":"Allow users to share chats with the Open WebUI community."},{"t":"Response Watermark","f":"Enter a watermark for the response. Leave empty for none.","d":"Append a watermark to assistant responses when configured."},{"t":"Chat Read Limit","c":{"i":"No limit"},"d":"Maximum characters returned when a model reads a previous chat. The newest messages are kept. Leave empty for no limit."},{"t":"Context Compaction","c":false,"d":"Summarize older chat history when the conversation context grows large."},{"s":"Notifications"},{"t":"Notifications","c":true,"d":"Enable in-app notifications for all users. Webhook delivery is configured separately."},{"t":"User Webhooks","c":false,"d":"Allow users to configure webhooks from their account."},{"s":"Tools"},{"t":"Tool Output Limit","c":{"i":"No limit"},"d":"Maximum characters of a tool result sent to the model. Longer results are cut off. With a machine connected, results from tools outside it are saved there in full. Leave empty for no limit."},{"t":"Tool Sandbox","c":false,"d":"Run workspace tools in a sandbox instead of the server process. Sandboxed tools can import only standard modules and reach the network through http_request, so tools that import other packages stop working."},{"t":"Tool Call Labels","c":false,"d":"Ask the model to include short labels for running and completed tool calls."},{"t":"Programmatic Tool Calling Experimental","c":false,"d":"Let the model write a short program that calls its tools, so only the program's output returns to the chat. Saves tokens and model calls when a task needs many tool calls."},{"t":"Visualization Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Tool description sent to the model for the Visualizations built-in tool. Controls when and how it draws. Leave empty to use the default."},{"t":"Tool Permissions Experimental","c":false,"d":"Show tool permission choices in the chat input menu."},{"t":"Tool Search Experimental","c":false,"d":"Leave large tool definitions out of the request and let the model look them up on demand. Reduces prompt size when many tools are enabled."},{"s":"Skills"},{"t":"Load selected skills on demand","c":false,"d":"Load selected and model-attached skills when needed instead of including instructions upfront. Explicit skill mentions still load immediately. Requires built-in skill tools; otherwise instructions load upfront."},{"t":"Skill Read Limit","c":{"i":"Default"},"d":"Maximum characters per skill read. Longer instructions open as a preview. Leave empty to use the default."},{"t":"Skill Preview Length","c":{"i":"Default"},"d":"Characters shown when instructions exceed the read limit. Cannot exceed that limit. Leave empty to use the default."}],"a:System Model":[{"s":"Model"},{"s":"Chats"},{"t":"Title Generation","c":true,"d":"Allow automatic names for new chats."},{"t":"Title Generation Model","c":{"sel":"Default"},"d":"Default uses the System Model, or the chat model when none is set."},{"t":"Title Generation Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Shapes the short label generated for each chat."},{"t":"Follow Up Generation","c":true,"d":"Show suggested next questions after assistant responses."},{"t":"Follow Up Generation Model","c":{"sel":"Default"},"d":"Default uses the System Model, or the chat model when none is set."},{"t":"Follow Up Generation Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Guides the suggestions shown after an assistant response."},{"t":"Tags Generation","c":true,"d":"Create chat tags from conversation content."},{"t":"Tags Generation Model","c":{"sel":"Default"},"d":"Default uses the System Model, or the chat model when none is set."},{"t":"Tags Generation Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Controls how chat tags are inferred."},{"s":"Search"},{"t":"Retrieval Query Generation","c":true,"d":"Rewrite user requests for knowledge retrieval."},{"t":"Query Generation Model","c":{"sel":"Default"},"d":"Default uses the System Model, or the chat model when none is set."},{"t":"Query Generation Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Shared prompt for retrieval and web-search query rewriting."},{"s":"Input"},{"t":"Autocomplete Generation","c":false,"d":"Suggest completions while users type chat messages."},{"s":"Prompts"},{"t":"Image Prompt Generation Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Rewrites user intent into an image-generation prompt."},{"t":"Voice Mode Prompt","c":true,"d":"Apply voice-specific instructions while voice mode is active."},{"t":"Prompt Template","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Defines the behavior used for spoken conversations."},{"t":"Tools Function Calling Prompt","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Guides how the assistant formats tool and function calls."}],"a:Interface":[{"s":"Visibility"},{"t":"Visible controls","c":"Show","d":"Choose which controls appear for users. Hiding a control keeps its current setting and underlying feature available. Administrators always see available controls."},{"s":"Customization"},{"t":"Default Interface Settings","d":"Set system-wide interface defaults for every account. Personal settings override these defaults."},{"t":"Banners","c":"+","d":"Create announcements shown to users in the app."},{"t":"UI Translations","c":"+","d":"Replace interface text for everyone, per language. Use the original English text as the key."}],"a:Database":[{"s":"Config"},{"t":"Import Config","c":"Import","d":"Import admin configuration from a JSON export file."},{"t":"Export Config","c":"Export","d":"Download the current admin configuration as JSON."},{"s":"Export"},{"t":"Database","c":"Database","d":"Download the application database when supported."},{"t":"All Chats","c":"Export","d":"Download every user's chat history as JSON."},{"t":"Users","c":"Export","d":"Download all users as CSV."}],"a:Subagents":[{"s":"Subagents"},{"t":"Enable subagents","c":false,"d":"Allow the AI to delegate tasks to subagents. Each subagent creates a real chat with full tool access. Uses additional LLM calls."}],"a:Documents":[{"s":"Content Extraction"},{"t":"Content Extraction Engine","c":{"sel":"Default"},"d":"Choose how uploaded documents are parsed before indexing."},{"t":"Supported Media MIME Types","f":"image/*, video/*","d":"Media upload MIME types the content extraction engine may process."},{"t":"PDF Extract Images (OCR)","c":false,"d":"Extract images from PDFs so OCR can process image-only pages."},{"t":"PDF Loader Mode","c":{"sel":"Page"},"d":"Page mode creates one document per page. Single mode keeps pages together for chunking across boundaries."},{"t":"Bypass Embedding and Retrieval","c":false,"d":"Use segmented retrieval for focused and relevant context."},{"t":"Text Splitter","c":{"sel":"Default (Character)"},"d":"Choose how extracted text is split before indexing."},{"t":"Markdown Header Text Splitter","c":true,"d":"Split documents by markdown headers before character or token splitting."},{"t":"Chunk Size","c":{"i":"Enter Chunk Size"},"d":"Maximum size for each text chunk."},{"t":"Chunk Overlap","c":{"i":"Enter Chunk Overlap"},"d":"Overlap preserved between neighboring chunks."},{"t":"Chunk Min Size Target","c":{"i":"Enter Chunk Min Size Target"},"d":"Merge chunks smaller than this threshold when possible. Set to 0 to disable merging."},{"s":"Embedding"},{"t":"Embedding Model Engine","c":{"sel":"Default (SentenceTransformers)"},"d":"Provider used to generate document embeddings."},{"t":"Embedding Model","f":"Set embedding model (e.g. sentence-transformers/all-MiniLM-L6-v2)","d":"After changing the embedding model, reindex knowledge, knowledge search, and memory vectors for changes to take effect. Model used to generate embeddings. Reindex knowledge after changing this."},{"t":"Embedding Batch Size","c":{"i":""},"d":"Number of items processed per embedding batch."},{"s":"Retrieval"},{"t":"Full Text Threshold Type","c":{"sel":"Default (Character)"},"d":"Choose how file size is measured."},{"t":"Full Text Threshold (Characters)","c":{"i":""},"d":"Include the complete extracted text of each uploaded file up to this character count. Only larger files switch to retrieval; text is never truncated at this threshold. Set to 0 to always use retrieval. Explicit full-context selections still take priority."},{"t":"Always Use Full Text","c":false,"d":"Include complete documents regardless of the full text threshold."},{"t":"Hybrid Search","c":false,"d":"Combine semantic and keyword retrieval."},{"t":"Reranking Batch Size","c":{"i":""},"d":"Number of results processed per reranking batch."},{"t":"Top K","c":{"i":"Enter Top K"},"d":"Maximum number of chunks passed to the model. With hybrid search, also the number of candidates retrieved per query for the reranker."},{"t":"RAG Template","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Prompt template used when retrieved context is injected."},{"t":"Vector Database","c":"View","d":"Browse the collections and chunks stored in the vector database."},{"s":"Files"},{"t":"Allowed File Extensions","f":"e.g. pdf, docx, txt","d":"Comma-separated upload extensions. Leave empty for all file types."},{"t":"Max Upload Size","c":{"i":"Leave empty for unlimited"},"d":"Maximum file size in MB. Leave empty for unlimited."},{"t":"Max Upload Count","c":{"i":"Leave empty for unlimited"},"d":"Maximum number of files that can be used at once in chat."},{"t":"Knowledge Batch Upload Limit","c":{"i":"Leave empty for unlimited"},"d":"Maximum files per upload batch. Leave empty for no limit."},{"t":"Knowledge File Size Limit","c":{"i":"Leave empty for unlimited"},"d":"Maximum file size in MB per knowledge base. Leave empty for no limit."},{"t":"Knowledge File Count Limit","c":{"i":"Leave empty for unlimited"},"d":"Maximum total files per knowledge base. Leave empty for no limit."},{"t":"Image Compression Width","c":{"i":"Leave empty for no compression"},"d":"Width in pixels to compress images to. Leave empty for no compression."},{"t":"Image Compression Height","c":{"i":"Leave empty for no compression"},"d":"Height in pixels to compress images to. Leave empty for no compression."},{"s":"Integration"},{"t":"Google Drive","c":false,"d":"Allow Google Drive as a document source."},{"t":"OneDrive","c":false,"d":"Allow OneDrive as a document source."},{"s":"Danger Zone"},{"t":"Reset Upload Directory","c":"Reset","d":"Delete uploaded files from the upload directory."},{"t":"Reset Vector Storage/Knowledge","c":"Reset","d":"Clear vector storage and knowledge indexing data."},{"t":"Reindex Vectors","c":"Reindex","d":"Rebuild memory, knowledge, and file vectors with the current embedding model."}],"a:Web Search":[{"s":"Search"},{"t":"Web Search","c":false,"d":"Allow users to search the web from chats."},{"t":"Bypass Embedding and Retrieval","c":false,"d":"Use segmented retrieval for focused and relevant content extraction."},{"t":"Trust Proxy Environment","c":true,"d":"Use proxy environment variables to fetch page contents."},{"s":"Loader"},{"t":"Web Loader Engine","c":{"sel":"Default"},"d":"Choose how web result pages are fetched and read."},{"t":"Timeout","f":"Timeout","d":"Maximum time to wait while loading web content."},{"t":"Verify SSL Certificate","c":true,"d":"Validate SSL certificates when fetching web content."},{"t":"Concurrent Requests","f":"Concurrent Requests","d":"Limit parallel web loader requests."},{"t":"Youtube Language","f":"Enter language codes","d":"Preferred transcript language codes, separated by commas."},{"t":"Youtube Proxy URL","f":"Enter proxy URL (e.g. https://user:password@host:port)","d":"Proxy URL used for Youtube loader requests."}],"a:Images & Videos":[{"s":"Images"},{"t":"Image Generation","c":false,"d":"Allow users to generate images from prompts."},{"t":"Image Edit","c":false,"d":"Allow users to edit existing images."},{"s":"Videos"},{"t":"Video Generation","c":false,"d":"Allow users to generate videos from prompts."}],"a:Audio":[{"s":"Voice calls"},{"t":"Call mode","c":{"sel":"Standard"}},{"s":"Speech-to-Text"},{"t":"Speech-to-Text Engine","c":{"sel":"Whisper (Local)"},"d":"Choose the transcription provider used for audio input."},{"t":"Supported MIME Types","f":"e.g., audio/wav,audio/mpeg,video/* (leave blank for defaults)","d":"Comma-separated audio or video MIME types accepted for upload."},{"t":"STT Model","f":"Set whisper model","d":"Click here to learn more about faster-whisper and see the available models. Open WebUI uses faster-whisper internally."},{"s":"Text-to-Speech"},{"t":"Text-to-Speech Engine","c":{"sel":"Web API"},"d":"Choose the speech provider used for assistant audio output."},{"t":"Response Splitting","c":{"sel":"Punctuation"},"d":"Control how message text is split for TTS requests. 'Punctuation' splits into sentences, 'paragraphs' splits into paragraphs, and 'none' keeps the message as a single string."}],"a:Code Execution":[{"s":"Code Execution"},{"t":"Enable Code Execution","c":true,"d":"Allow models to run generated code and return execution results."},{"t":"Code Execution Engine","c":{"sel":"Select an engine"},"d":"Choose the runtime used for generated code blocks."},{"s":"Code Interpreter"},{"t":"Enable Code Interpreter","c":true,"d":"Allow models to use the code interpreter tool during chats."},{"t":"Code Interpreter Engine","c":{"sel":"Select an engine"},"d":"Choose the runtime used by the code interpreter tool."},{"t":"Code Interpreter Prompt Template","f":"Leave empty to use the default prompt, or enter a custom prompt","d":"Leave empty to use the default prompt, or enter a custom prompt."}]};
  const SHARE_ICONS = {
    'share:lock': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"/></svg>',
    'share:link': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"/></svg>'
  };
  const DEV_ICONS = {"set:back": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15.75 19.5 8.25 12l7.5-7.5\"></path></svg>", "set:search": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z\"></path></svg>", "user:Update your status": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16.5 14.5C16.5 14.5 15 16.5 12 16.5C9 16.5 7.5 14.5 7.5 14.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M15.5 9C15.2239 9 15 8.77614 15 8.5C15 8.22386 15.2239 8 15.5 8C15.7761 8 16 8.22386 16 8.5C16 8.77614 15.7761 9 15.5 9Z\" fill=\"currentColor\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8.5 9C8.22386 9 8 8.77614 8 8.5C8 8.22386 8.22386 8 8.5 8C8.77614 8 9 8.22386 9 8.5C9 8.77614 8.77614 9 8.5 9Z\" fill=\"currentColor\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Workspace": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M13.9922 17H16.9922M19.9922 17H16.9922M16.9922 17V14M16.9922 17V20\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 9.4V4.6C4 4.26863 4.26863 4 4.6 4H9.4C9.73137 4 10 4.26863 10 4.6V9.4C10 9.73137 9.73137 10 9.4 10H4.6C4.26863 10 4 9.73137 4 9.4Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path><path d=\"M4 19.4V14.6C4 14.2686 4.26863 14 4.6 14H9.4C9.73137 14 10 14.2686 10 14.6V19.4C10 19.7314 9.73137 20 9.4 20H4.6C4.26863 20 4 19.7314 4 19.4Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path><path d=\"M14 9.4V4.6C14 4.26863 14.2686 4 14.6 4H19.4C19.7314 4 20 4.26863 20 4.6V9.4C20 9.73137 19.7314 10 19.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z\" stroke=\"currentColor\" stroke-width=\"1.5\"></path></svg>", "user:Notes": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M4 19V5C4 3.89543 4.89543 3 6 3H19.4C19.7314 3 20 3.26863 20 3.6V16.7143\" stroke=\"currentColor\" stroke-linecap=\"round\"></path><path d=\"M6 17L20 17\" stroke=\"currentColor\" stroke-linecap=\"round\"></path><path d=\"M6 21L20 21\" stroke=\"currentColor\" stroke-linecap=\"round\"></path><path d=\"M6 21C4.89543 21 4 20.1046 4 19C4 17.8954 4.89543 17 6 17\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 7L15 7\" stroke=\"currentColor\" stroke-linecap=\"round\"></path></svg>", "user:Calendar": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M15 4V2M15 4V6M15 4H10.5M3 10V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V10H3Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 10V6C3 4.89543 3.89543 4 5 4H7\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 2V6\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M21 10V6C21 4.89543 20.1046 4 19 4H18.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Automations": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M12 6L12 12L18 12\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Playground": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M13.5 6L10 18.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6.5 8.5L3 12L6.5 15.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17.5 8.5L21 12L17.5 15.5\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Admin Panel": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "user:Settings": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z\"></path><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15 12a3 3 0 11-6 0 3 3 0 016 0z\"></path></svg>", "user:Sign Out": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M12 12H19M19 12L16 15M19 12L16 9\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 6V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V18\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "newtab:New Chat": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><!----><path d=\"M8 10L12 10L16 10\"></path><path d=\"M8 14L10 14L12 14\"></path><!----><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z\"></path><!----></svg>", "newtab:Overview": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z\"></path></svg>", "tabchat:Share": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M20 13V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 15V3M12 3L8.5 6.5M12 3L15.5 6.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Download": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M6 20L18 20\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Rename": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "tabchat:Copy": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184\"></path></svg>", "tabchat:Archive": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"></path></svg>", "tabchat:Delete": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0\"></path></svg>", "tabchat:Tags": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M4 12 L8 7 H21 V17 H8 L4 12 Z\" stroke=\"currentColor\" fill=\"none\"></path><circle cx=\"10\" cy=\"12\" r=\"0.75\" fill=\"currentColor\" stroke=\"currentColor\"></circle></svg>", "toast:check": "<svg aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z\"></path></svg>", "toast:x": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"></line><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"></line></svg>", "set:p:Preferences": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75\"></path></svg>", "set:p:Keyboard": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M9 6V18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M15 6V18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 6C9 4.34315 7.65685 3 6 3C4.34315 3 3 4.34315 3 6C3 7.65685 4.34315 9 6 9H18C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 18C9 19.6569 7.65685 21 6 21C4.34315 21 3 19.6569 3 18C3 16.3431 4.34315 15 6 15H18C19.6569 15 21 16.3431 21 18C21 19.6569 19.6569 21 18 21C16.3431 21 15 19.6569 15 18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Audio": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M1 13.8571V10.1429C1 9.03829 1.89543 8.14286 3 8.14286H5.9C6.09569 8.14286 6.28708 8.08544 6.45046 7.97772L12.4495 4.02228C13.1144 3.5839 14 4.06075 14 4.85714V19.1429C14 19.9392 13.1144 20.4161 12.4495 19.9777L6.45046 16.0223C6.28708 15.9146 6.09569 15.8571 5.9 15.8571H3C1.89543 15.8571 1 14.9617 1 13.8571Z\"></path><path d=\"M17.5 7.5C17.5 7.5 19 9 19 11.5C19 14 17.5 15.5 17.5 15.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20.5 4.5C20.5 4.5 23 7 23 11.5C23 16 20.5 18.5 20.5 18.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Profile": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M7 18V17C7 14.2386 9.23858 12 12 12V12C14.7614 12 17 14.2386 17 17V18\" stroke-linecap=\"round\"></path><path d=\"M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"12\" cy=\"12\" r=\"10\"></circle></svg>", "set:p:Personalization": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 8L16 10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 8L8 10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 16C9 16 10 17 12 17C14 17 15 16 15 16\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 8L12 13L11 13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Themes": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"size-3.5\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z\"></path></svg>", "set:p:Notifications": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M19 8C20.6569 8 22 6.65685 22 5C22 3.34315 20.6569 2 19 2C17.3431 2 16 3.34315 16 5C16 6.65685 17.3431 8 19 8Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M21 12V15C21 18.3137 18.3137 21 15 21H9C5.68629 21 3 18.3137 3 15V9C3 5.68629 5.68629 3 9 3H12\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Archived Chats": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M7 6L17 6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 9L17 9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M9 17H15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 12H2.6C2.26863 12 2 12.2686 2 12.6V21.4C2 21.7314 2.26863 22 2.6 22H21.4C21.7314 22 22 21.7314 22 21.4V12.6C22 12.2686 21.7314 12 21.4 12H21M3 12V2.6C3 2.26863 3.26863 2 3.6 2H20.4C20.7314 2 21 2.26863 21 2.6V12M3 12H21\"></path></svg>", "set:p:Data Controls": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M8.5 11.5L11.5 14.5L16.5 9.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5 18L3.13036 4.91253C3.05646 4.39524 3.39389 3.91247 3.90398 3.79912L11.5661 2.09641C11.8519 2.03291 12.1481 2.03291 12.4339 2.09641L20.096 3.79912C20.6061 3.91247 20.9435 4.39524 20.8696 4.91252L19 18C18.9293 18.495 18.5 21.5 12 21.5C5.5 21.5 5.07071 18.495 5 18Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:p:Usage": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M16 20V12M16 12L19 15M16 12L13 15\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 14L12 6L15 9L20 4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:General": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Authentication": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"2 2 20 20\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Users": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z\"></path></svg>", "set:a:Groups": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z\"></path></svg>", "set:a:Features": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path d=\"M14 20.4V14.6C14 14.2686 14.2686 14 14.6 14H20.4C20.7314 14 21 14.2686 21 14.6V20.4C21 20.7314 20.7314 21 20.4 21H14.6C14.2686 21 14 20.7314 14 20.4Z\"></path><path d=\"M3 20.4V14.6C3 14.2686 3.26863 14 3.6 14H9.4C9.73137 14 10 14.2686 10 14.6V20.4C10 20.7314 9.73137 21 9.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z\"></path><path d=\"M14 9.4V3.6C14 3.26863 14.2686 3 14.6 3H20.4C20.7314 3 21 3.26863 21 3.6V9.4C21 9.73137 20.7314 10 20.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z\"></path><path d=\"M3 9.4V3.6C3 3.26863 3.26863 3 3.6 3H9.4C9.73137 3 10 3.26863 10 3.6V9.4C10 9.73137 9.73137 10 9.4 10H3.6C3.26863 10 3 9.73137 3 9.4Z\"></path></svg>", "set:a:System Model": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" aria-hidden=\"true\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z\"></path></svg>", "set:a:Interface": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M2 19V5C2 3.89543 2.89543 3 4 3H20C21.1046 3 22 3.89543 22 5V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z\"></path><path d=\"M2 7L22 7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M5 5.01L5.01 4.99889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 5.01L8.01 4.99889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M11 5.01L11.01 4.99889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Analytics": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M16 16L16 8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 16L12 11\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 16L8 13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z\"></path></svg>", "set:a:Database": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path d=\"M5 12V18C5 18 5 21 12 21C19 21 19 18 19 18V12\"></path><path d=\"M5 6V12C5 12 5 15 12 15C19 15 19 12 19 12V6\"></path><path d=\"M12 3C19 3 19 6 19 6C19 6 19 9 12 9C5 9 5 6 5 6C5 6 5 3 12 3Z\"></path></svg>", "set:a:Connections": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M8 15.4V8.6C8 8.26863 8.26863 8 8.6 8H15.4C15.7314 8 16 8.26863 16 8.6V15.4C16 15.7314 15.7314 16 15.4 16H8.6C8.26863 16 8 15.7314 8 15.4Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 4.6V19.4C20 19.7314 19.7314 20 19.4 20H4.6C4.26863 20 4 19.7314 4 19.4V4.6C4 4.26863 4.26863 4 4.6 4H19.4C19.7314 4 20 4.26863 20 4.6Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17 4V2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 4V2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 4V2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M7 20V22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 20V22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17 20V22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 17H22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 12H22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20 7H22\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 17H2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 12H2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 7H2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Models": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" aria-hidden=\"true\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M13.084 17.204 12 21l-1.084-3.796a6 6 0 0 0-4.12-4.12L3 12l3.796-1.084a6 6 0 0 0 4.12-4.12L12 3l1.084 3.796a6 6 0 0 0 4.12 4.12L21 12l-3.796 1.084a6 6 0 0 0-4.12 4.12Z\"></path></svg>", "set:a:Subagents": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M1 20V19C1 15.134 4.13401 12 8 12V12C11.866 12 15 15.134 15 19V20\" stroke-linecap=\"round\"></path><path d=\"M13 14V14C13 11.2386 15.2386 9 18 9V9C20.7614 9 23 11.2386 23 14V14.5\" stroke-linecap=\"round\"></path><path d=\"M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M18 9C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Integrations": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M4 14V18.4C4 18.7314 4.26863 19 4.6 19H10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 14V18.4C19 18.7314 18.7314 19 18.4 19H14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 5H18.4C18.7314 5 19 5.26863 19 5.6V10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 10V5.6C4 5.26863 4.26863 5 4.6 5H10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 19V20C14 21.1046 13.1046 22 12 22C10.8954 22 10 21.1046 10 20V19\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4 10H5C6.10457 10 7 10.8954 7 12C7 13.1046 6.10457 14 5 14H4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 10H20C21.1046 10 22 10.8954 22 12C22 13.1046 21.1046 14 20 14H19\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M14 5V4C14 2.89543 13.1046 2 12 2C10.8954 2 10 2.89543 10 4V5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Documents": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M4 21.4V2.6C4 2.26863 4.26863 2 4.6 2H16.2515C16.4106 2 16.5632 2.06321 16.6757 2.17574L19.8243 5.32426C19.9368 5.43679 20 5.5894 20 5.74853V21.4C20 21.7314 19.7314 22 19.4 22H4.6C4.26863 22 4 21.7314 4 21.4Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 10L16 10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 18L16 18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M8 14L12 14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 2V5.4C16 5.73137 16.2686 6 16.6 6H20\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Web Search": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2.5 12.5L8 14.5L7 18L8 21\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M17 20.5L16.5 18L14 17V13.5L17 12.5L21.5 13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M19 5.5L18.5 7L15 7.5V10.5L17.5 9.5H19.5L21.5 10.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2.5 10.5L5 8.5L7.5 8L9.5 5L8.5 3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Images & Videos": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M3 16L10 13L21 18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M16 10C14.8954 10 14 9.10457 14 8C14 6.89543 14.8954 6 16 6C17.1046 6 18 6.89543 18 8C18 9.10457 17.1046 10 16 10Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Audio": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><path d=\"M1 13.8571V10.1429C1 9.03829 1.89543 8.14286 3 8.14286H5.9C6.09569 8.14286 6.28708 8.08544 6.45046 7.97772L12.4495 4.02228C13.1144 3.5839 14 4.06075 14 4.85714V19.1429C14 19.9392 13.1144 20.4161 12.4495 19.9777L6.45046 16.0223C6.28708 15.9146 6.09569 15.8571 5.9 15.8571H3C1.89543 15.8571 1 14.9617 1 13.8571Z\"></path><path d=\"M17.5 7.5C17.5 7.5 19 9 19 11.5C19 14 17.5 15.5 17.5 15.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M20.5 4.5C20.5 4.5 23 7 23 11.5C23 16 20.5 18.5 20.5 18.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Functions": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" class=\"size-3.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5\"></path></svg>", "set:a:Code Execution": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" aria-hidden=\"true\" stroke-width=\"2\" class=\"size-3.5\"><path d=\"M13 16H18\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M6 8L10 12L6 16\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M2 18V6C2 4.89543 2.89543 4 4 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Pipelines": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" class=\"size-3.5\" stroke-width=\"2\"><rect width=\"7\" height=\"5\" rx=\"0.6\" transform=\"matrix(0 -1 -1 0 22 21)\"></rect><rect width=\"7\" height=\"5\" rx=\"0.6\" transform=\"matrix(0 -1 -1 0 7 15.5)\"></rect><rect width=\"7\" height=\"5\" rx=\"0.6\" transform=\"matrix(0 -1 -1 0 22 10)\"></rect><path d=\"M17 17.5H13.5C12.3954 17.5 11.5 16.6046 11.5 15.5V8.5C11.5 7.39543 12.3954 6.5 13.5 6.5H17\"></path><path d=\"M11.5 12H7\"></path></svg>", "set:p:About": "<svg aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\" stroke-width=\"2\"><path d=\"M12 11.5V16.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 7.51L12.01 7.49889\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "set:a:Themes": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"size-3.5\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z\"></path></svg>"};

  const SVG = {
    // Sidebar/icons/EditPencil.svelte — sidebar "New Chat"
    editPencil: icon(['M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942']),
    // Sidebar/icons/Search.svelte
    search: icon(['M17 17L21 21', 'M3 11C3 15.4183 6.58172 19 11 19C13.213 19 15.2161 18.1015 16.6644 16.6493C18.1077 15.2022 19 13.2053 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11Z']),
    // Sidebar/icons/Notes.svelte
    notes: icon(['M4 19V5C4 3.89543 4.89543 3 6 3H19.4C19.7314 3 20 3.26863 20 3.6V16.7143', 'M6 17L20 17', 'M6 21L20 21', 'M6 21C4.89543 21 4 20.1046 4 19C4 17.8954 4.89543 17 6 17', 'M9 7L15 7']),
    // Sidebar/icons/Workspace.svelte
    workspace: icon(['M13.9922 17H16.9922M19.9922 17H16.9922M16.9922 17V14M16.9922 17V20', 'M4 9.4V4.6C4 4.26863 4.26863 4 4.6 4H9.4C9.73137 4 10 4.26863 10 4.6V9.4C10 9.73137 9.73137 10 9.4 10H4.6C4.26863 10 4 9.73137 4 9.4Z', 'M4 19.4V14.6C4 14.2686 4.26863 14 4.6 14H9.4C9.73137 14 10 14.2686 10 14.6V19.4C10 19.7314 9.73137 20 9.4 20H4.6C4.26863 20 4 19.7314 4 19.4Z', 'M14 9.4V4.6C14 4.26863 14.2686 4 14.6 4H19.4C19.7314 4 20 4.26863 20 4.6V9.4C20 9.73137 19.7314 10 19.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z']),
    // Sidebar/icons/Code.svelte — "Playground"
    code: icon(['M13.5 6L10 18.5', 'M6.5 8.5L3 12L6.5 15.5', 'M17.5 8.5L21 12L17.5 15.5']),
    // Sidebar/icons/Plus.svelte — section "add" affordance
    plus: icon(['M6 12H12M18 12H12M12 12V6M12 12V18']),
    // Sidebar/icons/ChevronRight.svelte — "Pinned" disclosure
    chevron: icon(['M9 6L15 12L9 18']),
    // icons/ChevronDown.svelte — the model selector's trigger caret
    chevronDown: icon(['m19.5 8.25-7.5 7.5-7.5-7.5'], { strokeWidth: '2.5' }),
    // icons/Sidebar.svelte — sidebar collapse toggle
    panel: icon(['M19 21L5 21C3.89543 21 3 20.1046 3 19L3 5C3 3.89543 3.89543 3 5 3L19 3C20.1046 3 21 3.89543 21 5L21 19C21 20.1046 20.1046 21 19 21Z', 'M9.5 21V3', 'M5.5 10L7.25 12L5.5 14']),
    // icons/EllipsisHorizontal.svelte
    // InputMenu.svelte on dev: Capture, Attachments and Capture Audio
    captureFrame: icon(['M3.75 8.25V6a2.25 2.25 0 0 1 2.25-2.25h2.25M15.75 3.75H18A2.25 2.25 0 0 1 20.25 6v2.25M20.25 15.75V18A2.25 2.25 0 0 1 18 20.25h-2.25M8.25 20.25H6A2.25 2.25 0 0 1 3.75 18v-2.25', '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"></circle>']),
    attachments: icon(['M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75']),
    captureAudio: icon(['M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59']),
    // IntegrationsMenu.svelte: the Tools page's settings gear (Cog6)
    cog6: icon(['M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z']),
    // layout/InboxPanel.svelte: Notifications, beside the sidebar toggle
    bell: icon(['M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0']),
    // chat/Tabs.svelte: the tab's chat glyph and New tab, both 14px
    tabChat: icon(['M8 10L12 10L16 10', 'M8 14L10 14L12 14', 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z']),
    tabPlus: icon(['M6 12H12M18 12H12M12 12V6M12 12V18']),
    // the tab bar's Status and Split screen buttons, at stroke-width 1
    status: icon(['<circle cx="5" cy="6.5" r="1.25"></circle>', '<circle cx="5" cy="12" r="1.25"></circle>', '<circle cx="5" cy="17.5" r="1.25"></circle>', 'M10 6.5h10M10 12h10M10 17.5h10'], { strokeWidth: '1' }),
    split: icon(['<rect x="4" y="4" width="16" height="16" rx="1.5"></rect>', 'M12 20V4'], { strokeWidth: '1' }),
    // MessageInput.svelte: Model controls, at stroke-width 1.5
    knobsInput: icon(['M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75']),
    // CodeBlock.svelte: Collapse's chevron pair
    collapse: icon(['M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9']),
    dots: icon(['M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z']),
    // icons/Knobs.svelte — the navbar's Chat Controls button
    knobs: icon(['M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75'], { strokeWidth: '1' }),
    // icons/ChatPlus.svelte — mobile navbar "New Chat"
    chatPlus: icon(['M9 12H12M15 12H12M12 12V9M12 12V15', 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z']),
    // icons/ChatBubbleDotted.svelte — Temporary Chat (dashes are part of the glyph)
    chatBubbleDotted: icon(['<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.5 3.5"></path>']),
    // icons/Bolt.svelte — the "Suggested" marker on the chat placeholder
    bolt: icon(['m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z']),
    // icons/PlusAlt.svelte — input bar "More"
    plusAlt: icon(['M6 12H12M18 12H12M12 12V6M12 12V18']),
    // icons/Component.svelte — input bar "Integrations"
    component: icon(['M5.21173 15.1113L2.52473 12.4243C2.29041 12.1899 2.29041 11.8101 2.52473 11.5757L5.21173 8.88873C5.44605 8.65442 5.82595 8.65442 6.06026 8.88873L8.74727 11.5757C8.98158 11.8101 8.98158 12.1899 8.74727 12.4243L6.06026 15.1113C5.82595 15.3456 5.44605 15.3456 5.21173 15.1113Z', 'M11.5757 21.475L8.88874 18.788C8.65443 18.5537 8.65443 18.1738 8.88874 17.9395L11.5757 15.2525C11.8101 15.0182 12.19 15.0182 12.4243 15.2525L15.1113 17.9395C15.3456 18.1738 15.3456 18.5537 15.1113 18.788L12.4243 21.475C12.19 21.7094 11.8101 21.7094 11.5757 21.475Z', 'M11.5757 8.7475L8.88874 6.06049C8.65443 5.82618 8.65443 5.44628 8.88874 5.21197L11.5757 2.52496C11.8101 2.29065 12.19 2.29065 12.4243 2.52496L15.1113 5.21197C15.3456 5.44628 15.3456 5.82618 15.1113 6.06049L12.4243 8.7475C12.19 8.98181 11.8101 8.98181 11.5757 8.7475Z', 'M17.9396 15.1113L15.2526 12.4243C15.0183 12.1899 15.0183 11.8101 15.2526 11.5757L17.9396 8.88873C18.174 8.65442 18.5539 8.65442 18.7882 8.88873L21.4752 11.5757C21.7095 11.8101 21.7095 12.1899 21.4752 12.4243L18.7882 15.1113C18.5539 15.3456 18.174 15.3456 17.9396 15.1113Z']),
    // icons/Mic.svelte — "Dictate"
    mic: icon(['<rect x="9" y="2" width="6" height="12" rx="3" />', 'M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m0 0H9m3 0h3']),
    // icons/Voice.svelte — the filled circle button shown while the input is empty
    voice: icon(['M12 4L12 20', 'M8 9L8 15', 'M20 10L20 14', 'M4 10L4 14', 'M16 7L16 17'], { strokeWidth: '2.5' }),
    // Sidebar/icons/MoreHorizontal.svelte — the per-chat menu trigger
    moreHorizontal: icon([
      'M20 12.5C20.2761 12.5 20.5 12.2761 20.5 12C20.5 11.7239 20.2761 11.5 20 11.5C19.7239 11.5 19.5 11.7239 19.5 12C19.5 12.2761 19.7239 12.5 20 12.5Z',
      'M12 12.5C12.2761 12.5 12.5 12.2761 12.5 12C12.5 11.7239 12.2761 11.5 12 11.5C11.7239 11.5 11.5 11.7239 11.5 12C11.5 12.2761 11.7239 12.5 12 12.5Z',
      'M4 12.5C4.27614 12.5 4.5 12.2761 4.5 12C4.5 11.7239 4.27614 11.5 4 11.5C3.72386 11.5 3.5 11.7239 3.5 12C3.5 12.2761 3.72386 12.5 4 12.5Z',
    ], { fill: 'currentColor', strokeWidth: '2' }),
    // The input bar's menus (InputMenu.svelte, IntegrationsMenu.svelte,
    // ModelSelector/Selector.svelte) and their icons/*.svelte glyphs
    clip: icon(['M21.4383 11.6622L12.2483 20.8522C11.1225 21.9781 9.59552 22.6106 8.00334 22.6106C6.41115 22.6106 4.88418 21.9781 3.75834 20.8522C2.63249 19.7264 2 18.1994 2 16.6072C2 15.015 2.63249 13.4881 3.75834 12.3622L12.9483 3.17222C13.6989 2.42166 14.7169 2 15.7783 2C16.8398 2 17.8578 2.42166 18.6083 3.17222C19.3589 3.92279 19.7806 4.94077 19.7806 6.00222C19.7806 7.06368 19.3589 8.08166 18.6083 8.83222L9.40834 18.0222C9.03306 18.3975 8.52406 18.6083 7.99334 18.6083C7.46261 18.6083 6.95362 18.3975 6.57834 18.0222C6.20306 17.6469 5.99222 17.138 5.99222 16.6072C5.99222 16.0765 6.20306 15.5675 6.57834 15.1922L15.0683 6.71222']),
    camera: icon(['M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z', 'M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z']),
    globeAlt: icon(['M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418']),
    documentArrowUp: icon(['M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z']),
    pageEdit: icon(['M20 12V5.74853C20 5.5894 19.9368 5.43679 19.8243 5.32426L16.6757 2.17574C16.5632 2.06321 16.4106 2 16.2515 2H4.6C4.26863 2 4 2.26863 4 2.6V21.4C4 21.7314 4.26863 22 4.6 22H11', 'M8 10H16M8 6H12M8 14H11', 'M17.9541 16.9394L18.9541 15.9394C19.392 15.5015 20.102 15.5015 20.5399 15.9394V15.9394C20.9778 16.3773 20.9778 17.0873 20.5399 17.5252L19.5399 18.5252M17.9541 16.9394L14.963 19.9305C14.8131 20.0804 14.7147 20.2741 14.6821 20.4835L14.4394 22.0399L15.9957 21.7973C16.2052 21.7646 16.3988 21.6662 16.5487 21.5163L19.5399 18.5252M17.9541 16.9394L19.5399 18.5252', 'M16 2V5.4C16 5.73137 16.2686 6 16.6 6H20']),
    database: icon(['M5 12V18C5 18 5 21 12 21C19 21 19 18 19 18V12', 'M5 6V12C5 12 5 15 12 15C19 15 19 12 19 12V6', 'M12 3C19 3 19 6 19 6C19 6 19 9 12 9C5 9 5 6 5 6C5 6 5 3 12 3Z']),
    clockRotateRight: icon(['M12 6L12 12L18 12', 'M21.8883 10.5C21.1645 5.68874 17.013 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C16.1006 22 19.6248 19.5318 21.1679 16', 'M17 16H21.4C21.7314 16 22 16.2686 22 16.6V21']),
    chevronRightAlt: icon(['m8.25 4.5 7.5 7.5-7.5 7.5']),
    chevronLeft: icon(['M15.75 19.5 8.25 12l7.5-7.5']),
    wrench: icon(['M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z', 'M4.867 19.125h.008v.008h-.008v-.008Z']),
    searchAlt: icon(['m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z'], { strokeWidth: '2' }),
    photo: icon(['M21 7.6V20.4C21 20.7314 20.7314 21 20.4 21H7.6C7.26863 21 7 20.7314 7 20.4V7.6C7 7.26863 7.26863 7 7.6 7H20.4C20.7314 7 21 7.26863 21 7.6Z', 'M18 4H4.6C4.26863 4 4 4.26863 4 4.6V18', 'M7 16.8L12.4444 15L21 18', 'M16.5 13C15.6716 13 15 12.3284 15 11.5C15 10.6716 15.6716 10 16.5 10C17.3284 10 18 10.6716 18 11.5C18 12.3284 17.3284 13 16.5 13Z']),
    terminal: icon(['M13 16H18', 'M6 8L10 12L6 16', 'M2 18V6C2 4.89543 2.89543 4 4 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18Z'], { strokeWidth: '1.75' }),
    check: icon(['m4.5 12.75 6 6 9-13.5']),
    keyframes: icon(['M13.8476 13.317L9.50515 18.2798C8.70833 19.1905 7.29167 19.1905 6.49485 18.2798L2.15238 13.317C1.49259 12.563 1.49259 11.437 2.15238 10.683L6.49485 5.72018C7.29167 4.80952 8.70833 4.80952 9.50515 5.72017L13.8476 10.683C14.5074 11.437 14.5074 12.563 13.8476 13.317Z', 'M13 19L17.8844 13.3016C18.5263 12.5526 18.5263 11.4474 17.8844 10.6984L13 5', 'M17 19L21.8844 13.3016C22.5263 12.5526 22.5263 11.4474 21.8844 10.6984L17 5'], { strokeWidth: '2' }),
    documentPage: icon(['M4 21.4V2.6C4 2.26863 4.26863 2 4.6 2H16.2515C16.4106 2 16.5632 2.06321 16.6757 2.17574L19.8243 5.32426C19.9368 5.43679 20 5.5894 20 5.74853V21.4C20 21.7314 19.7314 22 19.4 22H4.6C4.26863 22 4 21.7314 4 21.4Z', 'M8 10L16 10', 'M8 18L16 18', 'M8 14L12 14', 'M16 2V5.4C16 5.73137 16.2686 6 16.6 6H20']),
    // The feature pills draw their icons a little heavier (MessageInput.svelte)
    globePill: icon(['M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418'], { strokeWidth: '1.75' }),
    photoPill: icon(['M21 7.6V20.4C21 20.7314 20.7314 21 20.4 21H7.6C7.26863 21 7 20.7314 7 20.4V7.6C7 7.26863 7.26863 7 7.6 7H20.4C20.7314 7 21 7.26863 21 7.6Z', 'M18 4H4.6C4.26863 4 4 4.26863 4 4.6V18', 'M7 16.8L12.4444 15L21 18', 'M16.5 13C15.6716 13 15 12.3284 15 11.5C15 10.6716 15.6716 10 16.5 10C17.3284 10 18 10.6716 18 11.5C18 12.3284 17.3284 13 16.5 13Z'], { strokeWidth: '1.75' }),
    terminalPill: icon(['M13 16H18', 'M6 8L10 12L6 16', 'M2 18V6C2 4.89543 2.89543 4 4 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18Z'], { strokeWidth: '2' }),
    wrenchPill: icon(['M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z', 'M4.867 19.125h.008v.008h-.008v-.008Z'], { strokeWidth: '1.75' }),
    // Navbar: Temporary Chat on (ChatBubbleDottedChecked), the placeholder's
    // EyeSlash, and Chat Controls' collapsible chevrons and close button
    chatBubbleDottedChecked: icon(['M8 12L11 15L16 10', '<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.5 3.5"></path>']),
    eyeSlash: icon(['M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88'], { strokeWidth: '2' }),
    chevronUpSm: icon(['m4.5 15.75 7.5-7.5 7.5 7.5'], { strokeWidth: '2' }),
    chevronDownSm: icon(['m19.5 8.25-7.5 7.5-7.5-7.5'], { strokeWidth: '2' }),
    chevronRightSm: icon(['m8.25 4.5 7.5 7.5-7.5 7.5'], { strokeWidth: '2' }),
    chevronRightBold: icon(['m8.25 4.5 7.5 7.5-7.5 7.5'], { strokeWidth: '3' }),
    close: icon(['M6 18 18 6M6 6l12 12']),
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
    cog: icon(['M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z', 'M15 12a3 3 0 11-6 0 3 3 0 016 0z']),
    logOut: icon(['M12 12H19M19 12L16 15M19 12L16 9', 'M19 6V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V18']),
    emojiFace: icon(['M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22Z', 'M16.5 14.5C16.5 14.5 15 16.5 12 16.5C9 16.5 7.5 14.5 7.5 14.5', '<path fill="currentColor" d="M15.5 9C15.2239 9 15 8.77614 15 8.5C15 8.22386 15.2239 8 15.5 8C15.7761 8 16 8.22386 16 8.5C16 8.77614 15.7761 9 15.5 9Z"/>', '<path fill="currentColor" d="M8.5 9C8.22386 9 8 8.77614 8 8.5C8 8.22386 8.22386 8 8.5 8C8.77614 8 9 8.22386 9 8.5C9 8.77614 8.77614 9 8.5 9Z"/>']),
    user: icon(['M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20', 'M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z']),
    // Channels: Hashtag, Lock, and the message toolbar's icons
    hashtag: icon(['M10 3L6 21', 'M20.5 16H2.5', 'M22 7H4', 'M18 3L14 21']),
    lock: icon(['M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8'], { strokeWidth: '1.7' }),
    faceSmile: icon(['M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z']),
    arrowUpLeftAlt: icon(['M10.25 4.75L6.75 8.25L10.25 11.75', 'M6.75 8.25L12.75 8.25C14.9591 8.25 16.75 10.0409 16.75 12.25V19.25']),
    chatBubbleEllipsis: icon(['M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z']),
    pencil: icon(['M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125']),
    garbageBin: icon(['M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0']),
    // channel/MessageInput.svelte's inline 20- and 16-unit filled glyphs
    plusSolid: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z"/></svg>',
    micSolid: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z"/><path d="M5.5 9.643a.75.75 0 00-1.5 0V10c0 3.06 2.29 5.585 5.25 5.954V17.5h-1.5a.75.75 0 000 1.5h4.5a.75.75 0 000-1.5h-1.5v-1.546A6.001 6.001 0 0016 10v-.357a.75.75 0 00-1.5 0V10a4.5 4.5 0 01-9 0v-.357z"/></svg>',
    arrowUpSolid: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z" clip-rule="evenodd"/></svg>',
    // icons/XMark.svelte: a 20-unit filled glyph, unlike the stroked set
    xMark: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/></svg>',
  };

  // ResponseMessage.svelte's action row — inline SVGs rather than components,
  // all w-4 h-4 at stroke-width 2.3. Read Aloud uses its idle (unmuted) state.
  // ResponseMessage.svelte and UserMessage.svelte on dev: 24x24 stroke
  // icons at stroke-width 1.5, drawn at size-4 in size-7 p-1.5 buttons
  const ACTION_SVG = {
    edit: icon(['M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942']),
    copy: icon(['M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20Z', 'M15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9']),
    speak: icon(['M1 13.8571V10.1429C1 9.03829 1.89543 8.14286 3 8.14286H5.9C6.09569 8.14286 6.28708 8.08544 6.45046 7.97772L12.4495 4.02228C13.1144 3.5839 14 4.06075 14 4.85714V19.1429C14 19.9392 13.1144 20.4161 12.4495 19.9777L6.45046 16.0223C6.28708 15.9146 6.09569 15.8571 5.9 15.8571H3C1.89543 15.8571 1 14.9617 1 13.8571Z', 'M17.5 7.5C17.5 7.5 19 9 19 11.5C19 14 17.5 15.5 17.5 15.5', 'M20.5 4.5C20.5 4.5 23 7 23 11.5C23 16 20.5 18.5 20.5 18.5']),
    info: icon(['M12 11.5V16.5', 'M12 7.51L12.01 7.49889', 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z']),
    fork: icon(['M17 7C18.1046 7 19 6.10457 19 5C19 3.89543 18.1046 3 17 3C15.8954 3 15 3.89543 15 5C15 6.10457 15.8954 7 17 7Z', 'M7 7C8.10457 7 9 6.10457 9 5C9 3.89543 8.10457 3 7 3C5.89543 3 5 3.89543 5 5C5 6.10457 5.89543 7 7 7Z', 'M7 21C8.10457 21 9 20.1046 9 19C9 17.8954 8.10457 17 7 17C5.89543 17 5 17.8954 5 19C5 20.1046 5.89543 21 7 21Z', 'M7 7V17', 'M17 7V8C17 10.5 15 11 15 11L9 13C9 13 7 13.5 7 16V17']),
    thumbUp: icon(['M16.4724 20H4.1C3.76863 20 3.5 19.7314 3.5 19.4V9.6C3.5 9.26863 3.76863 9 4.1 9H6.86762C7.57015 9 8.22116 8.6314 8.5826 8.02899L11.293 3.51161C11.8779 2.53688 13.2554 2.44422 13.9655 3.33186C14.3002 3.75025 14.4081 4.30635 14.2541 4.81956L13.2317 8.22759C13.1162 8.61256 13.4045 9 13.8064 9H18.3815C19.7002 9 20.658 10.254 20.311 11.5262L18.4019 18.5262C18.1646 19.3964 17.3743 20 16.4724 20Z', 'M7 20L7 9']),
    thumbDown: icon(['M16.4724 3.5H4.1C3.76863 3.5 3.5 3.76863 3.5 4.1V13.9C3.5 14.2314 3.76863 14.5 4.1 14.5H6.86762C7.57015 14.5 8.22116 14.8686 8.5826 15.471L11.293 19.9884C11.8779 20.9631 13.2554 21.0558 13.9655 20.1681C14.3002 19.7497 14.4081 19.1937 14.2541 18.6804L13.2317 15.2724C13.1162 14.8874 13.4045 14.5 13.8064 14.5H18.3815C19.7002 14.5 20.658 13.246 20.311 11.9738L18.4019 4.97376C18.1646 4.10364 17.3743 3.5 16.4724 3.5Z', 'M7 14.5L7 3.5']),
    continueResponse: icon(['M6.90588 4.53682C6.50592 4.2998 6 4.58808 6 5.05299V18.947C6 19.4119 6.50592 19.7002 6.90588 19.4632L18.629 12.5162C19.0211 12.2838 19.0211 11.7162 18.629 11.4838L6.90588 4.53682Z']),
    regenerate: icon(['M21.1679 8C19.6247 4.46819 16.1006 2 11.9999 2C6.81459 2 2.55104 5.94668 2.04932 11', 'M17 8H21.4C21.7314 8 22 7.73137 22 7.4V3', 'M2.88146 16C4.42458 19.5318 7.94874 22 12.0494 22C17.2347 22 21.4983 18.0533 22 13', 'M7.04932 16H2.64932C2.31795 16 2.04932 16.2686 2.04932 16.6V21'], { viewBox: '-2 -2 28 28' }),
    trash: icon(['M20 9L18.005 20.3463C17.8369 21.3026 17.0062 22 16.0353 22H7.96474C6.99379 22 6.1631 21.3026 5.99496 20.3463L4 9', 'M21 6L15.375 6M3 6L8.625 6M8.625 6V4C8.625 2.89543 9.52043 2 10.625 2H13.375C14.4796 2 15.375 2.89543 15.375 4V6M8.625 6L15.375 6']),
    // sibling pager chevrons (ResponseMessage.svelte), size-3.5 at stroke-width 2.5
    prevMsg: icon(['M15.75 19.5 8.25 12l7.5-7.5'], { strokeWidth: '2.5' }),
    nextMsg: icon(['m8.25 4.5 7.5 7.5-7.5 7.5'], { strokeWidth: '2.5' }),
  };


  // Tooltip contents match the upstream <Tooltip content=...> wrappers, which
  // all use placement="bottom" on message action buttons.
  const ACTION_LABELS = {
    edit: 'Edit', copy: 'Copy', speak: 'Read Aloud', fork: 'Fork chat', thumbUp: 'Good Response',
    thumbDown: 'Bad Response', continueResponse: 'Continue Response',
    regenerate: 'Regenerate', trash: 'Delete',
  };
  function actionBtn(k, extraClass) {
    return '<span class="msg-action' + (extraClass || '') + '" data-tip="' + ACTION_LABELS[k] +
      '" data-tip-placement="bottom">' + ACTION_SVG[k] + '</span>';
  }

  const CHAT_MENU = '<span class="chat-actions"><span class="chat-menu-btn" data-tip="More">' + SVG.moreHorizontal + '</span></span>';

  // UserMessage.svelte's Edit + Copy pair (same two glyphs the assistant row
  // uses), plus Delete — which L578 gates on `!isFirstMessage || siblings > 1`,
  // so the opening message of a conversation never carries it.
  function userActions(withDelete) {
    return '<div class="user-actions">' +
      ['edit', 'copy'].map(function (k) { return actionBtn(k); }).join('') +
      (withDelete ? actionBtn('trash', ' delete') : '') +
      '</div>';
  }
  const USER_ACTIONS = userActions(false);
  const USER_ACTIONS_DEL = userActions(true);

  // common/Collapsible.svelte with attributes.type === 'reasoning': the
  // "Thought for X seconds" trigger plus the reasoning body, which the
  // middleware emits as a blockquote. Collapsed by default like upstream
  // ($settings.expandDetails defaults false).
  function thoughtBlock(t) {
    if (!t) return '';
    return '<div class="thought" role="button">Thought for ' + t.seconds + ' seconds' + SVG.chevronDown + '</div>' +
      '<div class="thought-body markdown-prose" hidden><blockquote>' + t.body + '</blockquote></div>';
  }

  // Full message rows in Open WebUI's DOM shape (Message.svelte row >
  // UserMessage/ResponseMessage flex > chat-{role} block). Literal utility
  // class strings ride along so preset CSS written against the app's markup —
  // .user-message .rounded-3xl, [class*="bg-gray-"] — matches here too.
  function userRow(text, notFirst) {
    return (notFirst ? '' : '<div class="msg-date"><time>Today at 9:41 AM</time></div>') +
      '<div class="message-listitem group"><div class="msg user-message group">' +
      '<div class="chat-user w-full min-w-full">' +
      '<div class="bubble-row"><div class="bubble rounded-3xl max-w-[90%] px-4 py-1.5 bg-base-50 dark:bg-base-850"><div class="markdown-prose">' + text + '</div></div></div>' +
      userActions(!!notFirst) +
      '</div></div></div>';
  }
  // Sibling pager (ResponseMessage.svelte ~L900-995): chevron buttons around
  // a tracking-widest "i/n" count, leading the action row of each variant.
  function branchPager(i, n) {
    return '<div class="branch-pager">' +
      '<span class="branch-nav branch-prev">' + ACTION_SVG.prevMsg + '</span>' +
      '<span class="branch-count">' + (i + 1) + '/' + n + '</span>' +
      '<span class="branch-nav branch-next">' + ACTION_SVG.nextMsg + '</span>' +
      '</div>';
  }

  // A response with regenerated variants. Each variant carries its own stats
  // line, reasoning, body, actions (with per-variant Generation Info) and
  // follow-ups; only the first is visible until the pager switches.
  function aiRowMulti(variants) {
    var n = variants.length;
    return '<div class="message-listitem group"><div class="msg">' +
      '<div class="ai-avatar"><img src="' + LOGO + '" alt=""></div>' +
      '<div class="ai-col flex-auto w-0 pl-1 relative">' +
      '<div class="ai-model">Preview Model</div>' +
      '<div class="branches">' +
      variants.map(function (v, i) {
        return '<div class="branch' + (i === 0 ? ' active' : '') + '">' +
          '<div class="ai-stats">' + v.stats + '</div>' +
          '<div class="chat-assistant w-full min-w-full">' +
          thoughtBlock(v.thought) +
          '<div class="markdown-prose">' + v.body + '</div>' +
          msgActions(v.stats, n > 1 ? branchPager(i, n) : '') +
          followUps(v.fups || null) +
          '</div></div>';
      }).join('') +
      '</div></div></div></div>';
  }
  function aiRow(stats, body, fups, t) {
    return aiRowMulti([{ stats: stats, body: body, fups: fups, thought: t }]);
  }

  // FollowUps.svelte — hairline-separated rows under a "Follow up" heading
  function followUps(items) {
    if (!items || !items.length) return '';
    return '<div class="followups-wrap"><div class="followups">' +
      '<div class="followups-title">Follow up</div><div class="followups-list">' +
      items.map(function (q, i) {
        return '<div class="followup" data-tip="' + q + '">' + q + '</div>' + (i < items.length - 1 ? '<hr>' : '');
      }).join('') +
      '</div></div></div>';
  }

  // The row Open WebUI renders under a finished assistant reply, in source order.
  function statsTip(stats) {
    return String(stats || '').split(' | ').join('\n');
  }

  function msgActions(stats, pagerHtml) {
    return '<div class="msg-actions">' + (pagerHtml || '') +
      ['edit', 'copy', 'speak'].map(function (k) { return actionBtn(k); }).join('') +
      '<span class="msg-action" data-tip="' + esc(statsTip(stats)) + '" data-tip-placement="bottom">' + ACTION_SVG.info + '</span>' +
      actionBtn('fork') +
      ['thumbUp', 'thumbDown', 'continueResponse', 'regenerate'].map(function (k) { return actionBtn(k); }).join('') +
      '</div>';
  }
  // Template for the in-iframe script: it swaps the placeholder for each
  // message's own stats when building rows on chat switch.
  const MSG_ACTIONS_TPL = msgActions('__TDP_STATS__');

  // What Preview Model answers when a follow-up is clicked, in the order new
  // follow-ups are offered. Every follow-up in the mock chats has an answer.
  // A small highlighter for the mock's code: keywords, strings, numbers,
  // comments and calls, colored as CodeMirror's themes on dev color them.
  // code arrives HTML-escaped, so it is unescaped, split and escaped again.
  const KEYWORDS = new Set(('const let var function return if else for while in of def class import from as await async new this ' +
    'true false null None True False export default yield try except catch finally with lambda pass raise elif not and or is').split(' '));
  function highlight(code, lang) {
    const raw = code.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const e = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const hashComments = /^(python|py|bash|sh|shell|yaml|toml)$/.test(lang);
    const re = /(\/\/.*$|#.*$|\/\*.*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/gm;
    return raw.replace(/[\s\S]*/, (all) => {
      let out = '', last = 0, m;
      re.lastIndex = 0;
      while ((m = re.exec(all))) {
        out += e(all.slice(last, m.index));
        const t = e(m[0]);
        if (m[1] && m[1][0] === '#' && !hashComments) { out += t.slice(0, 1); last = m.index + 1; re.lastIndex = last; continue; }
        if (m[1]) out += '<span class="tok-c">' + t + '</span>';
        else if (m[2]) out += '<span class="tok-s">' + t + '</span>';
        else if (m[3]) out += '<span class="tok-n">' + t + '</span>';
        else if (m[4]) out += KEYWORDS.has(m[4]) ? '<span class="tok-k">' + t + '</span>' : '<span class="tok-f">' + t + '</span>';
        else out += KEYWORDS.has(m[5]) ? '<span class="tok-k">' + t + '</span>' : t;
        last = m.index + m[0].length;
        if (!m[0].length) re.lastIndex++;
      }
      return out + e(all.slice(last));
    });
  }
  const CODE = (lang, code) => '<div class="code-block"><div class="code-block-header"><span class="cb-lang">' + lang + '</span>' +
    '<span class="cb-action">' + SVG.collapse + 'Collapse</span>' + (/^(python|py)$/.test(lang) ? '<span class="cb-action">Run</span>' : '') +
    '<span class="cb-action">Save</span><span class="cb-action">Copy</span></div>' +
    '<div class="cb-editor">' + highlight(code, lang).split('\n').map((line, i) => '<div class="cb-line"><span class="cb-gutter">' + (i + 1) + '</span><span class="cb-text">' + (line || ' ') + '</span></div>').join('') + '</div></div>';
  const MOCK_REPLIES = [
    ['How do I import one of these presets into my instance?',
      '<p>Three ways, all from the designer in Open WebUI:</p><ul>' +
      '<li><b>Install on my Open WebUI</b> on any gallery preset opens your designer with the import ready. Nothing installs until you confirm it.</li>' +
      '<li>Download the preset and drop the file anywhere on the designer.</li>' +
      '<li>Paste a preset\'s address into its tab\'s <b>Import</b> dialog and choose <b>Load URL</b>.</li></ul>' +
      '<p>A theme with a Canvas FX script asks before it runs, since the script runs for everyone who sees the theme.</p>'],
    ['Which presets look best with structural transparency enabled?',
      '<p>The ones with something behind the interface to show: a Canvas FX animation or a gradient. Turning either on brings in the structural layer, which makes the layout containers see-through so the background reaches the chat.</p>' +
      '<p>Dark, low-chroma palettes carry it best, because text stays readable over a busy background. The designer&rsquo;s <b>Surfaces</b> tab sets how much of it shows through the sidebar and the menus.</p>'],
    ['Can I combine a Canvas FX script with a gradient background?',
      '<p>Yes. Each mode has its own gradient and its own Canvas FX, and both can be on. The gradient paints the page, and the animation draws on a canvas above it.</p>' +
      '<p>A script that clears its canvas each frame, rather than filling it, lets the gradient show through between its shapes. One that paints a full background covers it.</p>'],
    ['Can Dark and Light have different palettes?',
      '<p>Yes. Each mode has its own hue, chroma and lightness, and its own background. A palette that glows in the dark is often too strong on white, so Light usually wants less chroma.</p>' +
      '<p>In the Studio, switch off <b>Same palette in both modes</b> and design them one by one.</p>'],
    ['Do regenerated responses keep the same theme variables?',
      '<p>They do. The theme lives on the page, not in a message: every response, regenerated or not, reads the same <code>--color-gray-*</code> variables. Switch branches with the pager and nothing changes but the text.</p>'],
    ['Which mode should I preview first for a new preset?',
      '<p>The one most of your users use. On most instances that\'s Dark, so start there, then check Light: a palette that looks right in the dark can wash out text once the surfaces turn pale.</p>'],
    ['Why OKLCH instead of HSL for the ramp?',
      '<p>In OKLCH, equal steps of lightness look equal. In HSL a yellow and a blue at the same lightness look nothing alike, so a ramp built on it jumps in brightness as the hue moves.</p>' +
      '<p>Open WebUI\'s own grays are OKLCH too, so a ramp at the default hue and chroma matches them exactly, and every hue you pick keeps the same contrast between steps.</p>'],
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
      CODE('javascript', 'self.onmessage = (e) =&gt; {\n  if (e.data.type === \'context\') grow(e.data.estimatedTokens);\n};') +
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
      '<p>The layout containers: the app\'s wrapper, the main area, and the gray panels inside them. Menus, dialogs and dropdowns sit outside those, so they keep their backgrounds, and the sign-in card stays solid.</p>' +
      '<p>Buttons, inputs and labels keep theirs too, so controls stay visible over any background.</p>'],
    ['How do I keep code blocks readable over an effect?',
      '<p>Give them a background of their own in the theme\'s custom CSS, a little lighter than the chat:</p>' +
      CODE('css', '.prose pre {\n  background: color-mix(in srgb, var(--color-base-900) 85%, transparent);\n}') +
      '<p>The effect still shows around them, and the code reads on a calm surface.</p>'],
    ['Does the frosted sidebar cost much performance?',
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
  ].map(([q, body]) => ({ q, body }));

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function buildMockSrcdoc(opts) {
    // opts: { modeKey, vars, customCSS, transparent }
    // Layout metrics mirror Open WebUI's components: 245px sidebar
    // (stores/index.ts), 13px sidebar rows, text-xs time-range labels,
    // max-w-3xl chat column, 0.9375rem prose (markdown-prose), size-7
    // rounded-2xl avatars, rounded-3xl gray-850 user bubbles, and the
    // translucent shadowed rounded-3xl input shell (MessageInput.svelte).
    const isLight = opts.modeKey === 'light';
    const safeCSS = String(opts.customCSS || '').replace(/<\//g, '<\\/');
    const htmlClass = isLight ? 'light' : 'dark';
    const varsOut = Object.assign({}, opts.vars);
    // A theme from before the base scale (only --color-gray-*) still paints
    // its steps
    STEPS.forEach((step) => { if (!varsOut[`--app-base-${step}`] && varsOut[`--color-gray-${step}`]) varsOut[`--app-base-${step}`] = varsOut[`--color-gray-${step}`]; });
    const varLines = Object.entries(varsOut).filter(([k]) => !/^--color-gray-\d+$/.test(k)).map(([k, v]) => `  ${k}: ${v};`).join('\n');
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
    const codeBg = isLight ? 'var(--color-base-50)' : 'var(--color-base-800)';
    const itemHover = isLight ? 'var(--color-base-50)' : 'var(--color-base-900)';
    const navHover = isLight
      ? 'color-mix(in srgb, var(--color-base-50) 40%, transparent)'
      : 'color-mix(in srgb, var(--color-base-800) 40%, transparent)';
    const activeItem = isLight ? 'rgb(0 0 0 / 0.035)' : 'rgb(255 255 255 / 0.045)';
    const iconHover = isLight ? 'var(--color-base-100)' : 'var(--color-base-800)';
    const ghostHover = isLight ? 'rgb(0 0 0 / 0.05)' : 'rgb(255 255 255 / 0.05)';
    // Chat prose follows the theme on dev (tailwind.css's .prose block):
    // body base-700, or base-300 inverted in dark modes; bold, links and
    // headings base-900, or base-0 inverted
    const proseText = isLight ? 'var(--color-base-700)' : 'var(--color-base-300)';
    const proseBold = isLight ? 'var(--color-base-900)' : 'var(--color-base-0)';
    const ageText = isLight ? 'var(--color-base-400)' : 'var(--color-base-500)';
    // CodeBlock.svelte: the header and the editor are bg-base-0 dark:bg-base-1000
    const codeBlockBg = isLight ? 'var(--color-base-0)' : 'var(--color-base-1000)';
    // MessageInput.svelte: bg-base-0/80, dark a 55% mix of base-850 into
    // base-900 at 90%, with border-base-200/60 dark:border-base-800/40
    const inputBg = isLight
      ? 'color-mix(in oklab, var(--color-base-0) 80%, transparent)'
      : 'color-mix(in oklab, color-mix(in oklab, var(--color-base-850) 55%, var(--color-base-900)) 90%, transparent)';
    const inputBorder = isLight
      ? 'color-mix(in oklab, var(--color-base-200) 60%, transparent)'
      : 'color-mix(in oklab, var(--color-base-800) 40%, transparent)';

    const hasInnerFx = !!(opts.canvasScript || opts.gradient);
    const effectsOn = opts.transparent || hasInnerFx;
    const sidebarOverFx = opts.gradient ? opts.gradient.sidebar : `color-mix(in srgb, ${sidebarBg} 72%, transparent)`;
    const structural = effectsOn
      ? `
  ${opts.transparent ? 'body { background: transparent !important; }' : ''}
  .app, main, nav { background: transparent !important; }
  #sidebar { background: ${sidebarOverFx} !important; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
  #message-input-container { background: color-mix(in srgb, ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'} 72%, transparent) !important; }
  .chat-user .bubble { background: transparent; }`
      : '';
    // In-iframe gradient: body background layers, exactly like the designer's
    // gradient section (emitted before custom CSS so cascade order matches)
    const g = opts.gradient;
    const gradientCSS = g
      ? `body { ${g.background ? `background-color: ${g.background} !important;` : ''} background-image: ${g.backgroundImage} !important; background-attachment: fixed !important; ${g.animated ? `animation: tdp-preview-gradient-shift ${g.speed}s ease-in-out infinite;` : ''} }
${g.animated ? GRADIENT_KEYFRAMES : ''}`
      : '';

    return `<!DOCTYPE html>
<html class="${htmlClass}" data-theme="${htmlClass}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
:root {
${varLines}
${baseLines}
}
* { box-sizing: border-box; margin: 0; }
/* --app-text-scale is Open WebUI's UI Scale mechanism (app.css:27-36): the
   Interface-settings slider sets the var and html font-size scales every
   rem-based size. Px-based chrome (sidebar, nav) stays fixed, as upstream. */
:root { --app-text-scale: 1; }
html { font-size: calc(1rem * var(--app-text-scale, 1)); }
html, body { height: 100%; }
body { background: ${bg}; font-family: -apple-system, BlinkMacSystemFont, 'Inter', ui-sans-serif, 'Segoe UI', Roboto, sans-serif; color: ${proseText}; overflow: hidden; font-size: 0.9375rem; -webkit-font-smoothing: antialiased; }
svg { width: 1rem; height: 1rem; flex-shrink: 0; }
.app { display: flex; height: 100vh; position: relative; }

/* Sidebar.svelte: w-[var(--sidebar-width)]=245px, border-e, px-1 rows,
   rounded-xl px-2 py-1.5 nav items, size-4 icons, text-[13px] leading-5.
   Collapsing swaps it for the w-[42px] rail (Sidebar.svelte L806-974); the
   panel itself uses transition:slide{duration:250,axis:'x'}. */
/* Sidebar.svelte on dev: the expanded panel is solid bg-base-50
   dark:bg-base-950, with text-base-700 / base-300 at text-[0.8125rem] */
.sidebar-panel { width: 245px; flex-shrink: 0; background: ${sidebarBg}; border-right: 1px solid ${borderSubtle}; padding: 6px 4px 4px; display: flex; flex-direction: column; overflow: hidden; transition: width 250ms ease, opacity 150ms ease; }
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
.brand { display: flex; align-items: center; gap: 2px; padding: 0 0 6px; color: ${textMain}; }
.brand-dot { width: 2.125rem; height: 2.125rem; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.brand-dot img { width: 1.25rem; height: 1.25rem; border-radius: 50%; object-fit: cover; }
.brand .brand-name { flex: 1; padding: 0 2px; font-size: 0.875rem; font-weight: 400; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brand .panel-icon { width: 1.875rem; height: 1.875rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: ${textMuted}; }
.brand .panel-icon svg { width: 1rem; height: 1rem; }
.brand .brand-bell { width: 1.875rem; height: 1.875rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: ${textMuted}; cursor: pointer; transition: background 0.15s; }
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
/* Section.svelte: text-xs gray-400/gray-500 header with a size-3.5 Plus */
.side-label { font-size: 0.75rem; color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-500)'}; padding: 0.75rem 0.25rem 0.25rem 0.625rem; display: flex; align-items: center; }
.side-label .add { margin-left: auto; color: inherit; }
.side-label .add svg { width: 0.875rem; height: 0.875rem; }
.side-label .add:hover { color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.side-pinned { display: flex; align-items: center; gap: 6px; margin: 0 4px; padding: 6px 8px; border-radius: 12px; color: ${textSoft}; font-size: 0.8125rem; line-height: 1.25rem; }
.side-pinned svg { width: 0.6875rem; height: 0.6875rem; }
.side-pinned:hover { background: ${itemHover}; }
.side-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; scrollbar-width: none; padding-top: 2px; }
.side-scroll::-webkit-scrollbar { display: none; }
.side-user { display: flex; align-items: center; gap: 8px; margin: 0 4px; padding: 6px 8px; border-radius: 12px; color: ${textMain}; font-weight: 400; font-size: 0.8125rem; line-height: 1.25rem; cursor: pointer; transition: background 0.15s; }
.side-user:hover { background: ${navHover}; }
.side-label .add, .side-pinned, .brand .panel-icon, .brand-dot { cursor: pointer; transition: background 0.15s, color 0.15s; }
.avatar { width: 1.375rem; height: 1.375rem; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #ec4899); flex-shrink: 0; }
.avatar.sm { width: 1.25rem; height: 1.25rem; border-radius: 50%; }

main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
/* Navbar.svelte: pt-0.5 pb-1, pl-1.5 pr-1, title text-[15px] gray-700/300,
   size-6 rounded-lg icon buttons, and the -bottom-10 gradient scrim */
/* chat/Tabs.svelte on dev: an h-9 bar (px-1.5 pr-10 gap-1) of h-7
   rounded-lg tabs, bg-base-100/40 dark:bg-base-800/25, text-sm
   base-700 / base-200, each with its chat glyph, a max-w-30 title and a
   size-4 Chat actions button; then New tab, and Status and Split screen
   on the right */
nav { height: 36px; padding: 0 8px 0 6px; display: flex; align-items: center; gap: 4px; color: ${textMain}; position: relative; z-index: 2; flex-shrink: 0; }
.panel-tab-strip { display: flex; align-items: center; gap: 2px; flex: 1; min-width: 0; }
.panel-tab { display: flex; align-items: center; gap: 6px; height: 28px; padding: 0 8px 0 10px; border-radius: 8px; font-size: 0.875rem; white-space: nowrap; flex-shrink: 0; cursor: pointer; background: ${isLight ? 'color-mix(in oklab, var(--color-base-100) 40%, transparent)' : 'color-mix(in oklab, var(--color-base-800) 25%, transparent)'}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.panel-tab .tab-main { display: flex; align-items: center; gap: 6px; min-width: 0; height: 100%; }
.panel-tab .tab-main svg, .tab-new svg { width: 14px; height: 14px; }
.panel-tab .nav-chat-menu { display: flex; align-items: center; justify-content: center; width: 1rem; height: 1rem; border-radius: 4px; color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-400)'}; transition: background 0.1s, color 0.1s; }
.panel-tab .nav-chat-menu:hover { background: ${isLight ? 'var(--color-base-200)' : 'color-mix(in oklab, var(--color-base-0) 10%, transparent)'}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.panel-tab .nav-chat-menu svg { width: 1rem; height: 1rem; }
.tab-new { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0; color: var(--color-base-400); cursor: pointer; transition: color 0.1s; }
.tab-new:hover { color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; }
${opts.transparent ? '' : `nav::before { content: ''; position: absolute; inset: 0 0 -40px 0; background: linear-gradient(to bottom, color-mix(in srgb, ${bg} 90%, transparent), color-mix(in srgb, ${bg} 50%, transparent) 40%, transparent 97%); z-index: -1; pointer-events: none; }`}
#nav-title { max-width: 7.5rem; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
nav .nav-btn { width: 1.5rem; height: 1.5rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; cursor: pointer; transition: background 0.15s, color 0.15s; }
nav .nav-btn svg { width: 1.125rem; height: 1.125rem; }
nav .nav-status svg, nav .nav-split svg { width: 1.25rem; height: 1.25rem; }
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
#messages-container { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; padding: 8px 0 6px; display: flex; flex-direction: column; width: 100%; scrollbar-width: thin; scrollbar-color: ${isLight ? 'var(--color-base-300)' : 'var(--color-base-700)'} transparent; }
/* A reply still streaming has no stats line or actions yet */
.message-listitem.streaming .ai-stats, .message-listitem.streaming .msg-actions { visibility: hidden; }
.tdp-wait { display: inline-flex; gap: 4px; padding: 8px 0; }
.tdp-wait i { width: 6px; height: 6px; border-radius: 9999px; background: currentColor; animation: tdp-typing 1.2s infinite ease-in-out; }
.tdp-wait i:nth-child(2) { animation-delay: 0.15s; }
.tdp-wait i:nth-child(3) { animation-delay: 0.3s; }
#messages-container > .message-listitem { max-width: 58rem; width: 100%; margin: 0 auto 12px; padding: 0 20px; }
/* The gallery's floating .preview-topbar overlays the stage, so the opening
   message has to start below it. The navbar deliberately stays put and sits
   under the bar. Only the first row is offset — the New Chat placeholder
   centres itself and must not be pushed off-centre. The value is measured at
   runtime (the bar wraps on narrow screens); this default covers desktop. */
#messages-container > .message-listitem:first-child, #messages-container > .msg-date:first-child { margin-top: var(--tdp-first-row-offset, 37px); }
/* Row anatomy mirrors the real DOM so preset CSS lands identically:
   Message.svelte row (.message-listitem) > flex wrapper (.msg, with
   UserMessage's .user-message class) > .chat-user / .chat-assistant, which
   upstream sit INSIDE the flex column (UserMessage:168, ResponseMessage:676)
   as w-full min-w-full blocks — not on the outer row. */
.msg { display: flex; width: 100%; }
.chat-user, .chat-assistant { width: 100%; min-width: 100%; }
.bubble-row { display: flex; justify-content: flex-end; padding-bottom: 4px; }
.chat-user .bubble { max-width: 90%; background: ${bubble}; border-radius: 24px; padding: 0.375rem 1rem; font-size: 1rem; line-height: 1.625; color: ${proseText}; }
/* UserMessage.svelte: Edit, Copy and Delete are hover-reveal on dev */
.user-actions { display: flex; align-items: center; justify-content: flex-end; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-500)'}; opacity: 0; transition: opacity 0.15s; }
.message-listitem:hover .user-actions, .user-actions:focus-within { opacity: 1; }
/* ResponseMessage.svelte: only the last reply's actions stay visible */
#messages-container > .message-listitem:not(:last-child) .msg-action { opacity: 0; transition: opacity 0.15s; }
#messages-container > .message-listitem:not(:last-child):hover .msg-action { opacity: 1; }
/* Messages.svelte: the day above the conversation, text-xs base-500 / 400 */
.msg-date { display: flex; justify-content: center; max-width: 58rem; width: 100%; margin: 0 auto 12px; padding: 4px 20px 0; font-size: 0.75rem; font-variant-numeric: tabular-nums; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; user-select: none; }
.ai-avatar { width: 1.75rem; height: 1.75rem; flex-shrink: 0; margin: 2px 8px 0 0; }
.ai-avatar img { width: 100%; height: 100%; border-radius: 16px; object-fit: cover; display: block; }
.ai-col { flex: 1; min-width: 0; padding-left: 4px; }
.ai-model { font-size: 0.90625rem; font-weight: 400; color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; margin-bottom: 1px; line-height: 1.4; }
/* dev shows usage only behind the Info button, never as a line */
.ai-stats { display: none; font-size: 1rem; color: ${textFaint}; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* common/Collapsible.svelte reasoning trigger: w-fit py-1 text-[0.9375rem]
   text-gray-500 hover:text-gray-700 dark:hover:text-gray-300, size-3 chevron
   at stroke-width 2.75; expanded slot content wrapped in mb-1.5 */
.thought { width: fit-content; padding: 4px 0; display: flex; align-items: center; gap: 8px; font-size: 1rem; color: var(--color-base-500); cursor: pointer; transition: color 0.15s; }
.thought:hover { color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-300)'}; }
.thought svg { width: 0.75rem; height: 0.75rem; transform: translateY(1px); transition: transform 0.15s; }
.thought.open svg { transform: translateY(1px) rotate(180deg); }
.thought-body { margin-bottom: 6px; }
.thought-body[hidden] { display: none; }
/* The DOM class in Open WebUI is markdown-prose (app.css:124); "prose" is
   only a Tailwind @apply and never appears as a literal class. Preset CSS
   targeting .prose must miss here exactly as it misses in the app. */
.markdown-prose { font-size: 0.90625rem; line-height: 1.625; color: ${proseText}; }
.markdown-prose p { margin-bottom: 8px; }
.markdown-prose p:last-child { margin-bottom: 0; }
.markdown-prose b { color: ${proseBold}; font-weight: 500; }
.markdown-prose code { background: ${codeBg}; padding: 2px 6px; border-radius: 6px; font-family: ui-monospace, 'JetBrains Mono', monospace; font-size: 0.8em; color: ${textMain}; }
/* CodeBlock.svelte: rounded-2xl border my-0.5, header py-1.5 px-3.5 text-xs */
/* CodeBlock.svelte on dev: a rounded-2xl CodeMirror block whose sticky
   header (py-0.5 px-3.5 text-xs, bg-base-0 dark:bg-base-1000) holds the
   language and Collapse, Run (Python), Save and Copy as h-6 px-2 rounded-lg
   (the block itself: rounded-2xl border-base-100/30 dark:border-base-850/30 my-0.5),
   text-base-600 dark:text-base-400 buttons; the editor numbers its lines */
.code-block { border-radius: 16px; border: 1px solid color-mix(in oklab, var(--color-base-${isLight ? '100' : '850'}) 30%, transparent); background: ${codeBlockBg}; margin: 2px 0; overflow: hidden; }
.code-block-header { display: flex; align-items: center; gap: 8px; padding: 2px 14px; min-height: 28px; font-size: 0.75rem; color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; background: ${codeBlockBg}; }
.code-block-header .cb-lang { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.code-block-header .cb-action { display: flex; align-items: center; gap: 6px; height: 1.5rem; padding: 0 8px; border-radius: 8px; font-size: 0.75rem; cursor: pointer; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-400)'}; transition: background 0.1s; }
.code-block-header .cb-action:hover { background: ${isLight ? 'color-mix(in oklab, var(--color-base-100) 40%, transparent)' : 'color-mix(in oklab, var(--color-base-0) 5%, transparent)'}; }
.code-block-header .cb-action svg { width: 0.75rem; height: 0.75rem; }
.cb-editor { padding: 2px 0 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.875rem; line-height: 1.4; color: ${isLight ? 'oklch(0.373 0.034 259.733)' : '#abb2bf'}; overflow: hidden; }
.cb-line { display: flex; white-space: pre; }
.cb-gutter { flex: none; min-width: 2.2em; padding: 0 8px 0 6px; text-align: right; color: ${isLight ? '#6c6c6c' : '#7d8799'}; user-select: none; }
.cb-text { flex: 1; min-width: 0; padding-left: 4px; }
.tok-k { color: ${isLight ? '#708' : '#c678dd'}; }
.tok-s { color: ${isLight ? '#a11' : '#98c379'}; }
.tok-n { color: ${isLight ? '#164' : '#d19a66'}; }
.tok-f { color: ${isLight ? '#00f' : '#61afef'}; }
.tok-c { color: ${isLight ? '#940' : '#7f848e'}; font-style: italic; }
.markdown-prose pre { background: ${codeBlockBg}; padding: 10px 20px 16px; font-family: ui-monospace, 'JetBrains Mono', monospace; font-size: 0.875rem; line-height: 1.5; overflow: hidden; margin: 0; color: ${proseText}; }
.markdown-prose ul, .markdown-prose ol { margin: 8px 0 8px 22px; }
.markdown-prose li { margin: 2px 0; }
.markdown-prose blockquote { border-left: 2px solid ${border}; padding: 2px 0 2px 12px; color: ${isLight ? 'oklch(0.2 0 0)' : 'oklch(0.94 0 0)'}; margin: 12px 0; }
.markdown-prose a { color: ${proseBold}; text-decoration: underline; cursor: pointer; }
.markdown-prose table { border-collapse: collapse; margin: 6px 0 10px; font-size: 0.78125rem; }
.markdown-prose th, .markdown-prose td { border: 1px solid ${border}; padding: 5px 10px; text-align: left; }
.markdown-prose th { background: ${codeBg}; color: ${proseBold}; font-weight: 600; }
.markdown-prose h4 { font-size: 0.9375rem; font-weight: 600; color: ${proseBold}; margin: 8px 0 4px; }
/* Placeholder.svelte: max-w-[58rem] translate-y-6 centered block, size-10
   rounded-2xl model image, text-2xl name; Suggestions.svelte rows are
   borderless px-2.5 py-1.5 rounded-lg with text-sm / text-xs lines */
.placeholder { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; max-width: 58rem; width: 100%; margin: 0 auto; padding: 0 8px 24px; }
.ph-head { width: 100%; padding: 0 20px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.ph-title { display: flex; align-items: center; justify-content: center; gap: 12px; max-width: 36rem; }
.ph-logo { width: 2.5rem; height: 2.5rem; flex-shrink: 0; }
.ph-logo img { width: 100%; height: 100%; border-radius: 16px; object-fit: cover; display: block; }
.ph-model { font-size: 1.5rem; line-height: 2rem; font-weight: 400; color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-100)'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ph-sub { margin: 6px 0 4px; max-width: 36rem; font-size: 0.875rem; font-weight: 400; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
/* the message box sits in a py-3 max-w-3xl block over a blurred glow,
   bg-base-0/40 dark:bg-base-900/40 blur-2xl rounded-[3rem] */
.ph-input-slot { position: relative; width: 100%; max-width: 48rem; padding: 12px 0; }
.ph-input-slot::before { content: ''; position: absolute; inset: -12px -32px; border-radius: 3rem; background: color-mix(in oklab, var(--color-base-${isLight ? '0' : '900'}) 40%, transparent); filter: blur(40px); pointer-events: none; }
.ph-input-slot .input-wrap { position: relative; padding: 0; max-width: none; }
.ph-input-slot .footer-note { display: none; }
/* RecentChats.svelte: a text-xs label over h-7 text-sm rows */
.ph-recent { width: 100%; max-width: 42rem; padding: 0 20px; margin-top: 12px; min-height: 10.5rem; text-align: left; }
.ph-label { margin: 0 -4px 4px; font-size: 0.75rem; color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-500)'}; }
.ph-recent-row { display: flex; align-items: center; gap: 8px; height: 28px; margin: 0 -8px; padding: 0 8px; border-radius: 8px; font-size: 0.875rem; cursor: pointer; transition: background 0.075s; }
.ph-recent-row:hover { background: ${isLight ? 'var(--color-base-50)' : 'var(--color-base-850)'}; }
.ph-recent-row .t { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; transition: color 0.075s; }
.ph-recent-row:hover .t { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; }
.ph-recent-row .a { flex-shrink: 0; font-size: 0.75rem; font-variant-numeric: tabular-nums; color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-600)'}; }
/* ResponseMessage.svelte action row: text-gray-600 dark:text-gray-500 mt-0.5,
   buttons p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 */
.msg-actions { display: flex; align-items: center; justify-content: flex-start; margin-top: 2px; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-500)'}; }
.msg-action { width: 1.75rem; height: 1.75rem; padding: 6px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; transition: background 0.15s, color 0.15s; }
.msg-action:hover { background: ${ghostHover}; color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }
.msg-actions svg { width: 1rem; height: 1rem; }
/* UserMessage.svelte:580 — Delete is p-1 rounded-sm and, unlike the p-1.5
   rounded-lg Edit/Copy beside it, takes no background on hover */
.msg-action.delete { padding: 4px; border-radius: 2px; }
.msg-action.delete:hover { background: transparent; color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }

/* Sibling branches: one variant visible at a time, switched by the pager */
.branch { display: none; }
.branch.active { display: block; }
.branch-pager { display: flex; align-items: center; }
.branch-nav { display: flex; align-self: center; padding: 4px; border-radius: 6px; cursor: pointer; transition: background 0.15s, color 0.15s; }
.branch-nav:hover { background: ${ghostHover}; color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }
.branch-nav svg { width: 0.875rem; height: 0.875rem; }
.branch-count { font-size: 0.875rem; letter-spacing: 0.1em; font-weight: 400; align-self: center; white-space: nowrap; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; }

/* ResponseMessage/FollowUps.svelte, rendered in a my-2.5 wrapper after the
   action row and only on the last message: an mt-4 block with a text-sm
   heading and text-sm rows separated by hairlines */
.followups-wrap { margin: 10px 0; }
.followups { margin-top: 16px; }
.followups-title { font-size: 0.9375rem; font-weight: 400; color: ${proseText}; }
.followups-list { display: flex; flex-direction: column; gap: 4px; margin-top: 6px; }
.followup { padding: 4px 0; font-size: 0.9375rem; text-align: left; color: var(--color-base-500); cursor: pointer; transition: color 0.15s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.followup:hover { color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }
.followups-list hr { border: none; border-top: 1px solid ${borderSubtle}; margin: 0; }

/* MessageInput.svelte: max-w-[58rem] px-2.5 mx-auto shell, shadow-lg
   rounded-3xl border-gray-100/30 dark:border-gray-850/30 bg-white/5
   dark:bg-gray-500/5 backdrop-blur-sm */
.input-wrap { padding: 0 10px; max-width: 58rem; width: 100%; margin: 0 auto; }
.input-wrap > #message-input-container { background: ${inputBg}; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid ${inputBorder}; border-radius: 24px; box-shadow: 0 6px 24px -4px rgb(0 0 0 / 0.1); padding: 10px 10px 8px 18px; display: flex; flex-direction: column; gap: 8px; transition: border-color 0.15s; }
.input-wrap > #message-input-container:hover { border-color: ${isLight ? 'var(--color-base-200)' : 'var(--color-base-800)'}; }
/* The real chat input is a ProseMirror contenteditable (RichTextInput,
   id="chat-input", .input-prose = !text-[0.9375rem]) — NOT a <textarea>.
   Preset CSS that skins textarea/input fields therefore never touches the
   chat input in Open WebUI, and must not touch it here either. */
#chat-input { outline: none; width: 100%; min-height: 24px; padding-top: 2px; font-size: 1rem; line-height: 1.5; color: ${textMain}; }
#chat-input p { margin: 0; }
/* app.css:418 — placeholder is a ::before on the empty first paragraph */
.ProseMirror p.is-editor-empty:first-child::before { content: attr(data-placeholder); float: left; color: var(--color-base-600); pointer-events: none; height: 0; }
/* MessageInput.svelte controls: PlusAlt/Component sit in size-[1.875rem]
   rounded-full buttons, Dictate is rounded-full p-1.5 mr-0.5, and with an
   empty prompt the trailing control is Voice mode — bg-black dark:bg-white
   rounded-full p-[5px] — not the submit arrow. */
.input-row { display: flex; align-items: center; gap: 2px; }
.input-row .icon-btn { width: 1.875rem; height: 1.875rem; border-radius: 9999px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-0)'}; cursor: pointer; transition: background 0.15s; }
.input-row .icon-btn:hover { background: ${iconHover}; }
.input-row .icon-btn svg { width: 1.125rem; height: 1.125rem; }
.input-row .icon-btn:first-child svg { width: 1.25rem; height: 1.25rem; }
.input-row .spacer { flex: 1; }
/* ModelSelector in the input row (MessageInput.svelte L2223-2231): a
   max-w-[13rem] trigger — rounded-lg pl-2 pr-1.5 py-1 gap-1.5 text-[13px]
   text-gray-600 dark:text-gray-300 — with a truncating label and a
   size-2.5 ChevronDown at stroke-width 2.5 */
.model-select { display: flex; align-items: center; gap: 6px; min-width: 0; max-width: 13rem; padding: 4px 6px 4px 8px; border-radius: 8px; font-size: 0.8125rem; font-weight: 400; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; cursor: pointer; transition: background 0.1s, color 0.1s; }
.model-select:hover { background: ${navHover}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.model-select .name { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.model-select svg { width: 0.625rem; height: 0.625rem; flex-shrink: 0; margin-left: 4px; }
.mic-btn { padding: 6px; margin-right: 2px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; cursor: pointer; transition: color 0.15s; }
.mic-btn svg { width: 1.125rem; height: 1.125rem; }
.mic-btn:hover { color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
/* The real Voice mode button carries bg-black/dark:bg-white as literal
   classes (MessageInput.svelte:2306) — presets style it through those
   (e.g. Astral Projection's .bg-black gradient), so the mock's button
   must carry the same class string. Styled via .call-button so the class
   tokens stay purely selector bait, like the bubble's bg-gray classes. */
.call-button { padding: 5px; border-radius: 9999px; border: none; background: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; color: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-1000)'}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; transition: background 0.15s; }
.call-button svg { width: 1.25rem; height: 1.25rem; }
.call-button:hover { background: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; }
/* The divider between More and Integrations (MessageInput.svelte):
   w-[0.0625rem] h-4 mx-1 bg-gray-200/50 dark:bg-gray-800/50 */
.input-divider { width: 1px; height: 1rem; margin: 0 4px; flex-shrink: 0; background: color-mix(in srgb, var(--color-base-${isLight ? '200' : '800'}) 50%, transparent); }
.input-pills { display: flex; align-items: center; gap: 6px; margin-left: 4px; min-width: 0; }
.input-pills:empty { display: none; }
/* Selected tools: Wrench size-4 + count, px-1 gap-1 text-gray-600 dark:text-gray-300 */
.tools-pill { display: flex; align-items: center; gap: 4px; padding: 0 4px; border-radius: 8px; font-size: 0.875rem; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; cursor: pointer; transition: color 0.15s; }
.tools-pill:hover { color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.tools-pill svg { width: 1rem; height: 1rem; }
/* Web Search / Image / Code Interpreter while on: group p-[0.375rem]
   rounded-full border, text-sky-500 bg-sky-50 border-sky-200/40, dark
   text-sky-300 bg-sky-400/10 border-sky-500/20, with an XMark on hover */
.feature-pill { display: flex; align-items: center; gap: 6px; padding: 0.375rem; border-radius: 9999px; cursor: pointer; transition: background-color 0.3s, color 0.3s; ${isLight
    ? 'color: oklch(68.5% 0.169 237.323); background: oklch(97.7% 0.013 236.62); border: 1px solid oklch(90.1% 0.058 230.902 / 0.4);'
    : 'color: oklch(82.8% 0.111 230.318); background: oklch(74.6% 0.16 232.661 / 0.1); border: 1px solid oklch(68.5% 0.169 237.323 / 0.2);'} }
.feature-pill:hover { background: ${isLight ? 'oklch(95.1% 0.026 236.824)' : 'oklch(50% 0.134 242.749 / 0.1)'}; }
.feature-pill svg { width: 1rem; height: 1rem; }
.feature-pill .terminal-icon svg { width: 0.875rem; height: 0.875rem; }
.feature-pill .x { display: none; }
.feature-pill:hover .x { display: flex; }

/* DropdownMenu.svelte, portaled to <body> by Dropdown.svelte: rounded-xl p-0.5
   border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850
   dark:text-white shadow-lg, fixed at z-9999, flyAndScale in over 200ms */
.tdp-menu { position: fixed; z-index: 9999; display: flex; flex-direction: column; padding: 2px; border-radius: 12px; border: 1px solid ${border}; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-850)'}; color: ${isLight ? textMain : 'var(--color-base-0)'}; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); overflow: hidden; font-size: 0.8125rem; opacity: 0; transform: translateY(-8px) scale(0.95); transition: opacity 0.2s cubic-bezier(0.33, 1, 0.68, 1), transform 0.2s cubic-bezier(0.33, 1, 0.68, 1); }
.tdp-menu.in { opacity: 1; transform: none; }
/* InputMenu w-70 max-h-72; IntegrationsMenu min-w-70 max-w-70 max-h-72 */
.tdp-menu.input-menu { width: 17.5rem; max-height: 18rem; }
/* Shortcut pills in menus: rounded-full bg-base-100 dark:bg-base-0/6 text-[0.625rem] */
.kbd { display: inline-flex; align-items: center; min-height: 1.125rem; padding: 2px 5px; border-radius: 9999px; font-size: 0.625rem; font-weight: 500; line-height: 1; white-space: nowrap; color: var(--color-base-500); background: ${isLight ? 'var(--color-base-100)' : 'color-mix(in oklab, var(--color-base-0) 6%, transparent)'}; }
.tdp-menu .mi .kbd { margin-left: auto; }
.tdp-menu .mi .chev { display: flex; margin-left: auto; color: var(--color-base-500); }
.tdp-menu.newtab-menu { min-width: 14rem; }
/* ChatStatus.svelte: Status, the context size and the chat's id */
.tdp-menu.status-menu { width: 20rem; padding: 10px 12px; gap: 6px; font-size: 0.75rem; }
.status-menu .st-head { color: var(--color-base-500); }
.status-menu .st-row { display: flex; justify-content: space-between; gap: 12px; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.status-menu .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.625rem; color: var(--color-base-500); }
/* the sidebar's inbox: the bell swaps the rows for the notifications */
#sidebar.inbox > :not(.brand):not(.side-user):not(.side-inbox) { display: none; }
.side-inbox { flex: 1; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; }
.side-inbox[hidden] { display: none; }
.brand .brand-bell.on { background: ${navHover}; }
/* the code block folded by Collapse, and feedback that was given */
.code-block.folded .cb-editor { display: none; }
.msg-action.on { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
/* ModelControls.svelte: a w-70 dropdown, at most 21rem tall */
#controls-pane.controls-pop { position: fixed; z-index: 9999; width: 17.5rem; max-width: calc(100vw - 2rem); max-height: min(21rem, var(--room, 100dvh)); overflow-y: auto; padding: 2px; border-radius: 12px; border: 1px solid var(--color-base-${isLight ? '100' : '800'}); background: var(--color-base-${isLight ? '0' : '850'}); color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); scrollbar-width: thin; }
#controls-pane.controls-pop[hidden] { display: none; }
.controls-pop .cc-top { display: flex; align-items: center; gap: 8px; width: 100%; height: 1.6875rem; padding: 0 8px; border: 0; border-radius: 12px; background: transparent; color: inherit; font: inherit; font-size: 0.8125rem; cursor: pointer; }
.controls-pop .cc-top span:first-child { flex: 1; text-align: left; }
.controls-pop .cc-top svg { width: 0.625rem; height: 0.625rem; }
.controls-pop .cc-top .down, .controls-pop.folded .cc-top .up { display: none; }
.controls-pop.folded .cc-top .down { display: flex; }
.controls-pop.folded .cc-body { display: none; }
.controls-pop .cc-body { flex: none; overflow: visible; padding: 2px 6px 4px; }
/* svelte-sonner, top right: rounded-2xl border p-3 text-[0.8125rem] */
.tdp-toasts { position: fixed; top: 32px; right: 32px; z-index: 10000; display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; width: 356px; max-width: calc(100vw - 32px); pointer-events: none; }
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
/* the message editor: bg-base-50 dark:bg-base-800 rounded-3xl px-4 py-3 */
.msg-editor { margin-bottom: 8px; padding: 12px 16px; border-radius: 24px; background: var(--color-base-${isLight ? '50' : '800'}); }
.msg-editor textarea { display: block; width: 100%; resize: none; border: 0; outline: none; background: transparent; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; font: inherit; font-size: 0.90625rem; line-height: 1.6; }
.me-bar { display: flex; align-items: center; gap: 6px; margin-top: 10px; }
.me-gap { flex: 1; }
.me-btn { height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font: inherit; font-size: 0.75rem; cursor: pointer; background: var(--color-base-${isLight ? '100' : '850'}); color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-0)'}; }
.me-btn.plain { background: transparent; color: var(--color-base-${isLight ? '600' : '400'}); }
.me-btn.solid { background: var(--color-base-${isLight ? '900' : '100'}); color: var(--color-base-${isLight ? '0' : '900'}); }
/* ConfirmDialog: w-[32rem] rounded-3xl bg-base-0 dark:bg-base-950 */
.modal.tdp-modal.bare { padding: 0; }
.confirm-panel { margin: auto 8px; width: 32rem; max-width: calc(100% - 16px); padding: 20px; border-radius: 24px; border: 1px solid var(--color-base-${isLight ? '0' : '900'}); background: var(--color-base-${isLight ? '0' : '950'}); box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25); }
.cf-title { margin-bottom: 10px; font-size: 0.875rem; font-weight: 500; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-200)'}; }
.cf-text { font-size: 0.875rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-300)'}; }
.cf-bar { display: flex; gap: 6px; margin-top: 20px; }
.cf-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font: inherit; font-size: 0.75rem; cursor: pointer; background: var(--color-base-${isLight ? '100' : '850'}); color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-0)'}; }
.cf-btn.yes { background: var(--color-base-${isLight ? '900' : '100'}); color: var(--color-base-${isLight ? '0' : '900'}); }
.cf-btn svg { width: 0.875rem; height: 0.875rem; }
/* ShareChatModal: w-[42rem] rounded-4xl bg-base-0 dark:bg-base-900 */
.share-panel { margin: auto 8px; width: 42rem; max-width: 100%; padding: 14px 18px 18px; border-radius: 32px; border: 1px solid var(--color-base-${isLight ? '0' : '850'}); background: var(--color-base-${isLight ? '0' : '900'}); color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25); font-size: 0.75rem; }
.sh-head { display: flex; justify-content: space-between; align-items: center; font-size: 0.875rem; font-weight: 500; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-300)'}; }
.sh-x { display: flex; padding: 4px; border-radius: 9999px; cursor: pointer; color: var(--color-base-500); }
.sh-x svg { width: 0.875rem; height: 0.875rem; }
.sh-sub { margin: 10px 4px 12px; color: var(--color-base-${isLight ? '700' : '300'}); }
.sh-card { padding: 8px 12px 10px; border-radius: 12px; background: var(--color-base-${isLight ? '50' : '850'}); }
.sh-vis { display: inline-flex; align-items: center; gap: 8px; height: 24px; font-size: 0.8125rem; cursor: pointer; color: var(--color-base-${isLight ? '800' : '200'}); }
.sh-vis b { font-weight: 500; }
.sh-vis svg { width: 0.875rem; height: 0.875rem; }
.sh-note { margin-top: 2px; line-height: 1.25rem; color: var(--color-base-${isLight ? '500' : '400'}); }
.sh-list { display: flex; justify-content: space-between; align-items: center; margin: 14px 4px 0; color: var(--color-base-500); }
.sh-add { padding: 4px 8px; border-radius: 8px; cursor: pointer; }
.sh-add:hover { background: var(--color-base-${isLight ? '100' : '800'}); }
.sh-empty { padding: 12px 0; text-align: center; color: var(--color-base-500); }
.sh-bar { display: flex; justify-content: flex-end; gap: 6px; margin-top: 6px; }
.sh-bar .cf-btn { flex: none; }
/* common/Modal.svelte: modal fixed inset-0 bg-base-1000/45 dark:bg-base-1000/60 */
.modal.tdp-modal { position: fixed; inset: 0; z-index: 9999; display: flex; justify-content: center; overflow-y: auto; padding: 12px; --tdp-modal-gap: 1.5rem; background: color-mix(in oklab, var(--color-base-1000) ${isLight ? '45' : '60'}%, transparent); }
/* SearchModal.svelte: w-[70rem] rounded-2xl bg-base-0 dark:bg-base-850 */
.search-panel { margin: auto; width: 70rem; max-width: 100%; height: min(654px, 85dvh); display: flex; flex-direction: column; border-radius: 16px; border: 1px solid var(--color-base-${isLight ? '100' : '800'}); background: var(--color-base-${isLight ? '0' : '850'}); color: var(--color-base-${isLight ? '700' : '100'}); font-size: 0.8125rem; overflow: hidden; box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25); }
.sm-top { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px; flex-shrink: 0; }
.sm-top > svg { width: 1rem; height: 1rem; color: var(--color-base-500); }
.sm-top input { flex: 1; min-width: 0; height: 32px; border: 0; outline: none; background: transparent; color: inherit; font: inherit; }
.sm-top input::placeholder { color: var(--color-base-${isLight ? '400' : '500'}); }
.sm-filter { display: flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--color-base-${isLight ? '600' : '300'}); white-space: nowrap; cursor: pointer; }
.sm-filter svg { width: 0.625rem; height: 0.625rem; }
.sm-ico { display: flex; padding: 4px; border-radius: 6px; color: var(--color-base-${isLight ? '600' : '300'}); cursor: pointer; }
.sm-ico svg { width: 0.875rem; height: 0.875rem; }
.sm-body { flex: 1; min-height: 0; display: flex; border-top: 1px solid color-mix(in oklab, var(--color-base-${isLight ? '100' : '800'}) 60%, transparent); border-bottom: 1px solid color-mix(in oklab, var(--color-base-${isLight ? '100' : '800'}) 60%, transparent); }
.sm-list { flex: 1; min-width: 0; overflow-y: auto; padding: 6px; border-right: 1px solid color-mix(in oklab, var(--color-base-${isLight ? '100' : '800'}) 60%, transparent); }
.sm-label { display: flex; justify-content: space-between; padding: 6px 6px 4px; font-size: 0.6875rem; color: var(--color-base-${isLight ? '500' : '300'}); }
.sm-row { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px; border-radius: 8px; cursor: pointer; }
.sm-row.sel { background: color-mix(in oklab, var(--color-base-${isLight ? '100' : '800'}) 60%, transparent); }
.sm-row svg { width: 12px; height: 12px; color: var(--color-base-500); flex-shrink: 0; }
.sm-row .t { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.sm-row .k { font-size: 0.6875rem; color: var(--color-base-500); }
.sm-row mark { background: #ff0; color: #000; }
.sm-empty { padding: 12px 8px; color: var(--color-base-500); }
.sm-preview { flex: 1; min-width: 0; overflow-y: auto; padding: 12px 14px; }
.sp-head { display: flex; justify-content: space-between; font-size: 0.6875rem; color: var(--color-base-500); }
.sp-title { margin: 10px 0 18px; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.sp-user { display: flex; justify-content: flex-end; }
.sp-user span { max-width: 85%; padding: 6px 12px; border-radius: 16px; background: var(--color-base-${isLight ? '50' : '800'}); }
.sp-ai { font-size: 0.75rem; }
.sp-ai .code-block { margin: 6px 0; }
.sp-time { margin: 4px 6px 12px; font-size: 0.6875rem; color: var(--color-base-500); }
.sp-time.r { text-align: right; }
.sm-foot { display: flex; justify-content: space-between; align-items: center; height: 32px; padding: 0 12px; font-size: 0.6875rem; color: var(--color-base-500); flex-shrink: 0; }
.sm-keys { display: flex; gap: 14px; }
/* SettingsModal.svelte: since 0.14.0 a page of its own over the whole window,
   with a nav like the sidebar's. The app behind it stays out of sight, but not
   the theme's animation or gradient */
.modal.tdp-modal.page { padding: 0; background: none; overflow: hidden; }
body:has(> .modal.tdp-modal.page) > .app { visibility: hidden; }
.set-panel { position: relative; width: 100%; height: 100dvh; display: flex; background: ${effectsOn ? 'transparent' : bg}; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; overflow: hidden; }
/* --tdp-inset: the gallery's toolbar floats over the top of its preview */
.set-nav { width: 245px; flex-shrink: 0; display: flex; flex-direction: column; min-height: 0; padding-top: calc(4px + var(--tdp-inset, 0px)); border-right: 1px solid ${borderSubtle}; background: ${effectsOn ? sidebarOverFx : sidebarBg}; ${effectsOn ? 'backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);' : ''} }
.set-back, .set-search { display: flex; align-items: center; gap: 6px; height: 28px; margin: 4px 8px; padding: 0 8px; border: 0; border-radius: 8px; background: transparent; font: inherit; font-size: 0.75rem; color: var(--color-base-${isLight ? '600' : '400'}); cursor: pointer; flex-shrink: 0; }
.set-back:hover { color: var(--color-base-${isLight ? '900' : '100'}); }
.set-back svg, .set-search svg { width: 14px; height: 14px; }
.set-search { margin-top: 0; border: 1px solid ${isLight ? 'color-mix(in oklab, var(--color-base-100) 50%, transparent)' : 'color-mix(in oklab, var(--color-base-0) 4%, transparent)'}; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; cursor: text; color: var(--color-base-${isLight ? '400' : '600'}); }
.set-search input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; color: var(--color-base-${isLight ? '700' : '300'}); font: inherit; }
.set-search input::placeholder { color: var(--color-base-${isLight ? '300' : '700'}); }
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
.set-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; padding-top: var(--tdp-inset, 0px); }
.set-crumbs { display: flex; align-items: center; gap: 6px; flex-shrink: 0; height: 28px; margin-top: 8px; padding: 0 20px; font-size: 0.8125rem; color: var(--color-base-${isLight ? '600' : '400'}); }
.set-crumbs svg { width: 12px; height: 12px; color: var(--color-base-${isLight ? '400' : '600'}); }
.set-crumbs b { font-weight: 400; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.set-scroll { flex: 1; min-height: 0; margin-top: 12px; padding: 24px max(20px, calc((100% - 58rem) / 2)); overflow-y: auto; scrollbar-width: thin; }
.set-rows { display: flex; flex-direction: column; gap: 8px; }
.set-sec { margin: 24px 0 4px; font-size: 0.8125rem; font-weight: 450; color: var(--color-base-${isLight ? '900' : '100'}); }
.set-sec:first-child { margin-top: 0; }
.set-line { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 28px; }
.set-t { font-size: 0.75rem; color: var(--color-base-${isLight ? '800' : '200'}); }
.set-d { margin-top: 2px; font-size: 0.6875rem; color: var(--color-base-${isLight ? '500' : '400'}); }
.set-v { margin-top: 4px; font-size: 0.75rem; color: var(--color-base-${isLight ? '700' : '300'}); }
.set-val { font-size: 0.75rem; color: var(--color-base-${isLight ? '600' : '400'}); cursor: pointer; white-space: nowrap; }
.set-val:hover { color: var(--color-base-${isLight ? '900' : '100'}); }
.set-val.danger { color: oklch(0.637 0.237 25.331); }
.set-select { display: inline-flex; align-items: center; gap: 8px; height: 28px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--color-base-${isLight ? '100' : '850'}); background: ${isLight ? 'var(--color-base-0)' : 'color-mix(in oklab, var(--color-base-850) 60%, transparent)'}; font-size: 0.75rem; color: var(--color-base-${isLight ? '700' : '200'}); white-space: nowrap; }
.set-select svg { width: 0.625rem; height: 0.625rem; }
.set-colors { display: flex; gap: 8px; }
.set-colors i { width: 20px; height: 20px; border-radius: 9999px; border: 1px solid var(--color-base-${isLight ? '200' : '700'}); }
.set-colors .bg { background: var(--app-bg, var(--color-base-900)); }
.set-colors .fg { background: var(--app-fg, var(--color-base-0)); }
.set-input { display: block; width: 100%; margin-top: 4px; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--color-base-${isLight ? '100' : '850'}); outline: none; background: transparent; color: inherit; font: inherit; font-size: 0.75rem; }
.set-input.small { width: 9rem; margin: 0; text-align: right; }
.set-input::placeholder { color: var(--color-base-${isLight ? '400' : '600'}); }
.set-badge { margin-left: 6px; padding: 1px 6px; border-radius: 6px; font-size: 0.5625rem; font-weight: 600; letter-spacing: 0.04em; color: oklch(0.795 0.184 86.047); background: color-mix(in oklab, oklch(0.795 0.184 86.047) 15%, transparent); }
.set-count { margin-left: 4px; color: var(--color-base-500); }
.set-empty { padding: 28px 0; text-align: center; font-size: 0.75rem; color: var(--color-base-500); }
.set-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
.set-stats div { padding: 10px; border-radius: 12px; border: 1px solid var(--color-base-${isLight ? '100' : '850'}); }
.set-stats b { display: block; font-size: 1rem; font-weight: 500; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.set-stats span { font-size: 0.6875rem; color: var(--color-base-500); }
.set-table { display: grid; grid-template-columns: 6rem 1fr 6rem 8rem; gap: 10px; padding: 8px 0; font-size: 0.75rem; border-bottom: 1px solid var(--color-base-${isLight ? '50' : '850'}); color: var(--color-base-${isLight ? '700' : '300'}); }
.set-table.head { font-size: 0.625rem; text-transform: uppercase; color: var(--color-base-500); }
/* The Themes tabs of Theme Designer Pro: the designer's own look, in the
   colors of the theme it shows. Its blue stays blue (--accent there) */
.td { color-scheme: ${isLight ? 'light' : 'dark'}; flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 14px; padding: 10px 14px 0; --td-accent: ${isLight ? '#2563eb' : '#3b82f6'}; --td-line: ${isLight ? 'rgb(0 0 0 / 0.08)' : 'rgb(255 255 255 / 0.08)'}; --td-deep: ${isLight ? 'var(--color-base-50)' : 'color-mix(in srgb, var(--color-base-950) 70%, transparent)'}; --td-text: var(--color-base-${isLight ? '800' : '200'}); }
:where(.td) button { font: inherit; color: inherit; cursor: pointer; }
:where(.td) :focus-visible { outline: 2px solid var(--td-accent); outline-offset: 2px; }
.td-head { display: flex; align-items: center; gap: 12px; flex-shrink: 0; min-height: 28px; font-size: 0.75rem; color: var(--td-text); }
.td-badge { padding: 4px 10px; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--td-accent) 45%, transparent); background: color-mix(in srgb, var(--td-accent) 18%, transparent); font-weight: 600; color: var(--color-base-${isLight ? '800' : '100'}); }
.td-modes { display: flex; gap: 2px; margin: 0 auto; }
.td-modes button { min-width: 120px; padding: 4px 14px; border: 0; border-radius: 8px; background: transparent; }
.td-modes button[aria-checked="true"] { background: ${isLight ? 'rgb(0 0 0 / 0.06)' : 'rgb(255 255 255 / 0.08)'}; }
.td-tabs { display: flex; gap: 2px; flex-shrink: 0; padding: 5px; border: 1px solid var(--td-line); border-radius: 16px; background: var(--td-deep); overflow-x: auto; scrollbar-width: none; }
.td-tabs button { flex: 1 0 auto; padding: 9px 12px; border: 0; border-radius: 11px; background: transparent; font-size: 0.8125rem; font-weight: 700; white-space: nowrap; color: var(--color-base-${isLight ? '600' : '400'}); }
.td-tabs button:hover { color: var(--td-text); }
.td-tabs button[aria-selected="true"] { background: ${isLight ? 'var(--color-base-0)' : 'rgb(255 255 255 / 0.09)'}; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; ${isLight ? 'box-shadow: 0 1px 4px rgb(0 0 0 / 0.1);' : ''} }
.td-body { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 4px 20px; scrollbar-width: thin; }
.td-title { margin: 4px 0 14px; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--color-base-${isLight ? '700' : '300'}); }
.td-title span { font-weight: 600; color: var(--color-base-500); }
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
.td-grad { height: 30px; border-radius: 8px; background-size: 200% 200%; }
.td-box { padding: 20px; border: 1px solid var(--td-line); border-radius: 18px; background: var(--td-deep); }
.td-pal { display: grid; grid-template-columns: auto 1fr 1fr; gap: 22px 20px; align-items: center; }
.td-pal .wide { grid-column: 2 / 4; }
.td-pal .half { grid-column: span 1; }
.td-aa { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--td-line); background: ${bg}; font-size: 0.6875rem; font-weight: 700; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.td-slider { display: block; font-size: 0.8125rem; font-weight: 600; color: var(--td-text); }
.td-slider span { display: flex; justify-content: space-between; margin-bottom: 8px; }
.td-slider output { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--td-accent); }
.td-slider input { display: block; width: 100%; height: 18px; margin: 0; accent-color: var(--td-accent); cursor: pointer; }
.td-row { display: flex; justify-content: flex-end; margin-top: 18px; }
.td-btn { padding: 7px 14px; border: 1px solid var(--td-line); border-radius: 9999px; background: ${isLight ? 'var(--color-base-0)' : 'rgb(255 255 255 / 0.05)'}; font-size: 0.6875rem; font-weight: 700; }
.td-steps { display: grid; grid-template-columns: repeat(12, 1fr); gap: 5px; }
.td-steps i { display: grid; place-items: center; height: 40px; border: 1px solid var(--td-line); border-radius: 8px; font: 700 0.6875rem ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.td-note { max-width: 46rem; font-size: 0.8125rem; line-height: 1.6; color: var(--td-text); }
.td-note p { margin: 0 0 10px; }
.td-note small { font-size: 0.75rem; color: var(--color-base-500); }
.set-model { display: flex; align-items: center; gap: 10px; padding: 6px 0; font-size: 0.8125rem; }
.set-model img { width: 1.5rem; height: 1.5rem; border-radius: 9999px; }
.set-model span:nth-child(2) { flex: 1; }
.set-tag { font-size: 0.625rem; padding: 2px 6px; border-radius: 6px; color: var(--color-base-500); background: color-mix(in oklab, var(--color-base-500) 12%, transparent); }
.set-profile { display: flex; align-items: center; gap: 12px; }
.set-profile .avatar { width: 3.5rem; height: 3.5rem; }
.set-links { font-size: 0.6875rem; color: var(--color-base-500); }
.set-foot { display: flex; justify-content: flex-end; padding-top: 10px; flex-shrink: 0; }
.set-save { height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font: inherit; font-size: 0.75rem; cursor: pointer; background: var(--color-base-${isLight ? '900' : '100'}); color: var(--color-base-${isLight ? '0' : '900'}); }
@media (max-width: 767px) {
  .set-panel { flex-direction: column; }
  /* On a phone the tabs are one row to scroll through, without their headings */
  .set-nav { width: 100%; border-right: 0; border-bottom: 1px solid var(--color-base-${isLight ? '50' : '850'}); }
  .set-main { padding-top: 0; }
  .set-search, .set-group, .set-item.legacy, .set-legacy { display: none; }
  .set-items { flex: none; display: flex; overflow: auto hidden; padding: 0 8px 4px; }
  .set-item { width: auto; flex-shrink: 0; }
  .set-item .set-dot { margin-left: 2px; }
  .set-about { display: none; }
  .sm-preview { display: none; }
  .set-stats { grid-template-columns: repeat(2, 1fr); }
}
/* the rule between the attach rows and the integrations: h-px mx-1 my-1 */
.tdp-divider { height: 1px; margin: 4px; flex-shrink: 0; background: var(--color-base-${isLight ? '100' : '800'}); }
.tdp-head { display: flex; align-items: center; }
.tdp-head .tdp-row { flex: 1; min-width: 0; }
.tdp-gear { display: flex; margin-right: 6px; padding: 2px; border-radius: 6px; cursor: pointer; color: var(--color-base-${isLight ? '400' : '500'}); transition: color 0.15s; }
.tdp-gear:hover { color: var(--color-base-${isLight ? '600' : '300'}); }
.tdp-gear svg { width: 0.875rem; height: 0.875rem; }
.tdp-view { display: flex; flex-direction: column; min-height: 0; max-height: calc(18rem - 4px); overflow-y: auto; overflow-x: hidden; scrollbar-width: thin; }
.tdp-view.from-left { animation: tdp-fly-left 0.15s cubic-bezier(0.33, 1, 0.68, 1); }
.tdp-view.from-right { animation: tdp-fly-right 0.15s cubic-bezier(0.33, 1, 0.68, 1); }
@keyframes tdp-fly-left { from { opacity: 0; transform: translateX(-20px); } }
@keyframes tdp-fly-right { from { opacity: 0; transform: translateX(20px); } }
/* Rows: flex gap-2 w-full items-center h-[1.6875rem] px-2 text-[0.8125rem]
   font-normal rounded-xl hover:bg-gray-50/40 dark:hover:bg-gray-800/40 */
.tdp-row { display: flex; align-items: center; gap: 8px; width: 100%; height: 1.6875rem; padding: 0 8px; flex-shrink: 0; border: 0; border-radius: 12px; background: transparent; color: inherit; font: inherit; font-size: 0.8125rem; font-weight: 400; text-align: left; cursor: pointer; user-select: none; }
.tdp-row:hover, .tdp-row.hl { background: ${navHover}; }
.tdp-row > svg, .tdp-row .ico svg { width: 1rem; height: 1rem; flex-shrink: 0; }
.tdp-row .ico { display: flex; flex-shrink: 0; }
.tdp-row .ico.sm svg, .tdp-row > svg.sm { width: 0.875rem; height: 0.875rem; }
.tdp-row .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tdp-row .count { margin-left: 2px; color: var(--color-base-500); }
.tdp-row .chev { display: flex; color: var(--color-base-500); }
.tdp-row .chev svg { width: 1rem; height: 1rem; }
.tdp-row.back { justify-content: flex-start; }
.tdp-row .doc svg { width: 0.875rem; height: 0.875rem; }
.tdp-row.item .label { color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-100)'}; }
/* SearchInput.svelte: my-0.5 ml-2 mr-0.5 h-[1.6875rem] gap-2, Search size-3.5 */
.tdp-search { display: flex; align-items: center; gap: 8px; height: 1.6875rem; margin: 2px 2px 2px 8px; flex-shrink: 0; }
.tdp-search svg { width: 0.875rem; height: 0.875rem; flex-shrink: 0; }
.tdp-search input { width: 100%; min-width: 0; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 0.8125rem; font-weight: 400; }
.tdp-search input::placeholder { color: ${isLight ? 'var(--color-base-400)' : 'var(--color-base-500)'}; }
.tdp-empty { text-align: center; font-size: 0.75rem; color: var(--color-base-500); padding: 12px 0; }
.tdp-kb-files { display: flex; flex-direction: column; gap: 2px; padding-left: 12px; margin-bottom: 4px; }
.tdp-row .expand { display: flex; margin-left: 8px; opacity: 0.5; transition: opacity 0.15s; }
.tdp-row .expand:hover { opacity: 1; }
.tdp-row .expand svg { width: 0.75rem; height: 0.75rem; }
/* Switch.svelte: a 28x16 track, bg-gray-900 dark:bg-white when on and
   bg-gray-300 dark:bg-gray-700 when off, with a 12px thumb at 2px or 14px */
.tdp-switch { position: relative; width: 28px; height: 16px; margin: 0 1px; flex-shrink: 0; border-radius: 9999px; background: ${isLight ? 'var(--color-base-300)' : 'var(--color-base-700)'}; transition: background-color 0.15s; }
.tdp-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 9999px; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-500)'}; transition: left 0.15s, background-color 0.15s; }
.tdp-switch.on { background: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; }
.tdp-switch.on::after { left: 14px; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-1000)'}; }

/* ModelSelector/Selector.svelte: w-[20rem] rounded-xl border p-0.5 shadow-lg,
   opened above the trigger with its right edge on the trigger's (bottom-end,
   flipped, offset 2) */
.tdp-menu.model-menu { width: 20rem; max-width: calc(100vw - 1rem); }
.model-menu .compare { display: flex; align-items: center; justify-content: center; width: 1.375rem; height: 1.375rem; flex-shrink: 0; border-radius: 8px; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; cursor: pointer; transition: background-color 0.1s, color 0.1s; }
.model-menu .compare:hover { background: ${navHover}; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; }
.model-menu .compare.on { background: ${isLight ? 'var(--color-base-50)' : 'color-mix(in srgb, var(--color-base-800) 60%, transparent)'}; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.model-menu .compare svg { width: 0.75rem; height: 0.75rem; }
.model-list { min-height: 0; max-height: 18rem; overflow-y: auto; scrollbar-width: thin; }
/* ModelItem.svelte: h-8 rounded-xl px-2 text-[0.8125rem] text-gray-700
   dark:text-gray-100, selected bg-gray-50/70 dark:bg-gray-800/60, a size-4
   round avatar, EllipsisHorizontal and a size-3 Check */
.model-item { display: flex; align-items: center; width: 100%; height: 2rem; padding: 0 8px; border-radius: 12px; font-size: 0.8125rem; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-100)'}; cursor: pointer; user-select: none; transition: background-color 75ms; }
.model-item:hover { background: ${navHover}; }
.model-item.selected, .model-item.hl { background: color-mix(in srgb, var(--color-base-${isLight ? '50' : '800'}) ${isLight ? '70' : '60'}%, transparent); }
.model-item .main { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; overflow: hidden; }
.model-item img { width: 1rem; height: 1rem; border-radius: 9999px; flex-shrink: 0; }
.model-item .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.model-item .size { flex-shrink: 0; font-size: 0.6875rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.model-item .end { display: flex; align-items: center; gap: 6px; margin-left: auto; padding-left: 8px; flex-shrink: 0; }
.model-item .end svg { width: 1rem; height: 1rem; }
.model-item .end .tick svg { width: 0.75rem; height: 0.75rem; }
.model-empty { display: flex; align-items: center; min-height: 2rem; padding: 0 8px; border-radius: 12px; font-size: 0.8125rem; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-100)'}; }
.model-foot { display: flex; justify-content: flex-end; padding: 4px 8px; line-height: 1; flex-shrink: 0; }
.model-foot span { font-size: 0.65rem; color: var(--color-base-500); cursor: pointer; text-underline-offset: 2px; }
.model-foot span:hover { color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-300)'}; text-decoration: underline; }
.model-menu .pb { height: 4px; flex-shrink: 0; }

/* ---- Sidebar sections (Sidebar/Section.svelte) fold, with a chevron that
   shows on hover and turns 90deg while open ---- */
.side-section[data-section] > .side-label { cursor: pointer; transition: color 0.1s; }
.side-section > .side-label:hover { color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.sec-chev { display: flex; margin-left: 4px; opacity: 0; transition: opacity 0.1s, transform 0.1s; }
.sec-chev svg { width: 0.6875rem; height: 0.6875rem; }
.side-label:hover .sec-chev { opacity: 1; }
.side-section.open > .side-label .sec-chev { transform: rotate(90deg); }
.side-section > .side-section-body { display: none; }
.side-section.open > .side-section-body { display: block; }
.side-label .sec-more svg { width: 0.875rem; height: 0.875rem; }
.side-label .add + .add { margin-left: 2px; }
.side-label.time-label { cursor: default; }
.side-note { cursor: default; }
/* ChannelItem.svelte: p-1 rounded-xl, a size-3 Hashtag (size-3.5 Lock), the
   unread count badge and a Settings gear that shows on hover */
.channel-item { display: flex; align-items: center; gap: 4px; margin: 0 4px; padding: 4px; border-radius: 12px; font-size: 0.8125rem; line-height: 1.25rem; color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-400)'}; cursor: pointer; user-select: none; transition: background 0.15s; }
.channel-item:hover { background: ${itemHover}; }
.channel-item.active { background: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-900)'}; }
.channel-item.unread { color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }
.channel-item .ch-ico { width: 1rem; height: 1rem; margin-left: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.channel-item .ch-ico svg { width: 0.75rem; height: 0.75rem; }
.channel-item .ch-ico.lock svg { width: 0.875rem; height: 0.875rem; }
.channel-item .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.unread-badge { display: inline-flex; align-items: center; justify-content: center; height: 1rem; min-width: 1rem; padding: 0 4px; border-radius: 6px; flex-shrink: 0; font-size: 0.625rem; font-weight: 600; line-height: 1rem; ${isLight ? 'background: oklch(68.5% 0.169 237.323 / 0.1); color: oklch(58.8% 0.158 241.966);' : 'background: oklch(74.6% 0.16 232.661 / 0.1); color: oklch(82.8% 0.111 230.318);'} }
.channel-item .ch-settings { display: flex; padding: 2px; margin: 0 4px 0 2px; border-radius: 8px; opacity: 0; color: ${isLight ? 'inherit' : 'var(--color-base-300)'}; transition: opacity 0.15s; }
.channel-item:hover .ch-settings { opacity: 1; }
.channel-item .ch-settings svg { width: 0.875rem; height: 0.875rem; }
/* RecursiveFolder.svelte: py-1 px-1.5 rounded-xl, the Folder icon turning
   into a chevron on hover, children behind the same left rule as Pinned */
.folder-row { display: flex; align-items: center; gap: 6px; margin: 0 4px; padding: 4px 6px; border-radius: 12px; font-size: 0.8125rem; line-height: 1.25rem; color: ${textSoft}; cursor: pointer; transition: background 0.15s; }
.folder-row:hover { background: ${itemHover}; }
.folder-row svg { width: 0.875rem; height: 0.875rem; flex-shrink: 0; }
.folder-row .folder-chev { display: none; }
.folder-row .folder-chev svg { width: 0.75rem; height: 0.75rem; transition: transform 0.15s; }
.folder-row:hover .folder-ico { display: none; }
.folder-row:hover .folder-chev { display: flex; width: 0.875rem; justify-content: center; }
.side-folder.open .folder-chev svg { transform: rotate(90deg); }
.folder-children, .pinned-list { margin-left: 16px; padding-left: 4px; margin-top: 1px; border-left: 1px solid ${isLight ? 'var(--color-base-100)' : 'var(--color-base-900)'}; display: none; flex-direction: column; }
.side-folder.open .folder-children, .side-pinned-wrap.open .pinned-list { display: flex; }
.folder-children .side-item, .pinned-list .side-item { margin: 0; }
/* common/Folder.svelte header: py-1.5 pl-2 gap-1.5 text-xs text-gray-500,
   a size-3 ChevronDown/ChevronRight swapped, not rotated */
.side-pinned { gap: 6px; padding: 6px 8px; font-size: 0.75rem; color: var(--color-base-500); cursor: pointer; }
.side-pinned .pin-chev { display: flex; padding: 1px; }
.side-pinned .pin-chev svg { width: 0.75rem; height: 0.75rem; }
.side-pinned-wrap { margin-bottom: 4px; }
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
.side-user { gap: 12px; }

/* ---- More dropdowns (common/DropdownMenu.svelte): ChatMenu, UserMenu, the
   Chats header's More, submenus and the reaction picker ---- */
.tdp-menu.chat-menu { min-width: 12.5rem; }
.tdp-menu.user-menu { font-size: 0.75rem; }
.tdp-menu.chats-more { min-width: 10.625rem; }
.tdp-menu.submenu { min-width: 10rem; max-width: 200px; z-index: 10000; }
.tdp-menu .mi { display: flex; align-items: center; gap: 8px; width: 100%; height: 1.6875rem; padding: 0 8px; border: 0; border-radius: 12px; background: transparent; color: inherit; font: inherit; font-size: 0.8125rem; text-align: left; cursor: pointer; user-select: none; flex-shrink: 0; transition: background 0.15s; }
.tdp-menu .mi svg { width: 0.875rem; height: 0.875rem; flex-shrink: 0; }
.tdp-menu .mi .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chat-menu .mi:hover, .submenu .mi:hover, .chats-more .mi:hover { background: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-900)'}; }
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
.ph-temp { display: none; align-items: center; gap: 6px; margin-top: 4px; margin-bottom: 2px; width: fit-content; font-size: 0.75rem; color: var(--color-base-500); }
.ph-temp svg { width: 0.875rem; height: 0.875rem; }
body.temp-chat .ph-temp { display: flex; }
body.temp-chat .input-wrap > #message-input-container { border-style: dashed; border-color: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-800)'}; }
body.temp-chat .input-wrap > #message-input-container:hover { border-color: ${isLight ? 'var(--color-base-200)' : 'var(--color-base-700)'}; }

/* ---- Side panes: ChatControls and Thread sit after a resizer's border ---- */
.side-pane { flex: none; height: 100%; display: flex; flex-direction: column; min-height: 0; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; border-left: 1px solid ${isLight ? 'var(--color-base-50)' : 'color-mix(in srgb, var(--color-base-850) 30%, transparent)'}; position: relative; z-index: 10; }
.side-pane[hidden] { display: none; }
.controls-pane { width: 350px; }
.thread-pane { width: 420px; }
@media (max-width: 1023px) {
  .side-pane { position: absolute; top: 0; right: 0; bottom: 0; z-index: 40; box-shadow: -10px 0 30px rgb(0 0 0 / 0.15); }
}
.cc-tabs { display: flex; align-items: center; justify-content: space-between; padding: 8px; flex-shrink: 0; }
.cc-tab { padding: 4px 10px; font-size: 0.875rem; border-radius: 8px; white-space: nowrap; background: color-mix(in srgb, var(--color-base-${isLight ? '100' : '800'}) ${isLight ? '40' : '25'}%, transparent); color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-200)'}; }
.pane-close { display: flex; align-items: center; justify-content: center; padding: 4px; border-radius: 8px; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; cursor: pointer; }
.pane-close svg { width: 1rem; height: 1rem; }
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

/* ---- Channel (channel/Channel.svelte, Navbar, Messages, Message) ---- */
main.channel-mode > nav, main.channel-mode > #messages-container, main.channel-mode > .input-wrap { display: none; }
.channel-view { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.channel-view[hidden] { display: none; }
.ch-nav { display: flex; align-items: center; padding: 4px 12px; flex-shrink: 0; position: relative; z-index: 2; }
.ch-title { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; margin-left: 4px; font-size: 0.875rem; font-weight: 500; line-height: 1.25rem; color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-300)'}; }
.ch-title svg { width: 1rem; height: 1rem; flex-shrink: 0; }
.ch-nav-btns { display: flex; align-items: center; gap: 4px; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.ch-nav-btn { display: flex; align-items: center; gap: 4px; height: 1.75rem; min-width: 1.75rem; justify-content: center; padding: 0 6px; border-radius: 8px; cursor: pointer; transition: background 0.15s; }
.ch-nav-btn:hover { background: color-mix(in srgb, var(--color-base-${isLight ? '50' : '800'}) 60%, transparent); }
.ch-nav-btn svg { width: 1rem; height: 1rem; }
.ch-nav-btn .n { font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.ch-scroll { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 10px; scrollbar-width: none; }
.ch-intro { padding: 32px 16px 16px; display: flex; flex-direction: column; gap: 6px; }
.ch-intro .t { font-size: 1.125rem; font-weight: 500; line-height: 1.5rem; color: ${textMain}; }
.ch-intro .d { font-size: 0.75rem; line-height: 1.25rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.ch-intro-rule { margin: 0 16px 8px; border: 0; border-top: 1px solid color-mix(in srgb, var(--color-base-${isLight ? '100' : '800'}) ${isLight ? '60' : '40'}%, transparent); }
.cm { position: relative; padding: 0 16px; transition: background 0.1s; }
.cm.head { padding-top: 10px; padding-bottom: 2px; }
.cm:hover { background: color-mix(in srgb, var(--color-base-${isLight ? '300' : '700'}) 5%, transparent); }
.cm.pinned { background: ${isLight ? 'oklch(97.3% 0.071 103.193 / 0.2)' : 'oklch(97.3% 0.071 103.193 / 0.05)'}; }
.cm.replying { border-left: 4px solid oklch(62.3% 0.214 259.815); padding-left: 12px; background: ${isLight ? 'oklch(93.2% 0.032 255.585 / 0.1)' : 'oklch(93.2% 0.032 255.585 / 0.05)'}; }
.cm-pin-label { display: flex; align-items: center; gap: 4px; margin-left: 36px; margin-bottom: 2px; font-size: 0.6875rem; line-height: 1rem; }
.cm-pin-label svg { width: 0.75rem; height: 0.75rem; color: ${isLight ? 'oklch(79.5% 0.184 86.047)' : 'oklch(90.5% 0.182 98.111)'}; }
.cm-pin-label span { color: var(--color-base-500); }
.cm-row { display: flex; width: 100%; }
.cm-av { width: 1.5rem; flex-shrink: 0; }
.cm-av .av { width: 1.5rem; height: 1.5rem; margin-top: 2px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; font-size: 0.6875rem; font-weight: 600; color: #fff; overflow: hidden; }
.cm-av .av img { width: 100%; height: 100%; object-fit: cover; }
.cm-av .t2 { margin: 4px -4px 0; transform: translateY(1px); text-align: center; font-size: 0.6875rem; line-height: 1rem; font-variant-numeric: tabular-nums; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; opacity: 0; transition: opacity 0.1s; }
.cm:hover .cm-av .t2 { opacity: 1; }
.cm-body { flex: 1; min-width: 0; padding-left: 12px; }
.cm-meta { display: flex; align-items: baseline; gap: 6px; line-height: 1.25rem; }
.cm-name { font-size: 0.8125rem; font-weight: 500; color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-100)'}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cm-time { font-size: 0.6875rem; line-height: 1rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; transform: translateY(1px); flex-shrink: 0; }
.cm-text { font-size: 0.875rem; line-height: 1.375rem; color: ${proseText}; overflow-wrap: anywhere; }
.cm-text b { color: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; font-weight: 600; }
.cm-text code { font-size: 0.8125rem; padding: 1px 4px; border-radius: 6px; background: ${codeBg}; }
.cm-text .mention { color: ${isLight ? 'oklch(58.8% 0.158 241.966)' : 'oklch(82.8% 0.111 230.318)'}; }
.cm-text .edited { font-size: 0.625rem; color: var(--color-base-500); padding-left: 4px; }
.cm-edit textarea { width: 100%; resize: none; border: 0; outline: none; background: transparent; color: inherit; font: inherit; font-size: 0.875rem; line-height: 1.375rem; }
.cm-edit .btns { display: flex; justify-content: flex-end; gap: 6px; margin: 8px 0 4px; font-size: 0.875rem; }
.cm-edit .btns span { padding: 6px 14px; border-radius: 24px; cursor: pointer; }
.cm-edit .cancel { background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; color: ${isLight ? 'var(--color-base-800)' : 'var(--color-base-100)'}; }
.cm-edit .save { background: ${isLight ? 'var(--color-base-900)' : 'var(--color-base-0)'}; color: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-800)'}; }
/* Reply-to quote above a reply */
.cm-quote { position: relative; font-size: 0.75rem; margin-bottom: 4px; }
.cm-quote::before { content: ''; position: absolute; left: 12px; top: 8px; width: 24px; height: 12px; border-top: 1.5px solid; border-left: 1.5px solid; border-top-left-radius: 8px; border-color: ${isLight ? 'var(--color-base-200)' : 'var(--color-base-700)'}; }
.cm-quote .q { margin-left: 36px; display: flex; align-items: center; gap: 6px; min-width: 0; }
.cm-quote .q .av { width: 1rem; height: 1rem; margin-left: 2px; border-radius: 9999px; font-size: 0.5rem; display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0; }
.cm-quote .q .who { flex-shrink: 0; color: ${textMain}; }
.cm-quote .q .what { color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* The hover toolbar: rounded-lg bg-white dark:bg-gray-850 shadow-md p-0.5 */
.cm-tools { position: absolute; right: 4px; top: -12px; z-index: 30; display: flex; gap: 4px; padding: 2px; border-radius: 8px; background: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-850)'}; border: 1px solid color-mix(in srgb, var(--color-base-${isLight ? '100' : '850'}) 30%, transparent); box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); opacity: 0; pointer-events: none; transition: opacity 0.1s; color: ${textMain}; }
.cm:hover .cm-tools, .cm.tools-open .cm-tools { opacity: 1; pointer-events: auto; }
.cm-tools span { display: flex; padding: 4px; border-radius: 8px; cursor: pointer; transition: background 0.15s; }
.cm-tools span:hover { background: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-800)'}; }
.cm-tools svg { width: 1rem; height: 1rem; }
/* Reactions: min-h-6 rounded-lg px-1.5, blue when you reacted */
.cm-reacts { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 4px 0; }
.cm-react { display: flex; align-items: center; gap: 6px; min-height: 1.5rem; padding: 2px 6px; border-radius: 8px; font-size: 0.875rem; line-height: 1rem; cursor: pointer; background: color-mix(in srgb, var(--color-base-${isLight ? '300' : '500'}) 10%, transparent); outline: 1px solid transparent; transition: outline-color 0.15s; }
.cm-react:hover { outline-color: ${isLight ? 'color-mix(in srgb, var(--color-base-700) 30%, transparent)' : 'color-mix(in srgb, var(--color-base-300) 30%, transparent)'}; }
.cm-react.mine { background: oklch(80.9% 0.105 251.813 / 0.1); outline-color: oklch(62.3% 0.214 259.815 / 0.5); }
.cm-react .n { font-size: 0.6875rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.cm-react-add { display: flex; padding: 4px; border-radius: 8px; cursor: pointer; background: color-mix(in srgb, var(--color-base-500) 10%, transparent); color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; outline: 1px solid transparent; }
.cm-react-add:hover { outline-color: ${isLight ? 'color-mix(in srgb, var(--color-base-700) 30%, transparent)' : 'color-mix(in srgb, var(--color-base-300) 30%, transparent)'}; }
.cm-react-add svg { width: 1rem; height: 1rem; }
/* "N Replies - Last reply ..." opens the thread */
.cm-replies { display: flex; margin: -2px 0 6px; }
.cm-replies span.btn { display: flex; align-items: center; min-width: 0; padding: 4px 0; font-size: 0.6875rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; cursor: pointer; transition: color 0.15s; }
.cm-replies span.btn:hover { color: ${isLight ? 'var(--color-base-700)' : 'var(--color-base-300)'}; }
.cm-replies b { font-weight: 500; margin-right: 4px; }
.cm-replies svg { width: 0.625rem; height: 0.625rem; margin-left: 4px; }
/* channel/MessageInput.svelte: one compact rounded-2xl card */
.ch-input-wrap { padding: 0 12px 12px; flex-shrink: 0; position: relative; }
.ch-typing { position: absolute; left: 12px; right: 12px; top: -26px; padding: 0 4px; font-size: 0.75rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; display: none; align-items: center; gap: 6px; }
.ch-typing.show { display: flex; }
.ch-typing b { font-weight: 400; color: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; }
.ch-typing .dots { display: inline-flex; gap: 2px; }
.ch-typing .dots i { width: 4px; height: 4px; border-radius: 9999px; background: currentColor; animation: tdp-typing 1.2s infinite ease-in-out; }
.ch-typing .dots i:nth-child(2) { animation-delay: 0.15s; }
.ch-typing .dots i:nth-child(3) { animation-delay: 0.3s; }
@keyframes tdp-typing { 0%, 60%, 100% { opacity: 0.25; } 30% { opacity: 1; } }
.ch-input { display: flex; flex-direction: column; border-radius: 16px; border: 1px solid color-mix(in srgb, var(--color-base-${isLight ? '100' : '800'}) ${isLight ? '60' : '50'}%, transparent); background: ${isLight ? 'var(--color-base-0)' : 'color-mix(in srgb, var(--color-base-400) 5%, transparent)'}; box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1); color: ${isLight ? 'inherit' : 'var(--color-base-100)'}; transition: border-color 0.15s; }
.ch-input:hover, .ch-input:focus-within { border-color: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-800)'}; }
.ch-reply-bar { display: none; align-items: center; justify-content: space-between; padding: 8px 12px 0; font-size: 0.75rem; color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.ch-input.replying .ch-reply-bar { display: flex; }
.ch-reply-bar .x { display: flex; align-items: center; justify-content: center; width: 1.5rem; height: 1.5rem; border-radius: 6px; cursor: pointer; }
.ch-reply-bar .x:hover { background: ${isLight ? 'var(--color-base-50)' : 'var(--color-base-800)'}; }
.ch-reply-bar .x svg { width: 0.875rem; height: 0.875rem; }
.ch-edit { margin: 0 8px; padding: 8px 4px 2px; min-height: 1.375rem; max-height: 8rem; overflow: auto; outline: none; font-size: 0.875rem; line-height: 1.375rem; position: relative; }
.ch-edit:empty::before { content: attr(data-placeholder); position: absolute; color: #676767; pointer-events: none; }
.ch-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 6px 6px; }
.ch-plus, .ch-mic { width: 1.75rem; height: 1.75rem; display: flex; align-items: center; justify-content: center; border-radius: 8px; cursor: pointer; flex-shrink: 0; transition: background 0.15s, color 0.15s; }
.ch-plus { color: ${isLight ? 'var(--color-base-500)' : 'var(--color-base-400)'}; }
.ch-plus:hover { background: ${isLight ? 'var(--color-base-100)' : 'var(--color-base-800)'}; }
.ch-mic { color: ${isLight ? 'var(--color-base-600)' : 'var(--color-base-300)'}; }
.ch-plus svg, .ch-mic svg, .ch-send svg { width: 1rem; height: 1rem; }
.ch-right { display: flex; align-items: center; gap: 4px; }
.ch-send { width: 1.75rem; height: 1.75rem; border-radius: 9999px; display: flex; align-items: center; justify-content: center; background: ${isLight ? 'var(--color-base-200)' : 'var(--color-base-700)'}; color: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-900)'}; transition: background 0.15s; }
.ch-input.has-text .ch-send { background: ${isLight ? 'var(--color-base-1000)' : 'var(--color-base-0)'}; color: ${isLight ? 'var(--color-base-0)' : 'var(--color-base-1000)'}; cursor: pointer; }
.ch-input.has-text .ch-mic { display: none; }
/* Thread (channel/Thread.svelte) */
.th-head { display: flex; align-items: center; justify-content: space-between; min-height: 2.5rem; padding: 6px 16px; border-bottom: 1px solid color-mix(in srgb, var(--color-base-${isLight ? '100' : '800'}) ${isLight ? '60' : '40'}%, transparent); flex-shrink: 0; }
.th-head .t { font-size: 0.875rem; font-weight: 500; color: ${textMain}; }
.th-head .pane-close { width: 1.75rem; height: 1.75rem; }
.th-head .pane-close:hover { background: color-mix(in srgb, var(--color-base-${isLight ? '50' : '800'}) 60%, transparent); }
.thread-pane .ch-scroll { padding-top: 12px; }
.footer-note { text-align: center; font-size: 0.65625rem; color: ${textFaint}; padding: 4px 0 6px; }

/* Tooltip.svelte -> tippy theme 'dark' (app.css:379): rounded-lg bg-gray-950
   text-xs border border-gray-900 shadow-xl, content padding 5px 9px */
#tdp-tooltip { position: fixed; z-index: 300; max-width: 300px; padding: 5px 9px; border-radius: 8px; background: var(--color-base-950); border: 1px solid var(--color-base-900); color: #fff; font-size: 0.75rem; line-height: 1.35; box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1); pointer-events: none; opacity: 0; transition: opacity 0.1s; white-space: pre-line; }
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
  nav { padding-left: 10px; padding-right: 10px; }
  nav .nav-toggle { display: flex; }
  .app:not(.collapsed) nav .nav-toggle { display: none; }
  nav .nav-newchat { display: flex; }
  #messages-container > .message-listitem { padding: 0 12px; }
  .input-wrap { padding: 0 6px; }
  .placeholder { padding-left: 8px; padding-right: 8px; }
  .ph-model, .ph-sub { font-size: 1.5rem; line-height: 2rem; }
  .ph-logo { width: 2.25rem; height: 2.25rem; }
  .model-select { max-width: 8rem; }
}

${structural}
${gradientCSS}
</style>
<style>
${safeCSS}
</style>
</head>
<body data-initial-chat="${esc(opts.initialChat || 'default')}" data-sidebar-collapsed="${opts.initialCollapsed ? '1' : '0'}">
${opts.canvasScript ? '<canvas id="owui-theme-canvas-bg" style="position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:0;pointer-events:none;"></canvas>' : ''}
<div class="app">
  <div class="sidebar-rail">
    <div class="rail-group">
      <span class="rail-btn lg rail-logo" data-tip="Open Sidebar" data-tip-placement="right"><span><img src="${LOGO}" alt="">${SVG.panel}</span></span>
      <span class="rail-btn rail-action" data-chat="new" data-tip="New Chat" data-tip-placement="right" style="margin-top:4px"><span>${SVG.editPencil}</span></span>
      <span class="rail-btn rail-action" id="rail-search-button" data-tip="Search" data-tip-placement="right"><span>${SVG.search}</span></span>
      <span class="rail-btn rail-action" data-tip="Notes" data-tip-placement="right"><span>${SVG.notes}</span></span>
      <span class="rail-btn rail-action" data-tip="Workspace" data-tip-placement="right"><span>${SVG.workspace}</span></span>
      <span class="rail-btn rail-action" data-tip="Playground" data-tip-placement="right"><span>${SVG.code}</span></span>
    </div>
    <span class="rail-btn lg rail-action" id="rail-user" role="button" aria-label="User menu"><span><span class="avatar-wrap"><span class="rail-avatar"></span><span class="status-dot"></span></span></span></span>
  </div>
  <div id="backdrop"></div>
  <div class="sidebar-panel" id="sidebar">
    <div class="brand"><div class="brand-dot"><img src="${LOGO}" alt=""></div><span class="brand-name">Open WebUI</span><span class="brand-bell" role="button" aria-label="Notifications" data-tip="Notifications">${SVG.bell}</span><span class="panel-icon" data-tip="Close Sidebar">${SVG.panel}</span></div>
    <div class="side-item" data-chat="new">${SVG.editPencil} <span class="label">New Chat</span></div>
    <div class="side-item" id="sidebar-search-button" role="button">${SVG.search} <span class="label">Search</span></div>
    <div class="side-item">${SVG.notes} <span class="label">Notes</span></div>
    <div class="side-item">${SVG.workspace} <span class="label">Workspace</span></div>
    <div class="side-item">${SVG.code} <span class="label">Playground</span></div>
    <div class="side-scroll">
      <!-- Sidebar/Section.svelte: each header folds its section, with a
           chevron that shows on hover; Channels and Folders start closed
           upstream, Channels opens here to show one off -->
      <div class="side-section open" data-section="models">
        <div class="side-label" data-section-toggle role="button" aria-expanded="true">Models <span class="sec-chev">${SVG.chevron}</span></div>
        <div class="side-section-body"><div class="side-item" data-chat="new"><span class="avatar sm"></span> <span class="label">Preview Model</span></div></div>
      </div>
      <div class="side-section" data-section="notes">
        <div class="side-label" data-section-toggle role="button" aria-expanded="false">Notes <span class="sec-chev">${SVG.chevron}</span><span class="add" data-tip="New Note">${SVG.plus}</span></div>
        <div class="side-section-body"><div class="side-item side-note">${SVG.notes} <span class="label">Theme ideas</span></div></div>
      </div>
      <div class="side-section open" data-section="channels">
        <div class="side-label" data-section-toggle role="button" aria-expanded="true">Channels <span class="sec-chev">${SVG.chevron}</span><span class="add" data-tip="Create Channel">${SVG.plus}</span></div>
        <div class="side-section-body">
          <div class="channel-item unread" data-chat="channel:general"><span class="ch-ico">${SVG.hashtag}</span><span class="label">general</span><span class="unread-badge" title="Unread">3</span><span class="ch-settings" data-tip="Edit">${SVG.cog}</span></div>
          <div class="channel-item" data-chat="channel:design"><span class="ch-ico">${SVG.hashtag}</span><span class="label">design</span><span class="ch-settings" data-tip="Edit">${SVG.cog}</span></div>
          <div class="channel-item" data-chat="channel:theme-lab"><span class="ch-ico lock">${SVG.lock}</span><span class="label">theme-lab</span><span class="ch-settings" data-tip="Edit">${SVG.cog}</span></div>
        </div>
      </div>
      <div class="side-section" data-section="folders">
        <div class="side-label" data-section-toggle role="button" aria-expanded="false">Folders <span class="sec-chev">${SVG.chevron}</span><span class="add" data-tip="New Folder">${SVG.plus}</span></div>
        <div class="side-section-body">
          <div class="side-folder" data-folder="Theme work"><div class="folder-row" role="button" aria-expanded="false"><span class="folder-ico">${SVG.folder}</span><span class="folder-chev">${SVG.chevron}</span><span class="label">Theme work</span></div>
            <div class="folder-children"><div class="side-item" data-chat="launch"><span class="label">Launch checklist</span><span class="age">5d</span>${CHAT_MENU}</div></div></div>
        </div>
      </div>
      <div class="side-section open" data-section="chats">
        <div class="side-label" data-section-toggle role="button" aria-expanded="true">Chats <span class="sec-chev">${SVG.chevron}</span><span class="add sec-more" data-tip="More" aria-label="More">${SVG.moreHorizontal}</span></div>
        <div class="side-section-body">
          <!-- common/Folder.svelte: Pinned is open by default, its chats
               indented behind a left rule -->
          <div class="side-pinned-wrap open">
            <div class="side-pinned" role="button" aria-expanded="true"><span class="pin-chev">${SVG.chevronDownSm}</span><span class="label">Pinned</span></div>
            <div class="pinned-list">
              <div class="side-item" data-chat="brand"><span class="label">Brand palette v2</span><span class="age">2w</span>${CHAT_MENU}</div>
              <div class="side-item" data-chat="digest"><span class="label">Weekly theme digest</span><span class="age">3w</span>${CHAT_MENU}</div>
            </div>
          </div>
          <div class="side-label time-label">Today</div>
          <div class="side-item active" data-chat="default"><span class="label">Theme preview chat</span>${CHAT_MENU}</div>
          <div class="side-label time-label">Previous 7 days</div>
          <div class="side-item" data-chat="oklch"><span class="label">OKLCH color ramps</span><span class="age">1d</span>${CHAT_MENU}</div>
          <div class="side-item" data-chat="fx"><span class="label">Canvas FX ideas</span><span class="age">2d</span>${CHAT_MENU}</div>
          <div class="side-item" data-chat="gradient"><span class="label">Gradient inspiration</span><span class="age">3d</span>${CHAT_MENU}</div>
          <div class="side-item" data-chat="transparency"><span class="label">Structural transparency</span><span class="age">4d</span>${CHAT_MENU}</div>
          <div class="side-item" data-chat="notes"><span class="label">Preset gallery notes</span><span class="age">6d</span>${CHAT_MENU}</div>
        </div>
      </div>
    </div>
    <div class="side-inbox" id="side-inbox" hidden>No notifications found.</div>
    <div class="side-user" id="side-user" role="button" aria-label="User menu"><span class="avatar-wrap"><span class="avatar"></span><span class="status-dot"></span></span> You</div>
  </div>
  <main>
    <nav data-panel-tab-bar><span class="nav-btn nav-toggle" data-tip="Open Sidebar">${SVG.panel}</span><div class="panel-tab-strip" role="tablist" aria-label="Tabs"><div class="panel-tab"><span class="tab-main" role="tab" aria-selected="true">${SVG.tabChat}<span id="nav-title">Theme preview chat</span></span><span class="nav-chat-menu" id="chat-context-menu-button" role="button" aria-label="Chat actions">${SVG.dots}</span></div><span class="tab-new" role="button" aria-label="New tab" data-tip="New tab">${SVG.tabPlus}</span></div><span class="right" id="nav-right"><span class="nav-btn nav-newchat" data-tip="New Chat">${SVG.chatPlus}</span><span class="nav-btn temp-chat" id="temporary-chat-button" role="button" aria-label="Temporary Chat" aria-pressed="false" data-tip="Temporary Chat"><span class="off">${SVG.chatBubbleDotted}</span><span class="on">${SVG.chatBubbleDottedChecked}</span></span><span class="nav-btn nav-status" role="button" aria-label="Status" data-tip="Status">${SVG.status}</span><span class="nav-btn nav-split" role="button" aria-label="Split screen" data-tip="Split screen">${SVG.split}</span></span></nav>
    <div id="messages-container">
      ${userRow('Show me what this preset looks like on a real conversation.', false)}
      ${aiRow('Response Speed: 104.3 t/s | Total Duration: 2.418s | Prompt Evals: 147 | Eval Count: 236 | Session: 1854 tokens',
        '<p>Here you go: this mock chat mirrors Open WebUI\'s layout: <b>sidebar</b>, <b>message bubbles</b>, <code>inline code</code>, and the input bar below.</p>' +
        CODE('javascript', 'const theme = \'applied\';') +
        '<p>Every surface is painted by the preset\'s <code>--app-base-*</code> scale, the same variables the designer generates.</p>',
        null,
        { seconds: 6, body: 'The user wants to see the preset on realistic chat content. I should show the layout pieces the theme actually paints: the sidebar, a user bubble, inline code, a fenced code block, and the input shell, so every themed surface is visible at once.' })}
      ${userRow('Nice. The palette applies to every surface?', true)}
      ${aiRowMulti([
        {
          stats: 'Response Speed: 98.7 t/s | Total Duration: 1.9s | Eval Count: 164 | Session: 2018 tokens',
          body: '<p><b>Exactly.</b> Backgrounds, borders, and text all come from the preset, and Canvas FX or gradients render behind the whole interface.</p>',
          fups: [
            'How do I import one of these presets into my instance?',
            'Which presets look best with structural transparency enabled?',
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
      ])}
    </div>
    <div class="input-wrap">
      <div id="message-input-container">
        <div id="chat-input-container">
          <div id="chat-input" class="ProseMirror input-prose" contenteditable="false"><p class="is-editor-empty" data-placeholder="Send a Message"><br></p></div>
        </div>
        <div class="input-row">
          <span class="icon-btn" id="input-menu-button" role="button" aria-label="More" aria-haspopup="true" data-tip="More">${SVG.plusAlt}</span>
          <span class="input-divider"></span>
          <span class="input-pills" id="input-pills"></span>
          <span class="spacer"></span>
          <span class="model-select" id="model-selector-model-button" role="button" aria-haspopup="listbox"><span class="name">Preview Model</span>${SVG.chevronDown}</span>
          <span class="mic-btn controls" id="chat-controls-button" role="button" aria-label="Model controls" data-tip="Controls">${SVG.knobsInput}</span>
          <span class="mic-btn" data-tip="Dictate">${SVG.mic}</span>
          <button class="call-button bg-black text-white dark:bg-white dark:text-black rounded-full p-[5px] self-center" data-tip="Voice mode">${SVG.voice}</button>
        </div>
      </div>
      <div class="footer-note">Preview Model can make mistakes. Verify important information.</div>
    </div>
    <!-- channel/Channel.svelte: its own navbar, list and input (built by script) -->
    <div class="channel-view" id="channel-view" hidden></div>
  </main>
  <!-- ChatControls.svelte on desktop: a 350px pane after a resizer border -->
  <aside class="side-pane controls-pane" id="controls-pane" hidden aria-label="Controls"></aside>
  <!-- channel/Thread.svelte: a 420px pane beside the channel -->
  <aside class="side-pane thread-pane" id="thread-pane" hidden aria-label="Thread"></aside>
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
${opts.canvasScript ? `<script type="application/json" id="cfx-src">${JSON.stringify(opts.canvasScript).replace(/</g, '\\u003c')}</script>
<script>
(function () {
  var el = document.getElementById('cfx-src');
  var canvas = document.getElementById('owui-theme-canvas-bg');
  if (!el || !canvas) return;
  var report = function (text) { try { parent.postMessage({ __tdpPreview: true, kind: 'status', text: text }, '*'); } catch (e) {} };
  if (!canvas.transferControlToOffscreen) { report('Live Canvas FX preview needs a browser with OffscreenCanvas support.'); return; }
  var src;
  try { src = JSON.parse(el.textContent); } catch (e) { return; }
  // A frame that was just added can run this before it has a size, and a
  // script started at 0x0 can divide by it, so wait until it has one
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
  // The same colors as CanvasContext.palette (theme_designer_pro_event.py)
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
  // What the mock chat says about itself (see sendContext), kept until the
  // worker starts
  var toWorker = null, waiting = null;
  window.addEventListener('tdp-context', function (e) {
    var m = Object.assign({ type: 'context' }, e.detail);
    if (toWorker) toWorker(m);
    else if (!('exactTokens' in m)) waiting = m;
  });
  var started = false;
  var start = function () {
    if (started || !window.innerWidth || !window.innerHeight) return;
    started = true;
    window.removeEventListener('resize', start);
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    var url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
    var worker;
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
    if (waiting) { wpost(waiting); waiting = null; }
    window.addEventListener('tdp-palette', function () {
      var before = lastTheme, t = theme();
      if (t && lastTheme !== before) wpost(t);
    });
    var pend = null, raf = null;
    var pump = function () { raf = null; if (pend) { wpost(pend); pend = null; } };
    var qm = function (x, y) { pend = { type: 'mousemove', x: x, y: y }; if (!raf) raf = requestAnimationFrame(pump); };
    var xy = function (e) { try { return { x: e.clientX, y: e.clientY }; } catch (err) { return null; } };
    window.addEventListener('mousemove', function (e) { var p = xy(e); if (p) qm(p.x, p.y); }, { passive: true });
    window.addEventListener('click', function (e) { var p = xy(e); if (p) wpost({ type: 'click', x: p.x, y: p.y }); }, true);
    window.addEventListener('mousedown', function (e) { var p = xy(e); if (p) wpost({ type: 'mousedown', x: p.x, y: p.y }); }, true);
    window.addEventListener('mouseup', function (e) { var p = xy(e); if (p) wpost({ type: 'mouseup', x: p.x, y: p.y }); }, true);
    window.addEventListener('touchstart', function (e) { try { var t = e.touches[0]; if (t) wpost({ type: 'mousedown', x: t.clientX, y: t.clientY }); } catch (err) {} }, { passive: true });
    window.addEventListener('touchmove', function (e) { try { var t = e.touches[0]; if (t) qm(t.clientX, t.clientY); } catch (err) {} }, { passive: true });
    window.addEventListener('resize', function () { if (window.innerWidth && window.innerHeight) wpost({ type: 'resize', width: window.innerWidth, height: window.innerHeight }); });
  };
  window.addEventListener('resize', start);
  (function wait() { start(); if (!started) requestAnimationFrame(wait); })();
})();
</script>` : ''}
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
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') post('escape', {}); });
})();

(function () {
  var msgs = document.getElementById('messages-container');
  var navTitle = document.getElementById('nav-title');
  if (!msgs || !navTitle) return;
  var EYE_SVG = ${JSON.stringify(SVG.eyeSlash)};

  var MSG_ACTIONS_TPL = ${JSON.stringify(MSG_ACTIONS_TPL)};
  function msgActions(stats, pagerHtml) {
    var tip = String(stats || '').split(' | ').join('\\n')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    var row = MSG_ACTIONS_TPL.replace('__TDP_STATS__', tip);
    return pagerHtml ? row.replace('<div class="msg-actions">', '<div class="msg-actions">' + pagerHtml) : row;
  }

  function branchPager(i, n) {
    return '<div class="branch-pager">' +
      '<span class="branch-nav branch-prev">' + BRANCH_PREV + '</span>' +
      '<span class="branch-count">' + (i + 1) + '/' + n + '</span>' +
      '<span class="branch-nav branch-next">' + BRANCH_NEXT + '</span>' +
      '</div>';
  }
  var USER_ACTIONS = ${JSON.stringify(USER_ACTIONS)};
  var DATE_LABEL = '';
  var USER_ACTIONS_DEL = ${JSON.stringify(USER_ACTIONS_DEL)};
  var THOUGHT_CHEVRON = ${JSON.stringify(SVG.chevronDown)};
  var BRANCH_PREV = ${JSON.stringify(ACTION_SVG.prevMsg)};
  var BRANCH_NEXT = ${JSON.stringify(ACTION_SVG.nextMsg)};

  // Follow-ups only render on the last message upstream, and each of these
  // conversations has exactly one reply — so every ai() call may carry them.
  function followUps(items) {
    if (!items || !items.length) return '';
    return '<div class="followups-wrap"><div class="followups">' +
      '<div class="followups-title">Follow up</div><div class="followups-list">' +
      items.map(function (q, i) {
        return '<div class="followup" data-tip="' + q + '">' + q + '</div>' + (i < items.length - 1 ? '<hr>' : '');
      }).join('') +
      '</div></div></div>';
  }

  // Mirrors the outer thoughtBlock — reasoning collapsible, collapsed first
  function thought(t) {
    if (!t) return '';
    return '<div class="thought" role="button">Thought for ' + t.seconds + ' seconds' + THOUGHT_CHEVRON + '</div>' +
      '<div class="thought-body markdown-prose" hidden><blockquote>' + t.body + '</blockquote></div>';
  }
  function aiMulti(variants) {
    var n = variants.length;
    return '<div class="message-listitem group"><div class="msg">' +
      '<div class="ai-avatar"><img src="${LOGO}" alt=""></div>' +
      '<div class="ai-col flex-auto w-0 pl-1 relative">' +
      '<div class="ai-model">Preview Model</div>' +
      '<div class="branches">' +
      variants.map(function (v, i) {
        return '<div class="branch' + (i === 0 ? ' active' : '') + '">' +
          '<div class="ai-stats">' + v.stats + '</div>' +
          '<div class="chat-assistant w-full min-w-full">' + thought(v.thought) +
          '<div class="markdown-prose">' + v.body + '</div>' +
          msgActions(v.stats, n > 1 ? branchPager(i, n) : '') +
          followUps(v.fups || null) +
          '</div></div>';
      }).join('') +
      '</div></div></div></div>';
  }
  function ai(stats, body, fups, t) {
    return aiMulti([{ stats: stats, body: body, fups: fups, thought: t }]);
  }
  // notFirst mirrors UserMessage.svelte's !isFirstMessage gate on Delete
  function user(text, notFirst) {
    return (notFirst ? '' : '<div class="msg-date"><time>' + (DATE_LABEL || 'Today at 9:41 AM') + '</time></div>') +
      '<div class="message-listitem group"><div class="msg user-message group">' +
      '<div class="chat-user w-full min-w-full">' +
      '<div class="bubble-row"><div class="bubble rounded-3xl max-w-[90%] px-4 py-1.5 bg-base-50 dark:bg-base-850"><div class="markdown-prose">' + text + '</div></div></div>' +
      (notFirst ? USER_ACTIONS_DEL : USER_ACTIONS) +
      '</div></div></div>';
  }

  var CHATS = {
    'default': { title: 'Theme preview chat', html: msgs.innerHTML },
    'oklch': {
      title: 'OKLCH color ramps',
      html: user('How does the 12-step gray ramp work?') +
        ai('Response Speed: 112.6 t/s | Total Duration: 3.1s | Eval Count: 301 | Session: 2410 tokens',
          '<p>Each mode generates twelve <code>--color-gray-*</code> steps from a single OKLCH base. Tables inherit the palette too:</p>' +
          '<table><thead><tr><th>Step</th><th>Lightness</th><th>Typical use</th></tr></thead><tbody>' +
          '<tr><td><code>50</code></td><td>98%</td><td>Light backgrounds</td></tr>' +
          '<tr><td><code>850</code></td><td>27%</td><td>Bubbles, panels</td></tr>' +
          '<tr><td><code>950</code></td><td>16%</td><td>Sidebar</td></tr>' +
          '</tbody></table>' +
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
              '<p>Browse the <a>preset gallery</a> for ready-made packs. Every one imports with a single URL.</p>',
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
      title: 'Structural transparency',
      html: user('How do effects show through the interface?') +
        ai('Response Speed: 108.9 t/s | Total Duration: 2.8s | Eval Count: 264 | Session: 2035 tokens',
          '<h4>The structural layer</h4>' +
          '<p>When Canvas FX or a gradient is active, layout containers turn <code>transparent</code> so the effect shines through, while the sidebar keeps a frosted-glass backdrop for readability.</p>' +
          '<p>Portaled menus and dialogs live <b>outside</b> the app container, so they stay opaque and every dropdown stays readable.</p>',
          ['Which containers get transparency applied?',
           'How do I keep code blocks readable over an effect?',
           'Does the frosted sidebar cost much performance?'],
          { seconds: 12, body: 'They are asking how effects remain visible behind the UI. The key is the structural layer: it clears backgrounds on the layout wrappers while the sidebar keeps a frosted backdrop, and portaled overlays are deliberately left opaque so menus stay legible.' })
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
          '<ul><li><b>Koi Pond</b> and <b>Midsummer</b> joined the themes</li>' +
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
      title: 'New Chat',
      // Placeholder.svelte on dev: the model (it has a description, so no
      // greeting), the message box moved up into the middle, and Recent
      html: '<div class="placeholder">' +
        '<div class="ph-head">' +
        '<div class="ph-temp" data-tip="This chat won\\'t appear in history and your messages will not be saved.">' + EYE_SVG + 'Temporary Chat</div>' +
        '<div class="ph-title"><span class="ph-logo"><img src="${LOGO}" alt=""></span><span class="ph-model">Preview Model</span></div>' +
        '<div class="ph-sub">Shows your theme on a chat before you install it.</div>' +
        '</div>' +
        '<div class="ph-input-slot"></div>' +
        '<div class="ph-recent"><div class="ph-label">Recent</div>' +
        [['default', 'Theme preview chat', '1h'], ['oklch', 'OKLCH color ramps', '1d'], ['fx', 'Canvas FX ideas', '2d'], ['gradient', 'Gradient inspiration', '3d'], ['transparency', 'Structural transparency', '4d']]
          .map(function (r) { return '<div class="ph-recent-row" data-chat="' + r[0] + '"><span class="t">' + r[1] + '</span><span class="a">' + r[2] + '</span></div>'; }).join('') +
        '</div></div>'
    }
  };

  var mainEl = document.querySelector('main');
  function openChat(key) {
    var channel = key.indexOf('channel:') === 0;
    var chat = CHATS[key];
    if (!chat && !channel) return;
    stopReply();
    currentKey = key;
    document.querySelectorAll('.side-item.active, .channel-item.active').forEach(function (a) { a.classList.remove('active'); });
    if (key !== 'new') {
      document.querySelectorAll('.side-scroll [data-chat="' + key + '"]').forEach(function (item) {
        item.classList.add('active');
        item.classList.remove('unread');
        var dot = item.querySelector('.unread-dot, .unread-badge');
        if (dot) dot.remove();
      });
    }
    // A saved chat is never temporary; the Thread and Controls panes belong
    // to the view they were opened from
    if (key !== 'new' && window.__tdpTemp) window.__tdpTemp(false);
    if (window.__tdpPanes) window.__tdpPanes.closeAll(channel);
    mainEl.classList.toggle('channel-mode', channel);
    if (channel) {
      if (window.__tdpChannel) window.__tdpChannel.open(key.slice(8));
      sendContext(true);
      try { parent.postMessage({ __tdpPreview: true, kind: 'chatchange', chat: key }, '*'); } catch (e) {}
      return;
    }
    if (window.__tdpChannel) window.__tdpChannel.close();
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
    // the offset is measured, so it has to be recomputed for the new content
    if (window.__tdpApplyInset) window.__tdpApplyInset();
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

  // Branch pager: show the previous/next regenerated variant. Bounds are
  // guarded like showPreviousMessage/showNextMessage upstream.
  msgs.addEventListener('click', function (e) {
    var nav = e.target && e.target.closest ? e.target.closest('.branch-nav') : null;
    if (!nav || !msgs.contains(nav)) return;
    var wrap = nav.closest('.branches');
    if (!wrap) return;
    var branches = [].slice.call(wrap.children);
    var cur = -1;
    branches.forEach(function (b, i) { if (b.classList.contains('active')) cur = i; });
    var next = nav.classList.contains('branch-next') ? cur + 1 : cur - 1;
    if (cur < 0 || next < 0 || next >= branches.length) return;
    branches[cur].classList.remove('active');
    branches[next].classList.add('active');
  });

  // Reasoning collapsibles toggle like Collapsible.svelte. Delegated from the
  // container so chat switches (which replace innerHTML) keep working.
  msgs.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.thought') : null;
    if (!t || !msgs.contains(t)) return;
    var body = t.nextElementSibling;
    if (!body || !body.classList.contains('thought-body')) return;
    var open = body.hasAttribute('hidden');
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
    t.classList.toggle('open', open);
  });

  // Follow-ups get answered. Nothing typed is sent here (channels take
  // typing), but a follow-up on the last reply is sent as your message and
  // Preview Model streams an answer, with follow-ups of its own. The chat
  // grows like a real one, so a Canvas FX script that reacts to the chat has
  // something to react to.
  var REPLIES = ${JSON.stringify(MOCK_REPLIES)};
  var currentKey = 'default';
  var reply = null;

  function escText(t) { return String(t).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;'); }
  function textLength(html) { var d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').length; }
  function askedHere() {
    var out = {};
    msgs.querySelectorAll('.chat-user').forEach(function (el) { out[(el.textContent || '').trim()] = true; });
    return out;
  }
  // The next questions not yet asked in this chat, after the one just asked
  function nextFollowUps(from) {
    var asked = askedHere(), out = [];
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
  function nearBottom() { return msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 80; }

  function stopReply() {
    if (!reply) return;
    clearTimeout(reply.timer);
    reply = null;
  }

  function answer(q) {
    var at = -1;
    REPLIES.forEach(function (r, i) { if (r.q === q) at = i; });
    var body = at >= 0 ? REPLIES[at].body : '<p>Good question. Try it in the designer: every change shows here as you make it.</p>';
    msgs.querySelectorAll('.followups-wrap').forEach(function (w) { w.remove(); });
    msgs.insertAdjacentHTML('beforeend', user(escText(q), true));
    var fups = nextFollowUps(at);
    var promptTokens = Math.ceil(contextNow().chars / 4);
    var tokens = Math.ceil(textLength(body) / 4);
    var speed = 92 + Math.random() * 24;
    var stats = 'Response Speed: ' + speed.toFixed(1) + ' t/s | Total Duration: ' + (tokens / speed + 0.4).toFixed(2) +
      's | Eval Count: ' + tokens + ' | Session: ' + (promptTokens + tokens) + ' tokens';
    var done = ai(stats, body, fups.length ? fups : null);
    // The finished exchange is the chat's from now on, so switching chats or
    // modes mid-reply keeps it whole
    CHATS[currentKey].html = msgs.innerHTML + done;
    grown[currentKey] = true;
    if (window.__tdpState) window.__tdpState.save();

    msgs.insertAdjacentHTML('beforeend', ai('', '<span class="tdp-wait"><i></i><i></i><i></i></span>', null));
    var row = msgs.lastElementChild;
    row.classList.add('streaming');
    var prose = row.querySelector('.markdown-prose');
    msgs.scrollTop = msgs.scrollHeight;
    var parts = pieces(body), shown = 0, html = '';
    function finish() {
      reply = null;
      var stick = nearBottom();
      row.outerHTML = done;
      if (stick) msgs.scrollTop = msgs.scrollHeight;
      // What the socket hook hands a script once the reply ends: the exact count
      sendContext(true);
      window.dispatchEvent(new CustomEvent('tdp-context', { detail: {
        exactTokens: promptTokens + tokens, promptTokens: promptTokens, completionTokens: tokens, source: 'socket'
      } }));
    }
    function tick() {
      var stick = nearBottom();
      for (var n = 0; n < 2 && shown < parts.length; n++) html += parts[shown++];
      prose.innerHTML = html;
      if (stick) msgs.scrollTop = msgs.scrollHeight;
      if (shown < parts.length) reply.timer = setTimeout(tick, 32);
      else finish();
    }
    reply = { timer: setTimeout(tick, 550) };
  }

  msgs.addEventListener('click', function (e) {
    var f = e.target && e.target.closest ? e.target.closest('.followup') : null;
    if (!f || !msgs.contains(f) || reply) return;
    answer((f.getAttribute('data-tip') || f.textContent || '').trim());
  });

  // What the bootloader sends a Canvas FX script about the chat: the message
  // count, characters and estimated tokens, at most every 2 seconds while the
  // chat changes, and straight away for another chat. Nothing in a channel.
  function contextNow() {
    if (mainEl.classList.contains('channel-mode')) return { messages: 0, chars: 0, estimatedTokens: 0 };
    var chars = 0;
    msgs.querySelectorAll('.chat-user, .chat-assistant').forEach(function (el) { chars += (el.textContent || '').length; });
    return { messages: msgs.querySelectorAll('.message-listitem').length, chars: chars, estimatedTokens: Math.ceil(chars / 4) };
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
      if (!CHATS[k] || typeof savedChats[k] !== 'string') return;
      CHATS[k].html = savedChats[k];
      grown[k] = true;
    });
    if (grown['default']) msgs.innerHTML = CHATS['default'].html;
  }
  if (window.__tdpState) window.__tdpState.add('chats', function () {
    var out = {};
    Object.keys(grown).forEach(function (k) { out[k] = CHATS[k].html; });
    return out;
  });

  var initial = document.body.getAttribute('data-initial-chat');
  // Channels are set up by a later script, so they open once it has run
  if (initial && initial !== 'default' && (CHATS[initial] || initial.indexOf('channel:') === 0)) setTimeout(function () { openChat(initial); }, 0);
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

  function setCollapsed(on) {
    app.classList.toggle('collapsed', on);
    syncSidebarId(on);
    try { parent.postMessage({ __tdpPreview: true, kind: 'sidebarchange', collapsed: on }, '*'); } catch (e) {}
  }

  toggle.addEventListener('click', function (e) { e.stopPropagation(); setCollapsed(true); });

  // The rail expands when you click the logo or empty space, but its action
  // buttons don't — upstream each one calls stopImmediatePropagation so it
  // runs its own handler instead of the enclosing expand button. The New Chat
  // pencil therefore opens the New Chat view with the sidebar still collapsed,
  // and the user menu sits outside that button entirely.
  rail.addEventListener('click', function () { setCollapsed(false); });
  rail.querySelectorAll('.rail-action').forEach(function (el) {
    el.addEventListener('click', function (e) { e.stopPropagation(); });
  });
  if (navToggle) navToggle.addEventListener('click', function (e) { e.stopPropagation(); setCollapsed(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setCollapsed(true); });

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
    }
  });
})();

// Tippy-style tooltips (Tooltip.svelte, theme 'dark'). One fixed element,
// delegated hover, placements top (default) / bottom / right matching the
// upstream call sites. Delegation keeps injected chat HTML working.
(function () {
  var tip = document.createElement('div');
  tip.id = 'tdp-tooltip';
  document.body.appendChild(tip);
  var current = null;
  document.addEventListener('mouseover', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
    if (el === current) return;
    current = el;
    if (!el) { tip.classList.remove('show'); return; }
    tip.textContent = el.getAttribute('data-tip');
    tip.classList.toggle('pre', tip.textContent.indexOf('\\n') !== -1);
    tip.classList.add('show');
    var r = el.getBoundingClientRect();
    var p = el.getAttribute('data-tip-placement') || 'top';
    var tw = tip.offsetWidth, th = tip.offsetHeight, x, y;
    if (p === 'bottom') { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 6; }
    else if (p === 'right') { x = r.right + 6; y = r.top + r.height / 2 - th / 2; }
    else { x = r.left + r.width / 2 - tw / 2; y = r.top - th - 6; }
    x = Math.max(4, Math.min(x, window.innerWidth - tw - 4));
    y = Math.max(4, Math.min(y, window.innerHeight - th - 4));
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  });
  document.addEventListener('mouseleave', function () { current = null; tip.classList.remove('show'); }, true);
})();

// The input bar's menus as mocks that work: More (InputMenu.svelte, which
// on dev also holds what IntegrationsMenu.svelte shows) and the model selector
// (ModelSelector/Selector.svelte). Each is portaled to <body> and opens above
// its button, as Dropdown.svelte flips up at the bottom of the screen, and
// carries the upstream class names so a preset's CSS reaches it too. They
// show what an admin sees with web search, image generation and three tools
// set up; a row that would upload, capture or fetch just closes the menu.
(function () {
  var moreBtn = document.getElementById('input-menu-button');
  var modelBtn = document.getElementById('model-selector-model-button');
  var pills = document.getElementById('input-pills');
  if (!moreBtn || !modelBtn || !pills) return;
  var I = ${JSON.stringify({ captureFrame: SVG.captureFrame, attachments: SVG.attachments, captureAudio: SVG.captureAudio, cog6: SVG.cog6, mic: SVG.mic, share: SVG.share, download: SVG.download, editPencil: SVG.editPencil, chatCheck: SVG.chatCheck, pin: SVG.pin, pinSlash: SVG.pinSlash, copy: SVG.copy, folder: SVG.folder, archiveBox: SVG.archiveBox, trash: SVG.trash, cog: SVG.cog, logOut: SVG.logOut, emojiFace: SVG.emojiFace, user: SVG.user, workspace: SVG.workspace, notes: SVG.notes, code: SVG.code, checkAlt: SVG.check, clip: SVG.clip, camera: SVG.camera, globeAlt: SVG.globeAlt, documentArrowUp: SVG.documentArrowUp, pageEdit: SVG.pageEdit, database: SVG.database, clockRotateRight: SVG.clockRotateRight, chevronRightAlt: SVG.chevronRightAlt, chevronLeft: SVG.chevronLeft, chevronDown: SVG.chevronDown, wrench: SVG.wrench, searchAlt: SVG.searchAlt, photo: SVG.photo, terminal: SVG.terminal, check: SVG.check, keyframes: SVG.keyframes, documentPage: SVG.documentPage, dots: SVG.dots, globePill: SVG.globePill, photoPill: SVG.photoPill, terminalPill: SVG.terminalPill, wrenchPill: SVG.wrenchPill, xMark: SVG.xMark })};
  var LOGO_SRC = ${JSON.stringify(LOGO)};
  var D = ${JSON.stringify(DEV_ICONS)};

  var TOOLS = ['Web Scraper', 'Calculator', 'Weather'];
  var FILES = ['palette-notes.md', 'brand-guidelines.pdf', 'dark-mode-screenshot.png', 'theme-export.json'];
  var NOTES = ['Theme ideas', 'Font pairings'];
  var KNOWLEDGE = [
    { name: 'Design System', files: ['tokens.json', 'components.md'] },
    { name: 'Product Docs', files: ['getting-started.md', 'faq.md'] }
  ];
  var MODELS = [
    { name: 'Preview Model' }, { name: 'Preview Model Mini' }, { name: 'Reasoning Model' },
    { name: 'Vision Model' }, { name: 'Local Model', size: '8B' }
  ];
  var state = { webSearch: false, image: false, code: false, tools: [false, false, false], model: 0, compare: false };
  var open = null;

  function chats() {
    var out = [];
    document.querySelectorAll('.side-scroll [data-chat] .label').forEach(function (el) {
      if (el.closest('[data-chat="new"]')) return;
      if (out.indexOf(el.textContent) === -1) out.push(el.textContent);
    });
    return out;
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function chev() { return '<span class="chev">' + I.chevronRightAlt + '</span>'; }
  function sw(on) { return '<span class="tdp-switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '"></span>'; }
  function row(act, ico, label, more) {
    return '<button type="button" class="tdp-row" data-act="' + act + '">' + ico + '<span class="label">' + label + '</span>' + (more || '') + '</button>';
  }
  function toggleRow(key, ico, label) {
    return '<button type="button" class="tdp-row" data-act="toggle:' + key + '" aria-pressed="' + state[key] + '"><span class="ico' + (key === 'webSearch' ? '' : ' sm') + '">' + ico + '</span><span class="label">' + label + '</span>' + sw(state[key]) + '</button>';
  }
  function isNewChat() { var n = document.querySelector('nav'); return !!(n && n.classList.contains('is-new')); }

  // ---- Opening, placing and closing ----

  function hideTip() { var t = document.getElementById('tdp-tooltip'); if (t) t.classList.remove('show'); }

  function close() {
    if (!open) return;
    closeSub();
    open.el.remove();
    open.trigger.setAttribute('aria-expanded', 'false');
    if (open.ctx && open.ctx.onClose) open.ctx.onClose();
    open = null;
  }

  // Where each menu sits: Dropdown.svelte puts a menu's left edge (start) or
  // right edge (end) on its trigger, 4px off it and 16px from the window's
  // edges; Selector.svelte uses end, 2px and 8px
  var SPECS = {
    more: { align: 'start', gap: 4, pad: 16 },
    model: { align: 'end', gap: 2, pad: 8 }, chat: { align: 'start', gap: 4, pad: 16 },
    user: { align: 'end', gap: 4, pad: 16 }, chatsMore: { align: 'end', gap: 4, pad: 16 },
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
    if (kind === 'more') renderMore(view || 'root', 'from-left');
    else if (kind === 'model') renderModels();
    else RENDER[kind](el, open.ctx);
    place();
    el.addEventListener('click', onMenuClick);
    el.addEventListener('mouseover', onMenuHover);
    requestAnimationFrame(function () { if (open && open.el === el) el.classList.add('in'); });
  }

  // Both open downward unless there is more room above (the input bar's and
  // the user menu flip up; a chat's opens down)
  function place() {
    if (!open) return;
    var el = open.el, r = open.trigger.getBoundingClientRect();
    var spec = SPECS[open.kind];
    var w = el.offsetWidth, h = el.offsetHeight;
    // An end-aligned menu is placed by its right edge, so only that side
    // keeps the gap from the window
    var left = spec.align === 'end' ? r.right - w : r.left;
    left = Math.min(left, window.innerWidth - w - spec.pad);
    if (spec.align !== 'end') left = Math.max(spec.pad, left);
    left = Math.max(4, left);
    var below = window.innerHeight - r.bottom;
    var top = below >= r.top ? r.bottom + spec.gap : r.top - spec.gap - h;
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
    sub.setAttribute('role', 'menu');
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
    if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  }, true);
  window.addEventListener('resize', place);

  moreBtn.addEventListener('click', function () { show('more', moreBtn); });
  modelBtn.addEventListener('click', function () { show('model', modelBtn); });

  // ---- More ----

  // InputMenu.svelte on dev: one w-70 menu whose rows open their page in
  // place. The first page has Upload Files, Capture and Attachments, then,
  // under a rule, what IntegrationsMenu.svelte used to hold in a menu of its
  // own: Tools and the Image, Web Search and Code Interpreter switches.
  var PARENT = { capture: 'root', attachments: 'root', tools: 'root', files: 'attachments', notes: 'attachments', knowledge: 'attachments', chats: 'attachments' };
  function back(title, extra) {
    return '<div class="tdp-head"><button type="button" class="tdp-row back" data-act="back">' + I.chevronLeft + '<span class="label">' + title + '</span></button>' + (extra || '') + '</div>';
  }
  function renderMore(view, fly) {
    var el = open.el;
    el.className = 'tdp-menu input-menu app-dropdown-menu rounded-xl p-0.5 border border-base-100 dark:border-base-800 z-50 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg w-70' + (open.el.classList.contains('in') ? ' in' : '');
    el.setAttribute('role', 'menu');
    open.view = view;
    var html;
    if (view === 'root') {
      html = row('close', I.clip, 'Upload Files') +
        row('tab:capture', I.captureFrame, 'Capture', chev()) +
        row('tab:attachments', I.attachments, 'Attachments', chev()) +
        '<div class="tdp-divider" role="separator"></div>' +
        row('tab:tools', I.wrench, 'Tools <span class="count">' + TOOLS.length + '</span>', chev()) +
        toggleRow('image', I.photo, 'Image') +
        toggleRow('webSearch', I.globeAlt, 'Web Search') +
        toggleRow('code', I.terminal, 'Code Interpreter');
    } else if (view === 'capture') {
      html = back('Capture') + row('close', I.mic, 'Record') + row('close', I.captureAudio, 'Capture Audio') + row('close', I.camera, 'Screenshot');
    } else if (view === 'attachments') {
      html = back('Attachments') +
        row('close', I.globeAlt, 'Attach Webpage') +
        row('tab:files', I.documentArrowUp, 'Attach Files', chev()) +
        row('tab:notes', I.pageEdit, 'Attach Notes', chev()) +
        row('tab:knowledge', I.database, 'Attach Knowledge', chev()) +
        row('tab:chats', I.clockRotateRight, 'Reference Chats', chev());
    } else if (view === 'tools') {
      html = back('Tools <span class="count">' + TOOLS.length + '</span>', '<span class="tdp-gear" data-act="close" role="button" aria-label="Manage tools">' + I.cog6 + '</span>') +
        '<div class="tdp-search">' + I.searchAlt + '<input placeholder="Search tools" autocomplete="off"></div>' +
        '<div class="tdp-list"></div>';
    } else {
      var t = SUBTABS[view];
      html = back(t.title) +
        '<div class="tdp-search">' + I.searchAlt + '<input placeholder="' + t.placeholder + '" autocomplete="off"></div>' +
        '<div class="tdp-list"></div>';
    }
    el.innerHTML = '<div class="tdp-view ' + fly + '">' + html + '</div>';
    var input = el.querySelector('input');
    if (input && view === 'tools') { input.addEventListener('input', function () { fillTools(input.value); }); fillTools(''); }
    else if (input) { input.addEventListener('input', function () { fillList(view, input.value); }); fillList(view, ''); }
    place();
  }

  var SUBTABS = {
    files: { title: 'Files', placeholder: 'Search Files', empty: 'No files found', items: function () { return FILES; } },
    notes: { title: 'Notes', placeholder: 'Search Notes', empty: 'No notes found', items: function () { return NOTES; } },
    knowledge: { title: 'Knowledge', placeholder: 'Search Knowledge', empty: 'No knowledge bases found.', items: function () { return KNOWLEDGE.map(function (k) { return k.name; }); } },
    chats: { title: 'Chats', placeholder: 'Search Chats', empty: 'No chats found', items: chats }
  };

  function fillList(view, q) {
    var list = open.el.querySelector('.tdp-list');
    var t = SUBTABS[view];
    var items = t.items().filter(function (n) { return n.toLowerCase().indexOf(q.trim().toLowerCase()) !== -1; });
    if (!items.length) { list.innerHTML = '<div class="tdp-empty">' + t.empty + '</div>'; place(); return; }
    list.innerHTML = items.map(function (name, i) {
      var hl = i === 0 ? ' hl' : '';
      if (view === 'knowledge') {
        var kb = KNOWLEDGE.filter(function (k) { return k.name === name; })[0];
        return '<div class="tdp-row item' + hl + '" data-act="close"><span class="ico sm">' + I.database + '</span><span class="label">' + esc(name) + '</span>' +
          '<span class="expand" data-act="expand" role="button" aria-label="Show files">' + I.chevronRightAlt + '</span></div>' +
          '<div class="tdp-kb-files" hidden>' + kb.files.map(function (f) {
            return '<div class="tdp-row item" data-act="close"><span class="doc">' + I.documentPage + '</span><span class="label">' + esc(f) + '</span></div>';
          }).join('') + '</div>';
      }
      var ico = view === 'chats' ? '' : '<span class="doc">' + (view === 'notes' ? I.pageEdit : I.documentPage) + '</span>';
      return '<button type="button" class="tdp-row item' + hl + '" data-act="close">' + ico + '<span class="label">' + esc(name) + '</span></button>';
    }).join('');
    place();
  }

  function fillTools(q) {
    var list = open.el.querySelector('.tdp-list');
    var rows = TOOLS.map(function (name, i) {
      if (name.toLowerCase().indexOf(q.trim().toLowerCase()) === -1) return '';
      return '<button type="button" class="tdp-row" data-act="tool:' + i + '" aria-pressed="' + state.tools[i] + '"><span class="ico">' + I.wrench + '</span><span class="label">' + esc(name) + '</span>' + sw(state.tools[i]) + '</button>';
    }).join('');
    list.innerHTML = rows || '<div class="tdp-empty">No tools found</div>';
    place();
  }

  // The pills beside the + menu: selected tools, then each feature that is
  // on. dev shows them only with Settings > Interface > Show Input
  // Selections, which is off by default, so the mock leaves them out too.
  var SHOW_INPUT_SELECTIONS = false;
  function renderPills() {
    if (!SHOW_INPUT_SELECTIONS) { pills.innerHTML = ''; return; }
    var n = state.tools.filter(Boolean).length, h = '';
    if (n) h += '<span class="tools-pill" data-pill="tools" role="button" aria-label="Available Tools" data-tip="' + n + ' Available Tools">' + I.wrenchPill + '<span>' + n + '</span></span>';
    if (state.webSearch) h += pill('webSearch', 'Web Search', I.globePill);
    if (state.image) h += pill('image', 'Image', I.photoPill);
    if (state.code) h += pill('code', 'Code Interpreter', '<span class="terminal-icon">' + I.terminalPill + '</span>');
    pills.innerHTML = h;
  }
  function pill(key, tip, ico) {
    return '<span class="feature-pill group" data-pill="' + key + '" role="button" aria-pressed="true" data-tip="' + tip + '">' + ico + '<span class="x">' + I.xMark + '</span></span>';
  }
  pills.addEventListener('click', function (e) {
    var p = e.target.closest('[data-pill]');
    if (!p) return;
    hideTip();
    if (p.dataset.pill === 'tools') { show('more', moreBtn, 'tools'); return; }
    state[p.dataset.pill] = false;
    renderPills();
    if (open && open.kind === 'more' && open.view === 'root') renderMore('root', '');
  });

  // ---- Model selector ----

  function renderModels() {
    var el = open.el;
    el.className = 'tdp-menu model-menu z-40 w-[20rem] rounded-xl border border-gray-100 bg-white p-0.5 shadow-lg dark:border-gray-800 dark:bg-gray-850 dark:text-white';
    el.innerHTML = '<div class="tdp-search">' + I.searchAlt +
      '<input id="model-search-input" placeholder="Search a model" autocomplete="off" aria-label="Search In Models">' +
      '<span class="compare' + (state.compare ? ' on' : '') + '" data-act="compare" role="button" aria-label="Compare">' + I.keyframes + '</span></div>' +
      '<div class="model-list" role="listbox" aria-label="Available models"></div>' +
      (isNewChat() ? '<div class="model-foot"><span data-act="close">Set as default</span></div>' : '<div class="pb"></div>');
    var input = el.querySelector('input');
    open.hl = state.model;
    input.addEventListener('input', function () { open.hl = -1; fillModels(input.value); });
    input.addEventListener('keydown', function (e) {
      var rows = [].slice.call(open.el.querySelectorAll('.model-item'));
      if (!rows.length) return;
      var at = rows.findIndex(function (r) { return r.classList.contains('hl'); });
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        at = e.key === 'ArrowDown' ? Math.min(rows.length - 1, at + 1) : Math.max(0, at - 1);
        rows.forEach(function (r, i) { r.classList.toggle('hl', i === at); });
        rows[at].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        pickModel(Number((rows[at] || rows[0]).dataset.model));
      }
    });
    fillModels('');
    input.focus();
  }

  function fillModels(q) {
    var list = open.el.querySelector('.model-list');
    var shown = MODELS.map(function (m, i) { return i; }).filter(function (i) { return MODELS[i].name.toLowerCase().indexOf(q.trim().toLowerCase()) !== -1; });
    // A search highlights its first result, for the arrow keys and Enter
    if (shown.indexOf(open.hl) === -1) open.hl = shown.length ? shown[0] : -1;
    var rows = MODELS.map(function (m, i) {
      if (shown.indexOf(i) === -1) return '';
      var sel = i === state.model;
      return '<div class="model-item' + (sel ? ' selected' : '') + (i === open.hl ? ' hl' : '') + '" role="option" aria-selected="' + sel + '" data-model="' + i + '">' +
        '<div class="main"><img src="' + LOGO_SRC + '" alt=""><span class="name">' + esc(m.name) + '</span>' + (m.size ? '<span class="size">' + m.size + '</span>' : '') + '</div>' +
        '<div class="end"><span aria-label="More Options">' + I.dots + '</span>' + (sel ? '<span class="tick">' + I.check + '</span>' : '') + '</div></div>';
    }).join('');
    list.innerHTML = rows || '<div class="model-empty">No results found</div>';
    place();
  }

  function pickModel(i) {
    state.model = i;
    modelBtn.querySelector('.name').textContent = MODELS[i].name;
    close();
  }

  // ---- Sidebar menus, the Chats header's More and the reaction picker ----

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
        '<button type="button" class="mi sub" data-act="do:move" data-sub="move">' + I.folder + '<span class="label">Move</span></button>' +
        mi('archive', I.archiveBox, 'Archive') +
        mi('delete', I.trash, 'Delete');
    },
    // Sidebar/UserMenu.svelte, an admin with user status on
    user: function (el, ctx) {
      el.className = 'tdp-menu user-menu app-dropdown-menu font-sans text-xs rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850 dark:text-white shadow-lg';
      el.setAttribute('role', 'menu');
      el.style.width = ctx.width + 'px';
      var st = ctx.status();
      el.innerHTML =
        '<button type="button" class="mi who" data-act="close"><span class="ico"><span class="avatar"></span></span><span class="label">You</span><span class="active-users" data-tip="Active Users"><i></i>1</span></button>' +
        (st
          ? '<button type="button" class="mi status" data-act="close"><span class="ico">' + st.emoji + '</span><span class="label">' + st.text + '</span><span class="clear" data-act="do:clear-status" data-tip="Clear status">' + I.xMark + '</span></button>'
          : '<button type="button" class="mi status" data-act="do:status"><span class="ico">' + I.emojiFace + '</span><span class="label">Update your status</span></button>') +
        '<hr>' +
        mi('none', D['user:Workspace'], 'Workspace') + mi('none', D['user:Notes'], 'Notes') + mi('none', D['user:Calendar'], 'Calendar') +
        mi('none', D['user:Automations'], 'Automations') + mi('none', D['user:Playground'], 'Playground') +
        '<hr>' +
        mi('none', D['user:Admin Panel'], 'Admin Panel') +
        mi('settings', D['user:Settings'], 'Settings', '<span class="kbd">Ctrl+.</span>') +
        mi('none', D['user:Sign Out'], 'Sign Out');
    },
    chatsMore: function (el) {
      el.className = 'tdp-menu chats-more app-dropdown-menu rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850 dark:text-white shadow-lg';
      el.innerHTML = mi('read-all', I.checkAlt, 'Mark all as read');
    },
    emoji: function (el) {
      el.className = 'tdp-menu emoji-menu rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-850 shadow-lg';
      el.innerHTML = ['\ud83d\udc4d', '\u2764\ufe0f', '\ud83d\ude02', '\ud83c\udf89', '\ud83d\udc40', '\ud83c\udfa8'].map(function (em) {
        return '<span class="em" data-act="do:emoji" data-emoji="' + em + '">' + em + '</span>';
      }).join('');
    }
  };
  window.__tdpMenus = {
    show: show, close: close, item: mi,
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
    var r = e.target.closest('.tdp-list .tdp-row.item, .model-item');
    if (!r) return;
    open.el.querySelectorAll('.hl').forEach(function (x) { if (x !== r) x.classList.remove('hl'); });
    r.classList.add('hl');
  }

  function onMenuClick(e) {
    var model = e.target.closest('.model-item');
    if (model) { pickModel(Number(model.dataset.model)); return; }
    var a = e.target.closest('[data-act]');
    if (!a) return;
    var act = a.dataset.act;
    if (act === 'close') { close(); return; }
    if (act.indexOf('do:') === 0) {
      var ctx = open.ctx;
      if (a.dataset.sub) { openSub(a, ctx.subs[a.dataset.sub]()); return; }
      var keep = ctx.onAct && ctx.onAct(act.slice(3), a);
      if (!keep) close();
      return;
    }
    if (act === 'expand') {
      e.stopPropagation();
      var files = a.closest('.tdp-row').nextElementSibling;
      files.hidden = !files.hidden;
      a.innerHTML = files.hidden ? I.chevronRightAlt : I.chevronDown;
      place();
      return;
    }
    if (act === 'compare') { state.compare = !state.compare; a.classList.toggle('on', state.compare); return; }
    if (act === 'back') {
      renderMore(PARENT[open.view] || 'root', 'from-left');
      return;
    }
    if (act.indexOf('tab:') === 0) {
      var view = act.slice(4);
      renderMore(view, 'from-right');
      var input = open.el.querySelector('input');
      if (input) input.focus();
      return;
    }
    if (act.indexOf('toggle:') === 0) {
      var key = act.slice(7);
      state[key] = !state[key];
      a.setAttribute('aria-pressed', state[key]);
      a.querySelector('.tdp-switch').classList.toggle('on', state[key]);
      renderPills();
      return;
    }
    if (act.indexOf('tool:') === 0) {
      var i = Number(act.slice(5));
      state.tools[i] = !state.tools[i];
      a.setAttribute('aria-pressed', state.tools[i]);
      a.querySelector('.tdp-switch').classList.toggle('on', state.tools[i]);
      renderPills();
    }
  }
})();

// The sidebar's moving parts: sections, Pinned and folders fold
// (Sidebar/Section.svelte, common/Folder.svelte, RecursiveFolder.svelte);
// each chat's More menu (Sidebar/ChatMenu.svelte) renames, pins, clones,
// moves, archives and deletes rows in the mock; the user menu
// (Sidebar/UserMenu.svelte); Temporary Chat (Navbar.svelte) and the Chat
// Controls pane (ChatControls.svelte, Controls/Controls.svelte).
(function () {
  var M = window.__tdpMenus;
  var side = document.querySelector('.sidebar-panel .side-scroll');
  if (!M || !side) return;
  var I = ${JSON.stringify({ chevronDownSm: SVG.chevronDownSm, chevronRightSm: SVG.chevronRightSm, chevronUpSm: SVG.chevronUpSm, folder: SVG.folder, close: SVG.close, plusAlt: SVG.plusAlt })};

  function closest(e, sel) { return e.target && e.target.closest ? e.target.closest(sel) : null; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  // ---- Folding ----

  function fold(box, head, on) {
    box.classList.toggle('open', on);
    head.setAttribute('aria-expanded', on);
  }

  side.addEventListener('click', function (e) {
    var btn = closest(e, '.chat-menu-btn');
    if (btn) { chatMenu(btn); return; }
    var add = closest(e, '.side-label .add');
    if (add) {
      if (add.classList.contains('sec-more')) {
        M.show('chatsMore', add, null, { onAct: function (act) { if (act === 'read-all') markAllRead(); } });
      }
      return;
    }
    var head = closest(e, '[data-section-toggle]');
    if (head) { fold(head.parentElement, head, !head.parentElement.classList.contains('open')); return; }
    var pin = closest(e, '.side-pinned');
    if (pin) {
      var on = !pin.parentElement.classList.contains('open');
      fold(pin.parentElement, pin, on);
      pin.querySelector('.pin-chev').innerHTML = on ? I.chevronDownSm : I.chevronRightSm;
      return;
    }
    var folder = closest(e, '.folder-row');
    if (folder) fold(folder.parentElement, folder, !folder.parentElement.classList.contains('open'));
  });

  // ---- A chat's More menu ----

  var FOLDERS = function () { return [].map.call(side.querySelectorAll('.side-folder'), function (f) { return f.dataset.folder; }); };
  var pinnedWrap = side.querySelector('.side-pinned-wrap');
  var pinnedList = side.querySelector('.pinned-list');

  function chatMenu(btn) {
    var row = btn.closest('.side-item');
    row.classList.add('menu-open');
    M.show('chat', btn, null, {
      pinned: function () { return !!row.closest('.pinned-list'); },
      subs: {
        download: function () { return M.item('close-only', '', 'Export chat (.json)') + M.item('close-only', '', 'Plain text (.txt)') + M.item('close-only', '', 'PDF document (.pdf)'); },
        move: function () {
          return FOLDERS().map(function (n) {
            return '<button type="button" class="mi" data-act="do:move-to" data-folder="' + esc(n) + '">' + I.folder + '<span class="label">' + esc(n) + '</span></button>';
          }).join('');
        }
      },
      onAct: function (act, el) { chatAct(row, act, el); },
      onClose: function () { row.classList.remove('menu-open'); }
    });
  }

  function todayAnchor() {
    var labels = side.querySelectorAll('.time-label');
    for (var i = 0; i < labels.length; i++) if (labels[i].textContent === 'Today') return labels[i];
    return labels[0];
  }
  function syncPinned() { pinnedWrap.hidden = !pinnedList.children.length; }

  function chatAct(row, act, el) {
    if (act === 'rename') rename(row);
    else if (act === 'unread') {
      if (!row.querySelector('.unread-dot')) row.insertAdjacentHTML('afterbegin', '<span class="unread-dot"></span>');
      row.classList.add('unread');
    } else if (act === 'pin') {
      if (row.closest('.pinned-list')) todayAnchor().after(row);
      else { pinnedList.prepend(row); fold(pinnedWrap, pinnedWrap.querySelector('.side-pinned'), true); pinnedWrap.querySelector('.pin-chev').innerHTML = I.chevronDownSm; }
      syncPinned();
    } else if (act === 'clone') {
      var copy = row.cloneNode(true);
      copy.classList.remove('active', 'unread', 'menu-open');
      ['.age', '.unread-dot'].forEach(function (s) { var x = copy.querySelector(s); if (x) x.remove(); });
      copy.querySelector('.label').textContent = 'Clone of ' + row.querySelector('.label').textContent;
      todayAnchor().after(copy);
    } else if (act === 'move-to') {
      var f = side.querySelector('.side-folder[data-folder="' + el.dataset.folder + '"]');
      if (!f) return;
      f.querySelector('.folder-children').appendChild(row);
      fold(f, f.querySelector('.folder-row'), true);
      var sec = f.closest('.side-section');
      fold(sec, sec.querySelector('[data-section-toggle]'), true);
      syncPinned();
    } else if (act === 'archive' || act === 'delete') {
      var gone = function () {
        if (row.classList.contains('active') && window.__tdpOpenChat) window.__tdpOpenChat('new');
        row.remove();
        syncPinned();
      };
      // DeleteConfirmDialog.svelte: Delete asks first, Archive doesn't
      if (act === 'delete' && window.__tdpDialogs) window.__tdpDialogs.confirm('Delete chat?', 'This will delete ' + row.querySelector('.label').textContent + '.', gone);
      else gone();
    } else if (act === 'share' && window.__tdpDialogs) {
      window.__tdpDialogs.share();
    }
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
        if (row.classList.contains('active')) document.getElementById('nav-title').textContent = v;
      }
      input.remove();
      label.hidden = false;
      row.classList.remove('menu-open');
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
    });
    input.addEventListener('blur', function () { finish(true); });
  }

  function markAllRead() {
    side.querySelectorAll('.side-item.unread').forEach(function (r) {
      r.classList.remove('unread');
      var d = r.querySelector('.unread-dot');
      if (d) d.remove();
    });
  }

  // ---- The user menu: w-[calc(var(--sidebar-width)-1rem)] from the panel,
  // w-[15rem] from the rail ----

  var ST = window.__tdpState;
  var status = ST.saved.status || null;
  ST.add('status', function () { return status; });
  function userMenu(trigger, width) {
    M.show('user', trigger, null, {
      width: width,
      status: function () { return status; },
      onAct: function (act) {
        if (act === 'status') status = { emoji: '🎨', text: 'Designing a theme' };
        if (act === 'clear-status') status = null;
        if (act === 'settings' && window.__tdpDialogs) window.__tdpDialogs.settings();
        ST.save();
      }
    });
  }
  var sideUser = document.getElementById('side-user');
  var railUser = document.getElementById('rail-user');
  if (sideUser) sideUser.addEventListener('click', function () { userMenu(sideUser, sideUser.parentElement.offsetWidth - 16); });
  if (railUser) railUser.addEventListener('click', function (e) { e.stopPropagation(); userMenu(railUser, 240); });

  // ---- Temporary Chat: only the icon changes on the button; the
  // placeholder gains its label and the message bar a dashed border ----

  var tempBtn = document.getElementById('temporary-chat-button');
  function setTemp(on) {
    document.body.classList.toggle('temp-chat', on);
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
  var thread = document.getElementById('thread-pane');
  var ctrlBtn = document.getElementById('chat-controls-button');
  window.__tdpPanes = {
    closeAll: function (all) {
      if (thread) thread.hidden = true;
      if (all && pane) pane.hidden = true;
    }
  };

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
  // as a w-70 dropdown above the button, its right edge by the button's,
  // not the side pane it used to be
  function placeControls() {
    if (pane.hidden) return;
    var r = ctrlBtn.getBoundingClientRect();
    var left = Math.max(16, Math.min(r.right + 8 - pane.offsetWidth, window.innerWidth - pane.offsetWidth - 16));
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
    if (open) { if (thread) thread.hidden = true; placeControls(); }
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
    ctrlBtn.addEventListener('click', function () { setControls(pane.hidden); });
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
// notifications, Search (SearchModal.svelte), Settings (SettingsModal.svelte)
// and toasts. They carry the upstream class names so a preset's CSS that
// styles .modal or .app-dropdown-menu reaches them too.
(function () {
  var M = window.__tdpMenus;
  if (!M) return;
  var D = ${JSON.stringify(Object.assign({}, DEV_ICONS, SHARE_ICONS))};
  var I = ${JSON.stringify({ chatBubble: SVG.tabChat, search: SVG.search, xMark: SVG.xMark, sliders: SVG.knobsInput, chevronDown: SVG.chevronDown, chevronRight: SVG.chevronRightAlt, terminal: SVG.terminal, code: SVG.code })};
  var LOGO = ${JSON.stringify(LOGO)};
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function isNew() { var n = document.querySelector('nav'); return !!(n && n.classList.contains('is-new')); }

  // ---- Toasts: svelte-sonner, top right, a check and a close button ----
  var toasts = document.createElement('ol');
  toasts.className = 'tdp-toasts';
  document.body.appendChild(toasts);
  function toast(text) {
    var li = document.createElement('li');
    li.className = 'tdp-toast';
    li.innerHTML = '<span class="ok">' + D['toast:check'] + '</span><span class="t">' + esc(text) + '</span><span class="x" role="button" aria-label="Close">' + D['toast:x'] + '</span>';
    toasts.appendChild(li);
    var gone = function () { li.classList.add('out'); setTimeout(function () { li.remove(); }, 200); };
    li.querySelector('.x').addEventListener('click', gone);
    setTimeout(gone, 4000);
  }

  // ---- The tab bar: Status, New tab and the tab's Chat actions ----
  M.register('status', { align: 'end', gap: 4, pad: 16 }, function (el) {
    el.className = 'tdp-menu status-menu app-dropdown-menu rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 shadow-lg';
    var msgs = document.querySelectorAll('#messages-container .message-listitem').length;
    el.innerHTML = '<div class="st-head">Status</div>' +
      '<div class="st-row"><span>Context</span><span>' + (msgs * 412 + 186).toLocaleString('en-US') + ' tokens</span></div>' +
      '<div class="st-row"><span>Chat ID</span><span class="mono">3f2a9c1e-7b4d-4e8a-9c21-5d6e7f8a9b0c</span></div>';
  });
  M.register('newtab', { align: 'start', gap: 4, pad: 16 }, function (el) {
    el.className = 'tdp-menu newtab-menu app-dropdown-menu rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 shadow-lg min-w-56';
    el.innerHTML = M.item('new', D['newtab:New Chat'], 'New Chat', '<span class="kbd">Ctrl+Alt+O</span>') + M.item('none', D['newtab:Overview'], 'Overview');
  });
  function subItem(key, ico, label) {
    return '<button type="button" class="mi sub" data-act="do:' + key + '" data-sub="' + key + '">' + ico + '<span class="label">' + label + '</span><span class="chev">' + I.chevronRight + '</span></button>';
  }
  M.register('tabchat', { align: 'start', gap: 4, pad: 16 }, function (el) {
    el.className = 'tdp-menu chat-menu app-dropdown-menu select-none rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 shadow-lg';
    el.innerHTML = M.item('share', D['tabchat:Share'], 'Share') + subItem('download', D['tabchat:Download'], 'Download') +
      M.item('rename', D['tabchat:Rename'], 'Rename') + M.item('copy', D['tabchat:Copy'], 'Copy') + '<hr>' +
      M.item('archive', D['tabchat:Archive'], 'Archive') + M.item('delete', D['tabchat:Delete'], 'Delete') + '<hr>' +
      subItem('tags', D['tabchat:Tags'], 'Tags');
  });
  // Tags.svelte: the chat's tags, an input that adds one on Enter
  var TAGS = {};
  function tagsHtml() {
    var key = document.getElementById('nav-title').textContent, list = TAGS[key] || [];
    return '<div class="tdp-tags"><input placeholder="Add tags..." autocomplete="off">' +
      (list.length ? '<div class="tdp-tag-list">' + list.map(function (t) { return '<span class="tdp-tag">' + esc(t) + '</span>'; }).join('') + '</div>'
        : '<div class="tdp-tags-empty">No tags yet. Type to create one.</div>') + '</div>';
  }
  document.addEventListener('keydown', function (e) {
    var input = e.target.closest && e.target.closest('.tdp-tags input');
    if (!input || e.key !== 'Enter' || !input.value.trim()) return;
    e.preventDefault();
    var key = document.getElementById('nav-title').textContent;
    (TAGS[key] = TAGS[key] || []).push(input.value.trim());
    var box = input.closest('.tdp-tags');
    box.outerHTML = tagsHtml();
    var next = document.querySelector('.tdp-tags input');
    if (next) next.focus();
  }, true);
  var TAB_SUBS = {
    download: function () { return M.item('close-only', '', 'Export chat (.json)') + M.item('close-only', '', 'Plain text (.txt)') + M.item('close-only', '', 'PDF document (.pdf)'); },
    tags: tagsHtml
  };
  function onAct(act) {
    if (act === 'new' && window.__tdpOpenChat) window.__tdpOpenChat('new');
    if (act === 'copy') toast('Copying to clipboard was successful!');
    if (act === 'share') share();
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
  if (newTab) newTab.addEventListener('click', function () { M.show('newtab', newTab, null, { onAct: onAct }); });
  var tabMenu = document.getElementById('chat-context-menu-button');
  if (tabMenu) tabMenu.addEventListener('click', function (e) { e.stopPropagation(); M.show('tabchat', tabMenu, null, { onAct: onAct, subs: TAB_SUBS }); });

  // ---- Notifications: the bell swaps the sidebar for the inbox ----
  var bell = document.querySelector('.brand-bell');
  var sidebar = document.getElementById('sidebar');
  if (bell && sidebar) bell.addEventListener('click', function () {
    var on = !sidebar.classList.contains('inbox');
    sidebar.classList.toggle('inbox', on);
    bell.classList.toggle('on', on);
    document.getElementById('side-inbox').hidden = !on;
  });

  // ---- Copy, Collapse and feedback in the chat ----
  var msgs = document.getElementById('messages-container');
  if (msgs) msgs.addEventListener('click', function (e) {
    var a = e.target.closest('.cb-action');
    if (a) {
      var label = a.textContent.trim();
      if (label === 'Copy') toast('Copying to clipboard was successful!');
      if (label === 'Collapse' || label === 'Expand') {
        var block = a.closest('.code-block');
        var folded = block.classList.toggle('folded');
        a.lastChild.textContent = folded ? 'Expand' : 'Collapse';
      }
      return;
    }
    var ed = e.target.closest('.msg-editor button');
    if (ed) { finishEdit(ed.closest('.msg-editor'), ed.dataset.do); return; }
    var act = e.target.closest('.msg-action');
    if (!act) return;
    var tip = act.getAttribute('data-tip');
    if (tip === 'Edit') { editMessage(act.closest('.message-listitem')); return; }
    if (tip === 'Copy') toast('Copying to clipboard was successful!');
    if (tip === 'Good Response' || tip === 'Bad Response') {
      var row = act.parentElement;
      var on = !act.classList.contains('on');
      row.querySelectorAll('.msg-action.on').forEach(function (b) { b.classList.remove('on'); });
      act.classList.toggle('on', on);
    }
  });

  // UserMessage.svelte and ResponseMessage.svelte: Edit swaps the message
  // for a rounded-3xl textarea with Save, Cancel and Send (a reply: Cancel
  // and Save); saving writes the text back
  function editMessage(li) {
    if (!li || li.querySelector('.msg-editor')) return;
    var user = li.querySelector('.chat-user .bubble .markdown-prose');
    var target = user || li.querySelector('.branch.active .chat-assistant > .markdown-prose') || li.querySelector('.chat-assistant > .markdown-prose');
    if (!target) return;
    var hide = user ? [li.querySelector('.bubble-row'), li.querySelector('.user-actions')] : [target, li.querySelector('.branch.active .msg-actions') || li.querySelector('.msg-actions')];
    var box = document.createElement('div');
    box.className = 'msg-editor w-full bg-base-50 dark:bg-base-800 rounded-3xl' + (user ? '' : ' reply');
    box.innerHTML = '<textarea rows="' + (user ? 2 : 5) + '"></textarea><div class="me-bar">' +
      (user ? '<button type="button" class="me-btn" data-do="save">Save</button><span class="me-gap"></span><button type="button" class="me-btn plain" data-do="cancel">Cancel</button><button type="button" class="me-btn solid" data-do="send">Send</button>'
        : '<span class="me-gap"></span><button type="button" class="me-btn plain" data-do="cancel">Cancel</button><button type="button" class="me-btn solid" data-do="save">Save</button>') + '</div>';
    box.querySelector('textarea').value = target.innerText.trim();
    box._target = target;
    box._hidden = hide.filter(Boolean);
    box._hidden.forEach(function (h) { h.style.display = 'none'; });
    (user ? li.querySelector('.chat-user') : target.parentElement).insertBefore(box, user ? li.querySelector('.bubble-row') : target);
    var ta = box.querySelector('textarea');
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }
  function finishEdit(box, how) {
    if (how !== 'cancel') {
      var v = box.querySelector('textarea').value.trim();
      if (v) box._target.innerHTML = v.split(/\\n\\s*\\n/).map(function (p) { return '<p>' + esc(p).replace(/\\n/g, '<br>') + '</p>'; }).join('');
    }
    box._hidden.forEach(function (h) { h.style.display = ''; });
    box.remove();
  }

  // ---- Modals: modal fixed inset-0 bg-base-1000/45 dark:bg-base-1000/60 ----
  var openModal = null;
  function modal(cls, html) {
    closeModal();
    var m = document.createElement('div');
    m.className = 'modal tdp-modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="' + cls + '">' + html + '</div>';
    document.body.appendChild(m);
    m.addEventListener('mousedown', function (e) { if (e.target === m) closeModal(); });
    openModal = m;
    M.close();
    return m;
  }
  function closeModal() { if (openModal) { openModal.remove(); openModal = null; if (window.__tdpState) window.__tdpState.save(); } }
  window.addEventListener('keydown', function (e) {
    if (openModal && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeModal(); }
  }, true);

  // ---- Search: every chat, a preview of the one picked, and its footer ----
  function chatList() {
    var out = [];
    document.querySelectorAll('.side-scroll .side-item[data-chat]').forEach(function (it) {
      var key = it.getAttribute('data-chat'), label = it.querySelector('.label');
      if (key === 'new' || !label || out.some(function (c) { return c.key === key; })) return;
      out.push({ key: key, title: label.textContent });
    });
    return out;
  }
  function preview(key) {
    var chat = window.__tdpChats && window.__tdpChats[key];
    if (!chat) return '';
    var box = document.createElement('div');
    box.innerHTML = chat.html;
    var html = '';
    box.querySelectorAll('.message-listitem').forEach(function (li) {
      var u = li.querySelector('.chat-user .bubble');
      var a = li.querySelector('.branch.active .chat-assistant > .markdown-prose, .chat-assistant > .markdown-prose');
      if (u) html += '<div class="sp-user"><span>' + u.textContent + '</span></div><div class="sp-time r">Today, 9:41 AM</div>';
      if (a) html += '<div class="sp-ai markdown-prose">' + a.innerHTML + '</div><div class="sp-time">Today, 9:41 AM</div>';
    });
    return html;
  }
  function mark(text, q) {
    if (!q) return esc(text);
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function search() {
    var m = modal('search-panel', '<div class="sm-top">' + I.search + '<input placeholder="Search workspace…" autocomplete="off"><span class="sm-filter">Everything' + I.chevronDown + '</span><span class="sm-ico" aria-label="Filters">' + I.sliders + '</span><span class="sm-ico sm-close" role="button" aria-label="Close">' + I.xMark + '</span></div>' +
      '<div class="sm-body"><div class="sm-list"></div><div class="sm-preview"></div></div>' +
      '<div class="sm-foot"><span>Personal chat</span><span class="sm-keys"><span>Open ↵</span><span>Preview</span><span>Actions ⌘K</span></span></div>');
    var input = m.querySelector('input'), list = m.querySelector('.sm-list'), pv = m.querySelector('.sm-preview');
    var sel = 0, items = [];
    function render() {
      var q = input.value.trim();
      items = chatList().filter(function (c) { return !q || c.title.toLowerCase().indexOf(q.toLowerCase()) !== -1; });
      sel = Math.min(sel, Math.max(0, items.length - 1));
      list.innerHTML = '<div class="sm-label"><span>' + (q ? 'Results' : 'Pinned & recent') + '</span><span>' + items.length + '</span></div>' +
        (items.length ? items.map(function (c, i) {
          return '<div class="sm-row' + (i === sel ? ' sel' : '') + '" data-i="' + i + '">' + I.chatBubble + '<span class="t">' + mark(c.title, q) + '</span><span class="k">Personal chat</span></div>';
        }).join('') : '<div class="sm-empty">No results found</div>');
      pv.innerHTML = items[sel] ? '<div class="sp-head"><span>← Back</span><span>Chats</span></div><div class="sp-title">' + esc(items[sel].title) + '</div><div class="sp-msgs">' + preview(items[sel].key) + '</div>' : '';
    }
    function openSel() { if (items[sel] && window.__tdpOpenChat) { closeModal(); window.__tdpOpenChat(items[sel].key); } }
    input.addEventListener('input', function () { sel = 0; render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); render(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); render(); }
      if (e.key === 'Enter') { e.preventDefault(); openSel(); }
    });
    list.addEventListener('mousemove', function (e) { var r = e.target.closest('.sm-row'); if (r && Number(r.dataset.i) !== sel) { sel = Number(r.dataset.i); render(); } });
    list.addEventListener('click', function (e) { if (e.target.closest('.sm-row')) openSel(); });
    m.querySelector('.sm-close').addEventListener('click', closeModal);
    render();
    input.focus();
  }
  ['sidebar-search-button', 'rail-search-button'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); search(); });
  });

  // ---- Settings (SettingsModal.svelte): a page over the whole window ----
  var NAV = [
    ['Personal', ['p:Preferences', 'p:Keyboard', 'p:Audio', 'p:Profile', 'p:Personalization', 'p:Themes', 'p:Notifications']],
    ['Data', ['p:Archived Chats', 'p:Data Controls', 'p:Usage']],
    ['System', ['a:General', 'a:Authentication', 'a:Users', 'a:Groups', 'a:Features', 'a:System Model', 'a:Interface', 'a:Themes', 'a:Analytics', 'a:Database']],
    ['AI', ['a:Connections', 'a:Models', 'a:Subagents']],
    ['Capabilities', ['a:Integrations', 'a:Documents', 'a:Web Search', 'a:Images & Videos', 'a:Audio', 'a:Functions', 'Legacy']]
  ];
  var LEGACY = ['a:Code Execution', 'a:Pipelines'];
  var ROWS = ${JSON.stringify(SETTINGS_PAGES)};
  function sw(on) { return '<span class="tdp-switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '"></span>'; }
  function row(t, d, ctl) { return '<div class="set-row"><div class="set-line"><div class="set-t">' + t + '</div>' + (ctl || '') + '</div>' + (d ? '<div class="set-d">' + d + '</div>' : '') + '</div>'; }
  function field(t, d, hint, value) { return '<div class="set-row"><div class="set-t">' + t + '</div><input class="set-input" placeholder="' + esc(hint || '') + '" value="' + esc(value || '') + '">' + (d ? '<div class="set-d">' + d + '</div>' : '') + '</div>'; }
  function val(v) { return '<span class="set-val' + (/^Delete/.test(v) ? ' danger' : '') + '" role="button">' + v + '</span>'; }
  function select(v) { return '<span class="set-select">' + v + I.chevronDown + '</span>'; }
  function sec(t) { return '<div class="set-sec">' + t + '</div>'; }
  function empty(t) { return '<div class="set-empty">' + t + '</div>'; }
  function badge(t) { return ' <span class="set-badge">' + t + '</span>'; }
  function stats(list) { return '<div class="set-stats">' + list.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>'; }
  function isLightNow() { return document.documentElement.classList.contains('light'); }
  function control(c) {
    if (c === '@mode') return select(isLightNow() ? '☀️ Light' : '🌑 Dark');
    if (c === '@colors') return '<span class="set-colors"><i class="bg"></i><i class="fg"></i></span>';
    if (typeof c === 'boolean') return sw(c);
    if (typeof c === 'string') return val(esc(c));
    if (!c) return '';
    if (c.sel) return select(esc(c.sel));
    if (c.k) return '<span class="kbd">' + esc(c.k) + '</span>';
    return '<input class="set-input small" placeholder="' + esc(c.i || '') + '">';
  }
  function rowsOf(id) {
    return (ROWS[id] || []).map(function (r) {
      if (r.s) return sec(esc(r.s));
      if (r.f !== undefined) return field(esc(r.t), esc(r.d || ''), r.f);
      return row(esc(r.t) + (r.b ? badge(r.b) : ''), esc(r.d || ''), control(r.c));
    }).join('');
  }
  // Pages with a list or a table, which are more than rows
  var PAGES = {
    'p:Personalization': function () { return rowsOf('p:Personalization') + row('Saved Memories <span class="set-count">0</span>', '', val('Actions')) + empty('Memories accessible by LLMs will be shown here.'); },
    'p:Profile': function () {
      return sec('Profile') + '<div class="set-profile"><span class="avatar"></span><div><div class="set-t">You</div><div class="set-links">Upload Photo · Remove · Initials · Gravatar</div></div></div>' +
        field('Name', 'Set the display name shown across your account.', 'Enter your name', 'You') +
        field('Bio', 'Add optional profile context visible where profiles are shown.', 'Share your background and interests') +
        row('Gender', 'Choose the gender value stored on your profile.', select('Prefer not to say')) +
        sec('Password') + row('Change Password', 'Update the password used for email and password sign-in.', val('Show'));
    },
    'p:Archived Chats': function () { return empty('You have no archived conversations.'); },
    'p:Usage': function () {
      return sec('Overview') + stats([['12,480', 'Lifetime tokens'], ['2,418', 'Peak tokens'], ['18m', 'Longest active chat'], ['3', 'Current streak'], ['9', 'Longest streak']]) +
        sec('Activity') + row('Models', '', val('1')) + row('User messages', '', val('14 · 50%')) + row('Assistant messages', '', val('14 · 50%')) + row('Total chats', '', val('9')) +
        '<div class="set-d">Token counts are estimates and may not reflect actual API usage</div>';
    },
    'p:About': function () {
      return sec('About') + '<div class="set-row"><div class="set-t">Open WebUI Version</div><div class="set-v">v0.14.3 · Released under the <u>Open WebUI License</u></div><div class="set-v"><u>See what\\'s new</u></div></div>' +
        '<div class="set-d set-links">GitHub · Enterprise · Careers · Sponsor · Discord · Reddit · X</div>' +
        '<div class="set-v"><u>Third-party notices</u></div><div class="set-v">Created by <u>Tim J. Baek</u> · Per aspera ad astra</div>' +
        '<div class="set-v">Copyright (c) 2026 <u>Open WebUI Inc.</u> All rights reserved.</div>';
    },
    'a:General': function () {
      return sec('General') + row('Version', 'v0.14.3', val('See what\\'s new')) + row('Help', 'Discover how to use Open WebUI and seek support from the community.', '<span class="set-links">Documentation · Discord · X · GitHub</span>') +
        row('License', 'Upgrade to a licensed plan for enhanced capabilities, including custom theming and branding, and dedicated support.') +
        field('WebUI URL', 'Enter the public URL of your WebUI. This URL will be used to generate links in the notifications.', 'e.g.) "http://localhost:3000"') +
        sec('Events') + row('Webhooks', 'Send product events as JSON to external services. Chat destinations receive readable messages.', val('+')) + empty('No event webhooks configured.');
    },
    'a:Users': function () {
      return '<div class="set-table head"><span>Role</span><span>Name</span><span>Groups</span><span>Last Active</span></div>' +
        '<div class="set-table"><span>Admin</span><span>You</span><span>0</span><span>a minute ago</span></div>' +
        '<div class="set-d">ⓘ Click on the user role button to change a user\\'s role.</div>';
    },
    'a:Groups': function () {
      return row('Everyone', 'applies to all users with the "user" role', val('Default permissions')) + empty('No groups found<br>Use groups to organize your users and assign permissions.');
    },
    'a:Analytics': function () {
      return row('Analytics', '', select('Last 7 days')) + stats([['1,834', 'Tokens'], ['28', 'Messages'], ['9', 'Chats'], ['1', 'Users'], ['1', 'Models']]) +
        '<div class="set-d">Message counts are based on assistant responses. Token counts are estimates and may not reflect actual API usage</div>';
    },
    'a:Connections': function () {
      return sec('Connections') + row('https://api.openai.com/v1', 'OpenAI-Compatible · Chat Completions', sw(true)) + row('http://host.docker.internal:11434', 'Ollama', sw(true)) + row('Advanced', '', val('Show'));
    },
    'a:Models': function () {
      return row('Models <span class="set-count">1</span>', '', val('Actions')) + '<div class="set-model"><img src="' + LOGO + '" alt=""><span>Preview Model</span><span class="set-tag">Private</span>' + sw(true) + '</div>' + row('Router Models', '', val('+')) + row('Model Defaults', '', val('Show')) + row('Advanced', '', val('Show'));
    },
    'a:Integrations': function () {
      return sec('Tools') + row('Connectors', '', val('+')) + empty('No connectors configured.') + sec('Machines') + row('Open Terminal', '', val('+')) + empty('No machines configured.') +
        sec('Knowledge') + row('External Knowledge Sources' + badge('EXPERIMENTAL'), '', val('+')) + empty('No external knowledge sources configured.');
    },
    'a:Functions': function () { return row('Theme Designer Pro' + badge('EVENT'), 'Adds the Themes tabs to Settings.', sw(true)); },
    'a:Pipelines': function () { return sec('Source') + empty('Pipelines Not Detected'); }
  };

  // ---- The Themes tabs of Theme Designer Pro ----
  // What there is to pick, and what is in use, comes from the page around this
  // preview. A pick goes there too, so this and the page's own controls agree.
  var designer = { part: 'themes', of: 'a', lists: null, now: {} };
  try { designer = Object.assign(designer, JSON.parse(document.getElementById('tdp-designer').textContent)); } catch (e) {}
  var PARTS = [['themes', '🎭 Themes'], ['lch', '🎨 Core Palette'], ['custom', '✏️ Style Overrides'], ['canvas', '✨ Canvas FX'], ['bg', '🌈 Gradient'], ['surfaces', '🪟 Surfaces'], ['backgrounds', '🖼️ Backgrounds']];
  var TOLD = {
    custom: ['Style Overrides', 'Write CSS for whatever the palette doesn\\'t reach, and keep your snippets in a gallery. Manual Overrides set single colors by name.'],
    surfaces: ['Surfaces', 'Set how solid the sidebar, the message box, menus and dialogs are, and how much they blur what is behind them. Solid, Frosted, Glass and Clear are four looks to start from.'],
    backgrounds: ['Backgrounds', 'Put a picture behind pages such as Workspace, Calendar or Settings, and set how strongly a chat\\'s own background image and a model\\'s show through.']
  };
  var STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];
  function title(name, count) { return '<div class="td-title">' + name + (count ? ' <span>| ' + count + '</span>' : '') + '</div>'; }
  function card(kind, file, inside, off) {
    return '<button type="button" class="td-card" data-pick="' + kind + '" data-file="' + esc(file) + '" aria-pressed="false"' + (off ? ' disabled title="' + esc(off) + '"' : '') + '>' + inside + '</button>';
  }
  function slider(key, name, max) {
    return '<label class="td-slider' + (key === 'h' ? ' wide' : ' half') + '"><span>' + name + '<output data-out="' + key + '"></output></span><input type="range" min="0" max="' + max + '" step="1" data-slide="' + key + '"></label>';
  }
  function partHtml() {
    var l = designer.lists, mode = isLightNow() ? 'light' : 'dark', told = TOLD[designer.part];
    if (told) return title(told[0]) + '<div class="td-box td-note"><p>' + told[1] + '</p><small>This tab is in the real designer, but doesn\\'t work in this preview.</small></div>';
    if (designer.part === 'lch') {
      return title('Core Palette') + '<div class="td-box"><div class="td-pal"><div class="td-aa">Aa</div>' + slider('h', 'Hue', 360) + '<span></span>' + slider('c', 'Chroma', 150) + slider('l', 'Lightness', 100) + '</div>' +
        '<div class="td-row"><button type="button" class="td-btn" data-random>✦ Randomize</button></div></div>' +
        '<div style="height:22px"></div>' + title('OKLCH Tonal Ramp') + '<div class="td-steps">' + STEPS.map(function (s, i) { return '<i style="background:var(--color-base-' + s + ');color:var(--color-base-' + (i < 6 ? '950' : '50') + ')">' + s + '</i>'; }).join('') + '</div>';
    }
    if (!l) return '<div class="set-empty">Loading the gallery…</div>';
    if (designer.part === 'canvas') {
      return title('Canvas FX', l.fx.length) + '<div class="td-grid">' + card('none', '', '<b>None</b>') + l.fx.map(function (x) {
        return card('fx', x.file, '<span class="td-tags">' + esc(x.off || x.tags || 'Animation') + '</span><b>' + esc(x.name) + '</b>', x.off);
      }).join('') + '</div>';
    }
    if (designer.part === 'bg') {
      return title('Gradient', l.gradients.length) + '<div class="td-grid">' + card('none', '', '<b>None</b>') + l.gradients.map(function (x) {
        return card('gradient', x.file, '<span class="td-grad" style="' + esc(x.style) + '"></span><b>' + esc(x.name) + '</b>');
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
      '<div class="td-body" role="tabpanel">' + partHtml() + '</div></div>';
  }
  // Marks what is in use, without drawing anything again
  function showNow(host) {
    var now = designer.now || {};
    host.querySelectorAll('.td-card').forEach(function (b) {
      var k = b.dataset.pick;
      b.setAttribute('aria-pressed', k === 'none' ? !now.fx && !now.gradient && !now.own : !!now[k] && now[k] === b.dataset.file);
    });
    ['h', 'c', 'l'].forEach(function (k) {
      var input = host.querySelector('[data-slide="' + k + '"]'), v = Number(now[k]);
      if (!input || !isFinite(v)) return;
      if (Number(input.value) !== v) input.value = v;
      host.querySelector('[data-out="' + k + '"]').textContent = k === 'h' ? Math.round(v) + '°' : k === 'c' ? (v / 1000).toFixed(3) : Math.round(v) + '%';
    });
  }

  function navHtml(sel, q) {
    function item(id, label) {
      var on = sel === id, dot = id.slice(2) === 'Themes' && id[0] === designer.of;
      return '<button type="button" class="set-item' + (on ? ' active' : '') + '"' + (on ? ' aria-current="page"' : '') + ' data-tab="' + id + '">' + (D['set:' + id] || '') + '<span>' + (label || id.slice(2)) + '</span>' + (dot ? '<i class="set-dot" data-tip="In use"></i>' : '') + '</button>';
    }
    function has(id) { return !q || id.replace(/^[pa]:/, '').toLowerCase().indexOf(q) !== -1; }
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
    var m = modal('set-panel', '<div class="set-nav"><button type="button" class="set-back">' + D['set:back'] + '<span>Back</span></button>' +
      '<label class="set-search">' + D['set:search'] + '<input placeholder="Search" aria-label="Search" autocomplete="off"></label><div class="set-items"></div>' +
      '<div class="set-about"></div></div><div class="set-main"></div>');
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
    }
    function draw() {
      var isTheme = sel.slice(2) === 'Themes';
      nav();
      main.innerHTML = isTheme ? themesPage(sel[0]) :
        '<nav class="set-crumbs" aria-label="Breadcrumb"><span>Settings</span>' + I.chevronRight + '<b>' + sel.slice(2) + '</b></nav><div class="set-scroll"><div class="set-rows">' + (PAGES[sel] ? PAGES[sel]() : rowsOf(sel)) + '</div></div>';
      var at = null;
      scroller().addEventListener('scroll', function () { clearTimeout(at); at = setTimeout(save, 150); }, { passive: true });
      if (isTheme) showNow(main);
      save();
    }
    function go(id) { sel = id; draw(); }
    m.querySelector('.set-nav').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (b) { go(b.dataset.tab); return; }
      var l = e.target.closest('[data-legacy]');
      if (l) { var box = items.querySelector('.set-legacy'); box.hidden = !box.hidden; l.setAttribute('aria-expanded', !box.hidden); }
    });
    function pick(change) {
      if (designer.of !== sel[0]) { designer.of = sel[0]; nav(); }
      if (window.__tdpState) window.__tdpState.send();
      try { parent.postMessage({ __tdpPreview: true, kind: 'designer', pick: change }, '*'); } catch (e) {}
    }
    main.addEventListener('click', function (e) {
      var s = e.target.closest('.tdp-switch');
      if (s) { var on = !s.classList.contains('on'); s.classList.toggle('on', on); s.setAttribute('aria-checked', on); return; }
      var b = e.target.closest('.td button');
      if (!b || b.disabled) return;
      if (b.dataset.part) {
        designer.part = b.dataset.part;
        draw();
        main.querySelector('[data-part="' + designer.part + '"]').focus({ preventScroll: true });
      } else if (b.dataset.mode) {
        if (b.getAttribute('aria-checked') !== 'true') pick({ mode: b.dataset.mode });
      } else if (b.dataset.random !== undefined) {
        pick({ h: Math.floor(Math.random() * 360), c: 10 + Math.floor(Math.random() * 55) });
      } else if (b.dataset.pick && b.getAttribute('aria-pressed') !== 'true') {
        var change = {};
        change[b.dataset.pick] = b.dataset.file || true;
        pick(change);
      }
    });
    main.addEventListener('input', function (e) {
      if (!e.target.dataset.slide) return;
      var change = {};
      change[e.target.dataset.slide] = Number(e.target.value);
      pick(change);
    });
    q.addEventListener('input', nav);
    m.querySelector('.set-back').addEventListener('click', closeModal);
    // Where its lists have yet to go back to. Until then that is where they are,
    // or the next rebuild would open them at the top.
    var ahead = was ? { top: was.top || 0, nav: was.nav || 0, left: was.left || 0 } : null;
    shown = {
      panel: m,
      state: function () { return Object.assign({ tab: sel }, ahead || { top: scroller().scrollTop, nav: items.scrollTop, left: items.scrollLeft }); },
      now: function () { if (sel.slice(2) === 'Themes') showNow(main); },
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
  function isOpen() { return !!shown && openModal === shown.panel; }
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== parent || !d || d.__tdpPreview !== true || d.kind !== 'designer') return;
    if (d.now) designer.now = d.now;
    if (d.failed) toast(d.failed);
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
  window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === '.') { e.preventDefault(); settings(); }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); search(); }
  });
  // common/ConfirmDialog.svelte: a w-[32rem] rounded-3xl box, Cancel and Confirm
  function confirmBox(title, text, onYes) {
    var m = modal('confirm-panel', '<div class="cf-title">' + esc(title) + '</div><div class="cf-text">' + esc(text) + '</div>' +
      '<div class="cf-bar"><button type="button" class="cf-btn" data-do="no">Cancel</button><button type="button" class="cf-btn yes" data-do="yes">Confirm</button></div>');
    m.classList.add('bare');
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-do]');
      if (!b) return;
      closeModal();
      if (b.dataset.do === 'yes') onYes();
    });
    m.querySelector('.cf-btn.yes').focus();
  }
  // chat/ShareChatModal.svelte: private by default, an access list and the links
  function share() {
    var m = modal('share-panel', '<div class="sh-head"><span>Share Chat</span><span class="sh-x" role="button" aria-label="Close">' + I.xMark + '</span></div>' +
      '<div class="sh-sub">Your link is private until you choose who can view it.</div>' +
      '<div class="sh-card"><span class="sh-vis" role="button">' + D['share:lock'] + '<b>Private</b>' + I.chevronDown + '</span><div class="sh-note">Only select users and groups with permission can access</div></div>' +
      '<div class="sh-list"><span>Access List</span><span class="sh-add" role="button">+ Add Access</span></div>' +
      '<div class="sh-empty">No access grants. Private to you.</div>' +
      '<div class="sh-bar"><button type="button" class="cf-btn">Share to Open WebUI Community</button><button type="button" class="cf-btn yes sh-copy">' + D['share:link'] + 'Copy Link</button></div>');
    m.querySelector('.sh-x').addEventListener('click', closeModal);
    var vis = m.querySelector('.sh-vis');
    vis.addEventListener('click', function () {
      var pub = vis.querySelector('b').textContent === 'Private';
      vis.querySelector('b').textContent = pub ? 'Public' : 'Private';
      m.querySelector('.sh-note').textContent = pub ? 'Anyone with the link can view this chat' : 'Only select users and groups with permission can access';
    });
    m.querySelector('.sh-copy').addEventListener('click', function () { closeModal(); toast('Copying to clipboard was successful!'); });
  }
  window.__tdpDialogs = { settings: settings, search: search, toast: toast, confirm: confirmBox, share: share };
  reopenSettings();
})();

// Channels (channel/Channel.svelte, Navbar.svelte, Messages.svelte,
// Messages/Message.svelte, MessageInput.svelte) and threads (Thread.svelte)
// as a mock that works: messages group by author, the hover toolbar reacts,
// replies, pins, opens a thread, edits and deletes, and you can type into
// the channel and the thread. Times read like dayjs in English: "2:14 PM"
// for today, "14:14" on a grouped row.
(function () {
  var view = document.getElementById('channel-view');
  var threadPane = document.getElementById('thread-pane');
  var M = window.__tdpMenus;
  if (!view || !threadPane || !M) return;
  var I = ${JSON.stringify({ faceSmile: SVG.faceSmile, arrowUpLeftAlt: SVG.arrowUpLeftAlt, pin: SVG.pin, pinSlash: SVG.pinSlash, chatBubbleEllipsis: SVG.chatBubbleEllipsis, pencil: SVG.pencil, garbageBin: SVG.garbageBin, chevronRightBold: SVG.chevronRightBold, xMark: SVG.xMark, plusSolid: SVG.plusSolid, micSolid: SVG.micSolid, arrowUpSolid: SVG.arrowUpSolid, lock: SVG.lock, hashtag: SVG.hashtag, user: SVG.user })};
  var LOGO_SRC = ${JSON.stringify(LOGO)};

  var USERS = {
    maya: { name: 'Maya', bg: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
    jonas: { name: 'Jonas', bg: 'linear-gradient(135deg, #10b981, #3b82f6)' },
    you: { name: 'You', bg: 'linear-gradient(135deg, #6366f1, #ec4899)' },
    model: { name: 'Preview Model', model: true }
  };
  var DAY = 'Sunday, October 11, 2026 ';
  var nextId = 100;
  function m(u, t, hm, text, more) {
    var o = { id: nextId++, u: u, t: t, hm: hm, text: text, reacts: [], thread: [] };
    for (var k in more) o[k] = more[k];
    return o;
  }
  var CHANNELS = {
    general: {
      members: 4, created: 'October 1, 2026',
      msgs: [
        m('maya', '2:14 PM', '14:14', 'Morning! The new <b>Koi Pond</b> theme just landed in the gallery 🎏', { reacts: [{ e: '👍', n: 3, mine: true }, { e: '🎨', n: 2 }] }),
        m('maya', '2:15 PM', '14:15', 'Light mode keeps the pond-water gradient; Dark runs the canvas.'),
        m('jonas', '2:20 PM', '14:20', 'Looks great. Does the canvas follow the theme hue now?', {
          thread: [
            m('maya', '2:22 PM', '14:22', 'It does. Twelve of the gallery animations pick up the accent now.'),
            m('you', '2:24 PM', '14:24', 'And they recolor live while you drag the hue slider.'),
            m('maya', '2:40 PM', '14:40', 'Even Light gets its own palette ✨')
          ], last: '5 minutes ago'
        }),
        m('you', '2:31 PM', '14:31', '<span class="mention">@Preview Model</span> suggest an accent for a teal palette?'),
        m('model', '2:31 PM', '14:31', 'Try a warm coral around <code>oklch(0.72 0.14 30)</code>: it sits across the wheel from teal and stays readable in every mode.'),
        m('jonas', '2:38 PM', '14:38', 'Pinning the release checklist: palette, dark pass, light-mode contrast, submit.', { pinned: true })
      ],
      typing: { u: 'maya', t: '2:45 PM', hm: '14:45', text: 'Shipping it after lunch 🚀' }
    },
    design: {
      members: 6, created: 'September 12, 2026',
      msgs: [
        m('jonas', '11:02 AM', '11:02', 'Sidebar transparency or opaque for the new dashboard theme?'),
        m('maya', '11:05 AM', '11:05', 'Translucent. The frosted glass reads well over the gradient.', { reacts: [{ e: '💯', n: 2 }] })
      ]
    },
    'theme-lab': {
      members: 2, private: true, created: 'October 8, 2026',
      msgs: [
        m('you', '9:12 AM', '09:12', 'Private sandbox for experiments before they hit the gallery.'),
        m('maya', '9:20 AM', '09:20', 'Testing a context-aware sunflower that grows with the chat 🌻')
      ]
    }
  };

  var current = null, threadOf = null, replyTo = null, typingTimers = [], typedOnce = {};
  var ST = window.__tdpState, was = ST.saved.channels;
  if (was && was.data) { CHANNELS = was.data; nextId = was.nextId; typedOnce = was.typed || {}; }
  ST.add('channels', function () {
    return { data: CHANNELS, nextId: nextId, typed: typedOnce, current: current, thread: threadOf ? threadOf.id : null, replyTo: replyTo };
  });
  new MutationObserver(ST.save).observe(view, { childList: true, subtree: true });
  new MutationObserver(ST.save).observe(threadPane, { childList: true, subtree: true });

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function now() {
    var d = new Date(), h = d.getHours(), mm = String(d.getMinutes()).padStart(2, '0');
    return { t: ((h % 12) || 12) + ':' + mm + (h < 12 ? ' AM' : ' PM'), hm: String(h).padStart(2, '0') + ':' + mm };
  }
  function avatar(u) {
    var user = USERS[u];
    if (user.model) return '<div class="av"><img src="' + LOGO_SRC + '" alt=""></div>';
    return '<div class="av" style="background:' + user.bg + '">' + user.name.charAt(0) + '</div>';
  }
  function find(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function msgById(id) {
    var ch = CHANNELS[current];
    var hit = find(ch.msgs, id);
    if (hit) return { msg: hit, list: ch.msgs };
    for (var i = 0; i < ch.msgs.length; i++) {
      var t = find(ch.msgs[i].thread, id);
      if (t) return { msg: t, list: ch.msgs[i].thread, parent: ch.msgs[i] };
    }
    return null;
  }

  // ---- Rendering ----

  function messageHtml(msg, prev, inThread) {
    var head = !prev || prev.u !== msg.u || msg.replyTo;
    var user = USERS[msg.u];
    var tools = '<div class="cm-tools">' +
      '<span data-do="react" data-tip="Add Reaction">' + I.faceSmile + '</span>' +
      '<span data-do="reply" data-tip="Reply" aria-label="Reply">' + I.arrowUpLeftAlt + '</span>' +
      '<span data-do="pin" data-tip="' + (msg.pinned ? 'Unpin' : 'Pin') + '">' + (msg.pinned ? I.pinSlash : I.pin) + '</span>' +
      (inThread ? '' : '<span data-do="thread" data-tip="Reply in Thread" aria-label="Reply in Thread">' + I.chatBubbleEllipsis + '</span>') +
      '<span data-do="edit" data-tip="Edit">' + I.pencil + '</span>' +
      '<span data-do="delete" data-tip="Delete">' + I.garbageBin + '</span></div>';
    var pin = msg.pinned ? '<div class="cm-pin-label">' + I.pin + '<span>Pinned</span></div>' : '';
    var quote = '';
    if (msg.replyTo) {
      var q = msgById(msg.replyTo);
      if (q) quote = '<div class="cm-quote"><div class="q">' + avatar(q.msg.u) + '<span class="who">' + USERS[q.msg.u].name + '</span><span class="what">' + q.msg.text.replace(/<[^>]+>/g, '') + '</span></div></div>';
    }
    var reacts = '';
    if (msg.reacts.length) {
      reacts = '<div class="cm-reacts">' + msg.reacts.map(function (r, i) {
        return '<span class="cm-react' + (r.mine ? ' mine' : '') + '" data-react="' + i + '" data-tip="' + (r.mine ? (r.n > 1 ? 'You and ' + (r.n - 1) + ' others' : 'You') : r.n + ' people') + ' reacted with ' + r.e + '"><span>' + r.e + '</span><span class="n">' + r.n + '</span></span>';
      }).join('') + '<span class="cm-react-add" data-do="react" data-tip="Add Reaction">' + I.faceSmile + '</span></div>';
    }
    var replies = '';
    if (!inThread && msg.thread.length) {
      replies = '<div class="cm-replies"><span class="btn" data-do="thread"><b>' + msg.thread.length + ' Replies</b><span> - Last reply ' + (msg.last || 'a few seconds ago') + '</span>' + I.chevronRightBold + '</span></div>';
    }
    var body = msg.editing
      ? '<div class="cm-edit"><textarea rows="2">' + esc(msg.text.replace(/<[^>]+>/g, '')) + '</textarea><div class="btns"><span class="cancel" data-do="edit-cancel">Cancel</span><span class="save" data-do="edit-save">Save</span></div></div>'
      : '<div class="cm-text">' + msg.text + (msg.edited ? '<span class="edited">(edited)</span>' : '') + '</div>';
    return '<div class="cm' + (head ? ' head' : '') + (msg.pinned ? ' pinned' : '') + (replyTo === msg.id ? ' replying' : '') + '" data-id="' + msg.id + '">' + tools + pin + quote +
      '<div class="cm-row"><div class="cm-av">' + (head ? avatar(msg.u) : '<div class="t2" data-tip="' + DAY + msg.t + '">' + msg.hm + '</div>') + '</div>' +
      '<div class="cm-body">' + (head ? '<div class="cm-meta"><span class="cm-name">' + user.name + '</span><span class="cm-time" data-tip="' + DAY + msg.t + '">' + msg.t + '</span></div>' : '') +
      body + reacts + replies + '</div></div></div>';
  }

  function listHtml(list, inThread) {
    return list.map(function (msg, i) { return messageHtml(msg, list[i - 1], inThread); }).join('');
  }

  function inputHtml(placeholder) {
    return '<div class="ch-input-wrap"><div class="ch-typing"></div><div class="ch-input" id="message-input-container">' +
      '<div class="ch-reply-bar"><span class="who"></span><span class="x" data-do="reply-cancel" role="button" aria-label="Cancel">' + I.xMark + '</span></div>' +
      '<div class="ch-edit" contenteditable="true" data-placeholder="' + placeholder + '"></div>' +
      '<div class="ch-bar"><span class="ch-plus" id="input-menu-button" role="button" aria-label="More">' + I.plusSolid + '</span>' +
      '<div class="ch-right"><span class="ch-mic" id="voice-input-button" role="button" aria-label="Voice Input" data-tip="Record voice">' + I.micSolid + '</span>' +
      '<span class="ch-send" id="send-message-button" role="button" aria-label="Send message" data-tip="Send message">' + I.arrowUpSolid + '</span></div></div></div></div>';
  }

  function renderChannel(scroll) {
    var ch = CHANNELS[current];
    var box = view.querySelector('.ch-scroll');
    var keep = box && !scroll ? box.scrollTop : null;
    box.innerHTML = '<div class="ch-intro"><div class="t">' + current + '</div><div class="d">This channel was created on ' + ch.created + '. This is the very beginning of the ' + current + ' channel.</div></div>' +
      (ch.msgs.length ? '<hr class="ch-intro-rule">' : '') + listHtml(ch.msgs, false);
    box.scrollTop = keep === null ? box.scrollHeight : keep;
  }

  function renderThread(scroll) {
    if (!threadOf) return;
    var box = threadPane.querySelector('.ch-scroll');
    var keep = !scroll ? box.scrollTop : null;
    box.innerHTML = listHtml([threadOf].concat(threadOf.thread), true);
    box.scrollTop = keep === null ? box.scrollHeight : keep;
  }

  function rerender() { renderChannel(false); renderThread(false); }

  // ---- Opening ----

  function open(name) {
    if (!CHANNELS[name]) return;
    close();
    current = name;
    var ch = CHANNELS[name];
    view.hidden = false;
    view.innerHTML = '<div class="ch-nav"><div class="ch-title">' + (ch.private ? I.lock : I.hashtag) + '<span>' + name + '</span></div>' +
      '<div class="ch-nav-btns"><span class="ch-nav-btn" role="button" aria-label="Pinned Messages" data-tip="Pinned Messages">' + I.pin + '</span>' +
      '<span class="ch-nav-btn" role="button" aria-label="User Count" data-tip="Users">' + I.user + '<span class="n">' + ch.members + '</span></span></div></div>' +
      '<div class="ch-scroll"></div>' + inputHtml('Type here...');
    renderChannel(true);
    document.getElementById('nav-title').textContent = name;
    if (ch.typing && !typedOnce[name]) simulateTyping(name);
  }

  function close() {
    typingTimers.forEach(clearTimeout);
    typingTimers = [];
    closeThread();
    replyTo = null;
    current = null;
    view.hidden = true;
    view.innerHTML = '';
  }

  // Someone else in the channel: the typing line, then their message
  function simulateTyping(name) {
    var ch = CHANNELS[name], ty = ch.typing;
    var line = view.querySelector('.ch-typing');
    typingTimers.push(setTimeout(function () {
      if (current !== name) return;
      line.innerHTML = '<span class="dots"><i></i><i></i><i></i></span><span><b>' + USERS[ty.u].name + '</b> is typing...</span>';
      line.classList.add('show');
    }, 1400));
    typingTimers.push(setTimeout(function () {
      if (current !== name) return;
      line.classList.remove('show');
      typedOnce[name] = true;
      ch.msgs.push(m(ty.u, ty.t, ty.hm, ty.text));
      renderChannel(true);
    }, 4200));
  }

  function openThread(msg) {
    threadOf = msg;
    var pane = document.getElementById('controls-pane');
    if (pane) pane.hidden = true;
    threadPane.hidden = false;
    threadPane.innerHTML = '<div class="th-head"><div class="t">Thread</div><span class="pane-close" role="button" aria-label="Close">' + I.xMark + '</span></div>' +
      '<div class="ch-scroll"></div>' + inputHtml('Reply to thread...');
    renderThread(true);
  }
  function closeThread() {
    threadOf = null;
    threadPane.hidden = true;
    threadPane.innerHTML = '';
  }

  // ---- Acting on messages ----

  function setReply(id) {
    replyTo = id;
    var bar = view.querySelector('.ch-input');
    var hit = id && msgById(id);
    bar.classList.toggle('replying', !!hit);
    if (hit) bar.querySelector('.who').textContent = 'Replying to ' + USERS[hit.msg.u].name;
    renderChannel(false);
    if (hit) bar.querySelector('.ch-edit').focus();
  }

  function addReaction(msg, e) {
    for (var i = 0; i < msg.reacts.length; i++) {
      if (msg.reacts[i].e === e) {
        if (!msg.reacts[i].mine) { msg.reacts[i].mine = true; msg.reacts[i].n++; }
        rerender();
        return;
      }
    }
    msg.reacts.push({ e: e, n: 1, mine: true });
    rerender();
  }

  function onClick(e) {
    var host = e.currentTarget;
    var el = e.target.closest('[data-do], [data-react], .pane-close, .ch-plus, .ch-send');
    if (!el) return;
    if (el.classList.contains('pane-close')) { closeThread(); return; }
    if (el.classList.contains('ch-plus')) { M.show('more', el); return; }
    if (el.classList.contains('ch-send')) { send(host); return; }
    var row = el.closest('.cm');
    var hit = row && msgById(Number(row.dataset.id));
    var act = el.dataset.do;
    if (act === 'reply-cancel') { setReply(null); return; }
    if (!hit) return;
    var msg = hit.msg;
    if (el.dataset.react) {
      var r = msg.reacts[Number(el.dataset.react)];
      r.mine = !r.mine;
      r.n += r.mine ? 1 : -1;
      if (!r.n) msg.reacts.splice(Number(el.dataset.react), 1);
      rerender();
      return;
    }
    if (act === 'react') {
      row.classList.add('tools-open');
      M.show('emoji', el, null, {
        onAct: function (a, item) { if (a === 'emoji') addReaction(msg, item.dataset.emoji); },
        onClose: function () { row.classList.remove('tools-open'); }
      });
    } else if (act === 'reply') {
      if (host === threadPane) { threadPane.querySelector('.ch-edit').focus(); return; }
      setReply(msg.id);
    } else if (act === 'pin') { msg.pinned = !msg.pinned; rerender(); }
    else if (act === 'thread') openThread(hit.parent || msg);
    else if (act === 'edit') { msg.editing = true; rerender(); var ta = host.querySelector('.cm[data-id="' + msg.id + '"] textarea'); if (ta) ta.focus(); }
    else if (act === 'edit-cancel') { msg.editing = false; rerender(); }
    else if (act === 'edit-save') {
      var v = row.querySelector('textarea').value.trim();
      msg.editing = false;
      if (v) { msg.text = esc(v); msg.edited = true; }
      rerender();
    } else if (act === 'delete') {
      hit.list.splice(hit.list.indexOf(msg), 1);
      if (threadOf === msg) closeThread();
      if (replyTo === msg.id) setReply(null);
      rerender();
    }
  }

  function send(host) {
    var edit = host.querySelector('.ch-edit');
    var text = edit.innerText.trim();
    if (!text) return;
    var t = now();
    var msg = m('you', t.t, t.hm, esc(text));
    if (host === threadPane) {
      threadOf.thread.push(msg);
      threadOf.last = 'a few seconds ago';
    } else {
      if (replyTo) msg.replyTo = replyTo;
      CHANNELS[current].msgs.push(msg);
      replyTo = null;
      host.querySelector('.ch-input').classList.remove('replying');
    }
    edit.innerHTML = '';
    host.querySelector('.ch-input').classList.remove('has-text');
    renderChannel(host === view);
    renderThread(true);
  }

  function onKey(e) {
    var edit = e.target.closest && e.target.closest('.ch-edit');
    if (!edit) return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.currentTarget); }
    if (e.key === 'Escape' && replyTo) { e.preventDefault(); e.stopPropagation(); setReply(null); }
  }
  function onInput(e) {
    var edit = e.target.closest && e.target.closest('.ch-edit');
    if (!edit) return;
    if (!edit.innerText.trim()) edit.innerHTML = '';
    edit.closest('.ch-input').classList.toggle('has-text', !!edit.innerText.trim());
  }

  [view, threadPane].forEach(function (host) {
    host.addEventListener('click', onClick);
    host.addEventListener('keydown', onKey);
    host.addEventListener('input', onInput);
  });

  window.__tdpChannel = { open: open, close: close };

  // After the first chat opens (openChat defers it the same way), bring back
  // the open thread and the reply in progress
  if (was && was.current) setTimeout(function () {
    if (current !== was.current) return;
    if (was.thread) { var t = msgById(was.thread); if (t) openThread(t.parent || t.msg); }
    if (was.replyTo && msgById(was.replyTo)) setReply(was.replyTo);
  }, 0);
})();

// The floating preview toolbar lives in the parent and can change height when
// it wraps, so ask for its real height instead of assuming one. Only the first
// message clears it — the navbar intentionally stays under the bar.
(function () {
  var root = document.documentElement;
  var inset = null;

  // Measure where the first row lands with no offset, then add exactly enough
  // to reach the inset. Derived rather than hardcoded so it survives changes
  // to the navbar's height and the container's padding.
  function apply() {
    if (inset === null) return;
    var row = document.querySelector('#messages-container > .message-listitem');
    if (!row) return; // the New Chat placeholder needs no offset
    root.style.setProperty('--tdp-first-row-offset', '0px');
    var natural = row.getBoundingClientRect().top;
    var needed = Math.max(0, Math.round(inset - natural));
    root.style.setProperty('--tdp-first-row-offset', needed + 'px');
  }

  window.__tdpApplyInset = apply;

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.__tdpPreview !== true) return;
    if (d.kind === 'topinset') {
      var px = Number(d.px);
      if (!isFinite(px) || px < 0) return;
      inset = px;
      root.style.setProperty('--tdp-inset', px + 'px');
      apply();
    } else if (d.kind === 'textscale') {
      // Interface.svelte's UI Scale slider — setTextScale(scale) upstream
      var sc = Number(d.scale);
      if (!isFinite(sc) || sc < 1 || sc > 1.5) return;
      root.style.setProperty('--app-text-scale', String(sc));
      apply(); // content height changed, so the first-row offset must too
    } else if (d.kind === 'vars' && d.vars && typeof d.vars === 'object') {
      // The home page's hue slider recolors the mock without rebuilding it
      Object.keys(d.vars).forEach(function (k) {
        var v = d.vars[k];
        if (/^--(color-gray-\\d+|app-base-\\d+|app-bg|app-fg|tdp-accent(-2|-3)?)$/.test(k) && typeof v === 'string' && !/[;{}<]/.test(v)) root.style.setProperty(k, v);
        else if (/^--tdp-(hue|chroma)$/.test(k) && isFinite(Number(v))) root.style.setProperty(k, String(Number(v)));
      });
      window.dispatchEvent(new Event('tdp-palette'));
    }
  });

  window.addEventListener('resize', apply);
  try { parent.postMessage({ __tdpPreview: true, kind: 'ready' }, '*'); } catch (e) {}
})();
</script>
</body>
</html>`;
  }

  function mountMockFrame(stage, srcdoc) {
    const frame = document.createElement('iframe');
    frame.className = 'preview-frame';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('title', 'Theme preview');
    frame.setAttribute('allowtransparency', 'true');
    frame.srcdoc = srcdoc;
    stage.appendChild(frame);
    return frame;
  }

  // ---- Shared with the home page and the gallery cards ----

  window.TDPEngine = {
    themeVars,
    gradientLayers,
    applyGradientToEl,
    buildMockSrcdoc,
    mountMockFrame,
    supportsFx,
    mountEngineFrame,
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

  let active = null; // { destroy() }
  let currentMockChat = 'default'; // survives mode-pill rebuilds within one preview
  let currentSidebarCollapsed = false; // ditto, so switching modes keeps the rail state
  let currentMockState = null; // ditto, for what was changed inside the mock
  let currentTextScale = 1; // UI Scale slider value, reapplied to rebuilt frames
  let turn = 0; // an answer that comes after the next preview was opened, or none, is dropped

  // The Themes tab in the mock's Settings. A theme, animation or gradient
  // picked there is previewed in place of this one, in the same mock.
  let designer = null; // { now(), tune(palette), setMode(key) } of what is shown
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
    if (!designer) return;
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
      else if (what.theme) previewTheme(what.theme, true);
      else if (what.fx) previewCanvasFx(what.fx, true);
      else if (what.gradient) previewGradient(what.gradient, true);
      else previewNothing();
    });
  }

  function setStatus(msg) {
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('visible', !!msg);
  }

  function closePreview() {
    turn++;
    if (active && active.destroy) active.destroy();
    active = null;
    designer = null;
    stage.innerHTML = '';
    stage.style.background = '';
    controlsEl.innerHTML = '';
    setStatus('');
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // `kept`: picked in the mock's own Themes tab, so the mock stays as it is
  function openOverlay(title, kept) {
    if (active && active.destroy) active.destroy();
    active = null;
    if (!kept) {
      currentMockChat = 'default';
      currentSidebarCollapsed = false;
      currentMockState = null;
      currentTextScale = 1;
    }
    stage.style.background = '';
    titleEl.textContent = title;
    stage.innerHTML = '';
    controlsEl.innerHTML = '';
    setStatus('');
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (!kept) closeBtn.focus();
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
      loaded = await fetchRaw(item.importUrl, asJSON);
    } catch (err) {
      if (mine !== turn) return null;
      if (!kept) throw err;
      Array.from(stage.querySelectorAll('iframe')).forEach((f) => tellDesigner(f.contentWindow, { failed: window.TDPUI.LOAD_FAILED }));
      return null;
    }
    if (mine !== turn) return null;
    if (kept) openOverlay(item.name || what.name, true);
    setStatus('');
    return loaded;
  }

  // The topbar floats over the stage and wraps on narrow screens, so the mock
  // is told its real height rather than hardcoding one on both sides.
  function topInsetPx() {
    const bar = overlay.querySelector('.preview-topbar');
    if (!bar) return 76;
    const r = bar.getBoundingClientRect();
    const stageTop = stage.getBoundingClientRect().top;
    return Math.max(0, Math.round(r.bottom - stageTop) + 8);
  }

  function sendTopInset(win) {
    const msg = { __tdpPreview: true, kind: 'topinset', px: topInsetPx() };
    const targets = win ? [win] : Array.from(stage.querySelectorAll('iframe')).map((f) => f.contentWindow);
    targets.forEach((w) => { try { if (w) w.postMessage(msg, '*'); } catch (e) {} });
  }

  function sendTextScale(win) {
    const msg = { __tdpPreview: true, kind: 'textscale', scale: currentTextScale };
    const targets = win ? [win] : Array.from(stage.querySelectorAll('iframe')).map((f) => f.contentWindow);
    targets.forEach((w) => { try { if (w) w.postMessage(msg, '*'); } catch (e) {} });
  }

  window.addEventListener('resize', () => {
    if (overlay.classList.contains('open')) sendTopInset();
  });

  closeBtn.addEventListener('click', closePreview);
  window.addEventListener('message', (e) => {
    if (!e.data || e.data.__tdpPreview !== true || !overlay.classList.contains('open')) return;
    if (e.data.kind === 'escape') closePreview();
    if (e.data.kind === 'chatchange' && typeof e.data.chat === 'string') currentMockChat = e.data.chat;
    if (e.data.kind === 'sidebarchange') currentSidebarCollapsed = !!e.data.collapsed;
    if (e.data.kind === 'mockstate' && e.data.state) currentMockState = e.data.state;
    if (e.data.kind === 'designer') onDesigner(e.source, e.data);
    if (e.data.kind === 'status' && typeof e.data.text === 'string') setStatus(e.data.text);
    // a frame just mounted (including after a mode-pill rebuild) — answer it
    if (e.data.kind === 'ready') {
      requestAnimationFrame(() => { sendTopInset(e.source); if (currentTextScale !== 1) sendTextScale(e.source); });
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
    },
    true
  );

  async function fetchRaw(url, asJSON) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return asJSON ? res.json() : res.text();
  }

  // Every preview type renders on the same mock chat, so the caveat applies to
  // all three, not just themes. Appended last so it trails any pills or
  // interaction hints the caller already added.
  function addMockNote() {
    // Open WebUI's UI Scale slider (Interface.svelte: range 1-1.5, step
    // 0.01, shown as "Nx") riding along in the preview pill. Every mock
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
    wrap.appendChild(slider);
    wrap.appendChild(out);
    controlsEl.appendChild(wrap);

    const note = document.createElement('span');
    note.className = 'preview-hint';
    note.textContent = 'Approximate: rendered on a mock chat layout';
    controlsEl.appendChild(note);
    return note;
  }

  function pillGroup(labels, activeLabel, onPick) {
    const wrap = document.createElement('div');
    wrap.className = 'preview-pills';
    labels.forEach((label) => {
      const b = document.createElement('button');
      b.className = 'preview-pill' + (label === activeLabel ? ' active' : '');
      b.textContent = label.charAt(0).toUpperCase() + label.slice(1);
      b.addEventListener('click', () => {
        wrap.querySelectorAll('.preview-pill').forEach((p) => p.classList.remove('active'));
        b.classList.add('active');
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

  // Shared: mount the mock UI over an effect layer, with mode pills
  const plain = { h: 250, c: 0, l: 20 }; // the designer's start, which is Open WebUI's own grey
  let effectPalette = null; // null until something is picked or changed in the mock's Themes tab
  function mockOverEffect(defaultMode, inUse, kept) {
    const before = kept && designer ? designer.now() : null;
    effectPalette = before && { h: before.h, c: before.c, l: before.l };
    let frame = null, shown = defaultMode;
    const renderMode = (modeKey) => {
      if (frame) frame.remove();
      shown = modeKey;
      // The mock body is transparent here, so the stage is the effect's
      // backdrop — it must match the app's body: white for light (scripts
      // that don't paint a background rely on it, and the light sidebar's
      // gray-50 wash only reads correctly over white).
      stage.style.background = modeKey === 'light' ? '#ffffff' : '';
      frame = mountMockFrame(
        stage,
        buildMockSrcdoc({ modeKey, vars: themeVars(effectPalette, modeKey), customCSS: '', transparent: true, designer: designerData(designer.now()), initialChat: currentMockChat, initialCollapsed: currentSidebarCollapsed, initialState: currentMockState })
      );
    };
    const pills = pillGroup(['dark', 'light'], defaultMode, renderMode);
    controlsEl.appendChild(pills);
    designer = {
      now: () => Object.assign({}, plain, effectPalette, inUse),
      tune(palette) {
        effectPalette = Object.assign({}, plain, effectPalette, palette);
        return themeVars(effectPalette, shown);
      },
      setMode: (key) => pickPill(pills, key),
      mode: () => shown,
    };
    renderMode(defaultMode);
    return { remove: () => { if (frame) frame.remove(); } };
  }

  // ---- Per-type preview flows ----

  // No background at all: what None in the mock's Themes tab shows
  function previewNothing() {
    turn++;
    const mode = modeNow(true);
    openOverlay('No background', true);
    const mock = mockOverEffect(mode, {}, true);
    active = { destroy: () => mock.remove() };
    addMockNote();
  }

  async function previewGradient(item, kept) {
    try {
      const g = await loadFor(item, true, { name: 'Gradient', loading: 'Loading gradient…' }, kept);
      if (!g) return;
      const mode = modeNow(kept);
      const layers = gradientLayers(g);
      if (!layers) throw new Error('gradient has no renderable stops');
      const bgEl = document.createElement('div');
      bgEl.className = 'preview-gradient-bg';
      applyGradientToEl(bgEl, layers);
      stage.appendChild(bgEl);
      const mock = mockOverEffect(mode, { gradient: item.file }, kept);
      active = { destroy: () => mock.remove() };
      addMockNote();
      setStatus('');
    } catch (err) {
      setStatus('Could not load this gradient: ' + err.message);
    }
  }

  async function previewCanvasFx(item, kept) {
    try {
      const src = await loadFor(item, false, { name: 'Canvas FX', loading: 'Loading script…' }, kept);
      if (src === null) return;
      const mode = modeNow(kept);
      const engine = startCanvasEngine(src, stage, setStatus);
      if (!engine) return;
      const mock = mockOverEffect(mode, { fx: item.file }, kept);
      active = { destroy() { engine.destroy(); mock.remove(); } };

      const hint = document.createElement('span');
      hint.className = 'preview-hint';
      hint.textContent = 'Move, click, or touch to interact';
      controlsEl.appendChild(hint);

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
        controlsEl.appendChild(wrap);
      }

      addMockNote();
    } catch (err) {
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
        now: () => ({ h: theme[shown].h, c: theme[shown].c, l: theme[shown].l, theme: item.file, own: !!(theme[shown].canvasEnabled || theme[shown].gradientEnabled) }),
        tune(palette) {
          Object.assign(theme[shown], palette);
          return themeVars(theme[shown], shown);
        },
        setMode: (key) => { if (pills) pickPill(pills, key); },
        mode: () => shown,
      };

      const renderMode = (modeKey) => {
        if (frame) { frame.remove(); frame = null; }
        shown = modeKey;
        setStatus('');

        const mode = theme[modeKey];
        const hasCanvas = mode.canvasEnabled && mode.canvasScript && mode.canvasScript.trim();
        const gLayers = mode.gradientEnabled ? gradientLayers(mode, modeKey === 'light') : null;

        frame = mountMockFrame(
          stage,
          buildMockSrcdoc({
            modeKey,
            vars: themeVars(mode, modeKey),
            customCSS: mode.customCssEnabled !== false ? mode.customCSS || '' : '',
            canvasScript: hasCanvas ? mode.canvasScript : null,
            gradient: gLayers,
            designer: designerData(designer.now()),
            initialChat: currentMockChat,
            initialCollapsed: currentSidebarCollapsed,
            initialState: currentMockState,
          })
        );
      };

      if (present.length > 1) {
        pills = pillGroup(present, first, renderMode);
        controlsEl.appendChild(pills);
      }
      renderMode(first);
      addMockNote();

      active = {
        destroy() {
          if (frame) frame.remove();
        },
      };
    } catch (err) {
      setStatus('Could not load this theme: ' + err.message);
    }
  }

  function titleCaseFile(file) {
    return String(file || '')
      .replace(/\.(json|css|js)$/i, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  // ---- Public entry ----

  window.openPreview = function (item, category) {
    switch (category) {
      case 'gradients': return previewGradient(item);
      case 'canvasFx': return previewCanvasFx(item);
      case 'themes': return previewTheme(item);
    }
  };
})();
