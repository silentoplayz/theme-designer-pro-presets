// The messages of a chat and what their buttons do (docs/assets/mock/messages.js)
const shown = '.branch:not([hidden])';
const open = async (t, key) => { const frame = await t.mock(); await frame.click(`.side-item[data-chat="${key}"]`); return frame; };
const written = (t, frame) => t.until('the reply', () => frame.evaluate(() => !document.querySelector('.streaming') || 'still writing'));
const rows = (frame) => frame.locator('.message-listitem').count();

module.exports = {
  async 'Regenerate adds a version, also to a reply that came later, and a new mode keeps them'(t) {
    let frame = await t.mock();
    const last = `.message-listitem:last-child ${shown} `;
    await frame.click(last + '.followup');
    await t.until('the new reply', async () => await rows(frame) === 6 || rows(frame));
    await written(t, frame);
    await frame.click(last + '[data-do="regenerate"]');
    await frame.fill('#floating-message-input', 'shorter names');
    await frame.press('#floating-message-input', 'Enter');
    await t.until('the second version', async () => await frame.textContent(last + '.branch-count') === '2/2');
    // The mode changes in the middle of the reply, which goes on
    frame = await t.mode('light');
    await written(t, frame);
    t.is('the version shown', await frame.textContent(last + '.branch-count'), '2/2');
    const text = await frame.textContent(last + '.msg-text');
    if (!text.startsWith('With “shorter names” in mind:') || text.length < 120) throw new Error('the reply is ' + text);
    await frame.click(last + '[data-do="previous"]');
    if ((await frame.textContent(last + '.msg-text')).startsWith('With')) throw new Error('the first version does not come back');
  },
  async 'a follow-up that was asked is not offered again'(t) {
    const frame = await t.mock(), last = `.message-listitem:last-child ${shown} `, asked = [];
    for (let i = 0; i < 9; i++) {
      const before = await rows(frame);
      asked.push((await frame.locator(last + '.followup').last().textContent()).trim());
      await frame.locator(last + '.followup').last().click();
      await t.until('the reply', async () => await rows(frame) === before + 2 || rows(frame));
      await written(t, frame);
      const offered = (await frame.locator(last + '.followup').allTextContents()).map((it) => it.trim()), again = offered.filter((it) => asked.includes(it));
      if (again.length) throw new Error(`offered again after ${i + 1} questions: ${again}`);
      if (!offered.length) break;
    }
  },
  async 'an earlier message keeps what followed each of its versions'(t) {
    const frame = await open(t, 'research'), first = `.message-listitem:first-child ${shown} `;
    await frame.hover(first + '.msg-text');
    await frame.click(first + '[data-do="edit"]');
    await frame.fill('.edit-form textarea', 'Show me a **table**');
    await frame.click('#send-edit-message-button');
    await written(t, frame);
    t.is('the messages after the new question', await rows(frame), 2);
    t.is('what was typed as bold', await frame.textContent(first + '.msg-text strong'), 'table');
    await frame.hover(first + '.msg-text');
    await frame.click(first + '[data-do="previous"]');
    t.is('the messages after the old one', await rows(frame), 4);
  },
  async 'a tool call waits for Allow, the reply goes on after it, and Continue adds to it'(t) {
    let frame = await open(t, 'research');
    const call = '[data-tool="write_note"] ', end = '.message-listitem:last-child .msg-text:last-child';
    await frame.click(call + '[data-do="allow"]');
    await written(t, frame);
    await frame.click(call + '[data-do="fold"]');
    if (!(await frame.textContent(call)).includes('Saved as Teal, accessible')) throw new Error('the call shows no output');
    if (!(await frame.textContent(end)).startsWith('Done.')) throw new Error('the reply does not go on');
    await frame.click('.message-listitem:last-child [data-do="resume"]');
    // It goes on in another mode
    frame = await t.mode('light');
    await written(t, frame);
    if (!(await frame.textContent(end)).endsWith('what to change.')) throw new Error('the reply ends with ' + await frame.textContent(end));
  },
  async 'feedback is kept with the reply, half filled in or sent'(t) {
    let frame = await t.mock();
    const last = `.message-listitem:last-child ${shown} `;
    await frame.click(last + '[data-do="bad"]');
    t.is('the grades one can pick', await frame.locator('.rate-form [aria-label^="Rate"]:enabled').count(), 5);
    await frame.click('.rate-form >> text="Too verbose"');
    await frame.fill('.rate-form textarea', 'Half as long');
    frame = await t.mode('light');
    t.is('the reason and the comment', [await frame.textContent('.rate-form [aria-pressed="true"]'), await frame.inputValue('.rate-form textarea')], ['Too verbose', 'Half as long']);
    await frame.click('.rate-form >> text="Save"');
    await t.until('the toast', async () => (await frame.textContent('.tdp-toasts')).includes('Thanks for your feedback!'));
    t.is('whether the form is still open', await frame.isVisible('.rate-form'), false);
  },
  async 'Escape closes the field, the card and the bar over a message, and stays in the mock'(t) {
    const frame = await open(t, 'research');
    await frame.evaluate(() => { window.__out = 0; window.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.__out++; }); });
    const closes = async (what) => {
      await t.until(what, () => frame.isVisible(what));
      await t.page.keyboard.press('Escape');
      await t.until(what + ' to close', async () => !await frame.isVisible(what));
    };
    await frame.hover('[data-citation="1,3"]');
    await closes('.source-card');
    await frame.evaluate(() => { document.querySelector('#chat-input').focus(); getSelection().selectAllChildren(document.querySelector('.msg-text li')); });
    await closes('#floating-buttons');
    await frame.hover('.message-listitem:first-child .msg-text');
    await frame.click('.message-listitem:first-child [data-do="edit"]');
    await closes('.edit-form');
    t.is('the keys that went on', await frame.evaluate(() => window.__out), 0);
  },
  async 'several models answer side by side, each keeps what followed it, and their replies are merged'(t) {
    let frame = await t.mock();
    const last = '.message-listitem:last-child ', cards = '.side-card', current = (f) => f.evaluate(() => [...document.querySelectorAll('.side-card')].map((card) => card.getAttribute('aria-current') || ''));
    await frame.evaluate(() => { Object.assign(window.__tdpMessages.compare, { on: true, more: ['Color Coach'] }); window.__tdpChat.send('Which hue is calm?', {}); });
    // The mode changes in the middle of the replies, and the whole of both is there
    frame = await t.mode('light');
    await written(t, frame);
    t.is('who answers', await frame.locator(cards + ' .ai-model').allTextContents(), ['Preview Model', 'Color Coach']);
    t.is('the one that counts', await current(frame), ['true', '']);
    if (await frame.locator('.message-listitem').count() !== 6) throw new Error('not one row for both');
    await frame.click(last + '[data-do="merge"]');
    await written(t, frame);
    if (!(await frame.textContent('.merged')).includes('Put together')) throw new Error('nothing merged');
    await frame.evaluate(() => { window.__tdpMessages.compare.on = false; window.__tdpChat.send('And which one is loud?', {}); });
    await written(t, frame);
    t.is('the messages after the first one', await rows(frame), 8);
    await frame.locator(cards).nth(1).click({ position: { x: 90, y: 8 } });
    t.is('the messages after the other one', [await rows(frame), await current(frame)], [6, ['', 'true']]);
    await frame.locator(cards).nth(1).locator('[data-do="regenerate"]').click();
    await frame.click('[data-how="concise"]');
    await written(t, frame);
    t.is('the versions of one reply', await frame.locator(`${cards} ${shown} .branch-count`).allTextContents(), ['1/1', '2/2']);
    await frame.locator(cards).nth(0).click({ position: { x: 90, y: 8 } });
    t.is('the messages after the first one again', await rows(frame), 8);
  },
  async 'a table is saved as a CSV file'(t) {
    const frame = await open(t, 'research');
    await frame.locator('table').first().hover();
    const [file] = await Promise.all([t.page.waitForEvent('download'), frame.locator('[data-do="csv"]').first().click()]);
    if (!/^table-.+\.csv$/.test(file.suggestedFilename())) throw new Error('the file is ' + file.suggestedFilename());
  },
  async 'HTML in a code block opens as a page beside the chat, and Read Aloud goes on and off'(t) {
    const frame = await t.mock(), last = `.message-listitem:last-child ${shown} `;
    const speaks = () => frame.getAttribute(last + '[data-do="speak"]', 'aria-pressed');
    // There may be no voice where this runs
    await frame.evaluate(() => { speechSynthesis.speak = (said) => { window.__said = said; }; });
    await frame.click(last + '[data-do="speak"]');
    t.is('what is read', [await speaks(), (await frame.evaluate(() => window.__said.text)).startsWith('Exactly.')], ['true', true]);
    await frame.evaluate(() => window.__said.onend({}));
    t.is('Read Aloud at the end', await speaks(), 'false');
    await frame.click(last + '[data-do="edit"]');
    await frame.fill('.edit-form textarea', '```html\n<h1>Teal</h1>\n```');
    await frame.click('.edit-form #save-edit-message-button');
    await frame.click(last + '[data-do="preview"]');
    await t.until('the page', async () => { for (const one of t.page.frames()) if (await one.evaluate(() => document.querySelector('h1')?.textContent === 'Teal' && !window.__tdpPages).catch(() => false)) return true; return 'not there'; });
  },
};
