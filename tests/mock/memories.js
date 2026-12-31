// The memories in Settings > Personalization (docs/assets/mock/search.js, contents/memories.md)
const open = (frame) => frame.evaluate(() => window.__tdpDialogs.settings('p:Personalization'));
const rows = (frame) => frame.locator('.set-form [data-do^="edit:memories:"][title]:not([aria-label])');
const folder = (frame, name) => frame.locator(`.set-form [data-do="fold:memories:/${name}"]`);

module.exports = {
  async 'memories stand in folders, the latest first, and a search opens them'(t) {
    const frame = await t.mock(), all = t.contents.memories;
    await open(frame);
    const paths = [...new Set(all.map((it) => it.path))].sort((a, b) => a.localeCompare(b));
    t.is('enough to look like somebody works here', all.length >= 25, true);
    t.is('all of them', await rows(frame).count(), all.length);
    t.is('the folders, with how many are in each', await frame.locator('.set-form [data-do^="fold:memories:"]').evaluateAll((list) => list.map((e) => e.innerText.split(/\s+/).join(' ').trim())), paths.map((path) => `${path} ${all.filter((it) => it.path === path).length}`));
    const first = all.filter((it) => it.path === paths[0]).sort((a, b) => a.days - b.days).map((it) => it.text);
    t.is('the latest first', (await rows(frame).evaluateAll((list) => list.map((e) => e.title))).slice(0, first.length), first);
    await folder(frame, paths[0]).click();
    t.is('one folder shut', await rows(frame).count(), all.length - first.length);
    await frame.getByRole('textbox', { name: 'Search Memories' }).fill('oklch');
    t.is('a search finds what is in a shut one', await rows(frame).count(), all.filter((it) => /oklch/i.test(it.text)).length);
    await frame.getByRole('textbox', { name: 'Search Memories' }).fill('zzz');
    await frame.getByText('No results found').waitFor();
  },
  async 'a memory can be changed, moved into another folder, added and deleted'(t) {
    let frame = await t.mock();
    const count = t.contents.memories.length;
    await open(frame);
    await rows(frame).filter({ hasText: 'Writes colors in OKLCH' }).click();
    const form = frame.locator('.modal').last();
    t.is('its type', await form.locator('#set-form-memories-Type-control').innerText(), 'User');
    t.is('its path', await form.getByPlaceholder('Path').inputValue(), 'Answers');
    await form.getByPlaceholder('Path').fill('Answers/Colors');
    await form.getByRole('button', { name: /Update|Save/ }).click();
    await folder(frame, 'Answers/Colors').waitFor();
    await frame.click('.set-form [data-do="memoryMenu"]');
    await frame.locator('.page-menu .mi').filter({ hasText: 'Add Memory' }).click();
    await frame.locator('.modal textarea').last().fill('Drinks tea after four');
    await frame.locator('.modal').last().getByRole('button', { name: /^(Add|Save|Create)$/ }).click();
    await t.until('one more', async () => await rows(frame).count() === count + 1);
    frame = await t.mode('light');
    t.is('it stays', await rows(frame).filter({ hasText: 'Drinks tea after four' }).count(), 1);
    await rows(frame).filter({ hasText: 'Drinks tea after four' }).locator('xpath=following-sibling::div').locator('[aria-label="Delete"]').click();
    await frame.click('.confirm-panel [data-do="yes"]');
    await t.until('gone', async () => await rows(frame).count() === count);
  },
};
