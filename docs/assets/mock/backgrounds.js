/**
 * Backgrounds: the designer's tab for pictures, in Settings > Themes, and those pictures behind
 * the mock's pages. How much shows of the Chat Background Image (display.js), a picture for each
 * page and one for the sign-in page, how far they are dimmed, and whether an animation runs over
 * them.
 *
 * The rows, texts and rules are the designer's (BACKGROUNDS_JS and PICTURES_JS in
 * theme_designer_pro_event.py). As there, one set counts for all modes and is no part of a theme:
 * it stays in this frame's own store, and the page around it hears nothing of it.
 */
window.TDPMock.add({
  name: 'backgrounds',
  css: `
.bg-note { margin-bottom: 12px; }
.bg-behind { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; font-size: 0.75rem; color: var(--td-text); cursor: pointer; }
.bg-behind.is-off { opacity: 0.5; cursor: default; }
.bg-behind.is-off input { cursor: default; }
.bg-dimming { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
.bg-list { display: flex; flex-direction: column; gap: 8px; }
.bg-row { display: flex; align-items: center; gap: 10px; font-size: 0.75rem; color: var(--td-text); }
.bg-head { display: flex; align-items: center; gap: 10px; flex: 1 1 auto; min-width: 0; }
.bg-thumb { flex-shrink: 0; width: 44px; height: 26px; border: 1px solid var(--td-line); border-radius: 6px; background: var(--td-deep) center / cover no-repeat; }
.bg-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; line-height: normal; }
.bg-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bg-kind { font-size: 0.62rem; white-space: nowrap; }
.bg-controls { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.bg-label, .bg-val { font-size: 0.7rem; white-space: nowrap; }
.bg-kind, .bg-controls .bg-label, .bg-val, .bg-status { color: var(--color-base-600); }
.dark :is(.bg-kind, .bg-controls .bg-label, .bg-val, .bg-status) { color: var(--color-base-400); }
.bg-dimming .bg-label { font-size: 0.75rem; color: var(--td-text); }
.td-slider.bg-slide { flex-shrink: 0; width: 160px; }
.td-slider.bg-slide input { height: 16px; }
.td-slider.bg-slide input:disabled { cursor: default; }
.bg-val { flex-shrink: 0; width: 2.6rem; font-variant-numeric: tabular-nums; text-align: right; }
.bg-row.has-place { flex-wrap: wrap; row-gap: 8px; padding-top: 10px; border-top: 1px solid var(--td-line); }
.bg-place { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex-basis: 100%; padding-left: 54px; }
.bg-place .td-btn { padding: 6px 12px; border-radius: 16px; background: var(--td-deep); font-size: 0.66rem; white-space: nowrap; }
.light .bg-place .td-btn { background: var(--color-base-0); }
.bg-place .td-btn:hover { border-color: var(--color-base-500); }
.bg-place .td-btn.bg-remove { border-color: rgb(248 113 113 / 0.2); color: #f87171; }
.light .bg-place .td-btn.bg-remove { border-color: rgb(220 38 38 / 0.3); color: #b91c1c; }
.bg-place input[type="text"] { flex: 1 1 200px; min-width: 0; padding: 6px 10px; border: 1px solid var(--td-line); border-radius: 8px; background: var(--td-deep); font: inherit; font-size: 0.72rem; line-height: normal; color: var(--td-text); }
.bg-status { flex-basis: 100%; font-size: 0.68rem; }
.bg-status:empty { display: none; }
@media (max-width: 480px) {
  .bg-row { flex-wrap: wrap; row-gap: 6px; }
  .bg-head, .bg-controls { flex-basis: 100%; }
  .bg-list .td-slider.bg-slide { flex: 1 1 auto; width: auto; min-width: 0; }
}
`,
  run(T) {
    const D = window.__tdpDialogs, html = T.html, main = document.querySelector('.app main');
    const set = T.store('backgrounds', { chat: 100, dimming: 100, behind: true, pages: {}, auth: null });

    // The designer's list. What the mock calls them, where it has them
    const PAGES = [['workspace', 'Workspace', ['workspace']], ['notes', 'Library (Notes)', ['library', 'canvas', 'artifact']], ['calendar', 'Calendar', ['calendar']],
      ['tasks', 'Tasks', ['tasks', 'task']], ['teams', 'Teams', []], ['channels', 'Channels', ['channel']], ['settings', 'Settings', []], ['automations', 'Automations', ['automations']], ['playground', 'Playground', ['playground']]];

    // ── The pictures ──

    const own = () => T.picture.url();  // this person's Chat Background Image
    const pictureOf = (place) => (place === 'auth' ? set.auth : set.pages[place]) || null;
    const urlOf = (picture) => (!picture ? '' : picture.source === 'chat' ? own() : picture.url);
    // Only an address that can't leave the url() it stands in: one from the web, or an upload
    const SAFE = /^(?:https:\/\/[^\s"'()\\<>]{1,2048}|data:image\/(?:png|jpeg|gif|webp);base64,[\w+/=]+)$/;
    const drawable = (place) => { const picture = pictureOf(place), url = urlOf(picture); return picture && picture.share > 0 && SAFE.test(url) ? { url, much: picture.share } : null; };

    // The page in front of the chat. Beside each other, the chat shows, and so does its picture
    function pageInFront() {
      const page = main.classList.contains('page-mode') && T.active();
      if (page) return PAGES.find(([, , names]) => names.includes(page.name))?.[0] || 'other';
      // A team stands where a chat does, and has the chat's picture for as long as it has none
      return window.__tdpChat.key().startsWith('team:') && drawable('teams') ? 'teams' : '';
    }

    const CANVAS = '#owui-theme-canvas-bg:not([style*="display: none"])', WITH_ANIMATION = `body:has(> ${CANVAS})`;
    const CLEAR = '{ background-color: transparent !important; background-image: none !important; }';
    const UNDER_APP = 'content: "" !important; position: fixed !important; inset: 0 !important; z-index: -1 !important; pointer-events: none !important; ';
    const not = (...selectors) => selectors.map((selector) => `:not(${selector})`).join('');
    const KEEP_FILL = not('button', 'a', 'input', 'select', 'label', 'span', 'img', '.chat-user *', '[class*="rounded"]', '#message-input-container *', '[data-composer-id] *', '.sticky[class*="bg-base-1000"]');
    const PANELS = ['bg-base-', 'dark:bg-base-'].flatMap((fill) => [`[class^="${fill}"]${KEEP_FILL}`, `[class*=" ${fill}"]${KEEP_FILL}`]).join(', ');

    // Under the layer that Open WebUI would dim it with
    function dimmed(target, more, { url, much }) {
      const [color, ...ends] = document.documentElement.classList.contains('dark') ? ['var(--color-base-900)', 90, 65] : ['var(--color-base-0)', 95, 80];
      const [low, high] = ends.map((n) => `color-mix(in oklab, ${color} ${Math.round(n * (set.dimming / 100))}%, transparent)`);
      return `${target} { ${more}background-image: linear-gradient(to top, ${low}, ${high}), url("${url}") !important; background-size: cover !important; background-position: center !important; opacity: ${much / 100} !important; }`;
    }

    function rules() {
      const PICTURE = '.chat-bg > :first-child', DIMMER = '.chat-bg > :last-child', SETTINGS = 'body:has(> .modal.tdp-modal.page > .set-panel)';
      const front = pageInFront(), page = drawable(front), settings = drawable('settings'), auth = drawable('auth');
      const over = (where) => (set.behind ? [] : [`${where} .app { z-index: 1 !important; }`]);
      return [
        // The chat's picture and its dimmer fade together. It belongs to the chat, and no page has it
        front || !set.chat ? '.chat-bg { display: none !important; }' : '',
        `${PICTURE} { opacity: ${set.chat / 100} !important; }`,
        `${DIMMER} { opacity: ${Math.round(set.chat * set.dimming / 10) / 1000} !important; }`,
        ...(set.behind ? [`${WITH_ANIMATION} .chat-bg > * { z-index: -1 !important; }`] : []),
        ...(auth ? [
          dimmed('#auth-page#auth-page > div.absolute.h-full', 'background-color: transparent !important; ', auth),
          ...(set.behind ? [`${WITH_ANIMATION} #auth-page#auth-page > div.absolute.h-full { z-index: -1 !important; }`] : []),
        ] : []),
        ...(page ? [
          dimmed('.app::before', UNDER_APP, page),
          `.app, .app > :is(.sidebar-panel, .sidebar-rail), .app main, .app main > nav ${CLEAR}`,
          `.app :where(${PANELS}) ${CLEAR}`,
          ...over(WITH_ANIMATION),
        ] : []),
        // The app is out of sight there, all but this
        ...(settings ? [
          dimmed(`${SETTINGS} .app::before`, `${UNDER_APP}visibility: visible !important; `, settings),
          `.set-panel ${CLEAR}`,  // the list at its left keeps its fill
          ...over(`${WITH_ANIMATION}:has(> .modal.tdp-modal.page > .set-panel)`),
        ] : []),
      ].filter(Boolean).join('\n');
    }

    const style = document.createElement('style');
    style.id = 'theme-pictures';
    document.head.append(style);
    function paint() {
      const css = rules();
      if (style.textContent !== css) style.textContent = css;
    }
    paint();
    window.addEventListener('tdp:page', paint);
    window.addEventListener('tdp:chat', paint);
    window.addEventListener('tdp:picture', paint);
    new MutationObserver(paint).observe(main, { attributes: true, attributeFilter: ['class'] });

    // ── The tab ──

    const NOTES = {
      p: "Your Chat Background Image, and models and folders with a background image of their own, cover this theme in their chats. Each slider sets that image's opacity while you use this theme: at 100% it shows as Open WebUI shows it, at 0% it's hidden. It applies in every mode.",
      a: "Each person's Chat Background Image, and models with a background image of their own, cover this theme in their chats. Each slider sets that image's opacity for everyone using the instance theme: at 100% it shows as Open WebUI shows it, at 0% it's hidden. It applies in every mode. Folders belong to each person, so each sets theirs in their own theme.",
      behind: 'Off: these images cover the animation, more of it the higher their opacity. On: the animation stays on top of them at any opacity.',
      none: 'This mode has no Canvas FX animation, so the images stay in front of the theme here.',
      outside: 'This preview plays the animation behind the whole mock, so the images stay in front of it here.',
      dimming: 'Open WebUI lays a dimming layer over these images, and the sign-in page picture gets the same one. At 100% it stays as Open WebUI draws it. Lower thins it to brighten them, until at 0% they show clear.',
    };
    let host, scope, use;

    const slider = (name, value, off, data) => html`<label class="td-slider td-thin bg-slide"><input type="range" min="0" max="100" step="5" value="${value}" aria-label="${name}" ${T.raw(data)}${off ? T.raw(' disabled') : ''}></label><span class="bg-val">${value}%</span>`;

    function pageRow([key, name]) {
      const picture = pictureOf(key), isChat = picture?.source === 'chat', page = key === 'settings' ? 'Page, with the admin settings' : 'Page';
      return {
        key, name, picture,
        says: !picture ? `${page}, none set` : isChat ? `${page}, showing ${scope === 'p' ? 'your' : 'each person\'s own'} Chat Background Image` : page,
        place: { hint: 'https://example.com/background.jpg', label: `${name} picture address`, chat: true },
      };
    }
    const rows = () => [
      { key: 'chat', name: 'Chat Background Image', picture: { url: own(), share: set.chat }, says: scope === 'a' ? 'Each person\'s own' : own() ? 'Set in Preferences' : 'None set in Preferences' },
      ...PAGES.map(pageRow),
      ...(scope === 'a' ? [{ key: 'auth', name: 'Sign-in page', picture: set.auth, says: set.auth ? 'Before sign-in' : 'Before sign-in, none set', place: { hint: 'https://example.com/sign-in.jpg', label: 'Sign-in picture address' } }] : []),
    ];

    const button = (does, says, look = '') => html`<button type="button" class="td-btn${look}" data-bg-do="${does}">${says}</button>`;
    const placeMarkup = (picture, { hint, label, chat }) => html`<div class="bg-place">
      ${chat && button('chat', scope === 'p' ? 'Use my Chat Background Image' : 'Use each person\'s Chat Background Image')}
      ${button('upload', 'Upload picture')}<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden>
      <input type="text" placeholder="${hint}" aria-label="${label}" spellcheck="false" autocomplete="off">
      ${button('use', 'Use URL')}${picture && button('remove', 'Remove', ' bg-remove')}
      <span class="bg-status" role="status"></span></div>`;

    function drawRows() {
      const list = host.querySelector('.bg-list'), all = rows();
      const at = list.contains(document.activeElement) && document.activeElement, held = at && [at.closest('.bg-row').dataset.bg, at.dataset.bgDo];
      T.fill(list, html`${all.map(({ key, name, says, picture, place }) => html`<div class="bg-row${place ? ' has-place' : ''}" data-bg="${key}">
        <div class="bg-head"><span class="bg-thumb"></span><span class="bg-text"><span class="bg-name">${name}</span><span class="bg-kind">${says}</span></span></div>
        <div class="bg-controls"><span class="bg-label">Opacity</span>${slider(`Opacity of ${name}`, picture ? picture.share : 100, !picture, 'data-bg-share')}</div>
        ${place && placeMarkup(picture, place)}</div>`)}`);
      // An address goes in as a value, never as text of a style or of the markup
      all.forEach(({ picture, place }, i) => {
        const row = list.children[i], url = urlOf(picture);
        if (SAFE.test(url)) row.querySelector('.bg-thumb').style.backgroundImage = `url("${url}")`;
        if (place && /^https:/.test(picture?.url || '')) row.querySelector('input[type="text"]').value = picture.url;
      });
      if (held) (list.querySelector(`[data-bg="${held[0]}"] [data-bg-do="${held[1] || 'use'}"]`) || list.querySelector(`[data-bg="${held[0]}"] [data-bg-do="use"]`))?.focus({ preventScroll: true });
    }

    function changed() {
      use();
      paint();
      T.save();
    }
    // A new picture for a place, or none. It keeps the opacity of the one before
    const choices = {};  // counts them, so that an upload on its way gives way to a later choice
    function choose(place, next) {
      choices[place] = (choices[place] || 0) + 1;
      const picture = next && { ...next, share: pictureOf(place)?.share ?? 100 };
      if (place === 'auth') set.auth = picture; else if (picture) set.pages[place] = picture; else delete set.pages[place];
      changed();
      if (host.isConnected) drawRows();
    }
    async function upload(place, file, say) {
      if (file.size > 5 * 1024 * 1024) { say('The picture is over 5 MB.'); return; }
      if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) { say('Couldn\'t upload it: not a PNG, JPEG, GIF or WebP picture.'); return; }
      say('Uploading…');
      const choice = choices[place] = (choices[place] || 0) + 1;
      try {
        const url = await T.picture.smaller(file);
        if (choice === choices[place]) choose(place, { url });
      } catch (e) {
        if (choice === choices[place]) say('Couldn\'t upload it: the file can\'t be read as a picture.');
      }
    }

    const DOES = {
      chat: (place) => choose(place, { source: 'chat' }),
      upload: (place, row) => row.querySelector('input[type="file"]').click(),
      use(place, row, say) {
        const url = row.querySelector('input[type="text"]').value.trim();
        if (!url.startsWith('https://') || !SAFE.test(url)) say('Use an https:// address with no spaces, quotes or brackets.');
        else choose(place, { url });
      },
      remove: (place) => choose(place, null),
    };
    const sayIn = (row) => (text) => { row.querySelector('.bg-status').textContent = text; };

    D.parts.backgrounds = {
      alone: true,
      draw(place, around) {
        [host, scope, use] = [place, around.scope, around.use];
        T.fill(place, html`<div class="td-title td-bar"><span class="td-name">Open WebUI Backgrounds</span></div>
        <div class="td-box"><p class="td-hint bg-note">${NOTES[scope]}</p>
          <label class="bg-behind td-switch"><input type="checkbox" data-bg-behind${set.behind ? T.raw(' checked') : ''}><span>Draw the Canvas FX animation over these images</span></label>
          <p class="td-hint bg-note" data-bg-why></p>
          <div class="bg-dimming"><span class="bg-label">Dimming</span>${slider('Dimming over these images', set.dimming, false, 'data-bg-dimming')}</div>
          <p class="td-hint bg-note">${NOTES.dimming}</p>
          <div class="bg-list" role="group" aria-label="Opacity of each background image"></div></div>`);
        drawRows();
      },
      // An animation can run over them only where there is one, and only in this frame: the
      // gallery's preview of an animation runs it behind the whole frame
      show(now) {
        const box = host.querySelector('[data-bg-behind]'), effects = document.body.dataset.effects.split(' ');
        const why = effects.includes('canvas') ? 'behind' : effects.includes('page') && now.fx ? 'outside' : 'none';
        box.disabled = why !== 'behind';
        box.closest('label').classList.toggle('is-off', box.disabled);
        host.querySelector('[data-bg-why]').textContent = NOTES[why];
      },
    };

    T.on(document, 'click', '[data-bg-do]', (hit) => { const row = hit.closest('.bg-row'); DOES[hit.dataset.bgDo](row.dataset.bg, row, sayIn(row)); });
    T.on(document, 'keydown', '.bg-place input[type="text"]', (field, e) => { if (e.key === 'Enter') { const row = field.closest('.bg-row'); DOES.use(row.dataset.bg, row, sayIn(row)); } });
    T.on(document, 'change', '.bg-place input[type="file"]', (field) => {
      const row = field.closest('.bg-row'), file = field.files[0];
      field.value = '';  // so that the same file can be picked again
      if (file) upload(row.dataset.bg, file, sayIn(row));
    });
    T.on(document, 'change', '[data-bg-behind]', (box) => { set.behind = box.checked; changed(); });
    T.on(document, 'input', '.bg-slide input', (input) => {
      const value = Number(input.value), place = input.closest('.bg-row')?.dataset.bg;
      input.closest('label').nextElementSibling.textContent = `${value}%`;
      if (!place) set.dimming = value; else if (place === 'chat') set.chat = value; else pictureOf(place).share = value;
      changed();
    });
  },
});
