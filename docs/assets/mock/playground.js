// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The playground, after components/playground/ of Open WebUI 0.14.3: a chat to put
 * together by hand, a text to go on with, and images. The answers are written here.
 */
window.TDPMock.add({
  name: 'playground',
  icons: {
    pencil: '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"></path></svg>',
    sliders: '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"></path></svg>',
    'minus-circle': '<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"></path></svg>',
    spinner: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12,1A11,11,0,1,0,23,12,11,11,0,0,0,12,1Zm0,19a8,8,0,1,1,8-8A8,8,0,0,1,12,20Z" opacity=".25"></path><path d="M10.14,1.16a11,11,0,0,0-9,8.92A1.59,1.59,0,0,0,2.46,12,1.52,1.52,0,0,0,4.11,10.7a8,8,0,0,1,6.66-6.61A1.42,1.42,0,0,0,12,2.69h0A1.57,1.57,0,0,0,10.14,1.16Z"><animateTransform attributeName="transform" type="rotate" dur="0.75s" values="0 12 12;360 12 12" repeatCount="indefinite"></animateTransform></path></svg>',
  },
  run(T) {
    const { html, icon } = T;
    const LINE = 'border border-base-100/30 dark:border-base-850/30';
    const MAIN = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0 disabled:cursor-not-allowed';
    const SOFT = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-100 px-2.5 text-xs font-normal text-base-800 transition hover:bg-base-100/70 disabled:opacity-60 dark:bg-base-850 dark:text-base-0 dark:hover:bg-base-850/60 disabled:cursor-not-allowed';
    const QUIET = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 disabled:opacity-60 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0';
    const SMALL = 'p-1.5 text-sm font-normal bg-transparent hover:bg-base-100 dark:hover:bg-base-800 text-base-500 dark:text-base-400 transition rounded-lg';
    const TABS = { chat: 'Chat', completions: 'Completions', images: 'Images' };
    const ANSWERS = [
      'No model runs in this preview, so this answer was written before you asked. It is here to show how a text comes in.\n\nA theme for long reading needs three things:\n\n- a background that is not quite black or white\n- text with a contrast of 7 or more\n- one accent color, for links and buttons',
      'Another one that was written beforehand:\n\n| Part | Dark | Light |\n|---|---|---|\n| Page | 16% | 100% |\n| Text | 92% | 25% |\n| Accent | 70% | 55% |\n\nThe numbers are the lightness in OKLCH.',
      'And one with code:\n\n```css\n:root {\n  --color-base-950: oklch(0.16 0.01 260);\n}\n```\n\nIt sets the page behind the chat in dark mode.',
    ];
    const MORE = ' The text goes on from where you left it. It was written beforehand, since no model runs in this preview. Change it as you like, then press Run again to add to it.';
    const S = T.store('playground', {
      tab: 'chat', model: 'Preview Model', system: '', showSystem: false, controls: false, params: {}, runs: 0,
      messages: [{ role: 'user', content: 'What makes a theme easy to read?' }], role: 'user', message: '',
      text: '', prompt: '', sources: [],
    });
    let root, box, running = 0;

    const hint = (role) => `Enter ${role === 'user' ? 'a user' : 'an assistant'} message here`;
    const models = () => html`<select data-model class="bg-transparent ${LINE} rounded-lg py-1 px-2 -mx-0.5 text-sm outline-hidden w-full" aria-label="Model">${T.models().filter((it) => T.baseModels.some((base) => base.id === it.id)).map(({ name }) => html`<option class="bg-base-50 dark:bg-base-700"${T.raw(name === S.model ? ' selected' : '')}>${name}</option>`)}</select>`;
    function grow(field, most = Infinity) {
      field.style.height = 'auto';
      if (field.scrollHeight) field.style.height = Math.min(field.scrollHeight, most) + 'px';
    }
    const growAll = () => { box.querySelectorAll('[data-line], [data-system]').forEach((field) => grow(field)); box.querySelectorAll('[data-message], [data-prompt]').forEach((field) => grow(field, 150)); };

    // ── The three pages ──

    const row = (m, i) => html`<div class="flex gap-2 group"><div class="flex items-start pt-1"><div class="px-2 py-1 text-sm font-normal uppercase min-w-[6rem] text-start rounded-lg transition">${m.role}</div></div><div class="flex-1"><textarea data-line="${i}" id="${m.role}-${i}-textarea" class="w-full bg-transparent outline-hidden rounded-lg p-2 text-sm resize-none overflow-hidden" placeholder="${hint(m.role)}" aria-label="${hint(m.role)}" rows="1">${m.content}</textarea></div><div class="pt-1"><button type="button" class="group-hover:text-base-500 dark:text-base-500 dark:hover:text-base-300 transition" aria-label="Delete" data-do="remove:${i}">${icon('minus-circle', 'w-5 h-5')}</button></div></div>`;
    const PAGES = {
      chat: () => html`<div class="mx-auto w-full md:px-0 h-full relative"><div class="flex flex-col h-full px-2.5"><div class="flex w-full items-center gap-1.5">
<div class="w-full flex-1 rounded-lg text-sm ${LINE} py-1 px-1.5"><div class="flex items-start justify-between cursor-pointer" data-do="system"><div class="flex min-w-0 gap-2 justify-between items-center"><div class="shrink-0 font-normal ms-1.5">System Instructions</div>${!S.showSystem && S.system.trim() ? html`<div class="flex-1 text-base-500 line-clamp-1">${S.system}</div>` : ''}<div class="shrink-0"><button type="button" class="p-1.5 bg-transparent hover:bg-base-0/5 transition rounded-lg" aria-label="System Instructions" aria-expanded="${String(S.showSystem)}">${icon(S.showSystem ? 'up' : 'pencil', 'size-3.5')}</button></div></div></div>${S.showSystem ? html`<div class="pt-1 px-1.5"><textarea data-system class="w-full h-full bg-transparent resize-none outline-hidden text-sm" placeholder="You're a helpful assistant." aria-label="System Instructions" rows="4">${S.system}</textarea></div>` : ''}</div>
<button type="button" class="${SMALL}" aria-label="More options" data-do="more">${icon('dots', 'size-3.5')}</button></div>
<div class="pb-2.5 flex flex-col justify-between w-full flex-auto overflow-auto h-0" id="messages-container" data-scroll><div class="h-full w-full flex flex-col"><div class="flex-1 p-1"><div class="py-3 space-y-3">${S.messages.map(row)}</div></div></div></div>
<div class="pb-3"><div class="${LINE} w-full px-3 py-2.5 rounded-xl"><div class="py-0.5"><textarea data-message class="w-full h-full bg-transparent resize-none outline-hidden text-sm" rows="2" placeholder="${hint(S.role)}" aria-label="${hint(S.role)}">${S.message}</textarea></div>
<div class="flex justify-between flex-col sm:flex-row items-start sm:items-center gap-2 mt-2"><div class="shrink-0"><button type="button" class="${SOFT}" data-do="role">${S.role === 'user' ? 'User' : 'Assistant'}<span class="sr-only">Switch to ${S.role === 'user' ? 'Assistant' : 'User'} role</span></button></div><div class="flex items-center justify-between gap-2 w-full sm:w-auto"><div class="flex-1">${models()}</div><button type="button" id="playground-controls-toggle" class="${SMALL}" aria-label="Controls" data-do="controls">${icon('sliders', 'size-3.5')}</button><div class="flex gap-2 shrink-0" data-run>${runButtons()}</div></div></div></div></div></div></div>`,
      completions: () => html`<div class="mx-auto w-full md:px-0 h-full"><div class="flex flex-col h-full px-2.5"><div class="pt-0.5 pb-2.5 flex flex-col justify-between w-full flex-auto overflow-auto h-0"><div class="h-full w-full flex flex-col"><div class="flex-1"><textarea id="text-completion-textarea" data-text class="w-full h-full p-3 bg-transparent ${LINE} outline-hidden resize-none rounded-lg text-sm" placeholder="You're a helpful assistant." aria-label="Completions">${S.text}</textarea></div></div></div><div class="pb-3 flex justify-between items-center"><div class="flex-1">${models()}</div><div class="flex gap-2 shrink-0 ms-2" data-run>${runButtons()}</div></div></div></div>`,
      images: () => html`<div class="mx-auto w-full md:px-0 h-full"><div class="flex flex-col h-full px-2.5"><div class="pt-0.5 pb-2.5 flex flex-col justify-between w-full flex-auto overflow-auto h-0" id="images-container"><div class="h-full w-full flex flex-col"><div class="flex-1 p-1"><div class="h-full flex items-center justify-center text-base-400 dark:text-base-600 text-sm">Generated images will appear here</div></div></div></div>
<div class="pb-3"><div class="${LINE} w-full px-3 py-2.5 rounded-xl">${S.sources.length ? html`<div class="flex flex-wrap gap-2 mb-2">${S.sources.map((src, i) => html`<div class="relative group"><img src="${src}" alt="" class="size-10 rounded-xl object-cover"><div class="absolute -top-1 -end-1"><button type="button" class="bg-base-0 text-base-1000 border border-base-0 rounded-full transition" aria-label="Remove image" data-do="drop:${i}">${icon('x', 'size-4')}</button></div></div>`)}</div>` : ''}<div class="py-0.5"><textarea data-prompt class="w-full h-full bg-transparent resize-none outline-hidden text-sm" placeholder="${S.sources.length ? 'Describe the edit...' : 'Describe the image...'}" aria-label="${S.sources.length ? 'Describe the edit...' : 'Describe the image...'}" rows="2">${S.prompt}</textarea></div><div class="flex justify-between items-center gap-2 mt-2"><div class="shrink-0"><input type="file" accept="image/*" multiple hidden data-file><button type="button" class="${SOFT}" data-do="addImage">Add Image</button></div><div class="flex gap-2 shrink-0" data-run>${runButtons()}</div></div></div></div></div></div>`,
    };
    function runButtons() {
      if (running && S.tab === 'images') return html`<button type="button" class="${QUIET}" disabled>${icon('spinner', 'size-4')}Running...</button>`;
      if (running) return html`<button type="button" class="${QUIET}" data-do="stop">${S.tab === 'chat' ? '' : icon('spinner', 'size-4')}Cancel</button>`;
      return html`${S.tab === 'chat' ? html`<button type="button" class="${SOFT}" data-do="add"${T.raw(S.message ? '' : ' disabled')}>Add</button>` : ''}<button type="button" class="${MAIN}" data-do="run"${T.raw(S.tab === 'images' && !S.prompt.trim() ? ' disabled' : '')}>Run</button>`;
    }
    const drawRun = () => T.fill(box.querySelector('[data-run]'), runButtons());
    function show() {
      T.fill(root.querySelector('[data-tabs]'), Object.entries(TABS).map(([key, label]) => html`<a role="link" tabindex="0" draggable="false" data-do="tab:${key}"${key === S.tab ? T.raw(' aria-current="page"') : ''} class="min-w-fit cursor-pointer px-1 text-sm ${key === S.tab ? '' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'} transition select-none">${label}</a>`));
      T.fill(box, PAGES[S.tab]());
      growAll();
      T.save();
    }
    function toEnd() { const at = box.querySelector('[data-scroll]'); if (at) at.scrollTop = at.scrollHeight; }

    // ── Running ──

    // Hands a text over in small pieces, as a model does
    function stream(text, take) {
      const pieces = text.match(/\s*\S+/g);
      running = setInterval(() => { if (pieces.length) take(pieces.shift()); else stop(); }, 45);
      drawRun();
    }
    function stop() {
      clearInterval(running);
      running = 0;
      drawRun();
      T.save();
    }
    function add() {
      if (!S.message) return;
      S.messages.push({ role: S.role, content: S.message });
      S.message = '';
    }
    const RUN = {
      chat() {
        add();
        if (S.messages.at(-1)?.role !== 'assistant') S.messages.push({ role: 'assistant', content: '' });
        const answer = S.messages.at(-1);
        show();
        toEnd();
        stream(ANSWERS[S.runs++ % ANSWERS.length], (piece) => {
          answer.content += piece;
          const i = S.messages.indexOf(answer), field = box.querySelector(`[data-line="${i}"]`);
          if (i < 0) return stop();
          if (!field) return;
          field.value = answer.content;
          grow(field);
          toEnd();
        });
      },
      completions() {
        stream(MORE, (piece) => {
          S.text += piece;
          const field = box.querySelector('[data-text]');
          if (field) { field.value = S.text; field.scrollTop = field.scrollHeight; }
        });
      },
      images() {
        running = setTimeout(() => { stop(); T.toast('You do not have permission to access this resource. Please contact your administrator for assistance.', 'error'); }, 600);
        drawRun();
      },
    };

    const saved = () => T.toast('Chat exported successfully');
    function asJson() {
      const model = T.baseModels.find((it) => it.name === S.model)?.id || '', at = Date.now(), now = Math.floor(at / 1000), all = [...(S.system ? [{ role: 'system', content: S.system }] : []), ...S.messages];
      const ids = all.map(() => 'xxxxxxxx-xxxx-4xxx-axxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)));
      const messages = Object.fromEntries(all.map((m, i) => [ids[i], { id: ids[i], parentId: ids[i - 1] || null, childrenIds: ids.slice(i + 1, i + 2), role: m.role, content: m.content, timestamp: now, ...(m.role === 'assistant' && { model }) }]));
      T.saveFile(`playground-chat-${at}.json`, [{ chat: { title: 'Playground Chat', models: [model], params: S.system ? { system: S.system } : {}, history: { messages, currentId: ids.at(-1) } }, meta: {}, pinned: false, created_at: now, updated_at: now }]);
      saved();
    }
    function asText() {
      T.saveFile(`playground-chat-${Date.now()}.txt`, [...(S.system ? [{ role: 'system', content: S.system }] : []), ...S.messages].map((m) => `### ${m.role.toUpperCase()}\n${m.content}`).join('\n\n').trim(), 'text/plain');
      saved();
    }

    const DO = {
      tab(key) { if (running) stop(); S.tab = key; show(); },
      system() { S.showSystem = !S.showSystem; show(); },
      more: (_, hit) => T.menu(hit, [{ label: 'Download', icon: 'download', sub: [['Export chat (.json)', asJson], ['Plain text (.txt)', asText]].map(([label, run]) => ({ label, run, off: !S.messages.length })) }]),
      remove(i) { S.messages.splice(+i, 1); show(); },
      role() { S.role = S.role === 'user' ? 'assistant' : 'user'; show(); box.querySelector('[data-do="role"]').focus(); },
      controls: openControls,
      add() { add(); S.role = S.role === 'user' ? 'assistant' : 'user'; show(); toEnd(); box.querySelector('[data-message]').focus(); },
      run: () => RUN[S.tab](),
      stop,
      addImage: () => box.querySelector('[data-file]').click(),
      drop(i) { S.sources.splice(+i, 1); show(); },
    };

    let controls = null;
    function openControls() {
      const el = T.modal(html`<div class="w-[30rem] m-auto max-w-full mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="text-base-700 dark:text-base-100"><div class="flex justify-between px-4 pt-3 pb-1"><div class="text-sm font-medium self-center">Controls</div><button type="button" class="self-center rounded-lg py-1 text-base-500 transition hover:text-base-700 dark:text-base-400 dark:hover:text-base-200 px-0" aria-label="Close" data-close>${icon('x', 'size-4')}</button></div><div class="px-4.5 pb-5 overflow-y-auto max-h-[70vh]" data-params>${T.params(S.params)}</div></div></div>`, '', () => { controls = null; S.controls = false; T.save(); });
      controls = el;
      S.controls = true;
      T.on(el, 'click', '[data-close]', T.closeModal);
      T.onParams(el, () => S.params, (all) => { if (all) T.fill(el.querySelector('[data-params]'), T.params(S.params)); T.save(); });
      T.save();
    }

    // Small copies, since they travel with every rebuild of the frame
    async function addImages(files) {
      for (const file of files) {
        const bitmap = await createImageBitmap(file).catch(() => null);
        if (!bitmap) continue;
        const canvas = document.createElement('canvas'), side = Math.min(bitmap.width, bitmap.height);
        canvas.width = canvas.height = 80;
        canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 80, 80);
        S.sources.push(canvas.toDataURL('image/jpeg', 0.8));
      }
      show();
    }

    function listen() {
      T.on(root, 'click', '[data-do]', (hit) => { const [name, arg] = hit.dataset.do.split(':'); DO[name](arg, hit); });
      T.on(root, 'keydown', '[role="link"]', (hit, e) => { if (e.key === 'Enter') hit.click(); });
      T.on(root, 'keydown', '[data-prompt]', (hit, e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !running && S.prompt.trim()) { e.preventDefault(); RUN.images(); } });
      T.on(root, 'change', '[data-model]', (hit) => { S.model = hit.value; T.save(); });
      T.on(root, 'change', '[data-file]', (hit) => { addImages([...hit.files]); });
      T.on(root, 'dragover', '[data-do="addImage"]', (hit, e) => e.preventDefault());
      T.on(root, 'drop', '[data-do="addImage"]', (hit, e) => { e.preventDefault(); addImages([...e.dataTransfer.files]); });
      T.on(root, 'input', 'textarea', (hit) => {
        const { line } = hit.dataset;
        if (line) S.messages[line].content = hit.value;
        else S[Object.keys(hit.dataset)[0]] = hit.value;
        if (line || 'system' in hit.dataset) grow(hit); else if (!('text' in hit.dataset)) grow(hit, 150);
        if (!running) drawRun();
        T.save();
      });
    }

    T.page('playground', {
      title: 'Playground',
      icon: 'code',
      draw(view) {
        root = T.el(html`<div class="flex flex-col w-full h-full max-h-full transition-width duration-200 ease-in-out max-w-full"><nav class="pb-1 px-1.5 md:px-2.5 drag-region select-none"><div class="flex items-center gap-0.5 md:gap-1"><div class="flex w-full items-center"><div class="flex min-w-0 items-center gap-0.5 md:gap-1 scrollbar-none overflow-x-auto w-fit text-center text-sm font-normal bg-transparent py-1 touch-auto pointer-events-auto" data-tabs></div></div></div></nav><div class="flex-1 min-h-0 max-h-full overflow-y-auto"><div class="flex flex-col justify-between w-full overflow-y-auto h-full" data-box></div></div></div>`);
        box = root.querySelector('[data-box]');
        view.append(root);
        listen();
        show();
      },
      shown() {
        growAll();
        if (S.controls && !controls) openControls();
      },
    });
  },
});
