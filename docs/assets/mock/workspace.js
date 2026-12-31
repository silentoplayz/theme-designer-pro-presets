// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The workspace, after components/workspace/ of Open WebUI 0.14.3: models, knowledge,
 * prompts, skills and tools. One list serves all five, and each kind has its editor.
 * T.params, the rows of Advanced Params, is here too: the playground shows them as well,
 * and has T.copy, T.saveFile, T.openFiles and the access list from here.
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
    'folder-new': '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    'folder-shut': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"></path></svg>',
    'folder-open': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 0 0-1.883 2.542l.857 6a2.25 2.25 0 0 0 2.227 1.932H19.05a2.25 2.25 0 0 0 2.227-1.932l.857-6a2.25 2.25 0 0 0-1.883-2.542m-16.5 0V6A2.25 2.25 0 0 1 6 3.75h3.879a1.5 1.5 0 0 1 1.06.44l2.122 2.12a1.5 1.5 0 0 0 1.06.44H18A2.25 2.25 0 0 1 20.25 9v.776"></path></svg>',
    'up-circle': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m15 11.25-3-3m0 0-3 3m3-3v7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"></path></svg>',
    'up-tray': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v4h16v-4M12 3v12"></path><path d="m8 7 4-4 4 4"></path></svg>',
    sync: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"></path></svg>',
    adjust: '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"></path></svg>',
    grip: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"></path></svg>',
    'library-base': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M5 12V18C5 18 5 21 12 21C19 21 19 18 19 18V12"></path><path d="M5 6V12C5 12 5 15 12 15C19 15 19 12 19 12V6"></path><path d="M12 3C19 3 19 6 19 6C19 6 19 9 12 9C5 9 5 6 5 6C5 6 5 3 12 3Z"></path></svg>',
    'page-edit': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V5.74853C20 5.5894 19.9368 5.43679 19.8243 5.32426L16.6757 2.17574C16.5632 2.06321 16.4106 2 16.2515 2H4.6C4.26863 2 4 2.26863 4 2.6V21.4C4 21.7314 4.26863 22 4.6 22H11"></path><path d="M8 10H16M8 6H12M8 14H11"></path><path d="M17.9541 16.9394L18.9541 15.9394C19.392 15.5015 20.102 15.5015 20.5399 15.9394C20.9778 16.3773 20.9778 17.0873 20.5399 17.5252L19.5399 18.5252M17.9541 16.9394L14.963 19.9305C14.8131 20.0804 14.7147 20.2741 14.6821 20.4835L14.4394 22.0399L15.9957 21.7973C16.2052 21.7646 16.3988 21.6662 16.5487 21.5163L19.5399 18.5252M17.9541 16.9394L19.5399 18.5252"></path></svg>',
    photo: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.6V20.4C21 20.7314 20.7314 21 20.4 21H7.6C7.26863 21 7 20.7314 7 20.4V7.6C7 7.26863 7.26863 7 7.6 7H20.4C20.7314 7 21 7.26863 21 7.6Z"></path><path d="M18 4H4.6C4.26863 4 4 4.26863 4 4.6V18"></path><path d="M7 16.8L12.4444 15L21 18"></path><path d="M16.5 13C15.6716 13 15 12.3284 15 11.5C15 10.6716 15.6716 10 16.5 10C17.3284 10 18 10.6716 18 11.5C18 12.3284 17.3284 13 16.5 13Z"></path></svg>',
    undo: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"></path></svg>',
  },
  css: `
.ws-files { width: 100%; flex-shrink: 0; }
@media (min-width: 48rem) { .ws-files { width: 17.5rem; } .ws-files.skill { width: 16rem; } .ws-back { display: none; } }
/* Too narrow for both: the files, or the one that is open */
@media (max-width: 47.99rem) { .ws-files:has(+ .ws-open), .ws-files + .ws-none { display: none; } }
.ws-box:not(.dropping) > .ws-drop { display: none; }
.ws-tree [data-drop].over { background: var(--color-base-100); }
.dark .ws-tree [data-drop].over { background: color-mix(in oklab, var(--color-base-0) 8%, transparent); }
.sort-row.moving { opacity: 0.4; }
/* Not in Open WebUI's stylesheet, or no longer */
@layer utilities {
.w-\\[55rem\\] { width: 55rem; }
.w-\\[calc\\(100\\%\\+1rem\\)\\] { width: calc(100% + 1rem); }
.max-w-\\[calc\\(100\\%-8\\.5rem\\)\\] { max-width: calc(100% - 8.5rem); }
@media (max-width: 47.99rem) { .max-md\\:max-h-48 { max-height: 12rem; } }
.focus-visible\\:bg-base-50\\/60:focus-visible { background-color: color-mix(in oklab, var(--color-base-50) 60%, transparent); }
.dark .dark\\:focus-visible\\:bg-base-800\\/60:focus-visible { background-color: color-mix(in oklab, var(--color-base-800) 60%, transparent); }
.dark .dark\\:hover\\:border-base-600:hover { border-color: var(--color-base-600); }
.dark .dark\\:disabled\\:text-base-900:disabled { color: var(--color-base-900); }
}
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
    const BASES = T.baseModels.map((it) => it.name);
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
            { name: 'colors.md', text: '# Colors\n\nWhich color is for what: accents.md. Pink marks what is new, once per page.\nText on a color needs a contrast of 4.5 or more.\n' },
            { name: 'tone.md', text: '# Tone\n\nShort sentences. Say what a setting does before how to change it.\n' },
            { name: 'type.md', text: '# Type\n\nInter for the interface, JetBrains Mono for code.\nNothing below 12 pixels.\n' },
          ] }),
          sample('knowledge', 'Theme recipes', 'Priya Nair', 2 * DAY, { about: 'How the themes of the gallery are built', files: [
            { name: 'glass.md', text: '# Glass\n\nA blurred panel needs a tint, or text on it gets lost over a bright picture.\n' },
            { name: 'gradients.md', text: '# Gradients\n\nThree colors are enough. Keep their lightness close together.\n' },
          ] }),
          sample('knowledge', 'Team handbook', 'Mia Chen', 20 * DAY, { about: 'Who does what, and when we meet', files: [{ name: 'week.md', text: '# The week\n\nFirst Monday of the month, 9:00: the theme of the month goes live.\nEvery other Monday, 10:00: design review.\nSecond Wednesday, 15:30: readability check.\n' }] }),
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
        const first = copy({ text: old.text, system: old.system, version: old.version, params: old.params }), before = old.at;
        Object.assign(old, more, files && { files: [...old.files.filter((file) => !files.some((f) => f.name === file.name)), ...files].sort((a, b) => a.name.localeCompare(b.name)) });
        // The sketch is where it began, unless its code never ran by itself
        if (kind !== 'knowledge' && !['Contrast Meter', 'Team Calendar', 'Meeting Helper'].includes(name) && (first.text !== old.text || first.system !== old.system)) T.versions.seed(old, first, 'First version', before - 9 * DAY * 6e4);
      }));
      const handbook = S.items.knowledge.find((it) => it.name === 'Theme Designer Pro handbook');
      if (handbook) {
        handbook.dirs = [{ id: 'for-admins', name: 'For admins', parent: '' }];
        handbook.files.forEach((file) => { if (/^(install|valves|backup)/.test(file.name)) file.dir = 'for-admins'; });
      }
    }
    const KINDS = {
      models: { label: 'Models', one: 'Model', none: 'models', discover: 'Discover, download, and explore model presets', deleted: (it) => `Deleted ${it.id}` },
      knowledge: { label: 'Knowledge', one: 'Knowledge', none: 'knowledge', deleted: () => 'Knowledge deleted successfully.' },
      prompts: { label: 'Prompts', one: 'Prompt', none: 'prompts', discover: 'Discover, download, and explore custom prompts', deleted: (it) => `Deleted ${it.command}` },
      skills: { label: 'Skills', one: 'Skill', none: 'skills', discover: 'Discover, download, and explore community skills', deleted: () => 'Skill deleted successfully' },
      tools: { label: 'Tools', one: 'Tool', none: 'tools', discover: 'Discover, download, and explore custom tools', deleted: () => 'Tool deleted successfully' },
    };
    // Knowledge that lies elsewhere (Settings > Integrations). It can be asked and not changed, so it isn't among the items
    const outside = () => ((T.stored('search').lists || {}).sources || []).filter((it) => it.on).map(({ v, days = 0, access }) => ({
      id: 'external-' + v.Name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: v.Name, about: v.Description || '', owner: T.me, at: Date.now() - days * 864e5, on: true, access, files: [], provider: v.Provider || 'OpenAI-compatible', source: [].concat(v['Vector Stores'] || v.Collection || []).join(', '),
    }));
    const allOf = (kind) => (kind === 'knowledge' ? [...S.items[kind], ...outside()] : S.items[kind]);
    const find = (kind, id) => allOf(kind).find((it) => it.id === id);
    T.workspaceItem = find;
    T.externalKnowledge = outside;

    // ── Small things ──

    const logo = document.querySelector('.rail-logo img')?.src || '';
    const picture = (cls) => html`<img src="${logo}" alt="" class="${cls}">`;
    // For what would need a server or another website
    const noFiles = T.noFiles = window.__tdpDialogs.noFiles = () => T.toast('This preview can’t take in files', 'error');
    const toClipboard = T.copy = (text, message = 'Copied to clipboard') => {
      const back = document.activeElement, field = T.el(html`<textarea style="position: fixed; opacity: 0">${text}</textarea>`);
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
      back?.focus();
      T.toast(message);
    };
    // The frame is a sandbox, but a download gets out, and so does a file in that somebody picks
    const saveFile = T.saveFile = (name, data, type = 'application/json') => {
      const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type }));
      const link = T.el(html`<a href="${url}" download="${name}" hidden></a>`);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const openFiles = T.openFiles = (take, { accept = '', folder } = {}) => {
      const field = T.el(html`<input type="file" multiple hidden accept="${accept}" data-open-files>`);
      field.webkitdirectory = Boolean(folder);
      field.addEventListener('change', () => { const list = [...field.files]; field.remove(); if (list.length) take(list); });
      field.addEventListener('cancel', () => field.remove());
      document.querySelectorAll('[data-open-files]').forEach((old) => old.remove());
      document.body.append(field);
      field.click();
    };
    // What is in a JSON file, as a list
    const openJson = T.openJson = (take) => openFiles(async ([file]) => {
      let list;
      try { list = JSON.parse(await file.text()); } catch { return bad('Invalid JSON file'); }
      if (!list || typeof list !== 'object') return bad('Invalid JSON file');
      take([].concat(list));
    }, { accept: '.json' });
    // A text as it is, or null after a word on why not
    async function readText(file) {
      const text = await file.text().catch(() => null);
      if (text === null || text.includes('\0')) return bad(`${file.name}: this preview can only read files with text in them`) || null;
      return text ? text : bad('You cannot upload an empty file.') || null;
    }
    // Zip files, stored without being compressed. What others pack is unpacked by the browser
    const crc = (bytes) => { let c = -1; for (const byte of bytes) { c ^= byte; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
    function zip(files) {
      const out = [], index = [], numbers = (...pairs) => { const view = new DataView(new ArrayBuffer(pairs.reduce((n, [size]) => n + size, 0))); let at = 0; for (const [size, value] of pairs) { if (size === 2) view.setUint16(at, value, true); else view.setUint32(at, value, true); at += size; } return new Uint8Array(view.buffer); };
      const now = new Date(), time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, day = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
      let at = 0;
      for (const { path, text } of files) {
        const name = new TextEncoder().encode(path), data = text instanceof Uint8Array ? text : new TextEncoder().encode(text), same = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, day], [4, crc(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]];
        const head = numbers([4, 0x04034b50], ...same);
        out.push(head, name, data);
        index.push(numbers([4, 0x02014b50], [2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), name);
        at += head.length + name.length + data.length;
      }
      const long = index.reduce((n, part) => n + part.length, 0);
      return new Blob([...out, ...index, numbers([4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, long], [4, at], [2, 0])], { type: 'application/zip' });
    }
    T.zip = zip;
    async function unzip(file) {
      const buffer = await file.arrayBuffer(), view = new DataView(buffer), text = (from, long) => new TextDecoder().decode(new Uint8Array(buffer, from, long)), out = [];
      let end = buffer.byteLength - 22;
      while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
      if (end < 0) throw new Error('not a zip file');
      for (let at = view.getUint32(end + 16, true), n = view.getUint16(end + 10, true); n; n--) {
        const packed = view.getUint16(at + 10, true), long = view.getUint32(at + 20, true), name = view.getUint16(at + 28, true), from = view.getUint32(at + 42, true), path = text(at + 46, name);
        at += 46 + name + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
        if (path.endsWith('/') || path.startsWith('__MACOSX/')) continue;
        const start = from + 30 + view.getUint16(from + 26, true) + view.getUint16(from + 28, true), data = new Blob([new Uint8Array(buffer, start, long)]);
        out.push({ path, text: packed ? await new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : await data.text() });
      }
      return out;
    }
    // The color of a tag, as utils/tags.ts takes it from the name
    const DOTS = ['bg-gray-400 dark:bg-gray-500', 'bg-blue-500', 'bg-violet-500', 'bg-pink-500', 'bg-red-500', 'bg-amber-500', 'bg-green-500', 'bg-teal-500'];
    const dotOf = (tag) => (tag ? DOTS[[...new TextEncoder().encode(tag)].reduce((a, b) => a + b, 0) % 8] : 'border border-dashed border-base-400');
    const namesOf = (list) => (list.length ? html`<span class="min-w-0 truncate">${list.slice(0, 3).join(', ')}</span>${list.length > 3 ? html`<span class="shrink-0 text-base-500">+${list.length - 3}</span>` : ''}` : html`<span class="min-w-0 truncate">None</span>`);
    // Firefox has no field-sizing, so a text field that grows gets its height here
    function grow(root) {
      root.querySelectorAll('textarea[data-grow]').forEach((field) => { field.style.height = 'auto'; if (field.scrollHeight) field.style.height = field.scrollHeight + 'px'; });
    }

    // ── The list ──

    function rows(kind) {
      const f = S.lists[kind], q = f.q.trim().toLowerCase(), mine = S.view === 'created';
      const found = allOf(kind).filter((it) => {
        if (q && !`${it.name} ${it.about || ''} ${it.command || ''} ${kind === 'prompts' ? it.text : it.id}`.toLowerCase().includes(q)) return false;
        if (S.view && (it.owner === T.me) !== mine) return false;
        // Admins can write everywhere, except to what lies elsewhere
        if ((!mine && f.access && (f.access === 'read') !== !!it.provider) || (f.source && (f.source === 'external') !== !!it.provider)) return false;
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
      if (it.provider) return [it.provider, it.source, it.about].filter(Boolean).join(' · ');
      return kind === 'knowledge' ? `${it.files.length === 1 ? '1 file' : it.files.length + ' files'} · ${it.about}` : it.about;
    }
    function row(kind, it) {
      const open = html`<div class="min-w-0" data-tip="${kind === 'prompts' ? it.name : kind === 'knowledge' ? it.about : it.id}"><a role="link" tabindex="0" class="focus-ring block truncate rounded text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200">${it.name}</a></div>`;
      const beside = {
        models: () => html`<div class="-ms-0.5 h-5 w-4 shrink-0" data-tip="Try in chat"><a role="link" tabindex="0" data-do="chat" aria-label="Try in chat: ${it.name}" class="focus-ring flex h-5 w-4 items-center justify-center rounded text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-200">${icon('arrow', 'size-3 -rotate-45')}</a></div>`,
        skills: () => html`<div data-badge class="font-normal bg-base-500/20 text-base-700 dark:text-base-200 w-fit px-[0.3125rem] me-0.5 rounded-lg text-xs uppercase line-clamp-1"${T.raw(it.on ? ' hidden' : '')}>Inactive</div>`,
        knowledge: () => it.provider && html`<div class="font-normal bg-base-100/80 text-base-500 dark:bg-base-800/50 dark:text-base-400 w-fit px-[0.3125rem] me-0.5 shrink-0 whitespace-nowrap rounded-md text-[0.6875rem] leading-4 normal-case">Read Only</div><div class="font-normal bg-base-500/20 text-base-700 dark:text-base-200 w-fit px-[0.3125rem] me-0.5 rounded-lg text-xs uppercase line-clamp-1">${it.provider}</div>`,
        tools: () => it.version && html`<div class="min-w-0 max-w-[40%] shrink-0 truncate text-[0.6875rem] leading-5 text-base-500">v${it.version}</div>`,
      }[kind];
      const button = {
        prompts: () => html`<button class="${ROW_BUTTON}" type="button" data-tip="Copy Prompt" aria-label="Copy Prompt" data-do="copyPrompt:${it.id}">${icon('clipboard', 'size-4')}</button>`,
        tools: () => html`${it.funding && html`<button class="${ROW_BUTTON}" type="button" data-tip="Support" aria-label="Support" data-do="support">${icon('heart', 'size-4')}</button>`}<button class="${ROW_BUTTON}" type="button" data-tip="Valves" aria-label="Valves" data-do="valves:${it.id}">${icon('valves', 'size-4')}</button>`,
      }[kind];
      return html`<div class="${GRID} min-h-12 rounded-lg py-1.5 hover:bg-base-1000/[0.03] dark:hover:bg-base-0/[0.03] group cursor-pointer text-start ${it.hidden ? 'opacity-50 dark:opacity-50' : ''}" data-row="${it.id}" role="presentation">
<div class="flex min-w-0 items-center gap-2">${kind === 'models' || kind === 'tools' ? face(it, it.on ? 'size-7 shrink-0 rounded-lg object-cover' : 'size-7 shrink-0 rounded-lg object-cover opacity-50') : ''}<div class="flex min-w-0 flex-1 flex-col overflow-hidden"><div class="flex min-w-0 flex-1 items-center overflow-hidden ${kind === 'models' ? 'gap-1' : 'gap-2'}">${open}${beside ? beside() : ''}</div><div class="mt-0.5 min-w-0"><div class="truncate text-xs leading-4 text-base-500 dark:text-base-400">${second(kind, it)}</div></div></div></div>
<div class="@max-[48rem]:hidden min-w-0 text-xs text-base-600 dark:text-base-400"><span class="flex w-full min-w-0 items-center gap-2">${T.avatar(it.owner, 'size-5')}<span class="min-w-0 truncate">${T.who(it.owner)}</span></span></div>
<div class="@max-[36rem]:hidden min-w-0"><div class="shrink-0 truncate text-xs leading-5 text-base-500 dark:text-base-400"><span data-tip="${T.fullDate(it.at)}">${T.fromNow(it.at)}</span></div></div>
<div class="flex min-w-0 items-center justify-end gap-1.5">${shift && kind !== 'knowledge' ? quick(kind, it) : html`${button ? button() : ''}${T.comments.button(`${kind}:${it.id}`, ROW_BUTTON)}${it.provider ? html`<span class="size-6 shrink-0" aria-hidden="true"></span>` : html`<button class="${ROW_BUTTON}" type="button" aria-label="More" data-do="menu:${it.id}">${icon('more', 'size-4')}</button>`}`}${kind === 'knowledge' ? '' : html`<div class="flex h-6 items-center" data-tip="${it.on ? 'Enabled' : 'Disabled'}">${T.toggle(it.on, 'Enabled: ' + it.name, html`data-do="switch:${it.id}"`)}</div>`}</div></div>`;
    }
    // Held over the list, Shift puts Hide and Delete where the buttons of a row are
    let shift = false;
    const quick = (kind, it) => html`${kind === 'models' ? html`<button class="${ROW_BUTTON}" type="button" data-tip="${it.hidden ? 'Show' : 'Hide'}" aria-label="${it.hidden ? 'Show' : 'Hide'}" data-do="hide:${it.id}">${icon(it.hidden ? 'eye-off' : 'eye', 'size-4')}</button>` : ''}<button class="${ROW_BUTTON}" type="button" data-tip="Delete" aria-label="Delete" data-do="remove:${it.id}">${icon('trash', 'size-4')}</button>`;
    function held(on) {
      if (on === shift || !box?.offsetParent || S.edit) return;
      if (on && (document.querySelector('.modal, .tdp-menu') || document.activeElement?.matches('input, textarea'))) return;
      shift = on;
      table();
    }
    ['keydown', 'keyup'].forEach((type) => document.addEventListener(type, (e) => { if (e.key === 'Shift') held(type === 'keydown'); }));
    window.addEventListener('blur', () => held(false));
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
      const exports = (kind === 'skills' ? ['Export .skill', 'Export JSON', 'Export ZIP'] : ['Export']).map((label) => ({ label, icon: 'download', run: () => exportItem(kind, it, label) }));
      const remove = { label: 'Delete', icon: 'trash', run: () => removeItem(kind, it) };
      const comments = T.has('Comments') ? [{ label: 'Comments', icon: 'annotation', run: () => { setTimeout(() => T.comments.open(`${kind}:${it.id}`)); } }] : [];
      if (kind === 'knowledge') return [...comments, access, ...exports, remove];
      if (kind !== 'models') return [edit, ...comments, access, ...share, clone, ...exports, '-', remove];
      return [edit, ...comments, access,
        { label: it.hidden ? 'Show Model' : 'Hide Model', icon: it.hidden ? 'eye' : 'eye-off', run: () => hide(it) },
        ...(T.shown('Models/Keep in Sidebar') ? [{ label: it.pinned ? 'Hide from Sidebar' : 'Keep in Sidebar', icon: 'pin', run() { it.pinned = !it.pinned; pins(); T.save(); } }] : []),
        clone, '-', { label: 'Copy Link', icon: 'link', run: () => toClipboard('/?model=' + it.id, 'Copied link to clipboard') }, ...exports, ...share, '-', remove];
    }
    const hide = (it) => { it.hidden = !it.hidden; table(); T.toast(`Model ${it.id} is now ${it.hidden ? 'hidden' : 'visible'}`); };
    function cloneItem(kind, it) {
      const twin = { ...copy(it), versions: undefined, live: undefined, owner: T.me, on: true, hidden: false, pinned: false, access: nobody() };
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
      return [{ label: 'Create', icon: 'edit', run: create }, ...files.map((label) => ({ label, icon: label.includes('URL') ? 'link' : label.startsWith('Import') ? 'file-in' : 'file-out', run: () => FILES[label](S.kind) }))];
    }

    // ── Files in and out, with the names and the shape that Open WebUI gives them ──

    const codeOf = (it) => (it.text === undefined && it.source ? T.latest(it.source) : Promise.resolve(it.text || ''));
    const pathOf = (dirs, id) => { const dir = (dirs || []).find((d) => d.id === id); return dir ? pathOf(dirs, dir.parent) + dir.name + '/' : ''; };
    const skillText = (it) => (/^---\n/.test(it.text) ? it.text : `---\nname: ${it.name}\ndescription: ${JSON.stringify(it.about || '')}\n---\n\n${it.text}`);
    const skillFiles = (it, at = '') => [{ path: at + 'SKILL.md', text: skillText(it) }, ...(it.files || []).map((f) => ({ path: at + pathOf(it.dirs, f.dir) + f.name, text: f.text }))];
    const OUT = {
      models: (it) => ({ ...JSON.parse(json({ draft: it })), is_active: it.on }),
      prompts: (it) => ({ command: it.command, name: it.name, content: it.text, tags: it.tags }),
      skills: (it) => ({ id: it.id, name: it.name, description: it.about, content: it.text, files: skillFiles(it).map(({ path, text }) => ({ path, content: text })) }),
      tools: async (it) => ({ id: it.id, name: it.name, content: await codeOf(it), meta: { description: it.about, manifest: header(await codeOf(it)) } }),
    };
    // The models of Settings > Models. One that a connection offers has no base model, only what was changed about it
    T.exportModels = (list, name = 'models-export') => saveFile(`${name}-${Date.now()}.json`, list.map((it) => (it.connected || it.router ? { id: it.id, base_model_id: null, name: it.name, params: {}, meta: { description: it.about || '', profile_image_url: '/static/favicon.png', hidden: Boolean(it.hidden) }, is_active: it.on } : OUT.models(it))));
    const unheard = () => bad('GitHub didn’t answer, so there is no code to export yet.');
    async function exportItem(kind, it, label) {
      const now = Date.now();
      if (kind === 'knowledge') { saveFile(`${it.name}.zip`, zip(it.files.map((f) => ({ path: pathOf(it.dirs, f.dir) + f.name, text: f.text })))); return T.toast('Knowledge exported successfully'); }
      if (label === 'Export .skill' || label === 'Export ZIP') return saveFile(it.id + (label === 'Export ZIP' ? '.zip' : '.skill'), zip(skillFiles(it, it.id + '/')));
      const data = await Promise.resolve(OUT[kind](it)).catch(unheard);
      if (data) saveFile({ models: `${it.id}-${now}.json`, prompts: `prompt-export-${now}.json`, skills: `skill-${it.id}-export-${now}.json`, tools: `tool-${it.id}-export-${now}.json` }[kind], [data]);
    }
    const FILES = {
      async 'Export JSON'(kind) {
        const data = await Promise.all(S.items[kind].map(OUT[kind])).catch(unheard);
        if (data) saveFile(`${kind}-export-${Date.now()}.json`, data);
      },
      'Export ZIP': () => saveFile('skills.zip', zip(S.items.skills.flatMap((it) => skillFiles(it, it.id + '/')))),
      'Import JSON': (kind) => openJson((list) => (kind === 'tools' ? trust('Tool', () => take(kind, list)) : take(kind, list))),
      Import: () => openFiles(readSkills, { accept: '.md,.json,.zip,.skill' }),
      'Import folder': () => openFiles(readSkills, { folder: true }),
      'Import from URL': (kind) => T.importUrl(kind === 'tools' ? 'Tool' : 'Skill'),
    };
    // workspace/common/ImportModal.svelte
    T.importUrl = () => {
      const el = T.modal(html`<form class="w-[30rem] rounded-3xl ${PANEL}"><div class="flex justify-between dark:text-base-100 px-4 pt-3 pb-2"><div class="text-sm font-medium self-center">Import</div><button type="button" class="${CLOSE}" aria-label="Close" data-shut>${icon('xmark', 'size-4')}</button></div><div class="px-4 pb-3 dark:text-base-200"><div class="mb-1 text-xs text-base-500">URL</div><input type="url" required aria-label="URL" placeholder="Enter the URL to import" class="w-full bg-transparent text-sm outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700"><div class="flex justify-end pt-3"><button type="submit" class="${MAIN}">Import</button></div></div></form>`);
      T.on(el, 'click', '[data-shut]', T.closeModal);
      el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); T.closeModal(); bad('This preview can’t get anything from another website. Import a file instead.'); });
    };
    // The question before code comes in that somebody else may have written
    const trust = T.trust = (what, run) => {
      T.confirm('Confirm your action', '', run);
      T.fill(document.querySelector('.confirm-panel .cf-text'), html`<div class="owui"><div class="bg-yellow-500/20 text-yellow-700 dark:text-yellow-200 rounded-lg px-4 py-3"><div>Please carefully review the following warnings:</div><ul class="mt-1 list-disc ps-4 text-xs">${(what === 'Tool' ? ['Tools have a function calling system that allows arbitrary code execution.', 'Do not install tools from sources you do not fully trust.'] : ['Functions allow arbitrary code execution.', 'Do not install functions from sources you do not fully trust.']).map((line) => html`<li>${line}</li>`)}</ul></div><div class="my-3">I acknowledge that I have read and I understand the implications of my action. I am aware of the risks associated with executing arbitrary code and I have verified the trustworthiness of the source.</div></div>`);
    };
    const IN = {
      models(o) {
        const meta = o.meta || {}, { system = '', model_controls: controls, ...params } = o.params || {}, base = T.baseModels.find((it) => it.id === o.base_model_id), able = meta.capabilities;
        return { id: o.id, name: o.name, base: base ? base.name : '', about: meta.description ?? '', tags: (meta.tags || []).map((t) => t.name || t), system: String(system), params, ...(controls && { controls: fromControls(controls) }), prompts: Array.isArray(meta.suggestion_prompts) ? backAgain(meta.suggestion_prompts) : null, knowledge: named('knowledge', meta.knowledge), tools: named('tools', meta.toolIds), skills: named('skills', meta.skillIds), ...(able && { features: FEATURES.filter((name) => able[slug(name, '_')]) }), on: o.is_active !== false };
      },
      prompts: (o) => ({ command: String(o.command || '').replace(/^\//, ''), name: o.name || o.title, text: o.content, tags: (o.tags || []).map((t) => t.name || t) }),
      tools: (o) => ({ id: o.id, name: o.name, text: o.content, about: o.meta?.description || '', version: header(o.content || '').version || '' }),
    };
    const named = (kind, list) => (list || []).map((v) => v.name || v).map((v) => S.items[kind].find((it) => it.id === v || it.name === v)?.name).filter(Boolean);
    function take(kind, list) {
      let done = 0;
      for (const o of list) {
        let it;
        try { it = IN[kind](o || {}); } catch { bad('Invalid JSON file'); continue; }
        const old = kind === 'models' && find(kind, it.id);
        if (!it.name || !(it.id || it.command) || (kind !== 'models' && !it.text)) { bad('Invalid JSON file'); continue; }
        if (old) { T.versions.add(old, it, ''); done++; continue; }
        if (S.items[kind].some((other) => (kind === 'prompts' ? other.command === it.command : other.id === it.id))) { bad(`Uh-oh! This ${kind === 'prompts' ? 'command' : 'id'} is already registered. Please choose another ${kind === 'prompts' ? 'command' : 'id'} string.`); continue; }
        S.items[kind].push({ ...blank(kind), ...it, id: it.id || uuid(), at: Date.now() });
        done++;
      }
      if (done && kind === 'tools') T.toast('Tool imported successfully');
      table();
      pins();
    }
    // One skill for each SKILL.md, with what lies beside it, for each loose text and for each entry of a JSON file
    async function readSkills(list) {
      const found = [], loose = [];
      for (const file of list) {
        try {
          if (/\.(zip|skill)$/i.test(file.name)) loose.push(...await unzip(file));
          else if (/\.json$/i.test(file.name) && !file.webkitRelativePath) [].concat(JSON.parse(await file.text())).forEach((o) => found.push({ id: o.id, name: o.name, about: o.description || '', text: o.content, files: (o.files || []).filter((f) => f.path !== 'SKILL.md').map((f) => ({ path: f.path, text: f.content })) }));
          else { const text = await readText(file); if (text) loose.push({ path: file.webkitRelativePath || file.name, text }); }
        } catch { bad(`${file.name} can’t be read`); }
      }
      const homes = loose.filter((f) => /(^|\/)SKILL\.md$/.test(f.path)).map((f) => f.path.slice(0, -8));
      for (const f of loose) {
        const home = homes.filter((at) => f.path.startsWith(at)).sort((a, b) => b.length - a.length)[0], front = /^---\n([^]*?)\n---\n*/.exec(f.text), said = (key) => (new RegExp(`^${key}:[ \\t]*(.*)$`, 'm').exec(front?.[1] || '')?.[1] || '').replace(/^"(.*)"$/, '$1');
        if (home === undefined ? !/\.md$/i.test(f.path) : f.path !== home + 'SKILL.md') continue;
        const name = said('name') || (home ? home.split('/').at(-2) : f.path.split('/').at(-1).replace(/\.md$/i, ''));
        found.push({ id: slug(name), name, about: said('description'), text: front ? f.text.slice(front[0].length) : f.text, files: home === undefined ? [] : loose.filter((other) => other !== f && other.path.startsWith(home)).map((other) => ({ path: other.path.slice(home.length), text: other.text })) });
      }
      const skills = found.filter((it) => it.name && it.text).map((it) => ({ ...it, id: it.id || slug(it.name), action: S.items.skills.some((old) => old.id === it.id) ? 'copy' : 'create' }));
      openDialog({ type: 'skills', list: skills });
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
      S.items.models.filter((it) => it.pinned).forEach((it) => at.append(T.el(html`<div class="side-item" data-chat="new" data-pin>${face(it, 'model-face')} <span class="label">${it.name}</span></div>`)));
    }

    // ── Advanced Params, as in chat/Settings/Advanced/AdvancedParams.svelte ──

    const PARAMS = [
      { key: 'temperature', label: 'Temperature', start: 0.8, max: 2, step: 0.05, tip: 'The temperature of the model. Increasing the temperature will make the model answer more creatively.' },
      { key: 'reasoning_effort', label: 'Reasoning Effort', start: 'medium', tip: 'Constrains effort on reasoning for reasoning models. Only applicable to reasoning models from specific providers that support reasoning effort.' },
      { key: 'max_tokens', label: 'max_tokens', start: 128, max: 131072, step: 1 },
      { key: 'top_k', label: 'top_k', start: 40, max: 1000, step: 1 },
      { key: 'top_p', label: 'top_p', start: 0.9, max: 1, step: 0.05 },
      { key: 'min_p', label: 'min_p', start: 0, max: 1, step: 0.05 },
      { key: 'frequency_penalty', label: 'frequency_penalty', start: 1.1, min: -2, max: 2, step: 0.05 },
      { key: 'presence_penalty', label: 'presence_penalty', start: 0, min: -2, max: 2, step: 0.05 },
      { key: 'seed', label: 'Seed', start: '', hint: 'Enter Seed', tip: 'Sets the random number seed to use for generation. Setting this to a specific number will make the model generate the same text for the same prompt.' },
      { key: 'stop', label: 'Stop Sequence', start: '', hint: 'Enter stop sequence', tip: 'Sets the stop sequences to use. When this pattern is encountered, the LLM will stop generating text and return.' },
      { key: 'logit_bias', label: 'logit_bias', start: '', hint: 'Enter comma-separated "token:bias_value" pairs (example: 5432:100, 413:-100)', tip: 'Boosting or penalizing specific tokens for constrained responses. Bias values will be clamped between -100 and 100 (inclusive). (Default: none)' },
      { key: 'mirostat', label: 'mirostat', start: 0, max: 2, step: 1, tip: 'Enable Mirostat sampling for controlling perplexity.' },
      { key: 'mirostat_eta', label: 'mirostat_eta', start: 0.1, max: 1, step: 0.05, tip: 'Influences how quickly the algorithm responds to feedback from the generated text.' },
      { key: 'mirostat_tau', label: 'mirostat_tau', start: 5, max: 10, step: 0.5, tip: 'Controls the balance between coherence and diversity of the output. A lower value will result in more focused and coherent text.' },
      { key: 'repeat_last_n', label: 'repeat_last_n', start: 64, min: -1, max: 128, step: 1, tip: 'Sets how far back for the model to look back to prevent repetition.' },
      { key: 'tfs_z', label: 'tfs_z', start: 1, max: 2, step: 0.05, tip: 'Tail free sampling is used to reduce the impact of less probable tokens from the output.' },
      { key: 'repeat_penalty', label: 'repeat_penalty', start: 1.1, min: -2, max: 2, step: 0.05, tip: 'Control the repetition of token sequences in the generated text. At 1, it is disabled.' },
      { key: 'think', label: 'think (Ollama)', start: 'true', hint: 'e.g. \'low\', \'medium\', \'high\'', tip: 'This option enables or disables the use of the reasoning feature in Ollama, which allows the model to think before generating a response.' },
      { key: 'format', label: 'format (Ollama)', start: 'json', hint: 'e.g. "json" or a JSON schema', tip: 'The format to return a response in. Format can be json or a JSON schema.' },
      { key: 'num_keep', label: 'num_keep (Ollama)', start: 24, min: -1, max: 10240000, step: 1, tip: 'This option controls how many tokens are preserved when refreshing the context.' },
      { key: 'num_ctx', label: 'num_ctx (Ollama)', start: 2048, min: -1, max: 10240000, step: 1, tip: 'Sets the size of the context window used to generate the next token.' },
      { key: 'num_batch', label: 'num_batch (Ollama)', start: 512, min: 256, max: 8192, step: 256, tip: 'The batch size determines how many text requests are processed together at once.' },
      { key: 'use_mmap', label: 'use_mmap (Ollama)', start: true, tip: 'Enable Memory Mapping (mmap) to load model data.' },
      { key: 'use_mlock', label: 'use_mlock (Ollama)', start: true, tip: 'Enable Memory Locking (mlock) to prevent model data from being swapped out of RAM.' },
      { key: 'num_thread', label: 'num_thread (Ollama)', start: 2, min: 1, max: 256, step: 1, tip: 'Set the number of worker threads used for computation.' },
      { key: 'num_gpu', label: 'num_gpu (Ollama)', start: 0, max: 256, step: 1, tip: 'Set the number of layers, which will be off-loaded to GPU.' },
      { key: 'keep_alive', label: 'keep_alive (Ollama)', start: '5m', hint: 'e.g. \'30s\',\'10m\'. Valid time units are \'s\', \'m\', \'h\'.', tip: 'This option controls how long the model will stay loaded into memory following the request (default: 5m)' },
    ];
    // A click on one of these goes to its next value
    const CYCLES = [
      { key: 'stream_response', label: 'Stream Chat Response', values: [[undefined, 'Default'], [true, 'On'], [false, 'Off']], tip: 'When enabled, the model will respond to each chat message in real-time, generating a response as soon as the user sends a message.' },
      { key: 'stream_delta_chunk_size', label: 'Stream Delta Chunk Size', values: [[undefined, 'Default'], [1, 'Custom']], min: 1, max: 128, step: 1, tip: 'The stream delta chunk size for the model. Increasing the chunk size will make the model respond with larger pieces of text at once.' },
      { key: 'compact_token_threshold', label: 'Context Compaction Threshold', values: [[undefined, 'Default'], [80000, 'Custom']], open: true, hint: 'Enter token threshold', tip: 'Set a model-specific context compaction token threshold. When set, this overrides the global threshold up to the global cap.' },
      { key: 'function_calling', label: 'Function Calling', values: [[undefined, 'Default'], ['native', 'Native'], ['legacy', 'Legacy']], tip: 'Native mode (default) leverages the model’s built-in tool-calling capabilities. Legacy mode works with a wider range of models by calling tools once before execution via prompt injection.' },
      { key: 'reasoning_tags', label: 'Reasoning Tags', values: [[undefined, 'Default'], [['', ''], 'Custom'], [true, 'Enabled'], [false, 'Disabled']], tip: 'Enable, disable, or customize the reasoning tags used by the model. "Enabled" uses default tags, "Disabled" turns off reasoning tags, and "Custom" lets you specify your own start and end tags.' },
    ];
    // Where among its values one stands. A number or a pair of tags of one's own is the custom one
    const stepOf = (c, now) => { const at = c.values.findIndex(([v]) => v === now); return at < 0 ? 1 : at; };
    // T.params(values, 'grid') is the markup, and T.onParams(element, () => values, changed) makes it work
    T.params = (values, grid) => {
      const label = (text, tip) => html`<label class="min-w-0 text-xs text-base-800 transition-colors duration-150 dark:text-base-200 self-center font-normal ${tip ? 'underline decoration-dotted decoration-base-400/70 underline-offset-4 dark:decoration-base-500' : ''}" data-tip="${tip || ''}">${text}</label>`;
      const line = 'flex min-h-7 items-center justify-between gap-2.5 w-full py-0.5', shown = PARAMS.filter(({ key }) => values[key] !== undefined), text = 'text-sm w-full bg-transparent outline-hidden outline-none font-normal text-base-900 dark:text-base-100';
      const drop = (key, name) => html`<button type="button" data-unset="${key}" aria-label="Remove ${name}" class="flex shrink-0 rounded-sm p-1 text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300">${icon('xmark', 'size-3')}</button>`;
      const input = (p) => {
        const now = values[p.key];
        if (typeof p.start === 'boolean') return html`<div class="flex mt-0.5 items-center justify-between text-xs text-base-500"><span>${now ? 'Enabled' : 'Disabled'}</span>${T.toggle(now, p.label, html`data-flip-param="${p.key}"`)}</div>`;
        if (Array.isArray(now)) return html`<div class="flex mt-0.5 space-x-2">${['Start Tag', 'End Tag'].map((hint, i) => html`<div class="flex-1"><input type="text" data-param-tag="${p.key}:${i}" aria-label="${hint}" placeholder="${hint}" value="${now[i]}" autocomplete="off" class="${text}"></div>`)}</div>`;
        if (p.open) return html`<div class="flex mt-0.5 space-x-2"><input type="number" min="1" step="1" data-param="${p.key}" aria-label="${p.label}" placeholder="${p.hint}" value="${now}" class="${text}"></div>`;
        return p.max
          ? html`<div class="flex mt-0.5 space-x-2"><div class="flex-1"><input type="range" data-param="${p.key}" aria-label="${p.label}" min="${p.min || 0}" max="${p.max}" step="${p.step}" value="${now}" class="w-full h-2 rounded-lg appearance-none cursor-pointer dark:bg-base-700"></div><div><input type="number" data-param="${p.key}" aria-label="${p.label}" min="${p.min || 0}" max="${p.max}" step="${p.step}" value="${now}" class="bg-transparent text-center w-14"></div></div>`
          : html`<div class="flex mt-0.5 space-x-2"><input type="text" data-param="${p.key}" aria-label="${p.label}" placeholder="${p.hint || p.label}" value="${now}" class="${text}"></div>`;
      };
      return html`<div class="${grid ? 'grid grid-cols-1 gap-x-5 gap-y-1 text-xs text-base-900 dark:text-base-100 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-1 text-xs text-base-900 dark:text-base-100'}">
${CYCLES.map((c) => { const at = stepOf(c, values[c.key]); return html`<div><div class="${line}">${label(c.label, c.tip)}<button type="button" data-cycle="${c.key}" class="p-1 px-3 text-xs flex rounded-sm transition shrink-0 outline-hidden font-normal text-base-900 dark:text-base-100"><span class="ms-2 self-center">${c.values[at][1]}</span></button></div>${c.values[at][1] === 'Custom' ? input(c) : ''}</div>`; })}
${shown.map((p) => html`<div><div class="${line}">${label(p.label, p.tip)}${drop(p.key, p.label)}</div>${input(p)}</div>`)}
${Object.entries(values.custom_params || {}).map(([key, value]) => html`<div><div class="${line}">${label(key)}${drop('custom_params:' + key, key)}</div><div class="flex mt-0.5 space-x-2"><input type="text" data-custom-param="${key}" aria-label="${key}" placeholder="Custom Parameter Value" value="${value}" class="${text}"></div></div>`)}
<div class="flex items-center gap-2 py-0.5 ${grid ? 'max-sm:mt-2' : 'mt-2'}"><button type="button" data-more class="flex w-full items-center justify-between text-base-500 dark:text-base-400"><span>Add parameter</span>${icon('plus', 'size-3 text-base-400 dark:text-base-500')}</button></div></div>`;
    };
    T.onParams = (root, values, changed) => {
      const set = (key, value) => { if (value === undefined) delete values()[key]; else values()[key] = value; changed(true); };
      T.on(root, 'click', '[data-cycle]', (hit) => {
        const c = CYCLES.find(({ key }) => key === hit.dataset.cycle), next = c.values[(stepOf(c, values()[c.key]) + 1) % c.values.length][0];
        set(c.key, Array.isArray(next) ? [...next] : next);
      });
      T.on(root, 'click', '[data-flip-param]', (hit) => set(hit.dataset.flipParam, !values()[hit.dataset.flipParam]));
      T.on(root, 'click', '[data-unset]', (hit) => {
        const [key, own] = hit.dataset.unset.split(/:(.*)/s);
        if (own === undefined) return set(key);
        const { [own]: gone, ...rest } = values().custom_params;
        set('custom_params', Object.keys(rest).length ? rest : undefined);
      });
      // Its own field adds what isn't in the list, for providers that know more parameters
      T.on(root, 'click', '[data-more]', (hit) => T.popup(hit, (box) => {
        T.fill(box, html`<div class="flex items-center gap-2 px-2 py-1">${icon('search', 'size-3.5 shrink-0 text-base-500')}<input class="min-w-0 w-full bg-transparent py-0.5 text-xs placeholder:text-base-500 dark:placeholder:text-base-400 outline-hidden" aria-label="Add parameter" placeholder="Add parameter"></div><div class="max-h-64 overflow-y-auto" data-rows></div>`);
        const field = box.querySelector('input'), row = 'mi flex min-h-7 w-full items-center gap-1.5 rounded-xl px-2 py-1 text-start text-xs hover:bg-base-50 dark:hover:bg-base-800';
        const free = () => PARAMS.filter((p) => values()[p.key] === undefined && p.label.toLowerCase().includes(field.value.trim().toLowerCase()));
        const draw = () => { const own = field.value.trim(), list = free(); T.fill(box.querySelector('[data-rows]'), html`${list.map((p) => html`<button type="button" class="${row}" data-add="${p.key}" title="${p.tip || ''}"><span class="max-w-full shrink-0 truncate">${p.label}</span><span class="min-w-0 truncate text-base-500 dark:text-base-400">${p.tip || ''}</span></button>`)}${own && !PARAMS.some((p) => p.key === own) ? html`<button type="button" class="${row}" data-add-own><span class="truncate">Add “${own}”</span></button>` : ''}`); };
        const own = () => { const name = field.value.trim(); if (name) set('custom_params', { ...values().custom_params, [name]: '' }); };
        const add = (key) => { T.closeMenu(); if (key) set(key, PARAMS.find((p) => p.key === key).start); else own(); };
        field.addEventListener('input', draw);
        field.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !field.value.trim()) return; e.preventDefault(); add((PARAMS.find((p) => values()[p.key] === undefined && [p.key, p.label.toLowerCase()].includes(field.value.trim().toLowerCase())) || {}).key); });
        T.on(box, 'click', '[data-add]', (button) => add(button.dataset.add));
        T.on(box, 'click', '[data-add-own]', () => add());
        draw();
        requestAnimationFrame(() => field.focus());
      }, { align: 'start', cls: 'w-80 max-w-[calc(100vw-1rem)] p-1' }));
      T.on(root, 'input', '[data-param]', (hit) => {
        const { param } = hit.dataset, number = hit.type !== 'text';
        if (number && (!hit.validity.valid || !hit.value)) return;
        values()[param] = number ? hit.valueAsNumber : hit.value;
        root.querySelectorAll(`[data-param="${param}"]`).forEach((other) => { if (other !== hit) other.value = hit.value; });
        changed(false);
      });
      T.on(root, 'input', '[data-param-tag]', (hit) => { const [key, i] = hit.dataset.paramTag.split(':'); values()[key][i] = hit.value; changed(false); });
      T.on(root, 'input', '[data-custom-param]', (hit) => { values().custom_params[hit.dataset.customParam] = hit.value; changed(false); });
    };

    // ── Rows that are sorted by dragging, as SortableJS does it: the row moves along while its handle is held ──

    // [data-sort="name"] around rows with a .sort-handle each. SORTED[name](from, to) puts it into the data
    const SORTED = {};
    let sorting = null;
    const HANDLE = (label, cls) => html`<div role="button" tabindex="0" draggable="true" class="${cls} sort-handle cursor-grab" aria-label="Reorder ${label}" title="Drag or use the up and down arrow keys to reorder">${icon('grip', 'size-4')}</div>`;
    document.addEventListener('dragstart', (e) => {
      const row = e.target.closest?.('.sort-handle') && e.target.closest('[data-sort] > *');
      if (!row) return;
      sorting = { row, list: row.parentNode, from: [...row.parentNode.children].indexOf(row), after: row.nextSibling };
      e.dataTransfer.setData('text/plain', '');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setDragImage(row, 12, row.offsetHeight / 2);
      setTimeout(() => row.classList.add('moving'));
    });
    document.addEventListener('dragover', (e) => {
      if (!sorting || !sorting.list.contains(e.target)) return;
      e.preventDefault();
      const over = [...sorting.list.children].find((row) => row.contains(e.target));
      if (!over || over === sorting.row) return;
      const { top, height } = over.getBoundingClientRect();
      over[e.clientY < top + height / 2 ? 'before' : 'after'](sorting.row);
    });
    document.addEventListener('drop', (e) => {
      if (!sorting || !sorting.list.contains(e.target)) return;
      e.preventDefault();
      const { row, list, from } = sorting, to = [...list.children].indexOf(row);
      row.classList.remove('moving');
      sorting = null;
      if (to !== from) SORTED[list.dataset.sort](from, to);
    });
    document.addEventListener('dragend', () => {
      if (!sorting) return;
      sorting.row.classList.remove('moving');
      sorting.list.insertBefore(sorting.row, sorting.after);
      sorting = null;
    });
    document.addEventListener('keydown', (e) => {
      const handle = /^Arrow(Up|Down)$/.test(e.key) && e.target.closest?.('.sort-handle'), row = handle && handle.closest('[data-sort] > *');
      if (!row) return;
      e.preventDefault();
      const name = row.parentNode.dataset.sort, from = [...row.parentNode.children].indexOf(row), to = from + (e.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= row.parentNode.children.length) return;
      SORTED[name](from, to);
      document.querySelectorAll(`[data-sort="${name}"] .sort-handle`)[to]?.focus();
    });
    const shift1 = (list, from, to) => { list.splice(to, 0, list.splice(from, 1)[0]); };

    // ── What the editors share ──

    function openEditor(kind, id, start) {
      const draft = kind === 'knowledge' ? null : copy(start || (id ? find(kind, id) : blank(kind)));
      S.kind = kind;
      if (id && kind !== 'knowledge') T.versions.of(find(kind, id));
      if (draft) { delete draft.versions; delete draft.live; }
      S.edit = { kind, id, draft, was: JSON.stringify(id ? draft : blank(kind)), note: '', open: {}, file: null, indexed: false, editing: null };
      show();
    }
    const dirty = () => (S.edit?.kind === 'knowledge' ? S.edit.editing !== null && S.edit.editing !== opened()?.text : !!S.edit?.draft && JSON.stringify(S.edit.mine || S.edit.draft) !== S.edit.was);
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
      if (id) S.edit.saved = T.versions.add(find(kind, id), copy(draft), S.edit.note, S.edit.aside);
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
      about: ({ draft: d, lang }) => (lang ? html`<div class="mb-1 flex w-full items-center justify-between"><div class="self-center text-xs font-normal text-base-600 dark:text-base-400">Description (${T.languages[lang]})</div>${T.localBar(S.edit, 'about', true)}</div><textarea data-grow data-local="about" aria-label="Description" placeholder="${d.about || ''}" class="w-full resize-none overflow-y-hidden bg-transparent py-1 text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 font-normal text-base-900 dark:text-base-100" rows="1">${d.i18n?.[lang]?.about || ''}</textarea>` : html`<div class="mb-1 flex w-full items-center justify-between"><button class="grid w-full grid-cols-[7rem_minmax(0,1fr)] items-center gap-2 rounded-sm text-start text-xs font-normal text-base-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:grid-cols-[8rem_minmax(0,1fr)]" type="button" data-do="custom" aria-pressed="${String(d.about !== null)}"><span class="font-normal text-base-600 dark:text-base-400">Description</span><span class="justify-self-end">${d.about === null ? 'Default' : 'Custom'}</span></button></div>${d.about === null ? '' : html`<textarea data-grow data-bind="about" aria-label="Description" placeholder="Add a short description about what this model does" class="w-full resize-none overflow-y-hidden bg-transparent py-1 text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 font-normal text-base-900 dark:text-base-100" rows="1">${d.about}</textarea>`}`),
      base: ({ draft: d }) => html`<button type="button" data-do="base" aria-haspopup="listbox" aria-label="Selected model: ${d.base}" class="focus-ring relative w-full outline-hidden focus:outline-hidden"><div class="flex w-full min-w-0 text-start px-0.5 bg-transparent text-xs font-normal text-base-900 dark:text-base-100 justify-between placeholder-base-400"><span class="min-w-0 flex-1 truncate">${d.base || 'Select a base model'}</span>${icon('down', 'ms-1 size-2.5 shrink-0 self-center')}</div></button>`,
      tags: ({ draft: d }) => tags(d.tags),
      controls: (e) => controlRows(e),
      system: (e) => {
        const text = e.draft.system, wide = e.open.system || !text.trim();
        return html`<div class="flex items-center justify-between gap-2 py-1 text-xs font-normal text-base-600 dark:text-base-400"><span class="${DOTTED}" data-tip="Set instructions that guide how this model behaves throughout a chat.">System Prompt</span>${e.seen || !text.trim() ? '' : html`<button type="button" class="text-base-500 transition hover:text-base-700 dark:hover:text-base-300" data-do="revise">Compare revision</button>`}</div>${wide
          ? html`<textarea data-grow data-bind="system" aria-label="System Prompt" placeholder="Write your model system prompt content here&#10;e.g.) You are Mario from Super Mario Bros, acting as an assistant." class="min-h-12 w-full resize-none overflow-y-hidden bg-transparent py-1 text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 font-normal text-base-900 dark:text-base-100" rows="2">${text}</textarea><div data-variables>${variables(text)}</div>`
          : html`<button type="button" aria-label="System Prompt" aria-expanded="false" data-do="wideSystem" class="w-full cursor-text text-start line-clamp-5 whitespace-pre-wrap break-words text-[0.8125rem] font-normal text-base-900 dark:text-base-100">${text}</button>`}${text.trim() ? html`<button type="button" class="block text-xs text-base-500 transition hover:text-base-700 dark:hover:text-base-300" aria-expanded="${String(!!wide)}" data-do="wideSystem">${wide ? 'Show less' : 'Show more'}</button>` : ''}`;
      },
      face: ({ draft: d }) => html`<button type="button" data-do="facePicture" aria-label="Change picture" class="group relative flex size-12 shrink-0 items-center overflow-hidden rounded-xl bg-transparent ring-1 ring-base-200/70 dark:ring-base-0/10">${face(d, 'size-full object-cover')}<span class="absolute inset-0 bg-base-0 opacity-0 transition group-hover:opacity-20 dark:bg-base-1000"></span></button>${d.picture ? html`<button type="button" data-do="resetPicture" class="absolute left-1/2 top-full mt-1 -translate-x-1/2 text-[0.5rem] leading-none text-base-400 hover:text-base-500 dark:text-base-600 dark:hover:text-base-400">Reset</button>` : ''}`,
      banner: ({ draft: d }) => html`<div aria-hidden="true" style="${d.banner ? `background-image: url('${d.banner}'); background-size: cover; background-position: center` : ''}" class="[mask-image:linear-gradient(to_bottom,black_15%,rgba(0,0,0,0.65)_40%,transparent_85%)] absolute inset-0 h-full w-full rounded-xl bg-base-100 dark:bg-base-850"></div>`,
      bannerButtons: ({ draft: d, seen }) => (seen ? '' : d.banner ? html`<button type="button" class="rounded-md px-1 py-1 text-xs font-normal text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-300" data-do="bannerPicture">Change</button><button type="button" class="rounded-md px-1 py-1 text-xs font-normal text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-300" data-do="resetBanner">Remove</button>` : html`<button type="button" title="PNG, JPEG, WebP, or GIF. Up to 5 MiB and 25 megapixels." class="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-300" data-do="bannerPicture">${icon('photo', 'size-4')}Add background</button>`),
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
      json: (e) => html`<div class="flex w-full items-center gap-2 transition-opacity ${e.open.json ? '' : 'opacity-30 hover:opacity-60 focus-within:opacity-60'}"><button type="button" data-do="fold:json" class="flex h-7 min-w-0 flex-1 items-center justify-between gap-3 rounded-sm text-start text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" aria-expanded="${String(!!e.open.json)}"><span class="font-normal">JSON Preview</span><span aria-hidden="true">${e.open.json ? 'Hide' : 'Show'}</span></button><button class="px-1.5 py-0.5 text-xs flex rounded-sm" type="button" data-do="copyJson">Copy</button></div>${e.open.json ? html`<div class="pt-2"><textarea aria-label="JSON Preview" class="w-full bg-transparent text-xs leading-5 outline-hidden resize-none font-normal text-base-900 dark:text-base-100" rows="8" disabled readonly data-json>${json(e)}</textarea></div>` : ''}`,
    };
    const paint = (part) => { const at = box.querySelector(`[data-part="${part}"]`); if (at) { T.fill(at, PARTS[part](S.edit)); grow(at); if (S.edit.seen) T.versions.lock(at); } };
    const part = (name, e, cls = '') => html`<div data-part="${name}" class="${cls}">${PARTS[name](e)}</div>`;
    const setting = (e, name, label, tip, value, body) => html`<details class="group/setting min-w-0" data-open="${name}"${T.raw(e.open[name] ? ' open' : '')}><summary class="cursor-pointer list-none [&::-webkit-details-marker]:hidden ${SETTING}"><span class="text-base-800 dark:text-base-200"><span class="${DOTTED}" data-tip="${tip}">${label}</span></span>${value}${icon('right', 'size-3 text-base-400 transition-transform group-open/setting:rotate-90')}</summary><div class="pb-2 ps-3 pt-1">${body()}</div></details>`;
    const summary = (all, on) => html`<span class="flex min-w-0 items-center gap-1 text-base-900 dark:text-base-100" data-summary>${namesOf(all.filter((name) => on.includes(name)))}</span>`;
    const FEATURE_TIPS = {
      Vision: 'Model accepts image inputs', 'Audio Input': 'Model accepts audio inputs', 'Video Input': 'Model accepts video inputs', 'File Upload': 'Model accepts file inputs',
      'Preload files': 'Automatically inject file content into the conversation. Defaults to off in native mode so the model reads files through tools, and on in legacy mode.',
      'Code Interpreter': 'Model can execute code and perform calculations', Machine: 'Model can use the selected machine to run commands and manage files',
      Usage: 'Sends `stream_options: { include_usage: true }` in the request. Supported providers will return token usage information in the response when set.',
      Citations: 'Displays citations in the response', 'Status Updates': 'Displays status updates (e.g., web search progress) in the response', Memory: 'Inject stored memories into conversation context',
      'Follow Up Generation': 'Suggests next questions after each response', 'Title Generation': 'Names new chats automatically', 'Tags Generation': 'Creates chat tags from the conversation',
      'Builtin Tools': 'Automatically inject system tools in native function calling mode (e.g., timestamps, memory, chat history, notes, etc.)',
    };
    const BUILTIN_TIPS = {
      Visualizations: 'Render interactive diagrams, charts, and explainers inside chat', 'Time & Calculation': 'Get current time and perform date/time calculations', 'Ask User': 'Pause a response to ask the user a clarifying question',
      Memory: 'Search and manage user memories', 'Chat History': 'Search and browse chat history', Users: 'Search the user directory to resolve @mentions', Notes: 'Search, view, and manage user notes', 'Knowledge Base': 'Browse and query knowledge bases',
      Channels: 'Search channels and channel messages', 'Code Interpreter': 'Execute code', 'To-dos': 'Break down complex requests into trackable steps', Canvas: 'Find, read, draw on and change canvases', Artifacts: 'Find, build and change saved pages and small apps',
      Automations: 'Create and manage scheduled automations', Calendar: 'List calendars, search, create, update, and delete calendar events', Skills: 'Find and load skill instructions on demand', 'Tool Creation': 'Create Python workspace tools from chat', 'Model Creation': 'Create and edit workspace models from chat',
    };
    // What the system prompt asks for: {{chat.variables.tone | select:options=["short","long"]:required}}
    function variables(text) {
      const found = (kind) => [...new Map([...text.matchAll(new RegExp(`{{\\s*${kind}\\.variables\\.([\\w.-]+)\\s*(?:\\|\\s*([^}]*?)\\s*)?}}`, 'g'))].map((m) => [m[1], { key: m[1], said: m[2] || '' }])).values()];
      const chat = found('chat'), user = found('user'), many = chat.length + user.length;
      if (!many) return '';
      const warnings = [...chat, ...user].filter(({ key }) => !/^[a-z][a-z0-9_]*$/.test(key)).map(({ key }) => key + ' must be lowercase snake case').concat(chat.filter(({ said }) => /^select/.test(said) && !/options=\[[^\]]+\]/.test(said)).map(({ key }) => key + ' select needs options=[...]'), user.filter(({ said }) => said).map(({ key }) => key + ' uses metadata, but User Variables are configured by each user'));
      const list = (title, all) => (all.length ? html`<div class="mb-1 mt-2 text-[0.6875rem] font-normal text-base-600 dark:text-base-400">${title}</div><div class="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">${all.map(({ key, said }) => html`<div class="flex items-center gap-1 font-normal text-base-900 dark:text-base-100"><span class="font-medium">${key}</span>${title === 'Chat Variables' ? html`<span class="text-base-400 dark:text-base-600">${/^\w+/.exec(said)?.[0] || 'text'}</span>${/(^|:)required/.test(said) ? html`<span class="text-amber-600 dark:text-amber-400">required</span>` : ''}` : ''}</div>`)}</div>` : '');
      return html`<div class="mt-2 border-t border-base-100/60 pt-2 dark:border-base-850/60"><div class="mb-1.5 flex items-center justify-between gap-2"><div class="text-xs font-normal text-base-600 dark:text-base-400">Detected Variables</div><div class="text-[0.6875rem] text-base-400 dark:text-base-600">${many}</div></div>${list('Chat Variables', chat)}${list('User Variables', user)}${warnings.length ? html`<div class="mt-2 flex flex-col gap-1 text-xs text-amber-600 dark:text-amber-400">${warnings.map((line) => html`<div>${line}</div>`)}</div>` : ''}</div>`;
    }
    const face = (it, cls) => (it.picture ? html`<img src="${it.picture}" alt="" class="${cls}">` : picture(cls));
    // Small, since it travels along on every new mode
    const takePicture = (most, put) => openFiles(async ([file]) => {
      const bitmap = file.size > 5 * 1048576 ? null : await createImageBitmap(file).catch(() => null);
      if (!bitmap) return bad(file.size > 5 * 1048576 ? 'PNG, JPEG, WebP, or GIF. Up to 5 MiB and 25 megapixels.' : `${file.name} is no picture that can be shown`);
      const canvas = document.createElement('canvas'), by = Math.min(1, most / bitmap.width), side = Math.min(bitmap.width, bitmap.height);
      if (most < 200) { canvas.width = canvas.height = most; canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, most, most); } else { canvas.width = bitmap.width * by; canvas.height = bitmap.height * by; canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height); }
      put(canvas.toDataURL('image/webp', 0.8));
    }, { accept: 'image/png,image/jpeg,image/webp,image/gif' });
    const switches = (key, all, on) => html`<div class="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">${all.map((name) => html`<div class="flex min-h-8 items-center justify-between gap-3 px-1 text-xs font-normal text-base-900 dark:text-base-100"><span class="${DOTTED}" data-tip="${(key === 'builtin' ? BUILTIN_TIPS : FEATURE_TIPS)[name]}">${name}</span>${T.toggle(on.includes(name), name, html`data-do="feature:${key}:${name}"`)}</div>`)}</div>`;
    const picker = (e, kind, tip) => html`<button type="button" class="${SETTING}" data-do="pick:${kind}" aria-haspopup="true"><span class="text-base-600 dark:text-base-400"><span class="${DOTTED}" data-tip="${tip}">${KINDS[kind].label}</span></span><span class="flex min-w-0 items-center gap-1 text-base-900 dark:text-base-100">${namesOf(e.draft[kind])}</span>${icon('right', 'size-3 text-base-400')}</button>`;
    function suggestions(list) {
      const link = 'shrink-0 hover:text-base-900 dark:hover:text-base-100';
      if (!list) return html`<div class="flex items-center justify-between gap-3 px-1 py-1 text-xs text-base-500 dark:text-base-400"><span>Using default prompt suggestions</span><button type="button" class="${link}" data-do="suggest:custom">Customize</button></div>`;
      const small = 'min-w-0 w-full bg-transparent text-[0.8125rem] font-normal leading-5 text-base-900 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500';
      return html`<div class="space-y-0">${list.length ? list.map((p, i) => html`<div class="rounded-xl px-2 py-1.5 focus-within:bg-base-50 dark:focus-within:bg-base-850"><div class="flex items-start gap-2"><textarea data-grow data-suggest="${i}:text" class="min-h-5 min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-[0.8125rem] font-normal leading-5 text-base-900 outline-hidden placeholder:text-base-500 dark:text-base-100 dark:placeholder:text-base-400" rows="1" placeholder="Write a prompt…" aria-label="Prompt">${p.text}</textarea><button type="button" data-do="suggest:${i}" class="flex size-5 shrink-0 items-center justify-center text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-label="Remove prompt suggestion">${icon('xmark', 'size-3')}</button></div>
<details class="group/prompt mt-0.5"><summary class="flex w-fit max-w-full cursor-pointer list-none items-center gap-1 text-xs text-base-500 dark:text-base-400 [&::-webkit-details-marker]:hidden">${icon('right', 'size-3 shrink-0 transition-transform group-open/prompt:rotate-90')}<span class="shrink-0">Display text</span><span class="truncate text-base-600 dark:text-base-300">${[p.title, p.subtitle].filter(Boolean).join(' · ')}</span></summary><div class="grid gap-2 py-1.5 sm:grid-cols-2">${[['title', 'Title', 'e.g. Tell me a fun fact'], ['subtitle', 'Subtitle', 'e.g. about the Roman Empire']].map(([key, label, hint]) => html`<label class="flex min-w-0 flex-col gap-0.5 text-xs text-base-500 dark:text-base-400"><span>${label}</span><input data-suggest="${i}:${key}" class="${small}" placeholder="${hint}" value="${p[key]}"></label>`)}</div></details></div>`) : html`<p class="px-2 py-1 text-xs text-base-500 dark:text-base-400">No suggestion prompts</p>`}
<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-xs text-base-500 dark:text-base-400"><button type="button" data-do="suggest:add" aria-label="Add prompt suggestion" class="flex items-center gap-1.5 px-2 py-1 text-xs text-base-500 hover:text-base-700 disabled:opacity-40 dark:text-base-400 dark:hover:text-base-300">${icon('plus', 'size-3')}Add prompt</button><div class="ms-auto flex max-w-full flex-wrap items-center justify-end gap-3 px-2 py-1"><button type="button" class="${link}" data-do="suggestIn">Import</button>${list.length ? html`<button type="button" class="${link}" data-do="suggestOut">Export</button>` : ''}<button type="button" class="${link}" data-do="suggest:default">Use default</button></div></div></div>`;
    }
    // How Open WebUI writes a suggestion, and back
    const forth = (p) => ({ content: p.text, title: [p.title, p.subtitle] });
    const backAgain = (list) => { if (!list.every((p) => p && typeof p.content === 'string')) throw new Error('no suggestions'); return list.map((p) => { const [title = '', subtitle = ''] = [].concat(p.title ?? ''); return { text: p.content, title, subtitle }; }); };
    function json({ draft: d }) {
      return JSON.stringify({ id: d.id, base_model_id: slug(d.base), name: d.name, params: { ...d.params, ...(d.system && { system: d.system }), ...(d.controls?.length && { model_controls: asControls(d.controls) }) }, meta: { description: d.about, ...(d.i18n && { i18n: d.i18n }), suggestion_prompts: d.prompts && d.prompts.map(forth), tags: d.tags.map((name) => ({ name })), knowledge: d.knowledge, toolIds: d.tools, skillIds: d.skills, capabilities: Object.fromEntries(FEATURES.map((name) => [slug(name, '_'), d.features.includes(name)])) } }, null, 2);
    }
    function modelEditor(e) {
      const d = e.draft, half = 'grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]';
      const label = (text, tip) => html`<span class="${DOTTED}" data-tip="${tip}">${text}</span>`;
      return html`<div class="flex h-full min-h-0 w-full flex-col">
<div class="flex shrink-0 items-center gap-3 px-3">${back()}${e.id ? version(e.seen || 'Production') : ''}<div class="ms-auto flex shrink-0 items-center gap-1 pe-0.5">${e.id ? T.comments.button(`${e.kind}:${e.id}`, undefined, 'me-2') : ''}${T.language(e)}${accessButton()}</div></div>
<div class="min-h-0 w-full flex-1 overflow-y-auto px-1 scrollbar-hover"><div class="w-full px-1">
<div class="flex min-w-0 w-full flex-col gap-3">${part('banner', e, `relative mt-2 w-full ${d.banner ? 'h-36 sm:h-48' : 'h-20'}`)}
<div class="relative flex min-w-0 flex-1 items-center gap-3.5 px-3 md:px-5 pb-1 -mt-9">${part('face', e, 'relative shrink-0')}<div class="min-w-0 w-full flex-1"><div class="flex min-w-0 items-center gap-2">${T.localField(e, 'name', 'Model Name', 'w-full min-w-0 flex-1 bg-transparent text-base leading-tight text-base-900 outline-hidden placeholder:text-base-300 dark:text-base-0 dark:placeholder:text-base-700 md:text-lg')}${part('bannerButtons', e, 'flex shrink-0 items-center gap-1 text-xs')}</div>${T.localBar(e, 'name')}<input data-bind="id" class="block w-full bg-transparent py-0.5 text-xs text-base-500 outline-hidden placeholder:text-base-300 dark:text-base-500 dark:placeholder:text-base-700" placeholder="Model ID" aria-label="Model ID" value="${d.id}"${T.raw(e.id ? ' disabled' : '')}></div></div>
<div class="flex min-w-0 flex-col gap-3 px-3 md:px-5">${part('about', e)}<div class="flex min-w-0 flex-col gap-2"><div class="${half} items-center"><div class="text-xs font-normal text-base-600 dark:text-base-400">${label('Base Model (From)', 'Choose the underlying model that generates responses for this custom model.')}</div>${part('base', e, 'min-w-0')}</div><div class="${half} items-start"><div class="pt-1 text-xs font-normal text-base-600 dark:text-base-400">${label('Tags', 'Add tags to organize models and make them easier to find.')}</div>${part('tags', e, 'min-w-0')}</div></div></div></div>
<div class="px-2.5 md:px-4"><section class="mt-6"><div class="space-y-2 px-1">${part('system', e)}</div>
<div class="mt-2 space-y-0.5">${part('params', e)}${part('controls', e)}${part('prompts', e)}</div></section>
<hr class="my-3 border-base-100/60 dark:border-base-850/60"><div class="my-3 space-y-0.5">${['knowledge', 'tools', 'skills'].map((name) => part(name, e))}</div><div class="space-y-0.5">${['features', 'builtin', 'voice'].map((name) => part(name, e))}</div>
<div class="my-2 text-xs text-base-400 dark:text-base-500">${part('json', e)}</div></div></div></div>
<div class="flex shrink-0 items-center justify-end gap-2 py-2 px-3">${e.seen ? T.versions.bar(false) : html`${e.id ? note('Describe this change') : ''}${saveButton(e.id ? 'Save & Update' : 'Save & Create', e.id && !dirty())}`}</div></div>`;
    }
    // The list of knowledge, tools or skills to attach, with a search
    function pick(kind, hit) {
      const chosen = () => S.edit.draft[kind], label = KINDS[kind].label, knowledge = kind === 'knowledge';
      const kindOf = (name) => (S.items.knowledge.some((it) => it.name === name) ? 'base' : (T.stored('library').notes || []).some((note) => note.title === name) ? 'note' : 'file');
      const sign = (name) => icon({ base: 'library-base', note: 'page-edit', file: 'file' }[kindOf(name)], 'size-3.5');
      T.popup(hit.children[1], (panel) => {
        T.fill(panel, html`<div class="flex items-center gap-2 px-2 py-1">${icon('search', 'size-3.5 shrink-0 text-base-500')}<input class="min-w-0 w-full bg-transparent py-0.5 text-xs placeholder:text-base-500 dark:placeholder:text-base-400 outline-hidden" aria-label="Search ${label.toLowerCase()}" placeholder="Search ${label.toLowerCase()}"></div><div class="flex max-h-72 flex-col overflow-y-auto" data-found></div><div class="mt-1 flex items-center justify-between gap-3 px-2 py-1.5 text-xs text-base-500 dark:text-base-400" data-foot></div>`);
        const search = panel.querySelector('input'), row = 'flex min-h-7 w-full items-center gap-2 rounded-xl px-2 py-1 text-start text-xs hover:bg-base-50 dark:hover:bg-base-800', link = 'hover:text-base-900 dark:hover:text-base-100';
        const head = (text) => html`<div class="px-2 py-1 text-[0.6875rem] text-base-500 dark:text-base-400">${text}</div>`;
        const fill = () => {
          const q = search.value.trim().toLowerCase(), has = (name) => name.toLowerCase().includes(q), all = S.items[kind].filter((it) => has(it.name));
          const list = panel.querySelector('[data-found]'), top = list.scrollTop;
          if (knowledge) {
            const free = all.map((it) => it.name).filter((name) => !chosen().includes(name)), notes = (T.stored('library').notes || []).map((note) => note.title).filter((name) => name && has(name) && !chosen().includes(name));
            const group = (title, names) => (names.length ? html`${head(title)}${names.map((name) => html`<button type="button" data-name="${name}" class="${row}"><span class="shrink-0 text-base-500">${sign(name)}</span><span class="truncate">${name}</span></button>`)}` : '');
            T.fill(list, html`${chosen().length ? html`${head('Selected')}${chosen().map((name) => html`<div class="${row}"><span class="shrink-0 text-base-500 dark:text-base-400">${sign(name)}</span><span class="min-w-0 flex-1 truncate">${name}</span><button type="button" class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500" aria-label="Remove File" data-name="${name}">${icon('xmark', 'size-3')}</button></div>`)}` : ''}${group('Notes', notes)}${group('Knowledge', free)}${notes.length + free.length ? '' : html`<div class="px-3 py-4 text-xs leading-5 text-base-500 dark:text-base-400">No knowledge found</div>`}`);
          } else T.fill(list, all.length ? html`<button type="button" class="min-h-7 w-full rounded-xl px-2 py-1 text-start text-xs text-base-500 hover:bg-base-50 dark:text-base-400 dark:hover:bg-base-800" data-all>Enable all (${all.length})</button>${all.map((it) => { const on = chosen().includes(it.name); return html`<button type="button" role="menuitemcheckbox" data-name="${it.name}" aria-checked="${String(on)}" class="${row}"><span class="flex min-w-0 flex-1 items-baseline gap-1.5" title="${it.about}"><span class="max-w-full shrink-0 truncate">${it.name}</span><span class="min-w-0 truncate text-base-500 dark:text-base-400">${it.about}</span></span>${on ? icon('check', 'size-3.5 shrink-0 text-base-500 dark:text-base-400') : ''}</button>`; })}` : html`<div class="px-3 py-4 text-xs leading-5 text-base-500 dark:text-base-400">No ${label.toLowerCase()} found</div>`);
          list.scrollTop = top;
          T.fill(panel.querySelector('[data-foot]'), html`${chosen().length ? html`<button type="button" class="${link}" data-clear>Clear</button>` : ''}<div class="ms-auto flex items-center gap-3">${knowledge ? html`<button type="button" class="${link}" data-upload>Upload Files</button>` : ''}<button type="button" class="${link}" data-manage>Manage</button><button type="button" class="${link}" data-done>Done</button></div>`);
        };
        const put = (names) => { S.edit.draft[kind] = names; fill(); T.fill(hit.children[1], namesOf(names)); touched(); };
        search.addEventListener('input', fill);
        T.on(panel, 'click', '[data-name]', ({ dataset: { name } }) => put(chosen().includes(name) ? chosen().filter((other) => other !== name) : [...chosen(), name]));
        T.on(panel, 'click', '[data-all]', () => { const q = search.value.trim().toLowerCase(); put([...new Set([...chosen(), ...S.items[kind].map((it) => it.name).filter((name) => name.toLowerCase().includes(q))])]); });
        T.on(panel, 'click', '[data-clear]', () => put([]));
        // A model keeps only the name of a file in here, as nothing reads it
        T.on(panel, 'click', '[data-upload]', () => openFiles((list) => { if (S.edit) { S.edit.draft[kind] = [...new Set([...chosen(), ...list.map((file) => file.name)])]; paint(kind); touched(); } T.closeMenu(); }));
        T.on(panel, 'click', '[data-done]', T.closeMenu);
        T.on(panel, 'click', '[data-manage]', () => { T.closeMenu(); leave(() => { S.kind = kind; }); });
        fill();
        requestAnimationFrame(() => search.focus());
      }, { align: 'start', cls: 'flex w-96 max-w-[calc(100vw-2rem)] flex-col p-1 text-base-900 dark:text-base-100' });
    }

    // ── Model controls, as in admin/Settings/Models/ModelControls.svelte: sets of parameters that people pick from in a chat ──

    const ROUND_BUTTON = 'flex size-7 shrink-0 items-center justify-center rounded-lg text-base-500 transition hover:bg-base-1000/5 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-0/5 dark:hover:text-base-200';
    const FIELD = 'w-full min-w-0 bg-transparent py-1 text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 font-normal text-base-900 dark:text-base-100';
    const WHAT_CONTROLS = 'Let people choose approved parameter presets in chat.';
    const controlRows = ({ draft: d }) => html`<div class="grid grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-2 px-1 py-1.5 text-xs sm:grid-cols-[8rem_minmax(0,1fr)_auto]"><span class="text-xs font-normal text-base-800 dark:text-base-200"><span class="${DOTTED}" data-tip="${WHAT_CONTROLS}">Model controls</span></span><p class="truncate text-base-500 dark:text-base-400" title="${WHAT_CONTROLS}">${WHAT_CONTROLS}</p><button type="button" class="text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200" aria-label="Add control" title="Add control" data-do="control">${icon('plus', 'size-3')}</button></div>
<div data-sort="controls">${(d.controls || []).map((c, i) => html`<div class="sort-row flex items-center gap-1 py-0.5">${HANDLE(c.label, ROUND_BUTTON)}<button type="button" class="flex min-w-0 flex-1 items-center justify-between gap-3 py-1 text-start text-[0.8125rem] font-normal text-base-900 dark:text-base-100" aria-label="Edit ${c.label}" data-do="control:${i}"><span class="truncate">${c.label}</span><span class="flex min-w-0 items-center gap-3 text-xs"><span class="truncate text-base-500 dark:text-base-400">Default option: ${c.options.find((o) => o.key === c.start)?.label || 'None'}</span><span class="text-base-500 dark:text-base-400">Edit</span></span></button><button type="button" class="ms-2 flex shrink-0 items-center justify-center rounded text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-label="Remove ${c.label}" data-do="dropControl:${i}">${icon('xmark', 'size-3')}</button></div>`)}</div>`;
    SORTED.controls = (from, to) => { shift1(S.edit.draft.controls, from, to); paint('controls'); touched(); };
    SORTED.options = (from, to) => { shift1(S.dialog.draft.options, from, to); repaintDialog(); };
    const freshOption = () => ({ key: uuid().slice(0, 8), label: '', params: [['', '']] });
    const controlReady = (d) => d.label.trim() && d.options.length > (d.display === 'slider' ? 1 : 0) && d.options.every((o) => o.label.trim());
    // The keys that the names make, none of them twice
    const keysFor = (list) => list.reduce((made, { label }) => { let base = slug(label, '_') || 'option', key; if (!/^[a-z]/.test(base)) base = 'option_' + base; for (let i = 1; made.includes(key = i > 1 ? `${base}_${i}` : base); i++); return [...made, key]; }, []);
    const plainValue = (text) => { try { return JSON.parse(text); } catch { return text; } };
    const asControls = (list) => { const keys = keysFor(list); return Object.fromEntries(list.map((c, i) => { const own = keysFor(c.options); return [keys[i], { label: c.label, ...(c.display === 'slider' && { display: 'slider' }), ...(c.about && { description: c.about }), default: own[c.options.findIndex((o) => o.key === c.start)] ?? null, options: Object.fromEntries(c.options.map((o, j) => [own[j], { label: o.label, params: Object.fromEntries(o.params.filter(([key]) => key.trim()).map(([key, value]) => [key.trim(), plainValue(value)])) }])) }]; })); };
    const fromControls = (all) => Object.values(all || {}).map((c) => { const options = Object.entries(c.options || {}).map(([key, o]) => ({ key, label: o.label, params: Object.entries(o.params || {}).map(([name, value]) => [name, typeof value === 'string' ? value : JSON.stringify(value)]) })); return { label: c.label, about: c.description || '', display: c.display || 'menu', start: c.default || '', options }; });

    // ── A prompt: a page to edit one, a dialog to make one ──

    const promptForm = (d, isNew, title, e = {}) => html`<div class="flex h-full min-h-0 min-w-0 flex-col"><div class="flex min-h-7 shrink-0 items-center justify-between gap-2">${isNew ? html`<span class="text-xs text-base-500">${title}</span>` : back()}<div class="flex shrink-0 items-center gap-1 pe-0.5">${isNew ? html`<button type="button" class="p-1 text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button>` : html`${T.comments.button('prompts:' + d.id, undefined, 'me-2')}${accessButton()}`}</div></div>
<div class="shrink-0 px-1 pb-2">${field('name', d.name, 'Prompt Name', 'w-full bg-transparent text-sm outline-hidden')}<div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500"><div class="flex min-w-0 flex-1 items-center gap-0.5"><span>/</span>${field('command', d.command, 'command', 'min-w-0 flex-1 bg-transparent outline-hidden')}</div>${isNew ? '' : html`<div class="min-w-0 max-w-[45%]"><button type="button" data-do="copyId" class="w-full truncate font-mono text-xs text-base-400 hover:text-base-700 dark:hover:text-base-300">${d.id}</button></div>`}</div><div class="mt-1" data-tags>${tags(d.tags)}</div></div>
<div class="flex min-h-0 flex-1 flex-col overflow-hidden ${BOX}"><div class="flex shrink-0 flex-wrap items-center justify-end gap-1 px-2.5 py-1.5 text-xs"><div class="min-w-0 flex-auto">${isNew ? html`<span class="text-base-500">Prompt Content</span>` : version(e.seen ? e.seen : e.from ? e.from + ' · Editing' : 'Live', 'flex max-w-full items-center gap-2 py-0.5 text-base-500 hover:text-base-900 dark:hover:text-base-100')}</div>${isNew || e.seen ? '' : html`<button type="button" class="shrink-0 rounded-md px-2 py-1 text-base-500 hover:bg-base-100 hover:text-base-900 disabled:opacity-50 dark:hover:bg-base-800 dark:hover:text-base-100" data-do="revise">Compare revision</button>`}<span class="px-1 text-base-400" data-tip="Use {{variable}} for placeholders">{{variable}}</span><button type="button" data-do="copyText" class="shrink-0 p-0.5 text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Copy content">${icon('clipboard', 'size-3.5')}</button></div>${e.compare ? html`<div class="min-h-0 flex-1" data-diff-host></div>` : html`<textarea data-bind="text" spellcheck="false" class="min-h-0 w-full flex-1 resize-none bg-transparent px-3 py-2 font-mono text-xs leading-relaxed outline-hidden" aria-label="Prompt Content" placeholder="Write a summary in 50 words that summarizes {{topic}}.">${d.text}</textarea>`}</div>
<div class="flex shrink-0 flex-wrap items-center gap-2 py-2">${isNew ? html`<div class="flex-1"></div>` : e.seen ? html`<div class="flex-1 text-xs text-base-400">${T.fullDate(T.versions.find(find('prompts', e.id), e.seen).at)}</div><button type="button" class="${QUIET}" data-do="editVersion">Edit as new version</button>${T.versions.bar()}` : html`${note('Describe what changed...')}<label class="flex items-center gap-1.5 text-xs text-base-500"><input type="checkbox" class="size-3 rounded border-base-300 dark:border-base-600" data-live ${!e.aside && 'checked'}><span>Set as Production</span></label>`}${e.seen ? '' : isNew ? html`<button type="button" class="${MAIN}" data-do="savePrompt">Save & Create</button>` : saveButton('Save')}</div></div>`;
    const promptReady = (d) => (d.name.trim() && d.text.trim() && /^[a-z0-9_-]+$/i.test(d.command)) || bad('Enter a name, content, and a valid command.');

    // ── A skill or a tool: its text ──

    // Where the editor from code.js goes, once the page around it is there
    const CODE = html`<div class="h-full min-h-0 w-full" data-code-host></div>`;
    let codeField = null;
    const filesOfVersion = { tools: (d) => [{ path: 'tool.py', text: d.text, source: d.source }], prompts: (d) => [{ path: 'prompt.md', text: d.text }], skills: (d) => [{ path: 'SKILL.md', text: d.text }, ...(d.files || []).map((f) => ({ path: pathOf(d.dirs, f.dir) + f.name, text: f.text }))] };
    function mountCode() {
      const host = box.querySelector('[data-code-host]'), against = box.querySelector('[data-diff-host]'), e = S.edit, d = e?.draft;
      if (e?.seen) T.versions.lock(box);
      const words = box.querySelector('[data-words]');
      if (words) T.translations(words, e, e.id ? find('tools', e.id).valves : [], touched);
      if (against) T.versions.diff(against, find(e.kind, e.id), e.seen, { label: e.kind === 'skills' ? 'Current' : 'Production', files: filesOfVersion[e.kind], close: DO.compare });
      if (!host) return;
      if (e.kind === 'knowledge') {
        const { text } = opened();
        codeField = T.code(host, { text: e.editing ?? text, kind: 'markdown', readOnly: e.editing === null, label: 'File content', hint: 'Add content here', onInput(now) { e.editing = now; touched(); } });
        return;
      }
      const other = e.kind === 'skills' && e.file && e.file !== 'SKILL.md' && opened();
      if (other) {
        codeField = T.code(host, { text: other.text, kind: /\.py$/i.test(other.name) ? 'python' : 'markdown', readOnly: Boolean(e.seen), label: other.name, hint: '', onInput(text) { other.text = text; sized(text); touched(); } });
        return;
      }
      let latest; // the text on GitHub. The draft has one of its own only where it differs
      codeField = T.code(host, {
        text: d.text, source: d.source, readOnly: Boolean(e.seen), ...(e.kind === 'skills' && { kind: 'markdown', label: 'Skill Instructions', hint: 'Enter skill instructions in markdown...' }),
        onInput(text) {
          if (text === latest) delete d.text; else d.text = text;
          sized(text);
          touched();
        },
        onLoad(text) { latest = text; follow(e, text); },
      });
    }
    const sized = (text) => { const at = box.querySelector('[data-entry].on [data-size]'); if (at) at.firstChild.data = size(text); };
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
    const idText = (d) => html`<div class="shrink-0 truncate font-mono" data-id>${d.id}</div>`;

    // ── The files of a knowledge base or a skill: folders, and what is dragged between them ──

    // A file is { name, text, dir }, `dir` the id of its folder, and a folder { id, name, parent }
    const holder = () => (S.edit.kind === 'knowledge' ? find('knowledge', S.edit.id) : S.edit.draft);
    const keyOf = (f) => (f.dir ? f.dir + '/' : '') + f.name;
    const allFiles = () => (S.edit.kind === 'skills' ? [{ name: 'SKILL.md', text: S.edit.draft.text, fixed: true }, ...(holder().files || [])] : holder().files);
    const byKey = (key) => allFiles().find((f) => keyOf(f) === key);
    const opened = () => byKey(S.edit.file);
    const inside = (dir, of) => { for (let id = dir; id; id = holder().dirs.find((d) => d.id === id)?.parent) if (id === of) return true; return false; };
    const dirAt = (parent, name) => { const h = holder(); h.dirs ||= []; let dir = h.dirs.find((d) => (d.parent || '') === parent && d.name === name); if (!dir) h.dirs.push(dir = { id: uuid().slice(0, 8), name, parent }); return dir.id; };
    function putFile(path, text, parent = '') {
      const steps = path.split('/').filter(Boolean), name = steps.pop(), dir = steps.reduce((at, step) => dirAt(at, step), parent), h = holder();
      const file = { name, text, ...(dir && { dir }), at: Date.now(), by: T.me }, old = byKey(keyOf(file));
      if (old?.fixed) S.edit.draft.text = text; else if (old) Object.assign(old, file); else (h.files ||= []).push(file);
      return file;
    }
    const signOf = (name) => (/\.(md|mdx|markdown)$/i.test(name) ? 'markdown' : /\.(py|js|ts|css|html|json|sh|yaml|yml|svelte)$/i.test(name) ? 'code' : 'file');
    const entry = ({ key, name, depth, dir, on, wide, more, fixed, text }) => {
      const e = S.edit, naming = e.naming?.key === key && !!e.naming.dir === !!dir;
      return html`<div role="presentation" class="flex h-7 min-w-0 items-center rounded-xl ${on ? 'on bg-base-100 dark:bg-base-0/8' : 'hover:bg-base-100 dark:hover:bg-base-0/8'}" style="padding-left: ${8 + depth * 16}px" draggable="${String(!fixed && !naming && !e.seen)}" data-entry="${key}"${dir ? html` data-dir data-drop="${key}"` : ''}><div ${naming ? '' : html`role="button" tabindex="0" data-walk data-do="${dir ? 'folder' : 'file'}:${key}"`} class="flex cursor-pointer h-full min-w-0 flex-1 items-center gap-1.5 pe-1 text-start text-xs" title="${name}"${dir ? T.raw(` aria-expanded="${!!wide}"`) : ''}>${dir ? icon(wide ? 'down' : 'right', 'size-3 shrink-0') : html`<span class="w-3 shrink-0"></span>`}${icon(dir ? 'folder-shut' : signOf(name), 'shrink-0 size-3.5 text-base-400 dark:text-base-500')}${naming ? html`<input data-naming value="${name}" aria-label="Rename" class="h-4 min-w-0 flex-1 bg-transparent p-0 text-xs leading-4 outline-none">` : html`<span class="min-w-0 flex-1 truncate">${name}</span>`}${dir ? '' : html`<span class="shrink-0 text-[0.6875rem] text-base-400" data-size>${size(text)}</span>`}</div>${more && !e.seen ? html`<button type="button" aria-label="More" data-do="${dir ? 'folderMenu' : 'fileMenu'}:${key}" class="me-1 flex size-5 shrink-0 items-center justify-center text-base-400">${icon('more', 'shrink-0 size-3')}</button>` : html`<span class="w-2"></span>`}</div>`;
    };
    const namingNew = (parent, depth) => { const n = S.edit.naming; return n?.fresh && n.parent === parent ? html`<div class="flex h-7 items-center gap-1.5 pe-2" style="padding-left: ${26 + depth * 16}px">${icon(n.fresh === 'folder' ? 'folder-shut' : 'file', 'shrink-0 size-3.5 text-base-400 dark:text-base-500')}<input data-naming aria-label="${n.fresh === 'folder' ? 'Folder' : 'File'} name" placeholder="${n.fresh === 'folder' ? 'Folder' : 'File'} name" class="h-4 w-full min-w-0 bg-transparent p-0 text-xs leading-4 outline-none"></div>` : ''; };
    function branch(parent, depth) {
      const e = S.edit, h = holder(), when = (f) => f.at || h.at, way = e.up ? 1 : -1;
      const order = (a, b) => (a.fixed ? -1 : b.fixed ? 1 : e.kind === 'skills' || e.sort === 'name' ? (e.sort === 'name' ? way : 1) * a.name.localeCompare(b.name) : way * (when(a) - when(b)) || a.name.localeCompare(b.name));
      const dirs = (h.dirs || []).filter((d) => (d.parent || '') === parent).sort((a, b) => a.name.localeCompare(b.name)), list = allFiles().filter((f) => (f.dir || '') === parent && byView(f)).sort(order);
      return html`${namingNew(parent, depth)}${dirs.map((d) => { const wide = e.wide?.includes(d.id); return html`${entry({ key: d.id, name: d.name, depth, dir: true, wide, more: true })}${wide ? branch(d.id, depth + 1) : ''}`; })}${list.map((f) => fileEntry(f, depth))}${!list.length && !dirs.length && e.kind === 'knowledge' ? html`<p class="px-2 py-1 text-xs text-base-400" style="padding-left: ${8 + depth * 16}px">No files</p>` : ''}`;
    }
    const byView = (f) => !S.edit.mineOnly || ((f.by || holder().owner) === T.me) === (S.edit.mineOnly === 'created');
    const fileEntry = (f, depth) => entry({ key: keyOf(f), name: f.name, text: f.text ?? '', depth, on: keyOf(f) === (S.edit.file || (S.edit.kind === 'skills' ? 'SKILL.md' : '')), more: !f.fixed, fixed: f.fixed });
    function drawTree(focus) {
      const e = S.edit, at = box.querySelector('[data-tree]'), q = (e.q || '').trim().toLowerCase();
      if (!at) return;
      const top = at.scrollTop, found = q && holder().files.filter((f) => byView(f) && (f.name + (e.deep ? '\n' + f.text : '')).toLowerCase().includes(q));
      T.fill(at, html`${e.kind === 'knowledge' ? html`<div class="mb-1 rounded-xl px-2 py-1 text-xs text-base-400" data-drop="" title="Drop here to move to root">${q ? 'Search results' : 'All files'}</div>` : ''}${q ? (found.length ? found.map((f) => fileEntry(f, 0)) : html`<p class="px-2 py-1 text-xs text-base-400">No results found</p>`) : branch('', 0)}`);
      at.scrollTop = top;
      const field = at.querySelector('[data-naming]');
      if (field) { field.focus(); field.setSelectionRange(0, field.value.lastIndexOf('.') > 0 ? field.value.lastIndexOf('.') : field.value.length); } else if (focus) at.querySelector(`[data-do="${CSS.escape(focus)}"]`)?.focus();
      T.save();
    }
    // Everything that changes files ends here: the page of a knowledge base keeps them at once, a skill with Save
    function filed(message) {
      const e = S.edit;
      if (e.kind === 'knowledge') holder().at = Date.now();
      if (e.file && !opened()) e.file = null;
      if (e.kind === 'knowledge') files(); else { showSkill(); touched(); }
      if (message) T.toast(message);
    }
    function name(field, keepIt) {
      const e = S.edit, n = e.naming, said = field.value.trim();
      if (!n) return;
      e.naming = null;
      if (!keepIt || !said) return drawTree();
      if (said.includes('/')) { drawTree(); return bad('A name can’t have a / in it'); }
      const h = holder(), clash = (dir) => (dir ? (h.dirs || []).some((d) => (d.parent || '') === n.parent && d.name === said && d.id !== n.key) : byKey((n.parent ? n.parent + '/' : '') + said));
      if (n.fresh) {
        if (clash(n.fresh === 'folder')) { drawTree(); return bad(`${said} is there already`); }
        if (n.fresh === 'folder') { dirAt(n.parent, said); return filed(e.kind === 'knowledge' && 'Directory created.'); }
        e.file = keyOf(putFile(said, '', n.parent));
        return filed();
      }
      const it = n.dir ? h.dirs.find((d) => d.id === n.key) : byKey(n.key);
      if (it.name === said) return drawTree();
      n.parent = it.parent || it.dir || '';
      if (clash(n.dir)) { drawTree(); return bad(`${said} is there already`); }
      it.name = said;
      if (!n.dir && e.file === n.key) e.file = keyOf(it);
      filed(e.kind === 'knowledge' && (n.dir ? 'Directory renamed.' : 'File renamed.'));
    }
    function moveInto(kind, key, to) {
      const e = S.edit, it = kind === 'dir' ? holder().dirs?.find((d) => d.id === key) : byKey(key), field = kind === 'dir' ? 'parent' : 'dir';
      if (!it || it.fixed || (it[field] || '') === to || (kind === 'dir' && inside(to, key))) return;
      if (kind === 'dir' ? holder().dirs.some((d) => (d.parent || '') === to && d.name === it.name) : byKey((to ? to + '/' : '') + it.name)) return bad(`${it.name} is there already`);
      it[field] = to;
      if (kind === 'file' && e.file === key) e.file = keyOf(it);
      if (to) e.wide = [...new Set([...(e.wide || []), to])];
      filed(e.kind === 'knowledge' && (kind === 'dir' ? 'Directory moved.' : 'File moved.'));
    }
    function removeDir(id, all) {
      const h = holder(), up = h.dirs.find((d) => d.id === id).parent || '', gone = all ? h.dirs.filter((d) => inside(d.id, id)).map((d) => d.id) : [id];
      if (all) h.files = (h.files || []).filter((f) => !gone.includes(f.dir)); else { (h.files || []).forEach((f) => { if (f.dir === id) f.dir = up; }); h.dirs.forEach((d) => { if (d.parent === id) d.parent = up; }); }
      h.dirs = h.dirs.filter((d) => !gone.includes(d.id));
    }
    async function upload(list, to = '') {
      const e = S.edit, h = holder(), { count, size: most } = h.limits || {};
      let done = 0;
      for (const file of list) {
        if (e.kind === 'knowledge' && count && h.files.length >= count) { bad(`This knowledge base takes ${count} files at most.`); break; }
        if (e.kind === 'knowledge' && most && file.size > most * 1048576) { bad(`${file.name} is larger than ${most} MB.`); continue; }
        const text = await readText(file);
        if (S.edit !== e) return;
        if (text) { putFile(file.webkitRelativePath || file.name, text, to); done++; }
      }
      if (to) e.wide = [...new Set([...(e.wide || []), to])];
      if (done) filed(e.kind === 'knowledge' && 'File added successfully.');
    }
    const startNew = (fresh, parent = '') => { const e = S.edit; e.q = ''; const search = box.querySelector('[data-file-search]'); if (search) search.value = ''; if (parent) e.wide = [...new Set([...(e.wide || []), parent])]; e.naming = { fresh, parent }; drawTree(); };
    const DROP = html`<div class="ws-drop pointer-events-none absolute inset-0 z-50 bg-base-1000/[0.02] dark:bg-base-0/[0.02]" role="status" aria-label="Drag and Drop Container"><div class="absolute left-1/2 top-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-base-0/95 px-2.5 py-1.5 text-xs text-base-600 shadow-sm ring-1 ring-base-1000/5 dark:bg-base-850/95 dark:text-base-300 dark:ring-base-0/10">${icon('up-tray', 'size-3.5')}<span class="truncate">Drop to upload</span></div></div>`;
    const MOVES = { file: 'application/x-kb-file-move', dir: 'application/x-kb-dir-move' };
    function listenToFiles() {
      const has = (e, type) => [...(e.dataTransfer?.types || [])].includes(type), moves = (e) => Object.entries(MOVES).find(([, type]) => has(e, type)), over = (at) => root.querySelectorAll('[data-drop].over').forEach((row) => { if (row !== at) row.classList.remove('over'); });
      // Firefox drags no <button>, nor anything around one: the row is what is dragged, and its name a <div>
      T.on(root, 'dragstart', '[data-entry]', (hit, e) => {
        const { entry: key, dir } = hit.dataset;
        e.dataTransfer.setData(MOVES[dir === undefined ? 'file' : 'dir'], JSON.stringify(dir === undefined ? { fileId: key } : { dirId: key }));
        e.dataTransfer.effectAllowed = 'copyMove';
      });
      T.on(root, 'dragover', '.ws-box', (hit, e) => {
        if (S.edit?.seen) return;
        const at = e.target.closest('[data-drop]');
        over(at);
        if (moves(e) && at) { e.preventDefault(); at.classList.add('over'); } else if (has(e, 'Files')) { e.preventDefault(); hit.classList.add('dropping'); if (at?.dataset.drop) at.classList.add('over'); }
      });
      T.on(root, 'dragleave', '.ws-box', (hit, e) => { if (!hit.contains(e.relatedTarget)) { hit.classList.remove('dropping'); over(); } });
      root.addEventListener('dragend', () => over());
      T.on(root, 'drop', '.ws-box', (hit, e) => {
        const at = e.target.closest('[data-drop]'), move = moves(e);
        hit.classList.remove('dropping');
        over();
        if (S.edit?.seen) return;
        if (move && at) { e.preventDefault(); const { fileId, dirId } = JSON.parse(e.dataTransfer.getData(move[1])); moveInto(move[0], dirId ?? fileId, at.dataset.drop); } else if (has(e, 'Files')) { e.preventDefault(); upload([...e.dataTransfer.files], at?.dataset.drop || ''); }
      });
      T.on(root, 'keydown', '[data-naming]', (hit, e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); name(hit, e.key === 'Enter'); } });
      root.addEventListener('focusout', (e) => { if (e.target.matches('[data-naming]') && e.target.isConnected && document.hasFocus()) name(e.target, true); });
      T.on(root, 'keydown', '[data-entry] > [data-walk]', (hit, e) => {
        const all = [...root.querySelectorAll('[data-entry] > [data-walk]')], at = all.indexOf(hit), to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key], wide = hit.getAttribute('aria-expanded');
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit.click(); }
        if (to !== undefined) { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, to))].focus(); }
        if ((e.key === 'ArrowRight' && wide === 'false') || (e.key === 'ArrowLeft' && wide === 'true')) { e.preventDefault(); DO.folder(hit.parentNode.dataset.entry); }
      });
      T.on(root, 'dblclick', '[data-entry] > [data-walk]', (hit) => { const { entry: key, dir } = hit.parentNode.dataset; if (S.edit.kind === 'skills' && hit.parentNode.draggable) { S.edit.naming = { key, dir: dir !== undefined }; drawTree(); } });
    }
    const prose = (text) => html`<div class="markdown-prose h-full overflow-auto p-4 text-sm text-base-900 dark:text-base-100" data-prose>${T.raw(window.__tdpDraw.markdown(text))}</div>`;

    function skillEditor(e) {
      const d = e.draft;
      return html`<div class="flex h-full min-h-0 min-w-0 flex-col"><div class="flex shrink-0 items-center justify-between gap-2">${back()}<div class="flex shrink-0 items-center gap-1 pe-0.5">${e.id ? T.comments.button(`${e.kind}:${e.id}`, undefined, 'me-2') : ''}${T.language(e)}${accessButton()}</div></div>
<div class="shrink-0 pb-2 px-1">${T.localField(e, 'name', 'Skill Name', 'w-full bg-transparent text-sm outline-hidden')}<div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500">${T.localField(e, 'about', 'Skill Description', 'min-w-0 flex-1 bg-transparent text-sm outline-hidden')}${e.id ? idText(d) : field('id', d.id, 'Skill ID', 'w-40 min-w-0 bg-transparent text-end font-mono outline-hidden')}</div></div>
<div class="ws-box relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-base-100/50 bg-base-50/60 dark:border-base-0/[0.025] dark:bg-base-0/[0.03] md:flex-row" data-files></div>
<div class="flex shrink-0 justify-end gap-3 py-2">${e.seen ? T.versions.bar() : html`${note('Describe this change')}${saveButton(e.id ? 'Save' : 'Save & Create')}`}</div></div>`;
    }
    function showSkill() {
      const e = S.edit, open = opened() || byKey('SKILL.md'), all = T.versions, said = !e.id ? 'Current' : e.seen ? (all.find(find('skills', e.id), e.seen).note || e.seen) : `Current${all.of(find('skills', e.id)).length > 1 && all.find(find('skills', e.id), find('skills', e.id).live).note ? ' · ' + all.find(find('skills', e.id), find('skills', e.id).live).note : ''}`;
      e.file = keyOf(open);
      T.fill(box.querySelector('[data-files]'), html`${DROP}<div class="ws-files skill ws-tree flex min-h-0 flex-col border-e border-base-50 p-1.5 dark:border-base-850/30 max-md:max-h-48"><div class="mb-1 flex w-full shrink-0 items-center"><div class="min-w-0 flex-1">${e.id ? version(said, 'flex h-7 max-w-full items-center gap-2 rounded-lg bg-transparent px-2 text-xs text-base-500 transition hover:text-base-900 dark:hover:text-base-100') : ''}</div>${e.seen ? html`<span class="flex items-center px-0.5 text-base-400" role="img" aria-label="Read Only" data-tip="Read Only">${icon('lock', 'size-3')}</span>` : html`<button type="button" aria-label="Actions" data-do="skillMenu" class="flex h-7 w-6 shrink-0 items-center justify-center rounded-xl px-1 text-base-500 transition hover:text-base-900 dark:hover:text-base-100">${icon('more', 'size-4')}</button><button type="button" aria-label="New File" title="New File" data-do="newFile" class="px-1 py-1.5 rounded-xl bg-transparent transition text-xs flex items-center text-base-500 hover:text-base-900 dark:hover:text-base-100">${icon('plus', 'w-4 h-4')}</button>`}</div><div class="min-h-0 flex-1 overflow-auto" data-tree data-drop=""></div></div>
<div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-base-0 dark:bg-base-900">${e.compare ? html`<div class="min-h-0 flex-1" data-diff-host></div>` : html`<div class="flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-xs"><span class="min-w-0 flex-1 truncate text-base-500">${pathOf(e.draft.dirs, open.dir)}${open.name}</span>${e.seen ? '' : html`<button type="button" class="${SMALL}" data-do="revise">Compare revision</button>`}${/\.md$/i.test(open.name) ? html`<button type="button" class="${SMALL}" data-do="preview">${e.preview ? 'Edit' : 'Preview'}</button>` : ''}<button type="button" class="${SMALL}" data-do="copyFile" aria-label="Copy content">Copy</button><button type="button" class="${SMALL}" data-do="downloadFile">Download</button></div><div class="min-h-0 flex-1">${e.preview && /\.md$/i.test(open.name) ? prose(open.text) : CODE}</div>`}</div>`);
      drawTree();
      mountCode();
    }
    function toolEditor(e) {
      const d = e.draft;
      return html`<div class="flex h-full min-h-0 min-w-0 flex-col"><div class="flex shrink-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-3">${back()}${e.id ? version(e.seen || 'Production') : ''}</div><div class="flex shrink-0 items-center gap-1 pe-0.5">${e.id ? T.comments.button(`${e.kind}:${e.id}`, undefined, 'me-2') : ''}${T.language(e)}${accessButton()}</div></div>
<div class="flex shrink-0 items-center gap-2.5 pb-2 px-1">${picture('size-9 shrink-0 rounded-lg object-cover')}<div class="min-w-0 w-full flex-1">${T.localField(e, 'name', 'Tool Name', 'w-full bg-transparent text-sm outline-hidden')}<div class="flex min-w-0 items-center gap-2 text-xs text-base-500">${idText(d)}${T.localField(e, 'about', 'Tool Description', 'min-w-0 flex-1 bg-transparent text-sm outline-hidden')}</div></div></div>
<div class="min-h-0 flex-1 overflow-hidden rounded-lg">${e.compare ? html`<div class="h-full min-h-0" data-diff-host></div>` : e.lang ? html`<div class="flex h-full min-h-0" data-words></div>` : CODE}</div>
<div class="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-xs text-base-500"><div class="min-w-[min(14rem,100%)] flex-1">Warning: Tools can execute arbitrary code. Only install tools from sources you trust.</div><div class="ms-auto flex min-w-0 max-w-full shrink-0 items-center gap-3">${e.seen ? T.versions.bar() : html`${note('Describe this change')}${saveButton(e.id ? 'Save' : 'Save & Create', e.id && !dirty())}`}</div></div></div>`;
    }

    // ── A knowledge base: its files and what stands in them ──

    function knowledgePage(e) {
      const it = find('knowledge', e.id);
      if (!it) return html`<div class="flex min-h-7 items-center">${back()}</div><div class="p-5 text-xs text-base-500">Not available</div>`;
      if (it.provider) {
        const chip = (text) => html`<div class="px-2 py-1 rounded-lg bg-base-50 dark:bg-base-850">${text}</div>`, told = (label, text) => html`<div><div class="text-xs text-base-500 mb-1">${label}</div><div class="rounded-xl bg-base-50 dark:bg-base-850 px-3 py-2">${text}</div></div>`;
        return html`<div class="flex h-full min-h-0 w-full flex-col overflow-hidden" id="collection-container"><div class="flex min-h-7 shrink-0 items-center justify-between gap-2 pe-0.5">${back()}</div>
<div class="shrink-0 px-1 pb-2.5"><input class="w-full bg-transparent text-sm outline-hidden" aria-label="Knowledge Name" value="${it.name}" disabled><div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500"><input class="min-w-0 flex-1 bg-transparent outline-hidden" aria-label="Knowledge Description" value="${it.about}" disabled><button type="button" class="max-w-[40%] shrink-0 truncate font-mono" title="Click to copy ID" data-do="copyId">${it.id}</button></div></div>
<div class="mb-2 min-h-0 flex-1"><div class="h-full overflow-auto rounded-2xl border border-base-100/80 dark:border-base-0/[0.04]"><div class="p-5 flex flex-col gap-4"><div class="flex flex-wrap gap-2 text-xs">${['Connected', 'Read Only', it.provider, 'Service Account'].map(chip)}</div>
<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">${told('Mapped Source', it.source || 'Not configured')}${told('Auth Mode', 'Admin-managed service account')}</div>
<div class="text-xs text-base-500">This knowledge base retrieves from a connected source. Open WebUI can query it, but cannot upload, sync, edit, delete, reset, or reindex its source data.</div>
<div class="flex flex-col gap-2"><div class="text-xs">Test Query</div><div class="flex gap-2"><input data-test-query aria-label="Test Query" class="w-full text-xs rounded-xl bg-base-50 dark:bg-base-850 px-3 py-2 outline-hidden" placeholder="Ask this knowledge source a test question"><button type="button" class="${MAIN}" data-do="testSource">Test</button></div></div><div data-test-result></div></div></div></div></div>`;
      }
      return html`<div class="flex h-full min-h-0 w-full flex-col overflow-hidden" id="collection-container"><div class="flex min-h-7 shrink-0 items-center justify-between gap-2 pe-0.5">${back()}<div class="flex items-center gap-2">${T.comments.button('knowledge:' + e.id, undefined, 'me-1')}<button type="button" aria-label="More Options" data-do="baseMenu" class="flex size-6 items-center justify-center rounded-lg text-base-500 hover:bg-base-100 dark:hover:bg-base-800">${icon('more', 'size-4')}</button>${accessButton()}</div></div>
<div class="shrink-0 px-1 pb-2.5"><input data-knowledge="name" class="w-full bg-transparent text-sm outline-hidden" aria-label="Knowledge Name" placeholder="Knowledge Name" value="${it.name}"><div class="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-base-500"><input data-knowledge="about" class="min-w-0 flex-1 bg-transparent outline-hidden" aria-label="Knowledge Description" placeholder="Knowledge Description" value="${it.about}"><button type="button" class="max-w-[40%] shrink-0 truncate font-mono" title="Click to copy ID" data-do="copyId">${it.id}</button></div></div>
<div class="ws-box relative mb-2 flex min-h-0 flex-1 overflow-hidden ${BOX}" data-files></div></div>`;
    }
    function files() {
      const e = S.edit, open = opened(), markdown = open && /\.md$/i.test(open.name);
      const mode = (label, on, act) => html`<button type="button" data-do="${act}" class="shrink-0 px-1 py-0.5 ${on ? '' : 'text-base-400'}" aria-pressed="${String(on)}">${label}</button>`;
      T.fill(box.querySelector('[data-files]'), html`${DROP}<div class="ws-files ws-tree flex h-full min-h-0 flex-col border-e border-base-50 dark:border-base-850/30"><div class="flex shrink-0 items-center p-1.5">${icon('search', 'mx-1 size-3.5 shrink-0 text-base-400')}<input data-file-search class="h-7 min-w-0 flex-1 bg-transparent px-1 text-xs outline-none" aria-label="Search Files" placeholder="Search Files" value="${e.q || ''}"><button type="button" data-do="fileFilter" aria-label="Filter and sort" class="flex h-7 w-6 shrink-0 items-center justify-center px-1 text-base-500">${icon('adjust', 'size-3.5')}</button><button type="button" data-do="addMenu" class="px-1 py-1.5 rounded-xl bg-transparent transition text-xs flex items-center text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="Add Content">${icon('plus', 'w-4 h-4')}</button></div><div class="min-h-0 flex-1 overflow-auto p-1.5" data-tree></div></div>
${open ? html`<div class="ws-open flex min-h-0 min-w-0 flex-1 flex-col bg-base-0 dark:bg-base-900"><div class="flex h-8 shrink-0 items-center gap-1 px-2.5 text-xs"><button type="button" class="ws-back flex shrink-0 items-center gap-1 whitespace-nowrap pe-1 text-base-500" aria-label="Back to files" data-do="file:">${icon('left', 'size-3.5')}Back</button><span class="min-w-0 flex-1 truncate text-base-500">${open.name}</span>${mode('Preview', !e.indexed, 'indexed')}${mode('Indexed text', !!e.indexed, 'indexed:1')}${e.editing === null ? html`<button type="button" class="${QUIET}" data-do="editFile">Edit</button>` : html`<button type="button" class="${QUIET}" data-do="cancelFile">Cancel</button><button type="button" class="${MAIN}" data-do="saveFile">Save</button>`}<button type="button" aria-label="File actions" class="shrink-0 p-1 text-base-500" data-do="viewMenu">${icon('more', 'size-3.5')}</button></div><div class="min-h-0 flex-1">${markdown && !e.indexed && !e.source ? prose(open.text) : CODE}</div></div>` : html`<div class="ws-none flex min-w-0 flex-1 items-center justify-center bg-base-0 text-xs text-base-400 dark:bg-base-900">Select a file to preview</div>`}`);
      drawTree();
      mountCode();
      T.save();
    }
    // An edit that isn't saved is asked about before another file takes its place
    function unlessEditing(next) {
      const e = S.edit, open = e.editing !== null && opened();
      if (open && e.editing !== open.text) T.confirm('Discard unsaved changes?', '', () => { e.editing = null; next(); }); else { e.editing = null; next(); }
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
      knowledge: ({ draft: d, id, wide }) => html`<div class="w-[42rem] rounded-3xl ${PANEL}"><div class="flex justify-between items-center dark:text-base-100 px-4 pt-3 pb-2"><h3 class="text-sm font-medium">${id ? 'Settings' : 'Create a knowledge base'}</h3><button class="self-center shrink-0 ms-2" type="button" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div><div class="flex flex-col px-4 pb-3"><div class="w-full flex flex-col gap-2.5"><div><label for="knowledge-name" class="block text-xs text-base-500 mb-2">What are you working on?</label><input id="knowledge-name" data-bind="name" value="${d.name}" class="w-full mt-1 text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Name your knowledge base"></div><div><label for="knowledge-description" class="block text-xs text-base-500 mb-2">What are you trying to achieve?</label><textarea id="knowledge-description" data-bind="about" class="w-full mt-1 resize-none text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" rows="6" placeholder="Describe your knowledge base and objectives">${d.about}</textarea></div></div>${id ? '' : html`<div class="mt-2">${accessControl(d.access)}</div>`}<button type="button" class="flex items-center gap-1 text-xs text-base-500 dark:text-base-400 hover:text-base-700 dark:hover:text-base-200 transition mt-3 self-start" aria-expanded="${String(!!wide)}" data-do="advanced">${icon('right', wide ? 'size-3 transition-transform rotate-90' : 'size-3 transition-transform')}Advanced</button>${wide ? html`<div class="mt-3 space-y-3"><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${[['count', 'File count limit', 'Maximum total files.'], ['size', 'File size limit (MB)', 'Maximum size per file.']].map(([key, label, hint]) => html`<div><label for="knowledge-max-${key}" class="block text-xs text-base-500 mb-2">${label}</label><input id="knowledge-max-${key}" data-limit="${key}" type="number" min="1" step="1" class="w-full text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Use global setting" value="${d.limits?.[key] ?? ''}"><p class="mt-1 text-xs text-base-500">${hint}</p></div>`)}</div><p class="text-xs text-base-500">Global limits always apply.</p></div>` : ''}<div class="flex justify-end pt-3 gap-2"><button type="button" class="${QUIET}" data-do="closeDialog">Cancel</button><button type="button" class="${MAIN}" data-do="saveKnowledge">${id ? 'Save' : 'Create Knowledge'}</button></div></div></div>`,
      prompt: (d) => html`<div class="${PANEL} !w-[calc(100vw-2rem)] sm:!w-[calc(100vw-3rem)] lg:!w-[calc(100vw-4rem)] !max-w-[80rem] h-[min(54rem,calc(100dvh-4rem))] max-h-[calc(100dvh-4rem)] flex flex-col rounded-3xl"><div class="h-full min-h-0 w-full min-w-0 overflow-hidden px-5 pt-3 pb-1">${promptForm(d.draft, true, d.title)}</div></div>`,
      text: ({ draft: d }) => html`<div class="${PANEL} flex h-full w-full flex-col rounded-3xl"><div class="flex justify-end px-4 pt-3"><button type="button" class="${CLOSE}" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div><div class="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-2 px-5 py-4 dark:text-base-200">${field('name', d.name, 'Title', 'w-full text-3xl bg-transparent outline-hidden')}<textarea data-bind="text" aria-label="Content" class="w-full min-h-0 flex-1 bg-transparent outline-none resize-none text-base leading-relaxed placeholder:text-base-300 dark:placeholder:text-base-600" placeholder="Write something...">${d.text}</textarea></div><div class="flex justify-end p-4"><button type="button" class="${MAIN}" data-do="saveText">Save</button></div></div>`,
    };
    function controlChecked() {
      const d = S.dialog.draft;
      dialogNow.querySelector('[data-do="applyControl"]').disabled = !controlReady(d);
      T.fill(dialogNow.querySelector('[data-start]'), starts(d));
      T.save();
    }
    const starts = (d) => html`<option value="">None</option>${d.options.filter((o) => o.label.trim()).map((o) => html`<option value="${o.key}"${T.raw(o.key === d.start ? ' selected' : '')}>${o.label}</option>`)}`;
    DIALOGS.control = ({ at, draft: d }) => {
      const label = 'text-xs font-normal text-base-800 dark:text-base-200', title = at < 0 ? 'Add control' : 'Edit control', cross = 'flex shrink-0 items-center justify-center rounded text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300';
      return html`<div class="w-[30rem] rounded-3xl ${PANEL}"><div class="px-4 pb-4 pt-3 dark:text-base-200"><div class="mb-3 flex items-center justify-between gap-3"><div class="text-sm font-medium">${title}</div><button type="button" class="${ROUND_BUTTON}" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div><div class="space-y-2.5">
<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,8rem)] gap-4"><label class="block min-w-0 text-xs leading-4"><span class="${label}">Name</span><input data-bind="label" class="${FIELD}" aria-label="Control name" placeholder="e.g. Thinking" value="${d.label}"></label><label class="block min-w-0 text-xs leading-4"><span class="${label}">Default option</span><select data-start class="${FIELD} block">${starts(d)}</select></label></div>
<label class="block text-xs leading-4"><span class="${label}">Description</span><input data-bind="about" class="${FIELD}" placeholder="Optional" value="${d.about}"></label>
<div class="flex items-center justify-between"><span class="${label}">Display</span><div class="flex gap-1">${[['menu', 'Menu'], ['slider', 'Slider']].map(([key, name]) => html`<button type="button" data-do="display:${key}" aria-pressed="${String(d.display === key)}" class="rounded-lg px-2 py-1 text-xs transition ${d.display === key ? 'bg-base-100 text-base-900 dark:bg-base-800 dark:text-base-0' : 'text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-200'}">${name}</button>`)}</div></div>
<div><span class="${label}">Options</span><div class="max-h-[50vh] overflow-y-auto" data-sort="options">${d.options.map((o, i) => html`<div class="sort-row border-b border-base-100/60 py-1.5 last:border-0 dark:border-base-850/60"><div class="flex items-center gap-1">${HANDLE(o.label || 'option', ROUND_BUTTON)}<input data-option="${i}:label" class="${FIELD}" aria-label="Option name" placeholder="Option name" value="${o.label}"><button type="button" class="${cross}" aria-label="Remove ${o.label || 'option'}" data-do="dropOption:${i}">${icon('xmark', 'size-3')}</button></div>
<div class="ps-8">${o.params.map(([key, value], j) => html`<div class="mb-1 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-3 py-1"><label class="min-w-0"><span class="block ${label}">Parameter</span><input data-option="${i}:${j}:0" class="${FIELD}" aria-label="Custom Parameter Name" placeholder="e.g. temperature" value="${key}"></label><label class="min-w-0"><span class="block ${label}">Value</span><input data-option="${i}:${j}:1" class="${FIELD}" aria-label="Custom Parameter Value" placeholder="e.g. 0.7" value="${value}"></label><button type="button" class="mt-4 h-5 w-3 ${cross}" aria-label="Remove ${key || 'parameter'}" data-do="dropParam:${i}:${j}">${icon('xmark', 'size-3')}</button></div>`)}<button type="button" data-do="addParam:${i}" class="flex w-fit items-center gap-1.5 whitespace-nowrap py-1 text-xs text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300">${icon('plus', 'size-3')}<span>Add parameter</span></button></div></div>`)}</div>
<button type="button" data-do="addOption" class="mt-1 flex items-center gap-1.5 py-1 text-xs text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300">${icon('plus', 'size-3')}<span>Add option</span></button></div>
${d.display === 'slider' && d.options.length < 2 ? html`<p class="text-xs text-base-500 dark:text-base-400">Add at least two options for a slider.</p>` : ''}
<div class="flex justify-end gap-1.5 pt-1 text-xs"><button type="button" class="${QUIET}" data-do="closeDialog">Cancel</button><button type="button" class="${MAIN}" data-do="applyControl"${T.raw(controlReady(d) ? '' : ' disabled')}>Apply</button></div></div></div></div>`;
    };
    // workspace/Skills/SkillImport.svelte
    const isTaken = (it) => !it.saved && !['replace', 'skip'].includes(it.action) && S.items.skills.some((old) => old.id === it.id || old.name === it.name);
    DIALOGS.skills = ({ list }) => {
      const many = list.filter((it) => it.action !== 'skip' && !it.saved).length;
      return html`<div class="flex max-h-[calc(100dvh-3rem)] w-[42rem] flex-col rounded-2xl text-base-900 dark:text-base-100 ${PANEL}"><div class="flex shrink-0 items-center justify-between gap-3 px-4 pt-3 pb-2"><h2 class="text-sm font-medium">Import skills</h2><button type="button" class="${CLOSE}" aria-label="Close" data-do="closeDialog">${icon('xmark', 'size-4')}</button></div><p class="shrink-0 px-4 pb-3 text-xs leading-5 text-base-500 dark:text-base-400">New skills and copies are private. Replace saves a new version and preserves existing sharing.</p>
<div class="min-h-0 overflow-y-auto overscroll-contain px-4">${list.length ? html`<div class="divide-y divide-base-100 dark:divide-base-850">${list.map((it, i) => {
        const off = T.raw(it.saved ? ' disabled' : '');
        return html`<div class="py-3 first:pt-0"><div class="flex items-start gap-3"><div class="min-w-0 flex-1 space-y-1"><input data-skill="${i}:name" aria-label="Skill name" value="${it.name}"${off} class="w-full min-w-0 rounded-md bg-transparent px-1.5 py-1 text-sm font-medium outline-hidden transition hover:bg-base-50 focus:bg-base-50 focus:ring-1 focus:ring-base-300 disabled:opacity-60 dark:hover:bg-base-850 dark:focus:bg-base-850 dark:focus:ring-base-600"><label class="flex min-w-0 items-center gap-2 px-1.5 text-xs text-base-500 dark:text-base-400"><span class="shrink-0">ID</span><input data-skill="${i}:id" aria-label="Skill ID" value="${it.id}"${T.raw(it.saved || it.action === 'replace' ? ' disabled' : '')} class="min-w-0 flex-1 rounded bg-transparent py-0.5 font-mono outline-hidden focus:ring-1 focus:ring-base-300 disabled:opacity-60 dark:focus:ring-base-600"></label></div>
<select data-skill="${i}:action" aria-label="Import action"${off} class="h-7 w-28 shrink-0 rounded-lg border border-base-100 bg-base-50 px-2 text-xs outline-hidden focus:ring-1 focus:ring-base-300 disabled:opacity-60 dark:border-base-800 dark:bg-base-850 dark:focus:ring-base-600">${[['create', 'Create'], ['copy', 'Create copy'], ...(S.items.skills.some((old) => old.id === it.id) ? [['replace', 'Replace']] : []), ['skip', 'Skip']].map(([value, label]) => html`<option value="${value}"${T.raw(value === it.action ? ' selected' : '')}>${label}</option>`)}</select></div>
<p data-taken="${i}"${T.raw(isTaken(it) ? '' : ' hidden')} class="mt-1.5 px-1.5 text-xs leading-5 text-amber-700 dark:text-amber-400">ID or name already exists. Choose a unique ID and name for a copy.</p><details class="group mt-1.5 px-1.5 text-xs text-base-500 dark:text-base-400"><summary class="flex w-fit cursor-pointer list-none items-center gap-1 rounded py-0.5 hover:text-base-900 dark:hover:text-base-200 [&::-webkit-details-marker]:hidden">${it.files.length + 1} ${it.files.length ? 'files' : 'file'} ${icon('down', 'size-3 transition-transform group-open:rotate-180')}</summary><div class="mt-1 max-h-32 space-y-1 overflow-y-auto rounded-lg bg-base-50 p-2 dark:bg-base-850">${[{ path: 'SKILL.md', text: it.text }, ...it.files].map((f) => html`<div class="flex items-start justify-between gap-3"><span class="min-w-0 break-all font-mono">${f.path}</span><span class="shrink-0 tabular-nums">${size(f.text)}</span></div>`)}</div></details>${it.saved || it.failed ? html`<p class="mt-1.5 px-1.5 text-xs leading-5 ${it.saved ? '' : 'text-red-500'}" role="status">${it.saved ? 'Saved' : 'Error'}</p>` : ''}</div>`;
      })}</div>` : html`<p class="py-10 text-center text-xs text-base-500 dark:text-base-400" role="status">No skills found</p>`}</div>
<div class="flex shrink-0 items-center justify-between gap-3 px-4 py-3"><span class="text-xs text-base-500 dark:text-base-400" aria-live="polite">${many} selected</span><button type="button" class="${MAIN}" data-do="importSkills"${T.raw(many ? '' : ' disabled')}>Import selected</button></div></div>`;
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

    // What the connected sources in here answer to a test
    const ANSWERS = {
      'Company wiki': [['Who may change the theme for everyone? The Design team, after a second person has looked at it.', 'theme-changes.md'], ['Our Open WebUI is for everybody who works here. For an account, ask Support.', 'accounts.md']],
      'Solved requests': [['The theme was gone on one laptop. They had picked their own Colors in Settings. Solved by taking those off.', 'request-212'], ['The animation was slow with many windows open. Solved by turning it off in a personal theme.', 'request-187']],
    };
    const DO = {
      testSource() {
        const it = find('knowledge', S.edit.id), asked = box.querySelector('[data-test-query]').value.trim();
        if (asked) T.fill(box.querySelector('[data-test-result]'), html`<div class="rounded-xl bg-base-50 dark:bg-base-850 p-3 text-xs"><div class="mb-2">Preview</div>${(ANSWERS[it.name] || []).map(([text, source]) => html`<div class="border-t border-base-100 dark:border-base-800 py-2"><div class="line-clamp-4">${text}</div><div class="text-base-500 mt-1">${source}</div></div>`)}</div>`);
      },
      tab: (kind) => leave(() => { S.kind = kind; }),
      open: (id) => openEditor(S.kind, id),
      back: () => leave(),
      noFiles,
      chat: () => T.chat('new'),
      menu: (id, hit) => T.menu(hit, rowMenu(S.kind, find(S.kind, id))),
      hide: (id) => hide(find('models', id)),
      remove: (id) => removeItem(S.kind, find(S.kind, id)),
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
      version(_, hit) {
        const e = S.edit, it = find(e.kind, e.id), look = (id) => { T.versions.look(e, it, id); show(); };
        T.versions.menu(hit, it, { status: { prompts: 'Live', skills: 'Current' }[e.kind], seen: e.seen, pick: look, drop: (id) => { if (e.seen === id) look(null); } });
      },
      compare() { S.edit.compare = !S.edit.compare; show(); },
      setLive() {
        const e = S.edit, go = () => { T.versions.promote(find(e.kind, e.id), e.seen); pins(); openEditor(e.kind, e.id); };
        if (dirty()) T.confirm('Discard unsaved changes?', 'Setting this version as Production will discard your unsaved changes.', go); else go();
      },
      // Its text as the next draft
      editVersion() {
        const e = S.edit;
        Object.assign(e, { from: e.seen, seen: null, mine: undefined });
        show();
      },
      revise() {
        const e = S.edit, d = e.draft, file = e.kind === 'skills' && opened();
        T.compareRevision({ text: e.kind === 'models' ? d.system : file && !file.fixed ? file.text : d.text, apply(text) {
          if (e.kind === 'models') d.system = text; else if (file && !file.fixed) file.text = text; else d.text = text;
          show();
          touched();
        } });
      },
      save() {
        const e = S.edit, d = e.draft, one = KINDS[e.kind].one;
        if (e.kind === 'models') {
          if (!d.id.trim()) return bad('Model ID is required.');
          if (/\s/.test(d.id.trim())) return bad('Model ID cannot contain whitespace.');
          if (!d.name.trim()) return bad('Model Name is required.');
          if (!d.base) return bad('Base Model is required.');
          if (keep('models', d, e.id, e.id ? 'Model updated successfully' : 'Model created successfully!')) { S.edit = null; show(); }
          return;
        }
        if (e.kind === 'prompts' ? !promptReady(d) : !(d.name.trim() && d.id && hasText(d)) && !bad('Please fill in all fields.')) return;
        if (e.kind === 'tools' && d.text !== undefined) d.version = header(d.text).version || '';
        if (e.kind === 'tools' && !e.id && !e.trusted) return trust('Tool', () => { e.trusted = true; DO.save(); });
        if (!keep(e.kind, d, e.id, `${one} ${e.id ? 'updated' : 'created'} successfully`)) return;
        if (!e.id) return openEditor(e.kind, d.id);
        // What was open stays open, with one's place in the text and what Ctrl+Z knows
        if (e.aside) { openEditor(e.kind, e.id); T.versions.look(S.edit, find(e.kind, e.id), e.saved); return show(); }
        Object.assign(e, { was: JSON.stringify(d), note: '', from: null });
        box.querySelector('[data-note]').value = '';
        const live = T.versions.find(find(e.kind, e.id), find(e.kind, e.id).live), said = box.querySelector('[data-do^="version:"] span');
        if (said && e.kind !== 'tools') said.textContent = e.kind === 'prompts' ? 'Live' : 'Current' + (live.note ? ' · ' + live.note : '');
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
      wideSystem() { const e = S.edit; e.open.system = !e.open.system; paint('system'); if (e.open.system) box.querySelector('[data-bind="system"]').focus({ preventScroll: true }); T.save(); },
      facePicture: () => takePicture(96, (url) => { S.edit.draft.picture = url; paint('face'); touched(); }),
      resetPicture() { delete S.edit.draft.picture; paint('face'); touched(); },
      bannerPicture: () => takePicture(900, (url) => { S.edit.draft.banner = url; show(); touched(); }),
      resetBanner() { delete S.edit.draft.banner; show(); touched(); },
      suggestIn: () => openJson((list) => {
        const d = S.edit.draft;
        try { d.prompts = [...d.prompts.filter((p) => p.text.trim()), ...backAgain(list)]; } catch { return bad('Invalid JSON file'); }
        paint('prompts');
        touched();
      }),
      suggestOut: () => saveFile(`prompt-suggestions-export-${Date.now()}.json`, S.edit.draft.prompts.map(forth)),
      control(i) {
        const c = i !== undefined && S.edit.draft.controls[i];
        openDialog({ type: 'control', at: c ? +i : -1, draft: c ? copy({ ...c, options: c.options.map((o) => ({ ...o, params: o.params.length ? o.params : [['', '']] })) }) : { label: '', about: '', display: 'menu', start: '', options: [freshOption()] } });
      },
      dropControl(i) { S.edit.draft.controls.splice(+i, 1); if (!S.edit.draft.controls.length) delete S.edit.draft.controls; paint('controls'); touched(); },
      display(how) { S.dialog.draft.display = how; repaintDialog(); },
      addOption() { S.dialog.draft.options.push(freshOption()); repaintDialog(); [...dialogNow.querySelectorAll('[data-option$=":label"]')].at(-1).focus(); },
      dropOption(i) { const d = S.dialog.draft, [gone] = d.options.splice(+i, 1); if (d.start === gone.key) d.start = ''; repaintDialog(); },
      addParam(i) { S.dialog.draft.options[i].params.push(['', '']); repaintDialog(); },
      dropParam(at) { const [i, j] = at.split(':'); S.dialog.draft.options[i].params.splice(+j, 1); repaintDialog(); },
      applyControl() {
        const { at, draft } = S.dialog, d = S.edit.draft, made = { ...copy(draft), label: draft.label.trim(), about: draft.about.trim(), options: draft.options.map((o) => ({ ...o, label: o.label.trim(), params: o.params.filter(([key]) => key.trim()) })) };
        if (!controlReady(draft)) return;
        d.controls ||= [];
        if (at < 0) d.controls.push(made); else d.controls[at] = made;
        T.closeModal();
        paint('controls');
        touched();
      },
      localCopy(key) { T.localize(S.edit, key, S.edit.draft[key] || ''); show(); touched(); },
      localDrop(key) { T.localize(S.edit, key, ''); show(); touched(); },
      copyJson: () => toClipboard(json(S.edit)),
      feature(path, hit) {
        const [key, name] = path.split(':'), d = S.edit.draft;
        d[key] = T.flip(hit) ? [...d[key], name] : d[key].filter((other) => other !== name);
        const at = hit.closest('details').querySelector('[data-summary]');
        if (key !== 'start') T.fill(at, namesOf((key === 'builtin' ? BUILTIN : FEATURES).filter((other) => d[key].includes(other))));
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

      file(key) {
        const e = S.edit;
        if (e.kind === 'skills') { e.file = key; return showSkill(); }
        if (key !== e.file) unlessEditing(() => { e.file = key; files(); });
      },
      folder(id) { const e = S.edit, wide = e.wide || []; e.wide = wide.includes(id) ? wide.filter((other) => other !== id) : [...wide, id]; drawTree('folder:' + id); },
      fileMenu(key, hit) {
        const e = S.edit, f = byKey(key), knowledge = e.kind === 'knowledge';
        const remove = () => { const h = holder(); h.files = h.files.filter((other) => other !== f); filed(knowledge && 'File removed successfully.'); };
        T.menu(hit, [{ label: 'Download', icon: 'download', run: () => saveFile(f.name, f.text, 'text/plain') }, ...(knowledge ? ['-'] : [{ label: 'Copy Path', icon: 'copy', run: () => toClipboard(pathOf(holder().dirs, f.dir) + f.name, 'Path copied') }]),
          { label: 'Rename', icon: 'edit', run: () => { e.naming = { key }; drawTree(); } },
          { label: knowledge ? 'Remove from knowledge' : 'Delete', icon: 'trash', run: () => T.confirm(knowledge ? 'Remove file from knowledge?' : 'Delete this file or folder?', '', remove) }]);
      },
      folderMenu(id, hit) {
        const e = S.edit, wide = e.wide?.includes(id), knowledge = e.kind === 'knowledge';
        let all = true;
        const remove = () => {
          removeDir(id, all);
          filed(knowledge && 'Directory deleted.');
        };
        const more = [{ label: wide ? 'Collapse' : 'Expand', icon: wide ? 'down' : 'right', run: () => DO.folder(id) }], rename = { label: 'Rename', icon: 'edit', run: () => { e.naming = { key: id, dir: true }; drawTree(); } };
        if (!knowledge) return T.menu(hit, [{ label: 'New Folder', icon: 'folder-new', run: () => startNew('folder', id) }, { label: 'New File', icon: 'file', run: () => startNew('file', id) }, '-', ...more, rename, { label: 'Delete', icon: 'trash', run: () => T.confirm('Delete this file or folder?', '', remove) }]);
        T.menu(hit, [...more, '-', { label: 'New folder', icon: 'folder-new', run: () => startNew('folder', id) }, { label: 'Upload files', icon: 'up-circle', run: () => openFiles((list) => upload(list, id)) }, { label: 'Upload directory', icon: 'folder-open', run: () => openFiles((list) => upload(list, id), { folder: true }) },
          { label: 'Add text content', icon: 'text', run: () => openDialog({ type: 'text', dir: id, draft: { name: '', text: '' } }) }, { label: 'Add webpage', icon: 'globe', run: () => DO.webpage() }, '-', rename,
          { label: 'Delete folder', icon: 'trash', run() {
            T.confirm('Delete directory?', 'Are you sure you want to delete this directory?', remove);
            const choice = T.el(html`<label class="owui" style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.75rem; font-size: 0.75rem"><input type="checkbox" checked>Delete all contents inside this directory</label>`);
            choice.addEventListener('change', () => { all = choice.firstChild.checked; });
            document.querySelector('.confirm-panel .cf-text').append(choice);
          } }]);
      },
      newFile: () => startNew('file'),
      skillMenu: (_, hit) => T.menu(hit, [
        { label: 'New File', icon: 'plus', run: () => startNew('file') }, { label: 'New Folder', icon: 'folder-shut', run: () => startNew('folder') },
        { label: 'Upload', icon: 'up-tray', run: () => openFiles((list) => upload(list)) }, { label: 'Upload Folder', icon: 'folder-shut', run: () => openFiles((list) => upload(list), { folder: true }) },
        ...(S.edit.id ? ['-', ...['Export .skill', 'Export JSON', 'Export ZIP'].map((label) => ({ label, icon: 'download', run: () => exportItem('skills', S.edit.draft, label) }))] : []),
      ]),
      preview() { S.edit.preview = !S.edit.preview; showSkill(); },
      copyFile: () => toClipboard(opened().text),
      downloadFile: () => saveFile(opened().name, opened().text, 'text/plain'),
      viewMenu(_, hit) {
        const e = S.edit, open = opened(), markdown = /\.md$/i.test(open.name);
        T.menu(hit, [{ label: 'Download', run: () => saveFile(open.name, open.text, 'text/plain') }, ...(e.indexed ? [] : [{ label: 'Reload preview', run: files }, ...(markdown ? [{ label: e.source ? 'Rendered preview' : 'View source', run() { e.source = !e.source; files(); } }] : [])])]);
      },
      fileFilter(_, hit) {
        const e = S.edit, set = (now) => () => { Object.assign(e, now); drawTree(); return true; };
        T.menu(hit, () => [{ label: 'Search file content', on: !!e.deep, run: set({ deep: !e.deep }) }, '-',
          ...[['', 'All'], ['created', 'Created by you'], ['shared', 'Shared with you']].map(([value, label]) => ({ label, on: (e.mineOnly || '') === value, run: set({ mineOnly: value }) })), '-',
          ...[['name', 'Name'], ['created', 'Created'], ['updated', 'Updated']].map(([value, label]) => ({ label, on: (e.sort || 'updated') === value, run: set({ sort: value }) })),
          { label: e.up ? 'Ascending' : 'Descending', run: set({ up: !e.up }) }]);
      },
      baseMenu: (_, hit) => T.menu(hit, [{ label: 'Settings', icon: 'valves', run() { const it = find('knowledge', S.edit.id); openDialog({ type: 'knowledge', id: it.id, draft: { name: it.name, about: it.about, limits: { ...it.limits } } }); } }]),
      indexed(on) { S.edit.indexed = !!on; files(); },
      editFile() { S.edit.editing = opened().text; S.edit.indexed = true; files(); codeField.focus(); },
      cancelFile() { S.edit.editing = null; files(); },
      saveFile() {
        Object.assign(opened(), { text: S.edit.editing, at: Date.now() });
        S.edit.editing = null;
        filed('File content updated successfully.');
      },
      webpage() {
        const el = T.modal(html`<form class="w-[30rem] rounded-3xl ${PANEL}"><div class="flex justify-between items-center dark:text-base-100 px-4 pt-3 pb-1"><h1 class="text-sm font-medium self-center">Attach Webpage</h1><button type="button" class="${CLOSE}" aria-label="Close modal" data-shut>${icon('xmark', 'size-4')}</button></div><div class="px-5 pb-4"><label class="mb-0.5 block text-xs text-base-500" for="webpage-url">Webpage URLs</label><textarea id="webpage-url" class="w-full flex-1 text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700 dark:text-base-100" rows="3" placeholder="https://example.com" autocomplete="off" required></textarea><div class="flex justify-end gap-2 pt-3"><button type="submit" class="${MAIN}">Add</button></div></div></form>`);
        T.on(el, 'click', '[data-shut]', T.closeModal);
        el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); T.closeModal(); bad('This preview can’t get anything from another website.'); });
      },
      addMenu: (_, hit) => T.menu(hit, [
        { label: 'New directory', icon: 'folder-new', run: () => startNew('folder') }, '-',
        { label: 'Upload files', icon: 'up-circle', run: () => openFiles((list) => upload(list)) },
        { label: 'Upload directory', icon: 'folder-open', run: () => openFiles((list) => upload(list), { folder: true }) },
        { label: 'Sync directory', icon: 'sync', run: () => openFiles((list) => T.confirm('Confirm your action', `${list.length} files selected. Only new and modified files will be uploaded. Deleted files will be removed. The folder structure will be mirrored. Continue?`, () => {
          // What was picked is the folder itself, so its name isn't a folder in here
          const it = holder(), kept = list.map((file) => Object.defineProperty(file, 'webkitRelativePath', { value: (file.webkitRelativePath || file.name).replace(/^[^/]+\//, '') }));
          Object.assign(it, { files: it.files.filter((f) => kept.some((file) => file.webkitRelativePath === pathOf(it.dirs, f.dir) + f.name)) });
          it.dirs = (it.dirs || []).filter((d) => it.files.some((f) => inside(f.dir, d.id)));
          upload(kept);
        }), { folder: true }) },
        { label: 'Add webpage', icon: 'globe', run: () => DO.webpage() },
        { label: 'Add text content', icon: 'text', run: () => openDialog({ type: 'text', draft: { name: '', text: '' } }) }, '-',
        { label: 'Reset', icon: 'undo', run: () => T.confirm('Reset knowledge base?', 'This will remove all files and directories from this knowledge base. This action cannot be undone.', () => {
          Object.assign(holder(), { files: [], dirs: [] });
          filed('Knowledge base has been reset');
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
        const d = S.dialog.draft, limits = d.limits || {};
        if (!d.name.trim() || !d.about.trim()) return bad('Please fill in all fields.');
        if (S.dialog.id) {
          Object.assign(find('knowledge', S.dialog.id), { name: d.name.trim(), about: d.about.trim(), limits: { count: +limits.count || undefined, size: +limits.size || undefined }, at: Date.now() });
          T.closeModal();
          show();
          return T.toast('Knowledge updated successfully');
        }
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
        const d = S.dialog.draft, { dir = '' } = S.dialog;
        if (!d.name.trim() || !d.text.trim()) return bad('Please fill in all fields.');
        putFile(d.name.trim().replaceAll('/', '-') + '.txt', d.text, dir);
        T.closeModal();
        filed('File added successfully.');
      },
      advanced() { const d = S.dialog; d.wide = !d.wide; repaintDialog(); },
      importSkills() {
        let done = 0;
        S.dialog.list.forEach((it) => {
          if (it.action === 'skip' || it.saved) return;
          const old = S.items.skills.find((one) => one.id === it.id || (it.action !== 'replace' && one.name === it.name));
          if (!it.name.trim() || !it.id.trim() || (old && it.action !== 'replace')) { it.failed = true; return; }
          const box = { files: [], dirs: [] }, was = S.edit;
          S.edit = { kind: 'skills', draft: box };
          it.files.forEach((f) => putFile(f.path, f.text));
          S.edit = was;
          const now = { name: it.name.trim(), about: it.about, text: it.text, ...(it.files.length && copy(box)) };
          if (old) T.versions.add(old, now, ''); else S.items.skills.push({ ...blank('skills'), ...now, id: it.id.trim(), at: Date.now() });
          Object.assign(it, { saved: true, failed: false });
          done++;
        });
        table();
        if (done) T.toast('Skill imported successfully');
        if (S.dialog.list.every((it) => it.saved || it.action === 'skip')) T.closeModal(); else repaintDialog();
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
        if (key === 'system') { S.edit.open.system = true; T.fill(box.querySelector('[data-variables]'), variables(hit.value)); }
        if (key === 'label' && S.dialog?.type === 'control') controlChecked();
        if (key === 'voice') box.querySelector('[data-voice]').textContent = hit.value || 'Default';
        touched();
      });
      T.on(el, 'change', '[data-mode]', (hit) => DO.mode('', hit));
      T.on(el, 'input', '[data-option]', (hit) => {
        const [i, at, side] = hit.dataset.option.split(':'), o = S.dialog.draft.options[i];
        if (at === 'label') o.label = hit.value; else o.params[at][side] = hit.value;
        controlChecked();
      });
      T.on(el, 'change', '[data-start]', (hit) => { S.dialog.draft.start = hit.value; T.save(); });
      T.on(el, 'input', '[data-local]', (hit) => { T.localize(S.edit, hit.dataset.local, hit.value); if (hit.matches('[data-grow]')) grow(hit.parentNode); touched(); });
      T.on(el, 'change', '[data-language]', (hit) => { S.edit.lang = hit.value; show(); box.querySelector('[data-language]').focus({ preventScroll: true }); });
      T.on(el, 'input', '[data-limit]', (hit) => { (S.dialog.draft.limits ||= {})[hit.dataset.limit] = hit.value; T.save(); });
      T.on(el, 'input', '[data-skill]', (hit) => {
        const [i, key] = hit.dataset.skill.split(':'), it = S.dialog.list[i];
        it[key] = hit.value;
        if (key === 'action') repaintDialog(); else el.querySelector(`[data-taken="${i}"]`).hidden = !isTaken(it);
        T.save();
      });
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
      T.on(root, 'input', '[data-file-search]', (hit) => { S.edit.q = hit.value; drawTree(); });
      T.on(root, 'change', '[data-live]', (hit) => { S.edit.aside = !hit.checked; T.save(); });
      listenToFiles();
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
    const EDITORS = { models: modelEditor, prompts: (e) => html`<div class="h-full min-h-0 w-full min-w-0 overflow-hidden">${promptForm(e.draft, false, '', e)}</div>`, skills: skillEditor, tools: toolEditor, knowledge: knowledgePage };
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
      if (e.kind === 'knowledge') { if (S.items.knowledge.some((it) => it.id === e.id)) files(); } else if (e.kind === 'skills') showSkill(); else mountCode();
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
