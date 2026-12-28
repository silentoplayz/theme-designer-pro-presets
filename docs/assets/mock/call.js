// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Voice mode: a small window above everything but the toasts, after
 * chat/MessageInput/CallPanel.svelte, CallOverlay.svelte and utils/floatingPanel.ts
 * of Open WebUI's dev version of December 2026 (commit 5a07623c). It moves, resizes
 * and shrinks to a pill, and the chat goes on below it.
 *
 * T.call.start(), T.call.focus() and T.call.end(): composer.js has the buttons for them.
 * No microphone and no camera is asked for. Who calls is made up, and so is the picture.
 */
(() => {
  const line = (paths, more = '') => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"${more}>${paths}</svg>`;
  const MIC = '<path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"></path>';
  window.TDPMock.add({
    name: 'call',
    icons: {
      'call:mic': line(MIC),
      'call:muted': line(MIC + '<line x1="3" y1="3" x2="21" y2="21"></line>'),
      'call:camera': line('<path d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"></path><path d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"></path>'),
      'call:switch': '<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219Z"></path></svg>',
      'call:end': line('<path d="M3.3 15.4c-.8.3-1.7-.3-1.7-1.2v-2.1c0-.8.3-1.5 1-1.9 5.5-3.5 13.3-3.5 18.8 0 .7.4 1 1.1 1 1.9v2.1c0 .9-.9 1.5-1.7 1.2l-4-1.4a1.3 1.3 0 0 1-.9-1.2v-1.3a15 15 0 0 0-7.6 0v1.3c0 .5-.4 1-.9 1.2Z"></path>'),
      'call:grow': line('<path d="M14.5 4.5h5v5M19.5 4.5l-6 6M9.5 19.5h-5v-5M4.5 19.5l6-6"></path>'),
      'call:shrink': line('<path d="M18.5 10.5h-5v-5M13.5 10.5l6-6M5.5 13.5h5v5M10.5 13.5l-6 6"></path>'),
      'call:x': line('<path d="m6 6 12 12M18 6 6 18"></path>').replace('"1.5"', '"1.75"'),
      'call:corner': '<svg aria-hidden="true" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><path d="M9 2.5 2.5 9M9 6 6 9"></path></svg>',
      'call:dots': '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle class="call-dot" cx="4" cy="12" r="3"></circle><circle class="call-dot" cx="12" cy="12" r="3"></circle><circle class="call-dot" cx="20" cy="12" r="3"></circle></svg>',
    },
    css: `
@layer components {
  #call-panel { z-index: 10002; }
  .call-dot { animation: call-dot 1.05s infinite; }
  .call-dot:nth-child(2) { animation-delay: 0.1s; }
  .call-dot:nth-child(3) { animation-delay: 0.2s; }
}
@keyframes call-dot {
  0%, 57.14% { animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1); transform: translate(0); }
  28.57% { animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33); transform: translateY(-6px); }
  100% { transform: translate(0); }
}
/* Its menu stands over it, and so do tooltips and toasts (preview.js) */
.tdp-menu:has([data-lens]) { z-index: 10003; }
`,
    run(T) {
      const { html } = T, chat = window.__tdpChat, st = T.store('composer');
      const LINES = ['Hey, does this theme work in Light too?', 'And how do I get a warmer gray?', 'Is the small text still easy to read?', 'Thanks, that helps!'];
      const MOODS = ['😄', '🎨', '👀', '😊'];
      const TEXT = { listening: 'Listening...', thinking: 'Thinking...', speaking: 'Tap to interrupt' };
      const BUTTON = 'flex size-8 shrink-0 cursor-pointer items-center justify-center text-base-500 outline-none transition-colors hover:bg-base-100 hover:text-base-800 focus-visible:ring-2 focus-visible:ring-base-300 dark:text-base-400 dark:hover:bg-base-800 dark:hover:text-base-100 dark:focus-visible:ring-base-600';
      const WINDOW = 'fixed top-14 end-3 flex max-w-[calc(100vw-1.5rem)] border border-base-100 bg-base-0/75 text-base-700 shadow-lg backdrop-blur-xl outline-none dark:border-base-800 dark:bg-base-850/75 dark:text-base-200';
      // They reach a little outside the window. Edges before corners, so that the corners are on top
      const EDGES = {
        n: 'inset-x-0 -top-1 h-2.5 cursor-ns-resize', s: 'inset-x-0 -bottom-1 h-2.5 cursor-ns-resize',
        w: 'inset-y-0 -left-1 w-2.5 cursor-ew-resize', e: 'inset-y-0 -right-1 w-2.5 cursor-ew-resize',
        nw: '-left-1 -top-1 size-4 cursor-nwse-resize', ne: '-right-1 -top-1 size-4 cursor-nesw-resize',
        sw: '-bottom-1 -left-1 size-6 cursor-nesw-resize', se: '-bottom-1 -right-1 size-6 cursor-nwse-resize',
      };

      let frame = null, panel = null, timer = 0, heard = 0, level = 0, dragged = false;
      const observer = new ResizeObserver(() => settle());

      // ── What is in the window ──

      // The picture grows with the space it is in, and with the caller's voice
      const sizeOf = (full, small) => (st.call.min ? small[level] : `calc(min(100cqmin, 20rem) * ${full[level]})`);
      function face() {
        const { stage, said, min, camera } = st.call, strip = camera && !min;
        if (stage === 'speaking' && T.pref('Voice/Display Emoji in Call', false)) return html`<div class="transition-all rounded-full" style="font-size: ${strip ? '3.5rem' : sizeOf([0.6, 0.65, 0.7, 0.75], ['1.25rem', '1.375rem', '1.5rem', '1.625rem'])}; width: 100%; text-align: center">${MOODS[(said + MOODS.length - 1) % MOODS.length]}</div>`;
        const dots = strip ? '3rem' : min ? '1.5rem' : 'calc(min(100cqmin, 20rem) * 0.6)';
        if (stage !== 'listening') return html`<div class="text-base-900 dark:text-base-400" style="width: ${dots}; height: ${dots}">${T.icon('call:dots', 'size-full')}</div>`;
        return html`<div data-face class="transition-all bg-cover bg-center bg-no-repeat ${min ? 'rounded-full' : 'rounded-[25%]'}" style="background-image: url('${chat.logo}')"></div>`;
      }
      // Only the size, so that it grows and doesn't jump
      function breathe() {
        const picture = panel.querySelector('[data-face]');
        if (!picture) return;
        picture.style.width = picture.style.height = st.call.camera && !st.call.min ? ['3rem', '3.5rem', '4rem', '4.5rem'][level] : sizeOf([0.6, 0.65, 0.7, 0.75], ['1.625rem', '1.75rem', '1.875rem', '2rem']);
      }
      const button = (act, label, ico, more = '', tip = html` title="${label}"`) => html`<button type="button" data-call="${act}" aria-label="${label}"${tip} class="${BUTTON} ${st.call.min ? 'rounded-full' : 'rounded-lg'} ${more}">${T.icon('call:' + ico, 'size-4')}</button>`;
      function mute() {
        const { muted } = st.call, label = muted ? 'Unmute' : 'Mute';
        return button('mute', label, muted ? 'muted' : 'mic', muted ? 'bg-base-100 text-base-900 dark:bg-base-800 dark:text-base-50' : '', html` aria-pressed="${String(!!muted)}" data-tip="${label} (M)"`);
      }
      // What changes while somebody speaks: the picture, the words below it and the microphone
      function draw() {
        const { stage, muted } = st.call, picture = panel.querySelector('[data-picture]');
        if (picture) T.fill(picture, face());
        breathe();
        if (!st.call.camera) picture.setAttribute('aria-label', stage === 'speaking' ? 'Stop speaking' : 'Voice call');
        panel.querySelector('[data-text]').textContent = stage === 'thinking' ? TEXT.thinking : muted ? 'Muted' : TEXT[stage];
        const now = panel.querySelector('[data-call="mute"]'), focused = document.activeElement === now;
        now.replaceWith(T.el(mute()));
        if (focused) panel.querySelector('[data-call="mute"]').focus();
      }
      // A stand-in for the caller, or the page itself for Screen Share
      function filmed() {
        if (st.call.camera === 'screen') return T.composer.screenshot();
        const canvas = document.createElement('canvas'), paint = canvas.getContext('2d');
        canvas.width = 640;
        canvas.height = 480;
        const wall = paint.createLinearGradient(0, 0, 640, 480);
        wall.addColorStop(0, '#5b6472');
        wall.addColorStop(1, '#2c313a');
        paint.fillStyle = wall;
        paint.fillRect(0, 0, 640, 480);
        paint.fillStyle = '#aab2bf';
        paint.beginPath();
        paint.arc(320, 200, 82, 0, Math.PI * 2);
        paint.fill();
        paint.beginPath();
        paint.ellipse(320, 480, 180, 170, 0, Math.PI, 0);
        paint.fill();
        return canvas.toDataURL('image/jpeg', 0.8);
      }

      // The window itself, anew when it shrinks or grows and when the camera comes or goes
      function build() {
        const { min, camera } = st.call, was = panel.contains(document.activeElement) && document.activeElement.dataset.call;
        const picture = html`<button type="button" data-call="interrupt" data-picture class="${camera && !min ? 'flex justify-center items-center w-full h-20 min-h-20' : ''}"></button>`;
        panel.className = `${WINDOW} ${min ? 'w-64 cursor-grab touch-none items-center gap-0.5 rounded-full p-1.5 select-none active:cursor-grabbing' : 'w-72 flex-col rounded-2xl'}`;
        if (min) panel.setAttribute('aria-describedby', 'call-panel-move-hint'); else panel.removeAttribute('aria-describedby');
        T.fill(panel, html`<span id="call-panel-move-hint" class="sr-only">Use arrow keys to move.${!min && ' Use Shift and arrow keys to resize.'}</span>
          ${!min && html`<button type="button" data-move aria-label="Move" aria-describedby="call-panel-move-hint" title="Drag to move" class="group flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center outline-none select-none active:cursor-grabbing"><span class="h-1 w-8 rounded-full bg-base-200 transition-colors group-hover:bg-base-300 group-focus-visible:bg-base-500 dark:bg-base-700 dark:group-hover:bg-base-600 dark:group-focus-visible:bg-base-400"></span></button>`}
          <div class="flex min-h-0 min-w-0 flex-1 flex-col ${!min && 'overflow-y-auto rounded-b-2xl'}"><div class="flex w-full ${min ? 'items-center gap-2.5' : 'min-h-0 flex-auto flex-col px-3 pb-3'}">
            ${camera && !min && picture}
            <div class="flex items-center justify-center ${min ? 'size-8 shrink-0' : camera ? 'mb-3 aspect-[4/3] min-h-24 w-full flex-auto' : 'min-h-24 w-full flex-[1_1_10rem] [container-type:size]'}">${camera
              ? html`<div class="relative size-full"><img id="camera-feed" alt="" draggable="false" src="${filmed()}" class="absolute inset-0 size-full object-center ${min ? 'rounded-full' : 'rounded-xl'} ${camera === 'screen' && !min ? 'object-contain' : 'object-cover'}">
                ${!min && html`<div class="absolute top-2 start-2"><button type="button" data-call="stop-camera" aria-label="Stop camera" title="Stop camera" class="flex size-7 cursor-pointer items-center justify-center rounded-lg bg-base-1000/40 text-white outline-none backdrop-blur-md transition-colors hover:bg-base-1000/60 focus-visible:ring-2 focus-visible:ring-white/70">${T.icon('call:x', 'size-4')}</button></div>`}</div>`
              : picture}</div>
            <div class="flex min-w-0 items-center justify-between gap-2 ${min ? 'flex-1' : 'w-full shrink-0 ps-1'}">
              <div class="z-10 line-clamp-1 text-[0.8125rem] font-normal" role="status" aria-live="polite"><button type="button" data-call="interrupt" data-text></button></div>
              <div class="z-10 flex shrink-0 items-center gap-0.5">
                ${!min && (camera ? button('lens', 'Switch camera', 'switch', '', html` aria-haspopup="true"`) : button('camera', 'Camera', 'camera', '', html` data-tip="Camera"`))}${mute()}${button('end', 'End call', 'end')}${button('size', min ? 'Expand' : 'Minimize', min ? 'grow' : 'shrink')}
              </div>
            </div>
          </div></div>
          ${!min && html`${Object.entries(EDGES).map(([edges, place]) => html`<div data-edges="${edges}" aria-hidden="true" class="absolute z-10 touch-none select-none ${place}"></div>`)}${T.icon('call:corner', 'pointer-events-none absolute right-1.5 bottom-1.5 size-2.5 text-base-400 dark:text-base-500')}`}`);
        draw();
        shape();
        settle();
        const again = was && panel.querySelector(`[data-call="${was}"]`);
        if (again) again.focus(); else if (was) panel.focus();
      }

      // ── Where it is and how large (floatingPanel.ts) ──

      const least = () => (st.call.camera ? 320 : 184);
      // A dimension that was never resized follows the content, and the place holds the right edge
      const kept = () => (st.window = st.window || {});
      function shape() {
        const { width, height } = kept(), { min } = st.call, moved = kept().x !== undefined;
        panel.style.width = !min && width ? width + 'px' : '';
        panel.style.height = !min && height ? height + 'px' : '';
        panel.style.minHeight = min ? '' : `min(${least()}px, calc(100dvh - 2.25rem))`;
        panel.style.maxHeight = `calc(100dvh - ${moved ? 2.25 : 4.25}rem)`;
      }
      function put(x, y) {
        const { width, height } = panel.getBoundingClientRect();
        const at = { x: Math.max(12, Math.min(x, window.innerWidth - width - 12)), y: Math.max(12, Math.min(y, window.innerHeight - height - 24)) };
        Object.assign(panel.style, { left: at.x + 'px', top: at.y + 'px', right: 'auto' });
        return at;
      }
      // As near to its place as the window allows. It goes back there when there is room again
      function settle() {
        if (panel && kept().x !== undefined) put(kept().x - panel.getBoundingClientRect().width, kept().y);
      }
      function moveTo(x, y) {
        const at = put(x, y);
        Object.assign(kept(), { x: at.x + panel.getBoundingClientRect().width, y: at.y });
        shape();
      }
      function resizeTo(width, height) {
        const fit = (value, low, most) => Math.round(Math.max(Math.min(low, most), Math.min(value, most)));
        if (width !== undefined) kept().width = fit(width, 256, window.innerWidth - 24);
        if (height !== undefined) kept().height = fit(height, least(), window.innerHeight - 36);
        shape();
      }
      // `move` hears how far the pointer is from where it was pressed
      function follow(node, pressed, move) {
        const from = (e) => [e.clientX - pressed.clientX, e.clientY - pressed.clientY];
        dragged = false;
        function drag(e) {
          if (e.pointerId !== pressed.pointerId) return;
          const [x, y] = from(e);
          if (!dragged && Math.hypot(x, y) < 5) return;
          // Not before it is a drag: a captured press never clicks the buttons inside
          if (!dragged) node.setPointerCapture(e.pointerId);
          dragged = true;
          move(x, y);
        }
        function stop(e) {
          if (e.pointerId !== pressed.pointerId) return;
          ['pointermove', 'pointerup', 'pointercancel'].forEach((type, i) => window.removeEventListener(type, i ? stop : drag));
          if (dragged) T.save();
          if (e.type === 'pointercancel') dragged = false;
        }
        ['pointermove', 'pointerup', 'pointercancel'].forEach((type, i) => window.addEventListener(type, i ? stop : drag));
      }
      function press(e) {
        if (e.button) return;
        const edge = e.target.closest('[data-edges]'), start = panel.getBoundingClientRect();
        if (!edge) {
          const node = st.call.min ? panel : e.target.closest('[data-move]');
          if (node) follow(node, e, (x, y) => moveTo(start.left + x, start.top + y));
          return;
        }
        const { edges } = edge.dataset, west = edges.includes('w'), north = edges.includes('n');
        follow(edge, e, (x, y) => {
          // The dragged edge stops at the window's edge, so the opposite one never has to move
          const width = west ? Math.min(start.width - x, start.right - 12) : Math.min(start.width + x, window.innerWidth - 12 - start.left);
          const height = north ? Math.min(start.height - y, start.bottom - 12) : Math.min(start.height + y, window.innerHeight - 24 - start.top);
          resizeTo(/[we]/.test(edges) ? width : undefined, /[ns]/.test(edges) ? height : undefined);
          const now = panel.getBoundingClientRect();
          moveTo(west ? start.right - now.width : start.left, north ? start.bottom - now.height : start.top);
        });
      }
      function arrows(e) {
        const way = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
        if (!way || !(st.call.min || e.target.closest('[data-move]'))) return;
        e.preventDefault();
        e.stopPropagation();
        const { left, top, width, height } = panel.getBoundingClientRect();
        if (e.shiftKey) {
          resizeTo(way[0] ? width + way[0] : undefined, way[1] ? height + way[1] : undefined);
          if (kept().x !== undefined) moveTo(left, top);
        } else moveTo(left + way[0], top + way[1]);
        T.save();
      }

      // ── The call ──

      function to(stage) { st.call.stage = stage; heard = level = 0; draw(); T.save(); }
      // Somebody speaks for a while, then it is quiet, and the line goes into the chat
      function tick() {
        const { call } = st;
        heard += 1;
        if (call.stage === 'thinking' && heard > 8) to('speaking');
        // Reading out takes longer than writing
        if (call.stage === 'speaking' && heard > 45 && !chat.busy(chat.list)) to('listening');
        if (call.stage !== 'listening') return;
        if (call.muted) { heard = 0; if (level) { level = 0; breathe(); } return; }
        level = heard > 8 && heard < 30 ? Math.floor(Math.random() * 4) : 0;
        breathe();
        if (heard < 38) return;
        to('thinking');
        // With the camera on, a picture goes along with what is said
        T.composer.main.say(LINES[call.said++ % LINES.length], call.camera ? [{ name: 'camera.png', type: 'File', url: filmed() }] : []);
      }
      const DO = {
        interrupt() { if (st.call.stage === 'speaking') { chat.stop(chat.list); to('listening'); } },
        mute() { st.call.muted = !st.call.muted; draw(); },
        size() { st.call.min = !st.call.min; build(); },
        camera() { st.call.camera = 'camera'; build(); },
        'stop-camera'() { st.call.camera = ''; build(); },
        lens(hit) {
          T.popup(hit, (menu) => {
            T.fill(menu, [['camera', 'Camera'], ['screen', 'Screen Share']].map(([name, label]) => html`<button type="button" data-lens="${name}" class="flex h-[1.6875rem] w-full items-center gap-2 rounded-xl px-2 text-[0.8125rem] cursor-pointer hover:bg-base-50/40 dark:hover:bg-base-800/40"><div class="flex items-center"><div class="line-clamp-1">${label}</div></div></button>`));
            T.on(menu, 'click', '[data-lens]', ({ dataset }) => { T.closeMenu(); st.call.camera = dataset.lens; build(); T.save(); });
          }, { align: 'start', side: 'top', gap: 6, pad: 16, cls: 'min-w-[11.25rem] p-0.5 dark:bg-base-900 shadow-xs' });
        },
        end: () => T.call.end(),
      };
      function keys(e) {
        if (e.key.toLowerCase() !== 'm' || !T.shortcuts() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
        DO.mute();
        T.save();
      }
      function open() {
        // Class rules reach what is inside of .owui (scripts/mock-css.js), so there is a frame
        // without a box around it. The menu rules of Surfaces pass over such a frame
        frame = T.el(html`<div class="owui page-popup" style="display: contents"><div id="call-panel" role="region" aria-label="Voice call" tabindex="-1"></div></div>`);
        panel = frame.firstElementChild;
        panel.addEventListener('pointerdown', press);
        panel.addEventListener('keydown', arrows);
        // The small window is dragged by any part of it, its buttons included. A click from the
        // keyboard has no detail, and never ends a drag
        panel.addEventListener('click', (e) => {
          const ended = dragged;
          dragged = false;
          if (!st.call.min || !e.detail || !ended) return;
          e.preventDefault();
          e.stopPropagation();
        }, true);
        T.on(panel, 'click', '[data-call]', (hit) => { DO[hit.dataset.call](hit); T.save(); });
        document.body.append(frame);
        build();
        observer.observe(panel);
        window.addEventListener('resize', settle);
        document.addEventListener('keydown', keys);
        heard = 0;
        timer = setInterval(tick, 110);
      }
      T.call = {
        start() {
          // A small screen starts with the small window, so that the chat stays in view
          st.call = { stage: 'listening', said: 0, muted: false, camera: '', min: window.matchMedia('(max-width: 767px)').matches };
          open();
          T.composer.update();
          T.save();
        },
        focus: () => panel.focus(),
        end() {
          const back = panel.contains(document.activeElement) || document.activeElement === document.body;
          clearInterval(timer);
          observer.disconnect();
          window.removeEventListener('resize', settle);
          document.removeEventListener('keydown', keys);
          T.closeMenu();
          frame.remove();
          panel = null;
          st.call = null;
          T.composer.update();
          T.save();
          const again = T.composer.main.root.querySelector('[aria-label="Voice mode"]');
          if (back && again && document.hasFocus()) again.focus();
        },
      };
      // A new mode builds the frame anew, and the call goes on. What was read out is over
      if (st.call) { st.call.stage = 'listening'; open(); }
    },
  });
})();
