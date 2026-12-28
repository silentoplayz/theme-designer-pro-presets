// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Teams, after components/teams/ and admin/Users/Teams.svelte of Open WebUI 0.14.3: their
 * section in the sidebar, the page of one, its dialogs, and Settings > Teams.
 *
 * A team's page stands in the first tab, in the place of a chat, as a folder's does. It comes
 * after places.js, whose sidebar, folders and Settings pages it goes on from.
 */
window.TDPMock.add({
  name: 'teams',
  icons: (() => {
    const lines = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    return {
      'team:folders': lines('<path d="M2 11V4.6C2 4.26863 2.26863 4 2.6 4H8.77805C8.92127 4 9.05977 4.05124 9.16852 4.14445L12.3315 6.85555C12.4402 6.94876 12.5787 7 12.722 7H21.4C21.7314 7 22 7.26863 22 7.6V11M2 11V19.4C2 19.7314 2.26863 20 2.6 20H21.4C21.7314 20 22 19.7314 22 19.4V11M2 11H22"></path>'),
      'team:knowledge': lines('<path d="M5 12V18C5 18 5 21 12 21C19 21 19 18 19 18V12"></path><path d="M5 6V12C5 12 5 15 12 15C19 15 19 12 19 12V6"></path><path d="M12 3C19 3 19 6 19 6C19 6 19 9 12 9C5 9 5 6 5 6C5 6 5 3 12 3Z"></path>'),
      'team:prompts': lines('<path d="M8 10L12 10L16 10"></path><path d="M8 14L10 14L12 14"></path><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"></path>'),
      'team:tools': lines('<path d="M10.0503 10.6066L2.97923 17.6777C2.19818 18.4587 2.19818 19.7251 2.97923 20.5061C3.76027 21.2872 5.0266 21.2872 5.80765 20.5061L12.8787 13.4351"></path><path d="M17.1927 13.7994L21.071 17.6777C21.8521 18.4587 21.8521 19.7251 21.071 20.5061C20.29 21.2872 19.0236 21.2872 18.2426 20.5061L12.0341 14.2977"></path><path d="M6.73267 5.90381L4.61135 6.61092L2.49003 3.07539L3.90424 1.66117L7.43978 3.78249L6.73267 5.90381ZM6.73267 5.90381L9.5629 8.73404"></path><path d="M10.0503 10.6066C9.2065 8.45359 9.37147 5.62861 11.111 3.8891C12.8505 2.14958 16.0607 1.76778 17.8285 2.82844L14.7878 5.86911L14.5052 8.98015L17.6162 8.69754L20.6569 5.65686C21.7176 7.42463 21.3358 10.6349 19.5963 12.3744C17.8567 14.1139 15.0318 14.2789 12.8788 13.435"></path>'),
      'team:skills': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 15C12.8747 15 15 12.949 15 8C15 12.949 17.1104 15 22 15C17.1104 15 15 17.1104 15 22C15 17.1104 12.8747 15 8 15Z"></path><path d="M2 6.5C5.13376 6.5 6.5 5.18153 6.5 2C6.5 5.18153 7.85669 6.5 11 6.5C7.85669 6.5 6.5 7.85669 6.5 11C6.5 7.85669 5.13376 6.5 2 6.5Z"></path></svg>',
      'team:lock': '<svg viewBox="2 2 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8"></path></svg>',
      'team:archive': lines('<path d="M7 6L17 6"></path><path d="M7 9L17 9"></path><path d="M9 17H15"></path><path d="M3 12H2.6C2.26863 12 2 12.2686 2 12.6V21.4C2 21.7314 2.26863 22 2.6 22H21.4C21.7314 22 22 21.7314 22 21.4V12.6C22 12.2686 21.7314 12 21.4 12H21M3 12V2.6C3 2.26863 3.26863 2 3.6 2H20.4C20.7314 2 21 2.26863 21 2.6V12M3 12H21"></path>'),
      'team:leave': lines('<path d="M12 12H19M19 12L16 15M19 12L16 9"></path><path d="M19 6V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V18"></path>'),
    };
  })(),
  css: `
.team-emoji { display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
.team-row { font-size: 0.8125rem; line-height: 1.25rem; }
.team-row.active { background: color-mix(in oklab, var(--color-base-1000) 3.5%, transparent); }
.dark .team-row.active { background: color-mix(in oklab, var(--color-base-0) 4.5%, transparent); }
.team-row.over { box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--color-base-500) 40%, transparent); }
#messages-container:has(> .team-view) { padding: 0; overflow: hidden; }
[data-team-dialog] [role=tab] svg { stroke-width: 2; }
/* The tab of a team is neither a chat's nor a folder's */
.in-team main:not(.page-mode) :is(.nav-chat-menu, .nav-status, .temp-chat) { display: none !important; }
`,
  run(T) {
    const { html, raw, icon, el, fill, on } = T;
    const body = document.body, side = document.querySelector('.side-scroll'), msgs = document.getElementById('messages-container');
    const LOGO = document.querySelector('.brand-dot img').src, DAY = 864e5;
    const PEOPLE = ['Jonas Weber', 'Mia Chen', 'Priya Nair', 'You'];
    const mail = (who) => (who === T.me ? 'you' : who.split(' ')[0].toLowerCase()) + '@example.com';
    const KINDS = { folders: 'Folders', models: 'Models', knowledge: 'Knowledge', prompts: 'Prompts', skills: 'Skills', tools: 'Tools' };
    const copy = (value) => JSON.parse(JSON.stringify(value));

    // ── What there is ──

    const folders = () => T.stored('places:folders').list || [];
    const things = (kind) => (kind === 'folders' ? folders() : (T.stored('workspace').items || {})[kind] || []);
    const thing = (kind, id) => things(kind).find((it) => it.id === id);
    const st = T.store('teams', {
      list: T.contents.teams.map((t) => {
        const idOf = (kind, name) => (things(kind).find((it) => it.name === name) || {}).id;
        return { ...copy(t), made: Date.now() - t.made * 6e4, allow: { team: 'owner', pins: 'owner', members: 'owner' }, archived: false, tab: 'Overview', q: '', shut: [],
          items: Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, (t.items[kind] || []).map((name) => idOf(kind, name)).filter(Boolean)])), pinned: t.pinned.map((p) => ({ kind: p.kind, id: idOf(p.kind, p.name) })).filter((p) => p.id) };
      }),
      open: [], old: false, next: 1, dialog: null, admin: { q: '', access: '', members: '', parent: '', by: 'Name', down: false },
    });
    const find = (id) => st.list.find((t) => t.id === id);
    const roleOf = (t) => (t.members.find((m) => m.who === T.me) || {}).role;
    const byName = (list) => list.slice().sort((a, b) => a.name.localeCompare(b.name));
    // What one shares is only there for as long as it exists
    const shared = (t, kind) => t.items[kind].map((id) => thing(kind, id)).filter(Boolean);
    const pinned = (t) => t.pinned.map((p) => ({ kind: p.kind, it: t.items[p.kind].includes(p.id) && thing(p.kind, p.id) })).filter((p) => p.it);
    // The one who looks is an admin, who may do all of it. An archived team can only be brought back
    const canEdit = (t) => !t.archived;

    const teamIcon = (t, cls) => (t.icon ? html`<span class="team-emoji shrink-0 ${cls}" style="font-size: ${{ 'size-3.5': '0.75rem', 'size-4': '0.875rem' }[cls] || '0.8125rem'}">${t.icon}</span>` : icon('team', `${cls} shrink-0`));
    const thingIcon = (kind, it) => html`<span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${kind === 'models' ? html`<img src="${LOGO}" class="size-4 rounded" alt="">` : kind === 'folders' && it.icon ? html`<span class="team-emoji" style="font-size: 0.875rem">${it.icon}</span>` : icon('team:' + kind, 'size-3.5')}</span>`;

    // ── The section in the sidebar (Sidebar.svelte, TeamItem.svelte) ──

    const mine = (old) => byName(st.list.filter((t) => roleOf(t) && t.archived === old));
    function teamRow(t, among) {
      const below = among.filter((x) => x.parent === t.id), open = st.open.includes(t.id);
      return html`<div class="w-full"><div class="team-row group relative flex w-full items-center gap-1.5 rounded-xl px-1.5 py-1 transition cursor-pointer hover:bg-base-100 dark:hover:bg-base-900 text-base-600 dark:text-base-400" data-chat="team:${t.id}" ${roleOf(t) === 'owner' && !t.archived ? raw('draggable="true"') : ''}>
          ${below.length ? html`<button type="button" class="rounded-lg p-1 text-base-600 transition-all hover:bg-base-100 dark:text-base-400 dark:hover:bg-base-900" aria-label="${open ? 'Collapse' : 'Expand'} ${t.name}" aria-expanded="${String(open)}" data-unfold-team="${t.id}"><div class="flex transition-all group-hover:hidden">${teamIcon(t, 'size-3.5')}</div><div class="hidden p-[0.0625rem] transition-all group-hover:flex">${icon(open ? 'down' : 'p-chevron', 'size-3')}</div></button>`
            : html`<span class="flex p-1 text-base-600 dark:text-base-400">${teamIcon(t, 'size-3.5')}</span>`}
          <div class="-my-1 -ms-1.5 flex min-w-0 flex-1 items-center self-stretch ps-1.5 dark:text-base-200" role="button" tabindex="0" aria-label="${t.name}"><div class="min-w-0 truncate">${t.name}</div></div>
          ${canEdit(t) && html`<button type="button" class="hover-reveal absolute end-2 z-10 flex size-5 items-center justify-center self-center transition dark:text-base-300 dark:hover:text-base-0" aria-label="More" aria-haspopup="menu" data-team-more="${t.id}">${icon('dots', 'size-3.5')}</button>`}
        </div>
        ${open && below.length > 0 && html`<div class="mt-[0.0625rem] ms-3 flex flex-col border-s border-base-100 ps-1 dark:border-base-900">${below.map((x) => teamRow(x, among))}</div>`}
      </div>`;
    }
    const rows = side.querySelector('[data-section-id="teams"] .side-section-body');
    function drawSide() {
      const now = mine(false), old = mine(true), front = !T.active() && window.__tdpChat.key();
      fill(rows, html`${now.filter((t) => !now.some((x) => x.id === t.parent)).map((t) => teamRow(t, now))}
        ${old.length > 0 && html`<button type="button" class="flex w-full items-center gap-1 rounded-xl px-2 py-1 text-xs text-base-400 transition hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-expanded="${String(st.old)}" data-old-teams>Archived <span>${old.length}</span></button>${st.old && html`<div class="opacity-60">${old.map((t) => teamRow(t, old))}</div>`}`}`);
      rows.querySelectorAll('[data-chat]').forEach((row) => row.classList.toggle('active', row.dataset.chat === front));
    }
    on(side, 'click', '[data-unfold-team]', (button, e) => {
      e.stopPropagation();
      const id = button.dataset.unfoldTeam;
      st.open = st.open.includes(id) ? st.open.filter((x) => x !== id) : [...st.open, id];
      T.save();
      drawSide();
      rows.querySelector(`[data-unfold-team="${id}"]`).focus({ preventScroll: true });
    });
    on(side, 'click', '[data-team-more]', (button, e) => { e.stopPropagation(); T.menu(button, [{ label: 'Edit', icon: 'p-edit', run: () => openDialog('edit', find(button.dataset.teamMore)) }], { align: 'start' }); });
    on(side, 'click', '[data-old-teams]', () => { st.old = !st.old; T.save(); drawSide(); });
    // The section's + (AddTeamMenu.svelte): the teams one could join, and a new one
    on(side, 'click', '[data-add="teams"]', (button) => T.popup(button, (box) => {
      const others = byName(st.list.filter((t) => !roleOf(t) && !t.archived)), ROW = 'flex h-[1.6875rem] w-full items-center gap-2 rounded-xl px-2 text-start text-[0.8125rem] hover:bg-base-50/60 dark:hover:bg-base-800/60';
      fill(box, html`${others.length > 0 && html`<div class="mx-2 flex h-7 items-center gap-2">${icon('search', 'size-3.5 shrink-0 text-base-300 dark:text-base-600')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-600" aria-label="Search" placeholder="Search" autocomplete="off"></div><div role="menu" class="max-h-60 overflow-y-auto py-0.5 scrollbar-hidden" data-joinable></div><hr class="mx-1 my-0.5 border-current">`}
        <button type="button" role="menuitem" class="${ROW}" data-new-team>${icon('p-plus', 'size-3.5')}Create Team</button>`);
      const field = box.querySelector('input'), list = box.querySelector('[data-joinable]');
      const draw = () => {
        const shown = others.filter((t) => t.name.toLowerCase().includes(field.value.trim().toLowerCase()));
        fill(list, shown.length ? shown.map((t) => html`<button type="button" role="menuitem" class="${ROW}" data-join="${t.id}">${teamIcon(t, 'size-3.5')}<span class="truncate">${t.name}</span></button>`) : html`<div class="px-2 py-1.5 text-xs text-base-400 dark:text-base-500">No results found</div>`);
      };
      if (field) { field.addEventListener('input', draw); draw(); if (document.hasFocus()) field.focus(); }
      on(box, 'click', '[data-join]', (b) => { T.closeMenu(); join(find(b.dataset.join)); T.chat('team:' + b.dataset.join); });
      on(box, 'click', '[data-new-team]', () => { T.closeMenu(); openDialog('edit', null); });
    }, { align: 'start', cls: 'w-[10.625rem] p-0.5' }));

    // A team dragged onto another goes under it, and onto the heading out of it
    let dragged = null;
    const under = (id, above) => { for (let t = find(id); t && t.parent; t = find(t.parent)) if (t.parent === above) return true; return false; };
    function landing(e) {
      const row = dragged && e.target.closest && e.target.closest('.team-row');
      const to = row ? row.dataset.chat.slice(5) : dragged && e.target.closest && e.target.closest('[data-section-id="teams"] .side-head') ? '' : null;
      return to === null || to === undefined || to === dragged || find(dragged).parent === to || (to && (roleOf(find(to)) !== 'owner' || under(to, dragged))) ? null : { to, row };
    }
    const light = (row) => side.querySelectorAll('.team-row.over').forEach((x) => { if (x !== row) x.classList.remove('over'); });
    on(side, 'dragstart', '.team-row', (row, e) => { dragged = row.dataset.chat.slice(5); e.dataTransfer.setData('text/plain', find(dragged).name); e.dataTransfer.effectAllowed = 'move'; });
    side.addEventListener('dragover', (e) => { const hit = landing(e); light(hit && hit.row); if (hit) { e.preventDefault(); if (hit.row) hit.row.classList.add('over'); } });
    side.addEventListener('drop', (e) => {
      const hit = landing(e);
      if (!hit) return;
      e.preventDefault();
      find(dragged).parent = hit.to;
      if (hit.to && !st.open.includes(hit.to)) st.open.push(hit.to);
      changed();
    });
    side.addEventListener('dragend', () => { dragged = null; light(); });

    // ── What one does with a team ──

    function changed() { st.list.forEach(publish); drawSide(); redraw(); T.save(); }
    // Whoever joins a team joins those above it as well
    function join(t) {
      for (let one = t; one; one = find(one.parent)) if (!roleOf(one)) one.members.push({ who: T.me, role: 'member' });
      changed();
    }
    function away() { if (window.__tdpChat.key().startsWith('team:')) T.chat('new'); }
    const DO = {
      icon: (t, button) => T.pickEmoji(button, (sign) => { t.icon = sign; changed(); }),
      more: (t, button) => T.menu(button, [
        ...(canEdit(t) ? [{ label: 'New Folder', icon: 'team:folders', run: () => openDialog('folder', t) }, '-', { label: 'Edit', icon: 'p-edit', run: () => openDialog('edit', t) }, { label: 'Archive', icon: 'team:archive', run: () => DO.archive(t) }] : [{ label: 'Unarchive', icon: 'team:archive', run: () => DO.archive(t) }]), '-',
        ...(roleOf(t) && canEdit(t) ? [{ label: 'Leave', icon: 'team:leave', run: () => T.confirm('Confirm your action', 'This action cannot be undone. Do you wish to continue?', () => { t.members = t.members.filter((m) => m.who !== T.me); changed(); away(); }, null, 'Leave') }] : []),
        { label: 'Delete', icon: 'p-trash', run: () => T.confirm('Delete team?', `Are you sure you want to delete "${t.name}"?`, () => {
          st.list = st.list.filter((x) => x !== t);
          st.list.forEach((x) => { if (x.parent === t.id) x.parent = t.parent; });
          delete window.__tdpChats['team:' + t.id];
          changed();
          away();
        }) },
      ]),
      archive(t) {
        const back = t.archived;
        if (!back && st.list.some((x) => x.parent === t.id && !x.archived)) { T.toast('Archive the sub-teams first.', 'error'); return; }
        t.archived = !back;
        changed();
      },
      join,
      edit: (t) => openDialog('edit', t),
      add: (t) => openDialog('members', t),
      pins: (t) => openDialog('pins', t),
    };

    // ── The page (Team.svelte) ──

    const PLUS = 'focus-ring relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const RAIL = 'group -mx-2 flex min-h-8 items-center gap-2 rounded-xl px-2 py-[0.375rem] text-start text-[0.8125rem] leading-5 text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0 w-[calc(100%+1rem)]';
    const ITEM = 'group flex min-h-8 items-center gap-2 py-[0.375rem] text-start text-[0.8125rem] leading-5 text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0';
    const QUIET = 'text-[0.8125rem] text-base-500 dark:text-base-400', META = 'shrink-0 text-[0.6875rem] leading-5 text-base-400 dark:text-base-500';
    const REMOVE = 'flex size-5 shrink-0 items-center justify-center rounded-full text-base-400 opacity-0 transition group-hover:opacity-100 hover:text-base-700 focus:opacity-100 dark:text-base-500 dark:hover:text-base-200';

    function overview(t) {
      const slot = (content) => html`<span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${content}</span>`, label = (text) => html`<div class="mb-1.5 text-[0.6875rem] text-base-400 dark:text-base-500">${text}</div>`;
      const part = (id, name, content, add) => html`<section><div class="flex h-6 items-center justify-between"><h3 class="flex h-full"><button type="button" class="group flex h-full items-center gap-1 text-xs text-base-400 transition-colors duration-100 hover:text-base-500 dark:text-base-500 dark:hover:text-base-400" aria-expanded="${String(!t.shut.includes(id))}" data-shut-team="${id}"><span>${name}</span><span class="flex opacity-0 transition-all duration-100 group-hover:opacity-100 group-focus-visible:opacity-100" style="transform: rotate(${t.shut.includes(id) ? '0deg' : '90deg'})">${icon('p-chevron', 'size-[0.6875rem]')}</span></button></h3>
        ${add && html`<button type="button" class="flex size-6 items-center justify-center rounded-lg text-base-300 transition-colors duration-100 hover:text-base-500 dark:text-base-600 dark:hover:text-base-400" aria-label="Pinned" data-tip="Pinned" data-team-do="pins">${icon('p-plus', 'size-3.5')}</button>`}</div>${!t.shut.includes(id) && content}</section>`;
      const line = (kind, it) => html`${thingIcon(kind, it)}<span class="min-w-0 flex-1 truncate">${it.name}</span>`, open = (kind, it) => html`data-shared="${kind}" data-id="${it.id}"`;
      const pins = pinned(t), groups = Object.keys(KINDS).filter((kind) => shared(t, kind).length), below = byName(st.list.filter((x) => x.parent === t.id && !x.archived));
      return html`<div class="grid w-full gap-7 pt-1 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div class="min-w-0">
          <div class="flex items-center gap-3">
            ${canEdit(t) ? html`<button type="button" class="flex size-[1.875rem] shrink-0 items-center justify-center rounded-lg bg-base-1000/[0.035] text-base-500 transition-colors hover:text-base-700 dark:bg-base-0/[0.06] dark:text-base-400 dark:hover:text-base-200" aria-label="Change team icon" data-tip="Change team icon" data-team-do="icon">${teamIcon(t, 'size-[0.9375rem]')}</button>` : html`<span class="flex size-[1.875rem] shrink-0 items-center justify-center rounded-lg bg-base-1000/[0.035] text-base-500 dark:bg-base-0/[0.06] dark:text-base-400">${teamIcon(t, 'size-[0.9375rem]')}</span>`}
            <h2 class="min-w-0 truncate text-xl font-medium text-base-900 dark:text-base-0">${t.name}</h2>
            <button type="button" class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-base-400 transition-colors duration-75 hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="More" aria-haspopup="menu" data-tip="More" data-team-do="more">${icon('dots', 'size-3.5')}</button>
          </div>
          ${t.about.trim() && html`<p class="mt-3 text-[0.8125rem] leading-relaxed whitespace-pre-line text-base-600 dark:text-base-300">${t.about.trim()}</p>`}
          ${t.archived && html`<p class="mt-2 flex items-center gap-2 ${QUIET}">This team is archived. <button type="button" class="underline-offset-2 transition hover:text-base-700 hover:underline dark:hover:text-base-300" data-team-do="archive">Unarchive</button></p>`}
          <div class="mt-5 flex flex-col gap-4">
            ${(pins.length > 0 || canEdit(t)) && part('pinned', 'Pinned', pins.length ? html`<ul class="py-0.5">${pins.map(({ kind, it }) => html`<li class="${ITEM}"><button type="button" class="flex min-w-0 flex-1 items-center gap-2 text-start" ${open(kind, it)}>${line(kind, it)}</button>${canEdit(t) && html`<button type="button" class="${REMOVE}" aria-label="Remove ${it.name}" title="Remove" data-unpin="${kind}:${it.id}">${icon('p-close', 'size-3.5')}</button>`}</li>`)}</ul>` : html`<p class="py-1.5 ${QUIET}">Pin what your team uses most.</p>`, canEdit(t))}
            ${groups.map((kind) => part(kind, KINDS[kind], html`<ul class="py-0.5">${shared(t, kind).map((it) => html`<li><button type="button" class="${ITEM} w-full" ${open(kind, it)}>${line(kind, it)}${it.command && html`<span class="shrink-0 text-[0.6875rem] text-base-400 dark:text-base-500">/${it.command.replace(/^\//, '')}</span>`}</button></li>`)}</ul>`))}
          </div>
        </div>
        <aside class="flex flex-col gap-5">
          <div>${label('Members')}<button type="button" class="${RAIL}" data-team-tab="Members">${t.members.length > 0 && html`<span class="flex -space-x-1.5">${everyone(t).slice(0, 5).map((m) => T.avatar(m.who, 'size-5 ring-2 ring-base-0 dark:ring-base-900'))}</span>`}<span class="text-base-500 dark:text-base-400">${t.members.length}</span></button>
            ${canEdit(t) && html`<button type="button" class="${RAIL}" data-team-do="add">${slot(icon('p-plus', 'size-3.5'))}Add Members</button>`}</div>
          <div>${label('Go to')}<button type="button" class="${RAIL}" data-team-tab="Members">${slot(icon('team', 'size-3.5'))}Members</button>${canEdit(t) && html`<button type="button" class="${RAIL}" data-team-do="edit">${slot(icon('gear', 'size-3.5'))}Edit Team</button>`}</div>
          ${below.length > 0 && html`<div>${label('Sub-teams')}${below.map((x) => html`<button type="button" class="${RAIL}" data-chat="team:${x.id}">${slot(teamIcon(x, 'size-3.5'))}<span class="min-w-0 truncate">${x.name}</span></button>`)}</div>`}
        </aside>
      </div>`;
    }
    // Owners first, then by name
    const everyone = (t) => t.members.slice().sort((a, b) => (a.role === 'member') - (b.role === 'member') || a.who.localeCompare(b.who));
    const PICKED = 'h-7 w-full max-w-full appearance-none truncate rounded-lg border border-base-100/50 !bg-base-50/40 ps-2.5 pe-8 text-start text-xs text-base-700 outline-hidden transition-colors ![background-image:none] [appearance:none] [field-sizing:content] [-webkit-appearance:none] focus:border-blue-400 disabled:opacity-50 dark:border-base-0/[0.04] dark:!bg-base-0/[0.03] dark:text-base-300 dark:focus:border-blue-500';
    const select = (options, value, data) => html`<div class="relative inline-flex w-fit max-w-full"><select class="${PICKED}" ${data}>${options.map(([id, name]) => html`<option value="${id}" ${id === value && 'selected'}>${name}</option>`)}</select>${icon('down', 'pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 text-base-400 dark:text-base-500')}</div>`;
    function memberRows(t) {
      const q = t.q.trim().toLowerCase(), list = everyone(t).filter((m) => (m.who + ' ' + mail(m.who)).toLowerCase().includes(q));
      if (!list.length) return html`<div class="flex min-h-[calc(100dvh-13rem)] w-full flex-col items-center justify-center"><div class="max-w-sm text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No results found</div><div class="text-xs leading-5 text-base-500">Try adjusting your search or filter to find what you are looking for.</div></div></div>`;
      return html`<div class="mt-1 flex w-full items-center gap-2 px-2 pb-2 text-xs text-base-400 dark:text-base-600"><div class="min-w-0 flex-1">Name</div><div class="hidden w-64 shrink-0 md:block">Email</div><div class="w-28 shrink-0">Role</div>${canEdit(t) && raw('<div class="w-5 shrink-0"></div>')}</div>
        <ul class="flex flex-col gap-y-0.5" aria-label="Members">${list.map((m) => html`<li class="group flex min-h-8 w-full items-center gap-2 rounded-xl px-2 py-[0.375rem] text-start transition hover:bg-base-50 dark:hover:bg-base-900">
          <div class="flex min-w-0 flex-1 items-center gap-2">${T.avatar(m.who, 'size-5 shrink-0')}<span class="min-w-0 truncate text-[0.8125rem] leading-5 text-base-800 dark:text-base-200">${T.who(m.who)}</span>${m.who === T.me && html`<span class="${META}">You</span>`}</div>
          <div class="hidden w-64 shrink-0 truncate md:block ${META}">${mail(m.who)}</div>
          <div class="w-28 shrink-0">${canEdit(t) ? select([['member', 'Member'], ['owner', 'Owner']], m.role, html`aria-label="Role" data-member-role="${m.who}"`) : html`<span class="text-xs text-base-600 dark:text-base-300">${m.role === 'owner' ? 'Owner' : 'Member'}</span>`}</div>
          ${canEdit(t) && html`<button type="button" class="${REMOVE}" aria-label="Remove ${m.who}" title="Remove" data-member-out="${m.who}">${icon('p-close', 'size-3.5')}</button>`}
        </li>`)}</ul>`;
    }
    const people = (t) => html`<div class="flex h-8 w-full items-center gap-2"><div class="flex min-w-0 flex-1 items-center"><div class="me-3 ms-1 self-center">${icon('search', 'size-3.5')}</div><input class="w-full rounded-e-xl bg-transparent py-1 text-sm outline-hidden" aria-label="Search Members" placeholder="Search Members" maxlength="500" autocomplete="off" value="${t.q}" data-find-member></div>${canEdit(t) && html`<button type="button" class="${PLUS}" aria-label="Add Members" title="Add Members" data-team-do="add">${icon('plus', 'size-3.5')}</button>`}</div><div data-member-list>${memberRows(t)}</div>`;
    function page(t) {
      return html`<div class="owui team-view h-full"><div class="flex h-full w-full max-w-full flex-col text-base-600 dark:text-base-300">
        <nav class="flex shrink-0 items-center gap-0.5 px-1.5 pb-0.5 select-none md:gap-1 md:px-2.5"><div role="tablist" aria-label="${t.name}" class="flex min-w-0 items-center gap-0.5 overflow-x-auto py-1 text-sm font-normal scrollbar-none md:gap-1">${['Overview', 'Members'].map((name) => html`<button type="button" role="tab" aria-selected="${String(t.tab === name)}" class="min-w-fit px-1 text-sm inline-flex items-center gap-1 transition select-none ${t.tab === name ? 'text-base-900 dark:text-base-100' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'}" data-team-tab="${name}">${name}</button>`)}</div></nav>
        <div class="min-h-0 flex-1 overflow-y-auto scrollbar-hover" data-team-scroll><div class="w-full px-2.5 pb-12 text-sm md:px-3.5">${t.tab === 'Members' ? people(t) : overview(t)}</div></div>
      </div></div>`;
    }

    // ── In the first tab ──

    const openTeam = () => (window.__tdpChat.key().startsWith('team:') ? find(window.__tdpChat.key().slice(5)) : null);
    function publish(t) { Object.defineProperty(window.__tdpChats, 'team:' + t.id, { configurable: true, enumerable: true, get: () => (find(t.id) ? { title: t.name, html: page(t).text } : undefined) }); }
    // places.js has taken away what the last one put there
    function mark() {
      const t = openTeam(), tab = document.querySelector('.panel-tab:not(.page-tab)'), main = tab.querySelector('.tab-main');
      body.classList.toggle('in-team', !!t);
      if (!t) return;
      main.querySelectorAll('.folder-mark, .folder-crumb').forEach((x) => x.remove());
      tab.classList.add('in-folder');
      body.classList.add('no-composer');
      main.prepend(el(html`<span class="folder-mark">${t.icon || icon('team')}</span>`));
      if (t.tab !== 'Overview') main.append(el(html`<span class="folder-crumb">${icon('right')}${t.tab}</span>`));
    }
    function redraw() {
      const t = openTeam(), view = msgs.querySelector('.team-view');
      if (t && view) { const top = view.querySelector('[data-team-scroll]').scrollTop; view.replaceWith(el(page(t))); msgs.querySelector('[data-team-scroll]').scrollTop = top; }
      if (t) mark();
    }
    window.addEventListener('tdp:chat', mark);
    window.addEventListener('tdp:page', drawSide);
    window.addEventListener('tdp:tasks', () => { if (openTeam()) redraw(); });
    window.addEventListener('tdp:folder', ({ detail }) => { const t = find(detail.team); if (t) { t.items.folders.push(detail.folder); changed(); T.chat('folder:' + detail.folder); } });
    window.addEventListener('tdp:features', () => { if (openTeam()) { if (T.has('Teams')) redraw(); else T.chat('new'); } });

    const onPage = (type, selector, run) => on(msgs, type, `.team-view ${selector}`, (hit, e) => { const t = openTeam(); if (t) run(t, hit, e); });
    onPage('click', '[data-team-tab]', (t, button) => { t.tab = button.dataset.teamTab; t.q = ''; T.save(); redraw(); msgs.querySelector('[data-team-scroll]').scrollTop = 0; });
    onPage('click', '[data-team-do]', (t, button) => DO[button.dataset.teamDo](t, button));
    onPage('click', '[data-shut-team]', (t, button) => { const id = button.dataset.shutTeam; t.shut = t.shut.includes(id) ? t.shut.filter((x) => x !== id) : [...t.shut, id]; T.save(); redraw(); msgs.querySelector(`[data-shut-team="${id}"]`).focus({ preventScroll: true }); });
    onPage('click', '[data-shared]', (t, button) => { const { shared: kind, id } = button.dataset; if (kind === 'folders') T.chat('folder:' + id); else if (kind === 'models') T.chatWith(thing(kind, id).name); else T.open('workspace', { kind, id }); });
    onPage('click', '[data-unpin]', (t, button) => { const [kind, id] = button.dataset.unpin.split(/:(.*)/); t.pinned = t.pinned.filter((p) => p.kind !== kind || p.id !== id); changed(); });
    onPage('input', '[data-find-member]', (t, field) => { t.q = field.value; T.save(); fill(msgs.querySelector('[data-member-list]'), memberRows(t)); });
    onPage('change', '[data-member-role]', (t, field) => { t.members.find((m) => m.who === field.dataset.memberRole).role = field.value; changed(); });
    onPage('click', '[data-member-out]', (t, button) => { t.members = t.members.filter((m) => m.who !== button.dataset.memberOut); changed(); });

    // ── Dialogs. st.dialog is which one and what is typed in it, so that one comes back after a rebuild ──

    const SAVE = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0';
    const FRAME = 'm-auto max-w-full mx-2 shadow-3xl scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850';
    const small = (title, content, action) => html`<div class="${FRAME} min-h-fit w-[30rem]"><div class="flex justify-between px-4 pt-3 mb-1 dark:text-base-100"><h2 class="self-center text-sm font-medium">${title}</h2><button type="button" aria-label="Close" class="self-center rounded-lg px-0 py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200" data-shut-dialog>${icon('p-close', 'size-4')}</button></div>
      <div class="flex w-full flex-col px-3 pb-3 dark:text-base-200"><div class="mb-1 flex items-center gap-1.5 px-1 py-1 text-base-400">${icon('search', 'size-3.5 shrink-0')}<input class="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-base-900 shadow-none outline-none placeholder:text-base-400 focus:ring-0 dark:text-base-100" placeholder="Search" aria-label="Search" autocomplete="off" value="${st.dialog.q}" data-dialog-find></div>
        <div data-dialog-list class="${st.dialog.kind === 'members' && 'pb-2'}">${content}</div><div class="flex justify-end pt-2"><button type="button" class="${SAVE}" data-dialog-save>${action}</button></div></div></div>`;
    const box = (name, on, data) => html`<button type="button" role="checkbox" aria-checked="${String(on)}" aria-label="${name}" class="focus-ring outline -outline-offset-1 outline-[1.5px] outline-base-200 dark:outline-base-600 ${on ? 'bg-base-1000 outline-base-1000' : 'hover:outline-base-500 hover:bg-base-50 dark:hover:bg-base-800'} text-white transition-all rounded-sm inline-block w-3.5 h-3.5 relative" ${data}>${on && raw('<span class="top-0 start-0 absolute w-full flex justify-center"><svg class="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="m5 12 4.7 4.5 9.3-9"></path></svg></span>')}</button>`;
    const has = (text) => text.toLowerCase().includes(st.dialog.q.trim().toLowerCase());

    // Each draws itself, and says what its button does
    const DIALOGS = {
      // TeamModal.svelte
      edit: {
        start: (t) => (t ? { name: t.name, code: t.code, about: t.about, icon: t.icon, private: t.private, allow: { ...t.allow } } : { name: '', code: '', about: '', icon: '', private: true, allow: { team: 'owner', pins: 'owner', members: 'owner' } }),
        draw(d) {
          const tab = (id, name, sign) => html`<button type="button" role="tab" aria-selected="${String(d.page === id)}" class="flex items-center gap-1.5 h-7 px-2 md:w-full shrink-0 rounded-lg text-xs text-start transition-colors duration-75 ${d.page === id ? 'font-medium text-base-900 dark:text-base-0 bg-base-50 dark:bg-base-0/[0.04]' : 'text-base-600 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300'}" data-dialog-page="${id}">${icon(sign, 'size-3.5')}<span>${name}</span></button>`;
          const row = (name, text, control) => html`<div class="group/setting-row flex min-h-7 items-center justify-between gap-2.5"><span class="min-w-0 text-xs text-base-800 transition-colors duration-150 group-hover/setting-row:text-base-900 dark:text-base-200 dark:group-hover/setting-row:text-white">${name}</span><div class="min-w-0">${control}</div></div><p class="-mt-0.5 text-[0.6875rem] text-base-500 dark:text-base-400">${text}</p>`;
          const WHO = [['member', 'Members'], ['owner', 'Owners']], label = (id, name) => html`<label for="${id}" class="mb-1 block text-xs text-base-500">${name}</label>`;
          return html`<div class="${FRAME} w-[56rem] flex flex-col md:flex-row overflow-hidden md:h-[36rem] md:min-h-0 max-h-[calc(100dvh-1.5rem)]">
            <nav class="flex min-w-0 shrink-0 flex-col border-b border-base-100/30 md:min-h-0 md:w-[12rem] md:border-e md:border-b-0 dark:border-base-0/[0.02]"><div class="m-1 flex shrink-0 items-center gap-1 md:mb-0"><button type="button" class="flex h-7 flex-1 items-center gap-1.5 rounded-lg px-2 text-xs text-base-600 transition-colors duration-75 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" data-shut-dialog>${icon('left', 'size-3')}<span>Back</span></button></div>
              <div role="tablist" aria-label="${d.id ? 'Edit Team' : 'Create Team'}" class="tabs flex min-w-0 gap-px overflow-x-auto p-1 scrollbar-none md:flex-col">${tab('general', 'General', 'gear')}${tab('permissions', 'Permissions', 'team:lock')}</div></nav>
            <div class="flex min-h-0 min-w-0 flex-1 flex-col"><div class="flex shrink-0 justify-between px-4 pt-3 pb-1 dark:text-base-300"><h2 class="self-center text-sm">${d.page === 'general' ? 'General' : 'Permissions'}</h2></div>
              <div class="flex w-full px-4 dark:text-base-200 min-h-0 flex-1 overflow-y-auto"><div class="flex w-full flex-col">${d.page === 'general' ? html`
                <div class="mt-1 flex w-full flex-col">${label('team-name', 'Name')}<div class="flex items-center gap-2"><button type="button" class="flex size-7 shrink-0 items-center justify-center rounded-full text-base-500 hover:bg-base-50/40 dark:text-base-400 dark:hover:bg-base-800/40" aria-label="Change team icon" title="Change team icon" data-dialog-icon>${teamIcon(d, 'size-4')}</button><input id="team-name" class="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" type="text" value="${d.name}" placeholder="Enter team name" autocomplete="off" data-d="name"></div></div>
                <div class="mt-2 text-base">${label('team-identifier', 'Identifier')}<input id="team-identifier" class="w-full bg-transparent text-sm uppercase outline-hidden placeholder:text-base-300 placeholder:normal-case dark:placeholder:text-base-700" type="text" value="${d.code}" placeholder="A short code for the team, like ENG" maxlength="10" autocomplete="off" spellcheck="false" data-d="code"></div>
                <div class="my-2">${label('team-description', 'Description')}<textarea id="team-description" class="w-full bg-transparent text-sm outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 resize-none grow-text" rows="1" placeholder="Enter description" data-d="about">${d.about}</textarea></div>` : html`
                <div class="mt-1 mb-1 flex flex-col gap-2">
                  ${row('Team Access', 'Choose whether anyone can find and join the team, or only people who are invited.', select([['public', 'Public'], ['private', 'Private']], d.private ? 'private' : 'public', html`aria-label="Team Access" data-access`))}
                  ${row('Settings Management', "Choose who can edit the team's name, identifier, icon, and description.", select(WHO, d.allow.team, html`aria-label="Settings Management" data-allow="team"`))}
                  ${row('Pin Management', "Choose who can pin and unpin items on the team's Overview.", select(WHO, d.allow.pins, html`aria-label="Pin Management" data-allow="pins"`))}
                  ${row('Member Management', 'Choose who can add and remove members. Only owners can change roles.', select(WHO, d.allow.members, html`aria-label="Member Management" data-allow="members"`))}
                  <p class="mt-2 text-[0.6875rem] text-base-500 dark:text-base-400">Admins and owners of parent teams always have full access.</p>
                </div>`}</div></div>
              <div class="flex shrink-0 justify-end gap-1.5 px-4 pt-3 pb-4 text-sm font-normal"><button type="button" class="${SAVE}" data-dialog-save>Save</button></div></div>
          </div>`;
        },
        save(d, t) {
          const code = d.code.trim().toUpperCase();
          if (!d.name.trim()) { d.page = 'general'; drawDialog(); document.getElementById('team-name').focus(); return; }
          if (code && !/^[A-Z0-9]+$/.test(code)) { T.toast('Identifier must be 1 to 10 letters or numbers.', 'error'); return; }
          if (code && st.list.some((x) => x !== t && x.code === code)) { T.toast('This identifier is already taken.', 'error'); return; }
          const form = { name: d.name.trim(), code, about: d.about.trim(), icon: d.icon, private: d.private, allow: d.allow };
          if (t) Object.assign(t, form);
          else st.list.push(t = { id: 'team-' + st.next++, ...form, parent: '', made: Date.now(), archived: false, tab: 'Overview', q: '', shut: [], members: [{ who: T.me, role: 'owner' }], pinned: [], items: Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, []])) });
          T.closeModal();
          changed();
          if (!d.id && !document.querySelector('.set-panel')) T.chat('team:' + t.id);
          drawAdmin();
        },
      },
      // AddTeamMembersModal.svelte
      members: {
        start: () => ({ who: [] }),
        list(d, t) {
          const others = PEOPLE.filter((who) => !t.members.some((m) => m.who === who) && has(who));
          return html`${d.who.length > 0 && html`<div class="mx-1 mb-1.5"><div class="text-xs text-base-500 mx-0.5 mb-1">${d.who.length} users</div><div class="flex gap-1 flex-wrap">${d.who.map((who) => html`<button type="button" class="inline-flex items-center space-x-1 px-2 py-1 bg-base-100/50 dark:bg-base-850 rounded-lg text-xs" data-choose="${who}"><span>${who}</span>${icon('x', 'size-3')}</button>`)}</div></div>`}
            ${others.length ? html`<div class="text-xs text-base-500 mb-1 mx-1">Users</div>${others.map((who) => html`<div class="text-xs flex items-center justify-between w-full"><button type="button" class="px-3 py-1 font-normal text-base-900 dark:text-base-0 flex-1 min-w-0 text-start" aria-pressed="${String(d.who.includes(who))}" data-choose="${who}"><span class="flex items-center gap-2">${T.avatar(who, 'size-6 shrink-0')}<span class="min-w-0 truncate">${T.who(who)}</span></span></button><div class="px-3 py-1"><div class="translate-y-0.5">${box(who, d.who.includes(who), html`data-choose="${who}"`)}</div></div></div>`)}` : html`<div class="text-base-500 text-xs text-center py-5 px-10">No users were found.</div>`}`;
        },
        draw: (d, t) => small('Add Members', DIALOGS.members.list(d, t), 'Add'),
        choose(d, who) { d.who = d.who.includes(who) ? d.who.filter((x) => x !== who) : [...d.who, who]; },
        ready: (d) => d.who.length > 0,
        save(d, t) { t.members.push(...d.who.map((who) => ({ who, role: 'member' }))); T.closeModal(); changed(); },
      },
      // TeamPinPicker.svelte
      pins: {
        start: (t) => ({ pins: pinned(t).map((p) => `${p.kind}:${p.it.id}`) }),
        list(d, t) {
          const groups = Object.keys(KINDS).map((kind) => [kind, shared(t, kind).filter((it) => has(it.name))]).filter(([, some]) => some.length);
          return html`<div class="max-h-96 overflow-y-auto">${groups.length ? groups.map(([kind, some]) => html`<div class="mx-1 mt-2 mb-1 text-xs text-base-500">${KINDS[kind]}</div>${some.map((it) => html`<div class="flex w-full items-center justify-between text-xs"><button type="button" class="flex min-w-0 flex-1 items-center gap-2 px-3 py-1.5 text-start font-normal text-base-900 dark:text-base-0" data-choose="${kind}:${it.id}">${thingIcon(kind, it)}<span class="truncate">${it.name}</span></button><div class="px-3 py-1">${box(it.name, d.pins.includes(`${kind}:${it.id}`), html`data-choose="${kind}:${it.id}"`)}</div></div>`)}`) : html`<div class="px-10 py-5 text-center text-xs text-base-500">No results found</div>`}</div>`;
        },
        draw: (d, t) => small('Pinned', DIALOGS.pins.list(d, t), 'Save'),
        choose(d, id) { d.pins = d.pins.includes(id) ? d.pins.filter((x) => x !== id) : [...d.pins, id]; },
        save(d, t) { t.pinned = d.pins.map((pin) => { const [kind, id] = pin.split(/:(.*)/); return { kind, id }; }); T.closeModal(); changed(); },
      },
    };
    function openDialog(kind, t) {
      // A folder made here is shared with the team. The dialog for it is the sidebar's
      if (kind === 'folder') { T.newFolder({ team: t.id }); return; }
      st.dialog = { kind, id: t ? t.id : '', q: '', page: 'general', ...DIALOGS[kind].start(t) };
      T.save();
      drawDialog();
    }
    function drawDialog() {
      const d = st.dialog, t = find(d.id), of = DIALOGS[d.kind], old = document.querySelector('[data-team-dialog]');
      if (d.id && !t) { st.dialog = null; return; }
      const content = html`<div class="contents" data-team-dialog>${of.draw(d, t)}</div>`;
      if (old) { old.replaceWith(el(content)); return; }
      const m = T.modal(content, '', () => { if (st.dialog === d) { st.dialog = null; T.save(); } });
      m.setAttribute('aria-label', { edit: d.id ? 'Edit Team' : 'Create Team', members: 'Add Members', pins: 'Pinned' }[d.kind]);
      const check = () => { m.querySelector('[data-dialog-save]').disabled = !!of.ready && !of.ready(d); };
      const list = () => { T.save(); fill(m.querySelector('[data-dialog-list]'), of.list(d, find(d.id))); check(); };
      const save = () => of.save(d, find(d.id));
      check();
      if (d.kind === 'edit' && document.hasFocus()) document.getElementById('team-name')?.select();
      on(m, 'click', '[data-shut-dialog]', () => T.closeModal());
      on(m, 'click', '[data-dialog-page]', (b) => { d.page = b.dataset.dialogPage; T.save(); drawDialog(); m.querySelector(`[data-dialog-page="${d.page}"]`).focus(); });
      on(m, 'click', '[data-dialog-save]', save);
      on(m, 'click', '[data-dialog-icon]', (b) => T.pickEmoji(b, (sign) => { d.icon = sign; T.save(); fill(m.querySelector('[data-dialog-icon]'), teamIcon(d, 'size-4')); }));
      on(m, 'click', '[data-choose]', (b) => { of.choose(d, b.dataset.choose); list(); [...m.querySelectorAll('[data-choose]')].find((x) => x.dataset.choose === b.dataset.choose && x.getAttribute('role') === b.getAttribute('role'))?.focus({ preventScroll: true }); });
      on(m, 'input', '[data-d]', (field) => { d[field.dataset.d] = field.value; T.save(); });
      on(m, 'input', '[data-dialog-find]', (field) => { d.q = field.value; list(); });
      on(m, 'change', '[data-access]', (field) => { d.private = field.value === 'private'; T.save(); });
      on(m, 'change', '[data-allow]', (field) => { d.allow[field.dataset.allow] = field.value; T.save(); });
      on(m, 'keydown', 'input', (field, e) => { if (e.key === 'Enter' && !e.isComposing && !m.querySelector('[data-dialog-save]').disabled) { e.preventDefault(); save(); } });
    }

    // ── Settings, Teams (admin/Users/Teams.svelte) ──

    const look = st.admin;
    const FILTERS = { access: ['Access', { public: 'Public', private: 'Private' }], members: ['Members', { some: 'Has members', empty: 'Empty' }], parent: ['Parent team', null] };
    function adminRows() {
      const fits = (t) => `${t.name} ${t.code} ${t.about}`.toLowerCase().includes(look.q.trim().toLowerCase()) && (!look.access || t.private === (look.access === 'private')) && (!look.members || (look.members === 'some') === t.members.length > 0) && (!look.parent || (look.parent === 'none' ? !t.parent : t.parent === look.parent));
      const order = (list) => list.sort((a, b) => (look.down ? -1 : 1) * (look.by === 'Members' ? a.members.length - b.members.length : a.name.localeCompare(b.name)) || a.name.localeCompare(b.name));
      const some = st.list.filter(fits), out = [];
      const walk = (list, depth) => order(list).forEach((t) => { out.push([t, depth]); walk(some.filter((x) => x.parent === t.id), depth + 1); });
      walk(some.filter((t) => !some.some((x) => x.id === t.parent)), 0);
      if (!out.length) return html`<div class="flex w-full flex-col items-center justify-center py-16 pb-24"><div class="max-w-sm text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No teams found</div><div class="text-center text-xs leading-5 text-base-500">Teams are created from the Teams section of the sidebar.</div></div></div>`;
      return html`<div class="max-w-full overflow-x-auto whitespace-nowrap" role="region" aria-label="Teams" tabindex="0"><table class="w-full table-auto text-start text-sm text-base-500 dark:text-base-400">
        <thead class="text-xs text-base-800 uppercase bg-transparent dark:text-base-200"><tr class="border-b-[1.5px] border-base-50 dark:border-base-850/30">${['Name', 'Access', 'Members', 'Created at'].map((name) => html`<th scope="col" class="px-2.5 py-1.5 font-normal text-start">${name}</th>`)}</tr></thead>
        <tbody>${out.map(([t, depth]) => html`<tr class="group cursor-pointer text-xs transition hover:bg-base-50/60 dark:hover:bg-base-900" data-admin-team="${t.id}">
          <td class="relative py-1.5">${Array.from({ length: depth }, (_, i) => html`<span aria-hidden="true" class="pointer-events-none absolute top-0 bottom-0 border-s border-base-100 dark:border-base-900" style="inset-inline-start: ${i * 20 + 11}px"></span>`)}<div class="flex min-h-6 min-w-0 items-center gap-2 px-2.5" style="padding-left: ${depth * 20 + 10}px"><span class="shrink-0 text-base-500 dark:text-base-400">${teamIcon(t, 'size-3.5')}</span><button type="button" class="line-clamp-1 text-start text-base-900 group-hover:underline dark:text-base-0">${t.name}</button>${t.code && html`<span class="shrink-0">${t.code}</span>`}${t.about.trim() && html`<span class="hidden min-w-0 truncate sm:block">${t.about.trim()}</span>`}${t.archived && html`<span class="shrink-0">Archived</span>`}</div></td>
          <td class="px-2.5 py-1.5">${t.private ? 'Private' : 'Public'}</td><td class="px-2.5 py-1.5 tabular-nums">${t.members.length}</td><td class="px-2.5 py-1.5 whitespace-nowrap">${new Date(t.made).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</td>
        </tr>`)}</tbody></table></div>`;
    }
    window.__tdpDialogs.pages['a:Teams'] = () => html`<div class="owui set-own" data-admin-teams>
      <div class="flex h-8 items-center gap-1"><label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" aria-label="Search Teams" placeholder="Search Teams" autocomplete="off" value="${look.q}" data-admin-find></label>
        <div class="flex shrink-0 items-center gap-1"><button type="button" class="${PLUS}" aria-label="Filter" aria-haspopup="menu" data-tip="Filter" data-admin-do="filter">${icon('filter', 'size-3.75')}</button><button type="button" class="${PLUS}" aria-label="Display options" aria-haspopup="menu" data-tip="Display options" data-admin-do="display">${icon('p-knobs', 'size-3.75')}</button><button type="button" class="${PLUS}" aria-label="Create Team" data-tip="Create Team" data-admin-do="new">${icon('plus', 'size-3.5')}</button></div></div>
      <div data-admin-list>${adminRows()}</div></div>`.text;
    function drawAdmin() { const list = document.querySelector('[data-admin-list]'); if (list) fill(list, adminRows()); T.save(); }
    const ADMIN = {
      filter: (button) => T.menu(button, () => Object.entries(FILTERS).map(([key, [name, values]]) => {
        const options = values || { none: 'None', ...Object.fromEntries(byName(st.list.filter((t) => st.list.some((x) => x.parent === t.id))).map((t) => [t.id, t.name])) };
        return { label: name, value: options[look[key]], sub: Object.entries(options).map(([id, label]) => ({ label, on: look[key] === id, run() { look[key] = look[key] === id ? '' : id; drawAdmin(); return true; } })) };
      }), { cls: 'w-48 thin-checks' }),
      display: (button) => T.menu(button, () => [{ label: 'Ordering', value: look.by, sub: [
        ...['Name', 'Members'].map((by) => ({ label: by, on: look.by === by, run() { if (look.by !== by) Object.assign(look, { by, down: by === 'Members' }); drawAdmin(); return true; } })), '-',
        ...[['Ascending', false], ['Descending', true]].map(([label, down]) => ({ label, on: look.down === down, run() { look.down = down; drawAdmin(); return true; } })),
      ] }], { cls: 'w-48 thin-checks' }),
      new: () => openDialog('edit', null),
    };
    on(body, 'click', '[data-admin-do]', (button) => ADMIN[button.dataset.adminDo](button));
    on(body, 'input', '[data-admin-find]', (field) => { look.q = field.value; drawAdmin(); });
    on(body, 'click', '[data-admin-team]', (row) => openDialog('edit', find(row.dataset.adminTeam)));

    st.list.forEach(publish);
    drawSide();
    if (openTeam()) { redraw(); mark(); }
    // Settings may come back first, and this one stands over it
    if (st.dialog) setTimeout(drawDialog);
  },
});
