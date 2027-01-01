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
// The files in a .zip made without compression
const unzip = (zip) => {
  const files = {};
  for (let at = 0; zip.readUInt32LE(at) === 0x04034b50;) {
    const size = zip.readUInt32LE(at + 18), name = zip.toString('utf8', at + 30, at + 30 + zip.readUInt16LE(at + 26)), from = at + 30 + name.length;
    files[name] = zip.subarray(from, from + size);
    at = from + size;
  }
  return files;
};
const download = async (t, page) => { await page.click('[data-who="few"]'); const [file] = await Promise.all([t.page.waitForEvent('download'), page.click('#zip')]); return { name: file.suggestedFilename(), files: unzip(fs.readFileSync(await file.path())) }; };
// A picture for the logo fields: a box of one color on a see-through canvas
const pick = async (page, id, color, [w, h], [x, y, bw, bh] = [0, 0, w, h]) => {
  const png = await page.evaluate(([color, w, h, x, y, bw, bh]) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(x, y, bw, bh); return c.toDataURL().split(',')[1]; }, [color, w, h, x, y, bw, bh]);
  await page.setInputFiles(id, { name: 'picture.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
};
// What is painted in a picture: its color in the middle, and how wide and high it is
const painted = (page, png) => page.evaluate(async (src) => {
  const img = Object.assign(new Image(), { src });
  await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const at = (x, y) => [...g.getImageData(x, y, 1, 1).data], mid = Math.floor(img.width / 2), half = Math.floor(img.height / 2), hex = (p) => '#' + p.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''), color = hex(at(mid, half));
  const run = (get, length) => Array.from({ length }, (_, i) => get(i)).filter((p) => p[3] > 128 && hex(p) === color).length;
  return [color, Math.round(100 * run((i) => at(i, half), img.width) / img.width), Math.round(100 * run((i) => at(mid, i), img.height) / img.width)];
}, 'data:image/png;base64,' + png.toString('base64'));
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
    const frame = await t.mock();
    await frame.click(V + 'a[href="/themes/rose_pine"]');
    await t.until('the theme', async () => await t.page.inputValue('#preset') === 'rose_pine.json' || t.page.inputValue('#preset'));
    t.is('the note stays open', (await text(frame, V + 'input[placeholder="Title"], ' + V + 'h2')).includes('To work in'), true);
    await frame.click(V + 'a[href="/themes/obsidian"]');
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
    t.is('for Dark the same color, as the request form says', [await step(dim + ' #sidebar', 950), await step(dim + ' #sidebar', 900)], ['#7c3aed', '#6d28d9']);
    await page.click('[data-same=""]');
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
    await t.until('the icons', async () => await page.locator('#icons img:not(.real)').count() === 8);
    const { name, files } = await download(t, page);
    t.is('its name', name, 'open-webui-brand.zip');
    const wide = (name) => files[name].toString('latin1', 1, 4) === 'PNG' && files[name].readUInt32BE(16) === files[name].readUInt32BE(20) && files[name].readUInt32BE(16);
    t.is('the pictures', Object.fromEntries(Object.keys(files).filter((n) => n.endsWith('.png')).map((n) => [n, wide(n)])), { 'favicon.png': 512, 'favicon-96x96.png': 96, 'logo.png': 500, 'splash.png': 500, 'splash-dark.png': 500, 'apple-touch-icon.png': 180, 'web-app-manifest-192x192.png': 192, 'web-app-manifest-512x512.png': 512 });
    t.is('the icon', [files['favicon.ico'].readUInt16LE(2), files['favicon.ico'].readUInt32LE(14) + 22 === files['favicon.ico'].length], [1, true]);
    t.is('the CSS', files['custom.css'].toString(), await page.textContent('#css'));
  },
  async 'a wide logo is warned of, and a square icon takes over the small pictures'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), says = () => page.textContent('#logo-says'), WIDE = '#0b2545', ICON = '#e11d48';
    const small = ['favicon.png', 'favicon-96x96.png', 'apple-touch-icon.png', 'web-app-manifest-192x192.png', 'web-app-manifest-512x512.png'], large = ['logo.png', 'splash.png', 'splash-dark.png'];
    const all = async (files, names) => { const got = []; for (const name of names) got.push([name, ...await painted(page, files[name])]); return got; };
    await pick(page, '#logo', WIDE, [900, 300]);
    await t.until('the warning', async () => /too wide .* 3 times as wide as it is tall/.test(await says()) || says());
    // The whole logo, not cropped or stretched: a third as high as it is wide
    let { files } = await download(t, page);
    t.is('without an icon', await all(files, [...large, ...small.slice(0, 2)]), [...large, ...small.slice(0, 2)].map((name) => [name, WIDE, 100, 33]));
    t.is('it stays', (await says()).includes('too wide'), true);
    t.is('the real sizes', await page.locator('#icons .real').evaluateAll((list) => list.map((img) => [img.height, img.naturalWidth])), [[16, 512], [32, 512]]);
    await pick(page, '#logo-icon', ICON, [400, 400]);
    await t.until('the icon is used', async () => (await says()).startsWith('Your square icon is used') || says());
    ({ files } = await download(t, page));
    t.is('the large ones', await all(files, large), large.map((name) => [name, WIDE, 100, 33]));
    t.is('the small ones', (await all(files, small)).map((row) => row.slice(0, 2)), small.map((name) => [name, ICON]));
    t.is('favicon.ico', (await painted(page, files['favicon.ico'].subarray(22)))[0], ICON);
    const favicon = files['favicon.png'].toString('base64');
    t.is('favicon.svg has favicon.png in it', files['favicon.svg'].toString().includes(favicon), true);
    t.is('and so have the previews of the sidebar and the login page', await page.locator('.stage img').evaluateAll((list) => list.map((img) => img.src.split(',')[1])), Array(4).fill(favicon));
    await page.setInputFiles('#logo-icon', []);
    await t.until('without the icon it warns again', async () => (await says()).includes('too wide') || says());
  },
  async 'Put the palette on takes the logo along to the whole mock, until Start over'(t) {
    let frame = await t.mock();
    await follow(frame, '/artifacts/brand-color');
    const page = await inner(t);
    // The color in the middle of a picture, as it is on the screen
    const seen = async (selector) => {
      const box = await (await t.mock()).locator(selector).first().boundingBox(), shot = await t.page.screenshot({ clip: { x: box.x + box.width / 2 - 1, y: box.y + box.height / 2 - 1, width: 2, height: 2 } });
      return (await painted(t.page, shot))[0];
    };
    await pick(page, '#logo', '#e11d48', [300, 300]);
    await t.until('the logo', async () => Boolean(await page.getAttribute('#put', 'data-logo')));
    const own = await seen('.brand-dot img');
    t.is('nothing before the click', own === '#e11d48', false);
    await page.click('#put');
    await t.until('the sidebar', async () => await seen('.brand-dot img') === '#e11d48' || seen('.brand-dot img'));
    // The pinned models have it as well
    t.is('the pinned models', [await seen('[data-pin] img'), await seen('.side-item[data-chat="new"] img')], ['#e11d48', '#e11d48']);
    // Those that are drawn later too, and every place there is
    const others = () => frame.evaluate(() => [...document.querySelectorAll('img')].filter((img) => img.src === window.__tdpChat.logo && !/^url\("data:image\/png/.test(getComputedStyle(img).content)).length);
    await follow(frame, '/workspace/models');
    t.is('pictures that kept the old one', await others(), 0);
    // A link to a palette has no logo to put on, and leaves this one alone
    await follow(frame, '/palette/192-20-15');
    frame = await t.mode('light');
    await t.until('the frame of the other mode', async () => await seen('.brand-dot img') === '#e11d48' || seen('.brand-dot img'));
    await t.page.click('#reset-all');
    await t.until('the old one', async () => await seen('.brand-dot img') !== '#e11d48');
  },
  async 'a color that only Light has can go to Dark as it is and stays readable, and a code with a slip is said so'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), css = () => page.textContent('#css'), PROSE = 'html.dark :is([class*="prose"], .document-markdown)', CODE = 'html.dark div:has(> div[class*="language-"])';
    t.is('nothing to choose', [await page.isVisible('#blank'), (await css()).includes(PROSE)], [false, false]);
    await page.fill('#light-main', '#f5e6c8');
    const steps = async () => Object.fromEntries([...(await css()).split('html.dark {')[1].split('}')[0].matchAll(/base-(\d+): (#\w+)/g)].map((m) => [m[1], m[2]]));
    const same = await steps();
    t.is('the same in Dark', [same[900], (await css()).includes(PROSE), (await css()).includes(CODE), await page.getAttribute('[data-same="yes"]', 'aria-pressed')], ['#f5e6c8', true, true, 'true']);
    // The steps that the rules for chat text and for menus name, on the page and on what is a bit darker than it
    t.is('hard to read', await page.evaluate((all) => [100, 200, 300, 400].filter((n) => [900, 950].some((at) => ratio(all[n], all[at]) < 4.5)), same), []);
    await page.click('[data-same=""]');
    t.is('or a darker one', [/^#[0-3]/.test((await steps())[900]), (await css()).includes(PROSE)], [true, false]);
    await page.fill('#dark-main', '#123');
    t.is('its own, in short', [(await steps())[900], await page.isVisible('#blank')], ['#112233', false]);
    await page.fill('#dark-main', '#12345');
    await page.press('#dark-main', 'Tab');
    t.is('a slip', [await page.getAttribute('#dark-main', 'aria-invalid'), (await page.textContent('#areas-says')).includes("can't be read"), (await steps())[900] === '#112233'], ['true', true, false]);
    await page.fill('#dark-main', '#123456');
    t.is('put right', [await page.getAttribute('#dark-main', 'aria-invalid'), await page.textContent('#areas-says'), (await steps())[900]], [null, '', '#123456']);
  },
  async 'without a brand color a request gets no color it did not name'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), css = () => page.textContent('#css'), file = async () => JSON.parse(await page.textContent('#file')), hex = () => page.inputValue('#hex');
    t.is('the example', [await hex(), (await css()).includes('.markdown-prose a {')], ['#7c3aed', true]);
    await page.fill('#light-main', '#f5e6c8');
    t.is('left out', [await hex(), (await css()).includes('.markdown-prose a {'), (await css()).includes('#message-input-container:focus-within')], ['', false, false]);
    const { dark, light } = await file();
    t.is('nor in the theme file', [dark.c, light.c, 'accent' in dark, 'customCSS' in light], [0, 0, false, false]);
    t.is('the sidebar is a gray', await page.evaluate(() => toOklch(document.getElementById('light-side').placeholder)[1] < 0.001), true);
    await page.fill('#hex', '#075f3a');
    t.is('with one', [(await css()).includes('.markdown-prose a { color: #075f3a; }'), (await file()).light.c > 0], [true, true]);
    await page.fill('#hex', '');
    await page.press('#hex', 'Tab');
    t.is('and without again', [(await css()).includes('.markdown-prose a {'), await page.getAttribute('#hex', 'aria-invalid')], [false, null]);
    await page.fill('#light-main', '');
    await page.press('#light-main', 'Tab');
    t.is('the example is back', await hex(), '#7c3aed');
  },
  async 'a logo that is hard to see on a background is said so, once another one is there it is not'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), says = () => page.textContent('#sight-says'), on = async (what, want) => t.until(what, async () => (want ? want.test(await says()) : await says() === '') || says());
    // A box in the middle of a see-through canvas, and one that is all of it. A round one has see-through corners
    const round = async (id, color, back = 'transparent') => {
      const png = await page.evaluate(([color, back]) => { const c = Object.assign(document.createElement('canvas'), { width: 300, height: 300 }), g = c.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, 300, 300); g.fillStyle = color; g.beginPath(); g.arc(150, 150, 150, 0, 7); g.fill(); return c.toDataURL().split(',')[1]; }, [color, back]);
      await page.setInputFiles(id, { name: 'picture.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
    };
    await round('#logo', '#0d3f40');
    await on('dark green in Dark', /^Your logo is hard to see in Dark while Open WebUI loads, in the sidebar, on the login page\. Much of it is almost as dark as the background there\. Add a lighter one for Dark\.$/);
    await round('#logo-dark', '#a7f3d0');
    await on('with a lighter one for Dark', null);
    await round('#logo', '#fffbeb');
    await on('a pale one in Light', /^Your logo is hard to see in Light .* Pick a darker one\.$/);
    await page.fill('#light-login', '#14532d');
    await page.fill('#light-side', '#14532d');
    await on('on a dark Light', null);
    await page.fill('#light-login', '');
    await page.fill('#light-side', '');
    await on('and back', /in Light/);
    await round('#logo', '#ffffff', '#e11d48');
    await on('one with a background of its own', null);
    await page.click('[data-which="dark"] button');
    await round('#logo', '#e11d48');
    await on('one that can be seen in both', null);
  },
  async 'every place for a picture says what it shows, and gives its picture back'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), said = () => page.locator('[data-which]').evaluateAll((list) => list.map((it) => it.querySelector('.name').textContent));
    t.is('at first', await said(), Array(6).fill('Choose a picture'));
    await pick(page, '#logo', '#e11d48', [300, 300]);
    await t.until('all of them the logo', async () => JSON.stringify(await said()) === JSON.stringify(['picture.png', ...Array(5).fill('Same as the logo')]) || said());
    await pick(page, '#logo-splash', '#0b2545', [900, 300]);
    await pick(page, '#logo-icondark', '#fde047', [300, 300]);
    await t.until('their own', async () => JSON.stringify(await said()) === JSON.stringify(['picture.png', 'Same as the logo', 'Same as the logo', 'picture.png', 'picture.png', 'Same as the splash image']) || said());
    t.is('the preview shows the mode that is worked on', await page.evaluate(() => { document.getElementById('logo-dark').focus(); return document.getElementById('preview').dataset.mode; }), 'dark');
    await page.click('[data-which="splash"] button');
    await t.until('back to the logo', async () => (await said())[5] === 'Same as the logo' || said());
    await page.click('[data-which="icondark"] button');
    await page.click('[data-which="logo"] button');
    await t.until('empty', async () => (await said()).every((it) => it === 'Choose a picture') || said());
    const { files } = await download(t, page);
    t.is('only the CSS', Object.keys(files), ['custom.css']);
    await pick(page, '#background', '#16a34a', [600, 300]);
    await t.until('a background', async () => (await page.textContent('#background-drop .name')) === 'picture.png');
    await page.click('#background-drop button');
    await t.until('none', async () => (await page.textContent('#background-says')) === '');
  },
  async 'Put the palette on takes the footers along, on the login page and below the message box, until Start over'(t) {
    let frame = await t.mock();
    const foot = (name) => frame.evaluate((n) => [...document.querySelectorAll(`[data-footer="${n}"]`)].filter((it) => it.offsetParent && it.textContent).map((it) => [it.textContent, it.querySelector('.underline') !== null, it.querySelectorAll('a').length]), name);
    await follow(frame, '/artifacts/brand-color');
    const page = await inner(t);
    await page.evaluate(() => document.querySelectorAll('details').forEach((it) => { it.open = true; }));
    await page.fill('#login-text', '© 2026 <b>Example</b>');
    await page.fill('#login-link', 'example.com');
    await page.fill('#input-text', 'AI can make *mistakes*.');
    await page.fill('#name', 'Example <i>Chat</i>');
    await page.click('#put');
    await t.until('what it says', () => frame.evaluate(() => document.body.innerText.includes('Palette, name and footers put on')));
    const chat = async () => { await follow(frame, '/chats/photo-to-theme'); await t.until('below the message box', async () => JSON.stringify(await foot('input')) === '[["AI can make *mistakes*.",false,0]]' || foot('input')); };
    await chat();
    const named = () => frame.textContent('.brand-name');
    t.is('the name', await named(), 'Example <i>Chat</i>');
    frame = await t.mode('light');
    await chat();
    t.is('the name in the other mode', await named(), 'Example <i>Chat</i>');
    const signOut = async () => { await frame.evaluate(() => { if (document.querySelector('.app').classList.contains('collapsed')) document.querySelector('.sidebar-rail').click(); }); await frame.evaluate(() => document.querySelector('#side-user').click()); await frame.locator('.user-menu [data-act="do:signout"]').dispatchEvent('click'); await frame.waitForSelector('#auth-page'); };
    await signOut();
    t.is('on the login page', await foot('login'), [['© 2026 <b>Example</b>', true, 0]]);
    t.is('its title', await frame.textContent('#auth-page h1'), 'Sign in to Example <i>Chat</i>');
    await frame.click('[data-sign-in]');
    // A link to a palette has none to put on, and leaves these alone
    await follow(frame, '/palette/192-20-15');
    await chat();
    await t.page.click('#reset-all');
    frame = await t.mock();
    await follow(frame, '/chats/photo-to-theme');
    await t.until('none', async () => (await foot('input')).length === 0 && await named() === 'Open WebUI' || named());
    await signOut();
    t.is('none there either', [await foot('login'), await named(), await frame.textContent('#auth-page h1')], [[], 'Open WebUI', 'Sign in to Open WebUI']);
  },
  async 'see-through space around a logo doesn\'t count, and a square one gets no warning'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), says = () => page.textContent('#logo-says');
    await pick(page, '#logo', '#0b2545', [900, 900], [0, 300, 900, 300]);
    await t.until('wide on a square canvas', async () => (await says()).includes('3 times as wide as it is tall') || says());
    await pick(page, '#logo', '#0b2545', [900, 900], [400, 100, 200, 700]);
    await t.until('tall', async () => (await says()).includes('3.5 times as tall as it is wide') || says());
    await pick(page, '#logo', '#e11d48', [900, 600], [300, 150, 300, 300]);
    await t.until('no warning', async () => await says() === '' || says());
    const { files } = await download(t, page);
    t.is('it fills the picture', await painted(page, files['favicon.png']), ['#e11d48', 100, 100]);
    await pick(page, '#logo-icon', '#0b2545', [900, 300]);
    await t.until('an icon that is wide', async () => (await says()).startsWith("Your square icon isn't square") || says());
  },
  async 'the hint text on the login page can be read, in Light and in Dark'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t);
    for (const hex of ['#f4b400', '#ffffff', '#777777', '#0b2545']) {
      await page.fill('#light-login', hex);
      await page.fill('#dark-login', hex);
      const got = await page.evaluate(() => {
        const css = document.getElementById('css').textContent, hexes = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
        return [['html:not(.dark)', 50, 0, 0.4, 700, 'light'], ['html.dark', 0, 1000, 0.03, 300, 'dark']].map(([mode, top, under, part, typed, name]) => {
          const steps = Object.fromEntries([...css.split(`${mode} #auth-page {`)[1].split('}')[0].matchAll(/base-(\d+): (#\w+)/g)].map((m) => [m[1], m[2]]));
          // As Open WebUI paints a field: bg-base-50/40, and in Dark bg-base-0/[0.03], over the page
          const field = '#' + hexes(steps[top]).map((v, i) => Math.round(v * part + hexes(steps[under])[i] * (1 - part)).toString(16).padStart(2, '0')).join('');
          const rules = css.split(`${mode} #auth-page input::placeholder { color: `), hint = rules[1].slice(0, 7), shown = document.querySelector(`#${name}-login-page .field`);
          const text = ratio(steps[typed], field), low = document.getElementById(name + '-says').textContent;
          return { rules: rules.length - 1, read: ratio(hint, field) >= 4.5, lighter: ratio(hint, field) <= text || text < 4.5, warned: low.includes('hint text'), typed: text >= 4.5 || low.includes("login page's fields"), shown: [shown.textContent, shown.style.color === `rgb(${hexes(hint).join(', ')})`] };
        });
      });
      t.is(hex, got, Array(2).fill({ rules: 1, read: true, lighter: true, warned: false, typed: true, shown: ['Enter Your Email', true] }));
    }
  },
  async 'splash images and icons for Dark: each has its place, and an empty one falls back'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), says = () => page.textContent('#logo-says'), SWAP = 'favicon-dark.png';
    await page.evaluate(() => document.querySelectorAll('details').forEach((it) => { it.open = true; }));
    const colors = async (files) => { const got = {}; for (const name of ['favicon.png', 'splash.png', 'splash-dark.png', SWAP]) if (files[name]) got[name] = (await painted(page, files[name]))[0]; return got; };
    await pick(page, '#logo', '#e11d48', [300, 300]);
    let { files } = await download(t, page);
    t.is('only a logo', [await colors(files), files['custom.css'].toString().includes(SWAP), 'metadata.json' in files], [{ 'favicon.png': '#e11d48', 'splash.png': '#e11d48', 'splash-dark.png': '#e11d48' }, false, false]);
    await pick(page, '#logo-splash', '#0b2545', [900, 300]);
    ({ files } = await download(t, page));
    t.is('a splash image', await colors(files), { 'favicon.png': '#e11d48', 'splash.png': '#0b2545', 'splash-dark.png': '#0b2545' });
    t.is('it is as wide as it was, and whole', [[16, 20].map((at) => files['splash.png'].readUInt32BE(at)), await painted(page, files['splash.png'])], [[1500, 500], ['#0b2545', 100, 33]]);
    await pick(page, '#logo-dark', '#93c5fd', [900, 300]);
    await t.until('the warning', async () => (await says()).includes('Your logo for Dark is too wide') || says());
    ({ files } = await download(t, page));
    t.is('a logo for Dark', await colors(files), { 'favicon.png': '#e11d48', 'splash.png': '#0b2545', 'splash-dark.png': '#93c5fd', [SWAP]: '#93c5fd' });
    t.is('its rule', files['custom.css'].toString().includes('html.dark img[src$="/static/favicon.png"] { content: url("/static/favicon-dark.png"); }'), true);
    await pick(page, '#logo-icondark', '#fde047', [300, 300]);
    await pick(page, '#logo-splashdark', '#bbf7d0', [300, 300]);
    await t.until('no warning', async () => !(await says()).includes('for Dark') || says());
    ({ files } = await download(t, page));
    t.is('all of them', await colors(files), { 'favicon.png': '#e11d48', 'splash.png': '#0b2545', 'splash-dark.png': '#bbf7d0', [SWAP]: '#fde047' });
    t.is('the preview of Dark has it', await page.locator('#dark-login-page img').first().getAttribute('src'), 'data:image/png;base64,' + files[SWAP].toString('base64'));
  },
  async 'files are there for up to 50 people, and for more it says who sets a branding up'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), files = () => page.locator('[data-files]').evaluateAll((list) => [...new Set(list.map((it) => it.offsetParent !== null))]), says = () => page.textContent('#who-says');
    t.is('before a choice', [await files(), await page.locator('.stage:visible').count() > 0], [[false], true]);
    await page.click('[data-who="many"]');
    t.is('more than 50', [await files(), (await says()).includes('need an enterprise license') && (await says()).includes('docs.openwebui.com/enterprise')], [[false], true]);
    await page.click('[data-who="few"]');
    t.is('up to 50', [await files(), (await says()).includes('If more people join')], [[true], true]);
    await page.click('[data-who="many"]');
    t.is('and back', await files(), [false]);
  },
  // This page is for everyone, so nothing of these may be in what it gives out
  async 'what comes with an enterprise license is only a preview'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), css = () => page.textContent('#css'), plain = await css();
    await page.fill('#name', '  Example  "Chat" ');
    t.is('the name is in the preview', await page.locator('.stage').evaluateAll((list) => list.filter((it) => it.textContent.includes('Example "Chat"')).length), 4);
    await page.selectOption('#position', 'center');
    await page.fill('#login-text', 'Example footer');
    await page.fill('#input-text', 'AI can make mistakes.');
    await pick(page, '#background', '#16a34a', [2400, 1200]);
    await t.until('the background', () => page.locator('#light-chat, #dark-chat').evaluateAll((list) => list.every((it) => [it, ...it.querySelectorAll('div')].some((d) => /linear-gradient.*url\(/.test(getComputedStyle(d).backgroundImage)))));
    const { files } = await download(t, page);
    t.is('none of it is in the files', [Object.keys(files), files['custom.css'].toString() === plain, /Example/.test(await page.textContent('#file'))], [['custom.css'], true, false]);
  },
  async 'the size of the login logo goes into the CSS, and the footers say what is wrong with them'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), css = () => page.textContent('#css');
    t.is('as it comes', (await css()).includes('#auth-page #logo'), false);
    await page.fill('#size', '8');
    t.is('a size', /#auth-page #logo \{ width: 8rem; .*border-radius: 0; \}/.test(await css()), true);
    t.is('on phones it is smaller, and the form starts below', /@media[^{]*\{\n  #auth-page #logo \{ width: 4rem; \}\n  #auth-container > div \{ padding-top: 7\.5rem/.test(await css()), true);
    await page.fill('#size', '1.5');
    t.is('back', (await css()).includes('#auth-page #logo'), false);
    for (const [link, out] of [['', false], ['example.com/a_(b)', false], ['javascript:alert(1)', true], ['mailto:a@example.test', true], ['localhost:8080', false]]) {
      await page.fill('#login-text', 'Help');
      await page.fill('#login-link', link);
      t.is(`a link that is left out is said so: ${link}`, (await page.textContent('#login-says')).includes('left out'), out);
    }
    await page.fill('#login-text', '');
    t.is('a link alone', (await page.textContent('#login-says')).includes('Add a text'), true);
    const said = () => page.textContent('#input-says');
    await page.fill('#input-text', 'AI can make mistakes.');
    t.is('short', await said(), '');
    await page.fill('#input-text', 'AI can make mistakes. Please check what matters.');
    t.is('a line on a phone', await said(), '');
    await page.fill('#input-text', 'AI can make mistakes. Please check important information. '.repeat(2));
    t.is('too long for phones', (await said()).startsWith('Too long for phones'), true);
    await page.fill('#input-text', 'AI can make mistakes. Please check important information. '.repeat(4));
    t.is('too long', (await said()).startsWith('Too long.'), true);
  },
  async 'the size of the login logo is shown beside its slider, and nothing moves while it is dragged'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t), slider = page.locator('#size');
    await page.evaluate(() => document.querySelectorAll('details').forEach((it) => { it.open = true; }));
    t.is('a box where a logo will be', await page.locator('#dark-login-page .stage, #dark-login-page i').first().evaluate((it) => getComputedStyle(it).borderStyle), 'dashed');
    await pick(page, '#logo', '#e11d48', [300, 300]);
    await page.waitForSelector('#dark-login-page img');
    await slider.scrollIntoViewIfNeeded();
    // The preview is in view as well
    t.is('beside it', await page.evaluate(() => { const at = [...document.querySelectorAll('.stage:not(.near)')].find((it) => it.offsetParent).getBoundingClientRect(); return at.top >= 0 && at.bottom <= innerHeight; }), true);
    const place = () => page.evaluate(() => { const at = document.getElementById('size').getBoundingClientRect(); return [Math.round(at.top), Math.round(scrollY), document.documentElement.scrollHeight]; });
    // How wide the logo is, in rem of a window 1280 pixels wide
    const shown = async () => (await page.locator('.stage:not(.near) img').evaluateAll((list) => list.filter((img) => img.offsetParent).map((img) => Math.round(img.getBoundingClientRect().width / img.closest('.stage').clientWidth * 80 * 10) / 10)));
    for (const [spot, mode] of [['', 'light'], ['center', 'dark'], ['top-right', 'light']]) {
      await page.click(`[data-show="${mode}"]`);
      await page.selectOption('#position', spot);
      const before = await place(), outside = await t.page.evaluate(() => scrollY);
      for (const size of ['14', '9', '3']) {
        await slider.fill(size);
        t.is(`${size}rem at "${spot}"`, [await shown(), await place()], [[Number(size)], before]);
      }
      t.is('the page around it', await t.page.evaluate(() => scrollY), outside);
      await slider.fill(spot === 'center' ? '6' : '1.5');
    }
  },
  async 'the CSS has every step under the old names too, and newer versions keep their white and black'(t) {
    await follow(await t.mock(), '/artifacts/brand-color');
    const page = await inner(t);
    const got = await t.page.evaluate((css) => {
      const box = document.createElement('iframe');
      document.body.append(box);
      const all = ['', ':root { --color-base-0: #fff; }'].map((own) => {
        const doc = box.contentDocument;
        doc.head.innerHTML = '';
        for (const text of [own, css, 'p { background: var(--color-white); color: var(--color-black); border-color: var(--color-gray-500); }']) doc.head.append(Object.assign(doc.createElement('style'), { textContent: text }));
        doc.body.innerHTML = '<p></p>';
        const c = box.contentWindow.getComputedStyle(doc.querySelector('p')), step = (n) => new RegExp(`base-${n}: (#\\w+)`).exec(css)[1];
        const hex = (v) => '#' + (/srgb/.test(v) ? v.match(/[\d.]+/g).slice(0, 3).map((n) => n * 255) : v.match(/\d+/g).slice(0, 3)).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
        return [hex(c.backgroundColor) === (own ? '#ffffff' : step(0)), hex(c.color) === (own ? '#000000' : step(1000)), hex(c.borderTopColor) === step(500)];
      });
      box.remove();
      return all;
    }, await page.textContent('#css'));
    t.is('before 0.13.5, and after', got, [[true, true, true], [true, true, true]]);
  },
  async 'the theme finder narrows down, and a click puts one on'(t) {
    await follow(await t.mock(), '/artifacts/theme-finder');
    const page = await inner(t);
    for (const want of ['No', 'Blue', 'All day']) await page.click(`#questions button:text-is("${want}")`);
    t.is('what fits', await page.locator('#hits b').allTextContents(), ['Sapphire']);
    await page.click('#hits button');
    await t.until('the theme', async () => await t.page.inputValue('#preset') === 'sapphire.json' || t.page.inputValue('#preset'));
  },
  async 'a note with a table and a picture is the same Markdown again, and Backspace leaves the cells alone'(t) {
    const frame = await t.mock(), keys = t.page.keyboard, note = t.contents.notes.find((it) => it.id === 'pick-a-hue');
    const back = () => frame.evaluate(() => { const L = window.__tdpPages.library, body = document.querySelector('.page-view:not([hidden]) #note-editor .tiptap'); return L.toMd(body); });
    await follow(frame, '/notes/pick-a-hue');
    await t.until('the Markdown', async () => (await back()) === note.md || back());
    await t.until('the picture', () => frame.evaluate((v) => { const img = document.querySelector(v + '#note-editor img'); return img.complete && img.naturalWidth > 0; }, V));
    const cells = () => frame.evaluate((v) => document.querySelectorAll(v + '#note-editor td').length, V), had = await cells();
    await frame.click(V + '#note-editor td >> nth=1');
    await keys.press('Home');
    await keys.press('Backspace');
    t.is('the cells', [await cells(), (await back()) === note.md], [had, true]);
  },
  async 'a picture in a chat opens large and closes, and Run prints what the code prints'(t) {
    const frame = await t.mock(), chat = '#messages-container ';
    await follow(frame, '/chats/photo-to-theme');
    await frame.click(chat + 'button[data-shown]');
    const large = '.modal img[alt="A harbor before sunrise"]';
    await frame.waitForSelector(large);
    t.is('its file', await frame.getAttribute('.modal a[download]', 'download'), 'harbor.svg');
    await t.page.keyboard.press('Escape');
    await frame.waitForSelector(large, { state: 'detached' });
    await follow(frame, '/chats/ramp-in-python');
    await frame.click(chat + '[data-do="run"]');
    await t.until('the output', async () => (await text(frame, chat)).join().includes('950 #000303') || text(frame, chat));
  },
  async 'what is written on a canvas fits its boxes, and none lies on another'(t) {
    const frame = await t.mock();
    for (const { id, nodes } of t.contents.canvases) {
      await follow(frame, '/canvases/' + id);
      await frame.waitForFunction((n) => [...document.querySelectorAll('.board')].some((b) => b.offsetParent && b.querySelectorAll('[data-node]').length === n), nodes.length);
      t.is(id + ': too long for its box', await frame.evaluate(() => [...document.querySelectorAll('.board [data-node] > div')].filter((d) => { const box = d.getBoundingClientRect(); return d.offsetParent && [...d.children].some((c) => { const r = c.getBoundingClientRect(); return r.top < box.top || r.bottom > box.bottom || r.left < box.left || r.right > box.right; }); }).map((d) => d.textContent.trim())), []);
      const boxes = nodes.filter((n) => n.kind !== 'group' && n.kind !== 'text');
      t.is(id + ': on top of each other', boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).map((b) => a.id + '/' + b.id)), []);
    }
  },
  async 'the boxes of a canvas grow with a wide font from Settings, also while it is open'(t) {
    const frame = await t.mock();
    const wrong = (id) => frame.evaluate(() => {
      const board = [...document.querySelectorAll('.board')].find((b) => b.offsetParent), rect = (e) => e.getBoundingClientRect();
      const boxes = [...board.querySelectorAll('[data-node]:not([data-kind="group"]) > div')], out = (a, b) => b.top < a.top - 0.5 || b.bottom > a.bottom + 0.5 || b.left < a.left - 0.5 || b.right > a.right + 0.5;
      const on = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      return [...boxes.filter((d) => [...d.children].some((c) => c.localName !== 'svg' && out(rect(d), rect(c)))).map((d) => 'too long: ' + d.textContent.trim()),
        ...boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => on(rect(a), rect(b))).map((b) => 'on another: ' + a.textContent.trim() + ' / ' + b.textContent.trim()))];
    });
    const show = async (it) => { await follow(frame, '/canvases/' + it.id); await frame.waitForFunction((n) => [...document.querySelectorAll('.board')].some((b) => b.offsetParent && b.querySelectorAll('[data-node]').length === n), it.nodes.length); };
    const [first, ...others] = t.contents.canvases;
    await show(first);
    // A wide one that is there on most computers. Without it the boxes stay as they are, and fit
    await frame.evaluate(() => { Object.assign(window.__tdpPages.stored('search').values['p:Preferences'] ||= {}, { 'Display/Font Family': 'Custom', 'Display/': 'DejaVu Sans Mono' }); window.dispatchEvent(new CustomEvent('tdp:pref', { detail: {} })); });
    t.is('the font', await frame.evaluate(() => getComputedStyle(document.body).fontFamily.includes('DejaVu Sans Mono')), true);
    await t.until(first.id, async () => { const got = await wrong(); return !got.length || got; });
    for (const it of others) { await show(it); await t.until(it.id, async () => { const got = await wrong(); return !got.length || got; }); }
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
