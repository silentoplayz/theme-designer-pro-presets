// The settings that change how the mock looks (docs/assets/mock/display.js)
const settings = (frame, tab) => frame.evaluate((name) => window.__tdpDialogs.settings(name), tab);
const row = (frame, label) => frame.locator('.set-main').getByLabel(label, { exact: true });
const close = (frame) => frame.locator('.set-back').click();
const style = (frame, selector, name) => frame.evaluate(([s, n]) => { const el = document.querySelector(s); return el ? getComputedStyle(el)[n] : 'no ' + s; }, [selector, name]);
const go = (frame, path) => frame.evaluate((to) => { const [, name, id] = to.split('/'); if (id) window.__tdpPages.go(to); else window.__tdpPages.open(name); }, path);
const pick = (frame, well, color) => frame.locator(`[data-well="${well}"]`).evaluate((el, to) => {
  el.value = to;
  ['input', 'change'].forEach((type) => el.dispatchEvent(new Event(type, { bubbles: true })));
}, color);
// A picture of noise, which no format makes small
const noise = (page, width, height) => page.evaluate(([w, h]) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), draw = canvas.getContext('2d'), image = draw.createImageData(w, h);
  for (let i = 0; i < image.data.length; i++) image.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
  draw.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png').split(',')[1];
}, [width, height]).then((text) => Buffer.from(text, 'base64'));
async function choose(t, frame, buffer) {
  const chooser = t.page.waitForEvent('filechooser');
  await frame.locator('[data-do="row:Chat Background Image"]').click();
  await (await chooser).setFiles({ name: 'back.png', mimeType: 'image/png', buffer });
  await t.until('the picture', async () => (await frame.locator('.app > .chat-bg').count()) === 1 || 'none');
}
const banner = async (frame, type, text) => {
  await frame.locator('[data-do="addEntry:banners"]').click();
  await frame.locator('[data-entry$=":text"]').last().fill(text);
  await frame.locator('[data-entry$=":type"]').last().selectOption(type);
};
const banners = (frame) => frame.evaluate(() => [...document.querySelectorAll('.banners [data-banner]:not([inert])')].map((el) => el.innerText.replace(/[\s×]*$/, '').trim().replace(/\s*\n\s*/g, ' | ')));

module.exports = {
  'Font Family changes the text everywhere but in code, while one types, and goes back': async (t) => {
    let frame = await t.mock();
    const fonts = (selectors) => Promise.all(selectors.map((s) => style(frame, s, 'fontFamily')));
    const TEXT = ['body', '.side-item', '.message-listitem .msg-text', '.set-main input', '.set-main button'], CODE = ['.message-listitem pre'];
    await settings(frame, 'p:Preferences');
    const before = await fonts([...TEXT, ...CODE]);
    await row(frame, 'Font Family').click();
    t.is('the font with an empty field', await fonts(TEXT), before.slice(0, TEXT.length));
    t.is('the hint of the field', await frame.locator('[data-key="Display/"]').getAttribute('placeholder'), 'Aptos');
    await frame.locator('[data-key="Display/"]').pressSequentially('Georgia');
    for (const [i, font] of (await fonts(TEXT)).entries()) if (!/^"?Georgia/.test(font)) throw new Error(`${TEXT[i]} has the font ${font}`);
    t.is('the font of code', await fonts(CODE), before.slice(TEXT.length));
    frame = await t.mode('light');
    t.is('the font in the other mode', /^"?Georgia/.test(await style(frame, 'body', 'fontFamily')), true);
    await settings(frame, 'p:Preferences');
    await row(frame, 'Font Family').click();
    t.is('the font once it is Default again', await fonts(TEXT), before.slice(0, TEXT.length));
  },

  'Accessibility Mode strengthens the texts of every part, in both modes, and lets go of them': async (t) => {
    let frame = await t.mock();
    // How light the element is that says this, or that this selector finds
    const light = (what, pseudo, color) => frame.evaluate(([w, p, c]) => {
      const says = (el) => [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim().startsWith(w));
      const el = [...document.querySelectorAll(/^[.[]|^html$/.test(w) ? w : 'body *')].find((one) => one.getClientRects().length && (/^[.[]|^html$/.test(w) || says(one)));
      if (!el) return 'nowhere';
      const draw = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      draw.fillStyle = c ? getComputedStyle(el).getPropertyValue(c) : getComputedStyle(el, p).color;
      draw.fillRect(0, 0, 1, 1);
      const [r, g, b] = draw.getImageData(0, 0, 1, 1).data;
      return Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    }, [what, pseudo, color]);
    const turn = async (on) => {
      await settings(frame, 'p:Preferences');
      if ((await row(frame, 'Accessibility Mode').getAttribute('aria-checked')) !== String(on)) await row(frame, 'Accessibility Mode').click();
      await frame.waitForTimeout(50);
      t.is('the classes on <html> and the message box', await frame.evaluate(() => [document.documentElement.classList.contains('high-contrast'), document.querySelector('[data-composer-id]').classList.contains('focus-within:outline')]), [on, on]);
    };
    const PLACES = {
      '/': ['Folders', '.brand .brand-bell', '.side-item .age', '.message-listitem .buttons > button', 'Thought for'], '/library': ['Updated at', '.page-view input'],
      '/workspace/models': ['Owner'], '/channels/general': ['Today at'], '/calendar': ['Wed'], '/automations': ['Monthly 1'],
    };
    const all = async () => {
      const got = {};
      for (const [path, texts] of Object.entries(PLACES)) {
        if (path !== '/') await go(frame, path); else await frame.evaluate(() => window.__tdpOpenChat('default'));
        await frame.waitForTimeout(250);
        for (const what of texts) got[`${what} (${path})`] = await light(what, / input$/.test(what) ? '::placeholder' : null);
      }
      await settings(frame, 'p:Preferences');
      got.Settings = await light('.set-search');
      await close(frame);
      return got;
    };
    const waiting = async () => {
      await frame.evaluate(() => window.__tdpOpenChat('default'));
      await frame.waitForTimeout(100);
      return frame.evaluate(() => [...document.querySelectorAll('.message-listitem .buttons > button')].filter((el) => getComputedStyle(el).opacity === '0').length);
    };
    for (const mode of ['dark', 'light']) {
      if (mode === 'light') frame = await t.mode('light');
      // Measured at once, not on the way there
      await frame.addStyleTag({ content: '* { transition: none !important; }' });
      const before = await all();
      if (!await waiting()) throw new Error('no button waits for the mouse without the mode');
      await turn(true);
      await close(frame);
      const strong = await all();
      // app.css: every one of them is the same step of the palette then
      const step = await light('html', null, '--color-base-' + (mode === 'dark' ? 300 : 700));
      t.is(`the texts in ${mode}`, strong, Object.fromEntries(Object.keys(before).map((what) => [what, step])));
      t.is(`the texts in ${mode} that were like that before`, Object.keys(before).filter((what) => Math.abs(before[what] - step) < 12), []);
      t.is(`buttons that wait for the mouse in ${mode}`, await waiting(), 0);
      await turn(false);
      await close(frame);
      t.is(`the texts in ${mode} once it is off again`, await all(), before);
    }
  },

  'Settings hides all of the chat behind it, its buttons in Accessibility Mode included': async (t) => {
    const frame = await t.mock();
    const shown = () => frame.evaluate(() => [...document.querySelectorAll('.app *')].filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length);
    await settings(frame, 'p:Preferences');
    await row(frame, 'Accessibility Mode').click();
    t.is('what shows of the chat behind Settings', await shown(), 0);
    await close(frame);
    t.is('that the chat is back once Settings is closed', await shown() > 100, true);
    t.is('the buttons of a message', await frame.locator('.message-listitem [aria-label="Edit"]').first().isVisible(), true);
  },

  'Accessibility Mode lasts through a rebuild and everything it swaps is in the mock': async (t) => {
    let frame = await t.mock();
    await settings(frame, 'p:Preferences');
    await row(frame, 'Accessibility Mode').click();
    await close(frame);
    frame = await t.mode('light');
    t.is('the class in the other mode', await frame.evaluate(() => document.documentElement.classList.contains('high-contrast')), true);
    // Looked for without the mode, as it takes away what some of them are found by
    await settings(frame, 'p:Preferences');
    await row(frame, 'Accessibility Mode').click();
    await close(frame);
    let missing = await frame.evaluate(() => window.__tdpPages.swaps);
    const click = (selector) => frame.locator(selector).first().click();
    const dialog = (name) => async () => { await t.page.keyboard.press('Escape'); await t.page.keyboard.press('Escape'); await settings(frame, name); };
    const to = (path) => () => go(frame, path);
    for (const step of [
      () => {}, () => frame.locator('.message-listitem [aria-label="Edit"]').first().evaluate((el) => el.click()), () => click('.input-wrap [aria-haspopup="listbox"]'),
      () => t.page.keyboard.press('Escape'),
      async () => { await click('.input-wrap [aria-label="More"]'); await frame.getByText('Attachments', { exact: true }).click(); await frame.getByText('Attach Webpage', { exact: true }).click(); },
      async () => { await t.page.keyboard.press('Escape'); await frame.setInputFiles('[data-box="picker"]', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') }); await frame.locator('[aria-label="Remove File"]').first().waitFor(); },
      async () => { await frame.evaluate(() => window.__tdpOpenChat('new')); await click('.input-wrap [aria-haspopup="listbox"]'); },
      async () => { await t.page.keyboard.press('Escape'); await go(frame, '/library/palette'); }, to('/workspace/tools'), to('/channels/general'), to('/calendar'), () => click('[data-do="mini"]'),
      async () => { await t.page.keyboard.press('Escape'); await go(frame, '/automations'); await click('.page-view [data-do="open"], .page-view [data-open]'); await frame.locator('.page-view [data-do="expand"]').first().waitFor(); },
      async () => { await go(frame, '/workspace/models'); await click('.page-view [data-do^="menu:"]'); await click('.page-menu .mi'); },
      dialog('a:Users'), dialog('p:Personalization'),
      async () => { await dialog('p:Data Controls')(); await frame.getByText('Archive All', { exact: true }).click(); await click('.confirm-panel .yes'); await settings(frame, 'p:Archived Chats'); },
      async () => { await dialog('p:Data Controls')(); await click('[data-do="row:Manage Files"]'); },
    ]) {
      await step();
      await t.page.waitForTimeout(150);
      missing = await frame.evaluate((all) => all.filter((selector) => !document.querySelector(selector)), missing);
    }
    t.is('what of it is nowhere', missing, []);
  },

  'Colors win over the palette of the theme in their own mode, until Reset': async (t) => {
    let frame = await t.mock();
    const look = () => frame.evaluate(() => [getComputedStyle(document.body).backgroundColor, ...['--app-bg', '--app-fg', '--app-base-0', '--app-base-500', '--app-base-900'].map((name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim())]);
    const before = await look();
    await settings(frame, 'p:Preferences');
    await pick(frame, 'bg', '#0b2a2a');
    await pick(frame, 'fg', '#ffeecc');
    const own = await look();
    t.is('the page and the two colors', own.slice(0, 3), [own[0], '#0b2a2a', '#ffeecc']);
    if (own[0] === before[0]) throw new Error('the page still has the background ' + own[0]);
    if (own.slice(3).some((color, i) => color === before[i + 3])) throw new Error('a step of the palette is still that of the theme: ' + JSON.stringify([before, own]));
    frame = await t.mode('light');
    t.is('own colors in the other mode', await frame.evaluate(() => document.documentElement.classList.contains('own-colors')), false);
    frame = await t.mode('dark');
    t.is('the colors after two rebuilds', await look(), own);
    await settings(frame, 'p:Preferences');
    await frame.locator('[data-do^="resetColors"]').first().click();
    t.is('the colors after Reset', await look(), before);

    // The palette of the theme may change in the meantime
    await pick(frame, 'bg', '#0b2a2a');
    const mine = await look();
    await t.page.locator('#h').evaluate((el) => { el.value = 20; ['input', 'change'].forEach((type) => el.dispatchEvent(new Event(type, { bubbles: true }))); });
    await t.page.waitForTimeout(900);
    t.is('own colors while the palette changes', await look(), mine);
    // And so may the theme
    await t.page.selectOption('#preset', 'ruby.json');
    await t.until('the other theme in the mock', () => frame.evaluate((hue) => document.getElementById('theme-vars').textContent.includes(`--tdp-hue: ${hue};`), require('../../themes/ruby.json').dark.h));
    await t.page.waitForTimeout(300);
    t.is('own colors with another theme', await look(), mine);
    await frame.locator('[data-do^="resetColors"]').first().click();
    const now = await look();
    if (now[4] === before[4]) throw new Error('Reset brings back the palette of before the change');
    await t.mode('light');
    frame = await t.mode('dark');
    t.is('the palette after Reset, and that of a new frame', now, await look());
  },

  'Chat Background Image lies behind the chat, lasts through a rebuild and goes with Reset': async (t) => {
    let frame = await t.mock();
    const button = () => frame.locator('[data-do="row:Chat Background Image"]');
    const size = () => frame.evaluate(async () => {
      const image = new Image(), url = document.querySelector('.chat-bg > div').style.backgroundImage.slice(5, -2);
      image.src = url;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight, url.slice(0, 16)];
    });
    await settings(frame, 'p:Preferences');
    t.is('the button', (await button().innerText()).trim(), 'Upload');
    await choose(t, frame, await noise(t.page, 60, 40));
    t.is('the button with a picture', (await button().innerText()).trim(), 'Reset');
    t.is('a small picture', (await size()).slice(0, 2), [60, 40]);
    await close(frame);
    t.is('what is on top in the middle of the chat', await frame.evaluate(() => !!document.elementFromPoint(innerWidth / 2 + 100, innerHeight / 2).closest('.chat-bg')), false);
    t.is('the page over it is see-through', await style(frame, 'main', 'backgroundColor'), 'rgba(0, 0, 0, 0)');
    frame = await t.mode('light');
    t.is('the picture in the other mode', (await size()).slice(0, 2), [60, 40]);
    await settings(frame, 'p:Preferences');
    await button().click();
    t.is('the picture after Reset', await frame.locator('.chat-bg').count(), 0);
    await choose(t, frame, await noise(t.page, 2400, 1200));
    t.is('a large one is made smaller', (await size()).slice(0, 2), [1920, 960]);
  },

  'Banners stand over the chat with their types and Markdown, and can be closed': async (t) => {
    let frame = await t.mock();
    await settings(frame, 'a:Interface');
    await banner(frame, 'Info', 'Welcome to **Open WebUI**, see [the docs](https://docs.openwebui.com)');
    await banner(frame, 'Warning', 'Down on <b>Friday</b>\nfrom 6 to 7 PM');
    await banner(frame, 'Error', '<img src=x onerror=alert(1)>');
    await banner(frame, 'Success', ' ');
    await close(frame);
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    const all = ['INFO | Welcome to Open WebUI, see the docs', 'WARNING | Down on Friday | from 6 to 7 PM', 'ERROR | <img src=x onerror=alert(1)>'];
    const plain = async () => (await banners(frame)).map((text) => text.replace(/^\w+/, (type) => type.toUpperCase()));
    await t.until('the banners', async () => JSON.stringify(await plain()) === JSON.stringify(all) || plain());
    t.is('their tags', await frame.evaluate(() => ['b, strong', 'a[href="https://docs.openwebui.com"]', 'br', 'img'].map((tag) => document.querySelectorAll('.banners ' + tag).length)), [2, 1, 1, 0]);
    t.is('their colors', new Set(await frame.evaluate(() => [...document.querySelectorAll('.banners [data-banner]')].map((el) => getComputedStyle(el.querySelector('[class*="bg-"][class*="/20"]')).backgroundColor))).size, 3);
    await t.until('all of them in sight', async () => { const seen = await frame.evaluate(() => [...document.querySelectorAll('.banners [data-banner]')].map((el) => getComputedStyle(el).opacity)); return seen.join() === '1,1,1' || seen; });
    await frame.locator('[aria-label="Close Banner"]').first().click();
    await t.until('the banners once the first is closed', async () => (await plain()).length === 2 || plain());
    frame = await t.mode('light');
    await t.until('the banners in the other mode', async () => (await plain()).length === 2 || plain());
  },

  'What Settings > Features has switched off is gone everywhere, and comes back': async (t) => {
    let frame = await t.mock();
    const seen = (selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].filter((el) => el.getClientRects().length).length, selector);
    const PLACES = {
      Channels: '.side-section[data-section-id="channels"]', Folders: '.side-section[data-section-id="folders"]', 'User Status': '.side-user .status-dot',
      Notifications: '.brand-bell', 'Message Rating': '.message-listitem [aria-label="Good Response"]',
    };
    const PAGES = { Calendar: ['/calendar'], Automations: ['/automations'], Channels: ['/channels/general'], Notes: ['/library/palette'], Canvas: ['/canvases/layers'], Artifacts: ['/artifacts/contrast'] };
    const barred = async (path) => { await go(frame, path); await frame.waitForTimeout(120); return (await frame.locator('main').innerText()).includes('You do not have permission to access this resource.'); };
    const all = [...new Set([...Object.keys(PLACES), ...Object.keys(PAGES)])];
    const flip = async () => { await settings(frame, 'a:Features'); for (const name of all) await row(frame, name).click(); await close(frame); };
    const state = async () => {
      const got = {};
      for (const [name, [path]] of Object.entries(PAGES)) got[path] = !await barred(path);
      await frame.evaluate(() => window.__tdpOpenChat('default'));
      await frame.waitForTimeout(150);
      for (const [name, selector] of Object.entries(PLACES)) got[name] = await seen(selector) > 0;
      got.library = await seen('.side-pages [data-page="library"]') > 0;
      await frame.locator('#side-user').click();
      const menu = await frame.locator('.user-menu').innerText();
      for (const name of ['Calendar', 'Automations']) got['menu: ' + name] = menu.includes(name);
      await t.page.keyboard.press('Escape');
      return got;
    };
    const every = (value, of) => Object.fromEntries(Object.keys(of).map((name) => [name, value]));
    const before = await state();
    t.is('what is there at first', before, every(true, before));
    await flip();
    t.is('what is there without them', await state(), every(false, before));
    frame = await t.mode('light');
    t.is('what is there in the other mode', await state(), every(false, before));
    await flip();
    t.is('what is there again', await state(), before);
  },

  'Visible controls take rows out of Settings, and Archive out of the menus': async (t) => {
    const frame = await t.mock();
    const look = async () => {
      await settings(frame, 'p:Preferences');
      const got = [await row(frame, 'Widescreen Mode').count(), await frame.locator('.set-item', { hasText: 'Usage' }).count()];
      await close(frame);
      await frame.locator('.side-item[data-chat="oklch"]').hover();
      await frame.locator('.side-item[data-chat="oklch"] .chat-actions').first().click();
      const menu = frame.locator('.tdp-menu .mi', { hasText: 'Delete' });
      await menu.waitFor();
      got.push(await frame.locator('.tdp-menu .mi', { hasText: 'Archive' }).count());
      await t.page.keyboard.press('Escape');
      return got;
    };
    const flip = async () => {
      await settings(frame, 'a:Interface');
      if (!await frame.locator('[data-scope="visible"]').count()) await row(frame, 'Visible controls').click();
      for (const [fold, names] of [['Settings', ['Usage', 'Widescreen Mode']], ['Chat', ['Archive']]]) {
        const part = frame.locator('[data-scope="visible"] > div', { has: frame.locator(`[data-do="fold:visible/${fold}"]`) });
        if (!await part.getByRole('switch').count()) await part.locator('button').first().click();
        for (const name of names) await part.getByLabel(name, { exact: true }).click();
      }
      await close(frame);
    };
    t.is('what is there at first', await look(), [1, 1, 1]);
    await flip();
    t.is('what is there without them', await look(), [0, 0, 0]);
    await flip();
    t.is('what is there again', await look(), [1, 1, 1]);
  },

  'The name and the initials of Settings > Profile are those of the sidebar': async (t) => {
    let frame = await t.mock();
    await settings(frame, 'p:Profile');
    await frame.locator('[data-key="Profile/Name"]').fill('Ada Marie Park');
    await frame.getByText('Initials', { exact: true }).click();
    const names = () => frame.evaluate(() => [...new Set([...document.querySelectorAll('[data-me]')].map((el) => el.textContent))]);
    const initials = () => frame.evaluate(() => getComputedStyle(document.querySelector('.side-user .avatar'), '::after').content);
    t.is('the names', await names(), ['Ada Marie Park']);
    t.is('the initials', await initials(), '"AP"');
    await close(frame);
    frame = await t.mode('light');
    await frame.locator('#side-user').click();
    await frame.locator('.user-menu', { hasText: 'Ada Marie Park' }).waitFor();
    await t.page.keyboard.press('Escape');
    await go(frame, '/library');
    await frame.locator('.page-view', { hasText: 'Ada Marie Park' }).waitFor();
    t.is('the initials in the other mode', await initials(), '"AP"');
  },
};
