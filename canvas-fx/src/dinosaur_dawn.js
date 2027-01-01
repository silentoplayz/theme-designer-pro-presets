/**
 * Title: Dinosaur Dawn
 * Description: A prehistoric valley in pixel art: a long-necked giant feeds from a tree fern with her calf below, a stegosaurus drinks, a volcano smokes. She looks down and blinks while the AI thinks, a herd crosses and the volcano puffs while it writes, and pterosaurs rise and the calf looks up when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED        = 1;     // how fast everything moves (0-3)
const GIANT        = 1;     // size of the long-necked giant (0.6-1.2)
const PLATED       = 1;     // size of the stegosaurus (0.6-1.2)
const CALF         = true;  // the giant's calf
const HERD         = 5;     // animals in the herd that crosses while the AI writes (0-7)
const FLOCK        = 9;     // pterosaurs that rise when an answer is done (0-14)
const GLIDE_EVERY  = 45;    // average seconds between pterosaurs that glide past; 0 for none (0-300)
const PUFF_EVERY   = 2;     // average seconds between puffs of the volcano while the AI rests; 0 for none (0-60)
const LAVA         = 1;     // brightness of the lava and its light (0-1)
const FIREFLIES    = 26;    // fireflies in Dark, dragonflies and pollen in Light (0-60)
const STARS        = 120;   // stars, in Dark only (0-240)
const MIST         = 0.7;   // strength of the mist over the river (0-1)
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the lava, the plates and the mushrooms from the theme's accents
const COLOR_A      = '#ffb066';  // the lava's glow
const COLOR_B      = '#f2705c';  // the stegosaurus's plates
const COLOR_C      = '#6fd6b8';  // mushrooms and fireflies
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

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], P = PIXEL;
const { floor, round, max, min, abs, sin, cos, ceil, hypot, pow, exp, sqrt, random } = Math;
let canvas, ctx, low, lo, w = 0, h = 0, dpr = 1, W = 0, H = 0, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, pal, back, fore, grass, mist, glow, state = 'idle';
let big, kid, steg, walkers = [], wings = [], puffs = [], flock = [], vent = [0, 0], acc = [];
let turn = 0, chew = 0, blink = 3, calfUp = 0, calfHold = 0, sip = 1, sipWait = 20, herd = 0, herdX = -1, puffWait = 2, glideWait = 12;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (s) => { const n = parseInt(String(s).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => `rgb(${c.map(round).join(',')})`;
const list = (s) => s.split(' ').map((v) => rgb('#' + v));
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
// A color of a ramp, dithered between its steps; t from 0 to 1
const pick = (ramp, t, x, y) => ramp[clamp(floor(t * (ramp.length - 1) + grain(x, y)), 0, ramp.length - 1)];

// Ramps run from shadow to light. hide, mark and pale are the giant's; green ones the jungle's, far to near
const DARK = {
	sky: list('090b27 0c1031 10173d 141f49 182a54 1c385e 234a68 2f6070 467c78 78a088'), moon: list('b9c6a4 d9dcb0 f1ecc4 fffbe0'),
	red: list('1d1438 41193f 7c2744 c2413c f47a3c ffc062'),
	rock: list('121433 1a1b40 27254e 3a2f59 55395f'), woods: [list('1a3354 1f4059 28505f 356468'), list('11233f 153148 1b4250 286056'), list('0a142c 0e2036 133040 1f4d4a 3c7a5c')],
	leaf: list('070d22 0b1a2e 10293a 184243 276550 4c925f 9cc98a'), bank: list('070a1e 0b1229 101d33 162c3c 204347 34604f'),
	water: list('10204a 173060 22487a 3a7090 74a8a4 d4dcb4'), haze: rgb('#2c5a6a'), calm: rgb('#101c38'), bark: list('0a0d22 161631 28233f 47364b 7c6658'),
	hide: list('0e1438 182656 24406e 386886 589a9c 92c8a8 f0f6c8'), mark: list('0a0c2c 141440 241e58 372c6e 544482 7c6c9c d8d8c0'), pale: list('141a40 22305a 365076 54788e 84aaa0 b8d4b4 eef4cc'),
	hide2: list('0a1228 10233a 17384a 23545a 38786a 6caa80 cfe8ac'), mark2: list('0a0e26 0f1a34 152a42 1e4050 2f5c5e 548870 b4d498')
};
const LIGHT = {
	sky: list('8ed4e2 a6dfe6 c0e8e4 d8efe0 ecf3dc fbf1d6 ffe9c4 ffdfae ffd498 ffe7ae'), moon: list('ffc862 ffdc86 fff0b6 fffbe2'),
	red: list('b48a9c d8a8a4 f0c4b0 fbdcc4 ffeeda fff8ea'),
	rock: list('8c86ac a698b2 c4aeb8 e0c6b8 f8e0c4'), woods: [list('9ec8b8 b0d6bc c8e2c0 e2edc6'), list('5fa48e 7cba8c a0cf8e cfe49c'), list('2f7466 45906a 6cae68 a0cc6c dce88c')],
	leaf: list('1d4a4c 276650 388650 5ca84e 8cc850 c2e265 f4f6a0'), bank: list('3a6a4c 548a50 78a852 a2c45c cede76 f2ee9e'),
	water: list('1e9aa4 34b4b4 5accc2 8ce0d0 c4f0de fffbe0'), haze: rgb('#fdf0d2'), calm: rgb('#fdf6e2'), bark: list('4c3440 74504a 9c7454 c49c6a ecca90'),
	hide: list('6a3450 94484e bc6446 dc8a4a f0b060 fbd488 fff2c4'), mark: list('4c2848 6c3048 8c3c44 aa5040 c87048 e69c62 ffdc9c'), pale: list('a06c70 c8947c e4b88e f4d4a4 fce6c0 fff2d8 fffbea'),
	hide2: list('28505c 347064 4c8f66 74ac68 a4c872 d4e08c f8f6c0'), mark2: list('24404e 285a5a 347458 50905a 7cac60 b4cc78 e8eca8')
};

// Everything is laid out from the window alone, so the picture is the same on every page.
// The text needs 464 px on both sides of its center, and an open sidebar moves that to the right by 130
const room = () => max(0, w / 2 - 594);
const side = (x, soft = 90) => w < 1100 ? 0 : smooth(-40, soft, abs(x * P - w / 2) - (x * P < w / 2 ? 510 : 555));
// The open middle of the valley, much softer, so that its paleness has no edge
const open = (x) => smooth(0.46, 0.1, abs(x / W - 0.5));

function plane(a, b) {
	const c = new OffscreenCanvas(max(1, ceil(a)), max(1, ceil(b))), g = c.getContext('2d');
	return { c, g, img: g.createImageData(c.width, c.height), W: c.width, H: c.height, x: 0, y: 0 };
}
function put(p, x, y, c, a) {
	x = round(x); y = round(y);
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const i = (y * p.W + x) * 4, d = p.img.data;
	if (a !== undefined && a < 1) { c = mix([d[i], d[i + 1], d[i + 2]], c, a); }
	d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
}
// Behind the text everything moves toward one quiet tone. ox, oy: where the plane stands on the page; soft: how slowly, in px
function done(p, ox = 0, oy = 0, soft = 35) {
	const d = p.img.data, cap = dark ? 54 : 222;
	for (let x = 0; x < p.W; x++) {
		if (side(x + ox - 24, soft) * side(x + ox + 24, soft) >= 1) continue;
		for (let y = 0; y < p.H; y++) {
			const i = (y * p.W + x) * 4, X = x + ox, Y = y + oy;
			if (!d[i + 3]) continue;
			const far = Y > H * (soft > 150 ? 0.64 : 0.86) ? soft : soft > 150 && X < W / 2 ? 190 : 35;
			const k = floor((CALM_CHAT ? TEXT_CALM : 0) * (1 - side(X + (field(X / 34, Y / 4, 55) - 0.5) * (far > 99 ? 44 : 0), far)) * 12 + grain(X, Y)) / 12;
			const l = (max(d[i], d[i + 1], d[i + 2]) + min(d[i], d[i + 1], d[i + 2])) / 2;
			const t = (dark ? (l > cap ? (l - cap) / (l - 35) : 0) : l < cap ? (cap - l) / (252 - l) : 0) * k, q = k * (dark ? 0.35 : 0.3) * smooth(0.35, 0.7, Y / H);
			for (let c = 0; c < 3; c++) { d[i + c] += ((dark ? [10, 24, 58] : pal.calm)[c] - d[i + c]) * t; d[i + c] += (pal.calm[c] - d[i + c]) * q; }
		}
	}
	p.g.putImageData(p.img, 0, 0); p.img = null;
	return p;
}

// ── Animals: limbs are chains of balls, which give a rounded surface that is then lit ──
// limbs: [z, kind, x, y, r, x, y, r, ...] in units, feet at y = 0. kind 0 spine, 1 near leg, 2 far leg, 3 jaw and other small parts
function beast(limbs, k, ramps, mark, box, flip) {
	const p = plane((box[2] - box[0]) * k, (box[3] - box[1]) * k), n = p.W * p.H, Z = new Float32Array(n).fill(-999), U = new Float32Array(n), V = new Float32Array(n), T = new Uint8Array(n);
	p.x = box[0] * k; p.y = box[1] * k;
	for (const L of limbs) {
		let arc = 0, lx = L[2], ly = L[3];
		const N = (L.length - 2) / 3, at = (i, c) => L[2 + clamp(i, 0, N - 1) * 3 + c];
		for (let i = 0; i < N - 1; i++) {
			const len = hypot(at(i + 1, 0) - at(i, 0), at(i + 1, 1) - at(i, 1)) * k, steps = ceil(len / 0.8) + 1;
			for (let s = 0; s < steps; s++) {
				const t = s / steps, cr = (c) => { const a = at(i - 1, c), b = at(i, c), d = at(i + 1, c), e = at(i + 2, c); return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); };
				const x = cr(0), y = cr(1), r = max(0.55, cr(2) * k), step = hypot(x - lx, y - ly) || 1;
				arc += step;
				const nx = (y - ly) / step, ny = -(x - lx) / step, cx = (x - box[0]) * k, cy = (y - box[1]) * k;
				lx = x; ly = y;
				for (let b = max(0, ceil(cy - r)); b <= min(p.H - 1, cy + r, -p.y - 0.5); b++) for (let a = max(0, ceil(cx - r)); a <= min(p.W - 1, cx + r); a++) {
					const dx = a - cx, dy = b - cy, q = r * r - dx * dx - dy * dy;
					if (q < 0) continue;
					const z = L[0] * k + sqrt(q), j = b * p.W + a;
					if (z > Z[j]) { Z[j] = z; U[j] = arc; V[j] = (dx * nx + dy * ny) / r; T[j] = L[1] + 1; }
				}
			}
		}
	}
	// Soften the seams between the limbs, but not where one stands before another
	for (let pass = 0; pass < 2 + k * 4; pass++) for (let i = p.W; i < n - p.W; i++) if (T[i]) {
		let s = Z[i], m = 1;
		for (const o of [1, -1, p.W, -p.W]) if (T[i + o] && abs(Z[i + o] - Z[i]) < 7 * k) { s += Z[i + o]; m++; }
		Z[i] = s / m;
	}
	const [lx, ly, lz] = dark ? [0.62, -0.68, 0.2] : [0.45, -0.72, 0.52], f = flip ? -1 : 1;
	for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) {
		const i = y * p.W + x;
		if (!T[i]) continue;
		const g = (o) => { const z = T[i + o] ? Z[i + o] : -999; return z < Z[i] - 5 ? Z[i] - 2.6 : min(z, Z[i] + 3); };
		const dx = g(-1) - g(1), dy = g(-p.W) - g(p.W), nz = 1 / sqrt(1 + (dx * dx + dy * dy) / 4), nx = dx * nz / 2, ny = dy * nz / 2;
		const ux = x / k + box[0], uy = y / k + box[1], far = T[i] === 3, m = mark(ux, uy, U[i], V[i], T[i] - 1);
		let t = (dark ? 0.2 : 0.3) + (nx * lx * f + ny * ly) * (dark ? 0.5 : 0.42) + nz * lz * 0.42 + m[1];
		t += (hash(x >> 1, y >> 1) - 0.5) * 0.07;
		if (far) t = t * 0.6 - 0.06;
		// A dark line where a nearer limb covers this spot
		if (T[i + 1] && Z[i + 1] > Z[i] + 4 * k || T[i - 1] && Z[i - 1] > Z[i] + 4 * k || T[i + p.W] && Z[i + p.W] > Z[i] + 5 * k) t -= 0.16;
		if (!far && (!T[i - p.W] || !T[i + f])) t += dark ? 0.42 : 0.3;
		let c = pick(ramps[m[0]], t, x, y);
		if (dark && LAVA) {  // the volcano's light, from the left
			const q = clamp((-nx * f * 0.9 - ny * 0.25 - 0.32) * 1.9, 0, 1) * LAVA * (far ? 0.5 : 1) * (flip ? 0.55 : 1), e = floor(q * 5 + grain(x, y)) / 5;
			c = mix(c, !T[i - f] ? pal.red[4] : pal.red[3], e * (T[i - f] ? 0.62 : 0.85));
		}
		put(p, x, y, c);
	}
	return p;
}
const spot = (p, k, x, y, c, s = 1) => { for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) put(p, round(x * k - p.x) + a, round(y * k - p.y) + b, c); };

// The giant and her calf. look: 0 feeding, 1 looking down at the reader; up: the calf looks up
function sauropod(k, look, sway, jaw, calf) {
	const L = (a, b) => a + (b - a) * look, hx = L(-31, calf ? -33 : -23) + sway, hy = L(-226, calf ? -236 : -207), a = calf ? 0.25 - look * 1.2 : L(0.12, 0.6), ca = cos(a), sa = sin(a);
	// A point of the head: forward is left
	const q = (x, y, r) => [hx - (x * ca - y * sa) * 1.12, hy + (x * sa + y * ca) * 1.12, r * 1.1], j = jaw * 2.4;
	const s = calf ? 1.25 : 1;
	const limbs = [
		[-34, 2, -2, -84, 15, -9, -58, 9.5, -13, -30, 7, -15, -5, 7.5], [-34, 2, 80, -74, 17, 69, -46, 11, 74, -20, 7.5, 70, -5, 8.5],
		[0, 0, ...q(19, 3.2, 3.2), ...q(12, 1.5, 4.4), ...q(5, 0, 6), hx + 1, hy + 2, 6.4, L(-24, -23) + sway * 0.9, L(-208, -196), 7.2, L(-20, -17) + sway * 0.6, L(-182, -178), 8.8, -16 + sway * 0.25, -154, 11.5, -9, -128, 16.5, 4, -102, 23.5, 34, -92, 30, 63, -87, 29, 90, -84, 22, 112, -80, 13.5, 138, -68, 8.5, 168, -50, 5, 205, -42, 2.5],
		[1, 3, ...q(3, -4.5, 3), ...q(8, -5, 2.6), ...q(13, -1.5, 2)],
		[-1, 3, ...q(3, 5, 3.6), ...q(10, 6.5 + j * 0.5, 2.6), ...q(18, 7 + j, 1.9)],
		[15, 1, 9, -94, 17, 7, -74, 14, 3, -56, 10.5, 6, -32, 8, 5, -12, 7.8, 4, -4, 9.5], [15, 1, 91, -84, 20, 86, -62, 17, 82, -44, 12, 90, -22, 8.5, 89, -10, 8.5, 87, -4, 10]
	];
	if (calf) for (const l of limbs) for (let i = 4; i < l.length; i += 3) l[i] *= l[1] === 0 && i < 24 ? 1.5 : 1.12;
	const p = beast(limbs, k, calf ? [pal.pale, pal.hide, pal.pale] : [pal.hide, pal.mark, pal.pale], (x, y, u, v, kind) => {
		const n = field(x / 9, y / 9, 7), fold = (kind === 0 && u > 20 && u < 130 && v < 0.1 && sin(u * 0.9 + v * 2) > 0.82) || (kind === 1 && y > -58 && y < -40 && sin(y * 1.1 + x * 0.2) > 0.75) ? -0.13 : 0;
		if (kind === 0) {
			if (v < -0.5 + n * 0.24) return [2, fold];
			if (u > 26 && sin(u * (u < 140 ? 0.34 : 0.2) + (n - 0.5) * 3 + v * 0.5) > 0.25 + (0.3 - v) * 0.7) return [1, fold];
			return [0, fold];
		}
		if (kind === 3) return [0, 0];
		return [y > -72 && y < -20 && sin(y * 0.42 + n * 4) > 0.45 ? 1 : 0, fold - smooth(-20, 0, y) * 0.1];
	}, calf ? [-62, -258, 212, 0] : [-64, -252, 212, 0]);
	const ink = dark ? rgb('#070922') : rgb('#331a34'), e = q(6.5, -1.6, 0), m = q(12, 5, 0), o = q(13.5, -2.6, 0);
	if (!calf) for (let i = 3; i < 20; i += 0.6) { const z = q(i, 5 + jaw * i * 0.04 - sin(i * 0.3), 0); spot(p, k, z[0], z[1], ink); }
	if (!calf) spot(p, k, o[0], o[1], ink);
	p.eye = [round(e[0] * k), round(e[1] * k)];
	const S = calf ? 2 : max(2, round(2.6 * k));
	spot(p, k, e[0], e[1], ink, S);
	spot(p, k, e[0] + (S - 1) / k, e[1], dark ? rgb('#ffe9b0') : rgb('#fffbe8'));
	if (!calf && !look) for (let i = 0; i < 9; i++) { spot(p, k, m[0] - 8 - i * 1.2, m[1] + 1 + i * 0.7 - jaw, pal.leaf[4 + (i & 1)]); if (i & 1) spot(p, k, m[0] - 8 - i, m[1] + 4 + i * 0.6, pal.leaf[3]); }
	for (const [x, r] of calf ? [] : [[4, 9], [87, 10]]) for (let i = 0; i < 3; i++) { spot(p, k, x - r + 1 + i * 4.6, -3.4, pal.pale[4], 2); spot(p, k, x - r + 3 + i * 4.6, -2, ink); }
	return p;
}

// A filled shape with a light side; pts are x, y pairs in pixels
function shape(p, pts, color) {
	const n = pts.length / 2;
	let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
	for (let i = 0; i < n; i++) { a = min(a, pts[i * 2]); b = max(b, pts[i * 2]); c = min(c, pts[i * 2 + 1]); d = max(d, pts[i * 2 + 1]); }
	for (let y = floor(c); y <= d; y++) for (let x = floor(a); x <= b; x++) {
		let inside = false;
		for (let i = 0, j = n - 1; i < n; j = i++) { const yi = pts[i * 2 + 1], yj = pts[j * 2 + 1]; if (yi > y !== yj > y && x < (pts[j * 2] - pts[i * 2]) * (y - yi) / (yj - yi) + pts[i * 2]) inside = !inside; }
		if (inside) put(p, x, y, color((x - a) / (b - a + 1), (y - c) / (d - c + 1), x, y));
	}
}

// The stegosaurus at the water, facing right. up: its head is lifted; tail: how far the tail swings
function stego(k, up, tail) {
	const L = (a, b) => a + (b - a) * up, hx = L(67, 70), hy = L(-9, -27), box = [-122, -106, 90, 0];
	const spine = [0, 0, -112, -58 - tail * 6, 1.6, -94, -50 - tail * 4, 3.4, -70, -42 - tail, 7, -46, -43, 12.5, -22, -46, 20, 4, -43, 21, 28, -33, 16, L(45, 47), L(-22, -28), 9.5, L(56, 59), L(-14, -27), 7, hx, hy, 5.6, hx + 9, hy + L(4, 3), 3.2];
	const far = [[-30, 2, -28, -34, 13, -32, -22, 8.5, -38, -10, 6, -36, -3, 6], [-30, 2, 26, -26, 9, 33, -15, 6, 31, -3, 5]];
	const near = [[12, 1, -20, -40, 17, -12, -25, 11.5, -19, -12, 7, -17, -3, 7.4], [12, 1, 29, -28, 12, 22, -17, 7.5, 24, -3, 6]];
	const p = beast([...far, spine, ...near], k, [pal.hide2, pal.mark2, pal.pale], (x, y, u, v, kind) => {
		const n = field(x / 7, y / 7, 17);
		if (kind === 0 && v < -0.55 + n * 0.3) return [2, -0.06];
		return [n > 0.56 && hash(x / 3, 4) > 0.2 ? 1 : 0, (hash(x / 2.4, y / 2.4) > 0.9 ? 0.12 : 0) - (kind === 1 ? smooth(-20, 0, y) * 0.1 : 0)];
	}, box, true);
	// Plates in two rows, tallest above the hips: the farther row first, which the body then covers
	const q = plane(p.W, p.H), X = (x) => x * k - p.x, Y = (y) => y * k - p.y, base = dark ? acc[1] : mix(acc[1], [255, 120, 50], 0.5), deep = dark ? [26, 12, 52] : [104, 30, 74], hi = dark ? [255, 190, 110] : [255, 226, 150];
	const plate = [0, 1, 2, 3, 4].map((i) => mix(mix(base, deep, clamp(0.9 - i * 0.3, 0, 1) * (dark ? 1 : 0.55)), hi, clamp(i * 0.24 - 0.45, 0, 1)));
	const row = [[-84, -51, 7, -0.5], [-70, -49, 11, -0.42], [-54, -52, 17, -0.3], [-36, -58, 24, -0.16], [-15, -64, 29, -0.02], [7, -62, 27, 0.12], [26, -49, 20, 0.28], [39, L(-34, -38), 14, 0.42], [50, L(-24, -34), 9, 0.55]];
	for (let back = 1; back >= 0; back--) for (const [x0, y0, s, lean] of row) {
		const x = x0 + back * 9, y = y0 + 5 - tail * max(0, -x0 - 60) * 0.12, S = back ? s * 0.86 : s, c = cos(lean), n = sin(lean), pt = (a, b) => [X(x + (a * c - b * n) * S), Y(y + (a * n + b * c) * S)];
		shape(q, [...pt(-0.22, 0.2), ...pt(-0.46, -0.42), ...pt(-0.3, -0.72), ...pt(0.04, -1.18), ...pt(0.34, -0.72), ...pt(0.46, -0.4), ...pt(0.24, 0.2)], (u, v, a, b) => {
			const rib = abs(u - 0.5) < 0.05 ? 0.1 : 0;
			return pick(plate, (back ? 0.06 : dark ? 0.3 : 0.46) + (u - 0.5) * 0.5 + (0.5 - v) * (dark ? 1.1 : 0.7) + rib + (hash(floor(u * 7), 3) - 0.5) * 0.12, a, b);
		});
	}
	const a = q.img.data, b = p.img.data;
	for (let i = 0; i < a.length; i += 4) if (!b[i + 3] && a[i + 3]) for (let c = 0; c < 4; c++) b[i + c] = a[i + c];
	for (const [x, y, dx, dy] of [[-108, -58, -9, -17], [-100, -54, -7, -19], [-110, -56, -14, -8], [-101, -50, -13, -3]]) for (let t = 0; t < 1; t += 0.04) spot(p, k, x + dx * t, y - tail * 5 + dy * t, pal.pale[3 + round(t * 2)], t < 0.45 ? 2 : 1);
	const ink = dark ? rgb('#070922') : rgb('#1c2c38');
	p.eye = [round((hx - 1) * k), round((hy - 2) * k)];
	spot(p, k, hx - 1, hy - 2, ink, 2); spot(p, k, hx, hy - 2, rgb('#fff0c0'));
	for (let i = 0; i < 8; i++) spot(p, k, hx + 3 + i, hy + 3 + i * 0.35, ink);
	for (const x of [-22, -17, -12, 21, 26]) spot(p, k, x, -3, pal.pale[4], 2);
	return p;
}

// A frond: a bent rib with leaflets on both sides
function frond(p, x, y, a, len, droop, leaf, ramp, tone) {
	let ox = x, oy = y;
	for (let i = 0; i <= len; i++) {
		const t = i / len, px = x + cos(a) * i, py = y + sin(a) * i + droop * t * t * len, dx = px - ox, dy = py - oy, n = hypot(dx, dy) || 1;
		const size = leaf * pow(sin(3.14 * clamp(0.1 + t * 0.9, 0, 1)), 0.7);
		if (i % 2 === 0) for (const s of [-1, 1]) for (let b = 1; b <= size; b++) {
			const qx = px + (-dy / n * s + dx / n * 0.7) * b, qy = py + (dx / n * s + dy / n * 0.7) * b + b * b * 0.03;
			put(p, qx, qy, pick(ramp, tone + (s * dx > 0 ? -0.16 : 0.12) + (b > size - 1.5 ? 0.14 : 0) + cos(a) * 0.06, round(qx), round(qy)));
		}
		put(p, px, py, pick(ramp, tone + 0.28, round(px), round(py)));
		ox = px; oy = py;
	}
}
function crown(p, x, y, len, n, seed, tone, from = -3.3, to = 0.2, left = 1) {
	for (let pass = 0; pass < 2; pass++) for (let i = pass; i < n; i += 2) {
		const a = from + (to - from) * (i + hash(i, seed) * 0.7) / n, l = len * (0.8 + hash(i, seed + 1) * 0.35) * (1 + (left - 1) * max(0, -cos(a)));
		frond(p, x, y, a, l, 0.3 + abs(cos(a)) * 0.45, max(2, len * 0.15), pal.leaf, tone + pass * 0.16 + cos(a) * 0.06);
	}
}
function treeFern(p, x, top, foot, r, len, seed, lean = 0) {
	for (let y = round(top); y < foot; y++) {
		const v = (y - top) / (foot - top), m = x + sin(v * 2.4 + seed) * r * 1.2 + lean * smooth(0, 1, v), a = r * (0.75 + v * 0.5);
		for (let b = -ceil(a); b <= a; b++) put(p, m + b, y, pick(pal.bark, 0.42 + b / a * 0.36 + ((y + abs(b)) % 5 < 2 ? -0.2 : 0.1), round(m + b), y));
	}
	crown(p, x + sin(seed) * r * 1.2, top + 1, len, 17, seed, 0.3, -3.3, 0.2, lean ? 0.55 : 1);
}
function horsetail(p, x, y, tall, tone) {
	for (let i = 0; i < tall; i++) {
		const q = i % 7, m = x + sin(i * 0.03 + x) * 1.5;
		put(p, m, y - i, pick(pal.leaf, tone + (q === 0 ? -0.25 : 0.1), x, i)); put(p, m + 1, y - i, pick(pal.leaf, tone + (q === 0 ? -0.2 : 0.28), x, i));
		if (q === 0 && i > 4) for (let b = 1; b < 2 + (1 - i / tall) * 6; b++) for (const s of [-1, 1]) put(p, m + s * b + (s > 0 ? 1 : 0), y - i - b * 0.8, pick(pal.leaf, tone + 0.05 + s * 0.12, b, i));
	}
	for (let i = 0; i < 4; i++) for (let b = 0; b < 2; b++) put(p, x + sin(tall * 0.03 + x) * 1.5 + b, y - tall - i, pal.bark[3 + b]);
}

// A row of treetops, with taller trees here and there
function jungle(p, base, tall, r, ramp, seed, fog) {
	for (let pass = 0; pass < 3; pass++) for (let i = -2; i < W / r / 1.1; i++) {
		const e = hash(i, seed + pass), x = (i + hash(i, seed + 9 + pass) * 0.9) * r * 1.1, y = base - tall * (1 - pass * 0.3) * (0.45 + 0.55 * wave(x / r / 7, seed)) * (0.55 + 0.45 * side(x)) - e * r * 0.8, R = r * (0.7 + e * 0.6);
		if (!pass && e > 0.72) {
			// An umbrella of a tree on a bare trunk
			const up = R * (1.6 + e), t = ramp.length - 1;
			for (let b = 0; b < up; b++) put(p, x, y - b, ramp[0]);
			for (let b = -R; b <= R; b++) for (let c = 0; c < 3.5 * (1 - b * b / R / R); c++) { put(p, x + b, y - up - c, pick(ramp, 0.25 + c * 0.2 + b / R * 0.2, round(x + b), c)); if (c < 2) put(p, x + b * 0.6, y - up * 0.72 - c, ramp[1]); }
		}
		for (let b = -ceil(R * 0.9); b < base - y; b++) for (let a = -ceil(R); a <= R; a++) {
			const d = b < 0 ? hypot(a, b * 1.15) : abs(a), X = round(x + a), Y = round(y + b);
			if (d > R + (hash(X, Y >> 1) - 0.5) * 1.6) continue;
			const q = pick(ramp, 0.42 + a / R * 0.24 - b / R * 0.42 + (hash(X >> 1, Y >> 1) - 0.5) * 0.4 - pass * 0.05, X, Y);
			put(p, X, Y, fog * 1.15 * smooth(-0.2, 1, (Y - base + tall) / tall) > grain(X, Y) ? mix(q, pal.haze, 0.5 + 0.45 * smooth(-tall * 0.6, -H * 0.012, Y - base)) : q);
		}
	}
}

const hor = () => round(H * 0.73);
const size1 = () => min(H * 0.0032, 1.3) * GIANT;
// Where the giant stands: whole beside a wide chat, and only her front when there is less room
const giantX = () => round(w < 1100 ? W - 40 * size1() : max(W - 97 * size1(), W - room() / P + 46 * size1()));
const giantY = () => round(H * 0.955), stegX = () => round(min(W * 0.175, (w / 2 - 510) / P - H * 0.222)), stegY = () => round(H * 0.915);
const bankY = (x) => { const e = min(x, W - x) / H; return H * (0.975 - (w < 1100 ? 0 : 0.085 * smooth(0.62, 0.3, e))) + wave(x / 11, 8) * 3 - wave(x / 37, 9) * 4; };

function land() {
	const y0 = hor(), mx = round(W - max(room() / P * 0.6, 22)), my = round(H * 0.31), mr = clamp(room() / P * 0.6, H * 0.12, H * 0.2), vx = W * 0.115, top = H * 0.36;
	vent = [round(vx), round(top)];
	let p = plane(W, H);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const v = y / y0, d = hypot(x - mx, y - my), m = d / mr, mid = open(x);
		let t = dark ? pow(v, 1.6) * 0.62 + 0.3 * exp(-max(0, m - 1) * 1.5) : pow(v, 1.1) * 0.62 + 0.3 * exp(-max(0, m - 1) * 1.1) + mid * 0.34 * (1 - v * 0.7);
		const cloud = field(x / 40 + y / 22, y / 3.6, 400) * smooth(0.1, 0.4, v) * smooth(1, 0.7, v);
		if (cloud > 0.57) t += (cloud > 0.66 ? 0.16 : 0.08) * (dark ? 1 : 0.9);
		let c = pick(pal.sky, t, x, y);
		if (dark || cloud > 0.57) {
			// The volcano's light on the clouds and the smoke
			const g = exp(-hypot((x - vx) / 1.7, (y - top) * (y < top ? 0.9 : 1.6)) / (H * 0.15)) * LAVA * 1.5;
			if (dark && g * (0.35 + cloud * 1.5) > 0.2 + grain(x, y) * 0.3) c = pick(pal.red, g * (cloud > 0.57 ? 0.9 : cloud > 0.48 ? 0.6 : 0.4), x, y);
		}
		if (m < 1) {
			const crater = field(x / 9, y / 8, 5) * 0.6 + field(x / 4, y / 4, 6) * 0.25;
			c = pick(pal.moon, dark ? 0.9 - (crater > 0.5 ? 0.36 : crater > 0.42 ? 0.18 : 0) + ((x - mx) - (y - my)) / mr * 0.1 : 1 - m * m * 0.55, x, y);
			if (cloud > 0.61 && y > my) c = pick(pal.sky, dark ? 0.5 : 0.8, x, y);
		}
		put(p, x, y, c);
	}
	if (dark) for (let i = 0; i < STARS; i++) {
		const x = floor(hash(i, 1) * W), y = floor(pow(hash(i, 2), 1.4) * y0 * 0.7), b = hash(i, 3);
		if (hypot(x - mx, y - my) < mr * 1.3) continue;
		put(p, x, y, mix(pal.sky[3], [240, 244, 220], 0.2 + b * 0.7));
		if (b > 0.9 && side(x) > 0.9) for (const k of [-1, 1]) { put(p, x + k, y, pal.sky[6]); put(p, x, y + k, pal.sky[6]); }
	}
	// The volcano: steep at the top, wide at the foot, with gullies and a stream of lava
	for (let y = round(top); y < y0; y++) {
		const v = (y - top) / (y0 - top), half = H * (0.022 + 0.1 * v + 0.27 * v * v * v), cut = (x) => 2.5 - abs(x - vx) * 0.3;
		for (let x = floor(vx - half * 1.1); x <= vx + half * 1.1; x++) {
			const u = (x - vx) / half, rough = (field(y / 7, x / 40, 31) - 0.5) * 0.12;
			if (abs(u + rough) > 1 || y - top < cut(x)) continue;
			const g = sin(u * 9 + field(u * 4, v * 6, 33) * 5);
			let c = pick(pal.rock, 0.42 + u * 0.3 + g * 0.17 - v * 0.05, x, y);
			if (dark && y - top < cut(x) + 5) c = pal.red[3];
			if (v * v * 0.75 > grain(x, y)) c = mix(c, pal.haze, 0.5);
			put(p, x, y, c);
		}
		const lx = vx + sin(v * 7 + 0.4) * H * 0.014 * (1 + v * 3) + v * H * 0.05, wide = 0.7 + v * 1.9 - smooth(0.7, 1, v) * 1.6;
		if (LAVA) for (let x = -5; x <= 5; x++) {
			const d = abs(x) / (wide + 0.5), hot = dark ? pal.red : list('b8405c d85848 f0803c ffb04c ffd878 fff2b8');
			if (d < 1) put(p, lx + x, y, hot[abs(x) < wide * 0.4 ? 5 : 4]); else if (dark && d < 3.2 && (3.2 - d) / 2.2 > grain(round(lx + x), y)) put(p, lx + x, y, hot[2]);
		}
	}
	jungle(p, y0 + 1, H * 0.11, H * 0.022, pal.woods[0], 120, 0.9);
	jungle(p, y0 + round(H * 0.03), H * 0.085, H * 0.034, pal.woods[1], 220, 0.8);
	// The plain and the river
	for (let y = y0 + round(H * 0.02); y < H; y++) for (let x = 0; x < W; x++) {
		const v = (y - y0) / (H - y0), c = W * (0.56 - 0.3 * smooth(0, 0.75, v) + 0.05 * sin(v * 9)), wide = H * (0.02 + 0.33 * v * v + 0.05 * v), d = abs(x - c + (wave(y / 3, 61) - 0.5) * 6) - wide;
		if (d < 0) {
			const near = exp(-pow((x - mx) / W / 0.5, 2)) * 0.25, r = field(x / 13, y / 1.3, 62);
			put(p, x, y, pick(pal.water, (dark ? 0.3 : 0.38) + near + (0.5 - v) * 0.3 + (r - 0.5) * 0.42 + (d > -3 ? -0.14 : 0) + (r > 0.83 ? 0.22 : 0), x, y));
		} else put(p, x, y, d < 1.6 ? pal.bank[dark ? 5 : 2] : pick(pal.bank, 0.62 - v * 0.25 + (dark ? 0 : open(x) * 0.5) + (field(x / 24, y / 2.6, 63) - 0.5) * 0.6, x, y));
	}
	if (w >= 1100) for (let i = 0; i < 26; i++) { const x = hash(i, 71) * W; if (side(x) > 0.9) crown(p, x, y0 + H * (0.05 + 0.1 * hash(i, 72)), 5 + hash(i, 73) * 7, 7, i, 0.3, -2.9, -0.2); }
	back = done(p, 0, 0, 330).c;

	// Close by: tree ferns, the bank, cycads and horsetails
	p = plane(W, H);
	const k = size1(), gx = giantX(), gy = giantY(), wide = room() / P > 110;
	if (wide) { treeFern(p, gx - 64 * k, gy - 207 * k, H, 3.6 * k, 42 * k, 3, 18 * k); treeFern(p, 10, H * 0.5, H, 3.4, H * 0.1, 5); }
	treeFern(p, W - 7, H * (wide ? 0.42 : 0.5), H, 3.6 * k, H * 0.1, 8);
	for (let x = 0; x < W; x++) {
		const t = bankY(x);
		for (let y = floor(t); y < H; y++) put(p, x, y, pick(pal.bank, y - t < 1.5 ? 0.95 : 0.66 + (dark ? 0 : open(x) * 0.4) - (y - t) / H * 4 + (field(x / 12, y / 2, 70) - 0.5) * 0.6, x, y));
	}
	if (w >= 1100) {
		const n = W / 640;
		for (const [x, t] of [[3, 62], [11, 84], [17, 54], [24, 70], [31, 48]]) if (wide) horsetail(p, round(x * n), round(bankY(x * n) + 3), round(t * H / 325), 0.4);
		// The animals' shadows
		for (const [x, y, r] of [[gx + 45 * k, gy, 66 * k], [stegX(), stegY(), 62 * k]]) for (let a = -r; a < r; a++) for (let b = -4; b < 5; b++) if (1 - hypot(a / r, b / 5) > grain(round(x + a), round(y + b)) * 0.7) put(p, x + a, y + b, pal.bank[0], 0.65);
	}
	fore = done(p, 0, 0, 70).c;
	// In front of their feet, and the fronds before the giant's mouth
	p = plane(W, H);
	if (w >= 1100) for (let i = 0; i < 60; i++) {
		const x = hash(i, 81) * W;
		if (side(x) < 0.95) continue;
		const z = hash(i, 82);
		crown(p, x, H + 3 - z * 5, H * (0.028 + 0.045 * hash(i, 83) * (1 - z * 0.4)), 9, i + 40, 0.16, -2.9, -0.24);
	}
	if (wide) {
		crown(p, gx - 64 * k, gy - 206 * k, 19 * k, 4, 77, 0.42, -0.8, 0.7);
		for (const x of [0.012, 0.13]) crown(p, W * x, H - 2, H * (x < 0.1 ? 0.16 : 0.1), 11, 90, 0.34, -2.9, -0.2);
	}
	// Mushrooms, which glow at night
	for (let i = 0; i < 16; i++) {
		const x = round(i & 1 ? W - hash(i, 84) * (room() / P) : hash(i, 84) * room() / P), y = H - 2 - round(hash(i, 85) * H * 0.035), s = 2 + round(hash(i, 86) * 2), c = dark ? acc[2] : acc[1];
		if (side(x - s * 2) * side(x + s * 2) < 1) continue;
		for (let a = -s * 3; a <= s * 3; a++) for (let b = -s * 3; b <= s * 2; b++) if (dark && (1 - hypot(a, b) / s / 3) * 0.5 > grain(x + a, y + b)) put(p, x + a, y - s + b, mix(pal.leaf[2], c, 0.3));
		for (let b = 0; b < s + 1; b++) put(p, x, y - b, pal.pale[4]);
		for (let b = 0; b < s; b++) for (let a = -s + (b === s - 1 ? 1 : 0); a <= s - (b === s - 1 ? 1 : 0); a++) put(p, x + a, y - s - b, (a + b * 2 + i) % 4 === 0 ? [255, 250, 226] : mix(c, [255, 255, 240], dark ? 0.15 + b * 0.15 : b * 0.12));
	}
	grass = done(p, 0, 0, 110).c;
	p = plane(W, H * 0.13);
	for (let y = 0; y < p.H; y++) for (let x = 0; x < W; x++) {
		const m = sin(y / p.H * 3.14) * (wave(x / 40, 91) * 0.7 + field(x / 18, y / 3.5, 92) * 0.6) * min(1, x / 40, (W - x) / 40);
		if (m * 1.3 - 0.95 + MIST * 0.7 > grain(x, y) * 0.5) put(p, x, y, pal.haze);
	}
	mist = done(p, 0, y0 - 5, 230).c;
}

// An animal's pictures are made when first needed, then kept
const actor = (x, y, make) => ({ x, y, make, kept: new Map() });
function pose(a, ...v) {
	const key = v.join();
	let p = a.kept.get(key);
	if (!p) { p = a.make(...v); done(p, a.x + round(p.x), a.y + round(p.y)); a.kept.set(key, p); }
	lo.drawImage(p.c, a.x + round(p.x), a.y + round(p.y));
	return p;
}
const shut = (a, p, c) => { lo.fillStyle = c; lo.fillRect(a.x + p.eye[0], a.y + p.eye[1], 2, 2); };

function build() {
	if (!ctx || !w || !h) return;
	W = ceil(w / P); H = ceil(h / P);
	pal = dark ? DARK : LIGHT;
	const c = FOLLOW_THEME && theme && theme.colors;
	acc = [rgb(c ? c.accent : COLOR_A), rgb(c ? c.accent2 : COLOR_B), rgb(c ? c.accent3 : COLOR_C)];
	low = new OffscreenCanvas(W, H); lo = low.getContext('2d'); lo.imageSmoothingEnabled = false;
	land();
	const k = size1();
	big = actor(giantX(), giantY(), (t, s, j) => sauropod(k, smooth(0, 8, t), s, j, false));
	kid = actor(round(giantX() + 42 * k), giantY() + 1, (t) => sauropod(k * 0.31, t / 4, 0, 0, true));
	steg = actor(stegX(), stegY(), (u, t) => stego(min(H * 0.0029, 1.15) * PLATED, smooth(0, 6, u), t / 3));
	// The herd far off, in the haze, in four steps of a walk
	walkers = [];
	for (let f = 0; f < 4; f++) {
		const a = sin(f * 1.571) * 13, b = cos(f * 1.571) * 13, far = mix(pal.woods[2][0], pal.haze, dark ? 0.1 : 0.25), tone = [far, mix(far, pal.haze, 0.25), mix(far, pal.moon[1], 0.5)];
		const p = beast([[-9, 2, 0, -84, 14, -4 + b, -40, 9, b, -4, 8], [-9, 2, 84, -76, 16, 80 - b, -40, 10, 84 - b, -4, 9], [0, 0, -74, -150, 7, -58, -156, 8, -40, -142, 9, -16, -112, 15, 6, -96, 23, 40, -92, 29, 76, -86, 25, 110, -80, 12, 160, -76, 5, 200, -84, 2.5], [9, 1, 6, -84, 15, 2 - a, -40, 9, 4 - a, -4, 8], [9, 1, 88, -80, 18, 84 + a, -40, 10, 88 + a, -4, 9]], k * 0.15, [tone], () => [0, 0], [-84, -166, 204, 0]);
		p.g.putImageData(p.img, 0, 0); walkers.push(p);
	}
	wings = [];
	for (let f = 0; f < 5; f++) {
		const p = plane(40, 30), u = (f - 2) * 3.4, ink = dark ? pal.sky[0] : mix(pal.hide[0], pal.haze, 0.15);
		shape(p, [1, 16 - u * 1.7, 10, 10 - u * 0.5, 18, 14, 22, 14, 30, 10 - u * 0.5, 39, 16 - u * 1.7, 30, 14 - u * 0.4, 23, 18, 20, 23, 17, 18, 10, 14 - u * 0.4], (a, b) => b < 0.3 ? (dark ? pal.sky[4] : pal.hide[1]) : ink);
		shape(p, [19, 13, 9, 19, 10, 20, 20, 17, 21, 14, 28, 9, 27, 8], () => ink);
		p.g.putImageData(p.img, 0, 0); wings.push(p.c);
	}
	const g = plane(13, 13);
	for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) if (pow(1 - min(1, hypot(x - 6, y - 6) / 6.5), 1.5) > grain(x, y)) put(g, x, y, acc[2]);
	g.g.putImageData(g.img, 0, 0); glow = g.c;
	// Smoke: round puffs in four sizes
	puffs = Array.from({ length: 8 }, (_, i) => ({ x: vent[0] + i % 3 - 1, age: i * 2, big: 0.75, k: i * 0.3 }));
	puffs.soft = [];
	for (let i = 0; i < 6; i++) {
		const r = 3 + i * 2.6, q = plane(r * 2.4, r * 2.2);
		for (let y = 0; y < q.H; y++) for (let x = 0; x < q.W; x++) {
			const d = min(hypot(x - r * 0.9, y - r * 1.2) / r / 0.85, hypot(x - r * 1.6, y - r * 1.1) / r / 0.7, hypot(x - r * 1.2, y - r * 0.8) / r / 0.75);
			if (d < 1 - grain(x, y) * i * 0.07) put(q, x, y, dark ? pick(pal.red, 0.62 - i * 0.09 + (y / q.H - 0.5) * 0.5, x, y) : pick(pal.red, 0.45 + i * 0.07 + (x - y) / r * 0.14, x, y));
		}
		q.g.putImageData(q.img, 0, 0); puffs.soft.push(q.c);
	}
}

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

function rise(n) {
	for (let i = 0; i < n; i++) {
		const right = i % 3 > 0, m = max(30, room() / P);
		flock.push({ x: right ? W - m * (0.1 + 0.8 * hash(i, 41)) : m * (0.15 + 0.6 * hash(i, 41)), y: hor() - 8, vx: (right ? -0.3 : 0.5) * (4 + hash(i, 42) * 5), vy: -11 - hash(i, 43) * 9, age: -hash(i, 44) * 2.5, s: 0.45 + hash(i, 45) * 0.55 });
	}
}

function draw(dt) {
	const busy = state !== 'idle', writing = state === 'writing', y0 = hor();
	lo.globalAlpha = 1;
	lo.drawImage(back, 0, 0);
	// Smoke
	if (!reduced && (PUFF_EVERY > 0 || writing) && (puffWait -= dt) <= 0) {
		puffWait = writing ? 0.8 : PUFF_EVERY * (0.7 + random() * 0.6);
		if (puffs.length < 24) puffs.push({ x: vent[0] + random() * 4 - 2, age: 0, big: writing ? 1.1 : 0.75, k: random() });
	}
	for (let i = puffs.length - 1; i >= 0; i--) {
		const f = puffs[i], n = (f.age += dt) / 17;
		if (n >= 1) { puffs.splice(i, 1); continue; }
		const c = puffs.soft[min(5, floor(n * 9 * f.big))], y = vent[1] - pow(n, 0.75) * H * 0.3 + 3;
		lo.globalAlpha = smooth(1, 0.5, n) * (w < 1100 ? 0.25 : 0.9);
		lo.drawImage(c, round(f.x + n * n * H * 0.16 + sin(n * 9 + f.k * 6) * 2 - c.width / 2), round(y - c.height / 2));
	}
	lo.globalAlpha = 0.8;
	const drift = round(time * 1.1) % W;
	lo.drawImage(mist, drift, y0 - 5); lo.drawImage(mist, drift - W, y0 - 5);
	// The herd
	if (writing && herdX < 0 && HERD && !reduced) herdX = W * 0.1;
	herd += ((writing ? 1 : 0) - herd) * min(1, dt * 0.5);
	if (herdX > 0) {
		if ((herdX += dt * 1.7) > W + 220 || (!busy && herd < 0.02)) herdX = -1;
		for (let i = 0; i < HERD; i++) for (const off of [0, W * 0.62]) {
			const p = walkers[floor(time * 1.6 + i * 1.3) % 4], s = i % 3 === 2 ? 0.6 : 1, x = round(W * 0.97 - herdX - off + i * 30), y = y0 + round(H * 0.045 + hash(i, 48) * 5);
			lo.globalAlpha = herd * (w < 1100 ? 0.2 : 0.1 + 0.9 * side(x));
			lo.drawImage(p.c, x, y - round(p.H * s), round(p.W * s), round(p.H * s));
		}
	}
	// Pterosaurs
	if (GLIDE_EVERY > 0 && !reduced && (glideWait -= dt) <= 0) {
		glideWait = GLIDE_EVERY * (0.6 + random() * 0.8);
		for (let i = 0; i < 3; i++) flock.push({ x: W + 20 + i * 24, y: H * (0.13 + i * 0.035), vx: -9 - i, vy: 0.3, age: 0, s: 0.8 - i * 0.18, glide: 1 });
	}
	for (let i = flock.length - 1; i >= 0; i--) {
		const b = flock[i];
		if ((b.age += dt) < 0) continue;
		b.x += b.vx * dt; b.y += b.vy * dt * (b.glide ? sin(b.age * 0.3) : 1);
		if (b.y < -30 || b.x < -50 || b.x > W + 120) { flock.splice(i, 1); continue; }
		const beat = b.glide && sin(b.age * 0.5 + i) < 0.5 ? 2 : clamp(round(2 + 2.3 * sin(b.age * (b.glide ? 4 : 7) + i)), 0, 4);
		lo.globalAlpha = smooth(0, 0.6, b.age) * (0.08 + 0.92 * side(b.x));
		lo.drawImage(wings[beat], round(b.x - 20 * b.s), round(b.y - 15 * b.s), round(40 * b.s), round(30 * b.s));
	}
	lo.globalAlpha = 1;
	lo.drawImage(fore, 0, 0);

	// The giant: she feeds, and looks down at the reader while the AI thinks
	turn = clamp(turn + (state === 'thinking' ? 1 : -1) * dt * 0.75, 0, 1);
	chew += dt;
	const at = round(turn * 8), feeding = !at && !reduced && chew % 13 < 8.5, look = pose(big, at, at ? 0 : round(sin(time * 0.23) * 2), feeding && sin(chew * 4.4) > 0.1 ? 1 : 0);
	blink -= dt;
	if (blink < 0) blink = state === 'thinking' ? 1.6 + random() : 3 + random() * 4;
	if (blink < 0.17) shut(big, look, css(pal.hide[2]));
	if (CALF) {
		calfHold -= dt;
		calfUp = clamp(calfUp + (calfHold > 0 ? 1 : -1) * dt * 1.1, 0, 1);
		const q = pose(kid, round(calfUp * 4));
		if (blink > 1.1 && blink < 1.3) shut(kid, q, css(pal.pale[2]));
	}
	// The stegosaurus drinks, and lifts its head now and then
	if (!reduced && (sipWait -= dt) < 0) sipWait = sip > 0.5 ? 6 : 22 + random() * 20;
	const drinks = sipWait > 7 || sip < 0.5 && sipWait > 6;
	sip = clamp(sip + (drinks ? 1 : -1) * dt * 0.6, 0, 1);
	if (w >= 1100) {
		const k = min(H * 0.0029, 1.15) * PLATED, q = pose(steg, round((1 - sip) * 6), round(sin(time * 0.4) * 2));
		if (blink > 2 && blink < 2.17) shut(steg, q, css(pal.hide2[2]));
		lo.fillStyle = css(pal.water[4]);
		for (let i = 0; i < 2 && sip > 0.9; i++) {
			const n = (time * 0.35 + i * 0.5) % 1, r = round(3 + n * 22), x = round(steg.x + 80 * k), y = steg.y + 2;
			lo.globalAlpha = (1 - n) * 0.9;
			lo.fillRect(x - r, y, ceil(r * 0.5), 1); lo.fillRect(x + round(r * 0.5), y, ceil(r * 0.5), 1); lo.fillRect(x - round(r * 0.4), y + 1 + round(n * 3), round(r * 0.8), 1);
		}
	}
	lo.globalAlpha = 1;
	lo.drawImage(grass, 0, 0);
	// Fireflies at night; by day dragonflies over the water and pollen in the sun
	for (let i = 0; i < FIREFLIES && w >= 1100; i++) {
		const a = time * (0.1 + hash(i, 61) * 0.14) + i * 7, m = room() / P, x = round((i % 2 ? W - hash(i, 62) * m : hash(i, 62) * m) + sin(a * 2.1) * 12), y = round(H * (0.68 + hash(i, 63) * 0.27) + sin(a * 3.3) * 7), s = side(x);
		if (dark) {
			const on = smooth(-0.2, 0.8, sin(time * (0.5 + hash(i, 64) * 0.6) + i * 2)) * s;
			lo.globalAlpha = on * 0.55; lo.drawImage(glow, x - 6, y - 6);
			lo.globalAlpha = on; lo.fillStyle = '#f4ffc8'; lo.fillRect(x, y, 1, 1);
		} else if (i % 6 === 0 && W > 440) {
			const X = round(stegX() + H * 0.19 + sin(a * 2.7) * 20 + sin(a * 9) * 4), Y = round(H * 0.76 + sin(a * 4.1) * 14), f = floor(time * 14 + i) & 1;
			if (side(X, 20) < 1) continue;
			lo.globalAlpha = 0.8; lo.fillStyle = '#3f9fb4';
			for (let b = 1; b < 5; b++) { lo.fillRect(X + 2 + b, Y - b + f, 1, 1); lo.fillRect(X + 1 - (b >> 1), Y - b + f, 1, 1); }
			lo.globalAlpha = 1; lo.fillStyle = '#0d7f96'; lo.fillRect(X, Y, 8, 1); lo.fillStyle = '#d43c4c'; lo.fillRect(X - 1, Y, 3, 1);
		} else { lo.globalAlpha = 0.8 * s; lo.fillStyle = '#fff6c0'; lo.fillRect(x, y, 1, 1); }
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	// Pixel art this coarse needs few pictures a second
	if (!back || now - held < (reduced ? 200 : 40)) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) * SPEED : 0;
	last = now;
	time = (time + dt * (reduced ? 0.25 : 1)) % 62832;
	draw(dt);
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(low, 0, 0, round(W * P * dpr), round(H * P * dpr));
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
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done') {
				calfHold = 7;
				if (!reduced) rise(FLOCK);
			}
			state = d.state;
			break;
		case 'mousedown':
			// A tap on an animal makes it look
			if (d.x > w - room() && d.y > h * 0.6) calfHold = 4;
			else if (d.x < room() && d.y > h * 0.6) sipWait = min(sipWait, 6.5);
			break;
	}
};
