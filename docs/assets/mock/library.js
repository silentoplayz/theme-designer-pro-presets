// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The Library: the list of notes (library/Library.svelte, notes/Notes.svelte,
 * notes/Notes/NoteItem.svelte) and the note editor (notes/NoteEditor.svelte,
 * common/RichTextInput.svelte with its FormattingButtons.svelte).
 *
 * A note keeps its text as the editor's markup. toHtml and toMd go between that
 * and Markdown, for typing it, pasting, importing, searching and the Markdown view.
 *
 * window.__tdpNewNote() starts a note in a tab of its own, for the New tab menu.
 */
(() => {
  const svg = (paths, width = 1.5) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const path = (d, width) => svg(`<path d="${d}"></path>`, width);
  const HEAD = 'M2.243 4.493v7.5m0 0v7.502m0-7.501h10.5m0-7.5v7.5m0 0v7.501';

  window.TDPMock.add({
    name: 'library',
    icons: {
      'n-sliders': path('M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75').replace('fill="none"', 'fill="currentColor"'),
      'n-dots': path('M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z', 2),
      'n-eye': path('M12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14ZM21 12C19.1114 14.991 15.7183 18 12 18C8.2817 18 4.88856 14.991 3 12C5.29855 9.15825 7.99163 6 12 6C16.0084 6 18.7015 9.15825 21 12Z'),
      'n-lock': path('M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8'),
      'n-user': path('M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM4.271 18.346C4.271 18.346 6.50002 15.5 12 15.5C17.5 15.5 19.729 18.346 19.729 18.346M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z'),
      'n-tag': svg('<path d="M4 12 L8 7 H21 V17 H8 L4 12 Z"></path><circle cx="10" cy="12" r="0.75" fill="currentColor"></circle>'),
      'n-list': path('M8 6H20M4 6.01L4.01 5.99889M4 12.01L4.01 11.9989M4 18.01L4.01 17.9989M8 12H20M8 18H20'),
      'n-grid': svg('<rect x="3" y="3" width="6" height="6" rx="1"></rect><rect x="15" y="3" width="6" height="6" rx="1"></rect><rect x="3" y="15" width="6" height="6" rx="1"></rect><rect x="15" y="15" width="6" height="6" rx="1"></rect>'),
      'n-upload': path('M6 20H18M12 16V4M12 4L15.5 7.5M12 4L8.5 7.5'),
      'n-page': path('M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75ZM8.5 13H15.5M8.5 17H12M13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25', 1.2),
      'n-pin': path('M9.5 14.5L3 21M5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.4974 13.1944L21.0065 8.5211L15.1568 2.67141L10.4834 8.18034L6.69713 7.78823L5.00007 9.48528Z', 2),
      'n-unpin': path('M9.5 14.5L3 21M7.67602 7.8896L6.69713 7.78823L5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.7879 16M11.4847 7L15.1568 2.67141L21.0065 8.5211L16.6991 12.175M3 3L21 21', 2),
      'n-rename': path('M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942'),
      'n-share': path('M20 13V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V13M12 15V3M12 3L8.5 6.5M12 3L15.5 6.5', 2),
      'n-link': path('M14 11.9976C14 9.5059 11.683 7 8.85714 7C8.52241 7 7.41904 7.00001 7.14286 7.00001C4.30254 7.00001 2 9.23752 2 11.9976C2 14.376 3.70973 16.3664 6 16.8714C6.36756 16.9525 6.75006 16.9952 7.14286 16.9952M10 11.9976C10 14.4893 12.317 16.9952 15.1429 16.9952C15.4776 16.9952 16.581 16.9952 16.8571 16.9952C19.6975 16.9952 22 14.7577 22 11.9976C22 9.6192 20.2903 7.62884 18 7.12383C17.6324 7.04278 17.2499 6.99999 16.8571 6.99999'),
      'n-send': '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z" clip-rule="evenodd"/></svg>',
      'n-copy': path('M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75'),
      'n-hash': path('M10 3L6 21M20.5 16H2.5M22 7H4M18 3L14 21', 2),
      'n-delete': path('M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0'),
      'n-undo': path('M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3'),
      'n-redo': path('m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3'),
      'n-sparkles': path('M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z'),
      'n-spark': path('M13.084 17.204 12 21l-1.084-3.796a6 6 0 0 0-4.12-4.12L3 12l3.796-1.084a6 6 0 0 0 4.12-4.12L12 3l1.084 3.796a6 6 0 0 0 4.12 4.12L21 12l-3.796 1.084a6 6 0 0 0-4.12 4.12Z', 2),
      'n-h1': path(HEAD + 'm4.501-8.627 2.25-1.5v10.126m0 0h-2.25m2.25 0h2.25'),
      'n-h2': path(HEAD + 'M21.75 19.5H16.5v-1.609a2.25 2.25 0 0 1 1.244-2.012l2.89-1.445c.651-.326 1.116-.955 1.116-1.683 0-.498-.04-.987-.118-1.463-.135-.825-.835-1.422-1.668-1.489a15.202 15.202 0 0 0-3.464.12'),
      'n-h3': path(HEAD + 'M20.905 14.626a4.52 4.52 0 0 1 .738 3.603c-.154.695-.794 1.143-1.504 1.208a15.194 15.194 0 0 1-3.639-.104m4.405-4.707a4.52 4.52 0 0 0 .738-3.603c-.154-.696-.794-1.144-1.504-1.209a15.19 15.19 0 0 0-3.639.104m4.405 4.708H18'),
      'n-lift': path('M16.75 12H6.75M6.75 12L9.5 14.75M6.75 12L9.5 9.25M2 15V9C2 6.79086 3.79086 5 6 5H18C20.2091 5 22 6.79086 22 9V15C22 17.2091 20.2091 19 18 19H6C3.79086 19 2 17.2091 2 15Z'),
      'n-sink': path('M6.75 12H16.75M16.75 12L14 14.75M16.75 12L14 9.25M2 15V9C2 6.79086 3.79086 5 6 5H18C20.2091 5 22 6.79086 22 9V15C22 17.2091 20.2091 19 18 19H6C3.79086 19 2 17.2091 2 15Z'),
      'n-bullets': path('M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z'),
      'n-numbers': path('M8.242 5.992h12m-12 6.003H20.24m-12 5.999h12M4.117 7.495v-3.75H2.99m1.125 3.75H2.99m1.125 0H5.24m-1.92 2.577a1.125 1.125 0 1 1 1.591 1.59l-1.83 1.83h2.16M2.99 15.745h1.125a1.125 1.125 0 0 1 0 2.25H3.74m0-.002h.375a1.125 1.125 0 0 1 0 2.25H2.99'),
      'n-tasks': path('M3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4ZM7 12.5L10 15.5L17 8.5'),
      'n-bold': path('M6.75 3.744h-.753v8.25h7.125a4.125 4.125 0 0 0 0-8.25H6.75Zm0 0v.38m0 16.122h6.747a4.5 4.5 0 0 0 0-9.001h-7.5v9h.753Zm0 0v-.37m0-15.751h6a3.75 3.75 0 1 1 0 7.5h-6m0-7.5v7.5m0 0v8.25m0-8.25h6.375a4.125 4.125 0 0 1 0 8.25H6.75m.747-15.38h4.875a3.375 3.375 0 0 1 0 6.75H7.497v-6.75Zm0 7.5h5.25a3.75 3.75 0 0 1 0 7.5h-5.25v-7.5Z'),
      'n-italic': path('M5.248 20.246H9.05m0 0h3.696m-3.696 0 5.893-16.502m0 0h-3.697m3.697 0h3.803'),
      'n-underline': path('M17.995 3.744v7.5a6 6 0 1 1-12 0v-7.5m-2.25 16.502h16.5'),
      'n-strike': path('M12 12a8.912 8.912 0 0 1-.318-.079c-1.585-.424-2.904-1.247-3.76-2.236-.873-1.009-1.265-2.19-.968-3.301.59-2.2 3.663-3.29 6.863-2.432A8.186 8.186 0 0 1 16.5 5.21M6.42 17.81c.857.99 2.176 1.812 3.761 2.237 3.2.858 6.274-.23 6.863-2.431.233-.868.044-1.779-.465-2.617M3.75 12h16.5'),
      'n-code': path('M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5'),
      'n-smile': path('M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z'),
      'n-move': path('M8 12H16M16 12L12.5 8.5M16 12L12.5 15.5M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z'),
      'n-folder': path('M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z'),
      'n-download': path('M6 20L18 20M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5'),
      'n-history': path('M12 6L12 12L18 12M21.8883 10.5C21.1645 5.68874 17.013 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C16.1006 22 19.6248 19.5318 21.1679 16M17 16H21.4C21.7314 16 22 16.2686 22 16.6V21'),
      'n-files': path('M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z'),
      'n-graph': svg('<circle cx="6" cy="17" r="2.5"></circle><circle cx="17" cy="6" r="2.5"></circle><circle cx="17.5" cy="18" r="2"></circle><path d="M7.8 15.2 15.2 7.8M8.5 17.2l7 .6M17.1 8.5l.3 7.5"></path>'),
      'n-tray': path('M4 16v4h16v-4M12 3v12m-4-8 4-4 4 4'),
      'n-insert': path('M19 19L6 6M6 6L6 18.48M6 6L18.48 6'),
      'n-copied': path('M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20ZM15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9'),
      'n-canvas': svg('<path d="M21 9.6V20.4C21 20.7314 20.7314 21 20.4 21H9.6C9.26863 21 9 20.7314 9 20.4V9.6C9 9.26863 9.26863 9 9.6 9H20.4C20.7314 9 21 9.26863 21 9.6Z"></path><path d="M15 3.6V14.4C15 14.7314 14.7314 15 14.4 15H3.6C3.26863 15 3 14.7314 3 14.4V3.6C3 3.26863 3.26863 3 3.6 3H14.4C14.7314 3 15 3.26863 15 3.6Z"></path>'),
      'n-cube': path('m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9'),
    },
    // The editor brings the first rule itself, NoteItem.svelte and FolderTags.svelte the next ones
    css: `
:where(.owui) .ProseMirror { position: relative; word-wrap: break-word; white-space: break-spaces; font-variant-ligatures: none; }
@media (hover: hover) {
  .date-slot:not(.open) .note-menu, .tag-add { opacity: 0; }
  .date-slot:not(.open) .note-menu { pointer-events: none; }
  [data-note-item]:is(:hover, :focus-within) .date-slot .note-menu { opacity: 1; pointer-events: auto; }
  [data-note-item]:is(:hover, :focus-within) .tag-add, .tag-add[aria-expanded="true"], [aria-expanded="true"] > .tag-add { opacity: 1; }
  .date-slot.open .row-date, [data-note-item]:is(:hover, :focus-within) .date-slot .row-date { opacity: 0; }
}
@media (hover: none) { .date-slot .row-date { opacity: 0; } }
@layer components {
  .note-bar[hidden], .note-find[hidden] { display: none; }
  .note-bar { position: absolute; z-index: 50; }
  .note-panel { position: relative; flex-shrink: 0; max-width: calc(100% - 15rem); }
  .note-panel[hidden] { display: none; }
  .note-divider { position: absolute; inset: 0 -3px 0 auto; width: 6px; z-index: 20; cursor: col-resize; touch-action: none; }
  .note-divider::after { content: ''; position: absolute; inset: 0 2.5px; background: color-mix(in oklab, var(--color-base-1000) 4%, transparent); }
  .note-divider:is(:hover, :focus-visible)::after { background: var(--color-base-400); }
  .dark .note-divider:not(:hover, :focus-visible)::after { background: color-mix(in oklab, var(--color-base-0) 5%, transparent); }
  .page-row [role="treeitem"] { touch-action: none; }
  .page-ghost { position: fixed; z-index: 100; margin: 0 !important; pointer-events: none; opacity: 0.8; }
  .page-row[data-drop-position="inside"] { background-color: color-mix(in srgb, currentColor 8%, transparent); }
  .page-row[data-drop-position="before"]::before, .page-row[data-drop-position="after"]::after { content: ''; position: absolute; inset-inline: 4px; height: 1px; border-radius: 1px; background: color-mix(in srgb, currentColor 20%, transparent); pointer-events: none; }
  .page-row[data-drop-position="before"]::before { top: -1px; }
  .page-row[data-drop-position="after"]::after { bottom: -1px; }
  .note-graph { --graph-line: color-mix(in oklab, var(--color-base-500) 35%, transparent); --graph-tag: var(--color-base-400); --graph-text: var(--color-base-500); }
}`,
    run(T) {
      const { html, raw, icon } = T;
      const HOUR = 36e5, DAY = 24 * HOUR;
      const SECTIONS = { notes: 'Notes', canvases: 'Canvas', artifacts: 'Artifacts' };
      const sectionsNow = () => Object.keys(SECTIONS).filter((id) => T.has(SECTIONS[id]));
      const EMPTY = {
        canvases: ['No canvases yet', 'Draw boxes, arrows and sketches with your team and your models, on one shared whiteboard.'],
        artifacts: ['No artifacts yet', 'Ask a model to build something you want to keep, such as a tracker, a dashboard or a game.'],
      };
      const SHOW = { all: 'All', created: 'Created by you', shared: 'Shared with you' };
      const PEOPLE = T.people, FILTERS = () => ({ show: 'all', readOnly: false, owners: [], tags: [], inFolder: '' });
      const TAGS = { color: 'bg-teal-500', design: 'bg-violet-500', release: 'bg-amber-500', writing: 'bg-blue-500' };
      // Any other tag gets the color that Open WebUI works out of its name (utils/tags.ts)
      const DOTS = ['bg-gray-400 dark:bg-gray-500', 'bg-blue-500', 'bg-violet-500', 'bg-pink-500', 'bg-red-500', 'bg-amber-500', 'bg-green-500', 'bg-teal-500'];
      T.contents.notes.forEach((note) => (note.tags || []).forEach((tag) => { TAGS[tag] = TAGS[tag] || DOTS[[...new TextEncoder().encode(tag)].reduce((a, b) => a + b, 0) % 8]; }));
      const NO_TAG = 'border border-dashed border-base-400 dark:border-base-500';

      const state = T.store('library', {
        section: 'notes', query: '', show: 'all', readOnly: false, owners: [], tags: [],
        grid: false, sort: 'updated', down: true, format: true, next: 1, notes: [...samples(), ...T.contents.notes.map(({ md, ...note }) => ({ ...aged(note), body: toHtml(md) }))],
        canvases: T.contents.canvases.map(aged), artifacts: T.contents.artifacts.map(aged),
        others: { canvases: FILTERS(), artifacts: FILTERS() },
        panel: { open: false, view: 'pages', width: 280, folded: [] }, pictures: {}, propsFolded: false,
      });
      // Pictures that were put into a note stand beside those of the contents
      Object.assign(T.contents.pictures, state.pictures);
      // Each of the three lists has filters of its own. Those of the notes are the state's
      const filters = () => state.others[state.section] || state;
      // What contents.js counts in minutes, as moments
      function aged({ age, made, ...it }) { return { ...it, at: Date.now() - age * 6e4, made: Date.now() - made * 6e4 }; }
      const tabs = {};
      const noteOf = (id) => state.notes.find((note) => note.id === id);

      // ── Markdown and the editor's markup ──

      function inline(text) {
        return T.esc(text)
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*([^\s*][^*]*)\*/g, '<em>$1</em>')
          .replace(/~~(.+?)~~/g, '<s>$1</s>')
          .replace(/\[([^\]]+)\]\(((?:https?:|\/)[^)\s]*)\)/g, '<a href="$2">$1</a>');
      }
      function check(on) { return `<label contenteditable="false"><input type="checkbox" aria-label="Task item checkbox"${on ? ' checked' : ''}><span></span></label>`; }
      function toHtml(md) { return blocksOf(md.replace(/\r/g, '').split('\n')); }
      function blocksOf(lines) {
        const ITEM = /^(\s*)([-*+]|\d+\.)\s+(?:\[([ xX])\]\s+)?(.*)$/, QUOTE = /^>\s?/, FENCE = /^```/, ROW = /^\|/, PICTURE = /^!\[([^\]]*)\]\(\/pictures\/([\w-]+)\)$/, HEADING = /^(#{1,6})\s+(.*)$/;
        const kind = (m) => (m[3] ? 'task' : /\d/.test(m[2]) ? 'ol' : 'ul');
        let out = '', i = 0;
        const take = (test) => { const from = i; while (i < lines.length && test(lines[i])) i++; return lines.slice(from, i); };
        while (i < lines.length) {
          const line = lines[i], head = line.match(HEADING), item = line.match(ITEM);
          if (!line.trim()) i++;
          else if (FENCE.test(line)) {
            i++;
            const language = line.slice(3).trim().toLowerCase();
            out += `<pre class="hljs"><code${/^[\w+#-]+$/.test(language) ? ` class="language-${language}"` : ''}>${T.esc(take((l) => !FENCE.test(l)).join('\n'))}</code></pre>`;
            i++;
          } else if (head) {
            const tag = 'h' + Math.min(3, head[1].length);
            out += `<${tag}>${inline(head[2])}</${tag}>`;
            i++;
          } else if (ROW.test(line)) {
            const rows = take((l) => ROW.test(l)).map((l) => l.split('|').slice(1, -1)).filter((cells, at) => at !== 1);
            out += `<div class="tableWrapper"><table><tbody>${rows.map((cells, at) => `<tr>${cells.map((cell) => `<${at ? 'td' : 'th'} colspan="1" rowspan="1"><p>${inline(cell.trim()) || '<br>'}</p></${at ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
          } else if (PICTURE.test(line) && T.contents.pictures[line.match(PICTURE)[2]]) {
            const [, alt, name] = line.match(PICTURE);
            out += `<img src="${T.contents.pictures[name]}" alt="${T.esc(alt)}" data-shown="${name}" contenteditable="false" class="rounded-md max-h-72 w-fit object-contain">`;
            i++;
          } else if (QUOTE.test(line)) out += `<blockquote>${blocksOf(take((l) => QUOTE.test(l)).map((l) => l.replace(QUOTE, '')))}</blockquote>`;
          else if (item) {
            const type = kind(item), deep = item[1].length;
            let rows = '';
            for (let m; i < lines.length && (m = lines[i].match(ITEM)) && m[1].length === deep && kind(m) === type;) {
              i++;
              const inner = `<p>${inline(m[4]) || '<br>'}</p>` + blocksOf(take((l) => l.trim() && l.search(/\S/) > deep));
              rows += type === 'task' ? `<li data-checked="${m[3] !== ' '}">${check(m[3] !== ' ')}<div>${inner}</div></li>` : `<li>${inner}</li>`;
            }
            out += type === 'task' ? `<ul data-type="taskList">${rows}</ul>` : `<${type}>${rows}</${type}>`;
          } else out += `<p>${take((l) => l.trim() && ![HEADING, ITEM, QUOTE, FENCE, ROW].some((r) => r.test(l))).map(inline).join('<br>')}</p>`;
        }
        return out;
      }

      const MARKS = { STRONG: '**', B: '**', EM: '*', I: '*', S: '~~', CODE: '`' };
      function lineOf(node) {
        return [...node.childNodes].map((n) => {
          if (n.nodeType === 3) return n.nodeValue;
          if (n.localName === 'br') return n.nextSibling ? '\n' : '';
          const text = lineOf(n), mark = text && MARKS[n.nodeName] || '';
          return n.localName === 'a' ? `[${text}](${n.getAttribute('href')})` : mark + text + mark;
        }).join('');
      }
      function toMd(root) {
        return [...root.children].map((el) => {
          const name = el.localName;
          if (/^h\d$/.test(name)) return '#'.repeat(+name[1]) + ' ' + lineOf(el);
          if (name === 'pre') return '```' + ((el.innerHTML.match(/^<code class="language-([^" ]+)/) || [])[1] || '') + '\n' + el.textContent.replace(/\n$/, '') + '\n```';
          if (name === 'hr') return '---';
          if (name === 'img') return `![${el.alt}](/pictures/${el.dataset.shown})`;
          if (name === 'div' && el.querySelector('table')) {
            const rows = [...el.querySelectorAll('tr')].map((tr) => `| ${[...tr.children].map((cell) => [...cell.children].map(lineOf).join(' ').replace(/\n/g, ' ')).join(' | ')} |`);
            return [rows[0], rows[0].replace(/[^|]+/g, '---'), ...rows.slice(1)].join('\n');
          }
          if (name === 'blockquote') return toMd(el).replace(/^/gm, '> ');
          if (name !== 'ul' && name !== 'ol') return lineOf(el);
          return [...el.children].map((li, i) => {
            const task = el.dataset.type === 'taskList';
            const sign = task ? `- [${li.dataset.checked === 'true' ? 'x' : ' '}] ` : name === 'ol' ? `${i + 1}. ` : '- ';
            return sign + toMd(task ? li.lastElementChild : li).replace(/\n\n(?=\s*([-*+]|\d+\.)\s)/g, '\n').replace(/\n(?=.)/g, '\n' + ' '.repeat(name === 'ol' ? 3 : 2));
          }).join('\n');
        }).join('\n\n');
      }
      function parse(body) { const box = document.createElement('div'); box.innerHTML = body; return box; }
      const mdOf = (note) => toMd(parse(note.body));
      // The first page is the note itself. Those under it are in note.pages, as { id, title, parent, body }
      const pagesOf = (note) => [{ id: 'main', title: note.first || note.title || 'Untitled', body: note.body, parent: '' }, ...(note.pages || [])];
      const pageNow = (note) => (note.pages || []).find((page) => page.id === note.page);
      // notes/utils.ts, tabRows: each page with how deep it is and what leads to it
      function treeOf(note, folded = []) {
        const pages = pagesOf(note), rows = [];
        (function walk(parent, depth, path) {
          const list = pages.filter((page) => (page.parent || '') === parent);
          list.forEach((page, i) => {
            const kids = pages.some((other) => other.parent === page.id), way = path + page.title;
            rows.push({ page, depth, path: way, kids, position: i + 1, siblings: list.length });
            if (kids && !folded.includes(page.id)) walk(page.id, depth + 1, way + ' / ');
          });
        })('', 0, '');
        return rows;
      }
      const wholeMd = (note) => (note.pages && note.pages.length ? treeOf(note).map(({ page, path }) => `## ${path}\n\n${toMd(parse(page.body))}`).join('\n\n') : mdOf(note));

      // ── Notes, whoever changes them ──

      const pad = (n) => String(n).padStart(2, '0');
      function newNote(title, body) {
        const day = new Date(), at = Date.now();
        const note = { id: 'note-' + state.next++, by: 'You', made: at, at, tags: [], title: title || `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`, body: body || '<p><br></p>' };
        state.notes.unshift(note);
        return note;
      }
      function open(id) { T.open('library', { note: id }, id); }
      // A canvas has boxes and an artifact a page. Both have pages of their own, in boards.js
      const kindOf = (it) => (it.nodes ? 'canvas' : it.html ? 'artifact' : 'library');
      const shelfOf = (it) => ({ canvas: 'canvases', artifact: 'artifacts', library: 'notes' }[kindOf(it)]);
      function newCanvas() {
        const at = Date.now(), it = { id: 'canvas-' + state.next++, title: 'Untitled canvas', by: 'You', made: at, at, nodes: [], edges: [] };
        state.canvases.unshift(it);
        openItem(it);
      }
      const openItem = (it) => (kindOf(it) === 'library' ? open(it.id) : T.open(kindOf(it), { id: it.id }, it.id));
      // ── Folders: places.js has them ──

      const foldersNow = () => (T.has('Folders') && T.stored('places:folders').list) || [];
      const folderOf = (it) => foldersNow().find((f) => f.id === it.folder);
      const KIND = { library: 'Note', canvas: 'Canvas', artifact: 'Artifact' };
      function move(it, folder) {
        if (!it || (it.folder || '') === (folder || '')) return;
        it.folder = folder || undefined;
        T.save();
        T.toast(`${KIND[kindOf(it)]} moved successfully`);
        // A folder's own list that is in view
        document.querySelectorAll('.folder-view [data-library-item]').forEach((li) => { if (li.dataset.id === it.id) li.remove(); });
        window.dispatchEvent(new CustomEvent('tdp:library', { detail: { id: it.id, folder: folder || '' } }));
      }
      // common/MoveToFolder.svelte
      function moveTo(it) {
        const list = foldersNow().filter((f) => (f.by || 'You') === 'You' || f.id === it.folder);
        if (it.by !== 'You' || (!list.length && !it.folder)) return [];
        return [{ label: 'Move', icon: 'n-move', sub: [
          ...(it.folder ? [{ label: 'No folder', run: () => move(it, '') }] : []),
          ...list.map((f) => ({ label: f.name, icon: 'n-folder', off: f.id === it.folder, on: f.id === it.folder || undefined, run: () => move(it, f.id) })),
        ] }];
      }
      // notes/utils.ts: a note can go into a folder, into a message and to the tabs
      function carry(e, note) {
        e.dataTransfer.setData('application/x-open-webui-page', JSON.stringify({ type: 'page', href: '/notes/' + note.id, label: note.title }));
        e.dataTransfer.setData('application/x-open-webui-drag', '');
        e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'note', id: note.id }));
        e.dataTransfer.effectAllowed = 'copyMove';
      }
      T.on(document.body, 'dragstart', '[data-library-item], [data-library-card]', (row, e) => {
        const note = noteOf(row.dataset.id);
        if (note && !row.querySelector('[data-rename-input]')) carry(e, note);
      });
      function download(name, text, type = 'text/plain') {
        const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type })), download: name });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1e4);
      }

      // A note's text as it looks in the editor, whose classes style it
      const pdf = (name, md, body) => T.exports.note(name, T.exports.links(md), `<div class="input-prose-sm" style="max-width: none"><div class="tiptap" style="max-width: none"><h1>${T.esc(name)}</h1>${body}</div></div>`, document.querySelector('.owui'));

      T.sharing.library = { find: (id) => itemOf(id) };
      const itemOf = (id) => [...state.notes, ...state.canvases, ...state.artifacts].find((it) => it.id === id);
      function startNote() {
        const note = newNote();
        open(note.id);
        const text = tabs[note.id].view.querySelector('.tiptap');
        text.focus();
      }
      window.__tdpNewNote = startNote;

      const pins = document.querySelector('[data-section-id="pinned"] .side-section-body');
      const pinned = (id) => pins && pins.querySelector(`[data-own="${id}"]`);
      function pin(note) {
        const row = pinned(note.id);
        if (row) row.remove();
        else pins.prepend(T.el(html`<div class="side-item" role="button" data-page="${kindOf(note)}" data-own="${note.id}" data-params="${JSON.stringify({ [kindOf(note) === 'library' ? 'note' : 'id']: note.id })}">${icon({ library: 'notes', canvas: 'n-canvas', artifact: 'n-cube' }[kindOf(note)])} <span class="label">${note.title}</span><button type="button" class="unpin" aria-label="Unpin" data-tip="Unpin" data-unpin-own>${icon('p-close', 'size-3.5')}</button></div>`));
        window.dispatchEvent(new Event('tdp:side'));
      }
      // Before the sidebar opens the row
      if (pins) pins.addEventListener('click', (e) => { const hit = e.target.closest('[data-unpin-own]'); if (hit) { e.stopPropagation(); pin(itemOf(hit.parentElement.dataset.own)); T.save(); } }, true);
      function rename(note, title) {
        note.title = title;
        note.at = Date.now();
        if (tabs[note.id]) T.title(title || 'Untitled', tabs[note.id]);
        const row = pinned(note.id);
        if (row) row.querySelector('.label').textContent = title;
        T.save();
      }
      function askDelete(note, after, now) {
        const gone = () => {
          state[shelfOf(note)] = state[shelfOf(note)].filter((other) => other !== note);
          if (pinned(note.id)) pin(note);
          after();
          if (tabs[note.id]) T.close(tabs[note.id]);
          T.save();
        };
        if (now) gone(); else T.confirm(`Delete ${KIND[kindOf(note)].toLowerCase()}?`, `This will delete ${note.title}.`, gone);
      }
      // NoteMenu.svelte, for a row and for the editor
      function noteMenu(note, more = {}) {
        return () => [
          pinned(note.id) ? { label: 'Unpin', icon: 'n-unpin', run: () => pin(note) } : { label: 'Pin to Sidebar', icon: 'n-pin', run: () => pin(note) },
          ...(more.rename && !note.readOnly ? [{ label: 'Rename', icon: 'n-rename', run: more.rename }] : []),
          ...moveTo(note),
          '-',
          ...(kindOf(note) === 'library' && !note.readOnly ? [{ label: 'Access', icon: 'lock', run: () => T.openAccess('library', note.id) }] : []),
          { label: 'Share', icon: 'n-share', sub: [
            { label: 'Copy link', icon: 'n-link', run: () => T.copy(`/${note.nodes ? 'canvases' : note.html ? 'artifacts' : 'notes'}/${note.id}`, 'Copied link to clipboard') },
            ...(more.copy ? [{ label: 'Copy to clipboard', icon: 'n-copy', run: () => T.copy(mdOf(note)) }] : []),
          ] },
          '-',
          ...(more.extra ? [...more.extra(), '-'] : []),
          ...(more.switches ? [...more.switches(), '-'] : []),
          ...(kindOf(note) === 'library' ? [{ label: 'Download', icon: 'n-download', sub: [
            { label: 'Plain text (.txt)', run: () => download(note.title + '.txt', T.exports.links(wholeMd(note))) },
            { label: 'Plain text (.md)', run: () => download(note.title + '.md', T.exports.links(wholeMd(note)), 'text/markdown') },
            { label: 'PDF document (.pdf)', run: () => pdf(note.title, wholeMd(note), treeOf(note).map(({ page, path }) => (note.pages && note.pages.length ? `<h2>${T.esc(path)}</h2>` : '') + page.body).join('')) },
          ] }] : []),
          ...(kindOf(note) === 'artifact' ? [{ label: 'Download', icon: 'n-download', sub: T.exports.artifact(note) }] : []),
          { label: 'Delete', icon: 'n-delete', run: more.remove },
        ];
      }

      // ── Dates ──

      const time = (at) => new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      const daysAgo = (at) => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / DAY);
      function groupOf(at) {
        const days = daysAgo(at), date = new Date(at);
        if (days < 2) return days < 1 ? 'Today' : 'Yesterday';
        if (days <= 7) return 'Previous 7 days';
        if (days <= 30) return 'Previous 30 days';
        return date.getFullYear() === new Date().getFullYear() ? date.toLocaleDateString('en-US', { month: 'long' }) : String(date.getFullYear());
      }
      function shortDate(at) {
        const date = new Date(at), sameYear = date.getFullYear() === new Date().getFullYear();
        return daysAgo(at) < 1 ? time(at) : date.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', year: 'numeric' });
      }
      function fromNow(at) {
        const minutes = Math.round((Date.now() - at) / 6e4), hours = Math.round(minutes / 60), days = Math.round(hours / 24);
        if (minutes < 1) return 'a few seconds ago';
        if (minutes < 45) return minutes < 2 ? 'a minute ago' : `${minutes} minutes ago`;
        if (hours < 22) return hours < 2 ? 'an hour ago' : `${hours} hours ago`;
        if (days < 26) return days < 2 ? 'a day ago' : `${days} days ago`;
        return days < 46 ? 'a month ago' : `${Math.round(days / 30)} months ago`;
      }
      function madeAt(at) {
        const days = daysAgo(at);
        if (days > 6) return new Date(at).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
        return `${days < 1 ? 'Today' : days < 2 ? 'Yesterday' : 'Last ' + new Date(at).toLocaleDateString('en-US', { weekday: 'long' })} at ${time(at)}`;
      }

      // ── The list ──

      function shown() {
        const words = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean), sign = state.down ? -1 : 1;
        const by = (a, b) => sign * (state.sort === 'updated' ? a.at - b.at : a.title.localeCompare(b.title));
        const f = filters();
        return state[state.section].filter((note) => {
          if (f.show !== 'all' && (note.by === 'You') !== (f.show === 'created')) return false;
          if (f.readOnly && !note.readOnly) return false;
          if (f.owners.length && !f.owners.includes(note.by)) return false;
          if (f.tags.length && !f.tags.some((tag) => (tag === 'Untagged' ? !note.tags.length : note.tags.includes(tag)))) return false;
          // A search covers every folder
          if (f.inFolder && !words.length && folderOf(note)) return false;
          const text = words.length ? `${note.title} ${textOf(note)}`.toLowerCase() : '';
          return words.every((word) => text.includes(word));
        }).sort(by);
      }
      // The words around the first hit, beside the title
      const textOf = (it) => (it.nodes ? it.nodes.map((node) => node.text).join(' ') : it.html ? '' : wholeMd(it));
      function snippet(note) {
        const words = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean), md = words.length ? textOf(note) : '';
        const hits = words.map((word) => md.toLowerCase().indexOf(word)).filter((at) => at >= 0);
        if (!hits.length) return '';
        const from = Math.max(0, Math.min(...hits) - 24);
        return (from ? '…' : '') + md.slice(from, from + 160).replace(/\s+/g, ' ').trim();
      }

      function chip(name, label, value, dots = []) {
        return html`<div class="inline-flex h-6 max-w-full items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-xs dark:border-base-850 dark:bg-base-850/50">
          <span class="flex h-full items-center ps-2 pe-1.5 text-base-500 dark:text-base-400">${label}</span><span class="flex h-full items-center px-1 text-base-400 dark:text-base-500">is</span>
          <button type="button" data-do="filter" class="flex h-full min-w-0 items-center px-1.5 text-base-700 transition-colors hover:bg-base-100 dark:text-base-200 dark:hover:bg-base-800">${dots.map((dot) => html`<span class="me-1.5 size-1.5 shrink-0 rounded-full ${dot}"></span>`)}<span class="truncate">${value}</span></button>
          <button type="button" data-unset="${name}" class="flex h-full w-6 shrink-0 items-center justify-center border-s border-base-100 text-base-400 transition-colors hover:bg-base-100 hover:text-base-700 dark:border-base-850 dark:hover:bg-base-800 dark:hover:text-base-200" aria-label="Remove filter">${icon('x', 'size-3')}</button>
        </div>`;
      }
      const NONE = { show: () => { filters().show = 'all'; }, readOnly: () => { filters().readOnly = false; }, owners: () => { filters().owners = []; }, tags: () => { filters().tags = []; }, folder: () => { filters().inFolder = ''; } };
      const several = (list) => (list.length > 2 ? `${list.length} selected` : list.join(', '));
      function chips() {
        const out = [], f = filters();
        if (f.show !== 'all') out.push(chip('show', 'Show', SHOW[f.show]));
        if (f.readOnly) out.push(chip('readOnly', 'Access', 'Read Only'));
        if (f.owners.length) out.push(chip('owners', 'Owner', several(f.owners)));
        if (f.tags.length) out.push(chip('tags', 'Tags', several(f.tags), f.tags.slice(0, 3).map((tag) => TAGS[tag] || NO_TAG)));
        if (f.inFolder && !state.query.trim()) out.push(chip('folder', 'Folder', 'No folder'));
        return out;
      }

      function tagButton(note) {
        const pills = note.tags.map((tag) => html`<span class="inline-flex h-5 min-w-0 max-w-28 items-center gap-1.5 rounded-full border border-base-100/60 ps-2 pe-1.25 text-[0.6875rem] text-base-600 dark:border-base-800/60 dark:text-base-300"><span class="size-1.5 shrink-0 rounded-full ${TAGS[tag]}"></span><span class="truncate">${tag}</span></span>`);
        if (note.readOnly) return html`<div class="flex min-w-0 items-center gap-1">${pills}</div>`;
        return html`<button type="button" data-tags class="flex min-w-0 items-center gap-1 rounded-full" aria-label="Edit tags for ${note.title}">${pills.length ? pills : html`<span class="tag-add flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-base-200 px-1.5 text-[0.6875rem] text-base-400 transition-colors hover:border-base-300 hover:text-base-600 dark:border-base-700 dark:text-base-500 dark:hover:text-base-300">${icon('plus', 'size-2.5')}Tag</span>`}</button>`;
      }
      // `marked`: with the sign of its kind, as in a folder, where the kinds stand together
      function row(note, marked) {
        const words = marked ? '' : snippet(note), folder = !marked && note.tags && folderOf(note);
        return html`<li data-note-item data-library-item data-id="${note.id}"${note.tags ? raw(' draggable="true"') : ''} class="group flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-[0.375rem] text-start transition hover:bg-base-50 focus-within:bg-base-50 dark:hover:bg-base-900 dark:focus-within:bg-base-900">
          <div class="flex min-w-0 flex-1 items-center gap-2">
            ${marked && html`<span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${icon({ library: 'n-page', canvas: 'n-canvas', artifact: 'n-cube' }[kindOf(note)], 'size-3.5')}</span>`}
            <div class="min-w-0"><a data-row-link href="/${shelfOf(note)}/${note.id}" dir="auto" class="focus-ring block h-[1.25rem] truncate rounded text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200">${note.title}</a></div>
            ${folder && html`<span class="hidden max-w-28 shrink-0 truncate text-[0.6875rem] text-base-400 @md:block dark:text-base-500">${folder.name}</span>`}
            ${words && html`<span dir="auto" class="hidden min-w-0 flex-1 truncate text-xs text-base-400 @lg:block dark:text-base-500">${words}</span>`}
          </div>
          <div class="ms-2 flex shrink-0 items-center justify-end gap-3">
            ${note.tags && html`<div class="hidden @md:flex">${tagButton(note)}</div>`}
            <div class="hidden max-w-44 shrink-0 truncate text-end text-[0.6875rem] leading-5 text-base-500 dark:text-base-500 md:block"><span class="flex min-w-0 max-w-44 items-center gap-1.75">${T.avatar(note.by, 'size-4 shrink-0')}<span class="min-w-0 max-w-24 truncate">${T.who(note.by)}</span></span></div>
            <div class="date-slot relative flex w-14 shrink-0 items-center justify-end">
              <span class="row-date flex shrink-0"><time class="w-14 text-end text-[0.6875rem] whitespace-nowrap tabular-nums text-base-400 dark:text-base-500" datetime="${new Date(note.at).toISOString()}">${shortDate(note.at)}</time></span>
              <div class="note-menu absolute inset-y-0 end-0 flex items-center"><button type="button" data-more class="flex size-5 shrink-0 items-center justify-center rounded-lg text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-200" aria-label="More">${icon('n-dots', 'size-3.5')}</button></div>
            </div>
          </div>
        </li>`;
      }
      function card(note) {
        const md = note.tags ? mdOf(note).trim() : '';
        return html`<div data-id="${note.id}" class="group relative min-w-0 self-start rounded-xl"${note.tags ? raw(' data-library-card') : ''}>
          <a href="/${shelfOf(note)}/${note.id}" aria-label="${note.title}" class="focus-ring flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 pt-2 pb-1.5 text-center transition-colors duration-75 hover:bg-base-50/60 dark:hover:bg-base-0/4">
            <span class="flex h-[5.75rem] w-full shrink-0 items-center justify-center" aria-hidden="true"><span class="relative h-[5.75rem] w-[4.75rem] overflow-hidden rounded-lg border border-base-200 bg-base-0 shadow-xs dark:border-base-700 dark:bg-base-850">${md
              ? html`<span dir="auto" class="absolute start-0 top-0 block w-full whitespace-pre-line break-words p-1.5 text-start text-[10px] leading-[13px] text-base-500 dark:text-base-400"><span class="block text-base-800 dark:text-base-200">${note.title}</span>${md.slice(0, 600)}</span><span class="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-base-0 from-15% to-transparent dark:from-base-850"></span>`
              : drawing(note) || html`<span class="flex h-full w-full items-center justify-center">${icon({ library: 'n-page', canvas: 'n-canvas', artifact: 'n-cube' }[kindOf(note)], 'size-5 text-base-400 dark:text-base-500')}</span>`}</span></span>
            <span dir="auto" class="block w-full min-w-0 shrink-0 truncate text-[0.8125rem] leading-[18px] text-base-800 dark:text-base-200">${note.title}</span>
            <span class="block w-full min-w-0 truncate text-xs leading-4 text-base-500 dark:text-base-400">${fromNow(note.at)}</span>
          </a>
          <button type="button" data-more aria-label="More" class="absolute top-2.5 left-[calc(50%_+_12px)] flex size-6 items-center justify-center rounded-md bg-base-0/90 text-base-500 shadow-xs backdrop-blur-sm transition hover:text-base-800 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-base-800/90 dark:text-base-400 dark:hover:text-base-100 max-md:opacity-100 aria-expanded:opacity-100 opacity-0">${icon('n-dots', 'size-3')}</button>
        </div>`;
      }
      // A canvas in small, as on its tile in Canvases.svelte
      const COLORS = { 1: '#fb464c', 2: '#e9973f', 3: '#e0de71', 4: '#44cf6e', 5: '#53dfdd', 6: '#a882ff' };
      function drawing(it) {
        const list = (it.nodes || []).filter((n) => n.w);
        if (!list.length) return '';
        const left = Math.min(...list.map((n) => n.x)), top = Math.min(...list.map((n) => n.y)), right = Math.max(...list.map((n) => n.x + n.w)), bottom = Math.max(...list.map((n) => n.y + n.h));
        const mid = (id) => { const n = list.find((other) => other.id === id); return n && `${n.x + n.w / 2},${n.y + n.h / 2}`; }, paint = (color, fill) => { const c = COLORS[color] || (/^#/.test(color) && color); return c ? html` style="stroke: ${c};${fill && ` fill: ${c}26;`}"` : ''; };
        return html`<svg class="size-full p-1.5 text-base-400 dark:text-base-500" viewBox="${left} ${top} ${right - left} ${bottom - top}" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor">
          ${list.map((n) => html`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${Math.min(n.w, n.h) / (/ellipse|pill/.test(n.kind) ? 2 : 6)}" vector-effect="non-scaling-stroke"${n.kind === 'group' ? raw(' stroke-dasharray="2 2"') : ''}${paint(n.color, true)}></rect>`)}
          ${it.edges.map((e) => (mid(e.from) && mid(e.to) ? html`<polyline points="${mid(e.from)} ${mid(e.to)}" vector-effect="non-scaling-stroke"${paint(e.color)}></polyline>` : ''))}</svg>`;
      }
      function rows() {
        const notes = shown(), groups = new Map();
        const arrow = (key) => state.sort === key && icon(state.down ? 'down' : 'up', 'size-2');
        if (!notes.length && state.section !== 'notes') return nothing(state.query || chips().length ? ['No results found', 'Try adjusting your search or filter to find what you are looking for.'] : EMPTY[state.section]);
        if (!notes.length) return nothing(state.query || chips().length ? ['No notes found', 'Try a different search or remove a filter.', true] : ['No Notes', 'Create your first note from the + menu.']);
        notes.forEach((note) => groups.set(groupOf(note.at), [...groups.get(groupOf(note.at)) || [], note]));
        return html`<div class="@container h-full my-1"><div>
          <div class="flex w-full items-center gap-2 px-2 pb-2 text-xs text-base-400 dark:text-base-600">
            <div class="flex min-w-0 flex-1 items-center"><button type="button" data-sort="title" class="flex min-w-0 items-center gap-1 py-0.5 text-start">Title ${arrow('title')}</button></div>
            <button type="button" data-sort="updated" class="flex shrink-0 items-center justify-end gap-1 py-0.5 text-end">Updated at ${arrow('updated')}</button>
          </div>
          ${[...groups].map(([name, list]) => html`<div class="w-full px-2 pb-1 text-xs text-base-500 dark:text-base-500">${name}</div>${state.grid
            ? html`<div class="mb-3 grid grid-cols-[repeat(auto-fill,minmax(min(104px,100%),1fr))] gap-1.5 p-2">${list.map(card)}</div>`
            : html`<ul class="mb-3 flex flex-col gap-y-0.5" aria-label="${name}">${list.map((note) => row(note))}</ul>`}`)}
        </div></div>`;
      }
      function nothing([title, text, filtered]) {
        return html`<div class="flex min-h-[calc(100dvh-13rem)] w-full flex-col items-center justify-center"><div class="max-w-sm text-center text-base-900 dark:text-base-100">
          <div class="mb-1.5 text-sm">${title}</div>
          <div class="text-xs leading-5 text-base-500">${text}</div>
          ${filtered && html`<button type="button" data-do="clear" class="mt-2 text-xs text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300">Clear filters</button>`}
        </div></div>`;
      }

      const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
      const round = (name, label, glyph, cls) => html`<button type="button" data-do="${name}" class="${ROUND}" aria-label="${label}" title="${label}">${icon(glyph, cls)}</button>`;

      // Set by the list in view, for what is changed elsewhere
      let refresh = () => {};
      window.addEventListener('tdp:library', () => refresh());
      // One was dropped on a folder of the sidebar (places.js)
      window.addEventListener('tdp:dragend', () => refresh && refresh());
      function drawList(view) {
        if (!T.has(SECTIONS[state.section])) state.section = sectionsNow()[0];
        const notes = state.section === 'notes', what = notes ? 'Search Notes' : 'Search ' + state.section;
        const root = T.el(html`<div class="flex flex-1 min-w-0 w-full h-full max-h-full max-w-full"><div class="flex h-full min-w-0 flex-1 flex-col">
          <nav class="px-1.5 pb-0.5 md:px-2.5 select-none"><div class="flex items-center gap-0.5 md:gap-1"><div data-part="sections" class="flex min-w-0 me-1.5 items-center gap-0.5 md:gap-1 scrollbar-none overflow-x-auto w-fit text-center text-sm font-normal bg-transparent py-1"></div></div></nav>
          <div class="pb-1 px-3 flex-1 min-w-0 max-h-full overflow-y-auto overflow-x-hidden"><div id="${notes ? 'notes-container' : state.section + '-container'}" class="w-full min-h-full h-full">
            <div class="space-y-0">
              <div class="flex h-8 w-full items-center gap-2 pb-1">
                <label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">
                  ${icon('search', 'size-3.5 shrink-0')}
                  <input data-search class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" placeholder="${what}" aria-label="${what}" title="${what}${notes ? '  /' : ''}" value="${state.query}">
                  <button type="button" data-do="unsearch" class="note-find flex size-4 shrink-0 items-center justify-center rounded-full hover:text-base-700 dark:hover:text-base-200" aria-label="Clear search">${icon('x', 'size-3')}</button>
                </label>
                <div class="flex shrink-0 items-center gap-1">
                  ${round('filter', 'Filter', 'filter', 'size-3.75')}${round('display', 'Display options', 'n-sliders', 'size-3.75')}
                  ${notes && html`${round('more', 'Actions', 'n-dots', 'size-3.5')}${round('new', 'New Note', 'plus', 'size-3.5')}`}
                  ${state.section === 'canvases' && round('canvas', 'New canvas', 'plus', 'size-3.5')}
                </div>
              </div>
              <div data-part="chips"></div>
              <div data-part="rows"></div>
            </div>
          </div></div>
        </div></div>`);
        const part = (name) => root.querySelector(`[data-part="${name}"]`), search = root.querySelector('[data-search]');

        function update() {
          const active = chips(), funnel = root.querySelector('[data-do="filter"]');
          ['text-base-800', 'dark:text-base-100'].forEach((c) => funnel.classList.toggle(c, active.length > 0));
          ['text-base-500', 'dark:text-base-400'].forEach((c) => funnel.classList.toggle(c, !active.length));
          T.fill(funnel, html`${icon('filter', 'size-3.75')}${active.length ? html`<span class="absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-base-800 dark:bg-base-100"></span>` : ''}`);
          T.fill(part('sections'), sectionsNow().map((id) => html`<a draggable="false" href="/library/${id}" data-section="${id}"${id === state.section ? raw(' aria-current="page"') : ''} class="min-w-fit px-1 text-sm inline-flex items-center gap-1 ${id === state.section ? 'text-base-900 dark:text-base-100' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'} transition select-none"><span>${SECTIONS[id]}</span> <span class="text-sm opacity-60">${state[id].length}</span></a>`));
          root.querySelector('.note-find').hidden = !state.query;
          T.fill(part('chips'), active.length ? html`<div class="flex flex-wrap items-center gap-1 px-1 pb-0.5">${active}<button type="button" data-do="unfilter" class="flex size-5 items-center justify-center rounded-full text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Clear filters" title="Clear filters">${icon('x', 'size-3')}</button></div>` : '');
          T.fill(part('rows'), rows());
          T.save();
        }
        refresh = () => { if (root.isConnected) update(); };
        const set = (change) => () => { change(); update(); return true; };
        const flip = (key, value) => set(() => { const f = filters(); f[key] = f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value]; });
        const dot = (cls) => html`<span class="owui"><span class="flex size-3.5 shrink-0 items-center justify-center"><span class="size-2 rounded-full ${cls}"></span></span></span>`;
        const unfilter = () => { Object.values(NONE).forEach((none) => none()); };
        const find = (text) => { search.value = state.query = text; update(); };

        const DO = {
          filter(button) {
            const f = filters();
            T.menu(button, () => [
              { label: 'Show', icon: 'n-eye', value: SHOW[f.show], sub: Object.keys(SHOW).map((key) => ({ label: SHOW[key], on: f.show === key, run: set(() => { f.show = key; if (key === 'created') { NONE.readOnly(); NONE.owners(); } }) })) },
              ...(f.show === 'created' ? [] : [
                { label: 'Access', icon: 'n-lock', value: f.readOnly ? 'Read Only' : 'Write', sub: [false, true].map((only) => ({ label: only ? 'Read Only' : 'Write', on: f.readOnly === only, run: set(() => { f.readOnly = only; }) })) },
                { label: 'Owner', icon: 'n-user', count: f.owners.length || undefined, sub: [{ find: 'Find users…' }, ...PEOPLE.filter((name) => f.show !== 'shared' || name !== 'You').map((name) => ({ label: name, icon: T.avatar(name, 'size-3.5'), on: f.owners.includes(name), run: flip('owners', name) }))] },
              ]),
              ...(foldersNow().length && !state.query.trim() ? [{ label: 'Folder', icon: 'n-folder', value: f.inFolder ? 'No folder' : 'All', sub: ['', 'none'].map((key) => ({ label: key ? 'No folder' : 'All', on: f.inFolder === key, run: set(() => { f.inFolder = key; }) })) }] : []),
              ...(notes ? [{ label: 'Tags', icon: 'n-tag', count: f.tags.length || undefined, sub: ['Untagged', ...Object.keys(TAGS)].map((tag) => ({ label: tag, icon: dot(TAGS[tag] || NO_TAG), count: TAGS[tag] && state.notes.filter((note) => note.tags.includes(tag)).length, on: f.tags.includes(tag), run: flip('tags', tag) })) }] : []),
              ...(chips().length ? ['-', { label: 'Clear filters', icon: 'x', run: () => { unfilter(); update(); } }] : []),
            ], { cls: 'w-48' });
          },
          display(button) {
            const sorted = { updated: 'Updated', title: 'Title' };
            T.menu(button, () => [
              { title: 'Layout' },
              { label: 'List', icon: 'n-list', on: !state.grid, run: set(() => { state.grid = false; }) },
              { label: 'Grid', icon: 'n-grid', on: state.grid, run: set(() => { state.grid = true; }) },
              ...(notes ? ['-', { label: 'Ordering', value: sorted[state.sort], sub: [
                ...Object.keys(sorted).map((key) => ({ label: sorted[key], on: state.sort === key, run: set(() => { if (state.sort !== key) sort(key); }) })), '-',
                { label: 'Ascending', on: !state.down, run: set(() => { state.down = false; }) },
                { label: 'Descending', on: state.down, run: set(() => { state.down = true; }) },
              ] }] : []),
            ], { cls: 'w-48' });
          },
          more(button) { T.menu(button, [{ label: 'Graph view', icon: 'n-graph', run: openGraph }, '-', { label: 'Import txt/md', icon: 'n-upload', run: () => T.exports.noImport() }], { cls: 'w-52' }); },
          new: startNote,
          canvas() {
            newCanvas();
          },
          unsearch() { find(''); search.focus(); },
          unfilter() { unfilter(); update(); },
          clear() { unfilter(); find(''); },
        };
        function sort(key) {
          state.down = state.sort === key ? !state.down : key === 'updated';
          state.sort = key;
        }
        // The title becomes an input, as in the list of chats
        function renameRow(note) {
          const link = root.querySelector(`[data-id="${note.id}"] [data-row-link]`);
          const input = T.el(html`<input data-rename-input aria-label="Rename" class="min-w-0 flex-1 bg-transparent text-[0.8125rem] leading-5 text-base-900 outline-none dark:text-base-0" value="${note.title}">`);
          let done = false;
          const finish = (keep) => {
            if (done) return;
            done = true;
            const title = input.value.trim();
            if (keep && title && title !== note.title) rename(note, title);
            update();
          };
          link.parentElement.replaceWith(input);
          input.addEventListener('blur', () => finish(true));
          input.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== 'Escape') return;
            e.preventDefault();
            e.stopPropagation();
            finish(e.key === 'Enter');
          });
          setTimeout(() => { input.focus(); input.select(); });
        }

        T.on(root, 'click', 'a', (link, e) => {
          e.preventDefault();
          if (link.dataset.section) { state.section = link.dataset.section; T.redraw(); }
        });
        T.on(root, 'click', '[data-id]', (item, e) => {
          const note = itemOf(item.dataset.id), button = e.target.closest('button');
          if (button && button.dataset.gone !== undefined) return askDelete(note, () => { update(); swap(true); }, true);
          if (!button) return e.target.closest('input') ? undefined : openItem(note);
          if (button.dataset.tags !== undefined) return T.menu(button, () => Object.keys(TAGS).map((tag) => ({ label: tag, icon: dot(TAGS[tag]), on: note.tags.includes(tag), run: () => {
            note.tags = note.tags.includes(tag) ? note.tags.filter((t) => t !== tag) : [...note.tags, tag];
            T.save();
            return true;
          } })), { onClose: update });
          const slot = button.closest('.date-slot');
          if (slot) slot.classList.add('open');
          T.menu(button, noteMenu(note, { rename: slot && (() => renameRow(note)), remove: () => askDelete(note, update) }), { onClose: () => slot && slot.classList.remove('open') });
        });
        T.on(root, 'click', '[data-do]', (button) => DO[button.dataset.do](button.closest('[data-part=chips]') && button.dataset.do === 'filter' ? root.querySelector('[aria-label=Filter]') : button));
        T.on(root, 'click', '[data-unset]', (button) => { NONE[button.dataset.unset](); update(); });
        T.on(root, 'click', '[data-sort]', (button) => { sort(button.dataset.sort); update(); });
        search.addEventListener('input', () => { state.query = search.value; update(); });
        search.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape') return;
          e.stopPropagation();
          if (search.value) find(''); else search.blur();
        });
        const take = () => T.exports.noImport();
        if (notes) filesOver(root.querySelector('#notes-container').parentElement.parentElement, take);
        // While Shift is held each row has Delete in place of its menu, which doesn't ask
        const shift = (e) => {
          if (!root.isConnected) { ['keydown', 'keyup'].forEach((type) => document.removeEventListener(type, shift)); window.removeEventListener('blur', shift); return; }
          const on = e.type === 'keydown' && e.key === 'Shift' && notes && !e.target.closest('input, textarea');
          if (e.type === 'blur' || e.key === 'Shift') swap(on);
        };
        const swap = (on) => {
          root.querySelectorAll('.date-slot [data-more], .date-slot [data-gone]').forEach((button) => {
            button.closest('.date-slot').classList.toggle('open', on);
            if (on === (button.dataset.gone !== undefined)) return;
            delete button.dataset[on ? 'more' : 'gone'];
            button.dataset[on ? 'gone' : 'more'] = '';
            button.setAttribute('aria-label', on ? 'Delete' : 'More');
            T.fill(button, icon(on ? 'n-delete' : 'n-dots', 'size-3.5'));
          });
        };
        ['keydown', 'keyup'].forEach((type) => document.addEventListener(type, shift));
        window.addEventListener('blur', shift);
        root.addEventListener('keydown', (e) => {
          const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[e.key], links = [...root.querySelectorAll('[data-row-link]')], next = links[links.indexOf(e.target) + step];
          if (!step || !e.target.matches('[data-row-link]') || !next) return;
          e.preventDefault();
          next.focus();
          next.scrollIntoView({ block: 'nearest' });
        });
        view.append(root);
        update();
        return SECTIONS[state.section];
      }

      // chat/MessageInput/FilesOverlay.svelte, over a box while files are held above it
      function filesOver(box, take, more = () => {}) {
        const over = T.el(html`<div class="pointer-events-none absolute inset-0 z-50 bg-base-1000/[0.02] dark:bg-base-0/[0.02]" role="status" aria-label="Drag and Drop Container" hidden><div class="absolute left-1/2 top-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-base-0/95 px-2.5 py-1.5 text-xs text-base-600 shadow-sm ring-1 ring-base-1000/5 dark:bg-base-850/95 dark:text-base-300 dark:ring-base-0/10">${icon('n-tray', 'size-3.5')}<span class="truncate">Drop to upload</span></div></div>`);
        over.style.display = 'none';
        box.classList.add('relative');
        box.append(over);
        const has = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files'), show = (on) => { over.hidden = !on; over.style.display = on ? '' : 'none'; };
        box.addEventListener('dragover', (e) => { if (has(e)) { e.preventDefault(); show(true); } });
        box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) show(false); });
        box.addEventListener('drop', (e) => { show(false); if (has(e) && !e.defaultPrevented) { e.preventDefault(); take([...e.dataTransfer.files], e); } else more(e); });
      }

      // ── The graph of what links to what, NoteGraphModal.svelte and NoteGraph.svelte ──

      const linksOf = (note) => pagesOf(note).flatMap((page) => [...parse(page.body).querySelectorAll('a[href^="/notes/"]')].map((a) => a.getAttribute('href').slice(7).split(/[?#]/)[0]));
      function openGraph() {
        const look = { tags: false, orphans: true, unresolved: false }, NAMES = { tags: 'Tags', orphans: 'Orphans', unresolved: 'Unresolved links' };
        const m = T.modal(html`<div class="m-auto max-w-full w-[70rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex h-[min(52rem,85dvh)] flex-col">
          <div class="flex justify-between px-4 pt-3 pb-2 dark:text-base-100"><div class="self-center text-sm font-medium">Graph view</div><button type="button" data-do="close" aria-label="Close" class="self-center rounded-lg px-0 py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200">${icon('x', 'size-4')}</button></div>
          <div class="flex h-8 items-center gap-1 px-3"><label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input data-search class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" placeholder="Search pages" aria-label="Search pages"></label>${round('filter', 'Filter', 'filter', 'size-3.75')}</div>
          <div class="min-h-0 flex-1"><div class="note-graph relative h-full w-full"><canvas class="absolute inset-0 size-full touch-none" role="img" aria-label="Graph view"></canvas><div data-none class="absolute inset-0 flex items-center justify-center text-xs text-base-500" hidden>No links yet</div></div></div>
        </div></div>`);
        m.setAttribute('aria-label', 'Graph view');
        const box = m.querySelector('.note-graph'), canvas = box.firstElementChild, search = m.querySelector('[data-search]'), pen = canvas.getContext('2d');
        let nodes = [], links = [], hovered = null, held = null, pan = null, pressed = null, moved = false, adjusted = false, heat = 0, w = 0, h = 0, at = { x: 0, y: 0, k: 1 };
        const radius = (n) => 3 + Math.sqrt(n.degree) * 2;
        function step(alpha) {
          links.forEach(({ a, b }) => {
            const dx = b.x + b.vx - a.x - a.vx || 1e-6, dy = b.y + b.vy - a.y - a.vy || 1e-6, d = Math.hypot(dx, dy), pull = (d - 30) / d * alpha / Math.min(a.degree, b.degree), share = a.degree / (a.degree + b.degree);
            b.vx -= dx * pull * share; b.vy -= dy * pull * share; a.vx += dx * pull * (1 - share); a.vy += dy * pull * (1 - share);
          });
          nodes.forEach((a) => {
            nodes.forEach((b) => {
              if (a === b) return;
              const dx = b.x - a.x || 1e-3, dy = b.y - a.y || 1e-3, d = Math.max(1, dx * dx + dy * dy), near = radius(a) + radius(b) + 4;
              a.vx -= dx * 30 * alpha / d; a.vy -= dy * 30 * alpha / d;
              if (d < near * near) { const push = (near - Math.sqrt(d)) / Math.sqrt(d) * 0.5; a.vx -= dx * push; a.vy -= dy * push; }
            });
            a.vx -= a.x * 0.1 * alpha; a.vy -= a.y * 0.1 * alpha;
          });
          nodes.forEach((n) => { n.vx *= 0.6; n.vy *= 0.6; if (n === held && moved) { n.x = n.fx; n.y = n.fy; } else { n.x += n.vx; n.y += n.vy; } });
        }
        function build() {
          const by = new Map(), seen = new Set();
          links = [];
          const add = (key, label, kind) => by.get(key) || by.set(key, { key, label, kind, degree: 0, vx: 0, vy: 0 }).get(key);
          const join = (a, b, kind) => { const key = [a.key, b.key].sort().join('>'); if (a !== b && !seen.has(key)) { seen.add(key); links.push({ a, b, kind }); a.degree++; b.degree++; } };
          state.notes.forEach((note) => add(note.id, note.title || 'Untitled', 'note'));
          state.notes.forEach((note) => {
            if (look.tags) note.tags.forEach((tag) => join(by.get(note.id), add('#' + tag, '#' + tag, 'tag'), 'tag'));
            linksOf(note).forEach((id) => { if (noteOf(id)) join(by.get(note.id), by.get(id), 'link'); else if (look.unresolved) join(by.get(note.id), add('?' + id, 'Unresolved', 'unresolved'), 'link'); });
          });
          nodes = [...by.values()].filter((n) => look.orphans || n.degree);
          // Where d3 puts them before it starts
          nodes.forEach((n, i) => { const r = 10 * Math.sqrt(i + 0.5), a = i * Math.PI * (3 - Math.sqrt(5)); n.x = r * Math.cos(a); n.y = r * Math.sin(a); });
          for (let alpha = 1; alpha > 0.001; alpha *= 0.9772) step(alpha);
          box.lastElementChild.hidden = nodes.length > 0;
          box.lastElementChild.style.display = nodes.length ? 'none' : '';
          fit();
        }
        function fit() {
          adjusted = false;
          if (!nodes.length || !w) return;
          const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y), pad = Math.max(...nodes.map(radius)) + 22;
          const spans = [(w - pad * 2) / (Math.max(...xs) - Math.min(...xs)), (h - pad * 2) / (Math.max(...ys) - Math.min(...ys))].filter((v) => Number.isFinite(v) && v > 0), k = spans.length ? Math.min(8, Math.max(0.1, ...[Math.min(...spans)])) : 1;
          at = { k, x: -(Math.min(...xs) + Math.max(...xs)) / 2 * k, y: -(Math.min(...ys) + Math.max(...ys)) / 2 * k };
          draw();
        }
        function draw() {
          if (!w) return;
          const ratio = window.devicePixelRatio || 1, style = getComputedStyle(box), color = (name) => style.getPropertyValue(name).trim(), find = search.value.trim().toLowerCase();
          const ink = color('--graph-text'), line = color('--graph-line'), tag = color('--graph-tag'), near = new Set(links.filter((l) => hovered && (l.a === hovered || l.b === hovered)).flatMap((l) => [l.a, l.b]));
          pen.setTransform(ratio, 0, 0, ratio, 0, 0);
          pen.clearRect(0, 0, w, h);
          pen.translate(w / 2 + at.x, h / 2 + at.y);
          pen.scale(at.k, at.k);
          links.forEach((l) => {
            const lit = hovered && (l.a === hovered || l.b === hovered);
            pen.strokeStyle = lit ? ink : line;
            pen.setLineDash(l.kind === 'tag' ? [2, 2] : []);
            pen.lineWidth = (lit ? 1.5 : 1) / at.k;
            pen.beginPath(); pen.moveTo(l.a.x, l.a.y); pen.lineTo(l.b.x, l.b.y); pen.stroke();
          });
          pen.setLineDash([]);
          nodes.forEach((n) => {
            pen.globalAlpha = (find && !n.label.toLowerCase().includes(find)) || (hovered && n !== hovered && !near.has(n)) ? 0.25 : 1;
            pen.fillStyle = n.kind === 'tag' ? tag : n.kind === 'unresolved' ? line : ink;
            pen.beginPath(); pen.arc(n.x, n.y, radius(n), 0, Math.PI * 2); pen.fill();
            if (at.k < 1 && !near.has(n) && n !== hovered) return;
            pen.fillStyle = ink;
            pen.font = `${11 / at.k}px ${style.fontFamily}`;
            pen.textAlign = 'center';
            pen.fillText(n.label, n.x, n.y + radius(n) + 11 / at.k);
          });
          pen.globalAlpha = 1;
        }
        // The rest settles while one is dragged, and for a moment after it
        function settle() {
          if (!box.isConnected) return;
          heat = held && moved ? 0.3 : heat * 0.95;
          step(heat);
          draw();
          if (heat > 0.005) requestAnimationFrame(settle); else heat = 0;
        }
        const toGraph = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - w / 2 - at.x) / at.k, y: (e.clientY - r.top - h / 2 - at.y) / at.k }; };
        const nodeAt = (e) => { const p = toGraph(e); return nodes.find((n) => Math.hypot(n.x - p.x, n.y - p.y) <= radius(n) + 2 / at.k) || null; };
        canvas.addEventListener('pointerdown', (e) => {
          if (e.button) return;
          canvas.setPointerCapture(e.pointerId);
          pressed = { x: e.clientX, y: e.clientY };
          moved = false;
          held = nodeAt(e);
          pan = held ? null : { x: e.clientX - at.x, y: e.clientY - at.y };
          canvas.style.cursor = 'grabbing';
        });
        canvas.addEventListener('pointermove', (e) => {
          if (pressed && !moved) { if (e.clientX === pressed.x && e.clientY === pressed.y) return; moved = adjusted = true; }
          if (held) { const p = toGraph(e); held.fx = p.x; held.fy = p.y; if (!heat) { heat = 0.3; requestAnimationFrame(settle); } } else if (pan) { at.x = e.clientX - pan.x; at.y = e.clientY - pan.y; draw(); } else {
            const n = nodeAt(e);
            canvas.style.cursor = n && n.kind === 'note' ? 'pointer' : 'grab';
            if (n !== hovered) { hovered = n; draw(); }
          }
        });
        const release = (e) => {
          const hit = e.type === 'pointerup' && held && !moved && held.kind === 'note' && held.key;
          held = pan = pressed = null;
          canvas.style.cursor = 'grab';
          if (hit) { T.closeModal(); open(hit); }
        };
        canvas.addEventListener('pointerup', release);
        canvas.addEventListener('pointercancel', release);
        canvas.addEventListener('pointerleave', () => { if (!pressed) { hovered = null; draw(); } });
        canvas.addEventListener('dblclick', fit);
        canvas.addEventListener('wheel', (e) => {
          e.preventDefault();
          adjusted = true;
          const k = Math.min(8, Math.max(0.1, at.k * 2 ** (-e.deltaY * (e.deltaMode === 1 ? 0.05 : e.deltaMode ? 1 : 0.002) * (e.ctrlKey ? 10 : 1)))), r = canvas.getBoundingClientRect(), x = e.clientX - r.left - w / 2, y = e.clientY - r.top - h / 2;
          at = { k, x: x - (x - at.x) * k / at.k, y: y - (y - at.y) * k / at.k };
          draw();
        }, { passive: false });
        search.addEventListener('input', draw);
        T.on(m, 'click', '[data-do]', (b) => {
          if (b.dataset.do === 'close') return T.closeModal();
          return T.menu(b, () => [{ label: 'Show', icon: 'n-eye', count: Object.values(look).filter(Boolean).length || undefined, sub: Object.keys(NAMES).map((key) => ({ label: NAMES[key], on: look[key], run: () => { look[key] = !look[key]; build(); return true; } })) }], { cls: 'w-48' });
        });
        new ResizeObserver(() => {
          const first = !w, ratio = window.devicePixelRatio || 1;
          w = box.clientWidth; h = box.clientHeight;
          canvas.width = w * ratio; canvas.height = h * ratio;
          if (first || !adjusted) fit(); else draw();
        }).observe(box);
        build();
      }

      // ── The text of a note: what the editor's own commands do ──

      const BLOCKS = 'p, h1, h2, h3, pre';
      function prose(ed, changed, hint = 'Write something...') {
        let undo = [], redo = [], last = { html: ed.innerHTML, at: null }, typed = 0;
        const all = () => [...ed.querySelectorAll(BLOCKS)];
        const itemOf = (el) => el && el.closest('li');
        const kindOf = (li) => (li.parentElement.dataset.type === 'taskList' ? 'task' : li.parentElement.localName);
        const bodyOf = (li) => li.querySelector(':scope > div') || li;

        function range() {
          const s = getSelection();
          return s.rangeCount && ed.contains(s.anchorNode) && ed.contains(s.focusNode) ? s.getRangeAt(0) : null;
        }
        function select(node, offset, end = node, endOffset = offset) {
          const within = (at, n) => Math.min(n, (at.nodeType === 3 ? at.data : at.childNodes).length);
          getSelection().setBaseAndExtent(node, within(node, offset), end, within(end, endOffset));
        }
        function blockAt(r) {
          if (!r) return null;
          const node = r.startContainer === ed ? ed.childNodes[r.startOffset] || ed.lastChild : r.startContainer;
          const el = node.nodeType === 1 ? node : node.parentElement;
          return el.closest(BLOCKS) || el.querySelector(BLOCKS);
        }
        function chosen() { const r = range(); return r ? all().filter((el) => r.intersectsNode(el)) : []; }
        function before(block, r = range()) { const b = document.createRange(); b.setStart(block, 0); b.setEnd(r.startContainer, r.startOffset); return b; }
        function start(block) { select(block, 0); }

        // Runs a change to the elements and puts the selection back on its text
        function keep(run) {
          const r = range(), from = r && [r.startContainer, r.startOffset, r.endContainer, r.endOffset], swapped = new Map();
          run((el, tag) => {
            const next = document.createElement(tag);
            next.append(...el.childNodes);
            el.replaceWith(next);
            swapped.set(el, next);
            return next;
          });
          if (!from) return;
          const at = (node) => { while (swapped.has(node)) node = swapped.get(node); return node; };
          if (ed.contains(at(from[0])) && ed.contains(at(from[2]))) select(at(from[0]), from[1], at(from[2]), from[3]);
        }

        function listOf(kind) {
          const list = document.createElement(kind === 'ol' ? 'ol' : 'ul');
          if (kind === 'task') list.dataset.type = 'taskList';
          return list;
        }
        function item(kind, nodes) {
          const li = document.createElement('li');
          if (kind === 'task') { li.dataset.checked = 'false'; li.innerHTML = check(false) + '<div></div>'; }
          bodyOf(li).append(...nodes);
          return li;
        }
        function join(list) {
          const same = (a, b) => a && b && a.localName === b.localName && a.dataset.type === b.dataset.type && /^[uo]l$/.test(a.localName);
          if (same(list, list.nextElementSibling)) { list.append(...list.nextElementSibling.children); list.nextElementSibling.remove(); }
          if (same(list.previousElementSibling, list)) { list.previousElementSibling.append(...list.children); list.remove(); }
        }
        function lift(li) {
          const list = li.parentElement, outer = itemOf(list), rest = [...list.children].slice([...list.children].indexOf(li) + 1);
          const tail = rest.length ? [listOf(kindOf(li))] : [];
          if (tail.length) tail[0].append(...rest);
          if (outer) outer.after(item(kindOf(outer), [...bodyOf(li).childNodes, ...tail]));
          else list.after(...bodyOf(li).childNodes, ...tail);
          li.remove();
          if (!list.children.length) list.remove();
        }
        function sink(li) {
          const prev = li.previousElementSibling, kind = kindOf(li);
          if (!prev) return;
          const inner = bodyOf(prev).lastElementChild, list = /^[uo]l$/.test(inner.localName) ? inner : listOf(kind);
          if (list !== inner) bodyOf(prev).append(list);
          list.append(li);
        }
        function plain(block) { while (itemOf(block)) lift(itemOf(block)); }
        function toList(kind) {
          const blocks = chosen(), off = blocks.length && blocks.every((b) => itemOf(b) && kindOf(itemOf(b)) === kind);
          keep((swap) => blocks.forEach((block) => {
            if (off) return plain(block);
            const li = itemOf(block);
            if (li && kindOf(li) === kind) return undefined;
            const list = listOf(kind);
            if (li) {
              const old = li.parentElement;
              old.replaceWith(list);
              list.append(...[...old.children].map((row) => item(kind, [...bodyOf(row).childNodes])));
            } else {
              const p = block.localName === 'p' ? block : swap(block, 'p');
              p.replaceWith(list);
              list.append(item(kind, [p]));
            }
            return join(list);
          }));
        }
        function toBlock(tag) {
          const blocks = chosen(), off = blocks.length && blocks.every((b) => b.localName === tag);
          keep((swap) => blocks.forEach((block) => {
            plain(block);
            const code = block.querySelector(':scope > code');
            if (block.localName === 'pre' && code) code.replaceWith(...code.childNodes);
            const next = swap(block, off ? 'p' : tag);
            if (next.localName !== 'pre') return;
            next.className = 'hljs';
            next.querySelectorAll('strong, em, s, u, a, code').forEach((el) => el.replaceWith(...el.childNodes));
          }));
        }
        function toQuote() {
          keep(() => {
            const box = document.createElement('blockquote'), blocks = chosen();
            blocks[0].before(box);
            box.append(...blocks);
          });
        }
        function mark(command) {
          document.execCommand('styleWithCSS', false, false);
          document.execCommand(command);
          keep((swap) => {
            const names = { b: 'strong', i: 'em', strike: 's' };
            ed.querySelectorAll('b, i, strike').forEach((el) => swap(el, names[el.localName]));
          });
        }

        // What a browser leaves behind that the editor would not
        function tidy() {
          keep((swap) => {
            ed.querySelectorAll('span[style], font').forEach((el) => el.replaceWith(...el.childNodes));
            ed.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
            ed.querySelectorAll('pre').forEach((pre) => {
              if (pre.querySelector(':scope > code')) return;
              const code = document.createElement('code');
              code.append(...pre.childNodes);
              pre.append(code);
            });
            [...ed.childNodes].forEach((node) => {
              if (node.nodeType === 1 && node.localName === 'div') { if (!node.matches('.tableWrapper')) swap(node, 'p'); }
              else if (node.nodeType === 3 || /^(br|strong|em|u|s|a|code)$/.test(node.localName)) { const p = document.createElement('p'); node.replaceWith(p); p.append(node); }
            });
            ed.querySelectorAll('li').forEach((li) => { if (!li.querySelector(BLOCKS) && !li.textContent.trim()) li.remove(); });
            ed.querySelectorAll('ul, ol, blockquote').forEach((el) => { if (!el.children.length) el.remove(); });
          });
          const at = range();
          if (at && at.collapsed && at.startContainer.localName === 'pre') start(at.startContainer.firstElementChild);
          if (!ed.firstElementChild) { ed.innerHTML = '<p><br></p>'; if (document.activeElement === ed) start(ed.firstChild); }
          const first = ed.firstElementChild, empty = ed.children.length === 1 && first.localName === 'p' && !first.textContent;
          first.classList.toggle('is-editor-empty', empty);
          first.classList.toggle('is-empty', empty);
          if (empty) first.dataset.placeholder = hint; else { first.removeAttribute('data-placeholder'); if (!first.className) first.removeAttribute('class'); }
        }

        // Undo and redo go through copies, since changes by hand break the browser's own
        const steps = (node) => { const out = []; for (; node !== ed; node = node.parentNode) out.unshift([...node.parentNode.childNodes].indexOf(node)); return out; };
        function place() { const r = range(); return r && [steps(r.startContainer), r.startOffset, steps(r.endContainer), r.endOffset]; }
        function done(typing) {
          tidy();
          if (ed.innerHTML === last.html) return;
          if (!typing || Date.now() - typed > 500) undo.push(last);
          typed = typing ? Date.now() : 0;
          redo = [];
          last = { html: ed.innerHTML, at: place() };
          changed();
        }
        function travel(from, to) {
          if (!from.length) return;
          to.push(last);
          last = from.pop();
          ed.innerHTML = last.html;
          typed = 0;
          ed.focus({ preventScroll: true });
          if (last.at) {
            const find = (way) => way.reduce((node, i) => node.childNodes[i], ed);
            select(find(last.at[0]), last.at[1], find(last.at[2]), last.at[3]);
          }
          changed();
        }

        function enter() {
          if (!range().collapsed) document.execCommand('delete');
          const r = range(), block = blockAt(r), li = itemOf(block), quote = block.closest('blockquote');
          if (block.localName === 'pre') return newLine(r, block);
          if (!block.textContent && li) return keep(() => lift(li));
          if (!block.textContent && quote && block === quote.lastElementChild) return keep(() => { quote.after(block); if (!quote.children.length) quote.remove(); });
          const rest = document.createRange();
          rest.setStart(r.startContainer, r.startOffset);
          rest.setEnd(block, block.childNodes.length);
          const text = rest.extractContents(), next = document.createElement(text.textContent ? block.localName : 'p');
          next.append(text);
          [block, next].forEach((el) => { if (!el.textContent) el.innerHTML = '<br>'; });
          if (li) {
            const after = [];
            while (block.nextSibling) { after.push(block.nextSibling); block.nextSibling.remove(); }
            li.after(item(kindOf(li), [next, ...after]));
          } else block.after(next);
          return start(next);
        }
        // Three times Enter at its end leaves a code block
        function newLine(r, block) {
          const above = before(block, r).toString(), below = block.textContent.slice(above.length);
          if (/\n\n$/.test(above) && !below.trim()) {
            const p = document.createElement('p');
            p.innerHTML = '<br>';
            block.after(p);
            block.firstElementChild.textContent = above.trimEnd();
            return start(p);
          }
          const text = document.createTextNode(below ? '\n' : '\n\n');
          r.insertNode(text);
          return select(text, 1);
        }
        function merge(into, block) {
          if (into.lastChild && into.lastChild.localName === 'br') into.lastChild.remove();
          if (!block.textContent) block.innerHTML = '';
          const home = into.localName === 'pre' ? into.firstElementChild || into : into, at = home.childNodes.length, li = itemOf(block);
          home.append(...block.childNodes);
          block.remove();
          if (li && !li.querySelector(BLOCKS)) li.remove();
          if (!home.childNodes.length) home.innerHTML = '<br>';
          select(home, at);
        }
        // Backspace at the start of a block, and Delete at its end. False lets the browser do it
        function erase(back) {
          const r = range(), block = blockAt(r);
          if (!r.collapsed || !block) return false;
          const above = before(block).toString(), blocks = all(), i = blocks.indexOf(block);
          if (back ? above : above !== block.textContent) return false;
          const other = blocks[back ? i - 1 : i + 1], quote = block.closest('blockquote'), cell = block.closest('td, th');
          if (cell !== (other ? other.closest('td, th') : null)) return true;  // the cells of a table stay
          if (!back) { if (other) merge(block, other); }
          else if (itemOf(block)) keep(() => lift(itemOf(block)));
          else if (block.localName !== 'p') toBlock(block.localName);
          else if (quote && block === quote.firstElementChild) keep(() => { quote.before(block); });
          else if (other) merge(other, block);
          return true;
        }

        // Markdown as you type it: at the start of a line, and around words
        const LINES = [[/^(#{1,3})\s$/, (m) => toBlock('h' + m[1].length)], [/^[-*+]\s$/, () => toList('ul')], [/^\d+\.\s$/, () => toList('ol')], [/^\[[ x]?\]\s$/, () => toList('task')], [/^>\s$/, toQuote], [/^```\s$/, () => toBlock('pre')]];
        const WORDS = [[/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*([^*])$/, 'strong'], [/(?<![*])\*([^*\s](?:[^*]*[^*\s])?)\*([^*])$/, 'em'], [/~~([^~]+)~~(.)$/, 's'], [/`([^`]+)`([^`])$/, 'code']];
        function autoFormat() {
          const r = range(), block = blockAt(r);
          if (!block || !r.collapsed || block.localName === 'pre') return;
          const above = before(block), line = LINES.find(([rule]) => block.localName === 'p' && rule.test(above.toString()));
          if (line) {
            done(true);
            const found = above.toString().match(line[0]);
            above.deleteContents();
            if (!block.textContent) { block.innerHTML = '<br>'; start(block); }
            line[1](found);
            return done();
          }
          const node = r.startContainer, text = node.nodeType === 3 ? node.nodeValue.slice(0, r.startOffset) : '';
          const word = WORDS.find(([rule]) => rule.test(text));
          if (!word) return undefined;
          done(true);
          const m = text.match(word[0]), el = document.createElement(word[1]);
          const end = node.splitText(r.startOffset - m[2].length);
          node.nodeValue = node.nodeValue.slice(0, m.index);
          el.textContent = m[1];
          end.before(el);
          select(end, m[2].length);
          return done();
        }

        document.execCommand('defaultParagraphSeparator', false, 'p');
        const COMMANDS = {
          insertParagraph: enter, historyUndo: () => travel(undo, redo), historyRedo: () => travel(redo, undo),
          formatBold: () => mark('bold'), formatItalic: () => mark('italic'), formatUnderline: () => mark('underline'),
          deleteContentBackward: () => erase(true), deleteContentForward: () => erase(false),
        };
        ed.addEventListener('beforeinput', (e) => {
          const run = !e.isComposing && range() && COMMANDS[e.inputType];
          if (!run) return;
          if (run() === false) return;
          e.preventDefault();
          if (!e.inputType.startsWith('history')) done();
        });
        ed.addEventListener('input', (e) => {
          done(/^(insertText|insertComposition|deleteContent)/.test(e.inputType));
          if (e.inputType === 'insertText' && state.format) autoFormat();
        });
        ed.addEventListener('keydown', (e) => {
          const key = e.key.toLowerCase(), li = itemOf(blockAt(range())), style = { b: 'bold', i: 'italic', u: 'underline' }[key];
          if ((e.ctrlKey || e.metaKey) && style) {
            e.preventDefault();
            mark(style);
            done();
          } else if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'y')) {
            e.preventDefault();
            if (key === 'y' || e.shiftKey) travel(redo, undo); else travel(undo, redo);
          } else if (key === 'tab' && li) {
            e.preventDefault();
            keep(() => (e.shiftKey ? lift : sink)(li));
            done();
          }
        });
        ed.addEventListener('paste', (e) => {
          e.preventDefault();
          const text = e.clipboardData.getData('text/plain'), block = blockAt(range());
          if (!state.format || !/\n|[*_`#[]/.test(text) || !block || block.localName === 'pre') { document.execCommand('insertText', false, text); return; }
          insert(toHtml(text));
        });
        ed.addEventListener('change', (e) => {
          const li = itemOf(e.target);
          if (!li) return;
          if (!ed.isContentEditable) { e.target.checked = !e.target.checked; return; }
          li.dataset.checked = String(e.target.checked);
          e.target.toggleAttribute('checked', e.target.checked);
          done();
        });
        // Whole blocks, after the one with the caret or at the end
        function insert(body) {
          const nodes = [...parse(body).childNodes], block = blockAt(range());
          let after = block || ed.lastElementChild;
          while (after.parentElement !== ed) after = after.parentElement;
          after.after(...nodes);
          if (!after.textContent && after.localName === 'p') after.remove();
          if (block) { const end = nodes[nodes.length - 1]; select(end, end.childNodes.length); }
          done();
        }
        tidy();
        last.html = ed.innerHTML;
        // Whatever changes the text, typing or Undo, the colors of its code follow
        let coloring = 0;
        const color = () => { cancelAnimationFrame(coloring); coloring = requestAnimationFrame(T.colors); };
        new MutationObserver(color).observe(ed, { childList: true, characterData: true, subtree: true });
        color();

        return {
          insert, range,
          move(run) { keep(run); done(); },
          replace(body) { ed.innerHTML = body; done(true); },
          can: () => [undo.length > 0, redo.length > 0],
          undo: () => travel(undo, redo), redo: () => travel(redo, undo),
          run(name) {
            const li = itemOf(chosen()[0]);
            if (/^(ul|ol|task)$/.test(name)) toList(name);
            else if (/^(h\d|pre|p)$/.test(name)) { if (name !== 'p' || chosen()[0].localName !== 'p') toBlock(name); }
            else if (name === 'lift' || name === 'sink') keep(() => (name === 'lift' ? lift : sink)(li));
            else mark(name);
            done();
          },
          is() {
            const block = chosen()[0], li = itemOf(block), on = (name) => document.queryCommandState(name);
            return { block: block && block.localName, list: li && kindOf(li), bold: on('bold'), italic: on('italic'), underline: on('underline'), strikeThrough: on('strikeThrough') };
          },
          count() {
            const texts = all().map((el) => el.textContent.replace(/\n$/, ''));
            return [texts.join(' ').split(/\s+/).filter(Boolean).length, texts.join('').length];
          },
        };
      }

      // ── The bar over a selection, FormattingButtons.svelte ──

      const HEADINGS = [['p', 'Text'], ['h1', 'Heading 1'], ['h2', 'Heading 2'], ['h3', 'Heading 3']];
      const BUTTONS = [['ul', 'Bullet List', 'n-bullets'], ['ol', 'Ordered List', 'n-numbers'], ['task', 'Task List', 'n-tasks'], ['bold', 'Bold', 'n-bold'], ['italic', 'Italic', 'n-italic'], ['underline', 'Underline', 'n-underline'], ['strikeThrough', 'Strikethrough', 'n-strike'], ['pre', 'Code Block', 'n-code'], ['emoji', 'Emoji', 'n-smile']];
      const ON = 'bg-base-50 dark:bg-base-700';
      function formattingBar(root, ed, text, scroller, note) {
        const bar = T.el(html`<div id="bubble-menu" class="note-bar p-0" hidden></div>`);
        let headings = false;
        const glyph = (tag) => (/^h/.test(tag) ? icon('n-' + tag, 'size-4') : html`<span class="flex size-4 items-center justify-center text-sm font-medium leading-none">T</span>`);
        const button = (name, label, body, on) => html`<button type="button" data-run="${name}" aria-label="${label}" data-tip="${label}" class="${on ? ON : ''} hover:bg-base-50 dark:hover:bg-base-700 rounded-lg p-1.5 transition-all">${icon(body, 'size-4')}</button>`;
        function draw() {
          const now = text.is(), heading = /^h/.test(now.block) ? now.block : 'p';
          T.fill(bar, html`<div class="flex gap-0.5 p-0.5 rounded-xl shadow-lg bg-base-0 text-base-800 dark:text-base-0 dark:bg-base-850 min-w-fit border border-base-100 dark:border-base-800">
            ${T.has('Comments') && html`${button('comment', 'Comment', 'annotation')}<div class="my-1 w-px bg-base-100 dark:bg-base-800" aria-hidden="true"></div>`}
            <div class="relative flex">
              <button type="button" data-run="headings" aria-label="Heading" aria-haspopup="menu" aria-expanded="${String(headings)}" class="${headings || heading !== 'p' ? ON : ''} flex items-center gap-0.5 hover:bg-base-50 dark:hover:bg-base-700 rounded-lg p-1.5 transition-all">${glyph(heading)}${icon('down', 'size-3')}</button>
              ${headings && html`<div role="menu" class="absolute start-0 top-full mt-1 z-10 flex min-w-36 flex-col gap-0.5 p-1 rounded-xl shadow-lg bg-base-0 text-base-800 dark:text-base-0 dark:bg-base-850 border border-base-100 dark:border-base-800">${HEADINGS.map(([tag, label]) => html`<button type="button" role="menuitemradio" data-run="${tag}" aria-checked="${String(tag === heading)}" class="${tag === heading ? ON : ''} flex items-center gap-2 px-2 py-1 rounded-lg text-sm hover:bg-base-50 dark:hover:bg-base-700 transition-all">${glyph(tag)} ${label}</button>`)}</div>`}
            </div>
            ${now.list && [button('lift', 'Lift List', 'n-lift'), button('sink', 'Sink List', 'n-sink')]}
            ${BUTTONS.map(([name, label, body]) => button(name, label, body, now[name] === true || now.list === name || now.block === name))}
          </div>`);
        }
        function place() {
          const r = text.range();
          if (!r || r.collapsed || document.activeElement !== ed) { bar.hidden = true; headings = false; return; }
          draw();
          bar.hidden = false;
          const at = r.getBoundingClientRect(), home = root.getBoundingClientRect();
          bar.style.left = Math.max(2, Math.min((at.left + at.right) / 2 - home.left - bar.offsetWidth / 2, home.width - bar.offsetWidth - 2)) + 'px';
          bar.style.top = (at.top - home.top > bar.offsetHeight ? at.top - home.top - bar.offsetHeight - 2 : at.bottom - home.top + 2) + 'px';
        }
        document.addEventListener('selectionchange', function moved() {
          if (ed.isConnected) place(); else document.removeEventListener('selectionchange', moved);
        });
        ed.addEventListener('blur', () => { bar.hidden = true; });
        scroller.addEventListener('scroll', () => { bar.hidden = true; });
        bar.addEventListener('mousedown', (e) => e.preventDefault());
        T.on(bar, 'click', '[data-run]', (hit) => {
          const name = hit.dataset.run;
          if (name === 'headings') { headings = !headings; draw(); return; }
          headings = false;
          if (name === 'comment') { const said = getSelection().toString(), r = text.range(); bar.hidden = true; T.comments.start('note:' + note.id, r, said); return; }
          if (name === 'emoji') {
            const r = text.range().cloneRange();
            window.__tdpMenus.show('emoji', hit, null, { onAct(act, el) {
              ed.focus();
              getSelection().removeAllRanges();
              getSelection().addRange(r);
              document.execCommand('insertText', false, el.dataset.emoji);
            } });
            return;
          }
          text.run(name);
          place();
        });
        ed.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape' || bar.hidden) return;
          e.stopPropagation();
          if (headings) { headings = false; draw(); } else bar.hidden = true;
        });
        root.append(bar);
      }

      // ── The chat about a note, folded into a pill at the bottom ──

      const PROMPTS = ['Enhance this note and update it.', 'Summarize this note.', 'Extract action items from this note.'];
      // Answers that read the note, so that they are about what is in it
      function answer(note, question, text) {
        const box = parse((pageNow(note) || note).body), words = (selector) => [...box.querySelectorAll(selector)].map((el) => el.textContent.trim()).filter(Boolean);
        const open = words('li[data-checked=false]'), ticked = words('li[data-checked=true]'), lead = words('p')[0], parts = words('h2, h3');
        const list = (items) => items.map((item) => '- ' + item).join('\n');
        if (!lead) return 'This note is still empty. Write a line or two, then ask me again.';
        const short = `**${note.title}** starts with this: ${lead}${parts.length ? `\n\nIt goes on with:\n\n${list(parts)}` : ''}${open.length ? `\n\nOf its tasks, ${ticked.length} are done and ${open.length} are open.` : ''}`;
        if (/enhance|improve|update/i.test(question) && !note.readOnly) {
          text.append(toHtml(`## Summary\n\n${lead}${open.length ? `\n\n${open.map((item) => '- [ ] ' + item).join('\n')}` : ''}`));
          return 'I put a short **Summary** at the end of the note. The rest is as you wrote it, and undo takes it out again.';
        }
        if (/open|action|task|to.?do|left|next|missing/i.test(question)) return open.length ? `Still open in this note:\n\n${list(open)}` : 'Nothing is left open in this note.';
        if (/summar|short|about|what/i.test(question)) return short;
        return `I can only see this note. ${short}`;
      }

      function noteChat(root, note, text) {
        const chat = note.chat || (note.chat = { open: false, said: [], model: 'Preview Model' });
        const box = T.el(html`<div class="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col"><div data-fade></div><div class="relative flex justify-center"><div role="presentation" data-pane>
          <button type="button" data-pill class="pointer-events-auto absolute bottom-3.5 left-1/2 z-10 flex h-6 w-32 -translate-x-1/2 items-center justify-center rounded-full bg-base-100/70 text-base-500 backdrop-blur-sm transition hover:text-base-800 dark:bg-base-800/60 dark:text-base-400 dark:hover:text-base-100">${icon('n-spark', 'size-3')}<span class="sr-only">Chat</span></button>
          <div data-body class="flex min-h-0 flex-1 flex-col transition-[opacity,translate,visibility] duration-200"><div data-talk class="contents"></div><div data-input class="pb-[max(0.5rem,calc(env(safe-area-inset-bottom)/2))] z-10"></div></div>
        </div></div></div>`);
        const [fade, pane, pill, body, talk] = ['fade', 'pane', 'pill', 'body', 'talk'].map((name) => box.querySelector(`[data-${name}]`));
        let hovered = false, engaged = false;
        const title = () => (chat.said.length ? chat.said[0].text : 'Chat');
        const ACTION = 'visible inline-flex size-7 shrink-0 items-center justify-center p-1.5 hover:bg-base-1000/5 dark:hover:bg-base-0/5 rounded-lg dark:hover:text-base-400 hover:text-base-600 transition';

        // A chat has the text of an item right in it, without the editor's paragraph
        const spoken = (md) => toHtml(md).replace(/<li><p>(.*?)<\/p>/g, '<li>$1');
        function message(said, i) {
          if (said.me) return html`<div role="listitem" class="flex flex-col justify-between px-3.5 mb-3 w-full max-w-[58rem] mx-auto rounded-lg group message-listitem"><div class="flex w-full user-message group"><div class="flex-auto w-0 max-w-full ps-1"><div class="chat-user w-full min-w-full">${raw(said.files || '')}${said.text && html`<div class="bubble-row flex justify-end pb-1"><div class="rounded-3xl max-w-[90%] px-4 py-1.5 bg-base-50 dark:bg-base-850"><div class="markdown-prose msg-text"><p dir="auto">${said.text.split('\n').map((line, n) => html`${n ? raw('<br>') : ''}${line}`)}</p></div></div></div>`}</div></div></div></div>`;
          return html`<div role="listitem" aria-live="polite" class="flex flex-col justify-between px-3.5 mb-3 w-full max-w-[58rem] mx-auto rounded-lg group message-listitem"><div class="flex w-full">
            <div class="shrink-0 ltr:mr-2 rtl:ml-2 hidden @lg:flex mt-0.5"><img alt="" draggable="false" src="${document.querySelector('.brand-dot img').src}" class="size-6 assistant-message-profile-image rounded-lg! object-cover rounded-2xl"></div>
            <div class="flex-auto w-0 ps-1 relative">
              <h3 class="self-center text-[0.90625rem] font-normal line-clamp-1 flex gap-1 items-center"><span class="line-clamp-1 text-base-1000 dark:text-base-0">${T.who(said.by)}</span></h3>
              <div class="chat-assistant w-full min-w-full"><div class="w-full flex flex-col relative"><div class="markdown-prose msg-text" data-said="${i}">${raw(spoken(said.text))}</div></div></div>
              <div data-actions class="flex items-center justify-start overflow-x-auto whitespace-nowrap buttons text-base-600/80 dark:text-base-500/70 mt-0.5">
                ${!note.readOnly && html`<button type="button" data-insert="${i}" aria-label="Insert into note" data-tip="Insert into note" class="${ACTION}">${icon('n-insert', 'size-4')}</button>`}
                <button type="button" data-copy aria-label="Copy" data-tip="Copy" class="${ACTION} copy-response-button">${icon('n-copied', 'size-4')}</button>
              </div>
            </div>
          </div></div>`;
        }
        function talked() {
          if (chat.said.length) return html`<div class="pb-2.5 flex flex-col justify-between w-full flex-auto overflow-auto h-0 max-w-full z-10 scrollbar-hidden px-2" id="note-messages-${note.id}" data-scroll><div class="w-full pt-4">${chat.said.map(message)}</div></div>`;
          return html`<div class="flex min-h-20 flex-1 flex-col overflow-y-auto px-5 pb-8"><div class="mt-auto w-full"><div class="mb-2 text-[0.75rem] text-base-300 dark:text-base-700">Suggested prompts</div><div class="flex flex-col">${PROMPTS.map((prompt) => html`<button type="button" data-prompt class="flex min-h-8 w-full items-center justify-between py-1 text-start text-[0.8125rem] leading-5 text-base-500 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300"><span class="min-w-0 truncate">${prompt}</span></button>`)}</div></div></div>`;
        }
        function draw() {
          fade.className = `${chat.open ? 'inset-x-0 bottom-0 h-36' : 'inset-0 transition-opacity duration-200'} absolute bg-linear-to-t from-base-0 from-40% to-transparent dark:from-base-900`;
          pane.className = `relative flex w-full max-w-3xl flex-col rounded-t-3xl border border-b-0 ${chat.open ? 'h-[min(60dvh,36rem)] border-base-100/40 bg-base-0 pt-1.5 dark:border-base-800/25 dark:bg-base-900' : 'border-transparent pt-8'}`;
          T.fill(talk, chat.open
            ? html`<div class="h-8 shrink-0 flex items-center justify-between gap-2 border-b border-base-50/80 pb-1 text-base-700 dark:border-base-850/40 dark:text-base-200 px-4"><span class="min-w-0 truncate text-[0.8125rem] font-normal text-base-600 dark:text-base-300">${title()}</span><button type="button" data-fold aria-label="Collapse" class="rounded-md py-1 text-base-500 transition hover:text-base-900 dark:hover:text-base-0 px-0">${icon('down', 'size-4')}</button></div><div id="chat-pane" class="flex min-h-0 flex-col flex-auto z-10 w-full @container overflow-auto">${talked()}</div>`
            : html`<button type="button" data-fold aria-expanded="false" class="mb-0.5 ms-3 flex max-w-full items-center gap-1 self-start rounded-lg px-1.5 py-0.5 text-xs text-base-500 transition hover:text-base-800 dark:text-base-400 dark:hover:text-base-100">${icon('up', 'size-3 shrink-0')}<span class="truncate">${title()}</span><span class="sr-only">Expand</span></button>`);
          toEnd();
          fold();
        }
        const toEnd = () => { const scroll = talk.querySelector('[data-scroll]'); if (scroll) scroll.scrollTop = scroll.scrollHeight; };
        const toggle = (el, names, on) => names.split(' ').forEach((name) => el.classList.toggle(name, on));
        function fold() {
          const open = hovered || engaged || chat.open;
          pill.hidden = open;
          toggle(pill, 'invisible', open);
          toggle(pane, 'pointer-events-auto', open);
          toggle(body, 'invisible translate-y-2 opacity-0', !open);
          toggle(fade, 'opacity-0', !open);
        }
        function send(words, { files, model } = {}) {
          const reply = { by: model || chat.model, text: answer(note, words, text) };
          chat.said.push({ me: true, text: words, files }, reply);
          chat.open = true;
          draw();
          T.save();
          const prose = talk.querySelector(`[data-said="${chat.said.length - 1}"]`), actions = prose.closest('.message-listitem').querySelector('[data-actions]');
          const parts = reply.text.split(/(?<=\s)/), { reply: say } = window.__tdpChat;
          let shown = 0;
          prose.textContent = '';
          actions.hidden = true;
          // The box shows Stop until this is over, and Stop keeps what is there by then
          function over() { prose.innerHTML = spoken(reply.text); actions.hidden = false; toEnd(); }
          function tick() {
            shown += 2;
            if (shown >= parts.length || !prose.isConnected) { over(); say(talk, null); return; }
            prose.innerHTML = spoken(parts.slice(0, shown).join(''));
            toEnd();
            talk.tdpReply.timer = setTimeout(tick, 40);
          }
          say(talk, { timer: setTimeout(tick, 40), keep() { reply.text = parts.slice(0, shown).join(''); over(); T.save(); } });
        }

        const hover = (over) => { if (over !== hovered) { hovered = over; fold(); } };
        root.addEventListener('pointermove', (e) => hover(box.contains(e.target)));
        root.addEventListener('pointerleave', () => hover(false));
        box.addEventListener('focusin', () => { engaged = true; fold(); });
        root.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) { engaged = false; fold(); } });
        T.on(box, 'click', '[data-pill]', () => { engaged = true; fold(); input.edit.focus({ preventScroll: true }); });
        T.on(box, 'click', '[data-fold]', () => { chat.open = !chat.open; engaged = true; draw(); T.save(); });
        T.on(box, 'click', '[data-prompt]', (hit) => input.say(hit.textContent));
        T.on(box, 'click', '[data-insert]', (hit) => text.append(toHtml(chat.said[hit.dataset.insert].text)));
        T.on(box, 'click', '[data-copy]', () => T.toast('Copying to clipboard was successful!'));
        root.append(box);
        // The box of every chat, from composer.js
        const input = T.messageBox(box.querySelector('[data-input]'), 'note-chat-input-' + note.id, {
          note: true, side: true, list: talk, key: () => (chat.said.length ? note.id : ''), draft: () => 'note:' + note.id, send,
          model: { now: () => chat.model, pick(name) { chat.model = name; T.save(); } },
        });
        draw();
      }

      // ── The pages of a note, and what stands beside its text ──

      // A link to one page of a note is /notes/start?page=main
      function follow(href) {
        const [, id, page] = /^\/notes\/([^?#]+)\?page=(.+)$/.exec(href) || [], note = id && noteOf(id);
        if (!note) { T.go(href.replace(/^(\/notes\/[^?#]+)\?.*$/, '$1')); return; }
        note.page = decodeURIComponent(page);
        T.open('library', { note: id }, id);
      }
      function caretAt(x, y) {
        const p = document.caretPositionFromPoint ? document.caretPositionFromPoint(x, y) : document.caretRangeFromPoint(x, y);
        return p && { node: p.offsetNode || p.startContainer, offset: p.offset === undefined ? p.startOffset : p.offset };
      }
      function pickPictures(take) {
        const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', multiple: true });
        input.addEventListener('change', () => take([...input.files]));
        input.click();
      }
      // It stays in the page, so a large one is kept smaller
      async function smaller(file) {
        const url = URL.createObjectURL(file), picture = new Image();
        picture.src = url;
        await picture.decode().catch(() => {});
        URL.revokeObjectURL(url);
        const k = Math.min(1, 1000 / Math.max(picture.naturalWidth, picture.naturalHeight, 1)), sheet = Object.assign(document.createElement('canvas'), { width: Math.max(1, picture.naturalWidth * k), height: Math.max(1, picture.naturalHeight * k) });
        sheet.getContext('2d').drawImage(picture, 0, 0, sheet.width, sheet.height);
        return sheet.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png');
      }

      // Where a page lands, as pageDropMove in notes/utils.ts has it. False where it can't go
      function branch(note, id) { const list = [id]; for (let i = 0; i < list.length; i++) (note.pages || []).forEach((page) => { if (page.parent === list[i]) list.push(page.id); }); return list; }
      function movePage(note, id, target, position, test) {
        if (id === 'main' || branch(note, id).includes(target) || (target === 'main' && position === 'before')) return false;
        if (test) return true;
        const page = note.pages.find((one) => one.id === id), at = note.pages.find((one) => one.id === target);
        note.pages = note.pages.filter((one) => one !== page);
        page.parent = position === 'inside' ? target : at ? at.parent : '';
        if (position === 'inside') note.pages.push(page);
        else note.pages.splice(at ? note.pages.indexOf(at) + (position === 'after' ? 1 : 0) : 0, 0, page);
        return true;
      }

      // NotePanel.svelte, NoteTabs.svelte and NoteSidePanel.svelte
      function notePanel(box, note, { cur, can, ed, text, tab, sayPage, toggle }) {
        const now = cur === note ? 'main' : cur.id, look = state.panel, SMALL = 'flex size-5 shrink-0 items-center justify-center rounded-lg text-base-500 hover:text-base-900 dark:hover:text-base-0', ROW = 'flex w-full min-w-0 items-start gap-2 rounded-lg px-2 py-1 text-start text-[0.8125rem] text-base-700 transition hover:text-base-1000 dark:text-base-300 dark:hover:text-base-0';
        const pageOf = (id) => pagesOf(note).find((page) => page.id === id);
        const reveal = (id) => { for (let page = pageOf(id); page && page.parent; page = pageOf(page.parent)) look.folded = look.folded.filter((f) => f !== page.parent); };
        const focusRow = (id) => { const row = tabs[note.id].view.querySelector(`#note-page-tab-${id}`); if (row) row.focus(); };
        let renaming = '', carried = null, target = null;
        function go(id, focus) {
          if (id === now) { if (focus) focusRow(id); return; }
          note.page = id;
          reveal(id);
          T.redraw(tab);
          if (focus) focusRow(id);
        }
        const heads = () => [...ed.querySelectorAll('h1, h2, h3')];

        function tree() {
          const rows = treeOf(note, look.folded), active = rows.some((r) => r.page.id === now) ? now : 'main';
          return html`<div class="min-h-0 flex-1 overflow-y-auto px-2 pb-2"><div role="tree" aria-label="Pages" data-tree>${rows.map(({ page, depth, kids, path, position, siblings }) => {
            const is = page.id === now, folded = look.folded.includes(page.id), quiet = is ? '' : 'sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100';
            return html`<div data-page-id="${page.id}"${target && target.id === page.id ? html` data-drop-position="${target.position}"` : ''} style="margin-inline-start: ${Math.min(depth, 6) * 12}px" class="page-row group relative flex items-center rounded-xl px-1 text-base-800 dark:text-base-200 transition ${is ? 'bg-base-50/60 dark:bg-base-800/60' : 'hover:bg-base-50/60 dark:hover:bg-base-800/60'}">
              ${kids ? html`<button type="button" data-fold-page class="flex size-5 shrink-0 items-center justify-center rounded text-base-400 hover:text-base-700 dark:hover:text-base-200" aria-label="${folded ? 'Expand' : 'Collapse'} ${page.title}" aria-expanded="${String(!folded)}">${icon(folded ? 'right' : 'down', 'size-3')}</button>` : html`<span class="size-5 shrink-0" aria-hidden="true"></span>`}
              ${renaming === page.id ? html`<input data-page-name maxlength="200" value="${page.title}" aria-label="Page title" class="h-[1.6875rem] min-w-0 flex-1 border-0 bg-transparent px-1 py-0 text-[0.8125rem] leading-5 font-normal outline-hidden focus:ring-0">`
                : html`<button type="button" id="note-page-tab-${page.id}" role="treeitem" aria-level="${depth + 1}" aria-posinset="${position}" aria-setsize="${siblings}" aria-selected="${String(is)}" tabindex="${page.id === active ? 0 : -1}" title="${path}" class="flex min-w-0 flex-1 items-center h-[1.6875rem] rounded-xl px-1 text-start text-[0.8125rem] leading-5 font-normal"><span class="truncate">${page.title}</span></button>`}
              ${can && html`<button type="button" data-add-under class="${SMALL} ${quiet}" aria-label="Add subpage to ${page.title}" title="Add subpage">${icon('plus', 'size-3.5')}</button>`}
              <button type="button" data-page-menu class="${SMALL} ${quiet} aria-expanded:opacity-100 hover:bg-base-1000/5 dark:hover:bg-base-0/5" aria-label="Page menu">${icon('n-dots', 'size-3.5')}</button>
            </div>`;
          })}</div>${can && html`<button type="button" data-add-page class="mt-1 flex h-[1.6875rem] w-full items-center rounded-xl px-7 text-start text-[0.8125rem] text-base-500 hover:bg-base-50/60 hover:text-base-900 dark:hover:bg-base-800/60 dark:hover:text-base-100 transition disabled:opacity-40">Add page</button>`}</div>`;
        }
        const none = (what) => html`<p class="px-2 py-1 text-xs text-base-500">${what}</p>`;
        const outline = () => { const list = heads(); return list.length ? html`<ul aria-label="Outline">${list.map((h, i) => html`<li data-head="${i}" draggable="${String(can)}"><button type="button" class="${ROW}" style="padding-inline-start: ${0.5 + (h.localName[1] - 1) * 0.75}rem"><span class="truncate">${h.textContent.trim() || 'Untitled'}</span></button></li>`)}</ul>` : none('No headings'); };
        function links() {
          const back = state.notes.flatMap((other) => pagesOf(other).flatMap((page) => [...parse(page.body).querySelectorAll('a[href^="/notes/"]')].filter((a) => {
            const [id, to = 'main'] = a.getAttribute('href').slice(7).split('?page=');
            return id === note.id && to === now && !(other === note && page.id === now);
          }).map((a) => ({ to: `/notes/${other.id}?page=${page.id}`, title: page.id === 'main' ? other.title : `${other.title} › ${page.title}`, words: (a.closest('li, p, h1, h2, h3, td') || a.parentElement).textContent.trim() }))));
          const out = [...ed.querySelectorAll('a[href^="/notes/"]')].map((a) => { const [id, page] = a.getAttribute('href').slice(7).split('?page='), to = noteOf(id), under = to && page && pagesOf(to).find((p) => p.id === page); return { to: a.getAttribute('href'), title: to ? (to === note && under ? under.title : to.title) : id, gone: !to }; });
          return html`<section class="mb-3"><h3 class="px-2 pt-1 pb-0.5 text-[0.6875rem] text-base-500">Backlinks</h3>${back.length ? back.map((l) => html`<button type="button" data-to="${l.to}" class="${ROW}"><div class="min-w-0 flex-1"><div class="truncate">${l.title}</div>${l.words && html`<div class="line-clamp-2 text-xs text-base-500">${l.words}</div>`}</div></button>`) : none('No backlinks')}</section>
            <section><h3 class="px-2 pt-1 pb-0.5 text-[0.6875rem] text-base-500">Outgoing links</h3>${out.length ? out.map((l) => html`<button type="button" data-to="${l.to}" class="${ROW}"><span class="min-w-0 flex-1 truncate ${l.gone ? 'text-base-500 line-through' : ''}">${l.title}</span></button>`) : none('No outgoing links')}</section>`;
        }
        function draw() {
          toggle.setAttribute('aria-expanded', String(look.open));
          box.hidden = !look.open;
          if (!look.open) return;
          box.style.width = look.width + 'px';
          const scrolled = box.querySelector('.overflow-y-auto'), top = scrolled ? scrolled.scrollTop : 0;
          T.fill(box, html`<section id="note-tabs-panel" aria-label="Pages" class="flex h-full min-h-0 flex-col"><div class="flex h-8 shrink-0 items-center justify-between px-3 text-xs text-base-500"><div role="tablist" class="flex items-center gap-2.5">${[['pages', 'Pages'], ['outline', 'Outline'], ['links', 'Links']].map(([id, label]) => html`<button type="button" role="tab" data-panel-view="${id}" aria-selected="${String(look.view === id)}" class="transition ${look.view === id ? 'text-base-900 dark:text-base-100' : 'hover:text-base-800 dark:hover:text-base-200'}">${label}</button>`)}</div><button type="button" data-close-panel class="flex size-5 items-center justify-center rounded-lg hover:text-base-900 dark:hover:text-base-0" aria-label="Close pages">${icon('x', 'size-3.5')}</button></div>
            ${look.view === 'pages' ? tree() : html`<div class="min-h-0 flex-1 overflow-y-auto px-1 pb-4">${look.view === 'outline' ? outline() : links()}</div>`}</section><div class="note-divider" role="separator" aria-orientation="vertical" aria-label="Resize panel" tabindex="0"></div>`);
          box.querySelector('.overflow-y-auto').scrollTop = top;
        }
        // What was done to the pages shows in both the panel and the text beside it
        function done(id) {
          note.at = Date.now();
          T.save();
          if (id && id !== now) go(id); else { sayPage(); draw(); }
        }
        function rename(id) {
          renaming = id;
          draw();
          const field = box.querySelector('[data-page-name]');
          let over = false;
          const finish = (keep) => {
            if (over) return;
            over = true;
            renaming = '';
            const name = field.value.trim(), page = (note.pages || []).find((one) => one.id === id);
            if (keep && name && name !== pageOf(id).title) { if (page) page.title = name; else note.first = name; }
            done();
          };
          field.focus();
          field.select();
          field.addEventListener('blur', () => finish(true));
          field.addEventListener('keydown', (e) => { if (e.isComposing || !/^(Enter|Escape)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); finish(e.key === 'Enter'); });
        }
        function add(parent) {
          const titles = pagesOf(note).map((page) => page.title), id = 'p' + state.next++;
          let n = titles.length + 1;
          while (titles.includes('Page ' + n)) n++;
          note.pages = [...(note.pages || []), { id, title: 'Page ' + n, parent, body: '<p><br></p>', at: Date.now() }];
          look.folded = look.folded.filter((f) => f !== parent);
          T.save();
          go(id);
          tabs[note.id].renamePage(id);
        }
        tab.renamePage = rename;
        const actions = (id, button) => {
          const page = pageOf(id), siblings = (note.pages || []).filter((p) => p.parent === page.parent), i = siblings.findIndex((p) => p.id === id), md = () => toMd(parse(page.body)), name = id === 'main' ? note.title : `${note.title} - ${page.title}`;
          T.menu(button, [
            ...(can ? [{ label: 'Add subpage', run: () => add(id) }, { label: 'Rename page', run: () => rename(id) }] : []),
            ...(can && id !== 'main' ? ['-', { label: 'Move up', off: i === 0, run: () => { movePage(note, id, siblings[i - 1].id, 'before'); done(); } }, { label: 'Move down', off: i === siblings.length - 1, run: () => { movePage(note, id, siblings[i + 1].id, 'after'); done(); } }, { label: 'Move page…', run: () => moveUnder(id) }] : []),
            ...(can ? ['-'] : []),
            { label: 'Copy page link', run: () => T.copy(`/notes/${note.id}?page=${id}`, 'Copied link to clipboard') }, '-',
            { label: 'Download page (.md)', run: () => download(name + '.md', T.exports.links(md()), 'text/markdown') }, { label: 'Download page (.txt)', run: () => download(name + '.txt', T.exports.links(md())) }, { label: 'Download page (.pdf)', run: () => pdf(name, md(), page.body) },
            ...(can && id !== 'main' ? ['-', { label: 'Delete page', run: () => T.confirm('Delete page?', `Delete "${page.title}"? This cannot be undone.${note.pages.some((p) => p.parent === id) ? ' Its subpages will be kept and moved up one level.' : ''}`, () => {
              note.pages.forEach((p) => { if (p.parent === id) p.parent = page.parent; });
              note.pages = note.pages.filter((p) => p.id !== id);
              if (now === id) go(page.parent || 'main'); else done();
            }) }] : []),
          ], { align: 'start', cls: 'w-48' });
        };
        function moveUnder(id) {
          const own = branch(note, id), page = pageOf(id), list = [['', 'Top level'], ...treeOf(note).filter((r) => !own.includes(r.page.id)).map((r) => [r.page.id, r.path])];
          const m = T.modal(html`<div class="m-auto max-w-full w-[30rem] mx-2 shadow-3xl min-h-fit bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="px-6 py-5 dark:text-base-100"><div class="mb-2 text-lg">Move page</div><div class="text-sm text-base-500">Choose a parent page. Subpages move with this page.</div>
            <label class="block mt-3 text-sm"><span>Parent page</span><select class="w-full mt-2 rounded-lg py-2 px-4 text-sm dark:text-base-300 dark:bg-base-900 outline-hidden">${list.map(([value, label]) => html`<option value="${value}"${value === page.parent ? raw(' selected') : ''}>${label}</option>`)}</select></label>
            <div class="mt-6 flex justify-end gap-2 text-sm"><button type="button" data-close class="flex h-7 items-center rounded-lg px-2.5 text-xs text-base-600 transition hover:bg-base-100 dark:text-base-400 dark:hover:bg-base-850">Cancel</button><button type="button" data-yes class="flex h-7 items-center rounded-lg bg-base-900 px-2.5 text-xs text-base-0 transition hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0">Move</button></div></div></div>`);
          m.setAttribute('aria-label', 'Move page');
          T.on(m, 'click', '[data-close]', T.closeModal);
          T.on(m, 'click', '[data-yes]', () => {
            const to = m.querySelector('select').value, moved = note.pages.find((p) => p.id === id);
            T.closeModal();
            if (to === moved.parent) return;
            moved.parent = to;
            note.pages = [...note.pages.filter((p) => p !== moved), moved];
            reveal(id);
            done();
          });
        }

        T.on(box, 'click', '[data-panel-view]', (b) => { look.view = b.dataset.panelView; draw(); T.save(); });
        T.on(box, 'click', '[data-close-panel]', () => { look.open = false; draw(); T.save(); toggle.focus(); });
        const idOf = (e) => e.closest('[data-page-id]').dataset.pageId;
        T.on(box, 'click', '[data-fold-page]', (b) => { const id = idOf(b); look.folded = look.folded.includes(id) ? look.folded.filter((f) => f !== id) : [...look.folded, id]; draw(); T.save(); });
        T.on(box, 'click', '[data-add-under]', (b) => add(idOf(b)));
        T.on(box, 'click', '[data-add-page]', () => add(''));
        T.on(box, 'click', '[data-page-menu]', (b) => actions(idOf(b), b));
        T.on(box, 'click', '[role="treeitem"]', (b) => { if (!carried) go(idOf(b)); });
        T.on(box, 'keydown', '[role="treeitem"]', (b, e) => {
          const id = idOf(b), rows = treeOf(note, look.folded), i = rows.findIndex((r) => r.page.id === id), folded = look.folded.includes(id);
          const fold = () => { look.folded = folded ? look.folded.filter((f) => f !== id) : [...look.folded, id]; draw(); focusRow(id); };
          let to;
          if (e.key === 'ArrowRight') { if (rows[i].kids && folded) fold(); else if (rows[i].kids) to = rows[i + 1].page.id; } else if (e.key === 'ArrowLeft') { if (rows[i].kids && !folded) fold(); else to = rows[i].page.parent; } else {
            const next = { ArrowDown: Math.min(i + 1, rows.length - 1), ArrowUp: Math.max(i - 1, 0), Home: 0, End: rows.length - 1 }[e.key];
            if (next === undefined) return;
            to = rows[next].page.id;
          }
          e.preventDefault();
          e.stopPropagation();
          if (to) go(to, true);
        });
        // A page is dragged between the others, into one, or over the text, where a link to it stays
        box.addEventListener('pointerdown', (e) => {
          const row = e.button || !can ? null : e.target.closest('[role="treeitem"]');
          if (!row) return;
          const id = idOf(row), line = row.closest('[data-page-id]'), from = line.getBoundingClientRect();
          let ghost = null;
          const mark = (next) => {
            if ((next && next.id) === (target && target.id) && (next && next.position) === (target && target.position)) return;
            target = next;
            box.querySelectorAll('[data-page-id]').forEach((r) => { if (next && r.dataset.pageId === next.id) r.dataset.dropPosition = next.position; else delete r.dataset.dropPosition; });
          };
          const move = (ev) => {
            if (!ghost) {
              if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 4) return;
              carried = id;
              ghost = line.cloneNode(true);
              ghost.removeAttribute('data-page-id');
              ghost.classList.add('owui', 'page-ghost');
              ghost.style.cssText = `width:${from.width}px;`;
              document.body.append(ghost);
              line.classList.add('opacity-40');
              getSelection().removeAllRanges();
            }
            ev.preventDefault();
            ghost.style.left = from.left + ev.clientX - e.clientX + 'px';
            ghost.style.top = from.top + ev.clientY - e.clientY + 'px';
            const hit = document.elementFromPoint(ev.clientX, ev.clientY), over = hit && hit.closest('[data-page-id]');
            if (!over || !box.contains(over)) { mark(null); return; }
            const r = over.getBoundingClientRect(), part = (ev.clientY - r.top) / r.height, position = part < 0.25 ? 'before' : part > 0.75 ? 'after' : 'inside';
            mark(movePage(note, id, over.dataset.pageId, position, true) ? { id: over.dataset.pageId, position } : null);
          };
          const end = (ev) => {
            ['pointermove', 'pointerup', 'pointercancel', 'keydown'].forEach((type) => window.removeEventListener(type, type === 'pointermove' ? move : end, true));
            if (ev.type === 'keydown' && ev.key !== 'Escape') { window.addEventListener('pointermove', move, true); ['pointerup', 'pointercancel', 'keydown'].forEach((type) => window.addEventListener(type, end, true)); return; }
            if (!ghost) return;
            ghost.remove();
            line.classList.remove('opacity-40');
            const to = target, hit = ev.type === 'pointerup' && document.elementFromPoint(ev.clientX, ev.clientY);
            mark(null);
            setTimeout(() => { carried = null; });
            if (hit && ed.contains(hit)) {
              const spot = caretAt(ev.clientX, ev.clientY);
              ed.focus({ preventScroll: true });
              if (spot && ed.contains(spot.node)) getSelection().setBaseAndExtent(spot.node, spot.offset, spot.node, spot.offset);
              document.execCommand('insertHTML', false, `<a href="/notes/${note.id}?page=${id}">${T.esc(pageOf(id).title)}</a>`);
            } else if (ev.type === 'pointerup' && to && movePage(note, id, to.id, to.position)) {
              if (to.position === 'inside') look.folded = look.folded.filter((f) => f !== to.id);
              done();
            }
          };
          window.addEventListener('pointermove', move, true);
          ['pointerup', 'pointercancel', 'keydown'].forEach((type) => window.addEventListener(type, end, true));
        });

        // The outline: a click goes there, a drag takes the whole part along
        // A heading that one sees already stays where it is
        const isInView = (h) => { let around = h.parentElement; while (around && !(/auto|scroll/.test(getComputedStyle(around).overflowY) && around.scrollHeight > around.clientHeight)) around = around.parentElement; if (!around) return true; const a = h.getBoundingClientRect(), b = around.getBoundingClientRect(); return a.top >= b.top && a.bottom <= b.bottom; };
        T.on(box, 'click', '[data-head]', (li) => { const h = heads()[li.dataset.head]; if (!isInView(h)) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (can) { ed.focus({ preventScroll: true }); getSelection().collapse(h, 0); } });
        let head = null;
        T.on(box, 'dragstart', '[data-head]', (li, e) => { head = Number(li.dataset.head); e.dataTransfer.setData('text/plain', li.textContent.trim()); e.dataTransfer.effectAllowed = 'move'; });
        T.on(box, 'dragover', '[data-head]', (li, e) => { if (head !== null) e.preventDefault(); });
        T.on(box, 'dragend', '[data-head]', () => { head = null; });
        T.on(box, 'drop', '[data-head]', (li, e) => {
          if (head === null) return;
          e.preventDefault();
          const list = heads(), from = list[head], to = list[li.dataset.head];
          head = null;
          if (from === to || from.parentElement !== ed || to.parentElement !== ed) return;
          const part = [from];
          for (let next = from.nextElementSibling; next && !(/^h[1-3]$/.test(next.localName) && next.localName <= from.localName); next = next.nextElementSibling) part.push(next);
          if (part.includes(to)) return;
          text.move(() => to.before(...part));
        });
        T.on(box, 'click', '[data-to]', (b) => follow(b.dataset.to));

        const resize = (to) => { look.width = Math.max(180, Math.min(to, box.parentElement.clientWidth - 360)); box.style.width = look.width + 'px'; };
        T.on(box, 'pointerdown', '.note-divider', (bar, e) => {
          e.preventDefault();
          bar.setPointerCapture(e.pointerId);
          const was = look.width, move = (ev) => resize(was + ev.clientX - e.clientX);
          bar.addEventListener('pointermove', move);
          bar.addEventListener('pointerup', () => { bar.removeEventListener('pointermove', move); T.save(); }, { once: true });
        });
        T.on(box, 'keydown', '.note-divider', (bar, e) => { const by = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (by) { e.preventDefault(); resize(look.width + by); T.save(); } });
        return { draw };
      }

      // NoteProperties.svelte
      function properties(box, note, can) {
        const TYPES = { text: ['Text', 'b-text'], list: ['List', 'n-bullets'], number: ['Number', 'n-hash'], checkbox: ['Checkbox', 'n-tasks'], date: ['Date', 'calendar'], datetime: ['Date & time', 'calendar'] };
        const NAME = 'flex w-28 shrink-0 items-center gap-1.5 text-base-500 dark:text-base-400', VALUE = 'min-w-0 flex-1 truncate text-base-800 group-hover:text-base-1000 dark:text-base-100 dark:group-hover:text-base-0';
        let adding = false;
        const list = () => note.props || (note.props = []), change = () => { note.at = Date.now(); T.save(); draw(); };
        const empty = (v) => v === null || v === '' || (Array.isArray(v) && !v.length);
        const convert = (v, type) => (type === 'list' ? Array.isArray(v) ? v : v ? [String(v)] : [] : type === 'checkbox' ? v === true || v === 'true' : type === 'number' ? (empty(v) || Number.isNaN(Number(v)) ? null : Number(v)) : Array.isArray(v) ? v.join(', ') : v === null || v === false ? '' : String(v));
        function value(p) {
          if (p.type === 'checkbox') return html`<div class="flex h-full items-center"><button type="button" role="checkbox" data-tick aria-label="${p.name}" aria-checked="${String(!!p.value)}"${can ? '' : raw(' disabled')} class="flex size-3.5 items-center justify-center rounded border ${p.value ? 'border-base-1000 bg-base-1000 text-base-0 dark:border-base-0 dark:bg-base-0 dark:text-base-1000' : 'border-base-300 dark:border-base-600'}">${p.value ? icon('check', 'size-2.5') : ''}</button></div>`;
          if (p.type === 'date') return html`<button type="button" data-day-of class="flex h-full min-w-0 flex-1 items-center text-start" aria-label="${p.name}"${can ? '' : raw(' disabled')}><span class="${VALUE} ${p.value ? '' : 'text-base-400! dark:text-base-500!'}">${p.value ? T.sayDate(p.value) : 'Empty'}</span></button>`;
          if (!can) return html`<span class="${VALUE}">${empty(p.value) ? 'Empty' : [].concat(p.value).join(', ')}</span>`;
          return html`<input type="${{ number: 'number', datetime: 'datetime-local' }[p.type] || 'text'}" value="${empty(p.value) ? '' : [].concat(p.value).join(', ')}" placeholder="Empty" aria-label="${p.name}" class="${VALUE} h-full bg-transparent outline-hidden placeholder:text-base-400 dark:placeholder:text-base-500 dark:scheme-dark">`;
        }
        function draw() {
          const now = list(), folded = state.propsFolded;
          T.fill(box, now.length || adding ? html`<div class="mt-1 -mb-1 flex flex-col" role="group" aria-label="Properties"><button type="button" data-fold-props class="flex h-6 w-fit items-center gap-1 ps-0.5 text-xs text-base-500 transition-colors hover:text-base-900 dark:text-base-400 dark:hover:text-base-0" aria-expanded="${String(!folded)}">Properties ${folded ? html`<span class="tabular-nums text-base-400 dark:text-base-500">${now.length}</span>` : ''}${icon(folded ? 'right' : 'down', 'size-2.5 shrink-0')}</button>
            ${folded ? '' : html`<div class="flex flex-col ps-3">${now.map((p, i) => html`<div data-prop="${i}" class="group flex h-6 w-full min-w-0 items-center gap-2 text-start text-xs transition-colors"><button type="button" data-prop-menu class="${NAME} transition-colors hover:text-base-900 dark:hover:text-base-0" title="${TYPES[p.type][0]}" aria-label="Type of ${p.name}"${can ? '' : raw(' disabled')}>${icon(TYPES[p.type][1], 'size-3.5 shrink-0')}<span class="truncate">${p.name}</span></button>${value(p)}</div>`)}
              ${adding ? html`<input data-new-prop class="h-6 w-48 bg-transparent text-xs outline-hidden placeholder:text-base-400 dark:placeholder:text-base-500" placeholder="Property name" aria-label="Property name">` : can && html`<button type="button" data-add-prop class="flex h-6 w-fit items-center gap-1.5 text-xs text-base-400 transition-colors hover:text-base-900 dark:text-base-500 dark:hover:text-base-0">${icon('plus', 'size-3.5 shrink-0')}<span>Add property</span></button>`}</div>`}</div>` : '');
          const field = box.querySelector('[data-new-prop]');
          if (!field) return;
          const finish = (keep) => {
            if (!adding) return;
            adding = false;
            const name = field.value.trim(), type = /^(aliases|tags)$/.test(name) ? 'list' : (state.notes.flatMap((n) => n.props || []).find((p) => p.name === name) || { type: 'text' }).type;
            if (keep && name && !list().some((p) => p.name === name)) { list().push({ name, type, value: convert('', type) }); change(); } else draw();
          };
          field.addEventListener('blur', () => finish(true));
          field.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(e.key === 'Enter'); } });
        }
        const at = (e) => list()[e.closest('[data-prop]').dataset.prop];
        const add = () => { state.propsFolded = false; adding = true; draw(); box.querySelector('[data-new-prop]').focus(); };
        T.on(box, 'click', '[data-fold-props]', () => { state.propsFolded = !state.propsFolded; T.save(); draw(); });
        T.on(box, 'click', '[data-add-prop]', add);
        T.on(box, 'click', '[data-tick]', (b) => { const p = at(b); p.value = !p.value; change(); });
        T.on(box, 'click', '[data-day-of]', (b) => { const p = at(b); T.popup(b, (pop) => {
          T.fill(pop, html`<div></div>${p.value ? html`<button type="button" class="flex h-[1.6875rem] w-full items-center rounded-xl px-2 text-[0.8125rem] hover:bg-base-50/60 dark:hover:bg-base-800/60">Clear</button>` : ''}`);
          T.days(pop.firstElementChild, p.value, (day) => { T.closeMenu(); p.value = day; change(); });
          T.on(pop, 'click', ':scope > button', () => { T.closeMenu(); p.value = ''; change(); });
        }, { align: 'start', cls: 'w-60 p-0.5' }); });
        T.on(box, 'change', '[data-prop] input', (field) => { const p = at(field); p.value = p.type === 'list' ? field.value.split(',').map((s) => s.trim()).filter(Boolean) : convert(field.value, p.type); note.at = Date.now(); T.save(); });
        T.on(box, 'keydown', '[data-prop] input', (field, e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.stopPropagation(); field.blur(); } });
        T.on(box, 'click', '[data-prop-menu]', (b) => { const p = at(b); T.menu(b, () => [
          { label: 'Type', icon: TYPES[p.type][1], value: TYPES[p.type][0], sub: Object.keys(TYPES).map((type) => ({ label: TYPES[type][0], icon: TYPES[type][1], on: p.type === type, run: () => { p.value = convert(p.value, type); p.type = type; change(); } })) }, '-',
          { label: 'Remove', icon: 'n-delete', run: () => { note.props = list().filter((other) => other !== p); change(); } },
        ], { align: 'start', cls: 'w-48' }); });
        draw();
        return { add };
      }

      // NoteHistory.svelte: what a page was before somebody wrote in it, and before it was restored
      function keepVersion(note, page, at) {
        const list = page.versions || (page.versions = []);
        if (!list.length || list[0].body !== page.body) list.unshift({ at, body: page.body });
        list.length = Math.min(list.length, 20);
      }
      function versions(note, page, can, after) {
        if (page.versions) keepVersion(note, page, page.at || note.at);
        const list = page.versions || [], say = (at) => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
        let chosen = 0;
        const m = T.modal(html`<div class="m-auto max-w-full w-[55rem] mx-2 shadow-3xl min-h-fit bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex h-[min(36rem,80dvh)] flex-col p-1"></div></div>`), box = m.querySelector('.flex-col');
        m.setAttribute('aria-label', 'Version history');
        const draw = () => T.fill(box, html`<div class="flex items-center justify-between px-3 pt-2 pb-3"><div class="min-w-0"><div class="text-sm">Version history</div><div class="truncate text-xs text-base-500">${page.title}</div></div>${can && list.length ? html`<button type="button" data-restore class="rounded-full bg-base-900 px-3 py-1 text-xs text-base-0 transition hover:bg-base-800 disabled:opacity-50 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-200">Restore</button>` : ''}</div>
          ${list.length ? html`<div class="flex min-h-0 flex-1 gap-3"><ul class="w-48 shrink-0 overflow-y-auto" aria-label="Versions">${list.map((v, i) => html`<li><button type="button" data-version="${i}" class="w-full rounded-lg px-3 py-1.5 text-start text-xs transition ${i === chosen ? 'bg-base-1000/[0.05] text-base-900 dark:bg-base-0/[0.06] dark:text-base-100' : 'text-base-600 hover:text-base-900 dark:text-base-400 dark:hover:text-base-100'}">${say(v.at)}</button></li>`)}</ul><div class="min-w-0 flex-1 overflow-y-auto pe-3 text-sm"><div class="relative w-full min-w-full input-prose-sm min-h-[12rem]"><div class="tiptap ProseMirror">${raw(list[chosen].body)}</div></div></div></div>`
            : html`<p class="px-3 text-xs text-base-500">Versions are kept when everyone stops editing a page and before it is replaced.</p>`}`);
        const show = () => { draw(); T.colors(); };
        show();
        T.on(box, 'click', '[data-version]', (b) => { chosen = Number(b.dataset.version); show(); });
        T.on(box, 'click', '[data-restore]', () => {
          const { body } = list[chosen];
          keepVersion(note, page, Date.now());
          page.body = body;
          page.at = note.at = Date.now();
          T.closeModal();
          after();
          T.toast('Restored');
        });
      }

      // ── The editor's page ──

      function drawNote(view, note, tab) {
        const can = !note.readOnly, cur = pageNow(note) || note, folder = folderOf(note);
        const TOOL = 'self-center p-1 hover:enabled:bg-base-1000/5 dark:hover:enabled:bg-base-0/5 dark:hover:enabled:text-base-0 hover:enabled:text-base-1000 rounded-md transition disabled:cursor-not-allowed disabled:text-base-500 disabled:hover:text-base-500';
        const root = T.el(html`<div class="w-full h-full flex"><div class="h-full flex flex-col min-w-0 flex-1 relative"><div class="relative flex-1 w-full h-full flex justify-center" id="note-editor"><div class="w-full flex flex-col">
          <div class="shrink-0 w-full flex justify-between items-center px-1.5 md:px-3"><div class="w-full min-w-0 flex items-center">
            ${folder ? html`<a href="/folders/${folder.id}" data-crumb class="ms-1.5 flex max-w-48 shrink-0 items-center gap-1.5 text-sm md:ms-0.5 text-base-400 transition-colors hover:text-base-700 dark:text-base-500 dark:hover:text-base-200">${folder.icon ? html`<span class="text-sm leading-none">${folder.icon}</span>` : icon('n-folder', 'size-3.5 shrink-0')}<span class="truncate">${folder.name}</span></a>${icon('right', 'mx-1 size-3.5 shrink-0 text-base-400 dark:text-base-500')}` : html`<div class="flex shrink-0 ms-px md:-ms-1"><button type="button" data-do="back" aria-label="Back" data-tip="Back" class="flex h-6 w-4 items-center justify-center rounded-md text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300">${icon('left', 'size-3')}</button></div>`}
            <input data-title class="w-full min-w-0 ms-0.5 text-sm font-normal bg-transparent outline-hidden" type="text" placeholder="Title" aria-label="Title" value="${note.title}"${can ? '' : raw(' disabled')}>
            <div data-generate class="self-center items-center z-10 translate-y-[0.5px] -translate-x-[0.5px] ps-2 pe-0.5 hidden"><button type="button" id="generate-title-button" data-do="generate" aria-label="Generate" data-tip="Generate" class="flex size-5 items-center justify-center self-center dark:hover:text-base-0 transition">${icon('n-sparkles', 'size-4')}</button></div>
            <div class="flex items-center gap-0.5 shrink-0">
              ${can && html`<div class="flex items-center gap-0.5 self-center min-w-fit" data-history dir="ltr"><button type="button" data-do="undo" aria-label="Undo" class="${TOOL}">${icon('n-undo', 'size-4')}</button><button type="button" data-do="redo" aria-label="Redo" class="${TOOL}">${icon('n-redo', 'size-4')}</button></div>`}
              ${T.comments.button('note:' + note.id, 'flex items-center justify-center p-1 bg-transparent hover:bg-base-0/5 transition rounded-lg')}
              <button type="button" data-do="menu" aria-label="Note Menu" class="p-1 bg-transparent hover:bg-base-0/5 transition rounded-lg">${icon('n-dots', 'size-5')}</button>
              ${!can && html`<div class="shrink-0 text-xs text-base-500 px-2 py-1">Read-Only Access</div>`}
            </div>
          </div></div>
          <div class="px-1.5"><div class="flex w-full bg-transparent overflow-x-auto scrollbar-none"><div class="flex gap-0.5 items-center text-xs font-normal text-base-500 dark:text-base-500 w-full">
            <div class="min-w-0 max-w-40 ps-2 pe-1"><button type="button" data-do="pages" class="flex max-w-full items-center gap-1 bg-transparent text-xs text-base-500 hover:text-base-900 dark:hover:text-base-100 transition" aria-expanded="${String(state.panel.open)}" aria-controls="note-tabs-panel"><span class="sr-only">Toggle pages</span><span data-page-title class="truncate"></span>${icon('down', 'size-3 shrink-0')}</button></div>
            <div class="flex items-center gap-1 w-fit py-1 px-1.5 rounded-lg min-w-fit"><span>${madeAt(note.made)}</span></div>
            <div data-count class="flex items-center gap-1 px-1 min-w-fit"></div>
          </div></div></div>
          <div class="relative flex min-h-0 flex-1"><div data-panel class="note-panel" hidden></div><div class="relative min-w-0 flex-1 h-full flex flex-col"><div class="min-w-0 flex-1 h-full overflow-auto px-3 pb-32 relative flex flex-col" id="note-content-container" role="tabpanel" aria-label="${cur === note ? note.title : cur.title}">
            <textarea hidden aria-label="Markdown" placeholder="Write something..." class="pt-2 flex-1 min-h-[12rem] w-full resize-none bg-transparent text-sm outline-hidden [field-sizing:content]"${can ? '' : raw(' readonly')}></textarea>
            <div data-props></div>
            <div data-rich><div dir="auto" class="relative w-full min-w-full input-prose-sm ps-4 pe-0.5 pt-2 flex-1 min-h-[12rem]"><div contenteditable="${String(can)}" role="textbox" id="note-${note.id}-${cur.id === note.id ? 'main' : cur.id}" aria-multiline="true" aria-label="Write something..." class="tiptap ProseMirror">${raw(cur.body)}</div></div></div>
          </div></div></div>
        </div></div></div></div>`);
        const $ = (selector) => root.querySelector(selector), ed = $('.tiptap'), source = $('textarea'), title = $('[data-title]'), generate = $('[data-generate]'), scroller = $('#note-content-container');
        let kept = false;
        const text = prose(ed, () => {
          // What it was before somebody began to write stays in its versions
          if (!kept) { kept = true; keepVersion(note, cur, cur.at || note.at); }
          cur.body = ed.innerHTML;
          cur.at = note.at = Date.now();
          if (state.panel.open && state.panel.view !== 'pages') panel.draw();
          if (!note.source) source.value = '';
          count();
          T.save();
        });
        text.append = (body) => { if (document.activeElement !== ed) getSelection().removeAllRanges(); text.insert(body); };
        function count() {
          const [words, letters] = text.count(), [undo, redo] = text.can();
          T.fill($('[data-count]'), html`<div>${words} words</div><div>${letters} characters</div>`);
          if (!can) return;
          $('[data-do=undo]').disabled = !undo;
          $('[data-do=redo]').disabled = !redo;
        }
        function showSource() {
          source.hidden = !note.source;
          $('[data-rich]').hidden = !!note.source;
          if (can) $('[data-history]').hidden = !!note.source;
          if (note.source) source.value = toMd(ed);
        }
        const leave = () => { T.open('library'); T.close(tab); };
        const DO = {
          back: leave,
          undo: text.undo,
          redo: text.redo,
          pages() { state.panel.open = !state.panel.open; panel.draw(); T.save(); },
          menu: (button) => T.menu(button, noteMenu(note, {
            copy: true,
            extra: () => [
              ...(can ? [{ label: 'Add property', icon: 'plus', run: () => { if (cur !== note) { note.page = 'main'; T.redraw(tab); setTimeout(() => tabs[note.id].addProperty()); } else props.add(); } },
                { label: 'Upload files', icon: 'n-files', run: () => pickPictures((files) => pictures(files)) }] : []),
              { label: 'Version history', icon: 'n-history', run: () => versions(note, cur, can, () => T.redraw(tab)) },
            ],
            switches: () => [
              ...(can ? [{ label: 'Formatting', icon: 'n-bold', toggle: state.format, run: () => { state.format = !state.format; T.save(); return true; } }] : []),
              { label: 'Markdown', icon: 'n-hash', toggle: !!note.source, run: () => { note.source = !note.source; showSource(); T.save(); return true; } },
            ],
            remove: () => askDelete(note, () => { T.open('library'); T.toast('Note deleted successfully'); }),
          })),
          // A title out of the note's own words, as a model would give it
          generate() {
            const first = ed.querySelector('h1, h2, h3, p').textContent.trim().split(/\s+/).slice(0, 5).join(' ').replace(/[.,:;!?]+$/, ''), old = note.title;
            title.value = '';
            title.placeholder = 'Generating...';
            title.disabled = true;
            generate.classList.replace('flex', 'hidden');
            setTimeout(() => {
              title.placeholder = 'Title';
              title.disabled = false;
              title.value = first || old;
              rename(note, title.value);
            }, 900);
          },
        };
        T.on(root, 'click', '[data-do]', (button) => DO[button.dataset.do](button));
        T.on(root, 'click', '[data-crumb]', (link, e) => { e.preventDefault(); T.chat('folder:' + folder.id); });
        const sayPage = () => { $('[data-page-title]').textContent = cur === note ? note.first || note.title || 'Untitled' : cur.title; };
        async function pictures(files, e) {
          const known = files.filter((file) => file.type.startsWith('image/'));
          if (known.length < files.length) T.toast('Only pictures can be added in here', 'error');
          for (const file of known) {
            const name = 'own-' + Date.now().toString(36) + '-' + state.next++;
            state.pictures[name] = T.contents.pictures[name] = await smaller(file);
            const spot = e && caretAt(e.clientX, e.clientY);
            if (spot && ed.contains(spot.node)) getSelection().setBaseAndExtent(spot.node, spot.offset, spot.node, spot.offset); else if (document.activeElement !== ed) getSelection().removeAllRanges();
            text.insert(`<img src="${T.contents.pictures[name]}" alt="${T.esc(file.name)}" data-shown="${name}" contenteditable="false" class="rounded-md max-h-72 w-fit object-contain">`);
          }
        }
        const panel = notePanel($('[data-panel]'), note, { cur, can, ed, text, tab, sayPage, toggle: $('[data-do="pages"]') });
        const props = cur === note ? properties($('[data-props]'), note, can) : null;
        tab.addProperty = () => props && props.add();
        title.addEventListener('input', () => { rename(note, title.value); sayPage(); if (state.panel.open) panel.draw(); });
        title.addEventListener('focus', () => generate.classList.replace('hidden', 'flex'));
        title.addEventListener('blur', (e) => { if (!generate.contains(e.relatedTarget)) generate.classList.replace('flex', 'hidden'); });
        title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ed.focus(); } });
        generate.addEventListener('mousedown', (e) => e.preventDefault());
        // The frame may not open anything outside. T.go knows the links to things in here
        T.on(ed, 'click', 'a', (link, e) => { e.preventDefault(); follow(link.getAttribute('href')); });
        source.addEventListener('input', () => text.replace(toHtml(source.value)));
        scroller.addEventListener('scroll', () => { note.scroll = scroller.scrollTop; T.save(); });

        view.append(root);
        if (can) filesOver($('#note-editor'), pictures);
        sayPage();
        panel.draw();
        count();
        showSource();
        if (can) formattingBar($('#note-editor'), ed, text, scroller, note);
        noteChat($('#note-editor'), note, text);
        return note.title || 'Untitled';
      }

      // For the pages of canvases and artifacts, and for a folder's own library
      T.library = {
        COLORS, move, moveTo, download, filesOver,
        find: itemOf, newCanvas, rename, menu: noteMenu, remove: askDelete, open: openItem, groupOf,
        items: (folder) => [...state.notes, ...state.canvases, ...state.artifacts].filter((it) => it.folder === folder).sort((a, b) => b.at - a.at),
        row: (it) => row(it, true), tabs,
        // For the texts of tasks: the same editor, and the way from Markdown and back
        toHtml, toMd, prose,
      };

      window.addEventListener('tdp:features', () => { const tab = T.active(); if (tab?.name === 'library' && !tab.params.note) T.redraw(tab); });
      T.page('library', {
        title: 'Notes',
        icon: 'notes',
        draw(view, params, tab) {
          const note = params.note && noteOf(params.note);
          if (!note) return drawList(view);
          tabs[note.id] = tab;
          const name = drawNote(view, note, tab);
          return name;
        },
        // A note may have changed while its list was away
        shown() {
          const tab = T.active(), note = tab.params.note && noteOf(tab.params.note);
          if (note) tab.view.querySelector('#note-content-container').scrollTop = note.scroll || 0;
          else if (tab.seen) T.redraw(tab);
          tab.seen = true;
        },
      });
      // The list's own keys: / goes to the search, F opens the filter
      document.addEventListener('keydown', (e) => {
        const tab = T.active(), key = { '/': '[data-search]', f: '[aria-label=Filter]' }[e.key];
        if (!key || !T.shortcuts() || !tab || tab.name !== 'library' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
        if (e.target.closest('input, textarea, [contenteditable=true]') || document.querySelector('.tdp-modal, .tdp-menu')) return;
        const hit = tab.view.querySelector(key);
        if (!hit) return;
        e.preventDefault();
        hit.focus();
        if (e.key === 'f') hit.click();
      });

      // ── What is in the notes ──

      function samples() {
        const at = Date.now();
        return [
          { id: 'palette', title: 'Spring palette', by: 'You', access: { open: false, write: false, people: { 'team:design': 'write' } }, age: 0.4 * HOUR, made: 2 * DAY, tags: ['color', 'release'], md: `# Spring palette

One theme for the whole team, calm enough to read in all day. The color comes from our [color study](/notes/teal).

## Before Friday

- [x] Pick the hue and the chroma
- [x] Try it on the gallery
- [ ] Check the light mode with **Priya**
- [ ] Write the release notes
- [ ] Record the demo

## Where the color goes

1. The page and the sidebar stay on the gray ramp
2. Buttons and switches take the teal
3. Links keep their *underline*, so color is never the only sign

> If the text gets harder to read, the color has to give way, not the text.

### The ramp

Every step has the same hue. Only the lightness changes, so Dark and Light stay related:

\`\`\`
--color-base-850: oklch(24% 0.02 192);
--color-base-100: oklch(94% 0.01 192);
\`\`\`

## Open questions

- Who checks \`base-500\` on both backgrounds?
- Do we want a second version with more contrast?` },
          { id: 'mia', title: 'Meeting with Mia', by: 'You', access: { open: false, write: false, people: { 'Mia Chen': 'write' } }, age: 1 * DAY, made: 1 * DAY, tags: ['design'], md: `## Notes

1. The gallery cards need a bigger preview
2. Themes with an animation get a small mark
3. Mia tries the sidebar without a border

## Next

- [ ] Send Mia the two versions
- [x] Book a room for Thursday` },
          { id: 'teal', title: 'Color study: teal', by: 'You', access: { open: false, write: false, people: { 'team:design': 'read' } }, age: 262 * DAY, made: 268 * DAY, tags: ['color'], md: `Teal at a hue of 192 with a chroma of 0.02 keeps the text calm. Above 0.05 the gray turns green and long chats get tiring.

**Decision:** 0.02 for the page, 0.12 for buttons.` },
          { id: 'fonts', title: 'Font pairings', by: 'Mia Chen', access: { open: false, write: false, people: { 'team:design': 'write', 'group:editors': 'write' } }, age: 34 * DAY, made: 40 * DAY, tags: ['design', 'writing'], md: `Three pairs worth a try:

- A round sans for the page, a mono for code
- One family for both, with a heavier title
- A serif for long notes only` },
          { id: 'ideas', title: 'Theme ideas', by: 'Jonas Weber', access: { open: true, write: true, people: {} }, age: 12 * DAY, made: 20 * DAY, tags: [], md: `Teal and sand. Ink on paper. A night train with one warm lamp.

- [ ] Sketch the night train
- [ ] Ask Mia for paper textures` },
          { id: 'checklist', title: 'Release checklist', by: 'Priya Nair', access: { open: true, write: false, people: { 'group:reviewers': 'write' } }, readOnly: true, age: 43 * DAY, made: 60 * DAY, tags: ['release'], md: `Go through this for every theme:

- [x] Text has a contrast of at least 4.5
- [x] Dark and Light both looked at
- [x] Selected rows can be told apart
- [x] Nothing moves for people who asked for less motion` },
        ].map(({ md, age, made, ...note }) => ({ ...note, at: at - age, made: at - made, body: toHtml(md) }));
      }
    },
  });
})();
