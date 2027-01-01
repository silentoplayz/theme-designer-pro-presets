#!/usr/bin/env node

/**
 * Build Preset Catalog
 *
 * Scans all preset directories (themes, canvas-fx, gradients,
 * bundles) and produces a single docs/catalog.json describing every asset
 * in the repository.
 *
 * Usage:
 *   node scripts/build-catalog.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { followsTheme, reactsToAI } = require('./canvas-script');
const { LISTS, categoryOf, FX_LISTS, fxCategoryOf } = require('./theme-categories');
const { CARDS, cardsOf, fxCardOf, fxCardIn, fxHue, isAroundChat, isWide } = require('./card-pictures');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const CATALOG_PATH = path.join(DOCS_DIR, 'catalog.json');

const REPO_URL = 'https://github.com/silentoplayz/theme-designer-pro-presets';
const RAW_BASE = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main';

// Ensure docs directory exists
if (!fs.existsSync(DOCS_DIR)) fs.mkdirSync(DOCS_DIR, { recursive: true });

console.log('Building preset catalog...\n');

// ── Helpers ──

/** Title-case a filename stem (split on underscores) */
function titleCase(filename) {
  const stem = filename.replace(/\.[^.]+$/, '');
  return stem.split('_').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}

/** Get the ISO date when a file was first committed to git.
 *  Falls back to current date for uncommitted files. */
function getDateAdded(filePath) {
  try {
    const date = execSync(
      `git log --reverse --format='%aI' -- "${filePath}"`,
      { cwd: ROOT, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    ).trim().split('\n')[0];
    return date || new Date().toISOString();
  } catch {
    return new Date().toISOString();
  }
}

/** Extract a JSDoc field value (e.g. Title, Description) from script source.
 *  Captures multi-line values where continuation lines use `*   ` (3+ spaces). */
function extractJSDoc(source, field) {
  const lines = source.split('\n');
  const fieldRe = new RegExp(`\\*\\s*${field}:\\s*(.+)`);
  let result = '';
  let capturing = false;

  for (const line of lines) {
    if (!capturing) {
      const m = line.match(fieldRe);
      if (m) {
        result = m[1].trim();
        capturing = true;
      }
    } else {
      // Continuation line: `*   text` (3+ spaces of indentation after *)
      const cont = line.match(/\*\s{3,}(\S.*)$/);
      if (cont) {
        result += ' ' + cont[1].trim();
      } else {
        break; // Next field or end of JSDoc block
      }
    }
  }

  return result;
}

// ── Themes ──

function buildThemes() {
  const dir = path.join(ROOT, 'themes');
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  const themes = [];

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const stem = path.basename(file, '.json');

    const entry = {
      name: data.name || titleCase(file),
      file,
      description: data.description || '',
      author: data.author || '',
      version: data.version || '0.0.0',
      category: categoryOf(file),
      dateAdded: getDateAdded(`themes/${file}`),
      modes: {},
      importUrl: `${RAW_BASE}/themes/${file}`,
    };

    const cards = cardsOf(file, data);
    if (isWide(file)) entry.wide = true;
    for (const mode of ['dark', 'light', 'oled', 'her']) {
      if (!data[mode]) continue;
      const m = data[mode];
      entry.modes[mode] = {
        h: m.h,
        c: m.c,
        l: m.l,
        hasPalette: m.paletteEnabled !== false,
        hasCSS: !!(m.customCSS && m.customCssEnabled),
        hasFX: !!(m.canvasScript && m.canvasEnabled),
        hasGradient: !!(m.gradientEnabled && m.gradientStops && m.gradientStops.length > 0),
        hasOverrides: !!(m.overrides && Object.keys(m.overrides).length > 0),
      };
      // Its picture on the card, which render-cards.js took
      if (cards[mode] && fs.existsSync(path.join(CARDS, cards[mode]))) entry.modes[mode].card = cards[mode];
      // The steps a theme sets itself, which its card is drawn with
      if (entry.modes[mode].hasOverrides) entry.modes[mode].overrides = m.overrides;
    }

    // Strip empty optional fields for cleaner output
    if (!entry.description) delete entry.description;
    if (!entry.author) delete entry.author;
    if (!entry.category) delete entry.category;

    themes.push(entry);
  }

  console.log(`  ✓ themes — ${themes.length} entries`);
  return themes;
}

// ── Canvas FX ──

function buildCanvasFx() {
  const dir = path.join(ROOT, 'canvas-fx');
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
  const entries = [];

  for (const file of files) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    const title = extractJSDoc(source, 'Title');
    const description = extractJSDoc(source, 'Description');

    entries.push({
      name: title || titleCase(file),
      file,
      description: description || '',
      dateAdded: getDateAdded(`canvas-fx/${file}`),
      importUrl: `${RAW_BASE}/canvas-fx/${file}`,
    });

    // Strip empty description
    if (!entries[entries.length - 1].description) {
      delete entries[entries.length - 1].description;
    }
    if (fxCategoryOf(file)) entries[entries.length - 1].category = fxCategoryOf(file);
    if (followsTheme(source)) entries[entries.length - 1].followsTheme = true;
    if (reactsToAI(source)) entries[entries.length - 1].reactsToAI = true;
    // Its picture, which render-cards.js took, and what it is drawn with there
    const picture = fs.existsSync(CARDS) && fxCardIn(fs.readdirSync(CARDS), fxCardOf(file, source));
    if (picture) Object.assign(entries[entries.length - 1], picture, { hue: fxHue(file) }, isAroundChat(file) && { middle: true }, isWide(file) && { wide: true });
  }

  console.log(`  ✓ canvasFx — ${entries.length} entries`);
  return entries;
}

// ── Gradients ──

function collectGradientFiles(dir, relDir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...collectGradientFiles(fullPath, rel));
    } else if (entry.name.endsWith('.json')) {
      results.push({ fullPath, relPath: rel, filename: entry.name });
    }
  }
  return results;
}

// The mode a gradient is made for: a light one behind Dark's white text is unreadable, and the
// other way round
function modeOf(data) {
  const colors = data.type === 'mesh' ? [data.meshBgColor, ...data.meshPoints.map((p) => p.color)] : data.stops.map((s) => s.color);
  const light = colors.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).map((c) => {
    const [r, g, b] = [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  });
  return light.reduce((sum, x) => sum + x, 0) > light.length * 0.4 ? 'light' : 'dark';
}

function buildGradients() {
  const baseDir = path.join(ROOT, 'gradients');
  if (!fs.existsSync(baseDir)) return [];

  const files = collectGradientFiles(baseDir, '');
  const entries = [];

  for (const { fullPath, relPath, filename } of files) {
    const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

    entries.push({
      name: data.name || titleCase(filename),
      file: filename,
      type: data.type || 'linear',
      animated: !!data.animation,
      mode: modeOf(data),
      stops: data.stops || [],
      // The rest of the fields the gallery needs to draw the gradient exactly
      // as the designer does (docs/assets/preview.js gradientLayers)
      angle: data.angle,
      intensity: data.intensity,
      speed: data.speed,
      radialShape: data.radialShape,
      radialSize: data.radialSize,
      motion: data.motion,
      range: data.range,
      reverse: data.reverse,
      radialPosX: data.radialPosX,
      radialPosY: data.radialPosY,
      meshPoints: data.type === 'mesh' ? data.meshPoints : undefined,
      meshBgColor: data.type === 'mesh' ? data.meshBgColor : undefined,
      dateAdded: getDateAdded(`gradients/${relPath}`),
      importUrl: `${RAW_BASE}/gradients/${relPath}`,
    });
  }

  console.log(`  ✓ gradients — ${entries.length} entries`);
  return entries;
}

// ── Bundles ──

function buildBundles() {
  const dir = path.join(ROOT, 'bundles');
  if (!fs.existsSync(dir)) return [];

  const BUNDLE_NAMES = {
    'everything.json': 'Everything',
    'canvas-fx-all.json': 'All Canvas FX',
    'themes-all.json': 'All Themes',
    'gradients-all.json': 'All Gradients',
    'gradients-animated.json': 'Animated Gradients',
    'gradients-still.json': 'Still Gradients',
  };

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  const entries = [];

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const meta = data._meta || {};

    entries.push({
      name: BUNDLE_NAMES[file] || titleCase(file),
      file,
      description: meta.description || '',
      dateAdded: getDateAdded(`bundles/${file}`),
      importUrl: `${RAW_BASE}/bundles/${file}`,
    });

    // Strip empty description
    if (!entries[entries.length - 1].description) {
      delete entries[entries.length - 1].description;
    }
  }

  console.log(`  ✓ bundles — ${entries.length} entries`);
  return entries;
}

// ── Build ──

const catalog = {
  repo: REPO_URL,
  rawBase: RAW_BASE,
  themeCategories: LISTS.map(([name]) => name),
  fxCategories: FX_LISTS.map(([name]) => name),
  themes: buildThemes(),
  canvasFx: buildCanvasFx(),
  gradients: buildGradients(),
  bundles: buildBundles(),
};

fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog, null, 2) + '\n');

const sizeKB = (fs.statSync(CATALOG_PATH).size / 1024).toFixed(1);
console.log(`\n  ✓ docs/catalog.json — ${sizeKB} KB`);
console.log('Done!');
