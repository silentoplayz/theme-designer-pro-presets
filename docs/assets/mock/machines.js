// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What the menu of a machine opens, after chat/MessageInput/MachineItemMenu.svelte, MachineFilesModal,
 * MachineSettingsModal, UserMachinesModal and chat/FileNav/ of Open WebUI 0.14.3: its files, with the
 * comments inside of Word, Excel, PowerPoint and PDF files, its Settings, and Restart, Stop and Start.
 * What is on the machines comes from contents/machines/.
 *
 *   T.machines.all()             the machines one can pick: { name, id, server }
 *   T.machines.more(name)        the rows of its menu, as T.menu takes them
 *   T.machines.files(name, path) its files, or that one of them
 *   T.machines.settings(name, tab), T.machines.manage(name), and T.machines.manage() for a new one
 */
window.TDPMock.add({
  name: 'machines',
  icons: Object.fromEntries(Object.entries({
    back: '<path d="M15 6L9 12L15 18"/>', next: '<path d="M9 6L15 12L9 18"/>', up: '<path d="M6 15L12 9L18 15"/>', down: '<path d="M6 9L12 15L18 9"/>',
    refresh: '<path d="M21.168 8A10.003 10.003 0 0012 2C6.815 2 2.55 5.947 2.05 11"/><path d="M17 8H21.4C21.7314 8 22 7.73137 22 7.4V3"/><path d="M2.832 16c1.612 3.604 5.253 6 9.168 6 5.185 0 9.45-3.947 9.95-9"/><path d="M7 16H2.6C2.26863 16 2 16.2686 2 16.6V21"/>',
    sort: '<path d="M4 5H20"/><path d="M4 12H16"/><path d="M4 19H12"/>',
    find: '<path d="M17 17L21 21"/><path d="M3 11C3 15.4183 6.58172 19 11 19C13.213 19 15.2161 18.1015 16.6644 16.6493C18.1077 15.2022 19 13.2053 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11Z"/>',
    dots: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
    x: '<path d="M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"/>',
    check: '<path d="M5 13L9 17L19 7"/>', plus: '<path d="M6 12H12M18 12H12M12 12V6M12 12V18"/>',
    download: '<path d="M6 20H18"/><path d="M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5"/>', tray: '<path d="M4 16v4h16v-4M12 3v12"/><path d="m8 11 4 4 4-4"/>', upload: '<path d="M4 16v4h16v-4M12 3v12"/><path d="m8 7 4-4 4 4"/>',
    copy: '<path d="M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20Z"/><path d="M15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9"/>',
    code: '<path d="M13.5 6L10 18.5"/><path d="M6.5 8.5L3 12L6.5 15.5"/><path d="M17.5 8.5L21 12L17.5 15.5"/>',
    pencil: '<path d="M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L19.8284 5.32843C20.6095 6.10948 20.6095 7.37581 19.8284 8.15685L18.3484 9.63685M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.13434 20.1276 4.75408 20.0729L7.49463 19.8308C7.96243 19.7894 8.40074 19.5848 8.73281 19.2527L18.3484 9.63685M14.3632 5.65156L18.3484 9.63685"/>',
    eye: '<path d="M3 13C6.6 5 17.4 5 21 13"/><path d="M12 17C10.3431 17 9 15.6569 9 14C9 12.3431 10.3431 11 12 11C13.6569 11 15 12.3431 15 14C15 15.6569 13.6569 17 12 17Z"/>',
    page: '<path d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75Z"/><path d="M12 11v6m3-3H9"/>',
    newdir: '<path d="m13.06 6.31-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/><path d="M12 10.5v6m3-3H9"/>',
    folder: '<path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/>',
    trash: '<path d="M20 9L18.005 20.3463C17.8369 21.3026 17.0062 22 16.0353 22H7.96474C6.99379 22 6.1631 21.3026 5.99496 20.3463L4 9"/><path d="M21 6L15.375 6M3 6L8.625 6M8.625 6V4C8.625 2.89543 9.52043 2 10.625 2H13.375C14.4796 2 15.375 2.89543 15.375 4V6M8.625 6L15.375 6"/>',
    split: '<path d="M3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z"/><path d="M12 3V21"/>',
    diff: '<path d="M9 8H15"/><path d="M12 5V11"/><path d="M9 16H15"/>',
    swap: '<path d="M7.5 4.5L4.5 7.5L7.5 10.5"/><path d="M16.5 13.5L19.5 16.5L16.5 19.5"/><path d="M5 7.5H19.5"/><path d="M19 16.5H4.5"/>',
    said: '<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"/>',
    grid: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/>', list: '<path d="M8 6H20"/><path d="M4 6.01L4.01 5.99889"/><path d="M4 12.01L4.01 11.9989"/><path d="M4 18.01L4.01 17.9989"/><path d="M8 12H20"/><path d="M8 18H20"/>',
    shell: '<path d="M13 17H20"/><path d="M5 7L10 12L5 17"/>', branch: '<path d="M18 8C19.1046 8 20 7.10457 20 6C20 4.89543 19.1046 4 18 4C16.8954 4 16 4.89543 16 6C16 7.10457 16.8954 8 18 8Z"/><path d="M6 8C7.10457 8 8 7.10457 8 6C8 4.89543 7.10457 4 6 4C4.89543 4 4 4.89543 4 6C4 7.10457 4.89543 8 6 8Z"/><path d="M6 20C7.10457 20 8 19.1046 8 18C8 16.8954 7.10457 16 6 16C4.89543 16 4 16.8954 4 18C4 19.1046 4.89543 20 6 20Z"/><path d="M6 8V16"/><path d="M18 8V9C18 11.2091 16.2091 13 14 13H6"/>',
    pulse: '<path d="M2 12h4l3-8 6 16 3-8h4"/>', restart: '<path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
    play: '<path d="M6.90588 4.53682C6.50592 4.2998 6 4.58808 6 5.05299V18.947C6 19.4119 6.50592 19.7002 6.90588 19.4632L18.629 12.5162C19.0211 12.2838 19.0211 11.7162 18.629 11.4838L6.90588 4.53682Z"/>',
    tune: '<path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"/><path d="M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z"/>',
  }).map(([name, body]) => ['mc-' + name, `<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`])),
  css: `
.machine-files { width: min(56rem, calc(100vw - 2rem)); }
.machine-settings { width: min(56rem, calc(100vw - 2rem)); height: min(36rem, calc(100dvh - 1.5rem)); display: flex; overflow: hidden; }
.machine-own { width: min(30rem, calc(100vw - 2rem)); }
.machine-more { position: absolute; z-index: 2; }
.machine-row > .machine-dots { opacity: 0; pointer-events: none; }
.machine-row:is(:hover, :focus-within) > .machine-dots, .machine-dots.open { opacity: 1 !important; pointer-events: auto !important; }
.doc-desk { height: 100%; overflow: auto; overscroll-behavior: contain; padding: 1rem 1rem 4rem; }
.doc-paper { zoom: var(--zoom, 1); max-width: 816px; min-height: 1056px; margin: 0 auto; padding: 72px 80px; background: #fff; color: #111; box-shadow: 0 1px 3px #0003; font: 15px/1.45 Calibri, Carlito, Arial, sans-serif; }
.doc-paper h1 { font-size: 26px; font-weight: 600; margin: 0 0 14px; line-height: 1.2; } .doc-paper h2 { font-size: 19px; font-weight: 600; margin: 22px 0 8px; line-height: 1.25; }
.doc-paper p { margin: 0 0 10px; } .doc-paper ul, .doc-paper ol { margin: 0 0 10px; padding-left: 26px; } .doc-paper ul { list-style: disc; } .doc-paper ol { list-style: decimal; } .doc-paper li { margin: 3px 0; }
.doc-paper.pdf { font-family: Helvetica, Arial, sans-serif; font-size: 14px; }
.doc-said { background: rgba(250,204,21,.20); border-bottom: 1px solid rgba(180,130,30,.55); border-radius: 2px; cursor: help; }
.doc-said:focus-visible { outline: 2px solid #b4821e; }
.machine-files [data-open] { -webkit-touch-callout: none; user-select: none; }
.file-ghost { position: fixed; left: 0; top: 0; z-index: 99999; pointer-events: none; max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 8px; padding: 6px 10px; background: #374151; color: #fff; font-size: 12px; }
.file-over { background: rgb(59 130 246 / 15%) !important; box-shadow: inset 0 0 0 2px rgb(59 130 246 / 60%); }
.file-tick { flex-shrink: 0; } .grid .file-tick { position: absolute; top: 0.375rem; left: 0.375rem; z-index: 10; margin: 0; }
.file-band { position: fixed; z-index: 10002; pointer-events: none; border: 1px solid rgb(59 130 246 / 70%); background: rgb(59 130 246 / 10%); }
.file-load { position: fixed; top: -1000px; left: -1000px; padding: 0.25rem 0.625rem; border-radius: 0.5rem; background: #374151; color: #fff; font-size: 0.75rem; white-space: nowrap; }
.file-glance { position: fixed; z-index: 10001; width: 20rem; max-width: calc(100vw - 1.5rem); overflow: hidden; pointer-events: none; }
.file-glance .doc-desk { padding: 0.5rem; overflow: hidden; } .file-glance .doc-desk + div, .file-glance .slides-list, .file-glance .slides-bar { display: none !important; }
.file-glance .slides { grid-template-columns: minmax(0, 1fr); } .file-glance .slides-stage { padding: 0.5rem; }
.file-glance pre { white-space: pre-wrap; overflow-wrap: anywhere; } .file-glance table { font-size: 0.625rem; } .file-glance td { padding: 1px 6px 1px 0; white-space: nowrap; }
.slides { position: relative; display: grid; grid-template-columns: 9rem minmax(0, 1fr); height: 100%; outline: none; }
.slides-list { overflow-y: auto; padding: 0.75rem 0.5rem 4rem; }
.slides-stage { min-width: 0; min-height: 0; overflow: auto; display: grid; padding: 1rem 1.5rem 3.75rem; container-type: size; }
.slides-stage > .slide { margin: auto; width: calc(min(100cqw, 100cqh * 16 / 9) * var(--zoom, 1)); }
.file-glance .slides-stage > .slide { width: 100%; }
.slide { container-type: inline-size; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 0.375rem; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 8%); }
.slide-face { position: relative; height: 100%; padding: 6cqw 7cqw; border-left: 1.2cqw solid #2563eb; color: #111827; font-family: Calibri, Carlito, Arial, sans-serif; font-size: 2.5cqw; line-height: 1.3; }
.slide-face.first { display: flex; flex-direction: column; justify-content: center; }
.slide-face h1 { margin: 0 0 3cqw; font-size: 4.17cqw; font-weight: 600; line-height: 1.15; } .slide-face.first h1 { font-size: 5.6cqw; margin-bottom: 1.5cqw; }
.slide-face :is(ul, ol) { margin: 0; padding-left: 3.4cqw; } .slide-face ul { list-style: disc; } .slide-face ol { list-style: decimal; } .slide-face li { margin: 0 0 1.4cqw; } .slide-face p { margin: 0 0 1.4cqw; }
.slide-said { position: relative; } .slide-said button { position: absolute; left: 0.25rem; top: 50%; transform: translateY(-50%); }
.diff-view { width: min(80rem, calc(100vw - 2rem)); height: min(46rem, calc(100dvh - 2rem)); }
.diff-lines { font: 0.75rem/1.64 ui-monospace, SFMono-Regular, Menlo, monospace; } .diff-all { width: max-content; min-width: 100%; } .diff-all.split { width: 100%; }
.diff-row { display: grid; grid-template-columns: 2.75rem 2.75rem 1.25rem auto; min-height: 1.64em; } .split .diff-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.diff-half { display: grid; grid-template-columns: 2.75rem 1.25rem minmax(0, 1fr); } .diff-half + .diff-half { border-left: 1px solid rgb(128 128 128 / 15%); }
.diff-lines .n { user-select: none; padding: 0 0.5rem; text-align: right; color: var(--color-base-400); } .diff-lines .m { user-select: none; text-align: center; } .diff-lines .c { white-space: pre; padding-right: 0.5rem; } .split .c { white-space: pre-wrap; overflow-wrap: anywhere; }
.diff-lines .added { background: rgb(34 197 94 / 15%); box-shadow: inset 3px 0 0 #22c55e; } .diff-lines .removed { background: rgb(239 68 68 / 13%); box-shadow: inset 3px 0 0 #ef4444; } .diff-lines .added mark { background: rgb(34 197 94 / 35%); color: inherit; } .diff-lines .removed mark { background: rgb(239 68 68 / 32%); color: inherit; }
.doc-card .part + .part { margin-top: 8px; padding-top: 8px; border-top: 1px solid rgb(0 0 0 / 5%); }
.dark .doc-card .part + .part { border-color: rgb(255 255 255 / 10%); }
.sheet-view { flex: 1; min-height: 0; overflow: auto; background: #fff; color: #202124; }
.sheet-view table { table-layout: fixed; border-collapse: separate; border-spacing: 0; font-size: 0.75rem; line-height: 1.3; width: max-content; }
.sheet-view :is(td, th) { position: relative; border-right: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb; padding: 4px 8px; overflow: hidden; text-overflow: ellipsis; white-space: pre; }
.sheet-view td { cursor: cell; user-select: none; height: 26px; }
.sheet-view td.number { text-align: right; }
.sheet-view th { background: var(--color-base-50); color: var(--color-base-400); font-size: 0.625rem; font-weight: 400; text-align: center; }
.dark .sheet-view th { background: var(--color-base-850); color: var(--color-base-500); border-color: var(--color-base-800); }
.sheet-view thead th { position: sticky; top: 0; z-index: 2; } .sheet-view tbody th { position: sticky; left: 0; z-index: 1; text-align: right; }
.sheet-view td[aria-selected=true] { outline: 2px solid #3b82f6; outline-offset: -2px; background: #3b82f61a; }
.sheet-view .said { position: absolute; right: 1px; top: 0; font-size: 9px; line-height: 1; color: #d97706; }
.sheet-line { display: flex; align-items: center; flex-shrink: 0; min-height: 1.875rem; }
.sheet-line output { min-width: 5rem; text-align: center; font-size: 0.6875rem; } .sheet-line i { padding: 0 0.625rem; font-family: serif; }
.sheet-line input { flex: 1; min-width: 0; padding: 0.375rem 0.5rem 0.375rem 0; background: transparent; border: 0; outline: none; font-family: ui-monospace, monospace; font-size: 0.6875rem; }
.machine-files .code-editor { height: 100%; }
`,
  run(T) {
    const { html } = T, icon = (name, cls) => T.icon('mc-' + name, cls), MIN = 6e4, chat = window.__tdpChat;
    const st = T.store('machines', { made: null, disks: {}, clones: {}, stopped: {}, ended: {}, up: {}, git: {}, commits: {}, view: 'list', hidden: false, sort: 'name', asc: true, open: null });
    const PLACE = 'This preview has no such machine, and connects to none.';
    const copy = (it) => JSON.parse(JSON.stringify(it));
    const plain = (text) => text.toLowerCase();
    st.made ||= T.contents.machines.filter((it) => it.of).map(({ files, system, sessions, processes, git, commits, ...it }) => ({ ...it, id: it.name }));

    // ── Which there are. A server that runs machines of its own shows those, any other is one itself ──

    const links = () => ((T.stored('search').lists || {}).machines || []).filter((it) => it.on);
    const all = () => links().flatMap((it) => (it.server ? st.made.filter((m) => m.of === it.v.Name || links().filter((other) => other.server).length === 1).map((m) => ({ name: m.name, id: m.id, server: it.v.Name })) : [{ name: it.v.Name || it.v.URL, id: it.v.Name || it.v.URL }]));
    const machine = (name) => all().find((it) => it.name === name);
    const given = (name) => T.contents.machines.find((it) => it.name === (machine(name) || { id: name }).id);
    const ownOf = (name) => { const it = machine(name); return it && it.server && st.made.find((one) => one.id === it.id); };
    const running = (name) => !ownOf(name) || !st.stopped[machine(name).id];
    st.made.forEach((it) => it.instances.forEach((one) => { if (one.name === T.me && !one.running && !(it.id in st.stopped)) st.stopped[it.id] = true; }));

    // ── Its menu (MachineItemMenu.svelte), with Restart, Stop and the last one for those of a server ──

    const COPY = {
      restart: ['Restart', 'Running work stops and the instance starts again. Files are kept.', 'Restarting', 'restarted'],
      stop: ['Stop', 'Running work stops. Files are kept, and the instance starts again when it is next used.', 'Stopping', 'stopped'],
      start: ['Start', '', 'Starting', 'started'],
    };
    function act(name, how, then) {
      const [label, text, doing, done] = COPY[how], id = machine(name).id;
      const run = () => {
        T.toast(`${doing} ${name}…`);
        setTimeout(() => {
          st.stopped[id] = how === 'stop';
          if (how !== 'start') st.ended[id] = 'all';
          st.up[id] = Date.now();
          const own = (ownOf(name) || { instances: [] }).instances.find((one) => one.name === T.me || one.name === name);
          if (own) own.running = how !== 'stop';
          T.save();
          T.toast(`${name} ${done}`);
          window.dispatchEvent(new Event('tdp:machines'));
        }, 900);
        if (then) then();
      };
      if (how === 'start') run(); else T.confirm(`${label} ${name}?`, text, run, then, label);
    }
    function more(name) {
      const owned = !!ownOf(name), on = running(name);
      return [
        ...(owned ? (on ? [['restart', 'Restart', () => act(name, 'restart')], ['stop', 'Stop', () => act(name, 'stop')]] : [['play', 'Start', () => act(name, 'start')]]) : []),
        ...(on ? [['tune', 'Settings', () => settings(name)], ['folder', 'View files', () => files(name)]] : []),
        ...(owned ? ['-', ['gear', 'Machine settings', () => manage(name)]] : []),
      ].map((row) => (row === '-' ? row : { label: row[1], icon: row[0] === 'gear' ? T.icon('box-gear', 'size-3.5') : icon(row[0], 'size-3.5'), run: row[2] }));
    }

    // ── Windows. A question takes the place of one, so each can be opened again as it was ──

    let view = null;
    const show = (next, content, cls) => { const box = T.modal(content, cls, () => { if (next.unglance) next.unglance(); if (view === next) { view = null; st.open = null; hush(); T.save(); } }); view = next; st.open = next.keep; T.save(); return box; };
    const CLOSE = html`<button type="button" aria-label="Close" data-close class="shrink-0 text-base-500 hover:text-base-900 dark:hover:text-base-100">${icon('x', 'size-4')}</button>`;
    const PANEL = 'm-auto rounded-3xl bg-base-0 text-base-900 dark:bg-base-900 dark:text-base-100 border border-base-0 dark:border-base-850 shadow-3xl';
    const QUIET = 'flex size-6 shrink-0 items-center justify-center rounded-lg text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200';

    // The frame is a sandbox, where a form never says that it is sent
    function onSend(box, run) {
      const send = (e, form) => { e.preventDefault(); if (form.reportValidity()) run(form); };
      T.on(box, 'click', '[type="submit"]', (hit, e) => send(e, hit.form));
      box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('form input')) { const send1 = e.target.form.querySelector('[type="submit"]'); if (send1.disabled) e.preventDefault(); else send(e, e.target.form); } });
    }

    // ── Settings (MachineSettingsModal.svelte) ──

    const TABS = { info: ['System info', 'pulse'], sessions: ['Sessions', 'shell'], git: ['Git accounts', 'branch'] };
    function settings(name, tab = 'info', back) {
      const on = { tab, by: 1, adding: false }, id = machine(name).id;
      const box = show({ keep: ['settings', name, tab] }, html`<div class="${PANEL} machine-settings" role="document" aria-label="Settings: ${name}"><nav class="shrink-0 min-w-0 flex flex-col border-e border-base-100/30 dark:border-base-0/[0.02] w-[12rem]"><div class="flex items-center gap-1 m-1 shrink-0"><button type="button" data-close class="flex flex-1 items-center gap-1.5 h-7 px-2 rounded-lg text-xs text-base-600 dark:text-base-500 hover:text-base-700 dark:hover:text-base-300">${icon('back', 'size-3')}<span>Back</span></button></div><div role="tablist" aria-label="Settings" class="flex min-w-0 flex-col p-1 gap-px" data-tabs></div></nav><div class="flex-1 min-w-0 min-h-0 flex flex-col"><div class="flex shrink-0 items-center gap-1.5 dark:text-base-300 px-4 pt-3 pb-1"><div class="text-sm" data-title></div><div class="min-w-0 truncate text-xs text-base-500 dark:text-base-400">${name}</div></div><div class="flex-1 min-h-0 overflow-y-auto" data-body></div></div></div>`);
      const body = box.querySelector('[data-body]');
      function draw() {
        T.fill(box.querySelector('[data-tabs]'), Object.entries(TABS).map(([key, [label, sign]]) => html`<button type="button" role="tab" aria-selected="${String(on.tab === key)}" data-tab="${key}" class="flex items-center gap-1.5 h-7 px-2 w-full shrink-0 rounded-lg text-xs text-start ${on.tab === key ? 'font-medium text-base-900 dark:text-base-0 bg-base-50 dark:bg-base-0/[0.04]' : 'text-base-600 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300'}">${icon(sign, 'size-3.5')}<span>${label}</span></button>`));
        box.querySelector('[data-title]').textContent = TABS[on.tab][0];
        st.open = ['settings', name, on.tab];
        T.fill(body, given(name) || ownOf(name) ? { info, sessions, git }[on.tab]() : html`<div role="alert" class="px-6 py-2 text-xs"><div>${{ info: 'System info', sessions: 'Sessions', git: 'Git accounts' }[on.tab]} unavailable</div><div class="mt-0.5 text-[0.6875rem] text-base-500">${PLACE}</div></div>`);
      }
      const facts = () => given(name) || { system: { host: plain(name).replace(/\W+/g, '-'), os: 'Linux', arch: 'x86_64', cores: 2, cpu: 2, memory: [0.2, 2], disk: [0.1, 10], up: 0, ip: '10.0.4.40' }, sessions: [], processes: [['open-terminal', 1, 84]], git: [['github.com', '']], commits: ['', ''] };
      // It is asked every five seconds, so the numbers move a little
      function info() {
        const { system: s, processes } = facts(), wave = Math.sin(Date.now() / 7e3), cpu = Math.max(0.4, s.cpu * (1 + wave * 0.35)), minutes = st.up[id] ? Math.floor((Date.now() - st.up[id]) / MIN) : s.up, gib = (n) => (n < 1 ? (n * 1024).toFixed(1) + ' MiB' : n.toFixed(1) + ' GiB');
        const up = minutes >= 1440 ? `${Math.floor(minutes / 1440)}d ${Math.floor(minutes % 1440 / 60)}h` : minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : minutes + 'm';
        const bars = [['CPU', cpu.toFixed(1) + '%', cpu], ...[['Memory', s.memory], ['Disk', s.disk]].map(([label, [used, whole]]) => [label, `${gib(used)} / ${gib(whole)}`, used / whole * 100])];
        const rows = processes.map(([what, load, size]) => [what, load * (1 + wave * 0.35), size]).sort((a, b) => b[on.by] - a[on.by]);
        const head = (label, by, cls) => html`<th class="${cls} text-end font-normal" aria-sort="${on.by === by ? 'descending' : 'none'}"><button type="button" class="inline-flex items-center gap-0.5 pb-1" data-by="${by}">${label}${on.by === by && icon('down', 'size-2.5')}</button></th>`;
        return html`<section class="text-xs text-base-600 dark:text-base-400"><div class="flex items-start gap-3 px-4 pb-1"><div class="min-w-0 flex-1 truncate text-base-500 dark:text-base-400">${s.host}</div><button type="button" aria-label="Refresh" data-refresh class="${QUIET}">${icon('refresh', 'size-3')}</button></div><div class="px-4 pt-1 pb-4 flex flex-col gap-4">${bars.map(([label, value, share]) => html`<div><div class="flex items-center justify-between gap-3 mb-1.5"><span class="text-base-500 dark:text-base-400">${label}</span><span class="tabular-nums text-base-700 dark:text-base-300">${value}</span></div><div role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(share)}" class="h-1 rounded-full bg-base-100 dark:bg-base-800 overflow-hidden"><div class="h-full rounded-full bg-base-400 dark:bg-base-500" style="width: ${share.toFixed(1)}%"></div></div></div>`)}
<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-base-500 dark:text-base-400"><span>${s.cores} cores</span><span>${s.arch}</span><span>Uptime: ${up}</span></div>
<details class="group/network"${T.raw(on.net ? ' open' : '')}><summary class="flex cursor-pointer list-none items-center gap-1.5 font-medium text-base-700 dark:text-base-300">${icon('next', 'size-3 group-open/network:rotate-90')}Network</summary><dl class="mt-1.5 space-y-1 text-base-500 dark:text-base-400">${[['lo', '127.0.0.1'], ['eth0', s.ip]].map(([dt, dd]) => html`<div class="flex items-baseline gap-3 min-w-0"><dt>${dt}</dt><dd class="break-all">${dd}</dd></div>`)}</dl></details>
<div><h3 class="font-medium text-base-700 dark:text-base-300 mb-1.5">Processes</h3><table class="w-full table-fixed tabular-nums"><thead class="text-base-500"><tr>${head('CPU', 1, 'w-16 pe-2')}${head('Memory', 2, 'w-20 pe-3')}<th class="pb-1 text-start font-normal">Name</th></tr></thead><tbody>${rows.map(([what, load, size]) => html`<tr><td class="pe-2 py-1 text-end text-base-700 dark:text-base-300">${load.toFixed(1)}%</td><td class="pe-3 py-1 text-end">${size.toFixed(1)} MiB</td><td class="truncate py-1">${what}</td></tr>`)}</tbody></table></div></div></section>`;
      }
      const live = () => (st.ended[id] === 'all' ? [] : facts().sessions.filter((one) => !(st.ended[id] || []).includes(one.pid)));
      const span = (minutes) => (minutes < 60 ? `${minutes} minutes` : minutes < 90 ? 'an hour' : `${Math.round(minutes / 60)} hours`);
      function sessions() {
        const list = live(), n = (kind) => list.filter((one) => one.kind === kind).length, count = [[n('shell'), 'shell'], [n('command'), 'command']].filter(([many]) => many).map(([many, one]) => `${many} ${one}${many > 1 ? 's' : ''}`).join(' · ');
        return html`<section class="flex h-full flex-col text-xs text-base-600 dark:text-base-400"><div class="flex items-center gap-2 px-4 pb-1"><div class="flex min-w-0 flex-1 items-center gap-1.5 text-base-500"><span>${count}</span>${list.length > 0 && html`<button type="button" data-end="all" class="shrink-0 text-base-400 transition hover:text-base-700 dark:text-base-600 dark:hover:text-base-300">Stop all</button>`}</div><button type="button" aria-label="Refresh" data-refresh class="${QUIET}">${icon('refresh', 'size-3')}</button></div><div class="flex flex-1 flex-col px-2 pb-3">${list.length ? html`<ul class="flex flex-col">${list.map((one) => html`<li class="group flex h-7 items-center gap-2 rounded-lg ps-2 pe-1 hover:bg-base-50/40 dark:hover:bg-base-800/40"><button type="button" data-chat-of="${one.chat}" class="flex h-full min-w-0 flex-1 items-center gap-2 text-start"><span class="shrink-0 text-base-500">${icon('shell', 'size-3.5')}</span><span class="min-w-0 truncate text-base-800 dark:text-base-200 ${one.kind === 'command' ? 'font-mono' : ''}">${one.command || 'Shell'}</span><span class="ms-auto max-w-[50%] shrink-0 truncate text-base-500">${chat.title(one.chat)} · ${span(one.age)}</span></button><button type="button" aria-label="Stop ${one.command || 'Shell'}" data-tip="Stop" data-end="${one.pid}" class="flex size-6 shrink-0 items-center justify-center rounded-lg text-base-400 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 hover:text-base-700 dark:hover:text-base-200">${icon('stop', 'size-3.5')}</button></li>`)}</ul>` : html`<div class="flex flex-1 flex-col items-center justify-center gap-1 px-4 pb-10 text-center text-base-500">${icon('shell', 'size-4.5')}<div class="mt-1 text-sm text-base-700 dark:text-base-300">Nothing running</div><div>Shells and commands started on this machine show up here, with the chat that started them.</div></div>`}</div></section>`;
      }
      const accounts = () => (st.git[id] ||= copy(facts().git)), signature = () => (st.commits[id] ||= copy(facts().commits));
      const FIELD = 'h-7 min-w-0 flex-1 rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs outline-hidden placeholder:text-base-300 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:placeholder:text-base-700';
      const WORD = 'shrink-0 text-base-500 hover:text-base-800 dark:hover:text-base-200';
      function git() {
        const [who, mail] = signature();
        return html`<section class="text-xs text-base-600 dark:text-base-400"><div class="px-4 pb-1 text-base-500 dark:text-base-400">Sign-ins this machine uses to clone, push and pull, and for pull requests and issues, in the Git panel, terminals and agents.</div><div class="px-2 pt-2 pb-3">${accounts().map(([host, user], i) => html`<div class="rounded-xl px-2 py-1.5"><div class="flex min-h-6 items-center gap-2"><span class="size-1.5 shrink-0 rounded-full ${user ? 'bg-green-500 dark:bg-green-400' : 'bg-base-300 dark:bg-base-700'}"></span><span class="min-w-0 truncate text-base-800 dark:text-base-200">${host}</span>${user && html`<span class="min-w-0 truncate text-base-500">${user}</span>`}<span class="flex-1"></span>${user ? html`<button type="button" class="${WORD}" data-out="${i}">Sign out</button>` : html`<span class="shrink-0 text-base-400 dark:text-base-600">Needs GitHub CLI on the machine</span>`}</div></div>`)}
<div class="px-2 py-1">${on.adding ? html`<form class="flex min-h-6 items-center gap-2" data-server><span class="flex size-1.5 shrink-0 items-center justify-center text-base-400">${icon('plus', 'size-2.5')}</span><input class="min-w-0 flex-1 bg-transparent text-xs text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-200 dark:placeholder:text-base-600" placeholder="git.example.com" aria-label="Server address" autocomplete="off"><button type="submit" class="${WORD}">Add</button><button type="button" class="${WORD}" data-adding="">Cancel</button></form>` : html`<button type="button" data-adding="1" class="flex min-h-6 w-full items-center gap-2 text-start text-base-500 hover:text-base-800 dark:hover:text-base-200"><span class="flex size-1.5 shrink-0 items-center justify-center">${icon('plus', 'size-2.5')}</span>Add server</button>`}</div></div></section>
<section aria-label="Commit as" class="px-4 pb-4 text-xs text-base-600 dark:text-base-400"><div class="text-base-800 dark:text-base-200">Commit as</div><div class="pt-0.5 pb-2 text-base-500 dark:text-base-400">${who ? 'The name and email on commits made on this machine.' : 'Not set on this machine yet. Save a name and email to commit.'}</div><form class="flex flex-wrap items-center gap-2" data-as><input class="${FIELD}" value="${who}" placeholder="Name" aria-label="Name" autocomplete="off" required><input class="${FIELD}" type="email" value="${mail}" placeholder="Email" aria-label="Email" autocomplete="off" required><button type="submit" class="flex h-7 shrink-0 items-center rounded-lg bg-base-900 px-2 text-base-0 hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 disabled:cursor-not-allowed disabled:opacity-50" disabled>Save</button></form></section>`;
      }
      T.on(box, 'click', '[data-close]', () => { T.closeModal(); if (back) back(); });
      T.on(box, 'click', '[data-tab]', (hit) => { on.tab = hit.dataset.tab; draw(); });
      T.on(box, 'click', '[data-refresh]', draw);
      T.on(box, 'click', '[data-by]', (hit) => { on.by = Number(hit.dataset.by); draw(); });
      T.on(box, 'click', 'summary', () => { on.net = !on.net; });
      T.on(box, 'click', '[data-chat-of]', (hit) => { T.closeModal(); T.chat(hit.dataset.chatOf); });
      T.on(box, 'click', '[data-end]', (hit) => {
        const which = hit.dataset.end, list = live(), one = list.find((it) => String(it.pid) === which), again = () => settings(name, 'sessions', back);
        const [title, text] = !one ? [`Stop all ${list.length}?`, 'Every shell and command listed here stops, with everything running in them.'] : one.kind === 'shell' ? ['Stop this shell?', 'The shell and everything running in it stop.'] : ['Stop this command?', 'The command and everything it started stop.'];
        T.confirm(title, text, () => { st.ended[id] = one ? [...(st.ended[id] || []), one.pid] : 'all'; T.save(); again(); }, again, one ? 'Stop' : 'Stop all');
      });
      T.on(box, 'click', '[data-out]', (hit) => { accounts().splice(Number(hit.dataset.out), 1); T.save(); draw(); });
      T.on(box, 'click', '[data-adding]', (hit) => { on.adding = !!hit.dataset.adding; draw(); if (on.adding) body.querySelector('[data-server] input').focus(); });
      box.addEventListener('input', (e) => { const form = e.target.closest('[data-as]'); if (form) { const [who, mail] = [...form.querySelectorAll('input')].map((one) => one.value.trim()); form.querySelector('button').disabled = !who || !mail || (who === signature()[0] && mail === signature()[1]); } });
      onSend(box, (form) => {
        const values = [...form.querySelectorAll('input')].map((one) => one.value.trim());
        if (form.matches('[data-as]')) { st.commits[id] = values; T.toast('Saved'); } else if (values[0]) { if (!accounts().some(([host]) => host === values[0])) accounts().push([values[0], '']); on.adding = false; }
        T.save();
        draw();
      });
      draw();
      const tick = setInterval(() => { if (!box.isConnected) clearInterval(tick); else if (on.tab === 'info' && !document.hidden) draw(); }, 5000);
    }

    // ── A machine of a server (UserMachinesModal.svelte) ──

    const SCOPES = { '': 'All chats share one instance.', user: 'Each person gets their own instance.', chat: 'Each chat gets its own instance.', model: 'Each model gets its own instance.' };
    T.sharing.machines = { find: (id) => st.made.find((it) => it.id === id), title: (it) => 'Access: ' + it.name };
    function manage(name, kept) {
      const it = name && ownOf(name), on = kept || { draft: it ? copy(it) : { name: '', scope: '', image: '', cpu: '', memory: '', storage: '', startDir: '', instances: [] }, wide: false }, d = on.draft;
      const again = () => manage(it && it.name, on);
      const box = show({ keep: null }, html`<div class="${PANEL} machine-own" role="document"></div>`), panel = box.querySelector('.machine-own');
      const FIELD = 'h-7 w-full rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs text-base-700 outline-hidden placeholder:text-base-300 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700';
      const field = (key, label, hint, about, wide) => html`<label class="flex flex-col gap-1 text-xs text-base-600 dark:text-base-400" ${T.raw(wide ? 'style="grid-column: 1 / -1"' : '')}><span>${label}</span><input class="${FIELD}" data-key="${key}" value="${d[key]}" placeholder="${hint}" autocomplete="off">${about && html`<span class="text-[0.6875rem] text-base-400 dark:text-base-600" data-about="${key}">${about}</span>`}</label>`;
      const wrong = () => ({ ...(d.cpu && !(Number(d.cpu) > 0) && { cpu: 'Enter a number, like 2.' }), ...Object.fromEntries(['memory', 'storage'].filter((key) => d[key] && !/^\d+(\.\d+)?\s*([kmgt]i?)?b?$/i.test(d[key])).map((key) => [key, 'Enter a size, like 2Gi.'])) });
      function draw() {
        const locked = it && d.instances.length > 0, summary = [d.startDir, d.image && d.image.split(':').pop(), d.cpu && d.cpu + ' CPU', d.memory, d.storage].filter(Boolean).join(' · ');
        T.fill(panel, html`<div class="flex items-center justify-between gap-2 px-5 pb-2 pt-4"><h2 class="min-w-0 truncate text-sm font-medium">${it ? it.name : 'New machine'}</h2><div class="flex shrink-0 items-center gap-2">${it && html`<button type="button" data-access class="text-xs text-base-500 hover:text-base-900 dark:hover:text-base-0">${it.access && (it.access.open || Object.keys(it.access.people).length) ? 'Shared' : 'Private'}</button>`}${CLOSE}</div></div>
<form class="overflow-y-auto px-5 pb-4" style="max-height: min(40rem, 80dvh)">${on.error && html`<p role="alert" class="mb-2 text-xs">${on.error}</p>`}${field('name', 'Name', 'My machine')}
<div class="flex items-start justify-between gap-4 mt-3 text-xs"><div><div class="text-base-600 dark:text-base-400">Separate instances</div><div class="mt-0.5 text-[0.6875rem] text-base-400 dark:text-base-600">${locked ? 'Delete all instances to change this.' : SCOPES[d.scope]}</div></div><div class="flex items-center gap-2">${d.scope && html`<span class="text-base-400 dark:text-base-500">per</span><select class="bg-transparent text-xs outline-none pe-5" data-scope aria-label="Separate instance per"${T.raw(locked ? ' disabled' : '')}>${['User', 'Chat', 'Model'].map((label) => html`<option value="${plain(label)}"${T.raw(plain(label) === d.scope ? ' selected' : '')}>${label}</option>`)}</select>`}<span data-split class="${locked ? 'opacity-50 pointer-events-none' : ''}">${T.toggle(!!d.scope, 'Separate instances')}</span></div></div>
<button type="button" data-wide aria-expanded="${String(on.wide)}" class="flex w-full items-center gap-2 mt-2 py-1.5 text-start text-xs"><span class="w-[7rem] shrink-0 text-base-600 dark:text-base-400">Advanced</span><span class="min-w-0 flex-1 truncate">${summary || 'Default'}</span>${icon('next', 'size-3 text-base-400 ' + (on.wide ? 'rotate-90' : ''))}</button>
${on.wide && html`<div class="grid grid-cols-2 gap-x-3 gap-y-2.5 mb-2 mt-1">${field('startDir', 'Start directory', '~', 'Where every chat, shell, and command starts. Must be inside the home folder.', true)}${field('image', 'Image', 'Server default', 'Container image used to run the machine.', true)}${field('cpu', 'CPU', 'Server default', wrong().cpu || 'CPU limit, for example 1 or 0.5.')}${field('memory', 'Memory', 'Server default', wrong().memory || 'Memory limit, for example 2Gi.')}${field('storage', 'Storage', 'Server default', wrong().storage || 'Disk space for files, for example 10Gi.')}</div>`}
${it && html`<section class="mt-4 w-full"><div class="mb-0.5 flex items-center gap-1.5 text-xs text-base-600 dark:text-base-400">Instances <span class="text-base-400 dark:text-base-600">${d.instances.length}</span></div><div class="flex flex-col gap-1 py-1">${d.instances.map((one, i) => html`<div class="flex w-full items-center gap-1.5"><div class="min-w-0 flex-1 truncate text-xs text-base-700 dark:text-base-300">${T.who(one.name)}</div><span class="shrink-0 text-xs text-base-500">${one.doing || (one.running ? 'Running' : 'Stopped')}</span><button type="button" aria-label="More options for ${one.name}" data-instance="${i}" class="flex size-6 shrink-0 items-center justify-center rounded-lg text-base-400 hover:text-base-700 dark:hover:text-base-200">${icon('dots', 'size-3.5')}</button></div>`)}${!d.instances.length && html`<div class="text-xs text-base-400 dark:text-base-600">No instances yet. One starts the first time the machine is used.</div>`}</div></section>`}
<div class="flex items-center justify-between pt-4"><div>${it && html`<button type="button" data-remove class="text-xs text-base-500 transition-colors hover:text-base-900 dark:hover:text-base-0">Delete machine</button>`}</div><button type="submit" class="flex h-7 shrink-0 items-center justify-center rounded-lg bg-base-900 px-2.5 text-xs text-base-0 transition hover:bg-base-1000 dark:bg-base-100 dark:text-base-900">${it ? 'Save' : 'Create'}</button></div></form>`);
      }
      const mine = (one) => one.name === T.me || one.name === it.name;
      // Instances live at once, whatever becomes of the form
      const keep = () => { it.instances = copy(d.instances).map(({ doing, ...one }) => one); const own = it.instances.find(mine); if (own) st.stopped[it.id] = !own.running; T.save(); };
      function instance(i, how) {
        const one = d.instances[i], run = () => { one.doing = { restart: 'Restarting...', stop: 'Stopping...', start: 'Starting...', delete: 'Deleting...' }[how]; setTimeout(() => { delete one.doing; if (how === 'delete') { d.instances.splice(d.instances.indexOf(one), 1); if (mine(one)) { delete st.disks[it.id]; } } else one.running = how !== 'stop'; if (mine(one) && how !== 'start') st.ended[it.id] = 'all'; if (mine(one)) st.up[it.id] = Date.now(); keep(); if (panelNow) panelNow(); }, 900); };
        if (how === 'start') { run(); return draw(); }
        const [label, text] = how === 'delete' ? ['Delete', 'The instance and its files are deleted.'] : COPY[how];
        T.confirm(`${label} ${one.name}?`, text, () => { run(); again(); }, again, label);
      }
      T.on(box, 'click', '[data-close]', () => T.closeModal());
      T.on(box, 'click', '[data-wide]', () => { on.wide = !on.wide; draw(); });
      T.on(box, 'click', '[data-split] button, [data-split] [role=switch]', () => { d.scope = d.scope ? '' : 'user'; draw(); });
      T.on(box, 'change', '[data-scope]', (hit) => { d.scope = hit.value; draw(); });
      T.on(box, 'input', '[data-key]', (hit) => { d[hit.dataset.key] = hit.value.trim(); });
      T.on(box, 'click', '[data-access]', () => { T.closeModal(); T.openAccess('machines', it.id); });
      T.on(box, 'click', '[data-instance]', (hit) => {
        const i = Number(hit.dataset.instance), one = d.instances[i], row = (label, sign, how) => ({ label, icon: icon(sign, 'size-3.5'), run: () => instance(i, how) });
        T.menu(hit, [...(one.running ? [...(mine(one) ? [{ label: 'Settings', icon: icon('tune', 'size-3.5'), run: () => settings(it.name, 'info', again) }, { label: 'View files', icon: icon('folder', 'size-3.5'), run: () => files(it.name) }] : []), row('Restart', 'restart', 'restart'), row('Stop', 'stop', 'stop')] : [row('Start', 'play', 'start')]), '-', row('Delete instance', 'trash', 'delete')]);
      });
      T.on(box, 'click', '[data-remove]', () => T.confirm(`Delete ${it.name}?`, d.instances.length ? `This deletes ${d.instances.length} instance${d.instances.length > 1 ? 's' : ''} and their files.` : 'This machine is deleted.', () => { st.made.splice(st.made.indexOf(it), 1); T.save(); window.dispatchEvent(new Event('tdp:machines')); }, again, 'Delete'));
      onSend(box, () => {
        if (Object.keys(wrong()).length) { on.wide = true; return draw(); }
        if (!d.name || all().some((other) => other.name === d.name && (!it || other.id !== it.id))) { on.error = d.name ? 'There is a machine with this name.' : 'Enter a name.'; return draw(); }
        const { instances, access, ...rest } = d, was = it && it.name;
        if (it) Object.assign(it, rest); else st.made.push({ ...d, id: 'machine-' + Date.now(), of: links().find((one) => one.server).v.Name, access: { open: false, people: {} }, instances: [{ name: T.me, running: true }] });
        T.closeModal();
        window.dispatchEvent(new CustomEvent('tdp:machines', { detail: it ? { was, now: d.name } : { now: d.name } }));
        T.save();
      });
      panelNow = () => { if (box.isConnected) draw(); };
      draw();
      if (!it) panel.querySelector('[data-key="name"]').focus();
    }
    let panelNow = null;

    // ── Its files. A folder is a path that ends with / ──

    // The one that is this repository. GitHub says what is in it, so it is never older than that, and only to read
    let repo = null;
    const isRepo = (name) => !!(given(name) || {}).repo;
    const readRepo = () => T.latest('', 'repo').then((list) => {
      const out = {};
      list.forEach(([path, size]) => { path.split('/').slice(0, -1).forEach((_, i, parts) => { out[parts.slice(0, i + 1).join('/') + '/'] ||= { at: 0 }; }); out[path] = { at: 0, size, source: path }; });
      repo = out;
    });
    const isPicture = (path) => /\.(png|jpe?g|gif|webp|svg|ico|avif)$/i.test(path), isBinary = (path) => isPicture(path) || /\.(woff2?|ttf|zip|pdf|mp4|webm)$/i.test(path), HUGE = 1.5e6;
    const TYPES = { svg: 'image/svg+xml', ico: 'image/x-icon', jpg: 'image/jpeg' }, picture = (path) => T.latest(path, 'bytes').then((bytes1) => new Promise((done) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.readAsDataURL(new Blob([bytes1], { type: TYPES[endOf(path)] || 'image/' + endOf(path) })); }));

    function disk(name) {
      const id = machine(name).id, it = given(name);
      if (isRepo(name)) return repo;
      if (st.disks[id]) return st.disks[id];
      if (!it && !ownOf(name)) return null;
      const now = Date.now(), out = st.disks[id] = {};
      ((it && it.files) || []).forEach((file) => {
        const parts = file.path.split('/');
        parts.slice(0, -1).forEach((_, i) => { out[parts.slice(0, i + 1).join('/') + '/'] ||= { at: now - file.age * MIN }; });
        out[file.path] = { at: now - file.age * MIN, ...(file.source ? { source: file.source, ...(file.edit && { edit: file.edit }) } : { text: file.text }), ...(file.comments && { comments: file.comments.map(function dated(c) { return { ...c, at: now - c.age * MIN, replies: (c.replies || []).map(dated) }; }) }) };
      });
      // What Git remembers of a folder that it keeps: its files as they were committed
      st.clones[id] = ((it && it.clones) || []).map((root) => ({ root, base: Object.fromEntries(it.files.filter((file) => file.source && file.path.startsWith(root)).map((file) => [file.path.slice(root.length), file.source])) }));
      return out;
    }
    const nameOf = (path) => path.replace(/\/$/, '').split('/').pop(), dirOf = (path) => path.replace(/[^/]+\/?$/, ''), isDir = (path) => path.endsWith('/'), endOf = (path) => (/\.(\w+)$/.exec(path) || ['', ''])[1].toLowerCase();
    // Badges, pictures and links to files beside it lead nowhere in here
    const simple = (text) => text.replace(/<[^>\n]+>/g, '').replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)|!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\((?!https?:)[^)]*\)/g, '$1').replace(/^(-{3,}|\s*[·|]\s*)$/gm, '').replace(/\n{3,}/g, '\n\n');
    const isOffice = (path) => /\.(docx|xlsx|pptx|pdf)$/i.test(path);
    const bytes = (n) => (n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB');
    const textOf = (file) => (file.text === undefined ? T.latest(file.source).then((text) => { committed[file.source] = text; return file.edit ? text.replace(file.edit[0], () => file.edit[1]) : text; }) : Promise.resolve(file.text)), committed = {};
    // So many seconds of nothing
    function wav(seconds) {
      const n = seconds * 8000, bytes1 = new Uint8Array(44 + n).fill(128), v = new DataView(bytes1.buffer), say = (at, text) => [...text].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
      say(0, 'RIFF'); v.setUint32(4, 36 + n, true); say(8, 'WAVEfmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      say(36, 'data'); v.setUint32(40, n, true);
      return new Blob([bytes1], { type: 'audio/wav' });
    }
    const madeOf = (path, file) => (file.seconds ? wav(file.seconds) : isOffice(path) && !file.blob ? { docx, xlsx, pptx, pdf }[endOf(path)](file) : file.text);
    const sizeOf = (path, file) => { if (file.size !== undefined) return file.size; if (file.text === undefined) return null; const whole = madeOf(path, file); return whole instanceof Blob ? whole.size : new TextEncoder().encode(whole).length; };
    const sizes = new Map(), sizeNow = (path, file) => { const key = path + '\n' + file.text; if (!sizes.has(key)) sizes.set(key, sizeOf(path, file)); return sizes.get(key); };

    // ── What Git says about a file: MARKS and gitTreeStatus.ts ──

    const MARKS = { untracked: ['U', 'Untracked', 'text-[#476f36] dark:text-[#91bd91]', 4], modified: ['M', 'Modified', 'text-[#735c2a] dark:text-[#c7ad78]', 3], deleted: ['D', 'Deleted', 'text-rose-600/85 dark:text-rose-300/85', 6] };
    const counted = new Map();
    function howMany(was, now) {
      const key = was + '\0' + now;
      if (!counted.has(key)) { const lines = !was ? null : differences(wordsIn('', was), wordsIn('', now), (a, b) => a === b); counted.set(key, lines ? { add: lines.filter((l) => l.type === 'added').length, del: lines.filter((l) => l.type === 'removed').length } : { add: now ? wordsIn('', now).length : 0, del: 0 }); }
      return counted.get(key);
    }
    // Every path with a change, and the folders above it. `missing` are files that GitHub has to send before one can tell how much
    function gitStatus(name) {
      const out = new Map(), missing = [], all = disk(name);
      if (!all || isRepo(name)) return { out, missing };
      for (const { root, base } of st.clones[machine(name).id] || []) {
        if (!(root in all)) continue;
        const add = (path, one) => { for (let at = path; ; at = dirOf(at)) { const before = out.get(at); if (!before || MARKS[one.status][3] > MARKS[before.status][3]) out.set(at, one); if (at === root) break; } };
        for (const [rel, source] of Object.entries(base)) if (!((root + rel) in all)) add(root + rel, { status: 'deleted', path: root + rel });
        for (const path of Object.keys(all)) {
          if (isDir(path) || !path.startsWith(root)) continue;
          const file = all[path], source = base[path.slice(root.length)], is = { path, source, binary: isOffice(path) };
          if (source && file.source === source && file.text === undefined && !file.edit) continue;
          if (file.text === undefined || (source && committed[source] === undefined)) { missing.push(...[file.text === undefined && file, source && { source }].filter(Boolean)); add(path, { ...is, status: source ? 'modified' : 'untracked' }); continue; }
          if (source && committed[source] === file.text) continue;
          add(path, { ...is, status: source ? 'modified' : 'untracked', ...(!is.binary && howMany(source ? committed[source] : '', file.text)) });
        }
      }
      return { out, missing };
    }

    // In a window of its own, or in the place of a host: { place, moved(nav) }, as the Files tab is one
    function files(name, open = '', was = {}, host = null) {
      const fixed = isRepo(name), all = disk(name), nav = { dir: open ? dirOf(open) : '', file: open || null, back: [], next: [], wide: new Set(), seek: null, naming: null, raw: false, sheet: 0, slide: 0, zoom: 1, picked: new Set(), ...was };
      const next = { keep: ['files', name, open] };
      const browser = html`<div class="flex min-h-0 flex-col" style="height: ${host ? '100%' : '70dvh'}" role="region" aria-label="File browser"><div class="m-0 flex items-center gap-1 px-1 pb-0.5 shrink-0" data-bar></div><div data-seek hidden class="flex h-8 shrink-0 items-center gap-1.5 border-b border-base-200/40 px-3 dark:border-base-850/20">${icon('find', 'size-3 shrink-0 text-base-400')}<input type="text" class="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-base-400 dark:placeholder:text-base-600" placeholder="Search files and contents" aria-label="Search files and contents"></div><div class="flex-1 overflow-y-auto min-h-0 min-w-0" data-list></div><div class="relative z-20 h-0 shrink-0" data-bulk></div></div>`;
      let box;
      if (host) { T.fill(host.place, html`<div class="machine-files in-tab">${browser}</div>`); box = host.place.firstElementChild; } else box = show(next, html`<div class="${PANEL} machine-files" role="document" aria-label="Files on ${name}"><div class="p-4"><div class="mb-3 flex items-center justify-between gap-2"><h2 class="min-w-0 truncate text-sm font-medium">${name}</h2>${CLOSE}</div>${browser}</div></div>`);
      const bar = box.querySelector('[data-bar]'), list = box.querySelector('[data-list]'), seek = box.querySelector('[data-seek]'), bulk = box.querySelector('[data-bulk]'), root = given(name) && (fixed || !given(name).of) ? given(name).system.host : 'home';
      let code = null, draft = null;
      // A question takes this window's place, so it comes back as it was
      const again = () => files(name, nav.file || '', { dir: nav.dir, back: nav.back, next: nav.next, wide: nav.wide, many: nav.many, picked: new Set([...nav.picked].filter((p) => p in all)) }, host);
      const LINE = 'shrink-0 flex h-5 w-5 items-center justify-center rounded transition-colors duration-100 text-base-500 dark:text-base-400 hover:text-base-800 dark:hover:text-base-200 disabled:opacity-30';
      const line = (sign, label, how, off, on) => html`<button type="button" class="${LINE} ${on ? 'text-base-800 dark:text-base-200' : ''}" aria-label="${label}" data-tip="${label}" data-how="${how}"${T.raw((off ? ' disabled' : '') + (on === undefined ? '' : ` aria-pressed="${on}"`))}>${icon(sign, sign === 'refresh' ? 'size-2.5' : 'size-3')}</button>`;
      const here = (dir) => {
        const by = { name: (p) => plain(nameOf(p)), size: (p) => (isDir(p) ? 0 : sizeNow(p, all[p]) || 0), date: (p) => all[p].at }[st.sort];
        return Object.keys(all).filter((p) => p !== dir && p.startsWith(dir) && !p.slice(dir.length).replace(/\/$/, '').includes('/') && (st.hidden || !nameOf(p).startsWith('.')))
          .sort((a, b) => isDir(b) - isDir(a) || (by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0) * (st.asc ? 1 : -1));
      };
      const tone = (path) => (isDir(path) ? icon('folder', 'size-3.5 shrink-0 text-base-500 dark:text-base-400') : T.icon('box-file-' + ({ docx: 'page-text', xlsx: 'csv' }[endOf(path)] || (nameOf(path) === 'LICENSE' ? 'page-text' : T.fileKind(path))), 'size-3.5 shrink-0 text-base-400 dark:text-base-500'));
      function drawBar() {
        const at = nav.dir.split('/').filter(Boolean), crumb = (label, path, last) => html`<button type="button" data-dir="${path}" class="text-xs shrink-0 p-0 transition ${last ? 'text-base-700 dark:text-base-300' : 'text-base-400 dark:text-base-500 hover:text-base-600 dark:hover:text-base-400'}">${label}</button>`, slash = html`<span class="text-base-300 dark:text-base-600 text-xs shrink-0 select-none">/</span>`;
        const file = nav.file && all[nav.file], isMd = nav.file && /\.(md|markdown)$/i.test(nav.file), size = file && sizeNow(nav.file, file), mine = file && git.get(nav.file);
        T.fill(bar, html`<div class="flex shrink-0 items-center gap-0.5 px-1">${line('back', 'Back', 'back', !nav.back.length)}${line('next', 'Forward', 'next', !nav.next.length)}</div>
<div class="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto scrollbar-none">${crumb(root, '', !at.length && !file)}${at.map((part, i) => html`${slash}${crumb(part, at.slice(0, i + 1).join('/') + '/', i === at.length - 1 && !file)}`)}${file && html`${slash}<span class="text-xs shrink-0 p-0 text-base-700 dark:text-base-300">${nameOf(nav.file)}</span>${mine && html`<span class="flex shrink-0 items-center gap-1 font-mono text-[0.625rem]" data-git-file>${mine.binary ? html`<span class="text-base-500 dark:text-base-400">${MARKS[mine.status][0]}</span>` : mine.add !== undefined && html`<span class="text-green-600 dark:text-green-400">+${mine.add}</span><span class="text-base-500 dark:text-base-400">-${mine.del}</span>`}</span>`}`}</div>
${file && size !== null && html`<span class="shrink-0 me-1 text-[0.6875rem] text-base-400/75">${bytes(size)}</span>`}${file && (mine || nav.diff) && html`${nav.diff && line(st.diff === 'split' ? 'split' : 'list', 'Diff settings', 'look')}${line('diff', nav.diff ? 'Hide diff' : 'Show diff', 'diff', false, !!nav.diff)}`}${line('refresh', 'Refresh', 'refresh')}${file ? html`${isMd && html`${line('pencil', 'Editor', 'rich', false, !nav.raw)}${line('code', 'Source', 'raw', false, nav.raw)}`}${!isOffice(nav.file) && !(fixed && (isBinary(nav.file) || file.size > HUGE)) && line('copy', 'Copy', 'copy')}${line('download', 'Download', 'download')}${!fixed && (endOf(nav.file) === 'xlsx' || !isOffice(nav.file)) && line('check', 'Save', 'save', draft === null)}` : html`${line('sort', 'Sort', 'sort')}${line('find', 'Search', 'seek')}${line('dots', 'Actions', 'more')}`}`);
      }
      const count = (dir) => { const n = here(dir).length; return n === 1 ? '1 item' : n + ' items'; };
      const naming = (depth, was, wide) => html`<input data-naming class="${wide ? 'w-full min-w-0 text-center rounded ring-1 ring-blue-500' : 'min-w-0 flex-1'} bg-transparent py-0.5 text-xs outline-hidden" value="${was}" placeholder="${nav.naming.dir ? 'Folder name' : 'File name'}" aria-label="${nav.naming.dir ? 'Folder name' : 'File name'}" autocomplete="off">`;
      function row(path, depth) {
        const isIn = isDir(path), renamed = nav.naming && nav.naming.path === path, wide = isIn && nav.wide.has(path), size = isIn ? null : sizeNow(path, all[path]);
        return html`<li class="group min-w-0" data-file="${path}"><div class="w-full flex items-center transition-colors duration-75 hover:bg-base-100 dark:hover:bg-base-0/10">${isIn ? html`<button type="button" data-wide style="margin-inline-start: ${8 + depth * 16}px" class="me-1.5 flex w-3 shrink-0 items-center self-stretch justify-center text-base-400 dark:text-base-600" aria-label="${wide ? 'Collapse' : 'Expand'}">${icon(wide ? 'down' : 'next', 'size-3')}</button>` : html`<span class="me-1.5 w-3 shrink-0" style="margin-inline-start: ${8 + depth * 16}px"></span>`}${renamed ? html`<div class="flex min-w-0 flex-1 items-center gap-1.5 py-1 pe-2">${tone(path)}${naming(depth, nameOf(path))}</div>` : html`<button type="button" data-open draggable="true" class="flex min-w-0 flex-1 items-center rounded-xl gap-1.5 py-1.5 pe-2 text-start">${tone(path)}<span data-called class="flex-1 truncate text-xs text-base-800 dark:text-base-200">${nameOf(path)}</span><span class="text-xs text-base-400 shrink-0">${isIn ? count(path) : size !== null && bytes(size)}</span></button>`}<button type="button" data-row-more aria-label="More" class="shrink-0 flex h-5 w-5 items-center justify-center me-1 rounded transition text-base-400 hover:text-base-600 dark:text-base-500 dark:hover:text-base-400">${icon('dots', 'size-3')}</button></div></li>${wide && branch(path, depth + 1)}`;
      }
      const fresh = (depth) => html`<li class="flex h-7 items-center gap-1.5 pe-2" style="padding-inline-start: ${26 + depth * 16}px">${nav.naming.dir ? icon('folder', 'size-3.5') : T.icon('box-file-empty-page', 'size-3.5')}${naming(depth, '')}</li>`;
      const branch = (dir, depth) => html`${nav.naming && !nav.naming.path && nav.naming.in === dir && fresh(depth)}${here(dir).map((path) => row(path, depth))}`;
      const tile = (path) => html`<li class="group min-w-0 self-start" data-file="${path}"><div class="relative rounded-xl">${nav.naming && nav.naming.path === path ? html`<div class="flex h-24 flex-col items-center gap-1 px-1 py-2">${tone(path)}${naming(0, nameOf(path), true)}</div>` : html`<button type="button" data-open draggable="true" aria-label="${nameOf(path)}" class="flex h-24 w-full min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-2 text-center"><span class="flex h-10 items-center justify-center [&_svg]:size-8">${tone(path)}</span><span data-called class="w-full truncate text-xs leading-4 text-base-800 dark:text-base-200">${nameOf(path)}</span><span class="flex items-center justify-center gap-1 text-[11px] text-base-500 dark:text-base-400">${isDir(path) && count(path)}</span></button>`}<button type="button" data-row-more aria-label="More" class="absolute end-0 top-0 flex h-6 w-6 items-center justify-center rounded text-base-400 opacity-0 group-hover:opacity-100 focus-visible:opacity-100">${icon('dots', 'size-3')}</button></div></li>`;
      const nothing = (text) => html`<div class="flex h-full items-center justify-center p-6 text-center"><div class="text-xs text-base-400 dark:text-base-500">${text}</div></div>`;
      function drawList() {
        hush();
        unglance();
        mark();
        code = null;
        if (!all) return T.fill(list, nothing(fixed ? html`<span class="flex items-center gap-2" role="status">${T.icon('spinner', 'size-4')}Reading the repository on GitHub…</span>` : PLACE));
        gitNow();
        if (nav.file) { drawFile(); if (nav.diff) showDiff(); return; }
        list.style.overflow = '';
        if (nav.seek !== null && nav.seek.trim()) {
          const q = plain(nav.seek.trim()), inside = Object.keys(all).filter((p) => p.startsWith(nav.dir) && (st.hidden || !/(^|\/)\./.test(p)));
          const named = inside.filter((p) => plain(nameOf(p)).includes(q)), within = inside.filter((p) => !isDir(p) && all[p].text).map((p) => [p, all[p].text.split('\n').map((text, i) => [i + 1, text]).filter(([, text]) => plain(text).includes(q))]).filter(([, hits]) => hits.length);
          const hit = (p) => html`<button type="button" data-hit="${p}" class="flex h-7 w-full items-center gap-2 rounded-lg px-2 text-start hover:bg-base-50 dark:hover:bg-base-0/4">${tone(p)}<span class="min-w-0 flex-1 truncate text-xs text-base-800 dark:text-base-200">${nameOf(p)}<span class="ms-1.5 text-[0.6875rem] text-base-400 dark:text-base-600">${dirOf(p).slice(nav.dir.length)}</span></span></button>`;
          const found = (p) => { const hits = (within.find(([path]) => path === p) || ['', []])[1]; return hits.length > 0 && html`<button type="button" data-hit="${p}" class="flex h-6 w-full items-center gap-2 rounded-lg ps-8 pe-2 text-start hover:bg-base-50 dark:hover:bg-base-0/4"><span class="w-6 shrink-0 text-end font-mono text-[0.625rem] text-base-400 dark:text-base-600">${!isOffice(p) && hits[0][0]}</span><span class="min-w-0 flex-1 truncate font-mono text-[0.6875rem] text-base-500">${hits[0][1].replace(/^[#|\s-]+/, '')}</span>${hits.length > 1 && html`<span class="shrink-0 text-[0.625rem] text-base-400 dark:text-base-600">+${hits.length - 1}</span>`}</button>`; };
          const head = (text) => html`<div class="px-2 pt-1 pb-0.5 text-[0.625rem] font-medium uppercase tracking-wide text-base-400 dark:text-base-600">${text}</div>`, others = within.map(([p]) => p).filter((p) => !named.includes(p));
          return T.fill(list, named.length || others.length ? html`${named.length > 0 && html`${head('Filename matches')}${named.map((p) => html`${hit(p)}${found(p)}`)}`}${others.length > 0 && html`${head('Content matches')}${others.map((p) => html`${hit(p)}${found(p)}`)}`}` : nothing('No matches'));
        }
        const rows = here(nav.dir);
        T.fill(list, !rows.length && !nav.naming ? nothing('This folder is empty') : st.view === 'grid' ? html`<ul class="grid gap-1 p-2" style="grid-template-columns: repeat(auto-fill, minmax(min(80px, 100%), 1fr))">${nav.naming && !nav.naming.path && html`<li class="flex h-24 min-w-0 flex-col items-center gap-1 px-1 py-2">${nav.naming.dir ? icon('folder', 'size-8') : T.icon('box-file-empty-page', 'size-8')}${naming(0, '', true)}</li>`}${rows.map(tile)}</ul>` : html`<ul>${branch(nav.dir, 0)}</ul>`);
        mark();
        gitMarks();
        const field = list.querySelector('[data-naming]');
        if (field) { field.focus(); const dot = nav.naming.dir ? -1 : field.value.lastIndexOf('.'); field.setSelectionRange(0, dot > 0 ? dot : field.value.length); }
      }
      function draw() { drawList(); drawBar(); seek.hidden = !!nav.file || nav.seek === null; if (host) host.moved(nav); else next.keep = st.open = ['files', name, nav.file || '']; T.save(); }
      function change(text) { const was = draft; draft = text; if ((was === null) !== (text === null)) drawBar(); }
      // What was typed and not saved is asked about before one goes elsewhere
      function leave(then) {
        if (draft === null) return then();
        // A tab stays below the question
        if (host) { T.confirm('Discard changes?', 'Your changes to this file will be lost.', () => { draft = null; then({ to }); }, null, 'Discard'); return; }
        const file = nav.file, kept = draft, stay = () => { files(name, file); view.typed(kept); };
        T.confirm('Discard changes?', 'Your changes to this file will be lost.', () => { files(name, file); view.after(then); }, stay, 'Discard');
      }
      const where = () => ({ dir: nav.dir, file: nav.file });
      function to(path, quiet) {
        if (draft !== null) { const goTo = path; return leave((inner) => inner.to(goTo)); }
        // It may have been moved or deleted since
        while (path && !(path in all)) path = dirOf(path);
        if (!quiet) { nav.back.push(where()); nav.next = []; }
        Object.assign(nav, isDir(path) || !path ? { dir: path, file: null } : { dir: dirOf(path), file: path, raw: false, sheet: 0, slide: 0, zoom: 1, diff: false }, { naming: null, picked: new Set(), many: false });
        draft = null;
        draw();
      }
      function drawFile() {
        const path = nav.file, file = all[path];
        list.style.overflow = 'hidden';
        if (fixed && (isBinary(path) || file.size > HUGE)) return far(path, file);
        if (file.seconds) return T.fill(list, html`<div class="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-xs text-base-500 dark:text-base-400"><audio controls src="${URL.createObjectURL(wav(file.seconds))}" aria-label="${nameOf(path)}"></audio><p>This preview uses no microphone, so the recording is silent.</p></div>`);
        if (isOffice(path)) return endOf(path) === 'xlsx' ? sheet(list, file, nav, change) : endOf(path) === 'pptx' ? slides(list, file, nav) : paper(list, file, endOf(path), nav);
        if (/\.(md|markdown)$/i.test(path) && !nav.raw) {
          T.fill(list, html`<div class="h-full overflow-y-auto px-6 py-4 input-prose text-sm" data-rich>${file.text === undefined && html`<div class="flex justify-center py-6">${T.icon('spinner', 'size-4')}</div>`}</div>`);
          const rich = list.firstElementChild;
          textOf(file).then((text) => { if (!rich.isConnected) return; if (sizes.size && file.text === undefined) { file.text = text; drawBar(); } T.fill(rich, T.raw(T.library.toHtml(simple(text)))); rich.querySelectorAll('img').forEach((img) => img.remove()); }, () => { if (rich.isConnected) T.fill(rich, 'GitHub didn’t answer, so the file isn’t here yet.'); });
          return;
        }
        T.fill(list, html`<div class="h-full min-h-0"></div>`);
        // One that was changed here comes from GitHub as it was, and gets the change
        if (file.text === undefined && file.edit) { const wait = list.firstElementChild; T.fill(wait, html`<div class="flex h-full items-center justify-center">${T.icon('spinner', 'size-4')}</div>`); textOf(file).then((text) => { file.text = text; if (wait.isConnected) draw(); }, () => { if (wait.isConnected) T.fill(wait, html`<p class="p-4 text-xs" role="alert">GitHub didn’t answer, so the file isn’t here yet.</p>`); }); return; }
        code = T.code(list.firstElementChild, { text: file.text, source: file.source, kind: /\.py$/.test(path) ? 'python' : 'markdown', label: nameOf(path), hint: '', onLoad: (text) => { if (file.source) committed[file.source] ??= text; file.text = text; drawBar(); still(); }, onInput: (text) => { if (!fixed) change(text === file.text ? null : text); } });
        still();
      }
      function still() { const field = fixed && list.querySelector('textarea'); if (field) field.readOnly = true; }
      // A picture as it is, and of what is too much for an editor only its size
      function far(path, file) {
        const wait = T.el(html`<div class="flex h-full items-center justify-center p-6 text-center text-xs text-base-500 dark:text-base-400"><div class="flex flex-col items-center gap-2" data-far>${isPicture(path) ? T.icon('spinner', 'size-4') : html`<p>${file.size > HUGE ? `${bytes(file.size)} is too much for this preview` : 'Preview not available'}</p><p>Download brings all of it.</p>`}</div></div>`), inside = wait.firstElementChild;
        list.replaceChildren(wait);
        if (isPicture(path)) picture(path).then((url) => T.fill(inside, html`<img src="${url}" alt="${nameOf(path)}" style="max-width: 100%; max-height: 62dvh">`), () => T.fill(inside, 'GitHub didn’t answer, so the file isn’t here yet.'));
      }
      function save() { const file = all[nav.file]; file.text = draft; file.at = Date.now(); draft = null; T.save(); gitNow(); drawBar(); if (nav.diff) showDiff(); T.toast('File saved'); }
      const free = (path) => { if (!(path in all) && !(path + '/' in all) && !(path.replace(/\/$/, '') in all)) return true; T.toast(`${nameOf(path)} already exists`, 'error'); return false; };
      function rename(path, now) {
        Object.keys(all).filter((p) => p === path || (isDir(path) && p.startsWith(path))).forEach((p) => { all[now + p.slice(path.length)] = all[p]; delete all[p]; });
        ((!fixed && st.clones[machine(name).id]) || []).forEach((one) => { if (isDir(path) && one.root.startsWith(path)) one.root = now + one.root.slice(path.length); });
        [nav.wide, nav.picked].forEach((set) => [...set].filter((p) => p === path || (isDir(path) && p.startsWith(path))).forEach((p) => { set.delete(p); set.add(now + p.slice(path.length)); }));
      }
      function named(field) {
        const n = nav.naming, text = field.value.trim().replace(/\//g, '');
        if (!n) return;
        nav.naming = null;
        if (text && n.path && text !== nameOf(n.path)) {
          const now = dirOf(n.path) + text + (isDir(n.path) ? '/' : '');
          if (free(now)) rename(n.path, now);
        } else if (text && !n.path && free(n.in + text)) all[n.in + text + (n.dir ? '/' : '')] = n.dir ? { at: Date.now() } : { at: Date.now(), text: '' };
        draw();
      }
      const start = (dir, isNew) => { if (dir !== nav.dir) nav.wide.add(dir); nav.naming = { in: dir, dir: isNew }; draw(); };
      async function take(list, dir) {
          for (const one of list) {
            const text = await one.text().catch(() => null), path = dir + (one.webkitRelativePath || one.name);
            if (text === null || text.includes('\0')) { T.toast(`${one.name}: this preview can only read files with text in them`, 'error'); continue; }
            path.split('/').slice(0, -1).forEach((_, i, parts) => { all[parts.slice(0, i + 1).join('/') + '/'] ||= { at: Date.now() }; });
            all[path] = { at: Date.now(), text };
          }
          T.save();
          if (box.isConnected) draw();
      }
      const upload = (folder) => T.openFiles((list) => take(list, nav.dir), { folder });
      async function download(path, some) {
        try {
          const whole = async (p) => { const file = all[p]; if (fixed && isBinary(p)) return T.latest(p, 'bytes'); const made = madeOf(p, { ...file, text: await textOf(file) }); return made instanceof Blob ? new Uint8Array(await made.arrayBuffer()) : made; };
          if (path && !isDir(path)) { const file = await whole(path); return T.saveFile(nameOf(path), new Blob([file])); }
          const paths = Object.keys(all).filter((p) => p.startsWith(path) && !isDir(p) && (!some || some.some((one) => p === one || (isDir(one) && p.startsWith(one))))), parts = [];
          if (paths.length > 20) T.toast('Preparing download...');
          for (let at = 0; at < paths.length; at += 12) parts.push(...await Promise.all(paths.slice(at, at + 12).map(async (p) => ({ path: p.slice(path.length), text: await whole(p) }))));
          T.saveFile((nameOf(path) || plain(name).replace(/ /g, '-')) + '.zip', T.zip(parts));
        } catch { T.toast('GitHub didn’t answer', 'error'); }
      }
      const sorted = (by, label) => ({ label, value: '', on: st.sort === by, run: () => { if (st.sort === by) st.asc = !st.asc; else Object.assign(st, { sort: by, asc: true }); draw(); } });
      const viewed = (as, label) => ({ label, icon: icon(as, 'size-3.5'), on: st.view === as, run: () => { st.view = as; draw(); } });
      const drop = (paths) => { Object.keys(all).filter((p) => paths.some((path) => p === path || (isDir(path) && p.startsWith(path)))).forEach((p) => delete all[p]); T.save(); again(); };
      const remove = (path) => T.confirm(`Delete ${nameOf(path)}?`, 'This action cannot be undone. Do you wish to continue?', () => drop([path]), again, 'Delete');
      const dropAll = () => { const paths = [...nav.picked]; T.confirm(`Delete ${paths.length} items?`, 'This action cannot be undone. Do you wish to continue?', () => { drop(paths); T.toast(`Deleted ${paths.length} of ${paths.length} items`); }, again, 'Delete'); };

      // ── Several at once (BulkActionBar.svelte): Ctrl or Shift and a click, or a frame around them ──

      const TICK = ['bg-base-100', 'border-base-400', 'text-base-700', 'dark:bg-base-700', 'dark:border-base-500', 'dark:text-base-200'];
      let last = null, band = null;
      const shownNow = () => [...list.querySelectorAll('[data-file]')].map((li) => li.dataset.file);
      function choose(path, range) {
        const rows = shownNow(), off = nav.picked.has(path), from = range && !off && rows.includes(last) ? rows.indexOf(last) : rows.indexOf(path), at = rows.indexOf(path);
        rows.slice(Math.min(from, at), Math.max(from, at) + 1).forEach((p) => (off ? nav.picked.delete(p) : nav.picked.add(p)));
        if (!range || last === null) last = path;
        mark();
      }
      function mark() {
        const n = nav.picked.size, modeOn = !!nav.many, two = [...nav.picked], can = n === 2 && !two.some(isDir), at = document.activeElement;
        list.querySelectorAll('[data-file]').forEach((li) => {
          const on = nav.picked.has(li.dataset.file), shape = li.firstElementChild, tick = li.querySelector('[data-tick]');
          (st.view === 'grid' ? ['bg-blue-50', 'dark:bg-blue-500/15'] : ['bg-base-100', 'dark:bg-base-0/8']).forEach((cls) => shape.classList.toggle(cls, on));
          if (tick && !on && !modeOn) tick.remove();
          else if (tick) { tick.setAttribute('aria-checked', String(on)); TICK.forEach((cls) => tick.classList.toggle(cls, on)); tick.firstElementChild.style.visibility = on ? '' : 'hidden'; }
          else if (on || modeOn) (li.querySelector('[data-open]') || shape).before(T.el(html`<button type="button" role="checkbox" aria-checked="${String(on)}" data-tick aria-label="Select ${nameOf(li.dataset.file)}" class="file-tick me-1.5 flex size-3 items-center justify-center rounded-[3px] border border-base-300 dark:border-base-600 ${on ? TICK.join(' ') : ''}"><span${T.raw(on ? '' : ' style="visibility: hidden"')}>${icon('check', 'size-2')}</span></button>`));
        });
        if (nav.file || nav.seek || !n) { bulk.textContent = ''; return; }
        const b = (sign, label, how, off) => html`<button type="button" class="flex h-5 w-5 items-center justify-center rounded transition-colors duration-100 text-base-400 dark:text-base-500 hover:text-base-600 dark:hover:text-base-300 disabled:opacity-30" data-bulk-do="${how}" data-tip="${label}" aria-label="${label}"${T.raw(off ? ' disabled' : '')}>${icon(sign, 'size-3')}</button>`;
        const held = bulk.contains(at) && at.dataset.bulkDo;
        T.fill(bulk, html`<div class="pointer-events-none absolute inset-x-0 flex justify-center px-2" style="bottom: 1rem"><div class="pointer-events-auto min-w-0 rounded-full bg-base-0 shadow-sm ring-1 ring-base-100 dark:bg-base-850 dark:ring-base-800"><div class="flex h-6 shrink-0 items-center gap-1 ps-3 pe-2" role="toolbar" aria-label="Selected files"><span class="text-[0.6875rem] font-normal text-base-600 dark:text-base-400 flex-1 truncate" role="status">${n} selected</span>${b('split', 'Compare', 'compare', !can)}${b('check', 'Select All', 'all')}${b('download', 'Download', 'download')}${b('trash', 'Delete', 'delete', fixed)}${b('x', 'Deselect', 'none')}</div></div></div>`);
        if (held) bulk.querySelector(`[data-bulk-do="${held}"]`).focus();
      }
      const BULK = {
        compare: () => compare(name, [...nav.picked], again), all: () => { shownNow().forEach((p) => nav.picked.add(p)); mark(); }, none: () => { nav.picked.clear(); nav.many = false; mark(); }, delete: dropAll,
        download: () => { const some = [...nav.picked]; if (some.length === 1 && !isDir(some[0])) download(some[0]); else download(nav.dir, some); },
      };
      T.on(bulk, 'click', '[data-bulk-do]', (hit) => BULK[hit.dataset.bulkDo]());
      function bandStep(e) {
        if (!band || e.pointerId !== band.id) return;
        // A finger has to rest first, or it scrolls the list
        if (!band.armed) { if (Math.hypot(e.clientX - band.x, e.clientY - band.y) > 5) bandEnd(); return; }
        if (!band.el && Math.hypot(e.clientX - band.x, e.clientY - band.y) < 5) return;
        const at = list.getBoundingClientRect(), k = (n, a, z) => Math.max(a, Math.min(z, n));
        if (!band.el) { band.el = T.el(html`<div class="file-band" aria-hidden="true"></div>`); document.body.append(band.el); list.setPointerCapture(band.id); }
        list.scrollTop += e.clientY < at.top + 24 ? -8 : e.clientY > at.bottom - 24 ? 8 : 0;
        const x = k(e.clientX, at.left, at.right), y = k(e.clientY, at.top, at.bottom), y0 = band.y + band.scroll - list.scrollTop, box1 = { left: Math.min(x, band.x), right: Math.max(x, band.x), top: Math.min(y, y0), bottom: Math.max(y, y0) };
        Object.assign(band.el.style, { left: box1.left + 'px', width: box1.right - box1.left + 'px', top: Math.max(at.top, box1.top) + 'px', height: Math.max(0, Math.min(at.bottom, box1.bottom) - Math.max(at.top, box1.top)) + 'px' });
        nav.picked = new Set(band.add ? band.was : []);
        list.querySelectorAll('[data-file]').forEach((li) => { const r = li.getBoundingClientRect(), p = li.dataset.file; if (r.left >= box1.right || r.right <= box1.left || r.top >= box1.bottom || r.bottom <= box1.top) return; if (band.turn && band.was.has(p)) nav.picked.delete(p); else nav.picked.add(p); });
        mark();
      }
      function bandEnd(back) { if (!band) return; clearTimeout(band.timer); if (back && band.el) { nav.picked = band.was; mark(); } if (band.el) band.el.remove(); band = null; window.removeEventListener('keydown', bandKey, true); }
      function bandKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); bandEnd(true); } }
      list.addEventListener('pointerdown', (e) => {
        if (band && !e.isPrimary) { bandEnd(true); return; }
        if (e.button || !e.isPrimary || !all || nav.file || nav.seek || nav.naming || e.target.closest('button, input, a, [draggable="true"]') || e.clientX >= list.getBoundingClientRect().left + list.clientWidth) return;
        const finger = e.pointerType === 'touch';
        if (!finger) e.preventDefault();
        band = { armed: !finger, id: e.pointerId, x: e.clientX, y: e.clientY, scroll: list.scrollTop, was: new Set(nav.picked), add: e.shiftKey || e.ctrlKey || e.metaKey, turn: e.ctrlKey || e.metaKey };
        if (finger) band.timer = setTimeout(() => { if (band) band.armed = true; }, 500);
        window.addEventListener('keydown', bandKey, true);
      });
      list.addEventListener('touchmove', (e) => { if (band && band.armed) e.preventDefault(); }, { passive: false });
      list.addEventListener('pointermove', bandStep);
      list.addEventListener('pointerup', () => bandEnd());
      list.addEventListener('pointercancel', () => bandEnd(true));

      // ── Moving: onto a folder, onto a part of the path above, or beside the rows into the open folder ──

      let moving = null, over = null, opening = 0;
      const MOVE = 'application/x-machine-file-move';
      function move(paths, dir) {
        const roots = paths.filter((p) => p in all && !paths.some((other) => other !== p && isDir(other) && p.startsWith(other)));
        let moved = 0;
        for (const p of roots) {
          const now = dir + nameOf(p) + (isDir(p) ? '/' : '');
          if (now === p || (isDir(p) && dir.startsWith(p)) || !free(now)) continue;
          rename(p, now);
          T.toast(`Moved ${nameOf(p)}`);
          moved++;
        }
        if (moved) { nav.picked.clear(); nav.many = false; draw(); }
      }
      const light = (el) => { if (over === el) return; clearTimeout(opening); if (over) over.classList.remove('file-over'); over = el; if (el) el.classList.add('file-over'); };
      // Where it would land: { dir, el }, with an element to light up
      function target(e) {
        const at = e.target.nodeType === 1 ? e.target : e.target.parentElement, crumb = at.closest('[data-dir]'), li = at.closest('[data-file]');
        if (crumb) return { dir: crumb.dataset.dir, el: crumb };
        if (nav.file || nav.seek || !list.contains(at)) return null;
        return li && isDir(li.dataset.file) ? { dir: li.dataset.file, el: li.firstElementChild, li } : { dir: nav.dir, el: null };
      }
      // The rows stay the ones they are: a drag ends when its own row is drawn anew
      function unfoldNow(li) {
        const path = li.dataset.file, fold = li.querySelector('[data-wide]');
        if (!fold || nav.wide.has(path)) return;
        nav.wide.add(path);
        T.fill(fold, icon('down', 'size-3'));
        fold.setAttribute('aria-label', 'Collapse');
        const more1 = T.el(html`<ul>${branch(path, (parseInt(fold.style.marginInlineStart) - 8) / 16 + 1)}</ul>`).children;
        li.after(...more1);
        mark();
        gitMarks();
      }
      list.addEventListener('dragstart', (e) => {
        const li = e.target.closest && e.target.closest('[data-file]');
        if (!li) return;
        // The browser's own drag, which some start under a finger too
        if (fixed || (finger1 && e.isTrusted)) { e.preventDefault(); return; }
        const path = li.dataset.file;
        unglance();
        moving = nav.picked.has(path) ? [...nav.picked] : [path];
        e.dataTransfer.setData(MOVE, JSON.stringify({ paths: moving }));
        e.dataTransfer.effectAllowed = 'move';
        if (moving.length > 1 && e.isTrusted) { const load = T.el(html`<div class="file-load">${moving.length} items</div>`); document.body.append(load); e.dataTransfer.setDragImage(load, 0, 0); requestAnimationFrame(() => load.remove()); }
      });
      list.addEventListener('dragend', () => { moving = null; light(null); });
      // Chrome says dragover from the second move over an element on. A quick drop comes before that
      ['dragenter', 'dragover'].forEach((type) => box.addEventListener(type, (e) => {
        const files1 = e.dataTransfer.types.includes('Files'), to1 = (moving || files1) && all && !fixed && target(e);
        if (!to1 || (files1 && nav.file)) { light(null); if (type === 'dragover') T.cover(); return; }
        e.preventDefault();
        e.stopPropagation();
        if (files1) { const at = list.getBoundingClientRect(); T.cover({ left: at.left, top: at.top, right: at.right, bottom: at.bottom }, 'box-upload-tray', 'Drop to upload'); return; }
        const isNew = over !== to1.el;
        light(to1.el);
        if (isNew && to1.li && st.view === 'list') opening = setTimeout(() => { if (moving) unfoldNow(to1.li); }, 600);
      }));
      box.addEventListener('dragleave', (e) => { if (!e.relatedTarget || !box.contains(e.relatedTarget)) light(null); });
      box.addEventListener('drop', (e) => {
        const to1 = all && !fixed && target(e), paths = moving;
        light(null);
        moving = null;
        if (!to1 || (!paths && (nav.file || !e.dataTransfer.files.length))) return;
        e.preventDefault();
        e.stopPropagation();
        T.cover();
        if (paths) move(paths, to1.dir); else take([...e.dataTransfer.files], nav.dir);
      });

      // ── The marks of Git: a color for the name, and how many lines came and went ──

      let git = new Map(), asked = false;
      function gitNow() {
        const { out, missing } = gitStatus(name);
        git = out;
        if (!missing.length || asked) return;
        asked = true;
        Promise.all(missing.map((file) => textOf(file).then((text) => { if (file.edit && file.text === undefined) file.text = text; }))).then(() => { if (!box.isConnected) return; gitNow(); if (draft === null || nav.file) drawBar(); if (!nav.file) { sizes.clear(); gitMarks(); } else if (nav.diff) showDiff(); }, () => {});
      }
      function gitMarks() {
        list.querySelectorAll('[data-file]').forEach((li) => {
          const path = li.dataset.file, one = git.get(path), called = li.querySelector('[data-called]'), old = li.querySelector('[data-git]');
          if (old) old.remove();
          if (!called) return;
          Object.values(MARKS).forEach(([, , cls]) => called.classList.remove(...cls.split(' ')));
          ['text-base-800', 'dark:text-base-200'].forEach((cls) => called.classList.toggle(cls, !one));
          if (!one) return;
          const [sign, label, color] = MARKS[one.status], says = `${isDir(path) ? `Contains ${label}` : label} · Unstaged changes`;
          called.classList.add(...color.split(' '));
          const mark1 = T.el(html`<span role="img" data-git="${sign}" aria-label="${says}" title="${says}" class="flex shrink-0 items-center gap-1 text-[0.625rem] font-mono font-medium ${st.view === 'grid' ? 'mx-0.5' : 'mx-1'}">${isDir(path) ? html`<span class="size-1.5 rounded-full bg-current ${color}"></span>` : one.binary || one.add === undefined ? html`<span class="${color}">${sign}</span>` : html`<span class="text-green-600 dark:text-green-400">+${one.add}</span><span class="text-red-500 dark:text-red-400">-${one.del}</span>`}</span>`);
          if (st.view === 'grid') called.nextElementSibling.prepend(mark1); else called.after(mark1);
        });
      }
      // The file itself stays below, with what was typed into it
      const hideDiff = () => { const now = list.querySelector('[data-changes-of]'); if (now) now.remove(); [...list.children].forEach((el) => { el.style.display = ''; }); };
      function showDiff() {
        hideDiff();
        hush();
        const one = git.get(nav.file), file = all[nav.file];
        [...list.children].forEach((el) => { el.style.display = 'none'; });
        const place = T.el(html`<div class="flex h-full min-h-0 flex-col text-xs text-base-600 dark:text-base-400" role="region" aria-label="File changes" data-changes-of></div>`), note = (text) => html`<div class="flex h-full items-center justify-center p-3 text-center text-xs text-base-400">${text}</div>`;
        list.append(place);
        if (!one) T.fill(place, note('No changes'));
        else if (one.binary) T.fill(place, note('Binary file changed'));
        else if (one.add === undefined) T.fill(place, note(T.icon('spinner', 'size-4')));
        else T.fill(place, diffOf(one.source ? wordsIn('', committed[one.source]) : [], wordsIn('', file.text)).lines || note('No changes'));
      }

      // ── The same with a finger: it rests on a row for half a second, which selects it, and pulls it along then ──

      let finger1 = null;
      function touchEnd() {
        if (!finger1) return;
        const f = finger1;
        clearTimeout(f.timer);
        cancelAnimationFrame(f.frame);
        if (f.ghost) f.ghost.remove();
        finger1 = null;
        moving = null;
        light(null);
        document.removeEventListener('touchmove', touchMove);
        document.removeEventListener('touchstart', touchMore);
        document.removeEventListener('touchend', touchUp);
        document.removeEventListener('touchcancel', touchEnd);
        window.removeEventListener('blur', touchEnd);
      }
      // What a mouse would say, so that every place takes a drop in one way
      const says = (el, type, f) => !!el && el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: f.load, clientX: f.at.clientX, clientY: f.at.clientY })) === false;
      function touchStep() {
        const f = finger1;
        if (!f || !f.ghost) return;
        f.ghost.style.transform = `translate(${f.at.clientX + 12}px, ${f.at.clientY + 12}px)`;
        const now = document.elementFromPoint(f.at.clientX, f.at.clientY);
        if (now !== f.over) { says(f.over, 'dragleave', f); f.over = now; says(now, 'dragenter', f); }
        f.taken = says(now, 'dragover', f);
        const edge = list.getBoundingClientRect();
        if (now && list.contains(now)) list.scrollTop += f.at.clientY < edge.top + 28 ? -6 : f.at.clientY > edge.bottom - 28 ? 6 : 0;
        f.frame = requestAnimationFrame(touchStep);
      }
      function touchMove(e) {
        const f = finger1;
        if (!f || e.touches.length !== 1) { touchEnd(); return; }
        f.at = e.touches[0];
        const far1 = Math.hypot(f.at.clientX - f.from.clientX, f.at.clientY - f.from.clientY) > 8;
        if (!f.held) { if (far1) touchEnd(); return; }
        e.preventDefault();
        if (f.ghost || !far1 || fixed) return;
        f.load = new DataTransfer();
        if (says(f.row, 'dragstart', f) || !moving) { touchEnd(); return; }
        f.ghost = T.el(html`<div class="file-ghost">${moving.length > 1 ? `${moving.length} items` : nameOf(moving[0])}</div>`);
        document.body.append(f.ghost);
        touchStep();
      }
      function touchUp(e) {
        const f = finger1;
        if (!f) return;
        if (f.held && e.cancelable) e.preventDefault();
        if (f.ghost) { f.at = e.changedTouches[0] || f.at; cancelAnimationFrame(f.frame); touchStep(); if (f.taken) says(f.over, 'drop', f); }
        touchEnd();
      }
      function touchMore(e) { if (e.touches.length > 1) touchEnd(); }
      list.addEventListener('touchstart', (e) => {
        touchEnd();
        const row1 = e.target.closest('[data-open]');
        if (!row1 || e.touches.length !== 1) return;
        const f = finger1 = { row: row1, from: e.touches[0], at: e.touches[0], held: false };
        f.timer = setTimeout(() => { f.held = true; unglance(); nav.many = true; const path = row1.closest('[data-file]').dataset.file; if (nav.picked.has(path)) mark(); else choose(path); }, 500);
        document.addEventListener('touchmove', touchMove, { passive: false });
        document.addEventListener('touchstart', touchMore, { passive: true });
        document.addEventListener('touchend', touchUp, { passive: false });
        document.addEventListener('touchcancel', touchEnd);
        window.addEventListener('blur', touchEnd);
      }, { passive: true });
      list.addEventListener('contextmenu', (e) => { if (finger1 || (band && band.timer)) e.preventDefault(); });

      // ── A look at a file while the mouse rests on it (FileHoverPreview.svelte) ──

      let glanceSoon = 0, glanced = null;
      function unglance() { clearTimeout(glanceSoon); if (glanced) glanced.remove(); glanced = null; }
      function glance(hit) {
        const path = hit.closest('[data-file]').dataset.file, file = all[path], size = file && sizeNow(path, file);
        if (!file || !hit.isConnected || moving || band || document.querySelector('.tdp-menu:not([hidden])')) return;
        const shape = glanced = T.el(html`<div class="owui file-glance rounded-2xl bg-base-0 text-base-900 ring-1 ring-base-1000/5 dark:bg-base-850 dark:text-base-100 dark:ring-base-0/10 shadow-lg" role="tooltip" aria-label="File preview"><div class="flex items-center gap-1.5 border-b border-base-50/60 px-2 py-1.5 dark:border-base-800/25">${tone(path)}<div class="min-w-0 flex-1 truncate text-xs font-normal leading-4">${nameOf(path)}</div>${size !== null && html`<span class="shrink-0 text-[0.625rem] text-base-500 dark:text-base-400">${bytes(size)}</span>`}</div><div class="h-60 overflow-hidden text-xs" inert data-inside></div></div>`), inside = shape.querySelector('[data-inside]');
        const end = endOf(path);
        document.body.append(shape);
        if (end === 'pptx') slides(inside, file, { slide: 0, zoom: 1 });
        else if (end === 'xlsx') T.fill(inside, html`<div class="p-2"><table>${sheetsOf(file.text)[0].rows.slice(0, 16).map((cells) => html`<tr>${cells.map((cell) => html`<td>${cell}</td>`)}</tr>`)}</table></div>`);
        else if (isOffice(path)) paper(inside, file, end, { zoom: 0.36 });
        else if (fixed && (isBinary(path) || file.size > 2e5)) { if (isPicture(path)) picture(path).then((url) => T.fill(inside, html`<div class="flex h-full items-center justify-center p-2"><img src="${url}" alt="" style="max-width: 100%; max-height: 100%"></div>`), () => {}); else T.fill(inside, html`<div class="px-3 py-4 text-xs text-base-500 dark:text-base-400">Preview not available</div>`); }
        else textOf(file).then((text) => { if (!inside.isConnected) return; const first = text.slice(0, 2400); T.fill(inside, /^(md|markdown)$/.test(end) ? html`<div class="input-prose p-2 text-xs">${T.raw(T.library.toHtml(simple(first)))}</div>` : html`<pre class="p-2 font-mono text-[0.625rem] leading-4">${first}</pre>`); inside.querySelectorAll('img').forEach((img) => img.remove()); }, () => T.fill(inside, html`<div class="px-3 py-4 text-xs text-base-500 dark:text-base-400">Preview not available</div>`));
        const at = hit.getBoundingClientRect(), size1 = shape.getBoundingClientRect();
        shape.style.left = Math.max(12, Math.min(innerWidth - size1.width - 12, at.left + at.width / 2 - size1.width / 2)) + 'px';
        shape.style.top = (at.top - size1.height - 12 >= 8 ? at.top - size1.height - 12 : Math.min(innerHeight - size1.height - 8, at.bottom + 12)) + 'px';
      }
      T.on(list, 'pointerover', '[data-open]', (hit, e) => {
        if (e.pointerType !== 'mouse' || hit.contains(e.relatedTarget)) return;
        unglance();
        if (!isDir(hit.closest('[data-file]').dataset.file)) glanceSoon = setTimeout(() => glance(hit), 300);
      });
      T.on(list, 'pointerout', '[data-open]', (hit, e) => { if (!hit.contains(e.relatedTarget)) unglance(); });
      ['pointerdown', 'scroll'].forEach((type) => list.addEventListener(type, unglance, true));
      next.unglance = unglance;
      const HOW = {
        back: () => { if (draft !== null) return leave((inner) => inner.to(dirOf(nav.file))); const at = nav.back.pop(); nav.next.push(where()); to(at.file || at.dir, true); },
        next: () => { const at = nav.next.pop(); nav.back.push(where()); to(at.file || at.dir, true); },
        refresh: () => { if (fixed) sizes.clear(); if (draft === null) draw(); },
        rich: () => { if (draft === null) { nav.raw = false; draw(); } else T.toast('Save the file first', 'error'); }, raw: () => { nav.raw = true; draw(); },
        copy: () => textOf(all[nav.file]).then((text) => T.copy(draft ?? text)), download: () => download(nav.file), save,
        diff: () => { nav.diff = !nav.diff; if (nav.diff) showDiff(); else hideDiff(); drawBar(); },
        look: (hit) => T.menu(hit, diffMenu(() => { showDiff(); drawBar(); })),
        seek: () => { nav.seek = nav.seek === null ? '' : null; draw(); const field = seek.querySelector('input'); field.value = ''; if (nav.seek !== null) field.focus(); },
        sort: (hit) => T.menu(hit, [sorted('name', 'Name'), sorted('size', 'Size'), sorted('date', 'Date Modified')]),
        more: (hit) => T.menu(hit, [...(fixed ? [] : [{ label: 'New File', icon: icon('page', 'size-3.5'), run: () => start(nav.dir, false) }, { label: 'New Folder', icon: icon('newdir', 'size-3.5'), run: () => start(nav.dir, true) }, { label: 'Upload', icon: icon('upload', 'size-3.5'), run: () => upload() }, { label: 'Upload Folder', icon: icon('upload', 'size-3.5'), run: () => upload(true) }]), { label: 'Download', icon: icon('tray', 'size-3.5'), run: () => download(nav.dir) },
          { label: st.hidden ? 'Hide Hidden Files' : 'Show Hidden Files', icon: icon('eye', 'size-3.5'), run: () => { st.hidden = !st.hidden; draw(); } }, '-', viewed('grid', 'Grid view'), viewed('list', 'List view')]),
      };
      T.on(box, 'click', '[data-close]', () => leave(() => T.closeModal()));
      T.on(bar, 'click', '[data-how]', (hit) => HOW[hit.dataset.how](hit));
      T.on(bar, 'click', '[data-dir]', (hit) => to(hit.dataset.dir));
      T.on(list, 'click', '[data-hit]', (hit) => to(hit.dataset.hit));
      T.on(list, 'click', '[data-wide]', (hit) => { const path = hit.closest('[data-file]').dataset.file; if (!nav.wide.delete(path)) nav.wide.add(path); draw(); });
      T.on(list, 'click', '[data-open]', (hit, e) => { const path = hit.closest('[data-file]').dataset.file; if (e.ctrlKey || e.metaKey || e.shiftKey || nav.many) choose(path, e.shiftKey); else to(path); });
      T.on(list, 'click', '[data-tick]', (hit, e) => choose(hit.closest('[data-file]').dataset.file, e.shiftKey));
      T.on(list, 'click', '[data-row-more]', (hit) => {
        const path = hit.closest('[data-file]').dataset.file, isIn = isDir(path), r = (label, sign, run, danger) => ({ label, icon: icon(sign, 'size-3.5'), run, danger });
        T.menu(hit, [...(isIn ? [...(fixed ? [] : [r('New Folder', 'newdir', () => start(path, true)), r('New File', 'page', () => start(path, false)), '-']), r('Open Folder', 'folder', () => to(path)), ...(st.view === 'list' ? [r(nav.wide.has(path) ? 'Collapse' : 'Expand', nav.wide.has(path) ? 'down' : 'next', () => { if (!nav.wide.delete(path)) nav.wide.add(path); draw(); })] : [])] : [r('Open', 'eye', () => to(path)), r('Download', 'tray', () => download(path)), r('Select for Compare', 'split', () => { st.beside = [name, path]; }), ...(st.beside && st.beside[0] === name && st.beside[1] !== path && st.beside[1] in all ? [r('Compare with Selected', 'split', () => compare(name, [st.beside[1], path], again))] : [])]),
          r('Copy Path', 'copy', () => T.copy('/home/user/' + path, 'Path copied')), ...(fixed ? [] : [r('Rename', 'pencil', () => { nav.naming = { path, dir: isIn }; draw(); }), r('Delete', 'trash', () => remove(path))])]);
      });
      list.addEventListener('keydown', (e) => { if (!e.target.matches('[data-naming]')) return; if (e.key === 'Enter') { e.preventDefault(); named(e.target); } });
      list.addEventListener('focusout', (e) => { if (e.target.matches('[data-naming]') && e.target.isConnected) named(e.target); });
      seek.addEventListener('input', (e) => { nav.seek = e.target.value; drawList(); });
      box.addEventListener('keydown', (e) => { if (e.key === 's' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (draft !== null) save(); } });
      Object.assign(next, { escape(field) { if (field.matches('[data-naming]')) { nav.naming = null; draw(); } else if (field.matches('[data-value]')) view.back(); else HOW.seek(); }, clear() { if (!nav.picked.size && !nav.many) return false; nav.picked.clear(); nav.many = false; mark(); return true; }, after: (then) => then({ to: (path) => { nav.back.push({ dir: '', file: null }); to(path, true); } }), typed(text) { draft = text; nav.raw = true; drawList(); if (code) code.set(text); else if (view.sheet) view.sheet(text); drawBar(); } });
      if (nav.file && !was.back) nav.back.push({ dir: nav.dir, file: null });
      if (!all) {
        drawList();
        const isHere = () => (host ? box.isConnected : view === next);
        if (fixed) readRepo().then(() => { if (isHere()) files(name, open, was, host); }, () => {
          if (!isHere()) return;
          T.fill(list, nothing(html`<p role="alert">GitHub didn’t answer, so the files aren’t here yet.</p><button type="button" class="mt-2 underline underline-offset-2" data-again>Try again</button>`));
          list.querySelector('[data-again]').addEventListener('click', () => files(name, open, was, host));
        });
        return;
      }
      draw();
      if (!host) return;
      list.addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.matches('[data-naming]')) { nav.naming = null; draw(); } });
      box.addEventListener('files-shown', () => { if (draft !== null || nav.naming) return; if ((nav.file && !(nav.file in all)) || (nav.dir && !(nav.dir in all))) to(nav.file || nav.dir, true); else draw(); });
    }

    // ── Documents and what was said in them (CommentFilePreview.svelte) ──

    // The few things of Markdown that the documents in here are written with
    function blocks(text) {
      const out = [];
      for (const line of text.split('\n')) {
        const [, mark, rest] = /^(#{1,2} |- |\d+\. |)(.*)$/.exec(line), kind = !mark ? 'p' : mark[0] === '#' ? 'h' + mark.trim().length : mark === '- ' ? 'li' : 'ol';
        if (rest.trim()) out.push({ kind, text: rest.trim() });
      }
      return out;
    }
    const sheetsOf = (text) => text.split(/^# /m).slice(1).map((part) => { const [title, ...lines] = part.split('\n'); return { title: title.trim(), rows: lines.filter((l) => /^\|(?!-)/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((cell) => cell.trim())) }; });
    const sheetText = (sheets) => sheets.map(({ title, rows }) => `# ${title}\n\n${rows.map((row, i) => `| ${row.map((cell) => cell.replace(/[|\n]/g, ' ')).join(' | ')} |${i ? '' : `\n|${row.map(() => '---|').join('')}`}`).join('\n')}\n`).join('\n');
    const letter = (i) => String.fromCharCode(65 + i);
    const isNumber = (text) => /^-?\d+(\.\d+)?$/.test(text);

    let card = null, cardTimer = 0;
    // Its passage scrolled away, or stands on a tab that isn't shown any more
    const inSight = new IntersectionObserver((seen) => { if (card && seen.some((one) => one.target === card.over && !one.isIntersecting)) hush(); });
    const hush = () => { clearTimeout(cardTimer); inSight.disconnect(); if (card) card.remove(); card = null; };
    document.addEventListener('pointerdown', (e) => { if (card && !card.contains(e.target) && !card.over.contains(e.target)) hush(); }, true);
    window.addEventListener('blur', () => hush());
    const later = () => { clearTimeout(cardTimer); cardTimer = setTimeout(() => { if (card && !card.held) hush(); }, 200); };
    const day = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    function reveal(over, thread, held) {
      clearTimeout(cardTimer);
      if (card && card.over === over) { card.held ||= held; return; }
      hush();
      card = T.el(html`<div class="owui"><div role="dialog" aria-label="Comment" style="z-index: 10001" class="doc-card fixed w-72 max-w-[calc(100vw-1rem)] max-h-[50vh] overflow-y-auto rounded-2xl bg-base-0 px-3 py-2 text-[0.8125rem] font-normal leading-5 text-base-900 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.55)] ring-1 ring-base-1000/5 dark:bg-base-850 dark:text-base-100 dark:ring-base-0/10"><button type="button" class="absolute end-2 top-2 flex h-5 w-5 items-center justify-center rounded text-base-400 hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Close comment">${icon('x', 'size-3')}</button>${[thread, ...thread.replies].map((c) => html`<div class="part"><div class="pe-6 text-xs font-medium">${T.who(c.who)}</div><div class="text-[11px] leading-4 text-base-500 dark:text-base-400">${day(c.at)}</div><p class="mt-1.5 whitespace-pre-wrap break-words text-[0.8125rem] leading-5">${c.text}</p></div>`)}</div></div>`);
      Object.assign(card, { over, held });
      document.body.append(card);
      inSight.observe(over);
      const shape = card.firstElementChild, at = over.getBoundingClientRect(), size = shape.getBoundingClientRect();
      shape.style.left = Math.max(8, Math.min(at.left, innerWidth - size.width - 8)) + 'px';
      shape.style.top = (at.bottom + 6 + size.height < innerHeight ? at.bottom + 6 : Math.max(8, at.top - size.height - 6)) + 'px';
      card.addEventListener('mouseenter', () => clearTimeout(cardTimer));
      card.addEventListener('mouseleave', later);
      card.querySelector('button').addEventListener('click', hush);
    }
    // In a document they are marked passages, in a sheet the corner of a cell
    function sayers(root, selector, threadOf) {
      const over = (held) => (hit) => { const thread = threadOf(hit); if (thread) reveal(hit, thread, held); };
      T.on(root, 'mouseover', selector, over(false));
      T.on(root, 'mouseout', selector, later);
      T.on(root, 'focusin', selector, over(false));
      T.on(root, 'click', selector, over(true));
      root.addEventListener('scroll', hush, true);
    }
    // Escape closes one thing at a time: a card, a name or a cell that is being written, then the window
    const D = window.__tdpDialogs, escape = D.escape;
    D.escape = () => {
      const field = document.activeElement, on = view && field && field.matches('.machine-files input');
      if (card) { hush(); return true; }
      if (on && view.escape) { view.escape(field); return true; }
      if (view && view.clear && view.clear()) return true;
      return !!escape && escape();
    };

    function paper(root, file, kind, nav) {
      const comments = file.comments || [], marked = (text) => { const c = comments.findIndex((one) => text.includes(one.quote)); if (c < 0) return text; const at = text.indexOf(comments[c].quote); return html`${marked(text.slice(0, at))}<span class="doc-said" data-said="${c}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Comment by ${comments[c].who}: ${comments[c].quote}">${comments[c].quote}</span>${marked(text.slice(at + comments[c].quote.length))}`; };
      const parts = [];
      blocks(file.text).forEach((b) => { const last = parts.at(-1); if (/^(li|ol)$/.test(b.kind) && last && last.kind === b.kind) last.rows.push(b.text); else parts.push({ ...b, rows: [b.text] }); });
      const TAG = { h1: ['<h1>', '</h1>'], h2: ['<h2>', '</h2>'], p: ['<p>', '</p>'] };
      T.fill(root, html`<div class="relative h-full"><div class="doc-desk" tabindex="0" aria-label="Document"><div class="doc-paper ${kind}" style="--zoom: ${nav.zoom}">${parts.map((p) => (TAG[p.kind] ? html`${T.raw(TAG[p.kind][0])}${marked(p.text)}${T.raw(TAG[p.kind][1])}` : html`${T.raw(p.kind === 'li' ? '<ul>' : '<ol>')}${p.rows.map((text) => html`<li>${marked(text)}</li>`)}${T.raw(p.kind === 'li' ? '</ul>' : '</ol>')}`))}</div></div><div class="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-0.5 rounded-lg bg-base-0/90 dark:bg-base-850/90 shadow-lg border border-base-200/60 dark:border-base-800 px-1 text-base-500 dark:text-base-400"><button type="button" class="h-7 px-2" aria-label="Zoom out" data-zoom="-0.1">−</button><button type="button" class="h-7 px-1.5 text-[0.6875rem]" aria-label="Reset zoom" data-zoom="0"></button><button type="button" class="h-7 px-2" aria-label="Zoom in" data-zoom="0.1">+</button></div></div>`);
      const label = root.querySelector('[data-zoom="0"]'), set = () => { root.querySelector('.doc-paper').style.setProperty('--zoom', nav.zoom); label.textContent = Math.round(nav.zoom * 100) + '%'; };
      T.on(root.firstElementChild, 'click', '[data-zoom]', (hit) => { hush(); const by = Number(hit.dataset.zoom); nav.zoom = by ? Math.min(3, Math.max(0.3, nav.zoom + by)) : 1; set(); });
      set();
      sayers(root.firstElementChild, '[data-said]', (hit) => comments[hit.dataset.said]);
    }

    function sheet(root, file, nav, change) {
      let sheets = sheetsOf(file.text), at = 'A1';
      const saidOn = (cell) => (file.comments || []).find((c) => c.quote === `${sheets[nav.sheet].title}!${cell}`), spot = (cell) => [Number(cell.slice(1)) - 1, cell.charCodeAt(0) - 65];
      T.fill(root, html`<div class="flex h-full min-h-0 flex-col"><div class="sheet-line border-b border-base-100/40 dark:border-base-800/25"><output data-at></output><i>fx</i><input data-value aria-label="Cell value" autocomplete="off"></div><div class="sheet-view" tabindex="-1"></div><div class="flex shrink-0 items-center gap-2 p-1.5"><div class="flex min-w-0 flex-1 items-center gap-1 overflow-auto" role="tablist" aria-label="Worksheets" data-sheets></div><span class="text-[0.625rem] text-base-400 dark:text-base-500" data-used></span></div></div>`);
      const grid = root.querySelector('.sheet-view'), field = root.querySelector('[data-value]'), frame = root.firstElementChild;
      function pick(cell, focus) {
        at = cell;
        grid.querySelectorAll('td').forEach((td) => { const is = td.dataset.cell === at; td.setAttribute('aria-selected', String(is)); td.tabIndex = is ? 0 : -1; if (is && focus) td.focus(); });
        const [r, c] = spot(at);
        root.querySelector('[data-at]').textContent = at;
        field.value = (sheets[nav.sheet].rows[r] || [])[c] || '';
      }
      function draw() {
        const { rows } = sheets[nav.sheet], wide = Math.max(...rows.map((row) => row.length)), cols = Math.max(wide + 1, 7), n = Math.max(rows.length + 4, 14), long = (c) => Math.max(70, 20 + 7 * Math.max(...rows.map((row) => (row[c] || '').length)));
        T.fill(grid, html`<table role="grid"><colgroup><col style="width: 40px">${Array.from({ length: cols }, (_, c) => html`<col style="width: ${c < wide ? long(c) : 80}px">`)}</colgroup><thead><tr><th></th>${Array.from({ length: cols }, (_, c) => html`<th>${letter(c)}</th>`)}</tr></thead><tbody>${Array.from({ length: n }, (_, r) => html`<tr><th>${r + 1}</th>${Array.from({ length: cols }, (_, c) => { const cell = letter(c) + (r + 1), text = (rows[r] || [])[c] || '', said = saidOn(cell); return html`<td role="gridcell" data-cell="${cell}" class="${isNumber(text) ? 'number' : ''}"${T.raw(said ? ' aria-haspopup="dialog"' : '')}>${text}${said && html`<span class="said" aria-hidden="true">◥</span>`}</td>`; })}</tr>`)}</tbody></table>`);
        T.fill(root.querySelector('[data-sheets]'), sheets.map(({ title }, i) => html`<button type="button" role="tab" data-sheet="${i}" aria-selected="${String(i === nav.sheet)}" class="shrink-0 px-2 py-1 text-xs rounded-md ${i === nav.sheet ? 'bg-base-100/40 dark:bg-base-800/25 text-base-700 dark:text-base-200' : 'text-base-500 dark:text-base-400'}">${title}</button>`));
        root.querySelector('[data-used]').textContent = `Used range: A1:${letter(wide - 1)}${rows.length}`;
        pick(at);
      }
      function write(text) {
        const [r, c] = spot(at), rows = sheets[nav.sheet].rows;
        if (((rows[r] || [])[c] || '') === text) return;
        while (rows.length <= r) rows.push([]);
        const wide = Math.max(c + 1, ...rows.map((row) => row.length));
        rows.forEach((row) => { while (row.length < wide) row.push(''); });
        rows[r][c] = text;
        const all = sheetText(sheets);
        change(all === sheetText(sheetsOf(file.text)) ? null : all);
        draw();
      }
      T.on(frame, 'click', '[data-sheet]', (hit) => { hush(); nav.sheet = Number(hit.dataset.sheet); at = 'A1'; draw(); });
      T.on(grid, 'click', 'td', (hit) => pick(hit.dataset.cell, true));
      T.on(grid, 'dblclick', 'td', () => { field.focus(); field.select(); });
      grid.addEventListener('keydown', (e) => {
        const by = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key], [r, c] = spot(at);
        if (by) { const to = letter(Math.max(0, c + by[1])) + Math.max(1, r + 1 + by[0]); if (grid.querySelector(`[data-cell="${to}"]`)) { e.preventDefault(); pick(to, true); } }
        else if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); field.focus(); field.select(); }
        else if (e.key === 'Delete') write('');
      });
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); write(field.value.trim()); pick(at, true); } });
      field.addEventListener('change', () => write(field.value.trim()));
      sayers(frame, 'td', (hit) => saidOn(hit.dataset.cell));
      if (view) view.back = () => pick(at, true);
      if (view) view.sheet = (text) => { sheets = sheetsOf(text); draw(); };
      draw();
    }

    // ── Slides (common/PptxPreview.svelte) ──

    const slidesOf = (text) => text.split(/^# /m).slice(1).map((part) => { const at = part.indexOf('\n'), rows = blocks(at < 0 ? '' : part.slice(at)); return { title: (at < 0 ? part : part.slice(0, at)).trim(), rows }; });
    function slides(root, file, nav) {
      const all = slidesOf(file.text), comments = file.comments || [];
      const marked = (text) => { const c = comments.findIndex((one) => text.includes(one.quote)); if (c < 0) return text; const end = text.indexOf(comments[c].quote) + comments[c].quote.length; return html`${text.slice(0, end)}<span class="slide-said"><button type="button" data-said="${c}" aria-haspopup="dialog" class="flex size-5 items-center justify-center rounded bg-base-0/95 text-base-500 hover:text-base-700 shadow-sm ring-1 ring-base-1000/5 dark:bg-base-850/95 dark:text-base-300" aria-label="Comment: ${comments[c].who}">${icon('said', 'size-3')}</button></span>${text.slice(end)}`; };
      // The small ones are buttons, and there is no button in a button
      const face = ({ title, rows }, i, said = (text) => text) => { const kind = rows[0] && rows[0].kind, body = rows.map((b) => (kind === 'p' ? html`<p>${said(b.text)}</p>` : html`<li>${said(b.text)}</li>`)); return html`<div class="slide-face ${i ? '' : 'first'}"><h1>${said(title)}</h1>${kind === 'ol' ? html`<ol>${body}</ol>` : kind === 'li' ? html`<ul>${body}</ul>` : body}</div>`; };
      const b = 'shrink-0 min-w-7 h-7 inline-flex items-center justify-center p-1.5 rounded-md hover:bg-base-100 dark:hover:bg-base-800 transition text-base-500 dark:text-base-400 disabled:opacity-30';
      T.fill(root, html`<div class="slides" tabindex="0" role="application" aria-label="Slide preview"><aside class="slides-list scrollbar-thin border-r border-base-50 dark:border-base-850/30" aria-label="Slides">${all.map((one, i) => html`<button type="button" data-slide="${i}" class="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-2 w-full mb-3 p-0 text-left" aria-label="Slide ${i + 1}"><span class="pt-1.5 text-[0.6875rem] font-medium text-right text-base-400 dark:text-base-500">${i + 1}</span><span class="slide block" inert>${face(one, i)}</span></button>`)}</aside><section class="slides-stage"><div class="slide" data-stage></div></section><div class="slides-bar absolute bottom-3 -translate-x-1/2 z-10 flex items-center gap-0.5 rounded-lg bg-base-0/90 dark:bg-base-850/90 shadow-lg border border-base-200/60 dark:border-base-800 px-1 py-0.5" style="left: calc(9rem + (100% - 9rem) / 2)"><button type="button" class="${b}" data-step="-1" aria-label="Previous slide">${icon('back', 'size-3.5')}</button><span class="shrink-0 min-w-12 text-center text-[0.6875rem] text-base-500 dark:text-base-400 tabular-nums" data-at></span><button type="button" class="${b}" data-step="1" aria-label="Next slide">${icon('next', 'size-3.5')}</button><button type="button" class="${b}" data-zoom="-0.25" aria-label="Zoom out">−</button><button type="button" class="${b} min-w-12 text-[0.6875rem]" data-zoom="0" aria-label="Reset zoom"></button><button type="button" class="${b}" data-zoom="0.25" aria-label="Zoom in">+</button></div></div>`);
      const box = root.firstElementChild, stage = box.querySelector('[data-stage]');
      function set() {
        hush();
        T.fill(stage, face(all[nav.slide], nav.slide, marked));
        stage.style.setProperty('--zoom', nav.zoom);
        box.querySelector('[data-at]').textContent = `${nav.slide + 1} / ${all.length}`;
        box.querySelector('[data-zoom="0"]').textContent = Math.round(nav.zoom * 100) + '%';
        box.querySelectorAll('[data-slide]').forEach((el, i) => { el.toggleAttribute('aria-current', i === nav.slide); if (i === nav.slide) el.setAttribute('aria-current', 'true'); el.lastElementChild.style.opacity = i === nav.slide ? 1 : 0.55; });
        box.querySelector('[data-step="-1"]').disabled = !nav.slide;
        box.querySelector('[data-step="1"]').disabled = nav.slide === all.length - 1;
      }
      function turn(i) { const now = Math.max(0, Math.min(all.length - 1, i)); if (now === nav.slide) return; Object.assign(nav, { slide: now, zoom: 1 }); set(); box.querySelector(`[data-slide="${now}"]`).scrollIntoView({ block: 'nearest' }); }
      T.on(box, 'click', '[data-slide]', (hit) => turn(Number(hit.dataset.slide)));
      T.on(box, 'click', '[data-step]', (hit) => turn(nav.slide + Number(hit.dataset.step)));
      T.on(box, 'click', '[data-zoom]', (hit) => { const by = Number(hit.dataset.zoom); nav.zoom = by ? Math.min(4, Math.max(0.25, nav.zoom + by)) : 1; set(); });
      box.addEventListener('keydown', (e) => { if (e.altKey || e.ctrlKey || e.metaKey || !/^Arrow/.test(e.key)) return; e.preventDefault(); turn(nav.slide + (/Up|Left/.test(e.key) ? -1 : 1)); });
      let rolled = 0, rolledAt = 0;
      box.querySelector('.slides-stage').addEventListener('wheel', (e) => {
        if (e.ctrlKey || nav.zoom > 1) return;
        e.preventDefault();
        rolled += e.deltaMode ? e.deltaY * 40 : e.deltaY;
        if (Math.abs(rolled) < 80 || Date.now() - rolledAt < 450) return;
        turn(nav.slide + Math.sign(rolled));
        rolled = 0;
        rolledAt = Date.now();
      }, { passive: false });
      set();
      sayers(box, '[data-said]', (hit) => comments[hit.dataset.said]);
    }

    // ── Two files beside each other (FileCompare.svelte) ──

    const wordsIn = (path, text) => (!isOffice(path) ? text.replace(/\n$/, '').split('\n') : endOf(path) === 'xlsx' ? sheetsOf(text).flatMap(({ title, rows }) => [title, ...rows.map((row) => row.join('\t'))]) : endOf(path) === 'pptx' ? slidesOf(text).flatMap(({ title, rows }) => [title, ...rows.map((b1) => b1.text)]) : blocks(text).map((b1) => b1.text));
    // The longest run of lines that both have, in order. What stands between is taken out or put in
    function differences(a, b, same) {
      let from = 0, endA = a.length, endB = b.length;
      while (from < endA && from < endB && same(a[from], b[from])) from++;
      while (endA > from && endB > from && same(a[endA - 1], b[endB - 1])) { endA--; endB--; }
      const n = endA - from, m = endB - from, out = [], push = (type, i, j) => out.push({ type, old: type === 'added' ? '' : i + 1, now: type === 'removed' ? '' : j + 1, text: type === 'added' ? b[j] : a[i], other: type === 'same' ? b[j] : '' });
      for (let i = 0; i < from; i++) push('same', i, i);
      if (n * m > 9e6) { for (let i = 0; i < n; i++) push('removed', from + i, 0); for (let j = 0; j < m; j++) push('added', 0, from + j); } else {
        const long = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
        for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) long[i][j] = same(a[from + i], b[from + j]) ? long[i + 1][j + 1] + 1 : Math.max(long[i + 1][j], long[i][j + 1]);
        for (let i = 0, j = 0; i < n || j < m;) {
          if (i < n && j < m && same(a[from + i], b[from + j])) push('same', from + i++, from + j++);
          else if (i < n && (j === m || long[i + 1][j] >= long[i][j + 1])) push('removed', from + i++, 0);
          else push('added', 0, from + j++);
        }
      }
      for (let i = endA, j = endB; i < a.length; i++, j++) push('same', i, j);
      return out;
    }
    function compare(name, [left, right], back) {
      const all = disk(name), next = { keep: ['files', name, ''] };
      let two = [left, right];
      const box = T.modal(html`<div class="${PANEL} diff-view overflow-hidden" role="document"><div class="flex h-full min-h-0 flex-col text-xs font-normal text-base-600 dark:text-base-400" data-diff></div></div>`, '', () => { if (view === next) { view = null; setTimeout(back); } }), inside = box.querySelector('[data-diff]');
      view = next;
      const line = (sign, label, how) => html`<button type="button" class="flex h-5 w-5 shrink-0 items-center justify-center rounded text-base-400 transition-colors duration-100 hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" data-do-diff="${how}" data-tip="${label}" aria-label="${label}">${icon(sign, 'size-3')}</button>`;
      async function run() {
        const now = two;
        T.fill(inside, html`<div class="flex shrink-0 items-center gap-3 px-5 pt-4 pb-2"><h2 class="min-w-0 flex-1 font-medium text-base-900 dark:text-base-100">Compare files</h2>${line('swap', 'Swap', 'swap')}${line('refresh', 'Refresh', 'run')}${line(st.diff === 'split' ? 'split' : 'list', 'Diff settings', 'look')}${CLOSE}</div><div class="grid shrink-0 grid-cols-2 border-b border-base-1000/5 dark:border-base-0/5">${now.map((path) => html`<div class="min-w-0 truncate px-3 py-2 font-normal text-base-700 dark:text-base-300" title="/home/user/${path}">${nameOf(path)}</div>`)}</div><div class="flex min-h-0 flex-1 flex-col" data-result><div class="flex flex-1 items-center justify-center gap-2 p-4" role="status">${T.icon('spinner', 'size-3')}Extracting text and comparing…</div></div>`);
        const result = inside.querySelector('[data-result]');
        try {
          const texts = await Promise.all(now.map((path) => textOf(all[path])));
          if (!result.isConnected) return;
          const { added, removed, lines } = diffOf(wordsIn(now[0], texts[0]), wordsIn(now[1], texts[1]));
          T.fill(result, html`<div class="flex shrink-0 items-center gap-2 border-b border-base-1000/5 px-3 py-1 dark:border-base-0/5" aria-live="polite"><span class="text-green-600 dark:text-green-400" role="img" aria-label="${added} added lines">+${added}</span><span class="text-base-500 dark:text-base-400" role="img" aria-label="${removed} removed lines">−${removed}</span>${now.some(isOffice) && html`<span class="ms-auto text-[11px] text-base-400">Text only</span>`}</div>${lines || html`<p class="flex flex-1 items-center justify-center p-4 text-center" role="status">No text differences</p>`}`);
        } catch (error) { if (result.isConnected) T.fill(result, html`<div class="flex flex-1 flex-col items-center justify-center p-4 text-center" role="alert"><p>GitHub didn’t answer, so there is nothing to compare yet.</p><button type="button" class="mt-2 rounded px-1.5 py-0.5" data-do-diff="run">Retry</button></div>`); }
      }
      const HOW = { run, swap: () => { two = [two[1], two[0]]; run(); }, look: (hit) => T.menu(hit, diffMenu(run)) };
      T.on(box, 'click', '[data-do-diff]', (hit) => HOW[hit.dataset.doDiff](hit));
      T.on(box, 'click', '[data-close]', () => T.closeModal());
      run();
    }
    // How two lists of lines differ, drawn with three lines around each change
    function diffOf(before, after) {
      const bare = (text) => (st.blank ? text.replace(/\s+/g, '') : text), lines = differences(before, after, (x, y) => bare(x) === bare(y)), hunks = [];
      pair(lines);
      lines.forEach((l, i) => { if (l.type === 'same' && !lines.slice(Math.max(0, i - 3), i + 4).some((near) => near.type !== 'same')) return; const open = hunks.at(-1); if (open && open.end === i - 1) { open.lines.push(l); open.end = i; } else hunks.push({ end: i, lines: [l] }); });
      const part = (l) => (!l.cut ? l.text : html`${l.text.slice(0, l.cut[0])}<mark>${l.text.slice(l.cut[0], l.cut[1])}</mark>${l.text.slice(l.cut[1])}`), sign = { added: '+', removed: '−', same: ' ' }, count = (type) => lines.filter((l) => l.type === type).length;
      const half = (l, side) => html`<div class="diff-half ${l ? l.type : ''}"><span class="n">${l && (side ? l.now : l.old)}</span><span class="m" aria-hidden="true">${l && sign[l.type]}</span><span class="c">${l && (side && l.type === 'same' ? l.other : part(l))}</span></div>`;
      const rows = (hunk) => (st.diff !== 'split' ? hunk.lines.map((l) => html`<div class="diff-row ${l.type}"><span class="n">${l.old}</span><span class="n">${l.now}</span><span class="m" aria-hidden="true">${sign[l.type]}</span><span class="c">${part(l)}</span></div>`)
        : groups(hunk.lines).flatMap((g) => (g.same ? [html`<div class="diff-row">${half(g.same, 0)}${half(g.same, 1)}</div>`] : Array.from({ length: Math.max(g.out.length, g.in.length) }, (_, i) => html`<div class="diff-row">${half(g.out[i], 0)}${half(g.in[i], 1)}</div>`))));
      const span = (hunk, key) => { const own = hunk.lines.filter((l) => l[key] !== ''); return `${own.length ? own[0][key] : 0},${own.length}`; };
      return { added: count('added'), removed: count('removed'), lines: hunks.length > 0 && html`<div class="diff-lines min-h-0 flex-1 overflow-auto" tabindex="0" role="region" aria-label="File differences"><div class="diff-all ${st.diff === 'split' ? 'split' : ''}">${hunks.map((hunk) => html`<div class="select-none bg-base-1000/[0.025] px-3 text-base-400 dark:bg-base-0/[0.025] dark:text-base-600">@@ -${span(hunk, 'old')} +${span(hunk, 'now')} @@</div>${rows(hunk)}`)}</div></div>` };
    }
    function diffMenu(run) {
      const looks = (as, label, sign) => ({ label, icon: icon(sign, 'size-3'), on: (st.diff || 'unified') === as, run: () => { st.diff = as; T.save(); run(); } });
      return [looks('unified', 'Unified', 'list'), looks('split', 'Split', 'split'), '-', { label: 'Hide whitespace', on: !!st.blank, run: () => { st.blank = !st.blank; T.save(); run(); } }];
    }
    // Lines taken out and put in at the same place belong together
    function groups(lines) {
      const out = [];
      lines.forEach((l) => { if (l.type === 'same') { out.push({ same: l }); return; } if (!out.length || out.at(-1).same) out.push({ out: [], in: [] }); out.at(-1)[l.type === 'removed' ? 'out' : 'in'].push(l); });
      return out;
    }
    function pair(lines) {
      groups(lines).forEach((g) => { if (g.same) return; g.out.slice(0, g.in.length).forEach((a, i) => {
        const b = g.in[i], least = Math.min(a.text.length, b.text.length);
        let from = 0, end = 0;
        while (from < least && a.text[from] === b.text[from]) from++;
        while (end < least - from && a.text.at(-1 - end) === b.text.at(-1 - end)) end++;
        if (from + end > least * 0.3) { a.cut = [from, a.text.length - end]; b.cut = [from, b.text.length - end]; }
      }); });
    }

    // ── The same as real files, for a download. The comments are in them too ──

    const X = (text) => T.esc(text), HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', iso = (at) => new Date(at).toISOString().slice(0, 19) + 'Z', initials = (who) => who.split(' ').map((part) => part[0]).join('');
    const OFFICE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PACK = 'http://schemas.openxmlformats.org/package/2006/';
    const types = (list) => `${HEAD}<Types xmlns="${PACK}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="vml" ContentType="application/vnd.openxmlformats-officedocument.vmlDrawing"/>${list.map(([part, type]) => `<Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/>`).join('')}</Types>`;
    const rels = (list) => `${HEAD}<Relationships xmlns="${PACK}relationships">${list.map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${OFFICE}/${type}" Target="${target}"/>`).join('')}</Relationships>`;
    const flat = (file) => (file.comments || []).flatMap((c) => [c, ...c.replies].map((one) => ({ ...one, quote: c.quote })));

    function docx(file) {
      const said = flat(file), W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', run = (text, more = '') => (text ? `<w:r>${more}<w:t xml:space="preserve">${X(text)}</w:t></w:r>` : '');
      const inline = (text) => {
        const quote = (said.find((c) => text.includes(c.quote)) || {}).quote;
        if (!quote) return run(text);
        const at = text.indexOf(quote), ids = said.map((c, i) => (c.quote === quote ? i : -1)).filter((i) => i >= 0);
        return inline(text.slice(0, at)) + ids.map((i) => `<w:commentRangeStart w:id="${i}"/>`).join('') + run(quote) + ids.map((i) => `<w:commentRangeEnd w:id="${i}"/><w:r><w:commentReference w:id="${i}"/></w:r>`).join('') + inline(text.slice(at + quote.length));
      };
      let list = 1, was = '';
      const body = blocks(file.text).map((b) => { if (b.kind === 'ol' && was !== 'ol') list++; was = b.kind; const pr = b.kind === 'h1' || b.kind === 'h2' ? `<w:pStyle w:val="Heading${b.kind[1]}"/>` : b.kind === 'p' ? '' : `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${b.kind === 'li' ? 1 : list}"/></w:numPr>`; return `<w:p>${pr && `<w:pPr>${pr}</w:pPr>`}${inline(b.text)}</w:p>`; }).join('');
      const level = (id, how, text) => `<w:abstractNum w:abstractNumId="${id}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${how}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>`;
      const style = (n, size) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`;
      const nums = Array.from({ length: list - 1 }, (_, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="2"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join('');
      return new Blob([T.zip([
        { path: '[Content_Types].xml', text: types([['word/document.xml', 'wordprocessingml.document.main'], ['word/styles.xml', 'wordprocessingml.styles'], ['word/numbering.xml', 'wordprocessingml.numbering'], ['word/comments.xml', 'wordprocessingml.comments']]) },
        { path: '_rels/.rels', text: rels([['officeDocument', 'word/document.xml']]) },
        { path: 'word/_rels/document.xml.rels', text: rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml'], ['comments', 'comments.xml']]) },
        { path: 'word/document.xml', text: `${HEAD}<w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>` },
        { path: 'word/styles.xml', text: `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${style(1, 36)}${style(2, 28)}</w:styles>` },
        { path: 'word/numbering.xml', text: `${HEAD}<w:numbering ${W}>${level(1, 'bullet', '•')}${level(2, 'decimal', '%1.')}<w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num>${nums}</w:numbering>` },
        { path: 'word/comments.xml', text: `${HEAD}<w:comments ${W}>${said.map((c, i) => `<w:comment w:id="${i}" w:author="${X(c.who)}" w:date="${iso(c.at)}" w:initials="${X(initials(c.who))}"><w:p>${run(c.text)}</w:p></w:comment>`).join('')}</w:comments>` },
      ])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    }

    function pptx(file) {
      const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="' + OFFICE + '" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"', all = slidesOf(file.text), said = flat(file), who = [...new Set(said.map((c) => c.who))];
      const tree = (shapes) => `<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes}</p:spTree></p:cSld>`, at = (x, y, w, h) => `<a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm>`;
      const text = (id, name, kind, place, rows, size, anchor) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr><p:ph type="${kind}"${kind === 'body' ? ' idx="1"' : ''}/></p:nvPr></p:nvSpPr><p:spPr>${place}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square" anchor="${anchor}"/><a:lstStyle/>${rows.map((b) => `<a:p><a:pPr${b.kind === 'li' || b.kind === 'ol' ? ' marL="457200" indent="-457200"' : ' marL="0" indent="0"'}><a:spcAft><a:spcPts val="1000"/></a:spcAft>${b.kind === 'li' ? '<a:buFont typeface="Arial"/><a:buChar char="•"/>' : b.kind === 'ol' ? '<a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPeriod"/>' : '<a:buNone/>'}</a:pPr><a:r><a:rPr lang="en-US" sz="${size}"${kind === 'title' ? ' b="1"' : ''}><a:solidFill><a:srgbClr val="111827"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${X(b.text)}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>`;
      const bar = `<p:sp><p:nvSpPr><p:cNvPr id="9" name="Bar"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>${at(0, 0, 146304, 6858000)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="2563EB"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
      const slide = ({ title, rows }, i) => `${HEAD}<p:sld ${A}>${tree(text(2, 'Title', 'title', at(868680, i ? 640080 : 2286000, 10454640, 914400), [{ text: title }], i ? 4000 : 5400, 'b') + (rows.length ? text(3, 'Text', 'body', at(868680, i ? 1828800 : 3337560, 10454640, i ? 4389120 : 1097280), rows, 2400, 't') : ''))}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
      const inIt = (i) => said.map((c, n) => ({ ...c, n })).filter((c) => [all[i].title, ...all[i].rows.map((b) => b.text)].some((words) => words.includes(c.quote)));
      const notes = (i) => `${HEAD}<p:cmLst ${A}>${inIt(i).map((c) => `<p:cm authorId="${who.indexOf(c.who)}" dt="${iso(c.at).slice(0, 19)}.000" idx="${c.n + 1}"><p:pos x="5400" y="${1300 + 300 * Math.max(0, all[i].rows.findIndex((b) => b.text.includes(c.quote)))}"/><p:text>${X(c.text)}</p:text></p:cm>`).join('')}</p:cmLst>`;
      const colors = { dk1: '111827', lt1: 'FFFFFF', dk2: '1F2937', lt2: 'F3F4F6', accent1: '2563EB', accent2: '0EA5E9', accent3: '10B981', accent4: 'F59E0B', accent5: 'EF4444', accent6: '8B5CF6', hlink: '2563EB', folHlink: '8B5CF6' }, fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', font = '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>';
      const theme = `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Plain"><a:themeElements><a:clrScheme name="Plain">${Object.entries(colors).map(([name, hex]) => `<a:${name}><a:srgbClr val="${hex}"/></a:${name}>`).join('')}</a:clrScheme><a:fontScheme name="Plain"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Plain"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${`<a:ln w="9525">${fill}</a:ln>`.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
      const holders = text(2, 'Title', 'title', at(868680, 640080, 10454640, 914400), [{ text: 'Title' }], 4000, 'b') + text(3, 'Text', 'body', at(868680, 1828800, 10454640, 4389120), [{ text: 'Text' }], 2400, 't');
      const kinds = [['ppt/presentation.xml', 'presentation.main'], ['ppt/slideMasters/slideMaster1.xml', 'slideMaster'], ['ppt/slideLayouts/slideLayout1.xml', 'slideLayout'], ...(said.length ? [['ppt/commentAuthors.xml', 'commentAuthors']] : []), ...all.map((_, i) => [`ppt/slides/slide${i + 1}.xml`, 'slide']), ...all.map((_, i) => inIt(i).length && [`ppt/comments/comment${i + 1}.xml`, 'comments']).filter(Boolean)].map(([part, type]) => [part, 'presentationml.' + type]);
      return new Blob([T.zip([
        { path: '[Content_Types].xml', text: types([...kinds, ['ppt/theme/theme1.xml', 'theme']]) },
        { path: '_rels/.rels', text: rels([['officeDocument', 'ppt/presentation.xml']]) },
        { path: 'ppt/presentation.xml', text: `${HEAD}<p:presentation ${A}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${all.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>` },
        { path: 'ppt/_rels/presentation.xml.rels', text: rels([['slideMaster', 'slideMasters/slideMaster1.xml'], ['theme', 'theme/theme1.xml'], ...all.map((_, i) => ['slide', `slides/slide${i + 1}.xml`]), ...(said.length ? [['commentAuthors', 'commentAuthors.xml']] : [])]) },
        { path: 'ppt/theme/theme1.xml', text: theme },
        { path: 'ppt/slideMasters/slideMaster1.xml', text: `${HEAD}<p:sldMaster ${A}>${tree(bar + holders).replace('<p:cSld>', '<p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>')}<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>` },
        { path: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', text: rels([['slideLayout', '../slideLayouts/slideLayout1.xml'], ['theme', '../theme/theme1.xml']]) },
        { path: 'ppt/slideLayouts/slideLayout1.xml', text: `${HEAD}<p:sldLayout ${A} type="obj">${tree(holders)}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>` },
        { path: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', text: rels([['slideMaster', '../slideMasters/slideMaster1.xml']]) },
        ...(said.length ? [{ path: 'ppt/commentAuthors.xml', text: `${HEAD}<p:cmAuthorLst ${A}>${who.map((name, i) => `<p:cmAuthor id="${i}" name="${X(name)}" initials="${X(initials(name))}" lastIdx="${said.length}" clrIdx="${i}"/>`).join('')}</p:cmAuthorLst>` }] : []),
        ...all.flatMap((one, i) => [{ path: `ppt/slides/slide${i + 1}.xml`, text: slide(one, i) }, { path: `ppt/slides/_rels/slide${i + 1}.xml.rels`, text: rels([['slideLayout', '../slideLayouts/slideLayout1.xml'], ...(inIt(i).length ? [['comments', `../comments/comment${i + 1}.xml`]] : [])]) }, ...(inIt(i).length ? [{ path: `ppt/comments/comment${i + 1}.xml`, text: notes(i) }] : [])]),
      ])], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
    }

    function xlsx(file) {
      const sheets = sheetsOf(file.text), MAIN = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', parts = [], kinds = [['xl/workbook.xml', 'spreadsheetml.sheet.main']];
      sheets.forEach(({ title, rows }, i) => {
        const n = i + 1, on = (file.comments || []).map((c) => ({ ...c, at: c.quote.split('!') })).filter((c) => c.at[0] === title), authors = [...new Set(on.map((c) => c.who))];
        kinds.push([`xl/worksheets/sheet${n}.xml`, 'spreadsheetml.worksheet']);
        parts.push({ path: `xl/worksheets/sheet${n}.xml`, text: `${HEAD}<worksheet ${MAIN} xmlns:r="${OFFICE}"><cols>${rows[0].map((_, c) => `<col min="${c + 1}" max="${c + 1}" width="${4 + Math.max(...rows.map((row) => (row[c] || '').length))}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((row, r) => `<row r="${r + 1}">${row.map((text, c) => (!text ? '' : isNumber(text) ? `<c r="${letter(c)}${r + 1}"><v>${text}</v></c>` : `<c r="${letter(c)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${X(text)}</t></is></c>`)).join('')}</row>`).join('')}</sheetData>${on.length ? '<legacyDrawing r:id="rId2"/>' : ''}</worksheet>` });
        if (!on.length) return;
        kinds.push([`xl/comments${n}.xml`, 'spreadsheetml.comments']);
        parts.push({ path: `xl/worksheets/_rels/sheet${n}.xml.rels`, text: rels([['comments', `../comments${n}.xml`], ['vmlDrawing', `../drawings/note${n}.vml`]]) },
          { path: `xl/comments${n}.xml`, text: `${HEAD}<comments ${MAIN}><authors>${authors.map((who) => `<author>${X(who)}</author>`).join('')}</authors><commentList>${on.map((c) => `<comment ref="${c.at[1]}" authorId="${authors.indexOf(c.who)}"><text><t xml:space="preserve">${X([c, ...c.replies].map((one) => `${one.who}:\n${one.text}`).join('\n\n'))}</t></text></comment>`).join('')}</commentList></comments>` },
          { path: `xl/drawings/note${n}.vml`, text: `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><v:shapetype id="_x0000_t202" coordsize="21600,21600" o:spt="202" path="m,l,21600r21600,l21600,xe"><v:stroke joinstyle="miter"/><v:path gradientshapeok="t" o:connecttype="rect"/></v:shapetype>${on.map((c, k) => { const row = Number(c.at[1].slice(1)) - 1, col = c.at[1].charCodeAt(0) - 65; return `<v:shape id="_x0000_s${1025 + i * 100 + k}" type="#_x0000_t202" style="position:absolute;visibility:hidden" fillcolor="#ffffe1" o:insetmode="auto"><v:fill color2="#ffffe1"/><v:textbox/><x:ClientData ObjectType="Note"><x:MoveWithCells/><x:SizeWithCells/><x:Anchor>${col + 1}, 15, ${row}, 2, ${col + 4}, 15, ${row + 7}, 4</x:Anchor><x:AutoFill>False</x:AutoFill><x:Row>${row}</x:Row><x:Column>${col}</x:Column></x:ClientData></v:shape>`; }).join('')}</xml>` });
      });
      return new Blob([T.zip([{ path: '[Content_Types].xml', text: types(kinds) }, { path: '_rels/.rels', text: rels([['officeDocument', 'xl/workbook.xml']]) }, { path: 'xl/_rels/workbook.xml.rels', text: rels(sheets.map((_, i) => ['worksheet', `worksheets/sheet${i + 1}.xml`])) },
        { path: 'xl/workbook.xml', text: `${HEAD}<workbook ${MAIN} xmlns:r="${OFFICE}"><sheets>${sheets.map(({ title }, i) => `<sheet name="${X(title)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>` }, ...parts])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }

    function pdf(file) {
      const pen = document.createElement('canvas').getContext('2d'), LOOK = { h1: [22, true, 0, 12], h2: [15, true, 14, 6], p: [11, false, 0, 7], li: [11, false, 0, 4], ol: [11, false, 0, 4] }, said = flat(file), pages = [{ text: '', notes: [] }];
      const str = (text) => '(' + text.replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, '\\$&') + ')', wideOf = (text, size, bold) => { pen.font = `${bold ? 'bold ' : ''}${size}px Helvetica, Arial, sans-serif`; return pen.measureText(text).width; };
      let y = 720, n = 0;
      for (const b of blocks(file.text)) {
        const [size, bold, before, after] = LOOK[b.kind], left = /^(li|ol)$/.test(b.kind) ? 90 : 72, mark = b.kind === 'li' ? '-' : b.kind === 'ol' ? `${n = n + 1}.` : (n = 0, ''), lines = [];
        if (b.kind === 'li') n = 0;
        let begin = 0;
        for (const m of b.text.matchAll(/\S+\s*/g)) { const end = m.index + m[0].trimEnd().length; if (m.index > begin && wideOf(b.text.slice(begin, end), size, bold) > 540 - left) { lines.push([begin, m.index]); begin = m.index; } }
        lines.push([begin, b.text.length]);
        y -= before;
        lines.forEach(([from, to], i) => {
          if (y < 80) { pages.push({ text: '', notes: [] }); y = 720; }
          const page = pages.at(-1), text = b.text.slice(from, to).trimEnd();
          page.text += `BT /F${bold ? 2 : 1} ${size} Tf ${left} ${y} Td ${str(text)} Tj ET\n${mark && !i ? `BT /F1 ${size} Tf ${left - 16} ${y} Td ${str(mark)} Tj ET\n` : ''}`;
          (file.comments || []).forEach((c) => {
            const at = b.text.indexOf(c.quote), a = Math.max(at, from), z = Math.min(at + c.quote.length, from + text.length);
            if (at < 0 || a >= z) return;
            const x = left + wideOf(b.text.slice(from, a), size, bold), w = wideOf(b.text.slice(a, z), size, bold), rect = [x, y - 3, x + w, y + size].map((v) => v.toFixed(1));
            page.notes.push({ rect, all: a === at ? said.filter((one) => one.quote === c.quote) : [] });
          });
          y -= size * 1.4;
        });
        y -= after;
      }
      const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'], kids = [];
      const put = (text) => objects.push(text), stamp = (at) => `(D:${iso(at).replace(/\D/g, '')}Z)`;
      for (const page of pages) {
        const text = put(`<< /Length ${page.text.length} >>\nstream\n${page.text}endstream`), notes = [];
        for (const { rect: [a, b, c, d], all: [first, ...answers] } of page.notes) {
          const id = put(`<< /Type /Annot /Subtype /Highlight /Rect [${a} ${b} ${c} ${d}] /QuadPoints [${a} ${d} ${c} ${d} ${a} ${b} ${c} ${b}] /C [1 0.85 0.2] /F 4${first ? ` /T ${str(first.who)} /Contents ${str(first.text)} /M ${stamp(first.at)}` : ''} >>`);
          notes.push(id, ...answers.map((one) => put(`<< /Type /Annot /Subtype /Text /Rect [560 ${b} 578 ${d}] /F 4 /IRT ${id} 0 R /RT /R /T ${str(one.who)} /Contents ${str(one.text)} /M ${stamp(one.at)} >>`)));
        }
        kids.push(put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${text} 0 R /Annots [${notes.map((id) => id + ' 0 R').join(' ')}] >>`));
      }
      objects[1] = `<< /Type /Pages /Kids [${kids.map((id) => id + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
      let out = '%PDF-1.4\n';
      const at = objects.map((text, i) => { const from = out.length; out += `${i + 1} 0 obj\n${text}\nendobj\n`; return from; }), table = out.length;
      return new Blob([`${out}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((from) => String(from).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`], { type: 'application/pdf' });
    }

    // The message box was drawn before this part was here
    setTimeout(() => window.dispatchEvent(new Event('tdp:machines')));
    T.machines = {
      all, more, running, files, settings, manage, canMake: () => links().some((it) => it.server),
      // For its tabs (machine-tabs.js)
      disk, isRepo, readRepo, textOf, sizeOf, wav,
      host: (name) => (given(name) || { system: { host: plain(name).replace(/ /g, '-') } }).system.host,
      // Its servers, from the commands that run on it: [port, process]
      ports(name) {
        const { id } = machine(name) || {}, ended = st.ended[id] || [];
        if (!id || ended === 'all' || !running(name)) return [];
        return ((given(name) || {}).sessions || []).filter((one) => !ended.includes(one.pid)).map((one) => /http\.server (\d+)/.exec(one.command)).filter(Boolean).map(([, port]) => [port, 'python3']);
      },
      wake: (name) => new Promise((done) => { const on = () => { if (running(name)) { window.removeEventListener('tdp:machines', on); done(); } }; window.addEventListener('tdp:machines', on); act(name, 'start'); }),
    };
    // What was open before the mode changed
    if (st.open && machine(st.open[1])) { const [what, name, more1] = st.open; setTimeout(() => (what === 'files' ? files(name, more1 && ((isRepo(name) || disk(name)[more1]) ? more1 : '')) : settings(name, more1))); }
  },
});
