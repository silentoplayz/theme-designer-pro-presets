// The gradient builder (docs/assets/mock/gradient.js): in the Studio's sidebar, and in the Gradient
// tab of the mock's Settings. Both change one design
const SIDE = '#gradient-builder', TAB = '.gb-tab';

const openTab = async (t) => {
  const frame = await t.mock();
  await frame.evaluate(() => { if (!document.querySelector('.gb-tab')) { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-part="bg"]').click(); } });
  return frame;
};
const catalogOf = (t) => t.page.evaluate(() => window.TDPUI.loadCatalog());
const stopsOf = async (t, file) => (await catalogOf(t)).gradients.find((g) => g.file === file).stops.length;
const begin = async (t, preset = 'neon_drift.json') => {
  await t.mock();
  await t.page.click('#bg-seg [data-bg="gradient"]');
  if (preset) await t.page.click(`#grad-pick [data-file="${preset}"]`);
  const frame = await openTab(t);
  await frame.evaluate(() => { window.__same = true; });
  return frame;
};
// Everything a builder shows, as one text
const shown = (at, box) => at.evaluate((css) => {
  const all = (s) => [...document.querySelector(css).querySelectorAll(s)];
  const isThere = (e) => !e.closest('[hidden]');
  return JSON.stringify({
    set: all('[data-set]').filter(isThere).map((e) => [e.dataset.set, e.type === 'checkbox' ? e.checked : e.value]),
    chosen: all('[data-choice][aria-pressed="true"]').filter(isThere).map((e) => e.value).sort(),
    rows: all('.gb-row').filter(isThere).map((r) => [r.querySelector('[type="color"]').value, r.querySelector('[type="range"]').value]),
    dots: all('.gb-dot').filter(isThere).map((d) => [d.style.left, d.style.top]),
    base: all('[data-base]').filter(isThere).map((e) => e.value),
  });
}, box);
const rows = async (at, box) => JSON.parse(await shown(at, box)).rows;
const behind = (frame) => frame.evaluate(() => { const s = getComputedStyle(document.body); return `${s.backgroundImage} ${s.backgroundImage === 'none' ? '' : s.backgroundColor}`; });
const agree = (t, frame) => t.until('the sidebar and the tab show the same', async () => { const a = await shown(t.page, SIDE), b = await shown(frame, TAB); return a === b || [a, b]; });
// A slider or a color field, as a hand moves it
const put = async (at, css, value) => {
  await at.waitForSelector(css, { state: 'attached' });  // a tab that has just opened is drawn a moment later
  await at.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [css, value]);
};
const press = (at, css) => at.evaluate((s) => document.querySelector(s).click(), css);
const pickType = (at, box, type) => press(at, `${box} [data-choice="gradientType"][value="${type}"]`);
const saved = async (t) => { await t.page.waitForTimeout(400); return JSON.parse(await t.page.evaluate(() => localStorage.getItem('tdp-studio'))); };  // a save waits 300 ms
const byLink = async (t, state) => {
  await t.page.evaluate(() => localStorage.clear());
  await t.page.goto(`${t.page.url().split(/[?#]/)[0]}?link${Date.now()}#s=${Buffer.from(JSON.stringify(state)).toString('base64url')}`);
  return t.mock();
};
const downloaded = async (t) => {
  const [file] = await Promise.all([t.page.waitForEvent('download'), t.page.click('#download')]);
  return JSON.parse(require('fs').readFileSync(await file.path(), 'utf8'));
};
const marked = (t) => t.page.evaluate(() => { const b = document.querySelector('#grad-pick [aria-pressed="true"]'); return b && (b.dataset.file || (b.dataset.own ? 'own' : 'none')); });

// Every control, in either place, with a change of the page behind the mock after each
const everyControl = (inTab) => async (t) => {
  const frame = await begin(t), at = inTab ? frame : t.page, box = inTab ? TAB : SIDE;
  let last = await behind(frame);
  const does = async (what, act, isSeen = true) => {
    await act();
    if (isSeen) await t.until(`${what} changes the page of the mock`, async () => (await behind(frame)) !== last || 'as before');
    last = await behind(frame);
    await agree(t, frame);
  };
  const stops = `${box} [data-rows="stops"] .gb-row:nth-child(2)`, points = `${box} [data-rows="points"] .gb-row:nth-child(2)`;
  await does('Animate', () => press(at, `${box} [data-set="gradientAnimation"]`), false);
  last = await behind(frame);
  await does('Direction', () => put(at, `${box} [data-set="gradientAngle"]`, 20));
  await does('Strength', () => put(at, `${box} [data-set="gradientIntensity"]`, 40));
  await does('a color', () => put(at, `${stops} [type="color"]`, '#00ff00'));
  await does('a position', () => put(at, `${stops} [type="range"]`, 33));
  await does('Duplicate', () => press(at, `${stops} [data-do="copy"]`));
  t.is('the stops then', (await rows(at, box)).slice(1, 3), [['#00ff00', '33'], ['#00ff00', '38']]);
  await does('Remove', () => press(at, `${stops} [data-do="remove"]`));
  await does('Add', () => press(at, `${box} [data-rows="stops"] + [data-do="add"]`));
  const count = await stopsOf(t, 'neon_drift.json') + 1;
  t.is('how many stops', (await rows(at, box)).length, count);
  await does('Reverse', () => press(at, `${box} [data-do="reverse"]`));
  await does('Distribute', () => press(at, `${box} [data-do="distribute"]`));
  t.is('the positions then', (await rows(at, box)).map(([, place]) => place), Array.from({ length: count }, (_, i) => String(Math.round(i * 100 / (count - 1)))));
  await does('Radial', () => pickType(at, box, 'radial'));
  await does('Circle', () => press(at, `${box} [value="circle"]`));
  await does('Closest Side', () => press(at, `${box} [value="closest-side"]`));
  await does('Transfer', async () => { await press(at, `${box} [data-do="transfer"]`); await press(at, `${box} [data-do="send"]`); }, false);
  await does('Mesh', () => pickType(at, box, 'mesh'));
  t.is('the points a transfer made', (await rows(at, box)).length, count);
  await does('the base color', () => put(at, `${box} [data-base]`, '#ff8800'));
  await does('a spread', () => put(at, `${points} [type="range"]`, 72));
  await does('a point\'s color', () => put(at, `${points} [type="color"]`, '#ff00aa'));
  await does('a removed point', () => press(at, `${points} [data-do="remove"]`));
  await does('Random', () => press(at, `${box} [data-do="random"]`));
  await does('Enabled', () => press(at, `${box} [data-set="gradientEnabled"]`));
  t.is('what is behind the page when it is off', last.trim(), 'none');
  await does('Enabled again', () => press(at, `${box} [data-set="gradientEnabled"]`));
  await does('Reset', () => press(at, `${box} [data-do="reset"]`));
  t.is('the stops after a reset', await rows(at, box), []);
  t.is('the frame was never built anew', await frame.evaluate(() => window.__same), true);
};

module.exports = {
  'each control of the sidebar changes the mock at once, and its Gradient tab follows': everyControl(false),
  'each control of the mock\'s Gradient tab changes the mock at once, and the sidebar follows': everyControl(true),

  async 'however long a designer tab is, only the tab can scroll, not what is around it'(t) {
    const frame = await begin(t), tabs = ['lch', 'bg', 'surfaces', 'backgrounds'];
    const over = await frame.evaluate((all) => all.map((part) => {
      document.querySelector(`[data-part="${part}"]`).click();
      let px = 0;
      for (let e = document.querySelector('.td-body').parentElement; e; e = e.parentElement) if (getComputedStyle(e).overflowY !== 'visible') px = Math.max(px, e.scrollHeight - e.clientHeight);
      return px;
    }), tabs);
    t.is('px that what is around the tab could scroll', over, tabs.map(() => 0));
  },
  async 'dragging on the pads and by the handles works in both places'(t) {
    const frame = await begin(t);
    for (const [at, box] of [[t.page, SIDE], [frame, TAB]]) {
      const drag = async (from, to) => {
        const [x, y] = from, [toX, toY] = to;
        await t.page.mouse.move(x, y);
        await t.page.mouse.down();
        await t.page.mouse.move((x + toX) / 2, (y + toY) / 2, { steps: 3 });
        await t.page.mouse.move(toX, toY, { steps: 3 });
        await t.page.mouse.up();
      };
      const boxOf = async (css) => { const e = at.locator(`${box} ${css}`); await e.scrollIntoViewIfNeeded(); await t.page.waitForTimeout(100); return e.boundingBox(); };
      const on = (b, x, y) => [b.x + b.width * x, b.y + b.height * y];
      const near = (what, got, want) => { if (Math.abs(parseFloat(got) - want) > 2) throw new Error(`${what} is at ${got}, not near ${want}%`); };
      await pickType(at, box, 'radial');
      const middle = await boxOf('.gb-middle');
      await drag(on(middle, 0.5, 0.5), on(middle, 0.2, 0.8));
      const [[left, top]] = JSON.parse(await shown(at, box)).dots;
      near('the center across', left, 20);
      near('the center down', top, 80);
      await agree(t, frame);

      await pickType(at, box, 'mesh');
      const mesh = await boxOf('.gb-mesh'), before = JSON.parse(await shown(at, box)).dots;
      const [x, y] = before[0].map((v) => parseFloat(v) / 100);
      await drag(on(mesh, x, y), on(mesh, 0.5, 0.45));
      near('the point across', JSON.parse(await shown(at, box)).dots[0][0], 50);
      await t.page.mouse.click(...on(mesh, 0.05, 0.9));
      t.is('the points after a click beside them', JSON.parse(await shown(at, box)).dots.length, before.length + 1);
      await t.page.mouse.dblclick(...on(mesh, 0.05, 0.9));
      t.is('the points after a double click on one', JSON.parse(await shown(at, box)).dots.length, before.length);
      await agree(t, frame);

      await pickType(at, box, 'linear');
      const colors = await rows(at, box), first = await boxOf('[data-rows="stops"] .gb-row:nth-child(1) .gb-handle'), third = await at.locator(`${box} [data-rows="stops"] .gb-row:nth-child(3)`).boundingBox();
      await drag(on(first, 0.5, 0.5), [first.x + first.width / 2, third.y + third.height * 0.8]);
      const want = [colors[1][0], colors[2][0], colors[0][0]];
      t.is('the colors after a row was dragged', (await rows(at, box)).slice(0, 3).map(([color]) => color), want);
      t.is('the positions, which stay', (await rows(at, box)).map(([, place]) => place), colors.map(([, place]) => place));
      await agree(t, frame);
    }
    t.is('the frame was never built anew', await frame.evaluate(() => window.__same), true);
  },
  async 'a long list of colors in the tab scrolls in itself, shows what is added, and takes a row dragged past its end'(t) {
    const frame = await begin(t), STOPS = `${TAB} [data-rows="stops"]`;
    for (let n = (await rows(frame, TAB)).length; n < 16; n++) await press(frame, `${TAB} [data-do="add"]`);
    const list = () => frame.evaluate((css) => { const e = document.querySelector(css), box = e.getBoundingClientRect(); return [e.offsetHeight, e.scrollHeight > e.clientHeight, e.lastChild.getBoundingClientRect().bottom <= box.bottom + 1]; }, STOPS);
    t.is('its height, whether it scrolls, and whether the last is in sight', await list(), [400, true, true]);
    await frame.evaluate((css) => { const e = document.querySelector(css); e.scrollIntoView({ block: 'nearest' }); e.scrollTop = 0; }, STOPS);
    const colors = async () => (await rows(frame, TAB)).map(([color]) => color), before = await colors();
    const handle = await frame.locator(`${STOPS} .gb-handle`).first().boundingBox(), box = await frame.locator(STOPS).boundingBox();
    await t.page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await t.page.mouse.down();
    await t.page.mouse.move(handle.x + handle.width / 2, box.y + box.height - 4, { steps: 5 });
    await t.until('the list at its end', async () => { const left = await frame.evaluate((css) => { const e = document.querySelector(css), last = e.lastChild.getBoundingClientRect(); return last.bottom - e.getBoundingClientRect().bottom; }, STOPS); return left < 2 || left; });
    await t.page.mouse.up();
    t.is('the colors after the drag', await colors(), [...before.slice(1), before[0]]);
    await agree(t, frame);
  },
  async 'the keyboard moves the center, goes through the points, removes one and changes the order'(t) {
    const frame = await begin(t), { keyboard } = t.page, read = async () => JSON.parse(await shown(t.page, SIDE));
    await pickType(t.page, SIDE, 'radial');
    await t.page.focus(`${SIDE} .gb-middle`);
    await keyboard.press('ArrowRight');
    await keyboard.press('Shift+ArrowUp');
    t.is('the center', (await read()).dots, [['51%', '45%']]);
    await keyboard.press('Home');
    t.is('the center after Home', (await read()).dots, [['50%', '50%']]);
    await pickType(t.page, SIDE, 'mesh');
    const { dots } = await read();
    await t.page.focus(`${SIDE} .gb-mesh`);
    await keyboard.press('Tab');
    await keyboard.press('Tab');
    await keyboard.press('ArrowDown');
    t.is('the second point, moved', (await read()).dots[1], [dots[1][0], `${parseFloat(dots[1][1]) + 1}%`]);
    await keyboard.press('Delete');
    t.is('the points left', (await read()).dots.length, dots.length - 1);
    for (let i = 0; i < dots.length; i++) await keyboard.press('Tab');
    t.is('Tab leaves the pad at the end', await t.page.evaluate(() => document.activeElement.closest('.gb-mesh') === null), true);
    await pickType(t.page, SIDE, 'linear');
    const before = (await read()).rows.map(([color]) => color);
    await t.page.focus(`${SIDE} [data-rows="stops"] .gb-row:nth-child(1) .gb-handle`);
    await keyboard.press('ArrowDown');
    await keyboard.press('ArrowDown');
    t.is('the colors', (await read()).rows.slice(0, 3).map(([color]) => color), [before[1], before[2], before[0]]);
    await agree(t, frame);
    const nameless = await t.page.evaluate((css) => [...document.querySelectorAll(`${css} :is(button, input, [tabindex="0"])`)].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim() || (e.labels && e.labels[0] && e.labels[0].textContent.trim()))).length, SIDE);
    t.is('controls without a name', nameless, 0);
  },
  async 'an animated gradient goes on where it is while it is changed, and at another speed too'(t) {
    const frame = await begin(t);
    const moving = () => frame.evaluate(() => { const [a] = document.body.getAnimations(); return a ? { at: a.effect.getComputedTiming().progress, length: a.effect.getTiming().duration, isFirst: a === (window.__first ||= a) } : null; });
    await t.until('the animation', async () => Boolean(await moving()));
    // Somewhere in its round, which is a minute and more
    await frame.evaluate(() => { const [a] = document.body.getAnimations(); a.currentTime = a.effect.getTiming().duration * 0.4; });
    const { length } = await moving();
    for (let v = 10; v < 60; v += 10) await put(t.page, `${SIDE} [data-set="gradientAngle"]`, v);
    await put(t.page, `${SIDE} [data-rows="stops"] .gb-row:nth-child(2) [type="color"]`, '#00ff00');
    await agree(t, frame);
    const after = await moving();
    t.is('it is the same animation', after.isFirst, true);
    if (after.at < 0.4) throw new Error(`it started over, and is at ${after.at}`);
    await frame.evaluate(() => document.body.getAnimations()[0].pause());
    const { at } = await moving();
    await put(t.page, `${SIDE} [data-set="gradientAnimationSpeed"]`, 24);
    await t.until('the other speed', async () => { const now = await moving(); return now.length !== length && now.length === 72000 || now; });
    const then = (await moving()).at;
    if (Math.abs(then - at) > 0.02) throw new Error(`at another speed it jumps from ${at} to ${then}`);
  },
  async 'the sign-in page hears of a gradient that comes and goes'(t) {
    const frame = await begin(t, null), said = (want) => t.until('what is behind the page', async () => { const got = await frame.evaluate(() => document.body.dataset.effects); return got === want || got; });
    await said('');
    for (const [css, want] of [['[data-file="neon_drift.json"]', 'gradient'], ['[data-off]', ''], ['[data-file="plasma_field.json"]', 'gradient']]) {
      await t.page.click(`#grad-pick ${css}`);
      await said(want);
    }
  },
  async 'a preset that is changed is no longer the preset, and is again once it is changed back'(t) {
    const frame = await begin(t);
    t.is('what is marked', await marked(t), 'neon_drift.json');
    t.is('in the link', (await saved(t)).m.dark.g, 'neon_drift.json');
    await put(t.page, `${SIDE} [data-set="gradientIntensity"]`, 60);
    t.is('at another strength', await marked(t), 'neon_drift.json');
    await put(t.page, `${SIDE} [data-set="gradientAngle"]`, 20);
    t.is('at another angle', await marked(t), null);
    const cards = () => frame.evaluate(() => [...document.querySelectorAll('.gb-gallery [aria-pressed="true"]')].map((b) => b.dataset.file));
    await t.until('no card in the tab', async () => { const got = await cards(); return got.length === 0 || got; });
    const state = await saved(t);
    t.is('a name in the link', 'g' in state.m.dark, false);
    t.is('the gradients in the link', state.gm.length, 1);
    await put(t.page, `${SIDE} [data-set="gradientAngle"]`, 135);
    t.is('back at its angle', await marked(t), 'neon_drift.json');
    await t.until('its card in the tab', async () => { const got = await cards(); return got.join() === 'neon_drift.json' || got; });
    t.is('the gradients in the link then', (await saved(t)).gm, undefined);
  },
  async 'a reload, a link and the download keep a changed gradient, in both modes'(t) {
    let frame = await begin(t, 'cosmic_ripple.json');
    await pickType(t.page, SIDE, 'mesh');
    await put(t.page, `${SIDE} [data-base]`, '#102030');
    await put(t.page, `${SIDE} [data-rows="points"] .gb-row:nth-child(2) [type="color"]`, '#abcdef');
    await put(t.page, `${SIDE} [data-rows="points"] .gb-row:nth-child(2) [type="range"]`, 71);
    await put(t.page, `${SIDE} [data-set="gradientIntensity"]`, 83);
    const want = await shown(t.page, SIDE), state = await saved(t), file = await downloaded(t);
    for (const mode of ['dark', 'light', 'oled', 'her']) {
      const { gradientType, gradientMeshBgColor, gradientIntensity, gradientMeshPoints } = file[mode];
      t.is(`the file, ${mode}`, [gradientType, gradientMeshBgColor, gradientIntensity, gradientMeshPoints[1].color, gradientMeshPoints[1].spread], ['mesh', '#102030', 83, '#abcdef', 71]);
    }
    await t.page.reload();
    await t.until('the gradient after a reload', async () => { const got = await shown(t.page, SIDE); return got === want || got; });
    frame = await byLink(t, state);
    await t.until('the gradient of the link', async () => { const got = await shown(t.page, SIDE); return got === want || got; });
    if (!(await behind(frame)).includes('radial-gradient')) throw new Error('the link shows ' + await behind(frame));
    await t.mode('light');
    t.is('in Light too', await shown(t.page, SIDE), want);
    // The link has it once, for all four
    t.is('the gradients in the link', state.gm.length, 1);
    if (JSON.stringify(state).length > 700) throw new Error(`the link holds ${JSON.stringify(state).length} characters`);
  },
  async 'with modes of their own, a changed gradient stays in its mode'(t) {
    await begin(t);
    await t.page.evaluate(() => document.querySelector('#linked').click());
    await put(t.page, `${SIDE} [data-set="gradientAngle"]`, 20);
    const file = await downloaded(t);
    t.is('the angles', [file.dark.gradientAngle, file.light.gradientAngle], [20, 135]);
    await t.mode('light');
    t.is('what is marked in Light', await marked(t), 'neon_drift.json');
  },
  async 'a gradient that is turned off keeps its colors, and so it does after a reload'(t) {
    const frame = await begin(t);
    await put(t.page, `${SIDE} [data-set="gradientAngle"]`, 20);
    await t.page.click('#grad-pick [data-off]');
    const off = await shown(t.page, SIDE);
    t.is('how many stops it has while it is off', JSON.parse(off).rows.length, await stopsOf(t, 'neon_drift.json'));
    await t.until('the mock without it', async () => { const got = await behind(frame); return got.startsWith('none') || got; });
    await saved(t);
    await t.page.reload();
    await t.until('the builder after a reload', async () => { const got = await shown(t.page, SIDE); return got === off || got; });
    t.is('nothing behind the mock', (await behind(await t.mock())).trim(), 'none');
  },
  async 'a theme\'s own gradient that is changed is no longer its own, and can be picked again'(t) {
    await t.page.selectOption('#preset', 'sapphire.json');
    await t.until('the theme', async () => { const got = await t.page.textContent('#preset-note'); return got.startsWith('Started from') || got; });
    await t.mock();
    const own = await shown(t.page, SIDE);
    t.is('what is marked', await marked(t), 'own');
    await put(t.page, `${SIDE} [data-rows="stops"] .gb-row:nth-child(1) [type="color"]`, '#ff0000');
    t.is('then', await marked(t), null);
    await saved(t);
    await t.page.reload();
    await t.until('the change after a reload', async () => { const got = (await rows(t.page, SIDE))[0]; return Boolean(got && got[0] === '#ff0000') || got; });
    await t.page.click('#grad-pick [data-own]');
    t.is('its own again', await shown(t.page, SIDE), own);
    t.is('and marked', await marked(t), 'own');
  },
  async 'there are never fewer than 2 colors nor more than 16'(t) {
    await begin(t, 'midnight_indigo.json');
    const add = `${SIDE} [data-rows="stops"] + [data-do="add"]`, count = async () => (await rows(t.page, SIDE)).length;
    for (let i = await count(); i < 20; i++) await press(t.page, add);
    t.is('the most', await count(), 16);
    t.is('the button is gone', await t.page.locator(add).isVisible(), false);
    for (let i = 0; i < 20; i++) await press(t.page, `${SIDE} [data-rows="stops"] .gb-row:nth-child(1) [data-do="remove"]`);
    t.is('the fewest', await count(), 2);
  },
  async 'a broken link does no harm'(t) {
    await t.mock();
    const bad = ['red;} body { display: none } x {', 'url(https://example.test/x.png)', '</style><script>window.__hurt = 1</script>', '"', null, {}, 12];
    const gm = [
      { o: 1, t: 'constructor', a: 'NaN', s: bad.flatMap((color, i) => [color, i * 10]), i: 1e9, v: -5, r: 'square', z: '); }', b: bad[0] },
      { o: 1, t: 'mesh', p: bad.flatMap((color) => [color, -50, 900, 'wide']), b: bad[2], v: 'fast' },
      { o: 1, s: Array.from({ length: 5000 }, (_, i) => (i % 2 ? i : '#ff0000')) }, null, 'text', [1, 2], { s: 'x', p: 7 },
    ];
    const cases = [{ m: { dark: { h: 200, c: 20, l: 20, gm: 99 } }, gm }, { m: { dark: { h: 200, c: 20, l: 20, gm: '0' } }, gm: 'x' }, ...gm.map((_, i) => ({ m: { dark: { h: 200, c: 20, l: 20, gm: i }, light: { gm: i } }, gm }))];
    for (const [i, state] of cases.entries()) {
      const frame = await byLink(t, state), found = await frame.evaluate(() => ({ hurt: window.__hurt, style: document.getElementById('theme-gradient').textContent, seen: document.body.getClientRects().length > 0, stops: (getComputedStyle(document.body).backgroundImage.match(/%/g) || []).length }));
      if (found.hurt || !found.seen || /display|url\(|script|NaN|undefined|constructor|square/.test(found.style) || found.stops > 200) throw new Error(`case ${i}: ${JSON.stringify(found).slice(0, 300)}`);
      t.is(`the hue of case ${i}`, await t.page.inputValue('#h'), '200');
      if ((await rows(t.page, SIDE)).length > 32) throw new Error(`case ${i} has too many colors`);
    }
  },
  async 'a link from before the builder still works'(t) {
    const frame = await byLink(t, { n: 'Old', a: '', p: '', k: 1, m: { dark: { h: 200, c: 20, l: 20, g: 'neon_drift.json', gi: 40, ga: 0 }, light: { h: 200, c: 20, l: 20, g: 'neon_drift.json', gi: 40, ga: 0 } } });
    t.is('what is marked', await marked(t), 'neon_drift.json');
    const { set } = JSON.parse(await shown(t.page, SIDE)), of = Object.fromEntries(set);
    t.is('its settings', [of.gradientEnabled, of.gradientIntensity, of.gradientAnimation, of.gradientAngle], [true, '40', false, '135']);
    if (!(await behind(frame)).includes('linear-gradient')) throw new Error('nothing is behind the mock');
  },
  async 'the tab\'s gallery searches, filters and has None, and Escape closes the two and not Settings'(t) {
    const frame = await begin(t), { keyboard } = t.page;
    const cards = () => frame.evaluate(() => [...document.querySelectorAll('.gb-gallery .td-card')].map((b) => b.textContent));
    const all = (await catalogOf(t)).gradients.length + 1;  // and None
    t.is('how many at first', (await cards()).length, all);
    await frame.click('[data-tool="search"]');
    await keyboard.type('aur');
    t.is('found', await cards(), ['Aurora Shimmer', 'Electric Aurora']);
    await keyboard.press('Escape');
    t.is('all again', (await cards()).length, all);
    await frame.click('[data-tool="filter"]');
    await frame.click('[data-only="mesh"]');
    const meshes = await cards();
    if (!meshes.includes('Plasma Field') || meshes.includes('Neon Drift')) throw new Error('the filter shows ' + meshes);
    await frame.click('[data-tool="filter"]');
    await keyboard.press('Escape');
    t.is('the list of types', await frame.locator('.gb-kinds').isVisible(), false);
    t.is('Settings is still open', await frame.locator('.gb-tab').isVisible(), true);
    await frame.click('.gb-gallery [data-file="plasma_field.json"]');
    await t.until('its mark in the sidebar', async () => { const got = await marked(t); return got === 'plasma_field.json' || got; });
    await frame.click('[data-tool="filter"]');
    await frame.click('[data-only=""]');
    await frame.click('.gb-gallery [data-pick="none"]');
    await t.until('None in the sidebar', async () => { const got = await marked(t); return got === 'none' || got; });
    t.is('the frame was never built anew', await frame.evaluate(() => window.__same), true);
  },
  async 'in the gallery\'s full-screen preview the builder changes a theme, a gradient and an animation'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    let frame = null;
    const show = async (kind, file) => {
      const old = frame;
      await t.page.evaluate(async ([k, f]) => window.openPreview((await window.TDPUI.loadCatalog())[k].find((x) => x.file === f), k), [kind, file]);
      if (old) await t.until('the frame before gone', async () => old.isDetached() || 'still there');  // on a slow computer it took a while
    };
    const title = (want) => t.until('the title', async () => { const got = await t.page.textContent('#preview-title'); return got === want || got; });
    const outside = () => t.page.evaluate(() => { const e = document.querySelector('.preview-gradient-bg'); return e ? e.style.backgroundImage : ''; });

    await show('themes', 'sapphire.json');
    frame = await openTab(t);
    const was = await behind(frame);
    await put(frame, `${TAB} [data-rows="stops"] .gb-row:nth-child(1) [type="color"]`, '#ff0000');
    await t.until('the theme\'s page', async () => { const got = await behind(frame); return (got !== was && got.includes('rgb(255, 0, 0)')) || got; });

    await show('gradients', 'neon_drift.json');
    frame = await openTab(t);
    await title('Neon Drift');
    const before = await outside();
    await put(frame, `${TAB} [data-set="gradientAngle"]`, 20);
    await t.until('the gradient behind the mock', async () => { const got = await outside(); return got !== before || got; });
    await title('Your gradient');
    await put(frame, `${TAB} [data-set="gradientAngle"]`, 135);
    await title('Neon Drift');

    await show('canvasFx', 'firefly_meadow.js');
    frame = await openTab(t);
    await press(frame, `${TAB} [data-set="gradientEnabled"]`);
    await t.until('a gradient in place of the animation', async () => { const got = await outside(); return got.includes('gradient(') || got; });
    frame = await openTab(t);
    t.is('the stops one begins with', (await rows(frame, TAB)).length, 3);
  },
  async 'on the home page the mock\'s Gradient tab works too, and the Studio opens with what was made there'(t) {
    await t.page.goto(new URL('../', t.page.url()).href);
    let frame = await openTab(t);
    await press(frame, `${TAB} [data-set="gradientEnabled"]`);
    await t.until('its first stops', async () => { frame = await openTab(t); const got = (await rows(frame, TAB)).length; return got === 3 || got; });
    await put(frame, `${TAB} [data-set="gradientAngle"]`, 20);
    await put(frame, `${TAB} [data-rows="stops"] .gb-row:nth-child(1) [type="color"]`, '#ff0000');
    await t.until('the page of the mock', async () => { const got = await behind(frame); return got.includes('rgb(255, 0, 0)') || got; });
    const link = await t.page.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.href).find((href) => /studio\/#.*gradient=/.test(href)));
    if (!link) throw new Error('no link to the Studio carries it');
    await t.page.goto(link);
    await t.mock();
    await t.until('the Studio', async () => { const got = JSON.parse(await shown(t.page, SIDE)); return (got.rows.length === 3 && got.rows[0][0] === '#ff0000' && Object.fromEntries(got.set).gradientAngle === '20') || got; });
  },
};
