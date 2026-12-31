#!/usr/bin/env node

/**
 * The scripts that take in themes and describe the gallery
 *
 * Gives process-submission.js issues as people write them, and holds what it
 * makes of them to what validate.js would say of the file. Compares the
 * catalog's "follows the theme" with the designer's badge on every animation.
 * Nothing is written into the repository, and nothing goes over the network.
 *
 * Usage:
 *   node tests/scripts/check.js
 */

const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const { isBuiltin } = require('module');
const os = require('os');
const path = require('path');
const { ROOT, Shared } = require('../previews/designer.js');
const { prepare } = require(path.join(ROOT, 'scripts/process-submission.js'));
const { checkTheme } = require(path.join(ROOT, 'scripts/checks.js'));
const { followsTheme, reactsToAI } = require(path.join(ROOT, 'scripts/canvas-script.js'));
const { cardsOf, fxCardOf, fxCardIn, fxHue } = require(path.join(ROOT, 'scripts/card-pictures.js'));
const { LISTS, categoryOf, FX_LISTS, fxCategoryOf } = require(path.join(ROOT, 'scripts/theme-categories.js'));

let failed = 0, done = 0;
function test(name, run) {
  done++;
  try { run(); } catch (e) { failed++; console.error(`  ✗ ${name}\n      ${e.message.split('\n').join('\n      ')}`); }
}

const mode = (more) => ({ h: 200, c: 10, l: 16, ...more });
const whole = (more, inModes) => ({ name: 'Reef', dark: mode(inModes), light: mode(inModes), ...more });
// An issue as GitHub makes it of the form
const issue = (theme, { name = 'Coral Reef', author = '@diver', version = '_No response_', target = '_No response_', repository = '_No response_' } = {}) => ['### Theme Name', '', name, '', '### Theme JSON', '', '```json',
  typeof theme === 'string' ? theme : JSON.stringify(theme, null, 2), '```', '', '### Description', '', 'Blue and warm.', '', '### Author Credit', '', author, '',
  '### Theme Version', '', version, '', '### Target Open WebUI Version', '', target, '', '### Repository URL', '', repository, '',
  '### Submission Checklist', '', '- [x] I have tested this theme'].join('\n');
const published = new Map([['ember.json', whole({ name: 'Ember' })], ['deep_sea.json', whole({ name: 'The Deep Sea' })]]);
const submit = (theme, form) => prepare({ body: issue(theme, form), author: 'diver', number: '123', published });

// ── What the bot makes of an issue ──

test('a whole theme becomes a file that the validation passes', () => {
  const made = submit(whole({ version: '2.0.0', oled: mode(), author: 'someone', updateUrl: 'https://example.test/x.json' }));
  assert.deepEqual([made.errors, made.warnings, made.filename, made.modes], [[], [], 'coral_reef.json', ['dark', 'light', 'oled']]);
  const { name, author, version, description } = made.data, said = [];
  assert.deepEqual({ name, author, version, description }, { name: 'Coral Reef', author: '@diver', version: '2.0.0', description: 'Blue and warm.' });
  checkTheme(made.filename, made.data, new Map(), { fail: (what) => said.push(what), warn: (what) => said.push(what) });
  assert.deepEqual(said, []);
});

test('Dark and Light are enough, and a name without a letter from a to z still gets a file', () => {
  assert.deepEqual(submit(whole()).warnings, []);
  assert.equal(submit(whole(), { name: '深海' }).filename, 'theme_123.json');
  assert.equal(submit(whole(), { name: 'Crème Brûlée // Nº 5' }).filename, 'creme_brulee_n_5.json');
});

test('the version, the Open WebUI version and the repository come from the form, or from the JSON where a field is empty', () => {
  const inJson = { version: '2.0.0', targetVersion: '0.14.0', repositoryUrl: 'https://example.test/json' };
  const about = (made) => { assert.deepEqual(made.errors, []); const { version, targetVersion, repositoryUrl } = made.data; return { version, targetVersion, repositoryUrl }; };
  assert.deepEqual(about(submit(whole(inJson))), inJson);
  assert.deepEqual(about(submit(whole(inJson), { version: '2.1.0', target: '0.14.3', repository: 'https://example.test/form' })),
    { version: '2.1.0', targetVersion: '0.14.3', repositoryUrl: 'https://example.test/form' });
  assert.deepEqual(about(submit(whole())), { version: '1.0.0', targetVersion: undefined, repositoryUrl: undefined });
  // An issue opened with the form from before these fields
  const old = issue(whole(inJson)).replace(/### Theme Version[\s\S]*?(?=### Submission)/, '');
  assert.deepEqual(about(prepare({ body: old, author: 'diver', number: '123', published })), inJson);
});

test('the form has a field for all that the bot reads from it, and for all that the designer\'s dialog asks but the update address', () => {
  const form = fs.readFileSync(path.join(ROOT, '.github/ISSUE_TEMPLATE/theme-submission.yml'), 'utf8');
  const labels = [...form.matchAll(/^ {6}label: (.+)$/gm)].map((found) => found[1]);
  for (const [, label] of issue(whole()).matchAll(/^### (.+)$/gm)) assert.ok(labels.includes(label), `no field "${label}"`);
  const designer = fs.readFileSync(path.join(ROOT, 'event-function/theme_designer_pro_event.py'), 'utf8');
  const asked = [...designer.matchAll(/<label for="rename-[\w-]*input">([^<]+)<\/label>/g)].map((found) => found[1]);
  assert.ok(asked.length >= 7, `found only ${asked}`);
  const inForm = { Name: 'Theme Name', Author: 'Author Credit' };
  assert.deepEqual(asked.filter((label) => !labels.includes(inForm[label] || label)), ['Theme Update URL']);
});

const refused = [
  ['no JSON', '{ "name": ', /^Invalid JSON: /],
  ['null', 'null', /isn't a theme.*Export theme/],
  ['a list', '[1, 2]', /isn't a theme.*Export theme/],
  ['a text', '"Reef"', /isn't a theme.*Export theme/],
  ['a backup of the gallery', { isLibraryBackup: true, themes: [whole()] }, /backup of a gallery.*Export theme/],
  ['a backup of the animations', { isCanvasBackup: true, canvas_presets: [] }, /backup of a gallery.*Export theme/],
  ['a theme without Light', { name: 'Reef', dark: mode() }, /^Missing `light`: a theme needs both a Dark and a Light mode$/],
  ['a theme without modes', { name: 'Reef', dark: null, light: 3 }, /^Missing `dark` and `light`/],
  ['a hue as text', whole({ dark: { ...mode(), h: '200' } }), /^schema: \/dark\/h must be number$/],
  ['a mode without a lightness', whole({ light: { h: 1, c: 1 } }), /^schema: \/light must have required property 'l'$/],
  ['the name of a theme in the gallery', whole(), /already has a theme named "The Deep Sea" \(`themes\/deep_sea\.json`\)/, { name: 'the deep sea' }],
  ['a repository that is no address', whole(), /^The Repository URL has to be a web address/, { repository: 'my repo' }],
  ['a name that makes the same file', whole(), /already has a theme named "The Deep Sea" \(`themes\/deep_sea\.json`\)/, { name: 'Deep Sea!' }],
  ['CSS for the box inside the message input', whole({}, { customCSS: '#chat-input-container { color: red }', customCssEnabled: true }), /^styles #chat-input-container.* \(dark, light\)$/],
];
for (const [name, theme, why, form] of refused) {
  test(`refused, and says why: ${name}`, () => {
    const made = submit(theme, form);
    assert.equal(made.errors.length, 1, `it said ${JSON.stringify(made.errors)}`);
    assert.match(made.errors[0], why);
    assert.equal(made.data, undefined);
  });
}

test('a script that needs a page is refused, however it is written, and one that only speaks of a page is not', () => {
  const said = (code) => submit(whole({}, { canvasEnabled: true, canvasScript: `self.onmessage = (e) => { ${code} };` })).errors.join();
  for (const [code, name] of [['document.title = 1', 'document'], ['const d = self.document', 'document'], ['window.x = 1', 'window'], ['window["x"] = 1', 'window'],
    ['localStorage.x = 1', 'localStorage'], ['self["localStorage"]', 'localStorage'], ['alert (1)', 'alert'], ['eval (e.data)', 'eval'], ['new Function ("x")', 'Function']]) {
    assert.ok(said(code).startsWith(`the Canvas FX script uses \`${name}\``) && said(code).endsWith('(dark, light)'), `${code}: ${JSON.stringify(said(code))}`);
  }
  for (const code of ['/* unlike window.x or document.title */', '// no eval() here\n', 'evaluate(1); medieval(2)', 'const windows = [1]; windows[0]']) assert.equal(said(code), '', code);
});

test('nothing may be loaded from elsewhere, by a script or by custom CSS', () => {
  const script = (code) => submit(whole({}, { canvasEnabled: true, canvasScript: `self.onmessage = () => { ${code} };` })).errors.join();
  for (const code of ["fetch('/api/v1/chats')", "self.fetch('https://example.test')", "importScripts('x.js')", "import('x.js')", "new WebSocket('wss://example.test')", 'new XMLHttpRequest()']) {
    assert.match(script(code), /^the Canvas FX script loads something from the network.*\(dark, light\)$/, code);
  }
  for (const code of ['prefetch(1)', 'sky.fetch(1)', "// fetch('x')\n", "const by = 'https://example.test'"]) assert.equal(script(code), '', code);
  const css = (customCSS) => submit(whole({}, { customCSS, customCssEnabled: true })).errors.join();
  for (const rule of ['@import "x.css";', '.a { background: url( "https://example.test/a.png") }', '.a { background: url(//example.test/a.png) }']) {
    assert.match(css(rule), /^custom CSS loads something from another address.*\(dark, light\)$/, rule);
  }
  for (const rule of ['.a { background: url("data:image/png;base64,AA==") }', '/* url(https://example.test) */ .a { color: red }']) assert.equal(css(rule), '', rule);
});

test('the screenshots of a submitted theme use buttons that the Studio has', () => {
  const wanted = /^const MODES = (\[.*\]);$/m.exec(fs.readFileSync(path.join(ROOT, 'scripts/render-previews.js'), 'utf8'))[1].match(/\w+/g);
  const studio = fs.readFileSync(path.join(ROOT, 'docs/studio/index.html'), 'utf8');
  const buttons = [...studio.matchAll(/data-mode="(\w+)"/g)].map((found) => found[1]);
  assert.deepEqual(wanted, [...new Set(buttons)]);
});

test('what can be better is a warning', () => {
  const made = submit(whole({}, { customCSS: '.bg-black { color: red }', customCssEnabled: true }), { author: '' });
  assert.deepEqual(made.errors, []);
  assert.deepEqual(made.warnings.map((what) => what.replace(/^(\S+).*( \(.*\))$/, '$1$2')), ['.bg-black (dark, light)']);
});

test('the bot ends well on an issue it refuses, so that the workflow can answer', () => {
  const output = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tdp-submission-')), 'output');
  const before = fs.readdirSync(path.join(ROOT, 'themes')).length;
  const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts/process-submission.js')], { encoding: 'utf8', env: { ...process.env, ISSUE_BODY: issue('null'), ISSUE_NUMBER: '1', ISSUE_AUTHOR: 'diver', GITHUB_OUTPUT: output } });
  assert.equal(run.status, 0, run.stderr);
  const said = fs.readFileSync(output, 'utf8');
  fs.rmSync(path.dirname(output), { recursive: true });
  assert.match(said, /^result<<(EOF_\w+)\nfailure\n\1\nerrors<<(EOF_\w+)\nThe JSON isn't a theme\./);
  assert.equal(fs.readdirSync(path.join(ROOT, 'themes')).length, before);
});

// ── "Follows theme" in the catalog ──

test('the catalog and the designer agree on which animations take the theme\'s colors', () => {
  const dir = path.join(ROOT, 'canvas-fx'), files = fs.readdirSync(dir).filter((file) => file.endsWith('.js'));
  const follows = (is) => files.filter((file) => is(fs.readFileSync(path.join(dir, file), 'utf8')));
  assert.deepEqual(follows(followsTheme), follows((source) => Shared.scriptTraits(source).theme));
  assert.deepEqual(follows(reactsToAI), follows((source) => Shared.scriptTraits(source).activity));
  assert.deepEqual(['word_rain.js', 'koi_pond_webgl.js', 'nebula_webgl.js'].map((file) => follows(reactsToAI).includes(file)), [true, true, false]);
  // The second asks only whether the theme is dark
  assert.deepEqual(['aurora_borealis.js', 'ascii_starry_night.js'].map((file) => follows(followsTheme).includes(file)), [true, false]);
});

// ── The build on GitHub ──

test('the website asks for its scripts and styles by an address that changes with them, and only with them', () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  try {
    fs.cpSync(path.join(ROOT, 'docs'), copy, { recursive: true });
    const run = () => assert.strictEqual(spawnSync(process.execPath, [path.join(ROOT, 'scripts/stamp-site.js'), copy]).status, 0);
    const pages = ['index.html', 'docs/index.html', 'gallery/index.html', 'studio/index.html'];
    const read = () => pages.map((page) => fs.readFileSync(path.join(copy, page), 'utf8'));
    const plain = read();
    run();
    const first = read();
    first.forEach((html, i) => {
      const own = html.match(/<(?:script|link)\b[^>]*assets\/[^"]+\.(?:js|css)[^"]*"/g);
      assert(own.length >= 4 && own.every((tag) => /\?v=[0-9a-f]{8}"$/.test(tag)), `${pages[i]}: ${own}`);
      assert.strictEqual(html.replace(/\?v=[0-9a-f]{8}"/g, '"'), plain[i], `${pages[i]} changed elsewhere too`);
    });
    run();
    assert.deepStrictEqual(read(), first, 'a second run changes something');
    fs.appendFileSync(path.join(copy, 'assets/ui.js'), '\n');
    run();
    const stamps = (html) => Object.fromEntries([...html.matchAll(/assets\/([^"?]+)\?v=(\w+)/g)].map((m) => [m[1], m[2]]));
    const [before, after] = [stamps(first[0]), stamps(read()[0])];
    assert.deepStrictEqual(Object.keys(before).filter((file) => before[file] !== after[file]), ['ui.js']);
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
});

test('every page of the website has the same menu', () => {
  const menus = ['', 'gallery/', 'studio/', 'docs/'].map((page) => {
    const [header, nav] = /<nav class="nav"[^>]*>(.*?)<\/nav>.*?<\/header>/s.exec(fs.readFileSync(path.join(ROOT, 'docs', page, 'index.html'), 'utf8'));
    assert.match(header, /<span>GitHub<\/span>/, `docs/${page} has no GitHub button`);
    const links = [...nav.matchAll(/<a href="([^"]+)"( aria-current="page")?>([^<]+)<\/a>/g)];
    assert.deepStrictEqual(links.filter(([, , here]) => here).map(([, href]) => href), ['./'], `docs/${page} marks another page`);
    return links.map(([, href, , text]) => `${text}: ${new URL(href, 'https://site.test/' + page)}`);
  });
  for (const menu of menus) assert.deepStrictEqual(menu, menus[0]);
  assert.ok(menus[0].length >= 5);
});

test('the Home page has the counts of the catalog, and the build commits them', () => {
  const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
  const { themes, canvasFx, gradients } = JSON.parse(read('docs/catalog.json'));
  const counts = { themes: themes.length, canvasFx: canvasFx.length, gradients: gradients.length };
  counts.total = counts.themes + counts.canvasFx + counts.gradients;
  const shown = [...read('docs/index.html').matchAll(/data-count="(\w+)">([^<]*)</g)];
  assert.deepEqual([...new Set(shown.map(([, name]) => name))].sort(), Object.keys(counts).sort());
  for (const [, name, text] of shown) assert.equal(text, String(counts[name]), `${name}: run node scripts/update-badges.js`);
  assert.match(read('.github/workflows/build-bundles.yml'), /git add .*docs\/index\.html/);
});

test('what the build job runs without installing anything needs no package', () => {
  // A step that installs has what it asks for, and none of the others does: what it installed is there by luck
  const build = fs.readFileSync(path.join(ROOT, '.github/workflows/build-bundles.yml'), 'utf8').split(/^  build:$/m)[1];
  const steps = build.split(/^      - /m).filter((step) => !/npm (?:ci|install)/.test(step)).join('');
  const scripts = [...steps.matchAll(/node (scripts\/[\w-]+\.js)/g)].map(([, file]) => path.join(ROOT, file)), asked = new Set();
  assert.ok(scripts.length >= 4, `it runs ${scripts.length} scripts`);
  for (const file of scripts) {  // which grows with the files they load
    for (const [, name] of fs.readFileSync(file, 'utf8').matchAll(/require\(['"]([^'"]+)['"]\)/g)) {
      const next = name.startsWith('.') ? require.resolve(path.resolve(path.dirname(file), name)) : null;
      if (!next) asked.add(name);
      else if (next.endsWith('.js') && !scripts.includes(next)) scripts.push(next);
    }
  }
  assert.deepEqual([...asked].filter((name) => !isBuiltin(name)), []);
});

test('the manifest names the newest event function, and those published before under its number', () => {
  const { codeOf, functionNow } = require('../../scripts/build-manifest.js');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tdp-manifest-'));
  try {
    const git = (...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.test', '-c', 'commit.gpgsign=false', ...args], { cwd: root, stdio: 'pipe' });
    const file = path.join(root, 'event-function/theme_designer_pro_event.py');
    const text = (version, what) => `"""\nversion: ${version}\n"""\n# ${what}\n`;
    const publish = (...of) => { fs.writeFileSync(file, text(...of)); git('add', '.'); git('commit', '-qm', 'x'); return codeOf(text(...of)); };
    fs.mkdirSync(path.dirname(file));
    git('init', '-q');
    publish('1.0.0', 'old');
    const first = publish('1.1.0', 'first'), second = publish('1.1.0', 'second'), third = publish('1.1.0', 'third');
    const now = functionNow(root);
    assert.deepEqual([now.version, now.code, now.earlier], ['1.1.0', third, [first, second].sort()]);
    assert.match(now.date, /^\d{4}-\d\d-\d\d$/);
    assert.equal(functionNow(root, now), now);  // unchanged, so the manifest is too
    // Back to an earlier file: that one is the newest then
    publish('1.1.0', 'first');
    assert.deepEqual([functionNow(root).code, functionNow(root).earlier], [first, [second, third].sort()]);
    // Without the history, the last manifest still knows
    fs.rmSync(path.join(root, '.git'), { recursive: true });
    assert.deepEqual(functionNow(root, now).earlier, [second, third].sort());
    fs.writeFileSync(file, text('1.2.0', 'next'));
    assert.deepEqual(functionNow(root, now).earlier, []);
    // As pasted: other line ends, and no space around it
    assert.equal(codeOf('a\r\nb\r\n'), codeOf('a\nb'));
  } finally {
    fs.rmSync(root, { recursive: true });
  }
  assert.match(fs.readFileSync(path.join(ROOT, '.github/workflows/build-bundles.yml'), 'utf8'), /- 'event-function\/theme_designer_pro_event\.py'/);
});

test('the gallery\'s categories name each theme once, and only themes that exist', () => {
  const listed = LISTS.flatMap(([, files]) => files), there = fs.readdirSync(path.join(ROOT, 'themes')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
  assert.deepEqual(listed.filter((f, i) => listed.indexOf(f) !== i), [], 'twice');
  assert.deepEqual(listed.filter((f) => !there.includes(f)), [], 'no such theme');
  assert.deepEqual([categoryOf('ledger.json'), categoryOf('night_train.json'), categoryOf('ascii_dragon.json'), categoryOf('just_submitted.json')], ['Calm', 'Scenic', 'ASCII', null]);
});

test('every animation is in one of the gallery\'s categories', () => {
  const there = fs.readdirSync(path.join(ROOT, 'canvas-fx')).filter((f) => f.endsWith('.js')), listed = FX_LISTS.flatMap(([, files]) => files).filter(Boolean);
  assert.deepEqual(listed.filter((f, i) => listed.indexOf(f) !== i || f.startsWith('ascii_')), [], 'twice');
  assert.deepEqual(listed.filter((f) => !there.includes(f + '.js')), [], 'no such animation');
  assert.deepEqual([fxCategoryOf('ascii_reef.js'), fxCategoryOf('nebula_webgl.js'), fxCategoryOf('just_submitted.js')], ['ASCII', 'Space', null]);
});

test('an animation\'s picture is named after its code, and says how strongly it is drawn', () => {
  const card = fxCardOf('a_script.js', 'one\ntwo');
  assert.match(card, /^fx-a_script-[0-9a-f]{8}\.webp$/);
  assert.equal(fxCardOf('a_script.js', 'one\r\ntwo'), card, 'other line ends');
  assert.notEqual(fxCardOf('a_script.js', 'one'), card);
  const taken = card.replace('.webp', '-x2.5.webp');
  assert.deepEqual(fxCardIn(['fx-a_script-00000000-x1.webp', taken], card), { card: taken, strength: 2.5 });
  assert.equal(fxCardIn(['fx-a_script-00000000-x1.webp'], card), null);
  assert.equal(fxHue('a_script.js'), fxHue('a_script.js'));
});

test('a card\'s picture is named after what is in its mode, so only a changed mode needs a new one', () => {
  const theme = { name: 'A', version: '1.0.0', dark: mode(), light: mode() };
  const before = cardsOf('a_theme.json', theme);
  assert.match(before.dark, /^a_theme-dark-[0-9a-f]{8}\.webp$/);
  assert.deepEqual(cardsOf('a_theme.json', { ...theme, version: '1.0.1' }), before);
  const after = cardsOf('a_theme.json', { ...theme, light: mode({ h: 20 }) });
  assert.equal(after.dark, before.dark);
  assert.notEqual(after.light, before.light);
  assert.deepEqual(Object.keys(cardsOf('a_theme.json', { dark: mode() })), ['dark']);
});

console.log(failed ? `\n❌ Scripts: ${failed} of ${done} checks failed` : `✅ Scripts: ${done} checks passed`);
process.exit(failed ? 1 : 0);
