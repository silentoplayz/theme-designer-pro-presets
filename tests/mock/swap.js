// Another theme goes into the mock that is there, without building it anew. What it shows then has to be what a mock
// that starts with that theme shows
const THEMES = ['ascii_cloud_drift', 'rose_pine', 'frosted_glass', 'amber_command_1979', 'windows_hotdog_stand', 'obsidian'];

const MODES = ['light', 'dark'];

const look = (frame) => frame.evaluate(() => {
  const root = document.documentElement, css = getComputedStyle(root);
  const names = ['--app-base-50', '--app-base-900', '--color-gray-500', '--tdp-accent', '--tdp-accent-2', '--tdp-hue', '--tdp-not-on-auth'];
  const places = ['body', '.app', 'main', '#sidebar', '.brand-name', '#message-input-container', '.side-item.active', '#send-message-button', '.chat-user', '.markdown-prose code'];
  return JSON.stringify({
    vars: names.map((name) => css.getPropertyValue(name)), accents: root.hasAttribute('data-accents'), effects: document.body.dataset.effects,
    styles: [...document.querySelectorAll('style[id^="theme-"]')].map((style) => [style.id, style.textContent.trim()]),
    canvases: document.querySelectorAll('#owui-theme-canvas-bg').length,
    places: places.map((place) => { const el = document.querySelector(place), s = el && getComputedStyle(el); return s && [place, s.color, s.backgroundColor, s.backgroundImage, s.backdropFilter, s.borderColor]; }),
  });
});
// The same and the colors of all there is
const everything = async (frame) => JSON.stringify([await look(frame), await frame.evaluate(() => [...document.querySelectorAll('.app *')].filter((el) => el.checkVisibility()).map((el) => { const s = getComputedStyle(el); return [s.color, s.backgroundColor, s.borderTopColor].join(); }).filter((it, i, all) => it !== all[i - 1]))]);
const pick = async (t, name) => {
  await t.page.selectOption('#preset', `${name}.json`);
  await t.until(`${name} is on`, async () => (await t.page.locator('.window-title, .window-url').allInnerTexts()).join() !== '' && (await t.page.inputValue('#preset')) === `${name}.json`);
};

module.exports = {
  async 'a theme goes on without a new mock, and looks as in one that starts with it'(t) {
    const wanted = {};
    const link = t.page.url();
    for (const name of THEMES) {
      await t.page.goto('about:blank');
      await t.page.goto(`${link}#preset=${name}.json`);
      await t.until(`a mock that starts with ${name}`, async () => (await t.page.inputValue('#preset')) === `${name}.json`);
      wanted[name] = await look(await t.mock());
    }
    await t.page.goto('about:blank');
    await t.page.goto(link);
    const frame = await t.mock();
    await frame.evaluate(() => { window.__same = true; });
    // What was dragged before goes with the theme it was of
    await t.page.locator('#h').fill('120');
    for (const name of [...THEMES, THEMES[0]]) {
      await pick(t, name);
      await t.until(`${name} in the mock that was there`, async () => {
        const got = await look(frame);
        if (got === wanted[name]) return true;
        const a = JSON.parse(got), b = JSON.parse(wanted[name]);
        return Object.keys(a).filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key])).map((key) => `${key}: ${JSON.stringify(a[key]).slice(0, 300)} not ${JSON.stringify(b[key]).slice(0, 300)}`);
      });
    }
    t.is('the same mock', [await frame.evaluate(() => window.__same), await t.page.locator('.viewport iframe').count()], [true, 1]);
  },
  async 'an animation ends with its theme'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => {
      window.__alive = 0;
      const Real = window.Worker;
      window.Worker = class extends Real { constructor(...a) { super(...a); window.__alive++; } terminate() { window.__alive--; super.terminate(); } };
    });
    for (const [name, want] of [['ascii_cloud_drift', 1], ['ascii_koi_pond', 1], ['rose_pine', 0], ['matrix_rain', 1]]) {
      await pick(t, name);
      await t.until(`animations with ${name}`, async () => { const got = await frame.evaluate(() => [window.__alive, document.querySelectorAll('#owui-theme-canvas-bg').length].join()); return got === `${want},${want}` || got; });
    }
  },
  async 'another mode goes on in the mock that is there, and looks as in one that starts with it'(t) {
    const wanted = {}, link = t.page.url();
    for (const mode of MODES) {
      await t.page.goto('about:blank');
      await t.page.goto(`${link}#preset=rose_pine.json`);
      await t.until('the theme', async () => (await t.page.inputValue('#preset')) === 'rose_pine.json');
      await t.page.evaluate((m) => document.querySelector(`#mode-seg [data-mode="${m}"]`).click(), mode);
      wanted[mode] = await everything(await t.mode(mode));
    }
    const frame = await t.mock();
    await frame.evaluate(() => { window.__same = true; window.__tdpOpenChat('new'); window.__tdpOpenChat('default'); });
    for (const mode of [...MODES, ...MODES]) {
      await t.mode(mode);
      await t.until(mode, async () => { const got = await everything(frame); return got === wanted[mode] || [got, wanted[mode]].map((it) => it.slice(0, 600)); });
    }
    t.is('the same mock', [await frame.evaluate(() => window.__same), await t.page.locator('.viewport iframe').count()], [true, 1]);
  },
};
