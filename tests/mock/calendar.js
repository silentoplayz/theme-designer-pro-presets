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
    await view(frame, 'Day');
    await frame.click('[data-slot][aria-label$="at 7 AM"]');
    await frame.fill('[data-field="title"]', 'Water the plants');
    await frame.selectOption('[data-field="repeat"]', 'daily');
    await frame.click('[data-do="save"]');
    await view(frame, 'Week');
    await frame.click('[aria-label="Next"]');
    t.is('the days it is on in the next week', (await text(frame, '[data-event]')).filter((x) => x.includes('Water the plants')).length, 7);
  },
  async 'whenever somebody comes by, its events are spread over the months as a team would have them'(t) {
    const wrong = [];
    for (const today of ['2026-12-28', '2027-01-31', '2027-06-15', '2028-02-29', '2029-01-01']) {
      const other = await t.page.context().newPage();
      // The mock is a frame, and each frame has a clock of its own
      await other.addInitScript((now) => { const Real = Date; window.Date = class extends Real { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }; }, new Date(today + 'T09:30').getTime());
      await other.goto(t.page.url());
      let frame;
      await t.until('the other mock', async () => { frame = undefined; for (const f of other.frames().slice(1)) if (await f.evaluate(() => Boolean(window.__tdpPages && window.innerWidth)).catch(() => false)) frame = f; return Boolean(frame); });
      await other.waitForTimeout(500);
      frame = other.frames().slice(1).pop();
      await frame.evaluate(() => window.__tdpPages.open('calendar'));
      const month = () => frame.evaluate(() => [...document.querySelectorAll('.page-view:not([hidden]) [role="presentation"]')].filter((cell) => !cell.className.includes('opacity-40')).map((cell) => {
        const day = new Date(Number(cell.querySelector('[data-slot]').dataset.slot));
        return { date: day.getDate(), weekday: day.getDay(), events: [...cell.querySelectorAll('[data-event]')].map((e) => ({ title: e.textContent, calendar: e.lastElementChild.textContent.trim() })), more: /and \d+ more/.test(cell.textContent) };
      }));
      const say = (what) => wrong.push(`${today}: ${what}`);
      const from = async (by, times) => { for (let i = 0; i < times; i++) await frame.click(`.page-view:not([hidden]) [aria-label="${by}"]`); return month(); };
      const months = { now: await month(), next: await from('Next', 1), far: await from('Next', 3) };
      await frame.click('[data-do="today"]');
      Object.assign(months, { last: await from('Previous', 1), old: await from('Previous', 8) });
      for (const [name, days] of Object.entries(months)) {
        const busy = days.filter((d) => d.events.length), count = busy.reduce((n, d) => n + d.events.length, 0);
        if (days.some((d) => d.more)) say(`${name}: a day with more than three`);
        if (busy.length > days.length / 2) say(`${name}: ${busy.length} days with something`);
        if (count < (name === 'far' ? 4 : 8) || count > 20) say(`${name}: ${count} events`);
        const weekend = days.filter((d) => d.weekday % 6 === 0).flatMap((d) => d.events).filter((e) => e.calendar.includes('Team') && !/New Year|Office closed|Dry run of the move/.test(e.title));
        if (weekend.length) say(`${name}: ${weekend[0].title} on a weekend`);
        // Something in each stretch of ten days, and no more than half of it in one
        const thirds = [0, 1, 2].map((k) => days.filter((d) => Math.min(2, Math.floor((d.date - 1) / 10.4)) === k).reduce((n, d) => n + d.events.length, 0));
        if (thirds.some((n) => !n || n > count * 0.6)) say(`${name}: spread as ${thirds}`);
      }
      const total = (days) => days.reduce((n, d) => n + d.events.length, 0);
      if (total(months.far) >= total(months.last)) say('as much in four months as in the last one');
      await other.close();
    }
    t.is('what looks wrong', wrong, []);
  },
  async 'an event is dragged to another day, and in a week to another time, and what repeats stays'(t) {
    let frame = await t.open('calendar');
    await view(frame, 'Week');
    // Next week, so that no line of the time is in the way
    await frame.click('[aria-label="Next"]');
    const make = async (title, repeat) => {
      await frame.click('[data-slot][aria-label^="Monday"][aria-label$="at 7 AM"]');
      await frame.fill('[data-field="title"]', title);
      if (repeat) await frame.selectOption('[data-field="repeat"]', repeat);
      await frame.click('[data-do="save"]');
      while (await frame.isVisible('.tdp-toast')) { await frame.click('.tdp-toast .x'); await frame.waitForTimeout(250); }
    };
    await make('Tidy the presets');
    const box = await (await frame.$('[data-slot][aria-label^="Monday"][aria-label$="at 7 AM"]')).boundingBox();
    // From its middle to two and a quarter hours further down on Tuesday: its top moves by as much
    await frame.locator('[data-event]:has-text("Tidy the presets")').dragTo(frame.locator('[data-slot][aria-label^="Tuesday"][aria-label$="at 9 AM"]'), { sourcePosition: { x: 20, y: box.height / 2 }, targetPosition: { x: 20, y: box.height * 0.75 } });
    const at = (day) => frame.evaluate((d) => [...document.querySelectorAll('[data-times]')][d].textContent.replace(/\s+/g, ' '), day);
    if (!(await at(2)).includes('Tidy the presets 9:15 AM · 60m')) throw new Error('the week has ' + JSON.stringify([await at(0), await at(1), await at(2)]));
    t.is('what is left of the preview', await frame.locator('[data-landing]').count(), 0);
    await view(frame, 'Month');
    const cell = '[role="presentation"]:has([data-event]:has-text("Tidy the presets"))', to = Number(await frame.getAttribute(cell, 'data-to')) + 3 * 864e5;
    await frame.locator('[data-event]:has-text("Tidy the presets")').dragTo(frame.locator(`[data-to="${to}"]`));
    t.is('its day', Number(await frame.getAttribute(cell, 'data-to')), to);
    frame = await t.mode('light');
    t.is('its day in a new mode', Number(await frame.getAttribute(cell, 'data-to')), to);
    if (!await has(frame, '9:15AM Tidy the presets')) throw new Error('it lost its time');
    await view(frame, 'Week');
    await frame.click('[data-do="today"]');
    await make('Water the plants', 'weekly');
    t.is('whether what repeats can be dragged', await frame.getAttribute('[data-event]:has-text("Water the plants")', 'draggable'), 'false');
  },
  async 'a calendar takes the events of an .ics file and is published'(t) {
    const frame = await t.open('calendar'), day = await frame.evaluate(() => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}15`; });
    await frame.click('[aria-label="Calendars"]');
    await frame.hover('.mi:has-text("Edit")');
    await frame.click('.submenu .mi:has-text("Team")');
    const file = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'SUMMARY:Fair\\, day one', `DTSTART;VALUE=DATE:${day}`, 'BEGIN:VALARM', 'SUMMARY:Not this', 'END:VALARM', 'END:VEVENT', 'BEGIN:VEVENT', 'SUMMARY:Set up the', '  stand', `DTSTART:${day}T093000`, `DTEND:${day}T110000`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const [chooser] = await Promise.all([t.page.waitForEvent('filechooser'), frame.click('[data-do="import"]')]);
    await chooser.setFiles({ name: 'fair.ics', mimeType: 'text/calendar', buffer: Buffer.from(file) });
    await t.until('the message', async () => (await text(frame, '.tdp-toast .t')).join() === 'Imported 2 events' || text(frame, '.tdp-toast .t'));
    await frame.click('[role="switch"][aria-label="Publish calendar"]');
    const link = await frame.inputValue('[aria-label="iCal link"]');
    if (!/^\/api\/v1\/calendars\/team\/publish\/\w+\.ics$/.test(link)) throw new Error('the link is ' + link);
    await frame.click('[data-do="reset"]');
    if (await frame.inputValue('[aria-label="iCal link"]') === link) throw new Error('Reset link gave the same one');
    await frame.click('[data-do="cancel"] >> nth=1');
    if (!await has(frame, 'Fair, day one') || !await has(frame, '9:30AM Set up the stand')) throw new Error('the month has ' + await text(frame, '[data-event]'));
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
    t.is('the calendars', await text(frame, '.page-menu .mi[aria-checked]'), ['Personal', 'Team', 'Public holidays', 'Releases', 'Scheduled Tasks']);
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
