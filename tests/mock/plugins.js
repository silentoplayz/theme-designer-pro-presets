// Settings > Functions and the dialogs of functions and tools (docs/assets/mock/plugins.js)
const fs = require('fs');
const path = require('path');
const from = (file) => fs.readFileSync(path.join(__dirname, '..', '..', file), 'utf8');
const EVENT = 'event-function/theme_designer_pro_event.py';
const version = (text) => /^version: (.*)$/m.exec(text)[1];

const functions = async (t) => { const frame = await t.mock(); await frame.evaluate(() => window.__tdpDialogs.settings('a:Functions')); return frame; };
const rows = (frame) => frame.locator('.fn-page [data-row]');
const button = (frame, name) => frame.locator('.fn-page').getByRole('button', { name, exact: true }).first();
const toast = (t, frame, text) => t.until(`the notice "${text}"`, async () => { const got = await frame.locator('[data-sonner-toast], .tdp-toast').allInnerTexts(); return got.some((one) => one.includes(text)) || got.join(); });

module.exports = {
  async 'the list shows Theme Designer Pro as its file says it is, and finds, filters and switches it'(t) {
    const text = from(EVENT);
    let frame = await functions(t);
    t.is('the rows', await rows(frame).evaluateAll((list) => list.map((row) => [...row.querySelectorAll('.uppercase, [data-do^="edit:"], [data-tip="theme_designer_pro"] + div')].map((e) => e.textContent))), [['event', 'Theme Designer Pro', 'v' + version(text)], ['event', 'Theme Gallery']]);
    t.is('its description', await rows(frame).first().locator('.leading-4.truncate').innerText(), /^description: (.*)$/m.exec(text)[1]);
    // As wide as the window of Settings, right below its name
    const at = await frame.evaluate(() => { const row = document.querySelector('.fn-page [data-row]').getBoundingClientRect(), main = document.querySelector('.set-main').getBoundingClientRect(); return [row.left - main.left, main.right - row.right]; });
    t.is('its sides', at.map(Math.round), [20, 20]);
    await frame.fill('.fn-page [data-search]', 'nothing like it');
    t.is('nothing found', [await rows(frame).count(), await frame.getByText('No functions found').count()], [0, 1]);
    await button(frame, 'Clear search').click();
    await button(frame, 'Filter').click();
    await frame.hover('.tdp-menu [data-sub="1"]');
    await frame.locator('.submenu .mi', { hasText: 'Pipe' }).click();
    t.is('pipes', await rows(frame).count(), 0);
    await frame.locator('.submenu .mi', { hasText: 'Event' }).click();
    t.is('events', await rows(frame).count(), 2);
    await t.page.keyboard.press('Escape');
    await frame.click('.fn-page [data-do="switch:theme_designer_pro"]');
    frame = await t.mode('light');
    t.is('off, in a new mode', await frame.getAttribute('.fn-page [data-do="switch:theme_designer_pro"]', 'aria-checked'), 'false');
  },

  async 'its editor has the code that is on GitHub, and says so in the row when that is newer'(t) {
    const text = from(EVENT).replace(/^version: .*$/m, 'version: 99.1.0');
    let asked = 0;
    await t.context.route('**/' + EVENT, (route) => { asked++; return route.fulfill({ body: text, contentType: 'text/plain; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' } }); });
    let frame = await functions(t);
    t.is('asked before anybody wants to see it', asked, 0);
    await frame.click('.fn-page [data-do="edit:theme_designer_pro"]');
    await t.until('the code', async () => (await frame.locator('[data-code-host]').innerText()).includes('title: Theme Designer Pro') || 'not there');
    t.is('Save, with nothing changed', await button(frame, 'Save').isDisabled(), true);
    frame = await t.mode('light');
    await t.until('the code in a new mode', async () => (await frame.locator('[data-code-host]').innerText()).includes('version: 99.1.0') || 'not there');
    t.is('how often GitHub was asked', asked, 1);
    await button(frame, 'Back').click();
    t.is('the version in the row', await rows(frame).locator('[data-tip="theme_designer_pro"] + div').innerText(), 'v99.1.0');
  },

  async 'Valves lists every one of the file, and keeps what is set'(t) {
    let frame = await functions(t);
    const names = [...from(EVENT).split('\nclass Valves(')[1].split('\nclass ')[0].matchAll(/^    (\w+): \w+ = Field\(/gm)].map((m) => m[1]);
    await button(frame, 'Valves').click();
    const shown = () => frame.locator('.fn-valves [data-do^="own:"]').evaluateAll((list) => list.map((e) => e.dataset.do.slice(4)));
    t.is('the valves', await shown(), names);
    await frame.click('[data-do="own:enable_canvas_api_access"]');
    await frame.click('[data-do="flip:enable_canvas_api_access"]');
    await frame.click('[data-do="own:designer_url"]');
    t.is('what a custom one starts with', await frame.inputValue('[data-valve="designer_url"]'), '/api/v1/theme-designer');
    await frame.fill('[data-valve="designer_url"]', '/api/v1/colors');
    frame = await t.mode('light');
    t.is('in a new mode', [await frame.inputValue('[data-valve="designer_url"]'), await frame.getAttribute('[data-do="flip:enable_canvas_api_access"]', 'aria-checked')], ['/api/v1/colors', 'true']);
    await frame.click('[data-do="keepValves"]');
    await toast(t, frame, 'Valves updated successfully');
    await frame.locator('.fn-valves [data-do="close"]').click();
    await button(frame, 'Valves').click();
    t.is('after Save', await frame.inputValue('[data-valve="designer_url"]'), '/api/v1/colors');
    await frame.click('[data-do="own:designer_url"]');
    t.is('back to its default', await frame.locator('[data-valve="designer_url"]').count(), 0);
  },

  async 'the heart says where to support it, in text, as it is outside of the mock'(t) {
    const frame = await functions(t);
    await button(frame, 'Support').click();
    const at = /^funding_url: (.*)$/m.exec(from(EVENT))[1];
    t.is('the address, and no link', [(await frame.innerText('.fn-valves')).includes('Support this plugin: ' + at), await frame.locator('.fn-valves a').count()], [true, 0]);
  },

  async 'a new function takes its name from the code, asks first, and can be deleted'(t) {
    let frame = await functions(t);
    await button(frame, 'Create').click();
    await frame.selectOption('[data-starter]', 'event');
    t.is('the name in the starter', [await frame.inputValue('[data-bind="name"]'), await frame.inputValue('[data-bind="id"]')], ['Example Event', 'example_event']);
    await frame.fill('[data-bind="name"]', 'Night Shift');
    t.is('its id', await frame.inputValue('[data-bind="id"]'), 'night_shift');
    await button(frame, 'Save & Create').click();
    await toast(t, frame, 'Name and description are required');
    await frame.fill('[data-bind="about"]', 'Dims the page after ten');
    await button(frame, 'Back').click();
    await frame.click('.confirm-panel .cf-btn:not(.yes)');
    await button(frame, 'Save & Create').click();
    await frame.click('.confirm-panel .yes');
    await toast(t, frame, 'Function created successfully');
    const names = () => rows(frame).locator('[data-do^="edit:"]').allInnerTexts();
    t.is('the list, newest first', await names(), ['Night Shift', 'Theme Designer Pro', 'Theme Gallery']);
    await frame.click('.fn-page [data-do="sort:name"]');
    t.is('by title', [await names(), await rows(frame).first().locator('.uppercase').textContent()], [['Night Shift', 'Theme Designer Pro', 'Theme Gallery'], 'event']);
    await rows(frame).first().getByRole('button', { name: 'More' }).click();
    await frame.locator('.tdp-menu .mi', { hasText: 'Delete' }).click();
    await frame.click('.confirm-panel .yes');
    t.is('after Delete', await names(), ['Theme Designer Pro', 'Theme Gallery']);
  },
  async 'a function is exported with its code, an import asks first and makes a newer version, and the old one can come back'(t) {
    const frame = await functions(t), id = t.contents.functions[0].id;
    const more = async (label) => { await frame.locator(`.fn-page [data-do="menu:${id}"]`).click(); await frame.locator('.tdp-menu .mi', { hasText: label }).click(); };
    const [file] = await Promise.all([t.page.waitForEvent('download'), more('Export')]), [out] = JSON.parse(require('fs').readFileSync(await file.path()));
    t.is('the file', [out.id, out.type, out.content.includes('class Event'), file.suggestedFilename().startsWith(`function-${id}-export-`)], [id, 'event', true, true]);
    await frame.click('.fn-page [data-do="createMenu"]');
    const [chooser] = await Promise.all([t.page.waitForEvent('filechooser'), frame.locator('.tdp-menu .mi', { hasText: 'Import JSON' }).click()]);
    await chooser.setFiles({ name: 'f.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([{ ...out, name: 'Newer', content: '"""\ntitle: Newer\nversion: 99.0.0\n"""\n\n\nclass Event:\n    pass\n' }])) });
    await frame.click('.confirm-panel .cf-btn.yes');
    await frame.locator('.fn-page [data-row]', { hasText: 'v99.0.0' }).click();
    await frame.click('.fn-page [data-do="version"]');
    await frame.locator('.tdp-menu [role="menuitemradio"]').nth(1).click();
    await frame.click('.fn-page [data-do="setLive"]');
    await t.until('its name', async () => (await frame.inputValue('.fn-page [data-bind="name"]')) === t.contents.functions[0].name || 'another');
  },
  async 'Theme Gallery says who made it and what it can be set to, and its code comes from its author\'s website'(t) {
    const it = t.contents.functions.find((one) => one.id === 'theme_gallery'), code = `"""\ntitle: ${it.name}\nversion: 0.2.0\n"""\n\n\nclass Event:\n    pass\n`;
    let works = false;
    await t.context.route(it.source, (route) => (works ? route.fulfill({ body: code, contentType: 'text/x-python', headers: { 'Access-Control-Allow-Origin': '*' } }) : route.fulfill({ status: 503, body: '', headers: { 'Access-Control-Allow-Origin': '*' } })));
    const frame = await functions(t), row = frame.locator('.fn-page [data-row="theme_gallery"]');
    t.is('its row', [(await row.innerText()).includes('by zmnatz'), await row.locator('.leading-4.truncate').innerText()], [true, it.about]);
    await row.getByRole('button', { name: 'Valves' }).click();
    t.is('its valves', await frame.locator('.fn-valves [data-do^="own:"]').evaluateAll((list) => list.map((e) => e.dataset.do.slice(4))), ['SOURCE_URL', 'SOURCE_REF', 'SOURCE_DIR', 'DESIGNER_URL', 'INSTALL_ARTIFACTS', 'ACCESS_GROUPS', 'SHARE_WITH_ADMINS', 'SYNC_INTERVAL_MINUTES']);
    t.is('the credit', (await frame.innerText('.fn-valves')).replace(/\s+/g, ' ').includes(`Theme Gallery by zmnatz, MIT License ${it.home}`), true);
    await frame.locator('.fn-valves [data-do="close"]').click();
    await row.locator('[data-do^="edit:"]').click();
    await t.until('where the code is, when there is no answer', async () => (await frame.innerText('.fn-page [data-code-host]')).includes(it.source) || 'not there');
    works = true;
    await frame.locator('.fn-page [data-code-host] button', { hasText: 'Try again' }).click();
    await t.until('the code', async () => (await frame.innerText('.fn-page [data-code-host]')).includes('version: 0.2.0') || 'not there');
  },
};
