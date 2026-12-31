/**
 * Colors for the code in notes, as Open WebUI has them there: highlight.js with GitHub's
 * colors, light and dark. T.colors() colors every block on the page that names its language.
 *
 * People type in a note, so no element goes into its text. The browser paints ranges of it
 * instead (CSS custom highlights), which leaves the caret, undo and copying alone.
 */
window.TDPMock.add({
  name: 'colors',
  css: `
.tiptap pre.hljs { color: #24292e; }
::highlight(code-red) { color: #d73a49; }
::highlight(code-purple) { color: #6f42c1; }
::highlight(code-blue) { color: #005cc5; }
::highlight(code-string) { color: #032f62; }
::highlight(code-orange) { color: #e36209; }
::highlight(code-green) { color: #22863a; }
::highlight(code-gray) { color: #6a737d; }
.dark .tiptap pre.hljs { color: #c9d1d9; }
.dark ::highlight(code-red) { color: #ff7b72; }
.dark ::highlight(code-purple) { color: #d2a8ff; }
.dark ::highlight(code-blue) { color: #79c0ff; }
.dark ::highlight(code-string) { color: #a5d6ff; }
.dark ::highlight(code-orange) { color: #ffa657; }
.dark ::highlight(code-green) { color: #7ee787; }
.dark ::highlight(code-gray) { color: #8b949e; }
`,
  run(T) {
    const words = (list) => `\\b(?:${list.replace(/ /g, '|')})\\b`;
    const QUOTED = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/.source, NUMBER = /\b\d[\d_]*(?:\.\d+)?(?:e[-+]?\d+)?\b|\B\.\d+\b/.source;

    // For each language what to look for, the first that fits wins: [color, pattern]
    const HASH = ['gray', '#.*'];
    const LANGUAGES = {
      javascript: [
        ['gray', /\/\/.*|\/\*[\s\S]*?\*\//.source], ['string', QUOTED + /|`(?:\\.|[^`\\])*`/.source], ['blue', NUMBER],
        ['purple', /(?<=\b(?:function|class)\s+)[\w$]+/.source],
        ['red', words('const let var function return if else for while do of in new class extends import from export default async await try catch finally throw typeof instanceof switch case break continue delete void yield this super console window document self module')],
        ['blue', words('true false null undefined NaN Infinity')],
        ['orange', words('Math Object Array String Number Boolean Date JSON Map Set Promise RegExp Error Float32Array Uint8Array setTimeout setInterval clearTimeout parseInt parseFloat')],
        ['purple', /[\w$]+(?=\()/.source], ['blue', /\b[A-Z][A-Z\d_]+\b|[\w$]+(?=\s*:(?!:))/.source],
      ],
      python: [
        HASH, ['string', /[rfbu]?(?:"""[\s\S]*?"""|'''[\s\S]*?''')|[rfbu]?/.source + `(?:${QUOTED})`], ['blue', NUMBER], ['blue', /(?<=^\s*)@[\w.]+/.source],
        ['purple', /(?<=\b(?:def|class)\s+)\w+/.source],
        ['red', words('def class return if elif else for while in is not and or import from as with try except finally raise pass break continue lambda async await yield global nonlocal del assert self')],
        ['blue', words('True False None')],
        ['orange', words('print len range open str int float dict list set tuple bool sorted reversed enumerate zip map filter min max sum abs round any all isinstance getattr setattr format type')],
      ],
      json: [['blue', /"(?:\\.|[^"\\\n])*"(?=\s*:)/.source], ['string', QUOTED], ['blue', `-?${NUMBER}|${words('true false null')}`]],
      bash: [
        ['gray', /(?<=^|\s)#.*/.source], ['string', QUOTED], ['blue', /\$\w+|\$\{[^}]*\}/.source],
        ['red', words('if then else elif fi for in do done while case esac function')], ['orange', /(?<![-\w./])(?:cd|echo|export|source|read|set|unset|exit|test|printf|cp|mv|rm|mkdir|cat|ls|chmod|curl|sudo)(?![-\w./])/.source],
      ],
      nginx: [HASH, ['string', QUOTED], ['red', /(?<=^\s*)\w+(?=[^;{]*\{)/.source], ['blue', /(?<=^\s*)\w+/.source], ['blue', /\$\w+|\b\d+[kmgsd]?\b/i.source]],
    };
    Object.assign(LANGUAGES, { js: LANGUAGES.javascript, py: LANGUAGES.python, sh: LANGUAGES.bash });

    // CSS means something else before a { than after it
    const SELECTOR = [['red', /@[\w-]+/.source], ['string', QUOTED], ['blue', /[#.][\w-]+|\[[^\]]*\]/.source], ['green', /::?[\w-]+/.source], ['blue', /\b\d+[a-z%]*/.source], ['green', /(?<![-\w])[a-z][\w-]*/.source]];
    const RULE = [['red', /@[\w-]+/.source], ['string', QUOTED], ['blue', /(?<=^\s*)[\w-]+(?=\s*:)|#[\da-f]{3,8}\b|(?<![-\w#])[-+]?(?:\d+\.?\d*|\.\d+)(?:%|[a-z]+)?|!important/i.source], ['orange', /(?<![-\w])[\w-]+(?=\()/.source]];
    const compiled = new Map();

    // [color, from, to] of everything with a color
    function parts(text, rules, from = 0) {
      if (!compiled.has(rules)) compiled.set(rules, new RegExp(rules.map(([, pattern]) => `(${pattern})`).join('|'), 'gm'));
      return [...text.matchAll(compiled.get(rules))].filter((m) => m[0]).map((m) => [rules[m.slice(1).findIndex((part) => part !== undefined)][0], from + m.index, from + m.index + m[0].length]);
    }
    function partsOfCss(text) {
      const found = [];
      const rest = text.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, (comment, at) => { found.push(['gray', at, at + comment.length]); return ' '.repeat(comment.length); });
      for (const m of rest.matchAll(/(?:"[^"\n]*"|'[^'\n]*'|[^{};"']|["'])+([{};]?)/g)) found.push(...parts(m[0], m[1] === '{' ? SELECTOR : RULE, m.index));
      return found;
    }
    const partsOf = (text, language) => (language === 'css' ? partsOfCss(text) : LANGUAGES[language] ? parts(text, LANGUAGES[language]) : []);

    // The range from one letter to another, whatever text nodes typing has made of them
    function rangeIn(nodes, from, to) {
      const range = document.createRange();
      let at = 0;
      for (const node of nodes) {
        const end = at + node.length;
        if (from >= at && from < end) range.setStart(node, from - at);
        if (to > at && to <= end) { range.setEnd(node, to - at); break; }
        at = end;
      }
      return range;
    }
    T.colors = () => {
      if (!window.CSS || !CSS.highlights) return;
      const found = { red: [], purple: [], blue: [], string: [], orange: [], green: [], gray: [] };
      for (const code of document.querySelectorAll('.tiptap pre.hljs > code[class*="language-"]')) {
        const nodes = [], walk = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) nodes.push(walk.currentNode);
        const language = code.className.replace(/^.*language-(\S+).*$/, '$1');
        for (const [color, from, to] of partsOf(nodes.map((node) => node.data).join(''), language)) found[color].push(rangeIn(nodes, from, to));
      }
      for (const [color, ranges] of Object.entries(found)) {
        if (ranges.length) CSS.highlights.set('code-' + color, new Highlight(...ranges));
        else CSS.highlights.delete('code-' + color);
      }
    };
  },
});
