/**
 * Title: Glasshouse
 * Description: Inside a tall iron and glass palm house in pixel art, with giant plants and a lily pond: a rainy night in Dark, a sunny day in Light. Drops fall into the pond while the AI thinks, a vine climbs the iron and blooms while it writes, and a butterfly leaves it at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel, in px (3-8)
const SPEED        = 1;     // how fast everything moves (0-3)
const PLANTS       = 1;     // size of the plants (0.6-1.3)
const SWAY         = 1;     // how far the leaves and baskets sway (0-3)
const RAIN         = 90;    // drops that run down the glass, in Dark (0-200)
const LIGHTNING    = 50;    // average seconds between soft glows of far lightning, in Dark; 0 for none (0-300)
const LAMPS        = 1;     // strength of the lamps, in Dark (0-1.5)
const BUTTERFLIES  = 5;     // butterflies, in Light (0-8)
const GOLDFISH     = 6;     // fish in the pond (0-10)
const DRIP_EVERY   = 12;    // average seconds between drops into the pond while the AI rests; 0 for none (0-120)
const VINE_LETTERS = 1500;  // letters of an answer until the vine is fully grown (200-8000)
const VINE_STAYS   = 15;    // seconds the vine stays in bloom after an answer (0-120)
const PARROTS      = true;  // the two parrots
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the flowers from the theme's accents
const COLOR_A      = '#ffb43c';  // the first flower color
const COLOR_B      = '#ff5c9a';  // the second
const COLOR_C      = '#b98cff';  // the third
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

const PI = Math.PI;
const { floor, round, max, min, abs, sin, cos, ceil, hypot, pow, exp, atan2 } = Math;
const OVAL = 0, BANANA = 1, SPLIT = 2, STRAP = 3, HEART = 4, PETAL = 5;
// The arch: where it starts to curve, its rise, the depth of the floor, the distance of the ribs
const chance = () => Math.random();
const S = 0.75, C = 0.73, G = 0.25, STEP = 0.234;

let canvas, ctx, pic, w, h, dpr, P, W, H, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, state = 'idle';
let cx, vy, K0, tallness, U, M, lx, ly, leafId;
let hall, storm, mid, front, vine, green, green2, pond, parrotA, parrotB, baskets = [], lamps = [], flies = [], vinePath = [], vineLeaf = [], bloom = [], petal = [];
let grown = 0.1, want = 0.1, drawn = -1, stay = 0, dripWait = 3, flash = -1, flashWait = 14, leaving = -1;
const RINGS = 14, ringX = new Float32Array(RINGS), ringY = new Float32Array(RINGS), ringT = new Float32Array(RINGS).fill(-1);

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(-6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => `rgb(${c.map(round).join(',')})`;
const list = (s) => s.split(' ').map(rgb);
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
const grain = (x, y) => ((x ^ y) & 1) / 2 + (y & 1) / 4 + ((x ^ y) & 2) / 16 + (y & 2) / 32 + 0.03;

const DARK = {
	sky: list('06111c 081a27 0a2431 0d2e3b 123b46 1b4d55 2b686b 4d8d87 86baa8 c6e3c8 f6fbe4'),
	iron: list('030a13 081722 122c38 28555b 72a89c'),
	floor: list('06131d 091d28 0e2a34 163c44 285a5d'),
	green: [list('05131f 08212c 0d343a 155048 257258 4b9c74 9ad6a6'), list('0b1d1c 17351f 2f5722 5a8029 93ab38 d3cd58 fff3ae')],
	deep: [list('040f1d 071b2b 0b2c3c 11444c 1c625f 3a8a80 88c8b4'), list('0a1a20 122e27 20502f 3e7636 76a044 b9c763 fbf0b0')],
	wood: [list('0a1020 161a2c 28283a 43404e 6e6a70'), list('22141a 43241c 724020 a8682c e6a850')],
	stone: [list('0a1824 122834 1f3e48 356065 64938c'), list('241d22 463428 78592f b38a44 f0cd7c')],
	water: list('04121e 071e2a 0a2d38 10424b 206369 5a9f98 c4ead0'), night: rgb('0d1a3c'), shine: rgb('d8f4dc')
};
const LIGHT = {
	sky: list('54b4e9 76c6f0 96d5f4 b4e2f6 cdedf7 e1f5f6 f0faf3 fbfdf0 fffbe2 ffffff ffffff'),
	iron: list('4f8d92 86b9b6 bcdcd4 e6f5ee ffffff'),
	floor: list('cdbb96 e4d2aa f3e5c4 fbf1d9 fffaea'),
	green: [list('0f4a4a 16694a 278b47 4fae43 8bcc47 c4e560 f2f9a8')],
	deep: [list('123f56 17605f 1f8263 3fa56a 74c67c aee29a e9f8c8')],
	wood: [list('5a3340 84503f b27746 dca45c fbd68e')],
	stone: [list('8a7f92 b0a39c d3c6ac eee2c6 fffbe8')],
	water: list('1f7f9a 3a9fb4 5fbccb 8cd5dc bae8ea e2f7f2 ffffff'), night: rgb('6a2f86'), shine: rgb('fff6dc')
};

// Laid out from the window alone; an open sidebar moves the text to the right by 130
const room = () => w / 2 - 594;
const side = (px) => smooth(-60, max(160, room() * 0.3), abs(px - w / 2) - (w < 1100 ? 9999 : px < w / 2 ? 500 : 560));

function plane(W, H) {
	const c = new OffscreenCanvas(max(1, W), max(1, H)), g = c.getContext('2d'), img = g.createImageData(c.width, c.height);
	return pic = { c, g, img, d: img.data, W: c.width, H: c.height, mark: new Int32Array(c.width * c.height) };
}
function put(x, y, c, a = 255) {
	const p = pic;
	x = round(x); y = round(y);
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const i = (y * p.W + x) * 4, d = p.d;
	d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a;
}
function shadow(x, y, id, k) {
	const p = pic;
	x = round(x); y = round(y);
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const j = y * p.W + x, i = j * 4, d = p.d, n = dark ? [3, 9, 24] : [14, 50, 84];
	if (p.mark[j] === id || !d[i + 3]) return;
	p.mark[j] = id;
	for (let c = 0; c < 3; c++) d[i + c] += (n[c] - d[i + c]) * k;
}
function done() {
	const p = pic; p.g.putImageData(p.img, 0, 0); p.mark = p.d = p.img = null; return p.c; }

// Behind the text everything moves toward one quiet tone
function calmDown() {
	const p = pic;
	const d = p.d, cap = dark ? 50 : 222, to = dark ? [6, 20, 30] : [246, 252, 240];
	for (let x = 0; x < p.W; x++) {
		const k = (CALM_CHAT ? TEXT_CALM : 0) * (1 - side(x * P));
		if (k > 0) for (let y = 0; y < p.H; y++) {
			const i = (y * p.W + x) * 4;
			if (!d[i + 3]) continue;
			const l = (max(d[i], d[i + 1], d[i + 2]) + min(d[i], d[i + 1], d[i + 2])) / 2;
			const t = (dark ? (l > cap ? 1 - cap / l : 0) : l < cap ? (cap - l) / (248 - l) : 0) * k;
			for (let c = 0; c < 3; c++) d[i + c] += (to[c] - d[i + c]) * t;
		}
	}
}

function warmth(x, y) {
	let k = 0;
	if (dark) for (const l of lamps) k += LAMPS * pow(max(0, 1 - hypot(x - l[0], y - l[1]) / l[2]), 1.6);
	return min(1, k);
}
// A tone in moonlight or lamp light
function shade(x, y, tone, set) {
	const p = pic;
	x = round(x); y = round(y);
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const k = set[1] ? warmth(x + (p.ox || 0), y + (p.oy || 0)) : 0, g = grain(x, y), r = set[k * 1.5 > grain(x + 1, y + 2) ? 1 : 0], n = r.length - 1;
	put(x, y, r[clamp(floor((tone + k * 0.3) * n + g), 0, n)]);
}

// A leaf or petal along a bent midrib, with veins, tears and holes
function leaf(x, y, a, len, wid, bend, kind, set, add, fold) {
	const id = ++leafId, st = 0.5, n = ceil(len / st), gap = kind === BANANA ? max(3, len / 30) : kind === SPLIT ? len / 7 : max(3, len / 8);
	const slant = kind === BANANA ? 0.25 : kind === STRAP ? 3 : 0.7, glowing = hash(id, 3) * 0.12;
	for (let pass = 0; pass < 2; pass++) {
		let X = x, Y = y;
		for (let i = 0; i < n; i++) {
			const t = (i + 0.5) / n, A = a + bend * t, ux = cos(A), uy = sin(A);
			X += ux * st; Y += uy * st;
			const shape = kind === BANANA ? pow(min(1, t * 6), 0.6) * pow(1 - pow(t, 4), 0.75) * (1 - t * 0.2)
				: kind === STRAP ? pow(sin(PI * pow(t, 0.55)), 0.6) : kind === SPLIT || kind === HEART ? pow(sin(PI * pow(t, 0.52)), 0.75) : pow(sin(PI * pow(t, 0.8)), 0.8);
			const back = kind === SPLIT || kind === HEART ? len * 0.24 * pow(1 - t, 3) : 0;
			for (let q = -1; q < 2; q += 2) {
				const nx = -uy * q, ny = ux * q, lit = clamp((nx * (lx - X) + ny * (ly - Y)) / hypot(lx - X, ly - Y) * 1.6, -1, 1), wide = wid * shape * (q < 0 ? fold : 1);
				for (let v = 0; v <= wide; v += st) {
					const f = v / max(1, wide), r = (i * st - v * slant) / gap + 40, k = floor(r), part = r - k;
					if (kind === BANANA && hash(k, id + q) > 0.72 && f > 0.2 + hash(k, id + q + 5) * 0.5 && part < 0.12 + f * 0.3) continue;
					if (kind === SPLIT && t < 0.9 && t > 0.1 && ((f > 0.5 && part < 0.34 * smooth(0.45, 0.7, f) + 0.03) || (f > 0.2 && f < 0.38 && part > 0.08 && part < 0.34))) continue;
					const px = X + nx * v - ux * back * f, py = Y + ny * v - uy * back * f + (kind === BANANA ? f * f * wid * 0.25 : 0);
					if (!pass) { if (kind !== PETAL) shadow(px + 2, py + 4, id, dark ? 0.5 : 0.4); continue; }
					let tone = 0.38 + add + glowing + lit * 0.15 + t * 0.1;
					if (kind === PETAL) tone = 0.45 + add + f * 0.1 + t * 0.35 - (v < 0.6 && t < 0.6 ? 0.25 : 0);
					else {
						tone += (part - 0.5) * (kind === BANANA ? 0.1 : 0.17) + (field(px / 9, py / 9, 7) - 0.5) * 0.2;
						if (part * gap < 1 && v > 1 && kind !== STRAP) tone += kind === BANANA ? 0.1 : 0.17;
						if (wide - v < 1) tone += lit > 0 ? 0.24 : -0.06;
						if (v < 0.8) tone += t < 0.93 ? 0.36 : 0; else if (v < 2) tone -= 0.13;
					}
					shade(px, py, tone, set);
				}
			}
		}
	}
}
const X0 = (x, a, b, l) => { for (let i = 0; i < 16; i++) x += cos(a + b * (i + 0.5) / 16) * l / 16; return x; };
const Y0 = (y, a, b, l) => { for (let i = 0; i < 16; i++) y += sin(a + b * (i + 0.5) / 16) * l / 16; return y; };

function stem(x, y, a, len, bend, r0, r1, set, add) {
	for (let i = 0; i < len * 2; i++) {
		const t = i / len / 2, A = a + bend * t, r = r0 + (r1 - r0) * t, s = -sin(A) * (lx - x) + cos(A) * (ly - y) > 0 ? 1 : -1;
		x += cos(A) / 2; y += sin(A) / 2;
		for (let v = -r; v <= r; v += 0.5) shade(x - sin(A) * v, y + cos(A) * v, 0.42 + add + s * v / max(1, r) * 0.28, set);
	}
	return [x, y];
}

function frond(x, y, a, len, bend, reach, hang, set, add) {
	const id = ++leafId, n = ceil(len);
	for (let pass = 0; pass < 2; pass++) {
		let X = x, Y = y;
		for (let i = 0; i < n; i++) {
			const t = i / n, A = a + bend * t * (0.5 + t * 0.5);
			X += cos(A); Y += sin(A);
			if (i % 2 === 0 && t > 0.06) for (let q = -1; q < 2; q += 2) {
				const L = reach * pow(sin(PI * pow(min(1, t * 0.94 + 0.05), 0.65)), 0.8), B = A + q * (1.15 - t * 0.5), lit = -sin(A) * q * (lx - X) + cos(A) * q * (ly - Y) > 0;
				for (let v = 0; v < L; v += 0.7) {
					const k = v / L, px = X + cos(B) * v, py = Y + sin(B) * v + k * k * hang * L;
					if (!pass) { shadow(px + 2, py + 4, id, 0.35); continue; }
					const tone = 0.34 + add + (lit ? 0.16 : -0.06) + k * 0.16 + t * 0.12 + (i % 4 ? -0.1 : 0.06);
					shade(px, py, tone, set);
					if (L > 9 && k < 0.7) shade(px, py + 1, tone - 0.14, set);
				}
			}
			if (pass) shade(X, Y, 0.6 + add, set);
		}
	}
}

function ball(x, y, rx, ry, set, add, rough) {
	for (let b = -ry; b <= ry; b++) for (let a = -rx; a <= rx; a++) {
		const q = hypot(a / rx, b / ry) + (rough ? (hash(round(a) + 50, round(b) + round(x)) - 0.5) * rough : 0);
		if (q <= 1) shade(x + a, y + b, 0.5 + add + ((lx > x ? a : -a) / rx - b / ry) * 0.3 + (rough ? hash(round(a), round(b) + 9) - 0.5 : 0) * 0.4, set);
	}
}

function petals(c) {
	const pal = dark ? DARK : LIGHT, row = (c, n, s) => [mix(c, n, 0.72), mix(c, n, 0.42), mix(c, n, 0.14), mix(c, s, 0.25), mix(c, s, 0.62)];
	return dark ? [row(mix(c, [60, 120, 200], 0.22), pal.night, pal.shine), row(mix(c, [255, 190, 90], 0.15), rgb('3c1030'), rgb('fff0b8'))] : [row(c, pal.night, pal.shine)];
}

function orchid(x, y, r, set, lip) {
	const id = ++leafId;
	for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (hypot(a, b) < r * 1.02) shadow(x + a + 1, y + b + 2, id, 0.5);
	for (let k = 0; k < 3; k++) leaf(x, y, -PI / 2 + k * 2.094, r, r * 0.26, 0, PETAL, set, -0.2, 1);
	for (let k = -1; k < 2; k += 2) leaf(x, y, -PI / 2 + k * 1.3, r * 1.08, r * 0.52, 0, PETAL, set, 0.05, 1);
	ball(x, y + r * 0.28, max(1, r * 0.2), max(1, r * 0.3), lip, 0.15, 0);
}
function spray(x, y, a, len, bend, n, r, set, lip) {
	stem(x, y, a, len, bend, 0.6, 0.5, green, 0);
	for (let k = 0; k < n; k++) {
		const t = 1 - k / n * 0.74, X = X0(x, a, bend * t, len * t), Y = Y0(y, a, bend * t, len * t);
		if (k < 2) ball(X, Y + 2, 1.4 + k * 0.6, 1.8 + k * 0.6, set, 0, 0); else orchid(X + (k & 1 ? -1 : 1) * r * 0.62, Y + r * 0.3, r * (0.72 + k / n * 0.34), set, lip);
	}
}

// The building, traced pixel by pixel
function building() {
	const pal = dark ? DARK : LIGHT, sky = pal.sky, n = sky.length - 1, g = plane(W, H), p = plane(W, H), big = w >= 1100;
	const disc = H * 0.06, rib = (x, y, t) => {
		const q = side(x * P), c = pal.iron[clamp(floor(t * 4 + grain(x, y)), 0, 4)];
		put(x, y, q < 1 ? mix(dark ? sky[3] : sky[4], c, (dark ? 0.34 : 0.22) + (dark ? 0.66 : 0.78) * q) : c);
	};
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const X = x + 0.5 - cx, dx = abs(X) || 0.01, up = (vy - y) / tallness, far = hypot(dx, up), out = side(x * P), g1 = grain(x, y);
		let k, u, where = 0;
		if (up < 0 && -up / G > dx) { k = -up / G; where = 1; u = 0; }
		else if (up / dx <= S) { k = dx; u = up / k; }
		else {
			const a = dx * dx + up * up / C / C, b = up * S / C / C, q = (b + Math.sqrt(max(0, b * b - a * (S * S / C / C - 1)))) / a;
			k = 1 / q; u = S + atan2((up * q - S) / C, dx * q) * 0.86;
		}
		const toSun = hypot(x - lx, (y - ly) * 1.1) / H, v = y / vy;
		const cloud = field(x / 42 + y / 60, y / 13, 400) * 0.65 + field(x / 15, y / 6, 500) * 0.35;
		let t;
		if (dark) {
			t = 1.3 + out * 2.1 + v * 1.3 + exp(-toSun * 4.4) * 5.6 * (0.45 + cloud) + (cloud - 0.5) * (1.4 + out * 2.4);
			if (toSun * H < disc && big) t = max(t, (cloud > 0.6 ? 7.4 : 8.5) + field(x / 5, y / 5, 40) * 1.7 - (x < lx ? 0.3 : 0) + (1 - toSun * H / disc) * 0.6);
			t = min(t, 4.2 + out * 6);
		} else {
			t = 0.6 + (1 - out) * 3.3 + v * 3 + exp(-toSun * 4.4) * 7;
			if (cloud > 0.54) t = max(t, 4.4 + (cloud - 0.54) * 22 * (0.5 + out * 0.5));
			t = min(t, 5.4 + out * 4);
		}
		const hill = vy - H * (0.05 + wave(x / 23, 60) * 0.07 + wave(x / 6, 61) * 0.018);
		const outside = y > hill;
		if (outside) t = dark ? 1.6 + out * 0.8 + wave(x / 3, y) * 0.4 : 1;
		const pane = (t) => outside && !dark ? mix(mix(sky[4], [122, 190, 122], 0.35 + out * 0.3), [255, 255, 240], clamp(0.62 - out * 0.3 + (floor((t - 1) * 3 + field(x / 5, y / 4, 62) * 3 + g1) / 3 - 0.5) * 0.24, 0, 1)) : sky[clamp(floor(t + g1), 0, n)];
		if (k < K0) {  // the far end
			const ex = dx / K0, ey = up / K0, r = hypot(ex, (ey - S) / C), a = atan2((ey - S) / C, ex);
			let bar = 0;
			if (ey > S) { const s = a / (PI / 12); if (abs(s - round(s)) * r * K0 * PI / 12 < 0.55 && r > 0.3) bar = 0.5; if (abs(r - 0.3) * K0 < 1 || abs(r - 0.66) * K0 < 0.7) bar = 0.55; }
			else { const s = ex * 6; if (abs(s - round(s)) * K0 / 6 < 0.5) bar = 0.5; if (ey > 0 && abs(ey * 4 - round(ey * 4)) * K0 * tallness / 4 < 0.5) bar = 0.5; }
			if (abs(ey - S) * K0 * tallness < 1.6) bar = 0.6;
			if (ey < -G + 0.09) put(x, y, dark ? sky[3] : pal.floor[grain(x, y) > 0.5 ? 3 : 4]);
			else if (bar) rib(x, y, bar); else put(x, y, pane(t));
			continue;
		}
		const z = K0 / k;
		if (where) {
			const tx = X / k, row = z * 13, tile = (floor(tx * 6 + 60.5) + floor(row)) & 1;
			let c = 2.1 + tile * 0.9 + (field(x / 19, y / 3, 80) - 0.5) * (dark ? 1.6 : 1) - (dark ? 0 : 0.2 * (1 - out));
			if (abs(tx) > 0.62) c = 0.9 + field(x / 4, y / 3, 81) * 1.4;
			if (abs(abs(tx) - 0.62) < 0.025) c = 3.6;
			if (!dark) {
				c += 1 - out; if (field(x / 11 + y / 5, y / 4, 90) > 0.58) c -= 0.9;
			} else c = min(c, 2.6 + out * 2);
			let warm = warmth(x, y);
			if (dark) for (const l of lamps) if (y > l[3]) warm += 0.9 * max(0, 1 - abs(x - l[0] + sin(y * 1.3) * 1.5) / (7 * U)) * (1 - (y - l[3]) / (H - l[3])) * (hash(y, 6) > 0.35 ? 1 : 0.2);
			const f = pal.floor[clamp(floor(c + g1), 0, 4)];
			put(x, y, warm * 1.1 > grain(x + 2, y + 1) ? mix(f, [236, 160, 70], min(0.7, 0.22 + warm * 0.3)) : f);
			continue;
		}
		const near = k / K0, rz = (1 - z) / STEP, dz = (rz - round(rz)) * STEP * far / z, half = 1.05 * pow(near, 1.1) + 0.3, s = rz * 4;
		const bars = u < S ? (u + G) * 7 : (u - S) * 8.2, db = (bars - round(bars)) / 7.6 * k * (u < S ? dx / far * tallness : 0.9);
		if (u < -G + 0.16) {
			const sx = z * 40, sy = (u + G) * 25; 
			shade(x, y, 0.42 + hash(floor(sx + (floor(sy) & 1) * 0.5), floor(sy)) * 0.2 - (sy - floor(sy) < 0.14 ? 0.2 : 0) + (u > -G + 0.14 ? 0.25 : 0), pal.stone);
			const i = (y * W + x) * 4;
			if (out < 1) for (let c = 0; c < 3; c++) p.d[i + c] += ((dark ? sky[3] : pal.floor[4])[c] - p.d[i + c]) * (1 - out) * 0.85;
		} else if (abs(dz) < half) rib(x, y, 0.42 + dz / half * 0.42 * (X * (lx - cx) > 0 ? 1 : -1) + (abs(dz) < half * 0.3 ? 0.12 : 0));
		else if (abs(u - S) * k < 1 + near * 0.9) rib(x, y, 0.62 - (u - S) * k * 0.2);
		else if (abs(db) < 0.35 + near * 0.22) rib(x, y, 0.42 - db * 0.2);
		else if (abs(s - round(s)) * STEP / 4 * far / z < 0.3 + near * 0.16) rib(x, y, 0.36);
		else {
			const a = floor(s), b = floor(bars), lean = hash(a * 7 + (X > 0 ? 3 : 0), b);
			t += (lean - 0.5) * (0.3 + out * 0.9) + (bars - b - 0.5) * 0.5 * out;
			if (lean > 0.86) t += 0.8 * out;
			const mist = field(x / 7, y / 7, 300) * smooth(0.55, -0.1, u) * out;
			if (mist > 0.42) t += dark ? 0.9 : 1.3;
			if (dark && hash(floor(x), floor(y / 5)) > 0.95) t += out * 1.3;
			put(x, y, pane(t));
			if (dark) { const q = exp(-pow(hypot((x - cx) / (W * 0.5) + 0.62, (y / H - 0.2) * 1.3) * 2.6, 2)) * (0.3 + cloud) * out * 1.3; if (q > 0.1) { pic = g; put(x, y, [150, 205, 205], floor(q * 6 + g1) * 26); pic = p; } }
		}
	}
	hall = done(); pic = g; storm = done();
}

const ironwork = () => dark ? [list('030a12 071824 10303b 33676b a4d6c2'), DARK.wood[1]] : [list('17484f 286a6c 489290 8ac4b8 e2f6ea')];

// The spiral staircase
function stairs(x, foot, R, top) {
	const set = ironwork(), rise = max(4, R * 0.21), fine = R > 17, n = ceil((foot - top) / rise), turn = fine ? 0.5 : 0.7;
	for (let pass = 0; pass < 2; pass++) {
		if (pass) for (let y = top; y < foot + 2; y++) for (let a = fine ? -2 : 0; a < (fine ? 3 : 2); a++) shade(x + a, y, 0.45 + a * 0.16 + (y % 24 < 2 ? 0.25 : 0), set);
		for (let i = 0; i < n; i++) {
			const a0 = i * turn + 0.6;
			if ((sin(a0 + turn / 2) > 0) !== (pass === 1)) continue;
			const y = foot - i * rise;
			for (let r = 2; r <= R; r += 0.5) for (let a = 0; a <= turn; a += 0.5 / R) {
				const X = x + cos(a0 + a) * r, Y = y + sin(a0 + a) * r * 0.3, hole = r > 5 && r < R - 2 && (floor(r / 2.4) + floor(a * 9)) & 1;
				shade(X, Y + 1, 0.12, set);
				shade(X, Y, pass ? (hole ? 0.34 : 0.62) : 0.28 + (hole ? 0 : 0.14), set);
			}
			for (let j = 0; j < (fine ? 2 : 1); j++) {
				const a = a0 + j * turn / 2, X = x + cos(a) * R, Y = y + sin(a) * R * 0.3 - j * rise / 2;
				for (let b = 0; b < R * 0.62; b++) shade(X, Y - b, (pass ? 0.55 : 0.3) + (b === round(R * 0.3) ? 0.3 : 0), set);
			}
			for (let a = 0; a < turn; a += 0.02) for (let b = 0; b < 2; b++) shade(x + cos(a0 + a) * R, y - a / turn * rise + sin(a0 + a) * R * 0.3 - R * 0.62 - b, (pass ? 0.66 : 0.34) + b * 0.2, set);
		}
	}
}

function lamp(l) {
	const [x, y, , foot] = l, set = ironwork(), r = l[4] && max(3.6, l[4] * U);
	for (let b = y + r; b < foot; b++) { const wide = b > foot - 7 * U ? 3 : b > foot - 12 * U || (b - y) % (26 * U) < 2 ? 2 : 1; for (let a = -wide; a <= wide; a++) shade(x + a, b, 0.4 + a / wide * 0.25, set); }
	for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
		const q = hypot(a, b) / r;
		if (q <= 1) put(x + a, y + b, dark ? (q < 0.55 ? [255, 250, 214] : q < 0.82 ? [255, 226, 140] : [250, 180, 82]) : mix([255, 255, 250], [150, 205, 210], clamp((a + b) / r * 0.5 + 0.2, 0, 1)));
	}
	for (let a = -4; a < 5; a++) { shade(x + a * U, y + r, 0.6, set); if (abs(a) < 3) { shade(x + a * U, y - r, 0.7, set); } }
	for (let b = 0; b < 4 * U; b++) shade(x, y - r - b, 0.8, set);
}

const PARROT = '....RRRR|..RRRRRRR|.RWWRRRRRR|KWWKWRRRRR|KKWWWRRRRRr|KK.WWRRRRRr|K..RRRRRRRrr|...RRRRRRRRr|...RRRRRRRRrr|..RRRRRYYRRrr|..RRRRYYYYRrr|..RRRRYYYBBrr|..RRRRGYBBBBr|..rRRRGBBBBBb|...RRRRBBBBBb|...rRRRBBBBbb|....RRRRBBBbb|....kRkRRBBbb|.......RRRBbb|........RRBbb|........RRRBb|.........RRBb|.........rRRb|..........RRb|..........rRB|...........RR|...........rR|............r'.split('|');
function parrot(colors, flip) {
	plane(13, PARROT.length);
	PARROT.forEach((line, y) => [...line].forEach((m, x) => m !== '.' && put(flip ? 12 - x : x, y, colors[m])));
	return done();
}

function can(x, y, set) {
	const r = 8 * U;
	for (let b = 0; b < r * 1.5; b++) for (let a = -r; a <= r; a++) shade(x + a, y - b, 0.45 - a / r * (lx > x ? -0.3 : 0.3) + (b > r * 1.35 || b < 1 || abs(b - r) < 1 ? 0.2 : 0), set);
	for (let k = 0; k <= 1; k += 0.03) { for (let b = 0; b < 3 * U; b++) shade(x + r + k * r * 1.5, y - r * 0.3 - k * r * 1.5 + b, 0.5 - b * 0.08, set); shade(x - r - sin(k * PI) * r * 0.8, y - r * 0.3 - k * r, 0.6, set); shade(x - r * cos(k * PI) * 0.8, y - r * 1.5 - sin(k * PI) * r * 0.8, 0.7, set); }
	for (let b = -3; b < 4; b++) for (let a = 0; a < 3; a++) shade(x + r * 2.5 + a * U + b * 0.5 * U, y - r * 1.9 + b * U, 0.75 - a * 0.1, set);
}

function bench(x, y, wide, set) {
	const t = 15 * U;
	for (let a = 0; a <= wide; a++) {
		for (let b = 0; b < 3; b++) { const Y = y - t * 0.95 + b * 3 * U; shade(x + a, Y, 0.66, set); shade(x + a, Y + 1, 0.44, set); shade(x + a, y - t * 0.38 + b, 0.8 - b * 0.22, set); }
	}
	const iron = ironwork();
	for (const e of [1, wide - 1]) for (let b = 0; b < t; b++) for (let a = 0; a < 2; a++) { shade(x + e + a, y - b, 0.45, iron); if (b < t * 0.38) shade(x + e + a + 3, y - b + 2, 0.5, iron); }
}

// A hanging basket, which swings
function basket(x, y, r, set, id) {
	const p = plane(round(r * 5), round(y + r * 5)), m = p.W / 2;
	p.ox = x - m;
	for (let b = 0; b < y - r; b++) if (b % 3) shade(m, b, 0.55, ironwork());
	for (let k = 0; k <= 1; k += 0.02) for (const q of [-1, 0, 1]) shade(m + q * k * r, y - r * 1.5 + k * r * 1.5, 0.5, ironwork());
	for (let k = 0; k < 9; k++) { const a = PI * (k + 0.5) / 9; frond(m + cos(a) * r * 0.5, y, -a, r * 1.5, a > PI / 2 ? -2.3 : 2.3, r * 0.3, 0.4, green2, -0.05); }
	for (let b = 0; b < r; b++) for (let a = -r; a <= r; a++) if (hypot(a / r, b / r) <= 1) shade(m + a, y + b, 0.4 + (lx > x ? a : -a) / r * 0.2 + ((round(a + b) % 4 === 0 || round(a - b) % 4 === 0) ? 0.22 : -0.08), dark ? DARK.wood : LIGHT.wood);
	for (const k of [0, 1, 2, 5, 6, 7]) {
		let X = m - r + k * r / 3.5, Y = y + 2;
		for (let i = 0; i < r * (0.9 + hash(k, id) * 2.2); i++) { Y += 1; X += sin(i * 0.3 + k) * 0.25; shade(X, Y, 0.3, green); if ((i + k * 3) % 7 === 4) leaf(X, Y, i & 1 ? 0.7 : 2.4, 4.5 * U + 1, 2 * U, 0.3, HEART, green, 0.05, 1); }
	}
	for (let k = 0; k < 9; k++) orchid(m + ((k * 0.618) % 1 - 0.5) * r * 2.2, y - r * (0.75 - k * 0.085), 4.8 * U + 0.8, k % 4 === 2 ? petal[0] : set, petal[0]);
	return { c: done(), x: round(x - m), id };
}

function water() {
	const { x, y, rx, ry } = pond, pal = dark ? DARK : LIGHT;
	for (let b = -ry - 4; b < ry + 9 * U; b++) for (let a = -rx - 5; a <= rx + 5; a++) {
		const q = hypot(a / rx, b / ry), lip = hypot(a / (rx + 5), b / (ry + 3)), face = hypot(a / (rx + 5), (b - 7 * U) / (ry + 3)), X = round(x + a), Y = round(y + b);
		if (q < 1) {
			let t = 1.4 + field(X / 13, Y / 1.7, 130) * 2.4 + (b / ry) * -0.9 + (q > 0.94 && b < 0 ? -1 : 0);
			const l = dark ? max(0, 1 - abs(X - lamps[1][0] + sin(Y * 1.1) * 2) / (5 * U)) * (hash(Y, 3) > 0.3 ? 1 : 0) : 0;
			if (dark && abs(a + rx * 0.28 + sin(Y) * 2) < 7 * U && hash(Y, 4) > 0.45) t += 1.8;
			const c = pal.water[clamp(floor(t + grain(X, Y)), 0, 6)];
			put(X, Y, l > grain(X, Y) ? [250, 190, 96] : c);
		} else if (lip <= 1) shade(X, Y, 0.72 + (hash(floor(atan2(b * 4, a) * 9), 5) - 0.5) * 0.2, pal.stone);
		else if (face <= 1 && b > 0) shade(X, Y, 0.34 + (hash(floor(a / 8 + (floor(b / 4) & 1) * 0.5), floor(b / 4)) - 0.5) * 0.22 - (abs(a % 8) < 1 ? 0.1 : 0), pal.stone);
	}
}

function pad(x, y, r, flower) {
	const ry = r * 0.3, rim = petals([214, 74, 92]);
	for (let b = -ry - 1; b <= ry + 3 * U; b++) for (let a = -r; a <= r; a++) {
		const q = hypot(a / r, b / ry), an = atan2(b / ry, a / r);
		if (q <= 1) {
			const s = an * 9 / PI, v = abs(s - round(s)) * q * r * 0.25 < 0.28;
			shade(x + a, y + b, q > 0.86 ? 0.84 : 0.52 + (v ? 0.18 : 0) - (q > 0.72 && b < 0 ? 0.2 : 0) + a / r * 0.08, green);
		} else if (b > 0 && hypot(a / r, (b - 2.4 * U) / ry) <= 1) shade(x + a, y + b, 0.5, rim);
	}
	if (!flower) return;
	for (let k = 0; k < 9; k++) { const a = -PI * (0.06 + k * 0.11); leaf(x, y - 1, a, r * (0.42 + 0.14 * sin(-a)), r * 0.11 + 0.5, 0, PETAL, flower, k % 2 * 0.15, 1); }
	ball(x, y - 2 * U, 2 * U, 1.4 * U, petal[0], 0.3, 0);
}

function plants() {
	const pal = dark ? DARK : LIGHT, floorY = H * 0.8, R = (x) => W - x, m = M, [gold, rose, lilac, coral] = petal;
	plane(W, H);
	const fan = (x, y, n, from, to, len, wid, kind, set, add, bend, fern) => {
		for (let i = 0; i < n; i++) {
			const a = from + (to - from) * ((i * 0.618 + 0.2) % 1), b = (cos(a) < 0 ? -1 : 1) * bend * (fern ? 1 : 0.6 + abs(cos(a))), l = len * (0.8 + hash(i, round(x)) * 0.32), tone = add + (i / n - 0.5) * 0.18;
			if (fern) frond(x, y, a, l, b, wid, kind, set, tone); else leaf(x, y, a, l, wid, b, kind, set, tone, 0.45 + hash(i, 8) * 0.5);
		}
	};
	const ferns = (...a) => fan(...a, 1);
	ferns(m * 0.66, H * 0.6, 11, -3, -0.1, 52 * U, 12 * U, 0.5, green2, -0.2, 1.5);
	stem(m * 0.66, H * 0.8, -PI / 2, H * 0.2, 0, 2, 2, pal.wood, -0.1);
	fan(m * 0.9, H * 0.79, 9, -2.9, -0.2, 32 * U, 6 * U, OVAL, green2, -0.16, 1);
	ferns(R(m * 0.2), H * 0.79, 9, -2.9, -0.4, 62 * U, 13 * U, 0.4, green2, -0.2, 1.3);
	fan(R(m * 0.78), H * 0.79, 9, -2.9, -0.3, 30 * U, 6 * U, OVAL, green2, -0.14, 1);
	stairs(m * 0.68, H * 0.87, 25 * U, -10);
	lamp(lamps[2]); lamp(lamps[0]);
	const tx = R(m * 0.36), ty = H * 0.46;
	for (let y = ty; y < floorY; y++) { const r = (3.4 + 2 * smooth(floorY - 30 * U, floorY, y)) * U; for (let a = -r; a <= r; a++) shade(tx + a + sin(y / 40) * 3, y, 0.4 + a / r * -0.2 + (hash(round(a / 2), floor((y + abs(a)) / 3)) - 0.5) * 0.5, pal.wood); }
	ferns(tx, ty, 17, -3.5, 0.36, 74 * U, 15 * U, 0.45, green, -0.02, 1.75);
	bench(R(m * 0.94), pond.y - H * 0.045, 36 * U, pal.wood);
	lamp(lamps[1]);
	water();

	calmDown(); mid = done();

	plane(W, H);
	[[-0.5, -0.1, 15, 1], [0.38, 0.35, 17, 2], [-0.02, -0.5, 11, 0], [0.62, -0.28, 12, 0], [-0.72, 0.42, 10, 0]].forEach(([a, b, r, f]) => pad(pond.x + a * pond.rx, pond.y + b * pond.ry, r * U, f ? [0, rose, petals([255, 236, 220])][f] : 0));
	// The banana at the left
	const bx = m * 0.17, by = H * 0.6;
	for (let y = by - 6; y < H; y++) { const r = (5 + 3.5 * (y - by) / (H - by)) * U; for (let a = -r; a <= r; a++) shade(bx + a, y, 0.42 + a / r * 0.25 + ((y + a * 2) % 23 < 2 ? -0.2 : 0) + (abs(a - sin(y / 30) * r * 0.6) < 0.7 ? 0.15 : 0), green); }
	[[-2.45, 120, 17, -0.5, -0.14], [-1.2, 104, 15, 0.9, -0.16], [-2.75, 92, 15, -0.9, -0.12], [-0.25, 84, 14, 1.3, -0.1], [-2.2, 128, 17, -0.8, -0.06], [-1.02, 118, 17, 1.15, -0.02], [-1.9, 142, 17, -0.3, 0.02], [-1.42, 150, 18, 0.62, 0.05], [-0.62, 96, 16, 1.5, 0.1]].forEach(([a, l, wd, b, add]) => {
		const e = stem(bx, by, a, 12 * U, 0, 1.6, 1, green, 0.1);
		leaf(e[0], e[1], a, l * U, wd * U, b, BANANA, green, add, 0.55);
	});
	ferns(m * 0.44, H * 0.95, 11, -3, -0.15, 46 * U, 10 * U, 0.4, green, 0, 1.6);
	fan(m * 0.6, H * 0.99, 8, -2.7, -0.4, 34 * U, 4 * U, STRAP, green2, 0.04, 1.2);
	spray(m * 0.58, H * 0.96, -1.9, 52 * U, 1.7, 8, 7 * U, rose, gold);
	spray(m * 0.62, H * 0.96, -1.5, 38 * U, 1.5, 7, 6 * U, lilac, gold);
	can(m * 0.84, H * 0.955, dark ? [list('2a1426 57262e 8f4434 c87848 f4c48c'), list('2c1a1c 643420 b06a2c eaa848 fff0b0')] : [list('9c3c34 cf5a3c f0834a ffb468 ffe6b0')]);
	[[0.02, 0.8, -0.7, 40], [0.24, 0.86, -1.9, 36], [0.02, 0.93, -0.25, 42], [0.3, 1, -1.2, 36]].forEach(([x, y, a, l], i) => { stem(m * x, H * y + 20 * U, -PI / 2, 20 * U, 0, 1, 1, green2, 0); leaf(m * x, H * y, a, l * U, l * 0.47 * U, (i & 1 ? -1 : 1) * 0.5, SPLIT, green2, 0.05, 0.75); });
	// The monstera at the right
	stem(R(4), H, -PI / 2, H * 0.62, -0.1, 2, 1.4, pal.wood, 0);
	[[0.03, 0.42, -2.3, 34], [0.02, 0.52, 2.9, 42], [0.05, 0.62, -2.6, 40], [0.03, 0.72, 2.7, 46], [0.02, 0.86, 3, 44], [0.16, 0.9, -2.2, 40], [0.1, 1, -2.7, 42]].slice(0, m > 90 ? 7 : 5).forEach(([x, y, a, l], i) => leaf(R(m * x), H * y, a, l * U, l * 0.48 * U, i & 1 ? -0.5 : 0.4, SPLIT, i % 3 ? green : green2, 0.02, 0.8));
	if (m > 90) {
		ferns(R(m * 0.4), H * 1.01, 10, -3, -0.2, 36 * U, 9 * U, 0.4, green2, 0.02, 1.5);
		fan(R(m * 0.7), H * 1, 8, -2.8, -0.3, 30 * U, 4 * U, STRAP, green, 0.02, 1.3);
		spray(R(m * 0.68), H * 0.98, -1.2, 30 * U, -1.8, 6, 6.6 * U, gold, rose);
		spray(R(m * 0.24), H * 0.97, -1.7, 32 * U, -1.5, 6, 7 * U, coral, gold);
	}
	// Fronds from above
	ferns(-4, H * 0.1, 3, -0.5, 0.5, 70 * U, 15 * U, 0.5, green, -0.06, 0.9);
	ferns(R(-4), H * 0.02, 4, 2.2, 3.5, 74 * U, 15 * U, 0.5, green, -0.06, 0.7);
	calmDown(); front = done();
	baskets = [basket(R(m * 0.74), H * 0.25, 13 * U, rose, 1), basket(m * 0.89, H * 0.15, 12 * U, coral, 3)];
}

// The way of the vine: up the second rib, on both sides
function trellis() {
	const k = K0 / (1 - STEP);
	vinePath = [];
	for (let i = 0; i < 400; i++) {
		const u = -G + i / k, a = (u - S) / 0.86, x = u < S ? k : cos(a) * k, y = vy - (u < S ? u : S + sin(a) * C) * k * tallness;
		if (y * P < 50 || x * P < 440) break;
		vinePath.push([x + sin(i * 0.22) * 2.2, y]);
	}
	vineLeaf = []; bloom = [];
	for (let q = 0; q < 2; q++) for (let z = 0; z < 3; z++) { plane(17, 17); leaf(8, 8, q ? 2.5 : 0.6, 3 + z * 2, 1.4 + z, 0.4, HEART, [pal().green[0]], 0.16, 0.9); vineLeaf.push(done()); }
	for (let c = 0; c < 3; c++) for (let z = 0; z < 4; z++) {
		plane(21, 21); const r = 1.6 + z * 1.9, set = [petal[[1, 0, 2][c]][0].map((v, i) => i ? v : mix(v, petal[1][0][2], 0.3))];
		for (let k = 0; k < (z ? 5 : 1); k++) leaf(10, 10, c * 0.5 - 1.6 + k * 1.2566, r, r * 0.56 + 0.3, 0, PETAL, set, 0.14, 1);
		if (z > 1) ball(10, 10, z - 0.6, z - 0.6, [list('c8641e f0a030 ffd65a fff0a0 fffbe0')], 0.2, 0);
		bloom.push(done());
	}
	drawn = -1;
	vine = new OffscreenCanvas(W, H);
}
const pal = () => dark ? DARK : LIGHT;

function growVine() {
	const n = vinePath.length, at = floor(grown * n);
	if (at === drawn) return;
	drawn = at;
	const g = vine.getContext('2d'), c = pal().green[0];
	g.clearRect(0, 0, W, H);
	for (let q = -1; q < 2; q += 2) {
		for (let i = 0; i < at; i++) {
			const [x, y] = vinePath[i], X = round(cx + q * x);
			g.fillStyle = i & 2 ? sap[0] : sap[1];
			g.fillRect(X, round(y), i < at - 14 ? 2 : 1, 2);
		}
		for (let i = 5; i < at; i += 6) {
			const [x, y] = vinePath[i], s = i / 6 & 1, z = min(2, floor((at - i) / 7));
			g.drawImage(vineLeaf[s * 3 + z], round(cx + q * x) + (s ? -9 : -7), round(y) - 8);
		}
		for (let i = 30, k = 0; i < at - 6; i += 8 + floor(hash(k++, 21) * 20)) {
			const [x, y] = vinePath[i], big = hash(k, 22), z = min(big > 0.45 ? 3 : big > 0.15 ? 2 : 1, floor((at - i - 6) / 6));
			g.drawImage(bloom[floor(hash(k, 23) * 3) * 4 + z], round(cx + q * x) - 10 + round((hash(k, 24) - 0.5) * 13), round(y) - 10);
			lastBloom = i;
		}
	}
}
let sap = ['#000', '#000'];

// Butterflies: open, half open, closed, the left half of each
const WINGS = ['aaa..|abbaaK|aabbaK|.aaaaK|.bbbaK|.bab.|..b..', '..aa.|..abaK|..abaK|..aaaK|...bbK|...b.', '....a|....aK|....aK|....bK|....bK|'].map((s) => s.split('|'));
function butterflies() {
	flies = [petal[0], petal[1], petal[2], petal[3]].map((set) => WINGS.map((rows) => {
		plane(11, 7); const c = { a: set[0][3], b: set[0][1], K: dark ? [6, 12, 24] : [60, 30, 60] };
		rows.forEach((line, y) => [...line].forEach((m, x) => { if (m !== '.') { put(x, y, c[m]); put(10 - x, y, c[m]); } }));
		return done();
	}));
}

function build() {
	if (!ctx || !w || !h) return;
	P = PIXEL; W = ceil(w / P); H = ceil(h / P); leafId = 0;
	const c = FOLLOW_THEME && theme && theme.colors, wide = room() > 90, vivid = (k) => {
		const a = max(...k), b = min(...k); return k.map((v) => 255 * clamp((dark ? 0.62 : 0.6) + ((v - b) / (a - b || 1) - 0.5) * 0.84, 0, 1));
	};
	petal = [rgb(c ? c.accent : COLOR_A), rgb(c ? c.accent2 : COLOR_B), rgb(c ? c.accent3 : COLOR_C), [255, 106, 64]].map((k) => petals(vivid(k)));
	cx = W / 2; vy = H * 0.64;
	K0 = (w < 1100 ? w * 0.36 : max(460, w * 0.205)) / P;
	tallness = H * 0.4 / K0;
	M = (wide ? room() : w * 0.4) / P;
	U = H / 325 * clamp(room() / (h * 0.5), 0.66, 1) * PLANTS;
	green = pal().green; green2 = pal().deep;
	lx = W - M * 0.5; ly = H * 0.17;
	lamps = [[M * 0.42, H * 0.725, 72 * U + 14, H * 0.87, 5.5], [W - M * 0.66, H * 0.53, 74 * U + 14, H * 0.81, 6.5], [M * 0.87, H * 0.55, 62 * U + 14, H * 0.83, 6], [W - M * 0.1, H * 0.8, 50 * U, H, 0]];
	pond = { x: W - M * 0.5, y: H * (M > 90 ? 0.86 : 0.78), rx: M * 0.43, ry: 19 * U };
	sap = [css(green[0][2]), css(green[0][4])];
	building(); plants(); trellis(); butterflies();
	const night = (m) => { m.W = '#fff6ea'; m.K = m.k = '#2a2438'; for (const k in m) m[k] = dark ? mix(rgb(m[k]), [20, 40, 80], 0.2) : rgb(m[k]); return m; };
	parrotA = parrot(night({ R: '#f0392f', r: '#a81f3c', Y: '#ffcf3a', G: '#4cc06a', B: '#2f8cf0', b: '#2450b4' }), true);
	parrotB = parrot(night({ R: '#ffb52e', r: '#d8782a', Y: '#54c98a', G: '#3cb0c8', B: '#1f9be8', b: '#1f5cc0' }), false);
}

function size(d) {
	w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

const fade = (v) => { ctx.globalAlpha = v; };
const draw = (c, x, y) => ctx.drawImage(c, round(x) * P * dpr, round(y) * P * dpr, c.width * P * dpr, c.height * P * dpr);
const dot = (x, y, a, b) => ctx.fillRect(round(x) * P * dpr, round(y) * P * dpr, a * P * dpr, b * P * dpr);
// Drawn in strips that each lean a little further
function swaying(c, x, strip, amount, pivotTop, speed, phase) {
	const s = P * dpr, n = ceil(c.height / strip);
	for (let i = 0; i < n; i++) {
		const y = i * strip, k = pivotTop ? y / c.height : 1 - y / c.height, hh = min(strip, c.height - y);
		if (!pivotTop) for (const e of [0, c.width - 4]) ctx.drawImage(c, e, y, 4, hh, e * s, y * s, 4 * s, hh * s);
		ctx.drawImage(c, 0, y, c.width, hh, round(x + sin(time * speed + phase + k * 1.4) * amount * k) * s, y * s, c.width * s, hh * s);
	}
}

function ring(x, y) { for (let i = 0; i < RINGS; i++) if (ringT[i] < 0) { ringT[i] = 0; ringX[i] = x; ringY[i] = y; return; } }

function pondLife(dt) {
	const { x, y, rx, ry } = pond, calm = side(x * P) < 0.3 ? 0.35 : 1;
	for (let i = 0; i < GOLDFISH; i++) {
		const sp = (0.1 + hash(i, 71) * 0.08) * (i & 1 ? -1 : 1), ph = hash(i, 72) * 6.28, q = 0.45 + hash(i, 73) * 0.38;
		for (let j = 7; j >= 0; j--) {
			const a = time * sp + ph - j * 1.5 / rx / q * (i & 1 ? -1 : 1), px = x + cos(a) * rx * q + sin(a * 3) * 3, py = y + sin(a) * ry * q + (j > 4 ? sin(time * 4 + i + j) * 0.7 : 0);
			fade(calm);
			ctx.fillStyle = i % 3 === 2 && j > 1 && j < 5 ? '#fff0dc' : j < 2 ? '#ffc060' : '#ff7a2e';
			dot(px, py - (j > 0 && j < 4 ? 1 : 0), 2, j > 0 && j < 4 ? 3 : j < 6 ? 2 : 1);
		}
	}
	ctx.fillStyle = dark ? '#d4f4e0' : '#ffffff';
	for (let i = 0; i < RINGS; i++) {
		if (ringT[i] < 0) continue;
		ringT[i] += dt;
		const t = ringT[i], fall = 1.1;
		if (t < fall) {
			const Y = ringY[i] * pow(t / fall, 2);
			fade(calm);
			dot(ringX[i], Y, 1, 3 + round(t * 9));
			continue;
		}
		const a = t - fall, life = 3.2;
		if (a > life) { ringT[i] = -1; continue; }
		if (a < 0.35) { fade(calm); for (let k = -1; k < 2; k++) dot(ringX[i] + k * (1 + a * 9), ringY[i] - 1 - sin(a / 0.35 * PI) * (k ? 3 : 6), 1, 1); }
		for (let b = 0; b < 3; b++) {
			const r = (a - b * 0.4) * rx * 0.19;
			if (r < 1) continue;
			fade(calm * pow(1 - a / life, 0.7));
			const n = round(r * 5) + 6;
			for (let k = 0; k < n; k++) {
				const px = ringX[i] + cos(k / n * 2 * PI) * r, py = ringY[i] + sin(k / n * 2 * PI) * r * 0.27;
				if (hypot((px - x) / rx, (py - y) / ry) < 0.97) dot(px, py, 1, 1);
			}
		}
	}
	fade(1);
}

function rain() {
	for (let i = 0; i < RAIN; i++) {
		const sp = 0.05 + hash(i, 31) * 0.1, t = (time * sp + hash(i, 32)) % 1, k = K0 / (1 - STEP * (0.12 + hash(i, 33) * 2.6)), q = i & 1 ? 1 : -1;
		const run = t + sin(t * 40 + i) * 0.012, u = 1.9 - run * 2, a = (u - S) / 0.86, X = cx + q * (u < S ? k : cos(a) * k), Y = vy - (u < S ? u : S + sin(a) * C) * k * tallness, f = side(X * P);
		if (Y < -5 || u < -0.08 || f < 0.15) continue;
		ctx.fillStyle = '#a9dccb';
		fade(0.24 * f);
		dot(X, Y - 7, 1, 7);
		fade(0.85 * f);
		dot(X, Y, 1, 2);
	}
	fade(1);
}

function fly(c, x, y, i) { draw(flies[c][[0, 1, 2, 1][floor(time * (7 + i % 3) + i) % 4]], x - 5, y - 3); }

function act(dt) {
	const busy = state !== 'idle', writing = state === 'writing';
	if (busy && !writing) want = 0.1;
	else if (writing) { want = min(1, want + dt * 0.006); stay = VINE_STAYS; }
	else if ((stay -= dt) < 0) want = 0.1;
	const v = (want - grown) * (want > grown ? 0.9 : busy ? 1.3 : 0.16);
	grown = clamp(grown + clamp(v, -0.3, 0.14) * dt, 0.1, 1);
	if (flash >= 0) { flash += dt / 3.5; if (flash > 1) flash = -1; }
	else if (dark && LIGHTNING > 0 && !reduced && (flashWait -= dt) < 0) { flash = 0; flashWait = LIGHTNING * (0.6 + chance() * 0.8); }
	if (leaving >= 0) { leaving += dt / 11; if (leaving > 1) leaving = -1; }
	if (reduced || (!busy && !DRIP_EVERY)) return;
	dripWait -= dt;
	if (dripWait < 0) {
		const a = chance() * 6.28, q = 0.25 + chance() * 0.5;
		ring(pond.x + cos(a) * pond.rx * q, pond.y + sin(a) * pond.ry * q);
		dripWait = busy && !writing ? 0.35 + chance() * 0.4 : DRIP_EVERY * (0.5 + chance());
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!hall || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.25 : 1)) % 62832;
	act(dt);
	ctx.imageSmoothingEnabled = false;
	fade(1);
	draw(hall, 0, 0);
	if (flash >= 0) { fade(pow(sin(flash * PI), 2) * (0.75 + 0.25 * sin(flash * 17))); draw(storm, 0, 0); fade(1); }
	if (dark) rain();
	draw(mid, 0, 0);
	pondLife(dt);
	growVine();
	draw(vine, 0, 0);
	for (const b of baskets) { fade(w < 1100 ? 0.25 : 1); swaying(b.c, b.x, 6, SWAY * 2.4, true, 0.7, b.id * 2); }
	fade(1);
	if (PARROTS && room() > 90) {
		const nod2 = sin(time * 0.43 + 2) > 0.9 ? 1 : 0;
		draw(parrotB, W - M * 0.84, pond.y - H * 0.045 - 15 * U - 17 + nod2);
	}
	swaying(front, 0, 5, SWAY * 1.5, false, 0.55, 0);
	if (PARROTS && room() > 90) draw(parrotA, M * 0.68 + 25 * U - 8, H * 0.45 + (sin(time * 0.6) > 0.93 ? 1 : 0));
	if (!dark) for (let i = 0; i < BUTTERFLIES; i++) {
		const q = i & 1, X = M * (0.5 + 0.38 * sin(time * (0.11 + i * 0.013) + i * 2)), Y = H * (0.5 + 0.28 * sin(time * (0.17 + i * 0.01) + i * 1.7)) + sin(time * 2.3 + i) * 3;
		fade(w < 1100 ? 0.4 : 1);
		fly(i % 4, q ? X : W - X, Y, i);
	}
	if (leaving >= 0) {
		const t = smooth(0.12, 1, leaving), i = min(vinePath.length - 1, leavingFrom), [x, y] = vinePath[i];
		fade(1);
		for (let q = -1; q < 2; q += 2) fly(q > 0 ? 0 : 3, cx + q * (x + 4 + t * M * 0.9 + sin(t * 14) * 9 * t), y - t * (y + 12) * 0.9 - abs(sin(t * 19)) * 8 * t * (1 - t) * 4 - 2, leaving < 0.12 ? 0 : 1);
	}
	fade(1);
}
let leavingFrom = 0, lastBloom = 0;

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			size(d);
			requestAnimationFrame(frame);
			break;
		case 'resize':
			if (ctx) size(d);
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
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced && drawn > 36) { leaving = 0; leavingFrom = lastBloom; }
			if (d.state !== state) dripWait = 0;
			state = d.state;
			if (state === 'writing') want = min(1, want + (d.chars || 0) / VINE_LETTERS);
			break;
		case 'mousedown':
			if (!reduced && pond && hypot((d.x / P - pond.x) / pond.rx, (d.y / P - pond.y) / pond.ry) < 0.9) ring(d.x / P, d.y / P);
			break;
	}
};
