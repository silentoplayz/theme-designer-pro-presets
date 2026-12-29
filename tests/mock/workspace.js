// The five lists, their editors and dialogs (docs/assets/mock/workspace.js)
const names = (frame) => frame.evaluate(() => [...document.querySelectorAll('#workspace-container [data-row] a:not([data-do])')].map((a) => a.textContent));
const tabTitle = (frame) => frame.evaluate(() => document.querySelector('.page-tab:not(.off) .t').textContent);
const count = (frame) => frame.evaluate(() => document.querySelector('#workspace-layout [aria-current="page"]').textContent);
const row = (frame, name) => frame.locator('[data-row]', { hasText: name });
const pick = (frame, label) => frame.locator('.tdp-menu .mi', { hasText: label }).last().click();
async function choose(frame, name, label) {
  await row(frame, name).locator('[aria-label="More"]').click();
  await pick(frame, label);
}

module.exports = {
  async 'search, filter and sort change the list and its count, and a new mode keeps them'(t) {
    let frame = await t.open('workspace', { kind: 'prompts' });
    t.is('the count', await count(frame), `Prompts${t.contents.workspace.prompts.length}`);
    await frame.click('[data-do="sort:name"]');
    t.is('the first by name', (await names(frame))[0], 'Announce a theme');
    await frame.click('#workspace-container [aria-label="Filter"]');
    await frame.locator('.tdp-menu .mi', { hasText: 'Tags' }).hover();
    await pick(frame, 'design');
    if (!await frame.isVisible('.tdp-menu')) throw new Error('the filter menu closes after the first choice');
    await frame.click('#workspace-container [data-search]');
    await t.page.keyboard.type('mood');
    for (const mode of ['light', 'dark']) {
      t.is('the list', await names(frame), ['Palette from a mood']);
      t.is('the count', await count(frame), 'Prompts1');
      frame = await t.mode(mode);
    }
    await frame.click('[aria-label="Clear search"]');
    t.is('the list without a search', await names(frame), t.contents.workspace.prompts.filter((it) => it.tags.includes('design')).map((it) => it.name).sort());
  },
  async 'switches switch, Clone makes another one, and Delete asks first'(t) {
    const frame = await t.open('workspace');
    const toggle = row(frame, 'Meeting Helper').locator('[role="switch"]');
    await toggle.click();
    t.is('the switch', await toggle.getAttribute('aria-checked'), 'true');
    t.is('the page still shown', await tabTitle(frame), 'Models');
    await choose(frame, 'CSS Reviewer', 'Clone');
    t.is('the title', await tabTitle(frame), 'Create Model');
    await frame.click('[data-save]');
    t.is('the count after Clone', await count(frame), `Models${t.contents.workspace.models.length + 1}`);
    await choose(frame, 'CSS Reviewer (Clone)', 'Delete');
    await frame.click('.confirm-panel .cf-btn:not(.yes)');
    t.is('the count after Cancel', await count(frame), `Models${t.contents.workspace.models.length + 1}`);
    await choose(frame, 'CSS Reviewer (Clone)', 'Delete');
    await frame.click('.confirm-panel .cf-btn.yes');
    t.is('the count after Delete', await count(frame), `Models${t.contents.workspace.models.length}`);
  },
  async 'the model editor keeps a draft through a new mode, asks before it is lost, and saves it'(t) {
    let frame = await t.open('workspace');
    await row(frame, 'Color Coach').click();
    if (!await frame.isDisabled('[data-save]')) throw new Error('there is something to save already');
    await frame.fill('[data-bind="name"]', 'Color Guide');
    await frame.click('[data-open="features"] summary');
    await frame.click('[data-open="features"] [aria-label="Vision"]');
    frame = await t.mode('light');
    t.is('the name', await frame.inputValue('[data-bind="name"]'), 'Color Guide');
    t.is('Vision', await frame.getAttribute('[data-open="features"] [aria-label="Vision"]', 'aria-checked'), 'false');
    await frame.click('[data-do="back"]');
    await frame.click('.confirm-panel .cf-btn:not(.yes)');
    await frame.click('[data-save]');
    t.is('the first row', (await names(frame))[0], 'Color Guide');
    t.is('the title', await tabTitle(frame), 'Models');
  },
  async 'a new prompt gets its command from its name, and a dialog comes back in a new mode'(t) {
    let frame = await t.open('workspace', { kind: 'prompts' });
    await frame.click('#workspace-container [aria-label="Create"]');
    await frame.fill('.modal [data-bind="name"]', 'Kind reply');
    frame = await t.mode('light');
    t.is('the command', await frame.inputValue('.modal [data-bind="command"]'), 'kind-reply');
    await frame.click('.modal [data-do="savePrompt"]');
    if (!await frame.isVisible('.modal')) throw new Error('a prompt without a text was saved');
    await frame.fill('.modal [data-bind="text"]', 'Answer this kindly: {{text}}');
    await frame.click('.modal [data-do="savePrompt"]');
    t.is('the first prompt', (await names(frame))[0], 'Kind reply');
  },
  async 'access goes to a person and shows again, and Escape goes back one dialog at a time'(t) {
    const frame = await t.open('workspace', { kind: 'knowledge' });
    await choose(frame, 'Brand guidelines', 'Access');
    await frame.click('.modal [data-do="addAccess"]');
    await frame.click('.modal [role="checkbox"][aria-label="Mia Chen"]');
    await frame.click('.modal [data-do="grant"]');
    await frame.click('.modal [data-do="addAccess"]');
    await frame.focus('.modal [data-people]');
    await t.page.keyboard.press('Escape');
    await t.until('the access list', async () => (await frame.isVisible('.modal [aria-label="Remove Mia Chen"]')) || 'not there');
    await t.page.keyboard.press('Escape');
    await t.until('no dialog', async () => !(await frame.isVisible('.modal')) || 'still open');
  },
  async 'the logo stays when its file can no longer be had'(t) {
    await t.mock();
    await t.context.route(/owui-logo/, (route) => route.abort());
    const frame = await t.mode('light');
    await t.context.unroute(/owui-logo/);
    t.is('what is drawn', await frame.evaluate(() => getComputedStyle(document.querySelector('.brand-dot img')).content.slice(0, 10)), 'url("data:');
  },
  async 'everything somebody made says who has access, by people, teams and groups'(t) {
    let frame = await t.open('workspace', { kind: 'models' });
    const list = () => frame.evaluate(() => [...document.querySelectorAll('.modal [data-principal]')].map((e) => `${e.dataset.principal} ${e.querySelector('[data-do^="level:"]').textContent.trim()}`));
    await choose(frame, 'CSS Reviewer', 'Access');
    t.is('a model', await list(), ['team:accessibility Read', 'group:editors Write']);
    await frame.click('.modal [data-do="addAccess"]');
    t.is('nobody twice', await frame.locator('.modal [role="checkbox"][aria-label="Accessibility"]').count(), 0);
    await frame.click('.modal [role="checkbox"][aria-label="Design"]');
    await frame.click('.modal [data-do="grant"]');
    frame = await t.mode('light');
    t.is('with a team, in a new mode', await list(), ['team:accessibility Read', 'team:design Read', 'group:editors Write']);
    await frame.click('.modal [data-do="closeDialog"]');
    await frame.evaluate(() => window.__tdpPages.chat('team:design'));
    t.is('on the page of that team', (await frame.locator('.team-view [data-shared="models"]').allTextContents()).some((text) => text.includes('CSS Reviewer')), true);
    // Notes, canvases, artifacts, calendars and automations have the same dialog
    const text = () => frame.locator('.modal').innerText(), menu = (label) => frame.locator('.tdp-menu .mi', { hasText: label }).last();
    for (const [page, params, open] of [
      ['library', { note: 'start' }, async () => { await frame.click('[aria-label="Note Menu"]'); await menu('Access').click(); }],
      ['canvas', { id: 'how-it-works' }, () => frame.locator('.page-view:visible [data-do="share"]').click()],
      ['artifact', { id: 'controls' }, () => frame.locator('.page-view:visible [data-do="share"]').click()],
      ['automations', { id: 'digest' }, () => frame.locator('.page-view:visible [data-do="share"]').click()],
    ]) {
      await t.open(page, params);
      await open();
      const said = await text();
      if (!/Accessible to all users|Design/.test(said) || /No access grants/.test(said)) throw new Error(`${page} says ${said}`);
      await t.page.keyboard.press('Escape');
    }
  },
  async 'a folder is shared from its page and its dialog, and a channel by permissions keeps its list'(t) {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpPages.chat('folder:help-desk'));
    const rail = () => frame.locator('.folder-view aside').innerText();
    t.is('on the page', /2 users\s+[^\w]*Support/.test(await rail()) || await rail(), true);
    await frame.locator('.folder-view aside [data-do="edit"]').click();
    await frame.click('.modal [data-do="access"]');
    t.is('never public', [await frame.locator('.modal [data-do="visibility"]').innerText().then((s) => s.includes('Restricted')), await frame.inputValue('.modal [data-mode]')], [true, 'Allow replies']);
    await frame.click('.modal [data-do="addAccess"]');
    await frame.click('.modal [role="checkbox"][aria-label="Reviewers"]');
    await frame.click('.modal [data-do="grant"]');
    t.is('the new one can write', await frame.locator('[data-principal="group:reviewers"] [data-do^="level:"]').innerText(), 'Write');
    await t.page.keyboard.press('Escape');
    await frame.waitForSelector('#folder-name');
    await t.page.keyboard.press('Escape');
    await t.until('the group on the page', async () => (await rail()).includes('1 group') || rail());
    const edit = async () => { await frame.locator('[data-channel-menu="announcements"]').click({ force: true }); await frame.locator('.tdp-menu .mi', { hasText: 'Edit channel' }).click(); };
    await edit();
    await frame.click('.modal [data-do="addAccess"]');
    await frame.click('.modal [role="checkbox"][aria-label="Support"]');
    await frame.click('.modal [data-do="grant"]');
    await frame.waitForSelector('#channel-name');
    frame = await t.mode('light');
    t.is('the channel', await frame.evaluate(() => [...document.querySelectorAll('.modal [data-principal]')].map((e) => e.dataset.principal)), ['team:support', 'group:reviewers', 'Mia Chen']);
  },
  async 'nothing that leads to the Community can be clicked, as it opens nothing in here'(t) {
    const frame = await t.open('workspace');
    for (const kind of ['models', 'prompts', 'skills', 'tools']) {
      await t.open('workspace', { kind });
      const text = frame.locator('#workspace-container').getByText(/^Discover a /);
      t.is(`${kind}: what the row is`, await text.evaluate((e) => [!!e.closest('a, button, [role="link"], [tabindex="0"]'), getComputedStyle(e).cursor]), [false, 'auto']);
      await text.click();
      await row(frame, t.contents.workspace[kind][0].name).first().locator('[aria-label="More"]').click();
      const share = frame.locator('.tdp-menu .mi', { hasText: 'Share' });
      t.is(`${kind}: Share can't be used`, await share.isDisabled(), true);
      await share.click({ force: true });
      await t.page.keyboard.press('Escape');
    }
    await frame.evaluate(() => window.__tdpDialogs.share('oklch'));
    t.is('the button in Share Chat', await frame.getByRole('button', { name: 'Share to Open WebUI Community' }).isDisabled(), true);
    t.is('the notices', await frame.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]')].map((e) => e.textContent.trim())), []);
  },
  async 'the Launcher is among the tools, with the settings of its file, a heart that says where to support it, and its version'(t) {
    let frame = await t.open('workspace', { kind: 'tools' });
    const packed = t.contents.workspace.tools.find((it) => it.id === 'theme_designer_pro_launcher'), launcher = () => row(frame, packed.name);
    t.is('its version', await launcher().getByText('v' + packed.version).count(), 1);
    await launcher().locator('[aria-label="Support"]').click();
    await t.until('the support dialog', async () => (await frame.locator('.fn-valves').innerText()).includes('Show your support!'));
    await frame.locator('.fn-valves [aria-label="Close"]').click();
    t.is('tools without an address for that have a heart', await row(frame, 'Contrast Meter').locator('[aria-label="Support"]').count(), 0);

    await launcher().locator('[aria-label="Valves"]').click();
    const titles = () => frame.locator('.fn-valves [data-do^="own:"]').count();
    t.is('its settings', await titles(), packed.valves.length);
    const first = packed.valves[0];
    await frame.locator(`.fn-valves [data-do="own:${first.key}"]`).click();
    await frame.getByRole('button', { name: 'Save', exact: true }).click();
    frame = await t.mode('light');
    t.is('the settings in another mode', [await titles(), await frame.locator(`.fn-valves [data-do="own:${first.key}"]`).innerText()], [packed.valves.length, 'Custom']);
    await frame.locator('.fn-valves [aria-label="Close"]').click();

    await launcher().click();
    await frame.getByRole('button', { name: /^Production/ }).click();
    t.is('its version in the editor', await frame.locator('.tdp-menu [role="menuitemradio"]').getAttribute('aria-label'), 'Production');
  },
};
