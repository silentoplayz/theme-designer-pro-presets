/**
 * Title: Sky Harbor
 * Description: Floating islands above the clouds with a small harbor for airships, in pixel art: after sunset in Dark, at midday in Light. The windmill speeds up and a lamp blinks while the AI thinks, an airship docks and paper birds rise while it writes, and the town lights up house by house when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED        = 1;     // overall speed (0-3)
const ISLAND_SIZE  = 1;     // size of the islands and ships (0.6-1.4)
const CLOUD_DRIFT  = 1;     // how fast the clouds drift (0-4)
const CLOUD_HEIGHT = 1;     // height of the great clouds (0.4-1.5)
const MILL_SPEED   = 1;     // how fast the windmill turns at rest (0-4)
const VISIT_EVERY  = 90;    // average seconds between visits of the airship at rest; 0 for none (0-600)
const PAPER_BIRDS  = 9;     // paper birds in the air while the AI writes (0-14)
const GULLS_EVERY  = 50;    // average seconds between flocks of birds; 0 for none (0-300)
const WINDOWS      = 0.7;   // share of the windows that are lit, in Dark (0-1)
const STARS        = 90;    // stars, in Dark only (0-200)
const SMOKE        = true;  // smoke from the chimneys
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the cloth of the airships from the theme's accents, in Dark
const COLOR_A      = '#e8553a';  // cloth of the airship that docks
const COLOR_B      = '#f2b13c';  // the second color
const COLOR_C      = '#2fa5b8';  // the third color
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = true;  // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], MILLS = 40, FALLS = 12;
const { floor, round, max, min, abs, sin, cos, ceil, hypot, pow, exp, sqrt, PI } = Math;
let canvas, ctx, w = 0, h = 0, dpr = 1, W = 0, H = 0, S = 1, last = 0, held = 0, time = 0, reduced = false, theme = null, dark = true, pal;
let back, front, strips = [], ships = [], mills = [], falls = [], halo, wins = [], lamps = [], stacks = [], houses = 0, small = false;
let state = 'idle', think = 0, mill = 0, dock = 0, face = -1, want = false, stay = 0, visit = 45, finale = -1, gull = -1, gullWait = 20, hatch = 0;
let rx = 0, ry = 0, lx = 0, ly = 0;
const bird = new Float32Array(14), birdX = new Float32Array(14), birdY = new Float32Array(14);

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const list = (s) => s.split(' ').map(rgb);
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// Soft noise along a line, and over a plane
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
// The threshold of the dither at a pixel, from 0 to 1
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// The palettes, each from shadow to light; the sky from the top down
const DARK = {
	sky: list('#170d35 #21123f #2f174e #3c1b58 #4e2163 #652869 #832f6d #ab3d6a #d25562 #ef7a58 #fca557 #ffcf78 #ffe6a0'),
	far: list('#4c2361 #6a2c6b #91396e #bd4c69 #e46f5d #fb9f59 #ffcb78'),
	cloud: list('#37195a #4f2166 #73296c #a13a6c #d1535f #f48457 #ffb862 #ffdf92'),
	near: list('#170c2c #1f1138 #2a1544 #381b50 #482157'),
	rock: list('#1d1036 #2b1744 #40204f #5f2c5b #8d3e60 #c95f5b #ff9f5c'),
	grass: list('#161334 #1f1d40 #2c2c4c #454058 #8a5a5e'),
	leaf: list('#15102f #1e1a3d #2a2a4a #3d3c55 #6a4a5c #c06a58'),
	water: list('#6a4a86 #9a6a98 #d08f9e #ffc9a8'), haze: rgb('#8a3a70'), calm: rgb('#2c1647'), sun: [0.6, -0.22, 0.3]
};
const LIGHT = {
	sky: list('#2e97e6 #43a5ec #5bb3f0 #76c2f4 #92d0f7 #acdcf9 #c3e7fb #d7f0fc #e8f7fd #f3fbfe #fafdff #ffffff'),
	far: list('#a9d3ef #bcdff5 #cfe9f9 #dff2fc #edf8fe #f8fcff #ffffff'),
	cloud: list('#86b4e0 #9dc6ea #b6d7f2 #cfe6f8 #e4f2fc #f4faff #ffffff #ffffff'),
	near: list('#b4d5f0 #cbe3f6 #dfeffb #f2f9fe #ffffff'),
	rock: list('#5a4a72 #75597c #946d7c #b5867c #d0a482 #e6c497 #f8e2b8'),
	grass: list('#2f7d4f #459a4c #66b548 #94cf4c #cfe96a'),
	leaf: list('#1f5f52 #2c7d4e #48994a #74b848 #a9d453 #e0ee7e'),
	water: list('#3a9bda #74c2f0 #bfe6fb #ffffff'), haze: rgb('#b9dcf3'), calm: rgb('#dff2fc'), sun: [-0.55, -0.72, 0.15]
};
// A daylight color in the light of the mode
const N = (c, k) => { if (typeof c === 'string') c = rgb(c); return dark ? mix([c[0] * 0.36 + 20, c[1] * 0.22 + 10, c[2] * 0.36 + 38], [255, 140, 88], k > 0 ? k * 0.55 : 0) : k > 0 ? mix(c, [255, 255, 240], k * 0.5) : k < 0 ? mix(c, [70, 50, 120], -k * 0.5) : c; };

// Everything is laid out from the window alone, so the picture is the same on every page.
// The text needs up to 464 px on both sides of its center, and an open sidebar moves that to the right by 130
// `far` is for what lies behind the islands: it fades over a longer way
const side = (px, far) => smooth(-20, max(110, (w / 2 - 594) * (far ? 0.62 : 0.17)), abs(px - w / 2) - (w < 1100 ? 9999 : px < w / 2 ? 475 : 594));

function plane(W, H) {
	const c = new OffscreenCanvas(max(1, W), max(1, H)), g = c.getContext('2d');
	return { c, g, img: g.createImageData(c.width, c.height), W: c.width, H: c.height };
}
function put(p, x, y, c, a) {
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const i = (y * p.W + x) * 4, d = p.img.data;
	d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a;
}
function done(p) { p.g.putImageData(p.img, 0, 0); return p.c; }
function rect(p, x, y, a, b, c) { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(p, x + i, y + j, c); }
function line(p, x0, y0, x1, y1, c, t) {
	const n = ceil(max(abs(x1 - x0), abs(y1 - y0), 1)), s = t || 1;
	for (let i = 0; i <= n; i++) rect(p, round(x0 + (x1 - x0) * i / n - (s - 1) / 2), round(y0 + (y1 - y0) * i / n - (s - 1) / 2), s, s, c);
}
const pick = (r, t, x, y, soft) => r[clamp(floor(t * r.length + (grain(x, y) - 0.5) * soft), 0, r.length - 1)];

// Behind the text everything turns into mist of one color: dark in Dark, light in Light
function calmDown(p, far) {
	const lo = dark ? [30, 15, 52] : [198, 224, 245], hi = dark ? [104, 40, 100] : [255, 255, 255];
	for (let x = 0; x < p.W; x++) {
		if (side(x * PIXEL - 80, far) * side(x * PIXEL + 80, far) >= 1) continue;
		for (let y = 0; y < p.H; y++) {
			const i = (y * p.W + x) * 4, d = p.img.data;
			if (!d[i + 3] || d[i + 3] === 254) continue;  // 254 marks the sky, which is calm already
			const k = (CALM_CHAT ? TEXT_CALM : 0) * floor((1 - side(x * PIXEL + (field(x / 24, y / 14, 55) - 0.5) * 120, far)) * 8 + grain(x, y)) / 8;
			const l = (max(d[i], d[i + 1], d[i + 2]) + min(d[i], d[i + 1], d[i + 2])) / 2;
			const to = mix(lo, hi, dark ? min(1, l / 190) : pow(l / 255, 1.5));
			for (let c = 0; c < 3; c++) d[i + c] += (to[c] - d[i + c]) * k * (far && !dark && l > 217 ? 0.3 : 0.94);
		}
	}
}

// Round heaps of cloud or leaves, each lit as a ball, the lit ones in front
function puffs(p, l, ramp, rough, top, tall, tile, sea) {
	const [a, b, c] = sea && dark ? [0.3, -0.62, 0.1] : pal.sun;
	l.sort((m, n) => m[1] - n[1]);
	for (const [X, Y, r] of l) for (let y = floor(Y - r); y <= Y + r; y++) for (let x = floor(X - r); x <= X + r; x++) {
		const dx = (x - X) / r, dy = (y - Y) / r, q = dx * dx + dy * dy;
		if (q > 1 - (rough ? hash(x, y * 3) * rough : 0)) continue;
		const up = clamp((y - top) / tall, 0, 1);
		let t = (dark ? 0.36 : 0.42) + (dx * a + dy * b) * 0.5 + sqrt(1 - q) * c + (dark && !sea ? up - 0.5 : 0.3 - up * 0.62) * 0.55;
		if (rough) t += (hash(x >> 1, y) - 0.5) * 0.3;
		put(p, tile ? (x + tile * 2) % tile : x, y, pick(ramp, t, x, y, 0.5));
	}
}
// A great cloud: a few towers of heaps, each with smaller heaps at its rim
function cloud(p, cx, base, wide, tall, seed, ramp) {
	const l = [], n = 5;
	for (let k = 0; k < n; k++) {
		const u = (k + 0.5) / n * 2 - 1, high = tall * (1 - abs(u - (hash(seed, 1) - 0.5) * 0.7) * 0.85) * (0.75 + hash(seed, k + 2) * 0.35), m = 3 + ceil(high / wide * 5);
		for (let j = 0; j <= m; j++) {
			const v = j / m, r = wide * (0.3 - v * 0.1) * (0.75 + hash(seed + k, j) * 0.5), x = cx + u * wide * (0.9 - v * 0.45) + (hash(seed + k, j + 40) - 0.5) * wide * 0.3, y = base - high * v;
			l.push([x, y, r]);
			for (let i = 0; i < 5; i++) { const g = -PI * (i + hash(j, seed + i + k)) / 5, z = r * (0.28 + hash(i, seed + j) * 0.28); l.push([x + cos(g) * r * 0.9, y + sin(g) * r * 0.9, z]); }
		}
	}
	puffs(p, l, ramp, 0, base - tall * 1.1, tall * 1.2);
}

// A floating island: meadow on top, rock that tapers to a few tips, and roots
function isle(p, cx, gy, half, deep, seed, fog) {
	const r = pal.rock, tips = [[-0.5, 0.55, 0.42], [-0.1, 1, 0.62], [0.33, 0.74, 0.5], [0.72, 0.38, 0.3]], cell = max(2, half * 0.085), F = (c, k) => fog ? mix(c, pal.haze, fog * (k || 1)) : c;
	for (let x = floor(cx - half); x <= cx + half; x++) {
		const u = (x - cx) / half, rim = pow(max(0, 1 - u * u), 0.5);
		let low = 0.1;
		for (const [a, len, b] of tips) low = max(low, len * pow(max(0, 1 - abs(u - a) / b), 0.8));
		low = deep * rim * (low * 0.86 + wave(x / cell * 1.3, seed) * 0.16) + 2;
		for (let d = 0; d < low; d++) {
			const y = gy + d, v = d / deep, q = (x - cx * 1) / (1.25 - v) / cell + wave(y / cell / 1.6, seed + 3) * 1.1, f = q - floor(q), s = (y + wave(x / cell / 2, seed + 7) * cell * 1.4) / cell / 1.5;
			let t = 0.3 + (hash(floor(q), seed + 5) - 0.5) * 0.3 + (hash(floor(s), floor(q)) - 0.5) * 0.28 + (dark ? f * 0.2 + u * 0.14 + v * 0.34 - 0.12 : 0.3 - f * 0.28 - u * 0.16 - v * 0.34);
			if (f < 0.12) t -= 0.15;
			if (s - floor(s) < 0.16) t += 0.14;
			if (dark && (low - d < 1.6 || (u > 0 && x > cx + half - 2))) t += 0.38;
			if (d < 6 * half / 80 + 2) t -= 0.2;
			put(p, x, y, F(pick(r, t, x, y, 0.6)));
		}
		const edge = 2 + half * 0.035 * (1 + wave(x / 3, seed + 9) * 2);
		for (let d = -1; d < edge * (0.4 + rim * 0.6); d++) put(p, x, gy + d, F(pal.grass[clamp(floor(d < 1 ? 3 + hash(x, 5) * 1.3 : 2.9 - d / edge * 2.6 + grain(x, d)), 0, 4)]));
		// Roots that hang from below
		if (!fog && hash(x, seed + 11) > 0.84) { const n = half * 0.28 * hash(x, seed + 12); for (let d = 0; d < n; d++) put(p, x + round(sin(d / 4 + x) * 1.2), round(gy + low - 2 + d), d % 5 === 3 ? pal.leaf[3] : pal.rock[1]); }
	}
}

const U = (v) => max(1, round(v * S));
// A house on the ground at y: walls, a tiled roof, windows and a chimney
function house(p, x, y, a, b, roof, wall, gable) {
	a = U(a); b = U(b); x = round(x); y = round(y);
	const id = houses++, rh = round(a * (gable ? 0.62 : 0.42)) + 1, top = y - b;
	rect(p, x + round(a * 0.64), top - rh - U(2), U(2.4), rh, N('#a8705c')); rect(p, x + round(a * 0.64), top - rh - U(2), U(2.4), 1, N('#e0b090', 1));
	if (id % 3 === 1) stacks.push(x + round(a * 0.64) + 1, top - rh - U(2));
	for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(p, x + i, top + j, N(wall, dark ? (i === a - 1 ? 1 : i / a * 0.3) : j < 2 ? -0.5 : i > a * 0.7 ? -0.3 : 0.1));
	for (let i = 0; i < a; i += a - 1) rect(p, x + i, top, 1, b, N('#8a5a48', dark && i ? 1 : 0));
	for (let j = -1; j < rh; j++) {
		const v = (j + 1) / rh, e = gable ? a / 2 * v : a / 2 - (1 - v) * a * 0.17;
		for (let i = -1; i <= a; i++) {
			const o = abs(i - (a - 1) / 2);
			if (o > e + 0.8) continue;
			if (gable && o < e - U(2)) { put(p, x + i, top - rh + j + 1, N(wall, -0.2)); continue; }
			const lit = (i + (j & 1)) % 3 === 0 ? -0.55 : j < 0 ? 1 : dark ? (i > a * 0.8 ? 0.7 : 0) : i < a * 0.45 ? 0.35 : 0;
			put(p, x + i, top - rh + j + 1, N(roof, j === rh - 1 ? -0.8 : lit));
		}
	}
	const spill = (X, Y, q) => { for (let j = -2; j < 6; j++) for (let i = -2; i < 4; i++) { const o = (Y + j) * p.W + X + i << 2, d = p.img.data; if (X + i > x && X + i < x + a - 1 && Y + j > top && Y + j < y) { const c = mix([d[o], d[o + 1], d[o + 2]], [244, 128, 84], q * (1 - hypot(i - 0.5, j - 1) / 5)); put(p, X + i, Y + j, c); } } };
	const ww = S > 0.8 ? 2 : 1, wh = S > 0.8 ? 3 : 2, step = ww + U(3), rows = floor(b / (wh + 3)) || 1, n = max(1, floor((a - 2) / step)), pad = round((a - (n - 1) * step - ww) / 2);
	const win = (X, Y) => { const on = dark && (!id || hash(X * 7, Y) < WINDOWS); wins.push(X, Y, ww, wh, id); if (on) spill(X, Y, 0.55); rect(p, X, Y, ww, wh, dark ? (on ? (hash(X, Y * 5) > 0.4 ? [255, 208, 112] : [255, 164, 78]) : [58, 36, 84]) : [62, 96, 138]); if (!dark) { put(p, X, Y, [176, 220, 244]); if (S > 0.8) rect(p, X - 1, Y + wh, ww + 2, 1, hash(X, 3) > 0.5 ? [238, 84, 112] : [250, 196, 70]); } };
	for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
		const X = x + pad + i * step, Y = top + 2 + r * (wh + 3);
		if (r === rows - 1 && i === id % n && n > 1) { rect(p, X, y - wh - 1, ww + 1, wh + 1, N('#70402e')); continue; }
		win(X, Y);
	}
	if (gable && a > 9) win(x + round(a / 2 - ww / 2), top - round(rh * 0.42));
}
const lamp = (p, x, y) => { x = round(x); y = round(y); lamps.push(x, y); rect(p, x, y, 2, 2, dark ? [255, 226, 140] : [255, 214, 92]); put(p, x, y - 1, N('#5a4050')); };
function bush(p, x, y, r, ramp) { const l = []; for (let i = 0; i < 6; i++) l.push([x + (hash(i, x | 0) - 0.5) * r * 2, y - hash(x | 0, i) * r, r * (0.45 + hash(i, 9) * 0.3)]); puffs(p, l, ramp || pal.leaf, 0.35, y - r * 1.6, r * 2); }

// The harbor: terraces with the town, the mooring tower, the docks and the windmill's body
function harbor(p) {
	const X = (v) => round(rx + v * S), Y = (v) => round(ry + v * S), red = '#dd4b34', wood = '#9a6442';
	isle(p, rx, ry, 80 * S, 92 * S, 7, 0);
	const terrace = (a, b, y) => {
		for (let x = X(a); x <= X(b); x++) {
			const t = Y(y) + round((wave(x / 7, y) - 0.5) * 1.5);
			for (let j = t; j < Y(0); j++) {
				const s = floor((j - t) / 3), m = (x + s * 3) % 6;
				put(p, x, j, j - t < 2 ? pal.grass[3 + (j === t ? hash(x, 2) > 0.5 : -1)] : N('#c9a98e', (j - t) % 3 === 2 || !m ? -0.7 : (hash(floor((x + s * 3) / 6), s) - 0.6) * 0.8));
			}
			if (hash(x, y) > 0.72) for (let j = 2, n = U(10) * hash(x, 8); j < n; j++) put(p, x, t + j, pal.leaf[1 + (j + x & 1)]);
		}
	};
	const roofs = [red, '#e8663c', '#c23a3c', '#f08a44', '#3f8fa8'], walls = ['#fff3dc', '#f7dcb4', '#fbe8c8', '#f3c9a4', '#e6eef0'];
	const row = (y, l) => l.forEach(([x, a, b, r, g]) => house(p, X(x), Y(y), a, b, roofs[r], walls[(x + r + 200) % 5], g));
	bush(p, X(26), Y(-67), 7 * S); bush(p, X(74), Y(-66), 9 * S);
	terrace(18, 79, -66);
	// The windmill's tower; its sails turn in front
	for (let j = 0; j < U(34); j++) {
		const v = j / U(34), e = (4.6 + v * 4.6) * S;
		for (let i = -ceil(e); i <= e; i++) if (abs(i) <= e) put(p, X(46) + i, Y(-99) + j, N(j % 9 === 8 ? '#d9c0a0' : '#fff4de', dark ? (i > e - 2 ? 1 : 0) : i > e * 0.3 ? -0.45 : 0.2));
	}
	for (let j = 0; j < U(8); j++) { const e = (1 - pow(1 - j / U(8), 2)) * 6.5 * S; for (let i = -ceil(e); i <= e; i++) put(p, X(46) + i, Y(-106) + j, N(red, dark ? i / e : -i / e)); }
	rect(p, X(44), Y(-72), U(4), U(6), N('#70402e')); wins.push(X(45), Y(-84), U(2), U(3), 99); rect(p, X(45), Y(-84), U(2), U(3), dark ? [255, 200, 104] : [62, 96, 138]);
	row(-47, [[20, 14, 9, 4, 0]]);
	terrace(-10, 80, -47);
	row(-46, [[-6, 15, 13, 0, 1], [12, 18, 10, 1, 0], [33, 13, 15, 2, 1], [57, 18, 11, 0, 0]]);
	bush(p, X(51), Y(-46), 5 * S); bush(p, X(77), Y(-46), 5 * S);
	terrace(-36, 80, -28);
	row(-27, [[-32, 16, 12, 2, 0], [-13, 13, 15, 3, 1], [3, 19, 10, 0, 0], [25, 14, 14, 4, 1], [58, 17, 12, 1, 0]]);
	bush(p, X(-38), Y(-27), 5 * S); bush(p, X(77), Y(-27), 6 * S);
	terrace(-50, 80, -11);
	row(-10, [[-46, 15, 11, 1, 1], [-27, 20, 9, 0, 0], [-4, 14, 13, 2, 1], [13, 17, 10, 3, 0], [61, 15, 12, 2, 1]]);
	bush(p, X(34), Y(-10), 6 * S); bush(p, X(55), Y(-9), 4 * S);
	// A stream that steps down to the edge
	[[-26, -11, 4, 46], [-10, 0, 6, 44], [-1, 4, 8, 43]].forEach(([y0, y1, a, x], k) => {
		if (!k) for (let j = -U(3); j < 2; j++) rect(p, X(x) - 2 - min(0, j), Y(y0) + j, U(a) + 4 + min(0, j) * 2, 1, j < -U(1) ? N('#c9a98e', 0.3) : N('#5a4050', -0.4));
		for (let j = Y(y0); j < Y(y1); j++) for (let i = 0; i < U(a); i++) put(p, X(x) + i, j, pick(pal.water, 0.3 + hash(i, j >> 2) * 0.5, i, j, 0.5));
		if (k < 2) rect(p, X(x) - 2, Y(y1) - 1, U(a) + 4, 2, pal.water[3]);
	});
	// The tower that holds the ships
	const tx = X(-64), th = U(84), ty = Y(0) - th;
	for (let j = 0; j < th; j++) { const v = j / th, e = (3.8 + v * v * 4.2) * S; for (let i = -ceil(e); i <= e; i++) if (abs(i) <= e) put(p, tx + i, ty + j, N(floor(v * 7) % 2 ? red : '#fff6e6', dark ? (i > e - 1.5 ? 1 : i / e * 0.2) : i > e * 0.25 ? -0.45 : i < -e * 0.5 ? 0.4 : 0)); }
	for (let j = 1; j < 4; j++) { rect(p, tx, ty + round(th * (j * 0.25)), U(1.6), U(3), dark ? [255, 196, 100] : [62, 96, 138]); }
	rect(p, tx - U(7), ty - 1, U(7) * 2 + 1, U(2), N('#6a5068')); for (let i = -U(7); i <= U(7); i += 2) put(p, tx + i, ty - 2, N('#8a708a')); rect(p, tx - U(7), ty - 3, U(7) * 2 + 1, 1, N('#8a708a', 0.4));
	rect(p, tx - U(3), ty - U(9), U(3) * 2 + 1, U(8), dark ? [255, 214, 120] : [190, 232, 250]); for (let i = -1; i < 2; i++) rect(p, tx + i * U(3), ty - U(9), 1, U(8), N('#6a5068'));
	for (let j = 0; j < U(6); j++) { const e = (j + 1) / U(6) * 5.4 * S; for (let i = -round(e); i <= e; i++) put(p, tx + i, ty - U(15) + j, N(red, dark ? i / e : -i / e)); }
	rect(p, tx, ty - U(20), 1, U(5), N('#6a5068'));
	line(p, tx + U(3), ty - U(4), tx + U(13), ty - U(4), N('#6a5068'), U(1.4)); line(p, tx + U(3), ty + U(3), tx + U(11), ty - U(4), N('#6a5068'));
	house(p, X(-58), Y(0), 13, 8, '#3f8fa8', walls[0], 0);
	// Wooden docks over the edge, with lamps, crates and barrels
	rect(p, X(-93), Y(-1), U(26), U(2), N(wood)); rect(p, X(-93), Y(-1), U(26), 1, N('#d6a066', 0.5));
	for (let i = 0; i < 4; i++) { const x = X(-91 + i * 6); rect(p, x, Y(1), U(1.5), U(12 - i * 2), N('#6e4434')); line(p, x, Y(8 - i), x + U(6), Y(1), N('#6e4434')); }
	[[-92, 0], [-77, 0], [-38, 1], [-12, 1], [20, 1], [70, 1]].forEach(([x, f]) => { rect(p, X(x), Y(-9 + f), 1, U(9), N('#4e3848')); lamp(p, X(x), Y(-11 + f)); });
	[[-87, 4], [-83, 3], [-85, 3, 4], [-44, 4], [-30, 3], [-26, 4]].forEach(([x, a, up]) => { rect(p, X(x), Y(-1 - a - (up || 0)), U(a), U(a), N(wood)); rect(p, X(x), Y(-1 - a - (up || 0)), U(a), 1, N('#e0ac70', 0.5)); });
	for (let i = 0; i < 9; i++) bush(p, X(-22 + i * 11.5 + hash(i, 3) * 4) + (i > 4 ? U(5) : 0), Y(2), (2.5 + hash(i, 4) * 3.5) * S);
	if (!dark) for (let i = 0; i < 60; i++) put(p, X(-76 + i * 2.6), Y(0) - floor(hash(i, 31) * 3), [[255, 110, 140], [255, 222, 90], [255, 255, 255]][i % 3]);
}

// The island of the old tree, its hut, and the rope bridge
function grove(p) {
	const X = (v) => round(lx + v * S), Y = (v) => round(ly + v * S), bark = (k) => N('#8a5a48', k);
	isle(p, X(82), Y(3), 15 * S, 34 * S, 23, 0);
	isle(p, lx, ly, 56 * S, 76 * S, 15, 0);
	house(p, X(21), Y(0), 21, 11, '#e0a04a', '#fbe8c8', 0);
	const l = [[-44, -62, 13], [-34, -76, 15], [-18, -88, 17], [2, -94, 17], [20, -86, 16], [34, -72, 14], [42, -60, 11], [-26, -62, 15], [-6, -72, 18], [14, -68, 16], [28, -58, 11], [-38, -52, 9], [-12, -58, 10], [6, -104, 11], [-26, -98, 9]].map(([x, y, r]) => [X(x), Y(y), r * S]);
	const limbs = [[-38, -60], [-20, -74], [4, -82], [20, -66], [36, -58]];
	puffs(p, l.slice(0, 7).map(([x, y, r]) => [x, y + 7 * S, r]), pal.leaf.slice(0, 3), 0.3, Y(-110), 70 * S);
	for (let j = 0; j < U(48); j++) {
		const v = j / U(48), e = (4 + pow(v, 5) * 11 + pow(1 - v, 4) * 5) * S, m = X(-6) + round(sin(v * 3.4 + 0.4) * 4 * S);
		for (let i = -ceil(e); i <= e; i++) if (abs(i) <= e) put(p, m + i, Y(-47) + j, bark((dark ? i / e * 0.9 - 0.1 : -i / e * 0.7) + (hash(floor((i + sin(j / 5) * 1.5) / 2), 4) - 0.5) * 0.7));
	}
	limbs.forEach(([x, y]) => line(p, X(-5), Y(-42), X(x), Y(y), bark(-0.3), U(3.4)));
	rect(p, X(-8), Y(-22), U(4), U(5), N('#3a2030')); rect(p, X(-7), Y(-23), U(2), U(7), N('#3a2030'));
	const more = []; l.forEach(([x, y, r], k) => { more.push([x, y, r]); for (let i = 0; i < 6; i++) { const a = i + k * 1.3; more.push([x + cos(a) * r * 0.85, y + sin(a) * r * 0.7, r * 0.42]); } });
	puffs(p, more, pal.leaf, 0.3, Y(-112), 76 * S);
	// A swing and lanterns on the boughs
	const rope = N('#d9b48a');
	rect(p, X(-32), Y(-46), 1, U(36), rope); rect(p, X(-25), Y(-46), 1, U(36), rope); rect(p, X(-33), Y(-11), U(9), U(1.5), N('#b4764a', 0.3));
	[[-43, 9], [-18, 7], [10, 12], [24, 8], [38, 11]].forEach(([x, n]) => { rect(p, X(x), Y(-46), 1, U(n), rope); lamp(p, X(x), Y(-46 + n)); });
	// The bridge
	const x0 = X(50), x1 = X(70);
	for (let x = x0; x <= x1; x++) { const v = (x - x0) / (x1 - x0), y = Y(v * 3) + round(sin(v * PI) * 5 * S); rect(p, x, y - 1, 1, 2, N((x & 1) ? '#c48a58' : '#8a5a40')); put(p, x, y - U(7), rope); if (x % 3 === 0) rect(p, x, y - U(7), 1, U(7), rope); }
	rect(p, x0 - 1, Y(-10), U(1.6), U(11), N('#6e4434')); rect(p, x1, Y(-7), U(1.6), U(11), N('#6e4434')); lamp(p, x1, Y(-10));
	bush(p, X(88), Y(3), 5 * S); bush(p, X(80), Y(3), 3 * S);
	for (let i = 0; i < 7; i++) bush(p, X(-46 + i * 15 + hash(i, 6) * 6), Y(2), (2 + hash(i, 7) * 3) * S);
	if (!dark) for (let i = 0; i < 40; i++) put(p, X(-50 + i * 2.6), Y(0) - floor(hash(i, 32) * 3), [[255, 110, 140], [255, 222, 90], [255, 255, 255]][i % 3]);
}

// An airship of L pixels, nose to the left: patched envelope, fins, ropes and a wooden hull; and the same in the quiet tones
function ship(L, cols, seed) {
	const R = L * 0.2, hull = round(L * 0.44), HH = round(R * 2 + L * 0.27), p = plane(round(L * 1.14), HH), cy = round(R) + 1, n = 7;
	const fin = (x, y, c) => put(p, round(x), round(y), c);
	// Rudder and fins at the stern
	for (let i = 0; i < L * 0.2; i++) { const v = i / (L * 0.2), a = R * (0.35 + v * 0.62); for (let j = -a; j < a; j++) fin(L * 0.86 + i + abs(j) * 0.16, cy + j, N(cols[abs(j) > a * 0.72 ? 3 : 1], i % 4 === 0 ? -0.5 : j > 0 === dark ? 0.35 : 0)); }
	for (let x = 0; x < L; x++) {
		const v = (x + 0.5) / L, r = R * pow(sin(PI * pow(v, 0.72)), 0.62) * (v > 0.5 ? 1 - (v - 0.5) * 0.3 : 1);
		for (let y = -ceil(r); y <= r; y++) {
			const u = y / r; if (abs(u) > 1) continue;
			const g = (Math.asin(u) / PI + 0.5) * 5, b = v * n, f = b - floor(b), id = hash(floor(b), floor(g) + seed);
			let c = cols[floor(b) % 2 ? 3 : 0];
			if (id > 0.8) c = cols[2]; else if (id > 0.66) c = mix(c, cols[1], 0.6);
			if (v < 0.07 || v > 0.93) c = cols[1];
			if (abs(u + 0.05) < 0.1 && v > 0.07) c = cols[1];
			const seam = f < n / L * 1.1 || (g - floor(g) < 2.2 / r && x & 1), t = dark ? u * 0.75 + (v - 0.5) * 0.3 - 0.08 : -u * 0.85 - 0.1, q = floor(t * 5 + grain(x, y + 64)) / 5;
			let k = N(c, q * (dark ? 1.15 : 1.1));
			if (dark) k = mix(k, c, 0.55);
			fin(x, cy + y, seam ? mix(k, [50, 24, 70], 0.3) : k);
		}
	}
	const hx = round(L * 0.26), hy = round(cy + R + L * 0.08), hh = round(L * 0.1), wood = N('#a5663e'), rope = N('#c9a27a');
	for (let i = 0; i < 6; i++) { const x = hx + hull * (i + 0.3) / 6; line(p, x, cy + R * 0.86, hx + hull * (0.1 + i * 0.16), hy, rope); }
	for (let y = 0; y < hh; y++) for (let x = -y * 0.0; x < hull; x++) {
		const v = y / hh, a = hull * 0.1 * v * v * 2, b = hull - hull * 0.07 * v * 2;
		if (x < a || x > b) continue;
		put(p, hx + x, hy + y, y === 0 ? N('#e8b878', 0.6) : N(y % 3 === 2 ? '#7c4a34' : '#a5663e', (dark ? (y > hh - 3 ? 0.7 : 0) : -v * 0.6)));
	}
	const cab = round(hull * 0.36), cx = hx + round(hull * 0.5), ch = max(2, round(L * 0.055));
	rect(p, cx, hy - ch, cab, ch, N('#f6dfb8')); rect(p, cx - 1, hy - ch - 1, cab + 2, 1, N(cols[0], 0.3));
	for (let x = 1; x < cab - 1; x += 3) rect(p, cx + x, hy - ch + 1, 2, max(1, ch - 2), dark ? [255, 210, 116] : [70, 110, 150]);
	for (let x = 3; x < hull - 4; x += 5) rect(p, hx + x + 2, hy + 2, 2, max(1, round(hh * 0.25)), dark ? [255, 190, 92] : [60, 84, 120]);
	const spots = [[hx - 1, hy + 1], [hx + hull, hy + 1]]; spots.forEach(([x, y]) => rect(p, x, y, 2, 2, [255, 222, 130]));
	line(p, hx + hull, hy + hh * 0.5, hx + hull + L * 0.06, hy + hh * 0.5, wood, 1);
	const q = plane(p.W, p.H), d = p.img.data;
	for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const m = mix([d[i], d[i + 1], d[i + 2]], dark ? [38, 20, 62] : [226, 243, 253], 0.78); q.img.data.set([m[0], m[1], m[2], 255], i); }
	return { c: done(p), q: done(q), L, cy, prop: [hx + hull + round(L * 0.06), round(hy + hh * 0.5)], len: round(L * 0.07), spots };
}

function scene() {
	const hor = round(H * 0.72), sky = pal.sky, n = sky.length - 1, sun = W * 0.86, m = W < 275;
	let p = plane(W, H);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const v = y / hor, near = exp(-pow((x - sun) / H / 0.95, 2)), s = dark ? side(x * PIXEL, true) : smooth(-60, max(260, w / 2 - 520), abs(x * PIXEL - w / 2) - 520 - v * 240 * (1 - v * 0.6));
		const t = dark ? pow(v, 1.6) * (9 + near * 3) : 0.2 + pow(v, 1.1) * 6.4 + (1 - smooth(0.1, 0.5, hypot((x / W - 0.5), (v - 0.5) * 0.1))) * 4.6;
		const q = t + ((dark ? min(t, 3.8) : max(t, 5.9)) - t) * (1 - s);
		put(p, x, y, sky[clamp(floor(q + grain(x, y)), 0, n)], 254);
	}
	if (dark) for (let i = 0; i < STARS; i++) {
		const x = floor(hash(i, 1) * W), y = floor(pow(hash(i, 2), 1.4) * hor * 0.6), b = hash(i, 3), c = mix(sky[3], [255, 232, 214], 0.2 + b * 0.7 * (1 - y / hor) * (0.35 + 0.65 * side(x * PIXEL, true)));
		put(p, x, y, c, 254);
		if (b > 0.9 && side(x * PIXEL) > 0.5) for (let k = -1; k < 2; k += 2) { put(p, x + k, y, mix(c, sky[2], 0.6), 254); put(p, x, y + k, mix(c, sky[2], 0.6), 254); }
	}
	// Great clouds: far ones low along the horizon, tall ones at both sides
	const C = CLOUD_HEIGHT * H;
	for (let i = 0; i < 9; i++) cloud(p, W * (i + 0.3 + hash(i, 70) * 0.5) / 9, hor + 6, W * (0.05 + hash(i, 71) * 0.03), C * (0.07 + hash(i, 72) * 0.1), 80 + i, pal.far);
	if (!m) {
		cloud(p, W * 0.03, hor + 14, W * 0.12, C * 0.5, 3, pal.cloud); cloud(p, W * 0.2, hor + 14, W * 0.08, C * 0.3, 12, pal.cloud);
		cloud(p, W * 0.97, hor + 14, W * 0.1, C * 0.58, 5, pal.cloud); cloud(p, W * 0.8, hor + 14, W * 0.085, C * 0.36, 8, pal.cloud);
	}
	// The sea of clouds
	for (let k = 0; k < 3; k++) {
		const l = [], y = hor + (H - hor) * (0.1 + k * 0.3), r = H * (0.03 + k * 0.014);
		for (let x = -r; x < W + r; x += r * 0.62) { const e = smooth(0.1, 0.5, abs(x / W - 0.5)), z = r * (0.55 + hash(x | 0, k + 90) * 0.75); l.push([x, y + r * 0.9 - wave(x / r / 3, k + 95) * r * (1 + e), z]); for (let j = 1; j < 6; j++) l.push([x + (hash(j, x | 0) - 0.5) * r * 3, y + r * (0.9 + (j + hash(x | 0, j)) * 0.7), r * (0.7 + hash(x | 0, j + 9) * 0.8)]); }
		puffs(p, l, k < 1 ? pal.far : pal.cloud.slice(0, dark ? 7 - k : 8), 0, y - r, r * (dark ? 5 : 7), 0, 1);
	}
	calmDown(p, true); back = done(p);

	p = plane(W, H); wins = []; lamps = []; stacks = []; houses = 0;
	if (!m) {
		[[0.226, 0.4, 14], [0.862, 0.33, 12]].forEach(([a, b, r], i) => {
		if (W < 500 && !i) return;
			const x = round(W * a), y = round(H * b), ramp = pal.leaf.map((c) => mix(c, pal.haze, 0.45));
			bush(p, x - r * 0.35 * S, y, r * 0.5 * S, ramp); bush(p, x + r * 0.1 * S, y, r * 0.3 * S, ramp);
			rect(p, x + U(r * 0.4), y - U(4), U(5), U(4), mix(N('#fff3dc'), pal.haze, 0.35)); for (let k = 0; k < 3; k++) rect(p, x + U(r * 0.4) - 2 + k, y - U(4) - k, U(5) + 4 - k * 2, 1, mix(N('#dd4b34'), pal.haze, 0.35));
			isle(p, x, y, r * S, r * 1.5 * S, 31 + i * 2, 0.45);
		});
		grove(p);
	}
	harbor(p); calmDown(p); front = done(p);
	// Two strips of cloud that drift past in front
	strips = [0, 1].map((k) => {
		const r = H * (0.036 + k * 0.006), s = plane(W, round(r * 5)), l = [];
		for (let i = 0, c = ceil(W / r / 0.7); i < c; i++) { const x = i / c * W, y = r * (2.3 - wave(i / 3.5, 60 + k) * 1.3 * (i > c - 4 ? (c - i) / 4 : 1)); l.push([x, y, r * (0.5 + hash(i, 61 + k) * 0.6)]); for (let j = 1; j < 5; j++) l.push([x + (hash(i, j) - 0.5) * r * 4, y + (j + hash(j, i)) * r * 0.75, r * (0.7 + hash(i + 50, j) * 0.9)]); }
		puffs(s, l, k || dark ? pal.near.slice(dark ? 1 - k : 0, 5 - k * (dark ? 1 : 0)) : pal.near, 0, r * 0.6, r * (dark ? 7 : 5), W, 1);
		return done(s);
	});
}

function build() {
	if (!ctx || !w || !h) return;
	pal = dark ? DARK : LIGHT; W = ceil(w / PIXEL); H = ceil(h / PIXEL); small = W < 275;
	S = clamp(min(H / 325, W / 640), 0.5, 1.8) * ISLAND_SIZE;
	rx = round(small ? W * 0.55 : W - 77 * S); ry = round(H * (small ? 0.72 : 0.605)); lx = round(64 * S); ly = round(H * 0.64);
	const c = FOLLOW_THEME && dark && theme && theme.colors, cols = [rgb(c ? c.accent2 : COLOR_A), rgb(c ? c.accent : COLOR_B), rgb(c ? c.accent3 : COLOR_C), [255, 240, 214]];
	scene();
	ships = [ship(round(62 * S), cols, 3), ship(round(86 * S), [cols[2], cols[0], cols[1], cols[3]], 5), ship(round(44 * S), [cols[1], cols[2], cols[0], cols[3]], 9)];
	// The sails at every step of a quarter turn
	const z = round(58 * S) | 1, o = z >> 1;
	for (let k = 0; k < MILLS; k++) {
		const p = plane(z, z), a = k / MILLS * PI / 2;
		for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) for (let i = 0; i < 4; i++) {
			const g = a + i * PI / 2, u = ((x - o) * cos(g) + (y - o) * sin(g)) / S, v = (-(x - o) * sin(g) + (y - o) * cos(g)) / S;
			if (u < 0 || u > 28) continue;
			if (abs(v) < 0.75) put(p, x, y, N('#6e4434')); else if (u > 6 && v > 0 && v < 6) put(p, x, y, v > 5 || u > 27 || u % 5 < 0.9 ? N('#b98a60', 0.5) : dark ? [232, 160, 138] : [255, 248, 232]);
		}
		rect(p, o - 1, o - 1, 3, 3, N('#dd4b34', 0.4)); mills[k] = done(p);
	}
	// The waterfall, a loop of streaks that thins out into mist
	const fw = U(8), fh = round(112 * S);
	for (let k = 0; k < FALLS; k++) {
		const p = plane(fw + U(16), fh);
		for (let y = 0; y < fh; y++) for (let x = 0; x < p.W; x++) {
			const v = y / fh, e = fw / 2 + pow(v, 3) * U(7), d = abs(x - p.W / 2 + 0.5), q = ((y - k * 2) % 24 + 24) % 24;
			if (d > e || grain(x, y + k) < (v - 0.45) * 1.9 * (0.5 + d / e * 0.6)) continue;
			put(p, x, y, pick(pal.water, 0.2 + hash(x, floor(q / 4)) * 0.5 + hash(x >> 1, floor(q / 8) + 40) * 0.35 + v * 0.2, x, y, 0.4));
		}
		falls[k] = done(p);
	}
	const G = round(22 * S) + 6, p = plane(G, G);
	for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const a = floor(max(0, 1 - hypot(x - G / 2 + 0.5, y - G / 2 + 0.5) / (G / 2)) * 6 + grain(x, y)) / 6; if (a > 0) put(p, x, y, dark ? [255, 158, 84] : [255, 214, 90], a * 170); }
	halo = done(p);
}

function size() { canvas.width = max(1, round(w * dpr)); canvas.height = max(1, round(h * dpr)); build(); }

// Draws a picture with its corner at a pixel of the scene; the place itself may lie between two
function draw(c, x, y, a) { const s = PIXEL * dpr; if (a <= 0.01) return; ctx.globalAlpha = a; ctx.drawImage(c, round(x * s), round(y * s), c.width * s, c.height * s); }
function glow(x, y, a, k) { const s = PIXEL * dpr, z = halo.width * s * k; if (a <= 0.01) return; ctx.globalAlpha = a; ctx.drawImage(halo, round(x * s - z / 2), round(y * s - z / 2), z, z); }
function dot(x, y, a, b) { const s = PIXEL * dpr; ctx.fillRect(round(x) * s, round(y) * s, a * s, b * s); }

// A ship with its middle at x, y; `turn` runs from -1 (nose to the left) to 1
function fly(i, x, y, turn) {
	const o = ships[i], s = PIXEL * dpr, a = side(x * PIXEL), k = abs(turn) < 0.16 ? 0.16 : abs(turn);
	ctx.save();
	ctx.translate(round(x * s), round((y - o.cy) * s));
	ctx.scale(turn > 0 ? -k : k, 1);
	ctx.translate(-round(o.L / 2) * s, 0);
	const f = (c, al) => { ctx.globalAlpha = al; ctx.drawImage(c, 0, 0, c.width * s, c.height * s); };
	if (a < 1) f(o.q, 1);
	if (a > 0.01) f(o.c, a);
	const v = cos(time * 7 + i), n = max(1, round(o.len * abs(v)));
	ctx.globalAlpha = 0.12 + 0.78 * a; ctx.fillStyle = dark ? '#c98a78' : '#6e4434';
	ctx.fillRect(o.prop[0] * s, (o.prop[1] - n) * s, s, (n * 2 + 1) * s);
	if (dark) for (let j = 0; j < 2; j++) { const z = halo.width * 0.7 * s; ctx.globalAlpha = (0.55 + 0.12 * sin(time * 1.3 + j * 2 + i)) * (0.2 + a * 0.8); ctx.drawImage(halo, (o.spots[j][0] + 1) * s - z / 2, (o.spots[j][1] + 1) * s - z / 2, z, z); }
	ctx.restore();
}

function act(dt) {
	const busy = state !== 'idle', writing = state === 'writing';
	think += ((busy && !writing ? 1 : 0) - think) * (1 - exp(-dt * 1.2));
	mill = (mill + dt * MILL_SPEED * (0.16 + think * 0.95 + (writing ? 0.12 : 0))) % (PI / 2);
	if (finale >= 0 && (finale += dt) > 12) finale = -1;
	// The ship comes while the AI writes, and now and then by itself
	if (writing) { want = true; stay = 7; } else if (want && dock >= 1 && (stay -= dt) <= 0) { want = false; visit = VISIT_EVERY * (0.6 + Math.random() * 0.8); }
	else if (!want && dock <= 0 && VISIT_EVERY > 0 && !reduced && (visit -= dt) <= 0) { want = true; stay = 20; }
	const to = want ? -1 : 1;
	if (dock <= 0 || face !== to) { if (dock <= 0) face = -1; else if (!(want && dock >= 1 && face < 0)) face = clamp(face + to * dt / 2.6, -1, 1); }
	if (reduced) dock = want ? 1 : 0; else if (want ? face < 0 : face > 0.6) dock = clamp(dock + (want ? dt / 15 : -dt / 17), 0, 1);
	hatch -= dt;
	for (let i = 0; i < PAPER_BIRDS; i++) {
		if (bird[i] > 0) { bird[i] += dt / 11; if (bird[i] >= 1) bird[i] = 0; }
		else if (writing && hatch <= 0 && !reduced) { bird[i] = 0.001; birdX[i] = rx + (Math.random() * 90 - 40) * S; birdY[i] = ry - (35 + Math.random() * 25) * S; hatch = 0.9; }
	}
}

function gulls(dt) {
	if (gull < 0) { if (GULLS_EVERY > 0 && !reduced && (gullWait -= dt) <= 0) { gull = 0; gullWait = GULLS_EVERY * (0.6 + Math.random() * 0.8); } return; }
	gull += dt * 0.028; if (gull > 1) { gull = -1; return; }
	ctx.fillStyle = dark ? '#1a0e34' : '#ffffff';
	for (let k = 0; k < 6; k++) {
		const x = W * (1.05 - gull * 1.1) + (k + 1 >> 1) * 7, y = H * (0.5 - gull * 0.18) + (k & 1 ? 1 : -1) * (k + 1 >> 1) * 3 + sin(time + k) * 1.5, up = sin(time * 5 + k * 1.3) > 0 ? 1 : -1;
		ctx.globalAlpha = 0.9 * side(x * PIXEL); dot(x, y, 1, 1); dot(x - 1, y - up, 1, 1); dot(x + 1, y - up, 1, 1); dot(x - 2, y - up, 1, 1); dot(x + 2, y - up, 1, 1);
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!back || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) * SPEED : 0;
	last = now; time = (time + dt * (reduced ? 0.25 : 1)) % 62832;
	act(reduced ? dt * 0.3 : dt);
	ctx.imageSmoothingEnabled = false;
	draw(back, 0, 0, 1);
	gulls(dt);
	if (!small) fly(2, W - (52 - sin(time * 0.045) * 16) * S, H * 0.115 + sin(time * 0.4) * 1.2, -1);
	draw(front, 0, 0, 1);
	const mx = rx + 46 * S, out = side(mx * PIXEL);
	draw(falls[floor(time * 11) % FALLS], rx + 47 * S - falls[0].width / 2, ry + 2, 0.25 + 0.75 * side((rx + 47 * S) * PIXEL));
	if (SMOKE) { ctx.fillStyle = dark ? '#8a5a86' : '#ffffff'; for (let i = 0; i < stacks.length; i += 2) for (let k = 0; k < 5; k++) { const a = (time * 0.07 + k / 5 + i * 0.13) % 1; ctx.globalAlpha = 0.7 * (1 - a) * side(stacks[i] * PIXEL); dot(stacks[i] + a * a * 9 * S + sin(a * 7 + i) * 1.5, stacks[i + 1] - 2 - a * 17 * S, 1 + round(a * 2.4), 1 + round(a * 2)); } }
	const ms = mills[floor(mill / (PI / 2) * MILLS) % MILLS];
	draw(ms, round(rx + 46 * S) - (ms.width >> 1), round(ry - 98 * S) - (ms.width >> 1), 0.2 + 0.8 * out);
	// Lanterns, and the signal lamp on the tower
	if (dark) for (let i = 0; i < lamps.length; i += 2) glow(lamps[i] + 1, lamps[i + 1] + 1, (0.5 + 0.14 * sin(time * 1.1 + i * 2.3)) * (0.15 + 0.85 * side(lamps[i] * PIXEL)), 0.8);
	const tx = round(rx - 64 * S) + 0.5, ty = ry - 89 * S, blink = 0.5 + 0.5 * sin(time * 3.2), b = (dark ? 0.55 : 0) * (1 - think) + think * (0.25 + 0.75 * blink * blink);
	glow(tx, ty, b * (0.3 + 0.7 * side(tx * PIXEL)), 2.2);
	// The lights go on from the docks up to the mill
	if (finale >= 0) for (let i = 0; i < wins.length; i += 5) {
		const at = (wins[i] - rx + 80 * S) / (160 * S) * 3.4, x = wins[i], k = smooth(0, 0.7, finale - at) * (1 - smooth(6, 10, finale - at)) * side(x * PIXEL);
		if (k <= 0.01 || x < W / 2) continue;
		ctx.globalAlpha = k; ctx.fillStyle = dark ? '#fff0b4' : '#ffd24a'; dot(x, wins[i + 1], wins[i + 2], wins[i + 3]);
		if (i % 2 === 0) glow(x + 1, wins[i + 1] + 1, k * 0.6, 0.9);
	}
	if (!small) fly(1, (70 + sin(time * 0.05 + 1) * 9) * S, H * 0.155 + sin(time * 0.35) * 2, 1);
	if (dock > 0) {
		const e = 1 - pow(1 - dock, 2), L = ships[0].L, x = W + L * 0.62 + (rx - 51 * S + L / 2 - W - L * 0.62) * e, y = ry - 89 * S - (1 - e) * 34 * S + sin(time * 0.5) * 1.1;
		if (dock > 0.985 && face < -0.9) { ctx.globalAlpha = 0.9 * side(tx * PIXEL); ctx.fillStyle = dark ? '#c9926a' : '#8a5a48'; dot(tx + U(12), ty + U(1), max(1, x - L / 2 - tx - U(12)), 1); }
		fly(0, x, y, face);
	}
	for (let i = 0; i < PAPER_BIRDS; i++) if (bird[i] > 0) {
		const a = bird[i], x = birdX[i] + (a * 26 + sin(a * 9 + i) * 7) * S, y = birdY[i] - a * 95 * S, up = sin(time * 6 + i * 2) > 0;
		ctx.globalAlpha = smooth(0, 0.06, a) * (1 - smooth(0.8, 1, a)) * side(x * PIXEL);
		// A folded crane: the wings, then body, neck and tail
		const f = up ? -1 : 1;
		ctx.fillStyle = dark ? '#d98a98' : '#6fa6d8'; dot(x - 1, y + f, 3, 1); dot(x - 1, y + f * 2, 2, 1); dot(x - 1, y + f * 3, 1, 1); dot(x - 3, y - 1, 1, 1); dot(x - 1, y + 1, 2, 1);
		ctx.fillStyle = dark ? '#fff0da' : '#ffffff'; dot(x - 2, y, 4, 1); dot(x, y + f, 1, 1); dot(x - 1, y + f * 2, 1, 1); dot(x - 2, y + f * 3, 1, 1); dot(x + 2, y - 1, 1, 1); dot(x + 3, y - 2, 1, 1); dot(x + 4, y - 1, 1, 1); dot(x - 4, y - 2, 1, 1);
	}
	for (let k = 0; k < 2; k++) { const x = time * CLOUD_DRIFT * (0.5 + k * 0.45) % W, y = H - strips[k].height * (k ? 0.42 : 0.72); draw(strips[k], x, y, 1); draw(strips[k], x - W, y, 1); }
	ctx.globalAlpha = 1;
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas; ctx = canvas.getContext('2d'); reduced = !!d.reducedMotion;
			theme = d.theme || null; dark = !theme || theme.dark !== false;
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
			size(); requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
			if (ctx) size();
			break;
		case 'theme': theme = d; dark = d.dark !== false; build(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'activity':
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) finale = 0;
			state = d.state;
			break;
	}
};
