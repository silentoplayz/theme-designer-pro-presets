// Links in the mock: each opens something in it, or can't be clicked
const call = (frame, what, ...args) => frame.evaluate(([w, a]) => window.__tdpPages.machines[w](...a), [what, args]);
// Presses it as the keyboard would, and says whether the browser was kept from following it
const press = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].map((a) => { const e = new MouseEvent('click', { bubbles: true, cancelable: true }); let kept; window.addEventListener('click', (x) => { kept = x.defaultPrevented; x.preventDefault(); }, { once: true }); a.dispatchEvent(e); return kept !== false && e.defaultPrevented && kept; }), selector);
const looks = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].map((a) => { const now = getComputedStyle(a), up = getComputedStyle(a.parentElement); return now.pointerEvents === 'none' && now.color === up.color && now.textDecorationLine === 'none'; }), selector);

module.exports = {
  async 'an address from outside is text: in the README of the repository, in a message, in a banner and a page of code'(t) {
    const frame = await t.mock(), OUT = 'a[href^="http"]', started = [];
    t.page.on('framenavigated', (f) => started.push(f.url()));
    await call(frame, 'files', 'Presets repo', 'README.md');
    await frame.waitForSelector('[data-rich] ' + OUT);
    t.is('looks', (await looks(frame, '[data-rich] ' + OUT)).every(Boolean), true);
    t.is('pressed', (await press(frame, '[data-rich] ' + OUT)).every(Boolean), true);
    await frame.locator('[data-rich] ' + OUT).first().evaluate((a) => a.dispatchEvent(new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true })) && (() => { throw new Error('a middle click is followed'); })());
    // Not one that is only an anchor, or a path of the website, either
    for (const href of ['#install', 'gallery/', '../docs/', '/site/repo', '//example.com', 'mailto:a@example.com']) {
      await frame.evaluate((to) => { const a = document.createElement('a'); a.href = to; a.setAttribute('href', to); a.dataset.trial = ''; a.textContent = to; document.querySelector('[data-rich]').append(a); }, href);
      t.is(href, [await looks(frame, '[data-trial]'), await press(frame, '[data-trial]')], [[true], [true]]);
      await frame.evaluate(() => document.querySelector('[data-trial]').remove());
    }
    await frame.evaluate(() => { window.__tdpPages.closeModal(); window.__tdpPages.open('code-preview', { code: '<!doctype html><a href="https://example.com">out</a><a href="#here">here</a><p style="margin-top: 3000px" id="here">There</p>' }); });
    const at = await (await frame.waitForSelector('iframe[title="Preview"]')).contentFrame();
    await at.waitForSelector('a');
    t.is('a page of code starts as it did', await at.evaluate(() => document.compatMode), 'CSS1Compat');
    t.is('its links', await at.evaluate(() => [...document.querySelectorAll('a')].map((a) => [a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })), scrollY > 1000])), [[false, false], [false, true]]);
    await t.page.waitForTimeout(300);
    t.is('nothing else was loaded', started.filter((url) => /^https?:/.test(url)), []);
  },
  async 'links to things in the mock still open them, and none of its own leads outside'(t) {
    const frame = await t.mock(), title = () => frame.evaluate(() => document.querySelector('.page-tab:not(.off) .t')?.textContent);
    await frame.evaluate(() => window.__tdpPages.follow('/notes/gallery-picks'));
    await frame.waitForSelector('.ProseMirror a[href^="/themes/"], [contenteditable] a[href^="/themes/"]');
    t.is('can be clicked', (await looks(frame, '[contenteditable] a[href^="/"]')).some(Boolean), false);
    await frame.evaluate(() => window.__tdpPages.follow('/notes/questions'));
    await frame.waitForSelector('[contenteditable] a[href="/channels/help"]');
    await frame.evaluate(() => document.querySelector('[contenteditable] a[href="/channels/help"]').click());
    await t.until('the channel', async () => { const got = await title(); return got === 'help' || String(got); });
    const dead = await frame.evaluate(() => (JSON.stringify(window.__tdpPages.contents).match(/\]\((?!\/(notes|canvases|artifacts|channels|chats|tasks|teams|workspace|s|themes|palette|pictures|folders|library)\/)[^)\s]*\)/g) || []));
    t.is('in what is written here', dead.filter((it) => /\]\((\/|https?:)/.test(it)), []);
  },
  async 'a file or a link let go where nothing takes it stays out of the frame'(t) {
    const frame = await t.mock();
for (const what of ['Files', 'text/uri-list']) t.is(what, await frame.evaluate((kind) => ['dragover', 'drop'].map((type) => { const load = new DataTransfer(); if (kind === 'Files') load.items.add(new File(['x'], 'x.txt')); else load.setData(kind, 'https://example.com'); return !document.querySelector('.owui').dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: load })); }), what), [true, true]);
  },
};
