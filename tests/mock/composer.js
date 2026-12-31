// The message box: typing, sending, commands, attachments, recording, side chats and Home (docs/assets/mock/composer.js)
const text = (frame) => frame.evaluate(() => document.querySelector('#chat-input').innerText.trim());
const quiet = (frame) => () => frame.evaluate(() => !document.querySelector('[aria-label="Stop"]'));

// A drag inside the frame: Chrome doesn't pass one by Playwright's mouse on to it. x and y are parts of the target's size
const drag = (frame, from, to, { x = 0.5, y = 0.5, look, files } = {}) => frame.evaluate(async ([a, b, fx, fy, see, names]) => {
  const one = a && document.querySelector(a), dataTransfer = new DataTransfer(), wait = () => new Promise((done) => setTimeout(done, 60));
  (names || []).forEach((name) => dataTransfer.items.add(new File(['x'], name, { type: 'text/plain' })));
  const send = (type, el, [clientX, clientY]) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, clientX, clientY }));
  const at = (el, px, py) => { const r = el.getBoundingClientRect(); return [r.left + r.width * px, r.top + r.height * py]; };
  if (one) send('dragstart', one, at(one, 0.5, 0.5));
  await wait();
  const two = document.querySelector(b), point = at(two, fx, fy);
  send('dragenter', two, point);
  send('dragover', two, point);
  await wait();
  const seen = see && document.body.innerText.includes(see);
  const under = document.querySelector(b) || two;
  send('drop', under, point);
  if (one) send('dragend', one.isConnected ? one : document.body, point);
  await wait();
  return seen;
}, [from, to, x, y, look, files]);

module.exports = {
  async 'the model menu keeps still, and opens in its place, where a browser measures it as it is drawn and rounds it now up, now down'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => {
      let up = false;
      for (const [name, side] of [['offsetWidth', 'width'], ['offsetHeight', 'height']]) {
        const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, name).get;
        Object.defineProperty(HTMLElement.prototype, name, { get() { return this.matches('.tdp-menu') ? Math.floor(this.getBoundingClientRect()[side]) + ((up = !up) ? 1 : 0) : own.call(this); } });
      }
    });
    const places = await frame.evaluate(async () => {
      const button = document.querySelector('#model-selector-model-button'), seen = new Set();
      button.click();
      for (let i = 0; i < 60; i++) {
        const menu = document.querySelector('.page-popup');
        seen.add(`${menu.style.left} ${menu.style.top}`);
        await new Promise(requestAnimationFrame);
      }
      const at = document.querySelector('.page-popup').getBoundingClientRect(), by = button.getBoundingClientRect();
      return [seen.size, Math.abs(at.right - by.right) < 0.1, Math.abs(by.top - at.bottom - 2) < 0.1];
    });
    t.is('how many places it had, and whether it is at its button', places, [1, true, true]);
  },
  async 'the model menu stays with its button when what is around it moves'(t) {
    const frame = await t.mock();
    await frame.click('#model-selector-model-button');
    const off = () => frame.evaluate(() => {
      const menu = document.querySelector('.page-popup').getBoundingClientRect(), button = document.querySelector('#model-selector-model-button').getBoundingClientRect();
      return [Math.round(menu.right - button.right), Math.round(button.top - menu.bottom)].join();
    });
    await t.until('at the button', async () => (await off()) === '0,2' || off());
    // As if the page had settled only now: nothing says so to the menu
    await frame.evaluate(() => { document.querySelector('main').style.cssText += ';padding: 0 16px 17px 0; box-sizing: border-box'; });
    await t.until('still at the button', async () => (await off()) === '0,2' || off());
    await frame.evaluate(() => { document.querySelector('.page-popup [role="listbox"]').style.maxHeight = '100px'; });
    await t.until('with fewer rows', async () => (await off()) === '0,2' || off());
    await frame.click('[data-compare]');
    t.is('after Compare', await off(), '0,2');
  },
  async 'a message from Home starts a chat that stays'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    t.is('the tab', await frame.locator('#nav-title').innerText(), 'Home');
    await frame.click('#chat-input');
    await t.page.keyboard.type('Which colors go with teal?');
    // Themes put their focus ring on the box around the text
    t.is('focus is in the box', await frame.evaluate(() => document.querySelector('[data-composer-id]').matches(':focus-within')), true);
    await t.page.keyboard.press('Enter');
    await frame.waitForSelector('[aria-label="Stop"]');
    await t.until('the answer is there', quiet(frame));
    const chat = () => frame.evaluate(() => [document.querySelector('#nav-title').textContent, document.querySelector('.side-scroll .side-item.active .label').textContent, document.querySelectorAll('#messages-container .message-listitem').length].join(' | '));
    const wanted = 'Which colors go with teal | Which colors go with teal | 2';
    t.is('title, sidebar row and messages', await chat(), wanted);
    frame = await t.mode('light');
    t.is('the same in the other mode', await chat(), wanted);
    await frame.evaluate(() => window.__tdpOpenChat('default'));
    await frame.click('.side-scroll .side-item:has-text("Which colors go with teal")');
    t.is('opened again', await chat(), wanted);
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    t.is('Activity on Home', await frame.evaluate(() => document.querySelector('[data-home="activity"] li').innerText.includes('Which colors go with teal')), true);
  },

  async 'a draft, its files and a stopped reply'(t) {
    let frame = await t.mock();
    await frame.click('#chat-input');
    await t.page.keyboard.type('First line');
    await t.page.keyboard.press('Shift+Enter');
    await t.page.keyboard.type('Second line');
    await frame.setInputFiles('[data-box="picker"]', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await frame.waitForSelector('[data-box="head"] >> text=notes.txt');
    frame = await t.mode('light');
    t.is('the text stays', (await text(frame)).replace(/\n+/g, '|'), 'First line|Second line');
    t.is('the file stays', await frame.locator('[data-box="head"]').innerText().then((s) => s.replace(/\s+/g, ' ').trim()), 'notes.txt 5.0 B');
    await frame.click('[aria-label="Send message"]');
    await frame.waitForSelector('.message-listitem.streaming');
    await t.page.evaluate(() => { window.escapes = 0; window.addEventListener('message', (e) => { if (e.data && e.data.kind === 'escape') window.escapes++; }); });
    await frame.click('#chat-input');
    await t.page.keyboard.press('Escape');
    t.is('Escape stops the reply', await quiet(frame)(), true);
    t.is('and stays in the frame', await t.page.evaluate(() => window.escapes), 0);
    t.is('the file went along', await frame.locator('.message-listitem:has(.chat-user) >> text=notes.txt').count(), 1);
    t.is('the box is empty', await text(frame), '');
  },

  async 'commands by keyboard'(t) {
    const frame = await t.mock();
    const rows = () => frame.evaluate(() => [...document.querySelectorAll('#suggestions-container [data-row] .truncate:first-child')].map((row) => row.textContent).join(', '));
    await frame.click('#chat-input');
    await t.page.keyboard.type('/s');
    t.is('commands, prompts and skills', await rows(), 'Side chat, Status, Settings, review-my-css, weekly-summary, canvas-fx-script, describe-a-picture, explain-this-css, gallery-description, answer-in-the-help-channel, read-this-log, theme-file-from-a-description, Contrast check, Theme changelog, Canvas FX script, Post for a channel, CSS for Open WebUI, Theme file, Theme help');
    await t.page.keyboard.press('Escape');
    t.is('Escape closes the list', await rows(), '');
    t.is('and keeps the text', await text(frame), '/s');
    await t.page.keyboard.press('Control+a');
    await t.page.keyboard.type('$check');
    await t.page.keyboard.press('Enter');
    await t.page.keyboard.type('for this :rock');
    await t.page.keyboard.press('Tab');
    t.is('a skill and an emoji', (await text(frame)).replace(/[\s\u200b]+/g, ' '), '$Contrast check for this 🚀');
    await t.page.keyboard.press('Control+a');
    await t.page.keyboard.type('/palette');
    await t.page.keyboard.press('Enter');
    await frame.fill('.modal textarea', 'a rainy evening');
    await frame.click('.modal [data-save]');
    t.is('a prompt with its variable', (await text(frame)).split('\n')[0], 'Suggest a palette for Theme Designer Pro for this mood: a rainy evening.');
    await t.page.keyboard.type(' /settings');
    await t.page.keyboard.press('ArrowDown');
    await t.page.keyboard.press('ArrowUp');
    await t.page.keyboard.press('Enter');
    await frame.waitForSelector('.modal');
  },

  async 'Explain over a selection puts it into the box of its chat'(t) {
    const frame = await t.mock();
    const explain = async (list) => {
      await frame.evaluate((at) => { const text = document.querySelector(`${at} .chat-assistant .msg-text p`); getSelection().setBaseAndExtent(text.firstChild, 0, text.firstChild, 9); }, list);
      const words = await frame.evaluate(() => getSelection().toString());
      await frame.click('[data-ask="explain"]');
      return `> ${words}||Explain`;
    };
    const lines = (box) => frame.evaluate((at) => [...document.querySelectorAll(`${at} p`)].map((p) => p.textContent).join('|'), box);
    const wanted = await explain('#messages-container');
    t.is('the box', await lines('#chat-input'), wanted);
    await frame.click('[aria-label="Split screen"]');
    await frame.click('#note-chat-input-side');
    await t.page.keyboard.type('Hello');
    await t.page.keyboard.press('Enter');
    await t.until('it is answered', async () => (await frame.locator('.side-list .followup').count()) > 0);
    const beside = await explain('.side-list');
    t.is('the box of the side chat', await lines('#note-chat-input-side'), beside);
    t.is('the other one', await lines('#chat-input'), wanted);
    await t.page.keyboard.press('Enter');
    await frame.waitForSelector('.side-list blockquote');
  },

  async 'Dictate and Voice mode, without a microphone'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => { navigator.mediaDevices && (navigator.mediaDevices.getUserMedia = () => { throw new Error('asked for the microphone'); }); });
    await frame.click('[aria-label="Voice Input"]');
    await frame.waitForSelector('[data-voice-recording]');
    await frame.click('[aria-label="Confirm recording"]');
    await t.until('a sentence stands in the box', async () => (await text(frame)).length > 20);
    await t.page.keyboard.press('Control+a');
    await t.page.keyboard.press('Backspace');
    await frame.click('[aria-label="Voice mode"]');
    await frame.waitForSelector('text=Listening...');
    await frame.waitForSelector('text=Tap to interrupt', { timeout: 9000 });
    await frame.click('[aria-label="Mute"]');
    frame = await t.mode('light');
    await frame.waitForSelector('text=Muted');
    await frame.click('[aria-label="End call"]');
    t.is('the call is over', await frame.evaluate(() => [document.querySelectorAll('#call-panel').length, document.activeElement.getAttribute('aria-label')]), [0, 'Voice mode']);
  },

  // Sizes and places as measured in Open WebUI, in a window of 1400 x 900
  async 'the window of a call: shrinks, moves, resizes, and stays where it was put'(t) {
    let frame = await t.mock();
    const place = () => frame.evaluate(() => { const r = document.querySelector('#call-panel').getBoundingClientRect(); return [innerWidth - r.right, r.top, r.width, r.height]; });
    const press = (name) => frame.click(`#call-panel [aria-label="${name}"]`);
    const says = () => frame.innerText('#call-panel [role="status"]');
    await frame.click('[aria-label="Voice mode"]');
    t.is('at the start', await place(), [12, 56, 288, 230]);
    t.is('the chat stays in use', await frame.locator('[aria-label="Return to call"]').count(), 1);
    await press('Minimize');
    t.is('the small window', await place(), [12, 56, 256, 46]);
    await frame.focus('#call-panel');
    await t.page.keyboard.press('m');
    t.is('M mutes', await says(), 'Muted');
    await frame.click('#chat-input');
    await t.page.keyboard.type('mm');
    t.is('but not in a text', [await says(), await text(frame)], ['Muted', 'mm']);
    await t.page.keyboard.press('Control+a');
    await t.page.keyboard.press('Backspace');
    await press('Expand');
    await press('Camera');
    t.is('with a picture', await place(), [12, 56, 288, 358.5]);
    await press('Switch camera');
    await frame.click('.tdp-menu [data-lens="screen"]');
    await frame.waitForSelector('#camera-feed.object-contain');
    await press('Stop camera');
    t.is('without one', await place(), [12, 56, 288, 230]);
    await frame.focus('#call-panel [aria-label="Move"]');
    await t.page.keyboard.press('ArrowLeft');
    await t.page.keyboard.press('ArrowDown');
    await t.page.keyboard.press('Shift+ArrowDown');
    t.is('the arrow keys', await place(), [28, 72, 288, 246]);
    const handle = await frame.locator('#call-panel [aria-label="Move"]').boundingBox(), x = handle.x + handle.width / 2, y = handle.y + handle.height / 2;
    await t.page.mouse.move(x, y);
    await t.page.mouse.down();
    await t.page.mouse.move(x - 50, y + 20, { steps: 4 });
    await t.page.mouse.move(x - 100, y + 40, { steps: 4 });
    await t.page.mouse.up();
    const [right, top] = await place();
    // A hidden scrollbar and the Studio's scale leave a fraction of a pixel
    t.is('dragged', [Math.round(right), Math.round(top)], [128, 112]);
    await t.page.mouse.move(x - 100, y + 40);
    await t.page.mouse.down();
    await t.page.mouse.move(x + 200, y - 200, { steps: 4 });
    await t.page.mouse.up();
    t.is('it can\'t leave the page', await place(), [12, 12, 288, 246]);
    await press('Minimize');
    frame = await t.mode('light');
    t.is('in the other mode', [await place(), await says()], [[12, 12, 256, 46], 'Muted']);
    await press('Expand');
    t.is('its size is kept', await place(), [12, 12, 288, 246]);
    await press('End call');
    await frame.click('[aria-label="Voice mode"]');
    t.is('and so it is for the next call', await place(), [12, 12, 288, 246]);
  },

  async 'a call goes on in the chat that it starts, and ends when another one opens'(t) {
    const frame = await t.mock();
    const calls = () => frame.locator('#call-panel').count();
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    await frame.click('[aria-label="Voice mode"]');
    await frame.waitForSelector('#messages-container .chat-user >> text=does this theme work in Light too?', { timeout: 9000 });
    t.is('the first words start a chat', [await calls(), await frame.evaluate(() => window.__tdpChat.key() === 'new')], [1, false]);
    await frame.evaluate(() => window.__tdpPages.open('library'));
    t.is('a page beside it', await calls(), 1);
    await frame.evaluate(() => window.__tdpOpenChat('default'));
    t.is('another chat', await calls(), 0);
  },

  async 'the + menu goes back a step with Escape, counts what is on, and shows the files of a base'(t) {
    const frame = await t.mock();
    const rows = () => frame.locator('.tdp-menu [role^="menuitem"]').evaluateAll((all) => all.map((el) => el.innerText.trim().replace(/\s+/g, ' ')));
    const focused = () => frame.evaluate(() => document.activeElement.innerText.trim().replace(/\s+/g, ' '));
    const root = ['Tool Permissions Auto', 'Upload Files', 'Capture', 'Attachments', 'Tools 7', 'Skills 7', 'Image', 'Web Search', 'Code Interpreter'];
    await frame.click('#input-menu-button');
    t.is('the menu', await rows(), root);
    await frame.click('.tdp-menu [data-go="tools"]');
    await frame.click('.tdp-menu [data-switch] >> nth=0');
    await frame.click('.tdp-menu [data-switch] >> nth=2');
    await t.page.keyboard.press('Escape');
    t.is('what is on', [await rows(), await focused()], [root.map((row) => row === 'Tools 7' ? 'Tools 7 2 selected' : row), 'Tools 7 2 selected']);
    await frame.click('.tdp-menu [data-go="attachments"]');
    await frame.click('.tdp-menu [data-go="library"]');
    await frame.fill('.tdp-menu input', 'contrast checker');
    t.is('notes, canvases and artifacts', await rows(), ['Library', 'Contrast checker']);
    await frame.fill('.tdp-menu input', 'nothing like this');
    await frame.waitForSelector('.tdp-menu >> text=No results found');
    await t.page.keyboard.press('Escape');
    t.is('back to Attachments', await focused(), 'Attach from Library');
    await frame.click('.tdp-menu [data-go="knowledge"]');
    await frame.click('.tdp-menu [aria-label="Show Files"] >> nth=0');
    await frame.click('.tdp-menu [data-file] >> text=colors.md');
    t.is('its file is attached', await frame.locator('[data-box="head"]').innerText().then((s) => s.trim().split(/\s+/)[0]), 'colors.md');
    await frame.click('#input-menu-button');
    await t.page.keyboard.press('Escape');
    t.is('and a last Escape closes it', await frame.locator('.tdp-menu').count(), 0);
  },

  async 'a new chat goes into the folder picked below the box'(t) {
    let frame = await t.mock();
    const below = () => frame.locator('.input-wrap [data-box="foot"]').innerText().then((s) => s.trim());
    const inside = (name) => frame.evaluate((n) => [...document.querySelectorAll(`.side-folder[data-folder="${n}"] .folder-children .label`)].map((el) => el.textContent), name);
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    t.is('at the start', await below(), 'Folder');
    await frame.click('[data-into]');
    await t.page.keyboard.type('help');
    await t.page.keyboard.press('ArrowDown');
    await t.page.keyboard.press('Enter');
    t.is('found by its name', await below(), 'Help desk');
    await frame.click('[data-into]');
    await frame.click('.tdp-menu >> text=No folder');
    t.is('taken off', await below(), 'Folder');
    await frame.click('[data-into]');
    await frame.click('.tdp-menu [data-new]');
    await frame.fill('#folder-name', 'Autumn');
    await frame.press('#folder-name', 'Enter');
    t.is('a new one', await below(), 'Autumn');
    frame = await t.mode('light');
    t.is('in the other mode', await below(), 'Autumn');
    await frame.click('#chat-input');
    await t.page.keyboard.type('Colors for leaves');
    await t.page.keyboard.press('Enter');
    await t.until('the chat is in it', async () => (await inside('Autumn')).join() === 'Colors for leaves' || inside('Autumn'));
    await t.until('and the box counts tokens', async () => /^\d+ tokens$/.test(await below()) || below());
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    t.is('the next chat starts without one', await below(), 'Folder');
  },

  async 'how full the context is'(t) {
    const frame = await t.mock();
    const tokens = () => frame.locator('.input-wrap [data-context]').innerText().then((s) => parseInt(s, 10));
    const before = await tokens();
    await frame.click('#chat-input');
    await t.page.keyboard.type('One more question about teal');
    await t.page.keyboard.press('Enter');
    await t.until('the answer is there', quiet(frame));
    await t.until('it grows', async () => (await tokens()) > before || tokens());
    await frame.click('[data-context]');
    const lines = (await frame.innerText('.tdp-menu')).trim().split(/\n+/), now = await tokens();
    t.is('the sum', [lines[1], lines.slice(2).filter((line) => /^\d+$/.test(line)).reduce((sum, n) => sum + Number(n), 0)], [now + ' tokens', now]);
    await t.page.keyboard.press('Escape');
    await frame.click('#chat-input');
    await t.page.keyboard.type('/status');
    await t.page.keyboard.press('Enter');
    t.is('Status says the same', (await frame.innerText('.input-wrap [data-box="status"]')).includes(now + ' tokens'), true);
  },

  async 'what is open beside a new chat is offered to it'(t) {
    const frame = await t.mock();
    const chips = () => frame.locator('.input-wrap [data-box="head"]').innerText().then((s) => s.replace(/\s+/g, ' ').trim());
    await frame.evaluate(() => { window.__tdpOpenChat('new'); window.__tdpPages.open('library', { note: 'start' }, 'start'); });
    t.is('a note in a tab', await chips(), '');
    await frame.evaluate(() => window.__tdpPages.split(true));
    t.is('and beside the chat', await chips(), 'Start here Note');
    await frame.click('#chat-input');
    await t.page.keyboard.type('What is this?');
    await t.page.keyboard.press('Enter');
    await frame.waitForSelector('#messages-container .message-listitem:has(.chat-user) >> text=Start here');
    t.is('it went along', await chips(), '');
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    t.is('and is offered to the next chat', await chips(), 'Start here Note');
    await frame.hover('.input-wrap [data-box="head"] button');
    await frame.click('.input-wrap [aria-label="Remove File"]');
    t.is('until it is taken off', await chips(), '');
  },

  async 'a side chat of its own'(t) {
    let frame = await t.mock();
    const before = await frame.locator('#messages-container .message-listitem').count();
    await frame.click('[aria-label="Split screen"]');
    await frame.click('#note-chat-input-side');
    await t.page.keyboard.type('Hello there');
    await t.page.keyboard.press('Enter');
    await t.until('it is answered', async () => (await frame.locator('.side-list .followup').count()) > 0);
    t.is('the main chat stays as it was', await frame.locator('#messages-container .message-listitem').count(), before);
    frame = await t.mode('light');
    t.is('its tab', await frame.locator('.page-tab .t').innerText(), 'Hello there');
    t.is('its messages', await frame.locator('.side-list .message-listitem').count(), 2);
  },

  async 'a chat, a folder and files dropped on the message box are attached, each once'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    const head = () => frame.locator('[data-box="head"]').first().innerText().then((s) => s.replace(/\s+/g, ' ').trim()), BOX = '[data-composer-id]';
    t.is('the overlay', await drag(frame, '.side-item[data-chat="oklch"]', BOX, { look: 'Drop to upload' }), true);
    await drag(frame, '.side-item[data-chat="oklch"]', BOX);
    t.is('a chat, once', (await head()).split('OKLCH color ramps').length - 1, 1);
    await drag(frame, '.side-folder[data-folder="Theme work"] .folder-row', BOX);
    t.is('a folder', (await head()).includes('Theme work'), true);
    // Files may land anywhere on the chat
    t.is('the overlay for files', await drag(frame, '', '#messages-container', { files: ['colors.txt'], look: 'Drop to upload' }), true);
    await t.until('a file', async () => (await head()).includes('colors.txt') || head());
    t.is('no overlay is left', await frame.evaluate(() => document.body.innerText.includes('Drop to upload')), false);
    frame = await t.mode('light');
    const kept = await head();
    t.is('after a new mode', ['OKLCH color ramps', 'Theme work', 'colors.txt'].filter((name) => !kept.includes(name)), []);
  },
  async 'widgets on Home are added, resized with the keys, kept in a new mode, and reset'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    const ids = () => frame.evaluate(() => [...document.querySelectorAll('[data-widgets] > [data-id]')].filter((el) => !el.hidden).map((el) => el.dataset.id));
    const place = (id) => frame.evaluate((one) => { const el = document.querySelector(`[data-widgets] > [data-id="${one}"]`); return [el.style.gridColumn, el.style.gridRow].join(' '); }, id);
    const item = (label) => frame.locator('.tdp-menu .mi:visible', { hasText: label }).last();
    t.is('at the start', await ids(), ['greeting', 'composer', 'activity', 'themes', 'tasks', 'calendar']);
    await frame.click('[data-edit-home]');
    await item('Add widget').hover();
    await item('Usage').click();
    t.is('added', (await ids()).includes('usage'), true);
    if (!await frame.locator('[aria-label="Done"]').count()) { await frame.click('[data-edit-home]'); await item('Edit layout').click(); }
    const before = await place('usage');
    await frame.focus('[data-id="usage"] [data-resize]');
    await t.page.keyboard.press('ArrowDown');
    const after = await place('usage');
    t.is('taller', after !== before, true);
    await t.page.keyboard.press('Escape');
    frame = await t.mode('light');
    t.is('after a new mode', await place('usage'), after);
    await frame.click('[data-edit-home]');
    await item('Reset').click();
    await frame.locator('.confirm-panel button', { hasText: 'Reset' }).click();
    await t.until('only what Open WebUI begins with', async () => (await ids()).join() === 'greeting,composer,activity' || ids());
  },
};
