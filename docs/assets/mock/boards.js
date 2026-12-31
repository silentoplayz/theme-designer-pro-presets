// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What opens from the Library beside a note: a canvas and an artifact, after
 * canvas/CanvasEditor.svelte, canvas/CanvasBoard.svelte and artifacts/Artifact.svelte
 * of Open WebUI 0.14.3. What is on them comes from contents/.
 *
 * On a canvas everything of the toolbar works. Who else looks at it isn't shown.
 * An artifact is a page of its own in a frame, and is told the theme's colors.
 */
window.TDPMock.add({
  name: 'boards',
  icons: Object.fromEntries(Object.entries({
    select: '<path fill-rule="evenodd" clip-rule="evenodd" d="M19.5027 9.96958C20.7073 10.4588 20.6154 12.1941 19.3658 12.5533L13.0605 14.3658L10.1807 20.2606C9.60996 21.4288 7.88499 21.218 7.6124 19.9468L4.67677 6.25646C4.44638 5.18204 5.5121 4.2878 6.53019 4.70126L19.5027 9.96958Z"></path>',
    hand: '<path d="M7 10.5L4.99591 13.1721C4.41845 13.9421 4.47127 15.0141 5.1216 15.7236L8.9055 19.8515C9.28432 20.2647 9.81826 20.5 10.3789 20.5C11.4651 20.5 13.2415 20.5 15 20.5C17.4 20.5 19 19 19 16.5C19 16.5 19 9.64287 19 7.92859"></path><path d="M16 8.5V7.92852C16 5.6428 19 5.6428 19 7.92852M13 8.5V7.02715C13 4.74144 16 4.74144 16 7.02715V8.5M10 8.5V6.5C10 4.21434 13 4.21434 13 6.5V8.5M7 13.5V6.5C7 5.67164 7.67157 5 8.5 5C9.32843 5 10 5.55527 10 6.38369V8.5"></path>',
    text: '<path d="M19 7V5L5 5V7"></path><path d="M12 5L12 19M12 19H10M12 19H14"></path>',
    sticky: '<path d="M2.90602 17.505L5.33709 3.71766C5.5289 2.62987 6.56621 1.90354 7.654 2.09534L19.4717 4.17912C20.5595 4.37093 21.2858 5.40824 21.094 6.49603L18.6629 20.2833C18.4711 21.3711 17.4338 22.0975 16.346 21.9057L4.52834 19.8219C3.44055 19.6301 2.71421 18.5928 2.90602 17.505Z"></path><path d="M8.92902 6.38184L16.8075 7.77102M8.23444 10.3213L16.1129 11.7105M7.53986 14.2607L12.4639 15.129"></path>',
    rectangle: '<path d="M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6Z"></path>',
    comment: '<path d="M12 3a9 9 0 0 1 0 18H3v-9a9 9 0 0 1 9-9Z"></path>',
    ellipse: '<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"></path>',
    diamond: '<path d="M11.5757 1.42426C11.81 1.18995 12.1899 1.18995 12.4243 1.42426L22.5757 11.5757C22.81 11.81 22.8101 12.1899 22.5757 12.4243L12.4243 22.5757C12.19 22.81 11.8101 22.8101 11.5757 22.5757L1.42426 12.4243C1.18995 12.19 1.18995 11.8101 1.42426 11.5757L11.5757 1.42426Z"></path>',
    hexagon: '<path d="M11.7 1.1732C11.8856 1.06603 12.1144 1.06603 12.3 1.17321L21.2263 6.3268C21.4119 6.43397 21.5263 6.63205 21.5263 6.84641V17.1536C21.5263 17.3679 21.4119 17.566 21.2263 17.6732L12.3 22.8268C12.1144 22.934 11.8856 22.934 11.7 22.8268L2.77372 17.6732C2.58808 17.566 2.47372 17.3679 2.47372 17.1536V6.84641C2.47372 6.63205 2.58808 6.43397 2.77372 6.32679L11.7 1.1732Z"></path>',
    cylinder: '<path d="M12 2C20 2 20 5 20 5C20 5 20 8 12 8C4 8 4 5 4 5C4 5 4 2 12 2Z"></path><path d="M12 16C20 16 20 19 20 19C20 19 20 22 12 22C4 22 4 19 4 19C4 19 4 16 12 16Z"></path><path d="M20 5V19"></path><path d="M4 5V19"></path>',
    speech: '<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"></path>',
    cloud: '<path d="M12 4C6 4 6 8 6 10C4.33333 10 1 11 1 15C1 19 4.33333 20 6 20H18C19.6667 20 23 19 23 15C23 11 19.6667 10 18 10C18 8 18 4 12 4Z"></path>',
    person: '<path d="M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20"></path><path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z"></path>',
    group: '<path d="M4.9984 2.00098H2V4.99938H4.9984V2.00098Z"></path><path d="M4.9984 10.502H2V13.5004H4.9984V10.502Z"></path><path d="M20.4978 5.00049V10.503"></path><path d="M3.5 5.00049V10.503"></path><path d="M20.4978 13.5015V19.004"></path><path d="M3.5 13.5015V19.004"></path><path d="M4.99902 20.5015H10.4999"></path><path d="M4.99902 3.50342H10.4999" stroke-width="1.2195"></path><path d="M13.498 20.499H18.9989"></path><path d="M13.498 3.50098H18.9989" stroke-width="1.2195"></path><path d="M4.9984 19.001H2V21.9994H4.9984V19.001Z"></path><path d="M21.9974 2.00195H18.999V5.00035H21.9974V2.00195Z"></path><path d="M13.4974 2H10.499V4.9984H13.4974V2Z"></path><path d="M21.9974 10.5029H18.999V13.5013H21.9974V10.5029Z"></path><path d="M21.9974 19.002H18.999V22.0004H21.9974V19.002Z"></path><path d="M13.4974 19H10.499V21.9984H13.4974V19Z"></path>',
    arrow: '<path d="M6.00005 19L19 5.99996M19 5.99996V18.48M19 5.99996H6.52005"></path>',
    line: '<path d="M3 20L21 4"></path>',
    pen: '<path d="M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942"></path>',
    highlighter: '<path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z"></path><path d="M8 21.1679V14L12 7L16 14V21.1679"></path><path d="M8 14C8 14 9.12676 15 10 15C10.8732 15 12 14 12 14C12 14 13.1268 15 14 15C14.8732 15 16 14 16 14"></path>',
    image: '<path d="M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6Z"></path><path d="M3 16L10 13L21 18"></path><path d="M16 10C14.8954 10 14 9.10457 14 8C14 6.89543 14.8954 6 16 6C17.1046 6 18 6.89543 18 8C18 9.10457 17.1046 10 16 10Z"></path>',
    eraser: '<path d="M21 21L9 21"></path><path d="M15.889 14.8891L8.46436 7.46448"></path><path d="M2.8934 12.6066L12.0858 3.41421C12.8668 2.63317 14.1332 2.63317 14.9142 3.41421L19.864 8.36396C20.645 9.14501 20.645 10.4113 19.864 11.1924L10.6213 20.435C10.2596 20.7968 9.76894 21 9.25736 21C8.74577 21 8.25514 20.7968 7.8934 20.435L2.8934 15.435C2.11235 14.654 2.11235 13.3877 2.8934 12.6066Z"></path>',
    pill: '<rect x="2.5" y="7" width="19" height="10" rx="5"></rect>',
    parallelogram: '<path d="M7 5H21L17 19H3Z"></path>',
    undo: '<path d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"></path>',
    redo: '<path d="m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3"></path>',
    dashed: '<path d="M3 12h4 M10 12h4 M17 12h4" stroke-width="2"></path>',
    fit: '<path d="M9 9L4 4M4 4V8M4 4H8M15 9L20 4M20 4V8M20 4H16M9 15L4 20M4 20V16M4 20H8M15 15L20 20M20 20V16M20 20H16"></path>',
    minus: '<path d="M6 12H18"></path>',
  }).map(([name, inner]) => ['b-' + name, `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`])),
  css: `
.board { --dot: color-mix(in oklab, var(--color-base-500) 35%, transparent); --edge: #6b7280; --pick: #3b82f6; --knob: #fff; background-image: radial-gradient(circle, var(--dot) 1px, transparent 1px); touch-action: none; user-select: none; -webkit-user-select: none; }
.board:focus-visible { outline: none !important; }
.dark .board { --edge: #9ca3af; --knob: #0b0b0b; }
.board[data-tool="hand"] { cursor: grab; }
.board.moving { cursor: grabbing; }
.board:is([data-tool="comment"], [data-tool="text"], [data-tool="sticky"], [data-tool="shape"], [data-tool="group"], [data-tool="arrow"], [data-tool="line"], [data-tool="pen"], [data-tool="highlighter"]) { cursor: crosshair; }
.board[data-tool="eraser"] { cursor: cell; }
.board:not([data-tool="select"]) .board-world * { pointer-events: none !important; }
.board-world { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; }
.board-world svg.board-arrows { position: absolute; overflow: visible; width: 1px; height: 1px; pointer-events: none; }
.board-arrows path { fill: none; }
.board-arrows [data-edge] { stroke: transparent; pointer-events: stroke; cursor: pointer; }
.board-node { position: absolute; cursor: default; }
.board[data-tool="select"] .board-node { cursor: grab; }
.board-node:is([data-kind="group"], [data-kind="ink"]) { pointer-events: none; }
.board-node.landing { outline: 2px solid var(--pick); outline-offset: 2px; border-radius: 8px; }
.board-node :is(textarea, input), .board-label input { user-select: text; -webkit-user-select: text; cursor: text; }
.board-node textarea { max-width: 100%; overflow: hidden; }
.board-ui > * { position: absolute; }
.board-frame { border: 1px solid var(--pick); pointer-events: none; }
.board-corner { width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 2px; border: 1.5px solid var(--pick); background: var(--knob); }
.board-side { width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; background: var(--pick); cursor: crosshair; }
.board-side.near { transform: scale(1.75); }
.board-end { width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; border: 1.5px solid var(--pick); background: var(--knob); cursor: grab; }
.board-bend { border: 1.5px solid var(--knob); border-radius: 99px; background: var(--pick); transform: translate(-50%, -50%); }
.board-area { border: 1px dotted rgba(0, 89, 220, 0.8); background: rgba(0, 89, 220, 0.08); }
.board-draft { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }`,
  run(T) {
    const { html, icon, raw } = T, ROUND = 'flex size-7 shrink-0 items-center justify-center rounded-lg text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-200';

    // The row over both: the title, Share and the menu of a note
    function head(it, tab, more = () => []) {
      const bar = T.el(html`<div class="flex h-10 shrink-0 items-center gap-1 px-2.5">
        <input class="min-w-0 flex-1 bg-transparent px-1 text-sm text-base-900 outline-hidden dark:text-base-100" value="${it.title}" aria-label="Title" placeholder="Title" autocomplete="off">
        ${it.nodes && T.comments.button('canvas:' + it.id, ROUND)}<button type="button" class="${ROUND}" aria-label="Share" data-tip="Share" data-do="share">${icon('n-share', 'size-3.5')}</button>
        <button type="button" class="${ROUND}" aria-label="More" data-do="more">${icon('n-dots', 'size-3.5')}</button></div>`), title = bar.querySelector('input');
      title.addEventListener('keydown', (e) => { if (e.key === 'Enter') title.blur(); });
      title.addEventListener('blur', () => { const name = title.value.trim(); if (name && name !== it.title) { T.library.tabs[it.id] = tab; T.library.rename(it, name); } title.value = it.title; });
      bar.querySelector('[data-do="share"]').addEventListener('click', () => T.openAccess('library', it.id));
      bar.querySelector('[data-do="more"]').addEventListener('click', (e) => T.menu(e.currentTarget, () => [
        ...T.library.menu(it)().slice(0, 1), ...more(), '-',
        { label: 'Delete', icon: 'n-delete', run: () => { T.library.tabs[it.id] = tab; T.library.remove(it, () => T.open('library')); } },
      ]));
      return bar;
    }
    const gone = (view) => { T.fill(view, html`<div class="p-4 text-sm text-base-500">Not available</div>`); };

    // ── A canvas ──

    // canvas/elements.ts: the shapes CSS can't draw, in a box of 100 by 100, and the room around a text
    const { COLORS } = T.library;
    const OUTLINES = {
      diamond: 'M50 0 L100 50 L50 100 L0 50 Z', hexagon: 'M18 0 H82 L100 50 L82 100 H18 L0 50 Z', parallelogram: 'M15 0 H100 L85 100 H0 Z',
      cylinder: 'M0 12 A50 12 0 0 1 100 12 V88 A50 12 0 0 1 0 88 Z M0 12 A50 12 0 0 0 100 12',
      speech: 'M6 0 H94 A6 6 0 0 1 100 6 V70 A6 6 0 0 1 94 76 H36 L20 100 L24 76 H6 A6 6 0 0 1 0 70 V6 A6 6 0 0 1 6 0 Z',
      cloud: 'M26 92 C10 92 0 80 3 66 C5 55 14 49 24 51 C22 33 38 20 54 25 C62 9 86 11 90 31 C102 34 104 54 95 63 C103 76 92 92 78 92 Z',
    };
    const PADDING = { text: 'px-1', rectangle: 'rounded-lg px-3 py-1.5', pill: 'rounded-full px-5 py-1.5', ellipse: 'rounded-[50%] px-6 py-3', sticky: 'rounded-md px-3 py-2', diamond: 'px-10 py-6', hexagon: 'px-7 py-3', parallelogram: 'px-8 py-2', cylinder: 'px-4 pt-6 pb-4', speech: 'px-4 pt-2 pb-7', cloud: 'px-9 pt-7 pb-5', person: 'gap-1' };
    const SHAPES = { rectangle: 'Rectangle', ellipse: 'Ellipse', pill: 'Pill', diamond: 'Diamond', hexagon: 'Hexagon', parallelogram: 'Parallelogram', cylinder: 'Database', speech: 'Speech bubble', cloud: 'Cloud', person: 'Person', group: 'Group', arrow: 'Arrow', line: 'Line' };
    const PENS = { pen: 'Pen', highlighter: 'Highlighter', eraser: 'Eraser' }, INK = { pen: 2, highlighter: 14 };
    const KEYS = { v: 'select', h: 'hand', c: 'comment', t: 'text', s: 'sticky', r: 'shape', a: 'arrow', l: 'line', p: 'pen', e: 'eraser' };
    const paintOf = (color) => COLORS[color] || (/^#[0-9a-f]{6}$/i.test(color) ? color : undefined);
    const kindOf = (node) => node.kind || 'rectangle';
    const isBox = (node) => !['ink', 'point'].includes(node.kind);
    const inkWidth = (node) => node.width || INK[node.tool];
    const tenth = (v) => Math.round(v * 10) / 10;
    const within = (n, box) => n.x >= box.x && n.y >= box.y && n.x + n.w <= box.x + box.w && n.y + n.h <= box.y + box.h;

    // Through the middles between its points, so that a hand's line has no corners
    function inkPath(stroke) {
      if (stroke.length < 3) return `M${stroke[0].join(' ')}L${stroke[stroke.length - 1].join(' ')}`;
      return `M${stroke[0].join(' ')}` + stroke.slice(1, -1).map(([x, y], i) => `Q${x} ${y} ${tenth((x + stroke[i + 2][0]) / 2)} ${tenth((y + stroke[i + 2][1]) / 2)}`).join('') + `L${stroke[stroke.length - 1].join(' ')}`;
    }
    function inkBox(strokes) {
      const all = strokes.flat(), x = Math.round(Math.min(...all.map((p) => p[0]))), y = Math.round(Math.min(...all.map((p) => p[1])));
      return { x, y, w: Math.max(1, Math.round(Math.max(...all.map((p) => p[0])) - x)), h: Math.max(1, Math.round(Math.max(...all.map((p) => p[1])) - y)), strokes: strokes.map((s) => s.map((p) => [tenth(p[0] - x), tenth(p[1] - y)])) };
    }
    function toInk(point, stroke) {
      return Math.min(...stroke.map(([ax, ay], i) => {
        const [bx, by] = stroke[Math.min(i + 1, stroke.length - 1)], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((point.x - ax) * dx + (point.y - ay) * dy) / l)) : 0;
        return Math.hypot(point.x - ax - t * dx, point.y - ay - t * dy);
      }));
    }

    function box(node, editing) {
      const color = paintOf(node.color), kind = kindOf(node), at = `left:${node.x}px;top:${node.y}px;`, size = `width:${node.w}px;height:${node.h}px`;
      const wrap = (inner, style = size, cls = '') => html`<div class="board-node text-[0.8125rem] leading-5 text-base-900 dark:text-base-100 ${cls}" data-node="${node.id}" data-kind="${kind}" style="${at}${style}">${inner}</div>`;
      if (kind === 'ink') {
        const w = inkWidth(node), d = node.strokes.map(inkPath).join('');
        return wrap(html`<svg class="absolute inset-0 size-full overflow-visible text-base-800 dark:text-base-200" viewBox="0 0 ${node.w} ${node.h}" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="transparent" stroke-width="${w + 10}" style="pointer-events:stroke" vector-effect="non-scaling-stroke"></path><path d="${d}" stroke="${color || 'currentColor'}" stroke-width="${w}"${node.dashed ? html` stroke-dasharray="${w * 4} ${w * 3}"` : ''} opacity="${node.tool === 'highlighter' ? 0.35 : 1}"></path></svg>`);
      }
      if (kind === 'file') return wrap(html`<img src="${node.src}" alt="${node.text}" draggable="false" class="size-full select-none">`);
      const text = editing
        ? kind === 'group' ? html`<input aria-label="Text" class="bg-transparent outline-hidden" value="${node.text}">` : html`<textarea aria-label="Text" class="block resize-none bg-transparent text-center outline-hidden">${node.text}</textarea>`
        : kind === 'group' ? node.text || '\u00a0' : html`<span>${node.text}</span>`;
      if (kind === 'group') {
        return wrap(html`<div class="relative size-full rounded-xl border border-base-300 dark:border-base-700" style="${color && `background:${color}0d;border-color:${color}`}"></div><svg class="absolute inset-0 size-full overflow-visible" aria-hidden="true"><rect width="100%" height="100%" rx="12" fill="none" stroke="transparent" stroke-width="12" style="pointer-events:stroke"></rect></svg><span class="absolute -top-6 left-1 text-[0.8125rem] whitespace-nowrap text-base-600 dark:text-base-300" style="pointer-events:auto">${text}</span>`);
      }
      const bare = OUTLINES[kind] || kind === 'person' || kind === 'text', tint = kind === 'sticky' ? color || COLORS[3] : color;
      const ref = node.href && html`<a href="${node.href}" class="hover:underline text-base-700 dark:text-base-200">${node.link}</a>`;
      return wrap(html`<div class="relative flex size-full flex-col items-center justify-center text-center ${node.grow ? 'whitespace-pre' : 'whitespace-pre-line'} ${PADDING[kind]} ${bare ? '' : 'border border-base-300 bg-base-0 dark:border-base-700 dark:bg-base-950'}" style="${node.grow ? `min-width:${node.w}px;min-height:${node.h}px;` : ''}${tint && !bare ? kind === 'sticky' ? `background:${tint}2e;border-color:${tint}` : `border-color:${tint};background-image:linear-gradient(${tint}14, ${tint}14)` : ''}">
        ${OUTLINES[kind] && html`<svg class="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${OUTLINES[kind]}" vector-effect="non-scaling-stroke" class="fill-base-0 stroke-base-300 dark:fill-base-950 dark:stroke-base-700" style="${color && `fill:${color}14;stroke:${color}`}" stroke-width="1"></path></svg>`}
        ${kind === 'person' && html`<span class="flex" style="${color && `color:${color}`}">${icon('b-person', 'size-8')}</span>`}
        <span class="relative">${text}</span>${ref}</div>`, node.grow ? '' : size);
    }

    // ── Arrows, as in CanvasEdge.svelte ──

    const SIDES = ['top', 'right', 'bottom', 'left'];
    const sideOf = (n, side) => (n.kind === 'point' ? { x: n.x, y: n.y } : { x: n.x + (side === 'left' ? 0 : side === 'right' ? n.w : n.w / 2), y: n.y + (side === 'top' ? 0 : side === 'bottom' ? n.h : n.h / 2) });
    const upright = (side) => side === 'top' || side === 'bottom';
    function facing(from, to, nodes) {
      const mid = (n) => ({ x: n.x + (n.w || 0) / 2, y: n.y + (n.h || 0) / 2 }), a = mid(from), b = mid(to), dx = b.x - a.x, dy = b.y - a.y, aside = Math.abs(dx) > Math.abs(dy);
      const crosses = (n) => {
        let low = 0, high = 1;
        return [[a.x, dx, n.x, n.x + n.w], [a.y, dy, n.y, n.y + n.h]].every(([start, d, min, max]) => {
          if (!d) return start >= min && start <= max;
          const t = [(min - start) / d, (max - start) / d];
          low = Math.max(low, Math.min(...t));
          high = Math.min(high, Math.max(...t));
          return low <= high;
        });
      };
      // Around a box that stands in the way
      if (nodes.some((n) => n !== from && n !== to && isBox(n) && n.kind !== 'group' && crosses(n))) return aside ? ['bottom', 'bottom'] : ['right', 'right'];
      return aside ? dx > 0 ? ['right', 'left'] : ['left', 'right'] : dy > 0 ? ['bottom', 'top'] : ['top', 'bottom'];
    }
    function arrow(edge, from, to, nodes) {
      const auto = edge.fromSide && edge.toSide ? [] : facing(from, to, nodes), one = edge.fromSide || auto[0], two = edge.toSide || auto[1], s = sideOf(from, one), t = sideOf(to, two);
      const middle = upright(one) && upright(two) ? 'across' : !upright(one) && !upright(two) ? 'aside' : null, bend = edge.bend === undefined ? 0.5 : edge.bend;
      const over = (a, b, size) => [Math.max(from[a], to[a]), Math.min(from[a] + (from[size] || 0), to[a] + (to[size] || 0))];
      // Boxes that stand over or beside each other get a straight one
      if (edge.bend === undefined) {
        const down = (one === 'bottom' && two === 'top' && t.y > s.y) || (one === 'top' && two === 'bottom' && t.y < s.y), away = (one === 'right' && two === 'left' && t.x > s.x) || (one === 'left' && two === 'right' && t.x < s.x);
        const [low, high] = down ? over('x', 'y', 'w') : away ? over('y', 'x', 'h') : [1, 0];
        if (low <= high) {
          if (down) s.x = t.x = (low + high) / 2; else s.y = t.y = (low + high) / 2;
          return { d: `M${s.x} ${s.y}L${t.x} ${t.y}`, x: (s.x + t.x) / 2, y: (s.y + t.y) / 2, s, t };
        }
      }
      const knob = middle === 'across' ? { x: (s.x + t.x) / 2, y: s.y + (t.y - s.y) * bend } : middle && { x: s.x + (t.x - s.x) * bend, y: (s.y + t.y) / 2 };
      if (edge.bend !== undefined && middle) {
        const across = middle === 'across', half = across ? knob.y : knob.x, sign = Math.sign, corner = (a, b) => Math.min(8, Math.abs(a), Math.abs(b));
        const r1 = across ? corner(half - s.y, (t.x - s.x) / 2) : corner(half - s.x, (t.y - s.y) / 2), r2 = across ? corner(t.y - half, (t.x - s.x) / 2) : corner(t.x - half, (t.y - s.y) / 2);
        const d = across
          ? `M${s.x} ${s.y}V${half - sign(half - s.y) * r1}Q${s.x} ${half} ${s.x + sign(t.x - s.x) * r1} ${half}H${t.x - sign(t.x - s.x) * r2}Q${t.x} ${half} ${t.x} ${half + sign(t.y - half) * r2}V${t.y}`
          : `M${s.x} ${s.y}H${half - sign(half - s.x) * r1}Q${half} ${s.y} ${half} ${s.y + sign(t.y - s.y) * r1}V${t.y - sign(t.y - s.y) * r2}Q${half} ${t.y} ${half + sign(t.x - half) * r2} ${t.y}H${t.x}`;
        return { d, ...knob, s, t, knob, middle };
      }
      const off = (v) => (v >= 0 ? v / 2 : 6.25 * Math.sqrt(-v));
      const pull = (side, a, b) => ({ left: [a.x - off(a.x - b.x), a.y], right: [a.x + off(b.x - a.x), a.y], top: [a.x, a.y - off(a.y - b.y)], bottom: [a.x, a.y + off(b.y - a.y)] }[side]);
      const [ax, ay] = pull(one, s, t), [bx, by] = pull(two, t, s);
      return { d: `M${s.x} ${s.y}C${ax} ${ay} ${bx} ${by} ${t.x} ${t.y}`, x: (s.x + 3 * ax + 3 * bx + t.x) / 8, y: (s.y + 3 * ay + 3 * by + t.y) / 8, s, t, knob, middle };
    }

    const BUTTON = 'inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md p-1.5 transition disabled:opacity-30', IDLE = 'text-base-500 hover:bg-base-100 dark:text-base-400 dark:hover:bg-base-800', NOW = 'bg-base-100 text-base-900 dark:bg-base-800 dark:text-base-0';
    const LINE = html`<div class="mx-1 h-5 w-px shrink-0 bg-base-100 dark:bg-base-800"></div>`;
    const button = (name, label, inner, now, more) => html`<button type="button" class="${BUTTON} ${now ? NOW : IDLE}" aria-label="${label}" data-tip="${label}" ${name} ${more}>${inner}</button>`;
    const dot = (color) => html`<span class="size-3 rounded-full ${color ? '' : 'border border-base-400'}" style="${color && `background: ${paintOf(color)}`}"></span>`;

    function drawBoard(view, it, tab) {
      const root = T.el(html`<div class="flex h-full w-full flex-col"><div class="relative min-h-0 flex-1"><div class="board absolute inset-0 overflow-hidden outline-hidden" tabindex="0" role="application" aria-label="${it.title}" data-tool="select"><div class="board-world"></div><svg class="board-draft text-base-800 dark:text-base-200"></svg><div data-hint></div></div>
        <div data-pins class="canvas-comments pointer-events-none absolute inset-0 overflow-clip"></div>
        <div data-bar class="canvas-toolbar absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-8.5rem)] -translate-x-1/2 items-center gap-0.5 overflow-x-auto scrollbar-none rounded-xl border border-base-100 bg-base-0/90 p-1 backdrop-blur-sm dark:border-base-850 dark:bg-base-950/90"></div>
        <div class="absolute bottom-3 right-3 z-20 flex flex-col overflow-hidden rounded-lg border border-base-100 bg-base-0 dark:border-base-850 dark:bg-base-950">${[['plus', 'Zoom In', 'in'], ['b-minus', 'Zoom Out', 'out'], ['b-fit', 'Fit View', 'fit']].map(([glyph, label, act]) => html`<button type="button" class="flex size-6.5 items-center justify-center text-base-500 transition hover:bg-base-100 dark:text-base-400 dark:hover:bg-base-800" aria-label="${label}" data-zoom="${act}">${icon(glyph, 'size-3.5')}</button>`)}</div></div></div>`);
      const board = root.querySelector('.board'), world = root.querySelector('.board-world'), draft = root.querySelector('.board-draft'), hint = root.querySelector('[data-hint]'), pins = root.querySelector('[data-pins]'), bar = root.querySelector('[data-bar]');
      let tool = 'select', shape = 'rectangle', pen = 'pen', color = null, dashed = false, scale = 1;
      let picked = new Set(), hovered = null, landing = null, editing = null, inside = false, area = null, busy = false, last = null, undo = [], redo = [], openPin = null, newPin = null;
      it.edges.forEach((edge, i) => { edge.id = edge.id || 'e' + i; });
      const at = () => it.view || (it.view = { x: 0, y: 0, k: 1 }), fresh = (kind) => kind + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const nodeOf = (id) => it.nodes.find((node) => node.id === id), edgeOf = (id) => it.edges.find((edge) => edge.id === id);
      const placing = () => ['text', 'sticky', 'shape'].includes(tool), sizeNow = () => (tool === 'sticky' ? [96, 96] : [64, 36]);
      const local = (e) => { const r = board.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const toWorld = (p) => { const v = at(); return { x: (p.x - v.x) / v.k, y: (p.y - v.y) / v.k }; };

      // ── What it does to the canvas ──

      const copy = () => JSON.stringify([it.nodes, it.edges]);
      function put(text) { [it.nodes, it.edges] = JSON.parse(text); picked = new Set([...picked].filter((id) => nodeOf(id) || edgeOf(id))); it.at = Date.now(); T.save(); draw(); }
      function did(before) {
        // A free end goes with the last arrow that used it
        const used = new Set(it.edges.flatMap((e) => [e.from, e.to]));
        it.nodes = it.nodes.filter((n) => n.kind !== 'point' || used.has(n.id));
        if (before !== copy()) { undo.push(before); redo = []; it.at = Date.now(); T.save(); }
        draw();
      }
      function change(run) { const before = copy(); run(); did(before); }
      function travel(from, to) { if (from.length) { to.push(copy()); put(from.pop()); } }
      function remove(ids) {
        change(() => {
          const gone = new Set(ids);
          // What was drawn on a picture goes with it
          it.nodes.filter((n) => gone.has(n.id) && n.kind === 'file').forEach((file) => it.nodes.forEach((n) => { if (n.kind === 'ink' && within(n, file)) gone.add(n.id); }));
          it.nodes = it.nodes.filter((n) => !gone.has(n.id));
          it.edges = it.edges.filter((e) => !gone.has(e.id) && !gone.has(e.from) && !gone.has(e.to));
          picked = new Set();
        });
      }
      function add(node) { const id = fresh('n'); it.nodes.push({ id, color: 0, text: '', ...node }); return id; }
      const pointAt = (p) => add({ kind: 'point', x: Math.round(p.x), y: Math.round(p.y), w: 0, h: 0 });
      // The smallest box at a place, and which of its sides is the nearest
      function boxAt(p, but) {
        return it.nodes.filter((n) => isBox(n) && n.id !== but && p.x >= n.x && p.x <= n.x + n.w && p.y >= n.y && p.y <= n.y + n.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
      }
      function snapAt(p, but) {
        const node = boxAt(p, but);
        if (!node) return null;
        const side = SIDES.map((s) => ({ side: s, ...sideOf(node, s) })).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        return { ...side, id: node.id };
      }
      const styled = (e) => ({ ...e, ...(color ? { color } : {}), ...(dashed ? { dashed: true } : {}) });

      // ── Drawing it ──

      function place() {
        const { x, y, k } = at();
        world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
        board.style.backgroundSize = `${20 * k}px ${20 * k}px`;
        board.style.backgroundPosition = `${x}px ${y}px`;
        drawPins();
      }
      const arrows = () => it.edges.filter((e) => nodeOf(e.from) && nodeOf(e.to)).map((e) => ({ ...e, ...arrow(e, nodeOf(e.from), nodeOf(e.to), it.nodes) }));
      function draw() {
        const lines = arrows(), of = (test) => it.nodes.filter((n) => n.kind !== 'point' && test(n)).map((n) => box(n, n.id === editing));
        const paint = (e) => (picked.has(e.id) ? 'var(--pick)' : paintOf(e.color) || 'var(--edge)');
        T.fill(world, html`${of((n) => n.kind === 'group' || n.kind === 'file')}<svg class="board-arrows" aria-hidden="true">${lines.map((a, i) => html`<marker id="tip-${it.id}-${i}" viewBox="-10 -10 20 20" refX="0" refY="0" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M-7 -5L0 0L-7 5z" style="fill:${paint(a)}"></path></marker><path d="${a.d}" style="stroke:${paint(a)};stroke-width:${picked.has(a.id) ? 2 : 1.5};${a.dashed && 'stroke-dasharray:6 4'}"${a.toEnd === 'none' ? '' : html` marker-end="url(#tip-${it.id}-${i})"`}></path><path data-edge="${a.id}" d="${a.d}" stroke-width="${24 / at().k}"></path>`)}</svg>
          ${of((n) => isBox(n) && n.kind !== 'group' && n.kind !== 'file')}${of((n) => n.kind === 'ink')}
          ${lines.filter((a) => a.label || a.id === editing).map((a) => html`<div data-edge="${a.id}" class="board-label absolute rounded bg-base-0/90 px-1 text-[0.75rem] leading-4 whitespace-pre text-base-700 dark:bg-base-950/90 dark:text-base-300" style="left:${a.x}px;top:${a.y}px;transform:translate(-50%, -50%)">${a.id === editing ? html`<input aria-label="Text" value="${a.label}" size="${Math.max(4, (a.label || '').length)}" class="bg-transparent outline-hidden">` : a.label}</div>`)}<div class="board-ui"></div>`);
        // One that was made here is as large as its text
        let grew = false;
        it.nodes.forEach((n) => {
          const e = n.grow && n.id !== editing && world.querySelector(`[data-node="${n.id}"]`);
          if (!e || !e.offsetWidth || (e.offsetWidth === n.w && e.offsetHeight === n.h)) return;
          n.w = e.offsetWidth; n.h = e.offsetHeight; grew = true;
        });
        if (grew) { draw(); return; }
        ui();
        drawPins();
        tools();
      }
      // The frames, dots and handles over it
      function ui() {
        const layer = world.lastElementChild, lines = arrows(), mark = (cls, x, y, data, inner, style = '') => html`<div class="${cls}" style="left:${x}px;top:${y}px;${style}" ${data}>${inner}</div>`;
        world.querySelectorAll('.board-node').forEach((e) => e.classList.toggle('landing', !!landing && landing.id === e.dataset.node));
        const joined = lines.filter((e) => picked.has(e.id)).flatMap((e) => [e.from, e.to]);
        const dots = new Set([...picked, ...joined, hovered, landing && landing.id]), shown = it.nodes.filter((n) => isBox(n) && dots.has(n.id) && n.id !== editing);
        T.fill(layer, html`${area && html`<div class="board-area" data-area style="left:${area.x}px;top:${area.y}px;width:${area.w}px;height:${area.h}px${busy ? ';pointer-events:none' : ''}"></div>`}
          ${it.nodes.filter((n) => picked.has(n.id) && n.kind !== 'point' && n.id !== editing).map((n) => html`<div class="board-frame" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px"></div>${[['nw', 0, 0], ['ne', 1, 0], ['sw', 0, 1], ['se', 1, 1]].map(([c, x, y]) => mark('board-corner', n.x + n.w * x, n.y + n.h * y, html`data-corner="${c}" data-of="${n.id}"`, '', `cursor:${c === 'nw' || c === 'se' ? 'nwse' : 'nesw'}-resize`))}`)}
          ${shown.map((n) => SIDES.map((side) => mark(`board-side ${landing && landing.id === n.id && landing.side === side ? 'near' : ''}`, sideOf(n, side).x, sideOf(n, side).y, html`data-side="${side}" data-of="${n.id}"`)))}
          ${lines.filter((e) => picked.has(e.id) || hovered === e.id).map((e) => html`${mark('board-end', e.s.x, e.s.y, html`data-end="from" data-of="${e.id}"`)}${mark('board-end', e.t.x, e.t.y, html`data-end="to" data-of="${e.id}"`)}
            ${e.knob && mark('board-bend', e.knob.x, e.knob.y, html`data-bend="${e.middle}" data-of="${e.id}"`, '', e.middle === 'across' ? 'width:16px;height:6px;cursor:ns-resize' : 'width:6px;height:16px;cursor:ew-resize')}
            ${picked.has(e.id) && picked.size === 1 && !busy && mark('flex items-center rounded-lg border border-base-100 bg-base-0 p-0.5 dark:border-base-850 dark:bg-base-950', e.x, e.y, '', html`<button type="button" data-drop="${e.id}" class="inline-flex size-6 items-center justify-center rounded-md text-base-500 transition hover:bg-base-100 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-800 dark:hover:text-base-0" aria-label="Delete">${icon('n-delete', 'size-3.5')}</button>`, 'transform:translate(-50%, calc(-100% - 20px))')}`)}`);
      }
      function pick(ids, more) {
        const next = more ? new Set(picked) : new Set();
        ids.forEach((id) => (more && picked.has(id) ? next.delete(id) : next.add(id)));
        const same = next.size === picked.size && [...next].every((id) => picked.has(id));
        picked = next;
        area = null;
        if (!same) draw(); else ui();
      }

      // ── The toolbar ──

      function tools() {
        const many = ['group', 'arrow', 'line'], isShape = tool === 'shape' || many.includes(tool), shapeNow = many.includes(tool) ? tool : shape, isPen = PENS[tool] !== undefined;
        const tooled = (id, label, name = id) => button(html`data-tool-is="${id}" aria-pressed="${String(tool === id)}"`, label, icon('b-' + name, 'size-3.5'), tool === id);
        const more = (name, label) => html`<button type="button" class="inline-flex h-7 w-3.5 items-center justify-center rounded-md transition ${IDLE}" aria-label="${label}" data-more-of="${name}">${icon('down', 'size-2.5')}</button>`;
        const key = JSON.stringify([tool, shape, pen, color, dashed, scale, undo.length > 0, redo.length > 0]);
        if (bar.dataset.key === key) return;
        const left = bar.scrollLeft, focus = bar.contains(document.activeElement) && document.activeElement.getAttribute('aria-label');
        bar.dataset.key = key;
        T.fill(bar, html`${tooled('select', 'Select')}${tooled('hand', 'Hand')}${T.has('Comments') && tooled('comment', 'Comment')}${LINE}${tooled('text', 'Text')}${tooled('sticky', 'Sticky note')}
          <div class="flex items-center">${button(html`data-shape="${shapeNow}" aria-pressed="${String(isShape)}"`, SHAPES[shapeNow], icon('b-' + shapeNow, 'size-3.5'), isShape)}${more('shapes', 'Shapes')}</div>
          <div class="flex items-center">${button(html`data-pen="${pen}" aria-pressed="${String(isPen)}"`, PENS[pen], icon('b-' + pen, 'size-3.5'), isPen)}${more('pens', 'Pens')}</div>
          ${button(html`data-act="image"`, 'Image', icon('b-image', 'size-3.5'))}${LINE}
          ${button(html`data-more-of="colors"`, 'Color', dot(color))}${button(html`data-more-of="widths"`, 'Pen width', html`<span class="w-3.5 rounded-full bg-current" style="height: ${scale * 2}px;"></span>`)}
          ${button(html`data-act="dashed" aria-pressed="${String(dashed)}"`, 'Dashed', icon('b-dashed', 'size-3.5'), dashed)}${LINE}
          ${button(html`data-act="undo"`, 'Undo', icon('b-undo', 'size-3.5'), false, undo.length ? '' : raw('disabled'))}${button(html`data-act="redo"`, 'Redo', icon('b-redo', 'size-3.5'), false, redo.length ? '' : raw('disabled'))}`);
        bar.scrollLeft = left;
        if (focus) { const same = bar.querySelector(`[aria-label="${focus}"]`); if (same) same.focus({ preventScroll: true }); }
      }
      function setTool(name) { tool = board.dataset.tool = name; T.fill(hint, ''); if (name !== 'select') { hovered = null; ui(); } tools(); }
      const pickShape = (id) => { if (['group', 'arrow', 'line'].includes(id)) setTool(id); else { shape = id; setTool('shape'); tools(); } };
      const pickPen = (id) => { pen = id; setTool(id); };
      function style(changes) { change(() => [...it.nodes, ...it.edges].forEach((one) => { if (picked.has(one.id)) Object.assign(one, changes); })); }
      const setColor = (to) => { color = to; style({ color: to || 0 }); tools(); };
      const POPUPS = {
        shapes: () => html`<div class="grid gap-0.5" style="grid-template-columns: repeat(4, minmax(0, 1fr));">${Object.keys(SHAPES).map((id) => button(html`data-shape="${id}"`, SHAPES[id], icon('b-' + id, 'size-3.5'), tool === id || (tool === 'shape' && shape === id)))}</div>`,
        pens: () => html`<div class="flex gap-0.5">${Object.keys(PENS).map((id) => button(html`data-pen="${id}"`, PENS[id], icon('b-' + id, 'size-3.5'), tool === id))}</div>`,
        colors: () => html`<div class="flex items-center gap-0.5">${button(html`data-color=""`, 'No color', dot(null), !color)}${Object.keys(COLORS).map((key) => button(html`data-color="${key}"`, 'Color', dot(key), color === key))}<label class="${BUTTON} ${color && !COLORS[color] ? NOW : IDLE} cursor-pointer" data-tip="Custom color"><span class="size-3 rounded-full" style="background: conic-gradient(${Object.values(COLORS).join()}, ${COLORS[1]});"></span><input type="color" class="sr-only" aria-label="Custom color" value="${paintOf(color) || '#000000'}"></label></div>`,
        widths: () => html`<div class="flex items-center gap-0.5">${[[1, 'Thin'], [2, 'Medium'], [4, 'Thick']].map(([to, label]) => button(html`data-width="${to}"`, label, html`<span class="w-3.5 rounded-full bg-current" style="height: ${to * 2}px;"></span>`, scale === to))}</div>`,
      };
      T.on(bar, 'click', '[data-more-of]', (b) => T.popup(b, (pop) => {
        T.fill(pop, POPUPS[b.dataset.moreOf]());
        T.on(pop, 'click', 'button', ({ dataset: d }) => {
          T.closeMenu();
          if (d.shape) pickShape(d.shape); else if (d.pen) pickPen(d.pen); else if (d.color !== undefined) setColor(d.color || null); else {
            scale = Number(d.width);
            change(() => it.nodes.forEach((n) => { if (picked.has(n.id) && n.kind === 'ink') n.width = INK[n.tool] * scale; }));
            tools();
          }
        });
        T.on(pop, 'change', 'input', (field) => { T.closeMenu(); setColor(field.value); });
      }, { align: 'start', side: 'top', gap: 8, cls: 'p-1', label: b.getAttribute('aria-label') }));
      T.on(bar, 'click', '[data-tool-is]', (b) => setTool(b.dataset.toolIs));
      T.on(bar, 'click', '[data-shape]', (b) => pickShape(b.dataset.shape));
      T.on(bar, 'click', '[data-pen]', (b) => pickPen(b.dataset.pen));
      T.on(bar, 'click', '[data-act]', (b) => ({
        undo: () => travel(undo, redo), redo: () => travel(redo, undo),
        dashed() { dashed = !dashed; style({ dashed }); tools(); },
        image() { file('image/*', true, (files) => images(files, middle())); },
      })[b.dataset.act]());
      bar.addEventListener('wheel', (e) => { if (e.deltaY) { e.preventDefault(); bar.scrollLeft += e.deltaY; } }, { passive: false });

      // ── Zooming ──

      // Never closer than 100%, as there
      function fit() {
        if (!board.clientWidth || !it.nodes.length) return;
        const xs = it.nodes.flatMap((n) => [n.x, n.x + n.w]), ys = it.nodes.flatMap((n) => [n.y - (n.kind === 'group' ? 24 : 0), n.y + n.h]), left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left, h = Math.max(...ys) - top;
        const free = board.clientHeight - 56, k = Math.min(1, board.clientWidth * 0.92 / w, free * 0.94 / h);
        it.view = { k, x: (board.clientWidth - w * k) / 2 - left * k, y: (free - h * k) / 2 - top * k + 4 };
        it.fitted = true;
        place();
        T.save();
      }
      function look(view) { it.view = view; it.fitted = false; place(); T.save(); }

      // The canvases that come with the mock keep to their boxes in every font and size. Where a text
      // needs more room, its row or column gets wider, and everything after it moves on
      const given = (T.contents.canvases.find((one) => one.id === it.id) || { nodes: [] }).nodes.map((n) => n.id + n.text);
      let roomFor = '';
      function stretch(at, size, needs) {
        const ends = [...new Set(it.nodes.flatMap((n) => [n[at], n[at] + n[size]]))].sort((a, b) => a - b), to = new Map([[ends[0], ends[0]]]);
        ends.slice(1).forEach((end, i) => {
          const from = ends[i], more = Math.max(1, ...needs.filter(({ n }) => n[at] <= from && n[at] + n[size] >= end).map(({ n, need }) => need / n[size]));
          to.set(end, to.get(from) + (end - from) * more);
        });
        it.nodes.forEach((n) => { const a = to.get(n[at]), b = to.get(n[at] + n[size]); n[at] = Math.round(a); n[size] = Math.round(b) - n[at]; });
      }
      function room() {
        const css = getComputedStyle(world.querySelector('.board-node') || world), key = css.fontFamily + css.fontSize;
        if (!given.length || !board.clientWidth || busy || editing || key === roomFor) return;
        roomFor = key;
        let grew = false;
        [['x', 'w', 'offsetWidth', 'paddingLeft', 'paddingRight'], ['y', 'h', 'offsetHeight', 'paddingTop', 'paddingBottom']].forEach(([at, size, own, one, two]) => {
          const needs = it.nodes.filter((n) => isBox(n) && !['group', 'file'].includes(n.kind) && given.includes(n.id + n.text)).map((n) => {
            const inner = world.querySelector(`[data-node="${n.id}"] > div`), pad = getComputedStyle(inner), all = [...inner.children].filter((c) => c.localName !== 'svg').map((c) => c[own]);
            return { n, need: (size === 'h' ? all.reduce((a, b) => a + b, 0) : Math.max(...all)) + parseFloat(pad[one]) + parseFloat(pad[two]) + 4 };
          }).filter(({ n, need }) => need > n[size]);
          if (!needs.length) return;
          grew = true;
          stretch(at, size, needs);
          draw();
        });
        if (grew) { T.save(); if (it.fitted !== false) fit(); }
      }
      function zoom(by, x = board.clientWidth / 2, y = board.clientHeight / 2) {
        const v = at(), k = Math.min(4, Math.max(0.05, v.k * by));
        look({ k, x: x - (x - v.x) * k / v.k, y: y - (y - v.y) * k / v.k });
      }
      const middle = () => toWorld({ x: board.clientWidth / 2, y: board.clientHeight / 2 });

      // ── Writing: on a box, over a group and on an arrow ──

      function write(id) {
        const one = nodeOf(id) || edgeOf(id), key = nodeOf(id) ? 'text' : 'label';
        if (!one || ['ink', 'file', 'point'].includes(one.kind)) return;
        editing = id;
        draw();
        const field = world.querySelector('textarea, .board-node input, .board-label input'), was = one[key] || '';
        const measure = () => {
          if (field.localName === 'input') { field.size = Math.max(4, field.value.length); return; }
          const lines = field.value.split('\n');
          field.rows = lines.length;
          field.cols = Math.max(4, ...lines.map((line) => line.length));
          if (one.grow) return;
          field.style.width = one.w - 26 + 'px';
          field.style.height = '';
          field.style.height = field.scrollHeight + 'px';
        };
        measure();
        field.focus({ preventScroll: true });
        field.select();
        field.addEventListener('input', measure);
        field.addEventListener('pointerdown', (e) => e.stopPropagation());
        field.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Escape') { field.value = was; field.blur(); } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); field.blur(); }
        });
        field.addEventListener('blur', () => {
          if (editing !== id) return;
          editing = null;
          const text = field.value;
          change(() => { one[key] = text; });
          // What doesn't fit any more makes its box higher
          const inner = !one.grow && one.kind !== 'group' && key === 'text' && world.querySelector(`[data-node="${id}"] > div`);
          if (text !== was && inner && inner.scrollHeight > inner.offsetHeight) { one.h = inner.scrollHeight; T.save(); draw(); }
        });
      }

      // ── The pointer ──

      const ghost = (p) => {
        const k = at().k, [w, h] = sizeNow(), outline = tool === 'shape' && OUTLINES[shape], look = paintOf(color || 3);
        T.fill(hint, html`<div class="pointer-events-none absolute z-10 flex items-center justify-center text-base-400 dark:text-base-500 ${outline ? '' : 'border border-dashed border-base-400 dark:border-base-600'} ${tool === 'sticky' ? 'rounded-md' : tool === 'text' ? '' : /ellipse|pill/.test(shape) ? 'rounded-full' : 'rounded-lg'}" style="left:${p.x}px;top:${p.y}px;transform:translate(-50%, -50%);width:${w * k}px;height:${h * k}px;${tool === 'sticky' && `background:${look}2e;border-color:${look}`}">${outline ? html`<svg class="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${outline}" fill="none" stroke="currentColor" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"></path></svg>` : tool === 'text' ? icon('b-text', 'size-3.5') : tool === 'shape' && shape === 'person' ? icon('b-person', 'size-3.5') : ''}</div>`);
      };
      const rect = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) });
      function sketch(points) {
        const paint = paintOf(color) || (tool === 'highlighter' ? COLORS[3] : 'currentColor'), a = points[0], b = points[points.length - 1], r = rect(a, b), stroke = raw(`fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="${paint}"`);
        const box = (rx, more = '') => html`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${rx}" ry="${shape === 'ellipse' && tool === 'shape' ? r.h / 2 : rx}" ${stroke} ${raw(more)}></rect>`;
        T.fill(draft, tool === 'pen' || tool === 'highlighter' ? html`<path d="${inkPath(points.map((p) => [p.x, p.y]))}" ${stroke} stroke-width="${INK[tool] * scale * at().k}" opacity="${tool === 'highlighter' ? 0.35 : 1}"></path>`
          : tool === 'arrow' || tool === 'line' ? html`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" ${stroke} stroke-width="2"${dashed ? raw(' stroke-dasharray="8 6"') : ''}></path>`
            : tool === 'shape' && OUTLINES[shape] ? html`<svg x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible"><path d="${OUTLINES[shape]}" ${stroke} vector-effect="non-scaling-stroke"></path></svg>`
              : tool === 'shape' && /ellipse|pill/.test(shape) ? box(shape === 'ellipse' ? r.w / 2 : Math.min(r.w, r.h) / 2) : box(12, 'stroke-dasharray="4 4"'));
      }
      function erase(p) {
        let hit = false;
        const nodes = it.nodes.flatMap((n) => {
          if (n.kind !== 'ink') return [n];
          const left = n.strokes.filter((stroke) => toInk({ x: p.x - n.x, y: p.y - n.y }, stroke) > inkWidth(n) + 3);
          if (left.length === n.strokes.length) return [n];
          hit = true;
          return left.length ? [{ ...n, ...inkBox(left.map((stroke) => stroke.map(([x, y]) => [x + n.x, y + n.y]))) }] : [];
        });
        if (hit) { it.nodes = nodes; draw(); }
      }
      // Follows the pointer until it is let go. `over` gets whether it has moved, and whether it was broken off
      function follow(e, move, over) {
        board.setPointerCapture(e.pointerId);
        busy = true;
        let moved = false;
        const run = (ev) => {
          if (ev.pointerId !== e.pointerId || (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 2)) return;
          moved = true;
          move(ev, (ev.clientX - e.clientX) / at().k, (ev.clientY - e.clientY) / at().k);
        };
        const up = (ev) => {
          ['pointerup', 'pointercancel'].forEach((type) => board.removeEventListener(type, up));
          board.removeEventListener('pointermove', run);
          board.classList.remove('moving');
          busy = false;
          over(ev, moved && ev.type === 'pointerup');
        };
        board.addEventListener('pointermove', run);
        ['pointerup', 'pointercancel'].forEach((type) => board.addEventListener(type, up));
      }

      // A tool draws on the board, whatever lies below the pointer
      function useTool(e) {
        const before = copy(), points = [local(e)];
        // Between two places of the pointer, too
        const rub = (from, to) => { const n = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 3) || 1; for (let i = 1; i <= n; i++) erase(toWorld({ x: from.x + (to.x - from.x) * i / n, y: from.y + (to.y - from.y) * i / n })); };
        T.fill(hint, '');
        if (tool === 'eraser') erase(toWorld(points[0]));
        follow(e, (ev) => {
          if (tool === 'eraser') { const now = local(ev); rub(points[0], now); points[0] = now; return; }
          if (tool === 'comment') return;
          const now = local(ev);
          if (tool === 'pen' || tool === 'highlighter') points.push(...((ev.getCoalescedEvents && ev.getCoalescedEvents()) || []).map(local), now); else points[1] = now;
          if (tool === 'arrow' || tool === 'line') { landing = snapAt(toWorld(now)); ui(); }
          sketch(points);
        }, (ev, moved) => {
          T.fill(draft, '');
          landing = null;
          const [a, b] = [toWorld(points[0]), toWorld(points[points.length - 1])], r = rect(a, b), own = color ? { color } : {};
          if (ev.type === 'pointercancel') { put(before); return; }
          if (tool === 'eraser') { did(before); return; }
          if (tool === 'comment') { setTool('select'); startPin(a); return; }
          if (tool === 'pen' || tool === 'highlighter') {
            const stroke = points.map(toWorld).map((p) => [p.x, p.y]);
            add({ kind: 'ink', tool, ...inkBox([stroke.length > 1 ? stroke : [stroke[0], stroke[0]]]), width: INK[tool] * scale, color: color || (tool === 'highlighter' ? 3 : 0), dashed });
            did(before);
            return;
          }
          if (tool === 'arrow' || tool === 'line') {
            if (moved) {
              const from = boxAt(a), to = snapAt(b), end = tool === 'arrow' ? {} : { toEnd: 'none' }, one = from ? from.id : pointAt(a), two = to ? to.id : pointAt(b);
              if (one !== two) it.edges.push(styled({ id: fresh('e'), from: one, to: two, ...(to ? { toSide: to.side } : {}), ...end }));
            }
            did(before);
            return;
          }
          if (tool === 'group' && !moved) return;
          const [w, h] = sizeNow(), kind = tool === 'shape' ? (shape === 'rectangle' ? '' : shape) : tool;
          const id = add({ kind, ...own, ...(moved ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.max(Math.round(r.w), tool === 'group' ? 8 : w), h: Math.max(Math.round(r.h), tool === 'group' ? 8 : h) } : { x: Math.round(a.x - w / 2), y: Math.round(a.y - h / 2), w, h }), ...(kind === 'group' ? {} : { grow: true }) });
          if (tool === 'group') it.nodes.unshift(it.nodes.pop());
          setTool('select');
          picked = new Set([id]);
          did(before);
          write(id);
        });
      }

      function moveNodes(e, ids, clicked) {
        const before = copy(), chosen = it.nodes.filter((n) => ids.has(n.id)), along = new Set(chosen);
        // A group takes along what stands in it, and a picture what is drawn on it
        chosen.forEach((box) => { if (box.kind === 'group' || box.kind === 'file') it.nodes.forEach((n) => { if (within(n, box) && (box.kind === 'group' || n.kind === 'ink')) along.add(n); }); });
        const from = [...along].map((n) => [n, n.x, n.y]), zone = area && { ...area };
        follow(e, (ev, dx, dy) => {
          from.forEach(([n, x, y]) => { n.x = Math.round(x + dx); n.y = Math.round(y + dy); });
          if (zone) area = { ...zone, x: zone.x + dx, y: zone.y + dy };
          draw();
        }, (ev, moved) => { if (moved) did(before); else clicked(); });
      }
      function resize(e, node, corner) {
        const before = copy(), was = { ...node }, [least, low] = node.kind === 'ink' ? [1, 1] : node.kind === 'sticky' ? [96, 96] : [16, 16];
        follow(e, (ev, dx, dy) => {
          const left = corner.includes('w'), top = corner.includes('n');
          const w = Math.max(least, was.w + (left ? -dx : dx)), h = Math.max(low, was.h + (top ? -dy : dy));
          Object.assign(node, { w: Math.round(w), h: Math.round(h), x: Math.round(left ? was.x + was.w - w : was.x), y: Math.round(top ? was.y + was.h - h : was.y) });
          if (node.kind === 'ink') node.strokes = was.strokes.map((s) => s.map(([x, y]) => [tenth(x * w / was.w), tenth(y * h / was.h)]));
          draw();
        }, () => did(before));
      }
      // From a dot on a side to another box, or an end of an arrow to where it should be
      function connect(e, from, side) {
        const before = copy(), start = sideOf(from, side);
        follow(e, (ev) => {
          const p = toWorld(local(ev)), v = at(), to = landing = snapAt(p, from.id), end = to || p;
          ui();
          T.fill(draft, html`<path d="M${start.x * v.k + v.x} ${start.y * v.k + v.y}L${end.x * v.k + v.x} ${end.y * v.k + v.y}" fill="none" style="stroke:var(--edge)" stroke-width="1.5"></path>`);
        }, (ev, moved) => {
          const p = toWorld(local(ev)), to = snapAt(p, from.id), id = fresh('e');
          landing = null;
          T.fill(draft, '');
          if (moved && boxAt(p) !== from) { it.edges.push(styled({ id, from: from.id, fromSide: side, to: to ? to.id : pointAt(p), ...(to ? { toSide: to.side } : {}) })); picked = new Set([id]); }
          did(before);
        });
      }
      function moveEnd(e, edge, end) {
        const before = copy(), other = edge[end === 'from' ? 'to' : 'from'], old = edge[end], point = nodeOf(old).kind === 'point';
        const spot = point ? old : null, free = { id: spot || fresh('n'), kind: 'point', color: 0, text: '', x: 0, y: 0, w: 0, h: 0 };
        picked = new Set([edge.id]);
        follow(e, (ev) => {
          const p = toWorld(local(ev));
          landing = snapAt(p, other);
          const to = landing || p;
          if (!nodeOf(free.id)) it.nodes.push(free);
          Object.assign(nodeOf(free.id), { x: Math.round(to.x), y: Math.round(to.y) });
          edge[end] = free.id;
          if (landing) edge[end + 'Side'] = landing.side; else delete edge[end + 'Side'];
          draw();
        }, () => { if (landing) edge[end] = landing.id; landing = null; did(before); });
      }
      function bendIt(e, edge, middle) {
        const before = copy(), { s, t } = arrow(edge, nodeOf(edge.from), nodeOf(edge.to), it.nodes);
        follow(e, (ev) => {
          const p = toWorld(local(ev)), span = middle === 'across' ? t.y - s.y : t.x - s.x;
          if (span) edge.bend = Math.round((middle === 'across' ? p.y - s.y : p.x - s.x) / span * 1000) / 1000;
          draw();
        }, () => { if (edge.bend === 0.5) delete edge.bend; did(before); });
      }

      board.addEventListener('pointerdown', (e) => {
        if (e.button > 1 || e.target.closest('a, input, textarea')) return;
        if (e.target.closest('[data-drop]')) return;
        board.focus({ preventScroll: true });
        closePin();
        if (e.button === 1 || tool === 'hand') {
          const v = { ...at() };
          e.preventDefault();
          board.classList.add('moving');
          follow(e, (ev) => look({ ...v, x: v.x + ev.clientX - e.clientX, y: v.y + ev.clientY - e.clientY }), () => {});
          return;
        }
        if (tool !== 'select') { useTool(e); return; }
        const hit = (name) => e.target.closest(`[data-${name}]`), more = e.shiftKey || e.ctrlKey || e.metaKey, p = toWorld(local(e));
        const twice = last && e.timeStamp - last.time < 450 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 6;
        last = { time: twice ? 0 : e.timeStamp, x: e.clientX, y: e.clientY };
        const part = hit('corner') || hit('side') || hit('end') || hit('bend');
        if (part) {
          const { of, corner, side, end, bend } = part.dataset;
          if (corner) resize(e, nodeOf(of), corner); else if (side) connect(e, nodeOf(of), side); else if (end) moveEnd(e, edgeOf(of), end); else bendIt(e, edgeOf(of), bend);
          return;
        }
        if (hit('area')) { moveNodes(e, picked, () => { const node = boxAt(p); pick(node ? [node.id] : []); }); return; }
        const line = hit('edge'), node = hit('node');
        if (line || node) {
          const id = line ? line.dataset.edge : node.dataset.node, had = picked.has(id);
          if (!had || more) pick([id], more);
          if (line) { follow(e, () => {}, () => { if (twice) write(id); }); return; }
          moveNodes(e, picked, () => { if (twice) write(id); else if (had && !more && picked.size > 1) pick([id]); });
          return;
        }
        if (!more) pick([]);
        // Dragging over an empty place picks all that is wholly in it
        const kept = new Set(picked);
        follow(e, (ev) => {
          area = rect(p, toWorld(local(ev)));
          const inside = it.nodes.filter((n) => n.kind !== 'point' && within(n, area)).map((n) => n.id);
          picked = new Set([...kept, ...inside, ...it.edges.filter((edge) => inside.includes(edge.from) || inside.includes(edge.to)).map((edge) => edge.id)]);
          ui();
        }, (ev, moved) => {
          const nodes = it.nodes.filter((n) => picked.has(n.id));
          area = null;
          if (moved && nodes.length > 1) {
            const x = Math.min(...nodes.map((n) => n.x)), y = Math.min(...nodes.map((n) => n.y));
            area = { x, y, w: Math.max(...nodes.map((n) => n.x + n.w)) - x, h: Math.max(...nodes.map((n) => n.y + n.h)) - y };
          }
          draw();
        });
      });
      board.addEventListener('pointermove', (e) => {
        if (busy) return;
        if (placing()) { ghost(local(e)); return; }
        if (tool !== 'select') return;
        const hit = e.target.closest('[data-of], [data-edge], [data-node]'), now = hit && !e.buttons ? hit.dataset.of || hit.dataset.edge || hit.dataset.node : null;
        if (now !== hovered) { hovered = now; ui(); }
      });
      const stage = board.parentElement;
      stage.addEventListener('pointerenter', () => { inside = true; });
      stage.addEventListener('pointerleave', () => { inside = false; T.fill(hint, ''); if (hovered && !busy) { hovered = null; ui(); } });
      T.on(board, 'click', '[data-drop]', (b) => remove([b.dataset.drop]));
      // A press of the wheel would start the browser's own scrolling
      board.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
      board.addEventListener('wheel', (e) => {
        e.preventDefault();
        const p = local(e), v = at();
        if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY / 300), p.x, p.y);
        else look({ ...v, x: v.x - (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX), y: v.y - (e.shiftKey && !e.deltaX ? 0 : e.deltaY) });
      }, { passive: false });

      // ── Keys, what is pasted and what is dropped ──

      const listens = (e) => root.isConnected && board.offsetParent && (inside || board.contains(document.activeElement)) && !e.target.closest?.('input, textarea, select, [contenteditable=true]') && !document.querySelector('.tdp-modal, .tdp-menu');
      const keys = (e) => {
        if (!root.isConnected) { document.removeEventListener('keydown', keys); document.removeEventListener('paste', paste); return; }
        if (!listens(e)) return;
        const key = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
        if (mod && key === 'z') { e.preventDefault(); if (e.shiftKey) travel(redo, undo); else travel(undo, redo); } else if (mod && key === 'y') { e.preventDefault(); travel(redo, undo); } else if (key === 'escape') { setTool('select'); closePin(); } else if (key === 'delete' || key === 'backspace') {
          if (!picked.size) return;
          e.preventDefault();
          remove([...picked]);
        } else if (!mod && !e.altKey && KEYS[key] && (key !== 'c' || T.has('Comments'))) { e.preventDefault(); setTool(KEYS[key]); if (key === 'p') pen = 'pen'; if (key === 'e') pen = 'eraser'; tools(); }
      };
      const paste = (e) => {
        if (!listens(e)) return;
        const files = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/')), text = e.clipboardData.getData('text/plain').trim(), p = middle();
        if (!files.length && !text) return;
        e.preventDefault();
        if (files.length) { images(files, p); return; }
        change(() => { add({ kind: 'sticky', text, x: Math.round(p.x - 48), y: Math.round(p.y - 48), w: 96, h: 96, color: 0, grow: true }); });
      };
      document.addEventListener('keydown', keys);
      document.addEventListener('paste', paste);
      board.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); });
      board.addEventListener('drop', (e) => {
        const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
        if (!files.length) return;
        e.preventDefault();
        images(files, toWorld(local(e)));
      });
      function file(accept, multiple, take) {
        const input = Object.assign(document.createElement('input'), { type: 'file', accept, multiple });
        input.addEventListener('change', () => take([...input.files]));
        input.click();
      }
      // A picture stays in the page, so a large one is kept smaller
      async function images(files, p) {
        setTool('select');
        for (const one of files) {
          const picture = new Image(), url = URL.createObjectURL(one);
          picture.src = url;
          try { await picture.decode(); } catch (e) { T.toast('This picture can’t be shown', 'error'); continue; } finally { URL.revokeObjectURL(url); }
          const small = Math.min(1, 1000 / Math.max(picture.naturalWidth, picture.naturalHeight)), sheet = Object.assign(document.createElement('canvas'), { width: Math.max(1, picture.naturalWidth * small), height: Math.max(1, picture.naturalHeight * small) });
          sheet.getContext('2d').drawImage(picture, 0, 0, sheet.width, sheet.height);
          const k = Math.min(1, board.clientWidth / at().k / picture.naturalWidth, board.clientHeight / at().k / picture.naturalHeight), w = Math.round(picture.naturalWidth * k), h = Math.round(picture.naturalHeight * k);
          change(() => { add({ kind: 'file', src: sheet.toDataURL(one.type === 'image/jpeg' ? 'image/jpeg' : 'image/png'), text: one.name, x: Math.round(p.x - w / 2), y: Math.round(p.y - h / 2), w, h }); });
          p = { x: p.x + w, y: p.y };
        }
      }

      // ── Comments, after CanvasComments.svelte. The thread is the one of a task ──

      const { comment, composer, start, reply } = T.commentView, comments = () => it.comments || (it.comments = []);
      const spot = (pin) => { const node = pin.node && nodeOf(pin.node); return pin.node ? node && { x: node.x + pin.x * node.w, y: node.y + pin.y * node.h } : pin.x === undefined ? null : pin; };
      const told = () => T.comments.changed('canvas:' + it.id);
      window.addEventListener('tdp:comments', (e) => { if (root.isConnected && e.detail === 'canvas:' + it.id) drawPins(true); });
      window.addEventListener('tdp:pin', (e) => { if (!root.isConnected || e.detail.on !== 'canvas:' + it.id) return; closePin(); openPin = e.detail.id; const p = spot(comments().find((c) => c.id === openPin) || {}), v = at(); if (p) look({ ...v, x: board.clientWidth / 2 - p.x * v.k, y: board.clientHeight / 3 - p.y * v.k }); drawPins(true); });
      const every = (list) => list.flatMap((c) => [c, ...every(c.replies)]);
      function closePin() { if (!openPin && !newPin) return; openPin = newPin = null; reply(null); drawPins(true); }
      function startPin(p) {
        const node = boxAt(p);
        openPin = null;
        newPin = node ? { node: node.id, x: (p.x - node.x) / node.w, y: (p.y - node.y) / node.h } : { x: p.x, y: p.y };
        drawPins(true);
        pins.querySelector('.tiptap').focus({ preventScroll: true });
      }
      function drawPins(anew) {
        const v = at(), show = T.has('Comments') ? [...comments(), ...(newPin ? [{ ...newPin, id: '', who: T.me }] : [])] : [], here = (p) => ({ x: p.x * v.k + v.x, y: p.y * v.k + v.y });
        pins.querySelectorAll('[data-pin]').forEach((e) => e.remove());
        let card = pins.querySelector('[data-card]');
        const open = newPin || comments().find((c) => c.id === openPin);
        show.forEach((c) => {
          const p = spot(c);
          if (!p) return;
          const { x, y } = here(p), is = c.id === (openPin || '');
          pins.prepend(T.el(html`<button type="button" data-pin="${c.id}" class="pointer-events-auto absolute top-0 left-0 rounded-full rounded-bl-none border bg-base-0 p-0.5 shadow-sm transition-colors dark:bg-base-900 ${is ? 'border-base-400 dark:border-base-500' : 'border-base-200 hover:border-base-400 dark:border-base-700 dark:hover:border-base-500'}" style="transform: translate(${x}px, ${y}px) translateY(-100%);" aria-label="Comment: ${c.who}" aria-expanded="${String(is)}">${T.avatar(c.who, 'size-5 shrink-0')}</button>`));
        });
        if ((!open || anew) && card) { card.remove(); card = null; }
        if (!open || !spot(open)) return;
        if (!card) {
          card = T.el(html`<div data-card class="absolute top-0 left-0 z-10 flex max-h-full w-88 max-w-full p-2"><div role="dialog" aria-label="Comments" tabindex="-1" class="pointer-events-auto max-h-96 min-w-0 flex-1 cursor-auto overflow-y-auto rounded-2xl border border-base-100/50 bg-base-0 shadow-lg dark:border-base-800/50 dark:bg-base-900">${newPin ? html`<div class="p-2">${composer('')}</div>` : html`${comment(open)}${reply() ? '' : html`<div class="p-2">${composer(open.id)}</div>`}`}</div></div>`);
          pins.append(card);
          card.querySelectorAll('[data-composer]').forEach(start);
        }
        const { x, y } = here(spot(open)), clamp = (value, size, room) => Math.max(0, Math.min(value, room - size));
        card.style.transform = `translate(${clamp(x, card.offsetWidth, board.clientWidth)}px, ${clamp(y, card.offsetHeight, board.clientHeight - 56)}px)`;
      }
      T.on(pins, 'click', '[data-pin]', (b) => { if (!b.dataset.pin) return; const id = b.dataset.pin; closePin(); openPin = id; drawPins(true); });
      T.on(pins, 'click', '[data-say]', (b) => {
        const where = b.closest('[data-composer]'), field = where.querySelector('.tiptap'), one = { id: fresh('c'), who: T.me, at: Date.now(), body: field.innerHTML, reacts: [], replies: [] };
        if (!field.textContent.trim()) return;
        if (newPin) { comments().push({ ...one, ...newPin }); newPin = null; openPin = one.id; } else {
          const to = every(comments()).find((c) => c.id === where.dataset.composer), edit = reply();
          if (edit && edit.edit) to.body = one.body; else to.replies.push(one);
        }
        reply(null);
        told();
      });
      const commentAt = (b) => every(comments()).find((c) => c.id === b.closest('[data-comment]').dataset.comment);
      T.on(pins, 'click', '[data-answer]', (b) => { const { id } = commentAt(b), now = reply(); reply(id === openPin || (now && now.id === id) ? null : { id }); drawPins(true); pins.querySelector('.tiptap').focus({ preventScroll: true }); });
      pins.addEventListener('tdp:answered', () => drawPins(true));
      T.on(pins, 'click', '[data-say-more]', (b) => {
        const c = commentAt(b);
        T.menu(b, [
          ...(c.who === T.me ? [{ label: 'Edit', icon: 'p-pencil', run: () => { reply({ id: c.id, edit: true }); drawPins(true); } }, '-'] : []),
          { label: 'Delete', icon: 'p-bin', run: () => T.confirm('Delete comment?', 'This cannot be undone. Replies will remain visible.', () => {
            const take = (list) => { const i = list.indexOf(c); if (i < 0) list.forEach((other) => take(other.replies)); else if (c.replies.length) c.gone = true; else list.splice(i, 1); };
            take(comments());
            if (!comments().some((one) => one.id === openPin)) openPin = null;
            told();
          }) },
        ], { cls: 'min-w-36' });
      });
      pins.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closePin(); } });

      // ── To a file and from one ──

      function toJson() {
        const kept = it.nodes.filter(isBox), known = new Set(kept.map((n) => n.id));
        return JSON.stringify({
          nodes: kept.map((n) => ({ id: n.id, x: n.x, y: n.y, width: n.w, height: n.h, ...(n.color ? { color: String(n.color) } : {}), ...(n.kind === 'group' ? { type: 'group', label: n.text } : n.kind === 'file' ? { type: 'file', file: n.src } : { type: 'text', text: [n.text, n.link].filter(Boolean).join('\n') }) })),
          edges: it.edges.filter((e) => known.has(e.from) && known.has(e.to)).map((e) => ({ id: e.id, fromNode: e.from, toNode: e.to, ...(e.fromSide ? { fromSide: e.fromSide } : {}), ...(e.toSide ? { toSide: e.toSide } : {}), ...(e.toEnd ? { toEnd: e.toEnd } : {}), ...(e.color ? { color: String(e.color) } : {}), ...(e.label ? { label: e.label } : {}) })),
        }, null, '\t');
      }
      async function fromJson([one]) {
        if (!one) return;
        let data;
        try { data = JSON.parse(await one.text()); } catch (e) { T.toast('Invalid JSON format', 'error'); return; }
        const ids = new Map(), known = (c) => (typeof c === 'string' && paintOf(c) ? c : 0), list = (v) => (Array.isArray(v) ? v : []), side = (v) => (SIDES.includes(v) ? v : undefined);
        change(() => {
          list(data && data.nodes).forEach((n) => {
            if (!n || typeof n.x !== 'number' || typeof n.y !== 'number') return;
            const kind = n.type === 'group' ? 'group' : n.type === 'file' && /^data:image\//.test(n.file) ? 'file' : '';
            ids.set(n.id, add({ kind, x: n.x, y: n.y, w: n.width || 160, h: n.height || 64, color: known(n.color), text: String((kind === 'group' ? n.label : kind ? '' : n.text || n.url || n.file) || ''), ...(kind === 'file' ? { src: n.file } : {}) }));
          });
          list(data && data.edges).forEach((e) => { if (e && ids.has(e.fromNode) && ids.has(e.toNode)) it.edges.push(JSON.parse(JSON.stringify({ id: fresh('e'), from: ids.get(e.fromNode), to: ids.get(e.toNode), fromSide: side(e.fromSide), toSide: side(e.toSide), toEnd: e.toEnd === 'none' ? 'none' : undefined, color: known(e.color) || undefined, label: typeof e.label === 'string' ? e.label : undefined }))); });
        });
        fit();
      }
      // Drawn anew at full size, wherever the view is
      async function toPng() {
        if (!it.nodes.length) return;
        const parts = it.nodes.filter((n) => n.kind !== 'point'), lines = arrows(), xs = [...parts.flatMap((n) => [n.x, n.x + n.w]), ...lines.flatMap((a) => [a.s.x, a.t.x])], ys = [...parts.flatMap((n) => [n.y - (n.kind === 'group' ? 24 : 0), n.y + n.h]), ...lines.flatMap((a) => [a.s.y, a.t.y])];
        const left = Math.min(...xs) - 20, top = Math.min(...ys) - 20, w = Math.max(...xs) + 20 - left, h = Math.max(...ys) + 20 - top, k = Math.min(2, 8000 / w, 8000 / h);
        const sheet = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * k), height: Math.ceil(h * k) }), g = sheet.getContext('2d'), dark = document.documentElement.classList.contains('dark');
        const css = getComputedStyle(document.body), base = (step) => css.getPropertyValue('--color-base-' + step).trim(), ink = base(dark ? 100 : 900), page = base(dark ? 950 : 0), border = base(dark ? 700 : 300), font = css.fontFamily;
        g.scale(k, k);
        g.translate(-left, -top);
        g.fillStyle = page;
        g.fillRect(left, top, w, h);
        const wrap = (text, width) => text.split('\n').flatMap((line) => line.split(' ').reduce((out, word) => { const last = out[out.length - 1]; if (last !== undefined && g.measureText(`${last} ${word}`).width <= width) out[out.length - 1] = `${last} ${word}`; else out.push(word); return out; }, []));
        const say = (text, x, y, width) => { const rows = wrap(text, width); rows.forEach((row, i) => g.fillText(row, x, y + (i - (rows.length - 1) / 2) * 20)); };
        const order = [...parts.filter((n) => n.kind === 'group' || n.kind === 'file'), null, ...parts.filter((n) => isBox(n) && n.kind !== 'group' && n.kind !== 'file'), ...parts.filter((n) => n.kind === 'ink')];
        for (const n of order) {
          if (!n) {
            lines.forEach((a) => {
              const path = new Path2D(a.d), paint = paintOf(a.color) || (dark ? '#9ca3af' : '#6b7280');
              g.strokeStyle = g.fillStyle = paint; g.lineWidth = 1.5; g.setLineDash(a.dashed ? [6, 4] : []); g.stroke(path); g.setLineDash([]);
              if (a.toEnd === 'none') return;
              const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
              probe.setAttribute('d', a.d);
              const end = probe.getPointAtLength(Math.max(0, probe.getTotalLength() - 6)), turn = Math.atan2(a.t.y - end.y, a.t.x - end.x);
              g.save(); g.translate(a.t.x, a.t.y); g.rotate(turn); g.fill(new Path2D('M-7 -5L0 0L-7 5z')); g.restore();
            });
            continue;
          }
          const kind = kindOf(n), paint = paintOf(n.color);
          g.save();
          g.translate(n.x, n.y);
          g.font = `13px ${font}`;
          g.textBaseline = 'middle';
          if (kind === 'file') { const img = new Image(); img.src = n.src; await img.decode().catch(() => {}); g.drawImage(img, 0, 0, n.w, n.h); } else if (kind === 'ink') {
            g.strokeStyle = paint || ink; g.lineWidth = inkWidth(n); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = n.tool === 'highlighter' ? 0.35 : 1;
            n.strokes.forEach((s) => g.stroke(new Path2D(inkPath(s))));
          } else {
            const outline = new Path2D(), tint = kind === 'sticky' ? paint || COLORS[3] : paint;
            if (OUTLINES[kind]) outline.addPath(new Path2D(OUTLINES[kind]), new DOMMatrix([n.w / 100, 0, 0, n.h / 100, 0, 0]));
            else outline.roundRect(0, 0, n.w, n.h, { ellipse: [{ x: n.w / 2, y: n.h / 2 }], pill: Math.min(n.w, n.h) / 2, sticky: 6, group: 12 }[kind] ?? 8);
            if (kind !== 'text' && kind !== 'person') {
              if (kind !== 'group' && kind !== 'sticky') { g.fillStyle = page; g.fill(outline); }
              if (tint) { g.fillStyle = tint + { sticky: '2e', group: '0d' }[kind] || '14'; g.fill(outline); }
              g.strokeStyle = tint || border; g.lineWidth = 1; g.stroke(outline);
            }
            g.fillStyle = ink;
            if (kind === 'group') g.fillText(n.text, 4, -14);
            if (kind === 'person') {
              g.save(); g.translate(n.w / 2 - 16, 0); g.scale(4 / 3, 4 / 3); g.strokeStyle = paint || ink; g.lineWidth = 1.5; g.lineCap = 'round';
              T.el(icon('b-person')).querySelectorAll('path').forEach((p) => g.stroke(new Path2D(p.getAttribute('d'))));
              g.restore();
            }
            if (kind !== 'group') { g.textAlign = 'center'; say([n.text, n.link].filter(Boolean).join('\n'), n.w / 2, kind === 'person' ? n.h - 10 : n.h * ({ speech: 0.38, cloud: 0.55, cylinder: 0.56 }[kind] || 0.5), n.grow ? 1e5 : n.w - 24); }
          }
          g.restore();
        }
        g.font = `12px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        lines.filter((a) => a.label).forEach((a) => { const width = g.measureText(a.label).width + 8; g.fillStyle = page; g.fillRect(a.x - width / 2, a.y - 8, width, 16); g.fillStyle = ink; g.fillText(a.label, a.x, a.y); });
        sheet.toBlob((blob) => blob && T.library.download(it.title + '.png', blob));
      }

      root.prepend(head(it, tab, () => [
        { label: 'Export PNG', icon: 'n-download', run: toPng },
        { label: 'Export JSON Canvas', icon: 'n-download', run: () => T.library.download(it.title + '.canvas', toJson(), 'application/json') },
        { label: 'Import JSON Canvas', icon: 'n-upload', run: () => file('.canvas,.json,application/json', false, fromJson) },
      ]));
      T.on(root, 'click', '[data-zoom]', (b) => (b.dataset.zoom === 'fit' ? fit() : zoom(b.dataset.zoom === 'in' ? 1.2 : 1 / 1.2)));
      view.append(root);
      draw();
      place();
      // Until somebody moves it, it fits whatever room there is
      new ResizeObserver(() => { room(); if (it.fitted !== false) fit(); else drawPins(); }).observe(board);
      const again = () => setTimeout(() => { if (root.isConnected) room(); });
      window.addEventListener('tdp:pref', again);
      document.fonts.ready.then(() => { roomFor = ''; again(); });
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
    // data-logo beside it, a PNG as a data: address, the mock wears that logo, and with an empty one its own.
    // data-footers does the same for the footers: {"login":{"text":"…","link":"https://…"},"input":{…}},
    // and data-brand-name for the name
    const TALK = `(()=>{const dress=(d)=>{const r=document.documentElement;r.className=d.dark?'dark':'light';for(const k in d.vars)r.style.setProperty(k,d.vars[k]);window.theme=d.now;dispatchEvent(new Event('theme'))};window.dress=dress;
addEventListener('message',(e)=>{if(e.source===parent&&e.data&&e.data.tdpColors)dress(e.data.tdpColors)});
addEventListener('click',(e)=>{const t=e.target.closest('[data-go]');if(t)parent.postMessage({tdpGo:t.dataset.go,tdpLogo:t.dataset.logo,tdpFooters:t.dataset.footers,tdpName:t.dataset.brandName},'*')})})();`;
    const frames = new Set();
    T.page('artifact', {
      title: 'Artifact', icon: 'n-cube',
      draw(view, params, tab) {
        const it = T.library.find(params.id);
        if (!it) { gone(view); return 'Artifact'; }
        const root = T.el(html`<div class="flex h-full w-full flex-col"><div class="min-h-0 flex-1"></div></div>`);
        root.firstChild.append(T.artifactFrame(it));
        root.prepend(head(it, tab));
        view.append(root);
        return it.title;
      },
    });
    // On its page, and as a widget on Home (composer.js)
    T.artifactFrame = (it) => {
      const frame = T.el(html`<iframe title="${it.title}" class="block border-0 h-full w-full" sandbox="allow-scripts allow-downloads" referrerpolicy="no-referrer"></iframe>`), tag = 'script';  // this file travels in a script of its own
      // Open WebUI's font, which this frame has as data (inter.js)
      const font = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).filter((rule) => rule instanceof CSSFontFaceRule && /Inter/.test(rule.cssText)).map((rule) => rule.cssText).join('');
      frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${T.esc(it.title)}</title><meta name="viewport" content="width=device-width"><style>${font}${FRAME}</style><${tag}>${TALK}dress(${JSON.stringify(colors())})</${tag}></head><body>${it.html}${T.stay}</body></html>`;
      frames.add(frame);
      return frame;
    };
    window.addEventListener('message', (e) => {
      const from = [...frames].find((frame) => frame.isConnected && frame.contentWindow === e.source);
      if (from && e.data && typeof e.data.tdpGo === 'string') T.go(e.data.tdpGo, e.data.tdpLogo, e.data.tdpFooters, e.data.tdpName);
    });
    // A slider in the Studio changes the colors without building this frame anew
    new MutationObserver(() => { const now = colors(); frames.forEach((frame) => { if (frame.isConnected) frame.contentWindow.postMessage({ tdpColors: now }, '*'); else frames.delete(frame); }); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  },
});
