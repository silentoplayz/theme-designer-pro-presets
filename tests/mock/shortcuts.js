const KEYBOARD = 'Enable Keyboard Shortcuts';

module.exports = {
  'the switch on the Keyboard page turns every shortcut off and on again, and the keys beside the menus with them': async (t) => {
    const { page, mock, is, until } = t;
    let frame = await mock();
    const settings = () => frame.locator('.set-panel').count(), search = () => frame.locator('.modal [data-search-box]').count();
    const isClosed = () => frame.evaluate(() => document.querySelector('.app').classList.contains('collapsed'));
    const pages = () => frame.evaluate(() => !!window.__tdpPages.active());
    const focusField = () => frame.evaluate(() => { document.activeElement.blur(); document.body.tabIndex = -1; document.body.focus(); });
    const hints = () => frame.evaluate(() => [...document.querySelectorAll('.side-pages [data-hotkey]')].map((it) => it.textContent));
    const flip = () => frame.getByRole('switch', { name: KEYBOARD }).click();
    await frame.locator('#sidebar-new-chat-button').click();
    is('the keys beside the sidebar\'s rows', await hints(), ['Ctrl+Shift+O', 'Ctrl+K']);

    await focusField();
    await page.keyboard.press('Control+/');
    await until('Ctrl+/ opens the page of the shortcuts', async () => await frame.getByRole('switch', { name: KEYBOARD }).count() === 1);
    await flip();
    is('no keys beside the rows', await hints(), ['', '']);
    // Escape closes a dialog either way
    await page.keyboard.press('Escape');
    await until('Escape closes Settings', async () => !await settings());

    const was = await isClosed();
    await focusField();
    for (const keys of ['Control+k', 'Control+.', 'Control+/', 'Control+Shift+S', 'Control+Alt+Shift+N']) await page.keyboard.press(keys);
    is('nothing happens', [await search(), await settings(), await isClosed(), await pages()], [0, 0, was, false]);
    await frame.evaluate(() => window.__tdpPages.open('library'));
    await focusField();
    await page.keyboard.press('/');
    is('nor in the Library', await frame.evaluate(() => document.activeElement.matches('[data-search]')), false);

    // The frame is built anew for the other mode
    frame = await t.mode('light');
    await focusField();
    await page.keyboard.press('Control+k');
    is('still off in the other mode', await search(), 0);

    await frame.evaluate(() => window.__tdpDialogs.settings('p:Keyboard'));
    await flip();
    await page.keyboard.press('Escape');
    await focusField();
    await page.keyboard.press('/');
    await until('/ goes to the Library\'s search', () => frame.evaluate(() => document.activeElement.matches('[data-search]')));
    await focusField();
    await page.keyboard.press('Control+Shift+S');
    is('the sidebar', await isClosed(), !was);
    await page.keyboard.press('Control+k');
    await until('Ctrl+K opens Search', async () => await search() === 1);
    await page.keyboard.press('Escape');
    await until('Escape closes it', async () => !await search());
    await page.keyboard.press('Control+.');
    await until('Ctrl+. opens Settings', async () => await settings() === 1);
    await page.keyboard.press('Control+.');
    await until('and closes it', async () => !await settings());
    is('the keys are back', await hints(), ['Ctrl+Shift+O', 'Ctrl+K']);
  },

  'a shortcut that was changed works with its new keys only, until Reset Defaults, which leaves the switch alone': async (t) => {
    const { page, mock, is, until } = t, frame = await mock();
    const row = 'Global/Search', search = () => frame.locator('.modal [data-search-box]').count();
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Keyboard'));
    await frame.locator(`[data-do="record:${row}"]`).click();
    await page.keyboard.press('Control+Shift+;');
    is('the new keys', await frame.locator(`[data-do="record:${row}"]`).innerText(), 'Ctrl+Shift+;');
    is('beside the sidebar\'s row', await frame.locator('.side-pages [data-hotkey="Search"]').textContent(), 'Ctrl+Shift+;');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k');
    is('the old ones', await search(), 0);
    await page.keyboard.press('Control+Shift+;');
    await until('the new ones open Search', async () => await search() === 1);
    await page.keyboard.press('Escape');

    await frame.evaluate(() => window.__tdpDialogs.settings('p:Keyboard'));
    await frame.getByRole('switch', { name: KEYBOARD }).click();
    await frame.getByRole('button', { name: 'Reset Defaults' }).click();
    is('the keys again', await frame.locator(`[data-do="record:${row}"]`).innerText(), 'Ctrl+K');
    is('the switch', await frame.getByRole('switch', { name: KEYBOARD }).getAttribute('aria-checked'), 'false');
  },
};
