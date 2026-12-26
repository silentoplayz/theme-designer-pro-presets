#!/usr/bin/env node

/**
 * The JavaScript half of golden.py
 *
 * golden.py reads the designer script and the bootloader out of the function
 * file, split into their top-level declarations, and hands them here with the
 * themes to run them on. This loads them into a blank page in headless Chrome
 * (a real canvas and CSS parser, which the color helpers need) and writes
 * what each function returns.
 *
 * Only declarations are loaded: the designer's top-level statements that
 * build the page (event listeners, rendering) are left out, and so are the
 * bootloader's. The designer's declarations run in their own order, each as
 * its own script, so one whose initializer needs the designer page fails
 * alone. The bootloader's are wrapped in a closure as they are in the IIFE,
 * with the four functions enforceTheme calls only for their effect on the
 * live page replaced by no-ops.
 *
 * The rule checks call a function by what it does, through the table in
 * golden.py that says what it is named. Those about what a page shows load the
 * whole bootloader, or the whole designer page, in a page of its own instead.
 *
 * Usage (golden.py runs it): node golden-harness.js <job.json> <out.json>
 */

const fs = require('fs');

const ORIGIN = 'http://golden.test';

// ── In the page ──

// Loads the designer's declarations, then the bootloader's closure
function load(job) {
  const errors = [];
  window.addEventListener('error', (e) => { errors.push({ message: e.message, line: e.lineno }); });
  const run = (code, label) => {
    const before = errors.length;
    const s = document.createElement('script');
    s.textContent = code;
    document.head.appendChild(s);
    s.remove();
    return errors.length === before ? null : `${label}: ${errors[errors.length - 1].message}`;
  };
  const failed = [];
  run(job.config, 'config');
  const fns = job.designer.filter((d) => d.kind === 'function' || d.kind === 'class');
  const err = run(fns.map((d) => d.code).join('\n'), 'designer functions');
  if (err) throw new Error(err);
  job.designer.filter((d) => !fns.includes(d)).forEach((d) => {
    const e = run(d.code, `${d.names.join(', ')} (function file line ${d.line})`);
    if (e) failed.push({ names: d.names, error: e });
  });
  const vars = job.bootloader.filter((d) => d.kind !== 'function').flatMap((d) => d.names);
  const boot = [
    'window.__boot = (function() {',
    ...job.bootloader.map((d) => d.code),
    ...job.bootStubbed.map((n) => `function ${n}() {}`),
    `return { ${job.bootFunctions.join(', ')}, set: function(o) { ${vars.map((v) => `if ('${v}' in o) ${v} = o.${v};`).join(' ')} } };`,
    '})();'
  ].join('\n');
  const be = run(boot, 'bootloader');
  if (be) throw new Error(be);
  return failed;
}

function attempt(fn) {
  try { return fn(); } catch (e) { return { threw: `${e.name}: ${e.message}` }; }
}

const REFS = { dark: { type: 'snapshot', id: 0 }, oled: { type: 'snapshot', id: 0 }, light: { type: 'snapshot', id: 0 }, her: { type: 'snapshot', id: 0 } };
const HIDDEN = {
  models: { 'model-a': 0, 'model-b': 40 }, folders: ['folder-a'], chat: 60, behind: false, dimming: 50,
  auth: { url: '/api/v1/theme-designer/auth-background?v=1', share: 80 }, pages: { source: 'chat', share: 30 }
};

// One theme file, imported the way the designer imports a file with dark
// and light modes (handleFilesImport), then everything derived from it
function designerTheme(t) {
  const data = structuredClone(t.data);
  delete data._meta;
  const theme = {
    name: data.name || t.file.replace('.json', ''),
    description: data.description || '', author: data.author || '', version: data.version || '1.0.0',
    targetVersion: data.targetVersion || '', repositoryUrl: data.repositoryUrl || '', updateUrl: data.updateUrl || '',
    dark: data.dark, light: data.light, oled: data.oled || null, her: data.her || null
  };
  ensureAllModes(theme);
  MODES.forEach((m) => { theme[m] = normalizeModeData(theme[m]); });
  themeData = structuredClone({ dark: theme.dark, light: theme.light, oled: theme.oled, her: theme.her });

  const sections = generateThemeSections();
  const css = generateCoreCSS();
  const hidden = readHiddenBackgrounds(HIDDEN);
  const state = JSON.stringify({
    ...themeData, _activeThemeRef: REFS, _activeCanvasRef: createNullModeMap(), _activeCssRef: createNullModeMap(),
    _activeGradientRef: createNullModeMap(), ...(hasHiddenBackgrounds(hidden) ? { _hiddenBackgrounds: hidden } : {})
  });
  const modes = {};
  for (const m of MODES) {
    const config = themeData[m];
    const shipped = _shippedVars(config, m);
    const contrast = _contrastPairs(m).map((p) => {
      const fg = _resolveReportColor(shipped.vars[p.fg]), bg = _resolveReportColor(shipped.vars[p.bg]);
      const ratio = fg && bg ? contrastRatio(fg, bg) : NaN;
      return { label: p.label, fg, bg, ratio: isFinite(ratio) ? ratio.toFixed(2) : null, verdict: contrastVerdict(ratio) };
    });
    modes[m] = {
      variables: getVariablesMap(config),
      base: baseScaleVars(shipped.vars, config, m),
      accents: accentVars(config, m),
      shipped: { overridden: shipped.overridden, usingDefaults: shipped.usingDefaults, vars: shipped.vars },
      contrast,
      washedOut: detectWashedOut(m, shipped.vars),
      gradient: buildGradientCss(config, '.scope'),
      canvasSettings: config.canvasScript ? parseSettings(config.canvasScript) : []
    };
  }
  const snapshot = normalizeSnapshot(structuredClone(theme));
  return {
    imported: theme,
    normalizeSnapshot: JSON.stringify(snapshot) === JSON.stringify(theme) ? 'same as imported' : snapshot,
    isThemeDuplicate: isThemeDuplicate(theme, [snapshot]),
    defaultModeData: DEFAULT_MODE_DATA,
    sections, coreCssIsAssembled: css === assembleThemeCss(sections), css, state,
    modes
  };
}

// Theme-independent cases for the designer's sanitizers, validators and
// parsers, with the hostile values the code comments name
function designerUnits(themes) {
  const values = [undefined, null, '', ' ', 0, -1, 1.5, NaN, Infinity, '12', ' 7 ', 'abc', true, false, [], {}, [1], { a: 1 },
    '#fff', '#FFAA00', '#12345', 'rgb(1, 2, 3)', 'rgb(', 'oklch(0.5 0.1 200)', 'var(--x)', 'url(x)', 'image-set(x)',
    'red; } body { color: red', 'a'.repeat(65), '\n', 'color-mix(in srgb, red 50%, transparent)'];
  const each = (fn) => values.map((v) => [v === undefined ? 'undefined' : v, attempt(() => fn(v))]);
  const out = {};
  out._cssTok = each((v) => _cssTok(v, 'FALLBACK'));
  out._cssTok_default = each((v) => _cssTok(v));
  out._toFiniteNumber = each(_toFiniteNumber);
  out._cssNum = each((v) => _cssNum(v, 42));
  out._num = each((v) => _num(v, 0, 100, 50));
  out._accentHex = each(_accentHex);
  out._escAttr = each(_escAttr);
  out._objArr = each(_objArr);
  out.hexToRgba = each((v) => hexToRgba(v, 0.5));
  out.gradientStrengthColor = each((v) => [gradientStrengthColor(v, 50, gradientBackdrop(true)), gradientStrengthColor(v, 150, gradientBackdrop(false)), gradientStrengthColor(v, null, '#000')]);
  out._resolveReportColor = each(_resolveReportColor);
  out._resolveReportColor_hexForms = ['#abcd', '#ABCD', '#a1b2c3d4', '#a1b2c3', '#abc', '#abcde', '#a1b2c3d'].map((s) => { const hex = _resolveReportColor(s); return [s, hex, hex ? contrastRatio(hex, '#ffffff').toFixed(2) : null]; });
  out.getEffectiveLightness = each(getEffectiveLightness);
  out._parensBalanced = ['', '()', '(()', ')(', 'a(b)c', '((a)(b))'].map((s) => [s, _parensBalanced(s)]);
  out.parseHex = ['#000000', '#ffffff', '123456', '#abc'].map((s) => [s, parseHex(s)]);
  out.oklchToHex = ['#abc', '#a1b2c3', 'oklch(0.5 0.1 200)', 'oklch(0.98 0 0)', 'rgb(10 20 30)', 'oklch(0.2 0.05 250 / 0.5)'].map((s) => [s, oklchToHex(s)]);
  out.contrastRatio = [['#000000', '#ffffff'], ['#777777', '#888888'], ['#123456', '#fedcba'], ['nope', '#ffffff']].map(([a, b]) => [a, b, contrastRatio(a, b)]);
  out._overrideDecls = ['', '/* c */', '// c', '--a: red', '--a: red; --b: blue', '--a: red !important', '--a: red /* c */',
    '--a: red /* open', '--a: url("data:image/png;base64,xx")', '--a: rgb(1, 2', '--a: [x', '--a: "x;y"; --b: 1',
    'color: red', '--a: { }', '--a:', '--a: /*[OWUI_VARS_END]*/', '--a: /*[FX]*/ red', '--a: 1; color: red; --b: 2', '--a: "unclosed',
    '--a"/*[OWUI_CLEAR_CANVAS_START]*/": red', "--a'/*[OWUI_CLEAR_CANVAS_END]*/':red", '--a\\:b: red', '--ü-x_1: red'].map((s) => [s, _overrideDecls(s)]);
  // A chat theme's custom CSS: what reaches a browser that fetches, spelled every way, and the data: URLs that may stay
  out.chatCssProblem = ['', '#sidebar { color: red }', 'body{background:url(https://evil.test/a.png)}', 'body{background:u\\72l(https://evil.test/b.png)}',
    'body{background-image:image-set("https://evil.test/c.png" 1x)}', '@\\69mport "https://evil.test/d.css";', '@font-face{src:\\75rl(https://evil.test/e.woff)}',
    'body{background:u\\72\r\nl(https://evil.test/f.png)}', 'body{background-image:-webkit-image-set("https://evil.test/g.png" 1x)}',
    'body{--u:"https://evil.test/h.png";background-image:image-set(var(--u) 1x)}', 'body{content:"/*";background:url(https://evil.test/i.png);content:"*/"}',
    'body{background-image:image-set("\\22" 1x, var(--u) 2x)}', 'body{background:url("data:image/png;base64,iVBORw0KGgo=")}', 'body{background:url(data:image/png;base64,iVBORw0KGgo=)}',
    'body{background:url("data:image/svg+xml,%3Csvg/%3E")}', 'body{background-image:image-set("data:image/png;base64,AA" 1x, url("data:image/png;base64,AA") 2x, linear-gradient(red, blue) 3x)}',
    "@font-face{font-family:x;src:url('data:font/woff2;base64,AAAA') format('woff2'), local(Arial)}", '/* url(https://x) @import */ .a{b:c}',
    'a{b:expression(alert(1))}', '</style><script>',
    '.x{--a:\\/*}body{background:url(//h/t1)}', '.x{a:\\"}.y{content:"/*"}body{background:url(//h/t2)}', ".x{a:\\'}.y{content:'/*'}body{background:url(//h/t3)}",
    '.z{a:\\/*}@font-face{font-family:q;src:url(//h/m3)}', 'body{background:url( "data:image/png;base64,AA")}', 'a{b:"open', 'a{b:c} /* open',
    // An unquoted url(data:x and a space is a broken url token, which the browser skips to the next ), so only quoted data: URLs pass
    'a{b:url(data:x /* ) } body{background:url(//h/r1)} */ }', 'a{b:url(data:x\n/* ) } body{background:url(//h/r4)} */ }',
    'a{b:u\\72l(data:x /* ) } body{background:url(//h/r5)} */ }', 'a{b:URL(data:x /* ) } body{background:url(//h/r6)} */ }',
    'a{b:image-set("data:x" 1x)} c{d:url(data:y /* ) } body{background-image:image-set("//h/r7" 1x)} */ }'].map((s) => [s, chatCssProblem(s)]);
  // An install link's import: every theme and CSS snippet it adds, the manual overrides too, and the text as a stylesheet only for a CSS preset
  const linkMode = (customCSS, manualOverrides = '') => ({ customCSS, customCssEnabled: false, manualOverrides, manualOverridesEnabled: false });
  const linkTheme = (css, overrides) => ({ name: 'n', dark: linkMode(css, overrides), light: linkMode('') });
  out.linkedImportProblem = [
    [linkTheme('@import url(https://example.invalid/x.css);'), false], [linkTheme('body{background:u\\72l(//h/a)}'), false],
    [linkTheme('a{b:url(data:x /* ) } body{background:url(//h/b)} */ }'), false], [linkTheme('', '--a: url(https://example.invalid/o.png)'), false],
    [linkTheme('#s{background:url("data:image/png;base64,AA")}', '--a: #123456\n--b: url("data:image/png;base64,AA")'), false],
    [{ ...linkTheme(''), isLibraryBackup: true, themes: [null, { h: 1 }, linkTheme('@import "//h/c";')] }, false],
    [{ ...linkTheme('@import "//h/d";'), isLibraryBackup: true, themes: [linkTheme('')] }, false],
    [{ isCssBackup: true, css_presets: [null, { code: 5 }, { name: 's', code: 'a{b:url(//h/e)}' }] }, false],
    // A dark or light mode that isn't an object: no theme is imported, so there is nothing to refuse (themeFromFile below)
    [{ name: 'a', dark: { customCSS: '@import url(//h/g);', customCssEnabled: true }, light: true }, false],
    [{ name: 'a', dark: { customCSS: '@import url(//h/g);', customCssEnabled: true }, light: 'x' }, false],
    [{ name: 'a', dark: 1, light: { customCSS: '@import url(//h/g);', customCssEnabled: true } }, false],
    [{ name: 'a', dark: { manualOverrides: '--a: url(//h/h)', manualOverridesEnabled: true }, light: true }, false],
    [{ ...linkTheme(''), oled: 'x', her: linkMode('@import "//h/i";') }, false],
    [{ ...linkTheme(''), isLibraryBackup: true, themes: [{ h: 1, dark: linkMode('@import "//h/j";'), light: true }, { ...linkTheme(''), her: true, oled: linkMode('@import "//h/k";') }] }, false],
    ['@import "//h/f";', true], ['@import "//h/f";', false], ['a{b:c}', true], ['not json', false], ['5', true]
  ].map(([v, isCss]) => [v, isCss, linkedImportProblem(typeof v === 'string' ? v : JSON.stringify(v), isCss)]);
  // The one builder behind both the import and the check: a mode that isn't an object is refused, a missing or broken oled or her filled in
  out.themeFromFile = [null, {}, { dark: {}, light: true }, { dark: 'x', light: {} }, { dark: [], light: {} }, { name: 'n', dark: { l: 30 }, light: { l: 90 }, oled: 5, her: 'x' }]
    .map((d) => [structuredClone(d), themeFromFile(d, 'file')]);
  out.themeFromEntry = [null, { h: 10 }, { h: 10, dark: {}, light: true }, { dark: {}, light: true }, { name: 'e', dark: { l: 30 }, light: { l: 90 }, her: { l: 0 } }]
    .map((d) => [structuredClone(d), themeFromEntry(d)]);
  // Every shipped theme and fixture can still be installed by link
  out.linkedImportProblem_shipped = themes.map((t) => [t.file, linkedImportProblem(JSON.stringify(t.data))]).filter(([, p]) => p);
  // Auto-Scope's rewrites: a removed @keyframes leaves a space, and :root or html in a string or url token stays
  out.buildCustomCss = ['body{background:u@keyframes a{}rl(//h/t4)}', 'body{background:url("data:root/../../t6")}', 'body{background:url(data:root/../t7)}',
    ':root { --a: 1 } html.dark a { b: c } @keyframes k { to { x: 1 } }', 'a{content:":root html"} /* :root */ b{c:d}', 'body{background:u\u0001rl(//h/r8)}',
    '#sidebar { /*[FX]*/ background-color: var(--my-side) !important; }'].flatMap((css) =>
    [true, false].map((autoScope) => [css, autoScope, buildCustomCss({ customCSS: css, autoScope }, 'html.dark')]));
  out.extractKeyframes = ['', '@keyframes a { from { x: 1 } to { x: 2 } } .b { c: d }', '/* @keyframes x { */ .a { b: c }',
    '@keyframes open {', '"@keyframes" .a{} @keyframes z{0%{a:b}}', '.a{b:\\"} @keyframes z{to{a:b}} .c{d:e}', '.a{b:\\{} @keyframes y{to{a:b}}'].map((s) => [s, extractKeyframes(s)]);
  out.getDarkestStop = [[], [{ color: '#ffffff' }, { color: '#000000' }], [{ color: 'rgb(0,0,0)' }, { color: '#111111' }], [{ color: 'var(--x)' }]].map((s) => [s, getDarkestStop(s)]);
  out.minifyCss = ['/* c */ .a {\n  color: red;\n}\n\n.b  { x : y; }'].map((s) => [s, minifyCss(s)]);
  out.DEFAULT_MODE_DATA = [DEFAULT_MODE_DATA];
  out.createDefaultModeData = [createDefaultModeData({ l: 0, overrides: { a: 1 } })];
  // The designer page's own colours at every 5 of Lightness, measured: text
  // and muted text need 4.5:1 on the page, its panels and the dialogs, the
  // accent 3:1 there (focus rings, borders) and 4.5:1 on the page where it can
  out.designerChromeColors = MODES.flatMap((m) => Array.from({ length: 21 }, (_, i) => i * 5).map((l) => {
    const c = designerChromeColors(m, _shippedVars(createDefaultModeData({ l }), m).vars);
    const r = (x) => x.toFixed(2);
    const b = c.backgrounds;
    const below = [[c.textMain.ratio, CHROME_TEXT_MIN, 'text'], [c.textMuted.ratio, CHROME_TEXT_MIN, 'muted'], [c.accent.ratio, CHROME_INDICATOR_MIN, 'accent'],
      [c.knob.ratio, CHROME_INDICATOR_MIN, 'switch knob']]
      .filter(([ratio, min]) => !(ratio >= min)).map(([, , name]) => name);
    return [m, l, `page ${b.deep}, panel ${b.panel}, dialog ${b.surface}${b.elevated ? `, raised ${b.elevated}` : ''}, tint ${c.tint}`
      + ` | text ${c.textMain.hex} ${r(c.textMain.ratio)} | muted ${c.textMuted.hex} ${r(c.textMuted.ratio)}`
      + ` | accent ${c.accent.hex} ${r(c.accent.ratio)}, as text ${r(c.accent.textRatio)}, knob ${c.knob.hex} ${r(c.knob.ratio)} | ${below.length ? 'BELOW TARGET: ' + below.join(', ') : 'meets targets'}`];
  }));
  out.generatedAccent = MODES.flatMap((m) => [[m, generatedAccent({ h: 200, c: 30 }, m, 40)], [m, generatedAccent({ h: 'x', c: 30, paletteEnabled: false }, m, -40)]]);
  out.getDefaultColorForStep = MODES.map((m) => [m, steps.map((s) => getDefaultColorForStep(m, s))]);
  out.validateModeData = [
    {}, { h: 999, c: -5, l: '50', gradientAngle: null, gradientAnimationSpeed: 0, surfaceSidebarBlur: 99 },
    { gradientType: 'spiral', gradientRadialShape: 'square', gradientRadialSize: 'huge' },
    { paletteEnabled: 0, customCssEnabled: 'yes', canvasEnabled: 1, customCSS: 5, canvasScript: {}, manualOverrides: [] },
    { accent: '#ABCDEF', accent2: 'red', accent3: '#abc', gradientMeshBgColor: 'url(x)' },
    { overrides: { '--color-gray-50': '#fff', 'color': 'red', '--x': 'url(evil)', '--y': 5, ['--' + 'z'.repeat(70)]: '#000' } },
    { overrides: [], locks: { a: 1, b: 0 } }, { locks: 'x' },
    { gradientStops: [null, 'x', { color: 'url(x)', position: 200 }, { color: '#123456', position: '10' }] },
    { gradientStops: 'x', gradientMeshPoints: [{ color: '#fff', x: -1, y: 500, spread: 'a' }, 7] },
    { gradientStops: Array.from({ length: 40 }, (_, i) => ({ color: '#000000', position: i })) }
  ].map((d) => [structuredClone(d), validateModeData(d)]);
  out.normalizeModeData = [
    null, { oklch: { hue: 10, chroma: 20, lightness: 30 } }, { oklch: {} }, { locks: ['--a', '--b'] },
    { variables: { x: 1 }, h: 5 }, { manualOverrides: '--a: red' }, { manualOverrides: '  ' },
    { manualOverrides: '--a: red', manualOverridesEnabled: false }
  ].map((d) => [structuredClone(d), normalizeModeData(d)]);
  out.sanitizeGradientPreset = [null, {}, { name: 'x' }, { name: 'a'.repeat(130), stops: [{ color: '#fff', position: 5 }] },
    { name: 'm', type: 'mesh', meshPoints: [{ color: 'x(', x: 1, y: 2, spread: 99 }], angle: 'z', speed: 1 },
    { name: 'r', type: 'radial', radialShape: 'circle', radialSize: 'closest-side', stops: [null, { color: '#000' }] }
  ].map((p) => [p, sanitizeGradientPreset(p)]);
  // A preset without a usable name is named by its place, like a code preset
  out.sanitizeGradientPreset_unnamed = [{ stops: [] }, { name: ' ', stops: [] }, { name: 7, stops: [] }, { name: { a: 1 }, meshPoints: [] }, { name: ' n ', stops: [] }]
    .map((p, i) => [p, i, sanitizeGradientPreset(p, i)]);
  out.sanitizeGradientPresets = [null, [null, { name: 'x', stops: [] }], [{ name: 'a', stops: [] }, { stops: [] }, { name: '', meshPoints: [] }]].map((p) => [p, sanitizeGradientPresets(p)]);
  // A Canvas FX or CSS preset from an import or the server: dropped only when it isn't an object or its code isn't text;
  // a missing or unusable name is repaired, a valid preset comes back as it was
  out.sanitizeCodePreset = [null, 'x', [], {}, { name: 7, script: 'a()' }, { name: ' ', script: 'a()' }, { script: 'a()' }, { name: { a: 1 }, script: 'a()' },
    { name: 'n' }, { name: 'n', script: 5 }, { name: 'n', script: 'a()', settings: { speed: 2 } }, { name: 'n', code: '' }, { name: 'n', code: { x: 1 } }]
    .flatMap((p) => ['script', 'code'].map((k) => [p, k, sanitizeCodePreset(p, k, 'Fallback')]));
  out.sanitizeCodePreset_sameObject = [{ name: 'n', script: 'a()', settings: {} }].map((p) => sanitizeCodePreset(p, 'script', 'F') === p);
  out.sanitizeCodePresets = [null, [null, { name: 'n', script: 'a()' }, { name: 'm', script: 1 }, { name: '', script: 'b()' }]].map((p) => [p, sanitizeCodePresets(p, 'script', 'Animation')]);
  // An entry saved before locks existed keeps its overrides locked
  out.sanitizeSnapshotList = [null, [null, { dark: { h: 999 }, light: 'x' }],
    [{ dark: { overrides: { '--color-gray-900': '#101010' } }, light: { overrides: { '--color-gray-50': '#fafafa' }, locks: {} } }]].map((p) => [structuredClone(p), sanitizeSnapshotList(p)]);
  // A theme without Dark fills OLED and Her from its Light, as Selective Sync does
  out.ensureAllModes = [{}, { light: { l: 90 } }, { dark: { l: 20 } }, { dark: { l: 20 }, light: { l: 90 } }, { dark: { l: 20 }, oled: { l: 3 }, her: { l: 4 } }].map((d) => [structuredClone(d), ensureAllModes(d)]);
  out.migrateLegacyTheme = [{ h: 10, c: 20, l: 30, overrides: { '--color-gray-50': '#fff' } }, { h: 1, name: 'n' }, { h: 1, c: '7', l: null }].map((d) => [d, migrateLegacyTheme(d)]);
  out.readHiddenBackgrounds = [null, 'x', HIDDEN, { models: ['a', '', 5], folders: { a: 100, b: 'x', c: -5 }, chat: '50', dimming: null },
    { auth: { url: 'javascript:x' }, pages: { source: 'url', url: 'https://ok/x.png', share: 250 } },
    { pages: { source: 'url', url: 'http://insecure' }, behind: 0 },
    { auth: { url: '/api/v1/old/auth-background?v=1' }, pages: { source: 'url', url: '/api/v1/a/b/page-background?v=2' } },
    { auth: { url: '/api/v1/old/me/auth-background?v=3' }, pages: { source: 'url', url: '/api/v1/old/me/page-background?v=3' } }].map((v) => [v, readHiddenBackgrounds(v)]);
  // A personal designer (scope 'me') never keeps a sign-in page picture
  const config = window.__THEME_PRO_CONFIG__;
  window.__THEME_PRO_CONFIG__ = { ...config, scope: 'me' };
  out.readHiddenBackgrounds_personal = [HIDDEN,
    { pages: { source: 'url', url: '/api/v1/old/me/me/page-background?v=4' } },
    { pages: { source: 'url', url: '/api/v1/theme-designer/page-background?v=5' } },
    { pages: { source: 'url', url: '/api/v1/old/page-background?v=6' } }].map((v) => [v, readHiddenBackgrounds(v)]);
  window.__THEME_PRO_CONFIG__ = config;
  out.hasHiddenBackgrounds = [readHiddenBackgrounds(null), readHiddenBackgrounds(HIDDEN)].map((h) => hasHiddenBackgrounds(h));
  out.authUrlOk = ['', '/x', 'https://a/b', 'http://a', 'https://a/"x', '/' + 'a'.repeat(2050), 5].map((u) => [u, authUrlOk(u)]);
  out._repairSnapshotEntry = [null, [], 'x', { name: 5, version: 1.2, author: {}, updateUrl: Infinity }].map((s) => [s, _repairSnapshotEntry(s)]);
  out._isThemeEntry = [null, [], {}, { h: 5 }, { h: 0 }, { h: '250' }, { h: null }, { h: 5, dark: {}, light: {} }, { h: 5, dark: {} }, { h: 5, dark: {}, light: true }, { dark: {}, light: {} }, { dark: {}, light: null }].map((s) => [s, _isThemeEntry(s)]);
  out._isLegacyTheme = [null, [], {}, { h: 5 }, { h: 0 }, { h: '250' }, { h: null }, { h: 5, dark: {}, light: {} }, { h: 5, dark: {} }, { h: 5, dark: {}, light: true }, { dark: {}, light: {} }, { dark: {}, light: null }].map((s) => [s, _isLegacyTheme(s)]);
  out.toRawGitHub = ['', null, 5, 'https://github.com/a/b/blob/main/x.json', 'https://github.com/a/b/raw/main/x.json',
    'https://gist.github.com/u/abc123', 'https://gist.github.com/u/abc123/raw/x', 'https://example.com/x'].map((u) => [u, toRawGitHub(u)]);
  out.semverCompare = [['1.0.0', '1.0.0'], ['1.2', '1.10'], ['v2.0.0', '1.9.9'], ['1.0.0-beta.1', '1.0.0'], ['1.0.0-alpha', '1.0.0-beta'],
    ['1.0.0-1', '1.0.0-a'], ['1.0.0-a.1', '1.0.0-a'], ['x', '0.0.1'], [null, ''], ['1.0.0+build', '1.0.0']].map(([a, b]) => [a, b, Math.sign(semverCompare(a, b))]);
  out.labelOf = ['COUNT', 'CENTER_CALM', 'followTheme', 'speed', 'a__b'].map((k) => [k, labelOf(k)]);
  out.numberRange = [[60, ''], [0.7, ''], [-2, ''], [0, ''], [2.5, ''], [40, 'speed (5-200)'], [3, '1 to 2'], [8, '0..10']].map(([v, c]) => [v, c, numberRange(v, c)]);
  const script = "// ── Look ──\nconst COUNT = 60;          // how many (10-300)\nconst SPEED = 0.5; // speed\nconst COLOR = '#abc';\nconst ON = true;\nfunction f() {}\nconst AFTER = 1;";
  const cfgScript = "const CONFIG = {\n  // == Motion ==\n  speed: 2, // 1-5\n  glow: '#FF0000',\n  nested: { a: 1 },\n  on: false\n};\n";
  out.parseSettings = [script, cfgScript, "const CFG = { a: 1, b: '#fff', c: true };", '', null].map((s) => [s, parseSettings(s)]);
  out.applySettings = [[script, { COUNT: 90, SPEED: 0.25, COLOR: '#00FF00', ON: false, MISSING: 1 }], [script, { COUNT: 'x', COLOR: 'red' }],
    [cfgScript, { speed: 4, glow: '#00ff00', on: true }], [script, {}]].map(([s, c]) => [c, applySettings(s, c)]);
  out.buildGradientCss = [
    { gradientEnabled: true, gradientStops: [{ color: '#ff0000', position: 'x' }, { color: 'rgb(0, 0, 255)', position: 100 }], gradientAngle: null, gradientIntensity: null },
    { gradientEnabled: true, gradientType: 'radial', gradientRadialShape: 'circle; }', gradientStops: [{ color: '#000', position: 0 }, { color: '#fff', position: 100 }] },
    { gradientEnabled: true, gradientType: 'conic', gradientAnimation: true, gradientAnimationSpeed: 600, gradientStops: [{ color: '#111111', position: 0 }, { color: '#eeeeee', position: 100 }] },
    { gradientEnabled: true, gradientType: 'mesh', gradientMeshBgColor: 'x(', gradientMeshPoints: [{ color: '#f00', x: 'a', y: 5, spread: null }, { color: 'oklch(0.5 0.1 20)', x: 1, y: 2, spread: 3 }] },
    { gradientEnabled: true, gradientType: 'mesh', gradientMeshPoints: [{ color: '#f00' }] },
    { gradientEnabled: false, gradientStops: [{ color: '#000', position: 0 }, { color: '#fff', position: 100 }] },
    { gradientEnabled: true, gradientIntensity: 40, gradientStops: [{ color: '#202040', position: 0 }, { color: '#ff8800', position: 100 }] },
    { gradientEnabled: true, gradientType: 'mesh', gradientIntensity: 0, gradientMeshBgColor: '#101010', gradientMeshPoints: [{ color: '#f00', x: 10, y: 10, spread: 50 }, { color: '#00f', x: 90, y: 90, spread: 50 }] }
  ].map((d) => [d, buildGradientCss(d, '.scope', true), buildGradientCss(d, '.scope', false)]);
  // generateThemeSections over hostile mode data, as validateModeData leaves it
  const hostile = createDefaultModeData({
    customCSS: '/*[OWUI_VARS_END]*/ :root { --a: 1 } html.dark { --b: 2 } @keyframes k { from { x: 1 } }', customCssEnabled: true, autoScope: true,
    manualOverrides: '--color-gray-900: #010203\n--x: url(a) /* c */\nbad line\n--y: 1; --z: 2', manualOverridesEnabled: true,
    surfacesEnabled: true, surfaceSidebarOpacity: 30, surfaceCardsOpacity: 50, surfaceCardsBlur: 4, surfaceButtonsBlur: 2, surfaceFadeOpacity: 0,
    canvasEnabled: true, canvasScript: 'x', paletteEnabled: false, accent: '#ABCDEF'
  });
  themeData = { dark: hostile, light: createDefaultModeData({ customCSS: ':root { --c: 3 }', customCssEnabled: true, autoScope: false }), oled: createDefaultModeData({ l: 0 }), her: createDefaultModeData() };
  out.generateThemeSections_hostile = generateThemeSections();
  return out;
}

// What the library card match (isModeMatch), the import duplicate check
// (isThemeDuplicate) and Check for Updates (buildUpdateDiffHtml) say about a
// theme that differs from another in one field, in every mode
function themeComparison() {
  // It sets designer globals; put them back so later sections see what they would without it
  const saved = { themeData, syncSourceType, activeThemeRef };
  let savedSnapshots;
  try {
    const base = normalizeModeData({ h: 200, c: 30, l: 20, gradientStops: [{ color: '#112233', position: 0 }, { color: '#445566', position: 100 }] });
    const theme = (mode) => ({ name: 'Aurora', dark: mode, light: structuredClone(mode), oled: structuredClone(mode), her: structuredClone(mode) });
    const changes = [
      ['nothing', {}], ['h', { h: 30 }], ['paletteEnabled', { paletteEnabled: false }], ['accent', { accent: '#abcdef' }],
      ['overrides', { overrides: { '--color-gray-50': '#ffffff' } }], ['locks', { locks: { '--color-gray-50': true } }],
      ['manualOverrides', { manualOverrides: '--a: red', manualOverridesEnabled: true }], ['manualOverridesEnabled', { manualOverridesEnabled: true }],
      ['customCSS', { customCSS: '.a { b: c }' }], ['customCssEnabled', { customCssEnabled: true }], ['autoScope', { autoScope: false }],
      ['canvasEnabled', { canvasEnabled: true }], ['canvasScript', { canvasScript: 'x' }],
      ['gradientEnabled', { gradientEnabled: true }], ['gradientAnimationSpeed', { gradientAnimationSpeed: 25 }], ['gradientAngle', { gradientAngle: 90 }],
      ['gradientIntensity', { gradientIntensity: 40 }], ['gradientRadialShape', { gradientRadialShape: 'circle' }], ['gradientMeshBgColor', { gradientMeshBgColor: '#000000' }],
      ['a gradient stop color', { gradientStops: [{ color: '#112233', position: 0 }, { color: '#ff0000', position: 100 }] }],
      ['surfacesEnabled', { surfacesEnabled: true }], ['surfaceSidebarOpacity', { surfaceSidebarOpacity: 40 }],
      ['themeShowAuth', { themeShowAuth: false }], ['gradientAuthOnly', { gradientAuthOnly: true }]
    ];
    const sections = (html) => [...new Set([...html.matchAll(/class="update-diff-sub">([^<]*)</g)].map((m) => m[1]))];
    // The property rows of the dark mode's diff: the ones a section shows as differing
    const propRows = (html) => [...html.split('update-diff-section')[1].matchAll(/class="prop-key">([^<]*)<\/td><td>([^<]*)<\/td><td[^>]*>→<\/td><td>([^<]*)</g)]
      .map((m) => `${m[1]}: ${m[2]} → ${m[3]}`);
    const rows = changes.map(([label, change]) => {
      const mode = normalizeModeData({ ...structuredClone(base), ...structuredClone(change) });
      const html = buildUpdateDiffHtml(theme(base), theme(mode));
      return [label, {
        isModeMatch: isModeMatch(base, mode),
        isThemeDuplicate: isThemeDuplicate(theme(mode), [theme(base)]),
        updateDiff: sections(html),
        rows: propRows(html)
      }];
    });
    // A mode as an old file holds it, before normalizeModeData fills in the
    // fields it leaves out, against the same mode normalized
    const raw = { h: 200, c: 30, l: 20, gradientStops: structuredClone(base.gradientStops) };
    rows.push(['nothing, one side not normalized', {
      isModeMatch: isModeMatch(base, raw),
      isThemeDuplicate: isThemeDuplicate(theme(raw), [theme(base)]),
      updateDiff: sections(buildUpdateDiffHtml(theme(base), theme(raw)))
    }]);
    // Apply Library Theme (applySyncToMode), then what the comparison says
    // about the mode it wrote against the source it applied
    const ALL = { syncPalette: true, syncOverrides: true, syncCss: true, syncCanvas: true, syncGradient: true, syncSurfaces: true, syncAuth: true, rebuildLocks: true };
    const applied = (target, source, opts) => attempt(() => {
      themeData = { dark: normalizeModeData(structuredClone(target)), light: createDefaultModeData(), oled: createDefaultModeData(), her: createDefaultModeData() };
      applySyncToMode('dark', structuredClone(source), opts);
      const d = themeData.dark;
      return { differs: modeSectionDiffs(source, d), gradientAnimationSpeed: d.gradientAnimationSpeed, paletteEnabled: d.paletteEnabled, themeShowAuth: d.themeShowAuth };
    });
    const partial = { h: 200, c: 30, l: 20, gradientEnabled: true, gradientStops: structuredClone(base.gradientStops) };
    rows.push(['apply everything: source without gradientAnimationSpeed or themeShowAuth onto speed 15, auth off',
      applied({ ...base, gradientAnimationSpeed: 15, themeShowAuth: false }, partial, ALL)]);
    rows.push(['apply Auth Page Visibility only: palette switched off in the source',
      applied(base, { ...base, paletteEnabled: false }, { syncAuth: true })]);
    // What the Selective Sync badges compare each target with (getSyncSourceData)
    const sourceL = (type, id, target, refs) => attempt(() => {
      syncSourceType = type; _heldThemes.set('sync', id);
      activeThemeRef = refs;
      const src = getSyncSourceData(target);
      return src ? src.l : null;
    });
    const refsAll = { dark: { type: 'snapshot', id: 0 }, oled: { type: 'snapshot', id: 0 }, light: { type: 'snapshot', id: 0 }, her: { type: 'snapshot', id: 0 } };
    savedSnapshots = Storage.get('snapshots', []);
    Storage.set('snapshots', [{ name: 'No OLED', dark: { ...base, l: 20 }, light: { ...base, l: 90 } }, { name: 'Own OLED', dark: { ...base, l: 20 }, light: { ...base, l: 90 }, oled: { ...base, l: 7 }, her: { ...base, l: 80 } }]);
    themeData = { dark: normalizeModeData({ ...base, l: 20 }), light: createDefaultModeData(), oled: createDefaultModeData({ l: 5 }), her: createDefaultModeData() };
    rows.push(['badge source l: gallery theme without oled, for oled', sourceL('snapshot', 0, 'oled', refsAll)]);
    rows.push(['badge source l: gallery theme without oled, for her', sourceL('snapshot', 0, 'her', refsAll)]);
    rows.push(['badge source l: sync from dark, both modes from a theme with its own oled, for oled', sourceL('active-mode', null, 'oled', { ...refsAll, dark: { type: 'snapshot', id: 1 }, oled: { type: 'snapshot', id: 1 } })]);
    rows.push(['badge source l: sync from dark, for light', sourceL('active-mode', null, 'light', refsAll)]);
    return rows;
  } finally {
    ({ themeData, syncSourceType, activeThemeRef } = saved);
    _heldThemes.delete('sync');
    if (savedSnapshots !== undefined) Storage.set('snapshots', savedSnapshots);
  }
}

// The bootloader: the CSS enforceTheme puts on a page for a delivered theme
// (cases built by golden.py from what the Python side serves)
function bootloaderCases({ blobs, cases }) {
  const B = window.__boot;
  const out = [];
  for (const c of cases) {
    const css = blobs[c.css], state = blobs[c.state];
    history.replaceState(null, '', c.path);
    localStorage.setItem('theme', c.theme);
    document.getElementById('owui-dev-live-theme')?.remove();
    B.set({ _owuiThemeCss: css, _owuiThemeState: state, _parsedState: null, _personal: !!c.personal, _disabled: false });
    const r = attempt(() => { B.enforceTheme(); return null; });
    const el = document.getElementById('owui-dev-live-theme');
    out.push({ id: c.id, threw: r && r.threw, css: el ? el.textContent : null, dataTheme: document.documentElement.getAttribute('data-theme'), classes: document.documentElement.className });
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.className = '';
  }
  return out;
}

function bootloaderUnits(variables) {
  const B = window.__boot;
  const out = {};
  out.themeToMode = ['dark', 'oled-dark', 'light', 'her', 'nope', ''].map((t) => [t, B.themeToMode(t)]);
  out.bgShare = [null, undefined, '', 0, 50.6, 150, -5, 'x', '30'].map((v) => [v === undefined ? 'undefined' : v, B.bgShare(v)]);
  out.bgShares = [null, ['a', '', 5, 'b'], { a: 50, b: 'x', '': 1 }].map((v) => [v, B.bgShares(v)]);
  out.onOtherPage = ['/', '/c/1', '/c', '/folders/x', '/auth', '/s/abc', '/workspace', '/notes', '/admin/settings', '/cx'].map((p) => {
    history.replaceState(null, '', p);
    return [p, B.onOtherPage()];
  });
  history.replaceState(null, '', '/');
  // The Canvas FX palette payload for each mode of the hostile designer case
  out.buildCanvasTheme = Object.entries(variables).map(([mode, v]) => {
    const config = v.config;
    const hue = Number(config.h) || 0;
    const chroma = config.paletteEnabled === false ? 0 : (Number(config.c) || 0);
    // The page resolves --color-base-* from the --app-base-* the theme sets
    return [mode, B.buildCanvasTheme((name) => v.vars[name.replace('--color-base-', '--app-base-')] || '', B._colorToRgb, mode, hue, chroma, config)];
  });
  return out;
}

// ── The rules ──
// One section per bug fixed before, named by its rule. fns has the functions
// by what they do (RULE_NAMES in golden.py).

// Every way a script can mention document, and what else it needs to say
// where it ran (see livePage)
const DOCUMENT_SCRIPTS = [
  'const t = document.title;', '// no document here', 'const a = 1; // no document here', 'const a = 1;// no document here',
  '/* no document here */', '/* no\n   document\n   here */', "const s = 'document';", "const u = 'https://x.test/document';",
  "const has = typeof document !== 'undefined';", 'const documents = 1;', 'const mydocument = 1;', '// first\nconst t = document.title;'
];
const listener = (name) => `\nonmessage = (e) => { const { canvas, env, ...said } = e.data; const heard = { ...said, script: '${name}' }; typeof window === 'undefined' ? postMessage(heard) : window.__heard.push(heard); };`;

async function designerRules({ names, scripts }) {
  const fns = Object.fromEntries(Object.entries(names).map(([what, name]) => [what, (0, eval)(name)]));
  const config = window.__THEME_PRO_CONFIG__;
  const text = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el.textContent.replace(/\s+/g, ' ').trim(); };
  const out = {};

  out['[I-088] the card of a Canvas FX script that mentions document'] = scripts.map((s) => [s, fns.cardSummary(s, 'script').replace(/ · \d+ lines?$/, '')]);
  out['[I-089] the card of an isolated Canvas FX script'] = ['/* tdp:isolated */\nonmessage = () => {};', '/* tdp:isolated */\ndocument.title;', ' /* tdp:isolated */\nonmessage = () => {};',
    '// tdp:isolated\nonmessage = () => {};'].map((s) => [s, fns.cardSummary(s, 'script')]);

  const GRADIENTS = ['body { background: linear-gradient(red, blue); }', 'BODY { BACKGROUND-IMAGE: Radial-Gradient(red, blue); }', 'body { background: repeating-conic-gradient(red, blue); }',
    'body { background: red; }', '.a { mask-image: linear-gradient(red, blue); }', '', null, undefined];
  out['[I-129] custom CSS that hides the gradient'] = GRADIENTS.flatMap((customCSS) => [true, undefined, false].map((customCssEnabled) =>
    [customCSS === undefined ? 'undefined' : customCSS, customCssEnabled === undefined ? 'switch not saved' : customCssEnabled ? 'on' : 'off', attempt(() => fns.cssHidesGradient({ customCSS, customCssEnabled }))]));

  // An installed theme, and what its update address serves now
  const theme = (dark) => ({ name: 'T', dark, light: {} });
  const el = document.createElement('div');
  const updates = [
    ['nothing changed', theme({ canvasScript: 'a()', customCSS: 'b{}' }), theme({ canvasScript: 'a()', customCSS: 'b{}' })],
    ['not downloaded yet', theme({}), null],
    ['a new script', theme({}), theme({ canvasScript: 'a()' })],
    ['another script', theme({ canvasScript: 'a()' }), theme({ canvasScript: 'b()' })],
    ['another script, in Her only', theme({}), { ...theme({}), her: { canvasScript: 'b()' } }],
    ['the same script with a line more at the end', theme({ canvasScript: 'a()' }), theme({ canvasScript: 'a()\n' })],
    ['the same script, switched on', theme({ canvasScript: 'a()', canvasEnabled: false }), theme({ canvasScript: 'a()', canvasEnabled: true })],
    ['the same script, switched off', theme({ canvasScript: 'a()', canvasEnabled: true }), theme({ canvasScript: 'a()', canvasEnabled: false })],
    ['switched on without a script', theme({}), theme({ canvasScript: ' \n', canvasEnabled: true })],
    ['script removed', theme({ canvasScript: 'a()' }), theme({})],
    ['CSS that loads a picture', theme({}), theme({ customCSS: 'body { background: url(https://h.test/a.png); }' })],
    ['another picture in the CSS', theme({ customCSS: 'body { background: url(https://h.test/a.png); }' }), theme({ customCSS: 'body { background: url(https://h.test/b.png); }' })],
    ['the same CSS, switched on', theme({ customCSS: 'a{}', customCssEnabled: false }), theme({ customCSS: 'a{}', customCssEnabled: true })],
    ['CSS of spaces only', theme({}), theme({ customCSS: ' \n', customCssEnabled: true })],
    ['an override that loads a picture', theme({}), theme({ manualOverrides: '--a: url(https://h.test/a.png)' })],
    ['a script and CSS', theme({}), theme({ canvasScript: 'a()', customCSS: 'a{}' })],
    ['a mode the installed theme lacks', { name: 'T', light: {} }, theme({ canvasScript: 'a()', customCSS: 'a{}' })]
  ];
  out['[I-202] what an update adds'] = updates.map(([what, local, remote]) => {
    fns.updateWarning(el, local, remote);
    return [what, `script ${fns.scriptRisk(local, remote)}, CSS ${fns.cssRisk(local, remote) ? 'adds' : 'none'}, warned: ${el.style.display === 'none' ? 'no' : text(el.innerHTML)}`];
  });

  // JSON from an update address is anything: every field of the wrong type, a mode at a time
  const odd = [
    { canvasScript: 5, customCSS: 5, manualOverrides: 5 }, { canvasScript: {}, customCSS: [], manualOverrides: true, canvasEnabled: true, customCssEnabled: true, manualOverridesEnabled: true },
    { canvasScript: null, customCSS: null, manualOverrides: null, canvasEnabled: true }, { gradientStops: null, gradientMeshPoints: null, gradientEnabled: true },
    { gradientStops: [null, 5, 'x', { color: 5, position: 'x' }, {}], gradientMeshPoints: [null, { x: {}, y: null, spread: [] }], gradientEnabled: true, gradientType: 5 },
    { overrides: null, locks: null }, { overrides: 'x', locks: 5 }, { overrides: { '--color-gray-50': 5, '--color-gray-900': null }, locks: [null] }, { h: {}, c: [], l: 'x', accent: 5 },
    { surfacesEnabled: 'x', surfaceSidebarOpacity: {}, themeShowAuth: 5, gradientAuthOnly: 'x' }, 5, 'x', true, [], [5]
  ];
  const sound = { name: 'T', dark: { h: 200, c: 20, l: 14, canvasScript: 'a()', customCSS: 'b{}', gradientStops: [{ color: '#112233', position: 0 }] }, light: {} };
  out['[I-205] the update dialog over odd values'] = odd.flatMap((mode) => [[sound, { name: 5, version: 2, dark: mode, light: {} }, 'served'], [{ name: 5, dark: mode, light: {} }, sound, 'installed']])
    .map(([local, remote, side]) => [side, (side === 'served' ? remote : local).dark, attempt(() => {
      fns.updateWarning(el, local, remote);
      const diff = document.createElement('div');
      diff.innerHTML = fns.updateDiff(local, remote);
      return `opens, says ${[...diff.querySelectorAll('.update-diff-badge')].map((b) => b.textContent.trim()).join(' | ')}; script ${fns.scriptRisk(local, remote)}`;
    })]);

  // What a remote read does with each address: refused, or the address it asked. A stand-in for
  // fetch answers, after a redirect where one is given.
  const realFetch = window.fetch;
  const reads = async (domains, url, redirectedTo, read = () => fns.fetchText(url)) => {
    const asked = [];
    window.__THEME_PRO_CONFIG__ = { ...config, allowedImportDomains: domains };
    window.fetch = async (address) => {
      asked.push(String(address));
      const answer = new Response('{"dark": {}, "light": {}, "manifestVersion": 1, "themes": {}}');
      Object.defineProperties(answer, { redirected: { value: !!redirectedTo }, url: { value: redirectedTo || String(address) } });
      return answer;
    };
    let result;
    try { result = await read() ? 'read' : 'nothing'; } catch (e) { result = `refused: ${e.message}`; }
    window.fetch = realFetch;
    window.__THEME_PRO_CONFIG__ = config;
    return `${result}; asked ${asked.join(', ') || 'no one'}`;
  };
  const LIST = [' Example.com ', '', 'raw.githubusercontent.com'];
  const rows = [];
  for (const [url, redirectedTo] of [['https://example.com/a.json'], ['https://EXAMPLE.com/a.json'], ['https://cdn.example.com/a.json'], ['https://notexample.com/a.json'],
    ['https://example.com.evil.test/a.json'], ['https://example.com@evil.test/a.json'], ['https://evil.test/example.com'], ['https://evil.test/?example.com'], ['//evil.test/a.json'],
    ['https://[broken/a.json'], ['data:application/json,{}'], ['/a.json'], ['https://github.com/a/b/blob/main/x.json'], ['https://gist.github.com/u/abc123'],
    ['https://example.com/a.json', 'https://cdn.example.com/b.json'], ['https://example.com/a.json', 'https://evil.test/b.json'], ['https://example.com/a.json', 'https://notexample.com/b.json']]) {
    rows.push([url, redirectedTo ? `sent on to ${redirectedTo}` : 'direct', await reads(LIST, url, redirectedTo)]);
  }
  rows.push(['the list has github.com, not where its files are read from', 'https://github.com/a/b/blob/main/x.json', await reads(['github.com'], 'https://github.com/a/b/blob/main/x.json')]);
  for (const list of [[], [' ', '']]) rows.push([list, 'https://evil.test/a.json', 'sent on to https://worse.test/b.json', await reads(list, 'https://evil.test/a.json', 'https://worse.test/b.json')]);
  rows.push(["a theme's own update address, off the list", await reads(LIST, null, null, () => fns.fetchTheme('https://evil.test/theme.json'))]);
  rows.push(['the list of updates, off the list', await reads(['intranet.test'], null, null, () => fns.fetchManifest())]);
  rows.push(['the list of updates, on it', await reads(LIST, null, null, () => fns.fetchManifest())]);
  out['[I-218] Allowed Import Domains over every remote read'] = rows;

  const lightVars = (gray50) => ({ ...fns.shippedVars(fns.defaults({ l: 95 }), 'light').vars, '--color-gray-50': gray50 });
  out['[I-174] lightness in percent'] = ['oklch(14.5% 0 0)', 'oklch(0.145 0 0)', 'oklch( 90% 0.1 20 / 50%)', 'oklch(0.9 0.1 20 / 50%)', 'oklch(100% 0 0)', 'oklch(0% 0 0)']
    .map((color) => [color, `lightness ${fns.lightnessOf(color)}, a Light page of it is washed out: ${fns.washedOut('light', lightVars(color)).light}`]);

  // Overrides by Open WebUI's new names and its old ones must be measured alike
  const report = (mode, data) => {
    const vars = fns.shippedVars(fns.defaults(data), mode).vars;
    return fns.contrastPairs(mode).map((p) => { const [fg, bg] = [vars[p.fg], vars[p.bg]].map(fns.resolveColor); return `${p.label} ${fg} on ${bg} ${fns.contrast(fg, bg).toFixed(2)}`; }).join('; ')
      + `; washed out: ${JSON.stringify(fns.washedOut(mode, vars))}`;
  };
  out['[I-180] contrast of a palette whose manual overrides turn it around'] = ['dark', 'oled', 'light', 'her'].flatMap((mode) => ['--app-base-', '--color-gray-'].flatMap((prefix) => [true, false].map((paletteEnabled) => {
    const [page, ink] = mode === 'dark' || mode === 'oled' ? ['#f4f4f5', '#18181b'] : ['#18181b', '#f4f4f5'];
    const steps = mode === 'dark' || mode === 'oled' ? { 900: page, 50: ink } : { 50: page, 950: ink };
    const manualOverrides = Object.entries(steps).map(([step, color]) => `${prefix}${step}: ${color}`).join('\n');
    return [mode, `${prefix}*`, paletteEnabled ? 'palette on' : 'palette off', report(mode, { h: 200, c: 20, l: mode === 'dark' ? 14 : mode === 'oled' ? 0 : 95, paletteEnabled, manualOverridesEnabled: true, manualOverrides })];
  })));

  // Presets already in a gallery from before they were checked on the way in
  const evil = 'red; } body { background: url(https://h.test/x)';
  out['[I-215] applying a gradient preset stored before presets were checked'] = [
    { name: 'a', stops: [{ color: evil, position: 0 }, { color: '#123456', position: '100%' }], angle: '1deg; }' },
    { name: 'b', type: 'radial', radialShape: 'circle; }', radialSize: 'huge', radialPosX: evil, stops: [null, { color: 'url(x)' }, { color: '#000', position: 1e9 }], intensity: 'x', speed: 5000 },
    { name: 'c', type: 'mesh', meshBgColor: evil, meshPoints: [{ color: evil, x: evil, y: 5, spread: 99 }, 7, { color: '#fff' }] },
    { name: 'd', type: 'spiral', stops: 'x', meshPoints: {} }, { name: 'e' }
  ].map((p) => { const data = attempt(() => fns.applyPreset(structuredClone(p))); return [p, data, attempt(() => fns.gradientCss(data, '.scope', true))]; });
  return out;
}

// The time of the clean-up of old rules, over a rule whose selector list is
// ten times as long. A busy machine only ever slows a round down, so the best
// of several counts.
function bootRules() {
  const B = window.__boot;
  const out = {};
  const css = (n) => 'body::before { content: "x"; } .a { b: c } ' + '.one-of-many-selectors:hover, '.repeat(n) + '.z { color: red }';
  let round = 0;
  const time = (text) => {
    let best = Infinity;
    for (let i = 0; i < 5; i++) {
      let calls = 0;
      const from = performance.now();
      // A new comment each time: the result is kept while the CSS is the same
      do { B.set({ _owuiThemeCss: `${text}/*${round++}*/` }); B.enforceTheme(); calls++; } while (performance.now() - from < 20);
      best = Math.min(best, (performance.now() - from) / calls);
    }
    return best;
  };
  localStorage.setItem('theme', 'dark');
  B.set({ _owuiThemeState: '{}', _parsedState: null, _personal: false, _disabled: false });
  time(css(20));
  const ratio = time(css(2000)) / time(css(200));
  const cleaned = document.getElementById('owui-dev-live-theme').textContent;
  // In proportion it is ten or less; a clean-up that starts over at every character takes a hundred times as long
  out['[I-231] ten times the CSS takes ten times as long to clean, not a hundred'] = `${ratio < 40 ? 'in proportion' : `${Math.round(ratio)} times as long`}, old rule ${cleaned.includes('body::before') ? 'STILL THERE' : 'gone'}`;
  document.getElementById('owui-dev-live-theme').remove();
  return out;
}

// What fn(item) gives for each item, a few at a time; how it failed when it did
async function eachOf(items, fn) {
  const out = [];
  const queue = items.map((item, i) => [item, i]);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let next; (next = queue.shift());) out[next[1]] = await fn(next[0]).catch((e) => `failed: ${e.message.split('\n')[0]}`);
  }));
  return out;
}

// A page laid out like Open WebUI's chat, with the whole bootloader in it as
// its loader.js and a stand-in for the server. spec: path, viewport, signedIn,
// css (the page's own), chat ([left, width] of the chat area and the message
// input), instance and mine ({css, state} each), stored (localStorage). Says
// what the theme put on the page and what its Canvas FX script was sent.
async function livePage(browser, loader, spec) {
  const context = await browser.newContext({ viewport: spec.viewport || { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((stored) => {
      Object.entries(stored).forEach(([k, v]) => localStorage.setItem(k, v));
      window.__heard = [];
      window.__workers = 0;
      const RealWorker = window.Worker;
      window.Worker = class extends RealWorker {
        constructor(...args) {
          super(...args);
          const worker = ++window.__workers;
          this.addEventListener('message', (e) => window.__heard.push({ ...e.data, worker }));
        }
      };
    }, { theme: 'dark', ...(spec.signedIn ? { token: `h.${Buffer.from('{"id":"u1"}').toString('base64')}.s` } : {}), ...spec.stored });
    const [area, input] = spec.chat || [];
    const at = ([left, width]) => `style="position:fixed;bottom:0;height:60px;left:${left}px;width:${width}px"`;
    const html = `<!doctype html><html class="dark"><head><style>${spec.css || ''}</style><script src="/static/loader.js" defer></script></head><body>`
      + (area ? `<div id="chat-container" ${at(area)}></div>` : '') + (input ? `<div id="message-input-container" ${at(input)}></div>` : '')
      // A chat's background image and the layer Open WebUI dims it with
      + '<div class="pointer-events-none absolute bg-cover" style="background-image:url(/x.png)"></div><div id="dimming" class="pointer-events-none"></div></body></html>';
    const files = { '/theme.css': spec.instance?.css, '/state.json': spec.instance?.state, '/me/theme.css': spec.mine?.css, '/me/state.json': spec.mine?.state };
    await context.route('**/*', (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/static/loader.js') return route.fulfill({ contentType: 'text/javascript', body: loader });
      const file = Object.keys(files).sort((a, b) => b.length - a.length).find((f) => pathname.startsWith('/api/') && pathname.endsWith(f));
      if (file) return files[file] ? route.fulfill({ contentType: 'text/plain', headers: { ETag: `"${file}"` }, body: files[file] }) : route.fulfill({ status: 204 });
      if (pathname.startsWith('/api/')) return route.fulfill({ status: 204 });
      return route.fulfill({ contentType: 'text/html', body: html });
    });
    await page.goto(ORIGIN + spec.path);
    // The server's theme is on: a browser's own copy (spec.stored) is named "copy"
    await page.waitForFunction(() => /^(?!.*--theme: copy)/s.test(document.getElementById('owui-dev-live-theme')?.textContent || '--theme: copy'));
    // Its canvas goes on with it; two frames more is ample. Then the last script started says what it was sent.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 50)))));
    const init = await page.waitForFunction(() => {
      if (!document.querySelector('canvas#owui-theme-canvas-bg')) return { none: true };
      return window.__heard.findLast((m) => m.type === 'init' && (!m.worker || m.worker === window.__workers));
    }).then((h) => h.jsonValue());
    const result = await page.evaluate(() => ({
      css: document.getElementById('owui-dev-live-theme').textContent,
      workers: window.__workers,
      dimming: getComputedStyle(document.getElementById('dimming')).opacity
    }));
    result.init = init.none ? null : init;
    if (errors.length) throw new Error(`the bootloader failed on ${spec.path}: ${errors.join('; ')}`);
    return result;
  } finally {
    await context.close();
  }
}

async function liveRules(browser, loader) {
  const out = {};
  const live = (spec) => livePage(browser, loader, { path: '/', ...spec });
  const state = (dark, more) => JSON.stringify({ dark, ...more });
  const plays = (name, more) => ({ canvasEnabled: true, canvasScript: listener(name), ...more });
  const css = (name) => `:root { --theme: ${name}; }`;
  const themeOn = (r) => (r.css.match(/--theme: (\w+)/) || [])[1];

  // A browser that showed the instance theme before keeps a copy of it
  const shared = (name) => ({ css: css(name), state: state(plays(name, { accent: '#ff0000' }), { _hiddenBackgrounds: { dimming: 20 } }) });
  const instance = shared('instance');
  const stored = { owui_dev_theme_v1_css: shared('copy').css, owui_dev_theme_v1: shared('copy').state };
  out['[I-058] a personal theme saved without a state, in a browser that knows the instance theme'] = await eachOf([
    ['signed out', {}],
    ['personal theme with a state of its own', { signedIn: true, mine: { css: css('personal'), state: state(plays('personal')) } }],
    ['personal theme without one', { signedIn: true, mine: { css: css('personal') } }]
  ], async ([what, spec]) => {
    const r = await live({ instance, stored, ...spec });
    return [what, `colors of the ${themeOn(r)} theme, animation: ${r.init ? `the ${r.init.script} one, accent ${r.init.theme.colors.accent}` : 'none'}, dimming over a chat's image: ${r.dimming}`];
  });

  // The sign-in page hides this theme's colors, and only it shows its custom CSS
  const part = (name) => `/*[OWUI_${name.toUpperCase()}_START]*/.${name} { a: b }/*[OWUI_${name.toUpperCase()}_END]*/`;
  const _cssSections = Object.fromEntries(['vars', 'structural', 'gradient', 'custom'].map((n) => [n, part(n)]));
  const signIn = { css: css('instance') + Object.values(_cssSections).join(''), state: state({ themeShowAuth: false, customCssAuthOnly: true }, { _cssSections }) };
  out['[I-072] which pages count as the sign-in page'] = await eachOf(['/auth', '/auth/', '/auth?redirect=/c/1', '/auth/sessions/abc', '/auth/x', '/authors', '/'], async (path) => {
    const plain = await live({ path, instance: signIn, signedIn: true });
    const own = await live({ path, instance: { css: css('instance'), state: '{}' }, signedIn: true, mine: { css: css('personal'), state: '{}' } });
    return [path, `shows ${Object.keys(_cssSections).filter((n) => plain.css.includes(`.${n} {`)).join(', ')}`, `for someone with a personal theme: the ${themeOn(own)} one`];
  });

  out['[I-088] where a Canvas FX script that mentions document runs'] = await eachOf(DOCUMENT_SCRIPTS, async (script) => {
    const r = await live({ instance: { css: css('instance'), state: state({ canvasEnabled: true, canvasScript: script + listener('x') }) } });
    return [script, r.workers === 0 ? 'on the page' : r.init && r.workers === 1 ? 'in a worker' : `${r.workers} workers started`];
  });

  // The window, and the chat area and the message input as Open WebUI lays them out
  out['[I-098] the chat column a script calms'] = await eachOf([
    ['1920 px, sidebar open', 1920, [260, 1660], [690, 800]],
    ['1920 px, sidebar open, Widescreen Mode', 1920, [260, 1660], [270, 1640]],
    ['1920 px, Widescreen Mode, text at 20 px', 1920, [0, 1920], [10, 1900], 20],
    ['3840 px, Widescreen Mode, text at 20 px', 3840, [0, 3840], [10, 3820], 20],
    ['1080 px, sidebar open', 1080, [260, 820], [270, 800]],
    ['1080 px, sidebar closed', 1080, [0, 1080], [76, 928]],
    ['390 px, a phone', 390, [0, 390], [10, 370]],
    ['a page without a message input', 1280, [0, 1280]]
  ], async ([what, width, area, input, rootFont]) => {
    const r = await live({ viewport: { width, height: 800 }, chat: [area, input], css: rootFont ? `html { font-size: ${rootFont}px; }` : '', instance: { css: css('instance'), state: state(plays('x')) } });
    const c = r.init.column;
    // Where the calm band around the column ends, as canvas-fx/README.md has scripts draw it
    const bright = c && ['left', 'right'].map((side) => Math.round(Math.abs(c.x - c[side]) - (c.width / 2 + 56) * 1.2));
    return [what, c, c ? `bright at the edges: ${bright.join(' and ')} px` : ''];
  });

  const scale = (name, colors) => `:root { ${Object.entries(colors).map(([step, c]) => `--color-${name}-${step}: ${c};`).join(' ')} }`;
  const blues = { 50: '#e8eefc', 100: '#d0dcf8', 200: '#a8bdf0', 300: '#7f9be6', 400: '#5a7cd8', 500: '#3f61c2', 600: '#314da0', 700: '#263d80', 800: '#1c2e63', 850: '#17264f', 900: '#111d3d', 950: '#0a1226' };
  const reds = Object.fromEntries(Object.entries(blues).map(([step, c]) => [step, `#${c.slice(5)}${c.slice(3, 5)}${c.slice(1, 3)}`]));
  out['[I-104] the palette a script gets'] = await eachOf([
    ['Open WebUI 0.13.4, a grey scale only', scale('gray', blues)],
    ['a base scale beside another grey scale', scale('gray', reds) + scale('base', { 0: '#fdfdff', ...blues, 1000: '#010103' })],
    ['neither', '']
  ], async ([what, pageCss]) => {
    const { theme } = (await live({ css: pageCss, instance: { css: css('instance'), state: state(plays('x', { h: 200, c: 20 })) } })).init;
    return [what, `ramp ${Object.values(theme.ramp).join(' ')}; background ${theme.colors.background}, surface ${theme.colors.surface}, text ${theme.colors.text}, muted ${theme.colors.muted}`];
  });
  return out;
}

// The designer page golden.py built (rules_designer_page), driven as an admin
// would, with a stand-in for everything it asks for
async function designerPageRules(browser, { html, host, base }) {
  const out = {};
  const open = async (offscreen) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    if (!offscreen) await page.addInitScript(() => { delete HTMLCanvasElement.prototype.transferControlToOffscreen; });
    // Every toast, since the next one replaces it
    await page.addInitScript(() => {
      window.__toasts = [];
      document.addEventListener('DOMContentLoaded', () => new MutationObserver(() => window.__toasts.push(document.getElementById('action-toast').textContent.trim()))
        .observe(document.getElementById('action-toast'), { childList: true, characterData: true, subtree: true }));
    });
    const odd = { name: 5, version: 2, author: { a: 1 }, description: 7, dark: { canvasScript: 5, customCSS: 5, gradientStops: [null, { color: 5 }], overrides: 'x', h: {} }, light: { h: 'x' } };
    const answers = {
      [`${host}/odd.json`]: odd,
      [`${host}/picture.json`]: { ...base, name: 'Remote picture', version: '2.0.0', dark: { ...base.dark, customCSS: 'body { background: url(https://h.test/x.png); }' } }
    };
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url === ORIGIN + '/designer') return route.fulfill({ contentType: 'text/html', body: html });
      if (/\/manifest\.json$/.test(url)) return route.fulfill({ json: { manifestVersion: 1, themes: { a: { version: '2.0.0', updateUrl: `${host}/listed.json` } } }, headers: { 'Access-Control-Allow-Origin': '*' } });
      if (answers[url]) return route.fulfill({ json: answers[url], headers: { 'Access-Control-Allow-Origin': '*' } });
      if (/\/consult$/.test(url)) return route.fulfill({ json: { hue: 25, chroma: 30, lightness: 14, gradient: true, name: 'Copper' } });
      return route.fulfill({ status: /\/events/.test(url) ? 204 : 404, body: '' });
    });
    await page.goto(ORIGIN + '/designer');
    await page.waitForFunction(() => document.getElementById('snapshot-list')?.children.length);
    return { page, errors, mode: (m) => page.click(`.mode-btn[data-mode="${m}"]`), tab: (t) => page.click(`.tab[data-tab="${t}"]`) };
  };

  // A step that fails says so in its own section, with what the page threw
  const step = async (name, errors, fn) => {
    try { out[name] = await fn(); } catch (e) { out[name] = `failed: ${[...errors, e.message.split('\n')[0]].join('; ')}`; }
  };

  const badges = [];
  for (const offscreen of [true, false]) {
    const { page, errors, mode, tab } = await open(offscreen);
    await step('[I-089] the badge over the Canvas FX editor', errors, async () => {
      await tab('canvas');
      for (const [m, what] of [['dark', 'an isolated script'], ['light', 'a script with document in a comment'], ['oled', 'a script that uses document']]) {
        await mode(m);
        badges.push([what, offscreen ? 'a browser with OffscreenCanvas' : 'one without', await page.isVisible('#canvas-worker-badge') ? (await page.textContent('#canvas-worker-badge')).trim() : 'no badge']);
      }
      return badges;
    });
    await page.context().close();
  }

  const { page, errors, mode, tab } = await open(true);
  await step('[I-211] saved themes with a gradient', errors, async () => {
    const names = () => page.$$eval('#snapshot-list > [data-item]', (cards) => cards.map((c) => c.getAttribute('aria-label')).join(', '));
    const all = await names();
    await page.click('#tag-filter-toggle-btn');
    await page.click('#tag-filter-dropdown [data-filter="gradient"]');
    return [['All Themes', all], ['Gradient', await names()]];
  });

  // The warning under the Gradient tab, then the consultant's own words
  await step('[I-129] the designer over a gradient that custom CSS hides', errors, async () => {
    const rows = [];
    await tab('bg');
    for (const [m, what] of [['dark', 'custom CSS with a gradient'], ['oled', 'custom CSS without one'], ['light', 'no custom CSS']]) {
      await mode(m);
      rows.push([what, 'the Gradient tab', await page.isVisible('#gradient-conflict-warning') ? 'warns' : 'says nothing']);
    }
    for (const [m, what] of [['oled', 'custom CSS without a gradient'], ['dark', 'custom CSS with one']]) {
      await mode(m);
      await page.click('#ai-consult-btn');
      await page.fill('#ai-consult-input', 'warm copper');
      await page.setChecked('#ai-consult-one-mode', true);
      await page.click('#ai-consult-go');
      const toast = await page.waitForFunction(() => window.__toasts.find((t) => t.includes('Copper'))).then((h) => h.jsonValue());
      rows.push([what, 'the AI Consultant', toast]);
      await page.evaluate(() => { window.__toasts.length = 0; });
    }
    return rows;
  });

  await step('[I-202] the results of Check for Updates', errors, async () => {
    await page.click('#check-updates-btn');
    await page.waitForSelector('#update-results-modal', { state: 'visible' });
    const said = (await page.textContent('#update-results-list')).replace(/\s+/g, ' ');
    return said.includes('Security Warning') ? said.slice(said.indexOf('Security Warning')) : 'no warning';
  });
  await step('[I-205] the changes of an update of odd values', errors, async () => {
    await page.locator('#update-results-list .update-result-row', { hasText: 'Odd values' }).getByText('Diff').click();
    await page.waitForFunction(() => document.querySelector('#update-results-list .update-diff-badge'));
    return (await page.$$eval('#update-results-list .update-diff-badge', (els) => els.map((e) => e.textContent.trim()))).join(', ');
  });
  await page.context().close();
  return out;
}

// ── Driver ──

(async () => {
  const [jobPath, outPath] = process.argv.slice(2);
  const job = JSON.parse(fs.readFileSync(jobPath, 'utf8'));
  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    await page.route(ORIGIN + '/**', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head></head><body></body></html>' }));
    await page.goto(ORIGIN + '/');
    const failedDecls = await page.evaluate(load, job.js);
    const notLoaded = failedDecls.filter((f) => f.names.some((n) => job.required.includes(n)));
    if (notLoaded.length) throw new Error('declarations the check needs did not load:\n' + notLoaded.map((f) => f.error).join('\n'));
    const result = { failedDecls };
    // Functions defined here run in the page, where the designer's
    // declarations are globals
    const inPage = (fn, arg) => page.evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`);
    await page.evaluate(`window.attempt = ${attempt.toString()}; window.REFS = ${JSON.stringify(REFS)}; window.HIDDEN = ${JSON.stringify(HIDDEN)};`);
    if (job.phase === 'designer') {
      result.themes = {};
      for (const t of job.themes) result.themes[t.id] = await inPage(designerTheme, t);
      result.units = await inPage(designerUnits, job.themes.map((t) => ({ file: t.file, data: t.data })));
      result.units.themeComparison = await inPage(themeComparison, null);
      result.rules = { ...await inPage(designerRules, { names: job.names, scripts: DOCUMENT_SCRIPTS }), ...await designerPageRules(browser, job.designerPage) };
    } else {
      result.cases = [];
      for (const group of job.groups) result.cases.push(...await inPage(bootloaderCases, group));
      result.units = await inPage(bootloaderUnits, job.variables);
      result.rules = { ...await inPage(bootRules), ...await liveRules(browser, job.loader) };
    }
    result.pageErrors = pageErrors;
    fs.writeFileSync(outPath, JSON.stringify(result));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.stack || e.message);
  process.exit(1);
});
