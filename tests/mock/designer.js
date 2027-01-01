// The designer itself in the mock's Settings > Themes: its page out of the function (scripts/mock-designer.py), and
// what it has in place of a server (docs/assets/mock/designer.js)
const fs = require('fs');
const path = require('path');
const DATA = require('../../docs/assets/mock/designer.json');
const press = (at, css) => at.evaluate((c) => document.querySelector(c).click(), css);
const apply = (tab, name) => press(tab, `[aria-label="Apply ${name}"]`);
const gray = async (t) => (await t.mock()).evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-gray-900').trim());
const inMock = async (t) => (await t.mock()).evaluate(() => ({ mode: document.documentElement.dataset.theme, fx: document.querySelectorAll('#owui-theme-canvas-bg').length, css: document.getElementById('theme-customCss').textContent.trim(), same: window.__same }));
const stay = async (t) => (await t.mock()).evaluate(() => { window.__same = true; });
const gallery = (tab) => tab.evaluate(() => [...document.querySelectorAll('[data-action="load-theme"]')].map((b) => b.getAttribute('aria-label').replace('Apply ', '')));
const download = async (t, act) => { const [file] = await Promise.all([t.page.waitForEvent('download'), act()]); return JSON.parse(fs.readFileSync(await file.path(), 'utf8')); };
const both = ({ dark, light }) => ({ dark, light });
const made = (tab) => tab.evaluate(() => JSON.stringify(['dark', 'light'].map((m) => Object.entries(Theme.now.modes[m]).sort(([a], [b]) => (a < b ? -1 : 1)))));
const day = (more) => { const d = new Date(Date.now() + more * 864e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };

module.exports = {
  async 'it is the page of the function that is here, with all its tabs, and its galleries are not empty'(t) {
    const version = /^version: (.+)$/m.exec(fs.readFileSync(path.join(__dirname, '..', '..', 'event-function', 'theme_designer_pro_event.py'), 'utf8'))[1].trim();
    t.is('the version in designer.json', DATA.version, version);
    for (const of of ['p', 'a']) {
      const tab = await t.designer(null, of);
      t.is('its tabs', await tab.evaluate(() => [...document.querySelectorAll('.tabs .tab')].map((e) => e.dataset.tab)), ['themes', 'lch', 'custom', 'canvas', 'bg', 'surfaces', 'backgrounds']);
      t.is('whose theme it is', [await tab.locator('#tdp-personal-badge').count(), await tab.locator('#schedule-btn').count()], of === 'p' ? [1, 0] : [0, 1]);
      if ((await gallery(tab)).length < 4) throw new Error('its gallery has ' + await gallery(tab));
      await t.until('the community\'s themes', async () => { const n = await tab.locator('[data-action="install-community"]').count(); return n > 100 || n; });
      for (const [name, css] of [['canvas', '[data-action="load-canvas"]'], ['custom', '[data-action="load-css"]'], ['bg', '[data-action="apply-gradient"]']]) {
        await t.designer(name, of);
        if (await tab.locator(css).count() < 2) throw new Error(`the gallery of ${name} is empty`);
      }
    }
  },
  async 'a slider changes the mock and the Studio while it moves, and theirs moves the designer\'s'(t) {
    await t.mock();
    await stay(t);
    const tab = await t.designer('lch'), slider = tab.locator('#sl-h'), at = await slider.boundingBox(), y = at.y + at.height / 2;
    await t.page.mouse.move(at.x + at.width * 0.3, y);
    await t.page.mouse.down();
    for (let i = 1; i <= 20; i++) await t.page.mouse.move(at.x + at.width * (0.3 + i * 0.02), y);
    await t.until('the Studio under way', async () => Math.abs(await t.page.inputValue('#h') - 252) < 6 || t.page.inputValue('#h'));
    await t.page.mouse.up();
    const hue = await slider.inputValue();
    await t.until('all three', async () => { const got = [await t.page.inputValue('#h'), (await gray(t)).split(' ')[2]?.replace(')', '')]; return got.every((h) => h === hue) || [hue, ...got]; });
    await t.page.locator('#h').fill('140');
    await t.until('the designer\'s slider', async () => await slider.inputValue() === '140' || slider.inputValue());
    await press(tab, '#undo-btn');
    await t.until('one step back', async () => await t.page.inputValue('#h') === hue || t.page.inputValue('#h'));
    t.is('the same mock', (await inMock(t)).same, true);
  },
  async 'it changes the mode of everything, and everything that of it'(t) {
    await t.mock();
    await stay(t);
    const tab = await t.designer('lch'), mode = () => tab.evaluate(() => [Theme.shown, document.body.classList.contains('light-mode')].join());
    await tab.locator('button', { hasText: 'Light' }).first().click();
    await t.until('the mock in Light', async () => (await inMock(t)).mode === 'light' || 'dark');
    t.is('the Studio', await t.page.getAttribute('#mode-seg [data-mode="light"]', 'aria-pressed'), 'true');
    await t.mode('dark');
    await t.until('the designer in Dark', async () => await mode() === 'dark,false' || mode());
    t.is('the same mock', (await inMock(t)).same, true);
  },
  async 'a theme of its gallery goes on with all it has, and one of the community\'s can be added'(t) {
    const tab = await t.designer('themes'), [first] = await gallery(tab);
    await stay(t);
    await apply(tab, first);
    await t.until('its CSS in the mock', async () => (await inMock(t)).css.length > 500 || 'none');
    const file = await download(t, () => t.page.click('#download'));
    t.is('the Studio has what the designer has', JSON.stringify(Object.keys(both(file)).map((m) => [file[m].customCSS, file[m].canvasScript, file[m].accent])), JSON.stringify(JSON.parse(await made(tab)).map((m) => Object.fromEntries(m)).map((m) => [m.customCSS, m.canvasScript, m.accent])));
    const count = (await gallery(tab)).length;
    await t.until('the community\'s themes', async () => await tab.locator('[data-action="install-community"]').count() > 100 || 'not there');
    // The first can be one that is there already, which would only be updated
    await press(tab, '[data-action="install-community"]:not(.installed)');
    // It is downloaded first, which takes its time on a busy machine
    await t.until('one more', async () => (await gallery(tab)).length === count + 1 || tab.evaluate(() => 'the designer says ' + [...document.querySelectorAll('[class*="toast"]')].map((e) => e.textContent.trim()).join(' | ')), 20000);
    t.is('the same mock', (await inMock(t)).same, true);
    // Its gallery is there again when the tab is opened anew
    await (await t.mock()).evaluate(() => window.__tdpDialogs.settings('p:About'));
    t.is('the gallery afterwards', (await gallery(await t.designer('themes'))).length, count + 1);
  },
  async 'custom CSS reaches the mock, the file and the Studio after a reload, but no link'(t) {
    const tab = await t.designer('custom'), css = '.brand-name { letter-spacing: 7px; }';
    await tab.evaluate((text) => { const e = document.getElementById('custom-css-editor'); e.value = text; e.dispatchEvent(new Event('input', { bubbles: true })); if (!document.getElementById('toggle-custom-css').checked) document.getElementById('toggle-custom-css').click(); }, css);
    await t.until('the mock', async () => (await inMock(t)).css.includes('7px') || (await inMock(t)).css);
    if (!(await download(t, () => t.page.click('#download'))).dark.customCSS.includes(css)) throw new Error('the file is without it');
    await t.page.evaluate(() => dispatchEvent(new Event('pagehide')));
    await t.page.reload();
    await t.until('after a reload', async () => (await inMock(t)).css.includes('7px') || 'not there');
    const theme = { made: { dark: { customCSS: 'body { display: none }', customCssEnabled: true }, light: {} }, m: { dark: { h: 200, c: 20, l: 20 } } };
    await t.page.evaluate(() => localStorage.clear());
    await t.page.goto(t.page.url().split(/[?#]/)[0] + '?link#s=' + Buffer.from(JSON.stringify(theme)).toString('base64url'));
    await t.until('the link\'s hue', async () => await t.page.inputValue('#h') === '200');
    t.is('CSS out of a link', (await inMock(t)).css, '');
  },
  async 'a scheduled theme goes on and off by itself, and a changed one stays'(t) {
    const tab = await t.designer('themes', 'a'), before = await gray(t), name = (await gallery(tab))[1];
    const schedule = async () => {
      await press(tab, '#schedule-btn');
      await press(tab, '#schedule-new');
      await tab.selectOption('#schedule-theme', { label: name });
      await t.put(tab, '#schedule-start-day', day(0));
      await t.put(tab, '#schedule-end-day', day(2));
      await tab.click('#schedule-save');
      await t.until('the theme', async () => await gray(t) !== before || 'as before');
      await tab.waitForSelector('#tdp-schedule');
    };
    await schedule();
    await press(tab, '#tdp-schedule [data-action="schedule-end"]');
    await t.until('the one from before', async () => await gray(t) === before || gray(t));
    await t.page.waitForTimeout(2500);  // it looks every two seconds
    t.is('it stays off', await gray(t), before);
    await schedule();
    await tab.evaluate(() => document.getElementById('tab-btn-surfaces').click());
    await press(tab, '[data-look="glass"]');
    await press(tab, '#schedule-btn');
    await press(tab, '#schedule-list [data-entry], #schedule-list [data-action="schedule-edit"]');
    await press(tab, '#schedule-end-now');
    await t.until('what the designer says', async () => /yours stayed/.test(await tab.locator('#tdp-schedule').innerText().catch(() => '')) || tab.locator('#tdp-schedule').innerText().catch(() => 'nothing'));
    if (await gray(t) === before) throw new Error('the changed one is gone');
    await press(tab, '[data-action="schedule-back"]');
    await t.until('the one from before, by hand', async () => await gray(t) === before || gray(t));
  },
  async 'its AI knows colors by their names, and says that no model runs'(t) {
    const tab = await t.designer('lch'), ask = async (words) => { await press(tab, '#ai-consult-btn'); await t.put(tab, '#ai-consult-input', words); await press(tab, '#ai-consult-go'); };
    await ask('something nice');
    await t.until('its answer', async () => /No model runs in this preview/.test(await tab.locator('#ai-consult-status').innerText()) || tab.locator('#ai-consult-status').innerText());
    await press(tab, '#ai-consult-cancel');
    await ask('warm copper at night');
    await t.until('copper', async () => await t.page.inputValue('#h') === '45' || t.page.inputValue('#h'));
  },
  async 'a theme of one\'s own is in use from its first change, until Use instance theme brings back the other'(t) {
    const inUse = async () => (await t.mock()).evaluate(() => document.querySelector('.set-item:has(.set-dot)').dataset.tab);
    let tab = await t.designer('lch', 'p');
    const before = await gray(t);
    t.is('at first', await inUse(), 'a:Themes');
    await t.put(tab, '#sl-h', 33);
    await t.until('one\'s own', async () => await inUse() === 'p:Themes' || inUse());
    await press(tab, '#tdp-use-instance-btn');
    await tab.getByRole('button', { name: 'Use instance theme' }).last().click();
    await t.until('the instance\'s', async () => (await inUse() === 'a:Themes' && await gray(t) === before) || [await inUse(), await gray(t)]);
    tab = await t.designer('lch', 'p');
    await t.until('the designer with it', async () => await tab.inputValue('#sl-h').catch(() => '') !== '33' || 'still the other');
  },
  async 'Escape closes what is open in it first and then Settings, and it opens with the tab it had'(t) {
    const tab = await t.designer('surfaces'), isOpen = async () => (await t.mock()).evaluate(() => !!document.querySelector('.set-panel'));
    await tab.click('#ai-consult-btn');
    await t.page.keyboard.press('Escape');
    await t.until('the dialog closed', async () => !await tab.locator('#ai-consult-modal').isVisible() || 'open');
    t.is('Settings', await isOpen(), true);
    await t.page.keyboard.press('Escape');
    await t.until('Settings closed', async () => !await isOpen() || 'open');
    const again = await t.designer();
    t.is('its tab', await again.getAttribute('#tab-btn-surfaces', 'aria-selected'), 'true');
  },
  async 'its files and its copies are real, and its links open in a tab of their own'(t) {
    const tab = await t.designer('themes'), [name] = await gallery(tab);
    const theme = await download(t, () => press(tab, '[data-action="export-theme"]'));
    t.is('the exported theme', [theme.name, typeof theme.dark.h], [name, 'number']);
    await t.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});  // Firefox has no such permission
    await (await t.mock()).evaluate(() => window.addEventListener('copy', () => {}));
    await tab.evaluate(() => { window.__copied = ''; document.addEventListener('copy', () => { window.__copied = document.activeElement.value; }); document.getElementById('tab-btn-lch').click(); });
    await tab.locator('[data-control="hex"]').first().click();
    await t.until('a copied color', async () => /^#[0-9a-f]{6}$/.test(await tab.evaluate(() => window.__copied)) || tab.evaluate(() => window.__copied));
    await t.designer('themes');
    await t.until('a link', async () => await tab.locator('a[href*="silentoplayz.github.io"]').count() > 0);
    const [opened] = await Promise.all([t.context.waitForEvent('page'), tab.locator('a[href*="silentoplayz.github.io"]').first().click()]);
    t.is('who opened it', await opened.evaluate(() => window.opener).catch(() => null), null);
    await opened.close();
  },
  async 'on the home page the page around wears what it makes, and the Studio goes on with it'(t) {
    await t.page.goto(new URL('../', t.page.url()).href);
    await t.page.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    await t.page.click('#reset-hue');
    const tab = await t.designer('bg');
    await tab.evaluate(() => { if (!document.getElementById('toggle-gradient-bg').checked) document.getElementById('toggle-gradient-bg').click(); });
    await press(tab, '[data-action="apply-gradient"]');
    await t.until('the mock', async () => (await t.mock()).evaluate(() => getComputedStyle(document.body).backgroundImage.includes('gradient(') || 'none'));
    await t.until('the page', async () => t.page.evaluate(() => [...document.querySelectorAll('#world *')].some((e) => /gradient\(/.test(getComputedStyle(e).backgroundImage)) || 'none'));
    const want = await made(tab);
    await t.page.click('#to-studio');
    await t.mock();
    await t.until('the Studio', async () => { const inner = await t.designer('bg');
      // It may say more, such as what a field is by default
      const got = JSON.parse(await made(inner)).map((m) => Object.fromEntries(m));
      const other = JSON.parse(want).flatMap((m, i) => m.filter(([key, value]) => JSON.stringify(got[i][key]) !== JSON.stringify(value)).map(([key]) => key));
      return !other.length || other;
    });
  },
  async 'in the gallery it changes the theme that is previewed or looked at, and nothing else'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    const title = (want) => t.until('the title', async () => { const got = await t.page.textContent('#preview-title'); return got === want || got; });
    for (const [kind, file, name] of [['gradients', 'neon_drift.json', 'Neon Drift'], ['canvasFx', 'firefly_meadow.js', 'Firefly Meadow'], ['themes', 'sapphire.json', 'Sapphire']]) {
      await t.page.evaluate(async ([k, f]) => window.openPreview((await window.TDPUI.loadCatalog())[k].find((x) => x.file === f), k), [kind, file]);
      await title(name);
      const tab = await t.designer('lch'), before = await gray(t);
      await tab.evaluate(() => { if (!document.getElementById('toggle-palette-enabled').checked) document.getElementById('toggle-palette-enabled').click(); });
      await t.put(tab, '#sl-c', 90);
      await t.put(tab, '#sl-h', 20);
      await t.until(`another color with ${name}`, async () => await gray(t) !== before || before);
      await title('Your theme');
      await t.page.evaluate(() => document.getElementById('preview-close-btn').click());
    }
  },
};
