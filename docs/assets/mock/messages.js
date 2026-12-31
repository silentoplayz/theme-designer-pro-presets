// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The messages of the mock's chats and what they can do, with the markup of Open
 * WebUI 0.14.3: chat/Messages/, common/ToolCallDisplay.svelte, common/Collapsible.svelte,
 * chat/ContentRenderer/FloatingButtons.svelte and chat/StatusDetails.svelte.
 *
 * TDPMock.draw holds the functions that draw them. preview.js uses them for its chats,
 * outside the frame and inside. They travel there as text, so they can use nothing but
 * each other, ICONS, SOLID, SOURCES and LOGO.
 */
(() => {
  const ICONS = {
    edit: 'M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L20.0858 5.58579C20.8668 6.36683 20.8668 7.63316 20.0858 8.41421L18.6058 9.8942M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.39148 20.3848 5.0115 20.33L7.75191 20.0879C8.21972 20.0466 8.65806 19.8419 8.99013 19.5099L18.6058 9.8942M14.3632 5.65156L18.6058 9.8942',
    copy: 'M19.4 20H9.6C9.26863 20 9 19.7314 9 19.4V9.6C9 9.26863 9.26863 9 9.6 9H19.4C19.7314 9 20 9.26863 20 9.6V19.4C20 19.7314 19.7314 20 19.4 20ZM15 9V4.6C15 4.26863 14.7314 4 14.4 4H4.6C4.26863 4 4 4.26863 4 4.6V14.4C4 14.7314 4.26863 15 4.6 15H9',
    speak: 'M1 13.8571V10.1429C1 9.03829 1.89543 8.14286 3 8.14286H5.9C6.09569 8.14286 6.28708 8.08544 6.45046 7.97772L12.4495 4.02228C13.1144 3.5839 14 4.06075 14 4.85714V19.1429C14 19.9392 13.1144 20.4161 12.4495 19.9777L6.45046 16.0223C6.28708 15.9146 6.09569 15.8571 5.9 15.8571H3C1.89543 15.8571 1 14.9617 1 13.8571ZM17.5 7.5C17.5 7.5 19 9 19 11.5C19 14 17.5 15.5 17.5 15.5M20.5 4.5C20.5 4.5 23 7 23 11.5C23 16 20.5 18.5 20.5 18.5',
    speaking: 'M18 14L20.0005 12M22 10L20.0005 12M20.0005 12L18 10M20.0005 12L22 14M2 13.8571V10.1429C2 9.03829 2.89543 8.14286 4 8.14286H6.9C7.09569 8.14286 7.28708 8.08544 7.45046 7.97772L13.4495 4.02228C14.1144 3.5839 15 4.06075 15 4.85714V19.1429C15 19.9392 14.1144 20.4161 13.4495 19.9777L7.45046 16.0223C7.28708 15.9146 7.09569 15.8571 6.9 15.8571H4C2.89543 15.8571 2 14.9617 2 13.8571Z',
    info: 'M12 11.5V16.5M12 7.51L12.01 7.49889M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z',
    fork: 'M17 7C18.1046 7 19 6.10457 19 5C19 3.89543 18.1046 3 17 3C15.8954 3 15 3.89543 15 5C15 6.10457 15.8954 7 17 7ZM7 7C8.10457 7 9 6.10457 9 5C9 3.89543 8.10457 3 7 3C5.89543 3 5 3.89543 5 5C5 6.10457 5.89543 7 7 7ZM7 21C8.10457 21 9 20.1046 9 19C9 17.8954 8.10457 17 7 17C5.89543 17 5 17.8954 5 19C5 20.1046 5.89543 21 7 21ZM7 7V17M17 7V8C17 10.5 15 11 15 11L9 13C9 13 7 13.5 7 16V17',
    good: 'M16.4724 20H4.1C3.76863 20 3.5 19.7314 3.5 19.4V9.6C3.5 9.26863 3.76863 9 4.1 9H6.86762C7.57015 9 8.22116 8.6314 8.5826 8.02899L11.293 3.51161C11.8779 2.53688 13.2554 2.44422 13.9655 3.33186C14.3002 3.75025 14.4081 4.30635 14.2541 4.81956L13.2317 8.22759C13.1162 8.61256 13.4045 9 13.8064 9H18.3815C19.7002 9 20.658 10.254 20.311 11.5262L18.4019 18.5262C18.1646 19.3964 17.3743 20 16.4724 20ZM7 20L7 9',
    bad: 'M16.4724 3.5H4.1C3.76863 3.5 3.5 3.76863 3.5 4.1V13.9C3.5 14.2314 3.76863 14.5 4.1 14.5H6.86762C7.57015 14.5 8.22116 14.8686 8.5826 15.471L11.293 19.9884C11.8779 20.9631 13.2554 21.0558 13.9655 20.1681C14.3002 19.7497 14.4081 19.1937 14.2541 18.6804L13.2317 15.2724C13.1162 14.8874 13.4045 14.5 13.8064 14.5H18.3815C19.7002 14.5 20.658 13.246 20.311 11.9738L18.4019 4.97376C18.1646 4.10364 17.3743 3.5 16.4724 3.5ZM7 14.5L7 3.5',
    resume: 'M6.90588 4.53682C6.50592 4.2998 6 4.58808 6 5.05299V18.947C6 19.4119 6.50592 19.7002 6.90588 19.4632L18.629 12.5162C19.0211 12.2838 19.0211 11.7162 18.629 11.4838L6.90588 4.53682Z',
    regenerate: 'M21.1679 8C19.6247 4.46819 16.1006 2 11.9999 2C6.81459 2 2.55104 5.94668 2.04932 11M17 8H21.4C21.7314 8 22 7.73137 22 7.4V3M2.88146 16C4.42458 19.5318 7.94874 22 12.0494 22C17.2347 22 21.4983 18.0533 22 13M7.04932 16H2.64932C2.31795 16 2.04932 16.2686 2.04932 16.6V21',
    remove: 'M20 9L18.005 20.3463C17.8369 21.3026 17.0062 22 16.0353 22H7.96474C6.99379 22 6.1631 21.3026 5.99496 20.3463L4 9M21 6L15.375 6M3 6L8.625 6M8.625 6V4C8.625 2.89543 9.52043 2 10.625 2H13.375C14.4796 2 15.375 2.89543 15.375 4V6M8.625 6L15.375 6',
    right: 'M9 6L15 12L9 18',
    down: 'm19.5 8.25-7.5 7.5-7.5-7.5',
    search: 'm21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z',
    clipboard: 'M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184',
    download: 'M6 20L18 20M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5',
    upDown: 'M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9',
    again: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
    more: 'M11 6H21M11 12H21M11 18H21M5 19V5M5 19L3 16.5M5 19L7 16.5M5 5L3 7M5 5L7 7',
    less: 'M11 6H21M11 12H21M11 18H21M5 19V5M5 10L3 8M5 10L7 8M5 14L3 16M5 14L7 16',
    ask: 'M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z',
    explain: 'M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18',
    before: 'M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18',
    after: 'M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3',
    merge: 'M8 8v8m0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6-2a2 2 0 1 1 4 0 2 2 0 0 1-4 0Zm0 0h-1a5 5 0 0 1-5-5v-.5',
  };
  const SOLID = {
    x: [20, 'M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z'],
    wrench: [24, 'M12 6.75a5.25 5.25 0 0 1 6.775-5.025.75.75 0 0 1 .313 1.248l-3.32 3.319c.063.475.276.934.641 1.299.365.365.824.578 1.3.64l3.318-3.319a.75.75 0 0 1 1.248.313 5.25 5.25 0 0 1-5.472 6.756c-1.018-.086-1.87.1-2.309.634L7.344 21.3A3.298 3.298 0 1 1 2.7 16.657l8.684-7.151c.533-.44.72-1.291.634-2.309A5.342 5.342 0 0 1 12 6.75ZM4.117 19.125a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Z'],
    send: [16, 'M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z'],
    open: [16, 'M4.22 11.78a.75.75 0 0 1 0-1.06L9.44 5.5H5.75a.75.75 0 0 1 0-1.5h5.5a.75.75 0 0 1 .75.75v5.5a.75.75 0 0 1-1.5 0V6.56l-5.22 5.22a.75.75 0 0 1-1.06 0Z'],
  };
  // What the research chat found. Sites that don't exist, with icons of our own
  const SOURCES = [
    { title: 'Contrast is about pairs', url: 'https://contrast.example/pairs', match: 91, hue: 175, text: 'Contrast is a property of a pair. Check the text on the surface it sits on, never the color alone. For body text, 4.5 to 1 is the least that most people can read with ease.' },
    { title: 'Gray families in OKLCH', url: 'https://oklch.example/gray-families', match: 84, hue: 265, text: 'Grays that borrow a little chroma from the accent look like they belong to it. A chroma of 0.01 to 0.02 is enough: more than that, and the page itself takes on the color.' },
    { title: 'Testing a palette', url: 'https://palette.example/testing', match: 72, hue: 30, text: 'A palette is done when its worst pair passes. List every text and surface that meet, sort them by contrast, and start at the bottom.' },
  ];

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function svg(name, cls, stroke) {
    if (SOLID[name]) return `<svg class="${cls}" aria-hidden="true" viewBox="0 0 ${SOLID[name][0]} ${SOLID[name][0]}" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="${SOLID[name][1]}"/></svg>`;
    return `<svg class="${cls}" aria-hidden="true" viewBox="${name === 'regenerate' ? '-2 -2 28 28' : '0 0 24 24'}" fill="none" stroke="currentColor" stroke-width="${stroke || 1.5}" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`;
  }
  // Bold and code as Markdown gives them, for texts written with <b> and <code>
  function prose(html) {
    return html.replace(/<(\/?)b>/g, '<$1strong>').replace(/<code>/g, '<code role="button" tabindex="0" class="codespan cursor-pointer">');
  }

  // Markdown, for the texts in mock/contents/ and the settings of functions and tools: headings, lines, lists, quotes, tables, code and paragraphs
  // common/Image.svelte, for a picture out of contents/pictures. The text around it is a paragraph, so the frame is no <div>
  function picture(name, alt) {
    return PICTURES[name] ? `<span class="relative group w-fit flex items-center"><button type="button" data-shown="${name}" class="w-full outline-hidden focus:outline-hidden" aria-label="Show image preview"><img src="${PICTURES[name]}" alt="${alt}" class="rounded-lg" draggable="false"></button></span>` : alt;
  }
  function marks(text) {
    return esc(text).split(/(`[^`]+`)/).map((part, i) => (i % 2 ? `<code>${part.slice(1, -1)}</code>` : part
      .replace(/!\[([^\]]*)\]\(\/pictures\/([\w-]+)\)/g, (all, alt, name) => picture(name, alt)).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)@(Preview Model|You|Mia|Jonas|Priya|Leah|Omar|Sofia|Kenji|Amara)\b/g, '$1<span class="ch-mention">@$2</span>'))).join('');
  }
  function markdown(text) {
    const lines = text.split('\n'), ITEM = /^(?:[-*]|\d+\.) +/, SPECIAL = /^(?:#{1,4} |```|\||> ?|[-*] |\d+\. |---$)/;
    let out = '', i = 0;
    const take = (test) => { const from = i++; while (i < lines.length && test(lines[i])) i++; return lines.slice(from, i); };
    while (i < lines.length) {
      const line = lines[i], head = line.match(/^(#{1,4}) +(.*)/);
      if (!line.trim()) i++;
      else if (line === '---') { out += '<hr>'; i++; }
      else if (/^```/.test(line)) {
        const text = take((l) => !/^```/.test(l)).slice(1).join('\n');
        i++;
        // What it prints, for Run, stands right behind it as ```output
        const prints = lines[i] === '```output' ? take((l) => !/^```/.test(l)).slice(1).join('\n') : '';
        if (prints) i++;
        out += code(line.slice(3).trim() || 'text', text, prints);
      }
      else if (head) { out += `<h${head[1].length}>${marks(head[2])}</h${head[1].length}>`; i++; }
      else if (/^\|/.test(line)) {
        const cells = take((l) => /^\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((cell) => marks(cell.trim())));
        out += table(cells[0], cells.slice(2));
      } else if (/^> ?/.test(line)) out += `<blockquote>${markdown(take((l) => /^> ?/.test(l)).map((l) => l.replace(/^> ?/, '')).join('\n'))}</blockquote>`;
      else if (ITEM.test(line)) {
        const tag = /^\d/.test(line) ? 'ol' : 'ul', items = [];
        take((l) => ITEM.test(l) || /^ {2,}\S/.test(l)).forEach((l) => { if (ITEM.test(l)) items.push([l.replace(ITEM, '')]); else items[items.length - 1].push(l.replace(/^ {2,3}/, '')); });
        out += `<${tag}>${items.map(([first, ...rest]) => `<li>${marks(first)}${rest.length ? markdown(rest.join('\n')) : ''}</li>`).join('')}</${tag}>`;
      } else out += `<p>${take((l) => l.trim() && !SPECIAL.test(l)).map(marks).join('<br>')}</p>`;
    }
    return out;
  }

  // Colors as the code editor has them: One Dark in Dark, CodeMirror's own in Light
  function highlight(code, lang) {
    const KEYWORDS = / (?:const|let|var|function|return|if|else|for|while|def|class|import|from|as|await|async|new|this|true|false|null|None|True|False|export|default|yield|try|except|catch|finally|with|lambda|pass|raise|elif) /;
    const python = /^(python|py)$/.test(lang), hash = python || /^(bash|sh|shell|yaml|toml)$/.test(lang);
    const comment = hash ? '#.*$' : '\\/\\/.*$|\\/\\*.*?\\*\\/';
    const token = new RegExp(`(${comment})|` + /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?(?:[a-z%]+)?)|([A-Za-z_$][\w$]*)|([-+*/%=<>!&|]+)/.source, 'gm');
    let out = '', last = 0, before = '';
    for (const m of code.matchAll(token)) {
      const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[5] ? 'o'
        : python && /^(in|is|not|and|or)$/.test(m[4]) ? 'w' : KEYWORDS.test(` ${m[4]} `) ? 'k'
          : /^(def|function|class)$/.test(before) ? 'd' : /^\s*\(/.test(code.slice(m.index + m[0].length)) ? 'f' : 'v';
      out += esc(code.slice(last, m.index)) + `<span class="tok-${kind}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
      before = m[4] || '';
    }
    return out + esc(code.slice(last));
  }
  function lineNumbers(code) {
    return code.split('\n').map((line, i) => `<div class="cm-gutterElement${i ? '' : ' cm-activeLineGutter'}">${i + 1}</div>`).join('');
  }
  function codeButton(act, label) {
    return `<button type="button" data-do="${act}" class="flex h-6 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-normal text-base-600 transition-colors duration-100 hover:bg-base-100/40 disabled:opacity-60 dark:text-base-400 dark:hover:bg-base-0/5">${label}</button>`;
  }
  // `out` is what Run prints
  function code(lang, text, out) {
    return `<div><div dir="ltr" data-lang="${esc(lang)}"${out ? ` data-out="${esc(out)}"` : ''} class="code-block relative flex flex-col rounded-2xl border border-base-100/30 dark:border-base-850/30 my-0.5 overflow-clip"><div class="sticky top-0 left-0 right-0 py-0.5 px-3.5 gap-2 flex items-center justify-end w-full z-10 text-xs text-base-1000 dark:text-base-0 bg-base-0 dark:bg-base-1000"><div class="flex-1 truncate"><span class="truncate text-ellipsis">${esc(lang)}</span></div><div class="buttons flex max-w-full items-center gap-0.5 shrink-0 overflow-x-auto">` +
      codeButton('collapse', `${svg('upDown', 'size-3')}<div>Collapse</div>`) + (/^(python|py)$/i.test(lang) ? codeButton('run', 'Run') : '') + codeButton('copy-code', 'Copy') + (/^(html|svg)$/i.test(lang) ? codeButton('preview', 'Preview') : '') +
      `</div></div><div class="rounded-t-2xl -mt-8 rounded-b-2xl overflow-hidden"><div class="pt-6.5 bg-base-0 dark:bg-base-1000"></div><div class="cm-editor"><div class="cm-scroller"><div class="cm-gutters" aria-hidden="true">${lineNumbers(text)}</div><div class="cm-content" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-multiline="true" aria-label="Code Editor" tabindex="0">${highlight(text, lang)}</div></div></div></div></div></div>`;
  }
  function table(head, rows) {
    return `<div class="relative w-full group mb-2"><div class="scrollbar-hidden relative overflow-x-auto max-w-full"><table dir="auto" class="w-full text-sm text-start text-base-500 dark:text-base-400 max-w-full rounded-xl"><thead class="text-xs text-base-700 uppercase dark:text-base-400 border-none"><tr>` +
      head.map((cell) => `<th scope="col" class="px-2.5! py-2! cursor-pointer border-b border-base-100! dark:border-base-800!"><div class="gap-1.5 text-start"><div class="shrink-0 break-normal">${cell}</div></div></th>`).join('') +
      '</tr></thead><tbody>' +
      rows.map((row, i) => `<tr class="text-xs">${row.map((cell) => `<td class="px-3! py-2! text-base-900 dark:text-base-0 w-max ${i < rows.length - 1 ? 'border-b border-base-50! dark:border-base-850!' : ''}"><div class="break-normal">${cell}</div></td>`).join('')}</tr>`).join('') +
      '</tbody></table></div><div class="absolute top-1 end-1.5 z-20 hover-reveal flex gap-0.5">' +
      `<button type="button" data-do="copy-table" data-tip="Copy" aria-label="Copy" class="p-1 rounded-lg bg-transparent transition">${svg('clipboard', 'size-3.5')}</button><button type="button" data-do="csv" data-tip="Export to CSV" aria-label="Export to CSV" class="p-1 rounded-lg bg-transparent transition">${svg('download', 'size-3.5')}</button></div></div>`;
  }

  // ── What an answer did before its text. Each of these opens what stands right after its button ──

  function chevron(stroke, shift) {
    return `<div class="fold-chevron flex shrink-0 self-center ${shift === false ? '' : 'translate-y-[1px]'}">${svg('down', 'size-3', stroke)}</div>`;
  }
  // Collapsible.svelte with the model's reasoning
  function thought(t) {
    if (!t) return '';
    return `<div class="w-full space-y-2"><button type="button" data-do="fold" data-detail aria-expanded="false" class="py-0.5 text-[0.90625rem] text-base-400 dark:text-base-500 hover:text-base-500 dark:hover:text-base-400 transition block text-start"><div class="w-full flex items-center justify-between gap-2"><div>Thought for ${t.seconds} seconds</div>${chevron(2.75)}</div></button><div hidden><div class="mb-1.5"><div class="markdown-prose"><blockquote><p>${prose(t.body)}</p></blockquote></div></div></div></div>`;
  }
  // ToolCallDisplay.svelte. state: pending, running, denied, or done when there is none
  // labels are what it says while it runs and after, and next is what a pending one does once somebody decides
  function toolCall(name, args, output, state, labels, next) {
    const title = labels && !state ? esc(labels[1]) : labels && state === 'running' ? esc(labels[0]) : state === 'pending' ? `Allow ${name}?` : state === 'denied' ? `Denied ${name}` : state === 'running' ? `Executing ${name}...` : `View Result from ${name}`;
    const label = (text) => `<div class="text-[0.625rem] uppercase tracking-wider font-normal text-base-400 dark:text-base-500 mb-1.5 px-1">${text}</div>`;
    return `<div class="w-full" data-tool="${name}" data-args="${esc(JSON.stringify(args))}"${next ? ` data-next="${esc(JSON.stringify(next))}"` : ''}><div role="button" tabindex="0" data-do="fold" data-detail aria-expanded="false" class="py-0.5 text-[0.90625rem] text-base-400 dark:text-base-500 hover:text-base-500 dark:hover:text-base-400 transition w-full min-w-0 cursor-pointer"><div class="w-full min-w-0 max-w-full font-normal flex items-center gap-1.5 ${state === 'running' ? 'shimmer' : ''}">${state === 'pending' ? svg('wrench', 'size-3.5 shrink-0') : ''}<div class="flex-1 min-w-0 flex items-baseline gap-1.5"><div class="min-w-0 line-clamp-1"><span class="@md:hidden">${name}</span><span class="hidden @md:inline font-normal">${title}</span></div>${state === 'denied' ? `<div class="shrink-0 self-center">${svg('x', 'size-4')}</div>` : ''}</div>` +
      (state === 'pending' ? '<span class="flex gap-1 shrink-0"><button type="button" data-do="allow" class="tool-call-allow-button text-[0.6875rem] px-2.5 py-0.5 rounded-md text-base-600 dark:text-base-300 bg-base-100 dark:bg-base-0/8 hover:bg-base-200 dark:hover:bg-base-0/12 transition-colors duration-100">Allow</button><button type="button" data-do="deny" class="tool-call-deny-button text-[0.6875rem] px-2 py-0.5 rounded-md text-base-400 dark:text-base-500 hover:text-base-600 dark:hover:text-base-300 transition-colors duration-100">Deny</button></span>' : chevron(3.5)) +
      `</div></div><div hidden><div class="border border-base-50 dark:border-base-850/30 rounded-2xl my-1.5 p-2.5 space-y-2"><div>${label('Input')}<div class="px-1 space-y-0.5">` +
      Object.entries(args).map(([key, value]) => `<div class="flex gap-2 text-xs py-0.5"><span class="font-normal text-base-600 dark:text-base-400 shrink-0">${key}</span><span class="text-base-800 dark:text-base-200 break-all">${esc(value)}</span></div>`).join('') + '</div></div>' +
      (output && (!state || state === 'denied') ? `<div>${label('Output')}<div class="w-full max-w-none!">${typeof output === 'object' ? `<pre class="text-xs text-base-600 dark:text-base-300 whitespace-pre font-mono bg-base-50 dark:bg-base-900 rounded-lg p-2 overflow-x-auto">${esc(JSON.stringify(output, null, 2))}</pre>` : `<pre class="text-xs text-base-600 dark:text-base-300 whitespace-pre-wrap break-words font-mono">${esc(output)}</pre>`}</div></div>` : '') +
      '</div></div></div>';
  }
  // Markdown/ConsecutiveDetailsGroup.svelte
  function toolGroup(names, inside) {
    return `<div class="w-full min-w-0"><div role="button" tabindex="0" data-do="fold" data-detail aria-expanded="false" class="flex-1 min-w-0 py-0.5 text-start text-[0.90625rem] text-base-400 dark:text-base-500 hover:text-base-500 dark:hover:text-base-400 transition cursor-pointer"><div class="flex items-center gap-1.5 min-w-0"><div class="flex-1 min-w-0 flex items-center gap-1.5"><div class="min-w-0 line-clamp-1"><span class="text-base-500">Explored</span> <span class="text-base-400 dark:text-base-500">${names}</span></div></div>${chevron(3.5, false)}</div></div><div hidden><div class="mb-1">${inside}</div></div></div>`;
  }
  // SubagentResultRow.svelte
  function subagent(title, time, result) {
    return `<div data-subagent class="w-full min-w-0 text-[0.90625rem]"><button type="button" data-do="fold" aria-expanded="false" class="group flex max-w-full min-w-0 items-center gap-1.5 py-0.5 text-start text-base-500 transition hover:text-base-700 dark:hover:text-base-300"><span class="min-w-0 truncate">Subagent finished · ${title}</span><span class="shrink-0 text-xs tabular-nums">${time}</span><span class="fold-chevron">${svg('down', 'size-3 shrink-0 transition opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100', 3.5)}</span></button><div hidden class="my-1 border-s border-base-100 ps-2.5 text-base-500 dark:border-base-800 dark:text-base-400"><div class="markdown-prose-xs max-w-none break-words">${prose(result)}</div></div></div>`;
  }
  function favicon(source, cls) {
    return `<img src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="hsl(${source.hue} 60% 48%)"/><path d="M8 3.5a4.5 4.5 0 0 1 0 9z" fill="#fff"/></svg>`)}" alt="" class="${cls}">`;
  }
  // StatusHistory.svelte and WebSearchResults.svelte
  function searched(query) {
    return `<div class="text-[0.90625rem] flex flex-col w-full"><div class="status-description flex items-center gap-2 py-0.5 w-full text-start"><div class="w-full"><button type="button" data-do="fold" aria-expanded="false" class="flex w-full items-center gap-2 text-base-500 transition"><div class="flex flex-col justify-center -space-y-0.5"><div class="text-[0.90625rem] line-clamp-1 text-wrap">Searched ${SOURCES.length} sites</div></div><div class="fold-chevron">${svg('down', 'size-3.5', 2.5)}</div></button><div hidden><div class="text-sm border border-base-100/30 dark:border-base-850/30 rounded-xl my-1.5 p-2 w-full">` +
      `<div class="flex gap-2 w-full items-center p-1 px-3 text-base-800 dark:text-base-300">${svg('search', 'w-4 h-4')}<div class="line-clamp-1">${query}</div></div>` +
      SOURCES.map((source, i) => `<button type="button" data-do="source" data-number="${i + 1}" class="flex w-full items-center p-1 px-3 group/item justify-between text-base-800 dark:text-base-300 hover:bg-base-50 dark:hover:bg-base-850 rounded-lg text-start mb-1"><div class="flex justify-center items-center gap-3"><div class="w-fit">${favicon(source, 'size-3.5')}</div><div class="w-full text-sm line-clamp-1">${source.title}</div></div><div class="ms-1 text-white dark:text-base-900 group-hover/item:text-base-600 dark:group-hover/item:text-white transition">${svg('open', 'size-4')}</div></button>`).join('') +
      '</div></div></div></div></div>';
  }
  // Markdown/SourceToken.svelte: cite(1, 3) names two of the SOURCES
  function cite(...numbers) {
    const title = SOURCES[numbers[0] - 1].title, more = numbers.length - 1;
    return `<button type="button" data-do="cite" data-citation="${numbers}" aria-label="${more ? `${title} +${more} more sources` : `View source: ${title}`}" class="text-[0.625rem] w-fit translate-y-[2px] px-2 py-0.5 dark:bg-base-0/5 dark:text-base-0/80 dark:hover:text-base-0 bg-base-1000/5 text-base-1000/80 hover:text-base-1000 transition rounded-xl"><span class="line-clamp-1">${title}${more ? ` <span class="dark:text-base-0/50 text-base-1000/50">+${more}</span>` : ''}</span></button>`;
  }
  // Citations.svelte
  function sourceList() {
    return `<div class="sources"><button type="button" data-do="fold" aria-expanded="false" aria-label="Toggle ${SOURCES.length} sources" class="my-1 -mx-0.5 text-xs font-normal text-base-600 dark:text-base-300 px-3.5 h-8 rounded-full hover:bg-base-100 dark:hover:bg-base-800 transition flex items-center gap-1 border border-base-100/30 dark:border-base-850/30"><div class="flex -space-x-1 items-center">${SOURCES.map((source) => favicon(source, 'size-4 rounded-full shrink-0 border border-base-0 dark:border-base-850 bg-base-0 dark:bg-base-900')).join('')}</div><div>${SOURCES.length} Sources</div></button><div hidden><div class="py-1.5"><div class="text-xs gap-2 flex flex-col">` +
      SOURCES.map((source, i) => `<button type="button" data-do="source" data-number="${i + 1}" aria-label="View source: ${i + 1} ${source.url}" class="outline-hidden flex dark:text-base-300 bg-transparent text-base-600 rounded-xl gap-1.5 items-center"><div class="font-normal bg-base-50 dark:bg-base-850 rounded-md px-1">${i + 1}</div><div class="flex-1 truncate hover:text-base-1000 dark:text-base-0/60 dark:hover:text-base-0 transition text-start">${source.url}</div></button>`).join('') +
      '</div></div></div></div>';
  }

  // ── Rows ──

  function shortTime(date) { return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function dayAndTime(date, days) {
    return `${days ? days === 1 ? 'Yesterday' : date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : 'Today'} at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  }
  // The same messages, written at 9:41 some days ago
  function from(days, html) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(9, 41);
    return html.replace(/(<time class="hover-reveal[^>]*>)[^<]*/g, '$1' + shortTime(date)).replace(/(<time class="text-xs[^>]*>)[^<]*/g, '$1' + dayAndTime(date, days));
  }
  function time() {
    return `<time class="hover-reveal mx-1 shrink-0 whitespace-nowrap text-[0.6875rem] tabular-nums text-base-400 dark:text-base-600 select-none">${shortTime(new Date())}</time>`;
  }
  function messageButton(act, label, attributes, tip) {
    return `<button type="button" data-do="${act}" data-tip="${tip || label}" data-tip-placement="bottom" aria-label="${label}" ${attributes || ''} class="hover-reveal inline-flex size-7 shrink-0 items-center justify-center p-1.5 hover:bg-base-1000/5 dark:hover:bg-base-0/5 rounded-lg dark:hover:text-base-400 hover:text-base-600 transition ${act === 'copy' ? 'copy-response-button' : ''}">${svg(act, act === 'fork' ? 'size-4 -scale-x-100 -scale-y-100 -rotate-90' : 'size-4')}</button>`;
  }
  // "1/2" and its arrows. There while a message has more than one version
  function pager(i, n) {
    const arrow = (act, label, cls) => `<button type="button" data-do="${act}" aria-label="${label}" class="self-center inline-flex size-7 shrink-0 items-center justify-center p-1.5 hover:bg-base-1000/5 dark:hover:bg-base-0/5 dark:hover:text-base-400 hover:text-base-600 rounded-md transition">${svg('right', cls)}</button>`;
    return `<div class="branch-pager flex self-center min-w-fit" dir="ltr" ${n > 1 ? '' : 'hidden'}>${arrow('previous', 'Previous message', 'size-4 rotate-180')}<div class="branch-count text-sm tracking-widest font-normal self-center dark:text-base-500 min-w-fit">${i + 1}/${n}</div>${arrow('next', 'Next message', 'size-4')}</div>`;
  }
  // "Eval Count: 236 | Session: 1854 tokens" as the Info button shows a model's usage
  function usage(stats) {
    const number = (name) => Number((new RegExp(name + ': (\\d+)').exec(stats) || [0, 0])[1]);
    const all = number('Session'), out = number('Eval Count');
    return [['prompt_tokens', all - out], ['completion_tokens', out], ['total_tokens', all]].map(([key, count]) => `${key}: ${count.toLocaleString('en-US')}`).join('\n');
  }
  function followUps(items) {
    if (!items || !items.length) return '';
    return '<div class="followups-wrap my-2.5"><div class="mt-4"><div class="text-sm font-normal">Follow up</div><div class="flex flex-col text-start gap-1 mt-1.5">' +
      items.map((q) => `<button type="button" data-tip="${esc(q)}" aria-label="Follow up: ${esc(q)}" class="followup py-1 bg-transparent text-start text-sm flex items-center gap-2 text-base-500 dark:text-base-400 hover:text-base-1000 dark:hover:text-base-0 transition cursor-pointer w-full"><div dir="auto" class="line-clamp-1 [text-align:match-parent]">${esc(q)}</div></button>`).join('<hr class="border-base-100/30 dark:border-base-850/30">') +
      '</div></div></div>';
  }
  function row(date, message) {
    return `<div class="flex flex-col justify-between px-3.5 mb-3 w-full max-w-[58rem] mx-auto rounded-lg group message-listitem">${date ? `<div class="flex justify-center pt-4 pb-3"><time class="text-xs tabular-nums text-base-500 dark:text-base-400 select-none">${dayAndTime(new Date(), 0)}</time></div>` : ''}${message}</div>`;
  }
  function messageId() { return 'message-' + Math.random().toString(36).slice(2, 10); }

  // UserMessage.svelte. The first message can't be deleted, and has the day above it
  function userVersion(text, notFirst) {
    return `<div class="chat-user w-full min-w-full"><div class="w-full"><div class="bubble-row flex justify-end pb-1"><div class="rounded-3xl max-w-[90%] px-4 py-1.5 bg-base-50 dark:bg-base-850"><div class="markdown-prose msg-text">${prose(text)}</div></div></div></div><div class="buttons flex items-center justify-end text-base-600/80 dark:text-base-500/70">${time()}${messageButton('edit', 'Edit')}${messageButton('copy', 'Copy')}${notFirst ? messageButton('remove', 'Delete') : ''}${pager(0, 1)}</div></div>`;
  }
  function userRow(text, notFirst) {
    return row(!notFirst, `<div class="flex w-full user-message group" id="${messageId()}"><div class="flex-auto w-0 max-w-full ps-1"><div class="branches"><div class="branch">${userVersion(text, notFirst)}</div></div></div></div>`);
  }

  // ResponseMessage.svelte. v: { stats, body, fups, thought }, and html for before and after the text
  function aiVersion(v) {
    const text = v.body && !/^<(p|h\d|ul|ol|div|blockquote)\b/.test(v.body) ? `<p>${v.body}</p>` : v.body;
    return `<div class="chat-assistant w-full min-w-full"><div id="response-content-container" class="w-full flex flex-col relative">${thought(v.thought)}${v.before || ''}<div class="markdown-prose msg-text">${prose(text)}</div>${v.after || ''}</div></div>` +
      `<div class="buttons flex items-center justify-start overflow-x-auto whitespace-nowrap text-base-600/80 dark:text-base-500/70 mt-0.5 [&>*]:shrink-0">${pager(0, 1)}${messageButton('edit', 'Edit')}${messageButton('copy', 'Copy')}${messageButton('speak', 'Read Aloud', 'aria-pressed="false"')}${messageButton('info', 'Info', '', usage(v.stats))}${messageButton('fork', 'Fork chat')}${messageButton('good', 'Good Response', 'aria-pressed="false"')}${messageButton('bad', 'Bad Response', 'aria-pressed="false"')}${messageButton('resume', 'Continue Response')}${messageButton('regenerate', 'Regenerate', 'aria-haspopup="menu"')}${messageButton('remove', 'Delete')}${time()}</div>` +
      followUps(v.fups);
  }
  // A reply that a router model sent on: who gave it stands beside its name (ResponseMessage.svelte). One picked at random
  // keeps it to itself until it is rated
  function routed(html, to) {
    const name = esc(to.model);
    html = html.replace('<div class="branch"', () => `<div class="branch" data-routed="${name}"${to.random ? ' data-random' : ''}`);
    return to.random ? html : html.replace(/(class="ai-model[^>]*>[^<]*<\/span>)/, (tag) => `${tag}<span class="truncate text-base-500" data-sent-to>${name}</span>`);
  }
  function aiRowMulti(versions) {
    const n = versions.length;
    return row(false, `<div class="flex w-full" id="${messageId()}"><div class="shrink-0 ltr:mr-2 rtl:ml-2 hidden @lg:flex mt-0.5"><img aria-hidden="true" src="${LOGO}" class="size-6 assistant-message-profile-image rounded-lg! object-cover rounded-2xl" alt="profile" draggable="false"></div><div class="flex-auto w-0 ps-1 relative"><h3 class="self-center text-[0.90625rem] font-normal line-clamp-1 flex gap-1 items-center"><span id="response-message-model-name" class="ai-model line-clamp-1 text-base-1000 dark:text-base-0">Preview Model</span></h3><div class="branches">` +
      versions.map((v, i) => `<div class="branch"${i ? ' hidden' : ''}>${aiVersion(v).replace(pager(0, 1), pager(i, n))}</div>`).join('') +
      '</div></div></div>');
  }
  function aiRow(stats, body, fups, t) { return aiRowMulti([{ stats, body, fups, thought: t }]); }
  // MultiResponseMessages.svelte: the replies of several models to one question, [{ model, ...what aiVersion takes }]
  function aiSideBySide(replies) {
    const card = (it, i) => `<div role="group" tabindex="0" aria-label="${esc(it.model)}" class="side-card group snap-center w-full max-w-full transition-all m-1 border p-5 rounded-2xl min-w-80"${i ? '' : ' aria-current="true"'}>${((made) => (it.routed ? routed(made, it.routed) : made))(aiRowMulti([it]).replace(/^<div[^>]*>|<\/div>$/g, '').replace(/(class="ai-model[^>]*>)[^<]*/, (all, tag) => tag + esc(it.model)))}</div>`;
    return row(false, `<div class="side-tabs w-full"><div class="flex w-full mb-4.5 border-b border-base-200 dark:border-base-850"><div class="flex gap-2 scrollbar-none overflow-x-auto w-fit text-center font-normal bg-transparent pt-1 text-sm">${replies.map((it, i) => `<button type="button" data-do="side" aria-pressed="${!i}" class="min-w-fit pb-1.5 px-2.5 transition border-b-2"><div class="flex items-center gap-1.5"><div class="-translate-y-[1px]">${esc(it.model)}</div></div></button>`).join('')}</div></div></div>` +
      `<div class="side-cards flex snap-x snap-mandatory overflow-x-auto scrollbar-hidden">${replies.map(card).join('')}</div>` +
      `<div class="flex justify-end"><div class="w-full" data-merged></div><div class="merge shrink-0 text-base-600 dark:text-base-500 mt-1"><button type="button" id="merge-response-button" data-do="merge" data-tip="Merge Responses" data-tip-placement="bottom" aria-label="Merge Responses" class="visible p-1 hover:bg-base-1000/5 dark:hover:bg-base-0/5 rounded-lg dark:hover:text-base-0 hover:text-base-1000 transition">${svg('merge', 'size-5')}</button></div></div>`);
  }

  // The chat with a search, tools, sources, a table and code that runs
  function research() {
    const code1 = 'def contrast(light, dark):\n    return (light + 0.05) / (dark + 0.05)\n\nfor step in (0.70, 0.62, 0.55):\n    print(step, round(contrast(1, step ** 3), 2))';
    return userRow('Find out what makes a palette accessible, then check our teal.') + aiRowMulti([{
      stats: 'Eval Count: 412 | Session: 3264 tokens',
      before: searched('accessible color palette') + toolGroup('view_note, contrast',
        thought({ seconds: 4, body: 'They want sources first and their own color after that. The palette is in the library, so I can read it and measure it against both pages.' }) +
        toolCall('view_note', { note_id: 'accents' }, 'Links and buttons: #2dd4bf in Dark, 12 grays at hue 192, chroma 20') +
        toolCall('contrast', { text: '#2dd4bf', background: '#ffffff' }, { ratio: 1.86, passes: false })),
      body: `<h3>What the guides agree on</h3><ul><li><b>Pick the page first</b>, then the text on it ${cite(1)}</li><li>Give the grays a little of the accent's hue ${cite(2)}</li><li>Judge pairs, not single colors ${cite(1, 3)}</li></ul><hr><h3>Your teal</h3><p><code>#2dd4bf</code> is at home in Dark and too pale for Light:</p>` +
        table(['Pair', 'Contrast', 'Body text'], [['Teal on the Dark page', '9.63', 'Passes'], ['Teal on white', '1.86', 'Fails'], ['Muted gray on white', '4.74', 'Passes']]) +
        '<p>Body text needs 4.5. This looks for the lightness that gets there on white:</p>' + code('python', code1, '0.7 2.67\n0.62 3.64\n0.55 4.85') +
        '<p>So <b>0.55</b> it is for Light, and Dark keeps the teal as it is.</p>',
      after: sourceList(),
    }]) + userRow('Good. Save that as a palette.', true) + aiRowMulti([{
      stats: 'Eval Count: 58 | Session: 3391 tokens',
      before: subagent('Look for similar palettes', '48s', '<p>Two palettes in the library are close to this one:</p><ul><li><b>Teal</b> has the same hue, without an accent for Light</li><li><b>Forest</b> is greener and a little darker</li></ul>') +
        '<div class="markdown-prose msg-text"><p>Two accents, one set of grays. I need your permission to save it.</p></div>' + toolCall('write_note', { title: 'Teal, accessible', content: 'Dark: #2dd4bf, Light: oklch(0.55 0.1 184)' }, '', 'pending'),
      body: '',
    }]);
  }

  const drawing = [esc, svg, prose, picture, marks, markdown, highlight, lineNumbers, codeButton, code, table, chevron, thought, toolCall, toolGroup, subagent, favicon, searched, cite, sourceList, shortTime, dayAndTime, from, time, messageButton, pager, usage, followUps, row, messageId, userVersion, userRow, aiVersion, routed, aiRowMulti, aiRow, aiSideBySide, research];
  let LOGO = '', PICTURES = {};
  window.TDPMock.draw = (logo) => {
    LOGO = logo;
    PICTURES = (window.TDPMock.contents || {}).pictures || {};
    return {
      from, userRow, aiRow, aiRowMulti, code, table, prose, marks, markdown,
      // The same functions as text, for the frame
      script: () => `window.__tdpDraw = (() => {
const LOGO = ${JSON.stringify(LOGO)}, PICTURES = ${JSON.stringify(PICTURES)}, ICONS = ${JSON.stringify(ICONS)}, SOLID = ${JSON.stringify(SOLID)}, SOURCES = ${JSON.stringify(SOURCES)};
${drawing.join('\n')}
return { sources: SOURCES, ${drawing.map((f) => f.name).join(', ')} };
})();`,
    };
  };

  const css = `
#messages-container, .side-list { container-type: inline-size; }
.message-listitem { font-size: 1rem; line-height: 1.5; }
.message-listitem [hidden] { display: none !important; }
.branch:has(> .edit-form) > :not(.edit-form) { display: none; }
/* The buttons of the last reply stay, and only that one can go on */
.message-listitem:last-child .chat-assistant ~ .buttons > button { opacity: 1; pointer-events: auto; }
.message-listitem:not(:last-child) :is([data-do="resume"], .followups-wrap), .chat-assistant ~ .buttons > .branch-pager[hidden] ~ [data-do="remove"] { display: none; }
/* While a reply is written: its cursor, and nothing below it but the pager */
.streaming :is(.buttons > :not(.branch-pager), .followups-wrap, .sources, .rate-form) { display: none; }
.streaming .chat-assistant::after { content: ''; display: block; width: 0.125rem; height: 0.875rem; margin: 0.25rem 0 0.25rem 0.125rem; background: var(--color-base-400); animation: message-cursor 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
.dark .streaming .chat-assistant::after { background: var(--color-base-500); }
/* Several models side by side, or in tabs (Display Multi-model Responses in Tabs) */
.side-card { border-style: dashed; border-color: color-mix(in oklab, var(--color-base-100) 30%, transparent); cursor: pointer; }
.dark .side-card { border-color: color-mix(in oklab, var(--color-base-850) 30%, transparent); }
.side-card[aria-current] { border-style: solid; border-width: 2px; border-color: var(--color-base-100); background: var(--color-base-50); cursor: auto; }
.dark .side-card[aria-current] { border-color: var(--color-base-800); background: var(--color-base-850); }
body:not(.replies-in-tabs) .side-tabs, .replies-in-tabs .side-card:not([aria-current]) { display: none; }
.replies-in-tabs .side-card { margin: 0; padding: 0; border: 0 !important; background: none !important; }
.side-tabs [aria-pressed="false"] { opacity: 0.35; border-color: transparent; }
.message-listitem:not(:last-child) .merge, .message-listitem:has(.streaming) .merge { display: none; }
@media (max-width: 767px) { .side-card { min-width: 100%; } }
@keyframes message-cursor { 50% { opacity: 0.25; } }
[data-do="fold"][aria-expanded="true"] .fold-chevron svg { rotate: 180deg; opacity: 1; }
.submit:not(:disabled) { background: var(--color-base-1000); color: var(--color-base-0); }
.dark .submit:not(:disabled) { background: var(--color-base-0); color: var(--color-base-1000); }
/* TextToken.svelte: words fade in as they come */
@keyframes fade-in-token { from { opacity: 0; } }
.fade-in-token { animation: fade-in-token 100ms ease-out; }
::highlight(floating-selection) { background-color: #fbbf2466; }
/* CodeMirror, with its own theme in Light and One Dark in Dark */
.cm-scroller { display: flex; overflow-x: auto; font-family: monospace; font-size: 0.875rem; line-height: 1.4; color: oklch(0.373 0.034 259.733); }
.cm-gutters { flex: none; padding: 4px 0; text-align: right; color: #6c6c6c; user-select: none; }
.cm-gutterElement { min-width: 1.9rem; padding: 0 13px 0 5px; }
.cm-activeLineGutter { background: #e2f2ff; }
.cm-content:focus-visible { outline: none; }
.cm-content { flex: 1; padding: 4px 2px 4px 6px; white-space: pre; background: linear-gradient(#cceeff44, #cceeff44) 0 4px / 100% 1.4em no-repeat; }
.tok-k, .tok-w { color: #708; }
.tok-s { color: #a11; }
.tok-n { color: #164; }
.tok-d { color: #00f; }
.tok-c { color: #940; }
.dark .cm-scroller { color: #abb2bf; }
.dark .cm-gutters { color: #7d8799; }
.dark .cm-activeLineGutter { background: #2c313a; }
.dark .cm-content { background-image: linear-gradient(#6699ff0b, #6699ff0b); caret-color: #528bff; }
.dark .tok-k { color: #c678dd; }
.dark :is(.tok-d, .tok-f) { color: #61afef; }
.dark .tok-v { color: #e06c75; }
.dark .tok-n { color: #e5c07b; }
.dark .tok-s { color: #98c379; }
.dark :is(.tok-o, .tok-w) { color: #56b6c2; }
.dark .tok-c { color: #7d8799; }
`;

  window.TDPMock.add({
    name: 'messages',
    css,
    run(T) {
      const draw = window.__tdpDraw, chat = window.__tdpChat, html = T.html, raw = T.raw;
      const pref = (label, start) => T.pref('Chat/' + label, start);
      const icon = (name, cls, stroke) => raw(draw.svg(name, cls, stroke));

      // A message, or one of several replies side by side, which has its own versions
      const rowOf = (el) => el.closest('.side-card, .message-listitem');
      const messageOf = (el) => el.closest('.message-listitem');
      const listOf = (el) => messageOf(el).parentElement;
      const versions = (row) => [...(row.querySelector('.side-card[aria-current]') || row).querySelector('.branches').children];
      const shown = (row) => versions(row).find((version) => !version.hidden);
      const texts = (version) => [...version.querySelectorAll('.msg-text')].filter((text) => text.textContent.trim());
      // The chat, or the one in a side chat's tab
      const keyOf = (list) => (list === chat.list ? chat.key() : T.active().params.key);
      // A reply is saved as a whole when it starts, so nothing may save the half of it
      const save = (list) => { if (!chat.busy(list)) chat.save(keyOf(list), list.innerHTML); };

      // The frame may not write to the clipboard, but what is selected in it can be copied
      // With Copy Formatted Text its looks go along, so that a document takes them over
      function copy(text, formatted) {
        const both = (e) => { e.preventDefault(); e.clipboardData.setData('text/plain', text); e.clipboardData.setData('text/html', formatted); };
        if (formatted && T.pref('Display/Copy Formatted Text', false)) document.addEventListener('copy', both, { once: true, capture: true });
        const focused = document.activeElement, field = T.el(html`<textarea style="position:fixed;opacity:0"></textarea>`);
        field.value = text;
        document.body.append(field);
        field.select();
        document.execCommand('copy');
        document.removeEventListener('copy', both, true);
        field.remove();
        if (focused) focused.focus({ preventScroll: true });
      }
      function press(button, on) {
        button.setAttribute('aria-pressed', String(on));
        ['bg-base-100', 'dark:bg-base-800'].forEach((cls) => button.classList.toggle(cls, on));
      }
      function flash(button, text, back) {
        button.textContent = text;
        setTimeout(() => { button.textContent = back; }, 1000);
      }

      // ── Versions: one is shown, and each keeps the messages that followed it in a <template> ──

      function show(row, to) {
        const from = shown(row);
        if (!to || to === from) return;
        chat.stop(listOf(row));
        // Of several replies side by side, the chat goes on after the one that is picked
        if (row.matches('.message-listitem, [aria-current]')) follow(messageOf(row), from, to);
        from.hidden = true;
        to.hidden = false;
      }
      function follow(message, from, to) {
        const rest = [];
        while (message.nextElementSibling) { rest.push(message.nextElementSibling); message.nextElementSibling.remove(); }
        if (rest.length) {
          const kept = document.createElement('template');
          kept.content.append(...rest);
          from.append(kept);
        }
        const kept = to.querySelector(':scope > template');
        if (kept) { message.after(kept.content); kept.remove(); }
      }
      function count(row) {
        versions(row).forEach((version, i, all) => {
          const pager = version.querySelector('.branch-pager');
          pager.hidden = all.length < 2;
          pager.querySelector('.branch-count').textContent = `${i + 1}/${all.length}`;
        });
        save(listOf(row));
      }
      function add(row, content) {
        const version = T.el(html`<div class="branch" hidden>${raw(content)}</div>`);
        row.querySelector('.branches').append(version);
        show(row, version);
        count(row);
        return version;
      }
      function step(button, by) {
        const row = rowOf(button), all = versions(row), list = listOf(row), low = list.scrollHeight - list.scrollTop - list.clientHeight < 50;
        show(row, all[all.indexOf(shown(row)) + by]);
        save(listOf(row));
        // At the end of the chat one stays there, however long the other version is
        if (low && pref('Scroll On Branch Change', true)) list.scrollTop = list.scrollHeight;
      }
      // A double click on "1/2" asks for a number
      function askNumber(counter) {
        const row = rowOf(counter), all = versions(row);
        T.fill(counter, html`<input type="number" min="1" max="${all.length}" value="${all.indexOf(shown(row)) + 1}" aria-label="Message" class="bg-transparent font-normal self-center dark:text-base-500 min-w-fit outline-hidden">/${all.length}`);
        const field = counter.firstElementChild;
        field.select();
        field.addEventListener('blur', () => { show(row, all[field.value - 1]); count(row); });
        field.addEventListener('keydown', (e) => { if (e.key === 'Enter') field.blur(); });
      }

      // ── Replies that are written once more, or go on ──

      // Adds `more` to a text a word at a time. begin runs before the first word
      const write = (text, more, begin) => writeAll([[text, more]], begin);
      // The same for several at once, [[text, more]]
      function writeAll(parts, begin) {
        const list = listOf(parts[0][0]), all = parts.map(([text, more]) => ({ text, more, before: text.innerHTML, words: chat.pieces(more), row: text.closest('.merged') || rowOf(text), born: [], at: 0 }));
        chat.stop(list);
        all.forEach((it) => { it.text.innerHTML = it.before + it.more; });
        chat.save(keyOf(list), list.innerHTML);
        all.forEach((it) => { it.text.innerHTML = it.before; it.row.classList.add('streaming'); });
        const start = () => { if (begin) begin(); begin = null; };
        const end = (content) => {
          start();
          all.forEach((it) => { it.text.innerHTML = it.before + content(it); it.row.classList.remove('streaming'); });
          chat.reply(list, null);
          save(list);
        };
        const reply = { timer: setTimeout(tick, 600), keep: () => end((it) => it.words.slice(0, it.at).join('')) };
        function tick() {
          const low = chat.follows(list);
          start();
          all.forEach((it) => { it.at = Math.min(it.words.length, it.at + 2); it.text.innerHTML = it.before + chat.fading(it.words, it.at, it.born); if (it.at === it.words.length) it.row.classList.remove('streaming'); });
          if (low) list.scrollTop = list.scrollHeight;
          if (all.some((it) => it.at < it.words.length)) reply.timer = setTimeout(tick, 32); else end((it) => it.more);
        }
        chat.reply(list, reply);
      }

      const tokensOf = (version, kind) => Number((new RegExp(kind + '_tokens: ([\\d,]+)').exec(version.querySelector('[data-do="info"]').dataset.tip) || ['', '0'])[1].replace(/,/g, ''));
      // Collapse Intermediate Steps puts them into a row (chat-settings.js), and this takes them out
      function unfold(version) {
        const row = version.querySelector('.steps');
        if (row) row.replaceWith(...row.lastElementChild.childNodes);
      }
      const mainText = (version) => texts(version)[0] || version.querySelector('.msg-text');
      // One more version of a reply: with another text, and the tools and sources of the one shown
      function addLike(row, body) {
        unfold(shown(row));
        const old = shown(row), text = mainText(old), around = [...text.parentElement.children], at = around.indexOf(text);
        const outer = (list) => list.map((el) => el.outerHTML).join('');
        const asked = tokensOf(old, 'prompt');
        const tokens = Math.ceil(T.el(html`<div>${raw(body)}</div>`).textContent.length / 4);
        return add(row, draw.aiVersion({
          stats: `Eval Count: ${tokens} | Session: ${asked + tokens} tokens`, body,
          before: outer(around.slice(0, at)), after: outer(around.slice(at + 1)),
          fups: pref('Follow-Up Auto-Generation', true) ? [...old.querySelectorAll('.followup')].map((q) => q.dataset.tip) : [],
        }));
      }

      const AGAIN = ['Another way to put it:', 'Let me try that once more.', 'Here is a second take.'];
      const DETAILS = '<p data-more>Two things to add. The same numbers read differently in <strong>Dark</strong> and <strong>Light</strong>, so look at both before you settle. And check the smallest text first: when that is easy to read, the rest is too.</p>';
      const MORE = [
        '<p data-more>One more step from here: try it on a real chat for a day. What bothers you after a few hours is what to change.</p>',
        '<p data-more>If you work on it together, keep the numbers in a note. Then Mia or Jonas can pick up where you left off.</p>',
        '<p data-more>That is all I would change for now.</p>',
      ];
      function regenerate(row, how, wish) {
        const blocks = [...mainText(shown(row)).children].filter((block) => !block.matches('[data-lead], [data-more]')).map((block) => block.outerHTML);
        const lead = (words) => `<p data-lead>${words}</p>`;
        let body = blocks.join('');
        // Written again, a router picks again, and at random it is somebody else
        const old = shown(row).dataset, before = messageOf(row).previousElementSibling, q = before && before.querySelector('.msg-text') ? before.querySelector('.msg-text').textContent.trim() : '';
        const to = how === 'again' && 'random' in old && T.route(row.querySelector('.ai-model').textContent, q, false, old.routed);
        if (to && to.text) body = draw.markdown(to.text);
        else if (how === 'again') body = lead(AGAIN[(versions(row).length - 1) % AGAIN.length]) + body;
        if (how === 'details') body += DETAILS;
        if (how === 'concise') body = blocks.slice(0, /:\s*<\/p>$/.test(blocks[0]) ? 2 : 1).join('');
        if (how === 'wish') body = lead(`With “${T.esc(wish)}” in mind:`) + body;
        const made = addLike(row, body), text = mainText(made);
        if (old.routed) { made.dataset.routed = to ? to.model : old.routed; if ('random' in old) made.dataset.random = ''; }
        text.innerHTML = '';
        write(text, body);
      }
      // ── Several models at once. mock/composer.js picks them: compare.more is who answers beside the model of the chat ──

      const compare = T.store('compare', { on: false, more: [] });
      const send = chat.send, answer = chat.answer, bodyOf = (md) => T.el(html`<div>${raw(md)}</div>`);
      const asked = (opts) => (opts.models || (compare.on && (!opts.list || opts.list === chat.list) ? [opts.model || chat.model, ...compare.more] : [])).filter((name, i, all) => all.indexOf(name) === i);
      chat.send = (q, opts = {}) => sideBySide(send, q, opts);
      chat.answer = (q, opts = {}) => sideBySide(answer, q, opts);
      // The first model's reply is the one there would be without the others, who say it in their own way
      function sideBySide(run, q, opts) {
        const models = asked(opts);
        if (models.length < 2) { run(q, opts); return; }
        // A router says what its own answer to that question is
        const sent = models.map((name) => T.route(name, q)), plain = models.find((name, i) => !sent[i]) || models[0];
        run(q, { ...opts, model: plain, plain: true });
        const list = opts.list || chat.list, whole = document.createElement('div');
        whole.innerHTML = chat.html(keyOf(list));
        const version = shown(whole.lastElementChild), first = mainText(version).innerHTML, blocks = [...mainText(version).children].map((block) => block.outerHTML), prompt = tokensOf(version, 'prompt'), fups = [...version.querySelectorAll('.followup')].map((x) => x.dataset.tip);
        const lead = (words) => `<p data-lead>${words}</p>`, begin = blocks.slice(0, /:\s*<\/p>$/.test(blocks[0]) ? 2 : 1).join('');
        const bodies = models.map((name, i) => [first, begin + DETAILS, lead('The short version first.') + begin + MORE[0], lead(AGAIN[i % AGAIN.length]) + first][Math.min(i, 3)].split(`>${T.esc(plain)}<`).join(`>${T.esc(name)}<`));
        sent.forEach((to, i) => { if (to && to.text) bodies[i] = draw.markdown(to.text); });
        chat.stop(list);
        list.lastElementChild.remove();
        list.append(T.el(raw(draw.aiSideBySide(models.map((model, i) => { const n = Math.ceil(bodyOf(bodies[i]).textContent.length / 4); return { model, stats: `Eval Count: ${n} | Session: ${prompt + n} tokens`, body: '', fups: sent[i] && sent[i].next || fups, routed: sent[i] }; })))));
        list.scrollTop = list.scrollHeight;
        writeAll([...list.lastElementChild.querySelectorAll('.side-card')].map((card, i) => [card.querySelector('.msg-text'), bodies[i]]));
      }
      function choose(card) {
        const message = messageOf(card), old = message.querySelector('.side-card[aria-current]');
        if (card === old) return;
        if (!chat.busy(listOf(card))) follow(message, shown(old), shown(card));
        old.removeAttribute('aria-current');
        card.setAttribute('aria-current', 'true');
        const cards = [...message.querySelectorAll('.side-card')];
        message.querySelectorAll('.side-tabs button').forEach((tab, i) => tab.setAttribute('aria-pressed', String(cards[i] === card)));
        save(listOf(card));
      }
      function merge(button) {
        const message = messageOf(button), place = message.querySelector('[data-merged]'), blocks = [...mainText(shown(message)).children].filter((x) => !x.matches('[data-lead], [data-more]')).map((x) => x.outerHTML);
        T.fill(place, html`<div class="merged w-full rounded-xl ps-5 pe-2 py-2 mt-2"><h3 class="self-center text-[0.90625rem] font-normal line-clamp-1 flex gap-1 items-center">Merged Response</h3><div class="mt-1 w-full min-w-full"><div class="markdown-prose"></div></div><div class="mt-0.5 flex justify-start whitespace-nowrap text-base-600 dark:text-base-500">${raw(draw.time())}</div></div>`);
        write(place.querySelector('.markdown-prose'), `<p>The answers agree on most of it. Put together:</p>${blocks.join('')}${DETAILS}`);
      }
      const inTabs = () => document.body.classList.toggle('replies-in-tabs', pref('Display Multi-model Responses in Tabs', false));
      inTabs();
      window.addEventListener('tdp:pref', inTabs);
      // Before whatever the click is for, which can be a button of that reply
      document.addEventListener('click', (e) => { const card = e.target.closest && e.target.closest('.side-card'); if (card) choose(card); }, true);

      // RegenerateMenu.svelte
      function regenerateMenu(button) {
        const row = rowOf(button);
        T.popup(button, (box) => {
          const item = (how, name, label) => html`<button type="button" role="menuitem" data-how="${how}" class="select-none flex h-[1.6875rem] w-full items-center gap-2 rounded-xl px-2 text-[0.8125rem] cursor-pointer hover:bg-base-50/40 dark:hover:bg-base-800/40">${icon(name, 'size-3.5', 2)}<div class="flex items-center">${label}</div></button>`;
          T.fill(box, html`<div class="py-1 px-2 flex dark:text-base-100"><input type="text" id="floating-message-input" class="bg-transparent outline-hidden w-full flex-1 text-[0.8125rem]" autocomplete="off" placeholder="Suggest a change" aria-label="Suggest a change"><div class="ms-2 self-center flex items-center"><button type="button" data-how="wish" aria-label="Submit suggestion" disabled class="submit text-base-0 bg-base-200 dark:text-base-900 dark:bg-base-700 transition rounded-full p-1 self-center">${icon('send', 'size-3.5')}</button></div></div><hr class="border-base-50/30 dark:border-base-800/30 my-0.5 mx-1">${item('again', 'again', 'Try Again')}${item('details', 'more', 'Add Details')}${item('concise', 'less', 'More Concise')}`);
          const field = box.querySelector('input'), go = (how) => { T.closeMenu(); regenerate(row, how, field.value.trim()); };
          T.on(box, 'click', '[data-how]', (hit) => go(hit.dataset.how));
          field.addEventListener('input', () => { box.querySelector('.submit').disabled = !field.value.trim(); });
          field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && field.value.trim()) go('wish'); });
          setTimeout(() => field.focus(), 0);
        }, { align: 'start', cls: 'max-w-[12.5rem] p-0.5' });
      }

      // ToolCallDisplay.svelte: the call that waited for a yes runs, and the reply goes on
      function decide(button, allowed) {
        let call = button.closest('[data-tool]');
        const name = call.dataset.tool, args = JSON.parse(call.dataset.args), text = [...shown(rowOf(call)).querySelectorAll('.msg-text')].pop();
        const given = call.dataset.next && JSON.parse(call.dataset.next);
        const set = (state, output) => { const next = T.el(raw(given && !state ? T.toolUse.html(given) : draw.toolCall(name, args, output, state, state === 'running' && given && (given.builtin || given.labels)))); call.replaceWith(next); call = next; };
        if (given) { go(given); return; }
        const denied = () => set('denied', 'Denied by the user'), saved = () => set('', 'Saved as Teal, accessible');
        (allowed ? saved : denied)();
        if (allowed) write(text, '<p>Done. <strong>Teal, accessible</strong> is a note in your library now. Want me to share it with Mia and Jonas?</p>', saved);
        else write(text, '<p>All right, I leave it as it is. Tell me when you want it saved.</p>');
        if (allowed) set('running');
        // A call of the visitor's own question: it runs, then those after it, up to one that has to wait as well
        function go({ rest, yes, no, effect }) {
          if (!allowed) { set('denied', 'Denied by the user'); write(text, no); return; }
          const at = rest.findIndex((one) => one.ask), free = at < 0 ? rest : rest.slice(0, at);
          const done = () => {
            set('');
            call.insertAdjacentHTML('afterend', free.map((one) => T.toolUse.html(one)).join('') + (at < 0 ? '' : T.toolUse.html(rest[at], 'pending', { ...rest[at], rest: rest.slice(at + 1), yes, no })));
          };
          [{ effect }, ...free].forEach((one) => one.effect && T.toolUse.effect(one.effect));
          done();
          if (at >= 0) { save(listOf(call)); return; }
          write(text, yes, () => set(''));
          set('running');
        }
      }

      // ── Editing. The text is edited as Markdown ──

      function markdown(el) {
        const inline = (node) => [...node.childNodes].map((n) => {
          if (n.nodeType === 3) return n.data;
          if (n.nodeType !== 1) return '';
          if (n.matches('strong, b')) return `**${inline(n)}**`;
          if (n.matches('code')) return '`' + n.textContent + '`';
          if (n.matches('br')) return '\n';
          if (n.matches('[data-shown]')) return `![${n.firstElementChild.alt}](/pictures/${n.dataset.shown})`;
          if (n.matches('blockquote')) return inline(n).replace(/^/gm, '> ') + '\n\n';
          if (n.matches('[data-citation]')) return n.dataset.citation.split(',').map((i) => `[${i}]`).join('');
          return inline(n);
        }).join('');
        const block = (n) => {
          const code = n.querySelector('.code-block'), cells = [...n.querySelectorAll('tr')].map((tr) => `| ${[...tr.children].map((cell) => inline(cell)).join(' | ')} |`);
          if (code) return '```' + code.dataset.lang + '\n' + codeOf(code) + '\n```';
          if (cells.length) return [cells[0], cells[0].replace(/[^|]+/g, ' --- '), ...cells.slice(1)].join('\n');
          if (n.matches('hr')) return '---';
          if (n.matches('ul, ol')) return [...n.children].map((li, i) => (n.matches('ol') ? `${i + 1}. ` : '- ') + inline(li)).join('\n');
          if (n.matches('h1, h2, h3, h4')) return '#'.repeat(n.tagName[1]) + ' ' + inline(n);
          if (n.matches('blockquote')) return inline(n).replace(/^/gm, '> ');
          return inline(n);
        };
        return el.querySelector('p, ul, ol, div') ? [...el.children].map(block).join('\n\n') : inline(el);
      }
      // Navbar/Menu.svelte: the chat as the menu of its tab copies it
      window.__tdpChatText = () => [...chat.list.querySelectorAll('.message-listitem')].map((row) => `### ${row.querySelector('.chat-user') ? 'USER' : 'ASSISTANT'}\n${texts(shown(row)).map(markdown).join('\n\n')}`).join('\n\n');
      function rendered(source, old) {
        const outputs = new Map([...old.querySelectorAll('.code-block')].map((block) => [codeOf(block), block.dataset.out]));
        const inline = (text) => T.esc(text).replace(/!\[([^\]]*)\]\(\/pictures\/([\w-]+)\)/g, (all, alt, name) => draw.picture(name, alt)).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(?:\[[1-3]\])+/g, (m) => draw.cite(...m.match(/\d/g))).replace(/\n/g, '<br>');
        const cells = (line) => line.replace(/^\s*\|\s*|\s*\|\s*$/g, '').split(/\s*\|\s*/).map(inline);
        const items = (block, mark) => block.split('\n').map((line) => `<li>${inline(line.replace(mark, ''))}</li>`).join('');
        const block = (text) => {
          const fence = /^```(\S*)\n([\s\S]*?)\n?```$/.exec(text), head = /^(#{1,4}) (.*)$/.exec(text), lines = text.split('\n');
          if (fence) return draw.code(fence[1], fence[2], outputs.get(fence[2]));
          if (/^-{3,}$/.test(text)) return '<hr>';
          if (head) return `<h${head[1].length}>${inline(head[2])}</h${head[1].length}>`;
          if (/^[-*] /.test(text)) return `<ul>${items(text, /^\s*[-*] /)}</ul>`;
          if (/^\d+\. /.test(text)) return `<ol>${items(text, /^\s*\d+\. /)}</ol>`;
          if (/^> ?/.test(text)) return `<blockquote><p>${inline(text.replace(/^> ?/gm, ''))}</p></blockquote>`;
          if (/^\|/.test(text) && /^[\s|:-]+$/.test(lines[1] || '')) return draw.table(cells(lines[0]), lines.slice(2).map(cells));
          return `<p>${inline(text)}</p>`;
        };
        return draw.prose((source.match(/```[\s\S]*?```|(?:(?!```)[^\n]+(?:\n|$))+/g) || []).map((text) => block(text.trim())).join(''));
      }
      // UserMessage.svelte and ResponseMessage.svelte: the message's text in a field, in its place
      function edit(row) {
        const version = shown(row), user = version.querySelector('.chat-user');
        const button = (id, label, cls) => html`<button type="button" data-do="${id.split('-')[0]}" id="${id}-message-button" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal transition ${cls}">${label}</button>`;
        const soft = 'bg-base-100 text-base-800 hover:bg-base-100/70 dark:bg-base-850 dark:text-base-0 dark:hover:bg-base-850/60';
        const form = T.el(html`<div class="edit-form w-full bg-base-50 dark:bg-base-800 rounded-3xl py-3 ${user ? 'px-4 mb-2' : 'px-3 my-2'}"><div class="${user ? 'max-h-96 overflow-auto' : ''}"><textarea aria-label="Message" class="bg-transparent outline-hidden focus-visible:outline-none! w-full resize-none text-[0.90625rem]">${texts(version).map(markdown).join('\n\n')}</textarea></div><div class="mt-2 flex justify-between text-sm font-normal"><div>${user ? button('save-edit', 'Save', soft) : button('new-save', 'Save As Copy', soft)}</div><div class="flex space-x-1.5">${button('close-edit', 'Cancel', 'text-base-600 hover:bg-base-100 hover:text-base-900 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0')}${button(user ? 'send-edit' : 'save-edit', user ? 'Send' : 'Save', 'bg-base-900 text-base-0 hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0')}</div></div></div>`);
        version.append(form);
        const field = form.querySelector('textarea');
        grow(field);
        field.focus();
        save(listOf(row));
      }
      // A question in the place of the one in this row, which stays as another version
      function askInstead(row, question) {
        add(row, draw.userVersion(T.esc(question), Boolean(messageOf(row).previousElementSibling)));
        chat.answer(question, { list: listOf(row), key: keyOf(listOf(row)), again: true });
      }
      function grow(field) { field.style.height = ''; field.style.height = field.scrollHeight + 'px'; }
      function endEdit(button, how) {
        const row = rowOf(button), version = shown(row), form = version.querySelector('.edit-form'), source = form.querySelector('textarea').value.trim();
        const list = listOf(row);
        form.remove();
        unfold(version);
        if (how !== 'close' && source) {
          const user = version.querySelector('.chat-user'), content = user ? rendered(source, version).replace(/^<p>([\s\S]*?)<\/p>$/, '$1') : rendered(source, version);
          if (how === 'save') texts(version).forEach((text, i) => { if (i) text.remove(); else text.innerHTML = content; });
          if (how === 'new') addLike(row, content);
          if (how === 'send') {
            add(row, draw.userVersion(content, Boolean(messageOf(row).previousElementSibling)));
            chat.answer(source, { list, key: keyOf(list), again: true });
          }
        }
        save(list);
      }

      // ── RateComment.svelte ──

      const REASONS = {
        good: ['Accurate information', 'Followed instructions perfectly', 'Showcased creativity', 'Positive attitude', 'Attention to detail', 'Thorough explanation', 'Other'],
        bad: ["Don't like the style", 'Too verbose', 'Not helpful', 'Not factually correct', "Didn't fully follow instructions", "Refused when it shouldn't have", 'Being lazy', 'Other'],
      };
      function rate(button, kind) {
        const version = button.closest('.branch'), other = version.querySelector(`[data-do="${kind === 'good' ? 'bad' : 'good'}"]`);
        let form = version.querySelector('.rate-form');
        press(button, true);
        press(other, false);
        // Settings > Analytics > Feedback has it from now on (places.js), and Save adds what is in the form
        const store = T.stored('feedback'), card = button.closest('.side-card'), named = (el) => shown(el).dataset.routed || el.querySelector('.ai-model').textContent;
        let entry = (store.list || []).find((it) => it.id === version.dataset.feedback);
        if (!entry && store.list) {
          entry = { id: 'own-' + Date.now().toString(36), user: T.me, model: named(rowOf(button)), siblings: card && [...card.parentElement.children].filter((it) => it !== card).map(named), tags: [], comment: '', reason: '', chat: keyOf(listOf(button)) };
          version.dataset.feedback = entry.id;
          store.list.push(entry);
        }
        if (entry) {
          const before = messageOf(button).previousElementSibling, text = (it) => texts(shown(it)).map(markdown).join('\n\n');
          Object.assign(entry, { rating: kind === 'good' ? 1 : -1, at: Date.now(), prompt: before ? text(before) : '', response: text(rowOf(button)) });
          T.save();
        }
        if (form && form.dataset.kind !== kind) { form.remove(); form = null; }
        if (!form) {
          form = T.el(html`<div data-kind="${kind}" class="rate-form my-2.5 rounded-xl px-4 py-3 border border-base-100/30 dark:border-base-850/30"><div class="flex justify-between items-center"><div class="text-sm font-normal">How would you rate this response?</div><button type="button" data-do="unrate" aria-label="Close feedback">${icon('x', 'size-4')}</button></div>
            <div class="w-full overflow-x-auto"><div class="relative mx-auto min-w-[19rem] max-w-80"><div class="mt-1.5 grid grid-cols-10 gap-1 pb-2">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => html`<button type="button" data-do="pick" aria-label="Rate ${n} out of 10" aria-pressed="false" ${kind === 'good' === n < 6 ? raw('disabled') : ''} class="aspect-square w-full text-sm border border-base-100/30 dark:border-base-850/30 hover:bg-base-50 dark:hover:bg-base-850 transition rounded-full disabled:cursor-not-allowed disabled:text-base-500 disabled:bg-base-0 dark:disabled:bg-base-900">${n}</button>`)}</div><div class="flex justify-between text-xs"><div>1 - Awful</div><div>10 - Amazing</div></div></div></div>
            <div><div class="text-sm mt-1.5 font-normal">Why?</div><div class="flex flex-wrap gap-1.5 text-sm mt-1.5">${REASONS[kind].map((reason) => html`<button type="button" data-do="pick" aria-pressed="false" class="px-3 py-0.5 border border-base-100/30 dark:border-base-850/30 hover:bg-base-50 dark:hover:bg-base-850 transition rounded-xl">${reason}</button>`)}</div></div>
            <div class="mt-2"><textarea rows="3" class="w-full text-sm px-1 py-2 bg-transparent outline-hidden resize-none rounded-xl" placeholder="Feel free to add specific details" aria-label="Feel free to add specific details"></textarea></div>
            <div class="mt-2 gap-1.5 flex justify-between"><div class="flex flex-wrap items-center gap-1" data-tags><button type="button" data-do="tag" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-100 px-2.5 text-xs font-normal text-base-800 transition hover:bg-base-100/70 dark:bg-base-850 dark:text-base-0 dark:hover:bg-base-850/60"><span>+</span><span>Add Tag</span></button></div><button type="button" data-do="rated" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0">Save</button></div></div>`);
          version.querySelector('.chat-assistant ~ .buttons').after(form);
          if ('random' in version.dataset) {
            const says = `This response was generated by "${version.dataset.routed}"`;
            form.prepend(T.el(html`<div class="text-xs font-normal pb-1.5" data-was>${says}</div>`));
            T.toast(says);
          }
        }
        form.hidden = false;
        form.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        save(listOf(form));
      }
      function closeForm(button) {
        const form = button.closest('.rate-form');
        form.hidden = true;
        save(listOf(form));
      }

      // ── CodeBlock.svelte ──

      const codeOf = (block) => block.querySelector('.cm-content').textContent;
      function collapse(button, block) {
        const editor = block.querySelector('.cm-editor'), lines = codeOf(block).split('\n').length, fold = !editor.hidden;
        editor.hidden = fold;
        button.lastElementChild.textContent = fold ? 'Expand' : 'Collapse';
        if (fold) editor.after(T.el(html`<div class="hidden-lines bg-base-0 dark:bg-base-1000 dark:text-base-0 rounded-b-2xl! pt-1 pb-2 px-4 flex flex-col gap-2 text-xs"><span class="text-base-500 italic">${lines} hidden lines</span></div>`));
        else block.querySelector('.hidden-lines').remove();
      }
      function runCode(button, block) {
        const old = block.querySelector('.code-output'), list = listOf(block);
        const output = (title, text) => {
          if (block.querySelector('.code-output')) block.querySelector('.code-output').remove();
          block.append(T.el(html`<div class="code-output bg-base-50 dark:bg-base-1000 dark:text-base-0 rounded-b-2xl! pt-2 pb-3 px-3.5 flex flex-col gap-2"><div><div class="text-base-500 text-xs mb-1">${title}</div><div class="text-sm font-mono whitespace-pre-wrap overflow-y-auto">${text}</div></div></div>`));
        };
        if (old) old.remove();
        button.disabled = true;
        button.textContent = 'Running';
        output('STDOUT/STDERR', 'Running...');
        setTimeout(() => {
          button.disabled = false;
          button.textContent = 'Run';
          output('STDOUT/STDERR', block.dataset.out || 'This is a mock without Python, so it can\'t run code of your own.');
          save(list);
        }, 700);
      }
      // Chat.svelte opens it beside the chat. It is a frame without access to anything around it
      T.page('code-preview', {
        title: 'Preview', icon: 'code',
        draw(view, params) {
          T.fill(view, html`<iframe title="Preview" class="block border-0 h-full w-full bg-white" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>`);
          // Its links would load into the frame, in place of the page. At the end, as the page starts with its doctype
          view.firstElementChild.srcdoc = (params.code || '') + T.stay;
          return 'Preview';
        },
      });
      function codeEdited(content) {
        const block = content.closest('.code-block'), copyButton = block.querySelector('[data-do="copy-code"]');
        content.parentElement.querySelector('.cm-gutters').innerHTML = draw.lineNumbers(content.textContent);
        if (!block.querySelector('[data-do="save-code"]')) copyButton.before(T.el(raw(draw.codeButton('save-code', 'Save'))));
      }
      function saveCode(button, block) {
        const content = block.querySelector('.cm-content');
        block.removeAttribute('data-out');
        content.innerHTML = draw.highlight(content.textContent, block.dataset.lang);
        button.textContent = 'Saved';
        setTimeout(() => { button.remove(); save(listOf(block)); }, 1000);
      }

      // ── Sources ──

      function place(el, at, gap) {
        const { width, height } = el.getBoundingClientRect(), below = at.bottom + gap;
        el.style.left = Math.max(8, Math.min(at.left, window.innerWidth - width - 8)) + 'px';
        el.style.top = Math.max(8, below + height > window.innerHeight - 8 ? at.top - gap - height : below) + 'px';
      }
      let card = null, cardTimer = 0;
      const closeCard = () => { clearTimeout(cardTimer); if (card) card.remove(); card = null; };
      const cardSoon = (ms, then) => { clearTimeout(cardTimer); cardTimer = setTimeout(then, ms); };
      // SourceToken.svelte: a card for the sources a pill names, with arrows when it names several
      function openCard(pill) {
        const numbers = pill.dataset.citation.split(','), sources = draw.sources;
        closeCard();
        let at = 0;
        card = T.el(html`<div class="owui"><div class="source-card fixed z-[9999] w-[20rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl bg-base-0 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.55)] ring-1 ring-base-1000/5 dark:bg-base-850 dark:text-base-0 dark:ring-base-0/10"></div></div>`);
        const box = card.firstElementChild;
        const render = () => T.fill(box, html`${numbers.length > 1 ? html`<div class="relative z-10 -mb-1.5 flex items-center gap-1 px-3 pt-2 text-[0.625rem] leading-none text-base-400 dark:text-base-500">${[['Previous', 'before', -1], ['Next', 'after', 1]].map(([label, name, by]) => html`<button type="button" data-by="${by}" class="p-0.5 transition hover:text-base-900 dark:hover:text-base-100" aria-label="${label}">${icon(name, 'size-3', 2)}</button>`)}<div class="ms-auto px-0.5 tabular-nums" aria-live="polite">${at + 1}/${numbers.length}</div></div>` : ''}<div class="grid">${numbers.map((number, i) => html`<div class="col-start-1 row-start-1 min-w-0 ${i === at ? '' : 'invisible'}"><button type="button" data-number="${number}" class="group flex h-full w-full flex-col px-3.5 py-2.5 text-start text-xs" aria-label="View source: ${sources[number - 1].title}"><div class="max-w-full break-words text-[0.8125rem] leading-5 text-base-900 group-hover:underline dark:text-base-100">${sources[number - 1].title}</div><div class="max-w-full truncate text-base-500 dark:text-base-400">${sources[number - 1].url}</div><div class="mt-1 break-words line-clamp-3 text-base-600 dark:text-base-300">${sources[number - 1].text}</div></button></div>`)}</div>`);
        render();
        T.on(box, 'click', '[data-by]', (hit) => { at = (at + Number(hit.dataset.by) + numbers.length) % numbers.length; render(); });
        T.on(box, 'click', '[data-number]', (hit) => openSource(hit.dataset.number));
        box.addEventListener('mouseenter', () => clearTimeout(cardTimer));
        box.addEventListener('mouseleave', () => cardSoon(100, closeCard));
        document.body.append(card);
        place(box, pill.getBoundingClientRect(), 6);
      }
      // CitationModal.svelte
      function openSource(number) {
        const source = draw.sources[number - 1];
        closeCard();
        T.modal(html`<div class="m-auto max-w-full w-[56rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="flex justify-between dark:text-base-300 px-4.5 pt-3 pb-2"><div class="text-sm font-medium self-center flex items-center"><div class="w-fit line-clamp-1">${source.url}</div></div><button type="button" data-close class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close citation modal">${icon('x', 'size-4')}</button></div><div class="flex flex-col md:flex-row w-full px-5 pb-5 md:space-x-4"><div class="flex flex-col w-full dark:text-base-200 overflow-y-auto max-h-[22rem] scrollbar-thin gap-1"><div class="text-sm font-normal dark:text-base-300 flex items-center gap-2 w-fit mb-1">Content<div class="text-sm my-1 dark:text-base-400 flex items-center gap-2 w-fit"><span class="px-1 rounded-sm font-normal ${source.match >= 80 ? 'bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200' : 'bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200'}">${source.match}.00%</span></div></div>${pref('Render Markdown in Previews', true) ? html`<div class="text-sm prose dark:prose-invert markdown-prose-sm min-w-full max-w-full"><p>${source.text}</p></div>` : html`<pre class="text-sm dark:text-base-400 whitespace-pre-line">${source.text}</pre>`}</div></div></div>`)
          .querySelector('[data-close]').addEventListener('click', T.closeModal);
      }
      T.on(document, 'mouseover', '[data-citation]', (pill) => cardSoon(200, () => openCard(pill)));
      T.on(document, 'mouseout', '[data-citation]', () => cardSoon(100, closeCard));
      T.on(document, 'focusin', '[data-citation]', (pill) => { if (pill.matches(':focus-visible')) openCard(pill); });
      chat.list.addEventListener('scroll', closeCard, { passive: true });

      // ── FloatingButtons.svelte: what is selected in a reply can go into a question ──

      const bar = T.el(html`<div class="owui" hidden><div id="floating-buttons" class="fixed max-w-[calc(100vw-1rem)] rounded-lg text-xs z-9999"></div></div>`);
      let picked = null;
      document.body.append(bar);
      function closeBar() {
        bar.hidden = true;
        picked = asking = null;
        if (window.CSS && CSS.highlights) CSS.highlights.delete('floating-selection');
      }
      function openBar(content) {
        T.fill(bar.firstElementChild, content);
        bar.hidden = false;
        place(bar.firstElementChild, picked.getBoundingClientRect(), 12);
      }
      // The visitor's own actions, from Manage beside the setting
      const own = () => ((T.store('search') || {}).lists || {}).actions || [];
      let asking = null;
      function prompt(text, input) {
        const said = picked.toString();
        put(text.replace('{{INPUT_CONTENT}}', () => input || '').replace('{{CONTENT}}', () => said).replace('{{SELECTED_CONTENT}}', () => quoted(said)));
      }
      const quoted = (text) => text.split('\n').map((line) => '> ' + line).join('\n');
      function quote(question) { put(quoted(picked.toString()) + '\n\n' + question); }
      function put(text) {
        closeBar();
        window.getSelection().removeAllRanges();
        if (window.__tdpComposer && window.__tdpComposer.quote) window.__tdpComposer.quote(text);
      }
      function askField() {
        openBar(html`<div class="py-1 flex dark:text-base-100 bg-base-0 dark:bg-base-850 border border-base-100 dark:border-base-800 w-72 max-w-full rounded-full shadow-xl"><input type="text" class="ms-5 min-w-0 bg-transparent outline-hidden w-full flex-1 text-sm" placeholder="Ask a question" aria-label="Ask a question"><div class="ms-1 me-1"><button type="button" data-ask="send" aria-label="Submit question" disabled class="submit text-base-0 bg-base-200 dark:text-base-900 dark:bg-base-700 transition rounded-full p-1.5 m-0.5 self-center">${icon('send', 'size-4')}</button></div></div>`);
        const field = bar.querySelector('input'), button = bar.querySelector('button');
        // The field takes the selection away, so it is painted
        if (window.CSS && CSS.highlights) CSS.highlights.set('floating-selection', new Highlight(picked));
        field.addEventListener('input', () => { button.disabled = !field.value.trim(); });
        field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && field.value.trim()) button.click(); });
        field.focus();
      }
      document.addEventListener('selectionchange', () => {
        if (bar.contains(document.activeElement)) return;
        const selection = window.getSelection(), range = selection.rangeCount && selection.getRangeAt(0);
        const at = range && range.commonAncestorContainer, reply = at && (at.nodeType === 1 ? at : at.parentElement).closest('.chat-assistant');
        if (!reply || !selection.toString().trim() || !pref('Floating Quick Actions', true)) { if (picked) closeBar(); return; }
        picked = range.cloneRange();
        openBar(html`<div class="flex flex-row flex-wrap shrink-0 p-0.5 bg-base-0 dark:bg-base-850 dark:text-base-100 text-medium rounded-xl shadow-xl border border-base-100 dark:border-base-800">${own().length ? own().map(({ label }, i) => html`<button type="button" data-own="${i}" aria-label="${label}" class="px-1.5 py-[0.0625rem] min-h-9 sm:min-h-0 hover:bg-base-50 dark:hover:bg-base-800 rounded-xl flex items-center gap-1 min-w-fit transition"><div class="shrink-0">${label}</div></button>`) : [['ask', 'Ask'], ['explain', 'Explain']].map(([name, label]) => html`<button type="button" data-ask="${name}" aria-label="${label}" class="px-1.5 py-[0.0625rem] min-h-9 sm:min-h-0 hover:bg-base-50 dark:hover:bg-base-800 rounded-xl flex items-center gap-1 min-w-fit transition">${icon(name, 'size-3 shrink-0')}<div class="shrink-0">${label}</div></button>`)}${T.comments.saved() && html`<button type="button" data-ask="comment" aria-label="Comment" class="px-1.5 py-[0.0625rem] min-h-9 sm:min-h-0 hover:bg-base-50 dark:hover:bg-base-800 rounded-xl flex items-center gap-1 min-w-fit transition">${T.icon('annotation', 'size-3 shrink-0')}<span>Comment</span></button>`}</div>`);
      });
      bar.addEventListener('mousedown', (e) => { if (!e.target.closest('input')) e.preventDefault(); });
      T.on(bar, 'click', '[data-own]', (hit) => {
        const action = own()[hit.dataset.own];
        if (!action.text.includes('{{INPUT_CONTENT}}')) { prompt(action.text); return; }
        askField();
        asking = action;
      });
      T.on(bar, 'click', '[data-ask]', (hit) => {
        const { text } = asking || {};
        if (hit.dataset.ask === 'comment') { const range = picked, said = window.getSelection().toString(); closeBar(); T.comments.start('chat:' + chat.key(), range, said); return; }
        if (hit.dataset.ask === 'ask') askField();
        else if (text && hit.dataset.ask === 'send') prompt(text, bar.querySelector('input').value.trim());
        else quote(hit.dataset.ask === 'send' ? bar.querySelector('input').value.trim() : 'Explain');
      });
      document.addEventListener('mousedown', (e) => { if (picked && !bar.contains(e.target)) closeBar(); });
      chat.list.addEventListener('scroll', () => { if (picked) place(bar.firstElementChild, picked.getBoundingClientRect(), 12); }, { passive: true });
      window.addEventListener('tdp:chat', () => { closeBar(); closeCard(); });

      // Escape closes the card, the bar or the field one is in, and goes no further
      window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const form = e.target.closest && e.target.closest('.edit-form');
        if (!card && !picked && !form) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (card) closeCard(); else if (picked) closeBar(); else endEdit(form, 'close');
      }, true);

      window.__tdpMessages = { compare, markdown, collapse, unfold, askInstead, chevron: draw.chevron, tokens: (version) => tokensOf(version, 'completion') };

      // ── What the buttons of a message do ──

      const ACTIONS = {
        fold(button) {
          const body = button.nextElementSibling;
          body.hidden = !body.hidden;
          button.setAttribute('aria-expanded', String(!body.hidden));
          save(listOf(button));
        },
        previous: (button) => step(button, -1),
        next: (button) => step(button, 1),
        edit: (button, row) => edit(row),
        copy(button, row) {
          const all = texts(shown(row)), mark = shown(row).querySelector('.chat-assistant') ? T.setting('a:Features', 'Response Watermark').trim() : '';
          copy([...all.map(markdown), mark].filter(Boolean).join('\n\n'), all.map((text) => { const as = text.cloneNode(true); as.querySelectorAll('button, .cm-gutters, [class*="sticky"]').forEach((el) => el.remove()); [as, ...as.querySelectorAll('*')].forEach((el) => [...el.attributes].forEach(({ name }) => { if (name !== 'href') el.removeAttribute(name); })); return as.innerHTML; }).join('') + (mark && `<p>${T.esc(mark)}</p>`));
          T.toast('Copying to clipboard was successful!');
        },
        // The browser's own voice, as with Audio's default engine
        speak(button, row) {
          const on = button.getAttribute('aria-pressed') !== 'true', set = (to, is) => { to.setAttribute('aria-pressed', String(is)); T.fill(to, icon(is ? 'speaking' : 'speak', 'size-4')); };
          document.querySelectorAll('[data-do="speak"][aria-pressed="true"]').forEach((other) => set(other, false));
          if (window.speechSynthesis) speechSynthesis.cancel();
          set(button, on);
          if (!on || !window.speechSynthesis) return;
          const said = new SpeechSynthesisUtterance(texts(shown(row)).map((text) => text.innerText).join('\n'));
          said.onend = said.onerror = (e) => { if (!/cancel|interrupt/.test(e.error || '')) set(button, false); };
          said.rate = Math.min(4, Math.max(0.25, Number(T.setting('p:Audio', 'Speech Playback Speed')) || 1));
          said.voice = speechSynthesis.getVoices().find((it) => it.name === T.setting('p:Audio', 'Set Voice')) || null;
          speechSynthesis.speak(said);
        },
        fork(button, row) {
          const list = listOf(row), rows = [...list.children], message = messageOf(row);
          if (chat.busy(list)) { T.toast('Wait for the current response to finish before forking.', 'error'); return; }
          chat.fork(rows.slice(0, rows.indexOf(message) + 1).map((r) => r.outerHTML).join(''), list === chat.list ? '' : chat.title(keyOf(list)) + ' (fork)');
          T.toast('Chat forked');
        },
        good: (button) => rate(button, 'good'),
        bad: (button) => rate(button, 'bad'),
        pick(button, row) {
          const on = button.getAttribute('aria-pressed') !== 'true';
          [...button.parentElement.children].forEach((other) => press(other, on && other === button));
          save(listOf(row));
        },
        unrate: closeForm,
        rated(button) {
          const form = button.closest('.rate-form'), entry = (T.stored('feedback').list || []).find((it) => it.id === button.closest('.branch').dataset.feedback), [grade, reason] = [...form.querySelectorAll('.grid, .flex-wrap:not([data-tags])')].map((group) => (group.querySelector('[aria-pressed="true"]') || { textContent: '' }).textContent);
          if (entry) Object.assign(entry, { grade: Number(grade) || 0, reason: reason.toLowerCase().replace(/'/g, '').replace(/ /g, '_'), comment: form.querySelector('textarea').value.trim(), tags: [...form.querySelectorAll('[data-tag]')].map((it) => it.dataset.tag), at: Date.now() });
          closeForm(button);
          T.save();
          T.toast('Thanks for your feedback!');
        },
        // common/Tags.svelte
        tag(button) {
          const field = T.el(html`<div class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-base-200/80 dark:bg-base-700"><span class="text-base-500 dark:text-blue-400">+</span><input class="w-20 text-sm bg-transparent outline-hidden text-base-700 dark:text-blue-400 placeholder:text-base-400 dark:placeholder:text-blue-400/50" placeholder="Add tag" aria-label="Add a tag" autocomplete="off"></div>`), input = field.lastElementChild, box = button.parentElement;
          const done = () => { if (!field.isConnected) return; field.remove(); button.hidden = false; save(listOf(button)); };
          button.hidden = true;
          button.after(field);
          input.focus();
          input.addEventListener('blur', done);
          input.addEventListener('keydown', (e) => {
            if (e.isComposing || !['Enter', ' ', 'Escape'].includes(e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            const name = input.value.trim();
            if (e.key !== 'Escape' && name && !box.querySelector(`[data-tag="${CSS.escape(name)}"]`)) button.before(T.el(html`<button type="button" data-do="untag" data-tag="${name}" aria-label="Remove ${name}" class="group/tags relative flex h-7 items-center rounded-lg bg-base-100 px-2.5 text-xs text-base-700 dark:bg-base-850 dark:text-base-200">${name}</button>`));
            input.value = '';
            if (e.key === 'Escape') { done(); button.focus(); }
          });
        },
        untag(button, row) { button.remove(); save(listOf(row)); },
        resume(button, row) {
          const text = texts(shown(row)).pop();
          if (text) write(text, MORE[text.querySelectorAll('[data-more]').length % MORE.length]);
        },
        regenerate(button, row) { if (pref('Regenerate Menu', true)) regenerateMenu(button); else regenerate(row, 'again'); },
        remove(button, row, e) {
          const list = listOf(row), gone = shown(row), all = versions(row);
          const go = () => {
            chat.stop(list);
            if (all.length > 1) {
              show(row, all[all.indexOf(gone) - 1] || all[1]);
              gone.remove();
              count(row);
            } else {
              // A question takes its reply along
              if (row.nextElementSibling) row.nextElementSibling.remove();
              row.remove();
            }
            save(list);
          };
          if (e.shiftKey) go(); else T.confirm('Delete message?', 'This action cannot be undone. Do you wish to continue? ', go);
        },
        allow: (button) => decide(button, true),
        deny: (button) => decide(button, false),
        cite: (button) => openSource(button.dataset.citation.split(',')[0]),
        source: (button) => openSource(button.dataset.number),
        collapse(button, row) { collapse(button, button.closest('.code-block')); save(listOf(row)); },
        run: (button) => runCode(button, button.closest('.code-block')),
        'copy-code'(button) { copy(codeOf(button.closest('.code-block'))); flash(button, 'Copied', 'Copy'); },
        preview(button) { T.open('code-preview', { code: codeOf(button.closest('.code-block')) }); T.split(true); },
        side: (button) => choose(messageOf(button).querySelectorAll('.side-card')[[...button.parentElement.children].indexOf(button)]),
        merge,
        'save-code': (button) => saveCode(button, button.closest('.code-block')),
        'copy-table'(button) { copy(markdown(T.el(html`<div>${raw(button.closest('.group').outerHTML)}</div>`))); T.toast('Copied to clipboard'); },
        csv(button) {
          const rows = [...button.closest('.group').querySelectorAll('tr')].map((tr) => [...tr.children].map((cell) => `"${cell.textContent.trim().replace(/"/g, '""')}"`).join(','));
          T.saveFile(`table-${messageOf(button).querySelector('[id]').id.replace('message-', '')}.csv`, '\uFEFF' + rows.join('\n'), 'text/csv;charset=UTF-8');
        },
        save: (button) => endEdit(button, 'save'),
        new: (button) => endEdit(button, 'new'),
        send: (button) => endEdit(button, 'send'),
        close: (button) => endEdit(button, 'close'),
      };
      T.on(document, 'click', '.message-listitem [data-do]', (hit, e) => { if (ACTIONS[hit.dataset.do]) ACTIONS[hit.dataset.do](hit, rowOf(hit), e); });
      T.on(document, 'click', '.message-listitem .codespan', (hit) => { copy(hit.textContent); T.toast('Copied to clipboard'); });
      T.on(document, 'dblclick', '.branch-count', (hit) => { if (!hit.querySelector('input')) askNumber(hit); });
      T.on(document, 'keydown', '.side-card', (card, e) => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(card); } });
      T.on(document, 'keydown', '.message-listitem [role="button"]', (hit, e) => {
        if (e.target !== hit || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        hit.click();
      });
      T.on(document, 'input', '.message-listitem .cm-content', codeEdited);
      // innerHTML leaves out what is typed into a field, unless it is its text too
      T.on(document, 'input', '.message-listitem textarea', (field) => {
        field.textContent = field.value;
        if (field.closest('.edit-form')) grow(field);
        save(listOf(field));
      });
      T.on(document, 'keydown', '.edit-form textarea', (field, e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) endEdit(field, shown(rowOf(field)).querySelector('.chat-user') ? 'send' : 'save');
      });

      // Auto-Playback Response: what has just been written is read aloud
      window.addEventListener('tdp-context', (e) => {
        if (e.detail?.source !== 'socket' || !T.setting('p:Audio', 'Auto-Playback Response') || T.stored('composer').call) return;
        const button = [...document.querySelectorAll('.message-listitem [data-do="speak"]')].filter((it) => it.offsetParent).at(-1);
        if (button && button.getAttribute('aria-pressed') !== 'true') button.click();
      });

      // ── StatusDetails.svelte ──

      const short = (n) => n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (n / 1000).toFixed(1).replace(/\.0$/, '')) + 'k' : String(n);
      // An id that stays the same for a chat
      function idOf(key) {
        let n = 7;
        const hex = Array.from({ length: 32 }, (_, i) => { n = (n * 31 + key.charCodeAt(i % key.length) + i) % 65521; return (n % 16).toString(16); }).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
      }
      window.__tdpMenus.register('status', { align: 'end', gap: 4, pad: 8 }, (box) => {
        const chars = [...chat.list.querySelectorAll('.msg-text')].reduce((sum, el) => sum + el.textContent.length, 0);
        const parts = [['System prompt', 164, 'bg-amber-400/80'], ['Tools', chat.list.querySelector('[data-tool]') ? 486 : 0, 'bg-orange-400/80'], ['Conversation', Math.ceil(chars / 4), 'bg-blue-400/80']].filter((part) => part[1]);
        const id = idOf(chat.key());
        box.className = 'tdp-menu owui page-popup';
        T.fill(box, html`<div class="app-dropdown-menu z-50 w-80 max-w-[calc(100vw-1rem)] rounded-xl border border-base-100 bg-base-0 px-3 py-2 text-xs text-base-600 shadow-lg dark:border-base-800 dark:bg-base-850 dark:text-base-400"><div class="mb-0.5 text-base-400 dark:text-base-500">Status</div><div class="space-y-0.5 text-xs"><div class="rounded-xl py-0.5 text-base-600 dark:text-base-400"><div class="flex min-h-4 items-baseline gap-1.5"><span class="min-w-0 flex-1 truncate">Context</span><span class="shrink-0 text-base-500">${short(parts.reduce((sum, part) => sum + part[1], 0))} tokens</span></div><div class="mt-1.5 h-1 overflow-hidden rounded-full bg-base-100 dark:bg-base-0/8"><div class="flex h-full gap-px">${parts.map(([, n, color]) => html`<div class="h-full min-w-0.5 rounded-full ${color}" style="flex: ${n}"></div>`)}</div></div><div class="mt-1.5">${parts.map(([label, n, color]) => html`<div class="flex min-h-5 items-center gap-2"><span class="size-2 shrink-0 rounded-[2px] ${color}"></span><span class="min-w-0 flex-1 truncate">${label}</span><span class="font-mono text-[0.625rem] text-base-500 dark:text-base-400">${short(n)}</span></div>`)}</div></div><div class="flex min-h-5 items-center gap-3 text-base-600 dark:text-base-400"><span class="flex-1 whitespace-nowrap">Chat ID</span><button type="button" class="chat-id min-w-0 max-w-[18rem] truncate font-mono text-[0.625rem] text-base-500 underline-offset-2 transition-colors duration-75 hover:text-base-700 hover:underline dark:hover:text-base-200">${id}</button></div></div></div>`);
        T.on(box, 'click', '.chat-id', (button) => { copy(id); flash(button, 'Copied', id); });
      });
    },
  });
})();
