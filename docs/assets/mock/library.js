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
      'n-insert': path('M19 19L6 6M6 6L6 18.48M6 6L18.48 6'),
      'n-copied': path('M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20ZM15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9'),
      'n-canvas': svg('<path d="M21 9.6V20.4C21 20.7314 20.7314 21 20.4 21H9.6C9.26863 21 9 20.7314 9 20.4V9.6C9 9.26863 9.26863 9 9.6 9H20.4C20.7314 9 21 9.26863 21 9.6Z"></path><path d="M15 3.6V14.4C15 14.7314 14.7314 15 14.4 15H3.6C3.26863 15 3 14.7314 3 14.4V3.6C3 3.26863 3.26863 3 3.6 3H14.4C14.7314 3 15 3.26863 15 3.6Z"></path>'),
      'n-cube': path('m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9'),
      'n-send': '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z" clip-rule="evenodd"></path></svg>',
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
      const PEOPLE = ['You', 'Mia Chen', 'Jonas Weber', 'Priya Nair'];
      const TAGS = { color: 'bg-teal-500', design: 'bg-violet-500', release: 'bg-amber-500', writing: 'bg-blue-500' };
      const NO_TAG = 'border border-dashed border-base-400 dark:border-base-500';

      const state = T.store('library', {
        section: 'notes', query: '', show: 'all', readOnly: false, owners: [], tags: [],
        grid: false, sort: 'updated', down: true, format: true, next: 1, notes: [...samples(), ...T.contents.notes.map(({ md, ...note }) => ({ ...aged(note), body: toHtml(md) }))],
        canvases: T.contents.canvases.map(aged), artifacts: T.contents.artifacts.map(aged),
      });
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
        const ITEM = /^(\s*)([-*+]|\d+\.)\s+(?:\[([ xX])\]\s+)?(.*)$/, QUOTE = /^>\s?/, FENCE = /^```/, HEADING = /^(#{1,6})\s+(.*)$/;
        const kind = (m) => (m[3] ? 'task' : /\d/.test(m[2]) ? 'ol' : 'ul');
        let out = '', i = 0;
        const take = (test) => { const from = i; while (i < lines.length && test(lines[i])) i++; return lines.slice(from, i); };
        while (i < lines.length) {
          const line = lines[i], head = line.match(HEADING), item = line.match(ITEM);
          if (!line.trim()) i++;
          else if (FENCE.test(line)) {
            i++;
            out += `<pre class="hljs"><code>${T.esc(take((l) => !FENCE.test(l)).join('\n'))}</code></pre>`;
            i++;
          } else if (head) {
            const tag = 'h' + Math.min(3, head[1].length);
            out += `<${tag}>${inline(head[2])}</${tag}>`;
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
          } else out += `<p>${take((l) => l.trim() && ![HEADING, ITEM, QUOTE, FENCE].some((r) => r.test(l))).map(inline).join('<br>')}</p>`;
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
          if (name === 'pre') return '```\n' + el.textContent.replace(/\n$/, '') + '\n```';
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
      const openItem = (it) => (kindOf(it) === 'library' ? open(it.id) : T.open(kindOf(it), { id: it.id }, it.id));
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
        else pins.prepend(T.el(html`<div class="side-item" role="button" data-page="${kindOf(note)}" data-own="${note.id}" data-params="${JSON.stringify({ [kindOf(note) === 'library' ? 'note' : 'id']: note.id })}">${icon({ library: 'notes', canvas: 'n-canvas', artifact: 'n-cube' }[kindOf(note)])} <span class="label">${note.title}</span></div>`));
        window.dispatchEvent(new Event('tdp:side'));
      }
      function rename(note, title) {
        note.title = title;
        note.at = Date.now();
        if (tabs[note.id]) T.title(title || 'Untitled', tabs[note.id]);
        const row = pinned(note.id);
        if (row) row.querySelector('.label').textContent = title;
        T.save();
      }
      function askDelete(note, after) {
        T.confirm(`Delete ${{ library: 'note', canvas: 'canvas', artifact: 'artifact' }[kindOf(note)]}?`, `This will delete ${note.title}.`, () => {
          state[shelfOf(note)] = state[shelfOf(note)].filter((other) => other !== note);
          if (pinned(note.id)) pin(note);
          after();
          if (tabs[note.id]) T.close(tabs[note.id]);
          T.save();
        });
      }
      // NoteMenu.svelte, for a row and for the editor
      function noteMenu(note, more = {}) {
        return () => [
          pinned(note.id) ? { label: 'Unpin', icon: 'n-unpin', run: () => pin(note) } : { label: 'Pin to Sidebar', icon: 'n-pin', run: () => pin(note) },
          ...(more.rename && !note.readOnly ? [{ label: 'Rename', icon: 'n-rename', run: more.rename }] : []),
          '-',
          { label: 'Share', icon: 'n-share', sub: [
            { label: 'Copy link', icon: 'n-link', run: () => T.copy(`/${note.nodes ? 'canvases' : note.html ? 'artifacts' : 'notes'}/${note.id}`, 'Copied link to clipboard') },
            ...(more.copy ? [{ label: 'Copy to clipboard', icon: 'n-copy', run: () => T.copy(mdOf(note)) }] : []),
          ] },
          '-',
          ...(more.switches ? [...more.switches(), '-'] : []),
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
        if (state.section !== 'notes') return state[state.section].filter((it) => words.every((word) => `${it.title} ${textOf(it)}`.toLowerCase().includes(word))).sort(by);
        return state.notes.filter((note) => {
          if (state.show !== 'all' && (note.by === 'You') !== (state.show === 'created')) return false;
          if (state.readOnly && !note.readOnly) return false;
          if (state.owners.length && !state.owners.includes(note.by)) return false;
          if (state.tags.length && !state.tags.some((tag) => (tag === 'Untagged' ? !note.tags.length : note.tags.includes(tag)))) return false;
          const text = words.length ? `${note.title} ${mdOf(note)}`.toLowerCase() : '';
          return words.every((word) => text.includes(word));
        }).sort(by);
      }
      // The words around the first hit, beside the title
      const textOf = (it) => (it.nodes ? it.nodes.map((node) => node.text).join(' ') : it.html ? '' : mdOf(it));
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
      const NONE = { show: () => { state.show = 'all'; }, readOnly: () => { state.readOnly = false; }, owners: () => { state.owners = []; }, tags: () => { state.tags = []; } };
      const several = (list) => (list.length > 2 ? `${list.length} selected` : list.join(', '));
      function chips() {
        const out = [];
        if (state.show !== 'all') out.push(chip('show', 'Show', SHOW[state.show]));
        if (state.readOnly) out.push(chip('readOnly', 'Access', 'Read Only'));
        if (state.owners.length) out.push(chip('owners', 'Owner', several(state.owners)));
        if (state.tags.length) out.push(chip('tags', 'Tags', several(state.tags), state.tags.slice(0, 3).map((tag) => TAGS[tag] || NO_TAG)));
        return out;
      }

      function tagButton(note) {
        const pills = note.tags.map((tag) => html`<span class="inline-flex h-5 min-w-0 max-w-28 items-center gap-1.5 rounded-full border border-base-100/60 ps-2 pe-1.25 text-[0.6875rem] text-base-600 dark:border-base-800/60 dark:text-base-300"><span class="size-1.5 shrink-0 rounded-full ${TAGS[tag]}"></span><span class="truncate">${tag}</span></span>`);
        if (note.readOnly) return html`<div class="flex min-w-0 items-center gap-1">${pills}</div>`;
        return html`<button type="button" data-tags class="flex min-w-0 items-center gap-1 rounded-full" aria-label="Edit tags for ${note.title}">${pills.length ? pills : html`<span class="tag-add flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-base-200 px-1.5 text-[0.6875rem] text-base-400 transition-colors hover:border-base-300 hover:text-base-600 dark:border-base-700 dark:text-base-500 dark:hover:text-base-300">${icon('plus', 'size-2.5')}Tag</span>`}</button>`;
      }
      // `marked`: with the sign of its kind, as in a folder, where the kinds stand together
      function row(note, marked) {
        const words = marked ? '' : snippet(note);
        return html`<li data-note-item data-library-item data-id="${note.id}" class="group flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-[0.375rem] text-start transition hover:bg-base-50 focus-within:bg-base-50 dark:hover:bg-base-900 dark:focus-within:bg-base-900">
          <div class="flex min-w-0 flex-1 items-center gap-2">
            ${marked && html`<span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${icon({ library: 'n-page', canvas: 'n-canvas', artifact: 'n-cube' }[kindOf(note)], 'size-3.5')}</span>`}
            <div class="min-w-0"><a data-row-link href="/${shelfOf(note)}/${note.id}" dir="auto" class="focus-ring block h-[1.25rem] truncate rounded text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200">${note.title}</a></div>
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
        return html`<div data-id="${note.id}" class="group relative min-w-0 self-start rounded-xl">
          <a href="/${shelfOf(note)}/${note.id}" aria-label="${note.title}" class="focus-ring flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 pt-2 pb-1.5 text-center transition-colors duration-75 hover:bg-base-50/60 dark:hover:bg-base-0/4">
            <span class="flex h-[5.75rem] w-full shrink-0 items-center justify-center" aria-hidden="true"><span class="relative h-[5.75rem] w-[4.75rem] overflow-hidden rounded-lg border border-base-200 bg-base-0 shadow-xs dark:border-base-700 dark:bg-base-850">${md
              ? html`<span dir="auto" class="absolute start-0 top-0 block w-full whitespace-pre-line break-words p-1.5 text-start text-[10px] leading-[13px] text-base-500 dark:text-base-400"><span class="block text-base-800 dark:text-base-200">${note.title}</span>${md.slice(0, 600)}</span><span class="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-base-0 from-15% to-transparent dark:from-base-850"></span>`
              : html`<span class="flex h-full w-full items-center justify-center">${icon({ library: 'n-page', canvas: 'n-canvas', artifact: 'n-cube' }[kindOf(note)], 'size-5 text-base-400 dark:text-base-500')}</span>`}</span></span>
            <span dir="auto" class="block w-full min-w-0 shrink-0 truncate text-[0.8125rem] leading-[18px] text-base-800 dark:text-base-200">${note.title}</span>
            <span class="block w-full min-w-0 truncate text-xs leading-4 text-base-500 dark:text-base-400">${fromNow(note.at)}</span>
          </a>
          <button type="button" data-more aria-label="More" class="absolute top-2.5 left-[calc(50%_+_12px)] flex size-6 items-center justify-center rounded-md bg-base-0/90 text-base-500 shadow-xs backdrop-blur-sm transition hover:text-base-800 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-base-800/90 dark:text-base-400 dark:hover:text-base-100 max-md:opacity-100 aria-expanded:opacity-100 opacity-0">${icon('n-dots', 'size-3')}</button>
        </div>`;
      }
      function rows() {
        const notes = shown(), groups = new Map();
        const arrow = (key) => state.sort === key && icon(state.down ? 'down' : 'up', 'size-2');
        if (!notes.length && state.section !== 'notes') return nothing(state.query ? ['No results found', 'Try a different search or remove a filter.', true] : EMPTY[state.section]);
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

      function drawList(view) {
        if (!T.has(SECTIONS[state.section])) state.section = sectionsNow()[0];
        const notes = state.section === 'notes', what = notes ? 'Search Notes' : 'Search ' + state.section;
        const root = T.el(html`<div class="flex flex-1 min-w-0 w-full h-full max-h-full max-w-full"><div class="flex h-full min-w-0 flex-1 flex-col">
          <nav class="px-1.5 pb-0.5 md:px-2.5 select-none"><div class="flex items-center gap-0.5 md:gap-1"><div data-part="sections" class="flex min-w-0 me-1.5 items-center gap-0.5 md:gap-1 scrollbar-none overflow-x-auto w-fit text-center text-sm font-normal bg-transparent py-1"></div></div></nav>
          <div class="pb-1 px-3 flex-1 min-w-0 max-h-full overflow-y-auto overflow-x-hidden"><div id="${notes ? 'notes-container' : state.section + '-container'}" class="w-full min-h-full h-full">
            <input type="file" accept=".txt,.md,text/plain,text/markdown" multiple hidden>
            <div class="space-y-0">
              <div class="flex h-8 w-full items-center gap-2 pb-1">
                <label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">
                  ${icon('search', 'size-3.5 shrink-0')}
                  <input data-search class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" placeholder="${what}" aria-label="${what}" title="${what}${notes ? '  /' : ''}" value="${state.query}">
                  <button type="button" data-do="unsearch" class="note-find flex size-4 shrink-0 items-center justify-center rounded-full hover:text-base-700 dark:hover:text-base-200" aria-label="Clear search">${icon('x', 'size-3')}</button>
                </label>
                <div class="flex shrink-0 items-center gap-1">
                  ${notes && round('filter', 'Filter', 'filter', 'size-3.75')}${round('display', 'Display options', 'n-sliders', 'size-3.75')}
                  ${notes && html`${round('more', 'Actions', 'n-dots', 'size-3.5')}${round('new', 'New Note', 'plus', 'size-3.5')}`}
                </div>
              </div>
              <div data-part="chips"></div>
              <div data-part="rows"></div>
            </div>
          </div></div>
        </div></div>`);
        const part = (name) => root.querySelector(`[data-part="${name}"]`), search = root.querySelector('[data-search]');

        function update() {
          const filters = chips();
          T.fill(part('sections'), sectionsNow().map((id) => html`<a draggable="false" href="/library/${id}" data-section="${id}"${id === state.section ? raw(' aria-current="page"') : ''} class="min-w-fit px-1 text-sm inline-flex items-center gap-1 ${id === state.section ? 'text-base-900 dark:text-base-100' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'} transition select-none"><span>${SECTIONS[id]}</span> <span class="text-sm opacity-60">${state[id].length}</span></a>`));
          root.querySelector('.note-find').hidden = !state.query;
          T.fill(part('chips'), notes && filters.length ? html`<div class="flex flex-wrap items-center gap-1 px-1 pb-0.5">${filters}<button type="button" data-do="unfilter" class="flex size-5 items-center justify-center rounded-full text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Clear filters" title="Clear filters">${icon('x', 'size-3')}</button></div>` : '');
          T.fill(part('rows'), rows());
          T.save();
        }
        const set = (change) => () => { change(); update(); return true; };
        const flip = (key, value) => set(() => { state[key] = state[key].includes(value) ? state[key].filter((v) => v !== value) : [...state[key], value]; });
        const dot = (cls) => html`<span class="owui"><span class="flex size-3.5 shrink-0 items-center justify-center"><span class="size-2 rounded-full ${cls}"></span></span></span>`;
        const unfilter = () => { Object.values(NONE).forEach((none) => none()); };
        const find = (text) => { search.value = state.query = text; update(); };

        const DO = {
          filter(button) {
            T.menu(button, () => [
              { label: 'Show', icon: 'n-eye', value: SHOW[state.show], sub: Object.keys(SHOW).map((key) => ({ label: SHOW[key], on: state.show === key, run: set(() => { state.show = key; if (key === 'created') { NONE.readOnly(); NONE.owners(); } }) })) },
              ...(state.show === 'created' ? [] : [
                { label: 'Access', icon: 'n-lock', value: state.readOnly ? 'Read Only' : 'Write', sub: [false, true].map((only) => ({ label: only ? 'Read Only' : 'Write', on: state.readOnly === only, run: set(() => { state.readOnly = only; }) })) },
                { label: 'Owner', icon: 'n-user', value: state.owners.length, sub: PEOPLE.filter((name) => state.show !== 'shared' || name !== 'You').map((name) => ({ label: name, icon: T.avatar(name, 'size-3.5'), on: state.owners.includes(name), run: flip('owners', name) })) },
              ]),
              { label: 'Tags', icon: 'n-tag', value: state.tags.length, sub: ['Untagged', ...Object.keys(TAGS)].map((tag) => ({ label: tag, icon: dot(TAGS[tag] || NO_TAG), value: TAGS[tag] && state.notes.filter((note) => note.tags.includes(tag)).length, on: state.tags.includes(tag), run: flip('tags', tag) })) },
              ...(chips().length ? ['-', { label: 'Clear filters', icon: 'x', run: () => { unfilter(); update(); } }] : []),
            ], { cls: 'w-48' });
          },
          display(button) {
            const sorted = { updated: 'Updated', title: 'Title' };
            T.menu(button, () => [
              { title: 'Layout' },
              { label: 'List', icon: 'n-list', on: !state.grid, run: set(() => { state.grid = false; }) },
              { label: 'Grid', icon: 'n-grid', on: state.grid, run: set(() => { state.grid = true; }) },
              '-',
              { label: 'Ordering', value: sorted[state.sort], sub: [
                ...Object.keys(sorted).map((key) => ({ label: sorted[key], on: state.sort === key, run: set(() => { if (state.sort !== key) sort(key); }) })), '-',
                { label: 'Ascending', on: !state.down, run: set(() => { state.down = false; }) },
                { label: 'Descending', on: state.down, run: set(() => { state.down = true; }) },
              ] },
            ]);
          },
          more(button) { T.menu(button, [{ label: 'Import txt/md', icon: 'n-upload', run: () => root.querySelector('[type=file]').click() }]); },
          new: startNote,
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
        root.querySelector('[type=file]').addEventListener('change', async (e) => {
          const files = [...e.target.files];
          for (const file of files) newNote(file.name.replace(/\.(md|txt)$/i, ''), toHtml(await file.text()));
          e.target.value = '';
          update();
          if (files.length) T.toast('Imported notes successfully');
        });
        root.addEventListener('keydown', (e) => {
          const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[e.key], links = [...root.querySelectorAll('[data-row-link]')], next = links[links.indexOf(e.target) + step];
          if (!step || !e.target.matches('[data-row-link]') || !next) return;
          e.preventDefault();
          next.focus();
        });
        view.append(root);
        update();
        return SECTIONS[state.section];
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
              if (node.nodeType === 1 && node.localName === 'div') swap(node, 'p');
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
          const other = blocks[back ? i - 1 : i + 1], quote = block.closest('blockquote');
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

        return {
          insert, range,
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
      function formattingBar(root, ed, text, scroller) {
        const bar = T.el(html`<div id="bubble-menu" class="note-bar p-0" hidden></div>`);
        let headings = false;
        const glyph = (tag) => (/^h/.test(tag) ? icon('n-' + tag, 'size-4') : html`<span class="flex size-4 items-center justify-center text-sm font-medium leading-none">T</span>`);
        const button = (name, label, body, on) => html`<button type="button" data-run="${name}" aria-label="${label}" data-tip="${label}" class="${on ? ON : ''} hover:bg-base-50 dark:hover:bg-base-700 rounded-lg p-1.5 transition-all">${icon(body, 'size-4')}</button>`;
        function draw() {
          const now = text.is(), heading = /^h/.test(now.block) ? now.block : 'p';
          T.fill(bar, html`<div class="flex gap-0.5 p-0.5 rounded-xl shadow-lg bg-base-0 text-base-800 dark:text-base-0 dark:bg-base-850 min-w-fit border border-base-100 dark:border-base-800">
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

      const MODELS = ['Preview Model', 'Preview Model Mini', 'Reasoning Model', 'Vision Model', 'Local Model'];
      const PROMPTS = ['Enhance this note and update it.', 'Summarize this note.', 'Extract action items from this note.'];
      // Answers that read the note, so that they are about what is in it
      function answer(note, question, text) {
        const box = parse(note.body), words = (selector) => [...box.querySelectorAll(selector)].map((el) => el.textContent.trim()).filter(Boolean);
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
        const chat = note.chat || (note.chat = { open: false, draft: '', said: [], model: MODELS[0] });
        const box = T.el(html`<div class="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col"></div>`);
        let hovered = false, engaged = false, typing = 0;
        const title = () => (chat.said.length ? chat.said[0].text : 'Chat');
        const ACTION = 'visible inline-flex size-7 shrink-0 items-center justify-center p-1.5 hover:bg-base-1000/5 dark:hover:bg-base-0/5 rounded-lg dark:hover:text-base-400 hover:text-base-600 transition';

        // A chat has the text of an item right in it, without the editor's paragraph
        const spoken = (md) => toHtml(md).replace(/<li><p>(.*?)<\/p>/g, '<li>$1');
        function message(said, i) {
          if (said.me) return html`<div role="listitem" class="flex flex-col justify-between px-3.5 mb-3 w-full max-w-[58rem] mx-auto rounded-lg group message-listitem"><div class="flex w-full user-message group"><div class="flex-auto w-0 max-w-full ps-1"><div class="chat-user w-full min-w-full"><div class="bubble-row flex justify-end pb-1"><div class="rounded-3xl max-w-[90%] px-4 py-1.5 bg-base-50 dark:bg-base-850"><div class="markdown-prose msg-text"><p dir="auto">${said.text.split('\n').map((line, n) => html`${n ? raw('<br>') : ''}${line}`)}</p></div></div></div></div></div></div></div>`;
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
        function talk() {
          if (chat.said.length) return html`<div class="pb-2.5 flex flex-col justify-between w-full flex-auto overflow-auto h-0 max-w-full z-10 scrollbar-hidden px-2" id="note-messages-${note.id}" data-scroll><div class="w-full pt-4">${chat.said.map(message)}</div></div>`;
          return html`<div class="flex min-h-20 flex-1 flex-col overflow-y-auto px-5 pb-8"><div class="mt-auto w-full"><div class="mb-2 text-[0.75rem] text-base-300 dark:text-base-700">Suggested prompts</div><div class="flex flex-col">${PROMPTS.map((prompt) => html`<button type="button" data-prompt class="flex min-h-8 w-full items-center justify-between py-1 text-start text-[0.8125rem] leading-5 text-base-500 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300"><span class="min-w-0 truncate">${prompt}</span></button>`)}</div></div></div>`;
        }
        function composer() {
          return html`<div class="pb-[max(0.5rem,calc(env(safe-area-inset-bottom)/2))] z-10 px-2"><form class="w-full flex flex-col gap-1.5">
            <div data-composer-id="note-chat-input-${note.id}" class="flex-1 flex flex-col relative w-full shadow-[0_6px_24px_-4px_rgba(0,0,0,0.1)] rounded-3xl border border-base-200/60 dark:border-base-800/40 transition px-0.5 bg-base-0/80 dark:bg-[color-mix(in_oklab,var(--color-base-850)_55%,var(--color-base-900))]/90 backdrop-blur-md dark:text-base-100">
              <div class="px-2 relative"><div class="scrollbar-hidden bg-transparent dark:text-base-100 outline-hidden w-full pb-0.5 px-1 resize-none h-fit max-h-96 overflow-auto pt-2"><div dir="auto" class="relative w-full min-w-full input-prose min-h-fit h-full"><div contenteditable="true" role="textbox" id="note-chat-input-${note.id}" aria-multiline="true" aria-label="Send a Message" class="tiptap ProseMirror"><p data-placeholder="Send a Message">${chat.draft || raw('<br>')}</p></div></div></div></div>
              <div class="flex justify-between mt-0.5 mb-2 mx-0.5 max-w-full" dir="ltr">
                <div class="flex flex-1 items-center min-w-0"></div>
                <div class="self-end flex space-x-1 me-1 min-w-0 gap-[0.03125rem] items-center">
                  <button type="button" data-model aria-haspopup="listbox" class="focus-ring relative outline-hidden focus:outline-hidden me-2"><div class="flex w-full min-w-0 text-start bg-transparent items-center gap-1.5 rounded-lg ps-2 pe-1.5 py-1 text-[0.8125rem] font-normal text-base-600 transition-colors duration-100 hover:bg-base-50/40 hover:text-base-700 dark:text-base-300 dark:hover:bg-base-800/40 dark:hover:text-base-200 justify-between"><span class="min-w-0 flex-1 truncate">${chat.model}</span>${icon('down', 'ms-1 size-2.5 shrink-0 self-center')}</div></button>
                  <button type="submit" aria-label="Send message" class="transition rounded-full p-[0.3125rem] self-center">${icon('n-send', 'size-5')}</button>
                </div>
              </div>
            </div>
          </form></div>`;
        }
        const SEND = { on: 'bg-base-1000 text-base-0 hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100', off: 'text-base-0 bg-base-200 dark:text-base-900 dark:bg-base-700 disabled' };

        function draw() {
          T.fill(box, html`<div data-fade class="${chat.open ? 'inset-x-0 bottom-0 h-36' : 'inset-0 transition-opacity duration-200'} absolute bg-linear-to-t from-base-0 from-40% to-transparent dark:from-base-900"></div>
            <div class="relative flex justify-center"><div role="presentation" data-pane class="relative flex w-full max-w-3xl flex-col rounded-t-3xl border border-b-0 ${chat.open ? 'h-[min(60dvh,36rem)] border-base-100/40 bg-base-0 pt-1.5 dark:border-base-800/25 dark:bg-base-900' : 'border-transparent pt-8'}">
              ${!chat.open && html`<button type="button" data-pill class="pointer-events-auto absolute bottom-3.5 left-1/2 z-10 flex h-6 w-32 -translate-x-1/2 items-center justify-center rounded-full bg-base-100/70 text-base-500 backdrop-blur-sm transition hover:text-base-800 dark:bg-base-800/60 dark:text-base-400 dark:hover:text-base-100">${icon('n-spark', 'size-3')}<span class="sr-only">Chat</span></button>`}
              <div data-body class="flex min-h-0 flex-1 flex-col transition-[opacity,translate,visibility] duration-200">
                ${chat.open
                  ? html`<div class="h-8 shrink-0 flex items-center justify-between gap-2 border-b border-base-50/80 pb-1 text-base-700 dark:border-base-850/40 dark:text-base-200 px-4"><span class="min-w-0 truncate text-[0.8125rem] font-normal text-base-600 dark:text-base-300">${title()}</span><button type="button" data-fold aria-label="Collapse" class="rounded-md py-1 text-base-500 transition hover:text-base-900 dark:hover:text-base-0 px-0">${icon('down', 'size-4')}</button></div><div id="chat-pane" class="flex min-h-0 flex-col flex-auto z-10 w-full @container overflow-auto">${talk()}</div>`
                  : html`<button type="button" data-fold aria-expanded="false" class="mb-0.5 ms-3 flex max-w-full items-center gap-1 self-start rounded-lg px-1.5 py-0.5 text-xs text-base-500 transition hover:text-base-800 dark:text-base-400 dark:hover:text-base-100">${icon('up', 'size-3 shrink-0')}<span class="truncate">${title()}</span><span class="sr-only">Expand</span></button>`}
                ${composer()}
              </div>
            </div></div>`);
          const scroll = box.querySelector('[data-scroll]');
          if (scroll) scroll.scrollTop = scroll.scrollHeight;
          write();
          fold();
        }
        const input = () => box.querySelector('[role=textbox]');
        const toggle = (el, names, on) => names.split(' ').forEach((name) => el.classList.toggle(name, on));
        function write() {
          const field = input(), send = box.querySelector('[type=submit]'), empty = !chat.draft.trim();
          if (!field.firstElementChild) field.innerHTML = '<p data-placeholder="Send a Message"><br></p>';
          field.firstElementChild.classList.toggle('is-editor-empty', !field.textContent);
          send.disabled = empty;
          toggle(send, SEND.on, !empty);
          toggle(send, SEND.off, empty);
        }
        function fold() {
          const open = hovered || engaged || chat.open, pill = box.querySelector('[data-pill]');
          if (pill) pill.hidden = open;
          if (pill) toggle(pill, 'invisible', open);
          toggle(box.querySelector('[data-pane]'), 'pointer-events-auto', open);
          toggle(box.querySelector('[data-body]'), 'invisible translate-y-2 opacity-0', !open);
          toggle(box.querySelector('[data-fade]'), 'opacity-0', !open);
        }
        function send(words) {
          if (!words.trim() || typing) return;
          const reply = { by: chat.model, text: answer(note, words, text) };
          chat.said.push({ me: true, text: words.trim() }, reply);
          chat.draft = '';
          chat.open = true;
          draw();
          input().focus();
          T.save();
          const prose = box.querySelector(`[data-said="${chat.said.length - 1}"]`), actions = prose.closest('.message-listitem').querySelector('[data-actions]');
          const parts = reply.text.split(/(?<=\s)/);
          let shown = 0;
          prose.textContent = '';
          actions.hidden = true;
          typing = setInterval(() => {
            shown += 2;
            const end = shown >= parts.length || !prose.isConnected;
            prose.innerHTML = spoken(parts.slice(0, end ? parts.length : shown).join(''));
            const scroll = box.querySelector('[data-scroll]');
            if (scroll) scroll.scrollTop = scroll.scrollHeight;
            if (!end) return;
            clearInterval(typing);
            typing = 0;
            actions.hidden = false;
          }, 40);
        }

        const hover = (over) => { if (over !== hovered) { hovered = over; fold(); } };
        root.addEventListener('pointermove', (e) => hover(box.contains(e.target)));
        root.addEventListener('pointerleave', () => hover(false));
        box.addEventListener('focusin', () => { engaged = true; fold(); });
        root.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) { engaged = false; fold(); } });
        T.on(box, 'click', '[data-pill]', () => { engaged = true; fold(); input().focus({ preventScroll: true }); });
        T.on(box, 'click', '[data-fold]', () => { chat.open = !chat.open; engaged = true; draw(); T.save(); });
        T.on(box, 'click', '[data-prompt]', (hit) => send(hit.textContent));
        T.on(box, 'click', '[data-model]', (hit) => T.menu(hit, MODELS.map((name) => ({ label: name, on: name === chat.model, run() { hit.querySelector('span').textContent = chat.model = name; T.save(); } }))));
        T.on(box, 'click', '[data-insert]', (hit) => text.append(toHtml(chat.said[hit.dataset.insert].text)));
        T.on(box, 'click', '[data-copy]', () => T.toast('Copying to clipboard was successful!'));
        T.on(box, 'submit', 'form', (form, e) => { e.preventDefault(); send(chat.draft); });
        T.on(box, 'input', '[role=textbox]', (field) => { chat.draft = field.innerText.replace(/\n$/, ''); write(); T.save(); });
        T.on(box, 'keydown', '[role=textbox]', (field, e) => {
          if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
          e.preventDefault();
          if (T.pref('Input/Enter Key Behavior', 'Enter to Send') !== 'Enter to Send' && !e.ctrlKey && !e.metaKey) document.execCommand('insertParagraph');
          else send(chat.draft);
        });
        T.on(box, 'paste', '[role=textbox]', (field, e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
        root.append(box);
        draw();
      }

      // ── The editor's page ──

      function drawNote(view, note, tab) {
        const can = !note.readOnly;
        const TOOL = 'self-center p-1 hover:enabled:bg-base-1000/5 dark:hover:enabled:bg-base-0/5 dark:hover:enabled:text-base-0 hover:enabled:text-base-1000 rounded-md transition disabled:cursor-not-allowed disabled:text-base-500 disabled:hover:text-base-500';
        const root = T.el(html`<div class="w-full h-full flex"><div class="h-full flex flex-col min-w-0 flex-1 relative"><div class="relative flex-1 w-full h-full flex justify-center" id="note-editor"><div class="w-full flex flex-col">
          <div class="shrink-0 w-full flex justify-between items-center px-1.5 md:px-3"><div class="w-full min-w-0 flex items-center">
            <div class="flex shrink-0 ms-px md:-ms-1"><button type="button" data-do="back" aria-label="Back" data-tip="Back" class="flex h-6 w-4 items-center justify-center rounded-md text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300">${icon('left', 'size-3')}</button></div>
            <input data-title class="w-full min-w-0 ms-0.5 text-sm font-normal bg-transparent outline-hidden" type="text" placeholder="Title" aria-label="Title" value="${note.title}"${can ? '' : raw(' disabled')}>
            <div data-generate class="self-center items-center z-10 translate-y-[0.5px] -translate-x-[0.5px] ps-2 pe-0.5 hidden"><button type="button" id="generate-title-button" data-do="generate" aria-label="Generate" data-tip="Generate" class="flex size-5 items-center justify-center self-center dark:hover:text-base-0 transition">${icon('n-sparkles', 'size-4')}</button></div>
            <div class="flex items-center gap-0.5 shrink-0">
              ${can && html`<div class="flex items-center gap-0.5 self-center min-w-fit" data-history dir="ltr"><button type="button" data-do="undo" aria-label="Undo" class="${TOOL}">${icon('n-undo', 'size-4')}</button><button type="button" data-do="redo" aria-label="Redo" class="${TOOL}">${icon('n-redo', 'size-4')}</button></div>`}
              <button type="button" data-do="menu" aria-label="Note Menu" class="p-1 bg-transparent hover:bg-base-0/5 transition rounded-lg">${icon('n-dots', 'size-5')}</button>
              ${!can && html`<div class="shrink-0 text-xs text-base-500 px-2 py-1">Read-Only Access</div>`}
            </div>
          </div></div>
          <div class="px-1.5"><div class="flex w-full bg-transparent overflow-x-auto scrollbar-none"><div class="flex gap-0.5 items-center text-xs font-normal text-base-500 dark:text-base-500 w-full">
            <div class="flex items-center gap-1 w-fit py-1 px-1.5 rounded-lg min-w-fit"><span>${madeAt(note.made)}</span></div>
            <div data-count class="flex items-center gap-1 px-1 min-w-fit"></div>
          </div></div></div>
          <div class="relative flex min-h-0 flex-1"><div class="relative min-w-0 flex-1 h-full flex flex-col"><div class="min-w-0 flex-1 h-full overflow-auto px-3 pb-32 relative flex flex-col" id="note-content-container" role="tabpanel" aria-label="${note.title}">
            <textarea hidden aria-label="Markdown" placeholder="Write something..." class="pt-2 flex-1 min-h-[12rem] w-full resize-none bg-transparent text-sm outline-hidden [field-sizing:content]"${can ? '' : raw(' readonly')}></textarea>
            <div data-rich><div dir="auto" class="relative w-full min-w-full input-prose-sm ps-4 pe-0.5 pt-2 flex-1 min-h-[12rem]"><div contenteditable="${String(can)}" role="textbox" id="note-${note.id}-main" aria-multiline="true" aria-label="Write something..." class="tiptap ProseMirror">${raw(note.body)}</div></div></div>
          </div></div></div>
        </div></div></div></div>`);
        const $ = (selector) => root.querySelector(selector), ed = $('.tiptap'), source = $('textarea'), title = $('[data-title]'), generate = $('[data-generate]'), scroller = $('#note-content-container');
        const text = prose(ed, () => {
          note.body = ed.innerHTML;
          note.at = Date.now();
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
          menu: (button) => T.menu(button, noteMenu(note, {
            copy: true,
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
        title.addEventListener('input', () => rename(note, title.value));
        title.addEventListener('focus', () => generate.classList.replace('hidden', 'flex'));
        title.addEventListener('blur', (e) => { if (!generate.contains(e.relatedTarget)) generate.classList.replace('flex', 'hidden'); });
        title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ed.focus(); } });
        generate.addEventListener('mousedown', (e) => e.preventDefault());
        // The frame may not open anything outside. T.go knows the links to things in here
        T.on(ed, 'click', 'a', (link, e) => { e.preventDefault(); T.go(link.getAttribute('href')); });
        source.addEventListener('input', () => text.replace(toHtml(source.value)));
        scroller.addEventListener('scroll', () => { note.scroll = scroller.scrollTop; T.save(); });

        view.append(root);
        count();
        showSource();
        if (can) formattingBar($('#note-editor'), ed, text, scroller);
        noteChat($('#note-editor'), note, text);
        return note.title || 'Untitled';
      }

      // For the pages of canvases and artifacts, and for a folder's own library
      T.library = {
        find: itemOf, rename, menu: noteMenu, remove: askDelete, open: openItem, groupOf,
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
          { id: 'palette', title: 'Spring palette', by: 'You', age: 0.4 * HOUR, made: 2 * DAY, tags: ['color', 'release'], md: `# Spring palette

One theme for the whole team, calm enough to read in all day. The color comes from the [teal we tried last week](/notes/teal).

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
          { id: 'mia', title: 'Meeting with Mia', by: 'You', age: 1 * DAY, made: 1 * DAY, tags: ['design'], md: `## Notes

1. The gallery cards need a bigger preview
2. Themes with an animation get a small mark
3. Mia tries the sidebar without a border

## Next

- [ ] Send Mia the two versions
- [x] Book a room for Thursday` },
          { id: 'teal', title: 'Color study: teal', by: 'You', age: 3 * DAY, made: 6 * DAY, tags: ['color'], md: `Teal at a hue of 192 with a chroma of 0.02 keeps the text calm. Above 0.05 the gray turns green and long chats get tiring.

**Decision:** 0.02 for the page, 0.12 for buttons.` },
          { id: 'fonts', title: 'Font pairings', by: 'Mia Chen', age: 5 * DAY, made: 9 * DAY, tags: ['design', 'writing'], md: `Three pairs worth a try:

- A round sans for the page, a mono for code
- One family for both, with a heavier title
- A serif for long notes only` },
          { id: 'ideas', title: 'Theme ideas', by: 'Jonas Weber', age: 12 * DAY, made: 20 * DAY, tags: [], md: `Teal and sand. Ink on paper. A night train with one warm lamp.

- [ ] Sketch the night train
- [ ] Ask Mia for paper textures` },
          { id: 'checklist', title: 'Release checklist', by: 'Priya Nair', readOnly: true, age: 43 * DAY, made: 60 * DAY, tags: ['release'], md: `Go through this for every theme:

- [x] Text has a contrast of at least 4.5
- [x] Dark and Light both looked at
- [x] Selected rows can be told apart
- [x] Nothing moves for people who asked for less motion` },
        ].map(({ md, age, made, ...note }) => ({ ...note, at: at - age, made: at - made, body: toHtml(md) }));
      }
    },
  });
})();
