// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The keyboard shortcuts, after lib/shortcuts.ts and (app)/+layout.svelte. The keys are the
 * ones on Settings > Keyboard, a changed one included, and its first switch turns them all off.
 * What the mock has nothing for (a terminal, a tool that waits for a yes) stays without effect,
 * and Ctrl+R keeps reloading the page.
 *
 * T.shortcuts() says whether they are on. A <span data-hotkey="Search"> shows that one's keys.
 */
window.TDPMock.add({
  name: 'shortcuts',
  css: `
.side-pages > .side-item > .kbd { margin-left: auto; opacity: 0; }
.side-pages > .side-item:is(:hover, :focus-visible) > .kbd { opacity: 1; }
[data-hotkey]:empty { display: none; }
@media (max-width: 767px) { [data-hotkey][data-hotkey] { display: none; } }
`,
  run(T) {
    const D = window.__tdpDialogs, find = (css) => document.querySelector(css);
    T.shortcuts = () => T.pref('Shortcuts/Enable Keyboard Shortcuts', true, 'p:Keyboard');

    // Alt makes other characters of the letters on a Mac, and Shift of the marks everywhere
    const PLAIN = { ' ': 'Space', '"': "'", ':': ';', '?': '/', '{': '[', '}': ']', '|': '\\', '~': '`', '>': '.', Escape: 'Esc' };
    function chordOf(e) {
      if (!e.key || ['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return '';
      const key = e.altKey && /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : PLAIN[e.key] || (e.key.length === 1 ? e.key.toUpperCase() : e.key);
      return [(e.ctrlKey || e.metaKey) && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', key].filter(Boolean).join('+');
    }
    T.chordOf = chordOf;

    const click = (css) => () => find(css)?.click();
    const last = (css) => () => [...document.querySelectorAll(css)].filter((it) => it.offsetParent).at(-1)?.click();
    function chat(step) {
      const rows = [...document.querySelectorAll('.side-scroll .side-item[data-chat]:not([data-chat="new"])')].filter((row) => row.offsetParent);
      const at = rows.findIndex((row) => row.classList.contains('active'));
      (rows[at < 0 ? 0 : at + step])?.click();
    }
    function tab(step) {
      const all = [...document.querySelectorAll('main > nav [role="tab"]')].filter((it) => it.offsetParent), at = all.findIndex((it) => it.getAttribute('aria-selected') === 'true');
      if (all.length > 1) all[(at + step + all.length) % all.length].click();
    }
    // These work with a dialog open too
    const WINDOWS = {
      Search: () => D.search(), // which takes the same keys for its actions once it is open
      'Open Settings': () => (find('.set-panel') ? T.closeModal() : D.settings()),
      'Show Shortcuts': () => D.settings('p:Keyboard'),
      'Close Modal': () => T.closeModal(),
    };
    const ACTIONS = {
      'New Chat': click('#sidebar-new-chat-button'),
      'New Temporary Chat'() { const on = !document.body.classList.contains('temp-chat'); T.chat('new'); window.__tdpTemp(on); T.save(); },
      'Delete Chat': () => window.__tdpChatAct('delete'),
      'Open Model Selector': last('#model-selector-model-button'),
      'Toggle Dictation': last('#voice-input-button'),
      'Navigate to Previous Chat': () => chat(-1),
      'Navigate to Next Chat': () => chat(1),
      'Toggle Sidebar': () => window.__tdpSidebar(),
      'Toggle Controls': last('#chat-controls-button'),
      'Focus Chat Input': () => [...document.querySelectorAll('[data-composer-id] [contenteditable="true"]')].find((it) => it.offsetParent)?.focus(),
      'Copy Last Response': last('.message-listitem [data-do="copy"]'),
      'Copy Last Code Block': last('.message-listitem [data-do="copy-code"]'),
      'Allow Tool Call': last('[data-do="allow"]'),
      'Deny Tool Call': last('[data-do="deny"]'),
      'New Chat Tab': () => window.__tdpNewTab('new'),
      'New Note'() { if (T.has('Notes')) window.__tdpNewTab('note'); },
      'New Canvas'() { if (T.has('Canvas')) window.__tdpNewTab('canvas'); },
      ...Object.fromEntries([['Files', 'files'], ['New File', 'file'], ['New Terminal', 'terminal'], ['New Browser', 'browser'], ['Desktop', 'desktop'], ['Voice Note', 'voice']].map(([name, what]) => [name, () => T.machineTabs.open(what)])),
      Comments: () => T.comments.beside(),
      'Close Tab'() { if (T.active()) T.close(); },
      'Next Tab': () => tab(1),
      'Previous Tab': () => tab(-1),
      'Toggle Split': () => T.split(!find('main').classList.contains('split')),
    };
    window.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || !T.shortcuts()) return;
      const chord = chordOf(e), name = chord && Object.keys({ ...WINDOWS, ...ACTIONS }).find((it) => D.hotkey(it) === chord);
      if (!name || (ACTIONS[name] && find('.modal'))) return;
      // Escape closes what is open by itself
      if (name === 'Close Modal' && !find('.modal')) return;
      e.preventDefault();
      T.closeMenu();
      (WINDOWS[name] || ACTIONS[name])();
    });

    const paint = (root) => root.querySelectorAll('[data-hotkey]').forEach((it) => { const keys = T.shortcuts() ? D.hotkey(it.dataset.hotkey) : ''; if (it.textContent !== keys) it.textContent = keys; });
    paint(document);
    window.addEventListener('tdp:pref', (e) => { if (e.detail.page === 'p:Keyboard') paint(document); });
    new MutationObserver((all) => all.forEach((it) => it.addedNodes.forEach((node) => { if (node.querySelectorAll) paint(node); }))).observe(document.body, { childList: true });
  },
});
