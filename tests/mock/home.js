// The counts on the website's Home page
const { themes, canvasFx, gradients } = require('../../docs/catalog.json');

module.exports = {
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
