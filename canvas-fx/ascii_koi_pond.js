/**
 * Title: ASCII Koi Pond
 * Description: A koi pond seen from above, painted in character tiles beside the chat: koi wind between lily pads and lotus flowers, their bodies flowing tile by tile, rain rings spread on the water, koi drift over to the cursor, a tap scatters food they race to eat, and now and then a dragonfly lands on a pad.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE            = 12;     // size of one character tile, in px (8-20)
const KOI_COUNT       = 6;      // koi in the pond (0-10)
const SWIM_SPEED      = 1;      // how fast the koi swim (0.2-3)
const LILY_PADS       = 1;      // how many lily pads float in the margins (0-2)
const RIPPLES         = 1;      // how often rings spread on the water (0-3)
const SHIMMER         = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const DRAGONFLY_EVERY = 70;     // average seconds between dragonfly visits; 0 turns them off (0-400)
const CURSOR_LURE     = 1;      // how keenly koi come to the cursor (0-2)
const CENTER_CALM     = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH      = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED   = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME    = true;   // take the colors from the theme's palette
const COLOR_KOI       = '#ff7a2f';  // koi patches when not following the theme
const COLOR_LOTUS     = '#f48fb1';  // lotus flowers
const COLOR_LILY      = '#5cbf6e';  // lily pads
const COLOR_PALE      = '#f4efe6';  // white koi scales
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
// Tiles across the body from head to tail, and each variety's colors along it
const PROFILE = [2, 3, 5, 4, 4, 3, 3, 2, 1, 1, 4];
const VARIETY = ['wwoowwoowwf', 'ggggggggggf', 'kokwkkowkkf', 'owwwwwwwwwf', 'oooooowooof'];
const LILY = [['..LLLL..', '.LLLLLLL', 'LLLlLLLL', 'LLLLl...', '.LLLLLLL', '..LLLL..'], ['.LLL.', 'LLlLL', 'LLL..', '.LLL.']];
const LOTUS = ['..P..', '.PPP.', 'PPYPP', '.PPP.'];
const DRAGONFLY = [['..n..n....', '..nn.nn...', 'bbbbbbbbHH', '..nn.nn...', '..n..n....'], ['..........', '..nn.nn...', 'bbbbbbbbHH', '..nn.nn...', '..........']];

const KOI_CAP = 10, HIST = 40, STEP = 4, SEG = 3;
const kx = new Float32Array(KOI_CAP), ky = new Float32Array(KOI_CAP), ka = new Float32Array(KOI_CAP);
const ksp = new Float32Array(KOI_CAP), kph = new Float32Array(KOI_CAP), kvar = new Uint8Array(KOI_CAP), hidx = new Uint8Array(KOI_CAP);
const hx = new Float32Array(KOI_CAP * HIST), hy = new Float32Array(KOI_CAP * HIST);
const PEL_CAP = 24;
const px = new Float32Array(PEL_CAP), py = new Float32Array(PEL_CAP), page = new Float32Array(PEL_CAP), pon = new Uint8Array(PEL_CAP);
const RIP_CAP = 16;
const rx = new Float32Array(RIP_CAP), ry = new Float32Array(RIP_CAP), rage = new Float32Array(RIP_CAP), rsz = new Float32Array(RIP_CAP), ron = new Uint8Array(RIP_CAP);
const PAD_CAP = 24;
const padX = new Float32Array(PAD_CAP), padY = new Float32Array(PAD_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, koiN = 0, pads = 0, gcols = 0, grows = 0, stamp = null, stampId = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let rippleWait = 1, dfOn = false, dfX = 0, dfY = 0, dfTX = 0, dfTY = 0, dfStage = 0, dfT = 0, dfDir = 1, dfWait = DRAGONFLY_EVERY * 0.4;
let spr = {}, tiles = {}, padLayer = [], dot = null, pellet = null;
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
// Filled tiles show through text more than lines do, so swimmers fade further behind the column
function swimCalm(x) { const c = calm(x); return c * (0.6 + 0.4 * c); }
function snap(v) { return Math.round(v * dpr) / dpr; }

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#10232a' : '#eef6f1'));
	const muted = c ? hexToRgb(c.muted) : [100, 128, 128];
	const koi = hexToRgb(c ? c.accent : COLOR_KOI), lotus = hexToRgb(c ? c.accent2 : COLOR_LOTUS), lily = hexToRgb(c ? c.accent3 : COLOR_LILY);
	const pale = c ? (dark ? mix(hexToRgb(c.text), bg, 0.08) : mix(muted, bg, 0.45)) : (dark ? hexToRgb(COLOR_PALE) : [176, 172, 164]);
	const ink = c ? (dark ? mix(muted, bg, 0.3) : mix(hexToRgb(c.text), bg, 0.2)) : (dark ? [70, 82, 90] : [44, 48, 54]);
	return {
		w: pale, o: koi, g: mix(koi, [255, 214, 110], 0.5), k: ink, f: mix(mix(pale, koi, 0.3), bg, 0.4),
		L: lily, l: mix(lily, bg, 0.35), P: lotus, Y: mix(koi, [255, 230, 150], 0.5),
		b: dark ? mix(lily, hexToRgb(c ? c.text : '#e8f0f0'), 0.3) : mix(lily, [0, 0, 0], 0.25), n: dark ? mix(pale, bg, 0.45) : mix(muted, bg, 0.3), H: koi,
		dot: dark ? mix(pale, bg, 0.5) : mix(muted, bg, 0.15), pel: mix(koi, [120, 80, 40], 0.4)
	};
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
	tiles = {};
	for (const code of 'wogkf') { tiles[code] = []; for (let k = 0; k < 6; k++) tiles[code].push(sprite([code], p)); }
	spr.df = DRAGONFLY.map((m) => [[sprite(m, p), sprite(m, p)], [sprite(m, p, true), sprite(m, p, true)]]);
	dot = glyphSprite('·', p.dot, TILE);
	pellet = glyphSprite('•', p.pel, TILE);
	buildPads(p);
}

// Lily pads, some with a lotus, scattered through the margins and drawn once into two layers
function buildPads(p) {
	if (!w) return;
	const lo = areaLo(), hi = areaHi(), want = Math.min(PAD_CAP, Math.round(8 * LILY_PADS));
	pads = 0;
	for (let t = 0; t < want * 12 && pads < want; t++) {
		const x = lo + 4 * TILE + Math.random() * (hi - lo - 8 * TILE), y = 3 * TILE + Math.random() * (h - 6 * TILE);
		if (band(x) > 0.35 && Math.random() > 0.08) continue;
		let ok = true;
		for (let k = 0; k < pads && ok; k++) ok = Math.abs(padX[k] - x) > 9 * TILE || Math.abs(padY[k] - y) > 8 * TILE;
		if (ok) { padX[pads] = x; padY[pads] = y; pads++; }
	}
	padLayer = [];
	for (let v = 0; v < 2; v++) {
		const layer = new OffscreenCanvas(Math.max(1, Math.ceil(w * dpr)), Math.max(1, Math.ceil(h * dpr)));
		const g = layer.getContext('2d');
		for (let k = 0; k < pads; k++) {
			const s = sprite(LILY[k % 3 === 2 ? 1 : 0], p, k & 1);
			g.globalAlpha = swimCalm(padX[k]) * (dark ? 0.9 : 0.85);
			g.drawImage(s, Math.round((padX[k] - s.cols * TILE / 2) * dpr), Math.round((padY[k] - s.rows * TILE / 2) * dpr));
			if (k % 3 === 0) {
				const f = sprite(LOTUS, p);
				g.drawImage(f, Math.round((padX[k] - 3.5 * TILE) * dpr), Math.round((padY[k] - 3 * TILE) * dpr));
			}
		}
		padLayer.push(layer);
	}
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	gcols = Math.ceil(w / TILE) + 1;
	grows = Math.ceil(h / TILE) + 1;
	stamp = new Uint16Array(gcols * grows);
	buildSprites();
}

function hix(i, j) { return i * HIST + (hidx[i] - j + HIST * 4) % HIST; }
function koi(i, x, y) {
	ka[i] = Math.random() * 6.2832; ksp[i] = 26 + Math.random() * 14; kph[i] = Math.random() * 100;
	kvar[i] = (Math.random() * VARIETY.length) | 0;
	kx[i] = x; ky[i] = y; hidx[i] = 0;
	for (let j = 0; j < HIST; j++) { const q = hix(i, j); hx[q] = x - Math.cos(ka[i]) * STEP * j; hy[q] = y - Math.sin(ka[i]) * STEP * j; }
}
function ripple(x, y, s) {
	let k = 0;
	for (let r = 0; r < RIP_CAP; r++) { if (!ron[r]) { k = r; break; } if (rage[r] > rage[k]) k = r; }
	ron[k] = 1; rx[k] = x; ry[k] = y; rage[k] = 0; rsz[k] = s;
}

// Each koi steers by a slow wander, the pond's edges, food and the cursor
function swim(i, dt, pace) {
	const lo = areaLo(), hi = areaHi(), x = kx[i], y = ky[i];
	ka[i] += (Math.sin(time * 0.37 + kph[i]) * 0.7 + Math.sin(time * 0.83 + kph[i] * 1.7) * 0.4) * 0.6 * dt * pace;
	let sx = Math.cos(ka[i]), sy = Math.sin(ka[i]), speed = ksp[i];
	if (x < lo + 90) sx += (lo + 90 - x) / 45;
	if (x > hi - 90) sx -= (x - hi + 90) / 45;
	if (y < 70) sy += (70 - y) / 35;
	if (y > h - 70) sy -= (y - h + 70) / 35;
	let best = -1, bd = 176400;
	for (let k = 0; k < PEL_CAP; k++) {
		if (!pon[k]) continue;
		const d2 = (px[k] - x) * (px[k] - x) + (py[k] - y) * (py[k] - y);
		if (d2 < bd) { bd = d2; best = k; }
	}
	if (best >= 0) {
		const d = Math.sqrt(bd) || 1;
		sx += (px[best] - x) / d * 2.5; sy += (py[best] - y) / d * 2.5; speed *= 1.8;
		if (d < 10) { pon[best] = 0; ripple(px[best], py[best], 0.6); }
	} else if (mouse.amount * CURSOR_LURE > 0.02) {
		const ddx = mouse.x - x, ddy = mouse.y - y, d = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
		if (d < 260) { const f = 0.9 * mouse.amount * CURSOR_LURE; sx += ddx / d * f; sy += ddy / d * f; if (d < 70) speed *= 0.5 + d / 140; }
	}
	let diff = Math.atan2(sy, sx) - ka[i];
	diff -= Math.round(diff / 6.2832) * 6.2832;
	ka[i] += Math.max(-1.8 * dt, Math.min(1.8 * dt, diff)) * pace;
	kx[i] += Math.cos(ka[i]) * speed * SWIM_SPEED * pace * dt;
	ky[i] += Math.sin(ka[i]) * speed * SWIM_SPEED * pace * dt;
	// The body follows the path the head took, one point every few px
	for (let n = 0; n < 8; n++) {
		const q = hix(i, 0), ddx = kx[i] - hx[q], ddy = ky[i] - hy[q], d = Math.sqrt(ddx * ddx + ddy * ddy);
		if (d < STEP) break;
		hidx[i] = (hidx[i] + 1) % HIST;
		const r = hix(i, 0);
		hx[r] = hx[q] + ddx / d * STEP; hy[r] = hy[q] + ddy / d * STEP;
	}
}

// A koi drawn on the tile grid, head first so it stays on top, one tile per grid cell, sampled at half segments so the body has no gaps
function drawKoi(i, v) {
	const vr = VARIETY[kvar[i]], last = (PROFILE.length - 1) * 2;
	for (let t = 0; t <= last; t++) {
		const s = t >> 1;
		let x = kx[i], y = ky[i], ux = Math.cos(ka[i]), uy = Math.sin(ka[i]);
		if (t > 0) {
			const j = Math.round(t * SEG / 2), p = hix(i, j), q0 = hix(i, j - 1), q1 = hix(i, j + 1);
			x = hx[p]; y = hy[p];
			const ddx = hx[q0] - hx[q1], ddy = hy[q0] - hy[q1], d = Math.sqrt(ddx * ddx + ddy * ddy);
			if (d > 0.01) { ux = ddx / d; uy = ddy / d; }
		}
		const half = (PROFILE[s] - 1) * TILE * 0.45;
		for (let off = -half; off <= half + 0.1; off += TILE * 0.6) {
			const cx = Math.floor((x - uy * off) / TILE), cy = Math.floor((y + ux * off) / TILE);
			if (cx < 0 || cy < 0 || cx >= gcols || cy >= grows) continue;
			const id = cy * gcols + cx;
			if (stamp[id] === stampId) continue;
			stamp[id] = stampId;
			const a = swimCalm(cx * TILE) * (dark ? 0.95 : 0.9);
			if (a < 0.03) continue;
			ctx.globalAlpha = a;
			ctx.drawImage(tiles[s === 2 && Math.abs(off) > TILE * 1.1 ? 'f' : vr[s]][(cx * 7 + cy * 13 + v * 3) % 6], cx * TILE, cy * TILE, TILE, TILE);
		}
	}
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
	const lo = areaLo(), hi = areaHi();

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// Koi, beneath the pads
	if (++stampId > 65000) { stamp.fill(0); stampId = 1; }
	for (let i = 0; i < koiN; i++) { swim(i, dt, pace); drawKoi(i, v); }

	if (padLayer.length) { ctx.globalAlpha = 1; ctx.drawImage(padLayer[v], 0, 0, w, h); }

	// Food floating where it was tossed, until a koi eats it or it sinks
	for (let k = 0; k < PEL_CAP; k++) {
		if (!pon[k]) continue;
		page[k] += dt;
		if (page[k] > 25) { pon[k] = 0; continue; }
		ctx.globalAlpha = calm(px[k]) * Math.min(1, (25 - page[k]) / 3);
		const sz = pellet.width / dpr;
		ctx.drawImage(pellet, px[k] - sz / 2, py[k] - sz / 2 + Math.sin(time * 2 + k) * 1.5, sz, sz);
	}

	// Rings spreading on the water, like the first drops of rain
	rippleWait -= dt * pace * RIPPLES;
	if (RIPPLES > 0 && rippleWait <= 0) { ripple(lo + Math.random() * (hi - lo), Math.random() * h, 0.7 + Math.random() * 0.6); rippleWait = 1.2 + Math.random() * 2.5; }
	const dsz = dot.width / dpr;
	for (let r = 0; r < RIP_CAP; r++) {
		if (!ron[r]) continue;
		rage[r] += dt * pace;
		if (rage[r] > 2.4) { ron[r] = 0; continue; }
		const rad = 5 + rage[r] * 26 * rsz[r], n = 8 + ((rad / 6) | 0);
		ctx.globalAlpha = (1 - rage[r] / 2.4) * (dark ? 0.7 : 0.6) * calm(rx[r]);
		for (let k = 0; k < n; k++) {
			const t = k / n * 6.2832;
			ctx.drawImage(dot, rx[r] + Math.cos(t) * rad - dsz / 2, ry[r] + Math.sin(t) * rad * 0.8 - dsz / 2, dsz, dsz);
		}
	}

	// A dragonfly darting in to rest on a pad, then away
	if (DRAGONFLY_EVERY > 0 && !reduced) {
		if (!dfOn) {
			dfWait -= dt;
			if (dfWait <= 0 && pads) {
				let k = (Math.random() * pads) | 0;
				for (let t = 0; t < 4; t++) { const j = (Math.random() * pads) | 0; if (band(padX[j]) < band(padX[k])) k = j; }
				dfOn = true; dfStage = 0; dfT = 0; dfTX = padX[k]; dfTY = padY[k];
				dfX = dfTX > colX() ? hi + 2 * TILE : lo - 8 * TILE;
				dfY = Math.max(TILE, dfTY - 120 - Math.random() * 100);
			}
		} else {
			dfT += dt;
			if (dfStage !== 1) {
				const ddx = dfTX - dfX, ddy = dfTY - dfY, d = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
				const step = Math.min(d, 160 * dt * (Math.sin(dfT * 7) > 0 ? 1.4 : 0.2));
				dfX += ddx / d * step; dfY += ddy / d * step;
				if (Math.abs(ddx) > 2) dfDir = ddx > 0 ? 1 : -1;
				if (d < 3) {
					if (dfStage === 0) { dfStage = 1; dfT = 0; }
					else { dfOn = false; dfWait = DRAGONFLY_EVERY * (0.6 + Math.random() * 0.8); }
				}
			} else if (dfT > 4) {
				dfStage = 2; dfTX = dfX > colX() ? hi + 10 * TILE : lo - 10 * TILE; dfTY = Math.max(-4 * TILE, dfY - 200);
			}
			ctx.globalAlpha = calm(dfX) * 0.95;
			ctx.drawImage(spr.df[dfStage === 1 ? 0 : ((time * 14) | 0) & 1][dfDir > 0 ? 0 : 1][v], snap(dfX - 5 * TILE), snap(dfY - 2.5 * TILE), 10 * TILE, 5 * TILE);
		}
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
			koiN = Math.min(KOI_CAP, Math.max(0, KOI_COUNT | 0));
			for (let i = 0; i < koiN; i++) koi(i, areaLo() + 100 + Math.random() * Math.max(0, areaHi() - areaLo() - 200), h * (0.15 + Math.random() * 0.7));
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
			if (ctx) buildPads(palette());
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// A pinch of food on the water: a ring where it lands, and the koi race over
			if (!ctx) break;
			ripple(d.x, d.y, 1.3);
			let n = 0;
			for (let k = 0; k < PEL_CAP && n < 5; k++) {
				if (pon[k]) continue;
				pon[k] = 1; page[k] = 0; n++;
				px[k] = d.x + (Math.random() - 0.5) * 40; py[k] = d.y + (Math.random() - 0.5) * 30;
			}
			break;
		}
	}
};
