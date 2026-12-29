// What docs/assets/mock/contents/ puts into the mock: its links, canvases, artifacts, channels and folders
const fs = require('fs');
const V = '.page-view:not([hidden]) ';
const follow = (frame, href) => frame.evaluate((to) => {
  const link = Object.assign(document.createElement('a'), { href: to });
  document.querySelector('.owui').append(link);
  link.click();
  link.remove();
}, href);
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].filter((el) => el.offsetParent).map((el) => el.textContent.replace(/\s+/g, ' ').trim()), selector);
// The small page of an artifact is a frame in the mock's own
const inner = async (t) => {
  let found;
  await t.until('the artifact', async () => { for (const frame of t.page.frames()) if (frame.parentFrame() === await t.mock() && await frame.evaluate(() => Boolean(window.theme)).catch(() => false)) found = frame; return Boolean(found); });
  return found;
};
const palette = (t) => t.page.evaluate(() => ['h', 'c', 'l'].map((id) => Number(document.getElementById(id).value)));

module.exports = {
  async 'a link opens the note, canvas, artifact, channel, chat or workspace it names'(t) {
    const { notes, canvases, artifacts, channels, chats, tasks, teams } = t.contents, frame = await t.mock();
    const front = () => frame.evaluate(() => (document.querySelector('.page-tab.active, .page-tab [aria-selected="true"], .panel-tab .tab-main[aria-selected="true"]') || document.body).textContent.replace(/\s+/g, ' ').trim());
    const wrong = [];
    for (const [kind, list] of Object.entries({ notes, canvases, artifacts, channels: channels.map((c) => ({ id: c.name, title: c.name })), tasks: tasks.map((x) => ({ id: x.id, title: `#${x.number}` })), teams: teams.map((x) => ({ id: x.id, title: x.name })), chats: chats.map((c) => ({ id: c.key, title: c.title })) })) {
      for (const { id, title } of list) {
        await follow(frame, `/${kind}/${id}`);
        const at = await front();
        if (!at.includes(title)) wrong.push(`/${kind}/${id} is at "${at}"`);
        // A page each, or the row of tabs gets long
        if (!['chats', 'teams'].includes(kind)) await frame.evaluate(() => { const close = document.querySelector('.page-tab.active [aria-label^="Close"], .page-tab.active .tab-close'); if (close) close.click(); });
      }
    }
    await follow(frame, '/workspace/skills');
    if (!(await text(frame, V + '[data-row]')).some((row) => row.startsWith('Canvas FX script'))) wrong.push('/workspace/skills');
    t.is('the links that lead elsewhere', wrong, []);
  },
  async 'a theme\'s link puts it on, and asks first once the design is the visitor\'s own'(t) {
    await follow(await t.mock(), '/notes/gallery-picks');
    let frame = await t.mock();
    frame = await t.rebuilt('the frame of the theme', () => frame.click(V + 'a[href="/themes/rose_pine"]'));
    await t.until('the theme', async () => await t.page.inputValue('#preset') === 'rose_pine.json' || t.page.inputValue('#preset'));
    t.is('the note stays open', (await text(frame, V + 'input[placeholder="Title"], ' + V + 'h2')).includes('To work in'), true);
    frame = await t.rebuilt('the frame of the next one', () => frame.click(V + 'a[href="/themes/obsidian"]'));
    await t.until('the next one, unasked', async () => await t.page.inputValue('#preset') === 'obsidian.json' || t.page.inputValue('#preset'));
    await t.page.locator('#h').fill('120');
    await t.until('the frame hears of it', () => frame.evaluate(() => window.__tdpDialogs.atStake()));
    await frame.click(V + 'a[href="/themes/sapphire"]');
    await frame.click('.confirm-panel .cf-btn:not(.yes)');
    t.is('the theme after Cancel', await t.page.inputValue('#preset'), 'obsidian.json');
    await frame.click(V + 'a[href="/themes/sapphire"]');
    await frame.click('.confirm-panel .cf-btn.yes');
    await t.until('the theme after a yes', async () => await t.page.inputValue('#preset') === 'sapphire.json' || t.page.inputValue('#preset'));
  },
  async 'a palette\'s link moves the sliders'(t) {
    await follow(await t.mock(), '/notes/palettes');
    await (await t.mock()).click(V + 'a[href="/palette/192-20-15"]');
    await t.until('the sliders', async () => (await palette(t)).join() === '192,20,15' || palette(t));
  },
  async 'the contrast checker measures, and finds a color that passes'(t) {
    await follow(await t.mock(), '/artifacts/contrast-checker');
    const page = await inner(t);
    await page.fill('#tx', '#767676');
    await page.fill('#bx', 'fff');
    t.is('gray on white', await page.textContent('#ratio'), '4.54');
    await page.fill('#tx', '#2dd4bf');
    t.is('teal on white', [await page.textContent('#ratio'), await page.textContent('#levels')], ['1.86', '✗ Normal text✗ Large text✗ Strict (AAA)']);
    await page.click('#use');
    t.is('the color it finds passes', Number(await page.textContent('#ratio')) >= 4.5, true);
  },
  async 'a brand color becomes a theme file, and its palette goes on'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t);
    await page.fill('#hex', '#e11d48');
    const file = JSON.parse(await page.textContent('#file'));
    t.is('the accent in Light', file.light.accent, '#e11d48');
    t.is('hue, chroma and lightness', [file.dark, file.light].map((m) => [m.h, m.c, m.l]), [[18, 20, 15], [18, 12, 20]]);
    await page.click('#put');
    await t.until('the sliders', async () => (await palette(t)).join() === '18,20,15' || palette(t));
  },
  async 'exact brand colors become a custom.css, and an empty one in Dark follows Light'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), css = () => page.textContent('#css');
    const step = async (where, n) => new RegExp(`^${where.replace(/[.()]/g, '\\$&')} \\{\\n(?:  .*\\n)*?  --app-base-${n}: (#[0-9a-f]{6});`, 'm').exec(await css())[1];
    const day = 'html:not(.dark)', dim = 'html.dark';
    for (const [id, hex] of Object.entries({ 'light-side': '#7c3aed', 'light-hover': '#6d28d9', 'light-main': 'fffdf5', 'light-login': '#0b2545', 'dark-main': '#101820' })) await page.fill('#' + id, hex);
    t.is('Light, as given', [await step(day + ' #sidebar', 50), await step(day + ' #sidebar', 100), await step(day, 0), await step(day + ' #auth-page', 0)], ['#7c3aed', '#6d28d9', '#fffdf5', '#0b2545']);
    t.is('Dark, as given, and a dark color that stays', [await step(dim, 900), await step(dim + ' #auth-page', 1000)], ['#101820', '#0b2545']);
    const [side, over] = [await step(dim + ' #sidebar', 950), await step(dim + ' #sidebar', 900)];
    t.is('the sidebar in Dark', [/^#[0-3]/.test(side), side !== over], [true, true]);
    // Every step that colors text can be read on every page it is on
    const poor = await page.evaluate(() => {
      const bad = [], all = [...document.getElementById('css').textContent.matchAll(/^(html\S*)( #\S+)? \{\n((?:  --app.*\n)+)/gm)];
      for (const [, mode, area = '', body] of all) {
        const steps = Object.fromEntries([...body.matchAll(/base-(\d+): (#\w+)/g)].map((m) => [m[1], m[2]])), dark = mode === 'html.dark';
        const pages = area === ' #sidebar' ? (dark ? [950, 900] : [50, 100]) : area ? [dark ? 1000 : 0] : [dark ? 900 : 0];
        for (const n of dark ? [0, 50, 100, 200, 300, 400, 500, 600] : [400, 500, 600, 700, 800, 850, 900, 950, 1000]) for (const at of pages) if (ratio(steps[n], steps[at]) < ((dark ? n > 400 : n < 600) ? 3 : 4.5)) bad.push(`${mode}${area} ${n} on ${at}`);
      }
      return [all.length, bad];
    });
    t.is('rules, and text that is hard to read', poor, [6, []]);
    t.is('nothing to warn of', await page.locator('#light-says b').count(), 0);
    await page.fill('#light-hover', '#8b5cf6');
    t.is('white on it has 4.23', (await page.textContent('#light-says')).includes('hard to read on the sidebar under the mouse (4.23)'), true);
    await page.fill('#light-side', '');
    t.is('an emptied field follows the brand color', await step(day + ' #sidebar', 50), await page.getAttribute('#light-side', 'placeholder'));
  },
  async 'a logo becomes every file Open WebUI has, in one .zip'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), svg = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150"><rect width="300" height="150" fill="#e11d48"/></svg>';
    await page.setInputFiles('#logo', { name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg) });
    await t.until('the icons', async () => await page.locator('#icons img').count() === 8);
    const [download] = await Promise.all([t.page.waitForEvent('download'), page.click('#zip')]);
    t.is('its name', download.suggestedFilename(), 'open-webui-brand.zip');
    const zip = fs.readFileSync(await download.path()), files = {};
    for (let at = 0; zip.readUInt32LE(at) === 0x04034b50;) {
      const size = zip.readUInt32LE(at + 18), name = zip.toString('utf8', at + 30, at + 30 + zip.readUInt16LE(at + 26)), from = at + 30 + name.length;
      files[name] = zip.subarray(from, from + size);
      at = from + size;
    }
    const wide = (name) => files[name].toString('latin1', 1, 4) === 'PNG' && files[name].readUInt32BE(16) === files[name].readUInt32BE(20) && files[name].readUInt32BE(16);
    t.is('the pictures', Object.fromEntries(Object.keys(files).filter((n) => n.endsWith('.png')).map((n) => [n, wide(n)])), { 'favicon.png': 512, 'favicon-96x96.png': 96, 'logo.png': 500, 'splash.png': 500, 'splash-dark.png': 500, 'apple-touch-icon.png': 180, 'web-app-manifest-192x192.png': 192, 'web-app-manifest-512x512.png': 512 });
    t.is('the icon', [files['favicon.ico'].readUInt16LE(2), files['favicon.ico'].readUInt32LE(14) + 22 === files['favicon.ico'].length], [1, true]);
    t.is('the CSS', files['custom.css'].toString(), await page.textContent('#css'));
  },
  async 'the theme finder narrows down, and a click puts one on'(t) {
    await follow(await t.mock(), '/artifacts/theme-finder');
    const page = await inner(t);
    for (const want of ['No', 'Blue', 'All day']) await page.click(`#questions button:text-is("${want}")`);
    t.is('what fits', await page.locator('#hits b').allTextContents(), ['Sapphire']);
    await page.click('#hits button');
    await t.until('the theme', async () => await t.page.inputValue('#preset') === 'sapphire.json' || t.page.inputValue('#preset'));
  },
  async 'a canvas moves, takes a note and keeps both in a new mode'(t) {
    await follow(await t.mock(), '/canvases/layers');
    let frame = await t.mock();
    const place = () => frame.evaluate(() => { const box = document.querySelector('.page-view:not([hidden]) [data-node="menus"]'); return [parseInt(box.style.left), parseInt(box.style.top)]; });
    const [x, y] = await place(), box = await frame.locator(V + '[data-node="menus"]').boundingBox();
    await t.page.mouse.move(box.x + 20, box.y + 12);
    await t.page.mouse.down();
    await t.page.mouse.move(box.x + 80, box.y + 40, { steps: 4 });
    await t.page.mouse.up();
    const moved = await place();
    t.is('it moved', moved[0] > x && moved[1] > y, true);
    const board = await frame.locator(V + '.board').boundingBox();
    await frame.click(V + '[data-tool-pick="sticky"], ' + V + '.board ~ div [aria-label="Sticky note"]');
    await t.page.mouse.click(board.x + 60, board.y + 90);
    await t.page.keyboard.type('Ask Mia');
    await t.page.mouse.click(board.x + 60, board.y + board.height - 60);
    frame = await t.mode('light');
    t.is('its place in Light', await place(), moved);
    t.is('the new note', (await text(frame, V + '[data-node]')).includes('Ask Mia'), true);
  },
  async 'a channel shows a year of messages by day, and a thread its replies'(t) {
    const frame = await t.mock(), help = t.contents.channels.find((c) => c.name === 'help');
    await follow(frame, '/channels/help');
    const days = await text(frame, V + 'time.text-xs');
    t.is('the days', days.length, new Set(help.messages.map((m) => m.days)).size);
    t.is('the last one', days.at(-1), 'Yesterday at 2:31 PM');
    t.is('months ago', (await text(frame, V + '[data-act="thread"]')).find(Boolean), '2 Replies- Last reply 8 months ago');
    await frame.locator(V + '[data-act="thread"]', { hasText: 'Last reply' }).first().click();
    await t.until('the thread', async () => (await text(frame, V)).join().includes('Does he have a theme of his own on?') || text(frame, V));
  },
  async 'a folder lists its own part of the library and its chats'(t) {
    const frame = await t.mock(), { notes, canvases, artifacts, chats } = t.contents, mine = (list) => list.filter((it) => it.folder === 'help-desk').map((it) => it.title).sort();
    await frame.click('.side-folder[data-id="help-desk"] .folder-row .truncate');
    await frame.locator('.folder-view button', { hasText: /^\s*Library\s*$/ }).first().click();
    t.is('its library', (await text(frame, '.folder-view [data-row-link]')).sort(), mine([...notes, ...canvases, ...artifacts]));
    await frame.click('.folder-view [data-row-link] >> text="Which tab for what?"');
    t.is('the canvas opens', (await text(frame, V + '[data-node]')).includes('I want glass'), true);
    await frame.click('.side-folder[data-id="help-desk"] [data-unfold]');
    t.is('its chats', (await text(frame, '.side-folder[data-id="help-desk"] .side-item .label')).sort(), mine(chats));
  },
};
