// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What the + in the tab bar opens on a machine, after chat/Tabs.svelte of Open WebUI 0.14.3 and
 * its Tabs/UntitledFile, Browser, Desktop and VoiceNote.svelte, and XTerminal.svelte. The machines
 * and what is on them are those of machines.js, so a file made in one tab is in all others.
 *
 * T.machineTabs.open(what) with 'files', 'file', 'terminal', 'browser', 'desktop' or 'voice'. Without
 * a machine picked for the chat it asks for one first, as Open WebUI does.
 *
 * Nothing runs here and nothing is loaded: the terminal knows a few commands and does them on the
 * mock's files, the browser reaches the servers of the machines alone, and no microphone is asked for.
 */
window.TDPMock.add({
  name: 'machine-tabs',
  icons: Object.fromEntries(Object.entries({
    folder: '<path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/>',
    page: '<path d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75ZM13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25"/>',
    terminal: '<path d="M13 17H20"/><path d="M5 7L10 12L5 17"/>',
    browser: '<path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z"/><path d="M13 2.04932C13 2.04932 16 5.99994 16 11.9999C16 17.9999 13 21.9506 13 21.9506"/><path d="M11 21.9506C11 21.9506 8 17.9999 8 11.9999C8 5.99994 11 2.04932 11 2.04932"/><path d="M2.62964 15.5H21.3704"/><path d="M2.62964 8.5H21.3704"/>',
    monitor: '<path d="M2 17V4.6C2 4.26863 2.26863 4 2.6 4H21.4C21.7314 4 22 4.26863 22 4.6V17"/><path d="M1 17H23"/><path d="M12 17V20"/><path d="M9 20H15"/>',
    voice: '<path d="M12 1C10.3431 1 9 2.34315 9 4V12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12V4C15 2.34315 13.6569 1 12 1Z"/><path d="M5 10V12C5 15.866 8.13401 19 12 19C15.866 19 19 15.866 19 12V10"/><path d="M12 19V23"/><path d="M9 23H15"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21V13H7V21"/><path d="M7 3V8H15"/>',
    text: '<path d="M4 6H20"/><path d="M4 12H20"/><path d="M4 18H13"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
  }).map(([name, body]) => ['mt-' + name, `<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`])),
  css: `
.term { height: 100%; overflow-y: auto; overflow-anchor: none; padding: 4px 8px 12px; cursor: text; color: #171717; font: 13px/1.25 'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, Monaco, 'Courier New', monospace; }
.dark .term { color: #c0c0c0; }
.term pre { margin: 0; font: inherit; white-space: pre-wrap; overflow-wrap: anywhere; }
.term .dir { color: #1d4ed8; } .dark .term .dir { color: #7aa2f7; }
.term .line { display: flex; }
.term .line span { flex: none; white-space: pre; }
.term input { flex: 1; min-width: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.web-page { height: 100%; overflow: auto; padding: 8px 16px; background: #fff; color: #000; font: 16px/1.4 'Times New Roman', Times, serif; }
.web-page h1 { margin: 0.6em 0; font-size: 1.6em; font-weight: 700; } .web-page hr { margin: 0.5em 0; border: 0; border-top: 1px solid #999; }
.web-page ul { margin: 1em 0; padding-left: 2.5em; list-style: disc; } .web-page button { color: #00e; text-decoration: underline; cursor: pointer; }
.web-page pre { margin: 0; font: 13px/1.4 monospace; white-space: pre-wrap; }
.desk { position: relative; display: flex; height: 100%; flex-direction: column; overflow: hidden; color: #fff; background: radial-gradient(ellipse at 20% 100%, color-mix(in oklab, var(--tdp-accent, #7aa2ff) 55%, transparent), transparent 60%), radial-gradient(ellipse at 90% 0%, color-mix(in oklab, var(--tdp-accent-2, #b48cff) 45%, transparent), transparent 55%), #11151f; }
.desk-bar { display: flex; flex: none; align-items: center; justify-content: space-between; height: 28px; padding: 0 12px; background: #000a; font-size: 0.75rem; }
.desk-room { position: relative; flex: 1; min-height: 0; }
.desk-icon { display: flex; width: 76px; margin: 12px 0 0 12px; padding: 8px 4px; flex-direction: column; align-items: center; gap: 6px; border-radius: 8px; font-size: 0.75rem; }
.desk-icon:is(:hover, :focus-visible) { background: #fff2; } .desk-icon svg { width: 32px; height: 32px; }
.desk-window { position: absolute; display: flex; width: min(620px, 92%); height: min(380px, 84%); flex-direction: column; overflow: hidden; border-radius: 10px; box-shadow: 0 0 0 1px #fff2, 0 20px 50px #0009; }
.desk-title { display: flex; flex: none; align-items: center; justify-content: space-between; height: 30px; padding: 0 10px; font-size: 0.75rem; cursor: grab; touch-action: none; user-select: none; }
.machine-files.in-tab { width: 100%; height: 100%; }
.voice-note-panel { z-index: 9998; }
.voice-note-pill:is(:hover, :focus-visible) .voice-note-wave { opacity: 0.35; }
.voice-note-stop { opacity: 0; } .voice-note-pill:is(:hover, :focus-visible) .voice-note-stop { opacity: 1; }
`,
  run(T) {
    const { html } = T, icon = (name, cls) => T.icon('mt-' + name, cls), M = T.machines;
    const st = T.store('machine-tabs', { next: 1, files: {}, terminals: {}, webs: {}, voice: 1 });
    const isDir = (path) => path.endsWith('/'), nameOf = (path) => path.replace(/\/$/, '').split('/').pop(), dirOf = (path) => path.replace(/[^/]+\/?$/, '');
    const center = (content) => html`<div class="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-base-500 dark:text-base-400">${content}</div>`;
    const childrenOf = (all, dir) => Object.keys(all).filter((p) => p !== dir && p.startsWith(dir) && !p.slice(dir.length).replace(/\/$/, '').includes('/')).sort((a, b) => a.localeCompare(b));

    // Its files, once it runs and they are here. A machine that is stopped starts when it is used
    async function wake(name, view) {
      if (!M.all().some((it) => it.name === name)) throw new Error('This machine is gone.');
      if (!M.running(name)) { T.fill(view, center(html`<span role="status">Connecting…</span>`)); await M.wake(name); }
      if (!M.disk(name) && M.isRepo(name)) { T.fill(view, center(html`<span role="status">Reading the repository on GitHub…</span>`)); await M.readRepo().catch(() => { throw new Error('GitHub didn’t answer, so the files aren’t here yet.'); }); }
      const all = M.disk(name);
      if (!all) throw new Error('This preview has no such machine, and connects to none.');
      return all;
    }
    // Draws into a view as soon as the machine is there. A view that was drawn anew meanwhile keeps the newer one
    function ready(view, name, run) {
      const turn = view.turn = (view.turn || 0) + 1;
      T.fill(view, '');
      wake(name, view).then((all) => { if (view.isConnected && view.turn === turn) { T.fill(view, ''); run(all); } }, (e) => {
        if (!view.isConnected || view.turn !== turn) return;
        T.fill(view, center(html`<span role="alert">${e.message}</span><button type="button" class="text-base-700 hover:text-base-1000 dark:text-base-300 dark:hover:text-base-0" data-retry>Retry</button>`));
        view.querySelector('[data-retry]').addEventListener('click', () => ready(view, name, run));
      });
    }

    // ── Which machine (Tabs/MachinePicker.svelte) ──

    function withMachine(run) {
      const now = T.machineNow.get(), names = M.all().map((it) => it.name);
      if (now) return run(now);
      let at = 0, shown = names;
      const box = T.modal(html`<div class="m-auto w-[24rem] max-w-[calc(100vw-1rem)] bg-base-0 dark:bg-base-850 rounded-xl overflow-hidden border border-base-100 dark:border-base-800 text-base-700 dark:text-base-100 font-normal shadow-3xl">
        <div class="flex h-10 items-center gap-2 px-3"><input role="combobox" aria-label="Select a machine" aria-autocomplete="list" aria-expanded="true" aria-controls="terminal-picker-options" autocomplete="off" spellcheck="false" placeholder="Select a machine" class="h-8 min-w-0 flex-1 bg-transparent text-[0.8125rem] font-normal outline-none placeholder:text-base-400 dark:placeholder:text-base-500"><button type="button" aria-label="Close" data-close><span class="inline-flex min-h-[1.125rem] shrink-0 items-center justify-center rounded-full bg-base-100 px-[0.3125rem] py-0.5 text-[0.625rem] font-medium leading-none text-base-500 dark:bg-base-0/6 dark:text-base-500">Esc</span></button></div>
        <div id="terminal-picker-options" role="listbox" aria-label="Machines" class="max-h-[min(20rem,60dvh)] overflow-y-auto px-1 pb-1"></div></div>`);
      box.setAttribute('aria-label', 'Select a machine');
      const list = box.querySelector('[role="listbox"]'), field = box.querySelector('input');
      const draw = () => {
        shown = names.filter((name) => name.toLowerCase().includes(field.value.trim().toLowerCase()));
        at = Math.max(0, Math.min(at, shown.length - 1));
        T.fill(list, shown.length ? html`${shown.map((name, i) => html`<button type="button" role="option" tabindex="-1" id="terminal-picker-option-${i}" aria-selected="${String(i === at)}" data-name="${name}" class="flex h-[1.6875rem] w-full items-center gap-2 rounded-lg px-2 text-start text-[0.8125rem] font-normal transition-colors duration-75 ${i === at ? 'bg-base-100/60 dark:bg-base-800/60' : 'hover:bg-base-50/40 dark:hover:bg-base-800/40'}"><span class="shrink-0 text-base-500 dark:text-base-400">${T.icon(M.all().find((it) => it.name === name).server ? 'box-cloud' : 'box-server', 'size-3.5')}</span><span class="min-w-0 flex-1 truncate">${name}</span></button>`)}` : html`<div role="status" class="px-2 pb-2 pt-1 text-[0.6875rem] text-base-400 dark:text-base-500">No machines found</div>`);
        if (shown.length) field.setAttribute('aria-activedescendant', 'terminal-picker-option-' + at); else field.removeAttribute('aria-activedescendant');
      };
      const pick = (name) => { T.closeModal(); T.machineNow.set(name); run(name); };
      field.addEventListener('input', draw);
      field.addEventListener('keydown', (e) => {
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (by) at += by; else if (e.key !== 'Enter' || !shown[at]) return;
        e.preventDefault();
        if (by) { draw(); list.children[at].scrollIntoView({ block: 'nearest' }); } else pick(shown[at]);
      });
      T.on(list, 'click', '[data-name]', (hit) => pick(hit.dataset.name));
      T.on(box, 'click', '[data-close]', () => T.closeModal());
      draw();
    }

    // ── Files ──

    T.page('files', {
      title: 'Files', icon: 'mt-folder',
      draw(view, params, tab) {
        const { machine: name } = params;
        ready(view, name, (all) => {
          const at = params.at && (params.at in all) ? params.at : '';
          M.files(name, at, {}, {
            place: view,
            // The tab is called what is open in it, and opens there again
            moved(nav) { params.at = nav.file || nav.dir; T.title(params.at ? nameOf(params.at) : 'Files', tab); },
          });
        });
        return params.at ? nameOf(params.at) : 'Files';
      },
      // Another tab may have changed something
      shown(view) { view.querySelector('.machine-files')?.dispatchEvent(new Event('files-shown')); },
    });

    // ── A new file ──

    T.page('file', {
      title: 'Untitled', icon: 'mt-page',
      draw(view, params, tab) {
        const file = st.files[params.id] ||= { text: '', saved: '', path: '' };
        const label = () => (file.path ? nameOf(file.path) : params.label);
        T.fill(view, html`<div class="flex h-full min-h-0 flex-col"><div class="m-0 flex shrink-0 items-center gap-1 px-2 pb-0.75"><span class="min-w-0 flex-1 truncate text-xs text-base-700 dark:text-base-300" data-label></span><span class="shrink-0 text-[0.6875rem] text-base-400" data-size></span><button type="button" class="flex size-5 shrink-0 items-center justify-center rounded text-base-400 dark:text-base-500 hover:text-base-600 dark:hover:text-base-300" aria-label="Save" data-tip="Save" data-save>${icon('save', 'size-2.75')}</button></div><div class="relative flex-1 min-h-0" data-editor></div></div>`);
        const look = () => {
          view.querySelector('[data-label]').textContent = label() + (file.text === file.saved ? '' : ' •');
          view.querySelector('[data-size]').textContent = new TextEncoder().encode(file.text).length + ' B';
        };
        T.code(view.querySelector('[data-editor]'), { text: file.text, kind: 'markdown', label: 'File content', hint: '', onInput(text) { file.text = text; look(); T.save(); } });
        const write = (all, path) => { all[path] = { at: Date.now(), text: file.text }; file.path = path; file.saved = file.text; T.save(); T.title(label(), tab); look(); T.toast('File saved'); };
        const save = () => wake(params.machine, T.el(html`<div></div>`)).then((all) => {
          if (M.isRepo(params.machine)) return T.toast('This machine shows a repository on GitHub, which can only be read', 'error');
          if (file.path && dirOf(file.path) in { '': 1, ...all }) return write(all, file.path);
          saveAs(all, label(), (path) => write(all, path));
        }, (e) => T.toast(e.message, 'error'));
        view.querySelector('[data-save]').addEventListener('click', save);
        view.firstElementChild.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); } });
        look();
        return label();
      },
    });
    // The window that asks for a name and a folder
    function saveAs(all, name, done) {
      let dir = '', hidden = false, over = '';
      const box = T.modal(html`<div class="m-auto w-[24rem] max-w-[calc(100vw-1rem)] rounded-2xl border border-base-0 bg-base-0 text-base-900 shadow-3xl dark:border-base-850 dark:bg-base-900 dark:text-base-100"><div class="flex max-h-[26rem] flex-col p-3 text-sm"><label class="flex items-center gap-2 pb-3">${icon('page', 'size-3.5')}<input aria-label="File name" autocomplete="off" spellcheck="false" class="min-w-0 flex-1 bg-transparent outline-none" value="${name}"></label>
        <div class="flex h-8 items-center gap-2 text-xs text-base-500"><button type="button" class="size-6 shrink-0 disabled:opacity-30" aria-label="Parent directory" data-up>${T.icon('mc-back', 'size-3.5')}</button><span class="min-w-0 flex-1 truncate" data-dir></span><label class="flex items-center gap-1"><input type="checkbox" data-hidden>Hidden</label></div>
        <div class="min-h-24 overflow-y-auto py-1" data-list></div><div class="flex items-center gap-2 pt-2"><span class="min-w-0 flex-1 truncate text-xs text-base-400" data-path></span><button type="button" class="rounded-lg px-2 py-1 text-xs" data-cancel>Cancel</button><button type="button" class="rounded-lg bg-base-100 px-3 py-1 text-xs disabled:opacity-40 dark:bg-base-800" data-write></button></div></div></div>`);
      box.setAttribute('aria-label', 'Save As');
      const at = (css) => box.querySelector(css), field = at('[aria-label="File name"]'), path = () => dir + field.value.trim().replace(/\//g, '');
      const draw = () => {
        T.fill(at('[data-list]'), html`${childrenOf(all, dir).filter((p) => isDir(p) && (hidden || !nameOf(p).startsWith('.'))).map((p) => html`<button type="button" data-into="${p}" class="flex h-7 w-full items-center gap-2 rounded-lg px-2 text-start text-xs hover:bg-base-100/40 dark:hover:bg-base-800/25">${icon('folder', 'size-3.5')}<span class="truncate">${nameOf(p)}</span></button>`)}`);
        at('[data-dir]').textContent = '/home/user/' + dir;
        at('[data-up]').disabled = !dir;
        at('[data-path]').textContent = '/home/user/' + path();
        at('[data-write]').disabled = !field.value.trim() || path() + '/' in all;
        at('[data-write]').textContent = over && over === path() ? 'Replace' : 'Save';
      };
      const write = () => {
        if (at('[data-write]').disabled) return;
        if (path() in all && over !== path()) { over = path(); draw(); return; }
        const to = path();
        T.closeModal();
        done(to);
      };
      field.addEventListener('input', draw);
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); write(); } });
      at('[data-hidden]').addEventListener('change', (e) => { hidden = e.target.checked; draw(); });
      T.on(box, 'click', '[data-into]', (hit) => { dir = hit.dataset.into; draw(); });
      T.on(box, 'click', '[data-up]', () => { dir = dirOf(dir); draw(); });
      T.on(box, 'click', '[data-cancel]', () => T.closeModal());
      T.on(box, 'click', '[data-write]', write);
      draw();
      field.setSelectionRange(0, field.value.lastIndexOf('.') > 0 ? field.value.lastIndexOf('.') : field.value.length);
    }

    // ── The terminal ──

    const HELP = 'cat cd clear date echo exit grep head help history hostname ls mkdir mv pwd rm touch uname whoami';
    function terminal(view, name, all, key, quit) {
      const s = st.terminals[key] ||= { out: [], dir: '', past: [] }, host = M.host(name), fixed = M.isRepo(name);
      if (s.dir && !(s.dir in all)) s.dir = '';
      const box = T.el(html`<div class="term"><div data-out role="log" aria-label="Terminal output"></div><div class="line"><span data-ask></span><input aria-label="Terminal input" autocomplete="off" autocapitalize="off" spellcheck="false"></div></div>`), out = box.querySelector('[data-out]'), field = box.querySelector('input'), ask = box.querySelector('[data-ask]');
      const prompt = () => `user@${host}:~${s.dir && '/' + s.dir.replace(/\/$/, '')}$ `;
      // [text, whether it is the name of a folder] in each piece of a line
      const show = (line) => { out.append(T.el(html`<pre>${line.map(([text, dir]) => (dir ? html`<span class="dir">${text}</span>` : text))}${line.length ? '' : '\u200b'}</pre>`)); };
      const say = (text) => String(text).replace(/\n$/, '').split('\n').forEach((one) => put([[one, false]]));
      function put(line) { s.out.push(line); show(line); if (s.out.length > 500) { s.out.shift(); out.firstChild.remove(); } }
      // '' is the home folder. A folder is found with and without its last /
      function find(word) {
        const parts = word.replace(/^(\/home\/user|~)(?=\/|$)/, () => '\0').startsWith('\0') || word.startsWith('/') ? [] : s.dir.split('/').filter(Boolean);
        if (word.startsWith('/') && !/^\/home\/user(\/|$)/.test(word)) return { path: null, word };
        for (const part of word.replace(/^(\/home\/user|~)(?=\/|$)/, '').split('/')) { if (part === '..') parts.pop(); else if (part && part !== '.') parts.push(part); }
        const path = parts.join('/');
        return { word, path: !path ? '' : path + '/' in all ? path + '/' : path, there: !path || path + '/' in all || path in all };
      }
      const fail = (text) => { throw new Error(text); };
      const file = (command, word) => { const at = find(word); if (!at.there) fail(`${command}: ${word}: No such file or directory`); if (!at.path || isDir(at.path)) fail(`${command}: ${word}: Is a directory`); return at.path; };
      const read = async (command, word) => { const path = file(command, word); if (all[path].seconds || /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|zip|mp4|webm)$/i.test(path)) fail(`${command}: ${word}: binary file`); return M.textOf(all[path]).catch(() => fail(`${command}: ${word}: GitHub didn’t answer`)); };
      const writable = (command) => { if (fixed) fail(`${command}: Read-only file system`); };
      function store(command, word, text, more) {
        writable(command);
        const at = find(word);
        if (at.path === null || at.path === '' || isDir(at.path)) fail(`${command}: ${word}: Is a directory`);
        if (dirOf(at.path) && !(dirOf(at.path) in all)) fail(`${command}: ${word}: No such file or directory`);
        all[at.path] = { at: Date.now(), text: (more && all[at.path] ? all[at.path].text || '' : '') + text };
      }
      const COMMANDS = {
        help: () => say('This terminal is part of the preview. It knows:\n  ' + HELP),
        pwd: () => say('/home/user' + (s.dir && '/' + s.dir.replace(/\/$/, ''))),
        whoami: () => say('user'), hostname: () => say(host), date: () => say(new Date().toString().replace(/ GMT.*/, '')),
        uname: (words, flags) => say(flags.includes('a') ? `Linux ${host} 6.8.0 x86_64 GNU/Linux` : 'Linux'),
        history: () => say(s.past.map((one, i) => String(i + 1).padStart(5) + '  ' + one).join('\n')),
        clear: () => { s.out = []; out.textContent = ''; },
        exit: () => quit(),
        cd([word = '~']) {
          const at = find(word);
          if (at.path === null || !at.there) fail(`bash: cd: ${word}: No such file or directory`);
          if (at.path && !isDir(at.path)) fail(`bash: cd: ${word}: Not a directory`);
          s.dir = at.path;
        },
        ls(words, flags) {
          (words.length ? words : ['.']).forEach((word, i) => {
            const at = find(word);
            if (!at.there) fail(`ls: cannot access '${word}': No such file or directory`);
            const inside = at.path === '' || isDir(at.path), rows = inside ? childrenOf(all, at.path).filter((p) => flags.includes('a') || !nameOf(p).startsWith('.')) : [at.path];
            if (words.length > 1 && inside) say(`${i ? '\n' : ''}${word}:`);
            const when = (p) => new Date(all[p].at || Date.now()).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');
            if (flags.includes('l')) rows.forEach((p) => put([[`${isDir(p) ? 'drwxr-xr-x' : '-rw-r--r--'} user user ${String(isDir(p) ? 4096 : M.sizeOf(p, all[p]) ?? '?').padStart(8)} ${when(p)} `, false], [nameOf(p), isDir(p)]]));
            else if (rows.length) put(rows.flatMap((p, n) => [...(n ? [['  ', false]] : []), [nameOf(p), isDir(p)]]));
          });
        },
        async cat(words) { if (!words.length) fail('cat: name a file'); for (const word of words) say(await read('cat', word)); },
        async head(words, flags, all1) { const n = Number((/-n ?(\d+)|-(\d+)/.exec(all1) || []).slice(1).find(Boolean) || 10), names = words.filter((word) => !/^\d+$/.test(word)); if (!names.length) fail('head: name a file'); say((await read('head', names[0])).split('\n').slice(0, n).join('\n')); },
        async grep([what, ...words], flags) {
          if (!what || !words.length) fail('Usage: grep [-i] TEXT FILE...');
          const same = (text) => (flags.includes('i') ? text.toLowerCase() : text);
          for (const word of words) (await read('grep', word)).split('\n').filter((line) => same(line).includes(same(what))).forEach((line) => say((words.length > 1 ? word + ':' : '') + line));
        },
        echo: (words) => say(words.join(' ')),
        mkdir(words, flags) {
          writable('mkdir');
          if (!words.length) fail('mkdir: missing operand');
          words.forEach((word) => {
            const at = find(word), path = at.path && at.path.replace(/\/$/, '');
            if (!path) fail(`mkdir: cannot create directory '${word}': Permission denied`);
            if (at.there) { if (flags.includes('p') && isDir(at.path)) return; fail(`mkdir: cannot create directory '${word}': File exists`); }
            const parents = path.split('/').slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join('/') + '/');
            if (!flags.includes('p') && parents.some((p) => !(p in all))) fail(`mkdir: cannot create directory '${word}': No such file or directory`);
            [...parents, path + '/'].forEach((p) => { all[p] ||= { at: Date.now() }; });
          });
        },
        touch: (words) => { if (!words.length) fail('touch: missing file operand'); writable('touch'); words.forEach((word) => { const at = find(word); if (at.there && at.path) all[at.path].at = Date.now(); else store('touch', word, ''); }); },
        rm(words, flags) {
          writable('rm');
          if (!words.length) fail('rm: missing operand');
          words.forEach((word) => {
            const at = find(word);
            if (!at.there || at.path === null) { if (flags.includes('f')) return; fail(`rm: cannot remove '${word}': No such file or directory`); }
            if (!at.path || s.dir.startsWith(at.path)) fail(`rm: refusing to remove '${word}'`);
            if (isDir(at.path) && !/r/i.test(flags)) fail(`rm: cannot remove '${word}': Is a directory`);
            Object.keys(all).filter((p) => p === at.path || (isDir(at.path) && p.startsWith(at.path))).forEach((p) => delete all[p]);
          });
        },
        mv([from, to]) {
          writable('mv');
          if (!from || !to) fail('mv: missing file operand');
          const a = find(from), b = find(to);
          if (!a.there || !a.path) fail(`mv: cannot stat '${from}': No such file or directory`);
          if (b.path === null) fail(`mv: cannot move '${from}' to '${to}': Permission denied`);
          const into = b.there && (!b.path || isDir(b.path)), target = (into ? b.path + nameOf(a.path) : b.path) + (isDir(a.path) ? '/' : '');
          if (target === a.path || (isDir(a.path) && target.startsWith(a.path))) fail(`mv: cannot move '${from}' to '${to}'`);
          if (dirOf(target) && !(dirOf(target) in all)) fail(`mv: cannot move '${from}' to '${to}': No such file or directory`);
          Object.keys(all).filter((p) => p === a.path || (isDir(a.path) && p.startsWith(a.path))).forEach((p) => { all[target + p.slice(a.path.length)] = all[p]; delete all[p]; });
        },
      };
      async function run(line) {
        put([[prompt() + line, false]]);
        if (!line.trim()) return;
        s.past.push(line);
        // "Two words" are one, and > or >> puts what is said into a file
        const [, before, sign, to] = /^((?:"[^"]*"|'[^']*'|[^>"'])*)(?:(>>?)\s*(\S+)\s*)?$/.exec(line) || [null, line];
        const [command, ...rest] = (before.match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) || []).map((word) => word.replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => a ?? b)), isFlag = (word) => /^-\w/.test(word) && command !== 'echo';
        try {
          if (!command) return;
          if (sign && command !== 'echo') fail('This preview only puts what echo says into a file');
          if (sign) return store('bash', to, rest.join(' ') + '\n', sign === '>>');
          if (!Object.hasOwn(COMMANDS, command)) fail(`bash: ${command}: command not found. Type help for what this preview knows`);
          await COMMANDS[command](rest.filter((word) => !isFlag(word)), rest.filter(isFlag).map((word) => word.slice(1)).join(''), rest.join(' '));
        } catch (e) { say(e.message); }
      }
      const after = () => { ask.textContent = prompt(); box.scrollTop = box.scrollHeight; T.save(); };
      let at = s.past.length, busy = false;
      field.addEventListener('keydown', async (e) => {
        if (e.isComposing) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          if (busy) return;
          const line = field.value;
          field.value = '';
          busy = true;
          await run(line);
          busy = false;
          at = s.past.length;
          if (box.isConnected) after();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          at = Math.max(0, Math.min(s.past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
          field.value = s.past[at] || '';
        } else if (e.key === 'Tab' && !e.shiftKey && field.value.trim()) {
          e.preventDefault();
          const word = /\S*$/.exec(field.value)[0], isFirst = !field.value.trimStart().includes(' '), dir = word.replace(/[^/]*$/, ''), folder = find(dir || '.');
          const names = isFirst ? HELP.split(' ').map((one) => one + ' ') : folder.there && folder.path !== null ? childrenOf(all, folder.path).map((p) => nameOf(p) + (isDir(p) ? '/' : ' ')) : [], fits = names.filter((one) => one.startsWith(word.slice(dir.length)));
          if (fits.length === 1) field.value = field.value.slice(0, field.value.length - word.length) + dir + fits[0];
          else if (fits.length) { put([[prompt() + field.value, false]]); say(fits.join('  ')); after(); }
        } else if (e.key === 'c' && e.ctrlKey && field.selectionStart === field.selectionEnd) { e.preventDefault(); put([[prompt() + field.value + '^C', false]]); field.value = ''; after(); } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); COMMANDS.clear(); after(); }
      });
      box.addEventListener('click', () => { if (!String(getSelection())) field.focus({ preventScroll: true }); });
      s.out.forEach(show);
      view.append(box);
      after();
      return field;
    }
    const focus = (field) => { if (document.hasFocus()) field.focus({ preventScroll: true }); };
    T.page('terminal', {
      title: 'Terminal', icon: 'mt-terminal',
      draw(view, params, tab) { ready(view, params.machine, (all) => focus(terminal(view, params.machine, all, params.id, () => T.close(tab)))); return 'bash'; },
      shown(view) { const box = view.querySelector('.term'); if (box) { box.scrollTop = box.scrollHeight; focus(box.querySelector('input')); } },
    });

    // ── The browser ──

    T.page('browser', {
      title: 'Browser', icon: 'mt-browser',
      draw(view, params, tab) {
        const { machine: name } = params, web = st.webs[params.id] ||= { back: [], next: [], url: '' };
        let turn = 0;
        ready(view, name, (all) => {
          const BUTTON = 'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-base-500 transition-colors hover:bg-base-100 hover:text-base-700 disabled:pointer-events-none disabled:opacity-35 dark:hover:bg-base-0/6 dark:hover:text-base-300';
          T.fill(view, html`<div class="flex h-full min-h-0 min-w-0 flex-col overflow-hidden"><div class="flex min-w-0 shrink-0 items-center gap-1 px-1.5 py-[3px] sm:px-2">${[['back', 'Back', 'mc-back', 'size-3'], ['next', 'Forward', 'mc-next', 'size-3'], ['again', 'Refresh', 'mc-refresh', 'size-3']].map(([what, label, sign, cls]) => html`<button type="button" class="${BUTTON}" aria-label="${label}" data-tip="${label}" data-go-to="${what}">${T.icon(sign, cls)}</button>`)}<div class="relative min-w-0 flex-1"><input aria-label="URL" placeholder="http://localhost:8000" spellcheck="false" autocomplete="off" class="h-7 w-full min-w-0 rounded-full bg-transparent py-1 pe-8 ps-3 text-start text-xs font-normal text-base-700 outline-none transition-colors hover:bg-base-100/60 focus:bg-base-100 sm:px-8 sm:text-center dark:text-base-300 dark:hover:bg-base-0/5 dark:focus:bg-base-0/8"></div></div><div class="relative min-h-0 flex-1" data-page-of></div></div>`);
          const field = view.querySelector('input'), page = view.querySelector('[data-page-of]'), button = (what) => view.querySelector(`[data-go-to="${what}"]`);
          const nowhere = (title, text) => { T.title(title, tab); T.fill(page, center(html`<p class="text-sm text-base-700 dark:text-base-200">${title}</p><p class="max-w-xs">${text}</p>`)); };
          async function draw() {
            const mine = ++turn, { url } = web;
            field.value = url;
            button('back').disabled = !web.back.length;
            button('next').disabled = !web.next.length;
            button('again').disabled = !url;
            if (!url) {
              const ports = M.ports(name);
              T.title('Browser', tab);
              T.fill(page, html`<div class="flex h-full overflow-y-auto p-6"><div class="m-auto w-full max-w-xs"><div class="flex items-center gap-2 text-sm text-base-700 dark:text-base-200">${icon('browser', 'size-4.5 text-base-400')}Browser</div><div class="mt-3"><div class="flex h-7 items-center gap-2 w-full text-xs leading-4 font-normal text-base-500 dark:text-base-400"><div class="flex h-full flex-1 items-center gap-1.5">Ports ${ports.length > 0 && html`<span class="text-[11px] tabular-nums text-base-400 dark:text-base-500">${ports.length}</span>`}</div></div><div class="mt-1">${ports.length ? ports.map(([port, process]) => html`<div class="flex h-8 items-center w-full gap-2 text-xs leading-4 group"><button type="button" data-port="${port}" class="flex min-w-0 flex-1 items-center gap-2 self-stretch"><span class="w-14 font-mono text-base-700 dark:text-base-200 shrink-0 text-start group-hover:text-blue-500 group-focus-within:text-blue-500 transition-colors">:${port}</span><span class="text-base-500 dark:text-base-400 truncate flex-1 text-start">${process}</span></button></div>`) : html`<div class="text-xs leading-5 text-base-400 dark:text-base-500 py-2">No servers detected</div>`}</div></div></div></div>`);
              return;
            }
            const at = new URL(url);
            if (!/^(localhost|127\.0\.0\.1)$/.test(at.hostname)) return nowhere(at.host, 'This preview loads no websites. Its browser only reaches servers that run on the machine.');
            if (!M.ports(name).some(([port]) => port === (at.port || '80'))) return nowhere(at.host, `Nothing answers on port ${at.port || '80'} of ${name}.`);
            // What python3 -m http.server says
            let path = '';
            try { path = decodeURIComponent(at.pathname).slice(1); } catch { /* then it is no path of a file */ }
            if (path && !isDir(path) && path + '/' in all) path += '/';
            const white = (content) => { T.fill(page, html`<div class="web-page" tabindex="0">${content}</div>`); };
            T.title(at.host, tab);
            if (path && !(path in all)) return white(html`<h1>Error response</h1><p>Error code: 404</p><p>Message: File not found.</p>`);
            if (!path || isDir(path)) return white(html`<h1>Directory listing for /${path}</h1><hr><ul>${childrenOf(all, path).map((p) => html`<li><button type="button" data-link="/${p}">${nameOf(p)}${isDir(p) ? '/' : ''}</button></li>`)}</ul><hr>`);
            const text = await M.textOf(all[path]).catch(() => null);
            if (mine === turn && page.isConnected) white(text === null ? 'GitHub didn’t answer, so the file isn’t here yet.' : html`<pre>${text}</pre>`);
          }
          function go(to) {
            let url = '';
            try { url = new URL(/^https?:\/\//i.test(to) ? to : (/^(localhost|127\.)/.test(to) ? 'http://' : 'https://') + to).href; } catch { T.toast('Enter a valid address', 'error'); return; }
            if (url !== web.url) { web.back.push(web.url); web.next = []; web.url = url; }
            T.save();
            draw();
          }
          const step = (from, to) => { to.push(web.url); web.url = from.pop(); T.save(); draw(); };
          T.on(view.firstElementChild, 'click', '[data-go-to]', (hit) => ({ back: () => step(web.back, web.next), next: () => step(web.next, web.back), again: draw })[hit.dataset.goTo]());
          T.on(page, 'click', '[data-port]', (hit) => go(`http://localhost:${hit.dataset.port}/`));
          T.on(page, 'click', '[data-link]', (hit) => go(new URL(encodeURI(hit.dataset.link), web.url).href));
          field.addEventListener('click', () => field.select());
          field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && field.value.trim()) { e.preventDefault(); field.blur(); go(field.value.trim()); } });
          draw();
        });
        try { return web.url ? new URL(web.url).host : 'Browser'; } catch { return 'Browser'; }
      },
    });

    // ── The desktop: a picture of one, with the two things above in its windows ──

    T.page('desktop', {
      title: 'Desktop', icon: 'mt-monitor',
      draw(view, params) {
        const { machine: name } = params;
        ready(view, name, (all) => {
          T.fill(view, center(html`<span role="status">Connecting…</span>`));
          setTimeout(() => {
            if (!view.isConnected) return;
            T.fill(view, html`<div class="desk" role="application" aria-label="Desktop"><div class="desk-bar"><span>${M.host(name)}</span><span data-time></span></div><div class="desk-room"><button type="button" class="desk-icon" data-window="files">${icon('folder')}Files</button><button type="button" class="desk-icon" data-window="terminal">${icon('terminal')}Terminal</button></div></div>`);
            const room = view.querySelector('.desk-room'), time = view.querySelector('[data-time]');
            const tick = () => { if (!time.isConnected) return; time.textContent = new Date().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); setTimeout(tick, 60000 - Date.now() % 60000); };
            tick();
            let top = 1;
            T.on(room, 'click', '[data-window]', (hit) => {
              const what = hit.dataset.window, old = room.querySelector(`[data-window-of="${what}"]`);
              if (old) { old.style.zIndex = ++top; return; }
              const box = T.el(html`<section class="desk-window bg-base-0 text-base-900 dark:bg-base-900 dark:text-base-100" data-window-of="${what}" aria-label="${hit.textContent}"><div class="desk-title bg-base-100 dark:bg-base-800"><span>${hit.textContent}</span><button type="button" aria-label="Close ${hit.textContent}">${T.icon('mc-x', 'size-3.5')}</button></div><div class="min-h-0 flex-1" data-inside></div></section>`), title = box.firstElementChild, inside = box.querySelector('[data-inside]');
              Object.assign(box.style, { zIndex: ++top, left: what === 'files' ? '110px' : '150px', top: what === 'files' ? '24px' : '64px' });
              room.append(box);
              if (box.offsetLeft + box.offsetWidth > room.clientWidth) box.style.left = Math.max(4, room.clientWidth - box.offsetWidth - 4) + 'px';
              box.addEventListener('pointerdown', () => { if (Number(box.style.zIndex) !== top) box.style.zIndex = ++top; });
              title.querySelector('button').addEventListener('click', () => box.remove());
              title.addEventListener('pointerdown', (e) => {
                if (e.button || e.target.closest('button')) return;
                const x = e.clientX - box.offsetLeft, y = e.clientY - box.offsetTop;
                title.setPointerCapture(e.pointerId);
                const move = (ev) => Object.assign(box.style, { left: Math.max(60 - box.offsetWidth, Math.min(room.clientWidth - 60, ev.clientX - x)) + 'px', top: Math.max(0, Math.min(room.clientHeight - 30, ev.clientY - y)) + 'px' });
                title.addEventListener('pointermove', move);
                title.addEventListener('lostpointercapture', () => title.removeEventListener('pointermove', move), { once: true });
              });
              if (what === 'files') M.files(name, '', {}, { place: inside, moved() {} });
              else focus(terminal(inside, name, all, 'desktop:' + name, () => box.remove()));
            });
          }, 500);
        });
        return 'Desktop';
      },
    });

    // ── A voice note. The levels are made up, and what is saved is silent ──

    const long = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    const WORDS = ['Check the accent on buttons before Friday.', 'The gray text in Light needs more contrast.', 'Ask the team which gradient they like best.'];
    let voice = null;
    function voiceNote(name) {
      if (voice) return voice.focus();
      const holder = T.el(html`<div class="owui"><div role="dialog" aria-modal="false" aria-label="Voice Note" tabindex="-1" class="voice-note-panel fixed bottom-6 left-1/2 max-w-[calc(100vw-2rem)] -translate-x-1/2 font-normal text-base-700 outline-none dark:text-base-200"></div></div>`), panel = voice = holder.firstElementChild;
      const since = Date.now(), QUIET = 'flex h-7 items-center justify-center rounded-lg px-2 text-xs text-base-500 hover:bg-base-50/60 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/60 dark:hover:text-base-200';
      let levels = Array(28).fill(2), timer = 0, playing = null, dragged = false;
      function shut() { clearInterval(timer); if (playing) playing.pause(); document.removeEventListener('keydown', key, true); holder.remove(); voice = null; }
      function key(e) { if (e.key === 'Escape' && !document.querySelector('.modal')) { e.preventDefault(); e.stopPropagation(); shut(); } }
      function drag(handle) {
        handle.addEventListener('pointerdown', (e) => {
          if (e.button) return;
          const r = panel.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          dragged = false;
          handle.setPointerCapture(e.pointerId);
          const move = (ev) => {
            if (!dragged && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 4) return;
            dragged = true;
            Object.assign(panel.style, { translate: 'none', bottom: 'auto', left: Math.max(8, Math.min(innerWidth - r.width - 8, ev.clientX - x)) + 'px', top: Math.max(8, Math.min(innerHeight - r.height - 8, ev.clientY - y)) + 'px' });
          };
          handle.addEventListener('pointermove', move);
          handle.addEventListener('lostpointercapture', () => handle.removeEventListener('pointermove', move), { once: true });
        });
      }
      T.fill(panel, html`<div class="group relative"><button type="button" class="absolute -start-9 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-base-500 opacity-0 transition-opacity hover:bg-base-50/60 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 dark:text-base-400 dark:hover:bg-base-800/60 max-sm:opacity-100" aria-label="Cancel" data-shut>${T.icon('mc-x', 'size-3.5')}</button><button type="button" class="voice-note-pill relative flex h-14 w-56 items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing rounded-full border border-base-100 bg-base-0 shadow-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-base-400 dark:border-base-800 dark:bg-base-850" aria-label="Stop recording" title="Stop recording · Drag to move" data-stop><span class="voice-note-wave flex h-8 w-[11.5rem] items-center gap-[0.1875rem] transition-opacity" aria-hidden="true">${levels.map(() => html`<span class="min-w-0 flex-1 rounded-full bg-base-500 dark:bg-base-400"></span>`)}</span><span class="voice-note-stop pointer-events-none absolute flex size-6 items-center justify-center rounded-lg bg-base-0 text-base-700 transition-opacity dark:bg-base-850 dark:text-base-300" aria-hidden="true"><span class="size-2.5 rounded-[0.125rem] bg-current"></span></span></button><span class="pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 text-[0.6875rem] leading-4 tabular-nums text-base-500 dark:text-base-400" data-time>0:00</span></div>`);
      const bars = [...panel.querySelector('.voice-note-wave').children];
      const tick = () => {
        if (!panel.isConnected) return shut();
        const now = Date.now(), loud = Math.sin(now / 420) + Math.sin(now / 1130) > -0.4 ? 6 + Math.random() * 24 : 2 + Math.random() * 2;
        levels = [...levels.slice(1), loud];
        bars.forEach((bar, i) => { bar.style.height = levels[i] / 16 + 'rem'; });
        panel.querySelector('[data-time]').textContent = long((now - since) / 1000);
      };
      function stop() {
        if (dragged) { dragged = false; return; }
        clearInterval(timer);
        const seconds = Math.max(1, Math.round((Date.now() - since) / 1000)), stamp = new Date(since - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' ').replace(':', '-'), sound = new Audio(URL.createObjectURL(M.wav(seconds)));
        T.fill(panel, html`<div class="voice-note-review w-[22rem] max-w-full overflow-y-auto rounded-xl border border-base-100 bg-base-0 px-3 py-2 shadow-lg dark:border-base-800 dark:bg-base-850"><div class="flex items-center gap-2"><input value="Voice note ${stamp}" spellcheck="false" autocomplete="off" aria-label="File name" class="h-7 min-w-0 flex-1 bg-transparent text-[0.8125rem] leading-5 outline-none"><button type="button" aria-label="Move" title="Drag to move" class="flex h-4 w-5 touch-none select-none cursor-grab items-center justify-center rounded text-base-400 hover:text-base-600 active:cursor-grabbing dark:text-base-500 dark:hover:text-base-300" data-move>${T.icon('mc-dots', 'size-3.5')}</button></div><p class="truncate text-[0.6875rem] leading-4 text-base-500 dark:text-base-400">/home/user</p><div data-said hidden><textarea aria-label="Transcript" rows="2" class="mt-2 max-h-24 w-full resize-y bg-transparent text-xs leading-5 text-base-600 dark:text-base-300 outline-none"></textarea></div><div class="mt-2 flex items-center gap-1"><button type="button" class="${QUIET}" aria-label="Play" data-play>${T.icon('mc-play', 'size-3.5')}</button><span class="text-xs leading-4 tabular-nums text-base-500 dark:text-base-400" data-long>${long(seconds)}</span><div class="ms-auto flex items-center gap-0.5"><button type="button" class="${QUIET}" aria-label="Transcribe" data-tip="Transcribe" data-write>${icon('text', 'size-3.5')}</button></div><div class="ms-1 flex items-center gap-1.5"><button type="button" class="${QUIET}" data-shut>Cancel</button><button type="button" class="flex h-7 items-center justify-center rounded-lg bg-base-900 px-2.5 text-xs text-base-0 disabled:opacity-40 dark:bg-base-100 dark:text-base-900" data-keep>Save</button></div></div></div>`);
        const at = (css) => panel.querySelector(css), field = at('input');
        playing = sound;
        const look = () => { T.fill(at('[data-play]'), sound.paused ? T.icon('mc-play', 'size-3.5') : icon('pause', 'size-3.5')); at('[data-play]').setAttribute('aria-label', sound.paused ? 'Play' : 'Pause'); };
        ['play', 'pause', 'ended'].forEach((type) => sound.addEventListener(type, look));
        sound.addEventListener('timeupdate', () => { const now = at('[data-long]'); if (now) now.textContent = long(sound.paused ? seconds : sound.currentTime); });
        at('[data-play]').addEventListener('click', () => (sound.paused ? sound.play().catch(() => {}) : sound.pause()));
        at('[data-write]').addEventListener('click', () => { at('[data-said]').hidden = false; at('textarea').value = WORDS[st.voice++ % WORDS.length]; });
        field.addEventListener('input', () => { at('[data-keep]').disabled = !field.value.trim(); });
        at('[data-keep]').addEventListener('click', () => wake(name, T.el(html`<div></div>`)).then((all) => {
          if (M.isRepo(name)) return T.toast('This machine shows a repository on GitHub, which can only be read', 'error');
          const called = field.value.trim().replace(/\//g, '-'), said = at('textarea').value.trim();
          let path = called;
          for (let n = 2; path + '.wav' in all; n++) path = `${called} (${n})`;
          all[path + '.wav'] = { at: Date.now(), text: '', seconds, size: 44 + seconds * 8000 };
          if (said) all[path + '.md'] = { at: Date.now(), text: said + '\n' };
          T.save();
          shut();
          T.toast('Voice note saved');
          open('files', name, { at: path + '.wav' });
        }, (e) => T.toast(e.message, 'error')));
        drag(at('[data-move]'));
        focus(field);
      }
      T.on(panel, 'click', '[data-shut]', shut);
      T.on(panel, 'click', '[data-stop]', stop);
      drag(panel.querySelector('[data-stop]'));
      document.addEventListener('keydown', key, true);
      document.body.append(holder);
      tick();
      timer = setInterval(tick, 100);
    }

    // ── The + menu and the shortcuts ──

    function open(what, name, more) {
      if (what === 'voice') return voiceNote(name);
      const id = st.next++, files = what === 'file' ? Object.keys(st.files).length + 1 : 0;
      // A machine has one desktop, and any number of the others
      return T.open(what, { machine: name, ...(what !== 'desktop' && { id }), ...(files && { label: 'Untitled-' + files }), ...more }, what === 'desktop' ? name : String(id));
    }
    T.machineTabs = {
      rows: () => (M.all().length ? [['files', 'mt-folder', 'Files', 'Files'], ['file', 'mt-page', 'New File', 'New File'], ['terminal', 'mt-terminal', 'New Terminal', 'New Terminal'], ['browser', 'mt-browser', 'Browser', 'New Browser'], ['desktop', 'mt-monitor', 'Desktop', 'Desktop'], ['voice', 'mt-voice', 'Voice Note', 'Voice Note']] : []),
      open: (what) => { if (M.all().length) withMachine((name) => open(what, name)); },
    };
  },
});
