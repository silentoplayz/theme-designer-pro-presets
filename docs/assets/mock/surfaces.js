/**
 * Surfaces: how see-through the layers of Open WebUI are. For the pages of the
 * website: the mock's CSS for a mode's settings, their names in a link and the limits of each. The
 * tab for them is the designer's own (designer.js).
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
  // What the designer's tab says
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
  // What the Studio shows of it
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

  return { LAYERS, LOOKS, SLIDERS, SAYS, read, now, picked, code, decode, css };
})();
