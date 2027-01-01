const fs = require('fs'), path = require('path');
// The gallery's full-screen preview, whose box lies over the mock (docs/assets/preview.js)
const show = async (t, kind, file) => {
  await t.page.evaluate(async ([k, f]) => window.openPreview((await window.TDPUI.loadCatalog())[k].find((x) => x.file === f), k), [kind, file]);
  await t.until('the preview', async () => (await t.page.locator('#preview-overlay.open').count() === 1 && await t.page.locator('#preview-overlay.waiting, .coming').count() === 0) || 'still waiting');
  return t.mock();
};

module.exports = {
  async 'the line under a description shows its end, the version, on cards of any width'(t) {
    const p = t.page;
    for (const width of [360, 768, 1100, 1440, 2560]) {
      await p.setViewportSize({ width, height: 1000 });
      await p.goto(new URL('../gallery/?w=' + width + '#themes', p.url()).href);
      await p.waitForFunction(() => document.querySelectorAll('.card-meta').length > 100);
      const cut = await p.evaluate(async () => { await document.fonts.ready; return [...document.querySelectorAll('.card-meta')].filter((e) => e.lastElementChild.getBoundingClientRect().right > e.getBoundingClientRect().right + 0.5).map((e) => e.textContent); });
      if (cut.length) throw new Error(`at ${width} px: ${cut.length} cut off, as ${cut[0]}`);
    }
  },
  async 'a theme\'s card shows its picture in each mode, and the sketch in its colors where there is none or it doesn\'t load'(t) {
    const pictures = fs.readdirSync(path.join(__dirname, '../../docs/cards')).filter((f) => f.startsWith('ledger-'));
    const [dark, light] = ['-dark-', '-light-'].map((m) => pictures.find((f) => f.includes(m)));
    await t.page.route('**/catalog.json', async (route) => {
      const answer = await route.fetch(), catalog = await answer.json();
      for (const theme of catalog.themes) for (const m of Object.values(theme.modes)) delete m.card;
      const of = (file) => catalog.themes.find((x) => x.file === file).modes;
      Object.assign(of('ledger.json').dark, { card: dark });
      Object.assign(of('ledger.json').light, { card: light });
      Object.assign(of('emerald.json').dark, { card: 'not-there.webp' });
      await route.fulfill({ response: answer, json: catalog });
    });
    await t.page.goto(new URL('../gallery/#themes', t.page.url()).href);
    await t.page.reload();
    const card = (name) => t.page.locator('.card', { has: t.page.getByRole('heading', { name, exact: true }) });
    const shown = (name) => card(name).evaluate((e) => {
      const r = e.querySelector('.thumb').getBoundingClientRect(), img = e.querySelector('.mini-pic');
      return [img ? img.getAttribute('src').split('/').pop() : '', img ? img.naturalWidth : 0, img && img.naturalWidth ? Math.round(img.getBoundingClientRect().width - r.width) : 0];
    });
    await card('Ledger').scrollIntoViewIfNeeded();
    await t.until('the picture', async () => { const got = await shown('Ledger'); return JSON.stringify(got) === JSON.stringify([dark, 720, 0]) || got; });
    // Each card says what it is and has its dots, without the pointer on it
    t.is('the card', await card('Ledger').evaluate((e) => [[...e.querySelectorAll('.mode-dot')].map((d) => d.title + (d.checkVisibility({ opacityProperty: true }) ? '' : ' hidden')).join(), /v\d+\.\d+\.\d+/.test(e.querySelector('.card-meta').textContent), e.querySelector('.card-meta').textContent.includes('Custom CSS')]), ['Dark,Light', true, true]);
    await card('Ledger').locator('.mode-dot[data-mode="light"]').click();
    await t.until('the one in Light', async () => { const got = await shown('Ledger'); return JSON.stringify(got) === JSON.stringify([light, 720, 0]) || got; });
    t.is('without a picture', await shown('Amethyst'), ['', 0, 0]);
    await card('Emerald').scrollIntoViewIfNeeded();
    t.is('one that is gone', (await shown('Emerald'))[1], 0);
    t.is('its sketch', await card('Emerald').locator('.mini-input').isVisible(), true);
  },
  async 'the box of the preview is at the lower right, clear of the message box, and the mock starts at the very top'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    for (const [width, height] of [[2560, 1200], [1900, 1000], [1536, 760], [1280, 720], [390, 800]]) {
      await t.page.setViewportSize({ width, height });
      // The second one has the most in its box
      for (const [kind, file] of [['themes', 'amethyst.json'], ['canvasFx', 'context_mushroom_farm.js'], ['gradients', 'electric_aurora.json']]) {
        const frame = await show(t, kind, file), at = `${file} at ${width}`;
        const box = await t.page.evaluate(() => { const r = document.querySelector('.preview-box').getBoundingClientRect(); return { left: r.left, top: r.top, right: innerWidth - r.right, bottom: innerHeight - r.bottom }; });
        const mock = await frame.evaluate(() => {
          const r = document.querySelector('#message-input-container').getBoundingClientRect(), tops = ['.panel-tab', '.brand'].map((s) => document.querySelector(s).getBoundingClientRect().top);
          window.__tdpDialogs.settings('p:Themes');
          return { left: r.left, right: innerWidth - r.right, top: innerHeight - r.top, tops: tops.concat(document.querySelector('.td-head').getBoundingClientRect().top) };
        });
        // On a phone, Settings has a row of its own above the tab
        if (Math.max(mock.tops[0], mock.tops[1]) > 10 || mock.tops[2] > (width < 768 ? 90 : 60)) throw new Error(`${at}: something starts only at ${mock.tops}`);
        if (box.right > 20 || box.right < 0 || box.left < (width < 768 ? 0 : width / 2) || box.top < 0) throw new Error(`${at}: the box is at ${JSON.stringify(box)}`);
        // Beside the message box or above it
        if (width - box.left > mock.right && box.bottom < mock.top) throw new Error(`${at}: the box ${JSON.stringify(box)} covers the message box ${JSON.stringify(mock)}`);
      }
    }
  },
  async 'the preview goes back and forward through what the gallery shows, by its buttons and by the arrow keys, and stays on its page'(t) {
    const p = t.page, title = () => p.textContent('#preview-title'), place = () => p.innerText('#preview-place');
    const at = (name, where) => t.until(name, async () => { const got = [await title(), await place()].join(', '); return got === `${name}, ${where}` || got; });
    const isLight = async () => (await t.mock()).evaluate(() => document.documentElement.classList.contains('light'));
    await p.goto(new URL('../gallery/#gradients?q=desert', p.url()).href);
    await p.reload();
    await p.locator('#grid .card').nth(1).waitFor();
    const names = await p.locator('#grid .card-title').allTextContents();
    t.is('the list', names, ['Desert Midnight', 'Desert Morning']);
    await p.locator('#grid .card').first().hover();
    await p.locator('#grid .card [data-act="preview"]').first().click();
    await at('Desert Midnight', '1 of 2');
    await (await t.mock()).evaluate(() => window.__tdpPages.open('library'));
    const heading = async () => (await t.mock()).evaluate(() => [...document.querySelectorAll('.page-tab')].map((x) => x.textContent.trim()).join());
    const page = await heading();
    t.is('the page', page, 'Notes');
    await p.click('[data-step="1"]');
    await at('Desert Morning', '2 of 2');
    await t.until('in its own mode', isLight);
    await t.until('still on that page', async () => (await heading()) === page || heading());
    await p.keyboard.press('ArrowRight');
    await at('Desert Midnight', '1 of 2');
    t.is('and that one in Dark', await isLight(), false);
    await p.keyboard.press('ArrowLeft');
    await at('Desert Morning', '2 of 2');
    // With the box folded up, too
    await p.click('#preview-fold-btn');
    await p.click('[data-step="-1"]');
    await t.until('folded', async () => (await title()) === 'Desert Midnight' || title());
    t.is('it stays folded', await p.isVisible('#preview-title'), false);
    await p.click('#preview-close-btn');
    // Themes keep the mode that was picked, and quick presses skip those in between
    await p.click('.cat[data-category="themes"]');
    await p.fill('#search', '');
    await p.waitForFunction(() => document.querySelectorAll('#grid .card').length > 50);
    await p.click('#kinds [data-kind="Calm"]');  // none of these has an animation, so they load fast
    const all = await p.locator('#grid .card-title').allTextContents();
    await p.locator('#grid .card').first().hover();
    await p.locator('#grid .card [data-act="preview"]').first().click();
    await at(all[0], `1 of ${all.length}`);
    await p.locator('.preview-pill', { hasText: 'Light' }).click();
    for (let i = 0; i < 4; i++) await p.click('[data-step="1"]');
    await at(all[4], `5 of ${all.length}`);
    t.is('still in Light', await isLight(), true);
    t.is('one mock at a time', await p.locator('#preview-stage iframe').count(), 1);
    // One picked in the mock's own Themes tab is where it goes on from
    await (await t.mock()).evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-pick][data-file="emerald.json"]').click(); });
    await at('Emerald', `${all.indexOf('Emerald') + 1} of ${all.length}`);
    await p.click('[data-step="1"]');
    await at(all[all.indexOf('Emerald') + 1], `${all.indexOf('Emerald') + 2} of ${all.length}`);
  },
  async 'the dropdown opens a list of the site\'s own, by mouse and by keys, and does what the browser\'s does'(t) {
    const p = t.page;
    await p.goto(new URL('../gallery/#themes', p.url()).href);
    await p.reload();
    await p.locator('#grid .card').first().waitFor();
    const list = p.locator('.select-list'), sort = p.locator('#sort'), first = () => p.locator('#grid .card-title').first().textContent();
    const active = () => list.locator('.active').textContent(), a = await first();
    await sort.click();
    t.is('the list', [await list.locator('[role="option"]').allTextContents(), await list.locator('[aria-selected="true"]').textContent()], [['Name, A to Z', 'Name, Z to A', 'Newest first', 'Oldest first'], 'Name, A to Z']);
    t.is('its name', await list.getAttribute('aria-label'), 'Sort by');
    await list.evaluate((e) => Promise.all(e.getAnimations().map((x) => x.finished))); // it slides in
    const boxes = await p.evaluate(() => ['#sort', '.select-list'].map((s) => document.querySelector(s).getBoundingClientRect()).map((r) => [r.left, r.right, r.top, r.bottom]));
    if (boxes[1][2] < boxes[0][3] || Math.abs(boxes[1][1] - boxes[0][1]) > 1) throw new Error('it is not under its button: ' + JSON.stringify(boxes));
    await list.locator('text=Name, Z to A').click();
    t.is('picked', [await list.count(), await sort.inputValue(), await p.evaluate(() => location.hash)], [0, 'name-desc', '#themes?sort=name-desc']);
    if (await first() === a) throw new Error('the cards are in the same order');
    // A second press on the button, one beside the list, and Escape close it and change nothing
    for (const [how, close] of [['the button', () => sort.click()], ['beside it', () => p.mouse.click(5, 300)], ['Escape', () => p.keyboard.press('Escape')], ['Tab', () => p.keyboard.press('Tab')]]) {
      await sort.click();
      t.is(`open before ${how}`, await list.count(), 1);
      await close();
      t.is(`after ${how}`, [await list.count(), await sort.inputValue()], [0, 'name-desc']);
    }
    // Keys alone. The page still scrolls to the button as its list opens, and the list goes along
    await sort.focus();
    await p.keyboard.press('Enter');
    await p.evaluate(() => scrollBy({ top: 60, behavior: 'instant' }));
    await t.until('the list at its button', () => p.evaluate(() => {
      const [button, open] = ['#sort', '.select-list'].map((s) => document.querySelector(s)?.getBoundingClientRect());
      return (!!open && Math.min(Math.abs(open.top - button.bottom - 6), Math.abs(button.top - open.bottom - 6)) <= 2) || JSON.stringify([button, open]);
    }));
    t.is('where the keys begin', await active(), 'Name, Z to A');
    await p.keyboard.press('ArrowDown');
    t.is('one further', await active(), 'Newest first');
    await p.keyboard.press('End');
    await p.keyboard.press('ArrowDown');
    t.is('the end', await active(), 'Oldest first');
    await p.keyboard.press('n');
    t.is('a letter', await active(), 'Name, A to Z');
    await p.keyboard.press('Enter');
    t.is('taken', [await list.count(), await sort.inputValue(), await first(), await p.evaluate(() => document.activeElement.id)], [0, 'name-asc', a, 'sort']);
  },
  async 'a theme\'s details show its live mock in the place of the picture, in each mode, and nothing is left of it afterwards'(t) {
    const p = t.page, live = p.locator('.drawer-live'), card = (name) => p.locator('.card', { has: p.getByRole('heading', { name, exact: true }) });
    await p.goto(new URL('../gallery/#themes?kind=Calm', p.url()).href);
    await p.reload();
    await card('Amethyst').click();
    const drawn = (what) => t.until(what, async () => await p.locator('.drawer-live.drawn iframe').count() === 1 || 'not drawn');
    await drawn('the mock');
    // It fills the picture's place, laid out as on a desktop
    const at = await p.evaluate(() => ['.drawer-visual .thumb', '.drawer-live', '.drawer-live iframe'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }));
    for (const box of at.slice(1)) if (box.some((v, i) => Math.abs(v - at[0][i]) > 2)) throw new Error('it is beside the picture: ' + JSON.stringify(at));
    let frame = await t.mock();
    const base = () => frame.evaluate(() => [innerWidth, document.documentElement.classList.contains('light'), getComputedStyle(document.documentElement).getPropertyValue('--color-base-900').trim()]);
    const dark = await base();
    t.is('its width, which Firefox rounds, and mode', [Math.abs(dark[0] - 1200) < 10, dark[1]], [true, false]);
    // It can be used, and the other mode stays on the page
    await frame.evaluate(() => window.__tdpPages.open('library'));
    await p.click('#drawer-modes [data-mode="light"]');
    await t.until('Light', async () => { frame = await t.mock(); return (await base())[1] || 'still Dark'; });
    await t.until('one frame', async () => await live.locator('iframe').count() === 1 || 'two');
    t.is('the page', await frame.evaluate(() => document.querySelector('.page-tab')?.textContent.trim()), 'Notes');
    // A theme picked in the mock's own Themes tab opens that one's details
    await frame.evaluate(() => { window.__tdpDialogs.settings('p:Themes'); });
    await frame.locator('[data-pick][data-file="emerald.json"]').first().evaluate((e) => e.click());
    await t.until('the other theme', async () => (await p.textContent('#drawer-title')) === 'Emerald' || p.textContent('#drawer-title'));
    await drawn('its mock');
    if (JSON.stringify(dark) === JSON.stringify(await (frame = await t.mock(), base()))) throw new Error('it has the colors of the theme before');
    await p.click('#drawer-close');
    await t.until('closed', async () => await p.locator('.drawer-live iframe').count() === 0 || 'still there');
    // One that can't be loaded keeps its picture
    await p.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ body: 'not a theme', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await card('Ruby').click();
    await p.waitForTimeout(1200);
    t.is('without the file', [await p.locator('.drawer-live.drawn').count(), await p.locator('.drawer-visual .mini').isVisible()], [0, true]);
  },
  async 'the details go back and forward through what the gallery shows, by their buttons and by the arrow keys, and close on the last one\'s card'(t) {
    const p = t.page, at = (name, where) => t.until(name, async () => { const got = [await p.textContent('#drawer-title'), await p.innerText('#drawer-place')].join(', '); return got === `${name}, ${where}` || got; });
    const drawn = () => t.until('the mock', async () => await p.locator('.drawer-live.drawn iframe').count() === 1 || 'not drawn');
    await p.goto(new URL('../gallery/#themes?kind=Calm', p.url()).href);
    await p.reload();
    await p.locator('#grid .card').first().waitFor();
    const all = await p.locator('#grid .card-title').allTextContents(), of = all.length, open = (i) => p.locator('#grid .card').nth(i).click();
    await open(0);
    await at(all[0], `1 of ${of}`);
    t.is('their names', await p.locator('#drawer-steps button').evaluateAll((list) => list.map((b) => b.title)), [`Previous: ${all[of - 1]}`, `Next: ${all[1]}`]);
    t.is('the keys are in the details', await p.evaluate(() => document.activeElement.id), 'drawer');
    await p.click('#drawer-modes [data-mode="light"]');
    await p.click('#drawer-steps [data-by="1"]');
    await at(all[1], `2 of ${of}`);
    t.is('the mode stays', await p.locator('#drawer-modes [aria-pressed="true"]').textContent(), 'Light');
    t.is('the link goes along', decodeURIComponent(await p.evaluate(() => location.hash)).includes(await p.evaluate(() => document.querySelector('.url-field code').textContent.split('/').pop())), true);
    await drawn();
    t.is('the mock is in Light', await (await t.mock()).evaluate(() => document.documentElement.classList.contains('light')), true);
    await p.keyboard.press('ArrowLeft');
    await p.keyboard.press('ArrowLeft');
    await at(all[of - 1], `${of} of ${of}`);
    await drawn();
    // Inside the mock too, while nothing in there has the keys
    await (await t.mock()).evaluate(() => { document.activeElement.blur(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })); });
    await at(all[0], `1 of ${of}`);
    for (let i = 0; i < of - 1; i++) await p.click('#drawer-steps [data-by="1"]');
    await at(all[of - 1], `${of} of ${of}`);
    await drawn();
    t.is('one mock', await p.locator('.drawer-live iframe').count(), 1);
    // The wheel moves what is in the details, and the page behind them never
    const tops = () => p.evaluate(() => [Math.round(scrollY), document.getElementById('drawer-content').scrollTop > 0]), box = await p.locator('#drawer').boundingBox(), [page] = await tops();
    for (const [x, y, moves] of [[box.x + 120, 20, false], [100, 300, false], [box.x + 200, box.height - 60, true]]) {
      await p.mouse.move(x, y);
      await p.mouse.wheel(0, 200);
      await p.waitForTimeout(400);
      t.is(`after the wheel at ${Math.round(x)}, ${y}`, await tops(), [page, moves]);
    }
    t.is('the page has no scroll bar over them', await p.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'hidden');
    await p.focus('.url-field code');
    await p.keyboard.press('ArrowLeft');
    t.is('in the link the keys move its text', await p.textContent('#drawer-title'), all[of - 1]);
    await p.click('#drawer-close');
    t.is('the page scrolls again', await p.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'visible');
    await t.until('its card', () => p.evaluate((name) => { const c = document.activeElement.closest('.card'); if (!c) return 'no card'; const r = c.getBoundingClientRect(); return (c.querySelector('.card-title').textContent === name && r.top >= 0 && r.bottom <= innerHeight + 1) || [c.textContent.trim().slice(0, 30), r.top, r.bottom].join(); }, all[of - 1]));
    // Animations and gradients as well, and the buttons fit on a phone. With a single result there is nowhere to go
    for (const [hash, size] of [['canvasFx', [1280, 800]], ['gradients', [360, 740]]]) {
      await p.setViewportSize({ width: size[0], height: size[1] });
      await p.goto(new URL('../gallery/#' + hash, p.url()).href);
      await p.reload();
      await p.locator('#grid .card').first().waitFor();
      const names = await p.locator('#grid .card-title').allTextContents();
      await open(0);
      await p.click('#drawer-steps [data-by="1"]');
      await at(names[1], `2 of ${names.length}`);
      const cut = await p.evaluate(() => { const top = document.querySelector('.drawer-top'), r = top.getBoundingClientRect(); return [...top.querySelectorAll('button, span')].some((x) => { const b = x.getBoundingClientRect(); return b.right > r.right || b.left < r.left || x.scrollWidth > x.clientWidth + 1 && x.clientWidth; }) || top.scrollWidth > top.clientWidth || r.height > 90; });
      t.is('all of it fits', cut, false);
      if (hash === 'canvasFx') { await p.locator('.drawer-visual .thumb-fx.is-live').waitFor(); t.is('one runs', await p.locator('.thumb-fx iframe').count(), 1); }
    }
    await p.goto(new URL('../gallery/#gradients?q=desert midnight', p.url()).href);
    await p.reload();
    await open(0);
    t.is('a single one', [await p.isVisible('#drawer-steps'), await p.innerText('#drawer-place')], [false, '']);
  },
  async 'the box goes from corner to corner by its button, never out of the window, and plays a reply only for what reacts to the AI'(t) {
    const p = t.page;
    await p.goto(new URL('../gallery/', p.url()).href);
    const box = () => p.evaluate(() => { const r = document.querySelector('.preview-box').getBoundingClientRect(); return [r.top < innerHeight - r.bottom ? 'top' : 'bottom', r.left < innerWidth - r.right ? 'left' : 'right', Math.min(r.left, r.top, innerWidth - r.right, innerHeight - r.bottom) >= 8].join(' '); });
    for (const [width, height] of [[1280, 720], [2560, 1290]]) {
      await p.setViewportSize({ width, height });
      await show(t, 'themes', 'balloon_morning.json');
      const seen = [];
      for (let i = 0; i < 5; i++) { seen.push(await box()); await p.click('#preview-move-btn'); }
      t.is(`its places at ${width}`, seen, ['bottom right true', 'top right true', 'top left true', 'bottom left true', 'bottom right true']);
      await p.locator('#preview-title').dblclick();
      t.is('after a double click', await box(), 'bottom right true');
    }
    const offers = () => p.evaluate(() => [!!document.querySelector('.preview-reply'), [...document.querySelectorAll('.preview-hint')].some((e) => e.textContent.startsWith('Move'))]);
    t.is('Balloon Morning', (await offers())[0], true);
    const scene = await t.mock();
    await scene.evaluate(() => { window.__heard = []; addEventListener('message', (e) => { if (e.data && e.data.kind === 'play') window.__heard.push(e.data.detail.state); }); });
    await p.click('.preview-reply');
    await t.until('what the scene hears', async () => (await scene.evaluate(() => [...new Set(window.__heard)].join())).startsWith('waiting,thinking') || scene.evaluate(() => window.__heard.join()));
    await show(t, 'themes', 'amethyst.json');
    t.is('a theme that doesn\'t react', await offers(), [false, false]);
    await show(t, 'canvasFx', 'word_rain.js');
    t.is('Word Rain', (await offers())[0], true);
    await show(t, 'canvasFx', 'deep_ocean.js');
    t.is('an animation that doesn\'t react', await offers(), [false, false]);
  },
  async 'the box can be dragged out of the way, stays inside the window and where it was put, and its controls still work'(t) {
    const p = t.page;
    await p.goto(new URL('../gallery/', p.url()).href);
    for (const [width, height] of [[1280, 720], [2560, 1290]]) {
      await p.setViewportSize({ width, height });
      await show(t, 'themes', 'amethyst.json');
      const box = () => p.evaluate(() => { const r = document.querySelector('.preview-box').getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom) }; });
      const drag = async (dx, dy) => {
        const at = await p.locator('#preview-title').boundingBox(), x = at.x + 10, y = at.y + 8;
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 });
        // The Chrome that visitors have gives the moves to the mock otherwise. The tests' one doesn't (run.js)
        t.is('the mock hears the pointer meanwhile', await p.evaluate(() => getComputedStyle(document.querySelector('.preview-stage iframe')).pointerEvents), 'none');
        await p.mouse.move(Math.max(1, x + dx), Math.max(1, y + dy), { steps: 4 });
        await p.mouse.up();
      };
      const near = (what, a, b) => { if (Math.abs(a - b) > 2) throw new Error(`${what} at ${width}: ${a}, not ${b}`); };
      const first = await box();
      await drag(-300, -200);
      const second = await box();
      near('to the left', second.x, first.x - 300);
      t.is('and hears it again', await p.evaluate(() => getComputedStyle(document.querySelector('.preview-stage iframe')).pointerEvents), 'auto');
      near('up', second.y, first.y - 200);
      // The next preset, the other mode and a folded box leave it there
      await p.locator('.preview-pill', { hasText: 'Light' }).click();
      await t.until('Light', async () => await p.locator('.coming').count() === 0 || 'not yet');
      await show(t, 'themes', 'emerald.json');
      near('with another theme', (await box()).right, second.right);
      await p.click('#preview-fold-btn');
      await p.click('#preview-fold-btn');
      near('after folding', (await box()).right, second.right);
      // No further than the edge, and from there it follows at once
      await drag(-width, -height);
      const corner = await box();
      near('the left edge', corner.x, 8);
      near('the top edge', corner.y, 8);
      await drag(50, 40);
      near('back from the edge', (await box()).x, 58);
      await p.locator('#preview-title').dblclick();
      near('in its corner again', (await box()).right, first.right);
      // A slider is no handle
      await p.locator('.preview-scale input').click();
      near('after the slider', (await box()).right, first.right);
      await t.until('the slider', async () => await p.locator('.preview-scale input').inputValue() !== '1' || 'did not move');
      await p.click('#preview-close-btn');
    }
  },
  async 'the preview is shown all at once: on opening, forward, in another mode, and nothing of it before its mock is drawn'(t) {
    const p = t.page;
    await p.goto(new URL('../gallery/#gradients', p.url()).href);
    await p.reload();
    await p.locator('#grid .card').first().waitFor();
    // Every frame of the page: what of the preview can be seen
    await p.evaluate(() => {
      const drawn = new Set(), overlay = document.getElementById('preview-overlay'), wrong = window.__wrong = [];
      window.__seen = new Set();
      window.addEventListener('message', (e) => { if (e.data && e.data.kind === 'drawn') drawn.add(e.source); }, true);
      const look = () => {
        requestAnimationFrame(look);
        if (!overlay.classList.contains('open') || Number(getComputedStyle(overlay).opacity) < 0.01) return;
        const scenes = [...overlay.querySelectorAll('.preview-scene:not(.coming)')], frames = scenes.flatMap((el) => [...el.querySelectorAll('.preview-frame:not(.coming)')]);
        if (scenes.length !== 1 || frames.length !== 1 || !drawn.has(frames[0].contentWindow)) wrong.push([document.getElementById('preview-title').textContent, scenes.length, frames.length, frames.map((f) => drawn.has(f.contentWindow))]);
        else window.__seen.add(document.getElementById('preview-title').textContent);
      };
      look();
    });
    const title = (want) => t.until(want, async () => { const got = await p.textContent('#preview-title'); return (got === want && await p.locator('.coming').count() === 0) || got; });
    for (const kind of ['gradients', 'canvasFx', 'themes']) {
      await p.click(`.cat[data-category="${kind}"]`);
      // Those that need no graphics card, which the test's browser hasn't got
      if (kind === 'themes') await p.click('#kinds [data-kind="Calm"]');
      await p.fill('#search', kind === 'canvasFx' ? 'meadow' : '');
      await p.waitForFunction((few) => (document.querySelectorAll('#grid .card').length < 5) === few, kind === 'canvasFx');
      const names = await p.locator('#grid .card-title').allTextContents();
      await p.evaluate(() => document.querySelector('#grid .card [data-act="preview"]').click());
      await title(names[0]);
      await p.keyboard.press('ArrowRight');
      await title(names[1]);
      await p.locator('.preview-pill:not(.active)').click();
      await t.until('the other mode', async () => await p.locator('.coming').count() === 0 || 'still coming');
      // The box goes with the page: what it says is of the preset that is shown
      await t.until(`${kind}: both seen`, async () => { const seen = await p.evaluate(() => [...window.__seen]); return names.slice(0, 2).every((name) => seen.includes(name)) || String(seen); });
      await p.click('#preview-close-btn');
      t.is('what is left after closing', await p.locator('#preview-stage *').count(), 0);
    }
    t.is('what was seen too early', await p.evaluate(() => window.__wrong), []);
    // One that can't be loaded says so, and the one before it stays
    await p.goto(new URL('../gallery/#themes?kind=Calm', p.url()).href);
    await p.reload();
    await p.waitForSelector('#grid .card');
    await p.evaluate(() => document.querySelector('#grid .card [data-act="preview"]').click());
    await t.until('open', async () => await p.locator('.preview-scene:not(.coming)').count() === 1 || 'not yet');
    const before = await p.textContent('#preview-title');
    await p.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ body: 'not a preset', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await p.click('[data-step="1"]');
    await t.until('the message', async () => (await p.textContent('#preview-status')).includes('load') || p.textContent('#preview-status'));
    t.is('what is still shown', [await p.textContent('#preview-title'), await p.locator('.preview-frame').count()], [before, 1]);
    await p.click('#preview-close-btn');
    await p.evaluate(() => document.querySelectorAll('#grid .card')[2].querySelector('[data-act="preview"]').click());
    await t.until('the message without one before', async () => (await p.textContent('#preview-status')).includes('Could not load') || p.textContent('#preview-status'));
    t.is('it can be seen', await p.locator('#preview-overlay').evaluate((e) => e.classList.contains('waiting')), false);
  },
  async 'another category shows its pictures at once, without a sketch before them, and a picture that is missing leaves the sketch'(t) {
    const p = t.page;
    await p.goto(new URL('../gallery/#themes', p.url()).href);
    await p.reload();
    await p.waitForSelector('#grid .card');
    await p.waitForLoadState('networkidle');
    for (const from of ['#kinds [data-kind="Retro"]', '#kinds [data-kind="Calm"]', '.cat[data-category="canvasFx"]', '.cat[data-category="themes"]']) {
      const wrong = await p.evaluate(async (click) => {
        document.querySelector(click).click();
        let frames = 0;
        for (let i = 0; i < 12; i++) {
          await new Promise(requestAnimationFrame);
          const seen = [...document.querySelectorAll('#grid .mini')].filter((m) => m.getBoundingClientRect().top < innerHeight);
          if (seen.some((m) => !m.querySelector('.mini-pic')?.complete || getComputedStyle(m.querySelector('.mini-lines')).visibility !== 'hidden')) frames++;
        }
        return frames;
      }, from);
      t.is(`${from}: frames with something else`, wrong, 0);
    }
    await p.evaluate(() => { document.querySelector('#grid .mini-pic').src = '../cards/none.webp'; });
    await t.until('the sketch', async () => await p.evaluate(() => getComputedStyle(document.querySelector('#grid .mini-lines')).visibility === 'visible') || 'hidden');
  },
  async 'an animation\'s card shows its picture and plays in the same size, and its categories and the bundles count right'(t) {
    const p = t.page;
    await p.goto(new URL('../gallery/#canvasFx', p.url()).href);
    await p.reload();
    await p.locator('#grid .card').first().waitFor();
    const catalog = await p.evaluate(() => window.TDPUI.loadCatalog()), of = (name) => catalog.canvasFx.filter((x) => x.category === name).length;
    // On GitHub the pictures of a push's new and changed animations are drawn beside this run, so they can be missing here
    t.is('without a picture or a category', catalog.canvasFx.filter((x) => (!x.card && !process.env.CI) || !x.category).map((x) => x.file), []);
    t.is('the buttons', await p.locator('#kinds .kind').evaluateAll((all) => all.map((x) => x.textContent.trim())), [`All ${catalog.canvasFx.length}`, ...catalog.fxCategories.map((name) => `${name} ${of(name)}`)]);
    await p.click('#kinds [data-kind="Space"]');
    t.is('Space', await p.locator('#grid .card').count(), of('Space'));
    const thumb = p.locator('#grid .thumb-fx[data-fx]').first();
    await thumb.hover();
    await thumb.locator('iframe').waitFor();
    const [area, frame] = await thumb.evaluate((e) => [e, e.querySelector('iframe')].map((x) => x.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]));
    if (area.some((side, i) => Math.abs(side - frame[i]) > 3)) throw new Error(`it plays in ${frame}, on a card of ${area}`);
    await t.until('the picture gone', async () => await thumb.locator('.fx-pic').evaluate((e) => getComputedStyle(e).opacity) === '0' || 'there');
    await p.mouse.move(5, 5);
    await t.until('the picture back', async () => await thumb.locator('.fx-pic').evaluate((e) => getComputedStyle(e).opacity) === '1' || 'gone');
    await p.click('.cat[data-category="bundles"]');
    const everything = p.locator('.card', { has: p.locator('.card-title', { hasText: 'Everything' }) });
    t.is('Everything', [await everything.locator('.badge').textContent(), await everything.locator('.thumb-bundle i').count()], [`${catalog.themes.length + catalog.canvasFx.length + catalog.gradients.length} presets`, 6]);
  },
  async 'no filter leads to an empty page: each says how many themes the category has, and one without any cannot be chosen'(t) {
    const p = t.page, options = () => p.locator('#filter option').evaluateAll((all) => all.map((o) => [o.value, Number((/\((\d+)\)$/.exec(o.text) || [])[1]), o.disabled, o.selected]));
    await p.goto(new URL('../gallery/#themes', p.url()).href);
    await p.reload();
    await p.waitForSelector('#grid .card');
    const kinds = await p.locator('#kinds .kind').evaluateAll((all) => all.map((c) => c.dataset.kind));
    for (const kind of kinds) {
      await p.click(`#kinds [data-kind="${kind}"]`);
      for (const [filter, count, off] of await options()) {
        t.is(`${kind} ${filter}: off`, off, count === 0);
        if (off || filter === 'all') continue;
        await p.selectOption('#filter', filter);
        t.is(`${kind} ${filter}: cards`, Number(await p.locator('#result-count b').textContent()), count);
      }
      await p.selectOption('#filter', 'all');
    }
    // A filter that the next category has nothing for is taken off, also out of a link
    const list = (await p.evaluate(() => window.TDPUI.loadCatalog())).themes, some = (kind) => list.some((x) => x.category === kind && Object.values(x.modes).some((m) => m.hasOverrides));
    const none = kinds.find((kind) => kind && !some(kind));
    if (!none) return;
    await p.goto(new URL(`../gallery/#themes?kind=${none}&filter=overrides`, p.url()).href);
    await p.reload();
    await p.waitForSelector('#grid .card');
    t.is('the filter in use', (await options()).find((c) => c[3])[0], 'all');
  },
  async 'gradients show without a connection to GitHub, and a theme whose connection breaks is asked for again'(t) {
    const p = t.page, title = (name) => t.until(name, async () => (await p.textContent('#preview-title')) === name && await p.locator('.waiting, .coming').count() === 0 || p.textContent('#preview-title'));
    let asked = 0, broken = Infinity;
    // The featured theme asks for its own file
    await p.route(/^https:\/\/raw\.githubusercontent\.com\/.*\/(gradients\/|themes\/(amethyst|ruby)\.json)/, (route) => (++asked <= broken ? route.fulfill({ status: 503, body: '', headers: { 'Access-Control-Allow-Origin': '*' } }) : route.fallback()));
    const open = async (hash) => {
      await p.goto(new URL('../gallery/' + hash, p.url()).href);
      await p.reload();
      await p.waitForSelector('#grid .card');
      const names = await p.locator('#grid .card-title').allTextContents();
      await p.evaluate(() => document.querySelector('#grid .card [data-act="preview"]').click());
      return names;
    };
    const gradients = await open('#gradients');
    await title(gradients[0]);
    await p.click('[data-step="1"]');
    await title(gradients[1]);
    t.is('requests for two gradients', asked, 0);
    broken = 1;
    await title((await open('#themes?kind=Calm'))[0]);
    t.is('requests for the theme', asked, 2);
    // Picked in the mock, one that doesn't load is said there, as an error
    broken = Infinity;
    const frame = await t.mock();
    await frame.evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-pick][data-file="ruby.json"]').click(); });
    await t.until('the message', async () => await frame.evaluate(() => !!document.querySelector('.tdp-toasts .bad')) || 'none');
  },
  async 'the box folds up to its two buttons, stays so in another mode, and is open again in the next preview'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    await show(t, 'themes', 'amethyst.json');
    const parts = () => t.page.evaluate(() => ['.preview-title', '.preview-pills', '.preview-scale', '#preview-fold-btn', '#preview-close-btn'].filter((s) => document.querySelector(s).getClientRects().length).length);
    const button = t.page.locator('#preview-fold-btn');
    t.is('what it shows at first', await parts(), 5);
    await button.click();
    t.is('folded', [await parts(), await button.getAttribute('aria-expanded')], [2, 'false']);
    await (await t.mock()).evaluate(() => { window.__tdpDialogs.settings('p:Themes'); document.querySelector('[data-pick][data-file="emerald.json"]').click(); });
    await t.until('another theme from the mock', async () => { const got = await t.page.textContent('#preview-title'); return got === 'Emerald' || got; });
    t.is('still folded', await parts(), 2);
    await button.click();
    t.is('unfolded', await parts(), 5);
    await button.click();
    await t.page.click('#preview-close-btn');
    await show(t, 'themes', 'amethyst.json');
    t.is('in the next preview', await parts(), 5);
  },
  async 'UI Scale in the box and in Settings is one setting'(t) {
    await t.page.goto(new URL('../gallery/', t.page.url()).href);
    let frame = await show(t, 'themes', 'amethyst.json');
    const slider = t.page.locator('.preview-scale input');
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    await frame.click('.set-form [data-do="scale"]');
    await t.until('the box', async () => { const got = await slider.inputValue(); return got === '1.1' || got; });
    await slider.fill('1.3');
    await t.page.locator('.preview-pill', { hasText: 'Light' }).click();
    await t.until('Settings after a new mode', async () => {
      frame = await t.mock();
      const got = await frame.evaluate(() => [document.documentElement.className, document.querySelector('.set-form [data-do="scale"]')?.textContent, getComputedStyle(document.documentElement).fontSize]);
      return JSON.stringify(got) === '["light","1.3x","20.8px"]' || got;
    });
  },
  async 'themes are sorted into categories, which go together with search and filter and into the address'(t) {
    const url = new URL('../gallery/', t.page.url()).href, p = t.page;
    await p.goto(url);
    await p.waitForSelector('#kinds .kind');
    const catalog = await p.evaluate(() => window.TDPUI.loadCatalog()), of = (kind) => catalog.themes.filter((x) => x.category === kind);
    const cards = () => p.locator('#grid .card').count(), pressed = () => p.locator('#kinds [aria-pressed="true"]').evaluateAll((all) => all.map((x) => x.dataset.kind));
    t.is('the buttons', await p.locator('#kinds .kind').evaluateAll((all) => all.map((x) => x.textContent.trim())), [`All ${catalog.themes.length}`, ...catalog.themeCategories.map((k) => `${k} ${of(k).length}`)]);
    t.is('at first', [await cards(), await pressed()], [catalog.themes.length, ['']]);
    await p.click('#kinds [data-kind="Calm"]');
    t.is('Calm', [await cards(), await pressed(), await p.evaluate(() => location.hash)], [of('Calm').length, ['Calm'], '#themes?kind=Calm']);
    t.is('each card says so', await p.locator('#grid .card-meta .badge:first-child').evaluateAll((all) => [...new Set(all.map((x) => x.textContent))]), ['Calm']);
    await p.fill('#search', 'ledger');
    await p.waitForFunction(() => document.querySelectorAll('#grid .card').length === 1);
    await p.selectOption('#filter', 'gradient');
    t.is('nothing left', [await cards(), await p.isVisible('#empty')], [0, true]);
    await p.click('#clear-search');
    t.is('all again', [await cards(), await pressed()], [catalog.themes.length, ['']]);
    // Gradients are sorted by the mode they are made for, and the other tabs have none
    await p.click('.cat[data-category="gradients"]');
    const forLight = catalog.gradients.filter((g) => g.mode === 'light');
    t.is('for gradients', await p.locator('#kinds .kind').evaluateAll((all) => all.map((x) => x.textContent.trim())), [`All ${catalog.gradients.length}`, `For Dark ${catalog.gradients.length - forLight.length}`, `For Light ${forLight.length}`]);
    await p.click('#kinds [data-kind="light"]');
    t.is('For Light', [await cards(), await p.evaluate(() => location.hash)], [forLight.length, '#gradients?kind=light']);
    await p.locator('#grid .card').first().hover();
    await p.locator('#grid .card [data-act="preview"]').first().click();
    await t.until('its preview in Light', async () => await (await t.mock()).evaluate(() => document.documentElement.classList.contains('light')));
    await p.click('#preview-close-btn');
    await p.click('.cat[data-category="canvasFx"]');
    t.is('for animations', [await p.isVisible('#kinds'), await p.evaluate(() => location.hash)], [true, '#canvasFx']);
    // A shared link opens with it, and one to a category that is gone shows all
    for (const [kind, count] of [['ASCII', of('ASCII').length], ['Gone', catalog.themes.length]]) {
      await p.goto('about:blank');
      await p.goto(`${url}#themes?kind=${kind}`);
      await p.waitForSelector('#grid .card');
      t.is(`a link to ${kind}`, [await cards(), await pressed()], [count, [kind === 'Gone' ? '' : kind]]);
    }
  },
  async 'the list of presets is never an old one out of the browser\'s cache, and one without categories shows no empty row'(t) {
    const p = t.page, url = new URL('../gallery/', p.url()).href;
    // GitHub Pages: ten minutes in the cache
    const catalog = await p.evaluate(() => window.TDPUI.loadCatalog()), { themeCategories, ...before } = catalog;
    let now = { ...before, themes: catalog.themes.slice(0, 5).map(({ category, ...x }) => x) };
    await p.route('**/catalog.json', (route) => route.fulfill({ json: now, headers: { 'cache-control': 'max-age=600' } }));
    const seen = async () => { await p.goto('about:blank'); await p.goto(url); await p.waitForSelector('.card'); return [await p.locator('.card').count(), await p.isVisible('#kinds')]; };
    t.is('an older list', await seen(), [5, false]);
    now = catalog;
    t.is('the new one at once', await seen(), [catalog.themes.length, true]);
    const asked = await p.evaluate(async () => { const was = window.fetch; let how; window.fetch = (u, o) => { if (String(u).includes('catalog.json')) how = o; return was(u, o); }; await window.TDPUI.loadCatalog(); window.fetch = was; return how && how.cache; });
    t.is('how it asks', asked, 'no-cache');
  },
  async 'the preview is loaded after the cards, waits when it is asked for before, and is the same mock as in the Studio'(t) {
    const p = t.page, base = p.url(), url = new URL('../gallery/', base).href;
    const mock = () => p.evaluate(() => [window.TDPMock.style(), window.TDPMock.script()]);
    await p.goto(new URL('../studio/', base).href);
    const studio = await mock();
    let go;
    const held = new Promise((done) => go = done);
    await p.route('**/mock/places.js*', async (route) => { await held; route.continue(); });
    // The page's own load event waits for the part that is held back
    await p.goto(url, { waitUntil: 'commit' });
    await p.waitForSelector('#grid .card');
    await p.evaluate(() => { window.openPreview(window.TDPUI && { file: 'ledger.json' }, 'themes'); });
    await t.until('it says that it is loading', async () => /Loading the preview/.test(await p.textContent('#toast')) || await p.textContent('#toast'));
    t.is('and nothing is open yet', await p.locator('#preview-overlay.open').count(), 0);
    go();
    await t.until('the preview opens', async () => await p.locator('#preview-overlay.open').count() === 1 || 'not open');
    const gallery = await mock();
    t.is('the same style', gallery[0] === studio[0], true);
    t.is('the same script', gallery[1] === studio[1], true);
    // One that was taken before the preview was there, and is called after
    await p.keyboard.press('Escape');
    await p.goto(url, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.openPreview && document.querySelector('#grid .card'));
    await p.evaluate(async () => {
      const early = window.openPreview;
      while (window.openPreview === early) await new Promise((r) => setTimeout(r, 20));
      early({ ...(await window.TDPUI.loadCatalog()).themes.find((x) => x.file === 'ledger.json') }, 'themes');
    });
    await t.until('an early request opens it too', async () => await p.locator('#preview-overlay.open').count() === 1 || 'not open');
    t.is('each part once', await p.evaluate(() => document.querySelectorAll('script[src*="mock/places.js"]:not([type])').length), 1);
  },
  async 'a theme is featured at the top, another on each visit and by its button, its animation runs there, rests behind the preview and stops when paused'(t) {
    const p = t.page, seen = [];
    const at = () => p.evaluate(() => ({ name: document.getElementById('feature-name').textContent, runs: document.querySelectorAll('.world-layer:not([data-still]) iframe').length, layers: document.querySelectorAll('.world-layer').length, high: document.getElementById('stage').offsetHeight }));
    const here = async (what) => { await t.until(what, async () => { const now = await at(); return now.name && now.name !== seen.at(-1) && now.runs === 1 && now.layers === 1 || JSON.stringify(now); }, 15000); seen.push((await at()).name); };
    await p.goto(new URL('../gallery/#gradients', p.url()).href);
    await here('the first');
    const { high } = await at();
    // The next one is chosen and fetched ahead
    let next = await p.waitForFunction(() => window.TDPUI.aheadTheme()).then((h) => h.jsonValue());
    // A browser without WebGL can't draw some of them and shows another, so there the test takes one that it can
    if (!await p.evaluate(() => window.TDPUI.hasWebGL)) next = await p.evaluate(async (not) => {
      const { themes } = await window.TDPUI.loadCatalog();
      for (const item of themes) if (item.modes.dark?.hasFX && window.TDPUI.displayName(item) !== not && !/webg(l|pu)/i.test((await window.TDPUI.fetchCached(item.importUrl, true)).dark.canvasScript)) { const one = { file: item.file, url: item.importUrl, card: item.modes.dark.card }; window.TDPUI.aheadTheme(one); return one; }
    }, seen[0]);
    await p.reload();
    await here('another on the next visit');
    t.is('the one chosen ahead', await p.evaluate(async (file) => window.TDPUI.displayName((await window.TDPUI.loadCatalog()).themes.find((x) => x.file === file)).replace(/^ASCII | \(.*\)$/g, ''), next.file), seen.at(-1));
    await p.click('#feature-next');
    await here('another by the button');
    t.is('three of them, in the same space', [new Set(seen).size, (await at()).high], [3, high]);
    const box = await p.evaluate(() => ['#world', '#stage'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().bottom)));
    if (Math.abs(box[0] - box[1]) > 1) throw new Error('the scene ends at ' + box[0] + ', the top of the page at ' + box[1]);
    // Its words, its pictures and its preview belong together, whatever tab is open
    const [file, modes] = await p.evaluate(async () => { const name = document.getElementById('feature-name').textContent, all = (await window.TDPUI.loadCatalog()).themes, dark = document.querySelector('#feature-modes img').src.split('/').pop(); const item = all.find((x) => x.modes.dark.card === dark); return [item.name.includes(name) && item.name, [...document.querySelectorAll('#feature-modes button')].map((b) => b.dataset.mode)]; });
    t.is('its pictures', [!!file, modes], [true, ['dark', 'light']]);
    await p.click('#feature-modes [data-mode="light"]');
    await t.until('its preview', async () => (await p.textContent('#preview-title')) === file && await p.locator('#preview-overlay.waiting, .coming').count() === 0 || p.textContent('#preview-title'), 15000);
    t.is('in Light', await p.locator('.preview-pill[aria-pressed="true"]').textContent(), 'Light');
    await t.until('the scene rests', async () => (await at()).runs === 0 || 'runs');
    await p.click('#preview-close-btn');
    await t.until('and goes on', async () => (await at()).runs === 1 || 'rests');
    await p.evaluate(() => document.querySelector('[data-motion]').click());
    await t.until('paused', async () => (await at()).runs === 0 || 'runs');
    await p.reload();
    await t.until('one without its animation', async () => { const now = await at(); return now.name && now.layers === 1 && now.runs === 0 || JSON.stringify(now); });
    t.is('its colors are there', await p.locator('.world-paint').evaluate((e) => [getComputedStyle(e).backgroundImage.includes('cards/'), e.checkVisibility()]), [true, true]);
    // Without a connection to GitHub its words and its buttons are there
    await p.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ status: 404, body: '' }));
    await p.reload();
    await t.until('without its file', async () => !!(await at()).name && await p.isVisible('#feature-preview') || 'nothing');
  },
  async 'the cards show Dark, Light or both, all at once and by a link, and the preview and the details begin in that mode'(t) {
    const p = t.page, url = new URL('../gallery/#themes?kind=Calm', p.url()).href;
    await p.goto(url);
    await p.reload();
    await p.waitForSelector('#grid .card');
    const shown = () => p.evaluate(() => [...document.querySelectorAll('#grid .thumb')].map((e) => [...e.querySelectorAll(':scope > .mini')].map((m) => m.dataset.mode).join('+'))), all = async (want) => t.until(want, async () => { const got = [...new Set(await shown())]; return got.join() === want || got; });
    await all('dark');
    await p.click('#view [data-view="light"]');
    await all('light');
    t.is('the address and the button', await p.evaluate(() => [location.hash, document.querySelector('#view [aria-pressed="true"]').textContent]), ['#themes?kind=Calm&view=light', 'Light']);
    await p.evaluate(() => document.querySelector('#grid [data-act="preview"]').click());
    await t.until('the preview', async () => await p.locator('#preview-overlay.open:not(.waiting)').count() === 1 && await p.locator('.coming').count() === 0 || 'not yet', 15000);
    t.is('its mode', await p.locator('.preview-pill[aria-pressed="true"]').textContent(), 'Light');
    await p.click('#preview-close-btn');
    await p.locator('#grid .card-open').first().focus();
    await p.keyboard.press('Enter');
    t.is('the details', await p.locator('#drawer-modes [aria-pressed="true"]').textContent(), 'Light');
    await p.keyboard.press('Escape');
    // Both: the line between them goes where the pointer is, and back to the middle
    await p.click('#view [data-view="both"]');
    await all('dark+light');
    const thumb = p.locator('#grid .thumb').first(), line = () => thumb.evaluate((e) => parseFloat(getComputedStyle(e).getPropertyValue('--at')));
    t.is('the middle', await line(), 50);
    await thumb.scrollIntoViewIfNeeded();
    const r = await thumb.boundingBox();
    await p.mouse.move(r.x + r.width * 0.2, r.y + r.height / 2);
    await t.until('under the pointer', async () => { const at = await line(); return Math.abs(at - 20) < 2 || at; });
    await p.mouse.move(3, 3);
    await t.until('the middle again', async () => { const at = await line(); return at === 50 || at; });
    // A link has it, and so do the cards after a search
    await p.goto('about:blank');
    await p.goto(url + '&view=both');
    await p.waitForSelector('#grid .card');
    await all('dark+light');
    await p.fill('#search', 'ledger');
    await p.waitForFunction(() => document.querySelectorAll('#grid .card').length === 1);
    await all('dark+light');
    await p.click('.cat[data-category="gradients"]');
    t.is('only themes have it', await p.isVisible('#view'), false);
  },
  async 'a theme\'s card comes alive under the pointer and the focus, one at a time, in the place of its picture, and not when paused'(t) {
    const p = t.page, name = () => p.evaluate(() => document.querySelector('.card-live.drawn iframe')?.closest('.card').querySelector('.card-title').textContent || '');
    await p.goto(new URL('../gallery/#themes?q=ascii%20ko', p.url()).href);
    await p.reload();
    await p.fill('#search', 'pond');
    await p.waitForFunction(() => document.querySelectorAll('#grid .card').length < 8);
    const thumb = (title) => p.locator('.card', { has: p.getByRole('heading', { name: title, exact: true }) }).locator('.thumb');
    await thumb('ASCII Koi Pond').hover();
    await t.until('alive', async () => (await name()) === 'ASCII Koi Pond' || name(), 15000);
    const boxes = await thumb('ASCII Koi Pond').evaluate((e) => [e, e.querySelector('iframe')].map((x) => x.getBoundingClientRect()).map((r) => [r.left, r.top, r.width, r.height].map(Math.round)));
    if (boxes[0].some((v, i) => Math.abs(v - boxes[1][i]) > 2)) throw new Error('beside its picture: ' + JSON.stringify(boxes));
    await thumb('Koi Pond (ASCII Wallpapers)').hover();
    await t.until('the next', async () => (await name()) === 'Koi Pond (ASCII Wallpapers)' || name(), 15000);
    t.is('one at a time', await p.locator('#grid iframe').count(), 1);
    await p.mouse.move(3, 3);
    await t.until('asleep', async () => await p.locator('#grid iframe').count() === 0 || 'still there');
    await p.focus('#sort');
    await p.keyboard.press('Tab');
    await t.until('by the keyboard', async () => (await name()) === 'ASCII Koi Pond' || name(), 15000);
    t.is('the focus stays', await p.evaluate(() => document.activeElement.className), 'card-open');
    await p.evaluate(() => document.querySelector('[data-motion]').click());
    t.is('paused', await p.locator('#grid iframe').count(), 0);
    await thumb('ASCII Koi Pond').hover();
    await p.waitForTimeout(900);
    t.is('and it stays so', await p.locator('#grid iframe').count(), 0);
  },
};
