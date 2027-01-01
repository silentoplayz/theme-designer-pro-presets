// What Settings > Preferences changes in a chat (docs/assets/mock/chat-settings.js, composer.js, messages.js)

// Sets rows of Preferences the way a visitor does: { 'Chat/Widescreen Mode': true }
async function prefer(frame, values) {
  await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
  for (const [key, value] of Object.entries(values)) {
    const control = frame.locator(`.set-form [data-key="${key}"]`);
    const now = () => control.evaluate((el) => (el.matches('[role="switch"]') ? el.getAttribute('aria-checked') === 'true' : el.textContent));
    for (let i = 0; i < 3 && await now() !== value; i++) await control.click();
    if (await now() !== value) throw new Error(`${key} does not get to ${value}`);
  }
  await frame.click('.set-back');
}
const show = (frame, key) => frame.evaluate((name) => window.__tdpOpenChat(name), key);
const box = (frame, selector) => frame.locator(selector).first().evaluate((el) => { const b = el.getBoundingClientRect(); return { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), width: Math.round(b.width) }; });
const typed = (frame) => frame.evaluate(() => document.querySelector('#chat-input').innerText.trim());
const count = (frame, selector) => frame.locator(selector).count();
const quiet = (t, frame) => t.until('the reply', () => frame.evaluate(() => !document.querySelector('.streaming') || 'still writing'), 20000);
async function ask(t, frame, question) {
  await frame.click('#chat-input');
  await t.page.keyboard.type(question);
  await t.page.keyboard.press('Enter');
}
const LAST = '.message-listitem:last-child .branch:not([hidden]) ';

module.exports = {
  async 'Auto-Copy Response to Clipboard copies a reply once it is there, and only then'(t) {
    const frame = await t.mock(), copied = () => frame.locator('[data-sonner-toast]', { hasText: /cop/i }).count();
    await frame.evaluate(() => { const copy = document.execCommand.bind(document); window.__copies = 0; document.execCommand = (name) => { if (name === 'copy') window.__copies += 1; return copy(name); }; if (navigator.clipboard) navigator.clipboard.writeText = async () => { window.__copies += 1; }; });
    await ask(t, frame, 'Which accent goes with teal?');
    await quiet(t, frame);
    t.is('without it', await frame.evaluate(() => window.__copies), 0);
    await prefer(frame, { 'Chat/Auto-Copy Response to Clipboard': true });
    await ask(t, frame, 'And with gray?');
    await quiet(t, frame);
    await t.until('the notice', async () => (await copied()) > 0 || 'none');
  },

  async 'Chat Direction turns messages and the message box around, but not the text in them'(t) {
    let frame = await t.mock();
    const bubble = '.user-message .bubble-row > div', name = '.chat-assistant', face = '.message-listitem img.assistant-message-profile-image';
    const start = { bubble: await box(frame, bubble), face: await box(frame, face), name: await box(frame, name) };
    if (start.bubble.left < start.name.left + 100 || start.face.left > start.name.left) throw new Error('the chat does not start from left to right');
    await prefer(frame, { 'Chat/Chat Direction': 'RTL' });
    const turned = async (what) => {
      const now = { bubble: await box(frame, bubble), face: await box(frame, face), name: await box(frame, name) };
      if (now.bubble.left > now.name.left + 20) throw new Error(what + ': the question is not at the left');
      if (now.face.left < now.name.right) throw new Error(what + ': the picture is not at the right');
    };
    await turned('at once');
    const direction = (selector) => frame.locator(selector).first().evaluate((el) => getComputedStyle(el).direction);
    t.is('the message box', await direction('#message-input-container'), 'rtl');
    t.is('the lower row of the box', await direction('#message-input-container [data-box="end"]'), 'ltr');
    t.is('English text', await direction('.chat-assistant .msg-text p'), 'ltr');
    t.is('code', await direction('.code-block .cm-content'), 'ltr');
    frame = await t.mode('light');
    await turned('in the other mode');
    await show(frame, 'research');
    await turned('in another chat');
    await frame.evaluate(() => window.__tdpPages.open('channel', { name: 'general' }, 'general'));
    t.is('a channel', await direction('.ch-message > .flex.w-full'), 'rtl');
    await frame.evaluate(() => window.__tdpPages.open('library', { note: 'start' }));
    t.is('the message box of a note', await direction('[data-composer-id^="note-chat"]'), 'rtl');
    await show(frame, 'default');
    await prefer(frame, { 'Chat/Chat Direction': 'LTR' });
    t.is('LTR', [await direction('.user-message'), await frame.getAttribute('.user-message', 'dir')], ['ltr', 'LTR']);
    await prefer(frame, { 'Chat/Chat Direction': 'Auto' });
    t.is('Auto', [await box(frame, bubble), await frame.getAttribute('.user-message', 'dir')], [start.bubble, null]);
  },

  async 'without Chat Bubble UI a question has a picture and a name, and the name can be one\'s own'(t) {
    let frame = await t.mock();
    const start = await frame.locator('.message-listitem').first().evaluate((el) => el.getBoundingClientRect().height);
    await prefer(frame, { 'Chat/Chat Bubble UI': false });
    const look = () => frame.evaluate(() => {
      const row = document.querySelector('.user-message'), text = row.querySelector('.msg-text'), reply = document.querySelector('.chat-assistant');
      return { name: row.querySelector('h3').textContent, picture: row.querySelectorAll('.user-message-profile-image').length, bare: getComputedStyle(text.parentElement).backgroundColor === 'rgba(0, 0, 0, 0)', under: Math.abs(text.getBoundingClientRect().left - reply.getBoundingClientRect().left) < 2 };
    });
    const plain = { name: 'You', picture: 1, bare: true, under: true };
    t.is('the question', await look(), plain);
    await frame.click('.message-listitem:last-child .followup');
    await t.until('the new question', async () => await count(frame, '.message-listitem') === 6 || count(frame, '.message-listitem'));
    t.is('questions with a name', await count(frame, '.user-message h3'), 3);
    await quiet(t, frame);
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Profile'));
    await frame.fill('.set-form [data-key="Profile/Name"]', 'Robin');
    await frame.click('.set-back');
    t.is('with another name of one\'s own', (await look()).name, 'You');
    await prefer(frame, { 'Chat/Display the Username Instead of You in the Chat': true });
    t.is('the username', (await look()).name, 'Robin');
    frame = await t.mode('light');
    t.is('in the other mode', await look(), { ...plain, name: 'Robin' });
    await prefer(frame, { 'Chat/Chat Bubble UI': true });
    t.is('names with bubbles', await count(frame, '.user-message h3'), 0);
    t.is('the height with bubbles', await frame.locator('.message-listitem').first().evaluate((el) => el.getBoundingClientRect().height), start);
  },

  async 'Widescreen Mode widens messages, the message box and the pages of Settings'(t) {
    let frame = await t.mock();
    const row = '#messages-container .message-listitem', input = '#message-input-container', form = '.set-scroll .set-form';
    const settings = async () => { await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences')); const { width } = await box(frame, form); await frame.click('.set-back'); return width; };
    // The window is made wide enough for a difference
    await frame.evaluate(() => { document.querySelector('.panel-icon').click(); });
    const first = (await box(frame, row)).width;
    await prefer(frame, { 'Chat/Widescreen Mode': false });
    const start = { row: (await box(frame, row)).width, input: (await box(frame, input)).width, form: await settings() };
    if (first <= start.row) throw new Error('it is not on from the start');
    await prefer(frame, { 'Chat/Widescreen Mode': true });
    const wider = async (what) => {
      const now = { row: (await box(frame, row)).width, input: (await box(frame, input)).width, form: await settings() }, room = (await box(frame, '#messages-container')).width;
      for (const key of Object.keys(now)) if (now[key] <= start[key]) throw new Error(`${what}: ${key} has ${now[key]}, and had ${start[key]}`);
      if (now.row < room - 40 || now.input < room - 40) throw new Error(`${what}: messages and box do not take the ${room} there are: ${JSON.stringify(now)}`);
    };
    await wider('at once');
    frame = await t.mode('light');
    await wider('in the other mode');
    await prefer(frame, { 'Chat/Widescreen Mode': false });
    t.is('off again', { row: (await box(frame, row)).width, input: (await box(frame, input)).width, form: await settings() }, start);
  },

  async 'Landing Page Mode puts the message box below the chat, and it still sends'(t) {
    let frame = await t.mock();
    await show(frame, 'new');
    const inPage = () => frame.evaluate(() => Boolean(document.querySelector('#messages-container #chat-input')));
    const hint = () => frame.getAttribute('#chat-input p', 'data-placeholder');
    t.is('the box is in the page at the start', [await inPage(), await hint(), await count(frame, '[data-home="activity"] li')], [true, 'How can I help you today?', 7]);
    await frame.click('#chat-input');
    await t.page.keyboard.type('Which');
    await prefer(frame, { 'Chat/Landing Page Mode': 'Chat' });
    t.is('the draft', await typed(frame), 'Which');
    t.is('the box is below it', await inPage(), false);
    t.is('the text starts at the left', await frame.locator('[data-home="greeting"]').evaluate((el) => getComputedStyle(el).textAlign), 'start');
    t.is('rows of Activity', await count(frame, '[data-home="activity"] li'), 5);
    frame = await t.mode('light');
    t.is('in the other mode', [await inPage(), await typed(frame)], [false, 'Which']);
    await ask(t, frame, ' colors go with teal?');
    await quiet(t, frame);
    t.is('the messages', await count(frame, '.message-listitem'), 2);
    await show(frame, 'new');
    t.is('the next new chat', [await inPage(), await hint()], [false, 'Send a Message']);
    await prefer(frame, { 'Chat/Landing Page Mode': 'Default' });
    t.is('the default again', [await inPage(), await hint()], [true, 'How can I help you today?']);
  },

  async 'a model\'s suggestions are sent, or only put into the message box'(t) {
    const frame = await t.mock();
    await show(frame, 'new');
    await frame.click('#model-selector-model-button');
    await frame.click('.tdp-menu >> text="Color Coach"');
    const first = frame.locator('[data-suggestion]').first(), prompt = await first.getAttribute('data-suggestion');
    await prefer(frame, { 'Chat/Insert Suggestion Prompt to Input': true });
    await first.click();
    t.is('the message box', [await typed(frame), await count(frame, '.message-listitem')], [prompt, 0]);
    await prefer(frame, { 'Chat/Insert Suggestion Prompt to Input': false });
    await first.click();
    await t.until('the question', async () => (await frame.textContent('.user-message .msg-text')).trim() === prompt.replace(/\*\*|`/g, '') || 'not sent');
  },

  async 'text without Markdown stands there as it was written'(t) {
    let frame = await t.mock();
    await prefer(frame, { 'Chat/Render Markdown in Assistant Messages': false });
    const reply = '.message-listitem:nth-child(2) ' + '.branch:not([hidden]) ';
    const raw = () => frame.locator(reply + '.raw-text').innerText();
    if (!/\*\*sidebar\*\*/.test(await raw()) || !(await raw()).includes('```javascript')) throw new Error('the reply is ' + await raw());
    t.is('the drawn one', await frame.locator(reply + '.msg-text').isVisible(), false);
    t.is('the question', await count(frame, '.user-message .raw-text'), 0);
    await prefer(frame, { 'Chat/Render Markdown in Assistant Messages': true, 'Chat/Render Markdown in User Messages': false });
    t.is('replies again', [await count(frame, '.chat-assistant .raw-text'), await frame.locator(reply + '.msg-text').isVisible()], [0, true]);
    await ask(t, frame, 'Is **teal** fine?');
    await t.until('the new question', async () => await count(frame, '.user-message') === 3 || count(frame, '.user-message'));
    t.is('what was typed', await frame.locator('.user-message .raw-text').last().innerText(), 'Is **teal** fine?');
    await quiet(t, frame);
    frame = await t.mode('light');
    t.is('in the other mode', await frame.locator('.user-message .raw-text').last().innerText(), 'Is **teal** fine?');
  },

  async 'without Markdown a reply is edited as a whole, and nothing of it is left over'(t) {
    const frame = await t.mock();
    await prefer(frame, { 'Chat/Render Markdown in Assistant Messages': false });
    await show(frame, 'research');
    await frame.click(LAST + '[data-do="allow"]');
    await quiet(t, frame);
    await frame.click(LAST + '[data-do="edit"]');
    t.is('the text while it is edited', await frame.locator(LAST + '.raw-text').evaluateAll((all) => all.filter((el) => el.getClientRects().length).length), 0);
    await frame.fill('.edit-form textarea', 'Now **shorter**.');
    await frame.click('#save-edit-message-button');
    t.is('saved', await frame.locator(LAST + '.raw-text').allInnerTexts(), ['Now **shorter**.']);
    await prefer(frame, { 'Chat/Render Markdown in Assistant Messages': true });
    t.is('switched off', [await count(frame, '.raw-text'), await frame.locator(LAST + '.msg-text').innerText()], [0, 'Now shorter.']);
  },

  async 'a source is quoted without Markdown'(t) {
    const frame = await t.mock();
    await show(frame, 'research');
    const quote = async () => { await frame.locator('[data-citation]').first().click(); const found = [await count(frame, '.page-modal .markdown-prose-sm'), await count(frame, '.page-modal pre')]; await t.page.keyboard.press('Escape'); return found; };
    t.is('at the start', await quote(), [1, 0]);
    await prefer(frame, { 'Chat/Render Markdown in Previews': false });
    t.is('switched off', await quote(), [0, 1]);
  },

  async 'code blocks and details start folded or open, and can still be moved'(t) {
    let frame = await t.mock();
    await show(frame, 'research');
    const code = frame.locator('.code-block .cm-editor').first(), details = () => frame.evaluate(() => [...document.querySelectorAll('.branch:not([hidden]) [data-detail]')].map((el) => el.getAttribute('aria-expanded')));
    t.is('code at the start', await code.isVisible(), true);
    t.is('details at the start', [...new Set(await details())], ['false']);
    await prefer(frame, { 'Chat/Always Collapse Code Blocks': true, 'Chat/Always Expand Details': true });
    t.is('code', await code.isVisible(), false);
    t.is('details', [...new Set(await details())], ['true']);
    await frame.locator('.code-block [data-do="collapse"]').first().click();
    await frame.locator('.branch:not([hidden]) [data-detail]').first().click();
    frame = await t.mode('light');
    t.is('what was moved since stays', [await frame.locator('.code-block .cm-editor').first().isVisible(), (await details())[0]], [true, 'false']);
    await show(frame, 'default');
    t.is('in another chat', [await frame.locator('.code-block .cm-editor').first().isVisible(), (await details())[0]], [false, 'true']);
    await prefer(frame, { 'Chat/Always Collapse Code Blocks': false, 'Chat/Always Expand Details': false });
    t.is('off again', [await frame.locator('.code-block .cm-editor').first().isVisible(), (await details())[0]], [true, 'false']);
  },

  async 'the steps of a reply with tools go into one row'(t) {
    let frame = await t.mock();
    await show(frame, 'research');
    const first = '.message-listitem:nth-child(2) ', markup = () => frame.innerHTML(first + '#response-content-container');
    const before = await markup(), text = await frame.locator(first + '.msg-text').last().innerText();
    await prefer(frame, { 'Chat/Collapse Intermediate Steps': true });
    t.is('rows', await count(frame, first + '.steps'), 1);
    if (!/^Worked for \d+ seconds$/.test(await frame.locator(first + '.steps > button').innerText())) throw new Error('the row says ' + await frame.locator(first + '.steps > button').innerText());
    t.is('the steps', await frame.locator(first + '.steps [data-tool], ' + first + '.steps [data-detail]').first().isVisible(), false);
    t.is('the answer', [await frame.locator(first + '.msg-text').last().isVisible(), await frame.locator(first + '.msg-text').last().innerText()], [true, text]);
    t.is('a reply without tools', await count(frame, '.message-listitem:has(.user-message) .steps'), 0);
    await frame.click(first + '.steps > button');
    t.is('the steps, opened', await frame.locator(first + '.steps [data-detail]').first().isVisible(), true);
    frame = await t.mode('light');
    t.is('in the other mode', await count(frame, first + '.steps'), 1);
    await prefer(frame, { 'Chat/Collapse Intermediate Steps': false });
    t.is('off again', (await markup()).replace(/ style=""/g, ''), before.replace(/ style=""/g, ''));
  },

  async 'follow-up questions stay, go into the message box, or are not written'(t) {
    const frame = await t.mock(), visible = () => frame.evaluate(() => [...document.querySelectorAll('.message-listitem .followups-wrap')].filter((el) => el.getClientRects().length).length);
    await frame.click(LAST + '.followup');
    await t.until('the new question', async () => await count(frame, '.message-listitem') === 6 || count(frame, '.message-listitem'));
    await quiet(t, frame);
    t.is('at the start only the last reply has them', await visible(), 1);
    await prefer(frame, { 'Chat/Keep Follow-Up Prompts in Chat': true, 'Chat/Insert Follow-Up Prompt to Input': true });
    t.is('kept', await visible() > 1, true);
    const question = await frame.locator(LAST + '.followup').first().innerText();
    await frame.locator(LAST + '.followup').first().click();
    t.is('the message box', [await typed(frame), await count(frame, '.message-listitem')], [question, 6]);
    // One below an earlier reply starts another branch there
    await prefer(frame, { 'Chat/Insert Follow-Up Prompt to Input': false, 'Chat/Follow-Up Auto-Generation': false });
    await frame.locator('.message-listitem:nth-child(4) .branch:not([hidden]) .followup').last().click();
    await quiet(t, frame);
    t.is('the branch', [await count(frame, '.message-listitem'), await frame.locator('.message-listitem:nth-child(5) .branch:not([hidden]) .branch-count').innerText()], [6, '2/2']);
    t.is('follow-ups of the new reply', await count(frame, LAST + '.followup'), 0);
  },

  async 'Regenerate goes right ahead without its menu'(t) {
    const frame = await t.mock();
    await prefer(frame, { 'Chat/Regenerate Menu': false });
    const before = await frame.textContent(LAST + '.branch-count');
    await frame.click(LAST + '[data-do="regenerate"]');
    t.is('the menu', await count(frame, '#floating-message-input'), 0);
    await quiet(t, frame);
    t.is('the versions', [before, await frame.textContent(LAST + '.branch-count')], ['1/2', '3/3']);
  },

  async 'streamed words fade in, and the list goes along, unless switched off'(t) {
    const frame = await t.mock();
    const watch = () => frame.evaluate(() => {
      window.__seen = { fading: 0, low: 0 };
      new MutationObserver(() => {
        const list = document.querySelector('#messages-container');
        window.__seen.fading = Math.max(window.__seen.fading, document.querySelectorAll('.fade-in-token').length);
        window.__seen.top = list.scrollTop;
        window.__seen.low = list.scrollHeight - list.clientHeight - list.scrollTop;
      }).observe(document.querySelector('#messages-container'), { childList: true, subtree: true });
    });
    await watch();
    await frame.click(LAST + '.followup');
    await quiet(t, frame);
    const on = await frame.evaluate(() => window.__seen);
    if (!on.fading) throw new Error('no word fades in');
    t.is('words that fade in at the end', await count(frame, '.fade-in-token'), 0);
    await prefer(frame, { 'Chat/Fade Effect for Streaming Text': false, 'Chat/Response Auto-Scroll': false });
    await watch();
    await frame.click(LAST + '.followup');
    await t.until('the reply starts', () => frame.evaluate(() => document.querySelector('.streaming .msg-text')?.textContent.length > 5 || 'not yet'));
    const top = await frame.evaluate(() => document.querySelector('#messages-container').scrollTop);
    await quiet(t, frame);
    t.is('words that faded in', await frame.evaluate(() => window.__seen.fading), 0);
    t.is('the list stays where it was', await frame.evaluate(() => document.querySelector('#messages-container').scrollTop), top);
  },

  async 'the title of a chat, and new chats that are temporary'(t) {
    let frame = await t.mock();
    await prefer(frame, { 'Chat/Title Auto-Generation': false });
    await show(frame, 'new');
    await ask(t, frame, 'which colors go with teal?');
    await quiet(t, frame);
    t.is('the title is the question', await frame.locator('.side-scroll .side-item.active .label').innerText(), 'which colors go with teal?');
    await prefer(frame, { 'Chat/Temporary Chat by Default': true });
    const temporary = () => frame.evaluate(() => document.body.classList.contains('temp-chat'));
    t.is('the chat that is open', await temporary(), false);
    await show(frame, 'new');
    t.is('a new one', await temporary(), true);
    await frame.click('#temporary-chat-button');
    frame = await t.mode('light');
    t.is('switched off by hand, in the other mode', await temporary(), false);
    await show(frame, 'default');
    await show(frame, 'new');
    t.is('the next new one', await temporary(), true);
  },

  async 'Quick Actions over a selection: none, or one\'s own'(t) {
    const frame = await t.mock();
    const select = () => frame.evaluate(() => { const p = document.querySelector('.chat-assistant .msg-text p'); getSelection().selectAllChildren(p); });
    const bar = () => frame.locator('#floating-buttons button').allInnerTexts();
    await select();
    await t.until('the bar', async () => JSON.stringify(await bar()) === '["Ask","Explain","Comment"]' || bar());
    await prefer(frame, { 'Chat/Floating Quick Actions': false });
    await frame.evaluate(() => getSelection().removeAllRanges());
    await select();
    await t.page.waitForTimeout(200);
    t.is('the bar when it is off', await frame.locator('#floating-buttons').isVisible(), false);
    await prefer(frame, { 'Chat/Floating Quick Actions': true });
    await frame.evaluate(() => { window.__tdpPages.store('search').lists.actions = [{ id: 'short', label: 'Shorten', text: 'Shorten this: {{CONTENT}}' }]; getSelection().removeAllRanges(); });
    await select();
    await t.until('one\'s own', async () => JSON.stringify(await bar()) === '["Shorten","Comment"]' || bar());
    const text = await frame.evaluate(() => getSelection().toString());
    await frame.click('#floating-buttons button');
    t.is('the message box', await typed(frame), 'Shorten this: ' + text);
  },

  async 'Enter starts a new line and Ctrl+Enter sends, in a channel too'(t) {
    const frame = await t.mock();
    await prefer(frame, { 'Input/Enter Key Behavior': 'Ctrl+Enter to Send' });
    await ask(t, frame, 'First line');
    await t.page.keyboard.type('second line');
    t.is('nothing is sent', [await count(frame, '.message-listitem'), (await typed(frame)).split(/\n+/)], [4, ['First line', 'second line']]);
    await t.page.keyboard.press('Control+Enter');
    await t.until('it is sent', async () => await count(frame, '.message-listitem') === 6 || count(frame, '.message-listitem'));
    await quiet(t, frame);
    await frame.evaluate(() => window.__tdpPages.open('channel', { name: 'general' }, 'general'));
    const before = await count(frame, '.ch-message'), field = frame.locator('.ch-box [data-draft]');
    await field.click();
    await t.page.keyboard.type('One');
    await t.page.keyboard.press('Enter');
    await t.page.keyboard.type('two');
    t.is('the box of the channel', [await field.inputValue(), await count(frame, '.ch-message')], ['One\ntwo', before]);
    await t.page.keyboard.press('Control+Enter');
    await t.until('it is sent there', async () => await count(frame, '.ch-message') === before + 1 || count(frame, '.ch-message'));
    await frame.evaluate(() => window.__tdpPages.open('library', { note: 'start' }));
    const note = '[data-composer-id^="note-chat"] ';
    await frame.hover('[data-pill]', { force: true });
    // It opens under the pointer, and on a slow computer the first click can come before that
    await t.until('the box of the note has the keys', async () => {
      await frame.click(note + '[role="textbox"]');
      return frame.evaluate((at) => document.activeElement === document.querySelector(at), note + '[role="textbox"]');
    });
    await t.page.keyboard.type('One');
    await t.page.keyboard.press('Enter');
    await t.page.keyboard.type('two');
    t.is('the box of a note', (await frame.innerText(note + '[role="textbox"]')).trim().split(/\n+/), ['One', 'two']);
    await t.page.keyboard.press('Control+Enter');
    await t.until('it is sent there too', async () => (await frame.innerText(note + '[role="textbox"]')).trim() === '' || 'not sent');
  },

  async 'what the + menu has on is shown beside it, and a click takes it off'(t) {
    let frame = await t.mock();
    const picks = () => frame.locator('.input-wrap [data-box="picks"] button:not([data-machines])').evaluateAll((all) => all.map((el) => el.getAttribute('aria-label') + ' ' + el.innerText.trim()));
    const flip = async (...names) => { await frame.click('#input-menu-button'); for (const name of names) await frame.click(name); await frame.click('#chat-input'); };
    await flip('[data-switch="web"]', '[data-switch="image"]', '[data-go="tools"]', '[data-list] [data-switch] >> nth=0');
    await prefer(frame, { 'Input/Show Input Selections': false });
    t.is('switched off', await picks(), []);
    await prefer(frame, { 'Input/Show Input Selections': true });
    t.is('shown', await picks(), ['1 Available Tools 1', 'Web Search ', 'Image ']);
    frame = await t.mode('light');
    await frame.click('[data-unpick="web"]');
    t.is('one less', await picks(), ['1 Available Tools 1', 'Image ']);
    await frame.click('#input-menu-button');
    t.is('the menu', await frame.getAttribute('[data-switch="web"]', 'aria-checked'), 'false');
  },

  async 'a long text is pasted as a file, and a short one as text'(t) {
    const frame = await t.mock();
    const paste = (text) => frame.evaluate((value) => { const data = new DataTransfer(), edit = document.querySelector('#chat-input'); data.setData('text/plain', value); edit.focus(); edit.dispatchEvent(Object.assign(new Event('paste', { bubbles: true, cancelable: true }), { clipboardData: data })); }, text);
    const files = () => frame.locator('[data-box="head"] [title^="Pasted_Text_"]').count(), long = 'teal '.repeat(300);
    await prefer(frame, { 'Input/Paste Large Text as File': true });
    await paste('short');
    t.is('a short one', [await typed(frame), await files()], ['short', 0]);
    await paste(long);
    t.is('a long one', [await typed(frame), await files()], ['short', 1]);
    await prefer(frame, { 'Input/Paste Large Text as File': false });
    await paste(long);
    t.is('switched off', [(await typed(frame)).length > 1000, await files()], [true, 1]);
  },

  async 'a call shows an emoji while the reply is read out'(t) {
    const frame = await t.mock();
    await prefer(frame, { 'Voice/Display Emoji in Call': true });
    await frame.click('[aria-label="Voice mode"]');
    await t.until('the reply is read out', () => frame.evaluate(() => /Tap to interrupt/.test(document.querySelector('#call-panel [role="status"]').textContent) || 'not yet'), 15000);
    t.is('the face', await frame.evaluate(() => /\p{Emoji_Presentation}/u.test(document.querySelector('#call-panel [data-picture]').textContent)), true);
  },
};
