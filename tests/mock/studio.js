// The Studio's own controls beside the mock (docs/assets/studio.js)
const start = async (t, file) => {
  await t.page.selectOption('#preset', file);
  await t.until('the theme', async () => { const got = await t.page.textContent('#preset-note'); return got.startsWith('Started from') || got; });
  return t.mock();
};
const slide = (t, css, value) => t.page.locator(css).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, value);
const ramp = (t) => t.page.evaluate(() => [...document.querySelectorAll('#ramp i')].map((i) => getComputedStyle(i).backgroundColor));
const inMock = async (t) => (await t.mock()).evaluate(() => ['50', '300', '700', '950'].map((s) => getComputedStyle(document.documentElement).getPropertyValue('--color-base-' + s).trim()));
const changed = (a, b) => a.filter((x, i) => x !== b[i]).length;
const chosen = (t) => t.page.evaluate(() => [...document.querySelectorAll('#bg-seg [aria-pressed="true"], #bg-gradient:not(.hidden) #grad-pick [aria-pressed="true"], #bg-fx:not(.hidden) [aria-pressed="true"]')].map((b) => (b.querySelector('.grad-name, .fx-row-tag') || b).textContent.trim()));
const hint = (t) => t.page.evaluate(() => { const n = document.getElementById('palette-note'); return n.classList.contains('hidden') ? '' : n.textContent; });
const has = (what, text, part) => { if (!text.includes(part)) throw new Error(`${what} says "${text}", without "${part}"`); };

module.exports = {
  async 'a scene is bright on the Library until the switch that dims it is on, and its letters have an edge only while the scene is bright and the switch for that is on'(t) {
    await start(t, 'savanna.json');
    const look = async () => { const frame = await t.mock(); await frame.evaluate(() => { if (!document.querySelector('#workspace-layout, .h-full.min-h-0.min-w-0.overflow-auto:has(> :not(:empty))') || document.querySelector('#messages-container')) window.__tdpPages.open('library'); }); return frame.evaluate(() => { const all = [...document.querySelectorAll('.h-full.min-h-0.min-w-0.overflow-auto, #workspace-layout')].map((e) => getComputedStyle(e)); return [all.some((s) => s.backgroundColor !== 'rgba(0, 0, 0, 0)'), all.some((s) => s.textShadow !== 'none')]; }); };
    const until = (what, want) => t.until(what, async () => { const got = JSON.stringify(await look()); return got === JSON.stringify(want) || got; });
    const press = (key) => t.page.locator(`#fx-settings-body [data-key="${key}"]`).evaluate((e) => e.click());
    await until('bright', [false, false]);
    await press('TEXT_EDGE');
    await until('an edge', [false, true]);
    await press('DIM_PAGES');
    await until('dimmed', [true, false]);
  },
  async 'every theme with an animation has the seven switches for easier reading under one heading, and above them, off, the one that fades the scene behind the chat'(t) {
    const KEYS = ['TEXT_EDGE', 'ANSWER_BAND', 'DIM_PAGES', 'DIM_SETTINGS', 'HOME_PANELS', 'MENU_FADE', 'SOLID_FIELDS'];
    for (const file of ['terraces.json', 'savanna.json', 'ascii_reef.json']) {
      await start(t, file);
      t.is(file, await t.page.evaluate((keys) => keys.filter((k) => document.querySelector(`#fx-settings-body [data-key="${k}"]`)), KEYS), KEYS);
      t.is(`the heading in ${file}`, (await t.page.textContent('#fx-settings-body')).includes('Easier reading'), true);
      t.is(`on in ${file}`, await t.page.evaluate((keys) => keys.filter((k) => document.querySelector(`#fx-settings-body [data-key="${k}"]`).checked), KEYS), []);
      // Terraces has nothing that fades
      t.is(`Calm Chat in ${file}`, await t.page.evaluate(() => [...document.querySelectorAll('#fx-settings-body [data-key="CALM_CHAT"]')].map((e) => e.type === 'checkbox' ? e.checked : e.getAttribute('aria-checked') || e.outerHTML.slice(0, 200))), file === 'terraces.json' ? [] : [false]);
    }
  },
  async 'a scene puts a band behind answers only while the switch for it is on'(t) {
    await start(t, 'savanna.json');
    const look = async () => (await t.mock()).evaluate(() => { const e = document.querySelector('.message-listitem.max-w-full:not(:has(.user-message))'), { backgroundColor, textShadow } = getComputedStyle(e); return [backgroundColor !== 'rgba(0, 0, 0, 0)', textShadow !== 'none']; });
    const until = (what, want) => t.until(what, async () => { const got = JSON.stringify(await look()); return got === JSON.stringify(want) || got; });
    await until('no band and no edge', [false, false]);
    await t.page.locator('#fx-settings-body [data-key="TEXT_EDGE"]').evaluate((e) => e.click());
    await until('letters with an edge', [false, true]);
    const band = t.page.locator('#fx-settings-body [data-key="ANSWER_BAND"]');
    await band.evaluate((e) => e.click());
    await until('a band', [true, false]);
    await band.evaluate((e) => e.click());
    await until('no band again', [false, true]);
  },
  async 'the start page has no panels and no edges around letters until their switches are on, and never both'(t) {
    await start(t, 'savanna.json');
    await (await t.mock()).evaluate(() => window.__tdpOpenChat('new'));
    const look = async () => (await t.mock()).evaluate(() => { const e = document.querySelector('[role="listitem"][data-id]:not([data-id="composer"], [data-id="greeting"])'); return e ? [getComputedStyle(e, '::before').content !== 'none', getComputedStyle(e).textShadow !== 'none'] : 'no start page'; });
    const until = (what, want) => t.until(what, async () => { const got = JSON.stringify(await look()); return got === JSON.stringify(want) || got; });
    const press = (key) => t.page.locator(`#fx-settings-body [data-key="${key}"]`).evaluate((e) => e.click());
    await until('neither', [false, false]);
    await press('TEXT_EDGE');
    await until('edges', [false, true]);
    await press('HOME_PANELS');
    await until('panels', [true, false]);
  },
  async 'the list of themes opens where the chosen one is, finds a name by its letters, and stays in the window'(t) {
    const p = t.page, list = p.locator('.select-list');
    await p.waitForFunction(() => document.querySelector('#preset').options.length > 50);
    for (const [width, height] of [[1280, 720], [1900, 1000], [2560, 1290], [1280, 480]]) {
      await p.setViewportSize({ width, height });
      await p.locator('#preset').scrollIntoViewIfNeeded();
      await p.click('#preset');
      await list.evaluate((e) => Promise.all(e.getAnimations().map((x) => x.finished))); // it slides in
      const [l, b] = await p.evaluate(() => ['.select-list', '#preset'].map((s) => document.querySelector(s).getBoundingClientRect()).map((r) => ({ top: r.top, bottom: r.bottom, left: r.left, width: r.width })));
      if (l.top < 0 || l.bottom > height || (l.top < b.bottom && l.bottom > b.top) || Math.abs(l.left - b.left) > 1 || Math.abs(l.width - b.width) > 1) throw new Error(`at ${width}x${height}: ${JSON.stringify([l, b])}`);
      await p.keyboard.press('Escape');
    }
    await p.click('#preset');
    await p.keyboard.type('sapph');
    t.is('found', await list.locator('.active').textContent(), 'Sapphire');
    await p.keyboard.press('Enter');
    await t.until('the theme', async () => (await p.inputValue('#name')).startsWith('Sapphire') || p.inputValue('#name'));
    await p.click('#preset');
    const seen = await list.evaluate((e) => { const r = e.querySelector('[aria-selected="true"]').getBoundingClientRect(), all = e.getBoundingClientRect(); return [e.querySelector('[aria-selected="true"]').textContent, r.top >= all.top && r.bottom <= all.bottom]; });
    t.is('it opens at', seen, ['Sapphire', true]);
    await p.keyboard.press('Escape');
  },
  async 'the wheel scrolls the mock to its end and never the page around it, which it scrolls over the controls'(t) {
    const frame = await t.mock(), at = () => t.page.evaluate(() => Math.round(window.scrollY));
    const box = await t.page.locator('#studio-viewport').boundingBox(), wheel = async (x, y, by) => { await t.page.mouse.move(x, y); for (let i = 0; i < 12; i++) { await t.page.mouse.wheel(0, by); await t.page.waitForTimeout(40); } await t.page.waitForTimeout(400); };
    const start = await at();
    await wheel(box.x + box.width / 2, box.y + box.height / 2, 400);
    t.is('the page', await at(), start);
    const list = frame.locator('.side-scroll').first(), before = await list.evaluate((e) => e.scrollTop);
    await wheel(box.x + 60, box.y + box.height / 2, 400);
    const after = await list.evaluate((e) => [e.scrollTop, e.scrollHeight - e.clientHeight]);
    if (!(after[0] > before) || after[1] - after[0] > 2) throw new Error('the sidebar is at ' + after);
    t.is('the page after the sidebar', await at(), start);
    await wheel(box.x + box.width + 200, box.y + box.height / 2, 300);
    if (await at() <= start) throw new Error('the page does not scroll over the controls');
  },
  async 'a link to a gradient opens in the mode it is made for, and those for the mode shown come first in the list'(t) {
    const { gradients } = await t.page.evaluate(() => window.TDPUI.loadCatalog());
    const firsts = () => t.page.locator('#grad-pick [data-file]').evaluateAll((all) => all.map((b) => b.dataset.file));
    for (const mode of ['light', 'dark']) {
      const of = gradients.filter((g) => g.mode === mode).map((g) => g.file), url = t.page.url().split('#')[0];
      await t.page.goto('about:blank');
      await t.page.goto(`${url}#gradient=${of[0]}`);
      await t.until('the mock in ' + mode, async () => { const got = await (await t.mock()).evaluate(() => document.documentElement.className); return got.includes(mode) || got; });
      await t.until('the list', async () => (await firsts()).length === gradients.length || (await firsts()).length);
      t.is('first in ' + mode, (await firsts()).slice(0, of.length), of);
    }
  },

  async 'shades a theme locks stay as they are under the sliders, also when its file says nothing of locks, and the hint says so'(t) {
    for (const file of ['ledger.json', 'ascii_dragon.json']) {
      await start(t, file);
      has(file + ': the hint', await hint(t), 'locked, so the sliders leave them');
      const before = await ramp(t);
      await slide(t, '#h', 159);
      t.is(file + ': the shades that changed', changed(before, await ramp(t)), 0);
    }
  },

  async 'a palette slider replaces the shades a theme sets by hand, in the panel and in the mock, and a reload keeps that'(t) {
    await start(t, 'ascii_wallpapers_ember_dunes.json');
    has('the hint', await hint(t), 'Moving a slider replaces them');
    const panel = await ramp(t), page = await inMock(t);
    await slide(t, '#h', 159);
    await slide(t, '#c', 136);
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
  async 'the page keeps the colors its sliders and Randomize gave it after a reload, until Start over'(t) {
    const p = t.page, page = () => p.evaluate(() => ['--h', '--c'].map((x) => document.documentElement.style.getPropertyValue(x)));
    const again = async () => { await p.waitForTimeout(700); await p.reload(); await t.mock(); return page(); };
    const before = await page();
    await slide(t, '#h', 48);
    await slide(t, '#c', 150);
    t.is('after a reload', [await again(), await p.inputValue('#h')], [['48', '0.05'], '48']);
    await p.click('#randomize');
    const random = await page();
    t.is('Randomize after a reload', await again(), random);
    await p.click('#reset-all');
    t.is('Start over', [await page(), await again()], [['265', '0.024'], ['265', '0.024']]);
    t.is('as at first', before, ['265', '0.024']);
  },
  async 'an animation is told where the chat is, again when the sidebar moves it, and that there is none on another page'(t) {
    const frame = await t.mock();
    const got = await frame.evaluate(async () => {
      const said = [], post = Worker.prototype.postMessage, wait = () => new Promise((done) => setTimeout(done, 700));
      Worker.prototype.postMessage = function (m, ...rest) { if (m && 'column' in m) said.push([m.type, m.column]); return post.call(this, m, ...rest); };
      window.__tdpAnimation('self.onmessage = () => {}');
      await wait();
      const box = document.querySelector('#message-input-container').getBoundingClientRect(), area = document.querySelector('main').getBoundingClientRect();
      const at = { middle: Math.round(box.left + box.width / 2), left: Math.round(area.left) };
      document.querySelector('main').style.marginLeft = '-60px'; // as with the sidebar closing
      await wait();
      document.querySelector('#message-input-container').style.display = 'none';
      await wait();
      return { said, at };
    });
    t.is('at the start', [got.said[0][0], got.said[0][1].x, got.said[0][1].left], ['init', got.at.middle, got.at.left]);
    const moved = got.said.filter(([type, column]) => type === 'layout' && column);
    t.is('after a move', [moved.length > 0, moved.at(-1)[1].x < got.at.middle], [true, true]);
    t.is('without a chat', got.said.at(-1), ['layout', null]);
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
    await slide(t, '#gradient-builder [data-set="gradientIntensity"]', 20);
    t.is('the hint at a strength of 20%', await hint(t), '');
    await t.page.reload();
    await t.until('the strength after a reload', async () => { const got = await t.page.textContent('#gradient-builder [data-for="gradientIntensity"] output'); return got === '20%' || got; });
    t.is('what is selected after a reload', await chosen(t), ['Gradient', 'Theme\'s own']);
  },
  async 'a theme\'s own animation is the first in the list, also when searched for, and None shows the palette'(t) {
    await start(t, 'ascii_wallpapers_ember_dunes.json');
    t.is('what is selected', await chosen(t), ['Canvas FX', 'Theme\'s own']);
    t.is('the first row after None', await t.page.textContent('#fx-pick button:nth-child(2) .fx-row-name'), 'Ember Dunes (ASCII Wallpapers)');
    t.is('rows whose name starts elsewhere than None, or None cut off', await t.page.evaluate(() => {
      const names = [...document.querySelectorAll('#fx-pick .fx-row-name')], left = names[0].getBoundingClientRect().left;
      return names.filter((el) => Math.abs(el.getBoundingClientRect().left - left) > 1).length + (names[0].scrollWidth > names[0].clientWidth ? 1 : 0);
    }), 0);
    has('the hint', await hint(t), 'keeps its own colors');
    await t.page.fill('#fx-search', 'ember dunes');
    await t.until('the search', async () => { const n = await t.page.locator('#fx-pick button').count(); return n === 2 || n; });
    await t.page.click('#bg-seg [data-bg="none"]');
    if ((await hint(t)).includes('own colors')) throw new Error('the hint still speaks of an animation');
    await t.page.click('#bg-seg [data-bg="fx"]');
    await t.page.click('#fx-pick [data-own]');
    t.is('what is selected at the end', await chosen(t), ['Canvas FX', 'Theme\'s own']);
  },
  async 'a gradient and an animation can both be on, each list has a None of its own, and a reload keeps both'(t) {
    const page = async () => (await t.mock()).evaluate(() => ({ gradient: getComputedStyle(document.body).backgroundImage.includes('gradient('), fx: document.querySelectorAll('canvas').length > 0 }));
    const shows = (what, want) => t.until(what, async () => { const got = JSON.stringify(await page()); return got === JSON.stringify(want) || got; });
    const on = () => t.page.evaluate(() => [...document.querySelectorAll('#bg-seg .is-on')].map((b) => b.dataset.bg));
    await t.page.click('#bg-seg [data-bg="gradient"]');
    await t.page.click('#grad-pick [data-file="neon_drift.json"]');
    await shows('the gradient', { gradient: true, fx: false });
    await t.page.click('#bg-seg [data-bg="fx"]');
    await t.page.click('#fx-pick [data-file="firefly_meadow.js"]');
    await shows('both', { gradient: true, fx: true });
    t.is('what is marked as on', await on(), ['gradient', 'fx']);
    has('the note', await t.page.textContent('#bg-note'), 'drawn over the gradient');

    await t.page.reload();
    await shows('both after a reload', { gradient: true, fx: true });
    t.is('what is on after a reload', await on(), ['gradient', 'fx']);

    // The designer in the mock changes the same two
    const flip = async (tab, id) => (await t.designer(tab)).evaluate((it) => { const e = document.getElementById(it), was = e.checked; e.click(); return was; }, id);
    t.is('its animation, before', await flip('canvas', 'toggle-canvas-fx'), true);
    await shows('only the gradient', { gradient: true, fx: false });
    t.is('its animation, after', await flip('canvas', 'toggle-canvas-fx'), false);
    await shows('both again', { gradient: true, fx: true });
    await t.page.click('#bg-seg [data-bg="gradient"]');
    await t.page.click('#grad-pick [data-off]');
    await shows('only the animation', { gradient: false, fx: true });
    t.is('what is on then', await on(), ['fx']);
    await t.page.click('#bg-seg [data-bg="none"]');
    await shows('neither', { gradient: false, fx: false });
  },
  async 'a theme that comes with an animation keeps it under another gradient, and a link says both'(t) {
    await start(t, 'ascii_wallpapers_ember_dunes.json');
    await t.page.click('#bg-seg [data-bg="gradient"]');
    await t.page.click('#grad-pick [data-file="neon_drift.json"]');
    const state = () => t.page.evaluate(() => [[...document.querySelectorAll('#bg-seg .is-on')].map((b) => b.dataset.bg), document.querySelector('#fx-pick [data-own]').getAttribute('aria-pressed'), document.querySelector('#grad-pick [aria-pressed="true"]').dataset.file]);
    const want = [['gradient', 'fx'], 'true', 'neon_drift.json'];
    t.is('what is on', await state(), want);
    await t.until('the save', async () => await t.page.evaluate(() => /neon_drift/.test(localStorage.getItem('tdp-studio'))));
    const saved = await t.page.evaluate(() => localStorage.getItem('tdp-studio'));
    await t.page.evaluate(() => localStorage.clear());
    await t.page.goto(t.page.url().split('#')[0] + '?link#s=' + Buffer.from(saved).toString('base64url'));
    await t.until('the design of the link', async () => { const got = JSON.stringify(await state().catch(() => null)); return got === JSON.stringify(want) || got; });
  },
  async 'a design keeps its animation when the page is left while that is still loading'(t) {
    await start(t, 'sapphire.json');
    await t.page.click('#bg-seg [data-bg="fx"]');
    await t.page.click('#fx-pick [data-file="firefly_meadow.js"]');
    const picked = () => t.page.evaluate(() => { const row = document.querySelector('#bg-fx:not(.hidden) [aria-pressed="true"]'); return row?.dataset.file === 'firefly_meadow.js' || String(row?.dataset.file); });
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
  async 'the designer in the gallery\'s preview replaces such shades as well'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    await t.page.evaluate(async () => window.openPreview((await window.TDPUI.loadCatalog()).themes.find((x) => x.file === 'ascii_wallpapers_ember_dunes.json'), 'themes'));
    const before = await inMock(t);
    // A theme that is saved has the steps it sets locked, until somebody unlocks them
    const tab = await t.designer('lch');
    await tab.evaluate(() => document.getElementById('unlock-all-btn').click());
    await t.put(tab, '#sl-h', 159);
    await t.until('the shades', async () => { const n = changed(before, await inMock(t)); return n === 4 || n; });
  },
  async 'the palette\'s switch and accents are the same in the panel and in the mock, and a reload and a link keep them'(t) {
    await start(t, 'sapphire.json');
    const vars = async () => (await t.mock()).evaluate(() => { const css = getComputedStyle(document.documentElement); return ['--tdp-accent', '--tdp-accent-2', '--app-base-500'].map((name) => css.getPropertyValue(name).trim()); });
    const panel = () => t.page.evaluate(() => [document.getElementById('palette-on').checked, ...[...document.querySelectorAll('#accents small')].map((el) => el.textContent)]);
    const designer = () => t.designer('lch'), press = async (css) => (await designer()).evaluate((c) => document.querySelector(c).click(), css);
    const tab = async () => (await designer()).evaluate(() => [document.getElementById('toggle-palette-enabled').checked, ...[...document.querySelectorAll('input[data-accent]')].slice(0, 2).map((el) => el.value)]);
    const same = (what, read, want) => t.until(what, async () => { const got = JSON.stringify(await read()); return got === JSON.stringify(want) || got; });
    const color = (root, selector, value) => root.evaluate(([s, v]) => { const el = document.querySelector(s); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, [selector, value]);
    await same('the panel at first', panel, [true, 'Auto', 'Auto', 'Auto']);
    const [, second, gray] = await vars();
    if (/ 0(\.0+)? 0\)$/.test(gray)) throw new Error('the theme has no color to begin with: ' + gray);
    await t.put(await designer(), 'input[data-accent="accent"]', '#ff8800');
    await same('the panel after a color in the mock', panel, [true, '#ff8800', 'Auto', 'Auto']);
    await color(t.page, '#accents [data-accent="accent2"]', '#00aa88');
    await same('the tab after a color in the panel', tab, [true, '#ff8800', '#00aa88']);
    await same('the accents of the mock', async () => (await vars()).slice(0, 2), ['#ff8800', '#00aa88']);
    await press('button[data-accent="accent2"]');
    await same('one back to automatic', panel, [true, '#ff8800', 'Auto', 'Auto']);
    await t.until('its color', async () => { const got = (await vars())[1]; return got === second || got; });
    await press('#toggle-palette-enabled');
    await same('the panel without a palette', panel, [false, '#ff8800', 'Auto', 'Auto']);
    await t.until('a gray without color', async () => { const got = (await vars())[2]; return / 0(\.0+)? 0\)$/.test(got) || got; });
    has('the hint', await hint(t), 'The palette is off');
    await t.page.waitForTimeout(400); // a save waits that long
    const saved = await t.page.evaluate(() => localStorage.getItem('tdp-studio'));
    await t.page.reload();
    await same('the panel after a reload', panel, [false, '#ff8800', 'Auto', 'Auto']);
    await t.page.evaluate(() => localStorage.clear());
    await t.page.goto(t.page.url().split('#')[0] + '?link#s=' + Buffer.from(saved).toString('base64url'));
    await same('the panel after a link', panel, [false, '#ff8800', 'Auto', 'Auto']);
  },
  async 'accents picked on the home page go along to the Studio, and its sliders turn a palette that is off back on'(t) {
    await t.page.goto(new URL('../', t.page.url()).href);
    await t.page.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    await t.page.click('#reset-hue');  // the theme it begins with has accents
    await t.mock();
    await t.page.click('#show-themes');
    const tab = await t.designer('lch');
    await t.put(tab, 'input[data-accent="accent3"]', '#aa00ff');
    await tab.evaluate(() => document.getElementById('toggle-palette-enabled').click());
    const left = () => t.page.evaluate(() => { const { dark } = JSON.parse(localStorage.getItem('tdp-made') || '{}').modes || {}; return [dark && dark.paletteEnabled, dark && dark.accent3].join(); });
    await t.until('what is left for the Studio', async () => { const got = await left(); return got === 'false,#aa00ff' || got; });
    await t.put(t.page, '#hue', 30);
    await t.until('the same after a slider', async () => { const got = await left(); return got === 'true,#aa00ff' || got; });
    await t.page.goto(await t.page.evaluate(() => document.getElementById('to-studio').href));
    await t.until('the Studio', async () => { const got = await t.page.evaluate(() => document.querySelectorAll('#accents small')[2]?.textContent); return got === '#aa00ff' || String(got); });
  },
};
