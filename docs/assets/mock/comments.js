// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Comments, after components/comments/ and chat/Tabs.svelte of Open WebUI 0.14.3: on a chat in a
 * tab beside it, on a note, a canvas and the things of the workspace under a button, and on a
 * passage of a chat or a note, which stays marked. One comment looks as it does in a task: the
 * markup comes from tasks.js (T.commentView). Pins on a canvas are drawn by boards.js.
 *
 * What a comment is about goes by a name such as 'chat:first-theme', 'note:start', 'canvas:layers'
 * or 'prompts:' with the id the workspace has for it.
 *
 *   T.comments.button('note:start', cls)  the button with its count, for a T.html
 *   T.comments.open('note:start', id)     shows them, and that one of them
 *   T.comments.start('note:start', range, text)  a new one on a passage
 *   T.comments.changed('canvas:layers')   somebody else changed the list
 */
window.TDPMock.add({
  name: 'comments',
  icons: Object.fromEntries(['annotation', 'box-annotation'].map((name) => [name, '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3a9 9 0 0 1 0 18H3v-9a9 9 0 0 1 9-9Z"></path></svg>'])),
  css: `
.no-comments [data-comments-of] { display: none; }
.comments-box { position: fixed; z-index: 50; width: min(24rem, calc(100vw - 2rem)); height: min(36rem, calc(100dvh - 6rem)); }
.comments-card { position: fixed; z-index: 9998; padding: 6px 0; }
.comments-card > div { width: 20rem; max-width: calc(100vw - 24px); }
.comments-card .draft [data-composer] > div { border: 0; background: none; padding: 2px 0; }
.comments-card .draft [data-composer] > div > :last-child { right: 0; bottom: 0; }
.panel-tab [data-comment-count] { color: var(--color-base-400); }
::highlight(comment-anchors) { background-color: #fbbf2433; }
::highlight(comment-active), ::highlight(comment-draft) { background-color: #fbbf2466; }
`,
  run(T) {
    const { html, icon, raw } = T, { comment, composer, start: startField, reply } = T.commentView, chat = window.__tdpChat;
    const LABELS = { models: 'Model', knowledge: 'Knowledge', prompts: 'Prompt', skills: 'Skill', tools: 'Tool', note: 'Note', chat: 'Chat', canvas: 'Canvas' };
    const st = T.store('comments', { lists: {}, next: 1 });
    const split = (on) => { const at = on.indexOf(':'); return [on.slice(0, at), on.slice(at + 1)]; };
    const every = (list) => list.flatMap((c) => [c, ...every(c.replies)]);
    const count = (on) => every(listOf(on)).filter((c) => !c.gone).length;
    const short = (text) => { const flat = [...text.replace(/\s+/g, ' ').trim()]; return flat.length <= 160 ? flat.join('') : flat.slice(0, 79).join('').trimEnd() + ' … ' + flat.slice(-79).join('').trimStart(); };

    // ── The lists. A canvas holds its own, the others are in the store ──

    const thing = (kind, id) => T.workspaceItem(kind, id);
    function titleOf(on) {
      const [kind, id] = split(on), it = kind === 'chat' ? null : ['note', 'canvas'].includes(kind) ? T.library.find(id) : thing(kind, id);
      return kind === 'chat' ? chat.title(id) || '' : it ? it.title || it.name : '';
    }
    function given(on) {
      const [kind, id] = split(on), name = kind in LABELS && !['note', 'chat', 'canvas'].includes(kind) ? (thing(kind, id) || {}).name : id;
      const one = T.contents.comments.find((it) => it.kind === kind && it.id === name), now = Date.now();
      const made = (c, i) => ({ id: `${kind}-${id}-${i}`, who: c.who, at: now - c.age * 6e4, body: T.library.toHtml(c.text), reacts: [], replies: (c.replies || []).map((r, n) => made(r, `${i}-${n}`)), ...(c.quote && { quote: c.quote }) });
      return one ? one.list.map(made) : [];
    }
    function listOf(on) {
      const [kind, id] = split(on);
      if (kind !== 'canvas') return st.lists[on] || (st.lists[on] = given(on));
      const it = T.library.find(id);
      if (!it) return [];
      // What it is about on a canvas is a box, by a line of its text
      if (!it.comments) it.comments = given(on).map(({ quote, ...c }) => { const node = quote && it.nodes.find((n) => (n.text || '').includes(quote)); return node ? { ...c, node: node.id, x: 1, y: 0 } : c; });
      return it.comments;
    }
    T.library && T.contents.canvases.forEach((it) => listOf('canvas:' + it.id));

    // ── The button (CommentButton.svelte) ──

    const badge = (n) => (n ? html`<span aria-hidden="true" class="absolute -top-[3px] -end-[5px] flex h-3 min-w-3 items-center justify-center whitespace-nowrap rounded-full bg-red-500 px-px text-[8px] leading-none font-normal text-white">${n > 99 ? '99+' : n}</span>` : '');
    const named = (n) => (n ? `Comments (${n})` : 'Comments');
    const PLAIN = 'inline-flex shrink-0 items-center justify-center p-0 bg-transparent text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300 transition-colors';
    const button = (on, cls = PLAIN, around = '') => html`<div class="flex ${around}" data-comments-of="${on}" data-tip="Comments"><button type="button" class="${cls}" aria-label="${named(count(on))}" data-comments><span class="relative inline-flex shrink-0">${icon('annotation', 'size-4')}<span data-badge-of>${badge(count(on))}</span></span></button></div>`;

    // ── The panel (CommentsPanel.svelte): oldest first, and the field under them ──

    function thread(on, inBox) {
      return listOf(on).map((c) => {
        const about = c.quote ? html`<button type="button" class="my-1 w-full border-s-2 border-base-200 dark:border-base-700 ps-2 text-start text-xs text-base-500 dark:text-base-400 break-words" title="${c.quote}" data-to-passage>${short(c.quote)}</button>`
          : inBox && c.x !== undefined && html`<button type="button" class="w-fit text-[0.6875rem] text-base-500 hover:text-base-700 dark:hover:text-base-300" data-to-pin>Show on canvas</button>`;
        return html`<div class="mx-1.5 my-0.5">${comment(c, about)}</div>`;
      });
    }
    const NONE = html`<div class="flex h-full flex-1 items-center justify-center px-4 py-6 text-center text-xs text-base-500">No comments yet</div>`;
    function panel(root, on, { side, list } = {}) {
      T.fill(root, html`<div class="flex flex-col w-full min-h-0 h-full ${side ? '' : 'bg-base-0 dark:bg-base-900'}" data-comments-on="${on}">
        ${!side && html`<header class="sticky top-0 flex min-h-10 shrink-0 items-center justify-between px-4 py-1.5"><h2 class="flex items-center gap-1 font-normal text-sm" title="${titleOf(on)}">Comments<span class="text-[0.8125rem] leading-none text-base-400/70 dark:text-base-500/70 font-normal" data-total></span></h2><button type="button" aria-label="Close" data-tip="Close" class="flex h-7 items-center justify-center rounded-lg text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300 px-0" data-shut>${icon('p-close', 'size-4')}</button></header>`}
        ${list && html`<div class="flex min-w-0 shrink-0 items-baseline gap-1.5 px-4 pb-1 leading-4"><span class="shrink-0 text-[0.6875rem] text-base-500 dark:text-base-400">${LABELS[split(on)[0]]}</span><span class="truncate text-xs font-normal" title="${titleOf(on)}">${titleOf(on)}</span></div>`}
        <div class="w-full flex-1 min-h-0 overflow-y-auto" data-thread-of></div>
        <div class="shrink-0 px-3 pt-1 pb-3 mt-2" data-field>${composer('')}</div></div>`);
      startField(root.querySelector('[data-field] [data-composer]'));
      fillThread(root.firstElementChild);
      const rows = root.querySelector('[data-thread-of]');
      rows.scrollTop = rows.scrollHeight;
    }
    function fillThread(at) {
      const on = at.dataset.commentsOn, total = at.querySelector('[data-total]'), rows = at.querySelector('[data-thread-of]'), n = count(on);
      T.fill(rows, listOf(on).length ? html`${thread(on, !!at.closest('.comments-box'))}` : NONE);
      if (total) total.textContent = n || '';
      rows.querySelectorAll('[data-composer]').forEach((field) => { startField(field); field.querySelector('.tiptap').focus({ preventScroll: true }); field.scrollIntoView({ block: 'nearest' }); });
    }
    function changed(on) {
      const n = count(on);
      document.querySelectorAll('[data-comments-of]').forEach((e) => {
        if (e.dataset.commentsOf !== on) return;
        T.fill(e.querySelector('[data-badge-of]'), badge(n));
        e.querySelector('button').setAttribute('aria-label', named(n));
      });
      document.querySelectorAll('[data-comments-on]').forEach((at) => { if (at.dataset.commentsOn === on) fillThread(at); });
      counted();
      mark();
      T.save();
      window.dispatchEvent(new CustomEvent('tdp:comments', { detail: on }));
    }
    function reveal(at, id) {
      const row = [...at.querySelectorAll('[data-comment]')].find((e) => e.dataset.comment === id);
      if (row) row.scrollIntoView({ block: 'nearest' });
    }

    // ── Under a button (CommentsDropdown.svelte) ──

    let box = null, from = '';
    function shut(back) {
      if (!box) return;
      const own = buttonOf(from);
      box.remove();
      box = null;
      if (reply()) reply(null);
      if (back && own) own.focus();
    }
    const buttonOf = (on) => { const all = [...document.querySelectorAll('[data-comments-of]')].filter((e) => e.dataset.commentsOf === on && e.offsetParent); return all.length ? all[all.length - 1].firstElementChild : null; };
    function placeBox() {
      const own = buttonOf(from);
      if (!own) { shut(); return; }
      const r = own.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, under = r.bottom + 4;
      box.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
      box.style.top = Math.max(8, under + h > innerHeight - 8 && r.top - h - 4 > 8 ? r.top - h - 4 : Math.min(under, innerHeight - h - 8)) + 'px';
    }
    function drop(on, id) {
      shut();
      hide();
      const own = buttonOf(on);
      if (!own) return;
      from = on;
      box = T.el(html`<div class="owui comments-box"><div role="dialog" aria-label="Comments" class="h-full rounded-3xl border border-base-100/50 dark:border-base-800/50 bg-base-0 dark:bg-base-900 dark:text-base-100 shadow-lg overflow-hidden"></div></div>`);
      document.body.append(box);
      panel(box.firstElementChild, on, { list: !!own.closest('[data-row]') });
      placeBox();
      box.querySelector('[data-field] .tiptap').focus({ preventScroll: true });
      if (id) reveal(box, id);
    }
    // Before the row it stands in hears of the click
    document.addEventListener('click', (e) => {
      const hit = e.target.closest && e.target.closest('[data-comments]');
      if (!hit) return;
      e.stopPropagation();
      const on = hit.parentElement.dataset.commentsOf, open = box && from === on;
      T.closeMenu();
      if (open) shut(); else drop(on);
    }, true);
    document.addEventListener('mousedown', (e) => { if (box && e.target.closest && !box.contains(e.target) && !e.target.closest('.tdp-menu, .modal, [data-comments]')) shut(); });
    ['tdp:chat', 'tdp:page'].forEach((name) => window.addEventListener(name, () => { shut(); hide(); soon(); }));
    window.addEventListener('resize', () => { if (box) placeBox(); hide(); });

    // ── Beside a chat ──

    let side = null;
    const saved = (key = chat.key()) => T.has('Comments') && !!key && key !== 'new' && !chat.temporary(key);
    function counted() {
      if (!side || !side.el.isConnected) return;
      let at = side.el.querySelector('[data-comment-count]');
      if (!at) { at = document.createElement('span'); at.dataset.commentCount = ''; side.el.querySelector('.tab-main').append(at); }
      at.textContent = saved() ? count('chat:' + chat.key()) || '' : '';
    }
    T.page('comments', {
      title: 'Comments', icon: 'annotation',
      draw(view, params, tab) {
        side = tab;
        if (saved()) panel(view, 'chat:' + chat.key(), { side: true }); else T.fill(view, NONE);
        counted();
      },
    });
    window.addEventListener('tdp:chat', () => { if (side && side.el.isConnected) T.redraw(side); mark(); });
    function besides(id) {
      if (!saved()) return;
      T.open('comments');
      T.split(true);
      const field = side.view.querySelector('[data-field] .tiptap'), rows = side.view.querySelector('[data-thread-of]');
      rows.scrollTop = rows.scrollHeight;
      if (id) reveal(side.view, id); else field.focus({ preventScroll: true });
    }
    function open(on, id) {
      const [kind, key] = split(on);
      if (kind !== 'chat') { drop(on, id); return; }
      if (chat.key() !== key) T.chat(key);
      besides(id);
    }
    // From anywhere, as a notification does it: first what it is about, then the comments
    function go(on, id) {
      const [kind, key] = split(on);
      if (kind === 'chat') { open(on, id); return; }
      if (kind === 'note' || kind === 'canvas') T.follow(`/${kind === 'note' ? 'notes' : 'canvases'}/${key}`);
      else T.open('workspace', { kind });
      setTimeout(() => drop(on, id), 60);
    }

    // ── What the buttons of a comment do ──

    const homeOf = (e) => e.closest('[data-comments-on]');
    const oneOf = (e) => every(listOf(homeOf(e).dataset.commentsOn)).find((c) => c.id === e.closest('[data-comment]').dataset.comment);
    const on = (selector, run) => T.on(document, 'click', '[data-comments-on] ' + selector, (hit, e) => run(hit, homeOf(hit).dataset.commentsOn, e));
    on('[data-shut]', () => shut(true));
    on('[data-say]', (hit, where) => {
      const field = hit.closest('[data-composer]'), text = field.querySelector('.tiptap'), home = homeOf(hit), now = reply(), to = every(listOf(where)).find((c) => c.id === field.dataset.composer);
      if (!text.textContent.trim()) return;
      const one = { id: 'own-c' + st.next++, who: T.me, at: Date.now(), body: text.innerHTML, reacts: [], replies: [] };
      if (to && now && now.edit) to.body = one.body; else if (to) to.replies.push(one); else listOf(where).push(home.dataset.quote ? { ...one, quote: home.dataset.quote } : one);
      if (home.closest('.comments-card')) hide();
      reply(null);
      if (!to && home.isConnected) {
        T.fill(home.querySelector('[data-field]'), composer(''));
        startField(home.querySelector('[data-field] [data-composer]'));
        home.querySelector('[data-field] .tiptap').focus({ preventScroll: true });
      }
      changed(where);
      if (home.isConnected) reveal(home, to && now && now.edit ? to.id : one.id);
    });
    const redraw = (hit) => fillThread(homeOf(hit));
    on('[data-answer]', (hit) => { const { id } = oneOf(hit), now = reply(); reply(now && now.id === id ? null : { id }); redraw(hit); });
    document.addEventListener('tdp:answered', (e) => { const home = homeOf(e.target); if (home) fillThread(home); });
    const react = (c, sign, where) => { c.reacts = c.reacts.includes(sign) ? c.reacts.filter((r) => r !== sign) : [...c.reacts, sign]; changed(where); };
    on('[data-react]', (hit, where) => react(oneOf(hit), hit.dataset.react, where));
    const linkTo = (where, id) => { const [kind, key] = split(where); return `/${{ chat: 'chats', note: 'notes', canvas: 'canvases' }[kind] || 'workspace/' + kind}/${key}?comment=${id}`; };
    on('[data-say-more]', (hit, where) => {
      const c = oneOf(hit), home = homeOf(hit);
      T.menu(hit, [
        ...(c.reacts.length ? [] : [{ label: 'Add Reaction', icon: 'p-smile', run: () => { setTimeout(() => T.pickEmoji(hit, (sign) => react(c, sign, where))); } }]),
        ...(c.who === T.me ? [{ label: 'Edit', icon: 'p-pencil', run: () => { reply({ id: c.id, edit: true }); fillThread(home); } }] : []),
        { label: 'Copy link', icon: 'auto:link', run: () => { T.copy(linkTo(where, c.id), 'Copied'); } },
        '-', { label: 'Delete', icon: 'p-bin', run: () => { T.confirm('Delete comment?', 'This cannot be undone. Replies will remain visible.', () => {
          const take = (list) => { const at = list.indexOf(c); if (at < 0) list.forEach((other) => take(other.replies)); else if (c.replies.length) c.gone = true; else list.splice(at, 1); };
          take(listOf(where));
          changed(where);
        }); } },
      ], { cls: 'min-w-36' });
    });
    on('[data-to-pin]', (hit, where) => { const { id } = oneOf(hit); shut(); window.dispatchEvent(new CustomEvent('tdp:pin', { detail: { on: where, id } })); });
    on('[data-to-passage]', (hit) => {
      const { id } = oneOf(hit), range = (located.find((it) => it.c.id === id) || {}).range;
      if (!range) { if (!hit.nextElementSibling?.matches('[data-lost]')) hit.after(T.el(html`<p class="mb-1 text-[0.6875rem] text-base-500" data-lost>Original passage changed or is unavailable.</p>`)); return; }
      range.startContainer.parentElement.scrollIntoView({ block: 'center' });
      paint('comment-active', [range]);
      setTimeout(() => paint('comment-active', []), 2000);
    });

    // ── The passages (CommentHighlights.svelte) ──

    let located = [], hovered = '', card = null, waiting = 0;
    const paint = (name, ranges) => { if (window.CSS && CSS.highlights) { if (ranges.length) CSS.highlights.set(name, new Highlight(...ranges)); else CSS.highlights.delete(name); } };
    // What can be marked now: the chat, and the notes that are open
    function surfaces() {
      if (!T.has('Comments')) return [];
      const note = [...document.querySelectorAll('.page-view:not([hidden]) #note-content-container')].map((e) => [e, 'note:' + (e.closest('.page-view').querySelector('[data-comments-of]')?.dataset.commentsOf || '').slice(5)]);
      return [...(saved() && chat.list.offsetParent ? [[chat.list, 'chat:' + chat.key()]] : []), ...note];
    }
    // The text goes without its spaces, since a line break in one place is a new paragraph in another
    function passage(root, quote) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest('.raw-text, button, textarea, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)), at = [], want = quote.replace(/\s+/g, '');
      let text = '';
      while (walk.nextNode()) { const { data } = walk.currentNode; for (let i = 0; i < data.length; i++) if (!/\s/.test(data[i])) { text += data[i]; at.push([walk.currentNode, i]); } }
      const first = want ? text.indexOf(want) : -1;
      if (first < 0) return null;
      const range = document.createRange(), last = at[first + want.length - 1];
      range.setStart(...at[first]);
      range.setEnd(last[0], last[1] + 1);
      return range;
    }
    function mark() {
      clearTimeout(waiting);
      waiting = 0;
      located = surfaces().flatMap(([root, where]) => listOf(where).filter((c) => c.quote && !c.gone).map((c) => ({ c, on: where, root, range: passage(root, c.quote) }))).filter((it) => it.range);
      paint('comment-anchors', located.map((it) => it.range));
    }
    const soon = () => { if (!waiting) waiting = setTimeout(mark, 200); };
    new MutationObserver(soon).observe(document.querySelector('main'), { childList: true, subtree: true, characterData: true });
    window.addEventListener('tdp:features', () => { shut(); mark(); if (side && side.el.isConnected) T.redraw(side); });

    function hide() {
      if (!card) return;
      card.remove();
      card = null;
      hovered = '';
      paint('comment-draft', []);
    }
    function show(content, r) {
      hide();
      card = T.el(html`<div class="owui comments-card"><div class="rounded-2xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 text-base-800 dark:text-base-200 shadow-lg">${content}</div></div>`);
      document.body.append(card);
      const w = card.offsetWidth, put = () => { if (!card) return; const h = card.offsetHeight; card.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; card.style.top = (r.bottom + h > innerHeight - 8 && r.top - h > 0 ? r.top - h : r.bottom) + 'px'; };
      put();
      new ResizeObserver(put).observe(card);
      card.querySelectorAll('[data-composer]').forEach(startField);
    }
    const headOf = (c, cls, last) => html`<div class="mb-2.5 flex min-w-0 items-center gap-2">${T.avatar(c.who, '-ms-1 size-6 shrink-0')}<span class="min-w-0 truncate text-[0.8125rem] text-base-900 dark:text-base-100">${T.who(c.who)}</span>${last}</div>`;
    const quoteOf = (text) => html`<div class="my-1 border-s-2 border-base-200 dark:border-base-700 ps-2 text-xs text-base-500 dark:text-base-400 break-words" title="${text}">${short(text)}</div>`;
    function start(where, range, text = range.toString()) {
      const lines = range.getClientRects(), last = lines[lines.length - 1] || range.getBoundingClientRect(), first = range.getBoundingClientRect(), kept = range.cloneRange();
      show(html`<div class="px-3 py-2 draft" data-comments-on="${where}" data-quote="${text.trim()}"><div data-thread-of hidden></div>${headOf({ who: T.me }, '', html`<button type="button" aria-label="Close" class="ms-auto shrink-0 p-0 text-base-400 hover:text-base-900 dark:text-base-500 dark:hover:text-base-100" data-drop-draft>${icon('p-close', 'size-3.5')}</button>`)}${quoteOf(text)}<div class="-me-1 mt-2">${composer('')}</div></div>`, { left: first.left, top: first.top, bottom: last.bottom });
      getSelection().removeAllRanges();
      paint('comment-draft', [kept]);
      card.querySelector('.tiptap').focus({ preventScroll: true });
    }
    T.on(document, 'click', '[data-drop-draft]', hide);
    T.on(document, 'click', '[data-view-comment]', (hit) => { const { commentsOn: where } = homeOf(hit).dataset, id = hit.dataset.viewComment; hide(); open(where, id); });
    const drafting = () => !!card && !!card.querySelector('.draft'), writing = () => !!card && card.contains(document.activeElement);
    const under = (e) => located.filter(({ root, range }) => root.contains(e.target) && [...range.getClientRects()].some((r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom));
    document.addEventListener('mousemove', (e) => {
      if (!located.length && !card) return;
      if (drafting() || writing() || (card && card.contains(e.target))) return;
      if (e.buttons || !getSelection().isCollapsed) { hide(); return; }
      const found = under(e), ids = found.map((it) => it.c.id).join();
      if (!found.length) { hide(); return; }
      if (ids === hovered) return;
      const r = [...found[0].range.getClientRects()].find((line) => e.clientY >= line.top && e.clientY <= line.bottom);
      show(html`${found.map(({ c, on: where }) => html`<div class="px-3 py-2" data-comments-on="${where}"><div data-thread-of hidden></div>${headOf(c, '', html`<span class="ms-auto shrink-0 text-xs text-base-400 dark:text-base-500">${T.fromNow(c.at)}</span>`)}${quoteOf(c.quote)}
        <div class="scrollbar-hidden mt-2 max-h-40 overflow-y-auto input-prose comment-text text-base-600 dark:text-base-300 break-words">${raw(c.body)}</div>
        <button type="button" class="mt-2 p-0 text-xs text-base-500 hover:text-base-900 dark:text-base-400 dark:hover:text-base-100" data-view-comment="${c.id}">View comment</button><div class="-mx-1 mt-2">${composer(c.id)}</div></div>`)}`, r);
      hovered = ids;
    });
    document.addEventListener('mousedown', (e) => { if (card && !card.contains(e.target)) hide(); });
    document.addEventListener('scroll', (e) => { if (card && !drafting() && !writing() && !(e.target.nodeType === 1 && card.contains(e.target))) hide(); if (box && e.target.nodeType === 1 && !box.contains(e.target) && e.target.contains(buttonOf(from))) placeBox(); }, true);
    document.addEventListener('click', (e) => {
      if (drafting() || !getSelection().isCollapsed || !e.target.closest || e.target.closest('a, button, input, textarea, [contenteditable="true"], .comments-card')) return;
      const found = under(e);
      if (found.length === 1) { hide(); open(found[0].on, found[0].c.id); }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.isComposing || (!card && !box) || document.querySelector('.tdp-menu, .modal')) return;
      // The field of an answer closes by itself first
      if (box && e.target.closest?.('[data-thread-of] [data-composer]')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (card) hide(); else shut(true);
    }, true);

    // A note one can only read has this button over a selection. In others it is in the bar for the format
    const bar = T.el(html`<div class="owui comments-card" hidden><div class="flex flex-row p-0.5 bg-base-0 dark:bg-base-850 dark:text-base-100 text-xs rounded-xl shadow-xl border border-base-100 dark:border-base-800" style="width: auto;"><button type="button" aria-label="Comment" class="px-1.5 py-[0.0625rem] hover:bg-base-50 dark:hover:bg-base-800 rounded-xl flex items-center gap-1 min-w-fit transition">${icon('annotation', 'size-3 shrink-0')}<span>Comment</span></button></div></div>`);
    let chosen = null;
    document.body.append(bar);
    bar.addEventListener('mousedown', (e) => e.preventDefault());
    bar.querySelector('button').addEventListener('click', () => { const [where, range, text] = chosen; bar.hidden = true; start(where, range, text); });
    document.addEventListener('selectionchange', () => {
      const now = getSelection(), range = now.rangeCount && now.getRangeAt(0), node = range && range.commonAncestorContainer, at = node && (node.nodeType === 1 ? node : node.parentElement);
      const where = at && now.toString().trim() && !at.closest('[contenteditable="true"]') && surfaces().find(([root, name]) => name.startsWith('note:') && root.contains(at));
      bar.hidden = !where;
      if (!where) return;
      chosen = [where[1], range.cloneRange(), now.toString()];
      const r = range.getBoundingClientRect();
      bar.style.left = r.left + 'px';
      bar.style.top = r.bottom + 'px';
    });

    T.comments = { button, open, go, start, changed, count, saved, title: titleOf, beside: besides };
    setTimeout(mark);
  },
});
