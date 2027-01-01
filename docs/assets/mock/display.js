// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The settings that change how everything looks, not only the chat: Font Family,
 * Accessibility Mode, Colors, Chat Background Image, the banners, the name of the
 * person, and what Settings > Features takes out of sight. search.js has their
 * rows, and says 'tdp:pref' after a change.
 *
 * T.has('Notes')     is this one of Settings > Features on? 'Library' is any of
 *                    Notes, Canvas and Artifacts
 * T.allowed('canvas', params)  and may one see this page? After a change of these
 *                    the window says 'tdp:features'
 * T.shown('Settings/Usage')    is this one of Settings > Interface > Visible controls on?
 * T.contrast()       is Accessibility Mode on?
 *
 * Accessibility Mode is Open WebUI's `highContrastMode`:
 * - its classes `high-contrast:...` and its rules for <html class="high-contrast">
 *   come with the others from scripts/mock-css.js
 * - where a component of Open WebUI asks for `$settings.highContrastMode` and picks
 *   other classes, SWAPS here has the element, those classes and the ones they
 *   replace. The markup of the other files is as without the mode. An element
 *   that changes while one looks has them itself, as data-hc and data-lc (T.toggle)
 * - in the rules written by hand, what is muted gets the colors that Open
 *   WebUI's muted classes get (`strengthen`). The rest of it is in the style here
 */
(() => {
  const MIX = {
    light: { 0: 0, 50: 2, 100: 6, 200: 8, 300: 15, 400: 23, 500: 31, 600: 49, 700: 58, 800: 68, 850: 73, 900: 80, 950: 84, 1000: 100 },
    dark: { 0: 100, 50: 97.5, 100: 92.5, 200: 90, 300: 81.25, 400: 71.25, 500: 61.25, 600: 38.75, 700: 27.5, 800: 15, 850: 8.75, 900: 0 },
  };
  const GRAY = { 50: 0.98, 100: 0.94, 200: 0.92, 300: 0.85, 400: 0.77, 500: 0.69, 600: 0.51, 700: 0.42, 800: 0.32, 850: 0.27, 900: 0.18, 950: 0.14 };
  const lines = (list, line) => Object.entries(list).map(([step, value]) => line(step, value)).join(' ');
  const mixes = (mode) => lines(MIX[mode], (step, share) => `--app-base-${step}: color-mix(in oklab, var(--app-fg) ${share}%, var(--app-bg));`);

  // For the rules of preview.js and the other files, which have no classes of Open WebUI's
  const CONTRAST = `
.high-contrast :is(.tab-x, .nav-chat-menu, .chat-menu-btn, .user-menu .clear) { width: 1.5rem; height: 1.5rem; }
.high-contrast.dark .side-scroll .side-item.active:not([data-page]) { background: rgb(255 255 255 / 0.06); }
.high-contrast.light :is(.side-item, .side-user, .brand-dot, .brand-bell, .panel-icon):hover:not(.active), .high-contrast.light .tdp-menu .mi:is(:hover, .hl) { background: var(--color-base-200); }
.high-contrast.dark :is(.side-item, .side-user, .brand-dot, .brand-bell, .panel-icon):hover:not(.active), .high-contrast.dark .tdp-menu .mi:is(:hover, .hl) { background: var(--color-base-800); }
.high-contrast .cc-sec[data-sec="system"] textarea { padding: 0.375rem 0.5rem; border: 1px solid color-mix(in oklab, var(--color-base-100) 50%, transparent); border-radius: 0.5rem; background: color-mix(in oklab, var(--color-base-50) 40%, transparent); }
.high-contrast.dark .cc-sec[data-sec="system"] textarea { border-color: color-mix(in oklab, var(--color-base-0) 4%, transparent); background: color-mix(in oklab, var(--color-base-0) 3%, transparent); }
/* A channel's message box is an editor there, and its hint stays quieter than that of a field */
.high-contrast.dark .ch-text::placeholder { color: var(--color-base-500); }
.high-contrast.light .ch-text::placeholder { color: var(--color-base-600); }
/* Library.svelte and Workspace.svelte, but not Playground.svelte; Dashboard.svelte and UsageChart.svelte; MarkdownTokens.svelte */
.high-contrast .page-view a[aria-current="page"] { text-decoration: underline 2px; text-underline-offset: 3px; }
.high-contrast .page-view[id*="playground"] a[aria-current="page"] { text-decoration: none; }
.high-contrast .tab-selected, .high-contrast [data-set^="only:"][aria-pressed="true"] { text-decoration: underline 2px; text-underline-offset: 6px; }
.high-contrast input.task-checkbox:checked ~ :is(p, .task-content) { opacity: 1; }
@media (max-width: 767px) {
  .high-contrast .tdp-menu .mi { min-height: 2.25rem; }
  .high-contrast main > nav .nav-btn { width: 2.25rem; height: 2.25rem; }
}`;

  const css = `${CONTRAST}
/* tailwind.css: one's own Colors make the palette, and gray-* is plain grey again */
:root:where(.own-colors) { ${lines(GRAY, (step, l) => `--color-gray-${step}: oklch(${l} 0 0);`)} }
:root:where(.own-colors.light) { ${mixes('light')} }
:root:where(.own-colors.dark) { ${mixes('dark')} --app-base-950: color-mix(in oklab, var(--app-bg), black 20%); --app-base-1000: color-mix(in oklab, var(--app-bg), black 60%); }

/* Chat.svelte's background lies behind the sidebar, the chat and the pages */
.chat-bg { position: absolute; inset: 0; pointer-events: none; }
:where(.app > .chat-bg ~ :is(.sidebar-panel, .sidebar-rail, .side-pane)) { z-index: 1; }

/* Navbar.svelte has the banners of an empty chat below it */
nav > .banners { position: absolute; top: calc(100% + 2px); left: 0; right: 0; font-size: 1rem; line-height: 1.5; }
nav:not(.is-new) > .banners, main.page-mode:not(.split) > nav > .banners { display: none; }
.banners a { text-decoration: none; }

/* The picture of the person, where it is not one of T.avatar's */
.initials :is(.side-user .avatar, .user-menu .who .avatar, .rail-avatar) { display: grid; place-items: center; font-size: 0.625rem; line-height: 1; color: #fff; }
.initials :is(.side-user .avatar, .user-menu .who .avatar, .rail-avatar)::after { content: var(--initials); }

/* What Settings > Features has switched off */
.no-user-status .status-dot, .no-notifications :is(.brand-bell, .side-inbox),
.no-channels [data-section-id="channels"], .no-folders [data-section-id="folders"],
.no-library :is(.side-pages, .rail-pins) [data-page="library"], .no-calendar :is(.side-pages, .rail-pins) [data-page="calendar"], .no-automations :is(.side-pages, .rail-pins) [data-page="automations"],
.no-tasks :is(.side-pages, .rail-pins) [data-page="tasks"], .no-teams [data-section-id="teams"],
.no-message-rating :is([data-do="good"], [data-do="bad"]), .no-community-sharing [data-community] { display: none !important; }
`;

  window.TDPMock.add({
    name: 'display',
    css,
    run(T) {
      const root = document.documentElement, app = document.querySelector('.app'), nav = document.querySelector('main > nav');
      const look = T.store('display', { picture: '', closed: [] });
      const settings = () => T.stored('search');
      const mode = () => (root.classList.contains('dark') ? 'dark' : 'light');

      // ── Font Family: utils/index.ts, setAppFontFamily ──

      function font() {
        const name = T.pref('Display/Font Family', 'Default') === 'Custom' ? T.pref('Display/', '').replace(/[\x00-\x1f\x7f]/g, '').trim() : '';
        if (name) root.style.setProperty('--app-font-family', `"${name.replace(/["\\]/g, '\\$&')}"`); else root.style.removeProperty('--app-font-family');
      }

      // ── Colors. They win over the palette of a theme, as they do with Theme Designer Pro: its
      // rule leaves out an <html> that has --app-bg. A theme's own CSS still comes after them ──

      const PALETTE = /^--(?:color-gray-\d+|app-base-\d+|app-bg|app-fg)$/;
      let held = null;  // the palette the page around has set, as long as they are on
      window.__tdpHold = (name, value) => { if (!held || !PALETTE.test(name)) return false; held[name] = value; return true; };
      // Another theme: its palette is in the page's own rules, so there is none to give back. Whether they are on
      window.__tdpForget = () => { if (held) held = {}; return !!held; };
      function colors() {
        const own = settings().colors?.[mode()], before = root.style.cssText;
        if (own && !held) {
          held = {};
          [...root.style].filter((name) => PALETTE.test(name)).forEach((name) => { held[name] = root.style.getPropertyValue(name); root.style.removeProperty(name); });
        }
        if (own) { root.style.setProperty('--app-bg', own.bg); root.style.setProperty('--app-fg', own.fg); }
        if (!own && held) {
          ['--app-bg', '--app-fg'].forEach((name) => root.style.removeProperty(name));
          Object.entries(held).forEach(([name, value]) => root.style.setProperty(name, value));
          held = null;
        }
        root.classList.toggle('own-colors', !!own);
        if (root.style.cssText !== before) window.dispatchEvent(new Event('tdp-palette'));
      }

      // ── Accessibility Mode ──

      // On a field that has its outline on the box around it, and on one that has none without the mode
      const FOCUS = 'focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-blue-500';
      const FIELD = 'rounded-lg border border-base-100/50 bg-base-50/40 px-2 py-1.5 text-base-700 outline-hidden transition-colors placeholder:text-base-300 focus:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700 dark:focus:border-blue-500';
      const BARE = 'bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700';
      const STRONG = 'text-base-700 hover:bg-base-200 hover:text-base-900 dark:text-base-300 dark:hover:bg-base-800 dark:hover:text-base-100';
      const WEAK = 'text-base-500 hover:bg-base-50/40 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-100';
      const PICKED = 'bg-base-200 dark:bg-base-800';
      const SWAPS = [
        // The sidebar: ChannelMenu, RecursiveFolder
        ['.side-channel [aria-label="Channel options"]', 'size-6', 'size-4.5'],
        ['.folder-row [data-unfold]', 'p-[0.3125rem]', 'p-1'],
        ['.folder-row [data-folder-menu], .folder-view [data-priority], .page-view .note-menu [data-more], [data-do^="fileMenu:"]', 'size-6', 'size-5'],
        // UserMessage, ResponseMessage
        ['.message-listitem .buttons', 'text-base-600 dark:text-base-500', 'text-base-600/80 dark:text-base-500/70'],
        ['.message-listitem .buttons > button', 'visible', 'hover-reveal'],
        ['.message-listitem .edit-form', FOCUS, ''],
        // MessageInput, FileItem, AttachWebpageModal, UserStatusModal
        ['[data-box="card"]', FOCUS + ' [&_.ProseMirror:focus-visible]:outline-none!', ''],
        ['[data-remove][aria-label="Remove File"]', '', 'hover-reveal transition'],
        ['label[for="webpage-url"]', 'text-base-800 dark:text-base-100', 'text-base-500'],
        ['#webpage-url, #status-message', FIELD, BARE],
        // Selector, ModelItem
        ['[aria-haspopup="listbox"].focus-ring', '', 'outline-hidden focus:outline-hidden'],
        ['[data-model][role="option"]', 'hover:bg-base-200 dark:hover:bg-base-800', 'hover:bg-base-50/40 dark:hover:bg-base-800/40'],
        ['[data-model][role="option"].bg-base-50\\/70', PICKED, 'bg-base-50/70 dark:bg-base-800/60'],
        ['[data-gear]', 'size-6 ' + STRONG, 'h-[1.375rem] w-5 ' + WEAK],
        ['[data-default]', 'inline-flex min-h-6 items-center', ''],
        // Library, Workspace, NoteEditor, AutomationEditor, SplitCreateButton, ModelEditor, PromptEditor
        ['.page-view a > .text-sm.opacity-60', '', 'opacity-60'],
        ['.page-view [aria-label="Back"].w-4', 'w-6', 'w-4'],
        ['[aria-label="Open create menu"]', 'w-6', 'w-5'],
        ['.page-view input:is([placeholder="Model Name"], [placeholder="Model ID"], [placeholder="Prompt Name"], [placeholder="command"])', 'min-h-6', ''],
        ['.page-view div:has(> [data-do="fold:json"]).opacity-30', '', 'opacity-30 hover:opacity-60 focus-within:opacity-60'],
        ['.page-view [data-do="expand"][data-fold]', 'inline-flex min-h-6 items-center px-1.5', ''],
        // Message (channels)
        ['.outline-blue-500\\/50', 'outline-blue-500', 'outline-blue-500/50'],
        // CalendarView, CalendarMiniMonth
        ['.page-view [role="presentation"].opacity-40', 'opacity-80', 'opacity-40'],
        ['.rounded-full.bg-blue-500.text-white', 'bg-blue-600', 'bg-blue-500'],
        ['[data-by].p-0\\.5', 'p-1.5', 'p-0.5'],
        // UserList
        ['.text-\\[\\#5e6ad2\\]', 'text-[#434eb8]', 'text-[#5e6ad2]'],
        ['.text-emerald-600', 'text-emerald-800', 'text-emerald-600'],
        // SearchModal, ArchivedChats, MemoryList, Checkbox
        ['[data-do^="unarchive:"], [data-do^="deleteChat:"]', 'p-[0.3125rem]', 'p-1'],
        ['[data-do^="edit:memories:"], [data-do^="dropMemory:"]', 'p-[0.3125rem]', 'p-1'],
        ['[role="checkbox"].outline-base-200', 'outline-base-600', 'outline-base-200 hover:outline-base-500'],
      ];
      T.contrast = () => high;
      // For a test: each of them is somewhere in the mock
      T.swaps = SWAPS.map(([selector]) => selector);

      let high = false;
      // Writes on new elements what SWAPS says of them
      function mark(box) {
        const fresh = new Set();
        SWAPS.forEach(([selector, hc, lc]) => within(box, selector).forEach((el) => {
          if (el.dataset.hc === undefined) { fresh.add(el); el.dataset.hc = el.dataset.lc = ''; }
          if (!fresh.has(el)) return;
          el.dataset.hc += ' ' + hc;
          el.dataset.lc += ' ' + lc;
        }));
      }
      function dress(el) {
        const put = (high ? el.dataset.hc : el.dataset.lc) || '', off = (high ? el.dataset.lc : el.dataset.hc) || '';
        el.classList.remove(...off.split(' ').filter(Boolean));
        el.classList.add(...put.split(' ').filter(Boolean));
      }
      const PARTS = '[data-hc], [data-lc]', within = (el, selector) => [...(el.matches(selector) ? [el] : []), ...el.querySelectorAll(selector)];

      // app.css: text and icons in base-300 to base-600 (Light) or base-400 to base-800 (Dark) are
      // base-700 or base-300 in this mode, and darker or lighter still under the mouse. Here each
      // such rule gets a second one right after it, so that a theme wins over both or neither
      const ONLY_LIGHT = /\.(?:tab-x|tab-new|nav-chat-menu|analytics-tab)\b/;  // `text-base-400` without a `dark:`
      const apart = (selectors) => selectors.split(/,(?![^()]*(?:\([^()]*\)[^()]*)*\))/).map((one) => one.trim());
      let strong = false;
      function strengthen() {
        if (strong) return;
        strong = true;
        const dark = mode() === 'dark', MUTED = dark ? [400, 800, 300] : [300, 600, 700], UNDER = dark ? [100, 700, 0] : [300, 800, 900];
        const more = (rule) => apart(rule.selectorText).map((one) => {
          const step = Number(rule.style.color.match(/^var\(--color-base-(\d+)\)$/)?.[1]), [from, to, now] = /:hover|\.hl\b/.test(one) ? UNDER : MUTED;
          if (!(step >= from && step <= to) || /^:where\(\.owui\)|^html|:disabled/.test(one) || (dark && ONLY_LIGHT.test(one))) return '';
          return `${one.replace(/(::[\w-]+)?$/, ':where(html.high-contrast *)$1')} { color: var(--color-base-${now}) ${rule.style.getPropertyPriority('color') && '!important'}; }`;
        }).filter(Boolean);
        const walk = (group) => {
          for (let i = group.cssRules.length - 1; i >= 0; i--) {
            const rule = group.cssRules[i];
            if (rule.selectorText) more(rule).forEach((text) => group.insertRule(text, i + 1));
            else if (rule.cssRules && !(rule instanceof CSSKeyframesRule)) walk(rule);
          }
        };
        [...document.styleSheets].filter((sheet) => !/^theme-/.test(sheet.ownerNode.id)).forEach(walk);
      }
      // Another mode: other steps are weak, and the sheets have the rules for those of the one before
      window.addEventListener('tdp-mode', () => {
        colors();
        if (!strong) return;
        for (const sheet of document.querySelectorAll('head > style:not([id^="theme-"])')) sheet.textContent = `${sheet.textContent}`;
        strong = false;
        if (high) strengthen();
      });
      function contrast() {
        const to = !!T.pref('Display/Accessibility Mode', false);
        if (to === high) return;
        high = to;
        if (high) strengthen();
        root.classList.toggle('high-contrast', high);
        mark(document.body);
        document.querySelectorAll(PARTS).forEach(dress);
      }

      // ── Chat Background Image: InterfaceSettings.svelte picks it, Chat.svelte shows it ──

      const LARGE = 1e6, SIDE = 1920;
      const dataUrl = (file) => new Promise((done, failed) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.onerror = failed; reader.readAsDataURL(file); });
      // It goes to the page around with everything else that has changed here, so a large one is made smaller
      async function smaller(file) {
        const url = await dataUrl(file);
        if (file.size <= LARGE) return url;
        const image = new Image();
        image.src = url;
        await image.decode();
        const scale = Math.min(1, SIDE / Math.max(image.naturalWidth, image.naturalHeight)), canvas = document.createElement('canvas');
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/webp', 0.85);
      }
      function picture() {
        let box = app.querySelector(':scope > .chat-bg');
        const url = T.folderPicture?.() || look.picture;
        if (!url) { box?.remove(); return; }
        if (!box) app.prepend(box = T.el(T.html`<div class="owui chat-bg" aria-hidden="true"><div class="pointer-events-none absolute top-0 start-0 w-full h-full bg-cover bg-center bg-no-repeat"></div><div class="pointer-events-none absolute top-0 start-0 w-full h-full bg-linear-to-t from-base-0/95 to-base-0/80 dark:from-base-900/90 dark:to-base-900/65 z-0"></div></div>`));
        box.firstElementChild.style.backgroundImage = `url("${url}")`;
      }
      // Its button: Upload, or Reset while there is one. `done` draws the row again
      T.picture = {
        url: () => look.picture,
        smaller,
        draw: picture,
        name: () => (look.picture ? 'Reset' : 'Upload'),
        press(done) {
          const set = (to) => { look.picture = to; picture(); T.save(); window.dispatchEvent(new Event('tdp:picture')); done(); };
          if (look.picture) set(''); else T.picture.choose(set);
        },
        // Asks for a file, and gives its address to `set`
        choose(set) {
          const field = T.el(T.html`<input type="file" accept="image/*" hidden>`);
          field.addEventListener('change', () => {
            const file = field.files[0];
            field.remove();
            if (file && ['image/gif', 'image/webp', 'image/jpeg', 'image/png'].includes(file.type)) smaller(file).then(set, () => {});
          });
          // In the page, as Firefox may otherwise forget it while the dialog is open
          document.body.append(field);
          field.click();
        },
      };

      // ── Banners: common/Banner.svelte ──

      const KINDS = {
        Info: 'bg-blue-500/20 text-blue-700 dark:text-blue-200',
        Success: 'bg-green-500/20 text-green-700 dark:text-green-200',
        Warning: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-200',
        Error: 'bg-red-500/20 text-red-700 dark:text-red-200',
      };
      const fade = (el, from, to) => el.animate([{ opacity: from }, { opacity: to }], { duration: 300, delay: 100, fill: to ? 'backwards' : 'both' }).finished;
      // Its line breaks are <br> before it is read as Markdown, so it is one line of it. Of HTML
      // the usual few tags count
      function said(text) {
        const [, head, rest] = text.trim().replace(/\n/g, '<br>').match(/^(#{1,6} +)?(.*)$/), tag = head ? 'h' + head.trim().length : 'p';
        const inside = window.__tdpDraw.marks(rest).replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/&lt;(\/?(?:b|strong|i|em|u|s|code|small)|br ?\/?)&gt;/g, '<$1>');
        return `<${tag}>${inside}</${tag}>`;
      }
      const forgotten = [];  // closed without Remember Dismissal
      function banners() {
        const list = (settings().lists?.banners || []).filter((it) => it.text.trim() && !forgotten.includes(it.id) && !(it.on && look.closed.includes(it.id)));
        let box = nav.querySelector(':scope > .banners');
        if (!list.length && !box) return;
        if (!box) nav.append(box = T.el(T.html`<div class="banners owui h-fit"><div class="flex flex-col gap-1 w-full max-h-28 overflow-y-auto overscroll-contain md:max-h-none md:overflow-visible"></div></div>`));
        const rows = box.firstElementChild, key = (it) => [it.type, it.text].join('\n');
        [...rows.children].forEach((row) => { if (!list.some((it) => it.id === row.dataset.banner) && !row.inert) row.remove(); });
        list.forEach((it, i) => {
          const old = [...rows.children].find((row) => row.dataset.banner === it.id);
          // Moved without need, it would stop on its way in
          if (old?.dataset.said === key(it)) { if (rows.children[i] !== old) rows.insertBefore(old, rows.children[i] || null); return; }
          const row = T.el(T.html`<div class="px-[11px] rounded-lg no-drag-region top-0 start-0 end-0 py-1 flex justify-center items-center relative border border-transparent text-base-800 dark:text-gary-100 bg-transparent backdrop-blur-xl z-30" data-banner="${it.id}"><div class="flex flex-col md:flex-row md:items-center flex-1 text-sm w-fit gap-1.5"><div class="flex justify-between self-start"><div class="text-xs font-normal ${KINDS[it.type]} w-fit px-2 rounded-sm uppercase line-clamp-1 me-0.5">${it.type}</div></div><div class="flex-1 text-xs text-base-700 dark:text-base-0 max-h-60 overflow-y-auto">${T.raw(said(it.text))}</div></div><div class="flex self-start"><button type="button" class="-mt-1 -mb-2 -translate-y-[1px] ms-1.5 me-1 text-base-400 dark:hover:text-base-0" aria-label="Close Banner">&times;</button></div></div>`);
          row.dataset.said = key(it);
          if (old) old.replaceWith(row); else { rows.insertBefore(row, rows.children[i] || null); fade(row, 0, 1); }
        });
      }
      T.on(nav, 'click', '[aria-label="Close Banner"]', (button) => {
        const row = button.closest('[data-banner]'), it = settings().lists.banners.find((one) => one.id === row.dataset.banner);
        (it.on ? look.closed : forgotten).push(it.id);
        T.save();
        row.inert = true;
        fade(row, 1, 0).then(() => row.remove());
      });

      // ── Settings > Features, where an admin loses them as well ──

      const GROUP = { Folders: 'Chats', Memories: 'Chats', 'Message Rating': 'Chats', 'Community Sharing': 'Chats', Notifications: 'Notifications' };
      T.has = (name) => (name === 'Library' ? ['Notes', 'Canvas', 'Artifacts'].some(T.has) : !!T.pref(`${GROUP[name] || 'Features'}/${name}`, true, 'a:Features'));
      const NEEDS = { library: 'Library', canvas: 'Canvas', artifact: 'Artifacts', channel: 'Channels', calendar: 'Calendar', automations: 'Automations', tasks: 'Tasks', task: 'Tasks', comments: 'Comments' };
      T.allowed = (page, params) => !NEEDS[page] || T.has(page === 'library' && params.note ? 'Notes' : NEEDS[page]);
      // Settings > Interface > Visible controls: T.shown('Settings/Widescreen Mode')
      T.shown = (name) => !!T.pref(name, true, 'visible');
      let without = 'true';
      function features() {
        const off = ['Library', 'Notes', 'Canvas', 'Artifacts', 'Channels', 'Encrypted channels', 'Apps', 'Calendar Subscriptions', 'Calendar Publishing', 'CalDAV Calendars', 'Automation Webhooks', 'Tether', 'Calendar', 'Automations', 'Tasks', 'Teams', 'Comments', 'User Status', 'Notifications', 'Folders', 'Memories', 'Message Rating', 'Community Sharing'].filter((name) => !T.has(name)), now = off.join() + T.shown('Settings/Usage');
        if (now === without) return;
        without = now;
        [...root.classList].filter((name) => name.startsWith('no-')).forEach((name) => root.classList.remove(name));
        off.forEach((name) => root.classList.add('no-' + name.toLowerCase().replace(/ /g, '-')));
        window.dispatchEvent(new Event('tdp:features'));
      }

      // ── The name in Settings > Profile, wherever an element has data-me ──

      const name = () => T.pref('Profile/Name', 'You', 'p:Profile').trim() || 'You';
      const call = (el) => {
        if (el.textContent !== name()) el.textContent = name();
        const row = el.closest('.side-user');
        if (row) row.setAttribute('aria-label', `${name()}, User menu`);
      };
      // generateInitialsImage: the first and the last word, and only the first in Chinese, Japanese and Korean
      T.initials = () => {
        const all = name().split(/\s+/).map((word) => [...word][0]), cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(all[0]);
        return (cjk || all.length < 2 ? all[0] : all[0] + all.at(-1)).toUpperCase();
      };
      function face() {
        root.classList.toggle('initials', !!settings().face);
        if (settings().face) root.style.setProperty('--initials', `"${T.initials().replace(/["\\]/g, '')}"`); else root.style.removeProperty('--initials');
      }

      function update() {
        font();
        colors();
        contrast();
        picture();
        banners();
        features();
        face();
        document.querySelectorAll('[data-me]').forEach(call);
      }
      update();
      window.addEventListener('tdp:pref', update);
      new MutationObserver((changes) => changes.forEach(({ type, target, addedNodes }) => {
        if (type === 'attributes') dress(target);
        else addedNodes.forEach((el) => {
          if (el.nodeType !== 1) return;
          if (high) mark(el);
          within(el, PARTS).forEach(dress);
          within(el, '[data-me]').forEach(call);
        });
      })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-hc', 'data-lc'] });
    },
  });
})();
