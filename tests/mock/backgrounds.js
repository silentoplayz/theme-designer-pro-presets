// Backgrounds: the designer's tab in the mock's Settings and its pictures behind the pages (docs/assets/mock/backgrounds.js)
const fs = require('fs');
// One white pixel, so that what lies over the picture is easy to read off
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4////fwAJ+wP9KobjigAAAABJRU5ErkJggg==', 'base64');
const ADDRESS = 'https://pictures.example/hills.png';
const picture = (size = 0) => ({ name: 'hills.png', mimeType: 'image/png', buffer: size ? Buffer.concat([PIXEL, Buffer.alloc(size)]) : PIXEL });

const tab = async (t, theme = 'a') => { const frame = await t.mock(); await frame.evaluate((id) => { window.__tdpDialogs.settings(id); document.querySelector('[data-part="backgrounds"]').click(); }, `${theme}:Themes`); return frame; };
const row = (place) => `[data-bg="${place}"]`;
const press = (frame, place, does) => frame.click(`${row(place)} [data-bg-do="${does}"]`);
const use = async (frame, place, url = ADDRESS) => { if (!await frame.isVisible(`${row(place)} input[type="text"]`)) await press(frame, place, 'address'); await frame.fill(`${row(place)} input[type="text"]`, url); await press(frame, place, 'use'); };
const slide = (frame, css, value) => frame.evaluate(([c, v]) => { const e = document.querySelector(c); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [css, value]);
const says = (frame, place, part = '.bg-says') => frame.locator(`${row(place)} ${part}`).innerText();
const close = (frame) => frame.evaluate(() => window.__tdpDialogs.closeModal(true));
const page = (frame, name, ...more) => frame.evaluate((a) => { window.__tdpPages.open(...a); }, [name, ...more]);
// What is drawn on an element, or before it: which picture, how much of it, on which level, and whether it is in sight
const drawn = (frame, css, before) => frame.evaluate(([c, b]) => {
  const e = document.querySelector(c);
  if (!e) return 'missing';
  const s = getComputedStyle(e, b ? '::before' : null), url = /url\("([^"]*)"\)/.exec(s.backgroundImage);
  return s.content === 'none' && b ? 'none' : [url ? url[1].slice(0, 22) : 'none', s.opacity, s.zIndex, s.visibility].join(' ');
}, [css, before]);
const behind = (frame) => drawn(frame, '.app', true);
const HILLS = ADDRESS.slice(0, 22), UPLOAD = 'data:image/png;base64,';
const chatPicture = async (t) => {
  const frame = await t.mock();
  await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
  const chooser = t.page.waitForEvent('filechooser');
  await frame.locator('[data-do="row:Chat Background Image"]').click();
  await (await chooser).setFiles(picture());
  await t.until('the chat\'s picture', async () => (await frame.locator('.app > .chat-bg').count()) === 1 || 'none');
  return frame;
};

module.exports = {
  async 'a picture from an address lies behind its page and no other, and Remove takes it away'(t) {
    let frame = await tab(t);
    await use(frame, 'workspace', 'http://pictures.example/a.png');
    t.is('what it says to http', await says(frame, 'workspace', '.bg-status'), 'Use an https:// address with no spaces, quotes or brackets.');
    await use(frame, 'workspace', 'https://a.example/x");}*{display:none');
    t.is('what it says to a bracket', await says(frame, 'workspace', '.bg-status'), 'Use an https:// address with no spaces, quotes or brackets.');
    await use(frame, 'workspace');
    t.is('the row', [await says(frame, 'workspace'), await says(frame, 'calendar')], ['From pictures.example', 'No picture']);
    await close(frame);
    t.is('behind the chat', await behind(frame), 'none');
    await page(frame, 'workspace');
    t.is('behind the workspace', await behind(frame), `${HILLS} 1 -1 visible`);
    t.is('what would cover it', await frame.evaluate(() => ['.app', '.app main', '.app main > nav', '.sidebar-panel', '.page-view:not([hidden])'].map((css) => getComputedStyle(document.querySelector(css)).backgroundColor).filter((color) => color !== 'rgba(0, 0, 0, 0)')), []);
    await page(frame, 'calendar');
    t.is('behind the calendar', await behind(frame), 'none');
    // Side by side with the chat, a page has none: the picture would lie behind the chat, too
    await page(frame, 'workspace');
    await frame.click('.nav-split');
    await t.until('nothing behind two panes', async () => (await behind(frame)) === 'none' || behind(frame));
    await frame.click('.nav-split');
    frame = await tab(t);
    await slide(frame, `${row('workspace')} input[type="range"]`, 40);
    await press(frame, 'workspace', 'remove');
    t.is('the row without it', [await says(frame, 'workspace'), await frame.locator(`${row('workspace')} [data-bg-do="remove"]`).count()], ['No picture', 0]);
    await close(frame);
    t.is('behind it afterwards', await behind(frame), 'none');
  },
  async 'an upload stays through a change of mode, with its opacity and the dimming, and one over 5 MB is refused'(t) {
    let frame = await tab(t);
    await frame.setInputFiles(`${row('notes')} input[type="file"]`, picture(5 * 1024 * 1024));
    t.is('what it says to a large one', await says(frame, 'notes', '.bg-status'), 'The picture is over 5 MB.');
    await frame.setInputFiles(`${row('notes')} input[type="file"]`, { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    if (!/not a PNG/.test(await says(frame, 'notes', '.bg-status'))) throw new Error('it takes a text file');
    await frame.setInputFiles(`${row('notes')} input[type="file"]`, picture());
    await t.until('the upload', async () => (await says(frame, 'notes')) === 'Uploaded picture' || says(frame, 'notes'));
    t.is('its address field', await frame.inputValue(`${row('notes')} input[type="text"]`), '');
    await slide(frame, `${row('notes')} input[type="range"]`, 60);
    await slide(frame, '[data-bg-dimming]', 0);
    frame = await t.mode('light');
    t.is('the tab in the new frame', await frame.locator('[data-part="backgrounds"]').getAttribute('aria-selected'), 'true');
    t.is('its values', [await says(frame, 'notes', '.bg-val'), await frame.inputValue('[data-bg-dimming]')], ['60%', '0']);
    await use(frame, 'notes');
    t.is('the opacity of the next one', await says(frame, 'notes', '.bg-val'), '60%');
    await close(frame);
    await page(frame, 'library');
    t.is('behind the library', await behind(frame), `${HILLS} 0.6 -1 visible`);
    const layer = await frame.evaluate(() => getComputedStyle(document.querySelector('.app'), '::before').backgroundImage.split('url(')[0]);
    if (/\/ 0\.[1-9]/.test(layer) || !/linear-gradient/.test(layer)) throw new Error('Dimming at 0% still draws ' + layer);
  },
  async 'Settings and the sign-in page have pictures of their own, and only the instance\'s theme has the latter'(t) {
    let frame = await tab(t, 'p');
    t.is('the sign-in page in one\'s own', await frame.locator(row('auth')).count(), 0);
    t.is('the rows', await frame.locator('.bg-name').allInnerTexts(), ['Chat Background Image', 'Workspace', 'Library (Notes)', 'Calendar', 'Tasks', 'Teams', 'Channels', 'Settings', 'Automations', 'Playground']);
    await use(frame, 'settings');
    t.is('behind Settings', await behind(frame), `${HILLS} 1 -1 visible`);
    t.is('the theme in use', await frame.locator('.set-item:has(.set-dot)').getAttribute('data-tab'), 'p:Themes');
    await frame.click('[data-tab="a:Themes"]');
    await use(frame, 'auth');
    t.is('the theme in use then', await frame.locator('.set-item:has(.set-dot)').getAttribute('data-tab'), 'a:Themes');
    await close(frame);
    t.is('behind the chat', await behind(frame), 'none');
    await frame.click('#side-user');
    await frame.locator('.app-dropdown-menu').getByText('Sign Out').click();
    t.is('behind the sign-in', await drawn(frame, '#auth-page > div.absolute'), `${HILLS} 1 auto visible`);
    frame = await t.mode('light');
    t.is('behind it in Light', await drawn(frame, '#auth-page > div.absolute'), `${HILLS} 1 auto visible`);
  },
  async 'Tasks shows its picture behind the page and each task, and Teams behind a team\'s page alone'(t) {
    let frame = await tab(t);
    await use(frame, 'tasks');
    await use(frame, 'teams');
    await close(frame);
    await page(frame, 'tasks');
    t.is('behind Tasks', await behind(frame), `${HILLS} 1 -1 visible`);
    await page(frame, 'task', { id: 'link-color' }, 'link-color');
    t.is('behind a task', await behind(frame), `${HILLS} 1 -1 visible`);
    await page(frame, 'library');
    t.is('behind the library', await behind(frame), 'none');
    await frame.evaluate(() => window.__tdpPages.chat('team:design'));
    t.is('behind a team', await behind(frame), `${HILLS} 1 -1 visible`);
    frame = await t.mode('light');
    t.is('behind it in Light', await behind(frame), `${HILLS} 1 -1 visible`);
    await frame.evaluate(() => window.__tdpPages.chat('folder:theme-work'));
    t.is('behind a folder', await behind(frame), 'none');
  },
  async 'the Chat Background Image fades with its dimming, stays with the chat, and other pages can show it'(t) {
    let frame = await tab(t, 'p');
    t.is('the row without one', await says(frame, 'chat'), 'Yours, set in Preferences. You have none yet');
    await press(frame, 'calendar', 'chat');
    t.is('the calendar\'s row', await says(frame, 'calendar'), 'Your chat image');
    await close(frame);
    await page(frame, 'calendar');
    t.is('behind the calendar while there is none', await behind(frame), 'none');
    frame = await chatPicture(t);
    frame = await tab(t, 'p');
    t.is('the row with one', await says(frame, 'chat'), 'Yours, set in Preferences');
    await slide(frame, `${row('chat')} input[type="range"]`, 50);
    await slide(frame, '[data-bg-dimming]', 40);
    await close(frame);
    t.is('behind the calendar', await behind(frame), `${UPLOAD} 1 -1 visible`);
    const chat = () => frame.evaluate(() => { const box = document.querySelector('.chat-bg'); return getComputedStyle(box).display === 'none' ? 'hidden' : [...box.children].map((e) => getComputedStyle(e).opacity).join(' '); });
    t.is('the chat\'s own beside a page', await chat(), 'hidden');
    await page(frame, 'workspace');
    t.is('behind a page without a picture', [await behind(frame), await chat()], ['none', 'hidden']);
    await frame.locator('.panel-tab .tab-main').first().click();
    t.is('in the chat', [await behind(frame), await chat()], ['none', '0.5 0.2']);
    frame = await tab(t, 'p');
    await slide(frame, `${row('chat')} input[type="range"]`, 0);
    await close(frame);
    t.is('in the chat at 0%', await chat(), 'hidden');
    // Gone from Preferences, gone from the calendar
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    await frame.locator('[data-do="row:Chat Background Image"]').click();
    await close(frame);
    await page(frame, 'calendar');
    t.is('behind the calendar afterwards', await behind(frame), 'none');
  },
  async 'an animation runs over the pictures or under them, and the switch says when there is none'(t) {
    let frame = await tab(t);
    t.is('the switch without an animation', [await frame.locator('[data-bg-behind]').isDisabled(), await frame.locator('[data-bg-why]').innerText()], [true, 'This mode has no Canvas FX animation, so there is nothing to put on top.']);
    await use(frame, 'workspace');
    await use(frame, 'settings');
    await t.page.goto(t.page.url().split(/[?#]/)[0] + '?fx#fx=firefly_meadow.js');
    frame = await tab(t);
    await use(frame, 'workspace');
    await use(frame, 'settings');
    t.is('the switch with one', [await frame.locator('[data-bg-behind]').isDisabled(), await frame.locator('[data-bg-behind]').isChecked()], [false, true]);
    // The app starts a level of its own above the animation, or leaves its picture below it
    const level = () => frame.evaluate(() => [getComputedStyle(document.querySelector('#owui-theme-canvas-bg')).zIndex, getComputedStyle(document.querySelector('.app')).zIndex].join(' '));
    t.is('the animation and the app in Settings', await level(), '0 auto');
    await frame.click('[data-bg-behind]');
    t.is('the same, switched off', await level(), '0 1');
    await close(frame);
    t.is('in the chat, which has no picture', await level(), '0 auto');
    await page(frame, 'workspace');
    t.is('in the workspace', await level(), '0 1');
  },
  async 'they stay out of the theme that is downloaded or linked to, and the gallery says what its preview can\'t show'(t) {
    const frame = await tab(t);
    await frame.setInputFiles(`${row('workspace')} input[type="file"]`, picture());
    await t.until('the upload', async () => (await says(frame, 'workspace')) === 'Uploaded picture' || says(frame, 'workspace'));
    const [download] = await Promise.all([t.page.waitForEvent('download'), t.page.click('#download')]);
    const file = fs.readFileSync(await download.path(), 'utf8');
    if (/_hiddenBackgrounds|data:image/.test(file)) throw new Error('the theme has the picture');
    const saved = await t.page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.stringify(localStorage) + location.href; });
    if (/data:image/.test(saved)) throw new Error('the page keeps the picture');

    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    const why = async (kind, file) => {
      await t.page.evaluate(async ([k, f]) => window.openPreview((await window.TDPUI.loadCatalog())[k].find((x) => x.file === f), k), [kind, file]);
      const preview = await tab(t);
      return [await preview.locator('[data-bg-behind]').isDisabled(), await preview.locator('[data-bg-why]').innerText()];
    };
    t.is('the switch over an animation', await why('canvasFx', 'firefly_meadow.js'), [true, 'This preview plays the animation behind the whole mock, so the pictures stay in front of it here.']);
    t.is('the switch over a gradient', await why('gradients', 'neon_drift.json'), [true, 'This mode has no Canvas FX animation, so there is nothing to put on top.']);
  },
  async 'a picture dropped on a card lands there, and its view follows both sliders'(t) {
    const frame = await tab(t), view = () => frame.evaluate(() => { const s = getComputedStyle(document.querySelector('[data-bg="calendar"] .bg-picture')); return [s.opacity, s.backgroundImage]; });
    const marked = await frame.evaluate((pixel) => {
      const data = new DataTransfer(), card = document.querySelector('[data-bg="calendar"] .bg-view'), more = { dataTransfer: data, bubbles: true, cancelable: true };
      data.items.add(new File([Uint8Array.from(atob(pixel), (c) => c.charCodeAt(0))], 'a.png', { type: 'image/png' }));
      card.dispatchEvent(new DragEvent('dragenter', more));
      const marks = document.querySelectorAll('.bg-card.is-over').length;
      card.dispatchEvent(new DragEvent('drop', more));
      return marks;
    }, PIXEL.toString('base64'));
    t.is('cards marked', marked, 1);
    await t.until('the picture', async () => (await says(frame, 'calendar')) === 'Uploaded picture' || says(frame, 'calendar'));
    const [, before] = await view();
    await slide(frame, `${row('calendar')} input[type="range"]`, 40);
    await slide(frame, '[data-bg-dimming]', 0);
    const [opacity, after] = await view();
    t.is('its opacity', opacity, '0.4');
    if (before === after || !after.includes('data:image/png')) throw new Error('the view doesn\'t follow Dimming');
  },
};
