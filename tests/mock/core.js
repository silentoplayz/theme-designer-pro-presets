// The tabs, Split screen and what a rebuild keeps (docs/assets/mock/core.js)
const tabs = (frame) => frame.evaluate(() => [...document.querySelectorAll('.panel-tab')].map((t) => t.textContent.trim() + (t.classList.contains('off') ? '' : '*')));

module.exports = {
  async 'a page opens as a tab beside the chat, comes back by its tab, and closes to where one was'(t) {
    const frame = await t.mock();
    await frame.click('.side-item[data-page="library"]');
    await frame.click('.side-item[data-page="workspace"]');
    await frame.click('.side-item[data-page="library"]');
    const open = await tabs(frame);
    t.is('the number of tabs', open.length, 3);
    if (!open[1].endsWith('*')) throw new Error('the library is not in front: ' + open);
    await frame.click('.page-tab:not(.off) .tab-x');
    t.is('the tab in front', (await tabs(frame)).findIndex((x) => x.endsWith('*')), 1);
    await frame.click('.side-item[data-chat="oklch"]');
    if (!await frame.isVisible('#messages-container')) throw new Error('a chat does not come to the front');
  },
  async 'Split screen shows the chat and a page side by side, and a new mode keeps it with its tabs'(t) {
    let frame = await t.open('calendar');
    await frame.click('.nav-split');
    for (let i = 0; i < 2; i++) {
      const [chat, page] = await frame.evaluate(() => ['#messages-container', '.page-view:not([hidden])'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.width)]; }));
      if (!chat[2] || !page[2] || chat[1] > page[0] + 1) throw new Error(`the chat is at ${chat}, the page at ${page}`);
      if (!i) frame = await t.mode('light');
    }
    await frame.click('.nav-split');
    if (await frame.isVisible('#messages-container')) throw new Error('the page does not cover the chat again');
  },
  async 'Escape closes what is on top, one at a time, and stays in the mock'(t) {
    const frame = await t.mock();
    const left = await frame.evaluate(() => {
      const D = window.__tdpDialogs, M = window.__tdpMenus;
      let outside = 0;
      window.addEventListener('keydown', () => { outside++; });
      const dialog = D.modal('owui', '<button id="in-dialog">Menu</button>');
      const button = dialog.querySelector('#in-dialog');
      M.show('page-end', button, null, { trigger: button, items: [{ label: 'One', run() {} }] });
      return [1, 2].map(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        return [document.querySelectorAll('.page-menu').length, document.querySelectorAll('.modal').length, outside];
      });
    });
    t.is('menus, dialogs and keys that went on, after each Escape', left, [[0, 1, 0], [0, 0, 0]]);
  },
  async 'the list of a dropdown opens in the mock and stays inside it, and picks by mouse and by keyboard'(t) {
    const frame = await t.mock(), { keyboard } = t.page, ENGINE = '#set-a-Web-Search-WEB_SEARCH_ENGINE-control';
    const list = () => frame.evaluate(() => {
      const box = document.querySelector('.choices'), by = document.querySelector('select[aria-expanded="true"]');
      if (!box) return null;
      const r = box.getBoundingClientRect(), s = by.getBoundingClientRect();
      return { inside: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, above: r.bottom <= s.top, rows: box.querySelectorAll('[role="option"]').length, on: document.activeElement.textContent.trim() };
    });
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Web Search'));
    await frame.locator('.set-main').getByLabel('Web Search', { exact: true }).click();
    const engine = frame.locator('.set-main').getByLabel('Web Search Engine', { exact: true });
    // The browser's own list opens on what nobody has prevented
    await frame.evaluate(() => { window.prevented = []; for (const type of ['mousedown', 'keydown']) window.addEventListener(type, (e) => { if (e.target.matches('select')) window.prevented.push(e.defaultPrevented); }); });
    await engine.click();
    const names = await engine.evaluate((e) => [...e.options].map((o) => o.text));
    t.is('the long list', await list(), { inside: true, above: false, rows: names.length, on: names[0] });
    await keyboard.type('sea');
    const wanted = names.find((name) => name.startsWith('sea'));
    t.is('the row after typing sea', (await list()).on, wanted);
    await keyboard.press('Enter');
    t.is('the list after Enter', await list(), null);
    t.is('what is picked', await engine.evaluate((e) => [e.value, e === document.activeElement]), [wanted, true]);
    await keyboard.press('ArrowDown');
    t.is('the row it opens on', (await list()).on, wanted);
    await keyboard.press('Escape');
    t.is('Settings after Escape', [await list(), await frame.locator('.set-main').isVisible()], [null, true]);
    await engine.click();
    await frame.locator('.choices [role="option"]').last().click();
    t.is('the last one, by mouse', await engine.inputValue(), names[names.length - 1]);
    // At the lower edge it opens upward
    const loader = frame.locator('.set-main').getByLabel('Web Loader Engine', { exact: true });
    await loader.evaluate((e) => { let box = e; while (box.scrollHeight <= box.clientHeight + 5 || !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement; box.scrollTop += e.getBoundingClientRect().bottom - innerHeight + 60; });
    await loader.click();
    const last = await list();
    t.is('the one at the lower edge', [last.inside, last.above], [true, true]);
    t.is('the browser\'s own lists held back', await frame.evaluate(() => window.prevented.every(Boolean) && window.prevented.length > 3), true);
  },
  async 'a theme reaches tooltips, toasts, dialogs and pages, and wins over classes'(t) {
    const frame = await t.open('calendar');
    const got = await frame.evaluate(() => {
      document.head.insertAdjacentHTML('beforeend', '<style>.tippy-content, [data-sonner-toast], .modal > div, .page-view div { letter-spacing: 3px } .modal { cursor: help }</style>');
      document.querySelector('.nav-split').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      window.__tdpDialogs.toast('Hello');
      window.__tdpDialogs.modal('owui tracking-tight', 'Hello');
      const spacing = (s) => getComputedStyle(document.querySelector(s)).letterSpacing;
      return [spacing('.tippy-box[data-theme="dark"] > .tippy-content'), spacing('[data-sonner-toast]'), spacing('.modal > div'), getComputedStyle(document.querySelector('.modal')).cursor];
    });
    t.is('what the theme set', got, ['3px', '3px', '3px', 'help']);
  },
};
