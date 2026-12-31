#!/usr/bin/env node
/**
 * Takes the rules of Open WebUI's own stylesheet that the pages of the mock use
 * (docs/assets/mock/*.js) and writes them to docs/assets/mock/open-webui.js.
 *
 *   node scripts/mock-css.js http://127.0.0.1:3000 [Playwright's browser channel]
 *
 * The address is a running Open WebUI of its `:dev` image, since the message box,
 * calls and others follow it. A release lacks some of its rules. Nobody has to be
 * signed in there. Run it again after using a class for the first time, and read
 * what it says it finds no rule for any more: those need one in the page's own css.
 *
 * Those pages have Open WebUI's markup with its class names, so its rules make
 * them look like the original, and a theme's CSS reaches them as it does there:
 * the rules keep their cascade layers, which any rule of a theme wins over.
 * Each rule is limited to `.owui`, the mock's frame around such markup, through
 * :where(), which leaves its weight as it was. Only those of Accessibility Mode
 * (html.high-contrast) are not: they are for menus outside of it, too.
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'docs', 'assets', 'mock');
const OUT = path.join(DIR, 'open-webui.js');
const [BASE, channel = 'chrome'] = process.argv.slice(2);
if (!/^https?:/.test(BASE || '')) {
  console.error('Usage: node scripts/mock-css.js http://address-of-an-open-webui [browser channel]');
  process.exit(2);
}

// Everything in the sources that could be a class. Some have signs in them that
// end a class elsewhere, as data-[state=checked]:start-0, so both splits count
const words = new Set();
for (const file of fs.readdirSync(DIR).filter((name) => name.endsWith('.js') && ![path.basename(OUT), 'inter.js', 'contents.js'].includes(name))) {
  const source = fs.readFileSync(path.join(DIR, file), 'utf8');
  for (const end of [/[\s"'`<>=\\]+/, /[\s"'`]+/]) for (const word of source.split(end)) words.add(word);
}

// Runs in the page: the browser has parsed the stylesheet already
function collect(used) {
  const isUsed = new Set(used), vars = new Set(), seen = new Set(), out = [], tokens = {}, properties = {};
  const classesOf = (selector) => (selector.match(/\.(?:\\.|[\w-]|[^\x00-\x7f])+/g) || []).map((c) => c.slice(1).replace(/\\([0-9a-f]{1,6}) ?|\\(.)/gi, (all, hex, char) => (hex && !char ? String.fromCodePoint(parseInt(hex, 16)) : char)));
  const parts = (list) => {
    const found = [''];
    let depth = 0;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c === '\\') { found[found.length - 1] += c + list[++i]; continue; }
      if (c === '(' || c === '[') depth++;
      if (c === ')' || c === ']') depth--;
      if (c === ',' && !depth) found.push(''); else found[found.length - 1] += c;
    }
    return found.map((s) => s.trim());
  };
  const STATES = new Set(['dark', 'light', 'group', 'peer']);
  const note = (text) => { for (const m of text.matchAll(/var\((--[\w-]+)/g)) vars.add(m[1]); };
  // Accessibility Mode's rules start at <html>: `html.high-contrast.dark :is(.a, .b) c`. Of a list
  // in them only what is in use stays, and '' is a rule for nothing in here
  function contrast(selector) {
    if (!/^html[^\s]*high-contrast/.test(selector)) return '';
    const inUse = (s) => classesOf(s.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')).every((c) => isUsed.has(c) || STATES.has(c) || c === 'high-contrast');
    const all = parts(selector.replace(/^(html[^\s]*) /, '$1,')), below = all[1];
    const from = below.search(/:is\(/);
    if (from < 0) return inUse(below) && !/#(?!sidebar)/.test(below) ? selector : '';
    let to = from + 4;
    for (let depth = 1; depth; to++) if (below[to] === '\\') to++; else depth += below[to] === '(' ? 1 : below[to] === ')' ? -1 : 0;
    const list = parts(below.slice(from + 4, to - 1)).filter(inUse);
    return list.length && inUse(below.slice(0, from) + below.slice(to)) ? `${all[0]} ${below.slice(0, from)}:is(${list.join(', ')})${below.slice(to)}` : '';
  }
  function keep(rule) {
    const high = parts(rule.selectorText).map(contrast).filter(Boolean);
    const kept = parts(rule.selectorText).filter((s) => {
      if (/^(html|body|:root|:host|::backdrop|\.app(?![\w-]))/.test(s) || s.includes('::-webkit-scrollbar')) return false;
      const classes = classesOf(s);
      // Without a class it is one for plain elements, or a library's: toasts, editors, the splash screen
      if (!classes.length) return !/#|\[data-|\[dir=/.test(s);
      return classes.every((c) => isUsed.has(c) || STATES.has(c));
    });
    if (!kept.length && !high.length) return '';
    const inner = [...rule.cssRules || []].map(text).join('');
    const own = rule.style.cssText;
    if (!own && !inner) return '';
    note(own);
    return [...kept.map((s) => (s === '&' || s.includes('&') ? s : `:where(.owui) ${s}`)), ...high].join(',') + `{${own}${inner}}`;
  }
  // A rule inside another one, as `&:hover`, belongs to it
  function nested(rule) {
    note(rule.cssText);
    return rule.cssText;
  }
  function text(rule) {
    if (rule instanceof CSSStyleRule) return rule.parentRule instanceof CSSStyleRule ? nested(rule) : keep(rule);
    if (rule instanceof CSSPropertyRule) { properties[rule.name] = rule.cssText; return ''; }
    if (rule instanceof CSSKeyframesRule) { tokens['@' + rule.name] = rule.cssText; return ''; }
    if (rule instanceof CSSLayerBlockRule) {
      const inside = [...rule.cssRules].map(text).join('');
      return inside && `@layer ${rule.name}{${inside}}`;
    }
    if (window.CSSNestedDeclarations && rule instanceof CSSNestedDeclarations) { note(rule.cssText); return rule.cssText; }
    if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule || rule instanceof CSSContainerRule) {
      const inside = [...rule.cssRules].map(text).join('');
      return inside && `${rule.cssText.slice(0, rule.cssText.indexOf('{')).trim()}{${inside}}`;
    }
    return '';
  }
  // Which layer wins is decided by the order they are first named in
  const layers = [];
  const all = [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules]; } catch (e) { return []; } });
  const roots = [];
  const walkRoots = (rule) => {
    if (rule instanceof CSSStyleRule && /(^|,\s*)(:root|:host)/.test(rule.selectorText)) roots.push(rule.style);
    else if (rule.cssRules && !(rule instanceof CSSStyleRule)) [...rule.cssRules].forEach(walkRoots);
  };
  all.forEach(walkRoots);
  for (const rule of all) {
    if (rule instanceof CSSLayerStatementRule) layers.push(...rule.nameList);
    else if (rule instanceof CSSLayerBlockRule) layers.push(rule.name);
  }
  for (const rule of all) { const css = text(rule); if (css && !seen.has(css)) { seen.add(css); out.push(css); } }
  // The design's own values that these rules ask for. The colors are the mock's
  const values = {};
  for (let grew = true; grew;) {
    grew = false;
    for (const name of [...vars]) {
      if (name in values || /^--(color-(base|gray)|app-base|tw-)/.test(name)) continue;
      const value = roots.map((style) => style.getPropertyValue(name).trim()).filter(Boolean).pop();
      if (!value) continue;
      values[name] = value;
      note(value);
      grew = true;
    }
  }
  const css = out.join('\n');
  const animations = Object.entries(tokens).filter(([name]) => new RegExp(`\\b${name.slice(1)}\\b`).test(css + JSON.stringify(values))).map(([, t]) => t);
  const typed = Object.entries(properties).filter(([name]) => css.includes(name)).map(([, t]) => t);
  const known = new Set(all.flatMap(function names(rule) { return rule.selectorText ? classesOf(rule.selectorText) : rule.cssRules ? [...rule.cssRules].flatMap(names) : []; }));
  return { css: [`@layer ${[...new Set(layers)].join(',')};`, ...typed, ...animations, `:where(.owui){${Object.entries(values).map(([k, v]) => `${k}:${v}`).join(';')}}`, css].join('\n'), rules: out.length, classes: used.filter((w) => known.has(w)).length };
}

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/auth', BASE).href, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const version = await page.evaluate(() => fetch('/api/version').then((r) => r.json()).then((d) => d.version || 'dev'));
    const { css, rules, classes } = await page.evaluate(collect, [...words]);
    // A newer Open WebUI may have done away with classes that the mock still has
    const had = fs.existsSync(OUT) ? JSON.parse(/unshift\(([\s\S]*)\);\s*$/.exec(fs.readFileSync(OUT, 'utf8'))[1]) : '';
    const has = (all, name) => new RegExp(`\\.${name.replace(/[^\w-]/g, '\\\\\\$&')}(?![\\w\\\\-])`).test(all);
    const lost = [...words].filter((name) => name.length > 2 && has(had, name) && !has(css, name));
    if (lost.length) console.warn(`Open WebUI has no rule any more for: ${lost.join('  ')}`);
    const text = `// Made by scripts/mock-css.js from the stylesheet of Open WebUI ${version}. Don't edit.\n// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt\nwindow.TDPMock.css.unshift(${JSON.stringify(css).replace(/<\//g, '<\\/')});\n`;
    fs.writeFileSync(OUT + '.new', text);
    fs.renameSync(OUT + '.new', OUT);
    console.log(`${rules} rules for ${classes} classes of Open WebUI ${version}, ${Math.round(text.length / 1024)} KB`);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error.message); process.exit(1); });
