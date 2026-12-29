// Tasks: the page, the folders' tab, a task's own page and what is written there (docs/assets/mock/tasks.js)
const V = '.page-view:not([hidden]) ';
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), selector);
const rows = (frame, where = V) => frame.evaluate((s) => [...document.querySelectorAll(s + '[data-task-row]')].filter((e) => e.offsetParent).map((e) => e.dataset.taskRow), where);
const group = (frame, name, where = V) => frame.locator(`${where}[data-fold]`).filter({ hasText: name }).first().innerText().then((s) => s.replace(/\s+/g, ' ').trim());
const list = (t) => t.open('tasks');
const pick = async (frame, menu, ...labels) => { await frame.click(menu); for (const label of labels.slice(0, -1)) await frame.locator('.page-menu .mi').filter({ hasText: label }).first().hover(); await frame.locator(labels.length > 1 ? '.submenu .mi' : '.page-menu .mi').filter({ hasText: labels[labels.length - 1] }).first().click(); };
const task = async (t, id) => { const frame = await t.mock(); await frame.evaluate((i) => window.__tdpPages.open('task', { id: i }, i), id); await frame.waitForSelector(`${V}[data-task="${id}"]`); return frame; };
const drag = (frame, from, to) => frame.evaluate(([a, b]) => {
  const one = document.querySelector(a), two = document.querySelector(b), dataTransfer = new DataTransfer(), send = (el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
  send(one, 'dragstart'); send(two, 'dragover'); send(two, 'drop'); send(one, 'dragend');
}, [from, to]);

module.exports = {
  async 'the page lists what is mine, by status, and says how many'(t) {
    const frame = await list(t), mine = t.contents.tasks.filter((x) => x.for === 'You');
    t.is('the tab', (await text(frame, '.page-tab')).some((s) => s.startsWith('Tasks')), true);
    const want = Object.entries({ 'To do': 'todo', 'In progress': 'in_progress', Done: 'done' }).map(([name, id]) => `${name} ${mine.filter((x) => x.status === id).length}`);
    t.is('the groups', [await group(frame, 'To do'), await group(frame, 'In progress'), await group(frame, 'Done')], want);
    t.is('rows, while what is done is folded', (await rows(frame)).length, mine.filter((x) => !['done', 'canceled'].includes(x.status)).length);
    // Urgent first, and of two alike the one with the higher number, as Open WebUI's server sorts them
    const rank = ['urgent', 'high', 'medium', 'low', ''], todo = mine.filter((x) => x.status === 'todo').sort((a, b) => rank.indexOf(a.priority) - rank.indexOf(b.priority) || b.number - a.number).map((x) => x.id);
    t.is('the order of what is to do', (await rows(frame)).slice(0, todo.length), todo);
    await frame.locator(`${V}[data-fold]`).filter({ hasText: 'Done' }).click();
    t.is('rows with Done unfolded', (await rows(frame)).length, mine.filter((x) => x.status !== 'canceled').length);
    await frame.locator(V).getByRole('tab', { name: 'Created' }).click();
    const made = t.contents.tasks.filter((x) => x.by === 'You' && !['done', 'canceled'].includes(x.status)).length;
    await t.until('what one has created', async () => { const n = (await rows(frame)).length; return n >= made || n; });
  },
  async 'searching, a filter and its chip leave fewer rows, and Clear filters brings them back'(t) {
    let frame = await list(t);
    const all = await rows(frame);
    await frame.fill(V + '[data-find-tasks]', 'restore');
    t.is('what "restore" finds', await rows(frame), ['try-a-restore']);
    await frame.press(V + '[data-find-tasks]', 'Escape');
    t.is('after Escape', await rows(frame), all);
    await pick(frame, V + '[data-act="filter"]', 'Priority', 'Urgent');
    t.is('the menu stays open', await frame.locator('.submenu .mi[aria-checked="true"]').count(), 1);
    await t.page.keyboard.press('Escape');
    const urgent = await rows(frame);
    t.is('what is urgent', urgent, t.contents.tasks.filter((x) => x.for === 'You' && x.priority === 'urgent' && !['done', 'canceled'].includes(x.status)).map((x) => x.id));
    t.is('the chip', /Priority[\s\S]*Urgent/.test(await frame.locator(V + '[data-chips]').innerText()), true);
    frame = await t.mode('light');
    t.is('the filter in a new mode', await rows(frame), urgent);
    await pick(frame, V + '[data-act="filter"]', 'Clear filters');
    t.is('without filters', await rows(frame), all);
    // Its field leaves the tags that hold what is typed, and says so when none does
    await frame.click(V + '[data-act="filter"]');
    await frame.locator('.page-menu .mi').filter({ hasText: 'Tags' }).hover();
    await frame.fill('.submenu .pm-find input', 'grad');
    t.is('the tags with "grad"', (await text(frame, '.submenu .mi .label')), ['gradient']);
    t.is('said while there are some', await frame.isVisible('.submenu .pm-none'), false);
    await frame.fill('.submenu .pm-find input', 'zzz');
    t.is('said once there is none', await text(frame, '.submenu .pm-none'), ['No results']);
  },
  async 'a board has a column per status, rows by priority, and a card that is dropped takes both over'(t) {
    let frame = await list(t);
    await pick(frame, V + '[data-act="display"]', 'Board');
    await t.page.keyboard.press('Escape');
    t.is('the columns', (await text(frame, V + 'header[data-column]')).map((s) => s.replace(/ ?\d+$/, '')), ['To do', 'In progress', 'Done']);
    await pick(frame, V + '[data-act="display"]', 'Rows', 'Priority');
    await t.page.keyboard.press('Escape');
    const id = 'light-background';
    t.is('the card is on the board', (await rows(frame)).includes(id), true);
    const to = await frame.evaluate((v) => {
      const zones = [...document.querySelectorAll(v + '[data-drop]')], place = (row) => zones.find((z) => z.querySelector(`[data-task-row="${row}"]`)).dataset.drop.split(':');
      return `${place('try-a-restore')[0]}:${place('small-gray-text')[1]}`;
    }, V);
    await drag(frame, `${V}article[data-task-row="${id}"]`, `${V}[data-drop="${to}"]`);
    frame = await task(t, id);
    const rail = async () => [await frame.getAttribute(V + 'aside [data-pick="status"]', 'aria-label'), await frame.getAttribute(V + 'aside [data-pick="priority"]', 'aria-label')].map((s) => s.split(': ').pop());
    t.is('what the card took over', await rail(), ['To do', 'Urgent']);
    t.is('what its history says', (await text(frame, V + '[data-history] li')).slice(-2).map((s) => s.split(' · ')[0]), ['You changed status from In progress to To do', 'You set priority to Urgent']);
    await (await list(t)).waitForSelector(V + 'article[data-task-row]');
    frame = await t.mode('light');
    t.is('the board in a new mode', await frame.locator(V + 'article[data-task-row]').count() > 0, true);
  },
  async 'the menus of a row change it, and its keys move, open and assign'(t) {
    const frame = await list(t), first = (await rows(frame))[0], at = `${V}[data-task-row="${first}"]`;
    await frame.click(`${at} [data-pick="status"]`);
    await frame.locator('.tdp-menu .mi, [role="menu"] [role="menuitemradio"], [role="menu"] button').filter({ hasText: 'In review' }).first().click();
    // Lists of several folders go by the kind of a status, whose names differ from folder to folder
    t.is('the new group', await group(frame, 'Waiting'), 'Waiting 1');
    const order = await rows(frame);
    await frame.focus(`${V}[data-task-row="${order[0]}"]`);
    await t.page.keyboard.press('j');
    await t.page.keyboard.press('j');
    await t.page.keyboard.press('k');
    t.is('the row after j, j, k', await frame.evaluate(() => document.activeElement.dataset.taskRow), order[1]);
    await t.page.keyboard.press('Enter');
    t.is('the page that Enter opens', await frame.getAttribute(V + '[data-task]', 'data-task'), order[1]);
    await t.page.keyboard.press('Escape');
    await frame.evaluate(() => document.activeElement.blur());
    await t.page.keyboard.press('p');
    await frame.waitForSelector('.tdp-menu');
    await frame.locator('.tdp-menu').getByText('Low', { exact: true }).click();
    t.is('the priority picked with p', await frame.getAttribute(V + 'aside [data-pick="priority"]', 'aria-label').then((s) => s.split(': ').pop()), 'Low');
  },
  async 'a new task needs a title, lands in its folder with the next number, and what is typed outlives a new mode'(t) {
    let frame = await list(t);
    await frame.click(V + '[data-act="new"]');
    await frame.click('[data-create-task]');
    t.is('without a title', await frame.locator('[data-task-form]').count(), 1);
    await frame.fill('[data-form-title]', 'Try the new gradient on a phone');
    frame = await t.mode('light');
    t.is('the title in a new mode', await frame.inputValue('[data-form-title]'), 'Try the new gradient on a phone');
    if (await frame.locator('[data-task-form] [data-pick="folder"]').innerText().then((s) => /folder/i.test(s) && !/work/i.test(s))) {
      await frame.click('[data-task-form] [data-pick="folder"]');
      await frame.getByText('Theme work', { exact: true }).last().click();
    }
    const folder = (await frame.locator('[data-task-form] [data-pick="folder"]').innerText()).trim();
    await frame.click('[data-create-task]');
    await t.until('the form is gone', async () => await frame.locator('[data-task-form]').count() === 0);
    await frame.locator(V).getByRole('tab', { name: 'Created' }).click();
    const row = frame.locator(V + '[data-task-row]').filter({ hasText: 'Try the new gradient on a phone' });
    const id = t.contents.folders.find((f) => folder.includes(f.name)).id, next = Math.max(...t.contents.tasks.filter((x) => x.folder === id).map((x) => x.number)) + 1;
    t.is('its row', [await row.count(), (await row.innerText()).includes(`#${next}`)], [1, true]);
  },
  async 'a comment is written with Enter, answered, changed and deleted, and the page keeps the draft of the text'(t) {
    let frame = await task(t, 'small-gray-text');
    const box = V + '[data-composer=""] .tiptap', said = async () => text(frame, V + '[data-comment] .comment-text');
    const before = (await said()).length;
    await frame.click(box);
    await t.page.keyboard.type('Looks better at 5.1 to 1');
    await t.page.keyboard.press('Enter');
    t.is('the newest comment', (await said())[0], 'Looks better at 5.1 to 1');
    await frame.locator(V + '[data-answer]').first().click();
    await t.page.keyboard.type('On white too');
    await t.page.keyboard.press('Enter');
    t.is('with an answer', (await said()).slice(0, 2), ['Looks better at 5.1 to 1', 'On white too']);
    frame = await t.mode('light');
    t.is('in a new mode', (await said()).length, before + 2);
    await frame.locator(V + '[data-say-more]').first().click();
    await frame.locator('.page-menu .mi').filter({ hasText: 'Delete' }).click();
    await frame.click('.confirm-panel .cf-btn.yes');
    // The answer stays, under a comment that is gone
    t.is('after Delete', [(await said())[0], await frame.getByText('Comment deleted').count()], ['On white too', 1]);
    await frame.fill(V + '[data-title]', 'Gray text that everybody can read');
    await frame.press(V + '[data-title]', 'Enter');
    t.is('the tab of a renamed task', (await text(frame, '.page-tab')).some((s) => s.includes(`#${t.contents.tasks.find((x) => x.id === 'small-gray-text').number} Gray`)), true);
  },
  async 'a folder has its tasks in a tab and on its overview, and its statuses can be changed'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpPages.chat('folder:theme-work'));
    const F = '.folder-view ', own = t.contents.tasks.filter((x) => x.folder === 'theme-work'), open = own.filter((x) => !['done', 'canceled'].includes(x.status));
    t.is('the overview\'s rows', await frame.locator(F + '[data-open-task]').count(), Math.min(10, open.length));
    await frame.click(F + '[data-tab="Tasks"]');
    t.is('its rows', (await rows(frame, F)).length, own.length);
    t.is('the tab says where', (await text(frame, '.panel-tab:not(.page-tab)'))[0].includes('Theme work'), true);
    await frame.locator(F + '[data-task-row] [data-pick="status"]').first().click();
    await frame.getByText('Edit statuses…').click();
    await frame.click('[data-add-status]');
    const names = frame.locator('[data-statuses] input[type="text"], [data-statuses] input:not([type])');
    await names.last().fill('Waiting for a yes');
    await frame.click('[data-save-statuses]');
    await t.until('the dialog is gone', async () => await frame.locator('[data-statuses]').count() === 0);
    await frame.locator(F + '[data-task-row] [data-pick="status"]').first().click();
    t.is('the new status in the menu', await frame.locator('.tdp-menu').getByText('Waiting for a yes').count(), 1);
    await t.page.keyboard.press('Escape');
    // The chat begins with the task, in the folder
    await frame.locator(F + '[data-task-row]').first().click({ position: { x: 400, y: 8 } });
    const title = await frame.inputValue(V + '[data-title]');
    await frame.click(V + '[data-go="chat"]');
    t.is('what New Chat writes', (await frame.locator('#chat-input').innerText()).includes(title), true);
  },
  async 'deleting asks first, a link opens its task, and without the feature they are gone'(t) {
    let frame = await task(t, 'quiet-teal');
    await frame.click(V + '[data-go="more"]');
    await frame.locator('.page-menu .mi').filter({ hasText: 'Delete' }).click();
    await frame.click('.confirm-panel .cf-btn.yes');
    await frame.evaluate(() => window.__tdpPages.open('task', { id: 'quiet-teal' }, 'quiet-teal'));
    t.is('a task that is gone', (await text(frame, V))[0].includes('This task was deleted'), true);
    await frame.evaluate(() => { const a = Object.assign(document.createElement('a'), { href: '/tasks/link-color' }); document.querySelector('.owui').append(a); a.click(); a.remove(); });
    t.is('a link', await frame.getAttribute(V + '[data-task]', 'data-task'), 'link-color');
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Features'));
    await frame.evaluate(() => { const row = [...document.querySelectorAll('.modal [role="switch"], .modal .tdp-switch')].find((e) => /^Tasks/.test(e.closest('[data-do], label, .set-row, div').textContent.trim()) || e.getAttribute('aria-label') === 'Tasks'); row.click(); });
    await t.until('they leave the sidebar', async () => !(await text(frame, '.side-pages .side-item .label')).includes('Tasks'));
  },
};
