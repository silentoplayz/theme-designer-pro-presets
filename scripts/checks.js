/**
 * The rules for presets
 *
 * What validate.js holds every file of the repository to, and
 * process-submission.js a theme before it becomes one. JSON Schema draft-07
 * through Ajv for the structure, and checks of our own for what a schema can't
 * say. Each takes a `report` with two functions, `fail` and `warn`, and calls
 * them with what is wrong.
 */

const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { stripJsComments } = require('./canvas-script');

const SCHEMAS_DIR = path.join(__dirname, '..', 'schemas');

// ── Schema Setup ──

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

// Load and compile schemas
// Schema loading order matters: referenced schemas must be registered before
// schemas that use $ref to point to them (e.g. everything.schema.json refs
// gradient-preset.schema.json and theme.schema.json).
const referencedSchemas = ['gradient-preset.schema.json', 'theme.schema.json'];
const topLevelSchemas = {
  theme: 'theme.schema.json',
  gradient: 'gradient-preset.schema.json',
  canvas: 'canvas-preset.schema.json',
  css: 'css-preset.schema.json',
  manifest: 'manifest.schema.json',
  // everything must be last — it $refs gradient and theme schemas
  everything: 'everything.schema.json',
};

// Pre-register referenced schemas by filename so $ref resolves
for (const filename of referencedSchemas) {
  const schemaPath = path.join(SCHEMAS_DIR, filename);
  if (fs.existsSync(schemaPath)) {
    try {
      const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
      schema.$id = filename; // ajv resolves $ref by $id
      ajv.addSchema(schema);
    } catch (e) {
      console.error(`Failed to load referenced schema ${filename}: ${e.message}`);
    }
  }
}

// Compile validators for each schema
const validators = {};
for (const [key, filename] of Object.entries(topLevelSchemas)) {
  const schemaPath = path.join(SCHEMAS_DIR, filename);
  if (fs.existsSync(schemaPath)) {
    try {
      const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
      // Skip if already added as a referenced schema
      if (referencedSchemas.includes(filename)) {
        validators[key] = ajv.getSchema(filename);
      } else {
        validators[key] = ajv.compile(schema);
      }
    } catch (e) {
      console.error(`Failed to compile schema ${filename}: ${e.message}`);
    }
  }
}

function checkSchema(data, schemaKey, report) {
  const validate = validators[schemaKey];
  if (!validate || validate(data)) return;  // a schema that didn't load was reported above
  for (const err of validate.errors) report.fail(`schema: ${err.instancePath || '(root)'} ${err.message}`);
}

// ── Canvas FX ──

// What a script's code uses that only a page has, or null. The engine moves a
// script whose code says `document` anywhere, strings included, to the main
// thread; the other globals only count when used.
function pageAccess(code) {
    const used = (re) => re.test(code);
    return used(/\bdocument\b/) ? 'document'
      : used(/(^|[^.\w$])window\s*[.[]/) ? 'window'
      : used(/(^|[^.\w$])localStorage\b/) ? 'localStorage'
      : used(/(^|[^.\w$])alert\s*\(/) ? 'alert' : null;
}

// Whether a script's code asks the network for something
function asksNetwork(code) {
  return /(^|[^.\w$]|\bself\.)(fetch|importScripts)\s*\(|\bimport\s*\(|\bnew\s+(XMLHttpRequest|WebSocket|EventSource|WebTransport)\b/.test(code);
}

// One script against the house standard, canvas-fx/README.md. Failures break it
// outright; warnings are worth a look.
function checkCanvasScript(content, report) {
    const { fail, warn } = report;
    const code = stripJsComments(content);

    if (!code.includes('onmessage')) {
      fail('missing self.onmessage handler');
      return;
    }
    if (!/['"]init['"]/.test(code)) {
      fail('missing an init case (it receives the canvas)');
    }
    if (!/['"]resize['"]/.test(code)) {
      fail('missing a resize case');
    }
    if (/setInterval\([\s\S]{0,160}?heartbeat/.test(code)) {
      fail('sends a heartbeat, which the engine ignores; remove the setInterval');
    }
    const dom = pageAccess(code);
    if (dom) {
      fail(`uses \`${dom}\`, which moves it out of the worker`);
    }
    if (asksNetwork(code)) {
      fail('loads something from the network, which no preset here may do');
    }
    if (/getContext\(\s*['"]webgl2?['"]/.test(code) && !code.includes('webglcontextlost')) {
      fail('uses WebGL without handling webglcontextlost');
    }

    if (!code.includes('requestAnimationFrame')) {
      warn('no requestAnimationFrame render loop');
    }
    if (!/['"]theme['"]/.test(code)) {
      warn("doesn't follow the theme (no theme case)");
    }
    if (!/['"]layout['"]/.test(code)) {
      warn("doesn't follow the chat column (no layout case)");
    }
    // In Widescreen Mode a calm middle is a band down the page, so it waits behind a switch
    // and so does everything else that helps with reading
    for (const [, name] of code.matchAll(/^\s*const\s+(CALM_CHAT|TEXT_EDGE|ANSWER_BAND|DIM_PAGES|DIM_SETTINGS|HOME_PANELS|MENU_FADE|SOLID_FIELDS)\s*=\s*true\b/gm)) fail(`${name} has to start as false: whoever wants it turns it on`);
    if (!/^\s*const\s+CALM_CHAT\s*=/m.test(code) && /^\s*const\s+(?:CENTER|TEXT)_CALM\s*=/m.test(code)) warn('its calm behind the chat never shows: that takes a switch named CALM_CHAT');
    if (code.includes("'lighter'") && !/\.dark\b/.test(code)) {
      warn("draws with 'lighter' without checking for a light theme");
    }
    if (/\*\s*Description:\s*.+\n(\s*\*\s{3,}\S)/.test(content)) {
      warn('the Description runs over more than one line');
    }
    if (Buffer.byteLength(content) > 20 * 1024) {
      warn(`is ${Math.round(Buffer.byteLength(content) / 1024)} KB, over the 20 KB budget`);
    }
}

// ── CSS checks for theme custom CSS ──
// Selectors that match nothing, or the wrong thing, on current Open WebUI.
const DEAD_SELECTORS = [
  [/(^|[^:\w-])\.bg-blue-(500|600)\b/, '.bg-blue-500/600 matches almost nothing in current Open WebUI'],
  [/(^|[^:\w-])\.bg-gray-850\b/, '.bg-gray-850 only exists as dark:bg-gray-850'],
  [/(^|[^:\w-])\.bg-black\b/, '.bg-black hits light-mode buttons and the image viewer, not dark surfaces'],
  [/(^|[^:\w-])\.message-content\b/, '.message-content no longer exists'],
];

function cssSelectors(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  const re = /([^{}]+)\{/g;
  let m;
  while ((m = re.exec(clean))) {
    m[1].split(',').map(s => s.trim()).filter(s => s && !s.startsWith('@') && !/^(from|to|\d+%)$/.test(s)).forEach(s => out.push(s));
  }
  return out;
}

function checkCss(css, { fail, warn }) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/@import\b|\b(url|src|image-set)\(\s*['"]?\s*(https?:)?\/\//i.test(clean)) {
    fail('custom CSS loads something from another address, which no preset here may do');
  }
  const selectors = cssSelectors(css);
  if (selectors.some(s => s.includes('#chat-input-container'))) {
    fail('styles #chat-input-container, the square box inside the rounded input; style #message-input-container instead');
  }
  for (const [re, why] of DEAD_SELECTORS) {
    if (selectors.some(s => re.test(s))) warn(why);
  }
  if (selectors.some(s => /(^|[\s>+~,(])(input|textarea)(?![\w-])(?![^\s]*\[)/.test(s) && !/[#.][\w-]/.test(s))) {
    warn('a bare input or textarea rule restyles every field in Settings and hides checkbox states');
  }
  if (/(^|[\s,{])\*\s*\{[^}]*!important/.test(clean)) {
    warn('a * rule with !important reaches every element, focus rings included');
  }
}

// ── Themes ──

const REPO_THEMES = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/themes/';
const MODES = ['dark', 'light', 'oled', 'her'];
const isText = (value) => typeof value === 'string' && !!value.trim();

// One theme file. `names` has the files of the themes before it by their names,
// and gets this one's. A finding about one mode names it: report.fail(what, mode).
function checkTheme(file, data, names, report) {
  const { fail, warn } = report;
  checkSchema(data, 'theme', report);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return;

  if (!data.updateUrl) fail('missing required "updateUrl" field');
  else if (data.updateUrl !== REPO_THEMES + file) fail('updateUrl does not match expected raw GitHub URL');
  // The schema has the fields within a mode
  if (!data.dark || !data.light) fail('missing required "dark" and/or "light" mode configuration (both are required)');

  if (!isText(data.name)) warn('missing "name" — themes should have a display name');
  if (!isText(data.description)) warn('missing "description" — add a brief summary for the gallery');
  if (!isText(data.author)) warn('missing "author" — attribution helps the community');
  if (!isText(data.version)) warn('missing "version" — use semver (e.g. "1.0.0") for update tracking');

  for (const mode of MODES) {
    const { customCSS, customCssEnabled, canvasScript } = data[mode] || {};
    if (isText(canvasScript)) {
      const code = stripJsComments(canvasScript);
      const banned = pageAccess(code) || (/(^|[^.\w$])(eval|Function)\s*\(/.exec(code) || [])[2];
      if (banned) fail(`the Canvas FX script uses \`${banned}\`, which a script here has to do without: it runs in a worker, where there is no page`, mode);
      if (asksNetwork(code)) fail('the Canvas FX script loads something from the network, which no preset here may do', mode);
    }
    for (const [, name, on] of (isText(canvasScript) ? canvasScript : '').matchAll(/^const (TEXT_EDGE|ANSWER_BAND|DIM_PAGES|DIM_SETTINGS|HOME_PANELS|MENU_FADE|SOLID_FIELDS) *= *(true|false);/gm)) {
      // What is on from the start has to stay on where Open WebUI can't tell the switches yet
      const rule = `[data-canvas-${on === 'true' ? 'off' : 'on'}~="${name}"]`;
      if (customCssEnabled === false || !String(customCSS).includes(rule)) fail(`${name} is ${on} in the Canvas FX script, and the custom CSS has no rule with ${rule}`, mode);
    }
    if (isText(customCSS) && customCssEnabled !== false) checkCss(customCSS, { fail: (what) => fail(what, mode), warn: (what) => warn(what, mode) });
  }

  if (!isText(data.name)) return;
  const name = data.name.trim().toLowerCase();
  if (names.has(name)) fail(`duplicate theme name "${data.name}" (also in ${names.get(name)})`);
  else names.set(name, file);
}

module.exports = { MODES, REPO_THEMES, checkSchema, checkCanvasScript, checkTheme };
