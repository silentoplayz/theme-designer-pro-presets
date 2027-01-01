/* Theme Designer Pro site: preset gallery.
   URL state lives in the hash, in the same format as v1 so old links work:
   #category?q=search&kind=value&filter=value&sort=value&view=value&p=file
   There, category is the tab, kind a category of themes, such as Calm, and view the mode
   that the themes' pictures show: light or both, and Dark without it */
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

  const state = { category: 'themes', q: '', kind: '', filter: 'all', sort: 'name-asc', view: 'dark', p: null };
  let catalog = null;
  let visible = [];

  const grid = $('grid');
  const search = $('search');
  const sort = $('sort');
  const filter = $('filter');
  const kinds = $('kinds');
  const view = $('view');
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
    state.view = ['light', 'both'].includes(params.get('view')) ? params.get('view') : 'dark';
    state.p = params.get('p');
  }

  function hashFor(p) {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.kind) params.set('kind', state.kind);
    if (state.filter !== 'all') params.set('filter', state.filter);
    if (state.sort !== 'name-asc') params.set('sort', state.sort);
    if (state.view !== 'dark') params.set('view', state.view);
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
        const view = o.view || 'dark', both = view === 'both' && item.modes.dark && item.modes.light;
        const first = both ? 'dark' : item.modes[view] ? view : UI.presentModes(item.modes)[0] || 'dark';
        return `<div class="thumb${both ? ' is-both' : ''}" data-theme-thumb>${item.modes[first] ? UI.miniHTML(item.modes[first], first) : ''}${both ? UI.miniHTML(item.modes.light, 'light') : ''}</div>`;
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

  const MODES = { dark: 'Dark', light: 'Light' };
  function modeDots(item) {
    const modes = UI.presentModes(item.modes);
    if (modes.length < 2) return '';
    return `<span class="mode-dots" role="group" aria-label="Mode to preview">${modes.map((m) =>
      `<button type="button" class="mode-dot" data-mode="${m}" aria-pressed="${m === state.view}" title="${MODES[m]}" aria-label="${MODES[m]}"><i style="background:${UI.modeSwatch(item.modes[m], m)}"></i></button>`
    ).join('')}</span>`;
  }

  function cardMeta(item, category) {
    const badges = (list) => list.map((t) => `<span class="badge">${UI.esc(t)}</span>`).join('');
    if (category === 'themes') return badges([item.category, ...UI.themeFeatures(item.modes), item.version && 'v' + item.version].filter(Boolean));
    if (category === 'canvasFx') return badges((item.category ? [item.category] : []).concat(UI.fxTags(item)));
    if (category === 'gradients') {
      const type = item.type || 'linear';
      return badges([type[0].toUpperCase() + type.slice(1), MODE_NAMES[item.mode], item.animated && 'Animated'].filter(Boolean));
    }
    const parts = category === 'bundles' && bundleParts(item);
    return parts ? badges([`${countOf(parts)} presets`]) : '';
  }

  const says = (item, category) => item.description || (category === 'bundles' && (bundleParts(item) || {}).says) || '';

  function card(item, category, i) {
    const name = UI.displayName(item);
    return `<article class="card" data-i="${i}">
      <button type="button" class="card-open" aria-label="Details for ${UI.esc(name)}"></button>
      ${visual(item, category, { view: state.view })}
      <div class="card-actions">
        <button type="button" class="icon-btn" data-act="install" aria-label="Install ${UI.esc(name)} on your Open WebUI" title="Install on my Open WebUI">${ICONS.install}</button>
        <button type="button" class="icon-btn" data-act="copy" aria-label="Copy the import link for ${UI.esc(name)}" title="Copy import link">${ICONS.copy}</button>
        ${PREVIEWABLE.includes(category) ? `<button type="button" class="icon-btn" data-act="preview" aria-label="Full-screen preview of ${UI.esc(name)}" title="Full-screen preview">${ICONS.expand}</button>` : ''}
      </div>
      <div class="card-body">
        <h2 class="card-title">${UI.esc(name)}</h2>
        ${category === 'themes' ? modeDots(item) : ''}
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
    view.classList.toggle('hidden', state.category !== 'themes');
    view.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
    if (catalog && state.category === 'themes') countFilters();
    search.placeholder = 'Search ' + NOUNS[state.category][1];
  }

  // The pictures come beforehand, so that another category has its own at once. Those in Light
  // only for somebody who looks at them
  const pictures = new Map();
  function fetchPictures(mode) {
    const cards = mode === 'light' ? catalog.themes.map((t) => (t.modes.light || {}).card) : [...catalog.themes.map((t) => (t.modes[UI.presentModes(t.modes)[0]] || {}).card), ...catalog.canvasFx.map((x) => x.card)];
    const waiting = cards.filter((file) => file && !pictures.has(file));
    const next = () => {
      if (!waiting.length) return;
      const file = waiting.shift(), pic = new Image();
      pictures.set(file, pic);
      pic.onload = pic.onerror = next;
      pic.src = '../cards/' + file;
    };
    for (let i = 0; i < 6; i++) next();
  }

  function render() {
    if (!catalog) return;
    UI.live.stop();
    sleep();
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
      sleep();
      wear(cardEl, item, dot.dataset.mode).then(() => { if (cardEl.matches(':hover')) wake(cardEl); });
      return;
    }
    const act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'copy') UI.copyText(item.importUrl, act, 'Import link copied. Paste it in the designer\'s Import dialog.');
      if (act.dataset.act === 'preview') openPreview(item, modeOn(cardEl));
      if (act.dataset.act === 'install') UI.installPreset(item, state.category);
      return;
    }
    if (e.target.closest('.thumb-play')) return;
    openDrawer(item);
  });

  function openPreview(item, mode, category = state.category, list = visible) {
    if (drawer.open) drawer.close();
    UI.live.stop();
    sleep();
    window.openPreview(item, category, list, mode);
  }

  // ---- Dark and Light on the cards ----

  const modeOn = (cardEl) => { const mini = cardEl.querySelector('.thumb > .mini'); return mini ? mini.dataset.mode : 'dark'; };

  // The picture that is there stays until the new one can take its place
  function wear(cardEl, item, view) {
    const thumb = cardEl.querySelector('[data-theme-thumb]'), turn = thumb.turn = (thumb.turn || 0) + 1;
    const made = Object.assign(document.createElement('div'), { innerHTML: visual(item, 'themes', { view }) }).firstElementChild;
    const pics = [...made.querySelectorAll('.mini-pic')];
    cardEl.querySelectorAll('.mode-dot').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.mode === view)));
    return Promise.all(pics.map((pic) => pic.decode().catch(() => { if (!pic.naturalWidth) { pic.parentElement.classList.remove('has-pic'); pic.remove(); } }))).then(() => {
      if (turn !== thumb.turn) return;
      thumb.querySelectorAll(':scope > .mini').forEach((mini) => mini.remove());
      thumb.prepend(...made.children);
      thumb.classList.toggle('is-both', made.classList.contains('is-both'));
    });
  }

  // Those in view change together, and the others after them
  async function setView(next) {
    if (next === state.view) return;
    state.view = next;
    sleep();
    syncControls();
    writeHash();
    const all = [...grid.querySelectorAll('.card')], isSeen = (c) => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    const seen = all.filter(isSeen), first = [];
    if (next !== 'dark') for (const c of seen) { const { card } = visible[c.dataset.i].modes.light || {}; if (card) { const pic = new Image(); pic.src = '../cards/' + card; first.push(pic.decode().catch(() => {})); } }
    await Promise.race([Promise.all(first), new Promise((go) => setTimeout(go, 3000))]);
    if (state.view !== next || !all[0] || !all[0].isConnected) return;
    for (const c of all) wear(c, visible[c.dataset.i], next);
    if (next !== 'dark') fetchPictures('light');
  }
  view.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });

  // With both on a card, the line between them follows the pointer
  grid.addEventListener('pointermove', (e) => {
    const thumb = e.target.closest('.card')?.querySelector('.thumb.is-both');
    if (!thumb) return;
    const { left, width } = thumb.getBoundingClientRect();
    thumb.style.setProperty('--at', `${Math.max(0, Math.min(100, (e.clientX - left) / width * 100)).toFixed(1)}%`);
  }, { passive: true });
  grid.addEventListener('pointerout', (e) => {
    const c = e.target.closest('.card');
    if (c && !c.contains(e.relatedTarget)) { const thumb = c.querySelector('.thumb.is-both'); if (thumb) thumb.style.removeProperty('--at'); }
  });

  // ---- A theme's card comes alive ----

  // Under the pointer or the focus, a theme with an animation goes on from its picture in the
  // real mock, one at a time
  // A start page's widgets are not in its picture either (scripts/render-cards.js)
  const PICTURED = '\n[data-widgets] > :not([data-id="greeting"], [data-id="composer"]) { visibility: hidden; }';
  // As large as the window in which its picture was taken
  const sizeOf = (item) => item && item.wide ? [1600, 1000] : [1200, 750];
  let cardItem = null, cardHost = null, cardStage = null, cardTurn = 0, cardTimer = null, awake = null;
  function sleep() {
    cardTurn++;
    clearTimeout(cardTimer);
    awake = null;
    if (cardStage) cardStage.clear();
  }
  function wake(cardEl) {
    if (awake === cardEl) return;
    sleep();
    const item = visible[cardEl.dataset.i], mode = modeOn(cardEl), thumb = cardEl.querySelector('[data-theme-thumb]');
    if (state.category !== 'themes' || !item || !thumb || thumb.classList.contains('is-both') || !item.modes[mode].hasFX || !UI.supportsFx || UI.reducedMotion.matches) return;
    awake = cardEl;
    const turn = cardTurn;
    cardTimer = setTimeout(async () => {
      let theme;
      try { [theme] = await Promise.all([UI.fetchCached(item.importUrl, true), loadPreview()]); } catch (e) { return; }  // the picture stays
      if (turn !== cardTurn || !theme[mode] || !thumb.isConnected) return;
      if (!cardHost) {
        cardHost = Object.assign(document.createElement('div'), { className: 'viewport card-live', inert: true });
        cardHost.setAttribute('aria-hidden', 'true');
      }
      thumb.append(cardHost);
      cardItem = item;
      cardStage = cardStage || UI.mockStage(cardHost, { set hidden(on) { cardHost.classList.toggle('drawn', on); } }, 'A mock Open WebUI in this theme', { scene: true, size: () => sizeOf(cardItem) });
      cardStage.start({ chat: 'new', collapsed: true });
      const mock = mockOf(theme[mode], mode);
      cardStage.show({ ...mock, customCSS: mock.customCSS + PICTURED });
    }, 220);
  }
  grid.addEventListener('pointerover', (e) => { const c = e.target.closest('.card'); if (c && e.pointerType === 'mouse') wake(c); });
  grid.addEventListener('pointerleave', sleep);
  grid.addEventListener('focusin', (e) => { const c = e.target.closest('.card'); if (c && e.target.matches(':focus-visible')) wake(c); });
  grid.addEventListener('focusout', (e) => { if (!grid.contains(e.relatedTarget) && awake && !awake.matches(':hover')) sleep(); });
  document.addEventListener('tdp-still', (e) => { if (e.detail) sleep(); });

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
    // The page goes on from the card of the last one that was open
    const last = grid.querySelector(`.card[data-i="${drawerAt}"]`);
    if (!last || !hasStepped || overlay.classList.contains('open')) return;
    const { top, bottom } = last.getBoundingClientRect();
    last.querySelector('.card-open').focus({ preventScroll: true });
    if (top < 140 || bottom > innerHeight) last.scrollIntoView({ block: 'center', behavior: 'instant' });
  });

  let drawerItem = null;

  // ---- Back and forward in the drawer ----

  // Through what the gallery shows, as it is searched, filtered and sorted. The last is followed by the first
  let drawerAt = -1, hasStepped = false;
  const neighbor = (by) => visible[(drawerAt + by + visible.length) % visible.length];
  const modeNow = () => drawerContent.querySelector('#drawer-modes [aria-pressed="true"]')?.dataset.mode;
  function showPlace(item) {
    const at = visible.indexOf(item);
    hasStepped = drawer.open;
    // One picked in the mock's Themes tab may not be in the list. The place in it stays
    if (at >= 0 || !drawer.open) drawerAt = at;
    const canStep = drawerAt >= 0 && visible.length > 1;
    $('drawer-steps').hidden = !canStep;
    $('drawer-place').textContent = canStep ? `${drawerAt + 1} of ${visible.length}` : '';
    $('drawer-said').textContent = hasStepped ? [UI.displayName(item), $('drawer-place').textContent].filter(Boolean).join(', ') : '';
    if (canStep) for (const b of $('drawer-steps').children) {
      const next = neighbor(Number(b.dataset.by));
      b.title = `${b.dataset.by < 0 ? 'Previous' : 'Next'}: ${UI.displayName(next)}`;
      b.setAttribute('aria-label', b.title);
    }
  }
  // Themes keep the mode that was picked
  function stepDrawer(by) {
    if (!$('drawer-steps').hidden) openDrawer(neighbor(by), modeNow());
  }
  $('drawer-steps').addEventListener('click', (e) => {
    const b = e.target.closest('[data-by]');
    if (b) stepDrawer(Number(b.dataset.by));
  });
  drawer.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    // In the import link the arrow keys move the text
    if (!by || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest('input, code') || e.target.closest('dialog') !== drawer) return;
    e.preventDefault();
    stepDrawer(by);
  });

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

  const layersOf = (m, mode) => (m.gradientEnabled ? E.gradientLayers(m, mode === 'light') : null);
  // What a mock is told to show a theme's mode
  const mockOf = (m, mode) => ({
    modeKey: mode,
    vars: E.themeVars(m, mode),
    customCSS: m.customCssEnabled !== false ? m.customCSS || '' : '',
    canvasScript: m.canvasEnabled && m.canvasScript && m.canvasScript.trim() ? m.canvasScript : null,
    gradient: layersOf(m, mode),
    surfaces: Surfaces.css(m, mode),
    transparent: false,
  });
  const drawLive = () => liveStage.show(mockOf(live.theme[live.mode], live.mode));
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
    else if (what.theme) openDrawer(what.theme, live.mode);
    else if (what.palette) { E.setBase(m, what.palette); liveStage.pushVars(E.themeVars(m, live.mode)); }
    else if (what.surfaces) { Object.assign(m, what.surfaces); liveStage.pushCss('theme-surfaces', Surfaces.css(m, live.mode)); }
    else if (what.gradientSettings) { Object.assign(m, what.gradientSettings); liveStage.pushCss('theme-gradient', G.css(layersOf(m, live.mode))); }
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

  // Quick presses skip those in between
  const settle = () => new Promise((done) => setTimeout(done, hasStepped ? 250 : 0));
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
        scene: true,
        size: () => sizeOf(drawerItem),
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
    await settle();
    if (mine !== liveTurn) return;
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
  // Escape and the arrow keys do the same inside the mock as beside it
  window.addEventListener('message', (e) => {
    if (!e.data || e.data.__tdpPreview !== true || !live || liveHost.querySelector('iframe')?.contentWindow !== e.source) return;
    if (e.data.kind === 'escape') drawer.close();
    if (e.data.kind === 'step') stepDrawer(e.data.by === -1 ? -1 : 1);
  });

  function openDrawer(item, mode = state.view) {
    const cat = state.category;
    stopLive();
    sleep();
    UI.live.stop();
    const name = UI.displayName(item);
    drawerItem = item;
    $('drawer-kind').textContent = KIND[cat];
    showPlace(item);

    const meta = [];
    if (item.author) meta.push(`<span class="badge">${UI.esc(item.author)}</span>`);
    if (item.version) meta.push(`<span class="badge">v${UI.esc(item.version)}</span>`);
    const extra = cat === 'themes'
      ? UI.themeFeatures(item.modes).map((f) => `<span class="badge">${f}</span>`).join('')
      : cardMeta(item, cat);
    const modes = cat === 'themes' ? UI.presentModes(item.modes) : [];
    const start = modes.includes(mode) ? mode : modes[0];

    drawerContent.innerHTML = `
      <div class="drawer-visual">${visual(item, cat, { view: start })}</div>
      <div class="drawer-body">
        <div>
          <h2 class="drawer-title" id="drawer-title">${UI.esc(name)}</h2>
          <div class="drawer-meta">${meta.join('')}${extra}</div>
        </div>
        ${modes.length > 1 ? `<div class="seg" id="drawer-modes" role="group" aria-label="Mode to preview">${modes.map((m) =>
          `<button type="button" data-mode="${m}" aria-pressed="${m === start}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div>` : ''}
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
      else openPreview(item, modeNow());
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
    // The arrow keys work from the start, without a ring around the first button
    if (!drawer.open) { UI.holdPage(); drawer.showModal(); drawer.focus(); }
    state.p = item.file;
    writeHash();

    if (cat === 'themes' && modes.length) showLive(item, start);
    UI.wireFxThumbs(drawerContent);
    const fx = drawerContent.querySelector('.thumb-fx[data-fx]');
    if (fx && !UI.reducedMotion.matches) settle().then(() => { if (fx.isConnected) UI.live.play(fx, fx.getAttribute('data-fx')); });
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

  // ---- The featured theme ----

  // Another one on each visit. Its animation runs behind the top of the page, as large as that
  const stage = $('stage'), feature = $('feature'), root = $('world'), World = window.TDPWorld;
  const world = World.create(root, [stage]);
  const FEATURED = 'tdp-gallery-featured';
  let featured = null, featureTurn = 0;
  new ResizeObserver(() => { root.style.height = `${Math.ceil(stage.getBoundingClientRect().bottom + scrollY)}px`; }).observe(stage);

  // world.js looks at how strong the scene is here whenever the window changes
  const setWorld = (strength) => { stage.dataset.world = strength; window.dispatchEvent(new Event('resize')); };
  // Behind the preview or the details nobody sees it, so it rests
  const overlay = $('preview-overlay');
  const restWorld = () => setWorld(drawer.open || overlay.classList.contains('open') ? '0' : '4');
  new MutationObserver(restWorld).observe(overlay, { attributeFilter: ['class'] });
  new MutationObserver(restWorld).observe(drawer, { attributeFilter: ['open'] });
  // A page that was opened in a tab behind this one has not begun yet
  document.addEventListener('visibilitychange', () => { if (!document.hidden && stage.dataset.world !== '0') setWorld(stage.dataset.world === '4' ? '3.9' : '4'); });

  // How colorful a picture is. A bright one counts half, for world.js turns it down behind white words
  const brush = Object.assign(document.createElement('canvas'), { width: 16, height: 10 }).getContext('2d', { willReadFrequently: true });
  async function colorOf(theme) {
    const pic = new Image();
    pic.src = '../cards/' + theme.modes.dark.card;
    try { await pic.decode(); } catch (e) { return 0; }
    brush.drawImage(pic, 0, 0, 16, 10);
    const { data } = brush.getImageData(0, 0, 16, 10);
    let sum = 0, light = 0;
    for (let i = 0; i < data.length; i += 4) {
      const most = Math.max(data[i], data[i + 1], data[i + 2]), least = Math.min(data[i], data[i + 1], data[i + 2]);
      sum += most - least;
      light += most + least;
    }
    return light / data.length * 4 > 270 ? sum / 2 : sum;
  }

  // The most colorful of three by chance, and none of the last ones
  // The next one is chosen and fetched ahead (Home does it too), so that it is there at once
  async function pickFeatured() {
    const ahead = UI.aheadTheme(), item = ahead && catalog.themes.find((t) => t.file === ahead.file && t !== featured);
    UI.aheadTheme(null);
    return item || drawFeatured();
  }
  async function chooseAhead() {
    const item = await drawFeatured();
    if (item) UI.aheadTheme({ file: item.file, url: item.importUrl, card: item.modes.dark.card });
    UI.fetchAhead();
  }

  async function drawFeatured() {
    let last = [];
    try { last = JSON.parse(localStorage.getItem(FEATURED)) || []; } catch (e) {}
    const list = catalog.themes.filter((t) => t.modes.dark && t.modes.dark.hasFX && t.modes.dark.card && !last.includes(t.file) && t !== featured);
    const some = [];
    while (some.length < 3 && list.length) some.push(...list.splice(Math.floor(Math.random() * list.length), 1));
    const colors = await Promise.all(some.map(colorOf)), best = some[colors.indexOf(Math.max(...colors))];
    if (best) try { localStorage.setItem(FEATURED, JSON.stringify([best.file, ...last].slice(0, 12))); } catch (e) {}
    return best;
  }

  async function showFeatured(from) {
    const turn = ++featureTurn;
    feature.setAttribute('aria-busy', 'true');
    let item, scene = null;
    // One that this browser can't draw makes room for another
    for (let i = 0; i < 4 && !scene; i++) {
      item = await pickFeatured() || item;
      if (!item) break;
      const m = (await UI.fetchCached(item.importUrl, true).catch(() => ({}))).dark;
      if (!m) break;  // without a connection its words and pictures are here all the same
      const script = m.canvasEnabled && (m.canvasScript || '').trim() ? m.canvasScript : null;
      if (script && ((/webgpu/i.test(script) && !navigator.gpu) || (/webgl/i.test(script) && !UI.hasWebGL))) continue;
      scene = { mode: m, vars: E.themeVars(m, 'dark'), script, gradient: layersOf(m, 'dark'), key: item.file, picture: '../cards/' + item.modes.dark.card };
    }
    if (turn !== featureTurn || !item) return;
    if (scene) {
      root.style.setProperty('--still', `url('${document.body.dataset.root}cards/${item.modes.dark.card}')`);
      await world.show(scene, from);
    }
    if (turn !== featureTurn) return;
    featured = item;
    const hue = scene && World.hueOf(scene.mode.accent);
    stage.style.setProperty('--ah', String(hue ?? item.modes.dark.h ?? 265));
    $('feature-name').textContent = UI.displayName(item).replace(/^ASCII | \(.*\)$/g, '');
    $('feature-says').textContent = (item.description || '').split(/(?<=[.!?]) |; /)[0].replace(/[^.!?]$/, '$&.');
    $('feature-modes').innerHTML = UI.presentModes(item.modes).map((m) => `<button type="button" data-mode="${m}" aria-label="Preview ${UI.esc(UI.displayName(item))} in ${MODES[m]}"><img src="../cards/${UI.esc(item.modes[m].card || '')}" alt="" width="720" height="450"><span>${MODES[m]}</span></button>`).join('');
    feature.classList.add('is-in');
    feature.setAttribute('aria-busy', 'false');
    if (from) UI.say(`Featured theme: ${UI.displayName(item)}`);
    setTimeout(() => { if (turn === featureTurn) chooseAhead(); }, 1500);
  }

  $('feature-preview').innerHTML = ICONS.expand + 'Preview';
  $('feature-install').innerHTML = ICONS.install + 'Install';
  $('feature-preview').addEventListener('click', () => openPreview(featured, 'dark', 'themes', catalog.themes));
  $('feature-modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openPreview(featured, b.dataset.mode, 'themes', catalog.themes); });
  $('feature-install').addEventListener('click', () => UI.installPreset(featured, 'themes'));
  $('feature-next').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    showFeatured({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  });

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
      showFeatured();
      // First the pictures in view, then the preview, then all other pictures
      const inView = [...grid.querySelectorAll('img')].filter((img) => img.getBoundingClientRect().top < innerHeight && !img.complete);
      Promise.all(inView.map((img) => new Promise((done) => { img.addEventListener('load', done); img.addEventListener('error', done); setTimeout(done, 5000); })))
        .then(loadPreview).catch(() => {}).then(() => { fetchPictures(); if (state.view !== 'dark') fetchPictures('light'); });
    })
    .catch(() => {
      $('loading').innerHTML = '<p>The preset list didn\'t load. Check your connection and reload the page.</p>';
    });
})();
