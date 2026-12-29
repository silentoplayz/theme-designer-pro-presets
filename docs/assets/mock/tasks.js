// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Tasks, after components/tasks/ and the comments of Open WebUI 0.14.3: the list and
 * the board, the page of one task, and the dialogs for a new one and for a folder's statuses.
 *
 * T.tasks.view('folder:theme-work') is the list of a folder, for its page (places.js).
 * After every change the window says 'tdp:tasks'.
 */
window.TDPMock.add({
  name: 'tasks',
  icons: (() => {
    const lines = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
    return {
      'task:list': lines('<path d="M8 6H20"></path><path d="M4 6.01L4.01 5.99889"></path><path d="M4 12.01L4.01 11.9989"></path><path d="M4 18.01L4.01 17.9989"></path><path d="M8 12H20"></path><path d="M8 18H20"></path>'),
      'task:board': lines('<rect x="3" y="3" width="6" height="6" rx="1"></rect><rect x="15" y="3" width="6" height="6" rx="1"></rect><rect x="3" y="15" width="6" height="6" rx="1"></rect><rect x="15" y="15" width="6" height="6" rx="1"></rect>'),
      'task:nobody': '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clip-rule="evenodd"></path></svg>',
      'task:due': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"></path></svg>',
      'task:tag': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M4 12 L8 7 H21 V17 H8 L4 12 Z"></path><circle cx="10" cy="12" r="0.75" fill="currentColor"></circle></svg>',
      'task:clock': lines('<circle cx="12" cy="12" r="10"></circle><path d="M12 6V12H16.5"></path>'),
      'task:copy': lines('<path d="M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20Z"></path><path d="M15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9"></path>'),
      'task:trash': lines('<path d="M20 9L18.005 20.3463C17.8369 21.3026 17.0062 22 16.0353 22H7.96474C6.99379 22 6.1631 21.3026 5.99496 20.3463L4 9"></path><path d="M21 6H15.5M3 6H8.5M8.5 6V4C8.5 3.44772 8.94772 3 9.5 3H14.5C15.0523 3 15.5 3.44772 15.5 4V6M8.5 6H15.5"></path>'),
    };
  })(),
  css: `
/* The headings of the groups let the page behind them through, as in TaskList.svelte */
.group-header { background: color-mix(in oklab, var(--color-base-50) 80%, transparent); }
.dark .group-header { background: color-mix(in oklab, var(--color-base-850) 60%, transparent); }
@media (hover: hover) { :is([data-tasks], [data-task]) .tag-add { opacity: 0; } }
:is([data-task-row]:is(:hover, :focus-within), [data-tags-shown]) .tag-add { opacity: 1; }
.task-emoji { display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem; line-height: 1; }
/* CommentItem.svelte: a comment is smaller than a chat */
.comment-text.comment-text { max-width: none; font-size: 0.8125rem; line-height: 1.25rem; }
.owui .comment-text.comment-text p { margin-block: 0; font-size: inherit; line-height: 1.25rem; }
/* The editor there keeps an empty line under a list */
[data-description]:has(> :not(p):last-child)::after { content: ''; display: block; height: calc(1.625em + 4px); }
.comment-text > :first-child { margin-top: 0; }
.comment-text > :last-child { margin-bottom: 0; }
`,
  run(T) {
    const { html, raw, icon, el, fill, on } = T;
    const body = document.body, MINUTE = 6e4, DAY = 864e5;
    const PEOPLE = T.people;

    // ── Dates, as utils/tasks.ts and utils/index.ts write them ──

    const say = (at, options) => new Date(at).toLocaleString('en-US', options).replace(/\s/g, ' ');
    const iso = (at) => { const d = new Date(at), pad = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
    const ahead = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return iso(d); };
    const sayDue = (due) => { const d = new Date(due + 'T00:00'); return say(d, { month: 'short', day: 'numeric', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); };
    const shortDate = (at) => (iso(at) === iso(Date.now()) ? say(at, { hour: 'numeric', minute: '2-digit' }) : say(at, new Date(at).getFullYear() === new Date().getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', year: 'numeric' }));
    const fullDate = (at) => say(at, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    // Day.js: '2 days', 'an hour', 'a few seconds'
    function elapsed(at) {
      const s = Math.max(0, (Date.now() - at) / 1000), m = Math.round(s / 60), h = Math.round(s / 3600), d = Math.round(s / 86400), months = Math.round(d / 30.44);
      return s < 45 ? 'a few seconds' : s < 90 ? 'a minute' : m < 45 ? `${m} minutes` : m < 90 ? 'an hour' : h < 22 ? `${h} hours` : h < 36 ? 'a day' : d < 26 ? `${d} days` : d < 46 ? 'a month' : d < 320 ? `${months} months` : d < 548 ? 'a year' : `${Math.round(d / 365)} years`;
    }
    const ago = (at) => elapsed(at) + ' ago';
    const elapsedShort = (at) => { const s = Math.max(0, Math.floor((Date.now() - at) / 1000)); return s < 60 ? s + 's' : s < 3600 ? Math.floor(s / 60) + 'm' : s < 86400 ? Math.floor(s / 3600) + 'h' : Math.floor(s / 86400) + 'd'; };

    // ── Statuses and priorities ──

    const STATUSES = [{ id: 'backlog', name: 'Backlog', glyph: 'backlog', color: 'gray' }, { id: 'todo', name: 'To do', glyph: 'todo', color: 'gray' }, { id: 'in_progress', name: 'In progress', glyph: 'in_progress', color: 'amber' }, { id: 'done', name: 'Done', glyph: 'done', color: 'violet' }, { id: 'canceled', name: 'Canceled', glyph: 'canceled', color: 'gray' }];
    const WAITING = { id: 'waiting', name: 'Waiting', glyph: 'waiting', color: 'blue' };
    // Lists across folders group by these, in the order of the work. null is a status without a category
    const ORDER = ['backlog', 'todo', 'in_progress', 'waiting', 'done', 'canceled', null];
    const category = (glyph) => [...STATUSES, WAITING].find((s) => s.glyph === glyph) || { id: 'none', name: 'No category' };
    const PRIORITIES = [['', 'No priority'], ['urgent', 'Urgent'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']];
    const RANK = ['', 'low', 'medium', 'high', 'urgent'];
    const priorityName = (id) => PRIORITIES.find(([p]) => p === id)[1];
    const COLORS = ['gray', 'blue', 'violet', 'pink', 'red', 'amber', 'green', 'teal'];
    const TONES = { gray: 'text-gray-400 dark:text-gray-500', blue: 'text-blue-500', violet: 'text-violet-500', pink: 'text-pink-500', red: 'text-red-500', amber: 'text-amber-500', green: 'text-green-500', teal: 'text-teal-500' };
    const DOTS = { gray: 'bg-gray-400 dark:bg-gray-500', blue: 'bg-blue-500', violet: 'bg-violet-500', pink: 'bg-pink-500', red: 'bg-red-500', amber: 'bg-amber-500', green: 'bg-green-500', teal: 'bg-teal-500' };
    const DASHED = 'border border-dashed border-base-400 dark:border-base-500';

    const folders = () => T.stored('places:folders').list || [];
    const folderOf = (id) => folders().find((f) => f.id === id) || { id, name: '' };
    const statusesOf = (folder) => { const own = folderOf(folder).statuses || []; return own.length ? own : STATUSES; };
    const statusOf = (t) => statusesOf(t.folder).find((s) => s.id === t.status) || { id: t.status, name: t.status };
    const glyphOf = (t) => statusOf(t).glyph || null;
    // The status of another folder that stands for the same, or else its first one to do
    const matching = (list, glyph) => (list.find((s) => s.glyph === glyph) || list.find((s) => s.glyph === 'todo') || list[0]).id;
    const isOpen = (t) => !['done', 'canceled'].includes(glyphOf(t));
    const isLate = (t) => !!t.due && t.due < iso(Date.now()) && isOpen(t);

    const emoji = (sign, cls) => html`<span class="task-emoji shrink-0 ${cls}">${sign}</span>`;
    function statusIcon(s, cls = 'size-3.5') {
      const WHITE = 'stroke="var(--color-white)" stroke-width="1.5" stroke-linecap="round"';
      if (s.icon) return emoji(s.icon, cls);
      if (!s.glyph) return raw(`<svg class="shrink-0 text-base-300 dark:text-base-600 ${cls}" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M4.25 7h5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg>`);
      const full = { done: 'M4.4 7.2 6.1 8.9 9.6 5.4', canceled: 'M5 5l4 4M9 5 5 9' }[s.glyph], part = { in_progress: 'M7 4a3 3 0 0 1 0 6z', waiting: 'M7 4a3 3 0 1 1-3 3h3z' }[s.glyph];
      return raw(`<svg class="shrink-0 ${TONES[s.color] || TONES.gray} ${cls}" viewBox="0 0 14 14" fill="none" aria-hidden="true">${full
        ? `<circle cx="7" cy="7" r="6.25" fill="currentColor"></circle><path d="${full}" ${WHITE} stroke-linejoin="round"></path>`
        : `<circle cx="7" cy="7" r="5.75" stroke="currentColor" stroke-width="1.5"${s.glyph === 'backlog' ? ' stroke-dasharray="1.6 1.8"' : ''}></circle>${part ? `<path d="${part}" fill="currentColor"></path>` : ''}`}</svg>`);
    }
    function priorityIcon(p, cls = 'size-3.5') {
      const level = RANK.indexOf(p);
      return raw(`<svg class="shrink-0 ${cls}" viewBox="0 0 16 16" fill="none" aria-hidden="true">${level === 4
        ? '<rect x="1.5" y="1.5" width="13" height="13" rx="3.5" class="fill-orange-500"></rect><path d="M8 4.75v4" stroke="white" stroke-width="1.75" stroke-linecap="round"></path><circle cx="8" cy="11.25" r="1" fill="white"></circle>'
        : level > 0 ? [0, 1, 2].map((bar) => `<rect x="${2 + bar * 4.5}" y="${10 - bar * 3.5}" width="3" height="${4 + bar * 3.5}" rx="1" class="${bar < level ? 'fill-base-600 dark:fill-base-300' : 'fill-base-200 dark:fill-base-700'}"></rect>`).join('')
          : '<path d="M2.5 8h2M7 8h2M11.5 8h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="text-base-300 dark:text-base-600"></path>'}</svg>`);
    }
    const folderIcon = (f) => (f && f.icon ? emoji(f.icon, 'size-3.5') : icon('auto:folder', 'size-3.5 shrink-0'));
    const face = (who, cls = 'size-4') => (who ? T.avatar(who, `${cls} shrink-0`) : html`<span class="flex ${cls} shrink-0 items-center justify-center rounded-full border border-dashed border-base-300 text-base-400 dark:border-base-600 dark:text-base-500">${icon('task:nobody', 'size-2.5')}</span>`);

    // ── The tasks ──

    const st = T.store('tasks', {
      list: T.contents.tasks.map((t) => {
        const now = Date.now(), at = (minutes) => now - minutes * MINUTE, status = { in_progress: 'To do', canceled: 'To do' }[t.status] || 'In progress', { md, age, ...rest } = t;
        const comment = (c, i) => ({ id: `${t.id}-${i}`, who: c.who, at: at(c.age), body: T.library.toHtml(c.text), reacts: [], replies: (c.replies || []).map((r, n) => comment(r, `${i}-${n}`)) });
        return {
          ...rest, body: T.library.toHtml(md), at: at(age), made: at(t.made), since: at(t.since), due: t.due === null ? '' : ahead(t.due), chats: [], comments: t.comments.map(comment),
          history: t.since < t.made ? [{ who: t.for || t.by, at: at(t.since), from: status, to: t.status }] : [],
        };
      }),
      look: { view: 'list', group: 'status', columns: 'status', rows: 'none', sort: 'priority', up: false, empty: false, priority: true },
      folded: {}, seen: {}, colors: {}, tab: 'assigned', folder: '', next: 1, form: null, statuses: null, reply: null,
    });
    const look = st.look;
    const find = (id) => st.list.find((t) => t.id === id);
    const numberIn = (folder) => Math.max(0, ...st.list.filter((t) => t.folder === folder).map((t) => t.number)) + 1;
    const slug = (tag) => tag.toLowerCase().replace(/ /g, '_');
    const tagColor = (tag) => st.colors[slug(tag)] || COLORS[new TextEncoder().encode(slug(tag)).reduce((a, b) => a + b, 0) % COLORS.length];
    const tagDot = (tag) => DOTS[tagColor(tag)];

    // Changes a task, writes down who did what, and shows it wherever the task is on screen
    function change(t, changes) {
      const now = Date.now(), says = {
        status: (to) => ({ from: statusOf(t).name, to }),
        priority: (to) => (to ? `set priority to ${priorityName(to)}` : 'removed the priority'),
        for: (to) => (to ? `assigned to ${to}` : 'removed the assignee'),
        due: (to) => (to ? `set the due date to ${sayDue(to)}` : 'removed the due date'),
        title: (to) => `renamed to ${to}`,
        folder: (to) => `moved to ${folderOf(to).name}`,
      };
      const changed = Object.entries(changes).filter(([key, value]) => String(t[key]) !== String(value));
      if (!changed.length) return;
      changed.forEach(([key, value]) => {
        const said = says[key] && says[key](value);
        if (said) t.history.push({ who: T.me, at: now, ...(typeof said === 'string' ? { text: said } : said) });
        if (key === 'status') t.since = now;
        if (key === 'folder') { const glyph = glyphOf(t); t.number = numberIn(value); t.folder = value; if (!statusesOf(value).some((s) => s.id === t.status)) t.status = matching(statusesOf(value), glyph); }
        t[key] = value;
      });
      t.at = now;
      changedNow();
    }
    // The row that a key opened a list for gets the focus back once it is drawn anew
    let back = '';
    function changedNow() {
      T.save();
      document.querySelectorAll('[data-tasks]').forEach((root) => refresh(root));
      document.querySelectorAll('[data-task]').forEach((page) => refreshPage(page));
      window.dispatchEvent(new Event('tdp:tasks'));
      if (back) { const row = [...document.querySelectorAll(`[data-task-row="${back}"]`)].find((r) => r.offsetParent); back = ''; if (row) row.focus(); }
    }

    // ── What the lists of a task's fields hold ──

    const CONTROL = (labeled) => `flex shrink-0 items-center gap-1.5 rounded-md transition-colors ${labeled ? 'h-6 px-1 text-xs hover:text-base-900 dark:hover:text-base-0' : 'size-5 justify-center hover:bg-base-100 dark:hover:bg-base-800'}`;
    const ROW = 'flex h-[1.6875rem] w-full items-center gap-2 rounded-xl px-2 text-start text-[0.8125rem] outline-hidden hover:bg-base-50/60 focus-visible:bg-base-50/60 dark:hover:bg-base-800/60 dark:focus-visible:bg-base-800/60';
    const LINE = raw('<hr class="my-0.5 border-base-50/30 dark:border-base-800/30">');
    const TYPED = 'min-w-0 flex-1 bg-transparent text-[0.8125rem] outline-none placeholder:text-base-400 dark:placeholder:text-base-500';
    const tick = (on) => on && icon('check', 'size-3! shrink-0');

    const statusButton = (t, labeled) => {
      const s = statusOf(t), name = labeled && !t.folder ? 'To do' : s.name, sign = statusIcon(s);
      if (!t.folder) return html`<span class="flex shrink-0 items-center gap-1.5"><span class="flex size-5 items-center justify-center">${sign}</span><span class="truncate text-xs">${name}</span></span>`;
      return html`<button type="button" class="${CONTROL(labeled)}" aria-haspopup="menu" aria-label="Status for ${t.title || 'New task'}: ${name}" ${labeled ? '' : html`data-tip="${name} · ${elapsed(t.since)}"`} data-pick="status">${sign}${labeled && html`<span class="truncate">${name}</span>`}</button>`;
    };
    const priorityButton = (t, labeled) => html`<button type="button" class="${CONTROL(labeled)}" aria-haspopup="menu" aria-label="Priority for ${t.title || 'New task'}: ${priorityName(t.priority)}" ${labeled ? '' : html`data-tip="${priorityName(t.priority)}"`} data-pick="priority">${priorityIcon(t.priority)}${labeled && html`<span class="truncate">${priorityName(t.priority)}</span>`}</button>`;
    const personButton = (t, labeled) => html`<button type="button" class="min-w-0 ${CONTROL(labeled)}" aria-haspopup="dialog" aria-label="Assignee: ${t.for || 'Unassigned'}" ${labeled ? '' : html`data-tip="${t.for || 'Unassigned'}"`} data-pick="for">${face(t.for)}${labeled && html`<span class="truncate">${t.for ? T.who(t.for) : 'Unassigned'}</span>`}</button>`;
    const dueButton = (t, labeled) => (labeled || t.due) && html`<button type="button" class="flex h-6 shrink-0 items-center gap-1.5 rounded-md px-1 text-xs tabular-nums transition-colors hover:text-base-900 dark:hover:text-base-0 ${t.due ? 'text-base-500 dark:text-base-400' : 'text-base-400 dark:text-base-500'}" aria-haspopup="dialog" aria-label="${t.due ? `Due date: ${sayDue(t.due)}` : 'Set due date'}" data-pick="due">${icon('task:due', `size-3.5 ${t.due && isLate(t) ? 'text-red-500' : ''}`)}<span class="truncate">${t.due ? sayDue(t.due) : 'Due date'}</span></button>`;
    const folderButton = (t) => html`<button type="button" class="flex h-6 min-w-0 shrink-0 items-center gap-1.5 rounded-md px-1 text-xs transition-colors hover:text-base-900 dark:hover:text-base-0 ${t.folder ? '' : 'text-base-400 dark:text-base-500'}" aria-haspopup="dialog" aria-label="${t.folder ? `Folder: ${folderOf(t.folder).name}` : 'Choose a folder'}" data-pick="folder">${folderIcon(folderOf(t.folder))}<span class="truncate">${t.folder ? folderOf(t.folder).name : 'Choose a folder'}</span></button>`;
    // FolderTags.svelte. `labeled` is for the dialog, where no tags yet is a plain button
    function tagButton(t, max = 2, labeled = false) {
      const pill = (tag) => html`<span class="inline-flex h-5 min-w-0 max-w-28 items-center gap-1.5 rounded-full border border-base-100/60 ps-2 pe-1.25 text-[0.6875rem] text-base-600 dark:border-base-800/60 dark:text-base-300" title="${tag}"><span class="size-1.5 shrink-0 rounded-full ${tagDot(tag)}"></span><span class="truncate">${tag}</span></span>`;
      const none = labeled
        ? html`<span class="flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-1 text-xs text-base-400 transition-colors hover:text-base-900 dark:text-base-500 dark:hover:text-base-0">${icon('task:tag', 'size-3.5')}Tags</span>`
        : html`<span class="tag-add flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-base-200 px-1.5 text-[0.6875rem] text-base-400 transition-colors hover:border-base-300 hover:text-base-600 dark:border-base-700 dark:text-base-500 dark:hover:border-base-600 dark:hover:text-base-300">${icon('plus', 'size-2.5')}Tag</span>`;
      return html`<button type="button" class="flex min-w-0 items-center gap-1 rounded-full" aria-haspopup="dialog" aria-label="Edit tags for ${t.title || 'New task'}" data-pick="tags">${t.tags.length ? t.tags.slice(0, max).map(pill) : none}${t.tags.length > max && html`<span class="inline-flex h-5 shrink-0 items-center rounded-full border border-base-100/60 px-1.5 text-[0.6875rem] text-base-500 dark:border-base-800/60 dark:text-base-400" title="${t.tags.slice(max).join(', ')}">+${t.tags.length - max}</span>`}</button>`;
    }
    const sinceMark = (t) => html`<span class="flex shrink-0" data-tip="${statusOf(t).name} · ${elapsed(t.since)}\nSince ${say(t.since, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}"><span class="text-[0.6875rem] tabular-nums text-base-400 dark:text-base-500">${elapsedShort(t.since)}</span></span>`;

    // A list with a field on top that narrows it down. Up, Down and Enter work from the field as well
    function searchable(button, label, rows, run, cls = 'w-56') {
      T.popup(button, (box) => {
        fill(box, html`<div class="flex h-[1.6875rem] items-center gap-2 px-2"><input class="${TYPED}" aria-label="${label}" placeholder="${label}" autocomplete="off"></div>${LINE}<div role="menu" class="max-h-64 overflow-y-auto"></div>`);
        const field = box.querySelector('input'), list = box.querySelector('[role=menu]');
        const draw = () => fill(list, rows(field.value.trim().toLowerCase()));
        field.addEventListener('input', draw);
        field.addEventListener('keydown', (e) => {
          const first = list.querySelector('[data-value]:not([data-value=""])');
          if (e.key === 'Enter' && first) { e.preventDefault(); first.click(); }
        });
        on(box, 'click', '[data-value]', (b) => { T.closeMenu(); run(b.dataset.value); });
        walk(box);
        draw();
        if (document.hasFocus()) field.focus();
      }, { align: 'start', cls: `${cls} p-0.5` });
    }
    function walk(box) {
      box.addEventListener('keydown', (e) => {
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key], rows = [...box.querySelectorAll('[role^=menuitem]')], at = rows.indexOf(document.activeElement);
        if (!by || !rows.length || document.activeElement.closest('[role=grid]')) return;
        e.preventDefault();
        rows[(at + (at < 0 && by < 0 ? 0 : by) + rows.length) % rows.length].focus();
      });
    }
    const PICK = {
      status: (button, t, set) => T.menu(button, [
        ...statusesOf(t.folder).map((s) => ({ label: s.name, icon: statusIcon(s), on: s.id === t.status, run: () => set({ status: s.id }) })),
        '-', { label: 'Edit statuses…', icon: 'auto:pencil', run: () => openStatuses(t.folder) },
      ], { align: 'start', cls: 'w-44 thin-checks' }),
      priority: (button, t, set) => T.menu(button, PRIORITIES.map(([id, label]) => ({ label, icon: priorityIcon(id), on: id === t.priority, run: () => set({ priority: id }) })), { align: 'start', cls: 'w-40 thin-checks' }),
      for: (button, t, set) => searchable(button, 'Assign to…', (q) => [
        html`<button type="button" role="menuitemradio" aria-checked="${String(!t.for)}" class="${ROW}" data-value="">${face('')}<span class="min-w-0 flex-1 truncate">Unassigned</span>${tick(!t.for)}</button>`,
        PEOPLE.filter((who) => who.toLowerCase().includes(q)).map((who) => html`<button type="button" role="menuitemradio" aria-checked="${String(who === t.for)}" class="${ROW}" data-value="${who}">${face(who)}<span class="min-w-0 flex-1 truncate">${T.who(who)}${who === T.me && html` <span class="text-base-400 dark:text-base-500">You</span>`}</span>${tick(who === t.for)}</button>`),
      ], (who) => set({ for: who })),
      folder: (button, t, set) => searchable(button, 'Search Folders', (q) => {
        const list = folders().filter((f) => f.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
        return list.length ? list.map((f) => html`<button type="button" role="menuitemradio" aria-checked="${String(f.id === t.folder)}" class="${ROW}" data-value="${f.id}">${folderIcon(f)}<span class="min-w-0 flex-1 truncate">${f.name}</span>${tick(f.id === t.folder)}</button>`) : html`<div class="px-2 py-1 text-xs text-base-400 dark:text-base-500">No folders found</div>`;
      }, (folder) => set({ folder })),
      due: (button, t, set) => T.popup(button, (box) => {
        const quick = [['Today', 0], ['Tomorrow', 1], ['End of this week', (7 - new Date().getDay()) % 7], ['In one week', 7]].map(([label, days]) => [label, ahead(days)]);
        const pick = (due) => { T.closeMenu(); set({ due }); };
        fill(box, html`<div role="menu">${quick.map(([label, day]) => html`<button type="button" role="menuitem" class="${ROW}" data-due="${day}">${icon('task:due', 'size-3.5 shrink-0 text-base-400')}<span class="flex-1">${label}</span><span class="text-xs text-base-400 tabular-nums dark:text-base-500">${say(day + 'T00:00', { weekday: 'short', month: 'short', day: 'numeric' })}</span></button>`)}</div>${LINE}<div data-days></div>
          ${t.due && html`${LINE}<div role="menu"><button type="button" role="menuitem" class="${ROW}" data-due="">Clear</button></div>`}`);
        T.days(box.querySelector('[data-days]'), t.due, pick);
        on(box, 'click', '[data-due]', (b) => pick(b.dataset.due));
        walk(box);
      }, { align: 'start', cls: 'w-60 p-0.5' }),
      // chat/TagPicker.svelte
      tags: (button, t, set) => T.popup(button, (box) => {
        let coloring = '';
        fill(box, html`<input class="h-7 w-full bg-transparent px-2 text-xs outline-none placeholder:text-base-400 dark:placeholder:text-base-500" aria-label="Find or create a tag" placeholder="Add tags…" maxlength="64" autocomplete="off"><div class="max-h-56 overflow-y-auto pt-0.5" role="menu" aria-label="Tags"></div>`);
        const field = box.querySelector('input'), list = box.querySelector('[role=menu]');
        const known = () => [...new Set([...t.tags, ...st.list.filter((other) => other.folder === t.folder).flatMap((other) => other.tags).sort()])];
        const typed = () => field.value.trim(), fresh = () => typed() && typed().toLowerCase() !== 'none' && !known().some((tag) => slug(tag) === slug(typed()));
        const swatch = (tag, color) => html`<button type="button" role="menuitemradio" aria-checked="${String(tagColor(tag) === color)}" aria-label="${color}" title="${color}" class="flex size-5 items-center justify-center rounded-md hover:bg-base-50 dark:hover:bg-base-800" data-color="${color}"><span class="size-2 rounded-full ${DOTS[color]} ${tagColor(tag) === color && 'ring-2 ring-base-300 ring-offset-1 ring-offset-base-0 dark:ring-base-600 dark:ring-offset-base-850'}"></span></button>`;
        function draw() {
          const shown = known().filter((tag) => tag.toLowerCase().includes(typed().toLowerCase()));
          fill(list, html`${shown.map((tag) => {
            const has = t.tags.includes(tag);
            return html`<div class="group/tag flex h-[1.6875rem] items-center rounded-xl pe-1 hover:bg-base-50/60 dark:hover:bg-base-800/60">
              <button type="button" role="menuitemcheckbox" aria-checked="${String(has)}" class="flex h-full min-w-0 flex-1 items-center gap-2 px-2 text-[0.8125rem] outline-hidden" data-tag="${tag}"><span class="me-1 flex size-3 shrink-0 items-center justify-center rounded-[0.25rem] border transition-colors ${has ? 'border-base-800 bg-base-800 text-base-0 dark:border-base-100 dark:bg-base-100 dark:text-base-900' : 'border-base-300 dark:border-base-600'}">${has && icon('check', 'size-2')}</span><span class="size-1.5 shrink-0 rounded-full ${tagDot(tag)}"></span><span class="min-w-0 flex-1 truncate text-start">${tag}</span></button>
              ${has && html`<button type="button" class="flex size-5 items-center justify-center rounded-md transition hover:bg-base-100 focus-visible:opacity-100 group-hover/tag:opacity-100 dark:hover:bg-base-800 ${coloring === tag ? 'opacity-100' : 'opacity-0'}" aria-label="Color for ${tag}" aria-expanded="${String(coloring === tag)}" title="Applies wherever you use this tag" data-recolor="${tag}"><span class="size-2 rounded-full ring-2 ring-base-0 dark:ring-base-850 ${tagDot(tag)}"></span></button>`}
            </div>${has && coloring === tag && html`<div class="flex items-center gap-0.5 pb-1 ps-6" role="group" aria-label="Color for ${tag}">${COLORS.map((color) => swatch(tag, color))}</div>`}`;
          })}${fresh() ? html`<button type="button" role="menuitem" class="${ROW}" data-create>${icon('plus', 'size-3 text-base-400')}<span class="min-w-0 truncate">Create “${typed()}”</span></button>` : !shown.length && html`<div class="px-2 py-1.5 text-xs text-base-400 dark:text-base-500">No tags yet. Type to create one.</div>`}`);
        }
        const put = (tags) => { set({ tags }); draw(); if (document.hasFocus()) field.focus(); };
        const toggle = (tag) => put(t.tags.includes(tag) ? t.tags.filter((other) => other !== tag) : [...t.tags, tag]);
        const create = () => { const name = typed(); field.value = ''; put([...t.tags, name]); };
        field.addEventListener('input', draw);
        field.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' || e.isComposing) return;
          e.preventDefault();
          const same = known().find((tag) => tag.toLowerCase() === typed().toLowerCase());
          if (same) toggle(same); else if (fresh()) create();
        });
        on(box, 'click', '[data-tag]', (b) => toggle(b.dataset.tag));
        on(box, 'click', '[data-create]', create);
        on(box, 'click', '[data-recolor]', (b) => { coloring = coloring === b.dataset.recolor ? '' : b.dataset.recolor; draw(); });
        on(box, 'click', '[data-color]', (b) => { st.colors[slug(coloring)] = b.dataset.color; changedNow(); draw(); });
        walk(box);
        draw();
        if (document.hasFocus()) field.focus();
      }, { align: 'start', cls: 'w-52 p-0.5 text-base-700 dark:text-base-200' }),
    };
    // A field belongs to the task of its row or page, or to the one that is being written
    on(body, 'click', '[data-pick]', (button) => {
      const row = button.closest('[data-task-row], [data-task]'), t = row && find(row.dataset.taskRow || row.dataset.task);
      if (button.closest('[data-task-form]')) PICK[button.dataset.pick](button, st.form, setForm);
      else if (t) PICK[button.dataset.pick](button, t, (changes) => change(t, changes));
    });

    // ── The list and the board (Tasks.svelte, groups.ts) ──
    // `key` says whose tasks: 'assigned' and 'created' are the page's tabs, 'folder:theme-work' a folder's

    const inFolder = (key) => (key.startsWith('folder:') ? key.slice(7) : '');
    const mine = (key) => (t) => (inFolder(key) ? t.folder === inFolder(key) : key === 'assigned' ? t.for === T.me : t.by === T.me);
    const seen = (key) => (st.seen[key] = st.seen[key] || { q: '', status: [], priority: [], tags: [], for: [], folder: [], updated: [] });
    const GROUPS = { none: 'None', status: 'Status', priority: 'Priority', tags: 'Tags', for: 'Assignee', folder: 'Folder' };
    const SORTS = { priority: 'Priority', at: 'Updated', made: 'Created', due: 'Due date', title: 'Title' };
    const UPDATED = { today: 'Today', '7d': 'Last 7 days', '30d': 'Last 30 days' };
    // Folders are no way to split up the tasks of one
    const by = (key, group) => (group === 'folder' && inFolder(key) ? 'status' : group);
    const rowsBy = (key) => (by(key, look.rows) === by(key, look.columns) ? 'none' : by(key, look.rows));

    function matches(key) {
      const v = seen(key), q = v.q.trim().toLowerCase(), any = (list, value) => !list.length || list.includes(value);
      const since = { today: new Date().setHours(0, 0, 0, 0), '7d': Date.now() - 7 * DAY, '30d': Date.now() - 30 * DAY }[v.updated[0]] || 0;
      const order = {
        priority: (a, b) => RANK.indexOf(a.priority) - RANK.indexOf(b.priority), at: (a, b) => a.at - b.at, made: (a, b) => a.made - b.made,
        title: (a, b) => a.title.localeCompare(b.title),
      }[look.sort];
      return st.list.filter(mine(key)).filter((t) => (!q || `#${t.number} ${t.title} ${t.body.replace(/<[^>]+>/g, ' ')}`.toLowerCase().includes(q))
        && any(v.status, inFolder(key) ? t.status : glyphOf(t) || 'none') && any(v.priority, t.priority) && (!v.tags.length || t.tags.some((tag) => v.tags.includes(tag)) || (!t.tags.length && v.tags.includes('')))
        && any(v.for, t.for) && any(v.folder, t.folder) && t.at >= since)
        // Without a date they come last, whichever way the list runs
        .sort((a, b) => (look.sort === 'due' ? (!a.due - !b.due) || (look.up ? 1 : -1) * a.due.localeCompare(b.due) : (look.up ? 1 : -1) * order(a, b)) || b.number - a.number);
    }
    // `set` is what a task takes over when it is dropped on the group
    function groupsOf(key, tasks, group, empty) {
      const v = seen(key), out = [], add = (id, label, sign, set, some) => out.push({ id, label, sign, set, tasks: some });
      if (group === 'none') return [{ id: 'all', label: '', set: null, tasks }];
      if (group === 'status' && inFolder(key)) statusesOf(inFolder(key)).filter((s) => !v.status.length || v.status.includes(s.id)).forEach((s) => add('status:' + s.id, s.name, statusIcon(s), () => ({ status: s.id }), tasks.filter((t) => t.status === s.id)));
      else if (group === 'status') ORDER.filter((glyph) => !v.status.length || v.status.includes(glyph || 'none')).forEach((glyph) => add('category:' + (glyph || 'none'), category(glyph).name, statusIcon(category(glyph)), (t) => { const s = statusesOf(t.folder).find((one) => (one.glyph || null) === glyph); return s ? { status: s.id } : {}; }, tasks.filter((t) => glyphOf(t) === glyph)));
      else if (group === 'priority') [...PRIORITIES.slice(1), PRIORITIES[0]].filter(([id]) => !v.priority.length || v.priority.includes(id)).forEach(([id, name]) => add('priority:' + id, name, priorityIcon(id), () => ({ priority: id }), tasks.filter((t) => t.priority === id)));
      else if (group === 'tags') {
        [...new Set(tasks.flatMap((t) => t.tags))].sort((a, b) => a.localeCompare(b)).forEach((tag) => add('tag:' + tag, tag, dot(tagDot(tag)), null, tasks.filter((t) => t.tags.includes(tag))));
        add('tag:', 'Untagged', dot(DASHED), null, tasks.filter((t) => !t.tags.length));
      } else if (group === 'for') {
        [...new Set(tasks.map((t) => t.for).filter(Boolean))].sort((a, b) => a.localeCompare(b)).forEach((who) => add('for:' + who, who, face(who, 'size-3.5'), () => ({ for: who }), tasks.filter((t) => t.for === who)));
        add('for:', 'Unassigned', '', () => ({ for: '' }), tasks.filter((t) => !t.for));
      } else folders().filter((f) => tasks.some((t) => t.folder === f.id)).sort((a, b) => a.name.localeCompare(b.name)).forEach((f) => add('folder:' + f.id, f.name, folderIcon(f), null, tasks.filter((t) => t.folder === f.id)));
      return out.filter((g) => g.tasks.length || (empty && g.id !== 'category:none'));
    }
    const dot = (cls) => html`<span class="flex size-3.5 shrink-0 items-center justify-center"><span class="size-2 rounded-full ${cls}"></span></span>`;

    // Done and canceled ones start folded, and on a board the columns with nothing in them
    const foldKey = (key, kind) => `${key}:${kind}`;
    const isFolded = (key, kind, id, start) => { const own = (st.folded[foldKey(key, kind)] || {})[id]; return own === undefined ? start : own; };
    const shut = (key, kind, g) => isFolded(key, kind, g.id, g.id === 'category:done' || g.id === 'category:canceled');
    const slim = (key, g) => isFolded(key, 'columns:' + by(key, look.columns), g.id, !g.tasks.length);
    const COUNT = 'text-xs text-base-400 tabular-nums dark:text-base-500';
    const chevron = (closed) => html`<span class="flex size-5 items-center justify-center text-base-400 transition-colors group-hover/header:text-base-700 dark:text-base-500 dark:group-hover/header:text-base-200">${icon('right', `size-3 transition-transform ${closed ? '' : 'rotate-90'}`)}</span>`;
    const label = (t, key) => (inFolder(key) ? `#${t.number}` : `${folderOf(t.folder).name} #${t.number}`);
    const maker = (t) => html`<span class="flex shrink-0 items-center" title="Created by ${t.by}">${T.avatar(t.by, 'size-4 shrink-0')}</span>`;

    function row(t, key, width) {
      const time = (at, what, cls) => html`<span class="shrink-0 ${cls}" data-tip="${what} · ${ago(at)} · ${fullDate(at)}"><time class="w-14 text-end text-[0.6875rem] text-base-400 tabular-nums dark:text-base-500" datetime="${new Date(at).toISOString()}">${shortDate(at)}</time></span>`;
      return html`<li data-task-row="${t.id}" tabindex="0" class="group flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 transition-colors outline-none hover:bg-base-50 focus:bg-base-50 dark:hover:bg-base-850/50 dark:focus:bg-base-850/50">
        <div class="flex shrink-0 items-center gap-1">${look.priority && priorityButton(t)}<span class="me-1.5 shrink-0 ${COUNT}" style="min-width: ${width}">#${t.number}</span><div class="flex items-center gap-0.5">${statusButton(t)}<span class="flex w-6 shrink-0">${sinceMark(t)}</span></div></div>
        <div class="flex min-w-0 flex-1 items-center gap-2">${!inFolder(key) && html`<span class="shrink-0 text-xs text-base-400 dark:text-base-500">${folderOf(t.folder).name}</span>`}<span class="min-w-0 truncate text-[0.8125rem] leading-5 text-base-800 dark:text-base-100" title="${label(t, key)} ${t.title}">${t.title}</span></div>
        <div class="flex shrink-0 items-center gap-2"><div class="hidden @md:flex">${tagButton(t)}</div>${dueButton(t)}${personButton(t)}<div class="hidden @sm:flex">${maker(t)}</div>${time(t.made, 'Created', 'hidden @lg:flex')}${time(t.at, 'Updated', 'flex')}</div>
      </li>`;
    }
    function list(key, tasks) {
      const group = by(key, look.group), groups = groupsOf(key, tasks, group, look.empty), width = `${String(Math.max(1, ...tasks.map((t) => t.number))).length + 1}ch`;
      return html`<div class="scrollbar-hidden h-full min-h-0 min-w-0 overflow-y-auto px-3 @container" style="padding-bottom: 1.5rem" data-scroll="list">${groups.map((g) => {
        const closed = shut(key, group, g);
        return html`${g.label && html`<h3 class="sticky top-0 z-[1] mt-1.5 first:mt-0"><button type="button" class="group-header group/header flex h-8 w-full items-center gap-2 rounded-xl pe-3 ps-2 text-start backdrop-blur-md" aria-expanded="${String(!closed)}" aria-label="${closed ? 'Expand' : 'Collapse'} ${g.label}" data-fold="${g.id}" data-kind="${group}">${chevron(closed)}${g.sign}<span class="text-xs text-base-700 dark:text-base-200">${g.label}</span><span class="${COUNT}">${g.tasks.length}</span></button></h3>`}
          ${!(g.label && closed) && html`<ul class="py-0.5" aria-label="${g.label || 'Tasks'}">${g.tasks.map((t) => row(t, key, width))}</ul>`}`;
      })}</div>`;
    }

    function card(t, key) {
      return html`<article data-task-row="${t.id}" tabindex="0" draggable="true" class="group cursor-pointer rounded-xl border border-base-1000/[0.06] bg-base-0 px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-base-1000/[0.09] dark:border-base-0/[0.06] dark:bg-base-900 dark:hover:border-base-0/[0.09]">
        <div class="flex items-start gap-1.5"><div class="-ms-0.5 flex shrink-0 items-center gap-0.5">${statusButton(t)}<span class="flex h-5 shrink-0 items-center">${sinceMark(t)}</span>${look.priority && priorityButton(t)}</div><span class="line-clamp-2 min-w-0 flex-1 text-[0.8125rem] leading-5 text-base-700 dark:text-base-200">${t.title}</span></div>
        <div class="mt-2 flex min-h-5 items-center gap-2 ${look.priority ? 'ps-11.5' : 'ps-6'}"><div class="flex flex-1 ${t.tags.length ? 'min-w-0' : ''}">${tagButton(t)}</div>${dueButton(t)}${personButton(t)}<div class="flex">${maker(t)}</div><span class="min-w-0 max-w-24 truncate text-end text-[0.6875rem] tabular-nums text-base-400 dark:text-base-500" title="${label(t, key)}">${label(t, key)}</span></div>
      </article>`;
    }
    const REST = 'bg-base-50/80 dark:bg-base-850/40', OVER = 'bg-base-100 ring-1 ring-base-200 dark:bg-base-850 dark:ring-base-800';
    const boards = {};
    function board(key, tasks) {
      const group = by(key, look.columns), lanes = rowsBy(key), columns = groupsOf(key, tasks, group, true), rows = lanes === 'none' ? null : groupsOf(key, tasks, lanes, false);
      // Its columns are the folder's statuses: they can be moved and more of them added
      const own = inFolder(key) && group === 'status';
      boards[key] = { columns, rows };
      const head = (c) => html`<header class="flex h-9 shrink-0 items-center gap-2 px-3 ${own ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}" role="button" tabindex="0" aria-expanded="true" aria-label="Collapse ${c.label}" data-column="${c.id}" ${own ? raw('draggable="true"') : ''}>${c.sign}<span class="min-w-0 truncate text-xs text-base-700 dark:text-base-200">${c.label}</span><span class="${COUNT}">${c.tasks.length}</span></header>`;
      const strip = (c) => html`<button type="button" class="flex w-full flex-col items-center gap-2 py-3" aria-expanded="false" aria-label="Expand ${c.label}" title="${c.label}" data-column="${c.id}">${c.sign}<span class="text-xs text-base-700 [writing-mode:vertical-rl] dark:text-base-200">${c.label}</span><span class="${COUNT}">${c.tasks.length}</span></button>`;
      const more = own && html`<button type="button" class="flex h-9 w-36 shrink-0 items-center gap-1.5 rounded-2xl px-3 text-xs text-base-400 transition-colors hover:bg-base-50 hover:text-base-700 dark:text-base-500 dark:hover:bg-base-850/40 dark:hover:text-base-200" data-act="statuses">${icon('plus', 'size-3')}Add status</button>`;
      if (!rows) {
        return html`<div class="scrollbar-hidden flex h-full min-h-0 gap-2 overflow-x-auto px-3 pt-1 pb-2" role="region" aria-label="Task board" data-scroll="board">${columns.map((c, i) => html`<section class="flex min-h-0 flex-col rounded-2xl transition-colors ${slim(key, c) ? 'w-10' : 'w-72'} shrink-0 ${REST}" aria-label="${c.label}" data-drop="${i}">${slim(key, c) ? strip(c) : html`${head(c)}
          <div class="scrollbar-hidden min-h-0 flex-1 space-y-1.5 overflow-y-auto px-1.5 pb-1.5" data-scroll="${c.id}">${c.tasks.length ? c.tasks.map((t) => card(t, key)) : html`<div class="flex h-20 items-center justify-center rounded-xl border border-dashed text-xs text-base-400 transition-colors dark:text-base-500 border-base-200/70 dark:border-base-800">No tasks</div>`}</div>`}</section>`)}${more}</div>`;
      }
      const inCell = (c, r) => c.tasks.filter((t) => r.tasks.includes(t));
      return html`<div class="scrollbar-hidden h-full min-h-0 overflow-auto px-3 pt-1 pb-2" role="region" aria-label="Task board" data-scroll="board"><div class="inline-flex min-w-full flex-col">
        <div class="sticky top-0 z-[2] flex gap-2 bg-base-0/80 pb-1 backdrop-blur-md dark:bg-base-900/80">${columns.map((c) => html`<div class="shrink-0 rounded-2xl ${REST} ${slim(key, c) ? 'w-10' : 'w-72'}" role="group" aria-label="${c.label}" data-head="${c.id}">${slim(key, c) ? strip(c) : head(c)}</div>`)}${more}</div>
        ${rows.map((r, n) => {
          const closed = shut(key, 'rows:' + lanes, r), count = new Set(columns.flatMap((c) => inCell(c, r))).size;
          return count > 0 && html`<h3 class="sticky start-0 z-[1] w-fit"><button type="button" class="group/header flex h-8 items-center gap-2 pe-3 text-start" aria-expanded="${String(!closed)}" aria-label="${closed ? 'Expand' : 'Collapse'} ${r.label}" data-fold="${r.id}" data-kind="rows:${lanes}">${chevron(closed)}${r.sign}<span class="text-xs text-base-700 dark:text-base-200">${r.label}</span><span class="${COUNT}">${count}</span></button></h3>
            ${!closed && html`<div class="flex gap-2 pb-2">${columns.map((c, i) => {
              const some = inCell(c, r);
              return html`<div role="group" aria-label="${c.label} · ${r.label}" class="shrink-0 space-y-1.5 rounded-2xl p-1.5 transition-colors ${slim(key, c) ? 'w-10 text-center' : 'w-72'} ${REST}" data-drop="${i}:${n}">${slim(key, c) ? html`<div class="flex h-10 items-center justify-center ${COUNT}">${some.length || ''}</div>` : some.length ? some.map((t) => card(t, key)) : raw('<div class="h-10"></div>')}</div>`;
            })}</div>`}`;
        })}
      </div></div>`;
    }

    // ── Search, filters and what the list looks like ──

    const FACETS = { status: 'Status', priority: 'Priority', tags: 'Tags', for: 'Assignee', folder: 'Folder', updated: 'Updated' };
    const facetsOf = (key) => Object.keys(FACETS).filter((id) => (id !== 'for' || key !== 'assigned') && (id !== 'folder' || !inFolder(key)));
    const facetIcon = (id) => html`<span class="contents text-base-500 dark:text-base-400">${({
      status: () => statusIcon({ glyph: 'backlog' }, 'size-3.5 text-current!'), priority: () => priorityIcon('high'), tags: () => icon('task:tag', 'size-3.5'),
      for: () => icon('auto:owner', 'size-3.5'), folder: () => icon('auto:folder', 'size-3.5'), updated: () => icon('task:clock', 'size-3.5'),
    })[id]()}</span>`;
    const filters = (key) => facetsOf(key).reduce((n, id) => n + seen(key)[id].length, 0);
    // What can be picked in a filter: [value, name, sign, how many]
    function options(key, id) {
      const all = st.list.filter(inFolder(key) ? mine(key) : () => true), tags = [...new Set(all.flatMap((t) => t.tags))].sort((a, b) => a.localeCompare(b));
      return {
        status: () => (inFolder(key) ? statusesOf(inFolder(key)) : ORDER.map(category)).map((s) => [s.id, s.name, statusIcon(s)]),
        priority: () => PRIORITIES.map(([p, name]) => [p, name, priorityIcon(p)]),
        tags: () => [['', 'Untagged', dot(DASHED)], ...tags.map((tag) => [tag, tag, dot(tagDot(tag)), all.filter((t) => t.tags.includes(tag)).length])],
        for: () => [['', 'Unassigned', dot(DASHED)], ...PEOPLE.slice().sort((a, b) => a.localeCompare(b)).map((who) => [who, who, T.avatar(who, 'size-3.5 shrink-0')])],
        folder: () => folders().filter((f) => all.some((t) => t.folder === f.id)).sort((a, b) => a.name.localeCompare(b.name)).map((f) => [f.id, f.name, '']),
        updated: () => Object.entries(UPDATED).map(([value, name]) => [value, name, '']),
      }[id]();
    }
    function chips(key) {
      const v = seen(key);
      if (!filters(key)) return '';
      return html`<div class="flex shrink-0 flex-wrap items-center gap-1 px-2.5 pb-1.5 md:px-3.5">${facetsOf(key).filter((id) => v[id].length).map((id) => {
        const some = options(key, id).filter(([value]) => v[id].includes(value));
        return html`<div class="inline-flex h-6 max-w-full items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-xs dark:border-base-850 dark:bg-base-850/50">
          <span class="flex h-full items-center gap-1.5 pe-1.5 ps-2 text-base-500 dark:text-base-400">${facetIcon(id)}${FACETS[id]}</span><span class="flex h-full items-center px-1 text-base-400 dark:text-base-500">${some.length > 1 ? 'is any of' : 'is'}</span>
          <button type="button" class="flex h-full min-w-0 items-center gap-1.5 px-1.5 text-base-700 transition-colors hover:bg-base-100 dark:text-base-200 dark:hover:bg-base-800" data-act="filter">${some.slice(0, 3).map(([, , sign]) => sign)}<span class="truncate">${some.length > 2 ? `${some.length} selected` : some.map(([, name]) => name).join(', ')}</span></button>
          <button type="button" class="flex h-full w-6 shrink-0 items-center justify-center border-s border-base-100 text-base-400 transition-colors hover:bg-base-100 hover:text-base-700 dark:border-base-850 dark:hover:bg-base-800 dark:hover:text-base-200" aria-label="Remove filter" data-act="unset" data-facet="${id}">${icon('x', 'size-3')}</button>
        </div>`;
      })}<button type="button" class="flex size-5 items-center justify-center rounded-full text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Clear filters" title="Clear filters" data-act="clear">${icon('x', 'size-3')}</button></div>`;
    }
    function content(key) {
      const tasks = matches(key), narrowed = seen(key).q.trim() || filters(key);
      if (look.view === 'board') return board(key, tasks);
      if (tasks.length) return list(key, tasks);
      return html`<div class="flex h-full flex-col items-center justify-center gap-1 px-6 pb-16 text-center"><div class="text-sm text-base-800 dark:text-base-100">${narrowed ? 'No tasks found' : 'No tasks yet'}</div>
        ${!narrowed && html`<div class="text-xs text-base-500 dark:text-base-400">${inFolder(key) ? 'Tasks in this folder will show up here.' : key === 'assigned' ? 'Tasks assigned to you will show up here.' : 'Tasks you create will show up here.'}</div><button type="button" class="mt-2 text-xs text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" data-act="new">New task</button>`}</div>`;
    }
    const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const wipe = (key) => seen(key).q && html`<button type="button" class="flex size-4 shrink-0 items-center justify-center rounded-full hover:text-base-700 dark:hover:text-base-200" aria-label="Clear search" data-act="wipe">${icon('x', 'size-3')}</button>`;
    function view(key) {
      return html`<div class="flex h-full min-h-0 flex-col" data-tasks="${key}">
        <div class="flex h-8 shrink-0 items-center gap-1 px-3 pb-1">
          <label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" aria-label="Search Tasks" placeholder="Search Tasks" maxlength="256" autocomplete="off" value="${seen(key).q}" data-find-tasks><span class="contents" data-wipe>${wipe(key)}</span></label>
          <div class="flex shrink-0 items-center gap-1">
            <button type="button" class="${ROUND}" aria-label="Filter" aria-haspopup="menu" data-tip="Filter  F" data-act="filter">${icon('filter', 'size-3.75')}</button>
            <button type="button" class="${ROUND}" aria-label="Display options" aria-haspopup="menu" data-tip="Display options" data-act="display">${icon('p-knobs', 'size-3.75')}</button>
            <button type="button" class="${ROUND}" aria-label="New task" data-tip="New task  C" data-act="new">${icon('plus', 'size-3.5')}</button>
          </div>
        </div>
        <div class="contents" data-chips>${chips(key)}</div>
        <div class="min-h-0 flex-1" data-content>${content(key)}</div>
      </div>`;
    }
    function refresh(root) {
      const key = root.dataset.tasks, spots = [...root.querySelectorAll('[data-scroll]')].map((e) => [e.dataset.scroll, e.scrollTop, e.scrollLeft]);
      const filter = root.querySelector('[aria-label=Filter]'), on = filters(key) > 0;
      ['text-base-800', 'dark:text-base-100'].forEach((c) => filter.classList.toggle(c, on));
      ['text-base-500', 'dark:text-base-400'].forEach((c) => filter.classList.toggle(c, !on));
      fill(root.querySelector('[data-chips]'), chips(key));
      fill(root.querySelector('[data-wipe]'), wipe(key));
      fill(root.querySelector('[data-content]'), content(key));
      spots.forEach(([id, top, left]) => { const e = [...root.querySelectorAll('[data-scroll]')].find((x) => x.dataset.scroll === id); if (e) { e.scrollTop = top; e.scrollLeft = left; } });
    }

    const ACTS = {
      filter: (root, key) => T.menu(root.querySelector('[aria-label=Filter]'), () => {
        const v = seen(key), subs = facetsOf(key).map((id) => {
          const rows = options(key, id).map(([value, name, sign, count]) => ({
            label: name, icon: sign, count, on: v[id].includes(value),
            run() { v[id] = v[id].includes(value) ? v[id].filter((x) => x !== value) : id === 'updated' ? [value] : [...v[id], value]; T.save(); refresh(root); return true; },
          }));
          if (id === 'for' || (id === 'tags' && rows.length > 8)) rows.unshift({ find: id === 'for' ? 'Find users…' : 'Find tags…' });
          return { label: FACETS[id], icon: facetIcon(id), count: v[id].length || undefined, sub: rows };
        });
        return filters(key) ? [...subs, '-', { label: 'Clear filters', icon: 'x', run: () => ACTS.clear(root, key) }] : subs;
      }, { cls: 'w-48 thin-checks' }),
      clear(root, key) { const v = seen(key); v.q = ''; Object.keys(FACETS).forEach((id) => { v[id] = []; }); root.querySelector('[data-find-tasks]').value = ''; T.save(); refresh(root); },
      unset(root, key, button) { seen(key)[button.dataset.facet] = []; T.save(); refresh(root); },
      wipe(root, key) { seen(key).q = ''; root.querySelector('[data-find-tasks]').value = ''; T.save(); refresh(root); root.querySelector('[data-find-tasks]').focus(); },
      display(root, key, button) {
        const put = (changes) => () => { Object.assign(look, changes()); T.save(); document.querySelectorAll('[data-tasks]').forEach(refresh); return true; };
        const choices = Object.keys(GROUPS).filter((id) => id !== 'folder' || !inFolder(key));
        const groups = (name, now, ids, changes) => ({ label: name, value: GROUPS[now], sub: ids.map((id) => ({ label: GROUPS[id], on: id === now, run: put(() => changes(id)) })) });
        T.menu(button, () => [
          { title: 'Layout' }, ...[['list', 'List'], ['board', 'Board']].map(([id, name]) => ({ label: name, icon: 'task:' + id, on: look.view === id, run: put(() => ({ view: id })) })), '-',
          ...(look.view === 'list'
            ? [groups('Grouping', by(key, look.group), choices, (group) => ({ group }))]
            : [groups('Columns', by(key, look.columns), choices.filter((id) => id !== 'none'), (columns) => ({ columns, rows: look.rows === columns ? 'none' : look.rows })), groups('Rows', rowsBy(key), choices.filter((id) => id !== by(key, look.columns)), (rows) => ({ rows }))]),
          { label: 'Ordering', value: SORTS[look.sort], sub: [
            ...Object.entries(SORTS).map(([id, name]) => ({ label: name, on: look.sort === id, run: put(() => (id === look.sort ? {} : { sort: id, up: id === 'title' || id === 'due' })) })), '-',
            ...[['Ascending', true], ['Descending', false]].map(([name, up]) => ({ label: name, on: look.up === up, run: put(() => ({ up })) })),
          ] },
          ...(look.view === 'list' && look.group !== 'none' ? [{ label: 'Show empty groups', on: look.empty, run: put(() => ({ empty: !look.empty })) }] : []),
          { label: 'Show priority', on: look.priority, run: put(() => ({ priority: !look.priority })) },
        ], { cls: 'w-52 thin-checks' });
      },
      new: (root, key) => openForm(inFolder(key)),
      statuses: (root, key) => openStatuses(inFolder(key)),
    };
    on(body, 'click', '[data-tasks] [data-act]', (button) => { const root = button.closest('[data-tasks]'); ACTS[button.dataset.act](root, root.dataset.tasks, button); });
    on(body, 'input', '[data-find-tasks]', (field) => { const root = field.closest('[data-tasks]'); seen(root.dataset.tasks).q = field.value; T.save(); refresh(root); });
    on(body, 'keydown', '[data-find-tasks]', (field, e) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.stopPropagation();
      const root = field.closest('[data-tasks]');
      if (field.value) ACTS.wipe(root, root.dataset.tasks); else field.blur();
    });
    function fold(root, kind, id, now) {
      const key = foldKey(root.dataset.tasks, kind);
      st.folded[key] = { ...st.folded[key], [id]: now };
      T.save();
      refresh(root);
    }
    on(body, 'click', '[data-tasks] [data-fold]', (button) => {
      const root = button.closest('[data-tasks]'), { fold: id, kind } = button.dataset;
      fold(root, kind, id, button.getAttribute('aria-expanded') === 'true');
      [...root.querySelectorAll('[data-fold]')].find((b) => b.dataset.fold === id).focus({ preventScroll: true });
    });
    function foldColumn(head) {
      const root = head.closest('[data-tasks]'), id = head.dataset.column;
      fold(root, 'columns:' + by(root.dataset.tasks, look.columns), id, head.getAttribute('aria-expanded') === 'true');
      [...root.querySelectorAll('[data-column]')].find((h) => h.dataset.column === id).focus({ preventScroll: true });
    }
    on(body, 'click', '[data-tasks] [data-column]', foldColumn);
    on(body, 'keydown', '[data-tasks] header[data-column]', (head, e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); foldColumn(head); } });
    const openTask = (id) => T.open('task', { id }, id);
    on(body, 'click', '[data-task-row]', (hit, e) => { if (!e.target.closest('a, button, input') && !String(getSelection())) openTask(hit.dataset.taskRow); });

    // Keys on a row: j and k go down and up, Enter opens it, s, p and a its lists, i takes it
    on(body, 'keydown', '[data-task-row]', (hit, e) => {
      if (e.target !== hit || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[e.key], t = find(hit.dataset.taskRow), kind = { s: 'status', p: 'priority', a: 'for' }[e.key];
      if (e.key === 'Enter') { e.preventDefault(); openTask(t.id); return; }
      if (hit.localName !== 'li') return;
      if (step) {
        const rows = [...hit.closest('[data-tasks]').querySelectorAll('[data-task-row]')], next = rows[rows.indexOf(hit) + step];
        if (next) { e.preventDefault(); next.focus(); next.scrollIntoView({ block: 'nearest' }); }
      } else if (kind) {
        e.preventDefault();
        back = t.id;
        const button = hit.querySelector(`[data-pick="${kind}"]`);
        if (button) button.click();
      } else if (e.key === 'i') { e.preventDefault(); back = t.id; change(t, { for: T.me }); }
    });
    // c writes a task, / searches, f filters. On a task's page s, p and a open its lists and i takes it
    document.addEventListener('keydown', (e) => {
      if (!T.shortcuts() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || !e.target.closest) return;
      if (e.target.closest('input, textarea, select, [contenteditable=true], [role=menu], [role=dialog]') || document.querySelector('.tdp-modal, .tdp-menu')) return;
      const onScreen = (selector) => [...document.querySelectorAll(selector)].find((x) => x.offsetParent), root = onScreen('[data-tasks]'), page = onScreen('[data-task]');
      if (root && e.key === '/') { e.preventDefault(); root.querySelector('[data-find-tasks]').focus(); }
      else if (root && { c: 'new', f: 'filter' }[e.key]) { e.preventDefault(); root.querySelector(`[data-act="${{ c: 'new', f: 'filter' }[e.key]}"]`).click(); }
      else if (page && { s: 1, p: 1, a: 1 }[e.key]) { e.preventDefault(); page.querySelector(`[data-pick="${{ s: 'status', p: 'priority', a: 'for' }[e.key]}"]`).click(); }
      else if (page && e.key === 'i') { e.preventDefault(); change(find(page.dataset.task), { for: T.me }); }
    });

    // ── Dragging: a card takes over what its new place stands for, a column of a folder moves ──

    let dragged = null, moving = null;
    const zoneOf = (e) => (e.target.closest ? e.target.closest('[data-tasks] [data-drop]') : null);
    const setsFor = (zone) => {
      const { columns, rows } = boards[zone.closest('[data-tasks]').dataset.tasks], [c, r] = zone.dataset.drop.split(':');
      return [columns[c].set, r && rows[r].set].filter(Boolean);
    };
    function light(zone) {
      document.querySelectorAll('[data-over]').forEach((z) => { if (z === zone) return; z.removeAttribute('data-over'); OVER.split(' ').forEach((c) => z.classList.remove(c)); REST.split(' ').forEach((c) => z.classList.add(c)); });
      if (!zone || 'over' in zone.dataset) return;
      zone.dataset.over = '';
      REST.split(' ').forEach((c) => zone.classList.remove(c));
      OVER.split(' ').forEach((c) => zone.classList.add(c));
    }
    on(body, 'dragstart', '[data-tasks] :is(article, header)[draggable]', (hit, e) => {
      if (hit.localName === 'article') dragged = hit.dataset.taskRow; else moving = hit.closest('[data-drop], [data-head]');
      e.dataTransfer.setData('text/plain', dragged || hit.dataset.column);
      e.dataTransfer.effectAllowed = 'move';
      (moving || hit).classList.add('opacity-40');
    });
    document.addEventListener('dragover', (e) => {
      const column = moving && e.target.closest && e.target.closest('section[data-drop], [data-head]'), zone = dragged && zoneOf(e);
      if (moving) e.preventDefault();
      if (column && column !== moving && column.parentNode === moving.parentNode) { const all = [...column.parentNode.children]; if (all.indexOf(column) > all.indexOf(moving)) column.after(moving); else column.before(moving); }
      if (dragged) light(zone && setsFor(zone).length ? zone : null);
      if (zone && setsFor(zone).length) e.preventDefault();
    });
    document.addEventListener('drop', (e) => {
      if (dragged && zoneOf(e)) {
        e.preventDefault();
        const t = find(dragged);
        change(t, Object.assign({}, ...setsFor(zoneOf(e)).map((set) => set(t))));
      } else if (moving) {
        e.preventDefault();
        const root = moving.closest('[data-tasks]'), f = folderOf(inFolder(root.dataset.tasks)), ids = [...moving.parentNode.querySelectorAll('[data-column]')].map((h) => h.dataset.column.slice(7)), all = statusesOf(f.id);
        f.statuses = [...ids.map((id) => all.find((s) => s.id === id)), ...all.filter((s) => !ids.includes(s.id))].map((s) => ({ ...s }));
        moving = null;
        changedNow();
      }
    });
    document.addEventListener('dragend', () => {
      if (dragged) document.querySelectorAll(`[data-task-row="${dragged}"]`).forEach((c) => c.classList.remove('opacity-40'));
      light(null);
      // Let go beside the board: the columns go back
      if (moving) refresh(moving.closest('[data-tasks]'));
      dragged = moving = null;
    });

    // ── The page (MyTasks.svelte) ──

    T.page('tasks', {
      title: 'Tasks', icon: 'tasks',
      draw(root) {
        const TABS = [['assigned', 'Assigned'], ['created', 'Created']];
        const draw = () => fill(root, html`<div class="flex h-full min-h-0 flex-col">
          <div role="tablist" aria-label="Tasks" class="flex shrink-0 items-center gap-0.5 px-1.5 pt-1 pb-1.5 md:gap-1 md:px-2.5">${TABS.map(([id, name]) => html`<button type="button" role="tab" aria-selected="${String(id === st.tab)}" class="inline-flex min-w-fit items-center px-1 text-sm transition ${id === st.tab ? 'text-base-900 dark:text-base-100' : 'text-base-300 hover:text-base-700 dark:text-base-600 dark:hover:text-base-0'}" data-my="${id}">${name}</button>`)}</div>
          <div class="min-h-0 flex-1">${view(st.tab)}</div></div>`);
        root.onclick = (e) => { const tab = e.target.closest('[data-my]'); if (tab) { st.tab = tab.dataset.my; T.save(); draw(); refresh(root.querySelector('[data-tasks]')); } };
        draw();
        refresh(root.querySelector('[data-tasks]'));
      },
    });

    // ── One task (Task.svelte) ──

    const RAIL = 'mb-1 text-[0.6875rem] text-base-400 dark:text-base-500', PART = 'mb-1.5 text-xs text-base-400 dark:text-base-500';
    function rail(t) {
      const field = (name, control) => html`<div><div class="${RAIL}">${name}</div>${control}</div>`;
      return html`${field('Status', statusButton(t, true))}${field('Priority', priorityButton(t, true))}${field('Assignee', personButton(t, true))}${field('Due date', dueButton(t, true))}
        ${field('Tags', html`<div class="flex" data-tags-shown>${tagButton(t, 6)}</div>`)}${field('Folder', folderButton(t))}
        <div class="text-[0.6875rem] leading-5 text-base-400 dark:text-base-500"><div>Created by ${T.who(t.by)}</div><div>${say(t.made, { month: 'long', day: 'numeric', year: 'numeric' })}</div></div>`;
    }
    const path = (t) => html`<button type="button" class="truncate transition-colors hover:text-base-700 dark:hover:text-base-200" data-go="folder">${folderOf(t.folder).name}</button><span aria-hidden="true">›</span><span class="tabular-nums">#${t.number}</span>
      <button type="button" class="ms-1 flex size-6 items-center justify-center rounded-lg text-base-400 transition-colors hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-label="More" aria-haspopup="menu" data-go="more">${icon('p-dots', 'size-3.5')}</button>`;
    function chatRows(t) {
      const chats = t.chats.filter((key) => window.__tdpChat.title(key));
      if (!chats.length) return html`<p class="text-xs text-base-400 dark:text-base-500">Start a chat to work on this task with a model or an agent.</p>`;
      return html`<ul class="flex flex-col">${chats.map((key) => html`<li><button type="button" class="-mx-2 flex min-h-8 w-[calc(100%+1rem)] items-center gap-2 rounded-xl px-2 py-1.5 text-start text-[0.8125rem] text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0" data-task-chat="${key}"><span class="flex size-4 shrink-0 items-center justify-center">${icon('chat', 'size-3.5')}</span><span class="min-w-0 flex-1 truncate">${window.__tdpChat.title(key)}</span><span class="shrink-0 text-[0.6875rem] text-base-400 dark:text-base-500">${T.who(T.me)}</span></button></li>`)}</ul>`;
    }
    function activity(t) {
      const name = (to) => (statusesOf(t.folder).find((s) => s.id === to) || { name: to }).name;
      const line = (who, text, at) => html`<li><span class="text-base-700 dark:text-base-200">${T.who(who)}</span> ${text} · ${ago(at)}</li>`;
      return html`${line(t.by, 'created the task', t.made)}${t.history.map((h) => line(h.who, h.text || `changed status from ${h.from} to ${name(h.to)}`, h.at))}`;
    }

    // Comments (comments/CommentItem.svelte and CommentComposer.svelte). `to` is '' for one of its own, or
    // the id of the one it answers or changes
    const composer = (t, to, saving) => html`<div class="w-full" data-composer="${to}"><div class="relative rounded-2xl border border-base-100/50 dark:border-base-850/50 hover:border-base-200/70 focus-within:border-base-100/70 hover:dark:border-base-800/70 focus-within:dark:border-base-800/70 transition bg-base-0/5 dark:bg-base-500/5 ps-3 pb-2.5 pt-2.5">
      <div class="scrollbar-hidden text-left bg-transparent dark:text-base-100 outline-hidden w-full resize-none h-fit ${saving ? 'pe-16' : 'pe-12'} max-h-96 overflow-auto"><div dir="auto" class="relative w-full min-w-full input-prose min-h-5 h-full text-[0.8125rem]! leading-5! [&_.tiptap>p:first-child]:mt-0! [&_.tiptap>p:last-child]:mb-0!"><div contenteditable="true" role="textbox" aria-multiline="true" aria-label="Add a comment…" class="tiptap ProseMirror">${raw(saving || '')}</div></div></div>
      <div class="absolute bottom-2 end-2.5 flex items-center"><button type="button" aria-label="${saving ? 'Save' : to ? 'Reply' : 'Comment'}" class="flex h-6 shrink-0 items-center justify-center bg-base-1000 text-base-0 transition hover:bg-base-900 disabled:bg-base-200 disabled:text-base-500 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100 dark:disabled:bg-base-600 dark:disabled:text-base-900 ${saving ? 'rounded-md px-2 text-xs' : 'size-6 rounded-full'}" data-say disabled>${saving ? 'Save' : icon('n-send', 'size-4')}</button></div>
    </div></div>`;
    function comment(t, c, about) {
      const open = st.reply && st.reply.id === c.id ? st.reply : {};
      return html`<div data-comment="${c.id}"><div class="flex flex-col justify-between w-full max-w-full mx-auto group relative px-3 py-1.5! rounded-lg bg-transparent hover:bg-transparent!">
          <div class="mb-1.5 flex min-w-0 items-center gap-2"><div class="-ms-1 size-6 shrink-0">${T.avatar(c.who, 'size-6 shrink-0')}</div><span class="min-w-0 truncate text-[0.8125rem] font-medium text-base-900 dark:text-base-100">${T.who(c.who)}</span><span class="ms-auto shrink-0 text-xs text-base-400 dark:text-base-500" data-tip="${fullDate(c.at)}">${ago(c.at)}</span>
            ${!c.gone && html`<button type="button" aria-label="More" aria-haspopup="menu" class="flex size-6 items-center justify-center rounded-md text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-200 transition" data-say-more>${icon('p-dots', 'size-4')}</button>`}</div>
          ${c.gone ? html`<p class="text-xs text-base-500">Comment deleted</p>` : open.edit ? html`<div class="py-2">${composer(t, c.id, c.body)}</div>` : html`${about}<div class="input-prose comment-text text-[0.8125rem]! leading-5! text-base-600 dark:text-base-300">${raw(c.body)}</div>
          ${c.reacts.length > 0 && html`<div class="mt-1 flex flex-wrap items-center gap-1">${c.reacts.map((r) => html`<button type="button" class="flex items-center gap-1.5 transition rounded-xl px-2 py-1 bg-blue-300/10 outline outline-blue-500/50 outline-1 text-xs" aria-label="${r}" data-react="${r}">${r}<span class="font-normal text-blue-500">1</span></button>`)}</div>`}
          <div class="mt-1 flex h-5 items-center gap-3"><button type="button" class="text-xs text-base-500 hover:text-base-900 dark:hover:text-base-200 transition" data-answer>Reply</button></div>`}
        </div>
        ${open.id && !open.edit && html`<div class="ms-4">${composer(t, c.id)}</div>`}
        ${c.replies.length > 0 && html`<div class="ms-4 border-s border-base-200/40 dark:border-base-700/30">${c.replies.map((r) => comment(t, r))}</div>`}
      </div>`;
    }
    const everyComment = (list) => list.flatMap((c) => [c, ...everyComment(c.replies)]);
    const thread = (t) => t.comments.map((c) => html`<div class="-mx-0.5 my-0.5">${comment(t, c)}</div>`);

    function drawTask(root, t) {
      fill(root, html`<div class="w-full px-2.5 pt-0.5 pb-16 @container md:px-3.5" data-task="${t.id}"><div class="grid w-full gap-7 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div class="min-w-0">
          <div class="flex items-center gap-1 text-xs text-base-400 dark:text-base-500" data-path>${path(t)}</div>
          <input class="mt-2 w-full bg-transparent text-xl font-medium text-base-900 outline-hidden dark:text-base-0" aria-label="Task title" autocomplete="off" value="${t.title}" data-title>
          <div class="mt-3"><div dir="auto" class="relative w-full min-w-full input-prose min-h-[60px] text-[0.8125rem]! leading-relaxed! text-base-700 dark:text-base-200"><div contenteditable="true" role="textbox" aria-multiline="true" aria-label="Add description…" class="tiptap ProseMirror" data-description>${raw(t.body)}</div></div></div>
          <section class="mt-8"><div class="flex items-center justify-between"><h3 class="${PART}">Chats</h3><button type="button" class="flex h-6 items-center gap-1 rounded-lg px-1 text-xs text-base-500 transition-colors hover:text-base-800 dark:text-base-400 dark:hover:text-base-100" data-go="chat">${icon('plus', 'size-3.5')}New Chat</button></div><div data-chats>${chatRows(t)}</div></section>
          <section class="mt-8"><h3 class="${PART}">Activity</h3><ul class="flex flex-col gap-1.5 text-xs text-base-500 dark:text-base-400" data-history>${activity(t)}</ul>
            <hr class="mt-8 mb-4 border-base-50/80 dark:border-base-850/50"><div class="flex flex-col"><div class="shrink-0 pb-2">${composer(t, '')}</div><div class="w-full" data-thread>${thread(t)}</div></div></section>
        </div>
        <aside class="flex flex-col gap-4 text-base-700 dark:text-base-200">${rail(t)}</aside>
      </div></div>`);
      const page = root.firstElementChild, text = page.querySelector('[data-description]'), title = page.querySelector('[data-title]');
      let before = t.body;
      T.library.prose(text, () => { t.body = text.innerHTML; T.save(); }, 'Add description…');
      // It counts as a change once one is done writing
      text.addEventListener('blur', () => { if (t.body === before) return; before = t.body; t.at = Date.now(); changedNow(); });
      title.addEventListener('blur', () => { const name = title.value.trim(); if (!name) title.value = t.title; else change(t, { title: name }); });
      title.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) title.blur(); });
      page.querySelectorAll('[data-composer]').forEach(startComposer);
    }
    // All but the fields one writes in
    function refreshPage(page) {
      const t = find(page.dataset.task), tab = [...document.querySelectorAll('.page-tab')].find((x) => x.dataset.panelTab === 'page:task:' + page.dataset.task);
      if (!t) { fill(page.parentNode, MISSING); return; }
      const put = (selector, content) => fill(page.querySelector(selector), content);
      put('[data-path]', path(t));
      put('[data-chats]', chatRows(t));
      put('[data-history]', activity(t));
      put('aside', rail(t));
      const title = page.querySelector('[data-title]');
      if (title !== document.activeElement) title.value = t.title;
      if (tab && T.active() && T.active().el === tab) T.title(`#${t.number} ${t.title}`);
    }
    const MISSING = html`<div class="p-6 text-sm text-base-500 dark:text-base-400">This task was deleted, or you no longer have access to it.</div>`;
    T.page('task', {
      title: 'Task', icon: 'tasks',
      draw(root, params) {
        const t = find(params.id);
        if (!t) { fill(root, MISSING); return 'Task'; }
        drawTask(root, t);
        return `#${t.number} ${t.title}`;
      },
    });

    const GO = {
      folder: (t) => T.chat('folder:' + t.folder),
      more: (t, button) => T.menu(button, [
        { label: 'Copy link', icon: 'task:copy', run: () => T.copy('/tasks/' + t.id, 'Copied link to clipboard') },
        { label: 'Delete', icon: 'task:trash', run: () => T.confirm('Delete task?', `This deletes #${t.number} with its history and comments. Its chats stay.`, () => remove(t), null, 'Delete') },
      ], { align: 'start', cls: 'w-40 thin-checks' }),
      // The chat starts in the task's folder, with the task as its first message
      chat(t) {
        const text = document.createElement('div');
        text.innerHTML = t.body;
        T.chat('folder:' + t.folder);
        window.__tdpComposer.quote([`#${t.number} ${t.title}`, T.library.toMd(text).trim()].filter(Boolean).join('\n\n'));
      },
    };
    function remove(t) {
      st.list.splice(st.list.indexOf(t), 1);
      const tab = T.active();
      if (tab && tab.name === 'task' && tab.own === t.id) T.close(tab);
      changedNow();
      T.chat('folder:' + t.folder);
    }
    on(body, 'click', '[data-task] [data-go]', (button) => GO[button.dataset.go](find(button.closest('[data-task]').dataset.task), button));
    on(body, 'click', '[data-task-chat]', (button) => T.chat(button.dataset.taskChat));

    // ── What one writes under a task ──

    function startComposer(box) {
      const field = box.querySelector('.tiptap'), send = box.querySelector('[data-say]'), check = () => { send.disabled = !field.textContent.trim(); };
      T.library.prose(field, check, 'Add a comment…');
      check();
      field.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && box.dataset.composer) { e.stopPropagation(); answer(box, null); }
        // Before the editor makes a new line of it
        if (e.key !== 'Enter' || e.shiftKey || e.isComposing || (T.pref('Input/Enter Key Behavior', 'Enter to Send') !== 'Enter to Send' && !e.ctrlKey && !e.metaKey)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        send.click();
      }, true);
    }
    // For what else can be written about: comments.js and the canvas (boards.js) keep their lists and do the rest
    // themselves. `about` stands over the text: the passage it is about
    T.commentView = {
      comment: (c, about) => comment(null, c, about), composer: (to, saving) => composer(null, to, saving), start: startComposer,
      reply(to) { if (to !== undefined) st.reply = to; return st.reply; },
    };
    function answer(at, to) {
      const page = at.closest('[data-task]');
      st.reply = to;
      T.save();
      if (!page) { at.dispatchEvent(new Event('tdp:answered', { bubbles: true })); return; }
      fill(page.querySelector('[data-thread]'), thread(find(page.dataset.task)));
      page.querySelectorAll('[data-thread] [data-composer]').forEach((box) => { startComposer(box); box.querySelector('.tiptap').focus(); });
    }
    on(body, 'click', '[data-task] [data-say]', (button) => {
      const box = button.closest('[data-composer]'), page = button.closest('[data-task]'), t = find(page.dataset.task), field = box.querySelector('.tiptap'), to = everyComment(t.comments).find((c) => c.id === box.dataset.composer);
      if (!field.textContent.trim()) return;
      if (to && st.reply.edit) to.body = field.innerHTML;
      else (to ? to.replies : t.comments)[to ? 'push' : 'unshift']({ id: `own-${st.next++}`, who: T.me, at: Date.now(), body: field.innerHTML, reacts: [], replies: [] });
      if (!to) { box.parentNode.replaceChildren(el(composer(t, ''))); startComposer(page.querySelector('[data-composer=""]')); page.querySelector('[data-composer=""] .tiptap').focus(); }
      answer(page, null);
    });
    const commentAt = (button) => { const t = find(button.closest('[data-task]').dataset.task); return everyComment(t.comments).find((c) => c.id === button.closest('[data-comment]').dataset.comment); };
    on(body, 'click', '[data-task] [data-answer]', (button) => { const { id } = commentAt(button); answer(button, st.reply && st.reply.id === id ? null : { id }); });
    const react = (button, c, sign) => { c.reacts = c.reacts.includes(sign) ? c.reacts.filter((r) => r !== sign) : [...c.reacts, sign]; answer(button, st.reply); };
    on(body, 'click', '[data-task] [data-react]', (button) => react(button, commentAt(button), button.dataset.react));
    on(body, 'click', '[data-task] [data-say-more]', (button) => {
      const c = commentAt(button), page = button.closest('[data-task]');
      T.menu(button, [
        ...(c.reacts.length ? [] : [{ label: 'Add Reaction', icon: 'p-smile', run: () => setTimeout(() => T.pickEmoji(button, (sign) => react(page, c, sign))) }]),
        ...(c.who === T.me ? [{ label: 'Edit', icon: 'p-pencil', run: () => answer(page, { id: c.id, edit: true }) }] : []),
        { label: 'Copy link', icon: 'auto:link', run: () => T.copy('/tasks/' + page.dataset.task, 'Copied') },
        '-', { label: 'Delete', icon: 'p-bin', run: () => T.confirm('Delete comment?', 'This cannot be undone. Replies will remain visible.', () => {
          const t = find(page.dataset.task), take = (list) => { const at = list.indexOf(c); if (at >= 0) { if (c.replies.length) c.gone = true; else list.splice(at, 1); } else list.forEach((other) => take(other.replies)); };
          take(t.comments);
          answer(page, null);
        }) },
      ], { cls: 'min-w-36' });
    });

    // ── A new task (TaskModal.svelte) ──

    const PANEL = 'm-auto max-w-full mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850';
    const SAVE = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0';
    const EMPTY = '<p><br></p>';
    const fields = (f) => html`${statusButton(f, true)}${priorityButton(f, true)}${f.folder && personButton(f, true)}${dueButton(f, true)}${f.folder && html`<div class="flex" data-tags-shown>${tagButton(f, 4, true)}</div>`}`;
    const formHead = (f) => html`${folderButton(f)}<span aria-hidden="true">›</span><h2>New task</h2>`;
    function openForm(folder) {
      const to = folder || (folders().some((f) => f.id === st.folder) ? st.folder : '');
      st.form = { folder: to, title: '', body: EMPTY, status: matching(statusesOf(to), 'todo'), priority: '', for: '', due: '', tags: [], since: Date.now(), more: false };
      T.save();
      drawForm();
    }
    function setForm(changes) {
      const f = st.form, box = document.querySelector('[data-task-form]');
      if (changes.folder !== undefined && changes.folder !== f.folder) Object.assign(f, { for: '', status: matching(statusesOf(changes.folder), 'todo') });
      Object.assign(f, changes);
      T.save();
      fill(box.querySelector('[data-form-head]'), formHead(f));
      fill(box.querySelector('[data-fields]'), fields(f));
    }
    function drawForm() {
      const f = st.form;
      const box = T.modal(html`<div class="${PANEL} w-[42rem]" data-task-form><div class="flex flex-col px-4 pt-3 pb-4">
        <div class="flex items-center justify-between pb-2"><div class="flex min-w-0 items-center gap-1 text-xs text-base-500 dark:text-base-400" data-form-head>${formHead(f)}</div><button type="button" aria-label="Close" class="rounded-lg p-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200" data-shut-form>${icon('x', 'size-4')}</button></div>
        <input class="w-full bg-transparent text-base font-medium outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Task title" aria-label="Task title" autocomplete="off" value="${f.title}" data-form-title>
        <div class="mt-1.5 max-h-60 overflow-y-auto"><div dir="auto" class="relative w-full min-w-full input-prose min-h-[60px] text-sm!"><div contenteditable="true" role="textbox" aria-multiline="true" aria-label="Add description…" class="tiptap ProseMirror">${raw(f.body)}</div></div></div>
        <div class="mt-3 flex flex-wrap items-center gap-1 text-base-600 dark:text-base-300" data-fields>${fields(f)}</div>
        <div class="mt-4 flex items-center justify-end gap-3"><label class="flex items-center gap-2 text-xs text-base-500 dark:text-base-400">${T.toggle(f.more, 'Create more', raw('data-more'))}Create more</label><button type="button" class="${SAVE}" data-create-task>Create task</button></div>
      </div></div>`, '', () => { if (!st.statuses) { st.form = null; T.save(); } });
      const title = box.querySelector('[data-form-title]'), text = box.querySelector('.tiptap');
      const prose = T.library.prose(text, () => { f.body = text.innerHTML; T.save(); }, 'Add description…');
      title.addEventListener('input', () => { f.title = title.value; T.save(); });
      title.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); create(); } });
      on(box, 'click', '[data-shut-form]', () => T.closeModal());
      on(box, 'click', '[data-more]', (button) => { f.more = T.flip(button); T.save(); });
      on(box, 'click', '[data-create-task]', create);
      function create() {
        if (!f.title.trim()) { T.toast('Enter a title', 'error'); return; }
        if (!f.folder) { T.toast('Choose a folder', 'error'); return; }
        const { more, ...task } = f, now = Date.now();
        st.list.push({ ...task, id: 'task-' + st.next++, title: f.title.trim(), number: numberIn(f.folder), by: T.me, at: now, made: now, since: now, tags: [...f.tags], chats: [], comments: [], history: [] });
        st.folder = f.folder;
        changedNow();
        if (!more) { T.closeModal(); return; }
        title.value = f.title = '';
        prose.replace(EMPTY);
        f.body = text.innerHTML;
        title.focus();
      }
    }

    // ── A folder's statuses (chat/Placeholder/FolderStatusesModal.svelte) ──

    const SHAPES = [['', 'No category'], ['backlog', 'Dashed'], ['todo', 'Ring'], ['in_progress', 'Half'], ['waiting', 'Three quarters'], ['done', 'Done'], ['canceled', 'Canceled']];
    function openStatuses(folder) {
      const own = (folderOf(folder).statuses || []).length > 0;
      st.statuses = { folder, own, form: !!st.form, list: statusesOf(folder).map((s) => ({ ...s })) };
      T.save();
      if (st.form) T.closeModal();
      drawStatuses();
    }
    function drawStatuses() {
      const draft = st.statuses, GRIP = '<svg class="size-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><circle cx="4" cy="3" r="1"></circle><circle cx="8" cy="3" r="1"></circle><circle cx="4" cy="6" r="1"></circle><circle cx="8" cy="6" r="1"></circle><circle cx="4" cy="9" r="1"></circle><circle cx="8" cy="9" r="1"></circle></svg>';
      const QUIET = 'flex h-8 w-full items-center gap-2 rounded-lg px-1 text-sm text-base-500 transition hover:text-base-800 dark:text-base-400 dark:hover:text-base-200';
      const offers = () => (draft.own ? [] : [...STATUSES.slice(0, 3), WAITING, STATUSES[3]].filter((s) => !draft.list.some((one) => one.name.trim().toLowerCase() === s.name.toLowerCase())));
      const rows = () => html`${draft.list.map((s, i) => html`<div class="group flex h-8 items-center gap-2 rounded-lg px-1 transition-opacity" data-at="${i}" draggable="true">
          <span class="flex w-3 shrink-0 cursor-grab justify-center text-base-300 opacity-0 transition group-hover:opacity-100 dark:text-base-600" aria-hidden="true">${raw(GRIP)}</span>
          <button type="button" class="flex size-6 shrink-0 items-center justify-center rounded-lg transition hover:bg-base-50 dark:hover:bg-base-850" aria-label="Change status icon" title="Change status icon" aria-haspopup="dialog" data-look>${statusIcon(s)}</button>
          <input class="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Status name" aria-label="Status name" maxlength="40" autocomplete="off" value="${s.name}">
          <button type="button" class="rounded-lg p-1 text-base-400 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 hover:text-base-700 dark:hover:text-base-200" aria-label="Delete status" data-drop-status>${icon('x', 'size-3.5')}</button>
        </div>`)}
        <div class="group flex h-8 items-center gap-2 rounded-lg px-1"><span class="w-3 shrink-0"></span><span class="flex size-6 shrink-0 items-center justify-center">${statusIcon({})}</span><span class="flex-1 text-sm text-base-500 dark:text-base-400">No status</span><span class="px-1 text-xs text-base-400 dark:text-base-500">Default</span></div>
        <button type="button" class="${QUIET}" data-add-status><span class="w-3 shrink-0"></span><span class="flex size-6 items-center justify-center">${icon('tab-plus', 'size-3.5')}</span>Add status</button>
        ${offers().length > 0 && html`<div class="px-1 pt-2 pb-1 text-xs text-base-400 dark:text-base-500">Suggestions</div>${offers().map((s) => html`<button type="button" class="group ${QUIET}" data-offer="${s.id}"><span class="w-3 shrink-0"></span><span class="flex size-6 items-center justify-center opacity-60 transition group-hover:opacity-100">${statusIcon(s)}</span><span class="flex-1 text-start">${s.name}</span>${icon('tab-plus', 'size-3.5 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100')}</button>`)}`}`;
      const box = T.modal(html`<div class="${PANEL} w-[30rem]"><div class="px-4 pt-3 pb-4 dark:text-base-200">
        <div class="flex items-center justify-between pb-2 dark:text-base-300"><h2 class="text-sm">Statuses</h2><button type="button" aria-label="Close" class="rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200" data-shut-statuses>${icon('x', 'size-4')}</button></div>
        <div class="max-h-[60vh] overflow-y-auto" data-statuses>${rows()}</div>
        <p class="mt-2 text-xs text-base-400 dark:text-base-500">Chats in a deleted status go back to “No status”.</p>
        <div class="mt-3 flex justify-end"><button type="button" class="${SAVE}" data-save-statuses>Save</button></div>
      </div></div>`, '', () => { const again = draft.form && st.form; st.statuses = null; T.save(); if (again) drawForm(); });
      const part = box.querySelector('[data-statuses]'), redraw = () => { T.save(); fill(part, rows()); }, at = (e) => draft.list[e.closest('[data-at]').dataset.at];
      const add = (s) => { draft.list.push({ ...s, id: 's_' + Date.now().toString(36) + draft.list.length }); redraw(); };
      let from = null;
      on(box, 'click', '[data-shut-statuses]', () => T.closeModal());
      on(box, 'input', '[data-at] input', (field) => { at(field).name = field.value; T.save(); });
      on(box, 'keydown', '[data-at] input', (field, e) => { if (e.key === 'Enter' && !e.isComposing) save(); });
      on(box, 'click', '[data-drop-status]', (b) => { draft.list.splice(b.closest('[data-at]').dataset.at, 1); redraw(); });
      on(box, 'click', '[data-add-status]', () => { add({ name: '', glyph: 'todo', color: 'gray' }); [...part.querySelectorAll('input')].at(-1).focus(); });
      on(box, 'click', '[data-offer]', (b) => add([...STATUSES, WAITING].find((s) => s.id === b.dataset.offer)));
      on(box, 'click', '[data-save-statuses]', save);
      on(box, 'dragstart', '[data-at]', (hit, e) => { from = Number(hit.dataset.at); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', hit.dataset.at); });
      on(box, 'dragover', '[data-at]', (hit, e) => { if (from !== null) e.preventDefault(); });
      on(box, 'drop', '[data-at]', (hit, e) => { if (from === null) return; e.preventDefault(); draft.list.splice(hit.dataset.at, 0, draft.list.splice(from, 1)[0]); from = null; redraw(); });
      box.addEventListener('dragend', () => { from = null; });
      on(box, 'click', '[data-look]', (button) => {
        const s = at(button), n = button.closest('[data-at]').dataset.at;
        T.popup(button, (menu) => {
          const CELL = 'flex items-center justify-center transition hover:bg-base-50 dark:hover:bg-base-800';
          const draw = () => fill(menu, html`<div class="px-2 pt-1.5 pb-0.5 text-xs text-base-400 dark:text-base-500">Icon</div>
            <div class="flex gap-0.5 px-1 pb-1">${SHAPES.map(([glyph, name]) => html`<button type="button" role="menuitemradio" aria-checked="${String(!s.icon && (s.glyph || '') === glyph)}" aria-label="${name}" title="${name}" class="size-7 rounded-lg ${CELL} ${!s.icon && (s.glyph || '') === glyph && 'bg-base-50 dark:bg-base-800'}" data-glyph="${glyph}">${statusIcon({ glyph, color: s.color })}</button>`)}</div>
            <div class="px-2 pt-0.5 pb-0.5 text-xs text-base-400 dark:text-base-500">Color</div>
            <div class="grid grid-cols-8 gap-0.5 px-1 pb-1">${COLORS.map((color) => html`<button type="button" role="menuitemradio" aria-checked="${String(s.color === color)}" aria-label="${color}" title="${color}" class="size-5 rounded-md ${CELL}" data-tone="${color}"><span class="size-2.5 rounded-full ${DOTS[color]} ${s.color === color && !s.icon && 'ring-2 ring-base-300 ring-offset-1 ring-offset-base-0 dark:ring-base-600 dark:ring-offset-base-850'}"></span></button>`)}</div>
            ${LINE}<button type="button" role="menuitem" class="${ROW}" data-emoji-pick><span class="flex-1">Use emoji…</span>${tick(s.icon)}</button>`);
          const put = (changes) => { Object.assign(s, changes); T.save(); fill(part.querySelector(`[data-at="${n}"] [data-look]`), statusIcon(s)); draw(); };
          on(menu, 'click', '[data-glyph]', (b) => put({ glyph: b.dataset.glyph, icon: '' }));
          on(menu, 'click', '[data-tone]', (b) => put({ color: b.dataset.tone, icon: '' }));
          on(menu, 'click', '[data-emoji-pick]', () => { T.closeMenu(); setTimeout(() => T.pickEmoji(button, (sign) => { s.icon = sign; redraw(); })); });
          draw();
        }, { align: 'start', cls: 'w-48 p-0.5' });
      });
      function save() {
        const list = draft.list.map((s) => ({ ...s, name: s.name.trim() })).filter((s) => s.name), names = list.map((s) => s.name.toLowerCase()), f = folderOf(draft.folder), was = statusesOf(f.id);
        if (new Set(names).size !== names.length || names.includes('no status')) { T.toast('Status names must be unique.', 'error'); return; }
        // What stood in a status that is gone goes to one of the same kind
        st.list.filter((t) => t.folder === f.id && list.length && !list.some((s) => s.id === t.status)).forEach((t) => { t.status = matching(list, (was.find((s) => s.id === t.status) || {}).glyph); });
        f.statuses = list;
        if (st.form && st.form.folder === f.id && !statusesOf(f.id).some((s) => s.id === st.form.status)) st.form.status = matching(statusesOf(f.id), 'todo');
        changedNow();
        T.closeModal();
      }
    }

    // ── For the page of a folder ──

    T.tasks = {
      view, refresh, statusIcon, statusesOf, openStatuses,
      count: (folder) => st.list.filter((t) => t.folder === folder).length,
      // Folder overview: what is still to do, the ones changed last on top
      overview: (folder) => st.list.filter((t) => t.folder === folder && isOpen(t)).sort((a, b) => b.at - a.at).slice(0, 10).map((t) => html`<li class="group flex min-h-8 cursor-pointer items-center gap-2 py-[0.375rem] text-start text-[0.8125rem] leading-5 text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0" data-open-task="${t.id}" role="button" tabindex="0"><span class="flex size-4 shrink-0 items-center justify-center">${statusIcon(statusOf(t))}</span><span class="shrink-0 text-base-400 tabular-nums dark:text-base-500">#${t.number}</span><span class="min-w-0 truncate">${t.title}</span></li>`),
      // A folder goes with its tasks
      drop(folder) { st.list = st.list.filter((t) => t.folder !== folder); if (st.folder === folder) st.folder = ''; delete st.seen['folder:' + folder]; changedNow(); },
      // A chat that was started in a folder: one of a task begins with its number and title
      started(folder, key, text) {
        const t = st.list.find((one) => one.folder === folder && (text === `#${one.number} ${one.title}` || text.startsWith(`#${one.number} ${one.title}\n`)));
        if (t) { t.chats.unshift(key); changedNow(); }
      },
    };
    on(body, 'click', '[data-open-task]', (hit) => openTask(hit.dataset.openTask));
    on(body, 'keydown', '[data-open-task]', (hit, e) => { if (e.key === 'Enter') openTask(hit.dataset.openTask); });
    // Folders are known once places.js has run
    setTimeout(() => { if (st.statuses) drawStatuses(); else if (st.form) drawForm(); });
  },
});
