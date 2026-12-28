// The message box: typing, sending, commands, attachments, recording, side chats and Home (docs/assets/mock/composer.js)
const text = (frame) => frame.evaluate(() => document.querySelector('#chat-input').innerText.trim());
const quiet = (frame) => () => frame.evaluate(() => !document.querySelector('[aria-label="Stop"]'));

module.exports = {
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
    t.is('commands, prompts and skills', await rows(), 'Side chat, Status, Settings, review-my-css, weekly-summary, canvas-fx-script, explain-this-css, gallery-description, theme-file-from-a-description, Contrast check, Theme changelog, Canvas FX script, CSS for Open WebUI, Theme file, Theme help');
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
    await frame.click('#side-chat-input');
    await t.page.keyboard.type('Hello');
    await t.page.keyboard.press('Enter');
    await t.until('it is answered', async () => (await frame.locator('.side-list .followup').count()) > 0);
    const beside = await explain('.side-list');
    t.is('the box of the side chat', await lines('#side-chat-input'), beside);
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
    t.is('the call is over', await frame.evaluate(() => document.querySelectorAll('.page-tab, .call-active').length), 0);
  },

  async 'a side chat of its own'(t) {
    let frame = await t.mock();
    const before = await frame.locator('#messages-container .message-listitem').count();
    await frame.click('[aria-label="Split screen"]');
    await frame.click('#side-chat-input');
    await t.page.keyboard.type('Hello there');
    await t.page.keyboard.press('Enter');
    await t.until('it is answered', async () => (await frame.locator('.side-list .followup').count()) > 0);
    t.is('the main chat stays as it was', await frame.locator('#messages-container .message-listitem').count(), before);
    frame = await t.mode('light');
    t.is('its tab', await frame.locator('.page-tab .t').innerText(), 'Hello there');
    t.is('its messages', await frame.locator('.side-list .message-listitem').count(), 2);
  },
};
