// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The editor for code, after common/CodeEditor.svelte and chat/FileNav/FileCodeEditor.svelte of
 * Open WebUI 0.14.3. Both are CodeMirror. T.code(element, options) puts one into an element:
 *
 *   text, source    what is in it, or the file on GitHub it waits for, as T.latest takes it
 *   kind            'python', or 'markdown' for the files of skills and knowledge
 *   readOnly, label, hint
 *   onInput(text)   after an edit by the person
 *   onLoad(text)    when the file of `source` is there
 *
 * and returns { text(), set(text), focus() }. text() is undefined until the file is there.
 *
 * The whole text is in one <textarea>, so typing, undo, selecting and copying are the browser's
 * own, with 20,000 lines as well. Its letters are see-through. The lines near the visible part
 * lie over it in their colors, and only those are in the page.
 */
window.TDPMock.add({
  name: 'code',
  css: `
.code-editor { --pad: 4px; --fg: var(--color-base-1000); --number: #6c6c6c; --row: #cceeff44; --number-row: #e2f2ff; --picked: #d7d4f0; --caret: #000; }
.dark .code-editor { --fg: #abb2bf; --number: #7d8799; --row: #6699ff0b; --number-row: #2c313a; --picked: #3e4451; --caret: #528bff; }
.code-editor.markdown { --pad: 0.5rem; --bg: var(--color-base-0); --fg: var(--color-base-700); --number: color-mix(in oklab, var(--fg) 48%, var(--bg)); --row: color-mix(in oklab, var(--fg) 6%, transparent); --number-row: var(--row); }
.dark .code-editor.markdown { --bg: color-mix(in oklab, var(--color-base-900) 50%, var(--color-base-950)); --fg: var(--color-base-300); }
.code-editor.markdown :is(.cm-editor, .cm-gutters) { background-color: var(--bg) !important; }
.code-editor > .cm-editor > .cm-scroller { position: relative; z-index: 0; display: flex; height: 100%; align-items: flex-start; overflow: auto; overflow-anchor: none; font: inherit; font-family: monospace; line-height: 1.4; tab-size: 4; font-variant-ligatures: no-contextual; color: var(--fg); }
.code-editor .cm-scroller:not(:hover, :active, :focus)::-webkit-scrollbar-thumb { visibility: hidden; }
.code-editor .cm-scroller::-webkit-scrollbar-corner { display: none; }
.code-editor.markdown > .cm-editor > .cm-scroller { font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, monospace; }
.code-editor .cm-scroller > .cm-gutters { position: sticky; inset-inline-start: 0; z-index: 1; display: flex; flex: none; min-height: 100%; padding: 0; color: var(--number); user-select: none; cursor: default; }
.code-editor .cm-scroller > .cm-content { position: relative; flex: 1 0 auto; min-height: 100%; padding: 0; background: none; }
/* What gives the columns their width, the longest number, a fold mark and the longest line, and a thousand lines to measure */
.code-editor .room { visibility: hidden; padding-block: 0; white-space: pre; }
.code-editor .cm-content > .room { position: relative; height: 0; padding: 0 2ch 0 6px; overflow: hidden; }
.code-editor .thousand { position: absolute; }
.code-editor .cm-gutter { position: relative; }
.code-editor .cm-lineNumbers > * { min-width: 20px; padding: 0 3px 0 5px; text-align: right; }
.code-editor .cm-foldGutter > * { min-width: 0; padding: 0 1px; }
.code-editor .rows { position: absolute; inset-inline: 0; top: 0; margin-top: var(--pad); white-space: pre; }
.code-editor .cm-content > .rows { padding: 0 2px 0 6px; }
.code-editor :is(.cm-activeLine, .cm-activeLineGutter) { position: absolute; inset-inline: 0; top: 0; margin-top: var(--pad); background: var(--row); }
.code-editor .cm-activeLineGutter { background: var(--number-row); }
.code-editor textarea { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: var(--pad) 2px var(--pad) 6px; border: 0; border-radius: 0; outline: none; resize: none; overflow: hidden; background: none; font: inherit; letter-spacing: inherit; white-space: pre; tab-size: inherit; color: transparent; caret-color: var(--caret); }
.code-editor textarea::placeholder { color: #888; opacity: 1; }
.code-editor .cm-selectionBackground { position: absolute; inset-inline: 6px 0; margin-top: var(--pad); pointer-events: none; }
.code-editor textarea:focus ~ .cm-selectionBackground { background: var(--picked); }
/* Not quite opaque, or Chrome mixes white into it */
.code-editor textarea::selection { background: color-mix(in srgb, var(--picked) 99.9%, transparent); color: transparent; }
.code-editor .k, .code-editor .w, .code-editor .m { color: #708; } .code-editor .b, .code-editor .u, .code-editor .i, .code-editor .r { color: #219; } .code-editor .n { color: #164; } .code-editor .s { color: #a11; } .code-editor .x { color: #e40; } .code-editor .d { color: #00f; } .code-editor .c { color: #167; } .code-editor .g { color: #940; } .code-editor .a, .code-editor .p { color: #404740; }
.dark .code-editor .k { color: #c678dd; } .dark .code-editor :is(.o, .w, .x, .u) { color: #56b6c2; } .dark .code-editor :is(.m, .n, .c) { color: #e5c07b; } .dark .code-editor .b { color: #d19a66; } .dark .code-editor :is(.v, .h) { color: #e06c75; } .dark .code-editor :is(.f, .d, .i) { color: #61afef; } .dark .code-editor :is(.s, .p) { color: #98c379; } .dark .code-editor :is(.g, .a, .l) { color: #7d8799; } .dark .code-editor .r { color: inherit; }
.code-editor .h { font-weight: 700; text-decoration: underline; } .dark .code-editor .h { text-decoration: none; } .code-editor .l { text-decoration: underline; } .code-editor .t { font-weight: 700; } .code-editor .e { font-style: italic; }
`,
  run(T) {
    const { html, icon } = T;

    // ── Python ──

    // What is open where a line begins, a letter for each, the innermost last: a bracket as it is, ':' for
    // the format in an f-string's braces, and a string as @ to O, 64 plus what these say of it
    const DOUBLE = 1, LONG = 2, RAW = 4, FORMAT = 8;
    const stringAt = (open, i) => { const kind = open.charCodeAt(i) - 64; return kind >= 0 && kind < 16 ? kind : -1; };
    // What a string ends with or is interrupted by: its quotes, an escape, a brace
    const STRINGS = Array.from({ length: 16 }, (_, kind) => {
      const quotes = (kind & DOUBLE ? '"' : "'").repeat(kind & LONG ? 3 : 1);
      const escape = kind & RAW ? '\\\\[^]|([^\\s\\S])' : '(\\\\(?:x[\\da-fA-F]{0,2}|u[\\da-fA-F]{0,4}|U[\\da-fA-F]{0,8}|N\\{[^}"\']*\\}?|[^]|$))';
      return new RegExp(`(${quotes})|${escape}${kind & FORMAT ? '|\\{\\{|(\\{)' : ''}`, 'g');
    });
    const PART = /\s+|(#.*)|([rbfu]{0,2})("""|'''|["'])|(0[xob][\da-f_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:e[+-]?[\d_]+)?j?)|([a-z_\u0080-\uffff][\w\u0080-\uffff]*)|([([{])|([)\]}])|(\.\.\.)|(:=|[-+*/%&|^<>=!~@]+|\.)|[^]/iy;
    const WORDS = new Map([['k', 'for while if elif else try except finally return raise break continue with pass assert await yield from def class global nonlocal lambda import as None'], ['w', 'in not and or is del'], ['m', 'async'], ['b', 'True False']].flatMap(([cls, words]) => words.split(' ').map((word) => [word, cls])));

    // Reads one line, gives put() its parts with the class of their color, and returns what is open after it.
    // `begun` are the brackets and strings that this line leaves open, and `ends` is its last sign
    let begun = [], ends = '';
    function python(line, open, put) {
      let at = 0, last = '';
      begun = [];
      while (at < line.length) {
        const kind = stringAt(open, open.length - 1), inBraces = open.endsWith('{') && (stringAt(open, open.length - 2) >= 0 || open.at(-2) === ':');
        if (kind >= 0) {
          const rule = STRINGS[kind], cls = kind & FORMAT ? 'x' : 's';
          let m;
          rule.lastIndex = at;
          do m = rule.exec(line); while (m && !m[1] && !m[2] && !m[3]);
          put(line.slice(at, m ? m.index : line.length), cls);
          at = m ? m.index + m[0].length : line.length;
          if (!m) break;
          put(m[0], m[1] ? cls : m[2] ? 'x' : '');
          if (m[1]) { open = open.slice(0, -1); begun.pop(); } else if (m[3]) { open += '{'; begun.push({ called: true }); }
          last = m[0];
          continue;
        }
        if (open.endsWith(':')) {
          const end = line.slice(at).search(/[{}]/), text = end < 0 ? line.slice(at) : line.slice(at, at + end);
          put(text, 'm');
          at += text.length;
          if (end < 0) break;
          put(line[at], '');
          if (line[at++] === '{') { open += '{'; begun.push({ called: true }); } else { open = open.slice(0, -2); begun.pop(); }
          continue;
        }
        if (inBraces) {
          const m = /^(?:![rsa](?=[:}])|:)/.exec(line.slice(at, at + 3));
          if (m) {
            const isFormat = m[0] === ':';
            put(m[0], isFormat ? '' : 'm');
            at += m[0].length;
            if (isFormat) open += ':';
            continue;
          }
        }
        PART.lastIndex = at;
        const m = PART.exec(line), text = m[0];
        at += text.length;
        let cls = '';
        if (m[1]) cls = 'g';
        else if (m[3]) {
          const mark = m[2].toLowerCase(), string = (m[3][0] === '"' && DOUBLE) + (m[3].length === 3 && LONG) + (mark.includes('r') && RAW) + (mark.includes('f') && FORMAT);
          open += String.fromCharCode(64 + string);
          begun.push({ text: true });
          cls = string & FORMAT ? 'x' : 's';
        } else if (m[4]) cls = 'n';
        else if (m[5]) {
          const next = line.slice(at, at + 40);
          if ((last === '.' && text !== 'import') || last === '@') cls = 'v';
          else if (WORDS.has(text)) cls = WORDS.get(text);
          else if (!last && /^(match|case)$/.test(text) && /^ +[^=.,)\]:\s]/.test(next) && /:\s*(#.*)?$/.test(line)) cls = 'k';
          else cls = last === 'def' ? 'd' : last === 'class' ? 'c' : /^ *\(/.test(next) ? 'f' : 'v';
        } else if (m[6]) {
          begun.push({ sign: text, depth: open.length, called: last === 'import' || (/[\w)\]"']$/.test(last) && !WORDS.has(last)) });
          open += text;
        } else if (m[7]) {
          begun.pop();
          open = open.slice(0, -1);
        } else if (m[9]) cls = /^\*\*?$/.test(text) && (!last || /^([([{,:]|import|lambda)$/.test(last)) ? 'm' : text === '->' ? '' : text === '@' && !last ? 'a' : 'o';
        put(text, cls, open.length);
        if (cls !== 'g' && text.trim()) last = text;
      }
      ends = last;
      // One with a single quote ends with its line, unless a \ takes it on
      for (let i = 0; i < open.length; i++) {
        const kind = stringAt(open, i);
        if (kind >= 0 && !(kind & LONG) && !/(^|[^\\])(\\\\)*\\$/.test(line)) return open.slice(0, i);
      }
      return open;
    }
    // Blocks and strings fold, and lists, dicts, sets and tuples, but not what is in the brackets of a call or a comprehension
    python.folds = (lines, opens, i) => {
      const after = python(lines[i], opens[i], () => {}), found = begun;
      if (!after) return ends === ':' && !/^\s*match /.test(lines[i]);
      return found.some(({ text, sign, depth, called }) => {
        if (text || called) return Boolean(text);
        let is = null;
        const look = (part, cls, now) => { if (is === null && now === depth + 1 && (part === ',' || part === 'for')) is = part === ','; };
        for (let j = i; is === null && j < lines.length && (j === i || opens[j].length > depth); j++) python(lines[j], opens[j], look);
        return is ?? sign !== '(';
      });
    };

    // ── Markdown ──

    const INLINE = /(`+)(.+?)\1(?!`)|(\*\*|__)(?=\S)(.+?)\3|([*_])(?=\S)([^*_]+?)\5(?!\w)|\[([^\]]+)\]\(([^)\s]*)\)|<(https?:[^>\s]+)>|\\[!-/:-@[-`{-~]/g;
    function inline(text, cls, put) {
      let at = 0;
      const and = (more) => (cls ? cls + ' ' + more : more);
      for (const m of text.matchAll(INLINE)) {
        put(text.slice(at, m.index), cls);
        at = m.index + m[0].length;
        if (m[1]) { put(m[1], and('p')); put(m[2], cls); put(m[1], and('p')); }
        else if (m[3] || m[5]) { const mark = m[3] || m[5], own = and(m[3] ? 't' : 'e'); put(mark, own + ' p'); inline(m[4] || m[6], own, put); put(mark, own + ' p'); }
        else if (m[7]) { put('[', and('l p')); inline(m[7], and('l'), put); put('](', and('l p')); put(m[8], and('l u')); put(')', and('l p')); }
        else if (m[9]) { put('<', and('p')); put(m[9], and('u')); put('>', and('p')); }
        else put(m[0], and('x'));
      }
      put(text.slice(at), cls);
    }
    // `open` is the fence of a block of code
    function markdown(line, open, put) {
      const fence = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (open) {
        const isEnd = fence && fence[1].startsWith(open) && !fence[2].trim();
        put(line, isEnd ? 'p' : '');
        return isEnd ? '' : open;
      }
      if (fence && !fence[2].includes('`')) { put(line.slice(0, line.length - fence[2].length), 'p'); put(fence[2], 'i'); return fence[1]; }
      const head = /^( {0,3}#{1,6})(?=\s|$)/.exec(line);
      if (head) { put(head[0], 'h p'); inline(line.slice(head[0].length), 'h', put); return ''; }
      if (/^ {0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) { put(line, 'r'); return ''; }
      const mark = /^(?:\s*(?:>|[-*+](?=\s)|\d+[.)](?=\s)))*/.exec(line)[0];
      put(mark, 'p');
      inline(line.slice(mark.length), '', put);
      return '';
    }
    // A heading folds what is under it, and a point, a quote, a paragraph or a block of code its other lines
    markdown.folds = (lines, opens, i) => {
      const level = (line) => (/^ {0,3}(#{1,6})(\s|$)/.exec(line) || ['', ''])[1].length, own = level(lines[i]), next = lines[i + 1];
      if (next === undefined || opens[i]) return false;
      if (own) return !(level(next) && level(next) <= own);
      const deep = (line) => line.search(/\S/), begins = /^\s*([-*+>]|\d+[.)])\s/;
      if (begins.test(lines[i])) return deep(next) > deep(lines[i]) || (/^>/.test(next) && /^>/.test(lines[i]) && !/^>/.test(lines[i - 1]));
      return Boolean(opens[i + 1]) || Boolean(lines[i].trim() && next.trim() && !level(next) && !begins.test(next) && !(i && lines[i - 1].trim() && !level(lines[i - 1])));
    };

    // ── The editor ──

    const LANGUAGES = { python, markdown };
    const moved = new WeakMap(); // by their <textarea>, what to do when the caret has moved
    document.addEventListener('selectionchange', () => moved.get(document.activeElement)?.());
    // Where one was in a text, for the frame that is built anew for another mode. The first click ends that
    const places = T.store('code', {});
    let starting = true;
    ['pointerdown', 'keydown'].forEach((type) => window.addEventListener(type, () => { starting = false; }, { capture: true, once: true }));

    function editor(host, value, { source, kind, readOnly, label, hint, onInput }) {
      const language = LANGUAGES[kind], key = source || label;
      T.fill(host, html`<div class="code-editor ${kind} h-full w-full min-w-0 overflow-hidden ${kind === 'python' ? 'text-[0.6875rem]' : 'text-[0.8125rem]'}"><div class="cm-editor"><div class="cm-scroller">
<div class="cm-gutters" aria-hidden="true"><div class="cm-activeLineGutter"></div><div class="cm-gutter cm-lineNumbers"><div class="cm-gutterElement room"></div><div class="cm-gutterElement rows"></div></div><div class="cm-gutter cm-foldGutter"><div class="cm-gutterElement room">›</div><div class="cm-gutterElement rows"></div></div></div>
<div class="cm-content"><div class="room" aria-hidden="true"></div><div class="room" aria-hidden="true"><div class="thousand">${'0'.repeat(100) + '\n'.repeat(1000)}</div></div><div class="cm-activeLine"></div><textarea data-code spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="${label}" placeholder="${readOnly ? '' : hint}"${T.raw(readOnly ? ' readonly' : '')}></textarea><div class="cm-selectionBackground"></div><div class="cm-selectionBackground"></div><div class="rows" aria-hidden="true" inert></div></div></div></div></div>`);
      const at = (selector) => host.querySelector(selector), scroller = at('.cm-scroller'), gutters = at('.cm-gutters'), content = at('.cm-content'), field = at('textarea');
      const [numberRoom, , widest] = host.querySelectorAll('.room'), [numbers, marks, rows] = host.querySelectorAll('.rows'), thousand = at('.thousand'), picked = host.querySelectorAll('.cm-selectionBackground'), active = [at('.cm-activeLine'), at('.cm-activeLineGutter')];
      let lines = [], starts = [], opens = [''], pitch = 0, letter = 0, drawn = -1e9, made = [], head = 0, row = 0, byKey = false, saving = 0;
      let place = starting && places[key]?.length === value.length ? places[key] : null;
      if (!place) delete places[key];

      // While somebody types, nothing is taken out of the page, only written over: Chrome would end the run of
      // typing there, and Ctrl+Z go back letter by letter
      const write = (el, text) => { const node = el.firstChild || el.appendChild(new Text()); if (node.data !== text) node.data = text; };
      function writeLine(line, made) {
        const parts = [...T.el(T.raw(`<div>${made}</div>`)).children];
        while (line.childElementCount < parts.length) line.append(document.createElement('span'));
        [...line.children].forEach((el, i) => { el.className = parts[i]?.className || ''; write(el, parts[i]?.textContent || ''); });
      }
      // In letters. Signs from outside of ASCII are up to two wide, and a tab up to four
      const wide = (text) => text.length + (text.match(/[^\x00-\x7f]/g)?.length || 0) + (text.match(/\t/g)?.length || 0) * 3;
      // Goes through the text from the first line that changed to where everything is as it was
      function read(text) {
        const now = text.split('\n'), was = lines, before = opens, most = Math.min(now.length, was.length);
        let from = 0, same = 0;
        while (from < most && now[from] === was[from]) from++;
        while (same < most - from && now[now.length - 1 - same] === was[was.length - 1 - same]) same++;
        lines = now;
        opens = before.slice(0, from + 1);
        const skip = () => {};
        for (let i = from; i < now.length; i++) {
          const old = i - now.length + was.length;
          if (i >= now.length - same && opens[i] === before[old]) { opens = opens.concat(before.slice(old + 1)); break; }
          opens.push(language(now[i], opens[i], skip));
        }
        let sum = 0, record = -1, longest = '';
        starts = now.map((line) => { const start = sum; sum += line.length + 1; return start; });
        for (const line of now) if (line.length * 4 > record && wide(line) > record) { record = wide(line); longest = line; }
        write(widest, longest);
        write(numberRoom, '9'.repeat(String(now.length).length));
      }
      function draw(anew, typing) {
        if (!pitch) return;
        const top = Math.floor(scroller.scrollTop / pitch), seen = Math.ceil(scroller.clientHeight / pitch);
        // A screen more on either side is there, so that scrolling meets no gap
        if (!anew && Math.abs(top - drawn) < seen / 2) return;
        const from = Math.max(0, Math.min(top, lines.length) - seen), to = Math.min(lines.length, top + 2 * seen);
        let out, last, count = '', folds = '';
        const was = made, put = (text, cls) => {
          if (text && cls !== last) { out += `${out && '</span>'}<span class="${cls}">`; last = cls; }
          out += T.esc(text);
        };
        made = [];
        for (let i = from; i < to; i++) {
          out = '';
          last = null;
          language(lines[i], opens[i], put);
          put('\n', last || '');
          made.push(out + '</span>');
          count += i + 1 + '\n';
          folds += (language.folds(lines, opens, i) ? '⌄' : '') + '\n';
        }
        if (typing) {
          while (rows.childElementCount < made.length) rows.append(document.createElement('div'));
          [...rows.children].forEach((line, i) => { line.hidden = i >= made.length; if (!line.hidden && made[i] !== was[i]) writeLine(line, made[i]); });
        } else T.fill(rows, T.raw(made.map((line) => `<div>${line}</div>`).join('')));
        write(numbers, count);
        write(marks, folds);
        for (const el of [rows, numbers, marks]) el.style.top = from * pitch + 'px';
        drawn = top;
      }
      function size() {
        for (const el of [content, gutters]) el.style.height = `calc(${lines.length * pitch}px + 2 * var(--pad))`;
        active.forEach((el) => { el.style.height = pitch + 'px'; });
      }
      function rowOf(at) {
        let from = 0, to = starts.length;
        while (to - from > 1) { const mid = (from + to) >> 1; if (starts[mid] <= at) from = mid; else to = mid; }
        return from;
      }
      const left = (at, line) => wide(lines[line].slice(0, at - starts[line])) * letter;
      // The line of the caret. Of a selection the browser marks the letters, and this the lines up to the right edge
      function mark() {
        const from = rowOf(field.selectionStart), to = rowOf(field.selectionEnd), [first, others] = picked;
        [head, row] = field.selectionDirection === 'backward' ? [field.selectionStart, from] : [field.selectionEnd, to];
        active.forEach((el) => { el.style.top = row * pitch + 'px'; });
        Object.assign(first.style, { top: from * pitch + 'px', height: (to > from ? pitch : 0) + 'px', left: 6 + left(field.selectionStart, from) + 'px' });
        Object.assign(others.style, { top: (from + 1) * pitch + 'px', height: Math.max(0, to - from - 1) * pitch + 'px' });
      }
      // The browser only does this for a field it can scroll by itself, and knows nothing of the numbers over the left edge
      function reveal() {
        const { scrollTop, scrollLeft, clientHeight, clientWidth } = scroller, y = row * pitch, x = left(head, row), end = content.offsetLeft + x + 4 * letter;
        if (y < scrollTop) scroller.scrollTop = y; else if (y + pitch + 8 > scrollTop + clientHeight) scroller.scrollTop = y + pitch + 8 - clientHeight;
        if (x < scrollLeft) scroller.scrollLeft = x; else if (end > scrollLeft + clientWidth) scroller.scrollLeft = end - clientWidth;
      }
      function keepPlace() {
        clearTimeout(saving);
        saving = setTimeout(() => {
          if (!pitch || !field.isConnected) return;
          places[key] = { length: field.value.length, line: scroller.scrollTop / pitch, left: scroller.scrollLeft, from: field.selectionStart, to: field.selectionEnd };
          T.save();
        }, 200);
      }
      function show(text) {
        field.value = text;
        field.setSelectionRange(place?.from || 0, place?.to || 0);
        read(field.value);
      }

      show(value);
      moved.set(field, () => {
        mark();
        if (byKey) reveal();
        byKey = false;
        keepPlace();
      });
      field.addEventListener('keydown', (e) => {
        byKey = /^(Arrow|Home|End)/.test(e.key);
        if (!/^Page(Up|Down)$/.test(e.key) || e.ctrlKey || e.altKey || e.metaKey) return;
        // To the browser a page is the whole field
        e.preventDefault();
        const by = (Math.floor(scroller.clientHeight / pitch) - 1) * (e.key === 'PageUp' ? -1 : 1), to = Math.max(0, Math.min(lines.length - 1, row + by));
        const now = starts[to] + Math.min(head - starts[row], lines[to].length), from = !e.shiftKey ? now : head === field.selectionStart ? field.selectionEnd : field.selectionStart;
        scroller.scrollTop += by * pitch;
        field.setSelectionRange(Math.min(from, now), Math.max(from, now), now < from ? 'backward' : 'forward');
        byKey = true;
      });
      scroller.addEventListener('scroll', () => { draw(); keepPlace(); }, { passive: true });
      field.addEventListener('input', () => {
        read(field.value);
        size();
        draw(true, true);
        mark();
        reveal();
        onInput?.(field.value);
        keepPlace();
      });
      // A browser rounds the height of a line, which over 20,000 of them adds up to hundreds of pixels. So it
      // is measured, over a thousand lines, and is 0 while the page isn't shown
      const sizes = new ResizeObserver((all) => {
        const own = all.find(({ target }) => target === thousand), line = place ? place.line : pitch && scroller.scrollTop / pitch;
        if (!scroller.clientHeight) return;
        if (own) { pitch = own.borderBoxSize[0].blockSize / 1000; letter = own.borderBoxSize[0].inlineSize / 100; }
        size();
        mark();
        if (own && line) scroller.scrollTop = line * pitch;
        if (place) scroller.scrollLeft = place.left;
        place = null;
        draw(true);
      });
      sizes.observe(thousand);
      sizes.observe(scroller);
      return { field, show(text) { place = null; show(text); size(); mark(); draw(true); } };
    }

    T.code = (host, options) => {
      const o = { kind: 'python', label: 'Code Editor', hint: 'Enter your code here...', ...options };
      let made = o.text === undefined ? null : editor(host, o.text, o), wanted = false;
      function load() {
        const wait = T.el(html`<div class="flex items-center justify-center h-full" role="status" aria-label="Loading..."><div class="pb-16">${icon('spinner', 'size-5')}</div></div>`);
        host.replaceChildren(wait);
        T.latest(o.source).then((text) => {
          if (!wait.isConnected) return;
          made = editor(host, text, o);
          if (wanted) made.field.focus({ preventScroll: true });
          o.onLoad?.(made.field.value);
        }, () => {
          if (!wait.isConnected) return;
          T.fill(host, html`<div class="p-4 text-xs"><p role="alert">${o.home ? 'openwebui.com' : 'GitHub'} didn’t answer, so the code isn’t here yet.</p>${o.home && html`<p class="mt-1 break-all">It is at ${o.home}</p>`}<button type="button" class="mt-2">Try again</button></div>`);
          host.querySelector('button').addEventListener('click', load);
        });
      }
      if (!made) load();
      return {
        text: () => made?.field.value,
        set(text) { if (made) made.show(text); else made = editor(host, text, o); },
        focus() { wanted = true; made?.field.focus({ preventScroll: true }); },
      };
    };

    // common/DiffEditorModal.svelte: another version of a text, pasted in and looked at beside one's own
    // before it takes its place. T.compareRevision({ text, kind, apply(text) {} })
    T.compareRevision = ({ text: was, kind = 'markdown', apply }) => {
      const SMALL = 'inline-flex h-6 min-w-6 shrink-0 items-center justify-center gap-1.5 rounded-md bg-base-100 px-2 text-xs transition disabled:opacity-40 dark:bg-base-850', FIRST = 'inline-flex h-6 min-w-6 shrink-0 items-center justify-center gap-1.5 rounded-md bg-base-900 px-2 text-xs text-base-0 transition dark:bg-base-100 dark:text-base-900';
      const texts = { a: was, b: '' }, count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
      let comparing = false, at = 0;
      const el = T.modal(html`<div style="width: calc(100vw - 2rem); height: calc(100dvh - 2rem)" class="m-auto flex flex-col overflow-hidden rounded-2xl bg-base-0 text-xs dark:bg-base-900 dark:text-base-200" data-revision></div>`, ''), root = el.querySelector('[data-revision]');
      function close() {
        if (texts.b || texts.a !== was) T.confirm('Discard comparison changes?', 'Your changes in this comparison will be discarded. The original draft will stay unchanged.', T.closeModal, null, 'Discard');
        else T.closeModal();
      }
      const spots = () => [...root.querySelectorAll('.pair, .gap')].filter((row, i, all) => row.querySelector('.add, .del') && !all[i - 1]?.querySelector('.add, .del'));
      function draw() {
        const lines = (side) => texts[side].split('\n').length;
        T.fill(root, html`<header class="flex shrink-0 flex-wrap items-center gap-2 px-5 pt-4 pb-2"><h2 class="min-w-0 flex-1 truncate font-medium">Compare revision</h2>${comparing ? html`<span class="whitespace-nowrap text-base-500" role="status" data-where></span><button type="button" class="${SMALL}" aria-label="Previous change" title="Previous change" data-step="-1">↑</button><button type="button" class="${SMALL}" aria-label="Next change" title="Next change" data-step="1">↓</button><button type="button" class="${SMALL}" data-swap>Edit</button>` : html`<button type="button" class="${FIRST}" data-swap>Compare</button>`}<button type="button" class="shrink-0 text-base-500 hover:text-base-900 dark:hover:text-base-0" aria-label="Close" data-shut>${icon('x', 'size-4')}</button></header>
<div class="min-h-0 min-w-0 flex-1 overflow-x-auto px-4"><div class="flex h-full min-w-[640px] flex-col"><div class="grid shrink-0 grid-cols-2 gap-4 py-2">${[['a', 'Original'], ['b', 'Proposed revision']].map(([side, label]) => html`<div class="flex min-w-0 items-center gap-2 rounded-lg bg-base-50/70 px-3 py-2 text-base-500 dark:bg-base-0/[0.03]"><span class="block truncate font-medium">${label}</span><span class="whitespace-nowrap ${side === 'a' ? 'text-red-600 dark:text-red-400' : 'text-teal-700 dark:text-teal-400'}" data-many="${side}"></span><span class="ml-auto whitespace-nowrap text-[11px]" data-lines="${side}">${count(lines(side), 'line')}</span><button type="button" class="shrink-0 rounded px-1 hover:text-base-900 dark:hover:text-base-0" data-take="${side}">Copy</button></div>`)}</div>
${comparing ? html`<div class="min-h-0 flex-1 overflow-auto" data-changes>${T.diffText(texts.a, texts.b, true)}</div>` : html`<div class="grid min-h-0 flex-1 grid-cols-2 gap-4"><div class="min-h-0 min-w-0" data-side="a"></div><div class="min-h-0 min-w-0" data-side="b"></div></div>`}</div></div>
<footer class="flex shrink-0 flex-wrap items-center gap-2 px-5 py-3"><p class="mr-auto text-base-500">Apply uses the proposed revision on the right. Save your draft afterward.</p><button type="button" class="${SMALL}" data-shut>Cancel</button><button type="button" class="${FIRST}" data-apply>Apply to draft</button></footer>`);
        if (comparing) {
          for (const [side, cls, one] of [['a', '.del', 'removal'], ['b', '.add', 'addition']]) root.querySelector(`[data-many="${side}"]`).textContent = `${side === 'a' ? '−' : '+'} ${count(root.querySelectorAll(cls).length, one)}`;
          at = 0;
          step(0);
        } else ['a', 'b'].forEach((side) => {
          const field = T.code(root.querySelector(`[data-side="${side}"]`), { text: texts[side], kind, label: side === 'a' ? 'Original' : 'Proposed revision', hint: side === 'a' ? '' : 'Paste a proposed revision here...', onInput(text) { texts[side] = text; root.querySelector(`[data-lines="${side}"]`).textContent = count(lines(side), 'line'); } });
          if (side === 'b') field.focus();
        });
      }
      function step(by) {
        const all = spots();
        at = Math.max(0, Math.min(all.length - 1, at + by));
        root.querySelector('[data-where]').textContent = all.length ? `Change ${at + 1} of ${all.length}` : 'No differences';
        root.querySelectorAll('[data-step]').forEach((button) => { button.disabled = !all.length || at === (button.dataset.step > 0 ? all.length - 1 : 0); });
        if (by) all[at].scrollIntoView({ block: 'center' });
      }
      T.on(root, 'click', '[data-swap]', () => { comparing = !comparing; draw(); });
      T.on(root, 'click', '[data-step]', (hit) => step(Number(hit.dataset.step)));
      T.on(root, 'click', '[data-shut]', close);
      T.on(root, 'click', '[data-take]', (hit) => T.copy(texts[hit.dataset.take]));
      T.on(root, 'click', '[data-apply]', () => { T.closeModal(); apply(texts.b); });
      draw();
    };
  },
});
