#!/usr/bin/env node

/**
 * Process Theme Submission
 *
 * Parses a GitHub Issue body (from the theme-submission template),
 * extracts and validates the theme JSON, generates a clean filename,
 * adds repository metadata (updateUrl) and what the form says (version,
 * targetVersion, repositoryUrl), and writes the
 * theme file to themes/.
 *
 * Called by the theme-submission GitHub Actions workflow.
 *
 * Environment variables:
 *   ISSUE_BODY   — the raw issue body markdown
 *   ISSUE_NUMBER — the issue number (for PR references)
 *   ISSUE_AUTHOR — the GitHub username who opened the issue
 *
 * Outputs (written to $GITHUB_OUTPUT):
 *   result       — 'success' or 'failure'
 *   filename     — the generated filename (on success)
 *   theme_name   — the theme display name (on success)
 *   errors       — newline-separated error messages (on failure)
 *   warnings     — newline-separated warning messages (on success)
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { MODES, REPO_THEMES, checkTheme } = require('./checks');

const THEMES_DIR = path.join(__dirname, '..', 'themes');

// ── Parse issue body ──

function parseIssueBody(body) {
  const sections = {};
  const lines = body.split('\n');
  let currentKey = null;
  let currentLines = [];

  for (const line of lines) {
    const headerMatch = line.match(/^### (.+)$/);
    if (headerMatch) {
      if (currentKey) {
        sections[currentKey] = currentLines.join('\n').trim();
      }
      currentKey = headerMatch[1].trim();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  if (currentKey) {
    sections[currentKey] = currentLines.join('\n').trim();
  }
  return sections;
}

function extractJSON(raw) {
  // Strip markdown code fences if present
  let json = raw;

  // Handle ```json ... ``` blocks
  const fenceMatch = json.match(/```(?:json)?\s*\n([\s\S]*?)\n\s*```/);
  if (fenceMatch) {
    json = fenceMatch[1];
  }

  // Try parsing
  return JSON.parse(json);
}

function sanitizeFilename(name) {
  return name
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/\/\//g, ' ')                             // // → space
    .replace(/[^a-zA-Z0-9\s]/g, ' ')                  // non-alnum → space
    .trim()
    .replace(/\s+/g, '_')                              // spaces → underscores
    .toLowerCase()
    .slice(0, 60);
}

// ── The theme a submission makes ──

const EXPORT_ONE = "In Theme Designer Pro's **Themes** tab, press **↓** (Export theme) on your theme's card, and paste that file.";

// What makes this JSON something other than one whole theme, or null
function otherThanATheme(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return `The JSON isn't a theme. ${EXPORT_ONE}`;
  if (Array.isArray(data.themes) || Object.keys(data).some((key) => /^is\w+Backup$/.test(key))) {
    return `The JSON is a backup of a gallery, not one theme. ${EXPORT_ONE}`;
  }
  const missing = ['dark', 'light'].filter((mode) => !data[mode] || typeof data[mode] !== 'object');
  if (missing.length) return `Missing ${missing.map((mode) => `\`${mode}\``).join(' and ')}: a theme needs both a Dark and a Light mode`;
  return null;
}

// Several modes mostly hold the same script and CSS, so what is wrong with
// them is said once, with the modes it is about
function findings() {
  const modesOf = new Map();
  return {
    add: (what, mode) => { modesOf.set(what, [...(modesOf.get(what) || []), ...(mode ? [mode] : [])]); },
    get list() { return [...modesOf].map(([what, modes]) => modes.length ? `${what} (${modes.join(', ')})` : what); },
  };
}

/**
 * The file for an issue's theme, held to the same rules as every theme in the
 * repository. `published` has the gallery's themes by their files.
 * Returns { errors } or { errors: [], warnings, filename, data, modes }.
 */
function prepare({ body, author = '', number = '', published }) {
  const sections = parseIssueBody(body);
  const refuse = (...errors) => ({ errors });

  let data;
  try {
    data = extractJSON(sections['Theme JSON'] || '');
  } catch (e) {
    return refuse(`Invalid JSON: ${e.message}`);
  }
  const other = otherThanATheme(data);
  if (other) return refuse(other);

  const name = sections['Theme Name'] || data.name;
  if (typeof name !== 'string' || !name.trim()) return refuse('Missing or invalid `name` field');

  // A name without a letter from a to z or a digit makes no file name of its own
  const filename = (sanitizeFilename(name) || `theme_${number || 'new'}`) + '.json';
  // GitHub's words for a field that was left empty
  const given = (label) => { const text = sections[label] || ''; return text === '_No response_' ? '' : text; };
  Object.assign(data, {
    name: name.trim(),
    version: given('Theme Version') || data.version || '1.0.0',
    author: sections['Author Credit'] || author,
    description: sections['Description'] || data.description || '',
    updateUrl: REPO_THEMES + filename,
  });
  for (const [field, label] of [['targetVersion', 'Target Open WebUI Version'], ['repositoryUrl', 'Repository URL']]) {
    if (given(label)) data[field] = given(label);
  }
  if (data.repositoryUrl && !/^https?:\/\/[^\s/]+\S*$/.test(data.repositoryUrl)) return refuse('The Repository URL has to be a web address that starts with https://, or empty');

  const errors = findings(), warnings = findings();
  const names = new Map([...published].map(([file, theme]) => [String(theme.name || '').trim().toLowerCase(), file]));
  const taken = names.get(data.name.toLowerCase()) || (published.has(filename) ? filename : null);
  if (taken) {
    errors.add(`The gallery already has a theme named "${published.get(taken).name}" (\`themes/${taken}\`). Please choose a different name or note that this is an update.`);
  }
  checkTheme(filename, data, new Map(), { fail: errors.add, warn: warnings.add });
  if (errors.list.length) return refuse(...errors.list);
  return { errors: [], warnings: warnings.list, filename, data, modes: MODES.filter((mode) => data[mode]) };
}

function publishedThemes() {
  const files = fs.readdirSync(THEMES_DIR).filter((file) => file.endsWith('.json'));
  return new Map(files.map((file) => [file, JSON.parse(fs.readFileSync(path.join(THEMES_DIR, file), 'utf8'))]));
}

// ── Main ──

function main() {
  const body = process.env.ISSUE_BODY;
  const issueNumber = process.env.ISSUE_NUMBER;
  const issueAuthor = process.env.ISSUE_AUTHOR;
  const outputFile = process.env.GITHUB_OUTPUT;

  if (!body) {
    console.error('ISSUE_BODY environment variable is not set');
    process.exit(1);
  }

  function setOutput(key, value) {
    if (outputFile) {
      // Handle multiline values with delimiter. It's random, so a value
      // can't end itself early and write outputs of its own
      const delimiter = `EOF_${crypto.randomBytes(16).toString('hex')}`;
      fs.appendFileSync(outputFile, `${key}<<${delimiter}\n${value}\n${delimiter}\n`);
    }
  }

  console.log('Processing theme submission...\n');

  const { errors, warnings, filename, data, modes } = prepare({ body, author: issueAuthor, number: issueNumber, published: publishedThemes() });
  if (errors.length > 0) {
    console.error('❌ Validation failed:\n');
    errors.forEach(e => console.error(`  • ${e}`));
    setOutput('result', 'failure');
    setOutput('errors', errors.join('\n'));
    process.exit(0); // Exit cleanly so the workflow can comment
  }
  console.log(`Theme Name: ${data.name}`);
  console.log(`Author: ${data.author}`);
  console.log(`Description: ${data.description.slice(0, 80)}${data.description.length > 80 ? '...' : ''}`);

  // Write the file
  const filepath = path.join(THEMES_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2) + '\n');
  const sizeKB = (fs.statSync(filepath).size / 1024).toFixed(1);

  console.log(`\n✅ Theme written: themes/${filename} (${sizeKB} KB)`);
  console.log(`   Modes: ${modes.join(', ')}`);
  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    warnings.forEach(w => console.log(`   • ${w}`));
  }

  // Set outputs
  setOutput('result', 'success');
  setOutput('filename', filename);
  setOutput('theme_name', data.name);
  setOutput('modes', modes.join(', '));
  setOutput('size', sizeKB);
  if (warnings.length > 0) {
    setOutput('warnings', warnings.join('\n'));
  }
}

if (require.main === module) main();
module.exports = { prepare };
