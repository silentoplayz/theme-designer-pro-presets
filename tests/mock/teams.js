// Teams: the sidebar's section, a team's page and dialogs, and Settings > Teams (docs/assets/mock/teams.js)
const T = '.team-view ', SIDE = '[data-section-id="teams"] ', DIALOG = '[data-team-dialog] ';
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), selector);
const sidebar = async (t) => { const frame = await t.mock(); if (await frame.evaluate(() => document.querySelector('.app').classList.contains('collapsed'))) await frame.click('.sidebar-rail', { position: { x: 20, y: 400 } }); return frame; };
// Without the signs before their names
const teams = async (frame) => (await text(frame, SIDE + '.team-row')).map((s) => s.replace(/^[^A-Za-z]+/, ''));
const open = async (t, id) => { const frame = await sidebar(t); await frame.evaluate((i) => window.__tdpPages.chat('team:' + i), id); await frame.waitForSelector(T); return frame; };
const more = async (frame, label) => { await frame.click(T + '[data-team-do="more"]'); await frame.locator('.page-menu .mi').filter({ hasText: label }).first().click(); };
const yes = (frame) => frame.click('.confirm-panel .cf-btn.yes');

module.exports = {
  async 'the sidebar has my teams, sub-teams unfold under theirs, and a team opens in the first tab'(t) {
    let frame = await sidebar(t);
    t.is('my teams', await teams(frame), ['Design', 'Support']);
    await frame.hover(SIDE + '[data-chat="team:design"]');
    await frame.click(SIDE + '[data-unfold-team="design"]');
    t.is('with Motion', await teams(frame), ['Design', 'Motion', 'Support']);
    await frame.click(SIDE + '[data-chat="team:motion"]');
    t.is('its name on the page', (await text(frame, T + 'h1, ' + T + 'h2')).some((s) => s.includes('Motion')), true);
    t.is('the first tab', (await text(frame, '.panel-tab:not(.page-tab)'))[0].includes('Motion'), true);
    t.is('the composer', await frame.locator('#chat-input').isVisible(), false);
    frame = await t.mode('light');
    t.is('in a new mode', [await teams(frame), await frame.isVisible(T)], [['Design', 'Motion', 'Support'], true]);
    await frame.evaluate(() => window.__tdpPages.chat('new'));
    t.is('the composer of a new chat', await frame.locator('#chat-input').isVisible(), true);
  },
  async 'what a team shares opens where it belongs, and pins are picked in a dialog'(t) {
    let frame = await open(t, 'design');
    const about = t.contents.teams.find((x) => x.id === 'design');
    const shared = async (kind) => [...new Set(await frame.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => e.textContent.trim().replace(/^[^A-Za-z]+/, '')), `${T}[data-shared="${kind}"]`))].sort();
    const theirs = (list) => list.filter((it) => it.access.people['team:design']).map((it) => it.name).sort();
    t.is('its folders and models', [await shared('folders'), await shared('models')], [theirs(t.contents.folders), theirs(t.contents.workspace.models)]);
    await frame.click(T + '[data-team-do="pins"]');
    await frame.fill(DIALOG + '[data-dialog-find]', 'palette');
    await frame.locator(DIALOG + '[data-choose]').filter({ hasText: 'Palette Export' }).first().click();
    await frame.click(DIALOG + '[data-dialog-save]');
    t.is('a new pin', await frame.locator(T + '[data-unpin]').count(), about.pinned.length + 1);
    await frame.locator(T + '[data-unpin]').last().click({ force: true });
    t.is('without it', await frame.locator(T + '[data-unpin]').count(), about.pinned.length);
    await frame.locator(T + '[data-shared="knowledge"]').first().click();
    t.is('the page of a knowledge base', await text(frame, '.page-tab .label, .page-tab').then((all) => all.some((s) => s.startsWith('Knowledge'))), true);
    frame = await open(t, 'design');
    await frame.locator(T + '[data-shared="folders"]').first().click();
    t.is('the folder', await frame.isVisible('.folder-view'), true);
    t.is('the team in its access', await frame.locator('.folder-view aside [data-chat="team:design"]').isVisible(), true);
  },
  async 'members are found, added, made owners and removed'(t) {
    const frame = await open(t, 'support'), people = t.contents.teams.find((x) => x.id === 'support').members;
    await frame.locator(T + '[role="tab"]').filter({ hasText: 'Members' }).click();
    const names = () => frame.evaluate((s) => [...document.querySelectorAll(s + '[data-member-role]')].map((e) => `${e.dataset.memberRole} ${e.value}`), T);
    t.is('who is in it', (await names()).length, people.length);
    await frame.click(T + '[data-team-do="add"]');
    const one = frame.locator(DIALOG + '[data-choose]').first(), who = await one.getAttribute('data-choose');
    t.is('Add before a pick', await frame.isDisabled(DIALOG + '[data-dialog-save]'), true);
    await one.click();
    await frame.click(DIALOG + '[data-dialog-save]');
    t.is('the new one', (await names()).includes(`${who} member`), true);
    await frame.selectOption(`${T}[data-member-role="${who}"]`, 'owner');
    t.is('as an owner', (await names()).includes(`${who} owner`), true);
    await frame.fill(T + '[data-find-member]', who);
    t.is('found by name', await names(), [`${who} owner`]);
    await frame.locator(`${T}[data-member-out="${who}"]`).click({ force: true });
    await frame.fill(T + '[data-find-member]', '');
    t.is('without them', (await names()).length, people.length);
  },
  async 'a team is made, renamed with what is typed kept over a new mode, archived, brought back and deleted'(t) {
    let frame = await sidebar(t);
    await frame.hover(SIDE + '.side-head');
    await frame.click(SIDE + '[data-add="teams"]');
    await frame.click('[data-new-team]');
    await frame.fill('#team-name', 'Winter themes');
    await frame.fill('#team-identifier', 'des');
    await frame.click(DIALOG + '[data-dialog-save]');
    t.is('an identifier that is taken', await frame.locator(DIALOG).count(), 1);
    await frame.fill('#team-identifier', 'win');
    frame = await t.mode('light');
    t.is('what was typed', [await frame.inputValue('#team-name'), (await frame.inputValue('#team-identifier')).toUpperCase()], ['Winter themes', 'WIN']);
    await frame.click(DIALOG + '[data-dialog-save]');
    t.is('the sidebar with it', await teams(frame), ['Design', 'Support', 'Winter themes']);
    t.is('its page', await frame.isVisible(T), true);
    await more(frame, 'Archive');
    t.is('archived', (await teams(frame)).includes('Winter themes'), false);
    await frame.click(SIDE + '[data-old-teams]');
    t.is('under Archived', (await teams(frame)).includes('Winter themes'), true);
    await frame.locator(T).getByText(/Restore|Unarchive/).first().click();
    await more(frame, 'Delete');
    await yes(frame);
    t.is('deleted', [(await teams(frame)).includes('Winter themes'), await frame.locator(T).count()], [false, 0]);
  },
  async 'the section\'s + joins a team, a new folder of a team is shared with it, and a drag makes a sub-team'(t) {
    const frame = await sidebar(t);
    await frame.hover(SIDE + '.side-head');
    await frame.click(SIDE + '[data-add="teams"]');
    await frame.click('[data-join="accessibility"]');
    t.is('joined', await teams(frame), ['Accessibility', 'Design', 'Support']);
    await more(frame, 'New Folder');
    await frame.locator('.modal input[type="text"], .modal input:not([type])').first().fill('Contrast rounds');
    await t.page.keyboard.press('Enter');
    await t.until('the folder\'s page', async () => (await text(frame, '.folder-view'))[0]?.includes('Contrast rounds') || text(frame, '.folder-view'));
    await frame.evaluate(() => window.__tdpPages.chat('team:accessibility'));
    t.is('what the team shares', (await text(frame, T + '[data-shared="folders"]')).includes('Contrast rounds'), true);
    await frame.evaluate((side) => {
      const one = document.querySelector(side + '[data-chat="team:support"]'), two = document.querySelector(side + '[data-chat="team:design"]'), dataTransfer = new DataTransfer(), send = (el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
      send(one, 'dragstart'); send(two, 'dragover'); send(two, 'drop'); send(one, 'dragend');
    }, SIDE);
    t.is('Support under Design', await teams(frame), ['Accessibility', 'Design', 'Motion', 'Support']);
    await frame.evaluate(() => window.__tdpPages.chat('team:design'));
    t.is('on Design\'s page', (await text(frame, T + '[data-chat^="team:"]')).map((s) => s.replace(/^[^A-Za-z]+/, '')), ['Motion', 'Support']);
  },
  async 'Settings lists every team, filters them, and opens one to change it'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Teams'));
    const A = '[data-admin-teams] ', names = () => frame.evaluate((s) => [...document.querySelectorAll(s + '[data-admin-team] button')].map((e) => e.textContent.trim()), A);
    t.is('all of them', await names(), ['Accessibility', 'Design', 'Motion', 'Support']);
    await frame.fill(A + '[data-admin-find]', 'help');
    t.is('what "help" finds', await names(), ['Support']);
    await frame.fill(A + '[data-admin-find]', '');
    await frame.locator(A + '[data-admin-team]').filter({ hasText: 'Support' }).click();
    await frame.fill('#team-name', 'Help desk');
    await frame.click(DIALOG + '[data-dialog-save]');
    t.is('renamed', await names(), ['Accessibility', 'Design', 'Motion', 'Help desk']);
    frame = await t.mode('light');
    t.is('in a new mode', await frame.locator(A).count(), 1);
    await frame.evaluate(() => window.__tdpDialogs.closeModal(true));
    t.is('in the sidebar', (await teams(await sidebar(t))).includes('Help desk'), true);
  },
};
