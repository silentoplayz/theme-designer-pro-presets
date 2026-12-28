#!/usr/bin/env node

/**
 * Stamp the Website's Scripts and Styles
 *
 * Adds a short hash of each file's content to its address in the website's
 * pages (assets/ui.js?v=1a2b3c4d). GitHub Pages lets a browser keep every file
 * for ten minutes, each on its own, so right after an update a page could run
 * with a new script beside an old one. An address that changes with the file
 * rules that out.
 *
 * Run by the deployment on its own copy. The pages in the repository stay
 * without stamps.
 *
 * Usage:
 *   node scripts/stamp-site.js <folder of the website>
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const site = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(site, 'index.html'))) {
  console.error('Usage: node scripts/stamp-site.js <folder of the website>');
  process.exit(1);
}

const pages = fs.readdirSync(site, { recursive: true }).map(String).filter((file) => file.endsWith('.html')).sort();
let stamped = 0;

for (const page of pages) {
  const file = path.join(site, page);
  const html = fs.readFileSync(file, 'utf8').replace(
    /(<(?:script|link)\b[^>]*?\b(?:src|href)=")((?:\.\.\/)*assets\/[^"?#]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"/g,
    (_, before, address) => {
      const content = fs.readFileSync(path.resolve(path.dirname(file), address));  // a missing file stops the deployment
      stamped++;
      return `${before}${address}?v=${crypto.createHash('sha256').update(content).digest('hex').slice(0, 8)}"`;
    });
  fs.writeFileSync(file, html);
}

console.log(`Stamped ${stamped} addresses in ${pages.length} pages`);
if (!stamped) process.exit(1);
