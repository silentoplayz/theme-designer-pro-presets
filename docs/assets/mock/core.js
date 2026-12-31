// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The mock Open WebUI beyond its chat: the tabs beside it and the pages in them.
 *
 * preview.js draws the frame with the sidebar and the chat, and asks this file
 * for a style and a script to put into it. Each page is a file of its own here:
 *
 *   TDPMock.add({
 *     name: 'calendar',
 *     icons: { today: '<svg ...>' },          // more icons for T.icon
 *     css: '.my-rule { ... }',                // only what Open WebUI's classes can't do
 *     run(T) {                                // runs inside the frame, on its start
 *       T.page('calendar', { title: 'Calendar', icon: 'calendar', draw(view, params) { ... } });
 *     },
 *   });
 *
 * run() travels as text, so it can use nothing from outside but T.
 *
 * The markup is Open WebUI's, with its class names, and lives under an element
 * with the class `owui`. The rules for those names come out of its own
 * stylesheet: run scripts/mock-css.js after using one for the first time.
 */
window.TDPMock = (() => {
  const parts = [];
  // The gallery loads these two before the others, for its cards. Their CSS and pages still go here
  const PLACE = { gradient: 'code', surfaces: 'backgrounds' };
  const inOrder = () => {
    const early = parts.filter((part) => PLACE[part.name]), all = parts.filter((part) => !PLACE[part.name]);
    early.forEach((part) => {
      const at = all.findIndex((other) => other.name === PLACE[part.name]);
      all.splice(at < 0 ? all.length : at, 0, part);
    });
    return all;
  };

  // Open WebUI's own icons that several pages use. T.icon(name, classes) draws one
  const icons = {
    notes: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M4 19V5C4 3.89543 4.89543 3 6 3H19.4C19.7314 3 20 3.26863 20 3.6V16.7143" stroke="currentColor" stroke-linecap="round"></path><path d="M6 17L20 17" stroke="currentColor" stroke-linecap="round"></path><path d="M6 21L20 21" stroke="currentColor" stroke-linecap="round"></path><path d="M6 21C4.89543 21 4 20.1046 4 19C4 17.8954 4.89543 17 6 17" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M9 7L15 7" stroke="currentColor" stroke-linecap="round"></path></svg>',
    workspace: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M13.9922 17H16.9922M19.9922 17H16.9922M16.9922 17V14M16.9922 17V20" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M4 9.4V4.6C4 4.26863 4.26863 4 4.6 4H9.4C9.73137 4 10 4.26863 10 4.6V9.4C10 9.73137 9.73137 10 9.4 10H4.6C4.26863 10 4 9.73137 4 9.4Z" stroke="currentColor" stroke-width="1.5"></path><path d="M4 19.4V14.6C4 14.2686 4.26863 14 4.6 14H9.4C9.73137 14 10 14.2686 10 14.6V19.4C10 19.7314 9.73137 20 9.4 20H4.6C4.26863 20 4 19.7314 4 19.4Z" stroke="currentColor" stroke-width="1.5"></path><path d="M14 9.4V4.6C14 4.26863 14.2686 4 14.6 4H19.4C19.7314 4 20 4.26863 20 4.6V9.4C20 9.73137 19.7314 10 19.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z" stroke="currentColor" stroke-width="1.5"></path></svg>',
    calendar: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M15 4V2M15 4V6M15 4H10.5M3 10V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V10H3Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M3 10V6C3 4.89543 3.89543 4 5 4H7" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M7 2V6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M21 10V6C21 4.89543 20.1046 4 19 4H18.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    clock: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M12 6L12 12L18 12" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    code: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M13.5 6L10 18.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M6.5 8.5L3 12L6.5 15.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M17.5 8.5L21 12L17.5 15.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    tasks: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6L20 6"></path><path d="M3.80002 5.79999L4.60002 6.59998L6.60001 4.59999"></path><path d="M3.80002 11.8L4.60002 12.6L6.60001 10.6"></path><path d="M3.80002 17.8L4.60002 18.6L6.60001 16.6"></path><path d="M9 12L20 12"></path><path d="M9 18L20 18"></path></svg>',
    team: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 20V19C1 15.134 4.13401 12 8 12C11.866 12 15 15.134 15 19V20"></path><path d="M13 14C13 11.2386 15.2386 9 18 9C20.7614 9 23 11.2386 23 14V14.5"></path><path d="M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z"></path><path d="M18 9C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9Z"></path></svg>',
    users: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    settings: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>',
    gear: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"></path><path d="M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z"></path></svg>',
    signout: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M12 12H19M19 12L16 15M19 12L16 9" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M19 6V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    search: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M17 17L21 21" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M3 11C3 15.4183 6.58172 19 11 19C13.213 19 15.2161 18.1015 16.6644 16.6493C18.1077 15.2022 19 13.2053 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"></path></svg>',
    "tab-plus": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M6 12H12M18 12H12M12 12V6M12 12V18"></path></svg>',
    plus: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"></path></svg>',
    left: '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"></path></svg>',
    right: '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"></path></svg>',
    filter: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M4.5 8h7M6.5 12h3"></path></svg>',
    home: '<svg stroke="currentColor" aria-hidden="true" fill="none" width="24" height="24" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"></path></svg>',
    dots: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M20 12.5C20.2761 12.5 20.5 12.2761 20.5 12C20.5 11.7239 20.2761 11.5 20 11.5C19.7239 11.5 19.5 11.7239 19.5 12C19.5 12.2761 19.7239 12.5 20 12.5Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 12.5C12.2761 12.5 12.5 12.2761 12.5 12C12.5 11.7239 12.2761 11.5 12 11.5C11.7239 11.5 11.5 11.7239 11.5 12C11.5 12.2761 11.7239 12.5 12 12.5Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path><path d="M4 12.5C4.27614 12.5 4.5 12.2761 4.5 12C4.5 11.7239 4.27614 11.5 4 11.5C3.72386 11.5 3.5 11.7239 3.5 12C3.5 12.2761 3.72386 12.5 4 12.5Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    down: '<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5"></path></svg>',
    up: '<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5"></path></svg>',
    check: '<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"></path></svg>',
    warning: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"></path></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M8 10L12 10L16 10"></path><path d="M8 14L10 14L12 14"></path><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"></path></svg>',
  };

  const css = [`
/* Below the tab bar, and below what floats over it in the gallery */
.page-view { flex: 1; min-height: 0; min-width: 0; overflow: hidden; }
.page-view[hidden] { display: none; }
@layer mock { .owui svg { width: auto; height: auto; flex-shrink: 1; } }
/* What Open WebUI's pages, and dialogs and menus on its <body>, inherit */
@layer mock {
  :is(.page-view, .owui.modal, .page-popup) { line-height: 1.5; }
  .dark :is(.page-view, .owui.modal, .page-popup) { color: var(--color-base-100); }
  .light :is(.owui.modal, .page-popup) { color: #000; }
}
main.page-mode > #messages-container, main.page-mode > .input-wrap,
main.page-mode .nav-chat-menu, main.page-mode .nav-status, main.page-mode .temp-chat { display: none !important; }
.panel-tab.off { background: none; color: var(--color-base-500); }
.panel-tab.off:hover { background: color-mix(in oklab, var(--color-base-1000) 2%, transparent); }
.dark .panel-tab.off { color: var(--color-base-400); }
.dark .panel-tab.off:hover { background: color-mix(in oklab, var(--color-base-0) 2.5%, transparent); }
.panel-tab.dragging { opacity: 0.6; }
.page-tab .t { max-width: 7.5rem; overflow: hidden; text-overflow: ellipsis; }
.page-tab .tab-main svg { flex-shrink: 0; }
.tab-x { display: flex; align-items: center; justify-content: center; width: 1rem; height: 1rem; border-radius: 4px; color: var(--color-base-400); }
.tab-x svg { width: 0.75rem; height: 0.75rem; }
.tab-x:hover { background: var(--color-base-200); color: var(--color-base-700); }
.dark .tab-x:hover { background: color-mix(in oklab, var(--color-base-0) 10%, transparent); color: var(--color-base-0); }
main { position: relative; }
/* app.css: narrow scrollbars, and those of .scrollbar-hidden only under the mouse */
:where(.owui, .owui *)::-webkit-scrollbar { width: 0.45rem; height: 0.45rem; }
:where(.owui, .owui *)::-webkit-scrollbar-track { background-color: transparent; }
:where(.owui, .owui *)::-webkit-scrollbar-thumb { border-radius: 9999px; background-color: color-mix(in oklab, var(--color-base-300) 60%, transparent); }
.dark :where(.owui, .owui *)::-webkit-scrollbar-thumb { background-color: color-mix(in oklab, var(--color-base-700) 60%, transparent); }
:where(.scrollbar-hidden:not(:hover, :active, :focus))::-webkit-scrollbar-thumb { visibility: hidden; }
.panel-tab-strip { overflow-x: auto; scrollbar-width: none; }
main.split { display: grid; grid-template-columns: var(--split, 50%) minmax(0, 1fr); grid-template-rows: 36px minmax(0, 1fr) auto; }
main.split > nav:not(.split-nav) { grid-area: 1 / 1; }
main.split > #messages-container { grid-area: 2 / 1; min-width: 0; }
main.split > .input-wrap { grid-area: 3 / 1; min-width: 0; }
main.split > .split-nav { grid-area: 1 / 2; min-width: 0; }
main.split > .page-view { grid-area: 2 / 2 / 4 / 3; }
.split-divider { position: absolute; top: 0; bottom: 0; left: var(--split, 50%); width: 4px; transform: translateX(-50%); z-index: 30; cursor: col-resize; touch-action: none; }
.split-divider::after { content: ''; position: absolute; inset: 0 1.5px; background: color-mix(in oklab, var(--color-base-1000) 4%, transparent); }
.dark .split-divider::after { background: color-mix(in oklab, var(--color-base-0) 5%, transparent); }
.split-divider:hover::after, .split-divider:focus-visible::after { background: var(--color-base-400); }
.page-menu { min-width: 11rem; padding: 2px; }
@layer components {
  .page-modal { display: contents; }
  .page-avatar { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff; font-size: 0.5625rem; }
  .tdp-menu .page-avatar { width: 0.875rem; height: 0.875rem; font-size: 0.5rem; border-radius: 50%; }
}
/* Over preview.js's rule for the rows of every menu, at the same weight */
:where(.page-menu) .mi:is(:hover, .hl, :focus-visible) { background: color-mix(in oklab, var(--color-base-50) 60%, transparent); outline: none; }
:where(.dark .page-menu) .mi:is(:hover, .hl, :focus-visible) { background: color-mix(in oklab, var(--color-base-800) 60%, transparent); }
:where(.submenu) .mi:focus-visible { background: var(--color-base-100); outline: none; }
:where(.dark .submenu) .mi:focus-visible { background: var(--color-base-900); }
.page-menu .kbd { max-width: 6rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tdp-toast .bad { color: oklch(0.637 0.237 25.331); }
.submenu .pm-check { width: 0.75rem; height: 0.75rem; }
.page-menu .pm-check { width: 0.875rem; height: 0.875rem; margin-left: auto; }
.tdp-menu.page-popup { padding: 0; border: 0; background: none; box-shadow: none; overflow: visible; }
.light .tdp-menu.page-popup { color: #000; }
.tdp-menu.choices { overflow-y: auto; max-width: calc(100vw - 1rem); scrollbar-width: thin; }
.choices .mi { flex-shrink: 0; }
.tdp-menu .mi[hidden] { display: none; }
/* An icon that brings classes of Open WebUI's along, as the sign of a status does */
.pm-icon { display: contents; }
.tdp-menu.w-40 { width: 10rem; min-width: 0; }
.tdp-menu.w-44 { width: 11rem; min-width: 0; }
.tdp-menu.w-48 { width: 12rem; }
.tdp-menu.w-52 { width: 13rem; }
/* Some of its menus have smaller checks, and so have the lists beside them */
:is(.thin-checks, .thin-checks ~ .submenu) .mi .pm-check { width: 0.75rem; height: 0.75rem; stroke-width: 1.5; }
.tdp-menu.submenu:has(.pm-find) { max-width: 20rem; max-height: 20rem; overflow-y: auto; scrollbar-width: thin; }
.submenu .pm-find { min-width: 15rem; }
.submenu .pm-find:has([placeholder^="Find users"]) { min-width: 13.625rem; }
.submenu:has(.pm-find) > * { flex-shrink: 0; }
.pm-none { padding: 6px 8px; font-size: 0.75rem; color: var(--color-base-400); }
.dark .pm-none { color: var(--color-base-500); }
.pm-none[hidden] { display: none; }
.pm-find { display: flex; align-items: center; gap: 8px; height: 1.6875rem; padding: 0 8px; color: var(--color-base-400); }
.pm-find svg { width: 0.75rem; height: 0.75rem; flex-shrink: 0; }
.pm-find input { flex: 1; min-width: 0; border: 0; background: none; font: inherit; font-size: 0.8125rem; color: inherit; outline: none; }
.pm-find input::placeholder { color: var(--color-base-400); }
.tdp-menu .pm-count { margin-left: auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; color: var(--color-base-400); }
.dark .tdp-menu .pm-count, .dark .pm-find, .dark .pm-find input::placeholder { color: var(--color-base-500); }
.dark .pm-find input { color: var(--color-base-100); }
.light .pm-find input { color: var(--color-base-800); }
.tdp-menu .mi[aria-checked] .pm-count + .pm-check { margin-left: 0; }
.tdp-menu .mi:disabled { opacity: 0.5; cursor: default; background: none; }
.page-menu .pm-title { padding: 6px 8px 2px; font-size: 0.75rem; color: var(--color-base-500); }
.tdp-menu .pm-value { max-width: 6rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-base-500); }
.dark .tdp-menu .pm-value { color: var(--color-base-400); }
`];

  // ── Inside the frame ──

  function start(ICONS, PARTS, CONTENTS) {
    // The browser's own also scrolls the page around the frame, so what is in here is moved in here alone
    Element.prototype.scrollIntoView = function (how) {
      var opts = typeof how === 'object' && how ? how : { block: how === false ? 'end' : 'start' }, r = this.getBoundingClientRect(), spot = { x: [r.left, r.right], y: [r.top, r.bottom] };
      for (var el = this.parentElement; el; el = el.parentElement) {
        var look = getComputedStyle(el), page = el === document.scrollingElement, box = el.getBoundingClientRect(), k = box.height / el.offsetHeight || 1, to = {};
        [['y', opts.block || 'start', 'Height', 'top', look.overflowY, look.scrollPaddingTop], ['x', opts.inline || 'nearest', 'Width', 'left', look.overflowX, 0]].forEach(function (way) {
          var room = el['client' + way[2]], most = el['scroll' + way[2]] - room, name = way[3] === 'top' ? 'scrollTop' : 'scrollLeft';
          if (most <= 0 || !(page || /auto|scroll|hidden/.test(way[4]))) return;
          var from = page ? 0 : box[way[3]] + (way[3] === 'top' ? el.clientTop : el.clientLeft) * k, a = spot[way[0]][0] - from, z = spot[way[0]][1] - from, whole = room * k, by = 0;
          if (way[1] === 'nearest') by = a < 0 && z > whole || a >= 0 && z <= whole ? 0 : (a < 0) === (z - a <= whole) ? a : z - whole;
          else by = way[1] === 'center' ? (a + z - whole) / 2 : way[1] === 'end' ? z - whole : a - (parseFloat(way[5]) || 0) * k;
          var now = el[name], next = (way[3] === 'left' && look.direction === 'rtl') ? now + by / k : Math.max(0, Math.min(most, now + by / k)), moved = (next - now) * k;
          if (Math.abs(moved) < 1) return;
          to[way[3]] = next;
          spot[way[0]] = [spot[way[0]][0] - moved, spot[way[0]][1] - moved];
        });
        if ('top' in to || 'left' in to) el.scrollTo(Object.assign(to, { behavior: opts.behavior || 'auto' }));
        if (look.position === 'fixed') break;
      }
    };
    var main = document.querySelector('main'), nav = main && main.querySelector('nav[data-panel-tab-bar]');
    if (!nav || !window.__tdpState || !window.__tdpMenus) return;
    var strip = nav.querySelector('.panel-tab-strip'), chatTab = strip.querySelector('.panel-tab');
    var M = window.__tdpMenus, D = window.__tdpDialogs;
    // Drawn as spans, they are buttons and tabs for the keyboard too
    var PRESSED = '.nav-btn, .tab-new, .nav-chat-menu, .tab-main';
    nav.querySelectorAll(PRESSED).forEach(function (one) {
      one.tabIndex = 0;
      if (!one.hasAttribute('role')) one.setAttribute('role', 'button');
      if (!one.hasAttribute('aria-label') && one.dataset.tip) one.setAttribute('aria-label', one.dataset.tip);
    });
    nav.setAttribute('aria-label', 'Tabs');
    main.addEventListener('keydown', function (e) {
      if ((e.key !== 'Enter' && e.key !== ' ') || e.defaultPrevented || !e.target.matches('nav[data-panel-tab-bar] :is(' + PRESSED + ')') || e.target.closest('.page-tab')) return;
      e.preventDefault();
      e.target.click();
    });
    var was = window.__tdpState.saved.pages || {}, stores = was.stores || {};
    var pages = {}, tabs = [], active = null;
    // Split screen: the pages get a tab bar of their own, right of the chat
    var split = false, share = was.share || 50, button = nav.querySelector('.nav-split');
    var side = document.createElement('nav');
    side.className = 'split-nav';
    side.setAttribute('data-panel-tab-bar', '');
    side.setAttribute('aria-label', 'Tabs of the pages');
    side.innerHTML = '<div class="panel-tab-strip" role="tablist" aria-label="Tabs"></div>';
    var sideStrip = side.firstChild, plus = strip.querySelector('.tab-new'), sidePlus = plus.cloneNode(true);
    sideStrip.appendChild(sidePlus);
    var divider = document.createElement('div');
    divider.className = 'split-divider';
    divider.tabIndex = 0;
    ['role:separator', 'aria-label:Resize panels', 'aria-orientation:vertical', 'aria-valuemin:20', 'aria-valuemax:80'].forEach(function (a) { divider.setAttribute(a.split(':')[0], a.split(':')[1]); });

    // ── Text and elements ──

    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function Raw(text) { this.text = text; }
    function plain(v) { return v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(plain).join('') : v instanceof Raw ? v.text : esc(v); }
    // T.html`<b>${name}</b>` escapes every value but another T.html or T.raw
    function html(strings) {
      var out = strings[0];
      for (var i = 1; i < arguments.length; i++) out += plain(arguments[i]) + strings[i];
      return new Raw(out);
    }
    function icon(name, cls) {
      var svg = ICONS[name] || '';
      if (name && !svg) console.error('The mock has no icon ' + name);  // the tests fail on it
      return new Raw(cls ? svg.replace(/^<svg([^>]*?)(?: class="[^"]*")?([^>]*)>/, '<svg$1 class="' + cls + '"$2>') : svg);
    }
    function fill(el, content) { el.innerHTML = plain(content); return el; }
    function el(content) { var t = document.createElement('template'); t.innerHTML = plain(content).trim(); return t.content.firstElementChild; }
    // T.on(view, 'click', '[data-open]', function (hit, event) { ... })
    function on(root, type, selector, run) {
      root.addEventListener(type, function (e) {
        var hit = e.target.closest && e.target.closest(selector);
        if (hit && root.contains(hit)) run(hit, e);
      }, type === 'focusin' || type === 'blur');
    }

    // ── What a rebuild for another mode or palette hands back ──

    function save() { window.__tdpState.save(); }
    // An object of the page's own. Change it as you like and call T.save()
    function store(name, initial) { return stores[name] || (stores[name] = initial); }
    // Another page's, to look at. Before that page has started there is nothing in it
    function stored(name) { return stores[name] || {}; }

    // ── Tabs, as in chat/Tabs.svelte: the chat first, then a page each ──

    function domId(tab) { return 'chat-panel-' + encodeURIComponent('page:' + tab.id); }
    function find(id) { return tabs.filter(function (t) { return t.id === id; })[0]; }
    function mark() {
      main.classList.toggle('page-mode', !!active && !split);
      chatTab.classList.toggle('off', !!active && !split);
      chatTab.querySelector('.tab-main').setAttribute('aria-selected', String(!active || split));
      tabs.forEach(function (t) {
        var is = t === active;
        t.el.classList.toggle('off', !is);
        t.el.querySelector('[role=tab]').setAttribute('aria-selected', String(is));
        t.view.hidden = !is;
      });
      document.querySelectorAll('[data-page]').forEach(function (e) { e.classList.toggle('active', !!active && e.dataset.page === active.name && (!e.dataset.own || e.dataset.own === active.own)); });
      // The sidebar marks the open chat only while it is in view
      document.querySelectorAll('.side-scroll [data-chat]').forEach(function (row) {
        var is = (!active || split) && row.dataset.chat !== 'new' && row.dataset.chat === window.__tdpChat.key();
        row.classList.toggle('active', is);
        row.classList.toggle('selected', is);
      });
      if (active) active.el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      window.dispatchEvent(new Event('tdp:tabs'));
    }
    function select(tab) {
      // Split, the chat stays in view beside the last page
      if (!tab && split) tab = active;
      if (active && active !== tab && active.page.leave && !active.barred) active.page.leave(active.view);
      if (tab) tab.used = Date.now();
      active = tab || null;
      mark();
      if (active && active.page.shown && !active.barred) active.page.shown(active.view);
      M.close();
      save();
      window.dispatchEvent(new CustomEvent('tdp:page', { detail: active && active.name }));
    }
    function title(tab, text) {
      tab.title = text;
      tab.el.querySelector('.t').textContent = text;
      tab.el.querySelector('.tab-x').setAttribute('aria-label', 'Close ' + text);
      window.dispatchEvent(new Event('tdp:tabs'));
    }
    function draw(tab, params) {
      tab.params = params || {};
      tab.view.firstElementChild.innerHTML = '';
      // chat/Tabs/Page.svelte: the page may have been switched off in Settings > Features
      tab.barred = !T.allowed(tab.name, tab.params);
      if (tab.barred) { fill(tab.view.firstElementChild, html`<div class="p-4 text-sm">You do not have permission to access this resource.</div>`); title(tab, tab.title || tab.page.title); return; }
      var named = tab.page.draw(tab.view.firstElementChild, tab.params, tab);
      title(tab, typeof named === 'string' ? named : tab.page.title);
    }
    // Opens a page, or goes to its tab. `own` gives a second tab beside it, as New Note does
    function open(name, params, own) {
      var page = pages[name], id = name + (own ? ':' + own : '');
      if (!page) return null;
      var tab = find(id);
      if (tab) {
        if (params) draw(tab, params);
        select(tab);
        return tab;
      }
      tab = { id: id, name: name, own: own || '', page: page, params: params || {} };
      tab.el = el(html`<div class="panel-tab page-tab" role="presentation" data-panel-tab="page:${id}"><span class="tab-main" role="tab" tabindex="0" id="${domId(tab)}" aria-controls="${domId(tab)}-view">${icon(page.icon)}<span class="t"></span></span><span class="tab-x" role="button" tabindex="0" title="Close">${icon('x')}</span></div>`);
      tab.view = el(html`<div class="owui page-view" role="tabpanel" id="${domId(tab)}-view" aria-labelledby="${domId(tab)}" data-panel-group="default" hidden><div class="h-full min-h-0 min-w-0 overflow-auto"></div></div>`);
      place(tab);
      main.appendChild(tab.view);
      tab.from = active;
      tabs.push(tab);
      draw(tab, params);
      select(tab);
      return tab;
    }
    function place(tab) { if (split) sideStrip.insertBefore(tab.el, sidePlus); else strip.insertBefore(tab.el, plus); }
    function setShare(to) {
      share = Math.min(80, Math.max(20, to));
      main.style.setProperty('--split', share + '%');
      divider.setAttribute('aria-valuenow', Math.round(share));
    }
    // The button in the tab bar: two groups side by side, and one again
    function toggleSplit(on) {
      if (on === split) return;
      if (on && !tabs.length) open('side-chat');
      if (on && !tabs.length) return;
      split = on;
      main.classList.toggle('split', on);
      button.setAttribute('aria-pressed', String(on));
      if (on) { main.appendChild(side); main.appendChild(divider); side.appendChild(button); setShare(share); active = active || tabs[tabs.length - 1]; }
      else { nav.querySelector('.right').appendChild(button); side.remove(); divider.remove(); }
      tabs.forEach(place);
      mark();
      save();
    }
    button.addEventListener('click', function () { toggleSplit(!split); });
    divider.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      divider.setPointerCapture(e.pointerId);
      function move(ev) { var r = main.getBoundingClientRect(); setShare((ev.clientX - r.left) / r.width * 100); }
      divider.addEventListener('pointermove', move);
      divider.addEventListener('pointerup', function () { divider.removeEventListener('pointermove', move); save(); }, { once: true });
    });
    divider.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setShare(share + (e.key === 'ArrowLeft' ? -5 : 5));
      save();
    });
    function close(tab) {
      var i = tabs.indexOf(tab);
      if (i < 0) return;
      tabs.splice(i, 1);
      tab.el.remove();
      tab.view.remove();
      // Back to where one was before
      if (split && !tabs.length) { active = null; toggleSplit(false); }
      else if (tab === active) select(tabs.slice().sort(function (a, b) { return (b.used || 0) - (a.used || 0); })[0] || null);
      else save();
    }
    [strip, sideStrip].forEach(function (strip) {
      strip.addEventListener('click', function (e) {
        var hit = e.target.closest('.panel-tab');
        if (!hit) return;
        if (hit === chatTab) { if (active && !e.target.closest('.nav-chat-menu')) select(null); return; }
        var tab = tabs.filter(function (t) { return t.el === hit; })[0];
        if (e.target.closest('.tab-x')) close(tab); else select(tab);
      }, true);
      // The middle button closes a tab, and a drag moves it. The chat stays first
      strip.addEventListener('auxclick', function (e) {
        var tab = tabs.filter(function (t) { return t.el.contains(e.target); })[0];
        if (tab && e.button === 1) { e.preventDefault(); close(tab); }
      });
      strip.addEventListener('pointerdown', function (e) {
        var tab = tabs.filter(function (t) { return t.el.contains(e.target); })[0];
        if (!tab || e.button || e.target.closest('.tab-x')) return;
        var from = e.clientX, moved = false;
        function move(ev) {
          if (!moved && Math.abs(ev.clientX - from) < 6) return;
          moved = true;
          tab.el.classList.add('dragging');
          var other = tabs.filter(function (t) { var r = t.el.getBoundingClientRect(); return t !== tab && ev.clientX > r.left && ev.clientX < r.right; })[0];
          if (!other) return;
          var a = tabs.indexOf(tab), b = tabs.indexOf(other);
          tabs.splice(b, 0, tabs.splice(a, 1)[0]);
          strip.insertBefore(tab.el, a < b ? other.el.nextSibling : other.el);
        }
        function up() {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          tab.el.classList.remove('dragging');
          if (moved) save();
        }
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
      });
      strip.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.page-tab')) { e.preventDefault(); e.target.click(); }
      });
    });
    sidePlus.addEventListener('click', function () { M.show('newtab', sidePlus, null, { onAct: function (act) { if (window.__tdpNewTab) window.__tdpNewTab(act); } }); });

    // ── Menus and dialogs, in Open WebUI's own frames for them ──

    // T.menu(button, [{ label, icon, hint, on, danger, run }, '-', { title }], { align: 'end' })
    // An item with `sub`, a list of the same kind, opens it beside itself, and its `value` is
    // the gray text that says what is picked there, `count` a number. { find: 'Find tags…' } is a field that
    // leaves only the rows whose label holds what is typed. `toggle` draws a switch. `icon` is a
    // name or a T.html. `off` grays out what can't work in here. Where `run` returns true the menu stays open and is drawn anew:
    // give a function that returns the list, so that its checks and hints follow
    function menuRows(items, at) {
      return plain(items.map(function (item, i) {
        if (item === '-') return new Raw('<hr>');
        if (item.find) return html`<div class="pm-find">${icon('search')}<input type="text" aria-label="${item.find}" placeholder="${item.find}" autocomplete="off"></div><div class="pm-none" hidden>No results</div>`;
        if (item.title) return html`<div class="pm-title">${item.title}</div>`;
        return html`<button type="button"${item.off ? new Raw(' disabled') : ''} class="mi${item.danger ? ' danger' : ''}" role="${item.on === undefined ? 'menuitem' : 'menuitemcheckbox'}"${item.on === undefined ? '' : new Raw(' aria-checked="' + !!item.on + '"')} data-act="do:${at + i}"${item.sub ? html` data-sub="${i}" aria-haspopup="menu"` : ''}>${item.icon instanceof Raw ? html`<span class="owui pm-icon">${item.icon}</span>` : item.icon ? icon(item.icon) : ''}<span class="label">${item.label}</span>${item.hint ? html`<span class="kbd">${item.hint}</span>` : ''}${item.value ? html`<span class="pm-value">${item.value}</span>` : ''}${item.count === undefined ? '' : html`<span class="pm-count">${item.count}</span>`}${item.sub ? html`<span class="chev">${icon('right')}</span>` : ''}${item.toggle === undefined ? '' : html`<span class="tdp-switch${item.toggle ? ' on' : ''}"></span>`}${item.on ? icon('check', 'pm-check') : ''}</button>`;
      }));
    }
    // { align: 'start' } puts its left edge on the button's, 'end' the right ones
    ['start', 'end'].forEach(function (align) { M.register('page-' + align, { align: align, gap: 4, pad: 8 }, drawMenu); });
    function drawMenu(box, ctx) {
      var trigger = ctx.trigger, closed = ctx.onClose, byKey = trigger.matches(':focus-visible'), items, subOpen = null;
      function sub() { return document.querySelector('.tdp-menu.submenu'); }
      function fillBox() {
        items = typeof ctx.items === 'function' ? ctx.items() : ctx.items;
        box.innerHTML = menuRows(items, '');
        ctx.subs = {};
        items.forEach(function (item, i) { if (item.sub) ctx.subs[i] = function () { subOpen = i; return menuRows(item.sub, i + '.'); }; });
      }
      // What a list's own field leaves of it. The list may be the submenu, and be drawn anew under the field
      function narrow(list) {
        var field = list.querySelector('.pm-find input'), q = field ? field.value.trim().toLowerCase() : '';
        list.querySelectorAll('.mi').forEach(function (row) { row.hidden = !!q && row.querySelector('.label').textContent.toLowerCase().indexOf(q) < 0; });
        if (field) list.querySelector('.pm-none').hidden = !!list.querySelector('.mi:not([hidden])');
      }
      function typed(e) { if (e.target.closest && e.target.closest('.pm-find')) narrow(e.target.closest('.tdp-menu')); }
      box.className = 'tdp-menu page-menu app-dropdown-menu select-none rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg ' + (ctx.cls || '');
      box.setAttribute('role', 'menu');
      fillBox();
      ctx.onAct = function (act) {
        var path = act.split('.'), item = path[1] ? items[path[0]].sub[path[1]] : items[path[0]];
        if (!item.run || item.run() !== true) return false;
        fillBox();
        if (sub() && ctx.subs[subOpen]) {
          var field = sub().querySelector('.pm-find input'), said = field ? field.value : '', top = sub().scrollTop;
          sub().innerHTML = ctx.subs[subOpen]();
          if (field) { sub().querySelector('.pm-find input').value = said; narrow(sub()); }
          sub().scrollTop = top;
          box.querySelector('[data-sub="' + subOpen + '"]').classList.add('hl');
          if (byKey) sub().querySelector('[data-act="do:' + act + '"]').focus();
        }
        return true;
      };
      // Up and Down walk through the rows, Right and Left go into a row's own list and back
      function keys(e) {
        var inSub = sub() && sub().contains(document.activeElement);
        var rows = [].slice.call((inSub ? sub() : box).querySelectorAll('.mi:not(:disabled, [hidden])')), at = rows.indexOf(document.activeElement), row = rows[at];
        if (/^Arrow(Left|Right)$/.test(e.key) && document.activeElement.matches('input')) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') rows[(at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + rows.length) % rows.length].focus();
        else if (e.key === 'ArrowRight' && row && row.dataset.sub) { row.click(); sub().querySelector('.mi').focus(); }
        else if (e.key === 'ArrowLeft' && inSub) box.querySelector('[data-sub="' + subOpen + '"]').focus();
        else return;
        byKey = true;
        e.preventDefault();
      }
      document.addEventListener('keydown', keys);
      document.addEventListener('input', typed);
      ctx.onClose = function () { document.removeEventListener('keydown', keys); document.removeEventListener('input', typed); if (closed) closed(); if (byKey && trigger.isConnected) trigger.focus(); };
      if (byKey) box.querySelector('.mi').focus();
    }
    function menu(trigger, items, opts) {
      M.show('page-' + (opts && opts.align || 'end'), trigger, null, Object.assign({ items: items, trigger: trigger }, opts));
    }
    // T.popup(button, function (box) { T.fill(box, ...); T.on(box, ...); }, { align: 'start', cls: 'w-52' })
    // The same frame around a content of your own. T.closeMenu() closes it. side: 'top' opens it above the button
    // wherever it fits, gap says how far off and pad how close to the window's edge, label makes a dialog of it, and with back() Escape goes back a page: it says whether it did
    ['start', 'end'].forEach(function (align) {
      M.register('popup-' + align, { align: align, gap: 4, pad: 8 }, function (box, ctx) {
        box.className = 'tdp-menu owui page-popup';
        if (ctx.label) { box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', ctx.label); }
        box.innerHTML = '<div class="app-dropdown-menu select-none rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg ' + (ctx.cls || '') + '"></div>';
        ctx.draw(box.firstChild);
      });
    });
    function popup(trigger, draw, opts) {
      M.show('popup-' + (opts && opts.align || 'end'), trigger, null, Object.assign({ draw: draw }, opts));
    }
    // The list of a <select>. A browser draws its own over the edge of the mock and in its own colors, so
    // every one in here opens as common/Select.svelte does, and never past the window. The <select> stays
    // the control: it holds the value and says `change`
    M.register('choices', { align: 'start', gap: 4, pad: 16 }, function (box, ctx) {
      var select = ctx.trigger, at = select.getBoundingClientRect(), typed = '', last = 0;
      drawMenu(box, ctx);
      box.setAttribute('role', 'listbox');
      box.setAttribute('aria-label', select.getAttribute('aria-label') || select.labels[0] && select.labels[0].textContent.trim() || '');
      box.style.minWidth = at.width + 'px';
      box.style.maxHeight = 'min(18rem, ' + Math.floor(Math.max(window.innerHeight - at.bottom, at.top) - 12) + 'px)';
      var rows = [].slice.call(box.querySelectorAll('.mi')), chosen = rows[select.selectedIndex] || rows[0];
      rows.forEach(function (row, i) {
        row.setAttribute('role', 'option');
        row.removeAttribute('aria-checked');
        row.setAttribute('aria-selected', String(i === select.selectedIndex));
        row.disabled = select.options[i].disabled;
      });
      box.scrollTop = chosen.offsetTop - (box.clientHeight - chosen.offsetHeight) / 2;
      chosen.focus({ preventScroll: true });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') return M.close();
        var to = e.key === 'Home' ? rows[0] : e.key === 'End' ? rows[rows.length - 1] : null;
        if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          typed = e.timeStamp - last < 700 ? typed + e.key.toLowerCase() : e.key.toLowerCase();
          last = e.timeStamp;
          to = rows.filter(function (row) { return row.textContent.trim().toLowerCase().indexOf(typed) === 0; })[0];
        }
        if (to) { e.preventDefault(); to.focus(); }
      });
    });
    function choose(select) {
      // What a page draws anew on a change has another one in its place
      function now() { return select.isConnected ? select : select.id && document.getElementById(select.id); }
      M.show('choices', select, null, {
        trigger: select, cls: 'choices',
        items: [].map.call(select.options, function (option, i) {
          return { label: option.text, on: option.selected, run: function () {
            if (i === select.selectedIndex) return;
            select.selectedIndex = i;
            ['input', 'change'].forEach(function (type) { select.dispatchEvent(new Event(type, { bubbles: true })); });
          } };
        }),
        onClose: function () { document.removeEventListener('scroll', M.place, true); if (now()) now().focus({ preventScroll: true }); }
      });
      document.addEventListener('scroll', M.place, true);
    }
    document.addEventListener('mousedown', function (e) {
      var select = e.target.closest && e.target.closest('select');
      if (!select || e.button || select.disabled) return;
      e.preventDefault();
      select.focus({ preventScroll: true });
      choose(select);
    });
    document.addEventListener('keydown', function (e) {
      if (!e.target.matches || !e.target.matches('select') || [' ', 'Enter', 'ArrowDown', 'ArrowUp', 'F4'].indexOf(e.key) < 0) return;
      e.preventDefault();
      choose(e.target);
    });

    // A dialog with Open WebUI's markup inside, its panel included. Returns its element;
    // T.closeModal() closes it. onClose runs however it is closed, but not when the frame is built anew.
    // The focus goes back to where it was, unless something else took it
    function modal(content, cls, onClose) {
      var before = document.activeElement, m = D.modal('owui page-modal ' + (cls || ''), plain(content));
      var field = m.querySelector('[autofocus], input, textarea');
      // One that a rebuild brings back leaves the focus on the page around the frame
      if (field && document.hasFocus()) field.focus();
      whenGone(m, function () {
        if (before && before.isConnected && document.hasFocus() && document.activeElement === document.body) before.focus();
        if (onClose) onClose();
      });
      return m;
    }
    function whenGone(dialog, run) {
      var gone = new MutationObserver(function () { if (!dialog.isConnected) { gone.disconnect(); run(); } });
      gone.observe(document.body, { childList: true });
    }
    // T.confirm(title, text, onYes, onNo, 'Delete'): onNo runs however else it is closed, to go back
    // to a dialog. The last one is what its button says instead of Confirm
    function confirm(title, text, onYes, onNo, label) {
      var yes = false;
      D.confirm(title, text, function () { yes = true; onYes(); }, label);
      if (onNo) whenGone(document.querySelector('.confirm-panel').parentNode, function () { if (!yes) onNo(); });
    }

    // T.toast(text), and T.toast(text, 'error') for the red one
    function toast(text, kind) {
      D.toast(text);
      var mark = document.querySelector('.tdp-toasts > :last-child .ok');
      if (kind === 'error') { mark.classList.add('bad'); fill(mark, icon('warning')); }
    }

    var BASE_MODELS = [
      { name: 'Preview Model', about: 'Shows your theme on a chat before you install it.' }, { name: 'Preview Model Mini', about: 'The same in fewer words.' },
      { name: 'Reasoning Model' }, { name: 'Vision Model' }, { name: 'Local Model', size: '8B' },
      { name: 'Embedding Model', about: 'Turns documents into numbers for the search. Nobody chats with it.', hidden: true },
    ].map(function (it) { return Object.assign(it, { id: it.name.toLowerCase().replace(/ /g, '-') }); });
    function models() {
      var said = stores.search || {}, set = (said.values || {}).models || {}, own = ((stores.workspace || {}).items || {}).models || [], order = said.order || [];
      // Those that send a request on to another model, from Settings > Models
      var routers = ((said.lists || {}).routers || []).map(function (it) { var v = it.v; return { id: v['Model ID'] || v['Model Name'], name: v['Model Name'], about: v.Description, on: it.on, hidden: it.hidden, router: true }; });
      var place = function (it) { return (order.indexOf(it.id) + 1) || 1e3; };
      return BASE_MODELS.map(function (it) { return Object.assign({ on: true }, it, set[it.id]); }).concat(own, routers).filter(function (it) { return it.on && !it.hidden; })
        .sort(function (a, b) { return place(a) - place(b); })
        .map(function (it) { return it.prompts || !(said.suggestions || []).length ? it : Object.assign({}, it, { prompts: said.suggestions.filter(function (p) { return p.text.trim(); }) }); });
    }
    // T.avatar('Mia Chen', 'size-5'): the picture of a person. Text beside it says the name
    var FACES = { You: '#6366f1, #ec4899', 'Mia Chen': '#f59e0b, #ef4444', 'Jonas Weber': '#10b981, #3b82f6', 'Priya Nair': '#8b5cf6, #0ea5e9',
      'Leah Novak': '#475569, #14b8a6', 'Omar Haddad': '#dc2626, #7c3aed', 'Sofia Rossi': '#db2777, #f97316', 'Kenji Mori': '#0369a1, #22c55e', 'Amara Okafor': '#a16207, #65a30d', 'Lucas Meyer': '#64748b, #94a3b8' };
    function avatar(name, cls) {
      return html`<span aria-hidden="true" class="page-avatar rounded-full! ${cls}" style="background: linear-gradient(135deg, ${FACES[name] || FACES.You})">${name === 'You' ? '' : name.charAt(0)}</span>`;
    }
    // T.who('Mia Chen'): a person's name. Your own is the one in Settings > Profile (display.js)
    function who(name) { return name === T.me ? html`<span data-me>${name}</span>` : name; }
    // T.toggle(on, 'Enabled: Summarize', data) is common/Switch.svelte, data its attributes as a T.html.
    // T.flip(button) moves it over and returns what it is now
    var SWITCH = { true: 'bg-base-900 dark:bg-base-0', false: 'bg-base-300 dark:bg-base-700' };
    // In Accessibility Mode it says that it has the focus, and is darker while it is off (display.js)
    var FOCUS = 'focus:outline focus:outline-2 focus:outline-base-800! focus:dark:outline-base-200!', OFF = 'bg-base-600 dark:bg-base-500';
    function toggle(on, label, data) {
      var state = on ? 'checked' : 'unchecked';
      return html`<button type="button" role="switch" aria-label="${label}" aria-checked="${String(!!on)}" data-state="${state}" ${data} class="focus-ring relative h-4 min-h-4 w-7 shrink-0 cursor-pointer rounded-full mx-[0.0625rem] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${SWITCH[!!on]}" data-hc="${on ? FOCUS : FOCUS + ' ' + OFF}" data-lc="${on ? '' : SWITCH.false}"><span data-state="${state}" class="pointer-events-none absolute top-[0.125rem] block h-3 w-3 shrink-0 rounded-full transition-all duration-150 data-[state=checked]:start-[0.875rem] data-[state=checked]:bg-base-0 data-[state=checked]:dark:bg-base-1000 data-[state=unchecked]:start-[0.125rem] data-[state=unchecked]:bg-base-0 data-[state=unchecked]:dark:bg-base-500" data-hc="data-[state=unchecked]:dark:bg-base-900" data-lc="data-[state=unchecked]:dark:bg-base-500"></span></button>`;
    }
    function flip(button) {
      var on = button.getAttribute('aria-checked') !== 'true', state = on ? 'checked' : 'unchecked';
      button.setAttribute('aria-checked', String(on));
      button.dataset.state = button.firstElementChild.dataset.state = state;
      (SWITCH[!on] + ' ' + OFF).split(' ').forEach(function (c) { button.classList.remove(c); });
      SWITCH[on].split(' ').forEach(function (c) { button.classList.add(c); });
      button.dataset.lc = on ? '' : SWITCH.false;
      button.dataset.hc = on ? FOCUS : FOCUS + ' ' + OFF;
      return on;
    }

    // ── Links in the mock's texts. Each opens something here, or puts something on ──
    //   /notes/start  /canvases/layers  /artifacts/contrast  /channels/help  /tasks/link-color  /teams/design
    //   /chats/oklch  /workspace/skills  /s/shared-list-themes
    //   /themes/koi_pond    the theme in the page around this frame
    //   /palette/192-20-18  a palette there, in place of the theme, whose fixed colors would cover it
    var PLACES = { notes: ['library', 'note'], canvases: ['canvas', 'id'], artifacts: ['artifact', 'id'], channels: ['channel', 'name'], tasks: ['task', 'id'], s: ['shared-chat', 'key'] };
    function tell(data) { try { parent.postMessage(Object.assign({ __tdpPreview: true }, data), '*'); } catch (e) {} }
    function wear(pick, said) {
      window.__tdpState.send();
      tell({ kind: 'designer', pick: pick });
      toast(said);
    }
    // Open WebUI shows favicon.png wherever this frame shows its logo, so one rule changes them all, also those
    // that are drawn later. The page around keeps it for the next frame. An empty one is the logo as it was
    function brandLogo(src) {
      if (typeof src !== 'string' || !/^(data:image\/png;base64,[A-Za-z0-9+/]+=*)?$/.test(src)) return false;
      var style = document.getElementById('tdp-logo'), was = window.__tdpChat.logo;
      if (!style) { style = document.createElement('style'); style.id = 'tdp-logo'; document.head.append(style); }
      style.textContent = src && 'img[src="' + was + '"]{content:url("' + src + '")}[data-face]{background-image:url("' + src + '")!important}';
      return !!src;
    }
    // The footers that a license can give Open WebUI, below its message box and its sign-in form. Its links look like
    // links and lead nowhere, as all those out of here. The places are empty elements with a data-footer
    var footers = {};
    function drawBrand() {
      drawName();
      document.querySelectorAll('[data-footer]').forEach(function (box) {
        var it = footers[box.dataset.footer];
        box.style.display = it ? '' : 'none';
        fill(box, it && html`<p>${it.link ? html`<span class="underline">${it.text}</span>` : it.text}</p>`);
      });
    }
    function brandFooters(given) {
      if (typeof given !== 'string') return 0;
      var all = {};
      try { all = JSON.parse(given) || {}; } catch (e) {}
      footers = {};
      ['login', 'input'].forEach(function (name) {
        var it = all[name];
        if (it && typeof it.text === 'string' && it.text.trim()) footers[name] = { text: it.text.trim().slice(0, 500), link: !!it.link };
      });
      drawBrand();
      return Object.keys(footers).length;
    }
    // The name that a license can give it, in the places with a data-brand-name
    var OWN = 'Open WebUI', called = '';
    function drawName() { document.querySelectorAll('[data-brand-name]').forEach(function (it) { it.textContent = called || OWN; }); }
    function brandName(given) {
      if (typeof given !== 'string') return false;
      called = given.trim().slice(0, 100);
      drawName();
      return !!called;
    }
    // All of a brand. What isn't given stays as it is. Returns what is on now, in words
    function brand(src, given, name, kept) {
      var titled = brandName(name), logo = brandLogo(src), count = brandFooters(given);
      if (!kept && (typeof src === 'string' || typeof given === 'string' || typeof name === 'string')) tell({ kind: 'brand', src: src, footers: given, name: name });
      return [titled && 'name', logo && 'logo', count && (count > 1 ? 'footers' : 'footer')].filter(Boolean);
    }
    window.addEventListener('message', function (e) {
      if (e.source === parent && e.data && e.data.__tdpPreview === true && e.data.kind === 'brand') brand(e.data.src, e.data.footers, e.data.name, true);
    });
    function go(href, logo, given, title) {
      var kind = href.split('/')[1], id = href.split('/').slice(2).join('/'), params = {}, name = CONTENTS.themes[id];
      if (PLACES[kind]) { params[PLACES[kind][1]] = id; open(PLACES[kind][0], params, id); }
      else if (kind === 'chats') T.chat(id);
      else if (kind === 'teams') T.chat('team:' + id);
      else if (kind === 'workspace') open('workspace', { kind: id });
      else if (kind === 'palette') { var n = id.split('-').map(Number), on = ['Palette'].concat(brand(logo, given, title)), last = on.length > 1 ? ' and ' + on.pop() : ''; wear({ h: n[0], c: n[1], l: n[2], whole: true }, on.join(', ') + last + ' put on: hue ' + n[0] + ', chroma ' + n[1] + ', lightness ' + n[2]); }
      else if (kind === 'themes' && name) {
        var put = function () { wear({ theme: id + '.json' }, name + ' put on'); };
        if (D.atStake()) confirm('Put ' + name + ' on?', 'It takes the place of the design you have now.', put, null, 'Put it on');
        else put();
      }
    }
    // Nothing else can be clicked. An address from outside would load into this frame, in place of the mock, and be the
    // website itself or a page that refuses to be shown in a frame. So such a link is text like the words around it
    var LEADS = Object.keys(PLACES).concat('chats', 'teams', 'workspace', 'palette', 'themes', 'folders', 'library').map(function (kind) { return '[href^="/' + kind + '/"]'; }).join(', ');
    var OUT = 'a[href]:not(' + LEADS + ', [href="#"], [download])', rule = document.createElement('style');
    rule.textContent = OUT + ' { pointer-events: none !important; color: inherit !important; text-decoration: none !important; }';
    document.head.append(rule);
    // The keyboard and scripts can still press one
    ['click', 'auxclick'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        var link = e.target.closest && e.target.closest('a[href]');
        if (link && (link.matches(OUT) || (type === 'auxclick' && !link.download))) e.preventDefault();
      }, true);
    });
    // A file or a link let go where nothing takes it would open in the frame too
    ['dragover', 'drop'].forEach(function (type) {
      window.addEventListener(type, function (e) {
        var has = e.dataTransfer ? [].slice.call(e.dataTransfer.types) : [], field = e.target.closest && e.target.closest('input, textarea, [contenteditable="true"]');
        if (e.defaultPrevented || !(has.includes('Files') || (has.includes('text/uri-list') && !field))) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'none';
      });
    });
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('.owui a[href^="/"]');
      if (!link || e.defaultPrevented) return;
      e.preventDefault();
      go(link.getAttribute('href'));
    });

    // T.pref('Chat/Widescreen Mode', true) is what that row of Settings > Preferences says: true, false or the
    // name that is picked. The last one is what it starts with there, for as long as nobody changed it.
    // What an admin set for everyone (Settings > Interface) comes before that. T.pref('General/...', x, 'a:General')
    // asks another page. The window says 'tdp:pref' after a change, with { page, key, value } as its detail
    function pref(key, start, page) {
      var values = (stores.search || {}).values || {}, own = values[page || 'p:Preferences'] || {}, all = page ? {} : values.defaults || {};
      return key in own ? own[key] : key in all ? all[key] : start;
    }

    // T.latest('launcher/...py') is a promise of that file as it is on GitHub now. The page around has it
    // T.latest('docs/icon.png', 'bytes') is the same for a file that isn't text, and T.latest('', 'repo') the list of all
    // files that the repository has, each with its size
    var waiting = {};
    function latest(source, kind) {
      var what = kind || 'code', key = what + ':' + source;
      waiting[key] = waiting[key] || new Promise(function (done, failed) {
        window.addEventListener('message', function heard(e) {
          if (e.source !== parent || !e.data || e.data.__tdpPreview !== true || e.data.kind !== what || (what !== 'repo' && e.data.source !== source)) return;
          window.removeEventListener('message', heard);
          if (e.data.failed) { delete waiting[key]; failed(new Error('no answer from GitHub')); } else done(what === 'code' ? e.data.text : what === 'repo' ? e.data.files : new Uint8Array(e.data.bytes));
        });
        tell({ kind: what, source: source });
      });
      return waiting[key];
    }

    var T = {
      esc: esc, pref: pref, latest: latest, contents: CONTENTS, go: go, drawBrand: drawBrand, brandName: function () { return called || OWN; }, html: html, raw: function (t) { return new Raw(t); }, icon: icon, fill: fill, el: el, on: on,
      store: store, stored: stored, save: save,
      page: function (name, def) { pages[name] = def; },
      open: open, close: function (tab) { close(tab || active); }, title: function (text, tab) { title(tab || active, text); save(); },
      redraw: function (tab, params) { tab = tab || active; draw(tab, params || tab.params); save(); },
      active: function () { return active; },
      chat: function (key) { select(null); if (key) window.__tdpOpenChat(key); },
      split: toggleSplit,
      menu: menu, popup: popup, closeMenu: function () { M.close(); },
      modal: modal, closeModal: function () { D.closeModal(); },
      confirm: confirm, toast: toast, avatar: avatar, who: who, toggle: toggle, flip: flip, settings: D.settings,
      me: 'You',
      // What else has an access list than the things of the workspace: { folders: { find, title } }. workspace.js
      // has the dialog, T.openAccess('folders', id), and reads from here how that one is different
      sharing: {},
      // The models that are connected, and T.models(): all that can be picked now, with those of the workspace.
      // Settings > Models and the workspace switch them off and hide them
      baseModels: BASE_MODELS,
      models: models,
      // How much of a usual day's work gets done on this one
      workload: function (date) {
        var month = date.getMonth(), day = date.getDate(), off = (month === 11 && day >= 24 && day <= 26) || (month === 0 && day === 1);
        return off ? 0.03 : date.getDay() % 6 === 0 ? 0.13 : date.getDay() === 5 ? 0.8 : 1;
      },
      // Everyone who has an account here. mock-contents.js has the same names
      people: Object.keys(FACES),
      faces: FACES,
      // What a link such as /notes/start does
      follow: function (href) { go(href); },
      // For a page in a frame of its own: only links to a place in it work, and downloads. The browser takes even #here
      // for a place on the website, which would load into the frame
      stay: '<' + 'script>["click","auxclick"].forEach(function(t){addEventListener(t,function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.hasAttribute("download"))return;e.preventDefault();var h=a.getAttribute("href"),to=h[0]==="#"&&document.getElementById(decodeURIComponent(h.slice(1)));if(to)to.scrollIntoView()},true)})</' + 'script>',
      // 'now', '3h', '2d': what Open WebUI writes beside a row, for days before today
      ago: function (days) { return days < 7 ? days + 'd' : Math.floor(days / 7) + 'w'; }
    };
    window.__tdpPages = T;

    PARTS.forEach(function (part) {
      try { part.run(T); } catch (e) { console.error('The mock\'s ' + part.name + ' failed to start:', e); }
    });

    // Whatever has a data-page opens it: the sidebar, its rail and the user menu
    document.addEventListener('click', function (e) {
      var hit = e.target.closest && e.target.closest('[data-page]');
      if (!hit || e.target.closest('.add, .sec-chev')) return;
      open(hit.dataset.page, hit.dataset.params ? JSON.parse(hit.dataset.params) : undefined, hit.dataset.own);
      document.body.classList.remove('sidebar-open');
    });
    window.addEventListener('tdp:features', function () {
      tabs.forEach(function (tab) { if (tab.barred === T.allowed(tab.name, tab.params)) draw(tab, tab.params); });
    });
    // Each chat opens in the first tab
    var openChat = window.__tdpOpenChat;
    window.__tdpOpenChat = function (key) { if (active) select(null); openChat(key); };
    document.addEventListener('click', function (e) {
      if (active && e.target.closest && e.target.closest('[data-chat]') && !e.target.closest('.chat-actions, .ch-settings, input')) select(null);
    }, true);

    window.__tdpState.add('pages', function () {
      return { stores: stores, share: share, split: split, active: active && active.id, tabs: tabs.map(function (t) { return { name: t.name, own: t.own, params: t.params }; }) };
    });
    (was.tabs || []).forEach(function (t) { open(t.name, t.params, t.own); });
    if (was.tabs && was.tabs.length) select(find(was.active) || null);
    if (was.split && tabs.length) toggleSplit(true);
  }

  return {
    css,
    add(part) {
      Object.assign(icons, part.icons);
      parts.push(part);
    },
    // From contents.js: what people find in the library, the workspace, the channels and the folders
    contents: { pictures: {}, notes: [], canvases: [], artifacts: [], workspace: {}, functions: [], channels: [], folders: [], tasks: [], teams: [], chats: [], comments: [], machines: [], shared: [], themes: {} },
    style: () => [...css, ...inOrder().map((part) => part.css).filter(Boolean)].join('\n').replace(/<\//g, '<\\/'),
    script() { return `(${start})(${JSON.stringify(icons)}, [${inOrder().map((part) => `{ name: ${JSON.stringify(part.name)}, ${part.run} }`).join(',\n')}], ${JSON.stringify(this.contents).replace(/</g, '\\u003c')});`.replace(/<\/(script)/gi, '<\\/$1'); },
  };
})();
