#!/usr/bin/env node

/**
 * Validate Presets Against JSON Schemas
 *
 * Holds every file to the rules in checks.js, and to where it belongs
 * (file-path conventions, copies that have to match, backup flags).
 *
 * Exits with code 1 if any validation errors are found.
 *
 * Usage:
 *   node scripts/validate.js
 */

const fs = require('fs');
const path = require('path');
const { checkSchema, checkCanvasScript, checkTheme } = require('./checks');
const { categoryOf, fxCategoryOf } = require('./theme-categories');
const { reactsToAI } = require('./canvas-script');

const ROOT = path.resolve(__dirname, '..');

let errors = 0;
let warnings = 0;
let checked = 0;

function fail(file, msg) {
  console.error(`  ✗ ${file}: ${msg}`);
  errors++;
}

function warn(file, msg) {
  console.warn(`  ⚠ ${file}: ${msg}`);
  warnings++;
}

function pass(file) {
  checked++;
}

// Runs a check of checks.js on a file, which counts as fine if it found no error
function check(file, run) {
  const before = errors, about = (mode) => mode ? `${file} (${mode})` : file;
  run({ fail: (what, mode) => fail(about(mode), what), warn: (what, mode) => warn(about(mode), what) });
  if (errors === before) pass(file);
}
const validateSchema = (data, key, file) => checkSchema(data, key, { fail: (what) => fail(file, what) });

// ── Skills ──
// Open WebUI skills in skills/<name>/, imported straight from this repository.
// The frontmatter follows Open WebUI's skill-authoring rules, examples stay
// copies of the catalog scripts they name, and templates meet the house standard.

function validateSkills() {
  const dir = path.join(ROOT, 'skills');
  if (!fs.existsSync(dir)) return;
  const skills = fs.readdirSync(dir).filter(d => fs.statSync(path.join(dir, d)).isDirectory());
  console.log(`\n🧠 Skills: ${skills.length}`);

  for (const name of skills) {
    const root = path.join(dir, name), label = `skills/${name}`;
    const before = errors;
    const md = path.join(root, 'SKILL.md');
    if (!fs.existsSync(md)) { fail(label, 'has no SKILL.md'); continue; }
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(md, 'utf8'));
    const field = (k) => (fm && new RegExp('^' + k + ':\\s*(.+)$', 'm').exec(fm[1]) || [])[1];
    const skillName = field('name'), description = field('description');
    if (!skillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName) || skillName.length > 64) {
      fail(label, 'needs a lowercase-hyphenated name of at most 64 characters');
    } else if (skillName !== name) {
      fail(label, `its folder should be named after the skill: ${skillName}`);
    }
    if (!description || description.length > 1024 || !description.trim().endsWith('.')) {
      fail(label, 'needs a one-line description of at most 1024 characters ending with a period');
    }
    const walk = (d) => fs.readdirSync(d).flatMap(f => {
      const full = path.join(d, f), st = fs.lstatSync(full);
      return st.isSymbolicLink() ? [{ full, link: true }] : st.isDirectory() ? walk(full) : [{ full }];
    });
    for (const file of walk(root)) {
      const rel = path.relative(ROOT, file.full);
      // Open WebUI refuses a skill with a link in it
      if (file.link) { fail(rel, 'is a symbolic link; Open WebUI won\'t import it'); continue; }
      if (rel.includes(`${path.sep}examples${path.sep}`)) {
        const source = path.join(ROOT, 'canvas-fx', path.basename(file.full));
        if (fs.existsSync(source) && fs.readFileSync(source, 'utf8') !== fs.readFileSync(file.full, 'utf8')) {
          fail(rel, `differs from canvas-fx/${path.basename(file.full)}; copy it again`);
        }
      }
      if (rel.includes(`${path.sep}templates${path.sep}`) && file.full.endsWith('.js')) {
        check(rel, (report) => checkCanvasScript(fs.readFileSync(file.full, 'utf8'), report));
      }
    }
    if (errors === before) pass(label);
  }
}

// ── Canvas FX Validation ──
function validateCanvasFx() {
  const dir = path.join(ROOT, 'canvas-fx');
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  console.log(`\n🎨 Canvas FX: ${files.length} scripts`);

  for (const f of files) check(f, (report) => checkCanvasScript(fs.readFileSync(path.join(dir, f), 'utf8'), report));
  files.filter((f) => !fxCategoryOf(f)).forEach((f) => warn(f, 'has no category in the gallery yet. Add it to scripts/theme-categories.js'));
  // The engine looks for the word in quotes, and a minifier can take them off
  files.filter((f) => fxCategoryOf(f) === 'Scenes' && !reactsToAI(fs.readFileSync(path.join(dir, f), 'utf8'))).forEach((f) => fail(f, "is a scene, and isn't told what the AI is doing: 'activity' has to be in quotes"));
}

// ── Theme Validation ──
function validateThemes() {
  const dir = path.join(ROOT, 'themes');
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  console.log(`\n🎭 Themes: ${files.length} files`);

  // Track names for duplicate detection
  const seenNames = new Map(); // name → filename

  for (const f of files) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    } catch (e) {
      fail(f, `invalid JSON: ${e.message}`);
      continue;
    }

    check(f, (report) => checkTheme(f, data, seenNames, report));
    if (!categoryOf(f)) warn(f, 'has no category in the gallery yet. Add it to scripts/theme-categories.js');
  }
}

// ── Gradient Validation ──
function validateGradients() {
  const dir = path.join(ROOT, 'gradients');
  if (!fs.existsSync(dir)) return;

  const files = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(path.join(d, entry.name));
      else if (entry.name.endsWith('.json')) files.push(path.join(d, entry.name));
    }
  };
  walk(dir);

  console.log(`\n🌈 Gradients: ${files.length} files`);

  for (const fp of files) {
    const f = path.relative(ROOT, fp);
    let data;
    try {
      data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    } catch (e) {
      fail(f, `invalid JSON: ${e.message}`);
      continue;
    }

    // Schema validation
    validateSchema(data, 'gradient', f);

    // Supplementary manual checks

    if (!data.name || !data.type) {
      // Schema already reports this, but we need to skip further checks
      continue;
    }

    const validTypes = ['linear', 'radial', 'conic', 'mesh'];
    if (!validTypes.includes(data.type)) {
      fail(f, `invalid type "${data.type}" (expected: ${validTypes.join(', ')})`);
      continue;
    }

    // Verify file is in the correct subdirectory
    const isAnimated = data.animation === true;
    const expectedMotion = isAnimated ? 'animated' : 'still';
    if (!fp.includes(`/${expectedMotion}/`)) {
      fail(f, `animation=${isAnimated} but file is not in gradients/${expectedMotion}/`);
      continue;
    }

    // Mesh gradients must have meshPoints
    if (data.type === 'mesh' && (!data.meshPoints || data.meshPoints.length === 0)) {
      fail(f, 'mesh gradient missing meshPoints array');
      continue;
    }

    // Linear, radial and conic must have stops; mesh uses meshPoints instead
    if (data.type !== 'mesh' && (!data.stops || data.stops.length === 0)) {
      fail(f, 'missing stops array');
      continue;
    }

    pass(f);
  }
}

// ── Bundle Validation ──
function validateBundles() {
  const dir = path.join(ROOT, 'bundles');
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  console.log(`\n📦 Bundles: ${files.length} files`);

  for (const f of files) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    } catch (e) {
      fail(f, `invalid JSON: ${e.message}`);
      continue;
    }

    // Schema validation — pick the best matching schema
    if (f === 'everything.json') {
      validateSchema(data, 'everything', f);
    } else if (f === 'canvas-fx-all.json') {
      validateSchema(data, 'canvas', f);
    }
    // Gradient and theme bundles use the same flag-based format;
    // their inner items are validated individually above.

    // Check backup flags match content
    if (data.isCanvasBackup && !Array.isArray(data.canvas_presets)) {
      fail(f, 'has isCanvasBackup but missing canvas_presets array');
    }
    if (data.isCssBackup && !Array.isArray(data.css_presets)) {
      fail(f, 'has isCssBackup but missing css_presets array');
    }
    if (data.isGradientBackup && !Array.isArray(data.gradient_presets)) {
      fail(f, 'has isGradientBackup but missing gradient_presets array');
    }
    if (data.isLibraryBackup && !Array.isArray(data.themes)) {
      fail(f, 'has isLibraryBackup but missing themes array');
    }

    // Reverse checks: content arrays without flags
    if (Array.isArray(data.canvas_presets) && !data.isCanvasBackup) {
      warn(f, 'has canvas_presets array but missing isCanvasBackup flag');
    }
    if (Array.isArray(data.css_presets) && !data.isCssBackup) {
      warn(f, 'has css_presets array but missing isCssBackup flag');
    }
    if (Array.isArray(data.gradient_presets) && !data.isGradientBackup) {
      warn(f, 'has gradient_presets array but missing isGradientBackup flag');
    }
    if (Array.isArray(data.themes) && !data.isLibraryBackup) {
      warn(f, 'has themes array but missing isLibraryBackup flag');
    }

    pass(f);
  }
}

// ── Manifest Validation ──
function validateManifest() {
  const manifestPath = path.join(ROOT, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return;

  console.log(`\n📋 Manifest`);

  let data;
  try {
    data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (e) {
    fail('manifest.json', `invalid JSON: ${e.message}`);
    return;
  }

  validateSchema(data, 'manifest', 'manifest.json');
  pass('manifest.json');
}

// ── Run ──
console.log('Validating presets...');
validateCanvasFx();
validateSkills();
validateThemes();
validateGradients();
validateBundles();
validateManifest();

console.log(`\n${'─'.repeat(50)}`);
console.log(`Checked: ${checked + errors} files`);
if (warnings > 0) console.warn(`Warnings: ${warnings}`);
if (errors > 0) {
  console.error(`Errors:  ${errors}`);
  process.exit(1);
} else {
  console.log('✅ All presets valid!');
}
