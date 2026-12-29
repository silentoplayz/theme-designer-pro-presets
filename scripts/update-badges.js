#!/usr/bin/env node

/**
 * Update Badge Counts
 *
 * Counts all presets and updates the shields.io badge URLs in README.md and
 * the numbers on the website's Home page (docs/index.html, data-count).
 * Run automatically by CI after bundle generation.
 *
 * Usage:
 *   node scripts/update-badges.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const README = path.join(ROOT, 'README.md');
const HOME = path.join(ROOT, 'docs', 'index.html');

// ── Count presets ──

function countFiles(dir, ext) {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter(f => f.endsWith(ext)).length;
}

function countRecursive(dir, ext) {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(path.join(d, entry.name));
      else if (entry.name.endsWith(ext)) count++;
    }
  };
  walk(dir);
  return count;
}

const counts = {
  canvasFx: countFiles(path.join(ROOT, 'canvas-fx'), '.js'),
  themes: countFiles(path.join(ROOT, 'themes'), '.json'),
  gradients: countRecursive(path.join(ROOT, 'gradients'), '.json'),
};
counts.total = counts.canvasFx + counts.themes + counts.gradients;

console.log(`Counts: ${counts.canvasFx} Canvas FX, ${counts.themes} themes, ${counts.gradients} gradients`);

// ── Badge patterns ──

const badges = [
  {
    pattern: /!\[Canvas FX\]\(https:\/\/img\.shields\.io\/badge\/Canvas_FX-\d+_animations-blue\)/,
    replacement: `![Canvas FX](https://img.shields.io/badge/Canvas_FX-${counts.canvasFx}_animations-blue)`,
  },
  {
    pattern: /!\[Themes\]\(https:\/\/img\.shields\.io\/badge\/Themes-\d+_themes-green\)/,
    replacement: `![Themes](https://img.shields.io/badge/Themes-${counts.themes}_themes-green)`,
  },
  {
    pattern: /!\[Gradients\]\(https:\/\/img\.shields\.io\/badge\/Gradients-\d+_presets-orange\)/,
    replacement: `![Gradients](https://img.shields.io/badge/Gradients-${counts.gradients}_presets-orange)`,
  },
];

// ── Update README ──

let content = fs.readFileSync(README, 'utf8');
let updated = false;

for (const { pattern, replacement } of badges) {
  const before = content;
  content = content.replace(pattern, replacement);
  if (content !== before) updated = true;
}

if (updated) {
  fs.writeFileSync(README, content);
  console.log('✅ README badges updated');
} else {
  console.log('ℹ️  Badges already up to date');
}

// ── Update the Home page ──

const home = fs.readFileSync(HOME, 'utf8');
const counted = home.replace(/(data-count="(\w+)">)[^<]*/g, (all, before, name) => (name in counts ? before + counts[name] : all));

if (counted !== home) {
  fs.writeFileSync(HOME, counted);
  console.log('✅ Home page counts updated');
} else {
  console.log('ℹ️  Home page counts already up to date');
}
