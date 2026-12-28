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
const { ROOT, read, canvas, report, scale, scriptColors, Format, Css } = require('./designer.js');

// The site shows no other modes
const MODES = ['dark', 'light'];

// The mock's parts and preview.js, in the order in which the Studio loads them
const SCRIPTS = [...read('docs/studio/index.html').matchAll(/<script src="\.\.\/(assets\/(?:mock\/[\w-]+|preview)\.js)"/g)].map(([, file]) => read(`docs/${file}`));
const page = {
  document: { currentScript: null, getElementById: () => null }, location: { href: 'https://example.test/' },
  URL, console, CustomEvent: class {}, addEventListener() {},
};
page.window = page;
const Engine = vm.runInNewContext(`${SCRIPTS.join('\n')}\nwindow.TDPEngine`, page);

const checks = [];
const check = (name, found, wanted) => checks.push({ name, found, wanted });
const theme = (settings) => ({ ...Format.freshMode(), ...settings });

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
  const element = (id) => ({ textContent: '"a script"', transferControlToOffscreen: () => ({ id }) });
  const frame = {
    document: { getElementById: element, createElement: canvas, documentElement: { getAttribute: () => /data-theme="([^"]+)"/.exec(html)[1] } },
    getComputedStyle: () => ({ getPropertyValue: computed }),
    Worker: class { postMessage(message) { first ??= message; } },
    Blob, URL: { createObjectURL: () => '' }, navigator: { language: 'en' }, console,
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
