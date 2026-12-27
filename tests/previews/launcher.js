#!/usr/bin/env node

/**
 * Keeps the Launcher's card in step with the designer
 *
 * The card in a chat paints its preview, and tells an animation in it the
 * theme's colors, with code of its own, since it shows a theme before the
 * designer has it. This runs that code and the designer's on the same themes
 * and fails on any difference. No browser is needed.
 *
 * Usage:
 *   node tests/previews/launcher.js
 */

const vm = require('vm');
const { read, canvas, report, scale, scriptColors, MODES, Format } = require('./designer.js');

// The part of the card's script from its palette to where it starts painting
const LAUNCHER = read('launcher/theme_designer_pro_launcher.py');
const part = /^ {2}\/\/ -+ The palette,[\s\S]*?(?=^ {2}\/\/ The Light accent)/m.exec(LAUNCHER);
if (!part) throw new Error('the palette was not found in the card\'s script');
const card = (theme) => vm.runInNewContext(`${part[0]}\n({ varsFor, canvasTheme })`, { T: theme, document: { createElement: canvas } });

const checks = [];
function compare(which, settings) {
  const theme = Object.fromEntries(MODES.map((name) => [name, { ...Format.freshMode(), ...settings }]));
  const { varsFor, canvasTheme } = card(theme);
  for (const name of MODES) {
    const vars = varsFor(name), wanted = scale(theme[name], name);
    for (const variable of ['--app-base-0', '--app-base-1000', ...Object.keys(wanted).filter((key) => key.startsWith('--color-gray-'))]) {
      checks.push({ name: `${which}, ${name}: ${variable}`, found: vars[variable], wanted: wanted[variable] });
    }
    checks.push({ name: `${which}, ${name}: what an animation is told`, found: canvasTheme(name, vars), wanted: scriptColors(theme[name], name) });
  }
}

// create_theme takes a lightness of 5 to 30, and makes OLED with 0
for (const l of [0, 5, 16, 20, 21, 25, 30]) compare(`lightness ${l}`, { h: 210, c: 30, l });
compare('no chroma', { h: 210, c: 0, l: 24 });
compare('accents of its own', { h: 330, c: 45, l: 24, accent: '#ff8800', accent2: '#00aaff', accent3: '#aa00ff' });

report('The Launcher\'s card', checks);
