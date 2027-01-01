/* Theme Designer Pro site: pieces shared by the home page and the gallery.
   Needs engine.js loaded first (window.TDPEngine). */
(function () {
  'use strict';

  const ROOT = document.body.getAttribute('data-root') || './';
  const REPO = 'https://github.com/silentoplayz/theme-designer-pro-presets';
  const RAW = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/';
  // The modes Open WebUI has
  const MODE_ORDER = ['dark', 'light'];
  // Less motion: the visitor's system asks for it, or they pressed Pause animations on the page
  const STILL_KEY = 'tdp-still';
  const systemStill = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isStill = false;
  try { isStill = localStorage.getItem(STILL_KEY) === '1'; } catch (e) {}
  const reducedMotion = { get matches() { return systemStill.matches || isStill; } };
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  const ICONS = {
    play: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    copy: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
    check: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    expand: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    close: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    install: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    link: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    github: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>',
    arrow: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function titleCase(file) {
    return String(file || '')
      .replace(/\.(json|css|js)$/i, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function displayName(item) {
    return item.name || titleCase(item.file);
  }

  // Stable small numbers from a string, for each script's idle art
  function hashNum(str, salt) {
    let h = 2166136261 ^ (salt || 0);
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function sourceUrl(item) {
    const path = String(item.importUrl || '').replace(RAW, '');
    return `${REPO}/blob/main/${path}`;
  }

  async function loadCatalog() {
    // Asks the server each time whether it changed. GitHub Pages lets a browser keep it for ten
    // minutes, and an old list beside a new page lacks themes and what the page expects of it
    const res = await fetch(ROOT + 'catalog.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  // ---- Copying ----

  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    // Behind an open dialog nobody would see or hear it
    const dialogs = document.querySelectorAll('dialog[open]'), home = dialogs[dialogs.length - 1] || document.body;
    toast.textContent = '';
    if (toast.parentNode !== home) home.appendChild(toast);
    clearTimeout(toastTimer);
    // A screen reader says what changes in it, so it has to be there first
    setTimeout(() => {
      toast.innerHTML = ICONS.check + '<span></span>';
      toast.querySelector('span').textContent = msg;
      toast.classList.add('show');
    }, 60);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  // For a screen reader only. Said out of an element that was there before
  const said = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'sr-only' }));
  said.setAttribute('role', 'status');
  function say(words) { said.textContent = words; }

  async function copyText(text, btn, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      ta.remove();
    }
    if (btn) {
      btn.classList.add('is-done');
      clearTimeout(btn._doneTimer);
      btn._doneTimer = setTimeout(() => btn.classList.remove('is-done'), 1800);
    }
    showToast(msg || 'Copied');
  }

  // ---- Theme visuals ----

  function presentModes(modes) {
    return MODE_ORDER.filter((m) => modes && modes[m]);
  }

  function varsStyle(vars) {
    return Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
  }

  function modeSwatch(mode, modeKey) {
    const vars = window.TDPEngine.themeVars(mode, modeKey);
    return vars[modeKey === 'light' ? '--color-gray-100' : '--color-gray-900'];
  }

  // A small Open WebUI drawn with the theme's own ramp, and over it the theme's
  // picture, once it is there (scripts/render-cards.js)
  function miniHTML(mode, modeKey) {
    const vars = window.TDPEngine.themeVars(mode, modeKey);
    // A theme with a moving background gets a glow in its hue, as a hint of it
    const fx = mode && (mode.hasFX || mode.hasGradient);
    const glow = fx ? `--mh:${Math.round(mode.h || 0)};` : '';
    // One with colors of its own can be dark in Light, so its page isn't white
    const own = mode && mode.overrides && mode.overrides['--color-gray-50'];
    // With a picture, the sketch is only for one that doesn't load: seen for a moment before it, it flickers
    return `<div class="mini${fx ? ' has-fx' : ''}${own ? ' has-own' : ''}${mode && mode.card ? ' has-pic' : ''}" data-mode="${modeKey}" style="${esc(glow + varsStyle(vars))}" aria-hidden="true">
      <div class="mini-side"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="mini-main">
        <div class="mini-bubble"></div>
        <div class="mini-lines"><i></i><i></i><i></i></div>
        <div class="mini-code"></div>
        <div class="mini-input"></div>
      </div>
      ${mode && mode.card ? `<img class="mini-pic" src="${esc(ROOT + 'cards/' + mode.card)}" alt="" width="720" height="450" decoding="sync">` : ''}
    </div>`;
  }

  function setMiniMode(thumb, mode, modeKey) {
    const tmp = document.createElement('div');
    tmp.innerHTML = miniHTML(mode, modeKey);
    const mini = tmp.firstElementChild, pic = mini.querySelector('.mini-pic');
    const swap = () => {
      if (thumb.nextMini !== mini) return;  // another mode was picked meanwhile
      const old = thumb.querySelector('.mini');
      if (old) old.replaceWith(mini);
      else thumb.prepend(mini);
    };
    thumb.nextMini = mini;
    // The picture before it stays until this one is here
    if (pic && !pic.complete) pic.decode().then(swap, swap);
    else swap();
  }
  document.addEventListener('error', (e) => {
    if (!(e.target instanceof HTMLImageElement) || !e.target.matches('.mini-pic, .fx-pic')) return;
    e.target.parentElement.classList.remove('has-pic');
    e.target.remove();
  }, true);

  function themeFeatures(modes) {
    const out = new Set();
    presentModes(modes).forEach((m) => {
      const d = modes[m];
      if (d.hasFX) out.add('Canvas FX');
      if (d.hasGradient) out.add('Gradient');
      if (d.hasCSS) out.add('Custom CSS');
      if (d.hasOverrides) out.add('Overrides');
    });
    return [...out];
  }

  // ---- Gradient visuals ----

  function gradientStyle(g) {
    const layers = window.TDPEngine.gradientLayers(g);
    if (!layers) return 'background:linear-gradient(135deg,#27272a,#18181b)';
    let s = `background-image:${layers.backgroundImage};`;
    if (layers.background) s += `background-color:${layers.background};`;
    if (layers.animated) s += `animation:${layers.timing};`;
    return s;
  }

  // ---- Canvas FX visuals ----

  function fxArtStyle(name) {
    const a = hashNum(name, 1), b = hashNum(name, 7);
    const h1 = a % 360;
    const h2 = (h1 + 60 + (b % 140)) % 360;
    return `--h1:${h1};--h2:${h2};--x1:${15 + (a >> 9) % 40}%;--y1:${10 + (a >> 15) % 50}%;--x2:${55 + (b >> 9) % 35}%;--y2:${45 + (b >> 15) % 50}%`;
  }

  function fxTags(item) {
    const f = (item.file || '').toLowerCase();
    const tags = [];
    if (/webgpu/.test(f)) tags.push('WebGPU');
    else if (/webgl/.test(f) || /\(webgl\)/i.test(item.name || '')) tags.push('WebGL');
    if (item.reactsToAI) tags.push('Reacts to the AI');
    if (/^context_/.test(f)) tags.push('Reacts to chat');
    if (item.followsTheme) tags.push('Follows theme');
    if (/^(tap_|touch_)|bubble_pop/.test(f)) tags.push('Interactive');
    return tags;
  }

  const scriptCache = new Map();
  function fetchScript(url) {
    if (!scriptCache.has(url)) {
      scriptCache.set(url, fetch(url).then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).catch((e) => { scriptCache.delete(url); throw e; }));
    }
    return scriptCache.get(url);
  }

  // The Docs page has no previews, so no engine either
  const supportsFx = !!window.TDPEngine && window.TDPEngine.supportsFx;

  // One script plays at a time across the page
  const live = {
    thumb: null,
    token: 0,
    async play(thumb, url) {
      if (!supportsFx || this.thumb === thumb) return;
      this.stop();
      const token = ++this.token;
      this.thumb = thumb;
      thumb.classList.add('is-loading');
      try {
        const script = await fetchScript(url);
        if (token !== this.token) return;
        // As large as its picture was taken, made smaller, so that it goes on from what is seen there
        const { mountEngineFrame, cardScene, CARD_SIZE, WIDE_SIZE } = window.TDPEngine, { hue, strength, middle, wide } = thumb.dataset, size = wide === 'true' ? WIDE_SIZE : CARD_SIZE;
        const frame = mountEngineFrame(thumb, script, hue ? cardScene({ hue: Number(hue), strength: Number(strength), middle: middle === 'true' }) : null);
        if (hue) frame.style.cssText = `width:${size.width}px;height:${size.height}px;transform-origin:0 0;transform:scale(${thumb.clientWidth / size.width})`;
        thumb.classList.add('is-live');
        setPlayLabel(thumb, true);
      } catch (e) {
        if (token === this.token) this.thumb = null;
      } finally {
        thumb.classList.remove('is-loading');
      }
    },
    stop(thumb) {
      if (thumb && thumb !== this.thumb) return;
      this.token++;
      if (this.thumb) {
        const f = this.thumb.querySelector('iframe');
        if (f) f.remove();
        this.thumb.classList.remove('is-live');
        setPlayLabel(this.thumb, false);
      }
      this.thumb = null;
    },
  };

  function setPlayLabel(thumb, playing) {
    const b = thumb.querySelector('.thumb-play');
    if (!b) return;
    const label = playing ? 'Stop' : 'Play';
    b.innerHTML = (playing ? ICONS.pause : ICONS.play) + `<span>${label}</span>`;
    b.setAttribute('aria-label', `${label} ${b.dataset.name}`);
  }

  const hasWebGL = (() => {
    try { return !!new OffscreenCanvas(1, 1).getContext('webgl'); } catch (e) { return false; }
  })();

  // A script this browser can't run gets a note instead of a black box
  function fxBlocked(item) {
    const f = (item.file || '').toLowerCase();
    if (/webgpu/.test(f) && !navigator.gpu) return 'Needs WebGPU';
    if (/webgl/.test(f) && !hasWebGL) return 'Needs WebGL';
    return '';
  }

  function fxThumbHTML(item, extraClass) {
    const blocked = fxBlocked(item);
    // Its picture. Without one, some colors made from its name
    const pic = item.card ? `<img class="fx-pic" src="${esc(ROOT + 'cards/' + item.card)}" alt="" width="720" height="450" decoding="sync">` : '';
    if (blocked) {
      return `<div class="thumb thumb-fx ${pic && 'has-pic'} ${extraClass || ''}" style="${fxArtStyle(item.name || item.file)}">${pic}
        <span class="thumb-play thumb-note">${blocked}</span>
      </div>`;
    }
    const scene = pic ? ` data-hue="${Number(item.hue)}" data-strength="${Number(item.strength)}" data-middle="${!!item.middle}" data-wide="${!!item.wide}"` : '';
    return `<div class="thumb thumb-fx ${pic && 'has-pic'} ${extraClass || ''}" style="${fxArtStyle(item.name || item.file)}" data-fx="${esc(item.importUrl)}"${scene}>${pic}
      ${supportsFx ? `<button type="button" class="thumb-play" data-name="${esc(displayName(item))}" aria-label="Play ${esc(displayName(item))}">${ICONS.play}<span>Play</span></button>` : ''}
    </div>`;
  }

  // Wire every Canvas FX thumbnail inside root: hover plays on a mouse,
  // the button plays and stops on touch and keyboard.
  function wireFxThumbs(root) {
    if (!supportsFx) return;
    root.querySelectorAll('.thumb-fx[data-fx]').forEach((thumb) => {
      if (thumb._wired) return;
      thumb._wired = true;
      const url = thumb.getAttribute('data-fx');
      const host = thumb.closest('.card, .fx-tile') || thumb;
      let timer = null;
      if (canHover.matches) {
        host.addEventListener('pointerenter', () => {
          clearTimeout(timer);
          timer = setTimeout(() => live.play(thumb, url), 180);
        });
        host.addEventListener('pointerleave', () => {
          clearTimeout(timer);
          live.stop(thumb);
        });
      }
      const btn = thumb.querySelector('.thumb-play');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (live.thumb === thumb) live.stop(thumb);
          else live.play(thumb, url);
        });
      }
    });
  }

  // ---- Looks of the Surfaces ----

  // A sidebar, a menu and the message box over a picture, each at the look's own opacity
  // and blur. The colors are --look-side, --look-menu and --look-input of what is around.
  // `size` is that of the picture, 1 as large as the real thing
  function lookStage({ layers }, size = 1) {
    const pane = (name, key) => {
      const [opacity, blur] = (layers && layers[key]) || window.TDPSurfaces.LAYERS.find((layer) => layer.key === key).start;
      const filter = blur ? `blur(${blur * size}px) saturate(1.2)` : 'none';
      return `<i class="look-pane look-${name}" style="background-color:color-mix(in srgb, var(--look-${name}) ${opacity}%, transparent);-webkit-backdrop-filter:${filter};backdrop-filter:${filter}"></i>`;
    };
    return `<span class="look-stage" aria-hidden="true">${pane('side', 'Sidebar')}${pane('menu', 'Menu')}${pane('input', 'Composer')}</span>`;
  }

  // ---- What the mock changes of the theme around it ----
  // Its Themes widget and its links pick from the gallery, and the designer in its Settings
  // (mock/designer.js) makes whole themes. A page tells them what is in use, and carries out the rest.

  const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950'];
  const listsOf = new WeakMap();
  function designerLists(catalog) {
    if (!catalog) return null;
    if (!listsOf.has(catalog)) {
      const pic = (t, key) => { const mode = (t.modes || {})[key] || {}; return mode.card ? new URL(ROOT + 'cards/' + mode.card, location.href).href : ''; };
      const byName = (a, b) => a.name.localeCompare(b.name);
      const ramp = (t, key) => {
        const vars = window.TDPEngine.themeVars((t.modes || {})[key] || (t.modes || {}).dark || null, key);
        return STEPS.map((s) => vars['--color-gray-' + s]);
      };
      listsOf.set(catalog, {
        themes: (catalog.themes || []).map((t) => ({ file: t.file, name: displayName(t), version: t.version || '1.0.0', about: t.description || '', kind: t.category || '', moves: !!((t.modes || {}).dark || {}).hasFX, pics: { dark: pic(t, 'dark'), light: pic(t, 'light') }, dark: ramp(t, 'dark'), light: ramp(t, 'light') })).sort(byName),
      });
    }
    return listsOf.get(catalog);
  }

  // The theme of the gallery with this file, with its own address, once it was loaded: the designer has it in its gallery
  function galleryEntry(catalog, file) {
    const item = file && ((catalog && catalog.themes) || []).find((t) => t.file === file), theme = item && arrived.get(item.importUrl + '#json');
    return theme ? { ...theme, updateUrl: item.importUrl } : null;
  }

  // What somebody picked, as the presets themselves: { mode }, { palette }, { theme }, { fx } or
  // { gradient }. Or { made }: both modes of a theme, as the designer has it now. Null for anything else.
  function designerPick(pick, catalog) {
    const p = pick && typeof pick === 'object' ? pick : {};
    if (p.mode === 'dark' || p.mode === 'light') return { mode: p.mode };
    const isMode = (mode) => !!mode && typeof mode === 'object' && !Array.isArray(mode);
    if (p.made && isMode(p.made.dark) && isMode(p.made.light)) return { made: { dark: p.made.dark, light: p.made.light } };
    for (const [kind, list] of [['theme', 'themes'], ['fx', 'canvasFx'], ['gradient', 'gradients']]) {
      const item = p[kind] && ((catalog && catalog[list]) || []).find((x) => x.file === p[kind]);
      if (item) return { [kind]: item };
    }
    const palette = window.TDPEngine.pickedLook(p);
    for (const [key, max] of [['h', 360], ['c', 150], ['l', 100]]) {
      if (typeof p[key] === 'number' && p[key] >= 0 && p[key] <= max) palette[key] = p[key];
    }
    // `whole`: a palette of its own, out of a link, in place of the theme there is
    return Object.keys(palette).length ? { palette, whole: p.whole === true } : null;
  }

  const LOAD_FAILED = 'That preset didn\'t load. Check your connection and try again.';

  // ---- A live mock Open WebUI inside a viewport (home demo and Studio) ----

  const sourceCache = new Map(), arrived = new Map();
  function fetchCached(url, json) {
    const key = url + (json ? '#json' : '');
    if (!sourceCache.has(key)) {
      sourceCache.set(key, fetchAgain(url).then((r) => (json ? r.json() : r.text())).then((it) => { arrived.set(key, it); return it; }).catch((e) => { sourceCache.delete(key); throw e; }));
    }
    return sourceCache.get(key);
  }
  // A connection to GitHub that broke is no reason to say a preset didn't load: two more tries
  async function fetchAgain(url) {
    for (const wait of [300, 1000, 0]) {
      try {
        const r = await fetch(url);
        if (r.ok) return r;
        if (!wait || (r.status < 500 && r.status !== 429)) throw Object.assign(new Error('HTTP ' + r.status), { final: true });
      } catch (e) { if (!wait || e.final) throw e; }
      await new Promise((next) => setTimeout(next, wait));
    }
  }
  // The theme the Gallery features next: read, or kept for the next visit, or with null forgotten
  const AHEAD = 'tdp-gallery-next';
  function aheadTheme(next) {
    try {
      if (next === undefined) return JSON.parse(localStorage.getItem(AHEAD));
      if (next) localStorage.setItem(AHEAD, JSON.stringify(next));
      else localStorage.removeItem(AHEAD);
    } catch (e) {}
    return null;
  }
  function fetchAhead() {
    const next = aheadTheme();
    if (!next || reducedMotion.matches || (navigator.connection && navigator.connection.saveData)) return;
    if (!String(next.url).startsWith('https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/')) return;
    fetchCached(next.url, true).catch(() => {});
    new Image().src = ROOT + 'cards/' + next.card;
  }
  // A preset of the catalog, which holds all of a gradient, so that one needs no request
  function fetchPreset(item, json) {
    return item.importUrl.includes('/gradients/') ? Promise.resolve({ ...item, animation: item.animated }) : fetchCached(item.importUrl, json);
  }

  // The mock is laid out at a desktop size and scaled to fit, so it reads
  // like a screenshot of Open WebUI instead of a squeezed copy of it.
  function mockStage(viewport, msg, title, opts) {
    const o = opts || {};
    let frame = null;
    function fit() {
      const w = viewport.clientWidth;
      if (!w) return;
      // `wide` keeps the desktop layout even on a phone, for a short preview
      const small = w < 640 && !o.wide;
      // 800 tall keeps the longest mock chat above the input bar
      let vw = small ? 720 : 1280;
      let vh = small ? 900 : 800;
      // `fill`: when the stylesheet gives the box its own height, the mock
      // takes that shape instead of a fixed one, at close to real size
      if (o.fill && getComputedStyle(viewport).aspectRatio === 'auto' && viewport.clientHeight > 0) {
        // At least 820 tall, so every mock chat ends above the input bar
        // (the longest ends at 657 and the bar starts 110 from the bottom)
        // instead of running under it
        const h = viewport.clientHeight;
        vw = Math.max(1100, Math.min(1440, w), Math.ceil(820 * w / h));
        vh = Math.round(vw * h / w);
      }
      if (o.size) [vw, vh] = o.size();
      viewport.style.setProperty('--vw', vw);
      viewport.style.setProperty('--vh', vh);
      viewport.style.setProperty('--s', String(w / vw));
    }
    new ResizeObserver(fit).observe(viewport);
    fit();

    // A rebuild (a mode switch, a new palette) reopens the chat or channel,
    // the sidebar state and the changes made in the last frame
    let chat = 'default';
    let collapsed = false;
    let mock = null;
    let brand = { src: '', footers: '', name: '' };  // what was put on in the mock, see brand() in mock/core.js
    // `designer`: { catalog(), now(), pick(what) } of the page, for the Themes tab
    let ready = false, held = [], styles = {};  // what a frame is told before it listens waits for it
    const lists = () => designerLists(o.designer.catalog());
    let heard = 0;  // the last change of the designer's, as it counts them. Its frame says which are its own by it
    let gap = 0, plain = false;  // of its animation, see paced() in engine.js, and whether it goes without blur
    const sendPace = () => { try { frame.contentWindow.postMessage({ __tdpPreview: true, kind: 'pace', gap, plain }, '*'); } catch (e) {} };
    const tell = (data) => {
      if (!frame || !frame.contentWindow) return;
      try { frame.contentWindow.postMessage(Object.assign({ __tdpPreview: true, kind: 'designer', n: heard }, data), '*'); } catch (e) {}
    };
    const sendBrand = () => { try { frame.contentWindow.postMessage(Object.assign({ __tdpPreview: true, kind: 'brand' }, brand), '*'); } catch (e) {} };
    const sendCss = (id) => { try { frame.contentWindow.postMessage({ __tdpPreview: true, kind: 'css', id, css: styles[id] }, '*'); } catch (e) {} };
    window.addEventListener('message', (e) => {
      if (!frame || e.source !== frame.contentWindow || !e.data || !e.data.__tdpPreview) return;
      if (e.data.kind === 'ready') {
        ready = true;
        if (gap || plain) sendPace();
        if (o.designer) tell({ lists: lists(), now: o.designer.now() });
        if (brand.src || brand.footers || brand.name) sendBrand();
        held.splice(0).forEach(tell);
        Object.keys(styles).forEach(sendCss);
      }
      if (e.data.kind === 'brand') for (const part of ['src', 'footers', 'name']) if (typeof e.data[part] === 'string') brand[part] = e.data[part];
      if (e.data.kind === 'designer' && o.designer) {
        const picked = designerPick(e.data.pick, o.designer.catalog());
        if (picked && picked.made) heard = Number(e.data.n) || 0;
        if (picked) o.designer.pick(picked);
      }
      if (e.data.kind === 'chatchange' && typeof e.data.chat === 'string') chat = e.data.chat;
      if (e.data.kind === 'sidebarchange') collapsed = !!e.data.collapsed;
      if (e.data.kind === 'mockstate' && e.data.state) mock = e.data.state;
    });

    return {
      // Another theme goes into the frame that is there, and another mode too. One
      // that isn't ready yet gives way to a new one, which loads below it until
      // it's drawn, so that there is never an empty box
      show(opts) {
        if (ready) {
          styles = {};
          try { frame.contentWindow.postMessage(Object.assign({ __tdpPreview: true, kind: 'theme' }, window.TDPEngine.themeParts(opts)), '*'); } catch (e) {}
          if (o.designer) tell({ now: o.designer.now() });
          return;
        }
        const old = frame;
        if (old) old.classList.add('is-leaving');
        held = held.filter((data) => data.kind !== 'css');  // it is in this one already
        const built = Object.assign({ initialChat: chat, initialCollapsed: collapsed, initialState: mock }, opts);
        built.ownWheel = !!o.ownWheel;
        built.tellScene = !!(o.scene && opts.canvasScript);
        if (o.designer) built.designer = { now: o.designer.now(), lists: mock && mock.settings && mock.settings.tab ? lists() : null };
        const fresh = window.TDPEngine.mountMockFrame(viewport, window.TDPEngine.buildMockSrcdoc(built));
        fresh.setAttribute('title', title || 'Open WebUI preview');
        const hadFocus = old && document.activeElement === old;
        frame = fresh;
        ready = false;
        styles = {};
        if (hadFocus) fresh.focus();
        let timer = null;
        const done = () => {
          window.removeEventListener('message', onReady);
          clearTimeout(timer);
          if (old && old !== frame) old.remove();
          if (msg && frame === fresh) msg.hidden = true;
        };
        const onReady = (e) => {
          // `scene`: an animation has to be there too, so that no plain color comes before it
          if (e.source === fresh.contentWindow && e.data && e.data.kind === (built.tellScene ? 'scene' : 'drawn')) done();
        };
        window.addEventListener('message', onReady);
        timer = setTimeout(done, 5000);
      },
      // The milliseconds from one picture of its animation to the next, and -1 to hold it
      pace(ms, noBlur = false) {
        if (ms === gap && noBlur === plain) return;
        gap = ms;
        plain = noBlur;
        if (ready) sendPace();
      },
      clear() {
        if (frame) frame.remove();
        frame = null;
        ready = false;
        if (msg) msg.hidden = false;
      },
      // Begin anew with another theme, on this page of the mock
      start(page) {
        this.clear();
        mock = null;
        chat = page.chat;
        collapsed = page.collapsed;
        if (o.size) fit();
      },
      // Recolor the running mock without rebuilding it
      pushVars(vars) {
        if (!frame || !frame.contentWindow) return;
        try { frame.contentWindow.postMessage({ __tdpPreview: true, kind: 'vars', vars }, '*'); } catch (e) {}
        if (o.designer) tell({ now: o.designer.now() });
      },
      // The same for the rules in one <style> of it, such as theme-gradient
      pushCss(id, css) {
        if (!frame || !frame.contentWindow) return;
        styles[id] = css;
        if (!ready) return;
        sendCss(id);
        if (o.designer) tell({ now: o.designer.now() });
      },
      // The catalog is here, or something in use changed without a rebuild
      designerChanged() {
        if (o.designer) tell({ lists: lists(), now: o.designer.now() });
      },
      // Before the mock is there, its splash screen has the mode already
      splash(mode) { if (msg) msg.classList.toggle('light', mode === 'light'); },
      loadFailed() {
        const data = { failed: LOAD_FAILED, now: o.designer.now() };
        if (ready) tell(data);
        else held.push(data);
      },
      ownBrand() {
        brand = { src: '', footers: '', name: '' };
        if (frame) sendBrand();
      },
      openThemes() {
        if (ready) tell({ open: true });
        else held.push({ open: true });
      },
    };
  }

  // ---- Page chrome ----

  // Before a dialog opens: behind it the page has no scroll bar (site.css), and keeps the room that one took
  const holdPage = () => { const root = document.documentElement; if (getComputedStyle(root).overflowY !== 'hidden') root.style.setProperty('--bar', `${innerWidth - root.clientWidth}px`); };

  function initChrome() {
    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      const menu = header.querySelector('.menu-btn');
      if (menu) {
        const setMenu = (open) => {
          header.classList.toggle('menu-open', open);
          menu.setAttribute('aria-expanded', String(open));
        };
        // With the keyboard it goes on in the menu, which comes before its button
        menu.addEventListener('click', (e) => {
          setMenu(!header.classList.contains('menu-open'));
          if (!e.detail && header.classList.contains('menu-open')) header.querySelector('.nav a').focus();
        });
        header.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
        header.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape' || !header.classList.contains('menu-open')) return;
          setMenu(false);
          menu.focus();
        });
        // Open, it would lie over whatever has the focus next
        header.addEventListener('focusout', (e) => { if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false); });
      }
    }

    // What sticks below the header, so that nothing gets the focus underneath it (scroll-padding in site.css)
    const stuck = document.querySelector('.g-bar, .studio-stage');
    if (stuck) {
      const measure = () => {
        const { position, top } = getComputedStyle(stuck), panel = document.querySelector('.studio-panel');
        const isAbove = position === 'sticky' && parseFloat(top) >= 0 && !(panel && panel.getBoundingClientRect().left >= stuck.getBoundingClientRect().right);
        document.documentElement.style.setProperty('--stuck', isAbove ? `${Math.round(stuck.getBoundingClientRect().height)}px` : '0px');
      };
      new ResizeObserver(measure).observe(stuck);
      window.addEventListener('resize', measure);
    }

    const pauses = document.querySelectorAll('[data-motion]');
    const showStill = () => {
      document.documentElement.classList.toggle('is-still', isStill);
      pauses.forEach((b) => {
        b.hidden = systemStill.matches;  // nothing moves by itself then
        b.textContent = isStill ? 'Play animations' : 'Pause animations';
      });
    };
    pauses.forEach((b) => b.addEventListener('click', () => {
      isStill = !isStill;
      try { localStorage.setItem(STILL_KEY, isStill ? '1' : ''); } catch (e) {}
      if (isStill) live.stop();
      showStill();
      document.dispatchEvent(new CustomEvent('tdp-still', { detail: isStill }));
    }));
    systemStill.addEventListener('change', showStill);
    showStill();

    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-in'));
    }
  }

  // ---- One-click install ----
  // The visitor's Open WebUI address stays in this browser. An install opens
  // their designer with #tdp-import=<kind>:<value>, which the event function
  // turns into its own Import prompt; nothing installs without their click.

  const INSTALL_KEY = 'tdp-install';
  const KIND_BY_CATEGORY = { themes: 'theme', canvasFx: 'canvas', gradients: 'gradient', bundles: 'bundle' };

  function installTarget() {
    try {
      const t = JSON.parse(localStorage.getItem(INSTALL_KEY) || 'null');
      if (t && typeof t.base === 'string' && t.base) return { base: t.base, scope: t.scope === 'instance' ? 'instance' : 'me' };
    } catch (e) {}
    return null;
  }

  // A bare host gets https; a path with /api/ in it is taken as the designer's
  // own address, for an admin who moved it with the Designer Url valve.
  function normalizeBase(raw) {
    let v = String(raw || '').trim();
    if (!v) return null;
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    try {
      const u = new URL(v);
      const path = u.pathname.replace(/\/+$/, '');
      return u.origin + (path.includes('/api/') ? path : '');
    } catch (e) {
      return null;
    }
  }

  function designerUrl(t) {
    const path = t.base.includes('/api/') ? t.base : t.base + '/api/v1/theme-designer';
    return path + (t.scope === 'me' ? '?scope=me' : '');
  }

  function hostOf(t) {
    try { return new URL(t.base).host; } catch (e) { return t.base; }
  }

  let setupDialog = null;
  function openInstallSetup(onSave) {
    if (!setupDialog) {
      setupDialog = document.createElement('dialog');
      setupDialog.className = 'install-dialog';
      setupDialog.setAttribute('aria-labelledby', 'install-title');
      setupDialog.setAttribute('closedby', 'any');
      setupDialog.innerHTML = `
        <form method="dialog" class="install-form">
          <h2 class="h3" id="install-title">Where to install</h2>
          <p class="muted">Install opens the designer on your Open WebUI. Nothing is imported until you confirm it there. You enter the address once.</p>
          <label class="field">
            <span class="field-label">Open WebUI address</span>
            <input class="input" name="base" type="text" inputmode="url" autocomplete="url" spellcheck="false" placeholder="chat.example.com" aria-describedby="install-error" required>
          </label>
          <fieldset class="install-scope">
            <legend class="field-label">Designer to open</legend>
            <label class="radio"><input type="radio" name="scope" value="me" checked><span><b>Personal</b><small>For a theme only you see. Needs the Allow Personal Themes valve, which is on by default.</small></span></label>
            <label class="radio"><input type="radio" name="scope" value="instance"><span><b>Instance</b><small>For the theme users get unless they've made their own. Admins only.</small></span></label>
          </fieldset>
          <p class="studio-hint">Sign in to your Open WebUI in this browser first. Type http:// before the address if it has no https. If an admin changed the Designer URL valve, paste the designer's full address. The address is saved in this browser only. Needs Theme Designer Pro v1.11.0 or later.</p>
          <p class="install-error hidden" id="install-error" role="alert"></p>
          <div class="cta-row">
            <button class="btn btn-primary" value="save">Save</button>
            <button class="btn btn-ghost" value="cancel" formnovalidate>Cancel</button>
          </div>
        </form>`;
      document.body.appendChild(setupDialog);
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        setupDialog.addEventListener('click', (e) => {
          if (e.target !== setupDialog) return;
          const r = setupDialog.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) setupDialog.close();
        });
      }
      setupDialog.querySelector('form').addEventListener('submit', (e) => {
        if (e.submitter && e.submitter.value === 'cancel') return;
        const form = e.target;
        const base = normalizeBase(form.base.value);
        const err = setupDialog.querySelector('.install-error');
        if (!base) {
          e.preventDefault();
          err.textContent = 'That doesn\'t look like a web address. Try something like chat.example.com.';
          err.classList.remove('hidden');
          form.base.setAttribute('aria-invalid', 'true');
          form.base.focus();
          return;
        }
        const t = { base, scope: form.scope.value === 'instance' ? 'instance' : 'me' };
        try { localStorage.setItem(INSTALL_KEY, JSON.stringify(t)); } catch (x) {}
        err.classList.add('hidden');
        document.dispatchEvent(new CustomEvent('tdp-install-target', { detail: t }));
        const done = setupDialog._onSave;
        setupDialog._onSave = null;
        if (done) setTimeout(() => done(t), 0);
      });
    }
    const t = installTarget();
    const form = setupDialog.querySelector('form');
    form.base.value = t ? t.base.replace(/^https:\/\//, '') : '';
    form.scope.value = t ? t.scope : 'me';
    setupDialog.querySelector('.install-error').classList.add('hidden');
    form.base.removeAttribute('aria-invalid');
    setupDialog._onSave = onSave || null;
    if (!setupDialog.open) { holdPage(); setupDialog.showModal(); }
    form.base.focus();
  }

  // Browsers cap address length; past this a Studio theme goes by file
  const MAX_INSTALL_URL = 400000;

  function installLink(t, kind, value) {
    return designerUrl(t) + '#tdp-import=' + kind + ':' + encodeURIComponent(value);
  }

  function install(kind, value) {
    const go = (t) => {
      const url = installLink(t, kind, value);
      if (url.length > MAX_INSTALL_URL) {
        showToast('This theme is too big to send by link. Download it and drop the file on the designer.');
        return;
      }
      // A link click, so it opens in a new tab like any link the visitor
      // clicks. window.open with noopener returns null even when it worked.
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Opened your designer on ' + hostOf(t) + '. Confirm the import there.');
    };
    const t = installTarget();
    if (t) go(t);
    else openInstallSetup(go);
  }

  function installPreset(item, category) {
    const kind = KIND_BY_CATEGORY[category];
    if (kind && item && item.importUrl) install(kind, item.importUrl);
  }

  // A Studio theme travels inside the link, as base64url UTF-8 JSON
  function installTheme(theme) {
    const bytes = new TextEncoder().encode(JSON.stringify(theme));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    install('json', btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
  }

  initChrome();

  // ---- Dropdowns ----

  // A select keeps its button and everything it does. Only the list that opens is the site's own,
  // since browsers draw theirs as they like. On a touch screen it is the phone's, made for fingers
  function dressSelect(select) {
    let list = null, active = null, typed = '', typedAt = 0;
    const rows = () => [...list.children];

    function mark(row, scroll = true) {
      if (!row || row === active) return;
      if (active) active.classList.remove('active');
      active = row;
      row.classList.add('active');
      list.setAttribute('aria-activedescendant', row.id);
      if (scroll) row.scrollIntoView({ block: 'nearest' });
    }
    function close(focus = true) {
      if (!list) return;
      list.remove();
      list = active = null;
      select.classList.remove('is-open');
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('scroll', scrolled, true);
      window.removeEventListener('resize', leave);
      window.removeEventListener('blur', leave);
      if (focus) select.focus({ preventScroll: true });
    }
    const leave = () => close(false);
    const outside = (e) => { if (!list.contains(e.target) && e.target !== select) close(false); };
    // It goes along with its button, for one reached by Tab still scrolls into sight as the list opens
    const scrolled = (e) => {
      if (e.target === list) return;
      const { top, bottom } = select.getBoundingClientRect();
      if (bottom < 0 || top > innerHeight) close(false);
      else place();
    };

    function choose(row) {
      const index = Number(row.dataset.index), isNew = index !== select.selectedIndex;
      close();
      if (!isNew) return;
      select.selectedIndex = index;
      ['input', 'change'].forEach((type) => select.dispatchEvent(new Event(type, { bubbles: true })));
    }

    // Below the button, or above it where there is more room. The page is zoomed on large screens,
    // and what is measured is not
    function place() {
      const at = select.getBoundingClientRect(), gap = 6, edge = 12;
      const zoom = select.offsetWidth ? at.width / select.offsetWidth : 1;
      list.style.zoom = zoom;
      list.style.minWidth = `${at.width / zoom}px`;
      const below = innerHeight - at.bottom - gap - edge, above = at.top - gap - edge;
      const isUp = below < Math.min(list.offsetHeight * zoom, 220) && above > below;
      list.style.maxHeight = `${Math.min(380, (isUp ? above : below) / zoom)}px`;
      list.classList.toggle('up', isUp);
      const { width, height } = list.getBoundingClientRect();
      // A wider one ends where a button on the right side ends
      const left = at.left > innerWidth / 2 ? at.right - width : at.left;
      list.style.left = `${Math.max(edge, Math.min(left, innerWidth - edge - width)) / zoom}px`;
      list.style.top = `${(isUp ? at.top - gap - height : at.bottom + gap) / zoom}px`;
    }

    function open() {
      list = document.createElement('div');
      list.className = 'select-list';
      list.id = `${select.id}-list`;
      list.tabIndex = 0;
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', select.labels && select.labels[0] ? (select.labels[0].querySelector('.sr-only') || select.labels[0]).textContent.trim() : '');
      list.innerHTML = [...select.options].map((o, i) => (o.hidden ? '' :
        `<div role="option" id="${select.id}-list-${i}" data-index="${i}" aria-selected="${i === select.selectedIndex}"${o.disabled ? ' aria-disabled="true"' : ''}><span>${esc(o.text)}</span></div>`)).join('');
      document.body.appendChild(list);
      select.classList.add('is-open');

      place();

      list.addEventListener('pointermove', (e) => mark(e.target.closest('[role="option"]:not([aria-disabled])'), false));
      list.addEventListener('click', (e) => {
        const row = e.target.closest('[role="option"]:not([aria-disabled])');
        if (row) choose(row);
      });
      list.addEventListener('keydown', onKey);
      document.addEventListener('pointerdown', outside, true);
      window.addEventListener('scroll', scrolled, true);
      window.addEventListener('resize', leave);
      window.addEventListener('blur', leave);
      list.focus({ preventScroll: true });
      const now = list.querySelector('[aria-selected="true"]');
      mark(now || rows()[0]);
      if (now) now.scrollIntoView({ block: 'center' });
    }

    function onKey(e) {
      if (e.ctrlKey || e.metaKey) return;
      const all = rows().filter((row) => !row.hasAttribute('aria-disabled')), i = all.indexOf(active);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1, PageDown: i + 8, PageUp: i - 8 }[e.key];
      const isTyping = e.key.length === 1 && (e.key !== ' ' || (typed && Date.now() - typedAt < 700));
      if (to !== undefined && !(e.altKey && e.key === 'ArrowUp')) mark(all[Math.max(0, Math.min(all.length - 1, to))]);
      else if (e.key === 'Escape' || e.key === 'ArrowUp') close();
      else if (e.key === 'Tab') { close(); return; }
      else if (isTyping) {
        // The first letters of a name. One letter again and again goes through all that begin with it
        typed = Date.now() - typedAt < 700 ? typed + e.key.toLowerCase() : e.key.toLowerCase();
        typedAt = Date.now();
        const isSame = [...typed].every((ch) => ch === typed[0]), text = isSame ? typed[0] : typed;
        const from = isSame ? i + 1 : i;
        mark([...all.slice(from), ...all.slice(0, from)].find((row) => row.textContent.toLowerCase().startsWith(text)));
      } else if ((e.key === 'Enter' || e.key === ' ') && active) choose(active);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }

    let isTouch = false;
    select.addEventListener('pointerdown', (e) => { isTouch = e.pointerType === 'touch'; });
    select.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || isTouch || select.disabled) return;
      e.preventDefault();
      if (list) close();
      else open();
    });
    select.addEventListener('keydown', (e) => {
      if (list || e.ctrlKey || e.metaKey || !(['Enter', ' ', 'ArrowDown', 'ArrowUp', 'F4'].includes(e.key))) return;
      e.preventDefault();
      open();
    });
  }
  document.querySelectorAll('select.select').forEach(dressSelect);

  window.TDPUI = {
    aheadTheme, fetchAhead, ROOT, REPO, RAW, MODE_ORDER, ICONS, reducedMotion, canHover, supportsFx,
    esc, titleCase, displayName, sourceUrl, loadCatalog, copyText, showToast, say,
    holdPage,
    presentModes, modeSwatch, miniHTML, setMiniMode, themeFeatures,
    lookStage, designerLists, designerPick, galleryEntry, LOAD_FAILED,
    gradientStyle, fxThumbHTML, fxBlocked, hasWebGL, fxTags, fetchCached, fetchPreset, mockStage, wireFxThumbs, live, hashNum,
    installTarget, openInstallSetup, installPreset, installTheme, hostOf, installLink, normalizeBase,
  };
})();
