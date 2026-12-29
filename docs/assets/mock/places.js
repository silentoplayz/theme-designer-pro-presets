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
    'p-panel': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21L5 21C3.89543 21 3 20.1046 3 19L3 5C3 3.89543 3.89543 3 5 3L19 3C20.1046 3 21 3.89543 21 5L21 19C21 20.1046 20.1046 21 19 21Z"></path><path d="M9.5 21V3"></path><path d="M5.5 10L7.25 12L5.5 14"></path></svg>',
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
  .drop { border-radius: 12px; background: color-mix(in oklab, var(--color-base-100) 50%, transparent); }
  .dark .drop { background: color-mix(in oklab, var(--color-base-700) 20%, transparent); }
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
      // No form, no password field and nothing that a browser would offer to save
      const page = el(html`<div class="owui"><div class="w-full h-dvh text-white relative" id="auth-page">
        <div class="w-full h-full absolute top-0 start-0 bg-base-0 dark:bg-base-1000"></div>
        <div class="fixed inset-0 h-dvh overflow-y-auto bg-transparent w-full z-50 text-base-900 dark:text-base-100" id="auth-container"><div class="w-full p-6 min-h-full flex flex-col"><div class="my-auto flex flex-col justify-center items-center"><div id="auth-login-card" class="my-auto w-full sm:max-w-xs">
          <div class="flex flex-col">
            <div><h1 class="text-base font-medium tracking-tight">Sign in to Open WebUI</h1></div>
            <div class="mt-5 flex flex-col gap-2.5">
              <div><label for="email" class="mb-1 block text-xs text-base-800 dark:text-base-200">Email</label><input type="text" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" id="email" autocomplete="off" class="h-7 w-full rounded-lg border border-base-100/50 bg-base-50/40 px-2 text-xs text-base-700 outline-hidden transition-colors placeholder:text-base-300 focus:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:text-base-300 dark:placeholder:text-base-700 dark:focus:border-blue-500" placeholder="Enter Your Email" value="${auth.email}"></div>
              <div><label for="password" class="mb-1 block text-xs text-base-800 dark:text-base-200">Password</label><div class="relative flex flex-1 h-7 items-center rounded-lg border border-base-100/50 bg-base-50/40 px-2 transition-colors focus-within:border-blue-400 dark:border-base-0/[0.04] dark:bg-base-0/[0.03] dark:focus-within:border-blue-500"><input id="password" class="auth-dots min-w-0 flex-1 bg-transparent text-xs text-base-700 outline-hidden placeholder:text-base-300 dark:text-base-300 dark:placeholder:text-base-700" placeholder="Enter Your Password" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"><button type="button" class="min-w-6 ps-2 bg-transparent text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-300" aria-pressed="false" aria-label="Make password visible in the user interface">${icon('p-eye', 'size-4')}</button></div></div>
            </div>
            <button type="button" class="mt-5 flex h-7 w-full items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0" data-sign-in>Sign in</button>
            <div class="mt-4"></div>
          </div></div></div></div></div>
        <div class="fixed top-0 m-10 z-50 start-0"><img id="logo" class="w-6 rounded-full" alt="" src="${LOGO}"></div>
      </div></div>`);
      const [email, password] = page.querySelectorAll('input'), eye = page.querySelector('[aria-pressed]');
      const signIn = () => {
        auth.out = false;
        page.remove();
        effects(false);
        T.save();
        T.toast('You\'re now logged in.');
      };
      email.addEventListener('input', () => { auth.email = email.value; T.save(); });
      eye.addEventListener('click', () => {
        const shown = !password.classList.toggle('auth-dots');
        eye.setAttribute('aria-pressed', shown);
        fill(eye, icon(shown ? 'p-eye-off' : 'p-eye', 'size-4'));
      });
      page.querySelector('[data-sign-in]').addEventListener('click', signIn);
      page.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) signIn(); });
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
    function drawPins() {
      const front = T.active() && T.active().name;
      document.querySelectorAll('.side-pages [data-page], .rail-pins > *').forEach((row) => row.remove());
      looks.pins.forEach((id) => {
        const [label, name] = PAGES[id], on = id === front ? ' active' : '';
        side.querySelector('.side-pages').append(el(html`<div class="side-item${on}" id="sidebar-${id}-button" data-page="${id}" role="button" tabindex="0">${icon(name)} <span class="label">${label}</span></div>`));
        document.querySelector('.rail-pins').append(el(html`<span class="rail-btn rail-action${on}" role="button" tabindex="0" aria-label="${label}" data-page="${id}" data-tip="${label}" data-tip-placement="right"><span>${icon(name)}</span></span>`));
      });
    }
    // Which sections show: Pinned only counts while there is something in it
    function drawSections() {
      Object.keys(SECTIONS).forEach((id) => { section(id).hidden = looks.hidden.includes(id) || (id === 'pinned' && !rows(id).children.length); });
    }
    function toggle(list, value) {
      const at = list.indexOf(value);
      if (at < 0) list.push(value); else list.splice(at, 1);
    }
    function checklist() {
      return Object.keys(SECTIONS).filter((id) => ({ pinned: rows(id).children.length, teams: T.has('Teams'), channels: T.has('Channels'), folders: T.has('Folders') })[id] ?? true).map((id) => ({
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
      const order = { Name: (f) => folder(f.dataset.id).name.toLowerCase(), 'Last activity': (f) => Math.min(99, ...[...f.querySelectorAll('[data-days]')].map(days)), Created: (f) => -folder(f.dataset.id).at }[looks.folders] || ((f) => folder(f.dataset.id).at);
      rows('folders').append(...[...rows('folders').children].sort((a, b) => (order(a) < order(b) ? -1 : 1)));
      drawSections();
    }

    // ── Channels and folders in it ──
    const channelRow = (name) => {
      const c = channels.list[name];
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
      fill(rows('channels'), Object.keys(channels.list).map(channelRow));
      rows('channels').querySelectorAll('.side-channel').forEach((row) => row.classList.toggle('active', row.dataset.own === front));
    }

    const folders = T.store('places:folders', { list: T.contents.folders.length ? T.contents.folders.map((f) => ({ ...f, tab: 'Overview', mode: 'Allow replies' })) : [{ id: 'theme-work', name: 'Theme work', at: 1, icon: '', tab: 'Overview' }], next: 10 });
    const folder = (id) => folders.list.find((f) => f.id === id);
    // layout/Sidebar/Folders/FolderShareModal.svelte: never public, and it says what others may do with the chats
    T.sharing.folders = {
      find: folder, closed: 'Restricted', grant: 'write', title: (f) => 'Access: ' + f.name, back: (draft) => show('folder', draft),
      extra: (f) => html`<label class="flex w-full items-center justify-between mt-3 mb-1 text-xs"><span>Sharing mode</span><select class="bg-transparent text-xs outline-none pe-5" data-mode>${['Clone only', 'Allow replies'].map((mode) => html`<option ${(f.mode || 'Clone only') === mode && 'selected'}>${mode}</option>`)}</select></label>`,
    };
    const folderBox = (id) => side.querySelector(`.side-folder[data-id="${id}"]`);
    function folderRow(f) {
      return html`<div class="folder-row group relative w-full py-1 px-1.5 rounded-xl flex items-center gap-1.5 transition hover:bg-base-100 dark:hover:bg-base-900" id="folder-${f.id}-button">
        <button type="button" class="text-base-600 dark:text-base-400 transition-all p-1 hover:bg-base-100 dark:hover:bg-base-900 rounded-lg" aria-label="Expand ${f.name}" aria-expanded="false" data-unfold><div class="flex group-hover:hidden transition-all">${f.icon ? html`<span class="folder-emoji">${f.icon}</span>` : icon('p-folder', 'size-3.5')}</div><div class="folder-chev hidden group-hover:flex transition-all p-[0.0625rem]">${icon('p-chevron', 'size-3')}</div></button>
        <button type="button" class="label flex min-w-0 flex-1 self-stretch -my-1 -ms-1.5 ps-1.5 items-center text-start pe-6" data-chat="folder:${f.id}"><span class="min-w-0 truncate">${f.name}</span></button>
        <button type="button" class="absolute z-10 end-2 hover-reveal self-center flex size-5 items-center justify-center dark:text-base-300 dark:hover:text-base-0 transition" aria-label="Folder options" data-folder-menu>${icon('dots', 'size-3.5')}</button>
      </div>`;
    }
    function addFolder(f) {
      const box = el(html`<div class="side-folder" data-folder="${f.name}" data-id="${f.id}">${folderRow(f)}<div class="folder-children"></div></div>`);
      rows('folders').append(box);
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
      const box = folderBox(f.id), pinned = section('pinned').contains(box);
      T.menu(button, [
        { label: 'New Chat', icon: 'p-edit', run: () => T.chat('folder:' + f.id) },
        '-',
        { label: pinned ? 'Unpin' : 'Pin to Sidebar', icon: pinned ? 'p-unpin' : 'p-pin', run() { rows(pinned ? 'folders' : 'pinned').prepend(box); arrange(); T.save(); } },
        { label: 'Edit', icon: 'p-edit', run: () => show('folder', { id: f.id, name: f.name, icon: f.icon, description: f.description, system: f.system, picture: f.picture }) },
        { label: 'Share', icon: 'share', run: () => T.openAccess('folders', f.id) },
        '-',
        { label: 'Mark all as read', icon: 'check', run: () => readAll(box) },
        '-',
        { label: 'Delete', icon: 'p-trash', run: () => deleteFolder(f) },
      ], { align: 'start' });
    }
    function deleteFolder(f) {
      T.confirm('Delete folder?', `Are you sure you want to delete "${f.name}"?`, () => {
        const box = folderBox(f.id), all = check.checked;
        if (box.querySelector(`[data-chat="${window.__tdpChat.key()}"]`)) T.chat('new');
        if (!all) rows('chats').prepend(...box.querySelector('.folder-children').children);
        box.remove();
        folders.list = folders.list.filter((other) => other !== f);
        T.tasks.drop(f.id);
        arrange();
        T.save();
        T.toast('Folder deleted successfully');
      });
      const line = el(html`<label class="folder-all"><input type="checkbox" checked> Delete all contents inside this folder</label>`), check = line.firstElementChild;
      document.querySelector('.confirm-panel .cf-text').after(line);
      // tasks/FolderTaskCount.svelte: they live only in folders, so they go with it either way
      const tasks = T.has('Tasks') && T.tasks.count(f.id);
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

    // A chat dragged onto a folder, Pinned or Chats goes there
    let dragged = null;
    const target = (e) => (dragged && e.target.closest ? e.target.closest('.side-folder, [data-section-id="pinned"], [data-section-id="chats"]') : null);
    const light = (box) => { side.querySelectorAll('.drop').forEach((b) => b.classList.remove('drop')); if (box) box.classList.add('drop'); };
    on(side, 'dragstart', '.side-item[data-days]', (row, e) => { dragged = row; e.dataTransfer.setData('text/plain', row.querySelector('.label').textContent); e.dataTransfer.effectAllowed = 'move'; });
    side.addEventListener('dragover', (e) => { const box = target(e); light(box); if (box) e.preventDefault(); });
    side.addEventListener('dragend', () => { dragged = null; light(); });
    side.addEventListener('drop', (e) => {
      const box = target(e);
      if (!box) return;
      e.preventDefault();
      box.querySelector('.folder-children, .side-section-body').prepend(dragged);
      if (box.dataset.folder) fold(box, true);
      window.dispatchEvent(new Event('tdp:side'));
      T.save();
    });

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
    const KINDS = { group: 'Collaboration channel where people join as members', '': 'Discussion channel where access is based on groups and permissions' };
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
    const who = (draft) => (draft.type ? visibility(draft) : html`<div class="mb-1 mt-2.5">${T.accessControl(listOf(draft))}</div>`);
    T.sharing.channels = { find: (id) => channels.list[id] || open.draft, back: (draft) => show('channel', draft) };
    DIALOGS.channel = (draft) => {
      const old = draft.of, name = html`<div class="flex flex-col w-full mt-2"><label for="channel-name" class="${LABEL}">Channel Name</label><input id="channel-name" class="${FIELD}" type="text" autocomplete="off" maxlength="100" placeholder="new-channel" value="${draft.name}" data-k="name"></div>`;
      const box = dialog(old ? 'Edit Channel' : 'Create Channel', 'w-[42rem]', inside(html`
        ${!old && html`<div class="flex flex-col w-full mt-2 mb-1"><label for="channel-type" class="${LABEL}">Channel Type</label><select id="channel-type" class="${FIELD}" data-k="type"><option value="group">Group Channel</option><option value="" ${!draft.type && 'selected'}>Channel</option></select></div>`}
        <div class="text-base-300 dark:text-base-700 text-xs" data-kind>${KINDS[draft.type || '']}</div>
        ${name}<div data-who>${who(draft)}</div>
        ${foot(old ? 'Update' : 'Create', old && html`<button type="button" class="${PLAIN}" data-delete>Delete</button>`)}`), () => {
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
      on(box, 'click', '[data-delete]', () => T.confirm('Confirm your action', 'Are you sure you want to delete this channel?', () => deleteChannel(old), () => show('channel', draft)));
    };

    // layout/Sidebar/Folders/FolderModal.svelte
    DIALOGS.folder = (draft) => {
      const old = draft.id && folder(draft.id);
      const box = dialog(old ? 'Edit Folder' : 'Create Folder', 'w-[42rem]', inside(html`
        <div class="flex flex-col w-full mt-1"><label for="folder-name" class="${LABEL}">Folder Name</label><div class="flex items-center gap-2"><button type="button" class="flex size-7 shrink-0 items-center justify-center rounded-full text-base-500 hover:bg-base-50/40 dark:text-base-400 dark:hover:bg-base-800/40" aria-label="Change folder icon" data-tip="Change folder icon">${draft.icon || icon('p-folder', 'size-4')}</button><input id="folder-name" class="${FIELD}" type="text" autocomplete="off" placeholder="Enter folder name" value="${draft.name}" data-k="name"></div></div>
        <div class="my-2"><label for="folder-description" class="${LABEL}">Description</label><textarea placeholder="Enter description" class="${FIELD} resize-none" rows="1" id="folder-description" data-k="description">${draft.description}</textarea></div>
        <div class="my-2"><label for="folder-system-prompt" class="${LABEL}">System Prompt</label><textarea placeholder="Write your model system prompt content here&#10;e.g.) You are Mario from Super Mario Bros, acting as an assistant." class="${FIELD} grow-text resize-none max-h-[200px] overflow-y-auto" rows="2" id="folder-system-prompt" data-k="system">${draft.system}</textarea></div>
        <div class="flex justify-between w-full mt-1 items-center"><div id="folder-background-image-label" class="text-xs text-base-500">Folder Background Image</div><button type="button" aria-labelledby="folder-background-image-label folder-background-image-state" class="p-1 px-3 text-xs flex rounded-sm transition" data-picture><span class="ms-2 self-center" id="folder-background-image-state">${draft.picture ? 'Reset' : 'Upload'}</span></button></div>
        ${foot('Save')}`), () => {
        const name = (draft.name || '').trim();
        if (!name) { T.toast('Folder name cannot be empty.', 'error'); return; }
        T.closeModal();
        const f = old || { id: 'folder-' + folders.next, at: folders.next++, tab: 'Overview', access: { open: false, write: false, people: {} } };
        Object.assign(f, { name, icon: draft.icon || '', description: draft.description || '', system: draft.system || '', picture: draft.picture || '' });
        if (old) { redrawFolder(f); T.picture.draw(); T.toast('Folder updated successfully'); return; }
        folders.list.push(f);
        addFolder(f);
        fold(section('folders'), true);
        arrange();
        chatsOf(f);
        T.save();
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
    const tabsNow = () => ['Overview', 'Tasks', 'Chats', 'Knowledge', 'Library'].filter((name) => !['Tasks', 'Library'].includes(name) || T.has(name));
    // The bases of the workspace, whose page starts before this one
    const KNOWLEDGE = T.store('workspace').items.knowledge.map((it) => it.name);
    const openFolder = () => (window.__tdpChat.key().startsWith('folder:') ? folder(window.__tdpChat.key().slice(7)) : null);
    const chatsIn = (f) => [...folderBox(f.id).querySelectorAll('.side-item:not([data-archived])')].map((row) => ({
      row, key: row.dataset.chat, title: row.querySelector('.label').textContent, days: Number(row.dataset.days || 0), priority: Number(row.dataset.priority || 0),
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
            ${tasks.length > 0 && part('tasks', 'Tasks', html`<ul class="py-0.5">${tasks}</ul>`)}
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
    function folderChats(f) {
      const all = chatsIn(f), q = (f.q || '').toLowerCase(), only = f.only || [];
      const by = { Title: (a, b) => a.title.localeCompare(b.title), Priority: (a, b) => (a.priority || 9) - (b.priority || 9) }[f.sort] || ((a, b) => a.days - b.days);
      const list = all.filter((c) => c.title.toLowerCase().includes(q) && (!only.length || only.includes(c.priority))).sort((a, b) => (f.turned ? -1 : 1) * by(a, b));
      if (!all.length) return blank('No conversations yet', 'Ask anything below to start one.');
      if (!list.length) return blank('No matching conversations', 'Try a different search or remove a filter.', [['Clear filters', 'clear']]);
      return html`<ul class="py-0.5">${list.map((c) => html`<li data-folder-item class="group flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 transition-colors hover:bg-base-50 focus-within:bg-base-50 dark:hover:bg-base-850/50 dark:focus-within:bg-base-850/50" data-chat="${c.key}">
        ${!f.plain && html`<button type="button" class="flex size-5 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-base-100 dark:hover:bg-base-800" aria-label="Priority for ${c.title}: ${PRIORITIES[c.priority]}" data-priority="${c.key}">${bars(c.priority)}</button>`}
        <div class="flex min-w-0 flex-1 items-center gap-2"><button type="button" class="min-w-0 shrink truncate rounded text-[0.8125rem] leading-5 outline-none focus-visible:underline text-base-700 dark:text-base-200">${c.title}</button></div>
        <div class="ms-2 flex shrink-0 items-center gap-3"><span class="avatar folder-face"></span><div class="relative flex w-14 shrink-0 items-center justify-end"><time class="folder-date w-14 text-end text-[0.6875rem] tabular-nums text-base-400 dark:text-base-500">${when(c.days)}</time><button type="button" class="folder-more hover-reveal absolute inset-y-0 end-0 flex size-5 items-center justify-center rounded-md text-base-400 transition hover:text-base-700 dark:text-base-500 dark:hover:text-base-0" aria-label="More" data-row-menu="${c.key}">${icon('dots', 'size-3.5')}</button></div></div>
      </li>`)}</ul>`;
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
        Chats: () => searchBar(f, 'Search Chats', html`<button type="button" class="${ROUND}" aria-label="Filter" data-tip="Filter" data-do="filter">${icon('filter', 'size-3.75')}${(f.only || []).length > 0 && html`<span class="absolute -top-0.5 -end-0.5 size-1.5 rounded-full bg-sky-500"></span>`}</button><button type="button" class="${ROUND}" aria-label="Display options" data-tip="Display options" data-do="display">${icon('p-knobs', 'size-3.75')}</button>`),
        Knowledge: () => searchBar(f, 'Search Knowledge', html`<button type="button" class="${ROUND}" aria-label="Add knowledge" data-tip="Add knowledge" data-do="knowledge">${icon('p-plus', 'size-3.5')}</button>`),
      }[tab];
      return html`<div class="owui folder-view h-full"><section class="folder-workspace flex h-full min-h-0 min-w-0 w-full flex-col text-start text-base-600 @container dark:text-base-300" aria-label="Folder">
        <div class="flex shrink-0 items-center gap-1 px-1.5 pb-0.5 md:px-2.5">
          <div role="tablist" class="flex min-w-0 items-center gap-0.5 overflow-x-auto py-1 text-sm font-normal scrollbar-none select-none md:gap-1" aria-label="Folder">${shown.map((name) => html`<button type="button" role="tab" aria-selected="${String(name === tab)}" class="inline-flex min-w-fit items-center px-1 transition ${name === tab ? 'text-base-900 dark:text-base-100' : 'text-base-300 hover:text-base-700 dark:text-base-600 dark:hover:text-base-0'}" data-tab="${name}">${name}</button>`)}</div>
          <button type="button" class="flex size-5 shrink-0 items-center justify-center text-base-300 transition hover:text-base-700 aria-expanded:text-base-700 dark:text-base-600 dark:hover:text-base-0 dark:aria-expanded:text-base-0" aria-label="Tabs" data-tip="Tabs" data-do="tabs">${icon('dots', 'size-3.5')}</button>
        </div>
        ${knobs && knobs()}
        <div class="min-h-0 min-w-0 flex-1 overflow-hidden">${tab === 'Overview' ? overview(f) : tab === 'Tasks' ? T.tasks.view('folder:' + f.id) : html`<div class="folder-list scrollbar-hidden h-full min-h-0 min-w-0 overflow-y-auto px-3 pb-6 @container">${lists[tab](f)}</div>`}</div>
      </section></div>`;
    }
    // The page as it is now, and what the tab says of it
    function drawFolder(f) {
      const view = msgs.querySelector('.folder-view');
      if (view) view.replaceWith(el(folderPage(f)));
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
    files.addEventListener('change', () => { const f = openFolder(); if (f) { f.knowledge = [...(f.knowledge || []), ...[...files.files].map((file) => file.name)]; drawFolder(f); } files.value = ''; });
    const again = (f, change) => () => { change(); drawFolder(f); return false; };
    const ACTS = {
      icon: (f, button) => pickEmoji(button, (emoji) => { f.icon = emoji; redrawFolder(f); }),
      share: (f) => T.openAccess('folders', f.id),
      edit: (f) => show('folder', { id: f.id, name: f.name, icon: f.icon, description: f.description, system: f.system, picture: f.picture }),
      automations: () => T.open('automations'),
      tabs: (f, button) => T.menu(button, tabsNow().map((name) => ({ label: name, on: !(f.hide || []).includes(name), run: again(f, () => { f.hide = f.hide || []; if (f.hide.includes(name) || f.hide.length < tabsNow().length - 1) toggle(f.hide, name); }) })), { align: 'start' }),
      filter: (f, button) => T.menu(button, [{ title: 'Priority' }, ...PRIORITIES.map((label, i) => ({ label, icon: bars(i), on: (f.only || []).includes(i), run: again(f, () => { f.only = f.only || []; toggle(f.only, i); }) }))]),
      display: (f, button) => T.menu(button, [
        { title: 'Ordering' }, ...['Updated', 'Title', 'Priority'].map((label) => ({ label, on: (f.sort || 'Updated') === label, run: again(f, () => { f.sort = label; }) })),
        '-', { label: 'Reverse order', on: !!f.turned, run: again(f, () => { f.turned = !f.turned; }) }, { label: 'Show priority', on: !f.plain, run: again(f, () => { f.plain = !f.plain; }) },
      ]),
      clear: (f) => { f.q = ''; f.only = []; drawFolder(f); },
      knowledge: (f, button) => T.menu(button, [{ label: 'Upload Files', icon: 'p-clip', run: () => files.click() }, '-', ...KNOWLEDGE.map((name) => ({ label: name, icon: 'p-folder', on: (f.knowledge || []).includes(name), run: again(f, () => { f.knowledge = f.knowledge || []; toggle(f.knowledge, name); }) }))]),
      files: () => files.click(),
    };
    const inFolder = (type, selector, run) => on(msgs, type, `.folder-view ${selector}`, (hit, e) => { const f = openFolder(); if (f) run(f, hit, e); });
    inFolder('click', '[data-tab]', (f, tab) => { f.tab = tab.dataset.tab; f.q = ''; drawFolder(f); });
    inFolder('click', '[data-do]', (f, button) => ACTS[button.dataset.do](f, button));
    inFolder('click', '[data-shut]', (f, button) => { f.shut = f.shut || []; toggle(f.shut, button.dataset.shut); drawFolder(f); });
    inFolder('click', '[data-remove]', (f, button) => { toggle(f.knowledge, button.dataset.remove); drawFolder(f); });
    inFolder('input', '[data-field]', (f, field) => { f[field.dataset.field] = field.value; T.save(); });
    inFolder('input', '[data-search]', (f, field) => { f.q = field.value; fill(msgs.querySelector('.folder-list'), lists[f.tab](f)); T.save(); });
    msgs.addEventListener('click', (e) => {
      const row = e.target.closest('.folder-view [data-library-item]');
      if (!row) return;
      e.preventDefault();
      const it = T.library.find(row.dataset.id), button = e.target.closest('[data-more]');
      if (button) T.menu(button, T.library.menu(it, { remove: () => T.library.remove(it, () => drawFolder(openFolder())) })); else if (!e.target.closest('[data-tags]')) T.library.open(it);
    });
    // Before the row itself, which opens the chat
    msgs.addEventListener('click', (e) => {
      const button = e.target.closest('.folder-view :is([data-priority], [data-row-menu])');
      if (!button) return;
      e.stopPropagation();
      const f = openFolder(), row = folderBox(f.id).querySelector(`[data-chat="${button.dataset.priority || button.dataset.rowMenu}"]`);
      if (button.dataset.rowMenu) { window.__tdpChatMenu(button, row); return; }
      T.menu(button, PRIORITIES.map((label, i) => ({ label, icon: bars(i), on: Number(row.dataset.priority || 0) === i, run: again(f, () => { row.dataset.priority = i; }) })), { align: 'start' });
    }, true);

    // ── Channels (channel/Channel.svelte), each a page tab of its own ──
    const MODEL = 'Preview Model';
    let made = 0;
    const said = (who, t, hm, text, more) => Object.assign({ id: ++made, who, t, hm, text, reacts: [], thread: [] }, more);
    const channels = T.store('places:channels', {
      next: 100,
      list: {
        general: {
          unread: 3, people: [], typing: said('Mia Chen', '2:45 PM', '14:45', 'Shipping it after lunch 🚀'),
          messages: [
            said('Mia Chen', '2:14 PM', '14:14', 'Morning! The new version of <strong>Koi Pond</strong> just landed in the gallery 🎏', { reacts: [{ e: '👍', n: 3, mine: true }, { e: '🎨', n: 2 }] }),
            said('Mia Chen', '2:15 PM', '14:15', 'Light keeps the pond-water gradient, Dark runs the canvas.'),
            said('Jonas Weber', '2:20 PM', '14:20', 'Looks great. Does the canvas follow the theme hue now?', { last: '5 minutes ago', thread: [
              said('Mia Chen', '2:22 PM', '14:22', 'It does. Twelve of the gallery animations pick up the accent now.'),
              said('You', '2:24 PM', '14:24', 'And they recolor live while you drag the hue slider.'),
              said('Priya Nair', '2:40 PM', '14:40', 'Even Light gets its own palette ✨'),
            ] }),
            said('You', '2:31 PM', '14:31', '<span class="ch-mention">@Preview Model</span> suggest an accent for a teal palette?'),
            said(MODEL, '2:31 PM', '14:31', 'Try a warm coral around <code>oklch(0.72 0.14 30)</code>: it sits across the wheel from teal and stays readable in every mode.'),
            said('Jonas Weber', '2:38 PM', '14:38', 'Pinning the release checklist: palette, dark pass, light-mode contrast, submit.', { pinned: true }),
          ],
        },
        design: { people: ['Jonas Weber', 'Mia Chen', 'You'], messages: [
          said('Jonas Weber', '11:02 AM', '11:02', 'Sidebar transparency or opaque for the new dashboard theme?'),
          said('Mia Chen', '11:05 AM', '11:05', 'Translucent. The frosted glass reads well over the gradient.', { reacts: [{ e: '💯', n: 2 }] }),
        ] },
        'theme-lab': { private: true, people: ['You', 'Mia Chen'], messages: [
          said('You', '9:12 AM', '09:12', 'Private sandbox for experiments before they hit the gallery.'),
          said('Mia Chen', '9:20 AM', '09:20', 'Testing a context-aware sunflower that grows with the chat 🌻'),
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
    const face = (who, size) => (who === MODEL ? html`<img class="${size} rounded-full object-cover" alt="" src="${LOGO}">`
      : html`<span class="ch-face ${size} rounded-full" style="background:linear-gradient(135deg, ${T.faces[who]})">${who[0]}</span>`);
    const everyone = (c) => c.messages.flatMap((m) => [m, ...m.thread]);
    const byId = (c, id) => everyone(c).find((m) => m.id === Number(id));
    const typed = (text) => T.esc(text.trim()).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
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
            ${first ? html`<h3 class="flex min-w-0 items-baseline gap-1.5 leading-5"><div class="min-w-0 truncate text-[0.8125rem] font-medium text-base-900 dark:text-base-100">${T.who(m.who)}</div><div class="shrink-0 translate-y-px text-[0.6875rem] leading-4 text-base-500 dark:text-base-400 font-normal">${place !== 'main' && sentOn(m) ? `${sentOn(m)} at ` : ''}${m.t}</div></h3>` : html`<h3 class="sr-only">${m.who}</h3>`}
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
        ${attached.length > 0 && html`<div class="mx-2 mt-2.5 pb-1.5 flex items-center flex-wrap gap-2">${attached.map((name, i) => html`<div class="flex max-w-60 items-center gap-2 rounded-2xl border border-base-50/30 bg-base-0 p-1.5 text-xs dark:border-base-800/30 dark:bg-base-850">${icon('p-clip', 'size-4')}<span class="truncate">${name}</span><button type="button" aria-label="Remove File" data-act="unfile" data-at="${i}">${icon('p-close', 'size-3.5')}</button></div>`)}</div>`}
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
      const mark = c.private ? icon('p-lock', 'size-3.5') : icon('p-hash', 'size-3.5'), of = c.thread ? byId(c, c.thread) : null;
      return html`<div id="channel-container" class="channel-page @container h-full max-h-full w-full max-w-full min-w-0 flex flex-col" data-channel="${name}">
        <nav class="sticky top-0 z-30 w-full shrink-0 px-1.5 md:px-3 pt-0.5 pb-1 flex items-center drag-region">
          <div class="min-w-0 flex-1 flex items-center gap-1.5"><div class="size-4 shrink-0 justify-center flex items-center">${mark}</div><div class="min-w-0 truncate text-start text-[0.9375rem] font-normal text-base-700 dark:text-base-300">${name}</div></div>
          <div class="flex flex-none items-center text-base-600 dark:text-base-400 gap-1 shrink-0">
            <button type="button" class="${NAV}" aria-label="Pinned Messages" data-tip="Pinned Messages" data-act="pins">${icon('p-pin', 'size-3.5')}</button>
            <button type="button" class="flex h-6 items-center cursor-pointer shrink-0 px-1.5 rounded-lg text-base-500 transition hover:bg-base-50/40 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-200" data-tip="Users" data-act="members"><span class="flex items-center gap-1">${icon('users', 'size-4')}<span class="sr-only">User Count</span><span class="text-xs tabular-nums shrink-0">${c.people.length}</span></span></button>
            <button type="button" class="${NAV}" aria-label="Search" data-tip="Search" data-act="search">${icon('search', 'size-3.5')}</button>
            <button type="button" class="${NAV}" aria-label="Channel options" data-act="options">${icon('p-dots', 'size-3.5')}</button>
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
    // Someone else in the channel, once: the line that they type, then their message
    function someoneTypes(name, c) {
      const next = c.typing, line = () => pageOf(name) && pageOf(name).querySelector('.ch-typing');
      setTimeout(() => { if (line() && c.typing) fill(line(), html`<span class="ch-dots"><i></i><i></i><i></i></span><span><span class="font-normal text-base-1000 dark:text-base-0">${next.who}</span> is typing...</span>`); }, 1400);
      setTimeout(() => {
        if (!line() || !c.typing) return;
        fill(line(), '');
        c.messages.push(next);
        c.typing = null;
        drawLog(name);
      }, 4200);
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
        { title: 'Notifications' }, { label: 'All messages', icon: 'p-all', on: !c.muted, run: mute(false) }, { label: 'Mentions only', icon: 'p-mentions', on: !!c.muted, run: mute(true) },
        '-', { label: 'Edit channel', icon: 'settings', run: () => show('channel', { of: name, name, private: !!c.private, type: c.access ? '' : 'group' }) },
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
      const c = channels.list[draft.name];
      const list = () => c.people.filter((who) => who.toLowerCase().includes((draft.q || '').toLowerCase())).map((who) => html`<div class="text-xs flex items-center justify-between"><div class="px-2 py-1.5 font-normal text-base-900 dark:text-base-0 flex-1 min-w-0 flex items-center gap-2">${face(who, 'size-6')}<span class="font-normal truncate">${who}</span><span class="relative flex size-1.5"><span class="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-green-400 opacity-75"></span><span class="relative inline-flex size-1.5 rounded-full bg-green-500"></span></span></div><div class="px-2 py-1">${badge(users.list.find((u) => u.name === who).role)}</div></div>`);
      const box = dialog(draft.name, 'w-[30rem]', html`<div class="flex flex-col w-full px-3 pb-4 dark:text-base-200">
        <div class="flex gap-1 items-center px-2 mb-1"><span class="text-sm">Members</span><span class="text-sm text-base-500">${c.people.length}</span></div>
        <div class="flex items-center px-1 mb-1"><span class="ms-1 me-3">${icon('search', 'size-4')}</span><input class="w-full text-sm pe-4 py-1 outline-hidden bg-transparent" placeholder="Search" aria-label="Search" autocomplete="off" value="${draft.q}" data-k="q"></div>
        <div data-list>${list()}</div></div>`);
      on(box, 'input', '[data-k]', () => fill(box.querySelector('[data-list]'), list()));
    };

    // ── Settings, Users (admin/Users/UserList.svelte) ──
    const settingsPages = window.__tdpDialogs.pages;
    const ROLES = { admin: 'text-[#5e6ad2] bg-[#5e6ad2]/[0.18] dark:text-[#919eff]', user: 'text-emerald-600 bg-emerald-500/[0.18] dark:text-emerald-400', pending: 'text-base-400 bg-base-500/5 dark:text-base-600' };
    const users = T.store('places:users', {
      by: 'Created at', down: false, q: '', role: '',
      list: [
        { name: 'You', role: 'admin', email: 'you@example.com', groups: 1, seen: 0, made: 402 }, { name: 'Jonas Weber', role: 'user', email: 'jonas@example.com', groups: 2, seen: 12, made: 398 },
        { name: 'Mia Chen', role: 'user', email: 'mia@example.com', groups: 1, seen: 1, made: 402 }, { name: 'Priya Nair', role: 'user', email: 'priya@example.com', groups: 1, seen: 47, made: 331 },
        { name: 'Leah Novak', role: 'admin', email: 'leah@example.com', groups: 0, seen: 3, made: 268 }, { name: 'Omar Haddad', role: 'user', email: 'omar@example.com', groups: 1, seen: 26, made: 205 },
        { name: 'Sofia Rossi', role: 'user', email: 'sofia@example.com', groups: 1, seen: 8, made: 138 }, { name: 'Kenji Mori', role: 'user', email: 'kenji@example.com', groups: 0, seen: 1, made: 138 },
        { name: 'Amara Okafor', role: 'user', email: 'amara@example.com', groups: 1, seen: 35, made: 96 }, { name: 'Lucas Meyer', role: 'pending', email: 'lucas@example.com', groups: 0, seen: 1440, made: 1 },
      ],
    });
    const badge = (role) => html`<div class="font-normal ${{ admin: 'bg-blue-500/20 text-blue-700 dark:text-blue-200', user: 'bg-green-500/20 text-green-700 dark:text-green-200', pending: 'bg-base-500/20 text-base-700 dark:text-base-200' }[role]} w-fit px-[0.3125rem] rounded-lg text-xs uppercase">${role}</div>`;
    const seen = (minutes) => (minutes < 1 ? 'a few seconds ago' : minutes < 2 ? 'a minute ago' : minutes < 60 ? `${minutes} minutes ago` : minutes < 2160 ? 'a day ago' : `${Math.round(minutes / 1440)} days ago`);
    const COLUMNS = { Name: (u) => u.name, Role: (u) => u.role, Email: (u) => u.email, Groups: null, 'Last Active': (u) => u.seen, 'Created at': (u) => -u.made };
    function userRows() {
      const by = COLUMNS[users.by], q = users.q.toLowerCase();
      const list = users.list.filter((u) => (u.name + ' ' + u.email).toLowerCase().includes(q) && (!users.role || u.role === users.role))
        .sort((a, b) => (users.down ? -1 : 1) * (by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0));
      return list.map((u) => html`<tr class="dark:border-base-850 text-xs">
        <td class="px-3 py-1.5 font-normal text-base-900 dark:text-base-0 max-w-48"><div class="flex items-center gap-2">${face(u.name, 'size-5.5')}<div class="font-normal truncate">${T.who(u.name)}</div>${u.seen < 5 && html`<span class="relative flex size-1.5"><span class="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-green-400 opacity-75"></span><span class="relative inline-flex size-1.5 rounded-full bg-green-500"></span></span>`}</div></td>
        <td class="px-3 py-1.5 min-w-[5rem] w-20"><button type="button" class="-ms-1.25 inline-flex items-center rounded-xs px-1.25 py-px text-xs font-normal leading-4 capitalize transition ${ROLES[u.role]}" data-role="${u.name}"><span class="sr-only">Change User Role</span>${u.role}</button></td>
        <td class="px-3 py-1.5 max-w-48 truncate">${u.email}</td><td class="px-3 py-1.5 tabular-nums">${u.groups}</td><td class="px-3 py-1.5">${seen(u.seen)}</td>
        <td class="px-3 py-1.5">${new Date(Date.now() - u.made * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</td>
      </tr>`);
    }
    settingsPages['a:Users'] = () => html`<div class="owui set-own" data-users>
      <div class="flex h-8 items-center gap-1"><label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500" aria-label="Search" placeholder="Search" autocomplete="off" value="${users.q}" data-find></label><button type="button" class="${ROUND}" aria-label="Filter" data-tip="Filter" data-filter>${icon('filter', 'size-3.75')}</button></div>
      <div class="scrollbar-hidden relative whitespace-nowrap overflow-x-auto max-w-full"><table class="w-full text-sm text-start text-base-500 dark:text-base-400 table-auto max-w-full">
        <thead class="text-xs text-base-800 uppercase bg-transparent dark:text-base-200 [&_button]:uppercase"><tr class="border-b-[1.5px] border-base-50 dark:border-base-850/30">${Object.keys(COLUMNS).map((name) => (COLUMNS[name]
    ? html`<th scope="col" class="font-normal select-none" aria-sort="${users.by === name ? (users.down ? 'descending' : 'ascending') : 'none'}"><button type="button" class="flex w-full gap-1.5 items-center px-2.5 py-1.5" data-by="${name}">${name}<span class="${users.by !== name && 'invisible'}">${icon(users.down ? 'down' : 'up', 'size-2')}</span></button></th>`
    : html`<th scope="col" class="px-2.5 py-1.5 font-normal text-start select-none">${name}</th>`))}</tr></thead>
        <tbody>${userRows()}</tbody></table></div>
      <div class="text-base-500 text-xs mt-1.5 text-end">ⓘ Click on the user role button to change a user's role.</div></div>`.text;
    const redrawPage = (id) => { const old = document.querySelector('.set-own'); if (old) old.replaceWith(el(T.raw(settingsPages[id]()))); T.save(); };
    const inSettings = (type, selector, run) => on(document.body, type, `.set-own ${selector}`, run);
    inSettings('input', '[data-find]', (field) => { users.q = field.value; fill(document.querySelector('[data-users] tbody'), userRows()); T.save(); });
    inSettings('click', '[data-by]', (button) => { users.down = users.by === button.dataset.by && !users.down; users.by = button.dataset.by; redrawPage('a:Users'); document.querySelector(`[data-by="${users.by}"]`).focus(); });
    inSettings('click', '[data-filter]', (button) => T.menu(button, [{ title: 'Role' }, ...['', 'admin', 'user', 'pending'].map((role) => ({ label: role ? role[0].toUpperCase() + role.slice(1) : 'All', on: users.role === role, run() { users.role = role; redrawPage('a:Users'); } }))]));
    inSettings('click', '[data-role]', (button) => {
      const u = users.list.find((x) => x.name === button.dataset.role);
      T.menu(button, Object.keys(ROLES).map((role) => ({ label: role[0].toUpperCase() + role.slice(1), on: u.role === role, run() {
        if (u.name === 'You') { T.toast('You cannot change your own role', 'error'); return; }
        u.role = role;
        redrawPage('a:Users');
      } })), { align: 'start' });
    });

    // ── Settings, Analytics (admin/Analytics/Dashboard.svelte, UsageChart.svelte) ──
    const RANGES = { 'Last 24 hours': 1, 'Last 7 days': 7, 'Last 30 days': 30, 'Last 90 days': 90 };
    const MODELS = ['preview-model', 'palette-helper', 'release-writer'];
    const stats = T.store('places:analytics', { range: 'Last 7 days', metric: 'Tokens', every: 'Daily', only: '', table: 'Models', by: 'Total' });
    const colorOf = (id) => `hsl(${([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0) >>> 0) % 360} 65% 52%)`;
    const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.round(n)));
    // The same numbers on every visit: messages of a model in one hour of the past
    function messagesAt(hour, model) {
      const x = Math.sin(hour * 12.9898 + model * 78.233) * 43758.5453, luck = x - Math.floor(x), time = hour % 24;
      return time > 7 && time < 21 && luck > 0.72 + model * 0.08 ? Math.ceil(luck * 6 - 3) : 0;
    }
    const cost = (model, hour) => [280 + 60 * model + (hour % 7) * 35, 120 + 45 * model + (hour % 5) * 22];
    function usage() {
      const days = RANGES[stats.range], hours = days * 24, size = days > 1 && stats.every === 'Daily' ? 24 : 1, end = Math.floor(Date.now() / 36e5) + 1;
      const points = Array.from({ length: hours / size }, (_, i) => ({ at: (end - hours + i * size) * 36e5, sums: MODELS.map(() => [0, 0, 0]) }));
      for (let h = 0; h < hours; h++) {
        MODELS.forEach((_, m) => {
          const n = messagesAt(end - hours + h, m), [input, output] = cost(m, end + h), sum = points[Math.floor(h / size)].sums[m];
          sum[0] += n; sum[1] += n * input; sum[2] += n * output;
        });
      }
      return { points, size, total: MODELS.map((_, m) => [0, 1, 2].map((k) => points.reduce((all, p) => all + p.sums[m][k], 0))) };
    }
    const figure = ([messages, input, output]) => (stats.metric === 'Tokens' ? input + output : messages);
    function ceiling(top) {
      const unit = 10 ** Math.floor(Math.log10(top || 1));
      return Math.max(4, [1, 2, 4, 8, 10].map((n) => n * unit).find((n) => n >= top) || 10 * unit);
    }
    function analytics() {
      const { points, size, total } = usage(), shown = MODELS.map((id, m) => m).filter((m) => !stats.only || MODELS[m] === stats.only);
      const top = ceiling(Math.max(...points.map((p) => shown.reduce((all, m) => all + figure(p.sums[m]), 0))));
      const label = (at) => new Date(at).toLocaleString('en-US', size === 24 ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
      const sum = (k) => total.reduce((all, t) => all + t[k], 0), chats = Math.ceil(sum(0) / 3), tokens = sum(1) + sum(2);
      const tab = (key, name) => html`<button type="button" class="analytics-tab ${stats[key] === name && 'tab-selected'}" aria-pressed="${String(stats[key] === name)}" data-set="${key}:${name}">${name}</button>`;
      const pick = (key, names, name, cls) => html`<select class="${cls}" aria-label="${name}" data-pick-stat="${key}">${names.map((n) => html`<option ${stats[key] === n && 'selected'}>${n}</option>`)}</select>`;
      const parts = [0.24, 0.18, 0.15, 0.12, 0.09, 0.08, 0.06, 0.05, 0.03], people = users.list.filter((u) => u.role !== 'pending');
      const table = stats.table === 'Models' ? MODELS.map((id, m) => ({ name: id, color: colorOf(id), Messages: total[m][0], Users: Math.max(1, people.length - 3 * m), Chats: Math.ceil(total[m][0] / 3), Input: total[m][1], Output: total[m][2] }))
        : people.slice(0, parts.length).map((u, i) => ({ name: u.name, Messages: Math.round(sum(0) * parts[i]), Chats: Math.round(chats * parts[i]), Input: sum(1) * parts[i], Output: sum(2) * parts[i] }));
      table.forEach((r) => { r.Total = r.Input + r.Output; });
      const heads = Object.keys(table[0] || {}).filter((k) => /^[A-Z]/.test(k));
      const by = heads.includes(stats.by) ? stats.by : 'Total';
      table.sort((a, b) => b[by] - a[by]);
      return html`<div class="owui set-own" data-analytics>
        <div class="flex flex-wrap items-center justify-between mb-1 gap-x-4 gap-y-2"><h2 class="text-sm font-normal text-base-900 dark:text-base-0 shrink-0">Analytics</h2>${pick('range', Object.keys(RANGES), 'Date range', 'w-fit pe-8 rounded-sm px-2 text-xs bg-transparent outline-none text-end')}</div>
        <dl class="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-base-500 dark:text-base-400">${[['Tokens', tokens], ['Input', sum(1)], ['Output', sum(2)], ['Messages', sum(0)], ['Chats', chats], ['Users', people.length]].map(([name, n]) => html`<div class="flex items-baseline gap-1.5 whitespace-nowrap"><dt>${name}</dt><dd class="tabular-nums text-base-900 dark:text-base-200" title="${n.toLocaleString('en-US')}">${short(n)}</dd></div>`)}</dl>
        <section class="mt-3 min-w-0" aria-label="Usage over time">
          <div class="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs"><div class="flex items-center gap-3" role="group" aria-label="Usage metric">${tab('metric', 'Tokens')}${tab('metric', 'Messages')}</div>${stats.range !== 'Last 24 hours' && pick('every', ['Hourly', 'Daily'], 'Chart interval', 'w-fit pe-5 py-1 text-xs bg-transparent outline-none text-base-500 dark:text-base-400')}</div>
          <div class="min-w-0 text-xs font-normal text-base-500 dark:text-base-400">
            <div class="h-5 mb-2 flex min-w-0 items-center justify-between gap-3 text-[0.6875rem] tabular-nums" aria-live="polite" data-told><span class="truncate">${stats.only || 'All models'}</span><span class="shrink-0 whitespace-nowrap">${stats.metric}</span></div>
            <div class="relative" role="group" aria-label="${stats.metric}. Use arrow keys to explore the chart">
              <div class="relative h-40 pl-12">
                ${[1, 0.75, 0.5, 0.25, 0].map((part) => html`<div class="absolute inset-x-0 flex items-center gap-2 pointer-events-none translate-y-1/2" style="bottom:${part * 100}%"><span class="w-10 shrink-0 text-right text-[0.6875rem] tabular-nums">${short(top * part).toUpperCase()}</span><span class="h-px flex-1 bg-base-100 dark:bg-base-850/50"></span></div>`)}
                <div class="relative h-full">${points.map((p, i) => {
    const all = shown.reduce((n, m) => n + figure(p.sums[m]), 0);
    return html`<button type="button" class="absolute bottom-0 top-0 flex justify-center items-end focus-visible:outline focus-visible:outline-1 focus-visible:outline-base-400" tabindex="${i ? -1 : 0}" aria-label="${label(p.at)}: ${all.toLocaleString('en-US')} ${stats.metric}" style="left:${(i / points.length * 100).toFixed(3)}%;width:${(100 / points.length).toFixed(3)}%" data-point="${label(p.at)}" data-sum="${all.toLocaleString('en-US')}"><span class="w-3/4 max-w-12 h-full flex flex-col-reverse justify-start">${shown.map((m) => { const n = figure(p.sums[m]); return n > 0 && html`<span class="block w-full" style="height:${(n / top * 100).toFixed(2)}%;background:${colorOf(MODELS[m])}"></span>`; })}</span></button>`;
  })}</div>
              </div>
              <div class="chart-days mt-2 flex justify-between text-[0.6875rem] tabular-nums">${[0, Math.floor(points.length / 2), points.length - 1].map((i) => html`<span>${label(points[i].at)}</span>`)}</div>
            </div>
            <div class="mt-2 grid items-center gap-x-4 gap-y-1 text-[0.6875rem]" style="grid-template-columns:repeat(auto-fill,minmax(10rem,1fr))"><button type="button" class="py-1 text-left ${!stats.only && 'text-base-900 dark:text-base-200'}" aria-pressed="${String(!stats.only)}" data-set="only:">All models</button>${MODELS.map((id, m) => html`<button type="button" class="flex min-w-0 max-w-full items-center gap-1.5 py-1 text-left hover:text-base-900 dark:hover:text-base-100" style="opacity:${stats.only && stats.only !== id ? 0.5 : 1}" aria-pressed="${String(stats.only === id)}" data-set="only:${id}"><span class="size-2 shrink-0" style="background:${colorOf(id)}"></span><span class="max-w-40 truncate">${id}</span><span class="ml-auto w-14 shrink-0 text-right tabular-nums text-base-500 dark:text-base-400">${short(figure(total[m])).toUpperCase()}</span></button>`)}</div>
            <div class="mt-2 text-[0.6875rem]">Select a model to isolate it. · Server time</div>
          </div>
        </section>
        <div class="mt-5 mb-2 flex items-center gap-3 text-xs" role="group" aria-label="Usage breakdown">${tab('table', 'Models')}${tab('table', 'Users')}</div>
        <div class="scrollbar-hidden overflow-x-auto whitespace-nowrap"><table class="w-full text-xs text-start text-base-500 dark:text-base-400 tabular-nums"><thead><tr class="text-[0.6875rem]"><th scope="col" class="w-8 px-2 py-1.5 font-normal">#</th><th scope="col" class="px-2 py-1.5 font-normal text-start">${stats.table.slice(0, -1)}</th>${heads.map((name) => html`<th scope="col" class="px-2 py-1.5 font-normal" aria-sort="${by === name ? 'descending' : 'none'}"><button type="button" class="flex w-full items-center justify-end gap-1" data-set="by:${name}">${name}<span class="${by !== name && 'invisible'}">${icon('down', 'size-2')}</span></button></th>`)}<th scope="col" class="px-2 py-1.5 font-normal text-end">Token share</th></tr></thead>
          <tbody>${table.map((r, i) => html`<tr><td class="px-2 py-1.5 text-center">${i + 1}</td><td class="px-2 py-1.5 text-base-900 dark:text-base-0"><div class="flex items-center gap-2">${r.color ? html`<img class="size-4.5 rounded" alt="" src="${LOGO}">` : face(r.name, 'size-4.5')}${r.name}</div></td>${heads.map((name) => html`<td class="px-2 py-1.5 text-end">${short(r[name])}</td>`)}<td class="px-2 py-1.5"><div class="flex items-center justify-end gap-3"><span class="h-1 w-16 bg-base-100 dark:bg-base-850"><span class="block h-full" style="width:${(r.Total / tokens * 100).toFixed(1)}%;background:${r.color || 'var(--color-base-400)'}"></span></span><span class="w-10 text-end">${(r.Total / tokens * 100).toFixed(1)}%</span></div></td></tr>`)}</tbody></table></div>
        <div class="mt-3 text-[0.6875rem] text-base-500 dark:text-base-400">Message counts are based on assistant responses. Token counts are estimates and may not reflect actual API usage</div></div>`.text;
    }
    settingsPages['a:Analytics'] = analytics;
    inSettings('click', '[data-set]', (button) => {
      const [key, value] = button.dataset.set.split(':');
      stats[key] = key === 'only' && stats.only === value ? '' : value;
      redrawPage('a:Analytics');
      document.querySelector(`[data-set="${button.dataset.set}"]`).focus({ preventScroll: true });
    });
    inSettings('input', '[data-pick-stat]', (field) => { stats[field.dataset.pickStat] = field.value; redrawPage('a:Analytics'); });
    const tell = (point) => fill(document.querySelector('[data-told]'), html`<span class="truncate">${point ? point.dataset.point : stats.only || 'All models'}</span><span class="shrink-0 whitespace-nowrap">${point && point.dataset.sum} ${stats.metric}</span>`);
    inSettings('mouseover', '[role=group]', (chart, e) => tell(e.target.closest('[data-point]')));
    inSettings('focusin', '[data-point]', (point) => tell(point));
    inSettings('keydown', '[data-point]', (point, e) => {
      const next = { ArrowLeft: point.previousElementSibling, ArrowRight: point.nextElementSibling }[e.key];
      if (next) { e.preventDefault(); next.focus(); }
    });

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
      const add = (folder, key, title, days, made) => {
        const copy = row.cloneNode(true), box = folderBox(folder);
        Object.assign(copy.dataset, { chat: key, days, made });
        copy.querySelector('.label').textContent = title;
        copy.querySelector('.age').textContent = T.ago(days);
        box.querySelector('.folder-children').append(copy);
      };
      add('theme-work', 'launch', 'Launch checklist', 5, 9);
      T.contents.chats.filter((chat) => chat.folder).forEach((chat) => add(chat.folder, chat.key, chat.title, chat.days, chat.made));
    }
    side.addEventListener('scroll', () => fadeTop.classList.toggle('invisible', side.scrollTop === 0), { passive: true });
    const fadeTop = el(html`<div class="invisible sidebar-bg-gradient-to-b bg-linear-to-b from-base-50 dark:from-base-950 to-transparent from-50% pointer-events-none absolute inset-0 -z-10 -mb-6"></div>`);
    document.querySelector('.brand').append(fadeTop);
    // Without the wrapper Open WebUI's rules wouldn't reach them. preview.js tints all of them over a gradient
    const bare = (content) => html`<div class="owui" style="display:contents">${content}</div>`;
    if (!/page/.test(document.body.dataset.effects)) document.querySelector('main > nav').prepend(el(bare(html`<div class="contents md:hidden"><div id="navbar-bg-gradient-to-b" class="bg-linear-to-b via-40% to-97% from-base-0/90 via-base-0/50 to-transparent dark:from-base-900/90 dark:via-base-900/50 dark:to-transparent pointer-events-none absolute inset-0 -bottom-10 z-[-1]"></div></div>`)));
    window.__tdpDialogs.fades = bare(html`<div class="hidden sidebar-bg-gradient-to-b bg-linear-to-b from-base-50 dark:from-base-950 to-transparent pointer-events-none absolute inset-x-0 top-0 h-6"></div><div class="hidden sidebar-bg-gradient-to-t bg-linear-to-t from-base-50 dark:from-base-950 to-transparent pointer-events-none absolute inset-x-0 bottom-0 h-6"></div>`).text;
    document.querySelector('.side-foot').prepend(el(html`<div class="sidebar-bg-gradient-to-t bg-linear-to-t from-base-50 dark:from-base-950 to-transparent from-50% pointer-events-none absolute inset-0 -z-10 -mt-6"></div>`));
    // preview.js draws these for the mouse only
    document.querySelectorAll('.side-item, .side-user, .rail-btn, .brand [data-tip]').forEach((row) => { row.tabIndex = 0; row.setAttribute('role', 'button'); });
    drawPins();
    drawChannels();
    arrange();
    folders.list.forEach(chatsOf);
    if (auth.out) signOut();
    else if (open.kind) show(open.kind, open.draft);
  },
});
