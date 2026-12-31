// Switches of Settings > Features and Authentication that show outside the chat: docs/assets/mock/apps.js, encrypted.js, and parts of places.js, calendar.js and automations.js
const set = (frame, page, values) => frame.evaluate(([p, v]) => { Object.assign(window.__tdpPages.store('search').values[p] ||= {}, v); window.dispatchEvent(new CustomEvent('tdp:pref', { detail: {} })); }, [page, values]);
const features = (frame, values) => set(frame, 'a:Features', values), auth = (frame, values) => set(frame, 'a:Authentication', values);
const texts = (frame, selector) => frame.locator(selector).evaluateAll((all) => all.filter((e) => e.offsetParent).map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
const channel = async (t, name) => { const frame = await t.mock(); await frame.evaluate((n) => window.__tdpPages.open('channel', { name: n }, n), name); return frame; };
const write = async (frame, text) => { const field = frame.locator('.page-view:not([hidden]) [data-box="main"] textarea'); await field.fill(text); await field.press('Enter'); await field.press('Escape'); };
const last = (frame) => frame.locator('.page-view:not([hidden]) [data-log="main"] .ch-prose').last().innerText();
const menu = async (frame, name) => { await frame.locator(`[data-channel-menu="${name}"]`).evaluate((b) => { b.scrollIntoView({ block: 'center' }); }); await frame.waitForTimeout(150); await frame.locator(`[data-channel-menu="${name}"]`).evaluate((b) => b.click()); return texts(frame, '.tdp-menu .mi'); };
const signOut = (frame) => frame.evaluate(() => { document.getElementById('side-user').click(); document.querySelector('.user-menu [data-act="do:signout"]').click(); });
const settings = (frame, tab) => frame.evaluate((name) => window.__tdpDialogs.settings(name), tab);

module.exports = {
  async 'a conversation with one person is answered, hidden from its menu, and started again'(t) {
    const frame = await channel(t, 'Mia Chen');
    await write(frame, 'The warm one!');
    await t.until('her answer', async () => (await last(frame)) !== 'The warm one!');
    t.is('its menu', (await menu(frame, 'Mia Chen')), ['Encrypted Chat', 'All messages', 'Mentions only', 'Hide conversation']);
    await frame.click('.tdp-menu .mi:has-text("Hide conversation")');
    await t.until('it is gone', async () => !(await texts(frame, '.side-channel')).some((row) => row.includes('Mia Chen')) && !(await frame.locator('.channel-page').count()));
    await frame.evaluate(() => document.querySelector('[data-add="channels"]').click());
    await frame.locator('#channel-type').evaluate((el) => { el.value = 'dm'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await frame.check('[data-partner="Mia Chen"]', { force: true });
    await frame.press('#channel-name', 'Enter');
    await t.until('its messages', async () => (await texts(frame, '.channel-page .ch-prose')).includes('The warm one!'));
  },

  async 'an encrypted chat is joined, answered, kept in a new mode, and gone after leaving'(t) {
    let frame = await channel(t, 'Jonas Weber');
    await frame.click('[data-act="join"]');
    const field = '.enc-page textarea';
    await t.until('Jonas writes', async () => (await texts(frame, '.enc-page .ch-prose')).length > 0);
    await frame.fill(field, 'Written down.');
    await frame.press(field, 'Enter');
    await t.until('it is delivered', async () => (await frame.locator('.enc-page').innerText()).includes('Delivered'));
    frame = await t.mode('light');
    t.is('it is still there', (await texts(frame, '.enc-page .ch-prose')).includes('Written down.'), true);
    await frame.click('[data-enc="members"]');
    await frame.locator('details summary').first().click();
    await frame.locator('[data-match]').first().click();
    t.is('Jonas', (await texts(frame, 'details summary [data-check]'))[0], 'Verified');
    await frame.click('.page-modal [data-close]');
    await frame.click('[data-enc="leave"]');
    t.is('what is kept of it', await frame.evaluate(() => JSON.stringify(window.__tdpPages.store('encrypted'))), '{}');
    t.is('in progress', await frame.locator('[data-act="join"]').count(), 0);
    t.is('where one is', await frame.locator('.channel-page:visible').getAttribute('data-channel'), 'Jonas Weber');
  },

  async 'without Encrypted channels there is no such chat, and a running one ends'(t) {
    const frame = await channel(t, 'theme-lab');
    t.is('a public channel', (await menu(frame, 'general')).includes('Encrypted Chat'), false);
    await t.page.keyboard.press('Escape');
    await frame.evaluate(() => window.__tdpPages.encrypted('Mia Chen'));
    await t.until('it runs', async () => await frame.locator('.enc-page textarea:not([readonly])').count() === 1);
    await features(frame, { 'Features/Encrypted channels': false });
    await t.until('it says so', async () => (await frame.locator('.enc-page').innerText()).includes('Encrypted chat ended'));
    await frame.click('.enc-page [data-enc="leave"]:has-text("Return")');
    t.is('its menu', (await menu(frame, 'Mia Chen')).includes('Encrypted Chat'), false);
    t.is('Join at Jonas', await (await channel(t, 'Jonas Weber')).locator('[data-act="join"]').count(), 0);
  },

  async 'an @ lists people, models and apps, and an app does its work'(t) {
    const frame = await channel(t, 'design'), field = frame.locator('[data-box="main"] textarea');
    await field.click();
    await t.page.keyboard.type('@');
    await frame.waitForSelector('.ch-names');
    t.is('its parts', await texts(frame, '.ch-names .leading-none'), ['Users', 'Models', 'Apps']);
    await t.page.keyboard.type('contr');
    await t.page.keyboard.press('Enter');
    t.is('what is in the field', await field.inputValue(), '@Contrast Check ');
    await t.page.keyboard.type('#767676 on white');
    await t.page.keyboard.press('Enter');
    await t.until('its answer', async () => /4\.54 : 1.*AA for all text/.test(await last(frame)));
    t.is('its tag', (await frame.locator('.ch-message h3').last().innerText()).includes('App'), true);
    await write(frame, '@Quick Polls Which accent? Teal, Amber');
    await t.until('the poll', async () => /1️⃣ Teal/.test(await last(frame)));
    await t.until('votes', async () => (await frame.locator('.ch-message').last().locator('[data-act="again"]').allInnerTexts()).some((x) => /[2-9]/.test(x.replace(/^\S+/, ''))));
    await write(frame, '@Standup Notes, please');
    await t.until('the notes', async () => /^Today, \d+ messages/.test(await last(frame)));
  },

  async 'an app loses a right, is turned off and uninstalled, and one more is added'(t) {
    const frame = await channel(t, 'design'), form = '[data-app-form]';
    const count = async () => Number((await frame.locator('.channel-page [data-act="members"] .tabular-nums').textContent()));
    const before = await count();
    await settings(frame, 'a:Integrations');
    t.is('the apps', await texts(frame, '[data-apps-block] .group\\/setting-row button.truncate'), ['Contrast Check contrast-check', 'Quick Polls quick-polls', 'Standup Notes standup-notes']);
    await frame.click('[data-app-do="edit:standup-notes"][data-tip]');
    await frame.click(`${form} [data-app-act="scopes"]`);
    await frame.click(`${form} [data-app-act="scope:channels:messages:read"]`);
    await frame.click(`${form} [data-app-act="form"]`);
    t.is('its scopes', (await frame.locator(form).innerText()).includes('3 selected'), true);
    await frame.click(`${form} [data-app-act="save"]`);
    await frame.click('[role="switch"][data-app-do="flip:contrast-check"]');
    t.is('members without it', await count(), before - 1);
    await frame.click('[data-app-do="edit:quick-polls"][data-tip]');
    await frame.click(`${form} [data-app-act="uninstall"]`);
    await frame.click('.confirm-panel [data-do="yes"]');
    await frame.click('[data-app-do="add"]');
    await frame.fill('#app-url', 'https://helper.example.com/events');
    await frame.click(`${form} [data-app-act="discover"]`);
    t.is('it asks nobody', (await frame.locator(`${form} [role="alert"]`).innerText()).includes('reaches no other server'), true);
    await frame.click(`${form} [data-app-act="manual"]`);
    await frame.fill('#app-name', 'Helper');
    await frame.fill('#app-handle', 'helper');
    await frame.click(`${form} [data-app-act="save"]`);
    t.is('the apps now', (await texts(frame, '[data-apps-block] .group\\/setting-row')).map((x) => x.replace(/ .*?(Connected|Disconnected|$)/, ' $1').trim()), ['Contrast', 'Standup Connected', 'Helper Disconnected']);
    await frame.click('.set-back');
    await write(frame, '@Standup Notes, please');
    await t.until('it says why not', async () => (await last(frame)).includes('can’t read this channel'));
    await features(frame, { 'Features/Apps': false });
    await t.until('no app is in the channel', async () => await count() === before - 3);
  },

  async 'a model answers in a thread or in the channel, by Model Response Mode'(t) {
    const frame = await channel(t, 'design'), count = () => frame.locator('[data-log="main"] .ch-message').count();
    await write(frame, '@Preview Model which accent for teal?');
    const before = await count();
    await t.until('a thread', async () => /1 Reply/.test(await frame.locator('.ch-message').last().innerText()));
    t.is('messages in the channel', await count(), before);
    await features(frame, { 'Features/Model Response Mode': 'Channel' });
    await write(frame, '@Preview Model and for Dark?');
    await t.until('a message', async () => await count() === before + 2);
  },

  async 'the sign-in page follows Settings > Authentication'(t) {
    let frame = await t.mock();
    await signOut(frame);
    const page = () => frame.locator('#auth-page').innerText(), field = frame.locator('#password');
    t.is('the password', [await field.getAttribute('readonly') !== null, await field.inputValue()], [true, 'only-a-preview']);
    t.is('what it offers', ['Sign up', 'Continue with SSO', 'LDAP'].map((x) => page().then((all) => all.includes(x))).length && [(await page()).includes('Sign up'), (await page()).includes('Continue with SSO'), (await page()).includes('LDAP')], [true, true, false]);
    await frame.click('#auth-page button:has-text("Continue with SSO")');
    t.is('what is new', await frame.locator('.news-box').count(), 1);
    await frame.click('.news-box [data-close]');
    await frame.waitForSelector('.news-box', { state: 'detached' });
    await auth(frame, { 'User Access/New Sign Ups': false, 'LDAP/LDAP': true, 'OAuth / OIDC/Provider Name': 'Our login' });
    await set(frame, 'p:Preferences', { 'Display/Show "What\'s New" Modal on Login': false });
    await signOut(frame);
    t.is('now', [(await page()).includes('Sign up'), (await page()).includes('Continue with Our login'), (await page()).includes('Continue with LDAP')], [false, true, true]);
    await frame.click('[data-auth-mode="ldap"]');
    frame = await t.mode('light');
    t.is('with LDAP', [(await page()).includes('with LDAP'), await frame.locator('#username').count()], [true, 1]);
    await frame.click('[data-sign-in]:has-text("Authenticate")');
    t.is('nothing new', await frame.locator('.news-box').count(), 0);
    await auth(frame, { 'User Access/Login Form': false, 'LDAP/LDAP': false, 'OAuth / OIDC/OAuth / OIDC': false });
    await signOut(frame);
    t.is('no way in', [(await page()).includes('Nobody can sign in here'), await frame.locator('#auth-page input').count()], [true, 0]);
    await frame.click('[data-sign-in]');
    t.is('back', await frame.locator('.app').isVisible(), true);
  },

  async 'somebody who signs up waits for an admin, and is in Users'(t) {
    let frame = await t.mock();
    await auth(frame, { 'Pending Accounts/Pending User Overlay Title': 'Almost there' });
    await signOut(frame);
    await frame.click('[data-auth-mode="signup"]');
    await frame.fill('#name', 'Nora Lind');
    await frame.click('[data-sign-in]:has-text("Create Account")');
    t.is('the title', await frame.locator('#pending-page h1').innerText(), 'Almost there');
    t.is('the admin', (await frame.locator('#pending-page').innerText()).includes('Admin: '), true);
    frame = await t.mode('light');
    await frame.click('#pending-page [data-check]');
    t.is('it still waits', await frame.locator('#pending-page').count(), 1);
    await frame.click('#pending-page [data-out]');
    await frame.click('#auth-page [data-sign-in]');
    t.is('in Users', await frame.evaluate(() => window.__tdpPages.stored('places:users').list.find((u) => u.name === 'Nora Lind').role), 'pending');
  },

  async 'calendars from elsewhere come and go with their switches'(t) {
    const frame = await t.open('calendar');
    const list = async () => { await frame.locator('[data-do="calendars"]').click(); const rows = await texts(frame, '.page-menu .mi'); return rows; };
    const said = (rows) => ['Subscribe to calendar…', 'Add CalDAV account…'].map((x) => rows.includes(x));
    t.is('both', said(await list()), [true, true]);
    await frame.click('.page-menu .mi:has-text("Subscribe")');
    await frame.fill('#calendar-url', 'webcal://club.example.com/runs.ics');
    await frame.click('.page-modal [data-do="save"]');
    await list();
    await frame.click('.page-menu .mi:has-text("CalDAV")');
    await frame.click('.page-modal [data-do="dav"]');
    await frame.click('[data-dav="Garden club"]');
    await frame.click('.page-modal [data-do="dav"]');
    const now = await list();
    t.is('the new ones', ['club.example.com', 'Family', 'Garden club'].map((x) => now.includes(x)), [true, true, false]);
    await t.page.keyboard.press('Escape');
    // Nothing is written into a calendar that comes from a link
    await frame.click('[data-do="create"]');
    t.is('where an event can go', await frame.locator('.page-modal select[data-field="calendar"] option').allInnerTexts(), ['Personal', 'Team', 'Family']);
    await t.page.keyboard.press('Escape');
    await features(frame, { 'Features/Calendar Subscriptions': false, 'Features/CalDAV Calendars': false, 'Features/Calendar Publishing': false });
    t.is('neither', said(await list()), [false, false]);
    await frame.locator('.page-menu .mi:has-text("Edit")').first().hover();
    await frame.locator('.tdp-menu.submenu .mi:has-text("Personal")').click();
    t.is('publishing', await frame.locator('.page-modal [data-publish]').count(), 0);
  },

  async 'webhooks of automations and the limit of a folder follow their switches'(t) {
    const frame = await t.open('automations');
    await features(frame, { 'Chats/Folder Max File Count': '2' });
    await frame.locator('.side-folder[data-folder="Theme work"] .label').first().evaluate((el) => el.click());
    const files = () => frame.evaluate(() => (window.__tdpPages.stored('places:folders').list.find((f) => f.name === 'Theme work').knowledge || []).length), had = await files();
    await frame.click('.folder-view [data-tab="Knowledge"]');
    await frame.evaluate(() => {
      const dataTransfer = new DataTransfer(), to = document.querySelector('.folder-view [data-file-drop-target]');
      ['a.md', 'b.md', 'c.md'].forEach((name) => dataTransfer.items.add(new File(['x'], name)));
      ['dragenter', 'dragover', 'drop'].forEach((type) => to.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer })));
    });
    t.is('files in the folder', await files(), Math.max(had, 2));
    t.is('what it says', (await frame.locator('.tdp-toasts').allTextContents()).join().includes('Maximum number of files per folder is 2.'), true);
    // The kinds of a second schedule, with and without the switch
    const kinds = async (has) => { await features(frame, { 'Features/Automation Webhooks': has }); await frame.locator('.page-view:visible [data-do="kind"]').nth(1).click(); const rows = await texts(frame, '.tdp-menu .mi'); await t.page.keyboard.press('Escape'); return rows.includes('Webhook'); };
    await frame.evaluate(() => window.__tdpPages.open('automations', { id: 'digest' }));
    await frame.click('.page-view:visible [data-do="add"]');
    t.is('webhooks', [await kinds(true), await kinds(false)], [true, false]);
  },
};
