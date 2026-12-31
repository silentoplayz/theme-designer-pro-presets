/* Theme Designer Pro site: the documentation pages.
   Each page is a Markdown file in the repository, read from main when it
   opens, so the docs here always match the repository. Links between the
   files open here; links to anything else in the repository open GitHub. */
(function () {
  'use strict';

  const RAW = 'https://raw.githubusercontent.com/silentoplayz/theme-designer-pro-presets/main/';
  const REPO = 'https://github.com/silentoplayz/theme-designer-pro-presets';

  // The pages, in the sidebar's order: [key, file, title, one-line summary]
  const PAGES = [
    ['start', 'docs/docs/start.md', 'Start here', 'From the install to your first theme'],
    ['function', 'event-function/README.md', 'Event function', 'Install, use and configure Theme Designer Pro'],
    ['changelog', 'event-function/CHANGELOG.md', 'Release notes', 'What changed in each version'],
    ['theme-format', 'schemas/theme-format.md', 'Theme format', 'Every field of a theme file'],
    ['canvas-fx', 'canvas-fx/README.md', 'Canvas FX scripts', 'Write an animated background'],
    ['launcher', 'launcher/README.md', 'Launcher Tool', 'Make a theme or open the designer from a chat'],
    ['contributing', 'CONTRIBUTING.md', 'Make a preset', 'Share a theme, script or gradient'],
  ];
  const BY_FILE = Object.fromEntries(PAGES.map((p) => [p[1], p[0]]));
  // Sections that are release notes fold into one group in the contents
  const RELEASE = /^(what['’]s new in|unreleased)\b/i;

  const $ = (id) => document.getElementById(id);
  const content = $('doc-content');
  const toc = $('docs-toc');
  const pagesNav = $('docs-pages');
  const search = $('docs-filter');
  const results = $('docs-results');
  const meta = $('docs-meta');
  const side = document.querySelector('.docs-side');
  const cache = {};
  let current = null;
  let spy = null;

  // GitHub's heading ids: lower case, punctuation and emoji dropped, spaces
  // to hyphens, and repeats numbered
  function slugger() {
    const seen = {};
    return (text) => {
      let base = text.toLowerCase().trim()
        .replace(/[ -⁯⸀-⹿\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~’]/g, '')
        .replace(/[\p{Extended_Pictographic}️‍]/gu, '')
        .trim()
        .replace(/\s/g, '-');
      let slug = base, n = seen[base] || 0;
      if (n) slug = base + '-' + n;
      seen[base] = n + 1;
      return slug;
    };
  }

  function plain(text) {
    return text.replace(/[\p{Extended_Pictographic}️‍]/gu, '').replace(/\s+/g, ' ').trim();
  }

  // A link in a file, resolved against that file's folder
  function resolve(file, href) {
    const parts = file.split('/').slice(0, -1);
    href.split('/').forEach((seg) => {
      if (seg === '..') parts.pop();
      else if (seg && seg !== '.') parts.push(seg);
    });
    return parts.join('/');
  }

  function rewriteLinks(root, file) {
    root.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (/^(https?:|mailto:)/.test(href)) {
        if (!href.startsWith(location.origin)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        return;
      }
      if (href.startsWith('#')) { a.setAttribute('href', '#' + current + '/' + href.slice(1)); return; }
      const [pathPart, hash] = href.split('#');
      let path = resolve(file, pathPart);
      const asReadme = path.replace(/\/?$/, '/README.md').replace(/^\//, '');
      const key = BY_FILE[path] || BY_FILE[asReadme];
      if (key) { a.setAttribute('href', '#' + key + (hash ? '/' + hash : '')); return; }
      const isDir = pathPart.endsWith('/');
      a.href = REPO + (isDir ? '/tree/main/' : '/blob/main/') + path + (hash ? '#' + hash : '');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
    root.querySelectorAll('img[src]').forEach((img) => {
      const src = img.getAttribute('src');
      // A badge is drawn here instead of by shields.io: label-message-color, with -- for a hyphen and _ for a space
      const badge = /^https:\/\/img\.shields\.io\/badge\/([^?#]+)/.exec(src);
      if (badge) {
        const say = decodeURIComponent(badge[1]).replace(/--/g, '\0').split('-').slice(0, -1).map((part) => part.replace(/_/g, ' ').replace(/\0/g, '-'));
        const span = Object.assign(document.createElement('span'), { className: 'doc-badge' });
        say.forEach((part) => span.append(Object.assign(document.createElement('span'), { textContent: part })));
        img.replaceWith(span);
        return;
      }
      if (!/^(https?:|data:)/.test(src)) img.src = RAW + resolve(file, src);
      img.loading = 'lazy';
    });
  }

  // GitHub's alerts: a quote that opens with [!NOTE], [!TIP], [!IMPORTANT],
  // [!WARNING] or [!CAUTION]
  function alerts(root) {
    root.querySelectorAll('blockquote').forEach((q) => {
      const p = q.querySelector('p');
      const m = p && p.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<br>)?/i);
      if (!m) return;
      const kind = m[1].toLowerCase();
      p.innerHTML = p.innerHTML.slice(m[0].length);
      if (!p.textContent.trim()) p.remove();
      q.classList.add('doc-alert', 'doc-alert-' + kind);
      q.insertAdjacentHTML('afterbegin', '<div class="doc-alert-title">' + kind[0].toUpperCase() + kind.slice(1) + '</div>');
    });
  }

  // ---- Diagrams ----

  // GitHub draws the files' mermaid blocks, so this does too. The library is
  // large: it loads once a diagram is near the screen. Until then, and if it
  // doesn't load, a diagram stays as its text.
  const MERMAID = '../assets/vendor/mermaid.js';
  let mermaidLoading = null, drawn = 0;

  // The site's colors as the library reads them, which knows no oklch()
  function siteColor(name) {
    const probe = content.appendChild(document.createElement('i'));
    probe.style.color = 'var(' + name + ')';
    const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), brush = canvas.getContext('2d');
    brush.fillStyle = getComputedStyle(probe).color;
    brush.fillRect(0, 0, 1, 1);
    probe.remove();
    return '#' + [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  function loadMermaid() {
    if (mermaidLoading) return mermaidLoading;
    mermaidLoading = new Promise((loaded, failed) => {
      const script = Object.assign(document.createElement('script'), { src: MERMAID, onload: loaded });
      script.onerror = () => { script.remove(); mermaidLoading = null; failed(new Error('mermaid didn\'t load')); };
      document.head.append(script);
    }).then(() => {
      window.mermaid.initialize({
        startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: 'base',
        fontFamily: getComputedStyle(document.body).fontFamily, flowchart: { subGraphTitleMargin: { top: 6, bottom: 18 } },
        themeVariables: {
          darkMode: true, background: siteColor('--bg-2'), primaryColor: siteColor('--surface-2'), primaryTextColor: siteColor('--text-2'), primaryBorderColor: siteColor('--accent-strong'),
          lineColor: siteColor('--muted'), clusterBkg: siteColor('--surface'), clusterBorder: siteColor('--line-2'), titleColor: siteColor('--text'), edgeLabelBackground: siteColor('--bg-2'),
        },
      });
      return window.mermaid;
    });
    return mermaidLoading;
  }

  async function drawDiagram(block) {
    try {
      const mermaid = await loadMermaid(), { svg } = await mermaid.render('doc-diagram-' + ++drawn, block.textContent);
      const box = document.createElement('div');
      box.className = 'doc-diagram';
      box.innerHTML = svg;
      // On a phone it scrolls sideways rather than shrink until nobody can read it
      const drawing = box.querySelector('svg');
      drawing.style.minWidth = Math.min(640, parseFloat(drawing.style.maxWidth) || 0) + 'px';
      block.replaceWith(box);
      widths.observe(box);
    } catch (e) {
      console.warn('A diagram stays as text:', e);
    }
  }

  const nearDiagrams = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach((e) => {
    nearDiagrams.unobserve(e.target);
    drawDiagram(e.target);
  }), { rootMargin: '800px' });

  // A box that is wider than the page scrolls, and the arrow keys need it to take the focus for that
  const widths = new ResizeObserver((entries) => entries.forEach(({ target: box }) => {
    if (box.scrollWidth > box.clientWidth) {
      box.tabIndex = 0;
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', box.matches('pre') ? 'Code' : box.matches('.doc-diagram') ? 'Diagram' : 'Table');
    } else ['tabindex', 'role', 'aria-label'].forEach((name) => box.removeAttribute(name));
  }));

  function render(md, file) {
    const html = DOMPurify.sanitize(marked.parse(md, { gfm: true }), { ADD_ATTR: ['target'] });
    // In a template nothing loads yet, so what is replaced there is never asked for
    const text = Object.assign(document.createElement('template'), { innerHTML: html }).content;
    alerts(text);
    rewriteLinks(text, file);
    content.replaceChildren(text);
    nearDiagrams.disconnect();
    content.querySelectorAll('pre > code.language-mermaid').forEach((code) => nearDiagrams.observe(code.parentElement));
    const slug = slugger();
    let level = 1;
    content.querySelectorAll('h1, h2, h3, h4').forEach((h) => {
      h.id = slug(h.textContent);
      // The files' headings open with an emoji, which GitHub's pages are used to and this one isn't
      if (h.firstChild && h.firstChild.nodeType === 3) h.firstChild.data = h.firstChild.data.replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '');
      h.tabIndex = -1;  // a link of the contents takes the keyboard along
      // A file can skip a level
      const own = Number(h.tagName[1]);
      if (own > level + 1) h.setAttribute('aria-level', level + 1);
      level = Math.min(own, level + 1);
      const a = document.createElement('a');
      a.className = 'heading-link';
      a.href = '#' + current + '/' + h.id;
      a.setAttribute('aria-label', 'Link to this section');
      a.textContent = '#';
      h.append(a);
    });
    content.querySelectorAll('li > input[type="checkbox"], li > p > input[type="checkbox"]').forEach((box) => box.setAttribute('aria-label', box.checked ? 'Done' : 'To do'));
    content.querySelectorAll('th').forEach((th) => { if (!th.textContent.trim()) th.replaceWith(document.createElement('td')); });
    content.querySelectorAll('table').forEach((t) => {
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      t.before(wrap);
      wrap.append(t);
    });
    widths.disconnect();
    content.querySelectorAll('.table-wrap, pre').forEach((box) => widths.observe(box));
  }

  function buildToc() {
    const heads = [...content.querySelectorAll('h2, h3')];
    let html = '', inRelease = false, releaseCount = 0;
    heads.forEach((h) => {
      const label = plain(h.textContent.replace(/#$/, ''));
      const isRelease = h.tagName === 'H2' && RELEASE.test(label);
      if (isRelease && !inRelease) {
        inRelease = true;
        html += '<details class="toc-group"><summary>Release notes<span class="toc-count"></span></summary>';
      } else if (!isRelease && h.tagName === 'H2' && inRelease) {
        inRelease = false;
        html += '</details>';
      }
      if (isRelease) releaseCount++;
      if (inRelease && h.tagName === 'H3') return;
      html += '<a class="toc-link ' + h.tagName.toLowerCase() + '" href="#' + current + '/' + h.id + '" data-id="' + h.id + '">' +
        label.replace(/^what['’]s new in /i, '').replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</a>';
    });
    if (inRelease) html += '</details>';
    toc.innerHTML = html || '<p class="toc-empty">No sections</p>';
    const count = toc.querySelector('.toc-count');
    if (count) count.textContent = releaseCount;
    watchSections(heads);
  }

  // ---- Search, through all pages ----

  const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  async function load(file) {
    if (!cache[file]) {
      const res = await fetch(RAW + file, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      cache[file] = await res.text();
    }
    return cache[file];
  }

  // A page's sections, from each heading to the next, as plain text
  function sectionsOf([key, file, title]) {
    const holder = Object.assign(document.createElement('template'), { innerHTML: DOMPurify.sanitize(marked.parse(cache[file], { gfm: true })) }).content;
    holder.querySelectorAll('code.language-mermaid').forEach((diagram) => diagram.parentElement.remove());
    const slug = slugger(), sections = [];
    [...holder.children].forEach((el) => {
      if (/^H[1-4]$/.test(el.tagName)) sections.push({ key, page: title, id: slug(el.textContent), head: plain(el.textContent), text: '' });
      else if (sections.length) sections[sections.length - 1].text += ' ' + [...el.querySelectorAll('li, td, th, p')].reduce((all, part) => (part.querySelector('li, td, th, p') ? all : all + ' ' + part.textContent), '') + (el.querySelector('li, td, th, p') ? '' : el.textContent);
    });
    return sections.map((s) => ({ ...s, text: s.text.replace(/\[!\w+\]|\s+/g, ' ').replace(/ {2,}/g, ' ').trim() }));
  }

  let index = null;
  function indexAll() {
    index = index || Promise.all(PAGES.map((page) => load(page[1]).then(() => sectionsOf(page), () => []))).then((all) => {
      if (all.some((sections) => !sections.length)) index = null;  // one page didn't load: tried again with the next search
      return all.flat();
    });
    return index;
  }

  // The text around the first word that was found, with all of them marked
  function excerpt(text, words) {
    const at = Math.min(...words.map((w) => text.toLowerCase().indexOf(w)).filter((i) => i >= 0), text.length);
    const from = at === text.length || at < 60 ? 0 : text.indexOf(' ', at - 50) + 1;
    const cut = text.slice(from, from + 150);
    return (from ? '… ' : '') + mark(cut) + (from + 150 < text.length ? ' …' : '');
    function mark(piece) {
      const some = new RegExp('(' + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return piece.split(some).map((part, i) => (i % 2 ? '<mark>' + escape(part) + '</mark>' : escape(part))).join('');
    }
  }

  let asked = 0;
  async function find() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean), turn = ++asked;
    const on = words.join('').length > 1;
    results.hidden = !on;
    toc.hidden = pagesNav.hidden = on;
    if (!on) { results.innerHTML = ''; return; }
    if (!results.innerHTML) results.innerHTML = '<p class="toc-empty">Searching…</p>';
    const all = await indexAll();
    if (turn !== asked) return;
    const hits = all.map((s) => {
      const head = s.head.toLowerCase(), text = s.text.toLowerCase();
      if (!words.every((w) => head.includes(w) || text.includes(w))) return null;
      // A heading that has the words counts most, then a section that is about them
      const rank = words.reduce((sum, w) => sum + (head.includes(w) ? 20 : 0) + Math.min(text.split(w).length - 1, 6), 0);
      return { ...s, rank: s.key === 'changelog' || /^what['’]s new/i.test(s.head) ? rank / 4 : rank };
    }).filter(Boolean).sort((a, b) => b.rank - a.rank);
    results.innerHTML = `<p class="toc-empty" role="status">${hits.length ? `${hits.length} ${hits.length === 1 ? 'section' : 'sections'}${hits.length > 20 ? ', the best 20 first' : ''}` : 'Nothing found'}</p>` +
      hits.slice(0, 20).map((s) => `<a class="docs-hit" href="#${s.key}/${escape(s.id)}"><span class="s">${escape(s.page)}</span><span class="t">${escape(s.head)}</span><span class="x">${excerpt(s.text, words)}</span></a>`).join('');
  }

  // The contents follow the reader: the section in view is marked
  function watchSections(heads) {
    if (spy) spy.disconnect();
    if (!('IntersectionObserver' in window)) return;
    const visible = new Set();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      const first = heads.find((h) => visible.has(h));
      if (first) mark(first.id);
    }, { rootMargin: '-72px 0px -70% 0px' });
    heads.forEach((h) => spy.observe(h));
  }

  function mark(id) {
    toc.querySelectorAll('.toc-link.is-current').forEach((a) => a.classList.remove('is-current'));
    const a = toc.querySelector('.toc-link[data-id="' + CSS.escape(id) + '"]');
    if (!a) return;
    a.classList.add('is-current');
    const group = a.closest('.toc-group');
    if (group && !group.open) group.open = true;
  }

  function buildPages() {
    const hadFocus = pagesNav.contains(document.activeElement);
    pagesNav.innerHTML = PAGES.map(([key, , title, summary]) =>
      '<a class="docs-page' + (key === current ? ' is-current' : '') + '" href="#' + key + '"' + (key === current ? ' aria-current="page"' : '') + '>' +
      '<span class="t">' + title + '</span><span class="s">' + summary + '</span></a>').join('');
    if (hadFocus) pagesNav.querySelector('[aria-current]').focus({ preventScroll: true });
  }

  function route() {
    const raw = decodeURIComponent(location.hash.slice(1));
    const [key, ...rest] = raw.split('/');
    const page = PAGES.find((p) => p[0] === key) || PAGES[0];
    const anchor = rest.join('/');
    if (page[0] !== current) open(page, anchor);
    else scrollTo(anchor);
  }

  // GitHub's id of a heading that opens with an emoji starts with a hyphen,
  // and the files link to it that way; the ids here leave it out
  function scrollTo(anchor) {
    const el = anchor && (document.getElementById(anchor) || document.getElementById(anchor.replace(/^-/, '')));
    if (!el) return;
    // A long way is no view worth gliding past
    el.scrollIntoView({ behavior: Math.abs(el.getBoundingClientRect().top) > 2 * innerHeight ? 'instant' : 'auto' });
    el.focus({ preventScroll: true });
    mark(el.id);
  }

  // Under a page, the one before it and the one after it
  function neighbors(page) {
    const at = PAGES.indexOf(page), nav = Object.assign(document.createElement('nav'), { className: 'docs-next' });
    nav.setAttribute('aria-label', 'Other documents');
    nav.innerHTML = [[PAGES[at - 1], 'Previous'], [PAGES[at + 1], 'Next']].map(([other, word]) =>
      (other ? `<a class="is-${word.toLowerCase()}" href="#${other[0]}"><span class="s">${word}</span><span class="t">${other[2]}</span></a>` : '')).join('');
    return nav;
  }

  async function open(page, anchor) {
    const [key, file, title] = page;
    current = key;
    buildPages();
    document.title = title + ' · Docs · Theme Designer Pro';
    meta.innerHTML = '<a href="' + REPO + '/blob/main/' + file + '" target="_blank" rel="noopener noreferrer">View on GitHub</a>' +
      '<a href="' + REPO + '/edit/main/' + file + '" target="_blank" rel="noopener noreferrer">Suggest an edit</a>';
    content.innerHTML = '<p class="muted">Loading ' + title + '…</p>';
    toc.innerHTML = '';
    try {
      await load(file);
      if (current !== key) return;
      render(cache[file], file);
      content.append(neighbors(page));
      buildToc();
      if (anchor) scrollTo(anchor);
      else window.scrollTo(0, 0);
    } catch (e) {
      content.innerHTML = '<p>This page didn\'t load (' + String(e.message || e).replace(/</g, '&lt;') + '). You can read it <a href="' + REPO + '/blob/main/' + file + '">on GitHub</a>.</p>';
    }
  }

  const isMac = /Mac|iP/.test(navigator.platform);
  // Not a key alone, as in the gallery (WCAG 2.1.4)
  search.setAttribute('aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K');
  if (isMac) document.getElementById('search-key').textContent = '⌘ K';
  search.addEventListener('input', find);
  search.addEventListener('focus', () => indexAll(), { once: true });
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'k' || !(isMac ? e.metaKey : e.ctrlKey) || e.shiftKey || e.altKey || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    if (matchMedia('(max-width: 900px)').matches && !side.classList.contains('is-open')) document.querySelector('.docs-side-toggle').click();
    search.focus();
  });
  window.addEventListener('hashchange', route);

  // On a phone the sidebar folds above the page, and a pick closes it
  const toggle = document.querySelector('.docs-side-toggle');
  toggle.addEventListener('click', () => {
    const open = side.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  side.addEventListener('click', (e) => {
    if (e.target.closest('a') && side.classList.contains('is-open')) {
      side.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  if (typeof marked === 'undefined' || typeof DOMPurify === 'undefined') {
    content.innerHTML = '<p>The documentation needs two scripts that didn\'t load. You can read it <a href="' + REPO + '/tree/main/event-function#readme">on GitHub</a>.</p>';
    return;
  }
  route();
})();
