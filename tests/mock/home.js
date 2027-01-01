// The counts on the website's Home page
const { themes, canvasFx, gradients } = require('../../docs/catalog.json');

module.exports = {
  async 'a link from another page to a section of Home ends there, and nobody who scrolls is pulled back'(t) {
    const base = new URL(t.page.url()).origin;
    for (const [width, height] of [[2200, 1200], [390, 844]]) {
      const page = await t.context.newPage();
      await page.setViewportSize({ width, height });
      const place = () => page.evaluate(() => { const { top, bottom } = document.querySelector('#support').getBoundingClientRect(); return { top, bottom, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 }; });
      await page.goto(base + '/gallery/');
      await page.locator('.site-footer a', { hasText: 'Support' }).click();
      await page.waitForURL(/#support$/);
      await page.waitForTimeout(3000);
      const { top, bottom, end } = await place();
      if (top < 0 || bottom > height || !(end || top < 120)) throw new Error(`at ${width}, it is from ${top} to ${bottom}`);
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.wheel(0, -1500);
      await page.waitForTimeout(1500);
      if ((await place()).top < 600) throw new Error('the page went back to it');
      await page.close();
    }
  },
  async 'the counts are right as the page is served, and stay as they are while it loads'(t) {
    await t.context.addInitScript(() => {
      window.__read = () => [...document.querySelectorAll('[data-count]')].map((el) => [el.dataset.count, el.textContent]);
      document.addEventListener('DOMContentLoaded', () => { window.__counts = window.__read(); });
    });
    // The catalog waits until the counts of the page alone are known
    let release;
    const held = new Promise((go) => { release = go; });
    await t.context.route('**/catalog.json', async (route) => { await held; await route.continue(); });
    await t.page.goto(new URL('../', t.page.url()).href, { waitUntil: 'domcontentloaded' });
    const first = await t.page.evaluate(() => window.__counts);
    release();
    await t.page.waitForSelector('#fx-grid .fx-tile'); // drawn from the catalog
    const counts = { themes: themes.length, canvasFx: canvasFx.length, gradients: gradients.length };
    counts.total = counts.themes + counts.canvasFx + counts.gradients;
    t.is('which counts there are', [...new Set(first.map(([name]) => name))].sort(), Object.keys(counts).sort());
    t.is('the counts at first', first, first.map(([name]) => [name, String(counts[name])]));
    t.is('the counts with the catalog', await t.page.evaluate(() => window.__read()), first);
  },
  async 'the Lightness slider changes the preview, the shades below and the link to the Studio, and Reset takes it back'(t) {
    const p = t.page;
    await p.goto(new URL('../', p.url()).href);
    await p.waitForSelector('#demo-viewport iframe');
    const frame = await t.mock();
    const look = async () => [await frame.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-base-900')), await p.locator('[data-step="900"]').evaluate((e) => e.style.background), await p.textContent('#lightness-out')];
    // It begins with a theme on, which has a lightness of its own
    await p.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    await p.click('#reset-hue');
    await t.until('no theme', async () => (await look())[2] === '20%' || String(await look()));
    const before = await look();
    await p.locator('#lightness').fill('60');
    await t.until('the preview', async () => (await look())[0] !== before[0] || 'the same');
    const after = await look();
    if (after[1] === before[1]) throw new Error('the shades are the same');
    t.is('what it says', [before[2], after[2]], ['20%', '60%']);
    if (!/[#&]l=60/.test(await p.getAttribute('#to-studio', 'href'))) throw new Error('the Studio does not hear of it: ' + await p.getAttribute('#to-studio', 'href'));
    await p.click('#reset-hue');
    await t.until('Reset', async () => (await look())[2] === '20%' && (await look())[1] === before[1] || String(await look()));
  },
  async 'a link to a palette shows its colors, also after a theme with fixed ones: at Home, in the Studio and in the gallery\'s preview'(t) {
    const p = t.page, at = (path) => new URL(path, new URL('../', p.url())).href;
    const STEPS = ['100', '400', '800', '850', '900', '950'];
    let frame;
    const follow = async (href) => { frame = await t.mock(); await frame.evaluate((to) => window.__tdpPages.follow(to), href); };
    const seen = async () => { frame = await t.mock(); return frame.evaluate((steps) => [...steps.map((s) => getComputedStyle(document.documentElement).getPropertyValue('--color-gray-' + s).trim()), document.getElementById('theme-gradient')?.textContent.trim() || 'no gradient', document.getElementById('theme-customCss')?.textContent.trim() ? 'CSS' : 'no CSS'], STEPS); };
    const wanted = await p.evaluate((steps) => { const vars = window.TDPEngine.themeVars({ h: 220, c: 18, l: 14 }, 'dark'); return steps.map((s) => vars['--color-gray-' + s]); }, STEPS);
    const check = async (where, theme) => {
      await t.until(`${where}: ${theme} is on`, async () => { const now = await seen().catch(() => []); return now[4] && now[4] !== wanted[4] || String(now); });
      await follow('/palette/220-18-14');
      await t.until(`${where}: the palette after ${theme}`, async () => { const now = await seen().catch(() => []); return now.slice(0, STEPS.length).join() === wanted.join() && !/#1[0-9a-f]{5}/.test(now[STEPS.length]) && now.at(-1) === 'no CSS' || String(now); });
    };
    await p.goto(at('?')); await p.waitForSelector('#demo-viewport iframe'); await p.waitForSelector('#fx-grid .fx-tile');
    for (const theme of ['rose_pine', 'frosted_glass', 'sapphire']) { await follow('/themes/' + theme); await check('Home', theme); }
    if (!/h=220&c=18&l=14/.test(await p.getAttribute('#to-studio', 'href'))) throw new Error('the link to the Studio: ' + await p.getAttribute('#to-studio', 'href'));

    await p.goto(at('studio/#preset=rose_pine.json'));
    await check('Studio', 'rose_pine');
    t.is('the Studio\'s list and sliders', await p.evaluate(() => ['preset', 'h', 'c', 'l'].map((id) => document.getElementById(id).value)), ['', '220', '18', '14']);
    await p.reload();
    await t.until('the Studio after a reload', async () => { const now = await seen().catch(() => []); return now.slice(0, STEPS.length).join() === wanted.join() || String(now); });

    await p.goto(at('gallery/#themes?q=ros%C3%A9'));
    await p.locator('#grid .card [data-act="preview"]').first().click();
    await p.waitForSelector('#preview-overlay.open iframe');
    await check('Gallery', 'rose_pine');
    await t.until('its title', async () => { const title = await p.textContent('#preview-title'); return title === 'Hue 220, chroma 18, lightness 14' || title; });
  },
  async 'every reload shows other animations, gradients, themes and colors, and what is shown leads where it says'(t) {
    const p = t.page, home = new URL('../', p.url()).href;
    const look = async () => {
      await p.waitForSelector('#wall-rows .wear');
      return p.evaluate(() => {
        const files = (at) => [...document.querySelectorAll(at)].map((a) => decodeURIComponent(a.href.split('p=')[1])), text = (id) => document.getElementById(id).textContent;
        return {
          fx: files('#fx-grid .fx-name'), gradients: files('#grad-strip a'), themes: [...document.querySelectorAll('#wall-rows .wall-row:first-child .wear')].slice(0, 4).map((b) => b.dataset.theme), all: new Set([...document.querySelectorAll('#wall-rows .wear')].map((b) => b.dataset.theme)).size,
          asked: [text('asked'), text('answered'), text('asked-name')], swatches: document.querySelector('#moss i').style.background,
          personal: document.querySelector('#layers .layer:last-child .thumb').innerHTML,
        };
      });
    };
    await p.goto(home);
    let before = await look();
    const words = new Set(), catalog = await p.evaluate(() => window.TDPUI.loadCatalog());
    for (let i = 0; i < 6; i++) {
      await p.reload();
      const now = await look();
      t.is('how many', [now.fx.length, now.gradients.length, now.themes.length].concat(new Set(['fx', 'gradients', 'themes'].flatMap((kind) => now[kind].map((file) => `${kind}/${file}`))).size), [6, 12, 4, 22]);
      for (const kind of ['fx']) t.is(`${kind} that were there before`, now[kind].filter((x) => before[kind].includes(x)), []);
      const again = now.gradients.filter((x) => before.gradients.includes(x)).length, all = catalog.gradients.length;
      if (again > Math.max(0, 24 - all)) throw new Error(`${again} gradients were there before`);
      for (const one of ['asked', 'swatches', 'personal']) if (String(now[one]) === String(before[one])) throw new Error(`${one} is the same: ${now[one]}`);
      t.is('themes on the wall', now.all, catalog.themes.length);
      if (String(now.themes) === String(before.themes)) throw new Error('the wall begins with the same themes');
      const ascii = now.fx.filter((f) => /ascii/i.test(catalog.canvasFx.find((x) => x.file === f).name));
      if (ascii.length > 1) throw new Error('more than one ASCII animation: ' + ascii);
      words.add(now.asked[0]);
      before = now;
    }
    if (words.size < 3) throw new Error('only ' + [...words]);
  },
  async 'the whole preview fits on a wide screen, sliders included'(t) {
    await t.page.goto(new URL('../', t.page.url()).href);
    await t.mock();
    for (const [width, height] of [[2560, 1300], [2000, 1013], [1366, 650], [1024, 700]]) {
      await t.page.setViewportSize({ width, height });
      const box = () => t.page.evaluate(() => {
        document.querySelector('.demo').scrollIntoView({ behavior: 'instant', block: 'start' });
        const { top, bottom } = document.querySelector('.demo .window').getBoundingClientRect();
        return { top: Math.round(top), bottom: Math.round(bottom), header: Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom) };
      });
      await t.until(`at ${width}x${height}`, async () => { const b = await box(); return b.top >= b.header && b.bottom <= height || JSON.stringify(b); });
    }
  },
  async 'the backgrounds to choose from come from the gallery, others on each visit and by their button, and the one that is on stays'(t) {
    const p = t.page;
    await p.goto(new URL('../', p.url()).href);
    const shown = () => p.evaluate(() => [...document.querySelectorAll('#bg-chips [data-bg]')].map((b) => b.dataset.bg));
    const here = async () => { await t.until('five of them', async () => (await shown()).length === 5 || JSON.stringify(await shown())); return shown(); };
    const first = await here();
    const catalog = await p.evaluate(() => window.TDPUI.loadCatalog());
    for (const file of first.slice(1)) if (!catalog.canvasFx.some((x) => x.file === file && x.followsTheme) && !catalog.gradients.some((g) => g.file === file && g.animated)) throw new Error(file + ' doesn\'t fit');
    await p.reload();
    const second = await here();
    t.is('the same as before', second.slice(1).filter((file) => first.includes(file)), []);
    await p.click(`#bg-chips [data-bg="${second[1]}"]`);
    await p.click('#bg-others');
    const third = await here();
    t.is('after the button', [third[1], third.slice(2).filter((file) => second.includes(file)), await p.evaluate(() => document.activeElement.id)], [second[1], [], 'bg-others']);
    t.is('what is on', [await p.getAttribute(`#bg-chips [data-bg="${second[1]}"]`, 'aria-pressed'), (await p.getAttribute('#to-studio', 'href')).includes('fx=' + second[1])], ['true', true]);
  },
  async 'a theme goes on in one movement: the colors wait for its scene, and a button never runs ahead of the headline'(t) {
    const p = t.page;
    await p.goto(new URL('../', p.url()).href);
    await p.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    await t.until('the first scene', async () => await p.evaluate(() => document.querySelectorAll('.world-layer iframe').length === 1 && document.querySelector('.world-layer').style.visibility !== 'hidden' && !document.documentElement.classList.contains('is-dressing') && !document.getAnimations().some((a) => a.effect.target === document.documentElement)) || 'not yet');
    for (const file of ['jungle_temple.json', 'neon_motel.json']) {
      const scene = await (await p.$('.world-layer iframe')).contentFrame();
      await scene.evaluate(() => addEventListener('message', (e) => { if (e.data.message?.type === 'theme') console.log('the old scene gets other colors'); }));
      const told = [], hear = (m) => { if (m.text() === 'the old scene gets other colors') told.push(1); };
      p.on('console', hear);
      const film = await p.evaluate((file) => new Promise((done) => {
        const old = document.querySelector('.world-layer'), frames = [], start = performance.now();
        const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        const rgb = (c) => { brush.fillStyle = c; brush.fillRect(0, 0, 1, 1); return [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)]; };
        document.querySelector(`#rail-list [data-theme="${file}"]`).click();
        let drawn = false, since = 0;
        window.addEventListener('message', (e) => { if (e.data && e.data.drawn) drawn = true; });
        (function look() {
          // shown: the next scene can be seen. drawn: it has said that its picture is there
          frames.push({ word: rgb(getComputedStyle(document.querySelector('h1 .ital')).color), button: rgb(getComputedStyle(document.querySelector('.hero .btn-primary')).backgroundColor), shown: [...document.querySelectorAll('.world-layer')].some((l) => l !== old && l.style.visibility !== 'hidden') });
          Object.assign(frames.at(-1), { drawn, after: performance.now() - start, says: document.getElementById('rail-now').textContent });
          if (frames.at(-1).shown) since = since || performance.now();
          if (performance.now() - start < 12000 && !(since && performance.now() - since > 2500)) requestAnimationFrame(look); else done({ frames });
        })();
      }), file);
      const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]))), first = film.frames[0], end = film.frames.at(-1);
      if (far(first.word, end.word) < 20) throw new Error('the headline has not changed for ' + file);
      const early = film.frames.find((f) => !f.shown && (far(f.word, first.word) > 3 || far(f.button, first.button) > 3));
      if (early) throw new Error(`${file}: colors changed before its scene: ${JSON.stringify([first, early])}`);
      // After six seconds the page waits no longer. A computer without a graphics card can need more
      const plain = film.frames.find((f) => f.shown && !f.drawn);
      if (plain && plain.after < 5900) throw new Error(`${file}: shown before it was drawn, after ${Math.round(plain.after)} ms`);
      t.is(`what it says for ${file}`, film.frames.map((f) => f.says.split(/[ :]/)[0]).filter((word, i, all) => word !== all[i - 1]).slice(-2), ['Drawing', 'Now']);
      const ahead = film.frames.find((f) => far(f.word, f.button) > far(end.word, end.button) + far(first.word, first.button) + 6);
      if (ahead) throw new Error(`${file}: headline and button apart: ${JSON.stringify(ahead)}`);
      t.is('the scene before it was not recolored', told.length, 0);
      p.off('console', hear);
    }
  },
  async 'the page puts a theme on: its colors, its accent, the preview and what is behind it, and the other pages and the next visit have it too'(t) {
    const p = t.page, home = new URL('../', p.url()).href;
    const at = () => p.evaluate(() => ({ h: window.TDPSite.get().h, ah: Math.round(Number(document.documentElement.style.getPropertyValue('--ah'))), now: document.getElementById('rail-now').textContent, on: [...new Set([...document.querySelectorAll('.wear[aria-pressed="true"]')].map((b) => b.dataset.theme))], layers: document.querySelectorAll('.world-layer').length, runs: !!document.querySelector('.world-layer iframe') }));
    await p.goto(home);
    await p.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    const dragon = '#rail-list [data-theme="ink_dragon.json"]';
    const own = await p.evaluate(async () => { const { dark } = await window.TDPUI.fetchCached((await window.TDPUI.loadCatalog()).themes.find((x) => x.file === 'ink_dragon.json').importUrl, true); return [dark.h, Math.round(window.TDPWorld.hueOf(dark.accent))]; });
    await p.click(dragon);
    await t.until('Ink Dragon', async () => { const now = await at(); return now.h === own[0] && now.ah === own[1] && now.on.join() === 'ink_dragon.json' && now.layers === 1 && now.runs && now.now === 'Now on: Ink Dragon' || JSON.stringify([now, own]); });
    const frame = await t.mock();
    await t.until('the preview', async () => (await frame.evaluate(() => document.getElementById('theme-customCss')?.textContent.length || 0)) > 100 || 'not yet');

    // The sliders take over from its accent
    await p.locator('#hue').fill('30');
    await t.until('the slider', async () => { const now = await at(); return now.h === 30 && now.ah === 30 || JSON.stringify(now); });

    // One on the wall, with the keyboard
    await p.locator('#wall-rows .wear[tabindex="0"]').focus();
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(700);
    const [file, seen, stops] = await p.evaluate(() => { const b = document.activeElement, { left, right, top, bottom } = b.getBoundingClientRect(); return [b.dataset.theme, left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight, document.querySelectorAll('#wall-rows .wear[tabindex="0"]').length]; });
    t.is('the theme with the focus can be seen, and is the only stop', [seen, stops], [true, 1]);
    await p.keyboard.press('Enter');
    await t.until('the one from the wall', async () => (await at()).on.join() === file && !(await p.locator('.wear.is-busy').count()) || JSON.stringify(await at()));
    const put = await at();
    await p.goto(home + 'gallery/');
    t.is('the Gallery\'s hue and accent', await p.evaluate(() => ['--h', '--ah'].map((v) => Math.round(Number(document.documentElement.style.getPropertyValue(v))))), [Math.round(put.h), put.ah]);
    await p.goto(home);
    await t.until('the next visit', async () => (await at()).on.join() === file || JSON.stringify(await at()));
    await p.click('#reset-hue');
    await t.until('Reset', async () => { const now = await at(); return now.h === 265 && now.ah === 265 && !now.on.length && !now.layers || JSON.stringify(now); });

    // Paused, nothing moves behind the page or on the wall
    await p.evaluate(() => document.querySelector('[data-motion]').click());
    await p.click(dragon);
    await t.until('Ink Dragon without its animation', async () => { const now = await at(); return now.on.join() === 'ink_dragon.json' && !now.runs || JSON.stringify(now); });
    await p.evaluate(() => document.querySelector('[data-motion]').click());
    await t.until('its animation again', async () => (await at()).runs || 'not yet');
  },
  async 'on a computer that can\'t keep up, Home steps down in two steps and stays there, and themes still go on'(t) {
    const p = t.page;
    // How often the animation behind the page draws
    await t.context.addInitScript(() => {
      const Real = window.Worker;
      window.Worker = function (...args) { const w = new Real(...args), post = w.postMessage.bind(w); w.postMessage = (m, ...rest) => { if (m && m.type === 'pace') window.__gap = m.gap; post(m, ...rest); }; return w; };
    });
    await p.goto(new URL('../', p.url()).href);
    await p.waitForSelector('.world-layer iframe');
    const gap = async () => (await (await p.$('.world-layer:last-child iframe')).contentFrame()).evaluate(() => window.__gap);
    const slow = () => p.evaluate(() => document.documentElement.dataset.slow || '0');
    await t.until('every picture', async () => (await gap()) === 0 || String(await gap()));
    await p.evaluate(() => {
      window.__steps = [];
      document.addEventListener('tdp-slow', (e) => window.__steps.push(e.detail));
      window.__busy = true;
      (function work() { const end = performance.now() + 70; while (performance.now() < end); if (window.__busy) requestAnimationFrame(work); })();
    });
    await t.until('the second step', async () => (await slow()) === '2' || slow());
    t.is('what is behind the page', await gap(), -1);
    await p.evaluate(() => { window.__busy = false; });
    await p.evaluate(() => document.querySelector('#wall-rows').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await p.waitForTimeout(800);
    const row = () => p.evaluate(() => document.querySelector('.wall-row').style.transform), before = await row();
    await p.waitForTimeout(1200);
    t.is('the wall stands still', await row(), before);
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.click('#rail-list [data-theme="ink_dragon.json"]');
    await t.until('Ink Dragon', () => p.evaluate(() => document.getElementById('rail-now').textContent === 'Now on: Ink Dragon' && document.querySelectorAll('.world-layer').length === 1 && !!document.querySelector('.world-layer iframe') || 'not yet'));
    t.is('the steps', await p.evaluate(() => window.__steps), [1, 2]);
  },
};
