// The notifications behind the bell (docs/assets/mock/places.js)
const P = '#sidebar-notifications ', BELL = '.brand-bell';

module.exports = {
  async 'the bell counts what is new, and opening it is looking at it'(t) {
    let frame = await t.mock();
    const count = () => frame.locator(BELL + ' [aria-hidden="true"].absolute').allTextContents();
    const before = Number((await count())[0]);
    t.is('there is something new', before > 0, true);
    await frame.click(BELL);
    t.is('the dots', await frame.locator(P + '[aria-label="New"]').count(), before);
    t.is('no count any more', await count(), []);
    frame = await t.mode('light');
    t.is('nothing new in the other mode', await count(), []);
  },
  // Open WebUI groups them by the day on the calendar, so shortly after midnight none is of today yet. The clock is set
  // here: with the computer's own, a run in that hour would see something else than one at noon
  async 'the groups go by the calendar, at three in the afternoon and shortly after midnight'(t) {
    const groups = async (hours, minutes) => {
      await t.page.clock.setFixedTime(new Date(2026, 5, 17, hours, minutes));
      await t.page.reload();
      const frame = await t.mock();
      await frame.click(BELL);
      return frame.locator(P + '.pt-3').allTextContents();
    };
    t.is('in the afternoon', await groups(15, 0), ['Today', 'This week', 'Earlier']);
    t.is('after midnight', await groups(0, 5), ['This week', 'Earlier']);
  },
  async 'each notification fits what the mock holds, and opens it'(t) {
    const frame = await t.mock();
    await frame.click(BELL);
    const rows = await frame.locator(P + '[data-notice]').evaluateAll((list) => list.map((row) => row.dataset.notice));
    const asked = t.contents.tasks.filter((task) => task.for === 'You' && task.by !== 'You' && task.made < 45 * 1440).map((task) => 'task:' + task.id);
    t.is('every task of the visitor', asked.filter((id) => !rows.includes(id)), []);
    t.is('none of the visitor themselves', await frame.locator(P + '[data-notice]', { hasText: /^(Read|Unread)?\s*You / }).count(), 0);
    await frame.click(P + '[data-notice="task:small-gray-text"]');
    await t.until('the task', () => frame.evaluate(() => [...document.querySelectorAll('.page-view :is(textarea, input)')].some((field) => field.value === 'Make the small gray text easier to read in Light')));
    t.is('it is read', await frame.locator(P + '[data-notice="task:small-gray-text"] .sr-only').textContent(), 'Read');
    await frame.locator(P + '[data-notice^="mention:"]').first().click();
    await t.until('the channel', () => frame.locator('.page-view:not([hidden])').textContent().then((text) => text.includes('Can you read it before it goes out?')));
    await frame.click(BELL);
    t.is('the sidebar is back', await frame.locator('.side-item').first().isVisible(), true);
  },
};
