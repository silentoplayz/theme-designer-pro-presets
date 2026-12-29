// The counts on the website's Home page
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
    const answer = t.page.waitForResponse('**/catalog.json');
    await t.page.goto(new URL('../', t.page.url()).href, { waitUntil: 'domcontentloaded' });
    const first = await t.page.evaluate(() => window.__counts);
    release();
    const { themes, canvasFx, gradients } = await (await answer).json();
    await t.page.waitForSelector('#fx-grid .fx-tile'); // drawn from the catalog
    const counts = { themes: themes.length, canvasFx: canvasFx.length, gradients: gradients.length };
    counts.total = counts.themes + counts.canvasFx + counts.gradients;
    t.is('which counts there are', [...new Set(first.map(([name]) => name))].sort(), Object.keys(counts).sort());
    t.is('the counts at first', first, first.map(([name]) => [name, String(counts[name])]));
    t.is('the counts with the catalog', await t.page.evaluate(() => window.__read()), first);
  },
};
