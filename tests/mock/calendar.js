// The calendar: views, events, calendars and what a rebuild keeps (docs/assets/mock/calendar.js)
const text = (frame, selector) => frame.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.textContent.replace(/\s+/g, ' ').trim()), selector);
const has = async (frame, title) => (await text(frame, '[data-event]')).some((t) => t.includes(title));
const view = async (frame, name) => { await frame.click('[data-do="view"]'); await frame.click(`.mi:has-text("${name}")`); };

module.exports = {
  async 'an event is made on an hour of a day, changed, and deleted, and Cancel goes back to its dialog'(t) {
    const frame = await t.open('calendar');
    await view(frame, 'Day');
    await frame.click('[data-slot][aria-label$="at 7 AM"]');
    await frame.fill('[data-field="title"]', 'Breakfast with Priya');
    t.is('the time offered', await frame.inputValue('[aria-label="Start time"]') + ' ' + await frame.inputValue('[aria-label="End time"]'), '07:00 08:00');
    await frame.click('[data-do="save"]');
    if (!await has(frame, 'Breakfast with Priya 7:00 AM · 60m')) throw new Error('the new event is not at its hour: ' + await text(frame, '[data-event]'));
    await frame.click('[data-event]:has-text("Breakfast")');
    await frame.fill('[aria-label="End time"]', '09:30');
    await frame.press('[data-field="title"]', 'Enter');
    if (!await has(frame, '150m')) throw new Error('the new length does not show');
    await frame.click('[data-event]:has-text("Breakfast")');
    await frame.click('[data-do="delete"]');
    await frame.click('.confirm-panel [data-do="no"]');
    await frame.waitForSelector('[data-field="title"]');
    await frame.click('[data-do="delete"]');
    await frame.click('.confirm-panel [data-do="yes"]');
    if (await has(frame, 'Breakfast')) throw new Error('the event is still there');
  },
  async 'the month has six weeks and today in blue, and a repeated event is on each of its days'(t) {
    const frame = await t.open('calendar');
    t.is('the number of days', (await text(frame, '[data-slot][aria-label]')).length, 42);
    t.is('the day in blue', await text(frame, '.page-view .bg-blue-500'), [String(await frame.evaluate(() => new Date().getDate()))]);
    await view(frame, 'Week');
    await frame.click('[data-event]:has-text("Design review")');
    await frame.selectOption('[data-field="repeat"]', 'daily');
    await frame.click('[data-do="save"]');
    await frame.click('[aria-label="Next"]');
    t.is('the days it is on in the next week', (await text(frame, '[data-event]')).filter((x) => x.includes('Design review')).length, 7);
  },
  async 'a calendar that is switched off takes its events along, and a new one is in the list'(t) {
    const frame = await t.open('calendar');
    await frame.click('[aria-label="Calendars"]');
    await frame.click('.mi:has-text("Team")');
    if (await has(frame, 'Design review')) throw new Error('its events still show');
    if (!await frame.isVisible('.page-view [data-dot]')) throw new Error('the filter does not show that it is on');
    await frame.click('.mi:has-text("New calendar")');
    await frame.fill('#calendar-name', 'Releases');
    await frame.click('[data-color="#f97316"]');
    await frame.click('[data-do="save"]');
    // The message covers the buttons, as it does in Open WebUI
    await frame.click('.tdp-toast .x');
    await frame.waitForSelector('.tdp-toast', { state: 'detached' });
    await frame.click('[aria-label="Calendars"]');
    t.is('the calendars', await text(frame, '.page-menu .mi[aria-checked]'), ['Personal', 'Team', 'Releases', 'Scheduled Tasks']);
  },
  async 'a new mode keeps the week and a dialog with what is typed in, and Escape closes one thing at a time'(t) {
    let frame = await t.open('calendar');
    const days = '[data-slot][aria-label] .font-medium + span';
    await view(frame, 'Week');
    await frame.click('[aria-label="Next"]');
    const week = await text(frame, days);
    await frame.click('[aria-label="Create"]');
    await frame.fill('[data-field="title"]', 'Half a thought');
    await frame.check('[data-field="allDay"]');
    frame = await t.mode('light');
    await frame.waitForSelector('[data-field="title"]');
    t.is('the title', await frame.inputValue('[data-field="title"]'), 'Half a thought');
    t.is('All day', await frame.isChecked('[data-field="allDay"]'), true);
    t.is('the week', await text(frame, days), week);
    await frame.click('[data-do="date"]');
    await frame.press('[role="grid"] [tabindex="0"]', 'Escape');
    t.is('the date picker', await frame.isVisible('[role="grid"]'), false);
    t.is('the dialog under it', await frame.isVisible('[data-field="title"]'), true);
    await frame.press('[data-field="title"]', 'Escape');
    t.is('the dialog', await frame.isVisible('[data-field="title"]'), false);
  },
};
