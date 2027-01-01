#!/usr/bin/env node

/**
 * Render the Cards' Pictures
 *
 * Photographs every theme in Dark and in Light on the website's mock Open
 * WebUI, for its card in the gallery: docs/cards/<theme>-<mode>-<hash>.webp.
 * The hash is of the mode's settings, so only a new or changed theme is
 * photographed, and a picture that nothing needs any more is deleted.
 *
 * Every Canvas FX script is photographed too, alone, as it plays on its card:
 * docs/cards/fx-<script>-<hash>-x<strength>.webp, with the hash of its code and
 * how much stronger than behind a chat it is drawn there.
 *
 * build-catalog.js lists the pictures it finds, so run this before it. A card
 * without one gets a sketch in its colors.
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
const { CARDS, cardsOf, fxCardOf, fxCardIn, fxHue, isAroundChat, isWide } = require('./card-pictures');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
// An animation alone is seen from closer, or its characters and particles would be dust on a card
const PAGE = { width: 1200, height: 750 }, FX_PAGE = { width: 800, height: 500 }, WIDE = { width: 1600, height: 1000 }, CARD = { width: 720, height: 450 };
const AT_ONCE = Number(process.env.CARDS_AT_ONCE) || 3;
const settle = (file) => isWide(file) ? 7000 : 3500;  // an animation needs a moment to fill the page, and a scene paints itself in steps
const FULL = 130, MOST = 6, MOMENTS = 3;  // how bright an animation is made, how many times at most, and how often it is looked at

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

// Runs in the page: one animation alone, with what it gets on its card
function play([source, scene]) {
  document.body.replaceChildren();
  document.documentElement.style.zoom = 1;
  document.body.style.cssText = 'margin:0;zoom:1;background:#0a0a0c';
  window.TDPEngine.mountEngineFrame(document.body, source, window.TDPEngine.cardScene(scene)).style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0';
}

// Runs in an empty page: how far a PNG is from the empty page, at its strongest and on average
async function measure(png) {
  const image = new Image();
  image.src = 'data:image/png;base64,' + png;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: 400, height: 250 }), c = canvas.getContext('2d');
  c.drawImage(image, 0, 0, 400, 250);
  const d = c.getImageData(0, 0, 400, 250).data, far = [];
  for (let i = 0; i < d.length; i += 4) far.push(Math.max(d[i] - 10, d[i + 1] - 10, d[i + 2] - 12, 0));
  const strong = far.slice().sort((a, b) => b - a)[Math.floor(far.length * 0.02)];
  return { strong, all: far.reduce((sum, x) => sum + x, 0) / far.length };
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
    const one = async ({ file, modeKey, mode, source, hue, middle, base, out }) => {
      const page = await context.newPage();
      try {
        await page.goto(site + '/studio/');
        await page.waitForFunction(() => window.TDPEngine && window.TDPSurfaces);
        if (source) {
          await page.setViewportSize(isWide(file) ? WIDE : FX_PAGE);
          const at = async (strength) => {
            await page.evaluate(play, [source, { hue, strength, middle }]);
            await page.waitForTimeout(settle(file));
          };
          await at(1);
          // Most scripts are quiet, for behind a chat: a card shows those stronger
          const { strong } = await lab.evaluate(measure, (await page.screenshot()).toString('base64'));
          const strength = Math.round(Math.min(MOST, Math.max(1, FULL / Math.max(strong, 1))) * 2) / 2;
          if (strength > 1) await at(strength);
          // Of a few moments, the one with the most to see
          let best = null;
          for (let i = 0; i < MOMENTS; i++) {
            if (i) await page.waitForTimeout(1500);
            const png = (await page.screenshot()).toString('base64'), { all } = await lab.evaluate(measure, png);
            if (!best || all > best.all) best = { png, all };
          }
          const name = base.replace('.webp', `-x${strength}.webp`);
          if (out !== name && fs.existsSync(out)) fs.unlinkSync(out);  // the one from before, drawn with another strength
          fs.writeFileSync(name, Buffer.from(await lab.evaluate(shrink, [best.png, CARD]), 'base64'));
          console.log(`  ✓ ${path.basename(name)}`);
          return;
        } else {
          if (isWide(file)) await page.setViewportSize(WIDE);
          await page.evaluate(show, [mode, modeKey]);
          await page.frameLocator('iframe').locator('#messages-container, #message-input-container').first().waitFor();
          // The list under the message box would cover the scene
          await page.frameLocator('iframe').locator('head').evaluate((head) => {
            const style = document.createElement('style');
            style.textContent = '[data-widgets] > :not([data-id="greeting"], [data-id="composer"]) { visibility: hidden; }';
            head.append(style);
          });
        }
        await page.waitForTimeout(settle(file));
        const png = await page.screenshot();
        fs.writeFileSync(out, Buffer.from(await lab.evaluate(shrink, [png.toString('base64'), CARD]), 'base64'));
        console.log(`  ✓ ${path.basename(out)}`);
      } catch (e) {
        failed.push(`${file}${modeKey ? ` (${modeKey})` : ''}: ${e.message.split('\n')[0]}`);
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
  const themes = fs.readdirSync(path.join(ROOT, 'themes')).filter((f) => f.endsWith('.json')).flatMap((file) => {
    const theme = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes', file), 'utf8'));
    return Object.entries(cardsOf(file, theme)).map(([modeKey, name]) => ({ file, modeKey, mode: theme[modeKey], out: path.join(CARDS, name) }));
  });
  const animations = fs.readdirSync(path.join(ROOT, 'canvas-fx')).filter((f) => f.endsWith('.js')).map((file) => {
    const source = fs.readFileSync(path.join(ROOT, 'canvas-fx', file), 'utf8');
    return { file, source, hue: fxHue(file), middle: isAroundChat(file), base: path.join(CARDS, fxCardOf(file, source)), out: path.join(CARDS, fxCardOf(file, source)) };
  });
  const wanted = [...themes, ...animations];
  // An animation's picture also says how much stronger it is drawn
  for (const job of animations) { const there = fxCardIn(fs.readdirSync(CARDS), path.basename(job.out)); if (there) job.out = path.join(CARDS, there.card); }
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
