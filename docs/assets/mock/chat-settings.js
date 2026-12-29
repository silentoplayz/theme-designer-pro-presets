// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * What Settings > Preferences changes in the messages of a chat, after UserMessage.svelte,
 * ResponseMessage.svelte and StructuredOutputRenderer.svelte in chat/Messages/ of Open WebUI 0.14.3.
 *
 * messages.js draws every message the way the settings start out. dress() puts on a message
 * what was changed since, or takes it off again: on each one that comes into the page, and on
 * all of them after a change. The message box and Home have theirs in composer.js.
 */
window.TDPMock.add({
  name: 'chat-settings',
  css: `
body.keep-follow-ups .message-listitem:not(:last-child, .streaming) .followups-wrap { display: block; }
body.widescreen .set-scroll:not(.wide, :has(.set-own)) { padding: 0 20px; }
@media (max-width: 767px) { body.widescreen .set-scroll:not(.wide, :has(.set-own)) { padding-inline: 16px; } }
`,
  run(T) {
    const { html } = T, M = window.__tdpMessages;
    const pref = (label, start) => T.pref('Chat/' + label, start);
    const swap = (el, on, yes, no) => {
      yes.split(' ').forEach((name) => el.classList.toggle(name, on));
      no.split(' ').forEach((name) => el.classList.toggle(name, !on));
    };
    const direct = (el, to) => { if (to === 'Auto') el.removeAttribute('dir'); else el.setAttribute('dir', to); };

    let now = {};
    function read() {
      now = {
        direction: pref('Chat Direction', 'Auto'), wide: pref('Widescreen Mode', true),
        bubble: pref('Chat Bubble UI', true),
        name: pref('Display the Username Instead of You in the Chat', false) && T.pref('Profile/Name', T.me, 'p:Profile').trim() || 'You',
        user: pref('Render Markdown in User Messages', true), assistant: pref('Render Markdown in Assistant Messages', true),
        code: pref('Always Collapse Code Blocks', false), details: pref('Always Expand Details', false),
        steps: pref('Collapse Intermediate Steps', false), menu: pref('Regenerate Menu', true),
      };
      document.body.classList.toggle('widescreen', now.wide);
      document.body.classList.toggle('keep-follow-ups', pref('Keep Follow-Up Prompts in Chat', false));
    }

    // ── A question: in a bubble at the end, or with a picture and a name like the replies ──

    function asked(message, bubble) {
      const body = message.querySelector(':scope > .flex-auto'), face = message.querySelector(':scope > .shrink-0'), by = (message.closest('[data-by]') || { dataset: {} }).dataset.by, called = by || now.name;
      if (bubble && face) { face.remove(); body.firstElementChild.remove(); }
      if (!bubble && !face) {
        message.prepend(T.el(html`<div class="shrink-0 me-2 hidden @lg:flex mt-0.5"><div class="flex shrink-0 items-center">${T.avatar(by || T.me, 'size-6 user-message-profile-image')}</div></div>`));
        body.prepend(T.el(html`<div><h3 class="self-center text-[0.90625rem] font-normal line-clamp-1 flex gap-1 items-center"></h3></div>`));
      }
      const name = !bubble && body.querySelector('h3');
      if (name && name.textContent !== called) name.textContent = called;
      message.querySelectorAll('.chat-user').forEach((version) => {
        const line = version.querySelector('.bubble-row'), buttons = version.querySelector(':scope > .buttons');
        if (line) {
          swap(line, bubble, 'justify-end pb-1', 'w-full');
          swap(line.firstElementChild, bubble, 'max-w-[90%] px-4 py-1.5 bg-base-50 dark:bg-base-850', 'w-full');
        }
        version.querySelectorAll('.sent-file').forEach((file) => file.classList.toggle('self-end', bubble));
        if (!buttons) return;
        const pager = buttons.querySelector('.branch-pager'), time = buttons.querySelector('time');
        buttons.classList.toggle('justify-end', bubble);
        if (time) time.classList.toggle('order-last', !bubble);
        if (pager && bubble === (pager === buttons.firstElementChild)) { if (bubble) buttons.append(pager); else buttons.prepend(pager); }
      });
    }

    // ── What both have ──

    // Without Markdown the text stands there as it was written. The other one stays beside it, for what
    // reads or changes a message
    function plain(text, on) {
      const beside = text.nextElementSibling, raw = beside && beside.matches('.raw-text') ? beside : null;
      if (on) { if (raw) { raw.remove(); text.hidden = false; } return; }
      const to = raw || T.el(html`<div class="raw-text whitespace-pre-wrap text-[0.90625rem]"></div>`), source = M.markdown(text);
      if (!raw) { text.after(to); text.hidden = true; }
      if (to.textContent !== source) to.textContent = source;
      if (text.closest('.chat-user')) to.setAttribute('dir', now.direction === 'Auto' ? 'auto' : now.direction);
    }
    // Opens or folds what the setting was changed for, and leaves alone what somebody opened or folded since
    function follow(el, name, on, set) {
      if ((el.dataset[name] === 'on') === on) return;
      el.dataset[name] = on ? 'on' : '';
      set(on);
    }

    // ── The steps of a reply with tools, as foldOutputSteps() puts them together ──

    function fold(version) {
      const box = version.querySelector('#response-content-container'), kids = box ? [...box.children].filter((el) => !el.matches('[data-subagent]') && !el.querySelector(':scope > .status-description')) : [];
      while (kids.length && kids[kids.length - 1].matches('.msg-text, .raw-text, .sources')) kids.pop();
      const has = (selector) => kids.some((el) => el.matches(selector) || el.querySelector(selector));
      if (!has('[data-tool]') || has('[data-do="allow"]')) return;
      const thought = Number((/Thought for (\d+)/.exec(box.textContent) || [0, 0])[1]), tokens = M.tokens(version);
      const row = T.el(html`<div class="steps w-full"><button type="button" data-do="fold" aria-expanded="false" class="py-0.5 text-[0.90625rem] text-base-400 dark:text-base-500 hover:text-base-500 dark:hover:text-base-400 transition block text-start"><div class="w-full flex items-center justify-between gap-2"><div>Worked for ${thought + Math.max(2, Math.round(tokens / 50))} seconds</div>${T.raw(M.chevron(2.75))}</div></button><div hidden></div></div>`);
      kids[0].before(row);
      row.lastElementChild.append(...kids);
    }

    // Rows of a chat, and what only the direction changes: messages of channels
    const ROWS = '.message-listitem, .ch-message';
    function dress(row) {
      if (!row.matches('.message-listitem')) { direct(row.querySelector(':scope > .flex.w-full') || row, now.direction); return; }
      // Search shows a chat small, and always with bubbles
      const message = row.lastElementChild, small = Boolean(row.closest('.chat-preview'));
      swap(row, now.wide, 'max-w-full', 'max-w-[58rem] mx-auto');
      direct(message, now.direction);
      if (message.matches('.user-message')) asked(message, now.bubble || small);
      // An edit takes texts out, which leaves what stood beside them
      row.querySelectorAll(':not(.msg-text) + .raw-text, .raw-text:first-child').forEach((raw) => raw.remove());
      row.querySelectorAll('.msg-text').forEach((text) => {
        const user = Boolean(text.closest('.chat-user'));
        if (user) text.setAttribute('dir', 'auto');
        text.querySelectorAll('p:not([dir]), h1:not([dir]), h2:not([dir]), h3:not([dir]), h4:not([dir]), ul:not([dir]), ol:not([dir]), li:not([dir]), blockquote:not([dir])').forEach((el) => el.setAttribute('dir', 'auto'));
        plain(text, user ? now.user : now.assistant);
      });
      row.querySelectorAll('[data-detail]').forEach((button) => follow(button, 'detail', now.details, (open) => {
        button.nextElementSibling.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
      }));
      row.querySelectorAll('.code-block').forEach((block) => follow(block, 'folded', now.code, (shut) => {
        if (shut === !block.querySelector('.cm-editor').hidden) M.collapse(block.querySelector('[data-do="collapse"]'), block);
      }));
      row.querySelectorAll('.branch').forEach((version) => {
        if (!now.steps) M.unfold(version);
        else if (!row.matches('.streaming') && !version.querySelector('.steps, .edit-form')) fold(version);
      });
      row.querySelectorAll('[data-do="regenerate"]').forEach((button) => { if (now.menu) button.setAttribute('aria-haspopup', 'menu'); else button.removeAttribute('aria-haspopup'); });
    }

    function all() {
      read();
      document.querySelectorAll(ROWS).forEach(dress);
    }
    new MutationObserver((records) => {
      const rows = new Set();
      records.forEach(({ target, addedNodes }) => {
        const row = addedNodes.length && target.closest(ROWS);
        if (row) rows.add(row);
        else addedNodes.forEach((node) => { if (node.nodeType === 1) [node, ...node.querySelectorAll(ROWS)].forEach((el) => { if (el.matches(ROWS)) rows.add(el); }); });
      });
      rows.forEach(dress);
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('tdp:pref', all);
    // A reply that has come to its end. preview.js says so for the scripts of a theme
    window.addEventListener('tdp-context', (e) => {
      if (e.detail?.source === 'socket' && pref('Auto-Copy Response to Clipboard', false)) [...document.querySelectorAll('.message-listitem [data-do="copy"]')].filter((it) => it.offsetParent).at(-1)?.click();
    });
    all();
  },
});
