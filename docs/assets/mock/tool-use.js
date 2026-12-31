// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What a reply does before its text, once the message box has tools, skills, a machine, web search,
 * images or the code interpreter on: Preview Model calls them, as far as the question is about them.
 *
 * T.toolUse.plan(question, opts) gives preview.js the calls and the text after them, or null. What a
 * tool answers is worked out here from the theme and the mock's own things, the way the tools of
 * contents/tools/ do it. Nothing else runs.
 * T.toolUse.mode() is who decides (Tool Permissions in the + menu): full, ask or auto, which asks
 * before what changes something elsewhere.
 *
 * And beside it: a look at a chat while the mouse rests on it (Sidebar/ChatHoverPreview.svelte), the
 * formatting toolbar (RichTextInput/FormattingButtons.svelte), and completions while one types.
 */
window.TDPMock.add({
  name: 'tool-use',
  css: `
.chat-glance { position: fixed; z-index: 9999; display: flex; width: 20rem; max-height: 17.5rem; flex-direction: column; }
.format-bar { position: fixed; z-index: 9999; }
.ProseMirror p.is-completed::after { color: var(--color-base-500); content: attr(data-completion); pointer-events: none; }
.dark .ProseMirror p.is-completed::after { color: var(--color-base-700); }
#chat-input :is(h1, h2, h3), .side-box .ProseMirror :is(h1, h2, h3) { font-weight: 600; }
#chat-input ul { list-style: disc; padding-inline-start: 1.25rem; } #chat-input ol { list-style: decimal; padding-inline-start: 1.25rem; }
`,
  run(T) {
    const { html, raw } = T, draw = window.__tdpDraw, chat = window.__tdpChat, esc = T.esc;
    const box = () => T.store('composer'), feature = (label) => T.setting('a:Features', label);

    // ── Who decides whether a tool runs (utils/toolPermissions.ts) ──

    const MODES = {
      full: ['Full access', 'Run tools without asking for approval.'],
      ask: ['Ask for approval', 'Stop before each tool call until you allow or deny it.'],
      auto: ['Auto', 'Run low-risk tools automatically. Ask before risky or unclear actions.'],
    };
    const isOn = () => !!feature('Tool Permissions Experimental'), auto = () => !!feature('Auto permissions');
    const mode = () => (!isOn() ? 'full' : !box().approve ? (auto() ? 'auto' : 'full') : box().approve === 'auto' && !auto() ? 'ask' : box().approve);

    // ── The colors people see now ──

    const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    function hexOf(color) {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
      return '#' + [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
    }
    const theme = () => getComputedStyle(document.documentElement), step = (n) => hexOf(theme().getPropertyValue('--color-base-' + n).trim() || '#888');
    const isDark = () => document.documentElement.classList.contains('dark');
    const own = (name) => Number(theme().getPropertyValue(name)) || 0;
    const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const long = (hex) => (hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex).toLowerCase();
    const week = (date) => { const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };

    // ── The tools: [name in the workspace or in Integrations, what the question has to be about, the call] ──
    // A call: { name, args, output, labels: [while it runs, after], say: what the reply makes of it, risky, effect }

    const code = (text) => `<code>${esc(text)}</code>`;
    const TOOLS = [
      ['Contrast Meter', /contrast|read(able|ab|s\b)|legib|wcag|accent|teal|colou?r|#[0-9a-f]{3,6}\b/i, (q) => {
        const given = (q.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) || []).map(long);
        const text = given[0] || step(isDark() ? 200 : 700), background = given[1] || step(isDark() ? 900 : 0), is = ratio(text, background), shown = (Math.floor(is * 100) / 100).toFixed(2);
        const passes = (least) => (is >= least ? 'passes' : 'fails');
        return {
          name: 'contrast', args: { text, background }, output: `${shown} to 1. normal text: ${passes(4.5)}, large text: ${passes(3)}, strict, AAA: ${passes(7)}`, labels: [`Measuring ${text} on ${background}`, `Measured ${text} on ${background}`],
          say: `<p>${given.length ? '' : 'You named no color, so I took the text of this chat. '}${code(text)} on ${code(background)} has a contrast of <b>${shown}</b> to 1. ${is >= 7 ? 'That passes even the strict level, AAA.' : is >= 4.5 ? 'That is enough for normal text.' : is >= 3 ? 'That is enough for large text and too little for normal text, which needs 4.5.' : 'That is too little for any text. Normal text needs 4.5.'}</p>`,
        };
      }],
      ['Palette Export', /palette|gr[ae]ys?|css|variables?|export|hue|chroma/i, () => {
        const args = { hue: own('--tdp-hue'), chroma: Math.round(own('--tdp-chroma') * 1000) || 0 };
        const lines = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950, 1000].map((n) => `  --app-base-${n}: ${step(n)};`).join('\n');
        return { name: 'export', args, output: `:root {\n${lines}\n}`, labels: ['Writing the palette', 'Wrote the palette'], say: `<p>These are the grays you see now, in ${isDark() ? 'Dark' : 'Light'}:</p>${draw.code('css', `:root {\n${lines}\n}`)}` };
      }],
      ['Theme File', /theme|json|file/i, (q) => {
        const name = (/(?:called|named)\s+["“]?([\w ]{2,30})/i.exec(q) || [])[1]?.trim() || 'My theme', args = { name, hue: own('--tdp-hue'), chroma: Math.min(150, Math.round(own('--tdp-chroma') * 1000)) };
        const part = { h: args.hue, accent: '' }, file = JSON.stringify({ name, description: '', version: '1.0.0', dark: { ...part, c: args.chroma, l: 16 }, light: { ...part, c: Math.round(args.chroma * 0.6), l: 20 } }, null, 2);
        return { name: 'make_theme', args, output: file, labels: [`Writing ${name}`, `Wrote ${name}`], say: `<p>Here is <b>${esc(name)}</b>, with the hue you have now. Save it as a <code>.json</code> file and drop it on the designer:</p>${draw.code('json', file)}` };
      }],
      ['Team Calendar', /away|week|holiday|vacation|who|team|when|meet/i, (q) => {
        const n = Math.min(53, Number((/week\s+(\d{1,2})/i.exec(q) || [])[1]) || week(new Date())), who = { 32: ['Mia Chen'], 33: ['Mia Chen', 'Jonas Weber'], 52: ['everyone'] }[n], output = who ? `Away in week ${n}: ${who.join(', ')}.` : `Everybody is here in week ${n}.`;
        return { name: 'who_is_away', args: { week: n }, output, labels: ['Looking up who is away', `Looked up week ${n}`], say: `<p>${output}${who ? ' I would wait with anything that needs all of us.' : ' A good week for something new.'}</p>` };
      }],
      ['Issue Tracker', /\b(create|open|file|add|write|report)\b.*\b(issue|bug|ticket)/i, (q) => {
        const title = q.replace(/^.*?\b(issue|bug|ticket)\b(\s+(about|for|that|saying|:))?\s*/i, '').replace(/[.?!]+$/, '').trim() || 'Small text is hard to read in Light';
        return { name: 'create_issue', args: { title: title.charAt(0).toUpperCase() + title.slice(1), labels: 'theme' }, output: { id: 128, state: 'open' }, labels: ['Opening an issue', 'Opened issue 128'], risky: true, say: '<p>It is open now, as issue <b>128</b>. In this preview the tracker is made up, so nobody gets a mail.</p>', no: '<p>All right, no issue. I can write the text for you to file yourself, if you like.</p>' };
      }],
      ['Issue Tracker', /issue|bug|ticket|tracker/i, () => ({ name: 'list_issues', args: { state: 'open' }, output: [{ id: 121, title: 'Preview jumps on slow phones' }, { id: 118, title: 'Search forgets the filter' }], labels: ['Listing open issues', 'Listed open issues'], say: '<p>Two are open:</p><ul><li><b>121</b>: Preview jumps on slow phones</li><li><b>118</b>: Search forgets the filter</li></ul>' })],
      ['Color Names', /name|colou?r|#[0-9a-f]{3,6}\b/i, (q) => {
        const hex = long((/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/i.exec(q) || [step(500)])[0]), [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), top = Math.max(r, g, b), low = Math.min(r, g, b), d = top - low;
        const hue = !d ? 0 : ((top === r ? (g - b) / d : top === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360, tone = (top + low) / 510;
        const kind = d < 26 ? 'gray' : [[15, 'red'], [45, 'orange'], [70, 'yellow'], [160, 'green'], [195, 'teal'], [255, 'blue'], [290, 'purple'], [345, 'pink'], [361, 'red']].find(([to]) => hue < to)[1], name = `${tone < 0.3 ? 'dark ' : tone > 0.72 ? 'light ' : ''}${kind}`;
        return { name: 'name_color', args: { color: hex }, output: { color: hex, name }, labels: [`Naming ${hex}`, `Named ${hex}`], say: `<p>${code(hex)} is a <b>${name}</b>.</p>` };
      }],
      ['Design Files', /design|draw|logo|icon|file|mock|sketch/i, () => ({ name: 'find_files', args: { query: 'theme' }, output: ['Home, second draft', 'Icons, 24 px', 'Settings on a phone'], labels: ['Searching the design files', 'Searched the design files'], say: '<p>Three drawings fit: <b>Home, second draft</b>, <b>Icons, 24 px</b> and <b>Settings on a phone</b>. The first one is the newest.</p>' })],
    ];

    // Memories are kept for real, in the mock's Settings > Personalization
    const memories = () => T.store('search').lists.memories, canRemember = () => T.has('Memories') && !!T.setting('p:Personalization', 'Memory Experimental');
    const REMEMBER = /^\s*(?:please\s+|can you\s+|could you\s+)?(?:remember|note|keep in mind)\b(?:\s+that|:)?\s+(.{3,300})$/is, KNOWN = /what (?:do|did) you (?:know|remember|have (?:saved|noted)) about (?:me|us)|what have you remembered/i;
    function remembered(q) {
      if (!canRemember()) return null;
      const [, said] = REMEMBER.exec(q) || [];
      if (said) {
        const content = said.trim().replace(/[.!]+$/, ''), text = content.charAt(0).toUpperCase() + content.slice(1);
        return { name: 'update_memory', args: { operations: JSON.stringify([{ action: 'add', content: text, type: 'user' }]) }, output: { success: true }, builtin: ['Updating memories', 'Updated memories'], effect: { memory: text }, say: '<p>I will remember that. You find it in <b>Settings</b>, under <b>Personalization</b>, where you can change it or take it out.</p>', no: '<p>Then I forget it again.</p>' };
      }
      if (!KNOWN.test(q)) return null;
      const all = memories().map((it) => it.v.Memory), some = all.slice(0, 5);
      return { name: 'list_memories', args: {}, output: all.map((content) => ({ content })), builtin: ['Listing memories', 'Listed memories'], say: all.length ? `<p>${all.length === 1 ? 'One thing' : `${all.length} things`}. The newest:</p><ul>${some.map((text) => `<li>${esc(text)}</li>`).join('')}</ul>${all.length > 5 ? '<p>All of them are in <b>Settings</b>, under <b>Personalization</b>.</p>' : ''}` : '<p>Nothing yet. Say “Remember that …” and I will.</p>' };
    }
    const effect = (what) => {
      if (what?.memory) { memories().unshift({ v: { Memory: what.memory }, at: Date.now() }); window.dispatchEvent(new Event('tdp:memories')); }
      T.save();
    };

    // The files of the machine beside the +
    function onMachine(q) {
      const name = T.machineNow && T.machineNow.get(), all = name && T.machines.running(name) && T.machines.disk(name);
      if (!all) return null;
      const paths = Object.keys(all), file = paths.find((p) => !p.endsWith('/') && all[p].text !== undefined && q.toLowerCase().includes(p.split('/').pop().toLowerCase()));
      if (file) return { name: 'read_file', args: { path: '/home/user/' + file }, output: all[file].text.slice(0, 1200), builtin: [`Reading ${file}`, `Read ${file}`], say: `<p>${code(file)} on <b>${esc(name)}</b> has ${all[file].text.split('\n').length} lines. It starts like this:</p>${draw.code(/\.py$/.test(file) ? 'python' : /\.json$/.test(file) ? 'json' : 'text', all[file].text.split('\n').slice(0, 8).join('\n'))}` };
      if (!/files?|folders?|director|machine|disk|what('s| is) (on|in)/i.test(q)) return null;
      const top = paths.filter((p) => !p.replace(/\/$/, '').includes('/') && !p.startsWith('.')).sort();
      return { name: 'list_files', args: { directory: '/home/user' }, output: top.join('\n'), builtin: ['Listing /home/user', 'Listed /home/user'], say: `<p>On <b>${esc(name)}</b> I see:</p><ul>${top.map((p) => `<li>${code(p)}</li>`).join('')}</ul><p>Name a file and I read it.</p>` };
    }
    // A skill that is on is read when it is needed. One that stands in the message ($) goes along anyway, and so do
    // all without "Load selected skills on demand"
    function skills(q) {
      if (!feature('Load selected skills on demand')) return [];
      return (T.store('workspace').items.skills || []).filter((it) => it.on && box().on[it.name] && !q.includes('$' + it.name)).slice(0, 3)
        .map((it) => ({ name: 'view_skill', args: { id: it.id }, output: it.text.slice(0, 600) + (it.text.length > 600 ? '\n…' : ''), builtin: ['Reading skill', 'Read skill'], quiet: true }));
    }

    // ── The plan for one reply ──

    const IMAGES = [['harbor', 'A harbor at dusk', /./]];
    const labelled = (call) => call.builtin || (feature('Tool Call Labels') ? call.labels : null);
    const toHtml = (call, state, next) => draw.toolCall(call.name, call.args, call.output, state, labelled(call), next);
    const slim = ({ name, args, output, builtin, labels, effect: does }) => ({ name, args, output, builtin, labels, effect: does });
    function plan(q, opts = {}) {
      if (!q || opts.plain) return null;
      let calls = [];
      const linked = [...(T.store('workspace').items.tools || []), ...((T.stored('search').lists || {}).connectors || []).map((it) => ({ on: it.on, name: it.v.Name }))].filter((it) => it.on && box().on[it.name]).map((it) => it.name);
      const memory = remembered(q), machine = !memory && onMachine(q);
      for (const [name, about, make] of memory ? [] : TOOLS) if (calls.length < 2 && linked.includes(name) && about.test(q) && !calls.some((call) => call.of === name)) calls.push({ ...make(q), of: name });
      calls = [...skills(q), ...(memory ? [memory] : []), ...(machine ? [machine] : []), ...calls];
      let before = '', lead = '', after = '';
      if (box().on.web && !memory) { before = draw.searched(esc(q.slice(0, 60))); after = draw.sourceList(); lead += `<p>Three pages helped me here. They all say to pick the color of the page first, and the text on it after that ${draw.cite(1, 3)}</p>`; }
      if (box().on.image && /image|picture|draw|paint|photo|wallpaper|logo|scene/i.test(q)) calls.push({ name: 'generate_image', args: { prompt: q.slice(0, 120) }, output: { status: 'success' }, builtin: ['Generating image', 'Generated image'], say: `<p>${draw.picture(...IMAGES[0])}</p><p>A harbor, whatever you asked for: this preview has no image model, and shows a picture it was given.</p>` });
      if (box().on.code && /calculat|comput|how (much|many)|number|lightness|steps?|run|python|code/i.test(q)) lead += `<p>I let the code interpreter work that out:</p>${draw.code('python', 'for lightness in (0.2, 0.5, 0.8):\n    print(lightness, round(lightness ** 3, 3))', '0.2 0.008\n0.5 0.125\n0.8 0.512')}<p>So an OKLCH lightness of 0.5 gives only an eighth of the light of white. That is why equal steps look equal.</p>`;
      if (!calls.length && !before && !lead) return null;
      // One program for all of them, or a search for the tools first, as Settings > Features has it
      if (feature('Programmatic Tool Calling Experimental') && calls.filter((call) => !call.quiet).length > 1) {
        const many = calls.filter((call) => !call.quiet);
        calls = [...calls.filter((call) => call.quiet), { name: 'run_program', args: { code: many.map((call) => `${call.name}(${Object.entries(call.args).map(([key, value]) => `${key}=${JSON.stringify(value)}`).join(', ')})`).join('\n') }, output: many.map((call) => (typeof call.output === 'string' ? call.output : JSON.stringify(call.output))).join('\n'), builtin: ['Running program', 'Ran program'], risky: many.some((call) => call.risky), say: many.map((call) => call.say).join(''), no: '<p>Then I leave all of it.</p>' }];
      }
      if (feature('Tool Search Experimental') && calls.some((call) => !call.quiet && !call.builtin)) calls.unshift({ name: 'search_tools', args: { query: q.slice(0, 60) }, output: calls.filter((call) => !call.quiet && !call.builtin).map((call) => call.name), quiet: true, builtin: ['Searching tools', 'Searched tools'] });
      const now = mode(), asks = (call) => now === 'ask' || (now === 'auto' && !!call.risky);
      const say = lead + calls.map((call) => call.say || '').join(''), at = calls.findIndex(asks), waits = at >= 0;
      const first = waits ? calls.slice(0, at) : calls;
      // What waits knows the rest of the way, since the frame may be built anew before somebody decides
      const pending = waits && toHtml(calls[at], 'pending', { ...slim(calls[at]), rest: calls.slice(at + 1).map((call) => ({ ...slim(call), ask: asks(call) })), yes: say, no: calls[at].no || '<p>All right, I leave it as it is.</p>' });
      return {
        before: (done) => before + first.map((call, i) => (i < done ? toHtml(call) : i === done ? toHtml(call, 'running') : '')).join('') + (done > first.length && pending || ''),
        steps: first.length, waits, after,
        // Only what a skill or a search adds goes along with the usual answer
        body: say, whole: calls.some((call) => call.say),
        run() { first.forEach((call) => call.effect && effect(call.effect)); },
      };
    }
    // The one that waited, from the data on it: what it is replaced by, and what comes after it
    T.toolUse = { MODES, isOn, auto, mode, plan, effect, html: toHtml, set(to) { box().approve = to; T.save(); } };

    // ── A look at a chat while the mouse rests on it ──

    let glance = null, soon = 0;
    const unglance = () => { clearTimeout(soon); if (glance) glance.remove(); glance = null; };
    function look(row) {
      const key = row.dataset.chat, source = (window.__tdpChats[key] || {}).html;
      if (!source || !row.isConnected || document.querySelector('.tdp-menu:not([hidden]), .modal') || document.body.classList.contains('sidebar-open')) return;
      const title = (row.querySelector('.label') || row).textContent.trim(), turns = T.el(raw(`<div>${source}</div>`)).querySelectorAll('.message-listitem').length;
      glance = T.el(html`<div class="owui"><div role="dialog" aria-label="${title}" class="chat-glance overflow-hidden rounded-2xl bg-base-0 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.55)] ring-1 ring-base-1000/5 dark:bg-base-850 dark:text-base-0 dark:ring-base-0/10"><div class="flex items-center gap-2 border-b border-base-50/60 px-3 py-2 dark:border-base-800/25"><div class="min-w-0 flex-1 truncate text-[0.8125rem] font-normal leading-5 text-base-900 dark:text-base-100">${title}</div><div class="shrink-0 text-xs text-base-500 dark:text-base-400">${turns} turns</div></div>${T.chatPreview(key)}</div></div>`);
      document.body.append(glance);
      const shape = glance.firstElementChild, at = row.getBoundingClientRect(), side = document.querySelector('.side-scroll').getBoundingClientRect(), size = shape.getBoundingClientRect();
      shape.style.left = Math.min(innerWidth - size.width - 12, side.right + 12) + 'px';
      shape.style.top = Math.max(12, Math.min(innerHeight - size.height - 12, at.top + at.height / 2 - size.height / 2)) + 'px';
      shape.addEventListener('mouseenter', () => clearTimeout(soon));
      shape.addEventListener('mouseleave', unglance);
      const view = shape.querySelector('.chat-preview');
      view.scrollTop = view.scrollHeight;
    }
    T.on(document, 'mouseover', '.side-scroll .side-item[data-chat]:not([data-chat="new"])', (row, e) => {
      if (row.contains(e.relatedTarget) || !matchMedia('(hover: hover)').matches || !T.pref('Chat/Chat Hover Previews', true)) return;
      unglance();
      soon = setTimeout(() => look(row), 700);
    });
    T.on(document, 'mouseout', '.side-scroll .side-item[data-chat]', (row, e) => { if (!row.contains(e.relatedTarget)) { clearTimeout(soon); soon = setTimeout(unglance, 200); } });
    ['mousedown', 'keydown', 'dragstart'].forEach((type) => document.addEventListener(type, (e) => { if (!glance || !glance.contains(e.target)) unglance(); }, true));
    document.addEventListener('scroll', (e) => { if (!glance || !glance.contains(e.target)) unglance(); }, true);

    // ── Formatting: buttons over what is selected in a message box ──

    const FORMAT = [['Heading', '', ''], ['Bullet List', 'n-bullets', 'insertUnorderedList'], ['Ordered List', 'n-numbers', 'insertOrderedList'], ['Bold', 'n-bold', 'bold'], ['Italic', 'n-italic', 'italic'], ['Underline', 'n-underline', 'underline'], ['Strikethrough', 'n-strike', 'strikeThrough'], ['Code', 'n-code', '']];
    const HEADS = [['p', 'Text', 'T'], ['h1', 'Heading 1', 'n-h1'], ['h2', 'Heading 2', 'n-h2'], ['h3', 'Heading 3', 'n-h3']];
    let bar = null, heads = false;
    const field = () => { const at = getSelection().anchorNode, el = at && (at.nodeType === 1 ? at : at.parentElement); return el && el.closest('[data-composer-id] .ProseMirror'); };
    const blockOf = () => { const at = getSelection().anchorNode, el = at && (at.nodeType === 1 ? at : at.parentElement); return el && el.closest('h1, h2, h3, p'); };
    const inCode = () => { const at = getSelection().anchorNode; return !!at && !!(at.nodeType === 1 ? at : at.parentElement).closest('code'); };
    const rich = () => !!T.pref('Input/Rich Text Input for Chat', true), wants = () => rich() && !!T.pref('Input/Show Formatting Toolbar', true);
    const ICON = 'hover:bg-base-50 dark:hover:bg-base-700 rounded-lg p-1.5 transition-all', ON = 'bg-base-50 dark:bg-base-700';
    function closeFormat() { if (bar) bar.remove(); bar = null; heads = false; }
    function format() {
      const selection = getSelection(), edit = field();
      if (!edit || !selection.rangeCount || selection.isCollapsed || !wants() || document.activeElement !== edit) { closeFormat(); return; }
      if (!bar) {
        bar = T.el(html`<div class="owui"><div class="format-bar" role="toolbar" aria-label="Formatting"></div></div>`);
        document.body.append(bar);
        bar.addEventListener('mousedown', (e) => e.preventDefault());
        T.on(bar, 'click', '[data-format]', (hit) => {
          const what = hit.dataset.format, [, , command] = FORMAT.find(([label]) => label === what) || [];
          if (what === 'Heading') { heads = !heads; format(); return; }
          if (HEADS.some(([tag]) => tag === what)) { heads = false; document.execCommand('formatBlock', false, what); } else if (command) document.execCommand(command);
          else if (inCode()) document.execCommand('removeFormat');
          else document.execCommand('insertHTML', false, `<code>${esc(getSelection().toString())}</code>`);
          (field() || edit).dispatchEvent(new Event('input', { bubbles: true }));
          format();
        });
      }
      const at = blockOf(), tag = at ? at.tagName.toLowerCase() : 'p', head = HEADS.find(([name]) => name === tag) || HEADS[0], is = (command) => command && document.queryCommandState(command);
      const letter = html`<span class="flex size-4 items-center justify-center text-sm font-medium leading-none">T</span>`, signOf = ([, , sign]) => (sign === 'T' ? letter : T.icon(sign, 'size-4'));
      T.fill(bar.firstElementChild, html`<div class="flex gap-0.5 p-0.5 rounded-xl shadow-lg bg-base-0 text-base-800 dark:text-base-0 dark:bg-base-850 min-w-fit border border-base-100 dark:border-base-800">${FORMAT.map(([label, sign, command]) => (label === 'Heading'
        ? html`<div class="relative flex"><button type="button" data-format="Heading" aria-label="Heading" aria-haspopup="menu" aria-expanded="${String(heads)}" class="flex items-center gap-0.5 ${ICON} ${tag !== 'p' || heads ? ON : ''}">${signOf(head)}${T.icon('down', 'size-3')}</button>${heads && html`<div role="menu" class="absolute start-0 top-full mt-1 z-10 flex min-w-36 flex-col gap-0.5 p-1 rounded-xl shadow-lg bg-base-0 text-base-800 dark:text-base-0 dark:bg-base-850 border border-base-100 dark:border-base-800">${HEADS.map((one) => html`<button type="button" role="menuitemradio" aria-checked="${String(one[0] === tag)}" data-format="${one[0]}" class="flex items-center gap-2 px-2 py-1 rounded-lg text-sm hover:bg-base-50 dark:hover:bg-base-700 transition-all ${one[0] === tag ? ON : ''}">${signOf(one)}${one[1]}</button>`)}</div>`}</div>`
        : html`<button type="button" data-format="${label}" aria-label="${label}" data-tip="${label}" aria-pressed="${String(command ? !!is(command) : inCode())}" class="${ICON} ${(command ? is(command) : inCode()) ? ON : ''}">${T.icon(sign, 'size-4')}</button>`))}</div>`);
      const range = selection.getRangeAt(0).getBoundingClientRect(), shape = bar.firstElementChild, size = shape.getBoundingClientRect();
      shape.style.left = Math.max(8, Math.min(innerWidth - size.width - 8, range.left + range.width / 2 - size.width / 2)) + 'px';
      shape.style.top = Math.max(8, range.top - size.height - 8) + 'px';
    }
    document.addEventListener('selectionchange', () => { if (bar || field()) format(); });
    document.addEventListener('keydown', (e) => { if (bar && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFormat(); } }, true);

    // ── Completions while one types. Tab takes one (extensions/AutoCompletion.js) ──

    const ENDS = ['Can you make the sidebar a little darker than the page?', 'Can you check the contrast of the small text in Light?', 'Can you write a theme file for me?', 'Can you turn this into a checklist?', 'How do I change the accent color?', 'How do I install a theme from the gallery?', 'How do I keep the text easy to read over an animation?', 'How many people wear a personal theme?', 'What is a good hue for a calm theme?', 'What do you know about me?', 'What is new in this version?', 'Which accent color goes well with a warm gray?', 'Which theme did we wear in December?', 'Why does the text look pale in Light?', 'Why OKLCH instead of HSL for the ramp?', 'Write a haiku about dark mode.', 'Write a short announcement for the new theme.', 'Give me three names for a teal theme.', 'Give me a checklist for a new theme.', 'Compare Dark and Light in a table.', 'Show me the CSS for the message box.', 'Remember that I prefer short answers.', 'Please check the contrast of the small text in Light.', 'Is this gray readable on white?', 'Explain chroma in one sentence.', 'Summarize what we decided about the winter theme.'];
    let typing = 0;
    const canComplete = () => rich() && !!T.setting('a:System Model', 'Autocomplete Generation') && !!T.pref('Chat/Prompt Autocompletion', true);
    const drop = () => { clearTimeout(typing); document.querySelectorAll('p.is-completed').forEach((p) => { p.classList.remove('is-completed'); delete p.dataset.completion; if (!p.className) p.removeAttribute('class'); }); };
    T.on(document, 'input', '[data-composer-id] .ProseMirror', (edit) => {
      drop();
      if (!canComplete()) return;
      typing = setTimeout(() => {
        const { anchorNode: at, anchorOffset: to, isCollapsed } = getSelection(), p = edit.lastElementChild;
        if (!isCollapsed || !at || at.nodeType !== 3 || !p || p.tagName !== 'P' || !p.contains(at) || to < at.data.length || p.lastChild !== at || document.getElementById('suggestions-container')) return;
        const text = edit.textContent.replace(/\u00a0/g, ' '), start = text.toLowerCase();
        const found = start.trim().length > 3 && edit.children.length === 1 && [...ENDS, ...[...document.querySelectorAll('.followup')].map((it) => (it.dataset.tip || it.textContent).trim())].find((one) => one.length > text.length && one.toLowerCase().startsWith(start));
        if (found) { p.classList.add('is-completed'); p.dataset.completion = found.slice(text.length); }
      }, 350);
    });
    document.addEventListener('keydown', (e) => {
      const p = e.key === 'Tab' && !e.shiftKey && e.target.closest && e.target.closest('.ProseMirror') && e.target.querySelector('p.is-completed');
      if (!p) return;
      e.preventDefault();
      e.stopPropagation();
      const rest = p.dataset.completion;
      drop();
      document.execCommand('insertText', false, rest);
    }, true);
    document.addEventListener('focusout', drop);
  },
});
