// The Library: the list of notes, the editor and a note's chat (docs/assets/mock/library.js)
const V = '.page-view:not([hidden]) ', TEXT = V + '#note-editor .tiptap';
const texts = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].map((el) => el.textContent.replace(/\s+/g, ' ').trim()), selector);
const names = (frame) => texts(frame, V + '[data-row-link]');
const tabs = (frame) => texts(frame, '.page-tab');
// The text's structure, without what only draws it
const prose = (frame) => frame.evaluate((s) => document.querySelector(s).innerHTML.replace(/<label.*?<\/label>/g, '').replace(/ (class|data-placeholder|data-type)="[^"]*"/g, ''), TEXT);
// Playwright scrolls the page to an item that still moves, and the next click misses
const choose = async (frame, name) => { await frame.waitForTimeout(250); await frame.click(`.mi:has-text("${name}")`); };

module.exports = {
  async 'the list searches, filters by tag, sorts, renames and deletes'(t) {
    const frame = await t.open('library');
    const all = await names(frame);
    t.is('the notes', all.length, 6 + t.contents.notes.length);
    await frame.fill('[placeholder="Search Notes"]', 'chroma of 0.02');
    await t.until('the search', async () => (await names(frame)).join() === 'Color study: teal' || names(frame));
    await frame.fill('[placeholder="Search Notes"]', '');
    await frame.click('[aria-label="Filter"]');
    await frame.hover('.mi:has-text("Tags")');
    await frame.click('.submenu .mi:has-text("design")');
    t.is('the notes about design', await names(frame), all.filter((name) => ['Meeting with Mia', 'Font pairings'].includes(name) || t.contents.notes.some((it) => it.title === name && it.tags.includes('design'))));
    await t.page.keyboard.press('Escape');
    await frame.click('[data-do="unfilter"]');
    await frame.click('[data-sort="title"]');
    // Each group of days for itself, as in Open WebUI
    t.is('the groups that are out of order', await frame.evaluate((s) => [...new Set([...document.querySelectorAll(s)].map((row) => row.closest('ul')))].map((group) => [...group.querySelectorAll('[data-row-link]')].map((row) => row.textContent.trim())).filter((titles) => titles.join() !== [...titles].sort((a, b) => a.localeCompare(b)).join()), V + '[data-row-link]'), []);
    await frame.hover('[data-id="ideas"]');
    await frame.click('[data-id="ideas"] [data-more]');
    await choose(frame, 'Rename');
    await frame.fill('[data-rename-input]', 'A few ideas');
    await frame.press('[data-rename-input]', 'Enter');
    t.is('its new title', (await names(frame)).includes('A few ideas'), true);
    await frame.hover('[data-id="ideas"]');
    await frame.click('[data-id="ideas"] [data-more]');
    await choose(frame, 'Delete');
    await frame.click('.confirm-panel [data-do="yes"]');
    t.is('the notes left', (await names(frame)).length, 5 + t.contents.notes.length);
  },
  async 'the editor turns Markdown into headings and lists, ticks, joins, formats and undoes'(t) {
    const frame = await t.mock(), keys = t.page.keyboard;
    await frame.evaluate(() => window.__tdpNewNote());
    await frame.click(TEXT);
    for (const line of ['# Plan', '[ ] first', 'second']) { await keys.type(line); await keys.press('Enter'); }
    await keys.press('Enter');
    await keys.type('Some **bold** text');
    await frame.click(TEXT + ' input >> nth=0');
    t.is('the text', await prose(frame), '<h1>Plan</h1><ul><li data-checked="true"><div><p>first</p></div></li><li data-checked="false"><div><p>second</p></div></li></ul><p>Some <strong>bold</strong> text</p>');
    await t.until('the counts', async () => /6 words ?\d+ characters/.test((await texts(frame, V)).join()) || texts(frame, V));
    await frame.click(TEXT + ' > p');
    await keys.press('End');
    for (let i = 0; i < 4; i++) await keys.press('Shift+ArrowLeft');
    await frame.click('#bubble-menu [data-run="italic"]');
    await frame.click('#bubble-menu [data-run="ul"]');
    const done = '<ul><li><p>Some <strong>bold</strong> <em>text</em></p></li></ul>';
    t.is('the list', (await prose(frame)).endsWith(done), true);
    await frame.click(V + '[aria-label="Undo"]');
    t.is('the list, undone', (await prose(frame)).endsWith(done), false);
    await frame.click(V + '[aria-label="Redo"]');
    t.is('the list, done again', (await prose(frame)).endsWith(done), true);
  },
  async 'a note keeps its title, text, tab and chat in a new mode, and Delete goes back to the list'(t) {
    let frame = await t.open('library');
    await frame.click('[data-id="mia"] [data-row-link]');
    await frame.fill(V + 'input[placeholder="Title"]', 'Call with Mia');
    await frame.click(V + '#note-editor h2 >> nth=1');
    await t.page.keyboard.press('End');
    await t.page.keyboard.type(' week');
    await frame.hover(V + '[data-pill]', { force: true });
    await frame.click(V + '[aria-label="Send a Message"]');
    await t.page.keyboard.type('What is still open?');
    await t.page.keyboard.press('Enter');
    await t.until('the answer', async () => (await texts(frame, V + '[data-said="1"] li')).join() === 'Send Mia the two versions' || texts(frame, V + '[data-said]'));
    const text = await prose(frame);
    frame = await t.mode('light');
    t.is('the text', await prose(frame), text);
    t.is('the heading', (await texts(frame, V + '#note-editor h2'))[1], 'Next week');
    t.is('the tabs', await tabs(frame), ['Notes', 'Call with Mia']);
    t.is('the answer', await texts(frame, V + '[data-said="1"] li'), ['Send Mia the two versions']);
    await frame.click(V + '[aria-label="Note Menu"]');
    await choose(frame, 'Delete');
    await frame.click('.confirm-panel [data-do="yes"]');
    t.is('the tabs after Delete', await tabs(frame), ['Notes']);
    t.is('the notes left', (await names(frame)).length, 5 + t.contents.notes.length);
  },
  async 'a canvas: shapes, arrows between them, a pen, a selection, undo and a file of it'(t) {
    let frame = await t.open('library');
    const M = t.page.mouse, K = t.page.keyboard;
    await frame.click(V + '[data-section="canvases"]');
    await frame.click(V + '[aria-label="New canvas"]');
    const count = (what) => frame.locator(V + what).count(), board = await frame.locator(V + '.board').boundingBox();
    const drag = async (x, y, x2, y2) => { await M.move(board.x + x, board.y + y); await M.down(); await M.move(board.x + (x + x2) / 2, board.y + (y + y2) / 2, { steps: 3 }); await M.move(board.x + x2, board.y + y2, { steps: 3 }); await M.up(); };
    // One is drawn as large as it should be, the other one put down with a click
    await frame.click(V + '[aria-label="Shapes"]');
    await frame.click('.page-popup [aria-label="Diamond"]');
    await drag(120, 100, 280, 200);
    await K.type('Ready?');
    await K.press('Enter');
    await frame.click(V + '[aria-label="Sticky note"]');
    await M.click(board.x + 560, board.y + 150);
    await K.type('Then it goes on');
    await K.press('Escape');
    t.is('a note that was left with Escape', (await texts(frame, V + '[data-node] > div')).join('|').includes('goes on'), false);
    const notes = V + '[data-kind="sticky"]', diamond = V + '[data-kind="diamond"]', size = await frame.locator(diamond).boundingBox();
    t.is('the size it was drawn in', [Math.round(size.width), Math.round(size.height)], [160, 100]);
    // From the dot on the right side of one to the other
    await M.move(board.x + 200, board.y + 150);
    await drag(280, 150, 520, 150);
    t.is('the arrow', await count('path[data-edge]'), 1);
    await M.dblclick(board.x + 400, board.y + 150);
    await K.type('yes');
    await K.press('Enter');
    t.is('what is written on it', await texts(frame, V + '.board-label'), ['yes']);
    // The pen, and the eraser over its line
    await M.move(board.x + 300, board.y + 400);
    await K.press('p');
    await drag(120, 350, 300, 420);
    t.is('its line', await count('[data-kind="ink"]'), 1);
    await K.press('e');
    await drag(200, 340, 215, 440);
    t.is('the line under the eraser', await count('[data-kind="ink"]'), 0);
    await frame.click(V + '[aria-label="Undo"]');
    t.is('the line after Undo', await count('[data-kind="ink"]'), 1);
    // Everything in a frame that is drawn over an empty place is picked, and moves together
    await K.press('v');
    await drag(80, 60, 680, 260);
    t.is('what is picked', await count('.board-frame'), 2);
    const before = (await frame.locator(notes).boundingBox()).x;
    await drag(200, 150, 260, 190);
    t.is('the other one went along', Math.round((await frame.locator(notes).boundingBox()).x - before), 60);
    await K.press('Delete');
    t.is('what is left', [await count('[data-node]'), await count('path[data-edge]')], [1, 0]);
    await K.press('Control+z');
    t.is('and is back', [await count('[data-node]'), await count('path[data-edge]')], [3, 1]);
    await frame.click(V + '[aria-label="More"]');
    const [saved] = await Promise.all([t.page.waitForEvent('download'), frame.click('.mi:has-text("Export JSON Canvas")')]);
    const file = JSON.parse(require('fs').readFileSync(await saved.path(), 'utf8'));
    t.is('the file', [saved.suggestedFilename(), file.nodes.map((n) => n.text), file.edges.map((e) => e.label)], ['Untitled canvas.canvas', ['Ready?', ''], ['yes']]);
    frame = await t.mode('light');
    t.is('in a new mode', [await count('[data-node]'), await texts(frame, V + '.board-label')], [3, ['yes']]);
  },
  async 'the pages of a note are added, dragged into each other and into the text, and keep versions'(t) {
    const frame = await t.mock(), M = t.page.mouse, K = t.page.keyboard;
    await frame.evaluate(() => window.__tdpPages.open('library', { note: 'start' }, 'start'));
    await frame.click(V + '[data-do="pages"]');
    for (const name of ['Colors', 'Fonts', 'Links']) { await frame.click(V + '[data-add-page]'); await K.type(name); await K.press('Enter'); }
    const rows = () => frame.locator(V + '[role="treeitem"]').evaluateAll((all) => all.map((e) => e.getAttribute('aria-level') + ' ' + e.textContent));
    t.is('the pages', await rows(), ['1 Start here', '1 Colors', '1 Fonts', '1 Links']);
    const row = (name) => frame.locator(V + '[role="treeitem"]', { hasText: name });
    const drag = async (name, to, part) => {
      const a = await row(name).boundingBox(), b = await (typeof to === 'string' ? row(to) : to).boundingBox();
      await M.move(a.x + 10, a.y + a.height / 2);
      await M.down();
      await M.move(a.x + 20, a.y + a.height / 2 + 8, { steps: 3 });
      await M.move(b.x + 30, b.y + b.height * part, { steps: 4 });
      await M.up();
    };
    await drag('Links', 'Colors', 0.1);
    t.is('one before another', await rows(), ['1 Start here', '1 Links', '1 Colors', '1 Fonts']);
    await drag('Fonts', 'Colors', 0.5);
    t.is('one in another', await rows(), ['1 Start here', '1 Links', '1 Colors', '2 Fonts']);
    await drag('Colors', 'Fonts', 0.5);
    t.is('none in one of its own', await rows(), ['1 Start here', '1 Links', '1 Colors', '2 Fonts']);
    // On the text it leaves a link, which the other page then knows of
    await row('Links').click();
    await frame.click(V + '.tiptap');
    await K.type('See ');
    await drag('Fonts', frame.locator(V + '.tiptap p').first(), 0.5);
    t.is('the link in the text', await texts(frame, V + '.tiptap a'), ['Fonts']);
    await frame.click(V + '.tiptap a');
    t.is('its page', await texts(frame, V + '[data-page-title]'), ['Fonts']);
    await frame.click(V + '[data-panel-view="links"]');
    t.is('what leads there', (await texts(frame, V + '[data-to] .truncate')), ['Start here › Links']);
    await frame.click(V + '[data-panel-view="pages"]');
    // Deleting one keeps those below it
    await row('Colors').hover();
    await frame.locator(V + '[data-page-id]', { hasText: 'Colors' }).locator('[data-page-menu]').click();
    await frame.click('.mi:has-text("Delete page")');
    await frame.click('.confirm-panel [data-do="yes"]');
    t.is('after Delete page', await rows(), ['1 Start here', '1 Links', '1 Fonts']);
    await row('Links').click();
    await frame.click(V + '[aria-label="Note Menu"]');
    await frame.click('.mi:has-text("Version history")');
    await frame.locator('.tdp-modal [data-version]').last().click();
    await frame.click('.tdp-modal [data-restore]');
    t.is('the text it began with', await texts(frame, V + '[data-rich] .tiptap'), ['']);
    const light = await t.mode('light');
    t.is('in a new mode', await light.locator(V + '[role="treeitem"]').allTextContents(), ['Start here', 'Links', 'Fonts']);
  },
  async 'the outline moves a whole part, and a note has properties'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpPages.open('library', { note: 'start' }, 'start'));
    await frame.click(V + '[data-do="pages"]');
    await frame.click(V + '[data-panel-view="outline"]');
    const heads = () => texts(frame, V + '.tiptap h2'), was = await heads(), after = await frame.locator(V + '.tiptap h2').nth(2).evaluate((h) => h.nextElementSibling.textContent);
    await frame.locator(V + '[data-head="2"]').dragTo(frame.locator(V + '[data-head="0"]'));
    t.is('the headings', await heads(), [was[2], was[0], was[1], ...was.slice(3)]);
    t.is('what stood below it', await frame.locator(V + '.tiptap h2').first().evaluate((h) => h.nextElementSibling.textContent), after);
    await frame.click(V + '[aria-label="Undo"]');
    t.is('after Undo', await heads(), was);
    await frame.click(V + '[aria-label="Note Menu"]');
    await frame.click('.mi:has-text("Add property")');
    await t.page.keyboard.type('Status');
    await t.page.keyboard.press('Enter');
    await frame.fill(V + '[data-prop] input', 'Checked');
    await t.page.keyboard.press('Enter');
    await frame.click(V + '[data-prop-menu]');
    await frame.hover('.mi:has-text("Type")');
    await frame.click('.submenu .mi:has-text("List")');
    const light = await t.mode('light');
    t.is('the property in a new mode', [await light.locator(V + '[data-prop-menu]').getAttribute('title'), await light.inputValue(V + '[data-prop] input')], ['List', 'Checked']);
  },
  async 'the list: a note is carried away, moved to a folder, downloaded, and a file stays out'(t) {
    const frame = await t.open('library'), item = V + '[data-library-item]';
    const data = await frame.locator(item + '[data-id="start"]').evaluate((e) => {
      const it = new DataTransfer();
      (e.matches('[draggable]') ? e : e.querySelector('[draggable]') || e).dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: it }));
      return [it.getData('text/plain'), JSON.parse(it.getData('application/x-open-webui-page')).href];
    });
    t.is('what is carried', [JSON.parse(data[0]), data[1]], [{ type: 'note', id: 'start' }, '/notes/start']);
    const menu = async (label, sub) => {
      await frame.locator(item + '[data-id="start"] [data-more]').click({ force: true });
      if (sub) { await frame.locator('.tdp-menu .mi', { hasText: label }).first().hover(); await frame.locator('.submenu .mi', { hasText: sub }).click(); } else await frame.locator('.tdp-menu .mi', { hasText: label }).click();
    };
    await menu('Move', 'Canvas FX');
    t.is('its folder', /Canvas FX/.test(await frame.locator(item + '[data-id="start"]').textContent()), true);
    await frame.locator(item + '[data-id="start"]').dragTo(frame.locator('.side-folder', { hasText: 'Help desk' }).first());
    t.is('its folder after a drag into the sidebar', /Help desk/.test(await frame.locator(item + '[data-id="start"]').textContent()), true);
    const [saved] = await Promise.all([t.page.waitForEvent('download'), menu('Download', '.md')]);
    t.is('the file', saved.suggestedFilename(), 'Start here.md');
    const before = await frame.locator(item).count();
    await frame.locator(V + '[data-search]').evaluate((e) => {
      const it = new DataTransfer();
      it.items.add(new File(['# Hello\n\nFrom a file'], 'From a file.md', { type: 'text/markdown' }));
      for (const type of ['dragenter', 'dragover', 'drop']) e.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: it }));
    });
    await frame.locator('.tdp-toast', { hasText: 'Nothing can be imported here' }).waitFor();
    t.is('no new note', await frame.locator(item, { hasText: 'From a file' }).count(), 0);
    t.is('as many as before', await frame.locator(item).count(), before);
  },
  async 'a comment is pinned to a box of a canvas and goes along with it'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpPages.open('canvas', { id: 'layers' }, 'layers'));
    await frame.waitForTimeout(300);
    await frame.click(V + '[aria-label="Comment"]');
    const node = await frame.locator(V + '[data-node="menus"]').boundingBox(), M = t.page.mouse;
    await M.click(node.x + 40, node.y + 20);
    await t.page.keyboard.type('Dark enough?');
    await t.page.keyboard.press('Enter');
    t.is('the comment', await texts(frame, V + '[data-card] .comment-text'), ['Dark enough?']);
    await frame.click(V + '[data-card] .tiptap');
    await t.page.keyboard.type('Yes, since Friday');
    await t.page.keyboard.press('Enter');
    t.is('with an answer', await texts(frame, V + '[data-card] .comment-text'), ['Dark enough?', 'Yes, since Friday']);
    await t.page.keyboard.press('Escape');
    t.is('the card after Escape', await frame.locator(V + '[data-card]').count(), 0);
    const pin = async () => { const b = await frame.locator(V + '[data-pin]').boundingBox(); return [Math.round(b.x), Math.round(b.y)]; }, [x, y] = await pin();
    await M.move(node.x + 200, node.y + node.height - 6);
    await M.down();
    await M.move(node.x + 230, node.y + node.height + 14, { steps: 4 });
    await M.up();
    const [x2, y2] = await pin();
    t.is('the pin moved with its box', Math.abs(x2 - x - 30) < 3 && Math.abs(y2 - y - 20) < 3, true);
  },
  async 'whatever says it copied something has copied it'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => document.addEventListener('copy', () => { window.copied = document.activeElement.value; }));
    const copied = async (what) => {
      const got = await frame.evaluate(() => { const text = window.copied; window.copied = undefined; return text; });
      if (!got) throw new Error(`${what} copied nothing`);
      return got;
    };
    const mi = (label) => frame.locator('.tdp-menu .mi', { hasText: label }).last();
    await frame.click('[aria-label="Chat actions"]');
    await mi('Copy').click();
    const chat = await copied('the menu of a chat');
    if (!/^### USER\n\S[\s\S]*\n\n### ASSISTANT\n\S/.test(chat)) throw new Error('the chat was copied as ' + JSON.stringify(chat.slice(0, 200)));
    for (const [label, wanted] of [['Copy link', /^\/notes\/start$/], ['Copy to clipboard', /## Your first theme in ten minutes/]]) {
      await t.open('library', { note: 'start' });
      await frame.click('[aria-label="Note Menu"]');
      await mi('Share').hover();
      await mi(label).click();
      const got = await copied(label);
      if (!wanted.test(got)) throw new Error(`${label} copied ${JSON.stringify(got.slice(0, 200))}`);
    }
    // In a folder its name stands where Back would be
    t.is('the way to the folder', await texts(frame, V + '[data-crumb]'), ['🎨Theme work']);
    await t.open('library', {});
    for (const [page, id, wanted] of [['canvas', 'layers', '/canvases/layers'], ['artifact', 'theme-finder', '/artifacts/theme-finder']]) {
      await frame.locator(`.page-view:visible [data-section="${page === 'canvas' ? 'canvases' : 'artifacts'}"]`).click();
      await frame.locator(`.page-view:visible [data-id="${id}"] [data-more]`).click({ force: true });
      await mi('Share').hover();
      await mi('Copy link').click();
      t.is('the link of ' + id, await copied(id), wanted);
    }
    await t.open('automations', { id: 'notes' });
    await frame.locator('.page-view:visible [data-do="link"]').click();
    t.is('the link of an automation', await copied('an automation'), '/automations/notes');
  },

  async 'code in a note has the colors of its language, also while somebody types, and Undo takes them along'(t) {
    const frame = await t.mock();
    const colored = (name) => frame.evaluate((n) => [...(CSS.highlights.get('code-' + n) || [])].map(String), name);
    const all = () => frame.evaluate(() => ['red', 'purple', 'blue', 'string', 'orange', 'green', 'gray'].map((n) => [...(CSS.highlights.get('code-' + n) || [])].map(String)));
    const note = t.contents.notes.find((n) => n.id === 'css');
    await frame.evaluate((id) => window.__tdpPages.follow('/notes/' + id), note.id);
    await t.until('the colors', async () => (await colored('blue')).includes('#message-input-container') || 'none');
    // The same as highlight.js gives this block in a real note
    t.is('green', (await colored('green')).includes(':focus-within'), true);
    const blue = await colored('blue');
    t.is('blue', ['border-color', 'box-shadow', '1px'].filter((x) => blue.includes(x)), ['border-color', 'box-shadow', '1px']);
    t.is('orange', (await colored('orange')).includes('var'), true);
    t.is('nothing was put into the text', await frame.evaluate(() => document.querySelectorAll('.tiptap pre.hljs span').length), 0);
    const before = await all();
    await frame.locator('.page-view:not([hidden]) .tiptap pre.hljs code').first().click();
    await t.page.keyboard.press('Control+Home');
    await frame.evaluate(() => { const code = document.querySelector('.page-view:not([hidden]) .tiptap pre.hljs code'); getSelection().setBaseAndExtent(code.firstChild, 0, code.firstChild, 0); });
    await t.page.keyboard.type('/* mine */');
    await t.until('a comment that is gray', async () => (await colored('gray')).includes('/* mine */') || (await colored('gray')).join('|'));
    await t.page.keyboard.press('Control+z');
    await t.until('as before', async () => JSON.stringify(await all()) === JSON.stringify(before) || (await colored('gray')).join('|'));
  },
};
