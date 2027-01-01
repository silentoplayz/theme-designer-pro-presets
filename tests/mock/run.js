#!/usr/bin/env node
/**
 * Tests of the website's mock Open WebUI (docs/assets/mock/ and preview.js), in
 * the Studio, in a real browser. They need no Open WebUI.
 *
 *   node tests/mock/run.js [part ...]       all parts, or those named: calendar library
 *   ONLY='words of a name', TEST_BROWSER=firefox, PLAYWRIGHT_MODULE=path, HEADED=1, TEST_TIME=2026-06-17T00:03:00Z
 *
 * Each file beside this one exports tests: { 'what it does': async (t) => { ... } }.
 * A test gets a fresh page:
 *   t.page              Playwright's page of the Studio
 *   t.mock()            the mock's frame, once it is ready. Ask again after a rebuild
 *   t.open(name, params) opens a page of the mock and returns the frame
 *   t.mode('light')     picks a mode, and returns the frame
 *   t.rebuilt(what, fn) does what builds the frame anew, waits for that and returns it
 *   t.until(what, fn)   waits until fn returns true, and says what it returned last
 *   t.designer(tab, of)  opens Settings > Themes, of: 'p' for one's own or 'a' for the instance's, and returns the
 *                       designer's own frame with that tab of it open, such as 'lch'
 *   t.put(at, css, value)  moves a slider or fills a field of a frame or the page
 *   t.is(what, got, want)
 *   t.contents          what docs/assets/mock/contents/ holds, as the mock is given it
 */
const fs = require('fs');
const http = require('http');
const path = require('path');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

const ROOT = path.join(__dirname, '..', '..');
const RAW = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const contents = JSON.parse(/^window\.TDPMock\.contents = ([\s\S]*);$/m.exec(fs.readFileSync(path.join(ROOT, 'docs', 'assets', 'mock', 'contents.js'), 'utf8'))[1]);

let repoFiles = null;
const REPO_FILES = () => repoFiles ||= require('child_process').execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((file) => file && fs.existsSync(path.join(ROOT, file)));

function serve() {
  const server = http.createServer((req, res) => {
    let file = path.join(ROOT, 'docs', decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (file.endsWith(path.sep)) file += 'index.html';
    fs.readFile(file, (error, data) => {
      res.writeHead(error ? 404 : 200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function until(what, check, ms = 8000) {
  const end = Date.now() + ms;
  let last;
  for (;;) {
    last = await check().catch((e) => e.message);
    if (last === true) return;
    if (Date.now() > end) throw new Error(`${what}: ${JSON.stringify(last)}`);
    await new Promise((r) => setTimeout(r, 60));
  }
}

// In a narrower window the Studio scales the frame down, and Playwright's clicks miss in Chrome
async function setUp(browser, base, size) {
  const context = await browser.newContext({ viewport: size || { width: 1900, height: 1100 }, colorScheme: 'dark' });
  await context.route(RAW + '**', (route) => {
    const file = path.join(ROOT, decodeURIComponent(route.request().url().slice(RAW.length).split('?')[0]));
    return fs.existsSync(file) ? route.fulfill({ path: file, headers: { 'Access-Control-Allow-Origin': '*' } }) : route.fulfill({ status: 404, body: '' });
  });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|raw\.githubusercontent)/, (route) => route.abort());
  // GitHub's list of the repository, out of the files that are here
  await context.route('https://api.github.com/repos/silentoplayz/theme-designer-pro-presets/git/trees/**', (route) => route.fulfill({ json: { tree: REPO_FILES().map((file) => ({ type: 'blob', path: file, size: fs.statSync(path.join(ROOT, file)).size })) }, headers: { 'Access-Control-Allow-Origin': '*' } }));
  // TEST_TIME runs everything as if it were that time
  // (only the date moves: Playwright's own clock would replace the timers and the drawing too)
  if (process.env.TEST_TIME) await context.addInitScript((by) => {
    const Real = Date;
    window.Date = class extends Real { constructor(...args) { super(...(args.length ? args : [Real.now() + by])); } static now() { return Real.now() + by; } };
  }, new Date(process.env.TEST_TIME) - Date.now());
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // 2152398850 is Firefox's number for a download that ended because the page was left
  // juggler is Playwright's own part of Firefox, which reports a worker whose page is reloaded while it loads
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|NS_ERROR|Failed to load resource|status=2152398850|chrome:\/\/juggler\//.test(m.text())) errors.push(m.text()); });
  await page.goto(base + 'studio/');
  // The Studio builds its first frame anew once its presets are there, so the
  // frame has to stay the same for a moment
  const mock = async () => {
    let found, since = 0;
    await until('the mock', async () => {
      for (const frame of page.frames().slice(1).reverse()) {
        if (!await frame.evaluate(() => Boolean(window.__tdpPages && window.innerWidth)).catch(() => false)) continue;
        if (frame !== found) { found = frame; since = Date.now(); }
        return Date.now() - since > 400 || 'still changing';
      }
      return 'no frame';
    }, 15000);
    return found;
  };
  return {
    page, mock, until, errors, context, contents,
    async open(name, params) { const frame = await mock(); await frame.evaluate(([n, p]) => { window.__tdpPages.open(n, p); }, [name, params]); return frame; },
    async designer(tab, of = 'p') {
      const frame = await mock();
      if (!await frame.evaluate((id) => !!document.querySelector(`.set-item.active[data-tab="${id}"]`) && window.__tdpDialogs.designer.isOpen, `${of}:Themes`)) await frame.evaluate((id) => window.__tdpDialogs.settings(id), `${of}:Themes`);
      await until('the designer', async () => (await frame.evaluate(() => window.__tdpDialogs.designer.isReady)) || 'not there', 20000);
      const inner = await (await frame.waitForSelector('.set-designer iframe')).contentFrame();
      if (tab) await inner.evaluate((name) => document.getElementById('tab-btn-' + name).click(), tab);
      return inner;
    },
    put: (at, css, value) => at.evaluate(([c, v]) => { const e = document.querySelector(c); e.value = v; for (const type of ['input', 'change']) e.dispatchEvent(new Event(type, { bubbles: true })); }, [css, value]),
    async rebuilt(what, change) {
      await (await mock()).evaluate(() => { window.__old = true; });
      await change();
      await until(what, async () => (await (await mock()).evaluate(() => !window.__old)) || 'the old one');
      return mock();
    },
    async mode(key) {
      await page.locator(`button[data-mode="${key}"]`).first().click();
      await until('the mode', async () => (await (await mock()).evaluate(() => document.documentElement.dataset.theme)) === key || 'the other');
      return mock();
    },
    is(what, got, want) { if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what} is ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); },
  };
}

(async () => {
  const asked = process.argv.slice(2);
  const files = fs.readdirSync(__dirname).filter((f) => f.endsWith('.js') && f !== 'run.js' && (!asked.length || asked.includes(f.slice(0, -3))));
  const server = await serve(), base = `http://127.0.0.1:${server.address().port}/`;
  const kind = process.env.TEST_BROWSER || 'chromium';
  const browser = await playwright[kind].launch({ headless: !process.env.HEADED, ...(kind === 'chromium' ? {
    channel: process.env.CHROME_CHANNEL || 'chrome',
    // With the sandboxed frame in a process of its own, a click right after the
    // page around it scrolled goes by the old position and is lost
    args: ['--disable-features=IsolateSandboxedIframes'],
  } : {}) });
  const tests = files.flatMap((file) => Object.entries(require(path.join(__dirname, file))).map(([name, run]) => ({ name: `${file.slice(0, -3)}: ${name}`, run, size: run.size })))
    .filter(({ name }) => !process.env.ONLY || name.includes(process.env.ONLY));
  let failed = 0;
  const waiting = [...tests];
  await Promise.all(Array.from({ length: Math.min(4, tests.length) }, async () => {
    for (let test; (test = waiting.shift());) {
      let t;
      try {
        t = await setUp(browser, base, test.size);
        await test.run(t);
        if (t.errors.length) throw new Error('the page reported: ' + t.errors[0]);
        console.log('  ok    ' + test.name);
      } catch (e) {
        failed++;
        // VERBOSE=1 also says what a click waited for
        console.log(`  FAIL  ${test.name}\n        ${process.env.VERBOSE ? e.stack.split('\n').slice(0, 24).join('\n        ') : e.message.split('\n')[0]}`);
      }
      if (t) await t.context.close();
    }
  }));
  await browser.close();
  server.close();
  console.log(failed ? `\n${failed} of ${tests.length} failed` : `\nAll ${tests.length} passed`);
  process.exit(failed ? 1 : 0);
})();
