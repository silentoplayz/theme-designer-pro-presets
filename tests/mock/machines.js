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
        if (/pptx$/.test(file.path)) { await frame.click(`[data-slide="${file.text.split(/^# /m).slice(1).findIndex((part) => part.includes(c.quote))}"]`); await frame.click(`[data-stage] [data-said="${file.comments.indexOf(c)}"]`); }
        else if (cell) await frame.locator('[data-sheet]').filter({ hasText: sheet }).click();
        if (!/pptx$/.test(file.path)) await (cell ? frame.locator(`[data-cell="${cell}"]`) : frame.locator('[data-said]', { hasText: c.quote })).click();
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
  async 'several files: Ctrl and Shift, the bar below, and Escape'(t) {
    let frame = await t.mock();
    await call(frame, 'files', 'Workshop');
    const open = (path) => frame.locator(`[data-file="${path}"] [data-open]`), n = () => frame.locator('[data-bulk]').innerText().then((x) => x.trim()), can = (how) => frame.locator(`[data-bulk-do="${how}"]`).isEnabled();
    await open('handover/').click({ modifiers: ['Control'] });
    await open('theme-designer-pro-presets/').click({ modifiers: ['Shift'] });
    t.is('three of them', [await n(), await frame.locator('[data-tick]').count(), await can('compare')], ['3 selected', 3, false]);
    await t.page.keyboard.press('Escape');
    t.is('none, and the window stays', [await n(), await frame.locator(FILES).count()], ['', 1]);
    await open('contrast_meter.py').click({ modifiers: ['Control'] });
    await frame.click('[data-bulk-do="all"]');
    t.is('all', await n(), '4 selected');
    const zip = await saved(t, () => frame.click('[data-bulk-do="download"]'));
    t.is('in one file', execFileSync('python3', ['-c', 'import sys, zipfile\nz = zipfile.ZipFile(sys.argv[1]); print(z.testzip(), len(z.namelist()) > 8, "contrast_meter.py" in z.namelist())', zip], { encoding: 'utf8' }).trim(), 'None True True');
    await frame.click('[data-bulk-do="none"]');
    await open('handover/').click({ modifiers: ['Control'] });
    await open('contrast_meter.py').click({ modifiers: ['Control'] });
    await frame.click('[data-bulk-do="delete"]');
    await frame.click('.confirm-panel [data-do="no"]');
    t.is('still picked after No', await n(), '2 selected');
    await frame.click('[data-bulk-do="delete"]');
    await yes(frame);
    await frame.waitForSelector(FILES);
    t.is('both gone', await rows(frame), ['reviews/', 'theme-designer-pro-presets/']);
  },
  async 'a frame pulled around rows picks them'(t) {
    const frame = await t.mock();
    await call(frame, 'files', 'Workshop');
    const list = await frame.locator('[data-list]').boundingBox(), third = await frame.locator('[data-file="theme-designer-pro-presets/"]').boundingBox(), { mouse } = t.page;
    await mouse.move(list.x + list.width / 2, list.y + list.height - 60);
    await mouse.down();
    await mouse.move(list.x + list.width / 2 + 40, list.y + list.height / 2, { steps: 4 });
    await mouse.move(list.x + list.width / 2 + 40, third.y + third.height / 2, { steps: 6 });
    await mouse.up();
    t.is('the lower two', await frame.locator('[data-file]:has([data-tick])').evaluateAll((all) => all.map((e) => e.dataset.file)), ['theme-designer-pro-presets/', 'contrast_meter.py']);
  },
  async 'files move into a folder, onto the path above and with all that is in them, never into themselves'(t) {
    let frame = await t.mock();
    await call(frame, 'files', 'Workshop');
    // What a browser sends for a drag. The real mouse is tested by hand, as the sandbox keeps Playwright from it in Chrome
    const drag = (from, to) => frame.evaluate(([a, b]) => { const data = new DataTransfer(), say = (el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data })), start = document.querySelector(a), end = document.querySelector(b); say(start, 'dragstart'); say(end, 'dragenter'); const taken = !say(end, 'dragover'); if (taken) say(end, 'drop'); say(start, 'dragend'); return taken; }, [from, to]);
    const row = (path) => `[data-file="${path}"] [data-open]`;
    await drag(row('contrast_meter.py'), row('handover/'));
    t.is('into a folder', await rows(frame), ['handover/', 'reviews/', 'theme-designer-pro-presets/']);
    await frame.locator(row('handover/')).click({ modifiers: ['Control'] });
    await frame.locator(row('reviews/')).click({ modifiers: ['Control'] });
    await drag(row('handover/'), row('theme-designer-pro-presets/'));
    t.is('two at once', await rows(frame), ['theme-designer-pro-presets/']);
    await drag(row('theme-designer-pro-presets/'), row('theme-designer-pro-presets/'));
    t.is('not into itself', await rows(frame), ['theme-designer-pro-presets/']);
    frame = await t.mode('light');
    await frame.click(row('theme-designer-pro-presets/'));
    t.is('all came along', (await rows(frame)).includes('theme-designer-pro-presets/handover/'), true);
    await drag(row('theme-designer-pro-presets/handover/'), '[data-bar] [data-dir=""]');
    await button(frame, 'Back');
    t.is('back up by the path', await rows(frame), ['handover/', 'theme-designer-pro-presets/']);
    t.is('nothing stays lit', await frame.locator('.file-over').count(), 0);
  },
  async 'slides: by arrow and by click, with what was said on them, and as a real file'(t) {
    const frame = await t.mock(), at = () => frame.innerText(FILES + '[data-at]');
    await call(frame, 'files', 'Workshop', 'handover/for-newcomers.pptx');
    t.is('the first', await at(), '1 / 5');
    await frame.focus('.slides');
    await t.page.keyboard.press('ArrowDown'); await t.page.keyboard.press('ArrowRight');
    t.is('the third', [await at(), await frame.innerText('[data-stage] h1')], ['3 / 5', 'Your first theme']);
    await frame.click('[data-stage] [data-said]');
    t.is('what was said', /80 on my first day/.test(await frame.innerText('.doc-card')), true);
    await t.page.keyboard.press('Escape');
    await frame.click('[data-slide="4"]');
    t.is('the last', [await at(), await frame.locator('[data-step="1"]').isDisabled()], ['5 / 5', true]);
    const file = await saved(t, () => button(frame, 'Download'));
    t.is('a real one', execFileSync('python3', ['-c', 'import sys, zipfile, xml.dom.minidom as m\nz = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None\n[m.parseString(z.read(n)) for n in z.namelist()]\nprint(sum(n.startswith("ppt/slides/slide") for n in z.namelist()), sum(z.read(n).decode().count("<p:cm ") for n in z.namelist() if "/comments/" in n))', file], { encoding: 'utf8' }).trim(), '5 3');
  },
  async 'two files beside each other: what was put in and taken out, split, swapped, and back to the files'(t) {
    const frame = await t.mock(), counts = () => frame.locator('.diff-view [aria-live] [role="img"]').allInnerTexts(), make = async (name, text) => { await button(frame, 'Actions'); await menu(frame, 'New File'); await frame.fill('[data-naming]', name); await t.page.keyboard.press('Enter'); await frame.click(`[data-file="${name}"] [data-open]`); await frame.locator(FILES + 'textarea').fill(text); await button(frame, 'Save'); await button(frame, 'Back'); };
    await call(frame, 'files', 'Workshop');
    await make('a.txt', 'one\ntwo\nthree\nfour'); await make('b.txt', 'one\ntwo and a half\nthree\nfour\nfive');
    await frame.locator('[data-file="a.txt"] [data-open]').click({ modifiers: ['Control'] });
    await frame.locator('[data-file="b.txt"] [data-open]').click({ modifiers: ['Control'] });
    await frame.click('[data-bulk-do="compare"]');
    await frame.waitForSelector('.diff-row');
    t.is('how much', await counts(), ['+2', '−1']);
    t.is('the words', await frame.locator('.diff-row.added mark').first().innerText(), ' and a half');
    await frame.click('[data-do-diff="look"]'); await menu(frame, 'Split');
    await frame.waitForSelector('.split .diff-row');
    await frame.click('[data-do-diff="swap"]');
    await t.until('swapped', async () => { const got = await counts(); return got.join() === '+1,−2' || got; });
    await t.page.keyboard.press('Escape');
    await frame.waitForSelector(FILES);
    t.is('the files, still picked', await frame.locator('[data-tick]').count(), 2);
  },
  async 'the mouse resting on a file shows what is in it'(t) {
    const frame = await t.mock();
    await call(frame, 'files', 'Workshop', 'handover/for-newcomers.pptx');
    await frame.click('[data-bar] [data-dir=""]');
    await frame.click('[data-file="reviews/"] [data-wide]');
    for (const [path, word] of [['reviews/winter-theme.docx', 'Winter theme'], ['reviews/contrast.xlsx', 'Moonlit'], ['contrast_meter.py', 'def ']]) {
      await frame.hover(`[data-file="${path}"] [data-open]`);
      await t.until(path, async () => { const got = await frame.innerText('.file-glance', { timeout: 1500 }); return got.includes(word) || got.slice(0, 80); });
    }
    await frame.hover(FILES + 'h2');
    await t.until('and goes', async () => (await frame.locator('.file-glance').count()) === 0);
  },
  async 'the machine that is this repository shows its files as they are, and changes none'(t) {
    const frame = await t.mock(), fs1 = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
    await call(frame, 'files', 'Presets repo');
    await frame.waitForSelector('[data-file="themes/"]');
    t.is('folders', (await rows(frame)).filter((p) => p.endsWith('/')).every((p) => fs1.statSync(path.join(ROOT, p)).isDirectory()), true);
    await button(frame, 'Actions');
    t.is('nothing new in it', (await frame.locator('.page-menu .mi').allInnerTexts()).filter((x) => /New|Upload/.test(x)), []);
    await t.page.keyboard.press('Escape');
    await frame.click('[data-file="LICENSE"] [data-row-more]');
    t.is('its menu', (await frame.locator('.page-menu .mi').allInnerTexts()).map((x) => x.trim()), ['Open', 'Download', 'Select for Compare', 'Copy Path']);
    await t.page.keyboard.press('Escape');
    await call(frame, 'files', 'Presets repo', 'package.json');
    await t.until('a file', async () => { const got = await frame.locator(FILES + 'textarea').inputValue({ timeout: 2000 }); return got === fs1.readFileSync(path.join(ROOT, 'package.json'), 'utf8') || got.slice(0, 60); });
    t.is('to read only', [await frame.locator(FILES + 'textarea').getAttribute('readonly'), await frame.locator(FILES + '[aria-label="Save"]').count()], ['', 0]);
    const image = (await t.page.evaluate(() => fetch('https://api.github.com/repos/silentoplayz/theme-designer-pro-presets/git/trees/main').then((r) => r.json()))).tree.find((it) => it.path.endsWith('.png')).path;
    await call(frame, 'files', 'Presets repo', image);
    await t.until('a picture', () => frame.locator('[data-far] img').evaluate((img) => img.naturalWidth > 0));
    const file = await saved(t, () => button(frame, 'Download'));
    t.is('the same picture', fs1.readFileSync(file).equals(fs1.readFileSync(path.join(ROOT, image))), true);
    await call(frame, 'files', 'Presets repo', 'bundles/everything.json');
    t.is('what is too much', /is too much for this preview/.test(await frame.innerText('[data-far]')), true);
  },
  async 'without an answer from GitHub the repository can be asked for again'(t) {
    let answers = false;
    const frame = await t.mock();
    await t.context.route('https://api.github.com/**', (route) => (answers ? route.fallback() : route.fulfill({ status: 403, body: '{}' })));
    await call(frame, 'files', 'Presets repo');
    await frame.waitForSelector('[data-again]');
    answers = true;
    await frame.click('[data-again]');
    await frame.waitForSelector('[data-file="themes/"]');
  },
  async 'Git marks what changed in a folder it keeps, and shows how'(t) {
    const frame = await t.mock(), clone = 'theme-designer-pro-presets/', mark = async (path) => frame.locator(`[data-file="${path}"] [data-git]`).evaluateAll((all) => all.map((e) => e.getAttribute('aria-label').split(' · ')[0] + e.textContent)[0] || '');
    await call(frame, 'files', 'Workshop');
    t.is('the folder', [await mark(clone), await mark('reviews/')], ['Contains Untracked', '']);
    await frame.click(`[data-file="${clone}"] [data-open]`);
    await frame.click(`[data-file="${clone}themes/"] [data-wide]`);
    await t.until('one line changed', async () => { const got = await mark(clone + 'themes/koi_pond.json'); return got === 'Modified+1-1' || got; });
    t.is('new and as it was', [await mark(clone + 'our-changes.md'), await mark(clone + 'LICENSE')], ['Untracked+8-0', '']);
    await frame.click(`[data-file="${clone}themes/koi_pond.json"] [data-open]`);
    await button(frame, 'Show diff');
    t.is('the line', await frame.locator('[data-changes-of] mark').allInnerTexts(), ['7', '4']);
    await button(frame, 'Diff settings'); await menu(frame, 'Split');
    await frame.waitForSelector('[data-changes-of] .split');
    await button(frame, 'Hide diff');
    const field = frame.locator(FILES + 'textarea'), text = await field.inputValue();
    await field.fill(text.replace('"l": 14', '"l": 17'));
    await button(frame, 'Save');
    t.is('as it was again', await frame.locator('[data-git-file]').count(), 0);
    await button(frame, 'Back');
    t.is('no mark', await mark(clone + 'themes/koi_pond.json'), '');
    await frame.click(`[data-file="${clone}LICENSE"] [data-row-more]`); await menu(frame, 'Delete'); await yes(frame);
    await frame.waitForSelector(FILES);
    await frame.click('[data-bar] [data-dir=""]');
    t.is('one that is gone', await mark(clone), 'Contains Deleted');
  },
  async 'with a finger: resting on a row selects it, and pulls it into a folder'(t) {
    const frame = await t.mock();
    await call(frame, 'files', 'Workshop');
    // Touches as a screen says them. Firefox has them only where there is one, so its other names stand in
    const touch = (from, to, rest) => frame.evaluate(async ([a, b, ms]) => {
      const row = document.querySelector(a), mid = (el) => { const r = el.getBoundingClientRect(); return { clientX: r.left + 60, clientY: r.top + r.height / 2 }; }, wait = (n) => new Promise((done) => setTimeout(done, n));
      const say = (type, at) => { const e = new Event(type, { bubbles: true, cancelable: true }), one = { identifier: 1, target: row, ...at }; Object.assign(e, { touches: type === 'touchend' ? [] : [one], changedTouches: [one] }); row.dispatchEvent(e); return e.defaultPrevented; };
      const start = mid(row), end = b && mid(document.querySelector(b));
      say('touchstart', start);
      await wait(ms);
      if (end) for (let i = 1; i <= 5; i++) { say('touchmove', { clientX: start.clientX + (end.clientX - start.clientX) * i / 5, clientY: start.clientY + (end.clientY - start.clientY) * i / 5 }); await wait(30); }
      return say('touchend', end || start);
    }, [from, to, rest]);
    const row = (path) => `[data-file="${path}"] [data-open]`;
    t.is('a short touch is a click', await touch(row('contrast_meter.py'), '', 50), false);
    t.is('a quick pull scrolls', [await touch(row('contrast_meter.py'), row('handover/'), 50), (await rows(frame)).includes('contrast_meter.py')], [false, true]);
    await touch(row('contrast_meter.py'), '', 560);
    t.is('selected, and a box for each', [await frame.locator('[data-bulk]').innerText().then((x) => x.trim()), await frame.locator('[data-tick]').count()], ['1 selected', 4]);
    await frame.click(row('reviews/'));
    t.is('a tap selects now', await frame.locator('[data-tick][aria-checked="true"]').count(), 2);
    await touch(row('contrast_meter.py'), row('handover/'), 560);
    t.is('both moved', [await rows(frame), await frame.locator('[data-tick]').count(), await frame.locator('.file-ghost').count()], [['handover/', 'theme-designer-pro-presets/'], 0, 0]);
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
