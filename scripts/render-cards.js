#!/usr/bin/env node

/**
 * Render the Theme Cards' Pictures
 *
 * Photographs every theme in Dark and in Light on the website's mock Open
 * WebUI, for its card in the gallery: docs/cards/<theme>-<mode>-<hash>.webp.
 * The hash is of the mode's settings, so only a new or changed theme is
 * photographed, and a picture that no theme needs any more is deleted.
 * build-catalog.js lists the pictures it finds, so run this before it. A theme
 * without one gets the small sketch in its colors.
 *
 * Called by the Validate & Build Bundles workflow. Needs playwright-core and
 * an installed Chrome (GitHub's Ubuntu runners have one). The mock runs in a
 * sandboxed frame, and nothing outside this repository is loaded.
 *
 * Usage:
 *   node scripts/render-cards.js [--force] [--only=<part of a file name>]
 *
 * --force photographs all of them again, as after a change to the mock.
 * CARDS_GPU=1 in the environment lets Chrome use the graphics card.
 */

const fs = require('fs');
const http = require('http');
const path = require('path');
const { CARDS, cardsOf } = require('./card-pictures');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const PAGE = { width: 1200, height: 750 }, CARD = { width: 720, height: 450 };
const AT_ONCE = 3;
const SETTLE_MS = 3500;  // an animation needs a moment to fill the page

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
};

function serve() {
  const server = http.createServer((req, res) => {
    let file = path.join(DOCS, path.normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname)));
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(DOCS + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// Runs in the page: the mock Open WebUI alone, in one mode of the theme. One with a scene behind
// the page shows it on an empty start page, any other shows its colors on a chat and the sidebar
function show([mode, modeKey]) {
  const scene = Boolean((mode.canvasEnabled && mode.canvasScript) || mode.gradientEnabled);
  const E = window.TDPEngine;
  document.body.replaceChildren();
  document.documentElement.style.zoom = 1;
  document.body.style.cssText = 'margin:0;zoom:1';
  const stage = document.createElement('div');
  stage.style.cssText = 'position:fixed;inset:0;zoom:1';
  document.body.append(stage);
  const frame = E.mountMockFrame(stage, E.buildMockSrcdoc({
    modeKey, initialChat: scene ? 'new' : 'default', initialCollapsed: scene, initialState: null, transparent: false,
    vars: E.themeVars(mode, modeKey),
    customCSS: mode.customCssEnabled ? mode.customCSS || '' : '',
    canvasScript: mode.canvasEnabled && mode.canvasScript ? mode.canvasScript : null,
    gradient: mode.gradientEnabled ? E.gradientLayers(mode, modeKey === 'light') : null,
    surfaces: window.TDPSurfaces.css(mode, modeKey),
  }));
  frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;transform:none;opacity:1';
}

// Runs in an empty page: a PNG made smaller, as WebP
async function shrink([png, { width, height }]) {
  const image = new Image();
  image.src = 'data:image/png;base64,' + png;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width, height }), c = canvas.getContext('2d');
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/webp', 0.82).split(',')[1];
}

async function photograph(jobs) {
  const { chromium } = require('playwright-core');
  const server = await serve(), site = `http://127.0.0.1:${server.address().port}`;
  // Without the layers a desktop puts into every Vulkan program, which leave a headless Chrome without WebGL
  const env = { ...process.env, VK_LOADER_LAYERS_DISABLE: '~implicit~' };
  const browser = await chromium.launch({ channel: 'chrome', env, args: ['--enable-unsafe-swiftshader', ...(process.env.CARDS_GPU ? ['--use-angle=vulkan', '--enable-gpu'] : [])] });
  const failed = [];
  try {
    const context = await browser.newContext({ viewport: PAGE });
    await context.route((url) => url.protocol.startsWith('http') && url.origin !== site, (route) => route.abort());
    const lab = await context.newPage();
    const one = async ({ file, modeKey, mode, out }) => {
      const page = await context.newPage();
      try {
        await page.goto(site + '/studio/');
        await page.waitForFunction(() => window.TDPEngine && window.TDPSurfaces);
        await page.evaluate(show, [mode, modeKey]);
        await page.frameLocator('iframe').locator('#messages-container, #message-input-container').first().waitFor();
        // The list under the message box would cover the scene
        await page.frameLocator('iframe').locator('head').evaluate((head) => {
          const style = document.createElement('style');
          style.textContent = '.text-left:has(> * > #activity-heading) { visibility: hidden; }';
          head.append(style);
        });
        await page.waitForTimeout(SETTLE_MS);
        const png = await page.screenshot();
        fs.writeFileSync(out, Buffer.from(await lab.evaluate(shrink, [png.toString('base64'), CARD]), 'base64'));
        console.log(`  ✓ ${path.basename(out)}`);
      } catch (e) {
        failed.push(`${file} (${modeKey}): ${e.message.split('\n')[0]}`);
      } finally {
        await page.close();
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let job; (job = jobs.shift());) await one(job); }));
  } finally {
    await browser.close();
    server.close();
  }
  return failed;
}

(async () => {
  const force = process.argv.includes('--force'), only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
  fs.mkdirSync(CARDS, { recursive: true });
  const wanted = fs.readdirSync(path.join(ROOT, 'themes')).filter((f) => f.endsWith('.json')).flatMap((file) => {
    const theme = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes', file), 'utf8'));
    return Object.entries(cardsOf(file, theme)).map(([modeKey, name]) => ({ file, modeKey, mode: theme[modeKey], out: path.join(CARDS, name) }));
  });
  const names = new Set(wanted.map((job) => path.basename(job.out)));
  fs.readdirSync(CARDS).filter((f) => !names.has(f)).forEach((f) => fs.unlinkSync(path.join(CARDS, f)));

  const jobs = wanted.filter((job) => job.file.includes(only) && (force || !fs.existsSync(job.out)));
  if (!jobs.length) return console.log(`The pictures of all ${names.size} cards are there`);
  const count = jobs.length, failed = await photograph(jobs);
  console.log(`Wrote ${count - failed.length} of ${count} pictures`);
  // One that fails keeps its sketch, and the next run tries it again
  failed.forEach((line) => console.log(`::warning::No picture of ${line}`));
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
