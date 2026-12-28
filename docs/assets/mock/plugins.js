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
    heart: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"></path></svg>',
  },
  css: `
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
      items: T.contents.functions.map(({ minutes, ...it }) => ({ ...it, at: Date.now() - minutes * 6e4, on: true })),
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
    function row(it) {
      const button = (act, name, label) => html`<button class="${ROW_BUTTON}" type="button" data-tip="${label}" aria-label="${label}" data-do="${act}:${it.id}">${icon(name, 'size-4')}</button>`;
      return html`<div class="group flex min-h-8 w-full cursor-pointer items-center gap-2 overflow-hidden rounded-xl px-2 py-1 text-start" role="presentation" data-row="${it.id}">
<div class="flex min-w-0 flex-1 items-center gap-1 overflow-hidden"><div class="flex min-w-0 flex-1 flex-col overflow-hidden"><div class="flex min-w-0 items-center gap-2 overflow-hidden"><div class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden"><div class="shrink-0 rounded-sm bg-base-500/20 px-1 text-[0.625rem] uppercase leading-4 text-base-700 dark:text-base-200">${it.type}</div><div class="min-w-0" data-tip="${it.id}"><button type="button" class="focus-ring block max-w-full truncate rounded text-start text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200" data-do="edit:${it.id}">${it.name}</button></div>${it.version && html`<div class="min-w-0 max-w-[40%] shrink-0 truncate text-[0.6875rem] leading-5 text-base-500">v${it.version}</div>`}<div class="@max-[36rem]:hidden flex shrink-0" data-tip="${T.fullDate(it.at)}"><div class="shrink-0 truncate text-[0.6875rem] leading-5 text-base-400 dark:text-base-600">${T.fromNow(it.at)}</div></div></div></div>
${it.about && html`<div class="min-w-0" data-tip="${it.about}"><div class="mt-0.5 truncate text-[0.6875rem] leading-4 text-base-400 dark:text-base-600">${it.about}</div></div>`}</div></div>
<div class="hidden max-w-44 shrink-0 self-center truncate text-end text-[0.6875rem] leading-5 text-base-500 dark:text-base-500 md:block"><span class="flex max-w-44 items-center gap-1.75">${T.avatar(it.owner, 'size-4 shrink-0')}<span class="min-w-0 max-w-24 truncate">${T.who(it.owner)}</span></span></div>
<div class="ms-2 flex shrink-0 flex-row items-center gap-1.5 self-center">${it.funding && button('support', 'heart', 'Support')}${button('valves', 'valves', 'Valves')}${button('menu', 'more', 'More')}<div class="flex h-6 items-center" data-tip="${it.on ? 'Enabled' : 'Disabled'}">${T.toggle(it.on, 'Enabled: ' + it.name, html`data-do="switch:${it.id}"`)}</div></div></div>`;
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
    const drafted = (d) => JSON.stringify([d.id, d.name, d.about, d.text]);
    // What a version is called that nobody described: the start of its id
    const shortId = (it) => [...it.name + it.version + it.at].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16).padStart(8, '0').slice(0, 7);
    const dirty = () => drafted(S.edit.draft) !== S.edit.was || Boolean(S.edit.note);
    function openEditor(it, isCopy) {
      const draft = it ? { id: it.id, name: it.name, about: it.about, text: it.text, source: it.source, valves: it.valves, funding: it.funding } : { id: '', name: '', about: '', text: STARTERS.filter };
      if (isCopy) Object.assign(draft, { id: it.id + '_clone', name: `${it.name} (Clone)` });
      S.edit = { id: it && !isCopy ? it.id : null, isCopy, draft, was: drafted(draft), note: '', starter: 'filter' };
      show();
    }
    function editor() {
      const { id, draft: d, note, starter } = S.edit;
      const field = (key, value, hint, cls) => html`<input data-bind="${key}" class="${cls}" placeholder="${hint}" aria-label="${hint}" value="${value}">`;
      return html`<div class="flex h-full w-full min-w-0 flex-col overflow-hidden"><div class="flex h-full min-h-0 min-w-0 flex-col">
<div class="flex shrink-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-3"><button class="flex h-6 w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-md text-xs text-base-400 transition-colors duration-75 hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" type="button" data-do="back">${icon('left', 'size-3')}<span>Back</span></button>${id && html`<div class="flex shrink-0 items-center"><button type="button" class="flex min-w-0 items-center gap-1.5 text-xs text-base-500 hover:text-base-900 dark:hover:text-base-100" data-do="version"><span>Production</span><span class="sr-only">Select version</span>${icon('down', 'size-3')}</button></div>`}</div>
<div class="flex shrink-0 items-center gap-1 pe-0.5">${T.language()}</div></div>
<div class="flex shrink-0 flex-col gap-2 pb-2 px-1 sm:flex-row sm:items-start"><div class="min-w-0 w-full flex-1"><div data-tip="e.g. My Filter"><div class="min-w-0 flex-1">${field('name', d.name, 'Function Name', 'w-full bg-transparent text-sm outline-hidden')}</div></div>
<div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500">${id ? html`<div class="shrink-0 truncate font-mono" title="${id}">${id}</div>` : html`<div class="min-w-[8rem] flex-1" data-tip="e.g. my_filter">${field('id', d.id, 'Function ID', 'w-full bg-transparent font-mono outline-hidden disabled:text-base-500')}</div>`}<div class="flex min-w-0 flex-1 items-center" data-tip="e.g. A filter to remove profanity from text"><div class="min-w-0 flex-1">${field('about', d.about, 'Function Description', 'w-full bg-transparent text-sm outline-hidden')}</div></div></div></div>
<div class="flex shrink-0 items-center gap-1">${!id && html`<select class="h-7 rounded-lg border border-base-100 bg-transparent px-2 text-xs outline-hidden dark:border-base-800" aria-label="Function starter" data-starter>${[['filter', 'Filter'], ['event', 'Event']].map(([value, label]) => html`<option value="${value}" ${value === starter && 'selected'}>${label}</option>`)}</select>`}</div></div>
<div class="min-h-0 flex-1 overflow-hidden rounded-lg flex flex-col"><div class="h-full min-h-0" data-code-host></div></div>
<div class="shrink-0 py-2 text-xs text-base-500"><div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><div class="min-w-[min(14rem,100%)] flex-1">Warning: Functions can execute arbitrary code. Only install functions from sources you trust.</div><div class="ms-auto flex min-w-0 max-w-full shrink-0 items-center gap-3"><input class="w-32 min-w-0 flex-1 border-0 bg-transparent text-xs outline-hidden placeholder:text-base-400" aria-label="Describe this change" placeholder="Describe this change" value="${note}" data-note><button type="button" class="flex h-7 shrink-0 items-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0" data-do="save" ${id && drafted(d) === S.edit.was && 'disabled'}>${id ? 'Save' : 'Save & Create'}</button></div></div></div></div></div>`;
    }
    const page = () => document.querySelector('.fn-page');
    function touched() {
      const button = page().querySelector('[data-do="save"]');
      button.disabled = Boolean(S.edit.id) && drafted(S.edit.draft) === S.edit.was;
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
      const host = page()?.querySelector('[data-code-host]');
      if (!host) return;
      const { draft: d, id } = S.edit;
      code = T.code(host, {
        text: d.text, source: d.text === undefined ? d.source : undefined, kind: 'python', label: 'Code Editor',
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
        const now = { name: d.name.trim(), about: d.about.trim(), version: head.version || '', funding: head.funding_url, at, text: d.text, source: d.text === undefined ? d.source : undefined };
        if (id) Object.assign(find(id), now, { note: S.edit.note.trim() });
        else S.items.push({ ...now, id: d.id, type, owner: T.me, on: false, valves: d.valves || (/max_turns: int = Field/.test(text) ? FILTER_VALVES : []) });
        T.toast('Code formatted successfully');
        T.toast(`Function ${id ? 'updated' : 'created'} successfully`);
        if (id) Object.assign(S.edit, { was: drafted(d), note: '' }); else S.edit = null;
        if (id) { page().querySelector('[data-note]').value = ''; touched(); } else show();
      });
    }

    // common/LanguageModeSelect.svelte: a name can be written in more than one language
    T.language = () => html`<div class="relative inline-flex max-w-full shrink-0 rounded-lg bg-base-50 text-base-900 transition ring-1 ring-inset ring-base-200 hover:bg-base-100 dark:bg-base-850 dark:text-base-100 dark:ring-base-800 dark:hover:bg-base-800 w-fit" data-tip="Editing language">${icon('globe', 'pointer-events-none absolute start-2 top-1/2 size-3 -translate-y-1/2')}<select class="focus-ring min-w-0 max-w-full cursor-pointer appearance-none truncate rounded-lg bg-transparent py-1 ps-6 pe-6 text-xs font-normal outline-hidden ![background-image:none] [field-sizing:content]" aria-label="Editing language"><option>Default</option></select>${icon('down', 'pointer-events-none absolute end-2 top-1/2 size-3 -translate-y-1/2')}</div>`;
    // workspace/common/VersionMenuItem.svelte, for the editors of the workspace too
    T.versionMenu = (hit, it) => {
      const said = it.note || shortId(it), at = new Date(it.at);
      T.popup(hit, (box) => { T.on(box, 'click', '[data-close]', () => T.closeMenu()); T.fill(box, html`<div class="flex h-[1.6875rem] w-full items-center rounded-xl hover:bg-base-50/60 dark:hover:bg-base-800/60"><div class="ms-2 me-2 flex shrink-0">${T.avatar(it.owner, 'size-4')}</div>
<button type="button" role="menuitemradio" aria-checked="true" aria-label="Production" class="flex h-full min-w-0 flex-1 items-center gap-2 rounded-xl pe-2 text-start" title="${said} · ${at.toLocaleString('en-US')}" data-close><span class="block min-w-0 flex-1"><span class="block truncate text-xs">${said}</span></span><span class="flex shrink-0 items-center"><time class="whitespace-nowrap text-[0.625rem] text-base-400" datetime="${at.toISOString()}">${T.fromNow(it.at)}</time></span><span class="shrink-0 text-[0.625rem] text-base-400">Production</span>${icon('check', 'size-3.5 shrink-0 text-blue-500')}</button></div>`); }, { align: 'start', cls: 'w-72 max-w-[calc(100vw-2rem)] p-0.5' });
    };

    // ── Dialogs. S.dialog says which one is open, so that a rebuild can bring it back ──

    let shown = null;
    const head = (title, cls = 'dark:text-base-100') => html`<div class="flex justify-between ${cls} px-4 pt-3 pb-1"><h2 class="text-sm font-medium self-center">${title}</h2><button type="button" class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close" data-do="close">${icon('xmark', 'size-4')}</button></div>`;
    const ofKind = (kind) => (kind === 'tools' ? T.store('workspace').items.tools : S.items);
    const modelNames = () => ['Preview Model', 'Preview Model Mini', 'Reasoning Model'].map((name) => [idOf(name).replaceAll('_', '-'), name]).concat((T.store('workspace').items?.models || []).filter((it) => it.on).map((it) => [it.id, it.name])).sort((a, b) => a[1].localeCompare(b[1]));
    function control(valve, value) {
      const data = html`data-valve="${valve.key}" aria-label="${valve.title}"`;
      if (valve.type === 'bool') return html`<div class="flex justify-between items-center"><div class="text-xs text-base-500">${value ? 'Enabled' : 'Disabled'}</div><div class="pe-2">${T.toggle(value, valve.title, html`data-do="flip:${valve.key}"`)}</div></div>`;
      if (valve.input?.type === 'select') return html`<select class="${FIELD}" ${data}><option value="" disabled ${!value && 'selected'}>${valve.about}</option>${modelNames().map(([id, name]) => html`<option value="${id}" ${id === value && 'selected'}>${name} (${id})</option>`)}</select>`;
      if (valve.type !== 'str') return html`<input type="text" class="${FIELD}" placeholder="${valve.title}" autocomplete="off" value="${String(value)}" ${data}>`;
      return html`<textarea class="${FIELD}" placeholder="${valve.title}" autocomplete="off" ${data}>${value}</textarea>`;
    }
    // With the line ends that marked leaves between its elements: they are kept there, and make the space below each
    const prose = (text) => window.__tdpDraw.markdown(text).replace(/<\/(?:p|h\d)>|<hr>/g, '$&\n').replace(/<(\/?)b>/g, '<$1strong>');
    const DIALOGS = {
      valves({ kind, id, draft }) {
        const valves = ofKind(kind).find((it) => it.id === id).valves || [];
        return html`<div class="fn-valves w-[30rem] rounded-3xl ${PANEL}"><div>${head('Valves')}<div class="flex flex-col md:flex-row w-full px-4 pb-3 md:space-x-4 dark:text-base-200"><div class="flex flex-col w-full sm:flex-row sm:justify-center sm:space-x-6"><div class="flex flex-col w-full"><div>${valves.length ? valves.map((valve) => {
          const isOwn = draft[valve.key] !== undefined;
          return html`<div class="py-0.5 w-full justify-between"><div class="flex w-full justify-between"><div class="self-center text-xs font-normal">${valve.title}</div><button class="px-2 py-1 text-xs flex rounded-lg transition hover:bg-base-50/70 dark:hover:bg-base-850/50" type="button" data-do="own:${valve.key}"><span class="ms-2 self-center">${isOwn ? 'Custom' : 'Default'}</span></button></div>${isOwn && html`<div class="flex mt-0.5 mb-0.5 space-x-2"><div class="flex-1 min-w-0">${control(valve, draft[valve.key])}</div></div>`}<div class="markdown-prose-xs max-w-full text-base-500 dark:text-base-400">${T.raw(prose(valve.about))}</div></div>`;
        }) : html`<div class="text-xs">No valves</div>`}</div><div class="flex justify-end pt-2.5 text-sm font-normal"><button type="button" class="${MAIN}" data-do="keepValves">Save</button></div></div></div></div></div></div>`;
      },
      support: () => html`<div class="fn-valves w-[30rem] rounded-3xl ${PANEL}"><div>${head('Show your support!', 'dark:text-base-300')}<div class="flex flex-col md:flex-row w-full px-4 pb-4 md:space-x-4 dark:text-base-200"><div class="flex flex-col w-full sm:flex-row sm:justify-center sm:space-x-6"><div class="flex flex-col w-full"><div class="px-1 text-sm"><div class="my-2">The developers behind this plugin are passionate volunteers from the community. If you find this plugin helpful, please consider contributing to its development.</div><div class="my-2">Your entire contribution will go directly to the plugin developer; Open WebUI does not take any percentage. However, the chosen funding platform might have its own fees.</div><hr class="dark:border-base-800 my-3"><div class="my-2">Support this plugin: <a href="/site/support" class="underline text-blue-400 hover:text-blue-300">${T.contents.functions[0].funding}</a></div></div><div class="flex justify-end pt-3 text-sm font-normal"><button type="button" class="${MAIN}" data-do="close">Done</button></div></div></div></div></div></div>`,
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

    const again = (focus) => {
      T.fill(page(), list());
      if (focus) page().querySelector(focus).focus();
      T.save();
    };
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
      createMenu: (_, hit) => T.menu(hit, [{ label: 'Create', icon: 'edit', run: DO.create }, { label: 'Import from URL', icon: 'link', run: T.noFiles }, { label: 'Import JSON', icon: 'file-in', run: T.noFiles }, ...(S.items.length ? [{ label: 'Export JSON', icon: 'file-out', run: T.noFiles }] : [])], { cls: 'fn-create' }),
      edit: (id) => openEditor(find(id)),
      support: () => T.support(),
      valves: (id) => T.valves('functions', id),
      menu(id, hit) {
        const it = find(id), whole = `${it.type === 'filter' ? 'Filter' : 'Function'} is now globally `;
        T.menu(hit, () => [
          ...(['filter', 'action'].includes(it.type) ? [{ label: 'Global', icon: 'globe', toggle: true, on: Boolean(it.global), run() { it.global = !it.global; T.toast(whole + (it.global ? 'enabled' : 'disabled')); T.save(); return true; } }, '-'] : []),
          { label: 'Edit', icon: 'edit', run: () => openEditor(it) }, ...(T.has('Community Sharing') ? [{ label: 'Share', icon: 'share', off: true }] : []), // it leads to openwebui.com
          { label: 'Clone', icon: 'copy', run: () => openEditor(it, true) }, { label: 'Export', icon: 'download', run: T.noFiles }, '-',
          { label: 'Delete', icon: 'trash', run: () => T.confirm('Delete function?', `This will delete ${it.name}.`, () => { S.items = S.items.filter((other) => other !== it); again(); T.toast('Function deleted successfully'); }) }], { cls: 'fn-more' });
      },
      switch(id, hit) { const it = find(id); it.on = T.flip(hit); hit.parentNode.dataset.tip = it.on ? 'Enabled' : 'Disabled'; T.save(); },
      back() {
        const leave = () => { S.edit = null; show(); };
        if (dirty()) T.confirm('Confirm your action', 'Discard unsaved changes?', leave); else leave();
      },
      version: (_, hit) => T.versionMenu(hit, find(S.edit.id)),
      save() {
        const { id, draft: d } = S.edit;
        if (!d.name.trim() || !d.about.trim()) return bad('Name and description are required');
        if (id) return keep();
        if (!/^[a-z0-9_]+$/i.test(d.id)) return bad('Only alphanumeric characters and underscores are allowed in the id');
        if (find(d.id)) return bad('Uh-oh! This id is already registered. Please choose another id string.');
        T.confirm('Confirm your action', '', keep);
        T.fill(document.querySelector('.confirm-panel .cf-text'), html`<div class="owui"><div class="bg-yellow-500/20 text-yellow-700 dark:text-yellow-200 rounded-lg px-4 py-3"><div>Please carefully review the following warnings:</div><ul class="mt-1 list-disc ps-4 text-xs"><li>Functions allow arbitrary code execution.</li><li>Do not install functions from sources you do not fully trust.</li></ul></div><div class="my-3">I acknowledge that I have read and I understand the implications of my action. I am aware of the risks associated with executing arbitrary code and I have verified the trustworthiness of the source.</div></div>`);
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
