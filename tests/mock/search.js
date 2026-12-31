const DIALOG = '.modal.tdp-modal:last-of-type';

module.exports = {
  'Search finds chats, notes and messages, filters them and opens the hit': async (t) => {
    const { page, mock, until, is } = t;
    let frame = await mock();
    await frame.locator('#sidebar-search-button').click();
    const field = frame.locator('[data-search-input]'), hits = () => frame.locator('[data-hit]').allInnerTexts();
    await field.pressSequentially('color');
    const kinds = await frame.evaluate(() => [...new Set([...document.querySelectorAll('[data-hit]')].map((row) => (row.innerText.match(/Personal chat|(Personal|Shared) note|Theme work|#general/) || [''])[0]))].filter(Boolean).sort());
    is('what "color" finds', kinds, ['#general', 'Personal chat', 'Personal note', 'Shared note', 'Theme work']);

    await field.fill('');
    await field.pressSequentially('ta');
    await page.keyboard.press('Tab');
    is('the word Tab completes', await field.inputValue(), 'tag:');
    await page.keyboard.press('Enter');
    is('the tag that Enter takes', await field.inputValue(), 'tag:color ');
    await until('the chats of the tag', async () => (await hits()).length === 3 || hits());

    await field.fill('');
    await page.keyboard.press('Control+k');
    is('the first of the actions', (await frame.locator('[data-slot="panel"] button').first().innerText()).split('\n')[0], 'Open result');
    await page.keyboard.press('Escape');
    is('the panel after Escape', await frame.locator('[data-slot="panel"] button').count(), 0);
    await frame.locator('[data-do="panel:filters"]').click();
    await frame.locator('[data-do="panel:location"]').click();
    await frame.locator('[data-do="scope:channel:design"]').click();

    frame = await t.mode('light');
    is('the filter in a new mode', await frame.locator('[aria-label="Remove location filter"]').innerText(), 'design');
    is('where every hit is from', await frame.evaluate(() => [...document.querySelectorAll('[data-hit]')].every((row) => row.innerText.includes('#design'))), true);
    await frame.locator('[data-search-input]').focus();
    await page.keyboard.press('Enter');
    is('dialogs once a hit is open', await frame.locator(DIALOG).count(), 0);
    await frame.locator('.ch-message.highlight').waitFor();
  },

  'a link in the preview of Search puts a palette on with Search still open, and opens a page without it': async (t) => {
    let frame = await t.mock();
    const show = async () => { await frame.evaluate(() => window.__tdpDialogs.search()); await frame.fill('[data-search-input]', 'Palettes that work'); await frame.waitForSelector('[data-note-preview] a'); };
    await show();
    await frame.locator('[data-note-preview] a[href="/palette/150-20-14"]').click();
    await t.until('the notice', async () => (await frame.locator('[data-sonner-toast]').allTextContents()).some((s) => s.includes('hue 150')) || 'none');
    t.is('Search', await frame.locator('[data-search-input]').isVisible(), true);
    await frame.locator('[data-note-preview] a[href^="/notes/"]').first().click();
    await t.until('no Search', async () => !(await frame.locator('[data-search-input]').isVisible()) || 'still open');
    t.is('the note', await frame.locator('.page-view:visible #note-editor').isVisible(), true);
  },

  'Share gives people access and keeps it': async (t) => {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.share('oklch'));
    await frame.locator('[data-do="addAccess"]').click();
    await frame.locator('[role="checkbox"][aria-label="Mia Chen"]').click();
    await frame.locator('[data-do="grant"]').click();
    await frame.locator('#copy-and-share-chat-button').click();
    frame = await t.mode('light');
    t.is('the people in the list', await frame.locator(DIALOG).getByText('Mia Chen').count(), 1);
    t.is('the sharing mode', await frame.locator('[data-sharing]').inputValue(), 'Clone only');
    t.is('the main button', (await frame.locator('#copy-and-share-chat-button').innerText()).trim(), 'Update and Copy Link');
    await frame.locator('[data-do="deleteLink"]').click();
    await frame.locator(DIALOG).getByRole('button', { name: 'Delete' }).click();
    t.is('the people after the link is gone', await frame.getByText('No access grants.').count(), 1);
  },

  'Settings keep a switch, a choice, a text and a shortcut, and say what Save would change': async (t) => {
    const { page, is } = t;
    let frame = await t.mock();
    const go = (name) => frame.evaluate((p) => window.__tdpDialogs.settings(p), name);
    const row = (label) => frame.locator('.set-main').getByLabel(label, { exact: true });
    await go('p:Keyboard');
    await frame.locator('[data-do="record:Global/Quick Open"]').click();
    await page.keyboard.press('Control+Shift+y');
    await go('a:Web Search');
    await row('Web Search').click();
    await row('Web Loader Engine').selectOption({ index: 1 });
    await row('Youtube Language').fill('de');

    frame = await t.mode('light');
    is('the switch', await row('Web Search').getAttribute('aria-checked'), 'false');
    is('the choice', await row('Web Loader Engine').evaluate((e) => e.selectedIndex), 1);
    is('the text', await row('Youtube Language').inputValue(), 'de');
    await frame.locator('.set-foot').getByText('3 Changes').click();
    is('a change in the dialog', /Youtube Language\s+en\s+de/.test(await frame.locator(DIALOG).innerText()), true);
    await frame.locator(DIALOG).getByRole('button', { name: 'Save' }).click();
    is('the footer after Save', (await frame.locator('.set-foot').innerText()).trim(), 'Save');
    await go('p:Keyboard');
    is('the shortcut', await frame.locator('[data-do="record:Global/Quick Open"]').innerText(), 'Ctrl+Shift+Y');
  },

  'About says what the mock is, as the line under the Studio\'s does, and leads to what it names': async (t) => {
    const frame = await t.mock(), about = () => frame.evaluate(() => window.__tdpDialogs.settings('p:About'));
    await about();
    const line = (await t.page.innerText('.studio-note')).replace(/\s+/g, ' ').trim(), said = (await frame.innerText('.set-main')).replace(/\s+/g, ' ');
    t.is('the same text', said.includes(line) || said, true);
    for (const [name, tab] of [['its Library', 'Start here'], ['the workspace', 'Models'], ['a channel', 'help']]) {
      await about();
      await frame.locator('.set-main').getByRole('button', { name }).click();
      t.is(name, await frame.evaluate(() => [document.querySelectorAll('.modal').length, document.querySelector('.panel-tab:not(.off)').textContent.trim()]), [0, tab]);
    }
    await about();
    await frame.locator('.set-main').getByRole('button', { name: 'Themes tab' }).click();
    t.is('the Themes tab', await frame.innerText('.set-item.active'), 'Themes');
  },

  'some chats are archived, and one of them can be read again': async (t) => {
    const frame = await t.mock(), gone = t.contents.chats.filter((chat) => chat.archived);
    const listed = () => frame.evaluate(() => [...document.querySelectorAll('.set-main [data-do^="unarchive:"]')].map((b) => b.dataset.do.slice(10)).sort());
    const inSidebar = (key) => frame.evaluate((k) => !!document.querySelector(`.side-scroll .side-item[data-chat="${k}"]`)?.offsetParent, key);
    t.is('in the sidebar', await inSidebar(gone[0].key), false);
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Archived Chats'));
    t.is('the archive', await listed(), gone.map((chat) => chat.key).sort());
    await frame.click(`.set-main [data-do="unarchive:${gone[0].key}"]`);
    t.is('one less', (await listed()).length, gone.length - 1);
    await t.page.keyboard.press('Escape');
    t.is('back in the sidebar', await inSidebar(gone[0].key), true);
  },

  'every page offers the same models, and Settings and the workspace agree about them': async (t) => {
    const frame = await t.mock(), settings = (page) => frame.evaluate((p) => window.__tdpDialogs.settings(p), page), sorted = (list) => [...list].sort();
    const now = () => frame.evaluate(() => window.__tdpPages.models().map((it) => it.name));
    const own = t.contents.workspace.models, all = await now();
    if (all.length < own.length + 3) throw new Error('only ' + all.join());
    await settings('a:Models');
    const says = (name) => frame.locator('.set-form .group\\/setting-row', { hasText: name }).first().innerText().then((text) => /Public|Private/.exec(text)[0]);
    for (const it of own) t.is(it.name, await says(it.name), it.access.open ? 'Public' : 'Private');
    t.is('one that is off', await frame.locator('[aria-label="Enabled: Meeting Helper"]').getAttribute('aria-checked'), 'false');
    await frame.click('[aria-label="Enabled: Theme Maker"]');
    const left = all.filter((name) => name !== 'Theme Maker');
    t.is('all but the one switched off', sorted(await now()), sorted(left));
    await settings('a:System Model');
    t.is('System Model', sorted(await frame.locator('.set-form select').first().locator('option').allInnerTexts()), sorted(['Current Model', ...left]));
    await settings('a:Analytics');
    const used = (await frame.locator('[data-analytics] tbody tr td:nth-child(2)').allInnerTexts()).map((name) => name.trim()), known = await frame.evaluate(() => window.__tdpPages.baseModels.map((it) => it.name));
    t.is('models in Analytics that nobody has', used.filter((name) => ![...known, ...own.map((it) => it.name)].includes(name)), []);
    await t.page.keyboard.press('Escape');
    await t.open('workspace', { kind: 'models' });
    t.is('off in the workspace too', await frame.locator('[aria-label*="Theme Maker"][role="switch"], [data-id="theme-maker"] [role="switch"]').first().getAttribute('aria-checked'), 'false');
    await t.open('playground');
    t.is('the playground, which has the base models only', sorted(await frame.locator('[data-model] option').allInnerTexts()), sorted(known.filter((name) => name !== 'Embedding Model')));
  },

  'Usage counts every number from the days it draws, and they look like a person\'s': async (t) => {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Usage'));
    const days = () => frame.evaluate(() => [...document.querySelectorAll('[data-usage-grid] [role="img"]')].map((e) => { const m = /^(?:Week of |Through )?(\S+): .*?, ([\d,]+) messages/.exec(e.getAttribute('aria-label')); return [m[1], Number(m[2].replaceAll(',', ''))]; }));
    const fact = async (name) => (await frame.locator('.set-form').getByText(name, { exact: true }).locator('xpath=..').innerText()).replace(name, '').trim();
    const daily = await days(), used = daily.filter(([, n]) => n);
    const weekend = used.filter(([date]) => [0, 6].includes(new Date(date + 'T12:00').getDay())).length;
    if (weekend === 0 || weekend > used.length / 5) throw new Error(`${weekend} of ${used.length} days are on weekends`);
    let run = 0, longest = 0;
    daily.forEach(([, n]) => { run = n ? run + 1 : 0; longest = Math.max(longest, run); });
    t.is('the streaks', [await fact('Current streak'), await fact('Longest streak')], [String(run), String(longest)]);
    await frame.click('[data-do="usage:Cumulative"]');
    const all = daily.reduce((sum, [, n]) => sum + n, 0), said = (await fact('User messages') + ' ' + await fact('Assistant messages')).match(/[\d,]+(?= ·)/g).reduce((sum, n) => sum + Number(n.replaceAll(',', '')), 0);
    const last = (await days()).at(-1)[1];
    t.is('all messages', [last, said], [said, last]);
    if (all > said) throw new Error(`the days have ${all} messages, and the page says ${said}`);
  },

  'What Settings asks about happens after a yes, with Settings still open': async (t) => {
    const frame = await t.mock(), yes = () => frame.locator('.confirm-panel .yes').click();
    const chats = () => frame.evaluate(() => [...document.querySelectorAll('.side-scroll .side-item[data-chat]:not([data-chat="new"])')].filter((row) => row.offsetParent).length);
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Data Controls'));
    await frame.getByText('Archive All', { exact: true }).click();
    await yes();
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Archived Chats'));
    t.is('archived chats are listed', await frame.locator('.set-main [data-do^="unarchive:"]').count() > 5, true);
    await frame.locator('.set-main [data-do="unarchive:oklch"]').click();
    await t.page.keyboard.press('Escape');
    t.is('chats back in the sidebar', await chats(), 1);

    await frame.evaluate(() => window.__tdpDialogs.settings('a:General'));
    await frame.getByRole('button', { name: 'Add webhook' }).click();
    await frame.locator(DIALOG).getByLabel('URL').fill('https://example.com/events');
    await frame.locator(DIALOG).getByRole('button', { name: 'Save' }).click();
    t.is('the new webhook', await frame.locator('.set-main').getByRole('button', { name: 'example.com', exact: true }).count(), 1);
  },
  async 'a note\'s checklist looks in the preview of Search as it does in Open WebUI'(t) {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.search());
    await frame.fill('.modal input', 'Spring palette');
    await t.until('the preview', async () => (await frame.locator('.task-content').count()) > 1 || 'no checklist');
    const got = await frame.evaluate(() => [...document.querySelectorAll('.task-checkbox')].map((box) => {
      const text = box.nextElementSibling.firstElementChild, a = box.getBoundingClientRect(), b = text.getBoundingClientRect();
      return [box.checked === /line-through/.test(getComputedStyle(text).textDecorationLine), a.right <= b.left && a.top < b.bottom && b.top < a.bottom, getComputedStyle(box.parentElement).listStyleType];
    }));
    t.is('done ones struck through, text beside its box, bullets', [...new Set(got.map(String))], ['true,true,none']);
  },

  'every page of Settings draws, whatever its choices say, and no two fields share a name': async (t) => {
    const frame = await t.mock();
    const pages = await frame.evaluate(() => Object.keys(window.__tdpDialogs.pages).filter((name) => /^[pa]:/.test(name)));
    for (const name of pages) {
      await frame.evaluate((p) => window.__tdpDialogs.settings(p), name);
      const twice = await frame.evaluate(async () => {
        const all = () => [...document.querySelectorAll('.set-main .set-form select[data-key]')], seen = [];
        const doubled = () => { const ids = [...document.querySelectorAll('.set-main [data-key]')].map((e) => e.id); return ids.filter((id, i) => ids.indexOf(id) !== i); };
        // The theme builds the frame anew
        for (const key of all().map((e) => e.dataset.key).filter((it) => it !== 'Theme & Language/Theme')) {
          const field = () => all().find((e) => e.dataset.key === key);
          for (let i = 0; field() && i < field().options.length; i++) { field().selectedIndex = i; field().dispatchEvent(new Event('input', { bubbles: true })); seen.push(...doubled()); }
        }
        return seen;
      });
      t.is(name, twice, []);
    }
  },

  'a search engine brings its own fields, which keep what was typed when another one was tried': async (t) => {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Web Search'));
    const row = (label) => frame.locator('.set-main').getByLabel(label, { exact: true }), engine = (name) => row('Web Search Engine').selectOption(name);
    await engine('tavily');
    await row('Tavily Search Depth').selectOption('Advanced');
    await engine('brave');
    t.is('the fields of tavily', await row('Tavily Search Depth').count(), 0);
    t.is('the field of brave', await row('Brave Search API Key').count(), 1);
    frame = await t.mode('light');
    await engine('tavily');
    t.is('what was picked before', await row('Tavily Search Depth').inputValue(), 'Advanced');
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    t.is('Web Search in Chat', await row('Web Search in Chat').count(), 1);
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Web Search'));
    await row('Web Search').click();
    t.is('the engine without Web Search', await row('Web Search Engine').count(), 0);
    await frame.evaluate(() => window.__tdpDialogs.settings('p:Preferences'));
    t.is('Web Search in Chat without it', await row('Web Search in Chat').count(), 0);
  },

  'models are sorted by dragging, and Save brings the order to the message box': async (t) => {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Models'));
    const listed = () => frame.locator('#model-list > *').evaluateAll((rows) => rows.map((row) => row.dataset.sortItem));
    const offered = () => frame.evaluate(() => window.__tdpPages.models().map((it) => it.id));
    const save = frame.locator('.set-foot [data-do="save:a:Models"]'), [first, second, third] = await listed(), before = await offered();
    t.is('Save before', await save.isDisabled(), true);
    await frame.locator(`#model-item-${first} .model-item-handle`).dragTo(frame.locator(`#model-item-${third}`), { targetPosition: { x: 80, y: 20 } });
    t.is('the list', (await listed()).slice(0, 3), [second, third, first]);
    t.is('the message box before Save', await offered(), before);
    // The same with events of one's own, up instead of down
    await frame.evaluate((id) => {
      const data = new DataTransfer(), from = document.querySelector(`#model-item-${id} [draggable="true"]`), to = document.querySelector('#model-list > *'), at = to.getBoundingClientRect();
      const send = (el, type, clientY = 0) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data, clientY }));
      send(from, 'dragstart');
      send(to, 'dragover', at.top + 1);
      send(to, 'drop', at.top + 1);
      send(from, 'dragend');
    }, third);
    t.is('the list after the second one', (await listed()).slice(0, 3), [third, second, first]);
    await save.click();
    t.is('the message box', (await offered()).slice(0, 3), [third, second, first]);
    frame = await t.mode('light');
    t.is('the list in a new mode', (await listed()).slice(0, 3), [third, second, first]);
  },

  'Shift takes several models at once, Escape lets go of them, and filters leave some': async (t) => {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Models'));
    const open = (id) => frame.locator(`#model-item-${id} > [data-do="openModel:${id}"]`);
    await open('preview-model').click({ modifiers: ['Shift'] });
    await open('reasoning-model').click({ modifiers: ['Shift'] });
    t.is('how many', await frame.locator('.set-main [role="status"]').innerText(), '3 selected');
    await frame.click('[data-do="withPicked:Disable"]');
    t.is('what can be picked now', (await frame.evaluate(() => window.__tdpPages.models().map((it) => it.id))).filter((id) => /^(preview|reasoning)/.test(id)), []);
    await t.page.keyboard.press('Escape');
    t.is('boxes after Escape', await frame.locator('#model-list [role="checkbox"]').count(), 0);
    t.is('Settings after Escape', await frame.locator('.set-panel').count(), 1);
    await frame.click('[data-do="modelFilter"]');
    await frame.locator('.tdp-menu .mi', { hasText: 'Status' }).click();
    await frame.locator('.tdp-menu.submenu .mi', { hasText: 'Disabled' }).click();
    t.is('the disabled ones', (await frame.locator('#model-list > *').evaluateAll((rows) => rows.map((row) => row.dataset.sortItem))).slice(0, 3), ['preview-model', 'preview-model-mini', 'reasoning-model']);
  },

  'a model is renamed in Settings, and the default prompts come to the home page': async (t) => {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Models'));
    await frame.click('#model-item-preview-model > [data-do^="openModel"]');
    await frame.fill('[data-draft="name"]', 'House Model');
    await frame.locator('[data-model-editor] [data-do="access"]').click();
    await frame.locator('[data-do="visibility"]').click();
    await frame.locator('.tdp-menu .mi', { hasText: 'Private' }).click();
    await t.page.keyboard.press('Escape');
    await frame.click('[data-do="saveModel"]');
    t.is('the row', (await frame.locator('#model-item-preview-model').innerText()).split('\n').slice(0, 2), ['House Model', 'Private']);
    await frame.locator('.set-main').getByRole('button', { name: 'Model Defaults' }).click();
    await frame.click('[data-do="fold:md:Suggestions"]');
    await frame.click('[data-do="addItem:suggestions"]');
    await t.page.keyboard.type('Pick a palette for autumn');
    await t.page.keyboard.press('Escape');
    await frame.evaluate(() => window.__tdpOpenChat('new'));
    await t.until('the prompt on the home page', async () => (await frame.locator('[data-suggestion="Pick a palette for autumn"]').count()) > 0 || 'missing');
    t.is('the name on the model button', (await frame.locator('#model-selector-model-button').first().innerText()).includes('House Model'), true);
  },

  'banners are sorted by dragging, over the chat as well': async (t) => {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Interface'));
    for (const text of ['One', 'Two']) { await frame.click('[data-do="addEntry:banners"]'); await t.page.keyboard.type(text); }
    await frame.click('[data-do="addEntry:banners"]');
    await frame.click('[data-do="addEntry:banners"]');
    t.is('no second empty one', await frame.locator('[data-sort="banners"] > *').count(), 3);
    await frame.locator('[data-do="dropEntry:banners:2"]').click();
    await frame.locator('.item-handle').nth(1).dragTo(frame.locator('[data-sort="banners"] > *').first(), { targetPosition: { x: 60, y: 3 } });
    t.is('the list', await frame.locator('[data-sort="banners"] textarea').evaluateAll((all) => all.map((e) => e.value)), ['Two', 'One']);
    await t.page.keyboard.press('Escape');
    t.is('over the chat', await frame.locator('[data-banner]').evaluateAll((all) => all.map((e) => (e.innerText.match(/One|Two/) || [''])[0])), ['Two', 'One']);
  },

  'a connector keeps its way to sign in, its words and who may use it': async (t) => {
    let frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Integrations'));
    await frame.click('[data-do="add:connectors"]');
    await frame.locator('.tdp-menu .mi', { hasText: 'MCP' }).click();
    const dialog = () => frame.locator(DIALOG);
    await dialog().getByLabel('Name', { exact: true }).fill('Calendar');
    await dialog().getByLabel('URL', { exact: true }).fill('https://mcp.example.com');
    await dialog().getByLabel('Auth', { exact: true }).selectOption('OAuth 2.1 (Static)');
    await dialog().getByLabel('Client ID', { exact: true }).fill('mock');
    await dialog().locator('[data-do="access"]').click();
    await dialog().locator('[data-do="addAccess"]').click();
    await dialog().locator('[role="checkbox"][aria-label="Mia Chen"]').click();
    await dialog().locator('[data-do="grant"]').click();
    frame = await t.mode('light');
    t.is('who may use it', await dialog().getByText('Mia Chen').count(), 1);
    await dialog().getByRole('button', { name: 'Close' }).click();
    t.is('the form behind it', await dialog().getByLabel('Client ID', { exact: true }).inputValue(), 'mock');
    await dialog().getByRole('button', { name: 'Save' }).click();
    t.is('the row', /Calendar\s+MCP/.test(await frame.locator('.set-main').innerText()), true);
  },

  'a connection takes words one by one': async (t) => {
    const frame = await t.mock();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Connections'));
    await frame.click('[data-do="edit:connections:0"]');
    await frame.locator(DIALOG).getByRole('button', { name: 'Advanced' }).click();
    for (const word of ['small', 'large']) { await frame.fill('[data-words="Model IDs"]', word); await t.page.keyboard.press('Enter'); }
    await frame.locator(DIALOG).getByRole('button', { name: 'Remove small' }).click();
    await frame.locator(DIALOG).getByRole('button', { name: 'Save' }).click();
    await frame.click('[data-do="edit:connections:0"]');
    t.is('what is left', [await frame.locator(DIALOG).getByRole('button', { name: 'Remove small' }).count(), await frame.locator(DIALOG).getByRole('button', { name: 'Remove large' }).count()], [0, 1]);
  },

  'every filter of the models finds some, hidden ones are only in Settings, and a router is picked like a model': async (t) => {
    const frame = await t.mock(), picks = () => frame.evaluate(() => window.__tdpPages.models().map((it) => it.name));
    const found = (filters) => frame.evaluate((f) => { window.__tdpPages.store('search').filters = f; window.__tdpDialogs.settings('a:Models'); return [...document.querySelectorAll('.set-main [aria-label^="Enabled: "], .set-main [aria-label^="Disabled: "]')].map((it) => it.getAttribute('aria-label').replace(/^\w+: /, '')); }, filters);
    for (const [name, values] of Object.entries({ Source: ['Base Models', 'Workspace Models', 'Router Models'], Status: ['Enabled', 'Disabled'], Visibility: ['Visible', 'Hidden'], Access: ['Public', 'Private'], Default: ['Selected', 'Pinned'] })) {
      for (const value of values) if (!(await found({ [name]: value })).length) throw new Error(`${name}: ${value} finds nothing`);
    }
    const hidden = await found({ Visibility: 'Hidden' }), before = await picks();
    t.is('hidden', hidden.sort(), ['Embedding Model', 'Handbook Writer']);
    t.is('hidden ones that can be picked', before.filter((name) => hidden.includes(name)), []);
    t.is('the routers', before.filter((name) => ['Auto', 'Blind Test'].includes(name)), ['Auto', 'Blind Test']);
    await frame.locator('[data-do="fold:models:Routers"]').click();
    t.is('routers in the list', await found({ Source: 'Router Models' }), ['Auto', 'Blind Test']);
    await frame.locator('[data-do="modelOn:blind-test"]').click();
    t.is('one that is off', (await picks()).includes('Blind Test'), false);
    await frame.locator('[data-do="openModel:auto"]').first().click();
    await frame.locator('[data-do="fold:router:Patterns"]').click();
    t.is('the models its patterns send to', await frame.locator('[data-item^="patterns:"][data-item$=":model"]').evaluateAll((all) => all.map((it) => it.value)), ['Color Coach', 'Theme Support']);
    await frame.getByRole('button', { name: 'Access', exact: true }).click();
    t.is('who may use it', /Public/.test(await frame.locator(DIALOG).last().innerText()), true);
  },

  'the System Model has the prompts of the team, and one that is emptied stays empty': async (t) => {
    const frame = await t.mock(), go = () => frame.evaluate(() => window.__tdpDialogs.settings('a:System Model')), areas = () => frame.locator('.set-main textarea');
    await go();
    t.is('each one', (await areas().evaluateAll((all) => all.map((it) => it.value))).sort(), Object.values(t.contents.systemPrompts).sort());
    t.is('nothing to save yet', await frame.locator('.set-foot').innerText(), 'Save');
    await areas().first().fill('');
    await frame.locator('.set-foot').getByRole('button', { name: 'Save', exact: true }).click();
    await go();
    t.is('the first one', await areas().first().inputValue(), '');
  },

  'connections are found by what they are and whether they are on': async (t) => {
    const frame = await t.mock(), found = () => frame.locator('[data-do^="edit:connections:"]').count();
    await frame.evaluate(() => window.__tdpDialogs.settings('a:Connections'));
    const all = await found(), of = {};
    for (const [name, value] of [['Status', 'Enabled'], ['Status', 'Disabled'], ['Type', 'Ollama'], ['Type', 'OpenAI-Compatible']]) {
      await frame.evaluate(([n, v]) => { window.__tdpPages.store('search').wires = { [n]: v }; window.__tdpDialogs.settings('a:Connections'); }, [name, value]);
      of[value] = await found();
    }
    t.is('all are one or the other', [of.Enabled + of.Disabled, of.Ollama + of['OpenAI-Compatible']], [all, all]);
    t.is('some of each', Object.values(of).every((n) => n > 0), true);
  },

  'what an admin allows comes to the pages of a person: webhooks and an API key': async (t) => {
    const frame = await t.mock(), go = (name) => frame.evaluate((p) => window.__tdpDialogs.settings(p), name), row = (label) => frame.locator('.set-main').getByLabel(label, { exact: true });
    await go('p:Notifications');
    t.is('targets before', await frame.locator('[data-do="add:targets"]').count(), 0);
    await go('a:Features');
    await row('User Webhooks').click();
    await go('p:Notifications');
    await frame.click('[data-do="add:targets"]');
    await frame.locator(DIALOG).getByLabel('Webhook', { exact: true }).fill('https://hooks.example.com/1');
    await frame.locator(DIALOG).getByRole('button', { name: 'Chat finished' }).click();
    await frame.locator(DIALOG).getByRole('button', { name: 'Save' }).click();
    t.is('the target', (await frame.locator('.set-main').innerText()).includes('hooks.example.com - Chat finished'), true);
    await go('p:Profile');
    t.is('secrets before', await row('Secrets').count(), 0);
    await go('a:Authentication');
    await row('API Keys').click();
    await go('p:Profile');
    await row('Secrets').click();
    await frame.click('[data-do="newKey"]');
    t.is('the key', /^sk-example-/.test(await row('API Key').inputValue()), true);
  },
};
