// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What's new in Theme Designer Pro, its Launcher and this website, after ChangelogModal.svelte of
 * Open WebUI 0.14.3, with a tab for each. The notes are the ones on GitHub: T.latest gets them once
 * somebody opens this. T.news() does, and T.news('launcher') starts there.
 */
window.TDPMock.add({
  name: 'news',
  css: `
.news-box { width: min(70rem, calc(100vw - 2rem)); }
.news-text > * { margin: 0 !important; } .news-text strong { font-weight: 500; }
.news-text a { text-decoration: underline; text-underline-offset: 2px; }
`,
  run(T) {
    const { html } = T;
    const NOTES = {
      function: { label: 'Event function', name: 'Theme Designer Pro', source: 'event-function/CHANGELOG.md', head: /^## v?(\d[\d.]*)(?: \((\d{4}-\d\d-\d\d)\))?.*$/m },
      launcher: { label: 'Launcher', name: 'Theme Designer Pro Launcher', source: 'launcher/README.md', head: /^## .*What's New in (\d[\d.]*)()\s*$/m },
      // No version numbers here, so its news go by date
      website: { label: 'Website', name: 'the Website', on: true, source: 'docs/CHANGELOG.md', head: /^## (\d{4}-\d\d-\d\d)()\s*$/m, byDate: true },
    };
    const COLORS = [[/^new/i, 'text-blue-600 dark:text-blue-300'], [/fix/i, 'text-green-600 dark:text-green-300'], [/^before|^after/i, 'text-yellow-700 dark:text-yellow-300']];
    const read = {};

    // '## 1.30.0 (2026-12-28)' starts a version, 'In the designer:' alone in its line a part of it, and '- ' an entry
    function versionsOf(text, head) {
      const parts = text.split(new RegExp(`(?=${head.source})`, 'm')).filter((part) => part && head.test(part.split('\n')[0]));
      return parts.map((part) => {
        const [, version, date] = head.exec(part), sections = [{ name: '', items: [] }];
        const body = part.split('\n').slice(1).join('\n').split(/^(?:---+|## .*)$/m)[0];
        let inCode = false;
        for (const line of body.split('\n')) {
          const last = sections.at(-1).items.at(-1), label = /^(?:#{3,} (.+?)|([A-Z][^.:]{1,48}):)\s*$/.exec(line);
          if (/^\s*```/.test(line)) inCode = !inCode;
          if (inCode || /^\s*```/.test(line)) { if (last) last.lines.push(line); continue; }
          if (label) sections.push({ name: label[1] || label[2], items: [] });
          else if (/^[-*] /.test(line)) sections.at(-1).items.push({ point: true, lines: [line.slice(2)] });
          else if (!line.trim()) { if (last) last.over = true; }
          else if (last && (/^\s/.test(line) || !last.over)) last.lines.push(line.trim());
          else sections.at(-1).items.push({ lines: [line] });
        }
        return { version, date, sections: sections.filter((one) => one.items.length) };
      });
    }
    // Links to files beside the notes would lead nowhere in here
    const words = (text) => T.raw(T.library.toHtml(text.replace(/<[^>\n]+>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\((?!https?:)[^)]*\)/g, '$1')));
    const day = (date) => new Date(date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    T.news = (tab = 'function') => {
      const box = T.modal(html`<div class="m-auto news-box overflow-hidden rounded-3xl bg-base-0 dark:bg-base-900 border border-base-0 dark:border-base-850 shadow-3xl" role="document"><div class="flex flex-col" style="max-height: 80vh"><div class="flex shrink-0 items-start justify-between gap-4 px-4 pb-2.5 pt-3 text-base-1000 dark:text-base-0"><div class="min-w-0"><h2 class="text-sm font-medium m-0 truncate" data-title></h2><div class="mt-1 flex items-center gap-2 text-xs text-base-500 dark:text-base-400"><span>Release Notes</span><span class="h-1 w-1 rounded-full bg-base-300 dark:bg-base-700"></span><span data-now></span></div></div><button type="button" data-close class="flex h-8 shrink-0 items-center justify-center rounded-xl text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-200" aria-label="Close">${T.icon('mc-x', 'size-4')}</button></div>
<div class="flex shrink-0 gap-3 px-4 pb-1 text-xs" role="tablist" aria-label="Release Notes" data-tabs></div>
<div class="min-h-0 flex-1 overflow-y-auto px-4 py-2 text-base-700 dark:text-base-100" role="tabpanel" tabindex="0" data-notes></div>
<div class="flex shrink-0 justify-end px-4 pb-3.5 pt-1.5 text-xs"><button type="button" data-close class="font-normal text-base-600 transition hover:text-base-950 dark:text-base-400 dark:hover:text-base-0">Okay, Let's Go!</button></div></div></div>`);
      const notes = box.querySelector('[data-notes]'), say = (text, more) => T.fill(notes, html`<div class="flex flex-col items-center justify-center gap-3 py-16 text-center text-sm text-base-400 dark:text-base-500"><p>${text}</p>${more}</div>`);
      function draw() {
        const it = NOTES[tab], made = { function: T.contents.functions, launcher: T.contents.workspace.tools }[tab] || [], now = (made.find((one) => one.source && one.source.startsWith(it.source.split('/')[0])) || {}).version;
        box.querySelector('[data-title]').textContent = `What's New ${it.on ? 'on' : 'in'} ${it.name}`;
        box.querySelector('[data-now]').textContent = now ? 'v' + now : 'The newest first';
        T.fill(box.querySelector('[data-tabs]'), Object.entries(NOTES).map(([key, { label }]) => html`<button type="button" role="tab" data-tab="${key}" aria-selected="${String(key === tab)}" tabindex="${key === tab ? 0 : -1}" class="py-1 transition ${key === tab ? 'text-base-900 dark:text-base-100' : 'text-base-400 dark:text-base-600 hover:text-base-700 dark:hover:text-base-300'}">${label}</button>`));
        if (read[tab]) return list(read[tab]);
        const asked = tab;
        say('Loading release notes...');
        T.latest(it.source).then((text) => { read[asked] = versionsOf(text, it.head); if (box.isConnected && tab === asked) list(read[asked]); }, () => { if (box.isConnected && tab === asked) say('Could not load release notes.', html`<button type="button" data-retry class="text-sm text-base-700 transition hover:text-base-1000 dark:text-base-300 dark:hover:text-base-0">Retry</button>`); });
      }
      function list(versions) {
        notes.scrollTop = 0;
        T.fill(notes, html`<div class="space-y-4">${versions.map((it) => html`<section class="pe-1" data-version="${it.version}"><div class="mb-2"><h3 class="m-0 text-sm font-normal text-base-950 dark:text-base-0">${NOTES[tab].byDate ? day(it.version) : 'v' + it.version}</h3>${it.date && html`<div class="mt-0.5 text-[0.6875rem] text-base-400 dark:text-base-500">${day(it.date)}</div>`}</div>
${it.sections.map(({ name, items }) => html`<div class="mb-3 w-full">${name && html`<div class="mb-2 text-[0.6875rem] font-normal uppercase tracking-wide ${(COLORS.find(([is]) => is.test(name)) || ['', 'text-base-500 dark:text-base-400'])[1]}">${name}</div>`}<div class="space-y-2 text-[0.8125rem] leading-relaxed">${items.map(({ point, lines }) => html`<div class="flex gap-2.5">${point && html`<span class="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-base-300 dark:bg-base-700" aria-hidden="true"></span>`}<div class="news-text min-w-0 text-base-600 dark:text-base-300">${words(lines.join('\n'))}</div></div>`)}</div></div>`)}</section>`)}</div>`);
      }
      T.on(box, 'click', '[data-close]', () => T.closeModal());
      T.on(box, 'click', '[data-retry]', draw);
      T.on(box, 'click', '[data-tab]', (hit) => { tab = hit.dataset.tab; draw(); });
      T.on(box, 'keydown', '[data-tab]', (hit, e) => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const all = Object.keys(NOTES); tab = all.at((all.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1)) % all.length); draw(); box.querySelector('[data-tab][tabindex="0"]').focus(); } });
      draw();
    };
  },
});
