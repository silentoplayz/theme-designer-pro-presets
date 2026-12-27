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
const { ROOT, read, canvas, report, scale, scriptColors, MODES, Format, Css } = require('./designer.js');

const PREVIEW = read('docs/assets/preview.js');
const page = {
  document: { currentScript: null, getElementById: () => null }, location: { href: 'https://example.test/' },
  URL, console, CustomEvent: class {}, addEventListener() {},
};
page.window = page;
const Engine = vm.runInNewContext(`${PREVIEW}\nwindow.TDPEngine`, page);

const checks = [];
const check = (name, found, wanted) => checks.push({ name, found, wanted });
const theme = (settings) => ({ ...Format.freshMode(), ...settings });

// ── Gradients ──

const STOPS = [{ color: '#0f0c29', position: 0 }, { color: '#24243e', position: 100 }, { color: '#302b63', position: 40 }];
const POINTS = [{ color: '#ff0080', x: 20, y: 30, spread: 50 }, { color: '#7928ca', x: 80, y: 70, spread: 60 }, { color: '#00dfd8', x: 10, y: 90, spread: 40 }];
for (const type of ['linear', 'radial', 'conic', 'mesh']) {
  for (const animated of [false, true]) {
    for (const strength of [100, 60]) {
      const settings = theme({
        gradientEnabled: true, gradientType: type, gradientAngle: 210, gradientStops: STOPS, gradientMeshPoints: POINTS,
        gradientRadialPosX: 30, gradientRadialPosY: 70, gradientIntensity: strength, gradientAnimation: animated, gradientAnimationSpeed: 12,
      });
      const which = `${type} gradient, ${animated ? 'animated' : 'still'}, strength ${strength}`;
      for (const name of MODES) {
        const light = !Css.isDark(name);
        check(`${which}, ${name}`, Engine.gradientLayers(settings, light).backgroundImage, Css.gradientImage(settings, !light));
      }
      // The same one as a preset's file has it
      const preset = { type, angle: 210, stops: STOPS, meshPoints: POINTS, radialPosX: 30, radialPosY: 70, intensity: strength, animation: animated, speed: 12 };
      check(`${which}, as a preset`, Engine.gradientLayers(preset).backgroundImage, Css.gradientImage(settings, true));
    }
  }
}

// ── What an animation is told ──

// Runs the part of the preview's frame that starts an animation, and gives the
// theme its first message carries
function told(settings, name) {
  const html = Engine.buildMockSrcdoc({ modeKey: name, vars: Engine.modeVars(settings, name), customCSS: '', canvasScript: '/* a script */' });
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

// OLED is black in the preview's Open WebUI whatever the theme says, so its
// four darkest steps stay out of this
const BLACK_IN_OLED = [800, 850, 900, 950, 1000];
const comparable = (message, name) => {
  if (name !== 'oled') return message;
  const { background, surface, ...colors } = message.colors, rgb = { ...message.rgb };
  delete rgb.background; delete rgb.surface;
  return { ...message, colors, rgb, ramp: Object.fromEntries(Object.entries(message.ramp).filter(([step]) => !BLACK_IN_OLED.includes(Number(step)))) };
};
const sameColors = (which, settings, name) => check(`${which}, ${name}: what an animation is told`,
  comparable(told(settings, name), name), comparable(scriptColors(settings, name), name));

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

// On a page the palette wins over them, for the colors it sets, and with the
// palette off they set its steps
const own = (vars) => Object.fromEntries(Object.entries(vars).filter(([name]) => /^--(color-gray-\d+|app-)/.test(name)));
const comparablePage = (vars, name) => Object.fromEntries(Object.entries(own(vars)).filter(([key]) =>
  name !== 'oled' || !(BLACK_IN_OLED.includes(Number(key.split('-').pop())) || key === '--app-bg')).sort());
const samePage = (which, settings, name, raw = settings) => check(`${which}, ${name}: the colors of the page`,
  comparablePage(Engine.modeVars(raw, name), name), comparablePage(scale(settings, name), name));

const LINES = `--color-gray-50: #010101;\n--app-base-300: #030303;\n--color-gray-950: #090909;
--app-base-0: #0a0a0a;\n--app-base-1000: #0b0b0b;\n--app-bg: #0c0c0c;\n--app-fg: #0d0d0d;\n--color-white: #0e0e0e;`;
for (const name of MODES) {
  const overridden = theme({ h: 266, c: 37, l: 20, manualOverrides: LINES, manualOverridesEnabled: true });
  samePage('Manual Overrides of the palette', overridden, name);
  sameColors('Manual Overrides of the palette', overridden, name);
  check(`Manual Overrides of another variable, ${name}`, Engine.modeVars(overridden, name)['--color-white'], '#0e0e0e');
  const plain = { ...overridden, paletteEnabled: false }, { vars } = Css.shipped(plain, name), found = Engine.modeVars(plain, name);
  const set = ['--color-gray-50', '--color-gray-300', ...(name === 'oled' ? [] : ['--color-gray-950'])];
  check(`Manual Overrides with the palette off, ${name}`, [...set.map((step) => found[step]), found['--app-base-0'], found['--app-base-300']], [...set.map((step) => vars[step]), '#0a0a0a', '#030303']);
}

// ── The gallery's themes ──

for (const file of fs.readdirSync(path.join(ROOT, 'themes')).filter((name) => name.endsWith('.json'))) {
  const raw = JSON.parse(read(`themes/${file}`)), imported = Format.fromFile(raw, file);
  for (const name of MODES.filter((mode) => raw[mode])) {
    const settings = imported[name];
    if (settings.gradientEnabled) check(`${file}, ${name}: the gradient`, Engine.gradientLayers(raw[name], !Css.isDark(name)).backgroundImage, Css.gradientImage(settings, Css.isDark(name)));
    samePage(file, settings, name, raw[name]);
    check(`${file}, ${name}: what an animation is told`, comparable(told(raw[name], name), name), comparable(scriptColors(settings, name), name));
  }
}

// ── What it says to people who write animations ──

const advice = PREVIEW.split('\n').filter((line) => /heartbeat|keepalive/i.test(line));
check('advice about a heartbeat, which the engine has none of', advice.filter((line) => !/no heartbeat/.test(line)), []);

report('The website\'s preview', checks);
