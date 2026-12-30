const fs = require('fs'), path = require('path');
// The gallery's full-screen preview, whose box lies over the mock (docs/assets/preview.js)
const show = async (t, kind, file) => {
  await t.page.evaluate(async ([k, f]) => window.openPreview((await window.TDPUI.loadCatalog())[k].find((x) => x.file === f), k), [kind, file]);
  return t.mock();
};

module.exports = {
  async 'a theme\'s card shows its picture in each mode, and the sketch in its colors where there is none or it doesn\'t load'(t) {
    const pictures = fs.readdirSync(path.join(__dirname, '../../docs/cards')).filter((f) => f.startsWith('ledger-'));
    const [dark, light] = ['-dark-', '-light-'].map((m) => pictures.find((f) => f.includes(m)));
    await t.page.route('**/catalog.json', async (route) => {
      const answer = await route.fetch(), catalog = await answer.json();
      for (const theme of catalog.themes) for (const m of Object.values(theme.modes)) delete m.card;
      const of = (file) => catalog.themes.find((x) => x.file === file).modes;
      Object.assign(of('ledger.json').dark, { card: dark });
      Object.assign(of('ledger.json').light, { card: light });
      Object.assign(of('emerald.json').dark, { card: 'not-there.webp' });
      await route.fulfill({ response: answer, json: catalog });
    });
    await t.page.goto(new URL('../gallery/#themes', t.page.url()).href);
    await t.page.reload();
    const card = (name) => t.page.locator('.card', { has: t.page.getByRole('heading', { name, exact: true }) });
    const shown = (name) => card(name).evaluate((e) => {
      const r = e.querySelector('.thumb').getBoundingClientRect(), img = e.querySelector('.mini-pic');
      return [img ? img.getAttribute('src').split('/').pop() : '', img ? img.naturalWidth : 0, img && img.naturalWidth ? Math.round(img.getBoundingClientRect().width - r.width) : 0];
    });
    await card('Ledger').scrollIntoViewIfNeeded();
    await t.until('the picture', async () => { const got = await shown('Ledger'); return JSON.stringify(got) === JSON.stringify([dark, 720, 0]) || got; });
    await card('Ledger').locator('.mode-dot[data-mode="light"]').click();
    await t.until('the one in Light', async () => { const got = await shown('Ledger'); return JSON.stringify(got) === JSON.stringify([light, 720, 0]) || got; });
    t.is('without a picture', await shown('Amethyst'), ['', 0, 0]);
    await card('Emerald').scrollIntoViewIfNeeded();
    t.is('one that is gone', (await shown('Emerald'))[1], 0);
    t.is('its sketch', await card('Emerald').locator('.mini-input').isVisible(), true);
  },
  async 'the box of the preview is at the lower right, clear of the message box, and the mock starts at the very top'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    for (const [width, height] of [[2560, 1200], [1900, 1000], [1536, 760], [1280, 720], [390, 800]]) {
      await t.page.setViewportSize({ width, height });
      // The second one has the most in its box
      for (const [kind, file] of [['themes', 'amethyst.json'], ['canvasFx', 'context_mushroom_farm.js'], ['gradients', 'electric_aurora.json']]) {
        const frame = await show(t, kind, file), at = `${file} at ${width}`;
        const box = await t.page.evaluate(() => { const r = document.querySelector('.preview-box').getBoundingClientRect(); return { left: r.left, top: r.top, right: innerWidth - r.right, bottom: innerHeight - r.bottom }; });
        const mock = await frame.evaluate(() => {
          const r = document.querySelector('#message-input-container').getBoundingClientRect(), tops = ['.panel-tab', '.brand'].map((s) => document.querySelector(s).getBoundingClientRect().top);
          window.__tdpDialogs.settings('p:Themes');
          return { left: r.left, right: innerWidth - r.right, top: innerHeight - r.top, tops: tops.concat(document.querySelector('.td-head').getBoundingClientRect().top) };
        });
        // On a phone, Settings has a row of its own above the tab
        if (Math.max(mock.tops[0], mock.tops[1]) > 10 || mock.tops[2] > (width < 768 ? 90 : 60)) throw new Error(`${at}: something starts only at ${mock.tops}`);
        if (box.right > 20 || box.right < 0 || box.left < width / 2 || box.top < 0) throw new Error(`${at}: the box is at ${JSON.stringify(box)}`);
        // Beside the message box or above it
        if (width - box.left > mock.right && box.bottom < mock.top) throw new Error(`${at}: the box ${JSON.stringify(box)} covers the message box ${JSON.stringify(mock)}`);
      }
    }
  },
  async 'the box folds up to its two buttons, stays so in another mode, and is open again in the next preview'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    await show(t, 'themes', 'amethyst.json');
    const parts = () => t.page.evaluate(() => ['.preview-title', '.preview-pills', '.preview-scale', '#preview-fold-btn', '#preview-close-btn'].filter((s) => document.querySelector(s).getClientRects().length).length);
    const button = t.page.locator('#preview-fold-btn');
    t.is('what it shows at first', await parts(), 5);
    await button.click();
    t.is('folded', [await parts(), await button.getAttribute('aria-expanded')], [2, 'false']);
    await (await t.mock()).evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-pick][data-file="emerald.json"]').click(); });
    await t.until('another theme from the mock', async () => { const got = await t.page.textContent('#preview-title'); return got === 'Emerald' || got; });
    t.is('still folded', await parts(), 2);
    await button.click();
    t.is('unfolded', await parts(), 5);
    await button.click();
    await t.page.click('#preview-close-btn');
    await show(t, 'themes', 'amethyst.json');
    t.is('in the next preview', await parts(), 5);
  },
  async 'UI Scale in the box and in Settings is one setting'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    let frame = await show(t, 'themes', 'amethyst.json');
    const slider = t.page.locator('.preview-scale input');
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    await frame.click('.set-form [data-do="scale"]');
    await t.until('the box', async () => { const got = await slider.inputValue(); return got === '1.1' || got; });
    await slider.fill('1.3');
    await t.page.locator('.preview-pill', { hasText: 'Light' }).click();
    await t.until('Settings after a new mode', async () => {
      frame = await t.mock();
      const got = await frame.evaluate(() => [document.documentElement.className, document.querySelector('.set-form [data-do="scale"]')?.textContent, getComputedStyle(document.documentElement).fontSize]);
      return JSON.stringify(got) === '["light","1.3x","20.8px"]' || got;
    });
  },
  async 'themes are sorted into categories, which go together with search and filter and into the address'(t) {
    const url = new URL('../gallery/', t.page.url()).href, p = t.page;
    await p.goto(url);
    await p.waitForSelector('#kinds .chip');
    const catalog = await p.evaluate(() => window.TDPUI.loadCatalog()), of = (kind) => catalog.themes.filter((x) => x.category === kind);
    const cards = () => p.locator('#grid .card').count(), pressed = () => p.locator('#kinds [aria-pressed="true"]').evaluateAll((all) => all.map((x) => x.dataset.kind));
    t.is('the buttons', await p.locator('#kinds .chip').evaluateAll((all) => all.map((x) => x.textContent.trim())), [`All ${catalog.themes.length}`, ...catalog.themeCategories.map((k) => `${k} ${of(k).length}`)]);
    t.is('at first', [await cards(), await pressed()], [catalog.themes.length, ['']]);
    await p.click('#kinds [data-kind="Calm"]');
    t.is('Calm', [await cards(), await pressed(), await p.evaluate(() => location.hash)], [of('Calm').length, ['Calm'], '#themes?kind=Calm']);
    t.is('each card says so', await p.locator('#grid .card-meta .badge:first-child').evaluateAll((all) => [...new Set(all.map((x) => x.textContent))]), ['Calm']);
    await p.fill('#search', 'ledger');
    await p.waitForFunction(() => document.querySelectorAll('#grid .card').length === 1);
    await p.click('#filters [data-filter="canvas-fx"]');
    t.is('nothing left', [await cards(), await p.isVisible('#empty')], [0, true]);
    await p.click('#clear-search');
    t.is('all again', [await cards(), await pressed()], [catalog.themes.length, ['']]);
    // Gradients are sorted by the mode they are made for, and the other tabs have none
    await p.click('.cat[data-category="gradients"]');
    const forLight = catalog.gradients.filter((g) => g.mode === 'light');
    t.is('for gradients', await p.locator('#kinds .chip').evaluateAll((all) => all.map((x) => x.textContent.trim())), [`All ${catalog.gradients.length}`, `For Dark ${catalog.gradients.length - forLight.length}`, `For Light ${forLight.length}`]);
    await p.click('#kinds [data-kind="light"]');
    t.is('For Light', [await cards(), await p.evaluate(() => location.hash)], [forLight.length, '#gradients?kind=light']);
    await p.locator('#grid .card').first().hover();
    await p.locator('#grid .card [data-act="preview"]').first().click();
    await t.until('its preview in Light', async () => await (await t.mock()).evaluate(() => document.documentElement.classList.contains('light')));
    await p.click('#preview-close-btn');
    await p.click('.cat[data-category="canvasFx"]');
    t.is('for animations', [await p.isVisible('#kinds'), await p.evaluate(() => location.hash)], [false, '#canvasFx']);
    // A shared link opens with it, and one to a category that is gone shows all
    for (const [kind, count] of [['ASCII', of('ASCII').length], ['Gone', catalog.themes.length]]) {
      await p.goto('about:blank');
      await p.goto(`${url}#themes?kind=${kind}`);
      await p.waitForSelector('#grid .card');
      t.is(`a link to ${kind}`, [await cards(), await pressed()], [count, [kind === 'Gone' ? '' : kind]]);
    }
  },
  async 'the list of presets is never an old one out of the browser\'s cache, and one without categories shows no empty row'(t) {
    const p = t.page, url = new URL('../gallery/', p.url()).href;
    // GitHub Pages: ten minutes in the cache
    const catalog = await p.evaluate(() => window.TDPUI.loadCatalog()), { themeCategories, ...before } = catalog;
    let now = { ...before, themes: catalog.themes.slice(0, 5).map(({ category, ...x }) => x) };
    await p.route('**/catalog.json', (route) => route.fulfill({ json: now, headers: { 'cache-control': 'max-age=600' } }));
    const seen = async () => { await p.goto('about:blank'); await p.goto(url); await p.waitForSelector('.card'); return [await p.locator('.card').count(), await p.isVisible('#kinds')]; };
    t.is('an older list', await seen(), [5, false]);
    now = catalog;
    t.is('the new one at once', await seen(), [catalog.themes.length, true]);
    const asked = await p.evaluate(async () => { const was = window.fetch; let how; window.fetch = (u, o) => { how = o; return was(u, o); }; await window.TDPUI.loadCatalog(); window.fetch = was; return how && how.cache; });
    t.is('how it asks', asked, 'no-cache');
  },
};
