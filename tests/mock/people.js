// Settings > Users, Groups and Analytics with Leaderboard and Feedback (the second part of docs/assets/mock/places.js)
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), selector);
const settings = async (t, page) => { const frame = await t.mock(); await frame.evaluate((p) => window.__tdpPages.settings('a:' + p), page); await frame.waitForSelector(`[data-${page.toLowerCase()}]`); return frame; };
// A field that has the mock's list, as somebody picking from it changes it
const choose = (frame, selector, value) => frame.evaluate(([s, v]) => { const field = document.querySelector(s); field.value = v; ['input', 'change'].forEach((type) => field.dispatchEvent(new Event(type, { bubbles: true }))); }, [selector, value]);
const names = (frame) => text(frame, '[data-users] tbody td:first-child .truncate');
const tree = (frame) => text(frame, '[data-tree-row] [data-drag-group] > span:first-child');
const row = (name) => `[data-user="${name}"]`;
const number = (words) => Number(words.replace(/\D/g, ''));

module.exports = {
  async 'the search bars of Users, Groups, Leaderboard and Feedback let an animation show through, and are solid without one'(t) {
    const fill = (frame) => frame.evaluate(() => getComputedStyle(document.querySelector('.set-panel .sticky.bg-base-0')).backgroundColor), clear = 'rgba(0, 0, 0, 0)';
    for (const page of ['Users', 'Groups']) if (await fill(await settings(t, page)) === clear) throw new Error(`rows show through the bar of ${page}`);
    await t.page.selectOption('#preset', 'ascii_cloud_drift.json');
    for (const page of ['Users', 'Groups']) await t.until(page, async () => { const now = await fill(await settings(t, page)); return now === clear || now; });
    const frame = await settings(t, 'Analytics');
    for (const view of ['leaderboard', 'feedback']) { await choose(frame, '[data-view]', view); t.is(view, await fill(frame), clear); }
  },
  async 'a user is edited, archived, added and deleted, and a new mode keeps the open dialog'(t) {
    let frame = await settings(t, 'Users');
    await frame.click('[data-role="Priya Nair"]');
    await frame.fill('[data-d="email"]', 'nope');
    await frame.click('[data-people-dialog] [data-save]');
    t.is('the dialog with a wrong address', await frame.locator('[data-people-dialog]').count(), 1);
    await frame.fill('[data-d="email"]', 'priya.nair@example.com');
    await choose(frame, '[data-d="role"]', 'admin');
    frame = await t.mode('light');
    t.is('what was typed, after a new mode', await frame.inputValue('[data-d="email"]'), 'priya.nair@example.com');
    await frame.click('[data-people-dialog] [data-save]');
    t.is('the new role and address', (await text(frame, `${row('Priya Nair')} td`)).slice(1, 3), ['Change User Roleadmin', 'priya.nair@example.com']);
    await frame.click(`${row('Kenji Mori')} [data-do^="userMenu"]`);
    await frame.click('.mi:has-text("Archive User")');
    t.is('an archived one in the list', (await names(frame)).includes('Kenji Mori'), false);
    await frame.click(`${row('Lucas Meyer')} [data-do^="userMenu"]`);
    await frame.click('.mi:has-text("Delete User")');
    await frame.click('button:has-text("Confirm")');
    await frame.click('[data-do="addUser"]');
    await frame.fill('[data-d="name"]', 'Nora Lind');
    await frame.fill('[data-d="email"]', 'nora@example.com');
    await frame.fill('[data-d="password"]', 'for this test only');
    await frame.click('[data-people-dialog] [data-save]');
    t.is('who is there', await names(frame), ['You', 'Mia Chen', 'Jonas Weber', 'Priya Nair', 'Leah Novak', 'Omar Haddad', 'Sofia Rossi', 'Amara Okafor', 'Nora Lind']);
    const known = await frame.evaluate(() => window.__tdpPages.people);
    t.is('who can be picked elsewhere', [known.includes('Nora Lind'), known.includes('Lucas Meyer')], [true, false]);
    frame = await t.mode('dark');
    t.is('whom others can pick after a new mode', await frame.evaluate(() => window.__tdpPages.people.includes('Nora Lind')), true);
  },
  async 'a user\'s other tabs show what the rest of the mock says, and a CSV file adds people'(t) {
    const frame = await settings(t, 'Users');
    await frame.click('[data-role="Priya Nair"]');
    await frame.click('[data-tab-of="Activity"]');
    const said = await text(frame, '[data-people-dialog] li'), hers = t.contents.notes.filter((n) => n.by === 'Priya Nair').map((n) => n.title);
    hers.forEach((title) => { if (!said.some((line) => line.includes(title))) throw new Error('no line about ' + title); });
    await frame.click('[data-tab-of="Chats"]');
    const before = await text(frame, '[data-people-dialog] li button.truncate');
    await frame.fill('[data-people-dialog] [data-d="q"]', 'contrast');
    const found = await text(frame, '[data-people-dialog] li button.truncate');
    if (!before.length || found.length >= before.length || found.some((title) => !/contrast/i.test(title))) throw new Error('the search finds ' + found.slice(0, 4));
    await frame.click('[data-tab-of="Preview"]');
    const people = ['Priya Nair', 'group:reviewers', 'team:design', 'team:support', 'team:accessibility', 'team:motion'], can = t.contents.workspace.tools.filter((it) => it.access.open || it.owner === 'Priya Nair' || people.some((key) => it.access.people[key])).map((it) => it.name);
    const shown = await text(frame, '[data-preview] section:last-child li');
    if (shown.some((name) => !can.includes(name))) throw new Error('the tools are ' + shown);
    await frame.click('[data-shut]');
    await frame.click('[data-do="addUser"]');
    await frame.click('[data-act="tab:import"]');
    await frame.setInputFiles('[data-csv]', { name: 'people.csv', mimeType: 'text/csv', buffer: Buffer.from('Name,Email,Password,Role\n"Lind, Nora",nora@example.com,x,user\nwrong,row\nIvo Kast,ivo@example.com,x,pending\n') });
    await frame.waitForSelector('text=1 document(s) selected.');
    await frame.click('[data-people-dialog] [data-save]');
    t.is('the last two', (await names(frame)).slice(-2), ['Lind, Nora', 'Ivo Kast']);
  },
  async 'a group is dragged into another one and out again, and gives its rights on'(t) {
    let frame = await settings(t, 'Groups');
    t.is('the groups', await tree(frame), ['Reviewers', 'Theme editors']);
    await frame.dragAndDrop('[data-drag-group="reviewers"]', '[data-tree-row="editors"]');
    t.is('the groups as a tree', await tree(frame), ['Theme editors', 'Reviewers']);
    // An own child is no place for a group
    await frame.dragAndDrop('[data-drag-group="editors"]', '[data-tree-row="reviewers"]');
    t.is('the groups after a move that can\'t be', await tree(frame), ['Theme editors', 'Reviewers']);
    await frame.click('[data-tree-row="editors"]');
    await frame.click('[data-tab-of="Users"]');
    await frame.click('[data-do="act:filterMembers"]');
    await frame.hover('.mi:has-text("Members")');
    await frame.click('.mi:has-text("Inherited")');
    await frame.press('body', 'Escape');
    t.is('who is in it through the other one', (await text(frame, '[data-people-dialog] li span.text-base-800')).sort(), ['Amara Okafor', 'Jonas Weber', 'Priya Nair']);
    await frame.click('[data-shut]');
    frame = await t.mode('light');
    await frame.click('[data-do="foldGroup:editors"]');
    t.is('the groups with the parent shut', await tree(frame), ['Theme editors']);
    await frame.click('[data-do="foldGroup:editors"]');
    // The same with events as another script would send them
    await frame.evaluate(async () => {
      const data = new DataTransfer(), send = (el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }));
      send(document.querySelector('[data-drag-group="reviewers"]'), 'dragstart');
      await new Promise((done) => setTimeout(done, 50));
      const top = document.querySelector('[data-tree-root]');
      if (top.hidden) throw new Error('nowhere to drop it at the top');
      send(top, 'dragover');
      send(top, 'drop');
    });
    t.is('the groups at the top again', await frame.evaluate(() => window.__tdpPages.stored('search').lists.groups.map((g) => g.parent || '')), ['', '']);
  },
  async 'permissions, members and a new group are kept, and Users counts the groups'(t) {
    let frame = await settings(t, 'Groups');
    await frame.click('[data-do="everyone"]');
    await frame.click('[data-permission="features.api_keys"]');
    await frame.click('[data-people-dialog] [data-save]');
    await frame.click('[data-tree-row="reviewers"]');
    await frame.click('[data-tab-of="Permissions"]');
    t.is('what everybody may, in a group', await frame.getAttribute('[data-permission="features.api_keys"]', 'aria-checked'), 'true');
    t.is('Import Models without Models Access', await frame.locator('[data-permission="workspace.models_import"]').count(), 0);
    await frame.click('[data-permission="workspace.models"]');
    t.is('Import Models with it', await frame.locator('[data-permission="workspace.models_import"]').count(), 1);
    await frame.click('[data-permission="features.api_keys"]');
    t.is('the note that it stays on', await frame.locator('[data-stays]').count(), 1);
    await frame.click('[data-tab-of="Users"]');
    await frame.click('[data-act="member:Kenji Mori"]', { force: true });
    await frame.click('[data-tab-of="General"]');
    await frame.click('[data-people-dialog] [data-save]');
    t.is('the row of the group', (await text(frame, '[data-tree-row="reviewers"] td')).slice(1), ['4', 'Custom permissions']);
    await frame.click('[data-do="addGroup"]');
    t.is('Save without a name', await frame.isDisabled('[data-people-dialog] [data-save]'), true);
    await frame.fill('#group-name', 'Guests');
    await frame.click('[data-people-dialog] [data-save]');
    frame = await t.mode('light');
    t.is('the groups', await tree(frame), ['Guests', 'Reviewers', 'Theme editors']);
    frame = await settings(t, 'Users');
    t.is('the groups of a new member', (await text(frame, `${row('Kenji Mori')} td`))[3], '1');
  },
  async 'the numbers of Analytics fit each other in every range, for one group and in the sessions'(t) {
    let frame = await settings(t, 'Analytics');
    const figure = async (name) => number(await frame.getAttribute(`dl > div:has(dt:text-is("${name}")) dd`, 'title'));
    const column = (n) => frame.evaluate((k) => [...document.querySelectorAll('[data-analytics] tbody tr')].reduce((sum, r) => sum + Number(r.children[k].textContent.replace(/\D/g, '')), 0), n);
    for (const range of ['Last 24 hours', 'Last 7 days', 'Last 30 days', 'Last 12 months', 'All time']) {
      await choose(frame, '[data-pick-stat="range"]', range);
      const all = await figure('Messages');
      t.is('the messages of the models, ' + range, await column(2), all);
      t.is('input and output, ' + range, await figure('Input') + await figure('Output'), await figure('Tokens'));
      await frame.click('[data-set="table:Users"]');
      t.is('the messages of the people, ' + range, await column(2), all);
      await frame.click('[data-set="table:Models"]');
    }
    await choose(frame, '[data-pick-stat="range"]', 'Last 30 days');
    const everyone = await figure('Users');
    await choose(frame, '[data-pick-stat="group"]', 'reviewers');
    t.is('the people of a group', await figure('Users'), 3);
    if (everyone <= 3) throw new Error('only ' + everyone + ' people');
    const messages = await figure('Messages');
    await frame.click('[data-set="view:Sessions"]');
    t.is('the prompts of its sessions', number((await text(frame, '[aria-label="Session summary"] dl > div:nth-child(2) dd'))[0]), messages);
    frame = await t.mode('light');
    await frame.locator('[data-do^="session:"]').first().click();
    const said = await text(frame, '[data-people-dialog] dl dd');
    t.is('the bars of a session', await frame.locator('[data-people-dialog] [data-act^="bar:"]').count(), Number(said[1]));
    await frame.click('[data-act="look:Timeline"]');
    await frame.click('[data-shut]');
    await frame.click('[data-set="view:Overview"]');
    await choose(frame, '[data-pick-stat="range"]', 'Custom range');
    t.is('a range without dates', (await text(frame, '[data-analytics] .my-10')).length, 1);
  },
  async 'the chart compares, shows the activity and says what it is about, and one model stands alone'(t) {
    const frame = await settings(t, 'Analytics');
    await choose(frame, '[data-pick-stat="every"]', 'Daily');
    t.is('the days', await frame.locator('[data-point]').count(), 7);
    await frame.hover('[data-point="6"]');
    await frame.waitForSelector('.chart-tip');
    await frame.click('[data-set="only:Color Coach"]');
    t.is('the colors', await frame.evaluate(() => new Set([...document.querySelectorAll('[data-point] span span')].map((bar) => bar.style.background)).size), 1);
    await frame.click('[data-do="compare"]');
    t.is('the lines', await frame.locator('[data-chart] polyline').count(), 2);
    await frame.click('[data-set="chart:Activity"]');
    t.is('the lanes', await frame.locator('[data-lane]').count(), 1);
    await frame.click('[data-do="model:Color Coach"]');
    await frame.click('[data-act="range:all"]');
    if (!await frame.locator('[data-ups]').count()) throw new Error('no ratings in the chart');
    await frame.click('[data-tab-of="Chats"]');
    if (!(await text(frame, '[data-more] > div')).length) throw new Error('no chats with it');
  },
  async 'every chat in Feedback, in the sessions and in the list of a person can be opened, and says what its title says'(t) {
    const frame = await settings(t, 'Analytics');
    const bad = await frame.evaluate(() => { const T = window.__tdpPages, all = T.stored('feedback').list; return all.filter((f) => { const it = T.theirs(f.chat), text = it && window.__tdpChats[f.chat].html; return !text || it.by !== f.user || !text.includes('>' + f.model + '<') || (f.siblings || []).some((name) => !text.includes('>' + name + '<')); }).map((f) => f.chat); });
    t.is('ratings without their chat', bad, []);
    const counted = await frame.evaluate(() => { const T = window.__tdpPages, ids = T.countedChats(); return [ids.length > 1000, ids.filter((id) => !T.theirs(id)).length]; });
    t.is('the counted ones that are only a title', counted, [true, 0]);
    await choose(frame, '[data-view]', 'feedback');
    await frame.locator('[data-do^="feedback:"]').nth(2).click();
    const asked = await frame.evaluate(() => window.__tdpPages.stored('feedback').list.map((f) => f.chat));
    const chat = frame.locator('[data-people-dialog] [data-act^="chat:"]'), id = await chat.innerText();
    t.is('its id', asked.includes(id), true);
    await chat.click();
    t.is('the page that opens', await frame.locator('.shared-chat h1').innerText(), await frame.evaluate((x) => window.__tdpPages.theirs(x).title, id));
    await frame.click('.shared-chat [data-clone]');
    await t.until('its copy', () => frame.evaluate(() => /^Clone of /.test(window.__tdpChat.title(window.__tdpChat.key()))));
  },
  async 'a rating in a chat is in Feedback and moves the Leaderboard'(t) {
    const frame = await t.mock(), last = '.message-listitem:last-child ', part = `${last}.side-card:nth-child(2) .branch:not([hidden]) `;
    await frame.evaluate(() => window.__tdpChat.send('Which hue is calm?', { models: ['Preview Model', 'Vision Model'] }));
    await t.until('the replies', () => frame.evaluate(() => !document.querySelector('.streaming') || 'still writing'), 20000);
    await frame.click(part + '[data-do="good"]');
    await frame.click(part + '.rate-form button:text-is("9")');
    await frame.click(part + '.rate-form button:text-is("Accurate information")');
    await frame.fill(part + '.rate-form textarea', 'Short and right');
    await frame.click(part + '[data-do="rated"]');
    await settings(t, 'Analytics');
    await choose(frame, '[data-view]', 'leaderboard');
    const vision = (await text(frame, '[data-do="rank:Vision Model"] td')).slice(2);
    if (!(Number(vision[0]) > 1000) || !vision[1].endsWith('1')) throw new Error('the row is ' + vision);
    await choose(frame, '[data-view]', 'feedback');
    const first = (await text(frame, '[data-do^="feedback:"]'))[0];
    if (!/Vision ModelPreview Model ?Won/.test(first)) throw new Error('the first one is ' + first);
    await frame.locator('[data-do^="feedback:"]').first().click();
    const said = await frame.textContent('[data-people-dialog]');
    ['Which hue is calm?', 'accurate_information', 'Short and right'].forEach((words) => { if (!said.includes(words)) throw new Error(`${words} is missing in ${said}`); });
    await frame.click('[data-shut]');
    await frame.click('[data-do="feedbackActions"]');
    const [file] = await Promise.all([t.page.waitForEvent('download'), frame.click('.mi:has-text("Export as CSV")')]);
    if (!/^feedback-history-export-\d+\.csv$/.test(file.suggestedFilename())) throw new Error('the file is ' + file.suggestedFilename());
    const count = await frame.locator('[data-do^="feedback:"]').count();
    await frame.locator('[data-do^="feedbackMenu:"]').first().click();
    await frame.click('.mi:has-text("Delete")');
    await frame.locator('.page-modal button:text-is("Delete"), .modal button:text-is("Delete"), button:text-is("Delete")').last().click();
    t.is('the feedback after one is deleted', await frame.locator('[data-do^="feedback:"]').count(), count - 1);
  },
};
