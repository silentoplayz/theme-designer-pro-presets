// Made after Theme Gallery by zmnatz, Copyright (c) 2026 Zaven, MIT License: https://github.com/zmnatz/open-webui-plugin-protocol
// Its license, and that of the parts of Open WebUI in here: docs/LICENSES.txt
/**
 * The Themes widget on Home and its page, which Theme Designer Pro adds to an Open WebUI.
 *
 * The real one draws each theme from its colors. In here the cards have the gallery's own pictures,
 * and a click puts the theme on through the page around this frame, as Settings > Themes does.
 * They are there for as long as the function is on (Settings > Functions, plugins.js), with the valves it needs.
 *
 *   T.themes.on()      whether there is a widget
 *   T.themes.widget()  its element, for the tile that composer.js lays out
 */
window.TDPMock.add({
  name: 'themes-widget',
  icons: {
    'tg-grid': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h3A1.5 1.5 0 0 1 10 5.5v3A1.5 1.5 0 0 1 8.5 10h-3A1.5 1.5 0 0 1 4 8.5ZM14 5.5A1.5 1.5 0 0 1 15.5 4h3A1.5 1.5 0 0 1 20 5.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 14 8.5ZM4 15.5A1.5 1.5 0 0 1 5.5 14h3a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 8.5 20h-3A1.5 1.5 0 0 1 4 18.5ZM14 15.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3a1.5 1.5 0 0 1-1.5-1.5Z"></path></svg>',
    'tg-back': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"></path></svg>',
    'tg-on': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"></path></svg>',
    'tg-check': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"></path></svg>',
  },
  css: `
.tg { --tg-line: var(--color-base-950); --tg-gap: var(--color-base-0); }
.dark .tg { --tg-line: var(--color-base-50); --tg-gap: var(--color-base-900); }
/* Two rows of whole cards in the height that a tile has, one in a low tile, three in a high one */
.tg-strip { container-type: size; min-height: 0; flex: 1; margin-inline-end: -1.25rem; }
.tg-row {
  --rows: 2; --high: calc((100cqh - (var(--rows) - 1) * 0.5rem) / var(--rows));
  display: grid; grid-auto-flow: column; height: 100%; gap: 0.5rem; padding-inline-end: 1.25rem;
  grid-template-rows: repeat(var(--rows), minmax(0, 1fr)); grid-auto-columns: calc(var(--high) * 1.6);
  overflow: auto hidden; scroll-snap-type: x proximity; scrollbar-width: none; overscroll-behavior-x: contain;
}
.tg-row::-webkit-scrollbar { display: none; }
@container (max-height: 7.5rem) { .tg-row { --rows: 1; } }
@container (min-height: 17rem) { .tg-row { --rows: 3; } }
.tg-card { position: relative; display: block; min-width: 0; overflow: hidden; border-radius: 0.75rem; scroll-snap-align: start; text-align: start; cursor: pointer; }
.tg-pic { position: absolute; inset: 0; display: block; overflow: hidden; background: var(--page); }
.tg-pic > i { position: absolute; border-radius: 99px; background: var(--line); }
.tg-pic > .side { inset: 0 auto 0 0; width: 20%; border-radius: 0; background: var(--side); }
.tg-pic > .bubble { top: 14%; right: 8%; width: 30%; height: 12%; background: var(--said); }
.tg-pic > .text { top: 36%; left: 28%; width: 52%; height: 5%; }
.tg-pic > .text + .text { top: 47%; width: 38%; }
.tg-pic > .input { bottom: 12%; left: 28%; right: 8%; height: 15%; }
.tg-pic > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.2s; }
.tg-card:hover .tg-pic > img { transform: scale(1.03); }
.tg-row .tg-name { position: absolute; inset: auto 0 0; padding: 1.25rem 0.5rem 0.3rem; font-size: 0.6875rem; line-height: 1rem; color: #171717; background: linear-gradient(transparent, #fffc 45%, #fffe); }
.dark .tg-row .tg-name { color: #fff; background: linear-gradient(transparent, #000c); }
.tg-row .tg-card::after, .tg-grid .tg-pic::after { content: ''; position: absolute; inset: 0; border: 1px solid color-mix(in srgb, var(--tg-line) 12%, transparent); border-radius: 0.75rem; pointer-events: none; }
.tg-row .tg-card[aria-pressed="true"]::after, .tg-grid .tg-card[aria-pressed="true"] .tg-pic::after { border: 2px solid var(--tg-line); box-shadow: inset 0 0 0 1.5px var(--tg-gap); }
.tg-row .tg-card:focus-visible { outline: 2px solid var(--tg-line); outline-offset: -2px; }
.tg-worn { position: absolute; top: 0.4rem; inset-inline-end: 0.4rem; z-index: 1; display: none; padding: 0.2rem; border-radius: 99px; color: var(--tg-gap); background: var(--tg-line); }
.tg-card[aria-pressed="true"] .tg-worn { display: block; }
.tg-card[aria-busy="true"] .tg-pic > img { opacity: 0.45; }
.tg-page { max-width: 70rem; } .tg-page > p { user-select: text; }
.tg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: 1.25rem 1rem; }
.tg-card[hidden], .tg [data-undo][hidden] { display: none; }
.tg-grid .tg-card { overflow: visible; border-radius: 0; }
.tg-grid .tg-pic { position: relative; aspect-ratio: 16 / 10; border-radius: 0.75rem; }
.tg-grid .tg-card:focus-visible { outline: none; }
.tg-grid .tg-card:focus-visible .tg-pic { outline: 2px solid var(--tg-line); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .tg-pic > img { transition: none; } .tg-card:hover .tg-pic > img { transform: none; } }
`,
  run(T) {
    const { html } = T, D = window.__tdpDialogs, icon = (name, cls) => T.icon('tg-' + name, cls);
    // The page around says which themes there are and which is on. One that takes the gallery's pictures says nothing
    const given = JSON.parse(document.getElementById('tdp-designer').textContent);
    let themes = (given && given.lists && given.lists.themes) || null, now = (given && given.now) || {}, failed = '', slow = 0;
    // asked: the theme that is about to go on. back: what Undo puts on again, for as long as the theme after it is on
    const st = T.store('themes-widget', { asked: null, back: null, left: 0 });
    const fn = (id) => (T.stored('plugins').items || T.contents.functions.map((it) => ({ ...it, on: true }))).find((it) => it.id === id && it.on);
    // These valves take them away too, as widget_is_on() does there
    const isOn = () => { const it = given && fn('theme_designer_pro'), set = (it && it.values) || {}; return !!it && ['show_themes_widget', 'allow_personal_themes', 'enable_community_themes'].every((key) => set[key] !== false); };
    const nameOf = (file) => ((themes || []).find((it) => it.file === file) || {}).name || '';
    const views = new Set(), tabs = new Set();

    // ── Putting one on, and taking it back ──

    const tell = (pick) => parent.postMessage({ __tdpPreview: true, kind: 'designer', pick }, '*');
    function send(picks) {
      // What is open and where it is scrolled to goes along, as another theme can build this frame anew
      window.__tdpState.send();
      picks.forEach(tell);
      clearTimeout(slow);
      slow = setTimeout(() => { if (st.asked) stop('No answer. Try again.'); }, 20000);
    }
    function stop(why) { st.asked = null; failed = why; T.save(); say(); }
    function put(file) {
      if (file === now.theme && !now.changed) return;
      const go = () => {
        failed = '';
        st.asked = { file, was: now.changed ? null : { ...now, on: undefined } };
        say();
        send([{ theme: file }]);
      };
      if (D.atStake()) T.confirm(`Put ${nameOf(file)} on?`, 'It takes the place of the design you have now.', go, null, 'Put it on');
      else go();
    }
    function undo() {
      const { was } = st.back, scene = was.fx ? { fx: was.fx } : was.gradient ? { gradient: was.gradient } : null;
      st.back = null;
      // Home and the Studio hold a design with a palette, the full-screen preview one preset at a time
      const isDesign = 'own' in was || 'changed' in was;
      send(was.theme ? [{ theme: was.theme }] : scene && !isDesign ? [scene] : [{ h: was.h, c: was.c, l: was.l, whole: true }, ...(scene ? [scene] : [])]);
      failed = '';
      T.save();
      say();
    }
    function heard() {
      if (st.asked && now.theme === st.asked.file) { st.back = st.asked.was && { file: st.asked.file, was: st.asked.was }; st.asked = null; T.save(); }
      // Another one was put on somewhere else since
      else if (!st.asked && st.back && now.theme !== st.back.file) { st.back = null; T.save(); }
      say();
    }
    window.addEventListener('message', (e) => {
      const d = e.data;
      if (e.source !== parent || !d || d.__tdpPreview !== true || d.kind !== 'designer') return;
      if (d.now) now = d.now;
      if (d.failed && st.asked) stop(`${nameOf(st.asked.file) || 'The theme'} didn’t load.`);
      const isNew = d.lists && !themes;
      if (d.lists) themes = d.lists.themes;
      if (isNew) views.forEach((view) => view.isConnected && view.fill());
      heard();
    });

    // Each card has its theme's picture in this mode
    window.addEventListener('tdp-mode', () => { views.forEach((view) => view.isConnected && view.fill()); say(); });

    // What is on is marked, and said beside the title
    function say() {
      views.forEach((view) => {
        // One that was just filled is marked too, before it is on the page
        if (view.isConnected) view.wasHere = true;
        else if (view.wasHere) { views.delete(view); return; }
        view.querySelectorAll('.tg-card').forEach((card) => {
          card.setAttribute('aria-pressed', String(card.dataset.theme === now.theme));
          card.toggleAttribute('aria-busy', false);
          if (st.asked && card.dataset.theme === st.asked.file) card.setAttribute('aria-busy', 'true');
        });
        const text = failed || (st.asked ? `Applying ${nameOf(st.asked.file)}…` : nameOf(now.theme)), said = view.querySelector('[data-said]');
        if (said.textContent !== text) said.textContent = text;
        view.querySelector('[data-undo]').hidden = !st.back || !!st.asked;
      });
    }

    // ── The cards ──

    const LINK = 'cursor-pointer truncate hover:text-base-600 dark:hover:text-base-300', MUTED = 'text-base-400 dark:text-base-500';
    const mode = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    function card(it, isLarge) {
      // Its colors, for as long as there is no picture
      const ramp = it[mode()], dark = mode() === 'dark', colors = dark ? [11, 10, 8, 6] : [0, 1, 2, 4];
      const pic = html`<span class="tg-pic" style="${['page', 'side', 'line', 'said'].map((name, i) => `--${name}: ${ramp[colors[i]]}`).join('; ')}">${['side', 'bubble', 'text', 'text', 'input'].map((part) => html`<i class="${part}"></i>`)}<span class="tg-worn">${icon('check', 'size-2.5')}</span></span>`;
      return html`<button type="button" class="tg-card" data-theme="${it.file}" data-pic="${it.pics[mode()]}" aria-pressed="false" ${!isLarge && html`data-tip="${it.about}"`}>${pic}${isLarge
        ? html`<span class="mt-2 flex items-baseline justify-between gap-2 px-0.5"><span class="truncate text-sm">${it.name}</span><span class="shrink-0 text-xs ${MUTED}">${it.kind}</span></span><span class="line-clamp-2 px-0.5 text-xs leading-4 text-base-500 dark:text-base-400">${it.about}</span>`
        : html`<span class="tg-name truncate">${it.name}</span>`}</button>`;
    }
    // A picture is only asked for once its card is about to be seen
    function lazy(view, box) {
      const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        seen.unobserve(target);
        if (!target.dataset.pic) return;
        const img = Object.assign(new Image(), { alt: '', decoding: 'async', draggable: false });
        img.addEventListener('load', () => target.querySelector('.tg-pic').append(img));
        img.src = target.dataset.pic;
      }), { root: box, rootMargin: '300px' });
      view.querySelectorAll('.tg-card').forEach((one) => seen.observe(one));
    }
    const status = (cls) => html`<span class="min-w-0 truncate ${cls}" role="status" data-said></span><button type="button" class="shrink-0 text-base-700 hover:underline dark:text-base-200" data-undo hidden>Undo</button>`;
    function listen(view) {
      T.on(view, 'click', '[data-theme]', (hit) => put(hit.dataset.theme));
      T.on(view, 'click', '[data-undo]', undo);
      views.add(view);
    }

    function widget() {
      const arrow = (by, name, label) => html`<button type="button" class="flex size-5 items-center justify-center rounded-full transition hover:text-base-700 disabled:opacity-30 dark:hover:text-base-200" aria-label="${label}" data-tip="${label}" data-by="${by}">${icon(name, 'size-3')}</button>`;
      const view = T.el(html`<section class="tg flex h-full flex-col overflow-hidden px-5 py-2.5 text-start text-[0.8125rem]"><h3 class="mb-1.5 flex h-5 shrink-0 items-center gap-3 text-xs ${MUTED}"><button type="button" class="${LINK}" data-all data-tip="Click for all themes">Themes</button><span class="flex min-w-0 flex-1 items-center justify-end gap-2">${status('')}</span><span class="-me-1 flex shrink-0 items-center">${arrow(-1, 'back', 'Earlier themes')}${arrow(1, 'on', 'More themes')}</span></h3><div class="tg-strip"><div class="tg-row" data-row role="group" aria-label="Themes" tabindex="-1"></div></div></section>`);
      const row = view.querySelector('[data-row]'), ends = () => { const most = row.scrollWidth - row.clientWidth - 2; view.querySelector('[data-by="-1"]').disabled = row.scrollLeft < 2; view.querySelector('[data-by="1"]').disabled = row.scrollLeft >= most; };
      let still = 0, isBack = false;
      view.fill = () => {
        T.fill(row, themes ? themes.map((it) => card(it)) : html`<p class="${MUTED}">Loading themes…</p>`);
        if (themes) lazy(view, row);
        // Where it was before the frame was built anew. A tile that has no size yet can't be scrolled
        requestAnimationFrame(() => { row.scrollLeft = st.left; isBack = true; ends(); });
        say();
      };
      row.addEventListener('scroll', () => { ends(); clearTimeout(still); still = setTimeout(() => { if (isBack && row.clientWidth) { st.left = row.scrollLeft; T.save(); } }, 150); }, { passive: true });
      new ResizeObserver(ends).observe(row);
      T.on(view, 'click', '[data-by]', (hit) => {
        const wide = row.querySelector('.tg-card').offsetWidth + 8, by = Math.max(1, Math.floor(row.clientWidth / wide)) * wide;
        row.scrollBy({ left: hit.dataset.by * by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      T.on(view, 'click', '[data-all]', () => T.open('themes'));
      listen(view);
      view.fill();
      // Its tile is in the page a moment later
      requestAnimationFrame(say);
      return view;
    }

    // ── All of them on a page of their own ──

    T.page('themes', {
      title: 'Themes',
      icon: 'tg-grid',
      draw(host, params, tab) {
        if (!isOn()) { T.fill(host, html`<div class="flex h-full items-center justify-center text-sm ${MUTED}">Unavailable</div>`); return; }
        const view = T.el(html`<div class="tg tg-page mx-auto flex w-full flex-col px-5 pb-6"><header class="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 bg-base-0 px-3 py-3 dark:bg-base-900"><h1 class="text-xl">Themes</h1><input type="search" class="min-w-[8rem] flex-1 rounded-xl border border-base-100 bg-transparent px-3 py-1.5 text-sm outline-hidden dark:border-base-800" placeholder="Search" aria-label="Search themes" autocomplete="off" value="${tab.params.q || ''}"><span class="flex max-w-full items-center gap-2 text-xs text-base-500 dark:text-base-400">${status('')}</span></header><div class="tg-grid" data-cards></div><p class="hidden py-16 text-center text-sm ${MUTED}" data-none>No themes found</p><p class="mt-6 text-xs ${MUTED}">A click puts a theme on for you alone. To change it or make your own, open Settings, then Themes in the Personal section. Made after Theme Gallery by zmnatz.</p></div>`);
        const cards = view.querySelector('[data-cards]'), field = view.querySelector('input');
        const find = () => {
          const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
          let count = 0;
          (themes || []).forEach((it) => {
            const text = `${it.name} ${it.about} ${it.kind} ${it.moves ? 'animated' : 'still'}`.toLowerCase(), has = words.every((word) => text.includes(word));
            cards.querySelector(`[data-theme="${CSS.escape(it.file)}"]`).hidden = !has;
            count += has;
          });
          view.querySelector('[data-none]').classList.toggle('hidden', !themes || !!count);
        };
        view.fill = () => { T.fill(cards, themes ? themes.map((it) => card(it, true)) : html`<p class="${MUTED}">Loading themes…</p>`); if (themes) { lazy(view, host); find(); } say(); };
        field.addEventListener('input', () => { tab.params.q = field.value; find(); T.save(); });
        T.fill(host, '');
        host.append(view);
        listen(view);
        tabs.add(tab);
        view.fill();
      },
      shown: say,
    });
    window.addEventListener('tdp:functions', () => { if (!isOn()) { tabs.forEach((tab) => T.close(tab)); tabs.clear(); } });

    T.themes = { on: isOn, widget };
    // The frame that a theme built anew: it is on already
    heard();
  },
});
