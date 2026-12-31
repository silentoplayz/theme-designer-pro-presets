// The documentation (docs/docs/), and the page for an address that leads nowhere
const open = async (t, hash = '') => {
  await t.page.goto(new URL('../docs/' + hash, t.page.url()).href);
  await t.page.reload();
  await t.until('the page', async () => (await t.page.locator('#doc-content h1').count()) === 1 || await t.page.textContent('#doc-content'));
};
const place = (t, id) => t.page.evaluate((i) => Math.round(document.getElementById(i)?.getBoundingClientRect().top ?? NaN), id);

module.exports = {
  async 'the documentation opens on its start page, whose links all arrive, and each page leads to the next'(t) {
    const p = t.page;
    await open(t);
    t.is('the first page', [await p.locator('#doc-content h1').evaluate((h) => h.firstChild.data.trim()), await p.locator('.docs-page.is-current .t').textContent()], ['Start here', 'Start here']);
    for (const href of new Set(await p.locator('#doc-content a[href^="#"]:not(.heading-link)').evaluateAll((all) => all.map((a) => a.getAttribute('href'))))) {
      const [key, id] = decodeURIComponent(href.slice(1)).split('/');
      await p.evaluate((h) => { location.hash = h; }, href);
      await t.until(href, async () => (await p.locator('.docs-page.is-current').getAttribute('href')) === '#' + key && (await p.locator('#doc-content h1').count()) === 1);
      if (id && isNaN(await place(t, id)) && isNaN(await place(t, id.replace(/^-/, '')))) throw new Error(`${href} leads nowhere`);
    }
    await open(t);
    await p.click('.docs-next .is-next');
    await t.until('the next page', async () => (await p.locator('.docs-page.is-current .t').textContent()) === 'Event function' && (await p.locator('.docs-next .is-previous').count()) === 1);
    if (/\p{Extended_Pictographic}/u.test(await p.locator('#doc-content :is(h1, h2)').evaluateAll((all) => all.map((h) => h.textContent).join()))) throw new Error('a heading still opens with an emoji');
  },
  async 'the search finds sections in every page, and a hit opens at its place'(t) {
    const p = t.page, hits = p.locator('.docs-hit');
    await open(t);
    await p.keyboard.press('Control+k');
    await p.keyboard.type('worker offscreencanvas');
    await t.until('hits', async () => (await hits.count()) > 0);
    if (new Set(await p.locator('.docs-hit .s').allTextContents()).size < 2) throw new Error('only one page is searched');
    t.is('the contents meanwhile', [await p.isVisible('#docs-toc'), await p.isVisible('#docs-pages')], [false, false]);
    for (const word of ['volume', 'personal themes']) {
      await p.fill('#docs-filter', word);
      await t.until(word, async () => (await p.locator('.docs-hit mark').count()) > 0 && word.includes((await p.locator('.docs-hit mark').first().textContent()).toLowerCase()));
      const id = decodeURIComponent((await hits.first().getAttribute('href')).split('/')[1]);
      await hits.first().click();
      await t.until(`${id} at the top`, async () => { const top = await place(t, id); return (top > 40 && top < 200) || top; });
    }
    await p.fill('#docs-filter', 'zzzz');
    await t.until('no hits', async () => /Nothing found/.test(await p.textContent('#docs-results')));
    await p.fill('#docs-filter', '');
    t.is('the contents again', [await p.isVisible('#docs-toc'), await p.isVisible('#docs-pages'), await p.isVisible('#docs-results')], [true, true, false]);
  },
  async 'the page for an address that leads nowhere has only links that lead somewhere'(t) {
    const fs = require('fs'), path = require('path'), site = path.join(__dirname, '../../docs'), html = fs.readFileSync(path.join(site, '404.html'), 'utf8');
    const addresses = [...html.matchAll(/(?:href|src)="([^"#:]+)[^"]*"/g)].map((m) => m[1]).filter((a) => !a.startsWith('/') && a !== 'https');
    if (addresses.length < 12) throw new Error('only ' + addresses);
    t.is('missing', addresses.filter((a) => !fs.existsSync(path.join(site, a))), []);
  },
};
