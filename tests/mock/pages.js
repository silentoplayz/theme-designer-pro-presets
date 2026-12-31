// The website's pages around the mock (docs/assets/site.css)
const PAGES = { home: '../', docs: '../docs/', gallery: '../gallery/', studio: '../studio/' };

module.exports = {
  async 'the pages are larger where there is room, nothing sticks out, and the header is the same on every page'(t) {
    const base = t.page.url(), lines = Array.from({ length: 60 }, (_, i) => `<h2>Section ${i}</h2><p>Text</p>`).join('');
    // A long page with many sections stands in for the text of Docs
    await t.context.route('**/assets/vendor/*', (route) => route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'text/javascript',
      body: /marked/.test(route.request().url()) ? `window.marked = { parse: () => ${JSON.stringify(lines)} };` : 'window.DOMPurify = { sanitize: (html) => html };',
    }));
    // How much larger, how wide the content is where the window is wider than that, and the Studio's panel
    for (const [width, height, zoom, wide, panel] of [
      [1300, 800, 1, 0, 420], [1400, 800, 1.1, 0, 420], [1536, 800, 1.2, 0, 420], [1920, 800, 1.2, 1733, 504], [1920, 1080, 1.3, 1747, 504],
      [2560, 800, 1.2, 2237, 504], [2560, 1290, 1.5, 2316, 504], [3840, 2000, 2, 3408, 630],
    ]) {
      await t.page.setViewportSize({ width, height });
      const headers = new Set();
      for (const [name, at] of Object.entries(PAGES)) {
        await t.page.goto(new URL(at, base).href);
        if (name === 'docs') await t.page.waitForSelector('.docs-toc > .toc-link', { timeout: 8000 });
        const got = await t.page.evaluate(() => {
          const box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.width, r.height].map(Math.round); };
          window.scrollTo({ top: 1200, behavior: 'instant' });
          const side = document.querySelector('.docs-side'), page = document.documentElement;
          return {
            header: [box('.site-header'), box('.brand'), box('.nav')].join(' '), content: Math.round(document.querySelector('.site-footer .container, .studio-panel').getBoundingClientRect().width),
            wider: page.scrollWidth - page.clientWidth, below: side ? Math.max(0, Math.round(side.getBoundingClientRect().bottom - innerHeight)) : 0,
          };
        });
        headers.add(got.header);
        t.is(`${name} at ${width}: what sticks out to the right, and below`, [got.wider, got.below], [0, 0]);
        if (name === 'studio') t.is(`the panel at ${width} × ${height}`, got.content, panel);
        else if (wide) t.is(`${name} at ${width} × ${height}: the width of its content`, got.content, wide);
      }
      t.is(`the header at ${width} × ${height}`, headers.size, 1);
      t.is(`its height at ${width} × ${height}`, Number([...headers][0].split(' ')[0].split(',')[2]), Math.round(64 * zoom));
    }
  },
  async 'in a wide window the gallery\'s drawer ends with the window, and a click in the Studio\'s mock lands where the mouse is'(t) {
    const base = t.page.url();
    await t.page.setViewportSize({ width: 2560, height: 1200 });
    await t.page.goto(new URL(PAGES.gallery, base).href);
    await t.page.locator('.card-title').first().click({ force: true }); // the whole card opens it
    await t.until('the drawer', () => t.page.evaluate(() => { const r = document.querySelector('.drawer').getBoundingClientRect(); return [r.top, r.right, r.bottom].map(Math.round).join() === '0,2560,1200' || [r.top, r.right, r.bottom]; }));
    await t.page.goto(new URL(PAGES.studio, base).href);
    const frame = await t.mock(), part = await frame.evaluate(() => {
      const r = [...document.querySelectorAll('[data-page="workspace"]')].find((e) => e.getClientRects().length).getBoundingClientRect();
      return [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight];
    });
    // By the mouse: Playwright's own clicks miss in a frame that is scaled
    const at = await t.page.evaluate(([x, y]) => { const r = [...document.querySelectorAll('.studio .viewport iframe')].pop().getBoundingClientRect(); return [r.left + x * r.width, r.top + y * r.height]; }, part);
    // The splash screen lies over the mock until it is there
    await t.until('the mock under the mouse', () => t.page.evaluate((point) => { const top = document.elementFromPoint(...point); return top.tagName === 'IFRAME' || top.className; }, at));
    await t.page.mouse.click(...at);
    await t.until('Workspace', () => frame.evaluate(() => { const title = document.querySelector('.page-tab:not(.off) .t'); return title?.textContent === 'Models' || String(title?.textContent); }));
  },
  async 'a direct link to a theme shows it in the mock, not just its picture, however slowly the preview loads'(t) {
    await t.context.route('**/assets/preview.js*', async (route) => { await new Promise((r) => setTimeout(r, 2500)); await route.continue(); });
    await t.page.goto(new URL(PAGES.gallery + '#themes?p=sapphire.json', t.page.url()).href);
    await t.until('the drawer', () => t.page.locator('.drawer .drawer-visual img').first().isVisible());
    await t.until('the mock in it', () => t.page.locator('.drawer .drawer-live.drawn iframe').count().then((n) => n === 1 || n));
  },
  async 'Open WebUI\'s splash screen stands in the Studio and on Home until the mock is there, in the mode it will have'(t) {
    await t.context.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      const msg = document.querySelector('.viewport-msg'), logo = msg && getComputedStyle(msg, '::after');
      if (msg) window.__splash = [msg.hidden, msg.innerText.trim(), getComputedStyle(msg).backgroundColor, /url\("([^"]+)"/.exec(logo.backgroundImage)[1]];
    }));
    for (const at of [PAGES.studio, PAGES.home]) {
      await t.page.goto(new URL(at, t.page.url()).href);
      const [hidden, text, color, logo] = await t.page.evaluate(() => window.__splash);
      t.is('while it loads', [hidden, text, color], [false, 'Loading the preview…', 'rgb(0, 0, 0)']);
      t.is('its logo', await t.page.evaluate((src) => new Promise((done) => { const img = new Image(); img.onload = () => done(img.naturalWidth); img.onerror = () => done(0); img.src = src; }), logo), 500);
      if (at === PAGES.home) await t.page.locator('#demo-viewport').scrollIntoViewIfNeeded();
      await t.mock();
      await t.until('gone', () => t.page.locator('.viewport-msg').isHidden());
    }
    await t.page.goto(new URL('studio/', t.page.url()).href);
    await t.mode('light');
    t.is('in Light', await t.page.locator('.viewport-msg').evaluate((msg) => { msg.hidden = false; const now = getComputedStyle(msg).backgroundColor; msg.hidden = true; return now; }), 'rgb(255, 255, 255)');
  },
  async 'no page asks Google for anything: the fonts are the website\'s own, and the licenses of others are a click away'(t) {
    const base = t.page.url(), asked = [];
    t.page.on('request', (request) => asked.push(request.url()));
    for (const [name, at] of Object.entries(PAGES)) {
      await t.page.goto(new URL(at, base).href);
      const got = await t.page.evaluate(async () => {
        const loaded = await Promise.all(['400 16px Geist', '400 16px "Geist Mono"', 'italic 400 16px "Instrument Serif"'].map((font) => document.fonts.load(font).then((faces) => faces.length)));
        const link = document.querySelector('a[href$="LICENSES.txt"]');
        return { loaded, license: await fetch(link.href).then((r) => r.text()) };
      });
      t.is(`${name}: its fonts`, got.loaded, [1, 1, 1]);
      t.is(`${name}: whose licenses`, ['Open WebUI Inc.', 'Tailwind Labs', 'Luca Burgio', 'Cole Bemis', 'Lucide Icons'].filter((who) => !got.license.includes('Copyright (c)') || !got.license.includes(who)), []);
    }
    t.is('what Google was asked for', asked.filter((url) => /(google|googleapis|gstatic)\.com$/.test(new URL(url).hostname)), []);
  },
  async 'Docs loads its scripts and draws its badges and diagrams from here, not from elsewhere'(t) {
    const asked = [];
    t.page.on('request', (request) => asked.push(new URL(request.url()).hostname));
    await t.page.goto(new URL(PAGES.docs + '#function', t.page.url()).href);
    await t.page.waitForSelector('#doc-content .doc-badge', { timeout: 8000 });
    t.is('its badges', (await t.page.locator('.doc-badge').allTextContents()).some((text) => /^version\d+\.\d+\.\d+$/.test(text)), true);
    await t.page.evaluate(() => document.querySelector('#doc-content code.language-mermaid').scrollIntoView());
    await t.page.waitForSelector('.doc-diagram svg', { timeout: 15000 });
    t.is('who was asked', [...new Set(asked)].filter((host) => !['127.0.0.1', 'raw.githubusercontent.com'].includes(host)), []);
  },
  async 'the picture for links to the site can be drawn'(t) {
    // scripts/render-og-image.js does it on GitHub, but only when the gallery has grown
    await t.context.route('**/__og.html', (route) => route.fulfill({ contentType: 'text/html', path: require('path').join(__dirname, '../../scripts/og-image.html') }));
    await t.page.goto(new URL('../__og.html', t.page.url()).href);
    const og = () => t.page.evaluate(() => window.__og && (window.__og.error || window.__og.chips.length));
    await t.until('the picture', async () => (await og()) !== undefined || 'not there');
    t.is('its chips', await og(), 4);
  },
};
