/**
 * The Themes tabs in the mock's Settings. They run the designer itself: its page, as
 * scripts/mock-designer.py takes it out of theme_designer_pro_event.py, in a frame of its own. So
 * nothing of how it looks or works is written here. standIn() is what it has in place of a server,
 * of a browser's storage and of the page around it, none of which a sandboxed frame has.
 *
 * What is changed in the designer goes to the page around the mock as { made: { dark, light } },
 * and what is changed there comes back here. One theme is in use at a time: the tab it was changed
 * in last has the dot.
 */
window.TDPMock.add({
  name: 'designer',
  css: `
.set-designer { position: relative; display: flex; flex: 1; flex-direction: column; min-width: 0; min-height: 0; }
.set-designer iframe { flex: 1; width: 100%; min-height: 0; border: 0; background: transparent; }
.set-designer > p:not([hidden]) { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; margin: 0; font-size: 0.75rem; color: var(--color-base-500); pointer-events: none; }
`,
  run(T) {
    const D = window.__tdpDialogs, root = document.documentElement;

    // Runs in the designer's page, before any of its scripts. It travels as text
    function standIn(given) {
      const up = window.parent, BASE = '/api/v1/theme-designer';
      const tell = (kind, more) => up.postMessage({ __tdpDesigner: true, kind, ...more }, '*');

      // ── A browser's storage. What is short is kept for the next frame ──

      let keeping = 0;
      const keepSoon = () => { clearTimeout(keeping); keeping = setTimeout(() => tell('keep', { kept: { local: short(local), tab: short(tab) } }), 50); };
      const short = (box) => Object.fromEntries([...box].filter(([key, text]) => text.length < 3000 && !/_(?:theme_v1|personal_|copied_after|unsaved|draft)/.test(key)));
      const local = new Map(Object.entries({ ...given.kept.local, theme: given.mode })), tab = new Map(Object.entries(given.kept.tab || {}));
      const storage = (box) => ({
        getItem: (key) => box.get(String(key)) ?? null,
        setItem(key, text) {
          if (box.get(String(key)) === String(text)) return;
          box.set(String(key), String(text));
          keepSoon();
          if (box === local && key === 'theme') tell('mode', { mode: text === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : text });
        },
        removeItem(key) { if (box.delete(String(key))) keepSoon(); },
        key: (i) => [...box.keys()][i] ?? null,
        clear() { box.clear(); keepSoon(); },
        get length() { return box.size; },
      });
      const put = (name, value) => Object.defineProperty(window, name, { value, configurable: true });
      put('localStorage', storage(local));
      put('sessionStorage', storage(tab));

      // ── The page around it: its mode, and that it shows the same theme ──

      const html = document.createElement('html');
      const wear = (mode) => { html.className = mode; html.style.colorScheme = mode; };
      wear(given.mode);
      const around = Object.assign(new EventTarget(), {
        document: { documentElement: html },
        getComputedStyle: () => html.style,
        CustomEvent,
        __owuiThemeSource: given.personal ? 'personal' : 'instance',
        // The pointer, for the animation behind
        postMessage(said) { if (said.type === 'owui-canvas-mousemove') tell('pointer', { x: said.x, y: said.y }); },
      });
      Object.defineProperty(around, '__owuiCanvasScript', { get() { const mode = Theme.now.modes[Theme.shown]; return mode.canvasEnabled ? mode.canvasScript : ''; } });
      around.addEventListener('owui-tdp-theme-ahead', () => sendSoon());
      // It says nothing ahead of a save for the pictures, and for a draft that becomes the theme
      for (const type of ['input', 'change', 'click', 'keydown']) window.addEventListener(type, () => sendSoon());
      put('parent', around);
      put('frameElement', null);
      // For location.reload(), which would open this page as it was at first
      window.__reopen = () => tell('reopen');

      // ── The theme, to the page around the mock and from there ──

      let known = null;  // as both sides have it, once the designer is open
      let queued = false, backgrounds = '';
      const both = ({ dark, light }) => ({ dark, light });
      function send() {
        queued = false;
        if (known === null || Saves.isDraft) return;
        const modes = both(Theme.now.modes), text = JSON.stringify(modes), pictures = JSON.stringify(Theme.now.backgrounds);
        if (pictures !== backgrounds) { backgrounds = pictures; tell('pictures', { backgrounds: Theme.now.backgrounds, files: given.files }); }
        if (text === known) return;
        known = text;
        tell('theme', { modes });
      }
      function sendSoon() { if (!queued) { queued = true; setTimeout(send, 16); } }
      function take({ modes, mode, entry }) {
        if (known === null) return;
        if (mode && mode !== Theme.shown) { wear(mode); if (!(Theme.selected === 'system')) Theme.show(mode); }
        if (!modes || JSON.stringify(modes) === known) return;
        const next = { ...Theme.now.modes, ...both(Format.savedModes(modes)) };
        known = JSON.stringify(both(next));
        if (known === JSON.stringify(both(Theme.now.modes))) return;
        // Another theme of the gallery is in the gallery here, too
        let at = entry ? Library.themes.findIndex((theme) => theme.updateUrl === entry.updateUrl) : -1;
        if (entry && at < 0) { Library.edit('themes', (list) => [Format.fromEntry(entry), ...list], { moved: Library.pushedBy(1) }); at = 0; }
        const ref = Library.refTo(at), { refs } = Theme.now;
        Theme.replace({ modes: next, refs: { ...refs, theme: { ...refs.theme, dark: ref, light: ref } } }, { step: 'later', control: 'page around', pause: 600 });
        Gallery.showThemes();
      }
      window.addEventListener('message', ({ source, data }) => { if (source === up && data && data.__tdpDesigner) take(data); });
      document.addEventListener('DOMContentLoaded', () => {
        known = JSON.stringify(both(Theme.now.modes));
        backgrounds = JSON.stringify(Theme.now.backgrounds);
        tell('open');
      });

      // ── The server ──

      const saved = { css: '', state: given.state, library: given.library };
      const tagOf = (text) => { let n = 5381; for (let i = 0; i < text.length; i++) n = (n * 33 ^ text.charCodeAt(i)) >>> 0; return `"${n.toString(16)}-${text.length}"`; };
      const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
      const text = (said, type) => new Response(said, { headers: { 'Content-Type': type, ETag: tagOf(said) } });

      function save({ css, state, library, reset, wipe_library, settle }) {
        if (reset) { tell('reset', { wipe: !!wipe_library }); return json({ status: 'reset' }); }
        const tags = {};
        if (library) { saved.library = library; tags.tag = tagOf(library); tell('library', { library }); }
        if (css) {
          Object.assign(saved, { css, state });
          Object.assign(tags, { cssTag: tagOf(css), stateTag: tagOf(state || '') });
          if (!settle) sendSoon();
        }
        return json({ status: 'ok', ...tags });
      }

      // A picture is kept as data. Its address is the one the server would give it
      async function picture(url, how) {
        const address = new URL(url, 'https://mock.invalid'), name = address.pathname + (address.searchParams.get('page') || '');
        if (how.method === 'DELETE') { for (const key of Object.keys(given.files)) if (key.startsWith(name + '|')) delete given.files[key]; return json({ status: 'ok' }); }
        if (!/^image\/(png|jpeg|gif|webp)$/.test(how.body.type)) return json({ error: 'not a PNG, JPEG, GIF or WebP picture' }, 400);
        const dataUrl = (blob) => new Promise((done, fail) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.onerror = fail; reader.readAsDataURL(blob); });
        // It goes to the page around with everything else of the mock, so a large one is made smaller
        let file = how.body;
        if (file.size > 1e6 && file.type !== 'image/gif') {
          const image = await createImageBitmap(file), scale = Math.min(1, 1920 / Math.max(image.width, image.height));
          const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          file = await new Promise((done) => canvas.toBlob(done, 'image/webp', 0.85));
        }
        const data = await dataUrl(file);
        const at = `${address.pathname}?${address.searchParams.get('page') ? `page=${address.searchParams.get('page')}&` : ''}v=${Date.now()}`;
        for (const key of Object.keys(given.files)) if (key.startsWith(name + '|')) delete given.files[key];
        given.files[`${name}|${at}`] = data;
        setTimeout(sendSoon, 100);
        return json({ url: at });
      }
      const dataOf = (address) => { const key = Object.keys(given.files).find((one) => one.slice(one.indexOf('|') + 1) === address); return key && given.files[key]; };
      // The cards draw it from there
      const setProperty = CSSStyleDeclaration.prototype.setProperty;
      CSSStyleDeclaration.prototype.setProperty = function (name, value, ...more) {
        const at = name === '--picture' && /^url\("(\/[^"]+)"\)$/.exec(value);
        return setProperty.call(this, name, at && dataOf(at[1]) ? `url("${dataOf(at[1])}")` : value, ...more);
      };

      // No model runs here, so the words themselves say which colors
      const WORDS = {
        'red|ruby|cherry|crimson|blood': [22, 50], 'copper|rust|terracotta|brick|clay': [45, 45], 'orange|ember|fire|sunset|autumn|pumpkin': [55, 55], 'amber|gold|honey|brass|desert|sand': [80, 45],
        'yellow|lemon|sun|sunny': [98, 45], 'olive|moss|lime|matcha': [122, 38], 'green|forest|jungle|emerald|leaf|pine': [150, 40], 'mint|jade|sage': [168, 28], 'teal|lagoon|aurora': [188, 40],
        'cyan|ice|frost|arctic|glacier': [212, 25], 'sky|ocean|sea|water|rain|river': [235, 42], 'blue|navy|sapphire|night|midnight|winter': [258, 45], 'indigo|twilight|dusk|space|galaxy': [280, 48],
        'purple|violet|lavender|lilac|grape|cyberpunk': [302, 50], 'magenta|neon|orchid|synthwave|vaporwave': [330, 58], 'pink|rose|blossom|cherry blossom|candy': [352, 45],
        'gray|grey|neutral|mono|monochrome|minimal|plain|slate|stone|coffee|paper': [70, 5],
      };
      async function consult({ description }) {
        await new Promise((next) => setTimeout(next, 700));
        const said = description.toLowerCase(), has = (words) => new RegExp(`\\b(?:${words})\\b`).test(said);
        const found = Object.keys(WORDS).find(has);
        if (!found) return json({ error: 'No model runs in this preview. It knows the names of colors and some places: try “warm copper” or “calm ocean at night”.' }, 503);
        const [hue, chroma] = WORDS[found];
        return json({
          hue, chroma: Math.max(3, Math.round(chroma * (has('calm|soft|quiet|muted|pale|subtle') ? 0.55 : has('bright|vivid|neon|bold|strong') ? 1.5 : 1))),
          lightness: has('night|deep|dark|midnight|black') ? 14 : has('light|bright|airy|pale') ? 26 : 20,
          gradient: has('sunset|aurora|galaxy|gradient|ocean|synthwave|vaporwave|dusk|twilight'),
          name: description.trim().slice(0, 40).replace(/^(?:an?|the) | theme$/gi, '').replace(/^./, (letter) => letter.toUpperCase()),
        });
      }

      // ── The schedule (Part 4 of the function), in this browser's time zone ──

      const plan = given.plan;  // { entries, on: { id, name, text }, before, kept }
      const date = (at) => new Date(at * 1000), at = (of) => Math.round(of / 1000), weekday = (of) => (of.getDay() + 6) % 7;
      // The one that comes n steps after its first. The 31st is the last day of a shorter month
      function timeOf({ first: [start, end], repeat }, n) {
        const from = date(start), by = { daily: [0, 0, n], weekly: [0, 0, n], monthly: [0, n, 0], yearly: [n, 0, 0] }[repeat] || [0, 0, 0];
        const last = new Date(from.getFullYear() + by[0], from.getMonth() + by[1] + 1, 0).getDate();
        const begins = new Date(from.getFullYear() + by[0], from.getMonth() + by[1], (by[2] ? from.getDate() : Math.min(from.getDate(), last)) + by[2], from.getHours(), from.getMinutes());
        const days = Math.round((Date.UTC(date(end).getFullYear(), date(end).getMonth(), date(end).getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 864e5);
        return [at(begins), at(new Date(begins.getFullYear(), begins.getMonth(), begins.getDate() + days, date(end).getHours(), date(end).getMinutes()))];
      }
      function* timesOf(entry) {
        for (let n = 0; n < 40000; n++) {
          const time = timeOf(entry, n);
          if (entry.repeat === 'weekly' && entry.days.length && !entry.days.includes(weekday(date(time[0])))) continue;
          yield time;
          if (!entry.repeat) return;
        }
      }
      const moveOn = (entry) => { for (const [start, end] of timesOf(entry)) if (end > Date.now() / 1000) { Object.assign(entry, { start, end }); return true; } return false; };
      function between(entry, since, until) {
        const times = [];
        for (const time of timesOf(entry)) { if (time[0] >= until) break; if (time[1] > since && time[1] > entry.start) times.push(time); }
        return times;
      }
      const RARE = ['', 'yearly', 'monthly', 'weekly', 'daily'];
      const put_on = (state) => {
        const { _activeThemeRef, _activeCanvasRef, _activeCssRef, _activeGradientRef, _hiddenBackgrounds, ...modes } = JSON.parse(state);
        Theme.replace({ modes: { ...Theme.now.modes, ...Format.savedModes(modes) } });
        Gallery.showThemes();
      };
      const isAsOn = () => JSON.stringify(both(Theme.now.modes)) === plan.on.text;
      function follow() {
        const now = Date.now() / 1000;
        const due = plan.entries.filter((one) => !one.off && one.start <= now && now < one.end).sort((a, b) => RARE.indexOf(a.repeat) - RARE.indexOf(b.repeat) || b.start - a.start)[0];
        if (due?.id !== plan.on?.id) {
          const stays = plan.on && !isAsOn();
          if (due) {
            if (!plan.on || stays) plan.before = Theme.stateText();
            plan.kept = null;
            put_on(due.state);
            plan.on = { id: due.id, name: due.name, text: JSON.stringify(both(Theme.now.modes)) };
          } else {
            if (stays) plan.kept = { name: plan.on.name }; else put_on(plan.before);
            plan.on = null;
          }
        }
        plan.entries = plan.entries.filter((one) => one.end > now || moveOn(one));
        tell('plan', { plan });
      }
      setInterval(() => { if (known !== null && (plan.on || plan.entries.some((one) => !one.off && one.start <= Date.now() / 1000))) follow(); }, 2000);
      const LONGEST = { '': 366, yearly: 365, monthly: 28, weekly: 7, daily: 1 };
      function cleaned(from, was) {
        const { start, end, repeat = '' } = from;
        if (!Number.isFinite(start) || !Number.isFinite(end)) throw new Error('Choose when it starts and when it ends.');
        if (end <= start) throw new Error('It has to end after it starts.');
        if ((end - start) / 86400 > LONGEST[repeat] + 0.05) throw new Error(LONGEST[repeat] > 31 ? 'A scheduled theme can be on for a year at most.' : `Repeated like this, it can be on for ${LONGEST[repeat]} day${LONGEST[repeat] > 1 ? 's' : ''} at a time at most.`);
        const days = repeat === 'weekly' ? [...new Set(from.days || [])].sort() : [];
        const entry = { ...was, name: String(from.name || (was && was.name) || 'Theme').slice(0, 200), start, end, repeat, days, first: from.counted_from > 0 && from.counted_from < start ? [from.counted_from, from.counted_from + end - start] : [start, end], off: !!from.off, color: from.color || (was && was.color) || '', state: from.state || (was && was.state) };
        if (!moveOn(entry)) throw new Error('That time is over already.');
        return entry;
      }
      const CHANGES = {
        add(said) { plan.entries.push({ ...cleaned(said), id: Math.random().toString(36).slice(2, 10) }); },
        move(said, entry) { Object.assign(entry, cleaned({ off: entry.off, ...said }, entry)); if (plan.on && plan.on.id === entry.id && said.state) plan.on = null; },
        switch(said, entry) { entry.off = said.off === true; },
        end(said, entry) {
          const after = Date.now() / 1000;
          let next = null;
          if (entry.repeat) for (const time of timesOf(entry)) if (time[0] > after) { next = time; break; }
          if (next) Object.assign(entry, { start: next[0], end: next[1] }); else CHANGES.remove(said, entry);
        },
        remove(said, entry) { plan.entries.splice(plan.entries.indexOf(entry), 1); },
        back() { if (plan.kept) put_on(plan.before); plan.kept = null; },
        keep() { plan.kept = null; },
      };
      function schedule(asked, change) {
        if (change) {
          const entry = plan.entries.find((one) => one.id === change.id);
          if (!entry && !['add', 'back', 'keep'].includes(change.do)) return json({ error: 'That one is no longer in the schedule.' }, 404);
          try { CHANGES[change.do](change, entry); } catch (error) { return json({ error: error.message }, 400); }
        }
        if (known !== null) follow();
        const since = Number(asked.since) || 0, until = Number(asked.until) || 0;
        return json({
          entries: plan.entries.map(({ state, ...entry }) => ({ ...entry, weekday: weekday(date(entry.start)) })).sort((a, b) => a.start - b.start), kept: plan.kept,
          times: until ? Object.fromEntries(plan.entries.map((entry) => [entry.id, between(entry, since, until)])) : {},
          on: plan.on && { id: plan.on.id, changed: !isAsOn() },
        });
      }

      const outside = window.fetch;
      put('fetch', async (address, how = {}) => {
        const url = String(address && address.url || address);
        if (!url.startsWith('/')) return outside(address, how);
        const [path, query = ''] = url.split('?'), mine = path.startsWith(BASE) ? path.slice(BASE.length).replace(/^\/me(?=\/|$)/, '') : null, isPost = how.method === 'POST';
        if (mine === '' && isPost) return save(JSON.parse(how.body));
        if (mine === '/consult') return consult(JSON.parse(how.body));
        if (mine === '/schedule') return schedule(isPost ? JSON.parse(how.body) : Object.fromEntries(new URLSearchParams(query)), isPost && JSON.parse(how.body));
        if (mine === '/theme.css') return text(saved.css, 'text/css');
        if (mine === '/state.json') return text(saved.state || '', 'application/json');
        if (/^\/(page|auth)-background$/.test(mine) && how.method) return picture(url, how);
        if (path === '/api/config') return json({ version: given.openWebui });
        if (path === '/api/v1/auths/') return json({ id: 'mock', role: 'admin' });
        if (path === '/api/v1/users/user/settings') return json({ ui: { backgroundImageUrl: given.chatPicture } });
        return json([]);
      });
      // Nobody else saves here, so the stream stays quiet
      put('EventSource', Object.assign(function () { return { readyState: 1, addEventListener() {}, close() {} }; }, { CLOSED: 2 }));
      put('BroadcastChannel', undefined);

      // ── What a frame like this one may not do by itself ──

      Object.defineProperty(navigator, 'clipboard', { value: {
        async writeText(words) {
          const field = Object.assign(document.createElement('textarea'), { value: words }), focused = document.activeElement;
          field.style.cssText = 'position:fixed;opacity:0';
          (focused && focused.closest('dialog, [role="dialog"]') || document.body).append(field);
          field.select();
          const done = document.execCommand('copy');
          field.remove();
          if (focused) focused.focus({ preventScroll: true });
          if (!done) throw new Error('The browser did not allow it');
        },
      } });
      window.addEventListener('click', (e) => {
        if (e.defaultPrevented || !e.target.closest) return;
        // A form is only ever read by the designer's own script. Enter in a field clicks its button, too
        const submitter = e.target.closest('button[type="submit"]');
        if (submitter && submitter.form) {
          e.preventDefault();
          if (submitter.form.reportValidity()) submitter.form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter }));
          return;
        }
        const link = e.target.closest('a[href^="http"]');
        if (!link) return;
        e.preventDefault();
        tell('link', { href: link.href });
      });
      // Escape closes what is open here first, and then it is the mock's
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !Dialog.top() && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) tell('escape'); });
    }

    // ── In the mock ──

    const S = T.store('designer', { library: {}, kept: {}, plan: { entries: [], on: null, before: null, kept: null }, files: {}, backgrounds: null, before: null });
    let frame = null, host = null, scope = '', now = D.inUse(), page = null, told = '';
    const key = () => (scope === 'p' ? 'personal' : 'admin');
    const say = (data) => { try { parent.postMessage({ __tdpPreview: true, ...data }, '*'); } catch (e) {} };
    const pick = (what) => say({ kind: 'designer', pick: what });
    const made = (modes) => { sent = Math.max(Date.now(), sent + 1); say({ kind: 'designer', pick: { made: modes }, n: sent }); };
    // What the website takes a mode to mean that doesn't say so. The designer has older themes to think of
    const whole = (modes) => Object.fromEntries(Object.entries(modes).map(([key, mode]) => [key, {
      ...mode, paletteEnabled: mode.paletteEnabled !== false, customCssEnabled: mode.customCssEnabled !== false && !!mode.customCSS,
      manualOverridesEnabled: mode.manualOverridesEnabled !== false && !!mode.manualOverrides,
    }]));
    const FONT = /url\((data:font\/woff2;base64,[^)]+)\)/.exec([...document.querySelectorAll('style')].map((one) => one.textContent).find((css) => css.includes('data:font/woff2')) || '');

    // A theme as the designer saves one, with the link to its entry in the gallery
    function stateNow(library) {
      const at = now.entry ? library.snapshots.findIndex((one) => one.updateUrl === now.entry.updateUrl) : -1, ref = at < 0 ? null : { type: 'snapshot', id: at };
      return JSON.stringify({ ...whole(now.modes), _activeThemeRef: { dark: ref, oled: null, light: ref, her: null }, ...(S.backgrounds && { _hiddenBackgrounds: S.backgrounds }) });
    }
    function libraryNow() {
      const own = S.library[scope] && JSON.parse(S.library[scope]), library = own || structuredClone(page.library);
      if (now.entry && !(library.snapshots || []).some((one) => one.updateUrl === now.entry.updateUrl)) library.snapshots = [now.entry, ...(library.snapshots || [])];
      return library;
    }
    function build() {
      if (!frame || !page || !now.modes) return;
      const library = libraryNow(), mode = root.classList.contains('dark') ? 'dark' : 'light', json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
      const given = {
        mode, personal: scope === 'p', kept: S.kept[scope] || {}, state: stateNow(library), library: JSON.stringify(library), plan: S.plan, files: S.files,
        chatPicture: T.picture.url() || '', openWebui: '0.14.3',
      };
      const fill = {
        '"@mock:saved@"': json(given.state), '"@mock:library@"': json(given.library), '@mock:font@': FONT ? FONT[1] : '',
        '@mock:head@': '<scr' + `ipt>(${standIn})(${json(given)})</scr` + 'ipt><style>html { overscroll-behavior: contain; }</style>',
        ...(D.of() !== 'p' && { '"hasOwnTheme": true': '"hasOwnTheme": false' }),
      };
      told = JSON.stringify([now.modes, mode]);
      frame.style.colorScheme = mode;
      frame.srcdoc = page.data[key()].map((n) => page.data.pieces[n]).join('').replace(/"@mock:(?:saved|library)@"|@mock:(?:font|head)@|"hasOwnTheme": true/g, (place) => fill[place] ?? place);
    }
    // The number of the last change that came from the designer, as the page around says it back. What it says to
    // an earlier one is old by now
    let sent = 0;

    let asked = false;
    window.addEventListener('message', ({ source, data }) => {
      if (source === parent && data && data.__tdpPreview === true && data.kind === 'designer-page') {
        asked = false;
        if (data.failed) { if (host) host.querySelector('p').textContent = 'The designer didn’t load. Check your connection and open this tab again.'; return; }
        page = data;
        build();
        return;
      }
      if (!frame || source !== frame.contentWindow || !data || !data.__tdpDesigner) return;
      (HEARD[data.kind] || (() => {}))(data);
    });

    const HEARD = {
      open() { host.querySelector('p').hidden = true; D.designer.isReady = true; window.dispatchEvent(new Event('tdp:designer')); },
      keep({ kept }) { S.kept[scope] = kept; T.save(); },
      mode({ mode }) { if (mode !== (root.classList.contains('dark') ? 'dark' : 'light')) pick({ mode }); },
      library({ library }) { S.library[scope] = library; T.save(); },
      plan({ plan }) { S.plan = plan; T.save(); },
      theme({ modes }) {
        // Back to this one with "Use instance theme"
        if (scope === 'p' && D.of() !== 'p') S.before = now.modes;
        D.use(scope);
        now = { ...now, modes };
        told = JSON.stringify([modes, root.classList.contains('dark') ? 'dark' : 'light']);
        made(modes);
      },
      pictures({ backgrounds, files }) { Object.assign(S, { backgrounds, files }); T.save(); if (T.pictures) T.pictures(backgrounds, files); },
      reset({ wipe }) {
        if (wipe) { delete S.library[scope]; if (page) page = { ...page, library: {} }; }
        const plain = { paletteEnabled: false, h: 250, c: 0, l: 20 };
        now = { modes: (scope === 'p' && S.before) || { dark: { ...plain }, light: { ...plain } }, entry: null };
        if (scope === 'p') D.use('a'); else { S.backgrounds = null; S.files = {}; if (T.pictures) T.pictures(null, {}); }
        made(now.modes);
      },
      reopen: () => build(),
      pointer({ x, y }) {
        const box = frame.getBoundingClientRect();
        window.dispatchEvent(new MouseEvent('mousemove', { clientX: box.left + x, clientY: box.top + y }));
      },
      link: ({ href }) => say({ kind: 'link', href }),
      escape() { frame.blur(); document.activeElement.blur(); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); },
    };

    D.designer = {
      isReady: false,
      // `place`: the part of Settings beside its list. `tab`: p for one's own theme, a for the instance's
      draw(place, tab) {
        scope = tab;
        this.isReady = false;
        host = Object.assign(document.createElement('div'), { className: 'set-designer' });
        frame = document.createElement('iframe');
        frame.title = scope === 'p' ? 'Theme Designer Pro, my theme' : 'Theme Designer Pro';
        // Nothing but scripts, and the files it exports: as the frame around it
        frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
        host.append(Object.assign(document.createElement('p'), { textContent: 'Loading Theme Designer Pro…' }), frame);
        place.replaceChildren(host);
        if (page) build();
        else if (!asked) { asked = true; say({ kind: 'designer-page' }); }
      },
      // What is in use, as the page around the mock says it after every change there
      now(next, n = 0) {
        if (n < sent) return;
        const isFirst = !now.modes;
        now = { ...now, ...next };
        if (!frame || !frame.isConnected) return;
        if (isFirst) return build();
        const mode = root.classList.contains('dark') ? 'dark' : 'light', is = JSON.stringify([now.modes, mode]);
        if (is === told) return;
        told = is;
        frame.style.colorScheme = mode;
        frame.contentWindow.postMessage({ __tdpDesigner: true, modes: whole(now.modes), mode, entry: now.entry }, '*');
      },
      get isOpen() { return !!frame && frame.isConnected; },
    };
  },
});
