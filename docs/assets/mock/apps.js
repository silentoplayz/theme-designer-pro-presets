// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The apps of Open WebUI 0.14.3 in the page's mock: Settings > Integrations > Apps with its dialog, the
 * list behind an @ in a channel, and three apps that do their work in here. Also what people and models
 * in the channels answer. An app that somebody adds has no server behind it, and says so.
 */
window.TDPMock.add({
  name: 'apps',
  icons: {
    'app:grid': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none" stroke="currentColor"><path d="M14 20.4V14.6C14 14.2686 14.2686 14 14.6 14H20.4C20.7314 14 21 14.2686 21 14.6V20.4C21 20.7314 20.7314 21 20.4 21H14.6C14.2686 21 14 20.7314 14 20.4Z"/><path d="M3 20.4V14.6C3 14.2686 3.26863 14 3.6 14H9.4C9.73137 14 10 14.2686 10 14.6V20.4C10 20.7314 9.73137 21 9.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z"/><path d="M14 9.4V3.6C14 3.26863 14.2686 3 14.6 3H20.4C20.7314 3 21 3.26863 21 3.6V9.4C21 9.73137 20.7314 10 20.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z"/><path d="M3 9.4V3.6C3 3.26863 3.26863 3 3.6 3H9.4C9.73137 3 10 3.26863 10 3.6V9.4C10 9.73137 9.73137 10 9.4 10H3.6C3.26863 10 3 9.73137 3 9.4Z"/></svg>',
  },
  css: `
.ch-names { font-size: 0.75rem; width: 18rem; max-width: calc(100vw - 1rem); }
.ch-names > div { max-height: 15rem; overflow: hidden auto; }
.ch-names button[data-selected="true"] { background: color-mix(in srgb, var(--color-base-500) 14%, transparent); }
.app-sign { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
`,
  run(T) {
    const { html, icon } = T, C = T.channels, el = T.el;
    const SCOPES = {
      'channels:mentions:read': 'Read app mentions in joined channels',
      'channels:messages:read': 'Read messages and history in joined channels',
      'channels:messages:write': 'Send messages and edit own messages in joined channels',
      'channels:read': 'Read joined channel details',
    };
    const ALL = Object.keys(SCOPES), app = (name, id, scopes, more) => ({ id, name, on: true, scopes, wants: ALL, status: 'Connected', url: `https://${id}.example.com/events`, access: { open: true, write: false, people: {} }, ...more });
    const st = T.store('apps', { next: 1, gone: [], list: [
      app('Contrast Check', 'contrast-check', ['channels:mentions:read', 'channels:messages:write'], { wants: ['channels:mentions:read', 'channels:messages:write', 'channels:read'] }),
      app('Quick Polls', 'quick-polls', ['channels:mentions:read', 'channels:messages:write', 'channels:read'], { wants: ['channels:mentions:read', 'channels:messages:write', 'channels:read'] }),
      app('Standup Notes', 'standup-notes', ALL),
    ] });
    const find = (id) => st.list.find((a) => a.id === id), active = () => (T.has('Apps') ? st.list.filter((a) => a.on) : []);
    const channel = (name) => C.all()[name];

    // ── What the three of them do with a message ──

    const NAMED = { white: '#ffffff', black: '#000000' };
    function contrast(a, b) {
      const light = (hex) => { const [r, g, l] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * l; };
      const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
      return Math.floor((x + 0.05) / (y + 0.05) * 100) / 100;
    }
    const swatch = (hex) => `<span style="display:inline-block;width:.75em;height:.75em;border-radius:3px;vertical-align:-1px;background:${hex};box-shadow:0 0 0 1px rgb(128 128 128 / .35)"></span> <code>${hex}</code>`;
    const verdict = (n) => (n >= 7 ? 'AAA for all text' : n >= 4.5 ? 'AA for all text' : n >= 3 ? 'AA for large text only' : 'too low for text');
    const WORK = {
      'contrast-check'(name, text) {
        const found = (text.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|\b(?:white|black)\b/gi) || []).map((c) => NAMED[c.toLowerCase()] || (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c).toLowerCase());
        const pairs = found.length > 1 ? [[found[0], found[1]]] : found.length ? [[found[0], '#ffffff'], [found[0], '#000000']] : [];
        if (!pairs.length) return 'Give me two colors, for example <code>@Contrast Check #0f766e on #f8fafc</code>. With one color I compare it with white and black.';
        return pairs.map(([a, b]) => `${swatch(a)} on ${swatch(b)}: <strong>${contrast(a, b).toFixed(2)} : 1</strong>, ${verdict(contrast(a, b))}`).join('<br>');
      },
      'quick-polls'(name, text) {
        const said = text.replace(/@Quick Polls/i, '').trim(), cut = said.indexOf('?') + 1, question = said.slice(0, cut).trim(), options = said.slice(cut).split(/,|\n|\bor\b/).map((x) => x.trim().replace(/[.]$/, '')).filter(Boolean).slice(0, 5);
        if (!question || options.length < 2) return 'Ask a question and then name the answers, for example <code>@Quick Polls Which accent? Teal, Amber, Violet</code>. Everybody votes with a click.';
        const signs = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];
        return { text: `<strong>${T.esc(question)}</strong><br>${options.map((x, i) => `${signs[i]} ${T.esc(x)}`).join('<br>')}`, reacts: options.map((_, i) => ({ e: signs[i], n: 1 })), poll: true };
      },
      'standup-notes'(name) {
        if (!find('standup-notes').scopes.includes('channels:messages:read')) return 'I can’t read this channel. An admin can allow it in Settings, Integrations, Apps, under Scopes.';
        const since = new Date().setHours(0, 0, 0, 0), all = C.everyone(channel(name)).filter((m) => !m.app && (!m.at || m.at >= since) && !/@Standup Notes/.test(m.text)), by = new Map();
        all.forEach((m) => by.set(m.who, [...by.get(m.who) || [], C.plainText(m.text).trim()]));
        if (!by.size) return 'Nobody has written here today.';
        return `<strong>Today, ${all.length} ${all.length > 1 ? 'messages' : 'message'}</strong><br>${[...by].map(([who, said]) => { const last = said.at(-1).split('\n')[0]; return `${T.esc(who)} (${said.length}): ${T.esc(last.length > 90 ? last.slice(0, 88).trimEnd() + '…' : last)}`; }).join('<br>')}`;
      },
    };

    // ── Who answers a message ──

    const REPLIES = {
      'Mia Chen': ['Good question. Give me ten minutes, I’ll try it in Light first.', 'Yes! I’ll put a picture into theme-lab later.', 'Let’s take the warmer one then.', 'I’ll have a look after lunch.'],
      'Jonas Weber': ['I’ll check it on the old laptop.', 'Works here. Firefox and Chrome.', 'Send me the script and I’ll measure it.', 'Fine for me.'],
      'Priya Nair': ['As long as I can read the dates.', 'Thanks, that’s much clearer now.', 'Can we show it to Support before it goes live?'],
      'Amara Okafor': ['I’ll try it outside, with the sun on the screen.', 'Looks good at 17 px.', 'Yes, please.'],
      'Leah Novak': ['The backup ran last night, so go ahead.', 'I’ll do it with the next update.', 'Noted, thanks.'],
      'Omar Haddad': ['On it.', 'I can take that one.', 'Let me ask the others first.'],
      'Sofia Rossi': ['Love it. Could it be a little lighter?', 'I’ll write the text for it.', 'Yes, tomorrow morning?'],
      'Kenji Mori': ['I’d keep the corners as they are.', 'Quick test: fine on my phone.', 'Good idea.'],
    };
    const PLAIN = ['Yes, let’s do that.', 'Thanks, I’ll have a look.', 'Sounds good to me.'];
    const MODEL = [
      [/contrast|readab|read\b|pale/i, 'Normal text needs a contrast of 4.5 : 1, large text 3 : 1. Dates and hints are the first to fall below it, so check those before anything else.'],
      [/accent|colou?r|palette|teal|hue/i, 'Stay near the hue you have and change the chroma: a calm base with chroma 6 to 11, and an accent of the same hue with 60 to 90. For contrast in color, go 150 to 180 degrees around the wheel.'],
      [/dark|light/i, 'Start with the mode that most people use. In Dark, raise the lightness of a surface a little for each layer. In Light, let borders do that work.'],
      [/./, 'This is an answer from the preview, no model is connected here. In your Open WebUI, a model that you mention in a channel reads the messages before yours and answers them.'],
    ];
    const turn = (who, c) => { const lines = REPLIES[who] || PLAIN, n = c.turns = (c.turns || 0) + 1; return lines[(n - 1) % lines.length]; };
    T.answerOf = turn;
    // Votes come in one after the other
    function votes(name, m, n) {
      setTimeout(() => {
        if (!channel(name) || !C.everyone(channel(name)).includes(m)) return;
        const r = m.reacts[(m.id + n * n) % m.reacts.length];
        if (r) r.n++;
        C.log(name);
        if (n < 4) votes(name, m, n + 1);
      }, 1500);
    }
    T.arrived = (name, m) => { if (m.poll) { delete m.poll; votes(name, m, 0); } };
    T.answers = (name, place, m, text) => {
      const c = channel(name), has = (who) => text.toLowerCase().includes('@' + who.toLowerCase()), thread = place === 'thread' ? c.thread : 0;
      const called = of(name).filter((a) => has(a.name));
      called.forEach((a) => {
        if (!WORK[a.id] || !a.scopes.includes('channels:mentions:read') || !a.scopes.includes('channels:messages:write')) return;
        const out = WORK[a.id](name, text);
        C.arrive(name, a.name, out.text || out, { app: true, to: thread, ...(out.reacts && { reacts: out.reacts, poll: true }) });
      });
      // Settings > Features > Model Response Mode: into a thread of the message, or into the channel
      const inThread = T.pref('Features/Model Response Mode', 'Thread', 'a:Features') !== 'Channel';
      T.models().filter((x) => has(x.name)).slice(0, 2).forEach((x) => { called.push(x); C.arrive(name, x.name, MODEL.find(([when]) => when.test(text.replace(/@\S+/g, '')) || when.source === '.')[1], { to: thread || (inThread ? m.id : 0) }); });
      const named = T.people.filter((who) => who !== T.me && has(who) && (c.people.includes(who) || !c.dm));
      const who = named.length ? named.slice(0, 2) : c.dm && !called.length ? [C.others(c)[(c.turns || 0) % C.others(c).length]] : [];
      who.forEach((one) => C.arrive(name, one, turn(one, c), { to: thread }));
    };

    // ── Which apps a channel has. They are kept with the channel ──

    const of = (name) => { const c = channel(name); return c ? active().filter((a) => (c.apps || []).includes(a.id)) : []; };
    T.apps = {
      names: () => active().map((a) => a.name), of,
      free: (name) => active().filter((a) => !((channel(name) || {}).apps || []).includes(a.id)),
      is: (who) => st.list.some((a) => a.name === who) || st.gone.includes(who),
      put(id, name, isIn) { const c = channel(name); c.apps = (c.apps || []).filter((x) => x !== id); if (isIn) c.apps.push(id); T.save(); },
      sign: (who, size) => html`<span class="app-sign ${size} rounded-lg bg-base-100 text-base-600 dark:bg-base-800 dark:text-base-300">${icon('app:grid', 'size-3.5')}</span>`,
      block: () => html`<div data-apps-block>${block()}</div>`,
    };
    if (!st.ready) {
      st.ready = true;
      const join = { general: ['quick-polls'], design: ['contrast-check', 'standup-notes', 'quick-polls'], 'theme-lab': ['contrast-check'] };
      Object.entries(join).forEach(([name, apps]) => { if (channel(name)) channel(name).apps = apps; });
      const call = (who) => `<span class="ch-mention">@${who}</span>`;
      C.earlier('design', 318, 'Sofia Rossi', `${call('Contrast Check')} #0f766e on #f8fafc`);
      C.earlier('design', 317, 'Contrast Check', WORK['contrast-check']('design', '#0f766e on #f8fafc'), { app: true, reacts: [{ e: '👍', n: 2 }] });
      C.earlier('general', 246, 'Omar Haddad', `${call('Quick Polls')} Which theme for January? Snow Village, Frosted Glass, Koi Pond`);
      C.earlier('general', 245, 'Quick Polls', WORK['quick-polls']('general', 'Which theme for January? Snow Village, Frosted Glass, Koi Pond').text, { app: true, reacts: [{ e: '1️⃣', n: 5, mine: true }, { e: '2️⃣', n: 3 }, { e: '3️⃣', n: 2 }] });
    }

    // ── The list behind an @: channel/MessageInput/MentionList.svelte ──

    let names = null;
    const shut = () => { if (names) names.box.remove(); names = null; };
    function lookUp(field) {
      const hit = field.value.slice(0, field.selectionStart).match(/(?:^|\s)@([^@\n]{0,24})$/);
      if (!hit) return shut();
      const q = hit[1].toLowerCase(), c = channel(field.closest('[data-channel]').dataset.channel), fits = (name) => name.toLowerCase().includes(q);
      const rows = [...T.people.filter((name) => name !== T.me && fits(name) && c.people.includes(name)).map((name) => ({ name, kind: 'User' })), ...T.models().filter((m) => fits(m.name)).slice(0, 8).map((m) => ({ name: m.name, kind: 'Model' })), ...T.apps.of(field.closest('[data-channel]').dataset.channel).filter((a) => fits(a.name)).map((a) => ({ name: a.name, kind: 'App' }))];
      if (!rows.length) return shut();
      const at = names && names.q === q ? names.at : 0;
      shut();
      const sign = (r) => (r.kind === 'App' ? html`<div class="flex w-4 shrink-0 items-center justify-center text-base-500">${icon('app:grid', 'size-3.5')}</div>` : C.face(r.name, 'size-4 shrink-0'));
      const box = el(html`<div class="owui"><div class="tdp-menu in ch-names" role="listbox" aria-label="Mentions"><div class="scrollbar-thin">${rows.map((r, i) => html`${(!i || rows[i - 1].kind !== r.kind) && html`<div class="mb-0.5 px-2 pt-1 pb-0.5 text-[0.625rem] leading-none text-base-500">${r.kind}s</div>`}<button type="button" role="option" tabindex="-1" class="flex h-6 w-full items-center gap-2 rounded-xl px-2 text-start text-[0.8125rem] transition-colors duration-75 hover:bg-base-50/40 dark:hover:bg-base-800/40" data-name="${i}">${sign(r)}<div class="min-w-0 flex-1 truncate">${r.name}</div><div class="max-w-24 shrink-0 truncate text-[0.625rem] text-base-500">${r.kind}</div></button>`)}</div></div></div>`);
      const rect = field.closest('.ch-box').getBoundingClientRect();
      box.firstElementChild.style.cssText = `left: ${Math.min(rect.left + 12, window.innerWidth - 300)}px; bottom: ${window.innerHeight - rect.top + 4}px;`;
      document.body.append(box);
      names = { box, rows, field, q, at, from: field.selectionStart - hit[1].length - 1 };
      pick(at);
      box.addEventListener('mousedown', (e) => { e.preventDefault(); const row = e.target.closest('[data-name]'); if (row) take(Number(row.dataset.name)); });
    }
    function pick(at) {
      names.at = (at + names.rows.length) % names.rows.length;
      names.box.querySelectorAll('[data-name]').forEach((row, i) => { row.dataset.selected = i === names.at; row.setAttribute('aria-selected', String(i === names.at)); if (i === names.at) row.scrollIntoView({ block: 'nearest' }); });
    }
    function take(i) {
      const { field, from, rows } = names, to = field.selectionStart, text = '@' + rows[i].name + ' ', page = field.closest('[data-channel]').dataset.channel, place = field.closest('[data-box]').dataset.box;
      shut();
      field.setRangeText(text, from, to, 'end');
      field.dispatchEvent(new Event('input', { bubbles: true }));
      shut();
      const now = document.querySelector(`.channel-page[data-channel="${page}"] [data-box="${place}"] textarea`);
      if (now) { now.focus(); now.setSelectionRange(from + text.length, from + text.length); }
    }
    // The field may be a new one after its first letter
    window.addEventListener('input', () => { const now = document.activeElement; if (now && now.matches('[data-channel] [data-draft]')) lookUp(now); });
    window.addEventListener('focusout', () => setTimeout(() => { if (names && document.activeElement !== names.field) shut(); }));
    window.addEventListener('keydown', (e) => {
      if (!names || e.isComposing) return;
      const run = { ArrowDown: () => pick(names.at + 1), ArrowUp: () => pick(names.at - 1), Enter: () => take(names.at), Tab: () => take(names.at), Escape: shut }[e.key];
      if (run) { e.preventDefault(); e.stopImmediatePropagation(); run(); }
    }, true);

    // ── Settings > Integrations > Apps: admin/Settings/Apps.svelte and Apps/AppModal.svelte ──

    const NAME = 'text-xs text-base-800 dark:text-base-200', NOTE = 'text-[0.6875rem] text-base-500 dark:text-base-400', LINK = 'text-xs text-base-600 hover:text-base-900 dark:text-base-400 dark:hover:text-base-0 hover:underline';
    const INPUT = 'h-7 w-full rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs text-base-700 outline-hidden transition-colors placeholder:text-base-300 focus:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700 dark:focus:border-blue-500';
    const block = () => html`<div class="mb-1 flex items-center justify-between"><div class="${NAME}" data-tip="Connect external apps to Open WebUI.">Connected apps <span class="whitespace-nowrap text-[0.625rem] font-normal uppercase leading-none text-base-400 dark:text-base-600">Experimental</span></div><button type="button" class="flex size-6 shrink-0 items-center justify-center rounded-lg text-base-400 transition-colors hover:bg-base-1000/5 hover:text-base-900 dark:text-base-600 dark:hover:bg-base-0/5 dark:hover:text-base-0" aria-label="Add app" title="Add app" data-app-do="add">${icon('p-plus', 'size-3.5')}</button></div>
      <div class="flex flex-col">${st.list.map((a) => html`<div class="group/setting-row flex min-h-8 items-center justify-between gap-3 text-xs"><div class="flex min-w-0 flex-1 items-center gap-2">${icon('app:grid', 'size-4 shrink-0')}<button type="button" class="min-w-0 truncate text-start cursor-pointer text-base-800 dark:text-base-200" data-app-do="edit:${a.id}">${a.name} <span class="text-base-500 dark:text-base-400">${a.id}</span></button></div>${a.on && html`<span class="text-base-500 dark:text-base-400">${a.status}</span>`}<div class="flex shrink-0 items-center gap-1"><button type="button" class="flex size-6 items-center justify-center rounded-lg text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="Configure ${a.name}" data-tip="Configure" data-app-do="edit:${a.id}">${icon('settings', 'size-3.5')}</button>${T.toggle(a.on, 'Enable ' + a.name, html`data-app-do="flip:${a.id}"`)}</div></div>`)}
      ${!st.list.length && html`<p class="${NOTE}">No apps connected.</p>`}</div>`;
    function changed() {
      document.querySelectorAll('[data-apps-block]').forEach((box) => T.fill(box, block()));
      Object.keys(C.all()).forEach((name) => { if (document.querySelector(`.channel-page[data-channel="${name}"]`)) C.redraw(name); });
      T.save();
    }
    const field = (key, label, value, more = '', note = '') => html`<div class="mt-3 min-w-0 flex-1"><label for="app-${key}" class="mb-1 block ${NAME}">${label}</label><input id="app-${key}" type="text" autocomplete="off" class="${INPUT}" value="${value}" data-app-field="${key}" ${T.raw(more)}>${note && html`<p class="mt-1 ${NOTE}">${note}</p>`}</div>`;
    const NO_KEY = 'placeholder="••••••••" readonly', KEY_NOTE = 'Nothing is sent from this preview, so it takes no key.';
    function form(d) {
      const head = (title) => html`<div class="flex justify-between dark:text-base-100 px-4 pt-3 pb-2"><h1 class="text-sm font-medium self-center">${title}</h1><button type="button" aria-label="Close app settings" class="self-center" data-app-act="close">${icon('p-close', 'size-4')}</button></div>`;
      const main = (label, act) => html`<button type="button" class="${C.BUTTON}" data-app-act="${act}">${label}</button>`;
      if (d.page === 'scopes') return html`${head('Scopes')}<div class="px-4 pb-4 text-sm dark:text-base-200"><p class="mb-3 text-xs text-base-500 dark:text-base-400">${d.id ? `Scopes requested by ${d.name}` : 'Review the scopes this app is requesting before adding it.'}</p><div class="flex flex-col gap-3" role="region" aria-label="App scopes">${d.wants.map((scope) => html`<div class="flex items-center justify-between gap-3"><div class="min-w-0 break-words ${NAME}">${SCOPES[scope]}<div class="mt-0.5 break-all font-mono ${NOTE}">${scope}</div></div>${T.toggle(d.scopes.includes(scope), SCOPES[scope], html`data-app-act="scope:${scope}"`)}</div>`)}</div><div class="mt-5 flex justify-end">${main('Continue', 'form')}</div></div>`;
      const first = d.page === 'url';
      return html`${head(d.id ? 'Configure app' : 'Add app')}<div class="px-4 pb-4 text-sm dark:text-base-200">
        ${first ? html`${field('url', 'App URL', d.url, 'placeholder="https://app.example.com/events"', 'Manifest discovery is recommended. You can also enter app details manually.')}${field('key', 'API Key', '', NO_KEY, KEY_NOTE)}`
          : html`<div class="flex gap-3">${field('name', 'Name', d.name, 'maxlength="100"')}${field('handle', 'App handle', d.handle, d.id ? 'disabled' : 'maxlength="40"')}</div>
          <div class="mt-5 text-xs font-medium text-base-900 dark:text-base-100">Connection</div><p class="mt-2 min-w-0 break-all text-xs text-base-600 dark:text-base-400">${d.url}</p>${field('key', 'API Key', '', NO_KEY, d.id ? 'Leave empty to keep the current API key.' : KEY_NOTE)}
          <div class="mt-5 flex items-center justify-between ${NAME}"><span>Scopes</span><div class="flex items-center gap-3 text-xs"><span class="text-base-500 dark:text-base-400">${d.scopes.length} selected</span><button type="button" class="${LINK}" data-app-act="scopes">${d.id ? 'Edit' : 'Review'}</button></div></div>${d.id && html`<div class="mt-5 flex">${T.accessButton()}</div>`}`}
        ${d.error && html`<p role="alert" class="mt-3 text-xs text-red-600 dark:text-red-400">${d.error}</p>`}
        <div class="mt-5 flex items-center justify-between gap-2"><div>${d.id ? html`<button type="button" class="px-1 py-1.5 text-xs text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 hover:underline transition" data-app-act="uninstall">Uninstall</button>` : html`<button type="button" class="text-xs text-base-500 hover:text-base-900 dark:hover:text-base-0" data-app-act="${first ? 'manual' : 'back'}">${first ? 'Enter details manually' : 'Back'}</button>`}</div>${main(first ? 'Continue' : d.id && find(d.id).on ? 'Save' : 'Connect', first ? 'discover' : 'save')}</div></div>`;
    }
    function openApp(d) {
      st.draft = d;
      const box = T.modal(html`<div class="m-auto max-w-full w-[30rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850" data-app-form>${form(d)}</div>`, '', () => { if (st.draft === d) { st.draft = null; T.save(); } });
      const again = (more) => { Object.assign(d, { error: '' }, more); T.fill(box.querySelector('[data-app-form]'), form(d)); T.save(); };
      box.setAttribute('aria-label', d.id ? 'Configure app' : 'Add app');
      T.on(box, 'input', '[data-app-field]', (f) => { d[f.dataset.appField] = f.value; T.save(); });
      T.on(box, 'click', '[data-do="access"]', () => { st.draft = null; T.openAccess('apps', d.id, { back: d }); });
      const isUrl = () => { try { return /^https?:$/.test(new URL(d.url.trim()).protocol); } catch { return false; } };
      const DO = {
        close: () => T.closeModal(), form: () => again({ page: '' }), scopes: () => again({ page: 'scopes' }), back: () => again({ page: 'url' }),
        scope(scope, b) { if (T.flip(b)) d.scopes.push(scope); else d.scopes.splice(d.scopes.indexOf(scope), 1); T.save(); },
        discover: () => again({ error: isUrl() ? 'This preview reaches no other server, so it can’t ask the app who it is. Enter the details manually.' : 'Enter a valid URL' }),
        manual: () => again(isUrl() ? { page: '' } : { error: 'Enter a valid URL' }),
        save() {
          const name = d.name.trim(), handle = d.handle.trim();
          if (!name) return again({ error: 'Name is required' });
          if (!d.id && (!/^[a-z][a-z0-9-]{0,39}$/.test(handle) || find(handle))) return again({ error: find(handle) ? 'An app with this handle is already there.' : 'A handle has small letters, digits and hyphens, and starts with a letter.' });
          if (d.id) {
            const a = find(d.id);
            if (a.name !== name) st.gone.push(a.name);
            Object.assign(a, { name, scopes: [...d.scopes], on: true });
          } else st.list.push(app(name, handle, [...d.scopes], { wants: d.wants, url: d.url.trim(), status: 'Disconnected' }));
          T.closeModal();
          T.toast(d.id ? 'App settings updated' : 'App added');
          changed();
        },
        uninstall: () => T.confirm('Uninstall app', 'Credentials and channel memberships will be removed. Existing messages will remain.', () => {
          st.gone.push(find(d.id).name);
          st.list = st.list.filter((a) => a.id !== d.id);
          Object.values(C.all()).forEach((c) => { c.apps = (c.apps || []).filter((id) => id !== d.id); });
          changed();
        }, () => openApp(d), 'Uninstall'),
      };
      T.on(box, 'click', '[data-app-act]', (b) => { const [act, ...rest] = b.dataset.appAct.split(':'); DO[act](rest.join(':'), b); });
    }
    const edit = (id) => { const a = find(id); openApp({ id, page: '', name: a.name, handle: a.id, url: a.url, wants: a.wants, scopes: [...a.scopes] }); };
    T.sharing.apps = { find, title: (a) => 'Access: ' + a.name, back: (d) => openApp(d) };
    T.on(document.body, 'click', '[data-app-do]', (b) => {
      const [act, id] = b.dataset.appDo.split(':');
      if (act === 'add') openApp({ id: '', page: 'url', url: '', name: '', handle: '', wants: ALL, scopes: ['channels:mentions:read', 'channels:messages:write'] });
      if (act === 'edit') edit(id);
      // One that is off is looked at before it comes back, as there
      if (act === 'flip') { if (find(id).on) { find(id).on = false; changed(); } else edit(id); }
    });
    C.sidebar();
    Object.keys(C.all()).forEach((name) => { if (document.querySelector(`.channel-page[data-channel="${name}"]`)) C.redraw(name); });
    if (st.draft) setTimeout(openApp, 0, st.draft);
  },
});
