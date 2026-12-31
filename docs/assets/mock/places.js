// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The places around the chat: the sidebar with its sections, menus and dialogs,
 * a folder's page, channels, the user menu, the sign-in page, and Users and
 * Analytics in Settings. preview.js draws the sidebar's frame and the chats in it.
 */
window.TDPMock.add({
  name: 'places',
  icons: {
    'p-hash': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M10 3L6 21" stroke="currentColor" stroke-linecap="round"/><path d="M20.5 16H2.5" stroke="currentColor" stroke-linecap="round"/><path d="M22 7H4" stroke="currentColor" stroke-linecap="round"/><path d="M18 3L14 21" stroke="currentColor" stroke-linecap="round"/></svg>',
    'p-members': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path d="M1 20V19C1 15.134 4.13401 12 8 12V12C11.866 12 15 15.134 15 19V20" stroke-linecap="round"></path><path d="M13 14V14C13 11.2386 15.2386 9 18 9V9C20.7614 9 23 11.2386 23 14V14.5" stroke-linecap="round"></path><path d="M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z" stroke-linecap="round" stroke-linejoin="round"></path><path d="M18 9C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9Z" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    'p-lock': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-folder': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/></svg>',
    'p-move': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M8 12H16M16 12L12.5 8.5M16 12L12.5 15.5M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-panel': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21L5 21C3.89543 21 3 20.1046 3 19L3 5C3 3.89543 3.89543 3 5 3L19 3C20.1046 3 21 3.89543 21 5L21 19C21 20.1046 20.1046 21 19 21Z"></path><path d="M9.5 21V3"></path><path d="M5.5 10L7.25 12L5.5 14"></path></svg>',
    'p-key': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z"/></svg>',
    'p-hide': '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"/></svg>',
    'p-pin': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M9.5 14.5L3 21" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.4974 13.1944L21.0065 8.5211L15.1568 2.67141L10.4834 8.18034L6.69713 7.78823L5.00007 9.48528Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-unpin': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M9.5 14.5L3 21" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.67602 7.8896L6.69713 7.78823L5.00007 9.48528L14.1925 18.6777L15.8895 16.9806L15.7879 16M11.4847 7L15.1568 2.67141L21.0065 8.5211L16.6991 12.175" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 3L21 21" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-smile': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z"/></svg>',
    'p-close': '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" stroke-width="2"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/></svg>',
    'p-all': '<svg aria-hidden="true" stroke-width="1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 8C20.6569 8 22 6.65685 22 5C22 3.34315 20.6569 2 19 2C17.3431 2 16 3.34315 16 5C16 6.65685 17.3431 8 19 8Z" stroke-linecap="round" stroke-linejoin="round"></path><path d="M21 12V15C21 18.3137 18.3137 21 15 21H9C5.68629 21 3 18.3137 3 15V9C3 5.68629 5.68629 3 9 3H12" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    'p-mentions': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m3 3 18 18M9 19a3 3 0 0 0 6 0M6 6.5A6 6 0 0 0 6 8c0 7-3 7-3 9h14M10 2.35A6 6 0 0 1 18 8c0 1.6.16 2.84.41 3.83"/></svg>',
    'p-clip': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M21.4383 11.6622L12.2483 20.8522C11.1225 21.9781 9.59552 22.6106 8.00334 22.6106C6.41115 22.6106 4.88418 21.9781 3.75834 20.8522C2.63249 19.7264 2 18.1994 2 16.6072C2 15.015 2.63249 13.4881 3.75834 12.3622L12.9483 3.17222C13.6989 2.42166 14.7169 2 15.7783 2C16.8398 2 17.8578 2.42166 18.6083 3.17222C19.3589 3.92279 19.7806 4.94077 19.7806 6.00222C19.7806 7.06368 19.3589 8.08166 18.6083 8.83222L9.40834 18.0222C9.03306 18.3975 8.52406 18.6083 7.99334 18.6083C7.46261 18.6083 6.95362 18.3975 6.57834 18.0222C6.20306 17.6469 5.99222 17.138 5.99222 16.6072C5.99222 16.0765 6.20306 15.5675 6.57834 15.1922L15.0683 6.71222" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    'p-reply': '<svg aria-hidden="true" stroke-width="1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10.25 4.75L6.75 8.25L10.25 11.75" stroke-linecap="round" stroke-linejoin="round"></path><path d="M6.75 8.25L12.75 8.25C14.9591 8.25 16.75 10.0409 16.75 12.25V19.25" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    'p-thread': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"/></svg>',
    'p-bin': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>',
    'p-pencil': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>',
    'p-edit': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-trash': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M20 9L18.005 20.3463C17.8369 21.3026 17.0062 22 16.0353 22H7.96474C6.99379 22 6.1631 21.3026 5.99496 20.3463L4 9" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 6L15.375 6M3 6L8.625 6M8.625 6V4C8.625 2.89543 9.52043 2 10.625 2H13.375C14.4796 2 15.375 2.89543 15.375 4V6M8.625 6L15.375 6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-chevron': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M9 6L15 12L9 18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-plus': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none"><path d="M6 12H12M18 12H12M12 12V6M12 12V18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'p-mic': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><rect x="9" y="2" width="6" height="12" rx="3"/><path stroke-linecap="round" stroke-linejoin="round" d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m0 0H9m3 0h3"/></svg>',
    'p-dots': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"/></svg>',
    'p-round': '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z"/></svg>',
    'p-eye': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path fill-rule="evenodd" d="M1.38 8.28a.87.87 0 0 1 0-.566 7.003 7.003 0 0 1 13.238.006.87.87 0 0 1 0 .566A7.003 7.003 0 0 1 1.379 8.28ZM11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" clip-rule="evenodd"/></svg>',
    'p-eye-off': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l10.5 10.5a.75.75 0 1 0 1.06-1.06l-1.322-1.323a7.012 7.012 0 0 0 2.16-3.11.87.87 0 0 0 0-.567A7.003 7.003 0 0 0 4.82 3.76l-1.54-1.54Zm3.196 3.195 1.135 1.136A1.502 1.502 0 0 1 9.45 8.389l1.136 1.135a3 3 0 0 0-4.109-4.109Z" clip-rule="evenodd"/><path d="m7.812 10.994 1.816 1.816A7.003 7.003 0 0 1 1.38 8.28a.87.87 0 0 1 0-.566 6.985 6.985 0 0 1 1.113-2.039l2.513 2.513a3 3 0 0 0 2.806 2.806Z"/></svg>',
    'p-send': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z" clip-rule="evenodd"/></svg>',
    'p-knobs': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"/></svg>',
    'p-globe': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"/></svg>',
  },
  css: `
/* The sign-in page. What a theme draws behind it shows through, as the designer has it */
.signed-out .app, .signed-out .tdp-toasts:empty { display: none; }
.auth-dots { -webkit-text-security: disc; }
.auth-clear :is(#auth-container, #auth-page > div) { background-color: transparent !important; background-image: none !important; }
@layer components {
  .sec-chev { transform: rotate(0deg); }
  .side-section.open > .side-head .sec-chev, [aria-expanded="true"] > .sec-chev { transform: rotate(90deg); }
  .side-channel.active, .side-folder > .folder-row:has(.label.active) { background: color-mix(in oklab, var(--color-base-1000) 3.5%, transparent); }
  .dark :is(.side-channel.active, .side-folder > .folder-row:has(.label.active)) { background: color-mix(in oklab, var(--color-base-0) 4.5%, transparent); }
  .folder-row { font-size: 0.8125rem; line-height: 1.25rem; }
  .side-folder.open .folder-chev svg { transform: rotate(90deg); }
  .folder-emoji { display: flex; align-items: center; justify-content: center; width: 0.875rem; height: 0.875rem; font-size: 0.75rem; line-height: 1; }
  .carried { opacity: 0.5; }
  .carried.sorting { opacity: 0.4; }
  .side-section, .side-folder, .folder-row, .side-section[data-section-id="pinned"] .side-item { position: relative; }
  .side-section.drop::after { content: ''; position: absolute; inset: 0; z-index: 50; pointer-events: none; background: color-mix(in oklab, var(--color-base-1000) 2%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--color-base-1000) 10%, transparent); }
  .dark .side-section.drop::after { background: color-mix(in oklab, var(--color-base-0) 2%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--color-base-0) 10%, transparent); }
  .drop-top::after, .drop-end::after { content: ''; position: absolute; left: 4px; right: 4px; top: 0; z-index: 50; height: 1px; border-radius: 1px; pointer-events: none; background: color-mix(in oklab, var(--color-base-800) 20%, transparent); }
  .drop-end::after { top: auto; bottom: 0; }
  .dark :is(.drop-top, .drop-end)::after { background: color-mix(in oklab, var(--color-base-200) 20%, transparent); }
  .side-folder .side-folder { margin-top: 1px; }
  .side-item.picked { background: color-mix(in oklab, var(--color-base-1000) 3.5%, transparent); }
  .dark .side-item.picked { background: color-mix(in oklab, var(--color-base-0) 4.5%, transparent); }
  .side-item:has(> .pick) > .chat-actions, .shifted .chat-menu-btn { display: none !important; }
  .side-item:has(> .pick) .label { padding-right: 0; }
  .side-item .pick svg { width: 0.625rem !important; height: 0.625rem !important; color: inherit !important; stroke-width: 2; }
  .shifted .quick { display: flex; align-items: center; gap: 6px; }
  .side-section[data-section-id="models"] .side-item { position: relative; }
  .side-section[data-section-id="models"] .quick { position: absolute; right: 20px; }
  .side-item.shifted:has(.chat-actions) .label { padding-right: 44px; }
  .quick button { display: flex; align-items: center; justify-content: center; width: 1.25rem; height: 1.25rem; }
  .side-item .quick svg { width: 0.875rem; height: 0.875rem; }
  #sidebar-resizer { position: absolute; top: 0; bottom: 0; left: calc(var(--sidebar-width, 245px) - 1px); z-index: 20; width: 1px; transition: background 0.15s; touch-action: none; }
  #sidebar-resizer::before { content: ''; position: absolute; inset: 0 -6px; cursor: col-resize; }
  #sidebar-resizer:is(:hover, :focus-visible) { background: var(--color-base-200); outline: none; }
  .dark #sidebar-resizer:is(:hover, :focus-visible) { background: var(--color-base-800); }
  .app.collapsed #sidebar-resizer { display: none; }
  @media (max-width: 767px) { #sidebar-resizer { display: none; } }
  .unpin { position: absolute; right: 10px; display: none; }
  .side-item:hover > .unpin, .unpin:focus-visible { display: flex; }
  .side-folder.drop { border-radius: 12px; background: color-mix(in oklab, var(--color-base-100) 50%, transparent); }
  .dark .side-folder.drop { background: color-mix(in oklab, var(--color-base-700) 20%, transparent); }
  .folder-all { display: flex; align-items: center; gap: 6px; margin: 8px 0 4px; font-size: 0.75rem; color: var(--color-base-500); }
  .menu-pin { display: flex; margin-right: -4px; padding: 4px; border-radius: 8px; }
  .menu-pin:hover { background: color-mix(in oklab, var(--color-base-100) 60%, transparent); }
  .dark .menu-pin:hover { background: color-mix(in oklab, var(--color-base-700) 60%, transparent); }
  .grow-text { field-sizing: content; }
  .folder-list li:is(:hover, :focus-within) .folder-date { visibility: hidden; }
  .ch-face { display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 0.6875rem; font-weight: 500; line-height: 1; color: #fff; }
  .ch-face.size-4 { font-size: 0.5rem; }
  .ch-mention { color: oklch(58.8% 0.158 241.966); }
  .dark .ch-mention { color: oklch(82.8% 0.111 230.318); }
  .ch-text::placeholder { color: var(--color-base-600); }
  .ch-prose { font-size: 0.875rem; line-height: 1.375rem; overflow-wrap: anywhere; }
  .ch-prose p { margin: 0; }
  .ch-typing { position: absolute; left: 1rem; bottom: 100%; display: flex; align-items: center; gap: 6px; padding-bottom: 6px; font-size: 0.75rem; pointer-events: none; }
  .channel-page:has(.ch-typing > *) [data-scroll] { padding-bottom: 28px; }
  .ch-dots { display: flex; gap: 2px; }
  .ch-dots i { width: 4px; height: 4px; border-radius: 9999px; background: currentColor; animation: tdp-blink 1.2s infinite; }
  .ch-dots i:nth-child(2) { animation-delay: 0.15s; }
  .ch-dots i:nth-child(3) { animation-delay: 0.3s; }
  .ch-thread { flex: none; width: min(420px, 50%); }
  @container (max-width: 40rem) { .ch-thread { position: absolute; inset: 0; z-index: 40; width: 100%; } }
  .ch-message.highlight { background: color-mix(in oklab, var(--color-base-500) 20%, transparent); }
  .chart-days { margin-left: 3rem; }
}
@keyframes tdp-blink { 50% { opacity: 0.25; } }
/* A folder's page stands in the chat's place, and its name in the chat's tab */
#messages-container:has(> .folder-view) { padding: 0; overflow: hidden; }
.no-composer main:not(.page-mode) > .input-wrap, .in-folder .tab-main > svg { display: none; }
.folder-mark, .folder-crumb { display: flex; align-items: center; gap: 4px; }
.panel-tab .folder-crumb svg { width: 0.75rem; height: 0.75rem; stroke-width: 2; color: var(--color-base-400); }
.dark .panel-tab .folder-crumb svg { color: var(--color-base-500); }
.avatar.folder-face { width: 1rem; height: 1rem; }
/* Users and Analytics take the whole page */
.set-scroll:has(.set-own) { margin-top: 0; padding: 3px 20px 20px; }
/* From the original's own component, as it is there */
.analytics-tab { padding-block: 0.25rem; font-size: 0.75rem; font-weight: 400; color: var(--color-base-500); }
.analytics-tab:hover, .tab-selected { color: var(--color-base-900); }
.dark .analytics-tab { color: var(--color-base-400); }
.dark .analytics-tab:hover, .dark .tab-selected { color: var(--color-base-100); }
`,
  run(T) {
    const { html, fill, el, on, icon } = T;
    const root = document.documentElement;
    const LOGO = document.querySelector('.brand-dot img').src;
    const BUTTON = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0 disabled:cursor-not-allowed';
    const PLAIN = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal transition disabled:opacity-60 dark:bg-base-1000 dark:hover:bg-base-1000/90 dark:text-base-0 bg-base-0 text-base-1000 hover:bg-base-100';
    const LABEL = 'block mb-1 text-xs text-base-500';
    const FIELD = 'w-full text-sm bg-transparent placeholder:text-base-300 dark:placeholder:text-base-700 outline-hidden';
    const EMOJIS = ['🎨', '💻', '🌿', '🍵', '🚀', '📅', '🎧', '🏠', '🌙', '✨', '👍', '❤️', '😂', '🎉', '👀', '💯', '🙌', '🤔', '🔥', '✅', '🌻', '🪴', '📌', '🧪'];

    // ── Dialogs ──
    // Which one is open and what is typed in it, so that a new mode opens it again
    const open = T.store('places:dialog', {});
    const DIALOGS = {};
    function show(kind, draft) {
      open.kind = kind;
      open.draft = draft || {};
      DIALOGS[kind](open.draft);
      T.save();
    }
    // common/Modal.svelte with the head its dialogs share. A field with a data-k is kept in the draft
    function dialog(title, width, content, save) {
      const draft = open.draft;
      const box = T.modal(html`<div class="m-auto max-w-full ${width} mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850">
        ${title && html`<div class="flex justify-between dark:text-base-300 px-4 pt-3 pb-1"><div class="text-sm self-center">${title}</div><button type="button" class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close" data-close>${icon('p-close', 'size-4')}</button></div>`}
        ${content}</div>`, '', () => { if (open.draft === draft) { open.kind = ''; T.save(); } });
      if (title) box.setAttribute('aria-label', title);
      on(box, 'click', '[data-close]', () => T.closeModal());
      on(box, 'input', '[data-k]', (field) => { draft[field.dataset.k] = field.value; T.save(); });
      if (save) {
        on(box, 'click', '[data-save]', () => save(draft, box));
        on(box, 'keydown', 'input[data-k]', (field, e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); save(draft, box); } });
      }
      return box;
    }
    function pickEmoji(button, run) {
      T.popup(button, (box) => {
        fill(box, html`<div class="grid gap-0.5 p-1.5 text-lg" style="grid-template-columns:repeat(6, 2rem)">${EMOJIS.map((e) => html`<button type="button" class="flex size-8 items-center justify-center rounded-lg hover:bg-base-50 dark:hover:bg-base-800" data-emoji="${e}">${e}</button>`)}</div>`);
        on(box, 'click', '[data-emoji]', (b) => { T.closeMenu(); run(b.dataset.emoji); });
      }, { align: 'start' });
    }

    T.pickEmoji = pickEmoji;

    // ── The sign-in page (routes/auth/+page.svelte), which lies outside of .app ──
    const auth = T.store('places:auth', { out: false, email: '' });
    // "Shows on" of the theme: preview.js says what it keeps off this page
    function effects(away) {
      const off = away ? getComputedStyle(root).getPropertyValue('--tdp-not-on-auth').trim().split(' ') : [];
      const canvas = document.getElementById('owui-theme-canvas-bg');
      if (canvas) canvas.style.display = off.includes('canvas') ? 'none' : '';
      ['gradient', 'customCss'].forEach((name) => { document.getElementById('theme-' + name).media = off.includes(name) ? 'not all' : ''; });
      const behind = document.body.dataset.effects.split(' ').filter((name) => name && !off.includes(name));
      root.classList.toggle('auth-clear', away && behind.length > 0);
      root.classList.toggle('signed-out', away);
    }
    window.addEventListener('tdp-effects', () => effects(auth.out));  // a gradient came or went (gradient.js)
    function signOut() {
      auth.out = true;
      T.closeMenu();
      T.closeModal();
      effects(true);
      // What Settings > Authentication says of this page: whether there is a form, a way to sign up, LDAP and a provider
      const says = (key, start) => T.pref(key, start, 'a:Authentication'), hasForm = says('User Access/Login Form', true), hasLdap = says('LDAP/LDAP', false);
      const provider = says('OAuth / OIDC/OAuth / OIDC', true) && says('OAuth / OIDC/Client ID', 'open-webui').trim() && (says('OAuth / OIDC/Provider Name', 'SSO').trim() || 'SSO');
      if (auth.mode === 'ldap' ? !hasLdap : auth.mode === 'signup' && !(hasForm && says('User Access/New Sign Ups', true))) auth.mode = '';
      const mode = auth.mode || (hasForm || !hasLdap ? '' : 'ldap'), fields = hasForm || hasLdap;
      const INPUT = 'h-7 w-full rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs text-base-700 outline-hidden transition-colors placeholder:text-base-300 focus:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700 dark:focus:border-blue-500';
      const field = (id, label, hint, value, more) => html`<div><label for="${id}" class="mb-1 block text-xs text-base-800 dark:text-base-200">${label}</label><input type="text" ${T.raw(more || '')} autocapitalize="off" autocorrect="off" spellcheck="false" id="${id}" autocomplete="off" class="${INPUT}" placeholder="${hint}" value="${value}"></div>`;
      const LINK = 'underline underline-offset-2 transition hover:text-base-900 dark:hover:text-base-100';
      // No form, no password field and nothing that a browser would offer to save. The password is a made up one that can't be changed
      const page = el(html`<div class="owui"><div class="w-full h-dvh text-white relative" id="auth-page">
        <div class="w-full h-full absolute top-0 start-0 bg-base-0 dark:bg-base-1000"></div>
        <div class="fixed inset-0 h-dvh overflow-y-auto bg-transparent w-full z-50 text-base-900 dark:text-base-100" id="auth-container"><div class="w-full p-6 min-h-full flex flex-col"><div class="my-auto flex flex-col justify-center items-center"><div id="auth-login-card" class="my-auto w-full sm:max-w-xs">
          <div class="flex flex-col">
            <div><h1 class="text-base font-medium tracking-tight">${mode === 'signup' ? 'Sign up' : 'Sign in'} to <span data-brand-name>Open WebUI</span>${mode === 'ldap' && ' with LDAP'}</h1></div>
            ${fields && html`<div class="mt-5 flex flex-col gap-2.5">
              ${mode === 'signup' && field('name', 'Name', 'Enter Your Full Name', auth.name || '')}
              ${mode === 'ldap' ? field('username', 'Username', 'Enter Your Username', 'you') : field('email', 'Email', 'Enter Your Email', auth.email, 'inputmode="email"')}
              <div><label for="password" class="mb-1 block text-xs text-base-800 dark:text-base-200">Password</label><div class="relative flex flex-1 h-7 items-center rounded-lg border border-base-100/50 bg-base-50/40 px-2 transition-colors focus-within:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:focus-within:border-blue-500"><input id="password" class="auth-dots min-w-0 flex-1 bg-transparent text-xs text-base-700 outline-hidden placeholder:text-base-300 dark:text-base-300 dark:placeholder:text-base-700" placeholder="Enter Your Password" value="only-a-preview" readonly type="text" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"><button type="button" class="min-w-6 ps-2 bg-transparent text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-pressed="false" aria-label="Make password visible in the user interface">${icon('p-eye', 'size-4')}</button></div></div>
            </div>
            <button type="button" class="mt-5 flex h-7 w-full items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0" data-sign-in>${{ ldap: 'Authenticate', signup: 'Create Account' }[mode] || 'Sign in'}</button>`}
            ${provider && html`${fields ? html`<div class="my-4 flex items-center gap-3 text-[0.6875rem] text-base-600 dark:text-base-500"><hr class="flex-1 h-px border-0 bg-base-100/50 dark:bg-base-0/[0.04]">or<hr class="flex-1 h-px border-0 bg-base-100/50 dark:bg-base-0/[0.04]"></div>` : html`<div class="mt-5"></div>`}
            <button type="button" class="flex h-7 w-full items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal transition bg-base-100 hover:bg-base-200 text-base-800 dark:bg-base-850 dark:text-base-0 dark:hover:bg-base-800" data-sign-in>${icon('p-key', 'size-3.5 shrink-0')}<span>Continue with ${provider}</span></button>`}
            ${!fields && !provider && html`<div class="mt-5 text-xs leading-5 text-base-600 dark:text-base-400">Nobody can sign in here: the login form is off, and so are LDAP and OAuth. <button type="button" class="${LINK}" data-sign-in>Back to the preview</button></div>`}
            <div class="mt-4 flex flex-col items-center gap-1.5 text-[0.6875rem] text-base-600 dark:text-base-400">
              ${hasForm && mode !== 'ldap' && says('User Access/New Sign Ups', true) && html`<div>${mode ? 'Already have an account?' : 'Don\'t have an account?'} <button type="button" class="${LINK} font-medium" data-auth-mode="${mode ? '' : 'signup'}">${mode ? 'Sign in' : 'Sign up'}</button></div>`}
              ${hasLdap && hasForm && html`<button type="button" class="${LINK}" data-auth-mode="${mode === 'ldap' ? '' : 'ldap'}">Continue with ${mode === 'ldap' ? 'Email' : 'LDAP'}</button>`}
            </div>
          </div></div><div class="max-w-3xl mx-auto text-center"><div class="mt-2 text-[0.6875rem] text-base-600 dark:text-base-400 marked" data-footer="login" style="display: none"></div></div></div></div></div>
        <div class="fixed top-0 m-10 z-50 start-0"><img id="logo" class="w-6 rounded-full" alt="" src="${LOGO}"></div>
      </div></div>`);
      const email = page.querySelector('#email'), called = page.querySelector('#name'), password = page.querySelector('#password'), eye = page.querySelector('[aria-pressed]');
      const again = (mode) => { auth.mode = mode; page.remove(); signOut(); };
      const signIn = () => {
        if (mode === 'signup') {
          const name = auth.name && auth.name.trim();
          if (!name) { called.focus(); return; }
          auth.mode = auth.name = '';
          const role = says('User Access/Default User Role', 'pending'), list = T.stored('places:users').list || [];
          if (!list.some((u) => u.name === name)) list.push({ name, role, email: email.value.trim() || 'new@example.com', seen: 0, made: 0 });
          T.greet?.(name);
          if (role === 'pending') { page.remove(); waiting(); return; }
        }
        auth.out = false;
        auth.mode = '';
        page.remove();
        effects(false);
        T.save();
        T.toast('You\'re now logged in.');
        if (T.pref('Display/Show "What\'s New" Modal on Login', true)) T.news();
      };
      if (email) email.addEventListener('input', () => { auth.email = email.value; T.save(); });
      if (called) called.addEventListener('input', () => { auth.name = called.value; T.save(); });
      if (eye) eye.addEventListener('click', () => {
        const shown = !password.classList.toggle('auth-dots');
        eye.setAttribute('aria-pressed', shown);
        fill(eye, icon(shown ? 'p-eye-off' : 'p-eye', 'size-4'));
      });
      page.querySelectorAll('[data-sign-in]').forEach((b) => b.addEventListener('click', signIn));
      page.querySelectorAll('[data-auth-mode]').forEach((b) => b.addEventListener('click', () => again(b.dataset.authMode)));
      page.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) signIn(); });
      document.body.append(page);
      T.drawBrand();
      T.save();
    }
    // layout/Overlay/AccountPending.svelte: what somebody sees who has signed up and waits for an admin
    function waiting() {
      const says = (label, start) => String(T.pref('Pending Accounts/' + label, start, 'a:Authentication')).trim(), content = says('Pending User Overlay Content', '');
      const email = says('Admin Contact Email', '') || 'you@example.com';
      auth.waits = true;
      const page = el(html`<div class="owui"><div class="fixed inset-0 z-999 overflow-y-auto bg-base-0 text-base-1000 dark:bg-base-1000 dark:text-base-0" id="pending-page"><main class="min-h-dvh w-full p-6 flex flex-col items-center justify-center text-center"><div class="my-auto w-full sm:max-w-xl py-20 sm:pb-10 sm:pt-0 dark:text-base-100">
        <h1 class="text-xl font-normal whitespace-pre-wrap">${says('Pending User Overlay Title', '') || 'Account Activation Pending'}</h1>
        <div class="mt-3 text-xs leading-5 text-balance text-base-500 dark:text-base-400 [&_a]:underline">${content ? T.raw(window.__tdpDraw.markdown(content)) : 'Your account status is currently pending activation. To access the WebUI, please reach out to the administrator. Admins can manage user statuses from the Admin Panel.'}</div>
        ${T.pref('Pending Accounts/Admin Details', true, 'a:Authentication') && html`<p class="mt-1 text-xs leading-5 text-base-500 dark:text-base-400">Admin: ${T.who(T.me)} · <span class="underline">${email}</span></p>`}
        <div class="mt-6 flex justify-center gap-1"><button type="button" class="${BUTTON}" data-check>Check Again</button><button type="button" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0" data-out>Sign Out</button></div>
      </div></main><div class="fixed top-0 start-0 m-10 z-50"><img class="w-6 rounded-full" alt="" src="${LOGO}"></div></div></div>`);
      page.querySelector('[data-check]').addEventListener('click', () => { page.remove(); waiting(); document.querySelector('[data-check]').focus(); });
      page.querySelector('[data-out]').addEventListener('click', () => { auth.waits = false; page.remove(); signOut(); });
      document.body.append(page);
      T.save();
    }
    // The app's shortcuts have nothing to open there
    window.addEventListener('keydown', (e) => { if (auth.out && (e.ctrlKey || e.metaKey || e.altKey || (e.shiftKey && e.key === 'Escape'))) e.stopImmediatePropagation(); }, true);

    // ── The sidebar (layout/Sidebar.svelte) ──
    const side = document.querySelector('.side-scroll');
    const SECTIONS = { pinned: 'Pinned', teams: 'Teams', models: 'Models', channels: 'Channels', folders: 'Folders', chats: 'Chats' };
    const PAGES = { library: ['Library', 'notes'], workspace: ['Workspace', 'workspace'], calendar: ['Calendar', 'calendar'], automations: ['Automations', 'clock'], tasks: ['Tasks', 'tasks'], playground: ['Playground', 'code'] };
    const DAY = ['Today', 'Yesterday', 'Previous 7 days', 'Previous 30 days'];
    const looks = T.store('places:sidebar', { hidden: [], pins: ['library', 'workspace', 'tasks'], status: 'Active', sort: 'Last activity', folders: 'Manual' });
    const section = (id) => side.querySelector(`[data-section-id="${id}"]`);
    const rows = (id) => section(id).querySelector('.side-section-body');

    // The pages pinned to the sidebar and to its rail
    const ALWAYS = { newChat: 'sidebar-new-chat-button', search: 'sidebar-search-button' };
    function drawPins() {
      const front = T.active() && T.active().name;
      document.querySelectorAll('.side-pages [data-page], .rail-pins > *').forEach((row) => row.remove());
      // New Chat and Search are always there, first unless they were moved
      [...Object.keys(ALWAYS).filter((id) => !looks.pins.includes(id)), ...looks.pins].forEach((id) => {
        if (ALWAYS[id]) { side.querySelector('.side-pages').append(document.getElementById(ALWAYS[id])); return; }
        const [label, name] = PAGES[id], on = id === front ? ' active' : '';
        side.querySelector('.side-pages').append(el(html`<div class="side-item${on}" id="sidebar-${id}-button" data-page="${id}" role="button" tabindex="0">${icon(name)} <span class="label">${label}</span></div>`));
        document.querySelector('.rail-pins').append(el(html`<span class="rail-btn rail-action${on}" role="button" tabindex="0" aria-label="${label}" data-page="${id}" data-tip="${label}" data-tip-placement="right"><span>${icon(name)}</span></span>`));
      });
      grabs();
    }
    // Which sections show: Pinned only counts while there is something in it
    function drawSections() {
      Object.keys(SECTIONS).forEach((id) => { section(id).hidden = looks.hidden.includes(id) || (['pinned', 'models'].includes(id) && !rows(id).children.length); });
    }
    function toggle(list, value) {
      const at = list.indexOf(value);
      if (at < 0) list.push(value); else list.splice(at, 1);
    }
    function checklist() {
      return [...side.querySelectorAll('.side-section')].map((box) => box.dataset.sectionId).filter((id) => ({ pinned: rows(id).children.length, teams: T.has('Teams'), channels: T.has('Channels'), folders: T.has('Folders') })[id] ?? true).map((id) => ({
        label: SECTIONS[id], on: !looks.hidden.includes(id), run() { toggle(looks.hidden, id); drawSections(); T.save(); return true; },
      }));
    }

    const HEAD_BUTTON = 'flex items-center justify-center w-7 h-7 rounded-lg text-base-300 hover:text-base-500 dark:text-base-600 dark:hover:text-base-400 transition-colors duration-100';
    function head(id) {
      const add = { teams: 'Add', channels: 'Create Channel', folders: 'New Folder' }[id];
      return html`<div class="side-head flex items-center justify-between h-6 w-full ps-3.5 pe-1.5 shrink-0">
        <h2 class="flex min-w-0 flex-1 h-full"><button type="button" class="group flex min-w-0 flex-1 h-full items-center gap-1 text-start text-xs text-base-400 hover:text-base-500 dark:text-base-500 dark:hover:text-base-400 transition-colors duration-100" id="sidebar-${id}-button" aria-expanded="true" data-fold="${id}"><span class="truncate">${SECTIONS[id]}</span><span class="sec-chev flex shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-100">${icon('p-chevron', 'size-[0.6875rem]')}</span></button></h2>
        <button type="button" class="${HEAD_BUTTON}" aria-label="More" data-tip="More" data-more="${id}">${icon('dots', 'size-3.5')}</button>
        ${add && html`<button type="button" class="${HEAD_BUTTON}" aria-label="${add}" data-tip="${add}" data-add="${id}">${icon('p-plus', 'size-3.5')}</button>`}
      </div>`;
    }
    function fold(box, on) {
      box.classList.toggle('open', on);
      const button = box.querySelector('[aria-expanded]');
      button.setAttribute('aria-expanded', on);
      if (box.dataset.folder) button.setAttribute('aria-label', `${on ? 'Collapse' : 'Expand'} ${folder(box.dataset.id).name}`);
      T.save();
    }
    const choice = (key, values) => values.map((value) => ({ label: value, on: looks[key] === value, run() { looks[key] = value; arrange(); T.save(); return true; } }));
    function more(id) {
      const rest = [{ label: 'Hide from sidebar', icon: 'p-hide', run() { toggle(looks.hidden, id); drawSections(); T.save(); } }, { label: 'Sidebar', icon: 'p-panel', sub: checklist() }];
      if (id === 'folders') return [{ label: 'Sort by', value: looks.folders, sub: choice('folders', ['Manual', 'Name', 'Last activity', 'Created']) }, '-', ...rest];
      if (id !== 'chats') return rest;
      return [
        { label: 'Status', value: looks.status, sub: choice('status', ['Active', 'Archived', 'All']) },
        { label: 'Sort by', value: looks.sort, sub: choice('sort', ['Last activity', 'Created']) },
        '-', { label: 'Mark all as read', icon: 'check', run: () => readAll(side) }, '-', ...rest,
      ];
    }
    function readAll(box) {
      box.querySelectorAll('.side-item.unread').forEach((row) => { row.classList.remove('unread'); row.querySelector('.unread-dot').remove(); });
      T.save();
    }

    // Puts the chats in order under their headings, and hides those the filter leaves out
    function arrange() {
      // Archived chats leave their folder, and Pinned
      rows('chats').append(...side.querySelectorAll(':is(.folder-children, [data-section-id="pinned"]) .side-item[data-archived]'));
      const body = rows('chats'), key = looks.sort === 'Created' ? 'made' : 'days';
      const days = (row) => Number(row.dataset[key] || 0);
      const heading = (n) => {
        const at = n < 2 ? n : n <= 7 ? 2 : n <= 30 ? 3 : 4;
        const date = new Date(Date.now() - n * 864e5);
        return DAY[at] || (date.getFullYear() === new Date().getFullYear() ? date.toLocaleString('en-US', { month: 'long' }) : String(date.getFullYear()));
      };
      let last = '';
      const list = [...body.querySelectorAll('.side-item')].sort((a, b) => days(a) - days(b));
      const out = list.flatMap((row) => {
        const archived = row.hasAttribute('data-archived');
        row.hidden = looks.status !== 'All' && archived !== (looks.status === 'Archived');
        const text = heading(days(row));
        if (row.hidden || text === last) return [row];
        last = text;
        return [el(html`<h3 class="time-label">${text}</h3>`), row];
      });
      // New chats go under this heading
      if (!out.some((row) => row.textContent === 'Today')) out.unshift(el(html`<h3 class="time-label" ${looks.status === 'Archived' || !list.some((row) => !row.hidden && days(row) < 1) ? 'hidden' : ''}>Today</h3>`));
      body.replaceChildren(...out);
      // Folders before the chats, in each folder too
      const order = { Name: (f) => folder(f.dataset.id).name.toLowerCase(), 'Last activity': (f) => Math.min(9999, ...[...f.querySelectorAll('[data-days]')].map(days)), Created: (f) => -folder(f.dataset.id).at }[looks.folders] || ((f) => rankOf(folder(f.dataset.id)));
      [rows('folders'), ...side.querySelectorAll('.folder-children')].forEach((list) => {
        list.append(...boxesIn(list).sort((a, b) => (order(a) < order(b) ? -1 : order(a) > order(b) ? 1 : 0)));
        if (list !== rows('folders')) list.append(...[...list.children].filter((row) => row.matches('.side-item')).sort((a, b) => days(a) - days(b)));
      });
      // A pinned folder follows the one in Folders
      side.querySelectorAll('[data-pinned-folder]').forEach((row) => { const f = folder(row.dataset.pinnedFolder); if (f) fill(row, folderPin(f)); else row.remove(); });
      drawSections();
      grabs();
    }

    // ── Channels and folders in it ──
    const others = (c) => c.people.filter((who) => who !== T.me);
    // The people of a conversation, one or two of them, and whether the only one is here
    const facesOf = (c, line) => html`<div class="flex shrink-0 relative">${others(c).slice(0, 2).map((who, i) => html`<div class="${i && '-ms-2.5'}">${T.avatar(who, 'size-5.5 border-2 border-base-0 dark:border-base-900')}</div>`)}${others(c).length === 1 && html`<div class="absolute bottom-0 end-0 pointer-events-none"><span class="relative inline-flex size-2 rounded-full ${isHere(others(c)[0]) ? 'bg-green-500' : 'bg-base-300 dark:bg-base-700'} border-[1.5px] border-base-0 dark:border-base-900"></span></div>`}</div>`;
    const isHere = (who) => ((T.stored('places:users').list || []).find((u) => u.name === who) || { seen: 99 }).seen < 9;
    const channelRow = (name) => {
      const c = channels.list[name];
      if (c.dm) return html`<div id="sidebar-channel-item" class="side-channel w-full rounded-xl flex relative group hover:bg-base-100 dark:hover:bg-base-900 px-1 py-[0.1875rem] ${c.unread && !c.muted ? 'font-normal dark:text-base-0 text-base-1000' : 'dark:text-base-400 text-base-600'} ${c.muted && 'opacity-60'} cursor-pointer select-none" data-page="channel" data-own="${name}" data-params="${JSON.stringify({ name })}" data-dm>
        <div class="flex min-w-0 flex-1 items-center gap-1" role="button" tabindex="0"><div class="self-center me-0.5">${facesOf(c)}</div>
          <div class="text-start self-center min-w-0 flex-1 pe-1 flex items-center gap-1.5"><span class="min-w-0 truncate">${name}</span>${c.status && T.has('User Status') && html`<span class="min-w-0 flex gap-1.5"><span class="self-center shrink-0">${c.status[0]}</span><span class="min-w-0 truncate italic">${c.status[1]}</span></span>`}${c.unread && !c.muted ? html`<div class="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-md bg-sky-500/10 px-1 text-[0.625rem] font-semibold leading-4 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300" title="Unread">${c.unread}</div>` : ''}</div>
        </div>
        <div class="ms-0.5 me-1 self-center shrink-0"><button type="button" class="add hover-reveal flex size-4.5 items-center justify-center rounded-lg text-base-500 transition hover:bg-base-50/40 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-200" aria-label="Conversation options" data-channel-menu="${name}">${icon('p-dots', 'size-3.5')}</button></div>
      </div>`;
      return html`<div id="sidebar-channel-item" class="side-channel w-full rounded-xl flex relative group hover:bg-base-100 dark:hover:bg-base-900 p-1 ${c.unread && !c.muted ? 'font-normal dark:text-base-0 text-base-1000' : 'dark:text-base-400 text-base-600'} ${c.muted && 'opacity-60'} cursor-pointer select-none" data-page="channel" data-own="${name}" data-params="${JSON.stringify({ name })}" title="${c.muted && 'Muted. Direct @mentions can still notify you.'}">
        <div class="flex min-w-0 flex-1 items-center gap-1" role="button" tabindex="0">
          <div class="size-4 shrink-0 justify-center flex items-center ms-1">${c.private ? icon('p-lock', 'size-3.5') : icon('p-hash', 'size-3')}</div>
          <div class="text-start self-center min-w-0 flex-1 pe-1 flex items-center gap-1.5"><span class="min-w-0 truncate">${name}</span>${c.unread && !c.muted ? html`<div class="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-md bg-sky-500/10 px-1 text-[0.625rem] font-semibold leading-4 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300" title="Unread">${c.unread}</div>` : ''}</div>
        </div>
        <div class="ms-0.5 me-1 self-center shrink-0"><button type="button" class="add hover-reveal flex size-4.5 items-center justify-center rounded-lg text-base-500 transition hover:bg-base-50/40 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-200" aria-label="Channel options" data-channel-menu="${name}">${icon('p-dots', 'size-3.5')}</button></div>
      </div>`;
    };
    function drawChannels() {
      const front = T.active() && T.active().own;
      const names = Object.keys(channels.list).filter((name) => !channels.list[name].hidden), isDm = (name) => !!channels.list[name].dm;
      fill(rows('channels'), [...names.filter((name) => !isDm(name)), ...names.filter(isDm)].map(channelRow));
      rows('channels').querySelectorAll('.side-channel').forEach((row) => row.classList.toggle('active', row.dataset.own === front));
      grabs();
    }

    const folders = T.store('places:folders', { list: T.contents.folders.length ? T.contents.folders.map((f) => ({ ...f, tab: 'Overview', mode: 'Allow replies' })) : [{ id: 'theme-work', name: 'Theme work', at: 1, icon: '', tab: 'Overview' }], next: 10 });
    const folder = (id) => folders.list.find((f) => f.id === id);
    // layout/Sidebar/Folders/FolderShareModal.svelte: never public, and it says what others may do with the chats
    T.sharing.folders = {
      find: folder, closed: 'Restricted', grant: 'write', title: (f) => 'Access: ' + f.name, back: (draft) => show('folder', draft),
      extra: (f) => html`<label class="flex w-full items-center justify-between mt-3 mb-1 text-xs"><span>Sharing mode</span><select class="bg-transparent text-xs outline-none pe-5" data-mode>${['Clone only', 'Allow replies'].map((mode) => html`<option ${(f.mode || 'Clone only') === mode && 'selected'}>${mode}</option>`)}</select></label>`,
    };
    const folderBox = (id) => side.querySelector(`.side-folder[data-id="${id}"]`);
    const boxesIn = (list) => [...list.children].filter((box) => box.matches('.side-folder'));
    const rankOf = (f) => f.rank ?? f.at;
    const isWithin = (f, above) => !!f && (f === above || isWithin(folder(f.parent), above));
    // Where a folder stands: in another one or at the top, and next to which
    function placeFolder(f, parent, beside, after) {
      f.parent = parent || '';
      const list = parent ? folderBox(parent).querySelector('.folder-children') : rows('folders'), box = folderBox(f.id);
      if (beside) folderBox(beside.id)[after ? 'after' : 'before'](box); else list.append(box);
      boxesIn(list).forEach((other, i) => { folder(other.dataset.id).rank = i + 1; });
      if (parent) fold(folderBox(parent), true);
      sideChanged();
    }
    function sideChanged() { window.dispatchEvent(new Event('tdp:side')); T.save(); }
    const pinnedFolder = (id) => side.querySelector(`[data-pinned-folder="${id}"]`);
    const folderPin = (f) => html`<span class="flex size-4 shrink-0 items-center justify-center">${f.icon ? html`<span class="folder-emoji">${f.icon}</span>` : icon('p-folder', 'size-3.5')}</span><span class="label">${f.name}</span><button type="button" class="unpin" aria-label="Unpin" data-tip="Unpin" data-unpin-folder>${icon('p-close', 'size-3.5')}</button>`;
    function pinFolder(f, on) {
      if (!on) pinnedFolder(f.id)?.remove();
      else if (!pinnedFolder(f.id)) rows('pinned').prepend(el(html`<div class="side-item" role="button" tabindex="0" data-chat="folder:${f.id}" data-pinned-folder="${f.id}">${folderPin(f)}</div>`));
      sideChanged();
    }
    function folderRow(f) {
      return html`<div class="folder-row group relative w-full py-1 px-1.5 rounded-xl flex items-center gap-1.5 transition hover:bg-base-100 dark:hover:bg-base-900" id="folder-${f.id}-button">
        <button type="button" class="text-base-600 dark:text-base-400 transition-all p-1 hover:bg-base-100 dark:hover:bg-base-900 rounded-lg" aria-label="Expand ${f.name}" aria-expanded="false" data-unfold><div class="flex group-hover:hidden transition-all">${f.icon ? html`<span class="folder-emoji">${f.icon}</span>` : icon('p-folder', 'size-3.5')}</div><div class="folder-chev hidden group-hover:flex transition-all p-[0.0625rem]">${icon('p-chevron', 'size-3')}</div></button>
        <button type="button" class="label flex min-w-0 flex-1 self-stretch -my-1 -ms-1.5 ps-1.5 items-center text-start pe-6" data-chat="folder:${f.id}"><span class="min-w-0 truncate">${f.name}</span></button>
        <button type="button" class="absolute z-10 end-2 hover-reveal self-center flex size-5 items-center justify-center dark:text-base-300 dark:hover:text-base-0 transition" aria-label="Folder options" data-folder-menu>${icon('dots', 'size-3.5')}</button>
      </div>`;
    }
    function addFolder(f) {
      const box = el(html`<div class="side-folder" data-folder="${f.name}" data-id="${f.id}">${folderRow(f)}<div class="folder-children"></div></div>`);
      (f.parent ? folderBox(f.parent).querySelector('.folder-children') : rows('folders')).append(box);
      return box;
    }
    function redrawFolder(f) {
      const box = folderBox(f.id), active = openFolder() === f;
      box.dataset.folder = f.name;
      box.firstElementChild.replaceWith(el(folderRow(f)));
      fold(box, box.classList.contains('open'));
      chatsOf(f);
      if (active) T.chat('folder:' + f.id);
    }
    function folderMenu(button, f) {
      const box = folderBox(f.id), pinned = !!pinnedFolder(f.id);
      const into = folders.list.filter((other) => !isWithin(other, f) && other.id !== f.parent);
      T.menu(button, [
        { label: 'New Chat', icon: 'p-edit', run: () => T.chat('folder:' + f.id) },
        ...(T.has('Notes') ? [{ label: 'New Note', icon: 'box-new-note', run() { window.__tdpNewNote(); const it = T.library.find(T.active().params.note); if (it) { it.folder = f.id; sideChanged(); } } }] : []),
        { label: 'Create Folder', icon: 'p-folder', run: () => show('folder', { parent: f.id }) },
        '-',
        { label: pinned ? 'Unpin' : 'Pin to Sidebar', icon: pinned ? 'p-unpin' : 'p-pin', run: () => pinFolder(f, !pinned) },
        { label: 'Edit', icon: 'p-edit', run: () => show('folder', { id: f.id, name: f.name, icon: f.icon, description: f.description, system: f.system, picture: f.picture }) },
        ...(f.parent || into.length ? [{ label: 'Move', icon: 'p-move', sub: [...(f.parent ? [{ label: 'No folder', run: () => placeFolder(f, '') }] : []), ...into.map((other) => ({ label: other.name, icon: 'p-folder', run: () => placeFolder(f, other.id) }))] }] : []),
        { label: 'Share', icon: 'share', run: () => T.openAccess('folders', f.id) },
        { label: 'Export', icon: 'download', run: () => T.exports.folder(f) },
        '-',
        { label: 'Mark all as read', icon: 'check', run: () => readAll(box) },
        '-',
        { label: 'Delete', icon: 'p-trash', run: () => deleteFolder(f) },
      ], { align: 'start' });
    }
    function deleteFolder(f) {
      T.confirm('Delete folder?', `Are you sure you want to delete "${f.name}"?`, () => {
        const box = folderBox(f.id), all = check.checked, gone = folders.list.filter((other) => isWithin(other, f));
        if (box.querySelector(`[data-chat="${window.__tdpChat.key()}"]`)) T.chat('new');
        if (!all) rows('chats').prepend(...box.querySelectorAll('.side-item'));
        box.remove();
        folders.list = folders.list.filter((other) => !gone.includes(other));
        gone.forEach((other) => T.tasks.drop(other.id));
        arrange();
        T.save();
        T.toast('Folder deleted successfully');
      });
      const line = el(html`<label class="folder-all"><input type="checkbox" checked> Delete all contents inside this folder</label>`), check = line.firstElementChild;
      document.querySelector('.confirm-panel .cf-text').after(line);
      // tasks/FolderTaskCount.svelte: they live only in folders, so they go with it either way
      const tasks = T.has('Tasks') && folders.list.filter((other) => isWithin(other, f)).reduce((sum, other) => sum + T.tasks.count(other.id), 0);
      if (tasks) line.before(el(html`<div class="owui"><div class="mb-2 text-xs text-base-500">${tasks} tasks in this folder will be deleted too.</div></div>`));
    }

    on(side, 'click', '[data-fold]', (button) => { const box = section(button.dataset.fold); fold(box, !box.classList.contains('open')); });
    on(side, 'click', '[data-more]', (button) => T.menu(button, () => more(button.dataset.more), { align: 'start', cls: 'side-menu' }));
    on(side, 'click', '[data-add]:not([data-add="teams"])', (button) => show(button.dataset.add === 'channels' ? 'channel' : 'folder', { type: 'group', private: true }));
    on(side, 'click', '[data-unfold]', (button) => { const box = button.closest('.side-folder'); fold(box, !box.classList.contains('open')); });
    on(side, 'click', '[data-folder-menu]', (button) => folderMenu(button, folder(button.closest('.side-folder').dataset.id)));
    on(side, 'click', '[data-channel-menu]', (button) => channelMenu(button, button.dataset.channelMenu, true));
    on(document.body, 'keydown', ':is(.sidebar-panel, .sidebar-rail) [role=button]', (row, e) => { if (e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); } });
    window.addEventListener('tdp:features', () => {
      const f = openFolder();
      if (f && T.has('Folders')) drawFolder(f); else if (f) T.chat('new');
    });
    window.addEventListener('tdp:access', () => { const f = openFolder(); if (f && T.has('Folders')) drawFolder(f); });
    window.addEventListener('tdp:side', () => { arrange(); folders.list.forEach(chatsOf); });

    on(side, 'click', '[data-unpin-folder]', (button, e) => { e.stopPropagation(); pinFolder(folder(button.parentElement.dataset.pinnedFolder), false); });

    // ── Dragging (common/DragGhost.svelte, utils/drag) ──
    // T.drag.now is what is on its way: { type, id, label, icon, row }, and { name, params, own } of a page.
    // The message box takes chats, folders, notes and models from it (composer.js), and teams.js moves teams with it
    const nothing = new Image();
    nothing.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    let ghost = null;
    const half = (row, e) => { const b = row.getBoundingClientRect(); return (e.clientY - b.top) / b.height; };
    const lit = (hit) => { side.querySelectorAll('.drop, .drop-top, .drop-end').forEach((b) => b.classList.remove('drop', 'drop-top', 'drop-end')); if (hit) hit.box.classList.add(hit.how); };
    T.drag = {
      now: null,
      start(e, it) {
        const data = e.dataTransfer, page = it.type === 'page' && JSON.stringify({ type: 'page', href: it.href, label: it.label });
        T.closeMenu();
        data.setData('text/plain', page || JSON.stringify({ type: it.type, id: it.id }));
        if (!['section', 'model'].includes(it.type)) data.setData('application/x-open-webui-drag', '');
        if (it.type === 'chat') data.setData('application/x-open-webui-chat', it.id);
        if (page) data.setData('application/x-open-webui-page', page);
        data.effectAllowed = 'copyMove';
        T.drag.now = it;
        // Links and sorted lists go along as the browser draws them
        if (it.icon) data.setDragImage(nothing, 0, 0);
        // Chrome drops the drag when its row changes right away
        requestAnimationFrame(() => { if (T.drag.now === it) it.row.classList.add('carried'); });
      },
      end() {
        const it = T.drag.now;
        T.drag.now = null;
        if (it) it.row.classList.remove('carried', 'sorting');
        if (ghost) ghost.remove();
        ghost = null;
        lit();
        T.drag.aside = null;
        window.dispatchEvent(new Event('tdp:dragend'));
      },
    };
    // Firefox tells where the mouse is only in dragover
    document.addEventListener('dragover', (e) => {
      const it = T.drag.now;
      if (!it || !it.icon) return;
      if (!ghost) {
        ghost = el(html`<div class="owui drag-ghost"><div class="fixed top-0 start-0 w-screen h-[100dvh] z-[99999] touch-none pointer-events-none" aria-hidden="true"><div class="absolute top-0 start-0 will-change-transform"><div class="flex w-fit max-w-40 items-center gap-1.5 rounded-lg bg-base-0/95 px-2.5 py-1.5 text-xs text-base-600 shadow-sm ring-1 ring-base-1000/5 dark:bg-base-850/95 dark:text-base-300 dark:ring-base-0/10"><span class="flex shrink-0">${it.icon}</span><div class="truncate">${it.label}</div></div></div></div></div>`);
        document.body.append(ghost);
      }
      ghost.firstElementChild.firstElementChild.style.transform = `translate3d(${e.clientX + 10}px, ${e.clientY + 10}px, 0)`;
    }, true);
    document.addEventListener('dragend', () => T.drag.end());
    // A row that a drop moved or drew anew may never say dragend
    document.addEventListener('drop', () => setTimeout(() => T.drag.end()));
    // A file dropped beside every target would open in place of the mock
    ['dragover', 'drop'].forEach((type) => window.addEventListener(type, (e) => { if (e.dataTransfer && e.dataTransfer.types.includes('Files')) e.preventDefault(); }));

    // Over the right edge of the chat, a chat or a page opens beside it (chat/Tabs.svelte, "Open in side panel")
    const main = document.querySelector('main');
    function aside(e) {
      const at = e.target.closest ? e.target : e.target.parentElement, b = main.getBoundingClientRect(), split = main.classList.contains('split');
      if (!main.contains(at) || at.closest('[data-composer-id], [data-file-drop-target]') || b.width < 600) return null;
      const top = b.top + 36, half = split ? main.querySelector('.split-nav').getBoundingClientRect().left : b.left + b.width / 2;
      return e.clientY > top && e.clientX >= (split ? half : b.left + b.width * 0.7) ? { left: half, top, right: b.right, bottom: b.bottom } : null;
    }
    const preview = (at) => T.cover(at, 'box-split', 'Open in side panel');
    const goesAside = () => T.drag.now && ['chat', 'page', 'note'].includes(T.drag.now.type);
    function openAside(it) {
      if (it.type === 'chat') T.open('side-chat', { key: it.id }, it.id);
      else if (it.type === 'note') T.library.open(T.library.find(it.id));
      else T.open(it.name, it.params || undefined, it.own);
      T.split(true);
    }
    window.addEventListener('dragover', (e) => {
      const was = T.drag.aside;
      T.drag.aside = goesAside() ? aside(e) : null;
      if (was && !T.drag.aside) preview(null);
      if (T.drag.aside) { e.preventDefault(); preview(T.drag.aside); }
    }, true);
    window.addEventListener('drop', (e) => { if (T.drag.aside) { e.preventDefault(); openAside(T.drag.now); } }, true);
    // The tab of a page goes there too. core.js moves it along its bar
    on(main, 'pointerdown', '.page-tab', (tab, e) => {
      if (e.button || e.target.closest('.tab-x') || main.classList.contains('split')) return;
      let at = null;
      const move = (ev) => { at = aside({ target: document.elementFromPoint(ev.clientX, ev.clientY) || main, clientX: ev.clientX, clientY: ev.clientY }); preview(at); };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', () => { window.removeEventListener('pointermove', move); T.cover(); if (at) { tab.click(); T.split(true); } }, { once: true });
    });

    // What can be picked up
    function grabs() { side.querySelectorAll('.side-item, .folder-row, .side-channel, .side-head').forEach((row) => { row.draggable = true; }); }
    const textOf = (row) => row.querySelector('.label').textContent;
    const chatOf = (key) => side.querySelector(`.side-item[data-days][data-chat="${CSS.escape(key)}"]`);
    const sign = (it) => icon(it.nodes ? 'n-canvas' : it.html ? 'n-cube' : 'notes', 'size-3.5');
    const pageRow = (row) => { const params = JSON.parse(row.dataset.params || 'null'), name = row.dataset.page; return { type: 'page', name, params, own: row.dataset.own, href: '/' + (name === 'channel' ? 'channels/' + row.dataset.own : name), label: name === 'channel' ? row.dataset.own : textOf(row), row }; };
    on(side, 'dragstart', '.side-item[data-days]', (row, e) => T.drag.start(e, { type: 'chat', id: row.dataset.chat, label: textOf(row), icon: icon('p-round', 'size-3.5'), row }));
    on(side, 'dragstart', '.folder-row, [data-pinned-folder]', (row, e) => { const f = folder(row.dataset.pinnedFolder || row.parentElement.dataset.id); T.drag.start(e, { type: 'folder', id: f.id, label: f.name, icon: icon('p-folder', 'size-3.5'), row }); });
    on(side, 'dragstart', '.side-section .side-item[data-own]', (row, e) => { const it = T.library.find(row.dataset.own); T.drag.start(e, { type: 'note', id: row.dataset.own, label: textOf(row), icon: sign(it), row }); });
    on(side, 'dragstart', '.side-channel', (row, e) => T.drag.start(e, pageRow(row)));
    // The Library and a folder's page have rows of the same things
    on(document.body, 'pointerdown', '[data-library-item], [data-folder-item]', (row) => { row.draggable = true; });
    on(document.body, 'dragstart', '[data-library-item]', (row, e) => { const it = T.library.find(row.dataset.id); if (it) T.drag.start(e, { type: 'note', id: it.id, label: it.title || 'Untitled', icon: sign(it), row }); });

    // Where it would land in the sidebar: the place that lights up, how, and what happens there
    function landing(e) {
      const it = T.drag.now, at = e.target.closest ? e.target : e.target.parentElement;
      if (!it || !['chat', 'folder', 'note'].includes(it.type)) return null;
      const zone = at.closest('.side-section'), id = zone && zone.dataset.sectionId, box = at.closest('.side-folder'), whole = (run) => ({ box: zone, how: 'drop', run });
      if (id === 'pinned') {
        const row = at.closest('.side-section-body > *');
        if (!row) return whole(() => keepPinned(it));
        const after = half(row, e) > 0.5;
        return row === it.row ? null : { box: row, how: after ? 'drop-end' : 'drop-top', run: () => keepPinned(it, row, after) };
      }
      if (it.type === 'folder') {
        const f = folder(it.id), to = box && folder(box.dataset.id), row = at.closest('.folder-row');
        if (!box) return f.parent && ['folders', 'chats'].includes(id) ? whole(() => placeFolder(f, '')) : null;
        if (isWithin(to, f)) return null;
        const y = row && looks.folders === 'Manual' && (e.clientX || e.clientY) ? half(row, e) : 0.5;
        if (y < 0.25 || y > 0.75) return { box: row, how: y > 0.5 ? 'drop-end' : 'drop-top', run: () => placeFolder(f, to.parent, to, y > 0.5) };
        return to.id === f.parent ? null : { box, how: 'drop', run: () => placeFolder(f, to.id) };
      }
      if (it.type === 'note') return box ? { box, how: 'drop', run() { T.library.move(T.library.find(it.id), box.dataset.id); sideChanged(); } } : null;
      const chat = chatOf(it.id), now = chat && chat.parentElement;
      if (!chat) return null;
      if (box) return now.parentElement === box ? null : { box, how: 'drop', run() { box.querySelector('.folder-children').append(chat); fold(box, true); sideChanged(); } };
      return id === 'chats' && now !== rows('chats') ? whole(() => { rows('chats').prepend(chat); sideChanged(); }) : null;
    }
    function keepPinned(it, beside, after) {
      let row = it.type === 'chat' ? chatOf(it.id) : null;
      if (it.type === 'folder') { pinFolder(folder(it.id), true); row = pinnedFolder(it.id); }
      if (it.type === 'note') {
        const pinnedNote = () => rows('pinned').querySelector(`[data-own="${it.id}"]`);
        if (!pinnedNote()) T.library.menu(T.library.find(it.id))().find((one) => one.label === 'Pin to Sidebar').run();
        row = pinnedNote();
      }
      if (!row) return;
      if (beside) beside[after ? 'after' : 'before'](row); else rows('pinned').prepend(row);
      sideChanged();
    }
    ['dragenter', 'dragover'].forEach((type) => side.addEventListener(type, (e) => { const hit = landing(e); lit(hit); if (hit) e.preventDefault(); }));
    side.addEventListener('dragleave', (e) => { if (!side.contains(e.relatedTarget)) lit(); });
    side.addEventListener('drop', (e) => { const hit = landing(e); if (hit) { e.preventDefault(); hit.run(); } });

    // A list whose rows make room while one of them is dragged over it (Sortable, animation 150)
    T.sorter = (list, items, grip, what, done) => {
      let moving = null;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      on(list, 'dragstart', grip, (hit, e) => {
        moving = hit.closest(items);
        T.drag.start(e, { row: moving, ...what(moving) });
        const it = moving;
        requestAnimationFrame(() => { if (moving === it) it.classList.add('sorting'); });
      });
      list.addEventListener('dragover', (e) => {
        if (!moving) return;
        e.preventDefault();
        const to = e.target.closest && e.target.closest(items);
        if (!to || to === moving || to.parentElement !== moving.parentElement || to.getAnimations().length) return;
        const a = moving.getBoundingClientRect(), b = to.getBoundingClientRect(), flat = Math.abs(a.left - b.left) > Math.abs(a.top - b.top);
        const past = flat ? e.clientX - b.left - b.width / 2 : e.clientY - b.top - b.height / 2, later = !!(moving.compareDocumentPosition(to) & 4);
        if ((e.clientX || e.clientY) && (later ? past < 0 : past > 0)) return;
        const all = [...moving.parentElement.children], was = all.map((row) => row.getBoundingClientRect());
        to[later ? 'after' : 'before'](moving);
        if (!still) all.forEach((row, i) => { const now = row.getBoundingClientRect(), x = was[i].left - now.left, y = was[i].top - now.top; if (x || y) row.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], 150); });
      });
      const over = () => { if (!moving) return; moving = null; done(); T.save(); };
      list.addEventListener('drop', (e) => { if (moving) e.preventDefault(); over(); });
      list.addEventListener('dragend', over);
    };
    T.sorter(side, '.side-section', '.side-head', (box) => ({ type: 'section', id: box.dataset.sectionId }), () => {});
    T.sorter(side.querySelector('.side-pages'), '.side-item', '.side-item', (row) => (row.dataset.page ? pageRow(row) : row.dataset.chat ? { type: 'page', name: 'side-chat', params: {}, href: '/', label: 'New Chat' } : { type: 'section', id: 'search' }), () => {
      const names = Object.fromEntries(Object.entries(ALWAYS).map(([id, name]) => [name, id]));
      looks.pins = [...side.querySelectorAll('.side-pages > .side-item')].map((row) => names[row.id] || row.dataset.page);
      drawPins();
    });

    // Models (Sidebar/PinnedModelList.svelte): those of the workspace are workspace.js's rows, the others and the order are kept here
    const WORK_MODELS = T.store('workspace').items.models, modelRows = () => [...rows('models').children].filter((row) => row.matches('.side-item'));
    looks.base ||= [T.baseModels[0].name];
    looks.models ||= [];
    function drawModels() {
      modelRows().forEach((row) => { if (!row.hasAttribute('data-pin') && !looks.base.includes(textOf(row))) row.remove(); });
      looks.base.filter((name) => !modelRows().some((row) => textOf(row) === name)).forEach((name) => rows('models').append(el(html`<div class="side-item" data-chat="new"><img src="${document.querySelector('.brand-dot img').src}" alt="" class="model-face"> <span class="label">${name}</span></div>`)));
      const now = modelRows(), place = (row) => { const i = looks.models.indexOf(textOf(row)); return i < 0 ? 99 : i; }, sorted = [...now].sort((a, b) => place(a) - place(b));
      if (sorted.some((row, i) => row !== now[i])) rows('models').append(...sorted);
      drawSections();
      grabs();
    }
    // For the model menu of the message box
    T.modelPinned = (name) => { const own = WORK_MODELS.find((it) => it.name === name); return own ? !!own.pinned : looks.base.includes(name); };
    T.pinModel = (name) => {
      const own = WORK_MODELS.find((it) => it.name === name);
      if (own) { own.pinned = !own.pinned; window.dispatchEvent(new Event('tdp:models')); } else toggle(looks.base, name);
      drawModels();
      T.save();
    };
    new MutationObserver(drawModels).observe(rows('models'), { childList: true });
    T.sorter(rows('models'), '.side-item', '.side-item', (row) => ({ type: 'model', id: textOf(row) }), () => { looks.models = modelRows().map(textOf); });
    on(rows('models'), 'click', '.side-item', (row) => T.chatWith(textOf(row)));

    // Shift and a click picks several chats, and a bar above one's name says what to do with them (Sidebar.svelte)
    const chatsNow = () => [...side.querySelectorAll('.side-item[data-days]')], chosen = () => side.querySelectorAll('.side-item.picked');
    const bar = el(html`<div class="flex items-center justify-between gap-1 px-2 py-0.5 text-[0.6875rem] text-base-500 dark:text-base-400" hidden><span role="status"></span><div class="flex items-center gap-0.5">${[['archive', 'Archive', 'Archive selected chats', 'team:archive'], ['delete', 'Delete', 'Delete selected chats', 'p-bin'], ['clear', 'Clear selection', 'Clear selection', 'p-close']].map(([act, tip, label, sign]) => html`<button type="button" class="flex ${act === 'clear' ? 'h-6' : 'size-6'} items-center justify-center rounded-md hover:bg-base-100 hover:text-base-900 dark:hover:bg-base-900 dark:hover:text-base-100" aria-label="${label}" data-tip="${tip}" data-picked="${act}">${icon(sign, 'size-3.5')}</button>`)}</div></div>`);
    document.getElementById('side-user').before(bar);
    let anchor = null;
    function drawPicks() {
      const n = chosen().length;
      chatsNow().forEach((row) => {
        const box = row.querySelector('.pick'), on = row.classList.contains('picked');
        row.draggable = !n;
        if (box) box.remove();
        if (n) row.prepend(el(html`<button type="button" role="checkbox" aria-checked="${String(on)}" aria-label="Select ${textOf(row)}" class="pick flex size-3.5 shrink-0 self-center items-center justify-center rounded border ${on ? 'border-base-900 bg-base-900 text-base-0 dark:border-base-200 dark:bg-base-200 dark:text-base-900' : 'border-base-300 dark:border-base-600'}">${on && icon('check')}</button>`));
      });
      bar.hidden = !n;
      bar.firstElementChild.textContent = `${n} selected`;
      if (!n) anchor = null;
    }
    function pick(row, range) {
      const seen = chatsNow().filter((one) => one.getClientRects().length), at = seen.indexOf(row), from = seen.indexOf(anchor), remove = row.classList.contains('picked');
      if (range && !remove && from >= 0) seen.slice(Math.min(from, at), Math.max(from, at) + 1).forEach((one) => one.classList.add('picked'));
      else row.classList.toggle('picked', !remove);
      if (!range || from < 0) anchor = row;
      drawPicks();
    }
    const unpick = () => { chosen().forEach((row) => row.classList.remove('picked')); drawPicks(); };
    // Before every other click, which would open the chat
    window.addEventListener('click', (e) => {
      const row = e.target.closest && e.target.closest('.side-scroll .side-item[data-days]');
      if (!row || e.target.closest('.chat-actions, input') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.shiftKey && !chosen().length) { anchor = row; return; }
      e.stopPropagation();
      e.preventDefault();
      pick(row, e.shiftKey);
    }, true);
    // Shift must not mark the text between two rows. Without the default the frame doesn't get the keys either
    side.addEventListener('mousedown', (e) => { if (e.shiftKey && e.target.closest('.side-item')) { e.preventDefault(); window.focus(); } });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && chosen().length && !document.querySelector('.modal, .confirm-panel, .tdp-menu:not([hidden])')) { e.preventDefault(); e.stopImmediatePropagation(); unpick(); } }, true);
    on(bar, 'click', '[data-picked]', ({ dataset }) => {
      const some = [...chosen()], n = some.length, all = (act) => { unpick(); some.forEach((row) => window.__tdpChatDo(row, act, null, true)); };
      if (dataset.picked === 'clear') unpick();
      else if (dataset.picked === 'archive') { all('archive'); T.toast(`${n} chats archived.`); }
      else T.confirm(`Delete ${n} chats?`, 'This action cannot be undone. Do you wish to continue?', () => { all('drop'); T.toast(`${n} chats deleted.`); }, null, 'Delete');
    });

    // With Shift held, the row under the mouse has Archive and Delete, or Unpin for a model, in place of its menu
    let hovered = null, shifted = null;
    function quick(row) {
      if (row === shifted) return;
      if (shifted) { shifted.classList.remove('shifted'); shifted.querySelector('.quick')?.remove(); }
      shifted = row;
      if (!row) return;
      row.classList.add('shifted');
      const archived = row.hasAttribute('data-archived') ? 'Unarchive' : 'Archive', put = (act, label, sign) => html`<button type="button" aria-label="${label}" data-tip="${label}" data-quick="${act}">${icon(sign)}</button>`;
      (row.querySelector('.chat-actions') || row).append(el(html`<span class="quick">${row.dataset.days ? html`${put('archive', archived, 'team:archive')}${put('drop', 'Delete', 'p-bin')}` : put('unpin', 'Unpin', 'p-unpin')}</span>`));
    }
    const quickNow = (e) => quick(e.shiftKey && hovered && !chosen().length && !hovered.querySelector('input') ? hovered : null);
    side.addEventListener('mouseover', (e) => { hovered = e.target.closest('.side-item[data-days], [data-section-id="models"] .side-item'); quickNow(e); });
    side.addEventListener('mouseleave', () => { hovered = null; quick(null); });
    ['keydown', 'keyup'].forEach((type) => window.addEventListener(type, (e) => { if (e.key === 'Shift') quickNow(e); }));
    on(side, 'click', '[data-quick]', (button, e) => {
      e.stopPropagation();
      const row = button.closest('.side-item'), was = row.hasAttribute('data-archived');
      quick(null);
      if (button.dataset.quick === 'unpin') { T.pinModel(textOf(row)); return; }
      window.__tdpChatDo(row, button.dataset.quick);
    });

    // Two clicks rename a chat or a folder where it stands
    on(side, 'dblclick', '.side-item[data-days]', (row, e) => { if (!e.shiftKey && !chosen().length && !e.target.closest('.chat-actions, input')) { e.preventDefault(); window.__tdpChatDo(row, 'rename'); } });
    on(side, 'dblclick', '.folder-row .label', (label, e) => {
      e.preventDefault();
      const f = folder(label.closest('.side-folder').dataset.id), row = label.parentElement;
      const input = el(html`<input class="rename min-w-0 flex-1 self-stretch bg-transparent outline-hidden me-10" aria-label="Rename" value="${f.name}">`);
      let done = false;
      const end = (keep) => {
        if (done) return;
        done = true;
        const name = input.value.trim();
        if (keep && name) f.name = name;
        redrawFolder(f);
        sideChanged();
      };
      row.draggable = false;
      label.hidden = true;
      label.after(input);
      input.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.key === 'Enter') end(true); if (ev.key === 'Escape') { ev.preventDefault(); end(false); } });
      input.addEventListener('blur', () => end(true));
      input.focus();
      input.select();
    });

    // The sidebar's width, by its edge
    const edge = el(html`<div id="sidebar-resizer" role="separator" tabindex="0" aria-label="Resize panel" aria-orientation="vertical" aria-valuemin="220" aria-valuemax="480"></div>`);
    const setWidth = (to) => { looks.width = Math.min(480, Math.max(220, to)); document.documentElement.style.setProperty('--sidebar-width', looks.width + 'px'); edge.setAttribute('aria-valuenow', looks.width); T.save(); };
    if (looks.width) setWidth(looks.width); else edge.setAttribute('aria-valuenow', 245);
    document.querySelector('.app').append(edge);
    edge.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const from = e.clientX, was = looks.width || 245, panel = document.querySelector('.sidebar-panel');
      const move = (ev) => setWidth(was + ev.clientX - from);
      edge.setPointerCapture(e.pointerId);
      // The panel's slide, for opening and closing, would lag behind
      panel.style.transition = 'none';
      edge.addEventListener('pointermove', move);
      ['pointerup', 'pointercancel'].forEach((type) => edge.addEventListener(type, () => { edge.removeEventListener('pointermove', move); panel.style.transition = ''; }, { once: true }));
    });
    edge.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setWidth((looks.width || 245) + (e.key === 'ArrowLeft' ? -10 : 10)); } });

    // The heads and the lists that aren't in the page yet. A rebuild brings them along
    side.querySelectorAll('.side-section').forEach((box) => { if (!box.querySelector('.side-head')) box.prepend(el(head(box.dataset.sectionId))); });

    // ── The user menu (layout/Sidebar/UserMenu.svelte) and the status ──
    const me = T.store('places:status', { emoji: '', text: '' });
    let shift = false;
    function pinButton(id) {
      if (!shift) return '';
      const label = looks.pins.includes(id) ? 'Unpin from Sidebar' : 'Pin to Sidebar';
      return `<span class="menu-pin" role="menuitem" tabindex="0" aria-label="${label}" data-tip="${label}" data-act="do:pin:${id}">${icon(looks.pins.includes(id) ? 'p-unpin' : 'p-pin', 'size-3.5').text}</span>`;
    }
    function userMenu(trigger, width) {
      window.__tdpMenus.show('user', trigger, null, {
        width,
        status: () => (me.emoji || me.text) && { emoji: me.emoji || '💬', text: T.esc(me.text) },
        pin: pinButton,
        subs: { sidebar: () => checklist().map((item, i) => html`<button type="button" class="mi" role="menuitemcheckbox" aria-checked="${String(item.on)}" data-act="do:section:${i}"><span class="label">${item.label}</span>${item.on ? icon('check', 'pm-check') : ''}</button>`.text).join('') },
        onAct(act, row) {
          const [what, which] = act.split(':');
          if (what === 'section') {
            checklist()[which].run();
            const on = checklist()[which].on;
            row.setAttribute('aria-checked', on);
            if (on) row.append(el(icon('check', 'pm-check'))); else row.querySelector('.pm-check').remove();
            return true;
          }
          if (what === 'pin') {
            toggle(looks.pins, which);
            drawPins();
            row.outerHTML = pinButton(which);
            T.save();
            return true;
          }
          if (what === 'status') show('status', { emoji: me.emoji, text: me.text });
          else if (what === 'clear-status') { me.emoji = me.text = ''; T.save(); T.toast('Status cleared successfully'); }
          else if (what === 'profile') T.settings('p:Profile');
          else if (what === 'users') T.settings('a:Users');
          else if (what === 'settings') T.settings();
          else if (what === 'page') T.open(which);
          else if (what === 'signout') signOut();
        },
      });
    }
    // Shift shows a pin beside each page, also while the menu is open
    function holdShift(on) {
      if (shift === on) return;
      shift = on;
      document.querySelectorAll('.user-menu [data-act^="do:page:"]').forEach((row) => {
        if (on) row.insertAdjacentHTML('beforeend', pinButton(row.dataset.act.slice(8))); else row.querySelector('.menu-pin').remove();
      });
    }
    window.addEventListener('keydown', (e) => { if (e.key === 'Shift') holdShift(true); });
    window.addEventListener('keyup', (e) => { if (e.key === 'Shift') holdShift(false); });
    window.addEventListener('blur', () => holdShift(false));
    document.getElementById('side-user').addEventListener('click', (e) => userMenu(e.currentTarget, side.offsetWidth - 16));
    document.getElementById('rail-user').addEventListener('click', (e) => userMenu(e.currentTarget, 240));

    const foot = (label, before) => html`<div class="flex justify-end pt-3 text-sm font-normal gap-1.5">${before}<button type="button" class="${BUTTON}" data-save>${label}</button></div>`;
    const inside = (content) => html`<div class="flex flex-col w-full px-4 pb-4 dark:text-base-200">${content}</div>`;

    // layout/Sidebar/UserStatusModal.svelte
    DIALOGS.status = (draft) => {
      const box = dialog('Set your status', 'w-[30rem]', inside(html`
        <div class="text-xs text-base-500 mb-1.5">Status</div>
        <div class="flex items-center px-2.5 py-2 gap-3 border border-base-100/50 dark:border-base-850/50 rounded-xl">
          <button type="button" aria-label="Emoji" class="flex items-center">${draft.emoji || icon('p-smile', 'size-4')}</button>
          <input aria-label="Status" id="status-message" type="text" class="${FIELD}" placeholder="What's on your mind?" autocomplete="off" value="${draft.text}" data-k="text">
          <button type="button" aria-label="Clear">${icon('p-close', 'size-4')}</button>
        </div>${foot('Save')}`), () => {
        if (!draft.text.trim()) { box.querySelector('input').focus(); return; }
        Object.assign(me, { emoji: draft.emoji, text: draft.text.trim() });
        T.closeModal();
        T.toast('Status updated successfully');
        T.save();
      });
      const smile = box.querySelector('[aria-label="Emoji"]');
      const set = (emoji) => { draft.emoji = emoji; fill(smile, emoji || icon('p-smile', 'size-4')); T.save(); };
      smile.addEventListener('click', () => pickEmoji(smile, set));
      box.querySelector('[aria-label="Clear"]').addEventListener('click', () => { box.querySelector('input').value = draft.text = ''; set(''); });
    };

    // layout/Sidebar/ChannelModal.svelte
    const KINDS = { dm: 'Private conversation between selected users', group: 'Collaboration channel where people join as members', '': 'Discussion channel where access is based on groups and permissions' };
    const access = (isPrivate) => (isPrivate ? ['Private', 'Only invited users can access'] : ['Public', 'Accessible to all users']);
    function visibility(draft) {
      const [label, text] = access(draft.private);
      return html`<div class="-mx-1 mt-2.5 mb-1 rounded-xl bg-base-50/60 px-3 py-2 dark:bg-base-0/[0.03]" data-access>
        <button type="button" class="flex h-6 items-center gap-2 rounded-md text-[0.8125rem] font-medium text-base-800 transition hover:text-base-950 dark:text-base-200 dark:hover:text-base-0" aria-haspopup="true">${icon(draft.private ? 'p-lock' : 'p-globe', 'size-3.5 text-base-500 dark:text-base-400')}<span class="sr-only">Visibility</span><span>${label}</span>${icon('down', 'size-3 text-base-400 dark:text-base-500')}</button>
        <p class="mt-0.5 text-xs leading-5 text-base-500 dark:text-base-400">${text}</p></div>`;
    }
    function pickAccess(box, draft) {
      on(box, 'click', '[data-access] button', (button) => T.menu(button, [true, false].map((value) => ({
        label: access(value)[0], icon: value ? 'p-lock' : 'p-globe', on: !!draft.private === value,
        run() { draft.private = value; box.querySelector('[data-access]').replaceWith(el(visibility(draft))); T.save(); },
      })), { align: 'start' }));
    }
    // A group channel has members, the other kind an access list. An open channel's list counts at once, as there
    const nobody = () => ({ open: false, write: false, people: {} });
    const listOf = (draft) => (draft.of ? channels.list[draft.of] : draft).access ||= nobody();
    const partners = (draft) => html`<div class="mt-2.5 mb-1 max-h-60 overflow-y-auto" role="group" aria-label="Users">${(T.stored('places:users').list || []).filter((u) => u.name !== T.me && !u.archived && u.role !== 'pending').map((u) => html`<label class="flex h-7 cursor-pointer items-center gap-2 rounded-lg px-1 text-xs hover:bg-base-50/60 dark:hover:bg-base-800/40"><input type="checkbox" data-partner="${u.name}" ${(draft.with || []).includes(u.name) && T.raw('checked')}>${T.avatar(u.name, 'size-5')}<span class="truncate">${T.who(u.name)}</span></label>`)}</div>`;
    const who = (draft) => (draft.type === 'dm' ? partners(draft) : draft.type ? visibility(draft) : html`<div class="mb-1 mt-2.5">${T.accessControl(listOf(draft))}</div>`);
    T.sharing.channels = { find: (id) => channels.list[id] || open.draft, back: (draft) => show('channel', draft) };
    DIALOGS.channel = (draft) => {
      const old = draft.of, name = html`<div class="flex flex-col w-full mt-2"><label for="channel-name" class="${LABEL}">Channel Name</label><input id="channel-name" class="${FIELD}" type="text" autocomplete="off" maxlength="100" placeholder="new-channel" value="${draft.name}" data-k="name"></div>`;
      const box = dialog(old ? 'Edit Channel' : 'Create Channel', 'w-[42rem]', inside(html`
        ${!old && html`<div class="flex flex-col w-full mt-2 mb-1"><label for="channel-type" class="${LABEL}">Channel Type</label><select id="channel-type" class="${FIELD}" data-k="type"><option value="group">Group Channel</option><option value="dm" ${draft.type === 'dm' && 'selected'}>Direct Message</option><option value="" ${!draft.type && 'selected'}>Channel</option></select></div>`}
        <div class="text-base-300 dark:text-base-700 text-xs" data-kind>${KINDS[draft.type || '']}</div>
        ${name}<div data-who>${who(draft)}</div>
        ${foot(old ? 'Update' : 'Create', old && html`<button type="button" class="${PLAIN}" data-delete>Delete</button>`)}`), () => {
        if (!old && draft.type === 'dm') {
          const people = draft.with || [], key = people.join(', ');
          if (!people.length) { T.toast('Please select at least one user for Direct Message channel.', 'error'); return; }
          T.closeModal();
          if (channels.list[key]) channels.list[key].hidden = false; else channels.list[key] = { dm: true, private: true, people: [...people, T.me], made: 'today', messages: [] };
          fold(section('channels'), true);
          drawChannels();
          T.open('channel', { name: key }, key);
          return;
        }
        const name = (draft.name || '').trim().toLowerCase().replace(/["\\]/g, '').replace(/\s+/g, '-');
        if (!name) { T.toast('Channel name cannot be empty.', 'error'); return; }
        if (name !== old && channels.list[name]) { T.toast('A channel of this name is already there', 'error'); return; }
        T.closeModal();
        if (old) { renameChannel(old, name, draft.private); T.toast('Channel updated successfully'); return; }
        channels.list[name] = { private: draft.type ? !!draft.private : !draft.access.open, ...(!draft.type && { access: draft.access }), people: ['You'], made: 'today', messages: [] };
        fold(section('channels'), true);
        drawChannels();
        T.open('channel', { name }, name);
      });
      pickAccess(box, draft);
      const acts = T.accessActs(() => listOf(draft), (isDrawn) => { if (old) { channels.list[old].private = !listOf(draft).open; drawChannels(); T.toast('Saved'); } if (!isDrawn) drawWho(); T.save(); });
      const drawWho = () => fill(box.querySelector('[data-who]'), who(draft));
      // Whoever comes in is picked in a dialog of its own, which leads back here
      acts.addAccess = () => { const back = { ...draft, access: listOf(draft) }; open.draft = back; T.openAccess('channels', old || '', { direct: true, adding: { q: '', picked: [] }, back }); };
      on(box, 'click', '[data-who] [data-do]', (hit) => { const [name, key] = hit.dataset.do.split(/:(.*)/s); acts[name](key, hit); });
      on(box, 'input', '#channel-type', (field) => { draft.type = field.value; fill(box.querySelector('[data-kind]'), KINDS[field.value]); drawWho(); });
      on(box, 'change', '[data-partner]', (field) => { const list = draft.with ||= []; if (field.checked) list.push(field.dataset.partner); else list.splice(list.indexOf(field.dataset.partner), 1); T.save(); });
      on(box, 'click', '[data-delete]', () => T.confirm('Confirm your action', 'Are you sure you want to delete this channel?', () => deleteChannel(old), () => show('channel', draft)));
    };

    // layout/Sidebar/Folders/FolderModal.svelte
    DIALOGS.folder = (draft) => {
      const old = draft.id && folder(draft.id);
      const box = dialog(old ? 'Edit Folder' : 'Create Folder', 'w-[42rem]', inside(html`
        <div class="flex flex-col w-full mt-1"><label for="folder-name" class="${LABEL}">Folder Name</label><div class="flex items-center gap-2"><button type="button" class="flex size-7 shrink-0 items-center justify-center rounded-full text-base-500 hover:bg-base-50/40 dark:text-base-400 dark:hover:bg-base-800/40" aria-label="Change folder icon" data-tip="Change folder icon">${draft.icon || icon('p-folder', 'size-4')}</button><input id="folder-name" class="${FIELD}" type="text" autocomplete="off" placeholder="Enter folder name" value="${draft.name}" data-k="name"></div></div>
        <div class="my-2"><label for="folder-description" class="${LABEL}">Description</label><textarea placeholder="Enter description" class="${FIELD} resize-none" rows="1" id="folder-description" data-k="description">${draft.description}</textarea></div>
        <div class="my-2"><label for="folder-system-prompt" class="${LABEL}">System Prompt</label><textarea placeholder="Write your model system prompt content here&#10;e.g.) You are Mario from Super Mario Bros, acting as an assistant." class="${FIELD} grow-text resize-none overflow-y-auto" style="max-height: 200px" rows="2" id="folder-system-prompt" data-k="system">${draft.system}</textarea></div>
        <div class="flex justify-between w-full mt-1 items-center"><div id="folder-background-image-label" class="text-xs text-base-500">Folder Background Image</div><button type="button" aria-labelledby="folder-background-image-label folder-background-image-state" class="p-1 px-3 text-xs flex rounded-sm transition" data-picture><span class="ms-2 self-center" id="folder-background-image-state">${draft.picture ? 'Reset' : 'Upload'}</span></button></div>
        ${foot('Save')}`), () => {
        const name = (draft.name || '').trim();
        if (!name) { T.toast('Folder name cannot be empty.', 'error'); return; }
        T.closeModal();
        const f = old || { id: 'folder-' + folders.next, at: folders.next++, parent: draft.parent || '', tab: 'Overview', access: { open: false, write: false, people: {} } };
        Object.assign(f, { name, icon: draft.icon || '', description: draft.description || '', system: draft.system || '', picture: draft.picture || '' });
        if (old) { redrawFolder(f); T.picture.draw(); T.toast('Folder updated successfully'); return; }
        folders.list.push(f);
        addFolder(f);
        fold(section('folders'), true);
        if (f.parent) fold(folderBox(f.parent), true);
        arrange();
        chatsOf(f);
        T.save();
        T.toast('Folder created successfully');
        if (draft.team || draft.chat) window.dispatchEvent(new CustomEvent('tdp:folder', { detail: { folder: f.id, team: draft.team, chat: draft.chat } }));
      });
      if (old) {
        box.querySelector('[data-close]').before(el(T.accessButton('ms-auto me-2')));
        on(box, 'click', '[data-do="access"]', () => T.openAccess('folders', old.id, { back: { ...draft } }));
      }
      const state = box.querySelector('#folder-background-image-state');
      on(box, 'click', '[data-picture]', () => {
        const set = (url) => { draft.picture = url; state.textContent = url ? 'Reset' : 'Upload'; T.save(); };
        if (draft.picture) set(''); else T.picture.choose(set);
      });
      const button = box.querySelector('[aria-label="Change folder icon"]');
      button.addEventListener('click', () => pickEmoji(button, (emoji) => { draft.icon = emoji; fill(button, emoji); T.save(); }));
    };

    // T.newFolder({ team: id }) from a team's page, { chat: draft } from the message box of a new chat: the window
    // says 'tdp:folder' once there is one
    T.newFolder = (draft) => show('folder', draft);
    // A chat that was just started goes into a folder
    T.toFolder = (id, key, text) => {
      const row = side.querySelector(`[data-chat="${key}"]`);
      if (!folder(id)) return;
      if (row) { folderBox(id).querySelector('.folder-children').prepend(row); arrange(); }
      T.tasks.started(id, key, text);
    };

    // ── A folder's page (chat/Placeholder/FolderPlaceholder.svelte), in the first tab ──
    // It stands where a chat does, so the message box stays below it
    const msgs = document.getElementById('messages-container');
    const PRIORITIES = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
    const TABS = ['Overview', 'Tasks', 'Chats', 'Knowledge', 'Library'], tabsNow = () => (folders.tabs || TABS).filter((name) => !['Tasks', 'Library'].includes(name) || T.has(name));
    // The bases of the workspace, whose page starts before this one
    const KNOWLEDGE = T.store('workspace').items.knowledge.map((it) => it.name);
    const openFolder = () => (window.__tdpChat.key().startsWith('folder:') ? folder(window.__tdpChat.key().slice(7)) : null);
    const chatsIn = (f) => [...folderBox(f.id).querySelectorAll(':scope > .folder-children > .side-item:not([data-archived])')].map((row) => ({
      row, key: row.dataset.chat, title: row.querySelector('.label').textContent, days: Number(row.dataset.days || 0), made: Number(row.dataset.made || 0), priority: Number(row.dataset.priority || 0), status: row.dataset.status || 'none', unread: row.classList.contains('unread'), tags: window.__tdpDialogs.tags[row.dataset.chat] || [],
    }));
    const bars = (n) => html`<svg viewBox="0 0 16 16" fill="none" aria-hidden="true" class="shrink-0 size-3.5">${n === 1
      ? T.raw('<rect x="1.5" y="1.5" width="13" height="13" rx="3.5" class="fill-orange-500"></rect><path d="M8 4.75v4" stroke="white" stroke-width="1.75" stroke-linecap="round"></path><circle cx="8" cy="11.25" r="1" fill="white"></circle>')
      : n ? [[2, 10, 4], [6.5, 6.5, 7.5], [11, 3, 11]].map(([x, y, h], i) => html`<rect width="3" rx="1" x="${x}" y="${y}" height="${h}" class="${i < 5 - n ? 'fill-base-600 dark:fill-base-300' : 'fill-base-200 dark:fill-base-700'}"></rect>`)
        : T.raw('<path d="M2.5 8h2M7 8h2M11.5 8h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="text-base-300 dark:text-base-600"></path>')}</svg>`;
    const when = (days) => (days < 1 ? 'Today' : new Date(Date.now() - days * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const QUIET = 'text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300';
    const AREA = 'block w-full resize-none bg-transparent text-[0.8125rem] leading-relaxed text-base-600 outline-hidden placeholder:text-base-400 dark:text-base-300 dark:placeholder:text-base-500';

    function blank(title, text, actions) {
      return html`<div class="flex h-full flex-col items-center justify-center gap-1 px-6 pb-16 text-center"><div class="text-sm text-base-800 dark:text-base-100">${title}</div><div class="text-xs text-base-500 dark:text-base-400">${text}</div>
        ${actions && html`<div class="mt-2 flex items-center gap-3 text-xs">${actions.map(([label, act]) => html`<button type="button" class="${QUIET}" data-do="${act}">${label}</button>`)}</div>`}</div>`;
    }
    function overview(f) {
      const part = (id, label, content) => html`<section><div class="flex h-6 items-center"><h3 class="flex h-full"><button type="button" class="group flex h-full items-center gap-1 text-xs text-base-400 transition-colors duration-100 hover:text-base-500 dark:text-base-500 dark:hover:text-base-400" aria-expanded="${String(!(f.shut || []).includes(id))}" data-shut="${id}"><span>${label}</span><span class="sec-chev flex opacity-0 transition-all duration-100 group-hover:opacity-100 group-focus-visible:opacity-100">${icon('p-chevron', 'size-[0.6875rem]')}</span></button></h3></div>${!(f.shut || []).includes(id) && content}</section>`;
      const link = 'group -mx-2 flex h-7 items-center gap-2 rounded-xl px-2 text-start text-[0.8125rem] text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0 w-full';
      const chats = chatsIn(f), tasks = T.has('Tasks') ? T.tasks.overview(f.id) : [];
      // Its owner and the people it is shared with, the groups, and a link to each team
      const shared = Object.keys(f.access.people).map(T.principal).filter(Boolean), of = (kind) => shared.filter((p) => p.kind === kind).sort((a, b) => a.name.localeCompare(b.name));
      const may = (p) => (f.access.people[p.key] === 'write' ? 'Can edit' : 'Can view'), people = of('person'), groups = of('group'), teams = T.has('Teams') ? of('team') : [];
      const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`, SIGN = 'flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500';
      return html`<div class="h-full overflow-y-auto scrollbar-hover"><div class="w-full px-2.5 text-sm md:px-3.5 pb-12"><div class="grid w-full gap-7 pt-1 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div class="min-w-0">
          <div class="flex items-center gap-3"><button type="button" class="flex size-[1.875rem] shrink-0 items-center justify-center rounded-lg bg-base-1000/[0.035] text-base-500 transition-colors hover:text-base-700 dark:bg-base-0/[0.06] dark:text-base-400 dark:hover:text-base-200" aria-label="Change folder icon" data-tip="Change folder icon" data-do="icon">${f.icon || icon('p-folder', 'shrink-0 size-3.75')}</button><h2 class="min-w-0 truncate text-xl font-medium text-base-900 dark:text-base-0">${f.name}</h2></div>
          <textarea placeholder="Add a short summary…" aria-label="Summary" class="${AREA} grow-text mt-1.5" rows="1" data-field="summary">${f.summary}</textarea>
          <div class="mt-5 flex flex-col gap-4">
            ${part('description', 'Description', html`<textarea placeholder="Add description" aria-label="Description" class="${AREA} grow-text py-1.5" rows="1" data-field="description">${f.description}</textarea>`)}
            ${tasks.length > 0 && part('tasks', 'Tasks', html`<ul role="none" class="py-0.5">${tasks}</ul>`)}
            ${chats.length > 0 && part('chats', 'Chats', html`<ul class="py-0.5">${chats.map((c) => html`<li class="group flex min-h-8 cursor-pointer items-center gap-2 py-[0.375rem] text-start text-[0.8125rem] leading-5 text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0" data-chat="${c.key}"><span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${icon('p-round', 'shrink-0 size-3.5')}</span><button type="button" class="min-w-0 truncate">${c.title}</button></li>`)}</ul>`)}
          </div>
        </div>
        <aside class="flex flex-col gap-4">
          <div><div class="mb-1 text-[0.6875rem] text-base-400 dark:text-base-500">Access</div><button type="button" class="${link}" data-do="share" title="${['You · Owner', ...people.map((p) => `${p.name} · ${may(p)}`)].join('\n')}"><span class="flex -space-x-1.5">${['You', ...people.map((p) => p.name)].map((who) => T.avatar(who, 'size-5 ring-2 ring-base-0 dark:ring-base-900'))}</span><span class="min-w-0 flex-1 truncate text-start">${count(people.length + 1, 'user')}</span></button>
            ${groups.length > 0 && html`<button type="button" class="${link}" data-do="share" title="${groups.map((p) => `${p.name} · ${may(p)}`).join('\n')}"><span class="${SIGN}">${icon('p-members', 'size-3.5')}</span><span class="min-w-0 flex-1 truncate text-start">${count(groups.length, 'group')}</span></button>`}
            ${teams.map((p) => html`<button type="button" class="${link}" data-chat="${p.key}" title="${may(p)}"><span class="${SIGN}">${p.sign ? html`<span class="team-emoji" style="font-size: 0.75rem">${p.sign}</span>` : icon('team', 'size-3.5')}</span><span class="min-w-0 truncate">${p.name}</span></button>`)}</div>
          <div><div class="mb-1 text-[0.6875rem] text-base-400 dark:text-base-500">Go to</div>${T.has('Automations') && html`<button type="button" class="${link}" data-do="automations"><span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${icon('clock', 'size-3.5')}</span>Automations</button>`}<button type="button" class="${link}" data-do="edit"><span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${icon('gear', 'size-3.5')}</span>Edit Folder</button></div>
        </aside></div></div></div>`;
    }
    function searchBar(f, label, buttons) {
      return html`<div class="flex h-8 shrink-0 items-center gap-1 px-3 pb-1"><label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" maxlength="256" aria-label="${label}" placeholder="${label}" autocomplete="off" value="${f.q}" data-search></label><div class="flex shrink-0 items-center gap-1">${buttons}</div></div>`;
    }
    // How the chats of folders show, for all of them (FolderPlaceholder.svelte): a list or a board, and by what
    const lay = folders.look ||= { view: 'List', grouping: 'None', columns: 'Status', rows: 'None', sort: 'Updated', up: false, empty: false, priority: true }, folded = folders.folded ||= {};
    const statuses = (f) => (T.tasks.statusesOf ? [...T.tasks.statusesOf(f.id), { id: 'none', name: 'No status' }] : []);
    const statusSign = (s, cls) => T.tasks.statusIcon(s, cls);
    const tagSlug = (tag) => tag.toLowerCase().replace(/ /g, '_');
    const TAG_DOTS = ['bg-gray-400 dark:bg-gray-500', 'bg-blue-500', 'bg-violet-500', 'bg-pink-500', 'bg-red-500', 'bg-amber-500', 'bg-green-500', 'bg-teal-500'], NO_DOT = 'border border-dashed border-base-400 dark:border-base-500';
    const tagDot = (tag) => TAG_DOTS[new TextEncoder().encode(tagSlug(tag)).reduce((a, b) => a + b, 0) % 8];
    const dot = (cls) => html`<span class="flex size-3.5 shrink-0 items-center justify-center"><span class="size-2 rounded-full ${cls}"></span></span>`;
    const DATES = { Today: 1, 'Last 7 days': 7, 'Last 30 days': 30 };
    const filterOf = (f) => (f.filter ||= { Status: [], Priority: [], Tags: [], Activity: [], Updated: [] });
    const isFiltered = (f) => Object.values(filterOf(f)).some((list) => list.length);
    const valuesOf = (f, c, by) => ({ Status: [statuses(f).some((s) => s.id === c.status) ? c.status : 'none'], Priority: [String(c.priority)], Tags: c.tags.length ? c.tags.map(tagSlug) : ['none'], Activity: [c.unread ? 'unread' : 'idle'], None: ['all'] })[by];
    function groupsOf(f, by) {
      const only = filterOf(f)[by] || [], all = {
        Status: () => statuses(f).map((s) => ({ id: s.id, label: s.name, sign: statusSign(s) })),
        Priority: () => [1, 2, 3, 4, 0].map((n) => ({ id: String(n), label: PRIORITIES[n], sign: bars(n) })),
        Tags: () => [...new Set(chatsIn(f).flatMap((c) => c.tags))].sort((a, b) => a.localeCompare(b)).map((tag) => ({ id: tagSlug(tag), label: tag, sign: dot(tagDot(tag)) })).concat({ id: 'none', label: 'Untagged', sign: dot(NO_DOT) }),
        Activity: () => [{ id: 'unread', label: 'Unread', sign: dot('bg-sky-500') }, { id: 'idle', label: 'Read', sign: dot('border border-base-300 dark:border-base-600') }],
        None: () => [{ id: 'all', label: '' }],
      }[by]();
      return only.length ? all.filter((g) => only.includes(g.id)) : all;
    }
    const canGroup = () => ['Status', 'Priority', 'Tags', 'Activity'].filter((by) => by !== 'Status' || T.tasks.statusesOf);
    const tagsOn = (c, most) => html`<span class="flex min-w-0 items-center gap-1">${c.tags.slice(0, most).map((tag) => html`<span class="inline-flex h-5 min-w-0 max-w-28 items-center gap-1.5 rounded-full border border-base-100/60 ps-2 pe-1.25 text-[0.6875rem] text-base-600 dark:border-base-800/60 dark:text-base-300" title="${tag}"><span class="size-1.5 shrink-0 rounded-full ${tagDot(tag)}"></span><span class="truncate">${tag}</span></span>`)}${c.tags.length > most && html`<span class="inline-flex h-5 shrink-0 items-center rounded-full border border-base-100/60 px-1.5 text-[0.6875rem] text-base-500 dark:border-base-800/60 dark:text-base-400" title="${c.tags.slice(most).join(', ')}">+${c.tags.length - most}</span>`}</span>`;
    function signsOf(f, c) {
      const SIGN = 'flex size-5 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-base-100 dark:hover:bg-base-800', status = statuses(f).find((s) => s.id === c.status) || { name: 'No status' };
      return html`${T.tasks.statusesOf && html`<button type="button" class="${SIGN}" aria-label="Status for ${c.title}: ${status.name}" data-tip="${status.name}" data-status="${c.key}">${statusSign(status)}</button>`}${lay.priority && html`<button type="button" class="${SIGN}" aria-label="Priority for ${c.title}: ${PRIORITIES[c.priority]}" data-priority="${c.key}">${bars(c.priority)}</button>`}`;
    }
    const UNREAD = html`<span class="flex size-3 shrink-0 items-center justify-center"><span class="size-1.5 rounded-full bg-sky-500" role="status" aria-label="Unread" title="Unread"></span></span>`;
    const inkOf = (c) => (c.unread ? 'text-base-900 dark:text-base-0' : 'text-base-700 dark:text-base-200');
    const chatLine = (f, c) => html`<li data-folder-item draggable="true" class="group flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 transition-colors hover:bg-base-50 focus-within:bg-base-50 dark:hover:bg-base-850/50 dark:focus-within:bg-base-850/50" data-chat="${c.key}">
      <div class="flex shrink-0 items-center gap-1"><div class="flex items-center gap-0.5">${signsOf(f, c)}</div>${c.unread && UNREAD}</div>
      <div class="flex min-w-0 flex-1 items-center gap-2"><button type="button" class="min-w-0 shrink truncate rounded text-[0.8125rem] leading-5 outline-none focus-visible:underline ${inkOf(c)}">${c.title}</button></div>
      <div class="ms-2 flex shrink-0 items-center gap-3"><div class="hidden @md:flex">${tagsOn(c, 2)}</div><span class="avatar folder-face"></span><time class="hidden w-14 shrink-0 text-end text-[0.6875rem] tabular-nums text-base-400 @lg:block dark:text-base-500" title="Created">${when(c.made)}</time><div class="relative flex w-14 shrink-0 items-center justify-end"><time class="folder-date w-14 text-end text-[0.6875rem] tabular-nums text-base-400 dark:text-base-500" title="Updated">${when(c.days)}</time><button type="button" class="folder-more hover-reveal absolute inset-y-0 end-0 flex size-5 items-center justify-center rounded-md text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-0" aria-label="More" data-row-menu="${c.key}">${icon('dots', 'size-3.5')}</button></div></div>
    </li>`;
    // chat/Placeholder/FolderBoard.svelte
    const chatCard = (f, c) => html`<article data-folder-item draggable="${String([lay.columns, lay.rows].some((by) => by === 'Status' || by === 'Priority'))}" class="group cursor-pointer rounded-xl border border-base-1000/[0.06] bg-base-0 px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-base-1000/[0.09] dark:border-base-0/[0.06] dark:bg-base-900 dark:hover:border-base-0/[0.09]" data-chat="${c.key}">
      <div class="flex items-start gap-1.5"><div class="-ms-0.5 flex shrink-0 items-center gap-0.5">${signsOf(f, c)}</div>${c.unread && html`<span class="-ms-0.5 flex h-5 items-center">${UNREAD}</span>`}<button type="button" class="min-w-0 flex-1 line-clamp-2 text-start text-[0.8125rem] leading-5 outline-none focus-visible:underline ${inkOf(c)}">${c.title}</button></div>
      <div class="relative mt-2 flex min-h-5 items-center gap-2 ${lay.priority && T.tasks.statusesOf ? 'ps-11.5' : 'ps-6'}"><div class="flex min-w-0 flex-1">${tagsOn(c, 1)}</div><span class="avatar folder-face"></span><time class="w-14 text-end text-[0.6875rem] tabular-nums text-base-400 dark:text-base-500">${when(c.days)}</time><div class="absolute inset-y-0 end-0 flex w-14 items-center justify-end bg-base-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-base-900"><button type="button" class="flex size-5 items-center justify-center rounded-md text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-0" aria-label="More" data-row-menu="${c.key}">${icon('dots', 'size-3.5')}</button></div></div>
    </article>`;
    function chatsNowIn(f) {
      const q = (f.q || '').toLowerCase(), only = filterOf(f);
      const by = { Title: (a, b) => b.title.localeCompare(a.title), Priority: (a, b) => (a.priority || 9) - (b.priority || 9) }[lay.sort] || ((a, b) => a.days - b.days);
      return chatsIn(f).filter((c) => c.title.toLowerCase().includes(q) && Object.entries(only).every(([what, list]) => !list.length || (what === 'Updated' ? c.days < DATES[list[0]] : valuesOf(f, c, what).some((v) => list.includes(v))))).sort((a, b) => (lay.up ? -1 : 1) * by(a, b));
    }
    function folderChats(f) {
      const list = chatsNowIn(f), key = (id) => `${f.id}:${lay.view}:${id}`;
      if (!chatsIn(f).length) return blank('No conversations yet', 'Ask anything below to start one.');
      if (!list.length) return blank('No matching conversations', 'Try a different search or remove a filter.', [['Clear filters', 'clear']]);
      if (lay.view === 'Board') return folderBoard(f, list, key);
      return groupsOf(f, lay.grouping).map((g) => {
        const some = list.filter((c) => valuesOf(f, c, lay.grouping).includes(g.id)), shut = folded[key(g.id)];
        if (g.label && !some.length && !lay.empty) return '';
        return html`${g.label && html`<h3 class="sticky top-0 z-[1] mt-1.5 first:mt-0"><button type="button" class="group-header group/header flex h-8 w-full items-center gap-2 rounded-xl ps-2 pe-3 text-start backdrop-blur-md" aria-expanded="${String(!shut)}" aria-label="${shut ? 'Expand' : 'Collapse'} ${g.label}" data-fold-group="${key(g.id)}"><span class="flex size-5 items-center justify-center text-base-400 transition-colors group-hover/header:text-base-700 dark:text-base-500 dark:group-hover/header:text-base-200">${icon('p-chevron', `size-3 transition-transform ${!shut && 'rotate-90'}`)}</span>${g.sign}<span class="text-xs text-base-700 dark:text-base-200">${g.label}</span><span class="text-xs tabular-nums text-base-400 dark:text-base-500">${some.length}</span></button></h3>`}${!shut && html`<ul class="py-0.5">${some.map((c) => chatLine(f, c))}</ul>`}`;
      });
    }
    const CELL = 'bg-base-50/80 dark:bg-base-850/40', OVER = 'bg-base-100 ring-1 ring-base-200 dark:bg-base-850 dark:ring-base-800';
    function folderBoard(f, list, key) {
      const columns = groupsOf(f, lay.columns), rows = lay.rows !== 'None' && lay.rows !== lay.columns && groupsOf(f, lay.rows), moves = lay.columns === 'Status';
      const inside = (g) => list.filter((c) => valuesOf(f, c, lay.columns).includes(g.id)), at = (g) => key(lay.columns + ':' + g.id), shut = (g) => folded[at(g)] ?? !inside(g).length;
      const count = (n) => html`<span class="text-xs tabular-nums text-base-400 dark:text-base-500">${n}</span>`;
      const head = (g) => (shut(g)
        ? html`<button type="button" class="flex w-full flex-col items-center gap-2 py-3" aria-expanded="false" aria-label="Expand ${g.label}" title="${g.label}" data-fold-column="${at(g)}" data-to="open">${g.sign}<span class="text-xs text-base-700 [writing-mode:vertical-rl] dark:text-base-200">${g.label}</span>${count(inside(g).length)}</button>`
        : html`<header class="flex h-9 shrink-0 items-center gap-2 px-3 ${moves ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}" role="button" tabindex="0" aria-expanded="true" aria-label="Collapse ${g.label}" data-fold-column="${at(g)}" data-to="shut" draggable="${String(moves)}">${g.sign}<span class="min-w-0 truncate text-xs text-base-700 dark:text-base-200">${g.label}</span>${count(inside(g).length)}</header>`);
      const add = moves && T.tasks.openStatuses && html`<button type="button" class="flex h-9 w-36 shrink-0 items-center gap-1.5 rounded-2xl px-3 text-xs text-base-400 transition-colors hover:bg-base-50 hover:text-base-700 dark:text-base-500 dark:hover:bg-base-850/40 dark:hover:text-base-200" data-do="statuses">${icon('p-plus', 'size-3')}Add status</button>`;
      if (!rows) return html`<div class="scrollbar-hidden flex h-full min-h-0 gap-2 overflow-x-auto px-3 pt-1 pb-2" role="region" aria-label="Conversation board" data-board>${columns.map((g) => html`<section class="flex min-h-0 flex-col rounded-2xl transition-colors ${shut(g) ? 'w-10 shrink-0' : 'w-72 shrink-0'} ${CELL}" aria-label="${g.label}" data-column="${g.id}" data-cell="${g.id}">${head(g)}${!shut(g) && html`<div class="scrollbar-hidden min-h-0 flex-1 space-y-1.5 overflow-y-auto px-1.5 pb-1.5">${inside(g).map((c) => chatCard(f, c))}${!inside(g).length && html`<div class="flex h-20 items-center justify-center rounded-xl border border-dashed text-xs text-base-400 transition-colors dark:text-base-500 border-base-200/70 dark:border-base-800">No conversations</div>`}</div>`}</section>`)}${add}</div>`;
      return html`<div class="scrollbar-hidden h-full min-h-0 overflow-auto px-3 pt-1 pb-2" role="region" aria-label="Conversation board" data-board><div class="inline-flex min-w-full flex-col">
        <div class="sticky top-0 z-[2] flex gap-2 bg-base-0/80 pb-1 backdrop-blur-md dark:bg-base-900/80">${columns.map((g) => html`<div class="shrink-0 rounded-2xl ${CELL} ${shut(g) ? 'w-10' : 'w-72'}" role="group" aria-label="${g.label}" data-column="${g.id}">${head(g)}</div>`)}${add}</div>
        ${rows.map((r) => {
          const of = (g) => inside(g).filter((c) => valuesOf(f, c, lay.rows).includes(r.id)), n = new Set(columns.flatMap(of).map((c) => c.key)).size, id = key('row:' + r.id);
          return n > 0 && html`<div class="sticky start-0 z-[1] flex h-8 w-fit items-center gap-2 pe-3"><button type="button" class="flex size-5 items-center justify-center rounded-md text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-200" aria-expanded="${String(!folded[id])}" aria-label="${folded[id] ? 'Expand' : 'Collapse'} ${r.label}" data-fold-group="${id}">${icon('p-chevron', `size-3 transition-transform ${!folded[id] && 'rotate-90'}`)}</button>${r.sign}<span class="text-xs text-base-700 dark:text-base-200">${r.label}</span>${count(n)}</div>
            ${!folded[id] && html`<div class="flex gap-2 pb-2">${columns.map((g) => html`<div role="group" aria-label="${g.label} · ${r.label}" class="shrink-0 space-y-1.5 rounded-2xl p-1.5 transition-colors ${shut(g) ? 'w-10 text-center' : 'w-72'} ${CELL}" data-cell="${g.id}" data-row="${r.id}">${shut(g) ? html`<div class="flex h-10 items-center justify-center text-xs tabular-nums text-base-400 dark:text-base-500">${of(g).length || ''}</div>` : of(g).length ? of(g).map((c) => chatCard(f, c)) : html`<div class="h-10"></div>`}</div>`)}</div>`}`;
        })}
      </div></div>`;
    }
    // What the filter leaves, as chips below the search
    const FACETS = ['Status', 'Priority', 'Tags', 'Activity', 'Updated'];
    const facetIcon = (what) => (what === 'Status' ? dot('border-[1.5px] border-current') : what === 'Priority' ? bars(3) : what === 'Activity' ? dot('bg-current') : icon(what === 'Tags' ? 'n-tag' : 'calendar', 'size-3.5'));
    const facetOptions = (f, what) => (what === 'Updated' ? Object.keys(DATES).map((label) => ({ id: label, label })) : groupsOf({ id: f.id, filter: { Status: [], Priority: [], Tags: [], Activity: [], Updated: [] } }, what));
    function filterChips(f) {
      return isFiltered(f) && html`<div class="flex shrink-0 flex-wrap items-center gap-1 px-2.5 pb-1.5 md:px-3.5">${Object.entries(filterOf(f)).filter(([, list]) => list.length).map(([what, list]) => {
        const some = facetOptions(f, what).filter((o) => list.includes(o.id));
        return html`<div class="inline-flex h-6 max-w-full items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-xs dark:border-base-850 dark:bg-base-850/50"><span class="flex h-full items-center gap-1.5 ps-2 pe-1.5 text-base-500 dark:text-base-400">${facetIcon(what)}${what}</span><span class="flex h-full items-center px-1 text-base-400 dark:text-base-500">${list.length > 1 ? 'is any of' : 'is'}</span><button type="button" class="flex h-full min-w-0 items-center gap-1.5 px-1.5 text-base-700 transition-colors hover:bg-base-100 dark:text-base-200 dark:hover:bg-base-800" data-do="filter">${some.slice(0, 3).map((o) => o.sign || '')}<span class="truncate">${some.length > 2 ? `${some.length} selected` : some.map((o) => o.label).join(', ')}</span></button><button type="button" class="flex h-full w-6 shrink-0 items-center justify-center border-s border-base-100 text-base-400 transition-colors hover:bg-base-100 hover:text-base-700 dark:border-base-850 dark:hover:bg-base-800 dark:hover:text-base-200" aria-label="Remove filter" data-unfilter="${what}">${icon('p-close', 'size-3')}</button></div>`;
      })}<button type="button" class="flex size-5 items-center justify-center rounded-full text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Clear filters" title="Clear filters" data-do="clear">${icon('p-close', 'size-3')}</button></div>`;
    }
    function folderKnowledge(f) {
      const q = (f.q || '').toLowerCase(), list = (f.knowledge || []).filter((name) => name.toLowerCase().includes(q));
      if (!(f.knowledge || []).length) return blank('No knowledge yet', 'Add knowledge bases, notes, or files. New chats in this folder can use them.', [['Add knowledge', 'knowledge'], ['Upload Files', 'files']]);
      return html`<ul class="py-0.5">${list.map((name) => html`<li class="group flex items-center gap-2 rounded-xl px-3 py-1.5 text-[0.8125rem] leading-5 text-base-700 hover:bg-base-50 dark:text-base-200 dark:hover:bg-base-850/50"><span class="text-base-400 dark:text-base-500">${icon(KNOWLEDGE.includes(name) ? 'p-folder' : 'p-clip', 'size-3.5')}</span><span class="min-w-0 flex-1 truncate">${name}</span><button type="button" class="hover-reveal flex size-5 items-center justify-center text-base-400 hover:text-base-700 dark:hover:text-base-0" aria-label="Remove ${name}" data-remove="${name}">${icon('p-close', 'size-3.5')}</button></li>`)}</ul>`;
    }
    const lists = { Chats: folderChats, Knowledge: folderKnowledge, Library: folderLibrary };
    // FolderLibrary.svelte: the rows of the Library, each with the sign of its kind
    function folderLibrary(f) {
      const list = T.library.items(f.id), groups = new Map();
      if (!list.length) return blank('Nothing here yet', 'Notes, canvases and artifacts in this folder will show up here.');
      list.forEach((it) => groups.set(T.library.groupOf(it.at), [...groups.get(T.library.groupOf(it.at)) || [], it]));
      return [...groups].map(([name, some]) => html`<div class="w-full px-2 pb-1 text-xs text-base-500 dark:text-base-500">${name}</div><ul class="mb-3 flex flex-col gap-y-0.5" aria-label="${name}">${some.map(T.library.row)}</ul>`);
    }
    function folderPage(f) {
      const shown = tabsNow().filter((name) => !(f.hide || []).includes(name)), tab = shown.includes(f.tab) ? f.tab : shown[0];
      const knobs = {
        Chats: () => searchBar(f, 'Search Chats', html`<button type="button" class="${ROUND}" aria-label="Filter" data-tip="Filter" data-do="filter">${icon('filter', 'size-3.75')}${isFiltered(f) && html`<span class="absolute -top-0.5 -end-0.5 size-1.5 rounded-full bg-sky-500"></span>`}</button><button type="button" class="${ROUND}" aria-label="Display options" data-tip="Display options" data-do="display">${icon('p-knobs', 'size-3.75')}</button>`),
        Knowledge: () => searchBar(f, 'Search Knowledge', html`<button type="button" class="${ROUND}" aria-label="Add knowledge" data-tip="Add knowledge" data-do="knowledge">${icon('p-plus', 'size-3.5')}</button>`),
      }[tab];
      return html`<div class="owui folder-view h-full"><section class="folder-workspace flex h-full min-h-0 min-w-0 w-full flex-col text-start text-base-600 @container dark:text-base-300" aria-label="Folder">
        <div class="flex shrink-0 items-center gap-1 px-1.5 pb-0.5 md:px-2.5">
          <div role="tablist" class="flex min-w-0 items-center gap-0.5 overflow-x-auto py-1 text-sm font-normal scrollbar-none select-none md:gap-1" aria-label="Folder">${shown.map((name) => html`<button type="button" role="tab" aria-selected="${String(name === tab)}" class="inline-flex min-w-fit items-center px-1 transition ${name === tab ? 'text-base-900 dark:text-base-100' : 'text-base-300 hover:text-base-700 dark:text-base-600 dark:hover:text-base-0'}" data-tab="${name}" draggable="true">${name}</button>`)}</div>
          <button type="button" class="flex size-5 shrink-0 items-center justify-center text-base-300 transition hover:text-base-700 aria-expanded:text-base-700 dark:text-base-600 dark:hover:text-base-0 dark:aria-expanded:text-base-0" aria-label="Tabs" data-tip="Tabs" data-do="tabs">${icon('dots', 'size-3.5')}</button>
        </div>
        ${knobs && knobs()}${tab === 'Chats' && filterChips(f)}
        <div class="min-h-0 min-w-0 flex-1 overflow-hidden">${tab === 'Overview' ? overview(f) : tab === 'Tasks' ? T.tasks.view('folder:' + f.id) : tab === 'Chats' && lay.view === 'Board' && chatsNowIn(f).length ? folderChats(f) : html`<div class="folder-list scrollbar-hidden h-full min-h-0 min-w-0 overflow-y-auto px-3 pb-6 @container" ${tab === 'Knowledge' && T.raw('data-file-drop-target')}>${lists[tab](f)}</div>`}</div>
      </section></div>`;
    }
    // The page as it is now, and what the tab says of it
    function drawFolder(f) {
      const view = msgs.querySelector('.folder-view');
      if (view) {
        const now = el(folderPage(f)), was = view.querySelector('[data-board], .folder-list'), at = was && [was.scrollLeft, was.scrollTop];
        view.replaceWith(now);
        const next = now.querySelector('[data-board], .folder-list');
        if (at && next) [next.scrollLeft, next.scrollTop] = at;
      }
      folderTab(f);
      T.save();
    }
    function folderTab(f) {
      const tab = document.querySelector('.panel-tab:not(.page-tab)'), main = tab.querySelector('.tab-main');
      main.querySelectorAll('.folder-mark, .folder-crumb').forEach((x) => x.remove());
      tab.classList.toggle('in-folder', !!f);
      document.body.classList.toggle('no-composer', !!f && /Tasks|Knowledge|Library/.test(f.tab));
      if (!f) return;
      const tasks = msgs.querySelector('.folder-view [data-tasks]');
      if (tasks) T.tasks.refresh(tasks);
      main.prepend(el(html`<span class="folder-mark">${f.icon || icon('p-folder')}</span>`));
      if (f.tab !== 'Overview') main.append(el(html`<span class="folder-crumb">${icon('right')}${f.tab}</span>`));
    }
    // After a chat moved in or out, or was renamed
    function chatsOf(f) {
      Object.defineProperty(window.__tdpChats, 'folder:' + f.id, { configurable: true, enumerable: true, get: () => (folder(f.id) ? { title: f.name, html: folderPage(f).text } : undefined) });
      if (openFolder() === f) drawFolder(f);
    }
    window.addEventListener('tdp:chat', () => { folderTab(openFolder()); T.picture.draw(); });
    // A folder's picture lies behind its page, in place of the one in Preferences
    T.folderPicture = () => openFolder()?.picture;
    window.addEventListener('tdp:tasks', () => { const f = openFolder(); if (f && msgs.querySelector('.folder-view') && !msgs.querySelector('.folder-view [data-tasks]')) drawFolder(f); });
    // What is sent from a folder's page starts a chat in it, and so does a new chat with a folder picked below its box
    const send = window.__tdpChat.send;
    window.__tdpChat.send = (text, opts = {}) => {
      const f = openFolder();
      if (f) {
        const key = window.__tdpChat.start(text || opts.title);
        T.toFolder(f.id, key, text);
        window.__tdpOpenChat(key);
      }
      send(text, opts);
      if (!f && opts.folder) T.toFolder(opts.folder, window.__tdpChat.key(), text);
    };
    // The tab's own menu is the folder's then
    document.getElementById('chat-context-menu-button').addEventListener('click', (e) => {
      const f = openFolder();
      if (f) { e.stopImmediatePropagation(); folderMenu(e.currentTarget, f); }
    }, true);

    const files = el(html`<input type="file" multiple hidden>`);
    // Settings > Features > Folder Max File Count
    function store(f, names) {
      const max = Number(T.pref('Chats/Folder Max File Count', '', 'a:Features')) || 0, all = [...(f.knowledge || []), ...names.filter((name) => !(f.knowledge || []).includes(name))];
      if (max && all.length > max) T.toast(`Maximum number of files per folder is ${max}.`, 'error');
      f.knowledge = max ? all.slice(0, Math.max(max, (f.knowledge || []).length)) : all;
      drawFolder(f);
    }
    files.addEventListener('change', () => { const f = openFolder(); if (f) store(f, [...files.files].map((file) => file.name)); files.value = ''; });
    const again = (f, change) => () => { change(); drawFolder(f); return false; };
    const ACTS = {
      icon: (f, button) => pickEmoji(button, (emoji) => { f.icon = emoji; redrawFolder(f); }),
      share: (f) => T.openAccess('folders', f.id),
      edit: (f) => show('folder', { id: f.id, name: f.name, icon: f.icon, description: f.description, system: f.system, picture: f.picture }),
      automations: () => T.open('automations'),
      tabs: (f, button) => T.menu(button, tabsNow().filter((name) => name !== 'Overview').map((name) => ({ label: name, on: !(f.hide || []).includes(name), run: again(f, () => { f.hide = f.hide || []; if (f.hide.includes(name) || f.hide.length < tabsNow().length - 1) toggle(f.hide, name); }) })), { align: 'start' }),
      filter: (f) => T.menu(msgs.querySelector('.folder-view [aria-label="Filter"]'), [
        ...FACETS.filter((what) => what !== 'Status' || T.tasks.statusesOf).map((what) => ({ label: what, icon: facetIcon(what), count: filterOf(f)[what].length || undefined, sub: facetOptions(f, what).map((o) => ({
          label: o.label, icon: o.sign, on: filterOf(f)[what].includes(o.id),
          run: again(f, () => { const only = filterOf(f); if (['Activity', 'Updated'].includes(what)) only[what] = only[what].includes(o.id) ? [] : [o.id]; else toggle(only[what], o.id); }),
        })) })),
        ...(isFiltered(f) ? ['-', { label: 'Clear filters', icon: 'p-close', run: () => ACTS.clear(f) }] : []),
      ]),
      statuses: (f) => T.tasks.openStatuses(f.id),
      display: (f, button) => T.menu(button, [
        { title: 'Layout' }, ...[['List', 'n-list'], ['Board', 'n-grid']].map(([label, sign]) => ({ label, icon: sign, on: lay.view === label, run: again(f, () => { lay.view = label; }) })), '-',
        ...(lay.view === 'List' ? [groupMenu(f, 'Grouping', 'grouping', ['None', ...canGroup()])] : [groupMenu(f, 'Columns', 'columns', canGroup()), groupMenu(f, 'Rows', 'rows', ['None', ...canGroup()].filter((by) => by !== lay.columns))]),
        { label: 'Ordering', value: lay.sort, sub: [...['Updated', 'Title', 'Priority'].map((label) => ({ label, on: lay.sort === label, run: again(f, () => { lay.sort = label; lay.up = label === 'Title'; }) })), '-', ...[['Ascending', true], ['Descending', false]].map(([label, up]) => ({ label, on: lay.up === up, run: again(f, () => { lay.up = up; }) }))] },
        ...(lay.view === 'List' && lay.grouping !== 'None' ? [{ label: 'Show empty groups', on: lay.empty, run: again(f, () => { lay.empty = !lay.empty; }) }] : []),
        { label: 'Show priority', on: lay.priority, run: again(f, () => { lay.priority = !lay.priority; }) },
      ], { cls: 'w-52' }),
      clear: (f) => { f.q = ''; delete f.filter; drawFolder(f); },
      knowledge: (f, button) => T.menu(button, [{ label: 'Upload Files', icon: 'p-clip', run: () => files.click() }, '-', ...KNOWLEDGE.map((name) => ({ label: name, icon: 'p-folder', on: (f.knowledge || []).includes(name), run: again(f, () => { f.knowledge = f.knowledge || []; toggle(f.knowledge, name); }) }))]),
      files: () => files.click(),
    };
    const groupMenu = (f, label, key, choices) => ({ label, value: lay[key], sub: choices.map((by) => ({ label: by, on: lay[key] === by, run: again(f, () => { lay[key] = by; if (key === 'columns' && lay.rows === by) lay.rows = 'None'; }) })) });
    const inFolder = (type, selector, run) => on(msgs, type, `.folder-view ${selector}`, (hit, e) => { const f = openFolder(); if (f) run(f, hit, e); });
    inFolder('click', '[data-tab]', (f, tab) => { f.tab = tab.dataset.tab; f.q = ''; drawFolder(f); });
    inFolder('click', '[data-do]', (f, button) => ACTS[button.dataset.do](f, button));
    inFolder('click', '[data-shut]', (f, button) => { f.shut = f.shut || []; toggle(f.shut, button.dataset.shut); drawFolder(f); });
    inFolder('click', '[data-remove]', (f, button) => { toggle(f.knowledge, button.dataset.remove); drawFolder(f); });
    inFolder('input', '[data-field]', (f, field) => { f[field.dataset.field] = field.value; T.save(); });
    inFolder('input', '[data-search]', (f, field) => {
      f.q = field.value;
      const at = field.selectionStart;
      drawFolder(f);
      const now = msgs.querySelector('.folder-view [data-search]');
      now.focus();
      now.setSelectionRange(at, at);
    });
    inFolder('click', '[data-unfilter]', (f, button) => { filterOf(f)[button.dataset.unfilter] = []; drawFolder(f); });
    inFolder('click', '[data-fold-group]', (f, button) => { folded[button.dataset.foldGroup] = !folded[button.dataset.foldGroup]; drawFolder(f); });
    const foldColumn = (f, head) => { folded[head.dataset.foldColumn] = head.dataset.to === 'shut'; drawFolder(f); };
    inFolder('click', '[data-fold-column]', foldColumn);
    inFolder('keydown', 'header[data-fold-column]', (f, head, e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); foldColumn(f, head); } });

    // A row can go into the message box or another folder, and a tab of the folder to another place
    on(msgs, 'dragstart', 'li[data-folder-item]', (row, e) => T.drag.start(e, { type: 'chat', id: row.dataset.chat, label: textOf(chatOf(row.dataset.chat)), icon: icon('p-round', 'size-3.5'), row }));
    T.sorter(msgs, '.folder-view [data-tab]', '.folder-view [data-tab]', (tab) => ({ type: 'section', id: tab.dataset.tab }), () => {
      const now = [...msgs.querySelectorAll('.folder-view [data-tab]')].map((tab) => tab.dataset.tab);
      // Those that are hidden or switched off keep their places
      folders.tabs = (folders.tabs || TABS).map((name) => (now.includes(name) ? null : name));
      folders.tabs = folders.tabs.map((name) => name || now.shift());
    });
    // The board: a card goes into another column or row, and a column of statuses by its head
    let card = null, column = '';
    const change = (cell) => [[lay.columns, cell.dataset.cell], [lay.rows, cell.dataset.row]].filter(([by, id]) => id !== undefined && ['Status', 'Priority'].includes(by));
    const hovers = (cell) => msgs.querySelectorAll('[data-cell]').forEach((one) => { OVER.split(' ').forEach((c) => one.classList.toggle(c, one === cell)); CELL.split(' ').forEach((c) => one.classList.toggle(c, one !== cell)); });
    inFolder('dragstart', 'article[data-folder-item]', (f, hit, e) => { card = hit; e.dataTransfer.setData('text/plain', hit.dataset.chat); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => hit.classList.add('opacity-40')); });
    inFolder('dragstart', 'header[data-fold-column]', (f, hit, e) => { column = hit.closest('[data-column]').dataset.column; e.dataTransfer.setData('text/plain', column); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => hit.closest('[data-column]').classList.add('opacity-40')); });
    inFolder('dragover', '[data-cell], [data-column]', (f, hit, e) => {
      if (column) {
        e.preventDefault();
        const from = msgs.querySelector(`[data-column="${column}"]`);
        if (hit.dataset.column && hit !== from) hit[from.compareDocumentPosition(hit) & 4 ? 'after' : 'before'](from);
      } else if (card && hit.dataset.cell !== undefined && change(hit).length) { e.preventDefault(); hovers(hit); }
    });
    msgs.addEventListener('drop', (e) => {
      const cell = e.target.closest('.folder-view [data-cell]'), f = openFolder();
      if (column) { e.preventDefault(); return; }
      if (!card || !cell || !f) return;
      e.preventDefault();
      const row = chatOf(card.dataset.chat);
      change(cell).forEach(([by, id]) => { row.dataset[by.toLowerCase()] = id; });
      card = null;
      drawFolder(f);
    });
    const boardOver = () => {
      const f = openFolder(), moved = column;
      card = null;
      column = '';
      msgs.querySelectorAll('article.opacity-40').forEach((one) => one.classList.remove('opacity-40'));
      if (moved && f) {
        const now = [...msgs.querySelectorAll('[data-column]')].map((one) => one.dataset.column).filter((id) => id !== 'none'), all = statuses(f).filter((s) => s.id !== 'none'), queue = [...now];
        // Those the filter leaves out keep their places
        f.statuses = all.map((s) => { const id = now.includes(s.id) ? queue.shift() : s.id; return all.find((one) => one.id === id); });
        drawFolder(f);
      } else if (f) hovers(null);
    };
    msgs.addEventListener('dragend', boardOver);
    msgs.addEventListener('drop', () => { if (column) boardOver(); });
    // Files dropped on Knowledge are the folder's, not the message box's (FolderKnowledge.svelte)
    const shelf = (e) => (e.dataTransfer && e.dataTransfer.types.includes('Files') && e.target.closest && e.target.closest('.folder-view [data-file-drop-target]'));
    msgs.addEventListener('dragover', (e) => { const at = shelf(e); if (at) { e.preventDefault(); e.stopPropagation(); T.cover(at.getBoundingClientRect(), 'box-upload-tray', 'Drop to upload'); } });
    msgs.addEventListener('drop', (e) => { const f = shelf(e) && openFolder(); if (f) { e.preventDefault(); T.cover(); store(f, [...e.dataTransfer.files].map((file) => file.name)); } });
    msgs.addEventListener('click', (e) => {
      const row = e.target.closest('.folder-view [data-library-item]');
      if (!row) return;
      e.preventDefault();
      const it = T.library.find(row.dataset.id), button = e.target.closest('[data-more]');
      if (button) T.menu(button, T.library.menu(it, { remove: () => T.library.remove(it, () => drawFolder(openFolder())) })); else if (!e.target.closest('[data-tags]')) T.library.open(it);
    });
    // Before the row itself, which opens the chat
    msgs.addEventListener('click', (e) => {
      const button = e.target.closest('.folder-view :is([data-priority], [data-status], [data-row-menu])');
      if (!button) return;
      e.stopPropagation();
      const f = openFolder(), row = folderBox(f.id).querySelector(`[data-chat="${button.dataset.priority || button.dataset.status || button.dataset.rowMenu}"]`);
      if (button.dataset.rowMenu) { window.__tdpChatMenu(button, row); return; }
      if (button.dataset.status) {
        T.menu(button, [...statuses(f).map((s) => ({ label: s.name, icon: statusSign(s), on: (row.dataset.status || 'none') === s.id, run: again(f, () => { row.dataset.status = s.id; }) })), ...(T.tasks.openStatuses ? ['-', { label: 'Edit statuses…', icon: 'p-edit', run: () => T.tasks.openStatuses(f.id) }] : [])], { align: 'start', cls: 'w-44' });
        return;
      }
      T.menu(button, PRIORITIES.map((label, i) => ({ label, icon: bars(i), on: Number(row.dataset.priority || 0) === i, run: again(f, () => { row.dataset.priority = i; }) })), { align: 'start' });
    }, true);

    // ── Channels (channel/Channel.svelte), each a page tab of its own ──
    const MODEL = 'Preview Model';
    let made = 0;
    const said = (who, t, hm, text, more) => Object.assign({ id: ++made, who, t, hm, text, reacts: [], thread: [] }, more);
    // Today's messages were written so many minutes ago, whatever the time is
    const ago = (minutes) => { const at = new Date(Date.now() - minutes * 6e4), two = (n) => String(n).padStart(2, '0'); return [at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), two(at.getHours()) + ':' + two(at.getMinutes())]; };
    const channels = T.store('places:channels', {
      next: 100,
      list: {
        general: {
          unread: 3, people: [], typing: said('Mia Chen', ...ago(0), 'Shipping it after lunch 🚀'),
          messages: [
            said('Mia Chen', ...ago(95), 'The new version of <strong>Koi Pond</strong> just landed in the gallery 🎏', { reacts: [{ e: '👍', n: 3, mine: true }, { e: '🎨', n: 2 }] }),
            said('Mia Chen', ...ago(94), 'Light keeps the pond-water gradient, Dark runs the canvas.'),
            said('Jonas Weber', ...ago(88), 'Looks great. Does the canvas follow the theme hue now?', { last: '50 minutes ago', thread: [
              said('Mia Chen', ...ago(85), 'It does. Twelve of the gallery animations pick up the accent now.'),
              said('You', ...ago(82), 'And they recolor live while you drag the hue slider.'),
              said('Priya Nair', ...ago(50), 'Even Light gets its own palette ✨'),
            ] }),
            said('You', ...ago(70), '<span class="ch-mention">@Preview Model</span> suggest an accent for a teal palette?'),
            said(MODEL, ...ago(70), 'Try a warm coral around <code>oklch(0.72 0.14 30)</code>: it sits across the wheel from teal and stays readable in every mode.'),
            said('Jonas Weber', ...ago(60), 'Pinning the release checklist: palette, dark pass, light-mode contrast, submit.', { pinned: true }),
          ],
        },
        design: { people: ['Jonas Weber', 'Mia Chen', 'You'], messages: [
          said('Jonas Weber', ...ago(190), 'Sidebar transparency or opaque for the new dashboard theme?'),
          said('Mia Chen', ...ago(187), 'Translucent. The frosted glass reads well over the gradient.', { reacts: [{ e: '💯', n: 2 }] }),
        ] },
        'theme-lab': { private: true, people: ['You', 'Mia Chen'], messages: [
          said('You', ...ago(240), 'Private sandbox for experiments before they hit the gallery.'),
          said('Mia Chen', ...ago(232), 'Testing a context-aware sunflower that grows with the chat 🌻'),
        ] },
        'Mia Chen': { dm: true, private: true, people: ['Mia Chen', 'You'], status: ['☕', 'Back at 2'], messages: [
          said('Mia Chen', ...ago(172), 'Do you have five minutes for the teal theme today?'),
          said('You', ...ago(168), 'After three, yes.'),
          said('Mia Chen', ...ago(166), 'Perfect. I put two versions into theme-lab. One is warmer in Light.', { reacts: [{ e: '👍', n: 1, mine: true }] }),
          said('Mia Chen', ...ago(165), 'Tell me which one you would wear for a whole day.'),
        ] },
        'Jonas Weber': { dm: true, private: true, unread: 1, secret: ['Jonas Weber'], people: ['Jonas Weber', 'You'], messages: [
          said('Jonas Weber', ...ago(141), 'The old laptop keeps up with Word Rain. It can stay in the gallery.'),
          said('You', ...ago(139), 'Great, thanks for testing it.'),
          said('Jonas Weber', ...ago(21), 'I started an encrypted chat for the new test server. Its address shouldn’t stay in any history.'),
        ] },
        'Priya Nair, Amara Okafor': { dm: true, private: true, people: ['Priya Nair', 'Amara Okafor', 'You'], messages: [
          said('Priya Nair', ...ago(266), 'Readability check: dates in Light are still too pale for me.'),
          said('Amara Okafor', ...ago(261), 'For me too. The rest is fine, even in the sun.'),
          said('You', ...ago(255), 'I’ll make them darker today and send you both a picture.'),
        ] },
      },
    });
    // From contents.js: older messages come before those of today, in channels that were here and in new ones
    const HOURS = 36e5;
    // dayjs' fromNow(), from a day on
    function since(at) {
      const days = (Date.now() - at) / (24 * HOURS), months = Math.round(days / 30.4), years = Math.round(days / 365);
      return days < 1.5 ? 'a day ago' : days < 25.5 ? `${Math.round(days)} days ago` : days < 45.5 ? 'a month ago' : days < 319.5 ? `${months} months ago` : years < 2 ? 'a year ago' : `${years} years ago`;
    }
    function written(m) {
      const at = new Date();
      at.setDate(at.getDate() - m.days);
      at.setHours(...m.hm.split(':'), 0, 0);
      const thread = (m.thread || []).map(written);
      return Object.assign(said(m.who, m.t, m.hm, window.__tdpDraw.markdown(m.text)), { reacts: m.reacts.map((r) => ({ ...r })), pinned: m.pinned, at: +at, thread, last: thread.length ? since(thread.at(-1).at) : '' });
    }
    if (!channels.ready) {
      channels.ready = true;
      T.contents.channels.forEach(({ name, messages, ...c }) => {
        const own = channels.list[name] || (channels.list[name] = { ...c, private: c.private, messages: [] });
        own.people = c.people;
        own.messages.unshift(...messages.map(written));
      });
      const ids = Object.values(channels.list).flatMap((c) => c.messages.flatMap((m) => [m, ...m.thread]));
      ids.forEach((m, i) => { m.id = i + 1; });
      channels.next = Math.max(channels.next, ids.length + 100);
      Object.values(channels.list).forEach((c) => { if (c.typing) c.typing.id = channels.next++; });
    }
    // utils/index.ts formatDate, and DateSeparator.svelte's day
    const dayOf = (m) => new Date(m.at || Date.now()).toDateString();
    function sentOn(m) {
      const at = new Date(m.at || Date.now()), days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / (24 * HOURS));
      return days < 1 ? '' : days < 2 ? 'Yesterday' : at.toLocaleDateString('en-US', days < 300 ? { month: 'long', day: 'numeric' } : { month: 'long', day: 'numeric', year: 'numeric' });
    }
    const isModel = (who) => who === MODEL || T.models().some((m) => m.name === who);
    const face = (who, size) => (T.apps && T.apps.is(who) ? T.apps.sign(who, size) : isModel(who) ? html`<img class="${size} rounded-full object-cover" alt="" src="${LOGO}">`
      : html`<span class="ch-face ${size} rounded-full" style="background:linear-gradient(135deg, ${T.faces[who] || '#64748b, #94a3b8'})">${who[0]}</span>`);
    const everyone = (c) => c.messages.flatMap((m) => [m, ...m.thread]);
    const byId = (c, id) => everyone(c).find((m) => m.id === Number(id));
    // Everybody and everything that can be called with an @, the longest names first
    const mentions = () => new RegExp(`(^|[\\s>(])(@(?:${[...T.people, ...T.models().map((m) => m.name), ...(T.apps ? T.apps.names() : [])].sort((a, b) => b.length - a.length).map((name) => T.esc(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}))(?![\\w])`, 'g');
    const typed = (text) => T.esc(text.trim()).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>').replace(mentions(), '$1<span class="ch-mention">$2</span>');
    const plainText = (text) => el(html`<div>${T.raw(text.replace(/<br>/g, '\n'))}</div>`).textContent;

    function tools(m, place) {
      const list = place === 'pinned' ? [['pin', 'Unpin', 'p-unpin']] : [
        ['react', 'Add Reaction', 'p-smile'], ['reply', 'Reply', 'p-reply'], ['pin', m.pinned ? 'Unpin' : 'Pin', m.pinned ? 'p-unpin' : 'p-pin'],
        place === 'main' && ['thread', 'Reply in Thread', 'p-thread'], ['edit', 'Edit', 'p-pencil'], ['delete', 'Delete', 'p-bin'],
      ].filter(Boolean);
      return html`<div class="absolute end-1 -top-3"><div class="hover-reveal absolute end-0 top-0 z-20 flex w-max gap-1 rounded-lg bg-base-0 dark:bg-base-850 shadow-md p-0.5 border border-base-100/30 dark:border-base-850/30">${list.map(([act, label, name]) => html`<button type="button" class="hover:bg-base-100 dark:hover:bg-base-800 transition rounded-lg p-1" aria-label="${label}" data-tip="${label}" ${act === 'react' && T.raw('aria-haspopup="true"')} data-act="${act}">${icon(name, 'size-4')}</button>`)}</div></div>`;
    }
    // Messages/Message.svelte. Someone's next message goes on under the first
    function message(c, m, before, place) {
      const first = !before || before.who !== m.who || m.reply || m.pinned || place === 'pinned', quoted = m.reply ? byId(c, m.reply) : null;
      return html`<div class="ch-message flex flex-col justify-between w-full max-w-full mx-auto group hover:bg-base-300/5 dark:hover:bg-base-700/5 relative ${place === 'pinned' ? 'rounded-xl px-2' : 'px-4'} ${m.pinned && place !== 'pinned' ? 'bg-yellow-100/20 dark:bg-yellow-100/5' : ''} ${c.reply === m.id && 'bg-blue-100/20 dark:bg-blue-100/5'} ${first && 'pt-2.5 pb-0.5'}" data-id="${m.id}">
        ${m.id !== c.edit && tools(m, place)}
        ${m.pinned && html`<div class="flex mb-0.5"><div class="ms-9 flex items-center gap-1 text-[0.6875rem] leading-4">${icon('p-pin', 'size-3 text-yellow-500 dark:text-yellow-300')}<span class="text-base-500">Pinned</span></div></div>`}
        ${quoted && html`<div class="relative text-xs mb-1"><div class="absolute h-3 w-6 start-3 top-2 rounded-ss-lg border-t-[1.5px] border-s-[1.5px] border-base-200 dark:border-base-700 z-0"></div><button type="button" class="ms-9 flex min-w-0 max-w-[calc(100%-2.25rem)] items-center gap-1.5 relative z-0" data-act="goto" data-to="${quoted.id}">${face(quoted.who, 'size-4')}<span class="shrink-0 whitespace-nowrap">${quoted.who}</span><span class="min-w-0 truncate text-base-500 dark:text-base-400">${plainText(quoted.text)}</span></button></div>`}
        <div class="flex w-full">
          <div class="w-6 shrink-0">${first ? html`<div class="mt-0.5">${face(m.who, 'size-6')}</div>` : html`<div class="-mx-1 mt-1 translate-y-px flex items-center justify-center text-[0.6875rem] leading-4 tabular-nums hover-reveal text-base-500 dark:text-base-400">${m.hm}</div>`}</div>
          <div class="flex-auto w-0 ps-3">
            ${first ? html`<h3 class="flex min-w-0 items-baseline gap-1.5 leading-5"><div class="min-w-0 truncate text-[0.8125rem] font-medium text-base-900 dark:text-base-100">${T.who(m.who)}</div>${m.app && html`<span class="text-[0.65rem] text-base-500">App</span>`}<div class="shrink-0 translate-y-px text-[0.6875rem] leading-4 text-base-500 dark:text-base-400 font-normal">${place !== 'main' && sentOn(m) ? `${sentOn(m)} at ` : ''}${m.t}</div></h3>` : html`<h3 class="sr-only">${m.who}</h3>`}
            ${(m.files || []).map((name) => html`<div class="my-1 flex w-fit max-w-full items-center gap-2 rounded-2xl border border-base-50/30 bg-base-0 p-2 text-xs dark:border-base-800/30 dark:bg-base-850">${icon('p-clip', 'size-4')}<span class="truncate">${name}</span></div>`)}
            ${c.edit === m.id && place !== 'pinned' ? html`<div class="py-2"><textarea class="grow-text bg-transparent outline-hidden w-full resize-none text-sm leading-[1.375rem]" rows="1" aria-label="Message" data-edit>${c.editing}</textarea><div class="mt-2 mb-1 flex justify-end text-sm font-normal"><div class="flex space-x-1.5"><button type="button" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-100" data-act="cancel">Cancel</button><button type="button" class="${BUTTON}" data-act="save">Save</button></div></div></div>`
              : html`<div class="min-w-full"><div class="markdown-prose ch-prose">${/^<(p|ul|ol|div|blockquote|h\d)\b/.test(m.text) ? T.raw(m.text) : html`<p dir="auto">${T.raw(m.text)}</p>`}${m.edited && html`<span class="text-base-500 text-[0.625rem] ps-1 self-center">(edited)</span>`}</div></div>`}
            ${m.reacts.length > 0 && html`<div class="flex items-center flex-wrap gap-1 mt-1 mb-1">${m.reacts.map((r, i) => html`<button type="button" class="flex min-h-6 items-center gap-1.5 text-sm leading-4 transition rounded-lg px-1.5 py-0.5 cursor-pointer ${r.mine ? 'bg-blue-300/10 outline outline-1 outline-blue-500/50' : 'bg-base-300/10 dark:bg-base-500/10 hover:outline hover:outline-base-700/30 dark:hover:outline-base-300/30 hover:outline-1'}" data-tip="${[r.mine && 'You', r.n > (r.mine ? 1 : 0) && `${r.n - (r.mine ? 1 : 0)} ${r.mine ? 'others' : 'people'}`].filter(Boolean).join(' and ')} reacted with ${r.e}" data-act="again" data-at="${i}"><span class="text-sm">${r.e}</span><span class="text-[0.6875rem] font-normal text-base-500 dark:text-base-400">${r.n}</span></button>`)}${place !== 'pinned' && html`<button type="button" aria-label="Add Reaction" data-tip="Add Reaction" class="flex items-center gap-1.5 bg-base-500/10 hover:outline hover:outline-base-700/30 dark:hover:outline-base-300/30 hover:outline-1 transition rounded-lg p-1 cursor-pointer text-base-500 dark:text-base-400" data-act="react">${icon('p-smile', 'size-4')}</button>`}</div>`}
            ${place === 'main' && m.thread.length > 0 && html`<div class="flex items-center gap-1.5 -mt-0.5 mb-1.5"><button type="button" class="flex min-w-0 items-center text-[0.6875rem] py-1 text-base-500 dark:text-base-400 hover:text-base-700 dark:hover:text-base-300 transition" data-act="thread"><span class="shrink-0 font-medium me-1">${m.thread.length} ${m.thread.length > 1 ? 'Replies' : 'Reply'}</span><span class="truncate">- Last reply ${m.last || 'a few seconds ago'}</span><span class="ms-1">${icon('p-chevron', 'size-2.5')}</span></button></div>`}
          </div>
        </div>
      </div>`;
    }
    const messages = (c, list, place) => list.map((m, i) => {
      const day = place === 'main' && (!i || dayOf(m) !== dayOf(list[i - 1]));
      return html`${day && html`<div class="flex justify-center pt-4 pb-3"><time class="text-xs tabular-nums text-base-500 dark:text-base-400 select-none">${sentOn(m) || 'Today'} at ${m.t}</time></div>`}${message(c, m, day ? null : list[i - 1], place)}`;
    });
    // channel/MessageInput.svelte
    function messageBox(c, place) {
      const draft = c['draft-' + place] || '', attached = c['files-' + place] || [], reply = place === 'main' && c.reply ? byId(c, c.reply) : null;
      return html`<div class="ch-box flex-1 flex flex-col relative w-full shadow-[0_6px_24px_-4px_rgba(0,0,0,0.1)] rounded-3xl border border-base-200/60 dark:border-base-850/40 transition px-0.5 bg-base-0/60 dark:bg-base-900/50 backdrop-blur-md dark:text-base-100" id="message-input-container">
        ${reply && html`<div class="px-3 pt-2 text-start w-full flex items-center justify-between text-xs text-base-500 dark:text-base-400"><span>Replying to ${reply.who}</span><button type="button" class="flex h-6 shrink-0 items-center justify-center rounded-md text-base-500 dark:text-base-400 hover:text-base-900 dark:hover:text-base-100 px-0" aria-label="Cancel" data-act="noreply">${icon('p-close', 'size-3.5')}</button></div>`}
        ${attached.length > 0 && html`<div class="mx-2 mt-2.5 pb-1.5 flex items-center flex-wrap gap-2">${attached.map((name, i) => html`<div style="max-width: 15rem" class="flex items-center gap-2 rounded-2xl border border-base-50/30 bg-base-0 p-1.5 text-xs dark:border-base-800/30 dark:bg-base-850">${icon('p-clip', 'size-4')}<span class="truncate">${name}</span><button type="button" aria-label="Remove File" data-act="unfile" data-at="${i}">${icon('p-close', 'size-3.5')}</button></div>`)}</div>`}
        <div class="px-2"><div class="scrollbar-hidden bg-transparent dark:text-base-100 outline-hidden w-full pt-2 pb-0.5 px-1 resize-none h-fit max-h-96 overflow-auto"><textarea class="grow-text ch-text block w-full resize-none bg-transparent text-sm outline-hidden" rows="1" aria-label="${place === 'main' ? 'Type here...' : 'Reply to thread...'}" placeholder="${place === 'main' ? 'Type here...' : 'Reply to thread...'}" data-draft>${draft}</textarea></div></div>
        <div class="flex items-center justify-between gap-2 mt-0.5 mb-2 mx-0.5 max-w-full">
          <div class="ms-1 flex items-center flex-1 min-w-0"><button type="button" id="input-menu-button" class="bg-transparent hover:bg-base-100/40 text-base-700 dark:text-base-0 dark:hover:bg-base-800/40 rounded-full size-[1.875rem] flex justify-center items-center outline-hidden focus:outline-hidden shrink-0" aria-label="More" data-tip="More" data-act="attach">${icon('p-plus', 'size-5')}</button></div>
          <div class="me-1 flex items-center gap-1 shrink-0">
            <button type="button" id="voice-input-button" class="text-base-600 dark:text-base-300 hover:text-base-700 dark:hover:text-base-200 transition rounded-full p-1.5 self-center me-0.5" aria-label="Voice Input" data-tip="Record voice" data-act="voice">${icon('p-mic', 'size-[1.125rem]')}</button>
            <button type="button" id="send-message-button" aria-label="Send message" data-tip="Send message" class="${draft.trim() || attached.length ? 'bg-base-1000 text-base-0 hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100' : 'text-base-0 bg-base-200 dark:text-base-900 dark:bg-base-700'} transition rounded-full p-[0.3125rem] self-center" data-act="send">${icon('p-send', 'size-5')}</button>
          </div>
        </div>
      </div>`;
    }
    const NAV = 'flex size-6 items-center justify-center cursor-pointer rounded-lg text-base-500 transition hover:bg-base-50/40 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-200';
    function channelPage(name, c) {
      const mark = c.dm ? facesOf(c) : c.private ? icon('p-lock', 'size-3.5') : icon('p-hash', 'size-3.5'), secret = T.has('Encrypted channels') && c.secret, of = c.thread ? byId(c, c.thread) : null;
      return html`<div id="channel-container" class="channel-page @container h-full max-h-full w-full max-w-full min-w-0 flex flex-col" data-channel="${name}">
        <nav class="sticky top-0 z-30 w-full shrink-0 px-1.5 md:px-3 pt-0.5 pb-1 flex items-center drag-region">
          <div class="min-w-0 flex-1 flex items-center gap-1.5"><div class="${!c.dm && 'size-4'} shrink-0 justify-center flex items-center">${mark}</div><div class="min-w-0 truncate text-start text-[0.9375rem] font-normal text-base-700 dark:text-base-300">${name}</div>${secret && html`<div class="ms-1.5 flex flex-wrap items-center gap-x-1.5 text-[0.6875rem] font-normal text-base-500 dark:text-base-400"><span>Encrypted chat in progress</span><span aria-hidden="true">·</span><button type="button" aria-label="Join encrypted chat" class="text-[0.6875rem] font-normal text-base-700 underline-offset-2 hover:underline dark:text-base-200" data-act="join">Join</button></div>`}</div>
          <div class="flex flex-none items-center text-base-600 dark:text-base-400 gap-1 shrink-0">
            <button type="button" class="${NAV}" aria-label="Pinned Messages" data-tip="Pinned Messages" data-act="pins">${icon('p-pin', 'size-3.5')}</button>
            <button type="button" class="flex h-6 items-center cursor-pointer shrink-0 px-1.5 rounded-lg text-base-500 transition hover:bg-base-50/40 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-200" data-tip="Users" data-act="members"><span class="flex items-center gap-1">${icon('users', 'size-4')}<span class="sr-only">User Count</span><span class="text-xs tabular-nums shrink-0">${c.people.length + (T.apps ? T.apps.of(name).length : 0)}</span></span></button>
            <button type="button" class="${NAV}" aria-label="Search" data-tip="Search" data-act="search">${icon('search', 'size-3.5')}</button>
            <button type="button" class="${NAV}" aria-label="${c.dm ? 'Conversation options' : 'Channel options'}" data-act="options">${icon('p-dots', 'size-3.5')}</button>
          </div>
        </nav>
        <div class="relative w-full flex-1 min-h-0 flex">
          <div class="h-full flex flex-col min-w-0 flex-1 relative">
            <div class="pb-2.5 max-w-full z-10 scrollbar-hidden w-full flex-1 min-h-0 flex flex-col-reverse overflow-auto" data-scroll><section aria-label="${name}" data-log="main">${channelLog(name, c)}</section></div>
            <div class="px-3 pb-3 relative" data-box="main"><div class="ch-typing" aria-live="polite"></div>${messageBox(c, 'main')}</div>
          </div>
          ${of && html`<div class="ch-thread h-full px-2 pt-1 pb-2"><div class="h-full w-full rounded-3xl border border-base-200/60 dark:border-base-800/50 shadow-[0_6px_24px_-4px_rgba(0,0,0,0.1)]"><div class="flex flex-col w-full h-full rounded-[inherit] bg-base-0 dark:bg-base-900" aria-label="Thread" role="complementary">
            <div class="flex min-h-10 items-center justify-between px-4 py-1.5"><div class="font-medium text-sm">Thread</div><button type="button" aria-label="Close" class="flex h-7 items-center justify-center rounded-lg text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300 px-0" data-act="unthread">${icon('p-close', 'size-4')}</button></div>
            <div class="flex-1 min-h-0 w-full overflow-y-auto scrollbar-hidden" data-log="thread">${messages(c, [of, ...of.thread], 'thread')}</div>
            <div class="px-2 pb-2" data-box="thread">${messageBox(c, 'thread')}</div>
          </div></div></div>`}
        </div></div>`;
    }
    const channelLog = (name, c) => html`<div class="px-4 max-w-full mx-auto"><div class="flex flex-col items-center text-center gap-1 pt-10 pb-4"><div class="text-sm font-medium line-clamp-1">${name}</div></div></div>
      <div role="log">${messages(c, c.messages, 'main')}</div>`;
    const pageOf = (name) => document.querySelector(`.channel-page[data-channel="${name}"]`);
    // The lists as they are now, without touching what is being typed below them
    function drawLog(name) {
      const page = pageOf(name), c = channels.list[name], of = c.thread ? byId(c, c.thread) : null;
      if (page) {
        fill(page.querySelector('[data-log="main"]'), channelLog(name, c));
        const thread = page.querySelector('[data-log="thread"]');
        if (thread && of) fill(thread, messages(c, [of, ...of.thread], 'thread'));
        const edit = page.querySelector('[data-edit]');
        if (edit && document.hasFocus()) edit.focus();
      }
      if (open.kind === 'pins') fill(document.querySelector('[data-pins]'), pins(open.draft.name));
      T.save();
    }
    function drawBox(name, place) {
      const box = pageOf(name) && pageOf(name).querySelector(`[data-box="${place}"] .ch-box`);
      if (!box) return;
      const focused = box.contains(document.activeElement), now = el(messageBox(channels.list[name], place));
      box.replaceWith(now);
      if (focused) { const field = now.querySelector('textarea'); field.focus(); field.setSelectionRange(field.value.length, field.value.length); }
      T.save();
    }
    function drawChannel(name) {
      const page = pageOf(name);
      if (page) page.replaceWith(el(channelPage(name, channels.list[name])));
      T.save();
    }
    T.page('channel', {
      title: 'Channel', icon: 'p-hash',
      draw(view, { name }, tab) {
        const c = channels.list[name];
        if (!c) { setTimeout(() => T.close(tab)); return name; }
        c.unread = 0;
        drawChannels();
        fill(view, channelPage(name, c));
        const thread = view.querySelector('[data-log="thread"]');
        if (thread) requestAnimationFrame(() => { thread.scrollTop = thread.scrollHeight; });
        if (c.typing) someoneTypes(name, c);
        return name;
      },
    });
    // What somebody says next: into the channel, or into the thread of a message
    function arrive(name, who, text, more) {
      const c = channels.list[name], at = new Date(), next = Object.assign(said(who, at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), text), { id: channels.next++, soon: true }, more);
      if (c.typing) { (c.coming ||= []).push(next); return; }
      c.typing = next;
      T.save();
      someoneTypes(name, c);
    }
    // Someone else in the channel, once: the line that they type, then their message
    function someoneTypes(name, c) {
      const next = c.typing, line = () => pageOf(name) && pageOf(name).querySelector('.ch-typing');
      setTimeout(() => { if (line() && c.typing) fill(line(), html`<span class="ch-dots"><i></i><i></i><i></i></span><span><span class="font-normal text-base-1000 dark:text-base-0">${next.who}</span> is typing...</span>`); }, 1400);
      setTimeout(() => {
        if (!line() || !c.typing) return;
        fill(line(), '');
        const of = next.to && byId(c, next.to);
        if (of) { of.thread.push(next); of.last = ''; } else c.messages.push(next);
        c.typing = (c.coming || []).shift() || null;
        drawLog(name);
        if (T.arrived) T.arrived(name, next);
        if (c.typing) someoneTypes(name, c);
      }, next.soon ? 2600 : 4200);
    }
    function sendMessage(name, place) {
      const c = channels.list[name], text = c['draft-' + place] || '', attached = c['files-' + place] || [];
      if (!text.trim() && !attached.length) return;
      const now = new Date(), t = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), hm = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      const m = { id: channels.next++, who: 'You', t, hm, text: typed(text), files: attached, reacts: [], thread: [], reply: place === 'main' ? c.reply : 0 };
      if (place === 'thread') { const of = byId(c, c.thread); of.thread.push(m); of.last = ''; } else { c.messages.push(m); c.reply = 0; }
      c['draft-' + place] = '';
      c['files-' + place] = [];
      drawLog(name);
      drawBox(name, place);
      const box = pageOf(name).querySelector(place === 'main' ? '[data-scroll]' : '[data-log="thread"]');
      box.scrollTop = place === 'main' ? 0 : box.scrollHeight;
      if (T.answers) T.answers(name, place, m, text);
    }
    function react(m, e) {
      const at = m.reacts.findIndex((r) => r.e === e), r = m.reacts[at];
      if (!r) { m.reacts.push({ e, n: 1, mine: true }); return; }
      r.mine = !r.mine;
      r.n += r.mine ? 1 : -1;
      if (!r.n) m.reacts.splice(at, 1);
    }
    function removeMessage(name, c, m) {
      T.confirm('Delete Message', 'Are you sure you want to delete this message?', () => {
        [c.messages, ...c.messages.map((x) => x.thread)].forEach((list) => { if (list.includes(m)) list.splice(list.indexOf(m), 1); });
        if (c.reply === m.id) c.reply = 0;
        if (c.thread === m.id) c.thread = 0;
        drawChannel(name);
      });
    }
    let attachTo = null;
    const picked = el(html`<input type="file" multiple hidden>`);
    picked.addEventListener('change', () => {
      const [name, place] = attachTo, c = channels.list[name];
      c['files-' + place] = [...(c['files-' + place] || []), ...[...picked.files].map((file) => file.name)];
      picked.value = '';
      drawBox(name, place);
    });
    const CHANNEL_ACTS = {
      react: (x) => pickEmoji(x.button, (e) => { react(x.m, e); drawLog(x.name); }),
      again: (x) => { react(x.m, x.m.reacts[x.button.dataset.at].e); drawLog(x.name); },
      reply(x) {
        if (x.place === 'main') { x.c.reply = x.m.id; drawBox(x.name, 'main'); drawLog(x.name); }
        pageOf(x.name).querySelector(`[data-box="${x.place}"] textarea`).focus();
      },
      noreply: (x) => { x.c.reply = 0; drawBox(x.name, 'main'); drawLog(x.name); },
      goto(x) {
        const to = pageOf(x.name).querySelector(`[data-id="${x.button.dataset.to}"]`);
        if (!to) return;
        to.scrollIntoView({ behavior: 'smooth', block: 'center' });
        to.classList.add('highlight');
        setTimeout(() => to.classList.remove('highlight'), 2000);
      },
      pin: (x) => { x.m.pinned = !x.m.pinned; drawLog(x.name); },
      thread(x) { x.c.thread = x.m.id; drawChannel(x.name); const list = pageOf(x.name).querySelector('[data-log="thread"]'); list.scrollTop = list.scrollHeight; pageOf(x.name).querySelector('[data-box="thread"] textarea').focus({ preventScroll: true }); },
      unthread: (x) => { x.c.thread = 0; drawChannel(x.name); },
      edit: (x) => { x.c.edit = x.m.id; x.c.editing = plainText(x.m.text); drawLog(x.name); },
      cancel: (x) => { x.c.edit = 0; drawLog(x.name); },
      save(x) { if (x.c.editing.trim()) Object.assign(x.m, { text: typed(x.c.editing), edited: true }); x.c.edit = 0; drawLog(x.name); },
      delete: (x) => removeMessage(x.name, x.c, x.m),
      send: (x) => sendMessage(x.name, x.place),
      attach: (x) => T.menu(x.button, [{ label: 'Upload Files', icon: 'p-clip', run() { attachTo = [x.name, x.place]; picked.click(); } }], { align: 'start' }),
      unfile: (x) => { x.c['files-' + x.place].splice(x.button.dataset.at, 1); drawBox(x.name, x.place); },
      voice: () => T.toast('Permission denied when accessing microphone', 'error'),
      pins: (x) => show('pins', { name: x.name }),
      members: (x) => show('members', { name: x.name }),
      search: () => window.__tdpDialogs.search(),
      options: (x) => channelMenu(x.button, x.name),
      join: (x) => T.encrypted(x.name),
    };
    function acting(button) {
      const name = (button.closest('[data-channel]') || {}).dataset.channel, c = channels.list[name], row = button.closest('[data-id]'), part = button.closest('[data-box], [data-log]');
      return { button, name, c, m: row && byId(c, row.dataset.id), place: part ? part.dataset.box || part.dataset.log : 'main' };
    }
    on(document.body, 'click', '[data-channel] [data-act]', (button) => { if (CHANNEL_ACTS[button.dataset.act]) CHANNEL_ACTS[button.dataset.act](acting(button)); });
    on(document.body, 'input', '[data-channel] [data-draft]', (field) => {
      const { name, c, place } = acting(field), had = !!(c['draft-' + place] || '').trim();
      c['draft-' + place] = field.value;
      if (had !== !!field.value.trim()) drawBox(name, place); else T.save();
    });
    on(document.body, 'input', '[data-edit]', (field) => { acting(field).c.editing = field.value; T.save(); });
    on(document.body, 'keydown', '[data-channel] :is([data-draft], [data-edit])', (field, e) => {
      const x = acting(field), editing = 'edit' in field.dataset;
      if (e.isComposing) return;
      if (e.key === 'Enter' && (editing || T.pref('Input/Enter Key Behavior', 'Enter to Send') !== 'Enter to Send' ? e.ctrlKey || e.metaKey : !e.shiftKey)) { e.preventDefault(); CHANNEL_ACTS[editing ? 'save' : 'send'](x); }
      if (e.key === 'Escape' && (editing || x.c.reply)) { e.preventDefault(); e.stopPropagation(); CHANNEL_ACTS[editing ? 'cancel' : 'noreply'](x); }
    });

    // channel/ChannelMenu.svelte, in the sidebar and in the channel
    function channelMenu(button, name) {
      const c = channels.list[name], mute = (muted) => () => { c.muted = muted; drawChannels(); T.save(); };
      T.menu(button, [
        ...(T.has('Encrypted channels') && (c.dm || (c.private && !c.access)) ? [{ label: 'Encrypted Chat', icon: 'p-lock', run: () => T.encrypted(name) }, '-'] : []),
        { title: 'Notifications' }, { label: 'All messages', icon: 'p-all', on: !c.muted, run: mute(false) }, { label: 'Mentions only', icon: 'p-mentions', on: !!c.muted, run: mute(true) },
        '-', c.dm ? { label: 'Hide conversation', icon: 'p-hide', run() { c.hidden = true; if (tabOf(name)) tabOf(name).querySelector('.tab-x').click(); drawChannels(); T.save(); } }
          : { label: 'Edit channel', icon: 'settings', run: () => show('channel', { of: name, name, private: !!c.private, type: c.access ? '' : 'group' }) },
      ], { align: button.closest('.side-scroll') ? 'start' : 'end' });
    }
    const tabOf = (name) => document.querySelector(`.page-tab[data-panel-tab="page:channel:${name}"]`);
    function renameChannel(old, name, isPrivate) {
      const list = {}, was = tabOf(old), front = T.active() && T.active().own === old;
      Object.keys(channels.list).forEach((key) => { list[key === old ? name : key] = channels.list[key]; });
      channels.list = list;
      list[name].private = isPrivate;
      if (was && name !== old) { was.querySelector('.tab-x').click(); if (front) T.open('channel', { name }, name); }
      drawChannels();
      drawChannel(name);
    }
    function deleteChannel(name) {
      const tab = tabOf(name);
      delete channels.list[name];
      if (tab) tab.querySelector('.tab-x').click();
      drawChannels();
      T.toast('Channel deleted successfully');
      T.save();
    }

    // channel/PinnedMessagesModal.svelte and ChannelInfoModal.svelte
    function pins(name) {
      const c = channels.list[name], list = everyone(c).filter((m) => m.pinned);
      return list.length ? list.map((m) => message(c, m, null, 'pinned')) : html`<div class="text-center text-xs text-base-500 dark:text-base-400 py-6">No pinned messages</div>`;
    }
    DIALOGS.pins = ({ name }) => dialog('Pinned Messages', 'w-[30rem]', inside(html`<div class="max-h-[60vh] overflow-y-auto pb-2"><div class="flex flex-col gap-2 pt-7" data-channel="${name}" data-pins>${pins(name)}</div></div>`));
    DIALOGS.members = (draft) => {
      const c = channels.list[draft.name], joined = () => (T.apps ? T.apps.of(draft.name).filter((app) => app.name.toLowerCase().includes((draft.q || '').toLowerCase())) : []);
      const appRows = () => joined().map((app) => html`<div class="text-xs flex items-center justify-between"><div class="px-2 py-1.5 font-normal text-base-900 dark:text-base-0 flex-1 min-w-0"><div class="flex items-center gap-2">${T.apps.sign(app.name, 'size-6')}<span class="truncate">${app.name}</span></div></div><div class="px-2 py-1 flex items-center gap-1 translate-y-0.5">${badge('App')}<button type="button" aria-label="Remove ${app.name}" class="rounded-lg py-1 transition hover:text-base-900 dark:hover:text-base-100 text-base-500 dark:text-base-400 px-0" data-app-out="${app.id}">${icon('p-close', 'size-4')}</button></div></div>`);
      const list = () => c.people.filter((who) => who.toLowerCase().includes((draft.q || '').toLowerCase())).map((who) => html`<div class="text-xs flex items-center justify-between"><div class="px-2 py-1.5 font-normal text-base-900 dark:text-base-0 flex-1 min-w-0 flex items-center gap-2">${face(who, 'size-6')}<span class="font-normal truncate">${who}</span>${users.list.find((u) => u.name === who).seen < 5 && html`<span class="relative flex size-1.5"><span class="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-green-400 opacity-75"></span><span class="relative inline-flex size-1.5 rounded-full bg-green-500"></span></span>`}</div><div class="px-2 py-1">${badge(users.list.find((u) => u.name === who).role)}</div></div>`);
      const box = dialog(c.dm ? 'Direct Message' : draft.name, 'w-[30rem]', html`<div class="flex flex-col w-full px-3 pb-4 dark:text-base-200">
        <div class="flex items-center justify-between px-2 mb-1"><div class="flex gap-1 items-center"><span class="text-sm">Members</span><span class="text-sm text-base-500" data-count>${c.people.length + joined().length}</span></div>${T.apps && T.apps.free(draft.name).length > 0 && html`<button type="button" class="inline-flex h-6 items-center gap-1 rounded-lg px-1.5 text-xs font-normal text-base-500 transition hover:bg-base-100 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-800 dark:hover:text-base-100" data-add-app>${icon('p-plus', 'size-3')}<span>Add Member</span></button>`}</div>
        <div class="flex items-center px-1 mb-1"><span class="ms-1 me-3">${icon('search', 'size-4')}</span><input class="w-full text-sm pe-4 py-1 outline-hidden bg-transparent" placeholder="Search" aria-label="Search" autocomplete="off" value="${draft.q}" data-k="q"></div>
        <div data-list>${appRows()}${list()}</div></div>`);
      const redraw = () => { fill(box.querySelector('[data-list]'), html`${appRows()}${list()}`); box.querySelector('[data-count]').textContent = c.people.length + (T.apps ? T.apps.of(draft.name).length : 0); };
      on(box, 'input', '[data-k]', redraw);
      const put = (id, isIn) => { T.apps.put(id, draft.name, isIn); drawChannel(draft.name); };
      on(box, 'click', '[data-app-out]', (b) => { put(b.dataset.appOut, false); redraw(); });
      on(box, 'click', '[data-add-app]', (b) => T.menu(b, [{ title: 'Apps' }, ...T.apps.free(draft.name).map((app) => ({ label: app.name, icon: 'app:grid', run() { put(app.id, true); redraw(); } }))], { align: 'end' }));
    };

    // For the apps and the encrypted chats (apps.js, encrypted.js)
    T.channels = {
      all: () => channels.list, BUTTON, arrive, face, facesOf, others, plainText, everyone, typed, log: drawLog, sidebar: drawChannels,
      redraw(name) { drawChannels(); drawChannel(name); },
      // A message of today, so many minutes ago, before all others of today
      earlier(name, minutes, who, text, more) {
        const list = (channels.list[name] || {}).messages, at = list ? list.findIndex((m) => !m.at && !m.early) : -1;
        if (list) list.splice(at < 0 ? list.length : at, 0, said(who, ...ago(minutes), text, { id: channels.next++, early: true, ...more }));
      },
    };
    let could = '';
    window.addEventListener('tdp:features', () => {
      const now = ['Encrypted channels', 'Apps', 'User Status'].map((name) => T.has(name)).join();
      if (now === could) return;
      could = now;
      drawChannels();
      document.querySelectorAll('.channel-page').forEach((page) => drawChannel(page.dataset.channel));
    });

    // ── Notifications (layout/InboxPanel.svelte): what others wrote to the visitor, asked of them, or what starts soon ──
    const inbox = T.store('places:inbox', { seen: 0, read: [] });
    const words = (markup) => { const box = document.createElement('div'); box.innerHTML = markup; return box.textContent.replace(/\s+/g, ' ').trim(); };
    let told = null;
    function notices() {
      if (told) return told;
      const now = Date.now(), list = [], note = (id, at, by, what, title, text, run) => { if (at <= now && at > now - 45 * 864e5) list.push({ id, at, by, what, title, text, run }); };
      T.contents.tasks.forEach((t) => {
        const go = () => T.open('task', { id: t.id }, t.id), ago = (minutes) => now - minutes * 6e4, drawn = (md) => words(window.__tdpDraw.markdown(md));
        if (t.for === T.me && t.by !== T.me) note('task:' + t.id, ago(t.made), t.by, 'assigned you a task', t.title, '', go);
        t.comments.forEach((c, i) => {
          if (c.who !== T.me && [t.for, t.by].includes(T.me)) note(`comment:${t.id}:${i}`, ago(c.age), c.who, 'commented', t.title, drawn(c.text), go);
          c.replies.forEach((r, k) => { if (r.who !== T.me && [c, ...c.replies.slice(0, k)].some((x) => x.who === T.me)) note(`comment:${t.id}:${i}:${k}`, ago(r.age), r.who, 'replied', t.title, drawn(r.text), go); });
        });
      });
      T.contents.comments.forEach(({ kind, id, list }) => {
        const it = kind === 'chat' ? { by: T.me, title: window.__tdpChat.title(id) } : T.contents[{ note: 'notes', canvas: 'canvases' }[kind]]?.find((one) => one.id === id) || T.contents.workspace[kind].find((one) => one.name === id);
        const on = () => `${kind}:${['chat', 'note', 'canvas'].includes(kind) ? id : T.stored('workspace').items[kind].find((one) => one.name === id)?.id}`, drawn = (c) => words(window.__tdpDraw.markdown(c.text));
        const add = (c, what, key) => note(`comments:${kind}:${id}:${key}`, now - c.age * 6e4, c.who, what, it.title || it.name, drawn(c), () => T.comments.go(on()));
        list.forEach((c, i) => {
          if (c.who !== T.me && (it.by || it.owner) === T.me) add(c, 'commented', i);
          c.replies.forEach((r, k) => { if (r.who !== T.me && [c, ...c.replies.slice(0, k)].some((x) => x.who === T.me)) add(r, 'replied', `${i}:${k}`); });
        });
      });
      Object.entries(channels.list).forEach(([name, c]) => c.messages.filter((m) => m.at).forEach((m) => {
        const go = () => { c.thread = m.thread.length ? m.id : 0; T.open('channel', { name }, name); };
        [m, ...m.thread].forEach((x, i, all) => {
          if (x.who === T.me) return;
          if (words(x.text).includes('@You')) note('mention:' + x.id, x.at, x.who, 'mentioned you', '#' + name, words(x.text), go);
          else if (i && all.slice(0, i).some((y) => y.who === T.me)) note('reply:' + x.id, x.at, x.who, 'replied', '#' + name, words(x.text), go);
        });
      }));
      (T.stored('calendar').events || []).filter((e) => e.alert > 0 && !e.allDay && !e.repeat && e.start > now - 12 * 864e5 && e.start - e.alert * 6e4 <= now)
        .forEach((e) => note('event:' + e.id, e.start - e.alert * 6e4, '', 'Upcoming event', e.title, new Date(e.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), () => T.open('calendar')));
      const update = new Date(now - 26 * 864e5).setHours(18, 25, 0, 0);
      note('update', update, '', 'Announcement', '', 'The update is done. If your page looks odd, reload it once.');
      return told = list.sort((a, b) => b.at - a.at);
    }
    // What came in the last two days and wasn't looked at
    const isNew = (n) => n.at > Math.max(inbox.seen, Date.now() - 2 * 864e5);
    function shortTime(at) {
      const minutes = Math.floor((Date.now() - at) / 6e4);
      return minutes < 1 ? 'Now' : minutes < 60 ? minutes + 'm' : minutes < 1440 ? Math.floor(minutes / 60) + 'h' : minutes < 10080 ? Math.floor(minutes / 1440) + 'd' : new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    const bell = document.querySelector('.brand-bell'), panel = document.querySelector('#side-inbox');
    function drawBell() {
      const n = notices().filter(isNew).length;
      bell.querySelector('.owui')?.remove();
      bell.setAttribute('aria-label', 'Notifications' + (n ? ` (${n})` : ''));
      if (n) bell.append(el(html`<span class="owui" style="position: absolute; inset: 0; pointer-events: none"><span aria-hidden="true" class="absolute flex h-3 min-w-3 items-center justify-center rounded-full bg-sky-500 px-px font-semibold leading-none tabular-nums text-white ring-1 ring-base-50 dark:ring-base-950 text-[0.5rem]" style="top: 1px; right: 2px">${n}</span></span>`));
    }
    function drawInbox() {
      const day = (at) => (new Date(at).toDateString() === new Date().toDateString() ? 'Today' : at > Date.now() - 7 * 864e5 ? 'This week' : 'Earlier'), list = notices();
      fill(panel, html`<section class="owui flex min-h-0 flex-1 flex-col pt-2.5" aria-label="Notifications" id="sidebar-notifications"><div class="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-hidden px-1.5 pb-3 ${!list.length && 'flex flex-col'}">${list.map((n, i) => html`${(!i || day(n.at) !== day(list[i - 1].at)) && html`<div class="px-2.5 pt-3 pb-1.5 text-[0.6875rem] font-normal leading-4 text-base-500 dark:text-base-400">${day(n.at)}</div>`}
<button type="button" data-notice="${n.id}" class="my-0.5 flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-start font-normal hover:bg-base-100 dark:hover:bg-base-900 transition-colors duration-75 disabled:opacity-60"><span class="sr-only">${inbox.read.includes(n.id) ? 'Read' : 'Unread'}</span><span class="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">${n.by ? T.avatar(n.by, 'size-5') : html`<span class="flex size-3.5 text-base-500 dark:text-base-400">${T.raw(bell.querySelector('svg').outerHTML)}</span>`}${isNew(n) && html`<span class="absolute -bottom-0.5 -end-0.5 size-1.5 rounded-full bg-sky-500 ring-2 ring-base-50 dark:bg-sky-400 dark:ring-base-950" role="img" aria-label="New"></span>`}</span>
<span class="block min-w-0 flex-1"><span class="flex flex-wrap items-start gap-x-1.5"><span class="min-w-0 grow basis-[min-content] line-clamp-2 break-normal break-words text-xs leading-[1.125rem] text-base-800 dark:text-base-200">${n.by && n.by + ' '}${n.what}</span><time class="shrink-0 text-[0.625rem] leading-[1.125rem] text-base-500 dark:text-base-400" title="${new Date(n.at).toLocaleString('en-US')}">${shortTime(n.at)}</time></span>${n.title && html`<span class="mt-0.5 block truncate text-xs leading-[1.125rem] text-base-600 dark:text-base-400" title="${n.title}">${n.title}</span>`}${n.text && html`<span class="mt-0.5 ${n.run ? 'line-clamp-1' : 'block'} break-words text-xs leading-[1.125rem] text-base-500 dark:text-base-400">${n.text}</span>`}</span></button>`)}${list.length
    ? html`<p class="px-4 py-4 text-center text-[0.6875rem] text-base-400 dark:text-base-500">You have reached the end.</p>` : html`<p class="flex flex-1 items-center justify-center px-4 py-6 text-center text-xs text-base-500 dark:text-base-400">No notifications found.</p>`}</div></section>`);
    }
    window.addEventListener('tdp:inbox', (e) => {
      if (!e.detail) return;
      drawInbox();
      // Opening it is looking at them. The dots stay until it is opened again
      inbox.seen = Date.now();
      drawBell();
      T.save();
    });
    on(panel, 'click', '[data-notice]', (hit) => {
      const n = notices().find((x) => x.id === hit.dataset.notice);
      if (!inbox.read.includes(n.id)) inbox.read.push(n.id);
      hit.querySelector('.sr-only').textContent = 'Read';
      T.save();
      n.run?.();
    });
    // The calendar has its events once every page has started
    setTimeout(drawBell);

    // Text fields that grow with what is in them, where the browser doesn't do it
    if (!CSS.supports('field-sizing', 'content')) {
      const grow = (field) => { field.style.height = 'auto'; field.style.height = field.scrollHeight + 'px'; };
      on(document.body, 'input', '.grow-text', grow);
      on(document.body, 'focusin', '.grow-text', grow);
    }

    // ── What was there before a rebuild ──
    if (!side.querySelector('.side-folder')) {
      folders.list.forEach(addFolder);
      const row = rows('chats').querySelector('.side-item').cloneNode(true);
      row.classList.remove('active', 'selected');
      // How far some of them are, for the board on the folder's page
      const FAR = { launch: ['in_progress', 2], 'photo-to-theme': ['done', 0], 'ramp-in-python': ['done', 4], 'css-sidebar': ['in-review', 3], 'slow-laptop': ['in_progress', 1] };
      const add = (folder, key, title, days, made) => {
        const copy = row.cloneNode(true), box = folderBox(folder);
        Object.assign(copy.dataset, { chat: key, days, made });
        copy.querySelector('.label').textContent = title;
        copy.querySelector('.age').textContent = T.ago(days);
        if (FAR[key]) [copy.dataset.status, copy.dataset.priority] = FAR[key];
        box.querySelector('.folder-children').append(copy);
      };
      add('theme-work', 'launch', 'Launch checklist', 5, 9);
      T.contents.chats.filter((chat) => chat.folder).forEach((chat) => add(chat.folder, chat.key, chat.title, chat.days, chat.made));
      // Everything that can be pinned is there from the start. The Library may start after this
      setTimeout(() => {
        const last = rows('pinned').lastElementChild;
        ['start', 'where-it-went', 'contrast-checker'].forEach((id) => keepPinned({ type: 'note', id }, last, true));
        rows('pinned').prepend(rows('pinned').querySelector('[data-own="start"]'));
        pinFolder(folder('theme-work'), true);
        last.after(rows('pinned').querySelector('[data-own="where-it-went"]'));
      });
    }
    side.addEventListener('scroll', () => fadeTop.classList.toggle('invisible', side.scrollTop === 0), { passive: true });
    const fadeTop = el(html`<div class="invisible sidebar-bg-gradient-to-b bg-linear-to-b from-base-50 dark:from-base-950 to-transparent from-50% pointer-events-none absolute inset-0 -z-10 -mb-6"></div>`);
    document.querySelector('.brand').append(fadeTop);
    // Without the wrapper Open WebUI's rules wouldn't reach them. preview.js tints all of them over a gradient
    const bare = (content) => html`<div class="owui" style="display:contents">${content}</div>`;
    if (!/page/.test(document.body.dataset.effects)) document.querySelector('main > nav').prepend(el(bare(html`<div class="contents md:hidden"><div id="navbar-bg-gradient-to-b" class="bg-linear-to-b via-40% to-97% from-base-0/90 via-base-0/50 to-transparent dark:from-base-900/90 dark:via-base-900/50 dark:to-transparent pointer-events-none absolute inset-0 -bottom-10 z-[-1]"></div></div>`)));
    window.__tdpDialogs.fades = bare(html`<div class="hidden sidebar-bg-gradient-to-b bg-linear-to-b from-base-50 dark:from-base-950 to-transparent pointer-events-none absolute inset-x-0 top-0 h-6"></div><div class="hidden sidebar-bg-gradient-to-t bg-linear-to-t from-base-50 dark:from-base-950 to-transparent pointer-events-none absolute inset-x-0 bottom-0 h-6"></div>`).text;
    document.querySelector('.side-foot').prepend(el(html`<div class="sidebar-bg-gradient-to-t bg-linear-to-t from-base-50 dark:from-base-950 to-transparent from-50% pointer-events-none absolute inset-0 -mt-6"></div>`));
    // preview.js draws these for the mouse only
    document.querySelectorAll('.side-item, .side-user, .rail-btn, .brand [data-tip]').forEach((row) => { row.tabIndex = 0; row.setAttribute('role', 'button'); if (row.matches('.panel-icon')) row.setAttribute('aria-label', row.dataset.tip); });
    drawPins();
    drawChannels();
    arrange();
    folders.list.forEach(chatsOf);
    drawModels();
    // A rebuild may have come in the middle
    side.querySelectorAll('.quick').forEach((x) => x.remove());
    side.querySelectorAll('.shifted, .carried').forEach((row) => row.classList.remove('shifted', 'carried', 'sorting'));
    drawPicks();
    if (auth.waits) { effects(true); waiting(); } else if (auth.out) signOut();
    else if (open.kind) show(open.kind, open.draft);
  },
});

/**
 * Settings > Users, Groups and Analytics, after admin/Users/, admin/Analytics/ and
 * admin/Evaluations/ of Open WebUI 0.14.3.
 *
 * What the numbers are made of is written once: every answer somebody got (EVENTS), and every
 * rating (T.store('feedback'), which messages.js adds to). The charts, the tables, the sessions
 * and a person's list of chats all count from those.
 */
window.TDPMock.add({
  name: 'people',
  icons: (() => {
    const line = (d, box = '0 0 24 24') => `<svg aria-hidden="true" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"></path></svg>`;
    return {
      'who:activity': line('M2 12h4l3-8 6 16 3-8h4'),
      'who:chats': line('M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155'),
      'who:people': line('M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z'),
      'who:lock': line('M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8', '2 2 20 20'),
      'who:eye': line('M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'),
      'who:csv': line('M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z'),
      'who:seen': line('M12 6L12 12L18 12M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z'),
      'who:tick': line('m5 12 4.7 4.5 9.3-9').replace('"1.5"', '"3"'),
    };
  })(),
  css: `
[data-people-dialog] [role=tab] svg { stroke-width: 2; }
.secret { -webkit-text-security: disc; }
[data-tree-row] > td:first-child button[draggable] { -webkit-user-drag: element; }
.chart-tip { position: fixed; z-index: 10003; pointer-events: none; padding: 5px 9px; border: 1px solid var(--color-base-900); border-radius: 8px; background: var(--color-base-950); box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1); }
`,
  run(T) {
    const { html, fill, el, on, icon } = T;
    const pages = window.__tdpDialogs.pages, body = document.body, chat = window.__tdpChat, DAY = 864e5;
    const LOGO = document.querySelector('.brand-dot img').src;
    const copyOf = (value) => JSON.parse(JSON.stringify(value));
    const clean = (text) => text.trim().toLowerCase();

    // ── Classes that come back ──
    const ROUND = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const SAVE = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0 disabled:cursor-not-allowed';
    const FRAME = 'm-auto max-w-full mx-2 shadow-3xl scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850';
    const CLOSE = 'self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0';
    const FIELD = 'h-7 w-full rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs text-base-700 outline-hidden transition-colors placeholder:text-base-300 focus:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700 dark:focus:border-blue-500';
    const SELECT = 'h-7 w-full max-w-full appearance-none truncate rounded-lg border border-base-100/50 !bg-base-50/40 ps-2.5 pe-8 text-start text-xs text-base-700 outline-hidden transition-colors ![background-image:none] [appearance:none] [field-sizing:content] [-webkit-appearance:none] focus:border-blue-400 disabled:opacity-50 dark:border-base-0/[0.04] dark:!bg-base-0/[0.03] dark:text-base-300 dark:focus:border-blue-500';
    const ACTION = 'text-xs text-base-500 transition-colors hover:text-base-900 dark:text-base-500 dark:hover:text-base-0';
    const QUIET = 'text-xs font-normal text-base-500 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300 transition hover:underline';
    const BARE = 'w-full bg-transparent text-sm outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700';
    const DOTS = 'flex rounded-lg p-1 text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300';
    const NOTE = 'text-[0.6875rem] text-base-500 dark:text-base-400';

    const find = (q, hint) => html`<label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" aria-label="${hint}" placeholder="${hint}" autocomplete="off" value="${q}" data-find><button type="button" class="flex size-4 shrink-0 items-center justify-center rounded-full hover:text-base-700 dark:hover:text-base-200" aria-label="Clear search" data-clear ${q ? '' : T.raw('hidden')}>${icon('x', 'size-3')}</button></label>`;
    const round = (act, name, sign, size = 'size-3.75', on = false) => html`<button type="button" class="${ROUND}" aria-label="${name}" aria-haspopup="menu" data-tip="${name}" data-do="${act}">${icon(sign, size)}${on && html`<span class="absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-base-800 dark:bg-base-100"></span>`}</button>`;
    const bar = (q, hint, buttons) => html`<div class="sticky top-0 z-10 bg-base-0 dark:bg-base-900"><div class="flex h-8 items-center gap-1">${find(q, hint)}<div class="flex shrink-0 items-center gap-1">${buttons}</div></div></div>`;
    const arrow = (is, down, size = 'size-2') => (is ? icon(down ? 'down' : 'up', size) : html`<span class="invisible">${icon('up', size)}</span>`);
    const sorted = (is, down) => (is ? down ? 'descending' : 'ascending' : 'none');
    const pick = (options, value, more, cls = 'w-fit max-w-full') => html`<div class="relative inline-flex ${cls}"><select class="${SELECT}" ${more}>${options.map(([id, name]) => html`<option value="${id}" ${id === value && T.raw('selected')}>${name}</option>`)}</select>${icon('down', 'pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 text-base-400 dark:text-base-500')}</div>`;
    const row = (name, control, about) => html`<div class="group/setting-row flex min-h-7 items-center justify-between gap-2.5"><span class="min-w-0 text-xs text-base-800 transition-colors duration-150 group-hover/setting-row:text-base-900 group-focus-within/setting-row:text-base-900 dark:text-base-200 dark:group-hover/setting-row:text-white dark:group-focus-within/setting-row:text-white">${name}</span><div class="min-w-0">${control}</div></div>${about && html`<p class="-mt-0.5 ${NOTE}">${about}</p>`}`;
    const field = (name, control, about) => html`<div>${name && html`<div class="text-xs text-base-800 dark:text-base-200">${name}</div>`}<div class="${name && 'mt-1'}">${control}</div>${about && html`<p class="mt-0.5 ${NOTE}">${about}</p>`}</div>`;
    const box = (name, is, data) => html`<button type="button" role="checkbox" aria-checked="${String(is)}" aria-label="${name}" class="focus-ring outline -outline-offset-1 outline-[1.5px] outline-base-200 dark:outline-base-600 ${is ? 'bg-base-1000 outline-base-1000' : 'hover:outline-base-500 hover:bg-base-50 dark:hover:bg-base-800'} text-white transition-all rounded-sm inline-block w-3.5 h-3.5 relative" ${data}>${is && html`<span class="top-0 start-0 absolute w-full flex justify-center">${icon('who:tick', 'w-3.5 h-3.5')}</span>`}</button>`;
    const nothing = (text) => html`<div class="py-10 text-center text-xs text-base-500">${text}</div>`;

    // workspace/common/FilterMenu.svelte. A section is [name, value, { value: label }, set]; '' is All
    const isSet = (sections) => sections.some(([, value]) => value);
    function filterMenu(button, sections) {
      T.menu(button, () => {
        const list = sections().map(([label, value, options, set]) => {
          const all = '' in options ? options : { '': 'All', ...options };
          return { label, value: all[value], sub: Object.entries(all).map(([id, name]) => ({ label: name, on: id === value, run() { set(id); return true; } })) };
        });
        return isSet(sections()) ? [...list, '-', { label: 'Clear filters', icon: 'xmark', run() { sections().forEach(([, value, , set]) => { if (value) set(''); }); } }] : list;
      }, { cls: 'w-48 thin-checks' });
    }

    const st = T.store('people', { page: {}, dialog: null, added: [], names: {}, defaults: {}, groups: { q: '', by: 'Name', down: false, shut: [], permissions: '', members: '', parent: '', models: '', share: '' } });

    // ── People. A name is how everything else here knows somebody, so it stays when it is changed ──

    const users = T.store('places:users', {
      by: 'Created at', down: false, q: '', role: '', group: '', show: '',
      // seen: minutes ago, made: days ago
      list: [
        { name: 'You', role: 'admin', email: 'you@example.com', seen: 0, made: 402 }, { name: 'Jonas Weber', role: 'user', email: 'jonas@example.com', seen: 12, made: 398 },
        { name: 'Mia Chen', role: 'user', email: 'mia@example.com', seen: 1, made: 402 }, { name: 'Priya Nair', role: 'user', email: 'priya@example.com', seen: 47, made: 331 },
        { name: 'Leah Novak', role: 'admin', email: 'leah@example.com', seen: 3, made: 268 }, { name: 'Omar Haddad', role: 'user', email: 'omar@example.com', seen: 26, made: 205 },
        { name: 'Sofia Rossi', role: 'user', email: 'sofia@example.com', seen: 8, made: 138 }, { name: 'Kenji Mori', role: 'user', email: 'kenji@example.com', seen: 1, made: 138 },
        { name: 'Amara Okafor', role: 'user', email: 'amara@example.com', seen: 35, made: 96 }, { name: 'Lucas Meyer', role: 'pending', email: 'lucas@example.com', seen: 1440, made: 1 },
      ],
    });
    const person = (name) => users.list.find((u) => u.name === name);
    T.channels.sidebar();
    const hueOf = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
    function meet(name) {
      T.faces[name] = T.faces[name] || `hsl(${hueOf(name)} 60% 45%), hsl(${(hueOf(name) + 50) % 360} 60% 45%)`;
      if (!T.people.includes(name)) T.people.push(name);
    }
    T.greet = (name) => { if (!st.added.includes(name)) st.added.push(name); meet(name); T.save(); };
    st.added.forEach(meet);
    T.people.slice().forEach((name) => { if (!person(name)) T.people.splice(T.people.indexOf(name), 1); });
    const plainWho = T.who;
    T.who = (name) => st.names[name] || plainWho(name);
    // As plain text, for sorting and searching
    const called = (name) => st.names[name] || (name === T.me ? T.pref('Profile/Name', 'You', 'p:Profile').trim() || name : name);
    const face = (name, cls) => T.avatar(name, cls);
    const spoken = (minutes) => (minutes < 1 ? 'a few seconds ago' : minutes < 2 ? 'a minute ago' : minutes < 45 ? `${Math.round(minutes)} minutes ago` : minutes < 90 ? 'an hour ago' : minutes < 1320 ? `${Math.round(minutes / 60)} hours ago`
      : minutes < 2160 ? 'a day ago' : minutes < 37440 ? `${Math.round(minutes / 1440)} days ago` : minutes < 64800 ? 'a month ago' : minutes < 460800 ? `${Math.round(minutes / 43800)} months ago` : 'a year ago');
    const longDate = (days) => new Date(Date.now() - days * DAY).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const moment = (minutes) => new Date(Date.now() - minutes * 6e4).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    const teamsOf = (name) => (T.stored('teams').list || []).filter((t) => !t.archived && t.members.some((m) => m.who === name));
    const ROLES = { admin: 'text-[#5e6ad2] bg-[#5e6ad2]/[0.18] dark:text-[#919eff]', user: 'text-emerald-600 bg-emerald-500/[0.18] dark:text-emerald-400', pending: 'text-base-400 bg-base-500/5 dark:text-base-600' };
    const PILL = '-ms-1.25 inline-flex items-center rounded-xs px-1.25 py-px text-xs font-normal leading-4 capitalize';
    const ROLE_NAMES = { admin: 'Admin', user: 'User', pending: 'Pending' };

    // ── Groups. They are the ones of Settings that everything is shared with ──

    const groups = () => (T.stored('search').lists || {}).groups || [];
    const idOf = (g) => g.id || g.v.Name;
    const group = (id) => groups().find((g) => idOf(g) === id);
    const above = (g) => { const out = []; for (let up = group(g.parent); up && up !== g && !out.includes(up); up = group(up.parent)) out.unshift(up); return out; };
    const pathOf = (g) => [...above(g), g].map((x) => x.v.Name).join(' / ');
    const whoIn = (g) => (g.who = g.who || []);
    const groupsOf = (name) => groups().filter((g) => whoIn(g).includes(name));
    const shareOf = (g) => g.v['Who can share to this group'] || 'Members';
    function setMembers(g, list) { g.who = list; g.n = list.length; T.save(); }

    // ── Settings, Users (UserList.svelte) ──

    const COLUMNS = { Name: (u) => called(u.name).toLowerCase(), Role: (u) => u.role, Email: (u) => u.email, Groups: null, Teams: null, 'Last Active': (u) => -u.seen, 'Created at': (u) => -u.made };
    const userSections = () => [
      ['Show', users.show || '', { '': 'Active', archived: 'Archived', all: 'All' }, (v) => { users.show = v; redraw(); }],
      ['Role', users.role, ROLE_NAMES, (v) => { users.role = v; redraw(); }],
      ...(groups().length ? [['Group', users.group || '', Object.fromEntries(groups().map((g) => [idOf(g), g.v.Name])), (v) => { users.group = v; redraw(); }]] : []),
      ['Sort', users.by === 'Created at' ? '' : users.by, { Name: 'Name', Email: 'Email', Role: 'Role', 'Last Active': 'Last Active' }, (v) => { users.by = v || 'Created at'; users.down = v === 'Last Active'; redraw(); }],
    ];
    function byColumn(list) {
      const by = COLUMNS[users.by] || COLUMNS['Created at'];
      return list.slice().sort((a, b) => (users.down ? -1 : 1) * (by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0));
    }
    const dot = html`<div><span class="relative flex size-1.5"><span class="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-green-400 opacity-75"></span><span class="relative inline-flex size-1.5 rounded-full bg-green-500"></span></span></div>`;
    pages['a:Users'] = () => {
      const q = clean(users.q), teams = T.has('Teams'), names = Object.keys(COLUMNS).filter((name) => name !== 'Teams' || teams);
      const list = byColumn(users.list.filter((u) => `${called(u.name)} ${u.email}`.toLowerCase().includes(q) && (!users.role || u.role === users.role)
        && (users.show === 'all' || (users.show === 'archived') === !!u.archived) && (!users.group || !group(users.group) || whoIn(group(users.group)).includes(u.name))));
      return html`<div class="owui set-own" data-users>${bar(users.q, 'Search', html`${round('filterUsers', 'Filter', 'filter', 'size-3.75', isSet(userSections()))}${round('addUser', 'Add User', 'plus', 'size-3.5')}`)}
        <div class="scrollbar-hidden relative whitespace-nowrap overflow-x-auto max-w-full"><table class="w-full text-sm text-start text-base-500 dark:text-base-400 table-auto max-w-full">
          <thead class="text-xs text-base-800 uppercase bg-transparent dark:text-base-200 [&_button]:uppercase"><tr class="border-b-[1.5px] border-base-50 dark:border-base-850/30">${names.map((name) => (COLUMNS[name]
    ? html`<th scope="col" class="font-normal select-none" aria-sort="${sorted(users.by === name, users.down)}"><button type="button" class="flex w-full gap-1.5 items-center px-2.5 py-1.5" data-by="${name}">${name}${arrow(users.by === name, users.down)}</button></th>`
    : html`<th scope="col" class="px-2.5 py-1.5 font-normal text-start select-none">${name}</th>`))}<th scope="col" class="px-2.5 py-1.5 font-normal text-end"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${list.map((u) => html`<tr class="dark:border-base-850 text-xs" data-user="${u.name}">
            <td class="px-3 py-1.5 font-normal text-base-900 dark:text-base-0 max-w-48"><div class="flex items-center gap-2"><button type="button" class="flex shrink-0 items-center cursor-pointer" aria-label="${u.name}" data-profile="${u.name}">${face(u.name, 'size-5.5')}</button><div class="font-normal truncate">${T.who(u.name)}</div>${u.archived ? html`<span class="shrink-0 text-base-500 dark:text-base-400">Archived</span>` : u.seen < 3 && dot}</div></td>
            <td class="px-3 py-1.5 min-w-[5rem] w-20"><button type="button" class="${PILL} transition ${ROLES[u.role]}" data-role="${u.name}"><span class="sr-only">Change User Role</span>${u.role}</button></td>
            <td class="px-3 py-1.5 max-w-48 truncate">${u.email}</td><td class="px-3 py-1.5 tabular-nums">${groupsOf(u.name).length}</td>${teams && html`<td class="px-3 py-1.5 tabular-nums">${teamsOf(u.name).length}</td>`}
            <td class="px-3 py-1.5"><span data-tip="${moment(u.seen)}">${spoken(u.seen)}</span></td><td class="px-3 py-1.5">${longDate(u.made)}</td>
            <td class="px-3 py-1.5 text-end"><div class="flex justify-end w-full"><button type="button" class="${DOTS}" aria-label="More" aria-haspopup="menu" data-tip="More" data-do="userMenu:${u.name}">${icon('dots', 'size-3.5')}</button></div></td></tr>`)}</tbody></table></div>
        <div class="text-base-500 text-xs mt-1.5 text-end">ⓘ Click on the user role button to change a user's role.</div></div>`.text;
    };

    // ── Settings, Groups (Groups.svelte, Groups/GroupItem.svelte) ──

    const look = st.groups;
    const groupSections = () => {
      const set = (key) => (v) => { look[key] = v; redraw(); }, parents = groups().filter((g) => groups().some((x) => x.parent === idOf(g)));
      return [
        ['Permissions', look.permissions, { custom: 'Custom permissions', default: 'Uses defaults' }, set('permissions')],
        ['Members', look.members, { some: 'Has members', empty: 'Empty' }, set('members')],
        ...(parents.length ? [['Parent group', look.parent, { none: 'None', ...Object.fromEntries(parents.map((g) => [idOf(g), pathOf(g)])) }, set('parent')]] : []),
        ['Default models', look.models, { custom: 'Custom', inherit: 'Inherit' }, set('models')],
        ['Sharing', look.share, { 'No one': 'No one', Members: 'Members', Anyone: 'Anyone' }, set('share')],
      ];
    };
    const fits = (g) => pathOf(g).toLowerCase().includes(clean(look.q)) && (!look.permissions || (look.permissions === 'custom') === !!g.perms) && (!look.members || (look.members === 'some') === whoIn(g).length > 0)
      && (!look.parent || (look.parent === 'none' ? !group(g.parent) : above(g).some((x) => idOf(x) === look.parent))) && (!look.models || (look.models === 'custom') === !!(g.models || []).length) && (!look.share || shareOf(g) === look.share);
    const inOrder = (list) => list.slice().sort((a, b) => (look.down ? -1 : 1) * (look.by === 'Members' ? whoIn(a).length - whoIn(b).length || a.v.Name.localeCompare(b.v.Name) : a.v.Name.localeCompare(b.v.Name)));
    const searching = () => !!look.q.trim() || isSet(groupSections());
    // The groups as a tree, with the parents of whatever is found
    function tree(open) {
      const seen = new Set(), out = [];
      groups().filter((g) => open || fits(g)).forEach((g) => [...above(g), g].forEach((x) => seen.add(x)));
      const walk = (parent) => inOrder(groups().filter((g) => seen.has(g) && (group(g.parent) || null) === parent)).forEach((g) => { out.push(g); if (open || searching() || !look.shut.includes(idOf(g))) walk(g); });
      walk(null);
      return out;
    }
    const groupsPage = () => {
      const list = tree();
      return html`<div class="owui set-own" data-groups>${bar(look.q, 'Search Groups', html`${round('filterGroups', 'Filter', 'filter', 'size-3.75', isSet(groupSections()))}${round('orderGroups', 'Display options', 'p-knobs')}${round('addGroup', 'New Group', 'plus', 'size-3.5')}`)}
        ${(!searching() || list.length > 0) && html`<div class="max-w-full overflow-x-auto" role="region" aria-label="Groups" tabindex="0"><table class="w-full table-auto text-start text-sm text-base-500 dark:text-base-400">
          <thead class="text-xs text-base-800 uppercase bg-transparent dark:text-base-200 [&_button]:uppercase"><tr class="border-b-[1.5px] border-base-50 dark:border-base-850/30">${['Name', 'Members', 'Permissions'].map((name) => html`<th scope="col" class="px-2.5 py-1.5 font-normal text-start whitespace-nowrap">${name}</th>`)}</tr></thead>
          <tbody aria-label="Group hierarchy">${!searching() && html`<tr class="cursor-pointer text-xs transition hover:bg-base-50/60 dark:hover:bg-base-900" data-do="everyone"><td class="py-1.5"><div class="flex items-center"><span class="size-6 shrink-0"></span><button type="button" class="group flex min-w-0 items-center gap-2 px-1.5 text-start" aria-haspopup="dialog"><span class="shrink-0 text-base-900 group-hover:underline dark:text-base-0">Everyone</span><span class="hidden min-w-0 truncate sm:block">applies to all users with the "user" role</span></button></div></td><td class="px-2.5 py-1.5"></td><td class="px-2.5 py-1.5 whitespace-nowrap">Default permissions</td></tr>`}
          ${list.map((g) => {
    const depth = Math.min(above(g).length, 8), id = idOf(g), open = searching() || !look.shut.includes(id);
    return html`<tr aria-label="${g.v.Name}" class="cursor-pointer text-xs transition hover:bg-base-50/60 dark:hover:bg-base-900" data-tree-row="${id}" data-do="editGroup:${id}"><td class="relative py-1.5">${Array.from({ length: depth }, (_, i) => html`<span aria-hidden="true" class="pointer-events-none absolute top-0 bottom-0 border-s border-base-100 dark:border-base-900" style="inset-inline-start: ${i * 20 + 11}px"></span>`)}<div class="flex items-center" style="padding-left: ${depth * 20}px">
              ${groups().some((x) => x.parent === id) ? html`<button type="button" class="z-10 flex size-6 shrink-0 items-center justify-center rounded-md text-base-500 hover:text-base-900 dark:hover:text-base-100" aria-label="${open ? 'Collapse' : 'Expand'} ${g.v.Name}" aria-expanded="${String(open)}" data-do="foldGroup:${id}"><div class="transition-transform ${open && 'rotate-90'}">${icon('right', 'size-3.5')}</div></button>` : html`<span class="size-6 shrink-0"></span>`}
              <button type="button" class="group flex min-w-0 cursor-pointer items-center gap-2 px-1.5 text-start" draggable="true" title="${pathOf(g)}" data-drag-group="${id}"><span class="line-clamp-1 text-base-900 group-hover:underline dark:text-base-0">${g.v.Name}</span>${g.v.Description && html`<span class="hidden min-w-0 truncate sm:block">${g.v.Description}</span>`}</button></div></td>
              <td class="px-2.5 py-1.5 tabular-nums">${whoIn(g).length}</td><td class="px-2.5 py-1.5 whitespace-nowrap">${g.perms ? 'Custom permissions' : 'Uses defaults'}</td></tr>`;
  })}</tbody></table></div>`}
        <div role="region" aria-label="Move to top level" class="mt-1 rounded-lg px-3 py-2 text-xs transition text-base-400 dark:text-base-500" data-tree-root hidden>Move to top level</div>
        ${!list.length && html`<div class="flex w-full flex-col items-center justify-center py-16 pb-24"><div class="max-w-sm text-center text-base-900 dark:text-base-100"><div class="mb-1.5 text-sm">No groups found</div><div class="text-center text-xs leading-5 text-base-500">Use groups to organize your users and assign permissions.</div></div></div>`}</div>`.text;
    };
    // search.js has a short version of this page and starts later, so it may not take the place of this one
    Object.defineProperty(pages, 'a:Groups', { enumerable: true, get: () => groupsPage, set() {} });

    // A group goes into another one, with all that is below it
    let dragged = null;
    const canDrop = (to) => dragged && dragged !== to && (group(dragged.parent) || null) !== to && !(to && above(to).includes(dragged));
    const dropAt = (target) => { const r = target.closest('[data-tree-row]'); return r ? [r, group(r.dataset.treeRow)] : [target.closest('[data-tree-root]'), null]; };
    const LIT = { true: ['bg-base-100/40', 'dark:bg-base-800/30'], false: ['hover:bg-base-50/60', 'dark:hover:bg-base-900'] };
    function light(at) {
      document.querySelectorAll('[data-tree-row], [data-tree-root]').forEach((r) => {
        LIT.true.forEach((c) => r.classList.toggle(c, r === at));
        if (r.matches('tr')) LIT.false.forEach((c) => r.classList.toggle(c, r !== at));
      });
    }
    on(body, 'dragstart', '[data-drag-group]', (button, e) => {
      dragged = group(button.dataset.dragGroup);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', dragged.v.Name);
      // Changing the page inside of dragstart ends the drag in Chrome
      setTimeout(() => {
        if (!dragged) return;
        button.closest('tr').classList.add('opacity-40');
        document.querySelector('[data-tree-root]').hidden = false;
      });
    });
    on(body, 'dragover', '[data-groups]', (page, e) => {
      const [at, to] = dropAt(e.target), ok = at && canDrop(to);
      if (ok) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
      light(ok ? at : null);
    });
    on(body, 'dragleave', '[data-groups]', (page, e) => { if (!page.contains(e.relatedTarget)) light(null); });
    on(body, 'drop', '[data-groups]', (page, e) => {
      const [at, to] = dropAt(e.target);
      if (!at || !dragged) return;
      e.preventDefault();
      if (!canDrop(to)) return;
      dragged.parent = to ? idOf(to) : '';
      if (to) look.shut = look.shut.filter((id) => id !== idOf(to));
      dragged = null;
      redraw();
      T.toast('Group moved successfully');
    });
    on(body, 'dragend', '[data-drag-group]', () => { if (dragged) { dragged = null; redraw(); } });

    // ── What a page does, and drawing it again ──

    const shownPage = () => ['Users', 'Groups', 'Analytics'].find((name) => document.querySelector(`.set-own[data-${name.toLowerCase()}]`));
    function redraw() {
      const name = shownPage(), old = document.querySelector('.set-own');
      T.save();
      if (!name) return;
      const now = document.activeElement, place = old.contains(now) && (now.matches('[data-find]') ? '[data-find]' : ['by', 'set', 'do'].filter((key) => now.dataset[key]).map((key) => `[data-${key}="${CSS.escape(now.dataset[key])}"]`)[0]), caret = place === '[data-find]' && now.selectionStart;
      old.replaceWith(el(T.raw(pages['a:' + name]())));
      const again = place && document.querySelector('.set-own ' + place);
      if (again) { again.focus({ preventScroll: true }); if (caret !== false) again.setSelectionRange(caret, caret); }
      if (tip) hideTip();
    }
    const onPage = (type, selector, run) => on(body, type, `.set-own:is([data-users], [data-groups], [data-analytics]) ${selector}`, run);
    const searched = () => ({ Users: users, Groups: look, Analytics: st.page })[shownPage()];
    onPage('input', '[data-find]', (input) => { searched().q = input.value; redraw(); });
    onPage('click', '[data-clear]', () => { searched().q = ''; redraw(); document.querySelector('.set-own [data-find]').focus(); });
    onPage('keydown', '[data-find]', (input, e) => { if (e.key !== 'Escape' || !input.value) return; e.preventDefault(); e.stopPropagation(); searched().q = ''; redraw(); });
    onPage('click', '[data-by]', (button) => { const { by } = button.dataset; users.down = users.by === by ? !users.down : by === 'Created at' || by === 'Last Active'; users.by = by; redraw(); });
    onPage('click', '[data-role]', (button) => openDialog({ kind: 'user', id: button.dataset.role }));
    onPage('click', '[data-do]', (hit, e) => {
      // A row and a button in it can both have one. The button's counts
      if (e.target.closest('[data-do]') !== hit || e.target.closest('[data-profile]')) return;
      const [name, ...rest] = hit.dataset.do.split(':');
      DO[name](rest.join(':'), hit);
    });
    // F opens the filter, as on every page that has one
    document.addEventListener('keydown', (e) => {
      const button = e.key === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey && T.shortcuts() && document.querySelector('.set-own [data-do^="filter"]');
      if (!button || !button.offsetParent || e.target.closest('input, textarea, select, [contenteditable]') || document.querySelector('[data-people-dialog], .tdp-menu')) return;
      e.preventDefault();
      button.click();
    });

    const SURE = 'This action cannot be undone. Do you wish to continue?';
    const DO = {
      filterUsers: (_, button) => filterMenu(button, userSections),
      addUser: () => openDialog({ kind: 'add', role: 'user', name: '', email: '', password: '', rows: null, file: '' }),
      userMenu(name, button) {
        const u = person(name);
        T.menu(button, [
          { label: 'Edit User', icon: 'p-edit', run: () => openDialog({ kind: 'user', id: name }) },
          ...(name === T.me ? [] : [{ label: u.archived ? 'Unarchive User' : 'Archive User', icon: 'team:archive', run() { u.archived = !u.archived; redraw(); T.toast(u.archived ? 'User archived' : 'User unarchived'); } }]),
          ...(u.role === 'admin' ? [] : [{ label: 'Delete User', icon: 'p-trash', run: () => T.confirm('Confirm your action', SURE, () => forget(name)) }]),
        ]);
      },
      filterGroups: (_, button) => filterMenu(button, groupSections),
      orderGroups: (_, button) => T.menu(button, () => [{ label: 'Ordering', value: look.by, sub: [
        ...['Name', 'Members'].map((by) => ({ label: by, on: look.by === by, run() { if (look.by !== by) Object.assign(look, { by, down: by === 'Members' }); redraw(); return true; } })), '-',
        ...[['Ascending', false], ['Descending', true]].map(([label, down]) => ({ label, on: look.down === down, run() { look.down = down; redraw(); return true; } })),
      ] }], { cls: 'w-48 thin-checks' }),
      foldGroup(id) { look.shut = look.shut.includes(id) ? look.shut.filter((x) => x !== id) : [...look.shut, id]; redraw(); },
      addGroup: () => openDialog({ kind: 'group', id: '', page: 'General', ...groupDraft() }),
      editGroup: (id) => openDialog({ kind: 'group', id, page: 'General', ...groupDraft(group(id)) }),
      everyone: () => openDialog({ kind: 'everyone', page: 'Permissions', perms: { ...allowed() } }),
    };
    function forget(name) {
      users.list.splice(users.list.indexOf(person(name)), 1);
      st.added = st.added.filter((x) => x !== name);
      if (T.people.includes(name)) T.people.splice(T.people.indexOf(name), 1);
      groupsOf(name).forEach((g) => setMembers(g, g.who.filter((x) => x !== name)));
      (T.stored('teams').list || []).forEach((t) => { t.members = t.members.filter((m) => m.who !== name); });
      redraw();
    }

    // ── Permissions (Groups/Permissions.svelte, constants/permissions.ts) ──
    // key ~ name ~ text ~ what has to be on for it to be there: another one, or @ a page of Settings > Features. * is on from the start
    const PERMISSIONS = `# Workspace Permissions
workspace.models ~ Models Access ~ Allow users to create and edit models in the workspace.
workspace.models_import ~ Import Models ~ Allow users to import models from a file. ~ workspace.models
workspace.models_export ~ Export Models ~ Allow users to export models to a file. ~ workspace.models
workspace.models_hidden ~ Hidden Models ~ Allow selecting hidden models as base models. ~ workspace.models
workspace.knowledge ~ Knowledge Access ~ Allow users to create and edit knowledge bases in the workspace.
workspace.prompts ~ Prompts Access ~ Allow users to create and edit prompts in the workspace.
workspace.prompts_import ~ Import Prompts ~ Allow users to import prompts from a file. ~ workspace.prompts
workspace.prompts_export ~ Export Prompts ~ Allow users to export prompts to a file. ~ workspace.prompts
workspace.tools ~ Tools Access ~ Allow users to create and edit tools. Tools run code on the server.
workspace.tools_import ~ Import Tools ~ Allow users to import tools from a file. ~ workspace.tools
workspace.tools_export ~ Export Tools ~ Allow users to export tools to a file. ~ workspace.tools
workspace.skills ~ Skills Access ~ Allow users to create and edit skills. Skills can run code on the server.
workspace.skills_import ~ Import Skills ~ Allow users to import skills from a file. ~ workspace.skills
workspace.skills_export ~ Export Skills ~ Allow users to export skills to a file. ~ workspace.skills
# Sharing Permissions
sharing.models ~ Models Sharing ~ Allow users to share their models with other users and groups.
sharing.public_models ~ Models Public Sharing ~ Allow users to make their models visible to all users. ~ sharing.models
sharing.knowledge ~ Knowledge Sharing ~ Allow users to share their knowledge with other users and groups.
sharing.public_knowledge ~ Knowledge Public Sharing ~ Allow users to make their knowledge visible to all users. ~ sharing.knowledge
sharing.prompts ~ Prompts Sharing ~ Allow users to share their prompts with other users and groups.
sharing.public_prompts ~ Prompts Public Sharing ~ Allow users to make their prompts visible to all users. ~ sharing.prompts
sharing.tools ~ Tools Sharing ~ Allow users to share their tools with other users and groups.
sharing.public_tools ~ Tools Public Sharing ~ Allow users to make their tools visible to all users. ~ sharing.tools
sharing.skills ~ Skills Sharing ~ Allow users to share their skills with other users and groups.
sharing.public_skills ~ Skills Public Sharing ~ Allow users to make their skills visible to all users. ~ sharing.skills
sharing.notes ~ Notes Sharing ~ Allow users to share their notes with other users and groups. ~ @Notes
sharing.public_notes ~ Notes Public Sharing ~ Allow users to make their notes visible to all users. ~ @Notes&sharing.notes
sharing.canvas ~ Canvas Sharing ~ Allow users to share their canvases with other users and groups. ~ @Canvas
sharing.public_canvas ~ Canvas Public Sharing ~ Allow users to make their canvases visible to all users. ~ @Canvas&sharing.canvas
sharing.artifacts ~ Artifacts Sharing ~ Allow users to share their artifacts with other users and groups. ~ @Artifacts
sharing.public_artifacts ~ Artifacts Public Sharing ~ Allow users to make their artifacts visible to all users. ~ @Artifacts&sharing.artifacts
sharing.folders ~ Folders Sharing ~ Allow users to share their folders with other users and groups. ~ @Folders
sharing.automations ~ Automations Sharing ~ Allow users to share their automations with other users and groups. ~ @Automations
sharing.public_chats ~ Chats Public Sharing ~ Allow users to share chats with all users. ~ chat.share
sharing.open_chats ~ Chats Open Sharing ~ Allow users to share chats with anyone who has the link. ~ chat.share
sharing.public_calendars ~ Calendars Public Sharing ~ Allow users to make their calendars visible to all users. ~ @Calendar&features.calendar
# Access Grants
*access_grants.allow_users ~ Allow Sharing With Users ~ Allow users to pick individual users when sharing.
*access_grants.allow_groups ~ Allow Sharing With Groups ~ Allow users to pick groups when sharing.
*access_grants.allow_teams ~ Allow Sharing With Teams ~ Allow users to pick teams when sharing. ~ @Teams
# Chat Permissions
*chat.file_upload ~ Allow File Upload ~ Allow users to attach files to chats.
*chat.web_upload ~ Allow Web Upload ~ Allow users to attach web pages to chats.
*chat.controls ~ Allow Chat Controls ~ Allow users to open the chat controls panel.
*chat.valves ~ Allow Chat Valves ~ Allow users to change tool and function valves in chat controls. ~ chat.controls
*chat.system_prompt ~ Allow Chat System Prompt ~ Allow users to set a system prompt in chat controls. ~ chat.controls
*chat.params ~ Allow Chat Params ~ Allow users to change model parameters, such as temperature, in chat controls. ~ chat.controls
*chat.edit ~ Allow Chat Edit ~ Allow users to edit messages.
*chat.delete ~ Allow Chat Delete ~ Allow users to delete chats.
*chat.delete_message ~ Allow Delete Messages ~ Allow users to delete single messages in a chat.
*chat.continue_response ~ Allow Continue Response ~ Allow users to ask the model to continue a response.
*chat.regenerate_response ~ Allow Regenerate Response ~ Allow users to regenerate a response.
*chat.rate_response ~ Allow Rate Response ~ Allow users to rate responses. ~ @Message Rating
*chat.share ~ Allow Chat Share ~ Allow users to share chats.
*chat.export ~ Allow Chat Export ~ Allow users to export chats.
*chat.import ~ Allow Chat Import ~ Allow users to import chats.
*chat.stt ~ Allow Speech to Text ~ Allow users to dictate messages with their microphone.
*chat.tts ~ Allow Text to Speech ~ Allow users to have responses read aloud.
*chat.call ~ Allow Call ~ Allow users to start voice calls with models.
*chat.multiple_models ~ Allow Multiple Models in Chat ~ Allow users to chat with more than one model at once.
*chat.temporary ~ Allow Temporary Chat ~ Allow users to start chats that are not saved.
chat.temporary_enforced ~ Enforce Temporary Chat ~ Make every chat temporary, so no chats are saved. ~ chat.temporary
chat.side_chat ~ Allow Side Chat ~ Allow users to open side chats.
# Features Permissions
features.api_keys ~ API Keys ~ Allow users to create API keys.
*features.notes ~ Notes ~ Allow users to write notes. ~ @Notes
*features.canvas ~ Canvas ~ Allow users to use Canvas. ~ @Canvas
*features.artifacts ~ Artifacts ~ Allow users to use artifacts. ~ @Artifacts
*features.channels ~ Channels ~ Allow users to use channels. ~ @Channels
features.teams ~ Create Teams ~ Allow users to create teams. ~ @Teams
*features.folders ~ Folders ~ Allow users to organize chats in folders. ~ @Folders
*features.web_search ~ Web Search ~ Allow users to search the web from chats.
*features.image_generation ~ Image Generation ~ Allow users to generate images.
*features.code_interpreter ~ Code Interpreter ~ Allow users to let models run code in chats.
*features.memories ~ Memories ~ Allow users to save memories that models can recall. ~ @Memories
*features.subagents ~ Subagents ~ Allow users to have models hand work to subagents.
features.automations ~ Automations ~ Allow users to create automations that run prompts on a schedule. ~ @Automations
*features.calendar ~ Calendar ~ Allow users to use the calendar. ~ @Calendar
*features.tether ~ Tether ~ Allow users to connect their computers with the Tether desktop app. ~ @Tether
# Settings Permissions
*settings.interface ~ Interface Settings Access ~ Allow users to change their interface settings.`.split('\n').map((text) => {
      if (text[0] === '#') return { title: text.slice(2) };
      const [key, name, about, needs] = text.split(' ~ ');
      return { key: key.replace('*', ''), on: key[0] === '*', name, about, needs };
    });
    const START = Object.fromEntries(PERMISSIONS.filter((p) => p.key).map((p) => [p.key, p.on]));
    const allowed = () => ({ ...START, ...st.defaults });
    // With what the groups above allow, for the ones who are in this one
    const inherited = (parent) => { const g = group(parent), all = allowed(); if (g) [...above(g), g].forEach((x) => Object.entries(x.perms || {}).forEach(([key, is]) => { if (is) all[key] = true; })); return all; };
    function permissions(draft, base) {
      const sections = [];
      PERMISSIONS.forEach((p) => {
        if (p.title) { sections.push({ title: p.title, rows: [] }); return; }
        if (p.needs && !p.needs.split('&').every((x) => (x[0] === '@' ? T.has(x.slice(1)) : draft[x]))) return;
        sections.at(-1).rows.push(p);
      });
      return sections.map((s, i) => html`<section class="w-full ${i ? 'mt-8' : ''}"><h3 class="mb-3 text-[0.8125rem] font-[450] text-base-900 dark:text-base-100">${s.title}</h3><div class="flex flex-col gap-2">${s.rows.map((p) => html`${row(p.name, T.toggle(draft[p.key], p.name, html`data-permission="${p.key}"`), p.about)}${base[p.key] && !draft[p.key] && html`<p class="-mt-0.5 ${NOTE}" data-stays>This is a default user permission and will remain enabled.</p>`}`)}</div></section>`);
    }

    // ── What somebody, or a group, can open (Groups/GroupPreviewPanel.svelte) ──

    function preview(keys) {
      const items = T.stored('workspace').items || {}, models = (T.stored('search').values || {}).models || {};
      const can = (it) => it.access.open || keys.some((key) => it.access.people[key]) || keys.includes(it.owner);
      const kinds = [
        ['Models', 'No models accessible', [...T.baseModels.map((m) => ({ name: m.name, access: { open: (models[m.id] || {}).open !== false, people: {} } })), ...(items.models || [])], () => html`<img src="${LOGO}" class="size-4 rounded" alt="">`],
        ['Knowledge', 'No knowledge bases accessible', items.knowledge || [], () => icon('team:knowledge', 'size-3.5')], ['Tools', 'No tools accessible', items.tools || [], () => icon('team:tools', 'size-3.5')],
      ];
      return html`<div class="flex flex-col gap-4" data-preview>${kinds.map(([name, none, all, sign]) => {
        const list = all.filter(can);
        return html`<section><div class="flex h-6 items-center justify-between gap-2"><h3 class="text-xs text-base-400 dark:text-base-500">${name}</h3>${all.length > list.length && html`<span class="text-[0.6875rem] text-base-400 dark:text-base-500">${list.length} of ${all.length} accessible</span>`}</div>${list.length ? html`<ul class="py-0.5">${list.map((it) => html`<li class="flex min-h-8 items-center gap-2 py-[0.375rem] text-[0.8125rem] leading-5 text-base-800 dark:text-base-200"><span class="flex size-4 shrink-0 items-center justify-center text-base-400 dark:text-base-500">${sign()}</span><span class="min-w-0 truncate">${it.name}</span></li>`)}</ul>` : html`<p class="py-1.5 text-[0.8125rem] text-base-500 dark:text-base-400">${none}</p>`}</section>`;
      })}</div>`;
    }
    const keysOf = (list) => [...new Set(list.flatMap((g) => [...above(g), g]))].map((g) => 'group:' + idOf(g));

    // ── The dialogs ──

    const head = (title, more) => html`<div class="flex justify-between dark:text-base-300 px-4 pt-3 pb-1"><div class="text-sm font-medium self-center line-clamp-1">${title}</div><button type="button" class="${CLOSE}" aria-label="Close" data-shut>${icon('xmark', 'size-4')}</button></div>${more}`;
    const closing = html`<div class="flex justify-end pt-2"><button type="button" class="${SAVE}" data-shut>Close</button></div>`;
    // EditUserModal.svelte and EditGroupModal.svelte: Back and the tabs on the left
    const SIGNS = { General: 'settings', Permissions: 'who:lock', Users: 'who:people', Preview: 'who:eye', Activity: 'who:activity', Chats: 'who:chats' };
    const sided = (title, tabs, now, content, foot) => html`<div class="${FRAME} w-[56rem] flex flex-col md:flex-row overflow-hidden md:h-[36rem] md:min-h-0 max-h-[calc(100dvh-1.5rem)]">
      <nav class="flex min-w-0 shrink-0 flex-col border-b border-base-100/30 md:min-h-0 md:w-[12rem] md:border-e md:border-b-0 dark:border-base-0/[0.02]"><div class="m-1 flex shrink-0 items-center gap-1 md:mb-0"><button type="button" class="flex h-7 flex-1 items-center gap-1.5 rounded-lg px-2 text-xs text-base-600 transition-colors duration-75 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" data-shut>${icon('left', 'size-3')}<span>Back</span></button></div>
        <div role="tablist" aria-label="${title}" class="tabs flex min-w-0 gap-px overflow-x-auto p-1 scrollbar-none md:flex-col">${tabs.map((name) => html`<button type="button" role="tab" aria-selected="${String(name === now)}" class="flex items-center gap-1.5 h-7 px-2 md:w-full shrink-0 rounded-lg text-xs text-start transition-colors duration-75 ${name === now ? 'font-medium text-base-900 dark:text-base-0 bg-base-50 dark:bg-base-0/[0.04]' : 'text-base-600 hover:text-base-700 dark:text-base-400 dark:hover:text-base-300'}" data-tab-of="${name}">${icon(SIGNS[name], 'size-3.5')}<span>${name}</span></button>`)}</div></nav>
      <div class="flex min-h-0 min-w-0 flex-1 flex-col"><div class="flex shrink-0 justify-between px-4 pt-3 pb-1 dark:text-base-300"><div class="self-center text-sm">${now}</div></div>
        <div class="min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-2 dark:text-base-200" data-content>${content}</div>${foot && html`<div class="flex shrink-0 items-center justify-between gap-1.5 px-4 pt-3 pb-4 text-sm font-normal">${foot}</div>`}</div></div>`;
    const listBar = (d, hint, buttons) => html`<div class="flex h-8 w-full shrink-0 items-center gap-2"><div class="flex min-w-0 flex-1 items-center"><div class="me-3 ms-1 self-center">${icon('search', 'size-3.5')}</div><input class="w-full rounded-e-xl bg-transparent py-1 text-sm outline-hidden" aria-label="${hint}" placeholder="${hint}" autocomplete="off" value="${d.q || ''}" data-d="q" data-live></div><div class="flex shrink-0 items-center gap-1">${buttons}</div></div>`;
    const LABELS = 'flex w-full shrink-0 items-center gap-2 px-2 pb-2 text-xs text-base-400 dark:text-base-600';
    const sortLabel = (d, key, cls) => html`<button type="button" class="flex items-center gap-1 transition hover:text-base-600 dark:hover:text-base-400 ${cls}" data-sort="${key}"><span class="truncate">${key}</span>${d.by === key && icon(d.down ? 'down' : 'up', 'size-2.5 shrink-0')}</button>`;
    const bySort = (d, list, of) => list.slice().sort((a, b) => (d.down ? -1 : 1) * (of(a) < of(b) ? -1 : of(a) > of(b) ? 1 : 0));

    function secret(d, key, hint, cls = FIELD) {
      return html`<div class="relative flex items-center"><input class="${cls} ${!d.shown && 'secret'} pe-8" type="text" aria-label="${hint}" placeholder="${hint}" autocomplete="off" spellcheck="false" value="${d[key]}" data-d="${key}"><button type="button" class="absolute end-2 text-base-400 hover:text-base-700 dark:hover:text-base-200" aria-pressed="${String(!!d.shown)}" aria-label="Make password visible in the user interface" data-act="reveal">${icon(d.shown ? 'p-eye-off' : 'p-eye', 'size-4')}</button></div>`;
    }
    const chosen = (d) => users.list.filter((u) => `${called(u.name)} ${u.email}`.toLowerCase().includes(clean(d.q || '')) && (!d.role || u.role === d.role));
    const groupDraft = (g) => ({ name: g ? g.v.Name : '', about: g ? g.v.Description || '' : '', parent: g && group(g.parent) ? g.parent : '', models: g ? g.models || [] : [], share: g ? shareOf(g) : 'Members', perms: { ...allowed(), ...(g && g.perms) }, by: '', down: false, q: '', role: '', members: '' });
    const candidates = (d) => tree(true).filter((g) => !d.id || (idOf(g) !== d.id && !above(g).some((x) => idOf(x) === d.id)));

    const DIALOGS = {
      user: {
        title: () => 'Edit User',
        start: (d) => { const u = person(d.id); return { page: 'General', name: called(u.name), email: u.email, role: u.role, password: '', key: '', q: '', show: '', by: '', down: false, ...d }; },
        draw(d) {
          const u = person(d.id), mine = groupsOf(u.name), tabs = ['General', 'Activity', 'Chats', ...(u.role === 'admin' ? [] : ['Preview'])];
          const PHOTO = 'text-[0.6875rem] text-base-500 transition-colors duration-100 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300';
          const content = {
            General: () => html`<div class="flex flex-col gap-2"><div class="pt-2"><div class="mb-2 flex items-center gap-4"><span class="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-base ring-1 ring-inset ring-base-200 dark:ring-base-0/10">${face(u.name, 'size-10')}</span><div class="flex flex-col gap-1"><span class="text-xs text-base-800 dark:text-base-200">${T.who(u.name)}</span><div class="flex flex-wrap items-center gap-2 text-[0.6875rem]"><button type="button" class="${PHOTO}" data-act="noFiles">Upload Photo</button></div></div></div></div>
              ${field('Role', pick(Object.entries(ROLE_NAMES), d.role, html`aria-label="Role" data-d="role" ${u.name === T.me && T.raw('disabled')}`, 'w-full'))}
              ${field('Name', html`<input class="${FIELD}" type="text" aria-label="Name" placeholder="Enter Your Name" autocomplete="off" value="${d.name}" data-d="name">`)}
              ${field('Email', html`<input class="${FIELD}" type="text" inputmode="email" spellcheck="false" aria-label="Email" placeholder="Enter Your Email" autocomplete="off" value="${d.email}" data-d="email">`)}
              ${field('New Password', secret(d, 'password', 'Enter New Password'))}
              ${mine.length > 0 && row('User Groups', html`<div class="flex flex-wrap justify-end gap-x-2 text-xs">${mine.map((g) => html`<button type="button" class="${ACTION}" data-act="toGroup:${idOf(g)}">${g.v.Name}</button>`)}</div>`)}
              ${row('API Key', html`<div class="flex items-center gap-3">${!u.archived && html`<button type="button" class="${ACTION}" data-act="rotate">Rotate</button>`}<button type="button" class="${ACTION}" data-act="dropKey">Delete</button></div>`)}
              ${d.key && field('', html`<div class="flex items-center gap-2"><input class="${FIELD}" type="text" readonly aria-label="API Key" value="${d.key}"><button type="button" class="shrink-0 ${ACTION}" aria-label="Copy API Key" data-act="copyKey">Copy</button></div>`, 'Copy this key now. It will not be shown here again after you close this dialog.')}
              ${row('Created at', html`<span class="text-xs text-base-500 dark:text-base-400">${longDate(u.made)}</span>`)}${u.archived && row('Archived', html`<span class="text-xs text-base-500 dark:text-base-400">${longDate(0)}</span>`)}</div>`,
            Activity: () => { const list = activityOf(u.name); return html`<div class="w-full px-1 text-left">${list.length ? html`<ul>${list.map((it) => html`<li><button type="button" class="group flex w-[calc(100%+1rem)] items-center gap-2 h-[1.6875rem] -mx-2 px-2 rounded-lg text-start text-[0.8125rem] transition-colors duration-75 hover:bg-base-50 dark:hover:bg-base-850" title="${moment(it.age)}" data-act="follow:${it.to}"><span class="flex size-3.75 shrink-0 items-center justify-center">${face(u.name, 'size-3.75')}</span><span dir="auto" class="flex-1 min-w-0 truncate text-base-400 dark:text-base-500 transition-colors duration-75 group-hover:text-base-600 dark:group-hover:text-base-300"><span class="text-base-800 dark:text-base-200">${T.who(u.name)}</span> ${it.did} <span class="text-base-600 dark:text-base-300">${it.what}</span></span><span class="shrink-0 text-xs tabular-nums text-base-400 dark:text-base-600">${it.age < 60 ? Math.max(1, Math.round(it.age)) + 'm' : it.age < 1440 ? Math.floor(it.age / 60) + 'h' : it.age < 10080 ? Math.floor(it.age / 1440) + 'd' : new Date(Date.now() - it.age * 6e4).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></button></li>`)}</ul>` : html`<p class="h-[1.6875rem] flex items-center text-[0.8125rem] text-base-400 dark:text-base-500">No activity</p>`}</div>`; },
            Chats: () => {
              const by = d.by || 'Updated at', down = d.by ? d.down : true;
              const list = bySort({ down }, chatsOf(u.name).filter((c) => c.title.toLowerCase().includes(clean(d.q)) && (!d.show || (d.show === 'archived') === !!c.archived)), by === 'Title' ? (c) => c.title.toLowerCase() : (c) => (by === 'Created at' ? c.made : c.at));
              return html`<div class="flex w-full flex-col">${listBar(d, 'Search Chats', round('act:filterChats', 'Filter', 'filter', 'size-3.75', !!(d.show || d.by)))}${list.length ? html`<div class="flex w-full items-center gap-2 px-2 pt-1 pb-2 text-xs text-base-400 dark:text-base-600">${sortLabel({ by, down }, 'Title', 'min-w-0 flex-1')}${sortLabel({ by, down }, 'Updated at', 'w-24 shrink-0')}<div class="w-4 shrink-0"></div></div>
                <ul class="flex flex-col" aria-label="Chats">${list.slice(0, 60).map((c) => html`<li class="group flex min-h-7 w-full items-center gap-2 px-2 py-1"><button type="button" class="min-w-0 flex-1 truncate text-start text-[0.8125rem] leading-5 text-base-800 transition-colors hover:text-base-1000 dark:text-base-200 dark:hover:text-base-0" data-act="chat:${c.id}">${c.title}</button><div class="w-24 shrink-0 truncate text-[0.6875rem] text-base-400 dark:text-base-500"><span data-tip="${moment((Date.now() - c.at) / 6e4)}">${spoken((Date.now() - c.at) / 6e4)}</span></div><button type="button" class="flex w-4 shrink-0 text-base-400 opacity-0 transition hover:text-base-700 focus:opacity-100 group-hover:opacity-100 dark:text-base-500 dark:hover:text-base-200" aria-label="Delete Chat" title="Delete Chat" data-act="dropChat:${c.id}">${icon('p-trash', 'size-3.5')}</button></li>`)}</ul>` : nothing(d.q || d.show ? 'No results found' : 'No chats found for this user.')}</div>`;
            },
            Preview: () => preview([u.name, ...keysOf(groupsOf(u.name)), ...teamsOf(u.name).map((t) => 'team:' + t.id)]),
          };
          return sided('Edit User', tabs, d.page, content[d.page](), d.page === 'General' && html`<button type="button" class="${ACTION}" data-act="signOut">Sign out all devices</button><button type="button" class="${SAVE}" data-save ${!(d.name.trim() && d.email.trim()) && T.raw('disabled')}>Save</button>`);
        },
        save(d) {
          const u = person(d.id), email = d.email.trim().toLowerCase();
          if (!goodEmail(email, u)) return;
          u.email = email;
          u.role = d.role;
          if (u.name !== T.me) { if (d.name.trim() === u.name) delete st.names[u.name]; else st.names[u.name] = d.name.trim(); }
          else if (d.name.trim()) { T.stored('search').values['p:Profile'] = { ...T.stored('search').values['p:Profile'], 'Profile/Name': d.name.trim() }; window.dispatchEvent(new CustomEvent('tdp:pref', { detail: { page: 'p:Profile', key: 'Profile/Name', value: d.name.trim() } })); }
          T.closeModal();
          redraw();
        },
        act: {
          noFiles: () => T.noFiles(),
          toGroup: (d, id) => { T.closeModal(); T.settings('a:Groups'); DO.editGroup(id); },
          rotate: (d) => ask('Rotate API Key?', 'This will replace the current API key. Integrations using the old key will stop working.', () => { openDialog({ ...d, key: 'sk-' + Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('') }); T.toast('API Key created.'); }, 'Rotate'),
          dropKey: (d) => ask('Delete API Key?', 'This will revoke the current API key.', () => { openDialog({ ...d, key: '' }); T.toast('API Key deleted.'); }, 'Delete'),
          copyKey: (d) => T.copy(d.key),
          signOut: (d) => ask('Sign out all devices?', 'This user will need to sign in again on every device. API keys remain active.', () => { openDialog(d); T.toast('All sessions revoked'); }),
          follow: (d, href) => { if (href) leave(() => T.follow(href)); },
          filterChats: (d, _, button) => filterMenu(button, () => [
            ['Show', d.show, { active: 'Active', archived: 'Archived' }, (v) => { d.show = v; drawDialog(); }],
            ['Sort', d.by === 'Updated at' ? '' : d.by, { Title: 'Title', 'Created at': 'Created at' }, (v) => { d.by = v; d.down = v !== 'Title'; drawDialog(); }]]),
          chat: (d, id) => openChat(id),
          dropChat: (d, id) => ask('Confirm your action', SURE, () => { dropChat(id); openDialog(d); }),
        },
        sort(d, key) { const now = d.by || 'Updated at', down = d.by ? d.down : true; d.down = now === key ? !down : key === 'Updated at'; d.by = key; },
      },

      // AddUserModal.svelte. A CSV file is read here and never leaves the browser
      add: {
        title: () => 'Add User',
        draw(d) {
          const tab = (id, name) => html`<button type="button" class="min-w-fit p-1.5 ${(d.tab || '') === id ? '' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'} transition" data-act="tab:${id}">${name}</button>`;
          const part = (name, control, cls = 'mt-1') => html`<div class="flex flex-col w-full ${cls}"><div class="mb-1 text-xs text-base-500">${name}</div><div class="flex-1">${control}</div></div>`, INPUT = 'w-full text-sm bg-transparent disabled:text-base-500 dark:disabled:text-base-500 outline-hidden';
          return html`<div class="${FRAME} min-h-fit w-[30rem]">${head('Add User')}<div class="flex flex-col w-full px-4 pb-3 dark:text-base-200">
            <div class="flex -mt-2 mb-1.5 gap-1 scrollbar-none overflow-x-auto w-fit text-center text-sm font-normal bg-transparent dark:text-base-200">${tab('', 'Form')}${tab('import', 'CSV Import')}</div>
            <div class="px-1">${d.tab ? html`<div class="mb-3 w-full"><input type="file" accept=".csv" hidden data-csv><button type="button" class="w-full text-sm font-normal py-3 bg-transparent hover:bg-base-100 border border-dashed dark:border-base-850 dark:hover:bg-base-850 text-center rounded-xl" data-act="file">${d.rows ? '1 document(s) selected.' : 'Click here to select a csv file.'}</button></div><div class="text-xs text-base-500">ⓘ Ensure your CSV file includes 4 columns in this order: Name, Email, Password, Role. <button type="button" class="underline dark:text-base-200" data-act="template">Click here to download user import template file.</button></div>`
    : html`${part('Role', html`<select class="w-full capitalize rounded-lg text-sm bg-transparent dark:disabled:text-base-500 outline-hidden" aria-label="Role" data-d="role">${['pending', 'user', 'admin'].map((r) => html`<option value="${r}" ${r === d.role && T.raw('selected')}>${r}</option>`)}</select>`, 'mb-3')}
              ${part('Name', html`<input class="${INPUT}" type="text" aria-label="Name" placeholder="Enter Your Full Name" autocomplete="off" value="${d.name}" data-d="name">`)}<hr class="border-base-100/30 dark:border-base-850/30 my-2.5 w-full">
              ${part('Email', html`<input class="${INPUT}" type="text" inputmode="email" spellcheck="false" aria-label="Email" placeholder="Enter Your Email" autocomplete="off" value="${d.email}" data-d="email">`, '')}
              ${part('Password', secret(d, 'password', 'Enter Your Password', INPUT))}`}</div>
            <div class="flex justify-end pt-3 text-sm font-normal"><button type="button" class="${SAVE}" data-save>Save</button></div></div></div>`;
        },
        save(d, m) {
          if (d.tab) {
            if (!d.rows) { T.toast('File not found.', 'error'); return; }
            let n = 0;
            d.rows.forEach((cells, i) => {
              const [name, email, , role = ''] = cells;
              if (cells.length !== 4 || !ROLE_NAMES[role.toLowerCase()]) T.toast(`Row ${i + 2}: invalid format.`, 'error');
              else if (addUser(name, email, role.toLowerCase())) n++;
            });
            T.toast(`Successfully imported ${n} users.`);
          } else {
            // The browser would ask for each of these
            const empty = ['name', 'email', 'password'].find((key) => !d[key].trim());
            if (empty) { m.querySelector(`[data-d="${empty}"]`).focus(); return; }
            if (!addUser(d.name, d.email, d.role)) return;
          }
          T.closeModal();
          redraw();
        },
        act: { tab: (d, id) => { d.tab = id; drawDialog(); }, file: (d, _, button) => button.parentElement.querySelector('[data-csv]').click(), template: () => T.saveFile('user-import.csv', 'Name,Email,Password,Role\n', 'text/csv') },
        csv(d, rows) { d.rows = rows; drawDialog(); },
      },

      // EditGroupModal.svelte
      group: {
        title: (d) => (d.id ? 'Edit User Group' : 'Add User Group'),
        draw(d) {
          const parent = group(d.parent), from = [parent, ...(parent ? above(parent).reverse() : [])].find((g) => g && (g.models || []).length);
          const label = (id, name) => html`<label for="${id}" class="mb-1 block text-xs text-base-500">${name}</label>`;
          const TRIGGER = 'flex h-7 max-w-56 items-center gap-1.5 rounded-lg border border-base-100/50 bg-base-50/40 ps-2.5 pe-2 text-xs text-base-700 transition-colors dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300';
          const content = {
            General: () => html`<div class="mt-1 flex w-full flex-col">${label('group-name', 'Name')}<input id="group-name" class="${BARE}" type="text" placeholder="Group Name" autocomplete="off" value="${d.name}" data-d="name"></div>
              <div class="my-2">${label('group-description', 'Description')}<textarea id="group-description" rows="1" class="${BARE} resize-none grow-text" placeholder="Group Description" data-d="about">${d.about}</textarea></div>
              <div class="mt-3 mb-1 flex flex-col gap-2">
                ${row('Parent group', html`<button type="button" class="${TRIGGER}" aria-haspopup="menu" aria-label="Parent group" data-act="parent"><span class="min-w-0 flex-1 truncate">${parent ? parent.v.Name : 'No parent'}</span>${icon('down', 'size-3 shrink-0 text-base-400')}</button>`, 'Members of this group inherit access from its parent groups.')}
                ${row('Default models', html`<div class="flex min-w-0 max-w-64 items-center justify-end gap-2">${d.models.length > 0 && html`<button type="button" class="shrink-0 whitespace-nowrap text-xs text-base-500 hover:text-base-700 dark:hover:text-base-300" data-act="inherit">Inherit</button>`}<button type="button" class="${TRIGGER}" aria-haspopup="menu" aria-label="Default models" data-act="models"><span class="min-w-0 flex-1 truncate">${d.models.length ? d.models[0] + (d.models.length > 1 ? ` +${d.models.length - 1}` : '') : 'Inherit'}</span>${icon('down', 'size-3 shrink-0 text-base-400')}</button></div>`, d.models.length ? 'Leave unset to inherit default models. Personal model selections take precedence.' : from ? `${pathOf(from)}: ${from.models.join(', ')}` : 'Global defaults')}
                ${row('Who can share to this group', pick(['No one', 'Members', 'Anyone'].map((x) => [x, x]), d.share, html`aria-label="Who can share to this group" data-d="share"`))}</div>`,
            Permissions: () => html`${parent && html`<p class="text-xs text-base-500 mb-3">Parent permissions are inherited. Disabling a local permission does not revoke inherited access.</p>`}${permissions(d.perms, inherited(d.parent))}`,
            Users: () => usersOf(d, group(d.id)),
            Preview: () => preview(keysOf([group(d.id)])),
          };
          return sided(DIALOGS.group.title(d), d.id ? ['General', 'Permissions', 'Users', 'Preview'] : ['General', 'Permissions'], d.page, content[d.page](),
            ['General', 'Permissions'].includes(d.page) && html`<div>${d.page === 'Permissions' ? html`<button type="button" class="${QUIET}" data-tip="Reset group permissions to match the current default user permissions" data-act="reset">Reset to Defaults</button>` : d.id && html`<button type="button" class="${QUIET}" data-act="remove">Delete group</button>`}</div><button type="button" class="${SAVE}" data-save ${!d.name.trim() && T.raw('disabled')}>Save</button>`);
        },
        save(d) {
          const all = allowed(), own = Object.fromEntries(Object.entries(d.perms).filter(([key, is]) => is !== all[key]));
          let g = group(d.id);
          if (!g) groups().push(g = { id: 'group-' + Date.now().toString(36), n: 0, who: [], v: {} });
          Object.assign(g.v, { Name: d.name.trim(), Description: d.about.trim(), 'Who can share to this group': d.share });
          Object.assign(g, { parent: d.parent, models: d.models, perms: Object.keys(own).length ? own : null });
          T.closeModal();
          redraw();
          T.toast(d.id ? 'Group updated successfully' : 'Group created successfully');
        },
        act: {
          parent: (d, _, button) => T.menu(button, [{ find: 'Search parent groups' }, { label: 'No parent', on: !d.parent, run() { d.parent = ''; drawDialog(); } }, ...candidates(d).map((g) => ({ label: '\u2003'.repeat(Math.min(above(g).length, 6)) + g.v.Name, on: idOf(g) === d.parent, run() { d.parent = idOf(g); drawDialog(); } }))], { cls: 'w-80 max-w-[calc(100vw-2rem)]' }),
          models: (d, _, button) => T.menu(button, () => [{ find: 'Search a model' }, ...T.models().map((m) => ({ label: m.name, on: d.models.includes(m.name), run() { d.models = d.models.includes(m.name) ? d.models.filter((x) => x !== m.name) : [...d.models, m.name]; drawDialog(); return true; } }))], { cls: 'choices' }),
          inherit: (d) => { d.models = []; drawDialog(); },
          reset: (d) => ask('Reset to Defaults', 'Are you sure you want to reset all permissions to their default values? You will still need to save to apply the changes.', () => { openDialog({ ...d, perms: allowed() }); T.toast('Permissions reset to defaults'); }),
          remove(d) {
            const g = group(d.id), up = group(g.parent);
            ask('Delete group', `Delete ${g.v.Name}? ${up ? `Its child groups will move to ${pathOf(up)}.` : 'Its child groups will become top-level groups.'} Permissions and direct memberships belonging to this group will be removed.`, () => {
              groups().forEach((x) => { if (x.parent === d.id) x.parent = g.parent || ''; });
              groups().splice(groups().indexOf(g), 1);
              redraw();
              T.toast('Group deleted successfully');
            });
          },
          member(d, name) { const g = group(d.id); setMembers(g, whoIn(g).includes(name) ? g.who.filter((x) => x !== name) : [...g.who, name]); drawDialog(); redraw(); },
          filterMembers: (d, _, button) => filterMenu(button, () => [
            ['Members', d.members, { members: 'Members', inherited: 'Inherited' }, (v) => { d.members = v; drawDialog(); }],
            ...(d.members === 'inherited' ? [] : [['Role', d.role, ROLE_NAMES, (v) => { d.role = v; drawDialog(); }],
              ['Sort', d.by, { Name: 'Name', Email: 'Email', Role: 'Role', 'Last Active': 'Last Active' }, (v) => { d.by = v; d.down = v === 'Last Active'; drawDialog(); }]])]),
          memberMenu: (d, _, button) => T.menu(button, [{ label: 'Import CSV', icon: 'who:csv', run: () => document.querySelector('[data-people-dialog] [data-csv]').click() }, { label: 'Download CSV Template', icon: 'download', run: () => T.saveFile('group-import.csv', 'Name,Email\n', 'text/csv') }, { title: 'CSV: Name,Email' }]),
          toGroup: (d, id) => openDialog({ kind: 'group', id, page: 'Users', ...groupDraft(group(id)) }),
        },
        sort(d, key) { d.down = d.by === key ? !d.down : key === 'Last Active'; d.by = key; },
        csv(d, rows) {
          const g = group(d.id), had = whoIn(g).length;
          rows.forEach((cells, i) => {
            const u = cells.length === 2 && users.list.find((x) => x.email === clean(cells[1]));
            if (!u) T.toast(`Row ${i + 2}: ${cells.length === 2 ? 'User not found.' : 'Invalid format.'}`, 'error');
            else if (!g.who.includes(u.name)) setMembers(g, [...g.who, u.name]);
          });
          if (g.who.length > had) T.toast(`Successfully imported ${g.who.length - had} users.`);
          drawDialog();
          redraw();
        },
      },
      everyone: {
        title: () => 'Edit Default Permissions',
        draw: (d) => sided('Edit Default Permissions', ['Permissions'], 'Permissions', permissions(d.perms, {}), html`<div><button type="button" class="${QUIET}" data-tip="Reset all permissions to their initial configuration values" data-act="reset">Reset to Defaults</button></div><button type="button" class="${SAVE}" data-save>Save</button>`),
        save(d) { st.defaults = Object.fromEntries(Object.entries(d.perms).filter(([key, is]) => is !== START[key])); T.closeModal(); redraw(); T.toast('Default permissions updated successfully'); },
        act: { reset: (d) => ask('Reset to Defaults', 'Are you sure you want to reset all permissions to their default values? You will still need to save to apply the changes.', () => { openDialog({ ...d, perms: { ...START } }); T.toast('Permissions reset to defaults'); }) },
      },
    };

    // Groups/Users.svelte and InheritedMembers.svelte
    function usersOf(d, g) {
      const filter = round('act:filterMembers', 'Filter', 'filter', 'size-3.75', !!(d.members || d.role || d.by)), LINE = 'group flex min-h-7 w-full items-center gap-2 rounded-xl px-2 py-1';
      const who = (u) => html`<div class="flex min-w-0 flex-1 items-center gap-2">${face(u.name, 'size-5 shrink-0')}<span class="min-w-0 shrink truncate text-[0.8125rem] leading-5 text-base-800 dark:text-base-200">${T.who(u.name)}</span>${u.archived && html`<span class="shrink-0 text-[0.6875rem] leading-5 text-base-500 dark:text-base-400">Archived</span>`}<span class="min-w-0 flex-1 truncate text-[0.6875rem] leading-5 text-base-400 dark:text-base-500">${u.email}</span></div>`;
      if (d.members === 'inherited') {
        // Whoever is in a group below this one gets what this one has
        const below = groups().filter((x) => above(x).includes(g)), list = chosen({ q: d.q }).map((u) => [u, below.filter((x) => whoIn(x).includes(u.name))]).filter(([, via]) => via.length);
        return html`<div class="flex h-full min-h-0 w-full min-w-0 flex-col">${listBar(d, 'Search', filter)}<p class="shrink-0 px-2 pb-2 ${NOTE}">Inherited members are managed in their directly assigned groups.</p>${list.length ? html`<div class="${LABELS}"><div class="min-w-0 flex-1">Name</div><div class="w-40 shrink-0">Inherited via</div></div><ul class="flex flex-col" aria-label="Inherited">${list.map(([u, via]) => html`<li class="${LINE}">${who(u)}<div class="flex w-40 shrink-0 flex-col">${via.map((x) => html`<button type="button" class="truncate text-start text-xs text-base-600 transition hover:text-base-900 dark:text-base-300 dark:hover:text-base-0" title="${pathOf(x)}" data-act="toGroup:${idOf(x)}">${pathOf(x)}</button>`)}</div></li>`)}</ul>` : nothing('No inherited members')}</div>`;
      }
      const is = (u) => whoIn(g).includes(u.name), some = chosen(d).filter((u) => (d.members ? is(u) : !u.archived));
      const list = d.by ? bySort(d, some, COLUMNS[d.by]) : some.slice().sort((a, b) => is(b) - is(a) || a.seen - b.seen);
      return html`<div class="flex h-full min-h-0 w-full flex-col"><input type="file" accept=".csv" hidden data-csv>${listBar(d, 'Search', html`${filter}${round('act:memberMenu', 'Actions', 'dots', 'size-3.5')}`)}${list.length ? html`<div class="${LABELS}"><div class="w-4 shrink-0"></div>${sortLabel(d, 'Name', 'min-w-0 flex-1')}${sortLabel(d, 'Role', 'w-14 shrink-0')}${sortLabel(d, 'Last Active', 'w-20 shrink-0')}</div>
        <div class="min-h-0 flex-1"><ul class="flex flex-col" aria-label="Users">${list.map((u) => html`<li class="${LINE}"><div class="flex w-4 shrink-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 ${!is(u) && 'opacity-0'}">${box(u.name, is(u), html`data-act="member:${u.name}"`)}</div>${who(u)}<div class="w-14 shrink-0"><span class="${PILL} ${ROLES[u.role]}">${u.role}</span></div><div class="w-20 shrink-0 truncate text-[0.6875rem] text-base-400 dark:text-base-500"><span data-tip="${moment(u.seen)}">${spoken(u.seen)}</span></div></li>`)}</ul></div>` : nothing('No users were found.')}</div>`;
    }

    function goodEmail(email, own) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) T.toast("The email format you entered is invalid. Please double-check and make sure you're using a valid email address (e.g., yourname@example.com).", 'error');
      else if (users.list.some((u) => u !== own && u.email === email)) T.toast('Uh-oh! This email is already registered. Sign in with your existing account or choose another email to start anew.', 'error');
      else return true;
      return false;
    }
    function addUser(called, mail, role) {
      const email = mail.trim().toLowerCase();
      let name = called.trim();
      if (!goodEmail(email)) return false;
      for (let n = 2; person(name) || T.faces[name]; n++) name = `${called.trim()} (${n})`;
      if (name !== called.trim()) st.names[name] = called.trim();
      users.list.push({ name, role, email, seen: 0, made: 0 });
      st.added.push(name);
      meet(name);
      return true;
    }
    // Rows of cells, without the head and without empty lines
    const readCsv = (text) => text.split(/\r?\n/).slice(1).filter((line) => line.trim()).map((line) => (line.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).slice(0, line.endsWith(',') ? undefined : -1).map((cell) => cell.replace(/,$/, '').trim().replace(/^"([\s\S]*)"$/, '$1').replace(/""/g, '"')));

    // Another dialog may only ask here. A no goes back to this one
    function ask(title, text, yes, label) { const d = st.dialog; T.confirm(title, text, yes, () => openDialog(d), label); }
    function leave(run) { T.closeModal(); T.closeModal(); run(); }
    function openDialog(d) {
      const of = DIALOGS[d.kind];
      st.dialog = of.start ? of.start(d) : d;
      T.save();
      drawDialog();
    }
    function drawDialog() {
      const d = st.dialog, of = d && DIALOGS[d.kind], old = document.querySelector('[data-people-dialog]');
      if (!of || (d.kind === 'user' && !person(d.id)) || (d.kind === 'group' && d.id && !group(d.id))) { st.dialog = null; return; }
      const content = html`<div class="contents" data-people-dialog>${of.draw(d)}</div>`;
      T.save();
      if (old) {
        const now = document.activeElement, scroll = old.querySelector('[data-content]')?.scrollTop, sel = old.contains(now) && ['d', 'permission', 'act', 'do', 'tabOf', 'sort', 'pick'].filter((key) => now.dataset[key]).map((key) => `[data-${key === 'tabOf' ? 'tab-of' : key}="${CSS.escape(now.dataset[key])}"]`)[0], caret = now.selectionStart;
        const next = el(content);
        old.replaceWith(next);
        if (scroll) next.querySelector('[data-content]').scrollTop = d.kept === d.page ? scroll : 0;
        d.kept = d.page;
        const again = sel && next.querySelector(sel);
        if (again) { again.focus({ preventScroll: true }); if (again.matches('input') && caret !== null) again.setSelectionRange(caret, caret); }
        return;
      }
      d.kept = d.page;
      const m = T.modal(content, '', () => { if (st.dialog === d && !document.querySelector('[data-people-dialog]')) { st.dialog = null; T.save(); } });
      m.setAttribute('aria-label', of.title(d));
      // Every draw of it is of the same dialog, so what is read is always the one that is open
      const now = () => st.dialog, kind = () => DIALOGS[now().kind];
      const save = () => { if (kind().save) kind().save(now(), m); };
      on(m, 'click', '[data-shut]', () => T.closeModal());
      on(m, 'click', '[data-tab-of]', (b) => { Object.assign(now(), { page: b.dataset.tabOf, q: '' }); drawDialog(); });
      on(m, 'click', '[data-save]', save);
      on(m, 'click', '[data-act], [data-do^="act:"]', (hit) => {
        const [name, ...rest] = (hit.dataset.act || hit.dataset.do.slice(4)).split(':');
        if (name === 'reveal') { now().shown = !now().shown; drawDialog(); return; }
        kind().act[name](now(), rest.join(':'), hit);
      });
      on(m, 'click', '[data-permission]', (b) => { now().perms[b.dataset.permission] = !now().perms[b.dataset.permission]; drawDialog(); });
      on(m, 'click', '[data-sort]', (b) => { kind().sort(now(), b.dataset.sort); drawDialog(); });
      on(m, 'input', '[data-d]', (input) => {
        now()[input.dataset.d] = input.value;
        const button = m.querySelector('[data-save]');
        if (input.dataset.live !== undefined) drawDialog();
        else if (button && now().kind !== 'add') button.disabled = !now().name.trim() || (now().kind === 'user' && !now().email.trim());
        T.save();
      });
      on(m, 'change', '[data-csv]', async (input) => { if (input.files[0]) kind().csv(now(), readCsv(await input.files[0].text())); });
      on(m, 'keydown', 'input[data-d]:not([data-live])', (input, e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!m.querySelector('[data-save]')?.disabled) save(); } });
    }

    // ── A card with who somebody is (channel/Messages/Message/ProfilePreview.svelte) ──

    let card = null, cardTimer = 0;
    const closeCard = () => { clearTimeout(cardTimer); if (card) card.remove(); card = null; };
    function openCard(button) {
      const u = person(button.dataset.profile);
      closeCard();
      if (!u) return;
      const here = !u.archived && u.seen < 3, zone = Intl.DateTimeFormat().resolvedOptions().timeZone, line = (sign, name, text) => html`<div class="flex items-start gap-1.5 px-1.5 py-0.5"><dt class="shrink-0 pt-px">${icon(sign, 'size-3')}<span class="sr-only">${name}</span></dt><dd title="${name}">${text}</dd></div>`;
      card = el(html`<div class="owui"><div style="z-index: 10002" class="fixed w-64 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-xl bg-base-0 text-base-900 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.55)] ring-1 ring-base-1000/5 dark:bg-base-850 dark:text-base-100 dark:ring-base-0/10" data-profile-card><div class="text-xs"><div class="px-3 pt-3 pb-2"><div class="flex items-center gap-2">${face(u.name, 'size-7 shrink-0')}<div class="min-w-0 flex-1"><div class="truncate text-[0.8125rem] font-medium leading-4 text-base-900 dark:text-base-100">${T.who(u.name)}</div><div class="-mt-0.25 flex items-center gap-1.5 text-[0.6875rem] leading-4 text-base-500 dark:text-base-400"><span class="size-1.5 shrink-0 rounded-full ${here ? 'bg-green-500' : 'bg-base-400'}" aria-hidden="true"></span><span>${u.archived ? 'Archived' : here ? 'Active' : 'Away'}</span></div></div></div>
        ${groupsOf(u.name).length > 0 && html`<div class="mt-2 flex max-h-16 flex-wrap gap-1 overflow-y-auto scrollbar-hover">${groupsOf(u.name).map((g) => html`<span class="max-w-full break-words rounded-md bg-base-50 px-1.5 py-0.5 text-[0.6875rem] leading-4 text-base-600 dark:bg-base-800/50 dark:text-base-400">${g.v.Name}</span>`)}</div>`}</div>
        <div class="border-t border-base-50/60 p-1.5 dark:border-base-800/30"><dl class="text-[0.625rem] leading-[0.875rem] text-base-500 dark:text-base-400">${line('globe', 'Local time', new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' · ' + zone.split('/').pop().replace(/_/g, ' '))}${!here && line('who:seen', 'Last seen', spoken(u.seen))}</dl></div></div></div></div>`);
      body.append(card);
      const at = button.getBoundingClientRect(), shape = card.firstElementChild, size = shape.getBoundingClientRect();
      shape.style.left = Math.min(at.right + 6, window.innerWidth - size.width - 8) + 'px';
      shape.style.top = Math.max(8, Math.min(at.top + at.height / 2 - size.height / 2, window.innerHeight - size.height - 8)) + 'px';
      card.addEventListener('mouseenter', () => clearTimeout(cardTimer));
      card.addEventListener('mouseleave', () => { cardTimer = setTimeout(closeCard, 200); });
    }
    on(document, 'mouseover', '[data-profile]', (button) => { clearTimeout(cardTimer); if (!card || card.of !== button) { openCard(button); if (card) card.of = button; } });
    on(document, 'mouseout', '[data-profile]', () => { clearTimeout(cardTimer); cardTimer = setTimeout(closeCard, 200); });
    on(document, 'click', '[data-profile]', (button) => { if (card) closeCard(); else openCard(button); });
    document.addEventListener('scroll', closeCard, true);

    // ── Every answer somebody got. The same ones on every visit ──

    const luck = (n, of) => { let x = Math.imul(n ^ (of * 0x9e3779b1), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
    // [how much it is used, how many days ago it was new here, what is asked of it]. * is the name of a theme
    const USED = {
      'Preview Model': [6, 402, ['Text on a card in *', 'What goes with *', 'Sidebar colors for *', 'Darker version of *', 'Headline for the news about *', 'Is * readable in the sun?']],
      'Color Coach': [3, 268, ['Contrast of *', 'An accent for *', 'Light mode for *', 'A calmer hue than *', 'Grays that fit *']],
      'Theme Support': [2, 240, ['* doesn’t show', '* only in dark mode', 'Going back from *', '* on a phone', 'Who put on *?']],
      'Reasoning Model': [1.8, 330, ['Compare * with ours', 'Plan for a week with *', 'Why * feels heavy']],
      'Theme Maker': [1.5, 156, ['A theme like *', '* with our blue', '* without the animation', 'Round corners for *']],
      'Release Writer': [0.7, 120, ['Notes for *', 'Two lines about *']],
    };
    const TOOLS = { 'Color Coach': ['contrast', 'nearest_passing'], 'Theme Maker': ['make_theme', 'check_theme'], 'Release Writer': ['who_is_away'] };
    // Answers on a usual working day. The visitor's are those of Settings > Usage
    const RATE = { 'Jonas Weber': 9, 'Mia Chen': 8, 'Priya Nair': 6.5, 'Leah Novak': 5, 'Omar Haddad': 4, 'Sofia Rossi': 3.6, 'Kenji Mori': 3, 'Amara Okafor': 2.2 };
    const themes = Object.values(T.contents.themes).map((name) => name.replace(/ \(.*\)$/, '')), folderNames = Object.fromEntries((T.contents.folders || []).map((f) => [f.id, f.name]));
    const mine = () => { const seen = {}; document.querySelectorAll('.side-item[data-days][data-chat]').forEach((r) => { seen[r.dataset.chat] = seen[r.dataset.chat] || { id: r.dataset.chat, user: T.me, title: r.querySelector('.label').textContent.trim(), days: Number(r.dataset.days), madeDays: Number(r.dataset.made || r.dataset.days) }; }); return Object.values(seen); };
    let answers = null, madeAt = 0;
    function events() {
      if (answers && Date.now() - madeAt < 9e5) return answers;
      const out = [], now = Date.now(), midnight = new Date().setHours(0, 0, 0, 0), own = T.contents.chats || [];
      let before = { messages: 0, chats: 0, tokens: 0 };
      const pickModel = (seed, ago) => { const list = Object.keys(USED).filter((m) => ago < USED[m][1]), all = list.reduce((n, m) => n + USED[m][0], 0); let at = luck(seed, 11) * all; return list.find((m) => (at -= USED[m][0]) < 0) || list[0]; };
      function day(user, u, ago, n, chats, tokens) {
        const start = new Date(midnight);
        start.setDate(start.getDate() - ago);
        // Today isn't over yet
        const [from, to] = ago ? [8.5 * 36e5, 18 * 36e5] : [Math.min(8 * 36e5, (now - midnight) * 0.7), Math.min(18 * 36e5, now - midnight - 6e4)];
        const known = user === T.me ? own.filter((c) => c.days === ago) : T.contents.shared.filter((c) => c.by === user && c.days === ago);
        let left = tokens;
        for (let s = 0, i = 0; s < chats; s++) {
          const seed = u * 1e5 + ago * 64 + s, model = pickModel(seed, ago), size = Math.floor((s + 1) * n / chats) - i, ideas = USED[model][2];
          const chat = known[s] ? { id: known[s].key, user, title: known[s].title, folder: folderNames[known[s].folder] || '' }
            : { id: `${user === T.me ? 'mine' : 'user'}-${u}-${ago}-${s}`, user, title: ideas[Math.floor(luck(seed, 12) * ideas.length)].replace('*', themes[Math.floor(luck(seed, 13) * themes.length)]), folder: '', helper: user !== T.me && luck(seed, 14) > 0.95 };
          const begin = from + (to - from) * (s + luck(seed, 15) * 0.6) / chats, gap = Math.min(7 * 6e4, (to - from) / chats * 0.35 / Math.max(1, size));
          for (let k = 0; k < size; k++, i++) {
            const at = start.getTime() + begin + k * gap * (0.6 + 0.8 * luck(seed * 8 + k, 16)), some = tokens ? (i === n - 1 ? left : Math.round(tokens / n * (0.5 + luck(seed * 8 + k, 17)))) : Math.round(500 + 2600 * luck(seed * 8 + k, 17) ** 2);
            const all = tokens ? Math.min(left, some) : some, input = Math.round(all * (0.5 + 0.25 * luck(seed * 8 + k, 18)));
            left -= all;
            if (at <= now) out.push({ at, user, model, chat, input, output: all - input, failed: luck(seed * 8 + k, 19) > 0.985, seed: seed * 8 + k });
          }
        }
      }
      for (let ago = 0; ago <= 401; ago++) {
        const sum = T.usedIn(ago + 1), n = sum.messages - before.messages;
        if (n > 0) day(T.me, 0, ago, n, Math.min(n, Math.max(1, sum.chats - before.chats)), sum.tokens - before.tokens);
        before = sum;
        const date = new Date(midnight);
        date.setDate(date.getDate() - ago);
        Object.keys(RATE).forEach((name, i) => {
          const u = person(name);
          if (!u || ago > u.made) return;
          const seed = (i + 1) * 1e4 + ago, busy = Math.round(RATE[name] * T.workload(date) * (luck(seed, 21) < 0.1 ? 0 : 0.35 + 1.3 * luck(seed, 22)) * Math.min(1, 0.4 + (u.made - ago) / 150));
          if (busy) day(name, i + 1, ago, busy, Math.ceil(busy / 3));
        });
      }
      madeAt = now;
      return answers = out.sort((a, b) => a.at - b.at);
    }
    const isGone = (id) => (st.gone || []).includes(id);
    // The visitor's chats are the ones in the sidebar
    function chatsOf(name) {
      if (name === T.me) return mine().map((c) => ({ ...c, at: Date.now() - Math.max(c.days, 0.02) * DAY, made: Date.now() - Math.max(c.madeDays, 0.02) * DAY }));
      const found = new Map();
      events().forEach((e) => { if (e.user !== name || e.chat.helper || isGone(e.chat.id)) return; const c = found.get(e.chat.id) || { ...e.chat, made: e.at }; c.at = e.at; found.set(c.id, c); });
      return [...found.values()];
    }
    function openChat(id) {
      if (mine().some((c) => c.id === id)) leave(() => T.chat(id));
      else if (T.contents.shared.some((c) => c.key === id)) leave(() => T.follow('/s/' + id));
      else T.toast('This preview only has the title of this chat', 'error');
    }
    function dropChat(id) { st.gone = [...(st.gone || []), id]; T.save(); }

    function activityOf(name) {
      const list = [], C = T.contents, add = (age, did, what, to) => list.push({ age, did, what, to }), time = (m) => { const at = new Date(Date.now() - m.days * DAY), [h, min] = m.hm.split(':'); return (Date.now() - at.setHours(h, min, 0, 0)) / 6e4; };
      C.notes.forEach((x) => { if (x.by === name) add(x.made, 'created', x.title, '/notes/' + x.id); });
      C.tasks.forEach((t) => {
        const title = `#${t.number} ${t.title}`, to = '/tasks/' + t.id;
        if (t.by === name) add(t.made, 'created', title, to);
        t.comments.forEach((c) => [c, ...c.replies].forEach((x) => { if (x.who === name) add(x.age, 'commented on', title, to); }));
      });
      C.channels.forEach((c) => c.messages.forEach((m) => [m, ...m.thread].forEach((x) => { if (x.who === name && x.days !== undefined) add(time(x), 'posted in', c.name, '/channels/' + c.name); })));
      ['models', 'prompts', 'tools', 'skills'].forEach((kind) => C.workspace[kind].forEach((x) => { if (x.owner === name) add(x.minutes, 'saved a new version of', x.name, '/workspace/' + kind); }));
      return list.filter((x) => x.age >= 0).sort((a, b) => a.age - b.age).slice(0, 50);
    }

    // ── Settings, Analytics (admin/Analytics/Dashboard.svelte, UsageChart.svelte) ──

    const RANGES = ['Last 24 hours', 'Last 7 days', 'Last 30 days', 'Last 90 days', 'Year to date', 'Last 12 months', 'All time', 'Custom range'];
    const EVERY = { '10 min': 10, Hourly: 60, '3 hours': 180, '6 hours': 360, Daily: 1440 };
    const everyOf = (range) => (range === RANGES[0] ? ['10 min', 'Hourly', 'Daily'] : range === RANGES[1] ? ['Hourly', 'Daily'] : range === RANGES[2] ? ['6 hours', '3 hours', 'Hourly', 'Daily'] : ['Daily']);
    const VIEWS = { usage: 'Analytics', leaderboard: 'Leaderboard', feedback: 'Feedback' };
    const stats = T.store('places:analytics', { range: 'Last 7 days', from: '', to: '', group: '', view: 'Overview', metric: 'Tokens', every: '', compare: false, chart: 'Volume', only: '', table: 'Models', by: 'Total', down: true, q: '', model: '', order: 'Tokens', falling: true, size: '', page: 0, helpers: true });
    const colorOf = (id) => `hsl(${([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0) % 360 + 360) % 360} 65% 52%)`;
    const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }), brief = (n) => compact.format(n), full = (n) => n.toLocaleString('en-US');
    const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n)));
    const percent = (part, all) => (all <= 0 || part <= 0 ? '0%' : part / all < 0.001 ? '<0.1%' : (part / all * 100).toFixed(1) + '%');
    const midnightOf = (ago, from = Date.now()) => { const d = new Date(new Date(from).setHours(0, 0, 0, 0)); d.setDate(d.getDate() - ago); return d.getTime(); };
    // From when to when, or null while two dates are missing or the wrong way round
    function span() {
      const now = Date.now(), i = RANGES.indexOf(stats.range), first = (events()[0] || { at: now }).at;
      if (i === 7) { const [a, b] = [stats.from, stats.to].map((d) => d && new Date(d + 'T00:00').getTime()); return a && b && a <= b ? [a, midnightOf(-1, b)] : null; }
      return [[() => now - DAY, () => midnightOf(6), () => midnightOf(29), () => midnightOf(89), () => new Date(new Date().getFullYear(), 0, 1).getTime(), () => midnightOf(365), () => midnightOf(0, first)][i](), now];
    }
    const inGroup = () => { const g = group(stats.group); return g ? (e) => whoIn(g).includes(e.user) : () => true; };
    const within = ([from, to]) => { const fits = inGroup(); return events().filter((e) => e.at >= from && e.at < to && fits(e)); };
    const interval = () => (everyOf(stats.range).includes(stats.every) ? stats.every : everyOf(stats.range)[0]);
    const amount = (e) => (stats.metric === 'Tokens' ? e.input + e.output : 1);
    // [when it starts, { model: how much }] for every bar
    function buckets([from, to]) {
      const step = EVERY[interval()] * 6e4, out = [];
      if (step === DAY) for (let at = midnightOf(0, from); at < to; at = midnightOf(-1, at)) out.push([at, {}]);
      else for (let at = Math.floor(from / step) * step; at < to; at += step) out.push([at, {}]);
      let i = 0;
      within([from, to]).forEach((e) => { while (i < out.length - 1 && out[i + 1][0] <= e.at) i++; out[i][1][e.model] = (out[i][1][e.model] || 0) + amount(e); });
      return out;
    }
    const sumOf = (models) => Object.entries(models).reduce((n, [id, x]) => n + (!stats.only || stats.only === id ? x : 0), 0);
    const ceil4 = (max) => { if (max <= 4) return 4; const step = 10 ** Math.floor(Math.log10(max)); return Math.ceil(max / step) * step; };
    const when = (at, daily = interval() === 'Daily') => new Date(at).toLocaleString('en-US', daily ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const clock = (at) => new Date(at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const dated = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const whole = (at) => (interval() === 'Daily' ? dated(at) : `${dated(at)} · ${clock(at)}–${clock(at + EVERY[interval()] * 6e4)}`);

    const setter = (key, name, text = name, more = '') => html`<button type="button" class="analytics-tab ${more && 'disabled:opacity-40 disabled:cursor-default'} ${stats[key] === name && 'tab-selected'}" aria-pressed="${String(stats[key] === name)}" data-set="${key}:${name}" ${more}>${text}</button>`;
    const chooser = (key, options, name, cls, now = stats[key]) => html`<select class="${cls}" aria-label="${name}" data-pick-stat="${key}">${options.map(([id, text]) => html`<option value="${id}" ${id === now && T.raw('selected')}>${text}</option>`)}</select>`;
    const same = (list) => list.map((x) => [x, x]);
    const title = () => html`<h2 class="text-sm font-normal text-base-900 dark:text-base-0 shrink-0"><select class="flex items-center gap-1 pe-5 bg-transparent text-sm font-normal text-base-900 dark:text-base-0" aria-label="View" data-view>${Object.entries(VIEWS).map(([id, name]) => html`<option value="${id}" ${id === (st.page.view || 'usage') && T.raw('selected')}>${name}</option>`)}</select></h2>`;
    const lines = (top) => [1, 0.75, 0.5, 0.25, 0].map((part) => html`<div class="absolute inset-x-0 flex items-center gap-2 pointer-events-none translate-y-1/2" style="bottom:${part * 100}%"><span class="w-10 shrink-0 text-right text-[0.6875rem] tabular-nums">${brief(top * part)}</span><span class="h-px flex-1 bg-base-100 dark:bg-base-850/50"></span></div>`);
    let drawn = null; // what the chart that is shown was made of, for its tooltip
    function chart(range) {
      const now = buckets(range), length = now.length, comparing = stats.compare && stats.chart === 'Volume' && stats.range !== 'All time';
      const past = comparing ? buckets([range[0] - (range[1] - range[0]), range[0]]) : [], before = now.map((_, i) => past[i + Math.max(0, past.length - length)] || [0, {}]);
      const totals = {};
      now.forEach(([, models]) => Object.entries(models).forEach(([id, n]) => { totals[id] = (totals[id] || 0) + n; }));
      const ids = Object.keys(totals).sort((a, b) => totals[b] - totals[a]), shown = stats.only ? [stats.only] : ids, top = ceil4(Math.max(0, ...now.map(([, m]) => sumOf(m)), ...before.map(([, m]) => sumOf(m)))), activity = stats.chart === 'Activity';
      drawn = { now, before, comparing, shown, totals };
      const place = (i) => (i + 0.5) / length * 100, path = (list) => list.map(([, m], i) => `${place(i).toFixed(2)},${(100 - sumOf(m) / top * 100).toFixed(2)}`).join(' '), color = stats.only ? colorOf(stats.only) : 'currentColor';
      const mark = (dashed) => html`<svg width="16" height="8" aria-hidden="true" class="text-base-900 dark:text-base-200 ${dashed && 'opacity-50'}"><path d="M0 4H16" stroke="${color}" stroke-width="1.5" ${dashed && T.raw('stroke-dasharray="4 3"')}></path></svg>`;
      const days = [...new Set([0, Math.floor((length - 1) / 2), length - 1])];
      return html`<div class="min-w-0 text-xs font-normal text-base-500 dark:text-base-400" data-chart>
        <div class="h-5 mb-2 flex min-w-0 items-center justify-between gap-3 text-[0.6875rem] tabular-nums" aria-live="polite" aria-atomic="true"><span class="truncate" data-told>${stats.only || 'All models'}</span>${comparing ? html`<span class="flex shrink-0 items-center gap-3 text-[0.625rem]"><span class="flex items-center gap-1.5">${mark()}Current</span><span class="flex items-center gap-1.5">${mark(true)}Previous</span></span>` : html`<span class="shrink-0 whitespace-nowrap" data-sum>${stats.metric}</span>`}</div>
        <div class="relative" role="group" aria-label="${stats.metric}. Use arrow keys to explore the chart" data-plot>${activity ? html`<div class="overflow-y-auto overscroll-contain" style="max-height:50vh">${shown.map((id, r) => {
    const values = now.map(([, m]) => m[id] || 0), peak = Math.max(1, ...values);
    return html`<div class="grid grid-cols-[7rem_minmax(0,1fr)] gap-2 items-center" style="height:28px"><button type="button" class="text-left truncate py-1" title="${id}" aria-pressed="${String(stats.only === id)}" data-set="only:${id}">${id}</button><button type="button" class="relative h-6 bg-base-100/70 dark:bg-base-850/40 focus-visible:outline focus-visible:outline-1 focus-visible:outline-base-400" tabindex="${r ? -1 : 0}" aria-label="${id}" data-lane="${id}"><svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 ${length} 1" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges" fill="${colorOf(id)}">${values.map((n, i) => n > 0 && html`<rect x="${i}" y="0" width="1" height="1" opacity="${(0.25 + 0.75 * n / peak).toFixed(2)}"></rect>`)}</svg></button></div>`;
  })}</div>` : html`<div class="relative h-40 pl-12">${lines(top)}<div class="relative h-full">
            ${comparing && html`<svg class="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-base-900 dark:text-base-200" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${path(before)}" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5" vector-effect="non-scaling-stroke"></polyline><polyline points="${path(now)}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"></polyline></svg>`}
            ${now.map(([at, models], i) => html`<button type="button" class="absolute bottom-0 top-0 flex justify-center items-end focus-visible:outline focus-visible:outline-1 focus-visible:outline-base-400" tabindex="${i ? -1 : 0}" aria-label="${when(at)}: ${full(sumOf(models))} ${stats.metric}" style="left:${place(i).toFixed(3)}%;width:${(comparing ? 100 / length : Math.min(100 / length, 12)).toFixed(3)}%;transform:translateX(-50%)" data-point="${i}">${!comparing && html`<span class="w-3/4 max-w-12 h-full flex flex-col-reverse justify-start">${shown.map((id) => models[id] > 0 && html`<span class="block shrink-0 w-full" style="height:${(models[id] / top * 100).toFixed(2)}%;background:${colorOf(id)}"></span>`)}</span>`}</button>`)}</div></div>`}
          <div class="pointer-events-none absolute inset-y-0 right-0 z-10" style="left:${activity ? '7.5rem' : '3rem'}" aria-hidden="true" data-line hidden><div class="absolute inset-y-0 w-px bg-base-400/70 dark:bg-base-300/70"></div></div></div>
        <div class="relative mt-2 h-4 text-[0.625rem] tabular-nums" style="margin-left:${activity ? '7.5rem' : '3rem'}">${days.map((i, k) => html`<span class="absolute whitespace-nowrap" style="left:${place(i)}%;transform:${length > 1 && !k ? 'none' : length > 1 && k === days.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)'}">${when(now[i][0])}</span>`)}</div>
        <div class="mt-2 grid items-center gap-x-4 gap-y-1 text-[0.6875rem]" style="grid-template-columns:repeat(auto-fill,minmax(12rem,1fr))"><button type="button" class="py-1 text-left ${!stats.only && 'text-base-900 dark:text-base-200'}" aria-pressed="${String(!stats.only)}" data-set="only:">All models</button>${ids.map((id) => html`<button type="button" class="flex min-w-0 max-w-full items-center gap-1.5 py-1 text-left hover:text-base-900 dark:hover:text-base-100" style="opacity:${stats.only && stats.only !== id ? 0.45 : 1}" aria-pressed="${String(stats.only === id)}" data-set="only:${id}"><span class="size-2 shrink-0" style="background:${colorOf(id)}"></span><span class="max-w-40 truncate">${id}</span><span class="ml-auto w-14 shrink-0 text-right tabular-nums text-base-500 dark:text-base-400" data-of="${id}">${brief(totals[id])}</span></button>`)}</div>
        <p class="mt-1 text-[0.6875rem] text-base-500 dark:text-base-400">${activity ? 'Intensity relative to each model’s peak. Blank means no recorded usage.' : 'Select a model to isolate it.'} · Server time</p></div>`;
    }
    const PICK = 'w-fit pe-8 rounded-sm px-2 text-xs bg-transparent outline-none text-end', DATE = 'w-fit rounded-sm px-2 text-xs bg-transparent outline-none dark:scheme-dark';
    function usage() {
      const range = span(), sessions = stats.view === 'Sessions';
      const top = html`<div class="flex flex-wrap items-center justify-between mb-1 gap-x-4 gap-y-2">${title()}<div class="flex items-center gap-2 flex-wrap justify-end min-w-0">${groups().length > 0 && chooser('group', [['', 'All Users'], ...groups().map((g) => [idOf(g), g.v.Name])], 'User group', PICK)}
          ${stats.range === 'Custom range' && html`<input type="date" class="${DATE}" aria-label="Start date" value="${stats.from}" max="${stats.to}" data-pick-stat="from"><span class="text-xs text-base-400">–</span><input type="date" class="${DATE}" aria-label="End date" value="${stats.to}" min="${stats.from}" data-pick-stat="to">`}${chooser('range', same(RANGES), 'Date range', PICK)}</div></div>
        <div class="flex items-center gap-4 mb-2.5" role="group" aria-label="Analytics view">${setter('view', 'Overview')}${setter('view', 'Sessions')}</div>`;
      if (!range) return html`${top}<div class="my-10 text-center text-xs text-base-500 dark:text-base-400">Choose a valid start and end date.</div>`;
      if (sessions) return html`${top}${explorer(range)}`;
      const all = within(range), sum = (list, key) => list.reduce((n, e) => n + e[key], 0), count = (list, key) => new Set(list.map(key)).size, tokens = sum(all, 'input') + sum(all, 'output');
      const by = {}, key = stats.table === 'Models' ? 'model' : 'user';
      all.forEach((e) => (by[e[key]] = by[e[key]] || []).push(e));
      const rows = Object.entries(by).map(([name, list]) => { const input = sum(list, 'input'), output = sum(list, 'output'); return { name, Name: (key === 'user' ? called(name) : name).toLowerCase(), Messages: list.length, Users: count(list, (e) => e.user), Chats: count(list, (e) => e.chat.id), Input: input, Output: output, Total: input + output, Share: stats.metric === 'Tokens' ? input + output : list.length }; });
      const heads = key === 'model' ? ['Messages', 'Users', 'Chats', 'Input', 'Output', 'Total'] : ['Messages', 'Input', 'Output', 'Total'], order = [...heads, 'Name', 'Share'].includes(stats.by) ? stats.by : 'Total', whole = stats.metric === 'Tokens' ? tokens : all.length;
      rows.sort((a, b) => (stats.down ? -1 : 1) * (a[order] < b[order] ? -1 : a[order] > b[order] ? 1 : 0));
      const th = (id, name, end = 'justify-end') => html`<th scope="col" class="font-normal select-none ${end && 'text-end'}" aria-sort="${sorted(order === id, stats.down)}"><button type="button" class="flex w-full gap-1.5 items-center px-2.5 py-1.5 ${end}" data-rank="${id}">${name}${arrow(order === id, stats.down)}</button></th>`;
      return html`${top}<dl class="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-base-500 dark:text-base-400">${[['Tokens', tokens, short], ['Input', sum(all, 'input'), short], ['Output', sum(all, 'output'), short], ['Messages', all.length, full], ['Chats', count(all, (e) => e.chat.id), full], ['Users', count(all, (e) => e.user), full]].map(([name, n, form]) => html`<div class="flex items-baseline gap-1.5 whitespace-nowrap"><dt>${name}</dt><dd class="tabular-nums text-base-900 dark:text-base-200" title="${full(n)}">${form(n)}</dd></div>`)}</dl>
        <section class="mt-3 min-w-0" aria-label="Usage over time"><div class="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs"><div class="flex items-center gap-3" role="group" aria-label="Usage metric">${setter('metric', 'Tokens')}${setter('metric', 'Messages')}</div>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1">${stats.chart === 'Volume' && html`<button type="button" class="analytics-tab disabled:opacity-40 disabled:cursor-default ${stats.compare && stats.range !== 'All time' && 'tab-selected'}" aria-pressed="${String(stats.compare && stats.range !== 'All time')}" title="${stats.range === 'All time' ? 'Choose a date range to compare' : 'Compare to previous period'}" data-do="compare" ${stats.range === 'All time' && T.raw('disabled')}>Compare</button>`}<div class="flex items-center gap-3" role="group" aria-label="Chart view">${setter('chart', 'Volume')}${setter('chart', 'Activity')}</div>${chooser('every', same(Object.keys(EVERY).filter((x) => everyOf(stats.range).includes(x))), 'Chart interval', 'w-fit pe-5 py-1 text-xs bg-transparent outline-none text-base-500 dark:text-base-400', interval())}</div></div>
          ${all.length ? chart(range) : html`<div class="h-40 flex items-center justify-center text-xs text-base-500 dark:text-base-400">No activity in this period</div>`}</section>
        <div class="mt-4 min-w-0"><div class="mb-2 flex items-center gap-3">${setter('table', 'Models')}${setter('table', 'Users')}</div>
        <div class="scrollbar-hidden relative whitespace-nowrap overflow-x-auto max-w-full"><table class="w-full text-xs tabular-nums text-start text-base-500 dark:text-base-400 table-auto"><thead class="text-[0.6875rem] font-normal text-base-500 bg-transparent dark:text-base-400"><tr><th scope="col" class="font-normal px-2.5 py-1.5 w-8">#</th>${th('Name', stats.table.slice(0, -1), '')}${heads.map((name) => th(name, name))}${th('Share', stats.metric === 'Tokens' ? 'Token share' : 'Message share')}</tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => html`<tr class="text-xs ${key === 'model' && 'cursor-pointer hover:bg-base-50 dark:hover:bg-base-800 transition-colors'}" ${key === 'model' && html`data-do="model:${r.name}"`}><td class="font-normal px-3 py-1.5 text-base-400">${i + 1}</td><td class="font-normal px-3 py-1.5 text-base-900 dark:text-base-0"><div class="flex items-center gap-2">${key === 'model' ? html`<img class="size-5 rounded-md object-cover shrink-0" alt="" src="${LOGO}"><button type="button" class="truncate max-w-[9.375rem] text-start">${r.name}</button>` : html`<button type="button" class="flex shrink-0" aria-label="${r.name}" data-profile="${r.name}">${face(r.name, 'size-5 shrink-0')}</button><span class="truncate max-w-[9.375rem]">${T.who(r.name)}</span>`}</div></td>${heads.map((name) => html`<td class="font-normal px-3 py-1.5 text-end">${name.length > 5 || name === 'Chats' || name === 'Users' ? name === 'Output' ? short(r[name]) : full(r[name]) : short(r[name])}</td>`)}<td class="font-normal px-3 py-1.5 text-end text-base-400"><div class="flex items-center justify-end gap-2 tabular-nums"><div class="h-1 w-16 bg-base-100 dark:bg-base-800 overflow-hidden" aria-hidden="true"><div class="h-full ${key === 'user' && 'bg-base-400'}" style="width:${(r.Share / whole * 100).toFixed(1)}%${key === 'model' ? ';background-color:' + colorOf(r.name) : ''}"></div></div><span class="w-12">${percent(r.Share, whole)}</span></div></td></tr>`) : html`<tr><td colspan="9" class="font-normal px-3 py-1.5 text-center text-base-400">No data</td></tr>`}</tbody></table></div></div>
        <div class="mt-2 text-[0.6875rem] text-base-500 dark:text-base-400">Message counts are based on assistant responses. Token counts are estimates and may not reflect actual API usage</div>`;
    }

    // ── Its sessions (SessionExplorer.svelte, SessionSignals.svelte, SessionDetail.svelte) ──

    const SIZES = [[0, 1, '0'], [1, 1e3, '<1K'], [1e3, 1e4, '1K–<10K'], [1e4, 1e5, '10K–<100K'], [1e5, 1e6, '100K–<1M'], [1e6, Infinity, '≥1M']];
    const SESSION = { Session: (s) => s.title.toLowerCase(), User: (s) => called(s.user).toLowerCase(), 'Last active': (s) => s.to, Responses: (s) => s.list.length, Tokens: (s) => s.tokens, 'Response errors': (s) => s.errors, Span: (s) => s.to - s.from };
    const lasted = (ms) => (ms < 6e4 ? Math.round(ms / 1e3) + 's' : ms < 36e5 ? Math.round(ms / 6e4) + 'm' : (ms / 36e5).toFixed(1) + 'h');
    const took = (seconds) => (seconds < 1 ? Math.round(seconds * 1000) + 'ms' : seconds < 60 ? seconds.toFixed(1) + 's' : (seconds / 60).toFixed(1) + 'm');
    function sessionsOf(range) {
      const found = new Map();
      within(range).forEach((e) => { if (isGone(e.chat.id)) return; if (!found.has(e.chat.id)) found.set(e.chat.id, { ...e.chat, model: e.model, from: e.at, tokens: 0, errors: 0, list: [] }); const s = found.get(e.chat.id); s.list.push(e); s.to = e.at; s.tokens += e.input + e.output; s.errors += e.failed ? 1 : 0; });
      return [...found.values()];
    }
    function explorer(range) {
      const sum = (l, of) => l.reduce((n, s) => n + of(s), 0), q = clean(stats.q);
      const found = sessionsOf(range).filter((s) => (!stats.model || s.model === stats.model) && (stats.helpers || !s.helper) && `${s.title} ${called(s.user)} ${s.folder}`.toLowerCase().includes(q));
      const counts = SIZES.map(([a, b]) => found.filter((s) => s.tokens >= a && s.tokens < b).length), peak = Math.max(1, ...counts), unit = Math.max(1, 10 ** Math.floor(Math.log10(peak / 4))), top = Math.ceil(peak / 4 / unit) * unit * 4;
      const size = stats.size === '' ? null : Number(stats.size), of = SESSION[stats.order], list = found.filter((s) => size === null || (s.tokens >= SIZES[size][0] && s.tokens < SIZES[size][1])).sort((a, b) => (stats.falling ? -1 : 1) * (of(a) < of(b) ? -1 : of(a) > of(b) ? 1 : 0));
      const page = Math.min(stats.page, Math.max(0, Math.ceil(list.length / 20) - 1)), max = Math.max(1, ...found.map((s) => s.tokens)), answers = sum(found, (s) => s.list.length), OUT = 'focus-visible:outline focus-visible:outline-1 focus-visible:outline-base-400';
      return html`<section aria-label="Sessions" class="min-w-0 flex-1 text-xs text-base-500 dark:text-base-400" data-sessions>
        <section class="mb-4 text-xs font-normal text-base-500 dark:text-base-400" aria-label="Session summary"><dl class="flex flex-wrap items-baseline gap-x-4 gap-y-1">${[['Sessions', brief(found.length)], ['Prompts', brief(answers)], ['Recorded tokens', brief(sum(found, (s) => s.tokens))], ['Response errors', answers ? (sum(found, (s) => s.errors) / answers * 100).toFixed(1) + '%' : '-']].map(([name, n]) => html`<div class="flex items-baseline gap-1.5 whitespace-nowrap"><dt>${name}</dt><dd class="tabular-nums text-base-900 dark:text-base-200">${n}</dd></div>`)}</dl>
        ${found.length > 0 && html`<figure class="mt-4" aria-label="Sessions by recorded token usage"><figcaption class="flex items-center justify-between gap-3 mb-3 text-[0.6875rem]"><span>Sessions by recorded token usage</span>${size === null ? html`<span>Sessions</span>` : html`<button type="button" class="py-1 hover:text-base-900 dark:hover:text-base-100" data-set="size:">All sessions</button>`}</figcaption>
          <div class="relative h-40 pl-12">${lines(top)}<div class="relative flex h-full">${SIZES.map(([, , name], i) => html`<button type="button" class="relative flex flex-1 min-w-0 items-end justify-center ${OUT}" ${!counts[i] && T.raw('disabled')} aria-pressed="${String(size === i)}" aria-label="${name} Recorded tokens: ${counts[i]} Sessions" data-set="size:${i}"><span class="relative w-3/4 max-w-12 bg-base-400 dark:bg-base-500" style="height:${counts[i] / top * 100}%;opacity:${size === null || size === i ? 1 : 0.3}">${counts[i] > 0 && html`<span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-max whitespace-nowrap text-[0.6875rem] tabular-nums text-base-700 dark:text-base-300">${brief(counts[i])}</span>`}</span></button>`)}</div></div>
          <div class="ml-12 mt-2 flex text-[0.625rem] tabular-nums">${SIZES.map(([, , name]) => html`<span class="flex-1 min-w-0 text-center whitespace-nowrap">${name.replace('–<', '–')}</span>`)}</div><p class="mt-3 text-[0.625rem] text-base-500 dark:text-base-400">Select a range to filter sessions. Partial usage is included.</p></figure>`}</section>
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3"><input type="text" class="min-w-0 h-7 w-full sm:w-56 bg-transparent p-0 text-xs text-base-500 dark:text-base-400 placeholder:text-base-400 outline-none focus:text-base-900 dark:focus:text-base-100" aria-label="Search sessions" placeholder="Search sessions, users or folders" autocomplete="off" value="${stats.q}" data-session-find>
          <div class="flex w-full sm:w-auto items-center gap-x-4">${chooser('model', [['', 'All models'], ...same(Object.keys(USED).sort())], 'Model', 'min-w-0 w-fit max-w-40 pe-5 py-1 text-xs bg-transparent outline-none text-base-500 dark:text-base-400')}<div class="ms-auto shrink-0">${round('sessionMenu', 'Session options', 'dots', 'size-3.5')}</div></div></div>
        <div class="min-h-40">${list.length ? html`<div class="max-h-[22rem] overflow-auto scrollbar-hover"><table class="session-table w-full text-start text-xs tabular-nums whitespace-nowrap"><thead class="sticky top-0 z-10 bg-base-0 dark:bg-base-900 text-[0.6875rem]"><tr>${Object.keys(SESSION).map((name, i) => html`<th scope="col" class="font-normal" aria-sort="${sorted(stats.order === name, stats.falling)}" ${name === 'Span' && T.raw('title="First to last saved message, including idle time"')}><button type="button" class="w-full flex gap-1.5 items-center px-2.5 py-1.5 text-start font-normal cursor-pointer select-none ${i > 2 && 'justify-end'} ${OUT}" data-session-by="${name}">${name}${arrow(stats.order === name, stats.falling)}</button></th>`)}</tr></thead>
          <tbody>${list.slice(page * 20, page * 20 + 20).map((s) => html`<tr class="cursor-pointer hover:bg-base-50 dark:hover:bg-base-800 transition-colors" data-do="session:${s.id}"><td class="px-2.5 py-1.5"><button type="button" class="text-start block w-full max-w-[12rem] sm:max-w-80 rounded-sm ${OUT}"><span class="block truncate text-base-900 dark:text-base-200" title="${s.title}">${s.title}</span><span class="flex items-center gap-2 text-[0.6875rem] text-base-500 dark:text-base-400 mt-0.5"><span class="truncate max-w-40">${s.folder || s.model}</span>${s.helper && html`<span class="shrink-0">Subagent</span>`}</span></button></td>
            <td class="px-2.5 py-1.5"><span class="flex items-center gap-1.75"><button type="button" class="flex shrink-0" aria-label="${s.user}" data-profile="${s.user}">${face(s.user, 'size-4 shrink-0')}</button><span class="block max-w-28 truncate">${T.who(s.user)}</span></span></td><td class="px-2.5 py-1.5">${when(s.to, false)}</td><td class="px-2.5 py-1.5 text-end">${s.list.length}</td>
            <td class="px-2.5 py-1.5 text-end"><div class="flex items-center justify-end gap-3"><span class="w-20 h-1.5 shrink-0" aria-hidden="true"><span class="block h-full" style="width:${(s.tokens / max * 100).toFixed(1)}%;background:${colorOf(s.model)}"></span></span><span class="min-w-12">${brief(s.tokens)}</span></div></td><td class="px-2.5 py-1.5 text-end">${s.errors}</td><td class="px-2.5 py-1.5 text-end">${lasted(s.to - s.from)}</td></tr>`)}</tbody></table></div>` : html`<div class="py-12 text-center">No sessions match these filters.</div>`}</div>
        <div class="mt-3 flex items-center justify-between gap-3 text-[0.6875rem] text-base-500 dark:text-base-400"><span title="One session per chat. Counts cover the selected date range; span includes idle time.">- usage not recorded · * partial usage</span><div class="flex items-center gap-2">${[['Previous sessions', 'left', page - 1, page === 0], null, ['Next sessions', 'right', page + 1, (page + 1) * 20 >= list.length]].map((b) => (b ? html`<button type="button" aria-label="${b[0]}" class="p-1.5 rounded-lg hover:bg-base-100 dark:hover:bg-base-850 disabled:opacity-30" data-set="page:${b[2]}" ${b[3] && T.raw('disabled')}>${icon(b[1], 'size-3.5')}</button>` : html`<span>Page ${page + 1}</span>`))}</div></div></section>`;
    }
    // What an answer was made of: thinking, a tool, and the writing
    function stepsOf(e) {
      const seconds = 1.5 + e.output / 90, tools = TOOLS[e.model], out = [];
      if (e.model === 'Reasoning Model') out.push({ name: 'Reasoning', from: 0.4, to: seconds * 0.5 });
      if (tools && luck(e.seed, 31) > 0.35) { const from = 0.5 + luck(e.seed, 32); out.push({ name: tools[Math.floor(luck(e.seed, 33) * tools.length)], tool: true, from, to: from + 0.05 + luck(e.seed, 34) * 0.7 }); }
      return { seconds: e.failed ? 0.8 : seconds, steps: e.failed ? [] : out };
    }

    // ── Ratings (admin/Evaluations/). They are of the last half year, and the visitor's come on top ──

    const feedback = T.store('feedback', { list: null });
    if (!feedback.list) feedback.list = [];
    if (!feedback.seeded) {
      feedback.seeded = true;
      // user | model | beside which others | 1 to 10 | days ago | reason | tags | prompt | answer | comment
      feedback.list.push(...`Jonas Weber|Color Coach|Preview Model|9|1.2|accurate_information|color|Which gray goes with hue 190?|A gray with a chroma of 4 to 6 at the same hue. It looks neutral beside teal, and a pure gray would look red.|The number was right on the first try
Mia Chen|Theme Maker|Preview Model, Color Coach|9|3.1|followed_instructions_perfectly|design|A quiet theme for the evening|Hue 60, chroma 6, lightness 14. No animation, and an accent of the same hue.|
Leah Novak|Log Reader|Reasoning Model|9|2.3|accurate_information|server|What is wrong in this log?|The first real error is "no space left on device". Check it with df -h, which only reads.|It skipped forty warnings and found the one line
Kenji Mori|Theme Support||9|5.1|followed_instructions_perfectly|help|The snow is gone, only on my laptop|Is battery saver on, or does your system ask for less motion? Most animations hold still then.|
Amara Okafor|Color Coach|Preview Model|4|7.4|not_factually_correct|color|Is #a3a3a3 on white enough for dates?|Yes, for small text that is fine.|It has 2.5 and needs 4.5
Priya Nair|Theme Support||8|4.4|thorough_explanation|help|Why don't I see the new theme?|Your own theme comes first. Open Settings, then Themes, and pick the one for everybody.|
Omar Haddad|Preview Model|Reasoning Model|3|6.2|too_verbose|design|Name three hues for spring|There are many ways to think about spring. Let us begin with what a hue is.|I only wanted three numbers
Sofia Rossi|Color Coach|Preview Model|8|8.3|accurate_information|color|Is #6b7280 fine on white for small text?|Yes. It has a contrast of 4.8 on white, and small text needs 4.5.|
Leah Novak|Reasoning Model|Preview Model|9|11.5|attention_to_detail|help|Order of steps before an update|Back up the volume, read the release notes, update a copy first, then the real one.|
Kenji Mori|Preview Model|Theme Maker|4|13.2|not_helpful|design|Make the corners rounder|You can change the corners in many places.|
Jonas Weber|Theme Maker|Color Coach|8|17.4|showcased_creativity|design|A theme from a photo of the sea|Hue 215 for the grays, and the orange of the buoy as the accent.|
Mia Chen|Color Coach|Reasoning Model|9|21.3|accurate_information|color|Two hues that work with our teal|A coral at hue 30 for buttons, and a sand at hue 80 for notes.|
Amara Okafor|Theme Support||9|24.6|thorough_explanation|help|Can I turn the animation off for me alone?|Yes. Pick a theme without one in Settings, under Themes. The others keep theirs.|
Priya Nair|Release Writer|Preview Model|8|30.1|positive_attitude|writing|Two lines about the winter theme|From Monday the sidebar is a little bluer. Nothing moves, and your own theme stays.|
Omar Haddad|Reasoning Model|Color Coach|4|37.5|too_verbose|color|Is teal on black readable?|To answer that we need to look at how contrast is defined.|
Leah Novak|Preview Model|Reasoning Model|8|44.2|positive_attitude|help|Say this in a friendlier way|Thanks for telling us. We put it back, and it should be fine after a reload.|
Sofia Rossi|Theme Maker|Preview Model|3|52.8|didnt_fully_follow_instructions|design|Light mode only, please|Here is a theme for dark mode.|It gave me dark mode anyway
Jonas Weber|Color Coach|Preview Model, Reasoning Model|10|66.4|accurate_information|color|Nearest hue 280 that passes on black|Lightness 62 is the first one that reaches 4.5.|
Kenji Mori|Theme Support||3|79.9|not_factually_correct|help|Where is the hue slider?|It is in the admin settings.|It is in the designer
Mia Chen|Preview Model|Theme Maker|7|96.5|followed_instructions_perfectly|writing|Shorten this to one sentence|The new theme is on, and yours stays if you picked one.|
Amara Okafor|Reasoning Model|Preview Model|7|88.1|thorough_explanation|color|Why does my gray look pink?|The gray beside it is slightly green, so yours looks red next to it.|
Jonas Weber|Reasoning Model|Preview Model|8|131.7|attention_to_detail|design|Compare these two sidebars|The second one has more contrast for the names, and the first is calmer.|
Omar Haddad|Theme Maker||8|140.3|showcased_creativity|design|Something for a rainy week|Hue 240, chroma 10, and a slow gradient that costs nothing.|`.split('\n').map((text, i) => {
        const [user, model, beside, grade, days, reason, tag, prompt, response, comment] = text.split('|');
        return { id: 'f' + i, user, model, siblings: beside ? beside.split(', ') : null, rating: grade > 5 ? 1 : -1, grade: Number(grade), reason, comment, tags: [tag], at: Date.now() - days * DAY, chat: 'user-f' + i, prompt, response };
      }));
      T.save();
    }
    const ratings = () => feedback.list.filter((f) => person(f.user));
    // Everybody starts with 1000. Only an answer with others beside it was won or lost against somebody
    function elo(list) {
      const score = {}, won = {}, lost = {}, of = (m) => score[m] ?? 1000;
      list.filter((f) => f.siblings && f.rating).sort((a, b) => a.at - b.at).forEach((f) => f.siblings.forEach((other) => {
        const win = f.rating === 1, change = 32 * ((win ? 1 : 0) - 1 / (1 + 10 ** ((of(other) - of(f.model)) / 400)));
        score[f.model] = of(f.model) + change;
        score[other] = of(other) - change;
        [[f.model, win], [other, !win]].forEach(([m, up]) => { (up ? won : lost)[m] = ((up ? won : lost)[m] || 0) + 1; });
      }));
      return T.models().map(({ name }) => ({ name, rating: name in score ? Math.round(score[name]) : null, won: won[name] || 0, lost: lost[name] || 0 }));
    }
    const TH = 'flex w-full cursor-pointer gap-1 items-center px-1.5 py-0.5', LIFT = "cursor-pointer [&>td]:transition-colors hover:[&>td]:bg-base-1000/[0.035] dark:hover:[&>td]:bg-base-0/[0.045] [&>td:first-child]:rounded-s-lg [&>td:last-child]:rounded-e-lg", NONE = 'flex min-h-20 items-center justify-center px-4 text-center text-xs text-base-500 dark:text-base-400';
    const order = (view, by, down) => { const all = st.page.order = st.page.order || {}; return all[view] = all[view] || { by, down }; };
    const headOf = (o, id, name, cls = '', inner = '') => html`<th scope="col" class="font-normal select-none ${cls}" aria-sort="${sorted(o.by === id, o.down)}"><button type="button" class="${TH} ${inner}" data-order="${id}">${name}${arrow(o.by === id, o.down)}</button></th>`;
    const sticky = (hint, buttons) => html`<div class="mb-1">${title()}</div><div class="sticky top-0 z-10 pb-1 bg-base-0 dark:bg-base-900"><div class="flex h-8 items-center gap-1">${find(st.page.q || '', hint)}<div class="flex shrink-0 items-center gap-1">${buttons}</div></div></div>`;
    function leaderboard() {
      const o = order('leaderboard', 'rating', true), q = clean(st.page.q || ''), of = { name: (m) => m.name.toLowerCase(), rating: (m) => m.rating ?? (o.down ? -1 : 1e9), won: (m) => m.won, lost: (m) => m.lost }[o.by];
      const list = elo(ratings()).filter((m) => m.name.toLowerCase().includes(q)).sort((a, b) => (o.down ? -1 : 1) * (of(a) < of(b) ? -1 : of(a) > of(b) ? 1 : 0) || a.name.localeCompare(b.name));
      const part = (m, n, color) => html`<td class="px-1.5 py-1 text-end ${color} w-10 tabular-nums">${m.rating === null ? '-' : html`<span class="hidden group-hover:inline">${(n / (m.won + m.lost) * 100).toFixed(1)}%</span><span class="group-hover:hidden">${n}</span>`}</td>`;
      return html`${sticky('Search')}<div class="scrollbar-hidden relative whitespace-nowrap overflow-x-auto max-w-full min-h-24">${list.length ? html`<table class="w-full text-xs text-start text-base-500 dark:text-base-400"><thead class="text-xs text-base-500 dark:text-base-400"><tr>${headOf(o, 'rating', '#', 'w-3')}${headOf(o, 'name', 'Model')}${headOf(o, 'rating', 'Rating', 'text-end w-fit')}${headOf(o, 'won', 'Won', 'text-end w-5')}${headOf(o, 'lost', 'Lost', 'text-end w-5')}</tr></thead>
        <tbody>${list.map((m, i) => html`<tr class="group ${LIFT}" data-do="rank:${m.name}"><td class="px-1.5 py-1 text-base-500 dark:text-base-400 tabular-nums">${m.rating === null ? '-' : i + 1}</td><td class="px-1.5 py-1 w-full max-w-0"><div class="flex items-center gap-2"><img class="size-5 rounded-md object-cover shrink-0" alt="" src="${LOGO}"><button type="button" class="cursor-pointer text-start text-base-800 dark:text-base-200 truncate">${m.name}</button></div></td><td class="px-1.5 py-1 text-end text-base-800 dark:text-base-200 tabular-nums">${m.rating ?? '-'}</td>${part(m, m.won, 'text-green-600 dark:text-green-500')}${part(m, m.lost, 'text-red-600 dark:text-red-500')}</tr>`)}</tbody></table>` : html`<div class="${NONE}">No models found</div>`}</div>
        <div class="text-base-500 text-xs mt-1.5 w-full flex justify-end"><div class="text-end"><div class="line-clamp-1">ⓘ The evaluation leaderboard is based on the Elo rating system and is updated in real-time.</div></div></div>`;
    }
    function exportFeedback(kind) {
      const list = ratings().filter((f) => !st.page.model || f.model === st.page.model), name = `feedback-history-export-${Date.now()}.` + kind.toLowerCase(), cell = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`;
      const rows = list.map((f) => ({ id: f.id, user: called(f.user), model: f.model, sibling_models: (f.siblings || []).join(', '), rating: f.rating, details_rating: f.grade, reason: f.reason, comment: f.comment, tags: (f.tags || []).join(', '), chat_id: f.chat, updated_at: Math.floor(f.at / 1000) }));
      if (kind === 'JSON') T.saveFile(name, rows); else T.saveFile(name, [Object.keys(rows[0] || {}), ...rows.map(Object.values)].map((row) => row.map(cell).join(',')).join('\n'), 'text/csv');
    }
    const RESULT = { 1: ['Won', 'bg-blue-500/20 text-blue-700 dark:text-blue-200'], 0: ['Draw', 'bg-base-500/20 text-base-700 dark:text-base-200'], '-1': ['Lost', 'bg-red-500/20 text-red-700 dark:text-red-200'] };
    const feedbackSections = () => {
      const o = order('feedback', 'updated', true), models = [...new Set(ratings().map((f) => f.model))].sort();
      return [...(models.length ? [['Model', st.page.model || '', Object.fromEntries(models.map((m) => [m, m])), (v) => { st.page.model = v; redraw(); }]] : []), ['Sort', o.by === 'updated' ? '' : o.by, { rating: 'Result', model: 'Model', user: 'User' }, (v) => { Object.assign(o, { by: v || 'updated', down: !v }); redraw(); }]];
    };
    function feedbacks() {
      const o = order('feedback', 'updated', true), q = clean(st.page.q || ''), of = { user: (f) => called(f.user).toLowerCase(), model: (f) => f.model.toLowerCase(), rating: (f) => f.rating, updated: (f) => f.at }[o.by];
      const list = ratings().filter((f) => [called(f.user), f.model, f.comment, f.reason, ...(f.tags || [])].join(' ').toLowerCase().includes(q) && (!st.page.model || f.model === st.page.model)).sort((a, b) => (o.down ? -1 : 1) * (of(a) < of(b) ? -1 : of(a) > of(b) ? 1 : 0));
      return html`${sticky('Search', html`${round('filterFeedback', 'Filter', 'filter', 'size-3.75', isSet(feedbackSections()))}${ratings().length > 0 && round('feedbackActions', 'Actions', 'dots', 'size-3.5')}`)}
        <div class="scrollbar-hidden relative whitespace-nowrap overflow-x-auto max-w-full">${list.length ? html`<table class="w-full text-xs text-start text-base-500 dark:text-base-400 table-auto max-w-full"><thead class="text-xs text-base-500 dark:text-base-400"><tr>${headOf(o, 'user', 'User', 'w-3', 'justify-end')}${headOf(o, 'model', 'Models')}${headOf(o, 'rating', 'Result', 'text-end w-fit', 'justify-end')}${headOf(o, 'updated', 'Updated At', 'text-end w-0', 'justify-end')}<th scope="col" class="font-normal select-none w-0"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody>${list.map((f) => html`<tr class="${LIFT}" data-do="feedback:${f.id}"><td class="px-1.5 py-1"><div class="flex justify-center"><span class="shrink-0" data-tip="${called(f.user)}">${face(f.user, 'size-5 shrink-0')}</span></div></td><td class="px-1.5 py-1 w-full max-w-0"><div class="flex flex-col items-start gap-0.5 h-full"><div class="flex flex-col h-full max-w-full"><button type="button" class="cursor-pointer text-start text-base-800 dark:text-base-200 flex-1 truncate">${f.model}</button>${f.siblings && html`<div class="text-[0.6875rem] text-base-500 dark:text-base-400 truncate">${f.siblings.length > 2 ? `${f.siblings.slice(0, 2).join(', ')}, and ${f.siblings.length - 2} more` : f.siblings.join(', ')}</div>`}</div></div></td>
          <td class="px-1.5 py-1 text-end w-max"><div class="flex justify-end"><div class="font-normal ${RESULT[f.rating][1]} w-fit px-[0.3125rem] me-0.5 rounded-lg text-xs uppercase line-clamp-1">${RESULT[f.rating][0]}</div></div></td><td class="px-1.5 py-1 text-end">${spoken((Date.now() - f.at) / 6e4)}</td><td class="px-1.5 py-1 text-end"><button type="button" class="${DOTS}" aria-label="More" aria-haspopup="menu" data-tip="More" data-do="feedbackMenu:${f.id}">${icon('dots', 'size-3.5')}</button></td></tr>`)}</tbody></table>` : html`<div class="${NONE}">No feedback found</div>`}</div>`;
    }
    pages['a:Analytics'] = () => html`<div class="owui set-own" data-analytics>${{ leaderboard, feedback: feedbacks }[st.page.view]?.() || usage()}</div>`.text;

    // ── The dialogs of these pages ──

    const SPANS = [['30d', '30D', 30], ['1y', '1Y', 365], ['all', 'All', 0]];
    // ModelActivityChart.svelte: what was won goes up and what was lost goes down, by the week for more than a month
    function ups(d) {
      const [, , days] = SPANS.find(([id]) => id === d.range), list = ratings().filter((f) => f.model === d.id && (!days || f.at > midnightOf(days - 1))), weekly = d.range !== '30d', found = {};
      if (!list.length) return html`<div class="w-full"><div class="flex items-center justify-center h-40 text-base-500 text-sm">No activity data</div></div>`;
      const slot = (at) => (weekly ? midnightOf((new Date(at).getDay() + 6) % 7, at) : midnightOf(0, at));
      list.forEach((f) => { const s = found[slot(f.at)] = found[slot(f.at)] || [0, 0]; s[f.rating === 1 ? 0 : 1]++; });
      const all = [];
      for (let at = slot(days ? midnightOf(days - 1) : Math.min(...list.map((f) => f.at))); at <= Date.now(); at = midnightOf(weekly ? -7 : -1, at)) all.push([at, found[at] || [0, 0]]);
      const top = Math.max(1, ...all.flatMap(([, n]) => n)), day = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), marks = [...new Set([0, Math.floor((all.length - 1) / 2), all.length - 1])];
      return html`<div class="w-full"><div class="h-48 flex flex-col"><div class="relative flex min-h-0 flex-1 items-stretch" style="gap:1px" data-ups><span class="absolute inset-x-0 h-px bg-base-100 dark:bg-base-850" style="top:50%"></span>${all.map(([at, [won, lost]]) => html`<span class="relative min-w-0 flex-1" data-tip="${day(at)}\nWon: ${won}\nLost: ${lost}">${won > 0 && html`<span class="absolute inset-x-0" style="bottom:50%;height:${won / top * 48}%;background:#5ba3c8;border-radius:2px"></span>`}${lost > 0 && html`<span class="absolute inset-x-0" style="top:50%;height:${lost / top * 48}%;background:#d97c5a;border-radius:2px"></span>`}</span>`)}</div><div class="mt-2 flex justify-between text-[0.625rem] text-base-500">${marks.map((i) => html`<span>${day(all[i][0])}</span>`)}</div></div></div>`;
    }
    const ranges = (d) => html`<div class="inline-flex rounded-full bg-base-100/80 p-0.5 dark:bg-base-800/80 backdrop-blur-sm">${SPANS.map(([id, name]) => html`<button type="button" class="rounded-lg transition-all duration-200 px-2.5 py-0.5 text-xs font-normal ${d.range === id ? 'bg-base-0 text-base-900 shadow-sm dark:bg-base-700 dark:text-base-0' : 'text-base-500 hover:text-base-700 dark:text-base-400 dark:hover:text-base-200'}" aria-pressed="${String(d.range === id)}" data-act="range:${id}">${name}</button>`)}</div>`;
    const UPPER = 'text-xs text-base-500 font-normal uppercase tracking-wide';
    function activity(d, name) {
      const tags = {};
      ratings().forEach((f) => { if (f.model === d.id) (f.tags || []).forEach((t) => { tags[t] = (tags[t] || 0) + 1; }); });
      return html`<div class="mb-4 mt-3"><div class="flex items-center justify-between mb-2"><div class="${UPPER}" ${d.kind === 'model' && T.raw('data-tip="Thumbs up/down ratings from users on model responses"')}>${name}</div>${ranges(d)}</div>${ups(d)}</div>
        <div class="mb-4"><div class="${UPPER} mb-2">Tags</div>${Object.keys(tags).length ? html`<div class="flex flex-wrap gap-1 -mx-1">${Object.entries(tags).sort((a, b) => b[1] - a[1]).map(([tag, n]) => html`<span class="px-2 py-0.5 rounded-full bg-base-100 dark:bg-base-850 text-xs">${tag} <span class="text-base-500 font-normal">${n}</span></span>`)}</div>` : html`<span class="text-base-500 text-sm">-</span>`}</div>`;
    }
    const setRange = { range: (d, id) => { d.range = id; drawDialog(); } };
    const calendarOf = (at) => (at >= midnightOf(0) ? 'Today ' : at >= midnightOf(1) ? 'Yesterday ' : '') + (at >= midnightOf(1) ? new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(at < midnightOf(6) && { year: 'numeric' }) }));

    DIALOGS.rank = { title: (d) => d.id, act: setRange, draw: (d) => html`<div class="${FRAME} min-h-fit w-[42rem]">${head(d.id)}<div class="px-5 pb-4 dark:text-base-200">${activity(d, 'Activity')}${closing}</div></div>` };
    // AnalyticsModelModal.svelte
    DIALOGS.model = {
      title: (d) => d.id,
      draw(d) {
        const tab = (name) => html`<button type="button" class="py-2 text-sm font-normal border-b-2 transition-colors ${d.page === name ? 'border-base-1000 dark:border-base-0 text-base-900 dark:text-base-0' : 'border-transparent text-base-500 hover:text-base-700 dark:hover:text-base-300'}" data-tab-of="${name}">${name}</button>`;
        const chats = () => {
          const by = d.by || 'Updated at', down = d.by ? d.down : true, found = new Map(), th = (key, cls) => html`<button type="button" class="px-1.5 py-1 cursor-pointer select-none ${cls}" data-sort="${key}"><div class="flex gap-1.5 items-center">${key}${arrow(by === key, down)}</div></button>`;
          within(span() || [0, 0]).forEach((e) => { if (e.model === d.id && !e.chat.helper && !isGone(e.chat.id)) found.set(e.chat.id, { ...e.chat, at: e.at }); });
          const list = bySort({ down }, [...found.values()], { User: (c) => called(c.user).toLowerCase(), Title: (c) => c.title.toLowerCase(), 'Updated at': (c) => c.at }[by]), shown = list.slice(0, d.many || 40);
          return html`<div class="mt-3">${list.length > 0 && html`<div class="flex text-xs font-normal mb-1.5">${th('User', 'w-32')}${th('Title', 'flex-1 text-start')}${th('Updated at', 'hidden sm:flex w-28 justify-end')}</div>`}<div class="max-h-[22rem] overflow-y-scroll" data-more>${shown.length ? shown.map((c) => html`<div class="w-full flex items-center rounded-lg text-sm py-2 px-3 hover:bg-base-50 dark:hover:bg-base-850"><div class="w-32 shrink-0 flex items-center gap-2">${face(c.user, 'size-5 shrink-0')}<span class="text-xs text-base-600 dark:text-base-400 truncate">${T.who(c.user)}</span></div><button type="button" class="flex-1 min-w-0 text-start" data-act="chat:${c.id}"><div class="text-ellipsis line-clamp-1 w-full">${c.title}</div></button><div class="w-28 flex items-center justify-end"><div class="hidden sm:flex text-base-500 dark:text-base-400 text-xs">${calendarOf(c.at)}</div></div></div>`) : html`<div class="text-center text-base-500 text-sm py-8">No chats found</div>`}${shown.length < list.length && html`<button type="button" class="w-full py-2 text-xs text-base-500" data-act="more">Load More</button>`}</div></div>`;
        };
        return html`<div class="${FRAME} min-h-fit w-[42rem]">${head(d.id)}<div class="px-5 border-b border-base-100 dark:border-base-850"><div class="flex gap-4">${tab('Overview')}${tab('Chats')}</div></div><div class="px-5 pb-4 dark:text-base-200">${d.page === 'Chats' ? chats() : activity(d, 'Feedback Activity')}${closing}</div></div>`;
      },
      act: { ...setRange, chat: (d, id) => openChat(id), more: (d) => { d.many = (d.many || 40) + 40; drawDialog(); } },
      sort(d, key) { const now = d.by || 'Updated at', down = d.by ? d.down : true; d.down = now === key ? !down : key === 'Updated at'; d.by = key; },
    };
    // FeedbackModal.svelte
    DIALOGS.feedback = {
      title: () => 'Feedback Details',
      draw(d) {
        const f = feedback.list.find((x) => x.id === d.id), part = (name, text, cls = '') => html`<div class="flex flex-col w-full mb-2"><div class="mb-1 text-xs text-base-500">${name}</div><div class="flex-1 text-xs ${cls}">${text || '-'}</div></div>`, LONG = 'whitespace-pre-line break-words max-h-32 overflow-y-auto';
        return html`<div class="${FRAME} min-h-fit w-[30rem]">${head('Feedback Details')}<div class="flex flex-col w-full px-4 pb-4 dark:text-base-200">${f && html`${part('Chat ID', html`<button type="button" class="hover:underline" data-act="chat:${f.chat}">${f.chat}</button>`)}${f.prompt && part('Prompt', f.prompt, LONG)}${f.response && part('Response', f.response, LONG)}${part('Rating', f.grade ? String(f.grade) : '')}${part('Reason', f.reason)}${part('Comment', f.comment)}${(f.tags || []).length > 0 && html`<div class="mb-2 -mx-1"><div class="flex flex-wrap gap-1 mt-1">${f.tags.map((t) => html`<span class="px-2 py-0.5 rounded-full bg-base-100 dark:bg-base-850 text-[0.5625rem]">${t}</span>`)}</div></div>`}`}${closing}</div></div>`;
      },
      act: { chat: (d, id) => openChat(id) },
    };
    // SessionDetail.svelte
    DIALOGS.session = {
      title: () => 'Session details',
      draw(d) {
        const s = sessionsOf(d.span || [0, Infinity]).find((x) => x.id === d.id);
        if (!s) return html`<div class="${FRAME} w-[56rem]">${head('Session details')}</div>`;
        const items = s.list.map((e, i) => ({ e, i, ...stepsOf(e) })), tab = (key, id) => html`<button type="button" aria-pressed="${String(d[key] === id)}" class="py-1 hover:text-base-900 dark:hover:text-base-100 ${d[key] === id && 'text-base-900 dark:text-base-100'}" data-act="${key}:${id}">${id}</button>`, color = colorOf(s.model), square = html`<span class="size-2 shrink-0" style="background:${color}"></span>`;
        const top = ceil4(Math.max(...s.list.map((e) => e.input + e.output))), now = items[Math.max(0, Math.min(d.at, items.length - 1))];
        const tokens = () => html`<figure class="mb-4" aria-label="Recorded tokens by response"><figcaption class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-3 text-[0.6875rem]"><span>Recorded tokens by response</span><span class="flex items-center gap-3"><span class="flex items-center gap-1.5"><span class="size-2 bg-base-400 opacity-45"></span>Input</span><span class="flex items-center gap-1.5"><span class="size-2 bg-base-400"></span>Output</span>${s.errors > 0 && html`<span class="flex items-center gap-1.5"><span class="size-1.5 bg-base-400 dark:bg-base-500"></span>Response errors</span>`}</span></figcaption>
          <div class="relative h-40 pl-12">${lines(top)}<div class="relative flex h-full" role="group" aria-label="Use arrow keys to explore the chart">${items.map(({ e, i }) => html`<button type="button" class="relative flex-1 min-w-0 flex items-end justify-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-base-400" aria-label="#${i + 1} Input ${e.input} Output ${e.output}" data-act="bar:${i}"><span class="w-3/4 max-w-12 h-full flex flex-col-reverse" style="color:${color}"><span class="block shrink-0 bg-current opacity-45" style="height:${e.input / top * 100}%"></span><span class="block shrink-0 bg-current" style="height:${e.output / top * 100}%"></span></span>${e.failed && html`<span class="absolute top-0 size-1.5 bg-base-400 dark:bg-base-500"></span>`}</button>`)}</div></div>
          <div class="ml-12 mt-2 flex justify-between text-[0.625rem] tabular-nums"><span>1</span><span>Response order</span><span>${items.length}</span></div><div class="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] tabular-nums" aria-live="polite" data-bar><span class="text-base-900 dark:text-base-200">#${now.i + 1}</span><span>Input ${full(now.e.input)}</span><span>Output ${full(now.e.output)}</span></div><p class="mt-1 text-[0.625rem] text-base-500 dark:text-base-400">Select a bar to jump to its saved responses. Grouped bars sum consecutive responses. - usage not recorded</p></figure>`;
        const start = s.list[0].at, bars = items.flatMap(({ e, seconds, steps }) => [{ name: s.model + (e.failed ? ' · Failed' : ''), from: (e.at - start) / 1e3, for: seconds }, ...steps.map((x) => ({ name: x.name, from: (e.at - start) / 1e3 + x.from, for: x.to - x.from }))]), long = Math.max(...bars.map((b) => b.from + b.for)), GRID = 'grid grid-cols-[6rem_minmax(0,1fr)_3rem] sm:grid-cols-[10rem_minmax(0,1fr)_3.5rem] gap-x-2';
        const timeline = () => html`<figure class="mb-4" aria-label="Execution timeline"><figcaption class="flex justify-between gap-3 mb-2 text-[0.6875rem]"><span>Execution timeline</span><span>Page 1</span></figcaption><div class="max-h-48 overflow-y-auto scrollbar-hover" tabindex="0" role="region" aria-label="Execution timeline"><div class="${GRID} sticky top-0 z-10 bg-base-0 dark:bg-base-900 pb-1 text-[0.625rem] tabular-nums" aria-hidden="true"><span></span><div class="flex justify-between"><span>0s</span><span>${took(long / 2)}</span><span>${took(long)}</span></div><span></span></div>
          ${bars.map((b) => html`<div class="${GRID} items-center min-h-7 text-[0.6875rem]"><span class="truncate">${b.name}</span><div class="relative h-7" aria-hidden="true">${[0, 50, 100].map((x) => html`<span class="absolute inset-y-0 w-px bg-base-100 dark:bg-base-850/50" style="left:${x}%"></span>`)}<span class="absolute top-2 h-3 min-w-px max-w-full" style="left:${b.from / long * 100}%;width:${b.for / long * 100}%;background:${color}"></span></div><span class="text-right tabular-nums">${took(b.for)}</span></div>`)}</div><p class="mt-2 text-[0.625rem] text-base-500 dark:text-base-400">Time from first timed operation on this page.</p></figure>`;
        const operation = (x, inset) => html`<div class="${inset && 'ps-4'}"><div class="flex items-center gap-2 w-full text-start px-2.5 py-1.5">${square}<span class="min-w-0 flex-1 truncate text-base-900 dark:text-base-200">${x.name}</span><span class="text-[0.6875rem] shrink-0">Completed</span><span class="text-[0.6875rem] tabular-nums shrink-0 min-w-12 text-end">${took(x.to - x.from)}</span></div></div>`;
        const answer = ({ e, i, seconds, steps }) => { const open = d.open.includes(i), all = d.trace === 'All'; return html`<button type="button" class="block w-full text-start mt-2 py-1.5 px-2.5 hover:text-base-900 dark:hover:text-base-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-base-400 ${all && d.at === i && 'bg-base-50 dark:bg-base-850'}" ${all && steps.length > 0 && html`aria-expanded="${String(open)}"`} data-act="fold:${i}"><div class="flex items-center gap-2">${square}<span class="min-w-0 truncate text-base-900 dark:text-base-200">${s.model}</span>${e.failed && html`<span>Errors</span>`}<span class="shrink-0 text-[0.6875rem] tabular-nums">${took(seconds)}</span><span class="ms-auto shrink-0 text-[0.6875rem] tabular-nums">${clock(e.at)}</span>${all && steps.length > 0 && html`<span class="${open && 'rotate-90'}">${icon('right', 'size-3 shrink-0')}</span>`}</div></button>${all && open && steps.map((x) => operation(x, true))}`; };
        const tools = items.map((x) => ({ ...x, steps: x.steps.filter((t) => t.tool) })).filter((x) => x.steps.length), trace = d.trace === 'All' ? items.map(answer) : d.trace === 'Tools' ? tools.map((x) => html`${answer(x)}${x.steps.map((t) => operation(t))}`) : items.filter((x) => x.e.failed).map(answer);
        return html`<div class="${FRAME} min-h-fit w-[56rem]"><div class="p-5"><section aria-label="Session details" class="flex max-h-[calc(100dvh-6rem)] min-w-0 flex-col text-xs font-normal text-base-500 dark:text-base-400"><div class="flex shrink-0 items-start gap-3 mb-3"><h3 class="min-w-0 flex-1 text-sm font-normal text-base-900 dark:text-base-100 line-clamp-2">${s.title}</h3><button type="button" class="shrink-0 py-1 hover:text-base-900 dark:hover:text-base-100" data-act="chat:${s.id}">Open chat ↗</button><button type="button" class="${CLOSE} shrink-0" aria-label="Close session details" data-shut>${icon('xmark', 'size-4')}</button></div>
          <div class="min-h-0 overflow-y-auto overscroll-contain scrollbar-hover" data-content><div class="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem]"><span class="flex items-center gap-1.75">${face(s.user, 'size-4 shrink-0')}<span class="block max-w-28 truncate">${T.who(s.user)}</span></span><span>${dated(s.from)} · ${clock(s.from)}</span>${s.helper && html`<span>Subagent</span>`}</div>
          <dl class="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-3">${[['Prompts', s.list.length], ['Responses', s.list.length], ['Tokens', brief(s.tokens)]].map(([name, n]) => html`<div class="flex gap-1.5"><dt>${name}</dt><dd class="tabular-nums text-base-900 dark:text-base-200">${n}</dd></div>`)}</dl>
          <div class="flex items-center gap-3 mb-2" role="group" aria-label="Session visualization">${tab('look', 'Tokens')}${tab('look', 'Timeline')}</div>${d.look === 'Tokens' ? tokens() : timeline()}<div class="flex items-center gap-3 mb-2" role="group" aria-label="Trace filter">${tab('trace', 'All')}${tab('trace', 'Tools')}${tab('trace', 'Errors')}</div><div role="group" aria-label="Saved execution sequence" data-trace>${trace.length ? trace : html`<p class="py-12 text-center">No saved items match this filter.</p>`}</div></div></section></div></div>`;
      },
      act: {
        look: (d, id) => { d.look = id; drawDialog(); }, trace: (d, id) => { d.trace = id; drawDialog(); },
        bar: (d, i) => { Object.assign(d, { at: Number(i), trace: 'All', open: [...new Set([...d.open, Number(i)])] }); drawDialog(); document.querySelectorAll('[data-people-dialog] [data-act^="fold:"]')[i].scrollIntoView({ block: 'nearest' }); },
        fold: (d, i) => { d.open = d.open.includes(Number(i)) ? d.open.filter((x) => x !== Number(i)) : [...d.open, Number(i)]; drawDialog(); },
        chat: (d, id) => openChat(id),
      },
    };
    Object.assign(DO, {
      compare() { stats.compare = !stats.compare; redraw(); },
      model: (id) => openDialog({ kind: 'model', id, page: 'Overview', range: '30d' }),
      rank: (id) => openDialog({ kind: 'rank', id, range: '30d' }),
      session: (id) => openDialog({ kind: 'session', id, span: span(), look: 'Tokens', trace: 'All', open: [], at: -1 }),
      sessionMenu: (_, button) => T.menu(button, () => [{ label: 'Hide subagents', on: !stats.helpers, run() { stats.helpers = !stats.helpers; stats.page = 0; redraw(); } }]),
      feedback: (id) => openDialog({ kind: 'feedback', id }),
      feedbackMenu: (id, button) => T.menu(button, [{ label: 'Delete', icon: 'p-trash', run: () => T.confirm('Confirm your action', SURE, () => { feedback.list = feedback.list.filter((f) => f.id !== id); redraw(); T.toast('Feedback deleted successfully'); }, null, 'Delete') }]),
      filterFeedback: (_, button) => filterMenu(button, feedbackSections),
      feedbackActions: (_, button) => T.menu(button, ['JSON', 'CSV'].map((kind) => ({ label: 'Export as ' + kind, icon: 'download', run: () => exportFeedback(kind) }))),
    });

    onPage('click', '[data-set]', (button) => {
      const [key, ...rest] = button.dataset.set.split(':'), value = rest.join(':');
      stats[key] = key === 'page' ? Number(value) : (key === 'only' || key === 'size') && stats[key] === value ? '' : value;
      if (key !== 'page') stats.page = 0;
      redraw();
    });
    onPage('change', '[data-pick-stat]', (field) => {
      const key = field.dataset.pickStat;
      stats[key] = field.value;
      if (key === 'range') stats.every = '';
      stats.page = 0;
      redraw();
    });
    onPage('change', '[data-view]', (field) => { Object.assign(st.page, { view: field.value, q: '' }); redraw(); });
    onPage('click', '[data-rank]', (button) => { const id = button.dataset.rank; stats.down = stats.by === id ? !stats.down : id !== 'Name'; stats.by = id; redraw(); });
    onPage('click', '[data-session-by]', (button) => { const id = button.dataset.sessionBy; stats.falling = stats.order === id ? !stats.falling : !['Session', 'User'].includes(id); stats.order = id; stats.page = 0; redraw(); });
    onPage('click', '[data-order]', (button) => { const id = button.dataset.order, o = st.page.order[st.page.view]; Object.assign(o, { down: o.by === id ? !o.down : !['name', 'user', 'model'].includes(id), by: id }); redraw(); });
    onPage('input', '[data-session-find]', (input) => { stats.q = input.value; stats.page = 0; const at = input.selectionStart; redraw(); const next = document.querySelector('[data-session-find]'); next.focus(); next.setSelectionRange(at, at); });

    // ── What the chart says about one moment ──

    let tip = null;
    function hideTip() {
      if (tip) tip.remove();
      tip = null;
      const box = document.querySelector('[data-chart]');
      if (!box || !drawn) return;
      box.querySelector('[data-line]').hidden = true;
      box.querySelector('[data-told]').textContent = stats.only || 'All models';
      if (box.querySelector('[data-sum]')) box.querySelector('[data-sum]').textContent = stats.metric;
      box.querySelectorAll('[data-of]').forEach((n) => { n.textContent = brief(drawn.totals[n.dataset.of]); });
      box.querySelectorAll('[data-point] > span').forEach((bar) => { bar.style.opacity = ''; });
    }
    function showTip(i, id) {
      const box = document.querySelector('[data-chart]'), plot = box.querySelector('[data-plot]'), [at, models] = drawn.now[i], [then, old] = drawn.before[i], all = sumOf(models), line = box.querySelector('[data-line]');
      line.hidden = false;
      line.firstElementChild.style.left = (i + 0.5) / drawn.now.length * 100 + '%';
      box.querySelector('[data-told]').textContent = when(at);
      if (box.querySelector('[data-sum]')) box.querySelector('[data-sum]').textContent = `${full(all)} ${stats.metric.toLowerCase()}`;
      box.querySelectorAll('[data-of]').forEach((n) => { n.textContent = brief(models[n.dataset.of] || 0); });
      box.querySelectorAll('[data-point]').forEach((point, k) => { if (point.firstElementChild) point.firstElementChild.style.opacity = k === i ? 1 : 0.45; });
      const change = sumOf(old) ? (all - sumOf(old)) / sumOf(old) * 100 : null, row = (left, right) => html`<div class="flex h-4 items-center justify-between gap-3">${left}<span class="shrink-0 whitespace-nowrap tabular-nums">${right}</span></div>`;
      if (!tip) { tip = el(html`<div class="owui"></div>`); body.append(tip); }
      fill(tip, html`<div class="chart-tip" role="tooltip"><div class="w-64 max-w-full py-0.5 text-[0.625rem] leading-4 font-normal text-base-100">${drawn.comparing ? html`<div class="truncate text-base-400">${stats.only || 'All models'} · ${stats.metric}</div><div class="mt-1 space-y-0.5">${row(html`<span class="truncate text-base-400">${whole(at)}</span>`, full(all))}${then ? row(html`<span class="truncate text-base-400">${whole(then)}</span>`, full(sumOf(old))) : ''}${row(html`<span class="text-base-400">Change</span>`, change === null ? (all ? 'No previous usage' : '0%') : `${change > 0 ? '+' : ''}${change.toFixed(1)}%`)}</div>`
    : html`<div class="truncate text-base-400">${whole(at)}</div><div class="mt-1 max-h-48 overflow-y-auto scrollbar-hidden space-y-0.5">${(id ? [id] : drawn.shown).map((m) => { const n = models[m] || 0; return html`<div class="flex h-4 items-center justify-between gap-3 ${!n && 'text-base-500'}"><span class="flex min-w-0 items-center gap-1.5"><span class="size-1.5 shrink-0" style="background-color:${colorOf(m)}"></span><span class="min-w-0 truncate">${m}</span></span><span class="shrink-0 whitespace-nowrap tabular-nums">${full(n)} <span class="text-base-400">(${percent(n, all)})</span></span></div>`; })}</div>`}</div></div>`);
      const shape = tip.firstElementChild, size = shape.getBoundingClientRect(), x = line.getBoundingClientRect().left + line.getBoundingClientRect().width * (i + 0.5) / drawn.now.length;
      shape.style.left = Math.max(8, x + 12 + size.width > window.innerWidth - 8 ? x - 12 - size.width : x + 12) + 'px';
      shape.style.top = Math.max(8, plot.getBoundingClientRect().top - size.height / 2) + 'px';
    }
    onPage('mouseover', '[data-point]', (point) => showTip(Number(point.dataset.point)));
    onPage('focusin', '[data-point]', (point) => { if (point.matches(':focus-visible')) showTip(Number(point.dataset.point)); });
    onPage('mousemove', '[data-lane]', (lane, e) => { const at = lane.getBoundingClientRect(); showTip(Math.max(0, Math.min(drawn.now.length - 1, Math.floor((e.clientX - at.left) / at.width * drawn.now.length))), lane.dataset.lane); });
    onPage('mouseout', '[data-plot]', (plot, e) => { if (tip && !plot.contains(e.relatedTarget)) hideTip(); });
    onPage('focusout', '[data-point]', () => { if (tip) hideTip(); });
    onPage('keydown', '[data-point]', (point, e) => {
      const next = { ArrowLeft: point.previousElementSibling, ArrowRight: point.nextElementSibling, Home: point.parentElement.querySelector('[data-point]'), End: point.parentElement.lastElementChild }[e.key];
      if (next && next.dataset.point) { e.preventDefault(); next.focus(); }
    });
    window.addEventListener('tdp:page', hideTip);

    // The groups there are at first have more rights than everyone, as whoever makes things for the others does
    if (!st.started) {
      st.started = true;
      st.defaults = Object.fromEntries(['features.teams', 'features.automations', 'sharing.notes', 'sharing.canvas', 'sharing.artifacts', 'sharing.folders'].map((key) => [key, true]));
      setTimeout(() => { const g = group('editors'); if (g && !g.perms) { g.perms = Object.fromEntries(['models', 'knowledge', 'prompts', 'tools', 'skills'].flatMap((x) => [['workspace.' + x, true], ['sharing.' + x, true], ['sharing.public_' + x, true]])); T.save(); } });
    }
    if (st.dialog) setTimeout(drawDialog);
  },
});
