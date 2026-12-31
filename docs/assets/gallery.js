/* Theme Designer Pro site: preset gallery.
   URL state lives in the hash, in the same format as v1 so old links work:
   #category?q=search&kind=value&filter=value&sort=value&p=file
   There, category is the tab, and kind a category of themes, such as Calm */
(function () {
  'use strict';

  const UI = window.TDPUI;
  const $ = (id) => document.getElementById(id);
  const ICONS = UI.ICONS;

  const CATEGORIES = ['themes', 'canvasFx', 'gradients', 'bundles'];
  const PREVIEWABLE = ['themes', 'canvasFx', 'gradients'];
  const KIND = {
    themes: 'Theme',
    canvasFx: 'Canvas FX',
    gradients: 'Gradient',
    bundles: 'Bundle',
  };
  const NOUNS = {
    themes: ['theme', 'themes'],
    canvasFx: ['animation', 'animations'],
    gradients: ['gradient', 'gradients'],
    bundles: ['bundle', 'bundles'],
  };
  // Which presets the Studio can start from, and how it's told
  const STUDIO_PARAM = { themes: 'preset', gradients: 'gradient', canvasFx: 'fx' };
  const FILTERS = {
    'canvas-fx': 'hasFX',
    gradient: 'hasGradient',
    'custom-css': 'hasCSS',
    overrides: 'hasOverrides',
  };

  const state = { category: 'themes', q: '', kind: '', filter: 'all', sort: 'name-asc', p: null };
  let catalog = null;
  let visible = [];

  const grid = $('grid');
  const search = $('search');
  const sort = $('sort');
  const filter = $('filter');
  const kinds = $('kinds');
  const drawer = $('drawer');
  const drawerContent = $('drawer-content');

  // ---- URL state ----

  function readHash() {
    const raw = location.hash.replace(/^#/, '');
    const [cat, qs] = raw.split('?');
    state.category = CATEGORIES.includes(cat) ? cat : 'themes';
    const params = new URLSearchParams(qs || '');
    state.q = params.get('q') || '';
    state.kind = params.get('kind') || '';
    state.filter = FILTERS[params.get('filter')] ? params.get('filter') : 'all';
    state.sort = ['name-asc', 'name-desc', 'newest', 'oldest'].includes(params.get('sort')) ? params.get('sort') : 'name-asc';
    state.p = params.get('p');
  }

  function hashFor(p) {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.kind) params.set('kind', state.kind);
    if (state.filter !== 'all') params.set('filter', state.filter);
    if (state.sort !== 'name-asc') params.set('sort', state.sort);
    if (p) params.set('p', p);
    const qs = params.toString();
    return '#' + state.category + (qs ? '?' + qs : '');
  }

  function writeHash() {
    history.replaceState(null, '', hashFor(state.p));
  }

  // ---- Filtering ----

  // What a type is sorted into, as [value, label]: themes into the catalog's categories,
  // gradients by the mode they are made for
  const MODE_NAMES = { dark: 'For Dark', light: 'For Light' };
  function kindsNow() {
    if (state.category === 'themes') return (catalog.themeCategories || []).map((name) => [name, name]);
    if (state.category === 'canvasFx') return (catalog.fxCategories || []).map((name) => [name, name]);
    if (state.category === 'gradients' && catalog.gradients.every((g) => g.mode)) return Object.entries(MODE_NAMES);
    return [];
  }
  const kindOf = (item) => (state.category === 'gradients' ? item.mode : item.category);

  // One button for each of them, and one for all
  function drawKinds() {
    const all = kindsNow(), list = catalog[state.category] || [];
    if (!all.some(([value]) => value === state.kind)) state.kind = '';  // an old link, or a typing mistake
    kinds.innerHTML = !all.length ? '' : [['', 'All'], ...all].map(([value, label]) => {
      const count = value ? list.filter((item) => kindOf(item) === value).length : list.length;
      return `<button type="button" class="kind" data-kind="${UI.esc(value)}">${UI.esc(label)} <span class="kind-count">${count}</span></button>`;
    }).join('');
    syncControls();
  }

  // Which of these themes have what a filter asks for
  const passing = (list, filter) => (FILTERS[filter] ? list.filter((t) => Object.values(t.modes || {}).some((m) => m[FILTERS[filter]])) : list);

  // Each filter says how many themes of the chosen category it has, so that none leads to an empty page
  function countFilters() {
    const list = catalog.themes.filter((t) => !state.kind || t.category === state.kind);
    if (!passing(list, state.filter).length) state.filter = 'all';  // the category before had some
    [...filter.options].slice(1).forEach((option) => {
      const count = passing(list, option.value).length;
      option.dataset.label = option.dataset.label || option.text;
      option.text = `${option.dataset.label} (${count})`;
      option.disabled = !count;
    });
    filter.value = state.filter;
  }

  function items() {
    let list = (catalog && catalog[state.category]) || [];
    if (state.q) {
      const q = state.q.toLowerCase();
      list = list.filter((it) =>
        [it.name, it.file, it.description, it.author].some((s) => (s || '').toLowerCase().includes(q))
      );
    }
    if (state.kind) list = list.filter((item) => kindOf(item) === state.kind);
    if (state.category === 'themes') list = passing(list, state.filter);
    list = [...list];
    const name = (x) => UI.displayName(x).toLowerCase();
    if (state.sort === 'name-asc') list.sort((a, b) => name(a).localeCompare(name(b)));
    else if (state.sort === 'name-desc') list.sort((a, b) => name(b).localeCompare(name(a)));
    else if (state.sort === 'newest') list.sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || '') || name(a).localeCompare(name(b)));
    else list.sort((a, b) => (a.dateAdded || '').localeCompare(b.dateAdded || '') || name(a).localeCompare(name(b)));
    return list;
  }

  // ---- Visuals ----

  // What is in a bundle, by the kinds it has, and what its card says
  function bundleParts(b) {
    const { themes, canvasFx, gradients } = catalog;
    switch (b.file) {
      case 'canvas-fx-all.json': return { canvasFx, says: 'Every animation in the gallery.' };
      case 'themes-all.json': return { themes, says: 'Every theme in the gallery, each with its Dark and its Light mode.' };
      case 'gradients-all.json': return { gradients, says: 'Every gradient in the gallery, for Dark and for Light.' };
      case 'gradients-animated.json': return { gradients: gradients.filter((g) => g.animated), says: 'The gradients that move.' };
      case 'gradients-still.json': return { gradients: gradients.filter((g) => !g.animated), says: 'The gradients that hold still.' };
      case 'everything.json': return { themes, canvasFx, gradients, says: 'The whole gallery: themes, animations and gradients.' };
      default: return null;
    }
  }
  const countOf = ({ themes = [], canvasFx = [], gradients = [] }) => themes.length + canvasFx.length + gradients.length;

  // Six of them, spread over the whole list
  function bundleTiles({ themes = [], canvasFx = [], gradients = [] }) {
    const picture = (file) => `background-image:url('${document.body.dataset.root}cards/${file}')`;
    const kinds = [
      themes.map((t) => (t.modes.dark || {}).card).filter(Boolean).map(picture),
      canvasFx.map((x) => x.card).filter(Boolean).map(picture),
      gradients.map((g) => UI.gradientStyle(g)),
    ].filter((list) => list.length);
    const each = 6 / kinds.length;
    const tiles = kinds.map((list) => Array.from({ length: each }, (_, i) => list[Math.floor((i + 0.5) * list.length / each)]));
    return Array.from({ length: each }, (_, i) => tiles.map((list) => list[i])).flat().map((style) => `<i style="${UI.esc(style)}"></i>`).join('');
  }

  function visual(item, category, opts) {
    const o = opts || {};
    switch (category) {
      case 'themes': {
        const modes = UI.presentModes(item.modes);
        const first = o.mode || modes[0] || 'dark';
        const feats = [];
        if (modes.some((m) => item.modes[m].hasFX)) feats.push('Canvas FX');
        if (modes.some((m) => item.modes[m].hasGradient)) feats.push('Gradient');
        return `<div class="thumb" data-theme-thumb>${item.modes[first] ? UI.miniHTML(item.modes[first], first) : ''}
          ${feats.length ? `<div class="mini-flags">${feats.map((f) => `<span class="badge">${f}</span>`).join('')}</div>` : ''}
        </div>`;
      }
      case 'canvasFx':
        return UI.fxThumbHTML(item);
      case 'gradients':
        return `<div class="thumb thumb-grad" style="${UI.esc(UI.gradientStyle(item))}"></div>`;
      case 'bundles': {
        const parts = bundleParts(item);
        return `<div class="thumb thumb-bundle" aria-hidden="true">${parts ? bundleTiles(parts) : ''}</div>`;
      }
    }
    return '';
  }

  function modeDots(item, current) {
    const modes = UI.presentModes(item.modes);
    if (modes.length < 2) return '';
    return `<span class="mode-dots" role="group" aria-label="Mode to preview">${modes.map((m) =>
      `<button type="button" class="mode-dot" data-mode="${m}" aria-pressed="${m === current}" title="${m[0].toUpperCase() + m.slice(1)}" aria-label="${m[0].toUpperCase() + m.slice(1)}"><i style="background:${UI.modeSwatch(item.modes[m], m)}"></i></button>`
    ).join('')}</span>`;
  }

  function cardMeta(item, category) {
    const b = [];
    if (category === 'themes') {
      if (item.category) b.push(`<span class="badge">${UI.esc(item.category)}</span>`);
      UI.themeFeatures(item.modes).filter((f) => f === 'Custom CSS' || f === 'Overrides').forEach((f) => b.push(`<span class="badge">${f}</span>`));
      if (item.version) b.push(`<span class="badge">v${UI.esc(item.version)}</span>`);
      return b.join('') + modeDots(item, UI.presentModes(item.modes)[0]);
    }
    if (category === 'canvasFx') return (item.category ? [item.category] : []).concat(UI.fxTags(item)).map((t) => `<span class="badge">${t}</span>`).join('');
    if (category === 'gradients') {
      b.push(`<span class="badge">${UI.esc((item.type || 'linear')[0].toUpperCase() + (item.type || 'linear').slice(1))}</span>`);
      if (item.mode) b.push(`<span class="badge">${MODE_NAMES[item.mode]}</span>`);
      if (item.animated) b.push('<span class="badge badge-accent">Animated</span>');
      return b.join('');
    }
    if (category === 'bundles') {
      const parts = bundleParts(item);
      return parts ? `<span class="badge">${countOf(parts)} presets</span>` : '';
    }
    return '';
  }

  const says = (item, category) => item.description || (category === 'bundles' && (bundleParts(item) || {}).says) || '';

  function card(item, category, i) {
    const name = UI.displayName(item);
    return `<article class="card" data-i="${i}">
      <button type="button" class="card-open" aria-label="Details for ${UI.esc(name)}"></button>
      ${visual(item, category)}
      <div class="card-actions">
        <button type="button" class="icon-btn" data-act="install" aria-label="Install ${UI.esc(name)} on your Open WebUI" title="Install on my Open WebUI">${ICONS.install}</button>
        <button type="button" class="icon-btn" data-act="copy" aria-label="Copy the import link for ${UI.esc(name)}" title="Copy import link">${ICONS.copy}</button>
        ${PREVIEWABLE.includes(category) ? `<button type="button" class="icon-btn" data-act="preview" aria-label="Full-screen preview of ${UI.esc(name)}" title="Full-screen preview">${ICONS.expand}</button>` : ''}
      </div>
      <div class="card-body">
        <h2 class="card-title">${UI.esc(name)}</h2>
        ${says(item, category) ? `<p class="card-desc">${UI.esc(says(item, category))}</p>` : ''}
        <div class="card-meta">${cardMeta(item, category)}</div>
      </div>
    </article>`;
  }

  // ---- Render ----

  function syncControls() {
    document.querySelectorAll('.cat').forEach((b) => {
      const isOpen = b.dataset.category === state.category;
      b.setAttribute('aria-selected', String(isOpen));
      b.tabIndex = isOpen ? 0 : -1;  // the arrow keys go to the others
    });
    if ($('presets')) $('presets').setAttribute('aria-labelledby', 'tab-' + state.category);
    search.value = state.q;
    sort.value = state.sort;
    kinds.classList.toggle('hidden', !kinds.innerHTML);
    kinds.querySelectorAll('.kind').forEach((c) => c.setAttribute('aria-pressed', c.dataset.kind === state.kind ? 'true' : 'false'));
    $('filter-label').classList.toggle('hidden', state.category !== 'themes');
    if (catalog && state.category === 'themes') countFilters();
    search.placeholder = 'Search ' + NOUNS[state.category][1];
  }

  // The pictures come beforehand, so that another category has its own at once
  const pictures = [];
  function fetchPictures() {
    const waiting = [...catalog.themes.map((t) => (t.modes[UI.presentModes(t.modes)[0]] || {}).card), ...catalog.canvasFx.map((x) => x.card)].filter(Boolean);
    const next = () => {
      if (!waiting.length) return;
      const pic = new Image();
      pictures.push(pic);
      pic.onload = pic.onerror = next;
      pic.src = '../cards/' + waiting.shift();
    };
    for (let i = 0; i < 6; i++) next();
  }

  function render() {
    if (!catalog) return;
    UI.live.stop();
    visible = items();
    $('loading').classList.add('hidden');
    $('empty').classList.toggle('hidden', visible.length > 0);
    grid.innerHTML = visible.map((it, i) => card(it, state.category, i)).join('');
    UI.wireFxThumbs(grid);
    const total = (catalog[state.category] || []).length;
    const [one, many] = NOUNS[state.category];
    $('result-count').innerHTML = visible.length === total
      ? `<b>${total}</b> ${total === 1 ? one : many}`
      : `<b>${visible.length}</b> of ${total} ${many}`;
    // The tab and the category say how many they have. Only a search or a filter leaves something to add
    $('result-count').classList.toggle('sr-only', !state.q && state.filter === 'all');
    writeHash();
  }

  function setCategory(cat) {
    if (cat === state.category) return;
    state.category = cat;
    state.kind = '';
    state.filter = 'all';
    if (catalog) drawKinds();
    else syncControls();
    render();
  }

  // ---- Card interactions ----

  grid.addEventListener('click', (e) => {
    const cardEl = e.target.closest('.card');
    if (!cardEl) return;
    const item = visible[Number(cardEl.dataset.i)];
    if (!item) return;

    const dot = e.target.closest('.mode-dot');
    if (dot) {
      const thumb = cardEl.querySelector('[data-theme-thumb]');
      UI.setMiniMode(thumb, item.modes[dot.dataset.mode], dot.dataset.mode);
      cardEl.querySelectorAll('.mode-dot').forEach((d) => d.setAttribute('aria-pressed', d === dot ? 'true' : 'false'));
      return;
    }
    const act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'copy') UI.copyText(item.importUrl, act, 'Import link copied. Paste it in the designer\'s Import dialog.');
      if (act.dataset.act === 'preview') openPreview(item);
      if (act.dataset.act === 'install') UI.installPreset(item, state.category);
      return;
    }
    if (e.target.closest('.thumb-play')) return;
    openDrawer(item);
  });

  function openPreview(item) {
    if (drawer.open) drawer.close();
    UI.live.stop();
    window.openPreview(item, state.category, visible);
  }

  // The preview is most of this page's scripts, and no card needs it. So it is loaded after the
  // cards, or as soon as somebody asks for it. preview.js then puts its own function here
  let preview = null;
  const loadPreview = () => preview = preview || Promise.all([...document.querySelectorAll('script[type="text/later"]')].map((later) => new Promise((done, fail) => {
    const script = Object.assign(document.createElement('script'), { src: later.src, async: false, onload: done, onerror: fail });
    document.body.append(script);
  })));
  const openLater = (...asked) => {
    const slow = setTimeout(() => UI.showToast('Loading the preview…'), 400);
    return loadPreview().then(() => { if (window.openPreview !== openLater) return window.openPreview(...asked); }, () => UI.showToast('The preview didn\'t load. Check your connection and reload the page.'))
      .finally(() => clearTimeout(slow));
  };
  window.openPreview = openLater;

  // ---- Drawer ----

  $('drawer-close').innerHTML = ICONS.close;
  $('drawer-share').innerHTML = ICONS.link;
  $('drawer-close').addEventListener('click', () => drawer.close());

  // Light dismiss where closedby="any" isn't supported yet
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    drawer.addEventListener('click', (e) => {
      if (e.target !== drawer) return;
      const r = drawer.getBoundingClientRect();
      const inside = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
      if (!inside) drawer.close();
    });
  }

  drawer.addEventListener('close', () => {
    UI.live.stop();
    stopLive();
    drawerContent.innerHTML = '';
    state.p = null;
    writeHash();
  });

  let drawerItem = null;

  $('drawer-share').addEventListener('click', (e) => {
    if (!drawerItem) return;
    const url = location.href.split('#')[0] + hashFor(drawerItem.file);
    UI.copyText(url, e.currentTarget, 'Gallery link copied');
  });

  function modeTable(item) {
    return `<div class="mode-table">${UI.presentModes(item.modes).map((m) => {
      const d = item.modes[m];
      const flags = [d.hasFX && 'Canvas FX', d.hasGradient && 'Gradient', d.hasCSS && 'CSS', d.hasOverrides && 'Overrides'].filter(Boolean);
      return `<div class="mode-cell">
        <div class="mode-cell-sw" style="background:${UI.modeSwatch(d, m)}"></div>
        <div class="mode-cell-body">
          <span class="mode-cell-name">${m}</span>
          <span class="mode-cell-val">H ${Math.round(d.h)} · C ${(d.c / 1000).toFixed(3)} · L ${d.l}%</span>
          ${flags.length ? `<div class="mode-cell-flags">${flags.map((f) => `<span class="badge">${f}</span>`).join('')}</div>` : ''}
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  // ---- The live mock in the drawer ----

  // A theme's picture there is only what is seen until its mock is drawn, which takes its place.
  // It begins on the page that the picture shows (scripts/render-cards.js)
  const E = window.TDPEngine, G = window.TDPGradient, Surfaces = window.TDPSurfaces;
  let liveStage = null, liveHost = null, live = null; // live: { item, theme, mode }
  let liveTurn = 0;

  function liveLayers() {
    const m = live.theme[live.mode];
    return m.gradientEnabled ? E.gradientLayers(m, live.mode === 'light') : null;
  }
  function drawLive() {
    const m = live.theme[live.mode];
    liveStage.show({
      modeKey: live.mode,
      vars: E.themeVars(m, live.mode),
      customCSS: m.customCssEnabled !== false ? m.customCSS || '' : '',
      canvasScript: m.canvasEnabled && m.canvasScript && m.canvasScript.trim() ? m.canvasScript : null,
      gradient: liveLayers(),
      surfaces: Surfaces.css(m, live.mode),
      transparent: false,
    });
  }
  function stopLive() {
    liveTurn++;
    live = null;
    if (liveStage) liveStage.clear();
  }

  // What is picked in the mock's own Themes tab changes this copy of the theme
  async function pickLive(what) {
    if (!live) return;
    const mine = live, m = live.theme[live.mode];
    if (what.mode) { const b = drawerContent.querySelector(`#drawer-modes [data-mode="${what.mode}"]`); if (b) b.click(); }
    else if (what.theme) openDrawer(what.theme);
    else if (what.palette) { E.setBase(m, what.palette); liveStage.pushVars(E.themeVars(m, live.mode)); }
    else if (what.surfaces) { Object.assign(m, what.surfaces); liveStage.pushCss('theme-surfaces', Surfaces.css(m, live.mode)); }
    else if (what.gradientSettings) { Object.assign(m, what.gradientSettings); liveStage.pushCss('theme-gradient', G.css(liveLayers())); }
    else {
      try {
        const script = what.fx ? await UI.fetchCached(what.fx.importUrl, false) : '';
        if (live !== mine) return;
        // None in one of the two lists leaves the other alone
        if (what.none !== 'gradient') Object.assign(m, { canvasEnabled: !!script, canvasScript: script });
        if (what.none !== 'fx') m.gradientEnabled = false;
        if (what.gradient) Object.assign(m, G.fromPreset(what.gradient));
        drawLive();
      } catch (e) { liveStage.loadFailed(); }
    }
  }

  async function showLive(item, mode) {
    stopLive();
    // Somebody who wants less motion keeps the picture of an animated theme
    if (UI.reducedMotion.matches && item.modes[mode].hasFX) return;
    const mine = liveTurn;
    if (!liveHost) {
      liveHost = document.createElement('div');
      liveHost.className = 'viewport drawer-live';
    }
    drawerContent.querySelector('.drawer-visual').appendChild(liveHost);
    if (!liveStage) {
      liveStage = UI.mockStage(liveHost, { set hidden(on) { liveHost.classList.toggle('drawn', on); } }, 'A mock Open WebUI in this theme', {
        size: [1200, 750],
        designer: {
          catalog: () => catalog,
          now() {
            if (!live) return {};
            const m = live.theme[live.mode];
            return { ...E.lookNow(m, live.mode), h: m.h, c: m.c, l: m.l, theme: live.item.file, on: { fx: !!m.canvasEnabled, gradient: !!m.gradientEnabled }, gradientSettings: G.clean(m), surfaces: Surfaces.now(m) };
          },
          pick: pickLive,
        },
      });
    }
    let theme;
    try {
      theme = structuredClone(await UI.fetchCached(item.importUrl, true));
      await loadPreview();  // a direct link opens the drawer before the mock's scripts are here
      // Not while the drawer still slides in
      await Promise.allSettled(drawer.getAnimations().map((a) => a.finished));
    } catch (e) { return; } // the picture stays
    if (mine !== liveTurn || !theme[mode]) return;
    live = { item, theme, mode };
    const m = theme[mode], isScene = !!((m.canvasEnabled && m.canvasScript) || m.gradientEnabled);
    liveStage.start({ chat: isScene ? 'new' : 'default', collapsed: isScene });
    drawLive();
  }
  // Escape inside the mock closes the drawer, as beside it
  window.addEventListener('message', (e) => {
    if (e.data && e.data.__tdpPreview === true && e.data.kind === 'escape' && live && liveHost.querySelector('iframe')?.contentWindow === e.source) drawer.close();
  });

  function openDrawer(item) {
    const cat = state.category;
    stopLive();
    const name = UI.displayName(item);
    drawerItem = item;
    $('drawer-kind').textContent = KIND[cat];

    const meta = [];
    if (item.author) meta.push(`<span class="badge">${UI.esc(item.author)}</span>`);
    if (item.version) meta.push(`<span class="badge">v${UI.esc(item.version)}</span>`);
    const extra = cat === 'themes'
      ? UI.themeFeatures(item.modes).map((f) => `<span class="badge">${f}</span>`).join('')
      : cardMeta(item, cat);
    const modes = cat === 'themes' ? UI.presentModes(item.modes) : [];

    drawerContent.innerHTML = `
      <div class="drawer-visual">${visual(item, cat)}</div>
      <div class="drawer-body">
        <div>
          <h2 class="drawer-title" id="drawer-title">${UI.esc(name)}</h2>
          <div class="drawer-meta">${meta.join('')}${extra}</div>
        </div>
        ${modes.length > 1 ? `<div class="seg" id="drawer-modes" role="group" aria-label="Mode to preview">${modes.map((m, i) =>
          `<button type="button" data-mode="${m}" aria-pressed="${i === 0}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div>` : ''}
        ${says(item, cat) ? `<p class="drawer-desc">${UI.esc(says(item, cat))}</p>` : ''}
        <div class="drawer-actions">
          <button type="button" class="btn btn-primary" data-act="install">${ICONS.install}Install on my Open WebUI</button>
          ${PREVIEWABLE.includes(cat) ? `<button type="button" class="btn btn-ghost" data-act="preview">${ICONS.expand}Full-screen preview</button>` : ''}
          <button type="button" class="btn btn-ghost" data-act="copy">${ICONS.copy}Copy import link</button>
          ${STUDIO_PARAM[cat] ? `<a class="btn btn-ghost" href="../studio/#${STUDIO_PARAM[cat]}=${encodeURIComponent(item.file)}">Open in Studio</a>` : ''}
        </div>
        <p class="install-note" id="drawer-install-note"></p>
        <div class="drawer-section">
          <span class="drawer-label">Import link</span>
          <div class="url-field"><code tabindex="0" role="group" aria-label="Import link">${UI.esc(item.importUrl)}</code><button type="button" class="icon-btn" data-act="copy" aria-label="Copy the import link">${ICONS.copy}</button></div>
        </div>
        ${cat === 'themes' ? `<div class="drawer-section"><span class="drawer-label">Modes</span>${modeTable(item)}</div>` : ''}
        <div class="drawer-section">
          <span class="drawer-label">Or import it by hand</span>
          <ol class="howto">
            <li>Copy the import link above.</li>
            <li>In the designer, open the tab for this kind of preset (<b>Themes</b>, <b>Canvas FX</b> or <b>Gradient</b>) and click the upload icon in the gallery's toolbar. Bundles go in <b>Themes</b>.</li>
            <li>Paste the link and choose <b>Load URL</b>.</li>
          </ol>
        </div>
        <div class="drawer-section">
          <a class="text-link" href="${UI.esc(UI.sourceUrl(item))}" target="_blank" rel="noopener">${ICONS.github}View the file on GitHub</a>
        </div>
      </div>`;

    drawerContent.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.act === 'copy') UI.copyText(item.importUrl, b, 'Import link copied. Paste it in the designer\'s Import dialog.');
      else if (b.dataset.act === 'install') UI.installPreset(item, cat);
      else openPreview(item);
    }));
    renderInstallNote();

    const seg = $('drawer-modes');
    if (seg) {
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-mode]');
        if (!b) return;
        UI.setMiniMode(drawerContent.querySelector('[data-theme-thumb]'), item.modes[b.dataset.mode], b.dataset.mode);
        if (live && live.theme[b.dataset.mode]) { live.mode = b.dataset.mode; drawLive(); }
        else showLive(item, b.dataset.mode);
        seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      });
    }

    drawerContent.scrollTop = 0;
    if (!drawer.open) drawer.showModal();
    state.p = item.file;
    writeHash();

    if (cat === 'themes' && modes.length) showLive(item, modes[0]);
    UI.wireFxThumbs(drawerContent);
    const fx = drawerContent.querySelector('.thumb-fx[data-fx]');
    if (fx && !UI.reducedMotion.matches) UI.live.play(fx, fx.getAttribute('data-fx'));
  }

  // Paused on the page behind it, or anywhere else, a theme that moves goes back to its picture
  document.addEventListener('tdp-still', (e) => { if (e.detail && live && live.item.modes[live.mode].hasFX) stopLive(); });

  function renderInstallNote() {
    const note = $('drawer-install-note');
    if (!note) return;
    const t = UI.installTarget();
    note.innerHTML = t
      ? `Opens ${t.scope === 'instance' ? 'the instance designer' : 'your personal designer'} on <b>${UI.esc(UI.hostOf(t))}</b>. <button type="button" class="linklike" data-install-setup>Change</button>`
      : 'The first install asks for your Open WebUI address. <button type="button" class="linklike" data-install-setup>Enter it now</button>';
    note.querySelector('[data-install-setup]').addEventListener('click', () => UI.openInstallSetup());
  }
  document.addEventListener('tdp-install-target', renderInstallNote);

  // ---- Controls ----

  $('cats').addEventListener('click', (e) => {
    const b = e.target.closest('.cat');
    if (b) setCategory(b.dataset.category);
  });

  // Arrow keys move between the type tabs
  $('cats').addEventListener('keydown', (e) => {
    const tabs = [...document.querySelectorAll('.cat')];
    const i = tabs.findIndex((t) => t.dataset.category === state.category);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const next = tabs[to % tabs.length];
    next.focus();
    setCategory(next.dataset.category);
  });

  kinds.addEventListener('click', (e) => {
    const c = e.target.closest('.kind');
    if (!c) return;
    state.kind = c.dataset.kind;
    syncControls();
    render();
  });

  filter.addEventListener('change', () => {
    state.filter = filter.value;
    render();
  });

  sort.addEventListener('change', () => {
    state.sort = sort.value;
    render();
  });

  let searchTimer = null;
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = search.value.trim();
      render();
    }, 120);
  });

  $('clear-search').addEventListener('click', () => {
    state.q = '';
    state.kind = '';
    state.filter = 'all';
    syncControls();
    render();
    search.focus();
  });

  // Not a key alone: somebody who speaks to their computer would press it by accident (WCAG 2.1.4)
  const isMac = /Mac|iP/.test(navigator.platform);
  search.setAttribute('aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K');
  if ($('search-key')) $('search-key').textContent = isMac ? '⌘ K' : 'Ctrl K';
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'k' || !(isMac ? e.metaKey : e.ctrlKey) || e.shiftKey || e.altKey || document.querySelector('dialog[open], .preview-overlay.open')) return;
    e.preventDefault();
    search.focus();
    search.select();
  });

  window.addEventListener('hashchange', () => {
    readHash();
    if (catalog) drawKinds();
    syncControls();
    render();
    openFromHash();
  });

  function openFromHash() {
    if (!state.p) {
      if (drawer.open) drawer.close();
      return;
    }
    const item = (catalog[state.category] || []).find((x) => x.file === state.p);
    if (item) openDrawer(item);
  }

  // ---- Start ----

  readHash();
  syncControls();
  UI.loadCatalog()
    .then((c) => {
      catalog = c;
      CATEGORIES.forEach((k) => {
        const el = document.querySelector(`.cat-count[data-count="${k}"]`);
        if (el) el.textContent = (c[k] || []).length;
      });
      drawKinds();
      render();
      openFromHash();
      // First the pictures in view, then the preview, then all other pictures
      const inView = [...grid.querySelectorAll('img')].filter((img) => img.getBoundingClientRect().top < innerHeight && !img.complete);
      Promise.all(inView.map((img) => new Promise((done) => { img.addEventListener('load', done); img.addEventListener('error', done); setTimeout(done, 5000); })))
        .then(loadPreview).catch(() => {}).then(fetchPictures);
    })
    .catch(() => {
      $('loading').innerHTML = '<p>The preset list didn\'t load. Check your connection and reload the page.</p>';
    });
})();
