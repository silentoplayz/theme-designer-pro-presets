// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The message box and what hangs on it, after chat/MessageInput.svelte and its
 * folder in Open WebUI's dev version of December 2026 (commit 5a07623c): typing,
 * commands, attachments, the + and model menus, the folder a new chat starts in,
 * Dictate, side chats, and Home (chat/Placeholder.svelte). Voice mode is call.js.
 *
 * preview.js puts `box` below the chat and `home` into New Chat, and holds the
 * conversation (window.__tdpChat). T.messageBox puts another one into a page, as a
 * note's chat has it. No microphone, camera or server is used.
 */
(() => {
  const line = (paths, width = 1.5) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const filled = (view, paths) => `<svg aria-hidden="true" viewBox="${view}" fill="currentColor">${paths}</svg>`;
  const icons = {
    'plus-alt': line('<path d="M6 12H12M18 12H12M12 12V6M12 12V18"></path>'),
    side: line('<path d="M8 10L12 10L16 10"></path><path d="M8 14L10 14L12 14"></path><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"></path>'),
    knobs: line('<path d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"></path>'),
    mic: line('<rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m0 0H9m3 0h3"></path>'),
    voice: line('<path d="M12 4L12 20"></path><path d="M8 9L8 15"></path><path d="M20 10L20 14"></path><path d="M4 10L4 14"></path><path d="M16 7L16 17"></path>', 2.5),
    send: filled('0 0 16 16', '<path fill-rule="evenodd" d="M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z" clip-rule="evenodd"></path>'),
    xmark: filled('0 0 20 20', '<path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"></path>'),
    tick: line('<path d="m4.5 12.75 6 6 9-13.5"></path>', 2.5),
    clip: line('<path d="M21.4383 11.6622L12.2483 20.8522C11.1225 21.9781 9.59552 22.6106 8.00334 22.6106C6.41115 22.6106 4.88418 21.9781 3.75834 20.8522C2.63249 19.7264 2 18.1994 2 16.6072C2 15.015 2.63249 13.4881 3.75834 12.3622L12.9483 3.17222C13.6989 2.42166 14.7169 2 15.7783 2C16.8398 2 17.8578 2.42166 18.6083 3.17222C19.3589 3.92279 19.7806 4.94077 19.7806 6.00222C19.7806 7.06368 19.3589 8.08166 18.6083 8.83222L9.40834 18.0222C9.03306 18.3975 8.52406 18.6083 7.99334 18.6083C7.46261 18.6083 6.95362 18.3975 6.57834 18.0222C6.20306 17.6469 5.99222 17.138 5.99222 16.6072C5.99222 16.0765 6.20306 15.5675 6.57834 15.1922L15.0683 6.71222"></path>'),
    capture: line('<path d="M3.75 8.25V6a2.25 2.25 0 0 1 2.25-2.25h2.25M15.75 3.75H18A2.25 2.25 0 0 1 20.25 6v2.25M20.25 15.75V18A2.25 2.25 0 0 1 18 20.25h-2.25M8.25 20.25H6A2.25 2.25 0 0 1 3.75 18v-2.25"></path><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"></circle>'),
    attachments: line('<path d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"></path>'),
    wrench: line('<path d="M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z"></path><path d="M4.867 19.125h.008v.008h-.008v-.008Z"></path>'),
    cube: line('<path d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"></path>', 1.75),
    terminal: line('<path d="M13 16H18"></path><path d="M6 8L10 12L6 16"></path><path d="M2 18V6C2 4.89543 2.89543 4 4 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18Z"></path>', 1.75),
    'capture-audio': line('<path d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59"></path>'),
    camera: line('<path d="M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z"></path><path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z"></path>'),
    globe: line('<path d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"></path>'),
    'page-up': line('<path d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"></path>'),
    database: line('<path d="M5 12V18C5 18 5 21 12 21C19 21 19 18 19 18V12"></path><path d="M5 6V12C5 12 5 15 12 15C19 15 19 12 19 12V6"></path><path d="M12 3C19 3 19 6 19 6C19 6 19 9 12 9C5 9 5 6 5 6C5 6 5 3 12 3Z"></path>'),
    history: line('<path d="M12 6L12 12L18 12"></path><path d="M21.8883 10.5C21.1645 5.68874 17.013 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C16.1006 22 19.6248 19.5318 21.1679 16"></path><path d="M17 16H21.4C21.7314 16 22 16.2686 22 16.6V21"></path>'),
    gear: line('<path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"></path><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"></path>'),
    'page-edit': line('<path d="M20 12V5.74853C20 5.5894 19.9368 5.43679 19.8243 5.32426L16.6757 2.17574C16.5632 2.06321 16.4106 2 16.2515 2H4.6C4.26863 2 4 2.26863 4 2.6V21.4C4 21.7314 4.26863 22 4.6 22H11"></path><path d="M8 10H16M8 6H12M8 14H11"></path><path d="M17.9541 16.9394L18.9541 15.9394C19.392 15.5015 20.102 15.5015 20.5399 15.9394V15.9394C20.9778 16.3773 20.9778 17.0873 20.5399 17.5252L19.5399 18.5252M17.9541 16.9394L14.963 19.9305C14.8131 20.0804 14.7147 20.2741 14.6821 20.4835L14.4394 22.0399L15.9957 21.7973C16.2052 21.7646 16.3988 21.6662 16.5487 21.5163L19.5399 18.5252M17.9541 16.9394L19.5399 18.5252"></path><path d="M16 2V5.4C16 5.73137 16.2686 6 16.6 6H20"></path>'),
    folder: line('<path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"></path>'),
    sparkles: line('<path d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"></path>'),
    'fork-chat': line('<path d="M4 12H9"></path><path d="M9 12C12.5 12 12.5 7 16 7H20"></path><path d="M17 4L20 7L17 10"></path><path d="M9 12C12.5 12 12.5 17 16 17H20"></path><path d="M17 14L20 17L17 20"></path>', 1.8),
    gauge: line('<path d="M12 14l4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path>', 1.75),
    dotted: line('<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z" stroke-dasharray="2.5 3.5"></path>', 1.6),
    shield: line('<path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z"></path>'),
    forward: line('<path d="M13.25 19.25L16.75 15.75L13.25 12.25"></path><path d="M16.75 15.75H10.75C8.54086 15.75 6.75 13.9591 6.75 11.75V7.5"></path>'),
    up: line('<path d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18"></path>'),
    'new-chat': line('<path d="M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942"></path>'),
    'new-note': line('<path d="M4 19V5C4 3.89543 4.89543 3 6 3H19.4C19.7314 3 20 3.26863 20 3.6V16.7143"></path><path d="M6 17L20 17"></path><path d="M6 21L20 21"></path><path d="M6 21C4.89543 21 4 20.1046 4 19C4 17.8954 4.89543 17 6 17"></path><path d="M9 7L15 7"></path>'),
    page: line('<path d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75Z"></path><path d="M8.5 13H15.5"></path><path d="M8.5 17H12"></path><path d="M13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25"></path>'),
    canvas: line('<path d="M21 9.6V20.4C21 20.7314 20.7314 21 20.4 21H9.6C9.26863 21 9 20.7314 9 20.4V9.6C9 9.26863 9.26863 9 9.6 9H20.4C20.7314 9 21 9.26863 21 9.6Z"></path><path d="M15 3.6V14.4C15 14.7314 14.7314 15 14.4 15H3.6C3.26863 15 3 14.7314 3 14.4V3.6C3 3.26863 3.26863 3 3.6 3H14.4C14.7314 3 15 3.26863 15 3.6Z"></path>'),
    bubble: line('<path d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"></path>'),
    artifact: line('<path d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"></path>'),
    'chosen-folder': line('<path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"></path>', 1.75),
    add: line('<path d="M12 4.5v15m7.5-7.5h-15"></path>', 2),
    cloud: line('<path d="M12 4C6 4 6 8 6 10C4.33333 10 1 11 1 15C1 19 4.33333 20 6 20H18C19.6667 20 23 19 23 15C23 11 19.6667 10 18 10C18 8 18 4 12 4Z"></path>', 2),
    server: line('<path d="M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V9C21 10.1046 20.1046 11 19 11H5C3.89543 11 3 10.1046 3 9V5Z"></path><path d="M3 15C3 13.8954 3.89543 13 5 13H19C20.1046 13 21 13.8954 21 15V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V15Z"></path><path d="M7 7H7.01M7 17H7.01"></path>', 2),
    'upload-tray': line('<path d="M4 16v4h16v-4M12 3v12"></path><path d="m8 7 4-4 4 4"></path>'),
    split: line('<path d="M3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z"></path><path d="M12 3V21"></path>'),
    ring: line('<circle cx="10" cy="10" r="7.5" opacity="0.3"></circle>', 2.5).replace('0 0 24 24', '0 0 20 20'),
    // The signs of files (chat/FileNav/Icon.svelte), by what fileKind() says below
    'file-empty-page': line('<path stroke-width="2" d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75Z"></path><path stroke-width="2" d="M13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25"></path>'),
    'file-page-text': line('<path stroke-width="2" d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75Z"></path><path d="M8.5 13H15.5"></path><path d="M8.5 17H12"></path><path stroke-width="2" d="M13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25"></path>'),
    'file-markdown': line('<rect x="3" y="6" width="18" height="12" rx="1.5"></rect><path d="M6 15V9L9 12L12 9V15"></path><path d="M16 9V15M14 13L16 15L18 13"></path>'),
    'file-pdf': line('<path stroke-width="2" d="M13.5 2.75H6.75A2.25 2.25 0 0 0 4.5 5v14a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19V8.75Z"></path><path stroke-width="2" d="M13.5 2.75V7a1.75 1.75 0 0 0 1.75 1.75h4.25"></path><text x="12" y="15.2" text-anchor="middle" font-size="5.5" font-weight="700" fill="currentColor" stroke="none">PDF</text>'),
    'file-image': line('<path d="M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6Z"></path><path d="M3 16L10 13L21 18"></path><path d="M16 10C14.8954 10 14 9.10457 14 8C14 6.89543 14.8954 6 16 6C17.1046 6 18 6.89543 18 8C18 9.10457 17.1046 10 16 10Z"></path>'),
    'file-json': line('<path d="M9 6H8C6.89543 6 6 6.89543 6 8V10C6 11.1046 5.10457 12 4 12C5.10457 12 6 12.8954 6 14V16C6 17.1046 6.89543 18 8 18H9"></path><path d="M15 6H16C17.1046 6 18 6.89543 18 8V10C18 11.1046 18.8954 12 20 12C18.8954 12 18 12.8954 18 14V16C18 17.1046 17.1046 18 16 18H15"></path><path d="M11 9L13 15"></path>'),
    'file-speaker': line('<path d="M4 9V15H8L13 20V4L8 9H4Z"></path><path d="M16 9C16.6254 9.81968 17 10.8637 17 12C17 13.1363 16.6254 14.1803 16 15"></path><path d="M18.5 6.5C20.0645 7.86634 21 9.82395 21 12C21 14.176 20.0645 16.1337 18.5 17.5"></path>'),
    'file-js': line('<rect x="4" y="4" width="16" height="16" rx="2"></rect><text x="12" y="15" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">JS</text>'),
    'file-css': line('<path d="M4 3L5.77778 20.0899L12 22L18.2222 20.0899L20 3H4Z"></path><path d="M7 7H16.5L15.5 17L12 18L8.5 17L8.25 14.5"></path><path d="M16 11.5H7.5"></path>'),
    'file-html': line('<path d="M4 3L5.77778 20.0899L12 22L18.2222 20.0899L20 3H4Z"></path><path d="M17 7H7.5L8 11.5H16L15.5 17L12 18L8.5 17L8.25 14.5"></path>'),
    'file-csv': line('<path d="M4 5.6C4 5.26863 4.26863 5 4.6 5H19.4C19.7314 5 20 5.26863 20 5.6V18.4C20 18.7314 19.7314 19 19.4 19H4.6C4.26863 19 4 18.7314 4 18.4V5.6Z"></path><path d="M4 10H20M4 14H20M10 5V19M15 5V19"></path><text x="12" y="13.5" text-anchor="middle" font-size="5" font-weight="700" fill="currentColor" stroke="none">CSV</text>'),
    'file-pptx': line('<rect x="3" y="4" width="18" height="13" rx="1.5"></rect><path d="M12 17V20M8.5 20.5H15.5"></path><path d="M10.5 13.5V7.5H12.5a1.75 1.75 0 0 1 0 3.5H10.5"></path>'),
    info: line('<path d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"></path>'),
    down: line('<path d="m19.5 8.25-7.5 7.5-7.5-7.5"></path>', 2.5),
    compare: line('<path d="M13.8476 13.317L9.50515 18.2798C8.70833 19.1905 7.29167 19.1905 6.49485 18.2798L2.15238 13.317C1.49259 12.563 1.49259 11.437 2.15238 10.683L6.49485 5.72018C7.29167 4.80952 8.70833 4.80952 9.50515 5.72017L13.8476 10.683C14.5074 11.437 14.5074 12.563 13.8476 13.317Z"></path><path d="M13 19L17.8844 13.3016C18.5263 12.5526 18.5263 11.4474 17.8844 10.6984L13 5"></path><path d="M17 19L21.8844 13.3016C22.5263 12.5526 22.5263 11.4474 21.8844 10.6984L17 5"></path>', 2),
    stop: filled('0 0 24 24', '<path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm6-2.438c0-.724.588-1.312 1.313-1.312h4.874c.725 0 1.313.588 1.313 1.313v4.874c0 .725-.588 1.313-1.313 1.313H9.564a1.312 1.312 0 01-1.313-1.313V9.564z" clip-rule="evenodd"></path>'),
    image: line('<path d="M21 7.6V20.4C21 20.7314 20.7314 21 20.4 21H7.6C7.26863 21 7 20.7314 7 20.4V7.6C7 7.26863 7.26863 7 7.6 7H20.4C20.7314 7 21 7.26863 21 7.6Z"></path><path d="M18 4H4.6C4.26863 4 4 4.26863 4 4.6V18"></path><path d="M7 16.8L12.4444 15L21 18"></path><path d="M16.5 13C15.6716 13 15 12.3284 15 11.5C15 10.6716 15.6716 10 16.5 10C17.3284 10 18 10.6716 18 11.5C18 12.3284 17.3284 13 16.5 13Z"></path>'),
    'eye-off': line('<path d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"></path>', 2),
  };
  const svg = (name, classes) => icons[name].replace('<svg', `<svg class="${classes}"`);

  // MessageInput.svelte. Every id in it is the main chat's: a side chat renames them
  // data-composer-id is on the card, as in Open WebUI 0.14.3. The dev version has it on the form
  const box = `
<div class="bg-transparent"><div class="max-w-[58rem] px-2 mx-auto inset-x-0"><div>
  <input type="file" data-box="picker" hidden multiple tabindex="-1" aria-hidden="true">
  <div data-box="recording" class="hidden"></div>
  <form data-box="form" class="w-full flex flex-col gap-1.5">
    <div data-box="status" class="hidden"></div>
    <div data-box="queue" class="hidden mx-2 py-0.5 px-1.5 rounded-2xl bg-base-0 dark:bg-base-900/60 border border-base-100 dark:border-base-800/50 overflow-x-hidden overflow-y-auto max-h-[25vh]"></div>
    <div data-box="card" id="message-input-container" data-composer-id="chat-input" class="flex-1 flex flex-col relative w-full shadow-[0_6px_24px_-4px_rgba(0,0,0,0.1)] rounded-3xl border border-base-200/60 dark:border-base-800/40 transition px-0.5 bg-base-0/80 dark:bg-[color-mix(in_oklab,var(--color-base-850)_55%,var(--color-base-900))]/90 backdrop-blur-md dark:text-base-100">
      <div data-box="head" class="contents"></div>
      <div class="px-2 relative">
        <div class="scrollbar-hidden rtl:text-right ltr:text-left bg-transparent dark:text-base-100 outline-hidden w-full pb-0.5 px-1 resize-none h-fit max-h-96 overflow-auto pt-2" id="chat-input-container">
          <div dir="auto" class="relative w-full min-w-full input-prose min-h-fit h-full"><div contenteditable="true" role="textbox" id="chat-input" aria-multiline="true" aria-label="Send a Message" translate="no" spellcheck="false" class="tiptap ProseMirror" tabindex="0"><p class="is-empty is-editor-empty" data-placeholder="Send a Message"><br class="ProseMirror-trailingBreak"></p></div></div>
        </div>
      </div>
      <div class="flex justify-between mt-0.5 mb-2 mx-0.5 max-w-full" dir="ltr">
        <div class="ms-1 self-end flex items-center">
          <button type="button" id="input-menu-button" class="bg-transparent hover:bg-base-100/40 text-base-700 dark:text-base-0 dark:hover:bg-base-800/40 rounded-full size-[1.875rem] flex justify-center items-center outline-hidden focus:outline-hidden shrink-0" aria-label="More" aria-haspopup="true" data-tip="More">${svg('plus-alt', 'size-5')}</button>
        </div>
        <div data-box="picks" class="flex flex-1 items-center min-w-0 overflow-x-auto scrollbar-none"></div>
        <div class="self-end flex space-x-1 me-1 min-w-0 gap-[0.03125rem]">
          <div class="flex"><button type="button" id="voice-input-button" class="text-base-600 dark:text-base-300 hover:text-base-700 dark:hover:text-base-200 transition rounded-full p-1.5 self-center me-0.5" aria-label="Voice Input" data-tip="Dictate">${svg('mic', 'size-[1.125rem]')}</button></div>
          <div data-box="end" class="flex items-center"></div>
        </div>
      </div>
    </div>
    <div dir="ltr" class="flex items-center gap-2 px-1.5">
      <div data-box="foot" class="contents"></div>
      <div class="ms-auto flex min-w-0 items-center">
        <div class="flex min-w-0 max-w-[10rem] items-center sm:max-w-[13rem]"><button type="button" id="model-selector-model-button" aria-haspopup="listbox" class="focus-ring relative w-full outline-hidden focus:outline-hidden"><div class="flex w-full min-w-0 text-start px-0.5 bg-transparent items-center gap-1.5 rounded-lg ps-2 pe-1.5 py-1 text-[0.8125rem] font-normal text-base-600 transition-colors duration-100 hover:bg-base-50/40 hover:text-base-700 dark:text-base-300 dark:hover:bg-base-800/40 dark:hover:text-base-200 justify-between placeholder-base-400"><span class="name min-w-0 flex-1 truncate" data-box="model"></span>${svg('down', 'ms-1 size-2.5 shrink-0 self-center')}</div></button></div>
        <button type="button" id="chat-controls-button" data-controls class="flex size-7 shrink-0 items-center justify-center rounded-lg text-base-500 transition-colors hover:bg-base-50/40 hover:text-base-700 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-200" aria-label="Model controls" aria-haspopup="true" aria-expanded="false" data-tip="Model controls">${svg('knobs', 'size-4')}</button>
      </div>
    </div>
    <div class="text-xs text-base-500 text-center line-clamp-1 marked" data-footer="input" style="display: none"></div>
  </form>
</div></div></div>`;

  // Placeholder.svelte: the greeting, the message box (preview.js moves it into .ph-input-slot) and Activity
  const home = `
<div class="owui home-page relative"><div class="@container flex h-full w-full items-center"><div class="w-full m-auto max-w-[58rem] overflow-x-clip px-1 md:@3xl:px-20 py-24 text-center">
  <div data-home="temporary"></div>
  <div class="-mx-0.5"><div class="text-start" style="margin-bottom: -10px"><div role="list" class="isolate grid [overflow-anchor:none]" aria-label="Widgets" data-widgets style="column-gap: 10px; grid-auto-rows: 1px">
    <div role="listitem" data-id="greeting" class="relative transition-opacity"><div class="group/widget relative h-full w-full"><div class="flex h-full w-full flex-col justify-center" data-inner><div data-fits><div class="py-2 text-center text-3xl text-base-800 dark:text-base-100" data-home="greeting"></div></div></div></div></div>
    <div role="listitem" data-id="composer" class="relative transition-opacity"><div class="group/widget relative h-full w-full"><div class="flex h-full w-full flex-col justify-center" data-inner><div data-fits><div class="relative px-0.5 text-base font-normal pt-2">
      <div aria-hidden="true" class="pointer-events-none absolute -inset-x-8 -inset-y-3 rounded-[3rem] bg-base-0/40 blur-2xl dark:hidden"></div>
      <div class="relative ph-input-slot"></div>
    </div></div></div></div></div>
    <div role="listitem" data-id="activity" class="relative transition-opacity"><div class="group/widget relative h-full w-full"><div class="h-full px-5 py-2.5" data-inner data-home="activity"></div></div></div>
  </div></div></div>
</div></div><div class="absolute end-3 bottom-3" data-home="menu"></div></div>`;

  Object.assign(window.TDPMock, { box, home });
  window.TDPMock.add({
    name: 'composer',
    icons: Object.fromEntries(Object.entries(icons).map(([name, markup]) => ['box-' + name, markup])),
    css: `
@layer components {
  .input-wrap { width: 100%; }
  main > .input-wrap, .side-box { padding-bottom: 0.5rem; }
  .home-page { flex: 1 0 auto; display: grid; }
  .drop-cover { position: fixed; z-index: 50; pointer-events: none; }
  .box-picks svg { stroke-width: 1.75; }
  .box-find > svg { stroke-width: 2; }
  .box-picks svg.size-3\\.5 { stroke-width: 2; }
  .activity-list { flex: 1; min-height: 0; }
  .clock-second { transform-origin: 50px 50px; animation: clock-sweep 60s linear infinite; }
  [data-widgets] > [hidden] { display: none; }
  .home-text > :first-child { margin-top: 0; }
  .home-text :is(h1, h2, h3) { font-size: 0.875rem; margin: 0.5rem 0 0.25rem; }
  .home-text :is(p, ul, ol, li) { font-size: 0.8125rem; line-height: 1.25rem; margin: 0 0 0.375rem; }
  .box-bar { min-height: 14%; }
  .box-fly { animation: box-fly 0.15s cubic-bezier(0.33, 1, 0.68, 1); }
  .box-fly.back { --from: -20px; }
  #suggestions-container { position: fixed; z-index: 9999; }
}
@keyframes clock-sweep { to { transform: rotate(360deg); } }
@keyframes box-fly { from { opacity: 0; transform: translateX(var(--from, 20px)); } }
.call-active { box-shadow: 0 0 8px 2px rgb(0 0 0 / 0.25), 0 0 20px 4px rgb(0 0 0 / 0.15); }
.dark .call-active { box-shadow: 0 0 8px 2px rgb(255 255 255 / 0.4), 0 0 20px 4px rgb(255 255 255 / 0.25); }
::highlight(box-command) { color: oklch(44.3% 0.11 240.79); background: oklch(82.8% 0.111 230.318 / 0.15); }
.dark ::highlight(box-command) { color: oklch(90.1% 0.058 230.902); background: oklch(68.5% 0.169 237.323 / 0.15); }
`,
    run(T) {
      const { html } = T, chat = window.__tdpChat, menus = window.__tdpMenus;
      const pref = (key, start) => T.pref(key, start), lands = () => pref('Chat/Landing Page Mode', 'Default') === 'Chat';
      const icon = (name, classes) => T.icon('box-' + name, classes);
      const wrap = document.querySelector('.input-wrap'), blank = wrap.cloneNode(true);
      const phone = () => window.matchMedia('(max-width: 767px)').matches;
      const has = (text, part) => text.toLowerCase().includes(part.trim().toLowerCase());

      const BASE = T.baseModels;
      // What the visitor finds and makes in the workspace and the library. Their pages start
      // after this part, so it is asked for only when it is needed
      // With what Settings > Integrations connects
      const linked = (kind) => ((T.stored('search').lists || {})[kind] || []).filter((it) => it.on);
      const connectors = () => linked('connectors').map(({ v }) => ({ name: v.Name, about: v.Description || '', connector: true }));
      const machineNames = () => (T.machines ? T.machines.all().map((it) => it.name) : []);
      const machineNow = () => machineNames().find((name) => name === st.machine) || '';
      // For the tabs of a machine, which are on the one picked here
      T.machineNow = { get: machineNow, set(name) { st.machine = name; st.on.code = false; boxes.forEach((box) => box.update()); T.save(); } };
      const made = (kind) => [...((T.store('workspace') || { items: {} }).items[kind] || []).filter((it) => it.on), ...(kind === 'tools' ? connectors() : kind === 'knowledge' ? T.externalKnowledge() : [])];
      const library = () => {
        const all = T.stored('library'), kept = (page, list, type) => (T.has(page) ? (list || []).map((it) => ({ name: it.title, type, at: it.at })) : []);
        return [...kept('Notes', all.notes, 'Note'), ...kept('Canvas', all.canvases, 'Canvas'), ...kept('Artifacts', all.artifacts, 'Artifact')].sort((a, b) => b.at - a.at).map(({ name, type }) => ({ name, type }));
      };
      const models = () => T.models().map(({ name, about, size, prompts }) => ({ name, about, size, prompts }));
      const FILES = [['palette-notes.md', 2148], ['brand-guidelines.pdf', 418304], ['dark-mode-screenshot.png', 96512], ['theme-export.json', 5321]];
      const EMOJI = 'smile 😄 smiley 😃 grin 😁 joy 😂 sweat_smile 😅 wink 😉 blush 😊 heart_eyes 😍 thinking 🤔 sunglasses 😎 cry 😢 tada 🎉 rocket 🚀 fire 🔥 sparkles ✨ star ⭐ heart ❤️ blue_heart 💙 green_heart 💚 purple_heart 💜 thumbsup 👍 thumbsdown 👎 clap 👏 wave 👋 eyes 👀 pray 🙏 art 🎨 rainbow 🌈 sunny ☀️ crescent_moon 🌙 cloud ☁️ bulb 💡 bug 🐛 memo 📝 pushpin 📌 white_check_mark ✅ warning ⚠️ question ❓ coffee ☕ pizza 🍕'
        .split(' ').reduce((all, word, i, words) => (i % 2 ? all : [...all, [word, words[i + 1]]]), []);
      const SENTENCES = ['Can you make the sidebar a little darker than the page?', 'Which accent color goes well with a warm gray?', 'Please check the contrast of the small text in Light.'];

      const st = T.store('composer', { drafts: {}, model: BASE[0].name, on: {}, show: '', from: '', sort: '', replied: [], status: null, recording: null, said: 0, call: null, into: {}, alone: false, home: [{ id: 'themes' }, { id: 'tasks', w: 4 }, { id: 'calendar', w: 4 }], queue: {}, approve: '' });

      // Who answers beside the model of the chat (Compare in the model menu). messages.js draws them side by side
      const compare = () => T.store('compare', { on: false, more: [] });
      const comparing = () => (compare().on ? compare().more.filter((name) => name !== st.model && models().some((it) => it.name === name)) : []);
      // A note's chat has a model of its own, the others share one
      const modelNow = (box) => models().find((it) => it.name === (box && box.place.model ? box.place.model.now() : st.model)) || BASE[0];
      const byType = (file) => (file.type === 'File' ? 'file-' + fileKind(file.name) : FILE_ICONS[file.type] || 'page');
      T.fileKind = fileKind;
      function fileKind(name) {
        const end = name.toLowerCase().split('.').pop();
        const kinds = { markdown: 'md mdx markdown', pdf: 'pdf', image: 'jpg jpeg png gif webp bmp ico avif tiff', json: 'json jsonc json5', speaker: 'mp3 wav ogg flac m4a aac opus wma', 'page-text': 'txt', js: 'js mjs cjs', css: 'css scss sass less', html: 'html htm', csv: 'csv tsv', pptx: 'pptx' };
        return Object.keys(kinds).find((kind) => kinds[kind].split(' ').includes(end)) || 'empty-page';
      }

      // ── The text in the box ──

      const caret = (node, offset) => getSelection().collapse(node, offset);
      const toEnd = (edit) => { getSelection().selectAllChildren(edit); getSelection().collapseToEnd(); };
      // The text as Markdown, with what the formatting toolbar made of it (tool-use.js)
      const MARKS = { B: '**', STRONG: '**', I: '*', EM: '*', S: '~~', STRIKE: '~~', DEL: '~~', CODE: '`' };
      const marked = (node) => [...node.childNodes].map((n) => {
        if (n.nodeType !== 1) return n.data || '';
        const mark = MARKS[n.tagName], [, before, inside, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.tagName === 'CODE' ? n.textContent : marked(n));
        return mark && inside ? before + mark + inside + mark + after : before + inside + after;
      }).join('');
      const lineOf = (el) => (/^[UO]L$/.test(el.tagName) ? [...el.children].map((li, i) => (el.tagName === 'OL' ? `${i + 1}. ` : '- ') + marked(li)).join('\n') : el.querySelector(':scope > ul, :scope > ol') ? [...el.children].map(lineOf).join('\n') : (/^H[1-3]$/.test(el.tagName) ? '#'.repeat(el.tagName[1]) + ' ' : '') + marked(el));
      const textOf = (edit) => [...edit.children].map(lineOf).join('\n').replace(/\u00a0/g, ' ').replace(/\u200b/g, '');

      // ── Attachments ──

      const sizeOf = (bytes) => (bytes < 1024 ? `${bytes.toFixed(1)} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`);
      const FILE_ICONS = { Knowledge: 'database', Note: 'page-edit', Canvas: 'canvas', Artifact: 'artifact', Chat: 'bubble', Folder: 'folder' };
      // common/FileItem.svelte, small. With `at` it can be removed again
      function chip(file, at) {
        const removable = at !== undefined;
        const remove = removable && html`<button type="button" data-remove="${at}" class="bg-base-0 text-base-1000 border border-base-50 rounded-full hover-reveal transition" aria-label="Remove File">${icon('xmark', 'size-4')}</button>`;
        if (file.url) return html`<div class="relative group"><img src="${file.url}" alt="${file.name}" class="${removable ? 'size-10 rounded-xl object-cover' : 'max-h-96 rounded-lg'}">${removable && html`<div class="absolute -top-1 -end-1 flex">${remove}</div>`}</div>`;
        return html`<div class="relative group w-60"><div class="flex w-full items-center bg-base-0 dark:bg-base-850 border border-base-50/30 dark:border-base-800/30 h-8 gap-1.5 rounded-xl px-2.5 text-[0.8125rem] leading-5 text-start" title="${file.name}">
          <div class="shrink-0 text-base-500 dark:text-base-400">${icon(byType(file), 'size-3.5')}</div>
          <div class="flex min-w-0 flex-1 items-center justify-between dark:text-base-100"><div class="min-w-0 flex-1 truncate pe-1 font-normal">${file.name}</div><div class="max-w-[35%] shrink-0 truncate text-[0.6875rem] capitalize text-base-500">${file.size ? sizeOf(file.size) : file.type}</div></div>
        </div>${removable && html`<div class="absolute -top-[3px] -end-[3px] flex">${remove}</div>`}</div>`;
      }
      const sentFiles = (files) => html`<div class="owui"><div class="mb-1 w-full flex flex-col justify-end overflow-x-auto gap-1 flex-wrap">${files.map((file) => html`<div class="sent-file self-end">${chip(file)}</div>`)}</div></div>`.text;

      // A picked picture is kept small, since it travels along on every new mode
      function thumbnail(source, width, height) {
        const canvas = document.createElement('canvas'), scale = Math.min(1, 320 / Math.max(width, height));
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.8);
      }
      async function fromDisk(file) {
        const taken = { name: file.name, size: file.size, type: 'File' };
        if (!file.type.startsWith('image/')) return taken;
        try {
          const picture = await createImageBitmap(file);
          return { ...taken, url: thumbnail(picture, picture.width, picture.height) };
        } catch (e) { return taken; }
      }
      // What Screenshot would take of this page, painted in the colors of the theme
      function screenshot() {
        const canvas = document.createElement('canvas'), paint = canvas.getContext('2d');
        const [page, side, text] = ['main', '#sidebar', 'body'].map((part) => getComputedStyle(document.querySelector(part)));
        const back = getComputedStyle(document.body).backgroundColor;
        const block = (color, ...at) => { paint.fillStyle = back; paint.fillStyle = color; paint.fillRect(...at); };
        canvas.width = 320;
        canvas.height = 200;
        block(back, 0, 0, 320, 200);
        block(page.backgroundColor, 0, 0, 320, 200);
        block(side.backgroundColor, 0, 0, 70, 200);
        paint.globalAlpha = 0.5;
        for (let i = 0; i < 6; i++) block(text.color, 10, 20 + i * 14, 34 + (i * 17) % 18, 3);
        for (let i = 0; i < 5; i++) block(text.color, 100, 40 + i * 14, 180 - (i * 37) % 70, 3);
        paint.globalAlpha = 0.12;
        block(text.color, 100, 160, 190, 24);
        return canvas.toDataURL('image/png');
      }

      // StatusDetails.svelte: 450, 1.2k, 12k
      const short = (n) => (n < 1000 ? String(n) : (n < 10000 ? (n / 1000).toFixed(1).replace('.0', '') : Math.round(n / 1000)) + 'k');
      const PARTS = { 'bg-amber-400/80': 'System prompt', 'bg-orange-400/80': 'Tools', 'bg-blue-400/80': 'Conversation' };
      const share = (parts) => html`<div class="mt-1.5 h-1 overflow-hidden rounded-full bg-base-100 dark:bg-base-0/8"><div class="flex h-full gap-px">${parts.map(([color, n]) => html`<div class="h-full min-w-0.5 rounded-full ${color}" style="flex: ${n}"></div>`)}</div></div>`;
      const contextOf = (parts, total, rows = '') => html`<div class="rounded-xl py-0.5 text-base-600 dark:text-base-400"><div class="flex min-h-4 items-baseline gap-1.5"><span class="min-w-0 flex-1 truncate">Context</span><span class="shrink-0 text-base-500">${short(total)} tokens</span></div>${share(parts)}${rows}</div>`;
      // The numbers and the id that the tab bar's Status shows too (messages.js)
      function statusOf({ list, key }) {
        const said = [...list.querySelectorAll('.msg-text')], words = said.reduce((sum, el) => sum + el.textContent.length, 0), name = key() || '';
        let n = 7;
        const hex = Array.from({ length: 32 }, (_, i) => { n = (n * 31 + name.charCodeAt(i % name.length) + i) % 65521; return (n % 16).toString(16); }).join('');
        const parts = [['bg-amber-400/80', 164], ['bg-orange-400/80', list.querySelector('[data-tool]') ? 486 : 0], ['bg-blue-400/80', Math.ceil(words / 4)]].filter(([, size]) => size);
        return {
          parts, total: said.length ? parts.reduce((sum, [, size]) => sum + size, 0) : 0,
          id: `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`,
        };
      }

      // ── What the chat starts with: the folder it goes into, and what is open beside it ──

      const inFolder = () => (T.has('Folders') ? [...document.querySelectorAll('.side-folder[data-folder]')].map((el) => ({ id: el.dataset.id, name: el.dataset.folder })) : []);
      const split = () => document.querySelector('main').classList.contains('split');
      const saved = (key) => !!key && key !== 'new' && !key.includes(':') && !chat.temporary(key);
      // Chat/Tabs.svelte, tabAttachment: with the screen split, the page beside a new chat, and the chat beside a new side chat
      const besideHome = () => {
        const tab = split() && T.active(), { kind, edit } = T.stored('workspace');
        const type = tab && !tab.barred && ({ canvas: 'Canvas', artifact: 'Artifact', library: tab.params.note && 'Note', workspace: kind === 'knowledge' && edit && 'Knowledge' })[tab.name];
        return type ? { name: tab.title, type } : null;
      };
      const besideSide = () => (split() && saved(chat.key()) ? { name: chat.title(chat.key()), type: 'Chat' } : null);

      // ── A message box: the main one, and one in each side chat and note ──

      // place: { list, key(), draft(), send(text, opts) }, and more where it differs from the main one:
      // side, note, model: { now(), pick(name) }, beside() and alone() for what is open next to a new chat
      const boxes = [];
      function composer(root, place) {
        const part = (name) => root.querySelector(`[data-box="${name}"]`);
        const edit = root.querySelector('[contenteditable]'), end = part('end'), head = part('head');
        const box = { root, place, edit, load, look, focus, insert, setText, attach, take, land, record, model, toggleStatus, say, near, sendWaiting };
        let files = [], at = '', beside = null, below = '';

        // Its width and direction, as Settings > Preferences has them
        function look() {
          const wide = pref('Chat/Widescreen Mode', true), way = pref('Chat/Chat Direction', 'Auto'), shell = part('card');
          const column = root.querySelector('.bg-transparent').firstElementChild;
          column.classList.toggle('max-w-full', wide);
          column.classList.toggle('max-w-[58rem]', !wide);
          if (way === 'Auto') shell.removeAttribute('dir'); else shell.setAttribute('dir', way);
        }
        function blankText() { return !edit.textContent.trim() && !edit.querySelector('.mention') && edit.children.length < 2; }
        // The browser edits the paragraphs itself. This puts back what a browser
        // leaves behind, and what an empty box shows
        function tidy() {
          const busy = chat.busy(place.list), empty = blankText() && !/[ \u00a0]/.test(edit.textContent);
          if (empty) {
            const follow = !busy && place.list.querySelector('.message-listitem:last-child .followup');
            const hint = follow ? (follow.dataset.tip || follow.textContent).trim() : '';
            const label = !place.side && place.key() === 'new' && !lands() ? 'How can I help you today?' : 'Send a Message';
            let p = edit.firstElementChild;
            if (!p || p.tagName !== 'P' || edit.childNodes.length > 1 || p.textContent) {
              const here = document.activeElement === edit;
              edit.innerHTML = '<p><br class="ProseMirror-trailingBreak"></p>';
              p = edit.firstElementChild;
              if (here) caret(p, 0);
            }
            p.className = 'is-empty is-editor-empty' + (hint ? ' ai-autocompletion' : '');
            p.dataset.placeholder = label;
            if (hint) p.dataset.suggestion = hint; else delete p.dataset.suggestion;
            edit.setAttribute('aria-label', label);
          } else {
            [...edit.childNodes].forEach((node) => {
              if (node.nodeType !== 3) return;
              const p = document.createElement('p'), here = getSelection().anchorNode === node && getSelection().anchorOffset;
              node.replaceWith(p);
              p.append(node);
              if (here !== false) caret(node, here);
            });
            edit.querySelectorAll('.is-empty').forEach((p) => { p.removeAttribute('class'); delete p.dataset.placeholder; delete p.dataset.suggestion; });
          }
          buttons(busy, empty && !files.length);
        }

        // Send, Stop or Voice mode, and no Dictate while a reply streams
        function buttons(busy, empty) {
          const mode = !empty ? 'send' : busy ? 'stop' : place.side ? 'idle' : st.call ? 'call' : 'voice';
          root.querySelector('[aria-label="Voice Input"]').classList.toggle('hidden', busy);
          if (end.dataset.mode === mode) return;
          end.dataset.mode = mode;
          T.fill(end, {
            send: html`<button type="button" ${!place.side && html`id="send-message-button"`} class="bg-base-1000 text-base-0 hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100 transition rounded-full p-[0.3125rem] self-center" aria-label="Send message" data-tip="Send message">${icon('send', 'size-5')}</button>`,
            idle: html`<button type="button" class="text-base-0 bg-base-200 dark:text-base-900 dark:bg-base-700 disabled transition rounded-full p-[0.3125rem] self-center" aria-label="Send message" disabled>${icon('send', 'size-5')}</button>`,
            stop: html`<button type="button" class="bg-base-0 hover:bg-base-100 text-base-800 dark:bg-base-700 dark:text-base-0 dark:hover:bg-base-800 transition rounded-full p-[0.3125rem]" aria-label="Stop" data-tip="Stop">${icon('stop', 'size-5')}</button>`,
            voice: html`<button type="button" class="bg-base-1000 text-base-0 hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100 transition rounded-full p-[0.3125rem] self-center" aria-label="Voice mode" data-tip="Voice mode">${icon('voice', 'size-5')}</button>`,
            call: html`<button type="button" class="call-active bg-base-1000 text-base-0 hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100 transition rounded-full p-[0.3125rem] self-center" aria-label="Return to call" data-tip="Call in progress">${icon('voice', 'size-5')}</button>`,
          }[mode]);
        }

        // The model picked with @, the files, and what is open beside a new chat, above the text
        const offered = () => { const it = isNew() && place.beside && place.beside(); return it && !files.some((file) => file.type === it.type && file.name === it.name) ? it : null; };
        function drawHead() {
          beside = offered();
          T.fill(head, [
            at && html`<div class="px-2.5 pt-2.5 text-start w-full flex flex-col z-10"><div class="flex items-center justify-between w-full"><div class="ps-[0.0625rem] flex items-center gap-2 text-sm dark:text-base-500"><img alt="model profile" class="size-3.5 max-w-[1.75rem] object-cover rounded" src="${chat.logo}"><div class="translate-y-[0.5px]"><span>${at}</span></div></div><button type="button" data-remove="model" class="flex items-center dark:text-base-500" aria-label="Remove Selected Model">${icon('xmark', 'size-4')}</button></div></div>`,
            (files.length > 0 || beside) && html`<div class="mx-2 mt-2 pb-1 flex items-center flex-wrap gap-1.5">${files.map(chip)}${beside && chip(beside, 'beside')}</div>`,
          ]);
          const around = edit.closest('.max-h-96');
          around.classList.toggle('pt-2', !files.length && !at && !beside);
          around.classList.toggle('pt-1', !!at);
          const more = box.place.model || box.place.side ? 0 : comparing().length;
          part('model').textContent = modelNow(box).name + (more ? ` +${more}` : '');
          root.querySelector('[aria-haspopup="listbox"]').setAttribute('aria-label', 'Selected model: ' + modelNow(box).name);
        }
        function near() { const it = offered(); if (JSON.stringify(it) !== JSON.stringify(beside)) drawHead(); }

        // ── Below the box: the folder a new chat goes into (ChatFolderMenu.svelte), later how full the context is ──

        function isNew() { return !place.note && (place.side ? !place.key() : place.key() === 'new'); }
        // Only what changed is drawn, since a menu may hang on it
        function drawFoot() {
          const into = inFolder().find((it) => it.id === st.into[place.draft()]), { total } = statusOf(place);
          const picker = isNew() && T.has('Folders') && (place.side || !document.body.classList.contains('temp-chat'));
          const tokens = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(total) + ' tokens';
          const now = picker ? html`<button type="button" data-into aria-haspopup="dialog" aria-expanded="false" aria-label="${into ? 'Folder: ' + into.name : 'Choose a folder'}" class="flex h-7 min-w-0 max-w-[45%] items-center gap-1.5 rounded-lg px-1.5 text-[0.8125rem] text-base-600 transition-colors hover:bg-base-50/40 disabled:opacity-50 dark:text-base-300 dark:hover:bg-base-800/40">${icon('chosen-folder', 'size-3.5 shrink-0')}<span class="truncate">${into ? into.name : 'Folder'}</span>${icon('down', 'size-2.5 shrink-0')}</button>`
            : total > 0 ? html`<div class="flex min-w-0 max-w-[50%]" data-tip="Context ${tokens}"><button type="button" data-context aria-haspopup="dialog" aria-expanded="false" aria-label="Context ${tokens}" class="focus-ring flex h-7 items-center justify-center rounded-lg transition-colors hover:bg-base-50/40 dark:hover:bg-base-800/40 min-w-0 gap-1.5 px-1.5 text-[0.8125rem] text-base-500 dark:text-base-400">${icon('ring', 'size-4 shrink-0 -rotate-90')}<span class="truncate">${tokens}</span></button></div>` : html``;
          if (now.text === below) return;
          below = now.text;
          T.fill(part('foot'), now);
        }
        T.on(root, 'click', '[data-into]', (button) => folderMenu(place.draft(), button));
        T.on(root, 'click', '[data-machines]', machineMenu);
        T.on(root, 'click', '[data-context]', (button) => T.popup(button, (menu) => {
          const { parts, total } = statusOf(place);
          T.fill(menu, html`<div class="space-y-0.5 text-xs">${contextOf(parts, total, html`<div class="mt-1.5">${parts.map(([color, n]) => html`<div class="flex min-h-5 items-center gap-2"><span class="size-2 shrink-0 rounded-[2px] ${color}"></span><span class="min-w-0 flex-1 truncate">${PARTS[color]}</span><span class="font-mono text-[0.625rem] text-base-500 dark:text-base-400">${n}</span></div>`)}</div>`)}</div>`);
        }, { align: 'start', side: 'top', label: 'Context', cls: 'w-72 max-w-[calc(100vw-1rem)] px-3 py-2' }));
        // A message that comes or goes counts
        if (!place.note) new MutationObserver(drawFoot).observe(place.list, { childList: true });

        // Show Input Selections: what the + menu has on, beside it
        function drawPicks() {
          const on = pref('Input/Show Input Selections', true);
          const number = (kind, ico) => { const n = made(kind).filter((it) => st.on[it.name]).length; return n > 0 && html`<button type="button" data-picks="${kind}" class="translate-y-[0.5px] px-1 flex gap-1 items-center text-base-600 dark:text-base-300 hover:text-base-700 dark:hover:text-base-200 rounded-lg self-center transition" aria-label="${n} Available ${kind === 'tools' ? 'Tools' : 'Skills'}" data-tip="${n} Available ${kind === 'tools' ? 'Tools' : 'Skills'}">${icon(ico, 'size-4')}<span data-input-label class="text-sm">${n}</span></button>`; };
          const pill = (key, ico, label, size = 'size-4') => st.on[key] && html`<button type="button" data-unpick="${key}" aria-pressed="true" aria-label="${key === 'code' ? 'Disable ' : ''}${label}" data-tip="${label}" class="group p-[0.375rem] flex gap-1.5 items-center text-sm rounded-full transition-colors duration-300 focus:outline-hidden max-w-full overflow-hidden text-sky-500 dark:text-sky-300 bg-sky-50 hover:bg-sky-100 dark:bg-sky-400/10 dark:hover:bg-sky-600/10 border border-sky-200/40 dark:border-sky-500/20">${icon(ico, size)}</button>`;
          const machine = machineNow();
          T.fill(part('picks'), html`${on && html`<div class="box-picks ms-1 flex gap-1.5 shrink-0">${number('tools', 'wrench')}${number('skills', 'cube')}${pill('web', 'globe', 'Web Search')}${pill('image', 'image', 'Image')}${pill('code', 'terminal', 'Code Interpreter', 'size-3.5')}</div>`}${machineNames().length > 0 && html`<div data-machine-controls class="flex items-center gap-1.5 shrink-0"><button type="button" data-machines aria-haspopup="menu" aria-label="${machine || 'Machine'}" data-tip="${machine || 'Machine'}" class="flex items-center gap-1.5 translate-y-[1px] text-[0.8125rem] transition rounded-lg text-base-600 hover:text-base-700 dark:text-base-300 dark:hover:text-base-200 cursor-pointer p-1 ${machine ? '' : 'opacity-50'}">${icon('cloud', 'overflow-visible size-3.5')}${machine && html`<span data-input-label class="truncate text-[0.8125rem] max-w-[9.375rem]">${machine}</span>`}</button></div>`}`);
        }
        function keep() {
          if (blankText() && !files.length && !at) delete st.drafts[place.draft()];
          else st.drafts[place.draft()] = { text: edit.innerHTML, files, at };
          T.save();
        }
        function load() {
          const draft = st.drafts[place.draft()] || {};
          edit.innerHTML = draft.text || '';
          files = draft.files || [];
          at = draft.at || '';
          drawHead();
          tidy();
          drawStatus();
          drawFoot();
          drawQueue();
        }
        function focus() { edit.focus(); toEnd(edit); }
        function changed() { tidy(); keep(); suggest(box); }
        // What was dragged here from the sidebar, once each
        function land({ type, id }) {
          const f = type === 'folder' && T.stored('places:folders').list.find((one) => one.id === id), it = type === 'note' && T.library.find(id);
          if (type === 'model') model(id);
          const file = type === 'chat' ? { type: 'Chat', name: chat.title(id) } : f ? { type: 'Folder', name: f.name } : it ? { type: it.nodes ? 'Canvas' : it.html ? 'Artifact' : 'Note', name: it.title || 'Untitled' } : null;
          if (file && !files.some((one) => one.type === file.type && one.name === file.name)) attach([file]);
          focus();
        }
        function attach(more) { files = files.concat(more); drawHead(); tidy(); keep(); }
        function model(name) { at = name; drawHead(); keep(); }

        function setText(text) {
          T.fill(edit, text.split('\n').map((part) => html`<p>${part || html`<br>`}</p>`));
          tidy();
          keep();
          if (!phone()) focus();
        }
        // Text at the caret, as if typed, so that Undo knows it
        function insert(text) {
          if (document.activeElement !== edit) focus();
          text.split(/\r?\n/).forEach((part, i) => {
            if (i) document.execCommand('insertParagraph');
            if (part) document.execCommand('insertText', false, part);
          });
          changed();
        }

        function send() {
          const text = textOf(edit).trim();
          if (!text && !files.length) return;
          // Enable Message Queue: it waits for the reply that is being written, instead of cutting it off
          if (chat.busy(place.list) && pref('Chat/Enable Message Queue', true)) {
            (st.queue[place.draft()] ||= []).push({ text, files, at, id: Date.now().toString(36) });
            clear();
            drawQueue();
            return;
          }
          const all = beside ? [...files, beside] : files, picked = at;
          clear();
          say(text, all, picked);
          if (phone()) edit.blur(); else edit.focus();
        }
        function clear() {
          edit.innerHTML = '';
          files = [];
          at = '';
          drawHead();
          tidy();
          keep();
          suggest(null);
        }

        // ── What waits for its turn (MessageInput/QueuedMessageItem.svelte) ──

        const waiting = () => st.queue[place.draft()] || [];
        function drawQueue() {
          const all = waiting(), at1 = part('queue'), button = (what, label, ico, off) => html`<button type="button" data-queue="${what}" class="p-1 text-base-400 hover:text-base-700 dark:text-base-500 dark:hover:text-base-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed" aria-label="${label}" data-tip="${label}"${T.raw(off ? ' disabled' : '')}>${ico}</button>`;
          at1.classList.toggle('hidden', !all.length);
          T.fill(at1, html`${all.map((it) => html`<div class="flex items-center gap-2 px-2 py-1.5" data-waits="${it.id}"><div class="shrink-0 text-base-500">${icon('forward', 'size-3.5')}</div><div class="flex-1 min-w-0 flex items-center gap-2">${it.files.length > 0 && html`<div class="flex items-center gap-1 shrink-0">${it.files.map((file) => html`<div class="flex h-6 max-w-[9rem] items-center gap-1 rounded-lg border border-base-100/60 bg-base-0/60 px-1.5 text-[0.6875rem] leading-none text-base-500 dark:border-base-0/[0.06] dark:bg-base-0/[0.025] dark:text-base-400"><span class="max-w-[5rem] truncate">${file.name}</span></div>`)}</div>`}${it.text && html`<p class="text-sm text-base-600 dark:text-base-300 truncate">${it.text}</p>`}</div><div class="flex items-center gap-1 shrink-0">${button('now', 'Send now', icon('up', 'size-3.5'))}${button('edit', 'Edit', T.icon('mc-pencil', 'size-3.5'))}${button('drop', 'Delete', T.icon('mc-trash', 'size-3.5'))}</div></div>`)}`);
          T.save();
        }
        function sendWaiting(only) {
          const all = waiting(), some = only ? all.filter((it) => it.id === only) : all;
          if (!some.length) return;
          st.queue[place.draft()] = all.filter((it) => !some.includes(it));
          drawQueue();
          say(some.map((it) => it.text).filter(Boolean).join('\n\n'), some.flatMap((it) => it.files), some.at(-1).at);
        }
        T.on(root, 'click', '[data-queue]', (hit) => {
          const { waits: id } = hit.closest('[data-waits]').dataset, it = waiting().find((one) => one.id === id);
          if (hit.dataset.queue === 'now') { chat.stop(place.list); sendWaiting(id); return; }
          if (hit.dataset.queue === 'edit' && (!blankText() || files.length)) { T.toast('Send or clear what is in the box first', 'error'); return; }
          st.queue[place.draft()] = waiting().filter((one) => one !== it);
          drawQueue();
          if (hit.dataset.queue === 'edit') { attach(it.files); at = it.at; drawHead(); setText(it.text); }
        });
        // What is sent without being typed comes this way too: a suggestion, and what is said in a call
        function say(text, all = [], picked = '') {
          const folder = isNew() ? st.into[place.draft()] : '';
          delete st.into[place.draft()];
          place.send(text, { model: picked, files: all.length ? sentFiles(all) : '', title: all.length ? all[0].name : '', folder });
        }

        let shift = false;
        edit.addEventListener('input', changed);
        ['keydown', 'keyup'].forEach((type) => edit.addEventListener(type, (e) => { shift = e.shiftKey; }));
        edit.addEventListener('keydown', (e) => {
          if (e.isComposing) return;
          if (popup && popup.box === box && popup.key(e)) return;
          const busy = chat.busy(place.list), empty = blankText();
          const sends = pref('Input/Enter Key Behavior', 'Enter to Send') === 'Enter to Send' ? !phone() : e.ctrlKey || e.metaKey;
          if (e.altKey && (e.ctrlKey || e.metaKey)) return; // shortcuts, such as Allow Tool Call
          if (e.key === 'Enter' && !e.shiftKey && sends) { e.preventDefault(); send(); }
          else if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertParagraph'); changed(); }
          else if (e.key === 'Escape' && (busy || at)) { e.preventDefault(); e.stopPropagation(); if (busy) chat.stop(place.list); else model(''); }
          else if (e.key === 'Tab' && !e.shiftKey && empty && edit.querySelector('[data-suggestion]')) { e.preventDefault(); insert(edit.firstElementChild.dataset.suggestion); }
          else if (e.key === 'ArrowUp' && empty && !busy) {
            const own = [...place.list.querySelectorAll('.message-listitem')].filter((row) => row.querySelector('.chat-user')).pop();
            const pencil = own && own.querySelector('[data-tip="Edit"], [aria-label="Edit"]');
            if (pencil) { e.preventDefault(); pencil.click(); }
          }
        });
        edit.addEventListener('paste', (e) => {
          e.preventDefault();
          const { files: pasted } = e.clipboardData, text = e.clipboardData.getData('text/plain');
          if (pasted.length) take(pasted);
          // PASTED_TEXT_CHARACTER_LIMIT. With Shift it goes in as text
          else if (text.length > 1000 && !shift && pref('Input/Paste Large Text as File', false)) attach([{ name: `Pasted_Text_${Date.now()}.txt`, size: new Blob([text]).size, type: 'File' }]);
          else insert(text);
        });
        edit.addEventListener('blur', () => { if (popup && popup.box === box) suggest(null); });
        // A click beside the text goes into it, as in the original
        root.addEventListener('mousedown', (e) => {
          if (e.target.closest('button, input, [contenteditable], [data-row]') || !e.target.closest('[data-box="card"]')) return;
          e.preventDefault();
          focus();
        });
        async function take(list) { attach(await Promise.all([...list].map(fromDisk))); }
        part('picker').addEventListener('change', (e) => { take(e.target.files).then(focus); e.target.value = ''; });
        // Text from elsewhere on the page. Files and what comes from the sidebar are below, under "Dropping"
        const isText = (e) => !T.drag.now && !e.dataTransfer.types.includes('Files') && e.dataTransfer.types.includes('text/plain');
        root.addEventListener('dragover', (e) => { if (isText(e)) e.preventDefault(); });
        root.addEventListener('drop', (e) => { if (isText(e)) { e.preventDefault(); focus(); insert(e.dataTransfer.getData('text/plain')); } });
        T.on(root, 'click', '[data-remove]', (hit) => {
          if (hit.dataset.remove === 'model') at = '';
          else if (hit.dataset.remove === 'beside') place.alone();
          else files.splice(Number(hit.dataset.remove), 1);
          drawHead();
          tidy();
          keep();
          focus();
        });
        T.on(root, 'click', '[data-unpick]', (hit) => { st.on[hit.dataset.unpick] = false; boxes.forEach((other) => other.update()); T.save(); });
        T.on(root, 'click', '[data-picks]', (hit) => available(hit.dataset.picks));
        T.on(root, 'click', '[aria-label="Send message"]', send);
        T.on(root, 'click', '[aria-label="Stop"]', () => chat.stop(place.list));
        T.on(root, 'click', '[aria-label="Voice mode"]', () => T.call.start());
        T.on(root, 'click', '[aria-label="Return to call"]', () => T.call.focus());
        T.on(root, 'click', '[aria-label="Voice Input"]', () => record('dictate'));
        T.on(root, 'click', '[aria-label="More"]', (button) => moreMenu(box, button, part('picker')));
        T.on(root, 'click', '[aria-haspopup="listbox"]', (button) => modelMenu(box, button));

        // ── /status, over the box ──

        function toggleStatus() { st.status = st.status === place.draft() ? null : place.draft(); drawStatus(); T.save(); }
        function drawStatus() {
          const on = st.status === place.draft(), panel = part('status');
          panel.classList.toggle('hidden', !on);
          if (!on) return;
          const { id, parts, total } = statusOf(place);
          T.fill(panel, html`<div class="mx-1 rounded-2xl bg-base-0 text-xs dark:bg-base-900"><div class="flex items-center justify-between px-3 py-1.5"><div class="flex items-center gap-1.5 text-xs text-base-700 dark:text-base-300"><span>Status</span></div><button type="button" data-close class="text-xs text-base-400 transition-colors hover:text-base-600 dark:hover:text-base-300">Close</button></div>
            <div class="px-3 pb-2"><div class="space-y-0.5 text-xs">${contextOf(parts, total)}
            <div class="flex min-h-5 items-center gap-3 text-base-600 dark:text-base-400"><span class="flex-1 whitespace-nowrap">Chat ID</span><button type="button" data-copy class="min-w-0 max-w-[18rem] truncate font-mono text-[0.625rem] text-base-500 underline-offset-2 transition-colors duration-75 hover:text-base-700 hover:underline dark:hover:text-base-200">${id}</button></div></div></div></div>`);
        }
        T.on(part('status'), 'click', '[data-close]', toggleStatus);
        T.on(part('status'), 'click', '[data-copy]', () => T.toast('Copying to clipboard was successful!'));

        // ── Dictate, and Record from the menus (VoiceRecording.svelte) ──

        // The levels are made up: no microphone is asked for
        function record(kind, since) {
          st.recording = { kind, since: since || Date.now(), draft: place.draft() };
          T.save();
          const bar = part('recording'), form = part('form'), { recording } = st;
          let levels = Array(180).fill(0), timer = 0;
          T.fill(bar, html`<div data-voice-recording class="flex items-center gap-3 overflow-hidden rounded-3xl border border-base-200/60 bg-base-0/80 px-2 py-2 shadow-[0_6px_24px_-4px_rgba(0,0,0,0.1)] backdrop-blur-md dark:border-base-800/40 dark:bg-[color-mix(in_oklab,var(--color-base-850)_55%,var(--color-base-900))]/90 w-full max-w-full">
            <button type="button" data-end="cancel" class="flex size-[1.875rem] shrink-0 items-center justify-center rounded-full text-base-700 transition hover:bg-base-100/40 dark:text-base-0 dark:hover:bg-base-800/40" aria-label="Cancel">${icon('xmark', 'size-4')}</button>
            <div class="flex shrink-0 items-center gap-1.5"><span aria-hidden="true" class="size-1.5 rounded-full animate-pulse bg-red-500"></span><span data-time class="text-[0.8125rem] tabular-nums text-base-600 dark:text-base-300">0:00</span></div>
            <div class="flex h-6 min-w-0 flex-1 items-center overflow-hidden" dir="rtl"><div class="flex h-6 w-full max-w-full flex-wrap items-center gap-[3px] overflow-hidden transition-opacity">${levels.map(() => html`<div class="flex h-full items-center"><div class="box-bar inline-block h-full w-0.5 shrink-0 rounded-full bg-base-800 dark:bg-base-200" style="height: 14%"></div></div>`)}</div></div>
            <button type="button" data-end="done" id="confirm-recording-button" class="shrink-0 rounded-full bg-base-1000 p-[0.3125rem] text-base-0 transition hover:bg-base-900 dark:bg-base-0 dark:text-base-1000 dark:hover:bg-base-100" aria-label="Confirm recording">${icon('tick', 'size-5')}</button>
          </div>`);
          const bars = bar.querySelectorAll('.box-bar'), time = bar.querySelector('[data-time]');
          form.classList.add('hidden');
          bar.classList.remove('hidden');
          function tick() {
            if (!bar.isConnected) return finish();
            const now = Date.now(), seconds = Math.floor((now - recording.since) / 1000);
            // Words with pauses between them
            const loud = Math.sin(now / 420) + Math.sin(now / 1130) > -0.4 ? 0.25 + Math.random() * 0.75 : Math.random() * 0.12;
            levels = [loud, ...levels.slice(0, -1)];
            bars.forEach((el, i) => { el.style.height = `${Math.max(14, levels[i] * 100)}%`; });
            time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
          }
          function finish() {
            clearInterval(timer);
            clearTimeout(timer);
            document.removeEventListener('keydown', escape, true);
            st.recording = null;
            bar.classList.add('hidden');
            form.classList.remove('hidden');
            T.save();
          }
          function escape(e) {
            if (e.key !== 'Escape') return;
            e.preventDefault();
            e.stopPropagation();
            finish();
            focus();
          }
          function done() {
            clearInterval(timer);
            T.fill(bar.firstElementChild, html`<div class="flex h-[1.875rem] w-full items-center justify-center gap-2 text-[0.8125rem] text-base-500 dark:text-base-400" role="status"><span class="size-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"></span>Processing...</div>`);
            timer = setTimeout(() => {
              finish();
              if (kind === 'dictate') { focus(); insert((blankText() ? '' : ' ') + SENTENCES[st.said++ % SENTENCES.length]); if (T.setting('p:Audio', 'Instant Auto-Send After Voice Transcription')) send(); return; }
              const stamp = new Date(recording.since - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 19).replace('T', ' ').replace(/:/g, '-');
              attach([{ name: `Recording-${stamp}.wav`, size: Math.max(1, Math.round((Date.now() - recording.since) / 1000)) * 32000, type: 'File' }]);
              focus();
            }, 900);
          }
          bar.querySelector('[data-end="cancel"]').addEventListener('click', () => { finish(); focus(); });
          bar.querySelector('[data-end="done"]').addEventListener('click', done);
          document.addEventListener('keydown', escape, true);
          tick();
          timer = setInterval(tick, 100);
        }

        box.update = () => { tidy(); drawHead(); drawStatus(); drawPicks(); drawFoot(); };
        boxes.splice(0, boxes.length, ...boxes.filter((other) => other.root.isConnected), box);
        look();
        load();
        drawPicks();
        if (st.recording && st.recording.draft === place.draft()) record(st.recording.kind, st.recording.since);
        return box;
      }

      // ── The list that / @ # $ and : open over the text (CommandSuggestionList.svelte) ──

      let popup = null, dismissed = '';
      const folders = () => [...new Set([...document.querySelectorAll('.side-folder[data-folder]')].map((el) => el.dataset.folder))];
      const chats = () => [...new Set([...document.querySelectorAll('.side-scroll .side-item[data-chat]:not([data-chat="new"]) .label')].map((el) => el.textContent))];
      const attached = (type, ico) => (name) => ({ label: name, icon: ico, run: (box) => box.attach([{ name, type }]) });

      function commands(box) {
        const started = box.place.key() && box.place.key() !== 'new', { side } = box.place;
        return [
          !started && !side && { key: 'temporary', label: 'Temporary', hint: document.body.classList.contains('temp-chat') ? 'On' : 'Off', icon: 'dotted', run: () => window.__tdpTemp(!document.body.classList.contains('temp-chat')) },
          started && !side && { key: 'side', label: 'Side chat', hint: '/side', icon: 'side', run: () => { T.open('side-chat'); T.split(true); } },
          started && !side && { key: 'fork', label: 'Fork', hint: 'Current branch', icon: 'fork-chat', run: () => { chat.fork(); T.toast('Chat forked.'); } },
          started && { key: 'status', label: 'Status', hint: 'Check what is running in this chat.', icon: 'gauge', run: box.toggleStatus },
          !side && T.comments.saved() && { key: 'comments', label: 'Comments', hint: '/comments', icon: 'annotation', run: () => T.comments.beside() },
          { key: 'record', label: 'Record', hint: '/record', icon: 'mic', run: () => box.record('record') },
          { key: 'model', label: 'Model', hint: '/model', icon: 'sparkles', run: () => modelMenu(box, box.root.querySelector('[aria-haspopup="listbox"]')) },
          { key: 'settings', label: 'Settings', hint: '/settings', icon: 'gear', run: () => T.settings() },
        ].filter(Boolean);
      }
      const skill = (it) => ({ label: it.name, hint: it.id, icon: 'cube', run: (box) => mention(box, it) });
      const inFolders = (q) => ['Folders', (T.has('Folders') ? folders() : []).filter((name) => has(name, q)).map(attached('Folder', 'folder'))];
      const inKnowledge = (q) => ['Knowledge', made('knowledge').map((it) => it.name).filter((name) => has(name, q)).map(attached('Knowledge', 'database'))];
      const inFiles = (q) => ['Files', q ? FILES.filter(([name]) => has(name, q)).map(([name, size]) => ({ label: name, icon: 'page', run: (box) => box.attach([{ name, size, type: 'File' }]) })) : []];
      const inSkills = (q) => ['Skills', made('skills').filter((it) => has(it.name + ' ' + it.about, q)).map(skill)];
      const GROUPS = {
        '/': (q, box) => [
          ['Commands', commands(box).filter((it) => it.key.startsWith(q.toLowerCase()))],
          ['Prompts', made('prompts').filter((it) => has(it.command + ' ' + it.name, q)).map((it) => ({ label: it.command, hint: it.name, run: (to) => prompt(to, it.text) }))],
          inSkills(q),
        ],
        '@': (q) => [inFolders(q), inKnowledge(q), inFiles(q), ['Models', models().filter((it) => has(it.name, q)).map((it) => ({ label: it.name, picture: true, run: (box) => box.model(it.name) }))]],
        '#': (q) => [inFolders(q), inKnowledge(q), inFiles(q)],
        $: (q) => [inSkills(q)],
        ':': (q) => [['Emojis', /^[\w+-]{2,}$/.test(q) ? EMOJI.filter(([name]) => name.includes(q.toLowerCase())).map(([name, emoji]) => ({ label: `:${name}:`, emoji, run: (box) => box.insert(emoji) })) : []]],
      };

      // A prompt goes in as it is, or asks for its variables first (InputVariablesModal.svelte)
      function prompt(box, text) {
        const names = [...new Set((text.replace(/{{CLIPBOARD}}/g, '').match(/{{\s*[\w ]+/g) || []).map((part) => part.slice(2).trim()))];
        const put = (values) => { box.focus(); box.insert(text.replace(/{{\s*([\w ]+)[^}]*}}/g, (all, name) => values[name.trim()] || '')); };
        if (!names.length) { put({}); return; }
        const dialog = T.modal(html`<div class="m-auto max-w-full w-[42rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex justify-between dark:text-base-300 px-4 pt-3 pb-1"><h2 class="text-sm font-medium self-center">Input Variables</h2><button type="button" data-close aria-label="Close" class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0">${icon('xmark', 'size-4')}</button></div>
          <div class="flex flex-col w-full px-4 pb-4 dark:text-base-200"><div class="px-1"><div class="flex flex-col gap-1">${names.map((name, i) => html`<div class="py-0.5 w-full"><label for="input-variable-${i}" class="block mb-1.5 text-xs font-normal">${name}</label><textarea id="input-variable-${i}" name="${name}" autocomplete="off" class="w-full rounded-lg py-2 px-4 text-sm bg-transparent dark:text-base-300 dark:bg-base-850 outline-hidden border border-base-100/30 dark:border-base-850/30"></textarea></div>`)}</div></div>
          <div class="flex justify-end pt-3 text-sm font-normal"><button type="button" data-close class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal transition disabled:opacity-60 bg-base-0 hover:bg-base-100 text-base-1000 dark:bg-base-1000 dark:text-base-0 dark:hover:bg-base-900">Cancel</button><button type="button" data-save class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0">Save</button></div></div></div>`);
        T.on(dialog, 'click', '[data-close]', () => T.closeModal());
        T.on(dialog, 'click', '[data-save]', () => {
          const values = Object.fromEntries([...dialog.querySelectorAll('textarea')].map((field) => [field.name, field.value]));
          T.closeModal();
          put(values);
        });
      }

      // A skill stands in the text as a chip of its own
      function mention(box, it) {
        const at = getSelection().getRangeAt(0), space = document.createTextNode('\u00a0');
        const chip = T.el(html`<span data-type="mention" class="mention" data-id="${it.id}|${it.name}" data-label="${it.name}" data-mention-suggestion-char="$" contenteditable="false">$${it.name}</span>`);
        at.insertNode(space);
        at.insertNode(chip);
        caret(space, 1);
        box.edit.dispatchEvent(new Event('input'));
      }

      // The command before the caret, if there is one
      function typed(edit) {
        const { anchorNode: node, anchorOffset: to, isCollapsed } = getSelection();
        if (!isCollapsed || !node || node.nodeType !== 3 || !edit.contains(node)) return null;
        const found = /(?:^|\s)([/@#$:])(\S*)$/.exec(node.data.slice(0, to));
        if (!found) return null;
        const range = document.createRange();
        range.setStart(node, to - found[2].length - 1);
        range.setEnd(node, to);
        return { sign: found[1], q: found[2], range };
      }

      function suggest(box) {
        const command = box && typed(box.edit), id = command && command.sign + command.q;
        if (!command || id !== dismissed) dismissed = '';
        const groups = command && !dismissed ? GROUPS[command.sign](command.q, box).filter(([, rows]) => rows.length) : [];
        if (window.CSS && CSS.highlights) { if (groups.length) CSS.highlights.set('box-command', new Highlight(command.range)); else CSS.highlights.delete('box-command'); }
        if (!groups.length) { if (popup) { popup.el.remove(); popup = null; } return; }
        const rows = groups.flatMap(([, list]) => list), el = popup ? popup.el : document.createElement('div');
        let at = 0;
        const draw = () => T.fill(el, html`<div class="app-dropdown-menu rounded-xl! p-0.5! border border-base-100 dark:border-base-800 z-50 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg w-72 max-w-[calc(100vw-1rem)] overflow-x-hidden text-xs"><div class="max-h-60 overflow-y-auto overflow-x-hidden scrollbar-thin" role="listbox" aria-label="Commands">${groups.map(([title, list]) => html`<div class="app-muted mb-0.5 px-2 pt-1 pb-0.5 text-[0.625rem] leading-none">${title}</div>${list.map((it) => {
          const i = rows.indexOf(it);
          return html`<button type="button" role="option" tabindex="-1" data-row="${i}" aria-selected="${String(i === at)}" data-selected="${String(i === at)}" class="slash-command-row flex items-center gap-2 w-full h-6 px-2 rounded-xl text-[0.8125rem] text-start transition-colors duration-75 hover:bg-base-50/40 dark:hover:bg-base-800/40 ${i === at && 'app-interactive-active selected-command-option-button'}">${it.icon && html`<span class="app-icon-muted flex items-center justify-center w-4 shrink-0">${icon(it.icon, 'size-3.5')}</span>`}${it.emoji && html`<span class="flex w-4 shrink-0 items-center justify-center">${it.emoji}</span>`}${it.picture && html`<img src="${chat.logo}" alt="" class="rounded-full size-4 shrink-0 object-cover">`}<span class="flex-1 min-w-0 flex items-center gap-2 overflow-hidden"><span class="min-w-0 flex-1 truncate">${it.label}</span>${it.hint && html`<span class="app-muted max-w-24 shrink-0 truncate text-[0.625rem]">${it.hint}</span>`}</span></button>`;
        })}`)}</div></div>`);
        function pick(i) {
          const { range } = popup;
          suggest(null);
          box.edit.focus();
          getSelection().removeAllRanges();
          getSelection().addRange(range);
          document.execCommand('delete');
          rows[i].run(box);
        }
        if (!popup) {
          el.id = 'suggestions-container';
          el.className = 'owui';
          document.body.append(el);
          // The caret stays in the text
          el.addEventListener('mousedown', (e) => e.preventDefault());
          T.on(el, 'click', '[data-row]', (hit) => popup.pick(Number(hit.dataset.row)));
        }
        draw();
        const line = command.range.getBoundingClientRect(), height = el.offsetHeight;
        el.style.left = `${Math.max(8, Math.min(line.left - 10, window.innerWidth - el.offsetWidth - 8))}px`;
        el.style.top = `${line.top - height >= 8 ? line.top - height : line.bottom + 2}px`;
        popup = {
          el, box, pick, range: command.range,
          key(e) {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (step) {
              at = (at + step + rows.length) % rows.length;
              const top = el.querySelector('.max-h-60').scrollTop;
              draw();
              el.querySelector('.max-h-60').scrollTop = top;
              el.querySelector('[aria-selected="true"]').scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter' || e.key === 'Tab') pick(at);
            else if (e.key === 'Escape') { suggest(null); dismissed = id; } else return false;
            e.preventDefault();
            e.stopPropagation();
            return true;
          },
        };
      }

      // ── The + menu (MessageInput/InputMenu.svelte and IntegrationsMenu.svelte) ──

      const ROW = 'flex w-full gap-2 items-center h-[1.6875rem] px-2 text-[0.8125rem] font-normal select-none cursor-pointer hover:bg-base-50/40 dark:hover:bg-base-800/40 rounded-xl text-start';
      const next = html`<div class="text-base-500">${T.icon('right', 'w-4 h-4')}</div>`;
      const count = (n) => html` <span class="ms-0.5 text-base-500">${n}</span>`;
      const chosen = (kind) => made(kind).filter((it) => st.on[it.name]).length;
      const row = (go, ico, label, more, size = 'size-4') => html`<button type="button" role="menuitem" data-go="${go}" class="${ROW}">${icon(ico, more ? size : size + ' shrink-0')}<div class="flex items-center w-full justify-between"><div class="line-clamp-1">${label}</div>${more}</div></button>`;
      const groupRow = (kind, ico, label, size) => row(kind, ico, html`${label}${count(made(kind).length)}`, html`<div class="flex shrink-0 items-center gap-2 text-base-500">${chosen(kind) > 0 && html`<span class="text-xs">${chosen(kind)} selected</span>`}${T.icon('right', 'w-4 h-4')}</div>`, size);
      const back = (go, label, wide = 'shrink-0') => html`<button type="button" role="menuitem" data-go="${go}" class="${ROW} ${wide}">${T.icon('left', 'w-4 h-4')}<div>${label}</div></button>`;
      const tip = (text) => text && html` data-tip="${text}" data-tip-placement="top-start"`;
      // What a tool or skill does stands over its name, what the others do over the whole row
      const switchRow = (key, ico, label, about, size = 'size-3.5') => html`<div role="menuitemcheckbox" tabindex="0" data-switch="${key}" aria-checked="${String(!!st.on[key])}" class="${ROW}"${key !== label && tip(about)}>${icon(ico, size + ' shrink-0')}<div class="flex flex-1 min-w-0"><div class="truncate"${key === label && tip(about)}>${label}</div></div><div class="shrink-0 flex" inert>${T.toggle(st.on[key], label)}</div></div>`;
      const PICK = 'h-[1.6875rem] px-2 rounded-xl w-full text-start flex justify-between items-center text-[0.8125rem] font-normal hover:bg-base-50/40 dark:hover:bg-base-800/40';
      const FIRST = 'bg-base-50/40 dark:bg-base-800/40 dark:text-base-100 selected-command-option-button';
      const pickRow = (i, ico, label, first) => html`<button type="button" role="menuitem" data-pick="${i}" class="${PICK} ${first && FIRST}"><div class="text-base-1000 dark:text-base-100 flex items-center gap-1.5 min-w-0">${ico && icon(ico, 'size-3.5 shrink-0')}<div class="line-clamp-1 flex-1">${label}</div></div></button>`;
      // A knowledge base unfolds into its files, each of which can go along alone
      const baseRow = (file, i, open) => html`<div class="${PICK} ${!i && FIRST}"><button type="button" role="menuitem" data-pick="${i}" class="w-full flex-1 min-w-0"><div class="w-full text-start text-base-1000 dark:text-base-100 flex items-center gap-1">${icon('database', 'size-3.5 shrink-0')}<div class="line-clamp-1 flex-1 text-[0.8125rem]">${file.name}</div></div></button><button type="button" data-files="${file.name}" aria-expanded="${String(open)}" aria-label="Show Files" data-tip="Show Files" class="ms-2 opacity-50 hover:opacity-100 transition">${T.icon(open ? 'down' : 'right', 'size-3')}</button></div>
        ${open && html`<div class="ps-3 mb-1 flex flex-col gap-0.5">${file.files.length ? file.files.map((one, j) => html`<button type="button" data-file="${i}.${j}" class="${PICK}"><div class="flex items-center gap-1.5 min-w-0">${icon('page', 'size-3.5 shrink-0')}<div class="line-clamp-1 flex-1">${one.name}</div></div></button>`) : html`<div class="text-xs text-base-500 dark:text-base-400 italic py-0.5 px-2">No files in this knowledge base.</div>`}</div>`}`;
      const LISTS = {
        library: ['Library', library, 'No results found'],
        files: ['Files', () => FILES.map(([name, size]) => ({ name, size, type: 'File' })), 'No files found'],
        knowledge: ['Knowledge', () => made('knowledge').map(({ name, files }) => ({ name, files: files || [], type: 'Knowledge' })), 'No knowledge bases found.'],
        chats: ['Chats', () => chats().map((name) => ({ name, type: 'Chat' })), 'No chats found'],
      };
      function moreMenu(box, button, picker) {
        const byKey = button.matches(':focus-visible');
        let up;
        T.popup(button, (menu) => {
          let shown = [], open = '';
          const field = (label) => html`<div class="box-find my-0.5 flex ms-2 me-0.5 h-[1.6875rem] shrink-0 items-center gap-2">${T.icon('search', 'size-3.5 shrink-0')}<input class="w-full bg-transparent text-[0.8125rem] font-normal outline-hidden placeholder:text-base-400 dark:placeholder:text-base-500" autocomplete="off" placeholder="${label}" aria-label="${label}"></div><div role="menu" aria-label="${label.replace('Search ', '')}" class="mt-0.5 min-h-0 flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin"><div data-list class="flex flex-col gap-0.5"></div></div>`;
          const PAGES = {
            root: () => html`${T.toolUse?.isOn() && html`${row('permissions', 'shield', 'Tool Permissions', html`<div class="flex shrink-0 items-center gap-2 text-base-500"><span class="text-xs">${T.toolUse.MODES[T.toolUse.mode()][0]}</span>${T.icon('right', 'w-4 h-4')}</div>`, 'size-3.5')}<div class="h-px mx-1 my-1 bg-base-100 dark:bg-base-800"></div>`}${row('upload', 'clip', 'Upload Files')}${row('capture', 'capture', 'Capture', next)}${row('attachments', 'attachments', 'Attachments', next)}<div class="h-px mx-1 my-1 bg-base-100 dark:bg-base-800"></div>${groupRow('tools', 'wrench', 'Tools')}${groupRow('skills', 'cube', 'Skills', 'size-3.5')}${switchRow('image', 'image', 'Image', 'Generate an image')}${switchRow('web', 'globe', 'Web Search', 'Search the internet')}${switchRow('code', 'terminal', 'Code Interpreter', 'Execute code for analysis')}`,
            // chat/MessageInput/InputMenu.svelte, from "tool_permissions" on
            permissions: () => html`${back('root', 'Tool Permissions')}<div class="mt-1 space-y-1">${Object.entries(T.toolUse.MODES).filter(([key]) => key !== 'auto' || T.toolUse.auto()).map(([key, [label, about]]) => html`<button type="button" role="menuitemradio" aria-checked="${String(T.toolUse.mode() === key)}" data-approve="${key}" class="${ROW}"${tip(about)}><div class="flex items-center w-full justify-between min-w-0"><div class="line-clamp-1">${label}</div>${T.toolUse.mode() === key && icon('tick', 'size-3 shrink-0 text-base-500')}</div></button>`)}</div>`,
            capture: () => html`${back('root', 'Capture')}${row('record', 'mic', 'Record')}${row('audio', 'capture-audio', 'Capture Audio')}${row('screenshot', 'camera', 'Screenshot')}`,
            attachments: () => html`${back('root', 'Attachments')}${row('webpage', 'globe', 'Attach Webpage')}${T.has('Library') && html`<button type="button" role="menuitem" data-go="library" class="${ROW}">${T.icon('notes', 'size-3.5')}<div class="flex items-center w-full justify-between"><div class="line-clamp-1">Attach from Library</div>${next}</div></button>`}${row('files', 'page-up', 'Attach Files', next)}${row('knowledge', 'database', 'Attach Knowledge', next)}${row('chats', 'history', 'Reference Chats', next)}`,
            tools: () => html`<div class="mb-0.5 flex shrink-0 items-center rounded-xl hover:bg-base-50/40 dark:hover:bg-base-800/40">${back('root', html`Tools${count(made('tools').length)}`, 'min-w-0')}<button type="button" data-go="gear" class="me-1.5 p-0.5 rounded-md text-base-400 hover:text-base-600 dark:text-base-500 dark:hover:text-base-300 transition" aria-label="Settings">${icon('gear', 'size-3.5')}</button></div>${field('Search tools')}`,
            skills: () => html`${back('root', html`Skills${count(made('skills').length)}`, 'shrink-0 mb-0.5')}${field('Search skills')}`,
          };
          const DO = {
            upload: () => picker.click(),
            record: () => box.record('record'),
            audio: () => box.record('audio'),
            screenshot: () => { box.attach([{ name: `screen-capture-${Date.now()}.png`, type: 'File', url: screenshot() }]); box.focus(); },
            webpage: () => webpage(box),
            gear: () => T.settings('a:Integrations'),
          };
          function list(view, q) {
            const at = menu.querySelector('[data-list]');
            if (LISTS[view]) {
              shown = LISTS[view][1]().filter((file) => has(file.name, q));
              T.fill(at, shown.length ? shown.map((file, i) => (view === 'knowledge' ? baseRow(file, i, open === file.name) : pickRow(i, view !== 'chats' && byType(file), file.name, !i))) : html`<div class="text-center text-xs text-base-500 py-3">${LISTS[view][2]}</div>`);
            } else {
              const some = made(view).filter((it) => has(it.name, q));
              T.fill(at, some.length ? some.map((it, i) => html`${view === 'tools' && connectors().length > 0 && (!i || !!some[i - 1].connector !== !!it.connector) && html`<div class="truncate px-2 pt-1.5 pb-0.5 text-xs text-base-400 dark:text-base-500">${it.connector ? 'Connectors' : 'Workspace'}</div>`}${switchRow(it.name, view === 'tools' ? 'wrench' : 'cube', it.name, it.about, view === 'tools' ? 'size-4' : 'size-3.5')}`) : html`<div class="text-center text-xs text-base-500 py-3">No ${view} found</div>`);
            }
            menus.place();
          }
          function show(view, fly, from) {
            const parent = LISTS[view] ? 'attachments' : 'root';
            // Escape goes back to where the page came from, and closes the first one
            up = () => { if (view === 'root') return false; show(parent, 'box-fly back', view); return true; };
            open = '';
            T.fill(menu, html`<div class="flex min-h-0 max-h-72 flex-col overflow-y-auto overflow-x-hidden scrollbar-thin ${fly}">${LISTS[view] ? html`${back(parent, LISTS[view][0])}${field('Search ' + LISTS[view][0])}` : PAGES[view]()}</div>`);
            const input = menu.querySelector('input');
            menu.setAttribute('role', input ? 'dialog' : 'menu');
            menu.setAttribute('aria-label', input ? input.placeholder : 'More');
            if (input) {
              input.addEventListener('input', () => list(view, input.value));
              list(view, '');
            }
            // On the way in the focus is on the first row, on the way back on the one that led there
            if (fly || byKey) menu.querySelector(from ? `[data-go="${from}"]` : 'button').focus();
            menus.place();
          }
          T.on(menu, 'click', '[data-go]', ({ dataset: { go } }) => {
            const title = menu.querySelector('[data-go]').dataset.go;
            if (go === title && !DO[go] && up()) return;
            if (!DO[go]) { show(go, 'box-fly'); return; }
            T.closeMenu();
            DO[go]();
          });
          T.on(menu, 'click', '[data-approve]', (hit) => { T.toolUse.set(hit.dataset.approve); show('root', 'box-fly back', 'permissions'); });
          const take = (file) => { T.closeMenu(); box.attach([file]); box.focus(); };
          T.on(menu, 'click', '[data-pick]', (hit) => { const { files, ...file } = shown[hit.dataset.pick]; take(file); });
          T.on(menu, 'click', '[data-file]', (hit) => { const [i, j] = hit.dataset.file.split('.'); take({ name: shown[i].files[j].name, type: 'File' }); });
          T.on(menu, 'click', '[data-files]', (hit) => {
            open = open === hit.dataset.files ? '' : hit.dataset.files;
            list('knowledge', menu.querySelector('input').value);
            menu.querySelector(`[data-files="${CSS.escape(hit.dataset.files)}"]`).focus();
          });
          T.on(menu, 'click', '[data-switch]', (hit) => {
            st.on[hit.dataset.switch] = T.flip(hit.querySelector('[role="switch"]'));
            if (hit.dataset.switch === 'code' && st.on.code) st.machine = '';
            hit.setAttribute('aria-checked', String(st.on[hit.dataset.switch]));
            boxes.forEach((other) => other.update());
            T.save();
          });
          arrows(menu);
          show('root', '');
        }, { align: 'start', cls: 'w-70 p-0.5', back: () => up(), onClose() { if (byKey) button.focus(); } });
      }

      // ── Where a new chat goes (MessageInput/ChatFolderMenu.svelte and MachineMenu.svelte) ──

      const ITEM = 'flex w-full h-[1.6875rem] items-center gap-2 rounded-xl px-2 text-[0.8125rem] text-start hover:bg-base-50/60 dark:hover:bg-base-800/60';
      const LINE = html`<hr class="my-0.5 mx-1 border-base-50/30 dark:border-base-800/30">`;
      function into(draft, id) {
        if (id) st.into[draft] = id; else delete st.into[draft];
        boxes.forEach((box) => box.update());
        T.save();
      }
      // MachineMenu.svelte. With one picked the code interpreter is off
      function machineMenu(button) {
        const byKey = button.matches(':focus-visible');
        T.popup(button, (menu) => {
          const now = machineNow();
          const HEAD = 'p-0.5 rounded-md text-base-400 hover:text-base-600 dark:text-base-500 dark:hover:text-base-300 transition';
          T.fill(menu, html`<div class="flex items-center justify-between ps-2 pe-1 py-1"><span class="text-[0.625rem] font-normal text-base-400 dark:text-base-500 uppercase tracking-wider">Machines</span><div class="flex items-center gap-0.5">${T.machines.canMake() && html`<button type="button" data-new-machine aria-label="New machine" data-tip="New machine" class="${HEAD}">${T.icon('mc-plus', 'size-3.5')}</button>`}<button type="button" data-settings aria-label="Settings" data-tip="Settings" class="${HEAD}">${icon('gear', 'size-3.5')}</button></div></div>
            ${machineNames().map((name) => html`<div class="machine-row relative rounded-xl"><button type="button" role="menuitemradio" aria-checked="${String(name === now)}" data-name="${name}" class="${ROW} ${name === now ? 'pe-14 bg-base-50/40 dark:bg-base-800/40' : 'pe-8'}"><div class="flex flex-1 gap-2 items-center truncate">${icon('cloud', 'overflow-visible size-3.5 shrink-0')}<span class="truncate">${name}</span></div>${name === now && html`<div class="absolute end-2 text-emerald-600 dark:text-emerald-400">${T.icon('check', 'size-3.5')}</div>`}</button><div class="machine-dots absolute inset-y-0 ${name === now ? 'end-6' : 'end-1'} flex items-center"><button type="button" data-more-of="${name}" aria-label="More options for ${name}" data-tip="More" class="flex size-6 shrink-0 items-center justify-center rounded-lg text-base-400 hover:text-base-700 dark:hover:text-base-200">${T.icon('mc-dots', 'size-3.5')}</button></div></div>`)}`);
          // The menu of a row lies beside it, and the first one stays open
          const frame = menu.parentElement, shut = () => { frame.querySelector('.machine-more')?.remove(); frame.querySelector('.machine-dots.open')?.classList.remove('open'); };
          T.on(menu, 'click', '[data-new-machine]', () => { T.closeMenu(); T.machines.manage(); });
          T.on(menu, 'click', '[data-more-of]', (hit) => {
            const isOpen = hit.parentElement.classList.contains('open'), rows = T.machines.more(hit.dataset.moreOf);
            shut();
            if (isOpen) return;
            hit.parentElement.classList.add('open');
            const own = T.el(html`<div role="menu" class="machine-more min-w-44 p-0.5 rounded-xl border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg">${rows.map((row, i) => (row === '-' ? html`<hr class="border-base-50 dark:border-base-800/30 mx-1 my-0.5">` : html`<button type="button" role="menuitem" data-run="${i}" class="${ROW}">${row.icon}${row.label}</button>`))}</div>`);
            frame.append(own);
            const at = hit.getBoundingClientRect(), box = frame.getBoundingClientRect(), k = own.offsetHeight;
            own.style.left = Math.min(at.left, window.innerWidth - own.offsetWidth - 8) - box.left + 'px';
            own.style.top = Math.max(8, Math.min(at.bottom - 2, window.innerHeight - k - 8)) - box.top + 'px';
            T.on(own, 'click', '[data-run]', (row) => { T.closeMenu(); rows[row.dataset.run].run(); });
            own.querySelector('button').focus({ preventScroll: true });
          });
          T.on(menu, 'click', '[data-settings]', () => { T.closeMenu(); T.settings('a:Integrations'); });
          T.on(menu, 'click', '[data-name]', (hit) => {
            T.closeMenu();
            st.machine = hit.dataset.name === now ? '' : hit.dataset.name;
            if (st.machine) st.on.code = false;
            boxes.forEach((box) => box.update());
            T.save();
          });
          arrows(menu);
          if (byKey) menu.querySelector('[data-name]').focus();
        }, { align: 'start', cls: 'w-60 max-w-[calc(100vw-2rem)] p-0.5', onClose() { if (byKey && button.isConnected) button.focus(); } });
      }
      window.addEventListener('tdp:machines', (e) => { const { was, now } = e.detail || {}; if (now && (!was || was === st.machine)) { st.machine = now; st.on.code = false; } boxes.forEach((box) => box.update()); });
      function folderMenu(draft, button) {
        const byKey = button.matches(':focus-visible');
        let machines = false;
        T.popup(button, (menu) => {
          function list(q) {
            const now = st.into[draft], found = inFolder().filter((it) => has(it.name, q));
            T.fill(menu.querySelector('[data-list]'), html`${now && !q.trim() && html`<button type="button" role="menuitem" data-folder="" class="${ITEM}">${icon('folder', 'size-3.5 shrink-0')}No folder</button>`}${found.map((it) => html`<button type="button" role="menuitem" data-folder="${it.id}" class="${ITEM}">${icon('chosen-folder', 'size-3.5 shrink-0')}<span class="min-w-0 flex-1 truncate text-start">${it.name}</span>${it.id === now && T.icon('check', 'size-3 shrink-0')}</button>`)}${!found.length && q.trim() && html`<div class="px-2 py-1 text-xs text-base-500">No folders found</div>`}`);
            menu.querySelector('[data-rest]').hidden = !found.length && !now && !q.trim();
            menus.place();
          }
          function show() {
            // Only an admin is offered to set one up, and only while there is none
            const setUp = !machineNames().length;
            menu.setAttribute('role', 'dialog');
            menu.setAttribute('aria-label', machines ? 'Machines' : 'Folder');
            if (machines) {
              T.fill(menu, html`<button type="button" role="menuitem" data-page="back" class="${ROW}">${T.icon('left', 'w-4 h-4')}<div>Machines</div></button>
                <div class="flex items-center justify-between ps-2 pe-1 py-1"><span data-tip="Let the AI run commands and edit files on a computer." data-tip-placement="top-start" class="text-[0.625rem] font-normal text-base-400 transition hover:text-base-600 dark:text-base-500 dark:hover:text-base-300 uppercase tracking-wider underline decoration-dotted decoration-base-400/70 underline-offset-4 dark:decoration-base-500">Machines</span><button type="button" data-machine aria-label="Settings" data-tip="Settings" class="p-0.5 rounded-md text-base-400 hover:text-base-600 dark:text-base-500 dark:hover:text-base-300 transition">${icon('gear', 'size-3.5')}</button></div>
                ${[['server', 'This machine'], ['cloud', 'Another machine']].map(([ico, label]) => html`<button type="button" role="menuitem" data-machine class="${ROW}">${icon(ico, 'size-3.5 shrink-0')}<span class="flex-1 truncate text-start">${label}</span></button>`)}`);
              if (byKey) menu.querySelector('button').focus();
              menus.place();
              return;
            }
            T.fill(menu, html`<div class="box-find my-0.5 flex ms-2 me-0.5 h-[1.6875rem] shrink-0 items-center gap-2">${T.icon('search', 'size-3.5 shrink-0')}<input class="w-full bg-transparent text-[0.8125rem] font-normal outline-hidden placeholder:text-base-400 dark:placeholder:text-base-500" autocomplete="off" placeholder="Search folders" aria-label="Search folders"></div>${LINE}
              <div data-list class="max-h-[8.4375rem] overflow-y-auto scrollbar-thin"></div><div data-rest>${LINE}</div>
              <button type="button" role="menuitem" data-new class="${ITEM}">${icon('add', 'size-3.5')}New Folder</button>
              ${setUp && html`<button type="button" role="menuitem" data-page="machines" class="${ROW}">${icon('cloud', 'overflow-visible size-3.5 shrink-0')}<span class="flex-1 truncate">Machine</span>${next}</button>`}`);
            const input = menu.querySelector('input');
            input.addEventListener('input', () => list(input.value));
            list('');
            input.focus();
          }
          const turn = (to) => { machines = to; show(); };
          T.on(menu, 'click', '[data-page]', (hit, e) => { e.stopPropagation(); turn(hit.dataset.page === 'machines'); });
          T.on(menu, 'click', '[data-folder]', (hit) => { T.closeMenu(); into(draft, hit.dataset.folder); });
          T.on(menu, 'click', '[data-new]', () => { T.closeMenu(); T.newFolder({ chat: draft }); });
          T.on(menu, 'click', '[data-machine]', () => { T.closeMenu(); T.settings('a:Integrations'); });
          arrows(menu);
          show();
        }, { align: 'start', cls: 'w-60 max-w-[calc(100vw-2rem)] p-0.5', onClose() { if (byKey) button.focus(); } });
      }
      window.addEventListener('tdp:folder', ({ detail }) => { if (detail.chat) into(detail.chat, detail.folder); });

      // SkillsModal.svelte, and the same for tools
      function available(kind) {
        const name = kind === 'tools' ? 'Tools' : 'Skills';
        const dialog = T.modal(html`<div class="m-auto max-w-full w-[42rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex justify-between dark:text-base-300 px-4 pt-3 pb-1"><h2 class="text-sm font-medium self-center">Available ${name}</h2><button type="button" data-close class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close">${icon('xmark', 'size-4')}</button></div>
          <div class="px-4 pb-1 text-xs text-base-500">${name}</div><div class="px-4 pb-4 text-sm dark:text-base-300">${made(kind).filter((it) => st.on[it.name]).map((it) => html`<div class="mb-0.5 truncate"><div class="text-sm font-normal dark:text-base-100 text-base-800 truncate">${it.name}</div>${it.about && html`<div class="text-xs text-base-500 truncate">${it.about}</div>`}</div>`)}</div></div>`);
        T.on(dialog, 'click', '[data-close]', () => T.closeModal(dialog));
      }
      // Up and Down walk through the rows of a menu, from its search field too
      function arrows(menu) {
        menu.addEventListener('keydown', (e) => {
          const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], rows = [...menu.querySelectorAll('[role^="menuitem"]')];
          if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); const first = menu.querySelector('[data-pick], [data-switch], [data-folder]:not([data-folder=""])'); if (first) first.click(); }
          if (/^(Enter| )$/.test(e.key) && e.target.matches('div[role]')) { e.preventDefault(); e.target.click(); }
          if (!step) return;
          e.preventDefault();
          rows[(Math.max(rows.indexOf(document.activeElement), step < 0 ? 0 : -1) + step + rows.length) % rows.length].focus();
        });
      }

      // AttachWebpageModal.svelte
      function webpage(box) {
        const dialog = T.modal(html`<div class="m-auto max-w-full w-[30rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex justify-between items-center dark:text-base-100 px-4 pt-3 pb-1"><h1 class="text-sm font-medium self-center">Attach Webpage</h1><button type="button" data-close class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close modal">${icon('xmark', 'size-4')}</button></div>
          <div class="px-5 pb-4"><div class="flex justify-between mb-0.5"><label for="webpage-url" class="text-xs text-base-500">Webpage URLs</label></div><textarea id="webpage-url" rows="3" autocomplete="off" placeholder="https://example.com" class="w-full flex-1 text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700"></textarea>
          <div class="flex justify-end gap-2 pt-3"><button type="button" data-add class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0">Add</button></div></div></div>`);
        T.on(dialog, 'click', '[data-close]', () => T.closeModal());
        T.on(dialog, 'click', '[data-add]', () => {
          const lines = dialog.querySelector('textarea').value.split('\n').map((text) => text.trim()).filter(Boolean);
          if (!lines.length || !lines.every((url) => /^https?:\/\/[^\s.]+\.\S+$/.test(url))) { T.toast('Please enter valid URLs.', 'error'); return; }
          T.closeModal();
          box.attach(lines.map((name) => ({ name, type: 'Text' })));
          box.focus();
        });
      }

      // ── The model menu (ModelSelector/Selector.svelte) ──

      function modelMenu(box, button) {
        const byKey = button.matches(':focus-visible');
        T.popup(button, (menu) => {
          let shown = [], at = modelNow(box).name;
          const home = chat.key() === 'new' && box === main, several = box === main;
          T.fill(menu, html`<div class="box-find my-0.5 flex ms-2 me-0.5 h-[1.6875rem] shrink-0 items-center gap-2">${T.icon('search', 'size-3.5 shrink-0')}<input id="model-search-input" class="w-full bg-transparent text-[0.8125rem] font-normal outline-hidden placeholder:text-base-400 dark:placeholder:text-base-500" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="model-selector-list" placeholder="Search a model" aria-label="Search In Models">${several && html`<button type="button" data-compare class="focus-ring flex size-[1.375rem] shrink-0 items-center justify-center rounded-lg transition-colors duration-100" aria-label="Compare" data-tip="Compare">${icon('compare', 'size-3')}</button>`}<button type="button" data-gear class="focus-ring flex h-[1.375rem] w-5 shrink-0 items-center justify-center rounded-lg transition-colors duration-100 text-base-500 hover:bg-base-50/40 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-800/40 dark:hover:text-base-100" aria-label="Settings" data-tip="Settings">${icon('gear', 'size-3')}</button></div>
            <div class="min-h-0 flex-1 overflow-y-auto max-h-72" id="model-selector-list" role="listbox" aria-label="Available models"></div>
            ${home && T.shown('Models/Set as default') ? html`<div class="flex shrink-0 items-center justify-end px-2 leading-none py-1"><button type="button" data-default class="focus-ring text-[0.65rem] font-normal leading-none text-base-500 underline-offset-2 transition-colors duration-100 hover:text-base-700 hover:underline dark:text-base-500 dark:hover:text-base-300">Set as default</button></div>` : html`<div class="pb-1"></div>`}`);
          const input = menu.querySelector('input'), list = menu.querySelector('[role="listbox"]');
          function draw() {
            shown = models().filter((it) => has(it.name, input.value));
            if (shown.length && !shown.some((it) => it.name === at)) at = shown[0].name;
            T.fill(list, shown.length ? shown.map((it, i) => {
              const on = it.name === modelNow(box).name || (several && comparing().includes(it.name));
              return html`<button type="button" role="option" tabindex="-1" id="model-option-${i}" data-model="${it.name}" aria-selected="${String(on)}" aria-label="Select ${it.name} model" class="focus-ring group/item relative flex h-8 w-full cursor-pointer select-none items-center rounded-xl px-2 text-start text-[0.8125rem] font-normal text-base-700 outline-hidden transition-colors duration-75 dark:text-base-100 hover:bg-base-50/40 dark:hover:bg-base-800/40 ${(on || it.name === at) && 'bg-base-50/70 dark:bg-base-800/60'}"><div class="flex flex-1 items-center gap-2 overflow-hidden"><img class="flex size-4 items-center rounded" src="${chat.logo}" alt=""><div class="line-clamp-1">${it.name}</div>${it.size && html`<span class="text-xs font-normal text-base-600 dark:text-base-400 line-clamp-1">${it.size}</span>`}${it.about && html`<span data-tip="${it.about}">${icon('info', 'w-4 h-4')}</span>`}</div>${on && html`<div class="ms-auto ps-2">${T.icon('check', 'size-3')}</div>`}</button>`;
            }) : html`<div class="flex min-h-8 items-center px-2 text-[0.8125rem] text-base-700 dark:text-base-100">No results found</div>`);
            input.setAttribute('aria-activedescendant', `model-option-${shown.findIndex((it) => it.name === at)}`);
            menus.place();
          }
          const pick = (name) => {
            if (several && compare().on) {
              const all = [modelNow(box).name, ...comparing()], next = !all.includes(name) ? [...all, name] : all.length > 1 ? all.filter((x) => x !== name) : all;
              compare().more = next.slice(1);
              withModel(next[0]);
              draw();
              return;
            }
            T.closeMenu(); if (box.place.model) { box.place.model.pick(name); box.update(); } else withModel(name); };
          input.addEventListener('input', draw);
          input.addEventListener('keydown', (e) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (step && shown.length) {
              at = shown[Math.min(shown.length - 1, Math.max(0, shown.findIndex((it) => it.name === at) + step))].name;
              draw();
              list.querySelector('#' + input.getAttribute('aria-activedescendant')).scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter' && shown.length) pick(at);
            else return;
            e.preventDefault();
          });
          T.on(menu, 'click', '[data-model]', (hit) => pick(hit.dataset.model));
          const toggle = menu.querySelector('[data-compare]'), look = () => {
            const on = compare().on;
            toggle.setAttribute('aria-pressed', String(on));
            ['bg-base-50', 'text-base-700', 'dark:bg-base-800/60', 'dark:text-base-200'].forEach((cls) => toggle.classList.toggle(cls, on));
            ['text-base-500', 'hover:bg-base-50/40', 'hover:text-base-900', 'dark:text-base-400', 'dark:hover:bg-base-800/40', 'dark:hover:text-base-100'].forEach((cls) => toggle.classList.toggle(cls, !on));
          };
          if (toggle) { look(); toggle.addEventListener('click', () => { Object.assign(compare(), { on: !compare().on, more: [] }); look(); withModel(st.model); draw(); input.focus(); }); }
          T.on(menu, 'click', '[data-gear]', () => { T.closeMenu(); T.settings('a:Connections'); });
          T.on(menu, 'click', '[data-default]', () => { T.closeMenu(); T.toast('Default model updated'); });
          draw();
          input.focus();
        }, { align: 'end', gap: 2, cls: 'w-[20rem] max-w-[calc(100vw-1rem)] p-0.5', onClose() { if (byKey) button.focus(); } });
      }

      // ── The + in the tab bar (layout/Tabs.svelte) ──

      const key = (name) => html`<span class="hidden md:inline-flex items-center self-center ms-auto"><span class="inline-flex min-h-[1.125rem] shrink-0 items-center justify-center rounded-full bg-base-100 px-[0.3125rem] py-0.5 text-[0.625rem] font-medium leading-none text-base-500 dark:bg-base-0/6 dark:text-base-500" data-hotkey="${name}"></span></span>`;
      const tabRow = (go, ico, label, keys) => html`<button type="button" role="menuitem" data-act="do:${go}" class="flex w-full gap-2 items-center h-[1.6875rem] px-2 text-[0.8125rem] font-normal select-none cursor-pointer hover:bg-base-50/60 dark:hover:bg-base-800/60 rounded-xl text-start">${T.icon(ico, 'size-3.5')}<span class="flex-1 text-start">${label}</span>${key(keys)}</button>`;
      menus.register('newtab', { align: 'start', gap: 4, pad: 16 }, (el) => {
        el.className = 'tdp-menu owui page-popup';
        T.fill(el, html`<div role="menu" class="app-dropdown-menu rounded-xl p-0.5 border border-base-100 dark:border-base-800 bg-base-0 dark:bg-base-850 dark:text-base-0 shadow-lg min-w-56">${T.machineTabs && T.machineTabs.rows().map((row) => tabRow(...row))}${tabRow('new', 'box-bubble', 'New Chat', 'New Chat Tab')}${T.has('Notes') && window.__tdpNewNote && tabRow('note', 'box-new-note', 'New Note', 'New Note')}${T.has('Canvas') && tabRow('canvas', 'n-canvas', 'New Canvas', 'New Canvas')}${T.comments.saved() && tabRow('comments', 'box-annotation', 'Comments', 'Comments')}</div>`);
        arrows(el);
      });
      window.__tdpNewTab = (act) => {
        if (act === 'note') window.__tdpNewNote();
        else if (act === 'canvas') T.library.newCanvas();
        else if (T.machineTabs && T.machineTabs.rows().some(([what]) => what === act)) T.machineTabs.open(act);
        else if (act === 'comments') T.comments.beside();
        else if (document.querySelector('.split-nav [aria-expanded="true"]')) T.open('side-chat', {});
        else window.__tdpOpenChat('new');
      };

      // ── Home (Placeholder.svelte, Activity.svelte) ──

      const ACTIVITY = [
        { by: 'Kenji Mori', did: 'commented on', what: 'One page on how to get a theme of your own', page: 'task', params: { id: 'own-theme-guide' }, age: '2h', kind: 'comments' },
        { by: 'Preview Model', did: 'replied in', what: 'Theme preview chat', chat: 'default', age: '3h', kind: 'chats' },
        { by: 'Amara Okafor', did: 'commented on', what: 'Make the small gray text easier to read in Light', page: 'task', params: { id: 'small-gray-text' }, age: '3h', kind: 'comments' },
        { by: 'You', did: 'scheduled', what: 'Gallery update', page: 'calendar', age: '5h', kind: 'calendar' },
        { by: 'Preview Model', did: 'replied in', what: 'OKLCH color ramps', chat: 'oklch', age: '1d', kind: 'chats' },
        { by: 'Jonas Weber', did: 'updated', what: 'Review my CSS', page: 'workspace', age: '1d', kind: 'workspace' },
        { by: 'You', did: 'created', what: 'Spring palette', page: 'library', age: '2d', kind: 'notes' },
        { by: 'Preview Model', did: 'replied in', what: 'Canvas FX ideas', chat: 'fx', age: '2d', kind: 'chats' },
        { by: 'Priya Nair', did: 'updated', what: 'Theme recipes', page: 'workspace', age: '2d', kind: 'knowledge' },
        { by: 'Preview Model', did: 'replied in', what: 'Gradient inspiration', chat: 'gradient', age: '3d', kind: 'chats' },
        { by: 'Preview Model', did: 'replied in', what: 'See-through panels', chat: 'transparency', age: '4d', kind: 'chats' },
      ];
      const CHOICES = {
        show: ['Show', [['', 'All'], ['chats', 'Chats'], ['automations', 'Automations'], ['tasks', 'Tasks'], ['channels', 'Channels'], ['comments', 'Comments'], ['notes', 'Notes'], ['calendar', 'Calendar'], ['knowledge', 'Knowledge'], ['workspace', 'Workspace'], ['teams', 'Teams']]],
        from: ['From', [['', 'Everyone'], ['me', 'You'], ['people', 'People'], ['agents', 'Agents']]],
        sort: ['Sort by', [['', 'Newest'], ['last_activity', 'Last activity']]],
      };
      const agent = (name) => models().some((it) => it.name === name);
      const fits = (it) => (!it.page || T.allowed(it.page, it.params || {})) && (!st.show || it.kind === st.show) && (!st.from || (st.from === 'me' ? it.by === 'You' : st.from === 'agents' ? agent(it.by) : it.by !== 'You' && !agent(it.by)));
      function ageOf(since) {
        const minutes = Math.floor((Date.now() - since) / 6e4);
        return minutes < 1 ? 'now' : minutes < 60 ? `${minutes}m` : minutes < 1440 ? `${Math.floor(minutes / 60)}h` : T.ago(Math.floor(minutes / 1440));
      }
      const hello = () => T.raw(greeting().replace('You', '<span data-me>You</span>'));
      function greeting() {
        const now = new Date(), hour = now.getHours(), of = [
          [5, 'Up late, You?', 'Burning the midnight oil, You?', 'Late night, You?'], [7, 'Up early, You?', 'An early start, You.', 'Good morning, You.'],
          [11, 'Good morning, You.', 'Morning, You.', 'Fresh start, You.'], [13, 'Hello, You.', 'Good day, You.', 'Hi, You.'],
          [17, 'Good afternoon, You.', 'Afternoon, You.', 'Hello, You.'], [21, 'Good evening, You.', 'Evening, You.', 'Hi, You.'],
          [24, 'Good evening, You.', 'Still up, You?', 'Hello, You.'],
        ];
        return of.find(([until]) => hour < until)[1 + now.getDate() % 3];
      }
      const homePart = (name) => chat.list.querySelector(`[data-home="${name}"]`);
      function activity(rows, fill) {
        return html`<div class="w-full px-1 text-left ${fill && 'flex h-full flex-col'}"><div class="mb-1 -mx-1 flex items-center justify-between"><h3 id="activity-heading" class="text-xs text-base-400 dark:text-base-500">Activity</h3><button type="button" data-activity-menu class="flex items-center justify-center size-5 rounded-lg transition-colors duration-100 ${st.show || st.from ? 'text-base-500 dark:text-base-400' : 'text-base-300 hover:text-base-500 dark:text-base-600 dark:hover:text-base-400'}" aria-label="More" aria-haspopup="true" data-tip="More">${T.icon('dots', 'size-3.5')}</button></div>
          ${!rows.length && html`<p class="h-[1.6875rem] flex items-center text-[0.8125rem] text-base-400 dark:text-base-500">No activity</p>`}
          <ul aria-labelledby="activity-heading" class="${fill && 'activity-list flex flex-col'}">${rows.map((it) => html`<li class="${fill && 'max-h-8 min-h-0 flex-1'}"><a role="link" tabindex="0" ${it.chat ? html`data-chat="${it.chat}"` : html`data-page="${it.page}"`} class="group flex items-center gap-2 ${fill ? 'h-full' : 'h-[1.6875rem]'} -mx-2 px-2 rounded-lg text-[0.8125rem] cursor-pointer transition-colors duration-75 hover:bg-base-50 dark:hover:bg-base-850"><span class="flex size-3.75 shrink-0 items-center justify-center">${agent(it.by) ? html`<img aria-hidden="true" alt="" draggable="false" src="${chat.logo}" class="size-3.75 rounded-full! object-cover">` : T.avatar(it.by, 'size-3.75 text-[0.5rem]')}</span><span dir="auto" class="flex-1 min-w-0 truncate text-base-400 dark:text-base-500 transition-colors duration-75 group-hover:text-base-600 dark:group-hover:text-base-300"><span class="text-base-800 dark:text-base-200">${T.who(it.by)}</span> ${it.did} <span class="text-base-600 dark:text-base-300">${it.what}</span></span><span class="shrink-0 text-xs tabular-nums text-base-400 dark:text-base-600">${it.age}</span></a></li>`)}</ul></div>`;
      }
      // Suggestions.svelte: what a model of the workspace suggests to begin with, in the place of Activity
      function suggested(prompts, fill) {
        return html`<div class="${fill && 'flex h-full flex-col'}"><div class="mb-1 flex gap-1 text-xs font-normal items-center text-base-600 dark:text-base-400"><h3 id="suggestions-heading">Suggested</h3></div>
          <div class="${fill ? 'min-h-0 flex-1' : 'h-36'} w-full"><div role="list" aria-labelledby="suggestions-heading" class="${fill ? 'max-h-full' : 'max-h-36 grid grid-cols-2'} overflow-auto scrollbar-none items-start">${prompts.map((prompt) => html`<div role="listitem" class="contents"><button type="button" data-suggestion="${prompt.text}" class="flex flex-col flex-1 shrink-0 w-full justify-between px-1 py-1.5 rounded-lg bg-transparent transition-colors hover:text-base-950 dark:hover:text-base-0 group"><div class="flex flex-col text-start leading-snug"><div class="text-sm font-normal group-hover:text-base-950 dark:text-base-300 dark:group-hover:text-base-0 transition line-clamp-1">${prompt.title || prompt.text}</div><div class="text-xs text-base-600 group-hover:text-base-900 dark:text-base-400 dark:group-hover:text-base-100 font-normal line-clamp-1">${prompt.sub || 'Prompt'}</div></div></button></div>`)}</div></div></div>`;
      }
      function drawHome() {
        if (!homePart('greeting')) return;
        const model = modelNow(), inChat = !!homePart('face'), hint = html`<div class="flex items-center gap-1.5 text-base-500 text-xs ${inChat ? 'mt-1' : 'my-1'} w-fit" data-tip="This chat won't appear in history and your messages will not be saved.">${icon('eye-off', 'size-3.5')}Temporary Chat</div>`;
        T.fill(homePart('temporary'), document.body.classList.contains('temp-chat') && html`<div class="w-full flex ${inChat ? 'justify-start' : 'justify-center'} mb-0.5">${hint}</div>`);
        if (inChat) {
          T.fill(homePart('face'), model.about && html`<div class="flex -space-x-4 mb-0.5"><img src="${chat.logo}" class="size-[2.7rem] rounded-xl" alt="" draggable="false"></div>`);
          T.fill(homePart('greeting'), html`<div><h2 class="line-clamp-1">${model.about ? model.name : hello()}</h2>${model.about ? html`<div class="mt-0.5 text-base font-normal text-base-500 dark:text-base-400 line-clamp-3">${model.about}</div>` : html`<div class="text-base-400 dark:text-base-500 line-clamp-1">How can I help you today?</div>`}</div>`);
        } else {
          T.fill(homePart('greeting'), html`<div class="w-full flex flex-col justify-center items-center">${model.about
            ? html`<div class="flex flex-row justify-center gap-2.5 @sm:gap-3 w-fit px-5 max-w-xl"><div class="flex shrink-0 justify-center"><div class="flex -space-x-4 mb-0.5"><img src="${chat.logo}" alt="" class="size-9 @sm:size-10 rounded-[25%]" draggable="false"></div></div><h2 class="text-2xl @sm:text-2xl line-clamp-1 flex items-center"><span class="line-clamp-1">${model.name}</span></h2></div><div class="mt-1 flex"><div class="mt-0.5 px-2 text-sm font-normal text-base-500 dark:text-base-400 line-clamp-2 max-w-xl">${model.about}</div></div>`
            : html`<h2 class="px-5 max-w-xl text-2xl line-clamp-1">${hello()}</h2>`}</div>`);
        }
        layWidgets();
        watchHome();
        drawPencil();
        drawActivity();
      }
      function drawActivity() {
        if (!homePart('activity')) return;
        const model = modelNow(), inChat = !!homePart('face'), mine = homeNow().find((it) => it.id === 'activity');
        const own = st.replied.map((it) => ({ by: it.by, did: 'replied in', what: it.title, chat: it.key, age: ageOf(it.at), kind: 'chats' }));
        const rows = [...own, ...ACTIVITY.filter((it) => !own.some((mine) => mine.chat === it.chat && it.chat))].filter(fits);
        T.fill(homePart('activity'), model.prompts && model.prompts.length ? suggested(model.prompts, !inChat) : activity(rows.slice(0, inChat ? 5 : rowsIn(sized(mine))), !inChat));
      }
      T.on(chat.list, 'click', '[data-suggestion].group', ({ dataset }) => {
        if (pref('Chat/Insert Suggestion Prompt to Input', false)) main.setText(dataset.suggestion); else main.say(dataset.suggestion);
      });
      // ChatPlaceholder.svelte is Home with Landing Page Mode at Chat. The message box stays below it
      const HOMES = { home: window.__tdpChats.new.html, landing: `<div class="owui home-page"><div class="@container flex h-full w-full pt-2.5"><div class="m-auto w-full max-w-[58rem] px-8 lg:px-20">
        <div class="flex justify-start" data-home="face"></div>
        <div data-home="temporary"></div>
        <div class="mt-2 mb-4 text-3xl text-base-800 dark:text-base-100 text-start flex items-center gap-4" data-home="greeting"></div>
        <div class="w-full min-h-[10.5rem]" data-home="activity"></div>
      </div></div></div>` };
      function layHome() {
        const chats = window.__tdpChats, now = lands() ? HOMES.landing : HOMES.home;
        if (chats.new.html === now) return;
        chats.new.html = now;
        if (chat.key() !== 'new') return;
        const focused = wrap.contains(document.activeElement);
        chat.list.after(wrap);
        chat.list.innerHTML = now;
        const slot = chat.list.querySelector('.ph-input-slot');
        if (slot) slot.append(wrap);
        drawHome();
        main.update();
        if (focused) main.focus();
      }
      window.addEventListener('tdp:features', drawHome);
      T.on(chat.list, 'click', '[data-activity-menu]', (button) => T.menu(button, Object.entries(CHOICES).map(([name, [label, choices]]) => ({
        label, value: choices.find(([value]) => value === st[name])[1],
        sub: choices.map(([value, text]) => ({ label: text, on: value === st[name], run() { st[name] = value; drawHome(); T.save(); } })),
      }))));
      T.on(chat.list, 'keydown', 'a[role="link"]', (link, e) => { if (e.key === 'Enter') link.click(); });

      // ── Home's widgets (HomeWidgets.svelte, HomeWidget.svelte, HomeMenu.svelte) ──
      // st.home is what one has changed, as settings.homeWidgets is: { id, x, gap, w, h, hidden, analog, month }.
      // Tiles go below what is above them in their columns, so an order and a column say where each of them is

      const STEPS = 8, GAP = 10, HIGH = 69, HOME = ['greeting', 'composer', 'activity'];
      const WIDGETS = { greeting: 'Greeting', activity: 'Activity', tasks: 'Tasks', calendar: 'Calendar', waiting: 'Waiting for you', automation: 'Automation', note: 'Note', clock: 'Clock', usage: 'Usage', themes: 'Themes' };
      const kindOf = (id) => id.split(':')[0], about = (id) => id.slice(kindOf(id).length + 1);
      const canHave = (id) => ({ tasks: T.has('Tasks'), calendar: T.has('Calendar'), automation: T.has('Automations'), note: T.has('Notes'), usage: !!T.usage, themes: !!T.themes && T.themes.on(), artifact: !!T.artifactFrame && T.has('Artifacts') })[kindOf(id)] ?? true;
      const homeNow = () => { const lacks = (...ids) => ids.filter((id) => !st.home.some((it) => it.id === id)).map((id) => ({ id })); return [...lacks('greeting', 'composer'), ...st.home, ...lacks('activity')]; };
      const sized = (it) => ({ ...it, w: it.w ?? (HOME.includes(it.id) || it.id === 'themes' ? STEPS : { clock: 2, calendar: 6 }[kindOf(it.id)] ?? 4), h: it.h ?? (['activity', 'themes'].includes(it.id) ? 3 : 2) });
      const fitsText = (id) => id === 'greeting' || id === 'composer';
      const heightOf = (h) => h * (HIGH + GAP) - GAP;
      const rowsIn = (it) => Math.max(1, Math.round((heightOf(it.h) / parseFloat(getComputedStyle(document.documentElement).fontSize) - 2.75) / 1.6875));
      const shareColumns = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w;
      const bottomOf = (tiles, x, w) => tiles.filter((tile) => shareColumns(tile, { x, w })).reduce((y, tile) => Math.max(y, tile.y + tile.height + GAP), 0);
      let editing = false, steps = STEPS, unit = 1, step = 0, places = new Map(), widgets = [], dragged = '', resizing = '', clock = 0;
      const grid = () => chat.list.querySelector('[data-widgets]');
      const spanOf = (it) => Math.min(Math.ceil(it.w / unit) * unit, steps);

      function layWidgets() {
        const box = grid();
        clearTimeout(clock);
        if (!box || !box.clientWidth) return;
        steps = box.clientWidth < 512 ? STEPS / 2 : STEPS;
        // A narrow pane only has room for halves
        unit = steps < STEPS ? steps / 2 : 1;
        step = (box.clientWidth - GAP * (steps - 1)) / steps + GAP;
        box.style.gridTemplateColumns = `repeat(${steps}, minmax(0, 1fr))`;
        widgets = homeNow().filter((it) => !it.hidden && canHave(it.id)).map(sized);
        const tileOf = (id) => box.querySelector(`[data-id="${CSS.escape(id)}"]`);
        [...box.children].forEach((tile) => { const on = widgets.some((it) => it.id === tile.dataset.id); if (HOME.includes(tile.dataset.id)) tile.hidden = !on; else if (!on) tile.remove(); });
        widgets.forEach((it) => { if (!tileOf(it.id)) box.append(T.el(html`<div role="listitem" data-id="${it.id}" class="relative transition-opacity"><div class="group/widget relative h-full w-full"><div class="h-full w-full ${kindOf(it.id) === 'artifact' && 'overflow-hidden'}" data-inner></div></div></div>`)); });
        // What a tile holds comes first, since the greeting's and the message box's say how high they are
        widgets.forEach((it) => drawWidget(tileOf(it.id), it));
        places = widgets.reduce((placed, it) => {
          const w = spanOf(it), content = fitsText(it.id) ? Math.ceil(tileOf(it.id).querySelector('[data-fits]').getBoundingClientRect().height) : 0;
          const height = it.id === 'greeting' && w < steps ? heightOf(Math.max(1, Math.ceil((content + GAP) / (HIGH + GAP)))) : fitsText(it.id) ? content : heightOf(it.h);
          const highest = (x) => bottomOf([...placed.values()], x, w);
          const x = it.x === undefined || steps < STEPS ? Array.from({ length: steps - w + 1 }, (_, i) => i).reduce((best, i) => (highest(i) < highest(best) ? i : best)) : Math.min(it.x, steps - w);
          const gap = steps < STEPS ? 0 : it.gap ?? 0;
          return placed.set(it.id, { x, y: highest(x) + gap * (HIGH + GAP), w, height, gap });
        }, new Map());
        widgets.forEach((it) => {
          const { x, y, w, height } = places.get(it.id), tile = tileOf(it.id);
          Object.assign(tile.style, { zIndex: it.id === 'composer' ? 0 : 1, marginBottom: GAP + 'px', gridColumn: `${x + 1} / span ${w}`, gridRow: `${y + 1} / span ${height + GAP}` });
          tile.classList.toggle('opacity-40', dragged === it.id);
          drawKnobs(tile, it);
        });
        if (widgets.some((it) => kindOf(it.id) === 'clock')) clock = setTimeout(layWidgets, 60000 - Date.now() % 60000);
      }
      const homeSize = new ResizeObserver(() => layWidgets());
      let measured = [];
      function watchHome() {
        const now = grid() ? [grid(), ...grid().querySelectorAll('[data-fits]')] : [];
        if (now.length === measured.length && now.every((one, i) => one === measured[i])) return;
        homeSize.disconnect();
        measured = now;
        now.forEach((one) => homeSize.observe(one));
      }

      // The grip for moving and the menu, the frame, and the corner for its size
      function drawKnobs(tile, it) {
        const inner = tile.querySelector('[data-inner]');
        inner.inert = editing;
        if (!editing) { tile.querySelectorAll('[data-knob]').forEach((one) => one.remove()); return; }
        if (tile.querySelector('[data-knob]')) return;
        const keep = it.id === 'composer', name = kindOf(it.id) === 'artifact' ? T.library.find(about(it.id))?.title || 'Artifact' : WIDGETS[kindOf(it.id)], tip = keep ? 'Drag to move' : 'Drag to move · Click for options';
        tile.append(...[
          html`<div data-knob class="absolute top-0 left-1/2 -translate-x-1/2"><button type="button" draggable="true" data-grip class="group/grip flex h-3 w-12 cursor-grab items-center justify-center active:cursor-grabbing" aria-label="${keep ? tip : 'Options for ' + name}" data-tip="${tip}"><span class="h-[2px] w-6 rounded-full bg-base-900/15 transition-colors group-hover/grip:bg-base-900/35 group-aria-expanded/grip:bg-base-900/35 dark:bg-base-0/20 dark:group-hover/grip:bg-base-0/40 dark:group-aria-expanded/grip:bg-base-0/40"></span></button></div>`,
          html`<div data-knob class="pointer-events-none absolute inset-0 rounded-2xl border border-base-100/50 dark:border-base-800/40"></div>`,
          html`<button type="button" data-knob data-resize class="absolute end-0 bottom-0 flex size-5 touch-none items-end justify-end p-1.5 text-base-300 transition hover:text-base-500 dark:text-base-600 dark:hover:text-base-400 ${fitsText(it.id) ? 'cursor-ew-resize' : 'cursor-nwse-resize'}" aria-label="Resize" aria-keyshortcuts="ArrowLeft ArrowRight${!fitsText(it.id) && ' ArrowUp ArrowDown'}"><span class="size-2 shrink-0 rounded-ee-[0.5rem] border-e-[1.5px] border-b-[1.5px] border-current"></span></button>`,
        ].map(T.el));
      }

      const MUTED = 'text-base-400 dark:text-base-500', LINE_ON_HOME = 'h-[1.6875rem]';
      const tileOf = (title, link, aside, content) => html`<section class="flex h-full flex-col overflow-hidden px-5 py-2.5 text-start text-[0.8125rem]"><h3 class="mb-1 flex h-5 shrink-0 items-center justify-between gap-3 text-xs ${MUTED}">${link ? html`<a role="link" tabindex="0" dir="auto" ${link} class="cursor-pointer truncate hover:text-base-600 dark:hover:text-base-300">${title}</a>` : html`<span class="truncate">${title}</span>`}<span class="shrink-0 tabular-nums">${aside}</span></h3><div class="min-h-0 flex-1 overflow-hidden">${content}</div></section>`;
      const nothing = (text) => html`<p class="${MUTED}">${text}</p>`;
      const daysOn = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
      const say = (date, how) => date.toLocaleString('en-US', how);
      // The status sign of a task as tasks.js draws it
      const taskSign = (t) => T.tasks.overview(t.folder).map((row) => T.el(row)).find((row) => row.dataset.openTask === t.id)?.querySelector('svg')?.outerHTML || '';
      // What is still to come, with repeated events on each of their days
      function nextEvents() {
        const { events = [], calendars = [] } = T.stored('calendar'), today = daysOn(new Date(), 0), found = [];
        const on = { daily: () => true, weekdays: (d) => d.getDay() % 6 > 0, weekly: (d, s) => d.getDay() === s.getDay(), monthly: (d, s) => d.getDate() === s.getDate(), yearly: (d, s) => d.getDate() === s.getDate() && d.getMonth() === s.getMonth() };
        events.forEach((it) => {
          const start = new Date(it.start), color = it.color || calendars.find((c) => c.id === it.calendar)?.color || '#3b82f6', long = it.end - it.start;
          for (let n = 0; n < 35; n++) {
            const day = daysOn(today, n);
            if (it.repeat ? !on[it.repeat]?.(day, start) || day < daysOn(start, 0) : n || start > daysOn(today, 35)) continue;
            const at = it.repeat ? new Date(day).setHours(start.getHours(), start.getMinutes()) : it.start;
            if (it.allDay ? at + long >= +today : at + long > Date.now()) found.push({ title: it.title, at, color, allDay: it.allDay });
          }
        });
        return found.sort((a, b) => a.at - b.at);
      }
      const DRAW = {
        tasks(it) {
          const all = (T.stored('tasks').list || []).filter((t) => t.for === T.me && !['done', 'canceled'].includes(t.status) && T.stored('places:folders').list.some((f) => f.id === t.folder)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
          const late = (t) => t.due && t.due < new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
          return tileOf('Tasks', html`data-page="tasks"`, all.length || '', all.length ? all.slice(0, rowsIn(it)).map((t) => html`<div class="flex ${LINE_ON_HOME} items-center gap-2 cursor-pointer" data-open-task="${t.id}" role="button" tabindex="0"><span class="flex size-4 shrink-0 items-center justify-center">${T.raw(taskSign(t))}</span><span dir="auto" class="min-w-0 flex-1 truncate">${t.title}</span>${t.due && html`<span class="flex shrink-0 items-center gap-1.5 text-xs tabular-nums text-base-500 dark:text-base-400">${T.icon('task:due', `size-3.5 ${late(t) && 'text-red-500'}`)}${say(new Date(t.due + 'T00:00'), { month: 'short', day: 'numeric' })}</span>`}</div>`) : nothing('No open tasks'));
        },
        calendar(it) {
          const today = daysOn(new Date(), 0), list = nextEvents(), first = new Date(today.getFullYear(), today.getMonth(), 1), last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
          const days = Array.from({ length: Math.ceil((first.getDay() + last.getDate()) / 7) * 7 }, (_, n) => daysOn(first, n - first.getDay()));
          const when = (e) => (e.at >= +daysOn(today, 7) ? say(new Date(e.at), { month: 'short', day: 'numeric' }) : e.at >= +daysOn(today, 1) ? say(new Date(e.at), { weekday: 'short' }) : e.allDay ? 'All day' : say(new Date(e.at), { hour: 'numeric', minute: '2-digit' }));
          return tileOf('Calendar', html`data-page="calendar"`, say(today, { weekday: 'short', month: 'short', day: 'numeric' }), html`<div class="flex h-full gap-4"><div class="grid min-w-0 flex-1 grid-cols-[auto_auto_minmax(0,1fr)] content-start gap-x-2.5 overflow-hidden">${list.length ? list.slice(0, rowsIn(it)).map((e) => html`<a role="link" tabindex="0" data-page="calendar" class="col-span-3 grid ${LINE_ON_HOME} cursor-pointer grid-cols-subgrid items-center"><span class="text-xs whitespace-nowrap tabular-nums ${MUTED}">${when(e)}</span><span class="h-4 w-0.5 rounded-full" style="background: ${e.color}"></span><span dir="auto" class="truncate">${e.title}</span></a>`) : html`<p class="col-span-3 ${MUTED}">No upcoming events</p>`}</div>
            ${spanOf(it) >= STEPS / 2 && it.month !== false && html`<a role="link" tabindex="0" data-page="calendar" aria-label="${say(today, { month: 'long', year: 'numeric' })}" class="grid shrink-0 cursor-pointer grid-cols-7 text-center text-[0.625rem] leading-none h-full max-h-32 w-[8.25rem]" style="grid-auto-rows: minmax(0, 1fr)">${days.slice(0, 7).map((d) => html`<span class="self-center ${MUTED}">${say(d, { weekday: 'narrow' })}</span>`)}${days.map((d) => html`<span class="flex items-center justify-center"><span class="flex size-4 items-center justify-center rounded-full ${+d === +today ? 'bg-blue-500 text-white' : d.getMonth() !== today.getMonth() && 'text-base-300 dark:text-base-600'}">${d.getDate()}</span></span>`)}</a>`}</div>`);
        },
        // No chat of the mock ever waits for an answer or an approval
        waiting: () => tileOf('Waiting for you', null, '', nothing('Nothing is waiting')),
        automation(it) {
          const a = (T.stored('automations').list || []).find((one) => one.id === about(it.id)), run = a && a.runs[0];
          if (!a) return tileOf('', null, '', nothing('Unavailable'));
          const page = run && run.chat ? T.el(html`<div>${T.raw(chat.html(run.chat) || '')}</div>`) : null, said = page && [...page.querySelectorAll('.chat-assistant .msg-text')].pop();
          return tileOf(a.name, run && run.chat ? html`data-chat="${run.chat}"` : html`data-page="automations"`, run ? ageOf(run.at) : '', !run ? nothing('Not run yet') : !run.ok ? nothing('The last run failed') : html`<div class="home-text">${T.raw(said ? said.innerHTML : '')}</div>`);
        },
        note(it) {
          const note = T.library.find(about(it.id));
          return note ? tileOf(note.title || 'Untitled', html`data-page="library" data-own="${note.id}" data-params="${JSON.stringify({ note: note.id })}"`, '', html`<div class="relative h-full overflow-y-auto scrollbar-none"><div dir="auto" class="input-prose-sm text-[0.8125rem]!"><div class="tiptap ProseMirror">${T.raw(note.body)}</div></div></div>`) : tileOf('', null, '', nothing('Unavailable'));
        },
        clock(it) {
          const id = about(it.id), local = id === 'local', zone = local ? Intl.DateTimeFormat().resolvedOptions().timeZone : id, now = new Date(), there = new Date(now.toLocaleString('en-US', { timeZone: zone }));
          const ahead = Math.round((there - new Date(now.toLocaleString('en-US'))) / 9e5) / 4, name = local ? 'Local time' : cityOf(id), time = say(now, { timeZone: zone, hour: 'numeric', minute: '2-digit' }), date = say(now, { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' });
          const far = local ? '' : !ahead ? 'Same time as you' : ahead > 0 ? `${ahead}h ahead` : `${-ahead}h behind`, w = spanOf(it), h = it.h, large = w > 1 && h > 1, night = there.getHours() < 6 || there.getHours() >= 18;
          const mark = (angle, length, cls) => `<line x1="50" y1="4" x2="50" y2="${4 + length}" transform="rotate(${angle} 50 50)" class="stroke-current ${cls}"></line>`, hand = (angle, length, width) => `<line x1="50" y1="50" x2="50" y2="${50 - length}" stroke-width="${width}" stroke-linecap="round" transform="rotate(${angle} 50 50)" class="stroke-current"></line>`;
          const face = () => T.raw(`<svg viewBox="0 0 100 100" class="block h-full w-full ${night ? 'text-white' : 'text-black'}" role="img" aria-label="${time}"><circle cx="50" cy="50" r="49.5" class="${night ? 'fill-base-900 dark:fill-base-800' : 'fill-white stroke-base-200 dark:stroke-none'}"></circle>`
            + (w === 1 && h === 1 ? Array.from({ length: 12 }, (_, i) => mark(i * 30, i % 3 ? 5 : 8, 'stroke-[2.5]')).join('') : (large ? Array.from({ length: 60 }, (_, i) => mark(i * 6, i % 5 ? 1.5 : 3, 'stroke-1 opacity-50')).join('') : '') + Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6, r = large ? 36 : 39.5; return `<text x="${50 + r * Math.sin(a)}" y="${50 - r * Math.cos(a)}" text-anchor="middle" dominant-baseline="central" class="fill-current font-semibold ${large ? 'text-[11px]' : 'text-[13.5px]'}">${i + 1}</text>`; }).join(''))
            + hand(there.getHours() % 12 * 30 + there.getMinutes() / 2, 26, large ? 3.5 : 5) + hand(there.getMinutes() * 6, 42, large ? 2.5 : 3.5)
            + `<circle cx="50" cy="50" r="${large ? 3.25 : 4}" class="fill-current"></circle><g class="clock-second fill-amber-500 stroke-amber-500 motion-reduce:hidden" style="animation-delay: -${Date.now() % 60000 / 1000}s"><line x1="50" y1="59" x2="50" y2="5" stroke-width="${large ? 1 : 1.75}"></line><circle cx="50" cy="50" r="${large ? 1.5 : 2}"></circle></g></svg>`);
          const text = !it.analog ? w === 1
            ? html`<div class="flex h-full flex-col items-center justify-center px-1"><h3 class="max-w-full truncate text-[0.625rem] leading-4 ${MUTED}">${name}</h3><div class="text-sm whitespace-nowrap tabular-nums">${time}</div></div>`
            : html`<div class="px-5 py-2.5"><h3 class="truncate text-xs ${MUTED} ${h > 1 ? 'mb-1 leading-5' : 'leading-4'}">${name}</h3><div class="text-2xl whitespace-nowrap tabular-nums">${time}</div>${h > 1 && html`<p class="mt-1 text-xs ${MUTED}">${date}<br>${far}</p>`}</div>`
            : w > h ? html`<div class="flex h-full items-center ps-5 pe-1 ${large ? 'gap-4 py-5' : 'gap-3 py-2'}"><div class="aspect-square h-full shrink-0">${face()}</div><div class="min-w-0 text-xs ${MUTED}"><h3 class="truncate text-base-800 dark:text-base-200 ${large && 'mb-0.5 text-sm'}">${name}</h3>${(h > 1 || local) && html`<p class="truncate">${date}</p>`}${far && html`<p class="truncate">${far}</p>`}</div></div>`
              : html`<div class="flex h-full flex-col items-center gap-1 ${w > 1 ? 'px-5 py-2.5' : 'px-1 py-1'}"><div class="min-h-0 w-full flex-1">${face()}</div><h3 class="max-w-full truncate ${w > 1 ? 'text-xs' : 'text-[0.625rem] leading-3'} ${MUTED}">${name}</h3></div>`;
          return html`<section class="h-full overflow-hidden text-start" title="${[name, time, date, far].filter(Boolean).join(', ')}">${text}</section>`;
        },
        usage(it, tile) {
          const { days, streak } = T.usage(), today = days[days.length - 1], width = tile.clientWidth - 40, weeks = Math.max(1, Math.floor((width + 4) / 12)), some = days.slice(-weeks * 7);
          // UsageHeatmap.svelte: a color for each model, by the first letter of its id
          const HUES = ['green', 'blue', 'purple', 'orange', 'rose', 'yellow', 'cyan', 'red', ''], SHADES = { cyan: ['bg-cyan-100 dark:bg-cyan-900/40', 'bg-cyan-300 dark:bg-cyan-700/60', 'bg-cyan-500 dark:bg-cyan-600/80', 'bg-cyan-700 dark:bg-cyan-500'], purple: ['bg-purple-100 dark:bg-purple-900/40', 'bg-purple-300 dark:bg-purple-700/60', 'bg-purple-500 dark:bg-purple-600/80', 'bg-purple-700 dark:bg-purple-500'], blue: ['bg-blue-100 dark:bg-blue-900/40', 'bg-blue-300 dark:bg-blue-700/60', 'bg-blue-500 dark:bg-blue-600/80', 'bg-blue-700 dark:bg-blue-500'], '': ['bg-base-200 dark:bg-base-850', 'bg-base-500 dark:bg-base-700', 'bg-base-700 dark:bg-base-500', 'bg-base-850 dark:bg-base-200'] };
          const shade = (d) => { const n = d.messages, top = Object.entries(d.models).sort((a, b) => b[1] - a[1])[0]; if (!n) return 'bg-base-100 dark:bg-base-800'; return (SHADES[HUES[({ 'Preview Model': 'preview', 'Reasoning Model': 'reasoning' }[top[0]] || top[0]).toLowerCase().charCodeAt(0) % 97 % 9]] || SHADES.cyan)[n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0]; };
          return html`<button type="button" class="flex h-full w-full flex-col overflow-hidden px-5 py-2.5 text-start" aria-label="Usage" data-usage><span class="mb-1 flex h-5 w-full shrink-0 items-center justify-between gap-3 text-xs"><span class="truncate">${short(today.tokens)} tokens today</span><span class="shrink-0 ${MUTED}">${streak} day streak</span></span><span class="w-full min-w-0 overflow-hidden"><span class="mx-auto grid grid-flow-col" style="width: min(100%, ${weeks * 14 - 4}px); gap: 4px; aspect-ratio: ${weeks} / 7; grid-template-columns: repeat(${weeks}, minmax(0, 1fr)); grid-template-rows: repeat(7, minmax(0, 1fr))">${some.map((d) => html`<span class="h-full w-full rounded-[0.125rem] ${shade(d)}"></span>`)}</span></span></button>`;
        },
      };
      function drawWidget(tile, it) {
        const kind = kindOf(it.id), inner = tile.querySelector('[data-inner]');
        if (fitsText(it.id)) return;
        if (kind === 'activity') { if (resizing !== it.id && tile.dataset.rows !== String(rowsIn(it))) { tile.dataset.rows = rowsIn(it); drawActivity(); } return; }
        // Drawing a page again would load it again
        if (kind === 'artifact') { if (!inner.firstChild) { const page = T.library.find(about(it.id)); if (page) inner.append(T.artifactFrame(page)); else T.fill(inner, html`<div class="flex h-full items-center justify-center p-3 text-center text-xs text-base-400">Unavailable</div>`); } return; }
        if (kind === 'themes') { if (!inner.firstChild) inner.append(T.themes.widget()); return; }
        T.fill(inner, DRAW[kind](it, tile));
      }

      // Every tile kept in the column it is in now, in an order that stacks well where there is less room
      const saveHome = (next) => { st.home = next; layWidgets(); T.save(); };
      function keepPlaces() {
        const all = homeNow();
        if (steps < STEPS) return all;
        const left = [...places].map(([id, place]) => ({ id, ...place })).sort((a, b) => a.x - b.x), shown = [];
        while (left.length) {
          const [{ id, x }] = left.splice(left.findIndex((tile) => !left.some((other) => other.y < tile.y && shareColumns(other, tile))), 1);
          shown.push({ ...all.find((it) => it.id === id), x });
        }
        return all.map((it) => (places.has(it.id) ? shown.shift() : it));
      }
      let started = [], startedTop = 0;
      T.on(chat.list, 'dragstart', '[data-grip]', (grip, e) => {
        const tile = grip.closest('[data-id]');
        e.stopPropagation();
        e.dataTransfer.setData('application/x-home-widget', tile.dataset.id);
        e.dataTransfer.setDragImage(tile, tile.offsetWidth / 2, 10);
        startedTop = grid().getBoundingClientRect().top + chat.list.scrollTop;
        started = [...places].map(([id, place]) => ({ id, ...place })).sort((a, b) => a.y - b.y || a.x - b.x);
        dragged = tile.dataset.id;
        st.home = keepPlaces();
        setTimeout(layWidgets);
      });
      chat.list.addEventListener('dragover', (e) => {
        const from = dragged && started.find(({ id }) => id === dragged);
        if (!from || !grid()) return;
        e.preventDefault();
        const { w, height } = from, wide = w * step - GAP;
        // The mouse holds the tile by the middle of its top
        const x = Math.max(0, Math.min(Math.round((e.clientX - wide / 2 - grid().getBoundingClientRect().left) / step / unit) * unit, steps - w)), y = e.clientY + chat.list.scrollTop - startedTop;
        const others = started.filter((tile) => tile !== from), shares = (tile, at) => shareColumns(tile, { x: at, w }), above = (tile) => shares(tile, x) && tile.y + tile.height / 2 < y;
        const index = others.findLastIndex(above) + 1, below = others.slice(index).find((tile) => shares(tile, x)), all = homeNow(), placed = [];
        const next = [...others.slice(0, index), { ...from, x }, ...others.slice(index)].map((tile) => {
          const it = all.find(({ id }) => id === tile.id);
          if (steps < STEPS) return it;
          const bottom = bottomOf(placed, tile.x, tile.w), rowsTo = (to) => Math.max(0, (to - bottom) / (HIGH + GAP));
          let gap = Math.round(rowsTo(tile.y));
          if (tile.id === from.id) gap = Math.min(Math.round(rowsTo(y)), below ? Math.floor(rowsTo(below.y - height - GAP)) : Infinity);
          // One it was moved past takes the room it left
          else if (tile.y > from.y && above(tile) && shares(tile, from.x)) gap = tile.gap;
          placed.push({ ...tile, y: bottom + gap * (HIGH + GAP) });
          return { ...it, x: tile.x, gap };
        });
        if (next.every((it, i) => it.id === widgets[i]?.id && it.x === widgets[i].x && it.gap === widgets[i].gap)) return;
        const ids = new Set(next.map((it) => it.id));
        st.home = all.map((it) => (ids.has(it.id) ? next.shift() : it));
        layWidgets();
      });
      chat.list.addEventListener('drop', (e) => { if (dragged) e.preventDefault(); });
      T.on(chat.list, 'dragend', '[data-grip]', () => { dragged = ''; saveHome(keepPlaces()); });

      function resized(it, w, h) {
        const least = kindOf(it.id) === 'clock' ? 1 : 2, narrow = HOME.includes(it.id) ? STEPS / 2 : least;
        const span = Math.max(narrow, Math.min(Math.round(w / unit) * unit, steps < STEPS ? steps : STEPS - (it.x ?? 0))), shown = spanOf({ ...it, w: span });
        const size = { w: shown === spanOf(it) ? it.w : shown, ...(!fitsText(it.id) && { h: Math.max(least, Math.min(Math.round(h), STEPS)) }) };
        return homeNow().map((one) => (one.id === it.id ? { ...one, ...size } : one));
      }
      T.on(chat.list, 'pointerdown', '[data-resize]', (handle, e) => {
        if (e.button) return;
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);
        const tile = handle.closest('[data-id]'), id = tile.dataset.id, wide = tile.offsetWidth, high = tile.offsetHeight;
        resizing = id;
        st.home = keepPlaces();
        const start = sized(st.home.find((it) => it.id === id));
        const move = (ev) => { st.home = resized(start, (wide + GAP + ev.clientX - e.clientX) / step, (high + GAP + ev.clientY - e.clientY) / (HIGH + GAP)); layWidgets(); };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('lostpointercapture', () => { handle.removeEventListener('pointermove', move); resizing = ''; layWidgets(); saveHome(keepPlaces()); }, { once: true });
      });
      T.on(chat.list, 'keydown', '[data-resize]', (handle, e) => {
        const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || [], it = widgets.find((one) => one.id === handle.closest('[data-id]').dataset.id);
        if (x === undefined) return;
        e.preventDefault();
        saveHome(resized(it, spanOf(it) + x * unit, it.h + y));
      });
      const change = (id, more) => saveHome(homeNow().map((it) => (it.id === id ? { ...it, ...more } : it)));
      T.on(chat.list, 'click', '[data-grip]', (grip) => {
        const id = grip.closest('[data-id]').dataset.id, it = widgets.find((one) => one.id === id);
        if (id === 'composer') return;
        T.menu(grip, [
          ...(kindOf(id) === 'clock' ? [['Digital', false], ['Analog', true]].map(([label, analog]) => ({ label, on: !!it.analog === analog, run: () => change(id, { analog }) })).concat('-') : []),
          ...(id === 'calendar' && spanOf(it) >= STEPS / 2 ? [{ label: 'Month', on: it.month !== false, run: () => change(id, { month: it.month === false }) }, '-'] : []),
          { label: 'Remove from Home', run: () => (HOME.includes(id) ? change(id, { hidden: true }) : saveHome(homeNow().filter((one) => one.id !== id))) },
        ], { align: 'start', cls: 'w-40' });
      });
      T.on(chat.list, 'click', '[data-usage]', () => T.settings('Usage'));

      const cityOf = (zone) => zone.split('/').pop().replace(/_/g, ' ');
      const PICKERS = {
        automation: ['Search automations', () => T.stored('automations').list.filter((a) => a.type === 'prompt' && !a.to.channel).map((a) => [a.id, a.name])],
        note: ['Search notes', () => [...T.stored('library').notes].sort((a, b) => b.at - a.at).map((note) => [note.id, note.title || 'Untitled'])],
        clock: ['Search cities', () => [['local', 'Current location'], ...(Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['Europe/London']).filter((zone) => zone.includes('/')).map((zone) => [zone, cityOf(zone)]).sort((a, b) => a[1].localeCompare(b[1]))]],
      };
      const ON_HOME = 'flex h-[1.6875rem] w-full items-center gap-2 rounded-xl px-2 text-start text-[0.8125rem] hover:bg-base-50/60 dark:hover:bg-base-800/60';
      function addWidget(id) {
        // To put it where it should go
        editing = true;
        const all = homeNow(), last = all.findLastIndex((it) => it.id !== 'activity');
        saveHome(HOME.includes(id) ? all.map((it) => (it.id === id ? { ...it, hidden: false } : it)) : [...all.slice(0, last + 1), { id }, ...all.slice(last + 1)]);
        drawPencil();
      }
      function pickWidget(button, kind) {
        const [hint, list] = PICKERS[kind], all = list().filter(([id]) => !homeNow().some((it) => it.id === `${kind}:${id}`));
        T.popup(button, (box) => {
          T.fill(box, html`<div class="mx-2 flex h-7 items-center gap-2">${T.icon('search', 'size-3.5 shrink-0 text-base-300 dark:text-base-600')}<input class="min-w-0 flex-1 bg-transparent text-[0.8125rem] outline-hidden placeholder:text-base-300 dark:placeholder:text-base-600" aria-label="${hint}" placeholder="${hint}" autocomplete="off"></div><div role="menu" class="max-h-56 overflow-y-auto scrollbar-thin" data-found></div>`);
          const field = box.querySelector('input'), found = box.querySelector('[data-found]');
          const draw = () => { const some = all.filter(([, name]) => has(name, field.value)).slice(0, 60); T.fill(found, some.length ? some.map(([id, name]) => html`<button type="button" role="menuitem" class="${ON_HOME}" data-add="${kind}:${id}"><span class="truncate" dir="auto">${name}</span></button>`) : html`<p class="px-2 py-1 text-[0.8125rem] ${MUTED}">No results found</p>`); };
          field.addEventListener('input', draw);
          draw();
          field.focus();
          T.on(box, 'click', '[data-add]', (hit) => { T.closeMenu(); addWidget(hit.dataset.add); });
        }, { align: 'end', side: 'top', cls: 'w-60 p-0.5' });
      }
      function homeMenu(button) {
        const now = homeNow(), here = (id) => now.some((it) => it.id === id && !it.hidden);
        const artifacts = canHave('artifact') ? (T.stored('library').artifacts || []).filter((it) => !here('artifact:' + it.id)) : [];
        T.menu(button, [
          { label: 'Edit layout', run() { editing = true; layWidgets(); drawPencil(); } },
          { label: 'Add widget', sub: [
            { find: 'Search widgets' },
            ...Object.keys(WIDGETS).filter((id) => canHave(id) && !here(id)).map((id) => ({ label: WIDGETS[id], run: () => { if (PICKERS[id]) setTimeout(() => pickWidget(button, id)); else addWidget(id); } })),
            ...(artifacts.length ? ['-', ...artifacts.map((it) => ({ label: it.title, run: () => addWidget('artifact:' + it.id) }))] : []),
            ...(T.has('Artifacts') ? ['-', { label: 'Ask a model for a new one', run: () => main.setText('Make a widget for my Home that shows ') }] : []),
          ] },
          ...(st.home.length ? ['-', { label: 'Reset to Defaults', run() {
            const reset = () => { saveHome([]); };
            if (st.home.some((it) => !HOME.includes(it.id))) T.confirm('Reset Home?', 'The widgets you added will be removed from Home. What they show is kept.', reset, null, 'Reset'); else reset();
          } }] : []),
        ], { align: 'end', side: 'top', cls: 'w-48' });
      }
      function drawPencil() {
        const box = chat.list.querySelector('[data-home="menu"]');
        if (!box) return;
        const label = editing ? 'Done' : 'Edit Home';
        T.fill(box, !document.body.classList.contains('temp-chat') && html`<button type="button" class="flex size-7 items-center justify-center rounded-full transition text-base-300 hover:text-base-700 aria-expanded:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="${label}" data-tip="${label}" data-edit-home>${editing ? T.icon('check', 'size-3.5') : icon('new-chat', 'size-3.5')}</button>`);
      }
      function doneEditing() { editing = false; layWidgets(); drawPencil(); }
      T.on(chat.list, 'click', '[data-edit-home]', (button) => { if (editing) doneEditing(); else homeMenu(button); });
      window.addEventListener('keydown', (e) => { if (editing && grid() && e.key === 'Escape' && !document.querySelector('.tdp-menu:not([hidden]), .modal, .confirm-panel')) { e.preventDefault(); e.stopImmediatePropagation(); doneEditing(); } }, true);
      ['tdp:tasks', 'tdp:features', 'tdp:functions'].forEach((type) => window.addEventListener(type, () => layWidgets()));

      // ── Dropping (FilesOverlay.svelte): files anywhere on a chat, what comes from the sidebar only on its box ──

      const SHADE = 'pointer-events-none absolute inset-0 z-50 bg-base-1000/[0.02] dark:bg-base-0/[0.02]';
      let cover = null, leaving = 0;
      // T.cover({ left, top, right, bottom }, 'box-upload-tray', 'Drop to upload') lies over that place until T.cover()
      T.cover = (at, sign, text) => {
        clearTimeout(leaving);
        if (cover && at && cover.text === text) { place(); return; }
        if (cover) cover.el.remove();
        cover = at && { text, el: T.el(html`<div class="owui drop-cover"><div class="${SHADE}" role="status" aria-label="Drag and Drop Container"><div class="absolute left-1/2 top-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-base-0/95 px-2.5 py-1.5 text-xs text-base-600 shadow-sm ring-1 ring-base-1000/5 dark:bg-base-850/95 dark:text-base-300 dark:ring-base-0/10">${T.icon(sign, 'size-3.5 shrink-0')}<span class="truncate">${text}</span></div></div></div>`) };
        if (cover) { document.body.append(cover.el); place(); }
        function place() { Object.assign(cover.el.style, { left: at.left + 'px', top: at.top + 'px', width: at.right - at.left + 'px', height: at.bottom - at.top + 'px' }); }
      };
      const around = (...els) => { const all = els.map((one) => one.getBoundingClientRect()); return { left: Math.min(...all.map((b) => b.left)), top: Math.min(...all.map((b) => b.top)), right: Math.max(...all.map((b) => b.right)), bottom: Math.max(...all.map((b) => b.bottom)) }; };
      function dropBox(e) {
        const at = e.target.closest ? e.target : e.target.parentElement, types = e.dataTransfer ? e.dataTransfer.types : [], files = types.includes('Files');
        const shows = files || types.includes('application/x-open-webui-drag');
        if (!at || (!shows && !(T.drag.now && T.drag.now.type === 'model')) || at.closest('[data-file-drop-target]')) return null;
        const box = boxes.find((one) => one.root.getClientRects().length && (one.root.contains(at) || (files && one.place.list.contains(at))));
        return box && (files || at.closest('[data-composer-id]')) ? { box, shows } : null;
      }
      // Chrome says dragover from the second move over an element on. A quick drop comes before that
      ['dragenter', 'dragover'].forEach((type) => document.addEventListener(type, (e) => {
        if (T.drag.aside) return;
        const hit = !e.defaultPrevented && dropBox(e);
        if (hit) e.preventDefault();
        T.cover(hit && hit.shows ? around(hit.box.root, hit.box.place.list) : null, 'box-upload-tray', 'Drop to upload');
      }));
      document.addEventListener('drop', (e) => {
        T.cover();
        const hit = !T.drag.aside && !e.defaultPrevented && dropBox(e);
        if (!hit) return;
        e.preventDefault();
        if (e.dataTransfer.files.length) { hit.box.take(e.dataTransfer.files).then(hit.box.focus); return; }
        let it = null;
        try { it = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (error) {}
        if (it) hit.box.land(it);
      });
      // Out of the window. Firefox has no relatedTarget between two elements either, so the next dragover may take it back
      document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) { clearTimeout(leaving); leaving = setTimeout(T.cover, 400); } });
      window.addEventListener('tdp:dragend', () => T.cover());

      // ── A small chat beside the main one ──

      T.page('side-chat', {
        title: 'New Chat 1', icon: 'chat',
        draw(view, params, tab) {
          if (params.key && !chat.title(params.key)) delete params.key;
          T.fill(view, html`<div class="flex h-full min-h-0 flex-col"><div id="note-messages-side" class="side-list @container flex-1 min-h-0 overflow-y-auto scrollbar-thin py-2"></div><div class="side-box shrink-0"></div></div>`);
          const list = view.querySelector('.side-list');
          if (params.key) list.innerHTML = chat.html(params.key);
          else T.fill(list, html`<div class="flex min-h-full flex-1 items-center justify-center px-6"><div class="max-w-56 text-center"><div class="text-sm font-normal text-base-600 dark:text-base-300">New Chat</div><div class="mt-1.5 text-xs leading-relaxed text-base-400 dark:text-base-500">Messages are saved to your chats.</div></div></div>`);
          const box = T.messageBox(view.querySelector('.side-box'), 'note-chat-input-side', {
            side: true, list, key: () => params.key, draft: () => 'side',
            beside: () => !params.alone && besideSide(), alone() { params.alone = true; },
            send(text, opts = {}) {
              if (!params.key) {
                params.key = chat.start(text || opts.title);
                if (opts.folder) T.toFolder(opts.folder, params.key, text);
                list.innerHTML = '';
                T.title(chat.title(params.key), tab);
              }
              chat.answer(text, { ...opts, list, key: params.key });
            },
          });
          T.on(list, 'click', '.followup', (hit) => follow(box, hit));
          list.scrollTop = list.scrollHeight;
          return params.key ? chat.title(params.key) : 'New Chat 1';
        },
      });

      // ── A follow-up question: into the box, or right into the chat. Below an earlier reply it starts another branch ──

      function follow(box, hit) {
        const { list } = box.place, question = (hit.dataset.tip || hit.textContent).trim(), next = hit.closest('.message-listitem').nextElementSibling;
        if (chat.busy(list)) return;
        if (pref('Chat/Insert Follow-Up Prompt to Input', false)) box.setText(question);
        else if (next) window.__tdpMessages.askInstead(next, question);
        else box.say(question);
      }

      // ── All of it, set going ──

      function withModel(name) {
        st.model = chat.model = name;
        boxes.forEach((box) => box.update());
        drawHome();
        T.save();
      }
      // A new chat with a model of the workspace, as a team's page links it
      T.chatWith = (name) => { T.chat('new'); withModel(name); };
      chat.model = st.model;
      const main = composer(wrap, {
        list: chat.list, key: chat.key, draft: chat.key, beside: () => !st.alone && besideHome(), alone() { st.alone = true; },
        // A call goes on in the chat it starts, and ends when another one opens
        send(text, opts) { sending = true; chat.send(text, opts); sending = false; },
      });
      let sending = false;
      // T.messageBox(slot, 'note-chat-input-palette', { note: true, list, key(), draft(), send() }) puts one more into a page
      T.messageBox = (slot, name, place) => {
        const root = blank.cloneNode(true), ids = { 'chat-input': name, 'message-input-container': name + '-wrapper', 'chat-input-container': name + '-container' };
        root.className = 'owui';
        root.querySelectorAll('[id]').forEach((el) => { el.id = ids[el.id] || `${name}-${el.id}`; });
        root.querySelector('[data-box="card"]').dataset.composerId = name;
        slot.append(root);
        T.drawBrand();
        return composer(root, place);
      };
      // For the call window (call.js)
      T.composer = { main, screenshot, update() { boxes.forEach((box) => box.update()); } };
      T.on(chat.list, 'click', '.followup', (hit) => follow(main, hit));
      const tabIcon = () => { document.querySelector('.panel-tab .tab-main svg').outerHTML = (chat.key() === 'new' ? T.icon('home') : T.icon('chat')).text; };
      window.addEventListener('tdp:chat', ({ detail }) => {
        // What was picked for a new chat is over with the next one
        if (!detail.back) { st.alone = false; delete st.into.new; }
        if (st.call && !detail.back && !sending) T.call.end();
        tabIcon();
        drawHome();
        main.load();
        boxes.forEach((box) => box.near());
        if (document.hasFocus() && !phone() && !st.call) main.focus();
      });
      window.addEventListener('tdp:tabs', () => boxes.forEach((box) => box.near()));
      function temporary() {
        const on = document.body.classList.contains('temp-chat'), box = main.root.querySelector('#message-input-container').classList;
        [['border-dashed', 1], ['border-base-300/70', 1], ['dark:border-base-700/70', 1], ['border-base-200/60', 0], ['dark:border-base-800/40', 0]].forEach(([name, dashed]) => box.toggle(name, on === !!dashed));
        drawHome();
        main.update();
      }
      window.addEventListener('tdp:temporary', temporary);
      window.addEventListener('tdp:reply', ({ detail: list }) => {
        boxes.filter((box) => box.root.isConnected && box.place.list === list).forEach((box) => {
          const at = box.place.key();
          if (!box.place.note && !chat.busy(list) && !(chat.temporary(at))) {
            st.replied = [{ key: at, title: chat.title(at), by: modelNow().name, at: Date.now() }, ...st.replied.filter((it) => it.key !== at)].slice(0, 7);
            T.save();
          }
          box.update();
          if (!chat.busy(list)) setTimeout(() => { if (!chat.busy(list) && !list.querySelector('.message-listitem:last-child [data-do="allow"]')) box.sendWaiting(); });
        });
      });
      // Ask and Explain over a selection (messages.js) fill the box of the chat it is in
      let selectedIn = main;
      window.__tdpComposer = { quote: (text) => (selectedIn.root.isConnected ? selectedIn : main).setText(text) };
      document.addEventListener('selectionchange', () => {
        const { anchorNode, isCollapsed } = getSelection();
        if (!isCollapsed) selectedIn = boxes.find((box) => box.place.list.contains(anchorNode)) || selectedIn;
        if (popup && !typed(popup.box.edit)) suggest(null);
      });
      window.addEventListener('resize', () => suggest(null));
      window.addEventListener('tdp:pref', () => {
        boxes.forEach((box) => { box.look(); box.update(); });
        layHome();
      });
      layHome();
      tabIcon();
      temporary();
      // Some widgets show what a later part of the mock has
      setTimeout(layWidgets);
    },
  });
})();
