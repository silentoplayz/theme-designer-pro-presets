#!/usr/bin/env node

/**
 * The JavaScript half of golden.py
 *
 * golden.py reads the scripts out of the function file, filled in as the server
 * fills them, and hands them here with the themes to run them on. Each script
 * is an object, like Color or Css, that does nothing when it loads. They go
 * into a blank page in headless Chrome (a real canvas and CSS parser, which the
 * colors need), and this writes down what their functions return.
 *
 * There are two such pages, one after the other: one with the designer's
 * scripts, less the last, which starts the designer, and one with the script of
 * every page, less the lines that start it.
 *
 * The rule checks about what a page shows load the whole script of every page,
 * or the whole designer page, in a page of its own instead.
 *
 * Usage (golden.py runs it): node golden-harness.js <job.json> <out.json>
 */

const fs = require('fs');

const ORIGIN = 'http://golden.test';

// ── In the page ──
// Every function up to the ones that take `browser` runs in the page, where the
// function file's objects are.

function attempt(fn) {
  try { return fn(); } catch (e) { return { threw: `${e.name}: ${e.message}` }; }
}

const REFS = { dark: { type: 'snapshot', id: 0 }, oled: { type: 'snapshot', id: 0 }, light: { type: 'snapshot', id: 0 }, her: { type: 'snapshot', id: 0 } };
const HIDDEN = {
  models: { 'model-a': 0, 'model-b': 40 }, folders: ['folder-a'], chat: 60, behind: false, dimming: 50,
  auth: { url: '/api/v1/theme-designer/auth-background?v=1', share: 80 }, pages: { source: 'chat', share: 30 }
};

// One theme file, imported, then everything that comes of it
function designerTheme(t) {
  const theme = Format.fromFile(t.data, t.file.replace('.json', ''));
  const themeData = { dark: theme.dark, light: theme.light, oled: theme.oled, her: theme.her };

  const sections = Css.sections(themeData);
  const css = Css.whole(themeData);
  const backgrounds = Format.backgrounds(HIDDEN, { personal: false, base: CONFIG.base });
  const state = Theme.stateText({ modes: themeData, refs: { ...Theme.NO_REFS, theme: REFS }, backgrounds });
  const modes = {};
  for (const m of Shared.MODES) {
    const config = themeData[m];
    const shipped = Css.shipped(config, m);
    const contrast = Contrast.pairs(m).map((p) => {
      const fg = Color.resolve(shipped.vars[p.fg]), bg = Color.resolve(shipped.vars[p.bg]);
      const ratio = fg && bg ? Color.contrast(fg, bg) : NaN;
      return { label: p.label, fg, bg, ratio: isFinite(ratio) ? ratio.toFixed(2) : null, verdict: Color.verdict(ratio) };
    });
    modes[m] = {
      variables: Css.variables(config),
      base: Css.baseScale(shipped.vars, config, Css.isDark(m)),
      accents: Css.accents(config, m),
      shipped: { overridden: shipped.overridden, usingDefaults: shipped.usingDefaults, vars: shipped.vars },
      contrast,
      washedOut: Contrast.washedOut(m, shipped.vars),
      gradient: Css.gradient(config, '.scope'),
      canvasSettings: config.canvasScript ? ScriptSettings.parse(config.canvasScript) : []
    };
  }
  const snapshot = Format.tidy(theme);
  return {
    imported: theme,
    normalizeSnapshot: JSON.stringify(snapshot) === JSON.stringify(theme) ? 'same as imported' : snapshot,
    isThemeDuplicate: Format.sameTheme(snapshot, theme),
    defaultModeData: Format.freshMode(),
    sections, coreCssIsAssembled: css === Css.joined(sections), css, state,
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
  out._cssTok = each((v) => Format.token(v, 'FALLBACK'));
  out._cssTok_default = each((v) => Format.token(v));
  out._toFiniteNumber = each(Format.finite);
  out._cssNum = each((v) => Format.number(v, 42));
  out._num = each((v) => Format.within(v, 0, 100, 50));
  out._accentHex = each(Format.hex);
  out._escAttr = each((v) => Dom.html`${v}`.text);
  out._objArr = each(Format.objects);
  out.hexToRgba = each((v) => Color.withAlpha(v, 0.5));
  out.gradientStrengthColor = each((v) => [Css.fadedColor({ gradientIntensity: 50 }, v, true), Css.fadedColor({ gradientIntensity: 150 }, v, false), Css.fadedColor({ gradientIntensity: null }, v, true)]);
  out._resolveReportColor = each(Color.resolve);
  out._resolveReportColor_hexForms = ['#abcd', '#ABCD', '#a1b2c3d4', '#a1b2c3', '#abc', '#abcde', '#a1b2c3d'].map((s) => { const hex = Color.resolve(s); return [s, hex, hex ? Color.contrast(hex, '#ffffff').toFixed(2) : null]; });
  // The browser's message for a number names the variable, which golden has as colorStr
  out.getEffectiveLightness = each(Color.lightness).map(([v, result]) => [v, result.threw ? { threw: result.threw.replace('color.', 'colorStr.') } : result]);
  out._parensBalanced = ['', '()', '(()', ')(', 'a(b)c', '((a)(b))'].map((s) => [s, Format.balanced(s)]);
  out.parseHex = ['#000000', '#ffffff', '123456', '#abc'].map((s) => [s, Color.parse(s)]);
  out.oklchToHex = ['#abc', '#a1b2c3', 'oklch(0.5 0.1 200)', 'oklch(0.98 0 0)', 'rgb(10 20 30)', 'oklch(0.2 0.05 250 / 0.5)'].map((s) => [s, Color.toHex(s)]);
  out.contrastRatio = [['#000000', '#ffffff'], ['#777777', '#888888'], ['#123456', '#fedcba'], ['nope', '#ffffff']].map(([a, b]) => [a, b, Color.contrast(a, b)]);
  out._overrideDecls = ['', '/* c */', '// c', '--a: red', '--a: red; --b: blue', '--a: red !important', '--a: red /* c */',
    '--a: red /* open', '--a: url("data:image/png;base64,xx")', '--a: rgb(1, 2', '--a: [x', '--a: "x;y"; --b: 1',
    'color: red', '--a: { }', '--a:', '--a: /*[OWUI_VARS_END]*/', '--a: /*[FX]*/ red', '--a: 1; color: red; --b: 2', '--a: "unclosed',
    '--a"/*[OWUI_CLEAR_CANVAS_START]*/": red', "--a'/*[OWUI_CLEAR_CANVAS_END]*/':red", '--a\\:b: red', '--ü-x_1: red'].map((s) => [s, Css.declarations(s)]);
  const NO_PROBLEM = '';  // golden's word for Gate's null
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
    'a{b:image-set("data:x" 1x)} c{d:url(data:y /* ) } body{background-image:image-set("//h/r7" 1x)} */ }'].map((s) => [s, Gate.cssProblem(s) ?? NO_PROBLEM]);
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
  ].map(([v, isCss]) => [v, isCss, Gate.linkProblem(typeof v === 'string' ? v : JSON.stringify(v), isCss) ?? NO_PROBLEM]);
  // The one builder behind both the import and the check: a mode that isn't an object is refused, a missing or broken oled or her filled in
  out.themeFromFile = [null, {}, { dark: {}, light: true }, { dark: 'x', light: {} }, { dark: [], light: {} }, { name: 'n', dark: { l: 30 }, light: { l: 90 }, oled: 5, her: 'x' }]
    .map((d) => [structuredClone(d), Format.fromFile(d, 'file')]);
  out.themeFromEntry = [null, { h: 10 }, { h: 10, dark: {}, light: true }, { dark: {}, light: true }, { name: 'e', dark: { l: 30 }, light: { l: 90 }, her: { l: 0 } }]
    .map((d) => [structuredClone(d), Format.fromEntry(d)]);
  // Every shipped theme and fixture can still be installed by link
  out.linkedImportProblem_shipped = themes.map((t) => [t.file, Gate.linkProblem(JSON.stringify(t.data))]).filter(([, p]) => p);
  // Auto-Scope's rewrites: a removed @keyframes leaves a space, and :root or html in a string or url token stays
  out.buildCustomCss = ['body{background:u@keyframes a{}rl(//h/t4)}', 'body{background:url("data:root/../../t6")}', 'body{background:url(data:root/../t7)}',
    ':root { --a: 1 } html.dark a { b: c } @keyframes k { to { x: 1 } }', 'a{content:":root html"} /* :root */ b{c:d}', 'body{background:u\u0001rl(//h/r8)}',
    '#sidebar { /*[FX]*/ background-color: var(--my-side) !important; }'].flatMap((css) =>
    [true, false].map((autoScope) => [css, autoScope, Css.custom({ customCSS: css, autoScope }, 'html.dark')]));
  // golden calls the rest cleanedCss
  out.extractKeyframes = ['', '@keyframes a { from { x: 1 } to { x: 2 } } .b { c: d }', '/* @keyframes x { */ .a { b: c }',
    '@keyframes open {', '"@keyframes" .a{} @keyframes z{0%{a:b}}', '.a{b:\\"} @keyframes z{to{a:b}} .c{d:e}', '.a{b:\\{} @keyframes y{to{a:b}}']
    .map((s) => { const { keyframes, rest } = Css.withoutKeyframes(s); return [s, { keyframes, cleanedCss: rest }]; });
  out.getDarkestStop = [[], [{ color: '#ffffff' }, { color: '#000000' }], [{ color: 'rgb(0,0,0)' }, { color: '#111111' }], [{ color: 'var(--x)' }]].map((s) => [s, Color.darkest(s)]);
  out.minifyCss = ['/* c */ .a {\n  color: red;\n}\n\n.b  { x : y; }'].map((s) => [s, Css.minify(s)]);
  out.DEFAULT_MODE_DATA = [Format.freshMode()];
  out.createDefaultModeData = [Format.freshMode({ l: 0, overrides: { a: 1 } })];
  // The designer page's own colours at every 5 of Lightness, measured: text
  // and muted text need 4.5:1 on the page, its panels and the dialogs, the
  // accent 3:1 there (focus rings, borders) and 4.5:1 on the page where it can
  out.designerChromeColors = Shared.MODES.flatMap((m) => Array.from({ length: 21 }, (_, i) => i * 5).map((l) => {
    const c = Contrast.designerColors(m, Css.shipped(Format.freshMode({ l }), m).vars);
    const r = (x) => x.toFixed(2);
    const b = c.backgrounds;
    const below = [[c.textMain.ratio, Contrast.TEXT_AT_LEAST, 'text'], [c.textMuted.ratio, Contrast.TEXT_AT_LEAST, 'muted'], [c.accent.ratio, Contrast.INDICATOR_AT_LEAST, 'accent'],
      [c.knob.ratio, Contrast.INDICATOR_AT_LEAST, 'switch knob']]
      .filter(([ratio, min]) => !(ratio >= min)).map(([, , name]) => name);
    return [m, l, `page ${b.deep}, panel ${b.panel}, dialog ${b.surface}${b.elevated ? `, raised ${b.elevated}` : ''}, tint ${c.tint}`
      + ` | text ${c.textMain.hex} ${r(c.textMain.ratio)} | muted ${c.textMuted.hex} ${r(c.textMuted.ratio)}`
      + ` | accent ${c.accent.hex} ${r(c.accent.ratio)}, as text ${r(c.accent.textRatio)}, knob ${c.knob.hex} ${r(c.knob.ratio)} | ${below.length ? 'BELOW TARGET: ' + below.join(', ') : 'meets targets'}`];
  }));
  out.generatedAccent = Shared.MODES.flatMap((m) => [[m, Color.generatedAccent({ h: 200, c: 30 }, Css.isDark(m), 40)], [m, Color.generatedAccent({ h: 'x', c: 30, paletteEnabled: false }, Css.isDark(m), -40)]]);
  out.getDefaultColorForStep = Shared.MODES.map((m) => [m, Color.STEPS.map((s) => Css.defaultStep(m, s))]);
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
  ].map((d) => [structuredClone(d), Format.cleanMode(d)]);
  out.normalizeModeData = [
    null, { oklch: { hue: 10, chroma: 20, lightness: 30 } }, { oklch: {} }, { locks: ['--a', '--b'] },
    { variables: { x: 1 }, h: 5 }, { manualOverrides: '--a: red' }, { manualOverrides: '  ' },
    { manualOverrides: '--a: red', manualOverridesEnabled: false }
  ].map((d) => [structuredClone(d), Format.fullMode(d)]);
  out.sanitizeGradientPreset = [null, {}, { name: 'x' }, { name: 'a'.repeat(130), stops: [{ color: '#fff', position: 5 }] },
    { name: 'm', type: 'mesh', meshPoints: [{ color: 'x(', x: 1, y: 2, spread: 99 }], angle: 'z', speed: 1 },
    { name: 'r', type: 'radial', radialShape: 'circle', radialSize: 'closest-side', stops: [null, { color: '#000' }] }
  ].map((p) => [p, Format.gradientPreset(p)]);
  // A preset without a usable name is named by its place, like a code preset
  out.sanitizeGradientPreset_unnamed = [{ stops: [] }, { name: ' ', stops: [] }, { name: 7, stops: [] }, { name: { a: 1 }, meshPoints: [] }, { name: ' n ', stops: [] }]
    .map((p, i) => [p, i, Format.gradientPreset(p, i)]);
  out.sanitizeGradientPresets = [null, [null, { name: 'x', stops: [] }], [{ name: 'a', stops: [] }, { stops: [] }, { name: '', meshPoints: [] }]].map((p) => [p, Format.gradientPresets(p)]);
  // A Canvas FX or CSS preset from an import or the server: dropped only when it isn't an object or its code isn't text;
  // a missing or unusable name is repaired, a valid preset comes back as it was
  out.sanitizeCodePreset = [null, 'x', [], {}, { name: 7, script: 'a()' }, { name: ' ', script: 'a()' }, { script: 'a()' }, { name: { a: 1 }, script: 'a()' },
    { name: 'n' }, { name: 'n', script: 5 }, { name: 'n', script: 'a()', settings: { speed: 2 } }, { name: 'n', code: '' }, { name: 'n', code: { x: 1 } }]
    .flatMap((p) => ['script', 'code'].map((k) => [p, k, Format.codePreset(p, k, 'Fallback')]));
  out.sanitizeCodePreset_sameObject = [{ name: 'n', script: 'a()', settings: {} }].map((p) => Format.codePreset(p, 'script', 'F') === p);
  out.sanitizeCodePresets = [null, [null, { name: 'n', script: 'a()' }, { name: 'm', script: 1 }, { name: '', script: 'b()' }]].map((p) => [p, Format.codePresets(p, 'script', 'Animation')]);
  // An entry saved before locks existed keeps its overrides locked
  out.sanitizeSnapshotList = [null, [null, { dark: { h: 999 }, light: 'x' }],
    [{ dark: { overrides: { '--color-gray-900': '#101010' } }, light: { overrides: { '--color-gray-50': '#fafafa' }, locks: {} } }]].map((p) => [structuredClone(p), Format.cleanThemes(p)]);
  // A theme without Dark fills OLED and Her from its Light, as Selective Sync does
  out.ensureAllModes = [{}, { light: { l: 90 } }, { dark: { l: 20 } }, { dark: { l: 20 }, light: { l: 90 } }, { dark: { l: 20 }, oled: { l: 3 }, her: { l: 4 } }].map((d) => [structuredClone(d), Format.allModes(d)]);
  out.migrateLegacyTheme = [{ h: 10, c: 20, l: 30, overrides: { '--color-gray-50': '#fff' } }, { h: 1, name: 'n' }, { h: 1, c: '7', l: null }].map((d) => [d, Format.upgrade(d)]);
  const read = (v) => Format.backgrounds(v, { personal: false, base: CONFIG.base });
  out.readHiddenBackgrounds = [null, 'x', HIDDEN, { models: ['a', '', 5], folders: { a: 100, b: 'x', c: -5 }, chat: '50', dimming: null },
    { auth: { url: 'javascript:x' }, pages: { source: 'url', url: 'https://ok/x.png', share: 250 } },
    { pages: { source: 'url', url: 'http://insecure' }, behind: 0 },
    { auth: { url: '/api/v1/old/auth-background?v=1' }, pages: { source: 'url', url: '/api/v1/a/b/page-background?v=2' } },
    { auth: { url: '/api/v1/old/me/auth-background?v=3' }, pages: { source: 'url', url: '/api/v1/old/me/page-background?v=3' } }].map((v) => [v, read(v)]);
  // A personal designer never keeps a sign-in page picture
  out.readHiddenBackgrounds_personal = [HIDDEN,
    { pages: { source: 'url', url: '/api/v1/old/me/me/page-background?v=4' } },
    { pages: { source: 'url', url: '/api/v1/theme-designer/page-background?v=5' } },
    { pages: { source: 'url', url: '/api/v1/old/page-background?v=6' } }].map((v) => [v, Format.backgrounds(v, { personal: true, base: CONFIG.base })]);
  out.hasHiddenBackgrounds = [read(null), read(HIDDEN)].map((b) => Format.hidesAny(b));
  out.authUrlOk = ['', '/x', 'https://a/b', 'http://a', 'https://a/"x', '/' + 'a'.repeat(2050), 5].map((u) => [u, Format.pictureUrlOk(u)]);
  // golden has the last one beside itself repaired, so what it is given is written apart
  out._repairSnapshotEntry = [[null, null], [[], []], ['x', 'x'], [{ name: '5', version: '1.2', author: '', updateUrl: '' }, { name: 5, version: 1.2, author: {}, updateUrl: Infinity }]]
    .map(([recorded, s]) => [recorded, Format.repair(s)]);
  out._isThemeEntry = [null, [], {}, { h: 5 }, { h: 0 }, { h: '250' }, { h: null }, { h: 5, dark: {}, light: {} }, { h: 5, dark: {} }, { h: 5, dark: {}, light: true }, { dark: {}, light: {} }, { dark: {}, light: null }].map((s) => [s, Format.isEntry(s)]);
  out._isLegacyTheme = [null, [], {}, { h: 5 }, { h: 0 }, { h: '250' }, { h: null }, { h: 5, dark: {}, light: {} }, { h: 5, dark: {} }, { h: 5, dark: {}, light: true }, { dark: {}, light: {} }, { dark: {}, light: null }].map((s) => [s, Format.isOld(s)]);
  out.toRawGitHub = ['', null, 5, 'https://github.com/a/b/blob/main/x.json', 'https://github.com/a/b/raw/main/x.json',
    'https://gist.github.com/u/abc123', 'https://gist.github.com/u/abc123/raw/x', 'https://example.com/x'].map((u) => [u, Net.rawAddress(u)]);
  out.semverCompare = [['1.0.0', '1.0.0'], ['1.2', '1.10'], ['v2.0.0', '1.9.9'], ['1.0.0-beta.1', '1.0.0'], ['1.0.0-alpha', '1.0.0-beta'],
    ['1.0.0-1', '1.0.0-a'], ['1.0.0-a.1', '1.0.0-a'], ['x', '0.0.1'], [null, ''], ['1.0.0+build', '1.0.0']].map(([a, b]) => [a, b, Math.sign(Updates.compare(a, b))]);
  out.labelOf = ['COUNT', 'CENTER_CALM', 'followTheme', 'speed', 'a__b'].map((k) => [k, ScriptSettings.label(k)]);
  out.numberRange = [[60, ''], [0.7, ''], [-2, ''], [0, ''], [2.5, ''], [40, 'speed (5-200)'], [3, '1 to 2'], [8, '0..10']].map(([v, c]) => [v, c, ScriptSettings.range(v, c)]);
  const script = "// ── Look ──\nconst COUNT = 60;          // how many (10-300)\nconst SPEED = 0.5; // speed\nconst COLOR = '#abc';\nconst ON = true;\nfunction f() {}\nconst AFTER = 1;";
  const cfgScript = "const CONFIG = {\n  // == Motion ==\n  speed: 2, // 1-5\n  glow: '#FF0000',\n  nested: { a: 1 },\n  on: false\n};\n";
  out.parseSettings = [script, cfgScript, "const CFG = { a: 1, b: '#fff', c: true };", '', null].map((s) => [s, ScriptSettings.parse(s)]);
  out.applySettings = [[script, { COUNT: 90, SPEED: 0.25, COLOR: '#00FF00', ON: false, MISSING: 1 }], [script, { COUNT: 'x', COLOR: 'red' }],
    [cfgScript, { speed: 4, glow: '#00ff00', on: true }], [script, {}]].map(([s, c]) => [c, ScriptSettings.apply(s, c)]);
  out.buildGradientCss = [
    { gradientEnabled: true, gradientStops: [{ color: '#ff0000', position: 'x' }, { color: 'rgb(0, 0, 255)', position: 100 }], gradientAngle: null, gradientIntensity: null },
    { gradientEnabled: true, gradientType: 'radial', gradientRadialShape: 'circle; }', gradientStops: [{ color: '#000', position: 0 }, { color: '#fff', position: 100 }] },
    { gradientEnabled: true, gradientType: 'conic', gradientAnimation: true, gradientAnimationSpeed: 600, gradientStops: [{ color: '#111111', position: 0 }, { color: '#eeeeee', position: 100 }] },
    { gradientEnabled: true, gradientType: 'mesh', gradientMeshBgColor: 'x(', gradientMeshPoints: [{ color: '#f00', x: 'a', y: 5, spread: null }, { color: 'oklch(0.5 0.1 20)', x: 1, y: 2, spread: 3 }] },
    { gradientEnabled: true, gradientType: 'mesh', gradientMeshPoints: [{ color: '#f00' }] },
    { gradientEnabled: false, gradientStops: [{ color: '#000', position: 0 }, { color: '#fff', position: 100 }] },
    { gradientEnabled: true, gradientIntensity: 40, gradientStops: [{ color: '#202040', position: 0 }, { color: '#ff8800', position: 100 }] },
    { gradientEnabled: true, gradientType: 'mesh', gradientIntensity: 0, gradientMeshBgColor: '#101010', gradientMeshPoints: [{ color: '#f00', x: 10, y: 10, spread: 50 }, { color: '#00f', x: 90, y: 90, spread: 50 }] }
  ].map((d) => [d, Css.gradient(d, '.scope', true), Css.gradient(d, '.scope', false)]);
  // The generator over hostile mode data, as Format.cleanMode leaves it
  const hostile = Format.freshMode({
    customCSS: '/*[OWUI_VARS_END]*/ :root { --a: 1 } html.dark { --b: 2 } @keyframes k { from { x: 1 } }', customCssEnabled: true, autoScope: true,
    manualOverrides: '--color-gray-900: #010203\n--x: url(a) /* c */\nbad line\n--y: 1; --z: 2', manualOverridesEnabled: true,
    surfacesEnabled: true, surfaceSidebarOpacity: 30, surfaceCardsOpacity: 50, surfaceCardsBlur: 4, surfaceButtonsBlur: 2, surfaceFadeOpacity: 0,
    canvasEnabled: true, canvasScript: 'x', paletteEnabled: false, accent: '#ABCDEF'
  });
  out.generateThemeSections_hostile = Css.sections({ dark: hostile, light: Format.freshMode({ customCSS: ':root { --c: 3 }', customCssEnabled: true, autoScope: false }), oled: Format.freshMode({ l: 0 }), her: Format.freshMode() });
  return out;
}

// What the marks in the library, the import duplicate check and Check for
// Updates say about a theme that differs from another in one field, in every mode
function themeComparison() {
  const base = Format.fullMode({ h: 200, c: 30, l: 20, gradientStops: [{ color: '#112233', position: 0 }, { color: '#445566', position: 100 }] });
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
    const mode = Format.fullMode({ ...structuredClone(base), ...structuredClone(change) });
    const html = Updates.diff(theme(base), theme(mode)).text;
    return [label, {
      isModeMatch: Format.sameMode(base, mode),
      isThemeDuplicate: Format.sameTheme(theme(base), theme(mode)),
      updateDiff: sections(html),
      rows: propRows(html)
    }];
  });
  // A mode as an old file holds it, before Format.fullMode fills in the
  // fields it leaves out, against the same mode in full
  const raw = { h: 200, c: 30, l: 20, gradientStops: structuredClone(base.gradientStops) };
  rows.push(['nothing, one side not normalized', {
    isModeMatch: Format.sameMode(base, raw),
    isThemeDuplicate: Format.sameTheme(theme(base), theme(raw)),
    updateDiff: sections(Updates.diff(theme(base), theme(raw)).text)
  }]);
  // Apply Library Theme, then what the comparison says about the mode it
  // wrote against the source it applied
  const applied = (target, source, parts) => attempt(() => {
    const mode = Format.fullMode(target);
    Sync.copy(mode, source, parts);
    return { differs: Format.differences(source, mode), gradientAnimationSpeed: mode.gradientAnimationSpeed, paletteEnabled: mode.paletteEnabled, themeShowAuth: mode.themeShowAuth };
  });
  const partial = { h: 200, c: 30, l: 20, gradientEnabled: true, gradientStops: structuredClone(base.gradientStops) };
  rows.push(['apply everything: source without gradientAnimationSpeed or themeShowAuth onto speed 15, auth off',
    applied({ ...base, gradientAnimationSpeed: 15, themeShowAuth: false }, partial, Format.PARTS)]);
  rows.push(['apply Auth Page Visibility only: palette switched off in the source',
    applied(base, { ...base, paletteEnabled: false }, ['auth'])]);
  // What the Selective Sync badges compare each target with
  Library.edit('themes', () => [{ name: 'No OLED', dark: { ...base, l: 20 }, light: { ...base, l: 90 } }, { name: 'Own OLED', dark: { ...base, l: 20 }, light: { ...base, l: 90 }, oled: { ...base, l: 7 }, her: { ...base, l: 80 } }], { moved: Library.STAYS });
  Library.quiet();  // drops the save, which has nowhere to go here
  const modes = { dark: Format.fullMode({ ...base, l: 20 }), light: Format.freshMode(), oled: Format.freshMode({ l: 5 }), her: Format.freshMode() };
  const sourceL = (place, target, marks) => attempt(() => {
    Theme.open({ modes, refs: { ...Theme.NO_REFS, theme: marks }, backgrounds: null });
    return Sync.sourceFor(target, place)?.data.l ?? null;
  });
  rows.push(['badge source l: gallery theme without oled, for oled', sourceL(0, 'oled', REFS)]);
  rows.push(['badge source l: gallery theme without oled, for her', sourceL(0, 'her', REFS)]);
  rows.push(['badge source l: sync from dark, both modes from a theme with its own oled, for oled', sourceL(null, 'oled', { ...REFS, dark: { type: 'snapshot', id: 1 }, oled: { type: 'snapshot', id: 1 } })]);
  rows.push(['badge source l: sync from dark, for light', sourceL(null, 'light', REFS)]);
  return rows;
}

// The CSS that is put on a page for a delivered theme (cases built by golden.py
// from what the Python side serves)
function pagesOfThemes({ blobs, cases }) {
  const html = document.documentElement;
  return cases.map((c) => {
    history.replaceState(null, '', c.path);
    localStorage.setItem('theme', c.theme);
    document.getElementById('owui-dev-live-theme')?.remove();
    Worn.wear({ css: blobs[c.css], stateText: blobs[c.state], personal: !!c.personal });
    const failed = attempt(() => { Look.enforce(); });
    const style = document.getElementById('owui-dev-live-theme');
    const page = { id: c.id, threw: failed?.threw, css: style ? style.textContent : null, dataTheme: html.getAttribute('data-theme'), classes: html.className };
    html.removeAttribute('data-theme');
    html.className = '';
    return page;
  });
}

function pageUnits(palettes) {
  const out = {};
  out.themeToMode = ['dark', 'oled-dark', 'light', 'her', 'nope', ''].map((t) => [t, Look.modeNamed(t)]);
  out.bgShare = [null, undefined, '', 0, 50.6, 150, -5, 'x', '30'].map((v) => [v === undefined ? 'undefined' : v, Pictures.share(v)]);
  out.bgShares = [null, ['a', '', 5, 'b'], { a: 50, b: 'x', '': 1 }].map((v) => [v, Pictures.shares(v)]);
  out.onOtherPage = ['/', '/c/1', '/c', '/folders/x', '/auth', '/s/abc', '/workspace', '/notes', '/admin/settings', '/cx'].map((p) => {
    history.replaceState(null, '', p);
    return [p, Pictures.onOtherPage()];
  });
  history.replaceState(null, '', '/');
  // What a script is told of each mode of the theme with every field. The page
  // resolves --color-base-* from the --app-base-* the theme sets.
  out.buildCanvasTheme = Object.entries(palettes).map(([mode, { settings, variables }]) =>
    [mode, CanvasContext.palette(mode, settings, (name) => variables[name.replace('--color-base-', '--app-base-')] || '')]);
  return out;
}

// ── The rules ──
// One section per bug fixed before, named by its rule.

// Every way a script can mention document, and what else it needs to say
// where it ran (see livePage)
const DOCUMENT_SCRIPTS = [
  'const t = document.title;', '// no document here', 'const a = 1; // no document here', 'const a = 1;// no document here',
  '/* no document here */', '/* no\n   document\n   here */', "const s = 'document';", "const u = 'https://x.test/document';",
  "const has = typeof document !== 'undefined';", 'const documents = 1;', 'const mydocument = 1;', '// first\nconst t = document.title;'
];
const listener = (name) => `\nonmessage = (e) => { const { canvas, env, ...said } = e.data; const heard = { ...said, script: '${name}' }; typeof window === 'undefined' ? postMessage(heard) : window.__heard.push(heard); };`;

async function designerRules(scripts) {
  const text = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el.textContent.replace(/\s+/g, ' ').trim(); };
  const out = {};

  out['[I-088] the card of a Canvas FX script that mentions document'] = scripts.map((s) => [s, Gallery.traitTags(s).join(' · ')]);
  out['[I-089] the card of an isolated Canvas FX script'] = ['/* tdp:isolated */\nonmessage = () => {};', '/* tdp:isolated */\ndocument.title;', ' /* tdp:isolated */\nonmessage = () => {};',
    '// tdp:isolated\nonmessage = () => {};'].map((s) => [s, [...Gallery.traitTags(s), Gallery.summary(s, 'script')].join(' · ')]);

  const GRADIENTS = ['body { background: linear-gradient(red, blue); }', 'BODY { BACKGROUND-IMAGE: Radial-Gradient(red, blue); }', 'body { background: repeating-conic-gradient(red, blue); }',
    'body { background: red; }', '.a { mask-image: linear-gradient(red, blue); }', '', null, undefined];
  out['[I-129] custom CSS that hides the gradient'] = GRADIENTS.flatMap((customCSS) => [true, undefined, false].map((customCssEnabled) =>
    [customCSS === undefined ? 'undefined' : customCSS, customCssEnabled === undefined ? 'switch not saved' : customCssEnabled ? 'on' : 'off', attempt(() => Css.hidesGradient({ customCSS, customCssEnabled }))]));

  // An installed theme, and what its update address serves now
  const theme = (dark) => ({ name: 'T', dark, light: {} });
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
    const warning = Updates.scriptWarning(local, remote);
    return [what, `script ${Updates.scriptRisk(local, remote)}, CSS ${Updates.addsRemoteCss(local, remote) ? 'adds' : 'none'}, warned: ${warning ? text(warning.text) : 'no'}`];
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
      Updates.scriptWarning(local, remote);
      const diff = document.createElement('div');
      diff.innerHTML = Updates.diff(local, remote).text;
      return `opens, says ${[...diff.querySelectorAll('.update-diff-badge')].map((b) => b.textContent.trim()).join(' | ')}; script ${Updates.scriptRisk(local, remote)}`;
    })]);

  // What a remote read does with each address: refused, or the address it asked. A stand-in for
  // fetch answers, after a redirect where one is given.
  const realFetch = window.fetch;
  const reads = async (domains, url, redirectedTo, read = () => Net.outside(url)) => {
    const asked = [];
    CONFIG.allowedImportDomains = domains;
    window.fetch = async (address) => {
      asked.push(String(address));
      const answer = new Response('{"dark": {}, "light": {}, "manifestVersion": 1, "themes": {}}');
      Object.defineProperties(answer, { redirected: { value: !!redirectedTo }, url: { value: redirectedTo || String(address) } });
      return answer;
    };
    let result;
    try { result = await read() ? 'read' : 'nothing'; } catch (e) { result = `refused: ${e.message}`; }
    window.fetch = realFetch;
    CONFIG.allowedImportDomains = [];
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
  rows.push(["a theme's own update address, off the list", await reads(LIST, null, null, () => Updates.theme('https://evil.test/theme.json'))]);
  rows.push(['the list of updates, off the list', await reads(['intranet.test'], null, null, () => Updates.manifest())]);
  rows.push(['the list of updates, on it', await reads(LIST, null, null, () => Updates.manifest())]);
  out['[I-218] Allowed Import Domains over every remote read'] = rows;

  const lightVars = (gray50) => ({ ...Css.shipped(Format.freshMode({ l: 95 }), 'light').vars, '--color-gray-50': gray50 });
  out['[I-174] lightness in percent'] = ['oklch(14.5% 0 0)', 'oklch(0.145 0 0)', 'oklch( 90% 0.1 20 / 50%)', 'oklch(0.9 0.1 20 / 50%)', 'oklch(100% 0 0)', 'oklch(0% 0 0)']
    .map((color) => [color, `lightness ${Color.lightness(color)}, a Light page of it is washed out: ${Contrast.washedOut('light', lightVars(color)).light}`]);

  // Overrides by Open WebUI's new names and its old ones must be measured alike
  const report = (mode, data) => {
    const vars = Css.shipped(Format.freshMode(data), mode).vars;
    return Contrast.pairs(mode).map((p) => { const [fg, bg] = [vars[p.fg], vars[p.bg]].map(Color.resolve); return `${p.label} ${fg} on ${bg} ${Color.contrast(fg, bg).toFixed(2)}`; }).join('; ')
      + `; washed out: ${JSON.stringify(Contrast.washedOut(mode, vars))}`;
  };
  out['[I-180] contrast of a palette whose manual overrides turn it around'] = ['dark', 'oled', 'light', 'her'].flatMap((mode) => ['--app-base-', '--color-gray-'].flatMap((prefix) => [true, false].map((paletteEnabled) => {
    const [page, ink] = mode === 'dark' || mode === 'oled' ? ['#f4f4f5', '#18181b'] : ['#18181b', '#f4f4f5'];
    const steps = mode === 'dark' || mode === 'oled' ? { 900: page, 50: ink } : { 50: page, 950: ink };
    const manualOverrides = Object.entries(steps).map(([step, color]) => `${prefix}${step}: ${color}`).join('\n');
    return [mode, `${prefix}*`, paletteEnabled ? 'palette on' : 'palette off', report(mode, { h: 200, c: 20, l: mode === 'dark' ? 14 : mode === 'oled' ? 0 : 95, paletteEnabled, manualOverridesEnabled: true, manualOverrides })];
  })));

  // golden has the settings in this order
  const ORDER = ['gradientEnabled', 'gradientType', 'gradientAngle', 'gradientStops', 'gradientAnimation', 'gradientIntensity', 'gradientAnimationSpeed',
    'gradientRadialPosX', 'gradientRadialPosY', 'gradientRadialShape', 'gradientRadialSize', 'gradientMeshPoints', 'gradientMeshBgColor'];
  // Presets already in a gallery from before they were checked on the way in
  const evil = 'red; } body { background: url(https://h.test/x)';
  out['[I-215] applying a gradient preset stored before presets were checked'] = [
    { name: 'a', stops: [{ color: evil, position: 0 }, { color: '#123456', position: '100%' }], angle: '1deg; }' },
    { name: 'b', type: 'radial', radialShape: 'circle; }', radialSize: 'huge', radialPosX: evil, stops: [null, { color: 'url(x)' }, { color: '#000', position: 1e9 }], intensity: 'x', speed: 5000 },
    { name: 'c', type: 'mesh', meshBgColor: evil, meshPoints: [{ color: evil, x: evil, y: 5, spread: 99 }, 7, { color: '#fff' }] },
    { name: 'd', type: 'spiral', stops: 'x', meshPoints: {} }, { name: 'e' }
  ].map((p) => { const data = attempt(() => Format.fromPreset(p)); return [p, { ...Object.fromEntries(ORDER.map((name) => [name, data[name]])), ...data }, attempt(() => Css.gradient(data, '.scope', true))]; });
  return out;
}

// The time of the clean-up of old rules, over a rule whose selector list is
// ten times as long. A busy machine only ever slows a round down, so the best
// of several counts.
function pageRules() {
  const out = {};
  const css = (n) => 'body::before { content: "x"; } .a { b: c } ' + '.one-of-many-selectors:hover, '.repeat(n) + '.z { color: red }';
  let round = 0;
  const time = (text) => {
    let best = Infinity;
    for (let i = 0; i < 5; i++) {
      let calls = 0;
      const from = performance.now();
      // A new comment each time: the result is kept while the CSS is the same
      do { Worn.wear({ css: `${text}/*${round++}*/`, stateText: '{}' }); Look.enforce(); calls++; } while (performance.now() - from < 20);
      best = Math.min(best, (performance.now() - from) / calls);
    }
    return best;
  };
  localStorage.setItem('theme', 'dark');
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

// A page laid out like Open WebUI's chat, with the whole script of every
// page in it as its loader.js and a stand-in for the server. spec: path, viewport, signedIn,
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
    if (errors.length) throw new Error(`the script of every page failed on ${spec.path}: ${errors.join('; ')}`);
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
    ['a page with a grey scale only, as the designer\'s own', scale('gray', blues)],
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
    try { out[name] = await fn(); } catch (e) { out[name] = `failed: ${[...errors, e.message.replace(/\s+/g, ' ')].join('; ')}`; }
  };

  const badges = [];
  for (const offscreen of [true, false]) {
    const { page, errors, mode, tab } = await open(offscreen);
    await step('[I-089] the badge over the Canvas FX editor', errors, async () => {
      await tab('canvas');
      for (const [m, what, typed] of [['dark', 'an isolated script'], ['light', 'a script with document in a comment'], ['light', 'a script that uses document', 'document.title;\nonmessage = () => {};']]) {
        await mode(m);
        if (typed) await page.fill('#canvas-fx-editor', typed);
        if (typed) await page.waitForTimeout(700);  // the badge follows a pause in typing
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
    const typeCss = async (css) => { await tab('custom'); await page.fill('#custom-css-editor', css); await page.setChecked('#toggle-custom-css', true, { force: true }); await tab('bg'); };
    for (const [m, what, typed] of [['dark', 'custom CSS with a gradient'], ['light', 'no custom CSS'], ['light', 'custom CSS without one', '#sidebar { color: red; }']]) {
      await mode(m);
      if (typed) await typeCss(typed);
      rows.push([what, 'the Gradient tab', await page.isVisible('#gradient-conflict-warning') ? 'warns' : 'says nothing']);
    }
    for (const [m, what] of [['light', 'custom CSS without a gradient'], ['dark', 'custom CSS with one']]) {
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

// The names of the function file's objects that this file uses, as Color.contrast,
// looked up before anything runs: else one that is gone reads as "is not a
// function", or as the result of a case.
const NAMES = /\b(?:CanvasContext|Color|Contrast|Css|Dom|Format|Gallery|Gate|Library|Look|Net|Pictures|ScriptSettings|Shared|Sync|Theme|Updates|Worn)\.\w+/g;
class Missing extends Error {}
async function lookUp(page, functions) {
  const names = [...new Set(functions.flatMap((fn) => fn.toString().match(NAMES) || []))];
  const gone = await page.evaluate((all) => all.filter((name) => {
    const [object, key] = name.split('.');
    try { return !(key in (0, eval)(object)); } catch { return true; }
  }), names);
  if (gone.length) throw new Missing(`the function file's scripts no longer have ${gone.join(', ')}`);
}

// A blank page with these scripts, that runs a function of this file in it
async function pageWith(browser, scripts, functions) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // What the function file's scripts meet and go on from, they say in the console
  page.on('console', (m) => { if (m.type() === 'error' && m.text().startsWith('[Theme Pro]')) errors.push(m.text()); });
  const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><button id="undo-btn"></button><button id="redo-btn"></button>${scripts}</body></html>`;
  await page.route(ORIGIN + '/**', (route) => new URL(route.request().url()).pathname === '/'
    ? route.fulfill({ contentType: 'text/html', body: html }) : route.fulfill({ status: 404, body: '' }));
  await page.goto(ORIGIN + '/');
  const orThrow = () => { if (errors.length) throw new Error(`the scripts failed in a blank page: ${errors.join('; ')}`); };
  orThrow();
  await lookUp(page, functions);
  await page.evaluate(`window.attempt = ${attempt.toString()}; window.REFS = ${JSON.stringify(REFS)}; window.HIDDEN = ${JSON.stringify(HIDDEN)};`);
  return async (fn, arg = null) => {
    const result = await page.evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`);
    orThrow();
    return result;
  };
}

async function runDesigner(browser, job) {
  const run = await pageWith(browser, job.scripts, [designerTheme, designerUnits, themeComparison, designerRules]);
  const themes = {};
  for (const t of job.themes) themes[t.id] = await run(designerTheme, t);
  const units = { ...await run(designerUnits, job.themes), themeComparison: await run(themeComparison) };
  return { themes, units, rules: { ...await run(designerRules, DOCUMENT_SCRIPTS), ...await designerPageRules(browser, job.designerPage) } };
}

async function runEveryPage(browser, job) {
  const run = await pageWith(browser, job.scripts, [pagesOfThemes, pageUnits, pageRules]);
  const cases = [];
  for (const group of job.groups) cases.push(...await run(pagesOfThemes, group));
  return { cases, units: await run(pageUnits, job.palettes), rules: { ...await run(pageRules), ...await liveRules(browser, job.loader) } };
}

(async () => {
  const [jobPath, outPath] = process.argv.slice(2);
  const job = JSON.parse(fs.readFileSync(jobPath, 'utf8'));
  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const result = await (job.phase === 'designer' ? runDesigner : runEveryPage)(browser, job);
    fs.writeFileSync(outPath, JSON.stringify(result));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  const gone = e instanceof Missing;
  console.error(gone ? e.message : e.stack || e.message);
  process.exit(gone ? 2 : 1);
});
