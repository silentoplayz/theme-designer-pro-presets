// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The encrypted chats of Open WebUI 0.14.3 in the page's mock, after channel/EncryptedChannel.svelte: in a
 * direct message or a private group, never saved, and gone once one leaves. Nothing is encrypted in here,
 * since nothing is sent: the people and their codes are made up. T.encrypted(name) joins one.
 */
window.TDPMock.add({
  name: 'encrypted',
  icons: {
    'enc-user': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18V17C7 14.2386 9.23858 12 12 12C14.7614 12 17 14.2386 17 17V18"/><path d="M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z"/><circle cx="12" cy="12" r="10"/></svg>',
  },
  run(T) {
    const { html, icon } = T, C = T.channels, rooms = T.store('encrypted', {}), timers = {};
    const PLAIN = 'h-7 rounded-lg bg-base-100 px-2.5 text-xs font-normal text-base-800 transition hover:bg-base-100/70 dark:bg-base-850 dark:text-base-0 dark:hover:bg-base-850/60';
    const code = () => [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join('');
    const page = (name) => document.querySelector(`.enc-page[data-room="${name}"]`);
    const clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    const row = (m, before) => (m.joined ? html`<p class="px-4 py-1 text-[0.6875rem] font-normal text-base-500 dark:text-base-400">${m.joined} joined</p>` : html`<div class="flex flex-col justify-between w-full max-w-full mx-auto group hover:bg-base-300/5 dark:hover:bg-base-700/5 relative px-4 ${before !== m.who && 'pt-2.5 pb-0.5'}" data-secret><div class="flex w-full"><div class="w-6 shrink-0">${before !== m.who && html`<div class="mt-0.5">${C.face(m.who, 'size-6')}</div>`}</div><div class="flex-auto w-0 ps-3">
      ${before !== m.who ? html`<h3 class="flex min-w-0 items-baseline gap-1.5 leading-5"><div class="min-w-0 truncate text-[0.8125rem] font-medium text-base-900 dark:text-base-100">${T.who(m.who)}</div><div class="shrink-0 translate-y-px text-[0.6875rem] leading-4 text-base-500 dark:text-base-400 font-normal">${m.t}</div>${state(m)}</h3>` : html`<h3 class="sr-only">${m.who}</h3>`}
      <div class="flex items-baseline gap-2"><div class="markdown-prose ch-prose min-w-0"><p dir="auto">${T.raw(m.text)}</p></div>${before === m.who && state(m)}</div></div></div></div>`);
    const state = (m) => m.who === T.me && (m.got ? html`<span class="hover-reveal shrink-0 translate-y-px text-[0.6875rem] leading-4 font-normal text-base-500 dark:text-base-400">Delivered</span>` : html`<span class="shrink-0 translate-y-px text-[0.6875rem] leading-4 font-normal text-base-500 dark:text-base-400">Sending…</span>`);
    const log = (r) => html`<div class="min-h-full flex flex-col justify-end">${!r.messages.length && html`<div class="px-4 py-6 text-sm text-base-500 dark:text-base-400"><p>${r.status === 'joining' ? 'Joining encrypted chat…' : 'Messages are end-to-end encrypted and aren’t saved.'}</p><p class="mt-1 text-xs">Leaving or reloading clears this device’s chat.</p></div>`}${r.messages.map((m, i) => row(m, i ? r.messages[i - 1].who : ''))}</div>`;
    const typing = (r) => r.typing && html`<div class="flex items-center gap-1.5 px-1 pb-2 text-xs text-base-500 dark:text-base-400" role="status"><span class="ch-dots"><i></i><i></i><i></i></span><div><span class="font-normal text-base-1000 dark:text-base-0">${r.typing}</span> is typing...</div></div>`;
    const tooLong = (r) => new TextEncoder().encode(r.draft || '').length > 16384;
    const sends = (r) => r.status === 'active' && !tooLong(r) && !!(r.draft || '').trim();
    const sendButton = (r) => html`${tooLong(r) && html`<span class="me-auto text-xs text-base-500" role="status">Message exceeds the 16 KiB limit.</span>`}<button type="button" aria-label="Send message" data-tip="Send message" class="${sends(r) ? 'bg-base-1000 text-base-0 hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100' : 'text-base-0 bg-base-200 dark:text-base-900 dark:bg-base-700'} transition rounded-full size-7 flex items-center justify-center self-center" data-enc="send" ${T.raw(sends(r) ? '' : 'disabled')}>${icon('p-send', 'size-4')}</button>`;
    const NAV_LEAVE = html`<button type="button" class="h-7 rounded-lg px-2 text-xs text-base-500 hover:bg-base-50/60 dark:text-base-400 dark:hover:bg-base-800/60" data-enc="leave">Leave</button>`;

    function draw(name) {
      const box = page(name), r = rooms[name], c = C.all()[name];
      if (!box || !r) return;
      const isOver = r.status === 'ended', field = box.querySelector('textarea'), hadFocus = field && field === document.activeElement;
      T.fill(box, html`<nav class="sticky top-0 z-30 w-full shrink-0 px-1.5 md:px-3 pt-0.5 pb-1 flex items-center drag-region"><div class="min-w-0 flex-1 flex items-center gap-1.5"><div class="shrink-0 justify-center flex items-center">${c && c.dm ? C.facesOf(c) : icon('p-lock', 'size-3.5')}</div><div class="min-w-0 truncate text-start text-[0.9375rem] font-normal text-base-700 dark:text-base-300">${name}</div><span class="ms-2 shrink-0 text-[0.6875rem] text-base-500 dark:text-base-400">Encrypted</span></div>
        <div class="flex flex-none items-center gap-1 shrink-0">${!isOver && html`<button type="button" aria-label="${r.members.length} participants" data-tip="Participants" class="flex h-7 items-center gap-1 px-1.5 rounded-lg text-base-500 dark:text-base-400 hover:bg-base-50/60 dark:hover:bg-base-800/60 transition-colors" data-enc="members">${icon('enc-user', 'size-4')}<span class="text-xs tabular-nums" data-count>${r.members.length}</span></button>`}${NAV_LEAVE}</div></nav>
        ${isOver ? html`<div class="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center" role="status"><h2 class="text-xs font-normal text-base-500 dark:text-base-400">Encrypted chat ended</h2><button type="button" class="${PLAIN}" data-enc="leave">Return to conversation</button></div>`
          : html`<div class="flex-1 min-h-0 overflow-y-auto pt-6 pb-2.5" role="log" aria-label="Encrypted messages" aria-live="polite" data-log>${log(r)}</div>
        <div class="shrink-0 pb-3 px-3"><div data-typing>${typing(r)}</div><div class="flex-1 flex flex-col relative w-full shadow-sm rounded-2xl border border-base-100/60 dark:border-base-800/50 hover:border-base-100 focus-within:border-base-100 hover:dark:border-base-800 focus-within:dark:border-base-800 transition bg-base-0 dark:bg-base-400/5 dark:text-base-100" id="message-input-container"><div class="px-2"><div class="scrollbar-hidden bg-transparent dark:text-base-100 outline-hidden w-full pt-2 pb-0.5 px-1 resize-none h-fit max-h-96 overflow-auto"><textarea class="grow-text ch-text block w-full resize-none bg-transparent text-sm outline-hidden" rows="1" aria-label="Type here..." placeholder="Type here..." ${T.raw(r.status === 'active' ? '' : 'readonly')}>${r.draft || ''}</textarea></div></div><div class="flex items-center justify-end gap-2 px-2 pb-2 pt-1" data-send>${sendButton(r)}</div></div></div>`}`);
      if (hadFocus && box.querySelector('textarea')) box.querySelector('textarea').focus();
      down(box);
      T.save();
    }
    const down = (box) => { const list = box.querySelector('[data-log]'); if (list) list.scrollTop = list.scrollHeight; };
    // What is new, without touching what is being typed
    function show(name) {
      const box = page(name), r = rooms[name];
      if (box && r && box.querySelector('[data-log]')) {
        T.fill(box.querySelector('[data-log]'), log(r));
        T.fill(box.querySelector('[data-typing]'), html`${typing(r)}`);
        box.querySelector('[data-count]').textContent = r.members.length;
        down(box);
      }
      T.save();
    }

    // What comes next in a chat, one thing after the other: [milliseconds before it, what, its text]
    const DO = {
      start(r, name) { r.status = 'active'; C.all()[name].secret = r.members.map((m) => m.name).filter((who) => who !== T.me).concat(T.me); draw(name); C.redraw(name); },
      join(r, name, who) { if (!r.members.some((m) => m.name === who)) { r.members.push({ name: who, code: code() }); r.messages.push({ joined: who }); } },
      type(r, name, who) { r.typing = who; },
      say(r, name, [who, text]) { r.typing = ''; r.messages.push({ who, text, t: clock() }); },
      got(r, name, id) { const m = r.messages.find((x) => x.id === id); if (m) m.got = true; },
    };
    function go(name) {
      const r = rooms[name];
      if (!r || timers[name] || !r.next.length) return;
      timers[name] = setTimeout(() => {
        timers[name] = 0;
        if (rooms[name] !== r || r.status === 'ended') return;
        const [, what, value] = r.next.shift();
        DO[what](r, name, value);
        show(name);
        go(name);
      }, r.next[0][0]);
    }
    const HELLO = {
      'Jonas Weber': ['There you are. The test server is test.example.com, and I’ll tell you the password on the phone.', 'Tell me when you’ve written it down, then I’ll close this.'],
      'Mia Chen': ['Oh, a secret one! What is it?'],
    };
    const NEXT = { 'Jonas Weber': 'Perfect. I’ll change the password tonight, so ask me for the new one tomorrow.' };
    function begin(name) {
      const c = C.all()[name], here = (c.secret || []).filter((who) => who !== T.me), late = C.others(c).filter((who) => !here.includes(who)).slice(0, 3);
      const r = rooms[name] = { status: 'joining', members: [...here, T.me].map((who) => ({ name: who, code: code() })), messages: [], next: [[900, 'start']], checked: [], draft: '', typing: '', n: 0 };
      late.forEach((who) => r.next.push([2200, 'join', who]));
      const first = here[0] || late[0];
      (HELLO[first] || ['I’m in. What is it?']).slice(0, here.length ? 2 : 1).forEach((text) => r.next.push([1300, 'type', first], [2200, 'say', [first, text]]));
    }
    // With the last one here the chat is over for everybody
    function end(name, isOver) {
      const r = rooms[name], c = C.all()[name];
      clearTimeout(timers[name]);
      timers[name] = 0;
      if (c) c.secret = null;
      if (isOver && r) { Object.assign(r, { status: 'ended', messages: [], next: [], typing: '', draft: '' }); draw(name); } else delete rooms[name];
      if (c) C.redraw(name);
      T.save();
    }
    function send(name) {
      const r = rooms[name], text = r.draft.trim(), others = r.members.filter((m) => m.name !== T.me);
      if (!sends(r)) return;
      const id = ++r.n, m = { id, who: T.me, text: C.typed(text), t: clock() };
      r.messages.push(m);
      r.draft = '';
      if (others.length) {
        const who = others[id % others.length].name;
        r.next.unshift([500, 'got', id]);
        r.next.push([900, 'type', who], [2000, 'say', [who, r.n === 1 && NEXT[who] || T.answerOf(who, C.all()[name])]]);
        clearTimeout(timers[name]);
        timers[name] = 0;
      }
      draw(name);
      page(name).querySelector('textarea').focus();
      go(name);
    }

    T.encrypted = (name) => T.open('encrypted', { name }, name);
    T.page('encrypted', {
      title: 'Encrypted chat', icon: 'p-lock',
      draw(view, { name }, tab) {
        const c = C.all()[name];
        if (!c || !T.has('Encrypted channels')) { setTimeout(() => T.close(tab)); return 'Encrypted chat'; }
        if (!rooms[name]) begin(name);
        T.fill(view, html`<div class="enc-page h-full max-h-full w-full min-w-0 flex flex-col" data-room="${name}"></div>`);
        draw(name);
        go(name);
        // Closing the tab is leaving, too
        const gone = new MutationObserver(() => { if (tab.el.isConnected) return; gone.disconnect(); if (rooms[name]) end(name); });
        gone.observe(document.body, { childList: true, subtree: true });
        return 'Encrypted chat';
      },
    });
    const at = (hit) => hit.closest('[data-room]').dataset.room;
    T.on(document.body, 'input', '.enc-page textarea', (field) => { const r = rooms[at(field)]; r.draft = field.value; T.fill(field.closest('.enc-page').querySelector('[data-send]'), html`${sendButton(r)}`); T.save(); });
    T.on(document.body, 'keydown', '.enc-page textarea', (field, e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      if (T.pref('Input/Enter Key Behavior', 'Enter to Send') !== 'Enter to Send' ? e.ctrlKey || e.metaKey : !e.shiftKey) { e.preventDefault(); send(at(field)); }
    });
    T.on(document.body, 'click', '.enc-page [data-enc]', (b) => {
      const name = at(b);
      if (b.dataset.enc === 'send') send(name);
      if (b.dataset.enc === 'members') members(name);
      if (b.dataset.enc === 'leave') { const tab = T.active(); end(name); T.close(tab); if (C.all()[name]) T.open('channel', { name }, name); }
    });

    function members(name) {
      const r = rooms[name];
      const list = () => html`${r.members.map((m, i) => html`<details class="group text-xs"><summary class="flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 font-normal text-base-900 dark:text-base-0 [&::-webkit-details-marker]:hidden">${C.face(m.name, 'size-6 shrink-0')}<span class="min-w-0 flex-1 truncate text-xs font-normal">${T.who(m.name)}</span><span class="shrink-0 text-xs font-normal text-base-500 dark:text-base-400" data-check>${r.checked.includes(m.code) ? 'Verified' : 'Verify'}</span>${icon('p-chevron', 'size-3 shrink-0 text-base-400 transition-transform group-open:rotate-90')}</summary>
        <div class="mx-2 mb-2 rounded-lg bg-base-50/60 p-2.5 dark:bg-base-850/60"><p class="text-[0.6875rem] leading-4 text-base-500 dark:text-base-400">Compare this code with this participant through another trusted channel. It changes when they rejoin.</p><code class="my-2 block break-all text-[0.6875rem] leading-4 text-base-700 dark:text-base-300">${m.code.match(/.{4}/g).join(' ')}</code>${m.name !== T.me && html`<button type="button" class="${PLAIN}" data-match="${i}">Codes match</button>`}</div></details>`)}
        <div class="flex justify-end px-2 pt-2"><button type="button" class="${PLAIN}" data-keys>Refresh encryption keys</button></div>`;
      const box = T.modal(html`<div class="m-auto max-w-full w-[30rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex items-center justify-between px-4 pt-3 mb-1 dark:text-base-100"><h2 class="text-sm font-medium">Participants</h2><button type="button" aria-label="Close" class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" data-close>${icon('p-close', 'size-4')}</button></div><div class="max-h-[50dvh] overflow-y-auto px-3 pb-4 dark:text-base-200">${list()}</div></div>`);
      box.setAttribute('aria-label', 'Participants');
      T.on(box, 'click', '[data-close]', () => T.closeModal());
      T.on(box, 'click', '[data-match]', (b) => { r.checked.push(r.members[b.dataset.match].code); b.closest('details').querySelector('[data-check]').textContent = 'Verified'; T.save(); });
      T.on(box, 'click', '[data-keys]', () => T.toast('Encryption keys refreshed'));
    }

    window.addEventListener('tdp:features', () => { if (!T.has('Encrypted channels')) Object.keys(rooms).forEach((name) => { if (rooms[name].status !== 'ended') end(name, true); }); });
  },
});
