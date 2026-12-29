// The editor for code (docs/assets/mock/code.js), with the event function's file of 1.2 MB, and in the workspace
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..'), RAW = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/';
const EVENT = 'event-function/theme_designer_pro_event.py', LAUNCHER = 'launcher/theme_designer_pro_launcher.py';
const read = (source) => fs.readFileSync(path.join(ROOT, source), 'utf8');
const FIELD = '.code-editor textarea', NAME = 'Theme Designer Pro Launcher';
const LINE = `(line) => { const at = document.querySelector('.code-editor .cm-content > .rows'); return at.textContent.split('\\n')[line - at.parentNode.previousElementSibling.querySelector('.rows').textContent.split('\\n')[0]]; }`;

// The field is there, and its lines were drawn
const ready = (t, frame) => t.until('the editor', () => frame.evaluate(() => Boolean(document.querySelector('.code-editor .rows')?.textContent) || document.querySelector('[data-code-host]')?.textContent));
// An editor alone on a page
async function editor(t, options) {
  const frame = await t.mock();
  await frame.evaluate((options) => {
    const T = window.__tdpPages;
    T.page('try', { title: 'Try', icon: 'code', draw(view) {
      const host = T.el(T.html`<div class="h-full"></div>`);
      view.append(host);
      window.editor = T.code(host, options);
    } });
    T.open('try', {});
  }, options);
  await ready(t, frame);
  return frame;
}
const scroll = async (t, frame, line) => {
  await frame.evaluate((line) => { const at = document.querySelector('.code-editor .cm-scroller'); at.scrollTop = line === Infinity ? 1e9 : line * parseFloat(document.querySelector('.code-editor .cm-activeLine').style.height); }, line);
  await frame.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};
const select = (frame, from, to = from) => frame.evaluate(([from, to]) => { const field = document.querySelector('.code-editor textarea'); field.focus(); field.setSelectionRange(from, to); }, [from, to]);
// The middle of a row, by its number
const rowAt = (frame, line) => frame.evaluate((line) => {
  const numbers = document.querySelector('.code-editor .rows'), all = numbers.textContent.trim().split('\n').map(Number), box = numbers.getBoundingClientRect(), left = document.querySelector('.code-editor .cm-content > .rows').getBoundingClientRect().left;
  return { x: Math.round(left + 20), y: box.top + (all.indexOf(line) + 0.5) * box.height / all.length };
}, line);
const color = (frame, line, word) => frame.evaluate(([line, word]) => {
  const [numbers] = document.querySelectorAll('.code-editor .rows'), row = document.querySelector('.code-editor .cm-content > .rows').children[line - Number(numbers.textContent.split('\n')[0])];
  const part = [...row?.children || []].find((el) => el.textContent.includes(word));
  return part ? getComputedStyle(part).color : 'not there';
}, [line, word]);
async function launcher(t) {
  const frame = await t.open('workspace', { kind: 'tools' });
  await frame.locator('[data-row]', { hasText: NAME }).click();
  await ready(t, frame);
  return frame;
}
const stored = (frame) => frame.evaluate((name) => { const S = window.__tdpPages.store('workspace'); return [S.items.tools.find((it) => it.name === name).text, S.edit?.draft?.text].map((text) => typeof text); }, NAME);

const STRING = 'rgb(152, 195, 121)', WORD = 'rgb(198, 120, 221)', COMMENT = 'rgb(125, 135, 153)', PLAIN = 'rgb(171, 178, 191)';

module.exports = {
  async 'the event function\'s file opens, few of its lines are in the page, and at its end they are beside their numbers'(t) {
    const text = read(EVENT), lines = text.split('\n'), frame = await editor(t, { source: EVENT });
    t.is('the text', await frame.evaluate(() => window.editor.text()) === text, true);
    const box = await (await frame.frameElement()).boundingBox();
    for (const size of [1, 1.15]) {
      await frame.evaluate((size) => document.documentElement.style.setProperty('--app-text-scale', size), size);
      await frame.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      for (const line of [9000, lines.length - 4]) {
        await scroll(t, frame, line < 9999 ? line - 9 : Infinity);
        t.is(`${size}: line ${line}`, await frame.evaluate(`(${LINE})(${line})`), lines[line - 1]);
        // The letters under the pointer are the field's own, so this says whether they lie where the numbers do
        const { x, y } = await rowAt(frame, line);
        await t.page.mouse.click(box.x + x, box.y + y);
        t.is(`${size}: the line one clicks on`, await frame.evaluate(() => { const field = document.querySelector('.code-editor textarea'); return field.value.slice(0, field.selectionStart).split('\n').length; }), line);
        await t.until('the marked line', () => frame.evaluate((y) => { const mark = document.querySelector('.code-editor .cm-activeLine').getBoundingClientRect(); return mark.top < y && mark.bottom > y; }, y));
      }
      t.is(`${size}: what is left below, and out of the field's sight`, await frame.evaluate(() => { const at = document.querySelector('.code-editor .cm-scroller'), field = at.querySelector('textarea'); return [at.scrollHeight - at.clientHeight - at.scrollTop < 1, field.scrollHeight - field.clientHeight, field.scrollWidth - field.clientWidth]; }), [true, 0, 0]);
      // Scrolled aside, the lines go under the numbers, so these need their background down to the end
      t.is(`${size}: how high the numbers are beside the text`, await frame.evaluate(() => { const [numbers, lines] = ['.cm-gutters', '.cm-content'].map((name) => document.querySelector('.code-editor ' + name).getBoundingClientRect().height); return Math.abs(numbers - lines) < 1 || [numbers, lines]; }), true);
      const count = await frame.evaluate(() => document.querySelectorAll('.code-editor *').length);
      if (count > 4000) throw new Error(count + ' elements in the page');
    }
  },
  async 'scrolling meets no gap, step by step and in one go'(t) {
    const frame = await editor(t, { source: EVENT });
    t.is('gaps', await frame.evaluate(async () => {
      const at = document.querySelector('.code-editor .cm-scroller'), rows = at.querySelector('.cm-content > .rows'), gaps = [];
      const next = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      for (const to of [...Array.from({ length: 40 }, (_, i) => i * 240), 200000, 90000, 1e9, 0]) {
        at.scrollTop = to;
        await next();
        const seen = at.getBoundingClientRect(), have = rows.getBoundingClientRect();
        if (have.top > seen.top + 5 || have.bottom < seen.bottom - 12) gaps.push(to);
      }
      return gaps;
    }), []);
  },
  async 'select all has the whole file, and a drag the lines it goes over'(t) {
    const text = read(EVENT), frame = await editor(t, { source: EVENT }), box = await (await frame.frameElement()).boundingBox();
    await frame.evaluate(() => document.addEventListener('copy', () => { const field = document.activeElement; window.copied = field.value.slice(field.selectionStart, field.selectionEnd); }));
    await frame.focus(FIELD);
    await t.page.keyboard.press('Control+a');
    await t.page.keyboard.press('Control+c');
    t.is('all of it', await frame.evaluate(() => window.copied) === text, true);
    await select(frame, 0);
    await scroll(t, frame, 12000);
    const from = await rowAt(frame, 12010), to = await rowAt(frame, 12014), left = from.x - 19;
    await t.page.mouse.move(box.x + left, box.y + from.y);
    await t.page.mouse.down();
    await t.page.mouse.move(box.x + left + 60, box.y + to.y - 20, { steps: 3 });
    await t.page.mouse.move(box.x + left, box.y + to.y, { steps: 3 });
    await t.page.mouse.up();
    await t.page.keyboard.press('Control+c');
    t.is('the lines', await frame.evaluate(() => window.copied.slice(0, 2000)), text.split('\n').slice(12009, 12013).join('\n') + '\n');
  },
  async 'typing works in the big file, down to a new last line, and undo takes it back'(t) {
    const text = read(EVENT), count = text.split('\n').length, frame = await editor(t, { source: EVENT });
    await frame.focus(FIELD);
    const seen = () => t.until('the caret is in view', () => frame.evaluate(() => { const mark = document.querySelector('.code-editor .cm-activeLine').getBoundingClientRect(), box = document.querySelector('.code-editor .cm-scroller').getBoundingClientRect(); return mark.bottom <= box.bottom && mark.top > box.top + 99; }));
    await t.page.keyboard.press('Control+End');
    await seen();
    await t.page.keyboard.press('Enter');
    await seen();
    await t.page.waitForTimeout(200);
    await t.page.keyboard.type('last = 1');
    t.is('the text', await frame.evaluate(() => window.editor.text()) === text + '\nlast = 1', true);
    t.is('the new line', await frame.evaluate(`(${LINE})(${count + 1})`), 'last = 1');
    await seen();
    // One step back takes what was typed away, not a letter. Chrome keeps the first one, Firefox takes the line too
    await t.page.keyboard.press('Control+z');
    const left = await frame.evaluate((length) => window.editor.text().slice(length), text.length);
    t.is(`Ctrl+Z leaves ${JSON.stringify(left)}, which is little enough`, left.length < 3, true);
    await t.page.keyboard.press('PageUp');
    const line = () => frame.evaluate(() => { const field = document.querySelector('.code-editor textarea'); return field.value.slice(0, field.selectionStart).split('\n').length; });
    const up = await frame.evaluate(() => window.editor.text().split('\n').length) - await line();
    if (up < 10 || up > 100) throw new Error(`Page Up went ${up} lines up`);
    await t.until('undone', async () => { await t.page.keyboard.press('Control+z'); return frame.evaluate((length) => window.editor.text().length === length || window.editor.text().length - length, text.length); }, 20000);
    t.is('the text after it', await frame.evaluate(() => window.editor.text()) === text, true);
  },
  async 'a line in the middle of a long string is a string, and words in strings and comments are no words of Python'(t) {
    const text = read(EVENT), parts = text.split('"""');
    // The longest string of the file, and a word of Python far down in it
    const long = parts.reduce((best, part, i) => (i % 2 && part.length > parts[best].length ? i : best), 1), first = parts.slice(0, long).join('"""').split('\n').length, own = parts[long].split('\n');
    const at = own.findIndex((line, i) => i > 500 && /^ +return /.test(line));
    let frame = await editor(t, { source: EVENT });
    await scroll(t, frame, first + at - 10);
    t.is(`line ${first + at}`, await color(frame, first + at, 'return'), STRING);
    const sample = ['# for x in return', 'def f(a="it is not"):', '    return rf"\\d {a if a else 1!r:>4} for" # "', "x = '''one \" two", "for ''' + \"\\\"in\" # '''", 'for y in x: pass', ''].join('\n');
    await frame.evaluate((text) => window.editor.set(text), sample);
    const got = [];
    for (const [line, word] of [[1, 'for'], [2, 'def'], [2, 'not'], [3, 'return'], [3, 'if'], [3, ' for'], [3, '# "'], [4, 'one'], [5, 'for'], [5, "# '''"], [6, 'for'], [6, 'pass'], [6, ':']]) got.push(await color(frame, line, word));
    t.is('the colors', got, [COMMENT, WORD, STRING, WORD, WORD, 'rgb(86, 182, 194)', COMMENT, STRING, STRING, COMMENT, WORD, WORD, PLAIN]);
    // An edit far above changes what stands below, and back
    await select(frame, 0);
    await t.page.keyboard.type('"""');
    t.is('a string opened above', await color(frame, 6, 'pass'), STRING);
    for (let i = 0; i < 3; i++) await t.page.keyboard.press('Backspace');
    t.is('and closed again', await color(frame, 6, 'pass'), WORD);
  },
  async 'a tool from GitHub: an edit and one\'s place in it last through a new mode, and only an edit is kept'(t) {
    const text = read(LAUNCHER), line = 700, at = text.split('\n').slice(0, line - 1).join('\n').length + 1;
    let frame = await launcher(t);
    t.is('the text', await frame.inputValue(FIELD) === text, true);
    t.is('Save', await frame.isDisabled('[data-save]'), true);
    t.is('texts in the state', await stored(frame), ['undefined', 'undefined']);
    await scroll(t, frame, line - 5);
    await select(frame, at);
    await t.page.keyboard.type('# mine');
    t.is('texts in the state after an edit', await stored(frame), ['undefined', 'string']);
    const top = () => frame.evaluate(() => Math.round(document.querySelector('.code-editor .cm-scroller').scrollTop));
    const before = await top();
    await t.page.waitForTimeout(300);
    frame = await t.mode('light');
    await ready(t, frame);
    t.is('the text in Light', await frame.inputValue(FIELD) === text.slice(0, at) + '# mine' + text.slice(at), true);
    await t.until('the place in Light', async () => (await top()) === before || top());
    t.is('the line in Light', (await frame.evaluate(`(${LINE})(${line})`)).slice(0, 6), '# mine');
    t.is('Save in Light', await frame.isDisabled('[data-save]'), false);
    await frame.click('[data-save]');
    await frame.click('[data-do="back"]');
    t.is('texts in the state after Save', (await stored(frame))[0], 'string');
    await frame.locator('[data-row]', { hasText: NAME }).click();
    await ready(t, frame);
    t.is('the text once more', (await frame.inputValue(FIELD)).includes('# mine'), true);
  },
  async 'a tool from GitHub: its row follows the file, and its clone has the same code'(t) {
    const text = read(LAUNCHER).replace(/^version: .*$/m, 'version: 9.8.7').replace(/^description: .*$/m, 'description: Newer than this page');
    await t.context.route(RAW + LAUNCHER, (route) => route.fulfill({ body: text, headers: { 'Access-Control-Allow-Origin': '*' } }));
    const frame = await launcher(t), row = frame.locator('[data-row]', { hasText: NAME });
    t.is('Save', await frame.isDisabled('[data-save]'), true);
    t.is('the description', await frame.inputValue('[data-bind="about"]'), 'Newer than this page');
    // What one takes back is no change
    await select(frame, 0);
    await t.page.keyboard.type('#');
    t.is('Save after an edit', await frame.isDisabled('[data-save]'), false);
    await t.page.keyboard.press('Backspace');
    t.is('Save after taking it back', await frame.isDisabled('[data-save]'), true);
    await frame.click('[data-do="back"]');
    t.is('the row', [(await row.textContent()).includes('v9.8.7'), (await row.textContent()).includes('Newer than this page')], [true, true]);
    await row.locator('[aria-label="More"]').click();
    await frame.locator('.tdp-menu .mi', { hasText: 'Clone' }).click();
    await ready(t, frame);
    t.is('the code of the clone', await frame.inputValue(FIELD) === text, true);
    await frame.click('[data-save]');
    await frame.click('.confirm-panel .cf-btn.yes');
    await frame.click('[data-do="back"]');
    t.is('the rows', await row.count(), 2);
  },
  async 'a download that fails says so, and Try again gets the file'(t) {
    let answers = false;
    await t.context.route(RAW + LAUNCHER, (route) => (answers ? route.fallback() : route.fulfill({ status: 503, body: '' })));
    const frame = await t.open('workspace', { kind: 'tools' });
    await frame.locator('[data-row]', { hasText: NAME }).click();
    const again = frame.getByRole('button', { name: 'Try again' });
    await again.click();
    await t.until('it says so once more', async () => (await again.isVisible()) || 'no button');
    t.is('the line', await frame.textContent('[data-code-host] [role="alert"]'), 'GitHub didn’t answer, so the code isn’t here yet.');
    // Nothing is lost meanwhile: neither a change of the name nor Save, which needs no text of its own
    await frame.fill('[data-bind="name"]', NAME + ' 2');
    answers = true;
    await again.click();
    await ready(t, frame);
    t.is('the text', await frame.inputValue(FIELD) === read(LAUNCHER), true);
    t.is('the name', await frame.inputValue('[data-bind="name"]'), NAME + ' 2');
  },
  async 'skills and knowledge files are Markdown, and a file of a knowledge base can be read before it is edited'(t) {
    let frame = await t.open('workspace', { kind: 'skills' });
    await frame.locator('[data-row]', { hasText: 'Theme help' }).click();
    await ready(t, frame);
    t.is('a heading', await color(frame, 1, 'Theme help'), 'rgb(224, 108, 117)');
    await select(frame, 0);
    await t.page.keyboard.type('Hello\n');
    t.is('its size', await frame.textContent('[data-size]'), Buffer.byteLength(t.contents.workspace.skills.find((it) => it.name === 'Theme help').text + 'Hello\n') + '.0 B');
    await frame.click('[data-save]');
    frame = await t.open('workspace', { kind: 'knowledge' });
    await frame.locator('[data-row]', { hasText: 'Team handbook' }).click();
    await frame.click('[data-do="file:who.md"]');
    t.is('it is drawn first', await frame.locator('[data-prose] h1').count(), 1);
    await frame.click('[data-do="indexed:1"]');
    t.is('it can be read only', await frame.evaluate(() => document.querySelector('.code-editor textarea').readOnly), true);
    await frame.click('[data-do="editFile"]');
    await t.page.keyboard.type('New ');
    await frame.click('[data-do="saveFile"]');
    t.is('the file', (await frame.inputValue(FIELD)).slice(0, 7), 'New # W');
  },
};
