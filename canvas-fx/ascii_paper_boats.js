/**
 * Title: ASCII Paper Boats
 * Description: Paper boats painted in character tiles beside the chat, bobbing on rows of rolling waves as soft rain falls and splashes; boats drift away from the cursor, a tap sets a new boat on the water, and now and then a paper crane flaps across the sky.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const BOAT_COUNT    = 7;      // boats on the water (0-14)
const DRIFT_SPEED   = 1;      // how fast the boats drift downstream (0.2-3)
const WAVES         = 1;      // how high the waves roll (0-2)
const RAIN          = 0.6;    // how hard the rain falls (0-3)
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const CRANE_EVERY   = 75;     // average seconds between paper cranes; 0 turns them off (0-400)
const CURSOR_PUSH   = 1;      // how far boats drift away from the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_PAPER   = '#f3efe6';  // plain paper when not following the theme
const COLOR_ONE     = '#f2b544';  // first colored paper
const COLOR_TWO     = '#e86a5a';  // second colored paper, and the crane
const COLOR_THREE   = '#5fc0a8';  // third colored paper
const COLOR_WATER   = '#86b4d0';  // waves and rain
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
const BOAT = [
	['...s...', '..sst..', 'hhhhhhh', '.ggggg.'],
	['......s......', '.....sst.....', '....ssstt....', '...ssssttt...', 'hhhhhhhhhhhhh', '.hhhhhhhhhhh.', '..ggggggggg..']
];
const CRANE = [
	['.....w.....', '....ww.....', '...www.....', '..wwww....n', 'tbbbbbbbbnn', '..bbbbb....', '...........'],
	['...........', '...........', '...........', '..........n', 'tbbbbbbbbnn', '..wwwwb....', '....www....']
];
const LANES = 4;

const BOAT_CAP = 14;
const bx = new Float32Array(BOAT_CAP), bvx = new Float32Array(BOAT_CAP), bph = new Float32Array(BOAT_CAP);
const blane = new Uint8Array(BOAT_CAP), bcol = new Uint8Array(BOAT_CAP), bon = new Uint8Array(BOAT_CAP);
const RAIN_CAP = 160;
const rx = new Float32Array(RAIN_CAP), ry = new Float32Array(RAIN_CAP), rvy = new Float32Array(RAIN_CAP), rlane = new Uint8Array(RAIN_CAP), ron = new Uint8Array(RAIN_CAP);
const SPL_CAP = 40;
const sx = new Float32Array(SPL_CAP), sy = new Float32Array(SPL_CAP), sage = new Float32Array(SPL_CAP), ssz = new Float32Array(SPL_CAP), son = new Uint8Array(SPL_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let rainAcc = 0, craneOn = false, craneX = 0, craneY = 0, craneDir = 1, craneWait = CRANE_EVERY * 0.4, nextSlot = 0;
let spr = {}, waveG = [], drop = null, dot = null;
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
// Filled tiles show through text more than lines do, so boats fade further behind the column
function swimCalm(x) { const c = calm(x); return c * (0.6 + 0.4 * c); }
function snap(v) { return Math.round(v * dpr) / dpr; }

// Each lane of water: where its line sits, and the wave on it at x
function laneY(l) { return h * (0.6 + l * 0.1); }
function wave(l, x) { return (Math.sin(x * 0.012 + time * (0.9 + l * 0.15) + l * 1.7) * (3 + l * 1.5) + Math.sin(x * 0.031 - time * 1.3 + l) * 1.5) * WAVES; }

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#122233' : '#eef5f8'));
	const muted = c ? hexToRgb(c.muted) : [100, 124, 140];
	const paper = c ? (dark ? mix(hexToRgb(c.text), bg, 0.1) : mix(muted, bg, 0.45)) : (dark ? hexToRgb(COLOR_PAPER) : [176, 180, 186]);
	const water = c ? (dark ? mix(muted, hexToRgb(c.text), 0.25) : mix(muted, bg, 0.1)) : hexToRgb(COLOR_WATER);
	const papers = [paper, hexToRgb(c ? c.accent : COLOR_ONE), hexToRgb(c ? c.accent2 : COLOR_TWO), hexToRgb(c ? c.accent3 : COLOR_THREE)];
	return { bg, papers, water };
}
function paperPal(col) {
	return { s: col, t: mix(col, [0, 0, 0], 0.18), h: mix(col, [0, 0, 0], 0.08), g: mix(col, [0, 0, 0], 0.3), w: mix(col, [255, 255, 255], 0.15), b: col, n: col };
}

// One sprite from a tile map: each tile a filled square with a character inside
function sprite(map, pal, flip) {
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
			const col = pal[map[r][flip ? wd - 1 - c : c]];
			if (!col) continue;
			const x = c * TILE, y = r * TILE;
			g.fillStyle = rgba(col, 1);
			g.fillRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
			g.fillStyle = rgba(shade(col), 1);
			g.fillText(GL[(Math.random() * GL.length) | 0], x + TILE / 2, y + TILE / 2 + 0.5);
		}
	}
	s.cols = wd;
	s.rows = map.length;
	return s;
}
function glyphSprite(ch, col, px) {
	const n = Math.ceil(px * 1.4 * dpr), s = new OffscreenCanvas(n, n), g = s.getContext('2d');
	g.font = '600 ' + (px * dpr).toFixed(1) + 'px ui-monospace, Menlo, Consolas, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	g.fillStyle = rgba(col, 1);
	g.fillText(ch, n / 2, n / 2);
	return s;
}

function buildSprites() {
	const p = palette();
	// [small 0, large 1][paper color][shimmer variant]
	spr.boat = BOAT.map((m) => p.papers.map((col) => { const pal = paperPal(col); return [sprite(m, pal), sprite(m, pal)]; }));
	const cp = paperPal(p.papers[2]);
	spr.crane = CRANE.map((m) => [[sprite(m, cp), sprite(m, cp)], [sprite(m, cp, true), sprite(m, cp, true)]]);
	waveG = [glyphSprite('~', p.water, TILE), glyphSprite('-', p.water, TILE)];
	drop = glyphSprite("'", mix(p.water, p.bg, dark ? 0 : 0.1), TILE);
	dot = glyphSprite('·', p.water, TILE);
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	buildSprites();
}

function boatCols(i) { return blane[i] < 2 ? 7 : 13; }
function boat(i, x, lane) {
	bon[i] = 1;
	blane[i] = lane === undefined ? (Math.random() * LANES) | 0 : lane;
	bcol[i] = (Math.random() * 4) | 0;
	bph[i] = Math.random() * 6.28;
	bvx[i] = 0;
	bx[i] = x === undefined ? areaLo() - boatCols(i) * TILE - Math.random() * 10 * TILE : x;
}
function splash(x, y, s) {
	for (let i = 0; i < SPL_CAP; i++) if (!son[i]) { son[i] = 1; sx[i] = x; sy[i] = y; sage[i] = 0; ssz[i] = s; return; }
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
	const lo = areaLo(), hi = areaHi(), push = mouse.amount * CURSOR_PUSH;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// A paper crane flapping across the sky now and then
	if (CRANE_EVERY > 0 && !reduced) {
		if (!craneOn) {
			craneWait -= dt;
			if (craneWait <= 0) { craneOn = true; craneDir = Math.random() < 0.5 ? 1 : -1; craneX = craneDir > 0 ? lo - 12 * TILE : hi + TILE; craneY = h * (0.1 + Math.random() * 0.25); }
		} else {
			craneX += craneDir * 45 * dt;
			if ((craneDir > 0 && craneX > hi + TILE) || (craneDir < 0 && craneX < lo - 12 * TILE)) { craneOn = false; craneWait = CRANE_EVERY * (0.6 + Math.random() * 0.8); }
			ctx.globalAlpha = swimCalm(craneX + 5.5 * TILE) * 0.9;
			ctx.drawImage(spr.crane[((time * 2.5) | 0) & 1][craneDir > 0 ? 0 : 1][v], snap(craneX), snap(craneY + Math.sin(time * 1.2) * 6), 11 * TILE, 7 * TILE);
		}
	}

	// Rain, each drop falling toward a lane and splashing on it
	rainAcc += dt * pace * RAIN * 40;
	while (rainAcc >= 1) {
		rainAcc -= 1;
		for (let i = 0; i < RAIN_CAP; i++) if (!ron[i]) { ron[i] = 1; rx[i] = lo + Math.random() * (hi - lo); ry[i] = -TILE; rvy[i] = 220 + Math.random() * 80; rlane[i] = (Math.random() * LANES) | 0; break; }
	}
	const dsz = drop.width / dpr;
	for (let i = 0; i < RAIN_CAP; i++) {
		if (!ron[i]) continue;
		ry[i] += rvy[i] * pace * dt;
		rx[i] += 25 * pace * dt;
		if (ry[i] >= laneY(rlane[i]) + wave(rlane[i], rx[i])) { ron[i] = 0; splash(rx[i], ry[i], 0.6 + rlane[i] * 0.15); continue; }
		const a = calm(rx[i]) * (dark ? 0.4 : 0.45);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(drop, rx[i] - dsz / 2, ry[i] - dsz / 2, dsz, dsz);
	}

	// Lanes from far to near: the boats on a lane, then its water in front of their hulls
	for (let l = 0; l < LANES; l++) {
		const speed = (4 + l * 4) * DRIFT_SPEED, ly = laneY(l);
		for (let i = 0; i < BOAT_CAP; i++) {
			if (!bon[i] || blane[i] !== l) continue;
			const cols = boatCols(i), bw = cols * TILE;
			if (push > 0.01) {
				const dx = bx[i] + bw / 2 - mouse.x, dy = ly - TILE * 2 - mouse.y;
				if (Math.abs(dx) < bw / 2 + 110 && Math.abs(dy) < 90) bvx[i] += (dx >= 0 ? 1 : -1) * 45 * push * dt;
			}
			bvx[i] *= Math.max(0, 1 - dt * 0.9);
			bx[i] += (speed + bvx[i]) * pace * dt;
			if (bx[i] > hi + TILE || bx[i] < lo - bw - 30 * TILE) {
				let alive = 0;
				for (let k = 0; k < BOAT_CAP; k++) alive += bon[k];
				if (alive > BOAT_COUNT) bon[i] = 0; else boat(i);
				continue;
			}
			const s = spr.boat[l < 2 ? 0 : 1][bcol[i]][v], cx = bx[i] + bw / 2;
			const y = ly + wave(l, cx) - s.rows * TILE + TILE * 0.55 + Math.sin(time * 1.7 + bph[i]) * 1.5;
			const a = swimCalm(cx) * (l < 2 ? 0.75 : 1) * (dark ? 0.95 : 0.9);
			if (a < 0.03) continue;
			ctx.globalAlpha = a;
			ctx.drawImage(s, snap(bx[i] + Math.sin(time * 0.9 + bph[i]) * 2), snap(y), bw, s.rows * TILE);
		}
		const wsz = TILE * 1.4, shift = ((time * (6 + l * 3)) % TILE + TILE) % TILE;
		for (let x = lo - TILE + shift; x < hi; x += TILE) {
			const a = calm(x) * (0.35 + 0.15 * l);
			if (a < 0.03) continue;
			ctx.globalAlpha = a;
			const k = ((x - shift) / TILE) | 0;
			ctx.drawImage(waveG[(k + l * 2) % 5 === 0 ? 1 : 0], x - wsz / 2, ly + wave(l, x) - wsz / 2, wsz, wsz);
			if ((k & 1) === 0) { ctx.globalAlpha = a * 0.45; ctx.drawImage(waveG[1], x - wsz / 2 + TILE / 2, ly + wave(l, x + 40) + TILE * 0.9 - wsz / 2, wsz, wsz); }
		}
	}

	// Splashes: two specks thrown out and falling back
	const psz = dot.width / dpr;
	for (let i = 0; i < SPL_CAP; i++) {
		if (!son[i]) continue;
		sage[i] += dt;
		if (sage[i] > 0.5) { son[i] = 0; continue; }
		const t = sage[i] / 0.5, spread = t * 10 * ssz[i], up = Math.sin(t * Math.PI) * 6 * ssz[i];
		ctx.globalAlpha = (1 - t) * 0.7 * calm(sx[i]);
		ctx.drawImage(dot, sx[i] - spread - psz / 2, sy[i] - up - psz / 2, psz, psz);
		ctx.drawImage(dot, sx[i] + spread - psz / 2, sy[i] - up - psz / 2, psz, psz);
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
			for (let i = 0; i < Math.min(BOAT_CAP, BOAT_COUNT); i++) boat(i, areaLo() + Math.random() * (areaHi() - areaLo() - 13 * TILE), i % LANES);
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
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// A new boat set on the nearest lane where the tap landed, with a splash
			if (reduced || !ctx) break;
			let l = 0;
			for (let k = 1; k < LANES; k++) if (Math.abs(laneY(k) - d.y) < Math.abs(laneY(l) - d.y)) l = k;
			let i = -1;
			for (let k = 0; k < BOAT_CAP; k++) if (!bon[k]) { i = k; break; }
			if (i < 0) { i = nextSlot; nextSlot = (nextSlot + 1) % BOAT_CAP; }
			boat(i, 0, l);
			bx[i] = d.x - boatCols(i) * TILE / 2;
			for (let k = -2; k <= 2; k++) splash(d.x + k * 14, laneY(l) + wave(l, d.x + k * 14), 1.2);
			break;
		}
	}
};
