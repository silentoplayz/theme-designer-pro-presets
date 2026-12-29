// Machines: their menu, files with what was said in documents, and Settings (docs/assets/mock/machines.js)
const fs = require('fs');
const { execFileSync } = require('child_process');
const FILES = '.machine-files ', call = (frame, how, ...rest) => frame.evaluate(([a, r]) => window.__tdpPages.machines[a](...r), [how, rest]);
const rows = (frame) => frame.locator(FILES + '[data-file]').evaluateAll((all) => all.map((e) => e.dataset.file));
const menu = (frame, text) => frame.locator('.page-menu .mi').filter({ hasText: text }).first().click();
const button = (frame, name) => frame.locator(FILES + `[data-bar] [aria-label="${name}"]`).click();
const yes = (frame) => frame.click('.confirm-panel [data-do="yes"]');
const toMenu = async (frame, name) => { await frame.locator('[data-machines]').filter({ visible: true }).first().click(); await frame.locator('.machine-row').filter({ hasText: name }).hover(); await frame.click(`[data-more-of="${name}"]`); return frame.locator('.machine-more [role="menuitem"]').allInnerTexts(); };
const saved = async (t, press) => { const [file] = await Promise.all([t.page.waitForEvent('download'), press()]); return file.path(); };

module.exports = {
  async 'the menu of a machine: Restart and Stop only where a server runs it, and Start once it is stopped'(t) {
    let frame = await t.mock();
    t.is('one alone', (await toMenu(frame, 'Old laptop')).map((x) => x.trim()), ['Settings', 'View files']);
    await frame.click('[data-more-of="Workshop"]');
    t.is('one of a server', (await frame.locator('.machine-more [role="menuitem"]').allInnerTexts()).map((x) => x.trim()), ['Restart', 'Stop', 'Settings', 'View files', 'Machine settings']);
    await frame.locator('.machine-more').getByText('Stop').click();
    await yes(frame);
    await t.until('it stopped', () => frame.evaluate(() => /Workshop stopped/.test(document.querySelector('.tdp-toasts')?.innerText)));
    frame = await t.mode('light');
    t.is('stopped', (await toMenu(frame, 'Workshop')).map((x) => x.trim()), ['Start', 'Machine settings']);
    await frame.locator('.machine-more').getByText('Start').click();
    await t.until('it started', () => frame.evaluate(() => /Workshop started/.test(document.querySelector('.tdp-toasts')?.innerText)));
  },
  async 'files: folders open, a new one, a name, a search, hidden ones, the grid, and all of it stays'(t) {
    let frame = await t.mock();
    await call(frame, 'files', 'Workshop');
    t.is('at the start', await rows(frame), ['handover/', 'reviews/', 'theme-designer-pro-presets/', 'contrast_meter.py']);
    await frame.click('[data-file="reviews/"] [data-wide]');
    t.is('opened in place', (await rows(frame)).slice(1, 4), ['reviews/', 'reviews/contrast.xlsx', 'reviews/winter-theme.docx']);
    await button(frame, 'Actions'); await menu(frame, 'Show Hidden Files');
    t.is('a hidden one', (await rows(frame)).includes('.bashrc'), true);
    await button(frame, 'Actions'); await menu(frame, 'New File');
    await frame.fill('[data-naming]', 'plan.txt'); await t.page.keyboard.press('Enter');
    await frame.click('[data-file="plan.txt"] [data-open]');
    await frame.locator(FILES + 'textarea').fill('First line');
    await button(frame, 'Save');
    t.is('its size', /10 B/.test(await frame.innerText(FILES + '[data-bar]')), true);
    await button(frame, 'Back');
    await frame.click('[data-file="plan.txt"] [data-row-more]'); await menu(frame, 'Rename');
    await frame.fill('[data-naming]', 'plan-2.txt'); await t.page.keyboard.press('Enter');
    await button(frame, 'Search');
    await frame.fill('[data-seek] input', 'first line');
    t.is('found in its text', await frame.locator('[data-hit]').first().getAttribute('data-hit'), 'plan-2.txt');
    await button(frame, 'Search');
    await button(frame, 'Actions'); await menu(frame, 'Grid view');
    frame = await t.mode('light');
    await frame.waitForSelector(FILES + '.grid [data-file="plan-2.txt"]');
    await frame.hover('[data-file="plan-2.txt"]'); await frame.click('[data-file="plan-2.txt"] [data-row-more]'); await menu(frame, 'Delete');
    await yes(frame);
    await frame.waitForSelector(FILES);
    t.is('gone', (await rows(frame)).includes('plan-2.txt'), false);
  },
  async 'what is typed and not saved is asked about, and stays when one says no'(t) {
    const frame = await t.mock();
    await call(frame, 'files', 'Workshop', '.bashrc');
    await frame.locator(FILES + 'textarea').fill('changed');
    await button(frame, 'Back');
    await frame.click('.confirm-panel [data-do="no"]');
    await t.until('still there', async () => { const got = await frame.locator(FILES + 'textarea').inputValue(); return got === 'changed' || got; });
    await frame.click(FILES + '[data-close]');
    await yes(frame);
    await t.until('closed', async () => (await frame.locator(FILES).count()) === 0);
    await call(frame, 'files', 'Workshop', '.bashrc');
    t.is('as it was', (await frame.locator(FILES + 'textarea').inputValue()).startsWith('alias'), true);
  },
  async 'every passage in a document that somebody spoke about is marked, and shows what was said'(t) {
    const frame = await t.mock();
    for (const m of t.contents.machines) for (const file of m.files.filter((f) => f.comments)) {
      await call(frame, 'files', m.name, file.path);
      for (const c of file.comments) {
        const [sheet, cell] = c.quote.split('!');
        if (cell) await frame.locator('[data-sheet]').filter({ hasText: sheet }).click();
        await (cell ? frame.locator(`[data-cell="${cell}"]`) : frame.locator('[data-said]', { hasText: c.quote })).click();
        const said = await frame.innerText('.doc-card');
        t.is(`${file.path}: ${c.quote}`, [c, ...c.replies].every((one) => said.includes(one.text) && said.includes(one.who)), true);
        await t.page.keyboard.press('Escape');
        t.is('only the card closes', [await frame.locator('.doc-card').count(), await frame.locator(FILES).count()], [0, 1]);
      }
    }
  },
  async 'documents are real files, with their comments, once downloaded'(t) {
    const frame = await t.mock(), get = async (path) => { await call(frame, 'files', 'Workshop', path); return saved(t, () => button(frame, 'Download')); };
    const unpack = (zip, part) => execFileSync('python3', ['-c', 'import sys, zipfile, xml.dom.minidom as m\nz = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None\n[m.parseString(z.read(n)) for n in z.namelist()]\nprint(z.read(sys.argv[2]).decode())', zip, part], { encoding: 'utf8' });
    t.is('Word', (unpack(await get('reviews/winter-theme.docx'), 'word/comments.xml').match(/<w:comment /g) || []).length, 5);
    t.is('Excel', (unpack(await get('reviews/contrast.xlsx'), 'xl/comments1.xml').match(/<comment /g) || []).length, 1);
    const pdf = fs.readFileSync(await get('handover/update.pdf'), 'latin1');
    t.is('PDF', [pdf.startsWith('%PDF-1.4'), (pdf.match(/\/Subtype \/Highlight/g) || []).length >= 2, pdf.slice(Number(/startxref\n(\d+)/.exec(pdf)[1])).startsWith('xref')], [true, true, true]);
    await button(frame, 'Back'); await frame.locator(FILES + '[data-dir=""]').click();
    await button(frame, 'Actions');
    t.is('a folder', unpack2(await saved(t, () => menu(frame, 'Download'))), true);
    function unpack2(zip) { return execFileSync('python3', ['-c', 'import sys, zipfile\nz = zipfile.ZipFile(sys.argv[1]); print(z.testzip(), "reviews/contrast.xlsx" in z.namelist(), "theme-designer-pro-presets/LICENSE" in z.namelist())', zip], { encoding: 'utf8' }).trim() === 'None True True'; }
  },
  async 'a cell takes a new value, which is saved'(t) {
    let frame = await t.mock();
    await call(frame, 'files', 'Workshop', 'reviews/contrast.xlsx');
    await frame.click('[data-cell="A7"]');
    await t.page.keyboard.press('Enter');
    await t.page.keyboard.type('Ours');
    await t.page.keyboard.press('Enter');
    await button(frame, 'Save');
    frame = await t.mode('light');
    await t.until('it stays', async () => { const got = await frame.innerText('[data-cell="A7"]'); return got === 'Ours' || got; });
    t.is('the others too', await frame.innerText('[data-cell="E5"]').then((x) => x.startsWith('4.27')), true);
  },
  async 'its Settings: a session opens its chat or is stopped, and a name for commits is kept'(t) {
    const frame = await t.mock();
    await call(frame, 'settings', 'Workshop');
    t.is('the system', /1\.9 GiB \/ 8\.0 GiB/.test(await frame.innerText('.machine-settings')), true);
    await frame.click('[data-tab="sessions"]');
    await frame.hover('[data-end="187"]'); await frame.click('[data-end="187"]');
    await yes(frame);
    await t.until('one is left', async () => { const got = await frame.locator('[data-chat-of]').count(); return got === 1 || got; });
    await frame.click('[data-tab="git"]');
    await frame.locator('[data-as] input').first().fill('Themes');
    await frame.click('[data-as] button');
    t.is('nothing left to save', await frame.locator('[data-as] button').isDisabled(), true);
    await frame.click('[data-tab="sessions"]');
    await frame.click('[data-chat-of]');
    await t.until('its chat', () => frame.evaluate(() => window.__tdpChat.key() === 'contrast-check'));
  },
  async 'a new machine is picked at once, takes another name, and goes'(t) {
    const frame = await t.mock(), now = () => frame.locator('[data-machines]').filter({ visible: true }).first().getAttribute('aria-label');
    await call(frame, 'manage');
    await frame.fill('[data-key="name"]', 'Mine');
    await frame.click('.machine-own [type="submit"]');
    await t.until('picked', async () => (await now()) === 'Mine' || now());
    await call(frame, 'files', 'Mine');
    t.is('empty', /This folder is empty/.test(await frame.innerText(FILES)), true);
    await frame.click(FILES + '[data-close]');
    await call(frame, 'manage', 'Mine');
    await frame.fill('[data-key="name"]', 'Mine too');
    await frame.click('.machine-own [type="submit"]');
    await t.until('its new name', async () => (await now()) === 'Mine too' || now());
    await call(frame, 'manage', 'Mine too');
    await frame.click('[data-remove]');
    await yes(frame);
    await t.until('gone', async () => (await now()) === 'Machine' || now());
  },
  async 'a heading in the outline of a note scrolls the note and never the page around it'(t) {
    await t.page.setViewportSize({ width: 1900, height: 640 });
    const frame = await t.mock();
    const long = t.contents.notes.filter((n) => /^## /m.test(n.md)).sort((a, b) => b.md.split('\n').length - a.md.split('\n').length)[0];
    await frame.evaluate((id) => window.__tdpPages.follow('/notes/' + id), long.id);
    await frame.click('.page-view:not([hidden]) [data-do="pages"]');
    await frame.click('.page-view:not([hidden]) [data-panel-view="outline"]');
    await t.page.evaluate(() => scrollTo({ top: 60, behavior: 'instant' }));
    const top = () => t.page.evaluate(() => scrollY), inside = () => frame.evaluate(() => { let e = document.querySelector('.page-view:not([hidden]) #note-editor h2'); while (e && !(e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e ? Math.round(e.scrollTop) : -1; });
    const page = await top();
    await frame.evaluate(() => { const all = document.querySelectorAll('[data-head]'); all[all.length - 1].click(); });
    await t.until('the note', async () => (await inside()) > 0 || inside());
    // A busy computer can stop a smooth scroll for a moment, so it has to stand still for a while
    let was = -1, still = 0;
    await t.until('it has arrived', async () => { const now = await inside(); still = now === was ? still + 1 : 0; was = now; await t.page.waitForTimeout(150); return still >= 6 || now; });
    await frame.evaluate(() => { const all = document.querySelectorAll('[data-head]'); all[all.length - 1].click(); });
    await t.page.waitForTimeout(500);
    t.is('one in view stays, and so does the page', [await inside(), await top()], [was, page]);
  },
};
