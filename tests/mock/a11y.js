// What people need who use the website with a keyboard, a screen reader, one finger or little sight.
// axe-core finds more than this, but it is not part of the repository
const go = async (t, page) => {
  await t.page.goto(new URL('../' + page, t.page.url().replace(/\/(gallery|studio|docs)\/.*/, '/studio/')).href);
  if (/^gallery/.test(page)) await t.page.locator('#grid .card').first().waitFor();
  if (/^docs/.test(page)) await t.page.locator('#doc-content h2').first().waitFor();
  if (page === 'studio/') { await t.page.waitForFunction(() => document.querySelectorAll('#preset option').length > 5); await t.mock(); }
  if (page === '') await t.page.locator('#wall-rows .wear').first().waitFor();
};
const active = (t) => t.page.evaluate(() => { const e = document.activeElement; return e.id || e.getAttribute('aria-label') || e.textContent.trim(); });
const PAGES = ['', 'gallery/', 'studio/', 'docs/'];
// The contrast of two colors as the browser draws them, in the page
const CONTRAST = () => {
  const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  // `layers` from the lowest to the uppermost, each over the one before
  const drawn = (...layers) => { brush.clearRect(0, 0, 1, 1); for (const color of layers) { brush.fillStyle = color; brush.fillRect(0, 0, 1, 1); } return [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = (rgb) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  window.__contrast = (over, ...under) => { const [a, b] = [light(drawn(...under, over)), light(drawn(...under))].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
};

module.exports = {
  async 'text, fields and what is chosen have enough contrast at every hue and chroma that the sliders reach'(t) {
    await go(t, 'gallery/');
    await t.page.evaluate(CONTRAST);
    const low = await t.page.evaluate(() => {
      const root = document.documentElement, probe = document.body.appendChild(document.createElement('i')), low = [];
      root.style.transition = 'none';
      // At the top of the page the header is clear, over the scene. What is white goes under it on scrolling
      document.querySelector('.site-header').classList.add('is-scrolled');
      document.querySelectorAll('.site-header, .g-bar, .preview-box').forEach((e) => { e.style.transition = 'none'; });
      const color = (name) => { probe.style.color = `var(--${name})`; return getComputedStyle(probe).color; };
      const panel = (css) => getComputedStyle(document.querySelector(css)).backgroundColor;
      for (let h = 0; h <= 360; h += 15) for (const c of [0, 24, 50, 80]) {
        window.TDPSite.set({ h, c }, false);
        const pairs = [];
        for (const under of ['bg', 'bg-2', 'surface']) {
          for (const text of ['text', 'text-2', 'muted', 'faint', 'accent']) pairs.push([text, 4.5, color(under)]);
          pairs.push(['accent-line', 3, color(under)]);
        }
        for (const text of ['text', 'text-2', 'muted', 'accent']) pairs.push([text, 4.5, color('surface-3')]);
        pairs.push(['accent-ink', 4.5, color('accent')], ['field-line', 3, color('bg')], ['field-line', 3, color('bg-2')]);
        // These are see-through, and something white can lie under them
        for (const css of ['.site-header', '.g-bar', '.preview-box']) pairs.push(['muted', 4.5, '#fff', panel(css)]);
        for (const [over, least, ...under] of pairs) {
          const got = window.__contrast(color(over), ...under);
          if (got < least) low.push(`${over} on ${under} at ${h}, ${c}: ${got.toFixed(2)}`);
        }
      }
      return low;
    });
    t.is('too faint', low.slice(0, 5), []);
  },

  async 'every control has a name, and is 24 pixels large or has room around it'(t) {
    for (const [width, height] of [[1700, 1270], [390, 800]]) {
      await t.page.setViewportSize({ width, height });
      for (const page of PAGES) {
        await go(t, page);
        if (page === 'studio/') { await t.page.click('#bg-seg [data-bg="gradient"]'); await t.page.click('#grad-pick button:nth-child(3)'); }
        const bad = await t.page.evaluate(() => {
          const all = [...document.querySelectorAll('a[href], button, input, select, [role="tab"]')].filter((e) => e.checkVisibility() && !e.closest('.skip-link, .preview-overlay'));
          const boxes = all.map((e) => (e.matches('.switch input, .radio input') ? e.closest('label') : e).getBoundingClientRect());
          const called = (e) => (e.getAttribute('aria-label') || (e.labels && [...e.labels].map((l) => l.textContent).join('')) || e.textContent).trim();
          const said = (e) => `${e.tagName.toLowerCase()}.${e.className} ${called(e)}`;
          const nameless = all.filter((e) => !called(e)).map(said);
          const small = all.filter((e, i) => {
            const { width, height, left, top } = boxes[i];
            if ((width >= 23.9 && height >= 23.9) || getComputedStyle(e).display === 'inline' || e.matches('.linklike, .lede-link')) return false;
            // A circle of 24 pixels around its middle touches no other one
            const x = left + width / 2, y = top + height / 2;
            return boxes.some((r, n) => n !== i && !e.contains(all[n]) && !all[n].contains(e) && !all[n].matches('.gb-select, .card-open') && Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) < 11.9);
          }).map(said);
          return [nameless, small];
        });
        t.is(`${page || 'home'} at ${width}: without a name, too small`, bad.map((list) => list.slice(0, 4)), [[], []]);
      }
    }
  },

  async 'nothing gets the focus underneath what sticks to the top, and it can be seen there'(t) {
    await t.page.emulateMedia({ reducedMotion: 'reduce' });  // else the page glides there
    for (const [page, width] of [['gallery/', 1700], ['gallery/', 390], ['studio/', 1000], ['studio/', 390], ['docs/', 1700]]) {
      await t.page.setViewportSize({ width, height: 800 });
      await go(t, page);
      await t.page.evaluate(() => { const all = [...document.querySelectorAll('main button, main input, main a[href]')].filter((e) => e.checkVisibility()); all[Math.min(all.length - 1, 60)].focus(); });
      for (let i = 0; i < 40; i++) {
        await t.page.keyboard.press('Shift+Tab');
        const hidden = await t.page.evaluate(async () => {
          const e = document.activeElement;
          if (e.matches('iframe, body') || e.closest('.site-header, .g-bar')) return '';
          // The page may still be on its way there
          for (let last = NaN; last !== (last = e.getBoundingClientRect().top);) await new Promise((next) => { setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(next)), 60); });
          const { left, top, width, height } = (e.matches('.switch input') ? e.nextElementSibling : e.closest('.card') && e.matches('.card-open') ? e.closest('.card') : e).getBoundingClientRect();
          const isCovered = [0.1, 0.5, 0.9].every((part) => { const hit = document.elementFromPoint(left + width / 2, top + height * part); return !hit || hit.closest('.site-header, .g-bar, .studio-stage'); });
          return isCovered ? `${e.tagName} ${e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30)} at ${Math.round(top)}` : '';
        });
        t.is(`under a bar, ${page} at ${width}`, hidden, '');
      }
    }
  },

  async 'the gallery\'s tabs are one stop for the keyboard, and Ctrl+K goes to the search, not a key alone'(t) {
    const p = t.page, tabs = () => p.$$eval('.cat', (all) => all.map((e) => [e.dataset.category, e.getAttribute('aria-selected'), e.tabIndex]).filter((x) => x[1] === 'true' || x[2] === 0));
    await go(t, 'gallery/');
    await p.focus('#tab-themes');
    for (const [key, tab] of [['ArrowRight', 'canvasFx'], ['End', 'bundles'], ['ArrowRight', 'themes'], ['ArrowLeft', 'bundles'], ['Home', 'themes']]) {
      await p.keyboard.press(key);
      t.is(key, [await active(t), await tabs(), await p.getAttribute('#presets', 'aria-labelledby')], [`tab-${tab}`, [[tab, 'true', 0]], `tab-${tab}`]);
    }
    await p.keyboard.press('/');
    t.is('a key alone', await active(t), 'tab-themes');
    await p.keyboard.press((await p.textContent('#search-key')) === 'Ctrl K' ? 'Control+k' : 'Meta+k');
    t.is('with Ctrl', await active(t), 'search');
  },

  async 'the full-screen preview keeps the keyboard, gives it back, and its box can be moved without dragging'(t) {
    const p = t.page, opener = '#grid .card:nth-child(2) [data-act="preview"]';
    await go(t, 'gallery/#gradients');
    await p.focus(opener);
    await p.keyboard.press('Enter');
    await p.waitForSelector('#preview-overlay.open');  // its scripts come after the cards
    await t.until('the preview', async () => await p.locator('#preview-overlay.waiting, .coming').count() === 0 || 'still waiting');
    t.is('it is a dialog', await p.$eval('#preview-overlay', (e) => [e.getAttribute('role'), e.getAttribute('aria-modal'), e.getAttribute('aria-hidden'), e.contains(document.activeElement)]), ['dialog', 'true', 'false', true]);
    t.is('what is behind it', await p.$$eval('.skip-link, .site-header, main, .site-footer', (all) => all.map((e) => e.inert)), [true, true, true, true]);
    const place = () => p.$eval('.preview-box', (e) => { const r = e.getBoundingClientRect(); return [r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight ? 'outside' : '', r.top < innerHeight / 3 ? 'top' : 'bottom', r.left < innerWidth / 3 ? 'left' : 'right'].filter(Boolean).join(' '); });
    await p.focus('#preview-move-btn');
    const went = [await place()];
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Enter'); went.push(await place()); }
    t.is('the corners', went, ['bottom right', 'top right', 'top left', 'bottom left', 'bottom right']);
    await p.click('[data-step="1"]');
    await t.until('what is said', async () => /, 3 of \d+$/.test(await p.textContent('#preview-said')) || p.textContent('#preview-said'));
    await p.focus('#preview-close-btn');
    await p.keyboard.press('Escape');
    t.is('back at its button', await p.$eval(opener, (e) => [e === document.activeElement, document.querySelector('main').inert]), [true, false]);
    // Which mode is chosen is told
    await go(t, 'gallery/#themes?q=amethyst');
    await p.focus('#grid [data-act="preview"]');
    await p.keyboard.press('Enter');
    const modes = () => p.$$eval('.preview-pill', (all) => all.map((e) => e.getAttribute('aria-pressed')));
    await t.until('the modes', async () => (await modes()).join() === 'true,false' || modes());
    await p.locator('.preview-pill').nth(1).click();
    t.is('the other one', await modes(), ['false', 'true']);
  },

  async 'what is said after a press can be seen and heard in a dialog too, and a wrong address is told at its field'(t) {
    const p = t.page;
    await go(t, 'gallery/#bundles');
    await p.locator('.card-open').first().focus();
    await p.keyboard.press('Enter');
    // While the drawer slides in, what is fixed in it moves along
    await p.$eval('#drawer', (e) => Promise.all(e.getAnimations().map((a) => a.finished)));
    await p.click('#drawer .url-field button');
    await p.locator('.toast.show').waitFor();
    t.is('in front', await p.$eval('#toast', async (e) => { await Promise.all(e.getAnimations().map((a) => a.finished)); const r = e.getBoundingClientRect(); return [e.closest('dialog').id, e.getAttribute('role'), Math.round(r.left + r.width / 2 - innerWidth / 2)]; }), ['drawer', 'status', 0]);
    await p.click('#drawer [data-act="install"]');
    await p.fill('[name="base"]', 'http://');
    await p.keyboard.press('Enter');
    t.is('the field', await p.$eval('[name="base"]', (e) => [e === document.activeElement, e.getAttribute('aria-invalid'), Boolean(document.getElementById(e.getAttribute('aria-describedby')).textContent)]), [true, 'true', true]);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
    t.is('closed', [await p.locator('dialog[open]').count(), /^Details for/.test(await active(t))], [0, true]);
  },

  async 'whatever moves by itself can be paused, and stays so on the next page'(t) {
    // Cards out of view are not kept up to date by the browser, and nobody sees them
    const p = t.page, moving = () => p.evaluate(() => document.getAnimations().filter((a) => a.effect.getComputedTiming().endTime === Infinity && a.effect.target.checkVisibility({ contentVisibilityAuto: true })).length);
    const animated = () => p.locator('.thumb-grad[style*="animation"]').first().scrollIntoViewIfNeeded();
    await go(t, 'gallery/#gradients');
    await animated();
    if (!await moving()) throw new Error('nothing moves');
    await p.click('[data-motion]');
    await animated();
    t.is('paused', [await moving(), await p.textContent('[data-motion]')], [0, 'Play animations']);
    await go(t, '');
    t.is('on Home', [await moving(), await p.textContent('#bg-chips [aria-pressed="true"]')], [0, 'None']);
    await go(t, 'gallery/#gradients');
    await p.click('[data-motion]');
    await animated();
    if (!await moving()) throw new Error('nothing moves again');
  },

  async 'in the gradient\'s builder a point goes elsewhere and a color up in the list without dragging'(t) {
    const p = t.page, B = '#gradient-builder ';
    await p.click('#bg-seg [data-bg="gradient"]');
    await p.click('#grad-pick button:nth-child(3)');
    await p.click(B + '[value="linear"]');
    const colors = () => p.$$eval(B + '[data-rows="stops"] [type="color"]', (all) => all.map((e) => e.value));
    const before = await colors();
    await p.click(B + '[data-rows="stops"] .gb-row:nth-child(2) .gb-handle');
    t.is('one up', await colors(), [before[1], before[0], ...before.slice(2)]);
    t.is('the handle keeps the focus', await p.evaluate(() => [...document.querySelectorAll('[data-rows="stops"] .gb-handle')].indexOf(document.activeElement)), 0);
    await p.click(B + '[value="mesh"]');
    t.is('without a point', await p.isVisible(B + '.gb-place'), false);
    await p.focus(B + '.gb-select');
    await p.keyboard.press('Enter');
    await p.locator(B + '[data-axis="x"]').fill('90');
    await p.locator(B + '[data-axis="y"]').fill('10');
    t.is('the point', await p.$eval(B + '.gb-mesh .gb-dot', (e) => [e.style.left, e.style.top]), ['90%', '10%']);
  },

  async 'the pages fit a window of 320 pixels, and with the text spaced out'(t) {
    await t.page.setViewportSize({ width: 320, height: 640 });
    for (const page of PAGES) {
      await go(t, page);
      const wide = () => t.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      t.is(`${page || 'home'}: too wide by`, await wide(), 0);
      await t.page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }' });
      await t.page.setViewportSize({ width: 390, height: 640 });
      t.is(`${page || 'home'} spaced out: too wide by`, await wide(), 0);
      await t.page.setViewportSize({ width: 320, height: 640 });
    }
  },

  async 'the documentation takes the keyboard along to a section, and what scrolls sideways can be scrolled with it'(t) {
    const p = t.page;
    await p.setViewportSize({ width: 390, height: 800 });
    await go(t, 'docs/#function');
    await t.until('what is wider than the page', () => p.evaluate(() => { const all = [...document.querySelectorAll('.table-wrap, pre')].filter((e) => e.scrollWidth > e.clientWidth && e.checkVisibility()); return (all.length > 0 && all.every((e) => e.tabIndex === 0 && e.getAttribute('aria-label'))) || all.length; }));
    await p.click('.docs-side-toggle');
    const link = p.locator('.toc-link.h2').nth(2), id = await link.getAttribute('data-id');
    await link.focus();
    await p.keyboard.press('Enter');
    await t.until('the section', async () => (await active(t)) === id || active(t));
  },

  async 'in the mock the buttons above the chat work with the keyboard, and a dialog keeps it and gives it back'(t) {
    const frame = await t.mock(), at = () => frame.evaluate(() => { const e = document.activeElement; return e.getAttribute('aria-label') || e.textContent.trim(); });
    t.is('what it says of itself', await frame.evaluate(() => [document.documentElement.lang, document.title]), ['en', 'Open WebUI']);
    t.is('buttons without a name or out of reach', await frame.evaluate(() => [...document.querySelectorAll('main > nav :is(.nav-btn, .tab-new, .tab-main, .nav-chat-menu), .brand [role="button"]')].filter((e) => e.tabIndex !== 0 || !(e.getAttribute('aria-label') || e.textContent.trim())).map((e) => e.className)), []);
    await frame.locator('.tab-new').focus();
    await t.page.keyboard.press('Enter');
    t.is('its menu', await frame.locator('.tdp-menu').count(), 1);
    await t.page.keyboard.press('ArrowDown');
    await t.page.keyboard.press('Escape');
    t.is('back at the button', [await frame.locator('.tdp-menu').count(), await at()], [0, 'New tab']);
    await frame.evaluate(() => window.__tdpDialogs.confirm('Delete it?', 'For good.', () => {}));
    t.is('what is under the dialog', await frame.evaluate(() => document.querySelector('.app').inert), true);
    await t.until('its name', () => frame.evaluate(() => document.querySelector('.modal').getAttribute('aria-label') === 'Delete it?'));
    await t.page.keyboard.press('Escape');
    await t.until('back again', async () => (await at()) === 'New tab' || at());
    t.is('after it', await frame.evaluate(() => document.querySelector('.app').inert), false);
  },
};
