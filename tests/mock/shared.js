// Chats that others share with the visitor (docs/assets/mock/shared.js)
const search = async (frame, words) => { await frame.evaluate(() => window.__tdpDialogs.search()); if (words) await frame.fill('[data-search-input]', words); };
const V = '.page-view:not([hidden]) .shared-chat ';

module.exports = {
  async 'Search finds what others share, by itself and under Shared with you, and not among one\'s own'(t) {
    const frame = await t.mock(), titles = t.contents.shared.map((it) => it.title).sort();
    const found = () => frame.locator('[data-hit]').evaluateAll((all) => all.map((e) => e.innerText));
    await search(frame, 'list of all our theme');
    t.is('one of them', (await found()).some((x) => x.includes('A list of all our theme files')), true);
    await frame.fill('[data-search-input]', '');
    await frame.click('[data-do="panel:types"]');
    await frame.locator('[data-slot="panel"], [data-slot="tools"], .app-dropdown-menu').getByText('Chats', { exact: true }).last().click();
    await frame.click('[data-do="panel:filters"]');
    if (!await frame.locator('[data-do="sharing:shared"]').count()) await frame.click('[data-do="panel:view"]');
    await frame.click('[data-do="sharing:shared"]');
    const got = await found();
    t.is('all of them', titles.filter((name) => !got.some((x) => x.includes(name))), []);
    t.is('and only those', got.length, titles.length);
    await frame.locator('[data-hit]').first().dblclick();
    await frame.waitForSelector(V + 'h1');
  },
  async 'a shared chat can be read and copied from, and nothing else'(t) {
    const frame = await t.mock();
    for (const it of t.contents.shared) {
      await frame.evaluate((key) => window.__tdpPages.follow('/s/' + key), it.key);
      t.is(it.title, [await frame.innerText(V + 'h1'), await frame.locator(V + '.message-listitem').count()], [it.title, it.rows.length]);
      t.is('what one can do', [...new Set(await frame.locator(V + '.buttons [data-do]').evaluateAll((all) => all.filter((e) => e.getClientRects().length).map((e) => e.dataset.do)))].sort(), ['collapse', 'copy', 'copy-code', 'fork', 'info'].filter((name) => /^(copy|fork|info)$/.test(name) || it.rows.some((row) => row.text.includes('```'))));
    }
  },
  async 'Clone Chat and Fork make a chat of one\'s own, which goes on'(t) {
    const frame = await t.mock(), it = t.contents.shared[0], first = () => frame.locator('.side-scroll .side-item.active .label').first().innerText();
    await frame.evaluate((key) => window.__tdpPages.follow('/s/' + key), it.key);
    await frame.click(V + '[data-clone]');
    t.is('cloned', [await first(), await frame.locator('#messages-container .message-listitem').count()], ['Clone of ' + it.title, it.rows.length]);
    await frame.click('#chat-input');
    await t.page.keyboard.type('And in Light?');
    await t.page.keyboard.press('Enter');
    await t.until('it goes on', async () => (await frame.locator('#messages-container .message-listitem').count()) === it.rows.length + 2);
    await frame.evaluate((key) => window.__tdpPages.follow('/s/' + key), it.key);
    t.is('the shared one stays', await frame.locator(V + '.message-listitem').count(), it.rows.length);
    await frame.locator(V + '[data-do="fork"]').first().click({ force: true });
    t.is('forked', await first(), it.title + ' (fork)');
  },
  async 'without bubbles a question has the name of who asked it'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    await frame.click('.set-form [data-key="Chat/Chat Bubble UI"]');
    frame = await t.mode('light');
    await frame.click('.set-back');
    const it = t.contents.shared[0];
    await frame.evaluate((key) => window.__tdpPages.follow('/s/' + key), it.key);
    await t.until('their name', async () => { const got = await frame.locator(V + 'h3').first().innerText({ timeout: 2000 }).catch(() => ''); return got === it.by || got; });
  },
};
