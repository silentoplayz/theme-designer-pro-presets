#!/usr/bin/env node

/**
 * Keeps the website's live preview in step with the designer
 *
 * docs/assets/preview.js draws gradients, paints the page and tells an
 * animation the theme's colors with code of its own. This runs that code and
 * the designer's on the same themes and fails on any difference. No browser is
 * needed.
 *
 * Usage:
 *   node tests/previews/website.js
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { followsTheme } = require('../../scripts/canvas-script.js');
const { ROOT, DESIGNER, read, canvas, report, scale, scriptColors, Shared, Format, Css } = require('./designer.js');

// The site shows no other modes
const MODES = ['dark', 'light'];

// The mock's parts and preview.js, in the order in which the Studio loads them
const SCRIPTS = [...read('docs/studio/index.html').matchAll(/<script src="\.\.\/(assets\/(?:mock\/[\w-]+|engine|preview)\.js)"/g)].map(([, file]) => read(`docs/${file}`));
const page = {
  document: { currentScript: null, getElementById: () => null }, location: { href: 'https://example.test/' },
  URL, console, CustomEvent: class {}, addEventListener() {},
};
page.window = page;
const Engine = vm.runInNewContext(`${SCRIPTS.join('\n')}\nwindow.TDPEngine`, page);
const Surfaces = page.TDPSurfaces, Gradient = page.TDPGradient;

const checks = [];
const check = (name, found, wanted) => checks.push({ name, found, wanted });
const theme = (settings) => ({ ...Format.freshMode(), ...settings });

// ── The accents in Open WebUI ──

{
  const whole = (accentsInApp) => Css.sections({ dark: theme({ accentsInApp }), light: theme({ accentsInApp }) }).vars;
  const off = whole(false), on = whole(true), { BLUES, ACCENTED } = Engine.accentRules;
  for (const title of ['DARK', 'LIGHT']) {
    const css = (on.split(`/* --- ${title} MODE ACCENTS --- */\n`)[1] || '').split('@media')[0];
    check(`${title}: the shades in place of the blues`, [...css.matchAll(/^  (--color-(?:blue|sky)-\d+): (.*) !important;$/gm)].map(([, name, value]) => [name, value]), BLUES);
    const rules = css.split('}\n}\n')[1].trim().split('\n'), here = ' :where(body:not(#tool-body)) ', scope = rules[0].split(here)[0];
    check(`${title}: the rules with the accents`, rules, ACCENTED.map(([places, what]) => `${places.map((place) => scope + here + place).join(', ')} { ${what} }`));
  }
  check('without the switch there are none', /ACCENTS|tdp-on-accent/.test(off), false);
  const SCRIPT = "onmessage = (e) => { if (e.data.type === 'theme') draw(e.data.colors.accent, e.data.colors.accent3); }; // accent2";
  for (const [what, settings] of Object.entries({
    nothing: {}, 'an animation': { canvasEnabled: true, canvasScript: SCRIPT }, 'one that is off': { canvasScript: SCRIPT },
    'one with colors of its own': { canvasEnabled: true, canvasScript: 'const accent = 1;' },
    'custom CSS': { customCssEnabled: true, customCSS: 'a { color: var( --tdp-accent-2 ); } /* var(--tdp-accent) */' }, 'CSS that is off': { customCssEnabled: false, customCSS: 'a { color: var(--tdp-accent); }' },
    'Manual Overrides': { manualOverridesEnabled: true, manualOverrides: '--x: var(--tdp-accent-3);' }, 'the switch': { accentsInApp: true, customCssEnabled: true, customCSS: 'a { color: var(--tdp-accent); }' },
  })) check(`what uses the accents: ${what}`, Engine.accentUses(theme(settings)), Object.values(Css.accentUses(theme(settings))));
  for (const mode of [theme({}), theme({ accentsInApp: true, accent: '#ff8800' }), theme({ paletteEnabled: false, accent3: '#00aaff', accentsInApp: true })]) {
    const { paletteEnabled, accent, accent2, accent3, accentsInApp } = mode;
    check('the same out of a link', Engine.readLook(Engine.lookCode(mode)), { paletteEnabled, accentsInApp, accent, accent2, accent3 });
  }
  check('a link from before the switch', Engine.readLook('on.ff8800..'), { paletteEnabled: true, accentsInApp: false, accent: '#ff8800', accent2: '', accent3: '' });
}

// ── Gradients ──

const STOPS = [{ color: '#0f0c29', position: 0 }, { color: '#24243e', position: 100 }, { color: '#302b63', position: 40 }];
const POINTS = [{ color: '#ff0080', x: 20, y: 30, spread: 50 }, { color: '#7928ca', x: 80, y: 70, spread: 60 }, { color: '#00dfd8', x: 10, y: 90, spread: 40 }];
for (const type of ['linear', 'radial', 'conic', 'mesh']) {
  for (const animated of [false, true]) {
    for (const strength of [100, 60, 0]) {
      const settings = theme({
        gradientEnabled: true, gradientType: type, gradientAngle: 210, gradientStops: STOPS, gradientMeshPoints: POINTS,
        gradientRadialPosX: 30, gradientRadialPosY: 70, gradientIntensity: strength, gradientAnimation: animated, gradientAnimationSpeed: 12,
      });
      const which = `${type} gradient, ${animated ? 'animated' : 'still'}, strength ${strength}`;
      for (const name of MODES) {
        const light = !Css.isDark(name);
        const layers = Engine.gradientLayers(settings, light);
        if (!Css.hasGradient(settings)) {
          check(`${which}, ${name}: nothing`, layers, null);
          continue;
        }
        check(`${which}, ${name}`, layers.backgroundImage, Css.gradientImage(settings, !light));
        if (type === 'mesh') check(`${which}, ${name}: its base color`, layers.background, Css.meshBase(settings, !light));
        const [, sidebar] = /#sidebar:not[^{]*\{\s*background-color: (.*) !important;/.exec(Css.gradient(settings, '', !light));
        check(`${which}, ${name}: the sidebar over it`, layers.sidebar, sidebar);
        const [, from, via] = /#navbar-bg-gradient-to-b[^{]*\{\s*--tw-gradient-from: (.*) !important;\s*--tw-gradient-via: (.*) !important;/.exec(Css.gradient(settings, '', !light));
        check(`${which}, ${name}: the fade under a chat's title`, layers.title.join(), `${from},${via}`);
      }
      // The same one as a preset's file has it
      const preset = { type, angle: 210, stops: STOPS, meshPoints: POINTS, radialPosX: 30, radialPosY: 70, intensity: strength, animation: animated, speed: 12 };
      if (strength) check(`${which}, as a preset`, Engine.gradientLayers(preset).backgroundImage, Css.gradientImage(settings, true));
    }
  }
}

// ── Surfaces ──

check('the layers of the Surfaces', Surfaces.LAYERS, Format.SURFACE_LAYERS);
check('the looks of the Surfaces', Surfaces.LOOKS, Format.SURFACE_LOOKS);
check('the settings of the Surfaces and their limits', { surfacesEnabled: false, ...Object.fromEntries(Surfaces.SLIDERS.map(({ field, max, start }) => [field, [0, max, start]])) },
  Object.fromEntries(Format.SURFACE_FIELDS.map((field) => [field, 'lo' in Format.FIELDS[field] ? [Format.FIELDS[field].lo, Format.FIELDS[field].hi, Format.FIELDS[field].start] : Format.FIELDS[field].start])));
check('texts of the Surfaces tab that the designer has another way', Object.values(Surfaces.SAYS).filter((text) => !DESIGNER.includes(text)), []);

// The rules of the designer's for a mode, without those for the places that only the mock has
function sameSurfaces(which, settings, raw = settings) {
  const css = Css.sections(Object.fromEntries(['dark', 'light', 'oled', 'her'].map((name) => [name, settings]))).structural;
  const rules = css.slice(...Shared.region(css, 'LIVE_SURFACES')).split('/* --- Surfaces --- */\n').slice(1).map((part) => part.split(/^(?:@media|\/\*)/m)[0].trim());
  // Light, Light by System, Dark, Dark by System
  for (const [i, name] of [[0, 'light'], [2, 'dark']]) check(`${which}, ${name}: the rules of the Surfaces`, Surfaces.css(raw, name, {}).trim(), rules[i] || '');
  const read = Surfaces.read(raw);
  check(`${which}: the settings of the Surfaces`, Surfaces.SLIDERS.map(({ field }) => read[field]), Surfaces.SLIDERS.map(({ field }) => settings[field]));
  check(`${which}: the same out of a link`, Surfaces.decode(Surfaces.code(raw)), read);
}
sameSurfaces('Surfaces off', theme({}));
sameSurfaces('Surfaces on, as they start', theme({ surfacesEnabled: true }));
for (const { key } of Format.SURFACE_LOOKS) {
  sameSurfaces(`the look ${key}`, theme(Surfaces.picked(key)));
  check(`the look ${key} by its name`, [Surfaces.now(Surfaces.picked(key)).look, Surfaces.code(theme(Surfaces.picked(key)))], [key, key]);
}
for (const field of Format.SURFACE_FIELDS.slice(1)) {
  const { hi } = Format.FIELDS[field];
  for (const value of [0, hi / 2, hi]) sameSurfaces(`${field} at ${value}`, theme({ surfacesEnabled: true, [field]: value }));
}
// As a file can have them
const odd = { surfacesEnabled: 1, surfaceSidebarOpacity: '30', surfaceSidebarBlur: 99, surfaceMenuOpacity: -5, surfaceMenuBlur: null, surfaceCardsOpacity: 33.5, surfaceFadeOpacity: 'much' };
sameSurfaces('odd values', Format.cleanMode(theme(odd)), odd);
check('what is no pick of the Surfaces', ['velvet', {}, null, { surfaceSidebarOpacity: '5' }, { h: 3 }].map((pick) => Surfaces.picked(pick)), [null, null, null, null, null]);
check('a pick beyond the limits', Surfaces.picked({ surfaceSidebarBlur: 400, customCSS: 'x' }), { surfaceSidebarBlur: 40 });
check('no code of the Surfaces', ['', 'velvet', '2-3', '1-<b>', 7, undefined].map((text) => Surfaces.decode(text)), [null, null, null, null, null, null]);
// ── Backgrounds ──
// The tab has the designer's words and pages. What only this preview says isn't in the function

const tab = read('docs/assets/mock/backgrounds.js');
const words = [...tab.matchAll(/^      (\w+): (["'])(.*)\2,$/gm)].map(([, name, , text]) => [name, text]);
check('the notes of the Backgrounds tab', words.map(([name]) => name), ['p', 'a', 'behind', 'none', 'outside', 'dimming']);
const plain = DESIGNER.replace(/&rsquo;/g, "'");
for (const [name, text] of words) check(`the note "${name}" is the designer's`, plain.includes(text), name !== 'outside');
const pages = [...DESIGNER.slice(DESIGNER.indexOf('\nPAGES = (')).split('\n)')[0].matchAll(/Page\("(\w+)", "([^"]+)"/g)].map(([, key, label]) => `${key} ${label}`);
check('the pages that can have a picture', [...tab.slice(tab.indexOf('const PAGES')).split(']];')[0].matchAll(/\['(\w+)', '([A-Z][^']*)'/g)].map(([, key, label]) => `${key} ${label}`), pages);

// ── The gradient builder ──
// Its settings are cleaned as the designer cleans a mode's, whatever they are

const FIELDS = Object.keys(Gradient.clean({}));
const gradientOf = (settings) => Object.fromEntries(FIELDS.map((name) => [name, settings[name]]));
check('a new gradient', Gradient.clean({}), gradientOf(Format.freshMode()));
const many = (count, one) => Array.from({ length: count }, (_, i) => one(i));
const ODD = {
  gradientEnabled: [true, false, 1, 'true', null], gradientAnimation: [true, 0, 'yes', {}], gradientType: ['linear', 'radial', 'mesh', 'conic', 'constructor', 'Linear', 7, null],
  gradientAngle: [0, 360, 361, -20, 12.4, '90', 'x', null, NaN, Infinity], gradientIntensity: [0, 100, 140, -1, 33.3, '50', null], gradientAnimationSpeed: [1, 2, 30, 31, 7.5, '12', 'fast', null],
  gradientAnimationStyle: ['drift', 'flow', 'spin', 'breathe', 'sway', '); }', null, 3], gradientAnimationRange: [10, 100, 5, 400, '70', 'far', null], gradientAnimationReverse: [true, false, 1, null],
  gradientRadialPosX: [0, 100, 101, -4, 20.6, '30', null], gradientRadialPosY: [0, 100, 250, 'top', null], gradientRadialShape: ['circle', 'ellipse', 'square', null, '); }'], gradientRadialSize: ['closest-side', 'farthest-side', 'closest-corner', 'big', null],
  gradientMeshBgColor: ['#fff', '#A0B0C0', 'red', 'rgb(1, 2, 3)', 'oklch(0.5 0.1 200)', 'red;} body { display: none', 'url(x)', '', null, 5],
  gradientStops: [[], null, 'x', {}, [{ color: '#fff' }], [{ color: '#fff', position: 150 }, { color: '#000', position: '40' }, { position: 3 }, null, 'x', { color: 'a}b', position: 5 }], many(50, (i) => ({ color: '#123456', position: i }))],
  gradientMeshPoints: [[], null, [{ color: '#fff' }, { color: '#000', x: -5, y: 140, spread: 400 }, { color: '#111', x: '20', y: 'a', spread: null }, 4], many(50, (i) => ({ color: '#123456', x: i, y: i, spread: i }))],
};
for (const [name, values] of Object.entries(ODD)) {
  for (const value of values) {
    const which = `${name} as ${JSON.stringify(value)?.slice(0, 60)}`, wanted = gradientOf(Format.cleanMode({ ...Format.freshMode(), [name]: value }));
    check(`${which}, cleaned`, Gradient.clean({ [name]: value }), wanted);
    check(`${which}, out of a link`, Gradient.long(Gradient.short({ [name]: value })), wanted);
  }
}

// Every motion of every type, as the designer draws it
for (const gradientType of ['linear', 'radial', 'conic', 'mesh']) {
  for (const gradientAnimationStyle of ['drift', 'flow', 'spin', 'breathe']) {
    for (const [gradientAnimationRange, gradientAnimationReverse] of [[50, false], [100, true]]) {
      const settings = { ...Format.freshMode(), gradientEnabled: true, gradientAnimation: true, gradientType, gradientAnimationStyle, gradientAnimationRange, gradientAnimationReverse,
        gradientStops: [{ color: '#112233', position: 10 }, { color: '#aabbcc', position: 50 }, { color: '#445566', position: 90 }],
        gradientMeshPoints: [{ color: '#112233', x: 20, y: 30, spread: 40 }, { color: '#aabbcc', x: 70, y: 80, spread: 60 }] };
      const which = `${gradientType}, ${gradientAnimationStyle} at ${gradientAnimationRange}`, mine = Gradient.layers(settings, false);
      check(`${which}: the image`, mine.backgroundImage, Css.gradientImage(settings, true));
      check(`${which}: the timing`, `animation: ${mine.timing}`.replace('tdp-preview-', 'owui-'), Css.motion(settings)[0]);
      check(`${which}: out of a link`, Gradient.long(Gradient.short(settings)), gradientOf(settings));
    }
  }
}

// A preset as the designer takes it, its card in the gallery, and the preview that stands still
const inDesigner = (raw) => gradientOf({ ...Format.freshMode(), ...Format.fromPreset(raw), gradientEnabled: true });
const { gradients: listed } = JSON.parse(read('docs/catalog.json'));
const files = fs.readdirSync(path.join(ROOT, 'gradients'), { recursive: true }).filter((name) => name.endsWith('.json'));
check('presets compared', files.length > 0, true);
for (const place of files) {
  const file = path.basename(place), raw = JSON.parse(read(`gradients/${place}`)), settings = Gradient.fromPreset(raw);
  check(`${file}: its settings`, settings, inDesigner(raw));
  const full = { ...Format.freshMode(), ...settings, gradientIntensity: 100 };
  check(`${file}: its card`, /background-image: (.*?);/.exec(Gradient.card(raw))[1], Css.gradientImage(full, true, { angle: 90 }));
  check(`${file}: the preview above its colors`, Gradient.layers(Gradient.inStrip({ ...full, gradientAnimation: false }), true).backgroundImage, Css.gradientImage(full, false, { still: true, angle: 90 }));
  check(`${file}: out of a link`, Gradient.long(Gradient.short(settings)), settings);
  check(`${file}: the same from the catalog`, Gradient.fromPreset(listed.find((item) => item.file === file) || {}), settings);
  check(`${file}: found again`, Gradient.presetOf({ ...settings, gradientIntensity: 12 }, [{ file: 'other.json', type: 'mesh' }, { ...raw, file }]), file);
  check(`${file}: another one once it is changed`, Gradient.presetOf({ ...settings, gradientStops: [], gradientMeshPoints: [] }, [{ ...raw, file }]), '');
}

// ── What an animation is told ──

// Runs the part of the preview's frame that starts an animation, and gives the
// theme its first message carries
function told(settings, name) {
  const html = Engine.buildMockSrcdoc({ modeKey: name, vars: Engine.themeVars(settings, name), customCSS: '', canvasScript: '/* a script */' });
  const starter = html.split('<script>').map((part) => part.split('</script>')[0]).find((code) => code.includes('buildCanvasTheme'));
  const variables = {};
  for (const [, key, value] of html.matchAll(/^\s*(--[\w-]+):\s*(.+);$/gm)) variables[key] ??= value;
  const computed = (key) => (variables[key] || '').replace(/^var\((--[\w-]+)(?:,\s*(.+))?\)$/, (_, other, fallback) => computed(other) || fallback || '');
  let first = null;
  const element = (id) => ({ textContent: '"a script"', transferControlToOffscreen: () => ({ id }), style: {}, remove() {}, getBoundingClientRect: () => ({ left: 0, right: 800, width: 700 }) });
  const frame = {
    document: { getElementById: element, querySelector: element, createElement: () => Object.assign(canvas(), element('new')), body: { prepend() {} }, documentElement: { getAttribute: () => /data-theme="([^"]+)"/.exec(html)[1], setAttribute() {}, removeAttribute() {} } },
    getComputedStyle: () => ({ getPropertyValue: computed }),
    Worker: class { postMessage(message) { first ??= message; } },
    ResizeObserver: class { observe() {} disconnect() {} },
    Blob, AbortController, URL: { createObjectURL: () => '' }, navigator: { language: 'en' }, console,
    innerWidth: 800, innerHeight: 600, addEventListener() {}, removeEventListener() {}, requestAnimationFrame() {},
  };
  frame.window = frame;
  vm.runInNewContext(starter, frame);
  return first.theme;
}

const sameColors = (which, settings, name) => check(`${which}, ${name}: what an animation is told`, told(settings, name), scriptColors(settings, name));

for (const name of MODES) {
  for (const l of [0, 12, 20, 21, 30, 60, 100]) sameColors(`lightness ${l}`, theme({ h: 210, c: 30, l }), name);
  sameColors('no chroma', theme({ h: 210, c: 0, l: 20 }), name);
  sameColors('accents of its own', theme({ h: 330, c: 45, l: 25, accent: '#FF8800', accent3: '#00aaff' }), name);
  // Without a palette Open WebUI's own grays stay, and there is no chroma
  const plain = theme({ h: 210, c: 30, l: 40, paletteEnabled: false });
  const { chroma, hue, colors: { accent, accent2, accent3 } } = told(plain, name), wanted = scriptColors(plain, name);
  check(`palette off, ${name}: what an animation is told`, { chroma, hue, accent, accent2, accent3 },
    { chroma: 0, hue: 210, accent: wanted.colors.accent, accent2: wanted.colors.accent2, accent3: wanted.colors.accent3 });
}

// ── Manual Overrides ──

// On a page the palette wins over them, for the colors it sets but its two
// ends, and with the palette off they set its steps
const own = (vars) => Object.fromEntries(Object.entries(vars).filter(([name]) => /^--(color-gray-\d+|app-)/.test(name)));
const sorted = (vars) => Object.fromEntries(Object.entries(own(vars)).sort());
const samePage = (which, settings, name, raw = settings) => check(`${which}, ${name}: the colors of the page`,
  sorted(Engine.themeVars(raw, name)), sorted(scale(settings, name)));

const LINES = `--color-gray-50: #010101;\n--app-base-300: #030303;\n--color-gray-950: #090909;
--app-base-0: #0a0a0a;\n--app-base-1000: #0b0b0b;\n--app-bg: #0c0c0c;\n--app-fg: #0d0d0d;\n--color-white: #0e0e0e;`;
for (const name of MODES) {
  const overridden = theme({ h: 266, c: 37, l: 20, manualOverrides: LINES, manualOverridesEnabled: true });
  samePage('Manual Overrides of the palette', overridden, name);
  sameColors('Manual Overrides of the palette', overridden, name);
  check(`Manual Overrides of another variable, ${name}`, Engine.themeVars(overridden, name)['--color-white'], '#0e0e0e');
  const plain = { ...overridden, paletteEnabled: false }, { vars } = Css.shipped(plain, name), found = Engine.themeVars(plain, name);
  const set = ['--color-gray-50', '--color-gray-300', '--color-gray-950'];
  // The page's own two colors: what the lines set, or by default the ones of the mode
  check(`Manual Overrides of the page's colors with the palette off, ${name}`, [found['--app-bg'], found['--app-fg']], ['#0c0c0c', '#0d0d0d']);
  // They reach CSS that uses the accents, but not an animation, which gets the theme's own
  for (const accent of ['', '#ff8800']) {
    const changed = theme({ h: 266, c: 37, l: 20, accent, manualOverrides: '--tdp-accent: #123456;\n--tdp-accent-2: #654321;', manualOverridesEnabled: true });
    check(`Manual Overrides of the accents, ${name}`, [Engine.themeVars(changed, name)['--tdp-accent'], Engine.themeVars(changed, name)['--tdp-accent-2']], ['#123456', '#654321']);
    sameColors(`Manual Overrides of ${accent ? 'an accent of its own' : 'the accents'}`, changed, name);
  }
  check(`Manual Overrides with the palette off, ${name}`, [...set.map((step) => found[step]), found['--app-base-0'], found['--app-base-1000'], found['--app-base-300']], [...set.map((step) => vars[step]), '#0e0e0e', '#0b0b0b', '#030303']);
}

// ── The gallery's themes ──

for (const file of fs.readdirSync(path.join(ROOT, 'themes')).filter((name) => name.endsWith('.json'))) {
  const raw = JSON.parse(read(`themes/${file}`)), imported = Format.fromFile(raw, file);
  for (const name of MODES.filter((mode) => raw[mode])) {
    const settings = imported[name];
    if (Css.hasGradient(settings)) check(`${file}, ${name}: the gradient`, Engine.gradientLayers(raw[name], !Css.isDark(name)).backgroundImage, Css.gradientImage(settings, Css.isDark(name)));
    samePage(file, settings, name, raw[name]);
    check(`${file}, ${name}: what an animation is told`, told(raw[name], name), scriptColors(settings, name));
  }
}

// ── The palette's sliders ──

const slid = { h: 283, c: 25, l: 15, overrides: { '--color-gray-900': '#28162a', '--color-gray-50': '#fdf2e9' }, locks: { '--color-gray-50': true } };
Engine.setBase(slid, { h: 159 });
check('a slider replaces the shades set by hand, but for the locked ones', { ...slid, overrides: { ...slid.overrides } }, { h: 159, c: 25, l: 15, overrides: { '--color-gray-50': '#fdf2e9' }, locks: { '--color-gray-50': true } });
for (const file of fs.readdirSync(path.join(ROOT, 'canvas-fx')).filter((name) => name.endsWith('.js'))) {
  check(`${file}: whether it follows the theme`, Engine.followsTheme(read(`canvas-fx/${file}`)), followsTheme(read(`canvas-fx/${file}`)));
}

// ── The scripts of the frame ──
// They are text here, so a mistake in one shows only once a browser runs it

const settings = { modeKey: 'dark', vars: Engine.themeVars(theme({}), 'dark'), customCSS: '', canvasScript: '/* a script */' };
const scripts = Engine.buildMockSrcdoc(settings).split('<script>').slice(1).map((part) => part.split('</script>')[0]);
check('scripts of the frame that are no JavaScript', scripts.flatMap((code) => {
  try { new vm.Script(code); return []; } catch (error) { return [error.stack.split('\n').slice(0, 3).join(' ').trim().slice(0, 300)]; }
}), []);
check('scripts of the frame', scripts.length > 3, true);

// ── What it says to people who write animations ──

const advice = SCRIPTS.join('\n').split('\n').filter((line) => /heartbeat|keepalive/i.test(line));
check('advice about a heartbeat, which the engine has none of', advice.filter((line) => !/no heartbeat/.test(line)), []);

report('The website\'s preview', checks);
