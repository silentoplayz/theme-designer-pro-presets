// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Settings > Functions, after admin/Functions.svelte and what it opens: the editor, the Valves of a
 * function or a tool (common/Valves.svelte) and the dialog behind the heart (ManifestModal.svelte).
 *
 * What stands in the list comes out of contents.js, which takes it from the event function itself. Its
 * code is the one on GitHub: T.latest gets it once somebody opens the editor.
 */
window.TDPMock.add({
  name: 'plugins',
  icons: {
    split: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z"></path><path d="M12 3V21"></path></svg>',
    lines: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6H20M4 6.01L4.01 5.99889M4 12.01L4.01 11.9989M4 18.01L4.01 17.9989M8 12H20M8 18H20"></path></svg>',
    heart: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"></path></svg>',
  },
  css: `
/* workspace/common/VersionDiffContent.svelte */
.ver-diff { color: var(--color-base-700); }
.dark .ver-diff { color: var(--color-base-300); }
.ver-diff .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.ver-diff .cell { display: grid; grid-template-columns: 2.5rem minmax(0, 1fr); min-width: 0; min-height: 1.25rem; }
.ver-diff .cell.one { grid-template-columns: 2.5rem 2.5rem 1rem minmax(0, 1fr); }
.ver-diff .pair > .cell + .cell { border-left: 1px solid rgb(0 0 0 / 0.06); }
.ver-diff .no { padding: 0 0.5rem; text-align: right; user-select: none; color: var(--color-base-400); border-right: 1px solid rgb(0 0 0 / 0.04); }
.ver-diff .line { padding: 0 0.5rem; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 4; }
.ver-diff .add { background: #dafbe1; color: #116329; }
.ver-diff .del { background: #ffebe9; color: #a40e26; }
.ver-diff .none, .ver-diff .gap { background: rgb(0 0 0 / 0.025); }
.ver-diff .gap { padding: 0.125rem 1rem; text-align: center; color: var(--color-base-400); }
.ver-diff mark { color: inherit; border-radius: 2px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.ver-diff .add mark { background: #16a34a35; }
.ver-diff .del mark { background: #dc262630; }
.dark .ver-diff .add { background: #12261e; color: #aff5b4; }
.dark .ver-diff .del { background: #2d161b; color: #ffdcd7; }
.dark .ver-diff .add mark { background: #22c55e40; }
.dark .ver-diff .del mark { background: #f8717140; }
.dark .ver-diff :is(.none, .gap) { background: rgb(255 255 255 / 0.025); }
.dark .ver-diff :is(.no, .pair > .cell + .cell) { border-color: rgb(255 255 255 / 0.06); }
@layer components {
  .fn-page { height: 100%; font-size: 16px; line-height: 1.5; }
  .fn-page [data-do], .fn-page [data-row], .fn-valves [data-do], .fn-valves select { cursor: pointer; }
  .fn-valves select { appearance: none; }
  .dark .fn-valves select { background-color: var(--color-base-900); }
  .fn-valves textarea { display: block; }
}
.tdp-menu.fn-create { width: 170px; min-width: 0; }
.tdp-menu.fn-more { width: 180px; }
.tdp-menu.fn-filter { width: 192px; }
`,
  run(T) {
    const { html, icon } = T, D = window.__tdpDialogs, PAGE = 'a:Functions';
    const S = T.store('plugins', {
      q: '', view: '', type: '', sort: 'updated_at', down: true, edit: null, dialog: null,
      items: T.contents.functions.map(({ minutes, ...it }) => ({ ...it, at: Date.now() - minutes * 6e4, on: it.on !== false,
        // As the note "How we've set the valves" says
        ...(it.id === 'theme_designer_pro' && { values: { calm_chat_column: true, draft_mode_default: true, allowed_import_domains: 'raw.githubusercontent.com, openwebui.com' } }) })),
    });
    // The two starters of a new function, as Open WebUI has them
    const STARTERS = {
      filter: "\"\"\"\ntitle: Example Filter\nauthor: open-webui\nauthor_url: https://github.com/open-webui\nfunding_url: https://github.com/open-webui\nversion: 0.1\n\"\"\"\n\nfrom pydantic import BaseModel, Field\nfrom typing import Optional\n\n\nclass Filter:\n    class Valves(BaseModel):\n        priority: int = Field(\n            default=0, description=\"Priority level for the filter operations.\"\n        )\n        max_turns: int = Field(\n            default=8, description=\"Maximum allowable conversation turns for a user.\"\n        )\n        pass\n\n    class UserValves(BaseModel):\n        max_turns: int = Field(\n            default=4, description=\"Maximum allowable conversation turns for a user.\"\n        )\n        pass\n\n    def __init__(self):\n        # Indicates custom file handling logic. This flag helps disengage default routines in favor of custom\n        # implementations, informing the WebUI to defer file-related operations to designated methods within this class.\n        # Alternatively, you can remove the files directly from the body in from the inlet hook\n        # self.file_handler = True\n\n        # Initialize 'valves' with specific configurations. Using 'Valves' instance helps encapsulate settings,\n        # which ensures settings are managed cohesively and not confused with operational flags like 'file_handler'.\n        self.valves = self.Valves()\n        pass\n\n    async def inlet(self, body: dict, __user__: Optional[dict] = None) -> dict:\n        # Modify the request body or validate it before processing by the chat completion API.\n        # This function is the pre-processor for the API where various checks on the input can be performed.\n        # It can also modify the request before sending it to the API.\n        print(f\"inlet:{__name__}\")\n        print(f\"inlet:body:{body}\")\n        print(f\"inlet:user:{__user__}\")\n\n        if __user__.get(\"role\", \"admin\") in [\"user\", \"admin\"]:\n            messages = body.get(\"messages\", [])\n\n            max_turns = min(__user__[\"valves\"].max_turns, self.valves.max_turns)\n            if len(messages) > max_turns:\n                raise Exception(\n                    f\"Conversation turn limit exceeded. Max turns: {max_turns}\"\n                )\n\n        return body\n\n    async def request(self, body: dict, __user__: Optional[dict] = None) -> dict:\n        # Modify the request body before each model/provider call.\n        print(f\"request:{__name__}\")\n        print(f\"request:body:{body}\")\n        print(f\"request:user:{__user__}\")\n\n        return body\n\n    async def outlet(self, body: dict, __user__: Optional[dict] = None) -> dict:\n        # Modify or analyze the response body after processing by the API.\n        # This function is the post-processor for the API, which can be used to modify the response\n        # or perform additional checks and analytics.\n        print(f\"outlet:{__name__}\")\n        print(f\"outlet:body:{body}\")\n        print(f\"outlet:user:{__user__}\")\n\n        return body\n",
      event: "\"\"\"\ntitle: Example Event\nauthor: open-webui\nauthor_url: https://github.com/open-webui\nfunding_url: https://github.com/open-webui\nversion: 0.1\n\"\"\"\n\nfrom pydantic import BaseModel\n\n\nclass Event:\n    class Valves(BaseModel):\n        pass\n\n    def __init__(self):\n        self.valves = self.Valves()\n\n    async def event(\n        self,\n        event: dict,\n        __event_id__: str = None,\n        __event_name__: str = None,\n        __id__: str = None,\n        __app__=None,\n        __request__=None,\n    ):\n        print(f\"event:{__name__}\")\n        print(f\"event:id:{__event_id__}\")\n        print(f\"event:name:{__event_name__}\")\n        print(f\"event:payload:{event}\")\n",
    };
    // What the dialog shows for a function made from the first one
    const FILTER_VALVES = [
      { key: 'priority', title: 'Priority', type: 'int', default: 0, about: 'Priority level for the filter operations.' },
      { key: 'max_turns', title: 'Max Turns', type: 'int', default: 8, about: 'Maximum allowable conversation turns for a user.' },
    ];

    const PANEL = 'm-auto max-w-full mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 border border-base-0 dark:border-base-850';
    const MAIN = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0';
    const ROW_BUTTON = 'flex size-6 items-center justify-center rounded-lg text-base-400 transition dark:text-base-500';
    const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const FIELD = 'w-full rounded-lg py-2 px-4 text-sm dark:text-base-300 dark:bg-base-850 outline-hidden border border-base-100/30 dark:border-base-850/30';

    const find = (id) => S.items.find((it) => it.id === id);
    const bad = (text) => { T.toast(text, 'error'); return false; };
    const idOf = (name) => name.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    // The lines between the first pair of triple quotes
    const headOf = (text) => Object.fromEntries([...(/^\s*"""([\s\S]*?)"""/.exec(text)?.[1] || '').matchAll(/^\s*([a-z_]+):[ \t]*(.*)$/gm)].map((m) => [m[1], m[2].trim()]));

    // '7 hours ago', as dayjs says it, and the whole date for its tooltip
    T.fromNow = (at) => {
      const seconds = (Date.now() - at) / 1000, minutes = Math.round(seconds / 60), hours = Math.round(seconds / 3600), days = Math.round(seconds / 86400);
      if (seconds < 45) return 'a few seconds ago';
      if (seconds < 90) return 'a minute ago';
      if (minutes < 45) return minutes + ' minutes ago';
      if (minutes < 90) return 'an hour ago';
      if (hours < 22) return hours + ' hours ago';
      if (hours < 36) return 'a day ago';
      return days < 26 ? days + ' days ago' : 'a month ago';
    };
    T.fullDate = (at) => new Date(at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) + ' ' + new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    // ── The list ──

    const FILTERS = [
      ['Owner', 'view', [['', 'All'], ['created', 'Created by you'], ['shared', 'Shared with you']]],
      ['Type', 'type', [['', 'All'], ['pipe', 'Pipe'], ['filter', 'Filter'], ['action', 'Action'], ['event', 'Event']]],
    ];
    function found() {
      const q = S.q.toLowerCase(), way = S.down ? -1 : 1;
      return S.items.filter((it) => (!S.type || it.type === S.type) && (!S.view || (it.owner === T.me) === (S.view === 'created')) && `${it.name}\n${it.id}\n${it.owner}`.toLowerCase().includes(q))
        .sort((a, b) => way * (S.sort === 'name' ? a.name.localeCompare(b.name) : a.at - b.at));
    }
    // Held over the list, Shift puts Delete where the buttons of a row are
    let shift = false;
    function held(on) {
      const at = page()?.querySelector('[data-table]');
      if (on === shift || !at?.offsetParent || (on && (document.querySelector('.confirm-panel, .fn-valves, .tdp-menu') || document.activeElement?.matches('input, textarea')))) return;
      shift = on;
      T.fill(at, table());
    }
    ['keydown', 'keyup'].forEach((type) => document.addEventListener(type, (e) => { if (e.key === 'Shift') held(type === 'keydown'); }));
    window.addEventListener('blur', () => held(false));
    function row(it) {
      const button = (act, name, label) => html`<button class="${ROW_BUTTON}" type="button" data-tip="${label}" aria-label="${label}" data-do="${act}:${it.id}">${icon(name, 'size-4')}</button>`;
      return html`<div class="group flex min-h-8 w-full cursor-pointer items-center gap-2 overflow-hidden rounded-xl px-2 py-1 text-start" role="presentation" data-row="${it.id}">
<div class="flex min-w-0 flex-1 items-center gap-1 overflow-hidden"><div class="flex min-w-0 flex-1 flex-col overflow-hidden"><div class="flex min-w-0 items-center gap-2 overflow-hidden"><div class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden"><div class="shrink-0 rounded-sm bg-base-500/20 px-1 text-[0.625rem] uppercase leading-4 text-base-700 dark:text-base-200">${it.type}</div><div class="min-w-0" data-tip="${it.id}"><button type="button" class="focus-ring block max-w-full truncate rounded text-start text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200" data-do="edit:${it.id}">${it.name}</button></div>${it.version && html`<div class="min-w-0 max-w-[40%] shrink-0 truncate text-[0.6875rem] leading-5 text-base-500">v${it.version}</div>`}<div class="@max-[36rem]:hidden flex shrink-0" data-tip="${T.fullDate(it.at)}"><div class="shrink-0 truncate text-[0.6875rem] leading-5 text-base-400 dark:text-base-600">${T.fromNow(it.at)}</div></div></div></div>
${it.about && html`<div class="min-w-0" data-tip="${it.about}"><div class="mt-0.5 truncate text-[0.6875rem] leading-4 text-base-400 dark:text-base-600">${it.about}</div></div>`}</div></div>
<div class="hidden max-w-44 shrink-0 self-center truncate text-end text-[0.6875rem] leading-5 text-base-500 dark:text-base-500 md:block"><span class="flex max-w-44 items-center gap-1.75">${T.avatar(it.owner, 'size-4 shrink-0')}<span class="min-w-0 max-w-24 truncate">${T.who(it.owner)}</span></span></div>
<div class="ms-2 flex shrink-0 flex-row items-center gap-1.5 self-center">${shift ? button('remove', 'trash', 'Delete') : html`${it.funding && button('support', 'heart', 'Support')}${button('valves', 'valves', 'Valves')}${button('menu', 'more', 'More')}`}<div class="flex h-6 items-center" data-tip="${it.on ? 'Enabled' : 'Disabled'}">${T.toggle(it.on, 'Enabled: ' + it.name, html`data-do="switch:${it.id}"`)}</div></div></div>`;
    }
    function table() {
      const list = found(), mark = (key) => S.sort === key && icon(S.down ? 'down' : 'up', 'size-2');
      return list.length ? html`<div class="@container my-1"><div class="flex w-full items-center gap-2 px-1.5 pb-0.5 text-xs text-base-400 dark:text-base-600"><button class="flex min-w-0 flex-1 items-center gap-1 py-0.5 text-start" type="button" data-do="sort:name">Title${mark('name')}</button><div class="hidden w-44 shrink-0 md:block"></div><button class="@max-[36rem]:hidden flex w-36 shrink-0 items-center justify-end gap-1 py-0.5 text-end" type="button" data-do="sort:updated_at">Updated at${mark('updated_at')}</button></div><div class="grid gap-y-0.5">${list.map(row)}</div></div>`
        : html`<div class="flex w-full flex-col items-center justify-center py-16 pb-24"><div class="max-w-sm text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No functions found</div><div class="text-center text-xs leading-5 text-base-500">Try adjusting your search or filter to find what you are looking for.</div></div></div>`;
    }
    const isFiltered = () => Boolean(S.view || S.type);
    const list = () => html`<div class="w-full"><div class="space-y-1"><div class="flex h-8 flex-1 items-center w-full gap-2"><div class="flex min-w-0 flex-1"><div class="self-center ms-1 me-3">${icon('search', 'size-3.5')}</div><input data-search class="w-full text-sm pe-4 py-1 rounded-e-xl outline-hidden bg-transparent" value="${S.q}" placeholder="Search Functions" aria-label="Search Functions"><div class="self-center ps-1.5 translate-y-[0.5px] rounded-s-xl bg-transparent" data-clear ${!S.q && 'hidden'}><button type="button" class="py-0.5 rounded-full transition hover:text-base-900 dark:hover:text-base-100 text-base-500 dark:text-base-400 px-0" aria-label="Clear search" data-do="clear">${icon('xmark', 'size-3')}</button></div></div>
<div class="flex shrink-0 items-center gap-1"><button type="button" class="${ROUND} ${isFiltered() ? 'text-base-800 dark:text-base-100' : 'text-base-500 dark:text-base-400'}" aria-label="Filter" title="Filter  F" data-do="filter">${icon('filter', 'size-3.75')}${isFiltered() && html`<span class="absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-base-800 dark:bg-base-100"></span>`}</button>
<div class="flex h-6.5 shrink-0 items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-base-500 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400"><button class="focus-ring flex h-full w-6.5 items-center justify-center transition-colors hover:bg-base-100 hover:text-base-900 dark:hover:bg-base-850 dark:hover:text-base-0" type="button" aria-label="Create" title="Create" data-do="create">${icon('plus', 'size-3.5')}</button><button class="focus-ring flex h-full items-center justify-center border-s border-base-100 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0 w-5" type="button" aria-label="Open create menu" title="Open create menu" data-do="createMenu">${icon('down', 'size-2.5')}</button></div></div></div>
<div data-table>${table()}</div></div>
<div class="mt-6 px-2 pb-8" data-community><div class="mb-0.5 text-[0.6875rem] font-normal text-base-400 dark:text-base-600">Made by Open WebUI Community</div><div class="flex w-full items-center justify-between gap-3 px-0 py-1 text-start"><div class="min-w-0"><div class="line-clamp-1 text-[0.8125rem] font-normal text-base-700 dark:text-base-200">Discover a function</div><div class="line-clamp-1 text-xs text-base-500 dark:text-base-500">Discover, download, and explore custom functions</div></div></div></div></div>`;

    // ── The editor ──

    let code = null; // the field for the code, from code.js
    const textOf = (it) => (it.text === undefined ? T.latest(it.source) : Promise.resolve(it.text));
    const drafted = (d) => JSON.stringify([d.id, d.name, d.about, d.text, d.i18n]);
    // What a version is called that nobody described: the start of its id
    const shortId = (it) => [...it.name + it.version + it.at].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16).padStart(8, '0').slice(0, 7);
    const dirty = () => drafted(S.edit.mine || S.edit.draft) !== S.edit.was || Boolean(S.edit.note);
    function openEditor(it, isCopy) {
      const draft = it ? { id: it.id, name: it.name, about: it.about, text: it.text, source: it.source, valves: it.valves, funding: it.funding, i18n: it.i18n } : { id: '', name: '', about: '', text: STARTERS.filter };
      if (isCopy) Object.assign(draft, { id: it.id + '_clone', name: `${it.name} (Clone)` });
      S.edit = { id: it && !isCopy ? it.id : null, isCopy, draft, was: drafted(draft), note: '', starter: 'filter' };
      show();
    }
    const filesOf = (kind) => (d) => [{ path: `${kind}.py`, text: d.text, source: d.source }];
    function editor() {
      const { id, draft: d, note, starter } = S.edit;
      const field = (key, value, hint, cls) => (key === 'id' ? html`<input data-bind="id" class="${cls}" placeholder="${hint}" aria-label="${hint}" value="${value}">` : T.localField(S.edit, key, hint, cls));
      return html`<div class="flex h-full w-full min-w-0 flex-col overflow-hidden"><div class="flex h-full min-h-0 min-w-0 flex-col">
<div class="flex shrink-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-3"><button class="flex h-6 w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-md text-xs text-base-400 transition-colors duration-75 hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" type="button" data-do="back">${icon('left', 'size-3')}<span>Back</span></button>${id && html`<div class="flex shrink-0 items-center"><button type="button" class="flex min-w-0 items-center gap-1.5 text-xs text-base-500 hover:text-base-900 dark:hover:text-base-100" data-do="version"><span>${S.edit.seen || 'Production'}</span><span class="sr-only">Select version</span>${icon('down', 'size-3')}</button></div>`}</div>
<div class="flex shrink-0 items-center gap-1 pe-0.5">${T.language(S.edit)}</div></div>
<div class="flex shrink-0 flex-col gap-2 pb-2 px-1 sm:flex-row sm:items-start"><div class="min-w-0 w-full flex-1"><div data-tip="e.g. My Filter"><div class="min-w-0 flex-1">${field('name', d.name, 'Function Name', 'w-full bg-transparent text-sm outline-hidden')}</div></div>
<div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500">${id ? html`<div class="shrink-0 truncate font-mono" title="${id}">${id}</div>` : html`<div class="min-w-[8rem] flex-1" data-tip="e.g. my_filter">${field('id', d.id, 'Function ID', 'w-full bg-transparent font-mono outline-hidden disabled:text-base-500')}</div>`}<div class="flex min-w-0 flex-1 items-center" data-tip="e.g. A filter to remove profanity from text"><div class="min-w-0 flex-1">${field('about', d.about, 'Function Description', 'w-full bg-transparent text-sm outline-hidden')}</div></div></div></div>
<div class="flex shrink-0 items-center gap-1">${!id && html`<select class="h-7 rounded-lg border border-base-100 bg-transparent px-2 text-xs outline-hidden dark:border-base-800" aria-label="Function starter" data-starter>${[['filter', 'Filter'], ['event', 'Event']].map(([value, label]) => html`<option value="${value}" ${value === starter && 'selected'}>${label}</option>`)}</select>`}</div></div>
<div class="min-h-0 flex-1 overflow-hidden rounded-lg flex flex-col"><div class="h-full min-h-0" ${S.edit.compare ? 'data-diff-host' : S.edit.lang ? 'data-words style="display: flex"' : 'data-code-host'}></div></div>
<div class="shrink-0 py-2 text-xs text-base-500"><div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><div class="min-w-[min(14rem,100%)] flex-1">Warning: Functions can execute arbitrary code. Only install functions from sources you trust.</div><div class="ms-auto flex min-w-0 max-w-full shrink-0 items-center gap-3">${S.edit.seen ? T.versions.bar() : html`<input class="w-32 min-w-0 flex-1 border-0 bg-transparent text-xs outline-hidden placeholder:text-base-400" aria-label="Describe this change" placeholder="Describe this change" value="${note}" data-note><button type="button" class="flex h-7 shrink-0 items-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0" data-do="save" ${id && drafted(d) === S.edit.was && 'disabled'}>${id ? 'Save' : 'Save & Create'}</button>`}</div></div></div></div></div>`;
    }
    const page = () => document.querySelector('.fn-page');
    function touched() {
      const button = page().querySelector('[data-do="save"]');
      if (button) button.disabled = Boolean(S.edit.id) && drafted(S.edit.draft) === S.edit.was;
      T.save();
    }
    function fields() { ['name', 'id', 'about'].forEach((key) => { const at = page().querySelector(`[data-bind="${key}"]`); if (at && at.value !== S.edit.draft[key]) at.value = S.edit.draft[key]; }); }
    // The code of a new function gives it its name
    function typed(text) {
      const { draft: d, id } = S.edit, head = headOf(text);
      d.text = text;
      if (!id && !d.name && head.title) { d.name = head.title; d.id = idOf(d.name); }
      if (!id && !d.about && head.description) d.about = head.description;
      fields();
      touched();
    }
    function mount() {
      const { draft: d, id, seen } = S.edit || {}, against = page()?.querySelector('[data-diff-host]'), host = page()?.querySelector('[data-code-host]');
      if (seen) T.versions.lock(page());
      if (against) T.versions.diff(against, find(id), seen, { label: 'Production', files: filesOf('function'), close: DO.compare });
      const words = page()?.querySelector('[data-words]');
      if (words) T.translations(words, S.edit, d.valves, touched);
      if (!host) return;
      code = T.code(host, {
        text: d.text, source: d.text === undefined ? d.source : undefined, home: find(id)?.home, kind: 'python', label: 'Code Editor', readOnly: Boolean(seen),
        onInput: typed,
        // GitHub can be ahead of what this page was packed with
        onLoad(text) { const it = find(id); if (it) { it.version = headOf(text).version || it.version; T.save(); } },
      });
    }
    function show() {
      if (!page()) return;
      T.fill(page(), S.edit ? editor() : list());
      mount();
      page().closest('.set-scroll').scrollTop = 0;
      T.save();
    }
    function keep() {
      const { id, draft: d } = S.edit, at = Date.now();
      textOf(d).then((text) => {
        const head = headOf(text), type = id ? find(id).type : /^class (Pipe|Filter|Action|Event)\b/m.exec(text)?.[1].toLowerCase();
        if (!type) return bad('No Function class found in the module');
        const now = { name: d.name.trim(), about: d.about.trim(), version: head.version || '', funding: head.funding_url, i18n: d.i18n, at, text: d.text, source: d.text === undefined ? d.source : undefined };
        if (id) T.versions.add(find(id), now, S.edit.note);
        else S.items.push({ ...now, id: d.id, type, owner: T.me, on: false, valves: d.valves || (/max_turns: int = Field/.test(text) ? FILTER_VALVES : []) });
        T.toast('Code formatted successfully');
        T.toast(`Function ${id ? 'updated' : 'created'} successfully`);
        if (id) Object.assign(S.edit, { was: drafted(d), note: '' }); else S.edit = null;
        if (id) { page().querySelector('[data-note]').value = ''; touched(); } else show();
      });
    }

    // common/LanguageModeSelect.svelte: a name can be written in more than one language
    T.languages = { 'en-US': 'English (US)', 'en-GB': 'English (GB)', 'ar': 'Arabic (العربية)', 'ar-BH': 'Arabic (Bahrain)', 'az-AZ': 'Azerbaijani (Azərbaycanca)', 'eu-ES': 'Basque (Euskara)', 'bn-BD': 'Bengali (বাংলা)', 'bs-BA': 'Bosnian (Bosanski)', 'bg-BG': 'Bulgarian (Български)', 'ca-ES': 'Catalan (Català)', 'ceb-PH': 'Cebuano (Binisaya)', 'hr-HR': 'Croatian (Hrvatski)', 'cs-CZ': 'Czech (Čeština)', 'da-DK': 'Danish (Dansk)', 'nl-NL': 'Dutch (Nederlands)', 'et-EE': 'Estonian (Eesti)', 'fo-FO': 'Faroese (Føroyskt)', 'fi-FI': 'Finnish (Suomi)', 'fr-CA': 'French (Canada)', 'fr-FR': 'French (France)', 'gl-ES': 'Galician (Galego)', 'ka-GE': 'Georgian (ქართული)', 'de-DE': 'German (Deutsch)', 'el-GR': 'Greek (Ελληνικά)', 'he-IL': 'Hebrew (עברית)', 'hi-IN': 'Hindi (हिंदी)', 'hu-HU': 'Hungarian (Magyar)', 'id-ID': 'Indonesian (Bahasa Indonesia)', 'ie-GA': 'Irish (Gaeilge)', 'it-IT': 'Italian (Italiano)', 'ja-JP': 'Japanese (日本語)', 'kab-DZ': 'Kabyle (Taqbaylit)', 'ko-KR': 'Korean (한국어)', 'lv-LV': 'Latvian (Latviešu)', 'lt-LT': 'Lithuanian (Lietuvių)', 'ms-MY': 'Malay (Bahasa Malaysia)', 'nb-NO': 'Norwegian Bokmål (Norsk bokmål)', 'fa-IR': 'Persian (فارسی)', 'pl-PL': 'Polish (Polski)', 'pt-BR': 'Portuguese (Brazil)', 'pt-PT': 'Portuguese (Portugal)', 'pa-IN': 'Punjabi (ਪੰਜਾਬੀ)', 'ro-RO': 'Romanian (Română)', 'ru-RU': 'Russian (Русский)', 'sr-RS': 'Serbian (Српски)', 'sk-SK': 'Slovak (Slovenčina)', 'sl-SI': 'Slovenian (Slovenščina)', 'es-ES': 'Spanish (Español)', 'sv-SE': 'Swedish (Svenska)', 'fil-PH': 'Tagalog (Filipino)', 'ta-IN': 'Tamil (தமிழ்)', 'th-TH': 'Thai (ไทย)', 'bo-TB': 'Tibetan (བོད་སྐད་)', 'tr-TR': 'Turkish (Türkçe)', 'tk-TM': 'Turkmen (Türkmençe)', 'uk-UA': 'Ukrainian (Українська)', 'ur-PK': 'Urdu (اردو)', 'ug-CN': 'Uyghur (ئۇيغۇرچە)', 'uz-Cyrl-UZ': 'Uzbek (Cyrillic)', 'uz-Latn-UZ': 'Uzbek (Latin)', 'vi-VN': 'Vietnamese (Tiếng Việt)', 'zh-CN': 'Chinese (简体中文)', 'zh-TW': 'Chinese (繁體中文)', 'dg-DG': 'Doge (🐶)' };
    // `e` is the state of an editor: { draft, lang }. What is written in another language is in draft.i18n
    T.language = (e) => html`<div class="relative inline-flex max-w-full shrink-0 rounded-lg bg-base-50 text-base-900 transition ring-1 ring-inset ring-base-200 hover:bg-base-100 dark:bg-base-850 dark:text-base-100 dark:ring-base-800 dark:hover:bg-base-800 w-fit" data-tip="Editing language">${icon('globe', 'pointer-events-none absolute start-2 top-1/2 size-3 -translate-y-1/2')}<select data-language class="focus-ring min-w-0 max-w-full cursor-pointer appearance-none truncate rounded-lg bg-transparent py-1 ps-6 pe-6 text-xs font-normal outline-hidden ![background-image:none] [field-sizing:content]" aria-label="Editing language"><option value="">Default</option>${Object.entries(T.languages).map(([code, name]) => html`<option value="${code}" ${e.lang === code && 'selected'}>${name}${e.draft.i18n?.[code] ? ' *' : ''}</option>`)}</select>${icon('down', 'pointer-events-none absolute end-2 top-1/2 size-3 -translate-y-1/2')}</div>`;
    T.localField = (e, key, hint, cls) => (e.lang ? html`<input data-local="${key}" class="${cls}" placeholder="${e.draft[key] || hint}" aria-label="${hint}" value="${e.draft.i18n?.[e.lang]?.[key] || ''}">` : html`<input data-bind="${key}" class="${cls}" placeholder="${hint}" aria-label="${hint}" value="${e.draft[key]}">`);
    T.localBar = (e, key, inline) => (e.lang && !e.seen ? html`<div class="${inline ? '' : 'mt-1 justify-end text-[0.6875rem]'} flex shrink-0 items-center gap-2 text-xs text-base-500 dark:text-base-400"><button type="button" data-do="localCopy:${key}">Copy default</button>${e.draft.i18n?.[e.lang]?.[key] ? html`<button type="button" data-do="localDrop:${key}">Use default</button>` : ''}</div>` : '');
    T.localize = (e, key, text) => {
      const all = { ...e.draft.i18n }, own = { ...all[e.lang], [key]: text };
      if (!text.trim()) delete own[key];
      if (Object.keys(own).length) all[e.lang] = own; else delete all[e.lang];
      if (Object.keys(all).length) e.draft.i18n = all; else delete e.draft.i18n;
    };
    // common/TranslationTable.svelte: the names and the explanations of its valves
    T.translations = (host, e, valves = [], changed) => {
      const words = [...new Set(valves.flatMap((v) => [v.title, v.about]).filter(Boolean))].sort(), now = () => e.draft.i18n?.[e.lang] || {}, see = { q: '', mine: false }, button = 'hover:text-base-900 disabled:opacity-40 dark:hover:text-base-100';
      T.fill(host, html`<div class="flex min-h-0 flex-1 flex-col gap-1.5"><div class="flex min-h-7 flex-wrap items-center justify-between gap-x-2 gap-y-1"><div class="text-xs text-base-600 dark:text-base-400">Translations</div><div class="ms-auto flex shrink-0 items-center gap-3 text-xs text-base-500 dark:text-base-400"><button type="button" class="${button}" data-in ${e.seen && 'disabled'}>Import</button><button type="button" class="${button}" data-out>Export</button></div></div>
<div class="flex items-center gap-2 px-2 py-1 text-xs text-base-500 dark:text-base-400">${icon('search', 'size-3.5 shrink-0 text-base-500')}<input data-search-words class="min-w-0 w-full bg-transparent py-0.5 text-xs placeholder:text-base-500 dark:placeholder:text-base-400 outline-hidden" placeholder="Search" aria-label="Search translations"><label class="flex shrink-0 items-center gap-1.5"><input type="checkbox" data-mine>Modified</label></div><div class="min-h-0 flex-1 overflow-y-auto" data-list></div></div>`);
      const draw = () => {
        const list = words.filter((word) => (!see.mine || now()[word]) && `${word} ${now()[word] || ''}`.toLowerCase().includes(see.q.toLowerCase()));
        T.fill(host.querySelector('[data-list]'), list.length ? html`<div class="flex flex-col gap-1.5">${list.map((word) => html`<div class="flex items-end gap-2 px-2"><label class="min-w-0 flex-1 space-y-1"><span class="block whitespace-pre-wrap break-words text-xs text-base-600 dark:text-base-400">${word}</span><textarea rows="1" data-word="${word}" ${e.seen && 'readonly'} class="block min-h-7 max-h-40 min-w-0 w-full resize-none rounded-lg border border-base-100/50 bg-base-50/40 px-2 py-1.5 text-xs text-base-700 outline-hidden transition-colors placeholder:text-base-500 focus:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-400 dark:focus:border-blue-500 [field-sizing:content]" placeholder="Translation">${now()[word] || ''}</textarea></label><div class="mb-0.5 w-6 shrink-0">${now()[word] && !e.seen ? html`<button type="button" class="flex size-6 items-center justify-center text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-label="Use default: ${word}" data-default="${word}">${icon('undo', 'size-3.5')}</button>` : ''}</div></div>`)}</div>` : html`<div class="px-2 py-1 text-xs text-base-500 dark:text-base-400">No results found</div>`);
      };
      T.on(host, 'input', '[data-search-words]', (hit) => { see.q = hit.value; draw(); });
      T.on(host, 'change', '[data-mine]', (hit) => { see.mine = hit.checked; draw(); });
      T.on(host, 'input', '[data-word]', (hit) => { T.localize(e, hit.dataset.word, hit.value); changed(); });
      T.on(host, 'click', '[data-default]', (hit) => { T.localize(e, hit.dataset.default, ''); draw(); changed(); });
      T.on(host, 'click', '[data-out]', () => T.saveFile('translations.json', Object.fromEntries(words.filter((word) => now()[word]).map((word) => [word, now()[word]]))));
      T.on(host, 'click', '[data-in]', () => T.openJson(([all]) => { words.forEach((word) => { if (typeof all[word] === 'string') T.localize(e, word, all[word]); }); draw(); changed(); }));
      draw();
    };
    // ── Versions, for the editors of the workspace too. Saving makes one, and any of them can become the live one again ──

    const BUTTON = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 disabled:opacity-60 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0';
    // What belongs to the thing and not to one version of it
    const LASTS = /^(id|owner|on|access|at|hidden|pinned|versions|live|values|valves|funding|type|global|note|limits)$/;
    const contentOf = (it) => JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(it).filter(([key]) => !LASTS.test(key)))));
    const wear = (it, data) => { Object.keys(contentOf(it)).forEach((key) => { delete it[key]; }); Object.assign(it, JSON.parse(JSON.stringify(data)), { at: Date.now() }); };
    const V = T.versions = {
      // The newest first. The live one is always what the thing is now, which GitHub can have changed
      of(it) {
        it.versions ||= [{ id: shortId(it), note: it.note || '', at: it.at, who: it.owner }];
        it.live ||= it.versions[0].id;
        V.find(it, it.live).data = contentOf(it);
        return it.versions;
      },
      find: (it, id) => it.versions.find((v) => v.id === id),
      // An older one, for things that come with a past
      seed(it, data, note, at) {
        V.of(it);
        it.versions.push({ id: shortId({ name: it.name, version: note, at }), note, at, who: it.owner, data: { ...contentOf(it), ...data } });
      },
      // `aside`: saved, and the live one stays what it is
      add(it, now, note, aside) {
        V.of(it);
        const live = contentOf(it);
        wear(it, { ...live, ...now });
        const made = { id: Math.random().toString(16).slice(2, 9).padEnd(7, '0'), note: (note || '').trim(), at: Date.now(), who: T.me, data: contentOf(it) };
        it.versions.unshift(made);
        if (aside) wear(it, live); else it.live = made.id;
        return made.id;
      },
      promote(it, id) { V.of(it); it.live = id; wear(it, V.find(it, id).data); T.toast('Production version updated'); },
      menu(hit, it, { status = 'Production', seen, pick, drop }) {
        const row = (v) => {
          const said = v.note || v.id, at = new Date(v.at), live = v.id === it.live;
          return html`<div class="group flex h-[1.6875rem] w-full items-center rounded-xl hover:bg-base-50/60 dark:hover:bg-base-800/60"><div class="ms-2 me-2 flex shrink-0">${T.avatar(v.who, 'size-4')}</div>
<button type="button" role="menuitemradio" aria-checked="${String(v.id === (seen || it.live))}" aria-label="${live ? status : said}" class="flex h-full min-w-0 flex-1 items-center gap-2 rounded-xl pe-2 text-start" title="${v.id} · ${at.toLocaleString('en-US')}" data-version="${v.id}"><span class="block min-w-0 flex-1"><span class="block truncate text-xs">${said}</span></span><span class="flex shrink-0 items-center"><time class="whitespace-nowrap text-[0.625rem] text-base-400" datetime="${at.toISOString()}">${T.fromNow(v.at)}</time></span>${live && html`<span class="shrink-0 text-[0.625rem] text-base-400">${status}</span>`}${v.id === (seen || it.live) && icon('check', 'size-3.5 shrink-0 text-blue-500')}</button>${!live && html`<button type="button" aria-label="More Options" class="me-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg text-base-400 hover:text-base-900 dark:hover:text-base-100" data-version-more="${v.id}">${icon('more', 'size-3.5')}</button>`}</div>`;
        };
        T.popup(hit, (box) => {
          const all = V.of(it), older = all.filter((v) => v.id !== it.live);
          T.fill(box, html`${row(V.find(it, it.live))}${older.length > 0 && html`<hr class="my-0.5 border-base-100 dark:border-base-800">`}${older.map(row)}`);
          T.on(box, 'click', '[data-version]', ({ dataset }) => { T.closeMenu(); if (dataset.version !== (seen || it.live)) pick(dataset.version === it.live ? null : dataset.version); });
          T.on(box, 'click', '[data-version-more]', ({ dataset }) => T.menu(hit, [{ label: 'Delete', icon: 'trash', run: () => T.confirm('Delete Version', 'Are you sure you want to delete this version? Child versions will be relinked to this version’s parent.', () => {
            it.versions = it.versions.filter((v) => v.id !== dataset.versionMore);
            T.toast('Version deleted');
            drop(dataset.versionMore);
            T.save();
          }, null, 'Delete') }], { align: 'start' }));
        }, { align: 'start', cls: 'max-h-80 overflow-y-auto w-72 max-w-[calc(100vw-2rem)] p-0.5' });
      },
      // An editor's state `e` with an older one in it, or with one's own draft again
      look(e, it, id) {
        e.mine ||= e.draft;
        e.draft = id ? { ...Object.fromEntries(Object.entries(e.mine).filter(([key]) => LASTS.test(key))), ...JSON.parse(JSON.stringify(V.find(it, id).data)) } : e.mine;
        if (!id) delete e.mine;
        e.seen = id;
        e.compare = false;
      },
      // What stands where the message and Save are otherwise
      bar: (compare = true) => html`${compare && html`<button type="button" class="${BUTTON}" data-do="compare">Compare to current</button>`}<button type="button" class="${MAIN}" data-do="setLive">Set as Production</button>`,
      lock(root) {
        root.querySelectorAll('input, textarea').forEach((field) => { if (!field.matches('[data-search], [type="file"]')) field.readOnly = true; });
        root.querySelectorAll('[role="switch"], [data-tags] button, [data-part] button:not([data-do^="fold"], [data-do="wideSystem"], [data-do="copyJson"])').forEach((button) => { button.disabled = true; });
      },
      diff,
    };
    T.versionMenu = V.menu;

    // Line by line. Where two texts have too little in common to be worth the work, one simply replaces the other
    function changes(before, after) {
      const a = before.split('\n'), b = after.split('\n'), rows = [];
      let start = 0, endA = a.length, endB = b.length;
      while (start < endA && start < endB && a[start] === b[start]) start++;
      while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
      const n = endA - start, m = endB - start, wide = m + 1, common = n * m <= 4e6 ? new Uint32Array((n + 1) * wide) : null;
      if (common) for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) common[i * wide + j] = a[start + i] === b[start + j] ? common[(i + 1) * wide + j + 1] + 1 : Math.max(common[(i + 1) * wide + j], common[i * wide + j + 1]);
      const same = (i, j) => rows.push({ a: [i + 1, a[i]], b: [j + 1, b[j]], same: true });
      for (let i = 0; i < start; i++) same(i, i);
      let i = 0, j = 0;
      while (i < n || j < m) {
        const gone = [], come = [];
        while ((i < n || j < m) && !(i < n && j < m && a[start + i] === b[start + j])) {
          if (j >= m || (i < n && (!common || common[(i + 1) * wide + j] >= common[i * wide + j + 1]))) { gone.push([start + i + 1, a[start + i]]); i++; } else { come.push([start + j + 1, b[start + j]]); j++; }
        }
        for (let k = 0; k < Math.max(gone.length, come.length); k++) rows.push({ a: gone[k], b: come[k] });
        while (i < n && j < m && a[start + i] === b[start + j]) { same(start + i, start + j); i++; j++; }
      }
      for (let k = 0; endA + k < a.length; k++) same(endA + k, endB + k);
      return rows;
    }
    // Only what changed and the three lines around it. The changed middle of a pair of lines is marked
    function diffText(before, after, split) {
      const rows = changes(before, after), near = new Set();
      rows.forEach((row, i) => { if (!row.same) for (let k = i - 3; k <= i + 3; k++) near.add(k); });
      const marked = (text, other) => {
        if (other === undefined || Math.max(text.length, other.length) > 1024) return text;
        let from = 0, end = text.length, last = other.length;
        while (from < end && from < last && text[from] === other[from]) from++;
        while (end > from && last > from && text[end - 1] === other[last - 1]) { end--; last--; }
        return html`${text.slice(0, from)}${end > from && html`<mark>${text.slice(from, end)}</mark>`}${text.slice(end)}`;
      };
      const no = (n) => html`<span class="no" aria-hidden="true">${n}</span>`;
      const cell = (row, side) => {
        const line = row[side], other = row[side === 'a' ? 'b' : 'a'];
        return line ? html`<div class="cell ${row.same ? '' : side === 'a' ? 'del' : 'add'}">${no(line[0])}<span class="line">${row.same ? line[1] : marked(line[1], other?.[1])}</span></div>` : html`<div class="cell none">${no('')}<span class="line"> </span></div>`;
      };
      const one = (row, side) => row[side] && html`<div class="cell one ${row.same ? '' : side === 'a' ? 'del' : 'add'}">${no(side === 'a' || row.same ? row.a[0] : '')}${no(side === 'b' || row.same ? row.b[0] : '')}<span class="select-none text-center" aria-hidden="true">${row.same ? '' : side === 'a' ? '−' : '+'}</span><span class="line">${row.same ? row.a[1] : marked(row[side][1], row[side === 'a' ? 'b' : 'a']?.[1])}</span></div>`;
      let last = -1;
      return html`<div class="ver-diff font-mono text-xs leading-5">${rows.map((row, i) => {
        if (!near.has(i)) return '';
        const gap = i !== last + 1 && html`<div class="gap" title="Unchanged lines omitted">···</div>`;
        last = i;
        return html`${gap}${split ? html`<div class="pair">${cell(row, 'a')}${cell(row, 'b')}</div>` : row.same ? one(row, 'a') : [one(row, 'a'), one(row, 'b')]}`;
      })}</div>`;
    }
    T.diffText = diffText;
    // workspace/common/VersionDiff.svelte: an older version beside the live one
    function diff(host, it, id, { label, files, close }) {
      const from = V.find(it, id).data, all = V.of(it), to = all.find((v) => v.id === it.live).data;
      const said = (v) => [].concat(v ?? '').map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(', ');
      const facts = [['Name', 'name'], ['Description', 'about'], ['Command', 'command'], ['Tags', 'tags']].map(([name, key]) => [name, said(from[key]), said(to[key])]).filter(([, a, b]) => a !== b);
      const text = (file) => (!file ? Promise.resolve('') : file.text === undefined && file.source ? T.latest(file.source) : Promise.resolve(file.text || ''));
      const olds = files(from), nows = files(to), paths = [...new Set([...olds, ...nows].map((f) => f.path))].sort();
      let open;
      Promise.all(paths.map(async (path) => { const a = olds.find((f) => f.path === path), b = nows.find((f) => f.path === path); return { path, a: await text(a), b: await text(b), status: !a ? 'Added' : !b ? 'Deleted' : 'Modified' }; })).then((list) => {
        if (!host.isConnected) return;
        const changed = list.filter((f) => f.a !== f.b || f.status !== 'Modified');
        open = changed[0]?.path;
        const draw = () => T.fill(host, html`<section class="flex h-full min-h-0 flex-col bg-base-0 text-xs dark:bg-base-900" aria-label="Compare to current"><div class="flex shrink-0 items-center gap-2 px-3 py-1.5"><span class="min-w-0 flex-1 font-medium">Compare to current</span><button type="button" aria-label="Diff layout" class="flex items-center gap-1 px-1 text-base-500" data-layout>${icon(S.unified ? 'lines' : 'split', 'size-3.25 shrink-0')}${S.unified ? 'Unified' : 'Split'}${icon('down', 'size-3')}</button><button type="button" class="p-1 text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Close" data-shut>${icon('xmark', 'size-3.5')}</button></div>
<div class="grid shrink-0 grid-cols-2 border-b border-base-100 dark:border-base-0/5"><div class="min-w-0 px-3 py-2 text-base-500">Selected version <span class="font-mono">${id}</span></div><div class="min-w-0 px-3 py-2 text-base-500">${label} <span class="font-mono">${it.live}</span></div></div>
<div class="min-h-0 flex-1 overflow-auto">${facts.map(([name, a, b]) => html`<div class="border-b border-base-100 dark:border-base-0/5"><div class="px-3 py-1.5 font-medium text-base-600 dark:text-base-300">${name}</div><div class="grid grid-cols-2"><div class="min-w-0 whitespace-pre-wrap break-words bg-red-50 px-3 py-2 text-red-800 dark:bg-red-950/30 dark:text-red-200">${a || '—'}</div><div class="min-w-0 whitespace-pre-wrap break-words bg-green-50 px-3 py-2 text-green-800 dark:bg-green-950/30 dark:text-green-200">${b || '—'}</div></div></div>`)}
${changed.map((f) => html`<div class="border-b border-base-100 dark:border-base-0/5"><button type="button" class="flex w-full items-center gap-2 px-3 py-2 text-start" aria-expanded="${String(open === f.path)}" data-path="${f.path}">${icon('down', open === f.path ? 'size-3 shrink-0 text-base-400' : 'size-3 shrink-0 text-base-400 rotate-[-90deg]')}<span class="min-w-0 flex-1 truncate font-mono">${f.path}</span><span class="shrink-0 rounded px-1.5 py-0.5 text-[0.625rem] ${{ Added: 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400', Deleted: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400', Modified: 'bg-base-100 text-base-500 dark:bg-base-850 dark:text-base-400' }[f.status]}">${f.status}</span></button>${open === f.path && diffText(f.a, f.b, !S.unified)}</div>`)}
${!facts.length && !changed.length && html`<p class="px-3 py-4 text-base-500">No differences</p>`}</div></section>`);
        draw();
        T.on(host, 'click', '[data-path]', (hit) => { open = open === hit.dataset.path ? '' : hit.dataset.path; draw(); });
        T.on(host, 'click', '[data-shut]', () => close());
        T.on(host, 'click', '[data-layout]', (hit) => T.menu(hit, [['Split', 'split', false], ['Unified', 'lines', true]].map(([name, sign, unified]) => ({ label: name, icon: sign, on: Boolean(S.unified) === unified, run() { S.unified = unified; draw(); T.save(); } }))));
      }, () => T.fill(host, html`<p class="p-4 text-xs" role="alert">GitHub didn’t answer, so there is nothing to compare with yet.</p>`));
    }

    // ── Dialogs. S.dialog says which one is open, so that a rebuild can bring it back ──

    let shown = null;
    const head = (title, cls = 'dark:text-base-100') => html`<div class="flex justify-between ${cls} px-4 pt-3 pb-1"><h2 class="text-sm font-medium self-center">${title}</h2><button type="button" class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div>`;
    const ofKind = (kind) => (kind === 'tools' ? T.store('workspace').items.tools : S.items);
    const modelNames = () => T.models().map((it) => [it.id, it.name]).sort((a, b) => a[1].localeCompare(b[1]));
    function control(valve, value) {
      const data = html`data-valve="${valve.key}" aria-label="${valve.title}"`;
      if (valve.type === 'bool') return html`<div class="flex justify-between items-center"><div class="text-xs text-base-500">${value ? 'Enabled' : 'Disabled'}</div><div class="pe-2">${T.toggle(value, valve.title, html`data-do="flip:${valve.key}"`)}</div></div>`;
      if (Array.isArray(valve.input?.options)) return html`<select class="${FIELD}" ${data}>${valve.input.options.map((one) => html`<option value="${one}" ${one === value && 'selected'}>${one}</option>`)}</select>`;
      if (valve.input?.type === 'select') return html`<select class="${FIELD}" ${data}><option value="" disabled ${!value && 'selected'}>${valve.about}</option>${modelNames().map(([id, name]) => html`<option value="${id}" ${id === value && 'selected'}>${name} (${id})</option>`)}</select>`;
      if (valve.type !== 'str') return html`<input type="text" class="${FIELD}" placeholder="${valve.title}" autocomplete="off" value="${String(value)}" ${data}>`;
      return html`<textarea class="${FIELD}" placeholder="${valve.title}" autocomplete="off" ${data}>${value}</textarea>`;
    }
    // With the line ends that marked leaves between its elements: they are kept there, and make the space below each
    const prose = (text) => window.__tdpDraw.markdown(text).replace(/<\/(?:p|h\d)>|<hr>/g, '$&\n').replace(/<(\/?)b>/g, '<$1strong>');
    const DIALOGS = {
      valves({ kind, id, draft }) {
        const { valves = [], ...it } = ofKind(kind).find((one) => one.id === id);
        return html`<div class="fn-valves w-[30rem] rounded-3xl ${PANEL}"><div>${head('Valves')}<div class="flex flex-col md:flex-row w-full px-4 pb-3 md:space-x-4 dark:text-base-200"><div class="flex flex-col w-full sm:flex-row sm:justify-center sm:space-x-6"><div class="flex flex-col w-full"><div>${valves.length ? valves.map((valve) => {
          const isOwn = draft[valve.key] !== undefined;
          return html`<div class="py-0.5 w-full justify-between"><div class="flex w-full justify-between"><div class="self-center text-xs font-normal">${valve.title}</div><button class="px-2 py-1 text-xs flex rounded-lg transition hover:bg-base-50/70 dark:hover:bg-base-850/50" type="button" data-do="own:${valve.key}"><span class="ms-2 self-center">${isOwn ? 'Custom' : 'Default'}</span></button></div>${isOwn && html`<div class="flex mt-0.5 mb-0.5 space-x-2"><div class="flex-1 min-w-0">${control(valve, draft[valve.key])}</div></div>`}<div class="markdown-prose-xs max-w-full text-base-500 dark:text-base-400">${T.raw(prose(valve.about))}</div></div>`;
        }) : html`<div class="text-xs">No valves</div>`}</div><div class="flex justify-end pt-2.5 text-sm font-normal"><button type="button" class="${MAIN}" data-do="keepValves">Save</button></div></div></div></div></div></div>`;
      },
      support: () => html`<div class="fn-valves w-[30rem] rounded-3xl ${PANEL}"><div>${head('Show your support!', 'dark:text-base-300')}<div class="flex flex-col md:flex-row w-full px-4 pb-4 md:space-x-4 dark:text-base-200"><div class="flex flex-col w-full sm:flex-row sm:justify-center sm:space-x-6"><div class="flex flex-col w-full"><div class="px-1 text-sm"><div class="my-2">The developers behind this plugin are passionate volunteers from the community. If you find this plugin helpful, please consider contributing to its development.</div><div class="my-2">Your entire contribution will go directly to the plugin developer; Open WebUI does not take any percentage. However, the chosen funding platform might have its own fees.</div><hr class="dark:border-base-800 my-3"><div class="my-2">Support this plugin: ${T.contents.functions[0].funding}</div></div><div class="flex justify-end pt-3 text-sm font-normal"><button type="button" class="${MAIN}" data-do="close">Done</button></div></div></div></div></div></div>`,
    };
    function open(d) {
      S.dialog = d;
      const el = T.modal(DIALOGS[d.type](d), '', () => {
        if (shown !== el) return;
        shown = S.dialog = null;
        T.save();
      });
      shown = el;
      T.save();
    }
    // For the rows of the workspace's tools as well: T.valves('tools', id) and T.support()
    T.valves = (kind, id) => open({ type: 'valves', kind, id, draft: { ...ofKind(kind).find((it) => it.id === id).values } });
    T.support = () => open({ type: 'support' });
    function redrawValves(key) {
      const box = shown.querySelector('.page-modal') || shown;
      T.fill(box.querySelector('.fn-valves').parentNode, DIALOGS.valves(S.dialog));
      box.querySelector(`[data-do="${key}"]`)?.focus({ preventScroll: true });
      T.save();
    }

    // ── What a click does ──

    // In and out as a file, with the shape that Open WebUI gives it
    const give = (list, name) => Promise.all(list.map(async (it) => { const content = await textOf(it); return { id: it.id, name: it.name, type: it.type, content, is_active: it.on, is_global: Boolean(it.global), meta: { description: it.about, manifest: headOf(content) } }; }))
      .then((data) => T.saveFile(name, data), () => bad('The code didn’t load, so there is nothing to export yet.'));
    function take(all) {
      let done = 0;
      for (const o of all) {
        const type = /^class (Pipe|Filter|Action|Event)\b/m.exec(o?.content || '')?.[1].toLowerCase();
        if (!type) { bad('No Function class found in the module'); continue; }
        const head = headOf(o.content), id = o.id || idOf(o.name || head.title || ''), now = { name: o.name || head.title || id, about: o.meta?.description || head.description || '', version: head.version || '', text: o.content };
        // One that is there already becomes the newer version of itself
        if (find(id)) V.add(find(id), { ...now, source: undefined }, ''); else S.items.push({ ...now, id, type, funding: head.funding_url, at: Date.now(), owner: T.me, on: false, valves: [] });
        done++;
      }
      again();
      if (done) T.toast('Functions imported successfully');
    }
    const again = (focus) => {
      T.fill(page(), list());
      if (focus) page().querySelector(focus).focus();
      T.save();
    };
    // themes-widget.js is there for as long as its function is on
    const changed = () => window.dispatchEvent(new Event('tdp:functions'));
    const DO = {
      sort(key) { S.down = S.sort === key ? !S.down : key === 'updated_at'; S.sort = key; again(`[data-do="sort:${key}"]`); },
      clear() { S.q = ''; again('[data-search]'); },
      filter(_, hit) {
        const set = (now) => { Object.assign(S, now); T.fill(page().querySelector('[data-table]'), table()); T.save(); return true; };
        T.menu(hit, () => [
          ...FILTERS.map(([label, key, items]) => ({ label, value: items.find(([value]) => value === S[key])[1], sub: items.map(([value, name]) => ({ label: name, on: S[key] === value, run: () => set({ [key]: value }) })) })),
          ...(isFiltered() ? ['-', { label: 'Clear filters', icon: 'xmark', run: () => { set({ view: '', type: '' }); } }] : [])], { cls: 'fn-filter', onClose: () => { if (page() && !S.edit) again(); } });
      },
      create: () => openEditor(null),
      createMenu: (_, hit) => T.menu(hit, [{ label: 'Create', icon: 'edit', run: DO.create }, { label: 'Import from URL', icon: 'link', run: () => T.importUrl() }, { label: 'Import JSON', icon: 'file-in', run: () => T.openJson((all) => T.trust('Function', () => take(all))) }, ...(S.items.length ? [{ label: 'Export JSON', icon: 'file-out', run: () => give(S.items, `functions-export-${Date.now()}.json`) }] : [])], { cls: 'fn-create' }),
      edit: (id) => openEditor(find(id)),
      support: () => T.support(),
      valves: (id) => T.valves('functions', id),
      menu(id, hit) {
        const it = find(id), whole = `${it.type === 'filter' ? 'Filter' : 'Function'} is now globally `;
        T.menu(hit, () => [
          ...(['filter', 'action'].includes(it.type) ? [{ label: 'Global', icon: 'globe', toggle: true, on: Boolean(it.global), run() { it.global = !it.global; T.toast(whole + (it.global ? 'enabled' : 'disabled')); T.save(); return true; } }, '-'] : []),
          { label: 'Edit', icon: 'edit', run: () => openEditor(it) }, ...(T.has('Community Sharing') ? [{ label: 'Share', icon: 'share', off: true }] : []), // it leads to openwebui.com
          { label: 'Clone', icon: 'copy', run: () => openEditor(it, true) }, { label: 'Export', icon: 'download', run: () => give([it], `function-${it.id}-export-${Date.now()}.json`) }, '-',
          { label: 'Delete', icon: 'trash', run: () => DO.remove(id) }], { cls: 'fn-more' });
      },
      remove(id) { const it = find(id); T.confirm('Delete function?', `This will delete ${it.name}.`, () => { S.items = S.items.filter((other) => other !== it); again(); changed(); T.toast('Function deleted successfully'); }); },
      switch(id, hit) { const it = find(id); it.on = T.flip(hit); hit.parentNode.dataset.tip = it.on ? 'Enabled' : 'Disabled'; if (it.on && it.home) T.toast(`The preview doesn’t run ${it.name}. Get it at ${it.home}`, 'info'); changed(); T.save(); },
      back() {
        const leave = () => { S.edit = null; show(); };
        if (dirty()) T.confirm('Confirm your action', 'Discard unsaved changes?', leave); else leave();
      },
      version(_, hit) {
        const it = find(S.edit.id), look = (id) => { V.look(S.edit, it, id); show(); };
        V.menu(hit, it, { seen: S.edit.seen, pick: look, drop: (id) => { if (S.edit.seen === id) look(null); } });
      },
      compare() { S.edit.compare = !S.edit.compare; show(); },
      setLive() {
        const { id, seen } = S.edit, go = () => { V.promote(find(id), seen); openEditor(find(id)); };
        if (dirty()) T.confirm('Discard unsaved changes?', 'Setting this version as Production will discard your unsaved changes.', go); else go();
      },
      save() {
        const { id, draft: d } = S.edit;
        if (!d.name.trim() || !d.about.trim()) return bad('Name and description are required');
        if (id) return keep();
        if (!/^[a-z0-9_]+$/i.test(d.id)) return bad('Only alphanumeric characters and underscores are allowed in the id');
        if (find(d.id)) return bad('Uh-oh! This id is already registered. Please choose another id string.');
        T.trust('Function', keep);
      },
      close: () => T.closeModal(),
      own(key) {
        const d = S.dialog, valve = ofKind(d.kind).find((it) => it.id === d.id).valves.find((v) => v.key === key);
        if (d.draft[key] === undefined) d.draft[key] = valve.default; else delete d.draft[key];
        redrawValves('own:' + key);
      },
      flip(key) { S.dialog.draft[key] = !S.dialog.draft[key]; redrawValves('flip:' + key); },
      keepValves() {
        const { kind, id, draft } = S.dialog;
        ofKind(kind).find((it) => it.id === id).values = { ...draft };
        changed();
        T.save();
        T.toast('Valves updated successfully');
      },
    };
    const on = (type, selector, run) => T.on(document.body, type, `:is(.fn-page, .fn-valves) ${selector}`, run);
    on('click', '[data-do], [data-row]', (hit) => { const [name, arg] = (hit.dataset.do || 'edit:' + hit.dataset.row).split(/:(.*)/s); DO[name](arg, hit); });
    on('input', '[data-search]', (hit) => { S.q = hit.value; page().querySelector('[data-clear]').hidden = !S.q; T.fill(page().querySelector('[data-table]'), table()); T.save(); });
    on('input', '[data-note]', (hit) => { S.edit.note = hit.value; T.save(); });
    on('input', '[data-bind]', (hit) => {
      const { draft: d, id, isCopy } = S.edit;
      d[hit.dataset.bind] = hit.value;
      if (hit.dataset.bind === 'name' && !id && !isCopy) { d.id = idOf(d.name); fields(); }
      touched();
    });
    on('input', '[data-local]', (hit) => { T.localize(S.edit, hit.dataset.local, hit.value); touched(); });
    on('change', '[data-language]', (hit) => { S.edit.lang = hit.value; show(); page().querySelector('[data-language]').focus({ preventScroll: true }); });
    on('change', '[data-starter]', (hit) => { S.edit.starter = hit.value; code.set(STARTERS[hit.value]); typed(STARTERS[hit.value]); });
    on('input', '[data-valve]', (hit) => {
      const d = S.dialog, valve = ofKind(d.kind).find((it) => it.id === d.id).valves.find((v) => v.key === hit.dataset.valve), number = Number(hit.value);
      d.draft[valve.key] = valve.type === 'str' || !hit.value.trim() || Number.isNaN(number) ? hit.value : number;
      T.save();
    });
    document.addEventListener('keydown', (e) => {
      const hit = page()?.querySelector('[data-do="filter"]');
      if (e.key !== 'f' || !hit || !T.shortcuts() || e.ctrlKey || e.metaKey || e.altKey || shown || e.target.closest('input, textarea, select')) return;
      e.preventDefault();
      hit.click();
    });

    // Opened from the list of pages it starts with the list. A rebuild comes back to what was open
    let starting = true;
    D.pages[PAGE] = () => {
      if (!starting) Object.assign(S, { q: '', edit: null });
      return html`<div class="owui fn-page">${S.edit ? editor() : list()}</div>`.text;
    };
    D.pages[PAGE].drawn = mount;
    setTimeout(() => { starting = false; if (S.dialog) open(S.dialog); });
  },
});
