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
