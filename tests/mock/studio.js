// The Studio's own controls beside the mock (docs/assets/studio.js)
const start = async (t, file) => {
  await t.page.selectOption('#preset', file);
  await t.until('the theme', async () => { const got = await t.page.textContent('#preset-note'); return got.startsWith('Started from') || got; });
  return t.mock();
};
const slide = (t, id, value) => t.page.locator('#' + id).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, value);
const ramp = (t) => t.page.evaluate(() => [...document.querySelectorAll('#ramp i')].map((i) => getComputedStyle(i).backgroundColor));
const inMock = async (t) => (await t.mock()).evaluate(() => ['50', '300', '700', '950'].map((s) => getComputedStyle(document.documentElement).getPropertyValue('--color-base-' + s).trim()));
const changed = (a, b) => a.filter((x, i) => x !== b[i]).length;
const chosen = (t) => t.page.evaluate(() => [...document.querySelectorAll('#bg-seg [aria-pressed="true"], #bg-gradient:not(.hidden) [aria-pressed="true"], #bg-fx:not(.hidden) [aria-selected="true"]')].map((b) => (b.querySelector('.grad-name, .fx-row-tag') || b).textContent.trim()));
const hint = (t) => t.page.evaluate(() => { const n = document.getElementById('palette-note'); return n.classList.contains('hidden') ? '' : n.textContent; });
const has = (what, text, part) => { if (!text.includes(part)) throw new Error(`${what} says "${text}", without "${part}"`); };

module.exports = {
  async 'a palette slider replaces the shades a theme sets by hand, in the panel and in the mock, and a reload keeps that'(t) {
    await start(t, 'ascii_wallpapers_ember_dunes.json');
    has('the hint', await hint(t), 'Moving a slider replaces them');
    const panel = await ramp(t), page = await inMock(t);
    await slide(t, 'h', 159);
    await slide(t, 'c', 136);
    t.is('the shades that changed in the panel', changed(panel, await ramp(t)), 12);
    await t.until('the shades in the mock', async () => { const n = changed(page, await inMock(t)); return n === 4 || n; });
    if ((await hint(t)).includes('by hand')) throw new Error('the hint still speaks of shades picked by hand');
    const now = await ramp(t);
    await t.page.reload(); // at once: what isn't saved yet goes out with the page
    await t.until('the shades after a reload', async () => { const n = changed(now, await ramp(t)); return n === 0 || n; });
    // In a new mode of the same theme too
    await t.mode('light');
    if ((await hint(t)).includes('by hand')) throw new Error('Light kept its own shades, though both modes were changed');
  },
  async 'the sliders in the mock\'s Themes tab have the colored bars of the Studio\'s, and both follow the hue'(t) {
    const bars = (at, name, key) => at.evaluate(([n, k]) => ['h', 'c', 'l'].map((id) => getComputedStyle(document.querySelector(k.replace('$', id))).getPropertyValue(n).replace(/\s+/g, '')), [name, key]);
    await (await t.mock()).evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-part="lch"]').click(); });
    for (const hue of [30, 200]) {
      await slide(t, 'h', hue);
      // The website glides to a new hue, so its bars are asked again too
      await t.until('the bars at ' + hue, async () => {
        const studio = await bars(t.page, '--track', '#$'), got = await bars(await t.mock(), '--bar', '[data-slide="$"]');
        return got.join() === studio.join() && got[1].endsWith(`0.2${hue}))`) || [got, studio];
      });
    }
  },
  async 'a theme\'s own gradient is a tile of its own, selected, and comes back after another one'(t) {
    await start(t, 'sapphire.json');
    t.is('what is selected', await chosen(t), ['Gradient', 'Theme\'s own']);
    has('the hint', await hint(t), 'The gradient covers most of the page');
    const look = async () => (await t.mock()).evaluate(() => getComputedStyle(document.body).backgroundImage);
    const own = await look();
    await t.page.click('#grad-pick [data-file="neon_drift.json"]');
    await t.until('another gradient', async () => (await look()) !== own);
    t.is('what is selected then', await chosen(t), ['Gradient', 'Neon Drift']);
    await t.page.click('#grad-pick [data-own]');
    await t.until('its own again', async () => (await look()) === own);
    t.is('what is selected at the end', await chosen(t), ['Gradient', 'Theme\'s own']);
    await slide(t, 'gi', 20);
    t.is('the hint at a strength of 20%', await hint(t), '');
    await t.page.reload();
    await t.until('the strength after a reload', async () => { const got = await t.page.textContent('#gi-out'); return got === '20%' || got; });
    t.is('what is selected after a reload', await chosen(t), ['Gradient', 'Theme\'s own']);
  },
  async 'a theme\'s own animation is the first in the list, also when searched for, and None shows the palette'(t) {
    await start(t, 'ascii_wallpapers_ember_dunes.json');
    t.is('what is selected', await chosen(t), ['Canvas FX', 'Theme\'s own']);
    t.is('the first row', await t.page.textContent('#fx-pick button:first-child .fx-row-name'), 'Ember Dunes (ASCII Wallpapers)');
    has('the hint', await hint(t), 'keeps its own colors');
    await t.page.fill('#fx-search', 'ember dunes');
    await t.until('the search', async () => { const n = await t.page.locator('#fx-pick button').count(); return n === 2 || n; });
    await t.page.click('#bg-seg [data-bg="none"]');
    if ((await hint(t)).includes('own colors')) throw new Error('the hint still speaks of an animation');
    await t.page.click('#bg-seg [data-bg="fx"]');
    await t.page.click('#fx-pick [data-own]');
    t.is('what is selected at the end', await chosen(t), ['Canvas FX', 'Theme\'s own']);
  },
  async 'a design keeps its animation when the page is left while that is still loading'(t) {
    await start(t, 'sapphire.json');
    await t.page.click('#bg-seg [data-bg="fx"]');
    await t.page.click('#fx-pick [data-file="firefly_meadow.js"]');
    const picked = () => t.page.evaluate(() => { const row = document.querySelector('#bg-fx:not(.hidden) [aria-selected="true"]'); return row?.dataset.file === 'firefly_meadow.js' || String(row?.dataset.file); });
    await t.until('the animation', picked);
    await t.page.reload();
    await t.until('the animation after a reload', picked);
    // A slow connection: the script comes only after the next reload
    let asked = 0;
    const held = (route) => { asked++; if (asked > 1) return route.fallback(); };
    await t.page.route('**/canvas-fx/firefly_meadow.js', held);
    await t.page.reload();
    await t.until('the script asked for', async () => asked === 1 || asked);
    await t.page.waitForTimeout(700); // longer than a save waits
    await t.page.reload();
    await t.until('the animation after that', picked);
  },
  async 'a theme without a background of its own, and a blank one, get no such tile'(t) {
    await start(t, 'sapphire.json');
    await start(t, 'frosted_glass.json');
    await t.until('no tiles', async () => { const n = await t.page.locator('[data-own]').count(); return n === 0 || n; });
    t.is('the hint', await hint(t), '');
    await start(t, 'sapphire.json');
    await t.until('its tile', async () => (await t.page.locator('[data-own]').count()) === 1);
    await t.page.click('#reset-all');
    t.is('tiles after Start over', await t.page.locator('[data-own]').count(), 0);
  },
  async 'the sliders in the gallery\'s preview replace such shades as well'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    await t.page.evaluate(async () => window.openPreview((await window.TDPUI.loadCatalog()).themes.find((x) => x.file === 'ascii_wallpapers_ember_dunes.json'), 'themes'));
    const frame = await t.mock(), before = await inMock(t);
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Themes'));
    await frame.click('[data-part="lch"]');
    await frame.locator('[data-slide="h"]').evaluate((e) => { e.value = 159; e.dispatchEvent(new Event('input', { bubbles: true })); });
    await t.until('the shades', async () => { const n = changed(before, await inMock(t)); return n === 4 || n; });
  },
};
