// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The workspace, after components/workspace/ of Open WebUI 0.14.3: models, knowledge,
 * prompts, skills and tools. One list serves all five, and each kind has its editor.
 * T.params, the rows of Advanced Params, is here too: the playground shows them as well,
 * and has T.noFiles, T.copy and the access list from here.
 */
window.TDPMock.add({
  name: 'workspace',
  icons: {
    edit: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"></path></svg>',
    lock: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"></path></svg>',
    eye: '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"></path></svg>',
    pin: '<svg viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" fill="none" width="24" height="24" stroke-width="1.5"><path d="M9.5 14.5L3 21" stroke-linecap="round" stroke-linejoin="round"></path><path d="M5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.4974 13.1944L21.0065 8.5211L15.1568 2.67141L10.4834 8.18034L6.69713 7.78823L5.00007 9.48528Z" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    copy: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"></path></svg>',
    link: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M14 11.9976C14 9.5059 11.683 7 8.85714 7C8.52241 7 7.41904 7.00001 7.14286 7.00001C4.30254 7.00001 2 9.23752 2 11.9976C2 14.376 3.70973 16.3664 6 16.8714C6.36756 16.9525 6.75006 16.9952 7.14286 16.9952" stroke-linecap="round" stroke-linejoin="round"></path><path d="M10 11.9976C10 14.4893 12.317 16.9952 15.1429 16.9952C15.4776 16.9952 16.581 16.9952 16.8571 16.9952C19.6975 16.9952 22 14.7577 22 11.9976C22 9.6192 20.2903 7.62884 18 7.12383C17.6324 7.04278 17.2499 6.99999 16.8571 6.99999" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    download: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M6 20L18 20" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    share: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" stroke-width="1.5"><path d="M20 13V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V13" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 15V3M12 3L8.5 6.5M12 3L15.5 6.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    trash: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"></path></svg>',
    'check-circle': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"></path></svg>',
    minus: '<svg fill="none" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14"></path></svg>',
    'eye-off': '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"></path></svg>',
    'file-in': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"></path></svg>',
    'file-out': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"></path></svg>',
    owner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z"></path><path d="M4.271 18.346C4.271 18.346 6.50002 15.5 12 15.5C17.5 15.5 19.729 18.346 19.729 18.346"></path><path d="M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z"></path></svg>',
    tag: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M4 12 L8 7 H21 V17 H8 L4 12 Z" stroke="currentColor" fill="none"></path><circle cx="10" cy="12" r="0.75" fill="currentColor" stroke="currentColor"></circle></svg>',
    'f-lock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8"></path></svg>',
    'f-eye': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14Z"></path><path d="M21 12C19.1114 14.991 15.7183 18 12 18C8.2817 18 4.88856 14.991 3 12C5.29855 9.15825 7.99163 6 12 6C16.0084 6 18.7015 9.15825 21 12Z"></path></svg>',
    arrow: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"></path></svg>',
    clipboard: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"></path></svg>',
    valves: '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"></path></svg>',
    globe: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"></path></svg>',
    xmark: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" stroke-width="2"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"></path></svg>',
    more: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"></path></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path stroke-width="2" d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75Z"></path><path d="M8.5 13H15.5"></path><path d="M8.5 17H12"></path><path stroke-width="2" d="M13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25"></path></svg>',
    markdown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><rect x="3" y="6" width="18" height="12" rx="1.5"></rect><path d="M6 15V9L9 12L12 9V15"></path><path d="M16 9V15M14 13L16 15L18 13"></path></svg>',
    text: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h5.25m5.25-.75L17.25 9m0 0L21 12.75M17.25 9v12"></path></svg>',
    undo: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"></path></svg>',
  },
  css: `
.ws-files { width: 100%; flex-shrink: 0; }
@media (min-width: 48rem) { .ws-files { width: 17.5rem; } .ws-files.skill { width: 16rem; } .ws-back { display: none; } }
/* Too narrow for both: the files, or the one that is open */
@media (max-width: 47.99rem) { .ws-files:has(+ .ws-open), .ws-files + .ws-none { display: none; } }
`,
  run(T) {
    const { html, icon } = T;
    const GRID = 'grid grid-cols-[minmax(0,1fr)_9rem_8rem_9.5rem] items-center gap-x-4 px-2 @max-[48rem]:grid-cols-[minmax(0,1fr)_7rem_9.5rem] @max-[48rem]:gap-x-3 @max-[36rem]:grid-cols-[minmax(0,1fr)_auto] @max-[36rem]:gap-x-2';
    const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const ROW_BUTTON = 'flex size-6 items-center justify-center rounded-lg text-base-400 transition dark:text-base-500';
    const MAIN = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0';
    const QUIET = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 disabled:opacity-60 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0';
    const SMALL = 'shrink-0 rounded-lg px-1.5 py-0.5 text-base-500 transition hover:text-base-900 dark:hover:text-base-100';
    const VERSION = 'flex min-w-0 items-center gap-1.5 text-xs text-base-500 hover:text-base-900 dark:hover:text-base-100';
    const BOX = 'rounded-2xl border border-base-100/80 bg-base-50/60 dark:border-base-0/[0.04] dark:bg-base-0/[0.03]';
    const SETTING = 'grid w-full grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-2 rounded-md px-1 py-1.5 text-start text-xs font-normal focus-visible:outline focus-visible:outline-2 sm:grid-cols-[8rem_minmax(0,1fr)_auto]';
    const DOTTED = 'cursor-help underline decoration-dotted decoration-base-400/70 underline-offset-4 dark:decoration-base-500';
    const PANEL = 'm-auto max-w-full mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 border border-base-0 dark:border-base-850';
    const CLOSE = 'self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0';

    // ── What is in it ──

    const PEOPLE = T.people.filter((who) => who !== 'You').sort((a, b) => a.localeCompare(b));
    const BASES = ['Preview Model', 'Preview Model Mini', 'Reasoning Model'];
    const slug = (name, mark = '-') => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, mark).replace(/^[-_]|[-_]$/g, '');
    const copy = (value) => JSON.parse(JSON.stringify(value));
    const nobody = () => ({ open: false, write: false, people: {} });
    const uuid = () => 'xxxxxxxx-xxxx-4xxx-axxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
    const EMPTY = {
      models: () => ({ id: '', name: '', about: '', base: '', tags: [], system: '', params: {}, prompts: null, knowledge: [], tools: [], skills: [], features: ['Vision', 'File Upload', 'Code Interpreter', 'Machine', 'Citations', 'Status Updates', 'Memory', 'Follow Up Generation', 'Title Generation', 'Tags Generation', 'Builtin Tools'], start: [], builtin: BUILTIN.slice(1), voice: '' }),
      knowledge: () => ({ id: uuid(), name: '', about: '', files: [] }),
      prompts: () => ({ id: uuid(), name: '', command: '', tags: [], text: '' }),
      skills: () => ({ id: '', name: '', about: '', text: '' }),
      tools: () => ({ id: '', name: '', about: '', version: '', text: '"""\ntitle: \nversion: 0.1.0\n"""\n\n\nclass Tools:\n    def __init__(self):\n        pass\n' }),
    };
    const FEATURES = ['Vision', 'Audio Input', 'Video Input', 'File Upload', 'Preload files', 'Code Interpreter', 'Machine', 'Usage', 'Citations', 'Status Updates', 'Memory', 'Follow Up Generation', 'Title Generation', 'Tags Generation', 'Builtin Tools'];
    const BUILTIN = ['Visualizations', 'Time & Calculation', 'Ask User', 'Memory', 'Chat History', 'Users', 'Notes', 'Knowledge Base', 'Channels', 'Code Interpreter', 'To-dos', 'Canvas', 'Artifacts', 'Automations', 'Calendar', 'Skills', 'Tool Creation', 'Model Creation'];
    const blank = (kind) => ({ ...EMPTY[kind](), owner: T.me, on: true, access: nobody() });
    const HOUR = 60, DAY = 24 * HOUR;
    function sample(kind, name, owner, minutes, more) {
      const it = { ...blank(kind), name, owner, at: Date.now() - minutes * 6e4, ...more };
      it.id = it.id || slug(name, kind === 'tools' ? '_' : '-');
      // Its code is on GitHub, and comes once somebody opens it
      if (it.source) delete it.text;
      if (kind === 'prompts') it.command = slug(name);
      return it;
    }
    const python = (title, version, name, args, says, body) => `"""\ntitle: ${title}\nversion: ${version}\n"""\n\n\nclass Tools:\n    async def ${name}(self, ${args}) -> str:\n        """${says}"""\n${body.map((line) => '        ' + line).join('\n')}\n`;
    const S = T.store('workspace', {
      kind: 'models', view: '', edit: null, dialog: null,
      lists: Object.fromEntries(Object.keys(EMPTY).map((kind) => [kind, { q: '', sort: 'updated_at', down: true, access: '', source: '', owners: [], tags: [] }])),
      items: {
        models: [
          sample('models', 'Color Coach', 'You', 15, { about: 'Finds palettes and checks their contrast.', base: BASES[0], tags: ['design'], system: 'Suggest colors in OKLCH. Name the contrast of every pair of text and background.', params: { temperature: 0.6 }, knowledge: ['Brand guidelines'], tools: ['Contrast Meter'], pinned: true }),
          sample('models', 'Release Writer', 'Mia Chen', 5 * HOUR, { about: 'Turns a list of changes into notes people read.', base: BASES[0], tags: ['writing'], system: 'Write for people who use the theme, not for people who build it.' }),
          sample('models', 'CSS Reviewer', 'Jonas Weber', 3 * DAY, { about: 'Looks for selectors that a new version could break.', base: BASES[2], tags: ['code', 'design'], skills: ['Contrast check'] }),
          sample('models', 'Meeting Helper', 'You', 12 * DAY, { base: BASES[1], on: false }),
        ],
        knowledge: [
          sample('knowledge', 'Brand guidelines', 'You', 2 * HOUR, { about: 'Colors, type and tone', files: [
            { name: 'colors.md', text: '# Colors\n\nTeal 600 is for links and buttons.\nPink 500 marks what is new, once per page.\nText on a color needs a contrast of 4.5 or more.\n' },
            { name: 'tone.md', text: '# Tone\n\nShort sentences. Say what a setting does before how to change it.\n' },
            { name: 'type.md', text: '# Type\n\nInter for the interface, JetBrains Mono for code.\nNothing below 12 pixels.\n' },
          ] }),
          sample('knowledge', 'Theme recipes', 'Priya Nair', 2 * DAY, { about: 'How the themes of the gallery are built', files: [
            { name: 'glass.md', text: '# Glass\n\nA blurred panel needs a tint, or text on it gets lost over a bright picture.\n' },
            { name: 'gradients.md', text: '# Gradients\n\nThree colors are enough. Keep their lightness close together.\n' },
          ] }),
          sample('knowledge', 'Team handbook', 'Mia Chen', 20 * DAY, { about: 'Who does what, and when we meet', files: [{ name: 'week.md', text: '# The week\n\nMonday: plan.\nWednesday: design review.\nFriday: release, before noon.\n' }] }),
        ],
        prompts: [
          sample('prompts', 'Palette from a mood', 'You', 40, { tags: ['design', 'color'], text: 'Suggest a palette of six colors for this mood: {{mood}}.' }),
          sample('prompts', 'Review my CSS', 'Jonas Weber', DAY, { tags: ['code'], text: 'Review this CSS for contrast problems:\n\n{{css}}' }),
          sample('prompts', 'Name a theme', 'Priya Nair', 4 * DAY, { tags: ['design'], text: 'Give me ten short names for a theme with these colors: {{colors}}.' }),
          sample('prompts', 'Weekly summary', 'Mia Chen', 9 * DAY, { text: 'Summarize this in three sentences: {{CLIPBOARD}}' }),
        ],
        skills: [
          sample('skills', 'Contrast check', 'You', 3 * HOUR, { about: 'How to rate text on a background', text: '# Contrast check\n\nUse this when someone asks whether a text is readable.\n\n1. Take the text color and what is behind it.\n2. Work out the contrast ratio.\n3. Under 4.5, suggest the nearest color that passes.\n' }),
          sample('skills', 'Theme changelog', 'Mia Chen', 6 * DAY, { about: 'Notes for a new version of a theme', text: '# Theme changelog\n\nOne line per change, the most visible one first.\n' }),
          sample('skills', 'Light mode twin', 'Priya Nair', 11 * DAY, { about: 'Makes the light version of a dark theme', on: false, text: '# Light mode twin\n\nTurn the gray scale around, then lower the chroma of every accent a little.\n' }),
        ],
        tools: [
          sample('tools', 'Contrast Meter', 'You', 7 * HOUR, { about: 'Measures the contrast of two colors', version: '1.2.0', text: python('Contrast Meter', '1.2.0', 'contrast', 'text: str, background: str', 'Return the contrast ratio of two hex colors.', ['a, b = sorted((light(text), light(background)))', 'return f"{(b + 0.05) / (a + 0.05):.2f}"']) }),
          sample('tools', 'Palette Export', 'Jonas Weber', 5 * DAY, { about: 'Writes a palette as CSS variables', version: '0.4.1', text: python('Palette Export', '0.4.1', 'export', 'colors: list', 'Turn a list of colors into CSS variables.', ['lines = [f"--color-{i}: {c};" for i, c in enumerate(colors)]', 'return "\\n".join(lines)']) }),
          sample('tools', 'Team Calendar', 'Mia Chen', 16 * DAY, { about: 'Reads who is away this week', version: '2.0.0', on: false, text: python('Team Calendar', '2.0.0', 'away', 'week: int', 'Return who is away in a week.', ['return ", ".join(self.absences.get(week, []))']) }),
        ],
      },
    });
    // From contents.js: more of each, and the whole of what is only sketched above. A name that is
    // there already takes what is new about it, and a knowledge base keeps its files
    if (!S.filled) {
      S.filled = true;
      Object.entries(T.contents.workspace).forEach(([kind, list]) => list.forEach(({ name, owner, minutes, files, ...more }) => {
        const old = S.items[kind].find((it) => it.name === name);
        if (!old) { S.items[kind].push(sample(kind, name, owner, minutes, { ...more, ...(files && { files }) })); return; }
        Object.assign(old, more, files && { files: [...old.files.filter((file) => !files.some((f) => f.name === file.name)), ...files].sort((a, b) => a.name.localeCompare(b.name)) });
      }));
    }
    const KINDS = {
      models: { label: 'Models', one: 'Model', none: 'models', discover: 'Discover, download, and explore model presets', deleted: (it) => `Deleted ${it.id}` },
      knowledge: { label: 'Knowledge', one: 'Knowledge', none: 'knowledge', deleted: () => 'Knowledge deleted successfully.' },
      prompts: { label: 'Prompts', one: 'Prompt', none: 'prompts', discover: 'Discover, download, and explore custom prompts', deleted: (it) => `Deleted ${it.command}` },
      skills: { label: 'Skills', one: 'Skill', none: 'skills', discover: 'Discover, download, and explore community skills', deleted: () => 'Skill deleted successfully' },
      tools: { label: 'Tools', one: 'Tool', none: 'tools', discover: 'Discover, download, and explore custom tools', deleted: () => 'Tool deleted successfully' },
    };
    const find = (kind, id) => S.items[kind].find((it) => it.id === id);

    // ── Small things ──

    const logo = document.querySelector('.rail-logo img')?.src || '';
    const picture = (cls) => html`<img src="${logo}" alt="" class="${cls}">`;
    // The frame is a sandbox, which lets nothing in or out
    const noFiles = T.noFiles = window.__tdpDialogs.noFiles = () => T.toast('This preview can’t open or save files', 'error');
    const toClipboard = T.copy = (text, message = 'Copied to clipboard') => {
      const back = document.activeElement, field = T.el(html`<textarea style="position: fixed; opacity: 0">${text}</textarea>`);
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
      back?.focus();
      T.toast(message);
    };
    // The color of a tag, as utils/tags.ts takes it from the name
    const DOTS = ['bg-gray-400 dark:bg-gray-500', 'bg-blue-500', 'bg-violet-500', 'bg-pink-500', 'bg-red-500', 'bg-amber-500', 'bg-green-500', 'bg-teal-500'];
    const dotOf = (tag) => (tag ? DOTS[[...new TextEncoder().encode(tag)].reduce((a, b) => a + b, 0) % 8] : 'border border-dashed border-base-400');
    const names = (list) => (list.length ? html`<span class="min-w-0 truncate">${list.slice(0, 3).join(', ')}</span>${list.length > 3 ? html`<span class="shrink-0 text-base-500">+${list.length - 3}</span>` : ''}` : html`<span class="min-w-0 truncate">None</span>`);
    // Firefox has no field-sizing, so a text field that grows gets its height here
    function grow(root) {
      root.querySelectorAll('textarea[data-grow]').forEach((field) => { field.style.height = 'auto'; if (field.scrollHeight) field.style.height = field.scrollHeight + 'px'; });
    }

    // ── The list ──

    function rows(kind) {
      const f = S.lists[kind], q = f.q.trim().toLowerCase(), mine = S.view === 'created';
      const found = S.items[kind].filter((it) => {
        if (q && !`${it.name} ${it.about || ''} ${it.command || ''} ${kind === 'prompts' ? it.text : it.id}`.toLowerCase().includes(q)) return false;
        if (S.view && (it.owner === T.me) !== mine) return false;
        // Admins can write everywhere, and nothing here is connected to another service
        if ((!mine && f.access === 'read') || f.source === 'external') return false;
        if (!mine && f.owners.length && !f.owners.includes(it.owner)) return false;
        return !f.tags.length || f.tags.some((tag) => (tag ? it.tags.includes(tag) : !it.tags.length));
      });
      found.sort((a, b) => (f.sort === 'name' ? a.name.localeCompare(b.name) : a.at - b.at));
      return f.down ? found.reverse() : found;
    }
    function sections() {
      const f = S.lists[S.kind], all = S.items[S.kind], mine = S.view === 'created';
      const people = [...new Set(all.map((it) => it.owner))].sort(), tags = [...new Set(all.flatMap((it) => it.tags || []))].sort();
      const one = (label, icon, key, items, at = f) => ({ label, icon, items: [['', 'All'], ...items], value: at[key], set: (v) => { at[key] = v; } });
      const several = (label, icon, key, items) => ({ label, icon, items, value: f[key], set: (v) => { f[key] = v; } });
      return [
        one('Show', 'f-eye', 'view', [['created', 'Created by you'], ['shared', 'Shared with you']], S),
        !mine && one('Access', 'f-lock', 'access', [['write', 'Write'], ['read', 'Read Only']]),
        S.kind === 'knowledge' && one('Source', 'globe', 'source', [['local', 'Local'], ['external', 'Connected']]),
        !mine && several('Owner', 'owner', 'owners', people.map((name) => [name, name, T.avatar(name, '')])),
        tags.length && several('Tags', 'tag', 'tags', [['', 'Untagged'], ...tags.map((tag) => [tag, tag])].map(([value, label]) => [value, label, html`<span class="owui"><span class="mx-[0.1875rem] flex size-2 rounded-full ${dotOf(value)}"></span></span>`])),
      ].filter(Boolean);
    }
    const clearFilters = () => sections().forEach((s) => s.set(Array.isArray(s.value) ? [] : ''));
    function filterMenu() {
      const list = sections().map((s) => {
        const many = Array.isArray(s.value);
        return {
          label: s.label, icon: s.icon, value: many ? s.value.length || '' : s.items.find(([v]) => v === s.value)[1],
          sub: s.items.map(([value, label, icon]) => ({
            label, icon, on: many ? s.value.includes(value) : s.value === value,
            run() {
              s.set(!many ? value : s.value.includes(value) ? s.value.filter((v) => v !== value) : [...s.value, value]);
              table();
              return true;
            },
          })),
        };
      });
      return sections().some((s) => s.value.length) ? [...list, '-', { label: 'Clear filters', icon: 'xmark', run() { clearFilters(); table(); } }] : list;
    }
    function chips() {
      const set = sections().filter((s) => s.value.length);
      if (!set.length) return '';
      return html`<div class="flex flex-wrap items-center gap-1 px-1 pb-1.5">${set.map((s) => {
        const picked = [].concat(s.value).map((v) => s.items.find(([value]) => value === v));
        return html`<div class="inline-flex h-6 max-w-full items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-xs dark:border-base-850 dark:bg-base-850/50"><span class="flex h-full items-center ps-2 pe-1.5 text-base-500 dark:text-base-400">${s.label}</span><span class="flex h-full items-center px-1 text-base-400 dark:text-base-500">is</span><button type="button" data-do="filter" class="flex h-full min-w-0 items-center px-1.5 text-base-700 transition-colors hover:bg-base-100 dark:text-base-200 dark:hover:bg-base-800">${s.label === 'Tags' ? picked.slice(0, 3).map(([tag]) => html`<span class="me-1.5 size-1.5 shrink-0 rounded-full ${dotOf(tag)}"></span>`) : ''}<span class="truncate">${picked.length > 2 ? picked.length + ' selected' : picked.map(([, label]) => label).join(', ')}</span></button><button type="button" data-do="unfilter:${s.label}" class="flex h-full w-6 shrink-0 items-center justify-center border-s border-base-100 text-base-400 transition-colors hover:bg-base-100 hover:text-base-700 dark:border-base-850 dark:hover:bg-base-800 dark:hover:text-base-200" aria-label="Remove filter">${icon('xmark', 'size-3')}</button></div>`;
      })}<button type="button" data-do="unfilter" class="flex size-5 items-center justify-center rounded-full text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Clear filters" title="Clear filters">${icon('xmark', 'size-3')}</button></div>`;
    }

    function second(kind, it) {
      if (kind === 'models') return it.about || 'No description';
      if (kind === 'prompts') return it.text;
      return kind === 'knowledge' ? `${it.files.length === 1 ? '1 file' : it.files.length + ' files'} · ${it.about}` : it.about;
    }
    function row(kind, it) {
      const open = html`<div class="min-w-0" data-tip="${kind === 'prompts' ? it.name : kind === 'knowledge' ? it.about : it.id}"><a role="link" tabindex="0" class="focus-ring block truncate rounded text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200">${it.name}</a></div>`;
      const beside = {
        models: () => html`<div class="-ms-0.5 h-5 w-4 shrink-0" data-tip="Try in chat"><a role="link" tabindex="0" data-do="chat" aria-label="Try in chat: ${it.name}" class="focus-ring flex h-5 w-4 items-center justify-center rounded text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-200">${icon('arrow', 'size-3 -rotate-45')}</a></div>`,
        skills: () => html`<div data-badge class="font-normal bg-base-500/20 text-base-700 dark:text-base-200 w-fit px-[0.3125rem] me-0.5 rounded-lg text-xs uppercase line-clamp-1"${T.raw(it.on ? ' hidden' : '')}>Inactive</div>`,
        tools: () => it.version && html`<div class="min-w-0 max-w-[40%] shrink-0 truncate text-[0.6875rem] leading-5 text-base-500">v${it.version}</div>`,
      }[kind];
      const button = {
        prompts: () => html`<button class="${ROW_BUTTON}" type="button" data-tip="Copy Prompt" aria-label="Copy Prompt" data-do="copyPrompt:${it.id}">${icon('clipboard', 'size-4')}</button>`,
        tools: () => html`${it.funding && html`<button class="${ROW_BUTTON}" type="button" data-tip="Support" aria-label="Support" data-do="support">${icon('heart', 'size-4')}</button>`}<button class="${ROW_BUTTON}" type="button" data-tip="Valves" aria-label="Valves" data-do="valves:${it.id}">${icon('valves', 'size-4')}</button>`,
      }[kind];
      return html`<div class="${GRID} min-h-12 rounded-lg py-1.5 hover:bg-base-1000/[0.03] dark:hover:bg-base-0/[0.03] group cursor-pointer text-start ${it.hidden ? 'opacity-50 dark:opacity-50' : ''}" data-row="${it.id}" role="presentation">
<div class="flex min-w-0 items-center gap-2">${kind === 'models' || kind === 'tools' ? picture(it.on ? 'size-7 shrink-0 rounded-lg object-cover' : 'size-7 shrink-0 rounded-lg object-cover opacity-50') : ''}<div class="flex min-w-0 flex-1 flex-col overflow-hidden"><div class="flex min-w-0 flex-1 items-center overflow-hidden ${kind === 'models' ? 'gap-1' : 'gap-2'}">${open}${beside ? beside() : ''}</div><div class="mt-0.5 min-w-0"><div class="truncate text-xs leading-4 text-base-500 dark:text-base-400">${second(kind, it)}</div></div></div></div>
<div class="@max-[48rem]:hidden min-w-0 text-xs text-base-600 dark:text-base-400"><span class="flex w-full min-w-0 items-center gap-2">${T.avatar(it.owner, 'size-5')}<span class="min-w-0 truncate">${T.who(it.owner)}</span></span></div>
<div class="@max-[36rem]:hidden min-w-0"><div class="shrink-0 truncate text-xs leading-5 text-base-500 dark:text-base-400"><span data-tip="${T.fullDate(it.at)}">${T.fromNow(it.at)}</span></div></div>
<div class="flex min-w-0 items-center justify-end gap-1.5">${button ? button() : ''}<button class="${ROW_BUTTON}" type="button" aria-label="More" data-do="menu:${it.id}">${icon('more', 'size-4')}</button>${kind === 'knowledge' ? '' : html`<div class="flex h-6 items-center" data-tip="${it.on ? 'Enabled' : 'Disabled'}">${T.toggle(it.on, 'Enabled: ' + it.name, html`data-do="switch:${it.id}"`)}</div>`}</div></div>`;
    }
    function table() {
      const kind = S.kind, f = S.lists[kind], found = rows(kind), filtered = sections().some((s) => s.value.length);
      const head = (key, label, cls) => html`<button class="${cls}" type="button" data-do="sort:${key}">${label}${f.sort === key ? icon(f.down ? 'down' : 'up', 'size-2') : ''}</button>`;
      tabs();
      box.querySelector('[data-dot]').hidden = !filtered;
      T.fill(box.querySelector('[data-table]'), html`${chips()}${found.length
        ? html`<div class="@container" id="${KINDS[kind].one.toLowerCase()}-list"><div class="${GRID} min-h-6 text-xs text-base-500 dark:text-base-400">${head('name', 'Name', 'flex min-w-0 flex-1 items-center gap-1 py-0.5 text-start')}<div class="@max-[48rem]:hidden">Owner</div>${head('updated_at', 'Updated at', '@max-[36rem]:hidden flex min-w-0 items-center gap-1 py-0.5 text-start')}<span class="sr-only">Actions</span></div><div class="grid gap-y-0.5">${found.map((it) => row(kind, it))}</div></div>`
        : html`<div class="flex w-full flex-col items-center justify-center py-16 pb-24"><div class="max-w-sm text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No ${KINDS[kind].none} ${filtered || f.q ? 'found' : 'yet'}</div><div class="text-center text-xs leading-5 text-base-500">${filtered || f.q ? 'Try adjusting your search or filter to find what you are looking for.' : 'Items you create or that are shared with you will appear here.'}</div></div></div>`}`);
      T.save();
    }
    function list() {
      const kind = S.kind, k = KINDS[kind], q = S.lists[kind].q;
      const plus = html`<button class="${kind === 'knowledge' ? ROUND : 'focus-ring flex h-full w-6.5 items-center justify-center transition-colors hover:bg-base-100 hover:text-base-900 dark:hover:bg-base-850 dark:hover:text-base-0'}" type="button" aria-label="Create" title="Create" data-do="create">${icon('plus', 'size-3.5')}</button>`;
      T.fill(box, html`<h1 class="sr-only">${k.label}</h1><div class="space-y-0"><div class="flex h-8 flex-1 items-center w-full gap-2 pb-1">
<label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input data-search class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" value="${q}" aria-label="Search ${k.label}" placeholder="Search ${k.label}" maxlength="500"><button type="button" class="flex size-4 shrink-0 items-center justify-center rounded-full hover:text-base-700 dark:hover:text-base-200" aria-label="Clear search" data-do="clearSearch"${T.raw(q ? '' : ' hidden')}>${icon('xmark', 'size-3')}</button></label>
<div class="flex shrink-0 items-center gap-1"><button type="button" class="${ROUND}" aria-label="Filter" title="Filter  F" data-do="filter" data-filter>${icon('filter', 'size-3.75')}<span data-dot hidden class="absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-base-800 dark:bg-base-100"></span></button>
${kind === 'models' ? html`<button type="button" class="${ROUND}" aria-label="Actions" title="Actions" data-do="actions">${icon('more', 'size-3.5')}</button>` : ''}
${kind === 'knowledge' ? plus : html`<div class="flex h-6.5 shrink-0 items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-base-500 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400">${plus}<button type="button" class="focus-ring flex h-full items-center justify-center border-s border-base-100 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0 w-5" aria-label="Open create menu" title="Open create menu" data-do="createMenu">${icon('down', 'size-2.5')}</button></div>`}
</div></div><div data-table></div></div>
${k.discover ? html`<div class="mt-6 px-2 pb-8" data-community><div class="mb-0.5 text-[0.6875rem] font-normal text-base-400 dark:text-base-600">Made by Open WebUI Community</div><div class="min-w-0 py-1"><div class="line-clamp-1 text-[0.8125rem] font-normal text-base-700 dark:text-base-200">Discover a ${k.one.toLowerCase()}</div><div class="line-clamp-1 text-xs text-base-500 dark:text-base-500">${k.discover}</div></div></div>` : ''}`);
      table();
    }

    // ── The menus of the list ──

    function rowMenu(kind, it) {
      const edit = { label: 'Edit', icon: 'edit', run: () => openEditor(kind, it.id) };
      const access = { label: 'Access', icon: 'lock', run: () => openDialog({ type: 'access', kind, id: it.id }) };
      const share = T.has('Community Sharing') ? [{ label: 'Share', icon: 'share', off: true }] : []; // it leads to openwebui.com
      const clone = { label: 'Clone', icon: 'copy', run: () => cloneItem(kind, it) };
      const exports = (kind === 'skills' ? ['Export .skill', 'Export JSON', 'Export ZIP'] : ['Export']).map((label) => ({ label, icon: 'download', run: noFiles }));
      const remove = { label: 'Delete', icon: 'trash', run: () => removeItem(kind, it) };
      if (kind === 'knowledge') return [access, ...exports, remove];
      if (kind !== 'models') return [edit, access, ...share, clone, ...exports, '-', remove];
      return [edit, access,
        { label: it.hidden ? 'Show Model' : 'Hide Model', icon: it.hidden ? 'eye' : 'eye-off', run() { it.hidden = !it.hidden; table(); T.toast(`Model ${it.id} is now ${it.hidden ? 'hidden' : 'visible'}`); } },
        ...(T.shown('Models/Keep in Sidebar') ? [{ label: it.pinned ? 'Hide from Sidebar' : 'Keep in Sidebar', icon: 'pin', run() { it.pinned = !it.pinned; pins(); T.save(); } }] : []),
        clone, '-', { label: 'Copy Link', icon: 'link', run: () => toClipboard('/?model=' + it.id, 'Copied link to clipboard') }, ...exports, ...share, '-', remove];
    }
    function cloneItem(kind, it) {
      const twin = { ...copy(it), owner: T.me, on: true, hidden: false, pinned: false, access: nobody() };
      if (kind === 'prompts') return openDialog({ type: 'prompt', title: 'Clone Prompt', draft: { ...twin, id: uuid(), name: `${it.name} (Clone)`, command: it.command + '-clone' } });
      if (kind !== 'skills') return openEditor(kind, null, { ...twin, id: it.id + (kind === 'tools' ? '_clone' : '-clone'), name: `${it.name} (Clone)` });
      const mark = uuid().slice(0, 7);
      S.items.skills.push({ ...twin, id: `${it.id}-${mark}`, name: `${it.name} (${mark})`, at: Date.now() });
      openEditor('skills', `${it.id}-${mark}`);
    }
    function removeItem(kind, it) {
      const named = ['prompts', 'skills', 'tools'].includes(kind);
      T.confirm(named ? `Delete ${KINDS[kind].one.toLowerCase()}?` : 'Confirm your action', named ? `This will delete ${it.command || it.name}.` : 'This action cannot be undone. Do you wish to continue?', () => {
        S.items[kind] = S.items[kind].filter((other) => other !== it);
        table();
        pins();
        T.toast(KINDS[kind].deleted(it));
      });
    }
    function setAll(change, message) {
      S.items.models.forEach((it) => Object.assign(it, change));
      table();
      if (message) T.toast(message);
    }
    function createMenu() {
      const files = { models: ['Import JSON', 'Export JSON'], prompts: ['Import JSON', 'Export JSON'], skills: ['Import', 'Import from URL', 'Import folder', 'Export ZIP', 'Export JSON'], tools: ['Import from URL', 'Import JSON', 'Export JSON'] }[S.kind];
      return [{ label: 'Create', icon: 'edit', run: create }, ...files.map((label) => ({ label, icon: label.includes('URL') ? 'link' : label.startsWith('Import') ? 'file-in' : 'file-out', run: noFiles }))];
    }
    function create() {
      if (S.kind === 'knowledge') openDialog({ type: 'knowledge', draft: blank('knowledge') });
      else if (S.kind === 'prompts') openDialog({ type: 'prompt', title: 'Create Prompt', draft: blank('prompts') });
      else openEditor(S.kind, null);
    }
    // Models one keeps in the sidebar stand below the one that is there already
    function pins() {
      const at = document.querySelector('.side-section[data-section-id="models"] .side-section-body');
      if (!at) return;
      at.querySelectorAll('[data-pin]').forEach((row) => row.remove());
      S.items.models.filter((it) => it.pinned).forEach((it) => at.append(T.el(html`<div class="side-item" data-chat="new" data-pin>${picture('model-face')} <span class="label">${it.name}</span></div>`)));
    }

    // ── Advanced Params, as in chat/Settings/Advanced/AdvancedParams.svelte ──

    const PARAMS = [
      { key: 'temperature', label: 'Temperature', start: 0.8, max: 2, step: 0.05, tip: 'The temperature of the model. Increasing the temperature will make the model answer more creatively.' },
      { key: 'reasoning_effort', label: 'Reasoning Effort', start: 'medium' },
      { key: 'max_tokens', label: 'max_tokens', start: 128, max: 131072, step: 1 },
      { key: 'top_k', label: 'top_k', start: 40, max: 1000, step: 1 },
      { key: 'top_p', label: 'top_p', start: 0.9, max: 1, step: 0.05 },
      { key: 'min_p', label: 'min_p', start: 0, max: 1, step: 0.05 },
      { key: 'frequency_penalty', label: 'frequency_penalty', start: 1.1, min: -2, max: 2, step: 0.05 },
      { key: 'presence_penalty', label: 'presence_penalty', start: 0, min: -2, max: 2, step: 0.05 },
      { key: 'seed', label: 'Seed', start: '', hint: 'Enter Seed' },
      { key: 'stop', label: 'Stop Sequence', start: '', hint: 'Enter stop sequence' },
    ];
    // A click on one of these goes to its next value
    const CYCLES = [
      { key: 'stream_response', label: 'Stream Chat Response', values: [[undefined, 'Default'], [true, 'On'], [false, 'Off']], tip: 'When enabled, the model will respond to each chat message in real-time, generating a response as soon as the user sends a message.' },
      { key: 'stream_delta_chunk_size', label: 'Stream Delta Chunk Size', values: [[undefined, 'Default'], [1, 'Custom']], min: 1, max: 128, step: 1, tip: 'The stream delta chunk size for the model. Increasing the chunk size will make the model respond with larger pieces of text at once.' },
      { key: 'function_calling', label: 'Function Calling', values: [[undefined, 'Default'], ['native', 'Native'], ['legacy', 'Legacy']], tip: 'Native mode (default) leverages the model’s built-in tool-calling capabilities. Legacy mode works with a wider range of models by calling tools once before execution via prompt injection.' },
      { key: 'reasoning_tags', label: 'Reasoning Tags', values: [[undefined, 'Default'], [true, 'Enabled'], [false, 'Disabled']], tip: 'Enable, disable, or customize the reasoning tags used by the model.' },
    ];
    // T.params(values, 'grid') is the markup, and T.onParams(element, () => values, changed) makes it work
    T.params = (values, grid) => {
      const label = (text, tip) => html`<label class="min-w-0 text-xs text-base-800 transition-colors duration-150 dark:text-base-200 self-center font-normal ${tip ? 'underline decoration-dotted decoration-base-400/70 underline-offset-4 dark:decoration-base-500' : ''}" data-tip="${tip || ''}">${text}</label>`;
      const line = 'flex min-h-7 items-center justify-between gap-2.5 w-full py-0.5', shown = PARAMS.filter(({ key }) => values[key] !== undefined);
      const input = (p) => (p.max
        ? html`<div class="flex mt-0.5 space-x-2"><div class="flex-1"><input type="range" data-param="${p.key}" aria-label="${p.label}" min="${p.min || 0}" max="${p.max}" step="${p.step}" value="${values[p.key]}" class="w-full h-2 rounded-lg appearance-none cursor-pointer dark:bg-base-700"></div><div><input type="number" data-param="${p.key}" aria-label="${p.label}" min="${p.min || 0}" max="${p.max}" step="${p.step}" value="${values[p.key]}" class="bg-transparent text-center w-14"></div></div>`
        : html`<div class="flex mt-0.5 space-x-2"><input type="text" data-param="${p.key}" aria-label="${p.label}" placeholder="${p.hint || p.label}" value="${values[p.key]}" class="text-sm w-full bg-transparent outline-hidden outline-none font-normal text-base-900 dark:text-base-100"></div>`);
      return html`<div class="${grid ? 'grid grid-cols-1 gap-x-5 gap-y-1 text-xs text-base-900 dark:text-base-100 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-1 text-xs text-base-900 dark:text-base-100'}">
${CYCLES.map((c) => html`<div><div class="${line}">${label(c.label, c.tip)}<button type="button" data-cycle="${c.key}" class="p-1 px-3 text-xs flex rounded-sm transition shrink-0 outline-hidden font-normal text-base-900 dark:text-base-100"><span class="ms-2 self-center">${c.max ? c.values[+(values[c.key] !== undefined)][1] : c.values.find(([v]) => v === values[c.key])[1]}</span></button></div>${c.max && values[c.key] !== undefined ? input(c) : ''}</div>`)}
${shown.map((p) => html`<div><div class="${line}">${label(p.label, p.tip)}<button type="button" data-unset="${p.key}" aria-label="Remove ${p.label}" class="flex shrink-0 rounded-sm p-1 text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300">${icon('xmark', 'size-3')}</button></div>${input(p)}</div>`)}
<div class="flex items-center gap-2 py-0.5 ${grid ? 'max-sm:mt-2' : 'mt-2'}"><button type="button" data-more class="flex w-full items-center justify-between text-base-500 dark:text-base-400"><span>Add parameter</span>${icon('plus', 'size-3 text-base-400 dark:text-base-500')}</button></div></div>`;
    };
    T.onParams = (root, values, changed) => {
      const set = (key, value) => { if (value === undefined) delete values()[key]; else values()[key] = value; changed(true); };
      T.on(root, 'click', '[data-cycle]', (hit) => {
        const c = CYCLES.find(({ key }) => key === hit.dataset.cycle), all = c.values.map(([v]) => v), now = values()[c.key];
        set(c.key, c.max && now !== undefined ? undefined : all[(all.indexOf(now) + 1) % all.length]);
      });
      T.on(root, 'click', '[data-unset]', (hit) => set(hit.dataset.unset));
      T.on(root, 'click', '[data-more]', (hit) => T.menu(hit, PARAMS.filter(({ key }) => values()[key] === undefined).map((p) => ({ label: p.label, run: () => set(p.key, p.start) })), { align: 'start' }));
      T.on(root, 'input', '[data-param]', (hit) => {
        const { param } = hit.dataset, number = hit.type !== 'text';
        if (number && !hit.validity.valid) return;
        values()[param] = number ? hit.valueAsNumber : hit.value;
        root.querySelectorAll(`[data-param="${param}"]`).forEach((other) => { if (other !== hit) other.value = hit.value; });
        changed(false);
      });
    };

    // ── What the editors share ──

    function openEditor(kind, id, start) {
      const draft = kind === 'knowledge' ? null : copy(start || (id ? find(kind, id) : blank(kind)));
      S.kind = kind;
      S.edit = { kind, id, draft, was: JSON.stringify(id ? draft : blank(kind)), note: '', open: {}, file: null, indexed: false, editing: null };
      show();
    }
    const dirty = () => !!S.edit?.draft && JSON.stringify(S.edit.draft) !== S.edit.was;
    function leave(next) {
      const go = () => { S.edit = null; next?.(); show(); };
      if (dirty()) T.confirm('Discard unsaved changes?', 'Your unsaved changes will be lost.', go);
      else go();
    }
    // Returns false where something is missing, after the toast for it
    function keep(kind, draft, id, message) {
      const taken = S.items[kind].some((it) => it.id !== id && (it.id === draft.id || (kind === 'prompts' && it.command === draft.command)));
      if (taken) return bad(`Uh-oh! This ${{ models: 'model id', prompts: 'command' }[kind] || 'id'} is already registered. Please choose another ${{ models: 'model id', prompts: 'command' }[kind] || 'id'} string.`);
      // Access is saved by its own dialog, once there is something to give access to
      if (id) Object.assign(find(kind, id), { ...copy(draft), access: find(kind, id).access, at: Date.now() });
      else S.items[kind].push({ ...copy(draft), at: Date.now() });
      T.toast(message);
      pins();
      return true;
    }
    function bad(message) { T.toast(message, 'error'); return false; }

    const back = () => html`<button class="flex h-6 w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-md text-xs text-base-400 transition-colors duration-75 hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" type="button" data-do="back">${icon('left', 'size-3')}<span>Back</span></button>`;
    const accessButton = (cls = '') => html`<button type="button" data-do="access" class="${cls} focus-ring flex shrink-0 items-center gap-1 rounded-lg bg-base-50 px-2 py-1 text-xs font-normal text-base-900 transition ring-1 ring-inset ring-base-200 hover:bg-base-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-base-850 dark:text-base-100 dark:ring-base-800 dark:hover:bg-base-800">${icon('lock', 'size-3 shrink-0')}<span class="shrink-0">Access</span></button>`;
    const version = (name, cls = VERSION) => html`<button type="button" data-do="version:${name}" class="${cls}"><span class="truncate">${name}</span>${icon('down', 'size-3 shrink-0')}</button>`;
    const saveButton = (label, off) => html`<button type="button" data-do="save" data-save class="${MAIN}"${T.raw(off ? ' disabled' : '')}>${label}</button>`;
    const note = (hint) => html`<input type="text" data-note class="min-w-0 flex-1 border-0 bg-transparent px-1 text-xs outline-hidden focus:ring-0 placeholder:text-base-400" aria-label="Commit message" placeholder="${hint}" value="${S.edit.note}">`;
    const field = (key, value, hint, cls) => html`<input data-bind="${key}" class="${cls}" placeholder="${hint}" aria-label="${hint}" value="${value}">`;
    const tags = (list) => html`<div class="flex flex-wrap items-center gap-1 w-full">${list.map((tag) => html`<button type="button" data-do="untag:${tag}" aria-label="Remove ${tag}" class="flex items-center gap-1 px-1.5 py-[0.0625rem] rounded-full bg-base-100/50 dark:bg-base-800/50 border border-base-100 dark:border-base-800 text-base-600 dark:text-base-300 text-xs font-normal hover:bg-base-100 dark:hover:bg-base-800 transition-colors"><span class="line-clamp-1">${tag}</span>${icon('xmark', 'size-3')}</button>`)}<div class="flex-1 min-w-24"><input data-tag autocomplete="off" class="w-full px-0.5 text-xs bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Add a tag..." aria-label="Add a tag"></div></div>`;

    // ── The model editor ──

    const PARTS = {
      about: ({ draft: d }) => html`<div class="mb-1 flex w-full items-center justify-between"><button class="grid w-full grid-cols-[7rem_minmax(0,1fr)] items-center gap-2 rounded-sm text-start text-xs font-normal text-base-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:grid-cols-[8rem_minmax(0,1fr)]" type="button" data-do="custom" aria-pressed="${String(d.about !== null)}"><span class="font-normal text-base-600 dark:text-base-400">Description</span><span class="justify-self-end">${d.about === null ? 'Default' : 'Custom'}</span></button></div>${d.about === null ? '' : html`<textarea data-grow data-bind="about" aria-label="Description" placeholder="Add a short description about what this model does" class="w-full resize-none overflow-y-hidden bg-transparent py-1 text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 font-normal text-base-900 dark:text-base-100" rows="1">${d.about}</textarea>`}`,
      base: ({ draft: d }) => html`<button type="button" data-do="base" aria-haspopup="listbox" aria-label="Selected model: ${d.base}" class="focus-ring relative w-full outline-hidden focus:outline-hidden"><div class="flex w-full min-w-0 text-start px-0.5 bg-transparent text-xs font-normal text-base-900 dark:text-base-100 justify-between placeholder-base-400"><span class="min-w-0 flex-1 truncate">${d.base || 'Select a base model'}</span>${icon('down', 'ms-1 size-2.5 shrink-0 self-center')}</div></button>`,
      tags: ({ draft: d }) => tags(d.tags),
      params: (e) => {
        const many = Object.keys(e.draft.params).length;
        return html`<button type="button" class="${SETTING}" data-do="fold:params" aria-expanded="${String(!!e.open.params)}"><span class="text-base-600 dark:text-base-400"><span class="${DOTTED}" data-tip="Override generation settings such as temperature, token limits, and sampling. Unmodified settings use the provider defaults.">Advanced Params</span></span><span class="text-base-900 dark:text-base-100">${many ? many + ' modified' : 'Default'}</span>${icon('right', e.open.params ? 'size-3 text-base-400 transition-transform rotate-90' : 'size-3 text-base-400 transition-transform')}</button>${e.open.params ? html`<div class="px-3 pb-2 pt-1" data-params>${T.params(e.draft.params, 'grid')}</div>` : ''}`;
      },
      prompts: (e) => setting(e, 'prompts', 'Prompts', 'Set the starter suggestions people see when opening a new chat with this model.', html`<span class="truncate text-base-900 dark:text-base-100">${e.draft.prompts ? `Custom · ${e.draft.prompts.length}` : 'Default'}</span>`, () => suggestions(e.draft.prompts)),
      knowledge: (e) => picker(e, 'knowledge', 'Attach knowledge bases, notes, or files for this model to reference in chats.'),
      tools: (e) => picker(e, 'tools', 'Connect tools this model can call to retrieve information or perform actions.'),
      skills: (e) => picker(e, 'skills', 'Attach reusable instructions and resources for specific tasks.'),
      features: (e) => setting(e, 'features', 'Features', 'Choose which features are available for this model, and which start enabled in new chats.', summary(FEATURES, e.draft.features), () => html`${switches('features', FEATURES, e.draft.features)}${e.draft.features.includes('Code Interpreter') ? html`<div class="mt-2 px-1 text-xs text-base-500 dark:text-base-400">Start enabled in new chats</div>${switches('start', ['Code Interpreter'], e.draft.start)}` : ''}`),
      builtin: (e) => (e.draft.features.includes('Builtin Tools') ? setting(e, 'builtin', 'Builtin Tools', 'Choose which built-in tools this model can use when Builtin Tools is enabled.', summary(BUILTIN, e.draft.builtin), () => switches('builtin', BUILTIN, e.draft.builtin)) : ''),
      voice: (e) => setting(e, 'voice', 'Voice', 'Configure the realtime voice, voice avatar, and text-to-speech voice for this model.', html`<span class="truncate text-base-900 dark:text-base-100" data-voice>${e.draft.voice || 'Default'}</span>`, () => html`<div class="grid min-h-8 grid-cols-[7rem_minmax(0,1fr)] items-center gap-2 px-1 text-xs sm:grid-cols-[8rem_minmax(0,1fr)]"><label for="tts-voice-input" class="self-center text-xs font-normal text-base-600 dark:text-base-400">TTS Voice</label><input type="text" id="tts-voice-input" data-bind="voice" value="${e.draft.voice}" class="w-full font-normal text-base-900 dark:text-base-100 block h-5 py-0 text-xs leading-5 bg-transparent outline-hidden" placeholder="e.g. alloy, echo, shimmer"></div>`),
      json: (e) => html`<div class="flex w-full items-center gap-2 transition-opacity ${e.open.json ? '' : 'opacity-30 hover:opacity-60 focus-within:opacity-60'}"><button type="button" data-do="fold:json" class="flex h-7 min-w-0 flex-1 items-center justify-between gap-3 rounded-sm text-start text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" aria-expanded="${String(!!e.open.json)}"><span class="font-normal">JSON Preview</span><span aria-hidden="true">${e.open.json ? 'Hide' : 'Show'}</span></button><button class="px-1.5 py-0.5 text-xs flex rounded-sm" type="button" data-do="copyJson">Copy</button></div>${e.open.json ? html`<pre class="overflow-x-auto py-1 text-xs text-base-700 dark:text-base-300" data-json>${json(e)}</pre>` : ''}`,
    };
    const paint = (part) => { const at = box.querySelector(`[data-part="${part}"]`); if (at) { T.fill(at, PARTS[part](S.edit)); grow(at); } };
    const part = (name, e, cls = '') => html`<div data-part="${name}" class="${cls}">${PARTS[name](e)}</div>`;
    const setting = (e, name, label, tip, value, body) => html`<details class="group/setting min-w-0" data-open="${name}"${T.raw(e.open[name] ? ' open' : '')}><summary class="cursor-pointer list-none [&::-webkit-details-marker]:hidden ${SETTING}"><span class="text-base-800 dark:text-base-200"><span class="${DOTTED}" data-tip="${tip}">${label}</span></span>${value}${icon('right', 'size-3 text-base-400 transition-transform group-open/setting:rotate-90')}</summary><div class="pb-2 ps-3 pt-1">${body()}</div></details>`;
    const summary = (all, on) => html`<span class="flex min-w-0 items-center gap-1 text-base-900 dark:text-base-100" data-summary>${names(all.filter((name) => on.includes(name)))}</span>`;
    const switches = (key, all, on) => html`<div class="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">${all.map((name) => html`<div class="flex min-h-8 items-center justify-between gap-3 px-1 text-xs font-normal text-base-900 dark:text-base-100"><span>${name}</span>${T.toggle(on.includes(name), name, html`data-do="feature:${key}:${name}"`)}</div>`)}</div>`;
    const picker = (e, kind, tip) => html`<button type="button" class="${SETTING}" data-do="pick:${kind}" aria-haspopup="true"><span class="text-base-600 dark:text-base-400"><span class="${DOTTED}" data-tip="${tip}">${KINDS[kind].label}</span></span><span class="flex min-w-0 items-center gap-1 text-base-900 dark:text-base-100">${names(e.draft[kind])}</span>${icon('right', 'size-3 text-base-400')}</button>`;
    function suggestions(list) {
      const link = 'shrink-0 hover:text-base-900 dark:hover:text-base-100';
      if (!list) return html`<div class="flex items-center justify-between gap-3 px-1 py-1 text-xs text-base-500 dark:text-base-400"><span>Using default prompt suggestions</span><button type="button" class="${link}" data-do="suggest:custom">Customize</button></div>`;
      const small = 'min-w-0 w-full bg-transparent text-[0.8125rem] font-normal leading-5 text-base-900 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500';
      return html`<div class="space-y-0">${list.length ? list.map((p, i) => html`<div class="rounded-xl px-2 py-1.5 focus-within:bg-base-50 dark:focus-within:bg-base-850"><div class="flex items-start gap-2"><textarea data-grow data-suggest="${i}:text" class="min-h-5 min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-[0.8125rem] font-normal leading-5 text-base-900 outline-hidden placeholder:text-base-500 dark:text-base-100 dark:placeholder:text-base-400" rows="1" placeholder="Write a prompt…" aria-label="Prompt">${p.text}</textarea><button type="button" data-do="suggest:${i}" class="flex size-5 shrink-0 items-center justify-center text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-label="Remove prompt suggestion">${icon('xmark', 'size-3')}</button></div>
<details class="group/prompt mt-0.5"><summary class="flex w-fit max-w-full cursor-pointer list-none items-center gap-1 text-xs text-base-500 dark:text-base-400 [&::-webkit-details-marker]:hidden">${icon('right', 'size-3 shrink-0 transition-transform group-open/prompt:rotate-90')}<span class="shrink-0">Display text</span><span class="truncate text-base-600 dark:text-base-300">${[p.title, p.subtitle].filter(Boolean).join(' · ')}</span></summary><div class="grid gap-2 py-1.5 sm:grid-cols-2">${[['title', 'Title', 'e.g. Tell me a fun fact'], ['subtitle', 'Subtitle', 'e.g. about the Roman Empire']].map(([key, label, hint]) => html`<label class="flex min-w-0 flex-col gap-0.5 text-xs text-base-500 dark:text-base-400"><span>${label}</span><input data-suggest="${i}:${key}" class="${small}" placeholder="${hint}" value="${p[key]}"></label>`)}</div></details></div>`) : html`<p class="px-2 py-1 text-xs text-base-500 dark:text-base-400">No suggestion prompts</p>`}
<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-xs text-base-500 dark:text-base-400"><button type="button" data-do="suggest:add" aria-label="Add prompt suggestion" class="flex items-center gap-1.5 px-2 py-1 text-xs text-base-500 hover:text-base-700 disabled:opacity-40 dark:text-base-400 dark:hover:text-base-300">${icon('plus', 'size-3')}Add prompt</button><div class="ms-auto flex max-w-full flex-wrap items-center justify-end gap-3 px-2 py-1"><button type="button" class="${link}" data-do="suggest:default">Use default</button></div></div></div>`;
    }
    function json({ draft: d }) {
      return JSON.stringify({ id: d.id, base_model_id: slug(d.base), name: d.name, params: { ...d.params, ...(d.system && { system: d.system }) }, meta: { description: d.about, suggestion_prompts: d.prompts, tags: d.tags.map((name) => ({ name })), knowledge: d.knowledge, toolIds: d.tools, skillIds: d.skills, capabilities: Object.fromEntries(FEATURES.map((name) => [slug(name, '_'), d.features.includes(name)])) } }, null, 2);
    }
    function modelEditor(e) {
      const d = e.draft, half = 'grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]';
      const label = (text, tip) => html`<span class="${DOTTED}" data-tip="${tip}">${text}</span>`;
      return html`<div class="flex h-full min-h-0 w-full flex-col">
<div class="flex shrink-0 items-center gap-3 px-3">${back()}${e.id ? version('Production') : ''}<div class="ms-auto flex shrink-0 items-center gap-1 pe-0.5">${T.language()}${accessButton()}</div></div>
<div class="min-h-0 w-full flex-1 overflow-y-auto px-1 scrollbar-hover"><div class="w-full px-1">
<div class="flex min-w-0 w-full flex-col gap-3"><div class="relative mt-2 w-full h-20"><div aria-hidden="true" class="[mask-image:linear-gradient(to_bottom,black_15%,rgba(0,0,0,0.65)_40%,transparent_85%)] absolute inset-0 h-full w-full rounded-xl bg-base-100 dark:bg-base-850"></div></div>
<div class="relative flex min-w-0 flex-1 items-center gap-3.5 px-3 md:px-5 pb-1 -mt-9"><div class="relative flex size-12 shrink-0 items-center overflow-hidden rounded-xl bg-transparent ring-1 ring-base-200/70 dark:ring-base-0/10">${picture('size-full object-cover')}</div><div class="min-w-0 w-full flex-1">${field('name', d.name, 'Model Name', 'w-full min-w-0 bg-transparent text-base leading-tight text-base-900 outline-hidden placeholder:text-base-300 dark:text-base-0 dark:placeholder:text-base-700 md:text-lg')}<input data-bind="id" class="block w-full bg-transparent py-0.5 text-xs text-base-500 outline-hidden placeholder:text-base-300 dark:text-base-500 dark:placeholder:text-base-700" placeholder="Model ID" aria-label="Model ID" value="${d.id}"${T.raw(e.id ? ' disabled' : '')}></div></div>
<div class="flex min-w-0 flex-col gap-3 px-3 md:px-5">${part('about', e)}<div class="flex min-w-0 flex-col gap-2"><div class="${half} items-center"><div class="text-xs font-normal text-base-600 dark:text-base-400">${label('Base Model (From)', 'Choose the underlying model that generates responses for this custom model.')}</div>${part('base', e, 'min-w-0')}</div><div class="${half} items-start"><div class="pt-1 text-xs font-normal text-base-600 dark:text-base-400">${label('Tags', 'Add tags to organize models and make them easier to find.')}</div>${part('tags', e, 'min-w-0')}</div></div></div></div>
<div class="px-2.5 md:px-4"><section class="mt-6"><div class="space-y-2 px-1"><div class="flex items-center justify-between gap-2 py-1 text-xs font-normal text-base-600 dark:text-base-400">${label('System Prompt', 'Set instructions that guide how this model behaves throughout a chat.')}</div><textarea data-grow data-bind="system" aria-label="System Prompt" placeholder="Write your model system prompt content here&#10;e.g.) You are Mario from Super Mario Bros, acting as an assistant." class="min-h-12 w-full resize-none overflow-y-hidden bg-transparent py-1 text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 font-normal text-base-900 dark:text-base-100" rows="2">${d.system}</textarea></div>
<div class="mt-2 space-y-0.5">${part('params', e)}${part('prompts', e)}</div></section>
<hr class="my-3 border-base-100/60 dark:border-base-850/60"><div class="my-3 space-y-0.5">${['knowledge', 'tools', 'skills'].map((name) => part(name, e))}</div><div class="space-y-0.5">${['features', 'builtin', 'voice'].map((name) => part(name, e))}</div>
<div class="my-2 text-xs text-base-400 dark:text-base-500">${part('json', e)}</div></div></div></div>
<div class="flex shrink-0 items-center justify-end gap-2 py-2 px-3">${note('Describe this change')}${saveButton(e.id ? 'Save & Update' : 'Save & Create', e.id && !dirty())}</div></div>`;
    }
    // The list of knowledge, tools or skills to attach, with a search
    function pick(kind, hit) {
      const chosen = () => S.edit.draft[kind];
      T.popup(hit.children[1], (panel) => {
        const label = KINDS[kind].label;
        T.fill(panel, html`<div class="flex items-center gap-2 px-2 py-1">${icon('search', 'size-3.5 shrink-0 text-base-500')}<input class="min-w-0 w-full bg-transparent py-0.5 text-xs placeholder:text-base-500 dark:placeholder:text-base-400 outline-hidden" aria-label="Search ${label.toLowerCase()}" placeholder="Search ${label.toLowerCase()}"></div><div class="max-h-72 overflow-y-auto" data-found></div><div class="flex items-center justify-end gap-3 px-2 py-1 text-xs text-base-500 dark:text-base-400"><button type="button" class="hover:text-base-900 dark:hover:text-base-100" data-manage>Manage</button><button type="button" class="hover:text-base-900 dark:hover:text-base-100" data-done>Done</button></div>`);
        const search = panel.querySelector('input');
        const fill = () => {
          const found = S.items[kind].filter((it) => it.name.toLowerCase().includes(search.value.trim().toLowerCase()));
          T.fill(panel.querySelector('[data-found]'), found.length ? found.map((it) => html`<button type="button" data-name="${it.name}" aria-pressed="${String(chosen().includes(it.name))}" class="flex min-h-7 w-full items-center gap-2 rounded-xl px-2 py-1 text-start text-xs hover:bg-base-50 dark:hover:bg-base-800"><span class="min-w-0 flex-1 truncate">${it.name}</span>${chosen().includes(it.name) ? icon('check', 'size-3.5 shrink-0 text-base-500 dark:text-base-400') : ''}</button>`) : html`<div class="px-2 py-1.5 text-xs text-base-400 dark:text-base-500">No results</div>`);
        };
        search.addEventListener('input', fill);
        T.on(panel, 'click', '[data-name]', ({ dataset: { name } }) => {
          S.edit.draft[kind] = chosen().includes(name) ? chosen().filter((other) => other !== name) : [...chosen(), name];
          fill();
          // The button stays, since the menu is tied to it
          T.fill(hit.children[1], names(chosen()));
          touched();
        });
        T.on(panel, 'click', '[data-done]', T.closeMenu);
        T.on(panel, 'click', '[data-manage]', () => { T.closeMenu(); leave(() => { S.kind = kind; }); });
        fill();
        requestAnimationFrame(() => search.focus());
      }, { align: 'start', cls: 'flex w-80 max-w-[calc(100vw-2rem)] flex-col p-1 text-base-900 dark:text-base-100' });
    }

    // ── A prompt: a page to edit one, a dialog to make one ──

    const promptForm = (d, isNew, title) => html`<div class="flex h-full min-h-0 min-w-0 flex-col"><div class="flex min-h-7 shrink-0 items-center justify-between gap-2">${isNew ? html`<span class="text-xs text-base-500">${title}</span>` : back()}<div class="flex shrink-0 items-center gap-1 pe-0.5">${isNew ? html`<button type="button" class="p-1 text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button>` : accessButton()}</div></div>
<div class="shrink-0 px-1 pb-2">${field('name', d.name, 'Prompt Name', 'w-full bg-transparent text-sm outline-hidden')}<div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500"><div class="flex min-w-0 flex-1 items-center gap-0.5"><span>/</span>${field('command', d.command, 'command', 'min-w-0 flex-1 bg-transparent outline-hidden')}</div>${isNew ? '' : html`<div class="min-w-0 max-w-[45%]"><button type="button" data-do="copyId" class="w-full truncate font-mono text-xs text-base-400 hover:text-base-700 dark:hover:text-base-300">${d.id}</button></div>`}</div><div class="mt-1" data-tags>${tags(d.tags)}</div></div>
<div class="flex min-h-0 flex-1 flex-col overflow-hidden ${BOX}"><div class="flex shrink-0 flex-wrap items-center justify-end gap-1 px-2.5 py-1.5 text-xs"><div class="min-w-0 flex-auto">${isNew ? html`<span class="text-base-500">Prompt Content</span>` : version('Live', 'flex max-w-full items-center gap-2 py-0.5 text-base-500 hover:text-base-900 dark:hover:text-base-100')}</div><span class="px-1 text-base-400" data-tip="Use {{variable}} for values to fill in">{{variable}}</span><button type="button" data-do="copyText" class="shrink-0 p-0.5 text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Copy content">${icon('clipboard', 'size-3.5')}</button></div><textarea data-bind="text" spellcheck="false" class="min-h-0 w-full flex-1 resize-none bg-transparent px-3 py-2 font-mono text-xs leading-relaxed outline-hidden" aria-label="Prompt Content" placeholder="Write a summary in 50 words that summarizes {{topic}}.">${d.text}</textarea></div>
<div class="flex shrink-0 flex-wrap items-center gap-2 py-2">${isNew ? html`<div class="flex-1"></div>` : note('Describe what changed...')}${isNew ? html`<button type="button" class="${MAIN}" data-do="savePrompt">Save & Create</button>` : saveButton('Save')}</div></div>`;
    const promptReady = (d) => (d.name.trim() && d.text.trim() && /^[a-z0-9_-]+$/i.test(d.command)) || bad('Enter a name, content, and a valid command.');

    // ── A skill or a tool: its text ──

    // Where the editor from code.js goes, once the page around it is there
    const CODE = html`<div class="h-full min-h-0 w-full" data-code-host></div>`;
    let codeField = null;
    function mountCode() {
      const host = box.querySelector('[data-code-host]'), e = S.edit, d = e?.draft;
      if (!host) return;
      if (e.kind === 'knowledge') {
        const { text } = find('knowledge', e.id).files.find((f) => f.name === e.file);
        codeField = T.code(host, { text: e.editing ?? text, kind: 'markdown', readOnly: e.editing === null, label: 'File content', hint: 'Add content here', onInput(now) { e.editing = now; touched(); } });
        return;
      }
      let latest; // the text on GitHub. The draft has one of its own only where it differs
      codeField = T.code(host, {
        text: d.text, source: d.source, ...(e.kind === 'skills' && { kind: 'markdown', label: 'Skill Instructions', hint: 'Enter skill instructions in markdown...' }),
        onInput(text) {
          if (text === latest) delete d.text; else d.text = text;
          const at = box.querySelector('[data-size]');
          if (at) at.firstChild.data = size(text);
          touched();
        },
        onLoad(text) { latest = text; follow(e, text); },
      });
    }
    const header = (text) => Object.fromEntries([...(/^\s*"""([^]*?)"""/.exec(text)?.[1] || '').matchAll(/^(\w+):[ \t]*(.*)$/gm)].map((m) => [m[1], m[2].trim()]));
    // GitHub can be ahead of what this page was packed with. A description of one's own stays
    function follow(e, text) {
      const { version, description } = header(text), was = JSON.parse(e.was), packed = T.contents.workspace.tools.find((it) => it.source === e.draft.source);
      for (const it of [e.id && find('tools', e.id), e.id && was, e.draft].filter(Boolean)) {
        if (version) it.version = version;
        if (description && it.about === packed.about) it.about = description;
      }
      e.was = JSON.stringify(was);
      box.querySelector('[data-bind="about"]').value = e.draft.about;
      touched();
    }
    // A tool from GitHub has no text of its own until somebody changes it
    const hasText = (d) => (d.text === undefined ? Boolean(d.source) : Boolean(d.text.trim()));
    const size = (text) => { const bytes = new Blob([text]).size; return bytes < 1024 ? bytes.toFixed(1) + ' B' : (bytes / 1024).toFixed(1) + ' KB'; };
    const fileRow = (name, text, on, more) => html`<div role="presentation" class="flex h-7 min-w-0 items-center rounded-xl ${on ? 'bg-base-100 dark:bg-base-0/8' : 'hover:bg-base-100 dark:hover:bg-base-0/8'}"><button type="button" data-do="file:${name}" class="flex h-full min-w-0 flex-1 items-center gap-1.5 ps-5 pe-1 text-start text-xs">${icon(name === 'SKILL.md' ? 'markdown' : 'file', 'shrink-0 size-3.5 text-base-400 dark:text-base-500')}<span class="min-w-0 flex-1 truncate">${name}</span><span class="shrink-0 text-[0.6875rem] text-base-400" data-size>${size(text)}</span></button>${more ? html`<button type="button" aria-label="More" data-do="fileMenu:${name}" class="me-1 flex size-5 shrink-0 items-center justify-center text-base-400">${icon('more', 'shrink-0 size-3')}</button>` : html`<span class="w-2"></span>`}</div>`;
    const idText = (d) => html`<div class="shrink-0 truncate font-mono" data-id>${d.id}</div>`;

    function skillEditor(e) {
      const d = e.draft;
      return html`<div class="flex h-full min-h-0 min-w-0 flex-col"><div class="flex shrink-0 items-center justify-between gap-2">${back()}<div class="flex shrink-0 items-center gap-1 pe-0.5">${T.language()}${accessButton()}</div></div>
<div class="shrink-0 pb-2 px-1">${field('name', d.name, 'Skill Name', 'w-full bg-transparent text-sm outline-hidden')}<div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500">${field('about', d.about, 'Skill Description', 'min-w-0 flex-1 bg-transparent text-sm outline-hidden')}${idText(d)}</div></div>
<div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-base-100/50 bg-base-50/60 dark:border-base-0/[0.025] dark:bg-base-0/[0.03] md:flex-row"><div class="ws-files skill border-e border-base-50 p-1.5 dark:border-base-850/30"><div class="mb-1 flex h-7">${version('Current', 'flex h-7 max-w-full items-center gap-2 rounded-lg bg-transparent px-2 text-xs text-base-500 transition hover:text-base-900 dark:hover:text-base-100')}</div>${fileRow('SKILL.md', d.text, true)}</div>
<div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-base-0 dark:bg-base-900"><div class="flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-xs"><span class="min-w-0 flex-1 truncate text-base-500">SKILL.md</span><button type="button" class="${SMALL}" data-do="copyText">Copy</button><button type="button" class="${SMALL}" data-do="noFiles">Download</button></div><div class="min-h-0 flex-1">${CODE}</div></div></div>
<div class="flex shrink-0 justify-end gap-3 py-2">${note('Describe this change')}${saveButton(e.id ? 'Save' : 'Save & Create')}</div></div>`;
    }
    function toolEditor(e) {
      const d = e.draft;
      return html`<div class="flex h-full min-h-0 min-w-0 flex-col"><div class="flex shrink-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-3">${back()}${e.id ? version('Production') : ''}</div><div class="flex shrink-0 items-center gap-1 pe-0.5">${T.language()}${accessButton()}</div></div>
<div class="flex shrink-0 items-center gap-2.5 pb-2 px-1">${picture('size-9 shrink-0 rounded-lg object-cover')}<div class="min-w-0 w-full flex-1">${field('name', d.name, 'Tool Name', 'w-full bg-transparent text-sm outline-hidden')}<div class="flex min-w-0 items-center gap-2 text-xs text-base-500">${idText(d)}${field('about', d.about, 'Tool Description', 'min-w-0 flex-1 bg-transparent text-sm outline-hidden')}</div></div></div>
<div class="min-h-0 flex-1 overflow-hidden rounded-lg">${CODE}</div>
<div class="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-xs text-base-500"><div class="min-w-[min(14rem,100%)] flex-1">Warning: Tools can execute arbitrary code. Only install tools from sources you trust.</div><div class="ms-auto flex min-w-0 max-w-full shrink-0 items-center gap-3">${note('Describe this change')}${saveButton('Save', e.id && !dirty())}</div></div></div>`;
    }

    // ── A knowledge base: its files and what stands in them ──

    function knowledgePage(e) {
      const it = find('knowledge', e.id);
      return html`<div class="flex h-full min-h-0 w-full flex-col overflow-hidden" id="collection-container"><div class="flex min-h-7 shrink-0 items-center justify-between gap-2 pe-0.5">${back()}${accessButton()}</div>
<div class="shrink-0 px-1 pb-2.5"><input data-knowledge="name" class="w-full bg-transparent text-sm outline-hidden" aria-label="Knowledge Name" placeholder="Knowledge Name" value="${it.name}"><div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500"><input data-knowledge="about" class="min-w-0 flex-1 bg-transparent outline-hidden" aria-label="Knowledge Description" placeholder="Knowledge Description" value="${it.about}"><button type="button" class="max-w-[40%] shrink-0 truncate font-mono" title="Click to copy ID" data-do="copyId">${it.id}</button></div></div>
<div class="mb-2 flex min-h-0 flex-1 overflow-hidden ${BOX}" data-files></div></div>`;
    }
    function files() {
      const e = S.edit, it = find('knowledge', e.id), open = it.files.find((f) => f.name === e.file);
      const found = it.files.filter((f) => f.name.toLowerCase().includes((e.q || '').toLowerCase()));
      const mode = (label, on, act) => html`<button type="button" data-do="${act}" class="shrink-0 px-1 py-0.5 ${on ? '' : 'text-base-400'}" aria-pressed="${String(on)}">${label}</button>`;
      T.fill(box.querySelector('[data-files]'), html`<div class="ws-files flex h-full min-h-0 flex-col border-e border-base-50 dark:border-base-850/30"><div class="flex shrink-0 items-center p-1.5">${icon('search', 'mx-1 size-3.5 shrink-0 text-base-400')}<input data-file-search class="h-7 min-w-0 flex-1 bg-transparent px-1 text-xs outline-none" aria-label="Search Files" placeholder="Search Files" value="${e.q || ''}"><button type="button" data-do="addMenu" class="px-1 py-1.5 rounded-xl bg-transparent transition text-xs flex items-center text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Add Content">${icon('plus', 'w-4 h-4')}</button></div><div class="min-h-0 flex-1 overflow-auto p-1.5"><div class="mb-1 px-2 py-1 text-xs text-base-400">All files</div>${found.length ? found.map((f) => fileRow(f.name, f.text, f === open, true)) : html`<div class="px-2 py-1 text-xs text-base-500">No files</div>`}</div></div>
${open ? html`<div class="ws-open flex min-h-0 min-w-0 flex-1 flex-col bg-base-0 dark:bg-base-900"><div class="flex h-8 shrink-0 items-center gap-1 px-2.5 text-xs"><button type="button" class="ws-back flex shrink-0 items-center gap-1 whitespace-nowrap pe-1 text-base-500" aria-label="Back to files" data-do="file:">${icon('left', 'size-3.5')}Back</button><span class="min-w-0 flex-1 truncate text-base-500">${open.name}</span>${mode('Preview', !e.indexed, 'indexed')}${mode('Indexed text', e.indexed, 'indexed:1')}${e.editing === null ? html`<button type="button" class="${QUIET}" data-do="editFile">Edit</button>` : html`<button type="button" class="${QUIET}" data-do="cancelFile">Cancel</button><button type="button" class="${MAIN}" data-do="saveFile">Save</button>`}</div><div class="min-h-0 flex-1">${CODE}</div></div>` : html`<div class="ws-none flex min-w-0 flex-1 items-center justify-center bg-base-0 text-xs text-base-400 dark:bg-base-900">Select a file to preview</div>`}`);
      mountCode();
      T.save();
    }

    // ── Dialogs. S.dialog says which one is open, so that a rebuild can bring it back ──

    let dialogNow = null;
    const dialogHead = (title, cls = 'pb-2') => html`<div class="flex justify-between dark:text-base-100 px-4 pt-3 ${cls}"><div class="text-sm font-medium self-center">${title}</div><button type="button" class="${CLOSE}" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div>`;
    const accessOf = (d) => { const it = d.type !== 'access' ? d.draft : T.sharing[d.kind] ? T.sharing[d.kind].find(d.id) : d.id ? find(d.kind, d.id) : S.edit.draft; return it.access ||= nobody(); };
    // Who an entry of the list is: a person by name, 'team:design' or 'group:editors'
    function principal(key) {
      const [, kind, id] = /^(team|group):(.*)$/.exec(key) || [], from = { team: T.stored('teams').list, group: (T.stored('search').lists || {}).groups }[kind] || [];
      if (!kind) return { key, kind: 'person', name: key, who: [key] };
      const it = from.find((one) => (one.id || one.v.Name) === id);
      if (!it) return null;
      return kind === 'team' ? { key, kind, name: it.name, sign: it.icon, archived: it.archived, who: it.members.map((m) => m.who) } : { key, kind, name: it.v.Name, n: it.n || 0, who: it.who || [] };
    }
    T.principal = principal;
    const teamsAndGroups = () => [...(T.has('Teams') ? (T.stored('teams').list || []).filter((t) => !t.archived).map((t) => 'team:' + t.id) : []), ...((T.stored('search').lists || {}).groups || []).map((g) => 'group:' + (g.id || g.v.Name))].map(principal);
    const ORDER = ['team', 'group', 'person'];
    const inOrder = (list) => list.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.name.localeCompare(b.name));
    // `chat` is the Share dialog's: people can only read, and a link can be open to everyone. `closed` is never public
    const accessControl = T.accessControl = (a, { chat, label, extra } = {}) => {
      const list = inOrder(Object.keys(a.people).map(principal).filter((p) => p && (p.kind !== 'team' || T.has('Teams'))));
      const face = (p) => (p.kind === 'person' ? T.avatar(p.name, 'size-5') : p.kind === 'team' ? html`<span class="flex size-5 items-center justify-center rounded-full bg-base-100 text-base-500 dark:bg-base-850 dark:text-base-400">${p.sign ? html`<span class="team-emoji" style="font-size: 0.6875rem">${p.sign}</span>` : icon('team', 'size-3')}</span>` : html`<div class="size-5 rounded-full bg-base-100 dark:bg-base-850 flex items-center justify-center text-xs">${p.name[0].toUpperCase()}</div>`);
      return html`<div class="flex flex-col gap-2"><div class="-mx-1 rounded-xl bg-base-50/60 px-3 py-2 dark:bg-base-0/[0.03]"><div class="flex"><button type="button" data-do="visibility" class="flex h-6 items-center gap-2 rounded-md text-[0.8125rem] font-medium text-base-800 transition hover:text-base-950 dark:text-base-200 dark:hover:text-base-0">${icon(a.open ? 'globe' : 'lock', 'size-3.5 text-base-500 dark:text-base-400')}<span class="sr-only">Visibility</span><span>${a.open === 'link' ? 'Open' : a.open ? 'Public' : label || 'Private'}</span>${icon('down', 'size-3 text-base-400 dark:text-base-500')}</button></div><p class="mt-0.5 text-xs leading-5 text-base-500 dark:text-base-400">${a.open === 'link' ? 'Anyone with the link can view' : a.open ? 'Accessible to all users' : 'Only select users and groups with permission can access'}</p>${a.open && !chat ? html`<div class="flex w-full items-center justify-between gap-3 border-t border-base-100/70 pt-2 mt-2 dark:border-base-0/5"><div class="self-center text-xs">Allow public write access</div>${T.toggle(a.write, 'Allow public write access', html`data-do="publicWrite"`)}</div>` : ''}</div>${extra}
<div class="flex items-center justify-between text-xs font-normal text-base-500 my-0.5"><div>Access List</div><button class="px-2 py-1 bg-transparent hover:bg-base-100 dark:hover:bg-base-800 rounded-lg transition text-xs font-normal flex items-center gap-1" type="button" data-do="addAccess">${icon('plus', 'size-3')}Add Access</button></div>
<div class="flex flex-col gap-1">${list.map((p) => html`<div data-principal="${p.key}" class="flex items-center gap-2 justify-between text-sm w-full transition ${p.kind === 'person' ? 'border-b border-base-50/50 dark:border-base-850/50 pb-1.5 last:border-0' : 'pb-1'}"><div class="flex items-center gap-2 min-w-0 flex-1">${face(p)}<div class="min-w-0 text-sm flex items-center gap-2"><span class="truncate">${T.who(p.name)}</span>${p.kind === 'person' ? '' : html`<span class="shrink-0 text-xs text-base-400 font-normal">${p.kind === 'team' ? p.who.length : p.n} members</span>`}</div></div><div class="flex justify-end items-center gap-1.5 shrink-0">${chat ? html`<div class="font-normal bg-blue-500/20 text-blue-700 dark:text-blue-200 w-fit px-[0.3125rem] me-0.5 rounded-lg text-xs uppercase">Read</div>` : html`<button type="button" data-do="level:${p.key}" aria-label="Access level" class="flex items-center gap-1 bg-transparent text-sm">${a.people[p.key] === 'write' ? 'Write' : 'Read'}${icon('down', 'size-3')}</button>`}<button type="button" data-do="revoke:${p.key}" aria-label="Remove ${p.name}" class="rounded-full py-1 transition hover:text-base-900 dark:hover:text-base-100 text-base-500 dark:text-base-400 px-0">${icon('xmark', 'size-4')}</button></div></div>`)}${list.length || a.open ? '' : html`<div class="text-xs text-base-500 text-center py-3">No access grants. Private to you.</div>`}</div></div>`;
    };
    // The buttons of that list, for whoever shows it: `get` finds what it is about, `after` runs once it has changed
    T.accessActs = (get, after, closed) => ({
      visibility: (_, hit) => T.menu(hit, [[closed || 'Private', 'lock', false], ...(closed ? [] : [['Public', 'globe', true]])].map(([label, icon, open]) => ({ label, icon, on: !!get().open === open, run() { const a = get(); if (a.open === open) return; a.open = open; a.write = false; after(); } })), { align: 'start' }),
      publicWrite(_, hit) { get().write = T.flip(hit); after(true); },
      level: (key, hit) => T.menu(hit, ['read', 'write'].map((level) => ({ label: level === 'read' ? 'Read' : 'Write', on: get().people[key] === level, run() { get().people[key] = level; after(); } }))),
      revoke(key) { delete get().people[key]; after(); },
    });
    const sharingOf = (d) => T.sharing[d.kind] || {};
    const DIALOGS = {
      access(d) {
        const { title, closed: label, extra } = sharingOf(d), it = title && T.sharing[d.kind].find(d.id);
        return html`<div role="document" class="w-[30rem] rounded-2xl ${PANEL}">${dialogHead(title ? title(it) : 'Access Control')}<div class="w-full px-4 pb-3 dark:text-base-0">${accessControl(accessOf(d), { label, extra: extra && extra(it) })}</div></div>`;
      },
      // AddAccessModal.svelte and its MemberSelector.svelte: whoever isn't in the list yet
      addAccess: (d, access = accessOf(d)) => {
        const { q, picked } = d.adding, all = [...teamsAndGroups(), ...PEOPLE.map(principal)].filter((p) => !(p.key in access.people) && p.name.toLowerCase().includes(q.trim().toLowerCase()));
        const row = (p) => { const on = picked.includes(p.key); return html`<div class="text-xs flex items-center justify-between w-full"><button type="button" data-do="person:${p.key}" aria-pressed="${String(on)}" class="px-3 ${p.kind === 'person' ? 'py-1' : 'py-1.5'} flex min-w-0 flex-1 items-center gap-2 text-start font-normal text-base-900 dark:text-base-0">${p.kind === 'person' ? T.avatar(p.name, 'size-6') : p.kind === 'team' ? p.sign ? html`<span class="team-emoji size-4" style="font-size: 0.875rem">${p.sign}</span>` : icon('team', 'size-4 shrink-0') : ''}<span class="min-w-0 truncate">${p.name}</span>${p.kind === 'person' ? '' : html`<span class="shrink-0 text-base-500">${p.kind === 'team' ? p.who.length : p.n}</span>`}</button><div class="px-3 py-1"><button type="button" role="checkbox" data-do="person:${p.key}" aria-checked="${String(on)}" aria-label="${p.name}" class="${on ? 'bg-base-1000 outline-base-1000' : 'outline-base-200 hover:outline-base-500 hover:bg-base-50 dark:hover:bg-base-800'} focus-ring outline -outline-offset-1 outline-[1.5px] dark:outline-base-600 text-white transition-all rounded-sm inline-block w-3.5 h-3.5 relative">${on ? icon('check', 'size-3 mx-auto') : ''}</button></div></div>`; };
        const chosen = (kind, name) => { const some = picked.map(principal).filter((p) => p && p.kind === kind); return some.length > 0 && html`<div class="mx-1 mb-1.5"><div class="text-xs text-base-500 mx-0.5 mb-1">${some.length} ${name}</div><div class="flex gap-1 flex-wrap">${some.map((p) => html`<button type="button" data-do="person:${p.key}" class="inline-flex items-center gap-1 px-2 py-1 bg-base-100/50 dark:bg-base-850 rounded-lg text-xs">${p.name}${icon('xmark', 'size-3')}</button>`)}</div></div>`; };
        const part = (kind, name) => { const some = all.filter((p) => p.kind === kind); return some.length > 0 && html`<div class="text-xs text-base-500 mb-1 mx-1">${name}</div><div class="${kind === 'person' ? '' : 'mb-3'}">${inOrder(some).map(row)}</div>`; };
        return html`<div class="w-[30rem] rounded-3xl ${PANEL}">${dialogHead('Add Access', 'mb-1')}<div class="flex w-full flex-col px-3 pb-3 dark:text-base-200">${chosen('team', 'teams')}${chosen('group', 'groups')}${chosen('person', 'users')}<div class="mb-1 flex items-center gap-1.5 px-1 py-1 text-base-400">${icon('search', 'size-3.5 shrink-0')}<input data-people class="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-base-900 shadow-none outline-none placeholder:text-base-400 focus:ring-0 dark:text-base-100" placeholder="Search" aria-label="Search" value="${q}"></div>
<div class="w-full max-h-96 overflow-y-auto rounded-lg">${part('team', 'Teams')}${part('group', 'Groups')}${part('person', 'Users')}${all.length ? '' : html`<div class="text-base-500 text-xs text-center py-5 px-10">No users were found.</div>`}</div>
<div class="flex justify-end pt-2 text-sm font-normal gap-1.5"><button type="button" class="${MAIN}" data-do="grant">Add</button></div></div></div>`;
      },
      knowledge: ({ draft: d }) => html`<div class="w-[42rem] rounded-3xl ${PANEL}"><div class="flex justify-between items-center dark:text-base-100 px-4 pt-3 pb-2"><h3 class="text-sm font-medium">Create a knowledge base</h3><button class="self-center shrink-0 ms-2" type="button" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div><div class="flex flex-col px-4 pb-3"><div class="w-full flex flex-col gap-2.5"><div><label for="knowledge-name" class="block text-xs text-base-500 mb-2">What are you working on?</label><input id="knowledge-name" data-bind="name" value="${d.name}" class="w-full mt-1 text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Name your knowledge base"></div><div><label for="knowledge-description" class="block text-xs text-base-500 mb-2">What are you trying to achieve?</label><textarea id="knowledge-description" data-bind="about" class="w-full mt-1 resize-none text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" rows="6" placeholder="Describe your knowledge base and objectives">${d.about}</textarea></div></div><div class="mt-2">${accessControl(d.access)}</div><div class="flex justify-end pt-3 gap-2"><button type="button" class="${QUIET}" data-do="closeDialog">Cancel</button><button type="button" class="${MAIN}" data-do="saveKnowledge">Create Knowledge</button></div></div></div>`,
      prompt: (d) => html`<div class="${PANEL} !w-[calc(100vw-2rem)] sm:!w-[calc(100vw-3rem)] lg:!w-[calc(100vw-4rem)] !max-w-[80rem] h-[min(54rem,calc(100dvh-4rem))] max-h-[calc(100dvh-4rem)] flex flex-col rounded-3xl"><div class="h-full min-h-0 w-full min-w-0 overflow-hidden px-5 pt-3 pb-1">${promptForm(d.draft, true, d.title)}</div></div>`,
      text: ({ draft: d }) => html`<div class="${PANEL} flex h-full w-full flex-col rounded-3xl"><div class="flex justify-end px-4 pt-3"><button type="button" class="${CLOSE}" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div><div class="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-2 px-5 py-4 dark:text-base-200">${field('name', d.name, 'Title', 'w-full text-3xl bg-transparent outline-hidden')}<textarea data-bind="text" aria-label="Content" class="w-full min-h-0 flex-1 bg-transparent outline-none resize-none text-base leading-relaxed placeholder:text-base-300 dark:placeholder:text-base-600" placeholder="Write something...">${d.text}</textarea></div><div class="flex justify-end p-4"><button type="button" class="${MAIN}" data-do="saveText">Save</button></div></div>`,
    };
    T.addAccess = DIALOGS.addAccess;
    T.accessButton = accessButton;
    const dialogBody = (d) => DIALOGS[d.adding ? 'addAccess' : d.type](d);
    function openDialog(d) {
      S.dialog = d;
      const el = T.modal(dialogBody(d), '', () => {
        // Another one may have taken its place by now
        if (dialogNow !== el) return;
        dialogNow = null;
        S.dialog = null;
        if (d.adding && !d.direct) openDialog({ ...d, adding: null });
        else if (d.back) sharingOf(d).back(d.back);
        T.save();
      });
      dialogNow = el;
      listen(el, () => S.dialog?.draft);
      T.save();
    }
    function repaintDialog() {
      T.fill(dialogNow.querySelector('.page-modal'), dialogBody(S.dialog));
      T.save();
    }
    function accessChanged(isDrawn) {
      const d = S.dialog;
      if (d.type === 'access' && d.id) T.toast('Saved');
      window.dispatchEvent(new Event('tdp:access'));
      if (d.direct) T.closeModal(); else if (d.adding) openDialog({ ...d, adding: null }); else if (isDrawn) T.save(); else repaintDialog();
    }
    // `back` goes to T.sharing[kind].back once the dialog is closed, `direct` leaves the list to the dialog it came from
    T.openAccess = (kind, id, more) => openDialog({ type: 'access', kind, id, ...more });

    // ── What the buttons do, by their data-do ──

    const DO = {
      tab: (kind) => leave(() => { S.kind = kind; }),
      open: (id) => openEditor(S.kind, id),
      back: () => leave(),
      noFiles,
      chat: () => T.chat('new'),
      menu: (id, hit) => T.menu(hit, rowMenu(S.kind, find(S.kind, id))),
      filter: () => T.menu(box.querySelector('[data-filter]'), filterMenu),
      actions: (_, hit) => T.menu(hit, [
        { label: 'Enable All', icon: 'check-circle', run: () => setAll({ on: true }) },
        { label: 'Disable All', icon: 'minus', run: () => setAll({ on: false }) }, '-',
        { label: 'Show All', icon: 'eye', run: () => setAll({ hidden: false }, 'All models are now visible') },
        { label: 'Hide All', icon: 'eye-off', run: () => setAll({ hidden: true }, 'All models are now hidden') },
      ]),
      create,
      createMenu: (_, hit) => T.menu(hit, createMenu()),
      unfilter(label) {
        if (label) { const s = sections().find((s) => s.label === label); s.set(Array.isArray(s.value) ? [] : ''); } else clearFilters();
        table();
        box.querySelector('[data-filter]').focus();
      },
      clearSearch() { S.lists[S.kind].q = ''; list(); box.querySelector('[data-search]').focus(); },
      sort(key) {
        const f = S.lists[S.kind];
        f.down = f.sort === key ? !f.down : key !== 'name';
        f.sort = key;
        table();
        box.querySelector(`[data-do="sort:${key}"]`).focus();
      },
      switch(id, hit) {
        const it = find(S.kind, id), row = hit.closest('[data-row]');
        it.on = T.flip(hit);
        hit.parentNode.dataset.tip = it.on ? 'Enabled' : 'Disabled';
        row.querySelector('img')?.classList.toggle('opacity-50', !it.on);
        const badge = row.querySelector('[data-badge]');
        if (badge) badge.hidden = it.on;
        T.save();
      },
      copyPrompt(id, hit) {
        toClipboard(find('prompts', id).text);
        T.fill(hit, icon('check', 'size-4'));
        setTimeout(() => { if (hit.isConnected) T.fill(hit, icon('clipboard', 'size-4')); }, 2000);
      },
      valves: (id) => T.valves('tools', id),
      support: () => T.support(),

      access: () => openDialog({ type: 'access', kind: S.edit.kind, id: S.edit.id }),
      version: (_, hit) => T.versionMenu(hit, find(S.edit.kind, S.edit.id)),
      save() {
        const e = S.edit, d = e.draft, one = KINDS[e.kind].one;
        if (e.kind === 'models') {
          if (!d.id.trim()) return bad('Model ID is required.');
          if (!d.name.trim()) return bad('Model Name is required.');
          if (!d.base) return bad('Base Model is required.');
          if (keep('models', d, e.id, e.id ? 'Model updated successfully' : 'Model created successfully!')) { S.edit = null; show(); }
          return;
        }
        if (e.kind === 'prompts' ? !promptReady(d) : !(d.name.trim() && d.id && hasText(d)) && !bad('Please fill in all fields.')) return;
        if (e.kind === 'tools' && d.text !== undefined) d.version = header(d.text).version || '';
        if (!keep(e.kind, d, e.id, `${one} ${e.id ? 'updated' : 'created'} successfully`)) return;
        if (!e.id) return openEditor(e.kind, d.id);
        // What was open stays open, with one's place in the text and what Ctrl+Z knows
        Object.assign(e, { was: JSON.stringify(d), note: '' });
        box.querySelector('[data-note]').value = '';
        T.title(title(), tab);
        touched();
      },
      custom() {
        const e = S.edit, now = e.draft.about;
        e.draft.about = now === null ? e.about || '' : null;
        e.about = now;
        paint('about');
        touched();
      },
      base: (_, hit) => T.menu(hit, BASES.map((name) => ({ label: name, on: S.edit.draft.base === name, run() { S.edit.draft.base = name; paint('base'); touched(); } })), { align: 'start' }),
      untag(tag, hit) { tagged(hit, (list) => list.filter((other) => other !== tag)); },
      fold(name) { S.edit.open[name] = !S.edit.open[name]; paint(name); T.save(); },
      copyJson: () => toClipboard(json(S.edit)),
      feature(path, hit) {
        const [key, name] = path.split(':'), d = S.edit.draft;
        d[key] = T.flip(hit) ? [...d[key], name] : d[key].filter((other) => other !== name);
        const at = hit.closest('details').querySelector('[data-summary]');
        if (key !== 'start') T.fill(at, names((key === 'builtin' ? BUILTIN : FEATURES).filter((other) => d[key].includes(other))));
        if (name === 'Builtin Tools') paint('builtin');
        if (key === 'features' && name === 'Code Interpreter') paint('features');
        touched();
      },
      pick,
      suggest(what) {
        const d = S.edit.draft, fresh = () => ({ text: '', title: '', subtitle: '' });
        if (what === 'default') d.prompts = null;
        else if (what === 'custom') d.prompts = [fresh()];
        else if (what === 'add') { if (!d.prompts.length || d.prompts.at(-1).text.trim()) d.prompts.push(fresh()); } else d.prompts.splice(+what, 1);
        paint('prompts');
        if (what === 'add' || what === 'custom') [...box.querySelectorAll('[data-suggest$=":text"]')].at(-1).focus();
        touched();
      },
      copyId: () => toClipboard(S.edit.id, 'ID copied to clipboard'),
      copyText: () => toClipboard((S.dialog || S.edit).draft.text),

      file(name) {
        if (S.edit.kind !== 'knowledge') return;
        Object.assign(S.edit, { file: name, editing: null });
        files();
      },
      fileMenu: (name, hit) => T.menu(hit, [{ label: 'Download', run: noFiles }, '-', { label: 'Remove from knowledge', run() {
        const it = find('knowledge', S.edit.id);
        it.files = it.files.filter((f) => f.name !== name);
        if (S.edit.file === name) S.edit.file = null;
        files();
      } }]),
      indexed(on) { S.edit.indexed = !!on; files(); },
      editFile() { S.edit.editing = find('knowledge', S.edit.id).files.find((f) => f.name === S.edit.file).text; S.edit.indexed = true; files(); codeField.focus(); },
      cancelFile() { S.edit.editing = null; files(); },
      saveFile() {
        find('knowledge', S.edit.id).files.find((f) => f.name === S.edit.file).text = S.edit.editing;
        S.edit.editing = null;
        files();
        T.toast('File content updated successfully.');
      },
      addMenu: (_, hit) => T.menu(hit, [
        { label: 'Upload files', icon: 'file-in', run: noFiles },
        { label: 'Add text content', icon: 'text', run: () => openDialog({ type: 'text', draft: { name: '', text: '' } }) }, '-',
        { label: 'Reset', icon: 'undo', run: () => T.confirm('Confirm your action', 'This action cannot be undone. Do you wish to continue?', () => {
          find('knowledge', S.edit.id).files = [];
          files();
          T.toast('Knowledge base has been reset');
        }) },
      ]),

      closeDialog: () => T.closeModal(),
      ...T.accessActs(() => accessOf(S.dialog), accessChanged),
      visibility: (_, hit) => T.accessActs(() => accessOf(S.dialog), accessChanged, sharingOf(S.dialog).closed).visibility(_, hit),
      mode(_, hit) { const it = T.sharing[S.dialog.kind].find(S.dialog.id); it.mode = hit.value; T.toast('Saved'); T.save(); },
      addAccess: () => openDialog({ ...S.dialog, adding: { q: '', picked: [] } }),
      person(name) { const a = S.dialog.adding; a.picked = a.picked.includes(name) ? a.picked.filter((other) => other !== name) : [...a.picked, name]; repaintDialog(); },
      grant() { const { people } = accessOf(S.dialog); S.dialog.adding.picked.forEach((key) => { people[key] ||= sharingOf(S.dialog).grant || 'read'; }); accessChanged(); },
      saveKnowledge() {
        const d = S.dialog.draft;
        if (!d.name.trim() || !d.about.trim()) return bad('Please fill in all fields.');
        if (!keep('knowledge', d, null, 'Knowledge created successfully.')) return;
        T.closeModal();
        openEditor('knowledge', d.id);
      },
      savePrompt() {
        const d = S.dialog.draft;
        if (!promptReady(d) || !keep('prompts', d, null, 'Prompt created successfully')) return;
        T.closeModal();
        show();
      },
      saveText() {
        const d = S.dialog.draft, it = find('knowledge', S.edit.id);
        if (!d.name.trim() || !d.text.trim()) return bad('Please fill in all fields.');
        it.files.push({ name: d.name.trim() + '.txt', text: d.text });
        T.closeModal();
        files();
        T.toast('File added successfully.');
      },
    };

    // After every change in an editor: what may be saved, what the JSON says
    function touched() {
      const button = box.querySelector('[data-save]'), e = S.edit;
      if (button && e?.id && (e.kind === 'models' || e.kind === 'tools')) button.disabled = !dirty();
      const at = box.querySelector('[data-json]');
      if (at) at.textContent = json(e);
      T.save();
    }
    function tagged(hit, change) {
      const d = hit.closest('.modal') ? S.dialog.draft : S.edit.draft, at = hit.closest('[data-tags], [data-part]');
      d.tags = change(d.tags);
      T.fill(at, tags(d.tags));
      at.querySelector('[data-tag]').focus();
      touched();
    }
    function addTag(field) {
      const tag = field.value.replace(',', '').trim().toLowerCase();
      if (tag) tagged(field, (list) => (list.includes(tag) ? list : [...list, tag]));
    }

    // The events of the page, and of each dialog. `draft` is what its fields write to
    function listen(el, draft) {
      T.on(el, 'click', '[data-do], [data-row]', (hit) => {
        const [name, arg] = (hit.dataset.do || 'open:' + hit.dataset.row).split(/:(.*)/s);
        DO[name](arg, hit);
      });
      T.on(el, 'keydown', '[role="link"], [data-tag]', (hit, e) => {
        if (e.key === 'Enter' && hit.role === 'link') hit.click();
        if ('tag' in hit.dataset && (e.key === 'Enter' || e.key === ',')) { e.preventDefault(); addTag(hit); }
      });
      T.on(el, 'input', '[data-bind]', (hit) => {
        const d = draft(), key = hit.dataset.bind, isNew = el !== root || !S.edit.id, wasSlug = isNew && key === 'name' && slug(d.name);
        d[key] = hit.value;
        // A name makes the id until one writes an id of one's own
        const derived = { models: 'id', prompts: 'command', skills: 'id', tools: 'id' }[el === root ? S.edit.kind : S.dialog.type === 'prompt' && 'prompts'];
        if (isNew && key === 'name' && derived && (S.kind === 'tools' || !d[derived] || d[derived] === wasSlug)) {
          d[derived] = slug(d.name, S.kind === 'tools' ? '_' : '-');
          const at = el.querySelector(`[data-bind="${derived}"]`), text = el.querySelector('[data-id]');
          if (at) at.value = d[derived];
          if (text) text.textContent = d[derived];
        }
        if (hit.matches('[data-grow]')) grow(hit.parentNode);
        if (key === 'voice') box.querySelector('[data-voice]').textContent = hit.value || 'Default';
        touched();
      });
      T.on(el, 'change', '[data-mode]', (hit) => DO.mode('', hit));
      T.on(el, 'input', '[data-people]', (hit) => {
        S.dialog.adding.q = hit.value;
        repaintDialog();
        const field = el.querySelector('[data-people]');
        field.focus();
        field.setSelectionRange(field.value.length, field.value.length);
      });
    }
    function listenToPage() {
      listen(root, () => S.edit?.draft);
      T.on(root, 'input', '[data-search]', (hit) => { S.lists[S.kind].q = hit.value; box.querySelector('[data-do="clearSearch"]').hidden = !hit.value; table(); });
      T.on(root, 'input', '[data-note]', (hit) => { S.edit.note = hit.value; T.save(); });
      T.on(root, 'input', '[data-suggest]', (hit) => {
        const [i, key] = hit.dataset.suggest.split(':');
        S.edit.draft.prompts[i][key] = hit.value;
        if (key === 'text') grow(hit.parentNode);
        touched();
      });
      T.on(root, 'input', '[data-file-search]', (hit) => {
        S.edit.q = hit.value;
        files();
        const field = box.querySelector('[data-file-search]');
        field.focus();
        field.setSelectionRange(field.value.length, field.value.length);
      });
      T.on(root, 'change', '[data-knowledge]', (hit) => {
        const it = find('knowledge', S.edit.id), value = hit.value.trim();
        if (!value) return bad('Please fill in all fields.');
        Object.assign(it, { [hit.dataset.knowledge]: value, at: Date.now() });
        T.save();
        T.toast('Knowledge updated successfully');
      });
      root.addEventListener('toggle', (e) => { if (e.target.dataset.open && S.edit) { S.edit.open[e.target.dataset.open] = e.target.open; grow(e.target); T.save(); } }, true);
      T.onParams(root, () => S.edit.draft.params, (all) => { if (all) paint('params'); else box.querySelector('[data-part="params"] button > span:nth-child(2)').textContent = Object.keys(S.edit.draft.params).length + ' modified'; touched(); });
    }

    // ── The page ──

    let root, box, tab, starting = true;
    setTimeout(() => { starting = false; });
    const EDITORS = { models: modelEditor, prompts: ({ draft }) => html`<div class="h-full min-h-0 w-full min-w-0 overflow-hidden">${promptForm(draft)}</div>`, skills: skillEditor, tools: toolEditor, knowledge: knowledgePage };
    function tabs() {
      T.fill(root.querySelector('[data-kinds]'), Object.entries(KINDS).map(([kind, k]) => {
        const on = kind === S.kind;
        return html`<a role="link" tabindex="0" draggable="false" data-do="tab:${kind}"${on ? T.raw(' aria-current="page"') : ''} class="min-w-fit cursor-pointer px-1 text-sm inline-flex items-center gap-1 ${on ? 'text-base-900 dark:text-base-100' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'} transition select-none"><span>${k.label}</span><span class="text-sm opacity-60">${rows(kind).length}</span></a>`;
      }));
    }
    function title() {
      const e = S.edit, k = KINDS[S.kind];
      if (!e || e.kind === 'knowledge') return k.label;
      return e.id ? find(e.kind, e.id).name : 'Create ' + k.one;
    }
    function fillPage() {
      const e = S.edit;
      tabs();
      // The model editor goes up to the edges, for its banner
      box.className = `pb-1 flex-1 min-w-0 max-h-full overflow-y-auto overflow-x-hidden ${e?.kind === 'models' ? '' : 'px-3'}`;
      if (!e) return list();
      T.fill(box, EDITORS[e.kind](e));
      if (e.kind === 'knowledge') files(); else mountCode();
      grow(box);
    }
    function show() {
      fillPage();
      T.title(title(), tab);
      T.save();
    }
    T.page('workspace', {
      title: 'Workspace',
      icon: 'workspace',
      draw(view, params, own) {
        tab = own;
        // A rebuild goes on where one was, a new tab starts with the models
        if (!starting) { S.kind = params.kind || 'models'; S.edit = null; }
        root = T.el(html`<div id="workspace-layout" class="flex flex-1 min-w-0 w-full h-full max-h-full transition-width duration-200 ease-in-out max-w-full"><div class="flex h-full min-w-0 flex-1 flex-col"><nav class="px-1.5 pb-0.5 md:px-2.5 drag-region select-none"><div class="flex items-center gap-0.5 md:gap-1"><div class="flex w-full items-center"><div class="flex min-w-0 me-1.5 items-center gap-0.5 md:gap-1 scrollbar-none overflow-x-auto w-fit text-center text-sm font-normal bg-transparent py-1 touch-auto pointer-events-auto" data-kinds></div></div></div></nav><div id="workspace-container"></div></div></div>`);
        box = root.querySelector('#workspace-container');
        view.append(root);
        listenToPage();
        fillPage();
        // One of its items, as a team's page links it
        if (!starting && params.id && find(S.kind, params.id)) openEditor(S.kind, params.id);
        return title();
      },
      shown() {
        grow(box);
        if (S.dialog && !dialogNow) openDialog(S.dialog);
      },
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'f' || !T.shortcuts() || e.ctrlKey || e.metaKey || e.altKey || !box?.offsetParent || S.edit || S.dialog) return;
      if (e.target.closest?.('input, textarea, select') || document.querySelector('.modal, .tdp-menu')) return;
      e.preventDefault();
      DO.filter();
    });
    // Settings lists the same models
    // One over another page comes back in a new mode as well, once that page is there
    setTimeout(() => { if (S.dialog && T.sharing[S.dialog.kind] && !dialogNow) openDialog(S.dialog); });
    window.addEventListener('tdp:models', () => { pins(); if (box && S.kind === 'models' && !S.edit) table(); });
    pins();
  },
});
