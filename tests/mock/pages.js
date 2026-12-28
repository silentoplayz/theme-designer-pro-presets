// The website's pages around the mock (docs/assets/site.css)
const PAGES = { home: '../', docs: '../docs/', gallery: '../gallery/', studio: '../studio/' };

module.exports = {
  async 'Home and Docs are larger where there is room, nothing sticks out, and the header is the same on every page'(t) {
    const base = t.page.url(), lines = Array.from({ length: 60 }, (_, i) => `<h2>Section ${i}</h2><p>Text</p>`).join('');
    // Docs loads these two from elsewhere: a long page with many sections stands in for its text
    await t.context.route('https://cdnjs.cloudflare.com/**', (route) => route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'text/javascript',
      body: /marked/.test(route.request().url()) ? `window.marked = { parse: () => ${JSON.stringify(lines)} };` : 'window.DOMPurify = { sanitize: (html) => html };',
    }));
    for (const [width, zoom] of [[1300, 1], [1400, 1.1], [1536, 1.2], [2560, 1.2]]) {
      await t.page.setViewportSize({ width, height: 800 });
      const headers = new Set();
      for (const [name, at] of Object.entries(PAGES)) {
        await t.page.goto(new URL(at, base).href);
        if (name === 'docs') await t.page.waitForSelector('.docs-toc > .toc-link', { timeout: 8000 });
        const got = await t.page.evaluate(() => {
          const box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.width, r.height].map(Math.round); };
          window.scrollTo({ top: 1200, behavior: 'instant' });
          const side = document.querySelector('.docs-side'), page = document.documentElement;
          return {
            header: [box('.site-header'), box('.brand'), box('.nav')].join(' '), content: document.querySelector('.site-footer .container')?.getBoundingClientRect().width, // the Studio has none
            wider: page.scrollWidth - page.clientWidth, below: side ? Math.max(0, Math.round(side.getBoundingClientRect().bottom - innerHeight)) : 0,
          };
        });
        headers.add(got.header);
        t.is(`${name} at ${width}: what sticks out to the right, and below`, [got.wider, got.below], [0, 0]);
        if (width === 2560 && got.content) t.is(`${name}: the width of its content`, Math.round(got.content), Math.round(1264 * (name === 'gallery' ? 1 : zoom)));
      }
      t.is(`the header at ${width}`, headers.size, 1);
      t.is(`its height at ${width}`, Number([...headers][0].split(' ')[0].split(',')[2]), Math.round(64 * zoom));
    }
  },
};
