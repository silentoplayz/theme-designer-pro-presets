/**
 * The designer's own colors and gradients, for the checks beside this file
 *
 * They run the scripts out of the function file under Node, as
 * tests/theme-format/check.js does, and hand back what the website's preview
 * and the Launcher's card have to match.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = process.env.CHECK_ROOT || path.join(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const MODES = ['dark', 'light', 'oled', 'her'];
const DESIGNER = process.env.FUNCTION_FILE ? fs.readFileSync(process.env.FUNCTION_FILE, 'utf8') : read('event-function/theme_designer_pro_event.py');

// There is no browser to paint with, so each color comes out as a pixel made of
// its text: two texts that are the same give the same pixel, and no others do
function canvas() {
  let color = '';
  const paint = {
    clearRect() {}, fillRect() {},
    set fillStyle(text) { color = text; },
    getImageData: () => ({ data: [...crypto.createHash('sha256').update(color).digest().subarray(0, 3), 255] }),
  };
  return { width: 0, height: 0, getContext: () => paint };
}

function script(name) {
  const found = new RegExp(`^${name} = r"""([\\s\\S]*?)"""`, 'm').exec(DESIGNER);
  if (!found) throw new Error(`${name} not found in the designer`);
  // The server fills in the modes, and values that these don't use
  return found[1].replace('{{js:MODES}}', JSON.stringify(MODES)).replace(/\{\{js:\w+\}\}/g, '{}');
}

const { Shared, Format, Css, CanvasContext } = vm.runInNewContext(
  `${['SHARED_JS', 'FORMAT_JS', 'COLOR_JS', 'CSS_JS', 'CANVAS_CONTEXT_JS'].map(script).join('\n')}\n({ Shared, Format, Css, CanvasContext })`,
  { console, document: { createElement: canvas } });

// The twelve steps of a mode's palette, and the base scale Open WebUI reads
function scale(mode, name) {
  const steps = Css.variables(mode);
  return { ...steps, ...Object.fromEntries(Object.entries(Css.baseScale(steps, mode, Css.isDark(name))).filter(([key]) => key.startsWith('--app-'))) };
}

// The `theme` message an animation gets on a page in this mode of a theme
function scriptColors(mode, name) {
  const page = scale(mode, name);
  return CanvasContext.palette(name, mode, (variable) => page[variable.replace('--color-base-', '--app-base-')] || '');
}

// Prints each difference once and ends the program
function report(what, checks) {
  const failures = checks.filter(({ found, wanted }) => JSON.stringify(found) !== JSON.stringify(wanted));
  for (const { name, found, wanted } of failures) console.error(`  ✗ ${name}\n      here:     ${JSON.stringify(found)}\n      designer: ${JSON.stringify(wanted)}`);
  console.log(failures.length ? `\n❌ ${what}: ${failures.length} of ${checks.length} comparisons differ from the designer` : `✅ ${what}: ${checks.length} comparisons match the designer`);
  process.exit(failures.length ? 1 : 0);
}

module.exports = { ROOT, DESIGNER, read, canvas, report, scale, scriptColors, MODES, Shared, Format, Css };
