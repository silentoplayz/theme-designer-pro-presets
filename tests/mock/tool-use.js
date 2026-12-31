// What the message box's tools do in a reply, who allows them, the queue, and help while typing (docs/assets/mock/tool-use.js)
const LAST = '.message-listitem:last-child ';
const on = (frame, ...names) => frame.evaluate((all) => { const T = window.__tdpPages; T.store('composer').on = Object.fromEntries(all.map((name) => [name, true])); window.dispatchEvent(new CustomEvent('tdp:pref', { detail: {} })); }, names);
const set = (frame, page, key, value) => frame.evaluate(([p, k, v]) => { (window.__tdpPages.store('search').values[p] ||= {})[k] = v; window.dispatchEvent(new CustomEvent('tdp:pref', { detail: {} })); }, [page, key, value]);
const ask = async (t, frame, text) => { await frame.click('#chat-input'); await t.page.keyboard.insertText(text); await t.page.keyboard.press('Enter'); };
const done = (t, frame) => t.until('the reply', async () => !(await frame.evaluate(() => window.__tdpChat.busy(window.__tdpChat.list))));
const calls = (frame) => frame.locator(LAST + '[data-tool]').evaluateAll((all) => all.map((el) => el.dataset.tool));
const answered = async (t, frame, text) => { await ask(t, frame, text); await t.until('it began', () => frame.evaluate(() => window.__tdpChat.busy(window.__tdpChat.list))); await done(t, frame); };
const mode = async (frame, name) => { await frame.click('#input-menu-button'); await frame.click('[data-go="permissions"]'); await frame.locator('[data-approve]').filter({ hasText: name }).click(); };

module.exports = {
  async 'a tool that is on is called when a question is about it, and says what is so'(t) {
    const frame = await t.mock();
    await on(frame, 'Contrast Meter');
    await answered(t, frame, 'Is #888888 readable on #ffffff?');
    t.is('the call', await calls(frame), ['contrast']);
    t.is('its label', (await frame.locator(LAST + '[data-tool]').innerText()).includes('Measured #888888 on #ffffff'), true);
    t.is('the answer', (await frame.locator(LAST + '.msg-text:not([hidden])').last().innerText()).includes('has a contrast of 3.54 to 1'), true);
    await answered(t, frame, 'Thank you!');
    t.is('nothing to call for that', await calls(frame), []);
  },
  async 'Auto asks before what is risky, Full access never, and Ask for approval always'(t) {
    const frame = await t.mock();
    await on(frame, 'Issue Tracker', 'Contrast Meter');
    await frame.click('#input-menu-button');
    t.is('Auto to begin with', (await frame.locator('[data-go="permissions"]').innerText()).replace(/\s+/g, ' ').trim(), 'Tool Permissions Auto');
    await t.page.keyboard.press('Escape');
    await answered(t, frame, 'Open an issue about pale text');
    t.is('it waits', await frame.locator(LAST + '[data-do="allow"]').isVisible(), true);
    await t.page.keyboard.press('Control+Alt+Enter');
    await t.until('it ran', async () => /issue 128/.test(await frame.locator(LAST).innerText()));
    await done(t, frame);
    await answered(t, frame, 'Open an issue about pale text');
    await t.page.keyboard.press('Control+Alt+Backspace');
    await t.until('no issue', async () => /no issue/.test(await frame.locator(LAST).innerText()));
    await done(t, frame);
    await mode(frame, 'Full access');
    await t.page.keyboard.press('Escape');
    await answered(t, frame, 'Open an issue about pale text');
    t.is('no question', await frame.locator(LAST + '[data-do="allow"]').count(), 0);
    await mode(frame, 'Ask for approval');
    await t.page.keyboard.press('Escape');
    await answered(t, frame, 'Is #888888 readable on #ffffff?');
    t.is('even for a harmless one', await frame.locator(LAST + '[data-do="allow"]').count(), 1);
    // The answer comes from the data on the call, so it outlives a frame that is built anew
    const light = await t.mode('light');
    await light.click(LAST + '[data-do="allow"]');
    await t.until('after a change of mode', async () => /3\.54/.test(await light.locator(LAST).innerText()));
  },
  async 'Tool Permissions, Auto permissions, labels and skills on demand can be switched off'(t) {
    const frame = await t.mock();
    await set(frame, 'a:Features', 'Tools/Tool Permissions Experimental', false);
    await frame.click('#input-menu-button');
    t.is('no row', await frame.locator('[data-go="permissions"]').count(), 0);
    await t.page.keyboard.press('Escape');
    await on(frame, 'Contrast Meter', 'Contrast check');
    await answered(t, frame, 'Is #888888 readable on #ffffff?');
    t.is('the skill is read first', await calls(frame), ['view_skill', 'contrast']);
  },
  async '“Remember that …” is a memory in Settings'(t) {
    const frame = await t.mock();
    await answered(t, frame, 'Remember that I like short answers.');
    t.is('the call', await calls(frame), ['update_memory']);
    t.is('kept', await frame.evaluate(() => window.__tdpPages.store('search').lists.memories[0].v.Memory), 'I like short answers');
    await answered(t, frame, 'What do you know about me?');
    t.is('and known', /I like short answers/.test(await frame.locator(LAST).innerText()), true);
  },
  async 'what is sent during a reply waits above the box, and goes out together'(t) {
    const frame = await t.mock();
    // Three skills are read first, so there is time to click
    await on(frame, 'Contrast check', 'Light mode twin', 'Theme changelog', 'Contrast Meter');
    await ask(t, frame, 'Is #888888 readable on #ffffff?');
    await ask(t, frame, 'and red?');
    await ask(t, frame, 'and blue?');
    await ask(t, frame, 'never mind');
    const waits = frame.locator('.app [data-waits]:visible');
    t.is('three wait', await waits.count(), 3);
    await waits.nth(2).getByLabel('Delete').click();
    await waits.nth(1).getByLabel('Edit').click();
    t.is('one is back in the box', (await frame.locator('#chat-input').innerText()).trim(), 'and blue?');
    await t.page.keyboard.press('Enter');
    t.is('two wait', await waits.count(), 2);
    await t.until('both are sent', async () => (await waits.count()) === 0 && /and red\?\s+and blue\?/.test(await frame.locator('.chat-user').last().innerText()));
    await done(t, frame);
    await set(frame, 'p:Preferences', 'Chat/Enable Message Queue', false);
    await ask(t, frame, 'Which hue is teal?');
    await ask(t, frame, 'Which is red?');
    t.is('without it nothing waits', await waits.count(), 0);
  },
  async 'Tab takes a completion, and a selection can be formatted'(t) {
    const frame = await t.mock();
    await frame.click('#chat-input');
    await t.page.keyboard.type('Can you ch');
    await t.until('a completion', async () => (await frame.locator('p.is-completed').getAttribute('data-completion')) === 'eck the contrast of the small text in Light?');
    await t.page.keyboard.press('Tab');
    t.is('taken', (await frame.locator('#chat-input').innerText()).trim(), 'Can you check the contrast of the small text in Light?');
    await t.page.keyboard.press('Control+A');
    await frame.click('.format-bar [data-format="Bold"]');
    t.is('pressed', await frame.locator('.format-bar [data-format="Bold"]').getAttribute('aria-pressed'), 'true');
    await t.page.keyboard.press('End');
    await t.page.keyboard.press('Enter');
    await t.until('sent bold', async () => (await frame.locator('.chat-user strong').last().innerText()) === 'Can you check the contrast of the small text in Light?');
    await t.until('the bar is gone', async () => (await frame.locator('.format-bar').count()) === 0);
    await done(t, frame);
    await set(frame, 'p:Preferences', 'Input/Show Formatting Toolbar', false);
    await set(frame, 'p:Preferences', 'Chat/Prompt Autocompletion', false);
    await frame.click('#chat-input');
    await t.page.keyboard.type('Can you ch');
    await t.page.waitForTimeout(600);
    t.is('no completion', await frame.locator('p.is-completed').count(), 0);
    await t.page.keyboard.press('Control+A');
    await t.page.waitForTimeout(100);
    t.is('no bar', await frame.locator('.format-bar').count(), 0);
  },
  async 'a chat shows itself while the mouse rests on it'(t) {
    const frame = await t.mock();
    const row = frame.locator('.side-scroll .side-item[data-chat="oklch"]').first();
    await row.hover();
    await frame.waitForSelector('.chat-glance');
    t.is('its name and turns', (await frame.locator('.chat-glance > div').first().innerText()).replace(/\s+/g, ' '), 'OKLCH color ramps 2 turns');
    await frame.hover('#chat-input');
    await t.until('gone', async () => (await frame.locator('.chat-glance').count()) === 0);
    await set(frame, 'p:Preferences', 'Chat/Chat Hover Previews', false);
    await row.hover();
    await t.page.waitForTimeout(1000);
    t.is('switched off', await frame.locator('.chat-glance').count(), 0);
  },
  async 'what is copied has the watermark and its looks, and dictated text can go out by itself'(t) {
    const frame = await t.mock();
    await answered(t, frame, 'Which hue is teal?');
    const copied = () => frame.evaluate(() => new Promise((done) => {
      const list = [...document.querySelectorAll('.message-listitem [data-do="copy"]')].at(-1);
      document.addEventListener('copy', (e) => done([e.clipboardData.getData('text/plain'), e.clipboardData.getData('text/html')]), { once: true });
      list.click();
    }));
    const [, plain] = await copied();
    t.is('text alone', plain, '');
    await set(frame, 'a:Features', await frame.evaluate(() => window.__tdpPages.settingKey('a:Features', 'Response Watermark')), 'Made with AI');
    await set(frame, 'p:Preferences', await frame.evaluate(() => window.__tdpPages.settingKey('p:Preferences', 'Copy Formatted Text')), true);
    const [text, looks] = await copied();
    t.is('the watermark', [text.endsWith('Made with AI'), looks.endsWith('<p>Made with AI</p>')], [true, true]);
    t.is('no classes in it', / class=/.test(looks), false);
    await set(frame, 'p:Audio', await frame.evaluate(() => window.__tdpPages.settingKey('p:Audio', 'Instant Auto-Send After Voice Transcription')), true);
    const before = await frame.locator('.chat-user').count();
    await frame.click('[aria-label="Voice Input"]');
    await frame.click('[aria-label="Confirm recording"]');
    await t.until('it is sent', async () => (await frame.locator('.chat-user').count()) === before + 1);
  },
};
