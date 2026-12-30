#!/usr/bin/env node

/**
 * Build Theme Update Manifest
 *
 * Scans themes/*.json and generates a centralized manifest.json
 * listing every theme with its version, author, and update URL, and the
 * version of the event function, which its designer compares with its own.
 *
 * Usage:
 *   node scripts/build-manifest.js
 */

const crypto = require('crypto');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const THEMES_DIR = path.join(ROOT, 'themes');
const MANIFEST_PATH = path.join(ROOT, 'manifest.json');

const BASE_URL = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main';
const MANIFEST_URL = `${BASE_URL}/manifest.json`;

// ── The event function ──
// Fixes can come out under the same version number, so the file itself counts
// too: `code` is the start of its SHA-256, and `earlier` those of the files that
// were published under this number before. The function takes its own in the same
// way (code_here in the file), and one it doesn't know is somebody's edited copy.

const FUNCTION = 'event-function/theme_designer_pro_event.py';

const codeOf = (text) => crypto.createHash('sha256').update(text.replace(/\r\n?/g, '\n').trim()).digest('hex').slice(0, 16);
const versionOf = (text) => /^version: *(\S+)/m.exec(text)?.[1];

function functionNow(root = ROOT, before = null) {
  const text = fs.readFileSync(path.join(root, FUNCTION), 'utf8');
  const code = codeOf(text), version = versionOf(text);
  if (before?.code === code && before.version === version) return before;
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  const earlier = new Set(before?.version === version ? [...before.earlier, before.code] : []);
  let date = new Date().toISOString().slice(0, 10);
  try {
    const commits = git('log', '--format=%H %cs', '--', FUNCTION).trim().split('\n').filter(Boolean).map((line) => line.split(' '));
    for (const [commit, day] of commits) {
      const old = git('show', `${commit}:${FUNCTION}`);
      if (versionOf(old) !== version) break;
      if (codeOf(old) === code) date = day;
      else earlier.add(codeOf(old));
    }
  } catch (e) {
    // Without git, what the last manifest says is all there is
  }
  earlier.delete(code);
  return { version, date, code, earlier: [...earlier].sort() };
}

if (require.main !== module) {
  module.exports = { codeOf, functionNow };
  return;
}

console.log('Building theme manifest...');

if (!fs.existsSync(THEMES_DIR)) {
  console.log('  ⏭  No themes/ directory found, skipping manifest');
  process.exit(0);
}

const themeFiles = fs.readdirSync(THEMES_DIR)
  .filter(f => f.endsWith('.json'))
  .sort();

const themes = {};
let noVersion = 0;

for (const file of themeFiles) {
  const data = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, file), 'utf8'));
  const stem = path.basename(file, '.json');

  if (!data.version) noVersion++;

  themes[stem] = {
    name: data.name || stem,
    version: data.version || '0.0.0',
    author: data.author || '',
    description: data.description || '',
    updateUrl: `${BASE_URL}/themes/${file}`,
    file: `themes/${file}`
  };

  // Strip empty optional fields for cleaner output
  if (!themes[stem].author) delete themes[stem].author;
  if (!themes[stem].description) delete themes[stem].description;
}

// Keep the previous timestamp when nothing changed, so a build with
// nothing new doesn't commit a manifest that differs only in its date
let generated = new Date().toISOString(), previous = {};
try {
  previous = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
} catch (e) {
  // No manifest yet, or an unreadable one: write a fresh timestamp
}
const eventFunction = functionNow(ROOT, previous.function);
const same = (key, now) => JSON.stringify(previous[key]) === JSON.stringify(now);
if (previous.generated && same('themes', themes) && same('function', eventFunction)) generated = previous.generated;

const manifest = {
  manifestVersion: '1.0',
  generated,
  manifestUrl: MANIFEST_URL,
  function: eventFunction,
  themes
};

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n');

console.log(`  ✓ manifest.json — ${themeFiles.length} themes`);
if (noVersion > 0) {
  console.log(`  ⚠ ${noVersion} theme(s) missing version field (defaulting to 0.0.0)`);
}
console.log('Done!');
