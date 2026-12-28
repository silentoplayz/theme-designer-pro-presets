// The gallery's full-screen preview, whose toolbar floats over the mock (docs/assets/preview.js)
const show = async (t, kind, file) => {
  await t.page.evaluate(async ([k, f]) => window.openPreview((await window.TDPUI.loadCatalog())[k].find((x) => x.file === f), k), [kind, file]);
  return t.mock();
};
const sized = (size, run) => Object.assign(run, { size });

module.exports = {
  'nothing starts under the toolbar, from the first moment on': sized({ width: 820, height: 900 }, async (t) => {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    // The second one has more in its toolbar, which wraps
    for (const [kind, file] of [['themes', 'amethyst.json'], ['canvasFx', 'ascii_koi_pond.js'], ['gradients', 'electric_aurora.json']]) {
      const frame = await show(t, kind, file);
      const [bar, built] = await t.page.evaluate(() => [document.querySelector('.preview-topbar').getBoundingClientRect().bottom, Number([...document.querySelectorAll('#preview-stage iframe')].pop().srcdoc.match(/--tdp-inset: (\d+)px/)[1])]);
      if (built < bar) throw new Error(`${file}: the toolbar ends at ${bar}, and the frame was built to start at ${built}`);
      const tops = await frame.evaluate(() => {
        const out = ['.panel-tab', '.brand'].map((s) => document.querySelector(s).getBoundingClientRect().top);
        window.__tdpDialogs.settings('p:Themes');
        return out.concat(document.querySelector('.td-head').getBoundingClientRect().top);
      });
      if (Math.min(...tops) < bar) throw new Error(`${file}: the toolbar ends at ${bar} and covers what starts at ${tops}`);
    }
  }),
  async 'UI Scale in the toolbar and in Settings is one setting'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    let frame = await show(t, 'themes', 'amethyst.json');
    const slider = t.page.locator('.preview-scale input');
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    await frame.click('.set-form [data-do="scale"]');
    await t.until('the toolbar', async () => { const got = await slider.inputValue(); return got === '1.1' || got; });
    await slider.fill('1.3');
    await t.page.locator('.preview-pill', { hasText: 'Light' }).click();
    await t.until('Settings after a new mode', async () => {
      frame = await t.mock();
      const got = await frame.evaluate(() => [document.documentElement.className, document.querySelector('.set-form [data-do="scale"]')?.textContent, getComputedStyle(document.documentElement).fontSize]);
      return JSON.stringify(got) === '["light","1.3x","20.8px"]' || got;
    });
  },
};
