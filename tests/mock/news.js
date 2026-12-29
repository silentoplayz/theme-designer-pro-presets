// See what's new in Settings > About (docs/assets/mock/news.js)
const fs = require('fs');
const path = require('path');
const versions = (file, head) => [...fs.readFileSync(path.join(__dirname, '..', '..', file), 'utf8').matchAll(head)].map((m) => m[1]);

module.exports = {
  async 'See what\'s new has every version of both release notes, in a tab each'(t) {
    const frame = await t.mock(), shown = () => frame.locator('[data-version]').evaluateAll((all) => all.map((e) => e.dataset.version));
    await frame.evaluate(() => window.__tdpDialogs.settings('p:About'));
    await frame.click('text=See what\'s new');
    const all = versions('event-function/CHANGELOG.md', /^## v?(\d[\d.]*)/gm), tool = versions('launcher/README.md', /^## .*What's New in (\d[\d.]*)/gm);
    await t.until('Theme Designer Pro', async () => { const got = await shown(); return got.join() === all.join() || got; });
    t.is('no marks of Markdown are left', /\*\*|\]\(|^#/m.test(await frame.innerText('[data-notes]')), false);
    t.is('its version', (await frame.innerText('[data-now]')), 'v' + all[0]);
    await frame.focus('[data-tab="function"]');
    await t.page.keyboard.press('ArrowRight');
    await t.until('the Launcher', async () => { const got = await shown(); return got.join() === tool.join() || got; });
    t.is('its title', await frame.innerText('.news-box h2'), 'What\'s New in Theme Designer Pro Launcher');
    await frame.click('text=Okay, Let\'s Go!');
    t.is('back in Settings', [await frame.locator('.news-box').count(), await frame.locator('.set-main').isVisible()], [0, true]);
  },
};
