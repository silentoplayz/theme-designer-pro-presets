/**
 * Backgrounds: the pictures that the designer puts behind the mock's pages. How much shows of the
 * Chat Background Image (display.js), a picture for each page and one for the sign-in page, how far
 * they are dimmed, and whether an animation runs over them.
 *
 * They are chosen in the designer's own tab (designer.js), and the rules are its own, too (PICTURES_JS
 * in theme_designer_pro_event.py). As there, one set counts for all modes and is no part of a theme:
 * it stays in this frame's own store, and the page around it hears nothing of it.
 */
window.TDPMock.add({
  name: 'backgrounds',
  run(T) {
    const main = document.querySelector('.app main');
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
    window.addEventListener('tdp-mode', paint);
    window.addEventListener('tdp:page', paint);
    window.addEventListener('tdp:chat', paint);
    window.addEventListener('tdp:picture', paint);
    new MutationObserver(paint).observe(main, { attributes: true, attributeFilter: ['class'] });

    // ── From the designer: its settings, and the uploads as data by the address each would have on a server ──

    T.pictures = (from, files) => {
      const upload = (url) => { const key = Object.keys(files).find((one) => one.slice(one.indexOf('|') + 1) === url); return key ? files[key] : url; };
      const picture = (given) => given && { ...given, url: upload(given.url), share: given.share ?? 100 };
      Object.assign(set, from ? { chat: from.chat, dimming: from.dimming, behind: from.behind, auth: picture(from.auth), pages: Object.fromEntries(Object.entries(from.pages).map(([page, given]) => [page, picture(given)])) }
        : { chat: 100, dimming: 100, behind: true, auth: null, pages: {} });
      paint();
      T.save();
    };
  },
});
