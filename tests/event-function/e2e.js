#!/usr/bin/env node

/**
 * End-to-end tests for the Theme Designer Pro event function
 *
 * Installs event-function/theme_designer_pro_event.py on a running Open WebUI
 * through its API, the way an admin would, then drives real pages in headless
 * Chrome: the app, the sign-in page, signing in and out, personal themes and
 * the designer itself.
 *
 * The themes saved here are markers, not real palettes. Each CSS section sets
 * one custom property on <html> (--tdp-vars, --tdp-structural, --tdp-gradient,
 * --tdp-custom) to the theme's name, so a test reads exactly which parts of
 * which theme reached a page, whatever the designer's generator does.
 *
 * Usage:
 *   npm ci
 *   npm install --no-save playwright-core@1.56.1
 *   BASE_URL=http://127.0.0.1:3000 node tests/event-function/e2e.js
 *
 * FUNCTION_FILE tests another copy of the function, and ONLY runs the tests
 * whose names match a pattern. TEST_BROWSER=firefox runs them in Firefox, but
 * for the few that need Chrome's DevTools. That takes the Firefox build that
 * belongs to the Playwright in use: PLAYWRIGHT_MODULE is the path of another
 * playwright-core than the one installed here.
 *
 * BASE_URL must be a fresh, throwaway Open WebUI: the tests sign up its first
 * account as admin, install the function and overwrite its themes. Needs an
 * installed Google Chrome (GitHub's Ubuntu runners have one).
 */

const fs = require('fs');
const http = require('http');
const path = require('path');

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const ROUTE = '/api/v1/theme-designer';
const FUNCTION_ID = 'theme_designer_pro';
const FUNCTION_FILE = process.env.FUNCTION_FILE ||
  path.join(__dirname, '..', '..', 'event-function', 'theme_designer_pro_event.py');
const IN_FIREFOX = process.env.TEST_BROWSER === 'firefox';
const ADMIN = { name: 'Admin', email: 'admin@tdp.test', password: 'tdp-e2e-admin-pw' };
const USER = { name: 'User', email: 'user@tdp.test', password: 'tdp-e2e-user-pw' };
const MODES = ['dark', 'oled', 'light', 'her'];
const PARTS = ['vars', 'structural', 'gradient', 'custom'];
const WAIT_MS = 15000;

// ── Open WebUI API ──

const { api, ACCOUNTS, detectCookieSessions, DEVICES, signInBrowser, signIn, renew } = require('../open-webui.js')(BASE);
let COOKIE_SESSIONS = false;

async function setUpAccounts() {
  // The first account to sign up on a fresh instance is its admin
  let admin = await signIn(ADMIN);
  if (!admin) {
    const res = await api('POST', '/api/v1/auths/signup', ADMIN);
    if (res.status !== 200 || res.json.role !== 'admin') throw new Error('Could not create the admin account: ' + res.status);
    admin = res.json.token;
    ACCOUNTS.set(admin, ADMIN);
  }
  let user = await signIn(USER);
  if (!user) {
    const res = await api('POST', '/api/v1/auths/add', { ...USER, role: 'user' }, admin);
    if (res.status !== 200) throw new Error('Could not add the user account: ' + res.status);
    user = await signIn(USER);
  }
  // Open WebUI shows an admin its What's New window until this is saved, and
  // that window takes the keystrokes a test types into a chat
  ({ version } = (await api('GET', '/api/config', undefined, admin)).json);  // later than 0.14.3 it tells only who is signed in
  await api('POST', '/api/v1/users/user/settings/update', { ui: { version } }, admin);
  return { admin, user };
}

async function installFunction(admin) {
  const content = fs.readFileSync(FUNCTION_FILE, 'utf8');
  const form = { id: FUNCTION_ID, name: 'Theme Designer Pro', content, meta: { description: 'End-to-end tests' } };
  const existing = await api('GET', `/api/v1/functions/id/${FUNCTION_ID}`, undefined, admin);
  const saved = existing.status === 200
    ? await api('POST', `/api/v1/functions/id/${FUNCTION_ID}/update`, form, admin)
    : await api('POST', '/api/v1/functions/create', form, admin);
  if (saved.status !== 200) throw new Error('Could not install the function: ' + JSON.stringify(saved.json));
  const fn = await api('GET', `/api/v1/functions/id/${FUNCTION_ID}`, undefined, admin);
  // Switching it on is what makes it register its routes and publish its assets
  if (!fn.json.is_active) await api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  await setValves(admin, {});
}

async function setValves(admin, valves) {
  const res = await api('POST', `/api/v1/functions/id/${FUNCTION_ID}/valves/update`,
    { allow_personal_themes: true, auto_sync: false, ...valves }, admin);
  if (res.status !== 200) throw new Error('Could not set valves: ' + res.status);
}

// A marker theme: each section names the theme in its own custom property.
// `flags` go into every mode, `omit` leaves sections out.
function markerTheme(name, flags = {}, omit = []) {
  const markers = { vars: 'VARS', structural: 'STRUCTURAL', gradient: 'GRADIENT', custom: 'CUSTOM' };
  const sections = {};
  PARTS.forEach((part) => {
    sections[part] = omit.includes(part) ? '' :
      `/*[OWUI_${markers[part]}_START]*/\nhtml { --tdp-${part}: ${name}; }\n/*[OWUI_${markers[part]}_END]*/\n`;
  });
  const state = {};
  MODES.forEach((m) => { state[m] = { h: 250, c: 0, l: 20, paletteEnabled: true, ...flags }; });
  return { css: PARTS.map((p) => sections[p]).join(''), state: JSON.stringify(state), sections };
}

async function saveTheme(token, theme, personal) {
  const res = await api('POST', ROUTE + (personal ? '/me' : ''), theme, token);
  if (res.status !== 200) throw new Error('Could not save a theme: ' + JSON.stringify(res.json));
}

async function removePersonalTheme(token) {
  await api('POST', ROUTE + '/me', { reset: true }, token);
}

// ── Browser ──

let browser, launch;

async function openPage({ token, timezoneId } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, timezoneId });
  if (token && COOKIE_SESSIONS) await signInBrowser(context, ACCOUNTS.get(token));
  await context.addInitScript((t) => {
    // Every page starts in Dark mode, and signed in when a token is given
    if (!localStorage.getItem('theme')) localStorage.setItem('theme', 'dark');
    if (t && !localStorage.getItem('token')) localStorage.setItem('token', t);
  }, (!COOKIE_SESSIONS && token) || null);
  const page = await context.newPage();
  page.errors = [];
  // Not the init script above, which can't read localStorage in a sandboxed frame
  page.on('pageerror', (e) => { if (!/The document is sandboxed/.test(e.message)) page.errors.push(e.message); });
  const click = page.click.bind(page);
  page.click = (selector, options) => / \.[\w-]*-snapshot$/.test(selector) ? cardButton(page.locator(selector)) : click(selector, options);
  return page;
}

// As if the person had pasted this. Firefox leaves out the clipboardData that
// a script gives the event.
const pasteText = (page, text) => page.evaluate((pasted) => {
  document.activeElement?.blur();
  const event = new ClipboardEvent('paste'), data = new DataTransfer();
  data.setData('text', pasted);
  Object.defineProperty(event, 'clipboardData', { value: data });
  window.dispatchEvent(event);
}, text);

// Which theme each part of the CSS on <html> came from ('' when none)
function readParts(page) {
  return page.evaluate((parts) => {
    const style = getComputedStyle(document.documentElement);
    const out = {};
    parts.forEach((p) => { out[p] = style.getPropertyValue('--tdp-' + p).trim(); });
    return out;
  }, PARTS);
}

async function waitFor(what, check, timeout = WAIT_MS) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeout) {
    last = await check();
    if (last === true) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`${what}: still ${JSON.stringify(last)} after ${timeout / 1000}s`);
}

// Waits until the parts named in `expected` read as given
async function expectParts(page, expected, label) {
  await waitFor(label || 'theme parts', async () => {
    const got = await readParts(page);
    return Object.keys(expected).every((k) => got[k] === expected[k]) ? true : got;
  });
}

async function loaderReady(page) {
  await page.waitForFunction(() => window._owuiBootloaderReady === true, null, { timeout: WAIT_MS });
}

// Signs in through Open WebUI's own form, which ends in a client-side goto()
async function signInWithForm(page, account) {
  // The device cookie chained as signInBrowser does, so the rate limit counts
  // this browser rather than the account, and a 429 waited out the same way
  const signinUrl = new URL('/api/v1/auths/signin', BASE);
  const deadline = Date.now() + 4 * 60 * 1000;
  for (;;) {
    const device = DEVICES.get(account.email);
    if (device) await page.context().addCookies([{ ...device, domain: signinUrl.hostname, path: signinUrl.pathname }]);
    await page.fill('#email', account.email);
    await page.fill('#password', account.password);
    const [res] = await Promise.all([
      page.waitForResponse((r) => new URL(r.url()).pathname === signinUrl.pathname && r.request().method() === 'POST', { timeout: WAIT_MS }),
      page.press('#password', 'Enter'),
    ]);
    if (res.status() !== 429 || Date.now() > deadline) break;
    await new Promise((r) => setTimeout(r, 10000));
  }
  const fresh = (await page.context().cookies(signinUrl.href)).find((c) => c.name === 'device_cookie');
  if (fresh) DEVICES.set(account.email, { name: fresh.name, value: fresh.value });
  await page.waitForURL((url) => !url.pathname.startsWith('/auth'), { timeout: WAIT_MS });
}

// ── Tests ──

// Whether the Open WebUI under test is this version or a later one, for the
// tests of something its older releases don't have
let version = null;  // as Open WebUI says it, once the accounts are there
async function since(wanted) {
  const has = version.split(/[.-]/).map((n) => parseInt(n, 10) || 0);
  const want = wanted.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((has[i] || 0) !== want[i]) return (has[i] || 0) > want[i];
  return true;
}

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }
// Needs what Playwright has for Chrome only: DevTools, or the clipboard's permission
function testInChrome(name, fn) { if (!IN_FIREFOX) test(name, fn); }

test('the instance theme reaches app pages', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance', structural: 'instance', gradient: 'instance', custom: 'instance' });
});

test('a sign-in page shows only the parts set to show there', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { customCssShowAuth: false, gradientShowAuth: false }));
  const page = await openPage();
  await page.goto(BASE + '/auth');
  await loaderReady(page);
  // custom.css carries the colors and custom CSS to every page, so this is
  // also the check that its copy of the instance theme is switched off here
  await expectParts(page, { vars: 'instance', custom: '', gradient: '' });
});

test('Only on Auth Pages keeps parts off app pages', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { customCssAuthOnly: true, gradientAuthOnly: true }));
  const app = await openPage({ token: admin });
  await app.goto(BASE + '/');
  await loaderReady(app);
  await expectParts(app, { vars: 'instance', custom: '', gradient: '' }, 'app page');
  const auth = await openPage();
  await auth.goto(BASE + '/auth');
  await loaderReady(auth);
  await expectParts(auth, { vars: 'instance', custom: 'instance', gradient: 'instance' }, 'sign-in page');
});

test('signing in switches to the app\'s parts without a reload', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { customCssAuthOnly: true }));
  const page = await openPage();
  await page.goto(BASE + '/auth');
  await loaderReady(page);
  await expectParts(page, { custom: 'instance' }, 'sign-in page');
  await page.evaluate(() => { window.__tdpSamePage = true; });
  await signInWithForm(page, ADMIN);
  await expectParts(page, { vars: 'instance', custom: '' }, 'after signing in');
  if (!(await page.evaluate(() => window.__tdpSamePage === true))) throw new Error('the page reloaded');
});

test('a personal theme replaces the instance theme after signing in, custom CSS included', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  // No custom CSS of its own, so any --tdp-custom here leaked from the instance theme
  await saveTheme(user, markerTheme('personal', {}, ['custom']), true);
  const page = await openPage();
  await page.goto(BASE + '/auth');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance', custom: 'instance' }, 'sign-in page');
  await signInWithForm(page, USER);
  await expectParts(page, { vars: 'personal', custom: '' }, 'after signing in');
  // A full load, as Open WebUI's own sign-out does
  await page.evaluate(() => localStorage.removeItem('token'));
  await page.context().clearCookies();
  await page.goto(BASE + '/auth');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance', custom: 'instance' }, 'after signing out');
  const kept = await page.evaluate(() => !!localStorage.getItem('owui_tdp_personal_css'));
  if (!kept) throw new Error('this browser\'s copy of the personal theme was dropped on sign-out');
  await removePersonalTheme(user);
});

test('a personal theme survives a reload and Use instance theme removes it', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('personal', {}, ['custom']), true);
  const page = await openPage({ token: user });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'personal', custom: '' }, 'personal theme');
  await page.reload();
  await loaderReady(page);
  await expectParts(page, { vars: 'personal', custom: '' }, 'after a reload');
  await removePersonalTheme(user);
  // Pushed to the user's open page over the live connection
  await expectParts(page, { vars: 'instance', custom: 'instance' }, 'after Use instance theme');
});

test('a personal save before a page claims its stream still reaches it, and nothing is fetched twice', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await removePersonalTheme(user);
  // Held until the save below has landed, so the save reaches no stream
  let release;
  const held = new Promise((r) => { release = r; });
  const page = await openPage({ token: user });
  await page.route('**/events/bind', async (route) => { await held; await route.continue(); });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance' });
  await saveTheme(user, markerTheme('mine'), true);
  release();
  await expectParts(page, { vars: 'mine' }, 'the personal save made before the claim');

  // With nothing saved in between, the claim fetches nothing again
  const fresh = await openPage({ token: user });
  let reads = 0;
  fresh.on('request', (r) => { if (r.url().endsWith('/me/theme.css')) reads++; });
  const bound = fresh.waitForResponse((r) => r.url().endsWith('/events/bind'), { timeout: WAIT_MS });
  await fresh.goto(BASE + '/');
  await bound;
  await expectParts(fresh, { vars: 'mine' });
  await new Promise((r) => setTimeout(r, 1500));
  await removePersonalTheme(user);
  if (reads !== 1) throw new Error(`the personal theme was fetched ${reads} times on one load`);
});

// A proxy that compresses a response itself hands its ETag on as W/"..."
const THEME_ASSETS = ['/theme.css', '/state.json', '/me/theme.css', '/me/state.json'];
async function weakenThemeTags(page) {
  await page.route((url) => THEME_ASSETS.some((a) => url.pathname === ROUTE + a), async (route) => {
    const res = await route.fetch();
    const headers = res.headers();
    if (headers.etag) headers.etag = 'W/' + headers.etag;
    await route.fulfill({ response: res, headers });
  });
}

test('a weakened ETag still gets a 304, and a page holding one refetches nothing it already has', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await removePersonalTheme(admin);
  await saveTheme(user, markerTheme('mine'), true);
  try {
    for (const asset of THEME_ASSETS) {
      const auth = { Authorization: 'Bearer ' + user };
      const first = await fetch(BASE + ROUTE + asset, { headers: auth });
      const tag = first.headers.get('etag');
      if (!tag) throw new Error(asset + ' sent no ETag');
      const again = await fetch(BASE + ROUTE + asset, { headers: { ...auth, 'If-None-Match': 'W/' + tag } });
      if (again.status !== 304) throw new Error(`${asset} answered ${again.status} to W/${tag}`);
    }

    // The bind answer names the personal theme by its strong tags
    const mine = await openPage({ token: user });
    await weakenThemeTags(mine);
    let personalReads = 0;
    mine.on('request', (r) => { if (r.url().endsWith('/me/theme.css')) personalReads++; });
    const bound = mine.waitForResponse((r) => r.url().endsWith('/events/bind'), { timeout: WAIT_MS });
    await mine.goto(BASE + '/');
    await bound;
    await expectParts(mine, { vars: 'mine' });
    await new Promise((r) => setTimeout(r, 1500));
    if (personalReads !== 1) throw new Error(`the personal theme was fetched ${personalReads} times on one load`);

    // A save that changes only the gallery broadcasts the tags the page already holds
    const page = await openPage({ token: admin });
    await weakenThemeTags(page);
    await page.goto(BASE + '/');
    await loaderReady(page);
    await expectParts(page, { vars: 'instance' });
    await new Promise((r) => setTimeout(r, 1500));
    let reads = 0;
    page.on('request', (r) => { if (r.url().endsWith(ROUTE + '/theme.css')) reads++; });
    await saveTheme(admin, { ...markerTheme('instance'), library: JSON.stringify({ snapshots: [], saved: Date.now() }) });
    await new Promise((r) => setTimeout(r, 3000));
    if (reads) throw new Error(`a broadcast of the theme on screen refetched it ${reads} times`);
  } finally {
    await removePersonalTheme(user);
  }
});

// The designer asks in its own dialog: a browser can stop a page's native
// dialogs, and then confirm() answers no without showing anything
async function silenceNativeDialogs(page) {
  await page.evaluate(() => { window.confirm = () => false; });
}

async function answerAsk(page) {
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  await page.click('#ask-modal-confirm-btn');
}

test('Use instance theme works with the browser\'s dialogs turned off', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('personal', {}, ['custom']), true);
  const page = await openPage({ token: user });
  if (!COOKIE_SESSIONS) await page.context().addCookies([{ name: 'token', value: user, url: BASE }]);
  await page.goto(BASE + ROUTE + '?embed=settings&scope=me');
  await page.waitForSelector('#tdp-use-instance-btn', { state: 'visible', timeout: WAIT_MS });
  await silenceNativeDialogs(page);
  // Settled now, so a failure before it is awaited stays a failed test, not a crash
  const reloaded = page.waitForEvent('load', { timeout: WAIT_MS }).catch((e) => e);
  await page.click('#tdp-use-instance-btn');
  await answerAsk(page);
  const load = await reloaded;
  if (load instanceof Error) throw load;
  const app = await openPage({ token: user });
  await app.goto(BASE + '/');
  await loaderReady(app);
  await expectParts(app, { vars: 'instance', custom: 'instance' }, 'after Use instance theme');
});

test('Update All asks once and installs every update with the browser\'s dialogs turned off', async ({ admin }) => {
  const script = 'self.onmessage = function () {};';
  const old = (name) => ({ name, version: '1.0.0', updateUrl: 'https://example.test/' + name + '.json', ...JSON.parse(markerTheme(name).state) });
  const remote = (name) => ({ ...old(name), version: '2.0.0', ...Object.fromEntries(MODES.map((m) => [m, { ...JSON.parse(markerTheme(name).state)[m], canvasEnabled: true, canvasScript: script }])) });
  // Not a theme an earlier test left in use, which the update would ask about
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [old('first'), old('second')] }) }, admin);
  const page = await openDesigner(admin);
  await silenceNativeDialogs(page);
  // Without a manifest, each theme's own update address is asked
  await page.route('https://raw.githubusercontent.com/**', (r) => r.fulfill({ status: 404 }));
  await page.route('https://example.test/*.json', (r) => r.fulfill({
    contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(remote(r.request().url().match(/(\w+)\.json/)[1])),
  }));
  await page.click('#check-updates-btn');
  await page.click('#update-results-modal [data-action="apply-all-updates"]', { timeout: WAIT_MS });
  await answerAsk(page);
  const asked = await page.evaluate(() => document.getElementById('ask-modal').style.display);
  if (asked === 'flex') throw new Error('the designer asked again after the batch question');
  await waitFor('both themes updated', async () => {
    const res = await api('GET', ROUTE + '/library.json', undefined, admin);
    const snaps = (res.json && res.json.snapshots) || [];
    const versions = snaps.map((t) => t.version);
    return (versions.length === 2 && versions.every((v) => v === '2.0.0')) || versions;
  });
  await page.context().close();
});

test('Enable Auth Page Theming off keeps the sign-in page on Open WebUI\'s look', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  await setValves(admin, { enable_auth_page_theming: false });
  try {
    const page = await openPage();
    await page.goto(BASE + '/auth');
    await loaderReady(page);
    await expectParts(page, { vars: '', structural: '', gradient: '', custom: '' });
  } finally {
    await setValves(admin, {});
  }
});

test('opening the designer with Enable Auth Page Theming off keeps settings a newer version saved', async ({ admin }) => {
  const { css, state } = markerTheme('instance');
  const newer = { _palettes: ['#112233', '#445566'], _title: 'Mine', _schema: 3 };
  await saveTheme(admin, { css, state: JSON.stringify({ ...JSON.parse(state), ...newer }) });
  await setValves(admin, { enable_auth_page_theming: false });
  try {
    const page = await openDesigner(admin);
    await page.evaluate(() => document.getElementById('random-btn').click());
    const h = await page.evaluate(() => Number(document.getElementById('sl-h').value));
    await waitFor('the save', async () => (await savedState(admin)).dark.h === h || 'not saved');
    const saved = await savedState(admin);
    const kept = Object.fromEntries(Object.keys(newer).map((key) => [key, saved[key]]));
    if (JSON.stringify(kept) !== JSON.stringify(newer)) throw new Error('they were saved as ' + JSON.stringify(kept).slice(0, 300));
    if (saved.dark.themeShowAuth !== false) throw new Error('the theme was not opened with the setting off');
  } finally {
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('Surfaces glaze dialogs and a Settings dialog, but not a shared chat\'s messages or the full-screen Settings page', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const designer = await openDesigner(admin);
  await designer.evaluate(() => {
    document.getElementById('toggle-surfaces').click();
    ['surfaceMenuOpacity', 'surfaceDialogOpacity'].forEach((f) => { const s = document.getElementById('sl-' + f); s.value = '25'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
    ['surfaceMenuBlur', 'surfaceDialogBlur'].forEach((f) => { const s = document.getElementById('sl-' + f); s.value = '20'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
  });
  await waitFor('the glass saved', async () => (await savedState(admin)).dark?.surfaceDialogBlur === 20 || 'not yet');
  await designer.context().close();
  try {
    const now = Math.floor(Date.now() / 1000);
    const message = { id: 'm1', parentId: null, childrenIds: [], role: 'user', content: 'A shared message', timestamp: now };
    const made = await api('POST', '/api/v1/chats/new', { chat: { title: 'Shared', history: { messages: { m1: message }, currentId: 'm1' }, messages: [message] } }, admin);
    const shared = await api('POST', `/api/v1/chats/${made.json.id}/share`, undefined, admin);
    if (!shared.json || !shared.json.share_id) throw new Error('Could not share a chat: ' + shared.status);
    // A shared chat sits outside .app, in SvelteKit's page wrapper, which isn't an overlay
    const page = await openPage({ token: admin });
    await page.goto(`${BASE}/s/${shared.json.share_id}`);
    await loaderReady(page);
    await page.waitForSelector('.chat-user .rounded-3xl', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 1000));
    const bubble = await page.evaluate(() => getComputedStyle(document.querySelector('.chat-user .rounded-3xl')).backdropFilter);
    if (bubble !== 'none') throw new Error('the shared chat\'s message is glazed: ' + bubble);
    const app = await openPage({ token: admin });
    await app.goto(BASE + '/');
    await loaderReady(app);
    const glazed = () => app.evaluate(() => Array.from(document.querySelectorAll('body *')).some((e) => !e.closest('.app') && getComputedStyle(e).backdropFilter !== 'none'));
    await waitFor('a glazed Search dialog', async () => {
      if (!await app.$('.modal')) {
        await app.keyboard.press('Control+k');
        await new Promise((r) => setTimeout(r, 750));
      }
      return (await glazed()) || 'none glazed';
    });
    await app.keyboard.press('Escape');
    await waitFor('the Search dialog closed', async () => !await app.$('.modal') || 'still open');
    await openSettings(app);
    // Settings as a full-screen page takes the page look, not a dialog's
    if (await app.$('.modal:has(> div > #settings-tabs-container)')) {
      await new Promise((r) => setTimeout(r, 1000));
      if (await glazed()) throw new Error('the full-screen Settings page is glazed like a dialog');
    } else {
      await waitFor('a glazed Settings window', async () => (await glazed()) || 'none glazed');
    }
  } finally {
    await setValves(admin, {});
  }
});

test('a Canvas FX animation runs on app pages and not where it\'s hidden', async ({ admin }) => {
  const theme = markerTheme('instance', {
    canvasEnabled: true,
    canvasScript: 'self.onmessage = function () {};',
    canvasShowAuth: false,
  });
  await saveTheme(admin, theme);
  const app = await openPage({ token: admin });
  await app.goto(BASE + '/');
  await loaderReady(app);
  await waitFor('canvas on the app page', async () => !!(await app.$('#owui-theme-canvas-bg')) || 'missing');
  const auth = await openPage();
  await auth.goto(BASE + '/auth');
  await loaderReady(auth);
  await expectParts(auth, { vars: 'instance' }, 'sign-in page');
  await new Promise((r) => setTimeout(r, 1500));
  if (await auth.$('#owui-theme-canvas-bg')) throw new Error('the canvas runs on the sign-in page');
});

test('a designer embedded in a page that runs its Canvas FX script doesn\'t run it a second time', async ({ admin }) => {
  const first = 'self.onmessage = function () {};';
  const other = 'self.onmessage = function () { /* another */ };';
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: first }));
  const app = await openPage({ token: admin });
  // The frame is opened by its cookie, which the app only gets with its first answer
  if (!COOKIE_SESSIONS) await app.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await app.route(/^https:\/\/fonts\./, (route) => route.abort());  // the designer waits for these
  await app.goto(BASE + '/');
  await loaderReady(app);
  await waitFor('canvas on the app page', async () => !!(await app.$('#owui-theme-canvas-bg')) || 'missing');
  // The frame Settings' Themes tab shows it in
  await app.evaluate((src) => {
    const f = document.createElement('iframe');
    f.id = 'tdp-test-embed';
    f.src = src;
    document.body.appendChild(f);
  }, ROUTE + '?embed=settings');
  const designer = async () => {
    const f = app.frames().find((x) => x.url().includes('embed=settings'));
    return f ? f.evaluate(() => document.getElementById('theme-designer-container') ? !!document.getElementById('owui-theme-canvas-bg') : 'loading').catch(() => 'loading') : 'loading';
  };
  await waitFor('the designer loaded', async () => (await designer()) !== 'loading' || 'loading');
  await new Promise((r) => setTimeout(r, 1500));
  if (await designer()) throw new Error('the designer runs the script the page behind it already runs');
  // The page moves to another script while the designer still shows the first
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: other }));
  await waitFor('the designer drawing the script the page no longer runs', async () => (await designer()) === true || 'not drawn');
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: first }));
  await waitFor('the designer leaving it to the page again', async () => (await designer()) === false || 'still drawn');
  if (app.errors.length) throw new Error('page errors: ' + app.errors.join(' | '));
});

test('the AI Consultant asks the model chosen from the list in its setting, else the System Model', async ({ admin }) => {
  // A pipe is a model of its own: this one answers every prompt with a theme
  const STUB = 'tdp_consult_stub';
  const content = [
    'class Pipe:',
    '    def pipe(self, body: dict) -> str:',
    '        return \'{"hue": 25, "chroma": 18, "lightness": 14, "gradient": false, "name": "Stub Copper"}\'',
  ].join('\n');
  const made = await api('POST', '/api/v1/functions/create', { id: STUB, name: 'Consult stub', content, meta: { description: 'End-to-end tests' } }, admin);
  if (made.status !== 200) throw new Error('Could not add the stub model: ' + JSON.stringify(made.json));
  const fn = await api('GET', `/api/v1/functions/id/${STUB}`, undefined, admin);
  if (!fn.json.is_active) await api('POST', `/api/v1/functions/id/${STUB}/toggle`, undefined, admin);
  // Open WebUI's model list, which a page refreshes as it loads
  const listed = await api('GET', '/api/models', undefined, admin);
  if (!(listed.json?.data || []).some((m) => m.id === STUB)) throw new Error('the stub model isn\'t listed');
  const base = '/api/v1/system_model/config';
  const before = (await api('GET', base, undefined, admin)).json;
  try {
    // Parameters too, which go through the System Model's own helper
    const set = await api('POST', base + '/update', { ...before, SYSTEM_MODEL: STUB, SYSTEM_MODEL_PARAMS: { temperature: 0.2 } }, admin);
    if (set.status !== 200) throw new Error('Could not set the model: ' + JSON.stringify(set.json));
    await setValves(admin, { ai_consultant_model: '' });
    const res = await api('POST', ROUTE + '/consult', { description: 'warm copper' }, admin);
    if (res.status !== 200) throw new Error('the consultant answered ' + res.status + ': ' + JSON.stringify(res.json));
    if (res.json.model !== STUB || res.json.hue !== 25 || res.json.name !== 'Stub Copper') throw new Error('the consultant gave ' + JSON.stringify(res.json));
    // The list, as Open WebUI's settings get it
    const offered = async () => {
      const spec = await api('GET', `/api/v1/functions/id/${FUNCTION_ID}/valves/spec`, undefined, admin);
      const input = spec.json?.properties?.ai_consultant_model?.input;
      if (input?.type !== 'select' || !Array.isArray(input.options)) throw new Error('no list to choose from: ' + JSON.stringify(input));
      return input.options;
    };
    const label = (options, value) => options.find((o) => o.value === value)?.label;
    let options = await offered();
    if (label(options, STUB) !== `Consult stub (${STUB})`) throw new Error('the model isn\'t offered: ' + JSON.stringify(options));
    // Chosen, while the System Model is gone
    await api('POST', base + '/update', { ...before, SYSTEM_MODEL: '', SYSTEM_MODEL_EXTERNAL: '' }, admin);
    await setValves(admin, { ai_consultant_model: STUB });
    await new Promise((r) => setTimeout(r, 3100)); // one question every three seconds
    const chosen = await api('POST', ROUTE + '/consult', { description: 'warm copper' }, admin);
    if (chosen.json?.model !== STUB) throw new Error('the chosen model wasn\'t asked: ' + chosen.status + ' ' + JSON.stringify(chosen.json));
    // One that is gone still shows as the choice
    await setValves(admin, { ai_consultant_model: 'a-model-that-is-gone' });
    // Open WebUI answers before the function has the new setting
    for (const start = Date.now(); Date.now() - start < 5000; await new Promise((r) => setTimeout(r, 100))) {
      options = await offered();
      if (label(options, 'a-model-that-is-gone')) break;
    }
    if (label(options, 'a-model-that-is-gone') !== 'a-model-that-is-gone (not available)') throw new Error('the choice went missing: ' + JSON.stringify(options));
    if (!label(options, STUB)) throw new Error('the other models went missing: ' + JSON.stringify(options));
  } finally {
    await api('POST', base + '/update', before, admin);
    await api('DELETE', `/api/v1/functions/id/${STUB}/delete`, undefined, admin);
    await setValves(admin, {});
  }
});

test('a Canvas FX cleanup that throws still lets the rest of the teardown run', async ({ admin }) => {
  // `document` sends the script to the main thread, where it can reach the cleanup list
  const script = [
    'void document;',
    'window.owuiCanvasCleanups.push(function () { throw new Error("cleanup throws"); });',
    'window.owuiCanvasCleanups.push(function () { window.__tdpLaterCleanupRan = true; });',
    'self.onmessage = function () {};',
  ].join('\n');
  await saveTheme(admin, markerTheme('fallback', { canvasEnabled: true, canvasScript: script }));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await waitFor('the main-thread script running', () => page.evaluate(() =>
    !!document.getElementById('owui-canvas-script-runner') && typeof window.__owuiFbHandler === 'function' || 'not running'));
  await saveTheme(admin, markerTheme('plain', { canvasEnabled: false }));
  await expectParts(page, { vars: 'plain' }, 'the new theme');
  await waitFor('the teardown', () => page.evaluate(() => {
    const left = ['owui-theme-canvas-bg', 'owui-canvas-script-runner', 'owui-theme-bg-color'].filter((id) => document.getElementById(id));
    const out = { laterCleanupRan: window.__tdpLaterCleanupRan === true, left, handlerKept: '__owuiFbHandler' in window };
    return out.laterCleanupRan && !left.length && !out.handlerKept ? true : out;
  }));
});

test('Canvas FX follows the valve in a browser that opened a designer while it was off', async ({ admin, user }) => {
  const fx = { canvasEnabled: true, canvasScript: 'self.onmessage = function () {};' };
  const canvasUp = (page) => async () => !!(await page.$('#owui-theme-canvas-bg')) || 'missing';
  const designers = [
    { name: 'instance', token: admin, url: ROUTE, state: ROUTE + '/state.json' },
    { name: 'personal', token: user, url: ROUTE + '?scope=me', state: ROUTE + '/me/state.json' },
  ];
  let app;
  try {
    for (const d of designers) {
      await removePersonalTheme(admin);
      await removePersonalTheme(user);
      await saveTheme(admin, markerTheme('instance', d.name === 'instance' ? fx : {}));
      if (d.name === 'personal') await saveTheme(user, markerTheme('personal', fx), true);
      await setValves(admin, { enable_canvas_fx: false });
      const designer = await openPage({ token: d.token });
      if (!COOKIE_SESSIONS) await designer.context().addCookies([{ name: 'token', value: d.token, url: BASE }]);
      await designer.goto(BASE + d.url);
      await designer.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
      // Let it settle: it saves the theme it opened with
      await new Promise((r) => setTimeout(r, 2500));
      await setValves(admin, { enable_canvas_fx: true });
      // Same browser, without opening the designer again
      app = await designer.context().newPage();
      await designer.close();
      await app.goto(BASE + '/');
      await loaderReady(app);
      await waitFor(`the canvas on the app page after the ${d.name} designer`, canvasUp(app));
      // The designer must not have saved the theme with its animation off
      await waitFor(`Canvas FX on in the saved ${d.name} theme`, async () => {
        const res = await fetch(BASE + d.state, { headers: { Authorization: 'Bearer ' + d.token }, cache: 'no-store' });
        const saved = await res.json();
        return MODES.every((m) => saved[m].canvasEnabled && saved[m].canvasScript) || saved.dark;
      });
    }
    // This browser's copy of the personal theme still carries the script. Signed
    // out with the valve off, then signing in without a page load must not run it.
    // Its pages re-add the token on load, so a signed-out page gets the copy
    const copy = await app.evaluate(() => Object.fromEntries(['owui_tdp_personal_css', 'owui_tdp_personal_state', 'owui_tdp_personal_uid']
      .map((k) => [k, localStorage.getItem(k)])));
    if (!copy.owui_tdp_personal_state || !copy.owui_tdp_personal_state.includes('canvasScript')) throw new Error('no copy of the personal theme with its script');
    await setValves(admin, { enable_canvas_fx: false });
    app = await openPage();
    await app.goto(BASE + '/auth');
    await app.evaluate((c) => Object.entries(c).forEach(([k, v]) => localStorage.setItem(k, v)), copy);
    await app.reload();
    await loaderReady(app);
    await new Promise((r) => setTimeout(r, 1500));
    await app.evaluate(() => {
      window.tdpCanvasSeen = false;
      new MutationObserver(() => {
        if (document.getElementById('owui-theme-canvas-bg')) window.tdpCanvasSeen = true;
      }).observe(document.documentElement, { childList: true, subtree: true });
    });
    await signInWithForm(app, USER);
    await new Promise((r) => setTimeout(r, 2000));
    if (await app.evaluate(() => window.tdpCanvasSeen)) throw new Error('the switched-off personal script ran after signing in');
  } finally {
    await setValves(admin, {});
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a Canvas FX animation draws no frames while the page gets none', async ({ admin }) => {
  // Counts its frames and reports them, and any message it shouldn't see, to the page
  const script = [
    'var frames = 0, channel = new BroadcastChannel("tdp-frames");',
    'function tick() { frames++; requestAnimationFrame(tick); }',
    'self.onmessage = function (e) {',
    '  if (e.data && e.data.type === "init") requestAnimationFrame(tick);',
    '  if (e.data && e.data.type === "owui-hold-frames") channel.postMessage("seen");',
    '};',
    'setInterval(function () { channel.postMessage(frames); }, 100);',
  ].join('\n');
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script }));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await page.evaluate(() => {
    window.tdpFrames = 0;
    window.tdpSeen = false;
    new BroadcastChannel('tdp-frames').onmessage = (e) => {
      if (e.data === 'seen') window.tdpSeen = true;
      else window.tdpFrames = e.data;
    };
  });
  const frames = () => page.evaluate(() => window.tdpFrames);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // A hidden tab, and a window covered by another app: Firefox calls the
  // second visible, but the page gets no frames until it's uncovered
  const ways = {
    hidden: (on) => page.evaluate((h) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange'));
    }, on),
    covered: (on) => page.evaluate((c) => {
      if (c) {
        window.tdpHeldFrames = [];
        window.tdpRaf = window.requestAnimationFrame;
        window.requestAnimationFrame = (cb) => { window.tdpHeldFrames.push(cb); return 0; };
      } else {
        window.requestAnimationFrame = window.tdpRaf;
        window.tdpHeldFrames.forEach((cb) => window.requestAnimationFrame(cb));
      }
    }, on),
  };
  for (const [way, set] of Object.entries(ways)) {
    const before = await frames();
    await waitFor(`frames on screen, before ${way}`, async () => (await frames()) > before + 10 || await frames());
    await set(true);
    await wait(1000);
    const heldAt = await frames();
    await wait(1500);
    const drawn = (await frames()) - heldAt;
    if (drawn > 0) throw new Error(`the script drew ${drawn} frames while the page was ${way}`);
    await set(false);
    await waitFor(`frames again once no longer ${way}`, async () => (await frames()) > heldAt + 10 || await frames());
  }
  if (await page.evaluate(() => window.tdpSeen)) throw new Error('the script received the message that holds its frames');
});

// Counts the layout reads and timer callbacks the bootloader makes on a page,
// leaving out the two that run while an animation draws: the loop that hands
// the worker its input each frame, and the check that holds its frames
async function countBootloaderWork(page) {
  await page.context().addInitScript(() => {
    const ours = () => /\/static\/loader\.js/.test(new Error().stack || '');
    const work = window.tdpWork = { rects: 0, timers: 0, lastRoute: 0 };
    // The bootloader looks at the page again for 10s after each of these
    ['owui-tdp-route', 'popstate'].forEach((e) => window.addEventListener(e, () => { work.lastRoute = performance.now(); }));
    const rect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      if (ours()) work.rects++;
      return rect.apply(this, arguments);
    };
    ['setTimeout', 'setInterval', 'requestAnimationFrame'].forEach((name) => {
      const original = window[name];
      window[name] = function (fn, ...rest) {
        if (typeof fn === 'function' && ours() && !['_sendInput', '_syncFrames'].includes(fn.name)) {
          const run = fn;
          fn = function () { work.timers++; return run.apply(this, arguments); };
        }
        return original.call(window, fn, ...rest);
      };
    });
  });
}

// A Canvas FX script that hands the page every message it gets
// Naming "context" turns on the chat context channel
const RELAY_SCRIPT = 'var relay = new BroadcastChannel("tdp-relay"), READS = ["context"];\n' +
  'self.onmessage = function (e) { if (e.data && e.data.type) relay.postMessage(JSON.parse(JSON.stringify(e.data, function (k, v) { return k === "canvas" ? undefined : v; }))); };';

async function listenToRelay(page) {
  await page.evaluate(() => {
    window.tdpRelay = [];
    new BroadcastChannel('tdp-relay').onmessage = (e) => window.tdpRelay.push({ at: performance.now(), ...e.data });
  });
}

function lastRelayed(page, type) {
  return page.evaluate((t) => {
    const all = window.tdpRelay.filter((m) => m.type === t);
    return all.length ? all[all.length - 1] : null;
  }, type);
}

async function makeChat(admin, title, count) {
  const now = Math.floor(Date.now() / 1000);
  const messages = {};
  const ids = [];
  for (let i = 0; i < count; i++) {
    const id = `${title}-${i}`;
    const role = i % 2 ? 'assistant' : 'user';
    messages[id] = { id, parentId: ids[i - 1] || null, childrenIds: [], role, content: `${role} message ${i} of ${title}`, timestamp: now, ...(role === 'assistant' ? { model: 'none', done: true } : {}) };
    if (i) messages[ids[i - 1]].childrenIds.push(id);
    ids.push(id);
  }
  const made = await api('POST', '/api/v1/chats/new', { chat: { title, history: { messages, currentId: ids[ids.length - 1] }, messages: ids.map((id) => messages[id]) } }, admin);
  if (!made.json || !made.json.id) throw new Error('Could not make a chat: ' + made.status);
  return made.json.id;
}

test('a running Canvas FX reads no layout and runs no timers while a page sits idle', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: 'self.onmessage = function () {};' }));
  const chat = await makeChat(admin, 'idle', 2);
  const pages = [];
  // Open WebUI sends /workspace on to /workspace/models once its API calls finish
  for (const [where, final] of [['/c/' + chat, '/c/' + chat], ['/workspace', '/workspace/models']]) {
    const page = await openPage({ token: admin });
    await countBootloaderWork(page);
    await page.goto(BASE + where);
    pages.push({ where, final, page });
  }
  for (const { where, final, page } of pages) {
    await loaderReady(page);
    await waitFor(`the canvas on ${where}`, async () => !!(await page.$('#owui-theme-canvas-bg')) || 'missing');
    await page.waitForURL((url) => url.pathname === final, { timeout: WAIT_MS });
  }
  const read = () => Promise.all(pages.map(({ page }) => page.evaluate(() => ({ ...window.tdpWork, now: performance.now() }))));
  // A quiet 5s that starts 11s after the last route change on both pages and
  // has none in it
  let before, after;
  for (let tries = 0; ; tries++) {
    if (tries === 5) throw new Error('the pages kept changing route: ' + JSON.stringify(after));
    before = await read();
    const wait = Math.max(0, ...before.map((w) => w.lastRoute + 11000 - w.now));
    if (wait) { await new Promise((r) => setTimeout(r, wait)); continue; }
    await new Promise((r) => setTimeout(r, 5000));
    after = await read();
    if (after.every((w, i) => w.lastRoute === before[i].lastRoute)) break;
  }
  const busy = pages.map(({ where }, i) => ({ where, rects: after[i].rects - before[i].rects, timers: after[i].timers - before[i].timers }))
    .filter((w) => w.rects || w.timers);
  if (busy.length) throw new Error('the bootloader worked on an idle page in 5s: ' + JSON.stringify(busy));
});

test('the calm column follows the sidebar and Widescreen Mode', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: RELAY_SCRIPT }));
  const chat = await makeChat(admin, 'column', 2);
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/c/' + chat);
  await loaderReady(page);
  await listenToRelay(page);
  await page.waitForSelector('#message-input-container', { timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 1500));
  const column = async () => {
    const m = await lastRelayed(page, 'layout');
    return m && m.column;
  };
  const measured = () => page.evaluate(() => {
    const r = document.getElementById('message-input-container').getBoundingClientRect();
    const p = document.getElementById('chat-container').getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), left: Math.max(0, Math.round(p.left)) };
  });
  // Each toggle must reach the script well inside the second a poll would take
  const delays = [];
  for (let i = 0; i < 3; i++) {
    const was = await measured();
    const start = await page.evaluate(() => performance.now());
    await page.keyboard.press('Control+Shift+KeyS');
    await waitFor(`the sidebar toggle ${i + 1} moving the chat`, async () => {
      const now = await measured();
      return now.left !== was.left || now;
    });
    await waitFor(`the column after sidebar toggle ${i + 1}`, async () => {
      const [c, now] = [await column(), await measured()];
      return !!c && Math.abs(c.left - now.left) < 3 && Math.abs(c.x - now.x) < 3 || { column: c, page: now };
    });
    const first = await page.evaluate((t) => {
      const m = window.tdpRelay.find((x) => x.type === 'layout' && x.at > t);
      return m ? Math.round(m.at - t) : null;
    }, start);
    delays.push(first);
    await new Promise((r) => setTimeout(r, 400));
  }
  if (delays.some((d) => d === null || d > 300)) throw new Error('the column reached the script late after a sidebar toggle (ms): ' + JSON.stringify(delays));
  // Widescreen Mode widens the input pill with nothing else moving, in a
  // window wide enough that the column isn't narrowed to leave margins
  await page.setViewportSize({ width: 1920, height: 1000 });
  await waitFor('the column in a wider window', async () => {
    const [c, now] = [await column(), await measured()];
    return !!c && Math.abs(c.x - now.x) < 3 || { column: c, page: now };
  });
  await expectColumnFollowsWidescreen(page, column);
});

// Flips Widescreen Mode in Settings and back, which is saved to the account,
// and expects the column's width to follow each time
async function expectColumnFollowsWidescreen(page, column) {
  const widthBefore = (await column()).width;
  const panel = await openInterfaceSettings(page);
  const toggle = page.locator(`${panel} button[aria-labelledby="widescreen-mode-label"]`);
  await toggle.waitFor({ timeout: WAIT_MS });
  for (const step of ['on', 'back']) {
    const was = (await column()).width;
    await toggle.click();
    await waitFor(`the column after Widescreen Mode ${step}`, async () => {
      const c = await column();
      return Math.abs(c.width - was) > 3 || c;
    }, 3000);
  }
  if (Math.abs((await column()).width - widthBefore) > 3) throw new Error('Widescreen Mode twice left the column a different width');
}

test('the calm column follows the input that a temporary chat\'s first message moves', async ({ admin }) => {
  await addPipeModel(admin);
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: RELAY_SCRIPT }));
  const page = await openPage({ token: admin });
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto(BASE + '/?temporary-chat=true&models=' + BG_MODEL);
  await loaderReady(page);
  await listenToRelay(page);
  const input = page.locator('#chat-input');
  await input.waitFor({ timeout: WAIT_MS });
  // Past the route checks after a page load, and the address won't change
  await new Promise((r) => setTimeout(r, 11000));
  const placeholderPill = await page.evaluateHandle(() => document.getElementById('message-input-container'));
  await input.focus();
  await page.keyboard.type('hello');
  const typed = await input.textContent();
  if (typed !== 'hello') throw new Error('the message never reached #chat-input: ' + JSON.stringify(typed));
  await page.keyboard.press('Enter');
  // The pill under the chat replaces the one in the middle of the page
  await waitFor('the input under the chat', () => page.evaluate((old) => {
    const now = document.getElementById('message-input-container');
    return (!!now && now !== old && !!document.getElementById('messages-container')) || { pill: !!now, replaced: now !== old, chat: !!document.getElementById('messages-container'), input: (document.getElementById('chat-input') || {}).textContent };
  }, placeholderPill));
  if (new URL(page.url()).pathname !== '/') throw new Error('the temporary chat got an address: ' + page.url());
  await new Promise((r) => setTimeout(r, 1000));
  const column = async () => {
    const m = await lastRelayed(page, 'layout');
    return m && m.column;
  };
  await expectColumnFollowsWidescreen(page, column);
});

test('a mode switch in Settings repaints through window.applyTheme', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance' });
  if (await page.evaluate(() => typeof window.applyTheme) !== 'function') throw new Error('no window.applyTheme for Open WebUI to call');
  const mode = () => page.evaluate(() => ({ attr: document.documentElement.getAttribute('data-theme'), cls: ['dark', 'light'].filter((c) => document.documentElement.classList.contains(c)).join() }));
  // Open WebUI's own Theme setting
  await openSettings(page);
  // Its aria-label, or on the full-screen Settings page its row's label
  const theme = page.getByLabel('Theme', { exact: true });
  await theme.selectOption('dark');
  await waitFor('Dark from Settings', async () => { const m = await mode(); return (m.attr === 'dark' && m.cls === 'dark') || m; });
  await theme.selectOption('light');
  await waitFor('Light from Settings', async () => { const m = await mode(); return (m.attr === 'light' && m.cls === 'light') || m; });
  // The hook alone repaints: nothing else on the page changes here
  await page.keyboard.press('Escape');
  await page.evaluate(() => { localStorage.setItem('theme', 'dark'); window.applyTheme(); });
  await waitFor('Dark from the hook', async () => { const m = await mode(); return (m.attr === 'dark' && m.cls === 'dark') || m; }, 1000);
  // Another tab's switch
  const other = await page.context().newPage();
  await other.goto(BASE + '/');
  await loaderReady(other);
  await other.evaluate(() => localStorage.setItem('theme', 'light'));
  await waitFor('Light from another tab', async () => { const m = await mode(); return (m.attr === 'light' && m.cls === 'light') || m; });
  // A class written over the mode by some other script is put back
  await page.evaluate(() => { document.documentElement.classList.remove('light'); document.documentElement.classList.add('dark'); });
  await waitFor('the mode put back', async () => { const m = await mode(); return (m.attr === 'light' && m.cls === 'light') || m; }, 1000);
});

test('Canvas FX counts a chat\'s messages, not the edit box open on one, and follows the chat in view', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: RELAY_SCRIPT }));
  const first = await makeChat(admin, 'two', 2);
  const second = await makeChat(admin, 'four', 4);
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/c/' + first);
  await loaderReady(page);
  await listenToRelay(page);
  const count = async (n, what, timeout) => waitFor(what, async () => {
    const m = await lastRelayed(page, 'context');
    return (m && m.messages === n) || (m && m.messages);
  }, timeout);
  await count(2, 'two messages');
  await page.evaluate(() => document.querySelector('#messages-container .user-message button[aria-label="Edit"]').click());
  await page.waitForSelector('[id^="message-edit-"]', { timeout: WAIT_MS });
  // Past the 2s the scan waits after a change
  await new Promise((r) => setTimeout(r, 3000));
  const during = await lastRelayed(page, 'context');
  if (during.messages !== 2) throw new Error(`an open edit box counted as a message: ${during.messages}`);
  await page.keyboard.press('Escape');
  // Through the sidebar's links, which Open WebUI's router follows without a page load
  const follow = (href) => page.evaluate((h) => document.querySelector(`a[href="${h}"]`).click(), href);
  await follow('/c/' + second);
  await count(4, 'four messages in the other chat');
  await follow('/');
  await count(0, 'no messages in a new chat');
  await follow('/c/' + first);
  await count(2, 'two messages back in the first chat');
});

// Counts what Open WebUI's socket sends, and hands it a frame as if the
// server had sent it
async function recordSocket(page) {
  await page.context().addInitScript(() => {
    window.tdpSocket = { ws: null, sends: 0 };
    const send = WebSocket.prototype.send;
    WebSocket.prototype.send = function () {
      window.tdpSocket.ws = this;
      window.tdpSocket.sends++;
      return send.apply(this, arguments);
    };
  });
}

function receiveFrame(page, payload) {
  return page.evaluate((p) => {
    window.tdpSocket.ws.dispatchEvent(new MessageEvent('message', { data: '42' + JSON.stringify(['events', p]) }));
  }, payload);
}

function usageFrame(chat, message, total) {
  return { chat_id: chat, message_id: message, data: { type: 'chat:completion', data: { usage: { prompt_tokens: total - 1, completion_tokens: 1, total_tokens: total } } } };
}

testInChrome('Canvas FX gets exact token counts from the socket after a warm-cache reload, for the chat in view only', async ({ admin }) => {
  const me = (await api('GET', '/api/v1/auths/', undefined, admin)).json.id;
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: RELAY_SCRIPT }));
  const first = await makeChat(admin, 'usage-a', 2);
  const second = await makeChat(admin, 'usage-b', 2);
  const page = await openPage({ token: admin });
  await recordSocket(page);
  await page.goto(BASE + '/c/' + first);
  await loaderReady(page);
  // The SvelteKit chunks now come from the cache, and a slow answer for
  // loader.js (no-cache, so always asked for) lets Open WebUI build its
  // socket first. A local server answers too fast to show it.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/static/loader.js*' }] });
  cdp.on('Fetch.requestPaused', (e) => setTimeout(() => cdp.send('Fetch.continueRequest', { requestId: e.requestId }).catch(() => {}), 1000));
  await page.reload();
  await loaderReady(page);
  await listenToRelay(page);
  const sends = await page.evaluate(() => window.tdpSocket.sends);
  // Opening another chat makes Open WebUI's socket send (leave, then join)
  await page.waitForSelector(`a[href="/c/${second}"]`, { state: 'attached', timeout: WAIT_MS });
  await page.evaluate((h) => document.querySelector(`a[href="${h}"]`).click(), '/c/' + second);
  await waitFor('the socket to send', async () => (await page.evaluate(() => window.tdpSocket.sends)) > sends || 'no send');
  await cdp.send('Fetch.disable');
  await receiveFrame(page, usageFrame(first, 'usage-a-1', 111));
  await receiveFrame(page, usageFrame(second, 'usage-b-1', 42));
  const exact = () => page.evaluate(() => window.tdpRelay.filter((m) => m.exactTokens != null).map((m) => m.exactTokens));
  await waitFor('the exact count of the chat in view', async () => { const e = await exact(); return e.includes(42) || e; });
  await new Promise((r) => setTimeout(r, 500));
  const got = await exact();
  if (got.length !== 1) throw new Error('another chat\'s usage reached the canvas: ' + JSON.stringify(got));
  // Open WebUI still handles what its socket gets, and the socket is up
  await receiveFrame(page, { chat_id: second, message_id: 'usage-b-1', data: { type: 'chat:title', data: 'Renamed by its socket' } });
  await waitFor('Open WebUI to rename the chat', async () => (await page.title()).includes('Renamed by its socket') || await page.title());
  // The copy the chat's room sends this user's other tabs, which Open WebUI drops too
  await receiveFrame(page, { ...usageFrame(second, 'usage-b-1', 7), user_id: me, shared: true });
  // A chat started from / has its id only after the first frames of its reply
  // arrive; Open WebUI matches them by a message on the page
  await page.evaluate(() => document.querySelector('a[href="/"]').click());
  await page.waitForURL((u) => u.pathname === '/', { timeout: WAIT_MS });
  await page.evaluate(() => { const m = document.createElement('div'); m.id = 'message-new-1'; document.body.append(m); });
  await receiveFrame(page, usageFrame('new-chat', 'new-1', 55));
  await receiveFrame(page, usageFrame(first, 'usage-a-0', 99));
  await waitFor('the exact count of the new chat', async () => { const e = await exact(); return e.includes(55) || e; });
  await new Promise((r) => setTimeout(r, 500));
  const all = await exact();
  if (JSON.stringify(all) !== '[42,55]') throw new Error('expected the exact counts [42,55], got ' + JSON.stringify(all));
  const open = await page.evaluate(() => window.tdpSocket.ws.readyState);
  if (open !== 1) throw new Error('Open WebUI\'s socket is no longer open: ' + open);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join('; '));
});

test('Canvas FX counts the first message of a temporary chat started long after the page loaded', async ({ admin }) => {
  await addPipeModel(admin);
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: RELAY_SCRIPT }));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/?temporary-chat=true&models=' + BG_MODEL);
  await loaderReady(page);
  await listenToRelay(page);
  const input = page.locator('#chat-input');
  await input.waitFor({ timeout: WAIT_MS });
  // Past the route checks after a page load, and the address won't change
  await new Promise((r) => setTimeout(r, 11000));
  // Over the What's New window, when it shows
  await input.focus();
  await page.keyboard.type('hello');
  await page.keyboard.press('Enter');
  await waitFor('the temporary chat\'s messages', async () => {
    const m = await lastRelayed(page, 'context');
    return (m && m.messages > 0) || (m && m.messages);
  });
  if (new URL(page.url()).pathname !== '/') throw new Error('the temporary chat got an address: ' + page.url());
});

const ACTIVITY_SCRIPT = RELAY_SCRIPT.replace('["context"]', '["activity"]');
// What the animation was told, one text for each state: "writing 12/12"
const activityOf = (page) => page.evaluate(() => window.tdpRelay.filter((m) => m.type === 'activity')
  .map((m) => m.state + (m.chars || m.total ? ` ${m.chars}/${m.total}` : '') + (m.ended ? ` ${m.ended}` : '')));

test('an animation is told what the AI does in the chat on screen, and never what it says', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: ACTIVITY_SCRIPT }));
  try {
    const first = await makeChat(admin, 'acts-a', 2), second = await makeChat(admin, 'acts-b', 2);
    const page = await openPage({ token: admin });
    await recordSocket(page);
    await page.goto(BASE + '/c/' + first);
    await loaderReady(page);
    await listenToRelay(page);
    // A chat opened while the page still loads can be taken back by Open WebUI
    const shows = (chat) => page.waitForSelector(`#message-${chat}-1`, { timeout: WAIT_MS });
    await shows('acts-a');
    await pause(1000);
    // Its socket sends as another chat opens, which is how it is found
    const sends = await page.evaluate(() => window.tdpSocket.sends);
    await page.waitForSelector(`a[href="/c/${second}"]`, { state: 'attached', timeout: WAIT_MS });
    await page.evaluate((h) => document.querySelector(`a[href="${h}"]`).click(), '/c/' + second);
    await waitFor('the socket to send', async () => (await page.evaluate(() => window.tdpSocket.sends)) > sends || 'no send');
    await shows('acts-b');
    const says = (message, type, data, chat = second) => receiveFrame(page, { chat_id: chat, message_id: message, data: { type, data } });
    const event = (message, type, more) => says(message, 'response:completion', { type, ...more });
    const told = async (what, wanted) => {
      await waitFor(what, async () => JSON.stringify(await activityOf(page)) === JSON.stringify(wanted) || await activityOf(page));
      await pause(300);
      const all = await activityOf(page);
      if (JSON.stringify(all) !== JSON.stringify(wanted)) throw new Error(`${what}: ${JSON.stringify(all)}`);
      await page.evaluate(() => { window.tdpRelay.length = 0; });
    };

    await says('m1', 'chat:active', { active: true });
    await says('m0', 'chat:active', { active: true }, first);  // not the chat on screen
    await says('m1', 'status', { description: 'Searching', done: false });
    await says('m1', 'status', { description: 'Searched', done: true });
    await event('m1', 'response.output_item.added', { item: { type: 'reasoning' } });
    await event('m1', 'response.reasoning_text.delta', { delta: 'a secret thought' });
    await event('m1', 'response.output_text.delta', { delta: 'Hello ' });
    await told('a reply that searches, thinks and writes', ['waiting', 'working', 'waiting', 'thinking', 'writing 6/6']);
    await event('m1', 'response.output_text.delta', { delta: 'secret ' });
    await event('m1', 'response.output_text.delta', { delta: 'words' });
    await told('words that come at once, in one message', ['writing 12/18']);
    // A second model still writes when the first is done
    await event('m2', 'response.output_text.delta', { delta: 'Hi' });
    await says('m1', 'chat:completion', { done: true });
    await says('m1', 'status', { description: 'Late', done: false });
    await told('one of two replies done', ['writing 2/20']);
    await says('m2', 'chat:runs:cancel', {});
    await told('a stopped reply', ['idle 0/20 stopped']);
    await says('m3', 'chat:active', { active: true });
    await says('m3', 'chat:message:error', { error: { content: 'No' } });
    await told('a reply that fails', ['waiting', 'idle error']);
    // Leaving the chat ends it here
    await says('m4', 'chat:active', { active: true });
    await page.evaluate((h) => document.querySelector(`a[href="${h}"]`).click(), '/c/' + first);
    await told('a chat that was left', ['waiting', 'idle']);
    const texts = await page.evaluate(() => JSON.stringify(window.tdpRelay));
    if (/secret|Hello/.test(texts)) throw new Error('the animation got words of the chat: ' + texts);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join('; '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an animation follows a real reply from the question to its end', async ({ admin }) => {
  await addPipeModel(admin);
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: ACTIVITY_SCRIPT }));
  try {
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/?models=' + BG_MODEL);
    await loaderReady(page);
    await listenToRelay(page);
    await page.locator('#chat-input').waitFor({ timeout: WAIT_MS });
    await page.locator('#chat-input').focus();
    await page.keyboard.type('hello');
    await page.keyboard.press('Enter');
    await waitFor('the reply\'s end', async () => (await activityOf(page)).some((one) => / done$/.test(one)) || await activityOf(page));
    const all = await activityOf(page);
    if (all[0] !== 'waiting' || !all.some((one) => /^writing/.test(one)) || !/^idle/.test(all[all.length - 1])) throw new Error(JSON.stringify(all));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('Play a Reply shows an animation every state, and is there only for one that reacts to the AI', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: ACTIVITY_SCRIPT }));
  try {
    const page = await openDesigner(admin);
    await page.click('.tab[data-tab="canvas"]');
    if (!await page.isVisible('#canvas-activity-badge')) throw new Error('no badge');
    await listenToRelay(page);
    await page.click('#canvas-reply-btn');
    await page.click('#canvas-reply-btn');  // a second click while it plays starts no second one
    const states = async () => (await activityOf(page)).map((one) => one.split(' ')[0]).filter((one, i, all) => one !== all[i - 1]).join(' ');
    await waitFor('the whole reply', async () => await states() === 'waiting thinking working writing idle' || await states(), 20000);
    await waitFor('the button as it was', async () => await page.textContent('#canvas-reply-btn') === 'Play a Reply' || await page.textContent('#canvas-reply-btn'));
    await page.uncheck('#toggle-canvas-fx');
    if (await page.isVisible('#canvas-reply-btn')) throw new Error('the button stays for an animation that is off');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join('; '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

// ── Scheduled themes ──

const PLAN = ROUTE + '/schedule';
const seconds = (from) => Math.round(Date.now() / 1000) + from;
const entry = (name, h, times) => ({ do: 'add', name, ...markerTheme(name, { h }), ...times });
const hueSaved = async (admin) => (await api('GET', ROUTE + '/state.json', undefined, admin)).json.dark?.h;
async function changePlan(admin, change, wants = 200) {
  const said = await api('POST', PLAN, change, admin);
  if (said.status !== wants) throw new Error(`${change.do}: HTTP ${said.status} ${JSON.stringify(said.json)}, not ${wants}`);
  return said.json;
}
async function clearPlan(admin) {
  for (const { id } of (await api('GET', PLAN, undefined, admin)).json.entries) await changePlan(admin, { do: 'remove', id });
  await changePlan(admin, { do: 'keep' });
}

// Its fields, one after the other, as a person fills them
const fillSchedule = (designer, values) => designer.evaluate((values) => {
  for (const [name, value] of Object.entries(values)) {
    const field = document.getElementById('schedule-' + name);
    if (field.type === 'checkbox') field.checked = value;
    else field.value = field.tagName === 'SELECT' ? ([...field.options].find((one) => one.text === value) || {}).value ?? value : value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }
}, values);

test('a theme scheduled in the designer goes on for open pages, and the one from before comes back by itself', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { h: 140, c: 50 }));
  const before = await savedLibrary(admin);
  try {
    await saveLibrary(admin, { snapshots: [{ name: 'Winter Lights', ...JSON.parse(markerTheme('winter', { h: 210, c: 60 }).state) }] });
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/');
    await loaderReady(page);
    const colorOf = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--app-base-900').trim() || getComputedStyle(document.body).backgroundColor);
    const designer = await openDesigner(admin);
    // Which makes the css of the theme it opens on
    await pause(2500);
    const first = await colorOf();
    await designer.click('#schedule-btn');
    // It has begun, and ends in a few seconds: further than a field of minutes can tell, so the end moves after
    await designer.click('#schedule-new');
    await fillSchedule(designer, { theme: 'Winter Lights', whole: false });
    await fillSchedule(designer, await designer.evaluate(() => {
      const field = (ms) => { const d = new Date(Date.now() + ms); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16).split('T'); };
      const [start, end] = [field(-120000), field(3600000)];
      return { 'start-day': start[0], 'start-time': start[1], 'end-day': end[0], 'end-time': end[1] };
    }));
    await designer.click('#schedule-save');
    await waitFor('the winter theme on an open page', async () => await colorOf() !== first || first);
    if (await hueSaved(admin) !== 210) throw new Error('another theme is on: ' + await hueSaved(admin));
    await waitFor('the bar in the designer', async () => /Winter Lights is on by schedule/.test(await designer.textContent('#tdp-schedule').catch(() => '')) || 'no bar', 20000);
    if (await designer.evaluate(() => document.getElementById('schedule-modal')?.checkVisibility())) throw new Error('the dialog is still open');
    const [one] = (await api('GET', PLAN, undefined, admin)).json.entries;
    await changePlan(admin, { do: 'move', id: one.id, start: one.start, end: seconds(6), yearly: false });
    if (await colorOf() === first) throw new Error('it ended at once');
    await waitFor('the theme from before', async () => await colorOf() === first || await colorOf(), 30000);
    if (await hueSaved(admin) !== 140) throw new Error('saved is another theme');
    const plan = (await api('GET', PLAN, undefined, admin)).json;
    if (plan.entries.length || plan.on || plan.kept) throw new Error('something is left in the schedule: ' + JSON.stringify(plan));
    if (designer.errors.length || page.errors.length) throw new Error('page errors: ' + [...designer.errors, ...page.errors].join('; '));
  } finally {
    await clearPlan(admin);
    await saveLibrary(admin, before);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a theme changed by hand while another is scheduled stays, and the one from before can be brought back', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { h: 140 }));
  try {
    let plan = await changePlan(admin, entry('Winter', 210, { start: seconds(-60), end: seconds(3600) }));
    if (await hueSaved(admin) !== 210 || plan.on?.changed !== false) throw new Error('not on: ' + JSON.stringify(plan));
    // What a designer saves as it opens is no change of anybody's
    await saveTheme(admin, { ...markerTheme('instance', { h: 210, c: 0 }), settle: true });
    if ((await api('GET', PLAN, undefined, admin)).json.on.changed) throw new Error('opening the designer counts as a change');
    await saveTheme(admin, markerTheme('instance', { h: 30 }));
    plan = (await api('GET', PLAN, undefined, admin)).json;
    if (!plan.on.changed) throw new Error('the change isn\'t noticed');
    plan = await changePlan(admin, { do: 'end', id: plan.on.id });
    if (await hueSaved(admin) !== 30 || plan.kept?.name !== 'Winter') throw new Error('the change was lost: ' + JSON.stringify(plan));
    const designer = await openDesigner(admin);
    await waitFor('the offer', async () => await designer.isVisible('[data-action="schedule-back"]') || 'not there');
    await designer.click('[data-action="schedule-back"]');
    await waitFor('the theme from before', async () => await hueSaved(admin) === 140 || await hueSaved(admin));
    if ((await api('GET', PLAN, undefined, admin)).json.kept) throw new Error('it is offered again');
  } finally {
    await clearPlan(admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('the schedule refuses what can\'t be, moves a yearly theme on, and goes with a Factory Reset', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance', { h: 140 }));
  const day = 24 * 3600;
  try {
    for (const [method, body] of [['GET'], ['POST', { do: 'keep' }]]) {
      const { status } = await api(method, PLAN, body, user);
      if (status !== 403) throw new Error(`${method} for someone who is no admin: ${status}`);
    }
    await changePlan(admin, entry('Backwards', 1, { start: seconds(200), end: seconds(100) }), 400);
    await changePlan(admin, entry('Over', 1, { start: seconds(-200), end: seconds(-100) }), 400);
    await changePlan(admin, { do: 'add', name: 'Nothing', start: seconds(100), end: seconds(200) }, 400);
    await changePlan(admin, { do: 'dance' }, 400);
    let plan = await changePlan(admin, entry('Birthday', 300, { start: seconds(-60), end: seconds(day), yearly: true }));
    const [{ id, start }] = plan.entries;
    if (await hueSaved(admin) !== 300) throw new Error('the birthday isn\'t on');
    // A rarer one takes its place, and gives it back
    plan = await changePlan(admin, entry('Party', 60, { start: seconds(-60), end: seconds(2 * day) }));
    if (await hueSaved(admin) !== 60 || plan.on?.id === id) throw new Error('the birthday goes on instead of the party');
    const party = plan.on.id;
    plan = await changePlan(admin, { do: 'switch', id: party, off: true });
    if (await hueSaved(admin) !== 300 || plan.on?.id !== id) throw new Error('the party is still on after it was switched off');
    await changePlan(admin, { do: 'switch', id: party, off: false });
    if (await hueSaved(admin) !== 60) throw new Error('the party isn\'t back');
    plan = await changePlan(admin, { do: 'remove', id: party });
    // Another theme at the same times: it is the one on now
    plan = await changePlan(admin, { ...entry('Birthday', 320, { start, end: plan.entries[0].end, yearly: true }), do: 'move', id });
    if (await hueSaved(admin) !== 320 || plan.entries.length !== 1) throw new Error('the birthday keeps its old theme');
    plan = await changePlan(admin, { do: 'end', id: plan.on.id });
    const later = (plan.entries[0].start - start) / day;
    if (![365, 366].includes(later) || plan.on || await hueSaved(admin) !== 140) throw new Error(`a year later: ${later} days, ${JSON.stringify(plan)}`);
    await changePlan(admin, entry('Soon', 200, { start: seconds(-60), end: seconds(3600) }));
    await api('POST', ROUTE, { reset: true, wipe_library: true }, admin);
    plan = (await api('GET', PLAN, undefined, admin)).json;
    if (plan.entries.length || plan.on || plan.kept) throw new Error('left after a Factory Reset: ' + JSON.stringify(plan));
  } finally {
    await clearPlan(admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('the month of the schedule: days picked by dragging, a theme dragged to other days, its form, the switch and the keyboard', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { h: 140 }));
  const before = await savedLibrary(admin);
  try {
    await saveLibrary(admin, { snapshots: ['Winter Lights', 'Evening'].map((name) => ({ name, ...JSON.parse(markerTheme('winter', { h: 210, c: 60 }).state) })) });
    const designer = await openDesigner(admin);
    await designer.click('#schedule-btn');
    // Next month, so that all of its days are ahead
    await designer.click('[data-action="schedule-turn"][data-item="1"]');
    const month = await designer.evaluate(() => { const now = new Date(); return new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1)).toISOString().slice(0, 8); });
    // The month is drawn anew with each answer, so an element can be gone for a moment
    const boxOf = async (locator) => { let box; await waitFor('its place', async () => (box = await locator.boundingBox()) ? true : 'none'); return box; };
    const at = async (day) => { const box = await boxOf(designer.locator(`.schedule-cell[data-item="${month}${day}"]`)); return [box.x + box.width / 2, box.y + box.height - 4]; };
    const drag = async (from, to) => { await designer.mouse.move(...from); await designer.mouse.down(); await designer.mouse.move(...to, { steps: 6 }); await designer.mouse.up(); };
    const days = () => designer.evaluate(() => ['start', 'end'].map((name) => document.getElementById(`schedule-${name}-day`).value.slice(-2)).join('-'));
    const entries = async () => (await api('GET', PLAN, undefined, admin)).json.entries;
    const bar = (name) => designer.locator('.schedule-bar', { hasText: name }).first();

    await drag(await at(12), await at(10));
    if (await days() !== '10-12') throw new Error('dragging picked ' + await days());
    await fillSchedule(designer, { theme: 'Winter Lights', repeat: 'yearly' });
    await designer.click('#schedule-save');
    await waitFor('the theme in the month', async () => await bar('Winter Lights').isVisible() || 'not there');
    const [winter] = await entries();
    if (winter.end - winter.start < 2.9 * 86400 || winter.repeat !== 'yearly') throw new Error('saved is ' + JSON.stringify(winter));

    const box = await boxOf(bar('Winter Lights'));
    await drag([box.x + 12, box.y + 6], await at(17));
    if (await days() !== '17-19') throw new Error('dragged to the 17th it is on ' + await days());
    if ((await entries())[0].start !== winter.start) throw new Error('it was saved without a word');
    await designer.keyboard.press('Escape');
    if (!await designer.isVisible('#schedule-list')) throw new Error('Escape closed more than the form');

    await designer.click(`.schedule-cell[data-item="${month}04"] button`);
    await fillSchedule(designer, { theme: 'Evening', repeat: 'daily' });
    if (!/6 PM to 6 AM/.test(await designer.textContent('#schedule-says'))) throw new Error('every day begins as ' + await designer.textContent('#schedule-says'));
    if (!/Winter Lights goes on instead/.test(await designer.textContent('#schedule-says'))) {
      // Said for the time that is chosen, so on a day of both
      await fillSchedule(designer, { 'start-day': `${month}11` });
      if (!/Winter Lights goes on instead/.test(await designer.textContent('#schedule-says'))) throw new Error('nothing about the overlap: ' + await designer.textContent('#schedule-says'));
    }
    await designer.click('#schedule-save');
    await waitFor('the second one', async () => (await entries()).length === 2 || 'one');
    const row = designer.locator('.schedule-row', { hasText: 'Evening' });
    await row.locator('.cb-input').click();
    await waitFor('the switch', async () => (await entries()).find(({ name }) => name === 'Evening').off || 'on');

    await designer.focus(`.schedule-cell[data-item="${month}15"] button`);
    await designer.click('#schedule-title');
    await designer.evaluate((day) => document.querySelector(`.schedule-cell[data-item="${day}"] button`).focus(), `${month}15`);
    await designer.keyboard.press('Enter');
    if (await days() !== '15-15') throw new Error('Enter on the 15th begins ' + await days());
    await designer.keyboard.press('Escape');
    if (designer.errors.length) throw new Error('page errors: ' + designer.errors.join('; '));
  } finally {
    await clearPlan(admin);
    await saveLibrary(admin, before);
    await saveTheme(admin, markerTheme('instance'));
  }
});

// The instance's theme, a gallery with these themes, and a designer on a clock without summer time
const withSchedule = (names, run, timezoneId = 'UTC') => async ({ admin }) => {
  await clearPlan(admin);
  await saveTheme(admin, markerTheme('instance', { h: 140 }));
  const before = await savedLibrary(admin);
  try {
    await saveLibrary(admin, { snapshots: names.map((name, i) => ({ name, ...JSON.parse(markerTheme(name, { h: 100 + 40 * i, c: 50 }).state) })) });
    const designer = await openDesigner(admin, timezoneId);
    const plan = async (query = '') => (await api('GET', PLAN + query, undefined, admin)).json;
    const says = () => designer.textContent('#schedule-says');
    await run({ admin, designer, plan, says });
    if (designer.errors.length) throw new Error('page errors: ' + designer.errors.join('; '));
  } finally {
    await clearPlan(admin);
    await saveLibrary(admin, before);
    await saveTheme(admin, markerTheme('instance'));
  }
};
const DAY = 24 * 3600;
const dayOf = (at) => new Date(at * 1000).toISOString().slice(0, 10);
const midnight = (more) => Math.floor(Date.now() / 1000 / DAY + more) * DAY;

test('a schedule from 8 AM to 5 PM ends on the same day, and one from 6 PM to 6 AM on the next', withSchedule(['Bright Day'], async ({ designer, plan, says }) => {
  await designer.click('#schedule-btn');
  await designer.click('#schedule-new');
  const lasts = () => designer.evaluate(() => (new Date(document.getElementById('schedule-end-day').value) - new Date(document.getElementById('schedule-start-day').value)) / 864e5);
  const expectDays = async (wanted, what) => { if (await lasts() !== wanted) throw new Error(`${what} ends ${await lasts()} days later`); };
  // A weekly one of several days first, where a day too many is refused as well
  await fillSchedule(designer, { theme: 'Bright Day', repeat: 'weekly', whole: false });
  await expectDays(1, '6 PM to 6 PM');
  await fillSchedule(designer, { 'start-time': '08:00', 'end-time': '17:00' });
  await expectDays(0, 'every week, 8 AM to 5 PM');
  const nextDay = await designer.evaluate(() => { const to = new Date(document.getElementById('schedule-start-day').value); to.setDate(to.getDate() + 1); return to.toISOString().slice(0, 10); });
  await fillSchedule(designer, { 'end-day': nextDay, 'end-time': '18:00' });
  await expectDays(1, 'an end that somebody chose');
  await fillSchedule(designer, { repeat: 'daily', 'start-time': '18:00', 'end-time': '06:00' });
  await expectDays(1, 'every day, 6 PM to 6 AM');
  await fillSchedule(designer, { 'start-time': '08:00' });
  await fillSchedule(designer, { 'end-time': '17:00' });
  await expectDays(0, 'every day, 8 AM to 5 PM');
  if (!/^Every day, 8 AM to 5 PM/.test((await says()).replace(/\s/g, ' '))) throw new Error('it says ' + await says());
  await designer.click('#schedule-save');
  await waitFor('the theme in the schedule', async () => (await plan()).entries.length === 1 || await designer.textContent('#schedule-status'));
  const [{ start, end }] = (await plan()).entries;
  if (end - start !== 9 * 3600) throw new Error(`it is on for ${(end - start) / 3600} hours`);
}));

test('a weekly theme made in another time zone is on the same days after an admin elsewhere changed it', withSchedule(['Friday Night'], async ({ admin, designer, plan }) => {
  // The next Friday, 6 PM in Berlin in winter, which is Saturday in Tokyo
  let start = midnight(1) + 17 * 3600;
  while (new Date(start * 1000).getUTCDay() !== 5) start += DAY;
  await changePlan(admin, entry('Friday Night', 200, { start, end: start + 5 * 3600, repeat: 'weekly', days: [4], zone: 'Europe/Berlin' }));
  const open = async () => {
    await designer.click('#schedule-btn');
    await designer.locator('.schedule-row').waitFor({ timeout: WAIT_MS });
    const row = await designer.textContent('.schedule-row');
    if (!/Every Saturday/.test(row)) throw new Error('in Tokyo it says ' + row);
    await designer.click('.schedule-row button');
  };
  const save = async () => { await designer.click('#schedule-save'); await designer.locator('#schedule-list').waitFor({ timeout: WAIT_MS }); };
  await open();
  await save();
  let [one] = (await plan()).entries;
  if (one.zone !== 'Europe/Berlin' || String(one.days) !== '4' || one.start !== start) throw new Error('saved unchanged it is ' + JSON.stringify(one));
  await designer.click('.schedule-row button');
  const [hour, minute] = (await designer.inputValue('#schedule-end-time')).split(':');
  await fillSchedule(designer, { 'end-time': `${String(Number(hour) + 1).padStart(2, '0')}:${minute}` });
  await save();
  const { times, entries } = await plan(`?since=${start - DAY}&until=${start + 15 * DAY}`);
  [one] = entries;
  if (one.end - one.start !== 6 * 3600) throw new Error('its end stayed: ' + JSON.stringify(one));
  if (String(times[one.id].map(([at]) => (at - start) / DAY)) !== '0,7,14') throw new Error(`it is on ${times[one.id].map(([at]) => (at - start) / DAY)} days after its first Friday`);
}, 'Asia/Tokyo'));

test('a theme for every 31st keeps its day when it is changed or dragged while a shorter month is next', withSchedule(['Payday'], async ({ admin, designer, plan, says }) => {
  const start = Date.UTC(new Date().getUTCFullYear() - 1, 11, 31) / 1000;
  let { entries: [one] } = await changePlan(admin, entry('Payday', 200, { start, end: start + DAY, repeat: 'monthly', zone: 'UTC' }));
  while (dayOf(one.start).slice(8) === '31') ({ entries: [one] } = await changePlan(admin, { do: 'end', id: one.id }));
  const next = one.start, lastOf = (at) => { const of = new Date(at * 1000); return new Date(Date.UTC(of.getUTCFullYear(), of.getUTCMonth() + 1, 0)).getUTCDate(); };
  const expectDay = async (wanted) => {
    for (let month = 0; month < 6; month++) {
      const { times } = await plan(`?since=${next + month * 30 * DAY - DAY}&until=${next + month * 30 * DAY + 32 * DAY}`);
      const wrong = Object.values(times).flat().filter(([at]) => Number(dayOf(at).slice(8)) !== Math.min(wanted, lastOf(at)));
      if (wrong.length || !Object.values(times).flat().length) throw new Error(`for the ${wanted}th it is on ${JSON.stringify(wrong.map(([at]) => dayOf(at)))}`);
    }
    const [{ start: now }] = (await plan()).entries;
    if (dayOf(now).slice(0, 7) !== dayOf(next).slice(0, 7)) throw new Error('its next time is ' + dayOf(now));
  };
  const save = async () => { await designer.click('#schedule-save'); await designer.locator('#schedule-list').waitFor({ timeout: WAIT_MS }); };
  await designer.click('#schedule-btn');
  await designer.locator('.schedule-row').waitFor({ timeout: WAIT_MS });
  if (!/Every month, day 31/.test(await designer.textContent('.schedule-row'))) throw new Error('the list says ' + await designer.textContent('.schedule-row'));
  await designer.click('.schedule-row button');
  if (!/Every month, day 31/.test(await says())) throw new Error('the form says ' + await says());
  await fillSchedule(designer, { whole: false, 'start-time': '09:00', 'end-time': '17:00' });
  await save();
  await expectDay(31);

  // Its bar on the next 31st, dragged to the 30th
  let bar = new Date(next * 1000);
  do bar = new Date(Date.UTC(bar.getUTCFullYear(), bar.getUTCMonth() + 1, 1)); while (lastOf(bar / 1000) !== 31);
  const month = bar.toISOString().slice(0, 7);
  for (let turns = 0; turns < 3 && !(await designer.locator(`.schedule-cell:not(.is-other)[data-item="${month}-15"]`).count()); turns++) await designer.click('[data-action="schedule-turn"][data-item="1"]');
  // It is drawn anew with the answer for that month
  const center = async (day) => { let box; await waitFor('its place', async () => (box = await designer.locator(`.schedule-cell[data-item="${month}-${day}"]`).boundingBox()) ? true : 'none'); return [box.x + 20, box.y + 36]; };
  const drag = async (from, to) => {
    await waitFor('the theme on its day', async () => await designer.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('[data-entry]')), await center(from)) || 'not there');
    await designer.mouse.move(...await center(from));
    await designer.mouse.down();
    await designer.mouse.move(...await center(to), { steps: 6 });
    await designer.mouse.up();
  };
  await drag('31', '30');
  if (!/Every month, day 30/.test(await says())) throw new Error('dragged to the 30th it says ' + await says());
  await save();
  await expectDay(30);
}));

test('what the form of the schedule says about days of the week, and about two that overlap, is what happens', withSchedule(['First', 'Second'], async ({ admin, designer, plan, says }) => {
  const today = (new Date().getUTCDay() + 6) % 7, later = (today + 3) % 7;
  const tick = (day) => designer.click(`#schedule-on-days input[value="${day}"]`);
  await designer.click('#schedule-btn');
  await designer.click('#schedule-new');
  await fillSchedule(designer, { theme: 'First', repeat: 'weekly', 'start-day': dayOf(midnight(0)), 'end-day': dayOf(midnight(0)) });
  if (!/goes on for everyone when you save/.test(await says())) throw new Error('on today, it says ' + await says());
  await tick(later);
  await tick(today);
  if (/goes on for everyone when you save/.test(await says())) throw new Error('not on today, it says ' + await says());
  // Two days at a time
  await tick(today);
  await fillSchedule(designer, { 'end-day': dayOf(midnight(1)) });
  if (!/^Every \w+day and \w+day, for 2 days\./.test(await says())) throw new Error('two days at a time it says ' + await says());
  // The form, then the dialog: an open one would hold off the reload for the other theme
  await designer.keyboard.press('Escape');
  await designer.keyboard.press('Escape');

  // Three days each with today in both: the one that begins later goes on
  await changePlan(admin, entry('Second', 20, { start: midnight(0), end: midnight(3), zone: 'UTC' }));
  await waitFor('the designer with the other theme', async () => /Second is on by schedule/.test(await designer.textContent('#tdp-schedule').catch(() => '')) || 'no bar', 20000);
  await pause(2500);
  await designer.click('#schedule-btn');
  await designer.click('#schedule-new');
  await fillSchedule(designer, { theme: 'First', 'start-day': dayOf(midnight(-2)), 'end-day': dayOf(midnight(0)) });
  if (!/Second goes on instead/.test(await says()) || /goes on for everyone when you save/.test(await says())) throw new Error('of two alike it says ' + await says());
  await designer.click('#schedule-save');
  await waitFor('both', async () => (await plan()).entries.length === 2 || 'one');
  const { on, entries } = await plan();
  if (entries.find(({ id }) => id === on.id).name !== 'Second') throw new Error('the other one is on');
}));

test('the schedule says when another theme was chosen meanwhile, what it kept of a theme, and that it stays after a Global Reset', withSchedule(['First', 'Other'], async ({ admin, designer }) => {
  await designer.click('#nuclear-btn');
  if (await designer.isVisible('#nuclear-schedule')) throw new Error('Global Reset speaks of scheduled themes without any');
  await designer.keyboard.press('Escape');
  await changePlan(admin, entry('First', 20, { start: seconds(-60), end: seconds(3600) }));
  const bar = () => designer.textContent('#tdp-schedule').catch(() => 'no bar');
  await waitFor('the bar', async () => /First is on by schedule/.test(await bar()) || await bar(), 20000);
  await pause(2500);
  await designer.click('#schedule-btn');
  await designer.click('.schedule-row button');
  const kept = await designer.textContent('#schedule-theme option');
  if (kept !== 'First, as saved when scheduled') throw new Error('the theme it has is called ' + kept);
  await designer.keyboard.press('Escape');
  await designer.keyboard.press('Escape');
  await designer.click('#snapshot-list .preset-btn[data-index="1"]');
  await designer.click('#confirm-sync-btn');
  await waitFor('the bar about the change', async () => /was changed while First was on by schedule/.test(await bar()) || await bar());
  await designer.click('#nuclear-btn');
  if (!await designer.isVisible('#nuclear-schedule')) throw new Error('Global Reset says nothing of the scheduled theme');
}));

test('a page that was hidden when the function came back on wears the theme again once it is shown', async ({ admin, user }) => {
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: user });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance' }, 'before');
  const show = (state) => page.evaluate((s) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => s === 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
  let isOff = false;
  try {
    isOff = !(await toggle()).json.is_active;
    await expectParts(page, { vars: '' }, 'switched off');
    await show('hidden');
    await pause(12000);  // its stream ends after 10 seconds
    isOff = !(await toggle()).json.is_active;
    await pause(2000);
    await show('visible');
    await expectParts(page, { vars: 'instance' }, 'shown again');
    if (await page.evaluate(() => window.__owuiThemeFunctionOff)) throw new Error('the Themes tabs in Settings still take it for off');
  } finally {
    if (isOff) await toggle();
  }
});

test('a Canvas FX script that reads no context watches no chat and leaves the socket alone', async ({ admin }) => {
  // getContext and a commented 'context' don't count as reading it
  const script = '// handles no \'context\' messages\nself.onmessage = function (e) { if (e.data.canvas) e.data.canvas.getContext("2d"); };';
  await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script }));
  const chat = await makeChat(admin, 'no-context', 2);
  const page = await openPage({ token: admin });
  await page.context().addInitScript(() => {
    window.tdpNative = { ws: WebSocket, send: WebSocket.prototype.send, add: WebSocket.prototype.addEventListener };
    window.tdpWatched = [];
    const observe = MutationObserver.prototype.observe;
    MutationObserver.prototype.observe = function (target) {
      if (/\/static\/loader\.js/.test(new Error().stack || '') && target && target.id) window.tdpWatched.push(target.id);
      return observe.apply(this, arguments);
    };
  });
  await page.goto(BASE + '/c/' + chat);
  await loaderReady(page);
  await waitFor('the canvas', async () => !!(await page.$('#owui-theme-canvas-bg')) || 'missing');
  await page.waitForSelector('#messages-container', { timeout: WAIT_MS });
  // Past the route checks after a page load
  await new Promise((r) => setTimeout(r, 5000));
  const found = await page.evaluate(() => ({
    watched: window.tdpWatched.filter((id) => id === 'messages-container').length,
    constructor: WebSocket === window.tdpNative.ws,
    send: WebSocket.prototype.send === window.tdpNative.send,
    addEventListener: WebSocket.prototype.addEventListener === window.tdpNative.add,
  }));
  if (found.watched || !found.constructor || !found.send || !found.addEventListener) throw new Error('context machinery ran: ' + JSON.stringify(found));
});

// Open WebUI's own shortcut for Settings, once the app listens for it
async function openSettings(page) {
  await waitFor('Settings to open', async () => {
    if (await page.$('#settings-tabs-container')) return true;
    await page.keyboard.press('Control+Period');
    await new Promise((r) => setTimeout(r, 750));
    return !!(await page.$('#settings-tabs-container')) || 'closed';
  });
}

// Opens the tab with a person's own interface settings (Widescreen Mode, the
// Chat Background Image), Preferences, and gives the selector of its panel
async function openInterfaceSettings(page) {
  await openSettings(page);
  await page.click('#settings-tabs-container button[aria-controls="tab-general"]');
  return '#tab-general';
}

test('with a gradient on, nothing of the chat under Settings shows, the buttons under its last answer included', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { gradientEnabled: true, gradientType: 'linear',
    gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }));
  // The designer writes the theme's real CSS
  const designer = await openDesigner(admin);
  await designer.context().close();
  const now = Math.floor(Date.now() / 1000);
  const user = { id: 'u1', parentId: null, childrenIds: ['a1'], role: 'user', content: 'Hello', timestamp: now };
  const answer = { id: 'a1', parentId: 'u1', childrenIds: [], role: 'assistant', content: 'An answer', model: 'none', done: true, timestamp: now };
  const made = await api('POST', '/api/v1/chats/new', { chat: { title: 'Under Settings', models: ['none'],
    history: { messages: { u1: user, a1: answer }, currentId: 'a1' }, messages: [user, answer] } }, admin);
  if (!made.json || !made.json.id) throw new Error('Could not make a chat: ' + made.status);
  const page = await openPage({ token: admin });
  await page.goto(`${BASE}/c/${made.json.id}`);
  await loaderReady(page);
  await page.waitForSelector('.chat-assistant', { timeout: WAIT_MS });
  // The buttons under the last answer carry the class visible
  await waitFor('the buttons under the answer', async () => await page.evaluate(() =>
    [...document.querySelectorAll('.app button')].some((b) => b.closest('.visible') && b.checkVisibility())) || 'none shown');
  await openInterfaceSettings(page);
  await waitFor('nothing under Settings showing', async () => {
    const shown = await page.evaluate(() => [...document.querySelectorAll('.app *')]
      .filter((el) => el.getClientRects().length && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map((el) => el.tagName + '.' + String(el.className).slice(0, 40)).slice(0, 5));
    return !shown.length || shown.join(' | ');
  });
  await api('DELETE', `/api/v1/chats/${made.json.id}`, undefined, admin);
});

test('with a gradient on, a code block\'s header and a picture\'s backing keep their fill', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { gradientEnabled: true, gradientType: 'linear',
    gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }));
  // The designer writes the theme's real CSS
  const designer = await openDesigner(admin);
  await designer.context().close();
  const now = Math.floor(Date.now() / 1000);
  const user = { id: 'u1', parentId: null, childrenIds: ['a1'], role: 'user', content: 'Code, please', timestamp: now };
  const answer = { id: 'a1', parentId: 'u1', childrenIds: [], role: 'assistant', content: '```js\nconst a = 1;\n```', model: 'none', done: true, timestamp: now };
  const made = await api('POST', '/api/v1/chats/new', { chat: { title: 'Code block', models: ['none'],
    history: { messages: { u1: user, a1: answer }, currentId: 'a1' }, messages: [user, answer] } }, admin);
  if (!made.json || !made.json.id) throw new Error('Could not make a chat: ' + made.status);
  try {
    const page = await openPage({ token: admin });
    await page.goto(`${BASE}/c/${made.json.id}`);
    await loaderReady(page);
    await page.waitForSelector('.chat-assistant', { timeout: WAIT_MS });
    await waitFor('the code block header filled', async () => await page.evaluate(() => {
      const header = document.querySelector('.chat-assistant .sticky[class*="bg-base-1000"]');
      if (!header) return 'no header';
      const bg = getComputedStyle(header).backgroundColor;
      return !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(bg) || 'cleared: ' + bg;
    }));
    // An MFA QR code is drawn on its picture's light backing
    const img = await page.evaluate((classes) => {
      const el = document.createElement('img');
      el.className = classes;
      document.querySelector('.app main, .app').appendChild(el);
      const bg = getComputedStyle(el).backgroundColor;
      el.remove();
      return bg;
    }, 'mx-auto size-40 bg-base-0 p-1');
    if (/^(transparent|rgba\(0, 0, 0, 0\))$/.test(img)) throw new Error('a picture\'s backing was cleared: ' + img);
  } finally {
    await api('DELETE', `/api/v1/chats/${made.json.id}`, undefined, admin);
  }
});

test('a person\'s own Theme Colors win over the palette, and without them the palette shows', async ({ admin }) => {
  await removePersonalTheme(admin);
  // A blue palette, which none of Open WebUI's own greys pass for
  await saveTheme(admin, markerTheme('instance', { h: 260, c: 100, l: 30 }));
  // The designer writes the theme's real CSS, palette included
  const designer = await openDesigner(admin);
  await designer.context().close();
  // The dark background (step 900) and what the page and the open sidebar are
  // filled with, as drawn, read back as RGBA
  const drawn = (page) => page.evaluate(() => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const read = (el) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = getComputedStyle(el).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data];
    };
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--color-base-900)';
    document.body.appendChild(probe);
    const sidebar = document.querySelector('#sidebar:not(.h-full)');
    const out = { step900: read(probe), page: read(document.body), sidebar: sidebar ? read(sidebar) : 'not open' };
    probe.remove();
    return out;
  });
  const blue = ([r, , b, a]) => a === 255 && b > r + 20;
  const red = ([r, g, b, a]) => a === 255 && r > 200 && g < 60 && b < 60;
  const plain = await openPage({ token: admin });
  await plain.context().addInitScript(() => localStorage.setItem('sidebar', 'true'));
  await plain.goto(BASE + '/');
  await loaderReady(plain);
  await waitFor('the palette\'s background on the page and the sidebar', async () => {
    const got = await drawn(plain);
    return Object.values(got).every(blue) || JSON.stringify(got);
  });
  // As Open WebUI keeps them (it sets black ones for a saved OLED Dark)
  const own = await openPage({ token: admin });
  await own.context().addInitScript(() => localStorage.setItem('themeColors', JSON.stringify({ dark: { bg: '#ff0000', fg: '#ffffff' } })));
  await own.goto(BASE + '/');
  await loaderReady(own);
  await waitFor('the person\'s own background', async () => {
    const got = await drawn(own);
    return (red(got.step900) && red(got.page)) || JSON.stringify(got);
  });
});

// A chat with another one open as a tab beside it: run(page) gets it with the tab in front
async function withChatTab(admin, run) {
  const now = Math.floor(Date.now() / 1000);
  const chat = async (title, content) => {
    const user = { id: 'u1', parentId: null, childrenIds: ['a1'], role: 'user', content: 'Hello', timestamp: now };
    const answer = { id: 'a1', parentId: 'u1', childrenIds: [], role: 'assistant', content, model: 'none', done: true, timestamp: now };
    const made = await api('POST', '/api/v1/chats/new', { chat: { title, models: ['none'],
      history: { messages: { u1: user, a1: answer }, currentId: 'a1' }, messages: [user, answer] } }, admin);
    if (!made.json || !made.json.id) throw new Error('Could not make a chat: ' + made.status);
    return made.json.id;
  };
  const other = await chat('Other', 'An answer');
  const main = await chat('Main', 'An answer');
  // The main chat with the other open as a tab beside it, as Open WebUI saves it
  const tab = { id: 'chat:2f0c4f4e-6a8e-4c43-9d2c-0d7a1f3e5b61', kind: 'chat', label: 'Other', href: '/c/' + other, chatId: other };
  const tabs = [{ id: 'main-chat', kind: 'chat', label: 'Main' }, tab];
  const saved = await api('POST', `/api/v1/chats/${main}/view`, { state: { schemaVersion: 1, selectedMachineId: null, panels: {
    tabs, activeId: tab.id, history: ['main-chat'], groups: [{ id: 'default', tabIds: tabs.map((t) => t.id), activeId: tab.id }],
    activeGroupId: 'default', layout: { type: 'group', groupId: 'default' } } } }, admin);
  if (saved.status !== 200) throw new Error('Could not save the tabs: ' + saved.status + ' ' + JSON.stringify(saved.json));
  try {
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/c/' + main);
    await loaderReady(page);
    await page.click('[role="tab"][id^="chat-panel-chat%3A"]', { timeout: WAIT_MS });
    await page.waitForSelector('[data-composer-id^="note-chat-input-"]', { timeout: WAIT_MS });
    return await run(page);
  } finally {
    await api('DELETE', `/api/v1/chats/${main}`, undefined, admin);
    await api('DELETE', `/api/v1/chats/${other}`, undefined, admin);
  }
}

test('with a gradient on, a chat opened as a tab keeps its composer\'s fills, as the main chat does', async ({ admin }) => {
  await removePersonalTheme(admin);
  await saveTheme(admin, markerTheme('instance', { gradientEnabled: true, gradientType: 'linear',
    gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }));
  // The designer writes the theme's real CSS
  const designer = await openDesigner(admin);
  await designer.context().close();
  await withChatTab(admin, async (page) => {
    // Parts of a composer that ask for a fill and were left without one
    const cleared = (sel) => page.evaluate((sel) => {
      const root = document.querySelector(sel);
      if (!root) return null;
      const asked = [...root.querySelectorAll('*')].filter((el) => /(^| )(dark:)?bg-(base|gray)-\d/.test(String(el.className)));
      return { asked: asked.length, cleared: asked.filter((el) => getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)').map((el) => String(el.className).slice(0, 60)) };
    }, sel);
    await waitFor('the chat tab\'s composer', async () => {
      const tab = await cleared('[data-composer-id^="note-chat-input-"]');
      return tab && tab.asked > 0 && !tab.cleared.length || JSON.stringify(tab);
    });
  });
});

test('Surfaces glaze the message box of a chat opened as a tab, not the form around it, and Cards and panels reaches what waits above a box', async ({ admin }) => {
  await removePersonalTheme(admin);
  await saveTheme(admin, markerTheme('instance', { surfacesEnabled: true, surfaceComposerOpacity: 40, surfaceCardsOpacity: 20 }));
  // The designer writes the theme's real CSS
  const designer = await openDesigner(admin);
  await designer.context().close();
  const seen = await withChatTab(admin, (page) => page.evaluate(() => {
    const bg = (el) => getComputedStyle(el).backgroundColor, clear = 'rgba(0, 0, 0, 0)';
    const look = (box) => {
      const form = box.closest('form');
      // Queued messages, as MessageInput.svelte draws them
      const queue = document.createElement('div');
      queue.className = 'mb-1 mx-2 py-0.5 px-1.5 rounded-2xl bg-base-0 dark:bg-base-900/60 border border-base-100 dark:border-base-800/50';
      form.prepend(queue);
      const around = [];
      for (let el = box.parentElement; form.contains(el); el = el.parentElement) if (bg(el) !== clear) around.push(`${el.tagName} ${bg(el)}`);
      const got = { box: bg(box), around, queue: bg(queue) };
      queue.remove();
      return got;
    };
    return { chat: look(document.getElementById('message-input-container')), tab: look(document.querySelector('[id^="note-chat-input-"][id$="-wrapper"]')) };
  }));
  for (const [where, got] of Object.entries(seen)) {
    if (!/\/ 0\.4\)$/.test(got.box)) throw new Error(`${where}: the message box ignores Composer: ${JSON.stringify(seen)}`);
    if (got.around.length) throw new Error(`${where}: Composer colors what is around the box: ${JSON.stringify(seen)}`);
  }
  if (!/\/ 0\.2\)$/.test(seen.chat.queue)) throw new Error('the queued messages ignore Cards and panels: ' + JSON.stringify(seen));
});

test('Surfaces\' Dialog fill reaches a dialog\'s panel but not the backdrop a phone\'s drawer draws', async ({ admin }) => {
  await removePersonalTheme(admin);
  await saveTheme(admin, markerTheme('instance', { surfacesEnabled: true, surfaceDialogOpacity: 50 }));
  // The designer writes the theme's real CSS
  const designer = await openDesigner(admin);
  await designer.context().close();
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  // Common/Drawer.svelte swiped in on a phone, and Common/Modal.svelte
  const markup = [
    '<div class="modal tdp-test-modal fixed end-0 bottom-0 start-0 flex"><div class="absolute inset-0 bg-base-1000"></div><div class="relative mt-auto w-full bg-base-50 dark:bg-base-900"></div></div>',
    '<div class="modal tdp-test-modal fixed top-0 end-0 start-0 bottom-0 bg-base-1000/45 dark:bg-base-1000/60"><div class="m-auto bg-base-0 dark:bg-base-900 rounded-2xl"></div></div>',
  ];
  const seen = () => page.evaluate((markup) => {
    document.querySelectorAll('.tdp-test-modal').forEach((el) => el.remove());
    const make = (html) => { const el = document.createElement('div'); el.innerHTML = html; const m = el.firstElementChild; document.body.appendChild(m); return m; };
    const [drawer, modal] = markup.map(make);
    const bg = (el) => getComputedStyle(el).backgroundColor;
    const out = { backdrop: bg(drawer.children[0]), drawerPanel: bg(drawer.children[1]), dialog: bg(modal.children[0]) };
    document.querySelectorAll('.tdp-test-modal').forEach((el) => el.remove());
    return out;
  }, markup);
  await waitFor('the Dialog fill on both panels and not on the backdrop', async () => {
    const c = await seen();
    // The fill is translucent; the backdrop keeps Open WebUI's solid colour
    const alpha = (v) => { const m = v.match(/\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/); return m ? Number(m[1] ?? m[2]) : 1; };
    return (alpha(c.dialog) < 1 && alpha(c.drawerPanel) < 1 && alpha(c.backdrop) === 1) || JSON.stringify(c);
  });
});

test('Surfaces\' Buttons fill skips black and white action buttons, 0.14\'s included', async ({ admin }) => {
  await removePersonalTheme(admin);
  await saveTheme(admin, markerTheme('instance', { surfacesEnabled: true, surfaceButtonsOpacity: 50 }));
  // The designer writes the theme's real CSS
  const designer = await openDesigner(admin);
  await designer.context().close();
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  // workspace/Models/ModelEditor.svelte's round action button, and a grey one
  await page.waitForSelector('.app', { timeout: WAIT_MS });
  const buttons = '<button class="rounded-full bg-base-900 p-1 text-base-0 shadow-sm transition dark:bg-base-0 dark:text-base-1000">A</button>' +
    '<button class="rounded-lg bg-base-100 px-2 dark:bg-base-850">B</button>';
  const seen = () => page.evaluate((buttons) => {
    const host = document.createElement('div');
    host.innerHTML = buttons;
    document.querySelector('.app').appendChild(host);
    const [action, grey] = [...host.children].map((b) => getComputedStyle(b).backgroundColor);
    host.remove();
    return { action, grey };
  }, buttons);
  const alpha = (v) => { const m = v.match(/\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/); return m ? Number(m[1] ?? m[2]) : 1; };
  await waitFor('the grey button filled and the action button left alone', async () => {
    const c = await seen();
    return (alpha(c.grey) < 1 && alpha(c.action) === 1) || JSON.stringify(c);
  });
});

test('Settings marks the Themes tab whose theme is in use', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  await removePersonalTheme(admin);
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance' }, 'instance theme');
  await openSettings(page);
  await page.waitForSelector('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]', { timeout: WAIT_MS });
  const marks = () => page.evaluate(() => {
    const out = {};
    document.querySelectorAll('#settings-tabs-container .tdp-settings-tab').forEach((tab) => {
      out[tab.getAttribute('data-tdp-key')] = { dot: !!tab.querySelector('.tdp-theme-dot'), title: tab.getAttribute('title') || '' };
    });
    return out;
  });
  await waitFor('the admin tab marked', async () => {
    const m = await marks();
    return m.admin && m.admin.dot && m.personal && !m.personal.dot ? true : m;
  });
  // The admin's own theme, saved elsewhere, arrives live and moves the mark
  await saveTheme(admin, markerTheme('personal', {}, ['custom']), true);
  await expectParts(page, { vars: 'personal' }, 'personal theme');
  await waitFor('the personal tab marked', async () => {
    const m = await marks();
    return m.personal.dot && !m.admin.dot && /replaces this one/.test(m.admin.title) ? true : m;
  });
  await removePersonalTheme(admin);
});

test('the instance designer says that an admin\'s own theme covers this one for them, for as long as it does or until they hide it', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  await removePersonalTheme(admin);
  const page = await openWatchedDesigner(admin);
  const bar = page.locator('#tdp-own-theme');
  const shown = (want) => async () => (await bar.count()) === want || `${await bar.count()} bars`;
  const own = (h) => saveTheme(admin, markerTheme('personal', { h }), true);
  try {
    if (await bar.count()) throw new Error('it speaks of a personal theme that nobody made');
    // Saved and removed on another device, and without a reload that would cut off an edit
    await page.evaluate(() => { window.__same = true; });
    await own(10);
    await waitFor('the bar', shown(1));
    await own(20);
    await removePersonalTheme(admin);
    await waitFor('no bar without a personal theme', shown(0));
    if (!await page.evaluate(() => window.__same)) throw new Error('the designer reloaded for the admin\'s own theme');
    await own(30);
    await waitFor('the bar again', shown(1));
    await page.reload();
    await designerSettled(page);
    await waitFor('the bar after a reload', shown(1));
    await bar.locator('text=Hide').click();
    await waitFor('no bar once hidden', shown(0));
    await own(40);
    await page.reload();
    await designerSettled(page);
    if (await bar.count()) throw new Error('hidden, it came back with a reload');
    await page.goto(BASE + ROUTE + '?scope=me');
    await designerSettled(page);
    if (await bar.count()) throw new Error('it stands in the personal designer');
    // The next personal theme is news again
    await page.goto(BASE + ROUTE);
    await designerSettled(page);
    await removePersonalTheme(admin);
    await new Promise((r) => setTimeout(r, 1000));
    await own(50);
    await waitFor('the bar for the next personal theme', shown(1));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await removePersonalTheme(admin);
  }
});

test('a dialog closes with a click beside it, not when the mouse is dragged into it or out of it', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const names = ['save-modal', 'json-view-modal'];
  const isOpen = (id) => page.evaluate((name) => getComputedStyle(document.getElementById(name)).display !== 'none', id);
  for (const id of names) {
    await page.evaluate((name) => Dialog.show(name), id);
    const box = await page.locator(`#${id} > div`).first().boundingBox();
    const inside = [box.x + box.width / 2, box.y + 12], beside = [Math.max(3, box.x / 2), box.y + 12];
    const drag = async (from, to) => { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(...to, { steps: 4 }); await page.mouse.up(); };
    await drag(beside, inside);
    if (!await isOpen(id)) throw new Error(`${id} closed when the mouse was let go inside it`);
    await drag(inside, beside);
    if (!await isOpen(id)) throw new Error(`${id} closed when the mouse was pressed inside it`);
    await page.mouse.click(...beside);
    if (await isOpen(id)) throw new Error(`${id} stayed open after a click beside it`);
  }
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a user without the Admin tab sees a ring for the instance theme', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await removePersonalTheme(user);
  const page = await openPage({ token: user });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance' }, 'instance theme');
  await openSettings(page);
  const mark = () => page.evaluate(() => {
    const tabs = document.querySelectorAll('#settings-tabs-container .tdp-settings-tab');
    const tab = document.querySelector('#settings-tabs-container .tdp-settings-tab[data-tdp-key="personal"]');
    const dot = tab && tab.querySelector('.tdp-theme-dot');
    return { tabs: tabs.length, dot: !!dot, ring: !!dot && dot.classList.contains('tdp-theme-dot-instance') };
  });
  await waitFor('a ring on the user\'s Themes tab', async () => {
    const m = await mark();
    return m.tabs === 1 && m.dot && m.ring ? true : m;
  });
  await saveTheme(user, markerTheme('personal', {}, ['custom']), true);
  await expectParts(page, { vars: 'personal' }, 'personal theme');
  await waitFor('a dot once the user has a theme of their own', async () => {
    const m = await mark();
    return m.dot && !m.ring ? true : m;
  });
  await removePersonalTheme(user);
});

// Counts the frames in which the Settings tabs draw
async function countTabRenders(page) {
  await page.context().addInitScript(() => {
    window.tdpRenders = 0;
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = function (fn) {
      if (typeof fn === 'function' && fn.name === 'draw' && /\/static\/loader\.js/.test(new Error().stack || '')) {
        const run = fn;
        fn = function () { window.tdpRenders++; return run.apply(this, arguments); };
      }
      return raf.call(window, fn);
    };
  });
}

test('the Settings tabs schedule nothing while a chat page changes', async ({ admin }) => {
  try {
    const page = await openPage({ token: admin });
    await countTabRenders(page);
    await page.goto(BASE + '/');
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 1500));
    // Tokens arriving in a reply, as a page-wide observer sees them
    const renders = await page.evaluate(() => new Promise((resolve) => {
      const reply = document.createElement('div');
      document.querySelector('.app').appendChild(reply);
      const before = window.tdpRenders;
      let n = 0;
      const timer = setInterval(() => {
        const token = document.createElement('span');
        token.textContent = 'token ' + n++ + ' ';
        reply.appendChild(token);
      }, 20);
      setTimeout(() => { clearInterval(timer); reply.remove(); resolve(window.tdpRenders - before); }, 3000);
    }));
    console.log(`        ${renders} renders in 3s of chat changes, ${renders * 20} a minute`);
    if (renders > 2) throw new Error(`${renders} renders in 3s of chat changes`);
    await openSettings(page);
    await page.waitForSelector('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]', { timeout: WAIT_MS });
    // Or it counts nothing whatever they do
    if (await page.evaluate(() => window.tdpRenders) < 1) throw new Error('the tabs came without a frame that this test counts');
  } finally {
    await setValves(admin, {});
  }
});

test('/admin opens Settings, whose admin Themes tab has the designer', async ({ admin }) => {
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/admin');
  await loaderReady(page);
  await page.click('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]', { timeout: WAIT_MS });
  await page.waitForSelector('.tdp-settings-panel[data-tdp-key="admin"] iframe', { timeout: WAIT_MS });
  const designer = () => page.frames().find((f) => f.url().includes(ROUTE + '?embed=settings'));
  await waitFor('the designer in the admin Themes tab', async () => !!designer() || page.frames().map((f) => f.url()));
  await designer().waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('an app page does no theme work while nothing changes', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await expectParts(page, { vars: 'instance' });
  await new Promise((r) => setTimeout(r, 1500));
  // Each repaint touched <html>'s classes, which the bootloader took for a
  // mode switch and answered with another repaint, every frame
  const changes = await page.evaluate(() => new Promise((resolve) => {
    let n = 0;
    const seen = new MutationObserver((ms) => { n += ms.length; });
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    setTimeout(() => { seen.disconnect(); resolve(n); }, 2000);
  }));
  if (changes) throw new Error(`<html> changed ${changes} times in 2s with nothing happening`);
});

// The instance designer, opened the way the admin's browser opens it
async function openDesigner(admin, timezoneId) {
  const page = await openPage({ token: admin, timezoneId });
  // The designer page itself takes the sign-in cookie Open WebUI sets
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  // Let it settle: it saves the theme it opened with
  await new Promise((r) => setTimeout(r, 2500));
  return page;
}

// The instance theme's saved state, as the server delivers it
async function savedState(admin) {
  const res = await fetch(BASE + ROUTE + '/state.json', { headers: { Authorization: 'Bearer ' + admin }, cache: 'no-store' });
  return res.json();
}

// A theme whose modes run marker custom CSS and a marker Canvas FX script
const LIVE_CSS = 'html { --tdp-live: 1; }';
const LIVE_SCRIPT = 'self.onmessage = function () { /* tdp-live */ };';
function liveTheme(extra = {}) {
  const theme = markerTheme('instance', {
    customCssEnabled: true, customCSS: LIVE_CSS, autoScope: false,
    canvasEnabled: true, canvasScript: LIVE_SCRIPT,
  });
  const state = JSON.parse(theme.state);
  Object.assign(state, extra);
  return { ...theme, state: JSON.stringify(state) };
}

async function expectLiveThemeKept(admin, action) {
  // Long enough for the designer's debounced save to have landed
  await new Promise((r) => setTimeout(r, 3000));
  const state = await savedState(admin);
  const lost = MODES.filter((m) => !state[m] || state[m].customCSS !== LIVE_CSS || state[m].canvasScript !== LIVE_SCRIPT);
  if (lost.length) throw new Error(`${action} changed the live theme in ${lost.join(', ')}`);
}

test('a change in the designer reaches an open page in well under two seconds', async ({ admin }) => {
  await saveTheme(admin, liveTheme());
  const app = await openPage({ token: admin });
  await app.goto(BASE + '/');
  await loaderReady(app);
  await expectParts(app, { vars: 'instance' });
  const designer = await openDesigner(admin);
  await app.evaluate(() => {
    window.__tdpChanged = null;
    const style = document.getElementById('owui-dev-live-theme');
    new MutationObserver(() => { window.__tdpChanged = window.__tdpChanged || Date.now(); })
      .observe(style, { childList: true, characterData: true, subtree: true });
  });
  // Pages used to wait a random 0-2s before fetching, on top of a 250ms wait
  // before the designer saved, however few were open
  const tries = [];
  for (let i = 0; i < 3; i++) {
    await app.evaluate(() => { window.__tdpChanged = null; });
    const clicked = Date.now();
    await designer.evaluate(() => document.getElementById('toggle-custom-css').click());
    await app.waitForFunction(() => window.__tdpChanged, null, { timeout: WAIT_MS });
    tries.push(await app.evaluate(() => window.__tdpChanged) - clicked);
    await new Promise((r) => setTimeout(r, 500));
  }
  if (Math.max(...tries) > 1500) throw new Error('the change took ' + tries.join(', ') + 'ms to reach the page');
});

test('a palette slider repaints open pages while it moves, ahead of its save, and a save that fails takes it back', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  // Opened first: it saves the theme it opened with, which the page then shows.
  // The page is a tab of the same browser, as a person has them side by side.
  const designer = await openDesigner(admin);
  const app = await designer.context().newPage();
  app.errors = [];
  app.on('pageerror', (e) => app.errors.push(e.message));
  await app.goto(BASE + '/');
  await loaderReady(app);
  const base900 = () => app.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--app-base-900').trim());
  await waitFor('the designer\'s palette on the page', async () => !!(await base900()) || 'none');
  const saved = await base900();
  // Every save from here waits 4s, then fails
  await designer.route((u) => u.pathname === ROUTE, async (route) => {
    if (route.request().method() !== 'POST') return route.continue().catch(() => {});
    await new Promise((r) => setTimeout(r, 4000));
    await route.fulfill({ status: 500, body: '{}' }).catch(() => {});
  });
  const slide = (to) => designer.evaluate((v) => {
    const s = document.getElementById('sl-l');
    s.value = String(v);
    s.dispatchEvent(new Event('input'));
  }, to);
  for (const v of [24, 30, 36]) { await slide(v); await new Promise((r) => setTimeout(r, 60)); }
  // Within 2s, while every save is still held
  await waitFor('the page following the slider', async () => (await base900()) !== saved || 'still the saved palette', 2000);
  await waitFor('the saved palette back once the save fails', async () => (await base900()) === saved || await base900(), 15000);
  // The failed save left the designer in Draft, which stays in its own tab
  await waitFor('the failed save turned into a draft', async () => await inDraft(designer) || 'not in Draft');
  await slide(50);
  await new Promise((r) => setTimeout(r, 1500));
  if ((await base900()) !== saved) throw new Error('a draft\'s slider reached the page');
  for (const p of [app, designer]) if (p.errors.length) throw new Error('page errors: ' + p.errors.join(' | '));
});

test('a gradient slider repaints open pages while it moves, ahead of its save', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance', { gradientEnabled: true, gradientType: 'linear', gradientAngle: 135,
    gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }));
  // The designer saves the gradient it opened with, which the page then shows
  const designer = await openDesigner(admin);
  const app = await designer.context().newPage();
  app.errors = [];
  app.on('pageerror', (e) => app.errors.push(e.message));
  await app.goto(BASE + '/');
  await loaderReady(app);
  const image = () => app.evaluate(() => getComputedStyle(document.body).backgroundImage);
  await waitFor('the designer\'s gradient on the page', async () => (await image()).includes('gradient') || await image());
  const saved = await image();
  // Every save from here waits 4s
  await designer.route((u) => u.pathname === ROUTE, async (route) => {
    if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 4000));
    await route.continue().catch(() => {});
  });
  for (const v of [200, 240, 280]) {
    await designer.evaluate((to) => {
      const s = document.getElementById('sl-gradient-angle');
      s.value = String(to);
      s.dispatchEvent(new Event('input'));
    }, v);
    await new Promise((r) => setTimeout(r, 60));
  }
  // Within 2s, while every save is still held
  await waitFor('the page following the slider', async () => (await image()) !== saved || 'still the saved gradient', 2000);
  const live = await image();
  if (!live.includes('280deg')) throw new Error('the page isn\'t at the slider\'s last place: ' + live);
  // The save from the slider's first move lands after it moved on, and the
  // page keeps the last place through its refetch
  for (let t = 0; t < 12000; t += 250) {
    if ((await image()) !== live) throw new Error('the page went back from where the slider stopped: ' + await image());
    await new Promise((r) => setTimeout(r, 250));
  }
  for (const p of [app, designer]) if (p.errors.length) throw new Error('page errors: ' + p.errors.join(' | '));
});

test('turning Surfaces on and moving one of its sliders repaints open pages ahead of the save', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const designer = await openDesigner(admin);
  const app = await designer.context().newPage();
  app.errors = [];
  app.on('pageerror', (e) => app.errors.push(e.message));
  await app.goto(BASE + '/');
  await loaderReady(app);
  const themeCss = () => app.evaluate(() => (document.getElementById('owui-dev-live-theme') || {}).textContent || '');
  await waitFor('the designer\'s theme on the page', async () => (await themeCss()).includes('OWUI_LIVE_SURFACES_START') || 'no Surfaces marks yet');
  // Every save from here waits 4s
  await designer.route((u) => u.pathname === ROUTE, async (route) => {
    if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 4000));
    await route.continue().catch(() => {});
  });
  await designer.evaluate(() => {
    document.getElementById('toggle-surfaces').click();
    const s = document.getElementById('sl-surfaceSidebarOpacity');
    s.value = '37';
    s.dispatchEvent(new Event('input', { bubbles: true }));
  });
  // Within 2s, while every save is still held
  await waitFor('the page glazing the sidebar', async () => (await themeCss()).includes(' 37%, transparent)') || 'not yet', 2000);
  await waitFor('the saved Surfaces', async () => (await savedState(admin)).dark?.surfaceSidebarOpacity === 37 || 'not yet', 15000);
  await new Promise((r) => setTimeout(r, 1500));
  if (!(await themeCss()).includes(' 37%, transparent)')) throw new Error('the save took the sidebar\'s glass away');
  for (const p of [app, designer]) if (p.errors.length) throw new Error('page errors: ' + p.errors.join(' | '));
});

test('a palette slider leaves a page that shows another theme alone', async ({ admin }) => {
  await setValves(admin, { allow_personal_themes: true });
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveTheme(admin, markerTheme('personal'), true);
    // The instance theme's designer, and a tab of the same browser
    const designer = await openDesigner(admin);
    const app = await designer.context().newPage();
    app.errors = [];
    app.on('pageerror', (e) => app.errors.push(e.message));
    await app.goto(BASE + '/');
    await loaderReady(app);
    await expectParts(app, { vars: 'personal' });
    await designer.evaluate(() => {
      const s = document.getElementById('sl-l');
      s.value = '45';
      s.dispatchEvent(new Event('input'));
    });
    await new Promise((r) => setTimeout(r, 1500));
    await expectParts(app, { vars: 'personal' });
    for (const p of [app, designer]) if (p.errors.length) throw new Error('page errors: ' + p.errors.join(' | '));
  } finally {
    await removePersonalTheme(admin);
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
});

// Notes every change of what `look` says about a page, one that lasts a single frame included
function film(page, look) {
  return page.evaluate((source) => {
    const now = new Function('return (' + source + ')()');
    window.__tdpFilm = [];
    (function next() {
      const said = String(now());
      if (said !== window.__tdpFilm.at(-1)) window.__tdpFilm.push(said);
      requestAnimationFrame(next);
    })();
  }, look.toString());
}
const HUE = () => /([\d.]+)\)$/.exec(getComputedStyle(document.documentElement).getPropertyValue('--app-base-900').trim())?.[1];
const HAS_GRADIENT = () => getComputedStyle(document.body).backgroundImage.includes('gradient') ? 'gradient' : 'none';
const huedTheme = (h, more = {}) => ({ css: '/* made anew by the designer */', state: JSON.stringify(Object.fromEntries(MODES.map((mode) => [mode, { h, c: 60, l: 30, paletteEnabled: true, autoScope: false, ...more }]))) });
const slideHue = (page, to) => page.evaluate((v) => {
  document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  const s = document.getElementById('sl-h');
  s.value = String(v);
  for (const type of ['input', 'change']) s.dispatchEvent(new Event(type, { bubbles: true }));
}, to);
// Holds what a page sends to be saved, from now on
async function delaySaves(page, ms) {
  await page.route((u) => u.pathname === ROUTE || u.pathname === ROUTE + '/me', async (route) => {
    if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, ms));
    await route.continue().catch(() => {});
  });
}

test('a gradient switched off right after it was switched on goes at once and doesn\'t come back, and "Sign-in only" hides it at once', async ({ admin }) => {
  await saveTheme(admin, huedTheme(200, { gradientType: 'linear', gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }));
  const designer = await openDesigner(admin);
  const app = await designer.context().newPage();
  await app.goto(BASE + '/');
  await loaderReady(app);
  await waitFor('the page without a gradient', async () => await app.evaluate(HAS_GRADIENT) === 'none' || 'gradient');
  await film(app, HAS_GRADIENT);
  const click = (selector) => designer.evaluate((s) => { document.dispatchEvent(new Event('pointerdown', { bubbles: true })); document.querySelector(s).click(); }, selector);
  // A page that reads the theme between two saves gets the first of them
  const readNow = () => app.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await click('#toggle-gradient-bg');
  await waitFor('the gradient saved', async () => (await savedState(admin)).dark?.gradientEnabled === true || 'not yet');
  await delaySaves(designer, 3500);
  await click('#toggle-gradient-bg');
  for (let i = 0; i < 4; i++) { await new Promise((r) => setTimeout(r, 250)); await readNow(); }
  await waitFor('the gradient saved as off', async () => (await savedState(admin)).dark?.gradientEnabled === false || 'not yet');
  await new Promise((r) => setTimeout(r, 2500));
  await click('#toggle-gradient-bg');
  // Within 3s, while the save is held
  await waitFor('the gradient on the page', async () => await app.evaluate(HAS_GRADIENT) === 'gradient' || 'none', 3000);
  await new Promise((r) => setTimeout(r, 2500));
  await click('[data-where="gradient"] [data-where-value="auth"]');
  await waitFor('it gone from the page', async () => await app.evaluate(HAS_GRADIENT) === 'none' || 'gradient', 3000);
  if ((await savedState(admin)).dark.gradientAuthOnly) throw new Error('it went with the save only');
  for (let i = 0; i < 4; i++) { await readNow(); await new Promise((r) => setTimeout(r, 1500)); }
  const seen = await app.evaluate(() => window.__tdpFilm);
  if (seen.join() !== 'none,gradient,none,gradient,none') throw new Error('the page had: ' + seen.join(', then '));
});

test('a designer that opens in another tab leaves the theme saved meanwhile on every page, a personal one too', async ({ admin }) => {
  await saveTheme(admin, huedTheme(200));
  await saveTheme(admin, huedTheme(300), true);
  try {
    const designer = await openPage({ token: admin });
    await designer.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await designer.goto(BASE + ROUTE + '?scope=me');
    await designer.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2000));
    const app = await designer.context().newPage(), late = await designer.context().newPage();
    await app.goto(BASE + '/');
    await loaderReady(app);
    await waitFor('the own theme', async () => await app.evaluate(HUE) === '300' || await app.evaluate(HUE));
    await film(app, HUE);
    // This one is made with the theme as it is now, and arrives once a newer one is saved
    let arrives;
    const saved = new Promise((r) => { arrives = r; });
    await late.route((u) => u.pathname === ROUTE, async (route) => {
      if (route.request().method() !== 'GET') return route.continue().catch(() => {});
      const page = await route.fetch();
      await saved;
      await route.fulfill({ response: page }).catch(() => {});
    });
    const opening = late.goto(BASE + ROUTE + '?scope=me');
    await new Promise((r) => setTimeout(r, 1000));
    await slideHue(designer, 40);
    await waitFor('the newer theme on the page', async () => await app.evaluate(HUE) === '40' || await app.evaluate(HUE));
    await new Promise((r) => setTimeout(r, 1000));
    arrives();
    await opening;
    await new Promise((r) => setTimeout(r, 6000));
    const seen = await app.evaluate(() => window.__tdpFilm);
    if (seen.join() !== '300,40') throw new Error('the page had the hues ' + seen.join(', then '));
  } finally {
    await removePersonalTheme(admin);
  }
});

// Like a CDN with a rule for every .css: the first answer of an address is the only one, whatever its headers say
async function keepCss(context) {
  const kept = new Map();
  await context.route((u) => /\.css$/.test(u.pathname) && u.pathname.startsWith(ROUTE), async (route) => {
    const url = route.request().url();
    if (!kept.has(url)) {
      // Not compressed, since Playwright doesn't unpack every kind
      const answer = await route.fetch({ headers: { ...route.request().headers(), 'accept-encoding': 'identity' } });
      kept.set(url, { status: answer.status(), headers: answer.headers(), body: await answer.body() });
    }
    await route.fulfill(kept.get(url)).catch(() => {});
  });
}

// With its color in the css already, and not only once a designer has opened it
const colored = (h) => ({ ...huedTheme(h), css: `:root { --app-base-900: oklch(0.3 0.06 ${h}) !important; }` });
for (const personal of [true, false]) {
  test(`behind a CDN that keeps every .css, ${personal ? 'a personal' : 'the instance'} theme changed in Settings stays on, after a reload too`, async ({ admin }) => {
    await saveTheme(admin, colored(200));
    if (personal) await saveTheme(admin, colored(300), true);
    const before = personal ? '300' : '200';
    try {
      const page = await openPage({ token: admin });
      await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
      await keepCss(page.context());
      await page.goto(BASE + '/');
      await loaderReady(page);
      await waitFor('the saved theme', async () => await page.evaluate(HUE) === before || await page.evaluate(HUE));
      await openSettings(page);
      await page.click(`#settings-tabs-container .tdp-settings-tab[data-tdp-key="${personal ? 'personal' : 'admin'}"]`, { timeout: WAIT_MS });
      const designer = () => page.frames().find((f) => f.url().includes('embed=settings') && f.url().includes('scope=me') === personal);
      await waitFor('the designer', async () => Boolean(designer()) || 'none');
      await designer().waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
      await new Promise((r) => setTimeout(r, 1500));
      await film(page, HUE);
      await slideHue(designer(), 40);
      await waitFor('the new color on the page', async () => await page.evaluate(HUE) === '40' || await page.evaluate(HUE));
      await new Promise((r) => setTimeout(r, 4000));
      const seen = await page.evaluate(() => window.__tdpFilm);
      if (seen.join() !== `${before},40`) throw new Error('the page had the hues ' + seen.join(', then '));
      await page.reload();
      await loaderReady(page);
      await new Promise((r) => setTimeout(r, 2500));
      if (await page.evaluate(HUE) !== '40') throw new Error(`after a reload the page has the hue ${await page.evaluate(HUE)}`);
    } finally {
      await removePersonalTheme(admin);
    }
  });
}

test('the script of the old Theme Designer Pro Tool leaves the page, and a personal theme stays on beside the Tool', async ({ admin }) => {
  const id = 'theme_designer_pro_tool', inPage = async () => (await (await fetch(BASE + '/')).text()).includes('owui-theme-bootloader');
  await saveTheme(admin, colored(200));
  await saveTheme(admin, colored(300), true);
  try {
    const made = await api('POST', '/api/v1/tools/create', { id, name: 'Theme Designer Pro', meta: { description: 'x' },
      content: fs.readFileSync(path.join(__dirname, '..', '..', 'tools', 'theme_designer_pro.py'), 'utf8') }, admin);
    if (made.status !== 200) throw new Error('Could not install the Tool: ' + JSON.stringify(made.json));
    await waitFor('the page without its script', async () => !await inPage() || 'still in it', 5000);
    const page = await openThemed(admin);
    await waitFor('the own theme', async () => await page.evaluate(HUE) === '300' || await page.evaluate(HUE));
    await film(page, HUE);
    await settle(4500);  // it did this every two seconds
    const seen = await page.evaluate(() => window.__tdpFilm);
    if (seen.join() !== '300') throw new Error('the page had the hues ' + seen.join(', then '));
  } finally {
    await api('DELETE', `/api/v1/tools/id/${id}/delete`, undefined, admin);
    await removePersonalTheme(admin);
  }
});

test('with nothing in between that keeps copies, a page asks for each file of a theme at its own address only', async ({ admin }) => {
  await saveTheme(admin, colored(200));
  const page = await openPage({ token: admin }), asked = [];
  page.on('request', (r) => { if (/\/(theme\.css|state\.json)/.test(r.url())) asked.push(r.url()); });
  const settled = async (what, hue) => {
    await waitFor(what, async () => await page.evaluate(HUE) === hue || await page.evaluate(HUE));
    await new Promise((r) => setTimeout(r, 1500));
  };
  await page.goto(BASE + '/');
  await loaderReady(page);
  await settled('the theme', '200');
  await page.reload();  // the browser has both files, and the server says they are still right
  await loaderReady(page);
  await settled('the theme after a reload', '200');
  await saveTheme(admin, colored(40));
  await settled('the next theme', '40');
  const past = asked.filter((url) => url.includes('?'));
  if (past.length || asked.length < 6) throw new Error(`${asked.length} requests, past a copy: ${past.join(' ') || 'none'}`);
});

test('a tab nobody looks at gives its connection back, so that many of them leave Open WebUI its own, and hears of everything again in front', async ({ admin }) => {
  await saveTheme(admin, markerTheme('before'));
  const page = await openThemed(admin, (p) => p.addInitScript(() => {
    const Original = window.EventSource;
    window.__tdpStreams = [];
    window.EventSource = class extends Original { constructor(...args) { super(...args); window.__tdpStreams.push(this); } };
  }));
  const open = () => page.evaluate(() => window.__tdpStreams.filter((s) => s.readyState !== 2).length);
  if (await open() !== 1) throw new Error(`the page has ${await open()} streams`);
  await setVisibility(page, 'hidden');
  await new Promise((r) => setTimeout(r, 3000));
  if (await open() !== 1) throw new Error('its stream went after a look at another tab');
  await setVisibility(page, 'visible');
  await setVisibility(page, 'hidden');
  await waitFor('its stream closed', async () => await open() === 0 || 'open');
  await saveTheme(admin, markerTheme('after'));
  await setVisibility(page, 'visible');
  await expectParts(page, { vars: 'after' }, 'the theme saved meanwhile');
  if (await open() !== 1) throw new Error(`${await open()} streams in front again`);
  await saveTheme(admin, markerTheme('later'));
  await expectParts(page, { vars: 'later' }, 'a theme saved after that');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a reset leaves the palette off, switching it on changes no color of Open WebUI\'s, and its first change switches it on', async ({ admin }) => {
  const STEPS_READ = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950, 1000];
  // Each step as the pixel it makes, and the page, the sidebar and the text as they are painted
  const colors = async (mode) => {
    const page = await openThemed(admin, (p) => p.addInitScript((m) => localStorage.setItem('theme', m), mode));
    const said = await page.evaluate((steps) => {
      const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), probe = document.body.appendChild(document.createElement('i'));
      const pixel = (color) => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = color; paint.fillRect(0, 0, 1, 1); return paint.getImageData(0, 0, 1, 1).data.join(); };
      const step = (n) => { probe.style.color = `var(--color-base-${n})`; return pixel(getComputedStyle(probe).color); };
      const { backgroundColor, color } = getComputedStyle(document.body), sidebar = document.getElementById('sidebar');
      return JSON.stringify({ steps: steps.map((n) => `${n}: ${step(n)}`), page: pixel(backgroundColor), text: pixel(color), sidebar: sidebar && pixel(getComputedStyle(sidebar).backgroundColor) });
    }, STEPS_READ);
    await page.context().close();
    return said;
  };
  await saveTheme(admin, huedTheme(200));
  const designer = await openDesigner(admin);
  const isOn = () => designer.isChecked('#toggle-palette-enabled');
  const click = (id) => designer.evaluate((i) => document.getElementById(i).click(), id);
  for (const [button, confirm] of [['reset-mode-btn', 'confirm-reset-btn'], ['nuclear-btn', 'confirm-nuclear-btn']]) {
    await slideHue(designer, 120);
    await waitFor('the palette in use', async () => await isOn() || 'off');
    await click(button);
    await click(confirm);
    await waitFor(`the palette off after ${button}`, async () => !await isOn() || 'on', 3000);
  }
  await waitFor('the reset saved', async () => (await savedState(admin)).light?.paletteEnabled === false || 'not yet');
  const own = [await colors('dark'), await colors('light')];
  // Both modes: the button of Light, then the switch again
  await click('toggle-palette-enabled');
  await designer.click('.mode-btn[data-mode="light"]');
  await click('toggle-palette-enabled');
  await waitFor('both palettes saved as on', async () => { const { dark, light } = await savedState(admin); return (dark.paletteEnabled && light.paletteEnabled) || 'not yet'; });
  const on = [await colors('dark'), await colors('light')];
  if (own.join('\n') !== on.join('\n')) throw new Error(`Open WebUI has\n${own.join('\n')}\nand with the palette on\n${on.join('\n')}`);

  // Off once more, and then a slider, a step's own color: each switches an untouched one on, and leaves one alone that somebody made
  for (const change of ['slider', 'step']) {
    await click('nuclear-btn');
    await click('confirm-nuclear-btn');
    await waitFor('the palette off', async () => !await isOn() || 'on', 3000);
    if (change === 'slider') await slideHue(designer, 90);
    else await designer.evaluate(() => { const field = document.querySelector('#variable-grid .var-picker'); field.value = '#ff8800'; for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true })); });
    if (!await isOn()) throw new Error(`a ${change} left the palette off`);
    await click('toggle-palette-enabled');
    await slideHue(designer, 45);
    if (await isOn()) throw new Error('a slider switched a palette on that was switched off with its colors');
  }
  expectNoErrors(designer);
});

// A code save whose source ends every open stream when it runs, as a restart does
const END_STREAMS = '\nfrom open_webui.main import app as _tdp_app\n' +
  'end_streams(Now(_tdp_app))\n';

async function saveCode(admin, content) {
  const form = { id: FUNCTION_ID, name: 'Theme Designer Pro', content, meta: { description: 'End-to-end tests' } };
  const res = await api('POST', `/api/v1/functions/id/${FUNCTION_ID}/update`, form, admin);
  if (res.status !== 200) throw new Error('Could not save the function: ' + JSON.stringify(res.json));
}

// How long after `since` (or after its stream reopened, with reopened) each
// page asked for the theme
async function refetchDelays(pages, since, reopened) {
  const delays = await Promise.all(pages.map((p) => p.evaluate(([t, reopened]) => {
    const from = reopened ? window.__tdpOpens.find((o) => o > t) : t;
    const hit = from === undefined ? undefined : window.__tdpFetches.find((f) => f >= from);
    return hit === undefined ? null : hit - from;
  }, [since, reopened])));
  if (delays.includes(null)) throw new Error('a page never refetched: ' + JSON.stringify(delays));
  return delays;
}

// Each page's refetch is counted from its own reconnect, which the browser
// times. A reconnect resyncs over _RESYNC_SPREAD (2s); the reset broadcast
// over _refetch_spread, 64ms for these eight pages. Eight uniform delays fall
// within 8ms of each other with odds of about 4e-6 over 64ms and 1e-16 over
// 2s; before, they fell within 1ms (reconnect) and 0ms (reset).
async function expectSpreadRefetches(admin, personal) {
  if (!personal) await setValves(admin, { allow_personal_themes: false });
  try {
    await saveTheme(admin, markerTheme('instance'));
    const pages = [];
    for (let i = 0; i < 8; i++) {
      const page = await openPage({ token: admin });
      await page.addInitScript((route) => {
        window.__tdpFetches = [];
        window.__tdpOpens = [];
        const fetch = window.fetch;
        window.fetch = function (url) {
          const u = String((url && url.url) || url);
          if (u.includes(route) && !u.includes('/events')) window.__tdpFetches.push(Date.now());
          return fetch.apply(this, arguments);
        };
        const ES = window.EventSource;
        window.EventSource = function (url, init) {
          const es = new ES(url, init);
          es.addEventListener('open', () => window.__tdpOpens.push(Date.now()));
          return es;
        };
        window.EventSource.prototype = ES.prototype;
        window.EventSource.CLOSED = ES.CLOSED;
      }, ROUTE);
      await page.goto(BASE + '/');
      await loaderReady(page);
      await expectParts(page, { vars: 'instance' });
      pages.push(page);
    }
    if ((await Promise.all(pages.map((p) => p.evaluate(() => document.visibilityState)))).some((v) => v !== 'visible')) {
      throw new Error('a page is hidden, so it would not refetch at all');
    }
    const content = fs.readFileSync(FUNCTION_FILE, 'utf8');
    const delays = {};
    // A run killed between these two saves leaves the trailer installed, and
    // every save of the function then ends every stream; the next run's
    // installFunction saves the clean source again
    let failure = null;
    try {
      const since = Date.now();
      await saveCode(admin, content + END_STREAMS);
      await waitFor('a refetch on every page', () => refetchDelays(pages, since, true).then(() => true, (e) => e.message), 30000);
      delays.reconnect = await refetchDelays(pages, since, true);
    } catch (e) {
      failure = e;
    }
    try {
      await saveCode(admin, content);
    } catch (e) {
      if (!failure) throw e;
      console.log('        restoring the function failed too: ' + e.message);
    }
    if (failure) throw failure;
    await new Promise((r) => setTimeout(r, 2000));
    const since = Date.now();
    await api('POST', ROUTE, { reset: true }, admin);
    await new Promise((r) => setTimeout(r, 2000));
    delays.reset = await refetchDelays(pages, since, false);
    console.log('        refetch delays (ms):', JSON.stringify(delays));
    const bunched = Object.keys(delays).filter((k) => Math.max(...delays[k]) - Math.min(...delays[k]) < 8);
    if (bunched.length) throw new Error(bunched.join(' and ') + ': every page refetched within 8ms of the others');
  } finally {
    if (!personal) await setValves(admin, {});
  }
}

test('a reconnect and a Global Reset spread their refetches instead of sending every page at once', ({ admin }) =>
  expectSpreadRefetches(admin, true));

test('with personal themes off, a reconnect and a Global Reset spread their refetches too', ({ admin }) =>
  expectSpreadRefetches(admin, false));

test('Wipe CSS Snippets and Wipe Canvas Presets leave the live theme alone', async ({ admin }) => {
  await saveTheme(admin, liveTheme());
  // No CSS snippets ship with the designer, so the library gets one to wipe
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ css_presets: [{ name: 'A snippet', code: '.markdown-prose { letter-spacing: 0.01em; }' }] }) }, admin);
  const page = await openDesigner(admin);
  for (const kind of ['css', 'canvas']) {
    await page.evaluate((k) => document.getElementById('delete-all-' + k + '-btn').click(), kind);
    await page.waitForSelector('#confirm-delete-all-' + kind + '-btn', { state: 'visible', timeout: WAIT_MS });
    await page.click('#confirm-delete-all-' + kind + '-btn');
    await expectLiveThemeKept(admin, kind === 'css' ? 'Wipe CSS Snippets' : 'Wipe Canvas Presets');
  }
});

test('deleting the gallery theme a mode came from leaves the live theme alone', async ({ admin }) => {
  const fromFirst = { type: 'snapshot', id: 0 };
  const theme = liveTheme({ _activeThemeRef: { dark: fromFirst, oled: fromFirst, light: fromFirst, her: fromFirst } });
  await saveTheme(admin, theme);
  // The gallery entry every mode came from, in the instance library
  const modes = JSON.parse(theme.state);
  const entry = { name: 'Gallery entry', dark: modes.dark, light: modes.light, oled: modes.oled, her: modes.her };
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry] }) }, admin);
  const page = await openDesigner(admin);
  const count = await page.evaluate(() => Number(document.getElementById('library-count').textContent) || 0);
  if (!count) throw new Error('the gallery is empty, nothing to delete');
  await page.$eval('#snapshot-list .preset-btn[data-index="0"] .delete-snapshot', (b) => b.click());
  await page.waitForSelector('#confirm-delete-btn', { state: 'visible', timeout: WAIT_MS });
  await page.click('#confirm-delete-btn');
  await expectLiveThemeKept(admin, 'Deleting the gallery theme');
});

test('Apply Library Theme marks every part a gallery theme differs in', async ({ admin }) => {
  const theme = markerTheme('instance');
  await saveTheme(admin, theme);
  const live = JSON.parse(theme.state);
  const entry = { name: 'Aurora' };
  MODES.forEach((m) => { entry[m] = { ...live[m], paletteEnabled: false, surfacesEnabled: true, surfaceSidebarOpacity: 40 }; });
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry] }) }, admin);
  const page = await openDesigner(admin);
  await page.click('#snapshot-list .preset-btn[data-index="0"] .card-apply');
  await page.waitForSelector('#sync-badge-surfaces', { state: 'visible', timeout: WAIT_MS });
  const differs = await page.evaluate(() => Object.fromEntries(['palette', 'overrides', 'css', 'canvas', 'gradient', 'surfaces', 'auth']
    .map((k) => [k, document.getElementById('sync-badge-' + k).classList.contains('diff-detected')])));
  const want = { palette: true, overrides: false, css: false, canvas: false, gradient: false, surfaces: true, auth: false };
  if (JSON.stringify(differs) !== JSON.stringify(want)) throw new Error('parts marked as different: ' + JSON.stringify(differs));
  await page.click('#sync-badge-palette');
  const palette = await page.$eval('#sync-diff-palette', (p) => p.textContent);
  if (!/Palette: on→off/.test(palette)) throw new Error('the palette diff does not show the switch: ' + palette);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('the designer opens without errors and with nothing to undo', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  // Undo as far as it goes: the history used to start from defaults or an
  // old copy of the theme, and undoing back to it published that
  const theme = () => page.evaluate(() => JSON.parse(localStorage.getItem('owui_dev_theme_v1') || '{}').dark || null);
  const before = JSON.stringify(await theme());
  for (let i = 0; i < 10 && await page.$eval('#undo-btn', (b) => !b.disabled); i++) {
    await page.click('#undo-btn');
    await new Promise((r) => setTimeout(r, 400));
  }
  if (JSON.stringify(await theme()) !== before) throw new Error('Undo right after opening changed the theme');
  // With personal themes on, an instance save reaches only people without one
  const tip = await page.$eval('#inactive-badge', (b) => b.getAttribute('data-tooltip') || '');
  if (!/using a theme of their own/.test(tip)) throw new Error('the badge says a save reaches: ' + tip);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a theme keeps its OLED and Her through every save, and neither the designer nor a page has anything of them', async ({ admin }) => {
  const own = { oled: { h: 11, c: 21, l: 0, customCSS: '.tdp-oled { color: red; }', customCssEnabled: true }, her: { h: 13, c: 23, l: 33 } };
  try {
    await saveTheme(admin, withModes(markerTheme('instance', { h: 120 }), own));
    const kept = async () => { const { oled, her } = await savedState(admin); return Object.entries(own).every(([mode, of]) => Object.entries(of).every(([key, value]) => ({ oled, her })[mode]?.[key] === value)) || JSON.stringify({ oled, her }).slice(0, 300); };
    const page = await openWatchedDesigner(admin);
    const buttons = await page.$$eval('.mode-btn', (all) => all.map((b) => b.dataset.mode).join());
    if (buttons !== 'system,dark,light') throw new Error('the designer has these modes: ' + buttons);
    await waitFor('both after the designer opened', kept);
    await page.evaluate(() => { const s = document.getElementById('sl-h'); s.value = '200'; s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); });
    await waitFor('the change', async () => (await savedState(admin)).dark.h === 200 || (await savedState(admin)).dark.h);
    if (await kept() !== true) throw new Error('a change of Dark changed them: ' + await kept());
    const css = await (await fetch(BASE + ROUTE + '/theme.css', { cache: 'no-store' })).text();
    if (!css.includes('data-theme="system"') || /tdp-oled|OLED DARK MODE|HER MODE/.test(css)) throw new Error('the CSS of pages is not that of Dark and Light alone');
    // What every page starts with has no use for them either
    const loader = await (await fetch(BASE + '/static/loader.js', { cache: 'no-store' })).text();
    if (loader.includes('tdp-oled')) throw new Error('loader.js carries the OLED of the theme');
    // One saved in this browser by an older Open WebUI: the designer opens on Dark and saves neither name
    await page.evaluate(() => localStorage.setItem('theme', 'oled-dark'));
    await page.reload();
    await designerSettled(page);
    const mode = await page.evaluate(() => [document.querySelector('.mode-btn.active').dataset.mode, localStorage.getItem('theme')].join());
    if (mode !== 'dark,dark') throw new Error('from OLED Dark the designer opened in ' + mode);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

// Presses Tab (or Shift+Tab) until the focused element matches `selector`,
// the way someone without a mouse gets to a control
async function tabTo(page, selector, key = 'Tab') {
  for (let i = 0; i < 400; i++) {
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return;
    await page.keyboard.press(key);
  }
  throw new Error(`${key} never reached ${selector}`);
}

// A library of two themes whose palettes differ in hue, so a save shows
// which one reached the server
async function keyboardLibrary(admin) {
  await saveTheme(admin, markerTheme('instance'));
  const live = JSON.parse(markerTheme('instance').state);
  const entry = (name, h) => ({ name, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) });
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry('Ember', 20), entry('Lagoon', 190)] }) }, admin);
}

async function libraryNames(admin) {
  const res = await api('GET', ROUTE + '/library.json', undefined, admin);
  return ((res.json && res.json.snapshots) || []).map((t) => t.name);
}

test('a library that isn\'t a JSON object is refused and the saved one stays', async ({ admin, user }) => {
  for (const [url, token] of [[ROUTE, admin], [ROUTE + '/me', user]]) {
    const saved = JSON.stringify({ snapshots: [], saved: Date.now() });
    const ok = await api('POST', url, { css: '', state: '', library: saved }, token);
    if (ok.status !== 200) throw new Error(`${url}: a library save answered ${ok.status}`);
    for (const library of ['{"snapshots": [', '[1]', { snapshots: [] }, [1], 5]) {
      const res = await api('POST', url, { css: '', state: '', library }, token);
      if (res.status !== 400) throw new Error(`${url}: ${JSON.stringify(library)} answered ${res.status}`);
    }
    const now = await api('GET', url + '/library.json', undefined, token);
    if (JSON.stringify(now.json) !== saved) throw new Error(`${url}: the saved library changed to ${JSON.stringify(now.json)}`);
  }
});

test('the designer\'s tabs work from the keyboard', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  await tabTo(page, '.tab');
  const expectTab = async (key, want) => {
    if (key) await page.keyboard.press(key);
    const got = await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('.tab')];
      const focused = document.activeElement;
      const panel = document.getElementById(focused.getAttribute('aria-controls'));
      return {
        focused: focused.dataset.tab,
        selected: tabs.filter((t) => t.getAttribute('aria-selected') === 'true').map((t) => t.dataset.tab).join(),
        tabStops: tabs.filter((t) => t.tabIndex === 0).map((t) => t.dataset.tab).join(),
        panelShown: !!panel && panel.style.display !== 'none' && panel.getAttribute('aria-labelledby') === focused.id,
      };
    });
    if (got.focused !== want || got.selected !== want || got.tabStops !== want || !got.panelShown) {
      throw new Error(`after ${key || 'Tab'}: ${JSON.stringify(got)}, wanted ${want} focused, selected and shown`);
    }
  };
  await expectTab(null, 'themes');
  await expectTab('ArrowRight', 'lch');
  await expectTab('End', 'backgrounds');
  await expectTab('ArrowRight', 'themes');
  await expectTab('ArrowLeft', 'backgrounds');
  await expectTab('Home', 'themes');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

testInChrome('icon buttons and sliders have names, Tab skips a closed search box and keyboard focus shows the tooltip', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  // Narrow, as in the Settings window, where the header buttons lose their text
  await page.setViewportSize({ width: 720, height: 800 });
  const cdp = await page.context().newCDPSession(page);
  const nameOf = async (selector) => {
    let name;
    // DevTools forgets its numbers for the elements when the page is drawn anew in between
    await waitFor(`DevTools finds ${selector}`, async () => {
      try {
        const { root } = await cdp.send('DOM.getDocument');
        const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
        const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
        name = nodes[0].name?.value || '';
        return true;
      } catch (error) {
        if (!/Could not find node/.test(error.message)) throw error;
        return error.message;
      }
    });
    return name;
  };
  const unnamed = [];
  for (const selector of ['#json-view-btn', '#docs-modal-btn', '#theme-search-toggle-btn', '#theme-sort-btn', '#import-json-btn',
    '#delete-all-themes-btn', '#community-refresh-btn']) {
    if (!/[a-z]{3}/i.test(await nameOf(selector))) unnamed.push(selector);
  }
  await page.click('#tab-btn-lch');
  for (const selector of ['#sl-h', '#sl-c', '#sl-l', '.var-picker[data-var="--color-gray-50"]']) {
    if (!/[a-z]{3}/i.test(await nameOf(selector))) unnamed.push(selector);
  }
  if (unnamed.length) throw new Error('no name: ' + unnamed.join(', '));

  await page.click('#tab-btn-themes');
  await page.focus('#theme-search-toggle-btn');
  await page.keyboard.press('Shift+Tab');
  const before = await page.evaluate(() => document.activeElement.id);
  if (before === 'theme-search-input') throw new Error('Shift+Tab from the search button reached the closed search box');
  await tabTo(page, '#theme-sort-btn');
  const tip = await page.evaluate(() => { const t = document.querySelector('.owui-tooltip'); return t.classList.contains('visible') ? t.textContent : ''; });
  if (tip !== 'Default Sort') throw new Error(`keyboard focus on the sort button showed ${JSON.stringify(tip)}`);
  // Activated from the keyboard, it shows its new label at once
  await page.keyboard.press('Enter');
  const tipSorted = await page.evaluate(() => { const t = document.querySelector('.owui-tooltip'); return t.classList.contains('visible') ? t.textContent : ''; });
  const nameSorted = await nameOf('#theme-sort-btn');
  if (tipSorted !== 'Sort Ascending' || nameSorted !== 'Sort Ascending') throw new Error(`after Enter the sort button showed ${JSON.stringify(tipSorted)}, named ${JSON.stringify(nameSorted)}`);
  await page.keyboard.press('Tab');
  const tipAfter = await page.evaluate(() => document.querySelector('.owui-tooltip').textContent);
  if (/Sort/.test(tipAfter)) throw new Error('the tooltip stayed after focus moved on');

  // Opened, the search box takes focus and stays in the Tab order until closed again
  await page.click('#theme-search-toggle-btn');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const open = await page.evaluate(() => document.activeElement.id);
  await page.keyboard.press('Escape');
  const closed = await page.evaluate(() => document.getElementById('theme-search-input').tabIndex);
  if (open !== 'theme-search-input' || closed !== -1) throw new Error(`open search box focus ${open}, tabIndex once closed ${closed}`);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a pasted gradient backup is offered for import like the other backups', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const backup = { gradient_presets: [{ name: 'Pasted Conic', type: 'conic', angle: 30, intensity: 85, animation: false, speed: 8,
    stops: [{ color: '#112233', position: 0 }, { color: '#445566', position: 100 }] }], isGradientBackup: true, version: '1' };
  await pasteText(page, JSON.stringify(backup));
  if (!await page.isVisible('#import-clipboard-modal')) throw new Error('the paste was ignored');
  await page.click('#clipboard-import-noapply-btn');
  await waitFor('the pasted preset in the gradient gallery', async () =>
    (await page.evaluate(() => document.getElementById('tab-bg').textContent.includes('Pasted Conic'))) || 'not there');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a legacy single-palette theme reads the same from the gallery, a backup and a paste', async ({ admin }) => {
  // The live theme saved in the legacy format, without a chroma
  await saveTheme(admin, { ...markerTheme('instance'), state: JSON.stringify({ h: 40, l: 20 }) });
  const live = JSON.parse(markerTheme('instance').state);
  // A legacy entry without a chroma, a theme with modes and a stray top-level
  // hue, and one with only a dark mode and a stray hue
  const stray = { name: 'Stray', h: 5, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h: 77 }])) };
  const partial = { name: 'Partial', h: 9, dark: { ...live.dark, customCSS: '.partial-dark { color: red; }' } };
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [{ name: 'Old', h: 30, l: 20 }, stray, partial] }) }, admin);
  const page = await openDesigner(admin);
  const library = async () => ((await api('GET', ROUTE + '/library.json', undefined, admin)).json || {}).snapshots || [];
  await waitFor('the migrated gallery saved', async () => {
    const lib = await library();
    const old = lib.find((t) => t.name === 'Old'), kept = lib.find((t) => t.name === 'Stray'), half = lib.find((t) => t.name === 'Partial');
    return (!!old && typeof old.dark.c === 'number' && !!kept && kept.dark.h === 77 && !!half && half.dark.customCSS === partial.dark.customCSS && !!half.light)
      || JSON.stringify({ oldChroma: old?.dark?.c, strayHue: kept?.dark?.h, partialCss: half?.dark?.customCSS, partialLight: !!half?.light });
  });
  const chroma = await page.$eval('#val-c', (e) => e.textContent);
  if (!/^\d/.test(chroma)) throw new Error('the legacy live theme shows a chroma of ' + chroma);
  // What a paste offers: true for the import dialog, the toast's text for a duplicate, false for nothing
  const paste = async (value) => {
    await page.evaluate(() => document.getElementById('action-toast').classList.remove('show'));
    await pasteText(page, JSON.stringify(value));
    if (await page.isVisible('#import-clipboard-modal')) return true;
    return page.evaluate(() => { const toast = document.getElementById('action-toast'); return toast.classList.contains('show') ? toast.innerText : false; });
  };
  const backup = await paste({ isLibraryBackup: true, themes: [{ name: 'Old', h: 30, l: 20 }] });
  if (!/already exists/.test(backup)) throw new Error('a backup of the gallery\'s legacy theme pasted again: ' + JSON.stringify(backup));
  const legacy = { h: 120, c: 50, l: 20 };
  if (await paste(legacy) !== true) throw new Error('a new legacy theme was not offered');
  await page.click('#clipboard-import-noapply-btn');
  await waitFor('the pasted legacy theme in the gallery', async () => (await library()).some((t) => t.name === 'clipboard-import') || 'not there');
  const again = await paste(legacy);
  if (!/already exists/.test(again)) throw new Error('the same legacy theme pasted again: ' + JSON.stringify(again));
  // Numbers written as text read as numbers, as they do everywhere else
  const text = await paste({ h: '250', c: '10', l: '20' });
  if (text !== true) throw new Error('a legacy theme with its numbers as text was not offered: ' + JSON.stringify(text));
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('a variable\'s lock works from the keyboard and keeps focus', async ({ admin }) => {
  // Saved without an overrides object, as a theme from outside the designer can be
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  await tabTo(page, '.tab');
  await page.keyboard.press('ArrowRight');
  await tabTo(page, '.var-lock[data-var="--color-gray-50"]');
  await page.keyboard.press('Enter');
  // In the mode being edited, whichever that is
  await waitFor('the lock saved', async () => {
    const state = await savedState(admin);
    return MODES.some((m) => state[m].locks?.['--color-gray-50'] === true) || 'unlocked';
  });
  // The grid is rebuilt on every change; focus stays on the same lock
  const focused = await page.evaluate(() => [document.activeElement.className, document.activeElement.dataset.var, document.activeElement.getAttribute('aria-pressed')].join(' '));
  if (focused !== 'plain-button var-lock --color-gray-50 true') throw new Error('focus after the lock: ' + focused);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a page open as a tab is a page under Surfaces: Cards and panels reaches the calendar grid', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const designer = await openDesigner(admin);
  await designer.evaluate(() => {
    document.getElementById('toggle-surfaces').click();
    const s = document.getElementById('sl-surfaceCardsOpacity');
    s.value = '20';
    s.dispatchEvent(new Event('input', { bubbles: true }));
    s.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await waitFor('the Cards value saved', async () => (await savedState(admin)).dark?.surfaceCardsOpacity === 20 || 'not yet');
  await designer.context().close();
  const look = async (width) => {
    const page = await openPage({ token: admin });
    await page.setViewportSize({ width, height: 800 });
    await page.goto(BASE + '/calendar');
    await loaderReady(page);
    await page.waitForSelector('[id^="chat-panel-page%3A"][role="tabpanel"] div.rounded-2xl', { timeout: WAIT_MS });
    return page.evaluate(() => {
      const bg = (el) => getComputedStyle(el).backgroundColor;
      const pane = document.querySelector('[id^="chat-panel-page%3A"][role="tabpanel"]');
      const grid = pane.querySelector('div.rounded-2xl');
      // The drawer's fill is its panel's, the dialog's child, not the list inside it
      const drawer = document.getElementById('controls-container').closest('.modal > div');
      return {
        pane: bg(pane),
        grid: bg(grid),
        // Open WebUI draws only a border around the calendar grid, and may fill it again
        gridFilled: /(^| )(dark:)?bg-/.test(grid.className),
        drawer: drawer ? bg(drawer) : 'no drawer',
        tab: bg(document.querySelector('#controls-container .panel-tab')),
      };
    });
  };
  // Cards and panels tints the fill Open WebUI gives a panel, and adds none
  const gridTook = (v) => v.gridFilled ? /\/ 0\.2\)$/.test(v.grid) : v.grid === 'rgba(0, 0, 0, 0)';
  const wide = await look(1280);
  if (wide.pane !== 'rgba(0, 0, 0, 0)') throw new Error('a fill covers the calendar page: ' + wide.pane);
  if (!gridTook(wide)) throw new Error('the calendar grid ignores Cards and panels: ' + wide.grid + (wide.gridFilled ? '' : ' (Open WebUI gives it no fill)'));
  if (/\/ 0\.2\)$/.test(wide.tab)) throw new Error('a tab in the tab strip took the Cards fill: ' + wide.tab);
  // Below 768px pages open in the Tabs drawer, which keeps its fill
  const narrow = await look(600);
  if (narrow.drawer === 'rgba(0, 0, 0, 0)' || narrow.drawer === 'no drawer') throw new Error('the Tabs drawer lost its fill: ' + narrow.drawer);
  if (!gridTook(narrow)) throw new Error('the calendar grid in the drawer ignores Cards and panels: ' + narrow.grid);
});

test('Tabs drawer under Surfaces makes the drawer of a narrow screen see-through', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const designer = await openDesigner(admin);
  await designer.evaluate(() => {
    document.getElementById('toggle-surfaces').click();
    const slider = document.getElementById('sl-surfacePanelOpacity');
    slider.value = '20';
    for (const type of ['input', 'change']) slider.dispatchEvent(new Event(type, { bubbles: true }));
  });
  await waitFor('the value saved', async () => (await savedState(admin)).dark?.surfacePanelOpacity === 20 || 'not yet');
  await designer.context().close();
  const page = await openPage({ token: admin });
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto(BASE + '/calendar');
  await loaderReady(page);
  await page.waitForSelector('.modal #controls-container', { timeout: WAIT_MS });
  // Everything the drawer is made of, from the list of tabs to the dialog's panel
  const fills = await page.evaluate(() => {
    const out = [];
    for (let el = document.getElementById('controls-container'); !el.matches('.modal'); el = el.parentElement) out.push(getComputedStyle(el).backgroundColor);
    return out;
  });
  if (!/[/,] 0\.2\)$/.test(fills[0]) || fills.slice(1).some((it) => it !== 'rgba(0, 0, 0, 0)')) throw new Error('the fills from the inside out: ' + fills.join(' | '));
});

test('a tab shows the background, alone or in a split view', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const designer = await openDesigner(admin);
  await designer.evaluate(() => document.getElementById('toggle-surfaces').click());
  await waitFor('Surfaces saved', async () => (await savedState(admin)).dark?.surfacesEnabled === true || 'not yet');
  await designer.context().close();
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await page.getByRole('button', { name: 'New tab' }).first().click();
  await page.locator('[role="menu"] button').filter({ hasText: 'New Chat' }).first().click();
  const pane = () => page.evaluate(() => {
    const v = [...document.querySelectorAll('#controls-container [role="tabpanel"]')].find((p) => getComputedStyle(p).display !== 'none');
    return v ? getComputedStyle(v).backgroundColor : null;
  });
  await waitFor('the new chat tab', async () => (await pane()) !== null || 'not open');
  if ((await pane()) !== 'rgba(0, 0, 0, 0)') throw new Error('a fill covers a chat tab that fills the view: ' + (await pane()));
  await page.locator('#controls-container button[aria-pressed]').first().click();
  await waitFor('the split', async () => (await page.locator('#controls-container [role="separator"]').count()) > 0 || 'not split');
  if ((await pane()) !== 'rgba(0, 0, 0, 0)') throw new Error('a fill covers the tab beside the chat: ' + (await pane()));
});

testInChrome('a mesh point and a variable\'s copy button work from the keyboard', async ({ admin }) => {
  const points = [{ x: 20, y: 20, color: '#ff0000', spread: 50 }, { x: 80, y: 80, color: '#0000ff', spread: 50 }];
  await saveTheme(admin, markerTheme('instance', { overrides: {}, gradientEnabled: true, gradientType: 'mesh', gradientMeshPoints: points }));
  const page = await openDesigner(admin);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await tabTo(page, '.tab');
  await page.keyboard.press('ArrowRight');
  await tabTo(page, '.var-name[data-control="copy"]');
  await page.keyboard.press('Enter');
  await waitFor('a variable copied', async () => {
    const text = await page.evaluate(() => navigator.clipboard.readText());
    return /^--app-base-50: #[0-9a-f]{6};$/i.test(text) || text;
  });
  await tabTo(page, '.tab[data-tab="lch"]', 'Shift+Tab');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  if (await page.evaluate(() => document.activeElement.dataset.tab) !== 'bg') throw new Error('not on the Gradient tab');
  const select = '.mesh-stop-row[data-index="1"] .mesh-stop-select';
  await tabTo(page, select);
  await page.keyboard.press('Enter');
  // The list is rebuilt with the point selected, and focus stays on it
  await waitFor('mesh point 2 selected', async () => page.evaluate((s) => {
    const el = document.querySelector(s);
    return (el.getAttribute('aria-pressed') === 'true' && el.closest('.mesh-stop-row').classList.contains('selected') && document.activeElement === el) || [el.getAttribute('aria-pressed'), document.activeElement.className].join();
  }, select));
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a keyboard alone loads a gallery theme, enters Draft and publishes', async ({ admin }) => {
  await keyboardLibrary(admin);
  const page = await openDesigner(admin);
  const savedHue = async () => (await savedState(admin)).dark.h;
  // Enter on a card opens Apply Library Theme, and Enter again applies it
  await tabTo(page, '#snapshot-list .preset-btn[data-index="0"] .card-apply');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
  await page.keyboard.press('Enter');
  await waitFor('Ember saved', async () => (await savedHue()) === 20 || await savedHue());
  await tabTo(page, '#draft-switch');
  await page.keyboard.press('Space');
  const draft = await page.$eval('#draft-switch', (s) => ({ checked: s.getAttribute('aria-checked'), publish: getComputedStyle(document.getElementById('draft-publish-btn')).display }));
  if (draft.checked !== 'true' || draft.publish === 'none') throw new Error('Space on the Draft switch left: ' + JSON.stringify(draft));
  // In Draft, a theme loaded from the gallery stays local until Publish
  await tabTo(page, '#snapshot-list .preset-btn[data-index="1"] .card-apply', 'Shift+Tab');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 2000));
  if (await savedHue() !== 20) throw new Error('a theme loaded in Draft reached the server before Publish');
  await tabTo(page, '#draft-publish-btn');
  await page.keyboard.press('Enter');
  await waitFor('Lagoon published', async () => (await savedHue()) === 190 || await savedHue());
  // Draft ends once the page has the server's answer
  await waitFor('Draft off after Publish', async () => (await page.$eval('#draft-switch', (s) => s.getAttribute('aria-checked'))) === 'false' || 'still on');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a keyboard alone renames and deletes a gallery theme', async ({ admin }) => {
  await keyboardLibrary(admin);
  const page = await openDesigner(admin);
  await tabTo(page, '#snapshot-list .preset-btn[data-index="0"] .edit-snapshot');
  // A card's buttons show on hover, and on keyboard focus too
  await page.waitForFunction(() => getComputedStyle(document.activeElement).opacity === '1', null, { timeout: 2000 })
    .catch(() => { throw new Error('a focused card button stays invisible'); });
  await page.keyboard.press('Enter');
  await page.waitForSelector('#rename-modal', { state: 'visible', timeout: WAIT_MS });
  await page.waitForFunction(() => document.activeElement.id === 'rename-input', null, { timeout: WAIT_MS });
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('Embers');
  await tabTo(page, '#confirm-rename-btn');
  await page.keyboard.press('Enter');
  await waitFor('the rename saved', async () => {
    const names = await libraryNames(admin);
    return names.join() === 'Embers,Lagoon' || names;
  });
  // The gallery is rebuilt after each; focus comes back to the same button,
  // or after a delete to the card that took the deleted one's place
  const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label'));
  await waitFor('focus back on Edit', async () => (await focused()) === 'Edit theme' || await focused());
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  if (await focused() !== 'Delete theme') throw new Error('two Tabs from Edit reached ' + await focused());
  await page.keyboard.press('Enter');
  await page.waitForSelector('#delete-modal', { state: 'visible', timeout: WAIT_MS });
  await tabTo(page, '#confirm-delete-btn');
  await page.keyboard.press('Enter');
  await waitFor('the delete saved', async () => {
    const names = await libraryNames(admin);
    return names.join() === 'Lagoon' || names;
  });
  await waitFor('focus on the next card', async () => (await focused()) === 'Apply Lagoon' || await focused());
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a dialog\'s backup checkbox ticks by a click on the box and by Space', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const checked = () => page.$eval('#nuclear-backup-cb', (cb) => cb.checked);
  await page.click('#nuclear-btn');
  await page.waitForSelector('#nuclear-modal', { state: 'visible', timeout: WAIT_MS });
  await page.click('#nuclear-backup-cb');
  if (!await checked()) throw new Error('a click on the box left it unticked');
  await page.click('#nuclear-backup-cb');
  if (await checked()) throw new Error('a second click left it ticked');
  await page.focus('#nuclear-backup-cb');
  await page.keyboard.press('Space');
  if (!await checked()) throw new Error('Space left it unticked');
  const named = await page.$eval('#nuclear-backup-cb', (cb) => [...cb.labels].map((l) => l.textContent.trim()).join());
  if (named !== 'Create a backup snapshot') throw new Error('the box is named: ' + named);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a dialog keeps Tab inside it and gives focus back to what opened it', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const focusIn = (sel) => page.evaluate((s) => document.querySelector(s).contains(document.activeElement), sel);
  const focusedId = () => page.evaluate(() => document.activeElement.id);
  // A lap and a bit each way, so both ends wrap
  const cycles = async (sel) => {
    const laps = await page.$$eval(`${sel} :is(button, input, select, textarea, a[href], summary, [tabindex])`,
      (els) => els.filter((el) => el.tabIndex >= 0 && el.checkVisibility()).length + 2);
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < laps; i++) {
        await page.keyboard.press(key);
        if (!await focusIn(sel)) throw new Error(`${key} ${i + 1} left ${sel} for ${await focusedId() || await page.evaluate(() => document.activeElement.tagName)}`);
      }
    }
  };
  const open = async (trigger, dialog) => {
    await page.focus(trigger);
    await page.keyboard.press('Enter');
    await page.waitForSelector(dialog, { state: 'visible', timeout: WAIT_MS });
    if (!await focusIn(dialog)) throw new Error(`${dialog} opened without taking focus`);
  };
  const closed = async (how, trigger, dialog) => {
    await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
    const id = await focusedId();
    if ('#' + id !== trigger) throw new Error(`after ${how}, focus is on "${id}", not ${trigger}`);
  };
  await open('#nuclear-btn', '#nuclear-modal');
  await cycles('#nuclear-modal');
  await tabTo(page, '#nuclear-modal button.btn:not([id])');
  await page.keyboard.press('Enter');
  await closed('Cancel', '#nuclear-btn', '#nuclear-modal');
  await open('#nuclear-btn', '#nuclear-modal');
  await page.keyboard.press('Escape');
  await closed('Escape', '#nuclear-btn', '#nuclear-modal');
  await open('#nuclear-btn', '#nuclear-modal');
  await page.mouse.click(5, 5);
  await closed('the backdrop', '#nuclear-btn', '#nuclear-modal');
  await open('#docs-modal-btn', '#tab-docs');
  // Collapsed sections keep boxes for their contents, which can't take focus
  await page.$$eval('#tab-docs details', (all) => all.forEach((d) => { d.open = false; }));
  await cycles('#tab-docs');
  await page.keyboard.press('Escape');
  await closed('Escape', '#docs-modal-btn', '#tab-docs');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('the designer\'s own question answers no on Escape and on the backdrop, and closes only itself', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const ask = async () => {
    await page.evaluate(() => { window.__answer = 'pending'; Dialog.confirm('Sure?', 'Really?', 'Go').then((ok) => { window.__answer = ok; }); });
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  };
  const answer = async (want, how) => {
    await page.waitForFunction(() => window.__answer !== 'pending', null, { timeout: WAIT_MS })
      .catch(() => { throw new Error(`the question was never answered after ${how}`); });
    const got = await page.evaluate(() => window.__answer);
    if (got !== want) throw new Error(`after ${how} the answer was ${got}`);
    if (await page.$eval('#ask-modal', (m) => m.style.display) !== 'none') throw new Error(`after ${how} the dialog is still open`);
  };
  await ask(); await page.keyboard.press('Escape'); await answer(false, 'Escape');
  await ask(); await page.mouse.click(5, 5); await answer(false, 'the backdrop');
  await ask(); await page.click('#ask-modal-confirm-btn'); await answer(true, 'Continue');
  // Asked over another dialog, Escape answers the question and leaves that one open
  await page.click('#nuclear-btn');
  await page.waitForSelector('#nuclear-modal', { state: 'visible', timeout: WAIT_MS });
  await ask(); await page.keyboard.press('Escape'); await answer(false, 'Escape over Global Reset');
  if (await page.$eval('#nuclear-modal', (m) => m.style.display) !== 'flex') throw new Error('Escape on the question closed Global Reset too');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('a held Enter on Delete or Global Reset opens the dialog and confirms nothing', async ({ admin }) => {
  await keyboardLibrary(admin);
  const page = await openDesigner(admin);
  await page.evaluate(() => {
    window.__confirms = 0;
    ['confirm-delete-btn', 'confirm-nuclear-btn'].forEach((id) => document.getElementById(id).addEventListener('click', () => { window.__confirms++; }));
  });
  const hold = async (trigger, dialog) => {
    await page.focus(trigger);
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await new Promise((r) => setTimeout(r, 1000));
    const confirms = await page.evaluate(() => window.__confirms);
    if (confirms) throw new Error(`a held Enter on ${trigger} confirmed ${dialog}`);
    await page.waitForSelector(dialog, { state: 'visible', timeout: WAIT_MS });
    await page.keyboard.press('Escape');
    await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
  };
  await hold('#snapshot-list .preset-btn[data-index="0"] .delete-snapshot', '#delete-modal');
  await hold('#nuclear-btn', '#nuclear-modal');
  const names = await libraryNames(admin);
  if (names.join() !== 'Ember,Lagoon') throw new Error('the library changed: ' + names);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('Escape or a backdrop click in a JSON editor asks before it drops edits, and closes an unedited one', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  await page.click('#save-snapshot-btn');
  await page.waitForSelector('#save-modal', { state: 'visible', timeout: WAIT_MS });
  const open = async () => {
    await page.focus('#save-json-edit-btn');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#save-json-edit-modal', { state: 'visible', timeout: WAIT_MS });
  };
  const focused = () => page.evaluate(() => document.activeElement.id);
  await open();
  await page.keyboard.press('Escape');
  await page.waitForSelector('#save-json-edit-modal', { state: 'hidden', timeout: WAIT_MS });
  if (await page.$eval('#ask-modal', (m) => m.style.display) === 'flex') throw new Error('an unedited editor asked');
  if (await focused() !== 'save-json-edit-btn') throw new Error('focus after closing an unedited editor: ' + await focused());
  await open();
  await page.focus('#save-json-edit-textarea');
  await page.keyboard.type(' ');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ask-modal', { state: 'hidden', timeout: WAIT_MS });
  if (await page.$eval('#save-json-edit-modal', (m) => m.style.display) !== 'flex') throw new Error('No closed the editor');
  if (await focused() !== 'save-json-edit-textarea') throw new Error('focus after No: ' + await focused());
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  await page.click('#ask-modal-confirm-btn');
  await page.waitForSelector('#save-json-edit-modal', { state: 'hidden', timeout: WAIT_MS });
  if (await focused() !== 'save-json-edit-btn') throw new Error('focus after Discard: ' + await focused());
  // The backdrop the same way; the editor covers the Save dialog under it
  const backdrop = () => page.mouse.click(5, 5);
  await open();
  await backdrop();
  await page.waitForSelector('#save-json-edit-modal', { state: 'hidden', timeout: WAIT_MS });
  if (await page.$eval('#ask-modal', (m) => m.style.display) === 'flex') throw new Error('the backdrop of an unedited editor asked');
  await open();
  await page.focus('#save-json-edit-textarea');
  await page.keyboard.type(' ');
  await backdrop();
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS })
    .catch(() => { throw new Error('the backdrop of an edited editor did not ask'); });
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ask-modal', { state: 'hidden', timeout: WAIT_MS });
  if (await page.$eval('#save-json-edit-modal', (m) => m.style.display) !== 'flex') throw new Error('No after the backdrop closed the editor');
  await backdrop();
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  await page.click('#ask-modal-confirm-btn');
  await page.waitForSelector('#save-json-edit-modal', { state: 'hidden', timeout: WAIT_MS });
  if (await page.$eval('#save-modal', (m) => m.style.display) !== 'flex') throw new Error('Discard on the backdrop closed the Save dialog too');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('Overwrite and an update install give focus back to the card button that opened them', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/ember.json';
  const live = JSON.parse(markerTheme('instance').state);
  const entry = (name, h, version) => ({ name, version, updateUrl: url, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry('Ember', 20, '1.0.0'), entry('Lagoon', 190, '1.0.0')] }) }, admin);
  const page = await openDesigner(admin);
  await page.route(/raw\.githubusercontent\.com/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(entry('Ember', 40, '1.1.0')) }));
  const roundTrip = async (trigger, dialog, saved) => {
    await tabTo(page, trigger);
    await page.keyboard.press('Enter');
    await page.waitForSelector(dialog, { state: 'visible', timeout: WAIT_MS });
    await page.keyboard.press('Enter');
    await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
    await waitFor(saved, async () => {
      const lib = await api('GET', ROUTE + '/library.json', undefined, admin);
      const snaps = (lib.json && lib.json.snapshots) || [];
      return (saved === 'the overwrite saved' ? snaps[1].dark.h !== 190 : snaps[0].version === '1.1.0') || JSON.stringify(snaps.map((t) => [t.version, t.dark.h]));
    });
    const at = await page.evaluate((sel) => document.activeElement.matches(sel), trigger);
    if (!at) throw new Error(`after ${saved}, focus is on ${await page.evaluate(() => document.activeElement.outerHTML.slice(0, 120))}`);
  };
  await roundTrip('#snapshot-list .preset-btn[data-index="1"] .update-snapshot', '#overwrite-modal', 'the overwrite saved');
  await roundTrip('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot', '#update-modal', 'the update installed');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('an update that changes a script or CSS by as little as a space, or switches it on by leaving a field out, says so first', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/ember.json';
  const script = '/* tdp:isolated */\nself.onmessage = function () {};';
  const mode = { ...JSON.parse(markerTheme('Ember').state).dark, canvasEnabled: true, canvasScript: script, canvasShowAuth: false, customCSS: 'p { color: red }', customCssEnabled: true,
    manualOverrides: '--tdp-update: 1;', manualOverridesEnabled: false };
  const theme = (version, change = {}) => ({ name: 'Ember', version, updateUrl: url, ...Object.fromEntries(MODES.map((m) => [m, { ...mode, ...change }])) });
  const without = (field) => { const t = theme('1.1.0'); MODES.forEach((m) => delete t[m][field]); return t; };
  // The installed OLED has no script; an update without an OLED fills it from its Dark, which has one
  const withoutOled = theme('1.1.0');
  delete withoutOled.oled;
  const installed = theme('1.0.0');
  installed.oled = { ...installed.oled, canvasScript: '', canvasEnabled: false };
  const same = (update) => ({ ...update, oled: { ...update.oled, canvasScript: '', canvasEnabled: false } });
  const cases = [
    ['only colors', same(theme('1.1.0', { h: 20 })), ''],
    ['a space before the script', same(theme('1.1.0', { canvasScript: ' ' + script })), 'Canvas FX animation script'],
    ['a space before the CSS', same(theme('1.1.0', { customCSS: ' ' + mode.customCSS })), 'custom CSS'],
    ['no manualOverridesEnabled', same(without('manualOverridesEnabled')), 'custom CSS'],
    ['no canvasShowAuth, which would put the script on sign-in pages: it stays where it is', same(without('canvasShowAuth')), ''],
    ['no OLED mode', withoutOled, 'Canvas FX animation script'],
  ];
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [installed] }) }, admin);
  const page = await openDesigner(admin);
  let update;
  await page.route(/raw\.githubusercontent\.com/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(update) }));
  for (const [what, remote, warning] of cases) {
    update = remote;
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    const said = await page.evaluate(() => { const el = document.getElementById('update-canvas-warning'); return el.style.display === 'none' ? '' : el.innerText; });
    if (warning ? !said.includes(warning) : said) throw new Error(`an update with ${what} said ${JSON.stringify(said)}`);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#update-modal', { state: 'hidden', timeout: WAIT_MS });
  }
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

// Install on a card of Community Themes, which a dialog may cover
const installCommunity = (page, i) => page.$eval(`#community-themes-grid [data-community-idx="${i}"] .community-install-btn`, (button) => button.click());

test('an update asks before it switches on parts left out when its theme was applied, and updates a whole theme without asking', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/ember.json';
  const script = 'self.onmessage = function () {};';
  const css = 'html { --tdp-ember: 1; }';
  const live = JSON.parse(markerTheme('instance').state);
  const ember = (version, h, change = {}) => ({ name: 'Ember', version, updateUrl: url, ...Object.fromEntries(MODES.map((m) => [m,
    { ...live[m], h, canvasEnabled: true, canvasScript: script, customCSS: css, customCssEnabled: true, autoScope: false, surfacesEnabled: true, surfaceSidebarOpacity: h, ...change }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [ember('1.0.0', 10)] }) }, admin);
  const page = await openDesigner(admin);
  let update;
  await page.route(/raw\.githubusercontent\.com/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(update) }));

  const expectLive = (what, want) => waitFor(what, async () => {
    const { dark } = await savedState(admin);
    const got = { h: dark.h, sidebar: dark.surfaceSidebarOpacity, script: dark.canvasEnabled ? dark.canvasScript : '', css: dark.customCssEnabled ? dark.customCSS : '' };
    return JSON.stringify(got) === JSON.stringify(want) || got;
  });
  // What the designer asks once the update is confirmed, or '' when it installs it without a question
  const question = async (version) => {
    let said = '';
    await waitFor(`the update to ${version} asked or installed`, async () => {
      said = await page.evaluate(() => { const el = document.getElementById('ask-modal'); return el.style.display === 'flex' ? el.innerText : ''; });
      const installed = (await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots?.[0]?.version;
      return !!said || installed === version || installed || 'nothing in the gallery';
    });
    return said;
  };
  const throughDialog = async () => {
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#update-confirm-btn');
  };
  const expectQuestion = (said, how) => {
    if (!said) throw new Error(`${how} asked nothing about the script and CSS that were left out`);
    if (!/Canvas FX/.test(said) || !/Custom CSS/.test(said) || /Surfaces|Palette|Overrides|Gradient/.test(said)) throw new Error(`${how} asked about other parts than the ones left out: ${said}`);
  };

  await page.click('#snapshot-list .preset-btn[data-index="0"] .card-apply');
  await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
  await page.uncheck('#sync-opt-canvas');
  await page.uncheck('#sync-opt-css');
  await page.click('#confirm-sync-btn');
  await expectLive('Ember applied without its script and CSS', { h: 10, sidebar: 10, script: '', css: '' });

  // Only colors change, so no other warning speaks up
  update = ember('1.1.0', 20);
  await throughDialog();
  expectQuestion(await question('1.1.0'), 'an update that only changes colors');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#update-modal', { state: 'hidden', timeout: WAIT_MS });
  await expectLive('the update without the parts left out', { h: 20, sidebar: 20, script: '', css: '' });

  update = ember('1.2.0', 30);
  await page.click('#check-updates-btn');
  await page.waitForSelector('#update-results-modal', { state: 'visible', timeout: WAIT_MS });
  // Hidden with a single update, though it works
  await page.$eval('#update-all-btn', (button) => button.click());
  expectQuestion(await question('1.2.0'), 'Update All');
  await page.click('#ask-modal-confirm-btn');
  await expectLive('the update with the parts left out before', { h: 30, sidebar: 30, script, css });
  await page.keyboard.press('Escape');
  await page.waitForSelector('#update-results-modal', { state: 'hidden', timeout: WAIT_MS });

  // Now the theme is in use whole. The changed CSS is warned about in the update dialog itself.
  update = ember('1.3.0', 40, { customCSS: css + ' p { color: red }' });
  await throughDialog();
  const said = await question('1.3.0');
  if (said) throw new Error('an update of a theme in use whole asked: ' + said);
  await expectLive('the whole update', { h: 40, sidebar: 40, script, css: css + ' p { color: red }' });
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('themes installed while an update waits for either question stay in the gallery, and the update still goes to its own theme', async ({ admin }) => {
  const raw = 'https://raw.githubusercontent.com/example/themes/main/';
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name, version, h, change = {}) => ({ name, version, updateUrl: raw + name.toLowerCase() + '.json', ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h, ...change }])) });
  const ember = (version, h) => theme('Ember', version, h, { customCSS: 'p { color: red }', customCssEnabled: true });
  // Ember is in use without its custom CSS, so each update asks
  const state = { ...live, _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 0 }])) };
  await api('POST', ROUTE, { css: '/* in use */', state: JSON.stringify(state), library: JSON.stringify({ snapshots: [ember('1.0.0', 10)] }) }, admin);
  const page = await openDesigner(admin);
  const reef = theme('Reef', '1.0.0', 190), dune = theme('Dune', '1.0.0', 60), cove = theme('Cove', '1.0.0', 120);
  let update, arrive;
  const once = new Set();
  // The install's download waits for arrive(). An update check of the same file later doesn't.
  const held = async (r, body) => { const url = r.request().url(); if (!once.has(url)) { once.add(url); await new Promise((ok) => { arrive = ok; }); } await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) }); };
  await page.route(/raw\.githubusercontent\.com|github\.io/, (r) => {
    const url = r.request().url();
    if (/ember\.json/.test(url)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(update) });
    if (/catalog\.json/.test(url)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ themes: [reef, dune, cove].map((t) => ({ ...t, importUrl: t.updateUrl })) }) });
    if (/themes-all\.json/.test(url)) return held(r, { themes: [reef] });
    if (/dune\.json/.test(url)) return held(r, dune);
    if (/cove\.json/.test(url)) return held(r, cove);
    return r.fulfill({ status: 404, body: '' });
  });
  const gallery = async () => ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => `${t.name} ${t.version} ${t.dark.h}`).join(', ');
  const question = (title) => waitFor(`the question "${title}"`, () => page.evaluate((title) => {
    const el = document.getElementById('ask-modal');
    return el.style.display === 'flex' && document.getElementById('ask-modal-title').textContent === title || 'not asked';
  }, title));
  const whileAsked = async (next, install, ask, answer, during, after) => {
    update = next;
    await install();
    await waitFor('the download on its way', async () => !!arrive);
    await ask();
    arrive(); arrive = null;
    await waitFor('the theme installed meanwhile', async () => { const got = await gallery(); return got === during || got; });
    await answer();
    await waitFor('the gallery after the update', async () => { const got = await gallery(); return got === after || got; });
    await waitFor('the updated theme in use', async () => { const { dark } = await savedState(admin); return dark.h === next.dark.h && !dark.customCssEnabled || dark.h; });
  };
  const throughDialog = async () => {
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#update-confirm-btn');
    await question('Use what you left out?');
  };
  const keep = async () => {
    await page.keyboard.press('Escape');
    await page.waitForSelector('#update-modal', { state: 'hidden', timeout: WAIT_MS });
  };
  // Loaded again, or the real catalog it asked for as it opened can come in last
  await page.reload();
  await page.waitForSelector('#community-install-all-btn', { state: 'visible', timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2500));
  // Install All adds at the end
  await whileAsked(ember('1.1.0', 20), async () => { await page.click('#community-install-all-btn'); await page.click('#confirm-install-all-btn'); }, throughDialog, keep,
    'Ember 1.0.0 10, Reef 1.0.0 190', 'Ember 1.1.0 20, Reef 1.0.0 190');
  // One theme goes in front, so Ember moves to another place
  await whileAsked(ember('1.2.0', 30), () => installCommunity(page, 1), throughDialog, keep,
    'Dune 1.0.0 60, Ember 1.1.0 20, Reef 1.0.0 190', 'Dune 1.0.0 60, Ember 1.2.0 30, Reef 1.0.0 190');
  // The same during the first question. The second still has to come, about Ember where it is by then.
  const changed = ember('1.3.0', 40);
  MODES.forEach((m) => { changed[m].customCSS = 'p { color: blue }'; });
  await whileAsked(changed, () => installCommunity(page, 2),
    async () => {
      await page.click('#check-updates-btn');
      await page.click('#update-results-list [data-update-index="1"] .btn-primary', { timeout: WAIT_MS });
      await question('Install this update?');
    },
    async () => {
      await page.click('#ask-modal-confirm-btn');
      await question('Use what you left out?');
      await page.keyboard.press('Escape');
    },
    'Cove 1.0.0 120, Dune 1.0.0 60, Ember 1.2.0 30, Reef 1.0.0 190', 'Cove 1.0.0 120, Dune 1.0.0 60, Ember 1.3.0 40, Reef 1.0.0 190');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('an update installs nothing once another designer changed the gallery while it asked, and says so', async ({ admin }) => {
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name, version, h, css = 'p { color: red }') => ({ name, version, updateUrl: `https://example.test/${name}.json`, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h, customCSS: css, customCssEnabled: true }])) });
  const reef = theme('Reef', '1.0.0', 190), ember = theme('Ember', '1.0.0', 10);
  const state = { ...live, _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 1 }])) };
  const fromTheList = async (page) => {
    await page.click('#check-updates-btn');
    await page.click('#update-results-list [data-update-index="1"] .btn-primary', { timeout: WAIT_MS });
  };
  const fromItsCard = async (page) => {
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="1"] .check-update-snapshot'));
    await page.click('#update-confirm-btn', { timeout: WAIT_MS });
  };
  // Each question on a page of its own: the first about changed CSS, the second about CSS left out
  for (const [title, css, ask] of [['Install this update?', 'p { color: blue }', fromTheList], ['Use what you left out?', 'p { color: red }', fromItsCard]]) {
    await api('POST', ROUTE, { css: `/* ${title} */`, state: JSON.stringify(state), library: JSON.stringify({ snapshots: [reef, ember] }) }, admin);
    const page = await openDesigner(admin);
    const update = theme('Ember', '2.0.0', 20, css);
    await page.route(/raw\.githubusercontent\.com|example\.test/, (r) => r.fulfill(/Ember\.json/.test(r.request().url())
      ? { status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(update) } : { status: 404, body: '' }));
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await ask(page);
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
    const asked = await page.textContent('#ask-modal-title');
    if (asked !== title) throw new Error(`asked "${asked}" instead of "${title}"`);
    // Theirs: Reef deleted, which moves Ember
    await api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner', library: JSON.stringify({ snapshots: [ember] }) }, admin);
    await new Promise((r) => setTimeout(r, 1500));
    await page.click('#ask-modal-confirm-btn');
    // The page doesn't reload under an open dialog
    if (ask === fromTheList) await page.keyboard.press('Escape');
    const names = [];
    const watch = async () => { const lib = (await api('GET', ROUTE + '/library.json', undefined, admin)).json; const now = (lib?.snapshots || []).map((t) => `${t.name} ${t.version}`).join(', '); if (names[names.length - 1] !== now) names.push(now); };
    await waitFor('the reload that shows their gallery', async () => { await watch(); return !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded'; }, 20000);
    await page.waitForFunction(() => /gallery change wasn’t saved/.test(document.body?.innerText), null, { timeout: WAIT_MS })
      .catch(() => { throw new Error(`nothing said the update after "${title}" was not installed`); });
    await watch();
    if (names.join(' | ') !== 'Ember 1.0.0') throw new Error(`after "${title}" the gallery went through: ${names.join(' | ')}`);
    const { dark } = await savedState(admin);
    if (dark.h !== live.dark.h) throw new Error(`after "${title}" the theme in use got the update`);
    await page.context().close();
  }
});

// Another designer's gallery save, and the page knowing about it
async function saveGalleryElsewhere(admin, page, library) {
  await api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner', library: JSON.stringify(library) }, admin);
  await knowsOfTheirs(page);
}
async function knowsOfTheirs(page) {
  await page.waitForFunction(() => Others.willReload, null, { timeout: WAIT_MS });
  // Said over the live connection, or once this page's own saves have answered
  await new Promise((r) => setTimeout(r, 300));
}

test('Delete confirmed after another designer changed the gallery deletes nothing, keeps their change and says so', async ({ admin }) => {
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name, h) => ({ name, version: '1.0.0', ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) });
  const ember = theme('Ember', 10), reef = theme('Reef', 190), theirs = theme('Theirs', 60);
  const state = { ...live, _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 1 }])) };
  const names = async () => ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => t.name).join(', ');
  // Told as it happens, or by the resync of a connection that was down
  for (const down of [false, true]) {
    const how = down ? 'with the connection down when they saved' : 'with the connection up';
    await api('POST', ROUTE, { css: `/* ${how} */`, state: JSON.stringify(state), library: JSON.stringify({ snapshots: [ember, reef] }) }, admin);
    const page = await designerWithSaves(admin, false, down);
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .delete-snapshot'));
    await page.waitForSelector('#delete-modal', { state: 'visible', timeout: WAIT_MS });
    if (down) {
      await api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner', library: JSON.stringify({ snapshots: [theirs, ember, reef] }) }, admin);
      page.streamBack();
      await knowsOfTheirs(page);
    } else await saveGalleryElsewhere(admin, page, { snapshots: [theirs, ember, reef] });
    await page.click('#confirm-delete-btn');
    const seen = [];
    await waitFor(`the reload that shows their gallery, ${how}`, async () => {
      const now = await names();
      if (seen.at(-1) !== now) seen.push(now);
      return !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded';
    }, 20000);
    seen.push(await names());
    if (seen.some((now) => now !== 'Theirs, Ember, Reef')) throw new Error(`${how}, the gallery went through: ${seen.join(' | ')}`);
    await page.waitForFunction(() => /gallery change wasn’t saved/.test(document.body?.innerText), null, { timeout: WAIT_MS })
      .catch(() => { throw new Error(`${how}, nothing said that Ember was not deleted`); });
    const ref = (await savedState(admin))._activeThemeRef;
    if (ref?.dark?.id !== 1) throw new Error(`${how}, Dark's gallery theme moved to ${JSON.stringify(ref?.dark)}`);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  }
});

test('nothing that changes the gallery saves over another designer\'s change to it, from a dialog, a download or a reset with a backup', async ({ admin }) => {
  const raw = 'https://raw.githubusercontent.com/example/themes/main/';
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name) => ({ name, version: '1.0.0', updateUrl: raw + name + '.json', ...Object.fromEntries(MODES.map((m) => [m, { ...live[m] }])) });
  const stops = [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }];
  const library = { snapshots: [theme('Ember'), theme('Reef')], css_presets: [{ name: 'Snippet', code: 'a{}' }],
    canvas_presets: [{ name: 'Animation', script: LIVE_SCRIPT }], gradient_presets: [{ name: 'Gradient', type: 'linear', stops }] };
  // Every mode has CSS, a script and a gradient to save as presets
  const own = markerTheme('instance', { customCssEnabled: true, customCSS: LIVE_CSS, canvasEnabled: true, canvasScript: LIVE_SCRIPT, gradientEnabled: true, gradientType: 'linear', gradientStops: stops });
  await api('POST', ROUTE, { ...own, library: JSON.stringify(library) }, admin);
  const page = await openDesigner(admin);
  const arrive = {};
  await page.route(/raw\.githubusercontent\.com|github\.io/, async (r) => {
    const url = r.request().url(), json = (body) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/catalog\.json/.test(url)) return json({ themes: [theme('Cove')].map((t) => ({ ...t, importUrl: t.updateUrl })) });
    const name = (/(Cove|Linked|themes-all)\.json/.exec(url) || [])[1];
    if (!name) return r.fulfill({ status: 404, body: '' });
    await new Promise((ok) => { arrive[name] = ok; });
    return json(name === 'themes-all' ? { themes: [theme('Dune')] } : theme(name));
  });
  await page.reload();
  await page.waitForSelector('#community-install-all-btn', { state: 'visible', timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2500));
  const posted = [];
  page.on('request', (r) => { if (r.method() === 'POST' && new URL(r.url()).pathname === ROUTE) posted.push(r.postDataJSON()?.library ? 'the gallery' : 'the theme'); });

  const press = (selector) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) throw new Error('there is no ' + s); el.click(); }, selector);
  const fill = (id, text, typed = false) => page.evaluate(([id, text, typed]) => { const el = document.getElementById(id); el.value = text; if (typed) el.dispatchEvent(new Event('input', { bubbles: true })); }, [id, text, typed]);
  // The three downloads are on their way when the other designer saves. An
  // open dialog holds the reload off, and this one stays open throughout.
  await press('#export-all-backups-btn');
  await press('.community-install-btn');
  await press('#confirm-install-all-btn');
  await press('#import-json-btn');
  await fill('import-url-input', raw + 'Linked.json');
  await press('#import-url-load-btn');
  await waitFor('the three downloads on their way', async () => Object.keys(arrive).length === 3 || Object.keys(arrive).join());
  await saveGalleryElsewhere(admin, page, { ...library, snapshots: [theme('Theirs'), ...library.snapshots] });

  const then = (...selectors) => async () => { for (const selector of selectors) await press(selector); };
  const card = (list, button) => `#${list} .preset-btn .${button}-snapshot`, preset = (button) => `#gradient-preset-gallery .${button}-snapshot`;
  const backup = (open, box, yes) => async () => { await press(open); await page.evaluate((box) => { document.getElementById(box).checked = true; }, box); await press(yes); };
  const json = (open, ids, text, typed) => async () => { await press(open); await press(`#${ids}-json-edit-btn`); await fill(`${ids}-json-edit-textarea`, JSON.stringify(text), typed); await press(`#${ids}-json-save-btn`); };
  const drop = (name, text) => page.evaluate(([name, text]) => { const data = new DataTransfer(); data.items.add(new File([text], name)); window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true })); }, [name, text]);
  const edit = card('snapshot-list', 'edit');
  const actions = {
    'an import from an address': async () => arrive.Linked(),
    'an install from Community Themes': async () => arrive.Cove(),
    'Install All': async () => arrive['themes-all'](),
    'a pasted theme': async () => { await pasteText(page, JSON.stringify(theme('Pasted'))); await press('#clipboard-import-noapply-btn'); },
    'a CSS file': () => drop('mine.css', 'b{}'),
    'a theme file': () => drop('mine.json', JSON.stringify(theme('Mine'))),
    'Delete': then(card('snapshot-list', 'delete'), '#confirm-delete-btn'),
    'Edit Theme': then(edit, '#confirm-rename-btn'),
    'Edit Theme\'s JSON': json(edit, 'snapshot', theme('Edited')),
    'Edit Theme\'s JSON, typed': json(edit, 'snapshot', theme('Edited'), true),
    'Save as New Theme': then('#save-snapshot-btn', '#confirm-save-btn'),
    'Save as New Theme\'s JSON': json('#save-snapshot-btn', 'save', theme('New')),
    'Save as New Theme\'s JSON, typed': json('#save-snapshot-btn', 'save', theme('New'), true),
    'Overwrite': then(card('snapshot-list', 'update'), '#confirm-overwrite-btn'),
    'Delete All Themes': then('#delete-all-themes-btn', '#confirm-delete-all-themes-btn'),
    'Save CSS Snippet': then('#save-css-btn', '#confirm-save-css-btn'),
    'Rename Snippet': then(card('css-preset-gallery', 'edit'), '#confirm-rename-css-btn'),
    'Overwrite a snippet': then(card('css-preset-gallery', 'update')),
    'Delete Snippet': then(card('css-preset-gallery', 'delete'), '#confirm-delete-css-btn'),
    'Delete All Snippets': then('#delete-all-css-btn', '#confirm-delete-all-css-btn'),
    'Save Canvas Preset': then('#save-canvas-btn', '#confirm-save-canvas-btn'),
    'Overwrite a script': then(card('canvas-preset-gallery', 'update')),
    'Delete All Presets': then('#delete-all-canvas-btn', '#confirm-delete-all-canvas-btn'),
    'Save Gradient Preset': then('#save-gradient-preset-btn', '#confirm-save-gradient-btn'),
    'Rename Gradient Preset': then(preset('edit'), '#confirm-rename-gradient-btn'),
    'Delete Gradient Preset': then(preset('delete'), '#confirm-delete-gradient-btn'),
    'Delete All Gradient Presets': then('#delete-all-gradient-btn', '#confirm-delete-all-gradient-btn'),
    'Reset Mode with a backup': backup('#reset-mode-btn', 'reset-backup-cb', '#confirm-reset-btn'),
    'Global Reset with a backup': backup('#nuclear-btn', 'nuclear-backup-cb', '#confirm-nuclear-btn'),
  };
  // Their own dialogs stay open under the two JSON editors, which close unless somebody typed in them
  const stays = { 'Edit Theme\'s JSON': 'rename-modal', 'Edit Theme\'s JSON, typed': 'rename-modal, snapshot-json-edit-modal', 'Save as New Theme\'s JSON': 'save-modal', 'Save as New Theme\'s JSON, typed': 'save-json-edit-modal, save-modal' };
  const wrong = [];
  posted.length = 0;
  for (const [what, act] of Object.entries(actions)) {
    await page.evaluate(() => { document.getElementById('action-toast').innerText = ''; });
    await act();
    // A gallery save goes out half a second after the change
    await new Promise((r) => setTimeout(r, 700));
    const left = await page.evaluate(() => ({ said: document.getElementById('action-toast').innerText,
      open: [...document.querySelectorAll('.modal-overlay')].filter((m) => m.style.display === 'flex').map((m) => m.id).filter((id) => id !== 'export-all-backups-modal').sort().join(', ') }));
    const saved = [...new Set(posted.splice(0))];
    if (saved.length) wrong.push(`${what} saved ${saved.join(' and ')}`);
    else if (!/paused until this page reloads/.test(left.said)) wrong.push(`${what} said ${JSON.stringify(left.said)}`);
    if (left.open !== (stays[what] || '')) wrong.push(`${what} left ${left.open || 'nothing'} open`);
    await page.evaluate((open) => { for (const id of open) Dialog.hide(id); }, left.open.split(', ').filter(Boolean));
  }
  // A theme save goes out up to 1.5 s after its change
  await new Promise((r) => setTimeout(r, 1500));
  if (posted.length) wrong.push(`afterwards the page saved ${posted.join(' and ')}`);
  if (wrong.length) throw new Error(wrong.join('\n        '));
  await page.evaluate(() => { window.__tdpNotReloaded = true; Dialog.hide('export-all-backups-modal'); });
  await waitFor('the reload', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded', 20000);
  await page.waitForFunction(() => document.querySelectorAll('#snapshot-list .preset-btn').length === 3, null, { timeout: WAIT_MS });
  const now = (await api('GET', ROUTE + '/library.json', undefined, admin)).json;
  const count = [now.snapshots, now.css_presets, now.canvas_presets, now.gradient_presets].map((list) => list.map((x) => x.name).join(', ')).join(' | ');
  if (count !== 'Theirs, Ember, Reef | Snippet | Animation | Gradient') throw new Error('the gallery is now: ' + count);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('a gallery save still waiting its half second, made here or sent as the designer opens, stops for another designer\'s', async ({ admin }) => {
  // A designer sends its gallery as it opens when there is a theme in it
  const ember = { name: 'Ember', version: '1.0.0', ...JSON.parse(markerTheme('instance').state) };
  const library = (...names) => JSON.stringify({ snapshots: [ember], css_presets: names.map((name) => ({ name, code: 'a{}' })) });
  const names = async () => ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.css_presets || []).map((p) => p.name).join(', ');
  await saveTheme(admin, markerTheme('instance', { customCssEnabled: true, customCSS: LIVE_CSS }));
  for (const opening of [false, true]) {
    const how = opening ? 'sent as the designer opened' : 'made here';
    await api('POST', ROUTE, { css: '', state: '', library: library('Old') }, admin);
    const page = await designerWithSaves(admin);
    // Its half seconds end when this says so, with whatever still waits then
    const hold = () => {
      const set = window.setTimeout, clear = window.clearTimeout, waiting = window.__tdpWaiting = new Map();
      window.setTimeout = (run, ms, ...args) => { if (ms !== 500) return set(run, ms, ...args); const id = set(() => {}, 1e9); waiting.set(id, run); return id; };
      window.clearTimeout = (id) => { waiting.delete(id); clear(id); };
      window.__tdpEnd = () => { for (const [id, run] of waiting) { waiting.delete(id); run(); } };
    };
    const press = (...ids) => page.evaluate((ids) => { for (const id of ids) document.getElementById(id).click(); }, ids);
    if (opening) {
      await page.context().addInitScript(hold);
      await page.reload();
    } else {
      await page.evaluate(hold);
      await press('save-css-btn');
      await page.evaluate(() => { document.getElementById('css-name-input').value = 'Mine'; });
      await press('confirm-save-css-btn');
    }
    await press('factory-reset-btn');  // an open dialog holds the reload off
    await page.waitForFunction(() => window.__tdpWaiting?.size > 0, null, { timeout: WAIT_MS }).catch(() => { throw new Error(`no gallery save was waiting, ${how}`); });
    page.saves.libraryPosted = 0;
    await saveGalleryElsewhere(admin, page, JSON.parse(library('Theirs')));
    await page.evaluate(() => { window.__tdpEnd(); });
    await new Promise((r) => setTimeout(r, 700));
    if (page.saves.libraryPosted || await names() !== 'Theirs') throw new Error(`${how}: the page sent ${page.saves.libraryPosted} gallery saves over theirs, and the gallery is now ${await names()}`);
    const opened = () => page.evaluate(() => performance.timeOrigin).catch(() => 0), before = await opened();
    await page.evaluate(() => { Dialog.hide('factory-reset-modal'); });
    await waitFor(`the reload that shows their gallery, ${how}`, async () => ![0, before].includes(await opened()) || 'not reloaded', 20000);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 1500));
    if (await names() !== 'Theirs') throw new Error(`${how}: the gallery is now ${await names()}`);
    const said = await page.evaluate(() => /gallery change wasn’t saved/.test(document.body.innerText));
    if (said === opening) throw new Error(`${how}: ${said ? 'it said a gallery change was lost, though nobody made one' : 'nothing said the change was lost'}`);
    await page.context().close();
  }
});

// The next four use only what is on screen. What someone else saves, by hue and theme name:
const hued = (h, more) => Object.fromEntries(MODES.map((m) => [m, { h, c: 40, l: 20, paletteEnabled: true, ...more }]));
const galleryTheme = (name, h, more) => ({ name, version: '1.0.0', ...hued(h, more) });
let huesSaved = 0;
async function saveHued(admin, h, linked, snapshots, origin = 'anotherdesigner') {
  const state = JSON.stringify({ ...hued(h), _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, linked === null ? null : { type: 'snapshot', id: linked }])) });
  await api('POST', ROUTE, { css: `/* ${++huesSaved} */`, state, origin, ...(snapshots && { library: JSON.stringify({ snapshots }) }) }, admin);
}
const saveSnapshotsElsewhere = (admin, snapshots) => api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner', library: JSON.stringify({ snapshots }) }, admin);
// The hue Dark and Light are saved with, the gallery, and which gallery theme the two name.
async function savedNow(admin) {
  const state = await savedState(admin), names = ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => t.name);
  const once = (list) => [...new Set(list)].join('/');
  return { hue: once(['dark', 'light'].map((m) => state[m].h)), gallery: names.join(', '),
    link: once(['dark', 'light'].map((m) => { const ref = state._activeThemeRef?.[m]; return ref ? names[ref.id] || 'nothing' : 'none'; })) };
}
// What the page says from now until it has reloaded, and then as it opens
async function saidUntilReloaded(page, what) {
  const said = [];
  const listen = async () => { const now = await page.evaluate(() => document.getElementById('action-toast')?.innerText || '').catch(() => ''); if (now && said.at(-1) !== now) said.push(now); };
  await waitFor(`the reload after ${what}`, async () => { await listen(); return await page.evaluate(() => !window.__tdpNotReloaded).catch(() => false) || 'not reloaded'; }, 20000);
  const before = said.length;
  for (let i = 0; i < 12 && said.length === before; i++) { await listen(); await new Promise((r) => setTimeout(r, 250)); }
  return said.join(' | ');
}

const INTER = '/assets/fonts/Inter-Variable.ttf';  // which comes with Open WebUI

test('a designer still loading its fonts leaves what someone else saves meanwhile, and one that never gets its live connection still saves', async ({ admin }) => {
  await saveHued(admin, 100, null, [galleryTheme('Ember', 10)]);
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  let slowFonts = 0;
  await page.route((url) => url.pathname === INTER, async (r) => {
    slowFonts++;
    await new Promise((ok) => setTimeout(ok, 3000));
    return r.fulfill({ status: 404, body: '' }).catch(() => {});
  });
  const served = page.waitForResponse((r) => new URL(r.url()).pathname === ROUTE);
  const opened = page.goto(BASE + ROUTE).catch(() => {});
  await served;
  await saveHued(admin, 200, 0, [galleryTheme('Theirs', 200), galleryTheme('Ember', 10)]);
  // It sends its theme and gallery well within this time, and listens only after it
  await new Promise((r) => setTimeout(r, 2500));
  const now = await savedNow(admin);
  if (!slowFonts) throw new Error('the designer never asked for its font, so nothing was slow');
  if (now.gallery !== 'Theirs, Ember') throw new Error('opening the designer left the gallery at: ' + now.gallery);
  if (now.hue !== '200') throw new Error('opening the designer put the older theme back');
  await opened;
  await page.waitForSelector('#snapshot-list .preset-btn[aria-label="Theirs"]', { state: 'attached', timeout: WAIT_MS })
    .catch(() => { throw new Error('the designer still shows the older gallery'); });
  await page.context().close();

  // A proxy that never lets the live connection through
  const alone = await openPage({ token: admin });
  await alone.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await alone.route((url) => url.pathname === ROUTE + '/events', () => {});
  await alone.goto(BASE + ROUTE);
  await alone.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2000));
  const save = async (name) => { await alone.click('#save-snapshot-btn'); await alone.fill('#theme-name-input', name); await alone.click('#confirm-save-btn'); };
  for (const [name, wanted] of [['One', 'One, Theirs, Ember'], ['Two', 'Two, One, Theirs, Ember']]) {
    await save(name);
    await waitFor(`${name} in the gallery without a live connection`, async () => { const { gallery } = await savedNow(admin); return gallery === wanted || gallery; });
  }
  // Nothing tells it of this one, so the server has to
  await saveSnapshotsElsewhere(admin, [galleryTheme('Later', 60)]);
  await alone.evaluate(() => { window.__tdpNotReloaded = true; });
  await save('Three');
  const said = await saidUntilReloaded(alone, 'a gallery change it never heard of');
  const { gallery } = await savedNow(admin);
  if (gallery !== 'Later') throw new Error('without a live connection it saved over the gallery: ' + gallery);
  if (!/wasn’t saved/.test(said)) throw new Error('nothing said that Three was not saved: ' + said);
  // Nor of a theme. Another mode on screen is no edit, and doesn't save the older one over it.
  await new Promise((r) => setTimeout(r, 1500));
  await saveHued(admin, 300, null);
  await alone.click('.mode-btn[data-mode="light"]');
  await new Promise((r) => setTimeout(r, 1500));
  const { hue } = await savedNow(admin);
  if (hue !== '300') throw new Error('without a live connection, showing another mode saved over the theme: hue ' + hue);
});

test('a designer that waits with its reload for an open dialog leaves a theme saved elsewhere as it is, and still saves its own to the gallery', async ({ admin }) => {
  const card = (i) => `#snapshot-list .preset-btn[data-index="${i}"]`;
  const dialogs = {
    'Save as New Theme': [async (page) => { await page.click('#save-snapshot-btn'); await page.fill('#theme-name-input', 'Mine'); }, '#confirm-save-btn'],
    'Delete': [(page) => page.click(card(0) + ' .delete-snapshot'), '#confirm-delete-btn'],
    'Apply Library Theme': [(page) => page.click(card(0)), '#confirm-sync-btn'],
    'Reset Mode': [(page) => page.click('#reset-mode-btn'), '#confirm-reset-btn'],
    'Global Reset': [(page) => page.click('#nuclear-btn'), '#confirm-nuclear-btn']
  };
  for (const [what, [open, confirm]] of Object.entries(dialogs)) {
    const saving = what === 'Save as New Theme';
    await saveHued(admin, 100, 1, [galleryTheme('Ember', 10), galleryTheme('Reef', 190)]);
    const page = await openDesigner(admin);
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await open(page);
    await page.waitForSelector(confirm, { state: 'visible', timeout: WAIT_MS });
    await saveHued(admin, 200, 1);
    await new Promise((r) => setTimeout(r, 1200));
    if (saving) {
      // Open WebUI switched to Light in another tab: the designer follows, and that changes no theme
      const other = await page.context().newPage();
      await other.goto(BASE + '/health');
      await other.evaluate(() => localStorage.setItem('theme', 'light'));
      await page.waitForSelector('.mode-btn.active[data-mode="light"]', { timeout: WAIT_MS });
      await new Promise((r) => setTimeout(r, 1000));
      if ((await savedNow(admin)).hue !== '200') throw new Error('following the mode of another tab put the older theme back');
    }
    await page.click(confirm);
    const said = await saidUntilReloaded(page, what);
    const now = await savedNow(admin);
    if (now.hue !== '200') throw new Error(`${what} saved over their theme: hue ${now.hue}`);
    if (now.link !== 'Reef') throw new Error(`after ${what} their theme, made from Reef, names ${now.link}`);
    const names = now.gallery.split(', ').sort().join(', ');
    if (names !== (saving ? 'Ember, Mine, Reef' : 'Ember, Reef')) throw new Error(`after ${what} the gallery is ${now.gallery}`);
    if (!saving && !(/Nothing was changed/.test(said) && /wasn’t made/.test(said))) throw new Error(`${what} did not say before and after the reload that nothing was changed: ${said}`);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  }
});

test('the other dialogs that hold the reload off leave a theme saved elsewhere as it is as well, for everyone and in a personal designer', async ({ admin }) => {
  const scripted = galleryTheme('Imported', 220, { canvasEnabled: true, canvasScript: LIVE_SCRIPT });
  const press = (page, id) => page.$eval('#' + id, (button) => button.click());
  // For each: what opens the dialog, its button, and the gallery after it. Those that would replace the theme or move its links do nothing.
  const dialogs = {
    'Delete All Themes': [(page) => press(page, 'delete-all-themes-btn'), 'confirm-delete-all-themes-btn', 'Ember, Reef'],
    'Selective Sync': [(page) => press(page, 'sync-mode-btn'), 'confirm-sync-btn', 'Ember, Reef'],
    'Global Reset with a backup': [async (page) => { await press(page, 'nuclear-btn'); await press(page, 'nuclear-backup-cb'); }, 'confirm-nuclear-btn', 'Ember, Reef'],
    'the question after an import': [(page) => page.evaluate((text) => {
      const data = new DataTransfer();
      data.items.add(new File([text], 'imported.json'));
      window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
    }, JSON.stringify(scripted)), 'ask-modal-confirm-btn', 'Imported, Ember, Reef'],
    'Save as New Theme, as JSON': [async (page) => {
      await press(page, 'save-snapshot-btn');
      await press(page, 'save-json-edit-btn');
      await page.fill('#save-json-edit-textarea', JSON.stringify(galleryTheme('Mine', 77)));
    }, 'save-json-save-btn', 'Ember, Reef, Mine'],
    'Save CSS Snippet': [async (page) => { await press(page, 'save-css-btn'); await page.fill('#css-name-input', 'My snippet'); }, 'confirm-save-css-btn', 'Ember, Reef'],
  };
  const problems = [];
  async function tryOne(what, [open, confirm, gallery], personal) {
    const path = ROUTE + (personal ? '/me' : ''), whose = personal ? ', personal' : '';
    const save = (h, place, more, extra) => api('POST', path, { css: `/* ${++huesSaved} */`, origin: 'anotherdesigner', ...extra,
      state: JSON.stringify({ ...hued(h, more), _activeThemeRef: byMode(...[0, 1].map(() => ({ type: 'snapshot', id: place }))) }) }, admin);
    await save(100, 1, { customCSS: '.mine { top: 0 }' }, { library: JSON.stringify({ snapshots: [galleryTheme('Ember', 10), galleryTheme('Reef', 190)] }) });
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.goto(BASE + ROUTE + (personal ? '?scope=me' : ''));
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await open(page);
    await page.waitForSelector('#' + confirm, { state: 'visible', timeout: WAIT_MS });
    const isImport = gallery.startsWith('Imported');
    if (isImport) await waitFor(`the import in the gallery${whose}`, async () => (await savedByMode(admin, path)).themes === gallery || 'not there');
    await save(200, isImport ? 2 : 1, { customCSS: '' });
    await new Promise((r) => setTimeout(r, 1200));
    await page.click('#' + confirm);
    const said = await saidUntilReloaded(page, what + whose);
    const now = await savedByMode(admin, path), css = (await api('GET', path + '/state.json', undefined, admin)).json.dark.customCSS;
    const isRefused = !/^Save/.test(what), wanted = { hues: byMode(200, 200), links: byMode('Reef', 'Reef') };
    if (now.themes !== gallery || css || Object.entries(wanted).some(([part, value]) => now[part] !== JSON.stringify(value))) problems.push(`${what}${whose}: ${JSON.stringify({ ...now, css })}`);
    if (now.presets.startsWith('My snippet') !== (what === 'Save CSS Snippet')) problems.push(`${what}${whose}: the presets are ${now.presets}`);
    if ((/Nothing was changed/.test(said) && /wasn’t made/.test(said)) !== isRefused) problems.push(`${what}${whose} said ${said}`);
    if (page.errors.length) problems.push(`${what}${whose}, page errors: ${page.errors.join(' | ')}`);
    await page.context().close();
  }
  try {
    for (const [what, dialog] of Object.entries(dialogs)) await Promise.all([false, true].map((personal) => tryOne(what, dialog, personal)));
  } finally {
    await api('POST', ROUTE + '/me', { css: '', reset: true, wipe_library: true }, admin);
  }
  if (problems.length) throw new Error(problems.join('\n        '));
});

test('a theme applied from a dialog that was open while the gallery changed elsewhere isn\'t linked to another theme', async ({ admin }) => {
  const linked = galleryTheme('Linked', 220, { canvasEnabled: true, canvasScript: LIVE_SCRIPT });
  const ways = {
    'Apply Library Theme': ['#confirm-sync-btn', '190', (page) => page.click('#snapshot-list .preset-btn[data-index="1"]')],
    // An import asks before it applies a theme with a script
    'Apply this theme?': ['#ask-modal-confirm-btn', '220', async (page) => {
      await page.route(/raw\.githubusercontent\.com/, (r) => /Linked/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(linked) }) : r.fulfill({ status: 404, body: '' }));
      await page.click('#import-json-btn');
      await page.fill('#import-url-input', 'https://raw.githubusercontent.com/example/themes/main/Linked.json');
      await page.click('#import-url-load-btn');
    }]
  };
  for (const [what, [confirm, hue, open]] of Object.entries(ways)) {
    const own = [galleryTheme('Ember', 10), galleryTheme('Reef', 190)];
    await saveHued(admin, 100, null, own);
    const page = await openDesigner(admin);
    await open(page);
    await page.waitForSelector(confirm, { state: 'visible', timeout: WAIT_MS });
    // The import itself is in the gallery by now
    if (hue === '220') await waitFor('the import in the gallery', async () => { const { gallery } = await savedNow(admin); return gallery === 'Linked, Ember, Reef' || gallery; });
    await saveSnapshotsElsewhere(admin, [galleryTheme('Theirs', 60), ...(hue === '220' ? [linked] : []), ...own]);
    await new Promise((r) => setTimeout(r, 1200));
    await page.click(confirm);
    await waitFor(`the theme ${what} applies`, async () => { const now = await savedNow(admin); return now.hue === hue || now; });
    const now = await savedNow(admin);
    if (!['none', hue === '220' ? 'Linked' : 'Reef'].includes(now.link)) throw new Error(`${what} linked the theme to ${now.link}`);
    if (!/^Theirs, /.test(now.gallery)) throw new Error(`${what} saved over the gallery: ${now.gallery}`);
    await page.context().close();
  }
});

test('a download for the gallery that the reload for another designer\'s change cuts off says so', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/cove.json';
  const cove = { ...galleryTheme('Cove', 80), updateUrl: url };
  const ways = {
    'an install from Community Themes': (page) => page.click('.community-install-btn'),
    'Install All': async (page) => { await page.click('#community-install-all-btn'); await page.click('#confirm-install-all-btn'); },
    'an import from an address, its dialog closed': async (page) => { await page.click('#import-json-btn'); await page.fill('#import-url-input', url); await page.click('#import-url-load-btn'); await page.keyboard.press('Escape'); }
  };
  for (const [what, start] of Object.entries(ways)) {
    await saveHued(admin, 100, null, [galleryTheme('Ember', 10)]);
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    let asked = false;
    await page.route(/raw\.githubusercontent\.com|github\.io/, (r) => {
      if (/catalog\.json/.test(r.request().url())) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ themes: [{ ...cove, importUrl: url }] }) });
      if (!/cove|themes-all/.test(r.request().url())) return r.fulfill({ status: 404, body: '' });
      asked = true;  // And never answered
    });
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('.community-install-btn', { state: 'visible', timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2000));
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await start(page);
    await waitFor(`the download of ${what}`, async () => asked || 'not asked for');
    await saveSnapshotsElsewhere(admin, [galleryTheme('Theirs', 60), galleryTheme('Ember', 10)]);
    const said = await saidUntilReloaded(page, what);
    if (!/download was cut off/.test(said)) throw new Error(`nothing said that ${what} was cut off: ${said}`);
    await page.context().close();
  }
});

test('an update found before the gallery changed goes to its own theme, one by one and through Update All', async ({ admin }) => {
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name, version, h) => ({ name, version, updateUrl: `https://raw.githubusercontent.com/example/themes/main/${name.toLowerCase()}.json`, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [theme('Reef', '1.0.0', 190), theme('Ember', '1.0.0', 10)] }) }, admin);
  const page = await openDesigner(admin);
  const updates = { reef: theme('Reef', '2.0.0', 200), ember: theme('Ember', '2.0.0', 20) }, dune = theme('Dune', '1.0.0', 60), cove = theme('Cove', '1.0.0', 120);
  let arrive;
  await page.route(/raw\.githubusercontent\.com|github\.io/, async (r) => {
    const url = r.request().url(), name = (/\/themes\/main\/(\w+)\.json/.exec(url) || [])[1];
    if (/catalog\.json/.test(url)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ themes: [dune, cove].map((t) => ({ ...t, importUrl: t.updateUrl })) }) });
    if (name === 'dune' || name === 'cove') await new Promise((ok) => { arrive = ok; });
    const body = { ...updates, dune, cove }[name];
    return r.fulfill(body ? { status: 200, contentType: 'application/json', body: JSON.stringify(body) } : { status: 404, body: '' });
  });
  const gallery = async () => ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => `${t.name} ${t.version} ${t.dark.h}`).join(', ');
  const expectGallery = (what, want) => waitFor(what, async () => { const got = await gallery(); return got === want || got; });
  const installMeanwhile = async (i, open) => {
    arrive = null;
    await installCommunity(page, i);
    await waitFor('the download on its way', async () => !!arrive);
    await open();
    arrive();
  };
  await page.reload();
  await page.waitForSelector('#community-install-all-btn', { state: 'visible', timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2500));
  // One goes in front while the update dialog is open
  await installMeanwhile(0, async () => {
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="1"] .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
  });
  await expectGallery('Dune installed', 'Dune 1.0.0 60, Reef 1.0.0 190, Ember 1.0.0 10');
  await page.click('#update-confirm-btn');
  await expectGallery('Ember updated', 'Dune 1.0.0 60, Reef 1.0.0 190, Ember 2.0.0 20');
  // And one while the list of updates is
  updates.ember = theme('Ember', '3.0.0', 30);
  arrive = null;
  await page.click('#check-updates-btn');
  await waitFor('the check asking for Dune', async () => !!arrive);
  arrive();
  await page.waitForSelector('#update-all-btn', { state: 'visible', timeout: WAIT_MS });
  await installMeanwhile(1, async () => {});
  await expectGallery('Cove installed', 'Cove 1.0.0 120, Dune 1.0.0 60, Reef 1.0.0 190, Ember 2.0.0 20');
  await page.click('#update-all-btn');
  await expectGallery('Update All', 'Cove 1.0.0 120, Dune 1.0.0 60, Reef 2.0.0 200, Ember 3.0.0 30');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('an update that was being checked for still goes in after a theme with parts missing was typed in as JSON', async ({ admin }) => {
  const live = JSON.parse(markerTheme('instance').state), updateUrl = 'https://raw.githubusercontent.com/example/themes/main/reef.json';
  const reef = (version, h) => ({ name: 'Reef', version, updateUrl, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [reef('1.0.0', 190)] }) }, admin);
  const page = await openDesigner(admin);
  let arrive;
  await page.route(/\/themes\/main\/reef\.json/, async (r) => {
    await new Promise((ok) => { arrive = ok; });
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(reef('2.0.0', 200)) });
  });
  await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
  await waitFor('the check on its way', async () => !!arrive);
  await page.click('#save-snapshot-btn');
  await page.click('#save-json-edit-btn');
  await page.fill('#save-json-edit-textarea', JSON.stringify({ name: 'Typed', dark: { h: 5 }, light: { h: 6 } }));
  await page.click('#save-json-save-btn');
  await page.waitForFunction(() => document.querySelector('#snapshot-list').innerText.includes('Typed'), null, { timeout: WAIT_MS });
  arrive();
  await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
  await page.click('#update-confirm-btn');
  await waitFor('the update in the gallery', async () => {
    const got = ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => `${t.name} ${t.version || ''} ${t.dark.h}`).join(', ');
    return /^Typed .* 5, Reef 2\.0\.0 200$/.test(got) || got;
  });
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('an update of a theme applied whole asks nothing about parts a valve switches off', async ({ admin }) => {
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (version, h) => ({ name: 'Ember', version, updateUrl: 'https://example.test/ember.json', ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h,
    canvasEnabled: true, canvasScript: 'self.onmessage = function () {};', customCSS: 'p { color: red }', customCssEnabled: true,
    gradientEnabled: true, gradientType: 'linear', gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }])) });
  const wrong = [];
  try {
    for (const valve of ['enable_auth_page_theming', 'enable_canvas_fx', 'enable_custom_css', 'enable_gradient_builder']) {
      await setValves(admin, {});
      const { name, version, updateUrl, ...modes } = theme('1.0.0', 10);
      const state = { ...modes, _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 0 }])) };
      await api('POST', ROUTE, { css: `/* ${valve} */`, state: JSON.stringify(state), library: JSON.stringify({ snapshots: [theme('1.0.0', 10)] }) }, admin);
      await setValves(admin, { [valve]: false });
      const page = await openDesigner(admin);
      await page.route(/raw\.githubusercontent\.com|example\.test/, (r) => r.fulfill(/ember\.json/.test(r.request().url())
        ? { status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(theme('2.0.0', 20)) } : { status: 404, body: '' }));
      await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
      await page.click('#update-confirm-btn', { timeout: WAIT_MS });
      let asked = '';
      await waitFor('the update asked or installed', async () => {
        asked = await page.evaluate(() => document.getElementById('ask-modal').style.display === 'flex' ? document.getElementById('ask-modal-msg').textContent : '');
        return !!asked || (await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots?.[0]?.version === '2.0.0' || 'neither';
      });
      if (asked) wrong.push(`${valve} off: ${asked.replace(/\s+/g, ' ')}`);
      await page.context().close();
    }
  } finally {
    await setValves(admin, {});
  }
  if (wrong.length) throw new Error(wrong.join(' || '));
});

test('two updates that ask at the same time are asked and answered one after the other', async ({ admin }) => {
  const raw = 'https://raw.githubusercontent.com/example/themes/main/';
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name, version, change = {}) => ({ name, version, updateUrl: raw + name.toLowerCase() + '.json', ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], ...change }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [theme('Ember', '1.0.0'), theme('Reef', '1.0.0')] }) }, admin);
  const page = await openDesigner(admin);
  const arrive = {};
  await page.route(/raw\.githubusercontent\.com/, async (r) => {
    const name = (/main\/(ember|reef)\.json/.exec(r.request().url()) || [])[1];
    const json = (body) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/manifest\.json/.test(r.request().url())) return json({ manifestVersion: 1, themes: Object.fromEntries(['Ember', 'Reef'].map((n) => [n, theme(n, '2.0.0')])) });
    if (!name) return r.fulfill({ status: 404, body: '' });
    await new Promise((ok) => { arrive[name] = ok; });
    return json(theme(name === 'ember' ? 'Ember' : 'Reef', '2.0.0', { canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${name} */ };` }));
  });
  const shown = () => page.evaluate(() => (document.getElementById('ask-modal').style.display === 'flex' && /^(\w+) adds/.exec(document.getElementById('ask-modal-msg').textContent) || [])[1] || 'nothing');
  const gallery = async () => ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => `${t.name} ${t.version}`).join(', ');
  await page.click('#check-updates-btn');
  // A row found through the manifest downloads its theme on the click
  for (const i of [0, 1]) await page.click(`#update-results-list [data-update-index="${i}"] .btn-primary`, { timeout: WAIT_MS });
  await waitFor('both downloads on their way', async () => !!(arrive.ember && arrive.reef));
  arrive.ember();
  await waitFor('the question about Ember', async () => { const got = await shown(); return got === 'Ember' || got; });
  arrive.reef();
  await new Promise((r) => setTimeout(r, 1000));
  const first = await shown();
  // A double click, whose second click mustn't answer the question that comes next
  await page.dblclick('#ask-modal-confirm-btn');
  await waitFor('an update installed', async () => /2\.0\.0/.test(await gallery()) || 'none');
  await new Promise((r) => setTimeout(r, 1000));
  const installed = await gallery();
  if (installed !== (first === 'Ember' ? 'Ember 2.0.0, Reef 1.0.0' : 'Ember 1.0.0, Reef 2.0.0')) throw new Error(`Install on the question about ${first} left the gallery at: ${installed}`);
  if (first !== 'Ember') throw new Error('the question about Reef took the place of the one about Ember');
  if (await shown() !== 'Reef') throw new Error(`after the question about Ember, ${await shown()} was asked`);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ask-modal', { state: 'hidden', timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 1500));
  if (await gallery() !== 'Ember 2.0.0, Reef 1.0.0') throw new Error('after a no to Reef the gallery is: ' + await gallery());
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('three questions at once come in their order, each gets its own answer, and a double click on a button or the backdrop answers only one', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const yes = '#ask-modal-confirm-btn', no = '#ask-modal [data-dismiss]';
  const shown = () => page.evaluate(() => document.getElementById('ask-modal').style.display === 'flex' ? document.getElementById('ask-modal-title').textContent : 'none');
  const cases = [
    ['a click each', [() => page.click(yes), () => page.click(no), () => page.click(yes)], [true, false, true]],
    ['a double click on yes', [() => page.dblclick(yes), () => page.dblclick(yes), () => page.dblclick(yes)], [true, true, true]],
    ['a double click on Cancel', [() => page.dblclick(no), () => page.click(yes), () => page.dblclick(no)], [false, true, false]],
    ['a double click on the backdrop', [() => page.mouse.dblclick(5, 5), () => page.click(yes), () => page.mouse.dblclick(5, 5)], [false, true, false]],
    ['Escape, Enter and the backdrop', [() => page.keyboard.press('Escape'), () => page.keyboard.press('Enter'), () => page.mouse.click(5, 5)], [false, true, false]],
  ];
  for (const [how, answers, want] of cases) {
    await page.evaluate(() => {
      window.__answers = [];
      for (const i of [0, 1, 2]) Dialog.confirm(`Question ${i}`, 'Really?', 'Go').then((is) => { window.__answers[i] = is; });
    });
    for (const [i, answer] of answers.entries()) {
      if (await shown() !== `Question ${i}`) throw new Error(`with ${how}, question ${i} was due and this was asked: ${await shown()}`);
      await answer();
      await page.waitForFunction((i) => window.__answers[i] !== undefined, i, { timeout: WAIT_MS });
    }
    const got = await page.evaluate(() => window.__answers);
    if (JSON.stringify(got) !== JSON.stringify(want) || await shown() !== 'none') throw new Error(`with ${how} the answers were ${JSON.stringify(got)}, and then ${await shown()} was asked`);
  }
  // The next question about the same update comes before one that was waiting
  const order = await page.evaluate(async () => {
    const seen = [], answer = () => new Promise((ok) => setTimeout(() => { seen.push(document.getElementById('ask-modal-title').textContent); document.getElementById('ask-modal-confirm-btn').click(); ok(); }, 50));
    const first = (async () => { await Dialog.confirm('First', ''); await Dialog.confirm('First, again', ''); })(), second = Dialog.confirm('Second', '');
    for (let i = 0; i < 3; i++) await answer();
    await Promise.all([first, second]);
    return seen.join(' | ');
  });
  if (order !== 'First | First, again | Second') throw new Error('the questions came as ' + order);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('Sync copies the parts of a gallery theme that the mode on screen has as the theme made them, and the rest from the mode on screen', async ({ admin }) => {
  const mode = (n, l) => ({ ...JSON.parse(markerTheme('instance').state).dark, h: n, l, surfacesEnabled: true, surfaceSidebarOpacity: n,
    canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ember ${n} */ };`, customCssEnabled: true, customCSS: `html { --tdp-ember: ${n}; }`, autoScope: false });
  const ember = { name: 'Ember', version: '1.0.0', dark: mode(10, 20), oled: mode(11, 0), light: mode(12, 90), her: mode(13, 80) };
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [ember] }) }, admin);
  const page = await openDesigner(admin);

  // What a mode shows, as h/l/sidebar and the theme's mode its script and CSS are from
  const shown = async (name) => {
    const m = (await savedState(admin))[name];
    const from = (on, text) => on ? (/ember:? (\d+)/.exec(text) || [])[1] || text : 'off';
    return [m.h, m.l, m.surfaceSidebarOpacity, from(m.canvasEnabled, m.canvasScript), from(m.customCssEnabled, m.customCSS)].join('/');
  };
  const expectModes = (what, want) => waitFor(what, async () => {
    const got = {};
    for (const name of Object.keys(want)) got[name] = await shown(name);
    return JSON.stringify(got) === JSON.stringify(want) || got;
  });
  const dialog = async (open) => {
    await open();
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
  };
  const applyEmber = () => dialog(() => page.click('#snapshot-list .preset-btn[data-index="0"] .card-apply'));
  // Opens Sync, reads which parts it marks as different, and copies them all
  const sync = async (parts) => {
    await dialog(() => page.click('#sync-mode-btn'));
    const differ = await page.$$eval('[id^="sync-badge-"].diff-detected', (all) => all.map((el) => el.id.slice('sync-badge-'.length)));
    if (differ.join() !== parts.join()) throw new Error(`Sync marked ${differ.join() || 'nothing'} as different, not ${parts.join() || 'nothing'}`);
    await page.click('#confirm-sync-btn');
    await page.waitForSelector('#sync-modal', { state: 'hidden', timeout: WAIT_MS });
  };

  await applyEmber();
  await page.uncheck('#sync-opt-canvas');
  await page.uncheck('#sync-opt-css');
  await page.click('#confirm-sync-btn');
  await expectModes('Ember applied without its scripts and CSS', { dark: '10/20/10/off/off', light: '12/90/12/off/off' });
  await sync([]);
  // Long enough for the designer's debounced save to have landed
  await new Promise((r) => setTimeout(r, 3000));
  await expectModes('Sync from a Dark without the script and CSS', { dark: '10/20/10/off/off', light: '12/90/12/off/off' });

  // Dark gets the whole theme, so Sync gives Light its own script and CSS, not Dark's
  await applyEmber();
  for (const pill of await page.$$('#sync-target-container .sync-mode-pill.active')) {
    if (await pill.getAttribute('aria-label') !== 'Dark') await pill.click();
  }
  await page.click('#confirm-sync-btn');
  await expectModes('Dark with the whole theme', { dark: '10/20/10/10/10', light: '12/90/12/off/off' });
  await sync(['css', 'canvas']);
  await expectModes('Light with its own version of each part', { dark: '10/20/10/10/10', light: '12/90/12/12/12' });

  // A color changed in Dark since is copied from Dark, with the part it belongs to
  const pick = (selector, color) => page.$eval(selector, (el, value) => {
    el.value = value;
    ['input', 'change'].forEach((type) => el.dispatchEvent(new Event(type, { bubbles: true })));
  }, color);
  await pick('#variable-grid .var-picker', '#00ff00');
  await sync(['overrides']);
  await waitFor('the variable changed in Dark copied to Light', async () => {
    const { overrides } = (await savedState(admin)).light;
    return Object.values(overrides).join() === '#00ff00' || overrides;
  });
  await expectModes('Light with only its variables from Dark', { light: '12/90/12/12/12' });
  await pick('#accent-grid .var-picker[data-accent]', '#ff0000');
  await sync(['palette']);
  await expectModes('Light with the palette of Dark and the rest its own', { light: '10/20/12/12/12' });
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

// The list of updates with Ember, Reef and Dune in it, found through the manifest, so each is downloaded on the click that installs it
async function openUpdateList(admin, answer = async () => true, offered = ['Ember', 'Reef', 'Dune']) {
  const live = JSON.parse(markerTheme('instance').state), names = ['Ember', 'Reef', 'Dune'];
  const theme = (name, version, h) => ({ name, version, updateUrl: `https://raw.githubusercontent.com/example/themes/main/${name}.json`, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: names.map((name) => theme(name, '1.0.0', 10)) }) }, admin);
  const page = await openDesigner(admin);
  page.downloads = [];
  page.notices = [];
  await page.route(/raw\.githubusercontent\.com/, async (r) => {
    const json = (body) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/manifest\.json/.test(r.request().url())) return json({ manifestVersion: 1, themes: Object.fromEntries(names.map((name) => [name, theme(name, offered.includes(name) ? '2.0.0' : '1.0.0', 20)])) });
    const name = (/themes\/main\/(\w+)\.json/.exec(r.request().url()) || [])[1];
    if (!names.includes(name)) return r.fulfill({ status: 404, body: '' });
    page.downloads.push(name);
    await new Promise((ok) => setTimeout(ok, 700));
    const change = await answer(name, page.downloads.filter((n) => n === name).length);
    if (!change) return r.fulfill({ status: 500, body: '' });
    const update = theme(name, '2.0.0', 20);
    if (change !== true) MODES.forEach((m) => Object.assign(update[m], change));
    return json(update);
  });
  await page.exposeFunction('__tdpNotice', (text) => { page.notices.push(text); });
  await page.evaluate(() => { const el = document.getElementById('action-toast'); new MutationObserver(() => window.__tdpNotice(el.innerText)).observe(el, { childList: true, characterData: true, subtree: true }); });
  page.row = (i) => `#update-results-list [data-update-index="${i}"] .btn-primary`;
  page.expectGallery = (what, want) => waitFor(what, async () => {
    const got = ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => `${t.name} ${t.version}`).join(', ');
    return got === want || got;
  });
  await page.click('#check-updates-btn');
  await page.waitForSelector(page.row(names.indexOf(offered.at(-1))), { state: 'visible', timeout: WAIT_MS });
  // What the list says over its rows, the themes in it, and Update All
  page.list = () => page.evaluate(() => {
    const all = document.getElementById('update-all-btn'), rows = [...document.querySelectorAll('#update-results-list .update-result-row')];
    return `${document.getElementById('updates-left').innerText.toLowerCase()}: ${rows.map((row) => row.innerText.split('\n')[0]).join() || 'none'}; ${getComputedStyle(all).display === 'none' ? 'no button' : all.textContent}`;
  });
  page.expectList = (want) => waitFor('the list', async () => { const got = await page.list(); return got === want || got; });
  return page;
}

test('a theme leaves the list of updates once it is updated or ignored, and the keyboard goes on with the next one', async ({ admin }) => {
  const page = await openUpdateList(admin);
  await page.expectList('updates available (3): Ember,Reef,Dune; Update All');
  const focused = () => page.evaluate(() => { const at = document.activeElement; return `${at.textContent} ${at.closest('.update-result-row')?.innerText.split('\n')[0] || ''}`.trim(); });
  await page.focus(page.row(1));
  await page.keyboard.press('Enter');
  await page.expectList('updates available (2): Ember,Dune; Update All');
  if (await focused() !== 'Update Dune') throw new Error('after Reef the focus is on ' + await focused());
  await page.focus('#update-results-list [data-update-index="2"] button:text-is("Ignore")');
  await page.keyboard.press('Enter');
  await page.expectList('updates available (1): Ember; Update All');
  if (await focused() !== 'Update Ember') throw new Error('after Dune the focus is on ' + await focused());
  await page.keyboard.press('Enter');
  await page.expectList('✓ 2 theme(s) updated: none; no button');
  if (await focused() !== 'Close') throw new Error('after the last one the focus is on ' + await focused());
  await page.expectGallery('two updated, Dune ignored', 'Ember 2.0.0, Reef 2.0.0, Dune 1.0.0');
  // What was ignored is this one step: the next version is offered again
  const kept = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('ignored_updates'))));
  if (JSON.stringify(kept) !== '[{"from":"1.0.0","to":"2.0.0"}]') throw new Error('ignored: ' + JSON.stringify(kept));
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('a double click on Update in the list of updates installs that theme once and reports no failure', async ({ admin }) => {
  const page = await openUpdateList(admin);
  await page.dblclick(page.row(1));
  await page.expectGallery('Reef updated', 'Ember 1.0.0, Reef 2.0.0, Dune 1.0.0');
  await new Promise((r) => setTimeout(r, 1500));
  if (page.downloads.join() !== 'Reef') throw new Error('the double click downloaded ' + page.downloads.join());
  if (page.notices.some((text) => /gallery has changed/.test(text))) throw new Error('it said: ' + page.notices.join(' / '));
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('Update All leaves out a theme its row has updated or is updating, in its question and in its count', async ({ admin }) => {
  const page = await openUpdateList(admin);
  await page.click(page.row(1));
  await page.expectGallery('Reef updated', 'Ember 1.0.0, Reef 2.0.0, Dune 1.0.0');
  // Dune's download is still on its way
  await page.click(page.row(2));
  await page.click('#update-all-btn');
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  const asked = await page.textContent('#ask-modal-title');
  await page.click('#ask-modal-confirm-btn');
  await page.expectGallery('all three updated', 'Ember 2.0.0, Reef 2.0.0, Dune 2.0.0');
  await waitFor('the end of Update All', async () => page.notices.some((text) => /^(⚠️ )?Updated \d/.test(text)) || page.notices.join(' / '));
  await new Promise((r) => setTimeout(r, 1000));
  await page.expectList('✓ 3 theme(s) updated: none; no button');
  const wrong = page.notices.filter((text) => /could not|gallery has changed/.test(text));
  if (asked !== 'Install 1 update?' || wrong.length) throw new Error(`it asked "${asked}", and it reported: ${page.notices.join(' / ')}`);
  if (page.downloads.slice().sort().join() !== 'Dune,Ember,Reef') throw new Error('downloaded: ' + page.downloads.join());
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('Update All leaves out an update that was ignored, and has nothing to do once every row is ignored', async ({ admin }) => {
  const page = await openUpdateList(admin);
  const ignore = (i) => page.click(`#update-results-list [data-update-index="${i}"] button:text-is("Ignore")`);
  // Not while the row's update is on its way: it is installed all the same
  await page.click(page.row(2));
  await ignore(2);
  await page.expectGallery('Dune updated', 'Ember 1.0.0, Reef 1.0.0, Dune 2.0.0');
  if (page.notices.some((text) => /^Ignored/.test(text))) throw new Error('Ignore on a row being updated said: ' + page.notices.join(' / '));
  await ignore(1);
  await page.click('#update-all-btn');
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  const asked = await page.textContent('#ask-modal-title');
  await page.click('#ask-modal-confirm-btn');
  await waitFor('the end of Update All', async () => page.notices.some((text) => /^(⚠️ )?Updated \d/.test(text)) || page.notices.join(' / '));
  await page.expectGallery('Ember updated and Reef left alone', 'Ember 2.0.0, Reef 1.0.0, Dune 2.0.0');
  await page.expectList('✓ 2 theme(s) updated: none; no button');
  if (asked !== 'Install 1 update?') throw new Error(`it asked "${asked}"`);
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();

  const again = await openUpdateList(admin);
  // Ignored for this version step in the browser that did it, and this is another one
  for (const i of [0, 1, 2]) await again.click(`#update-results-list [data-update-index="${i}"] button:text-is("Ignore")`);
  await again.expectList('no updates left: none; no button');
  if (again.errors.length) throw new Error('page errors: ' + again.errors.join(' | '));
  await again.context().close();
});

test('updates still running when the list is checked again leave Update All and the rows of the new list usable', async ({ admin }) => {
  const wrong = [];
  for (const how of ['the rows', 'Update All']) {
    let release;
    const held = new Promise((ok) => { release = ok; }), offered = ['Ember', 'Reef'];
    const page = await openUpdateList(admin, async () => { await held; return true; }, offered);
    if (how === 'the rows') for (const i of [0, 1]) await page.click(page.row(i));
    else { await page.click('#update-all-btn'); await answerAsk(page); }
    await waitFor('a download on its way', async () => page.downloads.length > 0);
    // Dune gets an update in the meantime
    offered.push('Dune');
    await page.click('#update-results-modal [data-dismiss]');
    await page.click('#check-updates-btn');
    await page.waitForSelector(page.row(2), { state: 'visible', timeout: WAIT_MS });
    release();
    await page.expectGallery('Ember and Reef updated', 'Ember 2.0.0, Reef 2.0.0, Dune 1.0.0');
    await new Promise((r) => setTimeout(r, 700));
    const got = await page.evaluate((dune) => { const all = document.getElementById('update-all-btn'), row = document.querySelector(dune); return `${all.textContent}${all.disabled ? ' (off)' : ''}, Dune: ${row.textContent}${row.disabled ? ' (off)' : ''}`; }, page.row(2));
    if (got !== 'Update All, Dune: Update') wrong.push(`through ${how}: ${got}`);
    await page.click(page.row(2));
    await page.expectGallery('Dune updated from the new list', 'Ember 2.0.0, Reef 2.0.0, Dune 2.0.0');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  }
  if (wrong.length) throw new Error(wrong.join(' | '));
});

test('Update All keeps to the list it was started from when Check for Updates makes a new one', async ({ admin }) => {
  let release;
  const held = new Promise((ok) => { release = ok; }), offered = ['Ember', 'Reef'];
  const page = await openUpdateList(admin, async (name) => { if (name === 'Ember') await held; return true; }, offered);
  await page.click('#update-all-btn');
  await answerAsk(page);
  await waitFor('Ember\'s download on its way', async () => page.downloads.length > 0);
  // Reef is deleted, so Dune takes its place, and Dune has an update by now
  await page.click('#update-results-modal [data-dismiss]');
  await cardButton(page.locator('#snapshot-list .preset-btn[data-index="1"] .delete-snapshot'));
  await page.click('#confirm-delete-btn');
  await page.expectGallery('Reef deleted', 'Ember 1.0.0, Dune 1.0.0');
  offered.push('Dune');
  await page.click('#check-updates-btn');
  await page.waitForSelector(page.row(1), { state: 'visible', timeout: WAIT_MS });
  release();
  await waitFor('the end of Update All', async () => page.notices.some((text) => /Updated \d/.test(text)) || page.notices.join(' / '));
  await new Promise((r) => setTimeout(r, 1000));
  await page.expectGallery('only Ember updated, as Dune was not in that list', 'Ember 2.0.0, Dune 1.0.0');
  if (page.downloads.includes('Dune')) throw new Error('downloaded: ' + page.downloads.join());
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('a theme whose update finishes after Check for Updates was pressed again isn\'t offered in the new list', async ({ admin }) => {
  const wrong = [];
  for (const when of ['once the new list is there', 'while the new list is being made']) {
    let release, list;
    const held = new Promise((ok) => { release = ok; }), listed = new Promise((ok) => { list = ok; });
    const page = await openUpdateList(admin, async (name) => { if (name === 'Ember') await held; return true; }, ['Ember', 'Reef']);
    const rows = () => page.evaluate(() => [...document.querySelectorAll('#update-results-list [data-update-index]')].map((row) => { const b = row.querySelector('.btn-primary'); return `${row.dataset.updateIndex} ${b.textContent}${b.disabled ? ' (off)' : ''}`; }).join(', '));
    const all = () => page.$eval('#update-all-btn', (b) => `${b.style.display === 'none' ? 'hidden' : b.textContent}${b.disabled ? ' (off)' : ''}`);
    await page.click(page.row(0));
    await waitFor('Ember\'s download on its way', async () => page.downloads.length > 0);
    await page.click('#update-results-modal [data-dismiss]');
    if (when === 'while the new list is being made') {
      await page.route(/manifest\.json/, async (r) => { await listed; await r.fallback(); });
      await page.click('#check-updates-btn');
      release();
      await page.expectGallery('Ember updated', 'Ember 2.0.0, Reef 1.0.0, Dune 1.0.0');
      list();
      await page.waitForSelector(page.row(1), { state: 'visible', timeout: WAIT_MS });
      const got = await rows();
      if (got !== '1 Update') wrong.push(`${when}, the rows: ${got}`);
    } else {
      await page.click('#check-updates-btn');
      await page.waitForSelector(page.row(0), { state: 'visible', timeout: WAIT_MS });
      // Its update is still on its way, so a click there starts no second one
      await page.click(page.row(0));
      release();
      await page.expectGallery('Ember updated', 'Ember 2.0.0, Reef 1.0.0, Dune 1.0.0');
      await new Promise((r) => setTimeout(r, 1500));
      let got = `${await rows()}; ${await all()}`;
      if (got !== '1 Update; Update All') wrong.push(`${when}, the rows and Update All: ${got}`);
      if (page.downloads.join() !== 'Ember') wrong.push(`${when}, downloaded: ${page.downloads.join()}`);
      if (page.notices.some((text) => /gallery has changed/.test(text))) wrong.push(`${when}, it said: ${page.notices.join(' / ')}`);
      await page.click(page.row(1));
      await page.expectGallery('Reef updated', 'Ember 2.0.0, Reef 2.0.0, Dune 1.0.0');
      await new Promise((r) => setTimeout(r, 1000));
      got = `${await rows()}; ${await all()}`;
      if (got !== '; hidden (off)' && got !== '; hidden') wrong.push(`${when}, with both updated: ${got}`);
    }
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  }
  if (wrong.length) throw new Error(wrong.join(' | '));
});

test('an update in the list can be installed again after its download failed and after a no', async ({ admin }) => {
  // Reef's first download fails, and it brings CSS, which asks
  const page = await openUpdateList(admin, async (name, nth) => name === 'Reef' ? nth > 1 && { customCSS: 'p { color: red }', customCssEnabled: true } : true);
  await page.click(page.row(1));
  await waitFor('the failed download', async () => page.notices.some((text) => /^Error/.test(text)) || page.notices.join(' / '));
  await page.click(page.row(1));
  await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ask-modal', { state: 'hidden', timeout: WAIT_MS });
  await page.click(page.row(1));
  await answerAsk(page);
  await page.expectGallery('Reef updated at last', 'Ember 1.0.0, Reef 2.0.0, Dune 1.0.0');
  if (page.downloads.join() !== 'Reef,Reef,Reef') throw new Error('downloaded: ' + page.downloads.join());
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  await page.context().close();
});

test('Check for Updates finishes with a host that never answers, one that stalls mid-body and one that streams past the cap', async ({ admin }) => {
  // No content-length, so only counting the bytes as they arrive stops it
  let streamed = 0;
  const server = require('http').createServer((req, res) => {
    if (req.url === '/hang.json') return;
    const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    if (req.url === '/ok.json') { res.writeHead(200, cors); res.end(JSON.stringify(entry('Fine', '2.0.0'))); return; }
    res.writeHead(200, cors);
    if (req.url === '/stall.json') { res.write('{"name":'); return; }
    const chunk = Buffer.alloc(1 << 20, 0x20);
    let open = true;
    res.on('close', () => { open = false; });
    const pump = () => { while (open && streamed < 200 * chunk.length) { streamed += chunk.length; if (!res.write(chunk)) return res.once('drain', pump); } if (open) res.end('{}'); };
    pump();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const at = (file) => `http://127.0.0.1:${server.address().port}/${file}`;
  const live = JSON.parse(markerTheme('instance').state);
  const entry = (name, version, file) => ({ name, version, updateUrl: file ? at(file) : '', ...live });
  try {
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry('Hangs', '1.0.0', 'hang.json'), entry('Huge', '1.0.0', 'huge.json'), entry('Stalls', '1.0.0', 'stall.json'), entry('Fine', '1.0.0', 'ok.json')] }) }, admin);
    const page = await openDesigner(admin);
    await page.route(/raw\.githubusercontent\.com/, (r) => r.fulfill({ status: 404 }));
    const started = Date.now();
    await page.click('#check-updates-btn');
    await page.waitForSelector('#update-results-modal', { state: 'visible', timeout: 30000 });
    const took = Date.now() - started;
    const text = await page.textContent('#update-results-list');
    for (const want of ['Updates Available (1)', 'Errors (3)', "didn't answer within 15 seconds", 'stopped sending for 15 seconds', 'Response too large']) {
      if (!text.includes(want)) throw new Error(`the results lack "${want}": ${text.slice(0, 400)}`);
    }
    if (took > 25000) throw new Error(`the check took ${took}ms`);
    if (streamed > 64 * 1024 * 1024) throw new Error(`the designer kept reading past the cap: ${streamed} bytes sent`);
    if (await page.$eval('#check-updates-btn', (b) => b.disabled)) throw new Error('Check for Updates stayed disabled');
    await page.context().close();
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

// The Custom CSS editor and the hue slider, driven through their own handlers
function designerControls(page) {
  return {
    now: () => page.evaluate(() => ({ css: document.getElementById('custom-css-editor').value, h: document.getElementById('sl-h').value })),
    type: (text) => page.evaluate((t) => {
      const editor = document.getElementById('custom-css-editor');
      editor.value = t;
      editor.dispatchEvent(new Event('input'));
    }, text),
    setHue: (h) => page.evaluate((v) => {
      const slider = document.getElementById('sl-h');
      slider.value = v;
      slider.dispatchEvent(new Event('input'));
      slider.dispatchEvent(new Event('change'));
    }, h),
    wheelHue: () => page.evaluate(() => document.getElementById('sl-h').dispatchEvent(new WheelEvent('wheel', { deltaY: -1, cancelable: true }))),
    click: (id) => page.evaluate((i) => document.getElementById(i).click(), id),
    ctrl: (key, shiftKey = false) => page.evaluate(([k, s]) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, ctrlKey: true, shiftKey: s })), [key, shiftKey]),
  };
}

test('a slider let go where it began adds nothing to Undo and leaves Redo alone', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const ui = designerControls(page);
  const expectHue = async (want, after) => {
    const { h } = await ui.now();
    if (h !== want) throw new Error(`${after}: ${h}, expected ${want}`);
  };
  await page.click('.tab[data-tab="lch"]');
  await page.locator('#sl-h').scrollIntoViewIfNeeded();
  const slider = await page.$eval('#sl-h', (s) => {
    window.__sent = [];
    for (const type of ['input', 'change']) s.addEventListener(type, () => window.__sent.push(type));
    const { left, top, width, height } = s.getBoundingClientRect();
    return { left, width, y: top + height / 2 };
  });
  const x = (share) => slider.left + slider.width * share;
  // By mouse, since not every hue has a pixel of its own to come back to
  const pick = async (share) => { await page.mouse.click(x(share), slider.y); return (await ui.now()).h; };
  const awayAndBack = async (share) => {
    await page.evaluate(() => { window.__sent = []; });
    await page.mouse.move(x(share), slider.y);
    await page.mouse.down();
    await page.mouse.move(x(0.8), slider.y);
    await page.mouse.move(x(share), slider.y);
    await page.mouse.up();
    // Chrome tells of each move, and of no change in the end
    const sent = await page.evaluate(() => window.__sent.join());
    if (sent !== 'input,input') throw new Error('the slider sent ' + sent);
  };
  const first = await pick(0.3), second = await pick(0.5);
  await awayAndBack(0.5);
  await expectHue(second, 'after the drag');
  await ui.click('undo-btn');
  await expectHue(first, 'one Undo after the drag');
  await awayAndBack(0.3);
  await ui.click('redo-btn');
  await expectHue(second, 'Redo after the drag');
});

test('Undo right after typing or turning a slider undoes just that, and Redo brings it back', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  const ui = designerControls(page);
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const expectNow = async (want, label) => {
    const got = await ui.now();
    if (got.css !== want.css || got.h !== want.h) throw new Error(`${label}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  };
  // The editor applies text after 500ms and records it for Undo 800ms later
  for (const wait of [100, 700]) {
    await ui.setHue(String(100 + wait / 100));
    const before = await ui.now();
    const typed = before.css + `/* typed, undone after ${wait}ms */`;
    await ui.type(typed);
    await pause(wait);
    await ui.click('undo-btn');
    await pause(1500);
    await expectNow(before, `Undo ${wait}ms after typing`);
    await ui.click('redo-btn');
    await pause(300);
    await expectNow({ ...before, css: typed }, `Redo of typing undone after ${wait}ms`);
  }
  // Clear replaces the text the editor is still holding back
  const typed = (await ui.now()).css + '/* typed, then cleared */';
  await ui.type(typed);
  await pause(100);
  await ui.click('clear-css-btn');
  await pause(1500);
  const cleared = await ui.now();
  if (cleared.css !== '') throw new Error('Clear 100ms after typing left: ' + JSON.stringify(cleared.css));
  await ui.click('undo-btn');
  await pause(300);
  await expectNow({ ...cleared, css: typed }, 'Undo of Clear');
  // A wheel turn is recorded for Undo 400ms after it stops
  const before = await ui.now();
  await ui.wheelHue();
  await pause(100);
  const turned = await ui.now();
  if (turned.h === before.h) throw new Error('the wheel did not turn the slider');
  await ui.ctrl('z');
  await pause(800);
  await expectNow(before, 'Ctrl+Z right after a wheel turn');
  await ui.ctrl('z', true);
  await pause(300);
  await expectNow(turned, 'Ctrl+Shift+Z after undoing a wheel turn');
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

test('an Animation Settings control changed right after typing in the Canvas FX editor keeps its value and focus', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  await page.click('.tab[data-tab="canvas"]');
  const script = 'const CONFIG = {\n  speed: 2, // 1-5\n};\n';
  const type = (text) => page.evaluate((v) => {
    const editor = document.getElementById('canvas-fx-editor');
    editor.value = v;
    editor.dispatchEvent(new Event('input'));
  }, text);
  await type(script);
  await page.waitForSelector('#canvas-settings-body input[data-key="speed"]', { state: 'attached', timeout: WAIT_MS });
  // The editor still holds this text back when the slider moves
  await type(script + '// typed\n');
  await page.evaluate(() => {
    const slider = document.querySelector('#canvas-settings-body input[data-key="speed"]');
    slider.focus();
    slider.value = '4';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    slider.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await new Promise((r) => setTimeout(r, 1500));
  const got = await page.evaluate(() => {
    const slider = document.querySelector('#canvas-settings-body input[data-key="speed"]');
    return {
      script: document.getElementById('canvas-fx-editor').value,
      panel: slider && slider.value,
      focused: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key || null : null,
    };
  });
  if (!/speed: 4/.test(got.script) || !/\/\/ typed/.test(got.script)) throw new Error('the script is ' + JSON.stringify(got.script));
  if (got.panel !== '4') throw new Error('the panel shows speed ' + got.panel + ', the script says 4');
  if (got.focused !== 'speed') throw new Error('the slider lost focus to ' + got.focused);
});

test('a save in another designer reloads this one only once it stops typing, keeping what was typed', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const typing = await openDesigner(admin);
  const other = await openDesigner(admin);
  await typing.evaluate(() => { window.__tdpNotReloaded = true; });
  const cssOnHere = await typing.$eval('#toggle-custom-css', (t) => t.checked);
  const key = (i) => typing.evaluate((t) => {
    if (!window.__tdpNotReloaded) return false;
    const editor = document.getElementById('custom-css-editor');
    editor.value += t;
    editor.dispatchEvent(new Event('input'));
    return true;
  }, `/* key ${i} */`).catch(() => false);
  // A key every 200ms, and the other designer saves after the third
  for (let i = 0; i < 20; i++) {
    if (!await key(i)) throw new Error(`the designer reloaded while it was being typed in, after ${i} keys`);
    if (i === 2) {
      await other.evaluate(() => {
        // Only a save someone made reloads other designers, not one a page makes as it opens
        document.dispatchEvent(new Event('pointerdown'));
        document.getElementById('toggle-custom-css').click();
      });
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  await waitFor('the reload once typing stopped', async () => !await typing.evaluate(() => !!window.__tdpNotReloaded).catch(() => true));
  // A save carries the whole theme: the last one wins, the other designer's switch included
  const dark = (await savedState(admin)).dark;
  const css = dark.customCSS || '';
  if (!css.endsWith('/* key 19 */')) throw new Error('the saved Custom CSS lost what was typed: ' + JSON.stringify(css.slice(-60)));
  if (dark.customCssEnabled !== cssOnHere) throw new Error('the last save did not replace the other designer\'s whole theme');
});

test('a save in another designer reloads this one only once every save it queued has gone out', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const slow = await openDesigner(admin);
  const other = await openDesigner(admin);
  // Every save from this designer takes 6s to reach the server
  await slow.route((url) => url.pathname === ROUTE, async (route) => {
    if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 6000));
    await route.continue().catch(() => {});
  });
  await slow.evaluate(() => { window.__tdpNotReloaded = true; });
  const autoScope = await slow.$eval('#toggle-auto-scope', (t) => t.checked);
  await slow.evaluate(() => document.getElementById('toggle-custom-css').click());
  await other.evaluate(() => {
    document.dispatchEvent(new Event('pointerdown'));
    document.getElementById('toggle-palette-enabled').click();
  });
  // By now it waits on the first save, and a second one queues behind it
  await new Promise((r) => setTimeout(r, 2600));
  if (!await slow.evaluate(() => !!window.__tdpNotReloaded)) throw new Error('the designer reloaded with its first save still on the way');
  await slow.evaluate(() => document.getElementById('toggle-auto-scope').click());
  await waitFor('the reload once both saves went out', async () => !await slow.evaluate(() => !!window.__tdpNotReloaded).catch(() => true), 30000);
  if ((await savedState(admin)).dark.autoScope === autoScope) throw new Error('the reload cut off the save queued while it waited');
});

test('a designer whose stream got an HTTP error reconnects and reloads for a save made while it was down', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  // The designer's own stream answers a proxy's 502 once, then waits for the save below
  let streams = 0, release;
  const saved = new Promise((r) => { release = r; });
  await page.route((url) => url.pathname === ROUTE + '/events' && url.searchParams.has('_badge'), async (route) => {
    if (++streams === 1) return route.fulfill({ status: 502, body: 'Bad Gateway' });
    await saved;
    await route.continue().catch(() => {});
  });
  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2500));
  await page.evaluate(() => { window.__tdpNotReloaded = true; });
  await saveTheme(admin, markerTheme('elsewhere'));
  release();
  await waitFor('the stream reconnecting after the 502', async () => streams >= 2 || `${streams} request`, 15000);
  await waitFor('the reload for the save it missed', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true), 20000);
  // Reloaded, it holds what is saved: its own stream's resync changes nothing
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await page.evaluate(() => { window.__tdpNotReloaded = true; });
  await waitFor('the reloaded designer\'s stream', async () => streams >= 3 || `${streams} requests`);
  // Past the 5s that keeps reloads apart
  await new Promise((r) => setTimeout(r, 7000));
  if (!await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => false)) throw new Error('the designer reloaded again with nothing missed');
});

test('a designer that hears late what was saved before its own first saves takes that for nobody else\'s, but not a version somebody went back to', async ({ admin }) => {
  const library = JSON.stringify({ snapshots: [galleryTheme('Ember', 10), galleryTheme('Reef', 190)] });
  // The first report of the designer's stream waits: for the answer to its theme, with the one to its gallery
  // still on the way, or for both
  for (const [when, answers] of [['between the two answers', 1], ['after both answers', 2]]) {
    await api('POST', ROUTE, { css: `/* ${++huesSaved} */`, state: JSON.stringify(hued(100)), library }, admin);
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.addInitScript(({ answers, events }) => {
      const send = window.fetch, listen = EventSource.prototype.addEventListener;
      let landed = 0, report;
      const reported = new Promise((r) => { report = r; });
      window.__tdpReports = 0;
      window.fetch = async (...given) => {
        const isSave = given[1]?.method === 'POST' && !String(given[0]).includes('/events');
        if (isSave && landed === 1 && answers === 1) await reported.then(() => new Promise((r) => setTimeout(r, 300)));
        const answer = await send(...given);
        if (isSave && new URL(given[0], location.href).pathname === events.replace(/\/events$/, '') && ++landed === answers) setTimeout(report, 200);
        return answer;
      };
      EventSource.prototype.addEventListener = function (name, run, ...rest) {
        return listen.call(this, name, async (event) => {
          if (event.data && JSON.parse(event.data).resync) { await reported; window.__tdpReports++; }
          run.call(this, event);
        }, ...rest);
      };
    }, { answers, events: ROUTE + '/events' });
    // What the stream says first is what the server had before these saves
    await page.route((url) => url.pathname === ROUTE, async (route) => {
      if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 700));
      await route.continue().catch(() => {});
    });
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await waitFor(`the report ${when}`, () => page.evaluate(() => window.__tdpReports >= 2 || window.__tdpReports), 15000);
    await new Promise((r) => setTimeout(r, 1500));
    const got = await page.evaluate(() => [Boolean(window.__tdpNotReloaded), Saves.isBehind, Library.isPaused, Others.willReload].join());
    if (got !== 'true,false,false,false') throw new Error(`a report ${when}: not reloaded, behind, gallery paused, will reload: ${got}`);
    await page.context().close();
  }

  // This designer replaces a version. While its stream is down somebody goes back to that one: this time the report is news
  const first = { css: `/* ${++huesSaved} */`, state: JSON.stringify(hued(100)), library };
  await api('POST', ROUTE, first, admin);
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.addInitScript(() => {
    const Stream = window.EventSource;
    window.EventSource = class extends Stream { constructor(...given) { super(...given); window.tdpStream = this; } };
  });
  let opening;  // what the designer saves as it opens
  page.on('request', (q) => { const sent = q.method() === 'POST' && new URL(q.url()).pathname === ROUTE && JSON.parse(q.postData() || '{}'); if (sent?.css) opening ||= sent; });
  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2500));
  const version = () => page.evaluate(() => Others.heldTags('theme')), before = await version();
  await page.evaluate(() => Theme.change((mode) => { mode.h = 200; }));
  await waitFor('its own change saved', async () => { const { dark } = (await savedState(admin)); return dark.h === 200 || dark.h; });
  await page.evaluate(() => { window.__tdpNotReloaded = true; window.tdpStream.close(); });
  const again = await api('POST', ROUTE, { css: opening.css, state: opening.state, sections: opening.sections }, admin);
  const now = JSON.stringify([again.json.cssTag, again.json.stateTag].map((tag) => tag.replace(/^W\//, '')));
  if (now !== before) throw new Error(`not the same version again: ${now}, not ${before}`);
  await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await waitFor('the reload for the version somebody went back to', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true), 20000);
});

// A theme the Theme Designer Pro Launcher would sign, applied the way its chat
// card applies it: the designer in a frame, told by postMessage
// opts.personal applies it to the token's own theme, opts.mode to one mode; opts.before(page) runs in the chat's tab first, opts.ready(page) before the designer gets the theme
async function applyChatTheme(admin, theme, undo, opts = {}) {
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.goto(BASE + '/health');
  if (opts.before) await opts.before(page);
  await page.exposeFunction('__tdpReady', async () => { if (opts.ready) await opts.ready(page); });
  const card = await chatCard(admin, page, theme, opts);
  const applied = await card('apply');
  if (opts.between) await opts.between();
  // Undo, as the card's button does: a new frame in the same tab
  return undo ? [applied, await card('undo')] : applied;
}

// A card for this theme in an open page: card('apply') and card('undo') do what
// its buttons do and give the designer's answer
async function chatCard(admin, page, theme, opts = {}) {
  const crypto = require('crypto');
  const secret = process.env.WEBUI_SECRET_KEY || 'tests';
  const text = JSON.stringify(theme);
  const sha = crypto.createHash('sha256').update(text).digest('hex');
  const me = await api('GET', '/api/v1/auths/', undefined, admin);
  const prefix = 'tdp-apply.v2.';
  const body = Buffer.from(JSON.stringify({ u: me.json.id, x: Math.floor(Date.now() / 1000) + 300, s: opts.personal ? 'me' : 'everyone', h: sha, m: opts.mode || 'all' })).toString('base64url');
  const token = prefix + body + '.' + crypto.createHmac('sha256', secret).update(prefix + body).digest('base64url');
  return (action) => page.evaluate(({ src, sha, text, wait, action }) => new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    setTimeout(() => reject(new Error('the designer never answered')), wait);
    addEventListener('message', async function answer(e) {
      if (e.source !== frame.contentWindow || !e.data || e.data.tdpChatTheme !== sha) return;
      if (e.data.status === 'ready') { await window.__tdpReady?.(); frame.contentWindow.postMessage({ tdpChatTheme: sha, action, theme: text }, '*'); }
      else { removeEventListener('message', answer); frame.remove(); resolve(e.data); }
    });
    frame.src = src;
    document.body.appendChild(frame);
  }), { src: ROUTE + '?' + (opts.personal ? 'scope=me&' : '') + 'apply=' + encodeURIComponent(token), sha, text, wait: WAIT_MS * 2, action });
}

test('a chat theme that comes just after another designer changed the gallery is refused and changes nothing', async ({ admin }) => {
  const mode = JSON.parse(markerTheme('instance').state).dark, theme = (name) => ({ name, version: '1.0.0', ...Object.fromEntries(MODES.map((m) => [m, { ...mode, h: 77 }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [theme('Ember')] }) }, admin);
  const answer = await applyChatTheme(admin, { ...theme('From the chat'), dark: { ...mode, h: 33 } }, false, { ready: async (page) => {
    const designer = page.frames().find((frame) => /apply=/.test(frame.url()));
    await new Promise((r) => setTimeout(r, 2000));  // its live connection opens once the page has loaded
    await designer.evaluate(() => { document.getElementById('export-all-backups-btn').click(); });  // an open dialog holds its reload off
    await saveGalleryElsewhere(admin, designer, { snapshots: [theme('Theirs')] });
  } });
  if (answer.status !== 'error' || !/gallery was changed elsewhere/.test(answer.message)) throw new Error('the chat was told ' + JSON.stringify(answer));
  await new Promise((r) => setTimeout(r, 2000));
  const names = ((await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || []).map((t) => t.name).join(', ');
  if (names !== 'Theirs') throw new Error('the gallery is now: ' + names);
  const state = await savedState(admin), hues = MODES.map((m) => state[m].h);
  if (hues.includes(33) || hues.includes(77)) throw new Error('the theme in use has colors from the chat: ' + hues.join());
});

// Everything a chat theme can change: the hue of each mode, the gallery, and the gallery theme each mode names
const chatTheme = (name, h) => ({ name, dark: { h, c: 10, l: 16 }, light: { h, c: 10, l: 90 }, oled: { h, c: 10, l: 0 }, her: { h, c: 10, l: 90 } });
const byMode = (dark, light, oled = dark, her = light) => ({ dark, oled, light, her });
async function savedByMode(admin, path) {
  const get = async (file) => (await (await fetch(BASE + path + file, { headers: { Authorization: 'Bearer ' + admin }, cache: 'no-store' })).json()) || {};
  const state = await get('/state.json'), library = await get('/library.json');
  const list = (field) => (library[field] || []).map((x) => x.name).join(', '), names = list('snapshots').split(', ');
  const of = (value) => JSON.stringify(Object.fromEntries(MODES.map((m) => [m, value(m)])));
  return { hues: of((m) => state[m].h), links: of((m) => { const ref = state._activeThemeRef?.[m]; return ref ? names[ref.id] || 'nothing' : 'none'; }),
    themes: list('snapshots'), presets: [list('css_presets'), list('canvas_presets'), list('gradient_presets')].join(' | ') };
}
// Dark and OLED come from Reef, Light and Her from Ember
async function startChatGallery(admin, path, empty) {
  const stops = [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }];
  const state = { ...hued(100), _activeThemeRef: byMode(...(empty ? [null, null] : [{ type: 'snapshot', id: 1 }, { type: 'snapshot', id: 0 }])) };
  const library = { snapshots: empty ? [] : [galleryTheme('Ember', 10), galleryTheme('Reef', 190)], css_presets: [{ name: 'Snippet', code: 'a{}' }],
    canvas_presets: [{ name: 'Animation', script: LIVE_SCRIPT }], gradient_presets: [{ name: 'Gradient', type: 'linear', stops }] };
  await api('POST', path, { css: `/* ${++huesSaved} */`, state: JSON.stringify(state), library: JSON.stringify(library) }, admin);
}

test('a theme applied from the chat joins a gallery that already has themes, and it and Undo leave every link on its own theme', async ({ admin }) => {
  const same = (what, got, want) => {
    for (const [part, value] of Object.entries(want)) if (got[part] !== (typeof value === 'string' ? value : JSON.stringify(value))) throw new Error(`${what}: the ${part} are ${got[part]}`);
  };
  const presets = 'Snippet | Animation | Gradient';
  const ways = {
    'for everyone': { hues: byMode(77, 77), links: byMode('Chatty', 'Chatty') },
    'in Light only': { mode: 'light', hues: byMode(100, 77, 100, 100), links: byMode('Reef', 'Chatty', 'Reef', 'Ember') },
    'as a personal theme': { personal: true, hues: byMode(77, 77), links: byMode('Chatty', 'Chatty') },
    'with an empty gallery': { empty: true, hues: byMode(77, 77), links: byMode('Chatty', 'Chatty') }
  };
  try {
    for (const [how, { hues, links, empty, ...opts }] of Object.entries(ways)) {
      const path = ROUTE + (opts.personal ? '/me' : ''), themes = empty ? 'Chatty' : 'Chatty, Ember, Reef';
      await startChatGallery(admin, path, empty);
      const answer = await applyChatTheme(admin, chatTheme('Chatty', 77), false, opts);
      if (answer.status !== 'applied') throw new Error(`applying ${how} got ${JSON.stringify(answer)}`);
      same(`applied ${how}`, await savedByMode(admin, path), { themes, presets, hues, links });
      // Not a second time when it's there already
      await applyChatTheme(admin, chatTheme('Chatty', 77), false, opts);
      same(`applied ${how} again`, await savedByMode(admin, path), { themes, presets, hues });
      await startChatGallery(admin, path, empty);
      // Another theme gets in before Undo, as from the next card in the chat
      const between = async () => {
        const library = (await api('GET', path + '/library.json', undefined, admin)).json;
        library.snapshots.unshift(galleryTheme('Newer', 60));
        await api('POST', path, { css: '', state: '', origin: 'elsewhere', library: JSON.stringify(library) }, admin);
      };
      const [, undone] = await applyChatTheme(admin, chatTheme('Chatty', 77), true, { ...opts, between });
      if (undone.status !== 'undone') throw new Error(`Undo ${how} got ${JSON.stringify(undone)}`);
      same(`undone ${how}`, await savedByMode(admin, path), { themes: 'Newer, ' + themes, presets, hues: byMode(100, 100), links: empty ? byMode('none', 'none') : byMode('Reef', 'Ember') });
    }
  } finally {
    await api('POST', ROUTE + '/me', { css: '', reset: true, wipe_library: true }, admin);
  }
});

test('a theme applied from the chat just as someone else changes the gallery is refused, and changes nothing', async ({ admin }) => {
  await startChatGallery(admin, ROUTE);
  // Theirs is saved as this page's gallery leaves, and the live connection never
  // says so. The answer takes a while: nothing may be saved while it is awaited.
  const before = async (page) => {
    await page.route((url) => url.pathname === ROUTE + '/events', () => {});
    await page.route((url) => url.pathname === ROUTE, async (route) => {
      if (route.request().method() === 'POST' && /Chatty/.test(route.request().postDataJSON()?.library || '')) {
        await saveSnapshotsElsewhere(admin, [galleryTheme('Theirs', 60), galleryTheme('Ember', 10), galleryTheme('Reef', 190)]);
        await new Promise((r) => setTimeout(r, 600));
      }
      return route.continue().catch(() => {});
    });
  };
  const answer = await applyChatTheme(admin, chatTheme('Chatty', 77), false, { before });
  if (answer.status !== 'error' || !/gallery was changed elsewhere/.test(answer.message)) throw new Error('it got ' + JSON.stringify(answer));
  await new Promise((r) => setTimeout(r, 1000));
  const { themes, hues } = await savedByMode(admin, ROUTE);
  if (themes !== 'Theirs, Ember, Reef') throw new Error('the gallery is now ' + themes);
  if (hues !== JSON.stringify(byMode(100, 100))) throw new Error('the theme was applied all the same: ' + hues);
});

test('a gallery dialog, or the question after an import, stays with its theme when an install or another import lands meanwhile', async ({ admin }) => {
  const raw = 'https://raw.githubusercontent.com/example/themes/main/';
  const live = JSON.parse(markerTheme('instance').state);
  const theme = (name, h, change = {}) => ({ name, version: '1.0.0', updateUrl: raw + name + '.json', ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h, ...change }])) });
  const start = { ...markerTheme('instance'), library: JSON.stringify({ snapshots: [theme('Ember', 10), theme('Reef', 190), theme('Sand', 100)] }) };
  const gallery = async () => (await api('GET', ROUTE + '/library.json', undefined, admin)).json?.snapshots || [];
  // Every theme with its hue, then the one that Dark counts as and Dark's own hue
  const saved = async () => {
    const state = await savedState(admin), themes = await gallery(), ref = state._activeThemeRef?.dark;
    return `${themes.map((t) => `${t.name} ${t.dark.h}`).join(', ')} | ${ref ? themes[ref.id]?.name : 'none'} ${state.dark.h}`;
  };
  const script = { canvasEnabled: true, canvasScript: 'self.onmessage = function () {};' };
  const card = (i, button) => (page) => page.click(`#snapshot-list .preset-btn[data-index="${i}"] .${button}`);
  const click = (id) => (page) => page.click('#' + id);
  const drop = (theme) => (page) => page.evaluate((text) => {
    const data = new DataTransfer();
    data.items.add(new File([text], 'mine.json'));
    window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
  }, JSON.stringify(theme));
  // For each: what opens the dialog, the dialog, its button, and what is saved then, with Cove in front
  const steps = {
    'Apply Library Theme on Reef': [card(1, 'card-apply'), 'sync-modal', click('confirm-sync-btn'), 'Cove 40, Ember 10, Reef 190, Sand 100 | Reef 190'],
    'Edit Theme on Reef': [card(1, 'edit-snapshot'), 'rename-modal', async (page) => { await page.fill('#rename-input', 'Reef two'); await page.click('#confirm-rename-btn'); }, 'Cove 40, Ember 10, Reef two 190, Sand 100 | none 250'],
    'Edit Theme\'s JSON on Reef': [async (page) => {
      await card(1, 'edit-snapshot')(page);
      // Edit Theme puts the cursor in the name a moment after it opens, and what is filled in before would land there
      await page.waitForFunction(() => document.activeElement?.id === 'rename-input', null, { timeout: WAIT_MS });
      await page.click('#snapshot-json-edit-btn');
    }, 'snapshot-json-edit-modal', async (page) => {
      await page.fill('#snapshot-json-edit-textarea', JSON.stringify(theme('Reef', 195)));
      await page.click('#snapshot-json-save-btn');
    }, 'Cove 40, Ember 10, Reef 195, Sand 100 | none 250'],
    'Overwrite on Reef': [card(1, 'update-snapshot'), 'overwrite-modal', click('confirm-overwrite-btn'), 'Cove 40, Ember 10, Reef 250, Sand 100'],
    'Delete on Reef': [card(1, 'delete-snapshot'), 'delete-modal', click('confirm-delete-btn'), 'Cove 40, Ember 10, Sand 100 | none 250'],
    'the question after an import': [drop(theme('Mine', 220, script)), 'ask-modal', click('ask-modal-confirm-btn'), 'Cove 40, Mine 220, Ember 10, Reef 190, Sand 100 | Mine 220'],
    'the question of the first of two imports': [drop(theme('Mine', 220, script)), 'ask-modal', click('ask-modal-confirm-btn'), 'Cove 40, Mine 220, Ember 10, Reef 190, Sand 100 | Mine 220', drop(theme('Cove', 40))],
  };
  const problems = [];
  for (const [what, [open, dialog, confirm, want, second]] of Object.entries(steps)) {
    await api('POST', ROUTE, start, admin);
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    let arrive;
    await page.route(/raw\.githubusercontent\.com|github\.io/, async (r) => {
      const json = (body) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
      if (/catalog\.json/.test(r.request().url())) return json({ themes: [{ ...theme('Cove', 40), importUrl: raw + 'Cove.json' }] });
      if (!/Cove\.json/.test(r.request().url())) return r.fulfill({ status: 404, body: '' });
      await new Promise((ok) => { arrive = ok; });
      return json(theme('Cove', 40));
    });
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#community-themes-grid .community-install-btn', { state: 'attached', timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 1500));
    // Install is pressed first, and done while the dialog is open
    if (!second) {
      await installCommunity(page, 0);
      await waitFor('the download', async () => !!arrive || 'not asked for');
    }
    await open(page);
    await page.waitForSelector('#' + dialog, { state: 'visible', timeout: WAIT_MS });
    if (second) await second(page); else arrive();
    await page.waitForFunction(() => document.querySelector('#snapshot-list').innerText.includes('Cove'), null, { timeout: WAIT_MS });
    await confirm(page);
    let now;
    await waitFor(what, async () => { now = await saved(); return now === want || now.startsWith(want + ' |') || now; }, 4000).catch(() => problems.push(`${what}: ${now}`));
    if (page.errors.length) problems.push(`${what}, page errors: ${page.errors.join(' | ')}`);
    await page.context().close();
  }
  if (problems.length) throw new Error(problems.join('\n        '));
});

test('of two identical gallery themes Delete takes the one it was opened on, and a dialog whose theme is gone changes nothing and says so', async ({ admin }) => {
  const raw = 'https://raw.githubusercontent.com/example/themes/main/', cove = { ...galleryTheme('Cove', 40), updateUrl: raw + 'Cove.json' }, dune = { ...galleryTheme('Dune', 70), updateUrl: raw + 'Dune.json' };
  // Dark comes from place 1, Light from place 0
  const open = async (button, dialog, snapshots) => {
    const state = { ...hued(100), _activeThemeRef: { dark: { type: 'snapshot', id: 1 }, light: { type: 'snapshot', id: 0 } } };
    await api('POST', ROUTE, { css: `/* ${++huesSaved} */`, state: JSON.stringify(state), library: JSON.stringify({ snapshots }) }, admin);
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.route(/raw\.githubusercontent\.com|github\.io/, (r) => {
      const url = r.request().url();
      const body = /catalog\.json/.test(url) ? { themes: [cove, dune].map((t) => ({ ...t, importUrl: t.updateUrl })) } : [cove, dune].find((t) => t.updateUrl === url);
      return r.fulfill(body ? { status: 200, contentType: 'application/json', body: JSON.stringify(body) } : { status: 404, body: '' });
    });
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#community-themes-grid .community-install-btn', { state: 'attached', timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 1500));
    await page.click(`#snapshot-list .preset-btn[data-index="1"] .${button}`);
    await page.waitForSelector('#' + dialog, { state: 'visible', timeout: WAIT_MS });
    return page;
  };
  const install = async (page, i, name) => {
    await installCommunity(page, i);
    await page.waitForFunction((n) => document.querySelector('#snapshot-list').innerText.includes(n), name, { timeout: WAIT_MS });
  };
  const saved = async () => {
    const { themes, hues } = await savedByMode(admin, ROUTE), ref = (await savedState(admin))._activeThemeRef || {};
    return `${themes} | Dark ${JSON.parse(hues).dark} from ${ref.dark?.id ?? 'none'}, Light from ${ref.light?.id ?? 'none'}`;
  };

  const twins = await open('delete-snapshot', 'delete-modal', [galleryTheme('Twin', 10), galleryTheme('Twin', 10), galleryTheme('Sand', 60)]);
  await install(twins, 0, 'Cove');
  await twins.click('#confirm-delete-btn');
  await waitFor('the second of the two deleted, and its link with it', async () => {
    const now = await saved();
    return now === 'Cove, Twin, Sand | Dark 100 from none, Light from 1' || now;
  }, 5000);
  await twins.context().close();

  for (const [button, dialog, confirm] of [['card-apply', 'sync-modal', 'confirm-sync-btn'], ['edit-snapshot', 'rename-modal', 'confirm-rename-btn'],
    ['update-snapshot', 'overwrite-modal', 'confirm-overwrite-btn'], ['delete-snapshot', 'delete-modal', 'confirm-delete-btn']]) {
    const page = await open(button, dialog, [galleryTheme('Ember', 10), galleryTheme('Reef', 190)]);
    // Reef goes, and another theme takes its place
    await page.$eval('#confirm-delete-all-themes-btn', (all) => all.click());
    await install(page, 0, 'Cove');
    await install(page, 1, 'Dune');
    await page.click('#' + confirm);
    const said = await page.evaluate(() => document.getElementById('action-toast').innerText);
    await new Promise((r) => setTimeout(r, 1200));
    const now = await saved();
    if (now !== 'Dune, Cove | Dark 100 from none, Light from none') throw new Error(`${confirm} for a theme that is gone: ${now}`);
    if (!/no longer in your gallery/.test(said)) throw new Error(`${confirm} for a theme that is gone said "${said}"`);
    await page.context().close();
  }
});

test('an install that lands while files are being read stays, and one with the list of updates open leaves each Diff with its own theme', async ({ admin }) => {
  const raw = 'https://raw.githubusercontent.com/example/themes/main/', theme = (name, h, version = '1.0.0') => ({ ...galleryTheme(name, h), version, updateUrl: raw + name + '.json' });
  const cove = theme('Cove', 40), online = { Cove: cove, Ember: theme('Ember', 11), Reef: theme('Reef', 191, '2.0.0') };
  await api('POST', ROUTE, { css: `/* ${++huesSaved} */`, state: JSON.stringify(hued(100)), library: JSON.stringify({ snapshots: [theme('Ember', 11), theme('Reef', 190)] }) }, admin);
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.route(/raw\.githubusercontent\.com|github\.io/, (r) => {
    const url = r.request().url(), body = /catalog\.json/.test(url) ? { themes: [{ ...cove, importUrl: cove.updateUrl }] } : online[(/main\/(\w+)\.json/.exec(url) || [])[1]];
    return r.fulfill(body ? { status: 200, contentType: 'application/json', body: JSON.stringify(body) } : { status: 404, body: '' });
  });
  const start = async () => {
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#community-themes-grid .community-install-btn', { state: 'attached', timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 1500));
  };
  const shown = (name) => page.waitForFunction((n) => document.querySelector('#snapshot-list').innerText.includes(n), name, { timeout: WAIT_MS });

  await start();
  await page.click('#check-updates-btn');
  const diff = page.locator('#update-results-modal button', { hasText: 'Diff' });
  await diff.waitFor({ timeout: WAIT_MS });
  await installCommunity(page, 0);
  await shown('Cove');
  await diff.click();
  await page.waitForFunction(() => /191/.test(document.querySelector('#update-results-modal').textContent), null, { timeout: WAIT_MS });
  const compared = (await page.evaluate(() => document.querySelector('#update-results-modal').textContent)).match(/H:\s*([\d.]+)\s*→\s*([\d.]+)/);
  if (Number(compared?.[1]) !== 190) throw new Error('the Diff of Reef compares with the hue ' + compared?.[1]);

  // Two files that take a while to read, each of them read when the install lands
  for (const reads of [1, 2, 3, 4]) {
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [theme('Ember', 11)] }) }, admin);
    await start();
    await page.evaluate(({ texts, reads }) => {
      const read = File.prototype.text;
      let n = 0;
      window.readsBegun = 0;
      File.prototype.text = async function () {
        window.readsBegun = ++n;
        if (n === reads) await new Promise((go) => { window.readOn = go; });
        return read.call(this);
      };
      const data = new DataTransfer();
      texts.forEach((text, i) => data.items.add(new File([text], `theme${i}.json`)));
      window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
    }, { texts: ['One', 'Two'].map((name, i) => JSON.stringify(galleryTheme(name, 220 + i))), reads });
    const held = await page.waitForFunction((n) => window.readsBegun === n, reads, { timeout: 3000 }).then(() => true, () => false);
    if (!held) break;
    await installCommunity(page, 0);
    await shown('Cove');
    await page.evaluate(() => window.readOn());
    await shown('Two');
    await waitFor(`both files and the install in the gallery, read ${reads}`, async () => {
      const { gallery } = await savedNow(admin);
      return ['Cove', 'Ember', 'One', 'Two'].every((name) => gallery.split(', ').includes(name)) || gallery;
    }, 5000);
  }
  await page.context().close();
});

test('a theme applied from the chat has no link when the server doesn\'t take its gallery entry, and the other modes keep theirs', async ({ admin }) => {
  for (const answer of [413, 500, 'no connection']) {
    await startChatGallery(admin, ROUTE);
    const before = (page) => page.route((url) => url.pathname === ROUTE, (route) => {
      if (route.request().method() !== 'POST' || !/Chatty/.test(route.request().postDataJSON()?.library || '')) return route.continue();
      return answer === 'no connection' ? route.abort('connectionrefused') : route.fulfill({ status: answer, contentType: 'application/json', body: '{"error":"refused for the test"}' });
    });
    const { status } = await applyChatTheme(admin, chatTheme('Chatty', 77), false, { before, mode: 'light' });
    const { themes, hues, links } = await savedByMode(admin, ROUTE);
    const now = `${status} | ${themes} | ${hues} | ${links}`;
    const want = `applied | Ember, Reef | ${JSON.stringify(byMode(100, 77, 100, 100))} | ${JSON.stringify(byMode('Reef', 'none', 'Reef', 'Ember'))}`;
    if (now !== want) throw new Error(`with the answer ${answer}: ${now}`);
  }
});

test('a signed chat theme whose custom CSS fetches is refused, and one with data: URLs applies without manual overrides', async ({ admin }) => {
  const chatMode = (css) => ({ h: 250, c: 10, l: 16, paletteEnabled: true, customCSS: css, customCssEnabled: true, autoScope: true,
    manualOverrides: '--tdp-chat-override: url(https://evil.test/o.png);', manualOverridesEnabled: true });
  const chatTheme = (name, css) => ({ name, dark: chatMode(css), light: chatMode(css), oled: chatMode(css), her: chatMode(css) });
  try {
    await saveTheme(admin, markerTheme('instance'));
    for (const css of ['body{background:u\\72l(https://evil.test/a.png)}', 'body{background-image:image-set("https://evil.test/b.png" 1x)}',
      '@\\69mport "https://evil.test/c.css";', '@font-face{font-family:x;src:\\75rl(https://evil.test/d.woff)}',
      // An escaped quote opens no string, so the "/*" after it is no comment
      '.x{a:\\"}.y{content:"/*"}body{background:url(https://evil.test/e.png)}',
      // An unquoted url(data:x followed by a space is a broken url token: the browser skips to the ), "/*" and all
      'a{b:url(data:x /* ) } body{background:url(https://evil.test/f.png)} */ }']) {
      const answer = await applyChatTheme(admin, chatTheme('Fetching', css));
      if (answer.status !== 'error' || !/custom CSS can.t be applied/.test(answer.message)) throw new Error(`${css} got ${JSON.stringify(answer)}`);
      if (JSON.stringify(await savedState(admin)).includes('evil.test')) throw new Error(`${css} reached the saved theme`);
    }
    // The list the Launcher's check has to agree on, one stylesheet in every mode, then some that only fetch together
    const cases = require('./css-cases.js');
    const fetching = (css) => css.replace(/FETCH/g, 'https://evil.test/g.png');
    for (const [dark, light] of [...cases.refused.map((css) => [css, css]), cases.refusedModes]) {
      const theme = { ...chatTheme('Fetching', fetching(dark)), light: chatMode(fetching(light)) };
      const answer = await applyChatTheme(admin, theme);
      if (answer.status !== 'error' || !/custom CSS can.t be applied/.test(answer.message)) throw new Error(`${dark} got ${JSON.stringify(answer)}`);
    }
    for (const css of cases.allowed) {
      const answer = await applyChatTheme(admin, chatTheme('Fetches nothing', css));
      if (answer.status !== 'applied') throw new Error(`${css} got ${JSON.stringify(answer)}`);
    }
    // What a page makes of a theme mustn't bring an address out of its comment
    const [dark, oled, her] = cases.commented.map((css) => ({ ...chatMode(fetching(css)), autoScope: false }));
    const answer = await applyChatTheme(admin, { name: 'Commented', dark, light: dark, oled, her });
    if (answer.status !== 'applied') throw new Error('the theme with an address in a comment got ' + JSON.stringify(answer));
    const page = await openPage({ token: admin });
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('evil.test')) asked.push(r.url()); });
    await page.goto(BASE + '/');
    await loaderReady(page);
    await waitFor('the theme on the page', () => page.evaluate(() => !!document.getElementById('owui-dev-live-theme')?.textContent.includes('evil.test')));
    await new Promise((r) => setTimeout(r, 1000));
    if (asked.length) throw new Error('a page asked for ' + asked.join(', '));
    const clean = '#sidebar{background:url("data:image/png;base64,iVBORw0KGgo=")}';
    const applied = await applyChatTheme(admin, chatTheme('Data URLs', clean));
    if (applied.status !== 'applied') throw new Error('the theme with data: URLs got ' + JSON.stringify(applied));
    const saved = await savedState(admin);
    if (saved.dark.customCSS !== clean) throw new Error('the theme with data: URLs was not saved');
    if (saved.dark.manualOverrides || saved.dark.manualOverridesEnabled) throw new Error('the chat theme kept its manual overrides: ' + JSON.stringify(saved.dark.manualOverrides));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an install link whose CSS fetches is refused, in the link or behind its address, and one with data: URLs is offered', async ({ admin }) => {
  const mode = (css, overrides = '') => ({ h: 250, c: 10, l: 16, paletteEnabled: true, customCSS: css, customCssEnabled: true, autoScope: true,
    manualOverrides: overrides, manualOverridesEnabled: !!overrides });
  const linked = (name, css, overrides) => ({ name, ...Object.fromEntries(MODES.map((m) => [m, mode(css, overrides)])) });
  // As the Studio writes it: base64url UTF-8 JSON
  const jsonLink = (theme) => '#tdp-import=json:' + encodeURIComponent(Buffer.from(JSON.stringify(theme)).toString('base64url'));
  // A dark or light mode that isn't an object: the designer imports no such theme, so nothing is left for the check to miss
  const fetching = { customCSS: '@import url(https://example.invalid/x.css);', customCssEnabled: true };
  const malformed = [
    { name: 'Light true', dark: fetching, light: true },
    { name: 'Light string', dark: fetching, light: 'x' },
    { name: 'Dark number', dark: 1, light: fetching },
    { name: 'Overrides light true', dark: { manualOverrides: '--a: url(https://example.invalid/m.png)', manualOverridesEnabled: true }, light: true },
  ];
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.route('https://example.test/**', (r) => {
    const url = r.request().url();
    const bad = /\/m(\d)\.json$/.exec(url);
    return r.fulfill(url.endsWith('.css')
      ? { status: 200, contentType: 'text/css', body: '@import "https://example.invalid/v.css";' }
      : { status: 200, contentType: 'application/json', body: JSON.stringify(bad ? malformed[bad[1]] : linked('From an address', 'body{background:u\\72l(https://example.invalid/w.png)}')) });
  });
  const open = async (hash) => {
    await page.goto('about:blank');
    await page.goto(BASE + ROUTE + hash);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 1000));
    return page.evaluate(() => ({
      offered: getComputedStyle(document.getElementById('import-clipboard-modal')).display !== 'none',
      toast: document.getElementById('action-toast').innerText
    }));
  };
  const loadRefused = async (hash, button, status) => {
    await open(hash);
    await page.click(button);
    await waitFor(`${hash} refused`, async () => {
      const text = await page.textContent(status);
      return /can.t be applied/.test(text) || text;
    });
  };
  try {
    await saveTheme(admin, markerTheme('instance'));
    const refused = [
      linked('Imports', '@import url(https://example.invalid/x.css);'),
      linked('Escaped', 'body{background:u\\72l(https://example.invalid/a.png)}'),
      linked('Unquoted', 'a{b:url(data:x /* ) } body{background:url(https://example.invalid/b.png)} */ }'),
      linked('Overrides', '', '--tdp-link-override: url(https://example.invalid/o.png);'),
      linked('Lines', '', '/*\n--tdp-link-override: url(https://example.invalid/l.png);\n*/'),
      { ...linked('Backup', ''), isLibraryBackup: true, themes: [linked('Inside', '@import "https://example.invalid/y.css";')] },
      { ...linked('Snippets', ''), isCssBackup: true, css_presets: [{ name: 'Fetching', code: '@import "https://example.invalid/z.css";' }] },
    ];
    for (const theme of refused) {
      const got = await open(jsonLink(theme));
      if (got.offered || !/can.t be applied/.test(got.toast)) throw new Error(`${theme.name} got ${JSON.stringify(got)}`);
    }
    for (const theme of malformed) {
      const got = await open(jsonLink(theme));
      if (got.offered) throw new Error(`${theme.name} was offered: ${JSON.stringify(got)}`);
    }
    for (let i = 0; i < malformed.length; i++) {
      await open('#tdp-import=theme:' + encodeURIComponent(`https://example.test/m${i}.json`));
      await page.click('#import-url-load-btn');
      await waitFor(`${malformed[i].name} through its address`, async () => (await page.textContent('#action-toast')).trim() !== '' || 'no toast yet');
    }
    const clean = await open(jsonLink(linked('Data URLs', '#sidebar{background:url("data:image/png;base64,iVBORw0KGgo=")}', '--tdp-link-override: #123456;')));
    if (!clean.offered) throw new Error('the theme with data: URLs was not offered: ' + JSON.stringify(clean));
    await loadRefused('#tdp-import=theme:' + encodeURIComponent('https://example.test/t.json'), '#import-url-load-btn', '#import-url-status');
    await loadRefused('#tdp-import=css:' + encodeURIComponent('https://example.test/s.css'), '#import-css-url-load-btn', '#import-css-url-status');
    const names = await libraryNames(admin);
    const leaked = ['Imports', 'Escaped', 'Unquoted', 'Overrides', 'Lines', 'Backup', 'Inside', 'Snippets', 'From an address', ...malformed.map((t) => t.name)].filter((n) => names.includes(n));
    if (leaked.length) throw new Error('refused themes reached the library: ' + leaked.join(', '));
    if (JSON.stringify(await savedState(admin)).includes('example.invalid')) throw new Error('a refused theme reached the saved theme');
  } finally {
    await page.context().close();
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a saved theme the designer can\'t read is not replaced by what it opens on', async ({ admin, user }) => {
  const theme = markerTheme('instance');
  for (const state of ['{"dark":', 'null', '[1]']) {
    const res = await api('POST', ROUTE, { ...theme, state }, admin);
    if (res.status !== 400) throw new Error(`a save with state ${state} got HTTP ${res.status}, not 400`);
  }
  // An object the designer has no reader for still gets past the server
  const unreadable = { ...theme, state: JSON.stringify({ note: 'unreadable' }) };
  const toastOf = (page) => page.$eval('#action-toast', (t) => t.innerText);
  try {
    await saveTheme(admin, unreadable);
    await saveTheme(user, unreadable, true);
    const page = await openDesigner(admin);
    // Twice: a reload in the same tab resumes the Draft, which reads fine
    for (const when of ['on opening', 'after a reload']) {
      if (when !== 'on opening') {
        await page.reload();
        await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
        await new Promise((r) => setTimeout(r, 2500));
      }
      if ((await savedState(admin)).note !== 'unreadable') throw new Error(`the instance designer saved over the theme ${when}`);
      if (!await page.$eval('#draft-switch', (s) => s.classList.contains('on'))) throw new Error(`the instance designer was not in Draft ${when}`);
      if (!/could not be read/.test(await toastOf(page))) throw new Error(`no message about the theme ${when}, the toast says: ` + await toastOf(page));
    }
    await page.click('#draft-publish-btn');
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
    if ((await savedState(admin)).note !== 'unreadable') throw new Error('Publish replaced the theme before asking');
    await page.click('#ask-modal-confirm-btn');
    await waitFor('the published theme', async () => !!(await savedState(admin)).dark);

    const personal = await openPage({ token: user });
    await personal.context().addCookies([{ name: 'token', value: user, url: BASE }]);
    await personal.goto(BASE + ROUTE + '?scope=me');
    await personal.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    const res = await fetch(BASE + ROUTE + '/me/state.json', { headers: { Authorization: 'Bearer ' + user }, cache: 'no-store' });
    if ((await res.json()).note !== 'unreadable') throw new Error('the personal designer saved over the theme');
    if (!/could not be read/.test(await toastOf(personal))) throw new Error('no message in the personal designer, the toast says: ' + await toastOf(personal));
  } finally {
    await removePersonalTheme(user);
    await saveTheme(admin, theme);
  }
});

// Makes Open WebUI fail to open the files whose path ends in `name`, as when a
// network drive is away, until the function this returns is called. It runs as
// root in the test containers, so a file's permissions wouldn't stop it. The
// code runs as Open WebUI loads it for a function, which is then removed.
async function keepFromOpening(admin, name) {
  const run = async (lines) => {
    const id = 'tdp_test_files';
    const content = ['import builtins, io', ...lines, 'class Pipe:', '    def pipe(self, body: dict) -> str:', '        return ""'].join('\n');
    const made = await api('POST', '/api/v1/functions/create', { id, name: 'Test files', content, meta: { description: 'End-to-end tests' } }, admin);
    await api('DELETE', `/api/v1/functions/id/${id}/delete`, undefined, admin);
    if (made.status !== 200) throw new Error('Could not change how Open WebUI opens files: ' + JSON.stringify(made.json));
  };
  await run(['real = io.open', 'def refuse(file, *args, **kwargs):', `    if str(file).endswith(${JSON.stringify(name)}):`,
    '        raise PermissionError(13, "Permission denied", str(file))', '    return real(file, *args, **kwargs)',
    'refuse.real = real', 'io.open = builtins.open = refuse']);
  let back = null;
  return () => back ||= run(['io.open = builtins.open = io.open.real']);
}

test('while a saved theme or gallery can\'t be read, its designer doesn\'t open and nothing is saved over it', async ({ admin, user }) => {
  const problems = [];
  const userId = (await api('GET', '/api/v1/auths/', undefined, user)).json.id;
  try {
    await saveTheme(admin, markerTheme('instance', { h: 40 }));
    for (const personal of [false, true]) {
      const token = personal ? user : admin, at = ROUTE + (personal ? '/me' : '');
      const saved = async () => {
        const state = await (await fetch(BASE + at + '/state.json', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })).json();
        const library = (await api('GET', at + '/library.json', undefined, token)).json || {};
        return `hue ${state.dark?.h}, gallery ${(library.snapshots || []).map((t) => t.name).join() || 'empty'}`;
      };
      for (const [what, file] of [['theme', 'open_theme_designer.json'], ['gallery', 'open_theme_designer_library.json']]) {
        const label = `${personal ? 'personal' : 'instance'} ${what}`;
        await saveTheme(token, markerTheme('kept', { h: 120 }), personal);
        await api('POST', at, { css: '', state: '', library: JSON.stringify({ snapshots: [galleryTheme('Ember', 20)] }) }, token);
        const before = await saved();
        if (before !== 'hue 120, gallery Ember') throw new Error(`${label}: starts with ${before}`);
        const giveBack = await keepFromOpening(admin, `/theme/${personal ? `users/${userId}/` : ''}${file}`);
        try {
          const page = await openPage({ token });
          await page.context().addCookies([{ name: 'token', value: token, url: BASE }]);
          // It can be read again by the time a designer that did open saves
          await page.route((url) => url.pathname === at || url.pathname === ROUTE, async (route) => {
            if (route.request().method() === 'POST') await giveBack();
            await route.continue();
          });
          const answer = await page.goto(BASE + ROUTE + (personal ? '?scope=me' : ''));
          const said = await page.evaluate(() => (document.getElementById('theme-designer-container') ? 'the designer' : document.body.innerText));
          if (answer.status() !== 503 || !/can't be read right now/.test(said)) problems.push(`${label}: the page answers ${answer.status()} with ${said.slice(0, 80)}`);
          await new Promise((r) => setTimeout(r, 2500));
          await giveBack();
          if (await saved() !== before) problems.push(`${label}: afterwards ${await saved()} is saved, not ${before}`);
          await page.reload();
          if (!await page.$('#theme-designer-container')) problems.push(`${label}: the designer doesn't open once the file can be read again`);
          await page.context().close();
        } finally {
          await giveBack();
        }
      }
    }
    // No files at all is a fresh start, not a failed read
    for (const token of [admin, user]) {
      const personal = token === user;
      await api('POST', ROUTE + (personal ? '/me' : ''), { reset: true, wipe_library: true }, token);
      const res = await fetch(BASE + ROUTE + (personal ? '?scope=me' : ''), { headers: { Authorization: 'Bearer ' + token } });
      if (res.status !== 200) problems.push(`with nothing saved, the ${personal ? 'personal' : 'instance'} designer answers ${res.status}`);
    }
  } finally {
    await api('POST', ROUTE + '/me', { reset: true, wipe_library: true }, user);
    await saveTheme(admin, markerTheme('instance'));
  }
  if (problems.length) throw new Error(problems.join('; '));
});

test('changing Designer URL takes nothing of Open WebUI\'s own away, and the designer\'s earlier address stops answering', async ({ admin }) => {
  // What answers at an address: the designer, or anything else by status and type
  const at = async (path) => {
    const res = await fetch(BASE + path, { headers: { Authorization: 'Bearer ' + admin, Accept: 'text/html, */*' }, cache: 'no-store' });
    if (/id="theme-designer-container"/.test(await res.text())) return 'the designer';
    return `${res.status} ${(res.headers.get('content-type') || '').split(';')[0]}`;
  };
  const OWN = ['/', '/api/v1/models', '/api/v1/auths/', '/api/v1/functions/'];
  const before = [];
  for (const path of OWN) before.push(await at(path));
  await saveTheme(admin, markerTheme('instance'));
  let from = ROUTE;
  try {
    // Open WebUI has its frontend at "/" and its list of models at the second one
    for (const [url, base] of [['/', '/api/v1/'], ['/api/v1/models', null], ['/api/v1/looks', '/api/v1/looks'], [ROUTE, ROUTE]]) {
      await setValves(admin, { designer_url: url });
      await waitFor(`the designer leaving ${from} for ${url}`, async () => await at(from) !== 'the designer' && (!base || await at(base) === 'the designer'));
      for (const [i, path] of OWN.entries()) {
        const now = await at(path);
        if (now !== before[i]) throw new Error(`with Designer URL changed to ${url}, ${path} answers ${now}, before ${before[i]}`);
      }
      // Pages opened before the change go on reading the theme where they did
      const css = await (await fetch(BASE + ROUTE + '/theme.css', { cache: 'no-store' })).text();
      if (!css.includes('--tdp-vars: instance')) throw new Error(`with Designer URL changed to ${url}, ${ROUTE}/theme.css answers ${JSON.stringify(css.slice(0, 60))}`);
      if (base) from = base;
    }
    // An update puts its own routes in place of the last version's
    await saveCode(admin, fs.readFileSync(FUNCTION_FILE, 'utf8').replace(/^VERSION = .*$/m, 'VERSION = "0.0.1-test"'));
    await waitFor('the designer of the updated function', async () => {
      const page = await (await fetch(BASE + ROUTE, { headers: { Authorization: 'Bearer ' + admin } })).text();
      return page.includes('0.0.1-test') || 'the earlier version still answers';
    });
  } finally {
    await installFunction(admin).catch(() => {});
  }
});

test('Undo of a chat theme applied over a theme the designer can\'t read refuses instead of saving the defaults', async ({ admin }) => {
  const theme = markerTheme('instance');
  const chatMode = { h: 30, c: 12, l: 18, paletteEnabled: true };
  try {
    await saveTheme(admin, { ...theme, state: JSON.stringify({ note: 'unreadable' }) });
    const [applied, undone] = await applyChatTheme(admin, { name: 'Over unreadable', dark: chatMode, light: chatMode, oled: chatMode, her: chatMode }, true);
    if (applied.status !== 'applied') throw new Error('the chat theme got ' + JSON.stringify(applied));
    if (undone.status !== 'error' || !/could not be read/.test(undone.message)) throw new Error('Undo got ' + JSON.stringify(undone));
    const saved = await savedState(admin);
    if (!saved.dark || saved.dark.h !== 30) throw new Error('Undo replaced the chat theme with ' + JSON.stringify(saved.dark));
  } finally {
    await saveTheme(admin, theme);
  }
});

// A designer whose theme saves are answered by `answer` while it's set
// With `downFirst`, its stream answers a proxy's 502 once and reconnects only on page.streamBack()
async function designerWithSaves(token, personal, downFirst) {
  const page = await openPage({ token });
  await page.context().addCookies([{ name: 'token', value: token, url: BASE }]);
  page.saves = { answer: null, posted: 0, states: [], libraryAnswer: null, libraryPosted: 0 };
  if (downFirst) {
    let streams = 0;
    const back = new Promise((r) => { page.streamBack = r; });
    await page.route((url) => url.pathname === ROUTE + '/events' && url.searchParams.has('_badge'), async (route) => {
      if (++streams === 1) return route.fulfill({ status: 502, body: 'Bad Gateway' });
      await back;
      await route.continue().catch(() => {});
    });
  }
  const path = ROUTE + (personal ? '/me' : '');
  await page.route((url) => url.pathname === path, async (route) => {
    const body = route.request().postDataJSON() || {};
    if (route.request().method() === 'POST' && body.library) page.saves.libraryPosted++;
    if (route.request().method() === 'POST' && body.library && page.saves.libraryAnswer) {
      return route.fulfill({ status: page.saves.libraryAnswer, body: 'Bad Gateway' });
    }
    if (route.request().method() !== 'POST' || !body.state) return route.continue();
    page.saves.posted++;
    try { page.saves.states.push(JSON.parse(body.state)); } catch (e) { /* not JSON */ }
    if (page.saves.answer === 'network') return route.abort('connectionrefused');
    if (page.saves.answer) return route.fulfill({ status: page.saves.answer, contentType: 'application/json', body: '{"error":"refused for the test"}' });
    return route.continue();
  });
  await page.goto(BASE + ROUTE + (personal ? '?scope=me' : ''));
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await new Promise((r) => setTimeout(r, 2500));
  // A real click: the browser asks before leaving only a page the user has used
  await page.mouse.click(5, 5);
  return page;
}
const flipCustomCss = (page) => page.evaluate(() => document.getElementById('toggle-custom-css').click());
async function failOneSave(page, answer) {
  page.saves.answer = answer;
  page.saves.posted = 0;
  await flipCustomCss(page);
  await waitFor(`the save answered ${answer}`, async () => page.saves.posted > 0 || 'no save');
  await new Promise((r) => setTimeout(r, 500));
  page.saves.answer = null;
  page.saves.posted = 0;
  page.saves.states = [];
}

const inDraft = (page) => page.$eval('#draft-switch', (s) => s.classList.contains('on'));

test('a failed or refused save becomes a draft that only Publish sends, over another designer\'s save, and says why', async ({ admin }) => {
  const theme = markerTheme('instance');
  try {
    for (const answer of [502, 'network', 413]) {
      await saveTheme(admin, theme);
      const page = await designerWithSaves(admin);
      await failOneSave(page, answer);
      await waitFor(`the draft after a save answered ${answer}`, async () => await inDraft(page) || 'not in Draft');
      await expectToast(page, answer === 413 ? /refused your change: refused for the test\. It stays here as a draft/ : /didn.t take your change/);
      // Another designer saves: theirs stays, and nothing goes out on its own
      await api('POST', ROUTE, { ...markerTheme('elsewhere'), origin: 'anotherdesigner' }, admin);
      await new Promise((r) => setTimeout(r, 7000));
      if (page.saves.posted) throw new Error(`the draft (${answer}) was sent on its own`);
      if ((await savedState(admin)).dark.customCssEnabled === true) throw new Error(`the draft (${answer}) replaced the newer save`);
      if (!await inDraft(page)) throw new Error('the designer left Draft');
      await page.evaluate(() => document.getElementById('draft-publish-btn').click());
      await waitFor(`the published draft (${answer})`, async () => (await savedState(admin)).dark.customCssEnabled === true || 'not published');
      await page.context().close();
    }
    // A reload keeps it
    await saveTheme(admin, theme);
    const page = await designerWithSaves(admin);
    await failOneSave(page, 413);
    await waitFor('the draft', async () => await inDraft(page) || 'not in Draft');
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.reload();
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await waitFor('the draft after a reload', async () => (await inDraft(page) && await page.$eval('#toggle-custom-css', (t) => t.checked)) || 'lost');
    if ((await savedState(admin)).dark.customCssEnabled === true) throw new Error('the refused change was saved on its own');
  } finally {
    await saveTheme(admin, theme);
  }
});

test('a gallery change that failed is dropped for another designer\'s gallery save, which survives the reload', async ({ admin }) => {
  try {
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
    const page = await designerWithSaves(admin);
    page.saves.libraryPosted = 0;
    page.saves.libraryAnswer = 502;
    await page.evaluate(() => { Library.edit('css', (list) => [...list, { name: 'Mine', code: 'a{}' }], { moved: Library.STAYS }); });
    await waitFor('the failed gallery save', async () => page.saves.libraryPosted > 0 || 'not sent');
    await new Promise((r) => setTimeout(r, 500));
    page.saves.libraryAnswer = null;
    let asked = 0;
    page.on('dialog', (d) => { if (d.type() === 'beforeunload') asked++; d.accept().catch(() => {}); });
    await page.evaluate(() => { window.__tdpNotReloaded = true; });
    await api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner',
      library: JSON.stringify({ snapshots: [], css_presets: [{ name: 'Theirs', code: 'b{}' }] }) }, admin);
    await waitFor('the reload for their gallery save', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded', 20000);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 3000));
    if (asked) throw new Error('the reload for their save asked before leaving');
    const lib = (await api('GET', ROUTE + '/library.json', undefined, admin)).json || {};
    const names = (lib.css_presets || []).map((p) => p.name);
    if (!names.includes('Theirs') || names.includes('Mine')) throw new Error('the gallery after the reload: ' + JSON.stringify(names));
  } finally {
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
  }
});

test('a designer in Draft pauses its gallery saves for another designer\'s gallery save, and a reload shows theirs and keeps the draft', async ({ admin }) => {
  const theme = markerTheme('instance');
  const serverNames = async () => (((await api('GET', ROUTE + '/library.json', undefined, admin)).json || {}).css_presets || []).map((p) => p.name);
  try {
    await saveTheme(admin, theme);
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
    const page = await designerWithSaves(admin);
    await failOneSave(page, 502);
    await waitFor('the draft', async () => await inDraft(page) || 'not in Draft');
    page.saves.libraryPosted = 0;
    page.saves.libraryAnswer = 502;
    await page.evaluate(() => { Library.edit('css', (list) => [...list, { name: 'Mine', code: 'a{}' }], { moved: Library.STAYS }); });
    await waitFor('the failed gallery save', async () => page.saves.libraryPosted > 0 || 'not sent');
    await new Promise((r) => setTimeout(r, 500));
    page.saves.libraryAnswer = null;
    await api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner',
      library: JSON.stringify({ snapshots: [], css_presets: [{ name: 'Theirs', code: 'b{}' }] }) }, admin);
    await waitFor('the pause message', async () => /paused until this page reloads/.test(await page.$eval('#action-toast', (t) => t.innerText)) || 'no message');
    page.saves.libraryPosted = 0;
    await page.evaluate(() => { Library.edit('css', (list) => [...list, { name: 'Later', code: 'c{}' }], { moved: Library.STAYS }); });
    await new Promise((r) => setTimeout(r, 2000));
    if (page.saves.libraryPosted) throw new Error('a gallery change went out while paused');
    if (!/paused/.test(await page.$eval('#action-toast', (t) => t.innerText))) throw new Error('the paused gallery change said nothing');
    const names = await serverNames();
    if (!names.includes('Theirs') || names.includes('Mine') || names.includes('Later')) throw new Error('the server gallery: ' + JSON.stringify(names));
    let asked = 0;
    page.on('dialog', (d) => { if (d.type() === 'beforeunload') asked++; d.accept().catch(() => {}); });
    await page.reload();
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    if (asked) throw new Error('the reload asked before leaving on account of the gallery');
    const after = await page.evaluate(() => Library.css.map((p) => p.name));
    if (!after.includes('Theirs') || after.includes('Later')) throw new Error('the gallery after the reload: ' + JSON.stringify(after));
    if (!await inDraft(page) || !await page.$eval('#toggle-custom-css', (t) => t.checked)) throw new Error('the draft was lost on the reload');
    if (!/wasn.t saved/.test(await page.$eval('#action-toast', (t) => t.innerText))) throw new Error('the reload did not say the gallery change was lost');
  } finally {
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
    await saveTheme(admin, theme);
  }
});

test('a personal save that fails is held until Retry, which asks first over a theme saved elsewhere', async ({ user }) => {
  const personalState = async () => (await fetch(BASE + ROUTE + '/me/state.json', { headers: { Authorization: 'Bearer ' + user }, cache: 'no-store' })).json();
  try {
    await saveTheme(user, markerTheme('mine'), true);
    const page = await designerWithSaves(user, true);
    await failOneSave(page, 502);
    await page.waitForSelector('#tdp-held-save', { timeout: WAIT_MS });
    await page.evaluate(() => document.getElementById('toggle-palette-enabled').click());
    await new Promise((r) => setTimeout(r, 2000));
    if (page.saves.posted) throw new Error('a held save went out with the next change');
    await page.click('#tdp-held-save button');
    await waitFor('the save Retry sent', async () => (await personalState()).dark.customCssEnabled === true || 'not saved');
    if (await page.$('#tdp-held-save')) throw new Error('the Retry bar stayed');

    await failOneSave(page, 502);
    await page.waitForSelector('#tdp-held-save', { timeout: WAIT_MS });
    await api('POST', ROUTE + '/me', { ...markerTheme('elsewhere', { h: 99 }), origin: 'anotherdesigner' }, user);
    await new Promise((r) => setTimeout(r, 1500));
    await page.click('#tdp-held-save button');
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 1500));
    if (page.saves.posted || (await personalState()).dark.h !== 99) throw new Error('Retry replaced the newer save without asking');

    // Reloaded, it asks before saving what it kept, and saves nothing on its own
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.reload();
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2000));
    if ((await personalState()).dark.h !== 99) throw new Error('the reload saved what it kept without asking');
  } finally {
    await removePersonalTheme(user);
  }
});

test('text typed while Retry or Publish waits for the server stays in the editor and is saved', async ({ admin, user }) => {
  const SENTENCE = ' the quick brown fox jumps over the lazy dog';
  const editor = '#custom-css-editor';
  const typeOn = async (page, text) => {
    await page.click(editor);
    await page.keyboard.press('Control+End');
    await page.keyboard.type(text, { delay: 60 });
  };
  const expectText = async (page, want, saved) => {
    await waitFor('the save of what was typed', async () => {
      const text = await page.inputValue(editor);
      if (text !== want) throw new Error(`the editor holds ${JSON.stringify(text)}, expected ${JSON.stringify(want)}`);
      return (await saved()).dark.customCSS === want || 'not saved';
    });
  };
  const late = (page, pattern, method, ms) => page.route(pattern, async (route) => {
    if (route.request().method() === method) await new Promise((r) => setTimeout(r, ms));
    await route.continue().catch(() => {});
  });
  await saveTheme(admin, markerTheme('instance'));
  try {
    await saveTheme(user, markerTheme('mine'), true);
    const personalState = async () => (await fetch(BASE + ROUTE + '/me/state.json', { headers: { Authorization: 'Bearer ' + user }, cache: 'no-store' })).json();
    const mine = await designerWithSaves(user, true);
    await mine.click('.tab[data-tab="custom"]');
    await failOneSave(mine, 502);
    await mine.waitForSelector('#tdp-held-save', { timeout: WAIT_MS });
    const held = await mine.inputValue(editor);
    await late(mine, /\/me\/(state\.json|theme\.css)/, 'GET', 1500);
    await mine.click('#tdp-held-save button');
    await typeOn(mine, SENTENCE);
    await expectText(mine, held + SENTENCE, personalState);

    // Publish repaints nothing either, for an edit made while it was on its way
    const page = await designerWithSaves(admin);
    await page.click('.tab[data-tab="custom"]');
    await page.click('#draft-switch');
    const before = await page.inputValue(editor);
    await typeOn(page, ' a');
    await new Promise((r) => setTimeout(r, 900));
    await late(page, (url) => url.pathname === ROUTE, 'POST', 2500);
    await page.click('#draft-publish-btn');
    await typeOn(page, ' b');
    await new Promise((r) => setTimeout(r, 900));
    await typeOn(page, SENTENCE);
    await expectText(page, before + ' a b' + SENTENCE, () => savedState(admin));
  } finally {
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a Factory Reset after a failed save neither asks before leaving nor brings the change back', async ({ admin }) => {
  const theme = markerTheme('instance');
  try {
    await saveTheme(admin, theme);
    const page = await designerWithSaves(admin);
    await failOneSave(page, 502);
    let asked = 0;
    page.on('dialog', (d) => { if (d.type() === 'beforeunload') asked++; d.accept().catch(() => {}); });
    await page.evaluate(() => { document.getElementById('factory-backup-cb').checked = false; });
    await page.evaluate(() => document.getElementById('factory-reset-btn').click());
    await page.evaluate(() => { window.__tdpNotReloaded = true; document.getElementById('confirm-factory-reset-btn').click(); });
    await waitFor('the reload after the reset', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded');
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    if (asked) throw new Error('the reset\'s reload asked before leaving');
    if (await inDraft(page)) throw new Error('the failed change came back as a draft');
  } finally {
    await saveTheme(admin, theme);
  }
});

test('a change made while the function is off waits as a draft through a reload until Publish', async ({ admin }) => {
  const theme = markerTheme('instance');
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  let off = false;
  try {
    await saveTheme(admin, theme);
    const page = await openDesigner(admin);
    const customOn = await page.$eval('#toggle-custom-css', (t) => t.checked);
    await toggle(); off = true;
    await waitFor('the designer hearing the function is off', async () =>
      /inactive/i.test(await page.$eval('#inactive-badge-text', (b) => b.innerText)) || 'not yet');
    await flipCustomCss(page);
    await waitFor('the draft', async () => await inDraft(page) || 'not in Draft');
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.reload().catch(() => {});
    await toggle(); off = false;
    await new Promise((r) => setTimeout(r, 1500));
    await page.reload();
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    if (await page.$eval('#toggle-custom-css', (t) => t.checked) === customOn) throw new Error('the change was lost on the reload');
    if (!await inDraft(page)) throw new Error('the change did not stay a draft');
    if ((await savedState(admin)).dark.customCssEnabled === !customOn) throw new Error('the change was published without Publish');
  } finally {
    if (off) await toggle();
    await saveTheme(admin, theme);
  }
});

test('the hidden frame a chat theme applies through neither takes this tab\'s held changes nor its draft', async ({ admin, user }) => {
  const chatMode = { h: 30, c: 12, l: 18, paletteEnabled: true };
  const chat = { name: 'Hidden frame', dark: chatMode, light: chatMode, oled: chatMode, her: chatMode };
  const held = JSON.stringify(JSON.parse(markerTheme('held', { h: 77 }).state));
  const plant = (page) => page.evaluate((st) => {
    sessionStorage.setItem('owui_tdp_me_unsaved_theme', JSON.stringify({ scope: 'personal', state: st, confirmed: true }));
    sessionStorage.setItem('owui_theme_draft_mode', '1');
    sessionStorage.setItem('owui_dev_theme_v1', st);
  }, held);
  try {
    // One mode, so the others show what the frame loaded
    await saveTheme(admin, markerTheme('instance'));
    const answer = await applyChatTheme(user, chat, false, { personal: true, mode: 'dark', before: plant });
    if (answer.status !== 'applied') throw new Error('the personal chat theme got ' + JSON.stringify(answer));
    const res = await fetch(BASE + ROUTE + '/me/state.json', { headers: { Authorization: 'Bearer ' + user }, cache: 'no-store' });
    const mine = await res.json();
    if (mine.dark.h !== 30 || mine.light.h === 77) throw new Error('the hidden frame saved the held changes: ' + JSON.stringify(mine.light));
    const instance = await applyChatTheme(admin, chat, false, { mode: 'dark', before: plant });
    if (instance.status !== 'applied') throw new Error('the instance chat theme got ' + JSON.stringify(instance));
    const saved = await savedState(admin);
    if (saved.dark.h !== 30 || saved.light.h === 77) throw new Error('the hidden frame published this tab\'s draft: ' + JSON.stringify(saved.light));
    // With Draft Mode Default on, the frame still never enters Draft, so this tab's draft keys stay as they were
    await setValves(admin, { draft_mode_default: true });
    let after = null;
    const again = await applyChatTheme(admin, { ...chat, name: 'Hidden frame, valve on' }, false, { mode: 'dark', before: async (page) => {
      await plant(page);
      page.readDraft = () => page.evaluate(() => [sessionStorage.getItem('owui_theme_draft_mode'), sessionStorage.getItem('owui_dev_theme_v1')]);
      after = page;
    } });
    if (again.status !== 'applied') throw new Error('with Draft Mode Default on, the chat theme got ' + JSON.stringify(again));
    const [flag, draft] = await after.readDraft();
    if (flag !== '1' || draft !== held) throw new Error('the hidden frame changed this tab\'s draft: ' + JSON.stringify([flag, draft && draft.slice(0, 60)]));
    if ((await savedState(admin)).light.h === 77) throw new Error('with Draft Mode Default on, the hidden frame published this tab\'s draft');
  } finally {
    await setValves(admin, {});
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a theme\'s own accent reaches theme CSS and Canvas FX, and other accents stay generated', async ({ admin }) => {
  // Reports the colors it was given, every 200ms, to the page
  const script = [
    'var colors = null, channel = new BroadcastChannel("tdp-accent");',
    'self.onmessage = function (e) {',
    '  var t = e.data && e.data.type === "init" ? e.data.theme : e.data && e.data.type === "theme" ? e.data : null;',
    '  if (t && t.colors) colors = t.colors;',
    '};',
    'setInterval(function () { if (colors) channel.postMessage(colors); }, 200);',
  ].join('\n');
  const theme = markerTheme('instance', { h: 200, c: 40, canvasEnabled: true, canvasScript: script });
  const state = JSON.parse(theme.state);
  // Uppercase, as a hand-edited file might have it
  state.dark.accent = '#FF8800';
  await saveTheme(admin, { ...theme, state: JSON.stringify(state) });
  // The designer writes the theme CSS from the state it opens
  const designer = await openDesigner(admin);
  await designer.context().close();

  const accents = (page) => page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return ['--tdp-accent', '--tdp-accent-2', '--tdp-accent-3'].map((n) => style.getPropertyValue(n).trim());
  });
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await page.evaluate(() => {
    window.tdpAccentColors = null;
    new BroadcastChannel('tdp-accent').onmessage = (e) => { window.tdpAccentColors = e.data; };
  });
  // Dark sets the first accent; the other two come from hue 200 on a dark mode
  await waitFor('the accents in Dark', async () => {
    const a = await accents(page);
    return a[0] === '#ff8800' && a[1] === 'oklch(0.74 0.160 240.0)' && a[2] === 'oklch(0.74 0.160 160.0)' ? true : a;
  });
  await waitFor('the set accent in the Canvas FX theme', async () => {
    const c = await page.evaluate(() => window.tdpAccentColors);
    return c && c.accent === '#ff8800' && /^#[0-9a-f]{6}$/.test(c.accent2) && c.accent2 !== '#ff8800' ? true : c;
  });

  // Light sets none, so its first accent is generated too
  const light = await openPage({ token: admin });
  await light.addInitScript(() => localStorage.setItem('theme', 'light'));
  await light.goto(BASE + '/');
  await loaderReady(light);
  await waitFor('the accents in Light', async () => {
    const a = await accents(light);
    return a[0] === 'oklch(0.56 0.160 200.0)' ? true : a;
  });
  if (page.errors.length || light.errors.length) throw new Error('page errors: ' + [...page.errors, ...light.errors].join(' | '));
});

test('the designer moves an older browser copy of its gallery to the server and keeps none', async ({ admin }) => {
  const LIBRARY_KEYS = ['owui_theme_snapshots', 'owui_canvas_presets', 'owui_css_presets', 'owui_gradient_presets'];
  await api('POST', ROUTE, { reset: true }, admin);
  await loseThemeFiles(admin, true);  // after a reset such a copy would not count
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
  // What an older build left in this browser
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.goto(BASE + '/auth');
  const old = { name: 'Browser copy', ...JSON.parse(markerTheme('old').state) };
  await page.evaluate((t) => localStorage.setItem('owui_theme_snapshots', JSON.stringify([t])), old);
  const galleryCount = () => page.evaluate(() => Number(document.getElementById('library-count').textContent) || 0);
  const kept = () => page.evaluate((keys) => keys.filter((k) => localStorage.getItem(k) !== null), LIBRARY_KEYS);

  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await waitFor('the browser copy in the gallery', async () => (await galleryCount()) === 1 || await galleryCount());
  await waitFor('the browser copy on the server', async () => {
    const lib = await (await fetch(BASE + ROUTE + '/library.json', { headers: { Authorization: 'Bearer ' + admin } })).json();
    return (lib.snapshots || []).some((s) => s.name === 'Browser copy') || 'not there';
  });

  await page.reload();
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await waitFor('the gallery after a reload', async () => (await galleryCount()) === 1 || await galleryCount());
  const left = await kept();
  if (left.length) throw new Error('still in browser storage: ' + left.join(', '));
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
});

// ── Model and folder backgrounds ──

// A model of its own: a pipe function, which Open WebUI lists as a model
const BG_MODEL = 'tdp_bg_pipe';
const PIPE = 'class Pipe:\n    def pipe(self, body: dict) -> str:\n        return "ok"\n';
const PNG_1PX = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

// The model, with a background image uploaded the way its editor uploads one
async function addPipeModel(admin) {
  if ((await api('GET', `/api/v1/functions/id/${BG_MODEL}`, undefined, admin)).status === 200) return;
  const made = await api('POST', '/api/v1/functions/create',
    { id: BG_MODEL, name: 'Background model', content: PIPE, meta: { description: 'End-to-end tests' } }, admin);
  if (made.status !== 200) throw new Error('Could not add the model: ' + JSON.stringify(made.json));
  await api('POST', `/api/v1/functions/id/${BG_MODEL}/toggle`, undefined, admin);
}

// Uploaded the way the model editor uploads one: its address names the file
async function uploadPicture(token, base64) {
  const form = new FormData();
  form.append('file', new Blob([Buffer.from(base64, 'base64')], { type: 'image/png' }), 'background.png');
  const res = await fetch(BASE + '/api/v1/files/?process=false', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form });
  if (!res.ok) throw new Error('Could not upload the image: ' + res.status);
  return `/api/v1/files/${(await res.json()).id}/content`;
}

async function modelWithBackground(admin) {
  await addPipeModel(admin);
  const existing = await api('GET', `/api/v1/models/model?id=${BG_MODEL}`, undefined, admin);
  const had = existing.status === 200 && existing.json && existing.json.meta && existing.json.meta.background_image_url;
  if (had) return had;
  const url = await uploadPicture(admin, PNG_1PX);
  const made = await api('POST', '/api/v1/models/create',
    { id: BG_MODEL, base_model_id: null, name: 'Background model', meta: { background_image_url: url }, params: {} }, admin);
  if (made.status !== 200) throw new Error('Could not give the model a background: ' + JSON.stringify(made.json));
  return url;
}

// One of the user's folders, with a background image set the way Edit Folder sets one
async function folderWithBackground(user) {
  const made = await api('POST', '/api/v1/folders/', { name: 'Backgrounds ' + Date.now() }, user);
  if (made.status !== 200) throw new Error('Could not add a folder: ' + JSON.stringify(made.json));
  const meta = { background_image_url: 'data:image/png;base64,' + PNG_1PX };
  const updated = await api('POST', `/api/v1/folders/${made.json.id}/update`, { name: made.json.name, meta }, user);
  if (updated.status !== 200) throw new Error('Could not give the folder a background: ' + JSON.stringify(updated.json));
  return made.json.id;
}

function hidingBackgrounds(theme, hidden) {
  return { ...theme, state: JSON.stringify({ ...JSON.parse(theme.state), _hiddenBackgrounds: hidden }) };
}

// Whether Open WebUI's background image, and the dimming layer over it, show
async function expectChatBackground(page, shown, label) {
  await waitFor(label, () => page.evaluate((want) => {
    const image = [...document.querySelectorAll('div.pointer-events-none.absolute.bg-cover')]
      .find((el) => (el.getAttribute('style') || '').includes('background-image'));
    if (!image) return 'no background image on the page';
    const visible = (el) => !!el && getComputedStyle(el).display !== 'none';
    const state = { image: visible(image), dimming: visible(image.nextElementSibling) };
    return state.image === want && state.dimming === want ? true : state;
  }, shown));
}

test('a theme hides the background image of a model it names', async ({ admin }) => {
  await modelWithBackground(admin);
  await removePersonalTheme(admin);
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/?models=' + BG_MODEL);
  await loaderReady(page);
  await expectChatBackground(page, true, 'the model\'s background before the theme names it');
  // A page already open follows the save
  await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { models: [BG_MODEL] }));
  await expectChatBackground(page, false, 'the model\'s background on an open page');
  const fresh = await openPage({ token: admin });
  await fresh.goto(BASE + '/?models=' + BG_MODEL);
  await loaderReady(fresh);
  await expectChatBackground(fresh, false, 'the model\'s background after a page load');
  if (fresh.errors.length) throw new Error('page errors: ' + fresh.errors.join(' | '));
});

test('a personal theme hides the background image of a folder it names', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  const folder = await folderWithBackground(user);
  await saveTheme(user, markerTheme('mine'), true);
  const page = await openPage({ token: user });
  await page.goto(BASE + '/folders/' + folder);
  await loaderReady(page);
  await expectChatBackground(page, true, 'the folder\'s background before the theme names it');
  await saveTheme(user, hidingBackgrounds(markerTheme('mine'), { folders: [folder] }), true);
  const fresh = await openPage({ token: user });
  await fresh.goto(BASE + '/folders/' + folder);
  await loaderReady(fresh);
  await expectChatBackground(fresh, false, 'the folder\'s background');
  // A chat inside the folder has the chat's address and shows the folder's
  // picture, since Open WebUI opens it in the folder
  const now = Math.floor(Date.now() / 1000);
  const message = { id: 'm1', parentId: null, childrenIds: [], role: 'user', content: 'In a folder', timestamp: now };
  const made = await api('POST', '/api/v1/chats/new', { folder_id: folder, chat: { title: 'In a folder', history: { messages: { m1: message }, currentId: 'm1' }, messages: [message] } }, user);
  if (!made.json || !made.json.id) throw new Error('Could not make a chat: ' + made.status);
  try {
    await removePersonalTheme(user);
    const shown = await openPage({ token: user });
    await shown.goto(BASE + '/c/' + made.json.id);
    await loaderReady(shown);
    await expectChatBackground(shown, true, 'the folder\'s background in its chat before the theme names it');
    await saveTheme(user, hidingBackgrounds(markerTheme('mine'), { folders: [folder] }), true);
    const inside = await openPage({ token: user });
    await inside.goto(BASE + '/c/' + made.json.id);
    await loaderReady(inside);
    await expectChatBackground(inside, false, 'the folder\'s background in a chat inside it');
  } finally {
    await api('DELETE', `/api/v1/chats/${made.json.id}`, undefined, user);
    await removePersonalTheme(user);
  }
});

// How much of Open WebUI's background image, and the dimming layer over it, shows
async function expectChatBackgroundShare(page, share, label) {
  await waitFor(label, () => page.evaluate((want) => {
    const image = [...document.querySelectorAll('div.pointer-events-none.absolute.bg-cover')]
      .find((el) => (el.getAttribute('style') || '').includes('background-image'));
    if (!image) return 'no background image on the page';
    const seen = [image, image.nextElementSibling].map((el) => getComputedStyle(el).opacity);
    return seen.every((o) => o === want) ? true : 'opacity ' + seen.join(' and ');
  }, share));
}

// A model with no background image, so the Chat Background Image is the one shown
const PLAIN_MODEL = 'tdp_plain_pipe';
async function modelWithoutBackground(admin) {
  if ((await api('GET', `/api/v1/functions/id/${PLAIN_MODEL}`, undefined, admin)).status === 200) return;
  const made = await api('POST', '/api/v1/functions/create',
    { id: PLAIN_MODEL, name: 'Plain model', content: PIPE, meta: { description: 'End-to-end tests' } }, admin);
  if (made.status !== 200) throw new Error('Could not add the model: ' + JSON.stringify(made.json));
  await api('POST', `/api/v1/functions/id/${PLAIN_MODEL}/toggle`, undefined, admin);
}

test('a theme fades the Chat Background Image', async ({ admin }) => {
  await modelWithoutBackground(admin);
  // Set the way Settings > Interface sets it, and put back afterwards
  const before = (await api('GET', '/api/v1/users/user/settings', undefined, admin)).json || {};
  const had = (before.ui && before.ui.backgroundImageUrl) || null;
  const image = 'data:image/png;base64,' + PNG_1PX;
  const set = await api('POST', '/api/v1/users/user/settings/update',
    { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: image } }, admin);
  if (set.status !== 200) throw new Error('Could not set the Chat Background Image: ' + set.status);
  try {
    await removePersonalTheme(admin);
    await saveTheme(admin, markerTheme('instance'));
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(page);
    await expectChatBackground(page, true, 'the Chat Background Image before the theme fades it');
    // A page already open follows the save
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { chat: 0 }));
    await expectChatBackground(page, false, 'the Chat Background Image at 0% on an open page');
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { chat: 40 }));
    const fresh = await openPage({ token: admin });
    await fresh.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(fresh);
    await expectChatBackgroundShare(fresh, '0.4', 'the Chat Background Image at 40% after a page load');
    if (fresh.errors.length) throw new Error('page errors: ' + fresh.errors.join(' | '));
  } finally {
    // A null field is what clears it: settings updates patch the Interface fields
    await api('POST', '/api/v1/users/user/settings/update',
      { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: had } }, admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('Canvas FX draws over the Chat Background Image unless the theme turns it off', async ({ admin }) => {
  await modelWithoutBackground(admin);
  const before = (await api('GET', '/api/v1/users/user/settings', undefined, admin)).json || {};
  const had = (before.ui && before.ui.backgroundImageUrl) || null;
  await api('POST', '/api/v1/users/user/settings/update',
    { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: 'data:image/png;base64,' + PNG_1PX } }, admin);
  const layer = (page) => page.evaluate(() => {
    const image = [...document.querySelectorAll('div.pointer-events-none.absolute.bg-cover')]
      .find((el) => (el.getAttribute('style') || '').includes('background-image'));
    if (!image) return 'no background image on the page';
    return getComputedStyle(image).zIndex + ' and ' + getComputedStyle(image.nextElementSibling).zIndex;
  });
  try {
    await removePersonalTheme(admin);
    const flags = { canvasEnabled: true, canvasScript: 'self.onmessage = function () {};' };
    // On by default: a theme that says nothing about it
    await saveTheme(admin, markerTheme('instance', flags));
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(page);
    await waitFor('the canvas', async () => !!(await page.$('#owui-theme-canvas-bg')) || 'missing');
    await waitFor('the Chat Background Image behind the canvas', async () => (await layer(page)) === '-1 and -1' || await layer(page));
    // Turned off, the image stays in front of the animation
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance', flags), { behind: false }));
    await waitFor('the Chat Background Image in front when turned off', async () => (await layer(page)) === 'auto and 0' || await layer(page));
    // Without an animation it stays in front, where it can be seen
    await saveTheme(admin, markerTheme('instance'));
    const fresh = await openPage({ token: admin });
    await fresh.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(fresh);
    await waitFor('the Chat Background Image in front without a canvas', async () => (await layer(fresh)) === 'auto and 0' || await layer(fresh));
    if (fresh.errors.length) throw new Error('page errors: ' + fresh.errors.join(' | '));
  } finally {
    await api('POST', '/api/v1/users/user/settings/update',
      { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: had } }, admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('Dimming thins Open WebUI\'s dimming layer, together with each image\'s opacity', async ({ admin }) => {
  await modelWithoutBackground(admin);
  const before = (await api('GET', '/api/v1/users/user/settings', undefined, admin)).json || {};
  const had = (before.ui && before.ui.backgroundImageUrl) || null;
  await api('POST', '/api/v1/users/user/settings/update',
    { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: 'data:image/png;base64,' + PNG_1PX } }, admin);
  const opacity = (page) => page.evaluate(() => {
    const image = [...document.querySelectorAll('div.pointer-events-none.absolute.bg-cover')]
      .find((el) => (el.getAttribute('style') || '').includes('background-image'));
    if (!image) return 'no background image on the page';
    return getComputedStyle(image).opacity + ' and ' + getComputedStyle(image.nextElementSibling).opacity;
  });
  try {
    await removePersonalTheme(admin);
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { dimming: 40 }));
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(page);
    await waitFor('the dimming layer at 40%', async () => (await opacity(page)) === '1 and 0.4' || await opacity(page));
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { dimming: 40, chat: 50 }));
    await waitFor('the image at 50% under a dimming layer at 40%', async () => (await opacity(page)) === '0.5 and 0.2' || await opacity(page));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await api('POST', '/api/v1/users/user/settings/update',
      { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: had } }, admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

// Two more 1px pictures, so a change of Chat Background Image changes its address
const RED_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGM4IScHAAK2AQU0pnWqAAAAAElFTkSuQmCC';
const BLUE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGOQkzsBAAFiAQURG6MhAAAAAElFTkSuQmCC';

async function setChatBackground(token, url) {
  const before = (await api('GET', '/api/v1/users/user/settings', undefined, token)).json || {};
  const res = await api('POST', '/api/v1/users/user/settings/update',
    { ...before, ui: { ...(before.ui || {}), backgroundImageUrl: url } }, token);
  if (res.status !== 200) throw new Error('Could not set the Chat Background Image: ' + res.status);
  return (before.ui && before.ui.backgroundImageUrl) || null;
}

// The picture the theme draws behind the pages without a chat
const pageBackdrop = (page) => page.evaluate(() => {
  const app = document.querySelector('.app');
  return app ? getComputedStyle(app, '::before').backgroundImage : 'no .app';
});

// Holds a page's lookups of the Chat Background Image back, so another tab answers first
function answerLate(page) {
  return page.route((url) => url.pathname === '/api/v1/users/user/settings' || url.pathname === '/api/v1/models/model', async (route) => {
    if (route.request().method() === 'GET') await new Promise((r) => setTimeout(r, 1500));
    await route.continue().catch(() => {});
  });
}

const chatBackgroundChange = (savingTabFirst) => async ({ admin }) => {
  await modelWithoutBackground(admin);
  // Personal themes off, as they are by default
  await setValves(admin, { allow_personal_themes: false });
  const had = await setChatBackground(admin, RED_PNG);
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { chat: 0, pages: { workspace: { share: 100, source: 'chat' } } }));
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(page);
    await expectChatBackground(page, false, 'the first Chat Background Image');
    const tab = async () => {
      const p = await page.context().newPage();
      p.errors = [];
      p.on('pageerror', (e) => p.errors.push(e.message));
      return p;
    };
    // Another tab of the same account keeps the image it was showing
    const other = await tab();
    await other.goto(BASE + '/?models=' + PLAIN_MODEL);
    await loaderReady(other);
    await expectChatBackground(other, false, 'the first Chat Background Image in another tab');
    const workspace = await tab();
    await workspace.goto(BASE + '/workspace');
    await loaderReady(workspace);
    await waitFor('the Chat Background Image behind Workspace', async () => (await pageBackdrop(workspace)).includes('blob:') || await pageBackdrop(workspace));
    const backdrop = await pageBackdrop(workspace);
    await Promise.all([page, other, workspace].map((p) => p.evaluate(() => { window.__tdpSamePage = true; })));
    await answerLate(savingTabFirst ? other : page);
    // Picked in Settings, as a person picks one
    const panel = await openInterfaceSettings(page);
    await page.setInputFiles(`${panel} input[type="file"]`,
      { name: 'blue.png', mimeType: 'image/png', buffer: Buffer.from(BLUE_PNG.split(',')[1], 'base64') });
    await waitFor('the new image saved', async () => ((await api('GET', '/api/v1/users/user/settings', undefined, admin)).json?.ui?.backgroundImageUrl === BLUE_PNG) || 'not yet');
    await page.keyboard.press('Escape');
    await expectChatBackground(page, false, 'the new Chat Background Image');
    await expectChatBackground(other, false, 'the first Chat Background Image in a tab still showing it');
    await waitFor('the new Chat Background Image behind Workspace', async () => {
      const now = await pageBackdrop(workspace);
      return (now.includes('blob:') && now !== backdrop) || now;
    });
    for (const p of [page, other, workspace]) {
      if (!(await p.evaluate(() => window.__tdpSamePage === true))) throw new Error('a page reloaded');
      if (p.errors.length) throw new Error('page errors: ' + p.errors.join(' | '));
    }
  } finally {
    await setChatBackground(admin, had);
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
};
test('a Chat Background Image changed in Settings follows the theme\'s fade without a reload, the saving tab answering first', chatBackgroundChange(true));
test('a Chat Background Image changed in Settings follows the theme\'s fade without a reload, another tab answering first', chatBackgroundChange(false));

test('a model\'s background changed by an admin follows the theme\'s fade without a reload', async ({ admin }) => {
  const first = await modelWithBackground(admin);
  await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { models: { [BG_MODEL]: 0 } }));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/?models=' + BG_MODEL);
  await loaderReady(page);
  await expectChatBackground(page, false, 'the model\'s first background');
  // A second tab, which answers last
  const other = await page.context().newPage();
  await other.goto(BASE + '/?models=' + BG_MODEL);
  await loaderReady(other);
  await answerLate(other);
  const hiddenRule = (p) => p.evaluate(() => (document.getElementById('owui-tdp-hidden-bg') || {}).textContent || '');
  const update = (url) => api('POST', '/api/v1/models/model/update?id=' + BG_MODEL,
    { id: BG_MODEL, base_model_id: null, name: 'Background model', meta: { background_image_url: url }, params: {} }, admin);
  try {
    const next = await uploadPicture(admin, BLUE_PNG.split(',')[1]);
    const res = await update(next);
    if (res.status !== 200) throw new Error('Could not change the model\'s background: ' + JSON.stringify(res.json));
    // The editor that saved it shows the new one, and other pages the one they have
    for (const p of [page, other]) {
      await waitFor('a fade for the new background and the old one', async () => {
        const css = await hiddenRule(p);
        return (css.includes(next) && css.includes(first)) || css;
      });
    }
    await expectChatBackground(page, false, 'the model\'s first background on a page still showing it');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await update(first);
  }
});

test('with personal themes off, a page claims its stream only when it fades the Chat Background Image and its cookie didn\'t name it', async ({ admin }) => {
  await setValves(admin, { allow_personal_themes: false });
  const claims = async (theme, cookie) => {
    await saveTheme(admin, theme);
    const page = await openPage({ token: admin });
    if (cookie) await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    let n = 0;
    page.on('request', (r) => { if (r.url().endsWith(ROUTE + '/events/bind')) n++; });
    await page.goto(BASE + '/');
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 1500));
    await page.context().close();
    return n;
  };
  try {
    const fading = hidingBackgrounds(markerTheme('instance'), { chat: 0 });
    const got = {
      plain: await claims(markerTheme('instance'), false),
      fadingWithCookie: await claims(fading, true),
    };
    // A browser signed in with cookies always names itself to the stream, so
    // a page without the cookie only exists on releases before 0.14.2
    if (!COOKIE_SESSIONS) got.fadingWithoutCookie = await claims(fading, false);
    const expected = { plain: 0, fadingWithCookie: 0, ...(COOKIE_SESSIONS ? {} : { fadingWithoutCookie: 1 }) };
    if (JSON.stringify(got) !== JSON.stringify(expected)) throw new Error('claims: ' + JSON.stringify(got));
  } finally {
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a signed-out page\'s stream hears no model id the instance theme doesn\'t name', async ({ admin }) => {
  const first = await modelWithBackground(admin);
  await modelWithoutBackground(admin);
  // A workspace model no instance theme names
  const PRIVATE = 'tdp_private_model';
  const plain = { id: PRIVATE, base_model_id: PLAIN_MODEL, name: 'Private model', meta: {}, params: {} };
  if ((await api('GET', `/api/v1/models/model?id=${PRIVATE}`, undefined, admin)).status !== 200) {
    const made = await api('POST', '/api/v1/models/create', plain, admin);
    if (made.status !== 200) throw new Error('Could not add the model: ' + JSON.stringify(made.json));
  }
  await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { models: { [BG_MODEL]: 0 } }));
  // Every backgrounds-update frame a page's stream delivers
  const listening = async (token, path) => {
    const page = await openPage({ token });
    await page.addInitScript(() => {
      window.__tdpFrames = [];
      const Native = window.EventSource;
      window.EventSource = function (url, init) {
        const es = new Native(url, init);
        es.addEventListener('backgrounds-update', (e) => window.__tdpFrames.push(e.data));
        return es;
      };
      window.EventSource.prototype = Native.prototype;
      window.EventSource.CLOSED = Native.CLOSED;
    });
    await page.goto(BASE + path);
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 1000));
    return page;
  };
  const frames = (page) => page.evaluate(() => window.__tdpFrames.map((d) => JSON.parse(d)));
  const signedOut = await listening(null, '/auth');
  const signedIn = await listening(admin, '/');
  const res = await api('POST', '/api/v1/models/model/update?id=' + PRIVATE, plain, admin);
  if (res.status !== 200) throw new Error('Could not change the model: ' + JSON.stringify(res.json));
  await api('POST', '/api/v1/models/model/update?id=' + BG_MODEL,
    { id: BG_MODEL, base_model_id: null, name: 'Background model', meta: { background_image_url: first }, params: {} }, admin);
  await waitFor('the named model\'s frame on the sign-in page', async () => {
    const got = await frames(signedOut);
    return got.some((d) => (d.ids || []).includes(BG_MODEL)) || got;
  });
  const out = await frames(signedOut);
  if (out.some((d) => !d.ids || d.ids.includes(PRIVATE))) throw new Error('the sign-in page heard of another model: ' + JSON.stringify(out));
  // With personal themes on, a signed-in page still hears that some model changed
  await waitFor('an id-less frame on a signed-in page', async () => {
    const got = await frames(signedIn);
    return got.some((d) => d.scope === 'models' && !d.ids) || got;
  });
  if (JSON.stringify(await frames(signedIn)).includes(PRIVATE)) throw new Error('a frame named the other model');
});

test('a hidden Chat Background Image stays hidden after signing in on the sign-in page', async ({ admin }) => {
  await modelWithoutBackground(admin);
  await modelWithBackground(admin);
  const had = await setChatBackground(admin, RED_PNG);
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { chat: 0, models: { [BG_MODEL]: 0 } }));
    const page = await openPage();
    const asked = [];
    page.on('request', (r) => { if (/\/api\/v1\/(models\/model\?|users\/user\/settings$)/.test(r.url())) asked.push(r.url()); });
    await page.goto(BASE + '/auth?redirect=' + encodeURIComponent('/?models=' + PLAIN_MODEL));
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 500));
    if (asked.length) throw new Error('looked up backgrounds while signed out: ' + asked.join(', '));
    await page.evaluate(() => { window.__tdpSamePage = true; });
    await signInWithForm(page, ADMIN);
    await expectChatBackground(page, false, 'the Chat Background Image after signing in');
    await waitFor('the model\'s background looked up', async () => {
      const urls = await page.evaluate(() => JSON.parse(localStorage.getItem('owui_tdp_model_bg') || '{}'));
      return !!urls['tdp_bg_pipe'] || urls;
    });
    if (!(await page.evaluate(() => window.__tdpSamePage === true))) throw new Error('the page reloaded');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await setChatBackground(admin, had);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('the sign-in page shows the instance theme\'s picture, which only an admin can set', async ({ admin, user }) => {
  const png = Buffer.from(PNG_1PX, 'base64');
  const upload = (token, body, type) => fetch(BASE + ROUTE + '/auth-background', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': type }, body,
  });
  let res = await upload(user, png, 'image/png');
  if (res.status !== 403) throw new Error('a user could upload the sign-in picture: ' + res.status);
  res = await upload(admin, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'image/png');
  if (res.status !== 415) throw new Error('a file that isn\'t a picture was taken: ' + res.status);
  res = await upload(admin, png, 'image/png');
  if (res.status !== 200) throw new Error('could not upload the sign-in picture: ' + res.status);
  const { url } = await res.json();
  const served = await fetch(BASE + url);
  if (served.status !== 200 || served.headers.get('content-type') !== 'image/png') {
    throw new Error('the picture isn\'t served to a signed-out visitor: ' + served.status + ' ' + served.headers.get('content-type'));
  }
  const backdrop = (page) => page.evaluate(() => {
    const el = document.querySelector('#auth-page > div.absolute.h-full');
    if (!el) return 'no backdrop';
    const cs = getComputedStyle(el);
    return (cs.backgroundImage.includes('auth-background') ? 'picture' : 'none') + ' at ' + cs.opacity;
  });
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { auth: { url, share: 60 } }));
    const page = await openPage();
    await page.goto(BASE + '/auth');
    await loaderReady(page);
    await waitFor('the picture on the sign-in page', async () => (await backdrop(page)) === 'picture at 0.6' || await backdrop(page));
    await setValves(admin, { enable_auth_page_theming: false });
    const off = await openPage();
    await off.goto(BASE + '/auth');
    await loaderReady(off);
    await waitFor('no picture with Enable Auth Page Theming off', async () => (await backdrop(off)) === 'none at 1' || await backdrop(off));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
    await fetch(BASE + ROUTE + '/auth-background', { method: 'DELETE', headers: { Authorization: 'Bearer ' + admin } });
  }
  const gone = await fetch(BASE + url);
  if (gone.status !== 404) throw new Error('the removed picture is still served: ' + gone.status);
});

test('a page on another origin can\'t save a theme or change a picture with the admin\'s cookie', async ({ admin }) => {
  // Another port of the same host: same site, so the Lax cookie goes along.
  // A real server, since Chrome lets only a page it loaded from loopback call loopback.
  const server = require('http').createServer((req, res) => res.end('<!doctype html><title>Other</title>'));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const other = new URL(BASE);
  other.port = String(server.address().port);
  const theme = markerTheme('forged');
  const send = ({ base, route, theme, png }) => {
    const call = (path, init) => fetch(base + route + path, { credentials: 'include', ...init })
      .then((r) => r.status, () => 'blocked');
    const picture = new Blob([Uint8Array.from(atob(png), (c) => c.charCodeAt(0))]);
    return Promise.all([
      call('', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(theme) }),
      call('/page-background?page=workspace', { method: 'POST', body: picture }),
      call('/auth-background', { method: 'POST', body: picture }),
      call('/page-background?page=workspace', { method: 'DELETE' }),
    ]);
  };
  const args = { base: BASE, route: ROUTE, theme, png: PNG_1PX };
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage();
  try {
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE, sameSite: 'Lax' }]);
    await page.goto(other.origin + '/');
    const forged = await page.evaluate(send, args);
    // Since 0.14.3 Open WebUI lets no other origin read the answer to a call
    // that carries cookies, so the browser rejects these instead of showing
    // this route's 403. The pictures are still sent (a simple request), so
    // what the server kept decides.
    if (forged.some((s) => s !== 403 && s !== 'blocked')) throw new Error('another origin was not refused: ' + forged.join(', '));
    const css = await (await fetch(BASE + ROUTE + '/theme.css')).text();
    if (css.includes('forged')) throw new Error('the forged theme was saved');
    if ((await fetch(BASE + ROUTE + '/auth-background')).status !== 404) throw new Error('the forged picture was saved');
    if ((await api('GET', ROUTE + '/page-background?page=workspace', undefined, admin)).status !== 404) throw new Error('the forged page picture was saved');
    // The designer's own origin, and a frame like the one Open WebUI shows a tool's card in
    await page.goto(BASE + '/health');
    if (String(await page.evaluate(send, args)) !== '200,200,200,200') throw new Error('a same-origin save was refused');
    const framed = await page.evaluate(async (args) => {
      const card = document.createElement('iframe');
      card.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-downloads');
      card.srcdoc = '<!doctype html><iframe src="' + args.route + '/theme.css"></iframe>';
      document.body.appendChild(card);
      const inner = await new Promise((resolve) => {
        const look = () => {
          const f = card.contentDocument && card.contentDocument.querySelector('iframe');
          if (f && f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentWindow.location.pathname.endsWith('theme.css')) resolve(f.contentWindow);
          else setTimeout(look, 50);
        };
        look();
      });
      return (await new inner.Function('args', 'return (' + args.send + ')(args)')(args)).join(',');
    }, { ...args, send: send.toString() });
    if (framed !== '200,200,200,200') throw new Error('a save from a framed designer was refused: ' + framed);
    // No Origin at all, as from curl, signed in by the cookie alone
    const res = await fetch(BASE + ROUTE, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: 'token=' + admin }, body: JSON.stringify(markerTheme('instance')) });
    // Since 0.14.2 Open WebUI itself refuses a write that a cookie signs in
    // unless it names this origin, before the route is reached
    if (COOKIE_SESSIONS) {
      const why = res.status === 403 ? (await res.json()).detail : '';
      if (why !== 'Invalid request origin.') throw new Error('Open WebUI did not refuse a cookie-only write without an Origin: ' + res.status);
    } else if (res.status !== 200) throw new Error('a request without an Origin was refused: ' + res.status);
  } finally {
    server.close();
    await saveTheme(admin, markerTheme('instance'));
    await fetch(BASE + ROUTE + '/auth-background', { method: 'DELETE', headers: { Authorization: 'Bearer ' + admin } });
    await fetch(BASE + ROUTE + '/page-background?page=workspace', { method: 'DELETE', headers: { Authorization: 'Bearer ' + admin } });
  }
});

test('a page on another origin can\'t show the designer in a frame, and Open WebUI\'s own can', async ({ admin }) => {
  // Another port of the same host, which the Lax cookie goes along to
  const server = http.createServer((req, res) => res.end(`<!doctype html><iframe src="${BASE + ROUTE}"></iframe>`));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const other = new URL(BASE);
  other.port = String(server.address().port);
  const page = await openPage({ token: admin });
  const designers = async () => {
    // In Firefox a frame whose page was refused never answers
    const found = await Promise.all(page.frames().map((f) => Promise.race([f.locator('#theme-designer-container').count().catch(() => 0), settle(3000).then(() => 0)])));
    return found.reduce((a, b) => a + b, 0);
  };
  try {
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE, sameSite: 'Lax' }]);
    const answered = page.waitForResponse((r) => r.url() === BASE + ROUTE, { timeout: WAIT_MS });
    await page.goto(other.origin + '/');
    const status = (await answered).status();
    if (status !== 200) throw new Error('the frame was not signed in, so this proves nothing: ' + status);
    await new Promise((r) => setTimeout(r, 2000));
    if (await designers()) throw new Error('another origin showed the designer');
    // A frame like the one Open WebUI shows a tool's card in
    await page.goto(BASE + '/health');
    await page.evaluate((src) => {
      const card = document.createElement('iframe');
      card.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-downloads');
      card.srcdoc = `<!doctype html><iframe src="${src}"></iframe>`;
      document.body.appendChild(card);
    }, ROUTE);
    await waitFor('the designer in a card of Open WebUI\'s own', async () => await designers() === 1 || 'nothing');
  } finally {
    server.close();
  }
});

test('a personal theme full of section markers holds nobody up with Canvas FX off', async ({ admin, user }) => {
  await setValves(admin, { enable_canvas_fx: false });
  try {
    const start = '/*[OWUI_STRUCTURAL_START]*/', end = '/*[OWUI_STRUCTURAL_END]*/';
    for (const css of [start.repeat(15000), start + '/*[OWUI_CLEAR_CANVAS_START]*/'.repeat(15000) + end]) {
      const started = Date.now();
      await saveTheme(user, { css, state: markerTheme('marks').state }, true);
      const took = Date.now() - started;
      if (took > 4000) throw new Error(`a save of ${css.length} characters took ${took} ms`);
    }
  } finally {
    await removePersonalTheme(user);
    await setValves(admin, {});
  }
});

// A page's own picture, uploaded as the designer uploads it; with no page,
// the one picture themes before 1.27.0 kept for every page
async function uploadPagePicture(admin, base64, page) {
  const res = await fetch(BASE + ROUTE + '/page-background' + (page ? '?page=' + page : ''), { method: 'POST', headers: { Authorization: 'Bearer ' + admin, 'Content-Type': 'image/png' }, body: Buffer.from(base64, 'base64') });
  if (res.status !== 200) throw new Error('could not upload the picture: ' + res.status);
  return (await res.json()).url;
}
function deletePagePictures(admin) {
  return Promise.all([null, 'workspace', 'notes', 'calendar', 'tasks', 'teams', 'channels', 'settings', 'automations', 'playground'].map((page) =>
    fetch(BASE + ROUTE + '/page-background' + (page ? '?page=' + page : ''), { method: 'DELETE', headers: { Authorization: 'Bearer ' + admin } })));
}
// Moves an open page to another address without a load. Open WebUI goes on
// showing what it had, and puts the address of that back when something about it
// changes, seconds later where start-up is slow. So that address is ignored
// while the test is at another.
function go(page, where) {
  return page.evaluate((w) => {
    if (!window.tdpAt) {
      const own = location.pathname, replace = history.replaceState;
      history.replaceState = function (state, title, url) {
        const back = url !== undefined && url !== null && new URL(url, location.href).pathname === own;
        if (!back || window.tdpAt === own) return replace.apply(this, arguments);
      };
    }
    window.tdpAt = w;
    history.pushState(history.state, '', w);
  }, where);
}
// A control on one page's card of the Backgrounds tab
const pageRow = (key, control) => `[data-page-key="${key}"] [data-pages="${control}"]`;

test('an uploaded page picture shows with or without Open WebUI\'s token cookie, fetched once a picture', async ({ admin }) => {
  // Workspace and Notes share one picture, and Settings has none, so a chat
  // page has nothing to fetch
  const showing = (url) => saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: { workspace: { source: 'url', url, share: 60 }, notes: { source: 'url', url, share: 60 } } }));
  const upload = (base64) => uploadPagePicture(admin, base64, 'workspace');
  try {
    await showing(await upload(PNG_1PX));
    // Without the cookie, only a release before 0.14.2 is still signed in
    const cases = COOKIE_SESSIONS ? [true] : [false, true];
    for (const cookie of cases) {
      const page = await openPage({ token: admin });
      const asked = [];
      page.on('response', (r) => { if (new URL(r.url()).pathname === ROUTE + '/page-background') asked.push(r.status()); });
      await page.goto(BASE + '/');
      await loaderReady(page);
      await new Promise((r) => setTimeout(r, 1000));
      if (asked.length) throw new Error('fetched the picture on a chat page: ' + asked);
      // Open WebUI sets the cookie when the page checks its sign-in, which a
      // Secure cookie on plain http, for one, doesn't survive
      if (!cookie) await page.context().clearCookies();
      await go(page, '/workspace/models');
      await waitFor('the picture behind Workspace', async () => ((await pageBackdrop(page)).includes('blob:') && asked.length === 1) || [await pageBackdrop(page), asked]);
      const first = (await pageBackdrop(page)).match(/blob:[^"]+/)[0];
      for (const where of ['/notes', '/', '/workspace/models']) await go(page, where);
      await new Promise((r) => setTimeout(r, 500));
      if (asked.join() !== '200' || !(await pageBackdrop(page)).includes(first)) throw new Error('navigating fetched it again: ' + asked + ' ' + await pageBackdrop(page));
      if (cookie === cases[0]) {
        // A new picture replaces the old one's blob address, which is let go
        await showing(await upload(BLUE_PNG.split(',')[1]));
        await waitFor('the new picture', async () => (!(await pageBackdrop(page)).includes(first) && (await pageBackdrop(page)).includes('blob:')) || [await pageBackdrop(page), asked]);
        const kept = await page.evaluate((u) => fetch(u).then(() => true, () => false), first);
        if (kept) throw new Error('the old picture\'s blob address was kept');
      }
      if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
      await page.context().close();
    }
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('each page shows its own picture, and Settings its own over any page', async ({ admin }) => {
  const workspace = await uploadPagePicture(admin, PNG_1PX, 'workspace');
  const settings = await uploadPagePicture(admin, BLUE_PNG.split(',')[1], 'settings');
  const unknown = await fetch(BASE + ROUTE + '/page-background?page=elsewhere', { method: 'POST', headers: { Authorization: 'Bearer ' + admin, 'Content-Type': 'image/png' }, body: Buffer.from(PNG_1PX, 'base64') });
  if (unknown.status !== 400) throw new Error('a picture for a page that has none was taken: ' + unknown.status);
  if (workspace === settings) throw new Error('two pages share one upload address: ' + workspace);
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: {
      workspace: { source: 'url', url: workspace, share: 60 },
      settings: { source: 'url', url: settings, share: 60 },
    } }));
    const page = await openPage({ token: admin });
    const asked = [];
    page.on('response', (r) => { const u = new URL(r.url()); if (u.pathname === ROUTE + '/page-background') asked.push(u.searchParams.get('page')); });
    // In-page moves only, as a person clicks through: a load of its own
    // starts with nothing fetched
    await page.goto(BASE + '/');
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 1000));
    await go(page, '/workspace/models');
    await waitFor('Workspace\'s picture', async () => (await pageBackdrop(page)).includes('blob:') || await pageBackdrop(page));
    const shown = await pageBackdrop(page);
    await go(page, '/notes');
    await waitFor('no picture behind Notes', async () => (await pageBackdrop(page)) === 'none' || await pageBackdrop(page));
    // Settings opens over any page, so its picture is ready before it does
    await go(page, '/');
    await openSettings(page);
    await waitFor('Settings\' picture', async () => {
      const now = await pageBackdrop(page);
      return (now.includes('blob:') && now !== shown) || now;
    });
    if (asked.sort().join() !== 'settings,workspace') throw new Error('fetched the pictures: ' + asked);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('the Library shows the Notes picture, as a single note does, and Tasks has its own', async ({ admin }) => {
  const notes = await uploadPagePicture(admin, PNG_1PX, 'notes');
  const tasks = await uploadPagePicture(admin, BLUE_PNG.split(',')[1], 'tasks');
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: {
      notes: { source: 'url', url: notes, share: 60 },
      tasks: { source: 'url', url: tasks, share: 60 },
    } }));
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/');
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 1000));
    // The picture behind a page, once it isn't the one named in `not`
    const shows = async (where, not) => {
      // From a page with none, so what shows is this page's own
      await go(page, '/workspace/models');
      await waitFor('no picture behind Workspace', async () => (await pageBackdrop(page)) === 'none' || await pageBackdrop(page));
      await go(page, where);
      const blob = async () => ((await pageBackdrop(page)).match(/blob:[^"]+/) || [])[0];
      await waitFor('a picture behind ' + where, async () => { const b = await blob(); return (!!b && b !== not) || await pageBackdrop(page); });
      return blob();
    };
    const notesShown = await shows('/library/notes');
    for (const where of ['/library/canvases', '/notes/a-note']) {
      if (await shows(where) !== notesShown) throw new Error(where + ' doesn\'t show the Notes picture');
    }
    const tasksShown = await shows('/tasks', notesShown);
    if (await shows('/tasks/a-task') !== tasksShown) throw new Error('a single task doesn\'t show the Tasks picture');
    await go(page, '/workspace/models');
    await waitFor('no picture behind Workspace', async () => (await pageBackdrop(page)) === 'none' || await pageBackdrop(page));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

// Since 0.14.1. The drawing library paints a grey of its own under the dots in Dark
test('a canvas shows the gradient or the picture behind it, and without one the page\'s color', async ({ admin }) => {
  if (!await since('0.14.1')) return;
  const made = await api('POST', '/api/v1/canvases/create', { title: 'A canvas', data: { nodes: { a: { type: 'text', x: 0, y: 0, width: 160, height: 60, text: 'A box', shape: 'rectangle' } }, edges: {} } }, admin);
  if (!made.json || !made.json.id) throw new Error('Could not make a canvas: ' + made.status);
  const NONE = 'rgba(0, 0, 0, 0)';
  // Saves a theme, has the designer write its real CSS, and reads what the canvas is painted with
  const painted = async (theme, isDone) => {
    await saveTheme(admin, theme);
    await (await openDesigner(admin)).context().close();
    const page = await openPage({ token: admin });
    await page.goto(`${BASE}/canvases/${made.json.id}`);
    await loaderReady(page);
    await page.waitForSelector('.svelte-flow__node', { timeout: WAIT_MS });
    await waitFor('the canvas', async () => {
      const [dots, board, body, box] = await page.evaluate(() => ['.svelte-flow__background', '.canvas-board', 'body', '.svelte-flow__node .rounded-lg']
        .map((sel) => getComputedStyle(document.querySelector(sel)).backgroundColor));
      const picture = await pageBackdrop(page);
      return isDone({ dots, board, body, box, picture }) || { dots, board, body, box, picture: picture.slice(0, 60) };
    });
    await page.context().close();
  };
  const gradient = { gradientEnabled: true, gradientType: 'linear', gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] };
  const url = await uploadPagePicture(admin, PNG_1PX, 'notes');
  try {
    // A box keeps its fill, so that its text can be read
    await painted(markerTheme('instance', gradient), ({ dots, board, box }) => dots === NONE && board === NONE && box !== NONE);
    // Filled and not clear, because a canvas exported as a picture takes this color
    await painted(markerTheme('instance', { h: 250, c: 40 }), ({ dots, board, body }) => dots === NONE && board === body && body !== NONE);
    await painted(hidingBackgrounds(markerTheme('instance', { h: 250, c: 40 }), { pages: { notes: { source: 'url', url, share: 60 } } }),
      ({ dots, board, picture }) => dots === NONE && board === NONE && picture.includes('blob:'));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
    await api('DELETE', `/api/v1/canvases/${made.json.id}/delete`, undefined, admin);
  }
});

test('a team\'s page keeps the chat\'s background until Teams has a picture of its own', async ({ admin }) => {
  const teams = await uploadPagePicture(admin, PNG_1PX, 'teams');
  // Whether the theme hides Open WebUI's background image
  const hidesChatBg = (page) => page.evaluate(() => {
    const style = document.getElementById('owui-tdp-hidden-bg');
    return !!style && style.textContent.includes('div.pointer-events-none.absolute.bg-cover[style*="background-image"] + div.pointer-events-none { display: none');
  });
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: { workspace: { source: 'url', url: teams, share: 60 } } }));
    const page = await openPage({ token: admin });
    await page.goto(BASE + '/');
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 1000));
    await go(page, '/workspace/models');
    await waitFor('the chat\'s background hidden on Workspace', async () => await hidesChatBg(page) || 'shown');
    await go(page, '/teams/a-team');
    await waitFor('the chat\'s background kept on a team\'s page', async () => !(await hidesChatBg(page)) || 'hidden');
    await waitFor('no picture behind a team\'s page without one', async () => (await pageBackdrop(page)) === 'none' || await pageBackdrop(page));
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: { teams: { source: 'url', url: teams, share: 60 } } }));
    await waitFor('the Teams picture', async () => (await pageBackdrop(page)).includes('blob:') || await pageBackdrop(page));
    if (!(await hidesChatBg(page))) throw new Error('the chat\'s background still shows over the Teams picture');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('a page opened as a tab beside a chat shows its own picture while it is in front', async ({ admin }) => {
  const notes = await uploadPagePicture(admin, PNG_1PX, 'notes');
  // The Library came with 0.14.1; Notes was a page of its own before
  const link = await since('0.14.1') ? '/library/notes' : '/notes';
  const now = Math.floor(Date.now() / 1000);
  const user = { id: 'u1', parentId: null, childrenIds: ['a1'], role: 'user', content: 'Where are my notes?', timestamp: now };
  const answer = { id: 'a1', parentId: 'u1', childrenIds: [], role: 'assistant', content: `In [your notes](${link}).`, model: 'none', done: true, timestamp: now };
  const made = await api('POST', '/api/v1/chats/new', { chat: { title: 'Page tab', models: ['none'],
    history: { messages: { u1: user, a1: answer }, currentId: 'a1' }, messages: [user, answer] } }, admin);
  if (!made.json || !made.json.id) throw new Error('Could not make a chat: ' + made.status);
  const chatUrl = BASE + '/c/' + made.json.id;
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: { notes: { source: 'url', url: notes, share: 60 } } }));
    const page = await openPage({ token: admin });
    await page.goto(chatUrl);
    await loaderReady(page);
    await page.waitForSelector(`.chat-assistant a[href="${link}"]`, { timeout: WAIT_MS });
    if ((await pageBackdrop(page)) !== 'none') throw new Error('a picture behind the chat: ' + await pageBackdrop(page));
    // Open WebUI opens the link as a tab and keeps the chat's address, which
    // before 0.14.1 was the tab's own while it was in front
    const tabUrl = await since('0.14.1') ? chatUrl : BASE + link;
    await page.click(`.chat-assistant a[href="${link}"]`);
    await waitFor('the Notes picture behind its tab', async () => (await pageBackdrop(page)).includes('blob:') || await pageBackdrop(page));
    if (page.url() !== tabUrl) throw new Error(`the address is ${page.url()}, not ${tabUrl}`);
    // Back to the chat's own tab
    await page.click('[role="tab"]#chat-panel-main-chat');
    await waitFor('no picture behind the chat again', async () => (await pageBackdrop(page)) === 'none' || await pageBackdrop(page));
    // A load restores the tabs as they were saved
    await page.click('[role="tab"][id^="chat-panel-page%3A"]');
    await waitFor('the Notes picture again', async () => (await pageBackdrop(page)).includes('blob:') || await pageBackdrop(page));
    await new Promise((r) => setTimeout(r, 1000));
    const fresh = await openPage({ token: admin });
    // Its saves are answered here, so the page learns the tab's address from
    // the layout it loads
    await fresh.route((url) => url.pathname === `/api/v1/chats/${made.json.id}/view`, (route) =>
      route.request().method() === 'POST' ? route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }) : route.continue());
    await fresh.goto(chatUrl);
    await loaderReady(fresh);
    await fresh.waitForSelector('[role="tab"][id^="chat-panel-page%3A"]', { timeout: WAIT_MS });
    if ((await pageBackdrop(fresh)) !== 'none') throw new Error('a picture behind the chat after a load: ' + await pageBackdrop(fresh));
    await fresh.click('[role="tab"][id^="chat-panel-page%3A"]');
    await waitFor('the Notes picture after a load', async () => (await pageBackdrop(fresh)).includes('blob:') || await pageBackdrop(fresh));
    if (page.errors.length || fresh.errors.length) throw new Error('page errors: ' + page.errors.concat(fresh.errors).join(' | '));
  } finally {
    await api('DELETE', `/api/v1/chats/${made.json.id}`, undefined, admin);
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('a theme saved with one picture for every page keeps it on each page it showed on, and deletes it once no page uses it', async ({ admin }) => {
  const legacy = await uploadPagePicture(admin, PNG_1PX);
  const served = async () => (await fetch(BASE + legacy, { headers: { Authorization: 'Bearer ' + admin } })).status;
  const PAGES = ['workspace', 'notes', 'calendar', 'tasks', 'teams', 'channels', 'settings', 'automations', 'playground'];
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: { source: 'url', url: legacy, share: 60, off: ['notes'] } }));
    // The loader reads the old shape as it is
    const app = await openPage({ token: admin });
    await app.goto(BASE + '/workspace/models');
    await loaderReady(app);
    await waitFor('the one picture behind Workspace', async () => (await pageBackdrop(app)).includes('blob:') || await pageBackdrop(app));
    await new Promise((r) => setTimeout(r, 1000));
    await go(app, '/notes');
    await waitFor('no picture behind Notes, which it was off for', async () => (await pageBackdrop(app)) === 'none' || await pageBackdrop(app));
    await app.context().close();
    // The designer gives each page it showed on a row of its own
    const page = await openDesigner(admin);
    await page.waitForSelector(pageRow('workspace', 'remove'), { state: 'attached', timeout: WAIT_MS });
    const rows = await page.evaluate((keys) => Object.fromEntries(keys.map((k) => [k, (Theme.now.backgrounds?.pages?.[k] || {}).url || null])), PAGES);
    const want = Object.fromEntries(PAGES.map((k) => [k, k === 'notes' ? null : legacy]));
    if (JSON.stringify(rows) !== JSON.stringify(want)) throw new Error('the rows read the old picture as: ' + JSON.stringify(rows));
    // Removing it from one page keeps the file the others still show
    await page.evaluate((sel) => document.querySelector(sel).click(), pageRow('workspace', 'remove'));
    await waitFor('Workspace\'s row saved without it', async () => !(await savedState(admin))._hiddenBackgrounds?.pages?.workspace || 'still there');
    await new Promise((r) => setTimeout(r, 1000));
    if (await served() !== 200) throw new Error('the picture went away while other pages still show it');
    for (const key of PAGES.filter((k) => k !== 'workspace' && k !== 'notes')) {
      await page.waitForSelector(pageRow(key, 'remove'), { state: 'attached', timeout: WAIT_MS });
      await page.evaluate((sel) => document.querySelector(sel).click(), pageRow(key, 'remove'));
      await new Promise((r) => setTimeout(r, 400));
    }
    await waitFor('the picture deleted with the last page that used it', async () => (await served()) === 404 || 'still served');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('a save in another designer reloads this one only once its picture upload is done', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const slow = await openDesigner(admin);
  const other = await openDesigner(admin);
  await slow.route((url) => url.pathname === ROUTE + '/page-background', async (route) => {
    if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 6000));
    await route.continue().catch(() => {});
  });
  try {
    await slow.evaluate(() => { window.__tdpNotReloaded = true; });
    await slow.waitForSelector(pageRow('workspace', 'file'), { state: 'attached', timeout: WAIT_MS });
    await slow.setInputFiles(pageRow('workspace', 'file'), { name: 'slow.png', mimeType: 'image/png', buffer: Buffer.from(PNG_1PX, 'base64') });
    await other.evaluate(() => {
      document.dispatchEvent(new Event('pointerdown'));
      document.getElementById('toggle-palette-enabled').click();
    });
    await new Promise((r) => setTimeout(r, 4000));
    if (!await slow.evaluate(() => !!window.__tdpNotReloaded)) throw new Error('the designer reloaded with its upload still on the way');
    await waitFor('the upload saved, then the reload', async () => {
      const pages = (await savedState(admin))._hiddenBackgrounds?.pages;
      return (!!pages?.workspace && !await slow.evaluate(() => !!window.__tdpNotReloaded).catch(() => true)) || 'waiting';
    }, 30000);
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('a picture chosen while an upload is on the way wins over the upload', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openDesigner(admin);
  let posted = false;
  await page.route((url) => url.pathname === ROUTE + '/page-background', async (route) => {
    if (route.request().method() === 'POST') { posted = true; await new Promise((r) => setTimeout(r, 3000)); }
    await route.continue().catch(() => {});
  });
  const chosen = 'https://example.com/chosen.png';
  try {
    await page.waitForSelector(pageRow('workspace', 'file'), { state: 'attached', timeout: WAIT_MS });
    await page.setInputFiles(pageRow('workspace', 'file'), { name: 'slow.png', mimeType: 'image/png', buffer: Buffer.from(PNG_1PX, 'base64') });
    await waitFor('the upload on its way', async () => posted || 'not sent');
    await page.evaluate(([url, use, u]) => {
      document.querySelector(url).value = u;
      document.querySelector(use).click();
    }, [pageRow('workspace', 'url'), pageRow('workspace', 'use'), chosen]);
    await new Promise((r) => setTimeout(r, 5000));
    const pages = (await savedState(admin))._hiddenBackgrounds?.pages;
    if (!pages?.workspace || pages.workspace.url !== chosen) throw new Error('the upload replaced the address chosen after it: ' + JSON.stringify(pages));
    const left = await fetch(BASE + ROUTE + '/page-background?page=workspace', { headers: { Authorization: 'Bearer ' + admin } });
    if (left.status !== 404) throw new Error('the superseded upload is still on the server: ' + left.status);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('a picture removed while Publish is on the way is deleted with it', async ({ admin }) => {
  const url = await uploadPagePicture(admin, PNG_1PX, 'workspace');
  const served = async () => (await fetch(BASE + url, { headers: { Authorization: 'Bearer ' + admin } })).status;
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { pages: { workspace: { source: 'url', url, share: 60 } } }));
    const page = await openDesigner(admin);
    await page.evaluate(() => document.getElementById('draft-switch').click());
    await page.waitForSelector(pageRow('workspace', 'remove'), { state: 'attached', timeout: WAIT_MS });
    let published = false;
    await page.route((u) => u.pathname === ROUTE, async (route) => {
      if (route.request().method() === 'POST' && !published) { published = true; await new Promise((r) => setTimeout(r, 3000)); }
      await route.continue().catch(() => {});
    });
    await page.evaluate(() => document.getElementById('draft-publish-btn').click());
    await waitFor('Publish on its way', async () => published || 'not sent');
    await page.evaluate((sel) => document.querySelector(sel).click(), pageRow('workspace', 'remove'));
    await waitFor('the removed picture deleted once Publish lands', async () => (await served()) === 404 || 'still served', 15000);
    await waitFor('the live theme drops the removed picture', async () => !(await savedState(admin))._hiddenBackgrounds?.pages?.workspace || 'still shows it');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await deletePagePictures(admin);
  }
});

test('a reset in Draft keeps the uploaded pictures until Publish, and Undo says what it can\'t bring back', async ({ admin }) => {
  const png = Buffer.from(PNG_1PX, 'base64');
  const put = async (where) => {
    const res = await fetch(BASE + ROUTE + where, { method: 'POST', headers: { Authorization: 'Bearer ' + admin, 'Content-Type': 'image/png' }, body: png });
    if (res.status !== 200) throw new Error('could not upload to ' + where + ': ' + res.status);
    return (await res.json()).url;
  };
  // Reading the page picture needs a sign-in
  const served = async (url) => (await fetch(BASE + url, { headers: { Authorization: 'Bearer ' + admin } })).status;
  const pictures = async () => {
    const auth = await put('/auth-background');
    const pages = await put('/page-background?page=workspace');
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { auth: { url: auth, share: 60 }, pages: { workspace: { source: 'url', url: pages, share: 60 } } }));
    return [auth, pages];
  };
  const resetMode = (page) => page.evaluate(() => {
    document.getElementById('reset-mode-btn').click();
    document.getElementById('confirm-reset-btn').click();
  });
  try {
    const [auth, pages] = await pictures();
    const draft = await openDesigner(admin);
    const writes = [];
    draft.on('request', (r) => { if (r.method() !== 'GET' && /-background/.test(r.url())) writes.push(r.method() + ' ' + new URL(r.url()).pathname); });
    await draft.evaluate(() => document.getElementById('draft-switch').click());
    await resetMode(draft);
    await draft.waitForSelector(pageRow('notes', 'file'), { state: 'attached', timeout: WAIT_MS });
    await draft.setInputFiles(pageRow('notes', 'file'), { name: 'new.png', mimeType: 'image/png', buffer: png });
    await new Promise((r) => setTimeout(r, 1000));
    if (writes.length) throw new Error('Draft changed the pictures on the server: ' + writes.join(', '));
    if (await served(auth) !== 200 || await served(pages) !== 200) throw new Error('a picture the published theme uses went away in Draft');
    // A reload keeps the draft, and Publish still deletes what it dropped
    await draft.reload();
    await draft.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    if (!await draft.$eval('#draft-publish-btn', (b) => b.classList.contains('visible'))) throw new Error('the reload left Draft');
    if (writes.length) throw new Error('the reloaded draft changed the pictures on the server: ' + writes.join(', '));
    await draft.evaluate(() => document.getElementById('draft-publish-btn').click());
    await waitFor('Publish deletes the pictures the reset dropped',
      async () => ((await served(auth)) === 404 && (await served(pages)) === 404) || writes);
    if (draft.errors.length) throw new Error('page errors: ' + draft.errors.join(' | '));

    // Live: the reset deletes them at once, and Undo says so
    const [liveAuth] = await pictures();
    const live = await openDesigner(admin);
    await resetMode(live);
    await waitFor('Live Reset Mode deletes the picture', async () => (await served(liveAuth)) === 404 || 'still served');
    await live.evaluate(() => document.getElementById('undo-btn').click());
    const toast = await live.$eval('#action-toast', (t) => t.innerText);
    if (!/Backgrounds/.test(toast) || !/can.t come back/.test(toast)) throw new Error('Undo after the reset said: ' + JSON.stringify(toast));
    if (live.errors.length) throw new Error('page errors: ' + live.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await fetch(BASE + ROUTE + '/auth-background', { method: 'DELETE', headers: { Authorization: 'Bearer ' + admin } });
    await deletePagePictures(admin);
  }
});

// ── The theme format (schemas/theme-format.md) ──
// A theme file goes through the Studio and the designer, and each must read
// it the way the other wrote it.

const REPO_ROOT = path.join(__dirname, '..', '..');
const RAW = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/';
const FIXTURES = 'tests/theme-format/fixtures';

// The site in docs/, on a free local port
function serveSite() {
  const http = require('http');
  const docs = path.join(REPO_ROOT, 'docs');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    let file = path.join(docs, path.normalize(decodeURIComponent(new URL(req.url, BASE).pathname)));
    if (file.endsWith(path.sep)) file = path.join(file, 'index.html');
    if (!file.startsWith(docs + path.sep) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// The Studio reads presets from this repository on GitHub: it gets this
// checkout's copies instead, fixtures included
async function openStudio() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.route(RAW + '**', (route) => {
    const file = path.join(REPO_ROOT, path.normalize(route.request().url().slice(RAW.length).split('?')[0]));
    if (!file.startsWith(REPO_ROOT + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
    return route.fulfill({ status: 200, body: fs.readFileSync(file), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  return page;
}

async function download(page, start, what) {
  const [file] = await Promise.all([
    page.waitForEvent('download', { timeout: WAIT_MS }).catch(() => { throw new Error('no download of ' + what); }),
    start(),
  ]);
  return JSON.parse(fs.readFileSync(await file.path(), 'utf8'));
}

// What the Studio's Download button gives for each address (#preset=,
// #theme=, #gradient= or #fx=)
async function studioDownloads(site, hashes) {
  const page = await openStudio();
  const out = [];
  for (const [i, hash] of hashes.entries()) {
    // A new query each time, so the page loads again rather than only its hash changing
    await page.goto(`${site}/studio/?n=${i}#${hash}`);
    await page.waitForFunction(() => {
      const note = document.getElementById('preset-note');
      return document.getElementById('preset').options.length > 1 &&
        (note.classList.contains('hidden') || /^(Started from|Previewing)/.test(note.textContent));
    }, null, { timeout: WAIT_MS });
    // Gradients and scripts apply after the preset
    await new Promise((r) => setTimeout(r, 300));
    // A theme started from nothing is named after what built it
    if (!/^(preset|theme)=/.test(hash)) await page.fill('#name', 'Built from ' + hash);
    out.push(await download(page, () => page.evaluate(() => document.getElementById('download').click()), 'the Studio\'s #' + hash));
  }
  if (page.errors.length) throw new Error('Studio page errors: ' + page.errors.join(' | '));
  return out;
}

// Drops the themes on the designer, the way a person drops downloaded files,
// and exports each one from its gallery
async function throughDesigner(admin, themes) {
  // An empty gallery, so none is skipped as a duplicate
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
  const page = await openDesigner(admin);
  // The Canvas FX question before a theme with a script is applied, asked in
  // the designer's own dialog
  await page.evaluate(() => {
    const modal = document.getElementById('ask-modal');
    new MutationObserver(() => {
      if (modal.style.display === 'flex') document.getElementById('ask-modal-confirm-btn').click();
    }).observe(modal, { attributes: true, attributeFilter: ['style'] });
  });
  await page.evaluate((files) => {
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(new File([f.text], f.name, { type: 'application/json' })));
    window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  }, themes.map((t, i) => ({ name: `theme-${i}.json`, text: JSON.stringify(t) })));
  const count = () => page.evaluate(() => Number(document.getElementById('library-count').textContent) || 0);
  await waitFor('themes in the gallery', async () => (await count()) === themes.length || `${await count()} of ${themes.length}`);
  // Each export as the file it would download: Chrome stops a page's
  // downloads after the first ten in a row
  await page.evaluate(() => {
    const make = URL.createObjectURL;
    URL.createObjectURL = (blob) => { window.__tdpBlob = blob; return make.call(URL, blob); };
  });
  const out = [];
  for (let i = 0; i < themes.length; i++) {
    const text = await page.evaluate(async (n) => {
      window.__tdpBlob = null;
      document.querySelector(`#snapshot-list .preset-btn[data-index="${n}"] .export-snapshot`).click();
      return window.__tdpBlob ? window.__tdpBlob.text() : null;
    }, i);
    if (!text) throw new Error('no export of gallery theme ' + i);
    out.push(JSON.parse(text));
  }
  if (page.errors.length) throw new Error('designer page errors: ' + page.errors.join(' | '));
  // Closed, so it can't save its gallery over the next round's
  await page.context().close();
  return out;
}

// Paths where two values differ. null and false read the same for a switch
// (older builds wrote null), and key order doesn't matter.
function differences(a, b, at = '', out = []) {
  if (out.length >= 8) return out;
  if ((a === null || a === false) && (b === null || b === false)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => differences(a[k], b[k], at + '.' + k, out));
  } else if (a !== b) {
    out.push(`${at || '(root)'}: ${JSON.stringify(a)?.slice(0, 60)} vs ${JSON.stringify(b)?.slice(0, 60)}`);
  }
  return out;
}

const META = ['name', 'description', 'author', 'version', 'targetVersion', 'repositoryUrl', 'updateUrl'];
const metaOf = (t) => Object.fromEntries(META.map((k) => [k, t[k] || '']));
const modesOf = (t) => Object.fromEntries(MODES.map((m) => [m, t[m]]));

test('a theme with its palettes under oklch and its locks in a list comes in with its colors, from a file and out of an old gallery', async ({ admin }) => {
  const old = (name) => ({ name, version: '1.0.0', dark: { oklch: { hue: 200, chroma: 40, lightness: 12 }, locks: ['900'], variables: {} }, light: { oklch: { hue: 210, chroma: 22, lightness: 90 }, locks: [] } });
  try {
    await saveTheme(admin, markerTheme('instance'));
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [old('Old Gallery')] }) }, admin);
    const page = await openWatchedDesigner(admin);
    const inUse = (what) => waitFor(what, async () => {
      const state = await savedState(admin), got = ['dark', 'light'].map((m) => [state[m].h, state[m].c, state[m].l].join(' ')).join(', ');
      return got === '200 40 12, 210 22 90' || got;
    });
    await applyGalleryTheme(page, 'Old Gallery');
    await inUse('the colors of the theme from the gallery');
    await clickById(page, 'undo-btn');
    await waitFor('the theme from before', async () => (await savedState(admin)).dark.h !== 200);
    await importFiles(page, THEME_FILES, [{ name: 'old.json', text: JSON.stringify(old('Old File')) }]);
    await waitFor('the file in the gallery', async () => (await libraryNames(admin)).includes('Old File') || await libraryNames(admin));
    await answerYes(page);
    await inUse('the colors of the theme from the file');
    const { locks } = (await savedState(admin)).dark;
    if (JSON.stringify(locks) !== '{"900":true}') throw new Error('the locks of the file are ' + JSON.stringify(locks));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a theme file keeps every setting through the Studio and the designer', async ({ admin }) => {
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
  const fixtures = fs.readdirSync(path.join(REPO_ROOT, FIXTURES)).filter((f) => f.endsWith('.json')).map((f) => `${FIXTURES}/${f}`);
  const catalog = read('docs/catalog.json');
  // The Studio opens gallery themes through the catalog, which CI rebuilds
  // after a merge, so a theme added on a branch joins this test then
  const listed = new Set((catalog.themes || []).map((t) => t.file));
  const gallery = fs.readdirSync(path.join(REPO_ROOT, 'themes')).filter((f) => f.endsWith('.json') && listed.has(f));
  const originals = [...fixtures.map(read), ...gallery.map((f) => read('themes/' + f))];
  const built = [
    ...['mesh', 'radial'].map((type) => ({ type, hash: 'gradient=' + catalog.gradients.find((g) => g.type === type).file })),
    // The catalog is rebuilt by CI after a merge, so it can list a script that was just removed
    { hash: 'fx=' + catalog.canvasFx.find((x) => fs.existsSync(path.join(REPO_ROOT, 'canvas-fx', x.file))).file },
  ];
  const hashes = [
    ...fixtures.map((f) => 'theme=' + encodeURIComponent(RAW + f)),
    ...gallery.map((f) => 'preset=' + encodeURIComponent(f)),
    ...built.map((b) => b.hash),
  ];

  const server = await serveSite();
  let fromStudio;
  try {
    fromStudio = await studioDownloads(`http://127.0.0.1:${server.address().port}`, hashes);
  } finally {
    server.close();
  }
  const direct = await throughDesigner(admin, originals);
  const viaStudio = await throughDesigner(admin, fromStudio);
  const again = await throughDesigner(admin, direct);

  const failures = [];
  const check = (label, diffs) => { if (diffs.length) failures.push(`${label}\n          ${diffs.join('\n          ')}`); };
  const byName = (list) => new Map(list.map((t) => [t.name, t]));
  const directByName = byName(direct);
  const viaStudioByName = byName(viaStudio);
  const againByName = byName(again);

  // The designer keeps every value a complete, valid file has, but for where
  // the animation runs: one out of a file starts in the app only
  const inApp = (t) => ({ ...t, ...Object.fromEntries(MODES.map((m) => [m, { ...t[m], canvasShowAuth: false, canvasAuthOnly: false }])) });
  const every = originals[fixtures.findIndex((f) => f.endsWith('every-field.json'))];
  check('the designer changed the every-field fixture', differences(inApp(every), directByName.get(every.name)));

  originals.forEach((t, i) => {
    const d = directByName.get(t.name);
    if (!d) return failures.push(`the designer didn't export ${t.name}`);
    // What the designer wrote, it reads back unchanged
    const a = againByName.get(t.name);
    check(`${t.name}: the designer changed its own export`, a ? differences(d, a) : ['not exported']);
    // The Studio reads a file the way the designer does
    const s = viaStudioByName.get(fromStudio[i].name);
    check(`${t.name}: through the Studio, the designer got different modes`, s ? differences(modesOf(d), modesOf(s)) : ['not exported']);
  });

  // The themes built in the Studio carry what built them
  fromStudio.slice(originals.length).forEach((s, i) => {
    const kind = built[i].hash.split('=')[0];
    const ok = MODES.every((m) => kind === 'fx' ? s[m].canvasEnabled && s[m].canvasScript : s[m].gradientEnabled && s[m].gradientType === built[i].type);
    if (!ok) failures.push(`the Studio's download from #${built[i].hash} doesn't have its ${kind === 'fx' ? 'script' : 'gradient'} in every mode`);
  });

  // The designer keeps every value the Studio wrote, its metadata included
  fromStudio.forEach((s) => {
    const d = viaStudioByName.get(s.name);
    check(`${s.name}: the designer changed the Studio's file`, d ? differences({ ...metaOf(s), ...modesOf(inApp(s)) }, { ...metaOf(d), ...modesOf(d) }) : ['not exported']);
  });

  // Every file either side wrote is valid against the schema
  const Ajv = require('ajv');
  const ajv = new Ajv({ allErrors: true, strict: false });
  require('ajv-formats')(ajv);
  const valid = ajv.compile(read('schemas/theme.schema.json'));
  [...fromStudio, ...direct].forEach((t) => {
    if (!valid(t)) failures.push(`${t.name} doesn't match the schema: ${ajv.errorsText(valid.errors)}`);
  });

  if (failures.length) throw new Error(`${failures.length} problems:\n        ${failures.join('\n        ')}`);
});

test('an animation picked in the Studio runs in the app only, and one that came with a theme stays where that theme has it', async () => {
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
  const catalog = read('docs/catalog.json');
  const fx = catalog.canvasFx.find((x) => fs.existsSync(path.join(REPO_ROOT, 'canvas-fx', x.file))).file;
  const picked = fs.readFileSync(path.join(REPO_ROOT, 'canvas-fx', fx), 'utf8');
  const both = (t) => MODES.every((m) => t[m]?.canvasEnabled && t[m].canvasScript && t[m].canvasScript !== picked && t[m].canvasShowAuth && !t[m].canvasAuthOnly);
  const ownPalettes = (t) => MODES.some((m) => t[m].h !== t.dark.h || t[m].c !== t.dark.c);
  const preset = catalog.themes.map((t) => t.file).find((f) => {
    const theme = fs.existsSync(path.join(REPO_ROOT, 'themes', f)) && read('themes/' + f);
    return theme && both(theme) && ownPalettes(theme);
  });
  const link = (theme) => 's=' + Buffer.from(JSON.stringify({ n: 'Shared', k: 1, m: Object.fromEntries(MODES.map((m) => [m, { h: 20, c: 30, l: 20, f: fx }])), ...theme })).toString('base64url');
  const fresh = Object.fromEntries(MODES.map((m) => [m, PLACES.App])), fromGallery = read('themes/' + preset), every = read(FIXTURES + '/every-field.json');
  // What each starts from, and the modes that get another animation: in a theme
  // whose modes have palettes of their own, only the one that is open, and OLED
  // with Dark: the Studio has no button for it
  const cases = [
    ['a new theme', 'h=200', fresh, []],
    ['one with an animation', 'fx=' + fx, fresh, MODES],
    ['one from a shared link', link({}), fresh, MODES],
    ['one from a shared link that started from a gallery theme', link({ p: preset }), fromGallery, MODES],
    ['a gallery theme with another animation in Dark', `preset=${preset}&fx=${fx}`, fromGallery, ['dark', 'oled']],
    ['a gallery theme as it is', 'preset=' + preset, fromGallery, []],
    ['a file that has it in other places', 'theme=' + encodeURIComponent(RAW + FIXTURES + '/every-field.json'), every, []],
  ];
  const server = await serveSite();
  try {
    const made = await studioDownloads(`http://127.0.0.1:${server.address().port}`, cases.map(([, hash]) => hash));
    const place = ({ canvasShowAuth = true, canvasAuthOnly = false }) => `${canvasShowAuth}, ${canvasAuthOnly}`;
    const wrong = cases.flatMap(([what, , from, changed], i) => MODES.flatMap((m) => {
      const mode = made[i][m], isNew = changed.includes(m);
      if (isNew !== (mode.canvasScript === picked)) return `${what}: ${m} has the wrong script`;
      const want = place(isNew ? PLACES.App : from[m]);
      return place(mode) === want ? [] : `${what}: ${m} has ${place(mode)}, not ${want}`;
    }));
    if (wrong.length) throw new Error(wrong.join('; '));
  } finally {
    server.close();
  }
});

// ── The script that runs on every Open WebUI page: how it takes an update, and what it keeps when one fails ──

const PROXY_PAGE = { contentType: 'text/html', body: '<!DOCTYPE html>\n<html><head><title>Bad Gateway</title></head><body>Bad Gateway</body></html>' };

// Opens Open WebUI as an account, `prepare` setting the page up first, and
// waits until it has read its theme. A page signed in with a cookie reads twice,
// for nobody and then for the account, and a save made before that is done would
// reach it with those reads instead of over the live connection.
async function openThemed(token, prepare) {
  const page = await openPage({ token });
  if (prepare) await prepare(page);
  const reading = new Set();
  let last = Date.now();
  const paths = [...THEME_ASSETS.map((a) => ROUTE + a), ROUTE + '/events/bind', '/api/v1/auths/'];
  page.on('request', (r) => { if (paths.includes(new URL(r.url()).pathname)) { reading.add(r); last = Date.now(); } });
  ['requestfinished', 'requestfailed'].forEach((e) => page.on(e, (r) => { if (reading.delete(r)) last = Date.now(); }));
  page.settled = () => waitFor('the page to finish reading its theme', async () => {
    // In Firefox Playwright now and then misses the end of a request. The page knows it
    if (IN_FIREFOX && reading.size && Date.now() - last > 3000) {
      const ended = await page.evaluate(() => performance.getEntriesByType('resource').filter((entry) => entry.responseEnd).map((entry) => entry.name)).catch(() => []);
      for (const r of reading) if (ended.includes(r.url())) reading.delete(r);
    }
    return (!reading.size && Date.now() - last > 700) || [...reading].map((r) => r.url());
  });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await page.settled();
  return page;
}

// Answers a page's reads of the theme the way a proxy or a restarting server
// would. The test fills in `answers` by path, '/theme.css' for one; a path it
// leaves out reaches the server. `count` says how often each one was answered.
async function answerThemeReads(page) {
  const reads = { answers: {}, count: {} };
  await page.route((url) => THEME_ASSETS.some((a) => url.pathname === ROUTE + a), async (route) => {
    const asset = new URL(route.request().url()).pathname.slice(ROUTE.length);
    const answer = reads.answers[asset];
    if (!answer) return route.continue().catch(() => {});
    await (answer === 'dropped' ? route.abort() : route.fulfill(answer)).catch(() => {});
    reads.count[asset] = (reads.count[asset] || 0) + 1;
  });
  return reads;
}

// Puts a page in the background or brings it back to the front, as switching
// tabs does. Headless Chrome counts every page as visible.
function setVisibility(page, state) {
  return page.evaluate((s) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => s === 'hidden' });
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  }, state);
}

// Notes every value --tdp-vars takes from here on, one that lasts a single frame included
function watchVars(page) {
  return page.evaluate(() => {
    window.__tdpVars = [];
    (function look() {
      const now = getComputedStyle(document.documentElement).getPropertyValue('--tdp-vars').trim();
      if (!window.__tdpVars.includes(now)) window.__tdpVars.push(now);
      requestAnimationFrame(look);
    })();
  });
}

const allParts = (name) => ({ vars: name, structural: name, gradient: name, custom: name });
const settle = (ms) => new Promise((r) => setTimeout(r, ms));

test('an animation that writes into the colors it was given isn\'t told the same ones again', async ({ admin }) => {
  const script = `const page = document.documentElement;
self.onmessage = (e) => { (window.__tdpTold ||= []).push(e.data.type); if (e.data.type === 'init' && e.data.theme) e.data.theme.mine = 1; };`;
  const theme = (name) => markerTheme(name, { canvasEnabled: true, canvasScript: script });
  try {
    await saveTheme(admin, theme('one'));
    const page = await openThemed(admin);
    await page.waitForFunction(() => window.__tdpTold?.includes('init'), null, { timeout: WAIT_MS });
    await saveTheme(admin, theme('two'));  // the same colors and script: a repaint and no more
    await expectParts(page, { vars: 'two' });
    await page.settled();
    const told = (await page.evaluate(() => window.__tdpTold)).filter((type) => type === 'init' || type === 'theme').join();
    if (told !== 'init') throw new Error('it was told ' + told);
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an update of which only the colors or only the animation arrives changes neither', async ({ admin, user }) => {
  // The animation writes its name on <html>, as the CSS does its own. Naming
  // `document` runs the script on the page, where it can.
  const theme = (name) => markerTheme(name, { canvasEnabled: true,
    canvasScript: `document.documentElement.dataset.tdpAnimation = "${name}";\nself.onmessage = function () {};` });
  const shown = (page) => page.evaluate(() => ({
    colors: getComputedStyle(document.documentElement).getPropertyValue('--tdp-structural').trim(),
    animation: document.documentElement.dataset.tdpAnimation || '',
  }));
  const shows = (page, name, label) => waitFor(label, async () => {
    const got = await shown(page);
    return (got.colors === name && got.animation === name) || got;
  });
  const problems = [];
  try {
    await saveTheme(admin, markerTheme('instance'));
    for (const [whose, token, personal] of [['instance', admin, false], ['personal', user, true]]) {
      await saveTheme(token, theme('first'), personal);
      let reads;
      const page = await openThemed(token, async (p) => { reads = await answerThemeReads(p); });
      await shows(page, 'first', `the ${whose} theme`);
      for (const half of ['/state.json', '/theme.css']) {
        const failing = (personal ? '/me' : '') + half;
        reads.answers[failing] = { status: 502, ...PROXY_PAGE };
        await saveTheme(token, theme('next' + half.replace(/\W/g, '-')), personal);
        await waitFor(`${failing} read for the update`, async () => reads.count[failing] > 0 || 'not read');
        // The other half was asked for beside it, and has long arrived
        await settle(500);
        const got = await shown(page);
        if (got.colors !== 'first' || got.animation !== 'first') problems.push(`with ${failing} failing the page shows ${JSON.stringify(got)}`);
        delete reads.answers[failing];
      }
      // With both halves there, the page takes the next update
      await saveTheme(token, theme('last'), personal);
      await shows(page, 'last', `the ${whose} theme's next update`);
    }
  } finally {
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
  if (problems.length) throw new Error(problems.join('; '));
});

test('an error page or a dropped request leaves the theme on the page, and an empty answer or a missing route takes it off', async ({ admin, user }) => {
  const NOTHING_LEARNED = {
    'a proxy\'s 502 page': { status: 502, ...PROXY_PAGE },
    'a 503': { status: 503, body: '' },
    'a 500': { status: 500, contentType: 'application/json', body: '{"detail":"Internal Server Error"}' },
    'a 429': { status: 429, body: 'Too Many Requests' },
    'a 401': { status: 401, contentType: 'application/json', body: '{"detail":"Not authenticated"}' },
    'a proxy\'s 403 page': { status: 403, ...PROXY_PAGE },
    'a dropped request': 'dropped',
    'a proxy\'s sign-in page with status 200': { status: 200, ...PROXY_PAGE },
  };
  const NO_THEME = {
    'a 404': { status: 404, contentType: 'application/json', body: '{"detail":"Not Found"}' },
    'a 410': { status: 410, body: '' },
    'a 204': { status: 204 },
    'an empty 200': { status: 200, contentType: 'text/css', body: '' },
  };
  const problems = [];
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveTheme(user, markerTheme('mine'), true);
    const pages = [
      // structural and gradient only: Open WebUI's custom.css has the instance
      // theme's colors and custom CSS too, and the server still holds a theme
      { whose: 'the instance theme', token: admin, prefix: '', kept: allParts('instance'), gone: { structural: '', gradient: '' } },
      // Without a personal theme, the page shows the instance theme
      { whose: 'a personal theme', token: user, prefix: '/me', kept: allParts('mine'), gone: allParts('instance') },
    ];
    for (const p of pages) {
      p.page = await openThemed(p.token, async (page) => { p.reads = await answerThemeReads(page); });
      await expectParts(p.page, p.kept, p.whose);
    }
    // Every read of the theme gets the same answer, as from behind a proxy.
    // Coming back to the front is what makes the page read it.
    const readAgain = async (p, answer) => {
      p.reads.answers = answer ? { [p.prefix + '/theme.css']: answer, [p.prefix + '/state.json']: answer } : {};
      p.reads.count = {};
      await setVisibility(p.page, 'visible');
      if (answer) await waitFor('the page reading its theme', async () => Object.keys(p.reads.count).length === 2 || p.reads.count);
    };
    for (const p of pages) {
      for (const [what, answer] of Object.entries(NOTHING_LEARNED)) {
        await readAgain(p, answer);
        await settle(300);
        const got = await readParts(p.page);
        if (JSON.stringify(got) !== JSON.stringify(p.kept)) {
          problems.push(`${what} left ${JSON.stringify(got)} of ${p.whose}`);
          await readAgain(p, null);
          await expectParts(p.page, p.kept, `${p.whose} back after ${what}`);
        }
      }
      for (const [what, answer] of Object.entries(NO_THEME)) {
        await readAgain(p, answer);
        await expectParts(p.page, p.gone, `${p.whose} gone after ${what}`);
        await readAgain(p, null);
        await expectParts(p.page, p.kept, `${p.whose} back after ${what}`);
      }
    }
  } finally {
    await removePersonalTheme(user);
  }
  if (problems.length) throw new Error(problems.join('; '));
});

test('a theme another tab stores ten times over is read once, and never by a designer', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  // Three tabs of one browser. The designer first: it saves the theme it opens with.
  const designer = await openDesigner(admin);
  const app = await designer.context().newPage();
  const other = await designer.context().newPage();
  const reads = { app: {}, designer: {} };
  let last = Date.now();
  const count = (page, into) => page.on('request', (r) => {
    const asset = THEME_ASSETS.find((a) => new URL(r.url()).pathname === ROUTE + a);
    if (!asset) return;
    into[asset] = (into[asset] || 0) + 1;
    last = Date.now();
  });
  count(app, reads.app);
  count(designer, reads.designer);
  await app.goto(BASE + '/');
  await loaderReady(app);
  await waitFor('the theme on the page', async () => !!(await app.$('#owui-dev-live-theme')) || 'missing');
  // Any page of the same address shares its storage. This one runs none of our code.
  await other.goto(BASE + '/health');
  await waitFor('the page to finish reading its theme', async () => Date.now() - last > 1500 || 'still reading');
  [reads.app, reads.designer].forEach((r) => Object.keys(r).forEach((k) => delete r[k]));
  // What a slider dragged in a designer writes: the state and the CSS, over and over
  await other.evaluate(async () => {
    const state = JSON.parse(localStorage.getItem('owui_dev_theme_v1') || '{}');
    const css = localStorage.getItem('owui_dev_theme_v1_css') || '';
    for (let i = 0; i < 10; i++) {
      localStorage.setItem('owui_dev_theme_v1', JSON.stringify({ ...state, dark: { ...state.dark, h: i } }));
      localStorage.setItem('owui_dev_theme_v1_css', css + '\n/* ' + i + ' */');
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  await waitFor('the page reading the theme', async () => reads.app['/theme.css'] > 0 || 'not read');
  await settle(1500);
  const problems = [];
  if (Object.values(reads.app).some((n) => n !== 1)) problems.push('the page read ' + JSON.stringify(reads.app));
  if (Object.keys(reads.designer).length) problems.push('the designer read ' + JSON.stringify(reads.designer));
  // The designer saved its own version of the theme as it opened
  await saveTheme(admin, markerTheme('instance'));
  if (problems.length) throw new Error(problems.join('; '));
});

test('a Global Reset, and turning the function off, take the palette off an open page', async ({ admin }) => {
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  let off = false;
  const problems = [];
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openThemed(admin);
    const ways = {
      'a Global Reset': () => api('POST', ROUTE, { reset: true }, admin),
      'turning the function off': async () => { await toggle(); off = true; },
    };
    for (const [what, remove] of Object.entries(ways)) {
      await saveTheme(admin, markerTheme('instance'));
      // A load each time: Open WebUI's custom.css, read as the page loads,
      // brings the palette and the custom CSS a second time
      await page.goto(BASE + '/');
      await loaderReady(page);
      await page.settled();
      await expectParts(page, allParts('instance'), 'the theme before ' + what);
      await page.evaluate(() => { window.__tdpSamePage = true; });
      await remove();
      await expectParts(page, allParts(''), 'the theme after ' + what).catch((e) => problems.push(e.message));
      if (!(await page.evaluate(() => window.__tdpSamePage === true))) throw new Error('the page reloaded');
    }
  } finally {
    if (off) await toggle();
    await saveTheme(admin, markerTheme('instance'));
  }
  if (problems.length) throw new Error(problems.join('; '));
});

// Notes in every frame, from the first on, which theme's colors a page has
async function watchColors(page) {
  await page.addInitScript(() => {
    window.__tdpColors = [];
    const look = () => {
      requestAnimationFrame(look);
      if (!document.documentElement) return;
      const now = getComputedStyle(document.documentElement).getPropertyValue('--tdp-vars').trim();
      if (now !== window.__tdpColors.at(-1)) window.__tdpColors.push(now);
    };
    look();
  });
}

test('a page of someone with their own theme never has the instance theme\'s colors, however late the script comes', async ({ admin, user }) => {
  const colorsFor = async (page) => {
    const [theirs] = await page.context().cookies(BASE + '/static/custom.css').then((all) => all.filter((c) => c.name === 'owui_tdp_own_theme'));
    return theirs || null;
  };
  const sheet = async (cookie, referer) => {
    const res = await fetch(BASE + '/static/custom.css', { headers: { ...(cookie && { Cookie: 'owui_tdp_own_theme=' + cookie }), ...(referer && { Referer: BASE + referer }) } });
    return (await res.text()).match(/--tdp-vars: (\w+)/)?.[1];
  };
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveTheme(user, markerTheme('mine'), true);
    const page = await openThemed(user, watchColors);
    await expectParts(page, allParts('mine'), 'the user\'s own theme');
    // A server or a line that is busy: Open WebUI is on screen before our script
    await page.route('**/static/loader.js', async (route) => { await settle(1200); await route.continue().catch(() => {}); });
    for (const path of ['/', '/workspace', '/']) {
      await page.goto(BASE + path);
      await loaderReady(page);
      await expectParts(page, allParts('mine'), 'the user\'s own theme on ' + path);
      const seen = await page.evaluate(() => window.__tdpColors);
      if (seen.includes('instance')) throw new Error(`${path} had the colors of: ${seen.map((name) => name || 'none').join(', then ')}`);
      if (seen.at(-1) !== 'mine') throw new Error(`${path} ended with ${seen.at(-1)}`);
    }
    // Once its own style has all of it, the page keeps no second, older copy
    const blocks = await page.evaluate(() => [...document.querySelector('link[href^="/static/custom.css"]').sheet.cssRules].filter((rule) => rule.conditionText?.includes('--tdp-')).length);
    if (blocks) throw new Error('the page\'s custom.css still has the first colors');

    const cookie = await colorsFor(page);
    if (!cookie?.httpOnly || cookie.path !== '/static') throw new Error('the cookie isn\'t kept from scripts and other requests: ' + JSON.stringify(cookie));
    // Only this server's signature opens a user's colors
    const [id, signature] = [cookie.value.slice(0, cookie.value.lastIndexOf('.')), cookie.value.split('.').pop()];
    const answers = {
      'the user\'s own cookie': [await sheet(cookie.value), 'mine'],
      'no cookie': [await sheet(), 'instance'],
      'the user\'s id alone': [await sheet(id), 'instance'],
      'a wrong signature': [await sheet(`${id}.${signature.replace(/^./, (c) => c === 'A' ? 'B' : 'A')}`), 'instance'],
      'another id with that signature': [await sheet(`${id.replace(/^./, (c) => c === 'a' ? 'b' : 'a')}.${signature}`), 'instance'],
      'letters no signature has': [await sheet(`${id}.%C3%A9`), 'instance'],
      'a sign-in page after signing out': [await sheet(cookie.value, '/auth?state=logout'), 'instance'],
    };
    const wrong = Object.entries(answers).filter(([, [got, wanted]]) => got !== wanted).map(([what, [got]]) => `${what} got ${got}`);
    if (wrong.length) throw new Error(wrong.join('; '));

    await setValves(admin, { allow_personal_themes: false });
    await waitFor('the instance\'s colors once Allow Personal Themes is off', async () => await sheet(cookie.value) === 'instance' || 'the user\'s own', 5000);
    await setValves(admin, {});
    await waitFor('the user\'s own colors once it is on again', async () => await sheet(cookie.value) === 'mine' || 'the instance\'s', 5000);
    // Without a theme of their own again, the browser stops asking for one
    await removePersonalTheme(user);
    await waitFor('the instance theme after the own one is gone', async () => (await readParts(page)).vars === 'instance' || readParts(page));
    await waitFor('the cookie gone', async () => await colorsFor(page) === null || 'still there');
    if (await sheet(cookie.value) !== 'instance') throw new Error('a cookie of someone without a theme got no colors');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await setValves(admin, {});
    await removePersonalTheme(user);
  }
});

test('a theme picked in Settings goes onto the page around it and other tabs in one step, animation included', async ({ admin }) => {
  const entry = (name, h) => ({ name, ...Object.fromEntries(MODES.map((mode) => [mode, { h, c: 30, l: 20, paletteEnabled: true, autoScope: false,
    canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${name} */ };`, customCssEnabled: true, customCSS: `html { --tdp-picked: ${name}; }` }])) });
  // In every frame: whose custom CSS, whose animation, and the palette
  const watch = () => {
    const animation = () => document.getElementById('owui-theme-canvas-bg') && /\/\* (\w+) \*\//.exec(window.__owuiCanvasScript)?.[1];
    window.__tdpSteps = [];
    const look = () => {
      const style = getComputedStyle(document.documentElement), now = [style.getPropertyValue('--tdp-picked').trim(), animation(), style.getPropertyValue('--app-base-900').trim()].join(' / ');
      if (now !== window.__tdpSteps.at(-1)) window.__tdpSteps.push(now);
      requestAnimationFrame(look);
    };
    look();
  };
  try {
    await saveTheme(admin, markerTheme('instance'));
    await setValves(admin, { auto_sync: true });  // or a click asks for the modes first
    await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry('Ember', 40), entry('Reef', 200)] }) }, admin);
    const page = await openThemed(admin);
    await openSettings(page);
    await page.click('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]', { timeout: WAIT_MS });
    const inSettings = () => page.frames().find((f) => f.url().includes(ROUTE + '?embed=settings'));
    await waitFor('the designer in Settings', async () => !!inSettings() || 'not there');
    const designer = inSettings(), other = await page.context().newPage();
    await designer.waitForSelector('#snapshot-list .preset-btn', { timeout: WAIT_MS });
    await other.goto(BASE + '/');
    await loaderReady(other);
    await page.bringToFront();
    await settle(2500);  // the designer saves the theme it opened with
    // With Redis pages wait up to two seconds before they read a saved theme
    for (const p of [page, other]) {
      await p.route((u) => u.pathname.startsWith(ROUTE) && /\/(theme\.css|state\.json)$/.test(u.pathname), async (route) => { await settle(1500); await route.continue().catch(() => {}); });
      await p.evaluate(watch);
    }
    await designer.evaluate(watch);
    for (const name of ['Ember', 'Reef', 'Ember']) {
      const from = await Promise.all([page, other, designer].map((p) => p.evaluate(() => window.__tdpSteps.length)));
      await designer.locator('#snapshot-list .preset-btn', { hasText: name }).first().click();
      await settle(3000);
      const [around, tab, own] = await Promise.all([page, other, designer].map((p, i) => p.evaluate((n) => window.__tdpSteps.slice(n), from[i])));
      for (const [where, steps] of [['the page around the designer', around], ['another tab', tab]]) {
        if (steps.length !== 1 || !steps[0].startsWith(`${name} / ${name} / `)) throw new Error(`${name} came to ${where} as: ${steps.join('  then  ') || 'nothing'}`);
      }
      // Its own would start over the page's, which shows through it
      const started = own.filter((step) => step.split(' / ')[1]);
      if (started.length) throw new Error(`the designer ran an animation of its own for ${name}: ${own.join('  then  ')}`);
    }
    for (const p of [page, other]) if (p.errors?.length) throw new Error('page errors: ' + p.errors.join(' | '));
  } finally {
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('in Settings no other theme shows through a designer: not the admin\'s own under the instance\'s, nor the saved one under a draft', async ({ admin }) => {
  const theme = (kind) => markerTheme(kind, { canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${kind} */ };` });
  await saveTheme(admin, theme('instance'));
  await saveTheme(admin, theme('personal'), true);
  try {
    const page = await openThemed(admin);
    await openSettings(page);
    const open = (key) => page.click(`#settings-tabs-container .tdp-settings-tab[data-tdp-key="${key}"]`, { timeout: WAIT_MS });
    const designer = (key) => page.frames().find((f) => f.url().includes(ROUTE + '?embed=settings') && f.url().includes('scope=me') === (key === 'personal'));
    // Whether the page behind shows, and whose animation runs in the designer and around it
    const seen = (key) => {
      const whose = (w) => /\/\* (\w+) \*\//.exec(w.__owuiCanvasScript)?.[1] || 'none';
      return designer(key)?.evaluate((text) => {
        const animation = new Function('return ' + text)();
        const clear = [document.documentElement, document.body].every((el) => getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)');
        return `${clear ? 'clear' : 'solid'}, ${animation(window)} in ${animation(window.parent)}`;
      }, whose.toString()).catch((error) => error.message) ?? 'no designer yet';
    };
    const expect = (what, key, wanted) => waitFor(what, async () => { const now = await seen(key); return now === wanted || now; });
    await open('admin');
    await expect('the instance\'s designer around which the admin\'s own theme shows', 'admin', 'solid, instance in personal');
    await open('personal');
    await expect('the designer of the theme around it', 'personal', 'clear, none in personal');
    // Hidden meanwhile, the other one hears that both have the same theme now
    await designer('personal').click('#tdp-use-instance-btn');
    await answerAsk(designer('personal'));
    await expect('the user\'s own designer once they have no theme', 'personal', 'clear, none in instance');
    await open('admin');
    await expect('the instance\'s designer in the instance theme', 'admin', 'clear, none in instance');
    await designer('admin').click('#draft-switch');
    await expect('a draft', 'admin', 'solid, instance in instance');
    await designer('admin').click('#draft-publish-btn');
    await expect('the draft once it is published', 'admin', 'clear, none in instance');
    if (page.errors?.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await removePersonalTheme(admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a gradient of any type at Strength 0 leaves every color as it is without one, and a weak one hardly touches the sidebar', async ({ admin }) => {
  try {
    await saveTheme(admin, themeWithModes({ dark: { h: 258, c: 36, l: 17, gradientType: 'linear', gradientIntensity: 0,
      gradientStops: [{ color: '#1a0a2e', position: 0 }, { color: '#6b3fa0', position: 100 }], gradientMeshBgColor: '#006ee0' } }));
    const page = await openThemed(admin), chat = await page.context().newPage();
    await openSettings(page);
    await page.click('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]', { timeout: WAIT_MS });
    const inSettings = () => page.frames().find((f) => f.url().includes(ROUTE + '?embed=settings'));
    await waitFor('the designer in Settings', async () => !!inSettings() || 'not there');
    const designer = inSettings();
    await designer.click('#tab-btn-bg');
    await chat.goto(BASE + '/');
    await loaderReady(chat);
    await chat.waitForSelector('#message-input-container', { timeout: WAIT_MS });
    await settle(2500);  // the designer saves the theme it opened with
    // Closed, it is a rail that stays clear
    if (!await chat.$('#sidebar:not(.h-full)')) {
      await chat.bringToFront();
      await chat.keyboard.press('Control+Shift+KeyS');
      await chat.waitForSelector('#sidebar:not(.h-full)', { timeout: WAIT_MS });
      await settle(1000);
    }
    // What every element of a page is painted with
    const paint = () => [...document.querySelectorAll('body, body *')].filter((el) => el.checkVisibility() && !el.closest('[id^="owui-"], .tdp-settings-tab, .tippy-box')).map((el) => {
      const { backgroundColor, backgroundImage, backdropFilter } = getComputedStyle(el);
      return `${el.tagName}#${el.id}: ${backgroundColor} ${backgroundImage} ${backdropFilter}`;
    });
    const frame = () => ['body', '#theme-designer-container', '.tabs', '#tab-bg .control-group'].map((s) => `${s}: ${getComputedStyle(document.querySelector(s)).background}`);
    // Its color on the page's, [r, g, b]
    const list = (selector) => {
      const paper = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
      for (const el of [document.body, document.querySelector(selector)]) { paper.fillStyle = getComputedStyle(el).backgroundColor; paper.fillRect(0, 0, 1, 1); }
      return [...paper.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const places = [['the chat', chat, paint], ['Settings', page, paint], ['the designer', designer, frame]];
    const lists = [['the sidebar', chat, '#sidebar'], ['the list of Settings', page, '#settings-tabs-container']];
    const plain = await Promise.all(places.map(([, where, look]) => where.evaluate(look)));
    const own = await Promise.all(lists.map(([, where, selector]) => where.evaluate(list, selector)));
    const same = (what) => Promise.all(places.map(([name, where, look], i) => waitFor(`${name} with ${what}`, async () => {
      const now = await where.evaluate(look), at = now.findIndex((line, k) => line !== plain[i][k]);
      return (at === -1 && now.length === plain[i].length) || `${now[at]}, not ${plain[i][at]}`;
    })));
    const strength = (value) => designer.$eval('#sl-gradient-intensity', (e, v) => { e.value = v; for (const type of ['input', 'change']) e.dispatchEvent(new Event(type, { bubbles: true })); }, value);
    const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    await designer.evaluate(() => document.getElementById('toggle-gradient-bg').click());
    for (const type of ['linear', 'radial', 'mesh']) {
      await designer.click(`[data-gtype="${type}"]`);
      await settle(1200);
      await same(`a ${type} gradient at Strength 0`);
      await strength(5);
      for (const [i, [name, where, selector]] of lists.entries()) {
        await waitFor(`${name} over a ${type} gradient at Strength 5`, async () => {
          const blurred = await where.$eval(selector, (el) => getComputedStyle(el).backdropFilter !== 'none'), now = await where.evaluate(list, selector);
          return (blurred && far(now, own[i]) <= 8) || `${now} ${blurred ? 'with' : 'without'} the blur, its own is ${own[i]}`;
        });
      }
      await strength(100);
      await waitFor(`the sidebar over a ${type} gradient at Strength 100`, async () => { const now = await chat.evaluate(list, '#sidebar'); return far(now, own[0]) > 8 || `still ${now}`; });
      await strength(0);
      await same(`a ${type} gradient back at Strength 0`);
    }
    for (const p of [page, chat]) if (p.errors?.length) throw new Error('page errors: ' + p.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a Themes tab in Settings shows its designer at its full size at once, and nothing in it changes its size slowly', async ({ admin }) => {
  const entry = (name, h) => ({ name, ...Object.fromEntries(MODES.map((mode) => [mode, { h, c: 30, l: 20, paletteEnabled: true }])) });
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [entry('Ember', 40), entry('Reef', 200)] }) }, admin);
  const page = await openThemed(admin);
  await openSettings(page);
  for (const key of ['personal', 'admin']) {
    const tab = `#settings-tabs-container .tdp-settings-tab[data-tdp-key="${key}"]`;
    await page.click(tab, { timeout: WAIT_MS });
    await waitFor(`the ${key} designer`, async () => await page.evaluate((k) =>
      Boolean(document.querySelector(`.tdp-settings-panel[data-tdp-key="${k}"] iframe`)?.contentDocument?.querySelector('#theme-designer-container .tab')?.offsetWidth), key) || 'not there');
    await settle(2500);  // it saves the theme it opened with
    // Hidden, a frame has no width, and its page is laid out as on a phone. Firefox
    // animates from there to the full size. Chrome does so from a narrow frame only
    const grown = await page.evaluate(async (k) => {
      const frame = document.querySelector(`.tdp-settings-panel[data-tdp-key="${k}"] iframe`), inside = frame.contentDocument;
      frame.style.cssText = 'flex: none; width: 380px; height: 600px';
      await new Promise((resolve) => { setTimeout(resolve, 600); });
      const all = [...inside.querySelectorAll('#theme-designer-container *')].filter((el) => !el.closest('.action-toast, canvas'));
      const sizes = () => all.map((el) => { const { width, height } = el.getBoundingClientRect(); return `${getComputedStyle(el).fontSize} ${Math.round(width)} x ${Math.round(height)}`; });
      const narrow = sizes();
      frame.style.cssText = '';
      const frames = [], end = performance.now() + 700;
      while (performance.now() < end) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        frames.push(sizes());
      }
      const last = frames.at(-1), name = (i) => `${all[i].tagName.toLowerCase()}.${String(all[i].getAttribute('class')).split(' ')[0]}`;
      if (!last.some((size, i) => size !== narrow[i])) return ['nothing differs from the narrow designer, so this proves nothing'];
      return [...new Set(last.flatMap((size, i) => frames[0][i] === size ? [] : [`${name(i)} from ${frames[0][i]} to ${size}`]))];
    }, key);
    if (grown.length) throw new Error(`the ${key} designer grew: ${grown.length} elements, ${grown.slice(0, 4).join('; ')}`);
    const slow = await page.evaluate((k) => {
      const view = document.querySelector(`.tdp-settings-panel[data-tdp-key="${k}"] iframe`).contentWindow;
      return [...new Set([...view.document.querySelectorAll('body *')].filter((el) => {
        const { transitionProperty, transitionDuration } = view.getComputedStyle(el);
        return /\ball\b/.test(transitionProperty) && /[1-9]/.test(transitionDuration);
      }).map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute('class')).split(' ')[0]}`))];
    }, key);
    if (slow.length) throw new Error('these animate whatever changes, sizes too: ' + slow.join(', '));
  }
});

test('installed after an older copy with another id was deleted, the designer that opens is the new one', async ({ admin }) => {
  const content = fs.readFileSync(FUNCTION_FILE, 'utf8'), id = 'theme_designer_older';
  // Copies up to 1.28.9 left no mark on their routes
  const older = content.replace('OURS = "_theme_designer_pro"', 'OURS = "_before_there_was_a_mark"').replace(/^VERSION = ".*"$/m, 'VERSION = "1.0.99"');
  if (older.split('VERSION = "1.0.99"').length !== 2 || !older.includes('_before_there_was_a_mark')) throw new Error('the older copy isn\'t one');
  const versionServed = async () => /v?1\.0\.99/.test(await (await fetch(BASE + ROUTE, { headers: { Authorization: 'Bearer ' + admin } })).text()) ? 'older' : 'new';
  try {
    const made = await api('POST', '/api/v1/functions/create', { id, name: 'Older', content: older, meta: { description: 'End-to-end tests' } }, admin);
    if (made.status !== 200) throw new Error('Could not install the older copy: ' + JSON.stringify(made.json));
    await api('POST', `/api/v1/functions/id/${id}/toggle`, undefined, admin);
    await waitFor('the older copy\'s designer', async () => await versionServed() === 'older' || 'the new one');
    await api('DELETE', `/api/v1/functions/id/${id}/delete`, undefined, admin);
    await saveCode(admin, content);
    await waitFor('the new designer', async () => await versionServed() === 'new' || 'the deleted one still answers', 5000);
  } finally {
    await api('DELETE', `/api/v1/functions/id/${id}/delete`, undefined, admin);
    await saveCode(admin, content);
  }
});

test('with no theme, a page reads Open WebUI\'s custom.css once, however often it comes to the front', async ({ admin }) => {
  await api('POST', ROUTE, { reset: true }, admin);
  try {
    let sheets = 0, themes = 0;
    const page = await openThemed(admin, (p) => {
      p.on('request', (r) => { if (new URL(r.url()).pathname === '/static/custom.css') sheets++; });
      p.on('requestfinished', (r) => { if (r.url().endsWith(ROUTE + '/theme.css')) themes++; });
    });
    if (!themes) throw new Error('the page never asked for a theme');
    for (let i = 0; i < 3; i++) {
      const before = themes;
      await setVisibility(page, 'visible');
      await waitFor('the page asking for a theme again', async () => themes > before || 'not asked');
    }
    await settle(500);
    if (sheets !== 1) throw new Error(`custom.css was read ${sheets} times`);
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a page whose stream gets an HTTP error opens a new one, waiting longer each time, and shows the theme saved meanwhile', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  // The stream opens and ends, as when Open WebUI stops. The proxy then answers
  // twice in its place, and the fourth request waits for the save below.
  const asked = [];
  let release;
  const saved = new Promise((r) => { release = r; });
  const page = await openThemed(admin, async (p) => {
    // The waits are partly random. For our own script the random part is the
    // smallest, so two waits compare.
    await p.addInitScript(() => {
      const random = Math.random;
      Math.random = () => (/\/static\/loader\.js/.test(new Error().stack || '') ? 0 : random());
    });
    await p.route((url) => url.pathname === ROUTE + '/events', async (route) => {
      asked.push(Date.now());
      if (asked.length === 1) return route.fulfill({ status: 200, contentType: 'text/event-stream', body: 'retry: 100\n\nevent: hello\ndata: {"spread": 0}\n\n' }).catch(() => {});
      if (asked.length <= 3) return route.fulfill({ status: 502, ...PROXY_PAGE }).catch(() => {});
      await saved;
      await route.continue().catch(() => {});
    });
  });
  await expectParts(page, allParts('instance'));
  await saveTheme(admin, markerTheme('meanwhile'));
  release();
  await waitFor('a new stream after each 502', async () => asked.length >= 4 || `${asked.length} requests`, 30000);
  await expectParts(page, allParts('meanwhile'), 'the theme saved while the stream was down');
  const waits = [asked[2] - asked[1], asked[3] - asked[2]];
  if (waits[1] < waits[0] * 1.4) throw new Error('the waits after the two errors were ' + waits.join(' and ') + 'ms');
  await saveTheme(admin, markerTheme('instance'));
});

test('a page whose closing was canceled still gets theme changes', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openThemed(admin);
  await expectParts(page, allParts('instance'));
  // Something unsaved, so Chrome asks "Leave site?", which it does only on a
  // page the person has used
  await page.evaluate(() => { window.addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = 'unsaved'; }); });
  await page.keyboard.press('Shift');
  const asked = page.waitForEvent('dialog', { timeout: WAIT_MS });
  await page.close({ runBeforeUnload: true });
  const dialog = await asked;
  if (dialog.type() !== 'beforeunload') throw new Error('Chrome asked something else: ' + dialog.type());
  await dialog.dismiss();
  // One save while the page may still be reconnecting, one after it has
  for (const name of ['right-after', 'later']) {
    await saveTheme(admin, markerTheme(name));
    await expectParts(page, allParts(name), `the save made ${name.replace('-', ' ')} staying`);
  }
  await saveTheme(admin, markerTheme('instance'));
});

test('a page that comes back to the front shows the theme saved while it was hidden', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openThemed(admin);
  await expectParts(page, allParts('instance'));
  await setVisibility(page, 'hidden');
  await saveTheme(admin, markerTheme('meanwhile'));
  await settle(1000);
  await setVisibility(page, 'visible');
  await expectParts(page, allParts('meanwhile'), 'the theme saved while the page was hidden');
  await saveTheme(admin, markerTheme('instance'));
});

test('a page whose stream the browser closed in the background reopens it when it comes back', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openThemed(admin, (p) => p.addInitScript(() => {
    window.__tdpStreams = [];
    const Native = window.EventSource;
    window.EventSource = function (url, init) {
      const es = new Native(url, init);
      window.__tdpStreams.push(es);
      return es;
    };
    window.EventSource.prototype = Native.prototype;
    ['CONNECTING', 'OPEN', 'CLOSED'].forEach((k) => { window.EventSource[k] = Native[k]; });
  }));
  await expectParts(page, allParts('instance'));
  await waitFor('the page\'s stream', () => page.evaluate(() => window.__tdpStreams.some((s) => s.readyState === 1) || 'not open'));
  // What iOS does to an installed app in the background: the stream ends and
  // nothing tells the page
  await setVisibility(page, 'hidden');
  await page.evaluate(() => window.__tdpStreams.forEach((s) => s.close()));
  await saveTheme(admin, markerTheme('meanwhile'));
  await settle(500);
  await setVisibility(page, 'visible');
  await expectParts(page, allParts('meanwhile'), 'the theme saved while the page was hidden');
  await saveTheme(admin, markerTheme('afterwards'));
  await expectParts(page, allParts('afterwards'), 'a save after the page came back');
  await saveTheme(admin, markerTheme('instance'));
});

test('a second person signing in on the same browser never sees the first one\'s theme, and its copy goes', async ({ admin, user }) => {
  await removePersonalTheme(admin);
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('mine'), true);
  try {
    const page = await openPage();
    await page.goto(BASE + '/auth');
    await loaderReady(page);
    await signInWithForm(page, USER);
    await expectParts(page, allParts('mine'), 'the first person\'s theme');
    // A full load, as Open WebUI's own sign-out does
    await page.evaluate(() => localStorage.removeItem('token'));
    await page.context().clearCookies();
    await page.goto(BASE + '/auth');
    await loaderReady(page);
    await expectParts(page, allParts('instance'), 'after signing out');
    await watchVars(page);
    await signInWithForm(page, ADMIN);
    const problems = [];
    await waitFor('the first person\'s copy gone from this browser', async () =>
      (await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('owui_tdp_personal_')))).join() || true, 8000)
      .catch((e) => problems.push(e.message));
    await expectParts(page, allParts('instance'), 'the second person\'s page');
    const seen = await page.evaluate(() => window.__tdpVars);
    if (seen.includes('mine')) problems.push('the second person\'s page showed ' + JSON.stringify(seen));
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await removePersonalTheme(user);
  }
});

test('with browser storage nearly full, the copy of a personal theme stays the two halves of one theme', async ({ admin, user }) => {
  // Without sections, which the state would carry too. The second theme's state is as
  // long as the first one's, so there is room for it, and none for its css.
  const theme = (name, h, pad = '') => {
    const { css, state } = markerTheme(name);
    return { css: css.replace('html {', `html { --pad: '${pad}';`), state: state.replaceAll('"h":250', `"h":${h}`) };
  };
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, theme('first', 111), true);
  try {
    const page = await openThemed(user);
    await expectParts(page, allParts('first'));
    await page.evaluate(() => {
      for (let size = 1 << 22, n = 0; size > 2000; ) {
        try { localStorage.setItem('tdp-test-filler-' + n++, 'x'.repeat(size)); } catch { size >>= 1; }
      }
    });
    await saveTheme(user, theme('second', 222, 'x'.repeat(20000)), true);
    await expectParts(page, allParts('second'));
    const kept = await page.evaluate(() => [localStorage.getItem('owui_tdp_personal_css'), localStorage.getItem('owui_tdp_personal_state')]
      .map((text) => /second|"h":222/.test(text) ? 'second' : /first|"h":111/.test(text) ? 'first' : text && text.slice(0, 80)).join());
    if (kept !== 'first,first') throw new Error(`the next page starts with the css and the state of ${kept}`);
  } finally {
    await removePersonalTheme(user);
  }
});

test('a personal theme refused for want of a sign-in stays on the page and is asked for again', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('mine'), true);
  try {
    const refused = [];
    let refusing = false;
    // Open WebUI's short-lived access cookie has run out: each half is refused once
    const page = await openThemed(user, (p) => p.route((url) => url.pathname.startsWith(ROUTE + '/me/'), async (route) => {
      const asset = new URL(route.request().url()).pathname;
      if (!refusing || refused.includes(asset)) return route.continue().catch(() => {});
      refused.push(asset);
      await route.fulfill({ status: 401, contentType: 'application/json', body: '{"detail":"Not authenticated"}' }).catch(() => {});
    }));
    await expectParts(page, allParts('mine'));
    await watchVars(page);
    refusing = true;
    await saveTheme(user, markerTheme('mine-again'), true);
    await waitFor('the refused reads', async () => refused.length === 2 || refused);
    // Nothing else happens on the page: it asks again by itself
    await waitFor('the personal theme asked for again', async () => {
      const { vars } = await readParts(page);
      return vars === 'mine-again' || vars;
    }, 8000);
    const seen = await page.evaluate(() => window.__tdpVars);
    if (seen.some((v) => !v.startsWith('mine'))) throw new Error('on the way the page showed ' + JSON.stringify(seen));
  } finally {
    await removePersonalTheme(user);
  }
});

test('a Global Reset takes the instance theme off its pages and leaves a personal theme on its own', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('mine'), true);
  try {
    const instance = await openThemed(admin);
    const personal = await openThemed(user);
    await expectParts(instance, allParts('instance'));
    await expectParts(personal, allParts('mine'));
    await watchVars(personal);
    await api('POST', ROUTE, { reset: true }, admin);
    await expectParts(instance, allParts(''), 'the instance theme after a Global Reset');
    // Both pages heard of it at the same time
    await settle(1000);
    const seen = await personal.evaluate(() => window.__tdpVars);
    if (seen.join() !== 'mine') throw new Error('after a Global Reset the page of a person with their own theme showed ' + JSON.stringify(seen));
    await expectParts(personal, allParts('mine'), 'the personal theme after a Global Reset');
  } finally {
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
});

// ── Canvas FX on real pages, and theme text in the designer ──

// Everything the page's scripts post on a channel, from before they start
async function recordChannel(page, name) {
  await page.context().addInitScript((channel) => {
    if (window !== window.top) return;
    window.tdpHeard = window.tdpHeard || {};
    window.tdpHeard[channel] = [];
    new BroadcastChannel(channel).onmessage = (e) => window.tdpHeard[channel].push(e.data);
  }, name);
}
const heardOn = (page, name) => page.evaluate((channel) => window.tdpHeard[channel], name);

// A theme with a script (or other settings) of its own in some modes
function withModes(theme, modes) {
  const state = JSON.parse(theme.state);
  Object.entries(modes).forEach(([mode, settings]) => Object.assign(state[mode], settings));
  return { ...theme, state: JSON.stringify(state) };
}

// `document` in a script sends it to the page's own thread
const onPageThread = (script) => 'void document;\n' + script;

// What Open WebUI's Theme setting does
const switchMode = (page, theme) => page.evaluate((t) => { localStorage.setItem('theme', t); window.applyTheme(); }, theme);

const canvasGone = (page) => page.evaluate(() =>
  ['owui-theme-canvas-bg', 'owui-canvas-script-runner', 'owui-theme-bg-color'].filter((id) => document.getElementById(id)).join() || true);

// openPage's own init script can't read localStorage in a sandboxed frame
const errorsOf = (page) => page.errors.filter((e) => !/The document is sandboxed/.test(e));

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

test('a page that repaints while its animation is still starting gets the main-thread fallback once the worker fails', async ({ admin }) => {
  // Fails in a worker, which has no `window`, a second and a half after it started
  const script = [
    'var channel = new BroadcastChannel("tdp-starts");',
    'if (typeof window === "undefined") {',
    '  channel.postMessage("worker");',
    '  for (var end = Date.now() + 1500; Date.now() < end;) {}',
    '  window.tdpNeverSet = 1;',
    '}',
    'channel.postMessage("page");',
    'self.onmessage = function () {};',
  ].join('\n');
  try {
    await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script }));
    const page = await openPage({ token: admin });
    await recordChannel(page, 'tdp-starts');
    await page.goto(BASE + '/');
    await page.waitForFunction(() => window.tdpHeard['tdp-starts'].length > 0 && window._owuiBootloaderReady, null, { timeout: WAIT_MS });
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.applyTheme());
      await pause(100);
    }
    const early = await heardOn(page, 'tdp-starts');
    if (early.join() !== 'worker') throw new Error('the repaints came too late, or restarted the animation: ' + early.join());
    await waitFor('the script on the page\'s own thread', async () => (await heardOn(page, 'tdp-starts')).join() === 'worker,page' || (await heardOn(page, 'tdp-starts')).join());
    if (!await page.$('#owui-theme-canvas-bg')) throw new Error('the fallback has no canvas');
    // And one that runs isn't started again
    await page.evaluate(() => window.applyTheme());
    await pause(500);
    const starts = await heardOn(page, 'tdp-starts');
    if (starts.join() !== 'worker,page') throw new Error('a repaint started the running script again: ' + starts.join());
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an animation stops when no theme is left, after a Global Reset or Use instance theme', async ({ admin, user }) => {
  const script = [
    'var frames = 0, channel = new BroadcastChannel("tdp-drawn");',
    'function tick() { channel.postMessage(++frames); requestAnimationFrame(tick); }',
    'self.onmessage = function (e) { if (e.data.type === "init") tick(); };',
  ].join('\n');
  const fx = { canvasEnabled: true, canvasScript: script };
  await saveTheme(admin, markerTheme('instance', fx));
  await saveTheme(user, markerTheme('personal', fx), true);
  try {
    const [shared, own] = await Promise.all([admin, user].map(async (token) => {
      const page = await openPage({ token });
      await recordChannel(page, 'tdp-drawn');
      await page.goto(BASE + '/');
      return page;
    }));
    const drawn = async (page) => (await heardOn(page, 'tdp-drawn')).length;
    const draws = (page, what) => waitFor(what, async () => (await drawn(page)) > 5 || await drawn(page));
    const stops = async (page, what) => {
      await waitFor(what, () => canvasGone(page));
      // Past what was already on its way
      await pause(300);
      const at = await drawn(page);
      await pause(1000);
      if (await drawn(page) !== at) throw new Error(`${what}: the script still draws`);
    };
    await draws(shared, 'the instance theme\'s animation');
    await draws(own, 'the personal theme\'s animation');
    await expectParts(own, { vars: 'personal' });
    await api('POST', ROUTE, { reset: true }, admin);
    await stops(shared, 'the canvas after a Global Reset');
    await expectParts(shared, { vars: '' }, 'the page after a Global Reset');
    if (await canvasGone(own) === true) throw new Error('a Global Reset stopped the animation of a personal theme');
    await removePersonalTheme(user);
    await stops(own, 'the canvas after Use instance theme, with no instance theme');
    await expectParts(own, { vars: '' }, 'the page after Use instance theme');
    if (shared.errors.length || own.errors.length) throw new Error('page errors: ' + [...shared.errors, ...own.errors].join(' | '));
  } finally {
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a browser without OffscreenCanvas runs a script written for a worker, keeps no finished frames, and repaints past a handler that throws', async ({ admin }) => {
  // Each frame asks for twenty more callbacks and timeouts, so that a few
  // seconds finish hundreds of them
  const script = [
    'var channel = new BroadcastChannel("tdp-worker-style"), frames = 0, timeouts = 0;',
    'function noop() {}',
    'function late() { timeouts++; }',
    'function draw() {',
    '  frames++;',
    '  for (var i = 0; i < 20; i++) { requestAnimationFrame(noop); setTimeout(late, 0); }',
    '  channel.postMessage({ frames: frames, timeouts: timeouts });',
    '  requestAnimationFrame(draw);',
    '}',
    'self.addEventListener("message", function (e) {',
    '  if (e.data.type !== "init") throw new Error("the handler throws on " + e.data.type);',
    '  channel.postMessage("started");',
    '  e.data.canvas.getContext("2d");',
    '  draw();',
    '});',
  ].join('\n');
  // Light keeps the custom CSS off app pages, so its repaint has something to take away
  const theme = (name, flags) => withModes(markerTheme(name, { canvasEnabled: true, canvasScript: script, ...flags }), { light: { customCssAuthOnly: true, ...flags } });
  try {
    await saveTheme(admin, theme('instance'));
    const page = await openPage({ token: admin });
    await recordChannel(page, 'tdp-worker-style');
    await page.context().addInitScript(() => {
      delete HTMLCanvasElement.prototype.transferControlToOffscreen;
      window.tdpCancelled = {};
      ['cancelAnimationFrame', 'clearTimeout'].forEach((name) => {
        const original = window[name];
        window.tdpCancelled[name] = 0;
        window[name] = function (id) { window.tdpCancelled[name]++; return original.call(window, id); };
      });
    });
    await page.goto(BASE + '/');
    await loaderReady(page);
    const last = async () => (await heardOn(page, 'tdp-worker-style')).slice(-1)[0] || 'nothing from the script';
    await waitFor('300 finished frames and timeouts', async () => {
      const now = await last();
      return (now.frames > 15 && now.timeouts > 300) || now;
    });
    await expectParts(page, { custom: 'instance' }, 'Dark');
    // The new palette reaches the script, whose handler throws on it
    await switchMode(page, 'light');
    await expectParts(page, { vars: 'instance', custom: '' }, 'Light, past the handler that throws');
    // And so does another hue, with the same script, which goes on where it was
    await saveTheme(admin, theme('another hue', { h: 30, c: 80 }));
    await expectParts(page, { vars: 'another hue', custom: '' }, 'the saved theme, past the handler that throws');
    await page.evaluate(() => window.applyTheme());
    const at = (await last()).frames;
    await waitFor('more frames after the handler threw', async () => (await last()).frames > at + 5 || await last());
    const starts = (await heardOn(page, 'tdp-worker-style')).filter((m) => m === 'started').length;
    if (starts !== 1) throw new Error(`a handler that throws got the script started ${starts} times`);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));

    // Stopping cancels what is pending, not every frame there ever was
    await page.evaluate(() => { window.tdpCancelled.cancelAnimationFrame = 0; window.tdpCancelled.clearTimeout = 0; });
    await saveTheme(admin, markerTheme('plain'));
    await waitFor('the canvas gone', () => canvasGone(page));
    const cancelled = await page.evaluate(() => window.tdpCancelled);
    if (cancelled.cancelAnimationFrame > 60 || cancelled.clearTimeout > 100) throw new Error('stopping the script went through finished frames or timeouts: ' + JSON.stringify(cancelled));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('mouse positions from a frame reach a script only as finite numbers, and the mouse still works after bad ones', async ({ admin }) => {
  const script = [
    'var channel = new BroadcastChannel("tdp-mouse");',
    'var say = function (v) { return typeof v + " " + String(v); };',
    'self.onmessage = function (e) {',
    '  if (e.data.type === "init") channel.postMessage("ready");',
    '  if (e.data.type === "mousemove") channel.postMessage(say(e.data.x) + ", " + say(e.data.y));',
    '};',
  ].join('\n');
  // The worker in Dark, the page's own thread in Light
  try {
    await saveTheme(admin, withModes(markerTheme('instance', { canvasEnabled: true, canvasScript: script }), { light: { canvasScript: onPageThread(script) } }));
    const page = await openPage({ token: admin });
    await recordChannel(page, 'tdp-mouse');
    await page.goto(BASE + '/');
    await loaderReady(page);
    const seen = async (what, want) => waitFor(what, async () => {
      const got = await heardOn(page, 'tdp-mouse');
      return JSON.stringify(got) === JSON.stringify(want) || got;
    });
    for (const mode of ['dark', 'light']) {
      await page.evaluate(() => { window.tdpHeard['tdp-mouse'].length = 0; });
      if (mode === 'light') await switchMode(page, 'light');
      else await page.reload();
      await seen(`the script started in ${mode}`, ['ready']);
      // An artifact's frame: sandboxed, with an origin of its own. Moves go out
      // once a page frame, so each message gets a few frames to itself.
      const done = page.evaluate(() => new Promise((resolve) => {
        const frame = document.createElement('iframe');
        frame.setAttribute('sandbox', 'allow-scripts');
        frame.srcdoc = '<script>(' + (async () => {
          const move = (x, y) => new Promise((r) => { parent.postMessage({ type: 'owui-canvas-mousemove', x, y }, '*'); setTimeout(r, 80); });
          await move(11, 12);
          for (const bad of ['7', NaN, Infinity, null, undefined, true, 7n, [7], { valueOf: 7 }, new Date(7)]) {
            await move(bad, 8);
            await move(8, bad);
          }
          await move(21.5, 22);
          parent.postMessage('tdp-moves-sent', '*');
        }).toString() + ')()</' + 'script>';
        window.addEventListener('message', (e) => { if (e.data === 'tdp-moves-sent') { frame.remove(); resolve(); } });
        document.body.appendChild(frame);
      }));
      await done;
      await seen(`only the good positions in ${mode}`, ['ready', 'number 11, number 12', 'number 21.5, number 22']);
      await page.mouse.move(301, 202);
      await seen(`the real mouse after them in ${mode}`, ['ready', 'number 11, number 12', 'number 21.5, number 22', 'number 301, number 202']);
    }
    if (errorsOf(page).length) throw new Error('page errors: ' + errorsOf(page).join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

// Records when code in loader.js reads the text of the chat, or starts
// watching the chat or the column around it
async function recordChatWork(page) {
  await page.context().addInitScript(() => {
    if (window !== window.top) return;
    const ours = () => /\/static\/loader\.js/.test(new Error().stack || '');
    const work = window.tdpChatWork = [];
    [[Node.prototype, 'textContent'], [HTMLElement.prototype, 'innerText']].forEach(([proto, name]) => {
      const original = Object.getOwnPropertyDescriptor(proto, name);
      Object.defineProperty(proto, name, {
        ...original,
        get() {
          const el = this.nodeType === 1 ? this : this.parentElement;
          if (el && el.closest('#messages-container') && ours()) work.push({ at: performance.now(), what: 'read' });
          return original.get.call(this);
        },
      });
    });
    ['MutationObserver', 'ResizeObserver'].forEach((name) => {
      const observe = window[name].prototype.observe;
      window[name].prototype.observe = function (el) {
        if (el && ['messages-container', 'chat-pane', 'chat-container', 'message-input-container'].includes(el.id) && ours()) work.push({ at: performance.now(), what: `${name} on #${el.id}` });
        return observe.apply(this, arguments);
      };
    });
  });
}

test('while a reply streams in, the chat is read for the animation every two seconds at most, and still while it streams', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: RELAY_SCRIPT }));
    const chat = await makeChat(admin, 'streams', 2);
    const page = await openPage({ token: admin });
    await recordChatWork(page);
    await page.goto(BASE + '/c/' + chat);
    await loaderReady(page);
    await listenToRelay(page);
    await waitFor('the chat read once', () => page.evaluate(() => window.tdpChatWork.some((w) => w.what === 'read') || window.tdpChatWork));
    await page.waitForSelector('#messages-container .chat-assistant', { timeout: WAIT_MS });
    // Past the scan that what is left of the chat's own rendering asks for
    await pause(2500);
    const { reads, told, changes } = await page.evaluate(async () => {
      const reply = document.querySelector('#messages-container .chat-assistant').appendChild(document.createElement('span'));
      const from = performance.now();
      let changes = 0;
      while (performance.now() - from < 6500) {
        reply.append(' token');
        changes++;
        await new Promise((r) => setTimeout(r, 40));
      }
      const until = performance.now();
      const during = (list) => list.filter((x) => x.at > from && x.at < until).map((x) => Math.round(x.at - from));
      return {
        // The messages of one scan are read within a few milliseconds
        reads: during(window.tdpChatWork.filter((w) => w.what === 'read')).filter((at, i, all) => !i || at - all[i - 1] > 15),
        told: during(window.tdpRelay.filter((m) => m.type === 'context')),
        changes,
      };
    });
    // Three in six and a half seconds, unless this machine holds one back
    const found = JSON.stringify({ reads, told, changes });
    if (changes < 40) throw new Error('the reply changed too seldom to tell: ' + found);
    if (reads.length > 4 || told.length > 4) throw new Error('the chat was read more than every two seconds: ' + found);
    if (reads.some((at, i) => i && at - reads[i - 1] < 1800)) throw new Error('two reads of the chat came less than two seconds apart: ' + found);
    if (!told.length) throw new Error('the script heard nothing while the reply streamed: ' + found);
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an animation that ends just after a navigation leaves nothing behind that reads the new chat or speaks to the next script', async ({ admin }) => {
  // On the page's own thread, where the old script's messages could reach the next one
  const fx = (name) => ({
    canvasEnabled: true,
    canvasScript: onPageThread([
      'var channel = new BroadcastChannel("tdp-context");',
      'self.onmessage = function (e) {',
      `  if (e.data.type === "init") channel.postMessage("${name} starts");`,
      `  if (e.data.type === "context") channel.postMessage("${name} hears " + e.data.messages + " messages, " + e.data.chars);`,
      '};',
    ].join('\n')),
  });
  // Dark and Light have a script each
  try {
    await saveTheme(admin, withModes(markerTheme('instance'), { dark: fx('first'), light: fx('next') }));
    const two = await makeChat(admin, 'leaves-two', 2);
    const four = await makeChat(admin, 'leaves-four', 4);
    const page = await openPage({ token: admin });
    await recordChannel(page, 'tdp-context');
    await recordChatWork(page);
    const heard = () => heardOn(page, 'tdp-context');
    const hears = (what) => waitFor(what, async () => ((await heard()).slice(-1)[0] || '').startsWith(what + ',') || await heard());
    await page.goto(BASE + '/c/' + four);
    await loaderReady(page);
    await hears('first hears 4 messages');
    await page.waitForSelector(`a[href="/c/${two}"]`, { state: 'attached', timeout: WAIT_MS });
    await page.evaluate((h) => document.querySelector(`a[href="${h}"]`).click(), '/c/' + two);
    await hears('first hears 2 messages');
    // The next chat arrives once the script that was running has ended, but
    // before the last looks its watchers had planned
    await page.route((url) => url.pathname === '/api/v1/chats/' + four, async (route) => { await pause(700); await route.continue(); });
    // Back to the other chat, with the mode switched in the same event
    const goAndSwitch = (go, theme) => page.evaluate(([delta, t]) => new Promise((resolve) => {
      window.addEventListener('popstate', () => { localStorage.setItem('theme', t); window.applyTheme(); resolve(); }, { once: true });
      history.go(delta);
    }), [go, theme]);
    await goAndSwitch(-1, 'light');
    await hears('next hears 4 messages');
    // The last look comes 4s after a navigation
    await pause(5000);
    const log = await heard();
    const after = log.slice(log.indexOf('next starts') + 1);
    if (after.some((m) => m.startsWith('first'))) throw new Error('the ended script still hears: ' + JSON.stringify(log));
    if (after.some((m, i) => m === after[i - 1])) throw new Error('the next script was told the same twice: ' + JSON.stringify(log));

    // And into a mode without an animation, with a scan of a changed message planned as well
    await saveTheme(admin, withModes(markerTheme('instance'), { light: fx('next') }));
    await waitFor('the page to know that Dark has none', async () => await page.evaluate(() => !JSON.parse(localStorage.getItem('owui_dev_theme_v1')).dark.canvasScript) || 'not yet');
    await page.evaluate(() => document.querySelector('#messages-container .chat-assistant').append(' more'));
    await goAndSwitch(1, 'dark');
    await waitFor('the canvas gone', () => canvasGone(page));
    await page.evaluate(() => { window.tdpChatWork.length = 0; });
    await pause(5000);
    const shown = await page.locator('#messages-container').locator('.chat-user, .chat-assistant').count();
    if (shown !== 2) throw new Error('the page should show the chat of two messages, not ' + shown);
    const work = await page.evaluate(() => window.tdpChatWork.map((w) => w.what));
    if (work.length) throw new Error('with the animation gone, the page still did: ' + [...new Set(work)].join(', '));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('Center Calm counts as 0 in every script while Calm Chat Column is off, and as the script sets it while on', async ({ admin }) => {
  // The line every published script has
  const script = 'const CENTER_CALM   = 0.85;   // how much it fades behind the chat column (0-1)\nconst OPACITY = 0.6; // (0-1)\n' +
    'self.tdpCalm = CENTER_CALM + " and " + OPACITY;\nvar channel = new BroadcastChannel("tdp-calm");\n' +
    'setInterval(function () { channel.postMessage(self.tdpCalm); }, 100);\nself.onmessage = function () {};';
  const kinds = [
    ['in a worker', script],
    ['on the page\'s own thread', onPageThread(script)],
    // One a chat model wrote: it can't reach the page's channel
    ['in a sandboxed frame', '/* tdp:isolated */\n' + script],
  ];
  try {
    for (const [where, canvasScript] of kinds) {
      await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript }));
      for (const [on, want] of [[false, '0 and 0.6'], [true, '0.85 and 0.6']]) {
        await setValves(admin, { calm_chat_column: on });
        const page = await openPage({ token: admin });
        await recordChannel(page, 'tdp-calm');
        await page.goto(BASE + '/');
        await loaderReady(page);
        await waitFor(`Center Calm ${where} with the valve ${on ? 'on' : 'off'}`, async () => {
          const got = where === 'in a sandboxed frame'
            ? await Promise.all(page.workers().map((w) => w.evaluate(() => self.tdpCalm).catch(() => null)))
            : [...new Set(await heardOn(page, 'tdp-calm'))];
          return got.filter(Boolean).join() === want || got;
        });
        if (errorsOf(page).length) throw new Error('page errors: ' + errorsOf(page).join(' | '));
        await page.context().close();
      }
    }
  } finally {
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a script gets the sign-in only while Canvas API Access is on, and only from the cookie named token', async ({ admin }) => {
  const script = [
    'var channel = new BroadcastChannel("tdp-sign-in"), got = null;',
    'self.onmessage = function (e) {',
    '  if (e.data.type === "init") got = { token: e.data.env.authToken, all: JSON.stringify(e.data, function (k, v) { return k === "canvas" ? undefined : v; }) };',
    '};',
    'setInterval(function () { if (got) channel.postMessage(got); }, 100);',
  ].join('\n');
  // The worker in Dark, the page's own thread in Light
  await saveTheme(admin, withModes(markerTheme('instance', { canvasEnabled: true, canvasScript: script }), { light: { canvasScript: onPageThread(script) } }));
  const DECOY = 'tdp-decoy-value';
  const cookie = (name, value) => ({ name, value, url: BASE });
  const signIns = async (withToken) => {
    const page = await openPage({ token: admin });
    await recordChannel(page, 'tdp-sign-in');
    await page.goto(BASE + '/');
    await loaderReady(page);
    // Signed in, so Open WebUI has written its cookies for this load
    await page.waitForSelector('#chat-input', { timeout: WAIT_MS });
    const out = {};
    for (const theme of ['light', 'dark']) {
      // The decoy first, as document.cookie lists them by age. Newer Open WebUI
      // keeps its own token cookie from scripts, so this one stands in for it.
      await page.context().clearCookies({ name: 'token' });
      await page.context().clearCookies({ name: 'mytoken' });
      await page.context().addCookies([cookie('mytoken', DECOY)]);
      if (withToken) await page.context().addCookies([cookie('token', admin)]);
      // Another script, so this starts it with the cookies as they are now
      await switchMode(page, theme);
      await pause(500);
      await page.evaluate(() => { window.tdpHeard['tdp-sign-in'].length = 0; });
      await waitFor(`the script in ${theme}`, async () => (await heardOn(page, 'tdp-sign-in')).length > 0 || 'silent');
      out[theme] = (await heardOn(page, 'tdp-sign-in')).slice(-1)[0];
      const [cookies, stored] = await page.evaluate(() => [document.cookie, localStorage.getItem('token') || '']);
      const at = [cookies.indexOf('mytoken='), cookies.search(/(^|; )token=/)];
      if (at[0] < 0 || (withToken ? at[1] < at[0] : at[1] >= 0)) throw new Error('the page\'s cookies aren\'t the decoy' + (withToken ? ' and then the token' : ' alone') + ': found at ' + at);
      out[theme].stored = stored;
    }
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    return out;
  };
  // Which one it was, without printing a token
  const named = (value) => (value === admin ? 'the token cookie' : value === DECOY ? 'another cookie\'s value' : value ? 'something else' : 'nothing');
  try {
    const off = await signIns(true);
    for (const theme of ['dark', 'light']) {
      if (off[theme].token !== '' || off[theme].all.includes(admin) || off[theme].all.includes(DECOY)) throw new Error(`with the valve off, the script in ${theme} got ${named(off[theme].token)}`);
    }
    await setValves(admin, { enable_canvas_api_access: true });
    const on = await signIns(true);
    for (const theme of ['dark', 'light']) {
      if (on[theme].token !== admin) throw new Error(`with the valve on, the script in ${theme} got ${named(on[theme].token)}, not the token cookie`);
    }
    const alone = await signIns(false);
    for (const theme of ['dark', 'light']) {
      if (alone[theme].token !== alone[theme].stored) throw new Error(`without a token cookie, the script in ${theme} got ${named(alone[theme].token)}`);
    }
  } finally {
    await setValves(admin, {});
    await saveTheme(admin, markerTheme('instance'));
  }
});

// Text that sets window.tdpHostile if any part of a page runs it: out of a
// string in an inline handler, plain or as an entity, out of an attribute in
// either kind of quote, and as a tag
const hostileText = (what) => `${what}');window.tdpHostile='${what} in a handler';//" onmouseover="window.tdpHostile='${what} as an attribute'" ` +
  `' onfocusin='window.tdpHostile=1' x='><img src=x onerror="window.tdpHostile='${what} as a tag'">&#39;);window.tdpHostile='${what} as an entity';//`;

// The same in the 120 characters a gradient preset's name keeps
const SHORT_HOSTILE = `gradient');window.tdpHostile=1;//" onmouseover="window.tdpHostile=1" '><img src=x onerror="window.tdpHostile=1">`;

// Nothing of it ran, and nothing of it waits in a handler or as a tag
async function expectHostileTextInert(page, where) {
  const found = await page.evaluate(() => {
    const out = window.tdpHostile ? ['ran: ' + window.tdpHostile] : [];
    document.querySelectorAll('*').forEach((el) => {
      for (const a of el.attributes) {
        if (/^on/i.test(a.name) && a.value.includes('tdpHostile')) out.push(`${a.name} on <${el.localName} class="${el.className}">: ${a.value.slice(0, 80)}`);
        if (/^(href|src|action)$/i.test(a.name) && /^\s*javascript:/i.test(a.value)) out.push(`${a.name}="${a.value.slice(0, 80)}"`);
      }
      if (el.localName === 'img' && el.getAttribute('src') === 'x') out.push('a tag in <' + el.parentElement.localName + ' class="' + el.parentElement.className + '">');
    });
    return out;
  });
  if (found.length) throw new Error(`theme text came alive ${where}: ${found.slice(0, 3).join(' | ')}`);
}

const tooltipText = (page) => page.evaluate(() => {
  const tip = document.querySelector('.owui-tooltip');
  return tip && tip.classList.contains('visible') ? tip.textContent : '';
});

// A designer whose gallery, presets, catalog and update answers are all hostile
async function openHostileDesigner(admin) {
  const RAW = 'https://raw.githubusercontent.com/example/themes/main/';
  const address = (file) => RAW + file + '?' + hostileText('address');
  const modes = JSON.parse(markerTheme('instance').state);
  const theme = (what, file, version, h = 250) => ({
    name: hostileText(what + ' name'), description: hostileText(what + ' description'), author: hostileText(what + ' author'),
    version: version + hostileText(what + ' version'), targetVersion: hostileText(what + ' target'),
    repositoryUrl: 'javascript:window.tdpHostile="' + what + ' repository"', updateUrl: address(file),
    ...Object.fromEntries(MODES.map((m) => [m, { ...modes[m], h, overrides: { ['--color-gray-50' + hostileText('override')]: hostileText('override') } }])),
  });
  const library = {
    snapshots: [theme('listed', 'listed.json', '1.0.0'), theme('unlisted', 'unlisted.json', '1.0.0'), theme('broken', 'broken.json', '1.0.0')],
    canvas_presets: [{ name: hostileText('script name'), script: 'self.onmessage = function () {}; // ' + hostileText('script') }],
    css_presets: [{ name: hostileText('snippet name'), code: '/* ' + hostileText('snippet').replaceAll('*/', '') + ' */ .tdp { color: red; }' }],
    gradient_presets: [{ name: SHORT_HOSTILE, type: 'linear', angle: 90, stops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] }],
  };
  const listed = theme('manifest', 'listed.json', '2.0.0', 40);
  const answers = {
    'listed.json': theme('update', 'listed.json', '2.0.0', 40),
    'unlisted.json': theme('update', 'unlisted.json', '3.0.0', 60),
    'community.json': theme('community', 'community.json', '1.0.0', 80),
    'manifest.json': { manifestVersion: '1.0', themes: { [hostileText('key')]: { name: listed.name, version: listed.version, author: listed.author, description: listed.description, updateUrl: listed.updateUrl } } },
    'catalog.json': { themes: [{ ...theme('community', 'community.json', '1.0.0'), file: hostileText('file') + '.json', importUrl: address('community.json'), modes: { dark: { h: hostileText('hue'), c: 20, l: 20, hasFX: true, hasCSS: true } } }] },
  };
  await saveTheme(admin, markerTheme('instance'));
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify(library) }, admin);
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.route(/raw\.githubusercontent\.com/, (route) => {
    const file = new URL(route.request().url()).pathname.split('/').pop();
    if (!answers[file]) return route.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(answers[file]) });
  });
  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await page.waitForSelector('#snapshot-list .preset-btn[data-index="2"]', { timeout: WAIT_MS });
  await page.waitForSelector('#community-themes-grid .community-card', { timeout: WAIT_MS });
  // Let it settle: it saves the theme it opened with
  await pause(2500);
  return page;
}

const emptyGallery = (admin) => api('POST', ROUTE,
  { css: '', state: '', library: JSON.stringify({ snapshots: [], canvas_presets: [], css_presets: [], gradient_presets: [] }) }, admin);

test('no name, version, description or address from a theme runs in the gallery, the presets, the catalog or the update list', async ({ admin }) => {
  try {
    const page = await openHostileDesigner(admin);
    await silenceNativeDialogs(page);
    // Every card, hovered and focused, then its dialogs, each opened and left again
    const visit = async (selector, name, where) => {
      const card = page.locator(selector).first();
      await card.scrollIntoViewIfNeeded();
      if (!(await card.textContent()).includes(name)) throw new Error(`the card ${where} doesn't show the name as it was written: ${(await card.textContent()).trim().slice(0, 300)}`);
      await card.hover();
      for (const button of await card.locator('button, a').all()) {
        await button.hover({ force: true });
        await button.focus();
      }
      await expectHostileTextInert(page, where);
    };
    const opens = async (trigger, dialog, where) => {
      await page.click(trigger, { force: true });
      await page.waitForSelector(dialog, { state: 'visible', timeout: WAIT_MS });
      await expectHostileTextInert(page, where);
      await page.keyboard.press('Escape');
      await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
    };
    await expectHostileTextInert(page, 'as the designer opened');
    const card = (i) => `#snapshot-list .preset-btn[data-index="${i}"]`;
    for (const [i, what] of ['listed', 'unlisted', 'broken'].entries()) await visit(card(i), hostileText(what + ' name'), 'in the gallery');
    await opens(card(0) + ' .edit-snapshot', '#rename-modal', 'in the edit dialog');
    await opens(card(0) + ' .delete-snapshot', '#delete-modal', 'in the delete dialog');
    await opens(card(0) + ' .update-snapshot', '#overwrite-modal', 'in the overwrite dialog');
    await opens(card(0) + ' .card-apply', '#sync-modal', 'in Apply Library Theme');
    await opens(card(1) + ' .check-update-snapshot', '#update-modal', 'in one theme\'s update');

    // The update list: one theme the manifest lists, one checked at its own
    // address, one whose address answers with an error
    await page.click('#check-updates-btn');
    await page.waitForSelector('#update-results-modal', { state: 'visible', timeout: 30000 });
    const list = await page.textContent('#update-results-list');
    for (const want of ['Updates Available (2)', 'Errors (1)', hostileText('listed name'), hostileText('unlisted name'), hostileText('broken name'), hostileText('manifest version'), hostileText('update version')]) {
      if (!list.includes(want)) throw new Error(`the update list lacks ${JSON.stringify(want.slice(0, 60))}`);
    }
    await expectHostileTextInert(page, 'in the update list');
    const rows = page.locator('#update-results-list .update-result-row');
    for (let i = 0; i < 2; i++) {
      await rows.nth(i).getByRole('button', { name: /Diff/ }).click();
      await waitFor('the diff', async () => /Mode/.test(await rows.nth(i).textContent()) || 'not shown');
      for (const mode of await rows.nth(i).locator('button[aria-expanded]').all()) await mode.click();
      await expectHostileTextInert(page, 'in an update\'s diff');
    }
    await rows.nth(1).getByRole('button', { name: 'Ignore' }).click();
    await expectHostileTextInert(page, 'after Ignore');
    await rows.nth(0).getByRole('button', { name: 'Update', exact: true }).click();
    await waitFor('the update installed', async () => {
      const lib = await api('GET', ROUTE + '/library.json', undefined, admin);
      return lib.json.snapshots[0].version === '2.0.0' + hostileText('update version') || lib.json.snapshots[0].version;
    });
    await expectHostileTextInert(page, 'after Update');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#update-results-modal', { state: 'hidden', timeout: WAIT_MS });

    // The catalog's card, then the theme it installs
    await visit('#community-themes-grid .community-card', hostileText('community name'), 'in Community Themes');
    await page.click('#community-themes-grid .community-install-btn');
    await waitFor('the community theme installed', async () => (await libraryNames(admin)).length === 4 || 'not there');
    await visit(card(0), hostileText('community name'), 'in the gallery after an install');

    // The script, snippet and gradient galleries
    for (const [tab, selector, name] of [['canvas', '#canvas-preset-gallery .preset-btn', hostileText('script name')], ['custom', '#css-preset-gallery .preset-btn', hostileText('snippet name')],
      ['bg', '#gradient-preset-gallery [data-item="custom:0"]', SHORT_HOSTILE]]) {
      await page.click('#tab-btn-' + tab);
      await visit(selector, name, `under the ${tab} tab`);
      const presets = page.locator(selector).first();
      await cardButton(presets.locator('.edit-snapshot'));
      await pause(300);
      await expectHostileTextInert(page, `in the rename dialog under the ${tab} tab`);
      await page.keyboard.press('Escape');
      await presets.locator('.card-apply').click({ force: true });
      await pause(300);
      await expectHostileTextInert(page, `after a preset under the ${tab} tab was applied`);
      await page.keyboard.press('Escape');
    }
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  } finally {
    await emptyGallery(admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a theme card\'s tooltip shows the theme\'s own text as text', async ({ admin }) => {
  try {
    const page = await openHostileDesigner(admin);
    const shows = async (what, wants) => {
      // What the hover before it showed can still be there
      await waitFor(`the tooltip of ${what}`, async () => (await tooltipText(page)).includes(wants[0].split("'")[0]) || await tooltipText(page) || 'none', 5000);
      // An image that fails to load runs its handler a moment later
      await pause(300);
      await expectHostileTextInert(page, 'in the tooltip of ' + what);
      const text = await tooltipText(page);
      for (const want of wants) if (!text.includes(want)) throw new Error(`the tooltip of ${what} doesn't show the theme's text as it was written: ${text.slice(0, 300)}`);
    };
    const parts = (what) => ['name', 'version', 'author', 'description'].map((field) => hostileText(`${what} ${field}`));
    await page.hover('#snapshot-list .preset-btn[data-index="0"] .card-apply', { force: true });
    await shows('a gallery card', parts('listed'));
    // From the keyboard too, on another card
    await tabTo(page, '#snapshot-list .preset-btn[data-index="1"] .card-apply');
    await shows('a gallery card focused from the keyboard', parts('unlisted'));
    await page.locator('#community-themes-grid .community-card').first().hover();
    await shows('a community card', [hostileText('community description')]);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  } finally {
    await emptyGallery(admin);
    await saveTheme(admin, markerTheme('instance'));
  }
});

// ── The designer's dialogs, editors and imports ──

// Opens the instance designer on a marker theme and the given gallery, and
// leaves the marker theme and an empty gallery behind
async function inDesigner(admin, { flags = {}, library = {} }, run) {
  const saveGallery = (gallery) => api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [], ...gallery }) }, admin);
  await saveTheme(admin, markerTheme('instance', flags));
  await saveGallery(library);
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  // Let it settle: it saves the theme it opened with
  await new Promise((r) => setTimeout(r, 2500));
  try {
    await run(page);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    // Closed first, so it can't save its gallery over the empty one
    await page.context().close();
    await saveTheme(admin, markerTheme('instance'));
    await saveGallery({});
  }
}

// A theme file as the gallery exports one, `flags` in every mode
function themeFile(name, flags = {}) {
  const modes = JSON.parse(markerTheme('instance', flags).state);
  return { name, ...modes };
}

// The names on the gallery's cards, in order
const cardNames = (page) => page.$$eval('#snapshot-list .preset-btn .card-apply', (all) => all.map((b) => b.getAttribute('aria-label').replace(/^Apply /, '')).join());

const showsDialog = (page, dialog, state = 'visible') => page.waitForSelector(dialog, { state, timeout: WAIT_MS })
  .catch(() => { throw new Error(`${dialog} never got ${state}`); });

const toastText = (page) => page.$eval('#action-toast', (t) => t.classList.contains('show') ? t.innerText : '');
// What it said last, for a failure's message
const lastToast = async (page) => `the last message: "${await page.innerText('#action-toast')}"`;

// Files as a person picks them in an import dialog
async function importFiles(page, [openButton, dialog, pickButton], files) {
  await page.click(openButton);
  await showsDialog(page, dialog);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: WAIT_MS }), page.click(pickButton)]);
  await chooser.setFiles(files.map((f) => ({ name: f.name, mimeType: 'application/json', buffer: Buffer.from(f.text) })));
}
const THEME_FILES = ['#import-json-btn', '#import-theme-modal', '#import-file-trigger-btn'];
const CSS_FILES = ['#import-css-btn', '#import-css-modal', '#import-css-file-trigger-btn'];

async function importAddress(page, url) {
  await page.click('#import-json-btn');
  await showsDialog(page, '#import-theme-modal');
  await page.fill('#import-url-input', url);
  await page.click('#import-url-load-btn');
}

// Answers https://example.test/<name> with files[name], as a site that allows
// other origins to read it
const serveFiles = (page, files) => page.route('https://example.test/**', (route) => route.fulfill({
  status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
  body: files[new URL(route.request().url()).pathname.slice(1)],
}));

test('Enter on a dialog\'s Cancel button cancels and deletes nothing', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Ember'), themeFile('Lagoon')] } }, async (page) => {
    for (const [trigger, dialog] of [
      ['#delete-all-themes-btn', '#delete-all-themes-modal'],
      ['#snapshot-list .preset-btn[data-index="0"] .delete-snapshot', '#delete-modal'],
    ]) {
      await page.focus(trigger);
      await page.keyboard.press('Enter');
      await showsDialog(page, dialog);
      await page.locator(dialog).getByRole('button', { name: 'Cancel' }).focus();
      await page.keyboard.press('Enter');
      await showsDialog(page, dialog, 'hidden');
      const names = await cardNames(page);
      if (names !== 'Ember,Lagoon') throw new Error(`Enter on Cancel in ${dialog} left the gallery with: ${names || 'nothing'}`);
    }
  });
});

test('Enter on a mode in the Sync dialog ticks it and applies nothing yet', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Ember', { h: 20 })] } }, async (page) => {
    const hue = await page.$eval('#sl-h', (s) => s.value);
    await page.click('#snapshot-list .preset-btn[data-index="0"] .card-apply');
    await showsDialog(page, '#sync-modal');
    const light = page.locator('#sync-modal').getByRole('checkbox', { name: 'Light', exact: true });
    await light.focus();
    for (const want of ['false', 'true']) {
      await page.keyboard.press('Enter');
      if (!await page.isVisible('#sync-modal')) throw new Error('Enter on a mode closed the dialog');
      if (await light.getAttribute('aria-checked') !== want) throw new Error(`Enter left the mode's tick at ${await light.getAttribute('aria-checked')}, not ${want}`);
    }
    await page.keyboard.press('Escape');
    await showsDialog(page, '#sync-modal', 'hidden');
    const now = await page.$eval('#sl-h', (s) => s.value);
    if (now !== hue) throw new Error(`the theme was applied: the hue went from ${hue} to ${now}`);
  });
});

test('arrow keys to the Backgrounds tab find its animation switch as the mode has it by then', async ({ admin }) => {
  await inDesigner(admin, { flags: { canvasScript: 'self.onmessage = () => {};', canvasEnabled: false } }, async (page) => {
    const check = async (on) => {
      await page.click('#tab-btn-canvas');
      await page.evaluate((on) => { const box = document.getElementById('toggle-canvas-fx'); if (box.checked !== on) box.click(); }, on);
      await page.focus('#tab-btn-canvas');
      await page.keyboard.press('End');
      const got = await page.evaluate(() => ({ tab: document.activeElement.dataset.tab, usable: !document.getElementById('hidden-bg-behind').disabled, says: document.getElementById('hidden-bg-behind-why').style.display !== 'none' }));
      if (got.tab !== 'backgrounds' || got.usable !== on || got.says === on) throw new Error(`with the animation ${on ? 'on' : 'off'}: ${JSON.stringify(got)}`);
    };
    await check(true);
    await check(false);
  });
});

testInChrome('Undo and Redo shortcuts work with Shift held and with Caps Lock on', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    const hue = () => page.$eval('#sl-h', (s) => s.value);
    await page.click('#tab-btn-lch');
    const before = await hue();
    await page.focus('#sl-h');
    await page.keyboard.press('ArrowRight');
    const after = await hue();
    if (after === before) throw new Error('the arrow key did not turn the slider');
    // The letter a browser reports is a capital with either Shift or Caps
    // Lock, and a small one with both or neither
    const cdp = await page.context().newCDPSession(page);
    const press = async (key, shift) => {
      const event = { modifiers: 2 + (shift ? 8 : 0), key, code: 'Key' + key.toUpperCase(), windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) };
      await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...event });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
    };
    for (const [what, key, shift, want] of [
      ['Ctrl+Z', 'z', false, before], ['Ctrl+Shift+Z', 'Z', true, after],
      ['Ctrl+Z with Caps Lock', 'Z', false, before], ['Ctrl+Shift+Z with Caps Lock', 'z', true, after],
      ['Ctrl+Z', 'z', false, before], ['Ctrl+Y with Caps Lock', 'Y', false, after],
    ]) {
      await press(key, shift);
      const got = await hue();
      if (got !== want) throw new Error(`${what} left the hue at ${got}, not ${want}`);
    }
  });
});

test('Escape closes each of the four import dialogs', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    for (const [tab, button, dialog, field] of [
      ['themes', '#import-json-btn', '#import-theme-modal', '#import-url-input'],
      ['custom', '#import-css-btn', '#import-css-modal', '#import-css-url-input'],
      ['canvas', '#import-canvas-btn', '#import-canvas-modal', '#import-canvas-url-input'],
      ['bg', '#import-gradient-btn', '#import-gradient-modal', '#import-gradient-url-input'],
    ]) {
      await page.click(`.tab[data-tab="${tab}"]`);
      // Once as it opens, and once from its address field
      for (const typed of [false, true]) {
        await page.click(button);
        await showsDialog(page, dialog);
        if (typed) await page.fill(field, 'https://');
        await page.keyboard.press('Escape');
        await page.waitForSelector(dialog, { state: 'hidden', timeout: 3000 })
          .catch(() => { throw new Error(`Escape left ${dialog} open${typed ? ' from its address field' : ''}`); });
      }
    }
  });
});

test('Minify in the JSON windows puts the same theme on one line, and leaves text alone that is no JSON', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [{ ...themeFile('Reef'), version: '1.0.0' }] } }, async (page) => {
    const text = (id) => page.$eval(`#${id}`, (el) => el.value);
    const there = async (dialog) => {
      const minify = page.locator(`#${dialog}-modal`).getByRole('checkbox', { name: 'Minify' });
      if (await minify.isChecked()) throw new Error(dialog + ' opens with Minify on');
      const full = await text(`${dialog}-textarea`);
      await minify.check();
      const small = await text(`${dialog}-textarea`);
      if (small.includes('\n') || small.length >= full.length || JSON.stringify(JSON.parse(full)) !== small) throw new Error(`${dialog} shows ${small.length} of ${full.length} characters: ${small.slice(0, 80)}`);
      if (process.env.PICTURE && dialog === 'json-view') { await new Promise((r) => setTimeout(r, 700)); await page.screenshot({ path: process.env.PICTURE }); }
      await minify.uncheck();
      if (await text(`${dialog}-textarea`) !== full) throw new Error(dialog + ' shows something else with Minify off again');
      return minify;
    };
    await page.click('#json-view-btn');
    await page.waitForSelector('#json-view-modal', { state: 'visible', timeout: WAIT_MS });
    const minify = await there('json-view');
    await minify.check();
    await page.click('#json-close-btn');
    await page.click('#json-view-btn');
    await there('json-view');
    await page.click('#json-close-btn');

    await page.click('#tab-btn-themes');
    await page.click('#save-snapshot-btn');
    await page.click('#save-json-edit-btn');
    await page.waitForSelector('#save-json-edit-modal', { state: 'visible', timeout: WAIT_MS });
    const own = await there('save-json-edit');
    await page.fill('#save-json-edit-textarea', '{ "name": ');
    await own.click();
    if (await own.isChecked() || await text('save-json-edit-textarea') !== '{ "name": ') throw new Error('half-typed JSON was touched');
  });
});

test('Minify in the CSS view shows the same CSS on one line, and back', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    const shown = () => page.$eval('#raw-css', (t) => t.value);
    // The rules a browser reads out of the text
    const rules = (css) => page.evaluate((text) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(text);
      return [...sheet.cssRules].map((r) => r.cssText).join('\n');
    }, css);
    await page.click('#css-view-btn');
    await showsDialog(page, '#css-view-modal');
    const full = await shown();
    if (full.split('\n').length < 20) throw new Error('the CSS view shows: ' + JSON.stringify(full.slice(0, 200)));
    const minify = page.locator('#css-view-modal').getByRole('checkbox', { name: 'Minify' });
    await minify.check();
    const small = await shown();
    if (small.split('\n').length !== 1 || small.length >= full.length) throw new Error(`with Minify on it shows ${small.split('\n').length} lines and ${small.length} of ${full.length} characters`);
    if (await rules(small) !== await rules(full)) throw new Error('the minified CSS has other rules than the full one');
    await minify.uncheck();
    if (await shown() !== full) throw new Error('with Minify off again it shows other CSS than before');
  });
});

// A mesh and a linear gradient in one theme: each type keeps its own points
const TWO_GRADIENTS = {
  gradientEnabled: true, gradientType: 'mesh',
  gradientMeshPoints: [{ x: 20, y: 20, color: '#ff0000', spread: 50 }, { x: 80, y: 80, color: '#0000ff', spread: 50 }],
  gradientStops: [{ color: '#ff0000', position: 20 }, { color: '#0000ff', position: 90 }],
};

test('a color picker in use stays in the page, and its color is one undo step once it closes', async ({ admin }) => {
  await inDesigner(admin, { flags: { overrides: {}, ...TWO_GRADIENTS } }, async (page) => {
    for (const [what, picker, go] of [
      ['a variable', '.var-picker[data-var="--color-gray-50"]', ['#tab-btn-lch']],
      ['a mesh point', '.mesh-stop-row[data-index="0"] input[type="color"]', ['.tab[data-tab="bg"]']],
      ['a color stop', '.gradient-stop-row[data-index="0"] input[type="color"]', ['.gradient-type-pill[data-gtype="linear"]']],
    ]) {
      for (const button of go) await page.click(button);
      const color = () => page.$eval(picker, (p) => p.value);
      const before = await color();
      await page.focus(picker);
      // Headless Chrome opens no picker, so its events are sent for it: one
      // input for each color passed over, and a change as it closes
      const kept = await page.evaluate((selector) => {
        const input = document.querySelector(selector);
        const stays = ['#112233', '#223344', '#334455'].map((value) => {
          input.value = value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          return input.isConnected && document.activeElement === input;
        });
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return stays;
      }, picker);
      if (kept.includes(false)) throw new Error(`${what}'s picker was replaced while in use: ${kept}`);
      for (const [button, want] of [['#undo-btn', before], ['#redo-btn', '#334455']]) {
        await page.click(button);
        if (await color() !== want) throw new Error(`${button} after picking ${what}'s color shows ${await color()}, not ${want}`);
      }
    }
  });
});

// A finger on the screen, through the browser, which sends the page its pointer
// events. `cancel` ends it the way a browser does when it takes the touch for
// itself, to scroll or for a system gesture.
async function finger(page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  return {
    down: (x, y) => send('touchStart', [{ x, y }]),
    move: (x, y) => send('touchMove', [{ x, y }]),
    cancel: () => send('touchCancel', []),
  };
}

testInChrome('a slider stays in the page while it is dragged, and its list follows again after the drag, a cancelled one too', async ({ admin }) => {
  await inDesigner(admin, { flags: TWO_GRADIENTS }, async (page) => {
    const touch = await finger(page);
    await page.click('.tab[data-tab="bg"]');
    for (const [what, slider, type] of [
      ['a mesh point\'s spread', '.mesh-stop-row[data-index="0"] .gradient-stop-slider', 'mesh'],
      ['a stop\'s position', '.gradient-stop-row[data-index="0"] .gradient-stop-slider', 'linear'],
    ]) {
      await page.click(`.gradient-type-pill[data-gtype="${type}"]`);
      const value = () => page.$eval(slider, (s) => s.value);
      const before = await value();
      for (const how of ['a mouse', 'a cancelled touch']) {
        await page.locator(slider).scrollIntoViewIfNeeded();
        const at = await page.$eval(slider, (s) => {
          window.__slider = s;
          const box = s.getBoundingClientRect();
          return { left: box.left, width: box.width, x: box.left + box.width * (s.value - s.min) / (s.max - s.min), y: box.top + box.height / 2 };
        });
        const [down, move, end] = how === 'a mouse'
          ? [async (x, y) => { await page.mouse.move(x, y); await page.mouse.down(); }, (x, y) => page.mouse.move(x, y), () => page.mouse.up()]
          : [touch.down, touch.move, touch.cancel];
        await down(at.x, at.y);
        for (const share of [0.55, 0.65, 0.75]) {
          await move(at.left + at.width * share, at.y);
          if (!await page.evaluate(() => window.__slider.isConnected)) throw new Error(`${what} was replaced under ${how}`);
        }
        const dragged = await value();
        await end();
        if (dragged === before) throw new Error(`${how} did not move ${what}`);
        // Undo changes the theme from elsewhere, and the list has to show it
        await page.click('#undo-btn');
        if (await value() !== before) throw new Error(`after ${how} dragged ${what}, Undo left the list at ${await value()}, not ${before}`);
      }
    }
  });
});

testInChrome('a touch the browser cancels ends the drag on the mesh and position pads', async ({ admin }) => {
  await inDesigner(admin, { flags: TWO_GRADIENTS }, async (page) => {
    const touch = await finger(page);
    await page.click('.tab[data-tab="bg"]');
    const pad = async (selector) => {
      await page.locator(selector).scrollIntoViewIfNeeded();
      const box = await page.locator(selector).boundingBox();
      return (x, y) => [box.x + box.width * x / 100, box.y + box.height * y / 100];
    };
    const dots = () => page.$$eval('#mesh-editor-pad .mesh-dot', (all) => all.map((d) => `${d.style.left} ${d.style.top}`));
    const mesh = await pad('#mesh-editor-pad');
    await touch.down(...mesh(20, 20));
    await touch.move(...mesh(40, 60));
    await touch.cancel();
    if ((await dots())[0] !== '40% 60%') throw new Error('the touch did not move the point: ' + await dots());
    // Undo moves the point back, and the pad has to show it
    await page.click('#undo-btn');
    if ((await dots())[0] !== '20% 20%') throw new Error('after a cancelled drag the mesh pad no longer follows the theme: ' + await dots());

    await page.click('.gradient-type-pill[data-gtype="radial"]');
    const center = () => page.$eval('#radial-xy-label', (l) => l.innerText);
    const radial = await pad('#radial-xy-pad');
    await touch.down(...radial(50, 50));
    await touch.move(...radial(25, 75));
    await touch.cancel();
    const moved = await center();
    if (moved === '50%, 50%') throw new Error('the touch did not move the center');
    await page.mouse.move(...radial(80, 20));
    await page.mouse.move(...radial(90, 10));
    if (await center() !== moved) throw new Error(`after a cancelled drag the center follows the mouse without a press: ${await center()}, was ${moved}`);
    await page.click('#undo-btn');
    if (await center() !== '50%, 50%') throw new Error('Undo after the cancelled drag left the center at ' + await center());
  });
});

test('arrow keys and Home move the position pad\'s center, and Tab leaves it', async ({ admin }) => {
  const stops = [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }];
  await inDesigner(admin, { flags: { gradientEnabled: true, gradientType: 'radial', gradientStops: stops } }, async (page) => {
    await page.click('.tab[data-tab="bg"]');
    await tabTo(page, '#radial-xy-pad');
    const expectCenter = async (keys, x, y) => {
      for (const key of keys) await page.keyboard.press(key);
      const label = await page.$eval('#radial-xy-label', (l) => l.innerText);
      if (label !== `${x}%, ${y}%`) throw new Error(`${keys.join(', ')} put the center at ${label}, not ${x}%, ${y}%`);
    };
    await expectCenter(['ArrowRight'], 51, 50);
    await expectCenter(['ArrowDown'], 51, 51);
    await expectCenter(['ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowUp'], 49, 49);
    await expectCenter(['Shift+ArrowLeft', 'Shift+ArrowDown'], 44, 54);
    const expectSaved = (x, y) => waitFor('the saved center', async () => {
      const { gradientRadialPosX, gradientRadialPosY } = (await savedState(admin)).dark;
      return (gradientRadialPosX === x && gradientRadialPosY === y) || `${gradientRadialPosX}, ${gradientRadialPosY}`;
    });
    await expectSaved(44, 54);
    await expectCenter(['Home'], 50, 50);
    await expectSaved(50, 50);
    for (const key of ['Tab', 'Shift+Tab', 'Shift+Tab']) await page.keyboard.press(key);
    if (await page.evaluate(() => document.activeElement.id) === 'radial-xy-pad') throw new Error('Tab does not leave the pad');
  });
});

test('a gradient file dropped on the designer goes to the Gradient gallery', async ({ admin }) => {
  const stops = [{ color: '#112233', position: 0 }, { color: '#445566', position: 100 }];
  await inDesigner(admin, {}, async (page) => {
    const drop = (file) => page.evaluate(({ name, text }) => {
      const data = new DataTransfer();
      data.items.add(new File([text], name, { type: 'application/json' }));
      window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
    }, { name: 'gradient.json', text: JSON.stringify(file) });
    const expectInGallery = (names) => waitFor('the dropped gradients in the gallery', async () => {
      const text = await page.$eval('#gradient-preset-gallery', (g) => g.textContent);
      return names.every((n) => text.includes(n)) || lastToast(page);
    });
    // One gradient, then a list with a mesh in it
    await drop({ name: 'Dropped Linear', type: 'linear', angle: 30, stops });
    await expectInGallery(['Dropped Linear']);
    await drop([
      { name: 'Dropped Radial', type: 'radial', stops },
      { name: 'Dropped Mesh', type: 'mesh', meshPoints: [{ x: 20, y: 20, color: '#ff0000', spread: 50 }, { x: 80, y: 80, color: '#0000ff', spread: 50 }], meshBgColor: '#000000' },
    ]);
    await expectInGallery(['Dropped Linear', 'Dropped Radial', 'Dropped Mesh']);
    if (await cardNames(page)) throw new Error('a gradient went to the theme gallery: ' + await cardNames(page));
  });
});

// A theme whose script names it, so the saved theme tells which one was applied
const scriptedTheme = (name) => themeFile(name, { canvasEnabled: true, canvasScript: `self.onmessage = function () { /* tdp-import ${name} */ };` });
// The shapes a file can have: a theme, a theme with a list beside it that isn't
// a backup, and a backup
const SHAPES = [
  ['a theme', (name) => scriptedTheme(name)],
  ['a theme with a themes list', (name) => ({ ...scriptedTheme(name), themes: [themeFile('Harmless')] })],
  ['a backup', (name) => ({ isLibraryBackup: true, themes: [scriptedTheme(name)] })],
];

// Long enough for a theme that was applied to have been saved
async function expectNoScriptSaved(admin) {
  await new Promise((r) => setTimeout(r, 1500));
  const script = MODES.map(async (m) => ((await savedState(admin))[m] || {}).canvasScript || '');
  const found = (await Promise.all(script)).find((s) => s.includes('tdp-import'));
  if (found) throw new Error('a theme nobody agreed to was applied: ' + found);
}

test('a theme with a script from a file or an address asks before it is applied, and No keeps it in the gallery only', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    const files = {};
    await serveFiles(page, files);
    const ways = [
      ['a file', (name, text) => importFiles(page, THEME_FILES, [{ name: name + '.json', text }])],
      ['an address', (name, text) => { files[name + '.json'] = text; return importAddress(page, `https://example.test/${name}.json`); }],
    ];
    let count = 0;
    for (const [way, bring] of ways) {
      for (const [shape, build] of SHAPES) {
        const name = 'Scripted' + ++count;
        await bring(name, JSON.stringify(build(name)));
        await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS })
          .catch(() => { throw new Error(`${shape} from ${way} was applied without a question`); });
        const question = await page.innerText('#ask-modal');
        if (!question.includes(name) || !/JavaScript/.test(question)) throw new Error(`${shape} from ${way} asked: ${question}`);
        await answerNo(page);
        await waitFor(`${shape} from ${way} in the gallery`, async () => (await cardNames(page)).startsWith(name) || await cardNames(page));
      }
    }
    await expectNoScriptSaved(admin);
    // And yes applies it
    await importFiles(page, THEME_FILES, [{ name: 'agreed.json', text: JSON.stringify(scriptedTheme('Agreed')) }]);
    await showsDialog(page, '#ask-modal');
    await page.click('#ask-modal-confirm-btn');
    await waitFor('the theme agreed to', async () => /tdp-import Agreed/.test((await savedState(admin)).dark.canvasScript) || 'not saved');
  });
});

test('a pasted or linked theme with a script warns of it, and is only applied when told to', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    const ways = [
      ['a paste', (theme) => pasteText(page, JSON.stringify(theme))],
      ['a link', async (theme) => {
        // Another page in between, or only the address after the # would change
        await page.goto(BASE + '/health');
        await page.goto(BASE + ROUTE + '#tdp-import=json:' + encodeURIComponent(Buffer.from(JSON.stringify(theme)).toString('base64url')));
      }],
    ];
    let count = 0;
    for (const [way, bring] of ways) {
      // A link only takes a file with a theme at its top level
      for (const [shape, build] of SHAPES.slice(0, way === 'a link' ? 2 : 3)) {
        const name = 'Scripted' + ++count;
        await bring(build(name));
        await showsDialog(page, '#import-clipboard-modal');
        const offer = await page.innerText('#import-clipboard-modal');
        if (!/Canvas FX animation scripts/.test(offer)) throw new Error(`${shape} from ${way} is offered without a word about its script: ${offer}`);
        await page.click('#clipboard-import-noapply-btn');
        await showsDialog(page, '#import-clipboard-modal', 'hidden');
        await waitFor(`${shape} from ${way} in the gallery`, async () => (await cardNames(page)).startsWith(name) || await cardNames(page));
      }
      // Before the next page load, which would hide what an earlier one applied
      await expectNoScriptSaved(admin);
    }
  });
});

test('loading the same theme from an address twice adds it once', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    // Most settings left out, and one theme without a name: what the gallery
    // holds then differs from the file
    const modes = (h) => ({ dark: { h, c: 40, l: 18 }, light: { h, c: 40, l: 95 } });
    await serveFiles(page, { 'sparse.json': JSON.stringify({ name: 'Sparse', ...modes(30) }), 'nameless.json': JSON.stringify(modes(200)) });
    for (const [url, want] of [['https://example.test/sparse.json', 'Sparse'], ['https://example.test/nameless.json', 'nameless,Sparse']]) {
      await importAddress(page, url);
      await waitFor('the theme in the gallery', async () => (await cardNames(page)) === want || await cardNames(page));
      await answerNo(page);
      await showsDialog(page, '#ask-modal', 'hidden');
      await importAddress(page, url);
      await showsDialog(page, '#import-theme-modal', 'hidden');
      await waitFor(`the second load of ${url}`, async () => /already/i.test(await toastText(page)) || `${await cardNames(page)}, ${await lastToast(page)}`);
      if (await cardNames(page) !== want) throw new Error(`loaded twice, the gallery holds ${await cardNames(page)}`);
    }
  });
});

test('an import file can be up to 16 MB, from a file or an address, and a bigger one is refused', async ({ admin }) => {
  // Spaces after the JSON make a file any size and leave the gallery small
  const sized = (json, mb) => JSON.stringify(json).padEnd(mb * 1024 * 1024);
  const backup = (name) => ({ isLibraryBackup: true, themes: [themeFile(name)] });
  await inDesigner(admin, {}, async (page) => {
    await serveFiles(page, { 'fits.json': sized(backup('FromAddress'), 15.5), 'over.json': sized(backup('OverAddress'), 17) });
    const expectCards = (want, what) => waitFor(what, async () => (await cardNames(page)) === want || `${await cardNames(page)}, ${await lastToast(page)}`);
    await importFiles(page, THEME_FILES, [{ name: 'fits.json', text: sized(backup('FromFile'), 15.5) }]);
    await expectCards('FromFile', 'a 15.5 MB file');
    await answerNo(page);
    await importAddress(page, 'https://example.test/fits.json');
    await expectCards('FromAddress,FromFile', 'a 15.5 MB address');
    await answerNo(page);

    // Its toast says something of its own, so a message from before isn't taken for it
    await page.$eval('#action-toast', (t) => { t.innerText = ''; });
    await importFiles(page, THEME_FILES, [{ name: 'over.json', text: sized(backup('OverFile'), 17) }]);
    await waitFor('a message about a 17 MB file', async () => !!(await toastText(page)) || 'nothing said');
    await importAddress(page, 'https://example.test/over.json');
    await waitFor('a message about a 17 MB address', async () => {
      const status = await page.innerText('#import-url-status');
      return /too large/i.test(status) || status;
    });
    if (await cardNames(page) !== 'FromAddress,FromFile') throw new Error('a 17 MB file was imported: ' + await cardNames(page));
    await page.keyboard.press('Escape');

    // The other galleries' own import dialogs take files the same way
    await page.click('.tab[data-tab="custom"]');
    const snippets = { isCssBackup: true, css_presets: [{ name: 'Big Snippet File', code: '.markdown-prose { letter-spacing: 0.01em; }' }] };
    await importFiles(page, CSS_FILES, [{ name: 'snippets.json', text: sized(snippets, 15.5) }]);
    await waitFor('a snippet from a 15.5 MB file', async () => (await page.$eval('#tab-custom', (t) => t.textContent)).includes('Big Snippet File') || lastToast(page));
  });
});

test('the JSON editors save only what is a theme', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Ember'), themeFile('Lagoon')] } }, async (page) => {
    const notThemes = ['[]', '5', '{"a":1}', 'null', '"text"', '{"name":"No modes"}', '{"name":"Half",'];
    // A Save that isn't there to press is as good as one that refuses
    const save = async (field, button, text) => {
      await page.fill(field, text);
      if (await page.isEnabled(button)) await page.click(button);
    };
    const refuseAll = async (dialog, field, button) => {
      for (const text of notThemes) {
        await save(field, button, text);
        const names = await cardNames(page);
        if (names !== 'Ember,Lagoon') throw new Error(`${dialog} saved ${text}, and the gallery shows: ${names || 'nothing'}`);
        if (!await page.isVisible(dialog)) throw new Error(`${dialog} closed on ${text}, as if it had saved it`);
      }
    };
    await page.click('#save-snapshot-btn');
    await showsDialog(page, '#save-modal');
    await page.click('#save-json-edit-btn');
    await showsDialog(page, '#save-json-edit-modal');
    await refuseAll('#save-json-edit-modal', '#save-json-edit-textarea', '#save-json-save-btn');
    await save('#save-json-edit-textarea', '#save-json-save-btn', JSON.stringify(themeFile('Typed')));
    await showsDialog(page, '#save-json-edit-modal', 'hidden');
    if (await cardNames(page) !== 'Typed,Ember,Lagoon') throw new Error('a theme typed in the editor gave: ' + await cardNames(page));
    await page.focus('#snapshot-list .preset-btn[data-index="0"] .delete-snapshot');
    await page.keyboard.press('Enter');
    await page.click('#confirm-delete-btn');

    await page.focus('#snapshot-list .preset-btn[data-index="0"] .edit-snapshot');
    await page.keyboard.press('Enter');
    await showsDialog(page, '#rename-modal');
    // The name field takes focus a moment after the dialog opens, and would
    // take it from an editor opened before that
    await page.waitForFunction(() => document.activeElement.id === 'rename-input', null, { timeout: WAIT_MS });
    await page.click('#snapshot-json-edit-btn');
    await showsDialog(page, '#snapshot-json-edit-modal');
    await refuseAll('#snapshot-json-edit-modal', '#snapshot-json-edit-textarea', '#snapshot-json-save-btn');
    await save('#snapshot-json-edit-textarea', '#snapshot-json-save-btn', JSON.stringify(themeFile('Embers')));
    await showsDialog(page, '#snapshot-json-edit-modal', 'hidden');
    if (await cardNames(page) !== 'Embers,Lagoon') throw new Error('a theme edited as JSON gave: ' + await cardNames(page));
    await waitFor('the edited gallery saved', async () => (await libraryNames(admin)).join() === 'Embers,Lagoon' || await libraryNames(admin));
  });
});

// ── The designer's saves, drafts, undo, gallery marks and several designers at once ──

// Every page closed first, so no designer's late save lands after the clean-up
async function leaveInstanceClean(admin) {
  for (const context of browser.contexts()) await context.close();
  await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots: [] }) }, admin);
  await saveTheme(admin, markerTheme('instance'));
}

async function leaveUserClean(user) {
  for (const context of browser.contexts()) await context.close();
  await api('POST', ROUTE + '/me', { reset: true, wipe_library: true }, user);
}

// The user's own theme as the server delivers it, {} when there is none
async function savedPersonalState(user) {
  const res = await fetch(BASE + ROUTE + '/me/state.json', { headers: { Authorization: 'Bearer ' + user }, cache: 'no-store' });
  return res.json();
}

async function savedGallery(token, personal) {
  return (await api('GET', ROUTE + (personal ? '/me' : '') + '/library.json', undefined, token)).json || {};
}

// A marker theme whose modes take the settings given for them
function themeWithModes(perMode, flags = {}) {
  const theme = markerTheme('instance', flags);
  const state = JSON.parse(theme.state);
  Object.entries(perMode).forEach(([m, d]) => Object.assign(state[m], d));
  return { ...theme, state: JSON.stringify(state) };
}

// A gallery of themes that differ in hue, so a save shows which one it came from
async function saveGalleryOf(token, hues, extra = {}) {
  const live = JSON.parse(markerTheme('instance').state);
  const snapshots = Object.entries(hues).map(([name, h]) => ({ name, ...Object.fromEntries(MODES.map((m) => [m, { ...live[m], h }])) }));
  const res = await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify({ snapshots, ...extra }) }, token);
  if (res.status !== 200) throw new Error('Could not save the gallery: ' + JSON.stringify(res.json));
}

const actionToast = (page) => page.$eval('#action-toast', (t) => t.innerText);
// The buttons on a card take a click only once the pointer is on the card
async function cardButton(button) {
  const card = button.locator('xpath=ancestor::*[contains(@class, "preset-btn") or contains(@class, "gradient-preset-chip")][1]');
  // The button is only there under the pointer. A scroll on the way to it takes
  // the card away, and the pointer has to go there again
  for (let i = 0; i < 3; i++) {
    await card.hover();
    if (await button.click({ timeout: 5000 }).then(() => true, () => false)) return;
  }
  await card.hover();
  await button.click();
}
const clickById = (page, id) => page.evaluate((i) => document.getElementById(i).click(), id);
const clickMode = (page, mode) => page.evaluate((m) => document.querySelector(`.mode-btn[data-mode="${m}"]`).click(), mode);
const shownModes = (page) => page.$$eval('.mode-btn', (bs) => bs.filter((b) => getComputedStyle(b).display !== 'none').map((b) => b.dataset.mode));
const galleryCard = (list, name) => `${list} .preset-btn[aria-label="${name}"]`;
const shownCards = (page, list) => page.$$eval(list + ' .preset-btn', (cs) => cs.map((c) => c.getAttribute('aria-label')).join(', '));
// The cards marked as in use, by the name they show
const markedCards = (page, list) => page.$$eval(list + ' .preset-btn.active-theme', (cs) => cs.map((c) => c.getAttribute('aria-label')).join(', ') || 'none');

function typeInto(page, editor, text) {
  return page.evaluate(([id, t]) => {
    const e = document.getElementById(id);
    e.value = t;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  }, [editor, text]);
}

// Clicks a gallery theme's card and applies all of it to every mode offered
async function applyGalleryTheme(page, name) {
  await page.click(galleryCard('#snapshot-list', name) + ' .card-apply');
  await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
  await page.click('#confirm-sync-btn');
  await page.waitForSelector('#sync-modal', { state: 'hidden', timeout: WAIT_MS });
}

async function deleteCard(page, list, name, dialog = '#delete-modal', confirm = '#confirm-delete-btn') {
  await page.click(galleryCard(list, name) + ' .delete-snapshot');
  await page.waitForSelector(dialog, { state: 'visible', timeout: WAIT_MS });
  const asked = await page.$eval(dialog, (d) => d.innerText);
  if (!asked.includes(name)) throw new Error(`the × on ${name} asks: ${asked.replace(/\s+/g, ' ')}`);
  await page.click(confirm);
  await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
}

// A designer that notes when it loaded (page.loads) and every save it sent
// (page.posts), opened without the web fonts it asks Google for: a slow answer
// there holds the page's load up for half a minute. `before` sets the page up.
async function openWatchedDesigner(token, query = '', before) {
  const page = await openPage({ token });
  await watchDesigner(page, token);
  if (before) await before(page);
  await page.goto(BASE + ROUTE + query);
  await designerSettled(page);
  return page;
}

async function watchDesigner(page, token) {
  await page.context().addCookies([{ name: 'token', value: token, url: BASE }]);
  await page.context().route(/^https:\/\/fonts\./, (route) => route.abort());
  Object.assign(page, { loads: [], posts: [], onTheWay: new Set(), lastSaveAt: 0, streams: 0 });
  const isSave = (r) => r.method() === 'POST' && [ROUTE, ROUTE + '/me'].includes(new URL(r.url()).pathname);
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) {
      page.loads.push(Date.now());
      page.onTheWay.clear();
      page.streams = 0;
    } else if (isSave(r)) {
      page.posts.push(r.postDataJSON() || {});
      page.onTheWay.add(r);
    } else return;
    page.lastSaveAt = Date.now();
  });
  const answered = (r) => { if (page.onTheWay.delete(r)) page.lastSaveAt = Date.now(); };
  page.on('requestfinished', answered);
  page.on('requestfailed', answered);
  page.on('response', (r) => { if (/\/events\?.*_badge=/.test(r.url())) page.streams++; });
}

// Open, listening for other designers' saves, and done with the save it makes as it opens
async function designerSettled(page) {
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  await waitFor('the designer settling', async () =>
    (page.streams > 0 && !page.onTheWay.size && Date.now() - page.lastSaveAt > 1200) || { streams: page.streams, saving: page.onTheWay.size });
}

test('a change made with only the mouse wheel reaches another open designer', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    // It opens on the tab with the sliders, as it was left there, so nothing has to be clicked
    const wheel = await openWatchedDesigner(admin, '', (page) => page.addInitScript((key) => { sessionStorage.setItem(key, 'lch'); }, 'owui_theme_tool_tab'));
    const other = await openWatchedDesigner(admin);
    const loads = other.loads.length, box = await wheel.locator('#sl-h').boundingBox();
    await wheel.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await wheel.mouse.wheel(0, -100);
    await waitFor('the change made with the wheel', async () => { const { dark } = await savedState(admin); return dark.h === 121 || dark.h; });
    await waitFor('the other designer\'s reload', async () => other.loads.length > loads || 'not reloaded', 20000);
    await designerSettled(other);
    const shown = await other.evaluate(() => document.getElementById('sl-h').value);
    if (shown !== '121') throw new Error('the other designer shows hue ' + shown);
    for (const page of [wheel, other]) expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('text typed in one mode is saved in that mode after a quick switch to another', async ({ admin }) => {
  try {
    await saveTheme(admin, themeWithModes({ dark: { customCSS: '/* dark */' }, light: { customCSS: '/* light */' } }, { customCssEnabled: true, autoScope: false }));
    const page = await openWatchedDesigner(admin);
    const editor = () => page.$eval('#custom-css-editor', (e) => e.value);
    const expectSaved = (dark, light, label) => waitFor(label, async () => {
      const s = await savedState(admin);
      return (s.dark.customCSS === dark && s.light.customCSS === light) || { dark: s.dark.customCSS, light: s.light.customCSS };
    }, 8000);
    // All in one go, long before the editor applies what it was given
    const typeAndSwitch = (text, mode, then) => page.evaluate(([t, m, next]) => {
      const e = document.getElementById('custom-css-editor');
      const type = (v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
      type(t);
      document.querySelector(`.mode-btn[data-mode="${m}"]`).click();
      if (next !== undefined) type(next);
    }, [text, mode, then]);

    await typeAndSwitch('/* typed in Dark */', 'light');
    await expectSaved('/* typed in Dark */', '/* light */', 'text typed in Dark before a click on Light');
    if (await editor() !== '/* light */') throw new Error('Light\'s editor shows ' + JSON.stringify(await editor()));
    // Typing goes on in the other mode before the first text was applied
    await typeAndSwitch('/* typed in Light */', 'dark', '/* typed in Dark again */');
    await expectSaved('/* typed in Dark again */', '/* typed in Light */', 'text typed in Light, then in Dark');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a Publish the server turns down says why, also when the answer is a proxy\'s HTML page, and the draft stays', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openWatchedDesigner(admin);
    let answer = null;
    await page.route((url) => url.pathname === ROUTE, (route) =>
      (route.request().method() === 'POST' && answer) ? route.fulfill(answer) : route.continue());
    await clickById(page, 'draft-switch');
    await flipCustomCss(page);
    for (const [from, reply, reason] of [
      ['a proxy', { status: 413, contentType: 'text/html', body: '<html><body><h1>Request Entity Too Large</h1></body></html>' }, /413/],
      ['the function', { status: 400, contentType: 'application/json', body: '{"error":"refused for the test"}' }, /refused for the test/],
    ]) {
      answer = reply;
      await clickById(page, 'draft-publish-btn');
      let said = '';
      await waitFor(`the reason ${from} gave`, async () => reason.test(said = await actionToast(page) || said) || said, 5000);
      if (!await inDraft(page)) throw new Error(`the designer left Draft after ${from} turned the Publish down`);
      if ((await savedState(admin)).dark.customCssEnabled === true) throw new Error('the refused Publish was saved');
    }
    // Still there to publish once the server takes it
    answer = null;
    await clickById(page, 'draft-publish-btn');
    await waitFor('the draft published', async () => (await savedState(admin)).dark.customCssEnabled === true || 'not saved');
    await waitFor('Draft off after the Publish', async () => !await inDraft(page) || 'still in Draft');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a save reloads the other open designer once, five seconds apart at least, and a designer that opens reloads none', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const first = await openWatchedDesigner(admin);
    first.loads.length = 0;
    // Not what a designer writes for it, so the second one saves as it opens
    await saveTheme(admin, markerTheme('elsewhere'));
    const second = await openWatchedDesigner(admin);
    if (!second.posts.some((p) => p.css)) throw new Error('the second designer saved nothing as it opened');
    // Longer than a reload waits for the page to be idle
    await new Promise((r) => setTimeout(r, 3000));
    if (first.loads.length) throw new Error('a designer that opened reloaded the other one');

    // Someone works in the first: the second follows, and its own opening doesn't come back
    second.loads.length = 0;
    await first.mouse.click(5, 5);
    await flipCustomCss(first);
    await waitFor('the second designer following a save', async () => second.loads.length === 1 || second.loads.length);
    await waitFor('its live connection after the reload', async () => second.streams > 0 || 'none');
    await flipCustomCss(first);
    await waitFor('the second designer following the next save', async () => second.loads.length === 2 || second.loads.length);
    const apart = second.loads[1] - second.loads[0];
    // Five seconds, less what a busy machine takes to note a load
    if (apart < 4000) throw new Error(`it reloaded twice within ${apart}ms`);
    // Past the time in which one more reload would have come
    await new Promise((r) => setTimeout(r, 6500));
    if (first.loads.length || second.loads.length !== 2) throw new Error(`the first designer reloaded ${first.loads.length} times, the second ${second.loads.length} times for two saves`);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a save carries the theme the designer shows, with an older copy in the browser\'s storage and with storage that takes nothing', async ({ admin }) => {
  const OLD = JSON.stringify(JSON.parse(markerTheme('old', { h: 10 }).state));
  const setHue = (page, h) => page.evaluate((v) => {
    const s = document.getElementById('sl-h');
    s.value = v;
    s.dispatchEvent(new Event('input'));
    s.dispatchEvent(new Event('change'));
  }, String(h));
  const hues = async () => { const s = await savedState(admin); return `${s.dark.h} and ${s.light.h}`; };
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const full = await openWatchedDesigner(admin, '', (page) => page.addInitScript((old) => {
      try { localStorage.setItem('owui_dev_theme_v1', old); } catch (e) { /* a frame without storage */ }
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (this === window.sessionStorage) return set.call(this, k, v);
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
      };
    }, OLD));
    if (await hues() !== '120 and 120') throw new Error('opening the designer over full storage saved hues ' + await hues());
    await setHue(full, 200);
    await waitFor('the slider saved over full storage', async () => (await hues()) === '200 and 120' || await hues(), 6000);
    if (full.errors.length) throw new Error('page errors: ' + full.errors.join(' | '));
    await full.context().close();

    // Another Open WebUI tab writes the server's last state into the same key
    // while the designer's save waits for the slider to stop
    const page = await openWatchedDesigner(admin);
    await page.evaluate((old) => {
      const s = document.getElementById('sl-h');
      for (const v of ['150', '205']) { s.value = v; s.dispatchEvent(new Event('input')); }
      localStorage.setItem('owui_dev_theme_v1', old);
    }, OLD);
    await waitFor('the slider saved over another tab\'s older copy', async () => (await hues()) === '205 and 120' || await hues(), 6000);
    // The CSS saved with it is the same theme's: a generated accent follows the hue
    const css = await (await fetch(BASE + ROUTE + '/theme.css', { cache: 'no-store' })).text();
    if (!/--tdp-accent: oklch\([\d.]+ [\d.]+ 205(\.0)?\)/.test(css)) throw new Error('the saved CSS isn\'t the saved theme\'s: ' + (css.match(/--tdp-accent: [^;]*/g) || []).join(' '));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('opening the personal designer and clicking through its modes saves nothing, and the admin\'s next theme still arrives', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    await leaveUserClean(user);
    const page = await openWatchedDesigner(user, '?scope=me');
    for (const mode of [...await shownModes(page), 'dark']) {
      await page.click(`.mode-btn[data-mode="${mode}"]`);
      await new Promise((r) => setTimeout(r, 400));
    }
    await new Promise((r) => setTimeout(r, 1500));
    // The built-in animations may go into the user's own gallery; the theme may not
    if (page.posts.some((p) => p.css || p.state)) throw new Error('looking at the modes saved the instance theme as the user\'s own');
    if ((await savedPersonalState(user)).dark) throw new Error('looking at the modes made a personal theme');
    const app = await openPage({ token: user });
    await app.goto(BASE + '/');
    await loaderReady(app);
    await expectParts(app, { vars: 'instance' });
    await saveTheme(admin, markerTheme('changed', { h: 60 }));
    await expectParts(app, { vars: 'changed' }, 'the admin\'s next theme');

    // A change does make the theme the user's own
    await flipCustomCss(page);
    await waitFor('the personal theme once something changed', async () => !!(await savedPersonalState(user)).dark || 'none');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('theme saves go out one at a time, gallery saves too, and the last change is what stays', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveGalleryOf(admin, { Ember: 20, Lagoon: 190, Moss: 130 });
    const page = await openWatchedDesigner(admin);
    const sent = { theme: [], gallery: [] }, onTheWay = { theme: 0, gallery: 0 }, together = new Set();
    await page.route((url) => url.pathname === ROUTE, async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      const body = route.request().postDataJSON();
      const kind = body.library ? 'gallery' : 'theme';
      sent[kind].push(body);
      if (++onTheWay[kind] > 1) together.add(kind);
      // The first save of each kind is slow to arrive, the later ones aren't
      if (sent[kind].length === 1) await new Promise((r) => setTimeout(r, 2500));
      const res = await route.fetch().catch(() => null);
      onTheWay[kind]--;
      if (res) await route.fulfill({ response: res }).catch(() => {});
    });
    const setHue = (h) => page.evaluate((v) => {
      const s = document.getElementById('sl-h');
      s.value = v;
      s.dispatchEvent(new Event('input'));
      s.dispatchEvent(new Event('change'));
    }, h);
    await setHue('100');
    await deleteCard(page, '#snapshot-list', 'Ember');
    await waitFor('the first save of each kind', async () => (sent.theme.length > 0 && sent.gallery.length > 0) || { theme: sent.theme.length, gallery: sent.gallery.length });
    await setHue('200');
    await deleteCard(page, '#snapshot-list', 'Lagoon');
    await waitFor('every save landed', async () => (sent.gallery.length > 1 && !onTheWay.gallery && !onTheWay.theme &&
      JSON.parse(sent.theme[sent.theme.length - 1].state).dark.h === 200) || { theme: sent.theme.length, gallery: sent.gallery.length, onTheWay });
    await new Promise((r) => setTimeout(r, 1000));
    const problems = [...together].map((kind) => `a ${kind} save went out while the one before was still on its way`);
    const hue = (await savedState(admin)).dark.h, names = await libraryNames(admin);
    if (hue !== 200) problems.push(`the saved hue is ${hue}, the last one set 200`);
    if (names.join() !== 'Moss') problems.push(`the saved gallery is ${names}, what was left is Moss`);
    if (problems.length) throw new Error(problems.join('; '));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('the mark on the gallery theme in use stays on it through adds, deletes, Undo, Redo and a reload, in every mode', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveGalleryOf(admin, { Ember: 20, Moss: 130, Reef: 170, Lagoon: 190 });
    const page = await openWatchedDesigner(admin);
    const expectMark = async (name, when) => {
      for (const mode of ['light', 'dark']) {
        await clickMode(page, mode);
        const marked = await markedCards(page, '#snapshot-list');
        if (marked !== name) throw new Error(`${when}, ${mode} marks ${marked}, not ${name}`);
      }
    };
    // What the server holds: each mode's note, looked up in the saved gallery
    const expectSavedMark = (name, gallery, when) => waitFor(when, async () => {
      const refs = (await savedState(admin))._activeThemeRef || {}, names = await libraryNames(admin);
      const got = ['dark', 'light'].map((m) => refs[m] && refs[m].type === 'snapshot' ? names[refs[m].id] : null);
      return (names.join() === gallery && got.every((n) => n === name)) || { got, names };
    }, 8000);

    await applyGalleryTheme(page, 'Reef');
    await applyGalleryTheme(page, 'Lagoon');
    await expectMark('Lagoon', 'after applying it');
    await deleteCard(page, '#snapshot-list', 'Ember');
    await expectMark('Lagoon', 'after deleting the first theme');
    await expectSavedMark('Lagoon', 'Moss,Reef,Lagoon', 'the saved mark after deleting the first theme');
    await clickById(page, 'undo-btn');
    await expectMark('Reef', 'after Undo');
    await clickById(page, 'redo-btn');
    await expectMark('Lagoon', 'after Redo');

    // Adding one puts it first; saving it marks it in the mode being edited only
    await clickById(page, 'save-snapshot-btn');
    await page.fill('#theme-name-input', 'Zest');
    await page.click('#confirm-save-btn');
    await clickMode(page, 'light');
    if (await markedCards(page, '#snapshot-list') !== 'Lagoon') throw new Error('after adding a theme, light marks ' + await markedCards(page, '#snapshot-list'));
    await clickById(page, 'undo-btn');
    await expectMark('Reef', 'after adding a theme and Undo');

    // Nothing else changes after this delete, so only the moved mark can be saved
    await expectSavedMark('Reef', 'Zest,Moss,Reef,Lagoon', 'the saved mark after Undo');
    await deleteCard(page, '#snapshot-list', 'Moss');
    await expectSavedMark('Reef', 'Zest,Reef,Lagoon', 'the saved mark after deleting another theme');
    await page.reload();
    await designerSettled(page);
    await expectMark('Reef', 'after a reload');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('saving, deleting and renaming a snippet or an animation marks the one in use now', async ({ admin }) => {
  const KINDS = [
    { what: 'snippet', tab: 'custom', editor: 'custom-css-editor', save: 'save-css-btn', name: '#css-name-input', confirm: '#confirm-save-css-btn',
      list: '#css-preset-gallery', del: ['#delete-css-modal', '#confirm-delete-css-btn'], rename: ['#rename-css-input', '#confirm-rename-css-btn'],
      field: 'css_presets', note: '_activeCssRef', text: (n) => `.tdp-test-${n} { color: inherit; }` },
    { what: 'animation', tab: 'canvas', editor: 'canvas-fx-editor', save: 'save-canvas-btn', name: '#canvas-name-input', confirm: '#confirm-save-canvas-btn',
      list: '#canvas-preset-gallery', del: ['#delete-canvas-modal', '#confirm-delete-canvas-btn'], rename: ['#rename-canvas-input', '#confirm-rename-canvas-btn'],
      field: 'canvas_presets', note: '_activeCanvasRef', text: (n) => `self.onmessage = function () { /* ${n} */ };` },
  ];
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveGalleryOf(admin, { Ember: 20 });
    const page = await openWatchedDesigner(admin);
    // Another theme loaded, and Undo and Redo, so nothing is as it was when the page opened
    await applyGalleryTheme(page, 'Ember');
    const undoRedo = async () => { await clickById(page, 'undo-btn'); await clickById(page, 'redo-btn'); };
    await undoRedo();
    const problems = [];
    for (const k of KINDS) {
      const expectMark = async (name, when) => {
        const marked = await markedCards(page, k.list);
        if (marked !== name) problems.push(`${when}, the marked ${k.what} is ${marked}, not ${name}`);
      };
      await page.click(`.tab[data-tab="${k.tab}"]`);
      for (const name of ['One', 'Two']) {
        await typeInto(page, k.editor, k.text(name));
        // Past the half second the editor waits before it applies text
        await new Promise((r) => setTimeout(r, 1500));
        await page.click('#' + k.save);
        await page.fill(k.name, name);
        await page.click(k.confirm);
        await expectMark(name, `after saving ${name}`);
      }
      await waitFor(`the saved mark on the ${k.what}`, async () => {
        const at = ((await savedState(admin))[k.note] || {}).dark;
        const saved = ((await savedGallery(admin))[k.field] || [])[at];
        return (saved && saved.name === 'Two') || { at, saved: saved && saved.name };
      }, 6000).catch((e) => problems.push(e.message));
      await undoRedo();
      await deleteCard(page, k.list, 'One', ...k.del);
      await expectMark('Two', 'after deleting One');
      await page.click(galleryCard(k.list, 'Two') + ' .edit-snapshot');
      await page.waitForSelector(k.rename[0], { state: 'visible', timeout: WAIT_MS });
      await page.fill(k.rename[0], 'Second');
      await page.click(k.rename[1]);
      await expectMark('Second', 'after renaming Two');
    }
    if (problems.length) throw new Error(problems.join('; '));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('with a gallery sorted or searched, a click and the mark go to the card shown', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    // Every position differs once sorted by name
    await saveGalleryOf(admin, { Moss: 130, Lagoon: 190, Ember: 20 }, {
      css_presets: ['Cherry', 'Apple', 'Banana'].map((name) => ({ name, code: `.tdp-${name.toLowerCase()} { color: inherit; }` })),
    });
    const page = await openWatchedDesigner(admin);
    const problems = [];
    const expect = async (what, got, want) => { if (await got !== want) problems.push(`${what}: ${await got}, not ${want}`); };

    await page.click('#theme-sort-btn');
    await expect('themes sorted by name', shownCards(page, '#snapshot-list'), 'Ember, Lagoon, Moss');
    await applyGalleryTheme(page, 'Moss');
    await waitFor('the hue of the theme clicked', async () => (await savedState(admin)).dark.h === 130 || (await savedState(admin)).dark.h, 6000).catch((e) => problems.push(e.message));
    await expect('the theme marked after a click on Moss', markedCards(page, '#snapshot-list'), 'Moss');
    await page.click('#theme-search-toggle-btn');
    await page.fill('#theme-search-input', 'emb');
    await expect('themes found', shownCards(page, '#snapshot-list'), 'Ember');
    await deleteCard(page, '#snapshot-list', 'Ember');
    // The order on the server is the one the gallery had
    await waitFor('the gallery after deleting the theme found', async () => (await libraryNames(admin)).join() === 'Moss,Lagoon' || await libraryNames(admin), 6000).catch((e) => problems.push(e.message));
    await page.fill('#theme-search-input', '');
    await expect('the theme marked after the search', markedCards(page, '#snapshot-list'), 'Moss');

    await page.click('.tab[data-tab="custom"]');
    await page.click('#css-sort-btn');
    await expect('snippets sorted by name', shownCards(page, '#css-preset-gallery'), 'Apple, Banana, Cherry');
    await page.click(galleryCard('#css-preset-gallery', 'Cherry') + ' .card-apply');
    await expect('the snippet loaded by a click on Cherry', page.$eval('#custom-css-editor', (e) => e.value), '.tdp-cherry { color: inherit; }');
    await expect('the snippet marked after a click on Cherry', markedCards(page, '#css-preset-gallery'), 'Cherry');
    await page.click('#css-search-toggle-btn');
    await page.fill('#css-search-input', 'app');
    await expect('snippets found', shownCards(page, '#css-preset-gallery'), 'Apple');
    await deleteCard(page, '#css-preset-gallery', 'Apple', '#delete-css-modal', '#confirm-delete-css-btn');
    const snippets = async () => ((await savedGallery(admin)).css_presets || []).map((p) => p.name).join();
    await waitFor('the snippets after deleting the one found', async () => (await snippets()) === 'Cherry,Banana' || await snippets(), 6000).catch((e) => problems.push(e.message));
    if (problems.length) throw new Error(problems.join('; '));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('an answer from the AI Consultant that comes after Cancel or Escape changes nothing', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const page = await openWatchedDesigner(admin);
    // Each question waits until the test lets its answer through
    const asked = [];
    await page.route((url) => url.pathname === ROUTE + '/consult', (route) => new Promise((sent) => {
      asked.push((hue) => route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ hue, chroma: 18, lightness: 14, gradient: true, name: 'Answer ' + hue }) }).catch(() => {}).then(sent));
    }));
    const ask = async (n) => {
      await clickById(page, 'ai-consult-btn');
      await page.fill('#ai-consult-input', 'warm copper');
      await page.click('#ai-consult-go');
      await waitFor(`question ${n}`, async () => asked.length === n || asked.length);
    };
    const hue = () => page.$eval('#sl-h', (s) => s.value);
    const closed = () => page.waitForSelector('#ai-consult-modal', { state: 'hidden', timeout: WAIT_MS });
    for (const [n, how, leave] of [[1, 'Cancel', () => page.click('#ai-consult-cancel')], [2, 'Escape', () => page.keyboard.press('Escape')]]) {
      await ask(n);
      await leave();
      await closed();
      await asked[n - 1](20 + n);
      await new Promise((r) => setTimeout(r, 1200));
      if (await hue() !== '120' || (await savedState(admin)).dark.h !== 120) throw new Error(`the answer after ${how} set the hue to ${await hue()}, saved ${(await savedState(admin)).dark.h}`);
    }
    // One given up on doesn't stand in for the next one's answer either
    await ask(3);
    await page.click('#ai-consult-cancel');
    await closed();
    await ask(4);
    await asked[2](23);
    await new Promise((r) => setTimeout(r, 800));
    if (await hue() !== '120') throw new Error('the answer to the question given up on was taken for the next one\'s');
    await asked[3](24);
    await waitFor('the answer waited for', async () => (await savedState(admin)).dark.h === 24 || (await savedState(admin)).dark.h);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

// The link a Launcher before 2.0 opened the designer with: a few colors
async function oldLauncherLink(token, hue) {
  const crypto = require('crypto');
  const me = await api('GET', '/api/v1/auths/', undefined, token);
  const prefix = 'tdp-apply.v1.';
  const body = Buffer.from(JSON.stringify({ u: me.json.id, x: Math.floor(Date.now() / 1000) + 300, s: 'everyone', h: hue, c: 12, l: 18, g: false, n: 'From a chat', m: 'all' })).toString('base64url');
  const signed = prefix + body + '.' + crypto.createHmac('sha256', process.env.WEBUI_SECRET_KEY || 'tests').update(prefix + body).digest('base64url');
  return '?apply=' + encodeURIComponent(signed);
}

test('Undo of a chat theme from before an update to 1.30 says it has nothing to put back and changes nothing', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    let page, kept;
    const { dark, light } = { ...await savedState(admin) }, theme = { name: 'Harbor', version: '1.0.0', dark: { ...dark, h: 210 }, light: { ...light, h: 210 } };
    const [applied, undone] = await applyChatTheme(admin, theme, true, {
      before: (p) => { page = p; },
      // The record as 1.29 wrote it
      between: async () => {
        kept = await savedState(admin);
        await page.evaluate(() => {
          const [name] = Object.keys(sessionStorage).filter((key) => key.startsWith('owui_tdp_chat_before_'));
          const { modes, refs, ...rest } = JSON.parse(sessionStorage.getItem(name));
          sessionStorage.setItem(name, JSON.stringify({ ...rest, state: { themeData: modes, activeThemeRef: refs.theme } }));
        });
      },
    });
    if (applied.status !== 'applied') throw new Error('not applied: ' + JSON.stringify(applied));
    if (undone.status !== 'error' || !/no longer has the theme from before/.test(JSON.stringify(undone))) throw new Error('Undo answered ' + JSON.stringify(undone));
    const now = await savedState(admin);
    if (kept.dark.h !== 210 || now.dark.h !== 210) throw new Error(`the hue was ${kept.dark.h} and is ${now.dark.h}, the chat theme has 210`);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a link of a Launcher before 2.0 changes nothing, and the designer says to update the Launcher', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const page = await openWatchedDesigner(admin, await oldLauncherLink(admin, 30));
    await expectToast(page, /old version of the Theme Designer Pro Launcher.*Update the Launcher/);
    await pause(1000);
    const hue = [(await savedState(admin)).dark.h, await page.$eval('#sl-h', (s) => s.value)].join();
    if (hue !== '120,120') throw new Error(`the hues saved and shown are ${hue}`);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a theme an older Launcher left in the browser is offered to its owner, and saved nowhere until they take it', async ({ admin, user }) => {
  const NAME = 'From the Theme Designer Pro Tool';
  const tool = markerTheme('fromtool', { h: 33 });
  // A browser that has the older Launcher's theme and hasn't met this function yet
  const returning = () => openWatchedDesigner(user, '?scope=me', async (page) => {
    await page.addInitScript((t) => {
      if (sessionStorage.getItem('tdp-test-planted')) return;
      sessionStorage.setItem('tdp-test-planted', '1');
      localStorage.setItem('owui_dev_theme_v1', t.state);
      localStorage.setItem('owui_dev_theme_v1_css', t.css);
    }, tool);
    // Any page of Open WebUI first, which shows the instance theme from now on
    await page.goto(BASE + '/');
    await loaderReady(page);
    await expectParts(page, { vars: 'instance' }, 'the instance theme over the older Launcher\'s');
    // Left while it still loads, Open WebUI's own code throws over the answers it no longer gets
    const errors = page.errors.length;
    await page.goto(BASE + '/health');
    page.errors.length = errors;
  });
  // The built-in animations may go into the user's gallery meanwhile
  const saved = (page) => page.posts.some((p) => p.css || p.state || (p.library || '').includes(NAME));
  const offer = (page) => page.$('#tdp-tool-offer');
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    await leaveUserClean(user);
    const page = await returning();
    if (saved(page) || (await savedPersonalState(user)).dark) throw new Error('the theme was saved before anyone took it');
    if (!await offer(page)) throw new Error('the theme isn\'t offered');
    // Declined, it stays away and unsaved
    await page.click('#tdp-tool-offer >> text=Not now');
    await page.reload();
    await designerSettled(page);
    if (await offer(page)) throw new Error('declined, the theme is offered again');
    if (saved(page)) throw new Error('declining the theme saved something');
    await page.context().close();

    const taker = await returning();
    await taker.click('#tdp-tool-offer >> text=Start from it');
    await waitFor('the theme in its owner\'s gallery', async () => {
      const names = ((await savedGallery(user, true)).snapshots || []).map((t) => t.name);
      return names.join() === NAME || names;
    });
    const mine = await savedPersonalState(user);
    if (!mine.dark || mine.dark.h !== 33) throw new Error('taken, the personal theme is ' + JSON.stringify(mine.dark));
    // Theirs alone: everyone else's theme and gallery stay as they were
    const everyone = await savedState(admin);
    if (everyone.dark.h !== 120) throw new Error('the theme was published to everyone: hue ' + everyone.dark.h);
    if ((await libraryNames(admin)).includes(NAME)) throw new Error('the theme went into the admin\'s gallery');
    await designerSettled(taker);
    if (await offer(taker)) throw new Error('taken, the theme is offered again');
    if (await markedCards(taker, '#snapshot-list') !== NAME) throw new Error('the gallery marks ' + await markedCards(taker, '#snapshot-list'));
    if (taker.errors.length) throw new Error('page errors: ' + taker.errors.join(' | '));
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('after a reset in one designer the other goes on saving, and an open page goes on following', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const other = await openWatchedDesigner(admin);
    const resetter = await openWatchedDesigner(admin);
    const app = await openPage({ token: admin });
    await app.goto(BASE + '/');
    await loaderReady(app);
    await app.evaluate(() => { window.__tdpSamePage = true; });
    const badge = () => other.$eval('#inactive-badge-text', (b) => b.innerText).catch(() => '');
    // The admin closes that tab once it reset: reloaded, it would save again,
    // and that alone lifts the hold of a designer that took the reset for "off"
    await resetter.route((url) => url.pathname === ROUTE, (route) => route.request().isNavigationRequest() ? route.abort() : route.continue());
    other.loads.length = 0;
    await resetter.evaluate(() => {
      document.getElementById('factory-reset-btn').click();
      document.getElementById('factory-backup-cb').checked = false;
      document.getElementById('confirm-factory-reset-btn').click();
    });
    await waitFor('the other designer hearing of the reset', async () => other.loads.length > 0 || /inactive/i.test(await badge()) || 'nothing');
    await designerSettled(other);
    await flipCustomCss(other);
    await waitFor('the change made after the reset saved', async () => {
      const dark = (await savedState(admin)).dark;
      return (dark && dark.customCssEnabled === true) || { saved: dark ? dark.customCssEnabled : 'no theme', badge: await badge(), draft: await inDraft(other) };
    }, 6000);
    if (await inDraft(other) || /inactive/i.test(await badge())) throw new Error(`the other designer took the reset for the function being off: ${await badge()}`);
    await saveTheme(admin, markerTheme('after'));
    await expectParts(app, { vars: 'after' }, 'the next theme on a page open since before the reset');
    if (!await app.evaluate(() => window.__tdpSamePage === true)) throw new Error('the page reloaded');
    if (other.errors.length) throw new Error('page errors: ' + other.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('saving to the gallery, Reset Mode and Factory Reset right after typing act on what was typed', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openWatchedDesigner(admin);
    const problems = [];
    // Types and presses the buttons in one go, long before the editor applies what it was given
    const typeThen = (text, ids, name) => page.evaluate(([t, buttons, n]) => {
      const e = document.getElementById('custom-css-editor');
      e.value = t;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      for (const id of buttons) {
        if (id === 'confirm-save-btn') document.getElementById('theme-name-input').value = n;
        document.getElementById(id).click();
      }
    }, [text, ids, name]);
    const liveCss = async () => (await savedState(admin)).dark.customCSS || '';

    await typeThen('/* typed, then saved */', ['save-snapshot-btn', 'confirm-save-btn'], 'Typed');
    await waitFor('the theme in the gallery', async () => (await libraryNames(admin)).join() === 'Typed' || await libraryNames(admin));
    const entry = (await savedGallery(admin)).snapshots[0].dark.customCSS || '';
    if (entry !== '/* typed, then saved */') problems.push('the gallery theme has the Custom CSS ' + JSON.stringify(entry));
    await waitFor('the typed text live too', async () => (await liveCss()) === '/* typed, then saved */' || await liveCss());

    await typeThen('/* typed, then reset */', ['reset-mode-btn', 'confirm-reset-btn']);
    await new Promise((r) => setTimeout(r, 1500));
    if (await liveCss() !== '') problems.push('Reset Mode left the Custom CSS ' + JSON.stringify(await liveCss()));
    await clickById(page, 'undo-btn');
    await waitFor('Undo of the reset', async () => (await liveCss()) === '/* typed, then reset */' || await liveCss(), 5000).catch((e) => problems.push(e.message));

    // An answer slower than the half second the editor waits
    await page.route((url) => url.pathname === ROUTE, async (route) => {
      if (route.request().method() !== 'POST' || !route.request().postDataJSON().reset) return route.continue();
      const res = await route.fetch();
      await new Promise((r) => setTimeout(r, 1500));
      await route.fulfill({ response: res }).catch(() => {});
    });
    await page.evaluate(() => { document.getElementById('factory-backup-cb').checked = false; });
    page.loads.length = 0;
    const before = page.posts.length;
    await typeThen('/* typed, then wiped */', ['factory-reset-btn', 'confirm-factory-reset-btn']);
    await waitFor('the reload after the Factory Reset', async () => page.loads.length > 0 || 'not reloaded');
    await designerSettled(page);
    const at = page.posts.findIndex((p, i) => i >= before && p.reset);
    if (at < 0) throw new Error('Factory Reset asked the server for no reset');
    if (page.posts.slice(at).some((p) => (p.state || '').includes('typed, then wiped')) || (await liveCss()) !== '') problems.push('the text typed before the Factory Reset came back after it');
    if (problems.length) throw new Error(problems.join('; '));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a card of the Backgrounds tab shows what a picture will look like, takes one dropped on it or an address, and any other file still goes to the import', async ({ admin }) => {
  const saved = async () => (await savedState(admin))._hiddenBackgrounds?.pages || {};
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openPage({ token: admin, viewport: { width: 1700, height: 1000 } });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.goto(BASE + ROUTE);
    await page.click('.tab[data-tab="backgrounds"]');
    await page.waitForSelector(pageRow('workspace', 'file'), { state: 'attached', timeout: WAIT_MS });
    const card = (key) => `.bg-card:has([data-page-key="${key}"])`;
    const drop = (on, name, type, text) => page.evaluate(([on, name, type, text]) => {
      const data = new DataTransfer(), more = { dataTransfer: data, bubbles: true, cancelable: true };
      data.items.add(new File([Uint8Array.from(atob(text), (c) => c.charCodeAt(0))], name, { type }));
      const target = document.querySelector(on);
      target.dispatchEvent(new DragEvent('dragover', more));
      const seen = [document.querySelectorAll('.bg-card.is-over').length, document.getElementById('drop-overlay').style.display === 'flex'].join();
      target.dispatchEvent(new DragEvent('drop', more));
      return seen;
    }, [on, name, type, text]);

    const over = await drop(card('calendar') + ' .bg-view', 'a.png', 'image/png', PNG_1PX);
    if (over !== '1,false') throw new Error('cards marked, and the import\'s own sign over them: ' + over);
    await waitFor('the dropped picture saved for its page alone', async () => {
      const pages = await saved();
      return (Object.keys(pages).join() === 'calendar' && /page-background\?page=calendar/.test(pages.calendar.url)) || JSON.stringify(pages);
    });

    await page.click(pageRow('tasks', 'address'));
    await page.keyboard.type('nothing');
    await page.keyboard.press('Enter');
    const said = await page.textContent(pageRow('tasks', 'status'));
    if (!/https:/.test(said)) throw new Error('an address that is none said: ' + JSON.stringify(said));
    await page.fill(pageRow('tasks', 'url'), 'https://example.com/tasks.jpg');
    await page.keyboard.press('Enter');
    await waitFor('the address saved', async () => (await saved()).tasks?.url === 'https://example.com/tasks.jpg' || JSON.stringify(await saved()));

    // The view follows both sliders while they move
    const look = () => page.$eval(card('calendar') + ' .bg-picture', (e) => { const { opacity, backgroundImage } = getComputedStyle(e); return { opacity, backgroundImage }; });
    const move = (slider, value) => page.$eval(slider, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, value);
    const before = await look();
    await move('[data-bg-kind="pages"][data-bg-id="calendar"]', 40);
    await move('#hidden-bg-dimming', 0);
    const after = await look();
    if (before.opacity !== '1' || after.opacity !== '0.4') throw new Error(`the view's opacity went from ${before.opacity} to ${after.opacity}`);
    if (!/page=calendar/.test(after.backgroundImage) || after.backgroundImage === before.backgroundImage) throw new Error('the view doesn\'t follow Dimming: ' + after.backgroundImage);

    await drop(card('notes') + ' .bg-view', 'ember.json', 'application/json', Buffer.from(JSON.stringify(themeFile('Ember'))).toString('base64'));
    await waitFor('a theme dropped on a card in the gallery', async () => (await cardNames(page)).includes('Ember') || await cardNames(page));
    if ((await saved()).notes) throw new Error('a theme file became a picture');
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('the Backgrounds tab shows the theme loaded, and a reset or Use instance theme takes its settings along', async ({ admin, user }) => {
  // Running an animation, without which the switch for it is off limits
  const animated = (dimming) => hidingBackgrounds(markerTheme('instance', { canvasEnabled: true, canvasScript: 'self.onmessage = function () {};' }), { dimming, behind: false });
  const shown = (page) => page.evaluate(() => document.getElementById('hidden-bg-dimming').value + ', ' +
    document.getElementById('hidden-bg-dimming-val').textContent + (document.getElementById('hidden-bg-behind').checked ? ', animation in front' : ', animation behind'));
  const saved = async () => { const h = (await savedState(admin))._hiddenBackgrounds || {}; return `${h.dimming ?? 100}, ${h.behind ?? true}`; };
  const problems = [];
  const expect = async (what, got, want) => { if (await got !== want) problems.push(`${what}: ${await got}, not ${want}`); };
  try {
    for (const [what, open, confirm] of [['Global Reset', 'nuclear-btn', 'confirm-nuclear-btn'], ['Reset Mode', 'reset-mode-btn', 'confirm-reset-btn']]) {
      await saveTheme(admin, animated(40));
      const page = await openWatchedDesigner(admin);
      await page.click('.tab[data-tab="backgrounds"]');
      await expect('the tab over a theme with Dimming at 40', shown(page), '40, 40%, animation behind');
      await clickById(page, open);
      await clickById(page, confirm);
      await waitFor(`the backgrounds saved by ${what}`, async () => (await saved()) === '100, true' || await saved(), 6000).catch((e) => problems.push(e.message));
      await expect(`the tab after ${what}`, shown(page), '100, 100%, animation in front');
      if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
      await page.context().close();
    }

    await saveTheme(admin, animated(70));
    await saveTheme(user, animated(25), true);
    const mine = await openWatchedDesigner(user, '?scope=me');
    await expect('the tab over the user\'s own theme', shown(mine), '25, 25%, animation behind');
    mine.loads.length = 0;
    await mine.click('#tdp-use-instance-btn');
    await answerAsk(mine);
    await waitFor('the reload after Use instance theme', async () => mine.loads.length > 0 || 'not reloaded');
    await designerSettled(mine);
    await expect('the tab after Use instance theme', shown(mine), '70, 70%, animation behind');
    if (problems.length) throw new Error(problems.join('; '));
    if (mine.errors.length) throw new Error('page errors: ' + mine.errors.join(' | '));
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

// ── The gallery, Community Themes and updates ──

const CATALOG = RAW + 'docs/catalog.json';
const MANIFEST = RAW + 'manifest.json';
const BUNDLE = RAW + 'bundles/themes-all.json';
const themeUrl = (file) => 'https://themes.example.test/' + file + '.json';

// A gallery theme. `mode` goes into each of its modes.
function shelfTheme(name, extra = {}, mode = {}) {
  const modes = JSON.parse(markerTheme(name).state);
  return { name, version: '1.0.0', ...Object.fromEntries(MODES.map((m) => [m, { ...modes[m], ...mode }])), ...extra };
}

async function saveLibrary(admin, library) {
  const res = await api('POST', ROUTE, { css: '', state: '', library: JSON.stringify(library) }, admin);
  if (res.status !== 200) throw new Error('Could not save a library: ' + JSON.stringify(res.json));
}

async function savedLibrary(admin) {
  return (await api('GET', ROUTE + '/library.json', undefined, admin)).json || {};
}

async function resetGallery(admin) {
  await saveTheme(admin, markerTheme('instance'));
  await saveLibrary(admin, { snapshots: [] });
}

// The instance designer over the saved gallery. Every request to another host
// is answered from `files` (address → JSON, an HTTP status, or a function that
// gives one of them when it is ready) from the first
// one on, so nothing reaches the internet, and listed in page.asked.
async function openGallery(admin, files = {}, { community = true, path = ROUTE } = {}) {
  const page = await openPage({ token: admin });
  page.asked = [];
  await page.context().route((url) => /^https?:$/.test(url.protocol) && url.origin !== new URL(BASE).origin, async (route) => {
    const url = route.request().url();
    page.asked.push(url);
    const answer = files[url] === undefined ? 404 : typeof files[url] === 'function' ? await files[url]() : files[url];
    return typeof answer === 'number' ? route.fulfill({ status: answer })
      : route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(answer) });
  });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.goto(BASE + path);
  await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
  if (community) await waitFor('Community Themes', async () => {
    const text = await page.$eval('#community-themes-grid', (g) => g.innerText);
    return (text && !/Loading/.test(text)) || text;
  });
  // Let it settle, as openDesigner does
  await new Promise((r) => setTimeout(r, 2500));
  return page;
}

async function expectToast(page, want) {
  await waitFor(`the message ${want}`, async () => {
    const text = await page.$eval('#action-toast', (t) => t.innerText);
    return want.test(text) || text;
  });
}

function expectNoErrors(page) {
  if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
}

const answerNo = (page) => page.click('#ask-modal button:text-matches("^(Cancel|Not now)$")', { timeout: WAIT_MS });
const answerYes = async (page) => {
  await page.click('#ask-modal-confirm-btn', { timeout: WAIT_MS });
  await showsDialog(page, '#ask-modal', 'hidden');
};

// The results of Check for Updates: each theme's name and its button
const updateRows = (page) => page.$$eval('#update-results-list [data-update-index]', (rows) => rows.map((row) => {
  const button = row.querySelector('button.btn-primary');
  return `${row.innerText.split('\n')[0]}: ${button.innerText}${button.disabled ? ', done' : ''}`;
}));

test('the designer asks Google for nothing, and has its text in Inter', async ({ admin }) => {
  const page = await openGallery(admin, {}, { community: false });
  const now = await page.evaluate(async () => {
    await document.fonts.ready;
    const family = (at) => getComputedStyle(document.querySelector(at)).fontFamily;
    return { inter: [...document.fonts].filter((f) => /Inter/.test(f.family)).map((f) => f.status).join(), text: family('body'), code: family('.slider-val') };
  });
  const asked = page.asked.filter((url) => /(^|\.)(google|googleapis|gstatic)\.com$/.test(new URL(url).hostname));
  if (asked.length) throw new Error('it asked Google for: ' + JSON.stringify(asked));
  if (now.inter !== 'loaded' || !/^"?Inter/.test(now.text)) throw new Error("the text isn't in Open WebUI's Inter: " + JSON.stringify(now));
  if (!/monospace$/.test(now.code)) throw new Error('code has no font to fall back on: ' + now.code);
  expectNoErrors(page);
  await page.context().close();
});

test('a catalog entry with an object where text belongs doesn\'t keep the gallery from being drawn', async ({ admin }) => {
  const broken = { toString: 1 };
  const files = { [CATALOG]: { themes: [{ name: broken, version: broken, description: broken, author: broken, file: broken, importUrl: themeUrl('odd'), modes: {} }] } };
  const names = () => page.$$eval('#snapshot-list .preset-btn', (cards) => cards.map((c) => c.getAttribute('aria-label') || c.innerText.split('\n')[0]).join());
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('First'), shelfTheme('Second')] });
    page = await openGallery(admin, files, { community: false });
    await waitFor('the catalog', async () => page.asked.includes(CATALOG) || page.asked);
    await waitFor('both themes', async () => { const got = await names(); return /First/.test(got) && /Second/.test(got) || got; });
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .delete-snapshot'));
    await page.click('#confirm-delete-btn', { timeout: WAIT_MS });
    await waitFor('the first theme gone from the page', async () => { const got = await names(); return !/First/.test(got) && /Second/.test(got) || got; });
  } finally {
    await resetGallery(admin);
  }
});

test('Update All says what happened to each theme, and retries only the failures', async ({ admin }) => {
  const names = ['Fetched', 'Refused'];
  const newer = (name) => shelfTheme(name, { version: '2.0.0', updateUrl: themeUrl(name) });
  const files = {
    [MANIFEST]: { manifestVersion: '1', themes: Object.fromEntries(names.map((n) => [n, { name: n, version: '2.0.0', updateUrl: themeUrl(n) }])) },
    [themeUrl('Fetched')]: newer('Fetched'), [themeUrl('Refused')]: 500,
  };
  const versions = async () => ((await savedLibrary(admin)).snapshots || []).map((t) => t.version).join();
  const updateAll = () => page.$eval('#update-all-btn', (b) => b.innerText + (b.disabled ? ', done' : ''));
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: names.map((n) => shelfTheme(n, { updateUrl: themeUrl(n) })) });
    page = await openGallery(admin, files);
    await page.click('#check-updates-btn');
    await page.waitForSelector('#update-all-btn', { state: 'visible', timeout: WAIT_MS });
    await page.click('#update-all-btn');
    await answerAsk(page);
    await expectToast(page, /Updated 1 of 2: 1 could not be applied/);
    await waitFor('the rows', async () => { const rows = (await updateRows(page)).join(' | '); return rows === 'Refused: Update' || rows; });
    if (await updateAll() !== 'Retry Failed') throw new Error('Update All reads: ' + await updateAll());
    await waitFor('the one update saved', async () => (await versions()) === '2.0.0,1.0.0' || versions());

    files[themeUrl('Refused')] = newer('Refused');  // it can be fetched now
    page.asked.length = 0;
    await page.click('#update-all-btn');
    await answerAsk(page);
    await expectToast(page, /Updated 1 theme\(s\)!/);
    if (page.asked.join() !== themeUrl('Refused')) throw new Error('the retry fetched: ' + page.asked.join(', '));
    if (await page.isVisible('#update-all-btn')) throw new Error('with nothing left, Update All reads: ' + await updateAll());
    await waitFor('every update saved', async () => (await versions()) === '2.0.0,2.0.0' || versions());
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

test('with Enable Theme Update Checks off, the designer asks for no manifest and no theme\'s update address, not even when the catalog fails', async ({ admin }) => {
  const url = themeUrl('Ember');
  const files = {
    [CATALOG]: 500,
    [MANIFEST]: { manifestVersion: '1', themes: { ember: { name: 'Ember from the manifest', version: '2.0.0', updateUrl: url } } },
    [url]: shelfTheme('Ember', { version: '2.0.0', updateUrl: url }),
  };
  const themes = () => page.$eval('#community-themes-grid', (g) => g.innerText);
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Ember', { updateUrl: url })] });
    // With checks on, the manifest stands in for the catalog
    page = await openGallery(admin, files);
    if (!page.asked.includes(MANIFEST) || !/Ember from the manifest/.test(await themes())) throw new Error('with checks on, the catalog\'s failure left: ' + await themes());
    if (!await page.$('#snapshot-list .check-update-snapshot')) throw new Error('with checks on, the gallery card has no Check for update');
    await page.context().close();

    await setValves(admin, { enable_theme_update_checks: false });
    page = await openGallery(admin, files);
    const asked = page.asked.filter((u) => u !== CATALOG);
    if (asked.length) throw new Error('with checks off, the designer asked for ' + asked.join(', '));
    if (!page.asked.length) throw new Error('the designer never asked for the catalog');
    if (!/Could not load community themes/.test(await themes())) throw new Error('with checks off, Community Themes reads: ' + await themes());
    if (await page.isVisible('#check-updates-btn') || await page.$('#snapshot-list .check-update-snapshot')) throw new Error('with checks off, a button still offers to check');
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await setValves(admin, {});
    await resetGallery(admin);
  }
});

test('Install All shows while something can be installed, counts exactly that, and stores a theme as its own Install button does', async ({ admin }) => {
  const themeUrl = (name) => `${RAW}themes/${name}.json`;
  // As an author may write one: two modes and a few settings
  const file = (name) => ({
    name, description: 'From a file', author: 'Someone', version: '1.2.0', targetVersion: '0.14.0', repositoryUrl: '', updateUrl: themeUrl(name),
    dark: { h: 20, c: 30, l: 18, locks: { '--color-gray-900': true }, manualOverrides: '--tdp-x: 1;' }, light: { h: 30, c: 10, l: 20, gradientAngle: 9999 },
  });
  const listed = (name, extra) => ({ name, version: '1.2.0', author: 'Someone', importUrl: themeUrl(name), ...extra });
  const files = {
    [CATALOG]: { themes: [listed('Installed'), listed('No address', { importUrl: undefined }), listed('Alone'), listed('Together')] },
    [MANIFEST]: { manifestVersion: '1', themes: {} },
    [themeUrl('Alone')]: file('Alone'),
    [BUNDLE]: { isLibraryBackup: true, themes: [...['Installed', 'Alone', 'Together'].map(file), null, { name: 'No modes', updateUrl: themeUrl('No modes') }] },
  };
  const offered = async (want) => {
    await page.click('#community-install-all-btn');
    await page.waitForSelector('#install-all-confirm-modal', { state: 'visible', timeout: WAIT_MS });
    const text = await page.$eval('#install-all-msg', (m) => m.innerText);
    if (!new RegExp(`add ${want} community`).test(text)) throw new Error(`Install All offers, with ${want} to install: ${text}`);
  };
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Installed', { updateUrl: themeUrl('Installed') })] });
    page = await openGallery(admin, files);
    await offered(2);
    await page.click('#install-all-confirm-modal button:has-text("Cancel")');
    await page.click('.community-card:has-text("Alone") .community-install-btn');
    await expectToast(page, /Installed "Alone"/);
    await offered(1);
    await page.click('#confirm-install-all-btn');
    await expectToast(page, /Installed 1 theme \(2 invalid skipped\)$/);
    let snaps;
    await waitFor('both themes saved', async () => {
      snaps = (await savedLibrary(admin)).snapshots || [];
      const names = snaps.map((t) => t.name).sort().join();
      return names === 'Alone,Installed,Together' || names;
    });
    const [alone, together] = ['Alone', 'Together'].map((name) => snaps.find((t) => t.name === name));
    const differs = differences({ ...metaOf(alone), ...modesOf(alone), name: '', updateUrl: '' }, { ...metaOf(together), ...modesOf(together), name: '', updateUrl: '' });
    if (differs.length) throw new Error('Install and Install All store a theme differently: ' + differs.join('; '));
    // Only the theme without an address is left
    await page.waitForSelector('#community-install-all-btn', { state: 'hidden', timeout: 2000 })
      .catch(() => { throw new Error('Install All still shows with nothing left to install'); });
    const left = await page.$$eval('.community-card', (cards) => cards.filter((c) => /Install$/.test(c.querySelector('.community-install-btn').innerText)).map((c) => c.querySelector('.community-name').innerText).join());
    if (left !== 'No address') throw new Error('still offered: ' + left);
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

test('an installed community theme can be removed again, in the instance designer and in a personal one', async ({ admin }) => {
  const listed = (name, extra) => ({ name, version: '1.2.0', author: 'Someone', importUrl: themeUrl(name), ...extra });
  // On, not said, as in an older catalog, and on only in a mode that no page shows
  const PALETTES = [{ dark: { hasPalette: true, hasCSS: true } }, { dark: {} }, { dark: { hasPalette: false }, oled: { hasPalette: true } }];
  const files = { [CATALOG]: { themes: [listed('Newer', { version: '2.0.0' }), listed('Kept'), listed('Absent')].map((theme, i) => ({ ...theme, modes: PALETTES[i] })) },
    [MANIFEST]: { manifestVersion: '1', themes: {} }, [themeUrl('Newer')]: { ...shelfTheme('Newer', { version: '2.0.0' }), updateUrl: themeUrl('Newer') } };
  const gallery = { snapshots: ['Mine', 'Newer', 'Kept'].map((name) => shelfTheme(name, name === 'Mine' ? {} : { version: '1.2.0', updateUrl: themeUrl(name) })) };
  for (const path of [ROUTE, ROUTE + '/me']) {
    let page;
    try {
      await api('POST', path, markerTheme('instance'), admin);
      await api('POST', path, { css: '', state: '', library: JSON.stringify(gallery) }, admin);
      page = await openGallery(admin, files, { path: path === ROUTE ? ROUTE : ROUTE + '?scope=me' });
      const cards = () => page.$$eval('.community-card', (all) => all.map((c) => [c.querySelector('.community-name').innerText, ...[...c.querySelectorAll('.community-foot button')].map((b) => b.innerText)].join(' ')).join(' | '));
      const before = 'Newer ⟳ Update Remove | Kept ✓ Installed Remove | Absent ↓ Install';
      if (await cards() !== before) throw new Error(`${path} shows ${await cards()}`);
      const labels = await page.$$eval('.community-card', (all) => all.map((c) => [...c.querySelectorAll('.community-badge-feat')].map((b) => b.innerText).join('+')).join(' | '));
      if (labels !== 'Palette+CSS | Palette | ') throw new Error(`the labels are ${labels}`);
      const remove = (name) => page.click(`.community-card:has-text("${name}") .community-remove-btn`);
      await remove('Newer');
      await page.waitForSelector('#delete-modal', { state: 'visible', timeout: WAIT_MS });
      if (!/Newer/.test(await page.$eval('#delete-theme-name', (e) => e.innerText))) throw new Error('the question is about another theme');
      await page.click('#delete-modal button:has-text("Cancel")');
      if (await cards() !== before) throw new Error('Cancel removed it');
      await remove('Newer');
      await page.click('#confirm-delete-btn');
      await expectToast(page, /Removed "Newer" from your gallery/);
      const after = 'Newer ↓ Install | Kept ✓ Installed Remove | Absent ↓ Install';
      if (await cards() !== after) throw new Error(`after Remove ${path} shows ${await cards()}`);
      if (await cardNames(page) !== 'Mine,Kept') throw new Error('the gallery holds ' + await cardNames(page));
      const focus = await page.evaluate(() => document.activeElement.closest('.community-card')?.querySelector('.community-name').innerText);
      if (focus !== 'Newer') throw new Error('the focus went to ' + focus);
      const deleteHere = page.locator('#snapshot-list .preset-btn[data-index="1"] .delete-snapshot');
      await cardButton(deleteHere);
      await page.click('#confirm-delete-btn');
      await waitFor('the other way to delete', async () => { const got = await cardNames(page); return got === 'Mine' || got; });
      if (/Removed "Kept"/.test(await page.$eval('#action-toast', (t) => t.innerText))) throw new Error('the gallery\'s own button speaks for Community Themes');
      await page.click('.community-card:has-text("Newer") .community-install-btn');
      await expectToast(page, /Installed "Newer"/);
      expectNoErrors(page);
    } finally {
      if (page) await page.context().close();
      await api('POST', ROUTE + '/me', { css: '', reset: true, wipe_library: true }, admin);
      await resetGallery(admin);
    }
  }
});

test('a delete or rename dialog that has closed changes nothing more, however often it is confirmed', async ({ admin }) => {
  const expectNames = (label, want, key) => waitFor(label, async () => {
    const got = ((await savedLibrary(admin))[key] || []).map((t) => t.name).join();
    return got === want || got;
  });
  // As a double click, or a script, lands both presses before the page paints
  const confirmTwice = (id) => page.evaluate((i) => { const b = document.getElementById(i); b.click(); b.click(); }, id);
  const card = (list, i, action) => page.evaluate(([l, n, a]) => document.querySelectorAll(`#${l} .preset-btn`)[n].querySelector('.' + a).click(), [list, i, action]);
  const closeByEscape = async (dialog) => {
    await page.keyboard.press('Escape');
    await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
  };
  const script = 'self.onmessage = function () {};';
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, {
      snapshots: ['one', 'two', 'three', 'four'].map((n) => shelfTheme('Theme ' + n)),
      canvas_presets: ['Fx one', 'Fx two', 'Fx three', 'Fx four'].map((name) => ({ name, script: `${script} // ${name}` })),
    });
    page = await openGallery(admin);
    for (const [list, key, prefix, rename, input, confirmRename, remove, confirmDelete] of [
      ['snapshot-list', 'snapshots', 'Theme ', '#rename-modal', '#rename-input', 'confirm-rename-btn', '#delete-modal', 'confirm-delete-btn'],
      ['canvas-preset-gallery', 'canvas_presets', 'Fx ', '#rename-canvas-modal', '#rename-canvas-input', 'confirm-rename-canvas-btn', '#delete-canvas-modal', 'confirm-delete-canvas-btn'],
    ]) {
      const rest = ['two', 'three', 'four'].map((n) => prefix + n);
      await card(list, 0, 'delete-snapshot');
      await page.waitForSelector(remove, { state: 'visible', timeout: WAIT_MS });
      await confirmTwice(confirmDelete);
      await expectNames(`one deleted from ${key}`, rest.join(), key);

      // Rename the last one, think better of it, then delete it
      await card(list, 2, 'edit-snapshot');
      await page.waitForSelector(rename, { state: 'visible', timeout: WAIT_MS });
      await page.fill(input, 'Dropped name');
      await closeByEscape(rename);
      await confirmTwice(confirmRename);
      await card(list, 2, 'delete-snapshot');
      await page.waitForSelector(remove, { state: 'visible', timeout: WAIT_MS });
      await page.click('#' + confirmDelete);
      await expectNames(`the last one deleted from ${key}`, rest.slice(0, 2).join(), key);
      await confirmTwice(confirmRename);
      expectNoErrors(page);

      await card(list, 0, 'edit-snapshot');
      await page.waitForSelector(rename, { state: 'visible', timeout: WAIT_MS });
      await page.fill(input, 'Renamed');
      await page.click('#' + confirmRename);
      await expectNames(`the rename in ${key}`, `Renamed,${rest[1]}`, key);
      expectNoErrors(page);
    }
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

// What each designer keeps in the browser. The Docs tab lists these keys for
// an uninstall, with more that belong to the pages and not to a designer.
const DESIGNER_KEYS = {
  instance: ['owui_dev_theme_v1', 'owui_dev_theme_v1_css', 'owui_theme_snapshots', 'owui_canvas_presets', 'owui_css_presets', 'owui_gradient_presets',
    'owui_theme_last_metadata', 'owui_tdp_model_bg', 'owui_tdp_chat_bg'],
  personal: ['owui_tdp_personal_state', 'owui_tdp_personal_css', 'owui_tdp_personal_after', 'owui_tdp_me_snapshots', 'owui_tdp_me_canvas_presets', 'owui_tdp_me_css_presets', 'owui_tdp_me_gradient_presets',
    'owui_tdp_me_last_metadata', 'owui_tdp_model_bg', 'owui_tdp_chat_bg'],
};

test('a Factory Reset clears everything its designer kept in the browser, the background addresses it looked up included', async ({ admin, user }) => {
  const LEFT = '"tdp-left-behind"';
  const reset = async (token, keys, draftKey, query) => {
    const page = await openPage({ token });
    await page.context().addCookies([{ name: 'token', value: token, url: BASE }]);
    await page.goto(BASE + ROUTE + query);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.evaluate(({ keys, draftKey, LEFT }) => {
      keys.forEach((k) => localStorage.setItem(k, LEFT));
      sessionStorage.setItem(draftKey, LEFT);
      window.__tdpNotReloaded = true;
      document.getElementById('factory-reset-btn').click();
    }, { keys, draftKey, LEFT });
    await page.uncheck('#factory-backup-cb');
    await page.click('#confirm-factory-reset-btn');
    await waitFor('the reload after the reset', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded');
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    const left = await page.evaluate((v) => [localStorage, sessionStorage].flatMap((s) => Object.keys(s).filter((k) => s.getItem(k) === v)), LEFT);
    if (left.length) throw new Error(`a Factory Reset${query && ' of a personal theme'} left ${left.join(', ')}`);
    expectNoErrors(page);
  };
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveTheme(user, markerTheme('personal', {}, ['custom']), true);
    await Promise.all([
      reset(admin, DESIGNER_KEYS.instance, 'owui_theme_draft_mode', ''),
      reset(user, DESIGNER_KEYS.personal, 'owui_tdp_me_draft_mode', '?scope=me'),
    ]);
  } finally {
    for (const context of browser.contexts()) await context.close();
    await removePersonalTheme(user);
    await resetGallery(admin);
  }
});

test('Use instance theme deletes the pictures uploaded for the personal theme, one that is still uploading too, and nobody else\'s, and says so before', async ({ admin, user }) => {
  const png = Buffer.from(PNG_1PX, 'base64');
  const pages = ['', '?page=workspace', '?page=notes', '?page=calendar', '?page=tasks', '?page=teams', '?page=channels', '?page=settings', '?page=automations', '?page=playground'];
  const own = pages.map((page) => '/me/page-background' + page), everyones = ['/auth-background', '/page-background?page=workspace'];
  const ask = (path, token, method, body) => fetch(BASE + ROUTE + path, { method, headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'image/png' } : {}) }, body });
  const upload = async (path, token) => {
    const res = await ask(path, token, 'POST', png);
    if (res.status !== 200) throw new Error(`could not upload to ${path}: ${res.status}`);
    return (await res.json()).url;
  };
  const expect = async (when, paths, token, want) => {
    const left = (await Promise.all(paths.map(async (path) => (await ask(path, token, 'GET')).status === 200 ? path : null))).filter(Boolean);
    if (left.length !== want) throw new Error(`${when}: ${left.length} pictures are on the server, not ${want}: ${left.join(', ')}`);
  };
  const gallery = JSON.stringify({ snapshots: [themeFile('Kept')] });
  const galleryNow = async () => (await api('GET', ROUTE + '/me/library.json', undefined, user)).json?.snapshots?.map((t) => t.name).join() || 'empty';
  try {
    await saveTheme(admin, markerTheme('instance'));
    await Promise.all([...everyones.map((path) => upload(path, admin)), upload(own[1], admin)]);
    const urls = await Promise.all(own.map((path) => upload(path, user)));
    await saveTheme(user, markerTheme('personal', { _hiddenBackgrounds: { pages: { workspace: { source: 'url', url: urls[1], share: 100 } } } }), true);
    await api('POST', ROUTE + '/me', { css: '', state: '', library: gallery }, user);
    await expect('before', own, user, own.length);

    const page = await openWatchedDesigner(user, '?scope=me');
    // One more upload that is on its way when the button is pressed
    await ask(own[2], user, 'DELETE');
    let arrived = 0;
    await page.route((url) => url.pathname === ROUTE + '/me/page-background', async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      await new Promise((r) => setTimeout(r, 1500));
      const response = await route.fetch();
      if (response.status() === 200) arrived++;
      await route.fulfill({ response }).catch(() => {});
    });
    await page.waitForSelector(pageRow('notes', 'file'), { state: 'attached', timeout: WAIT_MS });
    await page.setInputFiles(pageRow('notes', 'file'), { name: 'slow.png', mimeType: 'image/png', buffer: png });
    const loads = page.loads.length;
    await clickById(page, 'tdp-use-instance-btn');
    const question = await page.innerText('#ask-modal');
    if (!/pictures you uploaded/i.test(question) || !/saved themes stay/i.test(question)) throw new Error('the question doesn\'t say what goes and what stays: ' + question.replace(/\s+/g, ' '));
    await page.click('#ask-modal-confirm-btn');
    await waitFor('the reload after it', async () => page.loads.length > loads || 'not reloaded');
    await designerSettled(page);
    if (arrived !== 1) throw new Error(`${arrived} uploads arrived before the reload, not 1`);
    await expect('after it, of that user', own, user, 0);
    await expect('after it, of the instance', everyones, admin, everyones.length);
    await expect('after it, of another user', own, admin, 1);
    if ((await savedPersonalState(user)).dark) throw new Error('the personal theme is still there');
    if (await galleryNow() !== 'Kept') throw new Error('the gallery is now: ' + await galleryNow());
    expectNoErrors(page);
  } finally {
    await Promise.all([...everyones.map((path) => ask(path, admin, 'DELETE')), ...own.flatMap((path) => [admin, user].map((token) => ask(path, token, 'DELETE')))]);
    await leaveUserClean(user);
    await resetGallery(admin);
  }
});

test('a Factory Reset deletes the pictures uploaded with the theme, each designer its own, and its question says that no backup has them', async ({ admin, user }) => {
  const png = Buffer.from(PNG_1PX, 'base64');
  const ask = (path, token, method, body) => fetch(BASE + ROUTE + path, { method, headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'image/png' } : {}) }, body });
  const upload = async (path, token) => {
    const res = await ask(path, token, 'POST', png);
    if (res.status !== 200) throw new Error(`could not upload to ${path}: ${res.status}`);
    return (await res.json()).url;
  };
  // Every place a picture can have, and the one file versions before 1.27.0 kept for all pages
  const pages = ['', '?page=workspace', '?page=notes', '?page=calendar', '?page=tasks', '?page=teams', '?page=channels', '?page=settings', '?page=automations', '?page=playground'];
  const everyones = ['/auth-background', ...pages.map((page) => '/page-background' + page)], own = pages.map((page) => '/me/page-background' + page);
  const there = async (paths, token) => (await Promise.all(paths.map(async (path) => (await ask(path, token, 'GET')).status === 200 ? path : null))).filter(Boolean);
  const expect = async (when, paths, token, want) => {
    const left = await there(paths, token);
    if (left.length !== want) throw new Error(`${when}: ${left.length} pictures are on the server, not ${want}: ${left.join(', ')}`);
  };
  const theme = (name, auth, workspace) => markerTheme(name, { _hiddenBackgrounds: { ...(auth ? { auth: { url: auth, share: 100 } } : {}), pages: { workspace: { source: 'url', url: workspace, share: 100 } } } });
  const reset = async (token, query) => {
    const page = await openPage({ token });
    await page.context().addCookies([{ name: 'token', value: token, url: BASE }]);
    await page.route(/^https:\/\/fonts\./, (route) => route.abort());
    await page.goto(BASE + ROUTE + query);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await page.evaluate(() => { window.__tdpNotReloaded = true; document.getElementById('factory-reset-btn').click(); });
    const question = await page.innerText('#factory-reset-modal');
    if (!/backup holds the theme in use and your galleries, but not the uploaded pictures or the settings of the Backgrounds tab/i.test(question)) throw new Error('the question doesn\'t say what the backup holds: ' + question.replace(/\s+/g, ' '));
    await page.uncheck('#factory-backup-cb');
    await page.click('#confirm-factory-reset-btn');
    await waitFor('the reload after the reset', async () => !await page.evaluate(() => !!window.__tdpNotReloaded).catch(() => true) || 'not reloaded');
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    expectNoErrors(page);
  };
  try {
    const [mine, theirs] = [await Promise.all(everyones.map((path) => upload(path, admin))), await Promise.all(own.map((path) => upload(path, user)))];
    await saveTheme(admin, theme('instance', mine[0], mine[2]));
    await saveTheme(user, theme('personal', null, theirs[1]), true);
    await expect('before', everyones, admin, everyones.length);
    await expect('before, of a user', own, user, own.length);
    // A user's designer deletes their own and leaves the instance's
    await reset(user, '?scope=me');
    await expect('after the reset of a personal theme, of that user', own, user, 0);
    await expect('after the reset of a personal theme, of the instance', everyones, admin, everyones.length);
    // And the other way round
    await saveTheme(user, theme('personal', null, await upload(own[1], user)), true);
    await reset(admin, '');
    await expect('after the reset of the instance\'s theme', everyones, admin, 0);
    await expect('after the reset of the instance\'s theme, of a user with a theme of their own', own, user, 1);
  } finally {
    await Promise.all([...everyones.map((path) => ask(path, admin, 'DELETE')), ...own.map((path) => ask(path, user, 'DELETE'))]);
    for (const context of browser.contexts()) await context.close();
    await removePersonalTheme(user);
    await resetGallery(admin);
  }
});

test('a Factory Reset stays when the designer is open in another browser, waits there with a dialog, or opens there later', async ({ admin, user }) => {
  const old = markerTheme('instance', { h: 77 });
  const ember = { name: 'Ember', version: '1.0.0', ...JSON.parse(old.state) };
  const press = (page, ...ids) => page.evaluate((ids) => { for (const id of ids) document.getElementById(id).click(); }, ids);
  const wipe = async (page) => {
    await press(page, 'factory-reset-btn');
    await page.uncheck('#factory-backup-cb');
    const loads = page.loads.length;
    await press(page, 'confirm-factory-reset-btn');
    await waitFor('the reload after the Factory Reset', async () => page.loads.length > loads || 'not reloaded');
    await designerSettled(page);
  };
  const reloaded = (page, before, what) => waitFor(what, async () => page.loads.length > before || 'not reloaded', 20000);
  try {
    await saveTheme(admin, { ...old, library: JSON.stringify({ snapshots: [ember] }) });
    const [resets, open, waits, later] = await Promise.all([0, 1, 2, 3].map(() => openWatchedDesigner(admin)));
    await later.goto(BASE + '/health');  // its copy of the theme stays in that browser
    const guest = await openWatchedDesigner(user, '?scope=me');  // without a theme of their own: a copy of the instance's
    await guest.goto(BASE + '/health');
    await cardButton(waits.locator('#snapshot-list .preset-btn[data-index="0"] .edit-snapshot'));
    await waits.waitForSelector('#rename-modal', { state: 'visible', timeout: WAIT_MS });
    const before = [open, waits].map((page) => page.loads.length);
    const expectWiped = async (when) => {
      const { dark } = await savedState(admin), names = ((await savedGallery(admin)).snapshots || []).map((t) => t.name).join();
      if (dark?.h === 77 || names) throw new Error(`${when}, the server has ${dark?.h === 77 ? 'the old theme' : 'no old theme'} and ${names || 'nothing'} in the gallery`);
    };
    await wipe(resets);
    await reloaded(open, before[0], 'the open designer\'s reload');
    await designerSettled(open);
    await expectWiped('after the open designer reloaded');
    // Their gallery is gone, so there is nothing left to rename in
    await waits.fill('#rename-input', 'Ember two');
    await press(waits, 'confirm-rename-btn');
    await reloaded(waits, before[1], 'the reload of the designer with the dialog');
    await designerSettled(waits);
    await expectWiped('after Edit Theme in a dialog that was open');
    for (const page of [resets, open, waits]) { expectNoErrors(page); await page.context().close(); }
    // The designers have saved the defaults since. Without those there is only the copy
    await api('POST', ROUTE, { reset: true }, admin);
    await later.evaluate((list) => localStorage.setItem('owui_theme_snapshots', list), JSON.stringify([ember]));  // as versions from long ago did
    await later.goto(BASE + ROUTE);
    await designerSettled(later);
    await expectWiped('after a designer opened in a browser with a copy');
    expectNoErrors(later);
    await later.context().close();

    // A personal designer saves nothing as it opens, but the first change would
    // send the old theme along. With an instance theme it opens on that instead.
    await api('POST', ROUTE, { reset: true }, admin);
    const change = async (page, whose) => {
      await page.goto(BASE + ROUTE + '?scope=me');
      await designerSettled(page);
      await flipCustomCss(page);
      await waitFor('the change to the personal theme', async () => 'dark' in await savedPersonalState(user) || 'not saved');
      const { light } = await savedPersonalState(user);
      if (light?.h === 77) throw new Error(`a change in a personal designer brought ${whose} wiped theme back`);
      await page.context().close();
    };
    await change(guest, 'the instance\'s');
    await saveTheme(user, old, true);
    const other = await openWatchedDesigner(user, '?scope=me');
    await other.goto(BASE + '/health');
    await api('POST', ROUTE + '/me', { reset: true, wipe_library: true }, user);
    await change(other, 'the user\'s own');
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

// Deletes the saved themes and galleries on the server, the users' too, as when
// its folder is lost: a function that Open WebUI loads does it. What a reset
// left behind goes only when `all`.
async function loseThemeFiles(admin, all, name = 'open_theme_designer*') {
  const id = 'tdp_lost_files';
  const content = [
    'import glob, os',
    'from open_webui.env import DATA_DIR',
    `for path in glob.glob(os.path.join(str(DATA_DIR), "theme", "**", "${name}"), recursive=True):`,
    `    if ${all ? 'True' : 'not path.endswith("_reset.json")'}:`,
    '        os.unlink(path)',
    'class Pipe:',
    '    def pipe(self, body: dict) -> str:',
    '        return ""',
  ].join('\n');
  const made = await api('POST', '/api/v1/functions/create', { id, name: 'Lost files', content, meta: { description: 'End-to-end tests' } }, admin);
  await api('DELETE', `/api/v1/functions/id/${id}/delete`, undefined, admin);
  if (made.status !== 200) throw new Error('Could not delete the files: ' + JSON.stringify(made.json));
  if ('dark' in await savedState(admin)) throw new Error('the saved theme is still there');
}

test('a theme whose files the server lost comes back from a browser that has a copy, but none from before a reset', async ({ admin, user }) => {
  const old = markerTheme('instance', { h: 77 }), newer = markerTheme('instance', { h: 99 });
  const hue = async () => (await savedState(admin)).dark?.h;
  // Opens the designer in a new browser, or again in one, and leaves it with the copy it made
  const visit = async (page, token = admin, query = '') => {
    page ||= await openWatchedDesigner(token, query);
    if (!page.url().includes(ROUTE)) { await page.goto(BASE + ROUTE + query); await designerSettled(page); }
    expectNoErrors(page);
    await page.goto(BASE + '/health');
    return page;
  };
  try {
    await saveTheme(admin, { ...old, library: JSON.stringify({ snapshots: [] }) });
    const stale = await visit(), first = await visit();
    await loseThemeFiles(admin, true);
    // A gallery only versions from long ago kept in the browser
    const ember = { name: 'Ember', version: '1.0.0', ...JSON.parse(old.state) };
    await first.evaluate((list) => localStorage.setItem('owui_theme_snapshots', list), JSON.stringify([ember]));
    await visit(first);
    if (await hue() !== 77) throw new Error(`the lost theme came back with hue ${await hue()}`);
    const names = ((await savedGallery(admin)).snapshots || []).map((t) => t.name).join();
    if (names !== 'Ember') throw new Error('the gallery that browser kept came back as: ' + (names || 'nothing'));

    // A reset, a new theme, and then its files are lost too
    await api('POST', ROUTE, { reset: true }, admin);
    await saveTheme(admin, newer);
    const seen = await visit();
    await loseThemeFiles(admin);
    await visit(stale);
    if (await hue() === 77) throw new Error('a browser that had not opened the designer since the reset brought the old theme back');
    await loseThemeFiles(admin);
    await visit(seen);
    if (await hue() !== 99) throw new Error(`the theme from after the reset came back with hue ${await hue()}`);

    // A personal designer opens on its copy, and saves it with the next change
    await saveTheme(user, old, true);
    const own = await visit(null, user, '?scope=me');
    await loseThemeFiles(admin, true);
    await own.goto(BASE + ROUTE + '?scope=me');
    await designerSettled(own);
    await flipCustomCss(own);
    await waitFor('the change to the personal theme', async () => 'dark' in await savedPersonalState(user) || 'not saved');
    const { light } = await savedPersonalState(user);
    if (light?.h !== 77) throw new Error(`the lost personal theme came back with hue ${light?.h}`);
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

// What this browser keeps of a theme: the hue of its state, and whether a page would start with it
const copyOf = (page, kind) => page.evaluate(([state, css]) => {
  const text = localStorage.getItem(state);
  return { hue: text ? JSON.parse(text).dark?.h : null, worn: localStorage.getItem(css) !== null };
}, { instance: ['owui_dev_theme_v1', 'owui_dev_theme_v1_css'], personal: ['owui_tdp_personal_state', 'owui_tdp_personal_css'] }[kind]);

// A page of Open WebUI that watches what it shows from its first frame on, and
// a designer when it goes to one. `/health` is a page without any script.
async function openForLost(token) {
  const page = await openThemed(token, async (p) => {
    await watchDesigner(p, token);
    await p.addInitScript(() => {
      window.__tdpVars = [];
      (function look() {
        const now = document.documentElement && getComputedStyle(document.documentElement).getPropertyValue('--tdp-vars').trim();
        if (now && !window.__tdpVars.includes(now)) window.__tdpVars.push(now);
        requestAnimationFrame(look);
      })();
    });
  });
  page.home = async () => { await page.goto(BASE + '/'); await loaderReady(page); await page.settled(); };
  page.away = () => page.goto(BASE + '/health');
  page.designer = async (query = '') => { await page.goto(BASE + ROUTE + query); await designerSettled(page); };
  return page;
}

test('a theme whose files the server lost comes back when the designer is opened, whatever was opened before it', async ({ admin }) => {
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  const hue = async () => (await savedState(admin)).dark?.h;
  let off = false;
  try {
    // The server still names an earlier reset. No designer was opened in this browser since
    await api('POST', ROUTE, { reset: true }, admin);
    await saveTheme(admin, markerTheme('instance', { h: 77 }));
    const page = await openForLost(admin);
    await expectParts(page, allParts('instance'));
    await loseThemeFiles(admin);
    await page.home();
    for (const visit of ['second', 'third']) {
      await page.home();
      await expectParts(page, allParts(''), `the ${visit} page since`);
      const seen = await page.evaluate(() => window.__tdpVars);
      if (seen.length) throw new Error(`the ${visit} page since still showed ${seen} for a moment`);
    }
    // What people try first
    await toggle(); off = true;
    await waitFor('the page to hear that the function is off', () => page.evaluate(() => window.__owuiThemeFunctionOff === true || 'not yet'));
    await page.home();
    await toggle(); off = false;
    await page.home();
    // A designer that opens in Draft saves nothing, and is left again
    await setValves(admin, { draft_mode_default: true });
    await waitFor('the function to have the setting', async () =>  // Open WebUI hands it over after it has answered
      /"draftModeDefault": ?true/.test(await (await fetch(BASE + ROUTE, { headers: { Authorization: 'Bearer ' + admin } })).text()) || 'not yet');
    await page.designer();
    const [shown, saved] = [await page.evaluate(() => Theme.now.modes.dark.h), await hue()];
    if (shown !== 77 || saved !== undefined) throw new Error(`in Draft the designer shows hue ${shown}, and the server has ${saved}`);
    if (!/had lost the saved theme.*as a draft/.test(await actionToast(page))) throw new Error('in Draft it says: ' + await actionToast(page));
    await setValves(admin, {});
    await page.evaluate(() => sessionStorage.clear());
    await page.home();
    await page.designer();
    if (await hue() !== 77) throw new Error(`the lost theme came back with hue ${await hue()}`);
    if (!/had lost the saved theme.*in use again/.test(await actionToast(page))) throw new Error('nobody is told of it, the designer says: ' + await actionToast(page));
    await page.home();
    await page.designer();
    if (/had lost/.test(await actionToast(page))) throw new Error('it is said again when the theme is there');
    expectNoErrors(page);
  } finally {
    if (off) await toggle();
    await setValves(admin, {});
    await leaveInstanceClean(admin);
  }
});

test('no browser brings a theme back after a Factory Reset, open or closed at the time, and none keeps a copy', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 77 }));
    const [open, closed, straight] = [await openForLost(admin), await openForLost(admin), await openForLost(admin)];
    await Promise.all([closed.away(), straight.away()]);
    await api('POST', ROUTE, { reset: true }, admin);
    await expectParts(open, allParts(''), 'the page that was open');
    await open.settled();
    await closed.home();
    for (const [page, which] of [[open, 'open'], [closed, 'closed']]) {
      const { hue, worn } = await copyOf(page, 'instance');
      if (hue !== null || worn) throw new Error(`the browser that was ${which} still has a copy with hue ${hue}`);
    }
    // Not even once the server has lost the note about the reset
    await loseThemeFiles(admin, true);
    for (const page of [open, closed]) {
      await page.designer();
      if ((await savedState(admin)).dark?.h === 77) throw new Error('the theme from before the reset is back');
    }
    await api('POST', ROUTE, { reset: true }, admin);
    await straight.designer();  // whose copy no page has looked at
    if ((await savedState(admin)).dark?.h === 77) throw new Error('a browser that went straight to the designer brought the theme back');
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('switching the function off takes the theme and this browser\'s copies away', async ({ admin, user }) => {
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  let off = false;
  try {
    await saveTheme(admin, markerTheme('instance', { h: 10 }));
    await saveTheme(user, markerTheme('mine', { h: 77 }), true);
    const [page, theirs] = [await openForLost(admin), await openForLost(user)];
    await expectParts(theirs, allParts('mine'));
    // Without personal themes everyone sees the instance's, and the copy waits
    await setValves(admin, { allow_personal_themes: false });
    await theirs.home();
    await expectParts(theirs, allParts('instance'), 'with personal themes off');
    await setValves(admin, {});
    await theirs.home();
    await expectParts(theirs, allParts('mine'), 'with personal themes on again');
    await toggle(); off = true;
    for (const [p, kind] of [[page, 'instance'], [theirs, 'personal'], [theirs, 'instance']]) {
      await expectParts(p, allParts(''), 'with the function off');
      const { hue, worn } = await copyOf(p, kind);
      if (hue !== null || worn) throw new Error(`with the function off there is still a copy of the ${kind} theme`);
    }
  } finally {
    if (off) await toggle();
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('a lost personal theme comes back in its owner\'s designer, and never in anybody else\'s or after Use instance theme', async ({ admin, user }) => {
  const mine = async () => (await savedPersonalState(user)).dark?.h;
  try {
    await saveTheme(user, markerTheme('mine', { h: 77 }), true);
    const [page, closed] = [await openForLost(user), await openForLost(user)];
    await expectParts(page, allParts('mine'));
    await closed.away();
    await loseThemeFiles(admin, true);
    await saveTheme(admin, markerTheme('instance', { h: 10 }));  // everyone else has a theme again
    for (const visit of ['first', 'second']) {
      await page.home();
      await expectParts(page, allParts('instance'), `the ${visit} page since`);
    }
    // Somebody else in this very browser, straight to the designer
    const other = await openForLost(admin);
    const copies = await page.evaluate(() => Object.entries(localStorage).filter(([key]) => /^owui_/.test(key)));
    await other.away();
    await other.evaluate((list) => list.forEach(([key, text]) => localStorage.setItem(key, text)), copies);
    await other.designer('?scope=me');
    const [shown, saved] = [await other.evaluate(() => Theme.now.modes.dark.h), await savedPersonalState(admin)];
    if (shown === 77 || 'dark' in saved) throw new Error(`the admin's own designer shows hue ${shown}, and saved ${Object.keys(saved)}`);
    await other.home();
    const left = await other.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('owui_tdp_personal_')));
    if (left.length) throw new Error('somebody else\'s browser keeps ' + left);

    await page.designer('?scope=me');
    await waitFor('the lost theme saved', async () => await mine() === 77 || `hue ${await mine()}`);
    if (!/had lost your theme.*in use again/.test(await actionToast(page))) throw new Error('its owner is told: ' + await actionToast(page));
    if (!await page.isVisible('#tdp-use-instance-btn')) throw new Error('there is no way back to the instance\'s theme');
    await page.home();
    if ((await copyOf(page, 'personal')).hue !== 77) throw new Error('the page has no copy of the theme that came back');

    await api('POST', ROUTE + '/me', { reset: true }, user);
    await page.home();
    if ((await copyOf(page, 'personal')).hue !== null) throw new Error('a copy is left after Use instance theme');
    await page.designer('?scope=me');
    await closed.designer('?scope=me');
    if (await mine() !== undefined) throw new Error(`after Use instance theme a designer saved hue ${await mine()}`);
    for (const p of [page, closed, other]) expectNoErrors(p);
  } finally {
    await leaveUserClean(user);
    await api('POST', ROUTE + '/me', { reset: true, wipe_library: true }, admin);
    await leaveInstanceClean(admin);
  }
});

test('of two browsers with copies of a lost theme the one whose designer opens first decides, and the other takes that theme', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('older', { h: 77 }));
    const older = await openForLost(admin);
    await older.away();
    await saveTheme(admin, markerTheme('newer', { h: 99 }));
    const newer = await openForLost(admin);
    await loseThemeFiles(admin, true);
    await newer.home();
    await older.designer();
    if ((await savedState(admin)).dark?.h !== 77) throw new Error(`the first designer brought back hue ${(await savedState(admin)).dark?.h}`);
    await newer.home();
    const { hue } = await copyOf(newer, 'instance');
    if (hue !== 77) throw new Error(`the other browser still keeps hue ${hue}`);
    await newer.designer();
    if ((await savedState(admin)).dark?.h !== 77) throw new Error('the other browser\'s designer replaced the theme');
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a page never replaces the last good copy of a theme with a damaged one', async ({ admin }) => {
  const theme = markerTheme('instance', { h: 77 });
  try {
    await saveTheme(admin, theme);
    const page = await openForLost(admin);
    const opensOnCopy = async (what) => {
      await page.home();
      await page.home();
      await expectParts(page, { vars: 'instance' }, 'with ' + what);
      await page.designer();
      const shown = await page.evaluate(() => Theme.now.modes.dark.h);
      if (shown !== 77) throw new Error(`with ${what} the designer opened on hue ${shown} and not on this browser's copy`);
    };
    await saveTheme(admin, { ...theme, state: JSON.stringify({ note: 'damaged' }) });
    await opensOnCopy('a damaged state');
    if ((await savedState(admin)).note !== 'damaged') throw new Error('it was saved without anybody asking');
    await page.evaluate(() => sessionStorage.clear());  // the Draft it opened in
    await saveTheme(admin, theme);
    await page.home();
    await loseThemeFiles(admin, false, 'open_theme_designer.json');
    await opensOnCopy('only the state lost');
  } finally {
    await leaveInstanceClean(admin);
  }
});

// ── The backup before a Factory Reset ──

const NO_GALLERIES = JSON.stringify({ snapshots: [], canvas_presets: [], css_presets: [], gradient_presets: [] });

// A theme whose four modes all differ, with something in every part of them
function fullTheme(name, h) {
  const theme = markerTheme(name, { canvasScript: `// ${name}\nself.onmessage = () => {};`, canvasEnabled: true, canvasShowAuth: true, customCSS: `.${name}{color:red}`, customCssEnabled: true,
    gradientEnabled: true, gradientType: 'radial', surfacesEnabled: true, accent: '#123456', overrides: { '--color-gray-500': '#777777' }, manualOverrides: '--x: 1;', manualOverridesEnabled: true });
  const state = JSON.parse(theme.state);
  MODES.forEach((mode, i) => Object.assign(state[mode], { h: h + i, l: { oled: 0, her: 0 }[mode] ?? 20 + i }));  // a Her at 0 is black text on white
  return { ...theme, state: JSON.stringify(state) };
}
const huesOf = (theme) => MODES.map((mode) => theme[mode]?.h).join(' ');

// Presses Factory Reset with the backup ticked, as it is when the dialog opens,
// or Export All Backups. Answers what it downloaded and what it asked
async function backUpAndAsk(page, way = 'reset') {
  const files = [];
  const take = (download) => files.push(download.path().then((file) => JSON.parse(fs.readFileSync(file, 'utf8'))));
  page.on('download', take);
  let question;
  if (way === 'reset') {
    await clickById(page, 'factory-reset-btn');
    if (!await page.isChecked('#factory-backup-cb')) throw new Error('the backup isn\'t ticked');
    await clickById(page, 'confirm-factory-reset-btn');
    await showsDialog(page, '#ask-modal');
    question = await page.$eval('#ask-modal-msg', (p) => p.textContent);
  } else {
    await clickById(page, 'export-all-backups-btn');
    await showsDialog(page, '#export-all-backups-modal');
    question = await page.$eval('#export-all-backups-desc', (p) => p.textContent);
    await clickById(page, 'confirm-export-all-backups-btn');
  }
  await new Promise((done) => setTimeout(done, 700));  // the files, which come one after the other
  page.off('download', take);
  const all = await Promise.all(files), listed = (field) => all.filter((file) => file[field]).flatMap((file) => file[field]);
  return { count: all.length, themes: listed('themes'), file: JSON.stringify(all.find((file) => file.themes) || null), question };
}
async function wipeAfterBackup(page) {
  const loads = page.loads.length;
  await clickById(page, 'ask-modal-confirm-btn');
  await waitFor('the reload after the Factory Reset', async () => page.loads.length > loads || 'not reloaded');
  await designerSettled(page);
}
async function importBackup(page, text) {
  await importFiles(page, THEME_FILES, [{ name: 'owui-themes-backup.json', text }]);
  // A theme with an animation asks before it is put on
  await waitFor('the import', async () => await page.isVisible('#ask-modal') || /Imported/.test(await actionToast(page)) || await actionToast(page));
  if (await page.isVisible('#ask-modal')) await clickById(page, 'ask-modal-confirm-btn');
}
// The modes of two themes that differ, by the designer's own comparison
const modesApart = (page, a, b) => page.evaluate(([a, b]) => Shared.MODES.filter((mode) => !Format.sameMode(a[mode], b[mode])).map((mode) => `${mode}: ${Format.differences(a[mode] || {}, b[mode] || {})}`), [a, b]);

for (const personal of [false, true]) {
  test(`the backup before a Factory Reset brings ${personal ? 'a personal theme' : 'the theme in use'} back in all four modes, with every gallery empty`, async ({ admin, user }) => {
    const token = personal ? user : admin, saved = () => personal ? savedPersonalState(user) : savedState(admin);
    try {
      if (personal) await saveTheme(admin, markerTheme('instance', { h: 10 }));
      await saveTheme(token, { ...fullTheme('inUse', 70), library: NO_GALLERIES }, personal);
      const before = await saved();
      const page = await openWatchedDesigner(token, personal ? '?scope=me' : '');
      const exported = await backUpAndAsk(page, 'export');
      if (!/for: 1 theme\. The one with your themes starts with the theme in use\. Uploaded pictures and/.test(exported.question)) throw new Error('Export All Backups offers: ' + exported.question);
      const { count, themes, file, question } = await backUpAndAsk(page);
      if (exported.file !== file) throw new Error('Export All Backups has other themes: ' + exported.themes.map((t) => t.name));
      if (count !== 1 || themes.length !== 1 || themes[0].name !== 'Theme in use') throw new Error(`${count} files, with the themes ${themes.map((t) => t.name)}`);
      if (!/starts with the theme in use\. Wipe/.test(question)) throw new Error('it asks: ' + question);
      await wipeAfterBackup(page);
      if (huesOf(await saved()) === huesOf(before)) throw new Error('nothing was wiped');
      await importBackup(page, file);
      await waitFor('the theme of the backup saved', async () => huesOf(await saved()) === huesOf(before) || huesOf(await saved()));
      const apart = await modesApart(page, before, await saved());
      if (apart.length) throw new Error('the theme came back with other settings: ' + apart.join('; '));
      await importFiles(page, THEME_FILES, [{ name: 'again.json', text: file }]);
      await waitFor('the notice about a second import', async () => /no duplicates imported/.test(await actionToast(page)) || await actionToast(page));
      await waitFor('one theme in the gallery', async () => { const { snapshots } = await savedGallery(token, personal); return snapshots.length === 1 || snapshots.map((t) => t.name); });
      expectNoErrors(page);
    } finally {
      await leaveUserClean(user);
      await leaveInstanceClean(admin);
    }
  });
}

test('in the backup before a Factory Reset a theme in use that the gallery has comes first, and only once', async ({ admin }) => {
  try {
    await saveGalleryOf(admin, { First: 10, InUse: 77, Last: 30 }, { canvas_presets: [] });
    await saveTheme(admin, markerTheme('instance', { h: 77 }));
    const page = await openWatchedDesigner(admin);
    const { themes, file } = await backUpAndAsk(page);
    const names = themes.map((t) => t.name).join(' ');
    if (names !== 'InUse First Last') throw new Error('the file has ' + names);
    await wipeAfterBackup(page);
    await importBackup(page, file);
    await waitFor('the theme that was in use', async () => (await savedState(admin)).dark?.h === 77 || (await savedState(admin)).dark?.h);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('both full backups have the theme everyone sees and a draft or an unsaved theme beside it, and say so', async ({ admin, user }) => {
  const asks = async (page, wanted, says) => {
    for (const way of ['export', 'reset']) {
      const { themes, question } = await backUpAndAsk(page, way);
      const has = themes.map((t) => `${t.name} ${t.dark.h}`).join(', ');
      if (has !== wanted) throw new Error(`the file of the ${way} has ${has} and not ${wanted}`);
      if (!question.includes(`starts with ${says}. `)) throw new Error(`the ${way} asks: ${question}`);
    }
    await page.click('#ask-modal [data-dismiss]');
  };
  const slide = (page, h) => page.evaluate((value) => { const slider = document.getElementById('sl-h'); slider.value = value; for (const type of ['input', 'change']) slider.dispatchEvent(new Event(type, { bubbles: true })); }, h);
  try {
    await saveTheme(admin, { ...markerTheme('instance', { h: 50 }), library: NO_GALLERIES });
    // A change of the last moment is saved first, and is the theme in use
    const live = await openWatchedDesigner(admin);
    await slide(live, 60);
    await asks(live, 'Theme in use 60', 'the theme in use');
    if ((await savedState(admin)).dark.h !== 60) throw new Error('a no to the question wiped the theme');
    // A theme the server refuses stays in this page alone: as a draft, or in a personal designer behind Retry
    const refuseSaves = (page) => page.route((url) => url.pathname.startsWith(ROUTE), (route) => route.request().method() === 'POST' && route.request().postDataJSON()?.state
      ? route.fulfill({ status: 400, contentType: 'application/json', body: '{"error":"no"}' }) : route.fallback());
    const refused = (page) => waitFor('the refusal', async () => /refused/.test(await actionToast(page)) || await actionToast(page));
    await refuseSaves(live);
    await slide(live, 65);
    await refused(live);
    await asks(live, 'Theme in use 60, Draft 65', 'the theme in use and your draft');
    await live.close();
    await saveTheme(user, { ...markerTheme('personal', { h: 40 }), library: NO_GALLERIES }, true);
    const own = await openWatchedDesigner(user, '?scope=me');
    await refuseSaves(own);
    await slide(own, 65);
    await refused(own);
    await asks(own, 'Theme in use 40, Unsaved theme 65', 'the theme in use and the unsaved theme in this designer');
    await own.close();
    await leaveUserClean(user);
    // In Draft, while another designer saves
    const draft = await openWatchedDesigner(admin);
    await draft.click('#draft-switch');
    await slide(draft, 70);
    await asks(draft, 'Theme in use 60, Draft 70', 'the theme in use and your draft');
    await saveTheme(admin, markerTheme('instance', { h: 80 }));
    await asks(draft, 'Theme in use 80, Draft 70', 'the theme in use and your draft');
    expectNoErrors(draft);
    await draft.close();
    // A saved theme that nobody can read isn't in the file
    await saveTheme(admin, { ...markerTheme('instance'), state: JSON.stringify({ note: 'damaged' }) });
    const damaged = await openWatchedDesigner(admin);
    const { question } = await backUpAndAsk(damaged);
    if (!/The saved theme can’t be read, so it isn’t in there/.test(question)) throw new Error('about a damaged theme it asks: ' + question);
    await damaged.click('#ask-modal [data-dismiss]');
    await damaged.close();
    // Someone without a theme of their own is told that there is nothing to back up
    await saveTheme(admin, markerTheme('instance', { h: 80 }));
    await api('POST', ROUTE + '/me', { css: '', state: '', library: NO_GALLERIES }, user);
    const theirs = await openWatchedDesigner(user, '?scope=me');
    const empty = await backUpAndAsk(theirs, 'export');
    if (empty.count || !/No data available to export yet/.test(empty.question)) throw new Error(`without a theme of their own Export All Backups offers: ${empty.question}`);
    const none = await backUpAndAsk(theirs);
    if (none.count || !/nothing to back up/.test(none.question)) throw new Error(`without a theme of their own: ${none.count} files with ${none.themes.map((t) => t.name)}, and it asks: ${none.question}`);
    expectNoErrors(theirs);
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('a backup with broken entries brings in the good ones and says how many it skipped, and a saved gallery with broken entries still opens', async ({ admin }) => {
  const { dark, light } = shelfTheme('x');
  const script = 'self.onmessage = function () {};';
  const stops = [{ color: '#112233', position: 0 }, { color: '#445566', position: 100 }];
  const backup = {
    isLibraryBackup: true, isCanvasBackup: true, isCssBackup: true, isGradientBackup: true,
    themes: [{ name: 'Good', dark, light }, null, 'a theme', 7, [1], { name: 'No modes' }, { name: 'Dark only', dark }, shelfTheme('Also good')],
    canvas_presets: [null, 'a script', { name: 'No script' }, { name: 'Good script', script }],
    css_presets: [null, { name: 'Not text', code: 5 }, { code: '.a { color: red; }' }],
    gradient_presets: [null, { name: 'No stops' }, { name: 'Good gradient', type: 'linear', stops }],
  };
  const names = (list) => (list || []).map((t) => t && t.name).join();
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    // As an older build may have stored it
    await saveLibrary(admin, { snapshots: [null, { name: 'Light only', light }, { name: 'Dark only', dark }], canvas_presets: [{ name: 'Here already', script: script + '/**/' }] });
    page = await openGallery(admin);
    const count = await page.$eval('#library-count', (c) => c.innerText);
    if (count !== '3') throw new Error(`the saved gallery of three shows ${count}`);
    expectNoErrors(page);

    await page.evaluate((text) => {
      const dt = new DataTransfer();
      dt.items.add(new File([text], 'backup.json', { type: 'application/json' }));
      window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    }, JSON.stringify(backup));
    await answerNo(page);
    await expectToast(page, /^Imported 1 Animation, 1 CSS Snippet, 1 Gradient Preset, 2 Themes \| Invalid skipped: 13$/);
    let lib;
    await waitFor('the good entries saved', async () => {
      lib = await savedLibrary(admin);
      const got = [lib.snapshots, lib.canvas_presets, lib.css_presets, lib.gradient_presets].map(names).join(' | ');
      return got === 'Good,Also good,Unreadable theme,Light only,Dark only | Here already,Good script | Snippet 3 | Good gradient' || got;
    });
    const partial = lib.snapshots.filter((t) => !MODES.every((m) => t[m] && typeof t[m] === 'object'));
    if (partial.length) throw new Error('saved without all their modes: ' + names(partial));

    // A gallery's own Import button counts them too
    await page.click('.tab[data-tab="canvas"]');
    await page.click('#import-canvas-btn');
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: WAIT_MS }), page.click('#import-canvas-file-trigger-btn')]);
    await chooser.setFiles({ name: 'scripts.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ isCanvasBackup: true, canvas_presets: [null, { name: 'Good script', script }, 3, { name: 'Another', script: script + '//' }] })) });
    await expectToast(page, /^Imported 1 Animation\(s\)! \(1 duplicate, 2 invalid skipped\)$/);

    // The designer repaints without a complaint afterwards
    await page.click('.tab[data-tab="lch"]');
    await page.focus('#sl-h');
    await page.keyboard.press('ArrowRight');
    await new Promise((r) => setTimeout(r, 300));
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

test('while the list of versions takes its time, Community Themes shows its cards, and a theme deleted meanwhile doesn\'t end Check for Updates', async ({ admin }) => {
  const names = ['Nova', 'Ember', 'Last'];
  const listed = (n) => ({ name: n, version: '2.0.0', updateUrl: themeUrl(n) });
  let answer;
  const ready = new Promise((r) => { answer = r; });
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: names.map((n) => shelfTheme(n, { updateUrl: themeUrl(n) })) });
    const page = await openGallery(admin, {
      [CATALOG]: { themes: [{ name: 'Fresh', version: '1.0.0', importUrl: themeUrl('Fresh') }] },
      [MANIFEST]: async () => { await ready; return { manifestVersion: '1', themes: Object.fromEntries(names.map((n) => [n, listed(n)])) }; },
    }, { community: false });
    // Whatever draws the gallery again shows them
    await page.click('.mode-btn[data-mode="light"]');
    await page.waitForSelector('.community-card:has-text("Fresh")', { timeout: 5000 }).catch(() => { throw new Error('no cards until the versions are there'); });

    await page.click('#check-updates-btn');
    const card = page.locator('#snapshot-list .preset-btn[data-index="2"]');
    await card.hover();
    await cardButton(card.locator('.delete-snapshot'));
    await page.waitForSelector('#confirm-delete-btn', { state: 'visible', timeout: WAIT_MS });
    await page.click('#confirm-delete-btn');
    await waitFor('the deletion', async () => (await savedLibrary(admin)).snapshots.length === 2 || 'still there');
    answer();
    await page.waitForSelector('#update-results-modal', { state: 'visible', timeout: WAIT_MS }).catch(async () => {
      throw new Error('no results, but: ' + await page.$eval('#action-toast', (t) => t.innerText));
    });
    const text = await page.innerText('#update-results-list');
    for (const name of ['Nova', 'Ember']) if (!text.includes(name)) throw new Error(`the results lack ${name}: ${text.slice(0, 300)}`);
    expectNoErrors(page);
  } finally {
    answer();
    await resetGallery(admin);
  }
});

test('importing by address and install links work in a browser without URL.canParse', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [] });
    const page = await openPage({ token: admin });
    // Safari before 17 and Chrome before 120
    await page.context().addInitScript(() => { delete URL.canParse; });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.route((url) => url.hostname === 'themes.example.test', (route) => route.fulfill({ status: 200, contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(shelfTheme('Nova')) }));
    const open = async (hash = '') => {
      await page.goto('about:blank');
      page.errors.length = 0;  // the scripts above find no storage there
      await page.goto(BASE + ROUTE + hash);
      await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
      await new Promise((r) => setTimeout(r, 1500));
    };
    await open();
    await page.click('#import-json-btn');
    await page.fill('#import-url-input', 'not an address');
    await page.click('#import-url-load-btn');
    if (!/Invalid URL format/.test(await page.innerText('#import-url-status'))) throw new Error('a text that is no address says: ' + await page.innerText('#import-url-status'));
    await page.fill('#import-url-input', themeUrl('Nova'));
    await page.click('#import-url-load-btn');
    await waitFor('the import', async () => {
      const names = (await savedLibrary(admin)).snapshots.map((t) => t.name).join();
      return names === 'Nova' || `the gallery holds "${names}"`;
    });
    await open('#tdp-import=theme:' + encodeURIComponent(themeUrl('Nova')));
    if (!await page.isVisible('#import-url-input')) throw new Error('an install link opened nothing');
    const filled = await page.inputValue('#import-url-input');
    if (filled !== themeUrl('Nova')) throw new Error('an install link put in: ' + filled);
    expectNoErrors(page);
  } finally {
    await resetGallery(admin);
  }
});

test('an update with a new script asks first on a gallery card, in the results of Check for Updates and in Community Themes, and No keeps the old theme', async ({ admin }) => {
  const names = ['Nova', 'Ember'];
  const newer = (name) => shelfTheme(name, { version: '2.0.0', updateUrl: themeUrl(name) }, { canvasEnabled: true, canvasScript: 'self.onmessage = function () {};' });
  const files = {
    [CATALOG]: { themes: [{ name: 'Nova', version: '2.0.0', importUrl: themeUrl('Nova') }] },
    [MANIFEST]: { manifestVersion: '1', themes: { nova: { name: 'Nova', version: '2.0.0', updateUrl: themeUrl('Nova') } } },
    ...Object.fromEntries(names.map((n) => [themeUrl(n), newer(n)])),
  };
  const saved = async () => ((await savedLibrary(admin)).snapshots || []).map((t) => `${t.name} ${t.version}${MODES.some((m) => t[m].canvasScript) ? ' with a script' : ''}`).join();
  const expectAsk = async (how) => {
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: 5000 }).catch(() => { throw new Error(how + ' asked nothing'); });
    const text = await page.$eval('#ask-modal', (m) => m.innerText);
    if (!/Canvas FX script/.test(text)) throw new Error(how + ' asked: ' + text);
  };
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: names.map((n) => shelfTheme(n, { updateUrl: themeUrl(n) })) });
    page = await openGallery(admin, files);

    const community = page.locator('.community-card .community-install-btn');
    if (!/Update/.test(await community.innerText())) throw new Error('the community card offers: ' + await community.innerText());
    await community.click();
    await expectAsk('Update in Community Themes');
    await answerNo(page);
    await expectToast(page, /Update cancelled/);

    // This dialog shows the warning itself, above its Update button
    const card = page.locator('#snapshot-list .preset-btn[data-index="1"]');
    await card.hover();
    await cardButton(card.locator('.check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    if (!await page.isVisible('#update-canvas-warning') || !/Canvas FX/.test(await page.innerText('#update-canvas-warning'))) throw new Error('a gallery card\'s update shows no warning');
    await page.click('#update-skip-btn');

    // Nova is in the manifest, so its file is still to be fetched; Ember's is here already
    await page.click('#check-updates-btn');
    await page.waitForSelector('#update-results-modal', { state: 'visible', timeout: WAIT_MS });
    const button = (name) => page.locator('#update-results-list .update-result-row', { hasText: name }).locator('button.btn-primary');
    for (const name of names) {
      await button(name).click();
      await expectAsk(`Update in ${name}'s row`);
      await answerNo(page);
      await page.waitForSelector('#ask-modal', { state: 'hidden', timeout: WAIT_MS });
    }
    // Longer than a gallery change waits before it is saved
    await new Promise((r) => setTimeout(r, 1200));
    if (await saved() !== 'Nova 1.0.0,Ember 1.0.0') throw new Error('after four times No, the gallery has ' + await saved());

    await button('Ember').click();
    await answerAsk(page);
    await waitFor('the update after a Yes', async () => (await saved()) === 'Nova 1.0.0,Ember 2.0.0 with a script' || saved());
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

test('a chat theme answers that it is applied only once the gallery has it, however long that save takes', async ({ admin }) => {
  let held = 0;
  try {
    await resetGallery(admin);
    const slowGallery = (page) => page.route((url) => url.pathname === ROUTE, async (route) => {
      const body = route.request().method() === 'POST' ? route.request().postDataJSON() : null;
      if (!body || !body.library) return route.continue();
      held++;
      await new Promise((r) => setTimeout(r, 3000));
      // The card closes the designer once it hears back, and its requests with it
      await route.continue().catch(() => {});
    });
    const answer = await applyChatTheme(admin, shelfTheme('From a chat'), false, { before: slowGallery });
    if (answer.status !== 'applied') throw new Error('the theme got ' + JSON.stringify(answer));
    const names = await libraryNames(admin);
    if (!held) throw new Error('no gallery save was held back');
    if (!names.includes('From a chat')) throw new Error('the chat heard "applied" while the gallery had ' + JSON.stringify(names));
  } finally {
    for (const context of browser.contexts()) await context.close();
    await resetGallery(admin);
  }
});

test('a slider\'s repaint leaves the galleries and the text editors alone', async ({ admin }) => {
  const GALLERIES = ['snapshot-list', 'canvas-preset-gallery', 'css-preset-gallery', 'gradient-preset-gallery'];
  const EDITORS = ['custom-css-editor', 'manual-overrides-editor', 'canvas-fx-editor'];
  const forty = (make) => Array.from({ length: 40 }, (_, i) => make(i));
  let page;
  try {
    await saveTheme(admin, markerTheme('instance', { c: 30, customCSS: '.a { color: red; }', customCssEnabled: true, manualOverrides: '--tdp-x: 1;', canvasScript: 'self.onmessage = function () {};' }));
    await saveLibrary(admin, {
      snapshots: forty((i) => shelfTheme('Theme ' + i)),
      canvas_presets: forty((i) => ({ name: 'Script ' + i, script: `self.onmessage = function () { return ${i}; };` })),
      css_presets: forty((i) => ({ name: 'Snippet ' + i, code: `.a${i} { color: red; }` })),
      gradient_presets: forty((i) => ({ name: 'Gradient ' + i, type: 'linear', stops: [{ color: '#112233', position: i }, { color: '#445566', position: 100 }] })),
    });
    page = await openGallery(admin);
    await page.click('.tab[data-tab="lch"]');
    await page.focus('#sl-h');
    const cards = await page.evaluate((ids) => ids.map((id) => document.getElementById(id).children.length), GALLERIES);
    if (cards.some((n) => n < 40)) throw new Error('the galleries show ' + cards);
    await page.evaluate(([galleries, editors]) => {
      window.tdpWork = {};
      const note = (id) => { window.tdpWork[id] = (window.tdpWork[id] || 0) + 1; };
      galleries.forEach((id) => new MutationObserver((ms) => ms.forEach(() => note(id)))
        .observe(document.getElementById(id), { childList: true, characterData: true, subtree: true }));
      const value = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
      Object.defineProperty(HTMLTextAreaElement.prototype, 'value', { ...value, set(text) {
        if (editors.includes(this.id)) note(this.id);
        value.set.call(this, text);
      } });
    }, [GALLERIES, EDITORS]);
    const look = () => page.evaluate(() => [document.getElementById('sl-h').value, document.getElementById('ramp-gray').innerHTML]);
    const before = await look();
    for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight');
    await new Promise((r) => setTimeout(r, 500));
    const after = await look();
    if (Number(after[0]) - Number(before[0]) !== 20 || after[1] === before[1]) throw new Error(`the slider went from ${before[0]} to ${after[0]} without a repaint`);
    const work = await page.evaluate(() => window.tdpWork);
    if (Object.keys(work).length) throw new Error('20 steps of the Hue slider rewrote ' + JSON.stringify(work));
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

// ── The Themes tabs in Settings ──

// The tab list: each tab's panel id, ours marked with *
const settingsTabs = (page) => page.$$eval('#settings-tabs-container button[role="tab"]', (tabs) =>
  tabs.map((t) => (t.classList.contains('tdp-settings-tab') ? '*' : '') + t.getAttribute('aria-controls')));

test('the Themes tabs sit after Personalization and after the admin Interface', async ({ admin, user }) => {
  await Promise.all([[admin, true], [user, false]].map(async ([token, isAdmin]) => {
    const page = await openPage({ token });
    await page.goto(BASE + '/');
    await loaderReady(page);
    await openSettings(page);
    const after = (tabs, id) => tabs[tabs.indexOf('*' + id) - 1];
    await waitFor(`the tabs of ${isAdmin ? 'an admin' : 'a user'}`, async () => {
      const tabs = await settingsTabs(page);
      const right = after(tabs, 'tab-theme-designer') === 'tab-personalization'
        && (isAdmin ? after(tabs, 'tab-admin-theme-designer') === 'tab-admin-interface' : !tabs.includes('*tab-admin-theme-designer'))
        && tabs.filter((t) => t.startsWith('*')).length === (isAdmin ? 2 : 1);
      return right || tabs.join(' ');
    });
    const labels = await page.$$eval('#settings-tabs-container .tdp-settings-tab', (tabs) => tabs.map((t) => t.innerText.trim()).join());
    if (labels !== (isAdmin ? 'Themes,Themes' : 'Themes')) throw new Error('the tabs read ' + labels);
    expectNoErrors(page);
  }));
});

// A page stuck in a loop answers nothing asked of it, and the run would wait
// for it for good
function answered(what, promise) {
  return Promise.race([promise, new Promise((_, fail) => setTimeout(() => fail(new Error(what + ': the page stopped answering')), WAIT_MS))]);
}

test('with both Themes tabs last in the list, they don\'t keep moving each other', async ({ admin }) => {
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await openSettings(page);
  await page.waitForSelector('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]', { timeout: WAIT_MS });
  // A search that leaves none of Open WebUI's own tabs
  await page.fill('#settings-tabs-container input', 'themes designer');
  await waitFor('only the two Themes tabs', async () => {
    const tabs = await answered('a search for the Themes tabs', settingsTabs(page));
    return (tabs.length === 2 && tabs.every((t) => t.startsWith('*'))) || tabs.join(' ');
  });
  await new Promise((r) => setTimeout(r, 500));
  const changes = await answered('with both Themes tabs last', page.evaluate(() => new Promise((resolve) => {
    let n = 0;
    const seen = new MutationObserver((ms) => { n += ms.length; });
    seen.observe(document.getElementById('settings-tabs-container'), { childList: true, attributes: true, subtree: true });
    setTimeout(() => { seen.disconnect(); resolve(n); }, 1000);
  })));
  if (changes > 4) throw new Error(`the tab list changed ${changes} times in a second with nothing happening`);
  expectNoErrors(page);
});

test('turning the function off takes the Themes tabs and the open designers off every page, and a Global Reset leaves them', async ({ admin }) => {
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  const app = async (path) => {
    const page = await openPage({ token: admin });
    // Counts the resets the page hears of: an open designer can save a theme
    // again right after one, so the page's look doesn't show it got there
    await page.addInitScript(() => {
      window.tdpResets = 0;
      const ES = window.EventSource;
      window.EventSource = function (url, init) {
        const es = new ES(url, init);
        es.addEventListener('theme-disable', () => { window.tdpResets++; });
        return es;
      };
      window.EventSource.prototype = ES.prototype;
      window.EventSource.CLOSED = ES.CLOSED;
    });
    await page.goto(BASE + path);
    await loaderReady(page);
    return page;
  };
  // What the page has of ours, and whether Open WebUI's own page is back
  const ours = (page) => page.evaluate(() => {
    const nav = document.getElementById('settings-tabs-container');
    const tab = nav && nav.querySelector('button[role="tab"][aria-selected="true"]:not(.tdp-settings-tab)');
    const panel = tab && document.getElementById(tab.getAttribute('aria-controls'));
    return {
      tabs: document.querySelectorAll('.tdp-settings-tab').length,
      designers: [...document.querySelectorAll('.tdp-settings-panel iframe')].filter((f) => f.checkVisibility()).length,
      frames: document.querySelectorAll('.tdp-settings-panel').length,
      native: !!panel && panel.checkVisibility(),
    };
  });
  const expectOurs = (page, what, want) => waitFor(what, async () => {
    const got = await ours(page);
    return Object.keys(want).every((k) => got[k] === want[k]) || got;
  });
  let off = false;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await removePersonalTheme(admin);
    const settings = await app('/');
    await openSettings(settings);
    await settings.click('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]');
    // The Admin Panel's old address, which opens Settings
    const other = await app('/admin');
    await other.click('#settings-tabs-container .tdp-settings-tab[data-tdp-key="personal"]', { timeout: WAIT_MS });
    const pages = [settings, other];
    for (const page of pages) await expectOurs(page, 'an open designer', { tabs: 2, designers: 1 });
    // Until the designers have loaded and saved what they opened with
    await new Promise((r) => setTimeout(r, 2500));

    const reset = await api('POST', ROUTE, { css: '', reset: true }, admin);
    if (reset.status !== 200) throw new Error('the Global Reset answered ' + reset.status);
    for (const page of pages) await waitFor('the page to hear of the Global Reset', async () => await page.evaluate(() => window.tdpResets) > 0 || 'not yet');
    await new Promise((r) => setTimeout(r, 500));
    for (const page of pages) {
      const got = await ours(page);
      if (got.tabs !== 2 || got.designers !== 1) throw new Error('a Global Reset left ' + JSON.stringify(got));
    }

    await toggle(); off = true;
    for (const page of pages) await expectOurs(page, 'Open WebUI\'s own page once the function is off', { tabs: 0, designers: 0, frames: 0, native: true });
    for (const page of pages) expectNoErrors(page);
  } finally {
    for (const context of browser.contexts()) await context.close();
    if (off) await toggle();
    await setValves(admin, {});
    await removePersonalTheme(admin);
    await resetGallery(admin);
  }
});

// What `lines` do inside Open WebUI, which loads them as a function and drops it again
async function runInOpenWebui(admin, lines) {
  const id = 'tdp_run_once';
  const content = ['import glob, os', 'from open_webui.env import DATA_DIR', 'THEME = os.path.join(str(DATA_DIR), "theme")', ...lines,
    'class Pipe:', '    def pipe(self, body: dict) -> str:', '        return ""'].join('\n');
  const made = await api('POST', '/api/v1/functions/create', { id, name: 'Run once', content, meta: { description: 'End-to-end tests' } }, admin);
  await api('DELETE', `/api/v1/functions/id/${id}/delete`, undefined, admin);
  if (made.status !== 200) throw new Error('Could not run in Open WebUI: ' + JSON.stringify(made.json));
}

const editorText = (page, id = 'custom-css-editor') => page.$eval('#' + id, (e) => e.value);

test('changing Designer URL takes no address of Open WebUI\'s own or of another plugin away, and the earlier address goes on answering', async ({ admin }) => {
  const front = async () => (await fetch(BASE + '/')).status;
  const models = async () => Array.isArray((await api('GET', '/api/v1/models', undefined, admin)).json?.data) ? 'a list' : 'no list';
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  const before = [await front(), await models()].join();
  if (before !== '200,a list') throw new Error('Open WebUI answers ' + before);
  // One that another plugin put there, and one below an address the designer is moved to
  const others = ['/api/v1/other-plugin', '/api/v1/looks/events'];
  const changeRoutes = (line) => runInOpenWebui(admin, ['from open_webui.main import app', 'from starlette.responses import PlainTextResponse', 'from starlette.routing import Route',
    `OTHERS = ${JSON.stringify(others)}`, 'async def other(request):', '    return PlainTextResponse("another plugin")', line]);
  const missing = async () => {
    const said = await Promise.all(others.map(async (path) => (await fetch(BASE + path, { headers: { Accept: 'text/plain' }, signal: AbortSignal.timeout(5000) }).then((r) => r.text()).catch(() => '')) === 'another plugin'));
    return others.filter((_, i) => !said[i]).join(' and ');
  };
  const problems = [];
  try {
    await changeRoutes('app.routes[0:0] = [Route(path, other) for path in OTHERS]');
    if (await missing()) throw new Error('the other plugin does not answer at ' + await missing());
    await saveTheme(admin, markerTheme('instance'));
    for (const url of ['/', '/api/v1/models', '/api/v1/other-plugin', '/api/v1/looks', ROUTE]) {
      await setValves(admin, { designer_url: url });
      await new Promise((r) => setTimeout(r, 500));  // the routes move right behind the answer
      if (await missing()) {
        problems.push(`with Designer URL set to ${url}, another plugin no longer answers at ${await missing()}`);
        others.length = 0;
      }
      const now = [await front(), await models()].join();
      if (now !== before) problems.push(`with Designer URL set to ${url}, the frontend and the list of models answer ${now}, before ${before}`);
    }
    // Both changed while the function is off, which hears of nothing then
    await setValves(admin, {});
    await toggle();
    await setValves(admin, { designer_url: '/api/v1/looks' });
    await saveCode(admin, fs.readFileSync(FUNCTION_FILE, 'utf8') + '\n# once more\n');
    await toggle();
    await new Promise((r) => setTimeout(r, 1000));
    for (const base of [ROUTE, '/api/v1/looks']) {
      const text = await (await fetch(BASE + base + '/theme.css', { cache: 'no-store' })).text();
      if (!text.includes('--tdp-vars: instance')) problems.push(`${base}/theme.css answers ${JSON.stringify(text.slice(0, 60))} after an update of the function`);
    }
  } finally {
    await changeRoutes('app.routes[:] = [r for r in app.routes if getattr(getattr(r, "endpoint", None), "__name__", "") != "other"]');
    await installFunction(admin);
    await waitFor('the designer back at its own address', async () => {
      const { status } = await api('POST', ROUTE, markerTheme('instance'), admin);
      return status === 200 || status;
    });
  }
  if (problems.length) throw new Error(problems.join('; '));
});

test('text just typed in an editor stays when another control is used, and JSON, Overwrite and the animation\'s switch act on it', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Ember')], css_presets: [{ name: 'Snippet', code: 'a{}' }] });
    const page = await openWatchedDesigner(admin), problems = [];
    // Types and does the rest in one go, long before the editor hands its text over
    const typeThen = (text, ids, editor = 'custom-css-editor') => page.evaluate(([t, buttons, id]) => {
      const e = document.getElementById(id);
      e.value = t;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      for (const button of buttons) document.querySelector(button).click();
    }, [text, ids, editor]);
    const saved = async (field) => (await savedState(admin)).dark[field];

    await typeThen('/* one */', ['#toggle-auto-scope']);
    if (await editorText(page) !== '/* one */') problems.push(`a switch put ${JSON.stringify(await editorText(page))} into the editor`);
    // Typing goes on from what is there
    await page.evaluate(() => { const e = document.getElementById('custom-css-editor'); e.value += '/* two */'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    await new Promise((r) => setTimeout(r, 1500));
    if (await saved('customCSS') !== '/* one *//* two */') problems.push(`typed on after it, the Custom CSS is ${JSON.stringify(await saved('customCSS'))}`);
    // Each is undone by itself
    await clickById(page, 'undo-btn');
    const undone = await page.evaluate(() => [document.getElementById('custom-css-editor').value, document.getElementById('toggle-auto-scope').checked].join());
    if (undone !== ',false') problems.push(`one Undo leaves the text and the switch at ${undone}`);
    // Also when the switch comes later, but before the typing counts as finished
    await typeThen('/* three */', []);
    await new Promise((r) => setTimeout(r, 700));
    await page.evaluate(() => { document.getElementById('toggle-auto-scope').click(); document.getElementById('undo-btn').click(); });
    if (await editorText(page) !== '/* three */') problems.push(`Undo of the switch took the text along: ${JSON.stringify(await editorText(page))}`);

    await typeThen('/* for JSON */', ['#json-view-btn']);
    const json = await editorText(page, 'json-view-textarea');
    if (!json.includes('/* for JSON */')) problems.push('JSON shows the theme without the text');
    await clickById(page, 'json-close-btn');

    await typeThen('/* overwritten */', ['#snapshot-list [data-action="overwrite-theme"]', '#confirm-overwrite-btn']);
    await waitFor('the overwritten theme', async () => {
      const css = (await savedGallery(admin)).snapshots[0].dark.customCSS;
      return css === '/* overwritten */' || css || 'none';
    }, 4000).catch((e) => problems.push(e.message));
    const ref = (await savedState(admin))._activeThemeRef?.dark;
    if (ref?.id !== 0) problems.push(`the overwritten theme isn't saved as the one in use: ${JSON.stringify(ref)}`);

    // The preset counts as the one in use, though the text comes to the theme after it
    await typeThen('/* a new snippet */', ['[data-action="overwrite-css"]']);
    await new Promise((r) => setTimeout(r, 1500));
    const [snippet, inUse] = [(await savedGallery(admin)).css_presets[0].code, (await savedState(admin))._activeCssRef?.dark];
    if (snippet !== '/* a new snippet */' || inUse !== 0) problems.push(`the snippet is ${JSON.stringify(snippet)}, and the one in use ${JSON.stringify(inUse)}`);

    // To another mode and back, all before the text counts as typed
    await typeThen('/* dark */', ['.mode-btn[data-mode="light"]', '.mode-btn[data-mode="dark"]']);
    if (await editorText(page) !== '/* dark */') problems.push(`back in Dark, its editor shows ${JSON.stringify(await editorText(page))}`);

    const on = await page.$eval('#toggle-canvas-fx', (s) => s.checked);
    await typeThen(LIVE_SCRIPT, ['#toggle-canvas-fx'], 'canvas-fx-editor');
    if (await page.$eval('#toggle-canvas-fx', (s) => s.checked) === on) problems.push('the switch of the animation doesn\'t turn');
    await waitFor('the animation and its switch', async () => (await saved('canvasEnabled') === !on && await saved('canvasScript') === LIVE_SCRIPT) || 'not saved', 5000).catch((e) => problems.push(e.message));
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
    await resetGallery(admin);
  }
});

test('a page closed or reloaded right after a change asks once and loses nothing: a deleted gallery theme, and text still being typed', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Ember'), shelfTheme('Moss')] });
    const page = await openWatchedDesigner(admin), problems = [];
    let asked = 0;
    // Nobody answers it at once
    page.on('dialog', async (d) => { asked++; await new Promise((r) => setTimeout(r, 1000)); d.accept().catch(() => {}); });
    await page.mouse.click(5, 5);  // the browser asks only on a page someone has used
    const leave = async (what, act) => {
      await page.evaluate(act);
      asked = 0;
      await page.reload();
      await designerSettled(page);
      if (asked !== 1) problems.push(`${what}: the browser asked ${asked} times`);
      await page.mouse.click(5, 5);
    };
    await leave('a deleted theme', () => {
      document.querySelector('#snapshot-list .delete-snapshot').click();
      document.getElementById('confirm-delete-btn').click();
    });
    const names = (await libraryNames(admin)).join();
    if (names !== 'Moss') problems.push('after the reload the gallery has ' + names);
    // One that changes nothing about the theme in use
    await leave('a renamed theme', () => {
      document.querySelector('#snapshot-list .edit-snapshot').click();
      document.getElementById('rename-input').value = 'Fern';
      document.getElementById('confirm-rename-btn').click();
    });
    if ((await libraryNames(admin)).join() !== 'Fern') problems.push('after the reload the gallery has ' + await libraryNames(admin));
    await leave('typed text', () => {
      const e = document.getElementById('custom-css-editor');
      e.value = '/* last words */';
      e.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const { customCSS } = (await savedState(admin)).dark;
    if (customCSS !== '/* last words */') problems.push('after the reload the Custom CSS is ' + JSON.stringify(customCSS));
    // On a slow line, a save that has left hasn't arrived yet
    let left = 0;
    const slowly = (url) => url.pathname === ROUTE;
    await page.route(slowly, async (route) => {
      if (route.request().method() === 'POST') { left++; await new Promise((r) => setTimeout(r, 700)); }
      await route.continue().catch(() => {});
    });
    await flipCustomCss(page);
    await waitFor('the save on its way', async () => left > 0 || 'not sent');
    await leave('a save on its way', () => {});
    if (!(await savedState(admin)).dark.customCssEnabled) problems.push('the save that was on its way is lost');
    await page.unroute(slowly);
    asked = 0;
    await page.reload();
    await designerSettled(page);
    if (asked) problems.push('with nothing changed the browser asks too');
    // Nor for what the page saves by itself as it opens
    await page.route(slowly, async (route) => {
      if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 2000));
      await route.continue().catch(() => {});
    });
    await page.reload();
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await page.mouse.click(5, 5);
    await new Promise((r) => setTimeout(r, 700));
    asked = 0;
    await page.reload();
    if (asked) problems.push('for the save a page makes as it opens the browser asks too');
    await page.unroute(slowly);
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
    await resetGallery(admin);
  }
});

test('a change right before a script takes the page away, as signing out does, is sent before the browser asks', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    for (const how of ['reload', 'href']) {
      await saveLibrary(admin, { snapshots: [shelfTheme('Ember'), shelfTheme('Moss')] });
      const page = await openWatchedDesigner(admin);
      let sent = null;
      page.on('dialog', async (dialog) => { await new Promise((r) => setTimeout(r, 500)); sent = page.posts.length - before; await dialog.accept().catch(() => {}); });
      await page.mouse.click(5, 5);  // the browser asks only on a page someone has used
      const before = page.posts.length;
      await page.evaluate((how) => {
        document.querySelector('#snapshot-list .delete-snapshot').click();
        document.getElementById('confirm-delete-btn').click();
        const e = document.getElementById('custom-css-editor');
        e.value = `/* last words before ${how} */`;
        e.dispatchEvent(new Event('input', { bubbles: true }));
        if (how === 'reload') location.reload(); else location.href = '/api/version';
      }, how).catch(() => {});  // the page goes from under it
      await waitFor(`the question at ${how}`, async () => sent !== null || 'not asked');
      if (sent !== 2) throw new Error(`at ${how} ${sent} of 2 saves had left when the browser's question was answered`);
      await waitFor(`what was saved at ${how}`, async () => {
        const got = `${await libraryNames(admin)} ${(await savedState(admin)).dark.customCSS}`;
        return got === `Moss /* last words before ${how} */` || got;
      });
      await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
    await resetGallery(admin);
  }
});

test('a Factory Reset made in Draft takes the draft along', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const page = await openWatchedDesigner(admin);
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await clickById(page, 'draft-switch');
    await typeInto(page, 'custom-css-editor', '/* the draft */');
    await waitFor('the draft in its tab', async () => await page.evaluate(() => (sessionStorage.getItem('owui_dev_theme_v1') || '').includes('the draft')) || 'not there');
    await page.evaluate(() => { document.getElementById('factory-reset-btn').click(); document.getElementById('factory-backup-cb').checked = false; });
    const loads = page.loads.length;
    await clickById(page, 'confirm-factory-reset-btn');
    await waitFor('the reload', async () => page.loads.length > loads || 'not reloaded');
    await designerSettled(page);
    const left = await page.evaluate(() => Object.keys(sessionStorage).filter((k) => sessionStorage.getItem(k).includes('the draft')).join());
    if (left) throw new Error('the reset left the draft in ' + left);
    if (!await inDraft(page)) await clickById(page, 'draft-switch');
    await page.reload();
    await designerSettled(page);
    const [text, hue] = [await editorText(page), await page.$eval('#sl-h', (s) => s.value)];
    if (text || hue === '120') throw new Error(`Draft brought the wiped theme back: hue ${hue}, Custom CSS ${JSON.stringify(text)}`);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
    await resetGallery(admin);
  }
});

test('Use instance theme says so when the server refuses or doesn\'t answer, and the personal theme stays on the page', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    await saveTheme(user, markerTheme('mine', { h: 33 }), true);
    const page = await openWatchedDesigner(user, '?scope=me');
    let answer = null, slowly = false;
    await page.route((url) => url.pathname === ROUTE + '/me', async (route) => {
      const body = route.request().method() === 'POST' && route.request().postDataJSON();
      if (body && body.state && slowly) {
        // It arrives, whether or not the page still waits for it
        await new Promise((r) => setTimeout(r, 2000));
        return route.fulfill({ response: await route.fetch() }).catch(() => {});
      }
      if (body && body.reset) await new Promise((r) => setTimeout(r, 1000));  // time to type on
      if (!body || !body.reset || !answer) return route.continue();
      return answer === 'network' ? route.abort('connectionrefused') : route.fulfill({ status: answer, contentType: 'application/json', body: '{"error":"refused for the test"}' });
    });
    let asked = 0;
    page.on('dialog', (d) => { asked++; d.accept().catch(() => {}); });
    const type = (text) => page.evaluate((t) => { const e = document.getElementById('custom-css-editor'); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    const loads = page.loads.length;
    for (const [how, says] of [[500, /refused for the test/], ['network', /personal theme/]]) {
      answer = how;
      await clickById(page, 'tdp-use-instance-btn');
      await page.click('#ask-modal-confirm-btn');
      await type(`/* typed before ${how} */`);
      await expectToast(page, says);
      await new Promise((r) => setTimeout(r, 1200));
      if (page.loads.length !== loads) throw new Error(`answered ${how}, the page reloaded as if it had worked`);
      const { customCSS } = (await savedPersonalState(user)).dark;
      if (customCSS !== `/* typed before ${how} */`) throw new Error(`what was typed until the answer ${how} isn't saved: ${JSON.stringify(customCSS)}`);
    }
    // Nor does a save that is still on its way bring the theme back afterwards, or one typed meanwhile
    answer = null;
    slowly = true;
    await flipCustomCss(page);
    await clickById(page, 'tdp-use-instance-btn');
    await page.click('#ask-modal-confirm-btn');
    await type('/* typed before the reload */');
    await waitFor('the reload once it worked', async () => page.loads.length > loads || 'not reloaded');
    await new Promise((r) => setTimeout(r, 2500));
    await designerSettled(page);
    if ((await savedPersonalState(user)).dark) throw new Error('the personal theme is there again');
    if (asked) throw new Error('the browser asked about leaving');
    expectNoErrors(page);
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('with Enable Auth Page Theming off, opening the personal designer makes nobody a theme of their own', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120, themeShowAuth: true, canvasShowAuth: true }));
    await setValves(admin, { enable_auth_page_theming: false });
    await leaveUserClean(user);
    const page = await openWatchedDesigner(user, '?scope=me');
    const own = await savedPersonalState(user);
    if (page.posts.some((p) => p.state) || own.dark) throw new Error('it saved a personal theme with hue ' + own.dark?.h);
    // A change makes one, and the instance's flags don't come along
    await flipCustomCss(page);
    await waitFor('the personal theme', async () => 'dark' in await savedPersonalState(user) || 'not saved');
    const sent = JSON.parse(page.posts.findLast((p) => p.state).state).dark;
    if (sent.themeShowAuth !== false || sent.canvasShowAuth !== false) throw new Error('the theme made still shows on the sign-in page');
    expectNoErrors(page);
  } finally {
    await leaveUserClean(user);
    await setValves(admin, {});
    await leaveInstanceClean(admin);
  }
});

test('a change the server didn\'t take is still offered after a second reload, and a theme from a chat leaves it alone', async ({ admin, user }) => {
  const KEPT = 'owui_tdp_me_unsaved_theme';
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveTheme(user, markerTheme('mine', { h: 33 }), true);
    const page = await designerWithSaves(user, true);
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await failOneSave(page, 502);
    const kept = () => page.evaluate((key) => sessionStorage.getItem(key) !== null, KEPT);
    if (!await kept()) throw new Error('the change isn\'t kept at all');
    for (const n of ['first', 'second']) {
      await page.reload();
      await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
      await waitFor(`the question after the ${n} reload`, async () => await page.evaluate(() => {
        const ask = document.getElementById('ask-modal');
        return getComputedStyle(ask).display !== 'none' && /Save the changes this tab kept/.test(ask.textContent);
      }) || 'not asked');
      await new Promise((r) => setTimeout(r, 2000));
      if (!await kept()) throw new Error(`the kept change is gone while the question of the ${n} reload is open`);
    }
    await page.context().close();

    let still = null;
    const theme = { name: 'From the chat', version: '1.0.0', ...JSON.parse(markerTheme('chat', { h: 77 }).state) };
    const said = await applyChatTheme(user, theme, false, {
      personal: true,
      before: (tab) => tab.evaluate(([key, state]) => sessionStorage.setItem(key, JSON.stringify({ scope: 'personal', state, base: '' })), [KEPT, markerTheme('mine', { h: 44 }).state]),
      ready: async (tab) => { await new Promise((r) => setTimeout(r, 1500)); still = await tab.evaluate((key) => sessionStorage.getItem(key), KEPT); },
    });
    if (said.status !== 'applied') throw new Error('the chat was told ' + JSON.stringify(said));
    if (still === null) throw new Error('the hidden page of the chat dropped the change this tab keeps for Retry');
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('with browser storage full, nobody\'s copy of a theme is kept under another person\'s name', async ({ admin, user }) => {
  const long = markerTheme('mine');
  long.css = long.css.replace('html {', `html { --pad: '${'x'.repeat(40000)}';`);
  delete long.sections;
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('small'), true);
  await saveTheme(admin, long, true);
  try {
    const page = await openThemed(user);
    await expectParts(page, allParts('small'));
    await page.evaluate(() => {
      localStorage.setItem('tdp-test-room', 'x'.repeat(2000));  // for a sign-in, and no theme
      for (let size = 1 << 22, n = 0; size > 200; ) {
        try { localStorage.setItem('tdp-test-filler-' + n++, 'x'.repeat(size)); } catch { size >>= 1; }
      }
      localStorage.removeItem('tdp-test-room');
    });
    // As Open WebUI does when someone signs out and somebody else in: no reload
    await page.evaluate(([token]) => { localStorage.setItem('token', token); document.cookie = `token=${token}; path=/`; }, [admin]);
    await page.evaluate(() => { history.pushState({}, '', '/?again'); document.dispatchEvent(new Event('visibilitychange')); });
    await expectParts(page, { vars: 'mine' }, 'the second person\'s theme');
    const kept = await page.evaluate(() => ['uid', 'css'].map((k) => localStorage.getItem('owui_tdp_personal_' + k)));
    const me = (await api('GET', '/api/v1/auths/', undefined, admin)).json.id;
    if (kept[0] === me && (kept[1] || '').includes('small')) throw new Error('the first person\'s css is kept as the second one\'s');
  } finally {
    await removePersonalTheme(user);
    await removePersonalTheme(admin);
  }
});

test('an answer to the AI Consultant that is a proxy\'s page changes nothing and says so', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const page = await openWatchedDesigner(admin);
    await page.route((url) => url.pathname === ROUTE + '/consult', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Sign in</h1>' }));
    await clickById(page, 'ai-consult-btn');
    await page.fill('#ai-consult-input', 'warm copper');
    await page.click('#ai-consult-go');
    await waitFor('the message', async () => { const said = await page.$eval('#ai-consult-status', (s) => s.innerText); return /could not answer/.test(said) || said; }, 5000).catch((e) => e);
    await new Promise((r) => setTimeout(r, 1000));
    const { dark } = await savedState(admin);
    if (dark.h !== 120) throw new Error(`the hue is ${JSON.stringify(dark.h)}, and the page says ${JSON.stringify(await actionToast(page))}`);
    const said = await page.$eval('#ai-consult-status', (s) => s.innerText);
    if (!/could not answer/.test(said)) throw new Error('the dialog says ' + JSON.stringify(said));
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a designer come back to with the browser\'s Back shows the theme of now in its controls', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120, customCSS: '/* old */', customCssEnabled: true }));
    const page = await openWatchedDesigner(admin);
    await page.click('[data-tab="custom"]');
    await page.fill('#custom-css-editor', '/* old, and typed on */');
    await page.keyboard.press('Shift');
    await waitFor('the typed text', async () => (await savedState(admin)).dark.customCSS === '/* old, and typed on */' || 'not saved');
    await page.goto(BASE + '/health');
    await saveTheme(admin, markerTheme('instance', { h: 77, customCSS: '/* newer */', customCssEnabled: true }));
    await page.goBack();
    await designerSettled(page);
    await new Promise((r) => setTimeout(r, 1000));
    const shown = await page.evaluate(() => [document.getElementById('custom-css-editor').value, document.getElementById('sl-h').value].join());
    if (shown !== '/* newer */,77') throw new Error('its controls show ' + shown);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a designer whose closing was canceled still hears of other designers\' saves', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const page = await openWatchedDesigner(admin);
    await page.evaluate(() => { window.addEventListener('beforeunload', (e) => { e.preventDefault(); }, { once: true }); });
    await page.mouse.click(5, 5);
    const asked = page.waitForEvent('dialog', { timeout: WAIT_MS });
    await page.evaluate(() => { setTimeout(() => { location.href = '/health'; }); });
    await (await asked).dismiss();
    const [streams, loads] = [page.streams, page.loads.length];
    await waitFor('its live connection', async () => page.streams > streams || 'not back', 8000).catch(() => {});
    if (page.loads.length > loads) throw new Error('the page was left after all');
    await api('POST', ROUTE, { ...markerTheme('elsewhere', { h: 77 }), origin: 'anotherdesigner' }, admin);
    await waitFor('the other designer\'s theme', async () => await page.$eval('#sl-h', (s) => s.value).catch(() => '') === '77' || 'not shown', 20000);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('Publish waits for a save from before Draft, and doesn\'t reload the designer for itself', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120 }));
    const page = await openWatchedDesigner(admin);
    let first = true;
    await page.evaluate(() => {
      const { hold } = Others;
      Others.hold = (kind, said) => { window.__tdpHeld = said; return hold(kind, said); };
    });
    await page.route((url) => url.pathname === ROUTE, async (route) => {
      if (route.request().method() === 'POST' && route.request().postDataJSON()?.state && first) {
        first = false;
        await new Promise((r) => setTimeout(r, 2500));
      }
      await route.continue();
    });
    await typeInto(page, 'custom-css-editor', '/* live */');
    await waitFor('the save on its way', async () => !first || 'not sent');
    await clickById(page, 'draft-switch');
    await typeInto(page, 'custom-css-editor', '/* published */');
    await new Promise((r) => setTimeout(r, 700));
    await clickById(page, 'draft-publish-btn');
    await expectToast(page, /Published/);
    const held = await page.evaluate(() => window.__tdpHeld?.stateTag), { headers } = await fetch(BASE + ROUTE + '/state.json', { cache: 'no-store' });
    if (held !== headers.get('etag')) throw new Error(`it knows its own version as ${held}, and the server as ${headers.get('etag')}`);
    await new Promise((r) => setTimeout(r, 3000));
    const { customCSS } = (await savedState(admin)).dark;
    if (customCSS !== '/* published */') throw new Error('everyone has the Custom CSS ' + JSON.stringify(customCSS));
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('with Canvas FX off, a save that changes nothing leaves the browser\'s copy as it is delivered', async ({ admin }) => {
  const other = '/* a rule of the theme */';
  const theme = liveTheme();
  theme.sections.structural = `/*[OWUI_STRUCTURAL_START]*/\n${other}\n/*[OWUI_CLEAR_CANVAS_START]*/\nhtml { --tdp-cleared: 1; }\n/*[OWUI_CLEAR_CANVAS_END]*/\n/*[OWUI_STRUCTURAL_END]*/\n`;
  theme.css = PARTS.map((p) => theme.sections[p]).join('');
  try {
    await setValves(admin, { enable_canvas_fx: false });
    // Open WebUI answers before the function has the new setting. Asked with another theme, so that the first save below is one
    const asking = { ...theme, css: theme.css + '/* asking */\n' };
    await waitFor('the setting', async () => Boolean((await api('POST', ROUTE, asking, admin)).json?.css));
    const answers = [];
    for (let i = 0; i < 2; i++) answers.push((await api('POST', ROUTE, theme, admin)).json);
    for (const [i, { css }] of answers.entries()) {
      if (!css || css.includes('--tdp-cleared') || !css.includes(other)) throw new Error(`the ${i ? 'second' : 'first'} answer has the css ${JSON.stringify(css?.slice(0, 60))}`);
    }
  } finally {
    await setValves(admin, {});
    await leaveInstanceClean(admin);
  }
});

test('an address of the user\'s own background picture that would end the rule it stands in is left out', async ({ admin }) => {
  const before = await setChatBackground(admin, 'https://pictures.test/mine\\');
  try {
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance'), { dimming: 40, pages: { notes: { source: 'chat', share: 60 } } }));
    const page = await openThemed(admin);
    await go(page, '/notes');
    await new Promise((r) => setTimeout(r, 2500));
    const [text, count] = await page.evaluate(() => { const s = document.getElementById('owui-tdp-hidden-bg'); return [s?.textContent || '', s?.sheet.cssRules.length || 0]; });
    if (text.includes('pictures.test')) throw new Error(`of ${text.split('\n').length} rules the browser takes ${count}`);
    if (!count || count !== text.split('\n').length) throw new Error(`the page has ${count} of these rules: ${text.slice(0, 200)}`);
  } finally {
    await setChatBackground(admin, before);
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a designer that opens in Draft doesn\'t take its own first gallery save for another designer\'s', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Ember')] });  // it adds the example animation as it opens, so it saves
    const page = await openWatchedDesigner(admin, '', async (p) => {
      await p.addInitScript(() => { sessionStorage.setItem('owui_theme_draft_mode', '1'); });
      let first = true, arrived;
      const saved = new Promise((r) => { arrived = r; });
      await p.route((url) => url.pathname === ROUTE, async (route) => {
        if (route.request().method() !== 'POST' || !route.request().postDataJSON()?.library || !first) return route.continue();
        first = false;
        const response = await route.fetch();
        arrived();
        await new Promise((r) => setTimeout(r, 2500));
        await route.fulfill({ response }).catch(() => {});
      });
      // Its live connection opens after the save has arrived, and before the page has the answer
      await p.route((url) => url.pathname === ROUTE + '/events' && url.searchParams.has('_badge'), async (route) => { await saved; await route.continue().catch(() => {}); });
    });
    if (!await inDraft(page)) throw new Error('it isn\'t in Draft');
    await deleteCard(page, '#snapshot-list', 'Ember');
    await waitFor('the deleted theme gone from the server', async () => (await libraryNames(admin)).join() === '' || `${await libraryNames(admin)}, and it says ${await actionToast(page)}`, 6000);
    // Another designer's save still pauses it
    await api('POST', ROUTE, { css: '', state: '', origin: 'anotherdesigner', library: JSON.stringify({ snapshots: [shelfTheme('Theirs')] }) }, admin);
    await expectToast(page, /gallery changed elsewhere/);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
    await resetGallery(admin);
  }
});

test('a change made right after the designer opened doesn\'t make it reload for the save it opens with, and another designer\'s save still does', async ({ admin }) => {
  try {
    for (const part of ['state', 'library']) {
      await saveTheme(admin, markerTheme('instance'));
      await saveLibrary(admin, { snapshots: [shelfTheme('Ember')] });
      let first = true, arrived, give;
      const saved = new Promise((r) => { arrived = r; }), given = new Promise((r) => { give = r; });
      const page = await openWatchedDesigner(admin, '', async (p) => {
        await p.route((url) => url.pathname === ROUTE, async (route) => {
          if (route.request().method() !== 'POST' || !route.request().postDataJSON()?.[part] || !first) return route.continue();
          first = false;
          const response = await route.fetch();
          arrived();
          await given;
          await route.fulfill({ response }).catch(() => {});
        });
        // What the server says is saved reaches the page before the answer to that save does
        await p.route((url) => url.pathname === ROUTE + '/events' && url.searchParams.has('_badge'), async (route) => { await saved; await route.continue().catch(() => {}); });
        p.changed = (async () => {
          await waitFor(`the page taking the ${part} for someone else's`, async () => (await p.evaluate(() => Others.willReload).catch(() => false)) || 'not yet');
          give();
          if (part === 'state') await typeInto(p, 'custom-css-editor', '/* at once */');
          else await deleteCard(p, '#snapshot-list', 'Ember');
        })();
        p.changed.catch(() => {});  // thrown below
      });
      await page.changed;
      await waitFor('the change saved', async () => part === 'state' ? (await savedState(admin)).dark.customCSS === '/* at once */' : (await libraryNames(admin)).join() === '');
      await new Promise((r) => setTimeout(r, 6000));
      if (page.loads.length > 1) throw new Error(`the designer reloaded for its own save of the ${part}`);
      const notice = await toastText(page);
      if (/elsewhere|another/i.test(notice)) throw new Error(`it says ${notice}`);
      await api('POST', ROUTE, { ...markerTheme('theirs'), origin: 'anotherdesigner' }, admin);
      await waitFor('the reload for another designer\'s theme', async () => page.loads.length > 1 || 'not reloaded');
      expectNoErrors(page);
      await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
    await resetGallery(admin);
  }
});

test('"Save them" keeps the change behind a slow first save, and the page asks nothing about its own reload', async ({ admin, user }) => {
  const problems = [];
  try {
    await saveTheme(admin, markerTheme('instance'));
    // While the page's first save is on its way, and while its gallery still waits to leave
    for (const [when, wait] of [['during a slow save', 1000], ['at once', 0]]) {
      await saveTheme(user, markerTheme('mine', { h: 33 }), true);
      let first = true, asked = 0;
      const page = await openPage({ token: user });
      await page.context().addCookies([{ name: 'token', value: user, url: BASE }]);
      page.on('dialog', (d) => { asked++; d.accept().catch(() => {}); });
      await page.addInitScript(([key, state]) => {
        if (!sessionStorage.getItem('tdp-test-once')) sessionStorage.setItem(key, JSON.stringify({ scope: 'personal', state, base: '' }));
        sessionStorage.setItem('tdp-test-once', '1');
      }, ['owui_tdp_me_unsaved_theme', markerTheme('kept', { h: 44 }).state]);
      await page.route((url) => url.pathname === ROUTE + '/me', async (route) => {
        const body = route.request().method() === 'POST' && route.request().postDataJSON();
        if (body && body.state && first) {
          first = false;
          const response = await route.fetch();  // it arrives, and the answer takes its time
          await new Promise((r) => setTimeout(r, wait * 2));
          return route.fulfill({ response }).catch(() => {});
        }
        return route.continue().catch(() => {});
      });
      await page.goto(BASE + ROUTE + '?scope=me');
      await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
      await new Promise((r) => setTimeout(r, wait));
      await page.click('#ask-modal-confirm-btn');
      const late = await waitFor(`the kept change, saved ${when}`, async () => { const { dark } = await savedPersonalState(user); return dark?.h === 44 || dark?.h; }, 8000).catch((e) => e.message);
      if (late) problems.push(late);
      if (asked) problems.push(`${when}, the browser asked about leaving`);
      expectNoErrors(page);
      await page.context().close();
    }
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
  if (problems.length) throw new Error(problems.join('; '));
});

test('text typed right before a click that takes the designer\'s frame away, as closing Settings does, is saved', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.goto(BASE + '/static/loader.js');  // any page of the same address
    await page.evaluate((src) => {
      document.body.innerHTML = '<button id="close">Close</button><br><iframe style="width: 1100px; height: 650px"></iframe>';
      document.querySelector('iframe').src = src;
      document.getElementById('close').onclick = () => document.querySelector('iframe').remove();
    }, ROUTE + '?embed=settings');
    const frame = await (await page.$('iframe')).contentFrame();
    await frame.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await new Promise((r) => setTimeout(r, 2500));
    await frame.evaluate(() => document.querySelector('[data-tab="custom"]').click());
    await frame.click('#custom-css-editor');
    await page.keyboard.type('/* and gone */');
    await page.click('#close', { delay: 80 });  // as long as a finger takes
    if (await page.$('iframe')) throw new Error('the frame is still there');
    await waitFor('the text typed last', async () => { const { dark } = await savedState(admin); return (dark.customCSS || '').includes('/* and gone */') || dark.customCSS || 'none'; }, 4000);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});
// ── What a page that stays open shows ──

test('an open page has the custom CSS of the theme that is current, whichever way saves arrive, and none of it under a personal theme', async ({ admin, user }) => {
  // Beside what every marker theme has, a rule under a name of its own
  const theme = (name, { more = '', flags } = {}) => {
    const made = markerTheme(name, flags), { custom } = made.sections;
    const longer = custom.replace('/*[OWUI_CUSTOM_END]*/', `html { --tdp-only-${name}: yes; }\n${more}\n/*[OWUI_CUSTOM_END]*/`);
    return { css: made.css.replace(custom, longer), state: made.state, sections: { ...made.sections, custom: longer } };
  };
  const NAMES = ['one', 'two', 'three', 'four', 'five', 'mine'];
  const shown = (page) => page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return [names.filter((name) => style.getPropertyValue('--tdp-only-' + name).trim()).join(), getComputedStyle(document.body, '::before').content].join(' ');
  }, NAMES);
  const problems = [];
  const expect = async (page, name, before, when) => {
    await expectParts(page, { vars: name, custom: name }, when);
    await page.settled();
    const got = await shown(page);
    if (got !== `${name} ${before}`) problems.push(`${when} the page shows ${got}, not ${name} ${before}`);
  };
  const isRead = (page, asset) => page.waitForResponse((r) => new URL(r.url()).pathname === ROUTE + asset, { timeout: WAIT_MS });
  try {
    // Only Open WebUI's custom.css can paint such a rule: the page's own style leaves it out
    const more = 'body::before { content: "p"; }';
    await saveTheme(admin, theme('one', { more }));
    let held = null, hold = false;
    const page = await openThemed(admin, (p) => p.route((url) => url.pathname === ROUTE + '/theme.css', async (route) => {
      if (!hold) return route.continue().catch(() => {});
      hold = false;
      const answer = await route.fetch();
      await new Promise((release) => { held = release; });
      await route.fulfill({ response: answer }).catch(() => {});
    }));
    await expect(page, 'one', '"p"', 'after the load');
    // This browser starts with its copy, of a theme without that rule
    await page.goto(BASE + '/health');
    await page.evaluate(() => localStorage.setItem('owui_dev_theme_v1_css', localStorage.getItem('owui_dev_theme_v1_css').replace(/body::before[^}]*}/, '')));
    await page.goto(BASE + '/');
    await loaderReady(page);
    await expect(page, 'one', '"p"', 'after a load over an older copy');
    let read = isRead(page, '/state.json');
    await saveTheme(admin, theme('one', { more, flags: { h: 99 } }));
    await read;
    await expect(page, 'one', '"p"', 'after a save with the same CSS');
    await saveTheme(admin, theme('two', { more }));
    await expect(page, 'two', '"p"', 'after a save with another rule');
    await saveTheme(admin, theme('three'));
    await expect(page, 'three', 'none', 'after a save without one of the rules');
    for (let i = 0; i < 2; i++) await saveTheme(admin, theme('three'));
    await settle(500);
    await expect(page, 'three', 'none', 'after the same save twice more');
    // The answer about this one comes behind the one about the next
    hold = true;
    await saveTheme(admin, theme('two', { more }));
    await waitFor('the read that is held up', () => held !== null || 'none');
    await saveTheme(admin, theme('four'));
    await expectParts(page, { custom: 'four' });
    held();
    await settle(700);
    await expect(page, 'four', 'none', 'after an answer that came too late');

    // A browser that can't read css aside leaves such rules as they are until the next load
    await saveTheme(admin, theme('one', { more }));
    await expect(page, 'one', 'none', 'after a rule that only the next load can bring');
    const older = await openThemed(admin, (p) => p.addInitScript(() => { delete CSSStyleSheet.prototype.replaceSync; }));
    await expect(older, 'one', '"p"', 'in an older browser, with a rule of its theme');

    // Under somebody's own theme, while everyone's changes
    await saveTheme(user, theme('mine'), true);
    const own = await openThemed(user);
    await expect(own, 'mine', 'none', 'with a personal theme');
    await saveTheme(admin, theme('five'));
    await expect(page, 'five', 'none', 'after the next save');
    await settle(500);
    await expect(own, 'mine', 'none', 'with a personal theme, after a save of the instance\'s');
    await removePersonalTheme(user);
    await expect(own, 'five', 'none', 'without the personal theme again');
    expectNoErrors(page);
    expectNoErrors(own);
  } finally {
    await removePersonalTheme(user);
    await saveTheme(admin, markerTheme('instance'));
  }
  if (problems.length) throw new Error(problems.join('; '));
});

test('a theme saved while a page\'s first live connection fails reaches the page once it has one', async ({ admin }) => {
  await saveTheme(admin, markerTheme('first'));
  let tries = 0, answer;
  const saved = new Promise((resolve) => { answer = resolve; });
  try {
    const page = await openThemed(admin, (p) => p.route((url) => url.pathname === ROUTE + '/events', async (route) => {
      if (++tries === 1) return route.fulfill({ status: 502, ...PROXY_PAGE });
      await saved;
      await route.continue().catch(() => {});
    }));
    await expectParts(page, allParts('first'), 'the theme it loaded with');
    await saveTheme(admin, markerTheme('second'));
    await waitFor('the second try', () => tries > 1 || tries);
    answer();
    await expectParts(page, allParts('second'), 'the theme saved meanwhile');
  } finally {
    answer();
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('a page with a personal theme has it again when the function comes back, whichever message tells it first', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  await saveTheme(user, markerTheme('mine'), true);
  try {
    // The server repeats what is saved, for a page that missed a message. Here
    // that is all such a page gets to hear.
    for (const [name, prefix] of [['theme-update', ''], ['personal-theme-update', '/me']]) {
      const page = await openThemed(user, (p) => p.addInitScript(() => {
        const Stream = window.EventSource;
        window.EventSource = class extends Stream { constructor(...given) { super(...given); window.tdpStream = this; } };
      }));
      await expectParts(page, allParts('mine'), 'the personal theme');
      const say = (message, data) => page.evaluate(([m, d]) => window.tdpStream.dispatchEvent(new MessageEvent(m, { data: JSON.stringify(d) })), [message, data]);
      const tag = async (asset) => (await fetch(BASE + ROUTE + prefix + asset, { headers: { Authorization: 'Bearer ' + user } })).headers.get('ETag').replace(/^W\//, '');
      const saved = { cssTag: await tag('/theme.css'), stateTag: await tag('/state.json') };
      await say('theme-disable', {});
      await expectParts(page, { structural: '', gradient: '' }, 'no theme with the function off');  // the server still has one, which custom.css brings the rest of
      await say(name, { ...saved, resync: true, spread: 0 });
      await expectParts(page, allParts('mine'), `the personal theme after a repeated ${name}`);
      expectNoErrors(page);
      await page.context().close();
    }
  } finally {
    await removePersonalTheme(user);
  }
});

// ── Animations on a page ──

test('an animation that throws on a move of the mouse hears of each move once, and of the next', async ({ admin }) => {
  const script = onPageThread(`window.tdpMoves = [];
self.onmessage = (e) => { if (e.data.type === 'mousemove') { window.tdpMoves.push(e.data.x); throw new Error('this handler throws'); } };`);
  try {
    await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script }));
    const page = await openThemed(admin);
    await page.waitForFunction(() => window.tdpMoves, null, { timeout: WAIT_MS });
    for (const x of [100, 200]) {
      await page.mouse.move(x, 100);
      await settle(400);
    }
    const heard = (await page.evaluate(() => window.tdpMoves)).join();
    if (heard !== '100,200') throw new Error(`it heard of ${heard.split(',').length} moves: ${heard.slice(0, 60)}`);
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an animation in a frame of its own that fails as it starts rests until the theme has another, and one that is only spaces starts nothing', async ({ admin }) => {
  const fails = '/* tdp:isolated */\nthrow new Error("this script fails");';
  const theme = (name, canvasScript) => markerTheme(name, { canvasEnabled: true, canvasScript });
  const frames = (page) => page.evaluate(() => window.tdpFrames);
  try {
    await saveTheme(admin, theme('one', fails));
    const page = await openThemed(admin, (p) => p.addInitScript(() => {
      window.tdpFrames = 0;
      new MutationObserver((all) => all.forEach(({ addedNodes }) => addedNodes.forEach((node) => { if (node.nodeName === 'IFRAME' || node.nodeName === 'CANVAS') window.tdpFrames++; })))
        .observe(document, { childList: true, subtree: true });
    }));
    await waitFor('the script to fail', async () => (await frames(page)) > 0 && canvasGone(page));
    const first = await frames(page);
    for (const name of ['two', 'three']) {
      await saveTheme(admin, theme(name, fails));
      await expectParts(page, { vars: name });
      await settle(500);
    }
    if (await frames(page) !== first) throw new Error(`with every repaint it started again: ${first} then ${await frames(page)} frames`);
    await saveTheme(admin, theme('four', '/* tdp:isolated */\nself.onmessage = function () {};'));
    await waitFor('the next script', async () => (await canvasGone(page)) !== true || 'nothing');
    await saveTheme(admin, theme('five', ' \n '));
    await expectParts(page, { vars: 'five' });
    await waitFor('nothing for a script of spaces', () => canvasGone(page));
    const before = await frames(page);
    await saveTheme(admin, theme('six', ' \n '));
    await expectParts(page, { vars: 'six' });
    await settle(300);
    if (await frames(page) !== before) throw new Error('a script of only spaces was started');
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

test('an animation in a frame that is loaded again is told everything it had been told, but for the pointer', async ({ admin }) => {
  const script = '/* tdp:isolated */\nself.tdpHeard = [];\nself.onmessage = function (e) { self.tdpHeard.push(e.data.type + (e.data.type === "resize" ? " " + e.data.width : e.data.type === "context" ? " " + (e.data.exactTokens || e.data.messages + " messages") : "")); };';
  try {
    await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script }));
    const page = await openThemed(admin);
    const heard = async () => (await Promise.all(page.workers().map((w) => w.evaluate(() => self.tdpHeard?.join()).catch(() => null)))).find(Boolean) || '';
    await waitFor('the script', async () => (await heard()).includes('init') || await heard());
    await page.setViewportSize({ width: 1100, height: 700 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => {
      for (const detail of [{ exactTokens: 77 }, { messages: 3 }, { exactTokens: 78 }]) window.dispatchEvent(new CustomEvent('owui-canvas-context', { detail }));
    });
    await page.mouse.move(50, 50);
    const want = ['resize 1100', 'motion', 'context 3 messages,', 'context 78'];
    await waitFor('all of it', async () => { const all = await heard(); return (want.every((one) => all.includes(one)) && all.includes('mousemove')) || all; });
    await page.evaluate(() => { const frame = document.querySelector('iframe[sandbox]'); frame.srcdoc = frame.srcdoc; });
    await waitFor('the script anew', async () => { const all = await heard(); return (all.includes('init') && !all.includes('mousemove')) || all; });
    await settle(300);
    const again = await heard();
    if (!again.startsWith('init') || !want.every((one) => again.includes(one)) || /mouse|click|touch|context 77|78.*messages/.test(again)) throw new Error('after a reload of its frame it heard ' + again);
  } finally {
    await saveTheme(admin, markerTheme('instance'));
  }
});

// ── In Settings ──

test('Settings shows one open tab, also after "Cancel" to leaving unsaved changes and after a search, which leaves the designer open', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  let asked = 0;
  page.on('dialog', (dialog) => { asked++; dialog.dismiss().catch(() => {}); });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await openSettings(page);
  const list = '#settings-tabs-container', ours = `${list} .tdp-settings-tab[data-tdp-key="admin"]`;
  // The selected tabs, and what is on screen beside them
  const state = () => page.evaluate(() => {
    const nav = document.getElementById('settings-tabs-container');
    const selected = [...nav.querySelectorAll('[role="tab"][aria-selected="true"]')].map((tab) => tab.getAttribute('aria-controls'));
    const panels = [...nav.nextElementSibling.children].filter((panel) => panel.checkVisibility() && panel.offsetHeight > 50);
    return `${selected.join()} | ${panels.some((panel) => panel.classList.contains('tdp-settings-panel')) ? 'the designer' : 'a page'}`;
  });
  const expect = (what, want) => waitFor(what, async () => (await state()) === want || state());
  await page.waitForSelector(ours, { timeout: WAIT_MS });

  // A search takes the open tab of Open WebUI's out of the list, and brings a new one
  await page.click(`${list} button[aria-controls="tab-general"]`);
  await page.click(ours);
  const OPEN = 'tab-admin-theme-designer | the designer';
  await expect('the designer', OPEN);
  await page.fill(`${list} input`, 'themes designer');
  await waitFor('only our tabs', async () => (await settingsTabs(page)).every((tab) => tab.startsWith('*')) || settingsTabs(page));
  await page.fill(`${list} input`, '');
  await waitFor('all tabs', async () => (await settingsTabs(page)).includes('tab-general') || settingsTabs(page));
  await settle(500);
  await expect('the designer still open after the search', OPEN);
  await page.click(`${list} button[aria-controls="tab-general"]`);
  await expect('the tab from before', 'tab-general | a page');
  // And with ours opened out of the search
  await page.fill(`${list} input`, 'themes designer');
  await waitFor('only our tabs again', async () => (await settingsTabs(page)).every((tab) => tab.startsWith('*')) || settingsTabs(page));
  await page.click(ours);
  await expect('the designer, out of a search', OPEN);
  await page.fill(`${list} input`, '');
  await waitFor('all tabs again', async () => (await settingsTabs(page)).includes('tab-general') || settingsTabs(page));
  await settle(500);
  await expect('the designer still open once the search is cleared', OPEN);
  await page.click(`${list} button[aria-controls="tab-general"]`);
  await expect('the tab from before the search', 'tab-general | a page');

  // A tab with a change that isn't saved
  await page.click(`${list} button[aria-controls="tab-admin-general"]`);
  const field = await page.waitForSelector('#tab-admin-general input[type="text"], #tab-admin-general input:not([type])', { state: 'visible', timeout: WAIT_MS });
  await field.fill('https://tdp.example.test');
  await page.click(ours);
  await expect('the designer over it', OPEN);
  const other = `${list} button[aria-controls="tab-about"], button[aria-controls="tab-about"]`;
  await page.click(other);
  // Open WebUI asks from 0.14 on. Without the question the next tab is open
  await settle(500);
  await expect(asked ? 'the tab that stays' : 'the next tab', `${asked ? 'tab-admin-general' : 'tab-about'} | a page`);
  if (asked > 1) throw new Error('it asked ' + asked + ' times');
  expectNoErrors(page);
});

test('in Settings the Tab key gets into the designer', async ({ admin }) => {
  await saveTheme(admin, markerTheme('instance'));
  const page = await openPage({ token: admin });
  await page.goto(BASE + '/');
  await loaderReady(page);
  await openSettings(page);
  await page.click('#settings-tabs-container .tdp-settings-tab[data-tdp-key="admin"]');
  await page.waitForSelector('.tdp-settings-panel[data-tdp-key="admin"] iframe', { timeout: WAIT_MS });
  const at = () => page.evaluate(() => document.activeElement.closest('.tdp-settings-panel') ? 'the designer' : document.activeElement.innerText || document.activeElement.tagName);
  const seen = [];
  for (let i = 0; i < 80 && seen.at(-1) !== 'the designer'; i++) {
    await page.keyboard.press('Tab');
    seen.push(await at());
  }
  if (seen.at(-1) !== 'the designer') throw new Error(`80 times Tab went round ${new Set(seen).size} places and never into it`);
});

// ── Undo ──

const hueOf = (page) => page.$eval('#sl-h', (s) => s.value);
const canUndo = (page) => page.evaluate(() => ['undo-btn', 'redo-btn'].filter((id) => !document.getElementById(id).disabled).join() || 'neither');
const press = (page, keys) => page.keyboard.press(keys);

test('a designer opens with nothing to undo, and a double-click on Hue, Chroma or Lightness is one step', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 120, c: 30, l: 30 }));
    const personal = await openWatchedDesigner(user, '?scope=me');
    const page = await openWatchedDesigner(admin);
    const problems = [];
    const expect = async (what, want, of = page) => { const got = `${await hueOf(of)} ${await canUndo(of)}`; if (got !== want) problems.push(`${what}: ${got}, not ${want}`); };
    await expect('as the designer opens', '120 neither');
    await expect('as a personal one opens', '120 neither', personal);
    await page.click('#tab-btn-lch');
    const { setHue } = designerControls(page), reset = () => page.dblclick('[data-reset="h"] span');
    await setHue('200');
    await reset();
    await expect('after the double-click', '250 undo-btn');
    await reset();
    await clickById(page, 'undo-btn');
    await expect('after one Undo', '200 undo-btn,redo-btn');
    await clickById(page, 'undo-btn');
    await expect('after the second', '120 redo-btn');
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('the bars of Hue, Chroma and Lightness show the colors of the mode in front, after a move, an Undo and in another mode', async ({ admin }) => {
  const theme = markerTheme('instance', { h: 40, c: 60 }), state = JSON.parse(theme.state);
  state.light.h = 300;
  await saveTheme(admin, { ...theme, state: JSON.stringify(state) });
  const page = await openDesigner(admin);
  const shows = (hue) => waitFor('bars in the hue ' + hue, async () => {
    const bars = await page.evaluate(() => ['h', 'c', 'l'].map((id) => getComputedStyle(document.getElementById('sl-' + id)).backgroundImage));
    return bars[0].includes('longer hue') && bars.slice(1).every((bar) => new RegExp(`^linear-gradient\\(90deg, oklch\\([\\d.]+ [\\d.]+ ${hue}\\), oklch\\([\\d.]+ [\\d.]+ ${hue}\\)\\)$`).test(bar)) || bars;
  });
  await shows(40);
  await page.evaluate(() => { const s = document.getElementById('sl-h'); s.value = '200'; s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); });
  await shows(200);
  await page.keyboard.press('Control+z');
  await shows(40);
  await page.click('.mode-btn[data-mode="light"]');
  await shows(300);
  expectNoErrors(page);
  await page.context().close();
  await saveTheme(admin, markerTheme('instance'));
});

test('Ctrl+Z on a slider, a switch or a color undoes one change, and in a text only the typing', async ({ admin }) => {
  try {
    await saveTheme(admin, themeWithModes({ dark: { h: 120, c: 30, l: 30, customCSS: '', gradientEnabled: true, gradientType: 'mesh', gradientMeshBgColor: '#112233',
      gradientMeshPoints: [{ color: '#ff0000', x: 10, y: 10, spread: 50 }, { color: '#00ff00', x: 90, y: 90, spread: 50 }] } }));
    const page = await openWatchedDesigner(admin);
    const problems = [];
    const expect = (what, got, want) => { if (got !== want) problems.push(`${what}: ${got}, not ${want}`); };
    await page.click('#tab-btn-lch');

    await page.focus('#sl-h');
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight']) await press(page, key);
    expect('three steps of a slider', await hueOf(page), '123');
    await press(page, 'Control+z');
    expect('Ctrl+Z on the slider', await hueOf(page), '122');
    await press(page, 'Control+z');
    expect('a second one', await hueOf(page), '121');
    await press(page, 'Control+Shift+z');
    expect('and Ctrl+Shift+Z', await hueOf(page), '122');
    await press(page, 'Control+z');
    await press(page, 'Control+z');
    expect('all of them', `${await hueOf(page)} ${await canUndo(page)}`, '120 redo-btn');

    // With the wheel, and while the slider is still held
    const turn = (deltaY) => page.$eval('#sl-h', (s, y) => { s.dispatchEvent(new WheelEvent('wheel', { deltaY: y, cancelable: true })); }, deltaY);
    await turn(-1);
    await press(page, 'Control+z');
    expect('Ctrl+Z after a turn of the wheel', `${await hueOf(page)} ${await canUndo(page)}`, '120 redo-btn');
    await turn(-1);
    await turn(1);
    await settle(600);  // past the pause after which its step is made
    expect('a turn of the wheel and one back', `${await hueOf(page)} ${await canUndo(page)}`, '120 redo-btn');
    const box = await page.locator('#sl-h').boundingBox(), y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.4, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, y, { steps: 4 });
    if (await hueOf(page) === '120') throw new Error('the slider did not move');
    await press(page, 'Control+z');
    expect('Ctrl+Z while it is held', await hueOf(page), '120');
    await page.mouse.up();
    // Firefox sets a slider to where it is let go, moved or not: one more change
    if (IN_FIREFOX) await press(page, 'Control+z');
    expect('and then let go', `${await hueOf(page)} ${await canUndo(page)}`, '120 redo-btn');

    // A switch and a color
    const palette = () => page.isChecked('#toggle-palette-enabled');
    await page.focus('#toggle-palette-enabled');
    await press(page, 'Space');
    expect('the switch', await palette(), false);
    await press(page, 'Control+z');
    expect('Ctrl+Z on the switch', `${await palette()} ${await hueOf(page)}`, 'true 120');
    // The second color picked twice, of which one time changes nothing
    for (const [tab, field] of [['bg', '#mesh-bg-color'], ['bg', '#mesh-stops-list input[type="color"]'], ['lch', '#accent-grid input[type="color"]'], ['lch', '#variable-grid input[type="color"]']]) {
      await page.click('#tab-btn-' + tab);
      const color = () => page.$eval(field, (e) => e.value), first = await color();
      for (const next of ['#445566', '#778899', '#778899']) {
        await page.$eval(field, (e, value) => {
          e.focus();
          e.value = value;
          for (const type of ['input', 'change']) e.dispatchEvent(new Event(type, { bubbles: true }));
        }, next);
        await settle(field.includes('stops') ? 700 : 0);  // picks in a list are one step until a pause
      }
      await press(page, 'Control+z');
      expect(`Ctrl+Z on ${field}`, await color(), '#445566');
      await press(page, 'Control+z');
      expect('a second one', await color(), first);
    }
    // A color that is still being picked
    const step = '#variable-grid input[type="color"]', picked = () => page.$eval(step, (e) => e.value), pickedBefore = await picked();
    await page.$eval(step, (e) => { e.focus(); e.value = '#445566'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    await press(page, 'Control+z');
    expect('Ctrl+Z while a color is picked', await picked(), pickedBefore);
    // A point of the mesh that is still held
    await page.click('#tab-btn-bg');
    await page.locator('#mesh-editor-pad').scrollIntoViewIfNeeded();
    const undone = await canUndo(page), dot = await page.locator('#mesh-editor-pad .mesh-dot').first().boundingBox();
    const place = () => page.$eval('#mesh-editor-pad .mesh-dot', ({ style }) => `${style.left} ${style.top}`), placeBefore = await place();
    await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
    await page.mouse.down();
    await page.mouse.move(dot.x + 60, dot.y + 40, { steps: 3 });
    if (await place() === placeBefore) throw new Error('the mesh point did not move');
    await press(page, 'Control+z');
    await page.mouse.up();
    expect('Ctrl+Z while a mesh point is held', `${await place()} ${await canUndo(page)}`, `${placeBefore} ${undone}`);

    // The slider of a color, held until its step is made. Undo draws its row anew
    const spread = () => page.$eval('#mesh-stops-list input[type="range"]', (s) => s.value), spreadBefore = await spread();
    await page.locator('#mesh-stops-list input[type="range"]').first().scrollIntoViewIfNeeded();
    const track = await page.locator('#mesh-stops-list input[type="range"]').first().boundingBox(), middle = track.y + track.height / 2;
    await page.mouse.move(track.x + track.width * 0.5, middle);
    await page.mouse.down();
    await page.mouse.move(track.x + track.width * 0.9, middle, { steps: 4 });
    await settle(800);
    if (await spread() === spreadBefore) throw new Error('the slider of a color did not move');
    await press(page, 'Control+z');
    expect('Ctrl+Z while the slider of a color is held', await spread(), spreadBefore);
    await page.mouse.up();
    await settle(800);
    expect('and then let go', `${await spread()} ${await canUndo(page)}`, `${spreadBefore} ${undone.includes('redo') ? undone : undone + ',redo-btn'}`);

    // In a text it is the browser's
    await designerControls(page).setHue('200');
    await page.click('#tab-btn-bg');
    await page.click('#gradient-transfer-btn');
    await page.click('#transfer-target-linear input');
    await press(page, 'Control+z');
    expect('Ctrl+Z on a switch that is no part of the theme', await hueOf(page), '200');
    await page.click('#tab-btn-custom');
    await page.click('#custom-css-editor');
    await page.keyboard.type('a');
    await settle(1600);  // a step of its own by now
    await press(page, 'Control+z');
    await settle(700);
    expect('Ctrl+Z in the CSS editor', `"${await editorText(page)}" ${await hueOf(page)}`, '"" 200');
    await press(page, 'Control+z');
    expect('a second one', await hueOf(page), '200');
    await page.click('#tab-btn-themes');
    await page.click('#theme-search-toggle-btn');
    await page.keyboard.type('b');
    await press(page, 'Control+z');
    await press(page, 'Control+z');
    expect('Ctrl+Z in a search', `"${await page.$eval('#theme-search-input', (e) => e.value)}" ${await hueOf(page)}`, '"" 200');
    // Nor from a switch in a dialog, or on the Backgrounds tab, which has no Undo
    await page.click('#sync-mode-btn');
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    await designerControls(page).setHue('210');
    await page.focus('#sync-opt-css');
    await press(page, 'Control+z');
    expect('Ctrl+Z on a switch in a dialog', await hueOf(page), '210');
    await press(page, 'Escape');
    await designerControls(page).setHue('220');
    await page.click('#tab-btn-backgrounds');
    await page.focus('#hidden-bg-dimming');
    await press(page, 'ArrowLeft');
    await press(page, 'Control+z');
    expect('Ctrl+Z on the Backgrounds tab', await hueOf(page), '220');
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a choice that is made already and a move back to where it began leave Undo, Redo and the theme\'s mark alone, and so does saving to the gallery', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance', { h: 40 }));
    await saveLibrary(admin, { snapshots: [shelfTheme('Shelf', {}, { h: 120, c: 30, l: 30, gradientEnabled: true, gradientType: 'linear', gradientStops: [{ color: '#101010', position: 0 }, { color: '#303030', position: 100 }] })] });
    const page = await openWatchedDesigner(admin), problems = [];
    const state = async () => `${await hueOf(page)} ${await markedCards(page, '#snapshot-list')} ${await canUndo(page)}`;
    const expect = async (what, want) => { const got = await state(); if (got !== want) problems.push(`${what}: ${got}, not ${want}`); };
    await applyGalleryTheme(page, 'Shelf');
    await expect('a gallery theme', '120 Shelf undo-btn');
    // Something to undo and to redo that leaves the mark
    await page.click('#tab-btn-lch');
    const lock = (n) => page.evaluate((i) => document.querySelectorAll('#variable-grid .var-lock')[i].click(), n);
    await lock(0);
    await lock(1);
    await press(page, 'Control+z');
    const SAME = '120 Shelf undo-btn,redo-btn';
    await expect('two locks and an Undo', SAME);

    await page.click('#tab-btn-bg');
    await page.click('#gradient-type-pills [data-gtype="linear"]');
    await expect('the gradient type that is chosen', SAME);
    await page.dblclick('[data-reset="gradient-intensity"] span');
    await expect('a reset of what is at its start', SAME);
    await page.click('#tab-btn-lch');
    for (const deltaY of [-1, 1]) await page.$eval('#sl-h', (s, y) => { s.dispatchEvent(new WheelEvent('wheel', { deltaY: y, cancelable: true })); }, deltaY);
    await settle(700);
    await expect('a turn of the wheel and one back', SAME);
    await page.$eval('#sl-h', (s) => { for (const value of ['200', '120']) { s.value = value; s.dispatchEvent(new Event('input', { bubbles: true })); } s.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect('a slider moved away and back', SAME);
    await settle(900);
    const saved = await (await fetch(BASE + ROUTE + '/state.json', { headers: { Authorization: 'Bearer ' + admin }, cache: 'no-store' })).json();
    if (saved._activeThemeRef?.dark?.id !== 0) problems.push('the mark is saved as ' + JSON.stringify(saved._activeThemeRef?.dark));
    // Another choice is a step, and takes the mark
    await page.click('#tab-btn-bg');
    await page.click('#gradient-type-pills [data-gtype="radial"]');
    await expect('another gradient type', '120 none undo-btn');

    // Saved to the gallery, which is no step. Undo comes back to it with its mark
    await clickById(page, 'save-snapshot-btn');
    await page.waitForSelector('#save-modal', { state: 'visible', timeout: WAIT_MS });
    await page.fill('#theme-name-input', 'Mine');
    await page.click('#confirm-save-btn');
    await expect('a saved theme', '120 Mine undo-btn');
    await designerControls(page).setHue('200');
    await expect('and a change', '200 none undo-btn');
    await page.click('#undo-btn');
    await expect('Undo back to it', '120 Mine undo-btn,redo-btn');
    expectNoErrors(page);

    // A personal designer still shows the instance's theme then, and following a mode button is no change
    const own = await openWatchedDesigner(user, '?scope=me');
    await clickById(own, 'save-snapshot-btn');
    await own.waitForSelector('#save-modal', { state: 'visible', timeout: WAIT_MS });
    await own.fill('#theme-name-input', 'Copy');
    await own.click('#confirm-save-btn');
    await waitFor('the gallery saved', () => own.posts.some((p) => p.library?.includes('Copy')) || 'not yet');
    for (const mode of ['light', 'dark']) await clickMode(own, mode);
    await settle(1200);
    if (own.posts.some((p) => p.css || p.state)) problems.push('saving the instance\'s theme to a personal gallery and looking at another mode made it the user\'s own theme');
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('an animation, a snippet and a gradient in use keep their mark when another is deleted, through Undo and a reload', async ({ admin }) => {
  const names = ['One', 'Two', 'Three'], stops = (color) => [{ color, position: 0 }, { color: '#000000', position: 100 }];
  const cards = { card: '.preset-btn', mark: 'active-theme' };
  const KINDS = [
    { ...cards, tab: 'custom', list: '#css-preset-gallery', del: ['#delete-css-modal', '#confirm-delete-css-btn'] },
    { ...cards, tab: 'canvas', list: '#canvas-preset-gallery', del: ['#delete-canvas-modal', '#confirm-delete-canvas-btn'] },
    { tab: 'bg', list: '#gradient-preset-gallery', card: '.gradient-preset-chip', mark: 'active', del: ['#delete-gradient-modal', '#confirm-delete-gradient-btn'] },
  ];
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, {
      snapshots: [], css_presets: names.map((name) => ({ name, code: `.tdp-${name} { color: inherit; }` })),
      canvas_presets: names.map((name) => ({ name, script: `self.onmessage = function () { /* ${name} */ };` })),
      gradient_presets: names.map((name, i) => ({ name, type: 'linear', angle: 90, stops: stops(['#ff0000', '#00ff00', '#0000ff'][i]) })),
    });
    const page = await openWatchedDesigner(admin), problems = [];
    const expect = async (k, name, when) => { const got = await page.$$eval(`${k.list} ${k.card}.${k.mark}`, (all) => all.map((one) => one.getAttribute('aria-label')).join() || 'none'); if (got !== name) problems.push(`${when}, ${k.list} marks ${got}, not ${name}`); };
    const card = (k, name) => `${k.list} ${k.card}[aria-label="${name}"]`;
    const remove = async (k, name) => {
      const [dialog, yes] = k.del;
      await page.click(`${card(k, name)} .delete-snapshot`);
      await page.waitForSelector(dialog, { state: 'visible', timeout: WAIT_MS });
      await page.click(yes);
      await page.waitForSelector(dialog, { state: 'hidden', timeout: WAIT_MS });
    };
    for (const k of KINDS) {
      await page.click(`.tab[data-tab="${k.tab}"]`);
      for (const name of ['Two', 'Three']) await page.click(`${card(k, name)} .card-apply`);
      await expect(k, 'Three', 'after a click on it');
      await remove(k, 'One');
      await expect(k, 'Three', 'after deleting the first');
      await clickById(page, 'undo-btn');
      await expect(k, 'Two', 'after one Undo');
      await clickById(page, 'redo-btn');
      await expect(k, 'Three', 'after Redo');
      // The last thing that happens to this one: only the moved mark is left to save
      await remove(k, 'Two');
      await expect(k, 'Three', 'after deleting the second');
    }
    await designerSettled(page);
    await page.reload();
    await designerSettled(page);
    for (const k of KINDS) await expect(k, 'Three', 'after a reload');
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('Reset in Animation Settings marks the gallery\'s first animation again, and Tab through a mesh\'s points leaves the theme\'s mark', async ({ admin }) => {
  const script = '// CONFIGURABLE VARIABLES\nconst SPEED = 1; // how fast (0-5)\nself.onmessage = function () {};';
  const mesh = { gradientEnabled: true, gradientType: 'mesh', gradientMeshPoints: [{ color: '#ff0000', x: 10, y: 10, spread: 50 }, { color: '#00ff00', x: 90, y: 90, spread: 50 }] };
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Mesh', {}, mesh)], canvas_presets: [{ name: 'First', script }, { name: 'Second', script: script + '\n' }] });
    const page = await openWatchedDesigner(admin), problems = [];
    await applyGalleryTheme(page, 'Mesh');
    await page.click('#tab-btn-bg');
    await page.focus('#mesh-editor-pad');
    const points = [];
    for (let i = 0; i < 3; i++) {
      await press(page, 'Tab');
      points.push(await page.$$eval('#mesh-editor-pad .mesh-dot', (dots) => dots.findIndex((dot) => dot.classList.contains('selected'))));
    }
    if (points.join() !== '0,1,-1') problems.push('Tab went to the points ' + points);
    await page.$eval('.mesh-stop-select', (button) => button.click());
    if (await markedCards(page, '#snapshot-list') !== 'Mesh') problems.push('choosing a point took the mark off the theme');

    await page.click('#tab-btn-canvas');
    await page.click(galleryCard('#canvas-preset-gallery', 'First') + ' .card-apply');
    const slider = '#canvas-settings-body input[type="range"]';
    await page.waitForSelector(slider, { state: 'visible', timeout: WAIT_MS });
    await page.$eval(slider, (e) => { e.value = 3; e.dispatchEvent(new Event('change', { bubbles: true })); });
    if (await markedCards(page, '#canvas-preset-gallery') !== 'none') throw new Error('a changed setting left the mark');
    // An Undo draws the panel anew
    await page.focus(slider);
    for (const [keys, want] of [['Control+z', '1'], ['Control+Shift+z', '3']]) {
      await press(page, keys);
      const got = await page.$eval(slider, (e) => `${e.value}${document.activeElement === e ? '' : ' without the focus'}`);
      if (got !== want) problems.push(`${keys} on a control of Animation Settings: ${got}, not ${want}`);
    }
    await clickById(page, 'canvas-settings-reset');
    const marked = await markedCards(page, '#canvas-preset-gallery');
    if (marked !== 'First') problems.push(`after Reset ${marked} is marked, not First`);
    // With an entry in front of it deleted meanwhile
    await page.click(galleryCard('#canvas-preset-gallery', 'Second') + ' .card-apply');
    await page.$eval(slider, (e) => { e.value = 4; e.dispatchEvent(new Event('change', { bubbles: true })); });
    await deleteCard(page, '#canvas-preset-gallery', 'First', '#delete-canvas-modal', '#confirm-delete-canvas-btn');
    await clickById(page, 'canvas-settings-reset');
    const after = await markedCards(page, '#canvas-preset-gallery');
    if (after !== 'Second') problems.push(`after Reset behind a deleted one ${after} is marked, not Second`);
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

// ── Controls ──

test('a gradient\'s buttons say what is chosen after Undo too, two stops can\'t get fewer, and a slider in a list keeps the focus', async ({ admin }) => {
  try {
    const picture = { source: 'url', url: 'https://example.test/a.png', share: 60 };
    await saveTheme(admin, hidingBackgrounds(markerTheme('instance', { gradientEnabled: false, gradientType: 'linear',
      gradientStops: [{ color: '#112233', position: 0 }, { color: '#445566', position: 50 }] }), { pages: { workspace: picture } }));
    const page = await openWatchedDesigner(admin, '', (p) => p.route('https://example.test/**', (route) => route.fulfill({ contentType: 'image/png', body: Buffer.from(PNG_1PX, 'base64') })));
    const problems = [];
    const expect = (what, got, want) => { if (got !== want) problems.push(`${what}: ${got}, not ${want}`); };
    await page.click('#tab-btn-bg');
    const pressed = () => page.$$eval('#gradient-type-pills [data-gtype]', (all) => all.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.gtype).join());
    expect('× at two stops with the gradient off', await page.$$eval('#gradient-stops-list .gradient-stop-delete', (all) => all.map((b) => b.disabled).join()), 'true,true');
    await page.click('[data-gtype="radial"]');
    expect('the type pressed after a click', await pressed(), 'radial');
    await page.click('#radial-xy-pad');  // its middle, where the center is already
    await clickById(page, 'undo-btn');
    expect('the type pressed after one Undo', await pressed(), 'linear');

    const slider = '#gradient-stops-list .gradient-stop-row:nth-child(2) input[type="range"]';
    await page.focus(slider);
    for (let i = 0; i < 2; i++) {
      await press(page, 'ArrowRight');
      await settle(900);  // past the pause after which its step is made
    }
    const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.tagName);
    expect('the focus after two steps of a stop\'s slider', `${await focused()} ${await page.$eval(slider, (e) => e.value)}`, 'Stop 2 position 52');

    await page.click('#tab-btn-backgrounds');
    const opacity = '[data-bg-kind="pages"][data-bg-id="workspace"]', share = async () => (await savedState(admin))._hiddenBackgrounds?.pages?.workspace?.share;
    await page.waitForSelector(opacity, { state: 'visible', timeout: WAIT_MS });
    await page.focus(opacity);
    const name = await focused();
    for (let i = 0; i < 2; i++) await press(page, 'ArrowLeft');
    expect('the focus after two steps of a picture\'s opacity', await focused(), name);
    await waitFor('the opacity saved', async () => (await share()) === 50 || share()).catch((e) => problems.push(e.message));
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('the button to go back to the instance\'s theme shows only to a person with a theme of their own', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openWatchedDesigner(user, '?scope=me');
    const shows = () => page.isVisible('#tdp-use-instance-btn');
    if (await shows()) throw new Error('it shows without one');
    await page.click('#tab-btn-lch');
    await designerControls(page).setHue('200');
    await waitFor('the button once there is one', async () => await shows() || 'hidden');
    await waitFor('the theme saved', async () => (await savedPersonalState(user)).dark?.h === 200 || 'not yet');
    await page.reload();
    await designerSettled(page);
    if (!await shows()) throw new Error('it is gone after a reload');
    expectNoErrors(page);
  } finally {
    await leaveUserClean(user);
  }
});

test('a gallery theme without a name is called "Unnamed", and Edit Theme leaves its name empty', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const { name, ...nameless } = shelfTheme('x', {}, { h: 77 });
    await saveLibrary(admin, { snapshots: [nameless] });
    const page = await openWatchedDesigner(admin), problems = [], card = '#snapshot-list .preset-btn ';
    const expect = (what, got, want) => { if (!want.test(got)) problems.push(`${what}: ${got}`); };
    await cardButton(page.locator(card + '.edit-snapshot'));
    await page.waitForSelector('#rename-modal', { state: 'visible', timeout: WAIT_MS });
    expect('Edit Theme', await page.$eval('#rename-input', (e) => e.value), /^$/);
    await press(page, 'Escape');
    await cardButton(page.locator(card + '.delete-snapshot'));
    await page.waitForSelector('#delete-modal', { state: 'visible', timeout: WAIT_MS });
    expect('Delete', (await page.innerText('#delete-modal')).replace(/\s+/g, ' '), /Unnamed(?!.*undefined)/);
    await press(page, 'Escape');
    await page.click(card + '.card-apply');
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#confirm-sync-btn');
    expect('Apply', await actionToast(page), /Unnamed/);
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

// ── What the designer says ──

test('an import names the files that are too large or that nobody can read, beside what it took', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Ember')], css_presets: [{ name: 'Known', code: '.a { color: red; }' }] } }, async (page) => {
    const big = { name: 'big.json', text: ' '.repeat(16 * 1024 * 1024 + 1) }, broken = { name: 'broken.json', text: '{"name": ' };
    const ember = { name: 'ember.json', text: JSON.stringify(themeFile('Ember')) }, lagoon = { name: 'lagoon.json', text: JSON.stringify(themeFile('Lagoon', { h: 190 })) };
    const problems = [];
    const expect = async (what, way, files, ...wanted) => {
      await page.evaluate(() => { document.getElementById('action-toast').innerText = ''; });
      await importFiles(page, way, files);
      if (files.includes(lagoon)) await answerNo(page);
      await waitFor('a message about ' + what, async () => (await actionToast(page)) !== '' || 'none');
      await settle(300);  // the last one is the one that stays
      const said = await actionToast(page);
      if (!wanted.every((want) => want.test(said))) problems.push(`${what}: ${said}`);
    };
    await expect('a large one', THEME_FILES, [big], /big\.json/, /16MB/);
    await expect('a broken one', THEME_FILES, [broken], /broken\.json/, /^Error/);
    await expect('all three', THEME_FILES, [big, lagoon, broken], /Imported 1 Theme/, /big\.json/, /broken\.json/);
    await expect('a known one and a large one', THEME_FILES, [ember, big], /Already in library/, /big\.json/);
    await page.click('.tab[data-tab="custom"]');
    const css = (name, code) => ({ name: name + '.css', text: code });
    await expect('a large stylesheet', CSS_FILES, [{ ...big, name: 'big.css' }], /big\.css/, /16MB/);
    await expect('a known, a new and a large one', CSS_FILES, [css('known', '.a { color: red; }'), css('new', '.b { color: red; }'), { ...big, name: 'big.css' }],
      /Imported 1 CSS Snippet/, /1 duplicate(?!s)/, /big\.css/);
    await expect('a broken one beside one with nothing in it', CSS_FILES, [broken, { name: 'other.json', text: '{"a": 1}' }], /No valid CSS snippets/, /broken\.json/);
    // Dropped together, each kind goes its own way, and one message has it all
    const drop = async (theme) => {
      const isNew = !(await cardNames(page)).includes(theme.name);  // a quick import has it in there right after the drop
      await page.evaluate(([theme, large]) => {
        const data = new DataTransfer();
        for (const [text, name] of [[' '.repeat(large), 'big.js'], ['.c { color: red; }', 'c.css'], [theme, 'moss.json']]) data.items.add(new File([text], name));
        document.getElementById('action-toast').innerText = '';
        window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
      }, [JSON.stringify(theme), big.text.length]);
      if (isNew) await answerNo(page);
      await waitFor('a message about what was dropped', async () => (await actionToast(page)) !== '' || 'none');
      await settle(300);
      return actionToast(page);
    };
    const dropped = await drop(themeFile('Moss', { h: 130 }));
    if (!/big\.js/.test(dropped) || !/Imported 1 CSS Snippet/.test(dropped) || !/Imported 1 Theme/.test(dropped)) problems.push('three kinds dropped together: ' + dropped);
    // One that is wider than the window goes over several lines
    await page.setViewportSize({ width: 390, height: 800 });
    const again = await drop(themeFile('Moss', { h: 130 }));
    const cut = await page.$eval('#action-toast', async (e) => { await Promise.all(e.getAnimations().map((a) => a.finished.catch(() => {}))); const { left, right } = e.getBoundingClientRect(); return left < 0 || right > innerWidth ? `from ${Math.round(left)} to ${Math.round(right)} of ${innerWidth}` : ''; });
    if (cut) problems.push(`a long message is cut off, ${cut}: ${again}`);
    if (problems.length) throw new Error(problems.join('; '));
  });
});

test('a pasted backup with themes the gallery has is still offered for the animation, snippet or gradient beside them', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Ember')], css_presets: [{ name: 'Known', code: '.a { color: red; }' }] } }, async (page) => {
    const backup = (more) => ({ isLibraryBackup: true, themes: [themeFile('Ember')], ...more });
    const paste = (data) => pasteText(page, JSON.stringify(data));
    const css = (name) => ({ isCssBackup: true, css_presets: [{ name, code: name === 'Known' ? '.a { color: red; }' : '.b { color: red; }' }] });
    for (const known of [backup(), backup(css('Known'))]) {
      await paste(known);
      await waitFor('the message that it is known', async () => /already/i.test(await toastText(page)) || toastText(page));
      if (await page.isVisible('#import-clipboard-modal')) throw new Error('it offers what the gallery has');
    }
    await paste(backup(css('New')));
    await showsDialog(page, '#import-clipboard-modal');
  });
});

test('a message shows in front of the Docs and of a dialog, and the address field of an import shows its focus', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    // Whether the message is what one sees in its place
    const inFront = () => page.$eval('#action-toast', (toast) => {
      toast.style.pointerEvents = 'auto';
      const { left, top, width, height } = toast.getBoundingClientRect();
      const there = document.elementFromPoint(left + width / 2, top + height / 2);
      toast.style.pointerEvents = '';
      return toast.classList.contains('show') && (there === toast || `behind ${there?.id || there?.className || there?.tagName}`);
    });
    await page.click('#docs-modal-btn');
    await page.waitForSelector('#tab-docs', { state: 'visible', timeout: WAIT_MS });
    await page.$eval('#tab-docs [data-action^="copy"]', (button) => button.click());
    await waitFor('the message in front of the Docs', inFront);
    await page.click('#docs-modal-close');
    await page.click('#json-view-btn');
    await page.waitForSelector('#json-view-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#json-view-modal button:has-text("Copy")');
    await waitFor('the message in front of a dialog', inFront);
    await page.click('#json-close-btn');
    await page.click('#tab-btn-lch');
    await page.dblclick('[data-reset="accents"] span');
    await clickById(page, 'undo-btn');
    // Back in the footer, between its buttons
    await designerControls(page).setHue('10');
    await clickById(page, 'undo-btn');
    if (await page.$eval('#action-toast', (toast) => !toast.closest('.footer'))) throw new Error('with nothing open the message stays out of the footer');

    await page.click('#tab-btn-themes');
    await page.click('#import-json-btn');
    await showsDialog(page, '#import-theme-modal');
    const border = () => page.$eval('#import-url-input', (field) => `${document.activeElement === field} ${getComputedStyle(field).borderColor}`);
    const [, plain] = (await border()).match(/^\w+ (.*)/);
    for (let i = 0; i < 10 && !(await border()).startsWith('true'); i++) await page.keyboard.press('Tab');
    await settle(400);  // it fades from one to the other
    if ((await border()) === `true ${plain}` || !(await border()).startsWith('true')) throw new Error(`the address field, focused or not, has the border ${await border()}`);
  });
});

test('the line numbers beside an editor fit its text after a click on a card, on Clear and on the switch', async ({ admin }) => {
  const lines = (n, line) => Array.from({ length: n }, (_, i) => line(i)).join('\n');
  const library = {
    css_presets: [{ name: 'Long', code: lines(12, (i) => `.tdp-${i} { color: inherit; }`) }],
    canvas_presets: [{ name: 'Long', script: lines(9, (i) => `// ${i}`) }],
  };
  await inDesigner(admin, { flags: { customCSS: '.a { color: red; }', canvasScript: '' }, library }, async (page) => {
    const problems = [];
    const expect = async (what, id) => {
      const [text, numbers] = await page.$eval('#' + id, (editor) => [editor.value.split('\n').length, editor.parentElement.querySelector('.owui-line-numbers').innerText.trim().split('\n').length]);
      if (text !== numbers) problems.push(`${what}: ${numbers} numbers beside ${text} lines`);
    };
    await page.click('#tab-btn-custom');
    await page.click(galleryCard('#css-preset-gallery', 'Long') + ' .card-apply');
    await expect('a snippet', 'custom-css-editor');
    await page.click('#clear-css-btn');
    if (await page.isVisible('#ask-modal')) await page.click('#ask-modal .btn-danger, #ask-modal .btn-primary');
    await waitFor('the empty editor', async () => (await editorText(page)) === '' || 'text');
    await expect('Clear', 'custom-css-editor');
    await page.click('#tab-btn-canvas');
    await page.evaluate(() => document.getElementById('toggle-canvas-fx').click());
    await expect('the example the switch starts with', 'canvas-fx-editor');
    await page.click(galleryCard('#canvas-preset-gallery', 'Long') + ' .card-apply');
    await expect('an animation', 'canvas-fx-editor');
    if (problems.length) throw new Error(problems.join('; '));
  });
});

test('a save the server answers with 503 shows in the badge of a personal designer too', async ({ admin, user }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveTheme(user, markerTheme('mine'), true);
    const page = await designerWithSaves(user, true);
    const badge = () => page.$eval('#inactive-badge-text', (b) => b.innerText);
    if (/inactive/i.test(await badge())) throw new Error('it opens with ' + await badge());
    page.saves.answer = 503;
    await flipCustomCss(page);
    await waitFor('the badge after a 503', async () => /inactive/i.test(await badge()) || badge());
  } finally {
    await leaveUserClean(user);
  }
});

test('an update for a gallery theme that no mode came from leaves nothing to undo', async ({ admin }) => {
  const url = themeUrl('Ember');
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Ember', { updateUrl: url })] });
    page = await openGallery(admin, { [CATALOG]: 500, [MANIFEST]: 500, [url]: shelfTheme('Ember', { version: '2.0.0', updateUrl: url }, { h: 20 }) });
    await cardButton(page.locator('#snapshot-list .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#update-confirm-btn');
    await waitFor('the update', async () => { const [theme] = (await savedLibrary(admin)).snapshots; return theme.version === '2.0.0' || theme.version; });
    if (await canUndo(page) !== 'neither') throw new Error('it can undo: ' + await canUndo(page));
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

test('the palette sliders, Randomize and Extract are off while every step is locked, say why, and are back with the first one unlocked', async ({ admin }) => {
  await inDesigner(admin, { flags: { paletteEnabled: true, h: 200, c: 40, l: 25 } }, async (page) => {
    await page.click('#tab-btn-lch');
    const off = () => page.evaluate(() => ['h', 'c', 'l'].map((id) => document.getElementById('sl-' + id).disabled).join());
    const base = () => page.evaluate(() => { const { h, c, l } = Theme.now.modes[Theme.shown]; return [h, c, l].join(); });
    const hint = () => page.$eval('#steps-hint', (el) => el.textContent);
    const expect = async (when, wanted) => waitFor(when, async () => { const got = await off(); return got === wanted || got; });
    await expect('the start', 'false,false,false');
    await page.click('#lock-all-btn');
    await expect('Lock All', 'true,true,true');
    if (await page.$eval('#random-btn', (el) => el.getAttribute('aria-disabled')) !== 'true') throw new Error('Randomize looks usable');
    for (const target of ['#random-btn', '#extract-btn', '#sl-h', '#sl-c', '#sl-l', 'label[data-reset="l"] span']) {
      await page.locator(target).first().scrollIntoViewIfNeeded();
      const box = await page.locator(target).first().boundingBox();
      await page.mouse.move(2, 2);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await waitFor('the reason at ' + target, async () => { const tip = await page.evaluate(() => document.querySelector('.owui-tooltip.visible')?.textContent ?? ''); return /every step is locked/.test(tip) || 'it says: ' + tip; });
    }
    let asked = false;
    page.on('filechooser', () => { asked = true; });
    for (const id of ['#random-btn', '#extract-btn']) {
      await page.locator(id).click({ force: true });
      await expectToast(page, /Every step is locked/);
    }
    if (asked) throw new Error('Extract asked for a picture');
    if (!/sliders, Randomize and Extract are off/.test(await hint())) throw new Error('the line says: ' + await hint());
    // Neither the wheel nor a double-click on the label gets past it
    await page.$eval('#sl-h', (el) => el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true })));
    await page.$eval('label[data-reset="h"]', (el) => el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })));
    if (await base() !== '200,40,25') throw new Error('it moved to ' + await base());
    await page.click('.var-lock[data-var="--color-gray-500"]');
    await expect('one step unlocked', 'false,false,false');
    if (!/^Click a color/.test(await hint())) throw new Error('the line says: ' + await hint());
    await page.click('#undo-btn');
    await expect('Undo', 'true,true,true');
    await page.click('#unlock-all-btn');
    await expect('Unlock All', 'false,false,false');
    await page.$eval('#sl-h', (el) => { el.value = 120; for (const type of ['input', 'change']) el.dispatchEvent(new Event(type, { bubbles: true })); });
    await waitFor('the slider works again', async () => await base() === '120,40,25' || await base());
    if (await page.$eval('#sl-h', (el) => el.closest('.slider-row').hasAttribute('data-tooltip'))) throw new Error('the slider still says it is off');
    await page.click('#random-btn');
    await waitFor('Randomize works again', async () => await base() !== '120,40,25');
  });
});

test('Reset All asks as soon as a step is locked, and does what each of its buttons says', async ({ admin }) => {
  await inDesigner(admin, { flags: { paletteEnabled: true, h: 200, c: 40, l: 25 } }, async (page) => {
    await page.click('#tab-btn-lch');
    const state = () => page.evaluate(() => { const { overrides, locks, h } = Theme.now.modes[Theme.shown]; return JSON.stringify([overrides['--color-gray-500'] ?? null, Object.keys(overrides).length, Object.values(locks).filter(Boolean).length, h]); });
    const closed = () => page.waitForSelector('#reset-all-confirm-modal', { state: 'hidden', timeout: WAIT_MS });
    await page.click('#lock-all-btn');
    const locked = await state();
    if (JSON.parse(locked)[2] !== 12) throw new Error('after Lock All: ' + locked);
    await page.click('#reset-all-btn');
    await page.click('#reset-all-confirm-modal button:has-text("Cancel")');
    await closed();
    if (await state() !== locked) throw new Error('Cancel left ' + await state());
    await page.click('#reset-all-btn');
    await page.click('#confirm-unlock-all-btn');
    await closed();
    const [color, count, , hue] = JSON.parse(locked);
    if (await state() !== JSON.stringify([color, count, 0, hue])) throw new Error(`Unlock All made ${await state()} of ${locked}`);
    await page.click('#undo-btn');
    await waitFor('Undo brings the locks back', async () => await state() === locked || await state());
    await page.click('#reset-all-btn');
    await page.click('#confirm-reset-all-confirm-btn');
    await closed();
    const [, left, locks, start] = JSON.parse(await state());
    if (left || locks || start === 200) throw new Error('Unlock & Reset left ' + await state());

    // Two locked, one set and not locked, and sliders moved
    await page.evaluate(() => Theme.change((data) => {
      data.h = 200;
      Object.assign(data.overrides, { '--color-gray-500': '#ff8800', '--color-gray-600': '#aa5500', '--color-gray-100': '#ffffff' });
      Object.assign(data.locks, { '--color-gray-500': true, '--color-gray-600': true });
    }));
    const some = await state();
    await page.click('#reset-all-btn');
    await page.waitForSelector('#reset-all-confirm-modal', { state: 'visible', timeout: WAIT_MS });
    const says = await page.$eval('#reset-all-confirm-modal', (d) => d.innerText.replace(/\s+/g, ' '));
    if (!/2 of 12 steps are locked/.test(says) || !/Cancel Reset Unlocked Unlock & Reset$/.test(says.trim())) throw new Error('it asks: ' + says);
    await page.click('#confirm-unlock-all-btn');
    await closed();
    if (await state() !== JSON.stringify(['#ff8800', 2, 2, start])) throw new Error('Reset Unlocked left ' + await state());
    await expectToast(page, /Palette reset, 2 locked steps kept/);
    await page.click('#undo-btn');
    await waitFor('Undo of Reset Unlocked', async () => await state() === some || await state());
    await page.click('#unlock-all-btn');
    await page.click('#reset-all-btn');
    if (await page.isVisible('#reset-all-confirm-modal')) throw new Error('it asks with nothing locked');
    if (await state() !== JSON.stringify([null, 0, 0, start])) throw new Error('with nothing locked it left ' + await state());
  });
});

test('the hex code of each accent copies on click, set or automatic', async ({ admin }) => {
  await inDesigner(admin, { flags: { accent: '#aa3366', accent2: '', accent3: '' } }, async (page) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
    await page.click('#tab-btn-lch');
    const about = (key) => page.$eval(`[data-accent-item="${key}"]`, (item) => [item.querySelector('.var-picker').value, item.querySelector('.accent-hex').innerText.replace(/\s+/g, ' ')]);
    for (const key of ['accent', 'accent2', 'accent3']) {
      const [hex, says] = await about(key);
      if (says.trim() !== (key === 'accent' ? '#aa3366' : `${hex} automatic`)) throw new Error(`${key} says ${says}`);
      await page.click(`[data-accent-item="${key}"] .accent-hex button`);
      await waitFor('the copy of ' + key, async () => { const got = await page.evaluate(() => navigator.clipboard.readText()); return got === hex || got; });
    }
    await page.evaluate(() => Theme.change((data) => { data.accent = '#00aa88'; }));
    await page.click('[data-accent-item="accent"] .accent-hex button');
    await waitFor('the copy of the new color', async () => { const got = await page.evaluate(() => navigator.clipboard.readText()); return got === '#00aa88' || got; });
  });
});

test('a step shows its lock with the first color picked for it, and an Undo takes the lock off again', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    await page.click('#tab-btn-lch');
    const step = '#variable-grid .var-item[data-item="--color-gray-500"]';
    const seen = () => page.$eval(step, (item) => {
      const [open, closed] = ['lockOpen', 'lockClosed'].map((name) => { const box = document.createElement('i'); Dom.fill(box, Dom.icon(name)); return box.innerHTML; });
      const lock = item.querySelector('.var-lock'), icon = lock.innerHTML === closed ? 'closed' : lock.innerHTML === open ? 'open' : 'no lock';
      return [item.classList.contains('is-locked'), lock.getAttribute('aria-pressed'), icon, item.querySelector('.var-hex').textContent, item.querySelector('.var-hex').dataset.item, item.querySelector('.var-picker').value].join(' ');
    });
    const fire = (type, value) => page.$eval(step + ' .var-picker', (field, [type, value]) => { field.focus(); if (value) field.value = value; field.dispatchEvent(new Event(type, { bubbles: true })); }, [type, value]);
    const expect = async (when, wanted) => waitFor(when, async () => { const got = await seen(); return got === wanted || got; });
    const start = await seen(), old = start.split(' ')[3];
    if (!start.startsWith('false false open ')) throw new Error('it starts as ' + start);
    await page.$eval(step + ' .var-picker', (field) => { field.isTheSame = true; });
    await fire('input', '#ff8800');
    await expect('the lock while the picker is open', `true true closed #ff8800 ${old} #ff8800`);
    if (!await page.$eval(step + ' .var-picker', (field) => field.isTheSame === true)) throw new Error('the field was replaced, which closes its picker');
    await fire('change');
    await expect('the buttons once it is closed', 'true true closed #ff8800 #ff8800 #ff8800');
    if (await page.evaluate(() => document.activeElement.dataset.var) !== '--color-gray-500') throw new Error('the focus left the field');
    await page.click('#undo-btn');
    await expect('Undo', start);
    // An Undo's markup is what was drawn first, which must not count as drawn
    await fire('input', '#00aa88');
    await expect('the lock the second time', `true true closed #00aa88 ${old} #00aa88`);
    await fire('change');
    await page.click(step + ' .var-lock');
    await expect('the lock taken off', 'false false open #00aa88 #00aa88 #00aa88');
  });
});

test('the Palette filter finds every theme that has its palette on, whatever else it brings', async ({ admin }) => {
  const themes = { Plain: { paletteEnabled: true }, 'With CSS': { paletteEnabled: true, customCssEnabled: true, customCSS: 'a {}' }, 'Palette off': { paletteEnabled: false } };
  const snapshots = Object.entries(themes).map(([name, flags]) => themeFile(name, flags)), light = themeFile('In Light alone', { paletteEnabled: false });
  light.light.paletteEnabled = true;
  snapshots[2].oled.paletteEnabled = snapshots[2].her.paletteEnabled = true;  // two modes that no page shows
  await inDesigner(admin, { library: { snapshots: [...snapshots, light] } }, async (page) => {
    await page.click('#tag-filter-toggle-btn');
    await page.click('#tag-filter-dropdown [data-filter="palette"]');
    const found = await cardNames(page);
    if (found !== 'Plain,With CSS,In Light alone') throw new Error('it finds ' + found);
  });
});

test('a click on a card closes the filter menu, and Community Themes keeps its list when a reload fails', async ({ admin }) => {
  const files = { [CATALOG]: { themes: [{ id: 'reef', name: 'Reef of the community', version: '1.0.0', url: themeUrl('Reef') }] }, [MANIFEST]: 500 };
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [shelfTheme('Ember')] });
    page = await openGallery(admin, files);
    const opens = () => page.$eval('#tag-filter-dropdown', (menu) => menu.classList.contains('open'));
    await page.click('#tag-filter-toggle-btn');
    if (!await opens()) throw new Error('the menu did not open');
    await page.$eval('#snapshot-list .export-snapshot', (button) => button.click());
    if (await opens()) throw new Error('the menu stays open after a click on a card\'s button');

    const cards = () => page.$eval('#community-themes-grid', (grid) => grid.innerText);
    if (!/Reef of the community/.test(await cards())) throw new Error('Community Themes reads: ' + await cards());
    files[CATALOG] = 500;
    await page.click('#community-refresh-btn');
    await expectToast(page, /Could not load community themes/);
    if (!/Reef of the community/.test(await cards())) throw new Error('after a reload that failed it reads: ' + await cards());
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

test('one line put into a CSS shows as that one line, and every dialog is large and fits its window', async ({ admin }) => {
  const lines = Array.from({ length: 30 }, (_, i) => `.line-${i} {}`), more = [...lines.slice(0, 12), '.new {}', ...lines.slice(12)];
  try {
    await saveTheme(admin, markerTheme('instance', { customCssEnabled: true, customCSS: lines.join('\n') }));
    await saveLibrary(admin, { snapshots: [shelfTheme('Other', {}, { customCssEnabled: true, customCSS: more.join('\n') })] });
    const page = await openWatchedDesigner(admin), problems = [];
    await page.click(galleryCard('#snapshot-list', 'Other') + ' .card-apply');
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    await page.$eval('.sync-diff-chevron[data-setting="css"]', (button) => button.click());
    const shown = await page.$eval('#sync-diff-css .sync-diff-code-expanded', (code) => [...code.children].map((line) => line.className.replace('diff-line ', '')).join());
    if (shown !== 'skipped,unchanged,unchanged,unchanged,added,unchanged,unchanged,unchanged,skipped') problems.push('the lines: ' + shown);
    const says = await page.$eval('#sync-diff-css .summary-label', (label) => label.textContent);
    if (!/30 lines → 31 lines \(1 added, 0 removed\)/.test(says)) problems.push('it says: ' + says);
    await page.evaluate(() => Dialog.hide('sync-modal'));

    for (const [width, height, least] of [[2300, 1200, 690], [1200, 800, 590], [390, 760, 340], [900, 420, 590]]) {
      await page.setViewportSize({ width, height });
      problems.push(...await page.evaluate((least) => [...document.querySelectorAll('.modal-overlay')].flatMap(({ id }) => {
        Dialog.show(id);
        const panel = document.getElementById(id).firstElementChild;
        panel.style.animation = 'none';
        const { left, top, right, bottom, width } = panel.getBoundingClientRect();
        Dialog.hide(id);
        const isOut = left < 0 || top < 0 || right > innerWidth || bottom > innerHeight;
        return isOut || width < least ? [`${id} at ${innerWidth}x${innerHeight}: ${Math.round(width)} wide${isOut ? ', cut off' : ''}`] : [];
      }), least));
    }
    await page.setViewportSize({ width: 1900, height: 1000 });
    const widths = [];
    for (const tab of ['themes', 'lch', 'custom', 'canvas', 'bg', 'surfaces', 'backgrounds']) {
      await page.click('#tab-btn-' + tab);
      widths.push(await page.$eval('#tab-' + tab, (one) => Math.round(one.getBoundingClientRect().width)));
    }
    if (new Set(widths).size > 1 || widths[0] < 1800) problems.push('the tabs are not all as wide as the window: ' + widths);
    if (problems.length) throw new Error(problems.join(' | '));
    expectNoErrors(page);
    await page.context().close();
  } finally {
    await resetGallery(admin);
  }
});

test('From and To stand in line in every part of the Sync dialog, whatever is in them', async ({ admin }) => {
  const here = { overrides: { '--color-gray-100': '#ffffff' }, customCSS: '.a {}', customCssEnabled: true, autoScope: true, gradientEnabled: false, gradientStops: [], surfacesEnabled: false };
  const there = { overrides: { '--color-gray-100': '#eeeeee' }, manualOverridesEnabled: true, customCSS: '.b {}', customCssEnabled: false, autoScope: false, gradientEnabled: true, gradientType: 'radial', gradientAnimationStyle: 'spin',
    gradientStops: [['#1a0a2e', 0], ['#3d1e6d', 50], ['#6b3fa0', 100]].map(([color, position]) => ({ color, position })), surfacesEnabled: true };
  try {
    await saveTheme(admin, markerTheme('instance', here));
    await saveLibrary(admin, { snapshots: [shelfTheme('Other', {}, there)] });
    const page = await openWatchedDesigner(admin);
    await page.click(galleryCard('#snapshot-list', 'Other') + ' .card-apply');
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    await page.setViewportSize({ width: 1600, height: 1400 });
    const tables = [];
    for (const part of ['overrides', 'css', 'gradient', 'surfaces']) {  // one is open at a time
      await page.$eval(`.sync-diff-chevron[data-setting="${part}"]`, (button) => button.click());
      tables.push(...await page.$$eval(`#sync-diff-${part} .sync-diff-prop-table`, (all) => all.map((one) => [one.closest('.sync-diff-panel').id, [...document.querySelectorAll('.sync-diff-mode-row')].indexOf(one.closest('.sync-diff-mode-row')),
        [...new Set([...one.rows].map((row) => [...row.cells].map((cell) => Math.round(cell.getBoundingClientRect().left)).join(' ')))].join(' | ')])));
      if (part === 'overrides') {
        const lines = await page.$$eval('#sync-diff-overrides .prop-key', (all) => all.map((one) => { const range = document.createRange(); range.selectNodeContents(one); return range.getClientRects().length; }));
        if (lines.some((n) => n !== 1)) throw new Error('names in several lines: ' + lines);
      }
      if ((process.env.PICTURE_OF ?? 'gradient') === part && process.env.PICTURE) { await new Promise((r) => setTimeout(r, 400)); await (await page.$('#sync-modal .modal-panel, #sync-modal > *')).screenshot({ path: process.env.PICTURE }); }
    }
    const parts = tables.map(([id]) => id.replace('sync-diff-', ''));
    if (new Set(parts).size !== 4 || ['gradient', 'overrides'].some((two) => parts.filter((one) => one === two).length < 2)) throw new Error('it shows the tables ' + parts);
    // Dark's and Light's steps stand side by side, all else one below the other
    for (const [id, mode, columns] of tables) if (tables.some(([other, its, theirs]) => other === id && its === mode && theirs !== columns) || columns.includes('|')) throw new Error('the columns: ' + JSON.stringify(tables));
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    await page.context().close();
  } finally {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, {});
  }
});

test('what the Sync dialog says differs is what differs', async ({ admin }) => {
  const mode = { h: 120, c: 30, customCssEnabled: true, gradientEnabled: true, gradientType: 'linear', gradientAngle: 90 };
  const here = { ...mode, l: 30, customCSS: '.a {}\n\n.b {}', gradientStops: [{ color: '#ff0000', position: 80 }, { color: '#0000ff', position: 20 }] };
  const there = { ...mode, l: 29.98, customCSS: '.a {}\n\n.c {}', gradientStops: [{ color: '#ff0000', position: 10 }, { color: '#0000ff', position: 90 }] };
  try {
    await saveTheme(admin, markerTheme('instance', here));
    await saveLibrary(admin, { snapshots: [shelfTheme('Other', {}, there)] });
    const page = await openWatchedDesigner(admin), problems = [];
    const expect = (what, got, want) => { if (got !== want) problems.push(`${what}: ${got}, not ${want}`); };
    await page.click(galleryCard('#snapshot-list', 'Other') + ' .card-apply');
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    for (const part of ['palette', 'css', 'gradient']) await page.$eval(`.sync-diff-chevron[data-setting="${part}"]`, (button) => button.click());
    expect('a step of 0.02 down', /Δ/.test(await page.$eval('#sync-diff-palette', (p) => p.innerText)), false);
    expect('an empty line in both', await page.$eval('#sync-diff-css .sync-diff-code-expanded', (lines) => [...lines.children].map((line) => line.className.replace('diff-line ', '')).join()), 'unchanged,unchanged,removed,added');
    const bar = await page.$eval('#sync-diff-gradient .sync-diff-gradient-bar', (one) => getComputedStyle(one).backgroundImage);
    expect('the colors of stops in another order', bar.match(/rgb[^)]+\) [\d.]+%/g)?.join(), 'rgb(0, 0, 255) 20%,rgb(255, 0, 0) 80%');
    const pills = () => page.$$eval('#sync-target-container .sync-mode-pill:not(.disabled)', (all) => [...new Set(all.map((one) => `${one.getAttribute('aria-checked')} ${one.classList.contains('active')}`))].join());
    expect('the pills', await pills(), 'true true');
    await page.click('#sync-toggle-targets');
    expect('the pills after Deselect All', await pills(), 'false false');
    await page.click('#sync-toggle-targets');
    expect('the pills after Select All', await pills(), 'true true');
    expectNoErrors(page);
    if (problems.length) throw new Error(problems.join('; '));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('the designer\'s tab bar keeps its background with Canvas FX on, and the Docs name every key a browser keeps', async ({ admin, user }) => {
  const look = (page) => page.$eval('.tabs', (bar) => getComputedStyle(bar).backgroundColor);
  try {
    const seen = {};
    for (const canvasEnabled of [false, true]) {
      await saveTheme(admin, markerTheme('instance', { canvasEnabled, canvasScript: LIVE_SCRIPT }));
      const page = await openWatchedDesigner(admin);
      seen[canvasEnabled] = await look(page);
      await page.context().close();
    }
    if (/, 0\)$|transparent/.test(seen.true)) throw new Error(`with Canvas FX on the tab bar has ${seen.true}, without it ${seen.false}`);
    const keys = {};
    for (const [token, query] of [[admin, ''], [user, '?scope=me']]) {
      const page = await openWatchedDesigner(token, query);
      keys[query] = await page.$eval('#purge-localstorage-code', (code) => code.textContent);
      const missing = ['owui_tdp_account', 'owui_dev_theme_v1', 'owui_tdp_me_theme_v1', 'owui_tdp_personal_css', 'owui_tdp_personal_after'].filter((key) => !keys[query].includes(`'${key}'`));
      if (missing.length) throw new Error(`the Docs of ${query ? 'a personal' : 'the instance\'s'} designer leave out ${missing}`);
    }
    if (keys[''] !== keys['?scope=me']) throw new Error('the two designers name other keys');
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('an animated gradient preset moves on its card, and goes on where it was when the cards are drawn anew', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    await page.click('.tab[data-tab="bg"]');
    const card = (name) => page.locator(`.gradient-preset-chip[data-tooltip="${name}"] .gradient-preset-swatch`);
    const look = (name) => card(name).evaluate((swatch) => getComputedStyle(swatch).backgroundImage);
    const motion = (name) => card(name).evaluate((swatch) => swatch.getAnimations().map(({ playState, startTime }) => ({ playState, startTime })));
    await waitFor('Aurora to move', async () => { const [one] = await motion('Aurora'); return (one?.playState === 'running' && one.startTime !== null) || JSON.stringify(one); });
    const [before, still] = [await look('Aurora'), await look('Midnight')];
    await waitFor('another look of Aurora', async () => await look('Aurora') !== before || 'the same');
    if (await look('Midnight') !== still || (await motion('Midnight')).length) throw new Error('Midnight, which is still, moves');

    // The theme's own gradient is still now, and brings no keyframes along
    const [{ startTime }] = await motion('Aurora');
    await card('Aurora').evaluate((swatch) => { swatch.dataset.old = '1'; });
    await page.click('.gradient-preset-chip[data-tooltip="Midnight"]');
    if (await card('Aurora').evaluate((swatch) => 'old' in swatch.dataset)) throw new Error('the cards were not drawn anew');
    const [after] = await motion('Aurora');
    if (after?.startTime !== startTime) throw new Error(`Aurora started over: ${startTime}, then ${after?.startTime}`);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    if ((await motion('Aurora')).length) throw new Error('it moves for somebody who asked for less motion');
  });
});

test('a long list of gradient colors scrolls in itself, shows what is added, and takes a row dragged past its end', async ({ admin }) => {
  const stops = Array.from({ length: 14 }, (_, i) => ({ color: '#0000' + (16 + i).toString(16), position: i * 7 }));
  const points = stops.map(({ color }, i) => ({ color, x: 5 + i * 6, y: 50, spread: 30 }));
  await inDesigner(admin, { flags: { gradientEnabled: true, gradientType: 'linear', gradientStops: stops, gradientMeshPoints: points } }, async (page) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    await page.click('#tab-btn-bg');
    const list = (id) => page.$eval(id, (e) => {
      const box = e.getBoundingClientRect(), last = e.querySelector('[data-index]:last-of-type')?.getBoundingClientRect(), chosen = e.querySelector('.selected')?.getBoundingClientRect();
      const inside = (one) => !!one && one.top >= box.top - 1 && one.bottom <= box.bottom + 1;
      return { scrolls: e.scrollHeight > e.clientHeight, last: inside(last), chosen: inside(chosen), rows: e.querySelectorAll('[data-index]').length };
    });
    const expect = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); };
    const STOPS = '#gradient-stops-list', POINTS = '#mesh-stops-list';
    expect('14 stops', await list(STOPS), { scrolls: true, last: false, chosen: false, rows: 14 });
    if (!await page.$eval('#gradient-add-stop-btn', (e) => e.getBoundingClientRect().bottom < innerHeight)) throw new Error('Add Color Stop is out of sight');
    await page.click('#gradient-add-stop-btn');
    expect('an added stop', await list(STOPS), { scrolls: true, last: true, chosen: false, rows: 15 });

    // The first row, held at the lower end until the list has scrolled to its last
    await page.$eval(STOPS, (e) => { e.scrollTop = 0; });
    const colors = () => page.$$eval(STOPS + ' input[type="color"]', (all) => all.map((e) => e.value)), before = await colors();
    const handle = await page.locator(STOPS + ' .gradient-drag-handle').first().boundingBox(), box = await page.locator(STOPS).boundingBox();
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(handle.x + handle.width / 2, box.y + box.height - 4, { steps: 5 });
    await page.waitForFunction((id) => { const e = document.querySelector(id); return e.scrollTop + e.clientHeight >= e.scrollHeight - 1; }, STOPS, { timeout: WAIT_MS });
    await page.mouse.up();
    expect('the colors after the drag', await colors(), [...before.slice(1), before[0]]);

    await page.click('[data-gtype="mesh"]');
    expect('14 points', await list(POINTS), { scrolls: true, last: false, chosen: false, rows: 14 });
    const dot = await page.locator('#mesh-editor-pad .mesh-dot').last().boundingBox();
    await page.mouse.click(dot.x + dot.width / 2, dot.y + dot.height / 2);
    expect('the row of a point picked on the pad', await list(POINTS), { scrolls: true, last: true, chosen: true, rows: 14 });
  });
});

test('a code editor grows with its code where the gallery leaves room, and a search doesn\'t move the search field', async ({ admin }) => {
  const snippets = (n) => Array.from({ length: n }, (_, i) => ({ name: 'Snippet ' + i, code: '.a { color: red; }' }));
  const long = Array.from({ length: 300 }, (_, i) => `/* line ${i} */`).join('\n');
  const type = (page, text) => page.$eval('#custom-css-editor', (e, value) => { e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); }, text);
  const find = (page, words) => page.$eval('#css-search-input', (e, value) => { e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); }, words);
  const height = (page) => page.$eval('#tab-custom .owui-code-block', (e) => e.offsetHeight);
  const field = (page) => page.$eval('#css-search-input', (e) => Math.round(e.closest('.search-wrap').getBoundingClientRect().top));
  for (const [count, grows] of [[3, true], [60, false]]) {  // beside many, up to about half
    await inDesigner(admin, { library: { css_presets: snippets(count) } }, async (page) => {
      await page.setViewportSize({ width: 1700, height: 1100 });
      await page.click('#tab-btn-custom');
      if (await height(page) !== 300) throw new Error(`empty, with ${count} snippets, it is ${await height(page)} px high, not 300`);
      await type(page, long);
      const got = await height(page);
      const gallery = await page.$eval('#css-preset-scroll', (e) => e.offsetHeight);
      if (grows ? got < 500 : got > gallery + 60) throw new Error(`300 lines, with ${count} snippets: ${got} px, and the snippets have ${gallery} px`);
      const over = await page.$eval('.content-area', (e) => e.scrollHeight - e.clientHeight);
      if (grows && over > 0) throw new Error(`it grew ${over} px past the window`);
      const at = await field(page);
      await find(page, 'Snippet 1');
      if (await field(page) !== at) throw new Error(`with ${count} snippets, a search moved the field from ${at} to ${await field(page)}`);
      await find(page, '');
      if (await height(page) !== got) throw new Error(`after the search it is ${await height(page)} px high, not ${got}`);
    });
  }
});

test('no tab makes the page scroll in a window with room: what is at its end scrolls in itself, and a low window still reaches everything', async ({ admin }) => {
  const many = (n) => Array.from({ length: n }, (_, i) => ({ name: 'Preset ' + i, code: '.a { color: red; }', script: 'const a = 1;' }));
  const code = Array.from({ length: 200 }, (_, i) => `/* line ${i} */`).join('\n');
  const stops = Array.from({ length: 14 }, (_, i) => ({ color: '#0000' + (16 + i).toString(16), position: i * 7 }));
  const points = stops.map(({ color }, i) => ({ color, x: 5 + i * 6, y: 50, spread: 30 }));
  await inDesigner(admin, { flags: { gradientType: 'linear', gradientStops: stops, gradientMeshPoints: points, customCSS: code, surfacesEnabled: true },
    library: { snapshots: Array.from({ length: 60 }, (_, i) => themeFile('Theme ' + i)), css_presets: many(60), canvas_presets: many(60) } }, async (page) => {
    // More cards than fit, whatever the catalog of this run has
    await page.$eval('#community-themes-grid', (e) => { e.innerHTML = '<div class="community-card" style="height: 200px"></div>'.repeat(60); });
    const open = (tab) => page.evaluate((id) => document.getElementById('tab-btn-' + id).click(), tab);
    const over = () => page.$eval('.content-area', (e) => e.scrollHeight - e.clientHeight);
    const scrolls = (id) => page.$eval('#' + id, (e) => e.clientHeight >= 100 && e.scrollHeight > e.clientHeight);
    const ENDS = { themes: ['snapshot-scroll', 'community-scroll'], lch: [], custom: ['css-preset-scroll'], canvas: ['canvas-preset-scroll'], bg: [], surfaces: [], backgrounds: [] };
    for (const [width, height] of [[2300, 1300], [1680, 950]]) {
      await page.setViewportSize({ width, height });
      for (const [tab, ends] of Object.entries(ENDS)) {
        await open(tab);
        for (const type of tab === 'bg' ? ['linear', 'radial', 'mesh', 'mesh in motion', 'radial in motion', 'linear in motion'] : ['']) {
          if (type) await page.click(`[data-gtype="${type.split(' ')[0]}"]`);
          if (type) await page.$eval('#toggle-gradient-animation', (e, on) => { if (e.checked !== on) e.click(); }, type.endsWith('motion'));
          if (await over() > 0) throw new Error(`${tab} ${type} at ${width} × ${height} is ${await over()} px too high`);
        }
        for (const id of ends) if (!await scrolls(id)) throw new Error(`${id} doesn't scroll at ${width} × ${height}`);
      }
      await open('themes');
      const [mine, theirs] = await page.evaluate(() => ['snapshot-scroll', 'community-scroll'].map((id) => document.getElementById(id).offsetHeight));
      if (Math.abs(mine - theirs) > 60) throw new Error(`the halves of Themes at ${width} × ${height}: ${mine} and ${theirs} px`);
    }
    await page.setViewportSize({ width: 1400, height: 800 });
    await open('lch');
    if (await over() <= 0) throw new Error('in a low window Core Palette is cut off');
  });
});

test('each motion of a gradient moves the page, ends where it began, and has just the controls it uses', async ({ admin }) => {
  const stops = [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }];
  const points = [{ color: '#ff0000', x: 20, y: 30, spread: 40 }, { color: '#0000ff', x: 80, y: 70, spread: 40 }];
  await inDesigner(admin, { flags: { gradientEnabled: true, gradientAnimation: true, gradientType: 'linear', gradientStops: stops, gradientMeshPoints: points } }, async (page) => {
    await page.click('#tab-btn-bg');
    const shown = () => page.evaluate(() => ['gradient-range-row', 'gradient-reverse-label'].map((id) => document.getElementById(id).offsetHeight > 0).join());
    // Range and Reverse, for linear, radial and mesh
    const CONTROLS = { drift: ['true,false', 'true,false', 'true,false'], flow: ['false,true', 'false,true', 'true,true'], spin: ['false,true', 'true,true', 'false,true'], breathe: ['true,false', 'true,false', 'true,false'] };
    for (const [motion, wanted] of Object.entries(CONTROLS)) {
      await page.click(`[data-motion="${motion}"]`);
      for (const [i, type] of ['linear', 'radial', 'mesh'].entries()) {
        await page.click(`[data-gtype="${type}"]`);
        if (await shown() !== wanted[i]) throw new Error(`${type} ${motion}: Range and Reverse are ${await shown()}, not ${wanted[i]}`);
        const seen = await page.evaluate(() => {
          const box = document.createElement('div'), data = Theme.now.modes[Theme.shown];
          box.style.backgroundImage = Css.gradientImage(data, true);
          if (!box.style.backgroundImage) return ['not taken by the browser'];
          box.style.animation = Css.motion(data)[0].slice('animation: '.length);
          document.body.append(box);
          const [clock] = box.getAnimations();
          clock.pause();
          const { duration } = clock.effect.getTiming();
          const at = (share) => { clock.currentTime = duration * share; const { backgroundImage } = getComputedStyle(box); return backgroundImage; };
          const all = [at(0), at(0.2), at(0.45), at(0.7)];
          box.remove();
          return all;
        });
        if (new Set(seen).size !== 4) throw new Error(`${type} ${motion} stands still: ${seen.join(' | ').slice(0, 400)}`);
      }
    }
    await page.click('[data-gtype="linear"]');
    await page.click('[data-motion="flow"]');
    await page.click('label:has(#toggle-gradient-reverse)');
    const preview = await page.$eval('#gradient-preview-bar', (e) => [e.getAnimations().length, getComputedStyle(e).animationDirection].join());
    if (preview !== '1,reverse') throw new Error('the preview: ' + preview);
    await waitFor('the motion saved', async () => { const { dark } = await savedState(admin); return (dark.gradientAnimationStyle === 'flow' && dark.gradientAnimationReverse === true) || JSON.stringify([dark.gradientAnimationStyle, dark.gradientAnimationReverse]); });
    const css = (await api('GET', ROUTE + '/theme.css', undefined, admin)).text;
    if (!/animation: owui-gradient-shift 24s linear infinite reverse/.test(css) || !css.includes('repeating-linear-gradient(')) throw new Error('the CSS for pages lacks the motion');
  });
});

test('Random gives a mesh a base color that is nearly black', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    await page.click('.tab[data-tab="bg"]');
    const bases = await page.evaluate(() => {
      const seen = new Set();
      // With a gradient on, Random keeps its type
      document.getElementById('toggle-gradient-bg').checked || document.querySelector('[data-action="random-gradient"]').click();
      document.querySelector('.gradient-type-pill[data-gtype="mesh"]').click();
      for (let i = 0; i < 12; i++) {
        document.querySelector('[data-action="random-gradient"]').click();
        if (document.getElementById('gradient-mesh-controls').style.display === 'block') seen.add(document.getElementById('mesh-bg-color').value);
      }
      return [...seen];
    });
    if (bases.length < 8) throw new Error('Random made few meshes: ' + bases);  // two of 12 can be the same
    const light = bases.filter((color) => !/^#0.0.0.$/.test(color));
    if (light.length) throw new Error('not nearly black: ' + light);
  });
});

test('the numbers on Core Palette\'s steps are dark on light colors, however the color is written', async ({ admin }) => {
  const colors = { 50: 'white', 100: '#fff', 200: '#ffffff', 300: 'hsl(60, 100%, 90%)', 400: 'oklch(0.9 0 0)', 700: 'black', 800: '#000', 850: 'rgb(20, 20, 60)' };
  const names = (value) => Object.fromEntries(Object.entries(colors).map(([step, color]) => [`--color-gray-${step}`, value(color)]));
  await inDesigner(admin, { flags: { overrides: names((color) => color), locks: names(() => true) } }, async (page) => {
    const text = await page.$$eval('#ramp-gray .ramp-block', (steps) => Object.fromEntries(steps.map((step) => [step.innerText.trim(), step.style.color.startsWith('rgba(0, 0, 0') ? 'dark' : 'light'])));
    const wrong = Object.keys(colors).filter((step) => text[step] !== (step < 500 ? 'dark' : 'light'));
    if (wrong.length) throw new Error('hard to read: ' + wrong.map((step) => `a ${text[step]} number on ${colors[step]}`).join(', '));
  });
});

test('a background picture whose strength is empty shows fully in the designer, as it does on pages, and a save leaves it so', async ({ admin }) => {
  try {
    const url = 'https://example.test/picture.png';
    const theme = hidingBackgrounds(markerTheme('instance'), { chat: '', dimming: '', models: { someone: '', another: null }, pages: { workspace: { source: 'url', url, share: '' } } });
    await saveTheme(admin, theme);
    const page = await openWatchedDesigner(admin, '', (p) => p.context().route('https://example.test/**', (route) => route.abort()));
    await page.click('.tab[data-tab="backgrounds"]');
    const shown = await page.evaluate(() => [
      ...['chat', 'pages'].map((kind) => `${kind}: ${document.querySelector(`.hidden-bg-slider[data-bg-kind="${kind}"]${kind === 'pages' ? '[data-bg-id="workspace"]' : ''}`).value}%`),
      `dimming: ${document.getElementById('hidden-bg-dimming-val').textContent}`].join(', '));
    if (shown !== 'chat: 100%, pages: 100%, dimming: 100%') throw new Error('the designer shows ' + shown);
    // Any change saves the whole tab
    await page.evaluate(() => { const box = document.getElementById('toggle-custom-css'); box.click(); });
    await waitFor('the save', async () => (await savedState(admin)).dark.customCssEnabled === true || 'not saved');
    const { chat = 100, dimming = 100, models = {}, pages = {} } = (await savedState(admin))._hiddenBackgrounds || {};
    const saved = JSON.stringify([chat, dimming, models, pages.workspace?.share]);
    if (saved !== '[100,100,{},100]') throw new Error('the designer saved ' + saved);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('palette steps set in a theme file without a list of locks are locked, so a palette slider leaves them', async ({ admin }) => {
  const file = themeFile('Steps', { overrides: { '--color-gray-900': '#123456' } });
  await inDesigner(admin, {}, async (page) => {
    await importFiles(page, THEME_FILES, [{ name: 'steps.json', text: JSON.stringify(file) }]);
    await answerYes(page);
    const steps = async () => { const { h, overrides, locks } = (await savedState(admin)).dark; return `hue ${h}, 900 ${overrides?.['--color-gray-900']}, locked ${locks?.['--color-gray-900']}`; };
    await waitFor('the theme saved', async () => (await steps()) === 'hue 250, 900 #123456, locked true' || steps());
    await page.click('.tab[data-tab="lch"]');
    await page.focus('#sl-h');
    await page.keyboard.press('ArrowRight');
    await waitFor('another hue with the step kept', async () => (await steps()) === 'hue 251, 900 #123456, locked true' || steps());
  });
});

test('a gradient that differs from one in the gallery only in a setting is imported, and the same one is not', async ({ admin }) => {
  const dawn = { name: 'Dawn', type: 'linear', angle: 135, intensity: 100, animation: false, speed: 8, stops: [{ color: '#112233', position: 0 }, { color: '#445566', position: 100 }] };
  const GRADIENT_FILES = ['#import-gradient-btn', '#import-gradient-modal', '#import-gradient-file-trigger-btn'];
  await inDesigner(admin, { library: { gradient_presets: [dawn] } }, async (page) => {
    await page.click('.tab[data-tab="bg"]');
    const count = async () => (await savedLibrary(admin)).gradient_presets.length;
    const bring = async (change, says) => {
      await importFiles(page, GRADIENT_FILES, [{ name: 'dawn.json', text: JSON.stringify({ ...dawn, ...change }) }]);
      await waitFor(`${JSON.stringify(change)}: ${says}`, async () => says.test(await toastText(page)) || lastToast(page));
      await waitFor('the notice gone', async () => !await toastText(page) || 'there');
    };
    await bring({}, /already in library/);
    let want = 1;
    for (const change of [{ type: 'conic' }, { angle: 90 }, { intensity: 40 }, { animation: true }, { animation: true, speed: 20 }]) {
      await bring(change, /^Imported 1 /);
      want++;
      await waitFor('the gallery with it', async () => (await count()) === want || count());
      await bring(change, /already in library/);
    }
  });
});

test('a gallery whose animations were all deleted stays empty, and only a new one starts with the example', async ({ admin }) => {
  const names = async (page) => (await shownCards(page, '#canvas-preset-gallery')) || 'none';
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [] });  // no list of animations: from before they were saved with the others
    let page = await openWatchedDesigner(admin);
    await page.click('.tab[data-tab="canvas"]');
    if (await names(page) !== 'Tactical Liquid Grid') throw new Error('a new gallery holds ' + await names(page));
    await cardButton(page.locator('#canvas-preset-gallery .preset-btn .delete-snapshot'));
    await page.waitForSelector('#delete-canvas-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#confirm-delete-canvas-btn');
    await waitFor('an empty list saved', async () => { const { canvas_presets: list } = await savedLibrary(admin); return list?.length === 0 || list?.map((one) => one.name); });
    for (const what of ['the next time', 'the time after that']) {
      await page.context().close();
      page = await openWatchedDesigner(admin);
      await page.click('.tab[data-tab="canvas"]');
      if (await names(page) !== 'none') throw new Error(`${what} the gallery holds ${await names(page)}`);
    }
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('an animation in a theme started in the designer runs in the app only, until "Shows on" says otherwise, and an older theme keeps its place', async ({ admin }) => {
  const script = 'self.onmessage = function () {};';
  const chosen = (page) => page.$eval('[data-shows-on="canvas"] .where-pill[aria-pressed="true"]', (pill) => pill.innerText.trim());
  const runs = async (path) => {
    const page = await openPage(path === '/auth' ? undefined : { token: admin });
    await page.goto(BASE + path);
    await loaderReady(page);
    await settle(1500);
    const canvas = !!await page.$('#owui-theme-canvas-bg');
    await page.context().close();
    return canvas;
  };
  const expectRuns = async (what, app, signIn) => {
    const got = [await runs('/'), await runs('/auth')];
    if (got.join() !== [app, signIn].join()) throw new Error(`${what} runs ${got[0] ? '' : 'not '}in the app and ${got[1] ? '' : 'not '}on the sign-in page`);
  };
  const place = async () => { const { canvasEnabled, canvasShowAuth } = (await savedState(admin)).dark || {}; return `${canvasEnabled}, ${canvasShowAuth}`; };
  try {
    // A theme from before the setting shows its animation on both
    await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script }));
    let page = await openWatchedDesigner(admin);
    await page.click('.tab[data-tab="canvas"]');
    if (await chosen(page) !== 'App + sign-in') throw new Error('an older theme shows on ' + await chosen(page));
    await expectRuns('an older theme\'s animation', true, true);

    await clickById(page, 'nuclear-btn');
    await clickById(page, 'confirm-nuclear-btn');
    await waitFor('a new theme on the page', async () => (await chosen(page)) === 'App' || chosen(page));
    await clickById(page, 'toggle-canvas-fx');
    await waitFor('the animation saved', async () => (await place()) === 'true, false' || place());
    await expectRuns('a new theme\'s animation', true, false);
    await page.click('[data-shows-on="canvas"] [data-where-value="both"]');
    await waitFor('the choice saved', async () => (await place()) === 'true, true' || place());
    await expectRuns('it, once "App + sign-in" was chosen,', true, true);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('an update leaves the choice where an animation runs, in the gallery and in the theme that is applied, also with another script', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/ember.json';
  const script = (n) => `self.onmessage = function () { /* ${n} */ };`;
  const ember = (version, change) => ({ ...themeFile('Ember', { canvasEnabled: true, canvasScript: script(version), ...change }), version, updateUrl: url });
  const BOTH = { canvasShowAuth: true, canvasAuthOnly: false }, APP = { canvasShowAuth: false, canvasAuthOnly: false }, SIGN_IN = { canvasShowAuth: true, canvasAuthOnly: true };
  const where = ({ canvasShowAuth = true, canvasAuthOnly = false }) => !canvasShowAuth ? 'App' : canvasAuthOnly ? 'Sign-in only' : 'App + sign-in';
  const inUse = (theme) => ({ ...theme, state: JSON.stringify({ ...JSON.parse(theme.state), _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 0 }])) }) });
  const cases = [
    ['a gallery theme set to App', APP, APP, BOTH, 'App', 'App'],
    ['one that is App in the applied theme alone', BOTH, APP, BOTH, 'App + sign-in', 'App'],
    ['one that is on the sign-in page alone', SIGN_IN, SIGN_IN, APP, 'Sign-in only', 'Sign-in only'],
    ['one whose author says nothing', APP, APP, {}, 'App', 'App'],
  ];
  try {
    for (const [what, inGallery, applied, fromAuthor, wantGallery, wantApplied] of cases) {
      await saveLibrary(admin, { snapshots: [ember('1.0.0', inGallery)] });
      await saveTheme(admin, inUse(markerTheme('instance', { canvasEnabled: true, canvasScript: script('1.0.0'), ...applied })));
      const page = await openWatchedDesigner(admin, '', (p) => p.context().route(/raw\.githubusercontent\.com/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ember('1.1.0', fromAuthor)) })));
      await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
      await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
      if (!/Canvas FX animation script/.test(await page.innerText('#update-canvas-warning'))) throw new Error(`${what}: no word about the changed script`);
      if (/Auth pages/i.test(await page.$eval('#update-diff-panel', (panel) => panel.textContent))) throw new Error(`${what}: the changes list a place that stays`);
      await page.click('#update-confirm-btn');
      const got = async () => {
        const theme = (await savedLibrary(admin)).snapshots[0], live = await savedState(admin);
        const wrong = MODES.filter((m) => theme[m].canvasScript !== script('1.1.0') || live[m].canvasScript !== script('1.1.0'));
        return `${wrong.length ? `not updated: ${wrong}` : 'updated'}, gallery ${[...new Set(MODES.map((m) => where(theme[m])))]}, applied ${[...new Set(MODES.map((m) => where(live[m])))]}`;
      };
      await waitFor(`${what}: the update without another question`, async () => {
        const asked = await page.evaluate(() => { const el = document.getElementById('ask-modal'); return el.style.display === 'flex' ? el.innerText : ''; });
        if (asked) throw new Error(`${what}: the update asked ${asked}`);
        return (await got()) === `updated, gallery ${wantGallery}, applied ${wantApplied}` || got();
      });
      expectNoErrors(page);
      await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
  }
});

// ── Where a theme comes from decides where its animation starts ──

const PLACES = { App: { canvasShowAuth: false, canvasAuthOnly: false }, 'App + sign-in': { canvasShowAuth: true, canvasAuthOnly: false }, 'Sign-in only': { canvasShowAuth: true, canvasAuthOnly: true } };
const placeOf = (theme) => [...new Set(MODES.map((m) => theme[m].canvasShowAuth ? (theme[m].canvasAuthOnly ? 'Sign-in only' : 'App + sign-in') : theme[m].canvasAuthOnly ? 'nowhere' : 'App'))].join(' or ');
const animated = (name, flags = {}) => themeFile(name, { canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${name} */ };`, ...flags });
const galleryBackup = (...themes) => ({ isLibraryBackup: true, themes });
const asFile = (theme, name = 'theme.json') => ({ name, text: JSON.stringify(theme) });
const dropFiles = (page, files) => page.evaluate((all) => {
  const data = new DataTransfer();
  for (const { name, text } of all) data.items.add(new File([text], name, { type: 'application/json' }));
  window.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
}, files);
const NOW_APP = /Animations run in the app only, not on the sign-in page/;
const SIGN_IN_PAGE = /sign-in page/;

// Brings themes in, says no to applying one, and gives what the question and the
// notice said
async function broughtIn(page, what, bring) {
  let asked = '', said = '';
  await page.evaluate(() => { document.getElementById('action-toast').innerText = ''; });
  await bring();
  await waitFor(`${what} imported`, async () => {
    const now = await page.evaluate(() => {
      const modal = document.getElementById('ask-modal');
      return { ask: modal.style.display === 'flex' ? modal.innerText : '', toast: document.getElementById('action-toast').innerText, problem: document.getElementById('import-url-status').textContent };
    });
    if (now.ask) {
      asked = now.ask;
      await answerNo(page);
      await showsDialog(page, '#ask-modal', 'hidden');
      return 'asked';
    }
    said = now.toast;
    return /^(Imported|Already)/.test(said) || said || now.problem || 'no notice';
  });
  return { asked, said };
}

const savedPlaces = async (admin) => Object.fromEntries(((await savedLibrary(admin)).snapshots || []).map((theme) => [theme.name, placeOf(theme)]));
const expectPlaces = (admin, want) => waitFor('the places in the saved gallery', async () => {
  const got = await savedPlaces(admin), wrong = Object.keys(want).filter((name) => got[name] !== want[name]);
  return !wrong.length || wrong.map((name) => `${name}: ${got[name] || 'not there'}, not ${want[name]}`).join('; ');
});

test('a theme from a file, the clipboard, a link or anybody\'s address comes in with its animation in the app only, and the notice says so', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    const files = {}, want = {};
    await serveFiles(page, files);
    const pasted = async (theme) => {
      await pasteText(page, JSON.stringify(theme));
      await showsDialog(page, '#import-clipboard-modal');
      await page.click('#clipboard-import-noapply-btn');
    };
    const loaded = (theme, name) => { files[name + '.json'] = JSON.stringify(theme); return importAddress(page, `https://example.test/${name}.json`); };
    const linked = async (hash) => {
      await page.goto(BASE + '/health');  // or only the address after the # would change
      await page.goto(BASE + ROUTE + hash);
      await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    };
    const both = PLACES['App + sign-in'];
    const cases = [
      ['File silent', {}, (theme) => importFiles(page, THEME_FILES, [asFile(theme)])],
      ['File both', both, (theme) => importFiles(page, THEME_FILES, [asFile(theme)])],
      ['File sign-in', PLACES['Sign-in only'], (theme) => importFiles(page, THEME_FILES, [asFile(theme)])],
      ['File app', PLACES.App, (theme) => importFiles(page, THEME_FILES, [asFile(theme)]), false],
      ['File still', { ...both, canvasEnabled: false }, (theme) => importFiles(page, THEME_FILES, [asFile(theme)]), false],
      ['Dropped', both, (theme) => dropFiles(page, [asFile(theme)])],
      ['Pasted', both, pasted],
      ['Pasted backup', both, (theme) => pasted(galleryBackup(theme))],
      ['Address', both, loaded],
      ['Address backup', both, (theme, name) => loaded(galleryBackup(theme), name)],
      ['Linked address', both, async (theme, name) => {
        files[name + '.json'] = JSON.stringify(theme);
        await linked('#tdp-import=theme:' + encodeURIComponent(`https://example.test/${name}.json`));
        await page.click('#import-url-load-btn');
      }],
      ['Link', both, async (theme) => {
        await linked('#tdp-import=json:' + encodeURIComponent(Buffer.from(JSON.stringify(theme)).toString('base64url')));
        await showsDialog(page, '#import-clipboard-modal');
        await page.click('#clipboard-import-noapply-btn');
      }],
    ];
    for (const [name, flags, bring, isChanged = true] of cases) {
      const id = name.replace(/ /g, '-'), { asked, said } = await broughtIn(page, name, () => bring(animated(id, flags), id));
      if (SIGN_IN_PAGE.test(asked)) throw new Error(`${name}: the question speaks of the sign-in page: ${asked}`);
      if (NOW_APP.test(said) !== isChanged) throw new Error(`${name}: the notice says: ${said}`);
      want[id] = 'App';
    }
    await expectPlaces(admin, want);
  });
});

test('a theme that this project has published comes in as it is, and one from an address that only looks like that in the app only', async ({ admin }) => {
  // One that sends everybody on, as a published file's address never does
  const other = require('http').createServer((req, res) => res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }).end(JSON.stringify(animated('Sent on', PLACES['App + sign-in']))));
  await new Promise((r) => other.listen(0, '127.0.0.1', r));
  const REPO = 'silentoplayz/theme-designer-pro-presets', HOST = 'https://raw.githubusercontent.com/', COMMIT = '3e8c8c0a11b2c3d4e5f60718293a4b5c6d7e8f90';
  const published = [
    `${HOST}${REPO}/main/themes/ember.json`, `${HOST}${REPO}/refs/heads/main/themes/ember.json`, `${HOST}${REPO}/main/themes/ember.json?again=1`,
    `https://github.com/${REPO}/blob/main/themes/ember.json`, `https://github.com/${REPO}/raw/refs/heads/main/themes/ember.json`, `${HOST}${REPO}/main/bundles/themes-all.json`,
  ];
  const others = [
    // Somebody else's
    `${HOST}somebody/theme-designer-pro-presets/main/themes/ember.json`, `${HOST}silentoplayz2/theme-designer-pro-presets/main/themes/ember.json`,
    `${HOST}silentoplayz/theme-designer-pro-presets-2/main/themes/ember.json`, `${HOST}x/${REPO}/main/themes/ember.json`,
    `https://github.com/somebody/theme-designer-pro-presets/blob/main/themes/ember.json`,
    // Another host
    `https://example.test/${REPO}/main/themes/ember.json`, `https://raw.githubusercontent.com.example.test/${REPO}/main/themes/ember.json`,
    `https://raw-githubusercontent.com/${REPO}/main/themes/ember.json`, `https://raw.githubusercontent.com:8443/${REPO}/main/themes/ember.json`,
    `https://example.test/ember.json?${HOST}${REPO}/main/themes/ember.json`, `https://example.test/ember.json#${HOST}${REPO}/main/themes/ember.json`,
    // GitHub shows a commit of any fork, and a pull request's, under the original's address
    `${HOST}${REPO}/${COMMIT}/themes/ember.json`, `https://github.com/${REPO}/blob/${COMMIT}/themes/ember.json`, `${HOST}${REPO}/refs/pull/12/head/themes/ember.json`,
    `${HOST}${REPO}/main/../${COMMIT}/themes/ember.json`, `${HOST}${REPO}/main/..%2F${COMMIT}%2Fthemes%2Fember.json`,
    // Another branch, and what isn't a published theme
    `${HOST}${REPO}/dev/themes/ember.json`, `${HOST}${REPO}/main2/themes/ember.json`, `${HOST}${REPO}/refs/heads/main2/themes/ember.json`, `${HOST}${REPO}/refs/tags/main/themes/ember.json`,
    `${HOST}${REPO}/main/tests/theme-format/ember.json`, `${HOST}${REPO}/main/themes/more/ember.json`,
  ];
  try {
    await inDesigner(admin, {}, async (page) => {
      const want = {};
      let name, asks = 0;
      await page.route((url) => /^https:$/.test(url.protocol) && !/^fonts\./.test(url.hostname), (route) => {
        if (name === 'Sent on') return route.fulfill({ status: 302, headers: { Location: `http://127.0.0.1:${other.address().port}/ember.json`, 'Access-Control-Allow-Origin': '*' } });
        asks++;
        const theme = animated(name, PLACES['App + sign-in']);
        return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(/themes-all/.test(route.request().url()) ? galleryBackup(theme) : theme) });
      });
      for (const [index, address] of [...published, ...others].entries()) {
        const isOurs = index < published.length;
        name = `Theme ${index}`;
        const { asked, said } = await broughtIn(page, address, () => importAddress(page, address));
        if (SIGN_IN_PAGE.test(asked) !== isOurs) throw new Error(`${address}: the question says: ${asked}`);
        if (NOW_APP.test(said) === isOurs) throw new Error(`${address}: the notice says: ${said}`);
        want[name] = isOurs ? 'App + sign-in' : 'App';
      }
      if (asks !== published.length + others.length) throw new Error(`${asks} addresses were asked for`);
      name = 'Sent on';
      const { asked, said } = await broughtIn(page, 'a published address that sends the request on', () => importAddress(page, published[0]));
      if (SIGN_IN_PAGE.test(asked) || !NOW_APP.test(said)) throw new Error(`sent on: ${asked} | ${said}`);
      await expectPlaces(admin, { ...want, 'Sent on': 'App' });
    });
  } finally {
    other.close();
  }
});

test('a gallery backup from disk comes in exactly as it was saved, and the question and the notice say what runs on the sign-in page', async ({ admin, user }) => {
  const both = PLACES['App + sign-in'], only = PLACES['Sign-in only'], app = PLACES.App;
  await inDesigner(admin, {}, async (page) => {
    const picked = (...files) => broughtIn(page, 'the backup', () => importFiles(page, THEME_FILES, files.map((theme, i) => asFile(theme, `file-${i}.json`))));
    const expect = (what, { asked, said }, question, notice) => {
      if (question ? !question.test(asked) : SIGN_IN_PAGE.test(asked)) throw new Error(`${what} asked: ${asked || 'nothing'}`);
      if (notice ? !notice.test(said) : SIGN_IN_PAGE.test(said)) throw new Error(`${what} says: ${said}`);
    };
    expect('one that runs there first', await picked(galleryBackup(animated('A', both), animated('B', app), animated('C', only), animated('D'))), /It also runs on the sign-in page/, /\| 3 animations run on the sign-in page too\.$/);
    expect('one that runs there behind another', await picked(galleryBackup(animated('E', app), animated('F', both))), /Another theme of this import runs its script on the sign-in page too/, /\| 1 animation runs on the sign-in page too\.$/);
    expect('one that runs there behind a theme without a script', await picked(galleryBackup(themeFile('G'), animated('H', both))), null, /\| 1 animation runs on the sign-in page too\.$/);
    expect('one with none there', await picked(galleryBackup(animated('I', app), themeFile('J', { ...both, canvasEnabled: false }))), null, null);
    await page.evaluate(() => { document.getElementById('action-toast').innerText = ''; });
    // Together with a theme file, each goes by its own rule
    const { said } = await broughtIn(page, 'a backup beside a theme file', () => dropFiles(page, [asFile(galleryBackup(animated('K', both)), 'backup.json'), asFile(animated('L', both), 'alone.json')]));
    if (!/1 animation runs on the sign-in page too\./.test(said) || !NOW_APP.test(said)) throw new Error('a backup beside a theme file says: ' + said);
    await expectPlaces(admin, { A: 'App + sign-in', B: 'App', C: 'Sign-in only', D: 'App + sign-in', E: 'App', F: 'App + sign-in', G: 'App + sign-in', H: 'App + sign-in', I: 'App', J: 'App + sign-in', K: 'App + sign-in', L: 'App' });

    // A theme that is there already, but for the place, is no new one, and keeps its place. A backup brings it back
    const known = await picked(animated('A', app));
    if (!/^Already in library/.test(known.said) || SIGN_IN_PAGE.test(known.said)) throw new Error('the same theme in another place says: ' + known.said);
    await pasteText(page, JSON.stringify(animated('B', both)));
    await expectToast(page, /^Theme already exists/);
    const count = async () => ((await savedLibrary(admin)).snapshots || []).filter(({ name }) => name === 'B').map(placeOf).join(', ');
    if (await count() !== 'App') throw new Error('after a paste the gallery has B in: ' + await count());
    await picked(galleryBackup(animated('B', both)));
    await waitFor('both of a backup', async () => (await count()) === 'App + sign-in, App' || count());
  });

  // Where no animation gets to the sign-in page: a personal theme, and an instance without themes there
  const without = async (what, token, query, read, want) => {
    const page = await openWatchedDesigner(token, query);
    for (const [name, theme] of [['Alone', animated('Alone', both)], ['Saved', galleryBackup(animated('Saved', both))]]) {
      const { asked, said } = await broughtIn(page, `${what}: ${name}`, () => importFiles(page, THEME_FILES, [asFile(theme)]));
      if (SIGN_IN_PAGE.test(asked) || !/Canvas FX script/.test(asked) || SIGN_IN_PAGE.test(said)) throw new Error(`${what}, ${name}: ${asked} | ${said}`);
    }
    await waitFor(`${what}: the saved gallery`, async () => {
      const got = ((await read()).snapshots || []).map((theme) => `${theme.name} ${placeOf(theme)}`).join();
      return got === want || got;
    });
    expectNoErrors(page);
    await page.context().close();
  };
  try {
    await without('a personal designer', user, '?scope=me', async () => (await api('GET', ROUTE + '/me/library.json', undefined, user)).json || {}, 'Saved App + sign-in,Alone App + sign-in');
    await setValves(admin, { enable_auth_page_theming: false });
    await without('a designer without sign-in theming', admin, '', () => savedLibrary(admin), 'Saved App + sign-in,Alone App');
  } finally {
    await setValves(admin, {});
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('Community Themes installs what this project has published as it is, alone and with Install All, and a theme from another address in the app only', async ({ admin }) => {
  const names = ['Alone', 'Together', 'Elsewhere'], both = PLACES['App + sign-in'];
  const address = (name) => name === 'Elsewhere' ? themeUrl(name) : `${RAW}themes/${name.toLowerCase()}.json`;
  const file = (name) => shelfTheme(name, { updateUrl: address(name) }, { canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${name} */ };`, ...both });
  const files = {
    [CATALOG]: { themes: names.map((name) => ({ name, version: '1.0.0', author: 'Someone', importUrl: address(name) })) },
    [MANIFEST]: { manifestVersion: '1', themes: {} },
    [BUNDLE]: galleryBackup(file('Together')),
    ...Object.fromEntries(names.map((name) => [address(name), file(name)])),
  };
  let page;
  try {
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [] });
    page = await openGallery(admin, files);
    for (const [name, notice] of [['Alone', /Installed "Alone"\. Click it/], ['Elsewhere', /Installed "Elsewhere"\. Click it in your gallery to apply it \| Animations run in the app only, not on the sign-in page/]]) {
      await page.click(`.community-card:has-text("${name}") .community-install-btn`);
      await expectToast(page, notice);
    }
    await page.click('#community-install-all-btn');
    await page.waitForSelector('#install-all-confirm-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#confirm-install-all-btn');
    await expectToast(page, /Installed 1 theme$/);
    await expectPlaces(admin, { Alone: 'App + sign-in', Together: 'App + sign-in', Elsewhere: 'App' });
    expectNoErrors(page);
  } finally {
    if (page) await page.context().close();
    await resetGallery(admin);
  }
});

const CANVAS_THERE = /also runs? on the sign-in page, where a hostile script could read passwords/;

// Whether a signed-out visitor's sign-in page runs the instance theme's animation
async function runsSignedOut() {
  const page = await openPage();
  try {
    await page.goto(BASE + '/auth');
    await loaderReady(page);
    await settle(1500);
    return Boolean(await page.$('#owui-theme-canvas-bg'));
  } finally {
    await page.context().close();
  }
}

test('a theme\'s first animation out of an update goes where the other modes have theirs, or comes in as from an import, and the question names the sign-in page when it runs there', async ({ admin }) => {
  const OURS = `${RAW}themes/ember.json`, THEIRS = themeUrl('ember'), both = PLACES['App + sign-in'], app = PLACES.App;
  const script = (n) => ({ canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${n} */ };` });
  const none = { canvasEnabled: false, canvasScript: '' };
  // The same in every mode, but for what `dark` says
  const ember = (version, updateUrl, mode, dark = {}) => {
    const theme = shelfTheme('Ember', { version, updateUrl }, mode);
    return { ...theme, dark: { ...theme.dark, ...dark } };
  };
  const inUse = (theme) => ({ css: markerTheme('Ember').css, state: JSON.stringify({ ...Object.fromEntries(MODES.map((m) => [m, theme[m]])), _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 0 }])) }) });
  // what, its address, [the gallery's modes, its Dark], the author's modes, where both run then, whether the question names the page, whether the notice says App.
  // `applied`: the applied theme's modes where they differ, and where those run then
  const cases = [
    ['somebody\'s first one', THEIRS, [{ ...none, ...both }], both, 'App', false, true, { signedOut: false }],
    ['this project\'s first one', OURS, [{ ...none, ...both }], both, 'App + sign-in', true, false, { signedOut: true }],
    ['this project\'s first one, published for the app', OURS, [{ ...none, ...both }], app, 'App', false, false],
    ['this project\'s first one in a theme that is on App', OURS, [{ ...none, ...app }], both, 'App', false, true],
    ['one that was switched off', THEIRS, [{ ...script('old'), ...both, canvasEnabled: false }], both, 'App', false, true],
    ['the first one of three modes, with Dark\'s on both', THEIRS, [{ ...none, ...both }, { ...script('old'), ...both }], both, 'App + sign-in', true, false],
    ['the first one of three modes, with Dark\'s in the app', OURS, [{ ...none, ...both }, { ...script('old'), ...app }], both, 'App', false, false],
    ['another one, applied on both and in the gallery on App', THEIRS, [{ ...script('old'), ...app }], both, 'App', true, false, { applied: { ...script('old'), ...both }, runs: 'App + sign-in' }],
    ['another one, applied on App and in the gallery on both', THEIRS, [{ ...script('old'), ...both }], both, 'App + sign-in', true, false, { applied: { ...script('old'), ...app }, runs: 'App' }],
  ];
  try {
    for (const [what, address, [mode, dark], author, want, isNamed, isMoved, { applied, runs = want, signedOut } = {}] of cases) {
      await saveLibrary(admin, { snapshots: [ember('1.0.0', address, mode, dark)] });
      await saveTheme(admin, inUse(ember('1.0.0', address, applied || mode, dark)));
      const page = await openGallery(admin, { [address]: ember('2.0.0', address, { ...script('new'), ...author }) }, { community: false });
      await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
      await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
      const warning = await page.innerText('#update-canvas-warning');
      if (!/Canvas FX animation script/.test(warning) || CANVAS_THERE.test(warning) !== isNamed) throw new Error(`${what}: the warning says: ${warning}`);
      await page.click('#update-confirm-btn');
      await waitFor(`${what}: the notice`, async () => /^Updated "Ember"/.test(await actionToast(page)) || actionToast(page));
      if (NOW_APP.test(await actionToast(page)) !== isMoved) throw new Error(`${what}: the notice says: ${await actionToast(page)}`);
      const got = async () => {
        const theme = (await savedLibrary(admin)).snapshots[0], live = await savedState(admin);
        const old = MODES.filter((m) => ![theme, live].every((one) => one[m].canvasScript === script('new').canvasScript));
        return `${old.length ? `not updated: ${old}` : 'updated'}, gallery ${placeOf(theme)}, applied ${placeOf(live)}`;
      };
      await waitFor(`${what}: the update`, async () => (await got()) === `updated, gallery ${want}, applied ${runs}` || got());
      expectNoErrors(page);
      await page.context().close();
      if (signedOut !== undefined && await runsSignedOut() !== signedOut) throw new Error(`${what}: the sign-in page ${signedOut ? 'runs nothing' : 'runs it'}`);
    }
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('an update of a theme that was applied without some of its parts puts no script on the sign-in page unasked, whichever answer it gets', async ({ admin }) => {
  const both = PLACES['App + sign-in'], url = `${RAW}themes/ember.json`, script = (n) => ({ canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${n} */ };` });
  const ember = (version, mode) => shelfTheme('Ember', { version, updateUrl: url }, mode);
  const inUse = (mode) => ({ css: markerTheme('Ember').css, state: JSON.stringify({ ...Object.fromEntries(MODES.map((m) => [m, ember('1.0.0', mode)[m]])), _activeThemeRef: Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 0 }])) }) });
  const none = { canvasEnabled: false, canvasScript: '' };
  const cases = [
    // The palette was kept off the sign-in page by hand. The first script's place is no part of that answer
    ['a first script, sign-in choices kept', { ...none, ...both }, { ...none, ...both, themeShowAuth: false }, { ...script('new'), ...PLACES.App, gradientShowAuth: false, themeShowAuth: true }, false, false, 'new, App, palette off'],
    ['a first script, sign-in choices given up', { ...none, ...both }, { ...none, ...both, themeShowAuth: false }, { ...script('new'), ...PLACES.App, gradientShowAuth: false, themeShowAuth: true }, true, false, 'new, App, palette on'],
    // Applied without its animation, which the gallery has on both
    ['a script that was left out, and stays out', { ...script('old'), ...both }, { ...none, ...both }, { ...script('new'), ...both }, false, true, 'none, App + sign-in, palette on'],
    // Its author has that choice the same way by now, so only the script's place would change
    ['a first script, and nothing to ask about', { ...none, ...both }, { ...none, ...both, themeShowAuth: false }, { ...script('new'), ...PLACES.App, themeShowAuth: false }, null, false, 'new, App, palette off'],
    ['a script that was left out, and comes in', { ...script('old'), ...both }, { ...none, ...both }, { ...script('new'), ...both }, true, true, 'new, App + sign-in, palette on'],
  ];
  try {
    for (const [what, inGallery, applied, author, isYes, isNamed, want] of cases) {
      await saveLibrary(admin, { snapshots: [ember('1.0.0', inGallery)] });
      await saveTheme(admin, inUse(applied));
      const page = await openGallery(admin, { [url]: ember('2.0.0', author) }, { community: false });
      await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
      await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
      await page.click('#update-confirm-btn');
      if (isYes === null) await waitFor(`${what}: the notice`, async () => /^Updated "Ember"/.test(await actionToast(page)) || ((await page.isVisible('#ask-modal')) ? page.innerText('#ask-modal') : actionToast(page)));
      else await showsDialog(page, '#ask-modal');
      const asked = isYes === null ? 'left' : await page.innerText('#ask-modal');
      if (!/left/i.test(asked) || CANVAS_THERE.test(asked) !== isNamed) throw new Error(`${what}: asked ${asked}`);
      if (isYes) await page.click('#ask-modal-confirm-btn');
      else if (isYes === false) await page.locator('#ask-modal').getByRole('button', { name: 'Keep as they are' }).click();
      const got = async () => {
        const live = await savedState(admin), text = live.dark.canvasEnabled ? /\* (\w+) \*/.exec(live.dark.canvasScript)?.[1] : 'none';
        return `${text}, ${placeOf(live)}, palette ${live.dark.themeShowAuth ? 'on' : 'off'}`;
      };
      await waitFor(`${what}: the applied theme`, async () => (await got()) === want || got());
      await waitFor(`${what}: the gallery`, async () => (await savedLibrary(admin)).snapshots[0].version === '2.0.0' || 'not updated');
      expectNoErrors(page);
      await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('Check for Updates, Update All and Community Themes say when a script would run on the sign-in page, and a first one of somebody\'s comes in for the app only', async ({ admin, user }) => {
  const both = PLACES['App + sign-in'], script = (n) => ({ canvasEnabled: true, canvasScript: `self.onmessage = function () { /* ${n} */ };` }), none = { canvasEnabled: false, canvasScript: '', ...both };
  const address = { Ours: `${RAW}themes/ours.json`, Listed: `${RAW}themes/listed.json`, Theirs: themeUrl('Theirs'), Quiet: themeUrl('Quiet') };
  const shelf = (name, version, mode) => shelfTheme(name, { version, updateUrl: address[name] }, mode);
  const newer = (name, mode = { ...script(name), ...both }) => shelf(name, '2.0.0', mode);
  const listed = (names) => ({ [MANIFEST]: { manifestVersion: '1', themes: Object.fromEntries(names.map((n) => [n, { name: n, version: '2.0.0', updateUrl: address[n] }])) } });
  const run = async (installed, files, work, theme = markerTheme('instance')) => {
    await saveTheme(admin, theme);
    await saveLibrary(admin, { snapshots: installed });
    const page = await openGallery(admin, files, { community: Boolean(files[CATALOG]) });
    try { await work(page); expectNoErrors(page); } finally { await page.context().close(); }
  };
  const results = async (page) => {
    await page.click('#check-updates-btn');
    await page.waitForSelector('#update-results-modal', { state: 'visible', timeout: WAIT_MS });
    return page.innerText('#update-results-list');
  };
  const askedByAll = async (page) => {
    await page.click('#update-all-btn');
    await showsDialog(page, '#ask-modal');
    return page.innerText('#ask-modal');
  };
  const expect = (what, said, ...wanted) => { for (const [pattern, isThere] of wanted) if (pattern.test(said) !== isThere) throw new Error(`${what} says: ${said}`); };
  try {
    // One of two comes in on both, and what somebody else serves in the app only
    await run([shelf('Ours', '1.0.0', none), shelf('Theirs', '1.0.0', none)], { [address.Ours]: newer('Ours'), [address.Theirs]: newer('Theirs') }, async (page) => {
      expect('Check for Updates', await results(page), [/2 of these updates add or change a Canvas FX script/, true], [/1 of them also runs on the sign-in page, where a hostile script/, true]);
      expect('Update All', await askedByAll(page), [/Some of the scripts also run on the sign-in page/, true]);
      await page.click('#ask-modal-confirm-btn');
      await expectToast(page, /^Updated 2 theme\(s\)! \| Animations run in the app only/);
      await expectPlaces(admin, { Ours: 'App + sign-in', Theirs: 'App' });
    });
    // None gets there, so nothing speaks of it
    await run([shelf('Quiet', '1.0.0', { ...script('old'), ...PLACES.App }), shelf('Theirs', '1.0.0', none)], { [address.Quiet]: newer('Quiet'), [address.Theirs]: newer('Theirs') }, async (page) => {
      expect('Check for Updates without one', await results(page), [/2 of these updates add or change a Canvas FX script/, true], [SIGN_IN_PAGE, false]);
      expect('Update All without one', await askedByAll(page), [SIGN_IN_PAGE, false]);
      await answerNo(page);
      // A row of its own asks again, once the theme is there
      await page.locator('#update-results-list .update-result-row', { hasText: 'Theirs' }).locator('button.btn-primary').click();
      await showsDialog(page, '#ask-modal');
      expect('a row', await page.innerText('#ask-modal'), [/Canvas FX script/, true], [SIGN_IN_PAGE, false]);
      await page.click('#ask-modal-confirm-btn');
      await expectToast(page, /^Updated "Theirs" to v2\.0\.0! \| Animations run in the app only/);
      await expectPlaces(admin, { Quiet: 'App', Theirs: 'App' });
    });
    // Only its version is known yet: it may, where the theme isn't on App
    await run([shelf('Listed', '1.0.0', none), shelf('Ours', '1.0.0', none)], { ...listed(['Listed', 'Ours']), [address.Listed]: newer('Listed'), [address.Ours]: newer('Ours') }, async (page) => {
      expect('Check for Updates before the download', await results(page), [/2 updates have not been downloaded yet, so they may also add a Canvas FX script, on the sign-in page too/, true]);
      expect('Update All before the download', await askedByAll(page), [/Some of the scripts may also run on the sign-in page/, true]);
      await answerNo(page);
      await page.locator('#update-results-list .update-result-row', { hasText: 'Listed' }).locator('button.btn-primary').click();
      await showsDialog(page, '#ask-modal');
      expect('a row after its download', await page.innerText('#ask-modal'), [/The script also runs on the sign-in page, where a hostile script could read passwords/, true]);
      await page.click('#ask-modal-confirm-btn');
      await expectPlaces(admin, { Listed: 'App + sign-in' });
    });
    await run([shelf('Listed', '1.0.0', { ...none, ...PLACES.App })], listed(['Listed']), async (page) => {
      expect('Check for Updates of one on App', await results(page), [/may also add a Canvas FX script\./, true], [SIGN_IN_PAGE, false]);
    });
    // New CSS only: the theme's script stays the same, and the applied theme has one of the admin's own
    const own = JSON.parse(markerTheme('Theirs', { ...script('own'), ...both }).state), refs = Object.fromEntries(MODES.map((m) => [m, { type: 'snapshot', id: 0 }]));
    await run([shelf('Theirs', '1.0.0', { ...script('old'), ...PLACES.App })], { [address.Theirs]: newer('Theirs', { ...script('old'), ...both, customCssEnabled: true, customCSS: 'a { color: red }' }) }, async (page) => {
      await results(page);
      await page.locator('#update-results-list .update-result-row', { hasText: 'Theirs' }).locator('button.btn-primary').click();
      await showsDialog(page, '#ask-modal');
      expect('an update of the CSS alone', await page.innerText('#ask-modal'), [/changes custom CSS/, true], [/script/i, false], [SIGN_IN_PAGE, false]);
      await answerNo(page);
    }, { css: markerTheme('Theirs').css, state: JSON.stringify({ ...own, _activeThemeRef: refs }) });
    // The Update button of Community Themes
    const catalog = { [CATALOG]: { themes: ['Ours', 'Theirs'].map((name) => ({ name, version: '2.0.0', importUrl: address[name] })) }, ...listed(['Ours', 'Theirs']) };
    await run([shelf('Ours', '1.0.0', none), shelf('Theirs', '1.0.0', none)], { ...catalog, [address.Ours]: newer('Ours'), [address.Theirs]: newer('Theirs') }, async (page) => {
      for (const [name, isThere] of [['Ours', true], ['Theirs', false]]) {
        await page.click(`.community-card:has-text("${name}") .community-install-btn`);
        await showsDialog(page, '#ask-modal');
        expect(`Community Themes for ${name}`, await page.innerText('#ask-modal'), [/Canvas FX script/, true], [SIGN_IN_PAGE, isThere]);
        await page.click('#ask-modal-confirm-btn');
        await expectToast(page, isThere ? /Updated "Ours" to v2\.0\.0$/ : /Updated "Theirs" to v2\.0\.0 \| Animations run in the app only/);
      }
      await expectPlaces(admin, { Ours: 'App + sign-in', Theirs: 'App' });
    });
    // Nothing of a personal theme runs there, so its author's choice stays, without a word
    const theirs = shelf('Theirs', '1.0.0', none), { css, state } = markerTheme('mine');
    const saved = await api('POST', ROUTE + '/me', { css, state, library: JSON.stringify({ snapshots: [theirs] }) }, user);
    if (saved.status !== 200) throw new Error('Could not save a personal gallery: ' + JSON.stringify(saved.json));
    const page = await openWatchedDesigner(user, '?scope=me', (p) => p.context().route(/themes\.example\.test/, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(newer('Theirs')) })));
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    expect('a personal update', await page.innerText('#update-canvas-warning'), [/Canvas FX animation script/, true], [SIGN_IN_PAGE, false]);
    await page.click('#update-confirm-btn');
    await expectToast(page, /^Updated "Theirs" to v2\.0\.0!$/);
    await waitFor('the personal gallery', async () => {
      const [theme] = ((await api('GET', ROUTE + '/me/library.json', undefined, user)).json || {}).snapshots || [];
      return (theme.version === '2.0.0' && placeOf(theme) === 'App + sign-in') || `${theme.version} ${placeOf(theme)}`;
    });
    expectNoErrors(page);
    await page.context().close();
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

// CSS colors as this page's browser paints them
const paint = (page, colors) => page.evaluate((all) => {
  const probe = document.body.appendChild(document.createElement('i')), canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), brush = canvas.getContext('2d', { willReadFrequently: true });
  const painted = all.map((color) => {
    probe.style.color = '';
    probe.style.color = color;
    brush.fillStyle = getComputedStyle(probe).color;
    brush.fillRect(0, 0, 1, 1);
    return [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  });
  probe.remove();
  return painted;
}, colors);

test('Manual Overrides set white and black by either name, with the palette on or off, and a person\'s own Theme Colors win over every color they set', async ({ admin }) => {
  await removePersonalTheme(admin);
  // White by its old name and black by its new one in Dark, the other way round in Light
  const LINES = {
    dark: '--color-white: rgb(250, 10, 20);\n--app-base-1000: rgb(10, 80, 30);\n--color-gray-900: rgb(200, 0, 200);\n--app-fg: rgb(0, 90, 200);',
    light: '--app-base-0: rgb(20, 10, 250);\n--color-black: rgb(90, 200, 10);\n--app-base-900: rgb(200, 0, 200);\n--app-bg: rgb(0, 90, 200);',
  };
  const PAGE_COLOR = { dark: 'var(--app-fg)', light: 'var(--app-bg)' }, PAGE_SET = [0, 90, 200];
  const ENDS = { dark: [[250, 10, 20], [10, 80, 30]], light: [[20, 10, 250], [90, 200, 10]] }, STEP = [200, 0, 200];
  // What Open WebUI makes of the person's colors for its white and black
  const THEIRS = { dark: { bg: '#000000', fg: '#ffee00' }, light: { bg: '#ddeeff', fg: '#330000' } };
  const THEIR_ENDS = { dark: [[255, 238, 0], [0, 0, 0]], light: [[221, 238, 255], [51, 0, 0]] };
  const isClose = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 2);
  try {
    for (const paletteEnabled of [true, false]) {
      const theme = markerTheme('instance', { h: 260, c: 60, paletteEnabled, manualOverridesEnabled: true });
      const modes = JSON.parse(theme.state);
      for (const [mode, manualOverrides] of Object.entries(LINES)) modes[mode].manualOverrides = manualOverrides;
      await saveTheme(admin, { ...theme, state: JSON.stringify(modes) });
      // The designer writes the theme's real CSS
      await (await openDesigner(admin)).context().close();
      const [plain, own] = await Promise.all([null, THEIRS].map(async (colors) => {
        const page = await openPage({ token: admin });
        if (colors) await page.context().addInitScript((all) => localStorage.setItem('themeColors', JSON.stringify(all)), colors);
        await page.goto(BASE + '/');
        await loaderReady(page);
        return page;
      }));
      // System is Light in this browser
      for (const [mode, look] of [['dark', 'dark'], ['light', 'light'], ['system', 'light']]) {
        const how = `${mode}, palette ${paletteEnabled ? 'on' : 'off'}`;
        await Promise.all([plain, own].map((page) => switchMode(page, mode)));
        // Open WebUI takes the person's colors for the other mode as a page loads
        await own.reload();
        await loaderReady(own);
        await waitFor(`${how}: the theme's white and black, and step 900 only with the palette off`, async () => {
          const [white, black, step, page] = await paint(plain, ['var(--color-base-0)', 'var(--color-base-1000)', 'var(--color-base-900)', PAGE_COLOR[look]]);
          return (isClose(white, ENDS[look][0]) && isClose(black, ENDS[look][1]) && [isClose(step, STEP), isClose(page, PAGE_SET)].every((set) => set === !paletteEnabled)) || [white, black, step, page];
        });
        await waitFor(`${how}: the person's own colors, and nothing of the theme's`, async () => {
          const [white, black, step, page] = await paint(own, ['var(--color-base-0)', 'var(--color-base-1000)', 'var(--color-base-900)', PAGE_COLOR[look]]);
          const theirs = isClose(white, THEIR_ENDS[look][0]) && isClose(black, THEIR_ENDS[look][1]) && isClose(page, THEIR_ENDS[look][0]);
          return (theirs && !isClose(step, STEP)) || [white, black, step, page];
        });
      }
      for (const page of [plain, own]) await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('the contrast report rates the colors that pages get, with Manual Overrides on the palette\'s steps and the palette on or off', async ({ admin }) => {
  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950];
  // Every step another color, half of them by their old name
  const manualOverrides = STEPS.map((step, i) => `${i % 2 ? '--color-gray-' : '--app-base-'}${step}: rgb(${20 * i}, ${220 - 15 * i}, ${90 + 10 * i});`).join('\n');
  const isClose = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 2);
  try {
    for (const paletteEnabled of [true, false]) {
      await saveLibrary(admin, { snapshots: [] });
      await saveTheme(admin, markerTheme('instance', { h: 200, c: 20, paletteEnabled, manualOverridesEnabled: true, manualOverrides }));
      // The designer writes the CSS that pages get, from the state it opens with
      const page = await openWatchedDesigner(admin);
      await page.click('.tab[data-tab="lch"]');
      await page.evaluate(() => { const s = document.getElementById('sl-c'); s.value = '21'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
      await waitFor('the save', async () => (await savedState(admin)).dark.c === 21 || (await savedState(admin)).dark.c);
      const app = await openPage({ token: admin });
      await app.goto(BASE + '/');
      await loaderReady(app);
      for (const mode of ['system', 'dark', 'light']) {
        const how = `${mode}, palette ${paletteEnabled ? 'on' : 'off'}`;
        await page.click(`.mode-btn[data-mode="${mode}"]`);
        await page.waitForSelector(`.mode-btn.active[data-mode="${mode}"]`, { timeout: WAIT_MS });
        await switchMode(app, mode);
        const rows = await page.$$eval('#contrast-report .contrast-row', (all) => all.map((row) => {
          const { color, backgroundColor } = row.querySelector('.contrast-swatch').style;
          return { steps: row.querySelector('.contrast-steps').textContent.split(' on '), text: color, background: backgroundColor };
        }));
        if (rows.length !== 4) throw new Error(`${how}: ${rows.length} pairs`);
        let last;
        await waitFor(`${how}: the report's colors are those of a page`, async () => {
          for (const { steps, text, background } of rows) {
            const rated = await paint(page, [text, background]), sent = await paint(app, steps.map((step) => `var(--color-base-${step})`));
            last = `${steps.join(' on ')} is rated as ${rated.join(' on ')}, and pages get ${sent.join(' on ')}`;
            if (!isClose(rated[0], sent[0]) || !isClose(rated[1], sent[1])) return last;
          }
          return true;
        });
        const note = await page.innerText('#contrast-report .contrast-note');
        if (paletteEnabled ? !/12 lines of the Manual Variable Overrides set steps of this palette\. They do nothing while the palette is on/.test(note) : !/12 values above come from Manual Variable Overrides/.test(note)) throw new Error(`${how}: the note says: ${note}`);
      }
      expectNoErrors(page);
      await app.context().close();
      await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a personal save that is refused is held like one that failed, says why, and a reload offers it again, but not to someone else', async ({ admin, user }) => {
  try {
    await saveTheme(user, markerTheme('mine'), true);
    const page = await designerWithSaves(user, true);
    await failOneSave(page, 413);
    await page.waitForSelector('#tdp-held-save', { timeout: WAIT_MS });
    const bar = await page.innerText('#tdp-held-save');
    if (!/refused your last change: refused for the test\. It is kept in this browser tab/.test(bar)) throw new Error('the bar says: ' + bar);
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.reload();
    await page.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#ask-modal-confirm-btn');
    await waitFor('the change the tab kept', async () => (await savedPersonalState(user)).dark.customCssEnabled === true || 'not saved');

    // The sign-in ended, and someone else signs in here
    await failOneSave(page, 401);
    await page.waitForSelector('#tdp-held-save', { timeout: WAIT_MS });
    await saveTheme(admin, markerTheme('theirs'), true);
    const context = page.context();
    await context.clearCookies();
    await context.addCookies([{ name: 'token', value: admin, url: BASE }]);
    if (COOKIE_SESSIONS) await signInBrowser(context, ACCOUNTS.get(admin));
    else await page.evaluate((t) => localStorage.setItem('token', t), admin);
    await page.reload();
    await page.waitForSelector('#sl-h', { state: 'attached', timeout: WAIT_MS });
    await settle(1500);  // a question comes as the designer opens
    if (await page.isVisible('#ask-modal')) throw new Error('someone else was asked: ' + await page.innerText('#ask-modal'));
    if ((await savedPersonalState(admin)).dark.customCssEnabled !== false) throw new Error('someone else got the change');
  } finally {
    await leaveUserClean(admin);
    await leaveUserClean(user);
  }
});

test('a designer whose first save is refused says so and stays out of Draft, as nothing was changed in it', async ({ admin }) => {
  try {
    await saveTheme(admin, markerTheme('instance'));
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    let refused = 0;
    await page.route((url) => url.pathname === ROUTE, (route) => {
      if (route.request().method() !== 'POST' || !route.request().postDataJSON()?.state) return route.continue();
      refused++;
      return route.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"refused for the test"}' });
    });
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await expectToast(page, /Server refused the save: refused for the test/);
    await settle(1000);
    if (!refused || await inDraft(page)) throw new Error(refused ? 'it went into Draft' : 'no save was sent');
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('Surfaces stay in the app when the animation and the gradient show on the sign-in page only', async ({ admin }) => {
  const stops = [{ color: '#102030', position: 0 }, { color: '#304050', position: 100 }];
  const theme = (flags) => markerTheme('instance', {
    surfacesEnabled: true, surfaceSidebarOpacity: 40, canvasEnabled: true, canvasScript: LIVE_SCRIPT, gradientEnabled: true, gradientStops: stops, ...flags,
  });
  const onlyThere = { canvasShowAuth: true, canvasAuthOnly: true, gradientShowAuth: true, gradientAuthOnly: true };
  const look = (page) => page.evaluate(() => {
    const css = document.getElementById('owui-dev-live-theme')?.textContent || '';
    const alpha = /\/ ([\d.]+)\)$/.exec(getComputedStyle(document.getElementById('sidebar') || document.body).backgroundColor)?.[1];
    return { glazed: css.includes(' 40%, transparent)'), cleared: css.includes('OWUI_CLEAR_'), alpha: alpha || '1' };
  });
  const isLook = (got, want) => Object.entries(want).every(([key, value]) => got[key] === value) || got;
  try {
    await saveTheme(admin, theme(onlyThere));
    await (await openDesigner(admin)).context().close();  // which writes the theme's real CSS
    const app = await openPage({ token: admin });
    await app.context().addInitScript(() => localStorage.setItem('sidebar', 'true'));
    await app.goto(BASE + '/');
    await loaderReady(app);
    await app.waitForSelector('#sidebar:not(.h-full)', { timeout: WAIT_MS });
    await waitFor('the sidebar\'s glass, over panels that keep their fill', async () => isLook(await look(app), { glazed: true, cleared: false, alpha: '0.4' }));
    // On the sign-in page both show, so the panels make room
    const signIn = await openPage();
    await signIn.goto(BASE + '/auth');
    await loaderReady(signIn);
    await waitFor('the sign-in page', async () => isLook(await look(signIn), { glazed: true, cleared: true }));
    // A sign-in page that shows nothing of the theme has none of it
    await saveTheme(admin, theme({ themeShowAuth: false, customCssShowAuth: false, canvasShowAuth: false, gradientShowAuth: false }));
    await (await openDesigner(admin)).context().close();
    await signIn.reload();
    await loaderReady(signIn);
    await waitFor('a sign-in page without the theme', async () => isLook(await look(signIn), { glazed: false, cleared: false }));
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('the designer says what uses each accent, and its switch gives them to Open WebUI itself: links, switches, Send, what is selected and marked, and focus', async ({ admin }) => {
  const COLORS = { accent: '#ff8800', accent2: '#00aa44', accent3: '#aa00ff' }, ORANGE = 'rgb(255, 136, 0)';
  try {
    await saveTheme(admin, markerTheme('instance', { ...COLORS, customCssEnabled: true, customCSS: 'body { --mine: var(--tdp-accent-2); }' }));
    const designer = await openDesigner(admin);
    const says = () => designer.evaluate(() => [...document.querySelectorAll('.accent-use')].map((el) => el.textContent));
    await designer.click('.tab[data-tab="lch"]');
    const want = ['Not used by this theme', 'Custom CSS', 'Not used by this theme'];
    await waitFor('what uses them', async () => { const got = await says(); return got.join('|') === want.join('|') || got; });
    const app = await openPage({ token: admin });
    await app.goto(BASE + '/');
    await loaderReady(app);
    await switchMode(app, 'dark');
    await openSettings(app);
    const now = (selector, name, part) => app.evaluate(([s, n, p]) => { const el = document.querySelector(s); return el ? getComputedStyle(el, p).getPropertyValue(n) : 'nothing there'; }, [selector, name, part]);
    const TAB = '#settings-tabs-container [aria-selected="true"]', ON = 'button[role="switch"][aria-checked="true"]';
    await app.waitForSelector(ON, { timeout: WAIT_MS });
    const before = { tab: await now(TAB, 'background-color'), marked: await now('.app', 'background-color', '::selection'), on: await now(ON, 'background-color') };
    if (before.on === ORANGE) throw new Error('the accent shows without the switch');
    // For the modes one after the other, as each has its own
    for (const name of ['dark', 'light']) {
      await designer.click(`.mode-btn[data-mode="${name}"]`);
      await designer.click('.tab[data-tab="lch"]');
      await waitFor(`the designer in ${name}`, () => designer.evaluate(() => !document.getElementById('toggle-accents-in-app').checked));
      await designer.evaluate(() => document.getElementById('toggle-accents-in-app').click());
      await waitFor(`the switch saved in ${name}`, async () => { const saved = await savedState(admin); return saved[name].accentsInApp === true || saved[name].accentsInApp; });
    }
    const all = ['Links, switches, Send', 'Custom CSS · Selected items', 'Marked text, quotes, lists'];
    await waitFor('what uses them now', async () => { const got = await says(); return got.join('|') === all.join('|') || got; });
    await waitFor('a switch of Open WebUI that is on', async () => { const got = await now(ON, 'background-color'); return got === ORANGE || got; });
    const after = { tab: await now(TAB, 'background-color'), marked: await now('.app', 'background-color', '::selection') };
    for (const what of ['tab', 'marked']) if (after[what] === before[what]) throw new Error(`${what} is still ${after[what]}`);
    if (process.env.SHOTS) await app.screenshot({ path: process.env.SHOTS + '-settings.png' });
    await app.keyboard.press('Escape');
    await app.evaluate(() => { const el = document.createElement('div'); el.className = 'markdown-prose'; el.innerHTML = '<a href="/x" id="t-a">a</a><blockquote id="t-q">q</blockquote><button id="t-b">b</button><span id="t-n" class="bg-blue-500 text-white">30</span>'; document.querySelector('.app').append(el); });
    const look = async () => [await now('#t-a', 'color'), await now('#t-q', 'border-left-color'), ...(await paint(app, ['var(--color-blue-500)']))].join(' ');
    await waitFor('links, quotes and what was blue', async () => { const got = await look(); return got === `${ORANGE} rgb(170, 0, 255) 255,136,0` || got; });
    // Today in the calendar: white on an orange this light is hard to read
    await waitFor('a black number on it', async () => { const got = await now('#t-n', 'color'); return /^(oklch\(0 0 0\)|rgb\(0, 0, 0\))$/.test(got) || got; });
    // The designer measures its own accent, and keeps it
    const own = await designer.evaluate(() => { const knob = document.getElementById('draft-switch'); return [getComputedStyle(knob).backgroundColor, getComputedStyle(document.documentElement).getPropertyValue('--accent')]; });
    if (own[0] === ORANGE) throw new Error('the designer took the accent for itself');
    if (process.env.SHOTS) await designer.screenshot({ path: process.env.SHOTS + '-designer.png' });
    // Light, live, and off again
    await switchMode(app, 'light');
    await waitFor('the same in Light', async () => { const got = await look(); return got === `${ORANGE} rgb(170, 0, 255) 255,136,0` || got; });
    await designer.evaluate(() => document.getElementById('toggle-accents-in-app').click());
    await waitFor('Open WebUI\'s own again in Light', async () => { const got = await now('#t-a', 'color'); return got !== ORANGE || got; });
    expectNoErrors(designer);
    expectNoErrors(app);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('an update asks before it replaces accents that were changed since, and leaves them when told to', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/ember.json';
  const ember = (version, h, accents) => ({ name: 'Ember', version, updateUrl: url, ...hued(h, { accent: '#112233', accent2: '#445566', accent3: '', ...accents }) });
  const pick = (page, key, color) => page.evaluate(([k, value]) => {
    const picker = document.querySelector(`.var-picker[data-accent="${k}"]`);
    picker.value = value;
    for (const type of ['input', 'change']) picker.dispatchEvent(new Event(type, { bubbles: true }));
  }, [key, color]);
  const colors = async (mode) => { const m = (await savedState(admin))[mode]; return [m.h, m.accent, m.accent2, m.accent3].join(' '); };
  const expectColors = (what, want) => waitFor(what, async () => { const got = { dark: await colors('dark'), light: await colors('light') }; return (got.dark === want[0] && got.light === want[1]) || got; });
  try {
    await saveLibrary(admin, { snapshots: [ember('1.0.0', 10)] });
    let update;
    const page = await openGallery(admin, { [url]: () => update });
    await applyGalleryTheme(page, 'Ember');
    await expectColors('Ember in use', ['10 #112233 #445566 ', '10 #112233 #445566 ']);
    const install = async (version) => {
      await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
      await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
      await page.click('#update-confirm-btn');
      let said = '';
      await waitFor(`the update to ${version} asked or installed`, async () => {
        said = await page.evaluate(() => { const el = document.getElementById('ask-modal'); return el.style.display === 'flex' ? el.innerText : ''; });
        return !!said || (await savedLibrary(admin)).snapshots[0].version === version || 'neither';
      });
      return said;
    };
    // Changed in Dark only, the mode on screen
    await pick(page, 'accent', '#ff8800');
    await expectColors('the accent of the user\'s own', ['10 #ff8800 #445566 ', '10 #112233 #445566 ']);

    update = ember('1.1.0', 20, { accent2: '#778899' });
    const said = await install('1.1.0');
    if (!/Accents \(Dark\)/.test(said) || /Palette|Light|Canvas FX|Gradient/.test(said)) throw new Error('it asked: ' + JSON.stringify(said));
    await page.click('#ask-modal button:has-text("Keep as they are")');
    await expectColors('the update around the accents that were kept', ['20 #ff8800 #445566 ', '20 #112233 #778899 ']);

    update = ember('1.2.0', 30, { accent2: '#778899' });
    if (!/Accents \(Dark\)/.test(await install('1.2.0'))) throw new Error('the next update didn\'t ask');
    await page.click('#ask-modal-confirm-btn');
    await expectColors('the update with its accents', ['30 #112233 #778899 ', '30 #112233 #778899 ']);

    // Nothing of the user's own is left, whatever the update does to the accents
    update = ember('1.3.0', 40, { accent: '#00ff00' });
    const again = await install('1.3.0');
    if (again) throw new Error('an update of a theme in use whole asked: ' + again);
    await expectColors('the whole update', ['40 #00ff00 #445566 ', '40 #00ff00 #445566 ']);
    expectNoErrors(page);
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('themes applied from several cards in a chat are undone one by one, also the same theme for one mode and then another, in any order', async ({ admin, user }) => {
  let read = () => savedState(admin);
  const hues = async () => { const state = await read(); return ['dark', 'light'].map((mode) => state[mode].h).join(' '); };
  const expectHues = async (what, want) => { const got = await hues(); if (got !== want) throw new Error(`${what}: Dark and Light have ${got}, not ${want}`); };
  const press = async (card, action, what) => {
    const { status } = await card(action);
    if (status !== { apply: 'applied', undo: 'undone' }[action]) throw new Error(`${action} of ${what} answered ${status}`);
  };
  try {
    await saveTheme(admin, markerTheme('instance', { h: 100 }));
    const page = await openPage({ token: admin });
    await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
    await page.goto(BASE + '/health');
    const card = (theme, mode) => chatCard(admin, page, theme, { mode });
    const [first, second] = [await card(chatTheme('First', 10)), await card(chatTheme('Second', 20))];
    await press(first, 'apply', 'the first');
    await press(second, 'apply', 'the second');
    await expectHues('both applied', '20 20');
    await press(second, 'undo', 'the second');
    await expectHues('the second undone', '10 10');
    await press(first, 'undo', 'the first');
    await expectHues('both undone', '100 100');

    const [dark, light] = [await card(chatTheme('Third', 30), 'dark'), await card(chatTheme('Third', 30), 'light')];
    await press(dark, 'apply', 'Third for Dark');
    await expectHues('Third for Dark', '30 100');
    await press(light, 'apply', 'Third for Light');
    await expectHues('Third for Light, too', '30 30');
    await press(light, 'undo', 'Third for Light');
    await expectHues('Third for Light undone', '30 100');
    await press(dark, 'undo', 'Third for Dark');
    await expectHues('Third undone', '100 100');

    // The older one first: the other mode keeps its theme
    await press(dark, 'apply', 'Third for Dark again');
    await press(light, 'apply', 'Third for Light again');
    await press(dark, 'undo', 'Third for Dark, before Light');
    await expectHues('only Dark undone', '100 30');
    await press(light, 'undo', 'Third for Light, after Dark');
    await expectHues('both modes undone', '100 100');

    // So does that of someone who had no theme of their own before
    await setValves(admin, { allow_personal_themes: true });
    await leaveUserClean(user);
    read = () => savedPersonalState(user);
    const own = await openPage({ token: user });
    await own.context().addCookies([{ name: 'token', value: user, url: BASE }]);
    await own.goto(BASE + '/health');
    const mine = (mode) => chatCard(user, own, chatTheme('Fourth', 40), { mode, personal: true });
    const [myDark, myLight] = [await mine('dark'), await mine('light')];
    await press(myDark, 'apply', 'Fourth for Dark');
    await press(myLight, 'apply', 'Fourth for Light');
    await expectHues('Fourth in both', '40 40');
    await press(myDark, 'undo', 'Fourth for Dark');
    await expectHues('Fourth in Light alone', '100 40');
    await press(myLight, 'undo', 'Fourth for Light');
    await expectHues('Fourth undone', '100 100');
    await press(myDark, 'apply', 'Fourth for Dark again');
    await press(myDark, 'undo', 'Fourth for Dark again');
    await expectHues('Fourth undone again', '100 100');
  } finally {
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('a designer that missed a save hears of it from the next designer that opens, and stays as it is when it missed none', async ({ admin }) => {
  try {
    await saveHued(admin, 100, null, [], undefined);
    const page = await openPage({ token: admin });
    // As while Redis is away: what another worker says doesn't arrive
    await page.addInitScript(() => {
      const listen = EventSource.prototype.addEventListener;
      EventSource.prototype.addEventListener = function (name, run, ...rest) {
        return listen.call(this, name, (event) => {
          if (window.__tdpDeaf && String(event.data).includes('anotherdesigner')) { window.__tdpMissed = true; return; }
          run(event);
        }, ...rest);
      };
    });
    await watchDesigner(page, admin);
    await page.goto(BASE + ROUTE);
    await designerSettled(page);
    const hue = () => page.$eval('#sl-h', (s) => s.value);

    // The CSS saved here is none that a designer makes, so the next one that opens saves the theme again
    const openAnother = async () => {
      const other = await openWatchedDesigner(admin);
      const opening = other.posts.filter((post) => post.settle && post.state);
      if (!opening.length) throw new Error('the other designer saved nothing as it opened');
      await other.context().close();
    };
    await saveHued(admin, 150, null, undefined, 'x');
    await waitFor('the reload for a save it heard of', async () => page.loads.length === 2 || page.loads.length, 20000);
    await designerSettled(page);
    let loads = page.loads.length;
    await api('POST', ROUTE, { css: '/* the same theme, other CSS */', state: JSON.stringify(await savedState(admin)) }, admin);  // from no designer
    await settle(1000);
    await openAnother();
    await settle(6000);
    if (page.loads.length !== loads) throw new Error('it reloaded for a designer that only opened');

    await page.evaluate(() => { window.__tdpDeaf = true; });
    await saveHued(admin, 200, null);
    await waitFor('the message that is lost', async () => await page.evaluate(() => window.__tdpMissed === true) || 'not sent');
    loads = page.loads.length;
    await settle(2000);
    if (page.loads.length !== loads || await hue() !== '150') throw new Error('it heard of the save that was to be lost');
    await openAnother();
    await waitFor('the reload for the save it missed', async () => page.loads.length > loads || 'not reloaded', 20000);
    await designerSettled(page);
    if (await hue() !== '200') throw new Error('it shows the hue ' + await hue());
    if ((await savedState(admin)).dark.h !== 200) throw new Error('the save it missed was replaced');
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('HEAD answers for a picture as GET does, without the picture, and changes nothing', async ({ admin, user }) => {
  const send = (method, path, token) => fetch(BASE + ROUTE + path, { method, headers: token ? { Authorization: 'Bearer ' + token } : {} });
  const paths = [['/auth-background', null, admin], ['/page-background?page=notes', user, admin], ['/me/page-background?page=notes', user, user]];
  try {
    await setValves(admin, { allow_personal_themes: true });
    for (const [path, reader, owner] of paths) {
      const none = await send('HEAD', path, reader);
      if (none.status !== 404) throw new Error(`HEAD ${path} without a picture got ${none.status}`);
      const saved = await fetch(BASE + ROUTE + path, { method: 'POST', headers: { Authorization: 'Bearer ' + owner, 'Content-Type': 'image/png' }, body: Buffer.from(PNG_1PX, 'base64') });
      if (saved.status !== 200) throw new Error(`could not upload to ${path}: ${saved.status}`);
      const [head, get] = [await send('HEAD', path, reader), await send('GET', path, reader)];
      const facts = (answer) => ['etag', 'content-type', 'content-length', 'cache-control'].map((name) => answer.headers.get(name)).join(' | ');
      if (head.status !== 200 || facts(head) !== facts(get)) throw new Error(`HEAD ${path} got ${head.status} ${facts(head)}, GET ${facts(get)}`);
      if ((await head.arrayBuffer()).byteLength || !(await get.arrayBuffer()).byteLength) throw new Error(`${path}: the picture is in the wrong answer`);
    }
    const stranger = await send('HEAD', '/page-background?page=notes');
    if (stranger.status !== 401) throw new Error('HEAD of a page\'s picture without a sign-in got ' + stranger.status);
  } finally {
    for (const [path, , owner] of paths) await send('DELETE', path, owner);
    await leaveUserClean(user);
    await leaveInstanceClean(admin);
  }
});

test('a saved animation shows itself on its card, in the theme\'s colors, and moves under the pointer', async ({ admin }) => {
  // Paints everything in the accent it is told, and a white bar that walks along
  const paints = `let c, x, accent; self.onmessage = ({ data }) => {
    if (data.type === 'init') { c = data.canvas; c.width = data.width; c.height = data.height; x = c.getContext('2d'); }
    if (data.type === 'theme' || data.theme) accent = (data.theme || data).colors.accent;
    if (data.type === 'init') requestAnimationFrame(draw); };
    function draw(t) { x.fillStyle = accent; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.fillRect((t / 4) % c.width, 0, 40, c.height); requestAnimationFrame(draw); }`;
  const flat = (color) => `self.onmessage = ({ data }) => { if (data.type !== 'init') return; const x = data.canvas.getContext('2d'); x.fillStyle = '${color}'; x.fillRect(0, 0, 9999, 9999); };`;
  const webgl = `self.onmessage = ({ data }) => { if (data.type !== 'init') return; const gl = data.canvas.getContext('webgl'); const draw = () => { gl.clearColor(0, 0, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); requestAnimationFrame(draw); }; draw(); };`;
  const presets = { Paints: paints, Green: flat('#00ff00'), Shader: webgl, Broken: 'throw new Error("no")', Page: 'document.title = "taken"; ' + flat('#ff0000') };
  const corner = (page, name) => page.$eval(`#canvas-preset-gallery .preset-btn[aria-label="${name}"]`, (card) => {
    const look = card.querySelector('.fx-look'), [r, g, b, a] = look.querySelector('canvas').getContext('2d').getImageData(1, 1, 1, 1).data;
    return `${look.dataset.shows} ${r},${g},${b},${a}`;
  });
  const library = { canvas_presets: Object.entries(presets).map(([name, script]) => ({ name, script })) };
  await inDesigner(admin, { library, flags: { accent: '#aa3366' } }, async (page) => {
    await page.click('.tab[data-tab="canvas"]');
    const shows = async (name, wanted) => waitFor(`${name} on its card`, async () => { const got = await corner(page, name); return got === wanted || got; });
    await shows('Paints', 'picture 170,51,102,255');
    await shows('Green', 'picture 0,255,0,255');
    const hasWebgl = await page.evaluate(() => Boolean(new OffscreenCanvas(1, 1).getContext('webgl')));
    await shows('Shader', hasWebgl ? 'picture 0,0,255,255' : 'nothing 0,0,0,0');
    await shows('Broken', 'nothing 0,0,0,0');
    await shows('Page', 'nothing 0,0,0,0');
    if (await page.title() === 'taken') throw new Error('a script that needs the page was run for its card');
    if (await page.$('iframe[sandbox]')) throw new Error('the frame that draws the cards stayed');
    await page.evaluate(() => Theme.change((data) => { data.accent = '#3366aa'; }));
    await shows('Paints', 'picture 51,102,170,255');

    await page.hover('#canvas-preset-gallery .preset-btn[aria-label="Paints"] .card-apply');
    await page.waitForSelector('.preset-btn[aria-label="Paints"] .is-live > .fx-live', { state: 'attached', timeout: WAIT_MS });
    if (await page.$eval('.fx-live', (e) => e.getAttribute('sandbox')) !== 'allow-scripts') throw new Error('it plays outside the sandbox');
    await page.hover('.tab[data-tab="canvas"]');
    await waitFor('the end of the moving one', async () => (await page.$$('.fx-live')).length === 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.hover('#canvas-preset-gallery .preset-btn[aria-label="Paints"] .card-apply');
    await new Promise((r) => setTimeout(r, 600));
    if (await page.$('.fx-live')) throw new Error('it plays for someone who asked for less motion');
  });
});

test('a script on a card reaches neither the server nor the page, and one that never ends holds up nothing', async ({ admin }) => {
  const ORIGIN = JSON.stringify(BASE);
  // Green once every way out has failed
  const curious = `self.onmessage = async ({ data }) => { if (data.type !== 'init') return;
    const out = [() => fetch(${ORIGIN} + '/api/config?from-a-card', { credentials: 'include' }), () => importScripts(${ORIGIN} + '/static/loader.js?from-a-card'),
      () => new Promise((yes, no) => { const s = new WebSocket(${ORIGIN}.replace('http', 'ws') + '/ws?from-a-card'); s.onopen = yes; s.onerror = no; }), () => new Promise((yes, no) => { const r = indexedDB.open('x'); r.onsuccess = yes; r.onerror = no; })];
    let color = data.env.authToken || data.env.baseUrl ? '#ff0000' : '#00ff00';
    for (const way of out) { try { await way(); color = '#ff0000'; } catch {} }
    const x = data.canvas.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 9999, 9999); };`;
  const library = { canvas_presets: [{ name: 'Endless', script: 'self.onmessage = () => { while (true); };' }, { name: 'Curious', script: curious }] };
  await inDesigner(admin, { library }, async (page) => {
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('from-a-card')) asked.push(r.url()); });
    await page.click('.tab[data-tab="canvas"]');
    const look = (name) => page.$eval(`#canvas-preset-gallery .preset-btn[aria-label="${name}"] .fx-look`, (e) => `${e.dataset.shows} ${[...e.querySelector('canvas').getContext('2d').getImageData(1, 1, 1, 1).data]}`);
    await waitFor('the curious one', async () => { const got = await look('Curious'); return got === 'picture 0,255,0,255' || got; });
    const began = Date.now();
    await page.click('.tab[data-tab="lch"]');
    if (Date.now() - began > 2000) throw new Error('the endless script holds up the designer');
    await page.click('.tab[data-tab="canvas"]');
    await waitFor('the endless one given up', async () => { const got = await look('Endless'); return got === 'nothing 0,0,0,0' || got; }, 12000);
    if (await page.$('iframe[sandbox]')) throw new Error('its frame stayed');
    if (asked.length) throw new Error('it asked for ' + asked.join());
  });
});

test('the parts beside the CSS editor add a rule or go to the one there is, and a card says which it changes', async ({ admin }) => {
  const library = { css_presets: [{ name: 'Mixed', code: ':root { --own: 1; }\n/* #auth-page */\n#sidebar { color: #ff8800; }\n.chat-user { color: rgb(1, 2, 3); }' }, { name: 'Odd', code: '<b>{' }] };
  await inDesigner(admin, { library, flags: { customCSS: '/* .cm-editor {} */\nbody {\n  margin: 0;\n}', customCssEnabled: true } }, async (page) => {
    await page.click('.tab[data-tab="custom"]');
    const styled = () => page.$$eval('.css-part.has-rule .css-part-name', (all) => all.map((e) => e.textContent).join());
    if (await styled() !== 'Whole page') throw new Error('with a rule at first: ' + await styled());
    const click = (name) => page.click(`.css-part:has-text("${name}")`), caret = () => page.$eval('#custom-css-editor', (e) => [document.activeElement === e, e.value.slice(0, e.selectionStart)]);
    await click('Whole page');
    let [has, before] = await caret();
    if (!has || !before.endsWith('body {')) throw new Error('the caret after Go to rule: ' + JSON.stringify([has, before]));
    await click('Message box');
    [has, before] = await caret();
    if (!has || !before.endsWith('/* Message box */\n#message-input-container {\n  ')) throw new Error('the caret after Add rule: ' + JSON.stringify([has, before]));
    await page.keyboard.type('color: red;');
    await waitFor('both marked', async () => { const got = await styled(); return got === 'Whole page,Message box' || got; });
    await waitFor('the rule saved', async () => { const { dark } = await savedState(admin); return /#message-input-container \{\n  color: red;\n\}/.test(dark.customCSS) || dark.customCSS; });
    const card = (name) => page.$eval(`#css-preset-gallery .preset-btn[aria-label="${name}"]`, (c) => [c.querySelector('pre').textContent.trim().split('\n')[0], [...c.querySelectorAll('.preset-tag')].map((e) => e.textContent).join(), [...c.querySelectorAll('.css-colors i')].map((e) => getComputedStyle(e).backgroundColor).join('; '), c.querySelector('.preset-size').textContent].join(' | '));
    const wanted = '#sidebar { color: #ff8800; } | Sidebar,Your messages | rgb(255, 136, 0); rgb(1, 2, 3) | 3 rules · 4 lines';
    if (await card('Mixed') !== wanted) throw new Error(`the card says ${await card('Mixed')}`);
    if (!(await card('Odd')).startsWith('<b>{ |')) throw new Error('markup in a snippet: ' + await card('Odd'));
  });
});

test('Follows Theme stands beside an animation that takes the theme\'s colors, not one that only hears of the theme', async ({ admin }) => {
  const script = (reads) => `self.onmessage = function (e) { switch (e.data.type) { case 'theme': ${reads}; } };`;
  const badges = (page) => page.evaluate(() => ({
    tab: getComputedStyle(document.getElementById('canvas-theme-badge')).display !== 'none',
    cards: [...document.querySelectorAll('#canvas-preset-gallery .preset-btn')].map((card) => /Follows theme/.test(card.textContent)).join(),
  }));
  try {
    const presets = [['Takes them', 'paint(e.data.colors.accent)', true], ['Takes some', 'const { rgb, dark } = e.data; paint(rgb)', true],
      ['Only dark', 'dark = e.data.dark', false], ['In a comment', 'dark = e.data.dark; /* not e.data.colors */', false]];
    await saveLibrary(admin, { snapshots: [], canvas_presets: presets.map(([name, reads]) => ({ name, script: script(reads) })) });
    for (const [name, reads, follows] of presets) {
      await saveTheme(admin, markerTheme('instance', { canvasEnabled: true, canvasScript: script(reads) }));
      const page = await openWatchedDesigner(admin);
      await page.click('.tab[data-tab="canvas"]');
      const { tab, cards } = await badges(page);
      if (tab !== follows || cards !== presets.map((preset) => preset[2]).join()) throw new Error(`${name}: the tab says ${tab}, the cards ${cards}`);
      await page.context().close();
    }
  } finally {
    await leaveInstanceClean(admin);
  }
});

test('a mode that gets another mode\'s palette no longer counts as its gallery theme, and an update leaves it alone', async ({ admin }) => {
  const url = 'https://raw.githubusercontent.com/example/themes/main/ember.json';
  const ember = (version, dark, light) => ({ ...galleryTheme('Ember', dark), version, updateUrl: url, light: { ...hued(light).light } });
  const saved = async () => { const state = await savedState(admin); return ['dark', 'light'].map((mode) => `${state[mode].h}${state._activeThemeRef?.[mode] ? ' Ember' : ''}`).join(', '); };
  const expectSaved = (what, want) => waitFor(what, async () => { const now = await saved(); return now === want || now; });
  try {
    await saveLibrary(admin, { snapshots: [ember('1.0.0', 10, 60)] });
    const page = await openGallery(admin, { [url]: ember('1.1.0', 20, 70) });
    await applyGalleryTheme(page, 'Ember');
    await expectSaved('Ember in use', '10 Ember, 60 Ember');
    // A palette of Dark's own. Dark is on screen, so Light gets it.
    await page.evaluate(() => { const s = document.getElementById('sl-h'); s.value = '200'; for (const type of ['input', 'change']) s.dispatchEvent(new Event(type, { bubbles: true })); });
    await expectSaved('Dark with another hue', '200, 60 Ember');
    await page.click('#sync-mode-btn');
    await page.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    for (const part of ['overrides', 'css', 'canvas', 'gradient', 'surfaces', 'auth']) await page.uncheck(`#sync-opt-${part}`);
    await page.click('#confirm-sync-btn');
    await expectSaved('Light with the palette of Dark', '200, 200');
    await cardButton(page.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
    await page.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#update-confirm-btn');
    await waitFor('the update in the gallery', async () => (await savedLibrary(admin)).snapshots[0].version === '1.1.0' || 'not yet');
    await settle(1000);
    await expectSaved('both as they were', '200, 200');
    expectNoErrors(page);
    await page.context().close();

    // With every part ticked, as the dialog opens. Dark has only an accent of its own, so it still counts as Ember.
    await saveTheme(admin, markerTheme('instance'));
    await saveLibrary(admin, { snapshots: [ember('1.0.0', 10, 60)] });
    const whole = await openGallery(admin, { [url]: ember('1.1.0', 20, 70) });
    await applyGalleryTheme(whole, 'Ember');
    await expectSaved('Ember in use again', '10 Ember, 60 Ember');
    await whole.evaluate(() => { const picker = document.querySelector('.var-picker[data-accent="accent"]'); picker.value = '#ff8800'; for (const type of ['input', 'change']) picker.dispatchEvent(new Event(type, { bubbles: true })); });
    await waitFor('the accent', async () => (await savedState(admin)).dark.accent === '#ff8800' || 'not saved');
    await expectSaved('Dark with another accent', '10 Ember, 60 Ember');
    await whole.click('#sync-mode-btn');
    await whole.waitForSelector('#sync-modal', { state: 'visible', timeout: WAIT_MS });
    await whole.click('#confirm-sync-btn');
    await expectSaved('Light as Dark', '10 Ember, 10');
    await cardButton(whole.locator('#snapshot-list .preset-btn[data-index="0"] .check-update-snapshot'));
    await whole.waitForSelector('#update-modal', { state: 'visible', timeout: WAIT_MS });
    await whole.click('#update-confirm-btn');
    await whole.waitForSelector('#ask-modal', { state: 'visible', timeout: WAIT_MS });
    const said = await whole.innerText('#ask-modal');
    if (!/Accents \(Dark\)/.test(said)) throw new Error('it asked: ' + JSON.stringify(said));
    await whole.click('#ask-modal button:has-text("Keep as they are")');
    await expectSaved('Dark with the update, Light as it was', '20 Ember, 10');
    expectNoErrors(whole);
  } finally {
    await leaveInstanceClean(admin);
  }
});

// ── The rest of the website ──

async function openSite(route) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // Nothing of it comes from the network but what a test answers
  await context.route((url) => url.hostname !== '127.0.0.1', (r) => r.abort());
  if (route) await route(context);
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  return page;
}

// The frame of the website's preview, once it is ready
async function mock(page) {
  let found;
  await waitFor('the preview', async () => {
    for (const frame of page.frames().slice(1).reverse()) {
      if (await frame.evaluate(() => Boolean(window.__tdpPages && window.innerWidth)).catch(() => false)) { found = frame; return true; }
    }
    return 'no frame';
  });
  return found;
}

test('the website\'s full-screen preview runs an animation as a gallery card does: without an origin, told of the pointer, the size and the chat', async () => {
  const site = await serveSite(), home = `http://127.0.0.1:${site.address().port}/`;
  // It says what it was told in the only way out it has, an error
  const script = `const told = {};
    self.onmessage = ({ data }) => {
      const { type, canvas, width, height, x, y, messages } = data;
      told[type] = canvas ? [self.origin, canvas.width === width, width, height, data.env.authToken] : [width ?? x ?? messages, height ?? y ?? data.estimatedTokens];
      setTimeout(() => { throw new Error(JSON.stringify(told)); });
    }; /* case 'context' </script><b> */`;
  try {
    const page = await openSite((context) => context.route('https://example.test/told.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: script })));
    await page.goto(home + 'gallery/');
    await page.evaluate(() => window.openPreview({ name: 'Told', importUrl: 'https://example.test/told.js' }, 'canvasFx'));
    const told = async (what, isThere) => {
      let now = '';
      await waitFor(what, async () => {
        now = await page.evaluate(() => /Script error: .*?(\{.*\})/.exec(document.body.innerText)?.[1] || '');
        return (now && isThere(JSON.parse(now))) || now || 'nothing';
      });
    };
    const { width, height } = await page.locator('#preview-stage').boundingBox();
    await told('the start', ({ init }) => String(init) === String(['null', true, width, height, '']));
    await page.mouse.move(400, 300);
    await told('the pointer', ({ mousemove }) => mousemove?.[0] > 0 && mousemove[1] > 0);
    await page.mouse.click(420, 310);
    await told('a click', (all) => !!all.click && !!all.mousedown && !!all.mouseup);
    await page.setViewportSize({ width: 1000, height: 700 });
    await told('the new size', ({ resize }) => resize?.[0] > 0 && resize[0] < width);
    await page.locator('.preview-context input').fill('50');
    await told('the chat', ({ context }) => String(context) === '20,64000');
    await page.keyboard.press('Escape');
    await waitFor('the preview gone', async () => !await page.$('.preview-canvas') || 'still there');
    const others = page.errors.filter((e) => !e.includes('{"init"'));
    if (others.length) throw new Error('page errors: ' + others.join(' | '));
  } finally {
    site.close();
  }
});

test('the Themes tab in the website\'s preview works: its picks reach the page\'s own controls and stay through a rebuild, on the home page, in the Studio and in the gallery', async () => {
  const site = await serveSite(), home = `http://127.0.0.1:${site.address().port}/`;
  // The home page draws its preview smaller than it is, where Playwright's own clicks miss. What the page changed just
  // before builds the frame anew: one that went away before the click is looked up again
  const inMock = (page, what, run, arg) => waitFor(what, async () => (await mock(page)).evaluate(run, arg)
    .catch((e) => (/detached|destroyed/.test(e.message) ? e.message : Promise.reject(e))));
  const tap = (page, selector) => inMock(page, 'a click on ' + selector, (s) => {
    const hit = document.querySelector(s);
    if (hit) hit.click();
    return Boolean(hit) || 'not there';
  }, selector);
  const slide = (page, key, value) => inMock(page, 'the slider ' + key, ([k, v]) => {
    const input = document.querySelector(`[data-slide="${k}"]`);
    if (!input) return 'not there';
    input.value = v;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }, [key, value]);
  // What the tab marks as in use, and the color the preview has for it
  const shows = async (page, want) => waitFor(JSON.stringify(want), async () => {
    const got = await (await mock(page)).evaluate(() => ({
      picked: [...document.querySelectorAll('.td-card[aria-pressed="true"]')].map((card) => card.dataset.file || 'none').join(),
      part: document.querySelector('.td-tabs [aria-selected="true"]')?.dataset.part,
      mode: document.querySelector('.td-modes [aria-checked="true"]')?.dataset.mode,
      hue: getComputedStyle(document.documentElement).getPropertyValue('--app-base-900').match(/([\d.]+)\)$/)?.[1],
      runs: Boolean(document.getElementById('owui-theme-canvas-bg')),
    })).catch((e) => ({ error: e.message }));
    return Object.keys(want).every((key) => String(got[key]) === String(want[key])) || JSON.stringify(got);
  });
  const presetsFromHere = (context) => context.route(RAW + '**', (r) => {
    const file = path.join(REPO_ROOT, decodeURIComponent(new URL(r.request().url().replace(RAW, 'http://preset/')).pathname));
    return r.fulfill({ status: 200, contentType: 'text/plain', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(file) });
  });
  const themeOf = (file) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'themes', file), 'utf8'));
  const emerald = themeOf('emerald.json');
  try {
    const page = await openSite(presetsFromHere);
    await page.goto(home);
    await mock(page);
    // The page starts with a theme on
    await page.waitForSelector('#rail-list .wear[aria-pressed="true"]');
    await page.click('#reset-hue');
    await page.click('#show-themes');
    await shows(page, { part: 'themes', mode: 'dark', picked: '' });
    await inMock(page, 'the list scrolled to 300', () => { const list = document.querySelector('.td-body'); if (list) list.scrollTop = 300; return list?.scrollTop === 300 || String(list?.scrollHeight); });
    await tap(page, '[data-file="emerald.json"]');
    await shows(page, { picked: 'emerald.json', hue: emerald.dark.h });
    await inMock(page, 'the list where it was, at 300', () => { const top = document.querySelector('.td-body')?.scrollTop; return Math.abs(top - 300) <= 2 || String(top); });
    const controls = () => page.evaluate(() => [document.getElementById('hue').value, document.querySelector('#mode-seg [aria-pressed="true"]').dataset.mode, document.querySelector('#bg-chips [aria-pressed="true"]')?.dataset.bg || '', document.getElementById('to-studio').hash].join(' '));
    const has = async (want) => waitFor('the page\'s controls', async () => { const got = await controls(); return got === want || `${got}, not ${want}`; });
    await has(`${emerald.dark.h} dark  #preset=emerald.json`);
    await tap(page, '[data-mode="light"]');
    await shows(page, { mode: 'light', picked: 'emerald.json', hue: emerald.light.h });
    await tap(page, '[data-part="canvas"]');
    await tap(page, '[data-file="firefly_meadow.js"]');
    await shows(page, { part: 'canvas', picked: 'firefly_meadow.js', runs: true });
    await tap(page, '[data-part="lch"]');
    await slide(page, 'h', 20);
    await shows(page, { hue: 20 });
    await has(`20 light fireflies #preset=emerald.json&h=20&c=${emerald.light.c}&l=${emerald.light.l}&fx=firefly_meadow.js`);
    await page.click('#reset-hue');
    await page.click('#bg-chips [data-bg="none"]');
    await tap(page, '[data-part="themes"]');
    await shows(page, { picked: '', runs: false, hue: 265 });
    expectNoErrors(page);
    await page.context().close();

    const studio = await openSite(presetsFromHere);
    await studio.goto(home + 'studio/');
    await (await mock(studio)).evaluate(() => window.__tdpDialogs.settings('p:Themes'));
    await shows(studio, { part: 'themes' });
    await tap(studio, '[data-file="emerald.json"]');
    await shows(studio, { picked: 'emerald.json', hue: emerald.dark.h });
    await tap(studio, '[data-part="lch"]');
    await slide(studio, 'l', 35);
    await waitFor('the Studio\'s sliders', async () => { const got = await studio.evaluate(() => ['h', 'l', 'preset'].map((id) => document.getElementById(id).value).join()); return got === `${emerald.dark.h},35,emerald.json` || got; });
    await studio.evaluate(() => { const h = document.getElementById('h'); h.value = 300; h.dispatchEvent(new Event('input', { bubbles: true })); });
    await shows(studio, { hue: 300, part: 'lch' });
    expectNoErrors(studio);
    await studio.context().close();

    const gallery = await openSite(presetsFromHere);
    await gallery.goto(home + 'gallery/');
    await gallery.evaluate(async () => window.openPreview((await window.TDPUI.loadCatalog()).themes.find((t) => t.file === 'amethyst.json'), 'themes'));
    await (await mock(gallery)).evaluate(() => window.__tdpDialogs.settings('p:Themes'));
    await shows(gallery, { picked: 'amethyst.json' });
    await tap(gallery, '[data-file="emerald.json"]');
    await shows(gallery, { picked: 'emerald.json', hue: emerald.dark.h });
    await waitFor('the title of the theme picked in the preview', async () => { const title = await gallery.innerText('#preview-title'); return title === emerald.name || title; });
    expectNoErrors(gallery);
    await gallery.context().close();
  } finally {
    site.close();
  }
});

test('the Controls menu in the website\'s preview stays at its button and inside the window as its sections open and close', async () => {
  const site = await serveSite();
  try {
    const page = await openSite();
    await page.goto(`http://127.0.0.1:${site.address().port}/studio/`);
    const preview = await mock(page);
    const click = (selector) => preview.evaluate((s) => document.querySelector(s).click(), selector);
    for (const what of ['#chat-controls-button', ...['valves', 'system', 'params', 'params', 'valves'].map((name) => `.cc-sec[data-sec="${name}"] .cc-head`), '.cc-top']) {
      await click(what);
      // The preview can still get its size, which the menu hears of a frame later
      await waitFor(`the menu at its button after a click on ${what}`, async () => {
        const [top, gap] = await preview.evaluate(() => {
          const [menu, button] = ['controls-pane', 'chat-controls-button'].map((id) => document.getElementById(id).getBoundingClientRect());
          return [menu.top, button.top - menu.bottom];
        });
        return (top >= 0 && gap >= 0 && gap <= 8) || `it begins at ${top} and ends ${gap} above its button`;
      });
    }
    expectNoErrors(page);
  } finally {
    site.close();
  }
});

test('the website\'s documentation draws a diagram once it is near, and keeps its text when the library doesn\'t load', async () => {
  const site = await serveSite(), home = `http://127.0.0.1:${site.address().port}/`;
  const diagram = 'flowchart TB\n    A["<b>One</b>"] --> B';
  const text = (body) => ({ status: 200, contentType: 'text/plain', headers: { 'Access-Control-Allow-Origin': '*' }, body });
  try {
    for (const loads of [true, false]) {
      let asked = 0;
      const page = await openSite(async (context) => {
        await context.route('**/assets/vendor/*', (r) => {
          const url = r.request().url();
          // Small stand-ins for the libraries: what is tested is this site's part
          if (/marked/.test(url)) return r.fulfill(text('window.marked = { parse: (md) => md };'));
          if (/purify/.test(url)) return r.fulfill(text('window.DOMPurify = { sanitize: (html) => html };'));
          asked++;
          return loads ? r.fulfill(text('window.mermaid = { initialize(all) { window.settings = all; }, render: async (id, code) => ({ svg: `<svg id="${id}" data-code="${encodeURIComponent(code)}"></svg>` }) };')) : r.abort();
        });
        const page = `<h2>Top</h2><p style="height: 4000px">Text</p><h2>How it works</h2><pre><code class="language-mermaid">${diagram.replace(/</g, '&lt;')}</code></pre><pre><code class="language-js">let a;</code></pre>`;
        await context.route(RAW + '**', (r) => r.fulfill(text(/event-function/.test(r.request().url()) ? page : '<h2>No diagram</h2>')));
      });
      await page.goto(home + 'docs/#function');
      await page.waitForSelector('#doc-content pre', { state: 'attached', timeout: WAIT_MS });
      await settle(500);
      if (asked) throw new Error('the library was loaded for a diagram far away');
      await page.evaluate(() => document.querySelector('#doc-content pre').scrollIntoView());
      await waitFor('the library', async () => asked > 0 || 'not asked for');
      if (loads) {
        await waitFor('the drawing', async () => await page.evaluate(() => decodeURIComponent(document.querySelector('.doc-diagram svg')?.dataset.code || '')) === diagram || 'none');
        const { securityLevel, themeVariables } = await page.evaluate(() => window.settings);
        if (securityLevel !== 'strict' || !Object.values(themeVariables).every((v) => v === true || /^#[0-9a-f]{6}$/.test(v))) throw new Error('it was set up with ' + JSON.stringify([securityLevel, themeVariables]));
      } else {
        await settle(500);
        if (await page.$('.doc-diagram')) throw new Error('a drawing without the library');
      }
      const left = await page.$$eval('#doc-content pre', (all) => all.map((pre) => pre.textContent).join('|'));
      if (left !== (loads ? 'let a;' : diagram + '|let a;')) throw new Error('the page\'s blocks: ' + left);
      expectNoErrors(page);
      await page.context().close();
    }
  } finally {
    site.close();
  }
});

// ── CSS made anew after an update ──

// The saved theme's css and state, the instance's or with `who` a user's own
async function savedFiles(token, who) {
  const read = async (name) => (await fetch(`${BASE}${ROUTE}${who}/${name}?_=${Math.random()}`, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })).text();
  return { css: await read('theme.css'), state: await read('state.json') };
}

// Has a designer save a theme, then puts it back as an older version's designer
// would have saved it: other css for the same settings, and no word on who made it.
// Gives what this version's designer made of it.
async function savedByOlder(token, who, hue) {
  await api('POST', ROUTE + who, { css: `/* ${++huesSaved} */`, state: JSON.stringify(hued(hue, { customCssEnabled: true, customCSS: '.tdp-mine { color: red; }' })), origin: 'olderdesigner' }, token);
  const page = await signedInPage(token);
  const saved = page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname === ROUTE + who && /"css"/.test(r.request().postData() || ''), { timeout: WAIT_MS });
  await page.goto(BASE + ROUTE + (who && '?scope=me'));
  const { css, state, sections } = (await saved).request().postDataJSON();
  await page.context().close();
  const older = Object.fromEntries(Object.entries(sections).map(([name, text]) => [name, name === 'structural' ? text + '/* an older version */' : text]));
  await api('POST', ROUTE + who, { css: css.replace(sections.structural, older.structural), state, sections: older, origin: 'olderdesigner' }, token);
  const now = await savedFiles(token, who);
  if (!now.css.includes('an older version')) throw new Error('the older css was not saved');
  return { css, sections, state: now.state };
}

// A page of somebody who signed in through Open WebUI, which leaves its cookie too: a frame has nothing else
async function signedInPage(token) {
  const page = await openPage({ token });
  await page.context().addCookies([{ name: 'token', value: token, url: BASE }]);
  return page;
}

// Counts what a page asks of the renewal's routes
function countRenewals(page) {
  const asked = [];
  page.on('request', (r) => { if (r.url().includes('/renewal')) asked.push(`${r.method()} ${new URL(r.url()).pathname.replace(ROUTE, '')}`); });
  return asked;
}

const expectRenewed = (token, who, want) => waitFor(`the css of ${who || 'the instance'}`, async () => {
  const got = await savedFiles(token, who);
  if (got.css !== want.css) return got.css.includes('an older version') ? 'still the older one' : 'another one';
  const [before, after] = [want.state, got.state].map((text) => JSON.parse(text));
  if (JSON.stringify(after._cssSections) !== JSON.stringify(want.sections)) return 'its sections are others';
  delete before._cssSections;
  delete after._cssSections;
  return JSON.stringify(before) === JSON.stringify(after) || 'the settings changed too';
}, 15000);

test('after an update a page of an admin makes the instance theme\'s css anew, once, and open pages of others follow', async ({ admin, user }) => {
  for (const personal of [true, false]) {
    await setValves(admin, { allow_personal_themes: personal });
    try {
      const want = await savedByOlder(admin, '', personal ? 210 : 130);
      const theirs = await signedInPage(user), ofUser = countRenewals(theirs);
      await theirs.goto(BASE);
      await loaderReady(theirs);
      await new Promise((r) => setTimeout(r, 2500));
      if (ofUser.length) throw new Error('a user\'s page made the instance\'s css anew: ' + ofUser);
      const page = await signedInPage(admin), asked = countRenewals(page);
      // Open WebUI's own start page throws an error when it is left before its banners are there
      const banners = page.waitForResponse((r) => r.url().includes('/configs/banners'), { timeout: WAIT_MS }).then((r) => r.finished());
      await page.goto(BASE);
      await expectRenewed(admin, '', want);
      await banners;
      await waitFor('the open page of a user', () => theirs.evaluate(() => {
        const css = document.getElementById('owui-dev-live-theme')?.textContent || '';
        return Boolean(css) && !css.includes('an older version');
      }), 15000);
      await waitFor('the frame gone', () => page.evaluate(() => !document.getElementById('owui-tdp-renewal')), 5000);
      if (asked.join() !== 'GET /renewal,POST /renewal') throw new Error('the page asked ' + asked);
      await page.reload();
      await loaderReady(page);
      await new Promise((r) => setTimeout(r, 2500));
      if (asked.length !== 2) throw new Error('the next page asked again: ' + asked);
      if (page.errors.length) throw new Error(page.errors.join('; '));
      await page.context().close();
      await theirs.context().close();
    } finally {
      await setValves(admin, {});
    }
  }
  await leaveInstanceClean(admin);
});

test('after an update a user\'s next page makes the css of their own theme anew', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  const want = await savedByOlder(user, '/me', 300);
  const page = await signedInPage(user), asked = countRenewals(page);
  await page.goto(BASE);
  await expectRenewed(user, '/me', want);
  if (asked.join() !== 'GET /me/renewal,POST /me/renewal') throw new Error('the page asked ' + asked);
  await waitFor('the theme on the page', () => page.evaluate(() => {
    const css = document.getElementById('owui-dev-live-theme')?.textContent || '';
    return css.includes('.tdp-mine') && !css.includes('an older version');
  }));
  await leaveUserClean(user);
});

test('css is not made anew when a script saved it, when a newer version made it, or when the settings changed meanwhile', async ({ admin }) => {
  const css = async () => (await savedFiles(admin, '')).css;
  // A script's save names no designer. The marks are the same as a designer's
  const byScript = markerTheme('by a script');
  await saveTheme(admin, byScript);
  const page = await signedInPage(admin), asked = countRenewals(page);
  const look = async (what) => {
    await page.goto(BASE);
    await loaderReady(page);
    await new Promise((r) => setTimeout(r, 2500));
    if (asked.length) throw new Error(`${what}: the page asked ${asked}`);
  };
  await look('css of a script');
  if (await css() !== byScript.css) throw new Error('the css of a script is another one now');

  const want = await savedByOlder(admin, '', 45), older = await css();
  await runInOpenWebui(admin, ['import hashlib, json', 'css = open(os.path.join(THEME, "open_theme_designer.css"), encoding="utf-8", newline="").read()',
    'with open(os.path.join(THEME, "open_theme_designer_made_by.json"), "w") as f:',
    '    json.dump({"css": hashlib.md5(css.encode()).hexdigest(), "maker": "0" * 32, "version": "99.0.0"}, f)']);
  await look('css of a newer version');
  if (await css() !== older) throw new Error('the css of a newer version is another one now');

  // Somebody saves while the frame is at work
  const state = 'made from other settings', late = await api('POST', ROUTE + '/renewal', { css: want.css, sections: want.sections, state, maker: '1'.repeat(32) }, admin);
  if (late.status !== 409 || await css() !== older) throw new Error(`css made from older settings: ${late.status}`);
  await leaveInstanceClean(admin);
});

test('only who may save a theme can have its css made anew', async ({ admin, user }) => {
  await saveTheme(admin, markerTheme('instance'));
  const before = (await savedFiles(admin, '')).css, body = { css: 'a{}', sections: { vars: 'a{}', structural: '', gradient: '', custom: '' }, state: '' };
  for (const [method, path, token, status] of [['GET', '/renewal', user, 401], ['POST', '/renewal', user, 401], ['GET', '/renewal', null, 401], ['POST', '/me/renewal', null, 401], ['POST', '/renewal', admin, 409]]) {
    const got = await api(method, ROUTE + path, method === 'POST' ? body : undefined, token);
    if (got.status !== status && !(status === 401 && got.status === 403)) throw new Error(`${method} ${path} answered ${got.status}`);
  }
  if ((await savedFiles(admin, '')).css !== before) throw new Error('the css changed');
});

// ── The notice of a newer version ──

test('the instance designer says when a newer version of the function is out, also under the same number, until it is hidden', async ({ admin }) => {
  const { codeOf } = require('../../scripts/build-manifest.js');
  const content = fs.readFileSync(FUNCTION_FILE, 'utf8'), code = codeOf(content), version = /^version: *(\S+)/m.exec(content)[1];
  const other = (n) => String(n).repeat(16);
  let list = {}, asked = 0;
  const page = await openPage({ token: admin });
  await page.context().addCookies([{ name: 'token', value: admin, url: BASE }]);
  await page.route(/^https:\/\/raw\.githubusercontent\.com\//, (route) => {
    const isList = route.request().url().endsWith('/manifest.json');
    if (isList) asked++;
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(isList ? { manifestVersion: '1.0', themes: {}, ...list } : { themes: [] }) });
  });
  const bar = page.locator('#tdp-release');
  // What the designer says when the list has this, null for nothing
  const says = async (newest, query = '') => {
    list = { function: newest };
    asked = 0;
    await page.goto(BASE + ROUTE + query);
    await waitFor('the list of versions', async () => asked > 0, 10000);
    await new Promise((r) => setTimeout(r, 400));
    if (asked !== 1) throw new Error(`the list was asked for ${asked} times`);
    return await bar.count() ? (await bar.innerText()).replace(/\s+/g, ' ') : null;
  };
  const expect = async (what, newest, want, query) => {
    const got = await says(newest, query);
    if (want ? !want.test(got || '') : got !== null) throw new Error(`${what}: it says ${JSON.stringify(got)}`);
  };
  try {
    if (await page.goto(BASE + ROUTE).then(() => page.evaluate(() => CONFIG.code)) !== code) throw new Error('Open WebUI holds another text than the file, so the designer can\'t tell which one it is');
    const later = { version: '99.0.0', date: '2026-12-31', code: other(1), earlier: [] };
    const again = { version, date: '2026-12-31', code: other(2), earlier: [other(3), code] };
    await expect('this very version', { ...again, code, earlier: [other(3)] }, null);
    await expect('an older version', { ...later, version: '1.0.0' }, null);
    await expect('a copy somebody edited', { ...again, earlier: [other(3)] }, null);
    await expect('no word on the function', undefined, null);
    await expect('nonsense', { version: { a: 1 }, date: [], code: '<b>', earlier: 'x' }, null);
    await expect('a personal designer', later, null, '?scope=me');
    await expect('a later version', later, /Theme Designer Pro 99\.0\.0 is out\. You have [\d.]+\./);
    await expect('the same number', again, /was updated on December 31, still as version [\d.]+\./);
    const links = await bar.locator('a').evaluateAll((all) => all.map((a) => `${a.href} ${a.rel}`));
    if (!/CHANGELOG\.md noopener noreferrer$/.test(links[0]) || !/theme_designer_pro_event\.py noopener noreferrer$/.test(links[1])) throw new Error('its links: ' + links);
    await bar.locator('text=Hide').click();
    if (await bar.count()) throw new Error('it stays after Hide');
    await expect('the hidden one', again, null);
    await expect('the next one', { ...again, code: other(4) }, /was updated/);

    // Community Themes read the list otherwise. With update checks off nobody does. Open WebUI hands
    // new settings to the function a moment after it has saved them
    const isOff = (name) => waitFor(`${name} off`, () => page.goto(BASE + ROUTE).then(() => page.evaluate((key) => CONFIG[key] === false, name)));
    await setValves(admin, { enable_community_themes: false });
    await isOff('communityThemes');
    await expect('without Community Themes', later, /is out/);
    await setValves(admin, { enable_theme_update_checks: false });
    await isOff('themeUpdateChecks');
    asked = 0;
    await page.goto(BASE + ROUTE);
    await new Promise((r) => setTimeout(r, 2500));
    if (asked || await bar.count()) throw new Error(`with update checks off the list was asked for ${asked} times`);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await setValves(admin, {});
  }
});

// ── What goes live, and what asks first ──

// A theme with a hue of its own for each mode, and the hues that are saved
const twoHues = (name, dark, light) => { const theme = themeFile(name); return { ...theme, dark: { ...theme.dark, h: dark }, light: { ...theme.light, h: light } }; };
const savedHues = async (admin) => { const { dark, light } = await savedState(admin); return `${dark.h}, ${light.h}`; };
const expectHues = (admin, what, want) => waitFor(what, async () => (await savedHues(admin)) === want || await savedHues(admin));

test('a click on a gallery theme puts it on both modes, or on the one on screen with the switch off, and Sync brings the other its own version', async ({ admin }) => {
  try {
    await setValves(admin, { auto_sync: true });
    await inDesigner(admin, { library: { snapshots: [twoHues('Ember', 20, 40), twoHues('Reef', 190, 210)] } }, async (page) => {
      const pick = (name) => page.click(galleryCard('#snapshot-list', name) + ' .card-apply');
      if (!await page.isChecked('#sync-all-modes-toggle')) throw new Error('the switch starts off');
      await pick('Ember');
      await expectHues(admin, 'Ember in both modes', '20, 40');
      await expectToast(page, /applied to Dark and Light/);
      await page.click('#sync-all-modes-toggle');
      await pick('Reef');
      await expectHues(admin, 'Reef in Dark alone', '190, 40');
      await expectToast(page, /applied to Dark only/);
      if (await page.innerText('#sync-mode-btn') !== 'Sync Dark → Light') throw new Error('Sync says ' + await page.innerText('#sync-mode-btn'));
      await page.click('#sync-mode-btn');
      await expectHues(admin, 'Reef in Light as it was made for it', '190, 210');
      // Once it was changed, what is on screen is what gets copied
      await designerControls(page).setHue('100');
      await page.click('#sync-mode-btn');
      await expectHues(admin, 'Light as Dark', '100, 100');
      await clickById(page, 'undo-btn');
      await expectHues(admin, 'Undo of the copy', '100, 210');
    });
  } finally {
    await setValves(admin, {});
  }
});

test('nothing imported goes live before a yes: not a theme without a script, nor the first one of a backup, nor in Draft', async ({ admin }) => {
  await inDesigner(admin, { flags: { h: 77 } }, async (page) => {
    const files = { 'address.json': JSON.stringify(twoHues('Address', 60, 61)) };
    await serveFiles(page, files);
    const ways = {
      File: [50, () => importFiles(page, THEME_FILES, [asFile(twoHues('File', 50, 51))])],
      Backup: [55, () => importFiles(page, THEME_FILES, [asFile(galleryBackup(twoHues('Backup', 55, 56), twoHues('Second', 57, 58)))])],
      Dropped: [65, () => dropFiles(page, [asFile(twoHues('Dropped', 65, 66))])],
      Address: [60, () => importAddress(page, 'https://example.test/address.json')],
    };
    for (const [name, [, bring]] of Object.entries(ways)) {
      await bring();
      await showsDialog(page, '#ask-modal');
      const question = await page.innerText('#ask-modal');
      if (!question.includes(name) || /JavaScript/.test(question)) throw new Error(`${name} asks: ${question}`);
      await settle(700);
      if (await savedHues(admin) !== '77, 77') throw new Error(`${name} went live before an answer: ${await savedHues(admin)}`);
      await answerNo(page);
      await showsDialog(page, '#ask-modal', 'hidden');
      await waitFor(`${name} in the gallery`, async () => (await cardNames(page)).split(',').includes(name) || await cardNames(page));
    }
    await settle(700);
    if (await savedHues(admin) !== '77, 77') throw new Error('a no put a theme on: ' + await savedHues(admin));
    await page.click('#draft-switch');
    await importFiles(page, THEME_FILES, [asFile(twoHues('Drafted', 80, 81))]);
    await showsDialog(page, '#ask-modal');
    if (!/draft/i.test(await page.innerText('#ask-modal'))) throw new Error('in Draft it asks: ' + await page.innerText('#ask-modal'));
    await answerYes(page);
    await waitFor('the theme in the draft', async () => (await page.inputValue('#sl-h')) === '80' || page.inputValue('#sl-h'));
    await settle(700);
    if (await savedHues(admin) !== '77, 77') throw new Error('the draft went live: ' + await savedHues(admin));
    await page.click('#draft-publish-btn');
    await expectHues(admin, 'the draft published', '80, 81');
  });
});

test('Discard drops a draft for the live theme, and the switch back to Live asks when the draft differs', async ({ admin }) => {
  await inDesigner(admin, { flags: { h: 77 } }, async (page) => {
    const isDraft = () => page.getAttribute('#draft-switch', 'aria-checked');
    if (await page.isVisible('#draft-discard-btn')) throw new Error('Discard shows without a draft');
    // Nothing changed: no question either way
    await page.click('#draft-switch');
    await page.click('#draft-switch');
    await waitFor('Live again', async () => (await isDraft()) === 'false' || 'a draft');
    await page.click('#draft-switch');
    await designerControls(page).setHue('10');
    await page.click('#draft-switch');
    await showsDialog(page, '#ask-modal');
    await answerNo(page);
    await showsDialog(page, '#ask-modal', 'hidden');
    if (await isDraft() !== 'true') throw new Error('a no ended the draft');
    await page.click('#draft-discard-btn');
    await showsDialog(page, '#ask-modal');
    await answerYes(page);
    await waitFor('the live theme in the designer', async () => ((await isDraft()) === 'false' && (await page.inputValue('#sl-h')) === '77') || `${await isDraft()} ${await page.inputValue('#sl-h')}`);
    await settle(700);
    if (await savedHues(admin) !== '77, 77') throw new Error('Discard saved ' + await savedHues(admin));
    await page.click('#draft-switch');
    await designerControls(page).setHue('20');
    await page.click('#draft-switch');
    await showsDialog(page, '#ask-modal');
    await answerYes(page);
    await waitFor('the draft live', async () => (await savedState(admin)).dark.h === 20 || await savedHues(admin));
  });
});

test('after a theme is deleted the focus is on the one that took its place, the modes go by the arrows, and a notice is said to screen readers', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('One'), themeFile('Two'), themeFile('Three')] } }, async (page) => {
    const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id || document.activeElement.tagName);
    for (const [name, next] of [['Two', 'Apply Three'], ['Three', 'Apply One'], ['One', /Import/]]) {
      await page.hover(galleryCard('#snapshot-list', name));
      await page.click(galleryCard('#snapshot-list', name) + ' .delete-snapshot');
      await showsDialog(page, '#delete-modal');
      await page.click('#confirm-delete-btn');
      await waitFor(`the focus after ${name}`, async () => { const at = await focused(); return (next.test ? next.test(at) : at === next) || at; });
    }
    await page.focus('.mode-btn[data-mode="dark"]');
    await page.keyboard.press('ArrowRight');
    const mode = await page.$eval(':focus', (b) => `${b.dataset.mode} ${b.getAttribute('aria-checked')} ${b.tabIndex}`);
    if (mode !== 'light true 0') throw new Error('the arrow went to ' + mode);
    if (await page.locator('.mode-btn[tabindex="0"]').count() !== 1) throw new Error('the modes take more than one stop');
    await page.click('#delete-all-themes-btn');
    await waitFor('the notice for screen readers', async () => (await page.textContent('#said')) === await actionToast(page) || page.textContent('#said'));
  });
});

test('the Docs show one section beside the list of all, with Backup and Factory Reset always in view', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.click('#docs-modal-btn');
    const inView = (when) => page.$$eval('#export-all-backups-btn, #factory-reset-btn, #docs-search, #docs-modal-close', (all) => all.every((one) => {
      const { left, top, width, height } = one.getBoundingClientRect(), there = document.elementFromPoint(left + width / 2, top + height / 2);
      return one === there || one.contains(there);
    })).then((all) => { if (!all) throw new Error('a button at the top is out of view ' + when); });
    const read = () => page.$$eval('.docs-container > :is(.doc-accordion, #docs-first-steps)', (all) => all.filter((one) => one.offsetParent).map((one) => one.querySelector('h4, summary').textContent.trim()).join(' + '));
    const count = await page.locator('.docs-entry').count();
    if (count !== 28) throw new Error(`the list has ${count} entries`);
    await inView('at first');
    if (!await page.isVisible('.docs-search-wrap svg')) throw new Error('the search has no magnifying glass');
    const [search, list] = [await page.locator('.docs-search-wrap').boundingBox(), await page.locator('#docs-contents').boundingBox()];
    if (search.x !== list.x || search.y + search.height > list.y) throw new Error('the search does not stand above the list');
    if (await read() !== 'Your first theme in five steps') throw new Error('it starts with ' + await read());
    for (const i of [1, 12, count - 1]) {
      const entry = page.locator('.docs-entry').nth(i), name = await entry.textContent();
      await entry.click();
      if (await read() !== name || await entry.getAttribute('aria-current') !== 'true') throw new Error(`${name} shows ${await read()}`);
      await page.$eval('#docs-container', (el) => { el.scrollTop = el.scrollHeight; });
      await inView('in ' + name);
      await page.locator('.docs-container > .doc-accordion.is-current > summary').press('Enter');
      if (!await page.$eval('.docs-container > .is-current', (one) => one.open)) throw new Error('its heading folds it away');
    }
    const presets = await page.$$eval('#docs-gradients tr', (rows) => rows.map((row) => row.querySelector('.doc-gradient').style.backgroundImage.includes('gradient') && row.querySelectorAll('.doc-color').length));
    if (presets.length !== 12 || !presets.every((colors) => colors >= 3)) throw new Error('the gradient presets in the Docs: ' + presets);
    const sunset = await page.$eval('#docs-gradients tr:nth-child(6)', (row) => [row.cells[1].textContent, row.querySelector('.doc-gradient').style.backgroundImage]);
    if (sunset[0] !== 'Linear 180°' || /90deg/.test(sunset[1])) throw new Error('Sunset in the Docs: ' + sunset);
    const uneven = await page.$$eval('.doc-table', (all) => all.filter((table) => new Set([...table.rows].map((row) => row.cells.length)).size > 1).map((table) => table.rows[0].textContent.trim()));
    if (uneven.length) throw new Error('tables of the Docs with missing cells: ' + uneven);
    const matrix = await page.$$eval('.doc-matrix tbody tr', (rows) => rows.map((row) => [...row.cells].slice(1).map((cell) => cell.className.slice(4)).join(' ')).join());
    if (matrix !== 'yes yes,yes no,yes yes,yes yes,no yes,no yes,no yes,no yes,no no') throw new Error('what a backup holds: ' + matrix);
    if (await page.$eval('#docs-container', (el) => el.scrollWidth > el.clientWidth + 1)) throw new Error('it scrolls sideways');
    await page.fill('#docs-search', 'nginx proxy_buffering');
    const hits = await page.locator('.docs-entry:visible').allTextContents();
    if (!hits.length || !hits.includes(await read())) throw new Error(`the search lists ${hits} and shows ${await read()}`);
    for (const [says, section] of [['More about backups', /^26\. Portability & Backups$/], ['See all the steps', /^25\. Uninstallation & Complete Removal$/]]) {
      await page.fill('#docs-search', 'nginx proxy_buffering');
      await page.click(`.docs-tools button:has-text("${says}")`);
      if (!section.test(await read()) || await page.locator('.docs-entry:visible').count() !== count) throw new Error(`${says} shows ${await read()}`);
      await inView('with ' + says);
    }

    // A narrow window has no list: the sections fold, below the two buttons
    await page.setViewportSize({ width: 700, height: 700 });
    if (await page.isVisible('#docs-contents')) throw new Error('the list is there in a narrow window');
    await page.$eval('#docs-container', (el) => { el.scrollTop = el.scrollHeight; });
    await inView('in a narrow window');
    const last = page.locator('.docs-container > .doc-accordion').last();
    await last.locator('summary').first().click();
    if (!await last.evaluate((one) => one.open)) throw new Error('a section does not open in a narrow window');
    await page.click('#factory-reset-btn');
    await page.waitForSelector('#factory-reset-modal', { state: 'visible', timeout: WAIT_MS });
    await page.click('#factory-reset-modal button:has-text("Cancel")');
    await page.waitForSelector('#factory-reset-modal', { state: 'hidden', timeout: WAIT_MS });
  });
});

test('the code in the Docs is colored, readable in Dark and Light, and is copied as it was', async ({ admin }) => {
  const source = fs.readFileSync(FUNCTION_FILE, 'utf8');
  await inDesigner(admin, {}, async (page) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
    await page.click('#docs-modal-btn');
    const blocks = await page.$$eval('#tab-docs pre', (all) => all.map((one) => ({ id: one.id, text: one.textContent, words: Object.fromEntries([...one.querySelectorAll('[class^="code-"]')].map((word) => [word.textContent, word.className.slice(5)])), kinds: new Set([...one.querySelectorAll('[class^="code-"]')].map((word) => word.className)).size })));
    if (blocks.length < 17) throw new Error(`only ${blocks.length} blocks`);
    for (const { id, text, kinds } of blocks) {
      if (!kinds) throw new Error(id + ' has no colors');
      const written = source.match(new RegExp(`id="${id}"[^>]*><code>([\\s\\S]*?)</code>`))[1];
      if (written.includes('{{')) continue;  // the server fills this one in
      const plain = await page.evaluate((markup) => { const box = document.createElement('template'); box.innerHTML = markup; return box.content.textContent; }, written);
      if (text !== plain) throw new Error(id + ' says something else than before');
    }
    const wordsOf = (id) => blocks.find((one) => one.id === id).words;
    for (const [id, word, kind] of [['doc-growth-animation-code', 'const', 'word'], ['doc-growth-animation-code', '128000', 'number'], ['doc-growth-animation-code', 'min', 'call'],
      ['doc-dom-observer-payload', "'context'", 'text'], ['doc-dom-observer-payload', 'messages', 'name'], ['so-radius-blunt', '!important', 'word'], ['so-radius-blunt', 'border-radius', 'call'], ['so-radius-robust', '#FFFF00', 'number'],
      ['doc-nginx-config', 'proxy_pass', 'word'], ['doc-webgl-template-code', 'uniform', 'word'], ['doc-webgl-template-code', 'vec3', 'word'], ['doc-webgl-template-code', 'smoothstep', 'call'], ['doc-minimal-template-code', 'const', 'word']]) {
      if (wordsOf(id)[word] !== kind) throw new Error(`${word} in ${id} is ${wordsOf(id)[word]}, not ${kind}`);
    }
    for (const light of [false, true]) {
      const poor = await page.evaluate((light) => {
        const was = document.body.classList.contains('light-mode');
        document.body.classList.toggle('light-mode', light);
        const found = [...document.querySelectorAll('#tab-docs pre, #tab-docs pre [class^="code-"]')].map((one) => [one.className, Color.contrast(Color.resolve(getComputedStyle(one).color), Color.resolve(getComputedStyle(one.closest('pre')).backgroundColor))]).filter(([, ratio]) => !(ratio >= 4.5));
        document.body.classList.toggle('light-mode', was);
        return [...new Set(found.map(String))];
      }, light);
      if (poor.length) throw new Error(`hard to read in ${light ? 'Light' : 'Dark'}: ${poor}`);
    }
    await page.evaluate(() => { document.getElementById('docs-search').value = ''; });
    await page.locator('.docs-entry').nth(21).click();
    await page.click('[data-item="doc-nginx-config"]');
    await waitFor('the copy', async () => { const got = await page.evaluate(() => navigator.clipboard.readText()); return got === blocks.find((one) => one.id === 'doc-nginx-config').text || got; });
  });
});

test('the search in the Docs leaves the sections with every word, opened, and an empty field brings all back', async ({ admin }) => {
  await inDesigner(admin, {}, async (page) => {
    await page.click('#docs-modal-btn');
    const sections = () => page.$$eval('.docs-container > .doc-accordion', (all) => { const shown = all.filter((s) => s.style.display !== 'none'); return { shown: shown.length, open: shown.filter((s) => s.open).length, all: all.length }; });
    if (!/five steps/.test(await page.innerText('#docs-first-steps'))) throw new Error('no first steps');
    await page.fill('#docs-search', 'nginx proxy_buffering');
    const found = await sections();
    if (!found.shown || found.shown >= found.all || found.open !== found.shown) throw new Error('nginx: ' + JSON.stringify(found));
    await page.fill('#docs-search', 'qqqq');
    if ((await sections()).shown || !await page.isVisible('#docs-search-none')) throw new Error('it finds qqqq');
    await page.fill('#docs-search', '');
    const back = await sections();
    if (back.shown !== back.all || back.open !== 1) throw new Error('back: ' + JSON.stringify(back));
  });
});

test('on a touch screen a card shows its buttons, and in a low window the whole designer scrolls', async ({ admin }) => {
  await saveLibrary(admin, { snapshots: [themeFile('One')] });
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: !IN_FIREFOX || undefined });
  try {
    if (COOKIE_SESSIONS) await signInBrowser(context, ACCOUNTS.get(admin));
    await context.addCookies([{ name: 'token', value: admin, url: BASE }]);
    const page = await context.newPage();
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#snapshot-list .preset-btn', { timeout: WAIT_MS });
    const { button, height } = await page.evaluate(() => ({ button: getComputedStyle(document.querySelector('.delete-snapshot')).opacity, height: document.documentElement.scrollHeight }));
    if (!IN_FIREFOX && button !== '1') throw new Error('the buttons are at ' + button);
    if (height < 600) throw new Error('the page is only as high as the window: ' + height);
  } finally {
    await leaveInstanceClean(admin);
  }
});

// The designer on a phone
async function onPhone(admin, { flags = {}, library = {}, width = 390, height = 844 }, run) {
  await saveTheme(admin, markerTheme('instance', flags));
  await saveLibrary(admin, { snapshots: [], ...library });
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: !IN_FIREFOX || undefined });
  try {
    if (COOKIE_SESSIONS) await signInBrowser(context, ACCOUNTS.get(admin));
    await context.addCookies([{ name: 'token', value: admin, url: BASE }]);
    const page = await context.newPage();
    await page.goto(BASE + ROUTE);
    await page.waitForSelector('#theme-designer-container', { timeout: WAIT_MS });
    await settle(2500);  // it saves the theme it opened with
    await run(page);
  } finally {
    await context.close();
    await leaveInstanceClean(admin);
  }
}
const described = (name) => ({ ...themeFile(name), author: 'Somebody', description: 'A long description, which a finger on the card brings up for a moment. '.repeat(3) });

test('on a phone the dialog a card opens is on the screen, at 360 and at 390', async ({ admin }) => {
  for (const width of [360, 390]) await onPhone(admin, { width, library: { snapshots: [described('One'), described('Two')] } }, async (page) => {
    for (const name of ['One', 'Two']) {
      await page.tap(galleryCard('#snapshot-list', name) + ' .card-apply');
      await showsDialog(page, '#sync-modal');
      await settle(600);  // the tip fades out
      const at = await page.$eval('#sync-modal > div', (panel) => { const { left, right } = panel.getBoundingClientRect(); return { window: innerWidth, left, right }; });
      if (at.window !== width || at.left < 0 || at.right > width) throw new Error(`${name} at ${width}: ${JSON.stringify(at)}`);
      await page.tap('#sync-cancel-btn');
    }
  });
});

test('a finger brings up no tip, and Tab and the mouse still do', async ({ admin }) => {
  await onPhone(admin, {}, async (page) => {
    await page.tap('#save-snapshot-btn');
    await showsDialog(page, '#save-modal');
    await page.keyboard.press('Escape');
    await settle(400);
    if (await tooltipText(page)) throw new Error('after a dialog closes there is a tip: ' + await tooltipText(page));
    await page.keyboard.press('Tab');
    if (!await tooltipText(page)) throw new Error('Tab brings up none');
    if (IN_FIREFOX) return;  // its mouse is a finger too once there is touch
    await page.hover('#theme-sort-btn');
    if (await tooltipText(page) !== 'Default Sort') throw new Error('the mouse brings up: ' + await tooltipText(page));
  });
});

testInChrome('on a phone a card\'s buttons are large enough and apart, and the tools of a gallery fit with its search open', async ({ admin }) => {
  const linked = (name) => ({ ...themeFile(name), updateUrl: 'https://example.test/a.json' });
  for (const width of [360, 390]) await onPhone(admin, { width, library: { snapshots: ['One', 'Two', 'Three', 'Four'].map(linked) } }, async (page) => {
    const wrong = await page.evaluate(() => {
      // The size of what answers to a finger around each button's middle
      const reach = (button, dx, dy) => {
        const { left, top, width, height } = button.getBoundingClientRect(), x = left + width / 2, y = top + height / 2;
        let steps = 0;
        while (document.elementFromPoint(x + dx * (steps + 1), y + dy * (steps + 1))?.closest('.snapshot-action') === button) steps++;
        return steps;
      };
      return [...document.querySelectorAll('#snapshot-list .snapshot-action')].map((button) => {
        const wide = reach(button, 1, 0) + reach(button, -1, 0) + 1, high = reach(button, 0, 1) + reach(button, 0, -1) + 1;
        return [button.closest('.preset-btn').getAttribute('aria-label'), button.getAttribute('aria-label'), wide, high];
      }).filter(([, , wide, high]) => wide < 30 || high < 27);
    });
    if (wrong.length) throw new Error('too small: ' + JSON.stringify(wrong));
    for (const gallery of ['theme', 'community']) {
      await page.tap(`#${gallery}-search-toggle-btn`);
      await settle(500);
      const out = await page.$eval(`#${gallery}-search-input`, (input) => [...input.closest('.section-title').querySelectorAll('button, input')]
        .filter((one) => one.checkVisibility()).filter((one) => { const { left, right } = one.getBoundingClientRect(); return left < 0 || right > innerWidth; }).map(({ id }) => id));
      if (out.length) throw new Error(`off the screen at ${width}: ${out}`);
    }
    await page.tap('#tab-btn-lch');
    const small = await page.$$eval('.var-hex, #tab-lch .var-name, .owui-code-btn', (all) => all.filter((one) => one.checkVisibility() && one.getBoundingClientRect().height < 30).map((one) => one.className));
    if (small.length) throw new Error('small: ' + small);
  });
});

test('when a phone\'s keyboard makes the window low, the field typed in stays in sight, and when it goes too', async ({ admin }) => {
  await onPhone(admin, {}, async (page) => {
    await page.tap('#tab-btn-lch');
    await page.evaluate(() => document.getElementById('manual-overrides-editor').scrollIntoView({ block: 'center' }));
    await page.tap('#manual-overrides-editor');
    for (const height of [480, 844]) {
      await page.setViewportSize({ width: 390, height });
      await settle(600);
      const at = await page.$eval('#manual-overrides-editor', (field) => {
        const { left, top, width, height } = field.getBoundingClientRect(), y = (Math.max(top, 0) + Math.min(top + height, innerHeight)) / 2;
        return { top, height, focused: field === document.activeElement, seen: document.elementFromPoint(left + width / 2, y) === field };
      });
      if (!at.focused || !at.seen) throw new Error(`at ${height}: ${JSON.stringify(at)}`);
    }
  });
});

const focusedId = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('aria-label') || document.activeElement.tagName);
const expectFocus = (page, what, id) => waitFor(what, async () => await focusedId(page) === id || focusedId(page), 4000);
const expectSaid = (page, what, text) => waitFor(what, async () => await page.textContent('#said') === text || page.textContent('#said'), 4000);

test('the search and the filter of a gallery work by keyboard: where the focus goes, what is open and chosen, and how many cards are left', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Reef'), themeFile('Ember'), themeFile('Plain', { paletteEnabled: false })] } }, async (page) => {
    await page.focus('#theme-search-toggle-btn');
    await page.keyboard.press('Enter');
    await expectFocus(page, 'the open search field', 'theme-search-input');
    await page.keyboard.type('ree');
    await expectSaid(page, 'what the search found', '1 of 3 shown');
    await page.keyboard.type('zz');
    await expectSaid(page, 'a search without a match', 'Nothing found');
    await page.keyboard.press('Escape');
    await expectFocus(page, 'after Escape in the search', 'theme-search-toggle-btn');

    const filter = '#tag-filter-toggle-btn', expanded = () => page.getAttribute(filter, 'aria-expanded');
    const pressed = () => page.$$eval('#tag-filter-dropdown [aria-pressed="true"]', (all) => all.map((one) => one.dataset.filter).join());
    if (await expanded() !== 'false' || await pressed() !== 'all') throw new Error(`at first: ${await expanded()}, ${await pressed()}`);
    await page.focus(filter);
    await page.keyboard.press('Enter');
    if (await expanded() !== 'true') throw new Error('the open menu says it is closed');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expectFocus(page, 'after Escape in the menu', 'tag-filter-toggle-btn');
    if (await expanded() !== 'false' || await page.isVisible('#tag-filter-dropdown')) throw new Error('Escape leaves the menu open');
    await page.keyboard.press('Enter');
    await page.focus('#tag-filter-dropdown [data-filter="palette"]');
    await page.keyboard.press('Enter');
    await expectFocus(page, 'after a choice', 'tag-filter-toggle-btn');
    if (await expanded() !== 'false' || await pressed() !== 'palette') throw new Error(`after a choice: ${await expanded()}, ${await pressed()}`);
    await expectSaid(page, 'what the filter found', '2 of 3 shown');
  });
});

test('the focus stays near after the last Undo, the last Redo and a check for updates, and a delete is said', async ({ admin }) => {
  const snippets = [{ name: 'Snippet One', code: 'a {}' }, { name: 'Snippet Two', code: 'b {}' }];
  const library = { snapshots: [{ ...themeFile('Reef'), updateUrl: 'https://example.test/reef.json' }, themeFile('Ember')], css_presets: snippets };
  await inDesigner(admin, { library }, async (page) => {
    await page.context().route('https://example.test/**', (route) => route.fulfill({ json: themeFile('Reef'), headers: { 'Access-Control-Allow-Origin': '*' } }));
    await page.focus('#check-updates-btn');
    await page.keyboard.press('Enter');
    await waitFor('the check', async () => /up to date/.test(await page.textContent('#said')) || page.textContent('#said'));
    await expectFocus(page, 'after the check', 'check-updates-btn');

    await page.click('#tab-btn-bg');
    for (let i = 0; i < 2; i++) { await page.click('#gradient-add-stop-btn'); await settle(300); }
    await page.focus('#undo-btn');
    for (let i = 0; i < 5 && await page.isEnabled('#undo-btn'); i++) { await page.keyboard.press('Enter'); await settle(300); }
    await expectFocus(page, 'after the last Undo', 'redo-btn');
    for (let i = 0; i < 5 && await page.isEnabled('#redo-btn'); i++) { await page.keyboard.press('Enter'); await settle(300); }
    await expectFocus(page, 'after the last Redo', 'undo-btn');

    await page.click('#tab-btn-themes');
    await deleteCard(page, '#snapshot-list', 'Ember');
    await expectSaid(page, 'the deleted theme', 'Deleted Ember');
    await page.click('#tab-btn-custom');
    await deleteCard(page, '#css-preset-gallery', 'Snippet One', '#delete-css-modal', '#confirm-delete-css-btn');
    await expectSaid(page, 'the deleted snippet', 'Deleted Snippet One');
  });
});

test('the pads of a gradient say where a point is, the looks go by the arrows, and Escape closes a web address', async ({ admin }) => {
  const points = [[10, 20], [30, 40], [50, 60]].map(([x, y]) => ({ color: '#112233', x, y, spread: 50 }));
  const flags = { gradientEnabled: true, gradientType: 'mesh', gradientMeshPoints: points, gradientStops: [{ color: '#ff0000', position: 0 }, { color: '#0000ff', position: 100 }] };
  await inDesigner(admin, { flags }, async (page) => {
    await page.click('#tab-btn-bg');
    await page.focus('#mesh-editor-pad');
    for (const [key, says] of [['Tab', 'Point 1 of 3, #112233, at 10%, 20%'], ['Tab', 'Point 2 of 3, #112233, at 30%, 40%'],
      ['ArrowRight', 'Point 2 of 3, #112233, at 31%, 40%'], ['Delete', 'Point removed, 2 left']]) {
      await page.keyboard.press(key);
      await expectSaid(page, `${key} on the mesh`, says);
    }
    await page.click('[data-gtype="radial"]');
    await page.focus('#radial-xy-pad');
    for (const [key, says] of [['ArrowRight', 'Center at 51%, 50%'], ['Shift+ArrowDown', 'Center at 51%, 55%'], ['Home', 'Center at 50%, 50%']]) {
      await page.keyboard.press(key);
      await expectSaid(page, `${key} on the center`, says);
    }

    await page.click('#tab-btn-surfaces');
    const looks = await page.$$eval('.surface-look', (all) => all.map((one) => one.dataset.look));
    const look = () => page.evaluate(() => [document.activeElement.dataset.look, [...document.querySelectorAll('.surface-look')].filter((one) => one.tabIndex === 0 && one.getAttribute('aria-checked') === 'true').map((one) => one.dataset.look)].join());
    await page.click(`.surface-look[data-look="${looks[1]}"]`);
    for (const [key, next] of [['ArrowRight', 2], ['ArrowLeft', 1], ['ArrowUp', 0], ['ArrowLeft', looks.length - 1]]) {
      await page.keyboard.press(key);
      if (await look() !== `${looks[next]},${looks[next]}`) throw new Error(`${key} went to ${await look()}, not ${looks[next]}`);
    }
    if (await page.locator('.surface-look[tabindex="0"]').count() !== 1) throw new Error('the looks take more than one stop');

    await page.click('#tab-btn-backgrounds');
    const address = page.locator('#tab-backgrounds [data-control="address"]').first();
    await address.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.type('https://example.test/a.jpg');
    await page.keyboard.press('Escape');
    if (await page.locator('#tab-backgrounds .bg-address:visible').count()) throw new Error('Escape leaves the web address open');
    if (await address.getAttribute('aria-expanded') !== 'false' || !await address.evaluate((one) => one === document.activeElement)) throw new Error('the focus is not on its button');
  });
});

test('Overwrite is asked in red and Apply in blue, and saving a theme has one name', async ({ admin }) => {
  await inDesigner(admin, { library: { snapshots: [themeFile('Reef')] } }, async (page) => {
    const look = (dialog) => page.$eval(dialog, (one) => ['.modal-panel-danger', '.modal-icon-danger', '.btn-danger'].map((part) => Boolean(one.querySelector(part))).join());
    await page.click(galleryCard('#snapshot-list', 'Reef') + ' .update-snapshot');
    await showsDialog(page, '#overwrite-modal');
    if (await look('#overwrite-modal') !== 'true,true,true') throw new Error('Overwrite: ' + await look('#overwrite-modal'));
    await page.keyboard.press('Escape');

    const names = [await page.getAttribute('#save-snapshot-btn', 'aria-label')];
    await page.click('#save-snapshot-btn');
    names.push(await page.textContent('#save-modal-title'));
    await page.keyboard.press('Escape');
    if (new Set(names).size !== 1) throw new Error('names: ' + names);

    await page.click('#import-json-btn');
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#import-file-trigger-btn')]);
    await chooser.setFiles({ name: 'new.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(themeFile('New'))) });
    await showsDialog(page, '#ask-modal');
    if (await look('#ask-modal') !== 'false,false,false') throw new Error('Apply: ' + await look('#ask-modal'));
    await page.click('#ask-modal [data-dismiss]');
    // A question that comes after it is red again
    await page.click('#draft-switch');
    await designerControls(page).setHue('20');
    await page.click('#draft-discard-btn');
    await showsDialog(page, '#ask-modal');
    if (await look('#ask-modal') !== 'true,true,true') throw new Error('Discard: ' + await look('#ask-modal'));
    await answerYes(page);
  });
});

// ── The Themes widget ──

const WIDGET = '7b3f6a52-0c1d-5e8b-9a47-5d2c64e1f0a9';
const widgetFor = (token) => api('GET', `/api/v1/artifacts/${WIDGET}`, undefined, token);
const expectWidget = (token, there) => waitFor(`the widget ${there ? 'is there' : 'is gone'}`, async () => {
  const { status, json } = await widgetFor(token);
  return (status === 200 && json?.title === 'Themes') === there || status;
});

// Chrome gives a sealed frame a process of its own, where Playwright doesn't always see it or its requests
async function withSealedFramesInReach(run) {
  const usual = browser;
  browser = await launch(['--disable-site-isolation-trials']);
  try { await run(); } finally {
    await browser.close();
    browser = usual;
  }
}

// Two themes and a picture, as this project's repository would send them
async function withWidgetThemes(page) {
  const palette = (h) => ({ h, c: 60, l: 20, card: `card-${h}.webp` });
  const listed = (name, file, h) => ({ name, file, description: `About ${name}`, category: 'Tests', modes: { dark: palette(h), light: palette(h + 1) } });
  const cors = { 'Access-Control-Allow-Origin': '*' };
  const asked = [];
  await page.context().route('https://raw.githubusercontent.com/**', (route) => {
    const path = new URL(route.request().url()).pathname.split('/main/')[1];
    asked.push(path);
    if (path === 'docs/catalog.json') return route.fulfill({ json: { themes: [listed('Widget Reef', 'widget_reef.json', 200), listed('Widget Ember', 'widget_ember.json', 20)] }, headers: cors });
    const theme = { 'themes/widget_reef.json': ['Widget Reef', 200], 'themes/widget_ember.json': ['Widget Ember', 20] }[path];
    if (!theme) return route.fulfill({ status: 404, headers: cors });
    const [name, h] = theme, file = themeFile(name);
    const colored = (mode, hue) => ({ ...file[mode], h: hue, c: 60, l: 20, paletteEnabled: true });
    return route.fulfill({ json: { ...file, name, dark: colored('dark', h), light: colored('light', h + 1) }, headers: cors });
  });
  return asked;
}
const ownState = async (token) => (await api('GET', ROUTE + '/me/state.json', undefined, token)).json;
const ownLibrary = (page) => page.evaluate(async (route) => {
  const page = await (await fetch(route + '?scope=me')).text();
  return [...page.matchAll(/Widget (?:Reef|Ember)/g)].length;
}, ROUTE);

test('the Themes widget puts a theme on for one person, marks it, and Undo brings back what was there', ({ admin, user }) => withSealedFramesInReach(async () => {
  if (!await since('0.14.1')) {
    await setValves(admin, { show_themes_widget: true });
    const page = await openPage({ token: user });
    await page.goto(BASE + '/');
    await loaderReady(page);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
    return setValves(admin, {});
  }
  await removePersonalTheme(user);
  await saveTheme(admin, markerTheme('house'));
  try {
    await setValves(admin, { show_themes_widget: false });
    await expectWidget(user, false);
    // On from the start
    await setValves(admin, {});
    await expectWidget(user, true);
    if ((await widgetFor(user)).json.write_access) throw new Error('a user may change it');
    await api('POST', '/api/v1/users/user/settings/update', { ui: { version, homeWidgets: [{ id: WIDGET, x: 0, h: 3 }] } }, user);
    const page = await openPage({ token: user });
    const asked = await withWidgetThemes(page);
    // The hidden designer is gone with its answer: whatever it still waits for then is an error in the console
    const noise = [], needless = [];
    page.on('console', (message) => { if (/^\[Theme Pro\]/.test(message.text())) noise.push(message.text().slice(0, 200)); });
    page.on('request', (request) => { if (!request.isNavigationRequest() && /widget=1/.test(request.frame()?.url() ?? '') && !/theme-designer|\/auths\/|\/themes\/|\/assets\/|\/static\//.test(request.url())) needless.push(request.url()); });
    await page.goto(BASE + '/');
    const tile = page.frameLocator(`iframe[srcdoc*="artifacts/view"]`).frameLocator('iframe');
    const card = (name) => tile.locator('.card', { hasText: name });
    await card('Widget Reef').waitFor({ timeout: WAIT_MS });
    await waitFor('a picture of a theme', () => asked.includes('docs/cards/card-200.webp') || 'asked for: ' + asked);
    if (await tile.locator('#undo').isVisible()) throw new Error('Undo is there before anything was put on');

    // The page can wear a theme a moment before the hidden designer is done with the gallery
    const isOn = (name) => waitFor(`${name} is marked`, async () => (await card(name).getAttribute('aria-pressed') === 'true' && !await page.locator('#owui-tdp-wearing').count()) || await tile.locator('#status').textContent());
    const wears = (h) => waitFor(`hue ${h} is worn`, async () => { const state = await ownState(user); return state?.dark?.h === h || state?.dark?.h || 'none'; });
    await card('Widget Reef').click();
    await wears(200);
    await isOn('Widget Reef');
    const state = await ownState(user);
    if (state.light.h !== 201) throw new Error('Light has not its own: ' + state.light.h);
    await expectParts(page, { vars: '' }, 'the instance theme goes');
    if ((await savedState(admin)).dark.h !== 250) throw new Error('the instance theme changed too');
    if (await page.locator('#owui-tdp-wearing').count()) throw new Error('the hidden designer stays');

    await card('Widget Ember').click();
    await wears(20);
    await isOn('Widget Ember');
    if (await card('Widget Reef').getAttribute('aria-pressed') !== 'false') throw new Error('both are marked');
    await tile.locator('#undo').click();
    await wears(200);
    await isOn('Widget Reef');
    await tile.locator('#undo').waitFor({ state: 'hidden', timeout: WAIT_MS });

    // Once more a theme that the gallery has, and a new one that Undo takes out again
    const before = await ownLibrary(page);
    await card('Widget Reef').click();
    await waitFor('a click on the theme that is on says so', async () => /is on$/.test(await tile.locator('#status').textContent()));
    if (await tile.locator('#undo').isVisible()) throw new Error('Undo comes with a theme that was on');
    await card('Widget Ember').click();
    await isOn('Widget Ember');
    await tile.locator('#undo').click();
    await isOn('Widget Reef');
    await card('Widget Ember').click();
    await isOn('Widget Ember');
    await tile.locator('#undo').click();
    await isOn('Widget Reef');
    if (await ownLibrary(page) !== before) throw new Error('a theme of the gallery came twice');
    await removePersonalTheme(user);
    await expectParts(page, { vars: 'house' }, 'the instance theme is back');
    await waitFor('the widget hears of it', async () => await card('Widget Reef').getAttribute('aria-pressed') === 'false');
    await card('Widget Ember').click();
    await wears(20);
    await isOn('Widget Ember');
    await tile.locator('#undo').click();
    await expectParts(page, { vars: 'house' }, 'back on the instance theme after Undo');
    await page.locator('#owui-tdp-wearing').waitFor({ state: 'detached', timeout: WAIT_MS });
    if (await ownLibrary(page) !== before) throw new Error('Undo leaves the new theme in the gallery');
    if (noise.length || needless.length) throw new Error(`the console says ${JSON.stringify(noise)}, and the hidden designer asks for ${JSON.stringify([...new Set(needless)])}`);
    if (page.errors.length) throw new Error('page errors: ' + page.errors.join(' | '));
  } finally {
    await setValves(admin, {});
    await api('POST', '/api/v1/users/user/settings/update', { ui: { version, homeWidgets: [] } }, user);
    await removePersonalTheme(user);
    await leaveInstanceClean(admin);
  }
}));

test('the Themes widget comes and goes with its settings and the function, and what an admin set for it stays', async ({ admin, user }) => {
  if (!await since('0.14.1')) return;
  const toggle = () => api('POST', `/api/v1/functions/id/${FUNCTION_ID}/toggle`, undefined, admin);
  try {
    for (const missing of [{ show_themes_widget: false }, { allow_personal_themes: false }, { enable_community_themes: false }, { allowed_import_domains: 'example.com' }]) {
      await setValves(admin, { show_themes_widget: true });
      await expectWidget(user, true);
      await setValves(admin, { show_themes_widget: true, ...missing });
      await expectWidget(user, false);
    }
    await setValves(admin, { show_themes_widget: true, allowed_import_domains: 'githubusercontent.com' });
    await expectWidget(user, true);
    const { version_id: first } = (await widgetFor(admin)).json;
    // For admins alone, and as an older version of the function left it
    const closed = await api('POST', `/api/v1/artifacts/${WIDGET}/access/update`, { access_grants: [] }, admin);
    if (closed.status !== 200) throw new Error('its access could not be changed: ' + closed.status);
    await expectWidget(user, false);
    await installFunction(admin);
    await setValves(admin, { show_themes_widget: true });
    await expectWidget(admin, true);
    if ((await widgetFor(user)).status === 200) await setValves(admin, { show_themes_widget: true });
    await toggle();
    await expectWidget(admin, false);
    await toggle();
    await expectWidget(user, true);
    if ((await widgetFor(admin)).json.version_id === first) throw new Error('it is still the first one');
  } finally {
    const { is_active: isOn } = (await api('GET', `/api/v1/functions/id/${FUNCTION_ID}`, undefined, admin)).json;
    if (!isOn) await toggle();
    await setValves(admin, {});
  }
  await expectWidget(admin, true);
});

test('only the Themes widget can ask for a theme, and only for one of the repository', ({ admin, user }) => withSealedFramesInReach(async () => {
  if (!await since('0.14.1')) return;
  await removePersonalTheme(user);
  try {
    await setValves(admin, { show_themes_widget: true });
    await expectWidget(user, true);
    const page = await openPage({ token: user });
    const asked = await withWidgetThemes(page);
    await page.goto(BASE + `/artifacts/${WIDGET}`);
    const all = page.frameLocator('iframe[srcdoc*="artifacts/view"]').frameLocator('iframe');
    await all.locator('.card').nth(1).waitFor({ timeout: WAIT_MS });
    await all.locator('#search').fill('ember');
    if (await all.locator('.card:visible').count() !== 1) throw new Error('the search finds something else');

    // The widget's own page, with names that are no theme's
    const widget = page.frames().find((frame) => /artifacts\/view/.test(frame.url()));
    const ask = (frame, file) => frame.evaluate((name) => new Promise((resolve) => {
      addEventListener('message', ({ data }) => { if (data?.tdpWidgetSays?.id === name) resolve(data.tdpWidgetSays.error || 'done'); });
      parent.parent.postMessage({ tdpWidget: { id: name, action: 'wear', file: name } }, '*');
      setTimeout(() => resolve('silence'), 15000);
    }), file);
    for (const file of ['../widget_reef.json', 'https://example.com/a.json', '']) {
      const answer = await ask(widget, file);
      if (!/no such theme/.test(answer)) throw new Error(`${file} is answered with ${answer}`);
    }
    // Another sealed page in the same place, and this page itself
    await page.evaluate(() => {
      const other = document.createElement('iframe');
      other.id = 'other';
      other.srcdoc = '<iframe sandbox="allow-scripts" srcdoc="<p>other</p>"></iframe>';
      document.body.append(other);
    });
    await page.frameLocator('#other').frameLocator('iframe').locator('p').waitFor();
    const other = (await Promise.all(page.frames().map(async (frame) => [frame, frame.url() === 'about:srcdoc' && await frame.evaluate(() => document.body.textContent).catch(() => '')]))).find(([, text]) => text && text.trim() === 'other')[0];
    const answers = await Promise.all([ask(other, 'widget_reef.json'), ask(page.mainFrame(), 'widget_reef.json')]);
    if (answers.some((answer) => answer !== 'silence')) throw new Error('others are answered: ' + answers);
    // The hidden designer listens to a page of Open WebUI's alone
    const hidden = await page.evaluate((src) => new Promise((resolve) => {
      const sealed = document.createElement('iframe');
      sealed.sandbox = 'allow-scripts';
      sealed.srcdoc = `<iframe src="${src}"></iframe><script>addEventListener('message', ({ data }) => parent.postMessage({ heard: data }, '*'))<\/script>`;
      addEventListener('message', ({ data }) => { if (data?.heard) resolve(data.heard); });
      document.body.append(sealed);
      setTimeout(() => resolve(null), 6000);
    }), `${BASE}${ROUTE}?scope=me&widget=1`);
    if (hidden) throw new Error('a sealed page can open the hidden designer: ' + JSON.stringify(hidden));
    if (asked.some((path) => path.startsWith('themes/'))) throw new Error('a theme was asked for: ' + asked);
    if ((await ownState(user))?.dark) throw new Error('a theme was saved');
  } finally {
    await setValves(admin, {});
    await removePersonalTheme(user);
  }
}));

// ── Run ──

(async () => {
  const { chromium, firefox } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
  console.log(`Open WebUI at ${BASE}`);
  const health = await fetch(BASE + '/health').catch(() => null);
  if (!health || !health.ok) throw new Error('Open WebUI is not up at ' + BASE);
  COOKIE_SESSIONS = await detectCookieSessions();
  const tokens = await setUpAccounts();
  await installFunction(tokens.admin);
  launch = (args = []) => IN_FIREFOX ? firefox.launch() : chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...args] });
  browser = await launch();
  // When a network interface comes or goes, as with any container that starts
  // or stops on this machine, Chrome cuts off whatever it is loading
  let networkChanged = false;
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await newContext(options);
    context.on('requestfailed', (r) => { networkChanged ||= r.failure()?.errorText === 'net::ERR_NETWORK_CHANGED'; });
    return context;
  };
  const only = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
  // PART=2/6 is every sixth test from the second on, for a run on several instances at once
  const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
  let failed = 0;
  for (const [i, t] of tests.entries()) {
    if ((only && !only.test(t.name)) || i % parts !== part - 1) continue;
    const started = Date.now();
    try {
      for (let tries = 1; ; tries++) {
        networkChanged = false;
        try {
          await renew(tokens);
          await t.fn(tokens);
          break;
        } catch (e) {
          if (!networkChanged || tries === 3) throw e;
          console.log(`  again ${t.name}: this machine's network changed while it ran`);
          for (const context of browser.contexts()) await context.close();
        }
      }
      console.log(`  ok    ${t.name} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
    } catch (e) {
      failed++;
      console.log(`  FAIL  ${t.name}\n        ${e.message}`);
    } finally {
      for (const context of browser.contexts()) await context.close();
    }
  }
  await browser.close();
  console.log(failed ? `\n${failed} failed` : '\nAll passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
