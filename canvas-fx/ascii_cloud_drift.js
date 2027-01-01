/**
 * Title: ASCII Cloud Drift
 * Description: A sky painted in character tiles beside the chat: puffy clouds drift past at three depths under a slow sun, flocks of birds flap across, clouds lift away from the cursor, a tap sends a gust that scatters them, and now and then a hot-air balloon rises through.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const CLOUD_COUNT   = 9;      // clouds in the sky at once (0-20)
const DRIFT_SPEED   = 1;      // how fast the clouds drift (0.2-3)
const BIRDS         = 1;      // how often flocks of birds fly over (0-3)
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const SHOW_SUN      = true;   // a tile sun in the wider margin
const BALLOON_EVERY = 80;     // average seconds between hot-air balloons; 0 turns them off (0-400)
const CURSOR_PUSH   = 1;      // how far clouds lift away from the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_CLOUD   = '#eef3fa';  // clouds when not following the theme
const COLOR_SUN     = '#ffc24d';  // sun and balloon stripes
const COLOR_BALLOON = '#e8634f';  // balloon
const COLOR_BIRD    = '#4f6279';  // birds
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
const SUN = [
	['.....r.....', '.....r.....', '...yyyyy...', '..yzyyyyy..', '..yyyyyyy..', 'rryyyyyyyrr', '..yyyyyyy..', '..yyyyyyy..', '...yyyyy...', '.....r.....', '.....r.....'],
	['r.........r', '.r.......r.', '...yyyyy...', '..yzyyyyy..', '..yyyyyyy..', '..yyyyyyy..', '..yyyyyyy..', '..yyyyyyy..', '...yyyyy...', '.r.......r.', 'r.........r']
];
const BALLOON = ['...aaa...', '.aabbbaa.', '.abbbbba.', 'aabbabbaa', 'aabbabbaa', 'aabbabbaa', '.abbabba.', '.aabbbaa.', '..aabaa..', '...aba...', '...l.l...', '...kkk...', '...kkk...'];

const CLOUD_CAP = 20;
const cx = new Float32Array(CLOUD_CAP), cy = new Float32Array(CLOUD_CAP), cz = new Float32Array(CLOUD_CAP);
const cvx = new Float32Array(CLOUD_CAP), cvy = new Float32Array(CLOUD_CAP), coff = new Float32Array(CLOUD_CAP);
const cshape = new Uint8Array(CLOUD_CAP);
const BIRD_CAP = 40;
const bx = new Float32Array(BIRD_CAP), by = new Float32Array(BIRD_CAP), bvy = new Float32Array(BIRD_CAP);
const bdir = new Float32Array(BIRD_CAP), bph = new Float32Array(BIRD_CAP), bon = new Uint8Array(BIRD_CAP);
const GUST_CAP = 30;
const gx = new Float32Array(GUST_CAP), gy = new Float32Array(GUST_CAP), gvx = new Float32Array(GUST_CAP), gage = new Float32Array(GUST_CAP), gon = new Uint8Array(GUST_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, clouds = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let flockWait = 3, balloonOn = false, balloonX = 0, balloonY = 0, balloonWait = BALLOON_EVERY * 0.4;
let shapes = [], spr = {};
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
// Filled tiles show through text more than lines do, so they fade further behind the column
function swimCalm(x) { const c = calm(x); return c * (0.6 + 0.4 * c); }
function snap(v) { return Math.round(v * dpr) / dpr; }
// Where a piece `cols` tiles wide sits in the margin on one side, or at the area's edge when that margin is narrow
function widerSide() { return areaHi() - colX() >= colX() - areaLo() ? 1 : -1; }
function sideX(side, cols) {
	const half = colHalf() * 0.9, wpx = cols * TILE;
	const room = side > 0 ? areaHi() - colX() - half : colX() - half - areaLo();
	if (room > wpx + 2 * TILE) return side > 0 ? colX() + half + (room - wpx) / 2 : areaLo() + (room - wpx) / 2;
	return side > 0 ? areaHi() - wpx - TILE : areaLo() + TILE;
}

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#16243a' : '#eef4fb'));
	const muted = c ? hexToRgb(c.muted) : [90, 110, 135];
	const cloud = c ? (dark ? mix(hexToRgb(c.text), bg, 0.1) : mix(muted, bg, 0.5)) : (dark ? hexToRgb(COLOR_CLOUD) : [178, 192, 210]);
	const sun = hexToRgb(c ? c.accent : COLOR_SUN), balloon = hexToRgb(c ? c.accent2 : COLOR_BALLOON);
	const third = hexToRgb(c ? c.accent3 : '#4fae7a');
	const bird = c ? (dark ? mix(hexToRgb(c.text), bg, 0.42) : mix(muted, [0, 0, 0], 0.15)) : hexToRgb(COLOR_BIRD);
	return {
		c: cloud, e: mix(cloud, dark ? [255, 255, 255] : bg, 0.4), d: mix(cloud, muted, dark ? 0.55 : 0.35),
		y: sun, z: mix(sun, [255, 255, 255], 0.4), r: mix(sun, bg, 0.2),
		a: balloon, b: sun, l: mix(muted, bg, 0.2), k: mix(third, muted, 0.45), bird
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
function pair(map, p) { return [sprite(map, p), sprite(map, p)]; }

// A puffy cloud map: overlapping rounds on a flat base, with a lit top edge and a shaded underside
function makeCloud(cols, rows) {
	const n = 2 + ((cols / 4) | 0), px = [], pr = [], map = [];
	for (let k = 0; k < n; k++) {
		px.push(1 + (cols - 2) * (k + 0.5) / n + (Math.random() - 0.5));
		pr.push(k === n >> 1 ? rows * (0.9 + Math.random() * 0.15) : rows * (0.35 + Math.random() * 0.45));
	}
	for (let r = 0; r < rows; r++) {
		let s = '';
		for (let c = 0; c < cols; c++) {
			let on = r === rows - 1 && c > 0 && c < cols - 1;
			for (let k = 0; k < n && !on; k++) {
				const dx = c + 0.5 - px[k], dy = (r + 1 - rows) * 1.2;
				on = dx * dx + dy * dy < pr[k] * pr[k];
			}
			s += on ? 'c' : '.';
		}
		map.push(s);
	}
	for (let c = 0; c < cols; c++) {
		let top = -1, bot = -1;
		for (let r = 0; r < rows; r++) if (map[r][c] === 'c') { if (top < 0) top = r; bot = r; }
		if (top >= 0) map[top] = map[top].slice(0, c) + 'e' + map[top].slice(c + 1);
		if (bot > top) map[bot] = map[bot].slice(0, c) + 'd' + map[bot].slice(c + 1);
	}
	return map;
}
function makeShapes() {
	shapes = [];
	for (let t = 0; t < 3; t++) for (let j = 0; j < 3; j++) shapes.push(makeCloud([7, 11, 16][t] + ((Math.random() * 5) | 0), [3, 4, 5][t] + (Math.random() < 0.5 ? 0 : 1)));
}

function buildSprites() {
	const p = palette();
	spr.cloud = shapes.map((m) => pair(m, p));
	spr.sun = SUN.map((m) => pair(m, p));
	spr.balloon = pair(BALLOON, p);
	spr.birdUp = glyphSprite('v', p.bird, TILE * 1.1);
	spr.birdDown = glyphSprite('^', p.bird, TILE * 1.1);
	spr.gust = glyphSprite('~', p.e, TILE * 1.1);
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	buildSprites();
}

// A cloud at a random depth: far ones are small, pale and slow, near ones large and quicker
function cloud(i, x) {
	const z = Math.random(), t = z < 0.35 ? 0 : z < 0.7 ? 1 : 2;
	cshape[i] = t * 3 + ((Math.random() * 3) | 0);
	cz[i] = z;
	cy[i] = h * (0.04 + Math.random() * 0.6);
	cx[i] = x === undefined ? areaLo() - spr.cloud[cshape[i]][0].cols * TILE - Math.random() * 8 * TILE : x;
	cvx[i] = 0; cvy[i] = 0; coff[i] = 0;
}

function flock() {
	const n = 3 + ((Math.random() * 5) | 0), dir = Math.random() < 0.5 ? 1 : -1, y0 = h * (0.1 + Math.random() * 0.45);
	const x0 = dir > 0 ? areaLo() - 2 * TILE : areaHi() + 2 * TILE;
	for (let k = 0; k < n; k++) {
		for (let i = 0; i < BIRD_CAP; i++) {
			if (bon[i]) continue;
			const row = (k + 1) >> 1;
			bon[i] = 1; bdir[i] = dir; bph[i] = Math.random() * 2; bvy[i] = 0;
			bx[i] = x0 - dir * row * TILE * 1.6;
			by[i] = y0 + (k & 1 ? 1 : -1) * row * TILE * 0.9;
			break;
		}
	}
}

function drawClouds(near, v) {
	for (let i = 0; i < clouds; i++) {
		if ((cz[i] >= 0.5) !== near) continue;
		const s = spr.cloud[cshape[i]][v], cw = s.cols * TILE;
		const a = swimCalm(cx[i] + cw / 2) * (0.55 + 0.45 * cz[i]) * (dark ? 0.95 : 0.9);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(s, snap(cx[i]), snap(cy[i] + coff[i]), cw, s.rows * TILE);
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
	const lo = areaLo(), hi = areaHi(), push = mouse.amount * CURSOR_PUSH;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// Sun, its rays turning between two sets
	if (SHOW_SUN) {
		const sx = sideX(widerSide(), 11), sy = h * 0.07;
		ctx.globalAlpha = swimCalm(sx + 5.5 * TILE) * (dark ? 0.95 : 0.9);
		ctx.drawImage(spr.sun[((time * 0.8) | 0) & 1][v], snap(sx), snap(sy + Math.sin(time * 0.4) * 3), 11 * TILE, 11 * TILE);
	}

	// Clouds drift with the wind, lift from the cursor and spring back
	for (let i = 0; i < clouds; i++) {
		const s = spr.cloud[cshape[i]][0], cw = s.cols * TILE, ch = s.rows * TILE;
		cx[i] += ((6 + 20 * cz[i]) * DRIFT_SPEED + cvx[i]) * pace * dt;
		cvx[i] *= Math.max(0, 1 - dt * 0.8);
		if (push > 0.01) {
			const dx = cx[i] + cw / 2 - mouse.x, dy = cy[i] + coff[i] + ch / 2 - mouse.y;
			if (Math.abs(dx) < cw / 2 + 80 && Math.abs(dy) < ch / 2 + 90) cvy[i] += (dy >= 0 ? 1 : -1) * 70 * push * dt;
		}
		cvy[i] -= coff[i] * 0.6 * dt;
		cvy[i] *= Math.max(0, 1 - dt * 1.2);
		coff[i] += cvy[i] * pace * dt;
		if (cx[i] > hi + TILE || cx[i] < lo - cw - 40 * TILE) cloud(i);
	}
	drawClouds(false, v);

	// Birds in loose V formations, flapping
	flockWait -= dt * pace * BIRDS;
	if (BIRDS > 0 && flockWait <= 0) { flock(); flockWait = 6 + Math.random() * 10; }
	for (let i = 0; i < BIRD_CAP; i++) {
		if (!bon[i]) continue;
		bx[i] += bdir[i] * 55 * pace * dt;
		bvy[i] *= Math.max(0, 1 - dt * 1.5);
		by[i] += (bvy[i] + Math.sin(time * 1.5 + bph[i] * 3) * 5) * pace * dt;
		if ((bdir[i] > 0 && bx[i] > hi + 4 * TILE) || (bdir[i] < 0 && bx[i] < lo - 4 * TILE)) { bon[i] = 0; continue; }
		const a = calm(bx[i]) * (dark ? 0.85 : 0.8);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		const s = ((time * 4 + bph[i]) | 0) & 1 ? spr.birdUp : spr.birdDown, sz = s.width / dpr;
		ctx.drawImage(s, snap(bx[i] - sz / 2), snap(by[i] - sz / 2), sz, sz);
	}

	// A hot-air balloon rising through the wider margin now and then
	if (BALLOON_EVERY > 0 && !reduced) {
		if (!balloonOn) {
			balloonWait -= dt;
			if (balloonWait <= 0) { balloonOn = true; balloonY = h + TILE; balloonX = sideX(widerSide(), 9) + (Math.random() - 0.5) * 4 * TILE; }
		} else {
			balloonY -= 14 * dt;
			const x = balloonX + Math.sin(time * 0.3) * 18;
			if (balloonY < -14 * TILE) { balloonOn = false; balloonWait = BALLOON_EVERY * (0.6 + Math.random() * 0.8); }
			ctx.globalAlpha = swimCalm(x + 4.5 * TILE) * 0.95;
			ctx.drawImage(spr.balloon[v], snap(x), snap(balloonY), 9 * TILE, 13 * TILE);
		}
	}

	drawClouds(true, v);

	// Streaks of a gust from a tap
	for (let i = 0; i < GUST_CAP; i++) {
		if (!gon[i]) continue;
		gage[i] += dt;
		if (gage[i] > 1.2) { gon[i] = 0; continue; }
		gx[i] += gvx[i] * dt;
		gvx[i] *= Math.max(0, 1 - dt * 1.5);
		ctx.globalAlpha = (1 - gage[i] / 1.2) * 0.75 * calm(gx[i]);
		const sz = spr.gust.width / dpr;
		ctx.drawImage(spr.gust, gx[i] - sz / 2, gy[i] - sz / 2, sz, sz);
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
			makeShapes();
			size(d.width, d.height, d.dpr);
			clouds = Math.min(CLOUD_CAP, Math.max(0, CLOUD_COUNT | 0));
			for (let i = 0; i < clouds; i++) cloud(i, areaLo() - 4 * TILE + Math.random() * (areaHi() - areaLo()));
			flock();
			for (let i = 0; i < BIRD_CAP; i++) if (bon[i]) bx[i] += bdir[i] * (areaHi() - areaLo()) * 0.3;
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
			// A gust from the tap: nearby clouds and birds scatter, and wind streaks fly out
			if (reduced || !ctx) break;
			for (let i = 0; i < clouds; i++) {
				const s = spr.cloud[cshape[i]][0], dx = cx[i] + s.cols * TILE / 2 - d.x, dy = cy[i] + coff[i] + s.rows * TILE / 2 - d.y;
				const dist = Math.sqrt(dx * dx + dy * dy);
				if (dist < 300) { const f = 1 - dist / 300; cvx[i] += (dx >= 0 ? 1 : -1) * 90 * f; cvy[i] += (dy >= 0 ? 1 : -1) * 50 * f; }
			}
			for (let i = 0; i < BIRD_CAP; i++) {
				if (!bon[i]) continue;
				const dx = bx[i] - d.x, dy = by[i] - d.y, dist = Math.sqrt(dx * dx + dy * dy);
				if (dist < 220) bvy[i] += (dy >= 0 ? 1 : -1) * 70 * (1 - dist / 220);
			}
			let n = 0;
			for (let i = 0; i < GUST_CAP && n < 10; i++) {
				if (gon[i]) continue;
				gon[i] = 1; gage[i] = 0; n++;
				gx[i] = d.x + (Math.random() - 0.5) * 30;
				gy[i] = d.y + (Math.random() - 0.5) * 110;
				gvx[i] = (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 120);
			}
			break;
		}
	}
};
