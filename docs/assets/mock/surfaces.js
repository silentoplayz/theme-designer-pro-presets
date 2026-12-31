/**
 * Surfaces: how see-through the layers of Open WebUI are. For the pages of the
 * website, the mock's CSS for a mode's settings, their names in a link and the
 * limits of each. For the mock, the tab in Settings > Themes.
 *
 * The layers, the looks and the rules are the designer's (SURFACE_LAYERS,
 * SURFACE_LOOKS and SURFACES in theme_designer_pro_event.py), and `npm test`
 * compares them. HERE has the places that the mock builds another way.
 */
window.TDPSurfaces = (() => {
  const paint = (step) => `var(--color-base-${step}, var(--color-gray-${step}))`;
  const WHITE = 'var(--color-base-0, #fff)';

  // color: [in Dark, in Light]. start: the opacity and the blur of a new mode
  const LAYERS = [
    { key: 'Sidebar', label: 'Sidebar', hint: 'The open sidebar. The collapsed rail stays clear.', color: [paint(950), paint(50)], start: [100, 0] },
    { key: 'Composer', label: 'Message input', hint: 'The box you type in.', color: [paint(850), WHITE], start: [5, 8] },
    { key: 'Panel', label: 'Tabs drawer', hint: 'The drawer tabs open in on a narrow screen. On a wider one each tab looks like the page or chat it shows.', color: [paint(900), WHITE], start: [100, 0] },
    { key: 'Cards', label: 'Cards and panels', hint: 'The rounded panels on a page: note cards, the calendar, workspace and admin cards.', color: [paint(900), WHITE], start: [100, 0] },
    { key: 'Buttons', label: 'Buttons', hint: 'The grey buttons on a page, such as Create, single or split. Switches and the black and white action buttons keep their fill.', color: [paint(850), paint(50)], start: [100, 0] },
    { key: 'Menu', label: 'Menus and tooltips', hint: 'Dropdowns, submenus, the model picker, Model controls, tooltips and toasts.', color: [paint(850), WHITE], start: [100, 0] },
    { key: 'Dialog', label: 'Dialogs', hint: 'Settings and the other windows that open over the page.', color: [paint(900), WHITE], start: [100, 0] },
    { key: 'Backdrop', label: 'Behind dialogs', hint: 'The page behind an open dialog: how much it darkens and blurs.', color: null, start: [60, 0] },
    { key: 'Fade', label: 'Top fade', hint: 'The fade at the top of a chat, under the title bar.', color: null, noBlur: true, start: [100] },
  ];
  const LOOKS = [
    { key: 'solid', name: 'Solid', desc: "Open WebUI's own look", layers: null },
    { key: 'frosted', name: 'Frosted', desc: 'Panels soften what is behind them', layers: { Sidebar: [70, 16], Composer: [35, 16], Panel: [75, 16], Cards: [65, 12], Buttons: [70, 8], Menu: [80, 20], Dialog: [85, 24], Backdrop: [45, 6], Fade: [70] } },
    { key: 'glass', name: 'Glass', desc: 'The background shows through, blurred', layers: { Sidebar: [40, 24], Composer: [20, 20], Panel: [50, 24], Cards: [35, 16], Buttons: [45, 12], Menu: [65, 28], Dialog: [70, 32], Backdrop: [35, 10], Fade: [40] } },
    { key: 'clear', name: 'Clear', desc: 'The page is see-through; menus and dialogs stay readable', layers: { Sidebar: [0, 0], Composer: [0, 4], Panel: [20, 8], Cards: [15, 0], Buttons: [25, 0], Menu: [55, 20], Dialog: [60, 24], Backdrop: [25, 4], Fade: [0] } },
  ];
  // What the tab says
  const SAYS = {
    on: "Pick a look to set every layer at once, then fine-tune any layer below. Opacity is how much of Open WebUI's own color covers a layer: 100% is solid, 0% is clear. Blur softens whatever shows through it.",
    off: "Pick a look to let your gradient, Canvas FX or picture show through the sidebar, message input, menus and dialogs. Solid keeps Open WebUI's own look.",
    custom: 'Custom: your own mix of the sliders below. Pick a look to start over from it.',
    layers: 'Fine-tune each layer',
    enabled: "Set how see-through this mode's sidebar, message input, menus and dialogs are",
    reset: 'Put every slider in this mode back to its default',
  };

  // ── The settings of a mode ──

  // One row per slider. Darkness is what Behind dialogs has for its opacity
  const SLIDERS = LAYERS.flatMap(({ key, label, start }) => start.map((from, i) => {
    const word = i ? 'Blur' : key === 'Backdrop' ? 'Darkness' : 'Opacity';
    return { field: `surface${key}${i ? 'Blur' : 'Opacity'}`, layer: key, word, name: `${label} ${word.toLowerCase()}`, unit: i ? 'px' : '%', max: i ? 40 : 100, start: from };
  }));
  const STARTS = Object.fromEntries(SLIDERS.map(({ field, start }) => [field, start]));
  const settingsOf = (layers) => Object.fromEntries(SLIDERS.map(({ field, layer, unit }) => [field, layers[layer][unit === 'px' ? 1 : 0]]));

  function within(value, { max, start }) {
    const number = typeof value === 'string' && value.trim() ? Number(value) : value;
    return typeof number === 'number' && Number.isFinite(number) ? Math.min(max, Math.max(0, number)) : start;
  }
  // All of a mode's, each a number within its limits
  const read = (mode) => ({
    surfacesEnabled: !!(mode && mode.surfacesEnabled),
    ...Object.fromEntries(SLIDERS.map((slider) => [slider.field, within(mode && mode[slider.field], slider)])),
  });

  const same = (settings, others) => Object.keys(others).every((field) => settings[field] === others[field]);
  // The look it has, or '' for a mix of one's own
  function lookOf(settings) {
    if (!settings.surfacesEnabled) return 'solid';
    const look = LOOKS.find(({ layers }) => layers && same(settings, settingsOf(layers)));
    return look ? look.key : '';
  }
  // What the tab is told
  function now(mode) {
    const settings = read(mode);
    return { ...settings, look: lookOf(settings), isReset: same(settings, STARTS) };
  }

  // What somebody picked, as the settings it changes: the name of a look, or
  // settings by their names. Solid switches off and leaves the sliders as they are
  function picked(pick) {
    if (typeof pick === 'string') {
      const look = LOOKS.find(({ key }) => key === pick);
      return look ? { surfacesEnabled: !!look.layers, ...(look.layers && settingsOf(look.layers)) } : null;
    }
    if (!pick || typeof pick !== 'object') return null;
    const change = {};
    if (typeof pick.surfacesEnabled === 'boolean') change.surfacesEnabled = pick.surfacesEnabled;
    for (const slider of SLIDERS) if (typeof pick[slider.field] === 'number') change[slider.field] = within(pick[slider.field], slider);
    return Object.keys(change).length ? change : null;
  }

  // For a link: the name of a look, or 1 or 0 for the switch and then each
  // layer's opacity_blur, left empty where they are a new mode's: 1-70_12---35_16
  function code(mode) {
    const settings = read(mode), look = lookOf(settings);
    if (look && (look !== 'solid' || same(settings, STARTS))) return look;
    const layers = LAYERS.map(({ key, start }) => {
      const values = SLIDERS.filter(({ layer }) => layer === key).map(({ field }) => settings[field]);
      return values.join() === start.join() ? '' : values.join('_');
    });
    return [settings.surfacesEnabled ? 1 : 0, ...layers].join('-').replace(/-+$/, '');
  }
  function decode(text) {
    if (typeof text !== 'string') return null;
    if (LOOKS.some(({ key }) => key === text)) return read(picked(text));
    if (!/^[01](-[\d._]*)*$/.test(text)) return null;
    const [on, ...layers] = text.split('-');
    const values = Object.fromEntries(LAYERS.flatMap(({ key }, i) => (layers[i] || '').split('_').map((value, j) => [`surface${key}${j ? 'Blur' : 'Opacity'}`, value])));
    return read({ ...values, surfacesEnabled: on === '1' });
  }

  // ── The rules ──

  const not = (...selectors) => selectors.map((selector) => `:not(${selector})`).join('');
  // Open WebUI fills its panels and buttons with these classes
  const filled = (but, elements) => ['bg-base-', 'dark:bg-base-'].flatMap((fill) => elements.flatMap((element) =>
    [`${element}[class^="${fill}"]${but}`, `${element}[class*=" ${fill}"]${but}`])).join(', ');

  const SETTINGS_TABS = '#settings-tabs-container';
  const PAGE_TAB = '[id^="chat-panel-page%3A"]';
  const onPages = (selector, state = '') => ['.app', `#controls-container ${PAGE_TAB}`].map((page) => `${page} :where(${selector})${state}`);
  const SIDE_COMPOSER = '[id^="note-chat-input-"][id$="-wrapper"]';
  const NOT_THE_PAGES = [
    '#sidebar *', '#messages-container *', '[id^="note-messages-"] *', '#message-input-container *', `${SIDE_COMPOSER} *`, '[data-composer-id]:not(form) *',
    `#controls-container *${not(`${PAGE_TAB} *`)}`, '#auth-page *',
  ];
  const POINTED_AT = '[class*="hover:bg-"]:hover';
  const NO_PANELS = ['button', 'a', 'input', 'select', 'label', 'span', 'svg', 'img'];
  const CARD = filled(not(...NO_PANELS, ':has(> button:first-child)', ...NOT_THE_PAGES), ['div[class*="rounded"]']);
  const BUTTON = filled('[class*="rounded"]' + not(
    '[role="switch"]', '[role="checkbox"]',
    '[class^="text-white"]', '[class*=" text-white"]', '[class^="text-base-0"]', '[class*=" text-base-0"]',
    '[class*="dark:text-base-9"]', '[class*="dark:text-base-8"]', '[class*="dark:text-base-1000"]',
    ...NOT_THE_PAGES,
  ), ['button', 'div:has(> button:first-child)']);
  const NAMELESS_MENU = 'body > div'
    + not('.app', '.modal', '#theme-designer-container', '[id^="owui-"]', '[style*="display: contents"]', 'script', 'style')
    + ` :where(${filled(not(...NO_PANELS, '.modal *'), ['div'])})`;
  const DIALOG = '.modal' + not(`.modal:has(> div > ${SETTINGS_TABS})`);

  const RULES = {
    Sidebar: ({ glass, opacity }) => [
      [['#sidebar:not(.h-full)', SETTINGS_TABS], glass],
      [[`:is(#sidebar, ${SETTINGS_TABS}) :is(.sidebar-bg-gradient-to-t, .sidebar-bg-gradient-to-b)`], `display: ${opacity === 100 ? 'block' : 'none'} !important;`],
    ],
    Composer: ({ glass }) => [[[`:is(#message-input-container, ${SIDE_COMPOSER})`], glass]],
    Panel: ({ glass }) => [
      [['#controls-container:not(.absolute)'], glass],
      [[':has(> div > #controls-container:not(.absolute))'], 'background-color: transparent !important;', 'properties'],
    ],
    Cards: ({ glass, more }) => [
      [onPages(CARD), glass],
      [onPages(CARD, POINTED_AT), `background-color: ${more(10)} !important;`],
    ],
    Buttons: ({ glass, more }) => [
      [onPages(BUTTON), glass],
      [onPages(BUTTON, POINTED_AT), `background-color: ${more(15)} !important;`],
    ],
    Menu: ({ glass }) => [[['.app-dropdown-menu', '.tippy-box', '[data-sonner-toast]', NAMELESS_MENU], glass]],
    Dialog: ({ glass }) => [[[`${DIALOG} > div:not(.absolute.inset-0):where([class*="bg-base-"])`], glass]],
    Backdrop: ({ glass }) => [[[DIALOG], glass]],
    Fade: ({ opacity }) => [[['#navbar-bg-gradient-to-b'], `display: ${opacity > 0 ? 'block' : 'none'} !important; opacity: ${opacity / 100} !important;`]],
  };
  // The same places where the mock's markup isn't Open WebUI's
  const HERE = {
    // mock/core.js puts what a page's dialog holds one element deeper
    Dialog: [`${DIALOG} > .page-modal > div:where([class*="bg-base-"])`],
    // The reaction picker
    Menu: ['.emoji-menu'],
    // What is no card or button of a page: a channel's messages, in a #messages-container of their own there
    except: '[data-log="main"] *',
  };

  // As the designer has them: each name adds weight, and so does OUTRANKS
  const IN = {
    dark: ':is(html[data-theme="dark"], html:where(.dark:not([data-theme="oled-dark"])))',
    light: ':root' + not('.dark', '.her', '[data-theme="dark"]', '[data-theme="oled-dark"]', '[data-theme="her"]'),
  };
  const OUTRANKS = not('#tdp-surface#tdp-surface#tdp-surface');

  function glazed(color, opacity, blur = 0) {
    const at = (percent) => !color ? `rgb(0 0 0 / ${percent}%)`
      : percent >= 100 ? color : `color-mix(in srgb, ${color} ${percent}%, transparent)`;
    const filter = blur > 0 ? `blur(${blur}px) saturate(1.2)` : 'none';
    return {
      opacity,
      glass: `background-color: ${at(opacity)} !important; backdrop-filter: ${filter} !important; -webkit-backdrop-filter: ${filter} !important;`,
      more: (by) => at(Math.min(100, opacity + by)),
    };
  }

  // The rules for a mode's settings, '' while Surfaces are off
  function css(mode, name, here = HERE) {
    const settings = read(mode);
    if (!settings.surfacesEnabled) return '';
    return LAYERS.map(({ key, color, start }) => {
      const values = SLIDERS.filter(({ layer }) => layer === key).map(({ field }) => settings[field]);
      // One at its start keeps Open WebUI's own look
      if (values.join() === start.join()) return '';
      const but = here.except && (key === 'Cards' || key === 'Buttons') ? `:where(:not(${here.except}))` : '';
      return RULES[key](glazed(color && color[name === 'light' ? 1 : 0], ...values)).map(([places, declarations, layer], i) => {
        const rule = `${[...places, ...(!i && here[key] || [])].map((place) => `${IN[name]}${OUTRANKS} ${place}${but}`).join(', ')} { ${declarations} }\n`;
        return layer ? `@layer ${layer} {\n${rule}}\n` : rule;
      }).join('');
    }).join('');
  }

  // ── The tab in Settings > Themes, inside the frame ──
  // It shows what the page around the mock says is in use, and hands on every pick

  function tab(T, LAYERS, LOOKS, SLIDERS, SAYS) {
    const D = window.__tdpDialogs, html = T.html;
    // [layer, its color in Dark, in Light] of the three on a look's card
    const PANES = { side: ['Sidebar', '#0d0d0d', '#f9f9f9'], menu: ['Menu', '#262626', '#ffffff'], input: ['Composer', '#262626', '#ffffff'] };
    const isLight = document.documentElement.classList.contains('light');
    const pane = (look, [name, [key, dark, light]]) => {
      // The message box starts at 5%, too little to see on a card
      const [opacity, blur] = look.layers ? look.layers[key] : key === 'Composer' ? [100, 0] : LAYERS.find((layer) => layer.key === key).start;
      return html`<span class="${name}" style="background: color-mix(in srgb, ${isLight ? light : dark} ${opacity}%, transparent)${blur ? `; -webkit-backdrop-filter: blur(${Math.round(blur / 2)}px); backdrop-filter: blur(${Math.round(blur / 2)}px)` : ''}"></span>`;
    };
    const slider = ({ field, word, name, unit, max, start }) => html`<div class="td-slider td-thin"><span data-tip="Double-click to reset to ${start}${unit}" data-surface-reset="${field}">${word}<output></output></span><input type="range" min="0" max="${max}" step="1" data-surface="${field}" data-unit="${unit}" aria-label="${name}"></div>`;

    let host;
    D.parts.surfaces = {
      alone: true,
      draw(place) {
        host = place;
        T.fill(place, html`<div class="td-title td-bar"><span class="td-name">Surfaces</span>
          <label class="td-switch" data-tip="${SAYS.enabled}"><input type="checkbox" data-surfaces-on> Enabled</label>
          <button type="button" class="td-btn" data-surfaces-reset data-tip="${SAYS.reset}">⟲ Reset all</button></div>
        <div class="td-box td-surfaces"><p class="td-hint" data-says></p>
          <div class="td-looks" role="radiogroup" aria-label="Look">${LOOKS.map((look) => html`<button type="button" class="td-look" role="radio" aria-checked="false" data-look="${look.key}"><span class="td-look-pic" aria-hidden="true">${Object.entries(PANES).map((one) => pane(look, one))}</span><b>${look.name}</b><small>${look.desc}</small></button>`)}</div>
          <p class="td-hint" data-custom>${SAYS.custom}</p>
          <div data-layers><div class="td-layers-title">${SAYS.layers}</div>
            ${LAYERS.map(({ key, label, hint }) => html`<div class="td-layer"><b>${label}</b><p class="td-hint">${hint}</p><div class="td-pair">${SLIDERS.filter(({ layer }) => layer === key).map(slider)}</div></div>`)}</div>
        </div>`);
      },
      show({ surfaces: now }) {
        const box = host.querySelector('.td-surfaces');
        if (!box || !now) return;
        const on = now.surfacesEnabled;
        host.querySelector('[data-surfaces-on]').checked = on;
        host.querySelector('[data-surfaces-reset]').disabled = !on || now.isReset;
        box.querySelector('[data-says]').textContent = SAYS[on ? 'on' : 'off'];
        box.querySelector('[data-custom]').hidden = now.look !== '';
        box.querySelector('[data-layers]').hidden = !on;
        box.querySelectorAll('.td-look').forEach((card) => card.setAttribute('aria-checked', String(card.dataset.look === now.look)));
        box.querySelectorAll('[data-surface]').forEach((input) => {
          const value = now[input.dataset.surface];
          if (Number(input.value) !== value) input.value = value;
          input.previousElementSibling.lastElementChild.textContent = value + input.dataset.unit;
        });
      },
    };
    const pick = (from, surfaces) => from.dispatchEvent(new CustomEvent('tdp:pick', { bubbles: true, detail: { surfaces } }));
    T.on(document, 'click', '.td-look[aria-checked="false"]', (card) => pick(card, card.dataset.look));
    T.on(document, 'click', '[data-surfaces-reset]', (button) => pick(button, Object.fromEntries(SLIDERS.map(({ field, start }) => [field, start]))));
    T.on(document, 'change', '[data-surfaces-on]', (box) => pick(box, { surfacesEnabled: box.checked }));
    T.on(document, 'input', '[data-surface]', (input) => pick(input, { [input.dataset.surface]: Number(input.value) }));
    T.on(document, 'dblclick', '[data-surface-reset]', (label) => {
      const { field, start } = SLIDERS.find((slider) => slider.field === label.dataset.surfaceReset);
      pick(label, { [field]: start });
    });
  }

  window.TDPMock.add({
    name: 'surfaces',
    css: `
.td-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; min-height: 28px; }
.td-title .td-name { flex: 1; opacity: 1; }
.td-title .td-btn { padding: 7px 14px; font-size: 0.8rem; letter-spacing: normal; text-transform: none; color: var(--td-text); }
.td-btn:disabled { opacity: 0.4; cursor: default; }
.td-switch { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; font-weight: 600; letter-spacing: normal; text-transform: none; color: var(--td-text); cursor: pointer; }
.td-switch input { appearance: none; position: relative; width: 34px; height: 18px; margin: 0; border: 1px solid var(--td-line); border-radius: 9px; background: color-mix(in srgb, var(--td-text) 10%, transparent); cursor: pointer; transition: background-color 0.3s; }
.td-switch input::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / 0.2); transition: transform 0.3s; }
.td-switch input:checked { border-color: var(--td-accent); background: var(--td-accent); }
.td-switch input:checked::after { transform: translateX(16px); }
.td-hint { margin: 0; font-size: 0.88rem; line-height: 1.5; }
.td-hint, .td-look small, .td-slider.td-thin { color: var(--color-base-600); }
.dark :is(.td-hint, .td-look small, .td-slider.td-thin) { color: var(--color-base-400); }
.td-looks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 10px 0 0; }
.td-look { display: flex; flex-direction: column; gap: 8px; padding: 8px; border: 1px solid var(--td-line); border-radius: 14px; background: transparent; text-align: left; color: var(--td-text); transition: border-color 0.15s, box-shadow 0.15s; }
.td-look:hover { border-color: var(--color-base-500); }
.td-look[aria-checked="true"] { border-color: var(--td-accent); box-shadow: 0 0 0 1px var(--td-accent); }
.td-look b { padding: 0 6px; font-size: 0.95rem; font-weight: 700; }
.td-look small { padding: 0 6px 6px; font-size: 0.82rem; line-height: 1.4; }
.td-look-pic { position: relative; height: 128px; overflow: hidden; border-radius: 8px; background: radial-gradient(circle at 22% 30%, #f472b6 0 14%, transparent 15%), radial-gradient(circle at 70% 65%, #38bdf8 0 18%, transparent 19%), radial-gradient(circle at 50% 15%, #facc15 0 9%, transparent 10%), linear-gradient(135deg, #4c1d95, #0f766e); }
.td-look-pic span { position: absolute; border: 1px solid rgb(0 0 0 / 0.1); border-radius: 5px; }
.dark .td-look-pic span { border-color: rgb(255 255 255 / 0.12); }
.td-look-pic .side { left: 6px; top: 6px; bottom: 6px; width: 30%; }
.td-look-pic .input { left: calc(30% + 14px); right: 8px; bottom: 8px; height: 24px; border-radius: 12px; }
.td-look-pic .menu { right: 10px; top: 8px; width: 34%; height: 54px; }
[data-custom] { margin-top: 8px; }
.td-layers-title { margin: 18px 0 8px; font-size: 0.95rem; font-weight: 700; color: var(--td-text); }
.td-layer { padding: 14px 0 20px; border-top: 1px solid var(--td-line); color: var(--td-text); }
.td-layer > b { font-size: 0.95rem; font-weight: 700; }
.td-layer > .td-hint { margin: 2px 0 10px; }
.td-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.td-slider.td-thin { font-size: 0.88rem; }
.td-thin span { margin-bottom: 10px; cursor: pointer; user-select: none; }
.td-thin output { font-weight: 700; }
.td-slider.td-thin input { --bar: #000; }
.light .td-slider.td-thin input { --bar: var(--color-base-300); }
.td-thin input::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; box-shadow: none; }
.td-thin input::-moz-range-track { height: 6px; border-radius: 3px; box-shadow: none; }
.td-thin input::-webkit-slider-thumb { width: 16px; height: 16px; margin-top: -5px; border-color: var(--td-accent); background: #fff; box-shadow: 0 0 10px rgb(59 130 246 / 0.3); }
.td-thin input::-moz-range-thumb { width: 10px; height: 10px; border-color: var(--td-accent); background: #fff; box-shadow: 0 0 10px rgb(59 130 246 / 0.3); }
@media (max-width: 700px) { .td-looks { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .td-pair { grid-template-columns: 1fr; gap: 10px; } }
`,
    // It travels as text, so what it needs goes with it
    run: `run(T) { (${tab})(T, ...${JSON.stringify([LAYERS, LOOKS, SLIDERS, SAYS])}); }`,
  });

  return { LAYERS, LOOKS, SLIDERS, SAYS, read, now, picked, code, decode, css };
})();
