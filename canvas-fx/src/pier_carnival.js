/**
 * Title: Pier Carnival
 * Description: A funfair on a pier by the sea, in pixel art: a great wheel, a helter-skelter, a carousel and a wooden coaster, mirrored in the water. Blue hour in Dark, a holiday morning in Light. The cabins sway while the AI thinks, the wheel turns faster while it writes, and it lights up from the middle and lets a balloon go when the AI is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL         = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED         = 1;     // overall speed (0-3)
const WHEEL_SIZE    = 1;     // size of the great wheel (0.6-1.2)
const WHEEL_TURN    = 0.03;  // how fast the wheel turns at rest (0-0.3)
const WHEEL_WRITING = 0.17;  // how fast it turns while the AI writes (0-0.5)
const BULBS         = 1;     // brightness of the bulbs (0.3-1)
const GLOW          = 0.5;   // how far the bulbs shine, in Dark (0-1)
const CHASE         = 1;     // how fast the lights run (0-2)
const COASTER_EVERY = 24;    // average seconds between rides of the coaster; 0 for none (0-180)
const GULLS_EVERY   = 40;    // average seconds between gulls; 0 for none (0-300)
const MIRROR        = 0.7;   // strength of the mirror image in the water (0-1)
const RIPPLES       = 1;     // how much the water moves it (0-2)
const STARS         = 120;   // stars, in Dark only (0-250)
const PEOPLE        = 30;    // people on the pier (0-50)
const TEXT_CALM     = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME  = true;  // take three colors of the fair from the theme's accents
const COLOR_A       = '#ff6b5a';  // stripes and bulbs, the first color
const COLOR_B       = '#ffc94d';  // the second color
const COLOR_C       = '#2fc0c4';  // the third color
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const { floor, round, max, min, abs, sin, cos, ceil, hypot, pow, exp, random } = Math, TAU = Math.PI * 2;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let canvas, ctx, low, lg, img, w = 0, h = 0, dpr = 1, P = 4, W = 0, H = 0, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, state = 'idle';
// The still picture, the frame, and how far in front each pixel is: 0 sky and sea, 1 behind, 2 and 3 in front
let base, buf, near, Z = 0, soft, pal, cols, lamps, lampGlow, cabins = [], bulbs = [], horses, folk = [], far = [];
let cx = 0, cy = 0, R = 0, N = 16, deck = 0, sea = 0, hor = 0, tent = null, ride = null, boat = null, seller = 0;
let turn = 0.1, spin = 0, think = 0, write = 0, chase = 0, finale = -1, push = 0, loose = -1, train = -1, trainWait = 4, gull = -1, gullWait = 9, gullY = 0;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const list = (s) => s.split(' ').map(rgb);
const pack = (c) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
const blend = (a, b, k) => (((a & 0xff00ff) * (256 - k) + (b & 0xff00ff) * k >>> 8 & 0xff00ff) | ((a >>> 8 & 255) * (256 - k) + (b >>> 8 & 255) * k & 0xff00) | 0xff000000) >>> 0;
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

const DARK = {
	sky: list('#070f2a #0a1538 #0f1d49 #17265b #24306d #373a7c #50438a #704b90 #97568f #c46686 #ec7f76 #ffa672'),
	sea: list('#2f5f83 #1f5074 #164263 #103653 #0b2a45 #082038'), hill: list('#3c3a78 #262c62 #161d48'),
	cloud: list('#232e66 #37377a #5a4388 #8d5290 #d06c88 #ff9c7c'), wood: list('#1a1440 #33245c #563870 #8a5470 #cf8660'),
	steel: list('#33408c #5a6bbd #a5b4ee'), shadow: rgb('#1b1350'), light: rgb('#ffe0a0'), calm: rgb('#141d44'),
	six: list('#f0505e #ffdcaa #ffbe46 #22b4ba #e2569e #7b6cf2')
};
const LIGHT = {
	sky: list('#8adbe6 #9ce2ea #b2e9ec #c8f0ec #def5ea #edf7e6 #f8f7e2 #fff6de #fff1d4 #ffeaca #ffe2c0 #ffd9b6'),
	sea: list('#c4f3e2 #a6ecd8 #86e2cf #64d5c8 #47c6c1 #31b3b6'), hill: list('#c3e4dc #a3d6c9 #82c6b4'),
	cloud: list('#d9bfd8 #eccfd8 #f9dfda #ffeee0 #fff9ee #ffffff'), wood: list('#7c5578 #a8717c #d39a80 #efc49a #ffeac4'),
	steel: list('#a48cc0 #cdbce2 #ffffff'), shadow: rgb('#8a5fae'), light: rgb('#fffbe6'), calm: rgb('#fffaee'),
	six: list('#f65f4e #fff8ea #ffd23e #1fbac0 #ff8fac #74d3b0')
};

// Everything is laid out from the window alone, so the picture is the same on every page.
// The text needs up to 464 px on both sides of its center, and an open sidebar moves that to the right by 130
const room = () => w / 2 - 594;
const side = (px, a, b) => w < 1100 ? 0 : smooth(a, b, abs(px - w / 2) - (px < w / 2 ? 490 : 570));

function vivid(c, s, l) {
	const a = max(...c), b = min(...c), k = a - b || 1;
	return c.map((v) => 255 * clamp(l + ((v - b) / k - 0.5) * s, 0, 1));
}

// One still pixel, at the depth Z
function put(x, y, c) {
	x = round(x); y = round(y);
	if (x < 0 || y < 0 || x >= W || y >= H) return;
	base[y * W + x] = pack(c); near[y * W + x] = Z;
}
function box(x, y, ww, hh, c) { for (let b = 0; b < hh; b++) for (let a = 0; a < ww; a++) put(x + a, y + b, c); }
function line(x0, y0, x1, y1, c, t = 1) {
	const n = ceil(max(abs(x1 - x0), abs(y1 - y0), 1));
	for (let i = 0; i <= n; i++) for (let k = 0; k < t; k++) put(x0 + (x1 - x0) * i / n + k, y0 + (y1 - y0) * i / n, c);
}
// A color in shadow (-1) or in the light (1), in dithered steps; shadows turn violet
function lit(c, t, x, y) {
	const k = floor(abs(t) * 4 + grain(x, y)) / 4;
	return mix(c, t < 0 ? pal.shadow : pal.light, k * (t < 0 ? 0.72 : 0.6));
}

// One moving pixel: k is how solid it is, from 0 to 256
function dot(x, y, c, k) {
	if (x < 0 || y < 0 || x >= W || y >= H) return;
	const i = y * W + x;
	if (near[i] <= Z) buf[i] = blend(buf[i], c, k * soft[x] | 0);
}
function seg(x0, y0, x1, y1, c) {
	const n = ceil(max(abs(x1 - x0), abs(y1 - y0), 1));
	for (let i = 0; i <= n; i++) dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c, 256);
}
function shine(x, y, c, a) {
	if (x < 0 || y < 0 || x >= W || y >= H) return;
	const i = y * W + x, v = buf[i];
	a *= soft[x];
	buf[i] = (min(255, (v >>> 16 & 255) + c[2] * a) << 16 | min(255, (v >>> 8 & 255) + c[1] * a) << 8 | min(255, (v & 255) + c[0] * a) | 0xff000000) >>> 0;
}
// A bulb of color c, from 0 (off) to 1 (lit)
function bulb(x, y, c, b, big) {
	x = round(x); y = round(y);
	b = clamp(b, 0, 1) * BULBS;
	const on = lamps[c][floor(b * 7.99)];
	dot(x, y, on, 256);
	if (big) { dot(x + 1, y, on, 256); dot(x, y + 1, on, 256); dot(x + 1, y + 1, on, 256); }
	if (!dark || b < 0.3) return;
	const r = big ? 5 : 3, o = big ? 0.5 : 0, g = lampGlow[c], s = GLOW * b * (1 + write * 0.5) * (big ? 0.95 : 0.8);
	for (let j = -r; j <= r + o; j++) for (let i = -r; i <= r + o; i++) {
		const q = 1 - hypot(i - o, j - o) / (r + 0.6);
		if (q > 0) shine(x + i, y + j, g, q * q * s);
	}
}

// Small figures, drawn by hand: each letter is a color
function figure(rows, map) {
	const ww = rows[0].length, d = new Uint32Array(ww * rows.length);
	rows.forEach((r, y) => [...r].forEach((m, x) => { if (map[m]) d[y * ww + x] = pack(map[m]); }));
	return { d, w: ww, h: rows.length };
}
function blit(s, x, y, lean, flip) {
	x = round(x); y = round(y);
	for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) {
		const c = s.d[b * s.w + (flip ? s.w - 1 - a : a)];
		if (c) dot(x + a + round(lean * b / s.h), y + b, c, 256);
	}
}

function cloud(x0, y0, r, seed) {
	const puffs = [];
	for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * 2 - 1, q = r * (0.28 + 0.34 * (1 - u * u) * (0.6 + hash(i, seed))); puffs.push([x0 + u * r * 1.5, y0 - q * 0.5, q]); }
	for (let y = floor(y0 - r * 1.3); y <= y0; y++) for (let x = floor(x0 - r * 2.2); x < x0 + r * 2.2; x++) {
		let best = -9;
		for (const [px, py, q] of puffs) {
			const a = (x - px) / q, b = (y - py) / q;
			if (a * a + b * b < 1) best = max(best, (dark ? (b < -0.62 ? -b * 0.9 - 0.75 : b * 0.9 + a * 0.3) : -b * 0.7 - a * 0.35) + 0.45);
		}
		if (best > -9) { const foot = (y0 - y) / r; put(x, y, pal.cloud[clamp(floor((best - (dark ? foot * 0.6 : max(0, 0.35 - foot))) * 4 + 1.2 + grain(x, y)), 0, 5)]); }
	}
}

// A string of bulbs or of little flags between two points
function swag(x0, y0, x1, y1, sag, step, flags) {
	const n = max(2, round(hypot(x1 - x0, y1 - y0) / step)), m = ceil(abs(x1 - x0)) * 2;
	const at = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)];
	for (let i = 0; i <= m; i++) put(...at(i / m), pal.wood[dark ? 1 : 2]);
	for (let i = 1; i < n; i++) {
		const [x, y] = at(i / n);
		if (flags) { const c = cols[[0, 1, 3, 2, 4][i % 5]]; for (let b = 0; b < 4; b++) for (let a = 0; a < 4 - b; a++) put(x - 1 + a + (b >> 1), y + 1 + b, lit(c, dark ? -0.35 : a > 1 ? -0.25 : 0, x + a, y + b)); }
		else bulbs.push([round(x), round(y) + 1, [0, 1, 2, 3][i % 4], i * 0.9 + x0 * 0.1, 0]);
	}
}

// A striped cloth that hangs over a stall or a tent, with a scalloped edge
function awning(x, y, ww, hh, c, slope) {
	const s = max(3, round(ww / 7));
	for (let b = 0; b < hh + 2; b++) for (let a = 0; a < ww; a++) {
		const inset = (1 - b / hh) * slope, u = (a - inset) / (ww - inset * 2);
		if (b < hh && (u < 0 || u > 1)) continue;
		const st = b < hh ? floor(u * ww / s) : floor(a / s), f = a % s;
		if (b >= hh && b === hh + 1 && (f === 0 || f === s - 1)) continue;
		put(x + a, y + b, lit(st & 1 ? cols[1] : c, b >= hh ? -0.45 : (dark ? -0.1 : 0.1) + 0.3 * (0.4 - b / hh) - (u - 0.4) * 0.35, x + a, y + b));
	}
}

function stall(x, ww, c, kind) {
	const y = deck - 17;
	Z = 3;
	box(x + 1, y + 5, ww - 2, 12, dark ? [255, 190, 100] : [150, 98, 130]);
	for (let b = 0; b < 7; b++) for (let a = 1; a < ww - 1; a++) if (dark) put(x + a, y + 5 + b, mix([255, 206, 112], [206, 92, 84], clamp(b / 8 + grain(x + a, b) * 0.4 - 0.2, 0, 1)));
	// What it sells: toys, scoops of ice or apples, and someone who sells them
	for (let a = 2; a < ww - 3; a += 3) { const k = cols[floor(hash(a, kind) * 6)]; box(x + a, y + 8, 2, 2, lit(k, 0.1, a, 1)); if (kind & 1) put(x + a, y + 11, k); }
	box(x + (ww >> 1), y + 8, 2, 2, [226, 156, 118]); box(x + (ww >> 1) - 1, y + 10, 4, 3, dark ? [90, 50, 110] : [255, 255, 255]); put(x + (ww >> 1), y + 7, [84, 44, 58]); put(x + (ww >> 1) + 1, y + 7, [84, 44, 58]);
	for (let b = 0; b < 5; b++) for (let a = 0; a < ww; a++) put(x + a, deck - 5 + b, b ? lit(floor(a / 3) & 1 ? cols[1] : c, (dark ? -0.5 : -0.05) - a / ww * 0.3, x + a, b) : pal.wood[4]);
	box(x, y + 4, 1, 9, pal.wood[3]); box(x + ww - 1, y + 4, 1, 9, pal.wood[2]);
	awning(x - 2, y - 2, ww + 4, 7, c, 3);
	for (let a = 0; a < ww + 4; a += 4) bulbs.push([x - 2 + a, y + 7, 2, a * 0.5, 0]);
}

function flag(x, y, c) { line(x, y, x, y + 7, pal.steel[2]); for (let b = 0; b < 4; b++) box(x + 1, y + b, 6 - abs(b * 2 - 3), 1, lit(c, b > 1 ? -0.3 : 0.2, x, y + b)); }

// The helter-skelter: a striped tower with a slide that winds around it
function helter(x, tall) {
	const top = deck - tall, half = (y) => 7 + (y - top) / tall * 6;
	Z = 3;
	for (let y = top; y < deck; y++) for (let a = -ceil(half(y)); a <= half(y); a++) {
		const u = a / half(y), s = floor((Math.asin(clamp(u, -1, 1)) / 3.1416 + 0.5) * 8);
		put(x + a, y, lit(s & 1 ? cols[1] : cols[0], (dark ? -0.22 : 0.15) - u * 0.55, x + a, y));
	}
	const pitch = tall / 4.2;
	for (let k = 0; k < 4; k++) for (let a = -19; a <= 19; a++) {
		const u = a / 18, y = top + 9 + k * pitch + (u + 1) * pitch * 0.3, r = half(y) + 5;
		if (abs(a) > r) continue;
		const bend = floor(pow(abs(a) / r, 3) * -2);
		for (let b = 0; b < 6; b++) put(x + a, y + b + bend, b === 0 ? lit(cols[2], 0.5, a, 0) : b < 3 ? lit(cols[2], (dark ? -0.1 : 0) - u * 0.2, x + a, b) : b < 5 ? lit(cols[3], -0.25 - u * 0.3, x + a, b) : mix(pal.shadow, cols[0], 0.35));
		if ((a + 19) % 5 === 0) bulbs.push([round(x + a), round(y) + bend - 1, 1, k * 2 + a * 0.12, 0]);
	}
	for (let a = 0; a < 15; a++) for (let b = 0; b < 3; b++) put(x - 11 - a, deck - 6 + a * 0.3 + b, b ? lit(cols[3], -0.2, a, b) : cols[2]);
	// The lookout on top and its roof
	box(x - 8, top - 1, 17, 2, pal.wood[4]);
	box(x - 6, top - 9, 13, 8, dark ? [255, 200, 104] : [140, 92, 136]);
	for (let a = -6; a <= 6; a += 4) box(x + a, top - 9, 1, 8, lit(cols[1], a > 0 ? -0.4 : 0, a, 0));
	box(x - 7, top - 4, 15, 1, lit(cols[3], 0, 0, 0));
	for (let b = 0; b < 13; b++) { const r = b * b / 169 * 4 + b * 0.5 + 0.5; for (let a = -floor(r); a <= r; a++) put(x + a, top - 21 + b, lit(floor((a / r + 1) * 2.9) & 1 ? cols[1] : cols[0], (dark ? -0.15 : 0.2) - a / r * 0.5, x + a, b)); }
	flag(x, top - 29, cols[2]);
	for (let a = -9; a <= 9; a += 3) bulbs.push([x + a, top - 8, 2, a, 0]);
}

function carousel(x, half, tall) {
	const top = deck - tall, eave = deck - round(tall * 0.52);
	Z = 2;
	for (let y = eave; y < deck - 3; y++) for (let a = -half + 2; a < half - 1; a++) {
		const v = (y - eave) / (deck - eave), u = abs(a) / half;
		put(x + a, y, dark ? mix([255, 208, 116], [168, 62, 96], clamp(u * 0.8 + v * 0.35 + grain(x + a, y) * 0.3 - 0.2, 0, 1)) : mix([255, 226, 186], [212, 150, 178], clamp(u * 0.9 + grain(x + a, y) * 0.3 - 0.1, 0, 1)));
	}
	for (let a = -4; a < 5; a++) box(x + a, eave, 1, deck - eave - 3, lit(a & 2 ? cols[3] : cols[1], -a * 0.12, x + a, 0));
	Z = 3;
	for (let b = 0; b < eave - top; b++) {
		const v = b / (eave - top), r = (v * 0.62 + v * v * 0.38) * half + 1;
		for (let a = -floor(r); a <= r; a++) { const u = a / r; put(x + a, top + b, lit(floor((Math.asin(u) / 3.1416 + 0.5) * 11) & 1 ? cols[1] : cols[4], (dark ? -0.16 : 0.15) - u * 0.5, x + a, b)); }
	}
	for (let a = -half - 1; a <= half + 1; a++) for (let b = 0; b < 5; b++) {
		const f = (a + 60) % 6;
		if (b === 4 && (f === 0 || f === 5) || b === 3 && f === 0) continue;
		put(x + a, eave + b - 1, b ? lit(cols[floor((a + 60) / 6) & 1 ? 3 : 2], (dark ? -0.1 : 0) - a / half * 0.35, x + a, b) : pal.light);
		if (b === 2 && f === 3) bulbs.push([x + a, eave + 1, 1, a * 0.3, 0]);
	}
	box(x - half, deck - 4, half * 2 + 1, 2, lit(cols[0], dark ? -0.1 : 0, 0, 0)); box(x - half - 1, deck - 2, half * 2 + 3, 2, pal.wood[4]);
	for (let a = -half; a <= half; a += 4) bulbs.push([x + a, deck - 3, 2, a * 0.4, 0]);
	flag(x, top - 8, cols[0]);
	tent = { x, half: half - 6, y: eave + 5, deep: deck - eave - 9 };
}

function lampPost(x, y, tall) {
	line(x, y - tall, x, y - 1, pal.wood[dark ? 2 : 0]); box(x - 1, y - 2, 3, 2, pal.wood[dark ? 2 : 0]);
	box(x - 1, y - tall - 3, 3, 3, dark ? [255, 232, 160] : [255, 250, 226]); put(x, y - tall - 4, pal.wood[dark ? 2 : 0]);
	if (dark) bulbs.push([x, y - tall - 2, 1, -1, 1]);
}

// The height of the coaster's track at u, from 0 to 1, for the front run and the run behind it
const RUNS = [[0, 0.09, 0.28, 1, 0.52, 0.24, 0.72, 0.6, 0.9, 0.14, 1, 0.09], [0, 0.09, 0.17, 0.3, 0.45, 0.62, 0.6, 0.4, 0.83, 0.42, 1, 0.09]];
function track(run, u) {
	const a = RUNS[run];
	for (let i = 2; i < a.length; i += 2) if (u <= a[i]) { const k = (u - a[i - 2]) / (a[i] - a[i - 2]); return a[i - 1] + (a[i + 1] - a[i - 1]) * (0.5 - 0.5 * cos(k * 3.1416)); }
	return 0.09;
}

function coaster(x0, wide, tall) {
	ride = { x0, wide, tall };
	const rail = (run, x) => deck - 3 - track(run, clamp((x - x0) / wide, 0, 1)) * tall;
	for (let run = 1; run >= 0; run--) {
		Z = run ? 0 : 1;
		const t = run ? dark ? 1 : 2 : dark ? 4 : 3, gap = 6;
		for (let x = x0; x <= x0 + wide; x += gap) {
			const y = rail(run, x), c = pal.wood[t], y2 = rail(run, min(x0 + wide, x + gap));
			for (let b = ceil(y); b < deck; b++) put(x, b, run ? c : lit(c, dark ? (b - deck) / tall * 0.5 - 0.2 : -(b - y) / tall * 0.5, x, b));
			if (run) continue;
			for (let b = deck - 9, k = 0; b > y - 9 && x < x0 + wide; b -= 9, k++) {
				if (b > y2 && b > y) line(x, b, x + gap, b, pal.wood[t - 1]);
				if (b > max(y, y2)) line(x + (k & 1 ? gap : 0), b, x + (k & 1 ? 0 : gap), b + 9, pal.wood[t - 1]);
			}
		}
		Z = run ? 0 : 2;
		for (let x = x0; x <= x0 + wide; x++) {
			const y = rail(run, x), y2 = rail(run, x + 1);
			for (let b = min(y, y2); b <= max(y, y2); b++) {
				put(x, b, run ? pal.wood[dark ? 2 : 1] : lit(cols[0], 0.3, x, b));
				if (!run) { put(x, b + 1, lit(cols[0], -0.4, x, b)); put(x, b + 2, pal.wood[x % 3 ? 4 : 1]); put(x, b + 3, pal.wood[x % 3 ? 2 : 1]); }
			}
			if (!run && (x - x0) % 3 === 0) bulbs.push([x, round(y) + 4, [1, 2][(x >> 2) & 1], x * 0.11, 0]);
		}
	}
	// The station at the right end hides the train between two rides
	const sx = x0 + wide - 9;
	Z = 3;
	box(sx, deck - 12, 20, 12, dark ? [214, 120, 84] : [236, 178, 150]);
	for (let a = 0; a < 20; a += 5) box(sx + a, deck - 12, 2, 12, lit(cols[1], dark ? -0.3 : 0, a, 0));
	box(sx, deck - 4, 20, 4, lit(cols[3], -0.2, 0, 0));
	awning(sx - 2, deck - 19, 24, 7, cols[3], 5);
	for (let a = 0; a < 24; a += 4) bulbs.push([sx - 2 + a, deck - 10, 2, a * 0.4, 0]);
}

function paint() {
	const m = room() / P, sky = pal.sky, sx = W * 0.085 + 6, sy = H * 0.15;
	Z = 0; bulbs = []; near.fill(0); tent = null;
	hor = round(H * 0.752); deck = round(H * 0.728); sea = round(H * 0.785);
	const wide = m > 100;
	R = round((m > 20 ? max(min(m * 0.445, H * 0.255), H * 0.2) : W * 0.34) * WHEEL_SIZE);
	cx = round(wide ? W - R * 1.1 - 4 : m > 20 ? W - R * 0.62 : W * 0.6); cy = deck - R - round(R * 0.2) - 4;
	// Sky, with the last light low over the sea and the glow of the fair
	for (let y = 0; y < hor; y++) for (let x = 0; x < W; x++) {
		const v = y / hor, mid = 1 - side(x * P, -260, 420), d = hypot(x - cx, (y - cy) * 1.1) / R;
		let t;
		if (dark) t = pow(v, 1.7) * (10.6 - mid * 4.2) + exp(-d * d * 0.7) * 1.7 * (1 - v * 0.5);
		else { const s = hypot(x - sx, y - sy) / H; t = pow(v, 1.1) * 9.5 + mid * 5 * (1 - v); t = max(t, min(8, t + 4.5 * exp(-s * s * 22))); }
		const streak = field(x / 50 + y / 24, y / 3, 400) * smooth(0.5, 0.75, v);
		if (streak > 0.62) t += dark ? 1.1 : 1;
		put(x, y, sky[clamp(floor(t + grain(x, y)), 0, 11)]);
	}
	if (dark && m > 20) for (let y = deck - 44; y < hor; y++) for (let x = 0; x < W; x++) {
		const k = pow(1 - (deck - y) / 44, 1.6) * side(x * P, -60, 330), g = floor(k * 4 + grain(x, y)) / 4;
		if (g > 0) put(x, y, mix([base[y * W + x] & 255, base[y * W + x] >>> 8 & 255, base[y * W + x] >>> 16 & 255], [255, 160, 92], g * 0.55));
	}
	if (dark) for (let i = 0; i < STARS; i++) {
		const x = floor(hash(i, 1) * W), y = floor(pow(hash(i, 2), 1.4) * hor * 0.7), b = hash(i, 3), c = mix(sky[4], [236, 240, 255], 0.2 + b * 0.7 * (1 - y / hor));
		put(x, y, c);
		if (b > 0.9 && side(x * P, 0, 9)) for (let k = -1; k < 2; k += 2) { put(x + k, y, mix(c, sky[3], 0.65)); put(x, y + k, mix(c, sky[3], 0.65)); }
	}
	// The moon, or the sun of the morning
	const mr = round(H * (dark ? 0.036 : 0.048));
	for (let y = -mr * 3; y <= mr * 3; y++) for (let x = -mr * 3; x <= mr * 3; x++) {
		const q = hypot(x, y) / mr;
		if (q < 1) put(sx + x, sy + y, dark ? mix([255, 240, 214], [196, 170, 206], clamp((x + y * 0.5) / mr * 0.7 + (field((x + 40) / 4, (y + 40) / 4, 5) > 0.6 ? 0.5 : 0) + grain(x + 64, y + 64) * 0.3 - 0.1, 0, 1)) : q > 0.84 ? [255, 226, 116] : [255, 246, 190]);
		else if (dark ? q < 2.6 && (2.6 - q) * 0.45 > grain(x + 64, y + 64) : q > 1.3 && q < 1.5) put(sx + x, sy + y, dark ? sky[5] : [255, 246, 200]);
	}
	[[0.18, 0.33, 0.06, 3], [0.02, 0.4, 0.075, 5], [0.245, 0.14, 0.035, 9], [0.8, 0.15, 0.05, 7], [0.99, 0.24, 0.07, 12]].forEach((c) => side(W * c[0] * P, -60, 90) > 0.5 && cloud(W * c[0], H * c[1], H * c[2], c[3]));
	// A far coast that comes in from both sides
	for (let k = 0; k < 2; k++) for (let x = 0; x < W; x++) {
		const e = abs(x / W - 0.47) * 2, t = H * (k ? 0.055 : 0.1) * smooth(k ? 0.45 : 0.25, 1.05, e) * (0.7 + wave(x / 27, 60 + k) * 0.7) + wave(x / 7, 62 + k) * 2 * e;
		for (let y = hor - floor(t); y < hor; y++) put(x, y, mix(pal.hill[k], sky[dark ? 8 : 9], floor(clamp((y - hor + t) / t, 0, 1) * 2.4 * 0.5 + grain(x, y)) * 0.25));
		if (dark && k && t > 5 && hash(x, 64) > 0.72) put(x, hor - 1 - floor(hash(x, 65) * t * 0.6), [255, 190, 110]);
	}
	// The sea
	for (let y = hor; y < H; y++) for (let x = 0; x < W; x++) {
		const v = (y - hor) / (H - hor), c = field(x / 14 / (0.5 + v), y / 1.4, 700), mid = 1 - side(x * P, -260, 420);
		let t = pow(v, 0.7) * 5.2 + (c - 0.5) * 1.8 - (dark ? 0 : mid * 2.6);
		put(x, y, y === hor ? (dark ? mix(sky[10], sky[6], mid) : pal.sea[3]) : mix(pal.sea[clamp(floor(t + grain(x, y) * 0.7), 0, 5)], dark ? sky[9] : sky[8], (1 - v) * (c > 0.6 ? 0.5 : 0.12) * (1 - mid * 0.6)));
	}

	// The pier: a row of posts behind, one in front, and the deck
	const end = wide ? 13 : -9;
	for (let k = 0; k < 2; k++) for (let x = W - 4 + k * 5; x > end; x -= 15) {
		Z = k ? 2 : 1;
		const c = pal.wood[k ? (dark ? 1 : 1) : 0];
		if (k) { line(x, deck + 4, x - 15, sea - 2, pal.wood[0]); line(x - 15, deck + 4, x, sea - 2, pal.wood[0]); }
		for (let b = deck + 3; b < sea + k; b++) { put(x, b, lit(pal.wood[k + 1], b < deck + 8 ? -0.6 : 0, x, b)); put(x + 1, b, c); if (k) put(x + 2, b, pal.wood[0]); }
	}
	Z = 3;
	for (let x = max(0, end - 3); x < W; x++) for (let b = 0; b < 4; b++) put(x, deck + b, b === 0 ? pal.wood[4] : b === 1 ? pal.wood[x % 7 ? 3 : 2] : b === 2 ? pal.wood[x % 7 ? 2 : 1] : pal.wood[0]);
	for (let x = W - 4; x > end + 15; x -= 15) swag(x - 15, deck + 3, x, deck + 3, 4, 3.4);
	// A railing at the back
	Z = 1;
	for (let x = end; x < W; x++) { put(x, deck - 6, pal.wood[dark ? 3 : 4]); if (x % 5 === 0) for (let b = 1; b < 6; b++) put(x, deck - b, pal.wood[2]); put(x, deck - 3, pal.wood[2]); }

	// Left: the coaster, a stall, and the end of the pier with the fisherman's lamp
	if (wide) { coaster(round(m * 0.2), round(m * 0.68), round(H * 0.34)); Z = 2; lampPost(22, deck, 26); }
	else if (m > 20) coaster(3, round(m * 0.86), round(H * 0.3));
	// Under the text only lamps with strings of bulbs between them
	Z = 2;
	const a = wide ? m * 1.04 : m > 20 ? m * 1.25 : 6, b = W - a, n = max(2, round((b - a) / 42));
	for (let i = 0; i <= n; i++) { const x = round(a + (b - a) * i / n); lampPost(x, deck, 19); if (i) swag(x - (b - a) / n, deck - 18, x, deck - 18, 7, 5); }

	// The wheel's ring, which looks the same at every angle, and its legs: one pair behind, one in front
	Z = 1;
	const ring = (r, c) => { for (let i = 0; i < r * 8; i++) put(cx + cos(i / r / 1.27) * r, cy + sin(i / r / 1.27) * r, c); };
	const leg = R * 0.5;
	for (const s of [-1, 1]) line(cx, cy, cx + s * leg * 0.72, deck - 4, pal.steel[0], 2);
	ring(R, pal.steel[1]); ring(R - 1, pal.steel[0]); ring(R - 6, pal.steel[1]); ring(R * 0.5, pal.steel[0]);
	Z = 2;
	for (const s of [-1, 1]) { line(cx + s, cy, cx + s * leg, deck - 4, pal.steel[2], 2); line(cx + s + 2, cy, cx + s * leg + 2, deck - 4, pal.steel[0]); for (let i = 1; i < 16; i++) bulbs.push([round(cx + s + s * leg * i / 16), round(cy + (deck - 4 - cy) * i / 16), 1, -i * 0.5, 0]); }
	line(cx - leg * 0.66, cy + (deck - cy) * 0.66, cx + leg * 0.66 + 2, cy + (deck - cy) * 0.66, pal.steel[1]);
	// Where people get in
	Z = 3;
	for (let y = 0; y < 6; y++) for (let k = -round(R * 0.3); k <= R * 0.3; k++) put(cx + k, deck - 6 + y, y ? lit(floor((k + 99) / 4) & 1 ? cols[1] : cols[0], (dark ? -0.35 : 0) - k / R * 0.4, cx + k, y) : pal.wood[4]);

	if (wide) {
		const t = W - m + 13;
		stall(round(cx - R * 0.56), 21, cols[3], 1);
		stall(round(cx + R * 0.02), 24, cols[4], 2);
		carousel(W - 29, 26, round(H * 0.15));
		helter(t, round(H * 0.235));
		Z = 3;
		swag(t + 8, deck - H * 0.17, cx - R * 0.3, deck - 24, 6, 5); swag(t + 8, deck - H * 0.11, cx - R * 0.56, deck - 19, 5, 6, 1);
		stall(round(m * 1.0) - 6, 18, cols[4], 3);
	} else if (m > 20) { carousel(W - 20, 18, round(H * 0.15)); stall(W - 62, 18, cols[3], 1); }

	// Behind the text all of it moves toward one quiet tone: darker in Dark, lighter in Light
	const cap = dark ? 70 : 222;
	for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
		// Things end near the text, sky and sea change slowly and with an uneven edge
		const i = y * W + x, k = (CALM_CHAT ? TEXT_CALM : 0) * (1 - (near[i] ? side(x * P, -60, y >= deck ? 280 : 90) : side(x * P + (field(x / 30, y / 2.5, 55) - 0.5) * 130, -40, 400)));
		if (k <= 0) continue;
		const v = base[i], c = [v & 255, v >>> 8 & 255, v >>> 16 & 255], l = (max(...c) + min(...c)) / 2;
		const t = dark ? (l > cap ? 1 - cap / l : 0) : l < cap ? (cap - l) / (252 - l) : 0;
		base[i] = pack(mix(mix(c, dark ? [6, 8, 30] : pal.calm, t * k), pal.calm, k * (near[i] ? 0.55 : 0.1)));
	}
}

// A cabin: a striped roof, three windows, a tub with a band
function sewCabin(c, q) {
	const hw = q >> 1, rh = max(3, round(q * 0.3)), wh = max(3, round(q * 0.32)), th = max(3, round(q * 0.36)), rows = 2 + rh + wh + th, d = new Uint32Array(q * rows);
	const set = (x, y, k) => { d[y * q + x] = pack(k); };
	set(hw, 0, pal.steel[2]); set(hw, 1, pal.steel[2]);
	for (let y = 0; y < rows - 2; y++) for (let x = 0; x < q; x++) {
		const a = x - hw, u = a / hw;
		let k;
		if (y < rh) { if (abs(a) > hw * pow((y + 1) / rh, 0.6)) continue; k = lit(floor((u + 1.01) * 2.5) & 1 ? cols[1] : c, (dark ? 0 : 0.2) - u * 0.45, x, y); }
		else if (y < rh + wh) {
			if (abs(a) > hw - 1) continue;
			k = abs(a) === hw - 1 || abs(a) === round(hw * 0.35) ? lit(c, a > 0 ? -0.6 : -0.4, x, y) : y === rh ? mix(c, pal.shadow, 0.5) : dark ? (y < rh + wh * 0.6 ? [255, 226, 140] : [255, 176, 72]) : (x + y) % 5 ? [176, 226, 236] : [236, 250, 250];
		} else {
			const v = (y - rh - wh) / th;
			if (abs(a) > hw * (v > 0.6 ? 0.78 : 1) || v > 0.85 && abs(a) > hw * 0.6) continue;
			k = lit(v > 0.25 && v < 0.5 ? cols[1] : c, v < 0.1 ? 0.5 : (dark ? 0 : 0.1) - u * 0.4 - v * 0.35, x, y);
		}
		set(x, y + 2, k);
	}
	return { d, w: q, h: rows };
}

function build() {
	if (!ctx || !w || !h) return;
	P = PIXEL; W = ceil(w / P); H = ceil(h / P);
	pal = dark ? DARK : LIGHT;
	const t = FOLLOW_THEME && theme && theme.colors, s = dark ? 0.72 : 0.68, l = dark ? 0.62 : 0.63;
	const own = [t ? t.accent2 : COLOR_A, t ? t.accent : COLOR_B, t ? t.accent3 : COLOR_C].map((c) => vivid(rgb(c), s, l));
	cols = pal.six.slice();
	if (dark || !t) { cols[0] = own[0]; cols[2] = own[1]; }
	cols[3] = mix(own[2], dark ? [30, 120, 150] : [40, 160, 170], 0.4);
	// Bulbs in four colors and eight steps, from off to lit
	const tones = [cols[0], [255, 226, 150], cols[2], cols[3], cols[4]];
	lamps = tones.map((c, i) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => pack(dark ? (k < 5 ? mix(mix(c, pal.shadow, 0.72), c, k / 5) : mix(c, [255, 250, 226], (k - 4) * 0.24)) : mix(i === 1 ? [226, 196, 190] : mix(c, [255, 250, 240], 0.62), i === 1 ? [255, 214, 70] : c, k / 7))));
	lampGlow = tones;
	base = new Uint32Array(W * H); near = new Uint8Array(W * H);
	low = new OffscreenCanvas(W, H); lg = low.getContext('2d'); img = lg.createImageData(W, H); buf = new Uint32Array(img.data.buffer);
	soft = new Float32Array(W);
	for (let x = 0; x < W; x++) soft[x] = max(w < 1100 ? 0.25 : 0.06, 1 - (CALM_CHAT ? TEXT_CALM : 0) * (1 - side(x * P, -60, 60)));
	paint();
	const q = max(7, round(R * 0.2)) | 1;
	cabins = [0, 3, 2, 4, 5].map((i) => sewCabin(cols[i], q));
	const night = (c) => dark ? mix(c, pal.shadow, 0.1) : c;
	horses = [1, 4, 2].map((i) => figure(['.......mc..', '......mccc.', '.....mcc.c.', 'm.ccsscc...', 'mccccscc...', 'm.cccccc...', '..c.c..cc..', '.c..c..c...'], { c: lit(cols[i], i > 1 ? 0.3 : 0, 1, 1), m: night(cols[0]), s: night(cols[3]) }));
	const looks = [['hh.', 'ss.', 'aaa', 'aaa', 'aaa', 'tt.', 't.t'], ['.hh', 'hss', 'haa', '.aa', 'aaa', 'aaa', '.s.'], ['hh', 'ss', 'aa', 'aa', 'tt'], ['rrr', '.ss', 'aaa', 'aaa', '.tt', '.tt', '.tt']];
	folk = [];
	const m = room() / P, skins = list('#f0b890 #c98660 #8a5542 #ffd0a8'), hairs = list('#4a2c3c #8a4a34 #2a1c34 #e0a050');
	for (let i = 0; i < PEOPLE * (m > 100 ? 1 : 0.35); i++) {
		const r = hash(i, 80), left = i % 3 === 2, z = m > 100 ? (left ? 26 + r * m * 0.8 : W - 4 - r * m) : W - r * max(m, 40), sp = figure(looks[floor(hash(i, 81) * 4)], { h: hairs[i % 4], s: night(skins[floor(hash(i, 82) * 4)]), a: night(cols[floor(hash(i, 83) * 6)]), t: dark ? [44, 40, 104] : [70, 84, 150], r: night(cols[2]) });
		folk.push({ x: z, s: sp, go: hash(i, 84) > 0.55 ? 1 : 0, p: hash(i, 85) * 6.28, b: hash(i, 86) > 0.62 ? 1 + i % 4 : 0, flip: i & 1 });
	}
	seller = round(m > 100 ? cx - R * 0.72 : W - 43);
	// A fisherman who sits at the end of the pier, and a boat close by
	far = [figure(['...rr....', '..rrrr...', '...ss....', '..aaa....', '.aaaaas..', '.aaaa....', '..tttt...', '.....t...', '.....t...', '.....bb..'], { r: night(cols[2]), s: night(skins[0]), a: night(cols[0]), t: dark ? [44, 40, 104] : [70, 84, 150], b: pal.wood[0] })];
	boat = m > 100 && [boatFigure(cols[3], 17, 38), boatFigure(cols[0], 14, 0), boatFigure(cols[4], 11, 25)];
}

// A small boat, with a mast and a furled sail or with a lantern
function boatFigure(c, half, mast) {
	const ww = half * 2 + 1, top = mast || 9, rows = top + 7, d = new Uint32Array(ww * rows), set = (x, y, k) => { if (x >= 0 && x < ww) d[y * ww + x] = pack(k); };
	if (mast) {
		for (let y = 0; y < mast; y++) { set(half - 2, y, pal.wood[dark ? 4 : 1]); if (y > 2) { set(half - 2 - round((y - 2) * 0.33), y, pal.wood[dark ? 2 : 1]); } }
		for (let y = 3; y < mast - 5; y++) for (let x = 0; x < (y - 2) * 0.47; x++) set(half + x, y, lit(floor((y - 3) / 5) & 1 ? c : cols[1], (dark ? -0.3 : 0.15) - x * 0.035, x, y));
	} else { for (let y = 2; y < 9; y++) set(ww - 4, y, pal.wood[3]); set(ww - 5, 2, [255, 224, 140]); set(ww - 5, 3, [255, 200, 110]); set(ww - 6, 2, [255, 224, 140]); set(ww - 6, 3, [255, 200, 110]); }
	for (let y = 0; y < 7; y++) for (let x = floor(y * y * 0.11); x < ww - y * 0.5; x++) set(x, top + y, y === 0 ? lit(cols[1], dark ? -0.1 : 0, x, y) : y === 3 ? lit(cols[1], -0.4, x, y) : lit(c, (dark ? -0.35 : 0) - y * 0.07, x, y));
	return { d, w: ww, h: rows };
}

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

// A toy balloon on its string
function toy(x, y, r, c, string) {
	x = round(x); y = round(y);
	const full = lamps[c][dark ? 4 : 7], hi = dark ? lamps[c][7] : blend(full, 0xffffffff, 190), lo = blend(full, pack(pal.shadow), 90), tall = r * 1.2;
	for (let b = -ceil(tall); b <= tall; b++) for (let a = -r; a <= r; a++) {
		const q = hypot(a / (r + 0.3), b / (tall + 0.3));
		if (q <= 1) dot(x + a, y + b, hypot(a + r * 0.4, b + r * 0.45) < r * 0.36 ? hi : a + b > r * 0.7 ? lo : full, 256);
	}
	for (let k = 0; k < string; k++) dot(x + round(sin(time * 1.3 + k * 0.5) * 0.6), y + ceil(tall) + k, lamps[1][dark ? 3 : 0], 200);
}

function drawWheel(t) {
	const wake = (r) => finale < 0 ? 0 : smooth(r - 0.02, r + 0.16, finale * 0.5) * (1 - smooth(3.6, 6.5, finale));
	const steel = pack(pal.steel[1]), dim = pack(pal.steel[0]), q = cabins[0], rest = 1 - max(think, write);
	Z = 1;
	for (let i = 0; i < N * 3; i++) {
		const a = turn + i * TAU / N / 3, b = a + TAU / N / 6, c = b + TAU / N / 6;
		seg(cx + cos(a) * (R - 6), cy + sin(a) * (R - 6), cx + cos(b) * R, cy + sin(b) * R, dim);
		seg(cx + cos(b) * R, cy + sin(b) * R, cx + cos(c) * (R - 6), cy + sin(c) * (R - 6), dim);
	}
	for (let i = 0; i < N; i++) { const a = turn + i * TAU / N; seg(cx, cy, cx + cos(a) * R, cy + sin(a) * R, steel); }
	const rings = R > 60 ? 10 : 7, big = R > 60;
	for (let i = 0; i < N; i++) {
		const a = turn + i * TAU / N, c = cos(a), s = sin(a);
		for (let k = 1; k < rings; k++) {
			const r = (k + 0.4) / rings;
			// At rest a slow spiral, a chase around while it thinks, lights that climb while it writes
			const v = rest * (0.5 + 0.5 * sin(r * 5 - chase + i * TAU * 3 / N)) + think * pow(0.5 + 0.5 * sin(i * TAU * 2 / N - chase * 2), 2) * (1 - write) + write * pow(0.5 + 0.5 * sin(r * 8 - chase * 3), 2.4) * 1.1;
			bulb(cx + c * r * (R - 6), cy + s * r * (R - 6), [2, 2, 1, 0, 0, 4, 4, 3, 3, 3][floor(k * 10 / rings)], max(0.22 + v * 0.75, wake(r)), big);
		}
	}
	for (let i = 0; i < N * 4; i++) {
		const a = turn + (i + 0.5) * TAU / N / 4, v = 0.5 + 0.5 * sin(i * TAU / 16 - chase * (1 + think + write));
		bulb(cx + cos(a) * (R - 3), cy + sin(a) * (R - 3), i & 1 ? 1 : 2, max(0.4 + v * 0.55 + write * 0.2, wake(1)), big);
	}
	for (let i = 0; i < N; i++) {
		const a = turn + i * TAU / N, sway = sin(t * 0.8 + i * 1.9) * (0.7 + think * 2.6 + write * 1.2) * R / 80 + spin * -4;
		blit(cabins[i % 5], cx + cos(a) * R - (q.w >> 1), cy + sin(a) * R, sway, 0);
	}
	// The hub, a star
	Z = 2;
	const hr = max(4, round(R * 0.09)), glow = max(0.55 + 0.2 * sin(chase), wake(0));
	for (let y = -hr; y <= hr; y++) for (let x = -hr; x <= hr; x++) {
		const d = hypot(x, y);
		if (d <= hr + 0.2) dot(cx + x + 1, cy + y, d > hr - 1 ? pack(pal.steel[2]) : d < hr * (0.5 + 0.28 * cos(Math.atan2(y, x) * 5 - turn * 5)) ? lamps[2][floor(glow * 7.9)] : lamps[0][3], 256);
	}
}

function drawRide(dt) {
	if (!ride || COASTER_EVERY <= 0) return;
	if (train < 0) { if (reduced || (trainWait -= dt) > 0) return; train = 0; trainWait = COASTER_EVERY * (0.6 + random() * 0.8); }
	// First the run behind, from right to left, then up the big hill and down again
	const back = train < 1, u = back ? 1 - train : train - 1, v = track(back ? 1 : 0, u);
	train += dt * SPEED * (back ? 0.16 : u < 0.28 ? 0.035 : 0.06 + 0.24 * Math.sqrt(max(0, 1.02 - v)));
	if (train > 2) { train = -1; return; }
	Z = back ? 0 : 3;
	for (let k = 0; k < 4; k++) {
		const p = u + (back ? k : -k) * 7.5 / ride.wide;
		if (p < 0 || p > 0.95) continue;
		const x = round(ride.x0 + p * ride.wide), y = round(deck - 4 - track(back ? 1 : 0, p) * ride.tall), c = lamps[[0, 3, 2, 4][k]][dark ? 4 : 7];
		for (let a = -3; a < 4; a++) {
			const yy = round(deck - 4 - track(back ? 1 : 0, clamp(p + a / ride.wide, 0, 1)) * ride.tall), e = clamp(yy, y - 3, y + 3);
			for (let b = 0; b < 3; b++) dot(x + a, e - b, b === 2 && a > -3 ? lamps[1][5] : c, 256);
			if (abs(a) === 1) { dot(x + a, e - 3, c, 256); dot(x + a, e - 4, pack([232, 166, 124]), 256); dot(x + a, e - 5, pack(pal.wood[0]), 256); }
		}
	}
}

// The mirror image: the picture above the water, upside down, pressed together and broken up by the ripples
function drawWater(t) {
	const fall = sea / (H - sea) * 0.62, k0 = MIRROR * 256;
	for (let y = sea + 1; y < H; y++) {
		const d = y - sea, v = d / (H - sea), up = sea - 1 - floor(d * fall), amp = (0.8 + v * 3.6) * RIPPLES;
		const slip = round((sin(d * 0.9 - t * 1.1) + sin(d * 0.37 + t * 0.6) * 0.8) * amp * 0.6), cut = sin(d * 1.7 - t * 0.9), k = k0 * (1 - v * 0.45) * (dark ? 1.15 : 0.62);
		const a = up * W, b = max(0, up - 3) * W, row = y * W, band = (y >> 1) * 31;
		for (let x = 0; x < W; x++) {
			const sx = clamp(x + slip + round(sin(x * 0.11 + band + t * 0.5) * amp * 0.5), 0, W - 1);
			let p = buf[a + sx]; const q = buf[b + sx];
			if (dark && (q & 255) + (q >>> 8 & 255) > (p & 255) + (p >>> 8 & 255)) p = q;
			const g = sin(x * 0.19 + band * 1.7 + t * 0.35) + cut * 0.7;
			buf[row + x] = blend(buf[row + x], p, g > 0.95 ? k * 0.3 | 0 : k | 0);
		}
	}
	Z = 3;
	for (let i = 0; i < 90; i++) {
		const b = sin(t * (0.5 + hash(i, 72) * 0.7) + i * 2.4);
		if (b < 0.55) continue;
		const x = floor(hash(i, 70) * W), y = sea + 3 + floor(pow(hash(i, 71), 0.8) * (H - sea)), c = dark ? lamps[i % 4][5] : 0xffffffff, n = 1 + floor((b - 0.5) * 7);
		for (let a = -n; a <= n; a++) dot(x + a, y, c, dark ? 130 : 220);
	}
}

function drawGulls(dt) {
	if (gull < 0) { if (GULLS_EVERY > 0 && !reduced && (gullWait -= dt) <= 0) { gull = 0; gullY = random(); gullWait = GULLS_EVERY * (0.6 + random() * 0.8); } return; }
	gull += dt * 0.035 * SPEED;
	if (gull > 1) { gull = -1; return; }
	const c = pack(dark ? [176, 184, 228] : [255, 255, 255]), e = pack(dark ? [90, 96, 160] : [124, 112, 150]);
	Z = 9;
	for (let k = 0; k < 3; k++) {
		const x = round(W * (gull * 1.2 - 0.1) - k * 15), y = round(H * (0.2 + gullY * 0.2 + sin(gull * 5 + k) * 0.05) + k * k * 4), f = sin(time * 3 + k * 2) * (sin(time * 0.6 + k) > 0 ? 1 : 0.2);
		for (let a = -5; a <= 5; a++) { const b = round(-abs(a) * f * 0.5 - (abs(a) > 2 ? -1 : 0) - (abs(a) === 2 || abs(a) === 3 ? 1 : 0)); dot(x + a, y + b, abs(a) > 3 ? e : c, 256); if (abs(a) < 2) dot(x + a, y + 1, abs(a) ? e : c, 256); }
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!base || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	const step = dt * SPEED * (reduced ? 0.25 : 1), writing = state === 'writing', busy = state !== 'idle' && !writing;
	time = (time + step) % 62832;
	think += ((busy ? 1 : 0) - think) * (1 - exp(-dt * 1.1));
	write += ((writing ? 1 : 0) - write) * (1 - exp(-dt * 0.9));
	push *= exp(-dt * 0.5);
	spin = WHEEL_TURN + (reduced ? 0 : (WHEEL_WRITING - WHEEL_TURN) * write + push);
	turn = (turn + step * spin) % TAU;
	chase = (chase + step * CHASE * 0.8) % (TAU * 100);
	if (finale >= 0 && (finale += dt) > 7) finale = -1;
	buf.set(base);
	drawWheel(time);
	// The horses go around and up and down
	if (tent) {
		Z = 2;
		for (let i = 0; i < 6; i++) {
			const a = time * 0.28 + i * TAU / 6;
			if (sin(a) < -0.2) continue;
			const x = tent.x + cos(a) * (tent.half - 3), y = tent.y + tent.deep * 0.5 - 4 + sin(a) * 2 + sin(time * 1.3 + i * 2) * 1.5;
			for (let b = tent.y; b < tent.y + tent.deep + 3; b++) dot(round(x), b, lamps[1][6], 256);
			blit(horses[i % 3], x - 5, y, 0, 1);
		}
	}
	drawRide(dt);
	Z = 3;
	for (const b of bulbs) bulb(b[0], b[1], b[2], b[3] === -1 ? 0.9 : 0.7 + 0.3 * sin(b[3] - chase * 1.2), b[4]);
	Z = 4;
	for (const p of folk) {
		const x = p.x + (p.go ? sin(time * 0.05 + p.p) * 12 : 0), y = deck - p.s.h + (p.go && sin(time * 5 + p.p) > 0.4 ? 0 : 1) + 0;
		if (p.b) toy(x + 3 + sin(time * 0.6 + p.p) * 1.2, y - 9 + sin(time * 0.9 + p.p) * 0.6, 2, p.b === 1 ? 0 : p.b, 7);
		blit(p.s, x, y, 0, p.go ? cos(time * 0.05 + p.p) < 0 : p.flip);
	}
	// The balloon seller, and the one balloon that gets away
	for (let i = 0; i < 6; i++) toy(seller + [-4, 0, 4, -2, 2, 0][i] + sin(time * 0.5 + i) * 0.8, deck - [17, 20, 17, 23, 23, 26][i], 2, [0, 2, 3, 4, 3, 2][i], i < 3 ? 8 : 5);
	blit(folk[0] ? folk[0].s : far[0], seller, deck - 7, 0, 0);
	if (far[0] && ride && room() / P > 100) {
		blit(far[0], 12, deck - 7, 0, 1);
		seg(12, deck - 3, 3, deck - 13, pack(pal.wood[dark ? 4 : 1]));
		for (let y = deck - 13; y < sea + 4; y++) dot(3, y, pack(pal.steel[1]), 150);
	}
	drawWater(time);
	if (boat) for (let i = 2; i >= 0; i--) {
		const s = boat[i], x = round(W * [0.13, 0.78, 0.228][i]), y = round(H * [0.955, 0.95, 0.89][i] - s.h + sin(time * 0.7 + i * 2) * 0.9), lean = sin(time * 0.5 + i) * -1.2;
		Z = 9;
		for (let b = 0; b < 12; b++) for (let a = b; a < s.w - b; a++) dot(x + a + round(sin(b * 1.3 - time) * 1.4), y + s.h + b, pack(dark ? pal.sea[5] : pal.sea[5]), 150 - b * 10);
		blit(s, x + 1, y, lean, 0);
	}
	Z = 9;
	drawGulls(dt);
	if (loose >= 0) {
		loose += dt * SPEED;
		const y = deck - 26 - loose * 11 - loose * loose * 0.35;
		if (y < -24) loose = -1; else toy(seller - 4 + sin(loose * 0.7) * 5 - loose * 0.6, y, round(R > 60 ? 6 : 4), 0, 14);
	}
	lg.putImageData(img, 0, 0);
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(low, 0, 0, W * P * dpr, H * P * dpr);
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
			size();
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
			if (ctx) size();
			break;
		case 'theme':
			theme = d;
			dark = d.dark !== false;
			build();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'activity':
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) finale = loose = 0;
			state = d.state;
			break;
		case 'mousedown':
			// A tap on the wheel gives it a push
			if (!reduced && hypot(d.x / P - cx, d.y / P - cy) < R) push = min(0.4, push + 0.2);
			break;
	}
};
