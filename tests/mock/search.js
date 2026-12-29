const DIALOG = '.modal.tdp-modal:last-of-type';

module.exports = {
  'Search finds chats, notes and messages, filters them and opens the hit': async (t) => {
    const { page, mock, until, is } = t;
    let frame = await mock();
    await frame.locator('#sidebar-search-button').click();
    const field = frame.locator('[data-search-input]'), hits = () => frame.locator('[data-hit]').allInnerTexts();
    await field.pressSequentially('color');
    const kinds = await frame.evaluate(() => [...new Set([...document.querySelectorAll('[data-hit]')].map((row) => (row.innerText.match(/Personal chat|(Personal|Shared) note|Theme work|#general/) || [''])[0]))].filter(Boolean).sort());
    is('what "color" finds', kinds, ['#general', 'Personal chat', 'Personal note', 'Shared note', 'Theme work']);

    await field.fill('');
    await field.pressSequentially('ta');
    await page.keyboard.press('Tab');
    is('the word Tab completes', await field.inputValue(), 'tag:');
    await page.keyboard.press('Enter');
    is('the tag that Enter takes', await field.inputValue(), 'tag:color ');
    await until('the chats of the tag', async () => (await hits()).length === 3 || hits());

    await field.fill('');
    await page.keyboard.press('Control+k');
    is('the first of the actions', (await frame.locator('[data-slot="panel"] button').first().innerText()).split('\n')[0], 'Open result');
    await page.keyboard.press('Escape');
    is('the panel after Escape', await frame.locator('[data-slot="panel"] button').count(), 0);
    await frame.locator('[data-do="panel:filters"]').click();
    await frame.locator('[data-do="panel:location"]').click();
    await frame.locator('[data-do="scope:channel:design"]').click();

    frame = await t.mode('light');
    is('the filter in a new mode', await frame.locator('[aria-label="Remove location filter"]').innerText(), 'design');
    is('where every hit is from', await frame.evaluate(() => [...document.querySelectorAll('[data-hit]')].every((row) => row.innerText.includes('#design'))), true);
    await frame.locator('[data-search-input]').focus();
    await page.keyboard.press('Enter');
    is('dialogs once a hit is open', await frame.locator(DIALOG).count(), 0);
    await frame.locator('.ch-message.highlight').waitFor();
  },

  'a link in the preview of Search puts a palette on with Search still open, and opens a page without it': async (t) => {
    let frame = await t.mock();
    const show = async () => { await frame.evaluate(() => window.__tdpDialogs.search()); await frame.fill('[data-search-input]', 'Palettes that work'); await frame.waitForSelector('[data-note-preview] a'); };
    await show();
    await frame.locator('[data-note-preview] a[href="/palette/150-20-14"]').click();
    await t.until('the notice', async () => (await frame.locator('[data-sonner-toast]').allTextContents()).some((s) => s.includes('hue 150')) || 'none');
    t.is('Search', await frame.locator('[data-search-input]').isVisible(), true);
    await frame.locator('[data-note-preview] a[href^="/notes/"]').first().click();
    await t.until('no Search', async () => !(await frame.locator('[data-search-input]').isVisible()) || 'still open');
    t.is('the note', await frame.locator('.page-view:visible #note-editor').isVisible(), true);
  },

  'Share gives people access and keeps it': async (t) => {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.share('oklch'));
    await frame.locator('[data-do="addAccess"]').click();
    await frame.locator('[role="checkbox"][aria-label="Mia Chen"]').click();
    await frame.locator('[data-do="grant"]').click();
    await frame.locator('#copy-and-share-chat-button').click();
    frame = await t.mode('light');
    t.is('the people in the list', await frame.locator(DIALOG).getByText('Mia Chen').count(), 1);
    t.is('the sharing mode', await frame.locator('[data-sharing]').inputValue(), 'Clone only');
    t.is('the main button', (await frame.locator('#copy-and-share-chat-button').innerText()).trim(), 'Update and Copy Link');
    await frame.locator('[data-do="deleteLink"]').click();
    await frame.locator(DIALOG).getByRole('button', { name: 'Delete' }).click();
    t.is('the people after the link is gone', await frame.getByText('No access grants.').count(), 1);
  },

  'Settings keep a switch, a choice, a text and a shortcut, and say what Save would change': async (t) => {
    const { page, is } = t;
    let frame = await t.mock();
    const go = (name) => frame.evaluate((p) => window.__tdpDialogs.settings(p), name);
    const row = (label) => frame.locator('.set-main').getByLabel(label, { exact: true });
    await go('p:Keyboard');
    await frame.locator('[data-do="record:Global/Quick Open"]').click();
    await page.keyboard.press('Control+Shift+y');
    await go('a:Web Search');
    await row('Web Search').click();
    await row('Web Loader Engine').selectOption({ index: 1 });
    await row('Youtube Language').fill('de');

    frame = await t.mode('light');
    is('the switch', await row('Web Search').getAttribute('aria-checked'), 'true');
    is('the choice', await row('Web Loader Engine').evaluate((e) => e.selectedIndex), 1);
    is('the text', await row('Youtube Language').inputValue(), 'de');
    await frame.locator('.set-foot').getByText('3 Changes').click();
    is('a change in the dialog', /Youtube Language\s+en\s+de/.test(await frame.locator(DIALOG).innerText()), true);
    await frame.locator(DIALOG).getByRole('button', { name: 'Save' }).click();
    is('the footer after Save', (await frame.locator('.set-foot').innerText()).trim(), 'Save');
    await go('p:Keyboard');
    is('the shortcut', await frame.locator('[data-do="record:Global/Quick Open"]').innerText(), 'Ctrl+Shift+Y');
  },

  'About says what the mock is, as the line under the Studio\'s does, and leads to what it names': async (t) => {
    const frame = await t.mock(), about = () => frame.evaluate(() => window.__tdpDialogs.settings('p:About'));
    await about();
    const line = (await t.page.innerText('.studio-note')).replace(/\s+/g, ' ').trim(), said = (await frame.innerText('.set-main')).replace(/\s+/g, ' ');
    t.is('the same text', said.includes(line) || said, true);
    for (const [name, tab] of [['its Library', 'Start here'], ['the workspace', 'Models'], ['a channel', 'help']]) {
      await about();
      await frame.locator('.set-main').getByRole('button', { name }).click();
      t.is(name, await frame.evaluate(() => [document.querySelectorAll('.modal').length, document.querySelector('.panel-tab:not(.off)').textContent.trim()]), [0, tab]);
    }
    await about();
    await frame.locator('.set-main').getByRole('button', { name: 'Themes tab' }).click();
    t.is('the Themes tab', await frame.innerText('.set-item.active'), 'Themes');
  },

  'What Settings asks about happens after a yes, with Settings still open': async (t) => {
    const frame = await t.mock(), yes = () => frame.locator('.confirm-panel .yes').click();
    const chats = () => frame.evaluate(() => [...document.querySelectorAll('.side-scroll .side-item[data-chat]:not([data-chat="new"])')].filter((row) => row.offsetParent).length);
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Data Controls'));
    await frame.getByText('Archive All', { exact: true }).click();
    await yes();
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Archived Chats'));
    t.is('archived chats are listed', await frame.locator('.set-main [data-do^="unarchive:"]').count() > 5, true);
    await frame.locator('.set-main [data-do="unarchive:oklch"]').click();
    await t.page.keyboard.press('Escape');
    t.is('chats back in the sidebar', await chats(), 1);

    await frame.evaluate(() => window.__tdpDialogs.settings('a:General'));
    await frame.getByRole('button', { name: 'Add webhook' }).click();
    await frame.locator(DIALOG).getByLabel('URL').fill('https://example.com/events');
    await frame.locator(DIALOG).getByRole('button', { name: 'Save' }).click();
    t.is('the new webhook', await frame.locator('.set-main').getByRole('button', { name: 'example.com', exact: true }).count(), 1);
  },
  async 'a chat\'s Download says that nothing can be saved, in the sidebar and in its tab'(t) {
    const frame = await t.mock();
    for (const opens of ['.side-item[data-chat="oklch"] .chat-menu-btn', '.nav-chat-menu']) {
      await frame.evaluate((s) => document.querySelector(s).click(), opens);
      await frame.hover('.chat-menu [data-sub="download"]');
      await frame.click('text=Plain text (.txt)');
      await t.until('the notice', async () => { const got = await frame.evaluate(() => [...document.querySelectorAll('.tdp-toast')].map((x) => x.textContent).join()); return /can’t open or save files/.test(got) || got; });
      await frame.evaluate(() => document.querySelectorAll('.tdp-toast').forEach((x) => x.remove()));
    }
  },
  async 'a note\'s checklist looks in the preview of Search as it does in Open WebUI'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.search());
    await frame.fill('.modal input', 'Spring palette');
    await t.until('the preview', async () => (await frame.locator('.task-content').count()) > 1 || 'no checklist');
    const got = await frame.evaluate(() => [...document.querySelectorAll('.task-checkbox')].map((box) => {
      const text = box.nextElementSibling.firstElementChild, a = box.getBoundingClientRect(), b = text.getBoundingClientRect();
      return [box.checked === /line-through/.test(getComputedStyle(text).textDecorationLine), a.right <= b.left && a.top < b.bottom && b.top < a.bottom, getComputedStyle(box.parentElement).listStyleType];
    }));
    t.is('done ones struck through, text beside its box, bullets', [...new Set(got.map(String))], ['true,true,none']);
  },
};
