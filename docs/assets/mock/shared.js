// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * A chat that somebody else shares, as routes/s/[id]/+page.svelte of Open WebUI 0.14.3 shows it:
 * to read, to copy from and to clone. They are the ones of contents/shared/, and Search has them
 * under "Shared with you". T.follow('/s/shared-list-themes') opens one.
 * An admin opens the other people's chats here as well, from Settings: T.theirs(key).
 */
window.TDPMock.add({
  name: 'shared',
  css: `
.shared-chat :is([data-do="edit"], [data-do="remove"], [data-do="resume"], [data-do="regenerate"], [data-do="good"], [data-do="bad"], [data-do="speak"], [data-do="side"], [data-do="run"], .followups-wrap) { display: none !important; }
`,
  run(T) {
    const { html } = T, chat = window.__tdpChat, draw = window.__tdpDraw;
    // The markup of a chat out of its turns, [{ q, answers: [{ model, text }] }]
    function drawn(turns, days) {
      let session = 0;
      return draw.from(Math.floor(days), turns.map(({ q, answers }, i) => {
        const replies = answers.map(({ model, text }) => { const tokens = Math.round(text.length / 3.8); return { model, body: draw.markdown(text), stats: `Eval Count: ${tokens} | Session: ${session + tokens + 40} tokens` }; });
        session += Math.round((answers[0] || { text: '' }).text.length / 3.8) + 40;
        const one = replies[0] && draw.aiRow(replies[0].stats, replies[0].body).replace(/(class="ai-model[^>]*>)[^<]*/, (all, tag) => tag + T.esc(replies[0].model));
        return draw.userRow(draw.markdown(q), i > 0) + (replies.length > 1 ? draw.aiSideBySide(replies) : one || '');
      }).join(''));
    }
    // A chat of somebody else: { key, title, by, days }, or nothing. From then on it can be read, cloned and exported by its key
    T.theirs = (key) => {
      const shared = T.contents.shared.find((one) => one.key === key), it = shared || T.contents.rated.find((one) => one.key === key) || (T.countedChat && T.countedChat(key));
      if (it && !window.__tdpChats[key]) window.__tdpChats[key] = { title: it.title, html: drawn(it.turns, it.days) };
      return it;
    };
    T.page('shared-chat', {
      title: 'Shared chat', icon: 'chat',
      draw(view, params) {
        const it = T.theirs(params.key);
        if (!it) { T.fill(view, html`<div class="flex h-full items-center justify-center text-sm text-base-500">This chat isn't shared with you</div>`); return 'Shared chat'; }
        const at = new Date(Date.now() - it.days * 864e5);
        T.fill(view, html`<div class="shared-chat relative flex h-full min-h-0 flex-col text-base-700 dark:text-base-100"><div class="@container flex min-h-0 flex-1 flex-col overflow-auto scrollbar-thin" data-scroll tabindex="0" aria-label="${it.title}">
<header class="sticky top-0 z-30 mx-auto w-full max-w-[58rem] shrink-0 bg-base-0 px-2 dark:bg-base-900"><div class="flex items-center gap-3 px-3 py-2"><h1 class="min-w-0 truncate text-[0.9375rem] font-normal text-base-700 dark:text-base-300" title="${it.title}">${it.title}</h1><time class="ms-auto shrink-0 whitespace-nowrap text-xs text-base-400 dark:text-base-500" datetime="${at.toISOString()}">${at.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time></div></header>
<div class="w-full py-2" data-by="${it.by}" data-list id="shared-messages-${it.key}" style="padding-bottom: 5rem"></div></div>
<div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center gap-2 bg-linear-to-t from-base-0 dark:from-base-900 to-transparent pb-5 pt-10"><button type="button" data-clone class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0 pointer-events-auto">Clone Chat</button></div></div>`);
        view.querySelector('[data-list]').innerHTML = chat.html(it.key);
        T.on(view.firstElementChild, 'click', '[data-clone]', () => { T.chat(); chat.fork(chat.html(it.key), 'Clone of ' + it.title); });
        const scroll = view.querySelector('[data-scroll]');
        scroll.scrollTop = scroll.scrollHeight;
        return it.title;
      },
    });
  },
});
