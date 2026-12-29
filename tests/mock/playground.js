// The chat, the completions and the images of the playground (docs/assets/mock/playground.js)
const lines = (frame) => frame.evaluate(() => [...document.querySelectorAll('textarea[data-line]')].map((f) => [f.id.split('-')[0], f.value]));
const ended = (t, frame) => t.until('the end of the answer', async () => (await frame.isVisible('[data-do="run"]')) || 'still running');

module.exports = {
  async 'Run answers below the message, and Cancel stops it where it is'(t) {
    const frame = await t.open('playground');
    await frame.fill('[data-message]', 'And in light mode?');
    await frame.click('[data-do="run"]');
    await t.until('some text', async () => (await lines(frame)).at(-1)[1].length > 20 || 'none yet');
    await frame.click('[data-do="stop"]');
    const stopped = await lines(frame);
    t.is('the roles', stopped.map(([role]) => role), ['user', 'user', 'assistant']);
    await t.page.waitForTimeout(300);
    t.is('the text after Cancel', await lines(frame), stopped);
  },
  async 'Add takes turns with the roles, rows can be edited and removed, and a new mode keeps them'(t) {
    let frame = await t.open('playground');
    await frame.fill('[data-message]', 'One');
    await frame.click('[data-do="add"]');
    await frame.fill('[data-message]', 'Two');
    await frame.click('[data-do="add"]');
    await frame.fill('[data-line="1"]', 'Changed');
    await frame.click('[data-do="remove:0"]');
    await frame.click('[data-do="system"]');
    await frame.fill('[data-system]', 'Answer in one sentence.');
    frame = await t.mode('light');
    t.is('the rows', await lines(frame), [['user', 'Changed'], ['assistant', 'Two']]);
    t.is('the instructions', await frame.inputValue('[data-system]'), 'Answer in one sentence.');
  },
  async 'a parameter from Controls stays through a new mode'(t) {
    let frame = await t.open('playground');
    await frame.click('[data-do="controls"]');
    await frame.click('.modal [data-more]');
    await frame.locator('.tdp-menu .mi', { hasText: 'Temperature' }).click();
    await frame.fill('.modal input[type="number"]', '1.2');
    frame = await t.mode('light');
    t.is('the temperature', await frame.inputValue('.modal input[type="range"]'), '1.2');
  },
  async 'Completions goes on with the text, and Images says that it may not'(t) {
    const frame = await t.open('playground');
    await frame.click('[data-do="tab:completions"]');
    await frame.fill('[data-text]', 'A theme for the evening.');
    await frame.click('[data-do="run"]');
    await ended(t, frame);
    const text = await frame.inputValue('[data-text]');
    if (!text.startsWith('A theme for the evening. ') || text.length < 60) throw new Error('the text is ' + text);
    await frame.click('[data-do="tab:images"]');
    if (!await frame.isDisabled('[data-do="run"]')) throw new Error('Run works without a prompt');
    await frame.fill('[data-prompt]', 'A calm garden');
    await frame.click('[data-do="run"]');
    await t.until('the message', async () => (await frame.locator('.tdp-toasts', { hasText: 'You do not have permission' }).count()) === 1 || 'none');
  },
  async 'a chat is downloaded as text and as JSON, and only base models are offered'(t) {
    const frame = await t.open('playground');
    t.is('the models', (await frame.locator('[data-model] option').allTextContents()).includes('Color Coach'), false);
    const get = async (label) => {
      await frame.click('[data-do="more"]');
      await frame.locator('.tdp-menu .mi', { hasText: 'Download' }).hover();
      const [file] = await Promise.all([t.page.waitForEvent('download'), frame.locator('.tdp-menu .mi', { hasText: label }).click()]);
      return require('fs').readFileSync(await file.path(), 'utf8');
    };
    t.is('the text', await get('Plain text'), '### USER\nWhat makes a theme easy to read?');
    t.is('the JSON', Object.values(JSON.parse(await get('Export chat'))[0].chat.history.messages).map((m) => m.role), ['user']);
  },
};
