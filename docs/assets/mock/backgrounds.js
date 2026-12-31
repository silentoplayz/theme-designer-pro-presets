/**
 * Backgrounds: the designer's tab for pictures, in Settings > Themes, and those pictures behind
 * the mock's pages. How much shows of the Chat Background Image (display.js), a picture for each
 * page and one for the sign-in page, how far they are dimmed, and whether an animation runs over
 * them.
 *
 * The cards, texts and rules are the designer's (BACKGROUNDS_JS and PICTURES_JS in
 * theme_designer_pro_event.py). As there, one set counts for all modes and is no part of a theme:
 * it stays in this frame's own store, and the page around it hears nothing of it.
 */
window.TDPMock.add({
  name: 'backgrounds',
  css: `
.bg-tab { container-type: inline-size; }
.bg-tab > .td-title, .bg-list > .td-title { margin-bottom: 16px; }
.bg-list > .td-title { margin-top: 32px; }
.bg-grid { --columns: 1; display: grid; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)); gap: 16px; }
@container (min-width: 600px) { .bg-grid { --columns: 2; } }
@container (min-width: 960px) { .bg-grid { --columns: 3; } }
@container (min-width: 1280px) { .bg-grid { --columns: 4; } }
@container (min-width: 1560px) { .bg-grid { --columns: 5; } }
.bg-card, .bg-all { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid var(--td-line); border-radius: 16px; background: var(--td-deep); color: var(--td-text); line-height: normal; }
.light :is(.bg-card, .bg-all) { background: var(--color-base-0); }
.bg-card.is-over { border-color: var(--td-accent); box-shadow: 0 0 0 2px var(--td-accent); }
.bg-foot { display: flex; flex: 1; flex-direction: column; gap: 12px; padding: 14px 16px 16px; }
.bg-head { display: flex; align-items: center; gap: 10px; min-height: 40px; }
.bg-text { flex: 1; min-width: 0; }
.bg-name { overflow: hidden; font-size: 0.95rem; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.bg-says { margin-top: 2px; font-size: 0.78rem; line-height: 1.4; overflow-wrap: anywhere; }
.bg-says, .bg-all p { color: var(--color-base-600); }
.dark :is(.bg-says, .bg-all p) { color: var(--color-base-400); }
.bg-ways { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; }
.bg-tab .bg-foot .td-btn { min-width: 0; min-height: 36px; padding: 8px 6px; border-radius: 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.bg-tab .bg-ways .td-btn { flex: 1 1 auto; }
.bg-tab .bg-ways .td-btn:is([aria-pressed="true"], [aria-expanded="true"]) { border-color: var(--td-accent); }
.bg-tab .bg-foot .td-btn.bg-remove { display: grid; place-items: center; flex-shrink: 0; width: 28px; height: 28px; min-height: 0; padding: 0; border-color: rgb(248 113 113 / 0.2); border-radius: 50%; color: #f87171; }
.light .bg-tab .bg-foot .td-btn.bg-remove { border-color: rgb(220 38 38 / 0.3); color: #b91c1c; }
.bg-address { display: flex; gap: 8px; }
.bg-address[hidden] { display: none; }
.bg-address input { flex: 1; min-width: 0; padding: 8px 12px; border: 1px solid var(--td-line); border-radius: 10px; background: var(--td-deep); font: inherit; font-size: 0.8rem; color: var(--td-text); }
.bg-tab .bg-foot .bg-address .td-btn { padding: 8px 16px; border-color: #2563eb; background: #2563eb; color: #fff; }
.bg-status { font-size: 0.78rem; line-height: 1.4; }
.bg-status:empty { display: none; }
.bg-slide { display: flex; align-items: center; gap: 12px; font-size: 0.8rem; }
.bg-slide .td-slider { flex: 1; min-width: 0; }
.bg-tab .bg-slide .td-slider.td-thin input { --bar: #85858f; height: 16px; }
.bg-val { flex-shrink: 0; width: 2.8rem; font-variant-numeric: tabular-nums; text-align: right; }
.bg-view { --shade: var(--color-base-900); --low: 0.9%; --high: 0.65%; flex: none; position: relative; aspect-ratio: 2 / 1; overflow: hidden; background: var(--shade); }
.light .bg-view { --shade: var(--color-base-0); --low: 0.95%; --high: 0.8%; }
.bg-picture { position: absolute; inset: 0; opacity: calc(var(--share) / 100); background: linear-gradient(to top, color-mix(in oklab, var(--shade) calc(var(--low) * var(--dimming)), transparent), color-mix(in oklab, var(--shade) calc(var(--high) * var(--dimming)), transparent)), var(--picture) center / cover no-repeat; }
.bg-sketch { position: absolute; inset: 0; width: 100%; height: 100%; fill: currentColor; opacity: 0.24; pointer-events: none; }
.bg-sketch .is-sidebar { fill-opacity: 0.4; }
.bg-add { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; width: 100%; padding: 0; border: 0; background: transparent; font: inherit; color: var(--td-text); cursor: pointer; }
.bg-add span { display: flex; align-items: center; gap: 8px; padding: 9px 16px; border: 1px solid var(--td-line); border-radius: 999px; background: var(--color-base-800); font-size: 0.85rem; font-weight: 700; }
.light .bg-add span { background: var(--color-base-0); }
.bg-add:hover span { border-color: var(--td-accent); }
.bg-add:focus-visible { outline: 2px solid var(--td-accent); outline-offset: -4px; border-radius: 16px; }
.bg-all { justify-content: center; gap: 28px; padding: 28px 32px; }
.bg-all-two > div + div { margin-top: 24px; }
.bg-all p { margin: 0; font-size: 0.85rem; line-height: 1.6; }
.bg-tab .bg-all p.bg-lead { font-size: 0.95rem; color: var(--td-text); }
.bg-all h3, .bg-behind { display: flex; align-items: center; min-height: 30px; margin: 0 0 8px; font-size: 0.95rem; font-weight: 700; }
.bg-all .bg-slide { margin-bottom: 8px; }
.bg-behind { gap: 12px; }
.bg-behind.is-off, .bg-behind.is-off input { cursor: default; }
.bg-behind.is-off input { opacity: 0.5; }
@container (min-width: 600px) { .bg-all { grid-column: 2 / -1; } }
@container (min-width: 960px) { .bg-all-two { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; } .bg-all-two > div + div { margin-top: 0; } }
@container (max-width: 599.9px) { .bg-all { padding: 20px 16px; } }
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
      p: 'Pictures lie over your theme in chats, and on the pages you give one. Opacity lets the theme show through: at 0% a picture is hidden. All of this goes for every mode.',
      a: 'Pictures lie over the theme in chats, and on the pages you give one. Opacity lets the theme show through: at 0% a picture is hidden. All of this goes for every mode, and for everyone who uses this theme.',
      behind: 'On: the Canvas FX animation runs over the pictures. Off: the pictures cover it, more of it the higher their opacity.',
      none: 'This mode has no Canvas FX animation, so there is nothing to put on top.',
      outside: 'This preview plays the animation behind the whole mock, so the pictures stay in front of it here.',
      dimming: 'Open WebUI lays a dimming layer over every picture, so that text stays readable. Lower brightens them all. At 0% they show clear.',
    };
    let host, scope, use;

    const slider = (says, name, value, data) => html`<div class="bg-slide">${says}<label class="td-slider td-thin"><input type="range" min="0" max="100" step="5" value="${value}" aria-label="${name}" ${T.raw(data)}></label><span class="bg-val">${value}%</span></div>`;

    // What stands where on each page, roughly, as [x, y, width, height] in 160 by 90
    const row = (y, ...parts) => parts.map(([x, width, height = 4]) => [x, y, width, height]);
    const times = (count, make) => Array.from({ length: count }, (_, i) => make(i)).flat();
    const BOX = [[52, 72, 86, 11]], TALK = [[104, 12, 42, 10], ...row(32, [52, 80]), ...row(40, [52, 88]), ...row(48, [52, 54]), ...BOX];
    const PEOPLE = [...times(3, (i) => [...row(12 + i * 19, [44, 8, 8], [57, 24]), ...row(19 + i * 19, [57, 76 - i * 14])]), ...BOX];
    const SKETCHES = {
        chat: TALK, models: TALK, folders: TALK, teams: PEOPLE, channels: PEOPLE,
        workspace: [...row(9, [42, 16], [62, 16], [82, 16]), ...times(6, (i) => [[42 + (i % 3) * 38, 20 + Math.floor(i / 3) * 32, 34, 27]])],
        notes: [...row(9, [42, 30, 6]), ...times(6, (i) => row(23 + i * 11, [42, 5, 5], [51, 62 - (i % 3) * 14, 5], [132, 18, 5]))],
        calendar: times(20, (i) => [[42 + (i % 5) * 22.8, 10 + Math.floor(i / 5) * 18.5, 21, 16.5]]),
        tasks: times(3, (i) => [...row(9, [42 + i * 38, 18]), ...times(3 - (i % 2), (n) => [[42 + i * 38, 18 + n * 22, 34, 18]])]),
        settings: [...times(7, (i) => row(10 + i * 11, [40, 22 - (i % 3) * 4])), ...times(5, (i) => row(11 + i * 15, [76, 38 - (i % 2) * 8], [140, 10, 6]))],
        automations: times(4, (i) => row(10 + i * 19, [42, 112, 15])),
        playground: [[42, 10, 74, 58], [120, 10, 34, 73], [42, 72, 74, 11]],
        auth: [[62, 18, 36, 6], [54, 32, 52, 10], [54, 46, 52, 10], [54, 62, 52, 10]],
    };
    const SIDEBAR = times(5, (i) => row(10 + i * 10, [6, 20 - (i % 3) * 3]));
    const sketch = (key) => html`<svg class="bg-sketch" viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">${key !== 'auth' && html`<rect class="is-sidebar" width="32" height="90"/>`}${[...(key === 'auth' ? [] : SIDEBAR), ...SKETCHES[key]]
      .map(([x, y, width, height]) => html`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="2"/>`)}</svg>`;
    const PLUS = T.raw('<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>');
    const BIN = T.raw('<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>');

    function placeCard(key, name, hint, label) {
      const picture = pictureOf(key), isChat = picture?.source === 'chat', isAddress = /^https:/.test(picture?.url || '');
      return {
        key, name, picture, place: { hint, label, isChat, isAddress, chat: key !== 'auth' },
        says: !picture ? 'No picture' : isChat ? (scope === 'p' ? 'Your chat image' : 'Each person’s chat image') : isAddress ? `From ${new URL(picture.url).host}` : 'Uploaded picture',
      };
    }
    const chatCard = () => ({
      key: 'chat', name: 'Chat Background Image', picture: { url: own(), share: set.chat },
      says: `${scope === 'p' ? 'Yours' : 'Each person’s own'}, set in Preferences${scope === 'p' && !own() ? '. You have none yet' : ''}`,
    });
    const pageCards = () => [
      ...PAGES.map(([key, name]) => placeCard(key, name, 'https://example.com/background.jpg', `${name} picture address`)),
      ...(scope === 'a' ? [placeCard('auth', 'Sign-in page', 'https://example.com/sign-in.jpg', 'Sign-in picture address')] : []),
    ];

    const button = (does, says, state = '') => html`<button type="button" class="td-btn" data-bg-do="${does}"${T.raw(state)}>${says}</button>`;
    const placeMarkup = (picture, { hint, label, chat, isChat, isAddress }) => html`<div class="bg-ways">
        ${picture && button('upload', 'Upload', ` aria-pressed="${!isChat && !isAddress}"`)}
        ${button('address', 'Web address', ' aria-expanded="false"')}
        ${chat && button('chat', 'Chat image', ` aria-pressed="${isChat}" aria-label="Chat image: use ${scope === 'p' ? 'my' : 'each person’s'} Chat Background Image"`)}</div>
      <div class="bg-address" hidden><input type="text" placeholder="${hint}" aria-label="${label}" spellcheck="false" autocomplete="off">${button('use', 'Use')}</div>
      <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden>
      <div class="bg-status" role="status"></div>`;
    const cardMarkup = ({ key, name, says, picture, place }) => html`<div class="bg-card${place ? ' has-place' : ''}" role="group" aria-label="${name}" data-bg="${key}">
      <div class="bg-view"><div class="bg-picture"></div>${sketch(key)}
        ${!picture && html`<button type="button" class="bg-add" data-bg-do="upload" aria-label="Add a picture for ${name}"><span>${PLUS} Add a picture</span></button>`}</div>
      <div class="bg-foot"><div class="bg-head"><div class="bg-text"><div class="bg-name">${name}</div><div class="bg-says">${says}</div></div>
        ${place && picture && html`<button type="button" class="td-btn bg-remove" data-bg-do="remove" title="Remove the picture" aria-label="Remove the picture of ${name}">${BIN}</button>`}</div>
        ${picture && slider('Opacity', `Opacity of ${name}`, picture.share, 'data-bg-share')}
        ${place && placeMarkup(picture, place)}</div></div>`;

    function drawRows() {
      const at = host.contains(document.activeElement) && document.activeElement.closest('.bg-card') && document.activeElement, held = at && [at.closest('.bg-card').dataset.bg, at.dataset.bgDo];
      const chat = chatCard(), pages = pageCards();
      T.fill(host.querySelector('.bg-chat'), cardMarkup(chat));
      T.fill(host.querySelector('.bg-list'), html`<div class="td-title td-bar"><span class="td-name">Pictures on Pages</span></div><div class="bg-grid">${pages.map(cardMarkup)}</div>`);
      // An address goes in as a value, never as text of a style or of the markup
      for (const { key, picture, place } of [chat, ...pages]) {
        const card = host.querySelector(`[data-bg="${key}"]`), url = urlOf(picture);
        card.style.setProperty('--share', picture ? picture.share : 100);
        if (SAFE.test(url)) card.style.setProperty('--picture', `url("${url}")`); else card.querySelector('.bg-picture').remove();
        if (place?.isAddress) card.querySelector('.bg-address input').value = picture.url;
      }
      if (held) (host.querySelector(`[data-bg="${held[0]}"] [data-bg-do="${held[1] || 'address'}"]`) || host.querySelector(`[data-bg="${held[0]}"] [data-bg-do="address"]`))?.focus({ preventScroll: true });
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
      address(place, row) {
        const field = row.querySelector('.bg-address');
        field.hidden = !field.hidden;
        row.querySelector('[aria-expanded]').setAttribute('aria-expanded', String(!field.hidden));
        if (!field.hidden) field.querySelector('input').focus();
      },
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
        T.fill(place, html`<div class="bg-tab"><div class="td-title td-bar"><span class="td-name">Pictures in Chats</span></div>
        <div class="bg-grid"><div class="bg-chat" style="display: contents"></div>
          <div class="bg-all"><p class="bg-lead">${NOTES[scope]}</p><div class="bg-all-two">
            <div><h3>Dimming</h3>${slider('', 'Dimming', set.dimming, 'data-bg-dimming')}<p>${NOTES.dimming}</p></div>
            <div><label class="bg-behind td-switch"><input type="checkbox" data-bg-behind${set.behind ? T.raw(' checked') : ''}><span>Animation on top</span></label><p data-bg-why></p></div>
          </div></div></div>
        <div class="bg-list"></div></div>`);
        host.firstElementChild.style.setProperty('--dimming', set.dimming);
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

    T.on(document, 'click', '[data-bg-do]', (hit) => { const row = hit.closest('.bg-card'); DOES[hit.dataset.bgDo](row.dataset.bg, row, sayIn(row)); });
    T.on(document, 'keydown', '.bg-address input', (field, e) => { if (e.key === 'Enter') { const row = field.closest('.bg-card'); DOES.use(row.dataset.bg, row, sayIn(row)); } });
    T.on(document, 'change', '.bg-card input[type="file"]', (field) => {
      const row = field.closest('.bg-card'), file = field.files[0];
      field.value = '';  // so that the same file can be picked again
      if (file) upload(row.dataset.bg, file, sayIn(row));
    });
    T.on(document, 'change', '[data-bg-behind]', (box) => { set.behind = box.checked; changed(); });
    T.on(document, 'input', '.bg-slide input', (input) => {
      const value = Number(input.value), place = input.closest('.bg-card')?.dataset.bg;
      input.closest('label').nextElementSibling.textContent = `${value}%`;
      if (place) input.closest('.bg-card').style.setProperty('--share', value); else host.firstElementChild.style.setProperty('--dimming', value);
      if (!place) set.dimming = value; else if (place === 'chat') set.chat = value; else pictureOf(place).share = value;
      changed();
    });

    // A picture dropped on a card is for that place
    const mark = (card) => { for (const each of document.querySelectorAll('.bg-card')) each.classList.toggle('is-over', each === card); };
    for (const type of ['dragenter', 'dragover', 'drop']) {
      T.on(document, type, '.bg-card.has-place', (card, e) => {
        if (![...e.dataTransfer.types].includes('Files')) return;
        e.preventDefault();
        mark(type === 'drop' ? null : card);
        if (type === 'drop' && e.dataTransfer.files[0]) upload(card.dataset.bg, e.dataTransfer.files[0], sayIn(card));
      });
    }
    T.on(document, 'dragleave', '.bg-card.has-place', (card, e) => { if (!card.contains(e.relatedTarget)) mark(null); });
  },
});
