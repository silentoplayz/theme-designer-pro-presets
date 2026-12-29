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
    await frame.locator('.page-view:visible [data-do="back"]').click();
    await t.open('library');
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
};
