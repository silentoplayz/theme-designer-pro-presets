// Comments on chats, notes, canvases and the things of the workspace (docs/assets/mock/comments.js)
const V = '.page-view:not([hidden]) ', BOX = '.comments-box ';
const said = (frame, where) => frame.evaluate((s) => [...document.querySelectorAll(s + '[data-comment]')].filter((e) => e.offsetParent).map((e) => e.querySelector('.comment-text')?.innerText.trim() || 'gone'), where);
const marks = (frame, name) => frame.evaluate((n) => [...(CSS.highlights.get(n) || [])].map((r) => r.toString().replace(/\s+/g, ' ')), name);
const every = (list) => list.reduce((n, c) => n + 1 + c.replies.length, 0);
const of = (t, kind, id) => t.contents.comments.find((c) => c.kind === kind && c.id === id).list;
const follow = (frame, href) => frame.evaluate((h) => window.__tdpPages.follow(h), href);
// Marks the first words of what a selector finds, as a visitor does
const select = (frame, selector, n) => frame.evaluate(([s, to]) => {
  const e = [...document.querySelectorAll(s)].find((x) => x.offsetParent), text = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(), range = document.createRange();
  (e.closest('[contenteditable="true"]') || document.body).focus({ preventScroll: true });
  range.setStart(text, 0);
  range.setEnd(text, to);
  getSelection().removeAllRanges();
  getSelection().addRange(range);
  return range.toString();
}, [selector, n]);

module.exports = {
  async 'a note says how many there are, marks their passages, and takes one more, an answer and a change'(t) {
    let frame = await t.mock();
    const list = of(t, 'note', 'light-mode'), n = every(list);
    await follow(frame, '/notes/light-mode');
    await t.until('the marks', async () => { const got = (await marks(frame, 'comment-anchors')).length; return got === list.filter((c) => c.quote).length || got; });
    const button = V + '[data-comments]';
    t.is('the button', await frame.getAttribute(button, 'aria-label'), `Comments (${n})`);
    await frame.click(button);
    t.is('all of them', (await said(frame, BOX)).length, n);
    t.is('an arrow on the button that sends', await frame.locator(BOX + '[data-field] [data-say] svg path').count(), 1);
    await frame.fill(BOX + '[data-field] .tiptap', 'One of mine');
    await t.page.keyboard.press('Enter');
    await t.until('the last one', async () => { const got = (await said(frame, BOX)).at(-1); return got === 'One of mine' || got; });
    t.is('the count', await frame.getAttribute(button, 'aria-label'), `Comments (${n + 1})`);
    await frame.locator(BOX + '[data-answer]').last().click();
    await frame.locator(BOX + '[data-thread-of] .tiptap').fill('And an answer');
    await t.page.keyboard.press('Enter');
    await t.until('the answer', async () => { const got = (await said(frame, BOX)).slice(-2); return got.join() === 'One of mine,And an answer' || got; });
    await frame.locator(BOX + '[data-say-more]').last().click();
    await frame.locator('.page-menu .mi').filter({ hasText: 'Edit' }).click();
    await frame.locator(BOX + '[data-thread-of] .tiptap').fill('Changed');
    await frame.locator(BOX + '[data-thread-of] [data-say]').click();
    await t.until('the change', async () => { const got = (await said(frame, BOX)).at(-1); return got === 'Changed' || got; });
    frame = await t.mode('light');
    t.is('in a new mode', await frame.getAttribute(button, 'aria-label'), `Comments (${n + 2})`);
    await frame.click(button);
    await frame.locator(BOX + '[data-say-more]').last().click();
    await frame.locator('.page-menu .mi').filter({ hasText: 'Delete' }).click();
    await frame.locator('.confirm-panel').getByRole('button', { name: 'Confirm' }).click();
    await t.until('without the answer', async () => { const got = (await said(frame, BOX)).at(-1); return got === 'One of mine' || got; });
    await t.page.keyboard.press('Escape');
    t.is('closed', await frame.locator(BOX).count(), 0);
  },
  async 'every passage and every box that somebody commented on is there'(t) {
    const frame = await t.mock();
    for (const { kind, id, list } of t.contents.comments) {
      const quotes = list.filter((c) => c.quote);
      if (kind === 'canvas') { await follow(frame, '/canvases/' + id); await t.until('pins on ' + id, async () => { const got = await frame.locator(V + '[data-pin]').count(); return got === quotes.length || got; }); }
      if (kind === 'note' || kind === 'chat') { await follow(frame, `/${kind}s/${id}`); await t.until('marks in ' + id, async () => { const got = (await marks(frame, 'comment-anchors')).length; return got === quotes.length || got; }); }
    }
    await follow(frame, '/canvases/where-it-went');
    await frame.click(V + '[data-comments]');
    await frame.locator(BOX + '[data-to-pin]').first().click();
    t.is('its card on the canvas', await frame.locator(V + '[data-card] [data-comment]').count() > 0, true);
  },
  async 'a chat has them beside it, and a selected passage takes one'(t) {
    const frame = await t.mock(), n = every(of(t, 'chat', 'css-sidebar'));
    await follow(frame, '/chats/css-sidebar');
    const text = await select(frame, '.chat-assistant p', 30);
    await frame.click('[data-ask="comment"]');
    t.is('what it is about', (await marks(frame, 'comment-draft')), [text]);
    await frame.locator('.comments-card .tiptap').fill('About this');
    await t.page.keyboard.press('Enter');
    await t.until('two marks', async () => { const got = (await marks(frame, 'comment-anchors')).length; return got === 2 || got; });
    await t.page.keyboard.press('Control+Shift+Y');
    await t.until('beside it', async () => { const got = (await said(frame, V)).length; return got === n + 1 || got; });
    t.is('the tab', (await frame.locator('.page-tab').filter({ hasText: 'Comments' }).innerText()).replace(/\s+/g, ' ').trim(), `Comments ${n + 1}`);
    await frame.evaluate(() => window.__tdpOpenChat('first-theme'));
    await t.until('those of the next chat', async () => { const got = (await said(frame, V)).length; return got === every(of(t, 'chat', 'first-theme')) || got; });
  },
  async 'a selection in a note takes one from the bar, and the pointer over a passage shows what was said'(t) {
    const frame = await t.mock();
    await follow(frame, '/notes/start');
    await t.until('the mark', async () => { const got = (await marks(frame, 'comment-anchors')).length; return got === 1 || got; });
    const at = await frame.evaluate(() => { const [range] = CSS.highlights.get('comment-anchors'), r = range.getClientRects()[0]; return { x: r.left + 12, y: r.top + r.height / 2, w: innerWidth }; });
    const view = await (await frame.frameElement()).boundingBox(), k = view.width / at.w;
    await t.page.mouse.move(view.x + at.x * k, view.y + at.y * k, { steps: 3 });
    await frame.waitForSelector('.comments-card [data-view-comment]');
    await frame.click('.comments-card [data-view-comment]');
    t.is('the whole of it', (await said(frame, BOX)).length, every(of(t, 'note', 'start')));
    await t.page.keyboard.press('Escape');
    await select(frame, V + '[contenteditable="true"] p', 12);
    await frame.locator('.note-bar').getByRole('button', { name: 'Comment' }).click();
    await frame.locator('.comments-card .tiptap').fill('Here');
    await frame.click('.comments-card [data-say]');
    await t.until('two marks', async () => { const got = (await marks(frame, 'comment-anchors')).length; return got === 2 || got; });
  },
  async 'a row of the workspace opens its own, without opening the thing, and Features switches all off'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpPages.open('workspace', { kind: 'prompts' }));
    const row = frame.locator(V + '[data-row]').filter({ hasText: 'Review my CSS' });
    await row.locator('[data-comments]').click();
    t.is('what they are about', (await frame.locator(BOX + '[role="dialog"]').innerText()).includes('Review my CSS'), true);
    t.is('how many', (await said(frame, BOX)).length, every(of(t, 'prompts', 'Review my CSS')));
    t.is('still the list', await row.count(), 1);
    await t.page.keyboard.press('Escape');
    await row.getByRole('button', { name: 'More' }).click();
    await frame.locator('.page-menu .mi').filter({ hasText: 'Comments' }).click();
    await frame.waitForSelector(BOX);
    await t.page.keyboard.press('Escape');
    await row.locator('a').first().click();
    t.is('in the editor', /^Comments \(\d\)$/.test(await frame.locator(V + '[data-comments]').first().getAttribute('aria-label')), true);
    await frame.evaluate(() => { (window.__tdpPages.stored('search').values['a:Features'] ||= {})['Features/Comments'] = false; window.dispatchEvent(new CustomEvent('tdp:pref', { detail: { page: 'a:Features', key: 'Features/Comments', value: false } })); });
    await t.until('no button', async () => { const got = await frame.locator(V + '[data-comments]').filter({ visible: true }).count(); return got === 0 || got; });
  },
  async 'what is connected in Integrations shows up where it is used'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Integrations'));
    const page = await frame.locator('.set-main').innerText();
    t.is('nothing is empty', /No (connectors|machines|external)/.test(page), false);
    await frame.evaluate(() => window.__tdpDialogs.closeModal(true));
    frame = await t.mock();
    await frame.evaluate(() => window.__tdpOpenChat('default'));
    const box = frame.locator('[data-composer-id]').filter({ visible: true }).first();
    await box.locator('[data-machines]').click();
    await frame.locator('[data-name="Workshop"]').click();
    t.is('the machine', (await box.locator('[data-machines]').innerText()).trim(), 'Workshop');
    await box.getByRole('button', { name: 'More' }).first().click();
    await frame.locator('.page-popup [data-go="tools"]').click();
    const tools = await frame.locator('.page-popup [data-list]').innerText();
    t.is('the connectors', [/Connectors/.test(tools), /Issue Tracker/.test(tools), /Weather/.test(tools)], [true, true, false]);
    await t.page.keyboard.press('Escape');
    await frame.evaluate(() => { window.__tdpPages.closeMenu(); window.__tdpPages.open('workspace', { kind: 'knowledge' }); });
    const row = frame.locator(V + '[data-row]').filter({ hasText: 'Company wiki' });
    t.is('read only', /Read Only/.test(await row.innerText()), true);
    await row.locator('a').first().click();
    await frame.fill('[data-test-query]', 'Who may change the theme?');
    await frame.click('[data-do="testSource"]');
    t.is('its answer', /theme-changes\.md/.test(await frame.locator('[data-test-result]').innerText()), true);
  },
  async 'the card over a picture in Users is as small as it is there'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Users'));
    await frame.locator('[data-profile="Jonas Weber"]').filter({ visible: true }).first().hover();
    const width = await frame.locator('[data-profile-card]').evaluate((e) => e.offsetWidth);
    t.is('at most 16rem', width > 150 && width <= 330, true);
  },
};
