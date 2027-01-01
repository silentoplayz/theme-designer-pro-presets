// Backgrounds: the pictures of the designer's tab behind the mock's pages (docs/assets/mock/backgrounds.js)
const fs = require('fs');
// One white pixel, so that what lies over the picture is easy to read off
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4////fwAJ+wP9KobjigAAAABJRU5ErkJggg==', 'base64');
const ADDRESS = 'https://pictures.example/hills.png';
const picture = (size = 0) => ({ name: 'hills.png', mimeType: 'image/png', buffer: size ? Buffer.concat([PIXEL, Buffer.alloc(size)]) : PIXEL });

// The designer's own tab, and the mock around it
const open = async (t, theme = 'a') => [await t.designer('backgrounds', theme), await t.mock()];
const row = (place) => `.bg-card[data-item$=" ${place}"]`;
const press = (tab, place, does) => tab.evaluate((css) => document.querySelector(css).click(), `${row(place)} [data-control="${does}"]`);
const use = async (tab, place, url = ADDRESS) => {
  await tab.waitForSelector(row(place));
  if (await tab.evaluate((css) => document.querySelector(css).closest('.bg-address').hidden, `${row(place)} input[type="text"]`)) await press(tab, place, 'address');
  await tab.evaluate(([css, address]) => { const field = document.querySelector(css); field.value = address; field.nextElementSibling.click(); }, [`${row(place)} input[type="text"]`, url]);
};
const says = (tab, place) => tab.locator(row(place)).innerText();
const upload = (tab, place, what) => tab.setInputFiles(`${row(place)} input[type="file"]`, what);
// As long after a change as anybody needs at least: it goes to the mock a moment later
const close = async (frame) => { await new Promise((next) => setTimeout(next, 150)); await frame.evaluate(() => window.__tdpDialogs.closeModal(true)); };
const page = (frame, name, ...more) => frame.evaluate((a) => { window.__tdpPages.open(...a); }, [name, ...more]);
// What is drawn on an element, or before it: which picture, how much of it, on which level, and whether it is in sight
const drawn = (frame, css, before) => frame.evaluate(([c, b]) => {
  const e = document.querySelector(c);
  if (!e) return 'missing';
  const s = getComputedStyle(e, b ? '::before' : null), url = /url\("([^"]*)"\)/.exec(s.backgroundImage);
  return s.content === 'none' && b ? 'none' : [url ? url[1].slice(0, 22) : 'none', s.opacity, s.zIndex, s.visibility].join(' ');
}, [css, before]);
const behind = (frame) => drawn(frame, '.app', true);
// A change is drawn a moment later
const shows = (t, what, frame, want) => t.until(what, async () => { const got = await behind(frame); return got === want || got; });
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
    let [tab, frame] = await open(t);
    await use(tab, 'workspace', 'https://a.example/x");}*{display:none');
    await use(tab, 'workspace');
    await t.until('the card', async () => (await says(tab, 'workspace')).includes('pictures.example') || says(tab, 'workspace'));
    await close(frame);
    await shows(t, 'behind the chat', frame, 'none');
    await page(frame, 'workspace');
    await shows(t, 'behind the workspace', frame, `${HILLS} 1 -1 visible`);
    t.is('what would cover it', await frame.evaluate(() => ['.app', '.app main', '.app main > nav', '.sidebar-panel', '.page-view:not([hidden])'].map((css) => getComputedStyle(document.querySelector(css)).backgroundColor).filter((color) => color !== 'rgba(0, 0, 0, 0)')), []);
    await page(frame, 'calendar');
    await shows(t, 'behind the calendar', frame, 'none');
    // Side by side with the chat, a page has none: the picture would lie behind the chat, too
    await page(frame, 'workspace');
    await frame.click('.nav-split');
    await shows(t, 'nothing behind two panes', frame, 'none');
    await frame.click('.nav-split');
    [tab, frame] = await open(t);
    await t.until('its card again', async () => (await says(tab, 'workspace')).includes('pictures.example') || says(tab, 'workspace'));
    await press(tab, 'workspace', 'remove');
    await t.until('the card without it', async () => (await says(tab, 'workspace')).includes('No picture') || says(tab, 'workspace'));
    await close(frame);
    await shows(t, 'behind it afterwards', frame, 'none');
  },
  async 'an upload stays through a change of mode, with its opacity and the dimming, and a file that is no picture is refused'(t) {
    const [tab, frame] = await open(t);
    await tab.waitForSelector(row('notes'));
    await upload(tab, 'notes', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await t.until('what it says to a text', async () => /not a PNG/.test(await says(tab, 'notes')) || says(tab, 'notes'));
    await upload(tab, 'notes', picture());
    await t.until('the upload', async () => (await says(tab, 'notes')).includes('100%') || says(tab, 'notes'));
    if (!(await tab.evaluate((css) => getComputedStyle(document.querySelector(css + ' [style*="--picture"], ' + css)).getPropertyValue('--picture'), row('notes'))).startsWith('url("data:image/png')) throw new Error('its card has no picture');
    await t.put(tab, `${row('notes')} input[type="range"]`, 60);
    await t.put(tab, '#hidden-bg-dimming', 0);
    await t.mode('light');
    t.is('its values', [await tab.inputValue(`${row('notes')} input[type="range"]`), await tab.inputValue('#hidden-bg-dimming')], ['60', '0']);
    await close(frame);
    await page(frame, 'library');
    await shows(t, 'behind the library', frame, `${UPLOAD} 0.6 -1 visible`);
    const layer = await frame.evaluate(() => getComputedStyle(document.querySelector('.app'), '::before').backgroundImage.split('url(')[0]);
    if (/\/ 0\.[1-9]/.test(layer) || !/linear-gradient/.test(layer)) throw new Error('Dimming at 0% still draws ' + layer);
    // Somebody opens the designer again
    const [again] = await open(t);
    await t.until('the card of a designer that opens with it', async () => (await again.inputValue(`${row('notes')} input[type="range"]`).catch(() => 'not there')) === '60' || 'other');
  },
  async 'Settings and the sign-in page have pictures of their own, and only the instance\'s theme has the latter'(t) {
    let [tab, frame] = await open(t, 'p');
    await use(tab, 'settings');
    t.is('the sign-in page in one\'s own', await tab.locator(row('auth')).count(), 0);
    await shows(t, 'behind Settings', frame, `${HILLS} 1 -1 visible`);
    [tab, frame] = await open(t, 'a');
    await use(tab, 'auth');
    await t.until('its card', async () => (await says(tab, 'auth')).includes('pictures.example') || says(tab, 'auth'));
    await close(frame);
    await shows(t, 'behind the chat', frame, 'none');
    await frame.click('#side-user');
    await frame.locator('.app-dropdown-menu').getByText('Sign Out').click();
    t.is('behind the sign-in', await drawn(frame, '#auth-page > div.absolute'), `${HILLS} 1 auto visible`);
    await t.mode('light');
    t.is('behind it in Light', await drawn(frame, '#auth-page > div.absolute'), `${HILLS} 1 auto visible`);
  },
  async 'Tasks shows its picture behind the page and each task, and Teams behind a team\'s page alone'(t) {
    const [tab, frame] = await open(t);
    await use(tab, 'tasks');
    await use(tab, 'teams');
    await t.until('both', async () => (await says(tab, 'teams')).includes('pictures.example') || says(tab, 'teams'));
    await close(frame);
    await page(frame, 'tasks');
    await shows(t, 'behind Tasks', frame, `${HILLS} 1 -1 visible`);
    await page(frame, 'task', { id: 'link-color' }, 'link-color');
    await shows(t, 'behind a task', frame, `${HILLS} 1 -1 visible`);
    await page(frame, 'library');
    await shows(t, 'behind the library', frame, 'none');
    await frame.evaluate(() => window.__tdpPages.chat('team:design'));
    await shows(t, 'behind a team', frame, `${HILLS} 1 -1 visible`);
    await frame.evaluate(() => window.__tdpPages.chat('folder:theme-work'));
    await shows(t, 'behind a folder', frame, 'none');
  },
  async 'the Chat Background Image fades with its dimming, stays with the chat, and other pages can show it'(t) {
    let [tab, frame] = await open(t, 'p');
    await tab.waitForSelector(row('calendar'));
    await press(tab, 'calendar', 'chat');
    await close(frame);
    await page(frame, 'calendar');
    await shows(t, 'behind the calendar while there is none', frame, 'none');
    await chatPicture(t);
    [tab, frame] = await open(t, 'p');
    await t.put(tab, `${row('chat')} input[type="range"]`, 50);
    await t.put(tab, '#hidden-bg-dimming', 40);
    await close(frame);
    await shows(t, 'behind the calendar', frame, `${UPLOAD} 1 -1 visible`);
    const chat = () => frame.evaluate(() => { const box = document.querySelector('.chat-bg'); return getComputedStyle(box).display === 'none' ? 'hidden' : [...box.children].map((e) => getComputedStyle(e).opacity).join(' '); });
    t.is('the chat\'s own beside a page', await chat(), 'hidden');
    await page(frame, 'workspace');
    t.is('behind a page without a picture', [await behind(frame), await chat()], ['none', 'hidden']);
    await frame.locator('.panel-tab .tab-main').first().click();
    t.is('in the chat', [await behind(frame), await chat()], ['none', '0.5 0.2']);
    [tab, frame] = await open(t, 'p');
    await t.put(tab, `${row('chat')} input[type="range"]`, 0);
    await t.until('in the chat at 0%', async () => { const got = await chat(); return got === 'hidden' || got; });
  },
  async 'an animation runs over the pictures or under them'(t) {
    await t.page.goto(t.page.url().split(/[?#]/)[0] + '?fx#fx=firefly_meadow.js');
    const [tab, frame] = await open(t);
    await use(tab, 'workspace');
    await use(tab, 'settings');
    // The app starts a level of its own above the animation, or leaves its picture below it
    const level = (what, want) => t.until(what, async () => { const got = await frame.evaluate(() => [getComputedStyle(document.querySelector('#owui-theme-canvas-bg')).zIndex, getComputedStyle(document.querySelector('.app')).zIndex].join(' ')); return got === want || got; });
    await shows(t, 'behind Settings', frame, `${HILLS} 1 -1 visible`);
    await level('the animation and the app in Settings', '0 auto');
    await tab.evaluate(() => document.getElementById('hidden-bg-behind').click());
    await level('the same, switched off', '0 1');
    await close(frame);
    await level('in the chat, which has no picture', '0 auto');
    await page(frame, 'workspace');
    await level('in the workspace', '0 1');
  },
  async 'they stay out of the theme that is downloaded or linked to'(t) {
    const [tab] = await open(t);
    await tab.waitForSelector(row('workspace'));
    await upload(tab, 'workspace', picture());
    await t.until('the upload', async () => (await says(tab, 'workspace')).includes('100%') || says(tab, 'workspace'));
    const [download] = await Promise.all([t.page.waitForEvent('download'), t.page.click('#download')]);
    const file = fs.readFileSync(await download.path(), 'utf8');
    if (/_hiddenBackgrounds|data:image/.test(file)) throw new Error('the theme has the picture');
    const saved = await t.page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.stringify(localStorage) + location.href; });
    if (/data:image/.test(saved)) throw new Error('the page keeps the picture');
  },
};
