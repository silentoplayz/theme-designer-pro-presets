/**
 * Title: ASCII Snow Village
 * Description: A winter village painted in character tiles beside the chat: pines and cabins with flickering windows along the bottom, chimney smoke, a crescent moon and snow falling at three depths that drifts from the cursor; a tap blows a puff of snow aside, and now and then a fox trots through.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const SNOW_COUNT    = 160;    // snowflakes falling at once (0-400)
const FALL_SPEED    = 1;      // how fast the snow falls (0.2-3)
const WIND          = 0.4;    // sideways drift of the snow and smoke; negative blows left (-2-2)
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const SMOKE         = 1;      // how much smoke rises from the chimneys (0-2)
const WINDOW_GLOW   = 1;      // glow around the lit windows, dark themes only (0-2)
const SHOW_MOON     = true;   // a crescent moon in the wider margin
const FOX_EVERY     = 70;     // average seconds between foxes trotting through; 0 turns them off (0-300)
const CURSOR_PUSH   = 1;      // how far snow drifts from the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_SNOW    = '#e8eef7';  // snow and roofs when not following the theme
const COLOR_WINDOW  = '#ffc65c';  // lit windows
const COLOR_CABIN   = '#b04a3a';  // cabin walls
const COLOR_PINE    = '#2f8a62';  // pines
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Center calm says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const GL = 't%:;$SX#+';
const PINE = ['...s...', '..sgs..', '..ggg..', '.sgdgs.', '.ggggg.', 'sgdgggs', 'ggggdgg', '...w...', '...w...'];
const PINE_S = ['..s..', '.sgs.', '.ggg.', 'sgdgs', 'ggggg', '..w..'];
const CABIN = ['........cc.', '....sss.cc.', '...sssssss.', '..sssssssss', 'sssssssssss', '.bbbbbbbbb.', '.byybkbyyb.', '.byybkbyyb.', '.bbbbkbbbb.'];
const MOON = ['...mmm.', '.mmm...', 'mmm....', 'mm.....', 'mm.....', 'mmm....', '.mmm...', '...mmm.'];
const FOX_A = ['........o.o', 'w......oooo', 'ooooooooook', '.ooooooooo.', '.k.k...k.k.'];
const FOX_B = ['........o.o', '.w.....oooo', 'ooooooooook', '.ooooooooo.', '..k.k.k.k..'];
const PUFF = ['.m.', 'mmm'];
const FLAKE = ['s'];
const GROUND_ROWS = 2, SCENE_ROWS = 12;

const fx = new Float32Array(400), fy = new Float32Array(400), fz = new Float32Array(400);
const fph = new Float32Array(400), fvx = new Float32Array(400);
const SMOKE_CAP = 48;
const sx = new Float32Array(SMOKE_CAP), sy = new Float32Array(SMOKE_CAP), sage = new Float32Array(SMOKE_CAP), son = new Uint8Array(SMOKE_CAP);
const MAX_CABINS = 8;
const cabX = new Float32Array(MAX_CABINS), cabT = new Float32Array(MAX_CABINS), cabPh = new Float32Array(MAX_CABINS);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, groundY = 0, cabins = 0, moonX = -1, moonY = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let foxOn = false, foxX = 0, foxDir = 1, foxWait = FOX_EVERY * 0.5;
let village = [], spr = {}, glow = null, halo = null, farDot = null, farStar = null;
const mouse = { x: -10000, y: -10000, amount: 0, target: 0 };

function hexToRgb(hex) {
	const n = parseInt(String(hex).slice(1, 7), 16) || 0;
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a.toFixed(3) + ')'; }
function shade(c) {
	const L = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
	return L > 0.55 ? mix(c, [0, 0, 0], 0.38) : mix(c, [255, 255, 255], 0.4);
}

// The chat column's center and the calm band's half-width, and the chat area's edges
function colX() { return column ? column.x : w * 0.5; }
function colHalf() { return column ? column.width * 0.5 + 56 : BAND_WIDTH; }
function areaLo() { return column ? column.left : 0; }
function areaHi() { return column ? column.right : w; }
function band(x) {
	const d = Math.abs(x - colX()) / colHalf();
	const s = Math.min(1, Math.max(0, (d - 0.8) / 0.4));
	return 1 - s * s * (3 - 2 * s);
}
function calm(x) { return 1 - (CALM_CHAT ? CENTER_CALM : 0) * band(x); }
function snap(v) { return Math.round(v * dpr) / dpr; }

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#141a26' : '#f2f5f9'));
	const snow = c ? (dark ? mix(hexToRgb(c.text), bg, 0.1) : mix(hexToRgb(c.muted), bg, 0.4)) : (dark ? hexToRgb(COLOR_SNOW) : mix(hexToRgb(COLOR_SNOW), [90, 104, 128], 0.45));
	const flake = dark ? snow : (c ? hexToRgb(c.muted) : [110, 124, 148]);
	const win = hexToRgb(c ? c.accent : COLOR_WINDOW);
	const cabin = hexToRgb(c ? c.accent2 : COLOR_CABIN);
	const pine = hexToRgb(c ? c.accent3 : COLOR_PINE);
	const smoke = c ? mix(hexToRgb(c.muted), bg, dark ? 0.2 : 0.35) : [140, 151, 168];
	return {
		s: snow, g: pine, d: mix(pine, bg, 0.35), w: mix(cabin, [40, 24, 16], 0.5), c: mix(cabin, [40, 24, 16], 0.3),
		b: cabin, y: win, k: mix(cabin, [20, 12, 8], 0.6), m: mix(win, snow, 0.55),
		o: mix(win, cabin, 0.45), puff: smoke, glow: win, f: flake
	};
}

// One sprite from a tile map: each tile a filled square with a character inside
function sprite(map, pal, flip, key) {
	let wd = 0;
	for (let r = 0; r < map.length; r++) wd = Math.max(wd, map[r].length);
	const s = new OffscreenCanvas(Math.max(1, Math.ceil(wd * TILE * dpr)), Math.max(1, Math.ceil(map.length * TILE * dpr)));
	const g = s.getContext('2d');
	g.setTransform(dpr, 0, 0, dpr, 0, 0);
	g.font = '600 ' + (TILE * 0.78).toFixed(1) + 'px ui-monospace, Menlo, Consolas, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	for (let r = 0; r < map.length; r++) {
		for (let c = 0; c < wd; c++) {
			const k = map[r][flip ? wd - 1 - c : c];
			const col = k && pal[key && k !== '.' ? key : k];
			if (!col) continue;
			const x = c * TILE, y = r * TILE;
			g.fillStyle = rgba(col, 1);
			g.fillRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
			g.fillStyle = rgba(shade(col), 1);
			g.fillText(GL[(Math.random() * GL.length) | 0], x + TILE / 2, y + TILE / 2 + 0.5);
		}
	}
	return s;
}
function pair(map, pal, flip, key) { return [sprite(map, pal, flip, key), sprite(map, pal, flip, key)]; }

function softSprite(col, size, alpha) {
	const s = new OffscreenCanvas(size, size), g = s.getContext('2d');
	const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	gr.addColorStop(0, rgba(col, alpha));
	gr.addColorStop(1, rgba(col, 0));
	g.fillStyle = gr;
	g.fillRect(0, 0, size, size);
	return s;
}
function glyphSprite(ch, col, px) {
	const n = Math.ceil(px * 1.4 * dpr), s = new OffscreenCanvas(n, n), g = s.getContext('2d');
	g.font = (px * dpr).toFixed(1) + 'px ui-monospace, Menlo, Consolas, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	g.fillStyle = rgba(col, 1);
	g.fillText(ch, n / 2, n / 2);
	return s;
}

function buildSprites() {
	const p = palette();
	spr.moon = pair(MOON, p);
	spr.foxR = [sprite(FOX_A, p), sprite(FOX_B, p)];
	spr.foxL = [sprite(FOX_A, p, true), sprite(FOX_B, p, true)];
	spr.puff = pair(PUFF, p, false, 'puff');
	spr.flake = pair(FLAKE, p);
	glow = softSprite(p.glow, 64, 0.5);
	halo = softSprite(p.m, 128, 0.22);
	farDot = glyphSprite('·', p.f, TILE);
	farStar = glyphSprite('*', p.f, TILE * 0.9);
	buildVillage(p);
}

// The village and the snowy ground, laid out in the margins and drawn once into two layers
function buildVillage(p) {
	if (!w) return;
	groundY = h - GROUND_ROWS * TILE;
	cabins = 0;
	const top = groundY - (SCENE_ROWS - GROUND_ROWS) * TILE;
	const items = [];
	const spans = [[areaLo() + 8, areaHi() - 8]];
	for (const span of spans) {
		let x = span[0] + Math.random() * TILE * 2, lastCabin = true;
		while (true) {
			const room = span[1] - x;
			let kind;
			if (room >= 11 * TILE && !lastCabin && Math.random() < 0.45 && cabins < MAX_CABINS) kind = 1;
			else if (room >= 7 * TILE) kind = Math.random() < 0.3 ? 2 : 0;
			else if (room >= 5 * TILE) kind = 2;
			else break;
			const map = kind === 1 ? CABIN : kind === 2 ? PINE_S : PINE;
			items.push([map, x]);
			if (kind === 1) {
				cabX[cabins] = x; cabT[cabins] = Math.random() * 0.6; cabPh[cabins] = Math.random() * 6.28; cabins++;
			}
			lastCabin = kind === 1;
			x += map[0].length * TILE + TILE * (0.5 + Math.random() * 2);
		}
		if (span[1] - span[0] > 4 * TILE) items.push([null, span[0], span[1]]);
	}
	village = [];
	for (let v = 0; v < 2; v++) {
		const layer = new OffscreenCanvas(Math.max(1, Math.ceil(w * dpr)), Math.ceil(SCENE_ROWS * TILE * dpr));
		const g = layer.getContext('2d');
		for (const it of items) {
			if (!it[0]) {
				// The ground in short runs, each faded by where it sits
				const row = [];
				for (let r = 0; r < GROUND_ROWS; r++) row.push('ssss');
				for (let x = it[1]; x + 4 * TILE <= it[2]; x += 4 * TILE) {
					g.globalAlpha = calm(x + 2 * TILE);
					g.drawImage(sprite(row, p), Math.round(x * dpr), Math.round((SCENE_ROWS - GROUND_ROWS) * TILE * dpr));
				}
				g.globalAlpha = 1;
				continue;
			}
			const s = sprite(it[0], p);
			const y = (SCENE_ROWS - GROUND_ROWS - it[0].length) * TILE;
			g.globalAlpha = calm(it[1] + it[0][0].length * TILE / 2);
			g.drawImage(s, Math.round(it[1] * dpr), Math.round(y * dpr));
			g.globalAlpha = 1;
		}
		village.push(layer);
	}
	village.top = top;
	const m = widerMargin();
	moonX = !SHOW_MOON ? -1 : m[1] > 9 * TILE ? m[0] - 3.5 * TILE : (m[0] < colX() ? areaLo() + TILE : areaHi() - 8 * TILE);
	moonY = h * 0.1;
}

function widerMargin() {
	const c = colX(), half = colHalf();
	const left = Math.max(0, c - half - areaLo()), right = Math.max(0, areaHi() - c - half);
	return left >= right ? [areaLo() + left / 2, left] : [c + half + right / 2, right];
}

function size(nw, nh, ndpr) {
	const first = !w;
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	if (first) for (let i = 0; i < 400; i++) { fx[i] = Math.random() * w; fy[i] = Math.random() * h; fz[i] = Math.random(); fph[i] = Math.random() * 6.28; }
	buildSprites();
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!ctx || !w) return;
	const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
	last = now;
	const pace = reduced ? REDUCED_SPEED : 1;
	time = (time + dt * pace) % 100000;
	mouse.target = Math.max(0, mouse.target - dt * 0.7);
	mouse.amount += (mouse.target - mouse.amount) * Math.min(1, dt * 4);
	const v = SHIMMER > 0 ? ((time * SHIMMER) | 0) & 1 : 0;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(areaLo(), 0, areaHi() - areaLo(), h);
	ctx.clip();

	// Moon
	if (moonX >= 0) {
		if (dark) { ctx.globalAlpha = 0.9 * calm(moonX + 3.5 * TILE); ctx.drawImage(halo, moonX - 4 * TILE, moonY - 4 * TILE, 15 * TILE, 15 * TILE); }
		ctx.globalAlpha = (dark ? 0.95 : 0.7) * calm(moonX + 3.5 * TILE);
		ctx.drawImage(spr.moon[v], snap(moonX), snap(moonY), 7 * TILE, 8 * TILE);
	}

	// Snow: far dots and stars, then tiles up close after the village
	const n = Math.min(400, SNOW_COUNT);
	const push = mouse.amount * CURSOR_PUSH;
	for (let i = 0; i < n; i++) {
		const z = fz[i];
		fy[i] += (14 + 34 * z) * FALL_SPEED * pace * dt;
		fx[i] += ((WIND * 24 + Math.sin(time * 0.6 + fph[i]) * 10) * (0.4 + z) * pace + fvx[i]) * dt;
		fvx[i] *= Math.max(0, 1 - dt * 1.5);
		if (push > 0.01) {
			const dx = fx[i] - mouse.x, dy = fy[i] - mouse.y, d2 = dx * dx + dy * dy;
			if (d2 < 14400) fvx[i] += (dx >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 120) * 160 * push * dt;
		}
		if (fy[i] > h + 10) { fy[i] = -10; fx[i] = Math.random() * w; }
		if (fx[i] < -20) fx[i] += w + 40; else if (fx[i] > w + 20) fx[i] -= w + 40;
		if (z > 0.75) continue;
		const a = calm(fx[i]) * (0.35 + 0.6 * z);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		const s = z < 0.4 ? farDot : farStar, sz = s.width / dpr;
		ctx.drawImage(s, fx[i] - sz / 2, fy[i] - sz / 2, sz, sz);
	}

	// Smoke from every chimney
	for (let c = 0; c < cabins; c++) {
		cabT[c] -= dt * SMOKE * pace;
		if (SMOKE > 0 && cabT[c] <= 0) {
			cabT[c] = 0.5 + Math.random() * 0.5;
			for (let i = 0; i < SMOKE_CAP; i++) if (!son[i]) { son[i] = 1; sx[i] = cabX[c] + 9 * TILE; sy[i] = village.top - 0.5 * TILE; sage[i] = 0; break; }
		}
	}
	for (let i = 0; i < SMOKE_CAP; i++) {
		if (!son[i]) continue;
		sage[i] += dt * pace;
		if (sage[i] > 5) { son[i] = 0; continue; }
		sy[i] -= 12 * pace * dt;
		sx[i] += (WIND * 10 + Math.sin(sage[i] * 1.3 + i) * 4) * pace * dt;
		ctx.globalAlpha = (1 - sage[i] / 5) * Math.min(1, sage[i] * 2) * 0.55 * calm(sx[i]);
		ctx.drawImage(spr.puff[(v + i) & 1], snap(sx[i] - 1.5 * TILE), snap(sy[i]), 3 * TILE, 2 * TILE);
	}

	// Village, window glow and the fox
	if (village.length) {
		ctx.globalAlpha = 1;
		ctx.drawImage(village[v], 0, village.top, w, SCENE_ROWS * TILE);
	}
	if (dark && WINDOW_GLOW > 0) {
		ctx.globalCompositeOperation = 'lighter';
		for (let c = 0; c < cabins; c++) {
			ctx.globalAlpha = Math.min(1, WINDOW_GLOW * 0.5 * (0.8 + 0.2 * Math.sin(time * 5 + cabPh[c]) * Math.sin(time * 2.3 + cabPh[c])) * calm(cabX[c]));
			const y = village.top + 5 * TILE;
			ctx.drawImage(glow, cabX[c], y, 6 * TILE, 6 * TILE);
			ctx.drawImage(glow, cabX[c] + 5 * TILE, y, 6 * TILE, 6 * TILE);
		}
		ctx.globalCompositeOperation = 'source-over';
	}
	if (FOX_EVERY > 0 && !reduced) {
		if (!foxOn) {
			foxWait -= dt;
			if (foxWait <= 0) { foxOn = true; foxDir = Math.random() < 0.5 ? 1 : -1; foxX = foxDir > 0 ? -12 * TILE : w + TILE; }
		} else {
			foxX += foxDir * 70 * dt;
			if (foxX < -14 * TILE || foxX > w + 2 * TILE) { foxOn = false; foxWait = FOX_EVERY * (0.6 + Math.random() * 0.8); }
			ctx.globalAlpha = calm(foxX + 5.5 * TILE);
			const f = ((time * 7) | 0) & 1;
			ctx.drawImage((foxDir > 0 ? spr.foxR : spr.foxL)[f], snap(foxX), snap(groundY - 5 * TILE + (f ? 0 : -1)), 11 * TILE, 5 * TILE);
		}
	}

	// Near snow, as tiles
	for (let i = 0; i < n; i++) {
		if (fz[i] <= 0.75) continue;
		const a = calm(fx[i]) * (dark ? 0.85 : 0.95);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(spr.flake[(v + i) & 1], snap(fx[i]), snap(fy[i]), TILE, TILE);
	}
	ctx.restore();
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			column = d.column || null;
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			size(d.width, d.height, d.dpr);
			requestAnimationFrame(frame);
			break;
		case 'resize':
			if (ctx) size(d.width, d.height, d.dpr);
			break;
		case 'theme':
			theme = d;
			dark = d.dark !== false;
			if (ctx) buildSprites();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'layout':
			column = d.column || null;
			if (ctx) buildVillage(palette());
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// A puff of snow blown outward from the tap
			if (reduced || !ctx) break;
			for (let i = 0; i < 400; i++) {
				const dx = fx[i] - d.x, dy = fy[i] - d.y, d2 = dx * dx + dy * dy;
				if (d2 < 32400) fvx[i] += (dx >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 180) * 220;
			}
			break;
		}
	}
};
