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
 *                      : a short one beside its label and % a slider from 0 to 1
 *   ^Ctrl+K and !Tab   a shortcut to click and change, and a fixed one
 *   fold               opens and closes the rows below it
 *   {name}             a block of its own, see BLOCKS
 *
 * A row that starts with > shows while the switch, button or fold above it is on, one with <
 * while it is off. >> is a level deeper. |One,Two| after that, or |!One|: while the nearest select
 * above it that has One says so, or doesn't. `note` is a description alone, and `off || on` in a
 * description stands for two, the second one once the value isn't what it starts with.
 */
window.TDPMock.add({
  name: 'search',
  icons: {
    bubble: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"></path></svg>',
    document: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"></path></svg>',
    'arrow-left': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"></path></svg>',
    handle: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"></path></svg>',
    refresh: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"></path></svg>',
    photo: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.6V20.4C21 20.7314 20.7314 21 20.4 21H7.6C7.26863 21 7 20.7314 7 20.4V7.6C7 7.26863 7.26863 7 7.6 7H20.4C20.7314 7 21 7.26863 21 7.6Z"></path><path d="M18 4H4.6C4.26863 4 4 4.26863 4 4.6V18"></path><path d="M7 16.8L12.4444 15L21 18"></path><path d="M16.5 13C15.6716 13 15 12.3284 15 11.5C15 10.6716 15.6716 10 16.5 10C17.3284 10 18 10.6716 18 11.5C18 12.3284 17.3284 13 16.5 13Z"></path></svg>',
    play: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6.90588 4.53682C6.50592 4.2998 6 4.58808 6 5.05299V18.947C6 19.4119 6.50592 19.7002 6.90588 19.4632L18.629 12.5162C19.0211 12.2838 19.0211 11.7162 18.629 11.4838L6.90588 4.53682Z"></path></svg>',
    wrench: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10.0503 10.6066L2.97923 17.6777C2.19818 18.4587 2.19818 19.725 2.97923 20.5061V20.5061C3.76027 21.2871 5.0266 21.2871 5.80765 20.5061L12.8787 13.435"></path><path d="M10.0502 10.6066C9.20638 8.45358 9.37134 5.6286 11.1109 3.88909C12.8504 2.14957 16.0606 1.76777 17.8284 2.82843L14.7877 5.8691L14.5051 8.98014L17.6161 8.69753L20.6568 5.65685C21.7175 7.42462 21.3357 10.6349 19.5961 12.3744C17.8566 14.1139 15.0316 14.2789 12.8786 13.435"></path></svg>',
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
  .set-form [aria-expanded="true"] .fold-mark { rotate: 90deg; }
  .set-form .fold-mark { transition: rotate 0.15s; }
  .set-form .sort-moving { opacity: 0.4; }
  .set-form input[type="range"] { width: 100%; height: 1rem; accent-color: var(--color-base-500); }
  .chat-preview time { opacity: 1; }
  li > .task-checkbox { position: absolute; inset-inline-start: -1.5em; top: calc((1lh - 0.875rem) / 2); margin: 0; }
  .task-checkbox:checked ~ .task-content > p { opacity: 0.55; text-decoration-line: line-through; }
  .task-content > p:first-child { margin-top: 0; }
}
`,
  run(T) {
    const { html, icon } = T, D = window.__tdpDialogs, root = document.documentElement;
    const workspace = T.store('workspace').items, library = T.store('library'), channels = T.store('places:channels').list, folders = T.store('places:folders');
    const S = T.store('search', {
      dialog: null, preview: null,
      shared: Object.fromEntries(T.contents.chats.filter((c) => c.access).map((c) => [c.key, { link: true, mode: 'Clone only', access: { ...c.access, people: { ...c.access.people } } }])), scale: 1, system: false, folds: [], face: '',
      // What was typed into the search of the page one is on
      q: '',
      // What stands on each page, where it isn't what it starts with, and what was saved of it
      values: {}, saved: {},
      lists: {
        images: [], videos: [], variables: [], targets: [],
        // Neither address is out there, and nothing here sends anything
        webhooks: [
          { on: true, v: { Name: 'Help desk', URL: 'https://chat.example.com/hooks/help-desk', 'All events': false, Patterns: ['chat.response_failed', 'config.*'] } },
          { on: true, v: { Name: 'New people', URL: 'https://chat.example.com/hooks/welcome', 'All events': false, Patterns: ['auth.signed_up', 'user.created'] } },
        ],
        // Both use models everybody has access to, since a router alone doesn't give it
        routers: [
          { on: true, v: { 'Model Name': 'Auto', 'Model ID': 'auto', Description: 'Picks the model that fits the question.',
            patterns: [{ text: '\\bcontrast\\b|4\\.5:1', model: 'Color Coach' }, { text: 'theme (is |looks )?(gone|wrong|missing)', model: 'Theme Support' }],
            conditions: [{ text: 'the person needs help with Theme Designer Pro or with a theme of their own', model: 'Theme Support' }, { text: 'the request needs a plan or several steps of careful thought', model: 'Reasoning Model' }],
            defaults: [{ text: '', model: 'Preview Model' }], Engine: 'Structured Outputs', 'Scoring model': 'Preview Model Mini', Threshold: 0.6, access: { open: true, people: {} } } },
          { on: true, v: { 'Model Name': 'Blind Test', 'Model ID': 'blind-test', Description: 'One of three models at random. Rate the answer, and it says which one it was.',
            patterns: [], conditions: [], defaults: ['Preview Model', 'Reasoning Model', 'Local Model'].map((model) => ({ text: '', model })), Strategy: 'Random', access: { open: false, people: { 'team:design': 'read' } } } },
        ],
        // None of these is out there, and nothing here connects anywhere. They show up where a real one would:
        // in the tools of the message box, beside it, and in the workspace's knowledge
        connectors: [
          { on: true, v: { Type: 'MCP', Name: 'Issue Tracker', Description: 'Reads, writes and closes issues', URL: 'https://mcp.example.com/issues', Auth: 'OAuth 2.1' }, access: { open: true, people: {} } },
          { on: true, v: { Type: 'MCP', Name: 'Design Files', Description: 'Finds drawings and exports them as pictures', URL: 'https://mcp.example.com/design', Auth: 'Bearer' }, access: { open: false, people: { 'team:design': 'read' } } },
          { on: true, v: { Type: 'OpenAPI', Name: 'Color Names', Description: 'Gives a color its name, and a name its color', URL: 'https://colors.example.com', Auth: 'None' }, access: { open: true, people: {} } },
          { on: false, v: { Type: 'OpenAPI', Name: 'Weather', Description: 'The weather, for a theme that goes with it', URL: 'https://weather.example.com/api', Auth: 'Bearer' }, access: { open: false, people: { 'team:motion': 'read' } } },
        ],
        machines: [
          // `server` runs machines of its own, those with its name in contents/machines/
          { on: true, server: true, v: { Name: 'Company server', URL: 'https://machines.example.com', Auth: 'Bearer' }, access: { open: false, people: { 'team:design': 'read', 'team:support': 'read' } } },
          { on: true, v: { Name: 'Old laptop', URL: 'ssh://motion@old-laptop.example.com', Auth: 'None' }, access: { open: false, people: { 'team:motion': 'read' } } },
          { on: false, v: { Name: 'Test server', URL: 'https://test.example.com', Auth: 'Session' }, access: { open: false, people: { 'team:support': 'read' } } },
        ],
        sources: [
          { on: true, days: 5, v: { Name: 'Company wiki', Provider: 'OpenAI-compatible', Description: 'Policies, how-tos and who to ask', Endpoint: 'http://litellm:4000/v1', 'Vector Stores': ['vs_wiki'] }, access: { open: true, people: {} } },
          { on: true, days: 18, v: { Name: 'Solved requests', Provider: 'Qdrant', Description: 'What the help desk has answered before', Endpoint: 'http://qdrant:6333', Collection: 'solved-requests' }, access: { open: false, people: { 'team:support': 'read' } } },
        ], banners: [], translations: [], actions: [],
        groups: [{ id: 'editors', n: 5, who: ['You', 'Jonas Weber', 'Mia Chen', 'Omar Haddad', 'Sofia Rossi'], v: { Name: 'Theme editors', Description: 'Write CSS and change what the instance wears' } }, { id: 'reviewers', n: 3, who: ['Jonas Weber', 'Priya Nair', 'Amara Okafor'], v: { Name: 'Reviewers', Description: 'Check what goes live' } }],
        connections: [
          { on: true, v: { URL: 'https://models.example.com/v1', 'API Type': 'Chat Completions' } },
          { on: true, v: { URL: 'http://host.docker.internal:11434', type: 'Ollama' } },
          // Switched off: a trial that has ended, a server that only runs for tests, and the old one
          { on: false, v: { URL: 'https://trial.example.com/v1', 'API Type': 'Responses', 'Prefix ID': 'trial', Tags: ['trial'] } },
          { on: false, v: { URL: 'https://test.example.com/v1', 'API Type': 'Chat Completions', Provider: 'LiteLLM', 'Prefix ID': 'test' } },
          { on: false, v: { URL: 'http://old-laptop.example.com:11434', type: 'Ollama', Auth: 'None' } },
        ],
        memories: T.contents.memories.map((it) => ({ days: it.days, v: { Memory: it.text, Type: it.type === 'user' ? 'User' : 'Context', Path: it.path } })),
        files: [
          { name: 'palette-notes.md', size: '2.1 KB', days: 1 }, { name: 'koi-pond.png', size: '412.6 KB', days: 2 },
          { name: 'accents.csv', size: '640.0 B', days: 6 }, { name: 'contrast-report.pdf', size: '88.3 KB', days: 11 },
          { name: 'design-review-agenda.docx', size: '18.7 KB', days: 4 }, { name: 'harbor-before-sunrise.webp', size: '236.4 KB', days: 9 },
          { name: 'our-teal.json', size: '4.6 KB', days: 15 }, { name: 'theme-week-votes.csv', size: '1.2 KB', days: 9 },
          { name: 'sidebar-in-light.png', size: '148.9 KB', days: 27 }, { name: 'snow-village-lighter.json', size: '31.5 KB', days: 23 },
          { name: 'container-settings.txt', size: '2.8 KB', days: 33 }, { name: 'violet-demo.json', size: '1.1 KB', days: 171 },
        ],
      },
      size: { Width: '', Height: '' },
      // The order of the models as it was saved, and as it was dragged since
      order: [], sorting: null,
      // Models everybody starts with, and the default prompts of the home page
      selected: ['preview-model'], pinned: ['preview-model'], suggestions: [], params: { me: {}, defaults: {} }, tools: [], unsaved: false,
      // The model one edits in Settings, what its list is filtered by, and the key for the API
      editing: null, filters: {}, wires: {}, sort: { by: 'at', up: false }, apiKey: '',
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
    const frame = (cls, title, body, more) => html`<div class="${PANEL} ${cls}"><div class="flex justify-between dark:text-base-100 px-4 pt-3 pb-1"><h1 class="text-sm font-medium self-center">${title}</h1>${more && html`<div class="ms-auto me-2 flex items-center gap-2">${more}</div>`}<button type="button" class="${CLOSE}" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div>${body}</div>`;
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
      const theirs = T.contents.shared.map((it, i) => ({ kind: 'chat', id: 'shared:' + it.key, key: it.key, title: it.title, text: wordsOf(it.key), at: now - it.days * 864e5 - i * 6e4, folder: '', context: 'Shared snapshot', mine: false, theirs: true }));
      const notes = library.notes.map((note) => ({ kind: 'note', id: 'note:' + note.id, key: note.id, title: note.title, text: plain(note.body), body: note.body, at: note.at, mine: note.by === T.me,
        context: note.by === T.me ? 'Personal note' : 'Shared note', pinned: !!document.querySelector(`.side-scroll [data-own="${CSS.escape(note.id)}"]`) }));
      const said = (name, m, thread) => ({ kind: 'message', id: `message:${name}:${m.id}`, key: m.id, channel: name, thread, title: m.who, text: plain(m.text), body: m.text, at: m.at || sentAt(m.hm), mine: m.who === T.me, context: (channels[name].dm ? '' : '#') + name });
      const messages = Object.entries(channels).flatMap(([name, c]) => c.messages.flatMap((m) => [said(name, m), ...m.thread.map((reply) => said(name, reply, m.id))]));
      return [...chats, ...theirs, ...(T.has('Notes') ? notes : []), ...(T.has('Channels') ? messages : [])];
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
        && filters.every(([, key, value]) => hit.kind === 'chat' && !hit.theirs && (passes[key] ? passes[key](hit, value) : String(hit[key]) === value))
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
    // The chat as it looks for someone who can only read it. T.chatPreview(key) is the part without its title
    function chatPreview(hit) { return html`<div class="truncate px-3 pb-1 text-[0.8125rem] font-normal">${hit.title}</div>${T.chatPreview(hit.key)}`; }
    T.chatPreview = (key) => {
      const box = T.el(T.raw(`<div>${window.__tdpChats[key]?.html || ''}</div>`));
      box.querySelectorAll('.branch[hidden], .followups-wrap, .hover-reveal:not(time)').forEach((e) => e.remove());
      box.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      return html`<div class="chat-preview min-h-0 flex-1 overflow-y-auto scrollbar-hover @container" data-end tabindex="0" role="group" aria-label="Chat preview"><div inert class="flex flex-col w-full pt-2 pb-0 [&_.message-listitem]:!mb-1 [&_.message-listitem]:!max-w-none [&_.message-listitem]:!px-3 [&_.markdown-prose]:!text-xs [&_.markdown-prose]:!leading-snug [&_.text-sm]:!text-xs [&_.rounded-3xl]:!rounded-2xl [&_.chat-user_.rounded-3xl]:!bg-base-50 dark:[&_.chat-user_.rounded-3xl]:!bg-base-800 [&_.px-4]:!px-3 [&_.font-medium]:!font-normal">${T.raw(box.innerHTML)}</div></div>`;
    };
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
        if (hit.theirs) return T.follow('/s/' + hit.key);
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
    const pathOf = (hit) => (hit.theirs ? '/s/' : hit.kind === 'chat' ? '/c/' : hit.kind === 'note' ? '/notes/' : `/channels/${hit.channel}?message=`) + hit.key;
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
    // Models, connections and the like have a list of their own, which is saved with them
    function sharedNow() {
      let d = S.dialog;
      while (d.type === 'addAccess' || d.type === 'access') { if (d.model) return { draft: S.editing.draft, access: S.editing.draft.access ||= { open: false, people: {} } }; d = d.back; }
      return d.key ? shareOf(d.key) : { access: d.draft.access ||= { open: false, people: {} } };
    }
    DIALOGS.access = () => frame('w-[30rem] rounded-2xl', 'Access Control', html`<div class="w-full px-4 pb-3 dark:text-base-0">${T.accessControl(sharedNow().access, { chat: true })}</div>`);
    DIALOGS.addAccess = (d) => html`<div class="set-form contents">${T.addAccess(d, sharedNow().access)}</div>`;
    function changeAccess(change) {
      const it = sharedNow();
      change(it);
      if (it.mode) T.toast('Access updated');
      if (S.dialog.type === 'addAccess') T.closeModal(); else repaint();
    }
    Object.assign(DO, {
      shareLink() { shareOf(S.dialog.key).link = true; T.copy('/s/' + S.dialog.key, 'Copied shared chat URL to clipboard!'); repaint(); },
      deleteLink() { const { key } = S.dialog; ask('Confirm your action', 'This action cannot be undone. Do you wish to continue?', () => { delete S.shared[key]; open({ type: 'share', key }); }, 'Delete'); },
      access: () => open({ type: 'access', model: !S.dialog, back: S.dialog }),
      visibility: (_, hit) => T.menu(hit, VISIBILITY.filter(([to]) => to !== 'link' || S.dialog.key).map(([to, label, name]) => ({ label, icon: name, on: sharedNow().access.open === to, run: () => changeAccess((share) => { share.access.open = to; }) })), { align: 'start' }),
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

    const KINDS_OF_FIELD = { '%': 'range', '"': 'text', "'": 'password', '#': 'number', ':': 'short', '=': 'area', '@': 'date' };
    // `$models`, `$groups` and so on in TABLE: those there are when the page is drawn
    const voices = () => (window.speechSynthesis?.getVoices() || []).filter((it) => it.localService || valueOf(ROWS['p:Audio'].find((row) => row.label === 'Allow non-local voices'), valuesOf('p:Audio'))).map((it) => it.name);
    const idsOf = (name) => S.lists[name].filter((it) => it.on).flatMap((it) => it.v['Model IDs'] || []);
    const FILL = { models: () => T.models().map((it) => it.name), groups: () => S.lists.groups.map((it) => it.v.Name), voices, images: () => idsOf('images'), videos: () => idsOf('videos'), who: () => [...S.lists.groups.map((it) => it.v.Name), ...T.people] };
    const optionsOf = (row) => (row.fill ? [...new Set([...row.options, ...FILL[row.fill]()])] : row.options);
    function controlOf(text) {
      const [sign, rest] = [text[0], text.slice(1)];
      if (['fold', 'scale', 'colors', 'note'].includes(text)) return { type: text };
      // In dialogs alone: how to sign in, choices one can have several of, and words one adds
      const [, special, more] = text.match(/^(auth|picks|tags|url)\b ?(.*)$/) || [];
      if (special === 'auth' || special === 'picks') { const c = controlOf(more); return { ...c, type: special, value: special === 'picks' ? c.options.filter((name) => more.includes('*' + name)) : c.value }; }
      if (special) return { type: special, value: special === 'tags' ? [] : '', hint: more.replace('? ', '') };
      if (sign === '+' || sign === '-') return { type: 'switch', value: sign === '+', more: rest.replace(/[ ()]/g, '') };
      if (sign === '^' || sign === '!') return { type: sign === '^' ? 'keys' : 'fixed', value: rest };
      if (sign === '[') {
        const options = rest.slice(rest[0] === '/' ? 1 : 0, -1).split(' | ').filter((name) => name[0] !== '$'), fill = rest.match(/\$(\w+)/)?.[1];
        const value = (options.find((name) => name[0] === '*') || options[0] || T.baseModels[0].name).replace('*', '');
        return { type: text[1] === '/' ? 'wide' : 'pick', value, options: options.map((name) => name.replace('*', '')), ...(fill && { fill }) };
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
        const [head, marks, when] = line.match(/^([<>]*)(?:\|([^|]+)\|)?/), body = line.slice(head.length), block = body.match(/^\{(\w+)\}$/)?.[1];
        const only = when && { not: when[0] === '!', of: when.replace('!', '').split(',') };
        if (block) { off ||= block === 'locked'; return { page, section, marks, only, block }; }
        const [label, control = '', about = ''] = body.split(' ~ ');
        const said = about.replace('$prompt', PROMPT).replace('$reindex', 'After changing the embedding model, reindex knowledge, knowledge search, and memory vectors for changes to take effect.').replace('$system', 'Default uses the System Model, or the chat model when none is set.');
        const c = controlOf(control.replace('$prompt', PROMPT));
        // Two engines can have a field of the same name, each with a value of its own
        return { page, section, marks, only, label: label.trim(), about: said, key: `${section}/${label.trim()}${when ? ` (${when})` : ''}`, off, ...c };
      }).filter(Boolean);
    }
    const PROMPT = 'Leave empty to use the default prompt, or enter a custom prompt';
    const ROWS = {};
    const isSwitch = (row) => ['switch', 'cycle', 'fold', 'picks'].includes(row.type);
    // T.settingNow('a:Features', 'Notes'): what a setting is now, or undefined where there is none of that name
    T.settingNow = (page, label) => { const row = ROWS[page].find((it) => (it.label || '').replace(/ Experimental$/, '') === label); return row && valueOf(row, valuesOf(page)); };
    const valueOf = (row, values) => (row.key in values ? values[row.key] : row.value);
    const foldName = (row) => row.page + '/' + row.key;
    const isOn = (row, values) => (row.type === 'fold' ? S.folds.includes(foldName(row)) : row.type === 'cycle' ? valueOf(row, values) !== row.value : row.type === 'picks' ? valueOf(row, values).length > 0 : valueOf(row, values));
    // What another setting has to say about a row
    const said = (page, label) => valueOf(ROWS[page].find((row) => row.label === label), valuesOf(page));
    // The same for other parts, with the label as TABLE has it: T.setting('a:Features', 'Tool Call Labels')
    T.setting = said;
    T.settingKey = (page, label) => ROWS[page].find((row) => row.label === label).key;
    const FEATURE = (label) => said('a:System Model', label);
    const NEEDS = {
      'p:Preferences/Title Auto-Generation': () => FEATURE('Title Generation'),
      'p:Preferences/Follow-Up Auto-Generation': () => FEATURE('Follow Up Generation'),
      'p:Preferences/Chat Tags Auto-Generation': () => FEATURE('Tags Generation'),
      'p:Preferences/Prompt Autocompletion': () => FEATURE('Autocomplete Generation'),
      'p:Preferences/Web Search in Chat': () => said('a:Web Search', 'Web Search'),
      'a:System Model/Web Search Query Generation': () => said('a:Web Search', 'Web Search'),
      'a:Images & Videos/images': () => said('a:Images & Videos', 'Image Generation') || said('a:Images & Videos', 'Image Edit'),
      'a:Images & Videos/videos': () => said('a:Images & Videos', 'Video Generation'),
      'a:Integrations/apps': () => said('a:Features', 'Apps'),
      'p:Notifications/targets': () => said('a:Features', 'User Webhooks'),
      'p:Profile/Secrets': () => said('a:Authentication', 'API Keys'),
    };
    function visible(rows, values) {
      const above = [], picks = [];
      return rows.filter((row) => {
        const depth = row.marks.length, over = above[depth - 1], key = row.page + '/' + (row.label || row.block);
        const needs = row.page === 'p:Keyboard' && { 'New Note': 'Notes', 'New Canvas': 'Canvas' }[row.label];
        const off = (needs && !T.has(needs)) || (/^p:(Preferences|Audio|Data Controls)$/.test(row.page) && !T.shown(row.label === 'Archive All Chats' ? 'Chat/Archive' : 'Settings/' + row.label)) || (NEEDS[key] && !NEEDS[key]());
        let shows = !off && !depth || !off && (!!over && over.shows && isOn(over.row, values) === (row.marks[depth - 1] === '>'));
        if (row.only) { const pick = picks.findLast((it) => (it.row.options || it.row.steps).includes(row.only.of[0])); shows &&= !!pick?.shows && row.only.of.includes(valueOf(pick.row, values)) !== row.only.not; }
        if (isSwitch(row)) above[depth] = { row, shows };
        if (row.options || row.steps) picks.push({ row, shows });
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
      pick: (row, value, data) => (row.label === 'Notification sound style' ? html`<div class="flex items-center gap-1">${selectBox(row.options, value, data)}${iconButton('playSound', 'Preview notification sound', 'play')}</div>` : selectBox(optionsOf(row), value, data)),
      cycle: (row, value, data) => html`<button type="button" class="${LINK}" data-do="cycle" ${data}>${value}</button>`,
      act: (row, value, data) => html`<button type="button" class="${LINK}" data-do="row:${row.label}" id="${idOf(row)}">${row.name === 'Reindex' && reindexing ? 'Stop' : row.label === 'Chat Background Image' ? T.picture.name() : row.name}</button>`,
      number: (row, value, data) => html`<input type="number" class="h-7 w-28! ${FIELD}" placeholder="${row.hint}" value="${value}" ${data}>`,
      short: (row, value, data) => html`<input type="text" class="h-7 w-24 text-end ${FIELD}" placeholder="${row.hint}" value="${value}" ${data}>`,
      range: (row, value, data) => html`<div class="flex w-52 max-w-full items-center gap-2"><input type="range" min="0" max="1" step="0.05" value="${value}" aria-label="${row.label}" ${data}><span class="w-7 text-end text-xs tabular-nums text-base-700 dark:text-base-300" data-shown>${value}</span></div>`,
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
      wide: (row, value, data) => selectBox(optionsOf(row), value, data, '', 'w-full'),
      area: (row, value, data) => html`<textarea rows="${row.hint === PROMPT ? Math.min(18, value.split('\n').length) : value.includes('\n') ? 6 : 2}" class="w-full py-1.5 ${FIELD}" placeholder="${row.hint}" ${data}>${value}</textarea>`,
    };
    function rowHtml(row, values) {
      if (row.block) return BLOCKS[row.block]();
      const value = valueOf(row, values), id = idOf(row), data = html`data-key="${row.key}" id="${id}" ${row.off && 'disabled'}`;
      const name = row.label.replace(/ Experimental$/, ''), label = html`${name}${name !== row.label && html` ${badge}`}`;
      const [calm, other = ''] = (row.about || '').split(/ ?\|\| /), told = other && value !== row.value ? other : calm;
      const about = told && html`<p class="-mt-0.5 ${NOTE}">${told}</p>`;
      if (row.type === 'note') return about;
      if (row.type === 'fold') return html`<button type="button" class="flex w-full items-center justify-between py-1 ${LINK}" data-do="fold:${foldName(row)}" aria-expanded="${String(isOn(row, values))}"><span class="${NAME}">${label}</span>${chevron}</button>${about}`;
      if (FIELDS[row.type]) return html`<div>${row.label && html`<label class="${NAME}" for="${id}">${label}</label>`}<div class="${row.label && 'mt-1'}">${FIELDS[row.type](row, value, data)}</div>${told && html`<p class="mt-0.5 ${NOTE}">${told}</p>`}</div>`;
      return html`<div class="${ROW}"><label class="${LABEL}" for="${id}">${label}</label><div class="min-w-0 max-w-full shrink-0">${CONTROLS[row.type](row, value, data)}</div></div>${row.type === 'scale' && S.scale !== 1 && scaleBar()}${about}`;
    }
    // The dialogs of connections and the like: small gray labels, and fields without a box
    const BARE = 'w-full bg-transparent text-sm outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700';
    const GRAY = 'text-xs text-base-500';
    const plainSelect = (options, value, data, cls = 'text-xs text-base-700 dark:text-base-300') => html`<select class="bg-transparent pe-5 outline-hidden ${cls}" ${data}>${options.map((name) => html`<option ${name === value && 'selected'}>${name}</option>`)}</select>`;
    const AUTH = { None: 'No authentication', Session: 'Forwards system user session credentials to authenticate', OAuth: 'Forwards system user OAuth access token to authenticate', 'Entra ID': 'Uses DefaultAzureCredential to authenticate', 'AWS SigV4': 'Uses the default AWS credential chain to authenticate',
      'OAuth 2.1': 'Uses OAuth 2.1 Dynamic Client Registration', 'OAuth 2.1 (CIMD)': 'Uses OAuth 2.1 Client ID Metadata Documents (needs a public HTTPS WEBUI_URL)' };
    const secret = (key, hint, values) => html`<input type="password" autocomplete="off" class="${BARE}" placeholder="${hint}" aria-label="${hint}" data-key="${key}" value="${values[key] || ''}">`;
    const wordOf = (word, act) => html`<span class="flex items-center gap-1 rounded-full border border-base-100 bg-base-100/50 px-1.5 py-[0.0625rem] text-xs text-base-600 dark:border-base-800 dark:bg-base-800/50 dark:text-base-300">${word}<button type="button" aria-label="Remove ${word}" data-do="${act}">${icon('xmark', 'size-3')}</button></span>`;
    const wordsIn = (key, list, hint) => html`<div class="flex w-full flex-wrap items-center gap-1">${list.map((word, i) => wordOf(word, `untag:${i}:${key}`))}<div class="min-w-24 flex-1"><input data-words="${key}" autocomplete="off" class="w-full bg-transparent text-xs outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="${list.length ? 'Add' : hint}" aria-label="${hint}"></div></div>`;
    const FORM_FIELDS = {
      text: (row, value, data) => html`<input type="text" autocomplete="off" class="${BARE}" placeholder="${row.hint}" value="${value}" ${data}>`,
      password: (row, value, data) => html`<input type="password" autocomplete="off" class="${BARE}" placeholder="${row.hint}" value="${value}" ${data}>`,
      number: (row, value, data) => html`<input type="number" class="${BARE}" placeholder="${row.hint}" value="${value}" ${data}>`,
      date: (row, value, data) => html`<input type="date" class="${BARE}" value="${value}" ${data}>`,
      area: (row, value, data) => html`<textarea rows="2" class="${BARE} resize-none [field-sizing:content]" placeholder="${row.hint}" ${data}>${value}</textarea>`,
      wide: (row, value, data) => plainSelect(optionsOf(row), value, data, 'w-full text-sm'),
      tags: (row, value) => wordsIn(row.key, value, row.hint),
      picks: (row, value) => html`<div class="flex flex-wrap gap-1.5 pt-1">${optionsOf(row).map((name) => html`<button type="button" aria-pressed="${String(value.includes(name))}" class="rounded-full px-2 py-0.5 text-xs transition ${value.includes(name) ? 'bg-base-900 text-base-0 dark:bg-base-100 dark:text-base-900' : 'bg-base-100 text-base-600 hover:text-base-900 dark:bg-base-850 dark:text-base-400 dark:hover:text-base-100'}" data-do="choose:${name}:${row.key}">${name}</button>`)}</div>`,
      url: (row, value, data) => html`<div class="flex items-center gap-2">${/connect/.test(row.page) && html`<button type="button" class="block size-7 shrink-0 overflow-hidden rounded-lg" aria-label="Upload" data-tip="Upload" data-do="noFiles"><img src="${window.__tdpChat.logo}" alt="" class="size-full object-cover"></button>`}${FORM_FIELDS.text(row, value, data)}${row.page !== 'form:webhooks' && html`<button type="button" class="self-center rounded-lg bg-transparent p-1 transition hover:bg-base-100 dark:hover:bg-base-850" aria-label="Verify Connection" data-tip="Verify Connection" data-do="verify">${icon('refresh', 'size-4')}</button>`}${T.toggle(S.dialog.on !== false, 'Enabled', html`data-do="active"`)}</div>`,
      auth: (row, value, data, values) => html`<div class="flex gap-2">${plainSelect(row.options, value, data, 'shrink-0 self-start text-sm')}<div class="flex min-w-0 flex-1 flex-col justify-center gap-1">${value === 'Bearer' ? secret('API Key', 'API Key', values) : value === 'OAuth 2.1 (Static)' ? html`${secret('Client ID', 'Client ID', values)}${secret('Client Secret', 'Client Secret', values)}` : html`<div class="${GRAY}">${AUTH[value]}</div>`}</div></div>`,
    };
    function formRow(row, values) {
      const value = valueOf(row, values), id = idOf(row), data = html`data-key="${row.key}" id="${id}"`, [calm, other = ''] = (row.about || '').split(/ ?\|\| /), text = other && value !== row.value ? other : calm;
      const tip = text.startsWith('(tip) ') && text.slice(6), told = text && !tip && html`<p class="${GRAY}">${text}</p>`;
      const label = row.label && html`<label for="${id}" class="${GRAY}" ${tip && html`data-tip="${tip}"`}>${row.label}</label>`;
      if (row.type === 'note') return told;
      if (row.type === 'fold') return html`<button type="button" class="flex items-center gap-1 pt-1 text-xs text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200" data-do="fold:${foldName(row)}" aria-expanded="${String(isOn(row, values))}">${chevron}${row.label}</button>`;
      if (FORM_FIELDS[row.type]) return html`<div class="flex w-full flex-col">${label}${FORM_FIELDS[row.type](row, value, data, values)}${told}</div>`;
      return html`<div><div class="flex w-full items-center justify-between gap-2">${label}${row.type === 'switch' ? T.toggle(value, row.label, data) : row.type === 'cycle' ? html`<button type="button" class="text-xs text-base-700 dark:text-base-300" data-do="cycle" ${data}>${value}</button>` : plainSelect(optionsOf(row), value, data)}</div>${told}</div>`;
    }
    function pageRows(page) {
      if (page === 'a:Models' && S.editing) return modelEditor();
      const values = valuesOf(page), groups = new Map();
      visible(ROWS[page], values).forEach((row) => groups.set(row.section, [...(groups.get(row.section) || []), row]));
      return html`<div class="text-sm">${[...groups].map(([title, rows], i) => html`<section class="w-full ${i ? 'mt-8' : ''}">${title && html`<h3 class="mb-3 text-[0.8125rem] font-[450] text-base-900 dark:text-base-100">${title}</h3>`}<div class="flex flex-col gap-2">${rows.map((row) => rowHtml(row, values))}</div></section>`)}</div>`;
    }

    // ── Special rows ──

    const mode = () => (root.classList.contains('light') ? 'light' : 'dark');
    const PAGE_COLORS = { light: { bg: '#ffffff', fg: '#000000' }, dark: { bg: '#121212', fg: '#ffffff' } };
    const isSystem = () => mode() === (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    const leaveSystem = () => { if (!isSystem()) S.system = false; };
    leaveSystem();
    window.addEventListener('tdp-mode', leaveSystem);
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
        name: (v) => v.Name || hostOf(v.URL), told: (v) => [hostOf(v.URL), v['All events'] === false ? (v.Patterns || []).join(', ') || 'No events' : 'All events', v['Send events for'] === 'Specific users or groups' ? (v['Users or groups'] || []).join(', ') || 'Specific users or groups' : v['Send events for'] || 'All users and system events'],
        rows: `Name ~ " ? Identity audit
URL ~ url ? https://example.com/events
Send events for ~ [All users and system events | System events only | Specific users or groups]
|All users and system events| ~ note ~ Receives matching events across the instance, including system/config events and events associated with any user.
|System events only| ~ note ~ Receives matching events that are not associated with a user.
|Specific users or groups| ~ note ~ Receives matching user-associated events only when the actor, user subject, or user data matches these users or current group members. System/config events are not sent.
|Specific users or groups|Users or groups ~ picks [$who]
All events ~ +
<Patterns ~ tags ? Search or add pattern ~ Event names may change as Open WebUI evolves. Use broad patterns like user.* for integrations that should continue across new related events.
<Events ~ picks [auth.logged_in | auth.signed_up | chat.response_completed | chat.response_failed | config.updated | user.created | user.deleted]` },
      connections: { menu: { 'OpenAI-Compatible (Chat Completions)': {}, 'OpenAI-Compatible (Responses)': { 'API Type': 'Responses' }, Ollama: { type: 'Ollama' } }, add: 'Add Connection', edit: 'Edit Connection', need: ['URL'], saved: 'OpenAI API settings updated', deleted: 'OpenAI API settings updated',
        name: (v) => v.URL, pills: (v) => (v.type === 'Ollama' ? ['Ollama'] : ['OpenAI-Compatible', v['API Type'] || 'Chat Completions']), sure: 'Are you sure you want to delete this connection? This action cannot be undone.',
        scope: (v) => (v.type === 'Ollama' ? 'form:ollama' : 'form:connections'),
        rows: `Connection Type ~ (External / Local)
URL ~ url ? API Base URL
Auth ~ auth [None | *Bearer | Session | OAuth | Entra ID | AWS SigV4]
API Type ~ [Chat Completions | Responses]
Advanced ~ fold
>Provider ~ [Default | Azure OpenAI | llama.cpp | LM Studio | LiteLLM | vLLM | OpenRouter]
>|Azure OpenAI|API Version ~ " ? API Version
>Prefix ID ~ " ? Prefix ID ~ (tip) Prefix ID is used to avoid conflicts with other connections by adding a prefix to the model IDs - leave empty to disable
>Passthrough params ~ " ? thinking, output_config ~ (tip) Comma-separated top-level request parameters this upstream may receive without translation. Use * to allow all captured passthrough params.
>Forward cookies ~ - ~ Forward cookies from your Open WebUI request to this server.
>Headers ~ = ? Enter additional headers in JSON format
>Model IDs ~ tags ? Leave empty to include all models or select specific models
>Tags ~ tags ? Add a tag...` },
      connectors: { title: 'Connectors', none: 'No connectors configured.', about: 'Connect MCP or OpenAPI servers that give models tools.', access: true, sure: 'Are you sure you want to delete this connection? This action cannot be undone.', menu: { MCP: { Type: 'MCP' }, OpenAPI: {} }, add: 'Add Connection', edit: 'Edit Connection', need: ['Name', 'URL'], saved: 'Connections saved successfully', deleted: 'Connections saved successfully',
        name: (v) => v.Name, pills: (v) => [v.Type || 'OpenAPI'],
        rows: `Type ~ (OpenAPI / MCP)
Name ~ " ? Enter name
|OpenAPI|ID (optional) ~ " ? auto
|MCP|Connection ID ~ " ? auto
Description ~ " ? Enter description
URL ~ url ? API Base URL
|OpenAPI|Auth ~ auth [None | *Bearer | Session | OAuth]
|MCP|Auth ~ auth [None | *Bearer | Session | OAuth | OAuth 2.1 | OAuth 2.1 (Static) | OAuth 2.1 (CIMD)]
|OAuth 2.1 (Static)|OAuth Server URL ~ " ? OAuth Server URL
Advanced ~ fold
>|OpenAPI|Forward cookies ~ - ~ Forward cookies from your Open WebUI request to this server.
>|OpenAPI|OpenAPI Spec ~ [URL | JSON]
>|URL|openapi.json URL or Path ~ "openapi.json ? openapi.json URL or Path
>|JSON|JSON Spec ~ = ? JSON Spec
>|OAuth 2.1,OAuth 2.1 (Static),OAuth 2.1 (CIMD)|OAuth Scopes ~ " ? Use discovered scopes
>|OAuth 2.1,OAuth 2.1 (Static),OAuth 2.1 (CIMD)|OAuth Resource Parameter ~ [Automatic | Include | Omit]
>Headers ~ = ? Enter additional headers in JSON format
>Function Name Filter List ~ " ? Enter function name filter list (e.g. func1, !func2)` },
      machines: { access: true, about: 'Machines run Open Terminal. Admins and users granted access can browse files and use terminal tools on them.', title: 'Open Terminal', none: 'No machines configured.', add: 'Add Machine', edit: 'Edit Machine', need: ['URL'], saved: 'Machines saved', deleted: 'Machines saved', name: (v) => v.Name || v.URL, pills: () => ['Remote'],
        rows: `Name ~ " ? My Machine
ID ~ " ? auto
URL ~ url ? https://machine.example.com or ssh://user@host
Auth ~ auth [*Bearer | None | Session | OAuth]
Advanced ~ fold
>Chat Uploads ~ [Default | Filesystem] ~ Files attached in chat are stored in Open WebUI. || Files attached in chat are saved to the machine's working folder.
>Working Directory Context ~ + ~ Include the current directory in tool instructions.
>Open WebUI Access ~ - ~ Commands and coding agents on the machine cannot reach Open WebUI. || Commands and coding agents on the machine can use Open WebUI as you.
>>Content Extraction ~ - ~ Read documents with the Content Extraction Engine from Documents settings.
>User Shell Tools ~ [Automatic | Always Include] ~ Include tools only while your shell is connected. || Keep tools listed even while your shell is closed.
>Forward cookies ~ - ~ Forward cookies from your Open WebUI request to this server.
>OpenAPI Spec ~ "/openapi.json ? openapi.json URL or Path` },
      images: { title: 'Manage Image Connections', access: true, none: '', add: 'Add Connection', edit: 'Edit Connection', need: ['URL'], sure: 'Are you sure you want to delete this connection? This action cannot be undone.', saved: 'Settings saved successfully!', deleted: 'Settings saved successfully!', name: (v) => v.Name || v.URL, pills: (v) => [v['Connection Type'] || 'OpenAI compatible'], told: (v) => v['Model IDs'] || [],
        rows: `Connection Type ~ [OpenAI compatible | Gemini | ComfyUI | AUTOMATIC1111]
|!AUTOMATIC1111|Capabilities ~ picks [*Generate | *Edit]
Name ~ " ? Enter name
URL ~ url ? API Base URL
Auth ~ auth [None | *Bearer | Session | OAuth | Entra ID]
Model IDs ~ tags ? Add a model ID
|OpenAI compatible| ~ note ~ Leave empty to include all image models of the endpoint, or gpt-image-2 if it does not mark which models make images
|Gemini| ~ note ~ Leave empty to use imagen-3.0-generate-002
|ComfyUI| ~ note ~ Leave empty to use the model set in the workflow
|AUTOMATIC1111| ~ note ~ Leave empty to use the checkpoint loaded in AUTOMATIC1111
|ComfyUI|Generation Workflow ~ = ~ Upload a workflow.json file exported as API format from ComfyUI.
|ComfyUI|Edit Workflow ~ = ~ Leave empty if this server does not edit images.
Advanced ~ fold
>Image Size ~ " ? Enter Image Size (e.g. 512x512)
>|!AUTOMATIC1111|Edit Image Size ~ " ? Enter Image Size (e.g. 512x512)
>|ComfyUI,AUTOMATIC1111|Steps ~ " ? Enter Number of Steps (e.g. 50)
>|OpenAI compatible|API Version ~ " ? API Version
>|Gemini|Endpoint Method ~ [predict | generateContent]
>|OpenAI compatible|Headers ~ = ? Enter additional headers in JSON format
>|OpenAI compatible,AUTOMATIC1111|Additional Parameters ~ = ? Enter additional parameters in JSON format` },
      variables: { title: 'User Variables', about: 'Use these in model system prompts as {{user.variables.key_name}}.', none: 'No user variables configured.', add: 'Add User Variable', edit: 'Edit User Variable', need: ['Key'], saved: '', deleted: '', name: (v) => v.Key, told: (v) => [v.Value || 'Empty'],
        rows: `Key ~ " ? key_name
Value ~ =` },
      targets: { title: 'Notification Targets', none: 'No notification targets configured.', add: 'Add Notification Target', edit: 'Edit', need: ['Webhook'], saved: 'Notification target saved', deleted: 'Notification target removed', sure: 'Are you sure you want to remove this notification target?', name: (v) => v['Target ID for notify'] || 'webhook', pills: () => ['Webhook'], told: (v) => [hostOf(v.Webhook), (v['Automatic Events'] || []).join(', ') || 'No chat alerts'],
        rows: `Target ID for notify ~ " ? Target ID
Webhook ~ " ? https://hooks.slack.com/services/...
Automatic Events ~ picks [Chat finished | Chat failed]
>Automatic Delivery ~ [Only when away | Always]
 ~ note ~ The notify tool always sends to an enabled target, regardless of automatic event settings.` },
      sources: { title: 'External Knowledge Sources', badge: true, none: 'No external knowledge sources configured.', add: 'Add Knowledge Connection', edit: 'Edit Knowledge Connection', need: ['Name', 'Endpoint'], saved: 'Connections saved successfully', deleted: 'Connections saved successfully', name: (v) => v.Name, pills: (v) => [v.Provider || 'OpenAI-compatible'],
        rows: `Name ~ " ? Research Knowledge
Provider ~ [OpenAI-compatible | Qdrant | Milvus | pgvector]
Description ~ "
Endpoint ~ url ? http://litellm:4000/v1
Timeout ~ #30
|!pgvector|API Key / Token ~ '
|Milvus|Database ~ " ? Default
|OpenAI-compatible|List stores as knowledge bases ~ +
|OpenAI-compatible|Vector Stores ~ tags ? Add a vector store ID
|!OpenAI-compatible|Collection ~ " ? research-docs
|pgvector|Table ~ " ? document_chunk
|pgvector|Collection Field ~ " ? collection_name
|!OpenAI-compatible|Content Field ~ " ? payload.text
|!OpenAI-compatible|Vector Field ~ " ? vector
|!OpenAI-compatible|Metadata Field ~ " ? payload.metadata
|!OpenAI-compatible|Document ID Field ~ " ? id
|!OpenAI-compatible| ~ note ~ External vectors must be generated with the same embedding model configured in Open WebUI.
Advanced ~ fold
>Rerank results ~ - ~ (tip) Rescore results with the reranking model from Documents settings and drop those below the relevance threshold.` },
      routers: { title: 'Router Models', about: 'Send each request to a model based on routes you set.', none: 'No router models yet. Click the plus button to add one.', add: 'Add Router Model', edit: 'Edit Router Model', need: ['Model Name'], saved: 'Models configuration saved successfully', deleted: 'Models configuration saved successfully', name: (v) => v['Model Name'], told: (v) => [(v.defaults || []).map((it) => it.model).join(', ')], access: true, body: routerForm, sure: 'Are you sure you want to delete this model?', rows: 'Model Name ~ "' },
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
    LISTS.videos = { ...LISTS.images, title: 'Manage Video Connections', rows: `Connection Type ~ [OpenAI compatible | ComfyUI]
Name ~ " ? Enter name
URL ~ url ? API Base URL
Auth ~ auth [None | *Bearer | Session | OAuth | Entra ID]
Model IDs ~ tags ? Add a model ID
|ComfyUI|Video Workflow ~ = ~ Upload a workflow.json file exported as API format from ComfyUI. It must save its result with a Save Video node.
Advanced ~ fold
>Video Size ~ " ? Enter Video Size (e.g. 1280x720)
>Video Length ~ " ? Enter Video Length in seconds (e.g. 8)
>|ComfyUI|Frame Rate ~ " ? Leave empty to use the workflow's frame rate
>|OpenAI compatible|Provider ~ [Default | OpenRouter]
>Headers ~ = ? Enter additional headers in JSON format
>Additional Parameters ~ = ? Enter additional parameters in JSON format` };
    LISTS.ollama = { rows: LISTS.connections.rows.split('\n').filter((line) => !/^>?(API Type|>|Provider|\||Passthrough|Forward)/.test(line)).join('\n').replace(/auth \[.*\]/, 'auth [None | *Bearer]') };
    Object.entries(LISTS).forEach(([name, list]) => { ROWS['form:' + name] = parse('form:' + name, list.rows).map((row) => ({ ...row, key: row.label })); });
    ROWS['form:size'] = parse('form:size', 'Width ~ # ? Width\nHeight ~ # ? Height').map((row) => ({ ...row, key: row.label }));

    const valuesOf = (scope) => (scope.startsWith('form:') ? S.dialog.draft : (S.values[scope] ||= {}));
    const missing = (d) => (LISTS[d.list]?.need || []).some((key) => !(d.draft[key] || '').trim());
    DIALOGS.form = (d) => {
      const list = LISTS[d.list], scope = list?.scope?.(d.draft) || 'form:' + d.list;
      return frame('w-[30rem] rounded-3xl', list ? d.at === null ? list.add : list.edit : 'Manage', html`<div class="flex flex-col w-full px-4 pb-4 pt-0.5 dark:text-base-200"><div class="flex flex-col gap-2" data-scope="${scope}">${list?.body ? list.body(d.draft) : visible(ROWS[scope], d.draft).map((row) => formRow(row, d.draft))}</div><div class="flex justify-between items-center pt-4"><div>${list && d.at !== null && button('remove', 'Delete')}</div>${button('keep', d.list === 'variables' ? 'Done' : 'Save', MAIN, missing(d) && 'disabled')}</div></div>`, list?.access && T.accessButton());
    };
    function openForm(list, at, draft) { open({ type: 'form', list, at, on: at === null || S.lists[list][at].on, draft: draft || (at === null ? {} : copyOf({ access: S.lists[list][at].access, ...S.lists[list][at].v })) }); }
    function itemRow(name, it, i) {
      const list = LISTS[name], told = list.told?.(it.v).join(' - ');
      return html`<div class="group/setting-row flex w-full gap-2 items-center text-xs">${name === 'connections' && html`<img src="${window.__tdpChat.logo}" alt="" class="size-5 shrink-0 rounded-md object-cover">`}<div class="min-w-0 flex-1 flex flex-wrap items-center gap-1.5 ${it.on ? '' : 'opacity-50'}"><button type="button" class="min-w-0 max-w-full truncate text-start text-base-800 dark:text-base-200" data-do="edit:${name}:${i}">${list.name(it.v)}</button>${list.pills?.(it.v).map((text) => html`<span class="${PILL}">${text}</span>`)}${told && html`<span class="min-w-0 truncate text-base-500">- ${told}</span>`}</div>${iconButton(`edit:${name}:${i}`, 'Configure', 'settings')}${T.toggle(it.on, it.on ? 'Enabled' : 'Disabled', html`data-do="onOff:${name}:${i}"`)}</div>`;
    }
    function listBlock(name) {
      const list = LISTS[name], items = S.lists[name];
      return html`<div><div class="mb-2 flex w-full items-start justify-between gap-4"><div class="min-w-0"><div class="${NAME}">${list.title}${list.badge && html` ${badge}`}</div>${list.about && html`<div class="mt-1.5 ${NOTE}">${list.about}</div>`}</div>${iconButton('add:' + name, list.add, 'plus', PLUS)}</div><div class="flex flex-col gap-1">${items.map((it, i) => itemRow(name, it, i))}</div>${!items.length && html`<div class="${NOTE}">${list.none}</div>`}</div>`;
    }

    // Rows one adds, removes and moves in a dialog: `patterns:0:text` is the text of the first pattern
    const listOf = (name) => (name === 'suggestions' ? S.suggestions : name === 'prompts' ? S.editing.draft.prompts : S.dialog.draft[name] ||= []);
    const itemOf = (path) => { const [name, i, key] = path.split(':'); return { name, i: Number(i), key, list: listOf(name) }; };
    const inner = (name, label, about, says, body) => {
      const isOpen = S.folds.includes(name);
      return html`<div><button type="button" class="flex w-full items-center justify-between gap-3 rounded-md py-1.5 text-start text-xs font-normal text-base-600 dark:text-base-400" data-do="fold:${name}" aria-expanded="${String(isOpen)}"><span class="underline decoration-dotted decoration-base-400/70 underline-offset-4 dark:decoration-base-500" data-tip="${about}">${label}</span><span class="flex min-w-0 items-center gap-2"><span class="truncate text-base-900 dark:text-base-100">${says}</span>${chevron}</span></button>${isOpen && html`<div class="pb-2 ps-3 pt-1">${body()}</div>`}</div>`;
    };
    // T.route('Auto', question, isKnown, not): who a router model sends a question to, as utils/router_models.py does it:
    // patterns, then conditions, then the defaults. What it says is in contents/routers/. No model scores the conditions
    // here, so one fits if an answer of its model is made for the question. `not` is who shouldn't answer again.
    // Patterns look at the question alone, or a chat that said "contrast" once would never leave the Color Coach
    T.route = (name, q, isKnown, not) => {
      const it = S.lists.routers.find((one) => one.on && one.v['Model Name'] === name);
      if (!it) return null;
      const { patterns = [], conditions = [], defaults = [], Strategy } = it.v, own = (T.contents.routers.find((one) => one.name === name) || { answers: [] }).answers;
      const fits = (one) => one.asked === q || Boolean(one.words) && new RegExp(`\\b(${one.words})(?!\\w)`, 'i').test(q);
      const matches = ({ text }) => { try { return Boolean(text) && new RegExp(text, 'i').test(q); } catch (e) { return false; } };  // one that is no pattern yet
      const rule = patterns.find(matches) || conditions.find((one) => own.some((said) => said.model === one.model && fits(said)) || isKnown && /Theme Designer Pro/.test(one.text));
      const random = !rule && Strategy === 'Random' && defaults.length > 1, pool = random && defaults.some((one) => one.model !== not) ? defaults.filter((one) => one.model !== not) : defaults;
      const model = (rule || pool[random ? Math.floor(Math.random() * pool.length) : 0] || {}).model;
      if (!model) return null;
      const mine = own.filter((one) => one.model === model), said = mine.find((one) => one.asked === q) || !isKnown && (mine.find(fits) || mine.find((one) => !one.asked && !one.words));
      return { model, random, ...(said && { text: said.text, next: said.next }) };
    };
    function routerForm(v) {
      const names = T.models().filter((it) => !it.router).map((it) => it.name), field = (key, hint, more = '') => html`<input type="text" class="${BARE} ${more}" placeholder="${hint}" aria-label="${hint}" data-key="${key}" value="${v[key] || ''}">`;
      const small = (act, label, name, off) => html`<button type="button" class="shrink-0 rounded p-0.5 text-base-400 transition hover:text-base-700 disabled:opacity-30 dark:hover:text-base-200" aria-label="${label}" data-do="${act}" ${off && 'disabled'}>${icon(name, 'size-3')}</button>`;
      const routes = (name, hint, add, moves) => html`<div class="flex flex-col gap-1.5">${listOf(name).map((it, i, all) => html`<div class="flex items-center gap-1.5">${plainSelect(['Select a model', ...names], it.model || 'Select a model', html`aria-label="Select a model" data-item="${name}:${i}:model"`, `text-xs ${hint ? 'w-32 shrink-0' : 'min-w-0 flex-1'}`)}${hint && html`<input type="text" class="min-w-0 flex-1 bg-transparent text-xs outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="${hint}" aria-label="${hint}" data-item="${name}:${i}:text" value="${it.text}">`}${moves && small(`moveItem:${name}:${i}:-1`, 'Move up', 'up', !i)}${moves && small(`moveItem:${name}:${i}:1`, 'Move down', 'down', i === all.length - 1)}${small(`dropItem:${name}:${i}`, 'Remove', 'minus')}</div>`)}<button type="button" class="flex w-fit items-center gap-1 text-xs text-base-500 transition hover:text-base-700 dark:hover:text-base-200" data-do="addItem:${name}">${icon('plus', 'size-3')}${add}</button></div>`;
      const count = (name) => (listOf(name).length ? String(listOf(name).length) : 'None'), defaults = listOf('defaults');
      return html`${field('Model Name', 'Model Name', 'text-base')}${field('Model ID', 'Model ID', 'text-xs!')}<div class="${GRAY}">Description</div>${field('Description', 'Enter description')}<hr class="my-1 border-base-100/60 dark:border-base-850/60"><div class="${GRAY}">Rules</div>
${inner('router:Patterns', 'Patterns', 'Regular expressions checked first, against the conversation. The first match wins, with no Decisions API call.', count('patterns'), () => routes('patterns', 'Regular expression', 'Add pattern', true))}
${inner('router:Conditions', 'Conditions', 'Plain-language conditions, all scored in one call. The most likely one wins if it reaches the threshold.', count('conditions'), () => routes('conditions', 'e.g. the conversation includes personal or medical details', 'Add condition'))}
${inner('router:Default', 'Default', 'Used when no pattern or condition matches. First always picks the top model; Random picks one at random and hides it until rated.', defaults.map((it) => it.model).filter(Boolean).join(', ') || 'None', () => html`${defaults.length > 1 && html`<div class="mb-1.5 flex items-center justify-between ${GRAY}"><span>Strategy</span>${plainSelect(['First', 'Random'], v.Strategy || 'First', html`aria-label="Strategy" data-key="Strategy"`)}</div>`}${routes('defaults', '', 'Add model', true)}${!defaults.length && html`<p class="pt-1 ${GRAY}">Add a default model, or requests that match nothing will fail.</p>`}`)}
${listOf('conditions').length > 0 && inner('router:Scoring', 'Condition Scoring', 'Scores conditions. Called at most once per request, and skipped when a pattern matches.', v.Engine === 'Structured Outputs' ? v['Scoring model'] || '' : v.Model || 'gpt-6-luna', () => html`<div class="flex flex-col gap-1.5">${plainSelect(['Decisions API', 'Structured Outputs'], v.Engine || 'Decisions API', html`aria-label="Engine" data-key="Engine"`)}${v.Engine === 'Structured Outputs' ? plainSelect(['Select a model', ...names], v['Scoring model'] || '', html`aria-label="Select a model" data-key="Scoring model"`) : html`${field('API Base URL', 'https://api.openai.com/v1')}${secret('API Key', 'API Key', v)}${field('Model', 'gpt-6-luna')}`}<input type="number" min="0" max="1" step="0.05" class="${BARE}" aria-label="Threshold" data-key="Threshold" value="${v.Threshold ?? 0.5}">${field('Prompt', PROMPT)}</div>`)}
<p class="${GRAY}">People also need access to the models this router model uses.</p>`;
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
    const allModels = () => [...T.baseModels.map(({ id, name, about, hidden }) => ({ id, name, about, connected: true, on: true, open: true, hidden, ...valuesOf('models')[id] })), ...workspace.models,
      ...S.lists.routers.map((it) => ({ id: it.v['Model ID'] || it.v['Model Name'], name: it.v['Model Name'], about: it.v.Description, on: it.on, hidden: it.hidden, access: it.v.access ||= { open: false, people: {} }, router: it }))];
    const isPublic = (it) => (it.connected ? it.open : it.access.open) === true;
    let chosenOnes = [], lastPick = '';
    const orderNow = () => S.sorting || S.order;
    const placed = (list, order) => list.map((it, i) => [order.includes(it.id) ? order.indexOf(it.id) : order.length + i, it]).sort((a, b) => a[0] - b[0]).map(([, it]) => it);
    // Every filter is a line of `label: choices`, each choice with what it lets through
    const MODEL_FILTERS = {
      Source: { 'Base Models': (it) => it.connected, 'Workspace Models': (it) => !it.connected && !it.router, 'Router Models': (it) => !!it.router },
      Status: { Enabled: (it) => it.on, Disabled: (it) => !it.on },
      Visibility: { Visible: (it) => !it.hidden, Hidden: (it) => !!it.hidden },
      Access: { Public: isPublic, Private: (it) => !isPublic(it) },
      Default: { Selected: (it) => S.selected.includes(it.id), Pinned: (it) => S.pinned.includes(it.id) },
    };
    const tagFilter = () => Object.fromEntries([...new Set(allModels().flatMap((it) => it.tags || []))].sort().map((tag) => [tag, (it) => (it.tags || []).includes(tag)]));
    const modelFilters = () => { const tags = tagFilter(); return Object.keys(tags).length ? { ...MODEL_FILTERS, Tags: tags } : MODEL_FILTERS; };
    const passesAll = (it, all, chosen) => Object.entries(chosen).every(([name, value]) => !all[name]?.[value] || all[name][value](it));
    const modelsNow = () => placed(allModels(), orderNow()).filter((it) => (typed(it.name) || typed(it.id)) && passesAll(it, modelFilters(), S.filters));
    const WIRE_FILTERS = { Type: { 'OpenAI-Compatible': (it) => it.v.type !== 'Ollama', Ollama: (it) => it.v.type === 'Ollama' }, Status: { Enabled: (it) => it.on, Disabled: (it) => !it.on } };
    const wiresNow = () => S.lists.connections.map((it, i) => [it, i]).filter(([it]) => typed(it.v.URL) && passesAll(it, WIRE_FILTERS, S.wires))
      .sort(([a], [b]) => (S.wires.Sort === 'URL' ? a.v.URL.localeCompare(b.v.URL) : S.wires.Sort === 'Type' ? (a.v.type || '').localeCompare(b.v.type || '') : 0));
    const filterButton = (act, chosen) => iconButton(act, 'Filter', 'filter', ROUND + (Object.keys(chosen).length ? ' text-base-900! dark:text-base-0!' : ''));
    function filterMenu(hit, all, chosen) {
      T.menu(hit, () => [...Object.entries(all).map(([name, choices]) => ({ label: name, hint: chosen[name], sub: Object.keys(choices).map((value) => ({ label: value, on: chosen[name] === value, run() { if (chosen[name] === value) delete chosen[name]; else chosen[name] = value; repaint(); return true; } })) })),
        ...(Object.keys(chosen).length ? ['-', { label: 'Clear filters', icon: 'xmark', run() { Object.keys(chosen).forEach((name) => delete chosen[name]); repaint(); } }] : [])]);
    }
    const WITH_PICKED = { Enable: ['check-circle', { on: true }], Disable: ['minus', { on: false }], Show: ['eye', { hidden: false }], Hide: ['eye-off', { hidden: true }], 'Make Public': ['globe', { open: true }], 'Make Private': ['lock', { open: false }], Export: ['download'], 'Clear selection': ['xmark'] };
    const smallField = 'min-w-0 w-full bg-transparent text-[0.8125rem] font-normal leading-5 text-base-900 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500';
    // models/PromptSuggestions.svelte, for the defaults and for a model
    function promptList(name) {
      const list = listOf(name);
      return html`<div>${list.map((p, i) => html`<div class="rounded-xl px-2 py-1.5 focus-within:bg-base-50 dark:focus-within:bg-base-850"><div class="flex items-start gap-2"><textarea rows="1" class="${smallField} min-h-5 flex-1 resize-none [field-sizing:content]" placeholder="Write a prompt…" aria-label="Prompt" data-item="${name}:${i}:text">${p.text}</textarea><button type="button" class="flex size-5 shrink-0 items-center justify-center text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-label="Remove prompt suggestion" data-do="dropItem:${name}:${i}">${icon('xmark', 'size-3')}</button></div>
<details class="group/prompt mt-0.5"><summary class="flex w-fit max-w-full cursor-pointer list-none items-center gap-1 text-xs text-base-500 dark:text-base-400 [&::-webkit-details-marker]:hidden">${icon('right', 'size-3 shrink-0 transition-transform group-open/prompt:rotate-90')}<span class="shrink-0">Display text</span><span class="truncate text-base-600 dark:text-base-300">${[p.title, p.subtitle].filter(Boolean).join(' · ')}</span></summary><div class="grid gap-2 py-1.5 sm:grid-cols-2">${[['title', 'Title', 'e.g. Tell me a fun fact'], ['subtitle', 'Subtitle', 'e.g. about the Roman Empire']].map(([key, label, hint]) => html`<label class="flex min-w-0 flex-col gap-0.5 text-xs text-base-500 dark:text-base-400"><span>${label}</span><input class="${smallField}" placeholder="${hint}" data-item="${name}:${i}:${key}" value="${p[key]}"></label>`)}</div></details></div>`)}${!list.length && html`<p class="px-2 py-1 ${NOTE}">No suggestion prompts</p>`}
<div class="flex items-center justify-between gap-3 pt-1 text-xs text-base-500 dark:text-base-400"><button type="button" class="flex items-center gap-1.5 px-2 py-1 hover:text-base-700 dark:hover:text-base-300" data-do="addItem:${name}">${icon('plus', 'size-3')}Add prompt</button>${name === 'suggestions' ? list.length > 0 && button('resetPrompts', 'Reset to Defaults') : button('ownPrompts:', 'Use default')}</div></div>`;
    }
    // The model editor as Settings shows it (workspace/Models/ModelEditor.svelte)
    function modelEditor() {
      const d = S.editing.draft, line = 'grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] items-start gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]', name = 'text-xs text-base-600 dark:text-base-400';
      const field = (key, hint, cls) => html`<input class="w-full min-w-0 bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 ${cls}" placeholder="${hint}" aria-label="${hint}" data-draft="${key}" value="${d[key] || ''}">`;
      const area = (key, hint, rows) => html`<textarea rows="${rows}" class="${smallField} resize-none [field-sizing:content]" placeholder="${hint}" aria-label="${hint}" data-draft="${key}">${d[key] || ''}</textarea>`;
      return html`<div class="text-sm" data-model-editor="${d.id}"><div class="mb-2 flex items-center justify-between"><button type="button" class="flex items-center gap-1 ${LINK}" data-do="closeModel">${icon('left', 'size-3')}Back</button>${T.accessButton()}</div>
<div class="flex items-center gap-3.5 pb-3"><img src="${window.__tdpChat.logo}" alt="" class="size-12 shrink-0 rounded-xl object-cover ring-1 ring-base-200/70 dark:ring-base-0/10"><div class="min-w-0 flex-1">${field('name', 'Model Name', 'text-base leading-tight text-base-900 dark:text-base-0')}<div class="py-0.5 text-xs text-base-500">${d.id}</div></div></div>
<div class="flex flex-col gap-2"><div class="${line}"><span class="${name}">Description</span>${area('about', 'Add a short description about what this model does', 1)}</div>${!d.connected && html`<div class="${line}"><span class="${name}">Base Model (From)</span>${plainSelect(T.baseModels.map((it) => it.name), d.base, html`aria-label="Base Model (From)" data-draft="base"`)}</div>`}<div class="${line}"><span class="${name}">Tags</span>${wordsIn('*tags', d.tags || [], 'Add a tag...')}</div>
<div class="mt-3"><div class="${name}">System Prompt</div>${area('system', 'Write your model system prompt content here', 2)}</div>
${inner('me:Params', 'Advanced Params', 'Override generation settings such as temperature, token limits, and sampling. Unmodified settings use the provider defaults.', Object.keys(d.params ||= {}).length ? Object.keys(d.params).length + ' modified' : 'Default', () => html`<div data-params-of="model">${T.params(d.params, 'grid')}</div>`)}
${inner('me:Prompts', 'Prompts', 'Set the starter suggestions people see when opening a new chat with this model.', d.prompts ? 'Custom · ' + d.prompts.length : 'Default', () => (d.prompts ? promptList('prompts') : html`<div class="flex items-center justify-between gap-3 px-1 py-1 ${NOTE}"><span>Using default prompt suggestions</span>${button('ownPrompts:1', 'Customize')}</div>`))}
${inner('me:Features', 'Features', 'Choose which features are available for this model, and which start enabled in new chats.', html`${featuresOf(d).length} of ${VISIBLE.Features.split(', ').length}`, () => html`<div class="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">${VISIBLE.Features.split(', ').map((one) => html`<div class="flex min-h-8 items-center justify-between gap-3 px-1 text-xs text-base-900 dark:text-base-100"><span>${one}</span>${T.toggle(featuresOf(d).includes(one), one, html`data-do="modelFeature:${one}"`)}</div>`)}</div>`)}</div>
<div class="mt-4 flex justify-end">${button('saveModel', 'Save & Update', MAIN)}</div></div>`;
    }
    const featuresOf = (d) => d.features || VISIBLE.Features.split(', ');
    // ── Settings > Usage (Settings/Usage.svelte, UsageHeatmap.svelte) ──
    // A year and a bit of use, the same on every visit. It is what a person's year looks like: slow at first, then a
    // habit. Little on weekends, weeks with much to do and quiet ones, a week off, and hardly anything at Christmas
    const luck = (n, of) => { let x = Math.imul(n ^ (of * 0x9e3779b1), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
    const SHADES = {
      cyan: ['bg-cyan-100 dark:bg-cyan-900/40', 'bg-cyan-300 dark:bg-cyan-700/60', 'bg-cyan-500 dark:bg-cyan-600/80', 'bg-cyan-700 dark:bg-cyan-500'],
      purple: ['bg-purple-100 dark:bg-purple-900/40', 'bg-purple-300 dark:bg-purple-700/60', 'bg-purple-500 dark:bg-purple-600/80', 'bg-purple-700 dark:bg-purple-500'],
      blue: ['bg-blue-100 dark:bg-blue-900/40', 'bg-blue-300 dark:bg-blue-700/60', 'bg-blue-500 dark:bg-blue-600/80', 'bg-blue-700 dark:bg-blue-500'],
      gray: ['bg-base-200 dark:bg-base-850', 'bg-base-500 dark:bg-base-700', 'bg-base-700 dark:bg-base-500', 'bg-base-850 dark:bg-base-200'],
    };
    // Its color comes from the first letter of a model's id, as there. `from`: how many days ago it was new here
    const USED = [['Preview Model', 'cyan', 402, 6], ['Color Coach', 'purple', 268, 4], ['Theme Maker', 'blue', 156, 3], ['Reasoning Model', 'gray', 330, 1.4]].map(([name, shade, from, weight]) => ({ name, shade, from, weight }));
    const usageDays = () => {
      const today = new Date(new Date().setHours(12, 0, 0, 0)), count = 730;
      return Array.from({ length: count }, (_, i) => {
        const ago = count - 1 - i, date = new Date(today);
        date.setDate(date.getDate() - ago);
        const n = Math.round(date.getTime() / 864e5), week = Math.floor((n + 3) / 7), day = date.getDay(), month = date.getMonth(), d = date.getDate();
        const out = { date, messages: 0, chats: 0, tokens: 0, models: {} };
        if (ago > 401) return out;
        // How much there is to do goes up and down over weeks, not from one day to the next
        const slow = (at, of) => { const k = Math.floor(at), x = at - k, e = x * x * (3 - 2 * x); return luck(k, of) * (1 - e) + luck(k + 1, of) * e; };
        const busy = 0.45 + 1.1 * slow((n + 3) / 17, 1), habit = Math.min(1, 0.3 + (401 - ago) / 110), weekend = day === 0 || day === 6;
        const holiday = T.workload(date) < 0.1, away = month === 7 && d - (day + 6) % 7 >= 8 && d - (day + 6) % 7 <= 14, ill = luck(week, 2) > 0.93 && day >= 2 && day <= 4;
        const comes = holiday || away ? 0 : ill ? 0.1 : weekend ? 0.1 + 0.16 * busy : [0, 0.93, 0.97, 0.96, 0.94, 0.82][day] * Math.min(1, 0.74 + 0.26 * busy) * (0.72 + 0.28 * habit);
        if (ago && luck(n, 3) >= comes) return out;
        // Most days are small and a few are large
        const size = (weekend ? 2.2 : [0, 6, 7.4, 7, 6, 4.4][day]) * busy * habit * (0.4 + 1.9 * luck(n, 4) ** 1.7), asked = Math.max(1, Math.round(ago ? size : Math.min(size, 5)));
        const here = USED.filter((m) => ago <= m.from).map((m, k) => ({ ...m, pull: m.weight * (0.25 + slow((n + k * 5) / 9, 10 + k) ** 2 * 3) })), all = here.reduce((sum, m) => sum + m.pull, 0);
        for (let q = 0; q < asked; q++) {
          let at = luck(n * 64 + q, 5) * all;
          const m = here.find((x) => (at -= x.pull) < 0) || here[0], again = luck(n * 64 + q, 6) > 0.94 ? 2 : 1; // an answer that was made anew
          out.models[m.name] = (out.models[m.name] || 0) + again;
          out.messages += 1 + again;
          out.tokens += again * Math.round(500 + 2600 * luck(n * 64 + q, 7) ** 2);
        }
        out.chats = Math.max(1, Math.round(asked / (2.4 + 2 * luck(n, 8))));
        return out;
      });
    };
    let usageOf = '', usageNow;
    // Every number of the page is counted from those days
    function usageData() {
      const today = new Date().toDateString();
      if (usageOf === today) return usageNow;
      usageOf = today;
      const days = usageDays(), sum = (key) => days.reduce((all, d) => all + d[key], 0), active = days.filter((d) => d.messages);
      const answers = {};
      active.forEach((d) => Object.entries(d.models).forEach(([name, n]) => { answers[name] = (answers[name] || 0) + n; }));
      const models = Object.entries(answers).sort((a, b) => b[1] - a[1]), assistant = models.reduce((all, [, n]) => all + n, 0), messages = sum('messages'), tokens = sum('tokens');
      let run = 0, longest = 0;
      days.forEach((d) => { run = d.messages ? run + 1 : 0; longest = Math.max(longest, run); });
      // A chat that went on the next day is still one
      return usageNow = { days, models, assistant, messages, tokens, streak: run, longest, peak: Math.max(...days.map((d) => d.tokens)), active: active.length, chats: Math.round(sum('chats') * 0.85) };
    }
    // For the widget on Home (composer.js)
    T.usage = usageData;
    // For Analytics: what the visitor did in the last days
    T.usedIn = (count) => usageData().days.slice(-count).reduce((all, d) => { all.messages += Object.values(d.models).reduce((sum, n) => sum + n, 0); all.chats += d.chats; all.tokens += d.tokens; return all; }, { messages: 0, chats: 0, tokens: 0 });
    const compact = (n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n).toLowerCase();
    const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const share = (n, of) => Math.round(n / of * 1000) / 10;
    // As many weeks as there is room for, and never fewer than 26
    const usageWeeks = () => Math.min(105, Math.max(26, Math.floor(((document.querySelector('.set-main .set-form') || document.querySelector('.set-main') || document.body).clientWidth + 4) / 12)));
    const usageGrid = () => {
      const { days, models } = usageData(), every = S.usage || 'Daily', weeks = {}, all = { messages: 0, chats: 0, tokens: 0, models: {} }, columns = usageWeeks();
      const add = (to, d) => { ['messages', 'chats', 'tokens'].forEach((key) => { to[key] += d[key]; }); Object.entries(d.models).forEach(([name, n]) => { to.models[name] = (to.models[name] || 0) + n; }); return to; };
      const monday = (date) => { const d = new Date(date); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoOf(d); };
      days.forEach((d) => add(weeks[monday(d.date)] ||= { messages: 0, chats: 0, tokens: 0, models: {} }, d));
      const cells = days.map((d) => {
        if (every === 'Weekly') return { ...weeks[monday(d.date)], date: d.date, label: 'Week of ' + monday(d.date) };
        if (every === 'Cumulative') { add(all, d); return { ...all, models: { ...all.models }, date: d.date, label: 'Through ' + isoOf(d.date) }; }
        return { ...d, label: isoOf(d.date) };
      }).slice(-columns * 7);
      const months = [];
      let month = '';
      cells.forEach((d, i) => {
        const at = isoOf(d.date).slice(0, 7), column = Math.floor(i / 7) + 1;
        if (at !== month && (!months.length || column - months.at(-1).column >= 6)) months.push({ column, span: Math.min(6, columns - column + 1), label: d.date.toLocaleDateString('en-US', { month: 'short' }) });
        month = at;
      });
      const width = `width: min(100%, ${columns * 10 + (columns - 1) * 4}px)`;
      return html`<div class="pb-1" data-usage-grid="${columns}"><div class="mx-auto grid grid-flow-col" style="${width}; gap: 4px; aspect-ratio: ${columns} / 7; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); grid-template-rows: repeat(7, minmax(0, 1fr))">${cells.map((d) => {
        const top = Object.entries(d.models).sort((a, b) => b[1] - a[1]), n = d.messages, level = n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0;
        const text = `${d.label}: ${compact(d.tokens)} tokens, ${n.toLocaleString('en-US')} messages, ${d.chats.toLocaleString('en-US')} chats${top.length ? ` (${top[0][0]}). ${top.slice(0, 3).map(([name, count]) => `${name} ${count}`).join(', ')}` : '. No model data'}`;
        return html`<div role="img" class="h-full w-full rounded-[0.125rem] ${n ? SHADES[USED.find((m) => m.name === top[0][0]).shade][level] : 'bg-base-100 dark:bg-base-800'}" aria-label="${text}" data-tip="${text}"></div>`;
      })}</div><div class="mx-auto mt-2 grid text-[0.6875rem] leading-none text-base-500 dark:text-base-400" style="${width}; column-gap: 4px; grid-template-columns: repeat(${columns}, minmax(0, 1fr))">${months.map((m) => html`<div class="truncate" style="grid-column: ${m.column} / span ${m.span}">${m.label}</div>`)}</div>
<div class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] text-base-500 dark:text-base-400">${models.map(([name]) => html`<div class="flex min-w-0 items-center gap-1.5"><span class="size-2 shrink-0 rounded-[0.125rem] ${SHADES[USED.find((m) => m.name === name).shade][2]}"></span><span class="max-w-28 truncate">${name}</span></div>`)}</div></div>`;
    };
    window.addEventListener('resize', () => { const grid = document.querySelector('[data-usage-grid]'); if (grid && Number(grid.dataset.usageGrid) !== usageWeeks()) repaint(); });
    const searchRow = (hint, more) => html`<div class="flex shrink-0 items-center w-full gap-2 pb-1">${icon('search', 'size-3.5 shrink-0 text-base-400 dark:text-base-600')}<input data-find="q" class="${SEARCH}" aria-label="${hint}" placeholder="${hint}" maxlength="500" value="${S.q}">${more}</div>`;
    const typed = (text) => text.toLowerCase().includes(S.q.toLowerCase());
    const HEAD = 'mb-3 text-[0.8125rem] font-[450] text-base-900 dark:text-base-100';
    const facts = (list) => list.map(([name, value]) => html`<div class="flex min-h-7 items-center justify-between gap-2.5"><span class="${NAME}">${name}</span><span class="text-xs text-base-900 dark:text-base-0">${value}</span></div>`);
    const goes = (where, text) => html`<button type="button" class="focus-ring inline cursor-pointer rounded text-base-800 underline underline-offset-2 dark:text-base-200" data-do="${where}">${text}</button>`;
    const BLOCKS = {
      profile: () => html`<div><div class="w-full h-20 rounded-xl bg-base-100 dark:bg-base-850 [mask-image:linear-gradient(to_bottom,black_15%,rgba(0,0,0,0.65)_40%,transparent_85%)]"></div><div class="relative flex min-w-0 flex-wrap items-center justify-between gap-x-3 px-3 -mt-9"><div class="mb-2 flex items-center gap-4"><span class="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-base ring-1 ring-inset ring-base-200 dark:ring-base-0/10">${T.avatar(T.me, 'size-10')}${S.face && html`<span class="absolute text-white">${T.initials()}</span>`}</span><div class="flex flex-col gap-1"><span class="${NAME}" data-me>${T.me}</span><div class="flex flex-wrap items-center gap-2 text-[0.6875rem]">${button('noFiles', 'Upload Photo', PHOTO)}<span class="text-base-300 dark:text-base-700">·</span>${button('face:', 'Remove', PHOTO)}<span class="text-base-300 dark:text-base-700">·</span>${button('face:initials', 'Initials', PHOTO)}</div></div></div><button type="button" class="flex items-center gap-1.5 rounded-md px-1 py-1 text-xs font-normal text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-300" data-do="noFiles">${icon('plus', 'size-3')}Add banner</button></div></div>`,
      // Personalization.svelte and MemoryList.svelte: the latest first, in folders by their path
      memories() {
        const all = S.lists.memories, found = all.map((it, i) => ({ it, i })).filter(({ it }) => typed([it.v.Memory, it.v.Path, it.v.Type].join(' '))).sort((a, b) => (a.it.days ?? -1) - (b.it.days ?? -1)), tree = { groups: {}, rows: [], n: 0 };
        found.forEach((one) => { let at = tree; for (const name of (one.it.v.Path || '').split('/').map((part) => part.trim()).filter(Boolean)) { at = at.groups[name] ||= { groups: {}, rows: [], n: 0 }; at.n++; } at.rows.push(one); });
        const inset = (depth) => `margin-inline-start: ${4 + depth * 16}px`, line = 'flex w-full items-center rounded-xl text-start transition-colors duration-75 hover:bg-base-50 dark:hover:bg-base-0/5';
        const show = (at, depth, path) => html`${Object.keys(at.groups).sort((a, b) => a.localeCompare(b)).map((name) => {
          const key = path + '/' + name, isOpen = !!S.q || !S.folds.includes('memories:' + key);
          return html`<li class="min-w-0"><button type="button" class="${line}" aria-expanded="${String(isOpen)}" data-do="fold:memories:${key}"><span class="me-1.5 flex w-3 shrink-0 justify-center text-base-400 dark:text-base-600" style="${inset(depth)}">${chevron}</span><span class="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 pe-2">${T.icon('mc-folder', 'size-3.5 shrink-0 text-base-500 dark:text-base-400')}<span class="flex-1 truncate ${NAME}">${name}</span><span class="shrink-0 text-xs text-base-400">${at.groups[name].n}</span></span></button>${isOpen && html`<ul class="flex flex-col">${show(at.groups[name], depth + 1, key)}</ul>`}</li>`;
        })}${at.rows.map(({ it, i }) => html`<li class="group min-w-0"><div class="${line}"><span class="me-1.5 w-3 shrink-0" style="${inset(depth)}"></span><button type="button" class="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 pe-2 text-start" title="${it.v.Memory}" data-do="edit:memories:${i}">${icon('document', 'size-3.5 shrink-0 text-base-400 dark:text-base-500')}<span class="flex-1 truncate ${NAME}">${it.v.Memory.split('\n')[0]}</span></button><div class="me-1 flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100">${iconButton('edit:memories:' + i, 'Edit', 'edit')}${iconButton('dropMemory:' + i, 'Delete', 'trash')}</div></div></li>`)}`;
        const menu = iconButton('memoryMenu', 'Actions', 'more', ROUND);
        return html`<div><div class="mb-1 flex items-center"><div class="${NAME}">Saved Memories <span class="ms-1 text-base-500 dark:text-base-400">${all.length}</span></div></div>${all.length ? searchRow('Search Memories', menu) : html`<div class="flex justify-end">${menu}</div>`}${found.length ? html`<ul class="flex min-w-0 flex-col">${show(tree, 0, '')}</ul>` : html`<div class="min-h-16 ${NOTE}">${all.length ? 'No results found' : 'Memories accessible by LLMs will be shown here.'}</div>`}</div>`;
      },
      version: () => html`<div class="${NAME}">Version<div class="mt-1">v0.14.3</div></div><div class="${NAME}">Help<div class="mt-1 ${NOTE}">Discover how to use Open WebUI and seek support from the community.</div></div><div class="${NAME}">License<div class="mt-1 ${NOTE}">Upgrade to a licensed plan for enhanced capabilities, including custom theming and branding, and dedicated support.</div></div>`,
      locked: () => html`<div class="rounded-lg bg-yellow-500/10 px-2 py-1.5 text-[0.6875rem] text-yellow-700 dark:text-yellow-200">These settings are read from environment variables and cannot be edited here while ENABLE_OAUTH_PERSISTENT_CONFIG is disabled.</div>`,
      system: () => html`<div class="${NAME}">System Model<div class="mt-1 ${NOTE}">Choose fallback models for system background tasks. Current Model follows the active chat model.</div></div>`,
      visible: () => folds('visible', switchGrid),
      capabilities: () => folds('capabilities', switchGrid),
      defaults() {
        const n = Object.keys(valuesOf('defaults')).length;
        return html`${n > 0 && html`<div class="mb-1 flex items-center justify-between ps-2 ${NOTE}"><span>${n} ${n === 1 ? 'setting' : 'settings'} configured</span>${button('clearDefaults', 'Clear')}</div>`}${folds('defaults', stack)}`;
      },
      banners: () => html`<div><div class="mb-1 flex min-h-7 w-full items-center justify-between gap-2"><div class="${NAME}">Banners</div>${iconButton('addEntry:banners', 'Add banner', 'plus', PLAIN_PLUS)}</div><div class="mb-2 ${NOTE}">Create announcements shown to users in the app.</div><div class="flex flex-col gap-1.5" data-sort="banners">${S.lists.banners.map((it, i) => html`<div class="flex items-start gap-1 rounded-lg border border-base-100/40 bg-transparent px-2 py-1 transition focus-within:border-blue-400 dark:border-base-850/50 dark:focus-within:border-blue-500" id="banner-item-${it.id}" data-sort-item="${it.id}"><div class="item-handle flex h-6 w-3 shrink-0 cursor-move items-center justify-center text-base-400 dark:text-base-600" draggable="true" data-tip="Reorder">${icon('handle', 'size-3.5')}</div><div class="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">${selectBox(['Info', 'Warning', 'Error', 'Success'], it.type, html`aria-label="Type" data-entry="banners:${i}:type"`, '!h-6 !border-transparent !bg-transparent !ps-1 dark:!bg-transparent')}${entry('banners', i, 'text', 'Content')}</div><div class="flex h-6 shrink-0 items-center px-1">${T.toggle(it.on, 'Remember Dismissal', html`data-do="keepEntry:${i}" title="Remember Dismissal"`)}</div>${deleteEntry('banners', i)}</div>`)}</div></div>`,
      translations: () => html`<div class="space-y-1.5"><div class="flex min-h-7 items-center justify-between gap-2"><div class="${NAME}">UI Translations</div>${iconButton('addEntry:translations', 'Add translation', 'plus', PLAIN_PLUS)}</div><div class="${NOTE}">Replace interface text for everyone, per language. Use the original English text as the key.</div><div class="flex flex-col gap-1.5">${S.lists.translations.map((_, i) => html`<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1.5rem] items-center gap-2 rounded-lg border border-base-100/40 px-2 py-1 transition focus-within:border-blue-400 dark:border-base-850/50 dark:focus-within:border-blue-500">${entry('translations', i, 'key', 'Key')}${entry('translations', i, 'text', 'Value')}${deleteEntry('translations', i)}</div>`)}</div></div>`,
      connections: () => html`<div class="flex flex-col gap-2">${searchRow('Search', html`${filterButton('wireFilter', S.wires)}${iconButton('add:connections', 'Add Connection', 'plus', ROUND)}`)}${wiresNow().map(([it, i]) => itemRow('connections', it, i))}${!wiresNow().length && none('No connections found')}</div>`,
      ...Object.fromEntries(['webhooks', 'connectors', 'machines', 'sources', 'images', 'videos', 'variables', 'targets'].map((name) => [name, () => listBlock(name)])),
      routers: () => html`<div class="flex items-start gap-1"><div class="min-w-0 flex-1">${inner('models:Routers', 'Router Models', LISTS.routers.about, '', () => (S.lists.routers.length ? S.lists.routers.map((it, i) => html`<button type="button" class="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-start text-xs font-normal transition hover:bg-base-1000/5 dark:hover:bg-base-0/5" data-do="edit:routers:${i}"><img src="${window.__tdpChat.logo}" alt="" class="size-4 shrink-0 rounded object-cover"><span class="truncate text-base-900 dark:text-base-100">${it.v['Model Name']}</span><span class="ms-auto shrink-0 truncate text-base-500 dark:text-base-400">${it.v['Model ID'] || ''}</span></button>`) : html`<div class="py-1 ${NOTE}">${LISTS.routers.none}</div>`))}</div><div class="mt-0.5">${iconButton('add:routers', 'Add Router Model', 'plus', PLUS)}</div></div>`,
      apps: () => (T.apps ? T.apps.block() : ''),
      taskParams: () => html`<div data-params-of="tasks">${T.params(S.params.tasks ||= {}, 'grid')}</div>`,
      myParams: () => html`<div data-params-of="me">${T.params(S.params.me, 'grid')}</div>`,
      password: () => html`<div class="flex flex-col gap-2">${['Current', 'New', 'Confirm'].map((name) => html`<div><div class="${NAME}">${name} Password</div><input type="password" autocomplete="off" class="mt-1 h-7 w-full ${FIELD}" data-password="${name}" aria-label="${name} Password" placeholder="${name === 'Confirm' ? 'Confirm' : 'Enter'} your ${name === 'Current' ? 'current' : 'new'} password"></div>`)}<div class="flex justify-end">${button('updatePassword', 'Update password', SECOND)}</div></div>`,
      apiKey: () => html`<div><div class="${NAME}">API Key</div><div class="mt-1 flex items-center gap-1">${S.apiKey ? html`<input type="password" readonly class="h-7 w-full ${FIELD}" aria-label="API Key" value="${S.apiKey}">${iconButton('copyKey', 'Copy API Key', 'copy')}${iconButton('keyMenu', 'More', 'more')}` : html`<button type="button" class="flex items-center gap-1.5 text-xs text-base-600 transition hover:text-base-900 dark:text-base-400 dark:hover:text-base-100" data-do="newKey">${icon('plus', 'size-3')}Create new secret key</button>`}</div><p class="mt-0.5 ${NOTE}">Create, copy, or rotate your API key.</p></div>`,
      modelDefaults: () => html`<div>${inner('md:Capabilities', 'Model Capabilities', 'Set default capabilities, enabled features, and built-in tools for models. Individual models can override these settings.', '', () => folds('capabilities', switchGrid))}
${inner('md:Tools', 'Tools', 'Connect tools this model can call to retrieve information or perform actions.', S.tools.join(', ') || 'None', () => (workspace.tools.length ? html`<div class="flex flex-wrap gap-x-4 gap-y-2">${workspace.tools.map((it) => html`<div class="flex items-center gap-2 text-xs">${checkbox('pickTool:' + it.name, it.name, S.tools.includes(it.name))}<span>${it.name}</span></div>`)}</div>` : html`<p class="${NOTE}">No tools yet.</p>`))}
${inner('md:Parameters', 'Model Parameters', 'Set default generation parameters for models, such as temperature and token limits. Individual models can override these settings.', Object.keys(S.params.defaults).length ? Object.keys(S.params.defaults).length + ' modified' : 'Default', () => html`<div data-params-of="defaults">${T.params(S.params.defaults, 'grid')}</div>`)}
${inner('md:Suggestions', 'Prompt Suggestions', 'Set the starter prompts shown in new chats when a model uses default prompt suggestions.', S.suggestions.length ? 'Custom · ' + S.suggestions.length : 'Default', () => promptList('suggestions'))}</div>`,
      pipelines: () => html`<div class="${NAME}">Pipelines Not Detected</div>`,
      archived() {
        const all = chatRows().filter((row) => row.hasAttribute('data-archived')), list = all.filter((row) => typed(titleOf(row)));
        return html`${searchRow('Search', iconButton('archiveMenu', 'Actions', 'more', ROUND))}
${!list.length ? none('You have no archived conversations.') : html`<div role="table" aria-label="Archived Chats"><div class="flex items-center justify-between py-0.5 text-xs text-base-500 dark:text-base-400" role="row">${[['title', 'Title', ''], ['at', 'Updated at', 'me-14']].map(([by, label, cls]) => html`<div role="columnheader" class="${cls}" aria-sort="${S.sort.by !== by ? 'none' : S.sort.up ? 'ascending' : 'descending'}">${button('sortBy:' + by, html`<span class="inline-flex items-center gap-1">${label}${S.sort.by === by && icon(S.sort.up ? 'up' : 'down', 'size-2')}</span>`)}</div>`)}</div>${list.sort((a, b) => (S.sort.by === 'title' ? titleOf(a).localeCompare(titleOf(b)) : b.dataset.days - a.dataset.days) * (S.sort.up ? 1 : -1)).map((row) => html`<div class="flex w-full items-center justify-between gap-2 py-1 text-xs" role="row"><span role="cell" style="display:contents"><button type="button" class="min-w-0 flex-1 truncate text-start text-base-800 hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0" data-do="openChat:${row.dataset.chat}">${titleOf(row)}</button></span><span role="cell" class="shrink-0 text-base-500 dark:text-base-400">${row.dataset.days < 1 ? 'Today' : row.dataset.days < 2 ? 'Yesterday' : new Date(Date.now() - row.dataset.days * 864e5).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</span><span role="cell" class="flex shrink-0">${iconButton('unarchive:' + row.dataset.chat, 'Unarchive Chat', 'undo')}${iconButton('deleteChat:' + row.dataset.chat, 'Delete Chat', 'trash')}</span></div>`)}</div>`}`;
      },
      usage() {
        const u = usageData(), asked = u.messages - u.assistant, section = (title, rows) => html`<section class="mt-8 w-full"><h3 class="${HEAD}">${title}</h3><div class="flex flex-col gap-2">${rows}</div></section>`;
        return html`<section><h3 class="${HEAD}">Overview</h3><div class="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-5">${[[compact(u.tokens), 'Lifetime tokens'], [compact(u.peak), 'Peak tokens'], ['2d 7h', 'Longest active chat'], [u.streak, 'Current streak'], [u.longest, 'Longest streak']].map(([n, name]) => html`<div><div class="text-sm text-base-900 dark:text-base-0">${n}</div><div class="mt-0.5 ${NOTE}">${name}</div></div>`)}</div></section>
<section class="mt-8 w-full"><div class="mb-3 flex min-w-0 items-center justify-between gap-3"><h3 class="min-w-0 truncate text-[0.8125rem] font-[450] text-base-900 dark:text-base-100">Token activity</h3><div class="flex items-center gap-3">${['Daily', 'Weekly', 'Cumulative'].map((name) => html`<button type="button" aria-pressed="${String((S.usage || 'Daily') === name)}" class="text-xs transition-colors ${(S.usage || 'Daily') === name ? 'text-base-900 dark:text-base-0' : 'text-base-400 hover:text-base-700 dark:hover:text-base-200'}" data-do="usage:${name}">${name}</button>`)}</div></div>${usageGrid()}</section>
${section('Activity insights', facts([['Models', u.models.length], ['Average tokens per chat', compact(u.tokens / u.chats)], ['Average messages per active day', Math.round(u.messages / u.active * 10) / 10], ['User messages', `${asked.toLocaleString('en-US')} · ${share(asked, u.messages)}%`], ['Assistant messages', `${u.assistant.toLocaleString('en-US')} · ${share(u.assistant, u.messages)}%`], ['Total chats', u.chats.toLocaleString('en-US')]]))}
${section('Top models', facts(u.models.map(([name, n]) => [name, `${n.toLocaleString('en-US')} messages · ${compact(u.tokens * n / u.assistant)}`])))}
${section('Most used tools', facts([['search_web', '164 runs'], ['contrast', '71 runs'], ['make_theme', '38 runs'], ['export', '19 runs']]))}
<div class="mt-4 text-end ${NOTE}">Token counts are estimates and may not reflect actual API usage</div>`;
      },
      about: () => html`<div class="flex flex-col gap-2 text-xs text-base-500 dark:text-base-400"><h3 class="${HEAD}">About</h3><div class="${NAME}"><span data-brand-name>${T.brandName()}</span> Version<div class="mt-1 text-base-500 dark:text-base-400">v0.14.3 <span class="text-base-400 dark:text-base-600">· Released under the Open WebUI License</span></div></div><p>Copyright (c) 2026 Open WebUI Inc. All rights reserved. Created by Tim J. Baek.</p>
<div class="flex items-center justify-between gap-4 mt-3"><div class="${NAME}">Theme Designer Pro<div class="mt-1 text-base-500 dark:text-base-400">v${T.contents.functions[0].version} <span class="text-base-400 dark:text-base-600">· Launcher v${T.contents.workspace.tools.find((it) => /launcher/.test(it.id)).version}</span></div></div><button type="button" class="shrink-0 text-xs text-base-500 transition-colors hover:text-base-900 dark:hover:text-base-0" data-do="news">See what's new</button></div>
<div class="${NAME} mt-3">This preview<p class="mt-1 leading-relaxed text-base-500 dark:text-base-400">This is a mock of Open WebUI, colored the way the designer colors the real one. Try it out: write a message, read the guides in <span style="white-space: nowrap">${goes('to:/notes/start', 'its Library')},</span> open ${goes('to:/workspace/models', 'the workspace')} or <span style="white-space: nowrap">${goes('to:/channels/help', 'a channel')},</span> or change your theme in the ${goes('tab:p:Themes', 'Themes tab')} of its Settings. No model runs here, so the answers were written beforehand.</p><p class="mt-1 leading-relaxed text-base-500 dark:text-base-400">This preview, the website around it and Theme Designer Pro are made by G30.</p><p class="mt-1 leading-relaxed text-base-500 dark:text-base-400">The preview contains code of Open WebUI, under the Open WebUI License, and is not an official product of Open WebUI Inc.</p></div></div>`,
      groups: () => html`${searchRow('Search Groups', iconButton('add:groups', 'New Group', 'plus', ROUND))}<div class="max-w-full overflow-x-auto"><table class="w-full table-auto text-start text-sm text-base-500 dark:text-base-400"><thead class="text-xs text-base-800 uppercase bg-transparent dark:text-base-200"><tr class="border-b-[1.5px] border-base-50 dark:border-base-850/30">${['Name', 'Members', 'Permissions'].map((name) => html`<th scope="col" class="px-2.5 py-1.5 font-normal text-start whitespace-nowrap">${name}</th>`)}</tr></thead><tbody><tr class="text-xs"><td class="px-2.5 py-1.5"><span class="text-base-900 dark:text-base-0">Everyone</span> <span class="hidden sm:inline">applies to all users with the "user" role</span></td><td></td><td class="px-2.5 py-1.5 whitespace-nowrap">Default permissions</td></tr>${S.lists.groups.map((it, i) => typed(it.v.Name) && html`<tr class="cursor-pointer text-xs transition hover:bg-base-50/60 dark:hover:bg-base-900" data-do="edit:groups:${i}"><td class="px-2.5 py-1.5"><button type="button" class="text-base-900 hover:underline dark:text-base-0">${it.v.Name}</button> ${it.v.Description}</td><td class="px-2.5 py-1.5">${it.n || 0}</td><td class="px-2.5 py-1.5 whitespace-nowrap">Default permissions</td></tr>`)}</tbody></table></div>${!S.lists.groups.length && html`<div class="mx-auto max-w-sm py-16 text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No groups found</div><div class="text-xs leading-5 text-base-500">Use groups to organize your users and assign permissions.</div></div>`}`,
      models: () => {
        const list = modelsNow(), few = chosenOnes.filter((id) => list.some((it) => it.id === id));
        const pill = (says) => html`<span class="shrink-0 ${NOTE}">${says}</span>`;
        return html`<div><div class="flex shrink-0 items-center w-full gap-2 pb-1">${icon('search', 'size-3.5 shrink-0 text-base-400 dark:text-base-600')}<input data-find="q" class="${SEARCH}" aria-label="Search Models" placeholder="Search Models" maxlength="500" value="${S.q}">${filterButton('modelFilter', S.filters)}${iconButton('modelsMenu', 'Actions', 'more', ROUND)}</div>
<div class="space-y-px" id="model-list" data-sort="models">${list.map((it) => html`<div class="group/setting-row flex cursor-pointer items-center transition w-full py-0.5 ps-3.5 rounded-lg hover:bg-base-50/70 dark:hover:bg-base-850/50 ${few.includes(it.id) && 'bg-base-50/70 dark:bg-base-850/50'} ${it.hidden && 'opacity-50 dark:opacity-50'}" id="model-item-${it.id}" data-sort-item="${it.id}"><div class="self-center pe-1 text-base-400 dark:text-base-600">${few.length ? html`<button type="button" role="checkbox" aria-checked="${String(few.includes(it.id))}" aria-label="Select ${it.name}" class="-ms-1 me-1 flex size-3.5 items-center justify-center rounded border ${few.includes(it.id) ? 'border-base-900 bg-base-900 text-base-0 dark:border-base-200 dark:bg-base-200 dark:text-base-900' : 'border-base-300 dark:border-base-600'}" data-do="pickModel:${it.id}">${few.includes(it.id) && icon('check', 'size-2.5')}</button>` : html`<div class="model-item-handle cursor-move" draggable="true" data-tip="Drag to reorder">${icon('handle', 'size-3.5')}</div>`}</div>
<button type="button" class="flex group/item gap-2.5 w-full min-w-0 flex-1 select-none text-start cursor-pointer" data-do="openModel:${it.id}"><img src="${window.__tdpChat.logo}" alt="" draggable="false" class="self-center rounded-md size-5 object-cover ${it.on ? '' : 'opacity-50'}"><div class="flex min-w-0 flex-1 items-center gap-1.5 pe-1 text-xs font-normal leading-4 ${it.on ? '' : 'text-base-500'}" data-tip="${it.about || it.id}"><span class="min-w-0 truncate text-base-800 dark:text-base-200">${it.name}</span>${pill(isPublic(it) ? 'Public' : 'Private')}${S.selected.includes(it.id) && pill('Selected')}${S.pinned.includes(it.id) && pill('Pinned')}</div></button>
<div class="flex shrink-0 gap-0.5 items-center self-center"><button type="button" class="hidden sm:flex self-center w-fit text-sm p-1.5 dark:text-base-300 dark:hover:text-base-0 hover:bg-base-1000/5 dark:hover:bg-base-0/5 rounded-xl" aria-label="Edit" data-do="openModel:${it.id}">${icon('edit', 'size-3.5')}</button><button type="button" class="self-center w-fit text-sm p-1.5 dark:text-base-300 dark:hover:text-base-0 hover:bg-base-1000/5 dark:hover:bg-base-0/5 rounded-xl" aria-label="More Options" data-do="modelMenu:${it.id}">${icon('more', 'size-3.5')}</button><div class="ms-1">${T.toggle(it.on, 'Enabled: ' + it.name, html`data-do="modelOn:${it.id}"`)}</div></div></div>`)}
${!list.length && html`<div class="flex h-full w-full items-center justify-center py-10"><div class="max-w-md text-center"><div class="mb-2 text-xl">😕</div><div class="mb-1 text-sm text-base-700 dark:text-base-300">No models found</div><div class="text-base-500 text-center text-xs">Try adjusting your search or filter to find what you are looking for.</div></div></div>`}</div>
${few.length > 0 && html`<div class="sticky bottom-4 z-20 m-0 h-0 shrink-0"><div class="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-2"><div class="pointer-events-auto flex h-6 min-w-0 items-center gap-1 rounded-full bg-base-0 ps-3 pe-2 shadow-sm ring-1 ring-base-100 dark:bg-base-850 dark:ring-base-800"><span role="status" class="flex-1 truncate text-[0.6875rem] font-normal text-base-600 dark:text-base-400">${few.length} selected</span>${Object.entries(WITH_PICKED).map(([label, [name]]) => html`<button type="button" aria-label="${label}" data-tip="${label}" class="flex h-5 w-5 items-center justify-center rounded transition-colors duration-100 text-base-400 dark:text-base-500 hover:text-base-600 dark:hover:text-base-300" data-do="withPicked:${label}">${icon(name, 'size-3')}</button>`)}</div></div></div>`}</div>`;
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
      if (it.router) Object.assign(it.router, change);
      else if (it.connected) valuesOf('models')[it.id] = { ...valuesOf('models')[it.id], ...change }; else Object.assign(it, change);
      window.dispatchEvent(new Event('tdp:models'));
    }
    // A copy in the workspace, open in its editor
    function cloneModel(it) {
      const { connected, open, ...rest } = copyOf(it), blank = { tags: [], system: '', params: {}, prompts: null, knowledge: [], tools: [], skills: [], features: featuresOf(it), start: [], builtin: VISIBLE['Builtin Tools'].split(', '), voice: '' };
      const id = it.id + '-clone' + (model(it.id + '-clone') ? '-' + Date.now() : '');
      workspace.models.push({ ...blank, about: '', base: it.name, ...rest, id, name: `${it.name} (Clone)`, owner: T.me, on: true, hidden: false, pinned: false, access: { open: false, write: false, people: {} }, at: Date.now() });
      window.dispatchEvent(new Event('tdp:models'));
      leave(() => T.open('workspace', { kind: 'models', id }));
    }
    function setOpen(it, open) {
      if (!it.connected) it.access.open = open;
      changeModel(it, it.connected ? { open } : {});
    }
    // The home page shows them
    const suggested = () => { S.unsaved = true; foot(); window.dispatchEvent(new Event('tdp:models')); };
    // lib/utils/audio.ts: frequency, length, volume, delay and where the frequency ends
    const TONES = { Chime: [[659.25, 0.36, 0.08], [880, 0.48, 0.06, 0.09]], Soft: [[440, 0.3, 0.07], [660, 0.24, 0.025]], Bell: [[1046.5, 0.6, 0.06], [2093, 0.24, 0.025], [2900, 0.13, 0.012]], Tap: [[200, 0.07, 0.16, 0, 90]] };
    let sound = null;
    function playSound(style) {
      sound ||= new AudioContext();
      sound.resume();
      TONES[style].forEach(([frequency, length, volume, delay = 0, end]) => {
        const tone = sound.createOscillator(), gain = sound.createGain(), start = sound.currentTime + delay;
        tone.frequency.setValueAtTime(frequency, start);
        if (end) tone.frequency.exponentialRampToValueAtTime(end, start + length);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(volume, start + (style === 'Soft' ? 0.03 : 0.005));
        gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(gain).connect(sound.destination);
        tone.start(start);
        tone.stop(start + length + 0.02);
      });
    }
    function changeModels(change, message) {
      modelsNow().forEach((it) => changeModel(it, change));
      repaint();
      if (message) T.toast(message);
    }
    // The buttons in the rows of TABLE, by the row's name. The others would open or save a file
    const BUTTONS = {
      'Export Chats': () => T.exports.all(),
      'All Chats': () => T.exports.everybody(),
      Users: () => T.exports.users(),
      'Export Config': () => T.exports.config(),
      'Import Chats': () => T.exports.noImport(),
      'Import Config': () => T.exports.noImport(),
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
      news: () => T.news(),
      tab: (name) => D.settings(name),
      keep() {
        const { list, at: i, draft } = S.dialog, f = LISTS[list];
        if (list === 'size') { S.size = draft; T.closeModal(); return; }
        if (missing(S.dialog)) return;
        const on = S.dialog.on !== false;
        if (i === null) S.lists[list].push({ on, v: draft }); else Object.assign(S.lists[list][i], { v: draft, on }, list === 'memories' && { days: 0 });
        if (list === 'routers') window.dispatchEvent(new Event('tdp:models'));
        T.closeModal();
        repaint();
        const says = (i === null && f.made) || (draft.type === 'Ollama' ? 'Ollama API settings updated' : f.saved);
        if (says) T.toast(says);
      },
      remove() {
        const { list, at: i } = S.dialog;
        ask('Confirm your action', LISTS[list].sure || SURE, () => { S.lists[list].splice(i, 1); if (list === 'routers') window.dispatchEvent(new Event('tdp:models')); repaint(); if (LISTS[list].deleted) T.toast(LISTS[list].deleted); }, 'Delete');
      },
      addEntry(name) {
        if (name === 'banners' && S.lists.banners.length && !S.lists.banners.at(-1).text.trim()) return;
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
      archiveMenu: (_, hit) => T.menu(hit, [{ label: 'Unarchive All Archived Chats', icon: 'undo', run: () => T.confirm('Confirm your action', 'Are you sure you want to unarchive all archived chats?', () => { chatRows().forEach((row) => row.removeAttribute('data-archived')); sideChanged(); repaint(); T.toast('All chats have been unarchived.'); }) }, { label: 'Export All Archived Chats', icon: 'download', run: () => T.exports.archived() }]),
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
        T.menu(hit, [{ label: 'Download', icon: 'download', run: () => T.toast('In this preview a file is only a name and a size', 'error') }, { label: 'Delete', icon: 'trash', run: remove }]);
      },
      collection(id) { Object.assign(S.dialog, { id, q: '', chunk: '' }); repaint(); },
      chunk(name) { S.dialog.chunk = name; repaint(); },

      clearDefaults() { S.values.defaults = {}; repaint(); },
      noServer: () => T.toast('This preview has no server to connect to.', 'info'),
      verify: () => DO.noServer(),
      active(_, hit) { S.dialog.on = T.flip(hit); T.save(); },
      choose(arg) { const [name, ...rest] = arg.split(':'), key = rest.join(':'), d = S.dialog.draft, row = ROWS['form:' + S.dialog.list].find((it) => it.key === key), now = valueOf(row, d); d[key] = now.includes(name) ? now.filter((other) => other !== name) : [...now, name]; repaint(); },
      untag(arg) { const [i, ...rest] = arg.split(':'), [box, key] = wordsAt(rest.join(':')); box[key] = box[key].filter((_, n) => n !== Number(i)); repaint(); },
      addItem(name) {
        const list = listOf(name), prompts = name === 'prompts' || name === 'suggestions';
        if (prompts && list.length && !list.at(-1).text.trim()) return;
        list.push(prompts ? { text: '', title: '', subtitle: '' } : { model: '', text: '' });
        repaint();
        document.querySelector(`.set-form [data-item="${name}:${list.length - 1}:${prompts || name !== 'defaults' ? 'text' : 'model'}"]`)?.focus();
        if (name === 'suggestions') suggested();
      },
      dropItem(path) { const { name, i, list } = itemOf(path); list.splice(i, 1); repaint(); if (name === 'suggestions') suggested(); },
      moveItem(path) { const { i, key, list } = itemOf(path); list.splice(i + Number(key), 0, ...list.splice(i, 1)); repaint(); },
      resetPrompts() { S.suggestions = []; repaint(); suggested(); },
      ownPrompts(own) { S.editing.draft.prompts = own ? [{ text: '', title: '', subtitle: '' }] : null; repaint(); },
      pickTool(name) { S.tools = S.tools.includes(name) ? S.tools.filter((other) => other !== name) : [...S.tools, name]; S.unsaved = true; repaint(); },
      sortBy(by) { S.sort = { by, up: S.sort.by === by ? !S.sort.up : by === 'title' }; repaint(); },
      playSound: () => playSound(said('p:Notifications', 'Notification sound style')),
      updatePassword() {
        const [, now, again] = ['Current', 'New', 'Confirm'].map((name) => document.querySelector(`.set-form [data-password="${name}"]`).value);
        if (!now || now !== again) return T.toast("The passwords you entered don't quite match. Please double-check and try again.", 'error');
        delete valuesOf('p:Profile')['Password/Change Password'];
        repaint();
        T.toast('Successfully updated.');
      },
      newKey() { S.apiKey = 'sk-example-' + Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join(''); repaint(); T.toast('API Key created.'); },
      copyKey: () => T.copy(S.apiKey, 'Copied to clipboard'),
      keyMenu: (_, hit) => T.menu(hit, [{ label: 'Create new key', icon: 'refresh', run: () => DO.newKey() }, '-', { label: 'Delete', icon: 'xmark', run: () => T.confirm('Delete API Key?', 'This will revoke the current API key.', () => { S.apiKey = ''; repaint(); T.toast('API Key deleted.'); }, null, 'Delete') }]),

      modelFilter: (_, hit) => filterMenu(hit, modelFilters(), S.filters),
      wireFilter: (_, hit) => filterMenu(hit, { ...WIRE_FILTERS, Sort: { URL: 1, Type: 1 } }, S.wires),
      // Like files: Shift takes all up to this one, and a click picks as long as something is picked
      openModel(id, hit, e) {
        if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.shiftKey || chosenOnes.length)) return DO.pickModel(id, hit, e);
        lastPick = id;
        if (model(id).router) return openForm('routers', S.lists.routers.indexOf(model(id).router));
        S.editing = { id, draft: copyOf(model(id)) };
        S.editing.draft.access ||= { open: S.editing.draft.open, people: {} };
        repaint();
      },
      pickModel(id, hit, e) {
        const ids = modelsNow().map((it) => it.id), from = ids.indexOf(lastPick), to = ids.indexOf(id);
        if (e.shiftKey && from >= 0) chosenOnes = [...new Set([...chosenOnes, ...ids.slice(Math.min(from, to), Math.max(from, to) + 1)])]; else chosenOnes = chosenOnes.includes(id) ? chosenOnes.filter((other) => other !== id) : [...chosenOnes, id];
        lastPick = id;
        repaint();
      },
      withPicked(label) {
        const [, change] = WITH_PICKED[label];
        if (label === 'Export') return T.exportModels(modelsNow().filter((it) => chosenOnes.includes(it.id)));
        if (change) chosenOnes.map(model).filter(Boolean).forEach((it) => ('open' in change ? setOpen(it, change.open) : changeModel(it, change)));
        if (!change) chosenOnes = [];
        repaint();
      },
      closeModel() { S.editing = null; repaint(); },
      modelFeature(name, hit) { const d = S.editing.draft; d.features = T.flip(hit) ? [...featuresOf(d), name] : featuresOf(d).filter((other) => other !== name); repaint(); },
      saveModel() {
        const { id, draft: d } = S.editing, it = model(id), was = it.name, box = T.stored('composer');
        if (!d.name.trim()) return T.toast('Model Name is required.', 'error');
        const { connected, open, access, ...rest } = d;
        changeModel(it, connected ? { ...rest, access, open: access.open === true } : { ...rest, access });
        if (box?.model === was) box.model = d.name;
        S.editing = null;
        window.dispatchEvent(new Event('tdp:models'));
        repaint();
        T.toast('Model updated successfully');
      },
      modelOn(id, hit) { changeModel(model(id), { on: T.flip(hit) }); repaint(); },
      modelsMenu: (_, hit) => T.menu(hit, [
        { label: 'Import', icon: 'file-in', run: () => T.exports.noImport() }, { label: 'Export', icon: 'download', run: () => T.exportModels(modelsNow()) }, { label: 'Manage', icon: 'wrench', run: () => DO.noServer() },
        { label: 'Reset', icon: 'trash', run: () => T.confirm('Reset All Models', 'This will delete all models including custom models and cannot be undone.', () => { S.values.models = {}; workspace.models.length = 0; S.order = []; S.sorting = null; window.dispatchEvent(new Event('tdp:models')); repaint(); T.toast('All models deleted successfully'); }) }, '-',
        { label: 'Enable All', icon: 'check-circle', run: () => changeModels({ on: true }) }, { label: 'Disable All', icon: 'minus', run: () => changeModels({ on: false }) }, '-',
        { label: 'Show All', icon: 'eye', run: () => changeModels({ hidden: false }, 'All models are now visible') }, { label: 'Hide All', icon: 'eye-off', run: () => changeModels({ hidden: true }, 'All models are now hidden') }]),
      modelMenu(id, hit) {
        const it = model(id), given = it.connected || it.router, isOpen = isPublic(it), chosen = S.selected.includes(id), pinned = S.pinned.includes(id);
        const swap = (key) => () => { const had = S[key].includes(id); S[key] = had ? S[key].filter((other) => other !== id) : [...S[key], id]; repaint(); T.toast(`Model ${had ? 'removed from' : 'added to'} ${key} models`); };
        const remove = () => T.confirm(given ? 'Reset' : 'Delete', given ? 'This will reset the saved settings for this base model to their defaults. The model will remain available.' : `Are you sure you want to delete ${it.name}?`, () => {
          if (it.router) { Object.assign(it.router, { on: true, hidden: false }); it.access.open = false; it.access.people = {}; }
          else if (it.connected) delete valuesOf('models')[id]; else workspace.models.splice(workspace.models.indexOf(it), 1);
          window.dispatchEvent(new Event('tdp:models'));
          repaint();
          T.toast(given ? 'Model reset successfully' : `Deleted ${id}`);
        }, null, given ? 'Reset' : 'Delete');
        T.menu(hit, [
          { label: given ? 'Reset' : 'Delete', icon: 'trash', run: remove },
          { label: it.hidden ? 'Show Model' : 'Hide Model', icon: it.hidden ? 'eye' : 'eye-off', run() { changeModel(it, { hidden: !it.hidden }); repaint(); T.toast(`Model ${id} is now ${it.hidden ? 'visible' : 'hidden'}`); } },
          { label: chosen ? 'Remove Selected Model' : 'Set as Selected Model', icon: 'check', run: swap('selected') },
          { label: pinned ? 'Remove Pinned Model' : 'Set as Pinned Model', icon: pinned ? 'p-unpin' : 'pin', run: swap('pinned') },
          { label: isOpen ? 'Make Private' : 'Make Public', icon: isOpen ? 'lock' : 'globe', run() { setOpen(it, !isOpen); repaint(); T.toast(`Model is now ${isOpen ? 'private' : 'public'}`); } },
          ...(given ? [] : [{ label: it.pinned ? 'Hide from Sidebar' : 'Keep in Sidebar', icon: it.pinned ? 'p-unpin' : 'pin', run() { changeModel(it, { pinned: !it.pinned }); repaint(); } }]),
          { label: 'Copy Link', icon: 'link', run: () => T.copy('/?model=' + id, 'Copied link to clipboard') },
          ...(it.on && !it.router ? [{ label: 'Clone', icon: 'copy', run: () => cloneModel(it) }] : []), { label: 'Export', icon: 'download', run: () => T.exportModels([it], it.id) }]);
      },

      save(name) {
        if (COUNTED.includes(name) && changesOf(name).length) open({ type: 'changes', page: name });
        else if (name === 'a:Models') {
          if (S.sorting) { S.order = S.sorting; S.sorting = null; window.dispatchEvent(new Event('tdp:models')); }
          S.unsaved = false;
          foot();
          T.save();
          T.toast('Models configuration saved successfully');
        } else T.toast({ 'a:Connections': 'OpenAI API settings updated', 'a:Models': 'Models configuration saved successfully', 'a:Integrations': 'Connections saved successfully' }[name] || 'Settings saved successfully!');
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
      if (name === 'a:Models') return !S.editing && button('save:' + name, 'Save', MAIN, !S.sorting && !S.unsaved && 'disabled');
      return (COUNTED.includes(name) || PLAIN.includes(name)) && html`<div class="flex items-center gap-2">${n > 0 && button('save:' + name, `${n} ${n === 1 ? 'Change' : 'Changes'}`, 'h-7 shrink-0 rounded-lg px-2 text-xs text-base-500 transition hover:text-base-900 dark:text-base-400 dark:hover:text-base-0')}${button('save:' + name, 'Save', MAIN)}</div>`;
    }
    D.foot = (name) => ROWS[name] ? html`<div class="owui set-form set-foot">${footOf(name)}</div>`.text : '';
    function foot() { T.fill(document.querySelector('.set-foot'), footOf(page())); }

    // ── Changing a value ──

    function rowAt(hit) {
      const scope = hit.closest('[data-scope]').dataset.scope;
      return { row: ROWS[scope].find((row) => row.key === hit.dataset.key) || { page: scope, key: hit.dataset.key, value: '' }, values: valuesOf(scope) };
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
      else if (row.type === 'range') hit.nextElementSibling.textContent = value;
      else if (form) form.querySelector('[data-do="keep"]').disabled = missing(S.dialog);
      else foot();
      T.save();
    }
    const inForm = (type, selector, run) => T.on(document.body, type, `.set-form ${selector}`, run);
    inForm('click', '[data-key][role=switch]', (hit) => change(hit, T.flip(hit)));
    inForm('input', ':is(input, textarea, select)[data-key]', (hit) => change(hit, hit.value));
    inForm('click', '[data-do]', (hit, e) => { const [name, ...rest] = hit.dataset.do.split(':'); DO[name](rest.join(':'), hit, e); });
    inForm('input', '[data-entry]', (hit) => { const { name, i, key } = at(hit.dataset.entry); S.lists[name][i][key] = hit.value; foot(); changed('a:Interface', name); T.save(); });
    inForm('input', '[data-item]', (hit) => { const { name, i, key, list } = itemOf(hit.dataset.item); list[i][key] = hit.value === 'Select a model' ? '' : hit.value; T.save(); if (name === 'suggestions') suggested(); });
    inForm('input', '[data-draft]', (hit) => { S.editing.draft[hit.dataset.draft] = hit.value; T.save(); });
    // The words of a list: `*tags` are those of the model one edits, the others stand in the open dialog
    const wordsAt = (name) => { const box = name[0] === '*' ? S.editing.draft : S.dialog.draft, key = name.replace('*', ''); box[key] ||= []; return [box, key]; };
    function addWord(hit) {
      const word = hit.value.replace(/,$/, '').trim(), [box, key] = wordsAt(hit.dataset.words);
      if (!word) return;
      if (!box[key].includes(word)) box[key] = [...box[key], word];
      hit.value = '';
      repaint();
      document.querySelector(`.set-form [data-words="${hit.dataset.words}"]`)?.focus();
    }
    inForm('keydown', '[data-words]', (hit, e) => { if ((e.key === 'Enter' || e.key === ',') && !e.isComposing) { e.preventDefault(); addWord(hit); } });
    inForm('change', '[data-words]', addWord);
    inForm('click', '#model-list > [data-sort-item]', (row, e) => { if (!e.target.closest('button, [draggable]')) DO.openModel(row.dataset.sortItem, row, e); });

    // The parameters of chats, models and the defaults share their buttons (T.params)
    let ofParams = '';
    const paramsNow = () => ({ me: S.params.me, defaults: S.params.defaults, tasks: S.params.tasks, model: S.editing?.draft.params })[ofParams];
    T.onParams({
      addEventListener: (type, run) => document.body.addEventListener(type, (e) => { const box = e.target.closest?.('.set-form [data-params-of]'); if (box) { ofParams = box.dataset.paramsOf; run(e); } }),
      contains: () => true,
      querySelectorAll: (selector) => document.querySelectorAll(`[data-params-of="${ofParams}"] ${selector}`),
      querySelector: (selector) => document.querySelector(`[data-params-of="${ofParams}"] ${selector}`),
    }, paramsNow, (isDrawn) => { if (ofParams === 'defaults') S.unsaved = true; if (isDrawn) repaint(); else { foot(); T.save(); } });

    // ── Sorting by dragging, as SortableJS does it: the row moves along while one drags its handle ──

    const SORTED = {
      models(ids) { const rest = orderNow().length ? orderNow() : allModels().map((it) => it.id); S.sorting = [...ids, ...rest.filter((id) => !ids.includes(id))]; },
      banners(ids) { S.lists.banners.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); changed('a:Interface', 'banners'); },
    };
    let dragged = null;
    const idsIn = (box) => [...box.children].map((row) => row.dataset.sortItem).filter(Boolean);
    inForm('dragstart', '[data-sort-item] > * [draggable], [data-sort-item] > [draggable]', (handle, e) => {
      const row = handle.closest('[data-sort-item]'), at = row.getBoundingClientRect();
      dragged = { row, box: row.parentNode, was: idsIn(row.parentNode).join() };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', row.dataset.sortItem);
      e.dataTransfer.setDragImage?.(row, Math.max(0, e.clientX - at.left), Math.max(0, e.clientY - at.top));
      setTimeout(() => dragged?.row.classList.add('sort-moving'));
    });
    inForm('dragover', '[data-sort]', (box, e) => {
      if (dragged?.box !== box) return;
      e.preventDefault();
      const over = e.target.closest('[data-sort-item]');
      if (!over || over === dragged.row) return;
      const at = over.getBoundingClientRect(), after = e.clientY > at.top + at.height / 2, next = after ? over.nextElementSibling : over;
      if (next !== dragged.row && dragged.row.nextElementSibling !== next) box.insertBefore(dragged.row, next);
    });
    function dropped(e) {
      if (!dragged) return;
      const { row, box, was } = dragged, ids = idsIn(box);
      dragged = null;
      e.preventDefault();
      row.classList.remove('sort-moving');
      if (ids.join() === was) return;
      SORTED[box.dataset.sort](ids);
      repaint();
    }
    document.addEventListener('drop', dropped);
    document.addEventListener('dragend', dropped);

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
    const before = D.escape;
    D.escape = () => {
      if (before && before()) return true;
      if (chosenOnes.length && !S.dialog && page() === 'a:Models') { chosenOnes = []; repaint(); return true; }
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
Web Search in Chat ~ (Default / Always) ~ Set web search availability for new chats.
Prompt Autocompletion ~ + ~ Suggest completions while composing prompts.
Chat Direction ~ (Auto / LTR / RTL) ~ Choose automatic, left-to-right, or right-to-left text flow.
Landing Page Mode ~ (Default / Chat) ~ Choose whether the app opens to the default home or chat view.
Chat Background Image ~ (Upload) ~ Upload or reset the image shown behind chat content.
Chat Bubble UI ~ + ~ Render messages in compact bubble containers.
<Display the Username Instead of You in the Chat ~ - ~ Show your username label instead of You in chat bubbles.
Widescreen Mode ~ + ~ Use a wider chat layout on large displays.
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
Show Input Selections ~ + ~ Show selected tools, skills, filters, and capabilities beside the + menu. Hiding them preserves your selections.
Rich Text Input for Chat ~ + ~ Use the rich composer instead of a plain textarea.
>Show Formatting Toolbar ~ + ~ Show formatting controls in the rich text composer.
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
|Kokoro.js (Browser)|Kokoro.js Dtype ~ [Select dtype | fp32 | fp16 | q8 | q4] ~ Select the local model precision used by Kokoro.js.
Auto-Playback Response ~ - ~ Play assistant responses aloud automatically.
Speech Playback Speed ~ :1 ~ Adjust how quickly spoken responses are played.
# Voice
Set Voice ~ [/Default | $voices] ~ Choose the browser voice used for speech output.
Allow non-local voices ~ - ~ Include voices that are not provided by a local speech service.
== p:Profile
# Profile
{profile}
Name ~ "You ? Enter your name ~ Set the display name shown across your account.
Bio ~ = ? Share your background and interests ~ Add optional profile context visible where profiles are shown.
Gender ~ [/Prefer not to say | Male | Female | Custom] ~ Choose the gender value stored on your profile.
|Custom|Custom Gender ~ " ? Enter your gender
Birth Date ~ @ ~ Set the birth date saved with your profile.
Advanced ~ fold
>System Prompt ~ = ? Enter system prompt here ~ Set the default system prompt for new chats.
>Advanced Parameters ~ fold ~ Show or hide custom generation parameters.
>>{myParams}
>{variables}
# Password
Change Password ~ (Show / Hide) ~ Update the password used for email and password sign-in.
>{password}
# API keys
Secrets ~ (Show / Hide) ~ Show or hide sensitive account secrets.
>{apiKey}
== p:Personalization
# Personalization
Memory Experimental ~ + ~ You can personalize your interactions with LLMs by adding memories through the 'Add Memory' button below, making them more helpful and tailored to you.
{memories}
== p:Notifications
# Notifications
Browser Notifications ~ - ~ Allow browser notifications for completed responses.
Notification Sound ~ + ~ Play a sound when a response is ready.
>Notification sound style ~ [Chime | Soft | Bell | Tap] ~ Choose a sound and use the play button to preview it.
{targets}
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
Default Group ~ [None | $groups] ~ Group assigned to new users by default.
Login Form ~ + ~ Show email and password sign-in on the login page. Set up SSO or LDAP before disabling. Disabling also blocks local sign-ups; password API access is unchanged.
New Sign Ups ~ + ~ Allow new users to create accounts.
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
>Group Mapping ~ - ~ Map LDAP groups to Open WebUI groups.
>>Auto-Create Groups ~ - ~ Create missing groups from LDAP groups.
>>Group Attribute ~ "memberOf ? memberOf ~ LDAP attribute containing the user group memberships.
# OAuth / OIDC
{locked}
OAuth / OIDC ~ + ~ Allow users to authenticate with an OAuth / OIDC provider.
Provider Name ~ "SSO ? SSO ~ Display name shown for the OAuth provider.
Provider URL ~ "https://login.example.com/.well-known/openid-configuration ? https://accounts.google.com/.well-known/openid-configuration ~ OpenID discovery URL for this provider.
Client ID ~ "open-webui ? Enter Client ID ~ OAuth client identifier from the provider.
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
>Roles Claim ~ "roles ? roles ~ Claim containing provider roles.
>Admin Roles ~ "admin ? admin ~ Provider roles that grant admin access.
>Allowed Roles ~ "user, admin ? * ~ Provider roles allowed to sign in.
Group Mapping ~ - ~ Map OAuth claims to Open WebUI groups.
>Auto-Create Groups ~ - ~ Create missing groups from OAuth claims.
>Group Claim ~ "groups ? groups ~ Claim containing provider groups.
>Blocked Groups ~ " ? Comma-separated group names ~ Provider groups blocked from signing in.
Update Email ~ - ~ Refresh the account email from OAuth on sign-in.
Update Name ~ - ~ Refresh the account name from OAuth on sign-in.
Update Picture ~ - ~ Refresh the profile picture from OAuth on sign-in.
== a:Features
# Features
Notes ~ + ~ Allow users to create and manage notes.
Channels ~ + ~ Allow users to use channels for shared conversations.
>Encrypted channels ~ + ~ Allow temporary end-to-end encrypted chats in direct messages and private groups. Messages are not saved.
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
Apps ~ + ~ Allow admins to connect external apps to Open WebUI.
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
Tool Call Labels ~ + ~ Ask the model to include short labels for running and completed tool calls.
Programmatic Tool Calling Experimental ~ - ~ Let the model write a short program that calls its tools, so only the program's output returns to the chat. Saves tokens and model calls when a task needs many tool calls.
>Program Timeout (seconds) ~ #30 ~ Seconds a program may run, not counting time spent waiting on tools.
Visualization Prompt ~ = ? $prompt ~ Tool description sent to the model for the Visualizations built-in tool. Controls when and how it draws. Leave empty to use the default.
Tool Permissions Experimental ~ + ~ Show tool permission choices in the chat input menu.
>Auto permissions ~ + ~ Enable Auto and use it by default when no permission mode is selected. Existing explicit choices are preserved.
>>Engine ~ [Default | Decisions API]
>>|Decisions API|API Base URL ~ "https://api.openai.com/v1 ? https://api.openai.com/v1
>>|Decisions API|API Key ~ ' ? API Key
>>|Decisions API|Model ~ "gpt-6-luna
>>|Decisions API|Approval threshold ~ #0.5 ~ Ask at or above this probability (0–1).
>>Approval policy prompt ~ = ? $prompt ~ Instructions for deciding which tool calls need approval. Used by both engines. Leave empty to use the default policy.
Tool Search Experimental ~ - ~ Leave large tool definitions out of the request and let the model look them up on demand. Reduces prompt size when many tools are enabled.
>Search engine ~ [BM25 | Embeddings | Decisions API | Structured Outputs] ~ Choose how tools are matched to a search. Only the selected engine runs.
>|Embeddings| ~ note ~ Uses the embedding model of the Documents settings.
>|Structured Outputs|Model ~ [/Select a model | $models] ~ Connected model that scores each tool with a structured-output response, through its existing connection.
>|Decisions API|API Base URL ~ "https://api.openai.com/v1 ? https://api.openai.com/v1
>|Decisions API|API Key ~ ' ? API Key
>|Decisions API|Model ~ "gpt-6-luna
>|Decisions API,Structured Outputs|Relevance threshold ~ #0.5 ~ Minimum relevance probability (0–1).
>|Decisions API,Structured Outputs|Prompt ~ = ? $prompt ~ Instructions used to score each tool’s relevance. The search query and tool definition are supplied automatically. Leave empty to use the default.
>Defer Built-in Tools ~ + ~ Defer built-in tools like other tools. When off, built-in tools are always sent in full.
>List Deferred Tools ~ + ~ List deferred tools in the system prompt so models know what to search for. The prompt cache is reset whenever the set of deferred tools changes.
>Deferral Threshold (characters) ~ #400 ~ Tools whose definition is longer than this many characters are deferred.
>Always Loaded Tools ~ " ? e.g. jira_create_issue, github_* ~ Comma-separated tool names or glob patterns that are never deferred.
# Skills
Load selected skills on demand ~ + ~ Load selected and model-attached skills when needed instead of including instructions upfront. Explicit skill mentions still load immediately. Requires built-in skill tools; otherwise instructions load upfront.
Skill Read Limit ~ # ? Default ~ Maximum characters per skill read. Longer instructions open as a preview. Leave empty to use the default.
Skill Preview Length ~ # ? Default ~ Characters shown when instructions exceed the read limit. Cannot exceed that limit. Leave empty to use the default.
== a:System Model
# Model
{system}
Local System Model ~ [/Current Model | $models]
External System Model ~ [/Current Model | $models]
System Model Parameters ~ (Configure / Close)
>{taskParams}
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
Web Search Query Generation ~ + ~ Rewrite user requests into web-search queries.
Query Generation Model ~ [Default | $models] ~ $system
Query Generation Prompt ~ = ? $prompt ~ Shared prompt for retrieval and web-search query rewriting.
# Input
Autocomplete Generation ~ + ~ Suggest completions while users type chat messages.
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
Enable subagents ~ + ~ Allow the AI to delegate tasks to subagents. Each subagent creates a real chat with full tool access. Uses additional LLM calls.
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
|Default|PDF Extract Images (OCR) ~ - ~ Extract images from PDFs so OCR can process image-only pages.
|Default|PDF Loader Mode ~ [Page | Single] ~ Page mode creates one document per page. Single mode keeps pages together for chunking across boundaries.
|External|Document Loader URL ~ " ? Enter External Document Loader URL ~ External service endpoint used to load document content.
|External|API Key ~ ' ? Enter External Document Loader API Key ~ API key sent to the external document loader.
|External|Headers ~ = ? Enter additional headers in JSON format ~ Additional JSON headers sent to the external document loader.
|Tika|Tika Server URL ~ "http://tika:9998 ? Enter Tika Server URL ~ Tika server endpoint used for content extraction.
|Tika|Tika Server Version ~ [/Tika 3.x | Tika 4.x] ~ Select the Tika server API version.
|Docling|Docling Server URL ~ "http://docling:5001 ? Enter Docling Server URL ~ Docling service endpoint used for parsing.
|Docling|API Key ~ ' ? Enter Docling API Key ~ API key sent to Docling.
|Docling|API Timeout ~ #300 ? 300 ~ Maximum time in seconds to wait for Docling to convert a file.
|Docling|Parameters ~ = ? Enter additional parameters in JSON format ~ Additional Docling parameters in JSON format.
|Datalab Marker API|API Base URL ~ " ? Enter Datalab Marker API Base URL ~ Datalab Marker service endpoint used for document parsing.
|Datalab Marker API|API Key ~ ' ? Enter Datalab Marker API Key ~ API key used to authenticate with Datalab Marker.
|Datalab Marker API|Additional Config ~ = ? Enter JSON config (e.g., {"disable_links": true}) ~ JSON options passed to Marker for advanced parsing behavior.
|Datalab Marker API|Use LLM ~ - ~ Use an LLM to improve tables, forms, math, and layout detection.
|Datalab Marker API|Skip Cache ~ - ~ Skip cached Marker results and rerun inference.
|Datalab Marker API|Force OCR ~ - ~ Run OCR on all PDF pages, even pages with embedded text.
|Datalab Marker API|Paginate ~ - ~ Separate output by page with page markers.
|Datalab Marker API|Strip Existing OCR ~ - ~ Remove existing OCR text and rerun OCR when Force OCR is off.
|Datalab Marker API|Disable Image Extraction ~ - ~ Do not extract images from PDFs during Marker processing.
|Datalab Marker API|Format Lines ~ - ~ Format lines to detect inline math and styles.
|Datalab Marker API|Output Format ~ [Markdown | JSON | HTML] ~ Text output format returned by Marker.
|Document Intelligence|Endpoint ~ " ? Enter Document Intelligence Endpoint ~ Document Intelligence endpoint used for parsing.
|Document Intelligence|Key ~ ' ? Enter Document Intelligence Key ~ Credential used for Document Intelligence.
|Document Intelligence|Document Intelligence Model ~ "prebuilt-layout ? Enter Document Intelligence Model ~ Model name used by Document Intelligence.
|Mistral OCR|API Base URL ~ "https://api.mistral.ai/v1 ? Enter Mistral API Base URL ~ Mistral OCR service endpoint.
|Mistral OCR|API Key ~ ' ? Enter Mistral API Key ~ API key sent to Mistral OCR.
|Mistral OCR|Use Base64 ~ - ~ Send PDFs as base64 data URLs instead of uploading first.
|Mistral OCR|Parameters ~ = ? Enter additional parameters in JSON format ~ Additional Mistral OCR request parameters in JSON format, such as the model.
|PaddleOCR-vl|API Base URL ~ "http://localhost:8080 ? Enter PaddleOCR-vl API Base URL ~ PaddleOCR-vl service endpoint.
|PaddleOCR-vl|API Token ~ ' ? Enter PaddleOCR-vl API Token ~ API token sent to PaddleOCR-vl.
|MinerU|API Mode ~ [local | cloud] ~ Choose the local or cloud MinerU API mode.
|local|API URL ~ "http://localhost:8000 ? http://localhost:8000 ~ MinerU API endpoint for the selected mode.
|cloud|API URL ~ "https://mineru.net/api/v4 ? https://mineru.net/api/v4 ~ MinerU API endpoint for the selected mode.
|MinerU|API Key ~ ' ? Enter MinerU API Key ~ API key used for MinerU cloud mode.
|MinerU|API Timeout ~ #300 ? 60 ~ Maximum time in seconds to wait for MinerU API responses.
|MinerU|Parameters ~ = ? {"enable_ocr": false, "enable_formula": true, "enable_table": true, "language": "en"} ~ Advanced MinerU parsing parameters in JSON format.
|MinerU|File Extensions ~ "pdf ? pdf, docx, pptx, xlsx ~ Comma-separated extensions MinerU should handle.
Bypass Embedding and Retrieval ~ - ~ Use segmented retrieval for focused and relevant context. || Inject the entire content as context for comprehensive processing.
<Text Splitter ~ [Default (Character) | Token (Tiktoken) | Token (Transformers)] ~ Choose how extracted text is split before indexing.
<|Token (Transformers)|Tokenizer Model ~ " ? Enter Tokenizer Model ~ Tokenizer model used for transformer token splitting.
<Markdown Header Text Splitter ~ + ~ Split documents by markdown headers before character or token splitting.
<Chunk Size ~ #1024 ? Enter Chunk Size ~ Maximum size for each text chunk.
<Chunk Overlap ~ #100 ? Enter Chunk Overlap ~ Overlap preserved between neighboring chunks.
<>Chunk Min Size Target ~ #0 ? Enter Chunk Min Size Target ~ Merge chunks smaller than this threshold when possible. Set to 0 to disable merging.
# Embedding
<Embedding Model Engine ~ [Default (SentenceTransformers) | Ollama | OpenAI | Azure OpenAI] ~ Provider used to generate document embeddings.
<|OpenAI|API Base URL ~ "https://api.openai.com/v1 ? API Base URL ~ OpenAI-compatible embeddings endpoint.
<|OpenAI|API Key ~ ' ? API Key ~ API key for embedding requests.
<|Ollama|API Base URL ~ "http://host.docker.internal:11434 ? API Base URL ~ Ollama endpoint used for embeddings.
<|Ollama|API Key ~ ' ? API Key ~ Optional API key for Ollama requests.
<|Azure OpenAI|API Base URL ~ " ? API Base URL ~ Azure OpenAI endpoint used for embeddings.
<|Azure OpenAI|API Key ~ ' ? API Key ~ Azure OpenAI API key.
<|Azure OpenAI|Version ~ " ? Version ~ Azure OpenAI API version.
<|Default (SentenceTransformers)|Embedding Model ~ "sentence-transformers/all-MiniLM-L6-v2 ? Set embedding model (e.g. sentence-transformers/all-MiniLM-L6-v2) ~ $reindex
<|Ollama|Embedding Model ~ " ? Set embedding model ~ $reindex
<|OpenAI,Azure OpenAI|Embedding Model ~ "text-embedding-3-small ? Set embedding model (e.g. text-embedding-3-small) ~ $reindex
<Embedding Batch Size ~ #1 ~ Number of items processed per embedding batch.
<|!Default (SentenceTransformers)|Async Embedding Processing ~ + ~ Run embedding tasks concurrently to speed up processing.
<|!Default (SentenceTransformers)|Embedding Concurrent Requests ~ #0 ~ Maximum concurrent embedding requests. Set to 0 for unlimited.
<Advanced ~ fold
<>Query Prefix ~ " ? Optional ~ Prepended to search queries before embedding. Include any required trailing spaces.
<>Content Prefix ~ " ? Optional ~ Prepended to content before embedding. Include any required trailing spaces. Reindex existing data after changing this.
# Retrieval
<Full Text Threshold Type ~ [Default (Character) | Token (Tiktoken)] ~ Choose how file size is measured.
<|Token (Tiktoken)|Full Text Threshold (Tokens) ~ #50000 ~ Include the complete extracted text of each uploaded file up to this token count. Only larger files switch to retrieval; text is never truncated at this threshold. Set to 0 to always use retrieval. Explicit full-context selections still take priority. Counts are approximate for models that use another tokenizer.
<|!Token (Tiktoken)|Full Text Threshold (Characters) ~ #50000 ~ Include the complete extracted text of each uploaded file up to this character count. Only larger files switch to retrieval; text is never truncated at this threshold. Set to 0 to always use retrieval. Explicit full-context selections still take priority.
<Always Use Full Text ~ - ~ Include complete documents regardless of the full text threshold.
<<Hybrid Search ~ - ~ Combine semantic and keyword retrieval.
<<>Enrich Hybrid Search Text ~ - ~ Add filenames, titles, sections, and snippets to improve lexical recall.
<<>Reranking Engine ~ [Default (SentenceTransformers) | External | Decisions API] ~ Provider used to rerank hybrid search results.
<<>|External|API Base URL ~ " ? API Base URL ~ External reranker endpoint, or the Decisions API base URL.
<<>|Decisions API|API Base URL ~ "https://api.openai.com/v1 ? API Base URL ~ External reranker endpoint, or the Decisions API base URL.
<<>|External,Decisions API|API Key ~ ' ? API Key ~ API key sent to the external reranker.
<<>|!Decisions API|Reranking Model ~ " ? Set reranking model (e.g. BAAI/bge-reranker-v2-m3) ~ Model used to rerank retrieved results.
<<>|Decisions API|Reranking Model ~ "gpt-6-luna ? Set reranking model (e.g. BAAI/bge-reranker-v2-m3) ~ Model used to rerank retrieved results.
<<Reranking Batch Size ~ #32 ~ Number of results processed per reranking batch.
<<Top K ~ #10 ? Enter Top K ~ Maximum number of chunks passed to the model. With hybrid search, also the number of candidates retrieved per query for the reranker.
<<>Top K Reranker ~ #10 ? Enter Top K Reranker ~ Maximum number of chunks kept per query after reranking and passed to the model.
<<>Relevance Threshold ~ #0 ? Enter Score ~ Only return documents with a score greater than or equal to this value. Negative values are valid for rerankers that return raw scores outside the 0 to 1 range.
<<>BM25 Weight ~ (Custom / Default) ~ Balance semantic and lexical weighting for hybrid search.
<<>|Custom|Semantic to lexical ~ %0.5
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
Web Search ~ + ~ Allow users to search the web from chats.
>Web Search Confirmation ~ - ~ Require users to confirm before using Web Search.
>>Web Search Confirmation Content ~ =Your query will be sent to the configured web search provider. ~ Message shown before web search runs.
>Web Search Engine ~ [Select an engine | ollama_cloud | perplexity_search | searxng | yacy | google_pse | brave | brave_llm_context | kagi | mojeek | bocha | serpstack | serper | SERPHouse | serply | searchapi | serpapi | *DDGS | tavily | staan | jina | bing | exa | perplexity | microsoft_web_iq | sougou | firecrawl | external | yandex | youcom | linkup | openserp] ~ Choose the provider used for web search queries.
>|ollama_cloud|Ollama Cloud API Key ~ ' ? Enter Ollama Cloud API Key
>|perplexity_search|Perplexity Search API URL ~ "https://api.perplexity.ai/search ? Enter Perplexity Search API URL
>|perplexity_search|Perplexity API Key ~ ' ? Enter Perplexity API Key
>|searxng|Searxng Query URL ~ " ? Enter Searxng Query URL
>|searxng|Searxng search language (all, en, es, de, fr, etc.) ~ "all ? Enter Searxng search language (all, en, es, de, fr, etc.)
>|yacy|Yacy Instance URL ~ " ? Enter Yacy URL (e.g. http://yacy.example.com:8090)
>|yacy|Yacy Username ~ " ? Enter Yacy Username
>|yacy|Yacy Password ~ ' ? Enter Yacy Password
>|google_pse|Google PSE API Key ~ ' ? Enter Google PSE API Key
>|google_pse|Google PSE Engine Id ~ " ? Enter Google PSE Engine Id
>|brave,brave_llm_context|Brave Search API Key ~ ' ? Enter Brave Search API Key
>|brave_llm_context|Context Tokens ~ #8192 ~ Max tokens to retrieve (1024-32768, default 8192)
>|kagi|Kagi Search API Key ~ ' ? Enter Kagi Search API Key
>|mojeek|Mojeek Search API Key ~ ' ? Enter Mojeek Search API Key
>|bocha|Bocha Search API Key ~ ' ? Enter Bocha Search API Key
>|serpstack|Serpstack API Key ~ ' ? Enter Serpstack API Key
>|serper|Serper API Key ~ ' ? Enter Serper API Key
>|SERPHouse|SERPHouse API Key ~ ' ? Enter SERPHouse API Key
>|SERPHouse|SERPHouse Domain ~ "google.com ? Enter SERPHouse Domain
>|serply|Serply API Key ~ ' ? Enter Serply API Key
>|searchapi|SearchApi API Key ~ ' ? Enter SearchApi API Key
>|searchapi|SearchApi Engine ~ " ? Enter SearchApi Engine
>|serpapi|SerpApi API Key ~ ' ? Enter SerpApi API Key
>|serpapi|SerpApi Engine ~ " ? Enter SerpApi Engine
>|DDGS|DDGS Backend ~ [Auto (Random) | Bing | Brave | DuckDuckGo | Google | Grokipedia | Mojeek | Wikipedia | Yahoo | Yandex]
>|tavily|Tavily API Key ~ ' ? Enter Tavily API Key
>|tavily|Tavily Search Depth ~ [Ultra-fast | Fast | *Basic | Advanced]
>|staan|Staan API Key ~ ' ? Enter Staan API Key
>|staan|Market ~ "en-us ? Enter Market ~ Region and language of the search results, e.g. en-us.
>|staan|Max Snippets ~ #0 ~ Maximum extra snippets returned per result. Set to 0 to disable them.
>|jina|Jina API Base URL ~ " ? Enter Jina API Base URL
>|jina|Jina API Key ~ ' ? Enter Jina API Key
>|bing|Bing Search V7 Endpoint ~ "https://api.bing.microsoft.com/v7.0/search ? Enter Bing Search V7 Endpoint
>|bing|Bing Search V7 Subscription Key ~ ' ? Enter Bing Search V7 Subscription Key
>|exa|Exa API Key ~ ' ? Enter Exa API Key
>|exa|Max Content Length ~ # ? No limit ~ Maximum characters per Exa search result. Leave empty for no limit.
>|perplexity|Perplexity API Key ~ ' ? Enter Perplexity API Key
>|perplexity|Perplexity Model ~ "sonar ? Enter Perplexity Model
>|perplexity|Perplexity Search Context Usage ~ [Low | *Medium | High]
>|microsoft_web_iq|API Base URL ~ "https://api.microsoft.ai/v3 ? API Base URL
>|microsoft_web_iq|API Key ~ ' ? API Key
>|microsoft_web_iq|Language ~ "en ? Enter Language
>|sougou|Sougou Search API sID ~ ' ? Enter Sougou Search API sID
>|sougou|Sougou Search API SK ~ ' ? Enter Sougou Search API SK
>|firecrawl|Firecrawl API Base URL ~ "https://api.firecrawl.dev ? Enter Firecrawl API Base URL
>|firecrawl|Firecrawl API Key ~ ' ? Enter Firecrawl API Key
>|firecrawl|Firecrawl Timeout (s) ~ " ? Enter Firecrawl Timeout (s)
>|external|External Web Search URL ~ " ? Enter External Web Search URL
>|external|External Web Search API Key ~ ' ? Enter External Web Search API Key
>|yandex|Yandex Web Search URL ~ " ? Enter Yandex Web Search URL
>|yandex|Yandex Web Search API Key ~ ' ? Enter Yandex Web Search API Key
>|yandex|Yandex Web Search config ~ = ? Enter Yandex Web Search config
>|youcom|You.com API Key ~ ' ? Enter You.com API Key
>|linkup|Linkup API Key ~ ' ? Enter Linkup API Key
>|linkup|Parameters ~ = ? Enter additional parameters in JSON format
>|openserp|OpenSERP URL ~ "http://localhost:7000 ? Enter OpenSERP URL
>Search Result Count ~ "3 ? Search Result Count
>Concurrent Requests ~ "0 ? Concurrent Requests ~ Control result volume and parallel search requests.
>Fetch URL Content Length Limit ~ # ? No limit ~ Maximum characters to return from fetched URLs. Leave empty for no limit.
>Domain Filter List ~ " ? Enter domains separated by commas (e.g., example.com,site.org,!excludedsite.com) ~ Restrict or exclude domains using a comma-separated list.
Bypass Embedding and Retrieval ~ - ~ Use segmented retrieval for focused and relevant content extraction. || Inject the entire content as context for comprehensive processing.
>Bypass Web Loader ~ - ~ Use search results without fetching page contents.
Trust Proxy Environment ~ + ~ Use proxy environment variables to fetch page contents. || Fetch page contents without proxy environment variables.
# Loader
Web Loader Engine ~ [Default | playwright | firecrawl | tavily | exa | microsoft_web_iq | external] ~ Choose how web result pages are fetched and read.
|Default,exa|Timeout ~ " ? Timeout ~ Maximum time to wait while loading web content.
|Default,exa|Verify SSL Certificate ~ + ~ Validate SSL certificates when fetching web content.
|playwright|Playwright WebSocket URL ~ " ? Enter Playwright WebSocket URL
|playwright|Playwright Timeout (ms) ~ "10000 ? Enter Playwright Timeout
|firecrawl|Firecrawl API Base URL ~ "https://api.firecrawl.dev ? Enter Firecrawl API Base URL
|firecrawl|Firecrawl API Key ~ ' ? Enter Firecrawl API Key
|tavily|Tavily Extract Depth ~ "basic ? Enter Tavily Extract Depth
|tavily|Tavily API Key ~ ' ? Enter Tavily API Key
|exa|Exa API Key ~ ' ? Enter Exa API Key
|microsoft_web_iq|API Base URL ~ "https://api.microsoft.ai/v3 ? API Base URL
|microsoft_web_iq|API Key ~ ' ? API Key
|external|External Web Loader URL ~ " ? Enter External Web Loader URL
|external|External Web Loader API Key ~ ' ? Enter External Web Loader API Key
Concurrent Requests ~ "10 ? Concurrent Requests ~ Limit parallel web loader requests.
Youtube Language ~ "en ? Enter language codes ~ Preferred transcript language codes, separated by commas.
Youtube Proxy URL ~ " ? Enter proxy URL (e.g. https://user:password@host:port) ~ Proxy URL used for Youtube loader requests.
== a:Images & Videos
# Images
Image Generation ~ - ~ Allow users to generate images from prompts.
>Default Generation Model ~ [First available | $images] ~ Used when the chat or model doesn't pick an image model.
>Image Prompt Generation ~ + ~ Only for models using legacy function calling: rewrites the chat into an image prompt. With native function calling, the model writes the prompt itself.
Image Edit ~ - ~ Allow users to edit existing images.
>Default Edit Model ~ [First available | $images] ~ Used for edits when the chat or model doesn't pick an image model that can edit.
{images}
# Videos
Video Generation ~ - ~ Allow users to generate videos from prompts.
>Default Video Model ~ [First available | $videos] ~ Used when the chat or model doesn't pick a video model.
{videos}
== a:Audio
# Voice calls
Call mode ~ [Standard | Realtime]
|Realtime|Provider ~ [OpenAI / compatible | Azure OpenAI]
|Azure OpenAI|Authentication ~ [API Key | Microsoft Entra ID] ~ || Uses DefaultAzureCredential on the backend server, not the signed-in browser user. Configure a managed identity or Azure credentials on the server.
|OpenAI / compatible|API Base URL ~ "https://api.openai.com/v1 ? API Base URL
|OpenAI / compatible|API Key ~ ' ? API Key
|OpenAI / compatible|Voice Model ~ "gpt-realtime-2.1-mini ? gpt-realtime-2.1-mini
|Azure OpenAI|Azure OpenAI API Base URL ~ " ~ Use the full API base URL, for example https://<resource>.openai.azure.com/openai/v1.
|API Key|API Key ~ ' ? API Key
|Azure OpenAI|Realtime Deployment Name ~ "gpt-realtime-2.1-mini ? gpt-realtime-2.1-mini ~ Enter your Azure deployment name, which can differ from the model name. Choose a voice and transcription model supported by that deployment.
|Realtime|Voice ~ "marin ? marin
|Realtime|Input Transcription Model ~ "gpt-transcribe
|Realtime|Input Parameters ~ = ? Enter additional parameters in JSON format ~ Additional parameters for realtime audio input in JSON format.
|Realtime|Prompt Template ~ = ? $prompt
# Speech-to-Text
Speech-to-Text Engine ~ [Whisper (Local) | OpenAI | Web API | Deepgram | Azure AI Speech | MistralAI] ~ Choose the transcription provider used for audio input.
|!Web API|Supported MIME Types ~ " ? e.g., audio/wav,audio/mpeg,video/* (leave blank for defaults) ~ Comma-separated audio or video MIME types accepted for upload.
|OpenAI|API Base URL ~ "https://api.openai.com/v1 ? API Base URL
|OpenAI|API Key ~ ' ? API Key
|OpenAI|Request Format ~ [Multipart Upload | JSON Base64] ~ Select how audio is sent to the OpenAI-compatible endpoint.
|OpenAI|STT Model ~ "whisper-1 ? Select a model
|Deepgram|API Key ~ ' ? API Key
|Deepgram|STT Model ~ " ? Select a model (optional) ~ Leave model field empty to use the default model.
|Azure AI Speech|API Key ~ ' ? API Key
|Azure AI Speech|Azure Region ~ " ? e.g., westus (leave blank for eastus)
|Azure AI Speech|Language Locales ~ " ? e.g., en-US,ja-JP (leave blank for auto-detect)
|Azure AI Speech|Endpoint URL ~ " ? (leave blank to use commercial endpoint)
|Azure AI Speech|Max Speakers ~ " ? e.g., 3, 4, 5 (leave blank for default)
|MistralAI|API Base URL ~ "https://api.mistral.ai/v1 ? API Base URL
|MistralAI|API Key ~ ' ? API Key
|MistralAI|STT Model ~ " ? voxtral-mini-latest ~ Leave empty to use the default model (voxtral-mini-latest).
|MistralAI|Use Chat Completions API ~ - ~ Use /v1/chat/completions endpoint instead of /v1/audio/transcriptions for potentially better accuracy.
|Whisper (Local)|STT Model ~ "base ? Set whisper model ~ Open WebUI uses faster-whisper internally.
# Text-to-Speech
Text-to-Speech Engine ~ [Web API | Transformers (Local) | OpenAI | OpenAI Realtime | ElevenLabs | Azure AI Speech | MistralAI] ~ Choose the speech provider used for assistant audio output.
|OpenAI,OpenAI Realtime|API Base URL ~ "https://api.openai.com/v1 ? API Base URL
|OpenAI,OpenAI Realtime|API Key ~ ' ? API Key
|ElevenLabs|API Key ~ ' ? API Key
|Azure AI Speech|API Key ~ ' ? API Key
|Azure AI Speech|Azure Region ~ " ? e.g., westus (leave blank for eastus)
|Azure AI Speech|Endpoint URL ~ " ? (leave blank to use commercial endpoint)
|MistralAI|API Base URL ~ "https://api.mistral.ai/v1 ? API Base URL
|MistralAI|API Key ~ ' ? API Key
|Web API|TTS Voice ~ [/Default | $voices]
|Transformers (Local)|TTS Model ~ " ? CMU ARCTIC speaker embedding name ~ Open WebUI uses SpeechT5 and CMU Arctic speaker embeddings.
|OpenAI|TTS Voice ~ "alloy ? Select a voice
|OpenAI|TTS Model ~ "tts-1 ? Select a model
|OpenAI|Additional Parameters ~ = ? Enter additional parameters in JSON format ~ Enter additional OpenAI-compatible TTS request parameters as JSON.
|OpenAI Realtime|TTS Voice ~ "marin ? Select a voice
|OpenAI Realtime|TTS Model ~ "gpt-realtime-2.1-mini ? Select a model
|OpenAI Realtime|Prompt Template ~ = ? $prompt
|ElevenLabs,Azure AI Speech,MistralAI|TTS Voice ~ " ? Select a voice
|ElevenLabs|TTS Model ~ " ? Select a model
|MistralAI|TTS Model ~ "voxtral-mini-tts-2603 ? Select a model
|Azure AI Speech|Output format ~ " ? Select an output format
Response Splitting ~ [Punctuation | Paragraphs | None] ~ Control how message text is split for TTS requests. 'Punctuation' splits into sentences, 'paragraphs' splits into paragraphs, and 'none' keeps the message as a single string.
== a:Code Execution
# Code Execution
Enable Code Execution ~ + ~ Allow models to run generated code and return execution results.
>Code Execution Engine ~ [Select an engine | *pyodide | jupyter (Legacy)] ~ Choose the runtime used for generated code blocks. || Warning: Jupyter execution enables arbitrary code execution, posing severe security risks. Proceed with extreme caution.
>|jupyter (Legacy)|Jupyter URL ~ " ? Enter Jupyter URL ~ Connect code execution to a Jupyter server endpoint.
>|jupyter (Legacy)|Jupyter Auth ~ [None | Token | Password] ~ Select how Open WebUI authenticates with the Jupyter server.
>|Token|Jupyter Token ~ ' ? Enter Jupyter Token ~ Credentials used to authenticate with the Jupyter server.
>|Password|Jupyter Password ~ ' ? Enter Jupyter Password ~ Credentials used to authenticate with the Jupyter server.
>|jupyter (Legacy)|Code Execution Timeout ~ #60 ? e.g. 60 ~ Maximum runtime in seconds before execution is stopped.
# Code Interpreter
Enable Code Interpreter ~ + ~ Allow models to use the code interpreter tool during chats.
>Code Interpreter Engine ~ [Select an engine | *pyodide | jupyter (Legacy)] ~ Choose the runtime used by the code interpreter tool. || Warning: Jupyter execution enables arbitrary code execution, posing severe security risks. Proceed with extreme caution.
>|jupyter (Legacy)|Jupyter URL ~ " ? Enter Jupyter URL ~ Connect code interpreter to a Jupyter server endpoint.
>|jupyter (Legacy)|Jupyter Auth ~ [None | Token | Password] ~ Select how Open WebUI authenticates with the Jupyter server.
>|Token|Jupyter Token ~ ' ? Enter Jupyter Token ~ Credentials used to authenticate with the Jupyter server.
>|Password|Jupyter Password ~ ' ? Enter Jupyter Password ~ Credentials used to authenticate with the Jupyter server.
>|jupyter (Legacy)|Code Execution Timeout ~ #60 ? e.g. 60 ~ Maximum runtime in seconds before execution is stopped.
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
Model Defaults ~ fold ~ Set default capabilities, parameters, and prompt suggestions for models. Individual model settings can override these defaults.
>{modelDefaults}
Advanced ~ fold
>Cache Base Model List ~ - ~ Base Model List Cache speeds up access by fetching base models only at startup or on settings save, faster, but may not show recent base model changes.
== a:Integrations
# Tools
{connectors}
# Machines
{machines}
# Knowledge
{sources}
# Apps
{apps}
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
    // The team has written prompts of its own for the System Model
    ROWS['a:System Model'].forEach((row) => { if (row.hint === PROMPT) row.value = T.contents.systemPrompts[row.label] || ''; });
    // The defaults an admin sets for everyone are the same rows again, from Display on
    ROWS.defaults = ROWS['p:Preferences'].filter((row) => row.section !== 'Theme & Language' && row.type !== 'scale').map((row) => ({ ...row, page: 'defaults', more: '' }));
    // Whether a page has a setting of that name, for the search above the list of pages
    D.finds = (name, q) => {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean), all = [name, ...({ 'a:Interface': ['visible', 'defaults'], 'a:Models': ['capabilities'] }[name] || [])];
      return all.some((one) => (ROWS[one] || []).some((row) => row.label && words.every((word) => `${row.label} ${row.about || ''} ${name.slice(2)}`.toLowerCase().includes(word))));
    };
    let rebuilt = true;
    Object.keys(ROWS).filter((name) => /^[pa]:/.test(name)).forEach((name) => {
      D.pages[name] = () => {
        if (!rebuilt) { S.q = ''; S.editing = S.sorting = null; chosenOnes = []; }
        return html`<div class="owui set-form" data-scope="${name}">${pageRows(name)}</div>`.text;
      };
    });
    D.reopen();
    rebuilt = false;
    if (S.dialog) { if (S.dialog.type === 'search') search(S.dialog); else open(S.dialog); }
  },
});
