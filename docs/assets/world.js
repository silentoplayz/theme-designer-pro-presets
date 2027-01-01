/* Theme Designer Pro site: the theme that Home itself wears.
   Its animation runs behind the page, and the next theme spreads over the one
   before it from where somebody clicked. Needs engine.js and ui.js. */
(function () {
  'use strict';

  const E = window.TDPEngine, UI = window.TDPUI;
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const brush = Object.assign(document.createElement('canvas'), { width: 16, height: 10 }).getContext('2d', { willReadFrequently: true });
  const toRgb = (value) => { brush.fillStyle = '#808080'; brush.fillStyle = value; brush.fillRect(0, 0, 1, 1); return [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };

  // The hue of a theme's own accent, '#rrggbb', in OKLCH. Nothing for a gray or a missing one
  function hueOf(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return null;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    const [l, m, s] = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]].map(([x, y, z]) => Math.cbrt(x * r + y * g + z * b));
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return Math.hypot(a, bb) < 0.03 ? null : (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360;
  }

  // How bright a theme's picture is, 0 to 1, so that white text stays readable over it
  async function brightness(src) {
    if (!src) return 0.15;
    const img = new Image();
    img.src = src;
    try { await img.decode(); } catch (e) { return 0.3; }
    brush.drawImage(img, 0, 0, 16, 10);
    const { data } = brush.getImageData(0, 0, 16, 10);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    return sum / (data.length / 4) / 255;
  }

  // ---- How much this computer can take ----

  // 0: everything. 1: fewer pictures of the animations, the preview doesn't lean back
  // and the wall keeps still. 2: what is behind the page keeps still too, and the preview has no blur. It goes up when pictures have come late for
  // a while, and never back down, so that nothing changes to and fro
  const LATE = 40, MUCH = 1200;  // milliseconds: one that is late, and how many of them are too many
  let level = 0, late = 0, before = 0, measuring = false, from = Infinity, until = 0;
  let moving = () => false;
  function measure(t) {
    const took = t - before;
    before = t;
    // A longer gap is a tab that was away, and right after a change everybody is late
    if (t > from && took < 1000) late = took > LATE ? late + Math.min(took, 250) : Math.max(0, late - 2 * took);
    if (late > MUCH) {
      level++;
      late = 0;
      wait(1000);
      document.documentElement.dataset.slow = level;
      document.dispatchEvent(new CustomEvent('tdp-slow', { detail: level }));
    }
    measuring = level < 2 && !document.hidden && (t < until || moving());
    if (measuring) requestAnimationFrame(measure);
  }
  function watch() {
    if (measuring || level > 1) return;
    measuring = true;
    before = performance.now();
    requestAnimationFrame(measure);
  }
  function wait(ms) { from = performance.now() + ms; late = 0; }

  // `root` holds the layers, and `places` are the sections it is seen behind, each with its strength in data-world
  function create(root, places) {
    let now = null;      // { look, layer, frame }, what is on
    let token = 0;
    let presence = 0;
    wait(5000);

    function themeOf(look) {
      const m = look.mode;
      return E.buildCanvasTheme((name) => look.vars[name] || '', toRgb, 'dark', Number(m.h) || 0, Number(m.c) || 0, m);
    }

    // The scene keeps quiet behind the words on the left, as it does behind a chat
    function column() {
      const w = innerWidth;
      return w < 900 ? { x: w / 2, width: w * 0.8, left: 0, right: w } : { x: w * 0.3, width: w * 0.42, left: 0, right: w };
    }

    function start(it) {
      const { look, layer } = it;
      if (it.frame) { pace(it); return Promise.resolve(); }
      if (!look.script || !E.supportsFx) return Promise.resolve();
      it.frame = E.mountEngineFrame(layer, look.script, { strength: 1, theme: themeOf(look), column: column(), tell: true });
      it.frame.setAttribute('title', 'The animation behind this page');
      it.frame.setAttribute('aria-hidden', 'true');
      it.frame.addEventListener('load', () => pace(it), { once: true });
      // It spreads once it is drawn, however long that takes: a big scene paints for a second or two
      if (/webgl/i.test(look.script) && !UI.hasWebGL) return Promise.resolve();
      const frame = it.frame;
      return new Promise((go) => {
        const done = () => { window.removeEventListener('message', heard); clearTimeout(end); go(); };
        const heard = (e) => { if (e.source === frame.contentWindow && e.data && e.data.__tdpEngine === true && (e.data.drawn || e.data.error)) done(); };
        const end = setTimeout(done, 6000);
        window.addEventListener('message', heard);
      });
    }
    // Out of sight it holds its picture, and on a slow computer it draws less often
    const pace = (it) => {
      if (!it || !it.frame || !it.frame.contentWindow) return;
      const gap = presence > 0 ? [0, 50, -1][level] : -1;
      it.layer.toggleAttribute('data-still', gap < 0);
      it.frame.contentWindow.postMessage({ __tdpEngine: true, message: { type: 'pace', gap } }, '*');
    };
    function stop(it) { if (it && it.frame) { it.frame.remove(); it.frame = null; } }

    moving = () => !!(now && now.frame && presence > 0);
    document.addEventListener('tdp-slow', () => pace(now));

    const canShow = () => !UI.reducedMotion.matches && !document.hidden;

    // `from`: the point of the window it spreads from. Without one it fades in.
    // `begin` is called as it starts to show, so that the page's own colors change with it
    async function show(look, from, begin = () => {}) {
      const mine = ++token;
      if (now && now.look.key === look.key) { now.look = look; recolor(look); begin(); return; }
      const old = now, layer = document.createElement('div');
      layer.className = 'world-layer';
      const paint = layer.appendChild(document.createElement('div'));
      paint.className = 'world-paint';
      if (look.gradient) E.applyGradientToEl(paint, look.gradient);
      const it = { look, layer, frame: null };
      const light = brightness(look.picture);
      layer.style.visibility = 'hidden';
      root.append(layer);
      if (presence > 0 && canShow()) await start(it);
      layer.style.setProperty('--dim', clamp((await light - 0.1) * 1.25, 0, 0.62).toFixed(2));
      if (mine !== token) { layer.remove(); return; }
      now = it;
      begin();
      wait(2500);
      watch();
      layer.style.visibility = '';
      root.classList.toggle('is-on', !!(look.script || look.gradient));
      const end = () => { if (old) { stop(old); old.layer.remove(); } };
      if (!canShow() || presence === 0) { end(); return; }
      const wave = from && old
        ? layer.animate({ clipPath: [`circle(0px at ${from.x}px ${from.y}px)`, `circle(${Math.ceil(Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y)))}px at ${from.x}px ${from.y}px)`] }, { duration: 1100, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' })
        : layer.animate({ opacity: [0, 1] }, { duration: old ? 1200 : 400, easing: 'ease-out' });
      wave.finished.then(end, end);
    }

    function hide() {
      token++;
      if (!now) return;
      const old = now;
      now = null;
      root.classList.remove('is-on');
      old.layer.animate({ opacity: [1, 0] }, { duration: 400, fill: 'forwards' }).finished.finally(() => { stop(old); old.layer.remove(); });
    }

    let soon = null;
    function recolor(look) {
      if (!now) return;
      now.look = { ...now.look, mode: look.mode, vars: look.vars };
      if (soon) return;
      soon = requestAnimationFrame(() => {
        soon = null;
        if (now && now.frame && now.frame.contentWindow) now.frame.contentWindow.postMessage({ __tdpEngine: true, message: themeOf(now.look) }, '*');
      });
    }

    // Strong behind the top of the page, the wall and the end, and gone in between, where there is much to read
    function look() {
      const was = presence, high = innerHeight;
      let most = 0;
      for (const place of places) {
        const { top, bottom } = place.getBoundingClientRect(), seen = Math.min(bottom, high) - Math.max(top, 0);
        most = Math.max(most, clamp(seen / (high * 0.6)) * Number(place.dataset.world));
      }
      if (Math.abs(most - presence) < 0.004 && most !== 0 && presence !== 0) return;
      presence = most;
      root.style.setProperty('--seen', most.toFixed(3));
      root.classList.toggle('is-away', !most);
      if (!most !== !was && now && canShow()) start(now);
    }

    // The pointer plays with the scene, as in Open WebUI
    let move = null;
    const tell = (message) => { if (now && now.frame && presence > 0 && now.frame.contentWindow) now.frame.contentWindow.postMessage({ __tdpEngine: true, message }, '*'); };
    window.addEventListener('pointermove', (e) => {
      const first = !move;
      move = { type: 'mousemove', x: e.clientX, y: e.clientY };
      if (first) requestAnimationFrame(() => { tell(move); move = null; });
    }, { passive: true });
    for (const [type, as] of [['pointerdown', 'mousedown'], ['pointerup', 'mouseup'], ['click', 'click']]) window.addEventListener(type, (e) => tell({ type: as, x: e.clientX, y: e.clientY }), { passive: true });

    document.addEventListener('visibilitychange', () => { if (now && presence > 0 && canShow()) start(now); watch(); });

    let asked = false;
    const ask = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; look(); }); } };
    window.addEventListener('scroll', () => { until = performance.now() + 300; watch(); ask(); }, { passive: true });
    window.addEventListener('resize', () => { wait(1000); ask(); });
    document.addEventListener('tdp-still', (e) => {
      if (e.detail) stop(now);
      else if (now && presence > 0) start(now);
      root.classList.toggle('is-still', !!e.detail);
    });
    look();

    return { show, hide, recolor };
  }

  window.TDPWorld = { create, hueOf, slow: () => level };
})();
