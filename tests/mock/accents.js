// The accents: what the Studio and the mock's Themes tab say about each, and what the switch colors
const now = (frame, selector, name, part) => frame.evaluate(([s, n, p]) => { const el = document.querySelector(s); return el ? getComputedStyle(el, p).getPropertyValue(n) : 'nothing there'; }, [selector, name, part]);
const says = (t) => t.page.locator('#accents p').allInnerTexts();
const set = (t, i, color) => t.page.locator('#accents input[type="color"]').nth(i).evaluate((el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); }, color);

module.exports = {
  async 'each accent says what uses it, and the switch lets Open WebUI show all three'(t) {
    let frame = await t.mock();
    t.is('a blank theme', await says(t), Array(3).fill('Not used by this theme'));
    await set(t, 0, '#ff8800'); await set(t, 1, '#00aa44'); await set(t, 2, '#aa00ff');
    const send = () => now(frame, '#send-message-button', 'background-color'), row = () => now(frame, '.side-item.active', 'background-color'), marked = () => now(frame, 'main', 'background-color', '::selection');
    const before = [await row(), await marked()];
    await frame.evaluate(() => { const el = document.createElement('div'); el.className = 'markdown-prose'; el.innerHTML = '<a href="/notes/start" id="t-in">in</a><a href="https://example.com" id="t-out">out</a><button role="switch" aria-checked="true" id="t-on"><span></span></button><button role="switch" aria-checked="false" id="t-off"></button><blockquote id="t-q">q</blockquote><i id="t-blue" style="background: var(--color-blue-500)"></i>'; document.querySelector('main').append(el); });
    const look = async () => ({ link: await now(frame, '#t-in', 'color'), on: await now(frame, '#t-on', 'background-color'), blue: await now(frame, '#t-blue', 'background-color'), quote: await now(frame, '#t-q', 'border-left-color') });
    const ORANGE = 'rgb(255, 136, 0)', plain = await look();
    t.is('off: nothing has them', Object.values(plain).filter((color) => [ORANGE, 'rgb(170, 0, 255)'].includes(color)), []);
    await t.page.locator('#accents-in-app').evaluate((el) => el.click());
    await t.until('on', async () => { const got = JSON.stringify(await look()); return got === JSON.stringify({ link: ORANGE, on: ORANGE, blue: ORANGE, quote: 'rgb(170, 0, 255)' }) || got; });
    t.is('a link that leads nowhere, and a switch that is off', [await now(frame, '#t-out', 'color') === ORANGE, await now(frame, '#t-off', 'background-color') === ORANGE], [false, false]);
    t.is('the count of unread notifications, which is Open WebUI\'s own markup', await now(frame, '.owui .bg-sky-500', 'background-color'), ORANGE);
    t.is('its number is readable on it', /^(oklch\(0 |rgb\(0, 0, 0\))/.test(await now(frame, '.owui .bg-sky-500.text-white', 'color')), true);
    // As in Open WebUI, where a theme's own CSS comes after these rules
    await frame.evaluate(() => { const el = document.getElementById('theme-customCss'); window.wasCss = el.textContent; el.textContent += '.text-white:is(.bg-sky-500) { color: rgb(1, 2, 3) !important; } .markdown-prose blockquote { border-color: rgb(4, 5, 6) !important; }'; });
    t.is('custom CSS has the last word', [await now(frame, '.owui .bg-sky-500.text-white', 'color'), (await look()).quote], ['rgb(1, 2, 3)', 'rgb(4, 5, 6)']);
    await frame.evaluate(() => { document.getElementById('theme-customCss').textContent = window.wasCss; });
    t.is('the thumb is readable on it', /^(oklch\(0 |rgb\(0, 0, 0\))/.test(await now(frame, '#t-on > *', 'background-color')), true);
    t.is('the open chat and marked text', [await row() === before[0], await marked() === before[1]], [false, false]);
    t.is('what it says', await says(t), ['Links, switches, Send', 'Selected items', 'Marked text, quotes, lists']);
    await set(t, 0, '#0044ff');
    await t.until('at once in another color', async () => { const got = (await look()).link; return got === 'rgb(0, 68, 255)' || got; });
    // Another frame starts with it, and so does the mode it is linked with
    frame = await t.mode('light');
    t.is('in Light', await frame.evaluate(() => document.documentElement.hasAttribute('data-accents')), true);
    await frame.evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-part="lch"]').click(); });
    t.is('the tab in the mock', [await frame.locator('[data-accents-in-app]').isChecked(), await frame.locator('.td-accent small').allInnerTexts()], [true, ['Links, switches, Send', 'Selected items', 'Marked text, quotes, lists']]);
    await frame.locator('[data-accents-in-app]').evaluate((el) => el.click());
    await t.until('off out of the mock', async () => (await t.page.locator('#accents-in-app').isChecked()) === false || 'still on');
    t.is('and gone there', await frame.evaluate(() => document.documentElement.hasAttribute('data-accents')), false);
  },
  async 'a gallery theme says it too, and the switch is in the downloaded file'(t) {
    await t.mock();
    await t.page.selectOption('#preset', 'ascii_cloud_drift.json');
    await t.until('its accents', async () => { const got = JSON.stringify(await says(t)); return got === JSON.stringify(['Animation · Custom CSS', 'Animation · Custom CSS', 'Animation']) || got; });
    await t.mock();
    await t.page.locator('#accents-in-app').evaluate((el) => el.click());
    await t.page.locator('#download').scrollIntoViewIfNeeded();
    const [file] = await Promise.all([t.page.waitForEvent('download'), t.page.locator('#download').click()]);
    const theme = JSON.parse(require('fs').readFileSync(await file.path(), 'utf8'));
    t.is('in the file', [theme.dark.accentsInApp, theme.dark.accent], [true, '#ffc04d']);
  },
};
