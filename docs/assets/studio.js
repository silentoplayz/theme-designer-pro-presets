/* Theme Designer Pro site: Studio.
   Reads and writes themes in the theme format (schemas/theme-format.md),
   the same as the designer, so the file it downloads imports like any
   other. tests/theme-format/check.js keeps DEFAULT_MODE in step. */
(function () {
  'use strict';

  const E = window.TDPEngine;
  const UI = window.TDPUI;
  const Surfaces = window.TDPSurfaces;
  const G = window.TDPGradient;
  const $ = (id) => document.getElementById(id);

  // The modes Open WebUI has. Files for versions before 0.14.0 can hold two more, which are left out here
  const MODES = ['dark', 'light'];

  // The designer's DEFAULT_MODE_DATA (theme_designer_pro_event.py)
  const DEFAULT_MODE = {
    h: 250, c: 0, l: 20, overrides: {}, locks: {},
    paletteEnabled: true, accent: '', accent2: '', accent3: '', accentsInApp: false,
    customCSS: '', customCssEnabled: false,
    autoScope: true, canvasEnabled: false, canvasScript: '',
    manualOverrides: '', manualOverridesEnabled: false,
    gradientEnabled: false, gradientType: 'linear', gradientAngle: 135,
    gradientStops: [], gradientIntensity: 100, gradientAnimation: false,
    gradientRadialPosX: 50, gradientRadialPosY: 50, gradientRadialShape: 'ellipse', gradientRadialSize: 'farthest-corner',
    gradientMeshPoints: [], gradientMeshBgColor: '#0a0a12',
    gradientAnimationSpeed: 8, gradientAnimationStyle: 'drift', gradientAnimationRange: 50, gradientAnimationReverse: false, gradientShowAuth: true, themeShowAuth: true,
    customCssShowAuth: true, canvasShowAuth: true,
    themeAuthOnly: false, customCssAuthOnly: false, canvasAuthOnly: false, gradientAuthOnly: false,
    surfacesEnabled: false,
    surfaceSidebarOpacity: 100, surfaceSidebarBlur: 0,
    surfaceComposerOpacity: 5, surfaceComposerBlur: 8,
    surfacePanelOpacity: 100, surfacePanelBlur: 0,
    surfaceCardsOpacity: 100, surfaceCardsBlur: 0,
    surfaceButtonsOpacity: 100, surfaceButtonsBlur: 0,
    surfaceMenuOpacity: 100, surfaceMenuBlur: 0,
    surfaceDialogOpacity: 100, surfaceDialogBlur: 0,
    surfaceBackdropOpacity: 60, surfaceBackdropBlur: 0,
    surfaceFadeOpacity: 100,
  };

  // Where a new theme's animation runs, as in the designer: in the app only. A
  // hostile one could read a password on the sign-in page. "Shows on" in the
  // designer's Canvas FX tab offers the other places.
  const IN_APP_ONLY = { canvasShowAuth: false, canvasAuthOnly: false };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clamp = (v, lo, hi, d) => { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };

  function blankMode(key, h, c) {
    return Object.assign(clone(DEFAULT_MODE), { h: h, c: c, l: 20 }, IN_APP_ONLY);
  }

  // ---- State ----
  // Each mode keeps a full designer mode object, plus a reference the page
  // uses to show which script is picked and to share links.
  // came: for each mode of the preset it started from, the background and the
  // number of shades set by hand.
  const start = window.TDPSite.get();
  let state, clean;
  startFrom(freshState(start.h, start.c));
  let catalog = null;
  let mountToken = 0;

  // A new design or a theme as it was loaded. Whatever differs from it later is the visitor's own work
  function startFrom(next) {
    state = next;
    clean = JSON.stringify(state.modes);
  }

  function freshState(h, c) {
    const modes = {};
    MODES.forEach((k) => { modes[k] = blankMode(k, h, c); });
    return { name: '', author: '', preset: '', linked: true, mode: 'dark', modes, refs: {}, came: {} };
  }

  function cur() { return state.modes[state.mode]; }
  function ref(k) { return state.refs[k || state.mode] || (state.refs[k || state.mode] = {}); }

  // Changes to a linked theme go to both modes
  function targets() { return state.linked ? MODES : [state.mode]; }

  // ---- Preview ----

  const viewport = $('studio-viewport');
  // The designer in the preview's Settings changes the same design
  const stage = UI.mockStage(viewport, $('studio-msg'), 'Open WebUI with your theme', {
    wide: true, fill: true, ownWheel: true,
    designer: {
      catalog: () => catalog,
      now: () => {
        const m = cur(), r = ref();
        return {
          h: m.h, c: m.c, l: m.l, theme: state.preset,
          fx: isOn(m, 'fx') && r.fx || '', gradient: isOn(m, 'gradient') && presetGradient(state.mode) || '',
          changed: JSON.stringify(state.modes) !== clean,
          modes: state.modes, entry: UI.galleryEntry(catalog, state.preset),
        };
      },
      pick(what) {
        if (what.mode) setMode(what.mode);
        else if (what.made) takeMade(what.made);
        else if (what.whole && state.preset) wearPalette(what.palette);
        else if (what.palette) Object.keys(what.palette).forEach((key) => setPalette(key, what.palette[key]));
        else if (what.theme) loadPreset(what.theme.file);
        else pickBackground(what);
      },
    },
  });

  function previewOpts(key) {
    const m = state.modes[key];
    return {
      modeKey: key,
      vars: E.themeVars(m, key),
      customCSS: m.customCssEnabled ? m.customCSS || '' : '',
      canvasScript: m.canvasEnabled && m.canvasScript ? m.canvasScript : null,
      gradient: m.gradientEnabled ? E.gradientLayers(m, key === 'light') : null,
      surfaces: Surfaces.css(m, key),
      transparent: false,
    };
  }

  function render() {
    const token = ++mountToken;
    stage.splash(state.mode);
    // Let a burst of changes settle into one rebuild
    setTimeout(() => {
      if (token === mountToken) stage.show(previewOpts(state.mode));
    }, 30);
  }

  function recolor() {
    const vars = E.themeVars(cur(), state.mode);
    stage.pushVars(vars);
    paintLooks(vars);
  }

  // The frame stays, also when a gradient comes or goes
  function paintGradient() {
    const { gradient } = previewOpts(state.mode);
    stage.pushCss('theme-gradient', G.css(gradient));
  }

  // ---- Palette controls ----

  const h = $('h'), c = $('c'), l = $('l');

  function syncPalette() {
    const m = cur();
    h.value = m.h; c.value = m.c; l.value = m.l;
    $('h-out').textContent = Math.round(m.h) + '°';
    $('c-out').textContent = (m.c / 1000).toFixed(3);
    $('l-out').textContent = Math.round(m.l) + '%';
    [[h, 'h'], [c, 'c'], [l, 'l']].forEach(([slider, name]) => slider.setAttribute('aria-valuetext', $(name + '-out').textContent));
    const vars = E.themeVars(m);
    $('ramp').innerHTML = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950']
      .map((s) => `<i style="background:${vars['--color-gray-' + s]}" title="--color-gray-${s}"></i>`).join('');
    document.documentElement.style.setProperty('--studio-h', m.h);
    syncAccents();
    // What a gradient fades toward in its builder
    $('gradient-builder').style.setProperty('--color-gray-900', vars['--color-gray-900']);
    syncPaletteNote();
  }

  // The palette's switch and the accents. A browser can still have the page from before they were there
  const ACCENTS = [['accent', 'Accent'], ['accent2', 'Accent 2'], ['accent3', 'Accent 3']];
  const accents = $('accents'), paletteOn = $('palette-on'), inApp = $('accents-in-app');
  if (accents) {
    accents.innerHTML = ACCENTS.map(([key, name]) => `<div class="accent-item"><label><input type="color" data-accent="${key}"><span>${name}</span><small></small></label><button type="button" data-auto="${key}" aria-label="Set ${name} back to automatic" title="Back to automatic">⟲</button><p></p></div>`).join('');
    accents.addEventListener('input', (e) => setPalette(e.target.dataset.accent, e.target.value));
    accents.addEventListener('click', (e) => { const b = e.target.closest('[data-auto]'); if (!b) return; setPalette(b.dataset.auto, ''); accents.querySelector(`[data-accent="${b.dataset.auto}"]`).focus(); });
    paletteOn.addEventListener('change', () => setPalette('paletteEnabled', paletteOn.checked));
    if (inApp) inApp.addEventListener('change', () => setPalette('accentsInApp', inApp.checked));
  }
  function syncAccents() {
    if (!accents) return;
    const now = E.lookNow(cur(), state.mode);
    paletteOn.checked = now.paletteEnabled;
    if (inApp) inApp.checked = now.accentsInApp;
    ACCENTS.forEach(([key], i) => {
      const input = accents.querySelector(`[data-accent="${key}"]`), color = now[key] || now.auto[i], item = input.closest('.accent-item');
      if (input.value !== color) input.value = color;
      item.querySelector('small').textContent = now[key] || 'Auto';
      item.querySelector('button').hidden = !now[key];
      item.querySelector('p').textContent = now.accentUses[i].join(' · ') || 'Not used by this theme';
    });
  }

  // What a slider does to the shades a theme sets by hand: it replaces them, but for the locked ones
  function shadesNote(m) {
    const shades = Object.keys(m.overrides || {}), locked = shades.filter((step) => m.locks && m.locks[step] === true);
    if (!shades.length) return '';
    if (!locked.length) return 'These shades were picked by hand. Moving a slider replaces them.';
    return locked.length === shades.length ? 'These shades were picked by hand and are locked, so the sliders leave them as they are. They can be unlocked in the designer.'
      : 'Some of these shades are locked, and the sliders leave those as they are. They can be unlocked in the designer.';
  }

  // What keeps the sliders from showing much, so that they don't look broken
  let follows = { script: '', theme: false };
  function syncPaletteNote() {
    const m = cur(), hasFx = isOn(m, 'fx');
    if (hasFx && follows.script !== m.canvasScript) follows = { script: m.canvasScript, theme: E.followsTheme(m.canvasScript) };
    const over = isOn(m, 'gradient') && m.gradientIntensity >= 50 ? 'The gradient covers most of the page'
      : hasFx && !follows.theme ? 'This animation keeps its own colors' : '';
    const note = $('palette-note');
    note.textContent = m.paletteEnabled === false ? 'The palette is off, so this mode has Open WebUI\'s own grays and the sliders show nothing.' : [
      shadesNote(m),
      over && over + ', so the sliders show less here. Pick None under Background to see the palette on the page.',
    ].filter(Boolean).join(' ');
    note.classList.toggle('hidden', !note.textContent);
  }

  function setPalette(key, value) {
    targets().forEach((k) => {
      E.setBase(state.modes[k], { [key]: value });
    });
    syncPalette();
    recolor();
    // The page's own colors follow and are remembered, as on the home page
    window.TDPSite.set({ h: cur().h, c: Math.min(cur().c, 80) });
    queueSave();
  }

  // Both modes as the designer in the preview has them, with what this page has no controls for: custom CSS,
  // overrides, where it shows. Another animation is no preset of the list as far as this page knows
  function takeMade(made) {
    MODES.forEach((k) => {
      const before = state.modes[k], next = Object.assign(clone(DEFAULT_MODE), clone(made[k]));
      if (next.canvasScript !== before.canvasScript) forgetFx(k);
      state.modes[k] = next;
    });
    const [a, b] = MODES.map((k) => state.modes[k]);
    if (['h', 'c', 'l'].some((key) => a[key] !== b[key])) state.linked = false;
    state.isMade = true;
    syncAll();
    stage.show(previewOpts(state.mode));
    window.TDPSite.set({ h: cur().h, c: Math.min(cur().c, 80) });
    queueSave();
  }

  // A palette's link. The theme goes from every mode, since its fixed colors would cover the palette. A background
  // or surfaces that differ from the theme's were picked by the visitor, and stay
  function wearPalette(colors) {
    MODES.forEach((k) => {
      const m = state.modes[k], came = state.came[k] || {}, next = blankMode(k, colors.h, colors.c);
      const own = clone(came.background || {}), now = {};
      OWN_FIELDS.forEach((f) => { now[f] = clone(m[f]); });
      if (JSON.stringify(now) !== JSON.stringify(own)) Object.assign(next, now);
      else state.refs[k] = {};
      if (Surfaces.code(m) !== came.surfaces) Object.keys(m).filter((f) => f.startsWith('surface')).forEach((f) => { next[f] = m[f]; });
      next.l = colors.l;
      state.modes[k] = next;
    });
    Object.assign(state, { name: '', preset: '', linked: true, came: {} });
    $('preset-note').classList.add('hidden');
    syncAll();
    render();
    window.TDPSite.set({ h: colors.h, c: Math.min(colors.c, 80) });
    queueSave();
  }

  h.addEventListener('input', () => setPalette('h', Number(h.value)));
  c.addEventListener('input', () => setPalette('c', Number(c.value)));
  l.addEventListener('input', () => setPalette('l', Number(l.value)));

  $('randomize').addEventListener('click', () => {
    const hue = Math.floor(Math.random() * 360);
    const chroma = 10 + Math.floor(Math.random() * 55);
    targets().forEach((k) => E.setBase(state.modes[k], { h: hue, c: chroma }));
    syncPalette();
    recolor();
    window.TDPSite.set({ h: hue, c: chroma });
    queueSave();
  });

  // ---- Modes ----

  $('mode-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mode]');
    if (b) setMode(b.dataset.mode);
  });

  function setMode(key) {
    if (key === state.mode) return;
    state.mode = key;
    // The Background buttons show the new mode's own choice
    bgTab = null;
    syncAll();
    render();
  }

  $('linked').addEventListener('change', (e) => {
    state.linked = e.target.checked;
    // Linking copies this mode's palette, background and Surfaces to the other
    if (state.linked) {
      const src = cur();
      MODES.forEach((k) => {
        if (k === state.mode) return;
        const m = state.modes[k];
        const base = { h: src.h, c: src.c, l: src.l };
        if (Object.keys(base).some((key) => base[key] !== m[key])) E.setBase(m, base);
        copyBackground(src, m);
        Object.assign(m, Surfaces.read(src));
        state.refs[k] = clone(ref());
      });
    }
    queueSave();
  });

  // ---- Background ----

  // A mode can have both: the animation is drawn over the gradient
  const LAYERS = {
    gradient: ['gradientEnabled', 'gradientType', 'gradientAngle', 'gradientStops', 'gradientIntensity',
      'gradientAnimation', 'gradientAnimationSpeed', 'gradientAnimationStyle', 'gradientAnimationRange', 'gradientAnimationReverse', 'gradientRadialPosX', 'gradientRadialPosY',
      'gradientRadialShape', 'gradientRadialSize', 'gradientMeshPoints', 'gradientMeshBgColor'],
    fx: ['canvasEnabled', 'canvasScript'],
  };
  const BG_FIELDS = LAYERS.gradient.concat(LAYERS.fx);

  function copyBackground(from, to, fields = BG_FIELDS) {
    fields.forEach((f) => { to[f] = clone(from[f]); });
  }

  function isOn(m, kind) {
    return kind === 'fx' ? !!(m.canvasEnabled && m.canvasScript) : !!m.gradientEnabled;
  }
  // The one whose choices are shown first
  function bgKind(m) {
    return ['fx', 'gradient'].find((kind) => isOn(m, kind)) || 'none';
  }

  // The gradient or the animation the theme came with, which its tile or its row brings back
  const OWN_FIELDS = BG_FIELDS.concat(Object.keys(IN_APP_ONLY));
  function ownBackground(kind) {
    const came = state.came[state.mode];
    return came && isOn(came.background, kind) ? came.background : null;
  }
  // Whether it is the one in use
  function isOwn(kind) {
    return !!ownBackground(kind) && isOn(cur(), kind) && (kind === 'gradient' ? hasOwnGradient(state.mode) : !ref().fx);
  }
  function applyOwn(kind) {
    targets().forEach((k) => {
      if (!state.came[k]) return;
      copyBackground(state.came[k].background, state.modes[k], LAYERS[kind].concat(kind === 'fx' ? Object.keys(IN_APP_ONLY) : []));
      if (kind === 'fx') forgetFx(k);
    });
    if (kind === 'gradient') { gradientChanged(); return; }
    syncBackground();
    render();
    queueSave();
  }
  // Which preset it was, and the settings somebody changed
  function forgetFx(k) {
    const r = ref(k);
    delete r.fx;
    delete r.base;
    delete r.cfg;
  }

  // ---- Gradient ----

  // Whose gradient a mode has shows in its colors and its shape, so one that is changed
  // and changed back is the preset again. Strength and Animate leave it the one it was
  function cameWith(k) {
    return !!state.came[k] && G.print(state.came[k].background) === G.print(state.modes[k]);
  }
  function hasOwnGradient(k) {
    return cameWith(k) && isOn(state.came[k].background, 'gradient');
  }
  function presetGradient(k) {
    return hasOwnGradient(k) ? '' : G.presetOf(state.modes[k], catalog && catalog.gradients);
  }
  // One that somebody made or changed. It is kept while it is off, too
  function isMade(k) {
    if (hasOwnGradient(k) || presetGradient(k)) return false;
    return isOn(state.modes[k], 'gradient') || (!cameWith(k) && G.print(state.modes[k]) !== G.print({}));
  }

  function gradientChanged() {
    syncGradient();
    paintGradient();
    queueSave();
  }

  function applyGradient(g, modes = targets()) {
    modes.forEach((k) => Object.assign(state.modes[k], G.fromPreset(g)));
  }

  // From the builder, here or in the preview. Strength and the two switches change what each mode
  // has. For anything else the other modes get the whole gradient, as they do with a preset
  const EACH_ITS_OWN = ['gradientEnabled', 'gradientIntensity', 'gradientAnimation'];
  function changeGradient(settings) {
    const from = cur(), each = Object.keys(settings).every((f) => EACH_ITS_OWN.includes(f));
    Object.assign(from, clone(settings));
    targets().filter((k) => k !== state.mode).forEach((k) => {
      const m = state.modes[k];
      if (each && (!settings.gradientEnabled || E.gradientLayers(m))) Object.assign(m, settings);
      else copyBackground(from, m, LAYERS.gradient);
    });
    gradientChanged();
  }

  // An animation somebody picked. The one a gallery theme came with stays where
  // its author put it.
  function putFx(k, item, script) {
    Object.assign(state.modes[k], { canvasEnabled: true, canvasScript: script }, IN_APP_ONLY);
    forgetFx(k);
    ref(k).fx = item.file;
  }

  async function applyFx(item) {
    const note = $('bg-note');
    note.textContent = 'Loading ' + UI.displayName(item) + '…';
    note.classList.remove('hidden');
    let script;
    try {
      script = await UI.fetchCached(item.importUrl, false);
    } catch (e) {
      note.textContent = 'That script didn\'t load. Check your connection and try again.';
      UI.say(note.textContent);
      stage.loadFailed();
      partial = true;
      return;
    }
    targets().forEach((k) => putFx(k, item, script));
    syncBackground();
    UI.say(`${UI.displayName(item)} is on`);
    render();
    queueSave();
  }

  // One of the two, or both. A gradient is only switched off: its colors stay in the builder
  function clearBackground(kind) {
    targets().forEach((k) => {
      if (kind !== 'fx') state.modes[k].gradientEnabled = false;
      if (kind !== 'gradient') { Object.assign(state.modes[k], { canvasEnabled: false, canvasScript: '' }); forgetFx(k); }
    });
  }

  // One picked in the preview: the buttons here follow
  function pickBackground(what) {
    bgTab = what.fx ? 'fx' : 'gradient';
    if (what.fx) { applyFx(what.fx); return; }
    applyGradient(what.gradient);
    gradientChanged();
    syncBackground();
  }

  // None in one of the two lists, which stays open
  function turnOff(kind) {
    bgTab = kind;
    clearBackground(kind);
    if (kind === 'gradient') { gradientChanged(); return; }
    syncBackground();
    render();
    queueSave();
  }

  let bgTab = null;
  $('bg-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-bg]');
    if (!b) return;
    bgTab = b.dataset.bg;
    if (bgTab === 'none') {
      clearBackground();
      render();
      queueSave();
    }
    syncBackground();
  });

  $('grad-pick').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.own) { applyOwn('gradient'); return; }
    if (b.dataset.off) { turnOff('gradient'); return; }
    const g = (catalog.gradients || []).find((x) => x.file === b.dataset.file);
    if (!g) return;
    applyGradient(g);
    gradientChanged();
  });

  const builder = G.build($('gradient-builder'), { change: changeGradient });

  $('fx-pick').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.own) { applyOwn('fx'); return; }
    if (b.dataset.off) { turnOff('fx'); return; }
    const item = (catalog.canvasFx || []).find((x) => x.file === b.dataset.file);
    if (item) applyFx(item);
  });

  let fxTimer = null;
  $('fx-search').addEventListener('input', () => {
    clearTimeout(fxTimer);
    fxTimer = setTimeout(renderFxList, 100);
  });

  let tiles = '';  // as they are drawn, since the animated ones start over when they are drawn again
  function renderGradientPicker() {
    const own = ownBackground('gradient');
    const tile = (g, name, title, data) =>
      `<button type="button" ${data} title="${UI.esc(title)}">
        <span class="grad" style="${UI.esc(UI.gradientStyle(g))}"></span><span class="grad-name">${UI.esc(name)}</span>
      </button>`;
    const html = '<button type="button" data-off="1"><span class="grad"></span><span class="grad-name">None</span></button>' +
      (own ? tile(own, 'Theme\'s own', 'The gradient this theme comes with', 'data-own="1"') : '') +
      G.inOrder(catalog.gradients || [], state.mode).map((g) => tile(g, g.name, g.name, `data-file="${UI.esc(g.file)}"`)).join('');
    if (html !== tiles) $('grad-pick').innerHTML = tiles = html;
    const on = isOn(cur(), 'gradient'), picked = on && presetGradient(state.mode);
    $('grad-pick').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.off ? !on : b.dataset.own ? isOwn('gradient') : b.dataset.file === picked));
  }

  function renderFxList() {
    const q = $('fx-search').value.trim().toLowerCase();
    const picked = ref().fx;
    const list = (catalog.canvasFx || [])
      .filter((x) => !q || (x.name + ' ' + x.file + ' ' + (x.description || '')).toLowerCase().includes(q))
      .sort((a, b) => UI.displayName(a).localeCompare(UI.displayName(b)));
    // The animation the theme comes with, by the title in its script
    const own = ownBackground('fx');
    const title = own && ((own.canvasScript.match(/^[\s/*]*Title:\s*(.+?)\s*$/m) || [])[1] || 'Its animation');
    const ownRow = own && (!q || (title + ' theme\'s own').toLowerCase().includes(q)) ?
      `<button type="button" data-own="1" aria-pressed="${isOwn('fx')}">
        <span class="fx-dot" style="--h1:${UI.hashNum(title, 1) % 360}"></span>
        <span class="fx-row-name">${UI.esc(title)}</span>
        <span class="fx-row-tag">Theme's own</span>
      </button>` : '';
    const offRow = q ? '' : `<button type="button" data-off="1" aria-pressed="${!isOn(cur(), 'fx')}"><span class="fx-dot"></span><span class="fx-row-name">None</span></button>`;
    // They are drawn anew, and the one with the focus has to keep it
    const box = $('fx-pick'), held = box.contains(document.activeElement) ? document.activeElement.dataset : null;
    box.innerHTML = offRow + ownRow + (list.length ? list.map((x) => {
      const blocked = UI.fxBlocked(x);
      const tags = UI.fxTags(x).filter((t) => t !== 'Interactive');
      return `<button type="button" data-file="${UI.esc(x.file)}" aria-pressed="${x.file === picked}" ${blocked ? 'disabled' : ''}>
        <span class="fx-dot" style="--h1:${UI.hashNum(x.name || x.file, 1) % 360}"></span>
        <span class="fx-row-name">${UI.esc(UI.displayName(x))}</span>
        <span class="fx-row-tag">${UI.esc(blocked || tags.join(' · '))}</span>
      </button>`;
    }).join('') : ownRow ? '' : '<p class="studio-hint" style="padding:12px">No animation matches that search.</p>');
    const again = held && [...box.children].find((b) => b.dataset && (held.file ? b.dataset.file === held.file : held.own ? b.dataset.own : b.dataset.off));
    if (again) again.focus({ preventScroll: true });
  }

  function syncBackground() {
    if (catalog) renderFxList();
    renderSettings();
    syncGradient();
  }

  // All of it that a gradient changes, while it is being changed
  function syncGradient() {
    const m = cur();
    const kind = bgTab || bgKind(m);
    $('bg-seg').querySelectorAll('button').forEach((b) => {
      const on = b.dataset.bg !== 'none' && isOn(m, b.dataset.bg);
      b.setAttribute('aria-pressed', b.dataset.bg === kind ? 'true' : 'false');
      b.classList.toggle('is-on', on);
      b.title = on ? 'On' : '';
    });
    $('bg-gradient').classList.toggle('hidden', kind !== 'gradient');
    $('bg-fx').classList.toggle('hidden', kind !== 'fx');
    builder.show(m, state.mode === 'light');
    if (catalog) renderGradientPicker();
    const note = $('bg-note');
    // A script that handles the context message, as the gallery's preview tells
    const reacts = isOn(m, 'fx') && /(case|===)\s*['"]context['"]/.test(m.canvasScript);
    note.textContent = [
      isOn(m, 'fx') && isOn(m, 'gradient') ? 'The animation is drawn over the gradient. One that paints the whole page hides it.' : '',
      reacts ? 'This animation reacts to the chat. Click a follow-up under the last reply in the preview to see it.' : '',
    ].filter(Boolean).join(' ');
    note.classList.toggle('hidden', !note.textContent);
    syncPaletteNote();
  }

  // ---- Animation settings ----
  // A script's CONFIG object, or the constants at its top, read as sliders,
  // switches and colors. A change rewrites that one value in the script, so
  // the downloaded theme carries the tuned script. The mode's ref keeps the
  // script as it was picked (base) and the changes made to it (cfg).

  const NUM = '-?(?:\\d+\\.?\\d*|\\.\\d+)(?:e-?\\d+)?';
  const LIT = `(${NUM}|true|false|'#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})'|"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})")`;
  const OBJ_ENTRY = new RegExp(`^(\\s*([A-Za-z_$][\\w$]*)\\s*:\\s*)${LIT}(\\s*(?:,|$).*)$`);
  const INLINE_ENTRY = new RegExp(`([A-Za-z_$][\\w$]*)\\s*:\\s*${LIT}(?=\\s*[,}])`, 'g');
  const CONST_ENTRY = new RegExp(`^((?:const|let|var)\\s+([A-Z][A-Z0-9_]*)\\s*=\\s*)${LIT}(\\s*;.*)$`);
  const SECTION = /^\s*\/\/\s*[-─═=]{2,}\s*(.*?)\s*[-─═=]*\s*$/;
  const MAX_SETTINGS = 80;

  function labelOf(key) {
    const words = key.includes('_') ? key.toLowerCase().split('_') : key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(' ');
    const text = words.filter(Boolean).join(' ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // A range stated in the comment wins; otherwise one sized to the default
  function numberRange(v, comment) {
    const int = Number.isInteger(v);
    const r = comment.match(/(-?\d*\.?\d+)\s*(?:-|–|—|to|\.\.)\s*(-?\d*\.?\d+)/);
    let min, max;
    if (r && Number(r[1]) < Number(r[2])) { min = Number(r[1]); max = Number(r[2]); }
    else if (v < 0) { min = v * 3; max = -v * 3; }
    else if (v === 0) { min = 0; max = 1; }
    else if (!int && v <= 1) { min = 0; max = 1; }
    else { min = 0; max = int ? Math.max(4, Math.ceil(v * 3)) : Number((v * 3).toPrecision(2)); }
    min = Math.min(min, v);
    max = Math.max(max, v);
    const whole = int && Number.isInteger(min) && Number.isInteger(max);
    const step = whole ? 1 : Math.pow(10, Math.floor(Math.log10((max - min) / 100)));
    return { min, max, step };
  }

  // at: where the value starts in its line, so a change replaces only it
  function settingOf(line, at, key, raw, rest, section) {
    const comment = ((rest.match(/\/\/\s*(.*)$/) || [])[1] || '').trim();
    const e = { line, at, len: raw.length, key, section, hint: comment, label: labelOf(key) };
    if (raw === 'true' || raw === 'false') {
      e.kind = 'bool';
      e.value = raw === 'true';
    } else if (/^['"]#/.test(raw)) {
      e.kind = 'color';
      e.quote = raw[0];
      const hex = raw.slice(2, -1);
      e.value = '#' + (hex.length === 3 ? hex.split('').map((ch) => ch + ch).join('') : hex).toLowerCase();
    } else {
      e.kind = 'number';
      e.value = Number(raw);
      Object.assign(e, numberRange(e.value, comment));
    }
    return e;
  }

  function parseSettings(src) {
    const lines = String(src || '').split('\n');
    const out = [];
    let section = '';
    const start = lines.findIndex((x) => /^\s*(?:const|let|var)\s+(?:CONFIG|CFG)\s*=\s*\{/.test(x));
    if (start >= 0 && /\}\s*;?\s*(?:\/\/.*)?$/.test(lines[start])) {
      // The whole object on one line
      let m;
      INLINE_ENTRY.lastIndex = 0;
      while ((m = INLINE_ENTRY.exec(lines[start])) && out.length < MAX_SETTINGS) {
        out.push(settingOf(start, m.index + m[0].length - m[2].length, m[1], m[2], '', ''));
      }
    } else if (start >= 0) {
      let depth = 0;
      for (let i = start; i < lines.length && out.length < MAX_SETTINGS; i++) {
        if (i > start && depth === 1) {
          const sec = lines[i].match(SECTION);
          if (sec && sec[1]) section = sec[1];
          const m = lines[i].match(OBJ_ENTRY);
          if (m) out.push(settingOf(i, m[1].length, m[2], m[3], m[4], section));
        }
        // Brackets outside comments and strings set what belongs to CONFIG itself
        const code = lines[i].replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '').replace(/\/\/.*$/, '');
        depth += (code.match(/[{[]/g) || []).length - (code.match(/[}\]]/g) || []).length;
        if (i > start && depth <= 0) break;
      }
    } else {
      // The other common layout: constants above the first function
      for (let i = 0; i < lines.length && out.length < MAX_SETTINGS; i++) {
        if (/^\s*(?:function|class|async\s+function|self\.onmessage|onmessage)\b/.test(lines[i])) break;
        const sec = lines[i].match(SECTION);
        if (sec && sec[1]) section = sec[1];
        const m = lines[i].match(CONST_ENTRY);
        if (m) out.push(settingOf(i, m[1].length, m[2], m[3], m[4], section));
      }
    }
    return out;
  }

  // Only parsed settings, with values of the right kind, are ever written
  function applySettings(src, cfg) {
    if (!cfg || !Object.keys(cfg).length) return src;
    const lines = src.split('\n');
    // Right to left, so an edit never moves a value still to be edited
    parseSettings(src).sort((x, y) => x.line - y.line || y.at - x.at).forEach((e) => {
      if (!Object.prototype.hasOwnProperty.call(cfg, e.key)) return;
      const v = cfg[e.key];
      // A value left at its default keeps the line exactly as written
      if (v === e.value) return;
      let lit = null;
      if (e.kind === 'bool' && typeof v === 'boolean') lit = v ? 'true' : 'false';
      else if (e.kind === 'color' && /^#[0-9a-f]{6}$/i.test(v)) lit = e.quote + v.toLowerCase() + e.quote;
      else if (e.kind === 'number' && typeof v === 'number' && isFinite(v)) lit = String(Number(v.toFixed(6)));
      if (lit !== null) lines[e.line] = lines[e.line].slice(0, e.at) + lit + lines[e.line].slice(e.at + e.len);
    });
    return lines.join('\n');
  }

  function tuneBase(k) {
    const r = state.refs[k] || {};
    return r.base || state.modes[k].canvasScript;
  }

  // Linked modes that run the same script are tuned together
  function tuneTargets() {
    const base = tuneBase(state.mode);
    return targets().filter((k) => state.modes[k].canvasEnabled && tuneBase(k) === base);
  }

  function tune(key, value, fallback) {
    tuneTargets().forEach((k) => {
      const r = ref(k);
      if (!r.base) r.base = state.modes[k].canvasScript;
      const cfg = Object.assign({}, r.cfg);
      if (value === fallback) delete cfg[key]; else cfg[key] = value;
      r.cfg = cfg;
      state.modes[k].canvasScript = applySettings(r.base, cfg);
    });
    render();
    queueSave();
  }

  function applyTune(k, cfg) {
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return;
    const clean = {};
    Object.keys(cfg).slice(0, MAX_SETTINGS).forEach((key) => {
      const v = cfg[key];
      if (/^[A-Za-z_$][\w$]{0,63}$/.test(key) && (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string')) clean[key] = v;
    });
    if (!Object.keys(clean).length) return;
    const m = state.modes[k];
    const r = ref(k);
    r.base = r.base || m.canvasScript;
    r.cfg = clean;
    m.canvasScript = applySettings(r.base, clean);
  }

  function fmtNum(v, step) {
    const d = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step)));
    return Number(v).toFixed(d);
  }

  function renderSettings() {
    const box = $('fx-settings');
    const m = cur();
    const list = m.canvasEnabled && m.canvasScript ? parseSettings(tuneBase(state.mode)) : [];
    box.classList.toggle('hidden', !list.length);
    if (!list.length) { $('fx-settings-body').innerHTML = ''; return; }
    const cfg = ref().cfg || {};
    $('fx-settings-count').textContent = Object.keys(cfg).length ? `${Object.keys(cfg).length} changed` : `${list.length}`;
    $('fx-settings-reset').disabled = !Object.keys(cfg).length;
    let section = null;
    $('fx-settings-body').innerHTML = list.map((e) => {
      const head = e.section && e.section !== section ? `<p class="fx-set-section">${UI.esc(e.section)}</p>` : '';
      section = e.section;
      const v = Object.prototype.hasOwnProperty.call(cfg, e.key) ? cfg[e.key] : e.value;
      const hint = e.hint ? `<span class="fx-set-hint">${UI.esc(e.hint)}</span>` : '';
      const key = UI.esc(e.key);
      if (e.kind === 'bool') {
        return head + `<label class="switch fx-set"><input type="checkbox" data-key="${key}" ${v ? 'checked' : ''}><span class="switch-ui" aria-hidden="true"></span><span class="fx-set-text">${UI.esc(e.label)}${hint}</span></label>`;
      }
      if (e.kind === 'color') {
        return head + `<label class="fx-set fx-set-color"><input type="color" data-key="${key}" value="${UI.esc(v)}"><span class="fx-set-text">${UI.esc(e.label)}${hint}</span></label>`;
      }
      return head + `<label class="field fx-set"><span class="field-label">${UI.esc(e.label)} <output>${fmtNum(v, e.step)}</output></span>${hint}` +
        `<input class="range" type="range" data-key="${key}" aria-label="${UI.esc(e.label)}" min="${e.min}" max="${e.max}" step="${e.step}" value="${v}"></label>`;
    }).join('');
  }

  function settingFor(key) {
    return parseSettings(tuneBase(state.mode)).find((e) => e.key === key);
  }

  $('fx-settings-body').addEventListener('input', (e) => {
    const t = e.target;
    if (t.type !== 'range') return;
    const s = settingFor(t.dataset.key);
    const out = t.closest('.fx-set').querySelector('output');
    if (s && out) out.textContent = fmtNum(t.value, s.step);
  });

  $('fx-settings-body').addEventListener('change', (e) => {
    const t = e.target;
    const s = t.dataset.key && settingFor(t.dataset.key);
    if (!s) return;
    const value = s.kind === 'bool' ? t.checked : s.kind === 'color' ? t.value.toLowerCase() : Number(t.value);
    tune(s.key, value, s.value);
    $('fx-settings-count').textContent = Object.keys(ref().cfg || {}).length ? `${Object.keys(ref().cfg).length} changed` : `${parseSettings(tuneBase(state.mode)).length}`;
    $('fx-settings-reset').disabled = !Object.keys(ref().cfg || {}).length;
  });

  $('fx-settings-reset').addEventListener('click', () => {
    tuneTargets().forEach((k) => {
      const r = ref(k);
      if (r.base) state.modes[k].canvasScript = r.base;
      delete r.base;
      delete r.cfg;
    });
    renderSettings();
    render();
    queueSave();
  });

  // ---- Surfaces ----
  // How see-through the layers of Open WebUI are. The Themes tab in the mock has the same controls

  $('look-pick').innerHTML = Surfaces.LOOKS.map((look) =>
    `<button type="button" data-look="${look.key}" aria-pressed="false" title="${UI.esc(look.desc)}">${UI.lookStage(look, 0.25)}<span>${look.name}</span></button>`).join('');
  $('surface-rows').innerHTML = Surfaces.LAYERS.map((layer) => `<div class="fx-set">
      <p class="fx-set-section">${layer.label}</p><span class="fx-set-hint">${layer.hint}</span>
      <div class="surface-pair">${Surfaces.SLIDERS.filter((s) => s.layer === layer.key).map((s) =>
        `<label class="field fx-set"><span class="field-label">${s.word} <output></output></span>
          <input class="range" type="range" data-field="${s.field}" min="0" max="${s.max}" step="1" aria-label="${s.name}"></label>`).join('')}</div>
    </div>`).join('');

  function setSurfaces(change) {
    targets().forEach((k) => Object.assign(state.modes[k], change));
    syncSurfaces();
    stage.pushCss('theme-surfaces', Surfaces.css(cur(), state.mode));
    queueSave();
  }

  function syncSurfaces() {
    const now = Surfaces.now(cur()), on = now.surfacesEnabled, look = Surfaces.LOOKS.find((l) => l.key === now.look);
    paintLooks(E.themeVars(cur(), state.mode));
    $('look-pick').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.look === now.look));
    $('surfaces-on').checked = on;
    $('surfaces-note').textContent = look ? look.desc + '.' : 'Your own mix. Pick a look to start over from it.';
    $('surface-settings').classList.toggle('hidden', !on);
    $('surfaces-reset').disabled = now.isReset;
    $('surface-rows').querySelectorAll('input').forEach((input) => {
      const slider = Surfaces.SLIDERS.find((s) => s.field === input.dataset.field);
      input.value = now[slider.field];
      input.previousElementSibling.lastElementChild.textContent = now[slider.field] + slider.unit;
    });
  }

  // Each layer in the color that Open WebUI gives it
  function paintLooks(vars) {
    const steps = state.mode === 'light' ? { side: 50, menu: 0, input: 0 } : { side: 950, menu: 850, input: 850 };
    for (const [pane, step] of Object.entries(steps)) $('look-pick').style.setProperty('--look-' + pane, vars['--app-base-' + step]);
  }

  $('surfaces-on').addEventListener('change', (e) => setSurfaces({ surfacesEnabled: e.target.checked }));
  $('look-pick').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) setSurfaces(Surfaces.picked(b.dataset.look));
  });
  $('surface-rows').addEventListener('input', (e) => setSurfaces({ [e.target.dataset.field]: Number(e.target.value) }));
  $('surfaces-reset').addEventListener('click', () => setSurfaces(Object.fromEntries(Surfaces.SLIDERS.map((s) => [s.field, s.start]))));

  // ---- Details ----

  $('name').addEventListener('input', (e) => { state.name = e.target.value; syncTitle(); queueSave(); });
  $('author').addEventListener('input', (e) => { state.author = e.target.value; queueSave(); });

  function syncTitle() {
    $('studio-title').textContent = state.name.trim() || 'Untitled theme';
  }

  // ---- Presets ----

  $('preset').addEventListener('change', (e) => loadPreset(e.target.value));

  // A theme file in this repository that isn't in the catalog yet, such as
  // a submission on its pull request's commit
  const REPO_RAW = UI.RAW.replace(/main\/$/, '');
  function isRepoTheme(url) {
    return typeof url === 'string' && url.startsWith(REPO_RAW) && !url.includes('..') &&
      /^[\w-]+\/[\w./-]+\.json$/.test(url.slice(REPO_RAW.length));
  }

  async function loadPreset(file, overrides) {
    const note = $('preset-note');
    if (!file) {
      const keep = cur();
      startFrom(freshState(keep.h, keep.c));
      note.classList.add('hidden');
      bgTab = null;
      syncAll();
      render();
      queueSave();
      return;
    }
    const submitted = isRepoTheme(file);
    const item = submitted ? { name: 'the theme', importUrl: file } : (catalog.themes || []).find((t) => t.file === file);
    if (!item) return;
    note.textContent = 'Loading ' + item.name + '…';
    note.classList.remove('hidden');
    let theme;
    try {
      theme = await UI.fetchCached(item.importUrl, true);
    } catch (e) {
      note.textContent = 'That theme didn\'t load. Check your connection and try again.';
      UI.say(note.textContent);
      stage.loadFailed();
      partial = true;
      return;
    }
    const modes = {};
    MODES.forEach((k) => { modes[k] = readMode(theme, k); });
    const same = modes.light.h === modes.dark.h && modes.light.c === modes.dark.c;
    state = {
      name: theme.name ? theme.name + (submitted ? '' : ' (remix)') : '',
      author: state.author,
      preset: file,
      linked: same,
      mode: state.mode,
      modes,
      refs: {},
      came: {},
    };
    MODES.forEach((k) => {
      const background = {};
      OWN_FIELDS.forEach((f) => { background[f] = clone(modes[k][f]); });
      state.came[k] = { background, shades: Object.keys(modes[k].overrides || {}).length, surfaces: Surfaces.code(modes[k]), look: E.lookCode(modes[k]) };
    });
    startFrom(state);
    if (overrides) applyShared(overrides);
    // Old submission links still work once the theme is merged
    const merged = submitted && (catalog.themes || []).some((t) => t.file === file.split('/').pop());
    // The picker lists it, so the theme still shows as the starting point
    if (submitted && ![...$('preset').options].some((o) => o.value === file)) {
      $('preset').add(new Option((theme.name || 'Untitled theme') + (merged ? ' (as submitted)' : ' (not in the gallery yet)'), file));
    }
    const css = MODES.some((k) => modes[k].customCssEnabled && modes[k].customCSS);
    const manual = MODES.some((k) => modes[k].manualOverridesEnabled && modes[k].manualOverrides);
    const lead = !submitted ? `Started from ${theme.name}.`
      : merged ? `Previewing ${theme.name || 'this theme'} as it was submitted.`
        : `Previewing ${theme.name || 'this theme'}, which isn't in the gallery yet.`;
    const kept = [css && 'custom CSS', manual && 'color overrides'].filter(Boolean).join(' and ');
    note.textContent = kept ? `${lead} Its ${kept} stay${kept === 'custom CSS' ? 's' : ''} as ${kept === 'custom CSS' ? 'it is' : 'they are'}. Colors set there don't follow the sliders, and can be changed in the designer.` : lead;
    UI.say(note.textContent);
    bgTab = null;
    syncAll();
    render();
    queueSave();
  }

  // A mode as the designer reads it from a file (schemas/theme-format.md):
  // override text from before the switch existed is on, shades without a word
  // on locks are all locked, and an accent that isn't a color is generated
  function readMode(theme, k) {
    const from = theme[k] || {};
    const m = Object.assign(clone(DEFAULT_MODE), clone(from));
    if (from.locks === undefined) Object.keys(m.overrides || {}).forEach((step) => { m.locks[step] = true; });
    if (from.manualOverridesEnabled === undefined && typeof from.manualOverrides === 'string' && from.manualOverrides.trim()) {
      m.manualOverridesEnabled = true;
    }
    // An accent is '#rrggbb', stored lowercase, or '' for the generated one
    ['accent', 'accent2', 'accent3'].forEach((f) => {
      m[f] = typeof m[f] === 'string' && /^#[0-9a-fA-F]{6}$/.test(m[f]) ? m[f].toLowerCase() : '';
    });
    return m;
  }

  $('reset-all').addEventListener('click', () => {
    $('preset').value = '';
    stage.ownBrand();
    window.TDPSite.reset();
    const p = window.TDPSite.get();
    startFrom(freshState(p.h, p.c));
    bgTab = null;
    $('preset-note').classList.add('hidden');
    syncAll();
    render();
    queueSave();
  });

  // ---- Export ----

  function buildTheme() {
    // Empty link fields are left out: a reader takes a missing one as
    // empty, and the designer fills them in on import
    const theme = {
      name: state.name.trim() || 'Untitled theme',
      description: 'Made in the Theme Designer Pro Studio.',
      version: '1.0.0',
    };
    if (state.author.trim()) theme.author = state.author.trim();
    MODES.forEach((k) => { theme[k] = Object.assign(clone(DEFAULT_MODE), state.modes[k]); });
    return theme;
  }

  function fileName() {
    const base = (state.name.trim() || 'untitled-theme').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return (base || 'theme') + '.json';
  }

  $('download').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(buildTheme(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    UI.showToast('Downloaded ' + fileName() + '. Drop it on the designer to import it.');
  });

  $('copy-json').addEventListener('click', (e) => {
    UI.copyText(JSON.stringify(buildTheme(), null, 2), e.currentTarget, 'Theme JSON copied. Click an empty spot in the designer and paste.');
  });

  $('install').addEventListener('click', () => UI.installTheme(buildTheme()));

  function renderInstallNote() {
    const note = $('install-note');
    const t = UI.installTarget();
    note.innerHTML = t
      ? `Opens ${t.scope === 'instance' ? 'the instance designer' : 'your personal designer'} on <b>${UI.esc(UI.hostOf(t))}</b>. <button type="button" class="linklike" data-install-setup>Change</button>`
      : 'The first install asks for your Open WebUI address. <button type="button" class="linklike" data-install-setup>Enter it now</button>';
    note.querySelector('[data-install-setup]').addEventListener('click', () => UI.openInstallSetup());
  }
  document.addEventListener('tdp-install-target', renderInstallNote);
  renderInstallNote();

  // GitHub fills an issue form's fields from matching query parameters, and
  // answers 414 past its address limit. The JSON goes in compact; a theme
  // with a Canvas FX script is usually still too long, so then its JSON is
  // copied and a note on the page says to paste it.
  const SUBMIT_FORM = 'https://github.com/silentoplayz/theme-designer-pro-presets/issues/new';
  const MAX_FORM_URL = 7500;
  function openTab(url) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  $('submit').addEventListener('click', (e) => {
    const theme = buildTheme();
    const params = new URLSearchParams({ template: 'theme-submission.yml', title: 'Theme submission: ' + theme.name, name: theme.name });
    if (theme.author) params.set('author', theme.author);
    const base = SUBMIT_FORM + '?' + params.toString();
    const full = base + '&json=' + encodeURIComponent(JSON.stringify(theme));
    const note = $('submit-note');
    if (full.length <= MAX_FORM_URL) {
      note.classList.add('hidden');
      openTab(full);
      UI.showToast('Opened the submission form with your theme filled in.');
      return;
    }
    const json = JSON.stringify(theme, null, 2);
    UI.copyText(json, e.currentTarget, 'Theme JSON copied. Paste it into the form\'s Theme JSON field.');
    note.innerHTML = 'This theme is too long for a link' + (MODES.some((k) => state.modes[k].canvasEnabled) ? ', because of its Canvas FX script' : '') +
      '. Its JSON is on your clipboard: paste it into the form\'s <b>Theme JSON</b> field. <button type="button" class="linklike" id="submit-copy-again">Copy it again</button>';
    note.classList.remove('hidden');
    $('submit-copy-again').addEventListener('click', (ev) => UI.copyText(json, ev.currentTarget, 'Theme JSON copied again.'));
    openTab(base);
  });

  $('share').addEventListener('click', (e) => {
    UI.copyText(location.href.split('#')[0] + '#' + encodeState(), e.currentTarget, 'Link to this design copied');
  });

  // ---- Links and memory ----
  // A design travels as palette numbers and the names of the presets it
  // uses, never as script text, so links stay short and only load scripts
  // from this repository. A gradient that somebody made goes along with its
  // settings, once for all the modes that have it.

  function sharedState() {
    const out = { n: state.name, a: state.author, p: state.preset, k: state.linked ? 1 : 0, m: {} }, made = [];
    MODES.forEach((k) => {
      const m = state.modes[k];
      const r = state.refs[k] || {};
      const e = { h: m.h, c: m.c, l: m.l };
      const on = { gradient: isOn(m, 'gradient'), fx: isOn(m, 'fx') }, came = state.came[k];
      const own = (kind) => !!state.preset && on[kind] && (kind === 'gradient' ? hasOwnGradient(k) : !r.fx);
      // keep: all of the preset's background, as links always said it. kg and kf: its gradient, its animation
      if ((own('gradient') || own('fx')) && ['gradient', 'fx'].every((kind) => own(kind) || (!on[kind] && !(came && isOn(came.background, kind))))) e.keep = 1;
      else {
        if (own('gradient')) e.kg = 1;
        if (own('fx')) e.kf = 1;
      }
      if (isMade(k)) {
        const text = JSON.stringify(G.short(m));
        if (!made.includes(text)) made.push(text);
        e.gm = made.indexOf(text);
      } else if (on.gradient) {
        if (!own('gradient')) e.g = presetGradient(k);
        Object.assign(e, { gi: m.gradientIntensity, ga: m.gradientAnimation ? 1 : 0 });
      }
      if (on.fx && r.fx) e.f = r.fx;
      // The sliders replaced the preset's own shades
      if (state.came[k] && Object.keys(m.overrides || {}).length < state.came[k].shades) e.r = 1;
      if (on.fx && r.cfg && Object.keys(r.cfg).length) e.t = r.cfg;
      if (Surfaces.code(m) !== (came ? came.surfaces : 'solid')) e.s = Surfaces.code(m);
      if (E.lookCode(m) !== (came ? came.look : 'on...')) e.a = E.lookCode(m);
      out.m[k] = e;
    });
    if (made.length) out.gm = made.map((text) => JSON.parse(text));
    return out;
  }

  function encodeState() {
    const json = JSON.stringify(sharedState());
    return 's=' + btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeState(str) {
    try {
      const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(decodeURIComponent(escape(atob(b64))));
    } catch (e) {
      return null;
    }
  }

  // Palette numbers and gradients; scripts load afterwards. Anybody can write a
  // link, so everything in one is checked: G.long() makes a gradient of anything
  function applyShared(s) {
    state.name = typeof s.n === 'string' ? s.n.slice(0, 80) : state.name;
    state.author = typeof s.a === 'string' ? s.a.slice(0, 80) : state.author;
    state.linked = s.k == null ? state.linked : !!s.k;
    const pending = [];
    MODES.forEach((k) => {
      const e = s.m && s.m[k];
      if (!e) return;
      const m = state.modes[k];
      m.h = clamp(e.h, 0, 360, m.h);
      m.c = clamp(e.c, 0, 150, m.c);
      m.l = clamp(e.l, 0, 100, m.l);
      if (e.r) E.setBase(m, {});
      Object.assign(m, Surfaces.decode(e.s), E.readLook(e.a));
      state.refs[k] = {};
      if (!e.keep && !e.kg) m.gradientEnabled = false;
      if (!e.keep && !e.kf) Object.assign(m, { canvasEnabled: false, canvasScript: '' });
      const g = e.g && (catalog.gradients || []).find((x) => x.file === e.g);
      const made = Array.isArray(s.gm) && Number.isInteger(e.gm) && s.gm[e.gm];
      if (made) Object.assign(m, G.long(made));
      else if (g) applyGradient(g, [k]);
      if (!made && isOn(m, 'gradient') && e.gi != null) {
        m.gradientIntensity = clamp(e.gi, 0, 100, m.gradientIntensity);
        m.gradientAnimation = !!e.ga;
      }
      const item = e.f && (catalog.canvasFx || []).find((x) => x.file === e.f);
      if (item && !UI.fxBlocked(item)) pending.push([k, item, e.t]);
      else if (isOn(m, 'fx')) applyTune(k, e.t);
    });
    return pending;
  }

  async function loadScripts(pending) {
    for (const [k, item, t] of pending) {
      try {
        const script = await UI.fetchCached(item.importUrl, false);
        putFx(k, item, script);
        applyTune(k, t);
      } catch (e) {
        partial = true; // that mode goes without its script
      }
    }
  }

  const STORE = 'tdp-studio', LEFT = 'tdp-made';
  let saveTimer = null;
  // A design is never saved over with a part of itself: not before it is back, and not
  // when something of it didn't load. Firefox also says so of whatever is still on its way
  // when the page is left. A change to what came is saved again
  let started = false;
  let partial = false;
  function queueSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 300);
  }
  function save() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!started) return;
    // What the designer made has more to it than a link can say
    try { localStorage.setItem(STORE, JSON.stringify(state.isMade ? { ...sharedState(), made: state.modes } : sharedState())); } catch (e) {}
  }
  // What still waits goes out when the page is left. A phone may only say that it is hidden
  const saveWaiting = () => { if (saveTimer) save(); };
  window.addEventListener('pagehide', saveWaiting);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveWaiting(); });

  // ---- Sync everything to the state ----

  function syncAll() {
    $('mode-seg').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === state.mode ? 'true' : 'false'));
    $('linked').checked = state.linked;
    $('name').value = state.name;
    $('author').value = state.author;
    $('preset').value = state.preset;
    syncTitle();
    syncPalette();
    syncBackground();
    syncSurfaces();
  }

  // ---- Start ----

  async function boot() {
    try {
      catalog = await UI.loadCatalog();
    } catch (e) {
      catalog = { themes: [], gradients: [], canvasFx: [] };
      partial = true;
    }
    $('preset').insertAdjacentHTML('beforeend', (catalog.themes || [])
      .slice().sort((a, b) => a.name.localeCompare(b.name))
      .map((t) => `<option value="${UI.esc(t.file)}">${UI.esc(t.name)}</option>`).join(''));

    // A shared link wins, then a gallery hand-off, then the last session
    const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
    let own = null;
    let shared = hash.get('s') ? decodeState(hash.get('s')) : null;
    if (!shared && !hash.toString()) {
      try { shared = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}
      own = shared && shared.made;
    }
    // A theme that was changed on the home page, which leaves it there for this link
    if (hash.has('made')) {
      try { const left = JSON.parse(localStorage.getItem(LEFT)); own = left.modes; shared = { p: left.preset }; } catch (e) {}
    }

    if (hash.get('preset')) {
      await loadPreset(hash.get('preset'));
    } else if (hash.get('theme')) {
      await loadPreset(hash.get('theme'));
    } else if (shared && shared.p) {
      await loadPreset(shared.p, null);
      await loadScripts(applyShared(shared));
    } else if (shared) {
      await loadScripts(applyShared(shared));
    }
    // Only out of this browser's own storage: a link says nothing of CSS or of scripts that are in no list
    if (own && MODES.every((k) => own[k] && typeof own[k] === 'object')) {
      MODES.forEach((k) => { state.modes[k] = Object.assign(clone(DEFAULT_MODE), own[k]); });
      state.isMade = true;
    }

    // What the home page showed, in place of the theme's own
    if (['gradient', 'fx', 'bg'].some((key) => hash.get(key))) clearBackground();
    if (hash.get('gradient')) {
      const g = (catalog.gradients || []).find((x) => x.file === hash.get('gradient'));
      let made = null; // one of the visitor's own, as G.short() wrote it
      if (!g) try { made = G.long(JSON.parse(hash.get('gradient'))); } catch (e) {}
      // A new design starts in the mode the gradient is made for
      if (g && g.mode && !hash.get('preset') && !hash.get('mode')) state.mode = g.mode;
      if (g) applyGradient(g);
      else if (made) targets().forEach((k) => Object.assign(state.modes[k], clone(made)));
    }
    if (hash.get('fx')) {
      const item = (catalog.canvasFx || []).find((x) => x.file === hash.get('fx'));
      if (item && !UI.fxBlocked(item)) await applyFx(item);
    }
    if (hash.get('surfaces')) targets().forEach((k) => Object.assign(state.modes[k], Surfaces.decode(hash.get('surfaces'))));
    if (hash.get('look')) targets().forEach((k) => Object.assign(state.modes[k], E.readLook(hash.get('look'))));
    if (hash.get('h')) {
      targets().forEach((k) => {
        state.modes[k].h = clamp(hash.get('h'), 0, 360, state.modes[k].h);
        if (hash.get('c')) state.modes[k].c = clamp(hash.get('c'), 0, 150, state.modes[k].c);
        if (hash.get('l')) state.modes[k].l = clamp(hash.get('l'), 0, 100, state.modes[k].l);
      });
    }
    if (location.hash) history.replaceState(null, '', location.pathname);

    syncAll();
    render();
    queueSave();
  }

  syncAll();
  boot().finally(() => {
    started = true;
    if (partial) saveTimer = clearTimeout(saveTimer);
  });
})();
