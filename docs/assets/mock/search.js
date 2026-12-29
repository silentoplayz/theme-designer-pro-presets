// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Search, the Share dialog and the pages of Settings, after layout/SearchModal.svelte,
 * chat/ShareChatModal.svelte, common/InterfaceSettings.svelte and the settings beside them.
 *
 * preview.js draws the window of Settings, its list of pages and the Themes page, and takes
 * every other page from window.__tdpDialogs.pages, and its footer from foot().
 *
 * TABLE holds the rows of those pages. One line is `label ~ control ~ description`:
 *
 *   + and -            a switch that is on or off
 *   [One | *Two]       a select. The star marks what it starts with, if that isn't the first.
 *                      [/One | Two] is as wide as the page, below its label
 *   (One / Two)        a button that goes from one value to the next
 *   (Manage)           a button that does something, see BUTTONS. After a switch, once it is on
 *   "value ? hint      a text field, with ' a secret one, # a number, = several lines, @ a date
 *                      and : a short one beside its label
 *   ^Ctrl+K and !Tab   a shortcut to click and change, and a fixed one
 *   fold               opens and closes the rows below it
 *   {name}             a block of its own, see BLOCKS
 *
 * A row that starts with > shows while the switch, button or fold above it is on, one with <
 * while it is off. >> is a level deeper.
 */
window.TDPMock.add({
  name: 'search',
  icons: {
    bubble: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"></path></svg>',
    document: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"></path></svg>',
    'arrow-left': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"></path></svg>',
    database: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 6v6s0 3 7 3 7-3 7-3V6"></path><path d="M11 3c7 0 7 3 7 3s0 3-7 3-7-3-7-3 0-3 7-3ZM11 21c-7 0-7-3-7-3v-6"></path></svg>',
  },
  css: `
@layer components {
  .set-form [data-do], .set-form select { cursor: pointer; }
  .set-form select option { color: #000; background: #fff; }
  .dark .set-form select option { color: var(--color-base-100); background: var(--color-base-900); }
  .set-form input[type="date"] { color-scheme: light; }
  .dark .set-form input[type="date"] { color-scheme: dark; }
  .set-form input[type="number"] { appearance: textfield; }
  .set-form textarea { display: block; }
  .set-form [aria-expanded="true"] > .fold-mark { rotate: 90deg; }
  .set-form .fold-mark { transition: rotate 0.15s; }
  .set-form input[type="range"] { width: 100%; height: 1rem; accent-color: var(--color-base-500); }
  .chat-preview time { opacity: 1; }
  li > .task-checkbox { position: absolute; inset-inline-start: -1.5em; top: calc((1lh - 0.875rem) / 2); margin: 0; }
  .task-checkbox:checked ~ .task-content > p { opacity: 0.55; text-decoration-line: line-through; }
  .task-content > p:first-child { margin-top: 0; }
}
`,
  run(T) {
    const { html, icon } = T, D = window.__tdpDialogs, root = document.documentElement;
    const MODELS = ['Preview Model', 'Preview Model Mini', 'Reasoning Model'];
    const workspace = T.store('workspace').items, library = T.store('library'), channels = T.store('places:channels').list, folders = T.store('places:folders');
    const S = T.store('search', {
      dialog: null, preview: null,
      shared: Object.fromEntries(T.contents.chats.filter((c) => c.access).map((c) => [c.key, { link: true, mode: 'Clone only', access: { ...c.access, people: { ...c.access.people } } }])), scale: 1, system: false, folds: [], face: '',
      // What was typed into the search of the page one is on
      q: '',
      // What stands on each page, where it isn't what it starts with, and what was saved of it
      values: {}, saved: {},
      lists: {
        webhooks: [], connectors: [], machines: [], sources: [], routers: [], banners: [], translations: [], actions: [],
        groups: [{ id: 'editors', n: 5, who: ['You', 'Jonas Weber', 'Mia Chen', 'Omar Haddad', 'Sofia Rossi'], v: { Name: 'Theme editors', Description: 'Write CSS and change what the instance wears' } }, { id: 'reviewers', n: 3, who: ['Jonas Weber', 'Priya Nair', 'Amara Okafor'], v: { Name: 'Reviewers', Description: 'Check what goes live' } }],
        connections: [
          { on: true, v: { URL: 'https://models.example.com/v1', 'API Type': 'Chat Completions' } },
          { on: true, v: { URL: 'http://host.docker.internal:11434', type: 'Ollama' } },
        ],
        memories: [{ v: { Memory: 'Writes colors in OKLCH, not in hex' } }, { v: { Memory: 'Works on the teal theme with Mia and Jonas', Type: 'Context' } }],
        files: [
          { name: 'palette-notes.md', size: '2.1 KB', days: 1 }, { name: 'koi-pond.png', size: '412.6 KB', days: 2 },
          { name: 'accents.csv', size: '640.0 B', days: 6 }, { name: 'contrast-report.pdf', size: '88.3 KB', days: 11 },
        ],
      },
      size: { Width: '', Height: '' },
    });

    // ── Classes that come back ──

    const PANEL = 'set-form m-auto max-w-full mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 border border-base-0 dark:border-base-850';
    const CLOSE = 'self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0';
    const MAIN = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0';
    const SECOND = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal transition disabled:opacity-60 bg-base-100 hover:bg-base-200 text-base-800 dark:bg-base-850 dark:text-base-0 dark:hover:bg-base-800';
    const LINK = 'focus-ring text-xs text-base-500 hover:text-base-900 dark:text-base-400 dark:hover:text-base-0';
    const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0';
    const PLUS = 'flex size-6 shrink-0 items-center justify-center rounded-lg text-base-400 transition-colors hover:bg-base-1000/5 hover:text-base-900 dark:text-base-600 dark:hover:bg-base-0/5 dark:hover:text-base-0';
    const SMALL = 'rounded-lg p-1 text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300';
    const FIELD = 'rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs text-base-700 outline-hidden transition-colors placeholder:text-base-300 focus:border-blue-400 disabled:opacity-50 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700 dark:focus:border-blue-500';
    const SELECT = 'h-7 w-full max-w-full appearance-none truncate rounded-lg border border-base-100/50 !bg-base-50/40 ps-2.5 pe-8 text-start text-xs text-base-700 outline-hidden transition-colors ![background-image:none] [appearance:none] [field-sizing:content] [-webkit-appearance:none] focus:border-blue-400 disabled:opacity-50 dark:border-base-0/[0.04] dark:!bg-base-0/[0.03] dark:text-base-300 dark:focus:border-blue-500';
    const LABEL = 'min-w-0 text-xs text-base-800 transition-colors duration-150 group-hover/setting-row:text-base-900 group-focus-within/setting-row:text-base-900 dark:text-base-200 dark:group-hover/setting-row:text-white dark:group-focus-within/setting-row:text-white';
    const ROW = 'group/setting-row has-[button[id$=-control]:enabled]:[&_label]:cursor-pointer has-[button[id$=-control]:disabled]:[&_label]:cursor-not-allowed flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-1';
    const NAME = 'text-xs text-base-800 dark:text-base-200';
    const NOTE = 'text-[0.6875rem] text-base-500 dark:text-base-400';
    const PILL = 'max-w-full shrink-0 truncate rounded-full bg-base-100 px-1.5 py-0.5 text-[0.625rem] leading-none text-base-500 dark:bg-base-0/6 dark:text-base-400';
    const SEARCH = 'min-w-0 flex-1 bg-transparent py-0.5 text-xs text-base-700 outline-hidden placeholder:text-base-300 dark:text-base-300 dark:placeholder:text-base-700';

    const badge = html`<span class="whitespace-nowrap text-[0.625rem] font-normal uppercase leading-none text-base-400 dark:text-base-600">Experimental</span>`;
    const chevron = icon('right', 'fold-mark size-3 shrink-0 text-base-400');
    const button = (act, label, cls = LINK, more = '') => html`<button type="button" class="${cls}" data-do="${act}" ${more}>${label}</button>`;
    const iconButton = (act, label, name, cls = SMALL) => html`<button type="button" class="${cls}" data-do="${act}" aria-label="${label}" title="${label}">${icon(name, 'size-3.5')}</button>`;
    const none = (text) => html`<div class="flex min-h-20 items-center justify-center px-4 text-center text-xs text-base-500 dark:text-base-400">${text}</div>`;
    const copyOf = (value) => JSON.parse(JSON.stringify(value));
    const slug = (text) => text.replaceAll(' ', '_').toLowerCase();

    // ── Dialogs. S.dialog says which one is open, so that a rebuild can bring it back ──

    let shown = null;
    const DIALOGS = {}, DO = {};
    const frame = (cls, title, body) => html`<div class="${PANEL} ${cls}"><div class="flex justify-between dark:text-base-100 px-4 pt-3 pb-1"><h1 class="text-sm font-medium self-center">${title}</h1><button type="button" class="${CLOSE}" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div>${body}</div>`;
    function open(d) {
      S.dialog = d;
      const el = T.modal(DIALOGS[d.type](d), '', () => {
        // Another one may have taken its place by now
        if (shown !== el) return;
        shown = null;
        S.dialog = null;
        if (d.back) open(d.back);
        T.save();
      });
      shown = el;
      T.save();
      return el;
    }
    // Draws anew what one looks at, and leaves the focus where it was
    function refill(box, content) {
      const at = document.activeElement, name = box.contains(at) && ['key', 'do', 'find', 'entry'].find((key) => at.dataset[key]);
      const field = name && `[data-${name}="${CSS.escape(at.dataset[name])}"]`, caret = field && at.selectionStart;
      T.fill(box, content);
      const now = field && box.querySelector(field);
      if (now) now.focus({ preventScroll: true });
      if (now && Number.isInteger(caret) && now.setSelectionRange) now.setSelectionRange(caret, caret);
    }
    function repaint() {
      const page = document.querySelector('.set-main .set-form');
      if (page) refill(page, pageRows(page.dataset.scope));
      if (page) foot();
      if (shown && S.dialog.type !== 'search') refill(shown.querySelector('.page-modal'), DIALOGS[S.dialog.type](S.dialog));
      T.save();
    }
    // To ask over a dialog of one's own, which comes back after a No
    function ask(title, text, yes, label) {
      const d = S.dialog;
      T.confirm(title, text, yes, d && (() => open(d)), label);
    }

    // ── What Search finds: chats, notes and the messages of channels ──

    const KINDS = { chat: ['Chats', 'bubble'], message: ['Messages', 'p-hash'], note: ['Notes', 'document'] };
    const chatRows = () => [...document.querySelectorAll('.side-scroll .side-item[data-chat]')].filter((row) => row.dataset.chat !== 'new' && row.querySelector('.label'));
    const titleOf = (row) => row.querySelector('.label').textContent;
    const plain = (markup) => T.el(T.raw(`<div>${markup.replace(/<br>|<\/(p|li|h\d|div)>/g, ' $&')}</div>`)).textContent.replace(/\s+/g, ' ').trim();
    const read = {};
    function wordsOf(key) {
      const markup = window.__tdpChats[key]?.html || '';
      if (read[key]?.markup !== markup) {
        const box = T.el(T.raw(`<div>${markup}</div>`));
        read[key] = { markup, text: [...box.querySelectorAll('.branch:not([hidden]) .msg-text')].map((e) => plain(e.innerHTML)).join(' ') };
      }
      return read[key].text;
    }
    const shareOf = (key) => (S.shared[key] ||= { link: false, mode: 'Clone only', access: { open: false, people: {} } });
    const isShared = (key) => !!S.shared[key] && (S.shared[key].link || !!S.shared[key].access.open || Object.keys(S.shared[key].access.people).length > 0);
    function sentAt(time) {
      const at = new Date();
      at.setHours(...time.split(':'), 0, 0);
      return at > Date.now() ? at - 864e5 : +at;
    }
    function everything() {
      const now = Date.now();
      const chats = chatRows().map((row, i) => {
        const key = row.dataset.chat, folder = row.closest('.side-folder')?.dataset.folder || '';
        return { kind: 'chat', id: 'chat:' + key, key, title: titleOf(row), text: wordsOf(key), at: now - row.dataset.days * 864e5 - i * 6e4, folder, context: folder || 'Personal chat', mine: true,
          pinned: !!row.closest('[data-section-id="pinned"]'), shared: isShared(key), archived: row.hasAttribute('data-archived'), tags: (D.tags[key] || []).map(slug) };
      });
      const notes = library.notes.map((note) => ({ kind: 'note', id: 'note:' + note.id, key: note.id, title: note.title, text: plain(note.body), body: note.body, at: note.at, mine: note.by === T.me,
        context: note.by === T.me ? 'Personal note' : 'Shared note', pinned: !!document.querySelector(`.side-scroll [data-own="${CSS.escape(note.id)}"]`) }));
      const said = (name, m, thread) => ({ kind: 'message', id: `message:${name}:${m.id}`, key: m.id, channel: name, thread, title: m.who, text: plain(m.text), body: m.text, at: m.at || sentAt(m.hm), mine: m.who === T.me, context: '#' + name });
      const messages = Object.entries(channels).flatMap(([name, c]) => c.messages.flatMap((m) => [said(name, m), ...m.thread.map((reply) => said(name, reply, m.id))]));
      return [...chats, ...(T.has('Notes') ? notes : []), ...(T.has('Channels') ? messages : [])];
    }

    const FILTER = /^(tag|folder|pinned|shared|archived):(.*)$/;
    const passes = {
      tag: (chat, value) => (value === 'none' ? !chat.tags.length : chat.tags.includes(value)),
      folder: (chat, value) => slug(chat.folder) === value,
    };
    // As routers/search.py: every word has to be in there, and titles count more than text
    function find({ q, kind, sharing, scope }) {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean), terms = words.filter((word) => !FILTER.test(word));
      const filters = words.map((word) => word.match(FILTER)).filter((m) => m && m[2]), [place, name] = [scope.split(':')[0], scope.slice(scope.indexOf(':') + 1)];
      const rank = (hit) => (terms.length ? (hit.title.toLowerCase() === terms.join(' ') ? 0 : hit.title.toLowerCase().includes(terms.join(' ')) ? 1 : 3) : hit.pinned ? 0 : 1);
      return everything().filter((hit) => (kind === 'all' || hit.kind === kind)
        && (sharing === 'all' || hit.mine === (sharing === 'mine'))
        && (!scope || (place === 'folder' ? hit.kind === 'chat' && hit.folder === name : hit.channel === name))
        && (!hit.archived || filters.some(([, key]) => key === 'archived'))
        && filters.every(([, key, value]) => hit.kind === 'chat' && (passes[key] ? passes[key](hit, value) : String(hit[key]) === value))
        && terms.every((term) => (hit.title + ' ' + hit.text).toLowerCase().includes(term)))
        .sort((a, b) => rank(a) - rank(b) || b.at - a.at);
    }
    function snippet(text, q) {
      const terms = q.toLowerCase().split(/\s+/).filter((word) => word && !FILTER.test(word));
      const from = Math.max(0, Math.min(...terms.map((term) => text.toLowerCase().indexOf(term)).filter((at) => at >= 0), Infinity) - 50);
      return Number.isFinite(from) && from ? '…' + text.slice(from, from + 200) : text.slice(0, 200);
    }
    function marked(text, q) {
      const terms = [...new Set(q.trim().split(/\s+/).filter(Boolean))].map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      return terms.length ? text.split(new RegExp(`(${terms.join('|')})`, 'gi')).map((part, i) => (i % 2 ? html`<mark>${part}</mark>` : part)) : text;
    }

    // ── Search ──

    const SHARING = { all: 'All', mine: 'Created by you', shared: 'Shared with you' };
    const WORDS = { tag: 'search for tags', folder: 'search for folders', pinned: 'search for pinned chats', shared: 'search for shared chats', archived: 'search for archived chats' };
    const QUIET = 'focus-ring flex h-[1.6875rem] shrink-0 items-center justify-center gap-1 rounded-lg px-1.5 text-[0.6875rem] font-normal text-base-500 hover:bg-base-1000/[0.035] hover:text-base-700 dark:text-base-400 dark:hover:bg-base-0/[0.045] dark:hover:text-base-200';
    const CROSS = 'focus-ring flex h-[1.6875rem] shrink-0 items-center justify-center rounded-lg text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0';
    const PICKED = () => (T.contrast() ? ['bg-base-200', 'dark:bg-base-800'] : ['bg-base-1000/[0.035]', 'dark:bg-base-0/[0.045]']);
    const HOVER = ['hover:bg-base-50/40', 'dark:hover:bg-base-800/40'];
    const MENU = 'app-dropdown-menu rounded-xl! p-0.5! border border-base-100 dark:border-base-800 z-50 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg [&>button,&>.dropdown-items>button]:flex [&>button,&>.dropdown-items>button]:w-full [&>button,&>.dropdown-items>button]:h-[1.6875rem] [&>button,&>.dropdown-items>button]:items-center [&>button,&>.dropdown-items>button]:gap-2 [&>button,&>.dropdown-items>button]:rounded-xl! [&>button,&>.dropdown-items>button]:px-2! [&>button,&>.dropdown-items>button]:text-[0.8125rem] [&>button:hover,&>.dropdown-items>button:hover]:bg-base-50/60 dark:[&>button:hover,&>.dropdown-items>button:hover]:bg-base-800/60 [&>button_svg,&>.dropdown-items>button_svg]:size-3.5 [&>hr,&>.dropdown-items>hr]:my-0.5 [&>hr,&>.dropdown-items>hr]:mx-1';
    const RULE = html`<hr class="border-base-100 dark:border-base-800">`;
    let hits = [], suggesting = false, suggestion = -1, panel = '', opener = null;
    const previewOn = () => S.preview ?? window.innerWidth >= 768;
    const picked = () => hits[S.dialog.at];
    const slot = (name) => shown.querySelector(`[data-slot="${name}"]`);
    const field = () => shown.querySelector('[data-search-input]');
    const day = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    DIALOGS.search = (d) => html`<div class="set-form m-auto max-w-full mx-2 shadow-3xl min-h-fit scrollbar-hidden border bg-base-0 dark:bg-base-900 rounded-2xl !border-base-100 dark:!border-base-850 ${previewOn() ? 'w-[70rem]' : 'w-[56rem]'}" data-search-box>
<div class="relative flex max-h-[85dvh] flex-col font-normal text-[0.8125rem] text-base-700 dark:text-base-100">
<div class="flex h-11 shrink-0 items-center gap-2 px-3">${icon('search', 'size-3.5 shrink-0 text-base-500 dark:text-base-400')}<input data-search-input class="h-8 min-w-0 flex-1 bg-transparent text-[0.8125rem] font-normal outline-hidden placeholder:text-base-400 dark:placeholder:text-base-500" placeholder="Search workspace…" aria-label="Search your workspace" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="500" value="${d.q}"><div class="contents" data-slot="tools"></div></div>
<div data-slot="chips"></div><div data-slot="panel"></div>
<div class="flex h-[min(36rem,70dvh)] min-h-40 border-t border-base-100/60 dark:border-base-800/40"><div data-slot="list" class="min-w-0 flex-1 flex-col overflow-y-auto p-1 scrollbar-hidden"></div><div class="contents" data-slot="preview"></div></div>
<div data-slot="foot" class="flex h-8 shrink-0 items-center justify-between gap-2 border-t border-base-100/60 px-2 dark:border-base-800/40"></div>
</div></div>`;

    const scopeName = (scope) => scope.slice(scope.indexOf(':') + 1);
    function drawTools() {
      const d = S.dialog;
      T.fill(slot('tools'), html`${d.q && html`<button type="button" class="${CROSS}" aria-label="Clear search" data-do="clearSearch">${icon('xmark', 'size-3')}</button>`}
<button type="button" class="${QUIET}" aria-label="Content type: ${KINDS[d.kind]?.[0] || 'Everything'}" aria-expanded="${String(panel === 'types')}" data-do="panel:types">${KINDS[d.kind]?.[0] || 'Everything'}${icon('down', 'size-2.5')}</button>
<button type="button" class="${QUIET} ${/^(filters|view|location)$/.test(panel) && PICKED().join(' ')}" aria-label="Filters" aria-expanded="${String(/^(filters|view|location)$/.test(panel))}" data-do="panel:filters">${icon('sliders', 'size-3.5')}</button>
<button type="button" class="${CROSS}" aria-label="Close search" data-do="close">${icon('xmark', 'size-3.5')}</button>`);
      const chip = (act, label, text) => html`<button type="button" class="${QUIET} !h-[1.375rem] max-w-48 bg-base-50/60 dark:bg-base-800/40" data-do="${act}" aria-label="${label}"><span class="truncate">${text}</span>${icon('xmark', 'size-2.5 shrink-0')}</button>`;
      T.fill(slot('chips'), (d.sharing !== 'all' || d.scope) && html`<div class="-mt-1 flex flex-wrap items-center gap-1 px-3 pb-1.5">${d.sharing !== 'all' && chip('sharing:all', 'Remove sharing filter', SHARING[d.sharing])}${d.scope && chip('scope:', 'Remove location filter', scopeName(d.scope))}</div>`);
    }

    function suggestions() {
      const word = S.dialog.q.split(' ').at(-1).toLowerCase(), [name, value] = word.split(':');
      if (!suggesting || panel || !word) return [];
      if (value === undefined) return Object.keys(WORDS).filter((key) => key.startsWith(word)).map((key) => ({ value: key + ':', label: key + ':', about: WORDS[key] }));
      const options = name === 'tag' ? [...[...new Set(Object.values(D.tags).flat())].map((tag) => [slug(tag), tag]), ['none', 'Untagged']]
        : name === 'folder' ? folders.list.map((f) => [slug(f.name), f.name]) : name in WORDS ? [['true', 'true'], ['false', 'false']] : [];
      return options.filter(([id]) => id.startsWith(value) && id !== value).map(([id, label]) => ({ value: `${name}:${id} `, label, about: id === label ? '' : id }));
    }
    function applySuggestion(item) {
      const input = field();
      input.value = S.dialog.q.slice(0, S.dialog.q.lastIndexOf(' ') + 1) + item.value;
      input.focus();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const check = icon('check', 'ms-auto size-3.5 shrink-0');
    const option = (act, label, on, name) => html`<button type="button" data-do="${act}" ${on !== undefined && html`aria-pressed="${String(on)}"`}>${name && icon(name, 'size-3.5')}<span class="min-w-0 truncate">${label}</span>${on && check}</button>`;
    const PANELS = {
      types: () => html`<div class="absolute top-10 end-12 z-10"><div class="${MENU} min-w-32 font-normal">${option('kind:all', 'Everything')}${Object.entries(KINDS).filter(([kind]) => ({ message: T.has('Channels'), note: T.has('Notes') })[kind] ?? true).map(([kind, [label, name]]) => option('kind:' + kind, label, undefined, name))}</div></div>`,
      filters() {
        const d = S.dialog, sub = (name, label, value) => html`<button type="button" data-do="panel:${name}" data-sub aria-haspopup="menu" aria-expanded="${String(panel === name)}" class="focus-ring flex h-[1.6875rem] w-full items-center gap-2 rounded-xl px-2 text-[0.8125rem] font-normal"><span>${label}</span><span class="ms-auto truncate text-base-500 dark:text-base-400">${value}</span>${icon('right', 'size-3.5 shrink-0 text-base-400')}</button>`;
        const groups = [['Folders', 'chat', folders.list.map((f) => 'folder:' + f.name)], ['Channels', 'message', Object.keys(channels).map((name) => 'channel:' + name)]];
        const list = panel === 'view' ? Object.entries(SHARING).map(([id, label]) => option('sharing:' + id, label, d.sharing === id))
          : panel === 'location' && [option('scope:', 'Everywhere', !d.scope), groups.map(([label, kind, scopes]) => (d.kind === 'all' || d.kind === kind) && scopes.length > 0 && [html`<div class="px-2 pb-1 pt-2 text-[0.6875rem] text-base-500 dark:text-base-400">${label}</div>`, scopes.map((scope) => option('scope:' + scope, scopeName(scope), d.scope === scope))])];
        return html`<div class="absolute end-2 top-10 z-10 w-52 max-w-[calc(100%-1rem)]"><div class="${MENU}">${sub('view', 'View', SHARING[d.sharing])}${sub('location', 'Location', d.scope ? scopeName(d.scope) : 'Everywhere')}${(d.kind !== 'all' || d.sharing !== 'all' || d.scope) && html`${RULE}${option('resetSearch', 'Reset')}`}</div>
${list && html`<div data-sub-list class="${MENU} w-52 max-h-64 overflow-y-auto scrollbar-hover font-normal absolute top-0 end-full max-sm:end-0 max-sm:top-16 me-1">${list}</div>`}</div>`;
      },
      actions: () => html`<div class="absolute bottom-9 end-1 z-10"><div class="${MENU} min-w-56 font-normal">${picked() && html`${button('openHit', html`Open result<span class="ms-auto text-xs text-base-400">↵</span>`, '')}${option('preview', previewOn() ? 'Hide preview' : 'Show preview')}${option('copyLink', 'Copy link')}${RULE}`}${option('newChat', 'Start a new conversation')}${option('newNote', 'Create a new note')}</div></div>`,
    };
    PANELS.view = PANELS.location = PANELS.filters;
    function drawPanel() {
      const list = suggestions(), input = field();
      suggestion = Math.min(suggestion, list.length - 1);
      T.fill(slot('panel'), panel ? PANELS[panel]() : list.length > 0 && html`<div id="workspace-search-suggestions" class="absolute start-6 top-10 z-10 w-64 max-w-[calc(100%-2rem)]" role="listbox" aria-label="Search options"><div class="${MENU} max-h-64 overflow-y-auto scrollbar-hover font-normal">${list.map((item, i) => html`<button type="button" id="search-suggestion-${i}" role="option" aria-selected="${String(i === suggestion)}" tabindex="-1" class="${i === suggestion && PICKED().join(' ')}" data-suggestion="${i}"><span class="min-w-0 truncate">${item.label}</span>${item.about && html`<span class="ms-auto truncate text-[0.6875rem] text-base-500 dark:text-base-400">${item.about}</span>`}</button>`)}</div></div>`);
      input.setAttribute('aria-expanded', String(list.length > 0 || hits.length > 0));
      input.setAttribute('aria-controls', list.length ? 'workspace-search-suggestions' : 'workspace-search-results');
      input.setAttribute('aria-activedescendant', list.length ? suggestion >= 0 ? 'search-suggestion-' + suggestion : '' : picked() ? 'search-result-' + S.dialog.at : '');
    }
    function setPanel(name) {
      const within = slot('panel').contains(document.activeElement), sub = /view|location/.test(name) || /view|location/.test(panel);
      if (!panel) opener = document.activeElement;
      const was = panel;
      panel = name;
      suggesting = false;
      drawTools();
      drawPanel();
      if (!panel) { if (within) (opener?.isConnected ? opener : slot('tools').querySelector(`[data-do="panel:${was}"]`) || field()).focus(); return; }
      if (window.innerWidth < 640) return;
      (sub && name === 'filters' ? slot('panel').querySelector(`[data-do="panel:${was}"]`) : slot('panel').querySelector('[data-sub-list] button') || slot('panel').querySelector('button')).focus();
    }

    function drawList() {
      const d = S.dialog;
      hits = find(d);
      d.at = Math.max(0, Math.min(d.at, hits.length - 1));
      T.fill(slot('list'), html`<div class="flex h-6 shrink-0 items-center justify-between px-2 text-[0.6875rem] text-base-500 dark:text-base-400"><span id="workspace-search-results-label">${d.q.trim() ? 'Results' : 'Pinned & recent'}</span><span>${hits.length || ''}</span></div>
<div class="sr-only" aria-live="polite" aria-atomic="true">${d.q.trim() && (hits.length ? hits.length === 1 ? '1 item' : hits.length + ' items' : 'No results found')}</div>
<div id="workspace-search-results" role="listbox" aria-labelledby="workspace-search-results-label" tabindex="-1" class="outline-hidden">${hits.map((hit, i) => html`<div id="search-result-${i}" role="option" tabindex="-1" data-hit="${i}" class="flex min-h-8 cursor-pointer items-center gap-2 rounded-xl px-2 py-1 text-start font-normal transition-colors duration-75">${icon(KINDS[hit.kind][1], 'size-3.5 shrink-0 text-base-500 dark:text-base-400')}<div class="min-w-0 flex-1"><div class="flex items-center gap-2 leading-5"><span class="min-w-0 flex-1 truncate">${marked(hit.title, d.q)}</span><span class="hidden max-w-[35%] truncate text-[0.6875rem] text-base-500 dark:text-base-400 sm:block">${hit.context}</span>${hit.pinned && icon('p-pin', 'size-2.5 shrink-0 text-base-400')}</div>${d.q.trim() && hit.text && html`<div class="truncate text-xs leading-4 text-base-500 dark:text-base-400">${marked(snippet(hit.text, d.q), d.q)}</div>`}</div></div>`)}</div>
${!hits.length && html`<div class="m-auto px-5 py-6 text-center text-xs text-base-500 dark:text-base-400"><p>${d.q ? 'No matches found' : 'Nothing here yet'}</p><p class="mt-1 text-[0.6875rem]">Try another word or broaden your filters.</p>${(d.kind !== 'all' || d.sharing !== 'all' || d.scope) && html`<button type="button" class="mt-2 underline underline-offset-2" data-do="resetSearch">Clear filters</button>`}</div>`}`);
      drawPick();
    }
    // The chat as it looks for someone who can only read it
    function chatPreview(hit) {
      const box = T.el(T.raw(`<div>${window.__tdpChats[hit.key]?.html || ''}</div>`));
      box.querySelectorAll('.branch[hidden], .followups-wrap, .hover-reveal:not(time)').forEach((e) => e.remove());
      box.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      return html`<div class="truncate px-3 pb-1 text-[0.8125rem] font-normal">${hit.title}</div><div class="chat-preview min-h-0 flex-1 overflow-y-auto scrollbar-hover @container" data-end tabindex="-1"><div inert class="flex flex-col w-full pt-2 pb-0 [&_.message-listitem]:!mb-1 [&_.message-listitem]:!max-w-none [&_.message-listitem]:!px-3 [&_.markdown-prose]:!text-xs [&_.markdown-prose]:!leading-snug [&_.text-sm]:!text-xs [&_.rounded-3xl]:!rounded-2xl [&_.chat-user_.rounded-3xl]:!bg-base-50 dark:[&_.chat-user_.rounded-3xl]:!bg-base-800 [&_.px-4]:!px-3 [&_.font-medium]:!font-normal">${T.raw(box.innerHTML)}</div></div>`;
    }
    // A note's checklist as chat/Messages/Markdown/MarkdownTokens.svelte draws one
    function asMarkdown(body) {
      const box = T.el(T.raw(`<div>${body}</div>`));
      box.querySelectorAll('[data-type="taskList"]').forEach((list) => {
        list.removeAttribute('data-type');
        [...list.children].forEach((li) => T.fill(li, html`<input class="task-checkbox pointer-events-none" type="checkbox" tabindex="-1" ${li.dataset.checked === 'true' && T.raw('checked')}><div class="task-content">${T.raw(li.lastElementChild.innerHTML)}</div>`).className = 'text-start relative list-none');
      });
      return T.raw(box.innerHTML);
    }
    const textPreview = (hit) => html`<div class="min-h-0 flex-1 overflow-y-auto px-3 pb-3 scrollbar-hidden"><h2 class="text-[0.8125rem] font-normal leading-5 break-words">${hit.title}</h2><div class="mt-1 text-[0.6875rem] text-base-500 dark:text-base-400">${hit.context} · ${day(hit.at)}</div><div class="mt-3 break-words text-xs leading-snug text-base-600 dark:text-base-300"><div data-note-preview class="markdown-prose !text-xs !leading-snug font-normal [&_p]:!text-xs [&_p]:!leading-snug [&_h1]:!text-xs [&_h2]:!text-xs [&_h3]:!text-xs [&_h1]:!font-normal [&_h2]:!font-normal [&_h3]:!font-normal [&_strong]:!font-normal [&_a]:!font-normal [&_ul]:!my-1 [&_ol]:!my-1 [&_li]:!leading-snug">${asMarkdown(hit.body)}</div></div></div>`;
    // The hit that is picked: its row, its preview and the footer
    function drawPick() {
      const hit = picked(), on = !!hit && previewOn(), list = slot('list');
      list.classList.toggle('flex', !on);
      list.classList.toggle('hidden', on);
      list.classList.toggle('sm:flex', on);
      list.querySelectorAll('[data-hit]').forEach((row, i) => {
        const is = i === S.dialog.at;
        row.setAttribute('aria-selected', String(is));
        PICKED().forEach((c) => row.classList.toggle(c, is));
        HOVER.forEach((c) => row.classList.toggle(c, !is));
      });
      T.fill(slot('preview'), on && html`<section class="flex w-full min-w-0 flex-col border-base-100/60 sm:w-[45%] sm:border-s dark:border-base-800/40" aria-label="Result preview"><div class="flex h-8 shrink-0 items-center justify-between px-2 text-[0.6875rem] text-base-500 dark:text-base-400"><button type="button" class="${QUIET}" data-do="preview">${icon('arrow-left', 'size-3')}<span>Back</span></button><span>${KINDS[hit.kind][0]}</span></div>${hit.kind === 'chat' ? chatPreview(hit) : textPreview(hit)}</section>`);
      const end = slot('preview').querySelector('[data-end]');
      if (end) end.scrollTop = end.scrollHeight;
      T.fill(slot('foot'), html`<span class="min-w-0 truncate ps-1 text-[0.6875rem] text-base-500 dark:text-base-400">${hit ? hit.context : 'Workspace search'}</span><div class="flex shrink-0 items-center gap-0.5"><button type="button" class="${QUIET}" data-do="openHit" ${!hit && 'disabled'}>Open<span class="text-base-400">↵</span></button><button type="button" class="${QUIET}" data-do="preview" aria-pressed="${String(previewOn())}" title="Preview (Ctrl/Cmd + Enter)" ${!hit && 'disabled'}>${icon('eye', 'size-3')}<span class="hidden sm:inline">Preview</span></button><button type="button" class="${QUIET}" data-do="panel:actions" aria-expanded="${String(panel === 'actions')}">Actions<span class="text-[0.625rem] text-base-400">⌘K</span></button></div>`);
      T.save();
    }
    function drawSearch() {
      const box = shown.querySelector('[data-search-box]');
      box.classList.toggle('w-[70rem]', previewOn());
      box.classList.toggle('w-[56rem]', !previewOn());
      drawTools();
      drawList();
      drawPanel();
    }
    // Any other choice starts at the top of the list again
    function narrow(change) {
      Object.assign(S.dialog, { at: 0 }, change);
      panel = '';
      drawSearch();
      field().focus();
    }
    function pick(at) {
      S.dialog.at = Math.max(0, Math.min(hits.length - 1, at));
      drawPick();
      drawPanel();
      shown.querySelector(`[data-hit="${S.dialog.at}"]`)?.scrollIntoView({ block: 'nearest' });
    }
    // Leaves Search, and Settings if it is open below
    function leave(go) {
      D.closeModal(true);
      go();
    }
    function openHit(hit = picked()) {
      if (!hit) return;
      leave(() => {
        if (hit.kind === 'chat') return T.chat(hit.key);
        if (hit.kind === 'note') return T.open('library', { note: hit.key }, hit.key);
        channels[hit.channel].thread = hit.thread || 0;
        T.open('channel', { name: hit.channel }, hit.channel);
        const row = document.querySelector(`.page-view:not([hidden]) .ch-message[data-id="${hit.key}"]`);
        row?.scrollIntoView({ block: 'center' });
        row?.classList.add('highlight');
        setTimeout(() => row?.classList.remove('highlight'), 2000);
      });
    }
    const pathOf = (hit) => (hit.kind === 'chat' ? '/c/' : hit.kind === 'note' ? '/notes/' : `/channels/${hit.channel}?message=`) + hit.key;
    Object.assign(DO, {
      panel: (name) => setPanel(panel === name ? (/view|location/.test(name) ? 'filters' : '') : name),
      kind: (kind) => narrow({ kind, scope: kind === 'all' || S.dialog.scope.startsWith({ chat: 'folder:', message: 'channel:' }[kind]) ? S.dialog.scope : '' }),
      sharing: (sharing) => narrow({ sharing }),
      scope: (scope) => narrow({ scope }),
      resetSearch: () => narrow({ kind: 'all', sharing: 'all', scope: '' }),
      clearSearch() { field().value = ''; narrow({ q: '' }); },
      preview() { S.preview = !previewOn(); narrow({ at: S.dialog.at }); },
      openHit: () => openHit(),
      copyLink() { T.copy(pathOf(picked()), 'Link copied to clipboard'); setPanel(''); },
      newChat() { const { q } = S.dialog; leave(() => { T.chat('new'); if (q.trim()) window.__tdpChat.send(q); }); },
      newNote() {
        const { q } = S.dialog;
        leave(() => {
          window.__tdpNewNote();
          const note = library.notes[0];
          if (q) { note.body = html`<p>${q}</p>`.text; T.open('library', { note: note.id }, note.id); }
        });
      },
    });

    function searchKeys(e) {
      const inField = e.target === field(), list = inField ? suggestions() : [];
      if (e.isComposing) return;
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      const stop = () => { e.preventDefault(); e.stopPropagation(); };
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { stop(); return DO.panel('actions'); }
      if (list.length && step) { stop(); suggestion = Math.max(0, Math.min(list.length - 1, suggestion + step)); return drawPanel(); }
      if (list.length && (e.key === 'Tab' || (e.key === 'Enter' && list[suggestion]))) { stop(); return applySuggestion(list[Math.max(0, suggestion)]); }
      if (panel) {
        const rows = [...(document.activeElement.closest('[data-sub-list]') || slot('panel').querySelector('.app-dropdown-menu')).querySelectorAll('button')], at = rows.indexOf(document.activeElement);
        if (step && at >= 0) { stop(); rows[(at + step + rows.length) % rows.length].focus(); }
        if (e.key === 'ArrowRight' && document.activeElement.matches('[data-sub]')) { stop(); setPanel(document.activeElement.dataset.do.slice(6)); }
        if (e.key === 'ArrowLeft' && /view|location/.test(panel)) { stop(); setPanel('filters'); }
        return;
      }
      if (!inField) return;
      if (step) { stop(); pick(S.dialog.at + step); }
      if (e.key === 'Enter' && picked()) { stop(); if (e.ctrlKey || e.metaKey) DO.preview(); else openHit(); }
    }
    function search(from = {}) {
      if (S.dialog?.type === 'search' && shown?.isConnected) return field().focus();
      suggesting = false;
      panel = '';
      const box = open({ type: 'search', q: '', kind: 'all', sharing: 'all', scope: '', at: 0, ...from });
      T.on(box, 'keydown', '[data-search-box]', (_, e) => searchKeys(e));
      // A link in the preview does what it does in the note. A palette can be tried with Search still open, like
      // one after the other, and whatever opens a page or asks something has Search out of the way first
      T.on(box, 'click', '[data-note-preview] a[href^="/"]', (link, e) => {
        const href = link.getAttribute('href');
        if (href.startsWith('/palette/')) return;
        e.preventDefault();
        leave(() => T.follow(href));
      });
      T.on(box, 'input', '[data-search-input]', (input) => {
        suggesting = true;
        suggestion = input.value.split(' ').at(-1).includes(':') ? 0 : -1;
        panel = '';
        Object.assign(S.dialog, { q: input.value, at: 0 });
        drawSearch();
      });
      box.addEventListener('focusout', (e) => { if (e.target === field() && suggesting) { suggesting = false; drawPanel(); } });
      // Picking one must not take the focus from the field first
      T.on(box, 'mousedown', '[data-suggestion], [data-hit]', (_, e) => e.preventDefault());
      T.on(box, 'click', '[data-suggestion]', (hit) => applySuggestion(suggestions()[hit.dataset.suggestion]));
      T.on(box, 'mouseover', '[data-hit]', (row) => { if (Number(row.dataset.hit) !== S.dialog.at) { S.dialog.at = Number(row.dataset.hit); drawPick(); } });
      T.on(box, 'click', '[data-hit]', (row) => { pick(Number(row.dataset.hit)); if (previewOn()) field().focus(); else openHit(); });
      T.on(box, 'dblclick', '[data-hit]', () => openHit());
      box.addEventListener('click', (e) => { if (panel && e.target.isConnected && !e.target.closest('[data-slot="panel"], [data-do^="panel:"]')) setPanel(''); });
      drawSearch();
    }
    D.search = () => search();

    // ── Share Chat. Who may see a chat is an access list as in Workspace, with one more way ──

    const VISIBILITY = [[false, 'Private', 'lock'], [true, 'Public', 'globe'], ['link', 'Open', 'globe']];
    DIALOGS.share = ({ key }) => {
      const share = shareOf(key), given = share.access.open || Object.keys(share.access.people).length > 0;
      return html`<div class="${PANEL} w-[42rem] rounded-3xl"><div class="flex justify-between dark:text-base-300 px-4 pt-3 pb-1"><div class="text-sm font-medium self-center">Share Chat</div><button type="button" class="${CLOSE}" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div>
<div class="px-5 pt-1 pb-5 w-full flex flex-col"><div class="text-xs dark:text-base-300">${share.link ? html`You have shared this chat before. Click here to <button type="button" class="underline" data-do="deleteLink">delete this link</button> and create a new shared link.` : 'Your link is private until you choose who can view it.'}</div>
<div class="mt-3">${share.mode === 'Allow replies' && html`<p class="mb-3 text-xs text-base-500">People who can reply may get access to this chat’s machine and files.</p>`}${T.accessControl(share.access, { chat: true })}${given && html`<label class="flex w-full items-center justify-between mt-3 mb-1 text-xs"><span>Sharing mode</span><select class="bg-transparent text-xs outline-none pe-5" data-sharing>${['Clone only', 'Allow replies'].map((mode) => html`<option ${share.mode === mode && 'selected'}>${mode}</option>`)}</select></label>`}</div>
<div class="flex flex-wrap justify-end gap-1 mt-3">${T.has('Community Sharing') && html`<button type="button" class="${SECOND} pointer-events-none" disabled>Share to Open WebUI Community</button>`}<button type="button" class="${MAIN}" id="copy-and-share-chat-button" data-do="shareLink">${icon('link', 'size-3.5')}${share.link ? 'Update and Copy Link' : 'Copy Link'}</button></div></div></div>`;
    };
    DIALOGS.addAccess = (d) => html`<div class="set-form contents">${T.addAccess(d, shareOf(d.back.key).access)}</div>`;
    function changeAccess(change) {
      change(shareOf((S.dialog.back || S.dialog).key));
      T.toast('Access updated');
      if (S.dialog.back) T.closeModal(); else repaint();
    }
    Object.assign(DO, {
      shareLink() { shareOf(S.dialog.key).link = true; T.copy('/s/' + S.dialog.key, 'Copied shared chat URL to clipboard!'); repaint(); },
      deleteLink() { const { key } = S.dialog; ask('Confirm your action', 'This action cannot be undone. Do you wish to continue?', () => { delete S.shared[key]; open({ type: 'share', key }); }, 'Delete'); },
      visibility: (_, hit) => T.menu(hit, VISIBILITY.map(([to, label, name]) => ({ label, icon: name, on: shareOf(S.dialog.key).access.open === to, run: () => changeAccess((share) => { share.access.open = to; }) })), { align: 'start' }),
      revoke: (name) => changeAccess((share) => { delete share.access.people[name]; }),
      addAccess: () => open({ type: 'addAccess', adding: { q: '', picked: [] }, back: S.dialog }),
      person(name) { const a = S.dialog.adding; a.picked = a.picked.includes(name) ? a.picked.filter((other) => other !== name) : [...a.picked, name]; repaint(); },
      grant: () => changeAccess((share) => S.dialog.adding.picked.forEach((name) => { share.access.people[name] = 'read'; })),
      closeDialog: () => T.closeModal(),
      close: () => T.closeModal(),
    });
    T.on(document.body, 'input', '.set-form [data-sharing]', (field) => changeAccess((share) => { share.mode = field.value; }));
    T.on(document.body, 'input', '.set-form [data-people]', (field) => { S.dialog.adding.q = field.value; repaint(); });
    D.share = (key = window.__tdpChat.key()) => open({ type: 'share', key });

    // ── The rows of Settings, out of TABLE and of the forms below ──

    const KINDS_OF_FIELD = { '"': 'text', "'": 'password', '#': 'number', ':': 'short', '=': 'area', '@': 'date' };
    function controlOf(text) {
      const [sign, rest] = [text[0], text.slice(1)];
      if (text === 'fold' || text === 'scale' || text === 'colors') return { type: text };
      if (sign === '+' || sign === '-') return { type: 'switch', value: sign === '+', more: rest.replace(/[ ()]/g, '') };
      if (sign === '^' || sign === '!') return { type: sign === '^' ? 'keys' : 'fixed', value: rest };
      if (sign === '[') {
        const options = rest.slice(rest[0] === '/' ? 1 : 0, -1).split(' | ').flatMap((name) => (name === '$models' ? MODELS : name));
        const value = (options.find((name) => name[0] === '*') || options[0]).replace('*', '');
        return { type: text[1] === '/' ? 'wide' : 'pick', value, options: options.map((name) => name.replace('*', '')) };
      }
      if (sign === '(') {
        const steps = rest.slice(0, -1).split(' / ');
        return steps.length > 1 ? { type: 'cycle', value: steps[0], steps } : { type: 'act', name: steps[0] };
      }
      const [value, hint = ''] = rest.split(/ ?\? /);
      return { type: KINDS_OF_FIELD[sign], value: value.replaceAll('\\n', '\n'), hint };
    }
    function parse(page, text) {
      let section = '', off = false;
      return text.trim().split('\n').map((line) => {
        if (line.startsWith('# ')) { section = line.slice(2); off = false; return null; }
        const marks = line.match(/^[<>]*/)[0], body = line.slice(marks.length), block = body.match(/^\{(\w+)\}$/)?.[1];
        if (block) { off ||= block === 'locked'; return { section, marks, block }; }
        const [label, control = '', about = ''] = body.split(' ~ ');
        const said = about.replace('$prompt', PROMPT).replace('$system', 'Default uses the System Model, or the chat model when none is set.');
        const c = controlOf(control.replace('$prompt', PROMPT));
        return { page, section, marks, label: label.trim(), about: said, key: `${section}/${label.trim()}`, off, ...c };
      }).filter(Boolean);
    }
    const PROMPT = 'Leave empty to use the default prompt, or enter a custom prompt';
    const ROWS = {};
    const isSwitch = (row) => ['switch', 'cycle', 'fold'].includes(row.type);
    const valueOf = (row, values) => (row.key in values ? values[row.key] : row.value);
    const foldName = (row) => row.page + '/' + row.key;
    const isOn = (row, values) => (row.type === 'fold' ? S.folds.includes(foldName(row)) : row.type === 'cycle' ? valueOf(row, values) !== row.value : valueOf(row, values));
    function visible(rows, values) {
      const above = [];
      return rows.filter((row) => {
        const depth = row.marks.length, over = above[depth - 1];
        const needs = row.page === 'p:Keyboard' && { 'New Note': 'Notes', 'New Canvas': 'Canvas' }[row.label];
        if (needs && !T.has(needs)) return false;
        if (/^p:(Preferences|Audio|Data Controls)$/.test(row.page) && !T.shown(row.label === 'Archive All Chats' ? 'Chat/Archive' : 'Settings/' + row.label)) return false;
        const shows = !depth || (!!over && over.shows && isOn(over.row, values) === (row.marks[depth - 1] === '>'));
        if (isSwitch(row)) above[depth] = { row, shows };
        return shows;
      });
    }

    const idOf = (row) => `set-${(row.page + ' ' + row.key).replace(/\W+/g, '-')}-control`;
    const selectBox = (options, value, attributes, cls = '', width = 'w-fit') => html`<div class="relative inline-flex ${width} max-w-full"><select class="${SELECT} ${cls}" ${attributes}>${options.map((name) => html`<option ${name === value && 'selected'}>${name}</option>`)}</select>${icon('down', 'pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 text-base-400 dark:text-base-500')}</div>`;
    const KEY = 'inline-flex min-h-[1.125rem] shrink-0 items-center justify-center rounded-full bg-base-100 px-[0.3125rem] py-0.5 text-[0.625rem] font-medium leading-none text-base-500 dark:bg-base-0/6 dark:text-base-400';
    let recording = '';
    const WELL = 'size-5 cursor-pointer appearance-none rounded-full border border-base-200 bg-transparent p-0 dark:border-base-700 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-none';
    const CONTROLS = {
      switch: (row, value, data) => html`<div class="flex items-center gap-2">${value && row.more && button('row:' + row.label, row.more)}${T.toggle(value, row.label, data)}</div>`,
      pick: (row, value, data) => selectBox(row.options, value, data),
      cycle: (row, value, data) => html`<button type="button" class="${LINK}" data-do="cycle" ${data}>${value}</button>`,
      act: (row, value, data) => html`<button type="button" class="${LINK}" data-do="row:${row.label}" id="${idOf(row)}">${row.name === 'Reindex' && reindexing ? 'Stop' : row.label === 'Chat Background Image' ? T.picture.name() : row.name}</button>`,
      number: (row, value, data) => html`<input type="number" class="h-7 w-28! ${FIELD}" placeholder="${row.hint}" value="${value}" ${data}>`,
      short: (row, value, data) => html`<input type="text" class="h-7 w-24 text-end ${FIELD}" placeholder="${row.hint}" value="${value}" ${data}>`,
      scale: (row) => html`<button type="button" class="${LINK}" data-do="scale" id="${idOf(row)}">${scaleName()}</button>`,
      colors() {
        const now = S.colors?.[mode()] || PAGE_COLORS[mode()];
        return html`<div class="flex items-center gap-2" role="group" aria-label="Colors">${S.colors?.[mode()] && button('resetColors', 'Reset')}${[['bg', 'Background'], ['fg', 'Text']].map(([key, label]) => html`<input type="color" class="${WELL}" title="${label}" aria-label="${label}" value="${now[key]}" data-well="${key}">`)}</div>`;
      },
      fixed: (row) => html`<span class="${KEY}">${row.value}</span>`,
      keys(row, value) {
        const taken = value && ROWS['p:Keyboard'].find((other) => other !== row && other.type === 'keys' && valueOf(other, valuesOf('p:Keyboard')) === value);
        return html`<div class="flex shrink-0 items-center justify-end gap-1">${recording === row.key ? html`<span tabindex="-1" class="inline-flex min-h-[1.125rem] items-center rounded-full bg-base-100 px-[0.4375rem] py-0.5 text-[0.625rem] leading-none text-base-500 dark:bg-base-0/6 dark:text-base-400">Press keys...</span>`
          : value ? html`<button type="button" class="inline-flex rounded-full" title="Click to rebind" data-do="record:${row.key}"><span class="${KEY}">${value}</span></button><button type="button" class="rounded-lg p-0.5 text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="Remove" title="Remove" data-do="unbind:${row.key}">${icon('xmark', 'size-3')}</button>`
            : html`<button type="button" class="text-[0.625rem] text-base-500 transition hover:text-base-400 dark:text-base-600" data-do="record:${row.key}">Unassigned</button>`}${taken && html`<span class="text-[0.5625rem] text-amber-500" title="Also bound to ${taken.label}">!</span>`}</div>`;
      },
    };
    const FIELDS = {
      text: (row, value, data) => html`<input type="text" class="h-7 w-full ${FIELD}" placeholder="${row.hint}" value="${value}" ${data}>`,
      password: (row, value, data) => html`<input type="password" autocomplete="off" class="h-7 w-full ${FIELD}" placeholder="${row.hint}" value="${value}" ${data}>`,
      date: (row, value, data) => html`<input type="date" class="h-7 w-full ${FIELD}" value="${value}" ${data}>`,
      wide: (row, value, data) => selectBox(row.options, value, data, '', 'w-full'),
      area: (row, value, data) => html`<textarea rows="${value.includes('\n') ? 6 : row.hint === PROMPT ? 1 : 2}" class="w-full py-1.5 ${FIELD}" placeholder="${row.hint}" ${data}>${value}</textarea>`,
    };
    function rowHtml(row, values) {
      if (row.block) return BLOCKS[row.block]();
      const value = valueOf(row, values), id = idOf(row), data = html`data-key="${row.key}" id="${id}" ${row.off && 'disabled'}`;
      const name = row.label.replace(/ Experimental$/, ''), label = html`${name}${name !== row.label && html` ${badge}`}`;
      const about = row.about && html`<p class="-mt-0.5 ${NOTE}">${row.about}</p>`;
      if (row.type === 'fold') return html`<button type="button" class="flex w-full items-center justify-between py-1 ${LINK}" data-do="fold:${foldName(row)}" aria-expanded="${String(isOn(row, values))}"><span class="${NAME}">${label}</span>${chevron}</button>${about}`;
      if (FIELDS[row.type]) return html`<div>${row.label && html`<label class="${NAME}" for="${id}">${label}</label>`}<div class="${row.label && 'mt-1'}">${FIELDS[row.type](row, value, data)}</div>${row.about && html`<p class="mt-0.5 ${NOTE}">${row.about}</p>`}</div>`;
      return html`<div class="${ROW}"><label class="${LABEL}" for="${id}">${label}</label><div class="min-w-0 max-w-full shrink-0">${CONTROLS[row.type](row, value, data)}</div></div>${row.type === 'scale' && S.scale !== 1 && scaleBar()}${about}`;
    }
    function pageRows(page) {
      const values = valuesOf(page), groups = new Map();
      visible(ROWS[page], values).forEach((row) => groups.set(row.section, [...(groups.get(row.section) || []), row]));
      return html`<div class="text-sm">${[...groups].map(([title, rows], i) => html`<section class="w-full ${i ? 'mt-8' : ''}">${title && html`<h3 class="mb-3 text-[0.8125rem] font-[450] text-base-900 dark:text-base-100">${title}</h3>`}<div class="flex flex-col gap-2">${rows.map((row) => rowHtml(row, values))}</div></section>`)}</div>`;
    }

    // ── Special rows ──

    const mode = () => (root.classList.contains('light') ? 'light' : 'dark');
    const PAGE_COLORS = { light: { bg: '#ffffff', fg: '#000000' }, dark: { bg: '#121212', fg: '#ffffff' } };
    const isSystem = () => mode() === (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    if (!isSystem()) S.system = false;
    const scaleName = () => (S.scale === 1 ? 'Default' : S.scale + 'x');
    const scaleBar = () => html`<div class="flex items-center gap-2 px-1">${iconButton('scaleBy:-0.1', 'Decrease UI Scale', 'minus')}<input type="range" min="1" max="1.5" step="0.01" value="${S.scale}" aria-label="UI Scale" data-scale>${iconButton('scaleBy:0.1', 'Increase UI Scale', 'plus')}</div>`;
    function setScale(to) {
      S.scale = Math.round(Math.min(1.5, Math.max(1, to)) * 100) / 100;
      root.style.setProperty('--app-text-scale', S.scale);
      // The gallery has a slider for the same thing, and the last change counts
      parent.postMessage({ __tdpPreview: true, kind: 'textscale', scale: S.scale }, '*');
      T.save();
    }
    if (S.scale !== 1) setScale(S.scale);
    window.addEventListener('message', (e) => {
      if (e.source !== parent || e.data?.__tdpPreview !== true || e.data.kind !== 'textscale') return;
      S.scale = Number(e.data.scale);
      T.save();
    });

    // ── Lists one adds to, and the dialogs for it ──

    const LISTS = {
      webhooks: { title: 'Webhooks', about: 'Send product events as JSON to external services. Chat destinations receive readable messages.', none: 'No event webhooks configured.', add: 'Add webhook', edit: 'Edit webhook', need: ['URL'], saved: 'Webhook saved', deleted: 'Webhook deleted', sure: 'Are you sure you want to delete this webhook? This action cannot be undone.',
        name: (v) => v.Name || hostOf(v.URL), told: (v) => [hostOf(v.URL), v['All events'] === false ? v.Pattern || 'No events' : 'All events', v['Send events for'] || 'All users and system events'],
        rows: `Name ~ " ? Identity audit
URL ~ " ? https://example.com/events
Send events for ~ [All users and system events | System events only | Specific users or groups] ~ Receives matching events across the instance, including system/config events and events associated with any user.
All events ~ +
<Pattern ~ " ? Search or add pattern ~ Event names may change as Open WebUI evolves. Use broad patterns like user.* for integrations that should continue across new related events.` },
      connections: { menu: { 'OpenAI-Compatible (Chat Completions)': {}, 'OpenAI-Compatible (Responses)': { 'API Type': 'Responses' }, Ollama: { type: 'Ollama' } }, add: 'Add Connection', edit: 'Edit Connection', need: ['URL'], saved: 'OpenAI API settings updated', deleted: 'OpenAI API settings updated',
        name: (v) => v.URL, pills: (v) => (v.type === 'Ollama' ? ['Ollama'] : ['OpenAI-Compatible', v['API Type'] || 'Chat Completions']),
        rows: `URL ~ " ? API Base URL
Auth ~ [None | *Bearer | Session | OAuth]
API Key ~ ' ? API Key
API Type ~ [Chat Completions | Responses]
Advanced ~ fold
>Prefix ID ~ " ? Prefix ID ~ Prefix ID is used to avoid conflicts with other connections by adding a prefix to the model IDs - leave empty to disable` },
      connectors: { title: 'Connectors', none: 'No connectors configured.', menu: { MCP: { Type: 'MCP' }, OpenAPI: {} }, add: 'Add Connection', edit: 'Edit Connection', need: ['Name', 'URL'], saved: 'Connections saved successfully', deleted: 'Connections saved successfully',
        name: (v) => v.Name, pills: (v) => [v.Type || 'OpenAPI'],
        rows: `Type ~ [OpenAPI | MCP]
Name ~ " ? Enter name
URL ~ " ? API Base URL
Auth ~ [None | *Bearer | Session | OAuth]
API Key ~ ' ? API Key
Description ~ " ? Enter description` },
      machines: { title: 'Open Terminal', none: 'No machines configured.', add: 'Add Machine', edit: 'Edit Machine', need: ['URL'], saved: 'Machines saved', deleted: 'Machines saved', name: (v) => v.Name || v.URL, pills: () => ['Remote'],
        rows: `Name ~ " ? My Machine
ID ~ " ? auto
URL ~ " ? https://machine.example.com or ssh://user@host
Auth ~ [*Bearer | None | Session | OAuth]
API Key ~ ' ? API Key` },
      sources: { title: 'External Knowledge Sources', badge: true, none: 'No external knowledge sources configured.', add: 'Add Knowledge Connection', edit: 'Edit Knowledge Connection', need: ['Name', 'Endpoint'], saved: 'Connections saved successfully', deleted: 'Connections saved successfully', name: (v) => v.Name, pills: (v) => [v.Provider || 'OpenAI-compatible'],
        rows: `Name ~ " ? Research Knowledge
Provider ~ [OpenAI-compatible | Qdrant | Milvus | pgvector]
Description ~ "
Endpoint ~ " ? http://litellm:4000/v1
API Key / Token ~ '
List stores as knowledge bases ~ +` },
      routers: { title: 'Router Models', about: 'Send each request to a model based on routes you set.', none: 'No router models yet. Click the plus button to add one.', add: 'Add Router Model', edit: 'Edit Router Model', need: ['Model Name'], saved: 'Models configuration saved successfully', deleted: 'Models configuration saved successfully', name: (v) => v['Model Name'], told: (v) => [v.Default || MODELS[0]],
        rows: `Model Name ~ " ? Model Name
Description ~ = ? Enter description
Patterns ~ " ~ Regular expressions checked first, against the conversation. The first match wins, with no Decisions API call.
Default ~ [$models] ~ Used when no pattern or condition matches. First always picks the top model; Random picks one at random and hides it until rated.` },
      groups: { add: 'New Group', edit: 'Edit Group', need: ['Name'], saved: 'Group updated successfully', made: 'Group created successfully', deleted: 'Group deleted successfully',
        rows: `Name ~ " ? Group Name
Description ~ = ? Group Description
Who can share to this group ~ [No one | *Members | Anyone]` },
      memories: { add: 'Add Memory', edit: 'Edit Memory', need: ['Memory'], saved: 'Memory updated successfully', made: 'Memory added successfully', deleted: 'Memory deleted successfully',
        rows: `Type ~ (User / Context)
Memory ~ = ? Add a preference, fact, or instruction about you
Path ~ " ? Path` },
    };
    const hostOf = (url) => url.replace(/^\w+:\/\//, '').split('/')[0];
    Object.entries(LISTS).forEach(([name, list]) => { ROWS['form:' + name] = parse('form:' + name, list.rows).map((row) => ({ ...row, key: row.label })); });
    ROWS['form:size'] = parse('form:size', 'Width ~ # ? Width\nHeight ~ # ? Height').map((row) => ({ ...row, key: row.label }));

    const valuesOf = (scope) => (scope.startsWith('form:') ? S.dialog.draft : (S.values[scope] ||= {}));
    const missing = (d) => (LISTS[d.list]?.need || []).some((key) => !(d.draft[key] || '').trim());
    DIALOGS.form = (d) => {
      const list = LISTS[d.list], scope = 'form:' + d.list;
      return frame('w-[30rem] rounded-3xl', list ? d.at === null ? list.add : list.edit : 'Manage', html`<div class="flex flex-col w-full px-5 pb-4 dark:text-base-200"><div class="flex flex-col gap-2" data-scope="${scope}">${visible(ROWS[scope], d.draft).map((row) => rowHtml(row, d.draft))}</div><div class="flex justify-between items-center pt-4"><div>${list && d.at !== null && button('remove', 'Delete')}</div>${button('keep', 'Save', MAIN, missing(d) && 'disabled')}</div></div>`);
    };
    function openForm(list, at, draft) { open({ type: 'form', list, at, draft: draft || (at === null ? {} : copyOf(S.lists[list][at].v)) }); }
    function itemRow(name, it, i) {
      const list = LISTS[name], told = list.told?.(it.v).join(' - ');
      return html`<div class="group/setting-row flex w-full gap-2 items-center text-xs">${name === 'connections' && html`<img src="${window.__tdpChat.logo}" alt="" class="size-5 shrink-0 rounded-md object-cover">`}<div class="min-w-0 flex-1 flex flex-wrap items-center gap-1.5 ${it.on ? '' : 'opacity-50'}"><button type="button" class="min-w-0 max-w-full truncate text-start text-base-800 dark:text-base-200" data-do="edit:${name}:${i}">${list.name(it.v)}</button>${list.pills?.(it.v).map((text) => html`<span class="${PILL}">${text}</span>`)}${told && html`<span class="min-w-0 truncate text-base-500">- ${told}</span>`}</div>${iconButton(`edit:${name}:${i}`, 'Configure', 'settings')}${T.toggle(it.on, it.on ? 'Enabled' : 'Disabled', html`data-do="onOff:${name}:${i}"`)}</div>`;
    }
    function listBlock(name) {
      const list = LISTS[name], items = S.lists[name];
      return html`<div><div class="mb-2 flex w-full items-start justify-between gap-4"><div class="min-w-0"><div class="${NAME}">${list.title}${list.badge && html` ${badge}`}</div>${list.about && html`<div class="mt-1.5 ${NOTE}">${list.about}</div>`}</div>${iconButton('add:' + name, list.add, 'plus', PLUS)}</div><div class="flex flex-col gap-1">${items.map((it, i) => itemRow(name, it, i))}</div>${!items.length && html`<div class="${NOTE}">${list.none}</div>`}</div>`;
    }

    // ── Pages and parts of them with more than rows ──

    const VISIBLE = {
      Features: 'Vision, Audio Input, Video Input, File Upload, Preload files, Web Search, Image Generation, Video Generation, Code Interpreter, Machine, Usage, Citations, Status Updates, Memory, Follow Up Generation, Title Generation, Tags Generation, Builtin Tools',
      'Default Features': 'Web Search, Image Generation, Video Generation, Code Interpreter',
      'Builtin Tools': 'Time & Calculation, Ask User, Memory, Chat History, Users, Notes, Knowledge Base, Files, Channels, Notifications, Web Search, Image Generation, Video Generation, Code Interpreter, To-dos, Tasks, Canvas, Artifacts, Automations, Calendar, Subagents, Visualizations, Skills, Tool Creation, Model Creation',
      Chat: 'Capture, Compare text, Attach Webpage, Attach from Library, Attach Files, Attach Knowledge, Reference Chats, Selected Tools, Selected Skills, Selected Filters, Selected Web Search, Selected Image Generation, Selected Video Generation, Selected Code Interpreter, /status, /model, /settings, Usage, Merge Responses, Preview, Fork chat, Previews, Archive, Tags',
      Models: 'Set as default, Keep in Sidebar',
      Settings: 'Usage, Speech-to-Text Engine, Text-to-Speech Engine, Allow User Location, Chat Bubble UI, Widescreen Mode, Floating Quick Actions, Rich Text Input for Chat, Paste Large Text as File, Open Previews Automatically, iframe Sandbox Allow Scripts, iframe Sandbox Allow Same Origin, iframe Sandbox Allow Forms, iframe Sandbox Allow Downloads',
    };
    const switches = (page, groups) => groups.flatMap((section) => VISIBLE[section].split(', ').map((label) => ({ page, section, marks: '', label, key: `${section}/${label}`, type: 'switch', value: true })));
    ROWS.visible = switches('visible', Object.keys(VISIBLE));
    ROWS.capabilities = switches('capabilities', ['Features', 'Builtin Tools']);
    // One fold per section, drawn by `inside`
    function folds(page, inside) {
      const values = valuesOf(page);
      return html`<div class="space-y-0.5" data-scope="${page}">${[...new Set(ROWS[page].map((row) => row.section))].map((section) => {
        const row = { type: 'fold', page, key: section, label: section, marks: '' }, rows = visible(ROWS[page].filter((r) => r.section === section), values);
        return html`<div class="ps-2">${rowHtml(row, values)}${isOn(row, values) && html`<div class="pb-2 ps-3 pt-1">${inside(rows, values)}</div>`}</div>`;
      })}</div>`;
    }
    const switchGrid = (rows, values) => html`<div class="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">${rows.map((row) => html`<label class="flex min-h-8 cursor-pointer items-center justify-between gap-3 px-1 text-xs font-normal text-base-900 dark:text-base-100"><span>${row.label}</span>${T.toggle(valueOf(row, values), row.label, html`data-key="${row.key}"`)}</label>`)}</div>`;
    const stack = (rows, values) => html`<div class="flex flex-col gap-2">${rows.map((row) => rowHtml(row, values))}</div>`;
    const PHOTO = 'text-[0.6875rem] text-base-500 transition-colors duration-100 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300';
    const PLAIN_PLUS = 'flex size-6 items-center justify-end text-base-400 dark:text-base-600';
    const GROW = 'block min-h-5 max-h-40 min-w-0 w-full resize-none bg-transparent text-[0.8125rem] leading-5 outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 [field-sizing:content]';
    const entry = (name, i, key, hint) => html`<textarea rows="1" class="${GROW} text-base-700 dark:text-base-200" placeholder="${hint}" aria-label="${hint}" data-entry="${name}:${i}:${key}">${S.lists[name][i][key]}</textarea>`;
    const deleteEntry = (name, i) => html`<button type="button" class="flex size-6 shrink-0 items-center justify-center text-base-400 hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="Delete" data-do="dropEntry:${name}:${i}">${icon('xmark', 'size-3.5')}</button>`;
    const allModels = () => [...MODELS.map((name) => ({ id: slug(name).replaceAll('_', '-'), name, base: true })), ...workspace.models].map((it) => (it.base ? Object.assign(it, { on: true, ...valuesOf('models')[it.id] }) : it));
    const usageGrid = () => {
      const days = 7 * 70, every = S.usage || 'Daily';
      let sum = 0;
      const daily = Array.from({ length: days }, (_, i) => { const x = Math.sin(i * 12.9898) * 43758.5453, luck = x - Math.floor(x); return i > 260 && i % 7 < 5 && luck > 0.45 ? Math.round(luck * 9000 - 2500) : 0; });
      const shown = daily.map((n, i) => (every === 'Weekly' ? daily.slice(i - i % 7, i - i % 7 + 7).reduce((a, b) => a + b, 0) : every === 'Cumulative' ? (sum += n) : n)), top = Math.max(...shown);
      return html`<div class="mx-auto grid grid-flow-col w-full" style="gap: 3px; aspect-ratio: 70 / 7; grid-template-columns: repeat(70, minmax(0, 1fr)); grid-template-rows: repeat(7, minmax(0, 1fr))">${shown.map((n, i) => html`<div role="img" class="h-full w-full rounded-[0.125rem] bg-base-100 dark:bg-base-800" ${n > 0 && html`style="background: color-mix(in oklab, #10b981 ${Math.round(25 + n / top * 75)}%, transparent)"`} aria-label="${new Date(Date.now() - (days - 1 - i) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${n.toLocaleString('en-US')} tokens" title="${n.toLocaleString('en-US')} tokens"></div>`)}</div>`;
    };
    const searchRow = (hint, more) => html`<div class="flex shrink-0 items-center w-full gap-2 pb-1">${icon('search', 'size-3.5 shrink-0 text-base-400 dark:text-base-600')}<input data-find="q" class="${SEARCH}" aria-label="${hint}" placeholder="${hint}" maxlength="500" value="${S.q}">${more}</div>`;
    const typed = (text) => text.toLowerCase().includes(S.q.toLowerCase());
    const HEAD = 'mb-3 text-[0.8125rem] font-[450] text-base-900 dark:text-base-100';
    const facts = (list) => list.map(([name, value]) => html`<div class="flex min-h-7 items-center justify-between gap-2.5"><span class="${NAME}">${name}</span><span class="text-xs text-base-900 dark:text-base-0">${value}</span></div>`);
    const goes = (where, text) => html`<button type="button" class="focus-ring inline cursor-pointer rounded text-base-800 underline underline-offset-2 dark:text-base-200" data-do="${where}">${text}</button>`;
    const BLOCKS = {
      profile: () => html`<div><div class="w-full h-20 rounded-xl bg-base-100 dark:bg-base-850 [mask-image:linear-gradient(to_bottom,black_15%,rgba(0,0,0,0.65)_40%,transparent_85%)]"></div><div class="relative flex min-w-0 flex-wrap items-center justify-between gap-x-3 px-3 -mt-9"><div class="mb-2 flex items-center gap-4"><span class="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-base ring-1 ring-inset ring-base-200 dark:ring-base-0/10">${T.avatar(T.me, 'size-10')}${S.face && html`<span class="absolute text-white">${T.initials()}</span>`}</span><div class="flex flex-col gap-1"><span class="${NAME}" data-me>${T.me}</span><div class="flex flex-wrap items-center gap-2 text-[0.6875rem]">${button('noFiles', 'Upload Photo', PHOTO)}<span class="text-base-300 dark:text-base-700">·</span>${button('face:', 'Remove', PHOTO)}<span class="text-base-300 dark:text-base-700">·</span>${button('face:initials', 'Initials', PHOTO)}</div></div></div><button type="button" class="flex items-center gap-1.5 rounded-md px-1 py-1 text-xs font-normal text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-300" data-do="noFiles">${icon('plus', 'size-3')}Add banner</button></div></div>`,
      memories: () => html`<div><div class="mb-1 flex items-center justify-between"><div class="${NAME}">Saved Memories <span class="ms-1 text-base-500 dark:text-base-400">${S.lists.memories.length}</span></div>${iconButton('memoryMenu', 'Actions', 'more', ROUND)}</div>${S.lists.memories.length ? html`<ul class="flex min-w-0 flex-col">${S.lists.memories.map((it, i) => html`<li class="group flex min-w-0 items-center rounded-lg hover:bg-base-50/60 dark:hover:bg-base-0/[0.03]"><button type="button" class="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-1.5 text-start" title="${it.v.Memory}" data-do="edit:memories:${i}">${icon('document', 'size-3.5 shrink-0 text-base-400')}<span class="flex-1 truncate ${NAME}">${it.v.Memory}</span>${it.v.Type && html`<span class="${NOTE}">${it.v.Type}</span>`}</button>${iconButton('edit:memories:' + i, 'Edit', 'edit')}${iconButton('dropMemory:' + i, 'Delete', 'trash')}</li>`)}</ul>` : html`<div class="min-h-16 ${NOTE}">Memories accessible by LLMs will be shown here.</div>`}</div>`,
      version: () => html`<div class="${NAME}">Version<div class="mt-1">v0.14.3</div></div><div class="${NAME}">Help<div class="mt-1 ${NOTE}">Discover how to use Open WebUI and seek support from the community.</div></div><div class="${NAME}">License<div class="mt-1 ${NOTE}">Upgrade to a licensed plan for enhanced capabilities, including custom theming and branding, and dedicated support.</div></div>`,
      locked: () => html`<div class="rounded-lg bg-yellow-500/10 px-2 py-1.5 text-[0.6875rem] text-yellow-700 dark:text-yellow-200">These settings are read from environment variables and cannot be edited here while ENABLE_OAUTH_PERSISTENT_CONFIG is disabled.</div>`,
      system: () => html`<div class="${NAME}">System Model<div class="mt-1 ${NOTE}">Choose fallback models for system background tasks. Current Model follows the active chat model.</div></div>`,
      visible: () => folds('visible', switchGrid),
      capabilities: () => folds('capabilities', switchGrid),
      defaults: () => folds('defaults', stack),
      banners: () => html`<div><div class="mb-1 flex min-h-7 w-full items-center justify-between gap-2"><div class="${NAME}">Banners</div>${iconButton('addEntry:banners', 'Add banner', 'plus', PLAIN_PLUS)}</div><div class="mb-2 ${NOTE}">Create announcements shown to users in the app.</div><div class="flex flex-col gap-1.5">${S.lists.banners.map((it, i) => html`<div class="flex items-start gap-1 rounded-lg border border-base-100/40 bg-transparent px-2 py-1 transition focus-within:border-blue-400 dark:border-base-850/50 dark:focus-within:border-blue-500"><div class="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">${selectBox(['Info', 'Warning', 'Error', 'Success'], it.type, html`aria-label="Type" data-entry="banners:${i}:type"`, '!h-6 !border-transparent !bg-transparent !ps-1 dark:!bg-transparent')}${entry('banners', i, 'text', 'Content')}</div><div class="flex h-6 shrink-0 items-center px-1">${T.toggle(it.on, 'Remember Dismissal', html`data-do="keepEntry:${i}" title="Remember Dismissal"`)}</div>${deleteEntry('banners', i)}</div>`)}</div></div>`,
      translations: () => html`<div class="space-y-1.5"><div class="flex min-h-7 items-center justify-between gap-2"><div class="${NAME}">UI Translations</div>${iconButton('addEntry:translations', 'Add translation', 'plus', PLAIN_PLUS)}</div><div class="${NOTE}">Replace interface text for everyone, per language. Use the original English text as the key.</div><div class="flex flex-col gap-1.5">${S.lists.translations.map((_, i) => html`<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1.5rem] items-center gap-2 rounded-lg border border-base-100/40 px-2 py-1 transition focus-within:border-blue-400 dark:border-base-850/50 dark:focus-within:border-blue-500">${entry('translations', i, 'key', 'Key')}${entry('translations', i, 'text', 'Value')}${deleteEntry('translations', i)}</div>`)}</div></div>`,
      connections: () => html`<div class="flex flex-col gap-2">${searchRow('Search', iconButton('add:connections', 'Add Connection', 'plus', ROUND))}${S.lists.connections.map((it, i) => typed(it.v.URL) && itemRow('connections', it, i))}</div>`,
      ...Object.fromEntries(['webhooks', 'connectors', 'machines', 'sources', 'routers'].map((name) => [name, () => listBlock(name)])),
      pipelines: () => html`<div class="${NAME}">Pipelines Not Detected</div>`,
      archived() {
        const all = chatRows().filter((row) => row.hasAttribute('data-archived')), list = all.filter((row) => typed(titleOf(row)));
        return html`${searchRow('Search', iconButton('archiveMenu', 'Actions', 'more', ROUND))}
${!list.length ? none('You have no archived conversations.') : html`<div role="table" aria-label="Archived Chats"><div class="flex items-center justify-between py-0.5 text-xs text-base-500 dark:text-base-400" role="row"><span role="columnheader">Title</span><span role="columnheader" class="me-14">Updated at</span></div>${list.map((row) => html`<div class="flex w-full items-center justify-between gap-2 py-1 text-xs" role="row"><button type="button" class="min-w-0 flex-1 truncate text-start text-base-800 hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0" data-do="openChat:${row.dataset.chat}">${titleOf(row)}</button><span class="shrink-0 text-base-500 dark:text-base-400">${row.dataset.days < 1 ? 'Today' : row.dataset.days < 2 ? 'Yesterday' : new Date(Date.now() - row.dataset.days * 864e5).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</span><span class="flex shrink-0">${iconButton('unarchive:' + row.dataset.chat, 'Unarchive Chat', 'undo')}${iconButton('deleteChat:' + row.dataset.chat, 'Delete Chat', 'trash')}</span></div>`)}</div>`}`;
      },
      usage: () => html`<section><h3 class="${HEAD}">Overview</h3><div class="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-5">${[['412k', 'Lifetime tokens'], ['6.4k', 'Peak tokens'], ['18m', 'Longest active chat'], ['3', 'Current streak'], ['9', 'Longest streak']].map(([n, name]) => html`<div><div class="text-sm text-base-900 dark:text-base-0">${n}</div><div class="mt-0.5 ${NOTE}">${name}</div></div>`)}</div></section>
<section class="mt-8 w-full"><div class="mb-3 flex min-w-0 items-center justify-between gap-3"><h3 class="min-w-0 truncate text-[0.8125rem] font-[450] text-base-900 dark:text-base-100">Token activity</h3><div class="flex items-center gap-3">${['Daily', 'Weekly', 'Cumulative'].map((name) => html`<button type="button" aria-pressed="${String((S.usage || 'Daily') === name)}" class="text-xs transition-colors ${(S.usage || 'Daily') === name ? 'text-base-900 dark:text-base-0' : 'text-base-400 hover:text-base-700 dark:hover:text-base-200'}" data-do="usage:${name}">${name}</button>`)}</div></div>${usageGrid()}</section>
<section class="mt-8 w-full"><h3 class="${HEAD}">Activity insights</h3><div class="flex flex-col gap-2">${facts([['Models', MODELS.length], ['Average tokens per chat', '3.1k'], ['Average messages per active day', '14'], ['User messages', '412 · 50%'], ['Assistant messages', '412 · 50%'], ['Total chats', chatRows().length]])}</div></section>
<div class="mt-8 ${NOTE}">Token counts are estimates and may not reflect actual API usage</div>`,
      about: () => html`<div class="flex flex-col gap-2 text-xs text-base-500 dark:text-base-400"><h3 class="${HEAD}">About</h3><div class="${NAME}">Open WebUI Version<div class="mt-1 text-base-500 dark:text-base-400">v0.14.3 <span class="text-base-400 dark:text-base-600">· Released under the Open WebUI License</span></div></div><p>Copyright (c) 2026 Open WebUI Inc. All rights reserved. Created by Tim J. Baek.</p><p>The links of this page stay in the real Open WebUI. This preview can’t open other sites.</p>
<div class="${NAME} mt-3">This preview<p class="mt-1 leading-relaxed text-base-500 dark:text-base-400">This is a mock of Open WebUI, colored the way the designer colors the real one. Try it out: write a message, read the guides in ${goes('to:/notes/start', 'its Library')}, open ${goes('to:/workspace/models', 'the workspace')} or ${goes('to:/channels/help', 'a channel')}, or change your theme in the ${goes('tab:p:Themes', 'Themes tab')} of its Settings. No model runs here, so the answers were written beforehand.</p><p class="mt-1 leading-relaxed text-base-500 dark:text-base-400">It contains code of Open WebUI, under the Open WebUI License, and is not an official product of Open WebUI Inc.</p></div></div>`,
      groups: () => html`${searchRow('Search Groups', iconButton('add:groups', 'New Group', 'plus', ROUND))}<div class="max-w-full overflow-x-auto"><table class="w-full table-auto text-start text-sm text-base-500 dark:text-base-400"><thead class="text-xs text-base-800 uppercase bg-transparent dark:text-base-200"><tr class="border-b-[1.5px] border-base-50 dark:border-base-850/30">${['Name', 'Members', 'Permissions'].map((name) => html`<th scope="col" class="px-2.5 py-1.5 font-normal text-start whitespace-nowrap">${name}</th>`)}</tr></thead><tbody><tr class="text-xs"><td class="px-2.5 py-1.5"><span class="text-base-900 dark:text-base-0">Everyone</span> <span class="hidden sm:inline">applies to all users with the "user" role</span></td><td></td><td class="px-2.5 py-1.5 whitespace-nowrap">Default permissions</td></tr>${S.lists.groups.map((it, i) => typed(it.v.Name) && html`<tr class="cursor-pointer text-xs transition hover:bg-base-50/60 dark:hover:bg-base-900" data-do="edit:groups:${i}"><td class="px-2.5 py-1.5"><button type="button" class="text-base-900 hover:underline dark:text-base-0">${it.v.Name}</button> ${it.v.Description}</td><td class="px-2.5 py-1.5">${it.n || 0}</td><td class="px-2.5 py-1.5 whitespace-nowrap">Default permissions</td></tr>`)}</tbody></table></div>${!S.lists.groups.length && html`<div class="mx-auto max-w-sm py-16 text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No groups found</div><div class="text-xs leading-5 text-base-500">Use groups to organize your users and assign permissions.</div></div>`}`,
      models: () => {
        const list = allModels().filter((it) => typed(it.name));
        return html`<div>${searchRow('Search Models', iconButton('modelsMenu', 'Actions', 'more', ROUND))}<div class="space-y-px">${list.map((it) => html`<div class="group/setting-row flex items-center gap-2.5 w-full py-0.5 rounded-lg"><img src="${window.__tdpChat.logo}" alt="" class="rounded-md size-5 object-cover ${it.on ? '' : 'opacity-50'}"><div class="flex min-w-0 flex-1 items-center gap-1.5 text-xs font-normal leading-4 ${it.on && !it.hidden ? '' : 'opacity-50'}"><span class="min-w-0 truncate text-base-800 dark:text-base-200">${it.name}</span><span class="shrink-0 ${NOTE}">${(it.base ? it.open : it.access.open) ? 'Public' : 'Private'}</span></div>${iconButton('modelMenu:' + it.id, 'More Options', 'more')}${T.toggle(it.on, 'Enabled: ' + it.name, html`data-do="modelOn:${it.id}"`)}</div>`)}${!list.length && none('No models found')}</div></div>`;
      },
    };

    // ── More dialogs ──

    const CONFIRM = 'm-auto max-w-full w-[32rem] mx-2 bg-base-0 dark:bg-base-950 rounded-3xl max-h-[100dvh] overflow-y-auto scrollbar-hidden shadow-3xl border border-base-0 dark:border-base-900';
    const written = (value) => (value === '' || value === undefined ? 'Empty' : value === true ? 'On' : value === false ? 'Off' : value);
    // AdminSettingSaveButton.svelte: what is saved now, and what will be
    DIALOGS.changes = ({ page }) => html`<div class="set-form ${CONFIRM}"><div class="px-5 py-5 flex flex-col"><div class="text-sm font-medium dark:text-base-200 mb-2.5">Unsaved changes</div><div class="flex max-h-[60vh] flex-col gap-3 overflow-y-auto">${changesOf(page).map(({ label, was, now }) => html`<div class="flex flex-col gap-1"><div class="${NAME}">${label}</div><div class="flex items-start gap-2 text-xs"><div class="min-w-0 flex-1 rounded-lg bg-base-50 px-2 py-1 text-base-500 dark:bg-base-850 dark:text-base-400 break-words whitespace-pre-wrap">${written(was)}</div>${icon('arrow', 'mt-1.5 size-3 shrink-0 text-base-400')}<div class="min-w-0 flex-1 rounded-lg bg-base-50 px-2 py-1 dark:bg-base-850 break-words whitespace-pre-wrap">${written(now)}</div></div></div>`)}</div><div class="mt-5 flex justify-between gap-1.5">${button('close', 'Cancel', SECOND + ' flex-1')}${button('apply:' + page, 'Save', MAIN + ' flex-1')}</div></div></div>`;
    DIALOGS.shared = (d) => {
      const all = chatRows().filter((row) => isShared(row.dataset.chat)), list = all.filter((row) => titleOf(row).toLowerCase().includes(d.q.toLowerCase()));
      return frame('w-[56rem] rounded-3xl', html`Shared Chats <span class="ms-1 text-xs font-normal text-base-400">${all.length}</span>`, html`<div class="flex flex-col px-4 pb-3 dark:text-base-200"><div class="mb-1 flex h-7 items-center gap-2 px-1">${icon('search', 'size-3.5 shrink-0 text-base-400')}<input data-find="q" class="${SEARCH}" placeholder="Search Chats" aria-label="Search Chats" value="${d.q}"></div>${list.map((row) => html`<div class="flex w-full items-center justify-between gap-2 px-1 py-1 text-xs"><button type="button" class="min-w-0 flex-1 truncate text-start" data-do="openChat:${row.dataset.chat}">${titleOf(row)}</button>${iconButton('unshare:' + row.dataset.chat, 'Unshare Chat', 'undo')}</div>`)}${!list.length && none(all.length ? 'No results found' : 'You have no shared conversations.')}<div class="flex justify-end pt-2">${button('unshareAll', 'Unshare All Shared Chats', SECOND, !all.length && 'disabled')}</div></div>`);
    };
    // layout/FilesModal.svelte
    const FILE_ROW = 'grid h-7 grid-cols-[1.75rem_minmax(0,1fr)_3.5rem_1.75rem] items-center gap-x-2 sm:grid-cols-[1.75rem_minmax(0,1fr)_4rem_7rem_1.75rem]';
    const checkbox = (act, label, on) => html`<div class="flex justify-center"><button type="button" role="checkbox" aria-checked="${String(on)}" aria-label="${label}" class="${on ? 'bg-base-1000 outline-base-1000' : 'outline-base-200 hover:outline-base-500 hover:bg-base-50 dark:hover:bg-base-800'} focus-ring outline -outline-offset-1 outline-[1.5px] dark:outline-base-600 text-white transition-all rounded-sm inline-block w-3.5 h-3.5 relative" data-do="${act}">${on && icon('check', 'size-3 mx-auto')}</button></div>`;
    const filesOf = (d) => S.lists.files.filter((file) => file.name.toLowerCase().includes(d.q.toLowerCase()));
    DIALOGS.files = (d) => {
      const list = filesOf(d), n = d.picked.length;
      return html`<div class="${PANEL} w-[56rem] rounded-3xl"><div class="px-4 pb-3 pt-3 text-base-700 dark:text-base-200"><div class="mb-2 flex h-6 items-center gap-2"><div class="flex flex-1 items-center gap-1.5 text-sm font-medium">Files<span class="text-xs font-normal tabular-nums text-base-400">${S.lists.files.length}</span></div><button type="button" class="flex h-6 items-center gap-1 rounded-lg px-1.5 text-xs text-base-500 transition hover:text-base-900 disabled:opacity-40 dark:text-base-400 dark:hover:text-base-100" aria-label="Selection actions" ${!n && 'disabled'} data-do="fileMenu">Actions${icon('down', 'size-2.75')}</button><button type="button" class="${CLOSE}" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div>
<div class="mb-1 flex h-7 items-center gap-2 px-1 pb-1">${icon('search', 'size-3.5 shrink-0 text-base-400')}<input data-find="q" class="min-w-0 flex-1 bg-transparent py-1 text-xs outline-hidden placeholder:text-base-400" maxlength="500" placeholder="Search Files" aria-label="Search Files" value="${d.q}">${n > 0 && html`<span class="text-xs text-base-500">${n} selected</span>`}</div>
<div class="${FILE_ROW} text-[0.6875rem] text-base-400">${checkbox('pickFiles', 'Select loaded files', list.length > 0 && list.every((file) => d.picked.includes(file.name)))}<span>Filename</span><span class="text-end">Size</span><span class="hidden text-end sm:block">Created at</span></div>
${list.map((file) => html`<div class="group rounded-xl text-xs transition-colors hover:bg-base-50/40 dark:hover:bg-base-0/4 ${FILE_ROW}">${checkbox('pickFile:' + file.name, 'Select ' + file.name, d.picked.includes(file.name))}<span class="flex min-w-0 items-center gap-1.5" title="${file.name}">${icon('document', 'size-3.5 shrink-0 text-base-400')}<span class="truncate">${file.name}</span></span><span class="truncate text-end text-[0.6875rem] tabular-nums text-base-400">${file.size}</span><span class="hidden text-end text-[0.6875rem] tabular-nums text-base-400 sm:block">${new Date(Date.now() - file.days * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>${iconButton('fileMenu:' + file.name, 'Actions for ' + file.name, 'more')}</div>`)}${!list.length && none('No files found')}</div></div>`;
    };
    // Documents/VectorCollectionsModal.svelte, with the knowledge of Workspace in it
    DIALOGS.vectors = (d) => {
      const it = workspace.knowledge.find((other) => other.id === d.id), has = (text) => text.toLowerCase().includes(d.q.toLowerCase());
      const chunks = it ? it.files.filter((file) => has(file.name + file.text)) : [], chunk = it?.files.find((file) => file.name === d.chunk);
      return html`<div class="${PANEL} w-[70rem] rounded-3xl overflow-hidden"><div class="flex h-[70dvh] min-h-0 flex-col md:flex-row"><div class="flex h-2/5 min-h-0 shrink-0 flex-col border-b border-base-50 dark:border-base-850/30 md:h-auto md:w-1/3 md:border-b-0 md:border-e md:bg-base-50 md:dark:bg-base-950">
${it ? html`<div class="m-1 mt-2 shrink-0"><button type="button" class="flex w-full items-center gap-1.5 h-7 px-2 rounded-lg text-xs text-base-600 dark:text-base-400 hover:text-base-900 dark:hover:text-base-100" data-do="collection:">${icon('left', 'size-3')}Collections</button></div><div class="min-w-0 px-4 pt-1 pb-2 dark:text-base-100"><h1 class="truncate text-sm font-medium">${it.name}</h1><div class="truncate text-xs text-base-500">Knowledge · ${it.id}</div></div>` : html`<div class="flex items-baseline gap-1.5 px-4 pt-3 pb-2 dark:text-base-100"><h1 class="text-sm font-medium">Vector Database</h1><span class="text-xs text-base-500">chroma</span></div>`}
<div class="flex min-w-0 items-center gap-1.5 px-4 pb-2">${icon('search', 'size-3.5 shrink-0 text-base-400 dark:text-base-600')}<input data-find="q" class="${SEARCH}" aria-label="${it ? 'Search Chunks' : 'Search Collections'}" placeholder="Search" maxlength="500" value="${d.q}"></div><div class="min-h-0 flex-1 overflow-y-auto scrollbar-hover px-2 pb-2">
${it ? chunks.map((file, i) => html`<button type="button" aria-pressed="${String(file === chunk)}" class="flex w-full flex-col gap-0.5 rounded-lg px-2 py-1.5 text-start text-xs hover:bg-base-1000/[0.035] dark:hover:bg-base-0/[0.045] ${file === chunk && 'bg-base-1000/[0.035] dark:bg-base-0/[0.045]'}" data-do="chunk:${file.name}"><span class="flex w-full min-w-0 items-baseline gap-1.5 dark:text-base-200"><span class="shrink-0 tabular-nums text-base-500">${i + 1}</span><span class="min-w-0 flex-1 truncate">${file.name}</span><span class="shrink-0 ${NOTE}">${file.text.length} chars</span></span><span class="line-clamp-2 text-base-500 dark:text-base-400">${file.text}</span></button>`)
    : workspace.knowledge.filter((other) => has(other.name)).map((other) => html`<button type="button" class="flex w-full items-center gap-1.5 h-7 px-2 rounded-lg text-xs text-start text-base-700 hover:text-base-900 dark:text-base-300 dark:hover:text-base-100" data-do="collection:${other.id}">${icon('database', 'size-3.5 shrink-0')}<span class="min-w-0 flex-1 truncate">${other.name}</span><span class="shrink-0 ${NOTE}">Knowledge</span></button>`)}</div></div>
<div class="flex min-h-0 min-w-0 flex-1 flex-col"><div class="flex items-start justify-between gap-2 px-5 pt-3 pb-2 dark:text-base-100"><div class="min-w-0">${chunk && html`<h2 class="truncate text-sm font-medium">${chunk.name}</h2><div class="text-xs text-base-500 tabular-nums">Chunk ${it.files.indexOf(chunk) + 1}</div>`}</div><button type="button" class="${CLOSE}" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div><div class="min-h-0 flex-1 overflow-y-auto scrollbar-hover px-5 pb-5 text-xs whitespace-pre-wrap dark:text-base-200">${chunk ? chunk.text : html`<div class="flex h-full items-center justify-center text-base-500">${it ? 'Select a chunk' : 'Select a collection'}</div>`}</div></div></div></div>`;
    };
    // Interface/ManageFloatingActionButtonsModal.svelte
    DIALOGS.actions = () => {
      const list = S.lists.actions, input = (i, key, hint) => html`<input class="w-20 bg-transparent text-xs outline-none" placeholder="${hint}" aria-label="${hint}" value="${list[i][key]}" data-entry="actions:${i}:${key}">`;
      return frame('w-[30rem] rounded-3xl', 'Quick Actions', html`<div class="flex flex-col w-full px-5 pb-4 text-base-600 dark:text-base-400"><div class="text-xs flex items-center justify-between mb-2"><div>Actions</div><div class="flex items-center gap-2">${button('ownActions', list.length ? 'Custom' : 'Default')}${list.length > 0 && iconButton('addEntry:actions', 'Add', 'plus')}</div></div>${list.length ? list.map((it, i) => html`<div class="py-1 flex w-full items-start gap-2"><div class="flex flex-col">${input(i, 'label', 'Button Label')}${input(i, 'id', 'Button ID')}</div><textarea rows="3" class="${GROW} text-xs!" placeholder="Button Prompt" aria-label="Button Prompt" data-entry="actions:${i}:text">${it.text}</textarea>${iconButton('dropEntry:actions:' + i, 'Remove action', 'minus')}</div>`) : html`<div class="text-xs w-full text-center py-5">Default action buttons will be used.</div>`}<div class="flex justify-end">${button('close', 'Save', MAIN)}</div></div>`);
    };

    // ── What the buttons do, by their data-do ──

    let reindexing = 0;
    const page = () => document.querySelector('.set-main .set-form')?.dataset.scope;
    const chatOf = (key) => chatRows().find((row) => row.dataset.chat === key);
    const sideChanged = () => window.dispatchEvent(new Event('tdp:side'));
    const away = () => { if (window.__tdpChat.key() !== 'new') window.__tdpOpenChat('new'); };
    const SURE = 'This action cannot be undone. Do you wish to continue?';
    const model = (id) => allModels().find((it) => it.id === id);
    function changeModel(it, change) {
      if (it.base) valuesOf('models')[it.id] = { ...valuesOf('models')[it.id], ...change }; else Object.assign(it, change);
      window.dispatchEvent(new Event('tdp:models'));
    }
    function changeModels(change, message) {
      allModels().forEach((it) => changeModel(it, change));
      repaint();
      if (message) T.toast(message);
    }
    // The buttons in the rows of TABLE, by the row's name. The others would open or save a file
    const BUTTONS = {
      'Shared Chats': () => open({ type: 'shared', q: '' }),
      'Manage Files': () => open({ type: 'files', q: '', picked: [] }),
      'Vector Database': () => open({ type: 'vectors', q: '' }),
      'Floating Quick Actions': () => open({ type: 'actions' }),
      'Chat Background Image': () => T.picture.press(repaint),
      'Image Compression': () => open({ type: 'form', list: 'size', draft: { ...S.size } }),
      'Archive All Chats': () => T.confirm('Archive All Chats', 'Are you sure you want to archive all chats? This action cannot be undone.', () => { chatRows().forEach((row) => row.setAttribute('data-archived', '')); away(); sideChanged(); repaint(); }),
      'Delete All Chats': () => T.confirm('Delete All Chats', 'Are you sure you want to delete all chats? This action cannot be undone.', () => { chatRows().forEach((row) => row.remove()); S.shared = {}; away(); sideChanged(); repaint(); }),
      'Reset Upload Directory': () => T.confirm('Confirm your action', SURE, () => { S.lists.files = []; T.toast('Success'); T.save(); }),
      'Reset Vector Storage/Knowledge': () => T.confirm('Confirm your action', SURE, () => T.toast('Success')),
      'Reindex Vectors'() {
        if (reindexing) { clearTimeout(reindexing); reindexing = 0; return repaint(); }
        T.confirm('Reindex Embedding Data', 'Rebuild memory, knowledge search, and file vectors with the current embedding model. It runs in the background; search may return partial results until it finishes.', () => {
          reindexing = setTimeout(() => { reindexing = 0; repaint(); T.toast('Reindex complete'); }, 3000);
          repaint();
        });
      },
    };
    const at = (arg) => { const [name, i, key] = arg.split(':'); return { name, i: Number(i), key }; };
    Object.assign(DO, {
      noFiles: () => T.noFiles(),
      row: (label) => (BUTTONS[label] || T.noFiles)(),
      fold(name) { S.folds = S.folds.includes(name) ? S.folds.filter((other) => other !== name) : [...S.folds, name]; repaint(); },
      cycle(_, hit) { const { row, values } = rowAt(hit); change(hit, row.steps[(row.steps.indexOf(valueOf(row, values)) + 1) % row.steps.length]); },
      scale() { setScale(S.scale === 1 ? 1.1 : 1); repaint(); },
      scaleBy(by) { setScale(S.scale + Number(by)); repaint(); },
      resetColors() { delete S.colors[mode()]; repaint(); changed('p:Preferences', 'Theme & Language/Colors'); },
      record(key) { recording = key; repaint(); },
      unbind(key) { bind(key, ''); repaint(); },
      // The switch above them stays
      resetKeys() { ROWS['p:Keyboard'].filter((row) => row.type === 'keys').forEach((row) => delete valuesOf('p:Keyboard')[row.key]); bind(); repaint(); },
      face(to) { S.face = to; repaint(); changed('p:Profile', 'face', to); },
      usage(every) { S.usage = every; repaint(); },

      add(name, hit) {
        const { menu } = LISTS[name];
        if (menu) T.menu(hit, Object.entries(menu).map(([label, draft]) => ({ label, run: () => openForm(name, null, { ...draft }) }))); else openForm(name, null);
      },
      edit(arg) { const { name, i } = at(arg); openForm(name, i); },
      onOff(arg, hit) { const { name, i } = at(arg); S.lists[name][i].on = T.flip(hit); repaint(); T.toast(LISTS[name].saved); },
      to: (href) => leave(() => T.go(href)),
      tab: (name) => D.settings(name),
      keep() {
        const { list, at: i, draft } = S.dialog, f = LISTS[list];
        if (list === 'size') { S.size = draft; T.closeModal(); return; }
        if (missing(S.dialog)) return;
        if (i === null) S.lists[list].push({ on: true, v: draft }); else S.lists[list][i].v = draft;
        T.closeModal();
        repaint();
        T.toast((i === null && f.made) || (draft.type === 'Ollama' ? 'Ollama API settings updated' : f.saved));
      },
      remove() {
        const { list, at: i } = S.dialog;
        ask('Confirm your action', LISTS[list].sure || SURE, () => { S.lists[list].splice(i, 1); repaint(); T.toast(LISTS[list].deleted); }, 'Delete');
      },
      addEntry(name) {
        S.lists[name].push({ banners: { id: 'banner-' + Date.now(), type: 'Info', text: '', on: true }, translations: { key: '', text: '' }, actions: { id: 'new-button', label: 'New Button', text: '{{CONTENT}}\n\n\n{{INPUT_CONTENT}}' } }[name]);
        repaint();
        document.querySelector(`.set-form [data-entry="${name}:${S.lists[name].length - 1}:${name === 'translations' ? 'key' : 'text'}"]`)?.focus();
      },
      dropEntry(arg) { const { name, i } = at(arg); S.lists[name].splice(i, 1); repaint(); changed('a:Interface', name); },
      keepEntry(i, hit) { S.lists.banners[i].on = T.flip(hit); foot(); changed('a:Interface', 'banners'); T.save(); },
      ownActions() { S.lists.actions = S.lists.actions.length ? [] : [{ id: 'ask', label: 'Ask', text: '{{SELECTED_CONTENT}}\n\n\n{{INPUT_CONTENT}}' }, { id: 'explain', label: 'Explain', text: '{{SELECTED_CONTENT}}\n\n\nExplain' }]; repaint(); },

      memoryMenu: (_, hit) => T.menu(hit, [{ label: 'Add Memory', icon: 'plus', run: () => openForm('memories', null) }, { label: 'Clear memory', icon: 'trash', run: () => T.confirm('Clear Memory', 'Are you sure you want to clear all memories? This action cannot be undone.', () => { S.lists.memories = []; repaint(); T.toast('Memory cleared successfully'); }) }]),
      dropMemory: (i) => T.confirm('Delete Memory?', SURE, () => { S.lists.memories.splice(i, 1); repaint(); T.toast(LISTS.memories.deleted); }, null, 'Delete'),

      openChat: (key) => leave(() => T.chat(key)),
      archiveMenu: (_, hit) => T.menu(hit, [{ label: 'Unarchive All Archived Chats', icon: 'undo', run: () => T.confirm('Confirm your action', 'Are you sure you want to unarchive all archived chats?', () => { chatRows().forEach((row) => row.removeAttribute('data-archived')); sideChanged(); repaint(); T.toast('All chats have been unarchived.'); }) }, { label: 'Export All Archived Chats', icon: 'download', run: T.noFiles }]),
      unarchive(key) { chatOf(key).removeAttribute('data-archived'); sideChanged(); repaint(); T.toast('Chat unarchived.'); },
      deleteChat: (key) => T.confirm('Confirm your action', SURE, () => { chatOf(key).remove(); delete S.shared[key]; sideChanged(); repaint(); }),
      unshare: (key) => ask('Confirm your action', SURE, () => { delete S.shared[key]; BUTTONS['Shared Chats'](); T.toast('Chat unshared successfully.'); }, 'Unshare Chat'),
      unshareAll: () => ask('Confirm your action', 'Are you sure you want to unshare all shared chats? This will remove all share links.', () => { S.shared = {}; BUTTONS['Shared Chats'](); T.toast('All shared chats have been unshared.'); }, 'Unshare All'),
      pickFile(name) { const d = S.dialog; d.picked = d.picked.includes(name) ? d.picked.filter((other) => other !== name) : [...d.picked, name]; repaint(); },
      pickFiles() { const d = S.dialog, names = filesOf(d).map((file) => file.name); d.picked = names.every((name) => d.picked.includes(name)) ? [] : names; repaint(); },
      fileMenu(name, hit) {
        const names = name ? [name] : S.dialog.picked;
        const remove = () => ask(`Delete ${names.length} ${names.length > 1 ? 'files' : 'file'}?`, 'This cannot be undone. References to these files may stop working.', () => {
          S.lists.files = S.lists.files.filter((file) => !names.includes(file.name));
          BUTTONS['Manage Files']();
          T.toast(`${names.length} deleted, 0 failed, 0 not processed.`);
        }, 'Delete');
        T.menu(hit, [{ label: 'Download', icon: 'download', run: T.noFiles }, { label: 'Delete', icon: 'trash', run: remove }]);
      },
      collection(id) { Object.assign(S.dialog, { id, q: '', chunk: '' }); repaint(); },
      chunk(name) { S.dialog.chunk = name; repaint(); },

      modelOn(id, hit) { changeModel(model(id), { on: T.flip(hit) }); repaint(); },
      modelsMenu: (_, hit) => T.menu(hit, [
        { label: 'Import', icon: 'file-in', run: T.noFiles }, { label: 'Export', icon: 'file-out', run: T.noFiles }, '-',
        { label: 'Enable All', icon: 'check-circle', run: () => changeModels({ on: true }) }, { label: 'Disable All', icon: 'minus', run: () => changeModels({ on: false }) }, '-',
        { label: 'Show All', icon: 'eye', run: () => changeModels({ hidden: false }, 'All models are now visible') }, { label: 'Hide All', icon: 'eye-off', run: () => changeModels({ hidden: true }, 'All models are now hidden') }]),
      modelMenu(id, hit) {
        const it = model(id), isOpen = it.base ? it.open : it.access.open;
        T.menu(hit, [
          { label: it.hidden ? 'Show Model' : 'Hide Model', icon: it.hidden ? 'eye' : 'eye-off', run() { changeModel(it, { hidden: !it.hidden }); repaint(); T.toast(`Model ${id} is now ${it.hidden ? 'visible' : 'hidden'}`); } },
          { label: isOpen ? 'Make Private' : 'Make Public', icon: isOpen ? 'lock' : 'globe', run() { if (!it.base) it.access.open = !isOpen; changeModel(it, it.base ? { open: !isOpen } : {}); repaint(); T.toast(`Model ${id} is now ${isOpen ? 'private' : 'public'}`); } },
          { label: 'Copy Link', icon: 'link', run: () => T.copy('/?model=' + id, 'Copied link to clipboard') }, { label: 'Export', icon: 'download', run: T.noFiles }]);
      },

      save(name) {
        if (COUNTED.includes(name) && changesOf(name).length) open({ type: 'changes', page: name });
        else T.toast({ 'a:Connections': 'OpenAI API settings updated', 'a:Models': 'Models configuration saved successfully', 'a:Integrations': 'Connections saved successfully' }[name] || 'Settings saved successfully!');
      },
      apply(name) {
        PARTS[name]?.forEach((part) => { S.saved[part] = copyOf(S.values[part] || {}); });
        S.saved[name] = copyOf(S.values[name] || {});
        S.saved.lists = copyOf(S.lists);
        T.closeModal();
        foot();
        T.toast('Settings saved successfully!');
      },
    });

    // ── Save, below the pages that have it ──

    const COUNTED = ['General', 'Authentication', 'Features', 'System Model', 'Interface', 'Subagents', 'Documents', 'Web Search', 'Images & Videos', 'Audio', 'Code Execution'].map((name) => 'a:' + name);
    const PLAIN = ['p:Preferences', 'p:Audio', 'p:Profile', 'p:Personalization', 'a:Connections', 'a:Models', 'a:Integrations'];
    const PARTS = { 'a:Interface': ['visible', 'defaults'] };
    function changesOf(name) {
      const changed = (part) => ROWS[part].filter((row) => 'value' in row && row.value !== 'Show' && !row.off).map((row) => ({ label: row.label, was: valueOf(row, S.saved[part] || {}), now: valueOf(row, valuesOf(part)) }));
      const text = (list = []) => list.map((it) => [it.key, it.type, it.text].filter(Boolean).join(': ') + (it.on === false ? ' (Off)' : '')).join('\n');
      const lists = name === 'a:Interface' ? [['Banners', 'banners'], ['UI Translations', 'translations']].map(([label, list]) => ({ label, was: text(S.saved.lists?.[list]), now: text(S.lists[list]) })) : [];
      return [name, ...(PARTS[name] || [])].flatMap(changed).concat(lists).filter(({ was, now }) => was !== now);
    }
    function footOf(name) {
      const n = COUNTED.includes(name) ? changesOf(name).length : 0;
      if (name === 'p:Keyboard') return button('resetKeys', 'Reset Defaults');
      return (COUNTED.includes(name) || PLAIN.includes(name)) && html`<div class="flex items-center gap-2">${n > 0 && button('save:' + name, `${n} ${n === 1 ? 'Change' : 'Changes'}`, 'h-7 shrink-0 rounded-lg px-2 text-xs text-base-500 transition hover:text-base-900 dark:text-base-400 dark:hover:text-base-0')}${button('save:' + name, 'Save', MAIN)}</div>`;
    }
    D.foot = (name) => ROWS[name] ? html`<div class="owui set-form set-foot">${footOf(name)}</div>`.text : '';
    function foot() { T.fill(document.querySelector('.set-foot'), footOf(page())); }

    // ── Changing a value ──

    function rowAt(hit) {
      const scope = hit.closest('[data-scope]').dataset.scope;
      return { row: ROWS[scope].find((row) => row.key === hit.dataset.key), values: valuesOf(scope) };
    }
    const changed = (page, key, value) => window.dispatchEvent(new CustomEvent('tdp:pref', { detail: { page, key, value } }));
    const EFFECTS = {
      // The name goes with it, and the field is empty the next time
      'Font Family'() { delete valuesOf('p:Preferences')['Display/']; },
      Theme(value) {
        S.system = value.endsWith('System');
        const to = S.system ? (isSystem() ? mode() : mode() === 'dark' ? 'light' : 'dark') : value.endsWith('Light') ? 'light' : 'dark';
        if (to === mode()) return;
        window.__tdpState.send();
        parent.postMessage({ __tdpPreview: true, kind: 'designer', pick: { mode: to } }, '*');
      },
    };
    function change(hit, value) {
      const { row, values } = rowAt(hit), form = hit.closest('.modal.owui');
      if (value === row.value) delete values[row.key]; else values[row.key] = value;
      if (row.page === 'p:Preferences') EFFECTS[row.label]?.(value);
      changed(row.page, row.key, value);
      if (isSwitch(row) || row.options) repaint();
      else if (form) form.querySelector('[data-do="keep"]').disabled = missing(S.dialog);
      else foot();
      T.save();
    }
    const inForm = (type, selector, run) => T.on(document.body, type, `.set-form ${selector}`, run);
    inForm('click', '[data-key][role=switch]', (hit) => change(hit, T.flip(hit)));
    inForm('input', ':is(input, textarea, select)[data-key]', (hit) => change(hit, hit.value));
    inForm('click', '[data-do]', (hit) => { const [name, ...rest] = hit.dataset.do.split(':'); DO[name](rest.join(':'), hit); });
    inForm('input', '[data-entry]', (hit) => { const { name, i, key } = at(hit.dataset.entry); S.lists[name][i][key] = hit.value; foot(); changed('a:Interface', name); T.save(); });
    inForm('input', '[data-find]', (hit) => { (hit.closest('.modal.owui') ? S.dialog : S)[hit.dataset.find] = hit.value; repaint(); });
    inForm('input', '[data-scale]', (hit) => { setScale(hit.value); document.querySelector('.set-form [data-do="scale"]').textContent = scaleName(); });
    inForm('input', '[data-well]', (hit) => { S.colors = { ...S.colors, [mode()]: { ...PAGE_COLORS[mode()], ...S.colors?.[mode()], [hit.dataset.well]: hit.value } }; changed('p:Preferences', 'Theme & Language/Colors'); T.save(); });
    inForm('change', '[data-well]', repaint);
    inForm('keydown', 'input[data-key]', (hit, e) => { if (e.key === 'Enter' && hit.closest('.modal.owui')) DO.keep(); });
    function bind(key, chord) {
      if (key) valuesOf('p:Keyboard')[key] = chord;
      window.dispatchEvent(new CustomEvent('tdp:pref', { detail: { page: 'p:Keyboard', key, value: chord } }));
    }
    // What mock/shortcuts.js listens for: the keys that stand beside a label
    D.hotkey = (label) => { const row = ROWS['p:Keyboard'].find((it) => it.label === label); return valueOf(row, valuesOf('p:Keyboard')); };
    // A new shortcut: the next keys that aren't only Ctrl, Alt and the like
    window.addEventListener('keydown', (e) => {
      if (!recording) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const chord = T.chordOf(e);
      if (!chord) return;
      if (e.key !== 'Tab') bind(recording, chord);
      recording = '';
      repaint();
    }, true);
    window.addEventListener('pointerdown', () => { if (recording) { recording = ''; repaint(); } });
    // preview.js asks this before Escape closes a dialog
    D.escape = () => {
      if (recording) { recording = ''; repaint(); return true; }
      if (S.dialog?.type !== 'search' || (!panel && !suggestions().length)) return false;
      if (panel) setPanel(''); else { suggesting = false; drawPanel(); }
      return true;
    };

    // ── The pages ──

    const TABLE = `
== p:Preferences
# Theme & Language
Theme ~ [⚙️ System | 🌑 Dark | ☀️ Light] ~ Choose the color theme used by the interface.
Colors ~ colors ~ Pick a background and text color for the current mode. The rest of the palette is mixed from them.
Language ~ [English (US)] ~ Choose the language used for interface text.
# Display
UI Scale ~ scale ~ Set a local zoom level for the app interface.
Font Family ~ (Default / Custom) ~ Use a local font family for the app interface.
> ~ " ? Aptos
Accessibility Mode ~ - ~ Enable accessibility-focused visual enhancements.
Display Chat Title in Tab ~ + ~ Use the active chat title as the browser tab title.
Allow User Location ~ - ~ Share your current location with features that can use it.
Haptic Feedback (Android) ~ - ~ Use device vibration feedback on supported Android devices.
Copy Formatted Text ~ - ~ Copy rich formatted content instead of plain text.
Toast Notifications for New Updates ~ + ~ Show update toasts to admins when new versions are available.
Show "What's New" Modal on Login ~ + ~ Open the changelog modal after sign-in when enabled.
# Chat
Enable Message Queue ~ + ~ Queue outgoing messages instead of interrupting active responses.
Chat Direction ~ (Auto / LTR / RTL) ~ Choose automatic, left-to-right, or right-to-left text flow.
Landing Page Mode ~ (Default / Chat) ~ Choose whether the app opens to the default home or chat view.
Chat Background Image ~ (Upload) ~ Upload or reset the image shown behind chat content.
Chat Bubble UI ~ + ~ Render messages in compact bubble containers.
<Display the Username Instead of You in the Chat ~ - ~ Show your username label instead of You in chat bubbles.
Widescreen Mode ~ - ~ Use a wider chat layout on large displays.
Temporary Chat by Default ~ - ~ Start new chats as temporary unless changed.
Fade Effect for Streaming Text ~ + ~ Fade streaming text as it arrives.
Render Markdown in User Messages ~ + ~ Format Markdown syntax in your own messages.
Render Markdown in Assistant Messages ~ + ~ Format Markdown syntax in assistant responses.
Render Markdown in Previews ~ + ~ Format Markdown in previews and compact content surfaces.
Title Auto-Generation ~ + ~ Generate chat titles automatically from conversation content.
Follow-Up Auto-Generation ~ + ~ Generate suggested follow-up prompts after responses.
Chat Tags Auto-Generation ~ + ~ Generate tags for chats automatically.
Auto-Copy Response to Clipboard ~ - ~ Copy the latest assistant response when it completes.
Response Auto-Scroll ~ + ~ Follow assistant responses as they are generated.
Scroll On Branch Change ~ + ~ Scroll to the active branch when switching response branches.
Insert Suggestion Prompt to Input ~ - ~ Place selected suggestion text into the composer.
Keep Follow-Up Prompts in Chat ~ - ~ Keep generated follow-up prompts visible in the chat.
Insert Follow-Up Prompt to Input ~ - ~ Insert selected follow-up prompts directly into the composer.
Regenerate Menu ~ + ~ Show the regenerate action menu for assistant responses.
Always Collapse Code Blocks ~ - ~ Collapse code blocks by default.
Always Expand Details ~ - ~ Open detail blocks by default.
Collapse Intermediate Steps ~ - ~ When a reply with tool calls finishes, fold its steps into one row above the final answer.
Chat Hover Previews ~ + ~ Show a floating preview of recent messages when hovering a chat in the sidebar.
Display Multi-model Responses in Tabs ~ - ~ Group multi-model responses into tabs.
Stylized PDF Export ~ + ~ Use styled formatting when exporting chats to PDF.
Floating Quick Actions ~ + (Manage) ~ Show the floating quick-action toolbar in chat.
# Input
Enter Key Behavior ~ (Enter to Send / Ctrl+Enter to Send) ~ Choose whether Enter sends immediately or uses Ctrl+Enter.
Show Input Selections ~ - ~ Show selected tools, skills, filters, and capabilities beside the + menu. Hiding them preserves your selections.
Rich Text Input for Chat ~ + ~ Use the rich composer instead of a plain textarea.
>Show Formatting Toolbar ~ - ~ Show formatting controls in the rich text composer.
>Insert Prompt as Rich Text ~ - ~ Paste inserted prompts as rich text when possible.
Paste Large Text as File ~ - ~ Convert long pasted text into a file attachment.
# Previews
Open Previews Automatically ~ + ~ Open a preview beside the chat when a model writes a page.
iframe Sandbox Allow Scripts ~ + ~ Allow scripts inside sandboxed iframes.
iframe Sandbox Allow Same Origin ~ - ~ Allow previews to access same-origin browser APIs inside the sandbox.
iframe Sandbox Allow Forms ~ + ~ Allow forms inside sandboxed previews.
iframe Sandbox Allow Downloads ~ + ~ Allow downloads inside sandboxed iframes.
# Voice
Allow Voice Interruption in Call ~ - ~ Let speech interrupt the assistant during a voice call.
Display Emoji in Call ~ - ~ Show emoji feedback in the call interface.
# File
Default Upload Mode ~ (Relevant passages / Full text) ~ Attach files with full content or focused retrieval by default.
Image Compression ~ - (Manage) ~ Compress uploaded images before sending or storage.
>Compress Images in Channels ~ + ~ Apply image compression to channel uploads too.
== p:Audio
# Speech-to-Text
Speech-to-Text Engine ~ [Default | Web API] ~ Choose the engine used to transcribe voice input.
Language ~ : ? e.g. en ~ Set a speech recognition language or leave it blank to detect automatically.
Instant Auto-Send After Voice Transcription ~ - ~ Send transcribed voice input immediately after speech recognition finishes.
# Text-to-Speech
Text-to-Speech Engine ~ [Default | Kokoro.js (Browser)] ~ Choose the engine used to read assistant responses aloud.
Auto-Playback Response ~ - ~ Play assistant responses aloud automatically.
Speech Playback Speed ~ :1 ~ Adjust how quickly spoken responses are played.
# Voice
Set Voice ~ [/Default] ~ Choose the browser voice used for speech output.
Allow non-local voices ~ - ~ Include voices that are not provided by a local speech service.
== p:Profile
# Profile
{profile}
Name ~ "You ? Enter your name ~ Set the display name shown across your account.
Bio ~ = ? Share your background and interests ~ Add optional profile context visible where profiles are shown.
Gender ~ [/Prefer not to say | Male | Female | Custom] ~ Choose the gender value stored on your profile.
Birth Date ~ @ ~ Set the birth date saved with your profile.
Advanced ~ fold
>System Prompt ~ =
== p:Personalization
# Personalization
Memory Experimental ~ + ~ You can personalize your interactions with LLMs by adding memories through the 'Add Memory' button below, making them more helpful and tailored to you.
{memories}
== p:Notifications
# Notifications
Browser Notifications ~ - ~ Allow browser notifications for completed responses.
Notification Sound ~ + ~ Play a sound when a response is ready.
>Notification sound style ~ [Chime | Soft | Bell | Tap] ~ Choose a sound and use the play button to preview it.
== p:Data Controls
# Chats
Import Chats ~ (Import) ~ Import chat history from a JSON export file.
Export Chats ~ (Export) ~ Download your chat history as a JSON export.
Shared Chats ~ (Manage) ~ Review and manage chats you have shared.
Archive All Chats ~ (Archive All) ~ Move every chat into the archive after confirmation.
Delete All Chats ~ (Delete All) ~ Permanently delete every chat after confirmation.
# Files
Manage Files ~ (Manage) ~ Open the file manager for uploaded files.
== a:General
# General
{version}
WebUI URL ~ " ? e.g.) "http://localhost:3000" ~ Enter the public URL of your WebUI. This URL will be used to generate links in the notifications.
# Events
{webhooks}
== a:Authentication
# User Access
Default User Role ~ [pending | user | admin] ~ Role assigned to new users when they create an account.
Default Group ~ [None] ~ Group assigned to new users by default.
Login Form ~ + ~ Show email and password sign-in on the login page. Set up SSO or LDAP before disabling. Disabling also blocks local sign-ups; password API access is unchanged.
New Sign Ups ~ - ~ Allow new users to create accounts.
API Keys ~ - ~ Allow users to create API keys for programmatic access.
>API Key Endpoint Restrictions ~ + ~ Limit API keys to configured endpoints.
>>Allowed Endpoints ~ " ? e.g.) /api/v1/messages, /api/v1/channels ~ Comma-separated API paths that API keys can access.
Browser Session Max Age ~ "4w ? 4w ~ How long users can stay signed in to the browser, even while active. Use s, m, h, d or w. Set -1 or 0 to use SESSION_MAX_AGE.
Require reauthentication ~ + ~ Ask users to confirm their identity before sensitive actions such as creating API keys or signing in on a new device.
>Reauthentication window ~ "5m ? 5m ~ How long a verified sign-in counts for sensitive actions. Enter a duration such as 5m or 1h.
# Multi-factor authentication
Require an authenticator for all users ~ - ~ Changes sign out all devices. Users enroll on their next sign-in.
>Allow OAuth sign-in without an authenticator ~ -
>Allow trusted-header sign-in without an authenticator ~ -
# Pending Accounts
Admin Details ~ + ~ Show admin contact details while an account waits for approval.
>Admin Contact Email ~ " ? Leave empty to use first admin user ~ Email shown in the pending account overlay.
Pending User Overlay Title ~ = ? Enter a title for the pending user info overlay. Leave empty for default. ~ Custom title shown while an account waits for approval.
Pending User Overlay Content ~ = ? Enter content for the pending user info overlay. Leave empty for default. ~ Custom message shown while an account waits for approval.
# LDAP
LDAP ~ - ~ Allow users to authenticate with an LDAP directory.
>Label ~ "LDAP Server ? Enter server label ~ Display name for this LDAP connection.
>Host ~ "localhost ? Enter server host ~ LDAP server hostname or IP address.
>Port ~ #389 ? Enter server port ~ LDAP server port.
>Application DN ~ " ? Enter Application DN ~ Bind DN used for directory search. To search as the person signing in, use %s for their username, e.g. %s@example.com. The Application DN Password is then not used.
>Application DN Password ~ ' ? Enter Application DN Password ~ Password for the bind DN.
>Attribute for Mail ~ "mail ? Example: mail ~ LDAP attribute used as the user email address.
>Attribute for Username ~ "uid ? Example: sAMAccountName or uid or userPrincipalName ~ LDAP attribute used as the username.
>Default Email Domain ~ " ? example.com ~ Uses username@domain when the LDAP email attribute is empty. Leave empty to disable. Signs in to an existing account with that email; use a domain you control.
>Search Base ~ " ? Example: ou=users,dc=foo,dc=example ~ Base DN used when searching for users.
>Search Filters ~ " ? Example: (objectClass=inetOrgPerson) ~ LDAP filter used to match signing-in users.
>TLS ~ + ~ Use TLS when connecting to the LDAP server.
>>Certificate Path ~ " ? Enter certificate path ~ Certificate file used for TLS verification.
>>Validate Certificate ~ + ~ Verify the LDAP server certificate when TLS is enabled.
>>Ciphers ~ "ALL ? Example: ALL ~ TLS cipher list for LDAP connections.
# OAuth / OIDC
{locked}
OAuth / OIDC ~ + ~ Allow users to authenticate with an OAuth / OIDC provider.
Provider Name ~ "SSO ? SSO ~ Display name shown for the OAuth provider.
Provider URL ~ " ? https://accounts.google.com/.well-known/openid-configuration ~ OpenID discovery URL for this provider.
Client ID ~ " ? Enter Client ID ~ OAuth client identifier from the provider.
Client Secret ~ ' ? Enter Client Secret ~ OAuth client secret from the provider.
Redirect URI ~ " ? Enter Redirect URI ~ Callback URI registered with the provider.
Scopes ~ "openid email profile ? openid email profile ~ OAuth scopes requested during sign-in.
Email Claim ~ "email ? email ~ Claim used as the user email address.
Username Claim ~ "name ? name ~ Claim used as the display name.
Picture Claim ~ "picture ? picture ~ Claim used as the profile picture URL.
Sub Claim ~ " ? sub ~ Claim used as the stable user identifier.
OAuth Signup ~ - ~ Allow users to create accounts through OAuth.
Merge Accounts by Email ~ - ~ Link OAuth sign-ins to existing accounts with the same email.
Auto Redirect ~ - ~ Send users directly to the OAuth provider from the sign-in page.
Allowed Domains ~ "* ? * (all domains) ~ Email domains allowed to sign in with OAuth.
Role Mapping ~ - ~ Map OAuth claims to Open WebUI roles.
Group Mapping ~ - ~ Map OAuth claims to Open WebUI groups.
Update Email ~ - ~ Refresh the account email from OAuth on sign-in.
Update Name ~ - ~ Refresh the account name from OAuth on sign-in.
Update Picture ~ - ~ Refresh the profile picture from OAuth on sign-in.
== a:Features
# Features
Notes ~ + ~ Allow users to create and manage notes.
Channels ~ + ~ Allow users to use channels for shared conversations.
>Encrypted channels ~ - ~ Allow temporary end-to-end encrypted chats in direct messages and private groups. Messages are not saved.
>Model Response Mode ~ [Thread | Channel] ~ Choose where model responses to root-level channel mentions are posted.
Teams ~ + ~ Allow users to form teams and share items with them.
Tasks ~ + ~ Allow users to track work as tasks in folders and hand it to models and agents.
Canvas ~ + ~ Allow users to draw shared whiteboards of boxes, arrows and ink that models can read and edit.
Artifacts ~ + ~ Allow users to save, share and reuse pages and small apps that models build.
User Status ~ + ~ Show user status information in the app.
Calendar ~ + ~ Allow users to access calendar features.
>Calendar Subscriptions ~ + ~ Allow users to subscribe to calendars from an iCal link. The server fetches the link in the background.
>Calendar Publishing ~ + ~ Allow users to publish a calendar as an iCal link. Anyone with the link can see its events.
>CalDAV Calendars ~ + ~ Allow users to connect calendars on a CalDAV server, such as iCloud, Fastmail or Nextcloud. Changes go both ways.
Automations ~ + ~ Allow users to create and run automations.
>Automation Webhooks ~ + ~ Allow automations to be started by a webhook URL. Anyone with the URL can start the automation and send it text.
>Automation Code Timeout ~ #30 ~ Seconds a code automation may run each time, not counting time spent waiting on tools. A scheduled run also stops before its next run is due.
Apps ~ - ~ Allow admins to connect external apps to Open WebUI.
Tether ~ + ~ Allow users to connect their computers with the Tether desktop app.
# Chats
Folders ~ + ~ Allow users to organize chats into folders.
>Folder Max File Count ~ # ? Leave empty for unlimited ~ Maximum number of files allowed per folder.
Memories ~ + ~ Allow users to save memories for more personalized responses.
>Memory System Context ~ + ~ Include saved memories in the system context.
Comments ~ + ~ Allow users to comment on workspace items, notes, and chats they can access.
Message Rating ~ + ~ Let users rate assistant responses.
Community Sharing ~ + ~ Allow users to share chats with the Open WebUI community.
Response Watermark ~ = ? Enter a watermark for the response. Leave empty for none. ~ Append a watermark to assistant responses when configured.
Chat Read Limit ~ # ? No limit ~ Maximum characters returned when a model reads a previous chat. The newest messages are kept. Leave empty for no limit.
Context Compaction ~ - ~ Summarize older chat history when the conversation context grows large.
>Context Compaction Model ~ [Current Model | $models] ~ Choose a dedicated model for context compaction summaries. Current Model follows the active chat model.
>Token Threshold ~ #80000 ~ Older messages are summarized when estimated context exceeds this token limit.
>Token Cap ~ #80000 ~ Model-specific context compaction thresholds cannot exceed this token limit.
>Retained Messages ~ #40 ~ Percentage of recent messages to keep after older messages are summarized.
>Context Compaction Prompt ~ = ? $prompt ~ Controls how older messages are rewritten into a running summary.
# Notifications
Notifications ~ + ~ Enable in-app notifications for all users. Webhook delivery is configured separately.
User Webhooks ~ - ~ Allow users to configure webhooks from their account.
# Tools
Tool Output Limit ~ #100000 ? No limit ~ Maximum characters of a tool result sent to the model. Longer results are cut off. With a machine connected, results from tools outside it are saved there in full. Leave empty for no limit.
Tool Sandbox ~ - ~ Run workspace tools in a sandbox instead of the server process. Sandboxed tools can import only standard modules and reach the network through http_request, so tools that import other packages stop working.
>Sandbox Engine ~ [Monty] ~ Where sandboxed tools run. Monty runs each call in a separate worker process with no file or network access of its own.
Tool Call Labels ~ - ~ Ask the model to include short labels for running and completed tool calls.
Programmatic Tool Calling Experimental ~ - ~ Let the model write a short program that calls its tools, so only the program's output returns to the chat. Saves tokens and model calls when a task needs many tool calls.
>Program Timeout (seconds) ~ #30 ~ Seconds a program may run, not counting time spent waiting on tools.
Visualization Prompt ~ = ? $prompt ~ Tool description sent to the model for the Visualizations built-in tool. Controls when and how it draws. Leave empty to use the default.
Tool Permissions Experimental ~ - ~ Show tool permission choices in the chat input menu.
>Auto permissions ~ - ~ Enable Auto and use it by default when no permission mode is selected. Existing explicit choices are preserved.
Tool Search Experimental ~ - ~ Leave large tool definitions out of the request and let the model look them up on demand. Reduces prompt size when many tools are enabled.
>Search engine ~ [BM25 | Embeddings | Decisions API | Structured Outputs] ~ Choose how tools are matched to a search. Only the selected engine runs.
>Defer Built-in Tools ~ + ~ Defer built-in tools like other tools. When off, built-in tools are always sent in full.
>List Deferred Tools ~ + ~ List deferred tools in the system prompt so models know what to search for. The prompt cache is reset whenever the set of deferred tools changes.
>Deferral Threshold (characters) ~ #400 ~ Tools whose definition is longer than this many characters are deferred.
>Always Loaded Tools ~ " ? e.g. jira_create_issue, github_* ~ Comma-separated tool names or glob patterns that are never deferred.
# Skills
Load selected skills on demand ~ - ~ Load selected and model-attached skills when needed instead of including instructions upfront. Explicit skill mentions still load immediately. Requires built-in skill tools; otherwise instructions load upfront.
Skill Read Limit ~ # ? Default ~ Maximum characters per skill read. Longer instructions open as a preview. Leave empty to use the default.
Skill Preview Length ~ # ? Default ~ Characters shown when instructions exceed the read limit. Cannot exceed that limit. Leave empty to use the default.
== a:System Model
# Model
{system}
Local System Model ~ [/Current Model | $models]
External System Model ~ [/Current Model | $models]
# Chats
Title Generation ~ + ~ Allow automatic names for new chats.
>Title Generation Model ~ [Default | $models] ~ $system
>Title Generation Prompt ~ = ? $prompt ~ Shapes the short label generated for each chat.
Follow Up Generation ~ + ~ Show suggested next questions after assistant responses.
>Follow Up Generation Model ~ [Default | $models] ~ $system
>Follow Up Generation Prompt ~ = ? $prompt ~ Guides the suggestions shown after an assistant response.
Tags Generation ~ + ~ Create chat tags from conversation content.
>Tags Generation Model ~ [Default | $models] ~ $system
>Tags Generation Prompt ~ = ? $prompt ~ Controls how chat tags are inferred.
# Search
Retrieval Query Generation ~ + ~ Rewrite user requests for knowledge retrieval.
Query Generation Model ~ [Default | $models] ~ $system
Query Generation Prompt ~ = ? $prompt ~ Shared prompt for retrieval and web-search query rewriting.
# Input
Autocomplete Generation ~ - ~ Suggest completions while users type chat messages.
>Autocomplete Generation Model ~ [Default | $models] ~ $system
>Autocomplete Generation Input Max Length ~ #-1 ? -1 for no limit, or a positive integer for a specific limit ~ Limit how much draft text is sent for suggestion generation.
>Autocomplete Generation Prompt ~ = ? $prompt ~ Guides inline completions while users type a message.
# Prompts
Image Prompt Generation Prompt ~ = ? $prompt ~ Rewrites user intent into an image-generation prompt.
Voice Mode Prompt ~ + ~ Apply voice-specific instructions while voice mode is active.
>Prompt Template ~ = ? $prompt ~ Defines the behavior used for spoken conversations.
Tools Function Calling Prompt ~ = ? $prompt ~ Guides how the assistant formats tool and function calls.
== a:Interface
# Visibility
Visible controls ~ (Show / Hide) ~ Choose which controls appear for users. Hiding a control keeps its current setting and underlying feature available. Administrators always see available controls.
>{visible}
# Customization
Default Interface Settings ~ fold ~ Set system-wide interface defaults for every account. Personal settings override these defaults.
>{defaults}
{banners}
{translations}
== a:Database
# Config
Import Config ~ (Import) ~ Import admin configuration from a JSON export file.
Export Config ~ (Export) ~ Download the current admin configuration as JSON.
# Export
Database ~ (Database) ~ Download the application database when supported.
All Chats ~ (Export) ~ Download every user's chat history as JSON.
Users ~ (Export) ~ Download all users as CSV.
== a:Subagents
# Subagents
Enable subagents ~ - ~ Allow the AI to delegate tasks to subagents. Each subagent creates a real chat with full tool access. Uses additional LLM calls.
>Models ~ [Current Model | $models] ~ Default models subagents can run on. A model can set its own list instead. Users must have access to them. Leave empty to use the current model.
>Max concurrent ~ # ? No limit ~ How many subagents can run at the same time. Leave empty for no limit.
>Max background ~ # ? No limit ~ How many subagents can run in the background at once. Leave empty for no limit.
>Max iterations ~ # ? No limit ~ How many tool loops each subagent can run. Leave empty for no limit.
>Max output ~ # ? No limit ~ Longest result, in characters, a subagent can return. Leave empty for no limit.
>System prompt ~ = ? You are a subagent... ~ Leave empty for the built-in default.
== a:Documents
# Content Extraction
Content Extraction Engine ~ [Default | External | Tika | Docling | Datalab Marker API | Document Intelligence | Mistral OCR | PaddleOCR-vl | MinerU] ~ Choose how uploaded documents are parsed before indexing.
Supported Media MIME Types ~ " ? image/*, video/* ~ Media upload MIME types the content extraction engine may process.
PDF Extract Images (OCR) ~ - ~ Extract images from PDFs so OCR can process image-only pages.
PDF Loader Mode ~ [Page | Single] ~ Page mode creates one document per page. Single mode keeps pages together for chunking across boundaries.
Bypass Embedding and Retrieval ~ - ~ Use segmented retrieval for focused and relevant context.
<Text Splitter ~ [Default (Character) | Token (Tiktoken) | Token (Transformers)] ~ Choose how extracted text is split before indexing.
<Markdown Header Text Splitter ~ + ~ Split documents by markdown headers before character or token splitting.
<Chunk Size ~ #1024 ? Enter Chunk Size ~ Maximum size for each text chunk.
<Chunk Overlap ~ #100 ? Enter Chunk Overlap ~ Overlap preserved between neighboring chunks.
<>Chunk Min Size Target ~ #0 ? Enter Chunk Min Size Target ~ Merge chunks smaller than this threshold when possible. Set to 0 to disable merging.
# Embedding
<Embedding Model Engine ~ [Default (SentenceTransformers) | Ollama | OpenAI | Azure OpenAI] ~ Provider used to generate document embeddings.
<Embedding Model ~ "sentence-transformers/all-MiniLM-L6-v2 ? Set embedding model (e.g. sentence-transformers/all-MiniLM-L6-v2) ~ After changing the embedding model, reindex knowledge, knowledge search, and memory vectors for changes to take effect.
<Embedding Batch Size ~ #1 ~ Number of items processed per embedding batch.
<Advanced ~ fold
<>Query Prefix ~ " ? Optional ~ Prepended to search queries before embedding. Include any required trailing spaces.
<>Content Prefix ~ " ? Optional ~ Prepended to content before embedding. Include any required trailing spaces. Reindex existing data after changing this.
# Retrieval
<Full Text Threshold Type ~ [Default (Character) | Token (Tiktoken)] ~ Choose how file size is measured.
<Full Text Threshold (Characters) ~ #50000 ~ Include the complete extracted text of each uploaded file up to this character count. Only larger files switch to retrieval; text is never truncated at this threshold. Set to 0 to always use retrieval. Explicit full-context selections still take priority.
<Always Use Full Text ~ - ~ Include complete documents regardless of the full text threshold.
<<Hybrid Search ~ - ~ Combine semantic and keyword retrieval.
<<>Enrich Hybrid Search Text ~ - ~ Add filenames, titles, sections, and snippets to improve lexical recall.
<<>Reranking Engine ~ [Default (SentenceTransformers) | External | Decisions API] ~ Provider used to rerank hybrid search results.
<<>Reranking Model ~ " ? Set reranking model (e.g. BAAI/bge-reranker-v2-m3) ~ Model used to rerank retrieved results.
<<Reranking Batch Size ~ #32 ~ Number of results processed per reranking batch.
<<Top K ~ #10 ? Enter Top K ~ Maximum number of chunks passed to the model. With hybrid search, also the number of candidates retrieved per query for the reranker.
<<>Top K Reranker ~ #10 ? Enter Top K Reranker ~ Maximum number of chunks kept per query after reranking and passed to the model.
<<>Relevance Threshold ~ #0 ? Enter Score ~ Only return documents with a score greater than or equal to this value. Negative values are valid for rerankers that return raw scores outside the 0 to 1 range.
<<>BM25 Weight ~ (Custom / Default) ~ Balance semantic and lexical weighting for hybrid search.
RAG Template ~ =Answer the user's message using the sources inside <context> below.\\n\\n<context>\\n{{CONTEXT}}\\n</context> ? $prompt ~ Prompt template used when retrieved context is injected.
Vector Database ~ (View) ~ Browse the collections and chunks stored in the vector database.
# Files
Allowed File Extensions ~ " ? e.g. pdf, docx, txt ~ Comma-separated upload extensions. Leave empty for all file types.
Max Upload Size ~ # ? Leave empty for unlimited ~ Maximum file size in MB. Leave empty for unlimited.
Max Upload Count ~ # ? Leave empty for unlimited ~ Maximum number of files that can be used at once in chat.
Knowledge Batch Upload Limit ~ # ? Leave empty for unlimited ~ Maximum files per upload batch. Leave empty for no limit.
Knowledge File Size Limit ~ # ? Leave empty for unlimited ~ Maximum file size in MB per knowledge base. Leave empty for no limit.
Knowledge File Count Limit ~ # ? Leave empty for unlimited ~ Maximum total files per knowledge base. Leave empty for no limit.
Image Compression Width ~ # ? Leave empty for no compression ~ Width in pixels to compress images to. Leave empty for no compression.
Image Compression Height ~ # ? Leave empty for no compression ~ Height in pixels to compress images to. Leave empty for no compression.
# Integration
Google Drive ~ - ~ Allow Google Drive as a document source.
OneDrive ~ - ~ Allow OneDrive as a document source.
# Danger Zone
Reset Upload Directory ~ (Reset) ~ Delete uploaded files from the upload directory.
Reset Vector Storage/Knowledge ~ (Reset) ~ Clear vector storage and knowledge indexing data.
Reindex Vectors ~ (Reindex) ~ Rebuild memory, knowledge, and file vectors with the current embedding model.
== a:Web Search
# Search
Web Search ~ - ~ Allow users to search the web from chats.
>Web Search Confirmation ~ - ~ Require users to confirm before using Web Search.
>Web Search Engine ~ [Select an engine | ollama_cloud | perplexity_search | searxng | yacy | google_pse | brave | brave_llm_context | kagi | mojeek | bocha | serpstack | serper | SERPHouse | serply | searchapi | serpapi | DDGS | tavily | staan | jina | bing | exa | perplexity | microsoft_web_iq | sougou | firecrawl | external | yandex | youcom | linkup | openserp] ~ Choose the provider used for web search queries.
>Search Result Count ~ "3 ? Search Result Count
>Concurrent Requests ~ "0 ? Concurrent Requests ~ Control result volume and parallel search requests.
>Fetch URL Content Length Limit ~ # ? No limit ~ Maximum characters to return from fetched URLs. Leave empty for no limit.
>Domain Filter List ~ " ? Enter domains separated by commas (e.g., example.com,site.org,!excludedsite.com) ~ Restrict or exclude domains using a comma-separated list.
Bypass Embedding and Retrieval ~ - ~ Use segmented retrieval for focused and relevant content extraction.
>Bypass Web Loader ~ - ~ Use search results without fetching page contents.
Trust Proxy Environment ~ + ~ Use proxy environment variables to fetch page contents.
# Loader
Web Loader Engine ~ [Default | playwright | firecrawl | tavily | exa | microsoft_web_iq | external] ~ Choose how web result pages are fetched and read.
Timeout ~ " ? Timeout ~ Maximum time to wait while loading web content.
Verify SSL Certificate ~ + ~ Validate SSL certificates when fetching web content.
Concurrent Requests ~ "10 ? Concurrent Requests ~ Limit parallel web loader requests.
Youtube Language ~ "en ? Enter language codes ~ Preferred transcript language codes, separated by commas.
Youtube Proxy URL ~ " ? Enter proxy URL (e.g. https://user:password@host:port) ~ Proxy URL used for Youtube loader requests.
== a:Images & Videos
# Images
Image Generation ~ - ~ Allow users to generate images from prompts.
>Default Generation Model ~ [First available] ~ Used when the chat or model doesn't pick an image model.
Image Edit ~ - ~ Allow users to edit existing images.
>Default Edit Model ~ [First available] ~ Used for edits when the chat or model doesn't pick an image model that can edit.
# Videos
Video Generation ~ - ~ Allow users to generate videos from prompts.
>Default Video Model ~ [First available] ~ Used when the chat or model doesn't pick a video model.
== a:Audio
# Voice calls
Call mode ~ [Standard | Realtime]
# Speech-to-Text
Speech-to-Text Engine ~ [Whisper (Local) | OpenAI | Web API | Deepgram | Azure AI Speech | MistralAI] ~ Choose the transcription provider used for audio input.
Supported MIME Types ~ " ? e.g., audio/wav,audio/mpeg,video/* (leave blank for defaults) ~ Comma-separated audio or video MIME types accepted for upload.
STT Model ~ "base ? Set whisper model ~ Open WebUI uses faster-whisper internally.
# Text-to-Speech
Text-to-Speech Engine ~ [Web API | Transformers (Local) | OpenAI | OpenAI Realtime | ElevenLabs | Azure AI Speech | MistralAI] ~ Choose the speech provider used for assistant audio output.
TTS Voice ~ [/Default]
Response Splitting ~ [Punctuation | Paragraphs | None] ~ Control how message text is split for TTS requests. 'Punctuation' splits into sentences, 'paragraphs' splits into paragraphs, and 'none' keeps the message as a single string.
== a:Code Execution
# Code Execution
Enable Code Execution ~ + ~ Allow models to run generated code and return execution results.
>Code Execution Engine ~ [Select an engine | *pyodide | jupyter (Legacy)] ~ Choose the runtime used for generated code blocks.
# Code Interpreter
Enable Code Interpreter ~ + ~ Allow models to use the code interpreter tool during chats.
>Code Interpreter Engine ~ [Select an engine | *pyodide | jupyter (Legacy)] ~ Choose the runtime used by the code interpreter tool.
>Code Interpreter Prompt Template ~ = ? $prompt ~ $prompt.
== a:Connections
# Connections
{connections}
Advanced ~ fold
>OpenAI-Compatible ~ + ~ Turn all OpenAI-compatible connections on or off. Each connection can also be turned off on its own.
>Ollama ~ + ~ Turn all Ollama connections on or off. Each connection can also be turned off on its own.
== a:Models
{models}
{routers}
Model Defaults ~ fold
>{capabilities}
Advanced ~ fold
>Cache Base Model List ~ - ~ Base Model List Cache speeds up access by fetching base models only at startup or on settings save, faster, but may not show recent base model changes.
== a:Integrations
# Tools
{connectors}
# Machines
{machines}
# Knowledge
{sources}
== a:Pipelines
# Source
{pipelines}
== p:Keyboard
# Shortcuts
Enable Keyboard Shortcuts ~ + ~ When disabled, keyboard shortcuts will not trigger any actions.
# Global
Voice Note ~ ^Ctrl+Alt+M ~ Record a voice note in a side panel tab.
Quick Open ~ ^Ctrl+P ~ Find and open a file in the side panel.
Files ~ ^Ctrl+Shift+E ~ Open the Files tab in the side panel.
Desktop ~ ^Ctrl+Alt+D ~ Open the Desktop tab for the connected machine.
Git ~ ^Ctrl+Shift+G ~ Open the Git tab for the current repository.
New Chat Tab ~ ^Ctrl+Alt+O ~ Open a new chat in a side panel tab.
New Note ~ ^Ctrl+Alt+Shift+N ~ Create a note and open it in a new tab.
New Canvas ~ ^Ctrl+Alt+Shift+C ~ Create a canvas and open it in a new tab.
Comments ~ ^Ctrl+Shift+Y ~ Open the Comments tab in the side panel.
New File ~ ^Ctrl+Alt+N ~ Create a new file in a side panel tab.
New Terminal ~ ^Ctrl+\` ~ Open a new terminal in a side panel tab.
New Browser ~ ^Ctrl+Shift+B ~ Open a new browser in a side panel tab.
Close Tab ~ ^Ctrl+W ~ Close the active side panel tab.
Next Tab ~ ^Ctrl+Shift+] ~ Switch to the next side panel tab.
Previous Tab ~ ^Ctrl+Shift+[ ~ Switch to the previous side panel tab.
Toggle Split ~ ^Ctrl+\\ ~ Switch the side panel between full width and split view.
Search ~ ^Ctrl+K ~ Search your chats.
Open Settings ~ ^Ctrl+. ~ Open settings.
Show Shortcuts ~ ^Ctrl+/ ~ Show all keyboard shortcuts.
Toggle Sidebar ~ ^Ctrl+Shift+S ~ Show or hide the sidebar.
Toggle Controls ~ ^ ~ Show or hide the side panel next to the chat.
Close Modal ~ ^Esc ~ Close the open dialog.
# Chat
New Chat ~ ^Ctrl+Shift+O ~ Start a new chat.
New Temporary Chat ~ ^Ctrl+Shift+' ~ Start a new chat that isn't saved to your history.
Delete Chat ~ ^Ctrl+Shift+Backspace ~ Delete the current chat.
Open Model Selector ~ ^Ctrl+Shift+M ~ Open the model selector to switch models.
Toggle Dictation ~ ^Ctrl+Shift+L ~ Start or stop voice dictation in the chat input.
Navigate to Previous Chat ~ ^ ~ Go to the chat above the current one in the sidebar.
Navigate to Next Chat ~ ^ ~ Go to the chat below the current one in the sidebar.
# Input
Focus Chat Input ~ ^Shift+Esc ~ Move the cursor to the chat input.
Clear Input Selections ~ ^Esc ~ Remove the model override, deselect tools and filters, and turn off web search, image generation, and code interpreter. Only active when the chat input is in focus.
Accept Autocomplete Generation / Jump to Prompt Variable ~ !Tab ~ Accept the suggested completion, or jump to the next variable in a prompt.
Prevent File Creation ~ !Ctrl+Shift+V ~ Paste long text into the message instead of attaching it as a file. Only active when "Paste Large Text as File" setting is toggled on.
Attach File From Knowledge ~ !# ~ Type # to attach a file or document from your knowledge.
Add Custom Prompt ~ !/ ~ Type / to insert one of your saved prompts.
Talk to Model ~ !@ ~ Type @ to send your message to a different model.
# Message
Generate Message Pair ~ ^Ctrl+Shift+Enter ~ Add your message and a model response to the chat as a new pair. Only active when the chat input is in focus.
Regenerate Response ~ ^Ctrl+R ~ Generate a new version of the last response.
Allow Tool Call ~ ^Ctrl+Alt+Enter ~ Approve the pending tool call. Only active when a tool call is waiting for approval.
Deny Tool Call ~ ^Ctrl+Alt+Backspace ~ Reject the pending tool call. Only active when a tool call is waiting for approval.
Stop Generating ~ !Esc ~ Stop the response that's being generated. Only active when the chat input is in focus and an LLM is generating a response.
Edit Last Message ~ !↑ ~ Edit the last message you sent. Only can be triggered when the chat input is in focus.
Copy Last Response ~ ^Ctrl+Shift+C ~ Copy the last response to the clipboard.
Copy Last Code Block ~ ^Ctrl+Shift+; ~ Copy the last code block to the clipboard.
# Voice
Toggle Mute ~ !M ~ Mute or unmute your microphone. Only active during Voice Mode.
== p:Archived Chats
{archived}
== p:Usage
{usage}
== p:About
{about}
== a:Groups
{groups}
`;
    TABLE.trim().split(/^== /m).filter(Boolean).forEach((text) => { const name = text.slice(0, text.indexOf('\n')); ROWS[name] = parse(name, text.slice(name.length)); });
    // The defaults an admin sets for everyone are the same rows again, from Display on
    ROWS.defaults = ROWS['p:Preferences'].filter((row) => row.section !== 'Theme & Language' && row.type !== 'scale').map((row) => ({ ...row, page: 'defaults', more: '' }));
    let rebuilt = true;
    Object.keys(ROWS).filter((name) => /^[pa]:/.test(name)).forEach((name) => {
      D.pages[name] = () => {
        if (!rebuilt) S.q = '';
        return html`<div class="owui set-form" data-scope="${name}">${pageRows(name)}</div>`.text;
      };
    });
    D.reopen();
    rebuilt = false;
    if (S.dialog) { if (S.dialog.type === 'search') search(S.dialog); else open(S.dialog); }
  },
});
