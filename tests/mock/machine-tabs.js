// The + in the tab bar, and what it opens on a machine (docs/assets/mock/machine-tabs.js)
const ALL = ['Files', 'New File', 'New Terminal', 'Browser', 'Desktop', 'Voice Note', 'New Chat', 'New Note', 'New Canvas'];
const plus = async (frame, text) => { await frame.locator('.tab-new').first().click(); if (text) await frame.locator('.page-popup [role="menuitem"]').filter({ hasText: text }).first().click(); };
const rows = (frame) => frame.locator('.page-popup [role="menuitem"] > .flex-1').allInnerTexts();
const pick = (frame, name) => frame.click(`#terminal-picker-options [data-name="${name}"]`);
const title = (frame) => frame.evaluate(() => (window.__tdpPages.active() || {}).title);
const type = async (t, frame, ...lines) => { const field = frame.locator('.term input').filter({ visible: true }).last(); await field.click(); for (const line of lines) { await field.fill(line); await field.press('Enter'); await t.until(`${line} is done`, async () => (await field.inputValue()) === ''); await t.page.waitForTimeout(60); } };
const said = (frame) => frame.locator('.term').filter({ visible: true }).last().locator('[data-out]').evaluate((e) => e.innerText);

module.exports = {
  async 'the + menu has the tabs of Open WebUI, with their keys, and only those that make sense'(t) {
    const frame = await t.mock();
    await plus(frame);
    t.is('all of them, and Comments beside a chat', await rows(frame), [...ALL, 'Comments']);
    t.is('their keys', await (await frame.locator('.page-popup [data-hotkey]').allInnerTexts()).slice(0, 9), ['Ctrl+Shift+E', 'Ctrl+Alt+N', 'Ctrl+`', 'Ctrl+Shift+B', 'Ctrl+Alt+D', 'Ctrl+Alt+M', 'Ctrl+Alt+O', 'Ctrl+Alt+Shift+N', 'Ctrl+Alt+Shift+C']);
    await t.page.keyboard.press('Escape');
    // Without a machine there is nothing to open on one, and Canvas can be switched off
    await frame.evaluate(() => { const T = window.__tdpPages; T.store('search').lists.machines = []; T.store('search').values['a:Features'] = { 'Features/Canvas': false }; });
    await plus(frame);
    t.is('without machines and Canvas', await rows(frame), ['New Chat', 'New Note', 'Comments']);
  },
  async 'a tab asks for a machine once, with the keyboard too, and the message box has it then'(t) {
    const frame = await t.mock();
    await plus(frame, 'New Terminal');
    const field = frame.getByRole('combobox', { name: 'Select a machine' });
    await field.fill('zzz');
    t.is('none is called that', await frame.locator('#terminal-picker-options').innerText(), 'No machines found');
    await field.fill('');
    await field.press('ArrowDown');
    await field.press('ArrowDown');
    await field.press('Enter');
    await t.until('the terminal', async () => /^user@workshop:~\$/.test(await frame.locator('.term .line').innerText()));
    t.is('the machine of the message box', await frame.evaluate(() => window.__tdpPages.machineNow.get()), 'Workshop');
    await plus(frame, 'Files');
    t.is('no second question', await frame.locator('#terminal-picker-options').count(), 0);
    t.is('the tab', await title(frame), 'Files');
  },
  async 'the terminal works on the files of the machine, and the other tabs see that'(t) {
    let frame = await t.mock();
    await plus(frame, 'New Terminal');
    await pick(frame, 'Workshop');
    await type(t, frame, 'mkdir -p notes/today', 'cd notes', 'echo "two words" > a.txt', 'echo more >> a.txt', 'cat a.txt', 'mv a.txt today', 'ls today', 'rm today', 'nano x', 'cd /etc', 'pwd');
    const text = await said(frame);
    for (const line of ['two words\nmore', 'a.txt', "rm: cannot remove 'today': Is a directory", 'bash: nano: command not found', 'bash: cd: /etc: No such file or directory', '/home/user/notes']) t.is(line, text.includes(line), true);
    await frame.locator('.term input').press('ArrowUp');
    t.is('the last command again', await frame.locator('.term input').inputValue(), 'pwd');
    await frame.locator('.term input').fill('cat to');
    await frame.locator('.term input').press('Tab');
    t.is('Tab finishes a name', await frame.locator('.term input').inputValue(), 'cat today/');
    await plus(frame, 'Files');
    t.is('the new folder', await frame.locator('.machine-files [data-file="notes/"]').count(), 1);
    frame = await t.mode('light');
    await frame.locator('.page-tab').filter({ hasText: 'bash' }).click();
    t.is('it stays', (await said(frame)).includes('two words\nmore'), true);
    await type(t, frame, 'clear');
    t.is('clear', (await said(frame)).trim(), '');
    await frame.locator('.term input').fill('exit');
    await frame.locator('.term input').press('Enter');
    await t.until('exit closes the tab', async () => await frame.locator('.page-tab').filter({ hasText: 'bash' }).count() === 0);
  },
  async 'a repository can be read in a terminal, and not changed'(t) {
    const frame = await t.mock();
    await plus(frame, 'New Terminal');
    await pick(frame, 'Presets repo');
    await frame.waitForSelector('.term input');
    await type(t, frame, 'touch x', 'head -n 1 README.md');
    await t.until('README.md comes from GitHub', async () => /\$ head -n 1 README\.md\n.*\S/.test(await said(frame)));
    t.is('no change', (await said(frame)).includes('touch: Read-only file system'), true);
  },
  async 'a new file asks for its name and folder, once'(t) {
    const frame = await t.mock();
    await plus(frame, 'New File');
    await pick(frame, 'Workshop');
    t.is('its name', await title(frame), 'Untitled-1');
    await frame.locator('[aria-label="File content"]').click();
    await t.page.keyboard.type('One line');
    await t.page.keyboard.press('Control+s');
    await frame.locator('.modal [aria-label="File name"]').fill('list.md');
    await frame.locator('.modal [data-into="reviews/"]').click();
    await frame.locator('.modal [data-write]').click();
    t.is('the tab is called so', await title(frame), 'list.md');
    const text = () => frame.evaluate(() => window.__tdpPages.machines.disk('Workshop')['reviews/list.md'].text);
    t.is('what is in it', await text(), 'One line');
    await frame.locator('[aria-label="File content"]').click();
    await t.page.keyboard.press('Control+End');
    await t.page.keyboard.type(' more');
    await t.page.keyboard.press('Control+s');
    await t.until('saved again', async () => await text() === 'One line more');
    t.is('without a question', await frame.locator('.modal').count(), 0);
  },
  async 'the browser reaches the servers of the machine, and says that it reaches nothing else'(t) {
    const frame = await t.mock();
    await plus(frame, 'Browser');
    await pick(frame, 'Workshop');
    await frame.click('[data-port="8000"]');
    await frame.click('.web-page [data-link="/reviews/"]');
    t.is('a folder', await frame.locator('.web-page h1').innerText(), 'Directory listing for /reviews/');
    await frame.click('[data-go-to="back"]');
    t.is('back', await frame.locator('.web-page h1').innerText(), 'Directory listing for /');
    const field = frame.getByRole('textbox', { name: 'URL' });
    await field.fill('localhost:8000/nothing');
    await field.press('Enter');
    t.is('not there', await frame.locator('.web-page h1').innerText(), 'Error response');
    await field.fill('example.com');
    await field.press('Enter');
    await frame.getByText('This preview loads no websites').waitFor();
    t.is('the tab', await title(frame), 'example.com');
  },
  async 'the desktop has windows that move and close'(t) {
    const frame = await t.mock();
    await plus(frame, 'Desktop');
    await pick(frame, 'Old laptop');
    await frame.click('[data-window="files"]');
    await frame.click('[data-window="terminal"]');
    t.is('its files', await frame.locator('.desk-window .machine-files [data-file]').count() > 0, true);
    const box = frame.locator('[data-window-of="terminal"]'), was = await box.boundingBox();
    await t.page.mouse.move(was.x + 100, was.y + 12);
    await t.page.mouse.down();
    await t.page.mouse.move(was.x + 160, was.y + 62, { steps: 4 });
    await t.page.mouse.up();
    const now = await box.boundingBox();
    t.is('moved', [Math.round(now.x - was.x), Math.round(now.y - was.y)], [60, 50]);
    await frame.click('[aria-label="Close Terminal"]');
    t.is('closed', await box.count(), 0);
  },
  async 'the buttons of the file browser end where its rows do'(t) {
    const frame = await t.mock();
    await plus(frame, 'Files');
    await pick(frame, 'Old laptop');
    const right = (selector) => frame.locator(`.machine-files ${selector}`).first().evaluate((e) => Math.round(e.getBoundingClientRect().right));
    await t.until('in one line', async () => { const by = await right('[data-bar] [aria-label="Actions"]') - await right('[data-row-more]'); return Math.abs(by) <= 1 || by; });
  },
  async 'what was said in a file on the desktop closes with a click elsewhere, and with its tab'(t) {
    const frame = await t.mock(), card = frame.locator('.doc-card');
    await plus(frame, 'Desktop');
    await pick(frame, 'Workshop');
    await frame.click('[data-window="files"]');
    await frame.click('.desk-window [data-file="reviews/"] [data-open]');
    await frame.click('.desk-window [data-file="reviews/contrast.xlsx"] [data-open]');
    const { quote } = t.contents.machines.flatMap((m) => m.files).find((f) => f.path === 'reviews/contrast.xlsx').comments[0], [sheet, cell] = quote.split('!');
    await frame.locator('[data-sheet]').filter({ hasText: sheet }).click();
    const ways = { 'the title of the window': () => frame.click('[data-window-of="files"]', { position: { x: 60, y: 10 } }), 'the sidebar': () => frame.click('#sidebar .side-head, #sidebar', { position: { x: 4, y: 4 } }), 'another tab': () => frame.evaluate(() => { window.__tdpPages.open('library'); }) };
    for (const [name, go] of Object.entries(ways)) {
      await frame.locator(`[data-cell="${cell}"]`).click();
      await t.until('it is open, and stays', async () => { await t.page.waitForTimeout(400); return await card.count() === 1; });
      await go();
      await t.until(`closed by ${name}`, async () => await card.count() === 0);
    }
  },
  async 'a voice note floats, is written down and saved on the machine'(t) {
    const frame = await t.mock();
    await plus(frame, 'Voice Note');
    await pick(frame, 'Workshop');
    t.is('it floats', await frame.locator('.voice-note-panel').evaluate((e) => getComputedStyle(e).position), 'fixed');
    await frame.click('[aria-label="Stop recording"]');
    await frame.click('.voice-note-panel [aria-label="Transcribe"]');
    await frame.fill('.voice-note-panel [aria-label="File name"]', 'idea');
    await frame.click('.voice-note-panel [data-keep]');
    await frame.waitForSelector('.machine-files audio');
    t.is('both files', await frame.evaluate(() => Object.keys(window.__tdpPages.machines.disk('Workshop')).filter((p) => p.startsWith('idea'))), ['idea.wav', 'idea.md']);
    await plus(frame, 'Voice Note');
    await t.page.keyboard.press('Escape');
    t.is('Escape ends it', await frame.locator('.voice-note-panel').count(), 0);
  },
  async 'New Canvas, and the keys for all of them'(t) {
    const frame = await t.mock();
    await plus(frame, 'New Canvas');
    t.is('a canvas', await title(frame), 'Untitled canvas');
    await frame.evaluate(() => window.__tdpPages.machineNow.set('Workshop'));
    for (const [keys, name] of [['Control+Shift+E', 'Files'], ['Control+Alt+n', 'Untitled-1'], ['Control+`', 'bash'], ['Control+Shift+B', 'Browser'], ['Control+Alt+d', 'Desktop'], ['Control+Alt+Shift+C', 'Untitled canvas']]) {
      await frame.evaluate(() => { document.activeElement.blur(); document.body.tabIndex = -1; document.body.focus(); });
      await t.page.keyboard.press(keys);
      await t.until(keys, async () => await title(frame) === name || await title(frame));
    }
  },
};
