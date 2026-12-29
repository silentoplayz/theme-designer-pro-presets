// Automations: the list, the page of one, and a new one (docs/assets/mock/automations.js)
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.textContent.replace(/\s+/g, ' ').trim()), selector);
const names = (frame) => text(frame, '[data-open] a');
// Messages cover the buttons at the top right, as they do in Open WebUI
const closeMessages = async (frame) => { while (await frame.isVisible('.tdp-toast')) { await frame.click('.tdp-toast .x'); await frame.waitForTimeout(250); } };

module.exports = {
  async 'the list searches and filters, and the switch of a row pauses it'(t) {
    const frame = await t.open('automations');
    t.is('the list', await names(frame), ['Contrast check of new themes', 'Weekly theme digest', 'Release notes draft']);
    await frame.fill('[aria-label="Search Automations"]', 'digest');
    t.is('what the search finds', await names(frame), ['Weekly theme digest']);
    await frame.press('[aria-label="Search Automations"]', 'Escape');
    await frame.click('[data-open="digest"] [role="switch"]');
    await frame.click('[aria-label="Filter"]');
    await frame.hover('.mi:has-text("Status")');
    await frame.click('.submenu .mi:has-text("Paused")');
    t.is('the paused ones', await names(frame), ['Weekly theme digest', 'Release notes draft']);
    await frame.press('body', 'Escape');
    await frame.click('[data-clear="status"]');
    t.is('the list without a filter', (await names(frame)).length, 3);
  },
  async 'one made by hand opens, runs, and is gone after Delete'(t) {
    const frame = await t.open('automations');
    await frame.click('[aria-label="New automation"]');
    await frame.click('.mi:has-text("Create manually")');
    await frame.fill('[data-field="name"]', 'Morning colors');
    await frame.click('[data-do="create"]');
    await t.until('the message about what is missing', async () => (await text(frame, '.tdp-toast .t')).includes('Name, prompt, and model are required'));
    await frame.fill('[data-field="prompt"]', 'Name three colors for today.');
    await frame.click('[data-do="model"]');
    await frame.click('[data-model="Vision Model"]');
    await frame.click('[data-do="days"]');
    for (const day of ['Saturday', 'Sunday']) await frame.click(`.mi:has-text("${day}")`);
    t.is('the days', await text(frame, '[data-do="days"]'), ['weekdays']);
    await frame.press('body', 'Escape');
    await frame.click('[data-do="create"]');
    t.is('the title of the tab', await text(frame, '.page-tab .t'), ['Morning colors']);
    const history = async () => (await text(frame, '[data-runs] > *')).map((x) => x.split('·')[0].trim());
    await frame.click('[role="tab"]:has-text("Run history")');
    t.is('its history', await history(), ['Automation created']);
    await closeMessages(frame);
    await frame.click('[aria-label="Run now"]');
    t.is('its history after a run', await history(), ['Ran', 'Automation created']);
    await closeMessages(frame);
    await frame.click('[data-do="more"]');
    await frame.click('.mi:has-text("Delete")');
    await frame.click('.confirm-panel [data-do="yes"]');
    t.is('the list', (await names(frame)).length, 3);
  },
  async 'a new mode keeps what is changed on the page of one, and Save puts it into the list and the calendar'(t) {
    let frame = await t.open('automations');
    await frame.click('[data-open="digest"]');
    t.is('Save before a change', await frame.isVisible('[data-do="save"]'), false);
    await frame.fill('[aria-label="Name"]', 'Digest for the team');
    await frame.fill('[aria-label="Time"]', '07:15');
    await frame.click('[data-do="days"]');
    await frame.click('.mi:has-text("Thursday")');
    await frame.press('body', 'Escape');
    await frame.click('[data-do="to"]');
    await frame.click('[data-tab="channel"]');
    await frame.click('[data-name="design"]');
    frame = await t.mode('light');
    t.is('the name', await frame.inputValue('[aria-label="Name"]'), 'Digest for the team');
    t.is('the days', await text(frame, '[data-do="days"]'), ['Th, Fr']);
    await frame.click('[data-do="save"]');
    await frame.click('[aria-label="Back"]');
    t.is('the row', (await text(frame, '[data-open="digest"] .truncate')).slice(0, 2), ['Digest for the team', 'Th, Fr at 7:15 AM · #design']);
    await frame.evaluate(() => window.__tdpPages.open('calendar'));
    await frame.click('[aria-label="Next"]');
    const days = await frame.evaluate(() => [...document.querySelectorAll('[data-event]')].filter((e) => e.textContent.includes('7:15AM')).map((e) => new Date(Number(e.closest('[role="presentation"]').querySelector('[data-slot]').dataset.slot)).getDay()));
    if (!days.length || days.some((d) => d !== 4 && d !== 5)) throw new Error('the calendar has it on the days ' + days);
  },
  async 'a webhook gets its address when it is saved, and all of them go to a file and back'(t) {
    const frame = await t.open('automations', { id: 'digest' });
    await frame.click('[data-do="add"]');
    await frame.locator('[data-do="kind"]').nth(1).click();
    await frame.click('.mi:has-text("Webhook")');
    t.is('before it is saved', await frame.locator('[data-at="1"]', { hasText: 'The URL appears once saved.' }).count(), 1);
    await frame.click('[data-do="save"]');
    const address = await frame.locator('[data-do="hook"]').textContent();
    await frame.click('[data-do="rehook"]');
    t.is('a new address', await frame.locator('[data-do="hook"]').textContent() !== address, true);
    await frame.click('[aria-label="Back"]');
    const rows = frame.locator('.page-view:visible [data-open]'), names = await rows.locator('a').allTextContents();
    t.is('in the list', /Fr at 4:00 PM \+ Webhook/.test(await rows.filter({ hasText: 'Weekly theme digest' }).textContent()), true);
    await frame.click('.page-view:visible [data-do="more"]');
    const [saved] = await Promise.all([t.page.waitForEvent('download'), frame.click('.mi:has-text("Export JSON")')]);
    const file = await saved.path();
    // Shift deletes without asking
    await t.page.keyboard.down('Shift');
    for (const name of names) await rows.filter({ hasText: name }).locator('[data-gone]').click();
    await t.page.keyboard.up('Shift');
    t.is('after deleting all', await rows.count(), 0);
    await frame.click('.page-view:visible [data-do="more"]');
    const [chooser] = await Promise.all([t.page.waitForEvent('filechooser'), frame.click('.mi:has-text("Import JSON")')]);
    await chooser.setFiles(file);
    await rows.first().waitFor();
    t.is('back from the file', await rows.locator('a').allTextContents(), names);
    t.is('with its triggers', /Fr at 4:00 PM \+ Webhook/.test(await rows.filter({ hasText: 'Weekly theme digest' }).textContent()), true);
  },
  async 'a schedule turned into text says the same'(t) {
    const frame = await t.open('automations', { id: 'notes' });
    await frame.click('[aria-label="Trigger"]');
    await frame.click('.mi:has-text("Custom")');
    const rule = await frame.inputValue('[aria-label="Custom schedule"]');
    t.is('where the focus is', await frame.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Trigger');
    if (!rule.endsWith('RRULE:FREQ=MONTHLY;BYMONTHDAY=1;BYHOUR=16;BYMINUTE=0')) throw new Error('the text is ' + rule);
    await frame.click('[data-do="save"]');
    await frame.click('[aria-label="Back"]');
    t.is('the schedule in the list', (await text(frame, '[data-open="notes"] .truncate'))[1], 'Monthly 1 at 4:00 PM · #design');
  },
};
