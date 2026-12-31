/**
 * What leaves the mock: files that a real Open WebUI 0.14.3 takes in. Chats, folders of them,
 * notes, artifacts, calendars, models and the configuration. Nothing comes back in.
 *
 * T.exports holds it. The chats of the mock are markup, so messages() reads a chat's rows
 * into the tree of messages that Open WebUI keeps, with every version of each.
 */
window.TDPMock.add({
  name: 'exports',
  run(T) {
    const SITE = 'https://silentoplayz.github.io/theme-designer-pro-presets/';
    const minutes = (ms) => Math.floor(ms / 1000), DAY = 864e5;
    const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    // The same text always gets the same id
    function idOf(text) {
      let a = 0x811c9dc5, hex = '';
      while (hex.length < 32) {
        for (const c of text + hex.length) a = Math.imul(a ^ c.codePointAt(0), 0x01000193);
        a ^= a >>> 15;
        hex += (a >>> 0).toString(16).padStart(8, '0');
      }
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
    }

    // ── Texts: Markdown that means the same outside of here ──

    // A picture of ours, as a data: address without characters that end a Markdown link
    function picture(name) {
      const src = T.contents.pictures[name];
      return src && src.replace(/^data:image\/svg\+xml,([\s\S]*)$/, (all, text) => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(decodeURIComponent(text)))));
    }
    // A theme and a palette open in the Studio of the website. What else a link here leads to exists only here
    function address(href) {
      const [, kind, id = ''] = href.split('/');
      if (!href.startsWith('/')) return href;
      if (kind === 'themes') return `${SITE}studio/#theme=${encodeURIComponent(id)}.json`;
      if (kind === 'palette') { const [h, c, l] = id.split('-'); return `${SITE}studio/#h=${h}&c=${c}&l=${l}`; }
      return kind === 'pictures' ? picture(id) || '' : '';
    }
    function links(md) {
      return md.split(/(```[\s\S]*?```|`[^`\n]+`)/).map((part, i) => (i % 2 ? part : part.replace(/(!?)\[([^\]]*)\]\((\/[^)\s]*)\)/g, (all, bang, text, href) => {
        const to = address(href);
        return to ? `${bang}[${text}](${to})` : text;
      }))).join('');
    }
    const MARKS = { STRONG: '**', B: '**', EM: '*', I: '*', S: '~~', DEL: '~~' };
    const BLOCK = /^(P|UL|OL|H[1-6]|BLOCKQUOTE|HR|PRE|TABLE|DIV)$/;
    const codeOf = (block) => block.querySelector('.cm-content').textContent;
    function inline(node) {
      if (node.nodeType === 3) return node.data;
      if (node.nodeType !== 1) return '';
      const inside = () => [...node.childNodes].map(inline).join('');
      if (node.matches('[data-citation]')) return node.dataset.citation.split(',').map((n) => `[${n}]`).join('');
      if (node.matches('[data-shown]')) return `![${node.querySelector('img').alt}](${picture(node.dataset.shown) || ''})`;
      if (node.matches('svg, button, .raw-text')) return '';
      if (node.matches('br')) return '\n';
      if (node.matches('code')) return '`' + node.textContent + '`';
      if (node.matches('a[href]')) { const to = address(node.getAttribute('href')), text = inside(); return to && to !== '#' ? `[${text}](${to})` : text; }
      const text = inside(), mark = MARKS[node.nodeName];
      return mark && text.trim() ? text.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${mark}$2${mark}$3`) : text;
    }
    function markdown(el) {
      const parts = [];
      let line = '';
      const end = () => { if (line.trim()) parts.push(line.trim()); line = ''; };
      for (const n of el.childNodes) {
        if (n.nodeType !== 1 || !BLOCK.test(n.nodeName)) { line += inline(n); continue; }
        end();
        if (n.matches('.code-block') || (n.nodeName === 'DIV' && n.querySelector('.code-block'))) parts.push(...[n, ...n.querySelectorAll('.code-block')].filter((it) => it.matches('.code-block')).map((it) => '```' + it.dataset.lang + '\n' + codeOf(it) + '\n```'));
        else if (n.querySelector('tr')) {
          const rows = [...n.querySelectorAll('tr')].map((tr) => `| ${[...tr.children].map((cell) => markdown(cell).replace(/\s*\n+\s*/g, ' ').replace(/\|/g, '\\|')).join(' | ')} |`);
          parts.push([rows[0], '|' + ' --- |'.repeat(n.querySelector('tr').children.length), ...rows.slice(1)].join('\n'));
        } else if (n.matches('hr')) parts.push('---');
        else if (n.matches('pre')) parts.push('```\n' + n.textContent.replace(/\n$/, '') + '\n```');
        else if (n.matches('ul, ol')) parts.push([...n.children].map((li, i) => { const sign = n.matches('ol') ? `${(n.start || 1) + i}. ` : '- '; return sign + markdown(li).replace(/\n\n(?=\s*(?:[-*]|\d+\.) )/g, '\n').replace(/\n(?=.)/g, '\n' + ' '.repeat(sign.length)); }).join('\n'));
        else if (n.matches('blockquote')) parts.push(markdown(n).replace(/^/gm, '> '));
        else if (/^H\d$/.test(n.nodeName)) parts.push('#'.repeat(+n.nodeName[1]) + ' ' + inline(n).trim());
        else { const text = markdown(n); if (text) parts.push(text); }
      }
      end();
      return parts.join('\n\n');
    }

    // ── A chat ──

    const chat = () => window.__tdpChat;
    const rowOf = (key) => document.querySelector(`.side-scroll .side-item[data-chat="${CSS.escape(key)}"]`);
    // The chats in the sidebar, in its order. A folder and a channel can stand in Pinned too
    const mine = () => [...new Set([...document.querySelectorAll('.side-scroll .side-item[data-chat]')].map((row) => row.dataset.chat).filter((key) => key !== 'new' && !key.includes(':') && window.__tdpChats[key]))];
    function modelId(name) {
      const it = [...T.baseModels, ...((T.stored('workspace').items || {}).models || []), ...T.models()].find((one) => one.name === name);
      return it ? it.id : slug(name);
    }
    // "Dec 31, 9:41 AM" beside a message says no year, and is never in the future
    function dateOf(text) {
      const now = new Date();
      let at = new Date(`${text.replace(',', `, ${now.getFullYear()},`)}`).getTime();
      if (!at) return Date.now();
      if (at > Date.now() + DAY) at = new Date(at).setFullYear(now.getFullYear() - 1);
      return at;
    }
    const isText = (el) => el.matches('.msg-text') && !el.closest('.edit-form');

    // What an answer did, in order: Open WebUI's `output`, and the search before it, its statusHistory
    function answerOf(version, id, at) {
      const output = [], found = { statusHistory: [], sources: [] };
      const text = (md) => output.push({ type: 'message', id: `msg_${id.slice(0, 8)}${output.length}`, status: 'completed', role: 'assistant', content: [{ type: 'output_text', text: md }] });
      function call(name, args, result) {
        const call_id = `call_${id.slice(0, 8)}${output.length}`;
        output.push({ type: 'function_call', id: 'fc_' + call_id, call_id, name, arguments: JSON.stringify(args), status: 'completed' }, { type: 'function_call_output', id: 'fco_' + call_id, call_id, output: [{ type: 'input_text', text: result }], status: 'completed' });
      }
      (function walk(el) {
        for (const it of el.children) {
          if (it.matches('template, .edit-form, .buttons, .followups-wrap, .rate-form, .raw-text')) continue;
          const fold = it.querySelector(':scope > button[data-do="fold"]'), seconds = fold && /^Thought for ([\d.]+) seconds/.exec(fold.textContent.trim());
          if (isText(it)) { const md = markdown(it); if (md) text(md); }
          else if (seconds) {
            const quote = it.querySelector('blockquote');
            output.push({ type: 'reasoning', id: `rs_${id.slice(0, 8)}${output.length}`, status: 'completed', start_tag: '<think>', end_tag: '</think>', attributes: { type: 'reasoning_content' }, content: [{ type: 'output_text', text: markdown(quote) }], summary: null, started_at: minutes(at), ended_at: minutes(at) + Number(seconds[1]), duration: Number(seconds[1]) });
          } else if (it.matches('[data-tool]')) {
            const denied = /Denied /.test(it.textContent), said = [...it.querySelectorAll('pre')].pop();
            call(it.dataset.tool, JSON.parse(it.dataset.args), it.querySelector('[data-do="allow"]') ? 'Nobody has answered the request for permission yet.' : said ? said.textContent : denied ? 'Denied by the user' : 'Done.');
          } else if (it.matches('[data-subagent]')) {
            // A subagent is a call too, named after what it was asked to do
            const title = it.querySelector('.truncate').textContent.replace(/^Subagent finished · /, '');
            call('delegate_task', { title, task: title }, markdown(it.querySelector('.markdown-prose-xs')));
          } else if (it.matches('.status-description')) {
            const query = it.querySelector('.line-clamp-1:not(.text-wrap)'), items = window.__tdpDraw.sources.map(({ title, url }) => ({ title, link: url }));
            found.statusHistory.push({ done: true, action: 'web_search', description: 'Searched {{count}} sites', query: query.textContent.trim(), items, urls: items.map((one) => one.link) });
          } else if (it.matches('.sources')) {
            found.sources = window.__tdpDraw.sources.map(({ title, url, text: words, match }) => ({ source: { id: url, name: title, url }, document: [words], metadata: [{ source: url, name: title, title }], distances: [match / 100] }));
          } else walk(it);
        }
      })(version);
      const said = output.filter((it) => it.type === 'message').map((it) => it.content[0].text).join('\n\n');
      return { content: said, ...(output.some((it) => it.type !== 'message') ? { output } : {}), ...Object.fromEntries(Object.entries(found).filter(([, list]) => list.length)) };
    }
    function filesOf(version) {
      return [...version.querySelectorAll('.sent-file')].map((it) => {
        const img = it.querySelector('img[src^="data:"]');
        if (img) return { type: 'image', url: img.getAttribute('src'), name: img.alt };
        const name = (it.querySelector('[title]') || it).title || it.textContent.trim();
        // Only its name is here: the file never left the visitor's browser
        return { type: 'text', name, url: '', status: 'uploaded', file: { data: { content: '' }, meta: { name } } };
      });
    }
    function ratingOf(version) {
      const on = version.querySelector('[data-do="good"][aria-pressed="true"], [data-do="bad"][aria-pressed="true"]');
      if (!on) return {};
      const it = (T.stored('feedback').list || []).find((one) => one.id === version.dataset.feedback) || {};
      return { annotation: { rating: on.dataset.do === 'good' ? 1 : -1, tags: it.tags || [], ...(it.reason ? { reason: it.reason } : {}), ...(it.comment ? { comment: it.comment } : {}), ...(it.grade ? { details: { rating: it.grade } } : {}) } };
    }
    function messages(key, html) {
      const box = document.createElement('template'), all = {};
      let currentId = null, n = 0;
      box.innerHTML = html;
      // The versions of a row are answers to the same message. After the one that is shown come the rows
      // below it, and after each other one those that it keeps in a <template>
      function read(rows, parentId, last, shown) {
        const [row, ...rest] = rows;
        if (!row) { if (shown) currentId = parentId; return; }
        const cards = [...row.querySelectorAll('.side-card')], user = !cards.length && Boolean(row.querySelector('.chat-user'));
        const made = [];
        (cards.length ? cards : [row]).forEach((card, modelIdx) => {
          for (const version of card.querySelector('.branches').children) {
            const id = idOf(`${key}/${n++}`), time = version.querySelector('time.hover-reveal');
            const at = Math.min(Date.now(), Math.max(time ? dateOf(time.textContent) : 0, last + 2e4)), on = !version.hidden && (!cards.length || card.hasAttribute('aria-current'));
            const base = { id, parentId, childrenIds: [], role: user ? 'user' : 'assistant', timestamp: minutes(at) };
            if (user) {
              const files = filesOf(version), said = [...version.querySelectorAll('.msg-text')].filter(isText);
              all[id] = { ...base, content: said.map(markdown).join('\n\n'), ...(files.length ? { files } : {}), models: [] };
            } else {
              const name = (card.querySelector('.ai-model') || { textContent: 'Preview Model' }).textContent.trim(), info = version.querySelector('[data-do="info"]');
              const usage = info && Object.fromEntries([...(info.dataset.tip || '').matchAll(/(\w+_tokens): ([\d,]+)/g)].map(([, what, count]) => [what, Number(count.replace(/,/g, ''))]));
              const next = [...version.querySelectorAll('.followup')].map((it) => it.dataset.tip);
              all[id] = { ...base, ...answerOf(version, id, at), model: modelId(name), modelName: name, modelIdx, done: true, ...(usage && usage.total_tokens ? { usage } : {}), ...(next.length ? { followUps: next } : {}), ...ratingOf(version), ...(version.dataset.routed ? { selectedModelId: modelId(version.dataset.routed), strategy: 'random' in version.dataset ? 'random' : null } : {}) };
            }
            if (parentId) all[parentId].childrenIds.push(id);
            made.push({ id, at, on, version });
          }
        });
        if (!user && parentId) {
          const models = [...new Map(made.map(({ id }) => [all[id].modelIdx, all[id].model])).values()], merged = row.querySelector('.merged .markdown-prose');
          all[parentId].models = models;
          // It hangs on the reply the chat goes on with
          if (merged) all[made.find((it) => it.on).id].merged = { status: true, content: markdown(merged) };
        }
        for (const { id, at, on, version } of made) {
          const kept = version.querySelector(':scope > template');
          read(on ? rest : kept ? [...kept.content.children] : [], id, at, shown && on);
        }
      }
      read([...box.content.querySelectorAll('.message-listitem')], null, 0, true);
      // A question without an answer was for the model of the answers before it
      const models = Object.values(all).find((it) => it.models && it.models.length)?.models || ['preview-model'];
      Object.values(all).forEach((it) => { if (it.models && !it.models.length) it.models = models; });
      return { messages: all, currentId };
    }
    function pathOf({ messages: all, currentId }) {
      const path = [];
      for (let it = all[currentId]; it; it = all[it.parentId]) path.unshift(it);
      return path;
    }
    // What GET /api/v1/chats/{id} answers. by is whose it is, in the file with everybody's chats
    function chatFile(key, by = 'You') {
      const row = rowOf(key), history = messages(key, chat().html(key)), path = pathOf(history), id = idOf('chat/' + key), given = T.contents.chats.find((it) => it.key === key) || !row && T.theirs(key);
      const title = row ? row.querySelector('.label, input.rename').textContent || chat().title(key) : chat().title(key);
      const first = path.length ? path[0].timestamp * 1000 : Date.now(), days = row ? Number(row.dataset.days) || 0 : given ? given.days : 0, made = row ? Number(row.dataset.made) || 0 : given ? given.made || given.days : 0;
      const created_at = minutes(first - Math.max(0, made - days) * DAY), updated_at = path.length ? path[path.length - 1].timestamp : created_at;
      const tags = window.__tdpDialogs.tags[key] || [], last = [...path].reverse().find((it) => it.models);
      return {
        id, user_id: idOf('user/' + by), title,
        chat: { id, title, models: last ? last.models : ['preview-model'], params: {}, history, messages: path, tags, timestamp: created_at * 1000, files: [] },
        updated_at, created_at, share_id: null, archived: Boolean(row && row.hasAttribute('data-archived')), pinned: Boolean(row && row.closest('[data-section-id="pinned"]')), meta: { tags }, folder_id: null,
      };
    }
    const save = (name, list) => T.saveFile(`${name}-${Date.now()}.json`, JSON.stringify(list));
    const chats = (name, keys) => save(name, keys.map((key) => chatFile(key)));
    const chatText = (key) => pathOf(messages(key, chat().html(key))).map((it) => `### ${it.role.toUpperCase()}\n${it.content}`).join('\n\n');

    // ── PDF: one with the text, and one with pictures of the pages as they look here ──

    const A4 = [595.28, 841.89];
    // Each page is a text of drawing commands, or a JPEG that fills it
    function pdf(pages) {
      const bytes = (text) => Uint8Array.from(text, (c) => c.charCodeAt(0) & 255), parts = [], starts = [];
      let size = 0;
      const push = (data) => { const it = typeof data === 'string' ? bytes(data) : data; parts.push(it); size += it.length; };
      const object = (n, head, data) => { starts[n] = size; push(`${n} 0 obj\n${head}`); if (data !== undefined) { push('\nstream\n'); push(data); push('\nendstream'); } push('\nendobj\n'); };
      push('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
      object(1, '<< /Type /Catalog /Pages 2 0 R >>');
      object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + i * 3} 0 R`).join(' ')}] >>`);
      object(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      object(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      pages.forEach((page, i) => {
        const n = 5 + i * 3, text = page.jpeg ? `q ${page.width} 0 0 ${page.height} 0 ${(A4[1] - page.height).toFixed(2)} cm /Im Do Q` : page.text;
        const fill = page.fill ? `${page.fill} rg 0 0 ${A4[0]} ${A4[1]} re f\n` : '';
        object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4[0]} ${A4[1]}] /Contents ${n + 1} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${page.jpeg ? ` /XObject << /Im ${n + 2} 0 R >>` : ''} >> >>`);
        object(n + 1, `<< /Length ${(fill + text).length} >>`, fill + text);
        if (page.jpeg) object(n + 2, `<< /Type /XObject /Subtype /Image /Width ${page.w} /Height ${page.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>`, page.jpeg);
        else object(n + 2, 'null');
      });
      const from = size, count = starts.length;
      push(`xref\n0 ${count}\n0000000000 65535 f \n${starts.slice(1).map((at) => String(at).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${from}\n%%EOF`);
      return new Blob(parts, { type: 'application/pdf' });
    }
    // The characters of the built-in fonts beyond Latin 1, by their numbers there
    const WIN = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153 };
    const winAnsi = (text) => [...text.replace(/→/g, '->').replace(/[\u200b-\u200f\ufe0f]/g, '')].map((c) => (WIN[c] ? String.fromCharCode(WIN[c]) : c.codePointAt(0) < 256 ? c : '?')).join('');
    // As utils/pdf.ts writes it: small letters, 15 mm from the sides and 20 from the top
    function textPdf(text) {
      const pen = document.createElement('canvas').getContext('2d'), SIZE = 8, LEFT = 42.5, TOP = 56.7, LINE = 11.4, WIDE = A4[0] - LEFT * 2, pages = [{ text: '' }];
      pen.font = SIZE * 10 + 'px Helvetica, Arial, sans-serif';
      const wide = (words) => pen.measureText(words).width / 10;
      let y = A4[1] - TOP;
      const put = (line, bold) => {
        if (y < TOP) { pages.push({ text: '' }); y = A4[1] - TOP; }
        pages.at(-1).text += `BT /F${bold ? 2 : 1} ${SIZE} Tf ${LEFT} ${y.toFixed(1)} Td (${winAnsi(line).replace(/[\\()]/g, '\\$&')}) Tj ET\n`;
        y -= LINE;
      };
      for (const line of text.replace(/!\[([^\]]*)\]\(data:[^)]*\)/g, '[$1]').split('\n')) {
        const bold = /^### (USER|ASSISTANT)$/.test(line);
        if (!line.trim()) { y -= LINE / 2; continue; }
        let now = '';
        for (const word of line.replace(/\t/g, '    ').match(/\s*\S+/g)) {
          if (wide(now + word) <= WIDE) { now += word; continue; }
          if (now) put(now, bold);
          now = now ? word.trimStart() : word;
          while (wide(now) > WIDE) { let n = now.length; while (wide(now.slice(0, n)) > WIDE) n--; put(now.slice(0, n), bold); now = now.slice(n); }
        }
        if (now) put(now, bold);
      }
      return pdf(pages);
    }
    // el is drawn 800 pixels wide with all the CSS of this page, in an SVG, since that is what a canvas can
    // take a picture of. like is what it would stand in here, so that the same rules apply to it
    async function lookPdf(el, like) {
      const WIDE = 800, sides = 24, ink = getComputedStyle(document.documentElement), page = ink.getPropertyValue(document.documentElement.classList.contains('dark') ? '--color-base-900' : '--color-base-0').trim();
      let whole = document.createElement('div');
      whole.style.cssText = `width: ${WIDE}px; padding: ${sides}px; box-sizing: border-box; container-type: inline-size; display: block; position: static; height: auto;`;
      whole.append(el);
      const inner = whole;
      for (let up = like; up && up !== document.documentElement; up = up.parentElement) {
        const shell = document.createElement(up === document.body ? 'section' : up.localName);
        shell.className = up.className;
        if (up !== document.body && up.id) shell.id = up.id;
        shell.style.display = 'contents';
        shell.append(whole);
        whole = shell;
      }
      const hold = document.createElement('div');
      hold.setAttribute('aria-hidden', 'true');
      hold.inert = true;
      hold.style.cssText = `position: fixed; left: -5000px; top: 0; width: ${WIDE}px; pointer-events: none;`;
      hold.append(whole);
      document.documentElement.append(hold);
      let tall, taken = [], svg;
      try {
        await document.fonts.ready;
        const top = inner.getBoundingClientRect().top, walk = document.createTreeWalker(inner, NodeFilter.SHOW_TEXT), range = document.createRange();
        tall = Math.ceil(inner.getBoundingClientRect().height);
        while (walk.nextNode()) { if (!walk.currentNode.data.trim()) continue; range.selectNodeContents(walk.currentNode); taken.push(...range.getClientRects()); }
        inner.querySelectorAll('img, tr').forEach((it) => taken.push(it.getBoundingClientRect()));
        taken = taken.filter((it) => it.height).map((it) => [it.top - top, it.bottom - top]);
        // The empty room that an editor keeps below its text would be a page of its own
        if (taken.length) tall = Math.min(tall, Math.ceil(Math.max(...taken.map(([, end]) => end)) + sides));
        const css = [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules].map((rule) => rule.cssText); } catch (e) { return []; } }).join('\n').replace(/(^|[\s,}(])html(?=[\s.:[,{>)])/g, '$1:root');
        const root = document.implementation.createDocument('http://www.w3.org/2000/svg', 'svg').documentElement, style = document.createElement('style'), frame = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject'), body = document.createElement('body');
        style.textContent = css + '\n* { animation: none !important; transition: none !important; }';
        for (const { name, value } of document.documentElement.attributes) if (/^(class|style|lang|dir)$/.test(name)) root.setAttribute(name, value);
        for (const [name, value] of Object.entries({ width: WIDE, height: tall, viewBox: `0 0 ${WIDE} ${tall}` })) root.setAttribute(name, value);
        for (const [name, value] of Object.entries({ x: 0, y: 0, width: WIDE, height: tall })) frame.setAttribute(name, value);
        body.className = document.body.className;
        body.style.cssText = `display: block; margin: 0; padding: 0; width: ${WIDE}px; height: ${tall}px; overflow: hidden; background: none;`;
        body.append(whole);
        frame.append(body);
        root.append(style, frame);
        svg = new XMLSerializer().serializeToString(root).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
      } finally { hold.remove(); }
      const picture = new Image();
      picture.width = WIDE;
      picture.height = tall;
      picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await picture.decode();
      const high = Math.floor(WIDE * A4[1] / A4[0]) - sides * 2, pages = [];
      for (let from = 0; from < tall;) {
        // A page ends between two lines
        let to = Math.min(tall, from + high);
        if (to < tall) for (let hit; (hit = taken.find(([a, b]) => a < to - 0.5 && b > to + 0.5));) { if (hit[0] <= from + high / 3) { to = from + high; break; } to = Math.floor(hit[0]); }
        const sheet = document.createElement('canvas'), pen = sheet.getContext('2d');
        sheet.width = WIDE * 2;
        sheet.height = Math.round((high + sides * 2) * 2);
        pen.fillStyle = page || '#fff';
        pen.fillRect(0, 0, sheet.width, sheet.height);
        pen.drawImage(picture, 0, from, WIDE, to - from, 0, sides * 2, WIDE * 2, (to - from) * 2);
        const jpeg = Uint8Array.from(atob(sheet.toDataURL('image/jpeg', 0.9).split(',')[1]), (c) => c.charCodeAt(0));
        pages.push({ jpeg, w: sheet.width, h: sheet.height, width: A4[0], height: A4[1] });
        from = to;
      }
      return pdf(pages);
    }
    // Safari won't hand out a picture of such an SVG, so there it is the one with the text
    async function savePdf(name, text, el, like) {
      let file;
      if (T.pref('Chat/Stylized PDF Export', true)) file = await lookPdf(el, like).catch(() => null);
      T.saveFile(name + '.pdf', file || textPdf(text()), 'application/pdf');
    }
    function chatLook(key) {
      const box = document.createElement('div');
      box.innerHTML = chat().html(key);
      box.querySelectorAll('template, .branch[hidden], .buttons, .followups-wrap, .rate-form, .edit-form, .branch-pager, .merge, .code-block .buttons, img[src^="http"], [data-do="allow"], [data-do="deny"]').forEach((it) => it.remove());
      return box;
    }

    // ── A calendar as an .ics file ──

    function calendarFile(name, events) {
      const two = (n) => String(n).padStart(2, '0'), esc = (text) => String(text || '').replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
      const day = (at) => { const d = new Date(at); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`; }, time = (at) => { const d = new Date(at); return `${day(at)}T${two(d.getHours())}${two(d.getMinutes())}00`; };
      const utc = (at) => new Date(at).toISOString().replace(/[-:]|\.\d+/g, ''), zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const RULES = { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', monthly: 'FREQ=MONTHLY', yearly: 'FREQ=YEARLY' };
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Theme Designer Pro//Preview//EN', 'X-WR-CALNAME:' + esc(name), 'X-WR-TIMEZONE:' + zone];
      for (const e of events) {
        lines.push('BEGIN:VEVENT', 'UID:' + idOf('event/' + e.id), 'DTSTAMP:' + utc(Date.now()), 'SUMMARY:' + esc(e.title));
        // The last day of an all-day event is the one after it in a file. Others keep the clock of here
        if (e.allDay) lines.push('DTSTART;VALUE=DATE:' + day(e.start), 'DTEND;VALUE=DATE:' + day(new Date(e.end).setHours(24, 0, 0, 0)));
        else if (e.repeat) lines.push('DTSTART:' + time(e.start), 'DTEND:' + time(e.end)); else lines.push('DTSTART:' + utc(e.start), 'DTEND:' + utc(e.end));
        if (RULES[e.repeat]) lines.push('RRULE:' + RULES[e.repeat]);
        if (e.place) lines.push('LOCATION:' + esc(e.place));
        if (e.text) lines.push('DESCRIPTION:' + esc(e.text));
        if (e.alert >= 0) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.title), `TRIGGER:-PT${e.alert}M`, 'END:VALARM');
        lines.push('END:VEVENT');
      }
      // No line is longer than 75 bytes: it goes on in the next one, after a space
      const fold = (line) => { const out = ['']; let n = 0; for (const c of line) { const size = new TextEncoder().encode(c).length; if (n + size > 73) { out.push(' '); n = 1; } out[out.length - 1] += c; n += size; } return out.join('\r\n'); };
      return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
    }

    // ── The configuration: the settings in here that Open WebUI has under a name we know ──

    // [page, row, its name there], and what else than itself its value becomes
    const lower = (v) => v.toLowerCase(), number = (v) => (v === '' || v === undefined ? null : Number(v));
    const CONFIG = [
      ['a:Authentication', 'Default User Role', 'ui.default_user_role', lower], ['a:Authentication', 'New Sign Ups', 'ui.enable_signup'], ['a:Authentication', 'Admin Details', 'auth.admin.show'],
      ['a:Authentication', 'API Keys', 'auth.enable_api_keys'], ['a:Authentication', 'Pending User Overlay Title', 'ui.pending_user_overlay_title', String], ['a:Authentication', 'Pending User Overlay Content', 'ui.pending_user_overlay_content', String],
      ...Object.entries({
        Notes: 'notes.enable', Channels: 'channels.enable', 'Encrypted channels': 'channels.encryption.enable', Teams: 'teams.enable', Tasks: 'tasks.enable', Canvas: 'canvas.enable', Artifacts: 'artifacts.enable', 'User Status': 'users.enable_status', Calendar: 'calendar.enable',
        'Calendar Subscriptions': 'calendar.subscriptions.enable', 'Calendar Publishing': 'calendar.publishing.enable', 'CalDAV Calendars': 'calendar.caldav.enable', Automations: 'automations.enable', 'Automation Webhooks': 'automations.webhooks.enable', Apps: 'apps.enable', Tether: 'tether.enable',
        Folders: 'folders.enable', Memories: 'memories.enable', 'Memory System Context': 'memories.system_context.enable', Comments: 'comments.enable', 'Message Rating': 'ui.enable_message_rating', 'Community Sharing': 'ui.enable_community_sharing', 'Context Compaction': 'chat.context_compaction.enable',
        Notifications: 'notifications.enable', 'User Webhooks': 'ui.enable_user_webhooks', 'Tool Sandbox': 'tools.sandbox.enable', 'Tool Call Labels': 'chat.tool_call_labels.enable', 'Programmatic Tool Calling': 'chat.programmatic_tool_calling.enable', 'Tool Permissions': 'chat.tool_permissions.enable',
        'Auto permissions': 'chat.tool_permissions.auto.enable', 'Tool Search': 'chat.tool_search.enable', 'Load selected skills on demand': 'skills.lazy_loading.enable',
      }).map(([label, name]) => ['a:Features', label, name]),
      ['a:Features', 'Model Response Mode', 'channels.model_response_mode', lower], ['a:Features', 'Response Watermark', 'ui.watermark', String], ['a:Features', 'Tool Output Limit', 'tools.output_max_chars', number], ['a:Features', 'Automation Code Timeout', 'automations.code_timeout', number],
      ...Object.entries({ 'Title Generation': 'title', 'Follow Up Generation': 'follow_up', 'Tags Generation': 'tags', 'Autocomplete Generation': 'autocomplete' }).map(([label, name]) => ['a:System Model', label, `system_model.${name}.enable`]),
      ...Object.entries({ 'Title Generation Prompt': 'title', 'Follow Up Generation Prompt': 'follow_up', 'Tags Generation Prompt': 'tags', 'Query Generation Prompt': 'query', 'Autocomplete Generation Prompt': 'autocomplete', 'Image Prompt Generation Prompt': 'image', 'Prompt Template': 'voice', 'Tools Function Calling Prompt': 'tools' }).map(([label, name]) => ['a:System Model', label, `system_model.${name}.prompt_template`, String]),
      ['a:Subagents', 'Enable subagents', 'subagents.enable'],
    ];
    function configFile() {
      const out = {};
      for (const [page, label, name, to] of CONFIG) {
        const value = T.settingNow(page, label);
        if (value !== undefined) out[name] = to ? to(value) : value === true || value === 'true';
      }
      const banners = (T.stored('search').lists || {}).banners || [];
      out['ui.banners'] = banners.filter((it) => it.on !== false && it.text.trim()).map((it) => ({ id: it.id, type: it.type.toLowerCase(), title: '', content: it.text, dismissible: true, timestamp: minutes(Date.now()) }));
      return out;
    }

    // ── An artifact ──

    // Open WebUI has no way in for the file of an artifact. A chat with the page in it is one: its preview has
    // a button that saves the page as an artifact
    function artifactChat(it) {
      const ids = [idOf(`artifact/${it.id}/0`), idOf(`artifact/${it.id}/1`)], at = minutes(it.at || Date.now()), id = idOf('artifact/' + it.id);
      const all = {
        [ids[0]]: { id: ids[0], parentId: null, childrenIds: [ids[1]], role: 'user', content: `Show me the page "${it.title}".`, timestamp: at, models: ['preview-model'] },
        [ids[1]]: { id: ids[1], parentId: ids[0], childrenIds: [], role: 'assistant', content: 'Here it is. Open its preview, and save it as an artifact from there.\n\n```html\n' + T.artifactPage(it) + '\n```', timestamp: at + 20, model: 'preview-model', modelName: 'Preview Model', modelIdx: 0, done: true },
      };
      return [{ id, user_id: idOf('user/You'), title: it.title, chat: { id, title: it.title, models: ['preview-model'], params: {}, history: { messages: all, currentId: ids[1] }, messages: Object.values(all), tags: [], timestamp: at * 1000, files: [] }, updated_at: at + 20, created_at: at, share_id: null, archived: false, pinned: false, meta: {}, folder_id: null }];
    }

    const cell = (value) => `"${String(value).replace(/"/g, '""')}"`;
    T.exports = {
      site: SITE,
      links, markdown, chatFile, chatText, configFile, calendarFile, CONFIG,
      // From a chat's Download menu
      chat(key, kind) {
        const title = chatFile(key).title;
        if (kind === 'json') return chats('chat-export', [key]);
        if (kind === 'txt') return T.saveFile(`chat-${title}.txt`, chatText(key), 'text/plain;charset=utf-8');
        return savePdf('chat-' + title, () => chatText(key), chatLook(key), chat().list);
      },
      all: () => chats('chat-export', mine()),
      archived: () => chats('archived-chat-export', mine().filter((key) => rowOf(key).hasAttribute('data-archived'))),
      folder: (f) => chats(`folder-${f.name}-export`, mine().filter((key) => { const box = rowOf(key).closest('.side-folder'); return box && box.dataset.id === f.id; })),
      everybody: () => save('all-chats-export', [...mine().map((key) => chatFile(key)), ...[...[...T.contents.shared, ...T.contents.rated].map((it) => it.key).filter((key) => !T.isChatGone(key)), ...T.countedChats()].map((key) => [key, T.theirs(key)]).filter(([, it]) => it).map(([key, it]) => chatFile(key, it.by))]),
      users: () => T.saveFile('users.csv', ['id,name,email,role', ...T.stored('places:users').list.map((u) => [idOf('user/' + u.name), u.name, u.email, u.role].map(cell).join(','))].join('\n'), 'text/csv;charset=utf-8;'),
      config: () => save('config', configFile()),
      calendar: (c, events) => T.saveFile(`${c.name}.ics`, calendarFile(c.name, events), 'text/calendar;charset=utf-8'),
      // The PDF of a note: look is its page as markup
      note(title, md, look, like) {
        const box = document.createElement('div');
        box.innerHTML = look;
        return savePdf(title, () => md, box, like);
      },
      artifact: (it) => [
        { label: 'Web page (.html)', run: () => T.saveFile(it.title + '.html', T.artifactPage(it), 'text/html;charset=utf-8') },
        { label: 'Chat with the page (.json)', run: () => save('chat-export', artifactChat(it)) },
      ],
      // Where Open WebUI takes in chats and the like. Here it stays one way
      noImport: () => T.toast('Nothing can be imported here. What you export opens in your own Open WebUI', 'error'),
    };
  },
});
