// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What opens from the Library beside a note: a canvas and an artifact, after
 * canvas/CanvasEditor.svelte, canvas/CanvasBoard.svelte and artifacts/Artifact.svelte
 * of Open WebUI 0.14.3. What is on them comes from contents/.
 *
 * On a canvas you can move, write, add and delete. Drawing, connecting and comments
 * are left out. An artifact is a page of its own in a frame, and is told the theme's colors.
 */
window.TDPMock.add({
  name: 'boards',
  icons: Object.fromEntries(Object.entries({
    select: '<path fill-rule="evenodd" clip-rule="evenodd" d="M19.5027 9.96958C20.7073 10.4588 20.6154 12.1941 19.3658 12.5533L13.0605 14.3658L10.1807 20.2606C9.60996 21.4288 7.88499 21.218 7.6124 19.9468L4.67677 6.25646C4.44638 5.18204 5.5121 4.2878 6.53019 4.70126L19.5027 9.96958Z"></path>',
    hand: '<path d="M7 10.5L4.99591 13.1721C4.41845 13.9421 4.47127 15.0141 5.1216 15.7236L8.9055 19.8515C9.28432 20.2647 9.81826 20.5 10.3789 20.5C11.4651 20.5 13.2415 20.5 15 20.5C17.4 20.5 19 19 19 16.5C19 16.5 19 9.64287 19 7.92859"></path><path d="M16 8.5V7.92852C16 5.6428 19 5.6428 19 7.92852M13 8.5V7.02715C13 4.74144 16 4.74144 16 7.02715V8.5M10 8.5V6.5C10 4.21434 13 4.21434 13 6.5V8.5M7 13.5V6.5C7 5.67164 7.67157 5 8.5 5C9.32843 5 10 5.55527 10 6.38369V8.5"></path>',
    text: '<path d="M19 7V5L5 5V7"></path><path d="M12 5L12 19M12 19H10M12 19H14"></path>',
    sticky: '<path d="M2.90602 17.505L5.33709 3.71766C5.5289 2.62987 6.56621 1.90354 7.654 2.09534L19.4717 4.17912C20.5595 4.37093 21.2858 5.40824 21.094 6.49603L18.6629 20.2833C18.4711 21.3711 17.4338 22.0975 16.346 21.9057L4.52834 19.8219C3.44055 19.6301 2.71421 18.5928 2.90602 17.505Z"></path><path d="M8.92902 6.38184L16.8075 7.77102M8.23444 10.3213L16.1129 11.7105M7.53986 14.2607L12.4639 15.129"></path>',
    rectangle: '<path d="M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6Z"></path>',
    fit: '<path d="M9 9L4 4M4 4V8M4 4H8M15 9L20 4M20 4V8M20 4H16M9 15L4 20M4 20V16M4 20H8M15 15L20 20M20 20V16M20 20H16"></path>',
    minus: '<path d="M6 12H18"></path>',
  }).map(([name, inner]) => ['b-' + name, `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`])),
  css: `
.board { --dot: color-mix(in oklab, var(--color-base-500) 35%, transparent); background-image: radial-gradient(circle, var(--dot) 1px, transparent 1px); touch-action: none; cursor: grab; }
.board.moving { cursor: grabbing; }
.board[data-tool="text"], .board[data-tool="sticky"], .board[data-tool="rectangle"] { cursor: crosshair; }
.board-world { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; }
.board-world svg.board-arrows { position: absolute; overflow: visible; width: 1px; height: 1px; pointer-events: none; }
.board-arrows path { fill: none; stroke: var(--color-base-400); stroke-width: 1.25; }
.dark .board-arrows path { stroke: var(--color-base-500); }
.board-arrows marker path { fill: var(--color-base-400); stroke: none; }
.dark .board-arrows marker path { fill: var(--color-base-500); }
.board-node { position: absolute; cursor: default; }
.board[data-tool="select"] .board-node { cursor: move; }
.board-node.picked { outline: 1.5px solid #3b82f6; outline-offset: 2px; }
.board-node textarea { field-sizing: content; max-width: 100%; }`,
  run(T) {
    const { html, icon } = T, ROUND = 'flex size-7 shrink-0 items-center justify-center rounded-lg text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-200';
    const COLORS = { 1: '#fb464c', 2: '#e9973f', 3: '#e0de71', 4: '#44cf6e', 5: '#53dfdd', 6: '#a882ff' };

    // The row over both: the title, Share and the menu of a note
    function head(it, tab, more = () => []) {
      const bar = T.el(html`<div class="flex h-10 shrink-0 items-center gap-1 px-2.5">
        <input class="min-w-0 flex-1 bg-transparent px-1 text-sm text-base-900 outline-hidden dark:text-base-100" value="${it.title}" aria-label="Title" placeholder="Title" autocomplete="off">
        <button type="button" class="${ROUND}" aria-label="Share" data-tip="Share" data-do="share">${icon('n-share', 'size-3.5')}</button>
        <button type="button" class="${ROUND}" aria-label="More" data-do="more">${icon('n-dots', 'size-3.5')}</button></div>`), title = bar.querySelector('input');
      title.addEventListener('keydown', (e) => { if (e.key === 'Enter') title.blur(); });
      title.addEventListener('blur', () => { const name = title.value.trim(); if (name && name !== it.title) { T.library.tabs[it.id] = tab; T.library.rename(it, name); } title.value = it.title; });
      bar.querySelector('[data-do="share"]').addEventListener('click', () => T.copy(`/${it.nodes ? 'canvases' : 'artifacts'}/${it.id}`, 'Copied link to clipboard'));
      bar.querySelector('[data-do="more"]').addEventListener('click', (e) => T.menu(e.currentTarget, () => [
        ...T.library.menu(it)().slice(0, 1), ...more(), '-',
        { label: 'Delete', icon: 'n-delete', run: () => { T.library.tabs[it.id] = tab; T.library.remove(it, () => T.open('library')); } },
      ]));
      return bar;
    }
    const gone = (view) => { T.fill(view, html`<div class="p-4 text-sm text-base-500">Not available</div>`); };

    // ── A canvas ──

    const SIZES = { text: [160, 36], sticky: [180, 120], rectangle: [160, 64] };
    function box(node) {
      const color = COLORS[node.color], ref = node.href && html`<a href="${node.href}" class="hover:underline text-base-700 dark:text-base-200">${node.link}</a>`;
      const look = { group: 'items-start justify-start rounded-xl border border-dashed border-base-300 dark:border-base-700 text-[0.75rem] text-base-500 px-2.5 py-1.5', text: 'items-start justify-start px-1 text-start text-base-600 dark:text-base-300', sticky: 'items-start justify-start rounded-md p-3 text-start' }[node.kind]
        || 'items-center justify-center rounded-lg border border-base-300 bg-base-0 px-3 py-2 text-center dark:border-base-700 dark:bg-base-950';
      const paint = !color ? '' : node.kind === 'sticky' ? `background:${color}2e;border:1px solid ${color}` : node.kind === 'group' ? `border-color:${color}` : `border-color:${color};background-image:linear-gradient(${color}14, ${color}14)`;
      return html`<div class="board-node text-[0.8125rem] leading-5 text-base-900 dark:text-base-100" data-node="${node.id}" style="left:${node.x}px;top:${node.y}px;width:${node.w}px;height:${node.h}px;z-index:${node.kind === 'group' ? 0 : 1}"><div class="relative flex size-full flex-col whitespace-pre-line ${look}" style="${paint}"><span>${node.text}</span>${ref}</div></div>`;
    }
    // From the middle of one side to the middle of the other, with one bend
    function arrow(from, to) {
      const mid = (n) => [n.x + n.w / 2, n.y + n.h / 2], [ax, ay] = mid(from), [bx, by] = mid(to);
      const aside = to.x >= from.x + from.w || to.x + to.w <= from.x;
      if (!aside) {
        const s = by > ay ? 1 : -1, y1 = ay + s * from.h / 2, y2 = by - s * (to.h / 2 + 6), half = (y1 + y2) / 2, r = Math.min(8, Math.abs(bx - ax) / 2), t = bx > ax ? 1 : -1;
        return { x: (ax + bx) / 2, y: half, d: r < 1 ? `M${ax} ${y1}V${y2}` : `M${ax} ${y1}V${half - s * r}Q${ax} ${half} ${ax + t * r} ${half}H${bx - t * r}Q${bx} ${half} ${bx} ${half + s * r}V${y2}` };
      }
      const s = bx > ax ? 1 : -1, x1 = ax + s * from.w / 2, x2 = bx - s * (to.w / 2 + 6), half = (x1 + x2) / 2, r = Math.min(8, Math.abs(by - ay) / 2), t = by > ay ? 1 : -1;
      return { x: half, y: (ay + by) / 2, d: r < 1 ? `M${x1} ${ay}H${x2}` : `M${x1} ${ay}H${half - s * r}Q${half} ${ay} ${half} ${ay + t * r}V${by - t * r}Q${half} ${by} ${half + s * r} ${by}H${x2}` };
    }
    function drawBoard(view, it, tab) {
      const root = T.el(html`<div class="flex h-full w-full flex-col"><div class="relative min-h-0 flex-1"><div class="board absolute inset-0 overflow-hidden outline-hidden" tabindex="0" role="application" aria-label="${it.title}" data-tool="select"><div class="board-world"></div></div>
        <div class="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-base-100 bg-base-0 p-1 dark:border-base-850 dark:bg-base-950">${[['select', 'Select'], ['hand', 'Hand'], '-', ['text', 'Text'], ['sticky', 'Sticky note'], ['rectangle', 'Rectangle']].map((t) => (t === '-' ? html`<div class="mx-1 h-5 w-px shrink-0 bg-base-100 dark:bg-base-800"></div>` : html`<button type="button" class="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md p-1.5 transition" aria-label="${t[1]}" data-tip="${t[1]}" data-tool-is="${t[0]}">${icon('b-' + t[0], 'size-3.5')}</button>`))}</div>
        <div class="absolute bottom-3 right-3 z-20 flex flex-col overflow-hidden rounded-lg border border-base-100 bg-base-0 dark:border-base-850 dark:bg-base-950">${[['plus', 'Zoom In', 'in'], ['b-minus', 'Zoom Out', 'out'], ['b-fit', 'Fit View', 'fit']].map(([glyph, label, act]) => html`<button type="button" class="flex size-6.5 items-center justify-center text-base-500 transition hover:bg-base-100 dark:text-base-400 dark:hover:bg-base-800" aria-label="${label}" data-zoom="${act}">${icon(glyph, 'size-3.5')}</button>`)}</div></div></div>`);
      root.prepend(head(it, tab, () => [{ label: 'Export JSON Canvas', icon: 'n-copy', run: T.noFiles }]));
      const board = root.querySelector('.board'), world = root.querySelector('.board-world');
      let tool = 'select', picked = null;
      const at = () => it.view || (it.view = { x: 0, y: 0, k: 1 });
      const nodeOf = (id) => it.nodes.find((node) => node.id === id);
      function place() {
        const { x, y, k } = at();
        world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
        board.style.backgroundSize = `${20 * k}px ${20 * k}px`;
        board.style.backgroundPosition = `${x}px ${y}px`;
      }
      function draw() {
        const arrows = it.edges.map((edge) => ({ ...edge, ...arrow(nodeOf(edge.from), nodeOf(edge.to)) }));
        T.fill(world, html`${it.nodes.filter((node) => node.kind === 'group').map(box)}<svg class="board-arrows" aria-hidden="true"><defs><marker id="tip-${it.id}" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z"></path></marker></defs>${arrows.map((a) => html`<path d="${a.d}" marker-end="url(#tip-${it.id})"></path>`)}</svg>${it.nodes.filter((node) => node.kind !== 'group').map(box)}
          ${arrows.filter((a) => a.label).map((a) => html`<div class="absolute rounded bg-base-0/90 px-1 text-[0.75rem] leading-4 whitespace-pre text-base-700 dark:bg-base-950/90 dark:text-base-300" style="left:${a.x}px;top:${a.y}px;transform:translate(-50%, -50%);z-index:2">${a.label}</div>`)}`);
        mark();
      }
      function mark() { world.querySelectorAll('[data-node]').forEach((e) => e.classList.toggle('picked', e.dataset.node === picked)); }
      function setTool(name) {
        tool = board.dataset.tool = name;
        root.querySelectorAll('[data-tool-is]').forEach((b) => {
          const is = b.dataset.toolIs === name;
          b.setAttribute('aria-pressed', String(is));
          b.className = 'inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md p-1.5 transition ' + (is ? 'bg-base-100 text-base-900 dark:bg-base-800 dark:text-base-0' : 'text-base-500 hover:bg-base-100 dark:text-base-400 dark:hover:bg-base-800');
        });
      }
      // Never closer than 100%, as there
      function fit() {
        const xs = it.nodes.flatMap((n) => [n.x, n.x + n.w]), ys = it.nodes.flatMap((n) => [n.y, n.y + n.h]), left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left, h = Math.max(...ys) - top;
        if (!board.clientWidth || !it.nodes.length) return;
        const free = board.clientHeight - 56, k = Math.min(1, board.clientWidth * 0.92 / w, free * 0.94 / h);
        it.view = { k, x: (board.clientWidth - w * k) / 2 - left * k, y: (free - h * k) / 2 - top * k + 4 };
        it.fitted = true;
        place();
        T.save();
      }
      function zoom(by, x = board.clientWidth / 2, y = board.clientHeight / 2) {
        const v = at(), k = Math.min(4, Math.max(0.05, v.k * by));
        it.view = { k, x: x - (x - v.x) * k / v.k, y: y - (y - v.y) * k / v.k };
        it.fitted = false;
        place();
        T.save();
      }
      function write(id) {
        const node = nodeOf(id), span = world.querySelector(`[data-node="${id}"] span`), field = T.el(html`<textarea class="w-full resize-none bg-transparent outline-hidden" style="text-align:inherit" aria-label="Text">${node.text}</textarea>`);
        span.replaceWith(field);
        field.focus();
        field.addEventListener('pointerdown', (e) => e.stopPropagation());
        field.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') field.blur(); });
        field.addEventListener('blur', () => { node.text = field.value; touch(); draw(); });
      }
      function touch() { it.at = Date.now(); T.save(); }
      board.addEventListener('pointerdown', (e) => {
        if (e.button > 1 || e.target.closest('a')) return;
        const hit = tool === 'hand' ? null : e.target.closest('[data-node]'), v = at(), r = board.getBoundingClientRect();
        if (SIZES[tool]) {
          e.preventDefault();
          const [w, h] = SIZES[tool], id = 'n' + Date.now();
          it.nodes.push({ id, kind: tool === 'rectangle' ? '' : tool, color: tool === 'sticky' ? 3 : 0, text: '', w, h, x: Math.round((e.clientX - r.left - v.x) / v.k - w / 2), y: Math.round((e.clientY - r.top - v.y) / v.k - h / 2) });
          setTool('select');
          picked = id;
          draw();
          write(id);
          return;
        }
        picked = hit ? hit.dataset.node : null;
        mark();
        const node = hit && nodeOf(picked), from = node ? { x: node.x, y: node.y } : { x: v.x, y: v.y };
        // What stands in a group goes with it
        const along = node && node.kind === 'group' ? it.nodes.filter((n) => n !== node && n.x >= node.x && n.y >= node.y && n.x + n.w <= node.x + node.w && n.y + n.h <= node.y + node.h).map((n) => [n, n.x, n.y]) : [];
        board.setPointerCapture(e.pointerId);
        board.classList.add('moving');
        let moved = false;
        const move = (ev) => {
          const dx = ev.clientX - e.clientX, dy = ev.clientY - e.clientY;
          if (!moved && Math.hypot(dx, dy) < 3) return;
          moved = true;
          if (!node) { it.view = { ...v, x: from.x + dx, y: from.y + dy }; it.fitted = false; place(); return; }
          [[node, from.x, from.y], ...along].forEach(([n, x, y]) => { n.x = Math.round(x + dx / v.k); n.y = Math.round(y + dy / v.k); });
          draw();
        };
        const up = () => {
          board.removeEventListener('pointermove', move);
          board.classList.remove('moving');
          if (moved && node) touch(); else T.save();
        };
        board.addEventListener('pointermove', move);
        ['pointerup', 'pointercancel'].forEach((type) => board.addEventListener(type, up, { once: true }));
      });
      board.addEventListener('dblclick', (e) => { const hit = e.target.closest('[data-node]'); if (hit && !e.target.closest('a')) write(hit.dataset.node); });
      board.addEventListener('wheel', (e) => {
        e.preventDefault();
        const r = board.getBoundingClientRect(), v = at();
        if (e.ctrlKey || e.metaKey) { zoom(Math.exp(-e.deltaY / 300), e.clientX - r.left, e.clientY - r.top); return; }
        it.view = { ...v, x: v.x - (e.shiftKey ? e.deltaY : e.deltaX), y: v.y - (e.shiftKey ? 0 : e.deltaY) };
        it.fitted = false;
        place();
        T.save();
      }, { passive: false });
      board.addEventListener('keydown', (e) => {
        if (!picked || !/^(Delete|Backspace)$/.test(e.key)) return;
        e.preventDefault();
        it.nodes = it.nodes.filter((node) => node.id !== picked);
        it.edges = it.edges.filter((edge) => edge.from !== picked && edge.to !== picked);
        picked = null;
        touch();
        draw();
      });
      T.on(root, 'click', '[data-tool-is]', (b) => setTool(b.dataset.toolIs));
      T.on(root, 'click', '[data-zoom]', (b) => (b.dataset.zoom === 'fit' ? fit() : zoom(b.dataset.zoom === 'in' ? 1.2 : 1 / 1.2)));
      view.append(root);
      setTool('select');
      draw();
      place();
      // Until somebody moves it, it fits whatever room there is
      new ResizeObserver(() => { if (it.fitted !== false) fit(); }).observe(board);
    }
    T.page('canvas', {
      title: 'Canvas', icon: 'n-canvas',
      draw(view, params, tab) {
        const it = T.library.find(params.id);
        if (!it) { gone(view); return 'Canvas'; }
        drawBoard(view, it, tab);
        return it.title;
      },
    });

    // ── A picture in a message, after common/ImagePreview.svelte ──

    document.addEventListener('click', (e) => {
      const hit = e.target.closest && e.target.closest('button[data-shown]');
      if (!hit) return;
      const src = T.contents.pictures[hit.dataset.shown], alt = hit.firstElementChild.alt, button = 'flex size-7 items-center justify-center rounded-full border border-base-100 bg-base-0 text-base-700 dark:border-base-850 dark:bg-base-950 dark:text-base-200';
      const box = T.modal(html`<div class="fixed inset-0 flex items-center justify-center px-4 py-16"><div class="absolute top-3 end-3 z-20 flex items-center gap-1 select-none"><a class="${button}" aria-label="Download" data-tip="Download" href="${src}" download="${hit.dataset.shown}.svg">${icon('download', 'size-3')}</a><button type="button" class="${button}" aria-label="Close" data-tip="Close" data-close>${icon('x', 'size-3')}</button></div><img src="${src}" alt="${alt}" class="block max-h-full max-w-full select-none" style="width:min(100%, 60rem)" draggable="false"></div>`, 'bare');
      box.setAttribute('aria-label', alt);
      box.addEventListener('click', (ev) => { if (!ev.target.closest('a, img')) T.closeModal(); });
    });

    // ── An artifact ──

    // The colors it can use, as the theme has them now
    const NAMES = ['0', '50', '100', '200', '300', '400', '500', '600', '700', '800', '850', '900', '950', '1000'];
    function colors() {
      const now = getComputedStyle(document.documentElement), dark = document.documentElement.classList.contains('dark');
      const own = (name) => now.getPropertyValue(name).trim();
      return { dark, now: { h: Number(own('--tdp-hue')) || 0, c: Number(own('--tdp-chroma')) || 0 }, vars: Object.fromEntries([...NAMES.map((step) => ['--base-' + step, own('--app-base-' + step) || own('--color-base-' + step)]), ['--accent', own('--tdp-accent')], ['--accent-2', own('--tdp-accent-2')], ['--accent-3', own('--tdp-accent-3')]]) };
    }
    const FRAME = `:root{color-scheme:light;--page:var(--base-0);--card:var(--base-50);--line:var(--base-200);--text:var(--base-900);--soft:var(--base-600)}
:root.dark{color-scheme:dark;--page:var(--base-900);--card:var(--base-850);--line:var(--base-700);--text:var(--base-100);--soft:var(--base-400)}
*{box-sizing:border-box}body{margin:0;padding:24px;background:var(--page);color:var(--text);font:14px/1.5 Inter,system-ui,sans-serif}main{max-width:760px;margin:auto}
h1{font-size:19px;font-weight:600;margin:0 0 4px}h2{font-size:13px;font-weight:600;margin:22px 0 8px}p{margin:0 0 10px;color:var(--soft)}small{color:var(--soft)}
button,input,select{font:inherit;color:inherit}button{padding:5px 11px;border:1px solid var(--line);border-radius:9px;background:var(--card);cursor:pointer}button:hover{border-color:var(--accent)}button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}input[type=text],select{padding:5px 9px;border:1px solid var(--line);border-radius:9px;background:var(--card);min-width:0}input[type=range]{accent-color:var(--accent);width:100%}
input[type=color]{width:38px;height:32px;padding:2px;border:1px solid var(--line);border-radius:9px;background:var(--card)}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.card{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:14px}code,pre{font:12px/1.5 ui-monospace,monospace}pre{margin:0;overflow:auto;white-space:pre}`;
    // data-go="/themes/koi_pond" on anything in it goes where a link in a note would. With
    // data-logo beside it, a PNG as a data: address, the mock wears that logo, and with an empty one its own
    const TALK = `(()=>{const dress=(d)=>{const r=document.documentElement;r.className=d.dark?'dark':'light';for(const k in d.vars)r.style.setProperty(k,d.vars[k]);window.theme=d.now;dispatchEvent(new Event('theme'))};window.dress=dress;
addEventListener('message',(e)=>{if(e.source===parent&&e.data&&e.data.tdpColors)dress(e.data.tdpColors)});
addEventListener('click',(e)=>{const t=e.target.closest('[data-go]');if(t)parent.postMessage({tdpGo:t.dataset.go,tdpLogo:t.dataset.logo},'*')})})();`;
    const frames = new Set();
    T.page('artifact', {
      title: 'Artifact', icon: 'n-cube',
      draw(view, params, tab) {
        const it = T.library.find(params.id);
        if (!it) { gone(view); return 'Artifact'; }
        const root = T.el(html`<div class="flex h-full w-full flex-col"><div class="min-h-0 flex-1"><iframe title="${it.title}" class="block border-0 h-full w-full" sandbox="allow-scripts allow-downloads" referrerpolicy="no-referrer"></iframe></div></div>`), frame = root.querySelector('iframe');
        root.prepend(head(it, tab));
        const tag = 'script';  // this file travels in a script of its own
        frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${FRAME}</style><${tag}>${TALK}dress(${JSON.stringify(colors())})</${tag}></head><body>${it.html}</body></html>`;
        frames.add(frame);
        view.append(root);
        return it.title;
      },
    });
    window.addEventListener('message', (e) => {
      const from = [...frames].find((frame) => frame.isConnected && frame.contentWindow === e.source);
      if (from && e.data && typeof e.data.tdpGo === 'string') T.go(e.data.tdpGo, e.data.tdpLogo);
    });
    // A slider in the Studio changes the colors without building this frame anew
    new MutationObserver(() => { const now = colors(); frames.forEach((frame) => { if (frame.isConnected) frame.contentWindow.postMessage({ tdpColors: now }, '*'); else frames.delete(frame); }); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  },
});
