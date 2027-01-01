/* Theme Designer Pro site: home page. */
(function () {
  'use strict';

  const E = window.TDPEngine;
  const UI = window.TDPUI;
  const Surfaces = window.TDPSurfaces;
  const World = window.TDPWorld;
  const G = window.TDPGradient;
  const $ = (id) => document.getElementById(id);

  // ---- Something else on every visit ----

  // What each section showed before the reload. Without storage a repeat is only less likely
  const LAST = 'tdp-home-last';
  let last = {};
  try { last = JSON.parse(sessionStorage.getItem(LAST)) || {}; } catch (e) {}
  const shown = {};

  // `count` of the list by chance, those that weren't there last time first. `fits(item, picks)`
  // can refuse one that doesn't go with the others
  function pick(section, list, count, idOf, fits = () => true) {
    const before = last[section] || [];
    const mixed = list.map((item) => [before.includes(idOf(item)) + Math.random() * 0.9, item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
    const picks = [];
    for (const item of mixed) if (picks.length < count && fits(item, picks)) picks.push(item);
    for (const item of mixed) if (picks.length < count && !picks.includes(item)) picks.push(item);
    shown[section] = picks.map(idOf);
    try { sessionStorage.setItem(LAST, JSON.stringify({ ...last, ...shown })); } catch (e) {}
    return picks;
  }

  // ---- Live demo ----

  // None, and a few from the gallery: others on each visit, see chooseBackgrounds()
  const BACKGROUNDS = [{ id: 'none', label: 'None' }];
  const gradientOf = (bg) => (state.mode === 'light' && bg.gradientInLight) || bg.gradient || '';

  const palette = window.TDPSite.get();
  const state = {
    h: palette.h,
    c: palette.c,
    l: 20,
    mode: 'dark',
    bg: BACKGROUNDS.find((b) => b.id === 'none'),
    // A gallery theme picked in the preview's own Themes tab: { file, modes },
    // and whether its palette has been changed since
    theme: null,
    tuned: false,
    // The same for its Surfaces: null as long as nobody has changed them
    surfaces: null,
    // And for its palette's switch and accents
    look: null,
  };
  const OWN = { id: 'own' };  // the background the theme came with
  // One made in the preview's Gradient tab is { settings }, with own: true over the theme's own animation

  let catalog = null;
  let mountToken = 0;
  const viewport = $('demo-viewport');
  const world = World.create($('world'), document.querySelectorAll('[data-world]'));
  let from = null;  // where the last click was, for the next theme to spread from
  const stage = UI.mockStage(viewport, $('demo-msg'), 'A mock Open WebUI in the colors and background chosen below', {
    fill: true,
    designer: {
      catalog: () => catalog,
      now: () => ({
        ...E.lookNow(mode(), state.mode), h: state.h, c: state.c, l: state.l,
        theme: state.theme ? state.theme.file : '', fx: state.bg.fx || '', gradient: gradientFile(),
        own: state.bg === OWN && !!(ownFx() || ownGradient()), gradientSettings: gradientNow(), surfaces: Surfaces.now(mode()),
      }),
      pick(what) {
        if (what.mode) setMode(what.mode);
        else if (what.theme) pickTheme(what.theme);
        else if (what.whole && state.theme) wearPalette(what.palette);
        else if (what.palette) setPalette(what.palette);
        else if (what.surfaces) setSurfaces(what.surfaces);
        else if (what.gradientSettings) changeGradient(what.gradientSettings);
        else setBackground(BACKGROUNDS.find((b) => (what.none ? b.id === 'none' : what.fx ? b.fx === what.fx.file : gradientOf(b) === what.gradient.file)) ||
          addBackground(what.fx ? asFx(what.fx) : { id: what.gradient.file, label: what.gradient.name, gradient: what.gradient.file }));
      },
    },
  });

  function ownMode() {
    return state.theme && (state.theme.modes[state.mode] || state.theme.modes.dark);
  }
  function ownFx() {
    const m = ownMode();
    return m && m.canvasEnabled && m.canvasScript && m.canvasScript.trim() ? m.canvasScript : null;
  }
  function ownGradient() {
    const m = ownMode();
    return m && m.gradientEnabled ? E.gradientLayers(m, state.mode === 'light') : null;
  }

  function mode() {
    return Object.assign({}, ownMode(), { h: state.h, c: state.c, l: state.l }, state.look, state.surfaces);
  }

  // What the builder in the preview's Themes tab shows, also while there is none
  function gradientNow() {
    const bg = state.bg, item = findItem('gradients', gradientOf(bg));
    if (bg.settings) return bg.settings;
    return item ? G.fromPreset(item) : G.clean(bg === OWN ? ownMode() : null);
  }
  function gradientFile() {
    const { settings } = state.bg;
    return settings ? (settings.gradientEnabled && G.presetOf(settings, catalog && catalog.gradients)) || '' : gradientOf(state.bg);
  }
  function changeGradient(change) {
    const was = state.bg, settings = { ...gradientNow(), ...change }, on = settings.gradientEnabled;
    const own = was === OWN || !!was.own, fx = on ? '' : was.fx || '';
    state.bg = { settings, own, fx, id: fx ? was.id : on || own ? '' : 'none' };
    syncChips();
    updateStudioLink();
    // It takes the place of an animation
    if (was.fx && on) { mount(); return; }
    stage.pushCss('theme-gradient', G.css(madeGradient()));
  }
  function madeGradient() {
    const { settings } = state.bg;
    return settings.gradientEnabled ? E.gradientLayers(settings, state.mode === 'light') : null;
  }

  function findItem(list, file) {
    return (catalog && catalog[list] || []).find((x) => x.file === file);
  }

  async function mount() {
    const token = ++mountToken;
    stage.splash(state.mode);
    const bg = state.bg;
    const own = ownMode();
    let failed = false;
    let canvasScript = bg === OWN || bg.own ? ownFx() : null;
    let gradient = bg === OWN ? ownGradient() : bg.settings ? madeGradient() : null;
    try {
      if (bg.fx) {
        const item = findItem('canvasFx', bg.fx);
        if (item) canvasScript = await UI.fetchCached(item.importUrl, false);
      } else if (bg.gradient) {
        const item = findItem('gradients', gradientOf(bg));
        if (item) gradient = E.gradientLayers(await UI.fetchPreset(item, true), state.mode === 'light');
      }
    } catch (e) {
      // Offline or rate-limited: show the theme without the background
      failed = true;
    }
    if (token !== mountToken) return;
    stage.show({
      modeKey: state.mode,
      vars: E.themeVars(mode(), state.mode),
      customCSS: own && own.customCssEnabled !== false ? own.customCSS || '' : '',
      canvasScript,
      gradient,
      surfaces: Surfaces.css(mode(), state.mode),
      transparent: false,
    });
    if (failed) stage.loadFailed();
    await wear(canvasScript, gradient);
  }

  // The page itself wears what the preview does. It is always dark, so in Light it takes the theme's Dark
  async function wear(script, gradient) {
    const dark = state.theme && state.theme.modes.dark, isOwn = state.bg === OWN || state.bg.own;
    if (state.mode === 'light' && isOwn && dark) {
      script = dark.canvasEnabled && (dark.canvasScript || '').trim() ? dark.canvasScript : null;
      gradient = dark.gradientEnabled ? E.gradientLayers(dark, false) : null;
    }
    const item = state.theme && findItem('themes', state.theme.file), fx = state.bg.fx && findItem('canvasFx', state.bg.fx);
    const at = from;
    from = null;
    const on = () => { showWorn(); dress(); };
    if (!script && !gradient) { world.hide(); on(); return; }
    showWorn(true);
    await world.show({ ...worldColors(), script, gradient, key: JSON.stringify([script, gradient]), picture: fx ? fx.card && 'cards/' + fx.card : isOwn && item && item.modes.dark && item.modes.dark.card ? 'cards/' + item.modes.dark.card : '' }, at, on);
  }

  // A new theme's colors wait for its scene, and then the whole page changes in one go
  let waiting = null, dressed = 0;
  function dress() {
    if (!waiting) return;
    const { persist } = waiting, root = document.documentElement;
    waiting = null;
    root.classList.add('is-dressing');
    window.TDPSite.set({ h: state.h, c: state.c, a: accentHue() }, persist);
    // Until the colors have arrived, however long that takes on a busy computer
    const mine = ++dressed;
    requestAnimationFrame(async () => {
      await Promise.allSettled(root.getAnimations().map((a) => a.finished));
      // And one picture with them, or the buttons would still take the last step on their own
      requestAnimationFrame(() => requestAnimationFrame(() => { if (mine === dressed) root.classList.remove('is-dressing'); }));
    });
  }
  function worldColors() {
    const colors = { ...mode(), h: state.h, c: state.c, l: state.mode === 'light' ? 20 : state.l };
    return { mode: colors, vars: E.themeVars(colors, 'dark') };
  }
  // The hue of the theme's own accent, until somebody moves the sliders
  function accentHue() {
    const m = state.theme && !state.tuned && (state.theme.modes.dark || ownMode());
    return m ? World.hueOf(m.accent) : null;
  }

  function pushVars() {
    stage.pushVars(E.themeVars(mode(), state.mode));
    world.recolor(worldColors());
  }

  let inView = true;
  // Hold the animation while the demo is off screen
  new IntersectionObserver((entries) => {
    inView = entries.at(-1).isIntersecting;
    pace();
  }).observe(viewport);
  // Without its blur on a slow computer, unless somebody is choosing one in its Surfaces
  const pace = () => stage.pace(inView ? [0, 50, 50][World.slow()] : -1, World.slow() > 1 && !state.surfaces);
  document.addEventListener('tdp-slow', pace);

  // ---- Controls ----

  const hue = $('hue');
  const chroma = $('chroma');
  const lightness = $('lightness');
  const hueOut = $('hue-out');
  const chromaOut = $('chroma-out');

  function syncControls() {
    hue.value = state.h;
    chroma.value = state.c;
    hueOut.textContent = Math.round(state.h) + '°';
    chromaOut.textContent = (state.c / 1000).toFixed(3);
    hue.setAttribute('aria-valuetext', hueOut.textContent);
    chroma.setAttribute('aria-valuetext', chromaOut.textContent);
    lightness.value = state.l;
    $('lightness-out').textContent = Math.round(state.l) + '%';
    lightness.setAttribute('aria-valuetext', $('lightness-out').textContent);
  }

  // The Studio picks up where the demo leaves off
  function updateStudioLink() {
    const bg = state.bg;
    const p = new URLSearchParams();
    if (state.theme) p.set('preset', state.theme.file);
    if (!state.theme || state.tuned) {
      p.set('h', Math.round(state.h));
      p.set('c', Math.round(state.c));
      if (state.l !== 20 || state.theme) p.set('l', Math.round(state.l));
    }
    if (bg.id === 'none' && state.theme) p.set('bg', 'none');
    if (bg.fx) p.set('fx', bg.fx);
    if (bg.gradient) p.set('gradient', bg.gradient);
    if (state.surfaces) p.set('surfaces', Surfaces.code(state.surfaces));
    if (state.look) p.set('look', E.lookCode(mode()));
    if (bg.settings && bg.settings.gradientEnabled) p.set('gradient', gradientFile() || JSON.stringify(G.short(bg.settings)));
    $('to-studio').href = 'studio/#' + p.toString();
  }

  // Out of the preview's Themes tab
  function setPalette({ h, c, l, ...look }) {
    if (Object.keys(look).length) state.look = Object.assign({}, state.look, look);
    if (h === undefined && c === undefined && l === undefined) { updateStudioLink(); pushVars(); return; }
    Object.assign(state, { h: h ?? state.h, c: c ?? state.c, l: l ?? state.l });
    onPalette(false);
  }
  // A palette's link. The theme goes, since its fixed colors would cover the palette, but not what was picked over it
  function wearPalette(colors) {
    const bg = state.bg;
    themeToken++;
    waiting = null;
    Object.assign(state, colors, { theme: null, look: null });
    if (bg.settings && bg.settings.gradientEnabled) bg.own = false;
    else if (bg === OWN || bg.own) state.bg = BACKGROUNDS[0];
    syncChips();
    onPalette(false);
    mount();
  }
  // This page has no switch for the palette, so its sliders turn it on
  function slide(change) {
    Object.assign(state, change);
    if (mode().paletteEnabled === false) state.look = Object.assign({}, state.look, { paletteEnabled: true });
    onPalette(false);
  }

  function onPalette(persist) {
    state.tuned = true;
    showPalette(persist);
  }

  function showPalette(persist) {
    syncControls();
    updateStudioLink();
    window.TDPSite.set({ h: state.h, c: state.c, a: accentHue() }, persist);
    pushVars();
  }

  // "Pause animations" in the footer
  document.addEventListener('tdp-still', (e) => { if (e.detail && state.bg.fx) setBackground(BACKGROUNDS[0]); });

  hue.addEventListener('input', () => slide({ h: Number(hue.value) }));
  chroma.addEventListener('input', () => slide({ c: Number(chroma.value) }));
  // The website has no lightness of its own, so nothing tells the shades further down about it
  lightness.addEventListener('input', () => { slide({ l: Number(lightness.value) }); renderRamp(); });
  hue.addEventListener('change', () => onPalette(true));
  chroma.addEventListener('change', () => onPalette(true));

  $('reset-hue').addEventListener('click', () => {
    keepWorn('');
    themeToken++;
    waiting = null;
    const had = state.theme || state.surfaces;
    window.TDPSite.reset();
    const p = window.TDPSite.get();
    Object.assign(state, { h: p.h, c: p.c, l: 20, theme: null, tuned: false, surfaces: null, look: null });
    if (state.bg === OWN) state.bg = BACKGROUNDS[0];
    syncControls();
    syncChips();
    updateStudioLink();
    renderRamp();
    if (had) mount();
    else pushVars();
  });

  function setMode(key) {
    if (key === state.mode) return;
    state.mode = key;
    $('mode-seg').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.mode === key ? 'true' : 'false'));
    takeThemePalette();
    mount();
  }

  $('mode-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mode]');
    if (b) setMode(b.dataset.mode);
  });

  // ---- Picked in the preview's Themes tab ----

  // A theme has a palette for each mode, until one of its sliders is moved
  function takeThemePalette(show = () => showPalette(false)) {
    const m = ownMode();
    if (!m || state.tuned) return;
    for (const [key, max, or] of [['h', 360, 250], ['c', 150, 0], ['l', 100, 20]]) {
      const v = Number(m[key]);
      state[key] = m[key] != null && isFinite(v) ? Math.max(0, Math.min(max, v)) : or;
    }
    show();
  }

  let themeToken = 0;
  async function pickTheme(item, persist = false) {
    const token = ++themeToken;
    let modes;
    try {
      modes = await UI.fetchCached(item.importUrl, true);
    } catch (e) {
      if (token !== themeToken) return;
      // The one it starts with: the preview is there without it
      if (!state.theme) await mount();
      stage.loadFailed();
      return;
    }
    if (token !== themeToken) return;
    state.theme = { file: item.file, modes };
    state.tuned = false;
    state.surfaces = state.look = null;
    pace();
    state.bg = OWN;
    takeThemePalette(() => { waiting = { persist }; syncControls(); updateStudioLink(); });
    syncChips();
    await mount();
    // Without a scene to wait for
    if (token === themeToken) dress();
  }

  // One picked in the preview's own Themes tab takes the place of one like it
  function addBackground(bg) {
    const at = BACKGROUNDS.findLastIndex((b) => (bg.fx ? b.fx : b.gradient));
    BACKGROUNDS.splice(at < 0 ? BACKGROUNDS.length : at, at < 0 ? 0 : 1, bg);
    drawChips();
    return bg;
  }

  function setBackground(bg) {
    if (bg === state.bg) return;
    state.bg = bg;
    syncChips();
    updateStudioLink();
    mount();
  }

  function setSurfaces(change) {
    state.surfaces = Object.assign(Surfaces.read(mode()), change);
    pace();
    updateStudioLink();
    stage.pushCss('theme-surfaces', Surfaces.css(mode(), state.mode));
  }

  const showThemes = $('show-themes');  // missing when the browser still has the page from before this link
  if (showThemes) showThemes.addEventListener('click', () => {
    viewport.closest('.demo').scrollIntoView({ behavior: UI.reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    stage.openThemes();
  });

  const chips = $('bg-chips');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'bg-others') { chooseBackgrounds(); chips.querySelector('#bg-others').focus(); } else setBackground(BACKGROUNDS.find((x) => x.id === b.dataset.bg));
  });
  const shortName = (t) => t.name.replace(/^ASCII | \(.*\)$/g, '');
  const asFx = (x) => ({ id: x.file, label: shortName(x), fx: x.file });
  // Three animations of three kinds that take their colors from the sliders, and a gradient that moves.
  // What is on stays among them
  function chooseBackgrounds() {
    const on = BACKGROUNDS.slice(1).filter((b) => b === state.bg);
    const short = (x) => shortName(x).length < 13 && !BACKGROUNDS.some((b) => b.id === x.file);  // not the ones that are there, and all in one line
    const kindOf = (x) => x.category || x.file;
    const fx = pick('bgFx', (catalog.canvasFx || []).filter((x) => x.followsTheme && x.category !== 'Scenes' && short(x) && !UI.fxBlocked(x)), on.some((b) => b.fx) ? 2 : 3, (x) => x.file, (x, got) => !got.some((g) => kindOf(g) === kindOf(x)));
    const moving = (m) => (catalog.gradients || []).filter((g) => g.animated && g.mode === m);
    const gradient = on.some((b) => b.gradient) ? [] : pick('bgGradient', moving('dark').filter(short), 1, (g) => g.file).map((g) => {
      // The chat's text needs a dark one behind it in Dark, and a bright one in Light
      const [light] = pick('bgLight', moving('light'), 1, (x) => x.file);
      return { id: g.file, label: g.name, gradient: g.file, gradientInLight: light && light.file };
    });
    BACKGROUNDS.splice(1, Infinity, ...on.filter((b) => b.fx), ...fx.map(asFx), ...on.filter((b) => b.gradient), ...gradient);
    drawChips();
  }
  function drawChips() {
    chips.innerHTML = BACKGROUNDS.map((b) => `<button type="button" class="chip" data-bg="${UI.esc(b.id)}">${UI.esc(b.label)}</button>`).join('') +
      (BACKGROUNDS.length > 1 ? '<button type="button" class="chip" id="bg-others" aria-label="Show other backgrounds" title="Others from the gallery"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h3.5a5 5 0 0 0 4-2l5-8a5 5 0 0 1 4-2H22M18 2l4 4-4 4M2 6h3.5a5 5 0 0 1 4 2M14.5 16a5 5 0 0 0 4 2H22M18 14l4 4-4 4"/></svg></button>' : '');
    syncChips();
  }
  drawChips();
  function syncChips() {
    chips.querySelectorAll('[data-bg]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.bg === state.bg.id ? 'true' : 'false'));
  }

  // Another tab or the reset button changed the site palette
  document.addEventListener('tdp-palette', (e) => {
    renderRamp();
    renderLayers();
    paintLooks();
    // The page's own chroma ends at 80, a theme's at 150
    if (e.detail.h !== state.h || e.detail.c !== Math.min(state.c, 80)) {
      state.h = e.detail.h;
      state.c = e.detail.c;
      syncControls();
      pushVars();
    }
  });

  syncControls();
  updateStudioLink();

  // ---- Palette ramp ----

  const STEP_NAMES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];
  const ramp = $('ramp');
  ramp.innerHTML = STEP_NAMES.map((s) =>
    `<div class="ramp-step"><div class="ramp-swatch" data-step="${s}"></div><div class="ramp-name">${s}</div></div>`
  ).join('');

  function renderRamp() {
    const vars = E.themeVars(mode());
    ramp.querySelectorAll('.ramp-swatch').forEach((el) => {
      const v = vars['--color-gray-' + el.dataset.step];
      el.style.background = v;
      // Each bar stands as tall as its shade is light
      const l = parseFloat(String(v).replace('oklch(', ''));
      if (isFinite(l)) el.style.height = Math.round(28 + l * 72) + '%';
      el.title = `--app-base-${el.dataset.step}: ${v}`;
    });
    $('ramp-values').innerHTML = `Hue <b>${Math.round(state.h)}°</b> · Chroma <b>${(state.c / 1000).toFixed(3)}</b> · Lightness <b>${Math.round(state.l)}%</b>`;
  }

  // ---- Surfaces looks ----

  const looks = $('looks');  // missing when the browser still has the page from before this section
  if (looks) looks.innerHTML = Surfaces.LOOKS.map((l) => `
    <div class="look">
      ${UI.lookStage(l)}
      <div class="look-text"><b>${l.name}</b><span>${l.desc}</span></div>
    </div>`).join('');

  // Each layer has the step of the palette that Open WebUI gives it in Dark
  function paintLooks() {
    if (!looks) return;
    const vars = E.themeVars(mode(), 'dark');
    looks.style.setProperty('--look-side', vars['--color-gray-950']);
    looks.style.setProperty('--look-menu', vars['--color-gray-850']);
    looks.style.setProperty('--look-input', vars['--color-gray-850']);
  }

  // ---- Instance and personal ----

  const [apart] = pick('personal', [80, 130, 180, 230, 280], 1, String);  // how far its hue is from the instance's
  function renderLayers() {
    const inst = mode();
    const personal = { h: (state.h + apart) % 360, c: 45, l: 20 };
    $('layers').innerHTML = `
      <div class="layer">
        <div class="layer-label"><b>Instance theme</b><span class="tag">everyone</span></div>
        <div class="thumb" style="border-radius:14px;border:1px solid var(--line)">${UI.miniHTML(inst, 'dark')}</div>
      </div>
      <div class="layer">
        <div class="layer-label"><b>Personal theme</b><span class="tag">only you</span></div>
        <div class="thumb" style="border-radius:14px;border:1px solid var(--line)">${UI.miniHTML(personal, 'dark')}</div>
      </div>`;
  }

  // ---- Chat-to-theme ----

  // [what is asked for, what the answer calls it, the theme's name, hue, chroma]
  const ASKED = [
    ['a forest green theme', 'a dark green', 'Moss', 142, 45],
    ['a deep sea theme', 'a deep blue', 'Deep Sea', 245, 60],
    ['a warm copper theme', 'a dark copper brown', 'Copper', 50, 45],
    ['a theme like red wine', 'a dark wine red', 'Merlot', 12, 60],
    ['a lavender theme', 'a dark violet', 'Lavender', 300, 55],
    ['a theme for a tropical lagoon', 'a dark turquoise', 'Lagoon', 195, 45],
    ['a theme like old gold', 'a dark golden brown', 'Old Gold', 88, 45],
    ['a raspberry pink theme', 'a dark raspberry pink', 'Raspberry', 350, 65],
  ];
  (function renderAsked() {
    const [[asked, color, name, h, c]] = pick('asked', ASKED, 1, (x) => x[2]);
    const vars = E.themeVars({ h, c, l: 20 });
    $('moss').innerHTML = ['950', '900', '800', '600', '400', '200']
      .map((s) => `<i style="background:${vars['--color-gray-' + s]}"></i>`).join('');
    // Missing when the browser still has the page from before: it then keeps its own words
    const say = (id, text) => { if ($(id)) $(id).textContent = text; };
    say('asked', `Make me ${asked}`);
    say('answered', `It's ${color} with frosted panels and a gradient behind them. Press Apply theme on the card to put it on.`);
    say('asked-name', name);
  })();

  renderRamp();
  paintLooks();
  renderLayers();

  // ---- The function's code, for the first step of the install ----

  const CODE = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/event-function/theme_designer_pro_event.py';
  if ($('copy-code')) $('copy-code').addEventListener('click', async (e) => {
    const button = e.currentTarget, label = button.textContent;
    button.disabled = true;
    button.textContent = 'Copying…';
    try {
      const code = UI.fetchCached(CODE);
      // Safari only lets a page copy right at the click, so it's given a promise of the text
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': code.then((text) => new Blob([text], { type: 'text/plain' })) })]).catch(async () => navigator.clipboard.writeText(await code));
      } else await navigator.clipboard.writeText(await code);
      const version = /^version:\s*(\S+)/m.exec(await code);
      UI.showToast(`${version ? `Version ${version[1]}` : 'The code'} is copied. Paste it over the starter code in Open WebUI.`);
    } catch (err) {
      UI.showToast('The code couldn\'t be copied. Open the file beside it and copy it on GitHub.', true);
    }
    button.disabled = false;
    button.textContent = label;
  });

  // ---- Catalog-driven pieces ----

  function galleryLink(category, file) {
    return `gallery/#${category}?p=${encodeURIComponent(file)}`;
  }

  function renderFx() {
    // Those that run in this browser, and one ASCII animation at most: there are many of them
    const isAscii = (fx) => /ascii/i.test(fx.name);
    const picks = pick('fx', (catalog.canvasFx || []).filter((x) => !UI.fxBlocked(x)), 6, (x) => x.file, (x, others) => !isAscii(x) || !others.some(isAscii));
    const grid = $('fx-grid');
    grid.innerHTML = picks.map((fx) =>
      `<div class="fx-tile">${UI.fxThumbHTML(fx)}<a class="fx-name" style="pointer-events:auto" href="${galleryLink('canvasFx', fx.file)}">${UI.esc(UI.displayName(fx))}</a></div>`
    ).join('');
    UI.wireFxThumbs(grid);
  }

  function renderGradients() {
    $('grad-strip').innerHTML = pick('gradients', catalog.gradients || [], 12, (x) => x.file).map((g) =>
      `<a href="${galleryLink('gradients', g.file)}"><span class="grad" style="${UI.esc(UI.gradientStyle(g))}"></span>${UI.esc(g.name)}</a>`
    ).join('');
  }

  // ---- The page puts themes on ----

  const WORN = 'tdp-home-theme';
  function keepWorn(file) { try { if (file) localStorage.setItem(WORN, file); else localStorage.removeItem(WORN); } catch (e) {} }
  const darkCard = (t) => { const m = t.modes.dark || t.modes.light; return m && m.card ? 'cards/' + m.card : ''; };
  const wearHTML = (t, tab) => `<button type="button" class="wear" data-theme="${UI.esc(t.file)}" aria-pressed="false"${tab ? '' : ' tabindex="-1"'}><img src="${UI.esc(darkCard(t))}" alt="" width="720" height="450" decoding="async"${tab ? '' : ' loading="lazy"'}><span>${UI.esc(shortName(t))}</span></button>`;

  const isNewYear = () => { const d = new Date(), day = (d.getMonth() + 1) * 100 + d.getDate(); return day >= 1228 || day <= 102; };
  const RAIL = ['balloon_morning', 'jungle_temple', 'ink_dragon', 'blue_tiles', 'sunflower_field', 'neon_motel', 'robot_workshop', 'event_horizon'];

  async function putOn(button, file) {
    const item = findItem('themes', file);
    if (!item) return;
    const { left, top, width, height } = button.getBoundingClientRect();
    const at = { x: left + width / 2, y: top + height / 2 };
    button.classList.add('is-busy');
    from = at;
    await pickTheme(item, true).catch(() => {});
    button.classList.remove('is-busy');
    if (state.theme && state.theme.file === file) keepWorn(file);
    else if (!state.theme) UI.showToast('The theme couldn\'t be loaded. Try it again.', true);
  }

  // drawing: the page still has the one before, until the scene of this one is there
  function showWorn(drawing) {
    const file = state.theme ? state.theme.file : '', item = file && findItem('themes', file);
    document.querySelectorAll('.wear[data-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === file)));
    $('rail-now').textContent = item ? (drawing ? `Drawing ${shortName(item)}…` : `Now on: ${shortName(item)}`) : '';
  }

  function renderRail() {
    const files = (isNewYear() ? ['new_years_eve', ...RAIL.slice(0, -1)] : RAIL).map((f) => f + '.json').filter((f) => findItem('themes', f));
    $('rail-list').innerHTML = files.map((f) => wearHTML(findItem('themes', f), true)).join('') +
      '<button type="button" class="wear wear-any" id="wear-any"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h3.5a5 5 0 0 0 4-2l5-8a5 5 0 0 1 4-2H22M18 2l4 4-4 4M2 6h3.5a5 5 0 0 1 4 2M14.5 16a5 5 0 0 0 4 2H22M18 14l4 4-4 4"/></svg>Surprise me</button>';
    $('rail').hidden = false;
    $('rail-list').addEventListener('click', (e) => {
      const b = e.target.closest('.wear');
      if (!b) return;
      const moving = catalog.themes.filter((t) => t.modes.dark && t.modes.dark.hasFX && t.modes.dark.card && t.file !== (state.theme && state.theme.file));
      putOn(b, b.dataset.theme || pick('surprise', moving, 1, (x) => x.file)[0].file);
    });
    return files[0];
  }

  const VIVID = /^(ascii_(wallpapers_(?!digital|night|spiral)|big|hallows|murmur|revel|starry|tree|wonder)|koi_pond|windows_|synthwave|pink_hues|salt_flat|parallax|iridescent|terraces|sunroom|the_cyan|molten|alchemists|balloon|blue_tiles|corner|dinosaur|event_h|glasshouse|grand_deco|ink_dragon|island|jungle|low_orbit|mushroom|neon_motel|noodle|northern|octopus|paper_forest|peacock|pier|robot|savanna|silk|sky_harbor|sun_and|sunflower|the_descent|toy_r|woodblock)/;
  // Three rows that go by, each in another direction than the one above. One stop for the keyboard:
  // the arrows go on from theme to theme, and the wall brings each into view
  function renderWall() {
    // The colorful pictures are spread evenly among the dark ones
    const [vivid, calm] = [true, false].map((is) => pick(is ? 'wallVivid' : 'wallCalm', catalog.themes.filter((t) => darkCard(t) && VIVID.test(t.file) === is), catalog.themes.length, (x) => x.file));
    const all = [...vivid.map((t, i) => [(i + 0.5) / vivid.length, t]), ...calm.map((t, i) => [(i + 0.5) / calm.length, t])].sort((a, b) => a[0] - b[0]).map(([, t]) => t);
    const wall = $('wall-rows'), each = Math.ceil(all.length / 3);
    wall.innerHTML = `<div class="wall-tilt">${[0, 1, 2].map((i) => {
      // Every theme is there twice, so that a row can go round. The keyboard gets the one that has others on both sides
      const tiles = all.slice(i * each, (i + 1) * each).map((t) => wearHTML(t, false)), again = (html) => html.replace('<button ', '<button data-again aria-hidden="true" ');
      const second = (k) => k < tiles.length / 2;
      return `<div class="wall-row">${tiles.map((html, k) => (second(k) ? again(html) : html)).join('')}${tiles.map((html, k) => (second(k) ? html : again(html))).join('')}</div>`;
    }).join('')}</div>`;
    const tiles = all.map((t) => wall.querySelector(`.wear[data-theme="${t.file}"]:not([data-again])`));
    tiles[0].tabIndex = 0;
    // `at` is how far a row has gone, in pixels. After half of it, it begins again with the same themes
    const rows = [...wall.querySelectorAll('.wall-row')].map((row, i) => ({ row, at: 0, way: i % 2 ? -1 : 1, speed: 0, half: 1 }));
    const place = (r) => { r.row.style.transform = `translateX(${-r.at.toFixed(2)}px)`; };
    const measure = () => rows.forEach((r) => { const half = (r.row.scrollWidth + 16) / 2; r.at *= half / r.half; r.half = half; place(r); });
    new ResizeObserver(measure).observe(wall);

    let over = false, seen = false, last = 0, going = false;
    const wanted = () => (seen && !over && !World.slow() && !wall.contains(document.activeElement) && !UI.reducedMotion.matches ? 1 : 0);
    // It slows down under the pointer rather than stopping dead
    function glide(t) {
      const aim = wanted(), dt = Math.min(50, t - last || 16);
      last = t;
      let busy = false;
      for (const r of rows) {
        r.speed += (aim - r.speed) * Math.min(1, dt / 180);
        if (Math.abs(aim - r.speed) < 0.01) r.speed = aim;
        if (r.speed) { r.at = (r.at + r.way * r.speed * dt * 0.034 + 2 * r.half) % r.half; place(r); }
        busy = busy || r.speed > 0;
      }
      going = busy || aim > 0;
      if (going) requestAnimationFrame(glide);
    }
    const go = () => { if (!going) { going = true; last = performance.now(); requestAnimationFrame(glide); } };
    wall.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') over = true; });
    wall.addEventListener('pointerleave', () => { over = false; go(); });
    wall.addEventListener('focusout', () => setTimeout(go));
    document.addEventListener('tdp-still', go);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(wall);

    function bring(tile) {
      const r = rows.find((x) => x.row.contains(tile));
      r.speed = 0;
      r.at = tile.offsetLeft + tile.offsetWidth / 2 - wall.clientWidth / 2;
      place(r);
      wall.scrollLeft = 0;
      // Once more a moment later: a smooth scroll that was on its way may still have moved the page
      const show = () => {
        const { top, bottom, height } = tile.getBoundingClientRect();
        if (top < document.querySelector('.site-header').offsetHeight * 2 || bottom > innerHeight - 12) window.scrollTo({ top: scrollY + top - (innerHeight - height) / 2, behavior: 'instant' });
      };
      show();
      setTimeout(() => { if (document.activeElement === tile) show(); }, 250);
    }
    wall.addEventListener('keydown', (e) => {
      const at = tiles.indexOf(e.target), to = { ArrowRight: at + 1, ArrowLeft: at - 1, ArrowDown: at + each, ArrowUp: at - each, Home: 0, End: tiles.length - 1 }[e.key];
      if (at < 0 || to === undefined) return;
      e.preventDefault();
      const tile = tiles[(to + tiles.length) % tiles.length];
      tiles[at].tabIndex = -1;
      tile.tabIndex = 0;
      bring(tile);
      tile.focus({ preventScroll: true });
    });
    wall.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && tiles.includes(e.target)) bring(e.target); });
    wall.addEventListener('click', (e) => {
      const b = e.target.closest('.wear');
      if (b) putOn(b, b.dataset.theme);
    });
  }

  // The preview stands up as it comes into view
  const shell = document.querySelector('.demo .window');
  let tilting = false;
  function tilt() {
    tilting = false;
    const t = UI.reducedMotion.matches || World.slow() || innerWidth < 760 ? 0 : Math.max(0, Math.min(1, (shell.parentElement.getBoundingClientRect().top - innerHeight * 0.18) / (innerHeight * 0.7)));
    shell.style.transform = t > 0.001 ? `perspective(1800px) rotateX(${(t * 24).toFixed(2)}deg) scale(${(1 - t * 0.07).toFixed(4)})` : '';
  }
  window.addEventListener('scroll', () => { if (!tilting) { tilting = true; requestAnimationFrame(tilt); } }, { passive: true });
  document.addEventListener('tdp-slow', tilt);
  tilt();

  UI.loadCatalog()
    .then((c) => {
      catalog = c;
      chooseBackgrounds();
      stage.designerChanged();
      renderFx();
      renderGradients();
      const first = renderRail();
      renderWall();
      let worn = '';
      try { worn = localStorage.getItem(WORN) || ''; } catch (e) {}
      const item = findItem('themes', worn) || findItem('themes', first);
      if (item && !UI.reducedMotion.matches) pickTheme(item, !!worn);
      else mount();
      setTimeout(UI.fetchAhead, 2500);
    })
    .catch(() => {
      catalog = {};
      mount();
    });

  // A link from another page to a section of this one, like #support. The page
  // still grows while Chrome scrolls there, and it stops too early. So: there at
  // once, and again with every change of the height, until somebody scrolls
  const goal = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (goal && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
    const go = () => goal.scrollIntoView({ behavior: 'instant', block: 'start' });
    const watch = new ResizeObserver(go), stop = () => { watch.disconnect(); clearTimeout(end); };
    const end = setTimeout(stop, 4000);
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(type, stop, { once: true, passive: true });
    watch.observe(document.body);
  }
})();
