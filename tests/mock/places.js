// The sidebar, folders, channels, the user menu, the sign-in page and two pages of Settings (docs/assets/mock/places.js)
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), selector);
const heads = (frame) => text(frame, '.side-section > .side-head h2');
const pages = (frame) => text(frame, '.side-pages .side-item .label');
async function openSidebar(t) {
  const frame = await t.mock();
  // Playwright scrolls the page while a menu still opens, and Chrome gives a click to a page that scrolls
  await t.page.addStyleTag({ content: 'html, body { height: 100vh !important; overflow: clip !important; }' });
  if (await frame.evaluate(() => document.querySelector('.app').classList.contains('collapsed'))) await frame.click('.sidebar-rail', { position: { x: 20, y: 400 } });
  return frame;
}
async function userMenu(frame, act) {
  await frame.click('#side-user');
  await frame.click(`.user-menu [data-act="do:${act}"]`);
}

module.exports = {
  async 'Sign Out leads to the sign-in page with what the theme shows there, and signing in leads back'(t) {
    let frame = await openSidebar(t);
    await userMenu(frame, 'signout');
    await frame.fill('#email', 'me@example.com');
    frame = await t.mode('light');
    t.is('the email after a new mode', await frame.inputValue('#email'), 'me@example.com');
    t.is('the app behind it', await frame.isVisible('.app'), false);
    t.is('forms and password fields', await frame.locator('#auth-page :is(form, [type=password])').count(), 0);
    const off = (name) => frame.evaluate((n) => document.getElementById('theme-' + n).media, name);
    t.is('custom CSS on the page', await off('customCss'), '');
    await frame.press('#password', 'Enter');
    await frame.waitForSelector('.app');
    t.is('what is left of the page', await frame.locator('#auth-page').count(), 0);
    // "Shows on" is part of the theme, and reaches the frame as a variable
    const vars = await t.page.evaluate(() => window.TDPEngine.themeVars({ customCssEnabled: true, customCSS: 'a{}', customCssShowAuth: false }, 'dark'));
    if (!JSON.stringify(vars).includes('--tdp-not-on-auth')) throw new Error('the frame does not hear of "Shows on"');
    await frame.evaluate(() => document.documentElement.style.setProperty('--tdp-not-on-auth', 'customCss'));
    await userMenu(frame, 'signout');
    t.is('custom CSS that only shows in the app', await off('customCss'), 'not all');
    await frame.click('[data-sign-in]');
    t.is('custom CSS in the app again', await off('customCss'), '');
  },
  async 'sections and pages leave the sidebar and come back, and a new mode keeps that'(t) {
    let frame = await openSidebar(t);
    t.is('the sections', await heads(frame), ['Pinned', 'Teams', 'Models', 'Channels', 'Folders', 'Chats']);
    await frame.click('[data-more="models"]');
    await frame.click('.side-menu .mi:has-text("Hide from sidebar")');
    await frame.click('#side-user');
    await t.page.keyboard.down('Shift');
    await frame.click('.menu-pin[data-act="do:pin:library"]');
    await frame.click('.menu-pin[data-act="do:pin:calendar"]');
    await t.page.keyboard.up('Shift');
    await frame.press('body', 'Escape');
    frame = await t.mode('light');
    t.is('the sections without Models', await heads(frame), ['Pinned', 'Teams', 'Channels', 'Folders', 'Chats']);
    t.is('the pages', await pages(frame), ['New Chat', 'Search', 'Workspace', 'Tasks', 'Calendar']);
    await frame.click('#side-user');
    await frame.hover('.user-menu [data-sub="sidebar"]');
    await frame.click('[role="menuitemcheckbox"]:has-text("Models")');
    t.is('the sections with Models', (await heads(frame)).length, 6);
    // The page of a folder is still there after a rebuild
    await frame.press('body', 'Escape');
    await frame.evaluate(() => window.__tdpPages.chat('folder:theme-work'));
    frame = await t.mode('dark');
    t.is('the folder in a new mode', await frame.isVisible('.folder-view'), true);
  },
  async 'a new folder takes a chat, shows it on its page, and starts one from there'(t) {
    let frame = await openSidebar(t);
    await frame.click('[data-add="folders"]');
    await frame.fill('#folder-name', 'Palettes');
    await frame.fill('#folder-system-prompt', 'Answer in OKLCH.');
    const [chooser] = await Promise.all([t.page.waitForEvent('filechooser'), frame.click('[data-picture]')]);
    await chooser.setFiles({ name: 'dot.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') });
    await t.until('Reset', async () => { const got = await frame.textContent('#folder-background-image-state'); return got === 'Reset' || got; });
    await frame.press('#folder-name', 'Enter');
    // Chrome doesn't pass a drag by Playwright's mouse on to a frame
    await frame.evaluate(() => {
      const dataTransfer = new DataTransfer(), row = document.querySelector('[data-chat="oklch"]'), to = document.querySelector('.side-folder[data-folder="Palettes"] .folder-row');
      [[row, 'dragstart'], [to, 'dragover'], [to, 'drop'], [row, 'dragend']].forEach(([at, name]) => at.dispatchEvent(new DragEvent(name, { bubbles: true, cancelable: true, dataTransfer })));
    });
    await frame.click('.side-folder[data-folder="Palettes"] .label');
    t.is('the tab', (await text(frame, '.panel-tab .tab-main'))[0], 'Palettes');
    const pictures = () => frame.locator('.chat-bg').count();
    t.is('its picture behind it', await pictures(), 1);
    await frame.click('.folder-view [data-tab="Chats"]');
    t.is('the chats in it', await text(frame, '.folder-list li button.truncate'), ['OKLCH color ramps']);
    await frame.click('#chat-input');
    await t.page.keyboard.type('A palette for autumn');
    await t.page.keyboard.press('Enter');
    await t.until('the new chat in the folder', async () => (await text(frame, '.side-folder[data-folder="Palettes"] .folder-children .label')).join() === 'A palette for autumn,OKLCH color ramps');
    t.is('its picture behind a chat', await pictures(), 0);
    frame = await t.mode('light');
    await frame.click('.side-folder[data-folder="Palettes"] .folder-row > .label');
    t.is('the chats after a new mode', (await text(frame, '.folder-list li button.truncate')).length, 2);
    t.is('its picture after a new mode', await pictures(), 1);
    await frame.click('.folder-view [data-tab="Overview"]');
    await frame.click('.folder-view [data-do="edit"]');
    t.is('its system prompt', await frame.inputValue('#folder-system-prompt'), 'Answer in OKLCH.');
    await frame.click('[data-picture]');
    await frame.press('#folder-name', 'Enter');
    await t.until('no picture', async () => (await pictures()) === 0 || 'still there');
  },
  async 'a channel is made, written in with a thread, kept in a new mode, and deleted with its tab'(t) {
    let frame = await openSidebar(t);
    await frame.click('[data-add="channels"]');
    await frame.fill('#channel-name', 'Color Talk');
    await frame.press('#channel-name', 'Enter');
    await frame.fill('[data-box="main"] textarea', 'Is **teal** still in?');
    await frame.press('[data-box="main"] textarea', 'Enter');
    await frame.hover('.ch-message');
    await frame.click('.ch-message [data-act="thread"]');
    await frame.fill('[data-box="thread"] textarea', 'It is.');
    await frame.press('[data-box="thread"] textarea', 'Enter');
    await frame.fill('[data-box="main"] textarea', 'half a thought');
    frame = await t.mode('light');
    t.is('the open tab', await text(frame, '.page-tab .t'), ['color-talk']);
    t.is('the message', await text(frame, '[data-log="main"] .ch-prose strong'), ['teal']);
    t.is('the thread', await text(frame, '[data-log="thread"] .ch-prose'), ['Is teal still in?', 'It is.']);
    t.is('the draft', await frame.inputValue('[data-box="main"] textarea'), 'half a thought');
    await frame.click('.ch-thread [data-act="unthread"]');
    t.is('the thread once closed', await frame.locator('.ch-thread').count(), 0);
    t.is('what stands beside the messages', await frame.evaluate(() => document.querySelector('[data-log="main"]').closest('.flex-1.relative').parentElement.innerText.match(/^0$/m)), null);
    await frame.click('.channel-page [data-act="options"]');
    await frame.click('.mi:has-text("Edit channel")');
    await frame.click('[data-delete]');
    await frame.click('.confirm-panel [data-do="yes"]');
    t.is('the tabs left', await frame.locator('.page-tab').count(), 0);
    t.is('the channels left', await text(frame, '.side-channel .truncate'), [...new Set(['general', 'design', 'theme-lab', ...t.contents.channels.map((c) => c.name)])]);
  },
  async 'Users sorts, searches and changes a role, Analytics shows one model alone, and a new mode keeps it'(t) {
    let frame = await openSidebar(t);
    const names = () => text(frame, '[data-users] tbody td:first-child .truncate');
    await userMenu(frame, 'users');
    await frame.click('[data-by="Name"]');
    t.is('the names in order', await names(), ['Amara Okafor', 'Jonas Weber', 'Kenji Mori', 'Leah Novak', 'Lucas Meyer', 'Mia Chen', 'Omar Haddad', 'Priya Nair', 'Sofia Rossi', 'You']);
    t.is('everyone who can be picked elsewhere', (await frame.evaluate(() => window.__tdpPages.people)).slice().sort(), await names());
    const groups = await frame.evaluate(() => window.__tdpPages.store('search').lists.groups.flatMap((g) => g.who)), shown = await frame.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-users] tbody tr')].map((row) => [row.querySelector('[data-role]').dataset.role, Number(row.children[3].textContent)])));
    Object.entries(shown).forEach(([who, n]) => t.is('the groups of ' + who, n, groups.filter((x) => x === who).length));
    await frame.click('[data-role="Priya Nair"]');
    await frame.click('.mi:has-text("Admin")');
    await frame.fill('[data-find]', 'priya');
    frame = await t.mode('light');
    t.is('the names found', await names(), ['Priya Nair']);
    t.is('the new role', await text(frame, '[data-role]'), ['Change User Roleadmin']);
    await frame.click('.set-item[data-tab="a:Analytics"]');
    await frame.click('[data-set="only:palette-helper"]');
    const colors = await frame.evaluate(() => new Set([...document.querySelectorAll('[data-point] span span')].map((bar) => bar.style.background)).size);
    t.is('the colors in the chart', colors, 1);
  },
};
