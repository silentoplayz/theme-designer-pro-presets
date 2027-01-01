// The Themes widget on Home and its page (docs/assets/mock/themes-widget.js)
const catalog = require('../../docs/catalog.json');

const home = async (t, frame) => { frame = frame || await t.mock(); await frame.evaluate(() => window.__tdpOpenChat('new')); await frame.waitForSelector('[data-id="themes"] .tg-card'); return frame; };
const worn = (frame, where = '[data-id="themes"]') => frame.evaluate((at) => [...document.querySelectorAll(at + ' .tg-card[aria-pressed="true"]')].map((e) => e.dataset.theme).join(), where);
const said = (frame) => frame.locator('[data-id="themes"] [data-said]').innerText();
const pressed = (t, what, file) => t.until(what, async () => { const got = await worn(await t.mock()); return got === file || got; });

module.exports = {
  async 'Home has every theme of the gallery with its picture, and only asks for those about to be seen'(t) {
    const asked = [];
    t.page.on('request', (r) => { if (r.url().includes('/cards/') && r.frame() !== t.page.mainFrame()) asked.push(r.url().split('/').pop()); });
    let frame = await home(t);
    const names = await frame.locator('[data-id="themes"] .tg-name').allInnerTexts();
    t.is('how many', names.length, catalog.themes.length);
    const first = catalog.themes.find((it) => it.file === 'aether_nebula_flow.json').modes, src = () => frame.evaluate(() => document.querySelector('[data-id="themes"] [data-theme="aether_nebula_flow.json"] img')?.src.split('/').pop());
    await t.until('the picture for Dark', async () => await src() === first.dark.card || await src());
    t.is('few of them are asked for', asked.length > 5 && asked.length < 40, true);
    t.is('two rows of whole cards', await frame.evaluate(() => { const row = document.querySelector('.tg-row'); return [getComputedStyle(row).gridTemplateRows.split(' ').length, row.scrollHeight - row.clientHeight]; }), [2, 0]);
    await frame.click('[data-by="1"]');
    await t.until('scrolled', async () => await frame.evaluate(() => document.querySelector('.tg-row').scrollLeft > 300) || 'not yet');
    await t.page.waitForTimeout(500);
    frame = await t.mode('light');
    await t.until('where it was, in a new mode', async () => await frame.evaluate(() => document.querySelector('.tg-row').scrollLeft > 300) || 'at the start');
    await frame.evaluate(() => { document.querySelector('.tg-row').scrollLeft = 0; });
    await t.until('the picture for Light', async () => await src() === first.light.card || await src());
  },

  async 'a click puts a theme on, marks it, and Undo brings back what was there'(t) {
    let frame = await home(t);
    const hue = async () => (await t.mock()).evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-base-900').trim()), before = await hue();
    t.is('nothing to undo', await frame.isVisible('[data-id="themes"] [data-undo]'), false);
    await frame.click('[data-theme="amethyst.json"]');
    await pressed(t, 'Amethyst is on', 'amethyst.json');
    frame = await t.mock();
    t.is('said', await said(frame), 'Amethyst');
    t.is('in the Studio', await t.page.evaluate(() => document.body.innerText.includes('Started from Amethyst')), true);
    const purple = await hue();
    t.is('other colors', purple !== before, true);
    await frame.click('[data-theme="amber_command_1979.json"]');
    await pressed(t, 'the next one is on', 'amber_command_1979.json');
    frame = await t.mock();
    await frame.click('[data-id="themes"] [data-undo]');
    await pressed(t, 'the one before', 'amethyst.json');
    t.is('its colors', await hue(), purple);
    await t.page.reload();
    frame = await home(t);
    await pressed(t, 'after a reload, as the Studio keeps it', 'amethyst.json');
  },

  async 'Undo brings back the blank theme, and a design of one\'s own is only replaced when one says so'(t) {
    let frame = await home(t);
    const color = async () => (await t.mock()).evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-base-900').trim()), before = await color();
    await frame.click('[data-theme="amethyst.json"]');
    await pressed(t, 'Amethyst is on', 'amethyst.json');
    frame = await t.mock();
    await frame.click('[data-id="themes"] [data-undo]');
    await pressed(t, 'no theme', '');
    t.is('the colors of the start', await color(), before);
    await t.page.locator('#c').fill('90');
    await t.until('the change is known', async () => await frame.evaluate(() => window.__tdpDialogs.atStake()) || 'not yet');
    await frame.click('[data-theme="amethyst.json"]');
    await frame.click('.confirm-panel .cf-btn:not(.yes)');
    t.is('still one\'s own', await worn(frame), '');
    await frame.click('[data-theme="amethyst.json"]');
    await frame.click('.confirm-panel .yes');
    await pressed(t, 'after a yes', 'amethyst.json');
  },

  async 'its page has all of them, finds by words, puts one on and names the author'(t) {
    let frame = await home(t);
    await frame.click('[data-id="themes"] [data-all]');
    const shown = () => frame.locator('.tg-grid .tg-card:visible').count(), it = t.contents.functions.find((one) => one.id === 'theme_gallery');
    t.is('all', await shown(), catalog.themes.length);
    t.is('the credit', (await frame.innerText('.page-view .tg')).includes(`Theme Gallery by zmnatz, MIT License: ${it.home}`), true);
    await frame.fill('[aria-label="Search themes"]', 'no such theme');
    t.is('nothing', [await shown(), await frame.isVisible('[data-none]')], [0, true]);
    await frame.fill('[aria-label="Search themes"]', 'koi pond');
    t.is('some', await shown() > 0 && await shown() < 6, true);
    await frame.click('.tg-grid [data-theme="koi_pond.json"]');
    await t.until('it is on', async () => { const got = await worn(await t.mock(), '.tg-grid'); return got === 'koi_pond.json' || got; });
    frame = await t.mode('light');
    t.is('the search in a new mode', await frame.inputValue('[aria-label="Search themes"]'), 'koi pond');
  },

  async 'without its function there is no widget and no page, and without Theme Designer Pro it says why'(t) {
    let frame = await home(t);
    await frame.click('[data-id="themes"] [data-all]');
    const flip = async (id) => { await frame.evaluate(() => window.__tdpDialogs.settings('a:Functions')); await frame.click(`.fn-page [data-do="switch:${id}"]`); await frame.evaluate(() => window.__tdpDialogs.closeModal()); };
    await flip('theme_gallery');
    t.is('off', [await frame.locator('[data-id="themes"]').count(), await frame.locator('.page-tab').count()], [0, 0]);
    await flip('theme_gallery');
    await frame.waitForSelector('[data-id="themes"] .tg-card');
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Functions'));
    await frame.click('.fn-page [data-do="valves:theme_gallery"]');
    await frame.click('[data-do="own:INSTALL_ARTIFACTS"]');
    if (await frame.getAttribute('[data-do="flip:INSTALL_ARTIFACTS"]', 'aria-checked') === 'true') await frame.click('[data-do="flip:INSTALL_ARTIFACTS"]');
    await frame.click('[data-do="keepValves"]');
    t.is('without its artifacts', await frame.locator('[data-id="themes"]').count(), 0);
    await frame.click('[data-do="own:INSTALL_ARTIFACTS"]');
    await frame.click('[data-do="keepValves"]');
    await frame.locator('.fn-valves [data-do="close"]').click();
    await flip('theme_designer_pro');
    await frame.click('[data-id="themes"] [data-theme="amethyst.json"]');
    t.is('why not', [await said(frame), await worn(frame)], ['Theme Designer Pro is off.', '']);
  },

  async 'without pictures the cards are drawn in the colors of the themes, and one that does not load says so'(t) {
    await t.page.route('**/cards/**', (route) => route.abort());
    await t.context.route('**/themes/amethyst.json', (route) => route.fulfill({ status: 404, body: '' }));
    await t.page.reload();
    const frame = await home(t);
    t.is('a drawing', await frame.evaluate(() => { const pic = document.querySelector('[data-theme="amethyst.json"] .tg-pic'); return [pic.querySelectorAll('img').length, getComputedStyle(pic).backgroundColor !== 'rgba(0, 0, 0, 0)', pic.querySelectorAll('i').length]; }), [0, true, 5]);
    await frame.click('[data-theme="amethyst.json"]');
    await t.until('said', async () => { const got = await said(frame); return got === 'Amethyst didn’t load.' || got; });
  },

  async 'it works in the preview on the website\'s Home and in the gallery\'s full-screen one, and fits a phone'(t) {
    const base = t.page.url();
    await t.page.goto(new URL('../', base).href);
    await t.page.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    let frame = await home(t);
    // The preview stands before the page's first theme is there, and opens its chat again with it
    await t.until('the first theme', async () => !!(await worn(frame = await home(t))) || 'none yet');
    const before = await worn(frame), other = before === 'amethyst.json' ? 'amber_command_1979.json' : 'amethyst.json';
    // The page scales the frame down, where a real click misses
    const press = (at) => frame.evaluate((one) => document.querySelector(one).click(), at);
    await press(`[data-theme="${other}"]`);
    await pressed(t, 'on Home', other);
    frame = await t.mock();
    await press('[data-id="themes"] [data-undo]');
    await pressed(t, 'taken back on Home', before);
    await t.page.goto(new URL('../gallery/', base).href);
    await t.page.evaluate(async () => window.openPreview((await window.TDPUI.loadCatalog()).canvasFx.find((x) => x.file === 'koi_pond_webgl.js'), 'canvasFx'));
    await t.until('the preview', async () => await t.page.locator('#preview-overlay.open:not(.waiting)').count() === 1 || 'still waiting');
    frame = await home(t);
    const title = () => t.page.innerText('#preview-title'), was = await title();
    await press('[data-theme="amethyst.json"]');
    await pressed(t, 'in the full-screen preview', 'amethyst.json');
    t.is('its title', (await title()).includes('Amethyst'), true);
    frame = await t.mock();
    await press('[data-id="themes"] [data-undo]');
    await t.until('the animation again', async () => await title() === was || title());
    await t.page.setViewportSize({ width: 390, height: 800 });
    frame = await home(t);
    await t.until('on a phone', async () => { const got = await frame.evaluate(() => { const tile = document.querySelector('[data-id="themes"]').getBoundingClientRect(); return [tile.left >= 0, tile.right <= innerWidth, document.documentElement.scrollWidth <= innerWidth]; }); return got.every(Boolean) || got; });
  },
};
