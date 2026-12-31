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
    t.is('its title', await p.textContent('#preview-title'), 'Hue 220, chroma 18, lightness 14');
  },
  async 'every reload shows other animations, gradients, themes and colors, and what is shown leads where it says'(t) {
    const p = t.page, home = new URL('../', p.url()).href;
    const look = async () => {
      await p.waitForSelector('#theme-picks .card');
      return p.evaluate(() => {
        const files = (at) => [...document.querySelectorAll(at)].map((a) => decodeURIComponent(a.href.split('p=')[1])), text = (id) => document.getElementById(id).textContent;
        return {
          fx: files('#fx-grid .fx-name'), gradients: files('#grad-strip a'), themes: files('#theme-picks .card'),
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
      for (const kind of ['fx', 'themes']) t.is(`${kind} that were there before`, now[kind].filter((x) => before[kind].includes(x)), []);
      const again = now.gradients.filter((x) => before.gradients.includes(x)).length, all = catalog.gradients.length;
      if (again > Math.max(0, 24 - all)) throw new Error(`${again} gradients were there before`);
      for (const one of ['asked', 'swatches', 'personal']) if (String(now[one]) === String(before[one])) throw new Error(`${one} is the same: ${now[one]}`);
      t.is('categories', new Set(now.themes.map((f) => catalog.themes.find((x) => x.file === f).category)).size, 4);
      const ascii = now.fx.filter((f) => /ascii/i.test(catalog.canvasFx.find((x) => x.file === f).name));
      if (ascii.length > 1) throw new Error('more than one ASCII animation: ' + ascii);
      words.add(now.asked[0]);
      before = now;
    }
    if (words.size < 3) throw new Error('only ' + [...words]);
  },
};
