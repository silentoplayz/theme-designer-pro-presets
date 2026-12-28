// Surfaces: the tab in the mock's Settings and the section in the Studio's sidebar (docs/assets/mock/surfaces.js)
const tab = async (t) => { const frame = await t.mock(); await frame.evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-part="surfaces"]').click(); }); return frame; };
const move = (at, field, value) => at.evaluate(([f, v]) => { const e = document.querySelector(`[data-surface="${f}"], [data-field="${f}"]`); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [field, value]);
// How a place looks in the mock: how much of its color is there, and its blur in px
const look = async (t, place) => (await t.mock()).evaluate(([css]) => {
  const e = document.querySelector(css);
  if (!e) return css + ' is missing';
  const s = getComputedStyle(e), alpha = /\/ ([\d.]+)\)$|^rgba\(.*, ([\d.]+)\)$/.exec(s.backgroundColor), blur = /blur\(([\d.]+)px\)/.exec(s.backdropFilter);
  return [alpha ? Math.round(100 * (alpha[1] || alpha[2])) : s.backgroundColor === 'transparent' ? 0 : 100, blur ? +blur[1] : 0].join(' ');
}, [place]);
const looks = (t, place, want) => t.until(`${place} at ${want}`, async () => { const got = await look(t, place); return got === want || got; });
// What the sidebar of the Studio says
const section = (t) => t.page.evaluate(() => [document.querySelector('#look-pick [aria-pressed="true"]')?.dataset.look || 'own', document.querySelector('#surfaces-on').checked, document.querySelector('[data-field="surfaceSidebarOpacity"]').value]);
const says = (t, want) => t.until('the Studio\'s sidebar', async () => { const got = JSON.stringify(await section(t)); return got === JSON.stringify(want) || got; });
const inTab = (frame) => frame.evaluate(() => [document.querySelector('.td-look[aria-checked="true"]')?.dataset.look || 'own', document.querySelector('[data-surfaces-on]').checked, document.querySelector('[data-surface="surfaceSidebarOpacity"]').value]);
const tabSays = (t, want) => t.until('the tab', async () => { const got = JSON.stringify(await inTab(await t.mock())); return got === JSON.stringify(want) || got; });
const SIDEBAR = '#sidebar', BOX = '#message-input-container';
// A save waits a moment, and goes out at once when the page is left
const saved = (t) => t.page.evaluate(() => { dispatchEvent(new Event('pagehide')); return localStorage.getItem('tdp-studio'); });
const byLink = async (t, state) => { await t.page.evaluate(() => localStorage.clear()); await t.page.goto(t.page.url().split(/[?#]/)[0] + '?link#s=' + Buffer.from(state).toString('base64url')); return t.mock(); };
const file = async (t) => { const [download] = await Promise.all([t.page.waitForEvent('download'), t.page.click('#download')]); return JSON.parse(require('fs').readFileSync(await download.path(), 'utf8')); };
const MODES = ['dark', 'light', 'oled', 'her'];
// None in the gallery has Surfaces yet
const FROST = { surfacesEnabled: true, surfaceSidebarOpacity: 33, surfaceSidebarBlur: 7 };
const withSurfaces = (t) => t.context.route('**/themes/sapphire.json*', (route) => {
  const theme = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'themes', 'sapphire.json'), 'utf8'));
  for (const mode of MODES) Object.assign(theme[mode], FROST);
  route.fulfill({ json: theme, headers: { 'Access-Control-Allow-Origin': '*' } });
});

module.exports = {
  async 'a look changes the mock at once, in the same frame, and the tab and the Studio\'s sidebar follow each other'(t) {
    const frame = await tab(t);
    await frame.evaluate(() => { window.__first = true; });
    t.is('the sidebar at first', await look(t, SIDEBAR), '100 0');
    await frame.click('[data-look="glass"]');
    await looks(t, SIDEBAR, '40 24');
    await looks(t, BOX, '20 20');
    await says(t, ['glass', true, '40']);
    await t.page.click('#look-pick [data-look="frosted"]');
    await looks(t, SIDEBAR, '70 16');
    await tabSays(t, ['frosted', true, '70']);
    await frame.click('[data-surfaces-on]');
    await looks(t, SIDEBAR, '100 0');
    await says(t, ['solid', false, '70']);
    await t.page.locator('#surfaces-on').evaluate((e) => e.click());
    await looks(t, SIDEBAR, '70 16');
    t.is('the frame', await (await t.mock()).evaluate(() => window.__first), true);
    // Light has a sidebar of its own, a design with one palette the same Surfaces
    await t.mode('light');
    await looks(t, SIDEBAR, '70 16');
  },
  async 'one row changes its own layer alone, and a reset gives it back'(t) {
    const frame = await tab(t);
    await frame.click('[data-surfaces-on]');
    await move(frame, 'surfaceSidebarOpacity', 25);
    await looks(t, SIDEBAR, '25 0');
    await says(t, ['own', true, '25']);
    await move(t.page, 'surfaceSidebarBlur', 11);
    await looks(t, SIDEBAR, '25 11');
    await tabSays(t, ['own', true, '25']);
    const box = await look(t, BOX);
    await move(t.page, 'surfaceComposerOpacity', 60);
    await looks(t, BOX, '60 8');
    t.is('the sidebar', await look(t, SIDEBAR), '25 11');
    await frame.dblclick('[data-surface-reset="surfaceComposerOpacity"]');
    await looks(t, BOX, box);
    await t.page.evaluate(() => document.querySelector('#surfaces-reset').click());
    await looks(t, SIDEBAR, '100 0');
    await says(t, ['own', true, '100']);
  },
  async 'menus, dialogs, what is behind them, tooltips, buttons and Settings\' own list have their layers'(t) {
    await t.page.click('#look-pick [data-look="glass"]');
    const frame = await t.mock();
    await frame.click('#side-user');
    await looks(t, '.app-dropdown-menu', '65 28');
    await frame.evaluate(() => window.__tdpMenus.close());
    await frame.hover('.panel-icon');
    await looks(t, '.tippy-box', '65 28');
    await frame.click('#sidebar-search-button');
    await looks(t, '.modal', '35 10');
    await looks(t, '.modal > .page-modal > div', '70 32');
    await frame.evaluate(() => { window.__tdpDialogs.closeModal(true); window.__tdpPages.open('calendar'); });
    await looks(t, '.page-view:not([hidden]) button[class*="rounded-full"][class*="bg-base-"]', '45 12');
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    await looks(t, '#settings-tabs-container', '40 24');
    // Settings is a page: nothing darkens behind it
    if ((await look(t, '.modal')) === '35 10') throw new Error('Settings has the layer behind dialogs');
  },
  async 'a design keeps them after a reload, in a link and in the file, for both modes or for one'(t) {
    await t.page.click('#look-pick [data-look="clear"]');
    await t.page.reload();
    await says(t, ['clear', true, '0']);
    await looks(t, SIDEBAR, '0 0');
    let theme = await file(t);
    t.is('the file', MODES.map((k) => [theme[k].surfacesEnabled, theme[k].surfaceMenuOpacity]), Array(4).fill([true, 55]));

    // Only this mode from here on
    await t.page.locator('#linked').evaluate((e) => e.click());
    await move(t.page, 'surfaceSidebarOpacity', 45);
    await move(t.page, 'surfaceFadeOpacity', 12);
    const state = await saved(t);
    const { m } = JSON.parse(state);
    if (m.light.s !== 'clear' || m.dark.s.length > 50) throw new Error(`the link says ${m.dark.s} and ${m.light.s}`);
    await byLink(t, state);
    await says(t, ['own', true, '45']);
    t.is('the fade', await t.page.inputValue('[data-field="surfaceFadeOpacity"]'), '12');
    theme = await file(t);
    t.is('the sidebar in the file', ['dark', 'light'].map((k) => theme[k].surfaceSidebarOpacity), [45, 0]);

    // Linked again, the other mode gets this one's
    await t.page.locator('#linked').evaluate((e) => e.click());
    theme = await file(t);
    t.is('the sidebar once linked', ['dark', 'light'].map((k) => theme[k].surfaceSidebarOpacity), [45, 45]);
    await t.page.click('#reset-all');
    await says(t, ['solid', false, '100']);
    await looks(t, SIDEBAR, '100 0');
  },
  async 'a link from before, or one with nonsense in it, has them off'(t) {
    const old = { n: 'Old', p: '', k: 1, m: { dark: { h: 20, c: 30, l: 20 }, light: { h: 20, c: 30, l: 20 } } };
    await byLink(t, JSON.stringify(old));
    t.is('its name', await t.page.inputValue('#name'), 'Old');
    await says(t, ['solid', false, '100']);
    for (const s of ['nonsense', '1-900_-4', { surfacesEnabled: true }, '1-'.repeat(9999)]) {
      old.m.dark.s = s;
      await byLink(t, JSON.stringify(old));
      const { surfaceSidebarOpacity: opacity, surfaceSidebarBlur: blur } = (await file(t)).dark;
      if (![opacity, blur].every((n) => typeof n === 'number') || opacity > 100 || blur > 40) throw new Error(`${JSON.stringify(s).slice(0, 40)} gives ${opacity} and ${blur}`);
    }
  },
  async 'a theme that comes with them shows them in the Studio, on the home page and in the gallery\'s preview'(t) {
    await withSurfaces(t);
    await t.page.selectOption('#preset', 'sapphire.json');
    await says(t, ['own', true, '33']);
    await looks(t, SIDEBAR, '33 7');
    t.is('what a save says of them', /"s":/.test(await saved(t)), false);
    // Changed ones win over the theme's, also when they are switched off
    await t.page.locator('#surfaces-on').evaluate((e) => e.click());
    await byLink(t, await saved(t));
    await says(t, ['solid', false, '33']);
    await looks(t, SIDEBAR, '75 12'); // as over any gradient

    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    await t.page.evaluate(async () => window.openPreview((await window.TDPUI.loadCatalog()).themes.find((x) => x.file === 'sapphire.json'), 'themes'));
    await looks(t, SIDEBAR, '33 7');
    let frame = await tab(t);
    await tabSays(t, ['own', true, '33']);
    await frame.click('[data-look="glass"]');
    await looks(t, SIDEBAR, '40 24');
    await t.page.locator('.preview-pill', { hasText: 'Light' }).click();
    await looks(t, SIDEBAR, '33 7'); // each mode of a theme has its own

    await t.page.goto(new URL('../', t.page.url()).href);
    frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Themes'));
    await frame.locator('[data-pick][data-file="sapphire.json"]').first().evaluate((card) => card.click());
    await looks(t, SIDEBAR, '33 7');
    frame = await tab(t);
    await frame.evaluate(() => document.querySelector('[data-look="frosted"]').click()); // the home page scales the frame down, too
    await looks(t, SIDEBAR, '70 16');
    await t.page.goto((await t.page.evaluate(() => document.getElementById('to-studio').href)).replace('/#', '/?from-home#'));
    await says(t, ['frosted', true, '70']);
  },
  async 'a gallery preview of an animation or a gradient keeps the look for the next pick'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    await t.page.evaluate(async () => window.openPreview((await window.TDPUI.loadCatalog()).gradients.find((x) => x.file === 'neon_drift.json'), 'gradients'));
    const frame = await tab(t);
    await frame.click('[data-look="glass"]');
    await looks(t, SIDEBAR, '40 24');
    await t.page.locator('.preview-pill', { hasText: 'Light' }).click();
    await looks(t, SIDEBAR, '40 24');
    await tab(t);
    await tabSays(t, ['glass', true, '40']);
  },
};
