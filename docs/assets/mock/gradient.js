/**
 * Gradients: how the designer draws one, the limits it keeps to, and the builder of its Gradient
 * tab. The builder stands in the Themes tab of the mock's Settings and in the Studio's sidebar, so
 * run() runs in the frame and also once on the page around it, as window.TDPGradient.
 *
 * A gradient is an object with the gradient... settings of a theme's mode. The mock's tab sends
 * what somebody changes to the page as { gradientSettings }, and the page answers with the rules
 * for <style id="theme-gradient">, so nothing is built anew while a slider moves.
 */
(() => {
  const part = {
    name: 'gradient',
    css: `
@property --owui-gradient-turn { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@property --owui-gradient-flow { syntax: '<percentage>'; inherits: false; initial-value: 0%; }
@keyframes tdp-preview-gradient-shift {
  from { --owui-gradient-turn: 0deg; --owui-gradient-flow: 0%; }
  to { --owui-gradient-turn: 360deg; --owui-gradient-flow: 200%; }
}
@media (prefers-reduced-motion: reduce) {
  @keyframes tdp-preview-gradient-shift { to { --owui-gradient-turn: 0deg; --owui-gradient-flow: 0%; } }
}
/* The Gradient tab, at the designer's own sizes, which UI Scale leaves alone */
.gb-tab { --gb-deep: var(--color-base-900); --gb-surface: var(--color-base-850); --gb-raised: var(--color-base-800); --gb-line: var(--color-base-800); --gb-text: var(--color-base-50); --gb-muted: var(--color-base-400); --gb-panel: rgb(0 0 0 / 0.45); --gb-row: var(--gb-deep); --gb-card: var(--gb-deep); --gb-track: #000; --gb-soft: rgb(255 255 255 / 0.1); --gb-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--gb-text); font-size: 16px; }
.light .gb-tab { --gb-deep: var(--color-base-50); --gb-surface: #fff; --gb-raised: rgb(0 0 0 / 0.05); --gb-line: rgb(0 0 0 / 0.2); --gb-text: #18181b; --gb-muted: #52525b; --gb-panel: rgb(255 255 255 / 0.55); --gb-row: #fafafa; --gb-card: #fff; --gb-track: rgb(0 0 0 / 0.15); --gb-soft: rgb(0 0 0 / 0.1); }
.gb-tab [hidden] { display: none !important; }
.gb-tab button { border: 0; background: none; }
.gb-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; margin: 4px 0 24px; color: var(--gb-muted); font-size: 15.2px; font-weight: 800; letter-spacing: 2.5px; text-transform: uppercase; }
.gb-title.gb-below { margin-top: 24px; }
.gb-title small { font-size: inherit; opacity: 0.5; }
.gb-tab .gb-switches { display: flex; gap: 16px; }
.gb-tab .gb-switch { position: relative; display: flex; align-items: center; gap: 8px; font-size: 13.6px; font-weight: 600; letter-spacing: normal; text-transform: none; color: var(--gb-text); cursor: pointer; }
.gb-tab .gb-switch.off { opacity: 0.35; }
.gb-tab .gb-switch input { position: absolute; width: 34px; height: 18px; margin: 0; opacity: 0; cursor: pointer; }
.gb-tab .switch-ui { position: relative; width: 34px; height: 18px; border: 1px solid var(--gb-soft); border-radius: 9px; background: var(--gb-soft); transition: background-color 0.3s, border-color 0.3s; }
.gb-tab .switch-ui::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / 0.2); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.gb-tab input:checked + .switch-ui { border-color: var(--td-accent); background: var(--td-accent); }
.gb-tab input:checked + .switch-ui::after { transform: translateX(16px); }
.gb-tab input:focus-visible + .switch-ui { outline: 2px solid var(--td-accent); outline-offset: 2px; }
.gb-tab .gb { padding: 36px; border: 1px solid var(--gb-line); border-radius: 14px; background: var(--gb-panel); }
.gb-tab .gb-part:not([hidden]) ~ .gb-part { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--gb-line); }
.gb-tab .gb-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; color: var(--gb-text); font-size: 15.2px; font-weight: 700; line-height: 19px; }
.gb-tab .gb-count { color: var(--gb-muted); font-size: 13.6px; font-weight: 400; }
.gb-tab { container-type: inline-size; }
.gb-tab .gb-pad.gb-mesh { height: 300px; }
@container (min-width: 1000px) {
  .gb-tab .gb-sides { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; }
  .gb-tab .gb-sides > div { display: flex; flex-direction: column; min-width: 0; }
  .gb-tab .gb-look { flex: 1; display: flex; flex-direction: column; max-height: 460px; }
  .gb-tab .gb-look .gb-bar { flex: 1; min-height: 220px; }
  .gb-tab .gb-pad.gb-mesh { height: 360px; }
}
@container (max-width: 999.9px) { .gb-tab .gb-sides > div + div { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--gb-line); } }
.gb-tab .gb-choice { display: flex; gap: 4px; padding: 3px; border: 1px solid var(--gb-line); border-radius: 8px; background: var(--gb-deep); }
.gb-tab .gb-choice button { flex: 1; padding: 6px 8px; border-radius: 6px; font-size: 12.8px; font-weight: 700; color: var(--gb-muted); transition: background-color 0.2s, color 0.2s; }
.gb-tab .gb-choice.gb-types { border-radius: 10px; }
.gb-tab .gb-types button { padding: 9px 10px; border-radius: 7px; font-size: 14.4px; }
.gb-tab .gb-choice.gb-sizes { display: grid; grid-template-columns: 1fr 1fr; }
.gb-tab .gb-sizes button { padding: 7px 6px; }
.gb-tab .gb-choice button[aria-pressed="true"] { background: var(--gb-raised); box-shadow: 0 3px 8px rgb(0 0 0 / 0.3); color: var(--gb-text); }
.light .gb-tab .gb-choice button[aria-pressed="true"] { background: var(--gb-surface); box-shadow: 0 3px 8px rgb(0 0 0 / 0.1); }
.gb-tab .gb-bar { height: 220px; border: 1px solid var(--gb-line); border-radius: 14px; }
.gb-tab .gb-bar.empty { background: repeating-conic-gradient(var(--gb-raised) 0% 25%, var(--gb-deep) 0% 50%) 50% / 16px 16px; }
.gb-tab .gb-center { display: flex; gap: 16px; align-items: flex-start; }
.gb-tab .gb-center > :last-child { flex: 1; display: grid; gap: 10px; min-width: 0; }
.gb-tab .gb-name { display: block; margin-bottom: 6px; color: var(--gb-text); font-size: 13.6px; font-weight: 600; }
.gb-tab .gb-pad { position: relative; overflow: hidden; border: 1px solid var(--gb-line); border-radius: 12px; background-color: var(--gb-deep); cursor: crosshair; touch-action: none; }
.gb-tab .gb-pad.gb-middle { width: 150px; height: 150px; }
.gb-tab .gb-middle::before, .gb-tab .gb-middle::after { content: ''; position: absolute; background: var(--gb-line); opacity: 0.3; }
.gb-tab .gb-middle::before { left: 50%; top: 0; width: 1px; height: 100%; }
.gb-tab .gb-middle::after { left: 0; top: 50%; width: 100%; height: 1px; }
.gb-tab .gb-dot { position: absolute; z-index: 1; width: 16px; height: 16px; border: 2px solid rgb(255 255 255 / 0.85); border-radius: 50%; box-shadow: 0 2px 6px rgb(0 0 0 / 0.4); transform: translate(-50%, -50%); cursor: grab; }
.gb-tab .gb-middle .gb-dot { width: 14px; height: 14px; background: var(--td-accent); pointer-events: none; }
.gb-tab .gb-mesh .gb-dot { transition: transform 0.12s, box-shadow 0.12s; }
.gb-tab .gb-mesh .gb-dot:is(:hover, .on) { transform: translate(-50%, -50%) scale(1.15); }
.gb-tab .gb-dot.on { z-index: 2; border-color: #fff; box-shadow: 0 0 0 3px var(--td-accent), 0 2px 8px rgb(0 0 0 / 0.5); }
.light .gb-tab .gb-dot { border-color: rgb(0 0 0 / 0.3); }
.light .gb-tab .gb-dot.on { border-color: var(--td-accent); }
.gb-tab .gb-at { margin-top: 6px; color: var(--td-accent); font: 700 13.6px var(--gb-mono); text-align: center; }
.gb-tab .gb-hint { margin: 8px 0 0; color: var(--gb-muted); font-size: 13.6px; text-align: center; }
/* No anchor: Firefox would keep the dragged row where it is by scrolling back */
.gb-tab .gb-rows { position: relative; overflow-anchor: none; display: grid; gap: 8px; max-height: 400px; margin: -5px 0; padding: 5px 0; overflow-y: auto; scrollbar-width: thin; }
.gb-tab .gb-row { position: relative; isolation: isolate; display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--gb-line); border-radius: 12px; background: var(--gb-row); user-select: none; }
.gb-tab [data-rows="points"] .gb-row { padding: 8px 12px; cursor: pointer; }
.gb-tab .gb-row:hover { border-color: var(--td-accent); }
.gb-tab .gb-row.on { border-color: var(--td-accent); background: color-mix(in srgb, var(--td-accent) 8%, var(--gb-row)); box-shadow: 0 0 0 1px var(--td-accent); }
.gb-tab .gb-row.moving { z-index: 3; border-color: var(--td-accent); box-shadow: 0 8px 24px rgb(0 0 0 / 0.4); opacity: 0.85; }
.gb-tab .gb-row:is(.before, .after)::before { content: ''; position: absolute; left: 8px; right: 8px; top: -6px; height: 2px; border-radius: 1px; background: var(--td-accent); box-shadow: 0 0 6px var(--td-accent); }
.gb-tab .gb-row.after::before { top: auto; bottom: -6px; }
.gb-tab .gb-select { position: absolute; inset: 0; z-index: -1; border-radius: inherit; cursor: inherit; }
.gb-tab .gb-handle { display: flex; padding: 2px 0; color: var(--gb-muted); opacity: 0.4; cursor: grab; touch-action: none; }
.gb-tab .gb-handle:is(:hover, :focus-visible) { color: var(--td-accent); opacity: 1; }
.gb-tab .gb-handle svg { width: 14px; height: 14px; }
.gb-tab .gb-swatch { position: relative; flex-shrink: 0; width: 38px; height: 38px; overflow: hidden; border: 2px solid var(--gb-soft); border-radius: 10px; }
.gb-tab .gb-swatch:focus-within { outline: 2px solid var(--td-accent); outline-offset: 2px; }
.gb-tab .gb-swatch input { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; opacity: 0; cursor: pointer; }
.gb-tab .gb-value { width: 52px; color: var(--td-accent); font: 700 13.6px var(--gb-mono); text-align: center; }
.gb-tab .gb-row-button { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 28px; height: 28px; border: 1px solid rgb(255 255 255 / 0.1); border-radius: 50%; color: var(--gb-muted); font: 14px Arial, sans-serif; }
.gb-tab [data-do="copy"] { font-size: 11px; }
.gb-tab [data-do="copy"]:hover:enabled { background: #2563eb; color: #fff; }
.gb-tab [data-do="remove"]:hover:enabled { background: #ef4444; color: #fff; }
.gb-tab .gb-row-button:disabled { opacity: 0.3; cursor: not-allowed; }
.gb-tab .gb-add { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; min-height: 41px; margin-top: 8px; padding: 0 10px; border: 2px dashed var(--gb-line); border-radius: 12px; color: var(--gb-text); font-size: 13.6px; font-weight: 700; }
.gb-tab .gb-add:hover { border-color: var(--td-accent); background: color-mix(in srgb, var(--td-accent) 5%, transparent); color: var(--gb-text); }
.gb-tab .gb-add svg { width: 14px; height: 14px; }
.gb-tab .gb-base { display: flex; align-items: center; gap: 10px; margin-top: 12px; }
.gb-tab .gb-base .gb-name { margin: 0; }
.gb-tab .gb-base .gb-swatch { width: 34px; height: 34px; }
.gb-tab .gb-sliders { display: flex; flex-wrap: wrap; gap: 0 24px; }
.gb-tab .gb-slider { flex: 1 1 calc(50% - 12px); min-width: 0; }
.gb-tab .gb-motion { margin-top: 20px; }
.gb-tab .gb-motion .gb-sliders { margin-top: 16px; }
.gb-tab .gb-slider .field-label { display: flex; justify-content: space-between; margin-bottom: 15px; color: var(--gb-muted); font-size: 16.8px; font-weight: 600; line-height: 20px; user-select: none; }
.gb-tab .gb-slider output { color: var(--td-accent); font-family: var(--gb-mono); font-weight: 700; }
.gb-tab input[type="range"] { appearance: none; flex: 1; display: block; width: 100%; min-width: 0; height: 16px; margin: 0; background: transparent; cursor: pointer; }
.gb-tab input[type="range"]::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: var(--gb-track); }
.gb-tab input[type="range"]::-moz-range-track { height: 6px; border-radius: 3px; background: var(--gb-track); }
.gb-tab input[type="range"]::-webkit-slider-thumb { appearance: none; box-sizing: border-box; width: 16px; height: 16px; margin-top: -5px; border: 3px solid var(--td-accent); border-radius: 50%; background: #fff; box-shadow: 0 0 10px rgb(59 130 246 / 0.3); }
.gb-tab input[type="range"]::-moz-range-thumb { box-sizing: border-box; width: 16px; height: 16px; border: 3px solid var(--td-accent); border-radius: 50%; background: #fff; box-shadow: 0 0 10px rgb(59 130 246 / 0.3); }
.gb-tab .gb-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.gb-tab .gb-actions button { padding: 9px 16px; border: 1px solid var(--gb-line); border-radius: 16px; background: var(--gb-card); font-family: revert; font-size: 12.8px; font-weight: 700; line-height: normal; transition: border-color 0.2s, transform 0.2s; }
.gb-tab .gb-actions button:hover { border-color: var(--gb-muted); transform: translateY(-2px); }
.gb-tab .gb-transfer { margin-top: 12px; padding: 14px 16px; border: 1px solid var(--gb-line); border-radius: 14px; background: var(--gb-deep); font-size: 13.6px; font-weight: 600; }
.gb-tab .gb-transfer b { color: var(--td-accent); }
.gb-tab .gb-targets { display: flex; flex-wrap: wrap; gap: 12px; margin: 10px 0 12px; font-weight: 400; }
.gb-tab .gb-targets label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
.gb-tab .gb-targets input { accent-color: var(--td-accent); }
.gb-tab .gb-send { display: flex; justify-content: flex-end; gap: 8px; }
.gb-tab .gb-send button { padding: 8px 16px; border: 1px solid var(--gb-line); border-radius: 18px; font-size: 12.8px; font-weight: 700; }
.gb-tab .gb-send [data-do="send"] { border-color: #2563eb; background: #2563eb; color: #fff; }
.gb-tab .gb-said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
/* Its gallery */
.gb-tab .gb-tools { position: relative; display: flex; align-items: center; gap: 6px; font-size: 12.8px; font-weight: 400; letter-spacing: normal; text-transform: none; }
.gb-tab .gb-tool { display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--gb-line); border-radius: 50%; background: var(--gb-card); color: var(--gb-text); }
.gb-tab .gb-tool:hover { border-color: var(--gb-muted); }
.gb-tab .gb-tool.on { color: var(--td-accent); }
.gb-tab .gb-tool svg { width: 14px; height: 14px; }
.gb-tab .gb-search { width: 140px; padding: 4px 8px; border: 1px solid var(--gb-line); border-radius: 14px; outline-offset: -2px; background: rgb(255 255 255 / 0.05); color: var(--gb-text); font: inherit; line-height: 16px; }
.gb-tab .gb-kinds { position: absolute; top: calc(100% + 6px); right: 0; z-index: 9; min-width: 160px; padding: 4px; border: 1px solid var(--gb-line); border-radius: 10px; background: var(--gb-card); box-shadow: 0 12px 32px rgb(0 0 0 / 0.45); }
.light .gb-tab .gb-kinds { box-shadow: 0 12px 32px rgb(0 0 0 / 0.1); }
.gb-tab .gb-kinds button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 7px 12px; border-radius: 7px; color: var(--gb-muted); font-size: 10.88px; font-weight: 500; text-align: left; }
.gb-tab .gb-kinds button:hover { background: var(--gb-raised); color: var(--gb-text); }
.gb-tab .gb-kinds button[aria-pressed="true"] { background: rgb(99 102 241 / 0.1); color: var(--gb-text); }
.gb-tab .gb-kinds i { width: 8px; height: 8px; border-radius: 50%; background: var(--dot, var(--gb-muted)); }
/* Scrolls in itself, as in the designer. The margin takes back the padding, which is for the cards' outline */
.gb-gallery { position: relative; max-height: 60vh; margin: -12px -8px; padding: 12px 8px; overflow: hidden auto; }
.gb-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.gb-tab .gb-chip { gap: 0; min-width: 0; min-height: 108px; padding: 0; border: 1px solid var(--gb-line); border-radius: 12px; background: var(--gb-card); transition: border-color 0.3s, box-shadow 0.3s, transform 0.3s; }
.gb-tab .gb-chip:hover { border-color: var(--td-accent); box-shadow: 0 8px 16px -4px rgb(0 0 0 / 0.5); transform: translateY(-3px); }
.light .gb-tab .gb-chip:hover { box-shadow: 0 8px 16px -4px rgb(0 0 0 / 0.1); }
.gb-tab .gb-chip[aria-pressed="true"] { border-color: var(--td-accent); box-shadow: 0 0 0 2px var(--td-accent), 0 8px 24px -8px rgb(59 130 246 / 0.4); }
.gb-tab .gb-chip span { height: 72px; border-radius: 11px 11px 0 0; }
.gb-tab .gb-chip b { padding: 10px 8px; color: var(--gb-text); font-size: 13.6px; font-weight: 600; line-height: 16px; }
.gb-tab .gb-none { padding: 20px 0; color: var(--gb-muted); font-size: 13.6px; text-align: center; }
@media (min-width: 1645px) { .gb-grid { grid-template-columns: repeat(5, 1fr); } }
@media (max-width: 767px) {
  .gb-tab .gb-title { margin-bottom: 16px; font-size: 12.8px; letter-spacing: 1.5px; }
  .gb-tab .gb { padding: 20px 16px; border-radius: 12px; }
  .gb-tab .gb-slider .field-label { margin-bottom: 12px; }
  .gb-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (prefers-reduced-motion: reduce) { .gb-chip span { animation: none !important; } }
`,

    run(T) {
      // ── What a mode's gradient holds, and the limits of each setting (the designer's Format) ──

      const finite = (v) => { const n = typeof v === 'string' && v.trim() ? Number(v) : v; return typeof n === 'number' && Number.isFinite(n) ? n : null; };
      const within = (v, lo, hi, otherwise) => (finite(v) === null ? otherwise : Math.min(hi, Math.max(lo, finite(v))));
      function balanced(text) {
        let depth = 0;
        for (const c of text) if ((c === '(' && !++depth) || (c === ')' && --depth < 0)) return false;
        return depth === 0;
      }
      // A color, and nothing that could end the rule it stands in or load something
      function token(v, otherwise) {
        if (typeof v !== 'string' && finite(v) === null) return otherwise;
        const text = String(v);
        return text.length <= 64 && /^[\w#(),.%\s/-]*$/.test(text) && /\S/.test(text) && !/(url|image-set)\s*\(/i.test(text) && balanced(text) ? text : otherwise;
      }
      const amount = (start, lo, hi) => ({ start, lo, hi, read: (v) => within(v, lo, hi, start) });
      const toggle = { start: false, read: (v) => !!v };
      const choice = (start, ...others) => ({ start, read: (v) => (others.includes(v) ? v : start) });
      const list = (read) => ({ start: [], read: (v) => (Array.isArray(v) ? v.filter((one) => one !== null && typeof one === 'object').slice(0, 32).map(read) : []) });

      const FIELDS = {
        gradientEnabled: toggle,
        gradientType: choice('linear', 'radial', 'conic', 'mesh'),
        gradientAngle: amount(135, 0, 360),
        gradientStops: list(({ color, position }) => ({ color: token(color, '#000000'), position: within(position, 0, 100, 0) })),
        gradientIntensity: amount(100, 0, 100),
        gradientAnimation: toggle,
        gradientAnimationSpeed: amount(8, 2, 30),
        gradientAnimationStyle: choice('drift', 'flow', 'spin', 'breathe'),
        gradientAnimationRange: amount(50, 10, 100),
        gradientAnimationReverse: toggle,
        gradientRadialPosX: amount(50, 0, 100),
        gradientRadialPosY: amount(50, 0, 100),
        gradientRadialShape: choice('ellipse', 'circle'),
        gradientRadialSize: choice('farthest-corner', 'closest-side', 'closest-corner', 'farthest-side'),
        gradientMeshPoints: list(({ color, x, y, spread }) => ({ color: token(color, '#000000'), x: within(x, 0, 100, 50), y: within(y, 0, 100, 50), spread: within(spread, 0, 100, 50) })),
        gradientMeshBgColor: { start: '#0a0a12', read: (v) => token(v, '#0a0a12') },
      };
      const NAMES = Object.keys(FIELDS);
      const isObject = (v) => v !== null && typeof v === 'object';
      // All settings of a gradient out of anything, or only those that are in it
      const clean = (given) => Object.fromEntries(NAMES.map((name) => [name, FIELDS[name].read(isObject(given) ? given[name] : undefined)]));
      const changes = (given) => Object.fromEntries(NAMES.filter((name) => isObject(given) && Object.hasOwn(given, name)).map((name) => [name, FIELDS[name].read(given[name])]));

      // A preset, from its file or from catalog.json, as the settings of a mode
      const fromPreset = (g) => clean({
        gradientEnabled: true, gradientType: g.type, gradientAngle: g.angle, gradientStops: g.stops, gradientIntensity: g.intensity,
        gradientAnimation: g.animation ?? g.animated, gradientAnimationSpeed: g.speed,
        gradientAnimationStyle: g.motion, gradientAnimationRange: g.range, gradientAnimationReverse: g.reverse,
        gradientRadialPosX: g.radialPosX, gradientRadialPosY: g.radialPosY, gradientRadialShape: g.radialShape, gradientRadialSize: g.radialSize,
        gradientMeshPoints: g.meshPoints, gradientMeshBgColor: g.meshBgColor,
      });

      // Those made for this mode first, each half in the order it had
      const inOrder = (presets, mode) => [...presets].sort((a, b) => (b.mode === mode) - (a.mode === mode));

      // Two gradients with the same print are one and the same, but for how strong it is and whether it moves
      const TUNING = { gradientEnabled: true, gradientIntensity: 100, gradientAnimation: false };
      const print = (data) => JSON.stringify(clean({ ...data, ...TUNING }));
      const prints = new WeakMap();
      // The file of the preset that this is, or ''
      function presetOf(data, presets) {
        const mine = print(data);
        const found = (presets || []).find((g) => {
          if (!prints.has(g)) prints.set(g, print(fromPreset(g)));
          return prints.get(g) === mine;
        });
        return found ? found.file : '';
      }

      // For a link: what differs from a new gradient, under one letter each, and the colors in a row
      const LETTERS = {
        gradientEnabled: 'o', gradientType: 't', gradientAngle: 'a', gradientStops: 's', gradientIntensity: 'i', gradientAnimation: 'm', gradientAnimationSpeed: 'v',
        gradientAnimationStyle: 'w', gradientAnimationRange: 'g', gradientAnimationReverse: 'u',
        gradientRadialPosX: 'x', gradientRadialPosY: 'y', gradientRadialShape: 'r', gradientRadialSize: 'z', gradientMeshPoints: 'p', gradientMeshBgColor: 'b',
      };
      const IN_A_ROW = { gradientStops: ['color', 'position'], gradientMeshPoints: ['color', 'x', 'y', 'spread'] };
      function short(data) {
        const out = {};
        for (const [name, value] of Object.entries(clean(data))) {
          if (JSON.stringify(value) === JSON.stringify(FIELDS[name].start)) continue;
          out[LETTERS[name]] = IN_A_ROW[name] ? value.flatMap((one) => IN_A_ROW[name].map((key) => one[key])) : value === true ? 1 : value;
        }
        return out;
      }
      function long(brief) {
        const data = {};
        for (const [name, letter] of Object.entries(LETTERS)) {
          const value = isObject(brief) ? brief[letter] : undefined, keys = IN_A_ROW[name];
          data[name] = !keys ? value : Array.isArray(value) ? Array.from({ length: Math.min(32, Math.ceil(value.length / keys.length)) }, (_, i) => Object.fromEntries(keys.map((key, at) => [key, value[i * keys.length + at]]))) : [];
        }
        return clean(data);
      }

      // ── The CSS of one (the designer's Css) ──

      const firstOf = (...all) => all.find((v) => v != null);
      // Strength (saved as intensity / gradientIntensity) fades every color toward
      // the page's, a mesh's base color too; 100 leaves them as picked
      const backdrop = (dark) => (dark ? 'var(--color-base-900, var(--color-gray-900, #171717))' : 'var(--color-base-0, #ffffff)');
      function strengthColor(color, strength, behind) {
        const pct = Math.max(0, Math.min(100, Number(strength)));
        if (!(pct < 100)) return color;
        return `color-mix(in oklab, ${color} ${pct}%, ${behind})`;
      }
      // Animate, as in the designer
      // One round of the clock takes --owui-gradient-turn from 0 to 360 degrees. Whatever
      // follows whole turns of it is at its end where it began, so nothing jumps or turns back.
      const wave = (turns, ahead = 0) => `sin(var(--owui-gradient-turn, 0deg)${turns === 1 ? '' : ` * ${turns}`}${ahead ? ` + ${ahead}deg` : ''})`;
      const tenth = (n) => Math.round(n * 10) / 10;
      const swayed = (value, unit, ...parts) => `calc(${value}${unit}${parts.map(([by, of]) => ` + ${tenth(by)}${unit} * ${of}`).join('')})`;

      // Where the center of a radial gradient or the point `i` of a mesh is. `range` is Range, 10 to 100
      function placeOf(style, isMesh, range, x, y, i = 0) {
        const own = i * 137 % 360;  // far from the points before and after it
        let across = null, down = null;
        if (style === 'drift') {
          across = [[range * 0.3, wave(1, own)], [range * 0.15, wave(2, own * 2 % 360)]];
          down = [[range * 0.3, wave(1, (own + 70) % 360)], [range * 0.15, wave(3, own)]];
        } else if (style === 'flow' && isMesh) {  // like floats when a wave goes through
          const ahead = Math.round(x * 3.6 + y * 1.8) % 360;
          across = [[range * 0.3, wave(1, (ahead + 90) % 360)]];
          down = [[range * 0.5, wave(1, ahead)]];
        } else if (style === 'spin' && isMesh) {  // all of them around the middle of the page
          across = [[x - 50, wave(1, 90)], [50 - y, wave(1)]];
          down = [[x - 50, wave(1)], [y - 50, wave(1, 90)]];
          x = y = 50;
        } else if (style === 'spin') {
          across = [[range * 0.5, wave(1, 90)]];
          down = [[range * 0.5, wave(1)]];
        }
        return across ? `${swayed(x, '%', ...across)} ${swayed(y, '%', ...down)}` : `${x}% ${y}%`;
      }

      // The stops of a gradient in motion, sorted ones as { color, position }. A stream of
      // them goes there and back, so that it can repeat without a seam
      function stopsOf(style, type, range, stops) {
        if (style === 'flow' && type !== 'conic') {
          const back = [...stops].reverse().map(({ color, position }) => ({ color, position: 200 - position }));
          const all = [{ color: stops[0].color, position: 0 }, ...stops, ...back, { color: stops[0].color, position: 200 }];
          return all.map(({ color, position }) => `${color} calc(${position}% + var(--owui-gradient-flow, 0%))`).join(', ');
        }
        return stops.map(({ color, position }) => {
          const by = style === 'drift' ? [range * 0.3, wave(2)]
            : style === 'breathe' ? [(type === 'radial' ? position : position - 50) * range * 0.008, wave(1)] : null;
          return `${color} ${by && by[0] ? swayed(position, '%', by) : `${position}%`}`;
        }).join(', ');
      }
      const angleOf = (style, type, range, angle) => style === 'drift' ? swayed(angle, 'deg', [range * 0.7, wave(1)])
        : style === 'spin' || (style === 'flow' && type === 'conic') ? `calc(${angle}deg + var(--owui-gradient-turn, 0deg))` : `${angle}deg`;
      const spreadOf = (style, range, spread, i) => style === 'breathe' ? swayed(spread, '%', [spread * range * 0.008, wave(1, i * 137 % 360)]) : `${spread}%`;
      const repeats = (style, type) => style === 'flow' && type !== 'conic' ? 'repeating-' : '';
      // Range is for the motions that go only so far, Reverse for those that go round
      const hasRange = (style, type) => style === 'drift' || style === 'breathe' || (style === 'flow' && type === 'mesh') || (style === 'spin' && type === 'radial');
      const hasReverse = (style) => style === 'flow' || style === 'spin';

      // What lies over a gradient is tinted with its dark end (a mesh's base color,
      // or the darkest stop), so that the gradient shines through: the sidebar at
      // 75%, the fade under a chat's title at 90% and 50%. With Strength they fade
      // back to the color and the alpha they have without a gradient.
      const HEX = /^#(?:[0-9a-f]{3}){1,2}$/i;
      const sixDigits = (hex) => (hex.length === 4 ? hex.replace(/\w/g, '$&$&') : hex);
      const channels = (hex) => [1, 3, 5].map((i) => parseInt(sixDigits(hex).slice(i, i + 2), 16));
      function overGradient(darkEnd, strength, light) {
        const page = backdrop(!light), side = light ? 'var(--color-base-50, var(--color-gray-50))' : 'var(--color-base-950, var(--color-gray-950))';
        const tint = (alpha, own, ownAlpha) => {
          if (!(strength < 100) && HEX.test(darkEnd)) return `rgba(${channels(darkEnd).join(', ')}, ${alpha})`;
          const percent = Math.round(ownAlpha * 100 + (alpha - ownAlpha) * Math.min(100, strength));
          return `color-mix(in srgb, ${strengthColor(darkEnd, strength, own)} ${percent}%, transparent)`;
        };
        return { sidebar: tint(0.75, side, 1), title: [tint(0.9, page, 0.9), tint(0.5, page, 0.5)] };
      }
      // As in the designer, a color that can't be measured is passed over
      function darkestStop(stops) {
        const brightness = ({ color }) => { const [r, g, b] = channels(color); return 0.299 * r + 0.587 * g + 0.114 * b; };
        const measured = stops.filter((s) => HEX.test(s.color));
        return measured.length ? measured.reduce((a, b) => (brightness(b) < brightness(a) ? b : a)).color : stops[0].color;
      }

      // Takes a whole preset (its file) or a mode's gradient... settings, and draws it for
      // Dark, or with `light` for Light, which fades toward white. Null without two colors
      function drawn(g, light) {
        const type = g.type || g.gradientType || 'linear';
        const intensity = firstOf(g.intensity, g.gradientIntensity, 100);
        const faded = (color) => strengthColor(color, intensity, backdrop(!light));
        const animated = !!(g.animation || g.gradientAnimation || g.animated);
        const speed = FIELDS.gradientAnimationSpeed.read(firstOf(g.speed, g.gradientAnimationSpeed)) * 3;
        const style = animated ? FIELDS.gradientAnimationStyle.read(firstOf(g.motion, g.gradientAnimationStyle)) : '';
        const range = FIELDS.gradientAnimationRange.read(firstOf(g.range, g.gradientAnimationRange));
        const timing = `tdp-preview-gradient-shift ${speed}s linear infinite${firstOf(g.reverse, g.gradientAnimationReverse) && hasReverse(style) ? ' reverse' : ''}`;

        if (type === 'mesh') {
          const points = g.meshPoints || g.gradientMeshPoints || [];
          if (points.length < 2) return null;
          const base = g.meshBgColor || g.gradientMeshBgColor || '#0a0a12';
          const image = points
            .map((p, i) => `radial-gradient(at ${placeOf(style, true, range, p.x, p.y, i)}, ${faded(p.color)} 0%, transparent ${spreadOf(style, range, p.spread, i)})`)
            .join(', ');
          return { background: faded(base), backgroundImage: image, animated, speed, timing, ...overGradient(base, intensity, light) };
        }

        const stops = g.stops || g.gradientStops || [];
        if (stops.length < 2) return null;
        const inOrder = [...stops].sort((a, b) => (a.position || 0) - (b.position || 0));
        const colors = stopsOf(style, type, range, inOrder.map((s) => ({ color: faded(s.color), position: s.position || 0 })));
        let image;
        if (type === 'radial') {
          const shape = firstOf(g.radialShape, g.gradientRadialShape, 'ellipse');
          const size = firstOf(g.radialSize, g.gradientRadialSize, 'farthest-corner');
          const x = firstOf(g.radialPosX, g.gradientRadialPosX, 50);
          const y = firstOf(g.radialPosY, g.gradientRadialPosY, 50);
          image = `${repeats(style, type)}radial-gradient(${shape} ${size} at ${placeOf(style, false, range, x, y)}, ${colors})`;
        } else {
          const angle = firstOf(g.angle, g.gradientAngle, 135);
          const direction = angleOf(style, type, range, angle);
          image = type === 'conic' ? `conic-gradient(from ${direction}, ${colors})` : `${repeats(style, type)}linear-gradient(${direction}, ${colors})`;
        }
        return { background: null, backgroundImage: image, animated, speed, timing, ...overGradient(darkestStop(inOrder), intensity, light) };
      }
      // The same, but null when a page shows none of it: at a Strength of 0
      const layers = (g, light) => (Number(firstOf(g.intensity, g.gradientIntensity, 100)) <= 0 ? null : drawn(g, light));

      // Call what it returns after every change of `element`: at another speed the gradient goes
      // on from where it is, not from where it would be by now
      function paced(element) {
        let length = 0;
        return () => {
          const move = element.getAnimations().find((it) => it.animationName === 'tdp-preview-gradient-shift'), now = move ? move.effect.getTiming().duration : 0;
          if (length && now && now !== length) move.currentTime *= now / length;
          length = now;
        };
      }
      const motion = ({ animated, timing }) => (animated ? `animation: ${timing};` : '');
      // The rules of the mock's page with these layers behind it, and none for null
      const css = (look) => (!look ? '' : `body { ${look.background ? `background-color: ${look.background} !important;` : ''} background-image: ${look.backgroundImage} !important; background-attachment: fixed !important; ${motion(look)} }
.app, main, main nav, .set-panel { background: transparent !important; }
#sidebar:not(.h-full), #settings-tabs-container { background: ${look.sidebar} !important; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
:is(#sidebar, #settings-tabs-container) :is(.sidebar-bg-gradient-to-t, .sidebar-bg-gradient-to-b) { --tw-gradient-from: ${look.sidebar} !important; }
#navbar-bg-gradient-to-b { --tw-gradient-from: ${look.title[0]} !important; --tw-gradient-via: ${look.title[1]} !important; }`);

      // In a strip a linear one goes from left to right. At its own angle it would show a corner of itself
      const inStrip = (data) => ({ ...data, gradientAngle: data.gradientType === 'conic' ? data.gradientAngle : 90 });
      // A preset on its card in the designer, at full strength
      function card(preset) {
        const look = drawn(inStrip({ ...fromPreset(preset), gradientIntensity: 100 }));
        return look ? `${look.background ? `background-color: ${look.background}; ` : ''}background-image: ${look.backgroundImage}; ${motion(look)}` : '';
      }

      // ── The builder ──
      // Goes into `box`. change(settings) hears of what somebody changed, and only of that. The
      // object it returns has show(gradient, light), to be called with every gradient that comes
      // from elsewhere. `folds` puts the parts into <details>, for the Studio's sidebar, whose
      // classes the markup has too (site.css). The mock's look is at the top of this file.

      const LISTS = {
        stops: { field: 'gradientStops', noun: 'Color stop', amount: 'position', lo: 0, hi: 100 },
        points: { field: 'gradientMeshPoints', noun: 'Mesh point', amount: 'spread', lo: 10, hi: 80 },
      };
      const MOST = 16;    // colors one can add; a file may bring up to 32
      const FEWEST = 2;   // without two nothing is drawn, and none can be removed
      const TYPES = [['linear', 'Linear'], ['radial', 'Radial'], ['mesh', 'Mesh']];
      const SIZES = [['farthest-corner', 'Farthest Corner'], ['closest-side', 'Closest Side'], ['farthest-side', 'Farthest Side'], ['closest-corner', 'Closest Corner']];
      const UNITS = { gradientAngle: '°', gradientIntensity: '%', gradientAnimationSpeed: 's', gradientAnimationRange: '%' };
      const reads = (field, value) => Math.round(field === 'gradientAnimationSpeed' ? value * 3 : value) + UNITS[field];
      const MOTIONS = [['drift', 'Drift'], ['flow', 'Flow'], ['spin', 'Spin'], ['breathe', 'Breathe']];
      const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      // What it begins with when it is turned on without colors
      const FIRST_STOPS = [{ color: '#0f0c29', position: 0 }, { color: '#302b63', position: 50 }, { color: '#24243e', position: 100 }];
      const FIRST_POINTS = [{ color: '#6366f1', x: 25, y: 25, spread: 50 }, { color: '#ec4899', x: 75, y: 30, spread: 45 }, { color: '#06b6d4', x: 50, y: 75, spread: 50 }];
      const HINT = 'Click to add · Drag to move · Double-click to remove';
      const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
      const GRIP = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${[9, 15].flatMap((x) => [6, 12, 18].map((y) => `<circle cx="${x}" cy="${y}" r="1.5"/>`)).join('')}</svg>`;

      const random = (below) => Math.floor(Math.random() * below);
      const pick = (all) => all[random(all.length)];
      const randomColor = () => '#' + random(0x1000000).toString(16).padStart(6, '0');
      const inside = (percent) => Math.max(0, Math.min(100, percent));
      const evenly = (i, count) => Math.round(i / (count - 1) * 100);
      const moved = (all, from, to) => all.toSpliced(from, 1).toSpliced(to, 0, all[from]);
      function hsl(hue, saturation, lightness) {
        const h = ((hue % 360) + 360) % 360 / 30, l = lightness / 100, a = saturation / 100 * Math.min(l, 1 - l);
        return '#' + [0, 8, 4].map((n) => { const k = (n + h) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
      }

      function build(box, { change, say = () => {}, folds = false }) {
        let data = clean({}), light = false;
        let revealed = null;  // the point whose row was scrolled to
        let selected = null;  // the mesh point that the keyboard moves
        const find = (css) => box.querySelector(css), all = (css) => [...box.querySelectorAll(css)];
        const kind = () => (data.gradientType === 'mesh' ? 'points' : 'stops');

        // ── Its markup ──

        const switchOf = (field, label) => `<label class="switch gb-switch"><input type="checkbox" data-set="${field}"><span class="switch-ui" aria-hidden="true"></span><span>${label}</span></label>`;
        const switches = `<div class="gb-switches">${switchOf('gradientEnabled', 'Enabled')}${switchOf('gradientAnimation', 'Animate')}</div>`;
        const choiceOf = (field, name, cls, choices) => `<div class="seg gb-choice ${cls}" role="group" aria-label="${name}">${choices.map(([value, label]) => `<button type="button" data-choice="${field}" value="${value}">${label}</button>`).join('')}</div>`;
        const slider = (field, name) => `<label class="field gb-slider" data-for="${field}"><span class="field-label"><span data-start="${field}" title="Double-click to reset to ${reads(field, FIELDS[field].start)}">${name}</span> <output></output></span><input class="range" type="range" data-set="${field}" min="${FIELDS[field].lo}" max="${FIELDS[field].hi}" aria-label="${name}"></label>`;
        const head = (name, counts) => `<span>${name}</span>${counts ? `<span class="fx-settings-count gb-count" data-count="${counts}"></span>` : ''}`;
        const section = (name, cls, body, { open = true, counts = '' } = {}) => (folds
          ? `<details class="fx-settings gb-part ${cls}"${open ? ' open' : ''}><summary>${head(name, counts)}</summary><div class="fx-settings-body">${body}</div></details>`
          : `<section class="gb-part ${cls}">${name ? `<div class="gb-head">${head(name.replace(/ [a-z]/g, (letter) => letter.toUpperCase()), counts)}</div>` : ''}${body}</section>`);
        const colorList = (name) => `<div class="gb-rows" data-rows="${name}" role="list"></div><button type="button" class="chip gb-add" data-do="add">${PLUS}Add Color Stop</button>`;
        const named = (name, body) => `<div><span class="field-label gb-name" aria-hidden="true">${name}</span>${body}</div>`;

        const PARTS = {
          type: folds ? choiceOf('gradientType', 'Gradient type', 'seg-wide gb-types', TYPES) : section('Gradient type', '', choiceOf('gradientType', 'Gradient type', 'gb-types', TYPES)),
          radial: section('Radial settings', 'gb-radial gb-pads', `<div class="gb-center"><div><div class="gb-pad gb-middle" role="application" tabindex="0"><i class="gb-dot"></i></div><div class="gb-at"></div></div><div>
            ${named('Shape', choiceOf('gradientRadialShape', 'Radial shape', 'seg-wide', [['ellipse', 'Ellipse'], ['circle', 'Circle']]))}${named('Size', choiceOf('gradientRadialSize', 'Radial size', 'gb-sizes', SIZES))}</div></div>`),
          mesh: section('Mesh editor', 'gb-net gb-pads', `<div><div class="gb-pad gb-mesh" role="application" tabindex="0"></div><div class="gb-hint"></div>${folds ? `<div class="gb-place" hidden>${[['x', 'Across'], ['y', 'Down']].map(([axis, name]) => `<label class="field"><span class="field-label"><span>${name}</span> <output></output></span><input class="range" type="range" min="0" max="100" data-axis="${axis}" aria-label="${name}, the selected point"></label>`).join('')}</div>` : ''}</div>
            ${folds ? `<div>${colorList('points')}</div>` : ''}
            <label class="gb-base"><span class="field-label gb-name">Base Color</span><span class="gb-swatch"><input type="color" data-base aria-label="Mesh base color"></span></label>`, { counts: folds && 'points' }),
          look: folds ? '<div class="gb-look"><div class="gb-bar"></div></div>' : section('Preview', 'gb-look', '<div class="gb-bar"></div>'),
          points: folds ? '' : section('Color stops', 'gb-points', colorList('points'), { counts: 'points' }),
          stops: section('Color stops', 'gb-colors', `<div>${colorList('stops')}</div>`, { counts: 'stops' }),
          controls: (folds ? (_, body) => body : (_, body) => section('', 'gb-more', body))('Controls', `<div class="gb-sliders">${slider('gradientAngle', 'Gradient Direction')}${slider('gradientIntensity', 'Strength')}</div><div class="gb-motion"><div class="gb-head"><span>Motion</span>${switchOf('gradientAnimationReverse', 'Reverse')}</div>${choiceOf('gradientAnimationStyle', 'Motion', 'seg-wide gb-types', MOTIONS)}<div class="gb-sliders">${slider('gradientAnimationSpeed', 'Duration')}${slider('gradientAnimationRange', 'Range')}</div></div>`),
          actions: section(folds ? 'Quick actions' : '', 'gb-more', `<div class="gb-actions">${[['reverse', '⇄ Reverse', 'Turn the colors around'], ['distribute', '⫶ Distribute', 'Space the colors evenly'], ['random', '✦ Random', 'Make a random gradient'], ['reset', '⟲ Reset', 'Turn the gradient off and clear it'], ['transfer', '⇌ Transfer Colors', 'Copy these colors to the other types']].map(([does, label, tip]) => `<button type="button" class="chip" data-do="${does}" title="${tip}">${label}</button>`).join('')}</div>
            <div class="gb-transfer" hidden><div>Transfer colors from <b></b> to:</div><div class="gb-targets">${TYPES.map(([value, label]) => `<label><input type="checkbox" value="${value}"> ${label}</label>`).join('')}</div><div class="gb-send"><button type="button" class="chip" data-do="transfer">Cancel</button><button type="button" class="chip" data-do="send">Transfer</button></div></div>`, { open: false }),
        };
        // In the sidebar what is used most comes first
        const ORDER = ['look', 'type', 'controls', 'radial', 'mesh', 'stops', 'actions'];
        const SIDES = [['type', 'look', 'mesh', 'radial'], ['stops', 'points', 'controls', 'actions']];
        const markup = folds ? switches + ORDER.map((name) => PARTS[name]).join('')
          : `<div class="gb-sides">${SIDES.map((side) => `<div>${side.map((name) => PARTS[name]).join('')}</div>`).join('')}</div>`;
        box.innerHTML = `${folds ? '' : `<div class="gb-title"><span>Gradient Background</span>${switches}</div>`}<div class="gb">${markup}</div><div class="gb-said sr-only" role="status"></div>`;
        const middle = find('.gb-middle'), mesh = find('.gb-mesh'), panel = find('.gb-transfer');

        // ── Showing it. Nothing is drawn anew, so that whatever is held stays under the pointer ──

        const put = (element, name, value) => { if (element.getAttribute(name) !== String(value)) element.setAttribute(name, value); };
        const text = (element, value) => { if (element.textContent !== value) element.textContent = value; };
        const paint = (element, look) => { element.style.backgroundImage = look ? look.backgroundImage : ''; element.style.backgroundColor = look && look.background || ''; };
        const swatch = (input, color) => {
          const hex = HEX.test(color) ? sixDigits(color).toLowerCase() : '#000000';  // all that a color field takes
          input.parentNode.style.background = color;
          if (input.value !== hex) input.value = hex;
        };

        function draw() {
          const { gradientType: type, gradientEnabled: on, gradientAnimation: moves, gradientAnimationStyle: style } = data, isMesh = type === 'mesh', isRadial = type === 'radial';
          for (const input of all('[data-set]')) {
            const value = data[input.dataset.set];
            if (input.type === 'checkbox') { input.checked = value; continue; }
            if (Number(input.value) !== value) input.value = value;
            text(input.parentNode.querySelector('output'), reads(input.dataset.set, value));
          }
          find('[data-set="gradientAnimation"]').parentNode.classList.toggle('off', !on);
          for (const button of all('[data-choice]')) put(button, 'aria-pressed', button.value === data[button.dataset.choice]);
          for (const [css, shows] of [['.gb-radial', isRadial], ['.gb-net', isMesh], ...(folds ? [] : [['.gb-points', isMesh]]), ['.gb-look', !isMesh], ['.gb-colors', !isMesh], ['[data-for="gradientAngle"]', !isMesh && !isRadial], ['.gb-motion', moves], ['[data-for="gradientAnimationRange"]', hasRange(style, type)]]) find(css).hidden = !shows;
          find('[data-set="gradientAnimationReverse"]').parentNode.hidden = !hasReverse(style);
          const look = drawn(folds ? inStrip({ ...data, gradientAnimation: false }) : { ...data, gradientAnimation: false }, light);
          // The preview moves as the page does, the pads that one works on stand still
          const moving = moves && !isMesh ? drawn(folds ? inStrip(data) : data, light) : null, bar = find('.gb-bar');
          paint(bar, isMesh ? null : moving || look);
          if (bar.style.animation !== (moving ? moving.timing : '')) bar.style.animation = moving ? moving.timing : '';
          find('.gb-bar').classList.toggle('empty', !look);
          for (const name of ['stops', 'points']) drawRows(name);
          for (const place of all('[data-count]')) text(place, `${data[LISTS[place.dataset.count].field].length}/${MOST}${folds ? '' : ' ' + place.dataset.count}`);
          if (isRadial) {
            const x = data.gradientRadialPosX, y = data.gradientRadialPosY;
            paint(middle, look);
            Object.assign(middle.firstChild.style, { left: x + '%', top: y + '%' });
            text(find('.gb-at'), `${x}%, ${y}%`);
            put(middle, 'aria-label', `Center of the gradient, ${x}% across and ${y}% down. Arrow keys move it, Home puts it back in the middle`);
          }
          if (isMesh) {
            paint(mesh, look);
            swatch(find('[data-base]'), data.gradientMeshBgColor);
            text(find('.gb-hint'), data.gradientMeshPoints.length >= MOST ? `Maximum ${MOST} points reached` : HINT);
            const points = data.gradientMeshPoints;
            while (mesh.children.length > points.length) mesh.lastChild.remove();
            while (mesh.children.length < points.length) mesh.insertAdjacentHTML('beforeend', '<i class="gb-dot"></i>');
            points.forEach(({ color, x, y }, i) => Object.assign(mesh.children[i].style, { left: x + '%', top: y + '%', background: color }));
          }
          drawSelected();
        }

        function drawRows(name) {
          const { field, noun, amount, lo, hi } = LISTS[name], colors = data[field], host = find(`[data-rows="${name}"]`);
          while (host.children.length > colors.length) host.lastChild.remove();
          while (host.children.length < colors.length) host.insertAdjacentHTML('beforeend', `<div class="gb-row" role="listitem">${name === 'points' ? '<button type="button" class="gb-select" data-do="select"></button>' : ''}
            <button type="button" class="gb-handle" title="Drag to reorder, or press to move it up">${GRIP}</button><span class="gb-swatch"><input type="color"></span><input class="range" type="range" min="${lo}" max="${hi}"><span class="gb-value"></span>
            ${name === 'stops' ? '<button type="button" class="gb-row-button" data-do="copy" title="Duplicate stop">⧉</button>' : ''}<button type="button" class="gb-row-button" data-do="remove" title="Remove stop">×</button></div>`);
          colors.forEach((one, i) => {
            const row = host.children[i], own = (css) => row.querySelector(css), called = `${noun} ${i + 1}`, range = own('.range');
            swatch(own('[type="color"]'), one.color);
            if (Number(range.value) !== one[amount]) range.value = one[amount];
            text(own('.gb-value'), one[amount] + '%');
            put(own('[type="color"]'), 'aria-label', `${called}: color`);
            put(range, 'aria-label', `${called}: ${amount}`);
            put(own('.gb-handle'), 'aria-label', `${called}: move up, or with the arrow keys up and down`);
            put(own('[data-do="remove"]'), 'aria-label', `Remove ${called.toLowerCase()}`);
            own('[data-do="remove"]').disabled = colors.length <= FEWEST;
            if (name === 'points') { put(own('.gb-select'), 'aria-label', `Select mesh point ${i + 1}, at ${one.x}%, ${one.y}%`); return; }
            put(own('[data-do="copy"]'), 'aria-label', `Duplicate ${called.toLowerCase()}`);
            own('[data-do="copy"]').disabled = colors.length >= MOST;
          });
          host.nextElementSibling.hidden = colors.length >= MOST;
        }

        function drawSelected() {
          const points = data.gradientMeshPoints, point = points[selected];
          if (!point) selected = null;
          if (selected !== null && selected !== revealed) reveal('points', selected);
          revealed = selected;
          [...mesh.children].forEach((dot, i) => dot.classList.toggle('on', i === selected));
          [...find('[data-rows="points"]').children].forEach((row, i) => { row.classList.toggle('on', i === selected); put(row.querySelector('.gb-select'), 'aria-pressed', i === selected); });
          // Where the selected point is, for whoever can't drag it
          const place = find('.gb-place');
          if (place) {
            place.hidden = !point;
            if (point) for (const input of place.querySelectorAll('input')) {
              if (Number(input.value) !== point[input.dataset.axis]) input.value = point[input.dataset.axis];
              text(input.parentNode.querySelector('output'), point[input.dataset.axis] + '%');
            }
          }
          put(mesh, 'aria-label', `Mesh editor with ${points.length} points. Tab goes through them, arrow keys move one, Delete removes it${point ? `. Point ${selected + 1} is at ${point.x}%, ${point.y}%` : ''}`);
        }

        // ── Changing it ──

        function set(settings) {
          data = { ...data, ...settings };
          draw();
          change(settings);
        }
        const tell = (words) => { text(find('.gb-said'), words); say(words); };
        const colorsOf = (name) => data[LISTS[name].field];
        const setColors = (name, colors, more) => set({ [LISTS[name].field]: colors, ...more });
        const setColor = (name, i, settings) => setColors(name, colorsOf(name).with(i, { ...colorsOf(name)[i], ...settings }));

        // One that is on has something to show
        const filled = (type, stops = data.gradientStops) => (type === 'mesh' ? data.gradientMeshPoints.length < FEWEST && { gradientMeshPoints: FIRST_POINTS } : stops.length < FEWEST && { gradientStops: FIRST_STOPS });

        // Halfway into the widest gap between two stops
        function freePosition(stops) {
          if (stops.length < 2) return stops.length * 100;
          const places = stops.map(({ position }) => position).sort((a, b) => a - b), gaps = places.slice(1).map((place, i) => place - places[i]);
          const widest = gaps.indexOf(Math.max(...gaps));
          return Math.round((places[widest] + places[widest + 1]) / 2);
        }
        function add(name, color, turnsOn = true) {
          const colors = colorsOf(name);
          if (colors.length >= MOST) return;
          if (name === 'points') selected = colors.length;
          setColors(name, [...colors, color], turnsOn && colors.length + 1 >= FEWEST ? { gradientEnabled: true } : {});
          reveal(name, colors.length);
        }
        // Scrolls a list as far as it takes to see one of its rows. In the sidebar the list has no end of its own
        function reveal(name, i) {
          const list = find(`[data-rows="${name}"]`), row = list.children[i];
          if (!row || folds) return;
          const top = row.offsetTop - 5, bottom = row.offsetTop + row.offsetHeight + 5 - list.clientHeight;
          if (list.scrollTop > top) list.scrollTop = top;
          else if (list.scrollTop < bottom) list.scrollTop = bottom;
        }
        function remove(name, i) {
          const colors = colorsOf(name);
          if (colors.length <= FEWEST) return;
          if (name === 'points' && selected !== null) selected = selected === i ? null : selected - (selected > i);
          setColors(name, colors.toSpliced(i, 1));
        }
        // A stop that is moved takes only its color along: the positions stay where they
        // are in the list. A point moves whole, over or under the others
        function reorder(name, from, to) {
          const colors = colorsOf(name);
          if (to === from || !(to in colors)) return;
          if (name === 'stops') { setColors(name, moved(colors.map(({ color }) => color), from, to).map((color, i) => ({ color, position: colors[i].position }))); return; }
          if (selected === from) selected = to;
          else if (selected !== null && from < selected && selected <= to) selected--;
          else if (selected !== null && to <= selected && selected < from) selected++;
          setColors(name, moved(colors, from, to));
        }

        const title = (type) => type[0].toUpperCase() + type.slice(1);
        const ACTIONS = {
          add: () => (kind() === 'stops' ? add('stops', { color: randomColor(), position: freePosition(data.gradientStops) }) : add('points', { color: randomColor(), x: 20 + random(60), y: 20 + random(60), spread: 50 })),
          copy(i) {
            const { color, position } = data.gradientStops[i];
            if (data.gradientStops.length < MOST) setColors('stops', data.gradientStops.toSpliced(i + 1, 0, { color, position: Math.min(100, position + 5) }));
          },
          remove(i, name, row) {
            const rows = row.parentNode;
            remove(name, i);
            // The button is gone, or has nothing left to do
            const next = rows.children[Math.min(i, rows.children.length - 1)], button = next.querySelector('[data-do="remove"]');
            (button.disabled ? next.querySelector('[type="color"]') : button).focus();
          },
          select(i) { selected = selected === i ? null : i; drawSelected(); },
          reverse() {
            const name = kind(), colors = colorsOf(name);
            if (colors.length < FEWEST) return;
            setColors(name, colors.map((one) => (name === 'points' ? { ...one, x: 100 - one.x, y: 100 - one.y } : { ...one, position: 100 - one.position })));
            tell('Gradient reversed');
          },
          // Points go on a grid with a margin around it
          distribute() {
            const name = kind(), colors = colorsOf(name), count = colors.length;
            if (count < FEWEST) return;
            const columns = Math.ceil(Math.sqrt(count)), rows = Math.ceil(count / columns), along = (i, of) => Math.round(15 + i / Math.max(of - 1, 1) * 70);
            setColors(name, colors.map((one, i) => (name === 'points' ? { ...one, x: along(i % columns, columns), y: along(Math.floor(i / columns), rows) } : { ...one, position: evenly(i, count) })));
            tell('Stops distributed evenly');
          },
          // Dark stops of related hues, always. A mesh has points of its own as well
          random() {
            const count = 3 + random(3), hue = random(360), type = pick(TYPES)[0], some = 3 + random(3), around = random(360);
            selected = null;
            set({
              gradientEnabled: true, gradientType: type, gradientAngle: random(360),
              gradientStops: Array.from({ length: count }, (_, i) => ({ color: hsl(hue + random(120) - 60, 50 + random(50), 10 + random(40)), position: evenly(i, count) })),
              ...(type === 'radial' && { gradientRadialPosX: 10 + random(80), gradientRadialPosY: 10 + random(80), gradientRadialShape: pick(['circle', 'ellipse']), gradientRadialSize: pick(SIZES)[0] }),
              ...(type === 'mesh' && {
                gradientMeshPoints: Array.from({ length: some }, () => ({ color: hsl(around + random(160) - 80, 60 + random(35), 40 + random(25)), x: 10 + random(80), y: 10 + random(80), spread: 30 + random(30) })),
                gradientMeshBgColor: '#' + [0, 0, 0].map(() => `0${random(16).toString(16)}`).join(''),  // nearly black
              }),
            });
            tell('Random gradient generated!');
          },
          reset() { selected = null; set(clean({})); tell('Gradient cleared'); },
          transfer() {
            panel.hidden = !panel.hidden;
            if (panel.hidden) return;
            panel.querySelector('b').textContent = title(data.gradientType);
            for (const target of panel.querySelectorAll('input')) { target.parentNode.hidden = target.value === data.gradientType; target.checked = target.value !== data.gradientType; }
          },
          send() {
            const chosen = [...panel.querySelectorAll('input:checked')].map(({ value }) => value).filter((value) => value !== data.gradientType), colors = colorsOf(kind()).map(({ color }) => color);
            if (!chosen.length) { tell('Select at least one target type'); return; }
            if (colors.length < FEWEST) { tell('Need at least 2 colors to transfer'); return; }
            const diagonal = (i) => Math.round(15 + i / (colors.length - 1) * 70);
            panel.hidden = true;
            find('.gb-actions [data-do="transfer"]').focus();
            set({
              ...(chosen.includes('mesh') && { gradientMeshPoints: colors.map((color, i) => ({ color, x: diagonal(i), y: diagonal(i), spread: 50 })) }),
              ...(chosen.some((type) => type !== 'mesh') && { gradientStops: colors.map((color, i) => ({ color, position: evenly(i, colors.length) })) }),
            });
            tell(`Colors transferred to ${chosen.map(title).join(' & ')}!`);
          },
        };

        // ── What somebody does ──

        const rowOf = (element) => { const row = element.closest('.gb-row'), host = row && row.parentNode; return row && { row, name: host.dataset.rows, i: [...host.children].indexOf(row) }; };

        box.addEventListener('input', ({ target }) => {
          const row = rowOf(target), { set: field, axis } = target.dataset;
          if (axis) { setColor('points', selected, { [axis]: Number(target.value) }); return; }
          if (row) setColor(row.name, row.i, target.type === 'color' ? { color: target.value } : { [LISTS[row.name].amount]: Number(target.value) });
          else if (target.dataset.base !== undefined) set({ gradientMeshBgColor: target.value });
          else if (field === 'gradientEnabled') set({ gradientEnabled: target.checked, ...(target.checked && filled(data.gradientType)) });
          else if (field) set({ [field]: target.type === 'checkbox' ? target.checked : Number(target.value) });
        });
        box.addEventListener('click', ({ target }) => {
          const button = target.closest('button'), row = rowOf(target);
          if (button && button.dataset.choice) {
            const { choice: field } = button.dataset, isType = field === 'gradientType';
            if (isType) selected = null;
            if (data[field] !== button.value) set({ [field]: button.value, ...(isType && button.value === 'mesh' && data.gradientEnabled && filled('mesh')) });
          } else if (button && button.dataset.do) ACTIONS[button.dataset.do](row && row.i, row && row.name, row && row.row);
          else if (row && row.name === 'points' && !target.closest('input, .gb-handle')) ACTIONS.select(row.i);
        });
        box.addEventListener('dblclick', ({ target }) => {
          const back = target.closest('[data-start]');
          if (back) set({ [back.dataset.start]: FIELDS[back.dataset.start].start });
        });

        // The pads. Where on one a pointer is, in whole percent
        const placeOn = (pad, { clientX, clientY }) => { const { left, top, width, height } = pad.getBoundingClientRect(); return { x: inside(Math.round((clientX - left) / width * 100)), y: inside(Math.round((clientY - top) / height * 100)) }; };
        const nudged = (x, y, { key, shiftKey }) => { const [dx, dy] = ARROWS[key], step = shiftKey ? 5 : 1; return { x: inside(x + dx * step), y: inside(y + dy * step) }; };
        const setCenter = ({ x, y }) => set({ gradientRadialPosX: x, gradientRadialPosY: y });
        // Runs move() until the pointer is let go, or taken away, as a touch can be
        function follow(element, event, move, end = () => {}) {
          const done = new AbortController(), { signal } = done;
          element.setPointerCapture(event.pointerId);
          element.addEventListener('pointermove', move, { signal });
          for (const over of ['pointerup', 'pointercancel', 'lostpointercapture']) element.addEventListener(over, () => { done.abort(); end(); }, { signal });
        }

        middle.addEventListener('pointerdown', (event) => {
          if (event.button) return;
          const move = (at) => setCenter(placeOn(middle, at));
          follow(middle, event, move);
          move(event);
        });
        middle.addEventListener('dblclick', () => setCenter({ x: 50, y: 50 }));
        middle.addEventListener('keydown', (event) => {
          if (event.key !== 'Home' && !ARROWS[event.key]) return;
          event.preventDefault();
          setCenter(event.key === 'Home' ? { x: 50, y: 50 } : nudged(data.gradientRadialPosX, data.gradientRadialPosY, event));
        });

        const dotAt = (target) => (target.closest('.gb-dot') ? [...mesh.children].indexOf(target.closest('.gb-dot')) : -1);
        mesh.addEventListener('pointerdown', (event) => {
          if (event.button) return;
          const i = dotAt(event.target);
          // Unlike the button, this doesn't turn the gradient on
          if (i < 0) { add('points', { color: randomColor(), ...placeOn(mesh, event), spread: 50 }, false); return; }
          selected = i;
          drawSelected();
          follow(mesh, event, (at) => { if (data.gradientMeshPoints[i]) setColor('points', i, placeOn(mesh, at)); });
        });
        // The pad has captured the pointer, so it is the target whatever was hit
        mesh.addEventListener('dblclick', ({ clientX, clientY }) => { const i = dotAt(document.elementFromPoint(clientX, clientY)); if (i >= 0) remove('points', i); });
        mesh.addEventListener('keydown', (event) => {
          const points = data.gradientMeshPoints, point = points[selected];
          if (ARROWS[event.key] && point) {
            event.preventDefault();
            const to = nudged(point.x, point.y, event);
            setColor('points', selected, to);
            text(find('.gb-said'), `${to.x}%, ${to.y}%`);
          } else if (['Delete', 'Backspace'].includes(event.key) && point) {
            event.preventDefault();
            remove('points', selected);
          } else if (event.key === 'Tab' && points.length) {
            // Through the points, then out of the pad as Tab goes anywhere
            const next = selected === null ? (event.shiftKey ? points.length - 1 : 0) : selected + (event.shiftKey ? -1 : 1);
            if (next in points) event.preventDefault();
            selected = next in points ? next : null;
            drawSelected();
            if (next in points) text(find('.gb-said'), `Point ${next + 1} of ${points.length}, at ${points[next].x}%, ${points[next].y}%`);
          }
        });

        // Rows change places by their handle. A press alone moves one up, and the first to the end
        let wasDragged = false;
        box.addEventListener('pointerdown', (event) => {
          const handle = event.target.closest('.gb-handle');
          if (!handle || event.button) return;
          const { row, name, i: from } = rowOf(handle), rows = [...row.parentNode.children];
          const zoom = row.getBoundingClientRect().height / row.offsetHeight || 1;  // the Studio's page is larger on a wide screen
          const list = row.parentNode, start = list.scrollTop;
          let before = from, pointer = event.clientY;  // the row it would go in front of
          wasDragged = false;
          const unmark = () => rows.forEach((one) => one.classList.remove('before', 'after'));
          row.classList.add('moving');
          const place = () => {
            row.style.translate = '';  // where it is without the drag
            before = rows.map((one) => one.getBoundingClientRect()).findIndex(({ top, height }) => pointer < top + height / 2);
            row.style.translate = `0 ${(pointer - event.clientY) / zoom + list.scrollTop - start}px`;
            if (before < 0) before = rows.length;
            unmark();
            if (before === from || before === from + 1) return;
            (rows[before] || rows.at(-1)).classList.add(rows[before] ? 'before' : 'after');
          };
          // Held at an end of the list, it scrolls on
          let last = performance.now();
          const scroll = (now) => {
            frame = requestAnimationFrame(scroll);
            const step = Math.min(120, Math.max(1, (now - last) * 0.4));  // as fast on every screen
            last = now;
            const { top, bottom } = list.getBoundingClientRect(), way = pointer - event.clientY, was = list.scrollTop;
            if (way < -10 && pointer < top + 30) list.scrollTop -= step;
            else if (way > 10 && pointer > bottom - 30) list.scrollTop = Math.min(room, list.scrollTop + step);
            if (list.scrollTop !== was) place();
          };
          const room = list.scrollHeight - list.clientHeight;  // the moving row would make more
          let frame = requestAnimationFrame(scroll);
          follow(handle, event, ({ clientY }) => {
            if (Math.abs(clientY - event.clientY) > 3) wasDragged = true;
            pointer = clientY;
            place();
          }, () => {
            cancelAnimationFrame(frame);
            unmark();
            row.classList.remove('moving');
            row.style.translate = '';
            reorder(name, from, before > from ? before - 1 : before);
          });
        });
        function moveRow(handle, placeFrom) {
          const { row, name, i } = rowOf(handle), to = placeFrom(i, row.parentNode.children.length), next = row.parentNode.children[to];
          if (!next || to === i) return;
          reorder(name, i, to);
          next.querySelector('.gb-handle').focus();
          text(find('.gb-said'), `Moved to place ${to + 1}`);
        }
        box.addEventListener('keydown', (event) => {
          const handle = event.target.closest('.gb-handle'), step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
          if (!handle || !step) return;
          event.preventDefault();
          moveRow(handle, (i) => i + step);
        });
        box.addEventListener('click', (event) => {
          const handle = event.target.closest('.gb-handle');
          if (handle && !(event.detail && wasDragged)) moveRow(handle, (i, count) => (i || count) - 1);
        });

        draw();
        return {
          now: () => data,
          show(gradient, isLight = light) {
            const next = clean(gradient);
            if (isLight === light && JSON.stringify(next) === JSON.stringify(data)) return;
            data = next;
            light = isLight;
            draw();
          },
        };
      }

      T.gradient = { clean, changes, fromPreset, presetOf, inOrder, print, short, long, layers, inStrip, css, card, paced, build };

      // ── In the frame ──

      const D = window.__tdpDialogs, style = document.getElementById('theme-gradient');
      if (!D || !style) return;

      // The page around changes this style. <body> says what is behind the page, for the sign-in page
      const keepPace = paced(document.body);
      keepPace();
      new MutationObserver(() => {
        const { dataset } = document.body, others = dataset.effects.split(' ').filter((name) => name && name !== 'gradient');
        const effects = (style.textContent.trim() ? others.concat('gradient') : others).join(' ');
        if (effects !== dataset.effects) { dataset.effects = effects; window.dispatchEvent(new Event('tdp-effects')); }
        keepPace();
      }).observe(style, { childList: true, characterData: true, subtree: true });  // Firefox keeps the text's node and changes that

      const KINDS = [['', 'All Types'], ['linear', 'Linear', '#60a5fa'], ['radial', 'Radial', '#f472b6'], ['mesh', 'Mesh', '#a78bfa']];
      const ICONS = {
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
        filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
      };
      let builder = null, host = null, query = null, only = '';
      let sent = [];  // what the page around hasn't answered yet
      let leave = () => {};
      document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.gb-tools')) leave(); });

      function drawCards(presets) {
        const words = (query || '').trim().toLowerCase(), left = inOrder(presets, document.documentElement.classList.contains('light') ? 'light' : 'dark').filter((x) => (!only || x.type === only) && x.name.toLowerCase().includes(words)), isWhole = left.length === presets.length;
        const none = isWhole ? '<button type="button" class="td-card gb-chip" data-pick="none" data-file="gradient" aria-pressed="false"><b>None</b></button>' : '';
        host.querySelector('.gb-title small').textContent = `| ${isWhole ? '' : left.length + '/'}${presets.length}`;
        host.querySelector('.gb-gallery').innerHTML = left.length ? `<div class="gb-grid">${none}${left.map((x) => `<button type="button" class="td-card gb-chip" data-pick="gradient" data-file="${T.esc(x.file)}" aria-pressed="false"><span style="${T.esc(x.card)}"></span><b>${T.esc(x.name)}</b></button>`).join('')}</div>`
          : `<div class="gb-none">No presets match "${T.esc(words)}"</div>`;
      }

      // The Gradient tab. preview.js draws it when it is opened, and tells it of every change
      D.parts.bg = {
        draw(place, { lists: { gradients: presets }, pick, mark }) {
          sent = [];
          host = place;
          host.classList.add('gb-tab');
          host.innerHTML = `<div></div><div class="gb-title gb-below"><span>Preset Gallery <small></small></span><div class="gb-tools">
            <input type="text" class="gb-search" placeholder="Search presets..." aria-label="Search presets" autocomplete="off" hidden><button type="button" class="gb-tool" data-tool="search" title="Search Presets" aria-label="Search presets" aria-expanded="false">${ICONS.search}</button>
            <button type="button" class="gb-tool" data-tool="filter" title="Filter by Type" aria-label="Filter by type" aria-expanded="false">${ICONS.filter}</button><div class="gb-kinds" hidden>${KINDS.map(([value, label, dot]) => `<button type="button" data-only="${value}"><i style="--dot: ${dot || ''}"></i>${label}</button>`).join('')}</div></div></div><div class="gb-gallery"></div>`;
          builder = build(host.firstChild, {
            say: (words) => T.toast(words),
            // Turned on, it can take the place of an animation, and the page builds this frame anew
            change(settings) { sent.push(JSON.stringify(builder.now())); pick({ gradientSettings: settings }, !settings.gradientEnabled); },
          });
          const field = host.querySelector('.gb-search'), [search, filter] = host.querySelectorAll('.gb-tool'), kinds = host.querySelector('.gb-kinds');
          const again = () => { drawCards(presets); mark(); };
          const showTools = () => {
            field.hidden = query === null;
            search.setAttribute('aria-expanded', query !== null);
            filter.classList.toggle('on', !!only);
            kinds.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.only === only));
          };
          const openKinds = (on) => { kinds.hidden = !on; filter.setAttribute('aria-expanded', on); };
          search.addEventListener('click', () => {
            query = query === null ? '' : null;
            field.value = '';
            showTools();
            again();
            if (query !== null) field.focus();
          });
          field.value = query || '';
          field.addEventListener('input', () => { query = field.value; again(); });
          filter.addEventListener('click', () => openKinds(kinds.hidden));
          kinds.addEventListener('click', (e) => {
            const b = e.target.closest('button');
            if (!b) return;
            only = b.dataset.only;
            openKinds(false);
            filter.focus();
            showTools();
            again();
          });
          kinds.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('.gb-tools')) openKinds(false); });
          leave = () => openKinds(false);
          showTools();
          drawCards(presets);
        },
        // Escape closes these two, and Settings stays
        escape() {
          const kinds = host.querySelector('.gb-kinds'), [search, filter] = host.querySelectorAll('.gb-tool');
          if (!kinds.hidden) { leave(); filter.focus(); return true; }
          if (document.activeElement !== host.querySelector('.gb-search')) return false;
          search.click();
          search.focus();
          return true;
        },
        show(now) {
          const settings = clean(now.gradientSettings), at = sent.indexOf(JSON.stringify(settings));
          // An answer to an earlier move. The next ones are on their way
          if (at >= 0 && at < sent.length - 1) { sent.splice(0, at + 1); return; }
          sent = [];
          builder.show(settings, document.documentElement.classList.contains('light'));
        },
      };
    },
  };
  window.TDPMock.add(part);
  const here = {};
  part.run(here);
  window.TDPGradient = here.gradient;
})();
