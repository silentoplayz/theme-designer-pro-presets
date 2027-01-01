/**
 * Title: Jungle Temple
 * Description: A temple with a stone face under the roots of a giant tree, and a waterfall, in pixel art: moonlit in Dark, sunny in Light. The jaguar lifts its head while the AI thinks, carved lines light up from the ground to the face while it writes, and the eyes glow and butterflies rise when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED        = 1;     // how fast everything moves (0-3)
const REST_LINES   = 0.3;   // how much the carved lines shine while the AI rests, in Dark (0-1)
const LINE_SECONDS = 2.2;   // seconds from one row of carved lines to the next while the AI writes (0.5-8)
const FADE_SECONDS = 9;     // seconds the lines take to fade after an answer (2-40)
const DOOR_GLOW    = 0.9;   // strength of the light in the doorway (0-1)
const BEAMS        = 0.8;   // strength of the beams of sun or moon (0-1)
const FIREFLIES    = 30;    // fireflies, in Dark only (0-60)
const BUTTERFLIES  = 16;    // butterflies that rise when an answer is done (0-24)
const FLIGHT_EVERY = 50;    // average seconds between two macaws flying past; 0 for none (0-300)
const WATER_SPEED  = 1;     // how fast the waterfall falls (0.2-3)
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const JAGUAR       = true;  // the jaguar on the fallen column
const FOLLOW_THEME = true;  // take the glow, the door and the orchids from the theme's accents
const COLOR_A      = '#4fe8d4';  // the carved lines and the crystals
const COLOR_B      = '#ffb64a';  // the light in the doorway
const COLOR_C      = '#f0609c';  // the orchids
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

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], GROUPS = 8, TILE = 64, FLY = 24;
const { floor, round, max, min, abs, sin, cos, ceil, hypot, exp, sqrt, PI } = Math;
let canvas, ctx, w = 0, h = 0, dpr = 1, P = 4, W = 0, H = 0, s = 1, k0 = 0, cx = 0, pool = 0, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, pal = null, glowC, warmC, pinkC;
let big = true, slim = 1;  // a window with room beside the text, and how narrow the temple has to be
let back = null, stone = null, leaves = null, beams = null, door = null, gems = null, puff = null, eyes = null, falls = [], lit = [], cats = [], birds = [];
let state = 'idle', climb = 0, awake = 0, eyeGlow = 0, finale = 0, flight = -1, flightWait = 14, flutter = -1, perch = [], jag = [0, 0];
const level = new Float32Array(GROUPS);

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => `rgb(${c.map(round).join(',')})`;
const list = (t) => t.split(' ').map((c) => rgb('#' + c));
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// Soft noise along a line, and over a plane
const wave = (x, q) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, q) * (1 - k) + hash(i + 1, q) * k; };
const field = (x, y, q) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, q + j * 31) * (1 - k) + wave(x, q + j * 31 + 31) * k; };
// The threshold of the dither at a pixel, from 0 to 1
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// Every palette goes from shadow to light
const DARK = {
	air: list('040b1b 06142a 081f37 0b2c45 0f3c54 155064 206a78 348c92 62b5ae a6dfcf'),
	stone: list('0b1230 141f45 20325a 2f4a70 476b88 6f9aa6 a9d2cc e0f7e6'),
	moss: list('06202c 0a3038 0f4544 196052 2f8262 5fae7c'),
	bark: list('120e2a 20183c 33264e 4c3a62 72587c a98fa0 d8cbc4'),
	rock: list('070f26 0d1b38 15294a 20405e 355f78 5f93a0 a4d0cc'),
	leaf: list('041622 07232d 0b3639 114d45 1f6e55 46a070 93d894'),
	water: list('1c4a68 3c7f9e 7cb9cb c0e6ea f4ffff'),
	deep: list('04121f 07202f 0a3040 0e4450 156064 2c8c88'),
	cat: list('2a1a38 55304a 8a4c4c c27a50 eab06c ffdf9e'), calm: rgb('#0b2231'), lift: [5, 14, 20]
};
const LIGHT = {
	air: list('1f7452 31904f 54ab58 7dc268 a5d57f cbe59c e3efb8 f2f5cf fbf9e0 fffdee'),
	stone: list('4a4a6a 656480 878593 aaa69c cbc4a4 e6dfb6 f8f2cc fffbe2'),
	moss: list('2f6a52 3b8a4a 58a64a 7dbe4e a8d258 d8e67c'),
	bark: list('4c2e44 6e4048 94584a b87a54 d6a06c eeca90 fdeab8'),
	rock: list('3f4a66 56647a 75828a 989f92 bdbb98 dfd8ac f8f0c8'),
	leaf: list('0f5548 17704a 259048 48ad42 80c840 b9de50 eef58a'),
	water: list('4fb9d2 86d6e2 bcecee eafafa ffffff'),
	deep: list('0f9aa0 22b3b0 42c9bd 70dccb a4ecd9 d4f8ea'),
	cat: list('6a3030 a04c2c d67a28 f4a63a ffcb66 fff0b8'), calm: rgb('#fbfaea'), lift: [245, 248, 216]
};

// Laid out from the window alone, so the picture is the same on every page.
// The text needs up to 464 px on both sides of its center, and an open sidebar moves that to the right by 130
const room = () => w / 2 - 594;
const side = (x) => w < 1100 ? 0 : smooth(-70, 30, abs(x * P - w / 2) - (x * P < w / 2 ? 500 : 594));
// The same, but slow and wide, for the mist and the far trees
const open = (x) => w < 1100 ? 0 : smooth(0.34, 0.76, abs(x * P / w * 2 - 1));
const LX = (v) => v * s + k0;  // a place on the left side, which moves out of the window when there is little room

function vivid(c, q, l) {
	const a = max(...c), b = min(...c), k = a - b || 1;
	return c.map((v) => 255 * clamp(l + ((v - b) / k - 0.5) * q, 0, 1));
}

function plane(W, H) {
	const c = new OffscreenCanvas(max(1, W), max(1, H)), g = c.getContext('2d');
	return { c, g, img: g.createImageData(c.width, c.height), W: c.width, H: c.height };
}
function put(p, x, y, c, a) {
	x = round(x); y = round(y);
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const i = (y * p.W + x) * 4, d = p.img.data;
	d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a;
}
function done(p) { p.g.putImageData(p.img, 0, 0); return p.c; }
// A color of a palette, with a little dither between two steps
const pick = (q, t, x, y) => q[clamp(floor(t + 0.2 + grain(x, y) * 0.6), 0, q.length - 1)];

// Behind the text everything moves toward one quiet tone
function calmDown(p, far) {
	const d = p.img.data, cap = dark ? 62 : 222;
	for (let x = 0; x < p.W; x++) {
		const k = (CALM_CHAT ? TEXT_CALM : 0) * (1 - side(x) * (far ? open(x) : 1));
		if (k <= 0) continue;
		for (let y = 0; y < p.H; y++) {
			const i = (y * p.W + x) * 4;
			if (!d[i + 3]) continue;
			const l = (max(d[i], d[i + 1], d[i + 2]) + min(d[i], d[i + 1], d[i + 2])) / 2;
			const t = (dark ? (l > cap ? 1 - cap / l : 0) : l < cap ? (cap - l) / (231 - l) : 0) * k;
			for (let c = 0; c < 3; c++) { d[i + c] += (pal.lift[c] - d[i + c]) * t; d[i + c] += (pal.calm[c] - d[i + c]) * k * (far ? 0 : 0.35); }
		}
	}
}

/* Relief: shapes are laid into a field of heights, then lit from the upper left with cast shadows */
let Z, M, T, RW = 0, RH = 0;
const STONE = 1, BARK = 2, ROCK = 3, CAT = 4, HOLE = 5, SPOT = 6, CREAM = 7;
function relief(W, H) { RW = W; RH = H; Z = new Float32Array(W * H).fill(-60); M = new Uint8Array(W * H); T = new Float32Array(W * H); }
function set(x, y, z, m, t) {
	if (x < 0 || y < 0 || x >= RW || y >= RH) return;
	const i = y * RW + x;
	if (z < Z[i]) return;
	Z[i] = z; M[i] = m; T[i] = t || 0;
}
function ball(x0, y0, rx, ry, z0, rz, m) {
	for (let y = floor(y0 - ry); y <= y0 + ry; y++) for (let x = floor(x0 - rx); x <= x0 + rx; x++) {
		const q = 1 - ((x - x0) / rx) ** 2 - ((y - y0) / ry) ** 2;
		if (q > 0) set(x, y, z0 + sqrt(q) * rz, m);
	}
}
// A smooth path through points: calls f(x, y, t)
function path(pts, f) {
	const n = pts.length - 1, at = (i) => pts[clamp(i, 0, n)];
	for (let i = 0; i < n; i++) {
		const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), steps = ceil(hypot(c[0] - b[0], c[1] - b[1]) * 1.3) + 1;
		for (let j = 0; j < steps; j++) {
			const t = j / steps, q = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t);
			f(q(0), q(1), (i + t) / n);
		}
	}
}
// A root or branch that clings to whatever it lies on
function tube(pts, r0, r1, m, z) {
	const base = Z.slice(), q = pts.length + pts[0][0];
	path(pts, (x, y, t) => {
		const r = max(0.8, r0 + (r1 - r0) * t), a = x + (wave(t * 11, q) - 0.5) * min(r, 5) * 0.9;
		const X = clamp(round(a), 0, RW - 1), Y = clamp(round(y), 0, RH - 1), on = z === undefined ? max(0, base[Y * RW + X]) : z;
		for (let j = floor(-r); j <= r; j++) for (let i = floor(-r); i <= r; i++) {
			const d = r * r - i * i - j * j;
			if (d > 0) set(round(a + i), round(y + j), on + sqrt(d) * 1.25 + (r > 5 ? sin((i + wave(y / 9, 5) * 6) * 1.5) * 0.7 : 0), m);
		}
	});
}
function shade(p, moss) {
	const n = [0, pal.stone, pal.bark, pal.rock, pal.cat, 0, pal.cat, pal.cat];
	const z = (x, y, o) => { if (x < 0 || y < 0 || x >= RW || y >= RH) return o; const v = Z[y * RW + x]; return v < -50 ? o - 3 : v; };
	for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
		const i = y * RW + x, m = M[i];
		if (!m || m === HOLE) continue;
		const o = Z[i], nx = clamp(z(x + 1, y, o) - z(x - 1, y, o), -7, 7) * 0.5, ny = clamp(z(x, y + 1, o) - z(x, y - 1, o), -7, 7) * 0.5, l = sqrt(nx * nx + ny * ny + 1);
		let tone = max(0, (nx * 0.55 + ny * 0.6 + 0.62) / l), dim = 0;
		for (let t = 2; t < 20 && !dim; t += t < 8 ? 1 : 2) if (z(floor(x - t * 0.62), floor(y - t * 0.72), -60) > o + t * 0.75 + 1) dim = 1;
		let hollow = 0;
		for (let t = 2; t < 7; t += 2) hollow += clamp(z(x - t, y, o) + z(x + t, y, o) + z(x, y - t, o) + z(x, y + t, o) - 4 * o, -4, 14);
		tone = 0.08 + tone * (dim ? 0.42 : dark ? 0.84 : 0.8) - clamp(hollow * 0.007, -0.05, 0.2) + T[i];
		let q = n[m];
		if (moss && m !== CAT && m < 5) {
			const up = ny / l, wet = field(x / 11, y / 9, 300) + up * 0.55 + field(x / 3, y / 3, 301) * 0.25 - (m === BARK ? 0.25 : 0);
			if (wet > (abs(x - cx) < 40 * s && y > 90 * s && y < 196 * s ? 1 : 0.9)) { q = pal.moss; tone += 0.06; }
		}
		if (m === SPOT) tone = tone * 0.2; else if (m === CREAM) tone += 0.3;
		put(p, x, y, pick(q, tone * q.length, x, y));
	}
}

/* The temple. Offsets are from its middle, heights from the top, in 325ths of the height */
const TIERS = [[252, 292, 88, 40], [218, 252, 78, 34], [186, 218, 68, 28], [150, 186, 58, 22], [114, 150, 47, 16], [84, 114, 36, 10]];
const KEYS = ['####### #.....# #.###.# #.#...# #.##### #...... ########'.replace(/ /g, '/'), '..###.../.#...#../#..#..#./#.###.#./#..#..#./.#...#.#/..###..#'].map((t) => t.split('/'));
let lines = [];
function groove(x, y, g, cut) {
	x = round(x); y = round(y);
	if (x < 0 || x >= RW || y < 0 || y >= RH) return;
	const i = y * RW + x;
	if (M[i] !== STONE) return;
	if (cut !== 0) Z[i] -= 1.4 * s;
	lines.push([x, y, g, Z[i]]);
}
// Height of the face at u (-1 to 1) and v (-1 to 1)
function face(u, v) {
	const a = abs(u), hill = (x, y, rx, ry, e) => { const q = 1 - ((a - x) / rx) ** 2 - ((v - y) / ry) ** 2; return q > 0 ? e * sqrt(q) : 0; };
	const ridge = (d, r, e) => abs(d) < r ? e * sqrt(1 - (d / r) ** 2) : 0;
	const q = a ** 3.4 + abs(v) ** 3.6 * (v > 0 ? 1 + a * 0.5 : 1);
	if (q > 1) return -1;
	let z = 0.75 * (1 - q) ** 0.42 + hill(0.5, 0.3, 0.34, 0.3, 0.16);
	// Deep sockets, heavy lids half closed
	const ex = (a - 0.44) / 0.33, ey = (v + 0.13 + (a - 0.44) * 0.16) / 0.2, e = ex * ex + ey * ey;
	if (e < 1) { z -= 0.34 * (1 - e) ** 0.3; const b = 1 - (ex / 0.8) ** 2 - (ey / 0.78) ** 2; if (b > 0) z += 0.36 * sqrt(b) * (ey < 0.02 ? 1.12 : 0.8); }
	z += ridge(v + 0.4 - (a - 0.4) ** 2 * 0.9 + (a < 0.14 ? (0.14 - a) * -0.9 : 0), 0.085, a < 0.88 ? 0.24 : 0);
	// The nose, wide at its foot
	const t = (v + 0.38) / 0.66;
	if (t > 0 && t < 1) { const r = 0.085 + t * t * 0.13; if (a < r) z += (0.1 + 0.3 * t) * sqrt(1 - (a / r) ** 2); }
	z += hill(0.17, 0.24, 0.1, 0.08, 0.2);
	// Lips with a small smile
	const lip = v - 0.56 + a * a * 0.45;
	if (a < 0.5) { const end = sqrt(1 - (a / 0.5) ** 2); z += ridge(lip + 0.055, 0.075, 0.26 * end) + ridge(lip - 0.085, 0.085, 0.3 * end); if (abs(lip - 0.012) < 0.024) z -= 0.16; }
	return z + hill(0, 0.88, 0.3, 0.14, 0.14);
}
// The outer parts of the temple move in where there is little room
const thin = (v) => v < -48 ? -48 + (v + 48) * clamp(slim * 2.3 - 1.3, 0.1, 1) : v;
function temple() {
	const bh = max(5, round(8 * s)), bw = max(8, round(15 * s));
	TIERS.forEach(([a, b, half, z], k) => {
		const y0 = round(a * s), y1 = round(b * s);
		half *= slim;
		for (let y = y0; y < y1; y++) {
			const d = y - y0, row = floor(d / bh), wide = half * s + d * 0.1;
			for (let x = floor(cx - wide); x <= cx + wide; x++) {
				const q = x - round(cx) + 900 * bw + (row & 1) * (bw >> 1), col = floor(q / bw), n = hash(col + k * 57, row + k * 9);
				if (abs(x - cx) > wide - bw * hash(row + k * 9, x > cx ? 4 : 5) * (row ? 0.7 : 1.5)) continue;
				const gap = q % bw === 0 || d % bh === bh - 1;
				set(x, y, (z + n * 2.2 + (d < 3 * s ? 3 : 0)) * s - (gap ? 1.3 : 0), STONE, (hash(col, row + k * 31) - 0.5) * 0.2);
			}
		}
		// A frieze along the tier, in two halves
		if (k < 5) {
			const key = KEYS[k & 1], kw = key[0].length, from = (k > 2 ? 47 : k ? 27 : 31) * s, y = y0 + round((y1 - y0) * 0.5) - 3;
			for (let x = ceil(from); x < half * s - 6; x++) for (let j = 0; j < 7; j++) if (key[j][(x - ceil(from)) % kw] === '#') { groove(cx + x, y + j, k); groove(cx - x, y + j, k); }
		}
	});
	// The face, one great block
	const fy = 142 * s, rx = 43 * s, ry = 54 * s;
	for (let y = floor(fy - ry); y <= fy + ry; y++) for (let x = floor(cx - rx); x <= cx + rx; x++) {
		const u = (x - cx) / rx, v = (y - fy) / ry, f = face(u, v);
		if (f < 0) continue;
		const row = floor((v + 1) * 6), gap = floor((v + 1) * 6) !== floor((v + 1 - 1 / ry) * 6) || floor(u * 2.5 + row * 0.5) !== floor((u - 1 / rx) * 2.5 + row * 0.5);
		set(x, y, (24 + f * 22) * s - (gap ? 0.7 : 0), STONE, (hash(floor(u * 2.5 + row * 0.5), row) - 0.5) * 0.08);
	}
	const ring = (u, v, r, g, a, b) => { for (let t = a; t < b; t += 0.6 / r / rx) for (const m of [-1, 1]) groove(cx + m * (u + cos(t) * r) * rx, fy + (v + sin(t) * r * 0.8) * ry, g); };
	// Lines on the cheeks and the chin, then the forehead
	for (let j = 0; j < 3; j++) for (let t = 0; t < 1; t += 0.02) for (const m of [-1, 1]) groove(cx + m * (0.56 + t * 0.32 - j * 0.03) * rx, fy + (0.2 + j * 0.12 + t * t * -0.1) * ry, 5);
	for (let t = -1; t < 1; t += 0.02) groove(cx + t * 0.2 * rx, fy + (0.84 - t * t * 0.07) * ry, 5);
	ring(0, -0.7, 0.15, 6, 0, 6.3); ring(0, -0.7, 0.05, 6, 0, 6.3);
	ring(0.33, -0.66, 0.11, 6, -3.1, 1.6);
	for (let t = 0.33; t < 0.8; t += 0.01) for (const m of [-1, 1]) groove(cx + m * t * rx, fy + (-0.57 + (t - 0.33) * 0.25) * ry, 6);
	// The doorway, its frame and the stairs
	const dy = 206 * s, db = round(252 * s);
	for (let y = floor(dy - 9 * s); y < 300 * s; y++) for (let x = floor(cx - 34 * s); x <= cx + 34 * s; x++) {
		const a = abs(x - cx) / s, d = (y - dy) / s;
		if (y < db) {
			const top = a * a * 0.035;
			if (a < 12 && d > top) { const i = y * RW + x; if (x < RW) { Z[i] = 20 * s; M[i] = HOLE; } } else if (a < 19 && d > top - 8) set(x, y, (45 + (a < 14 ? 2 : 0) + (d < 0 && a < 4 ? 3 : 0)) * s - (floor(d / 9) !== floor((d - 1 / s) / 9) ? 1 : 0), STONE, 0.04);
		} else {
			const st = floor((y - db) / max(3, round(5 * s))), half = 20 + st * 0.9;
			if (a < half && !(a > half - 6 && hash(st, x > cx ? 7 : 3) < 0.4)) set(x, y, (46 + st * 4) * s, STONE, (hash(floor((x + st * 5) / 9), st) - 0.5) * 0.16);
			else if (a < half + 7) set(x, y, (52 + st * 1.5) * s - ((y - db) % 9 === 0 ? 1 : 0), STONE, 0.02);
		}
	}
	for (let y = round(196 * s); y < 290 * s; y++) for (const m of [-1, 1]) groove(cx + m * (y < db ? 16 : 23 + (y - db) / s * 0.19) * s, y, y < db ? (y < 218 * s ? 2 : 1) : 0);
	// Blocks that came down, at the foot and in the water
	[[-78, 290, 9], [-62, 296, 7], [-44, 292, 6], [48, 297, 9], [68, 290, 7]].forEach(([x, y, r], i) => {
		const a = (hash(i, 3) - 0.5) * 0.7;
		for (let j = -r * 2; j < r * 2; j++) for (let l = -r * 2; l < r * 2; l++) {
			const u = l * cos(a) + j * sin(a), v = j * cos(a) - l * sin(a);
			if (abs(u) < r * s && abs(v) < r * 0.62 * s) set(round(cx + thin(x) * s + l), round(y * s + j), (58 - max(0, abs(u) / s - r + 2) - max(0, abs(v) / s - r * 0.62 + 2)) * s, STONE, v < -r * 0.3 * s ? 0.25 : 0);
		}
	});
	// The giant tree above, and its roots
	const R = (q, r0, r1) => { const v = q.split(' ').map(Number), a = []; for (let i = 0; i < v.length; i += 2) a.push([cx + thin(v[i]) * s, v[i + 1] * s]); tube(a, r0 * s, r1 * s, BARK); };
	R('30 -14 25 20 20 52 18 84', 12, 17);
	R('12 74 -12 82 -36 88 -50 108 -52 150 -60 190 -68 226 -74 258 -84 296', 8, 4);
	R('6 80 -18 90 -38 102 -47 140 -45 178 -32 198 -28 226 -40 262 -54 298', 5, 2.5);
	R('10 82 0 94 -12 100 -22 112 -25 120', 4, 1.2);
	R('26 76 42 90 52 116 52 160 64 196 70 240 88 296', 9, 5);
	R('20 82 36 98 48 134 42 176 48 204 34 226 36 262 30 276', 5, 2);
	R('50 112 66 128 74 170 90 210 98 250', 4, 2.5);
	R('-52 150 -66 160 -70 190 -76 216 -80 250', 3, 2);
	R('16 84 20 96 15 106 18 116', 2.6, 1);
}

// Edge of the cliff on the right, at y in 325ths
const cliffEdge = (v) => 90 + smooth(108, 126, v) * 18 + smooth(184, 204, v) * 20 + (wave(v / 9, 61) - 0.5) * 9;
const FALLS = [[32, 58, 30, 120], [40, 78, 112, 196], [50, 99, 188, 276]];
function cliff() {
	for (let y = floor(22 * s); y < 300 * s; y++) for (let x = 0; x < min(W, LX(140)); x++) {
		const v = y / s, u = (x - k0) / s;
		if (v < 32 + (wave(u / 8, 62) - 0.5) * 16 + smooth(70, 92, u) * 14 || u > cliffEdge(v)) continue;
		let wet = false;
		for (const [a, b, c, d] of FALLS) if (v > c - 2 && v < d + 20 && u > a + (wave(v / 5, 63) - 0.5) * 7 && u < b + (wave(v / 6, 64) - 0.5) * 8) wet = true;
		if (wet) continue;
		// Facets of broken rock: the nearest of a loose grid of points
		let near = 99, next = 99, n = 0, fx = 0, fy = 0;
		for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
			const a = floor(u / 13) + i, b = floor(v / 17) + j, px = (a + 0.1 + hash(a, b + 66) * 0.8) * 13 - u, py = (b + 0.1 + hash(a, b + 67) * 0.8) * 17 - v, d = abs(px) * 0.9 + abs(py) * 0.62;
			if (d < near) { next = near; near = d; n = hash(a, b + 68); fx = px; fy = py; } else if (d < next) next = d;
		}
		set(x, y, (16 + (v > 190 ? 12 : v > 116 ? 6 : 0) + n * 11 + fx * (hash(n * 999, 1) - 0.62) * 0.9 + fy * (0.35 + hash(n * 999, 2) * 0.5) - (next - near < 1.1 ? 2.5 : 0) + field(u / 3, v / 4, 69) * 2) * s, ROCK, (n - 0.5) * 0.16);
	}
	// Rocks in the water's way
	[[36, 119, 7], [54, 121, 5], [74, 118, 7], [48, 194, 8], [66, 197, 6], [84, 195, 7], [58, 274, 8], [80, 279, 6], [104, 276, 10], [120, 284, 8], [44, 280, 10]].forEach(([x, y, r]) => ball(LX(x), y * s, r * 1.2 * s, r * 0.8 * s, 24 * s, r * s, ROCK));
}
// The fallen column, a bridge over the pool
function column() {
	const x0 = LX(96), x1 = LX(194), r = 8.5 * max(0.8, s);
	for (let x = floor(x0); x < x1; x++) {
		const t = (x - x0) / (x1 - x0), mid = 267 * s + t * 6 * s, drum = floor(t * 5.5), f = t * 5.5 - drum, cap = t < 0.07 ? 1.25 : 1;
		for (let y = -ceil(r * cap); y <= r * cap; y++) {
			const q = y / r / cap;
			if (abs(q) > 1 || x > x1 - 5 + hash(floor((y + 20) / 3), 71) * 5) continue;
			set(x, round(mid + y + (drum & 1)), 52 * s + sqrt(1 - q * q) * r - (f < 0.03 ? 2 : 0) + (cap > 1 ? 1 : sin(Math.asin(q) * 9) * 0.8), STONE, (hash(drum, 72) - 0.5) * 0.14);
		}
	}
	jag = [round(LX(146)) - 27, round(267 * s + 3 * s - r) - 28];
}

/* Plants */
function leaf(p, x, y, a, len, wide, q, t) {
	const c = cos(a), d = sin(a), r = len * wide;
	for (let i = 0; i <= len; i++) {
		const b = sin(min(1, i / len * 0.92 + 0.08) * PI) * r;
		for (let j = -b; j <= b; j += 0.7) { const X = round(x + c * i - d * j), Y = round(y + d * i + c * j); put(p, X, Y, pick(q, t + (abs(j) < 0.5 && len > 6 ? 0.9 : (c * j > 0 ? -0.5 : 0.3)), X, Y)); }
	}
}
// A mass of leaves, dark ones first, light ones toward the light
function clump(p, x, y, rx, ry, q, seed, size, lo, hi) {
	const n = ceil(rx * ry * 0.22 / (size * size) * 9);
	for (let i = 0; i < n; i++) {
		const a = hash(i, seed) * 6.283, r = sqrt(hash(i, seed + 1)) * (1 - i / n * 0.25), X = cos(a) * r, Y = sin(a) * r, t = i / n;
		leaf(p, x + X * rx, y + Y * ry, Math.atan2(Y * 0.6 + 0.75, X) + (hash(i, seed + 2) - 0.5) * 1.3, size * (0.7 + hash(i, seed + 3) * 0.7), 0.27, q, lo + (hi - lo) * clamp(t * 0.62 + (-X * 0.5 - Y * 0.6) * 0.42 + 0.12, 0, 1));
	}
}
// A fern or palm frond that bends down
function frond(p, x, y, a, len, bend, q, t, wide) {
	for (let i = 0; i < len; i++) {
		const v = i / len, c = cos(a), d = sin(a), l = sin(PI * min(1, v * 0.85 + 0.12)) * len * wide;
		x += c; y += d; a += bend / len * (c > 0 ? 1 : -1);
		if (i % 2 === 0) for (const m of [-1, 1]) for (let j = 0; j < l; j++) {
			const X = x + (c * 0.55 - d * m * 0.85) * j, Y = y + (d * 0.55 + c * m * 0.85) * j + j * j / l * 0.25;
			put(p, X, Y, pick(q, t + (m * (c > 0 ? 1 : -1) < 0 ? 1 : -0.4) - j / l * 0.8 + v, round(X), round(Y)));
		}
		put(p, x, y, q[clamp(floor(t + 2), 0, q.length - 1)]);
	}
}
// A broad leaf with a pale rib and torn edges
function blade(p, x, y, a, len, wide, bend, q, t, seed) {
	for (let i = 0; i < len; i += 0.7) {
		const v = i / len, c = cos(a), d = sin(a), b = len * wide * sin(PI * min(1, v * 0.93 + 0.05)) ** 0.7;
		x += c * 0.7; y += d * 0.7; a += bend / len * 0.7 * (c > 0 ? 1 : -1);
		for (let j = -b; j <= b; j += 0.6) {
			const m = (j > 0) === (c > 0) ? -1 : 1, vein = floor((i - abs(j) * 0.55) / 5), torn = hash(vein, seed + m) > 0.62 && abs(j) > b * 0.45 && ((i - abs(j) * 0.55) / 5 - vein) < 0.3;
			if (torn) continue;
			const X = round(x - d * j), Y = round(y + c * j);
			put(p, X, Y, pick(q, t + (abs(j) < 0.8 ? 2 : m * 0.75 + (((i - abs(j) * 0.55) / 5 - vein) < 0.2 ? -0.7 : 0) + (abs(j) > b - 1.2 && m > 0 ? 0.9 : 0)), X, Y));
		}
	}
}
function orchid(p, x, y, r) {
	const c = pinkC, lite = mix(c, [255, 250, 250], dark ? 0.45 : 0.6), low = mix(c, dark ? [20, 10, 60] : [110, 10, 90], 0.4);
	['.a.a.', 'aabaa', '.byb.', 'abcba', '..c..'].forEach((t, j) => [...t].forEach((m, i) => m !== '.' && put(p, x + i * r - 2, y + j - 2, { a: lite, b: c, c: low, y: [255, 220, 110] }[m])));
}
function crystal(p, x, y, a, len, r) {
	for (let i = 0; i < len; i++) {
		const b = i > len - r * 1.6 ? (len - i) / 1.6 : r;
		for (let j = -b; j <= b; j += 0.6) put(p, x + cos(a) * i - sin(a) * j, y + sin(a) * i + cos(a) * j, mix(mix(glowC, [20, 60, 120], j > 0 ? 0.1 : 0.5), [250, 255, 255], j > b * 0.5 ? 0.6 : i / len * 0.25));
	}
}

function forest(p) {
	const q = pal.air, mx = LX(dark ? 166 : 138), my = (dark ? 66 : 8) * s;
	const air = (x, y) => {
		const d = hypot(x - mx, y - my) / s, e = open(x), low = y / pool;
		return dark ? 2.5 + e * 0.9 + 4 * exp(-((d / 58) ** 2)) + low * low * (1.5 + 1.2 * e) : 8.3 - e * 2.1 + 2.6 * exp(-((d / 90) ** 2)) * e + low * low * 0.9 - (1 - low) * e * 1.1;
	};
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(p, x, y, pick(q, air(x, y), x, y));
	if (dark) for (let i = 0; i < 60; i++) { const x = floor(hash(i, 81) * W), y = floor(hash(i, 82) * H * 0.42); if (side(x) > 0.3) put(p, x, y, q[hash(i, 83) > 0.7 ? 9 : 7]); }
	// Four rows of trees, each darker and nearer. They melt into the mist behind the text
	for (let n = 0; n < 4; n++) {
		const gap = [18, 23, 31, 43][n] * s, off = n * 7.7, deep = (dark ? [0.7, 1.5, 2.4, 3.3] : [0.8, 1.9, 3.3, 4.9])[n], th = [1.2, 2.2, 3.8, 6.2][n] * s;
		for (let x = 0; x < W; x++) {
			const e = open(x), c0 = floor((x + off) / gap), crown = (34 + n * 4) * s * (0.4 + e * 0.9) * (0.5 + field(x / (7 + n * 3) / s, n, 86)) + wave(x / 2.5, 87 + n) * 4, bush = (20 + n * 6) * s * (0.4 + e * 0.6) * (0.4 + wave(x / (6 + n * 3) / s, 88 + n)) + wave(x / 2, 89) * 3;
			for (let y = 0; y < pool; y++) {
				let hit = y < crown - (dark ? 8 : 0) * s || y > pool - bush;
				for (let c = c0 - 1; c <= c0 + 1 && !hit; c++) {
					const m = (c + 0.2 + hash(c, n + 90) * 0.6) * gap - off + (wave(y / 85 / s, c * 7 + n) - 0.5) * 16 * s, v = y / pool;
					hit = abs(x - m) < th * (0.55 + hash(c, n + 91) * 0.7) * (1 + max(0, v - 0.75) * 3 + max(0, 0.25 - v) * 1.4);
				}
				if (!hit || (dark && hypot(x - mx, (y - my) * 0.8) < (52 - n * 5) * s)) continue;
				put(p, x, y, pick(q, air(x, y) - deep * (n > 1 ? smooth(0.02, 0.6, e) : 0.5 + 0.5 * e) + (y / pool) ** 3 * 1.2, x, y));
			}
		}
	}
}

// The moon, with a few flat seas
function moon(p) {
	const mx = LX(166), my = 66 * s;
	const r = 24 * s;
	for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) {
		const d = hypot(x, y), X = round(mx + x), Y = round(my + y);
		if (d > r) continue;
		const sea = field(x / s / 8 + 9, y / s / 7, 84) > 0.56, edge = d > r - 1.2;
		put(p, X, Y, sea ? [178, 220, 208] : edge || x + y > r * 0.95 + grain(X, Y) * 5 ? [206, 238, 220] : [243, 255, 232]);
	}
}

// The pool: what stands above it, upside down in the water
function water(p, over) {
	const d = p.img.data, f = over.img.data, q = pal.deep;
	for (let y = pool; y < H; y++) {
		const v = (y - pool) / (H - pool), from = floor(pool - 1 - (y - pool) * 2.1);
		for (let x = 0; x < W; x++) {
			const e = side(x), X = clamp(x + round((hash(floor(y / 2), 95) - 0.5) * 4 * v + sin(y * 1.3) * 1.2), 0, W - 1), i = (max(0, from) * W + X) * 4, src = f[i + 3] ? f : d;
			const c = pick(q, (dark ? 3.9 - v * 3.2 + e * 0.4 : 4.7 - e * (1 + v * 2.6)) + (field(x / 16, y / 1.6, 96) - 0.5) * 2, x, y);
			put(p, x, y, mix(c, [src[i], src[i + 1], src[i + 2]], (dark ? 0.42 : 0.3) * (1 - v * 0.5)));
			if (y === pool) put(p, x, y, mix(c, pal.water[4], dark ? 0.2 : 0.5));
		}
	}
}

function glowOf(cells, color, core) {
	const p = plane(W, H), near = dark ? 3 : 2;
	for (const [x, y] of cells) for (let j = -near; j <= near; j++) for (let i = -near; i <= near; i++) {
		const a = (1 - hypot(i, j) / (near + 1)) * (dark ? 0.42 : 0.3) * 255, X = x + i, Y = y + j;
		if (X >= 0 && X < W && Y >= 0 && Y < H && a > p.img.data[(Y * W + X) * 4 + 3]) put(p, X, Y, color, a);
	}
	for (const [x, y] of cells) put(p, x, y, core);
	return done(p);
}

function build() {
	if (!ctx || !w || !h) return;
	P = max(2, round(PIXEL * max(1, h / 1300))); W = ceil(w / P); H = ceil(h / P); s = H / 325; pal = dark ? DARK : LIGHT;
	k0 = w < 1100 ? 0 : min(0, (w / 2 - 500) / P - 195 * s);
	big = w >= 1100; cx = round(big ? W - clamp(room() / P * 0.5, 22 * s, 84 * s) : W / 2); slim = big ? clamp((cx - W + room() / P + 8) / 88 / s, 0.6, 1) : 1; pool = round(270 * s);
	const c = FOLLOW_THEME && theme && theme.colors;
	glowC = vivid(rgb(c ? c.accent : COLOR_A), dark ? 0.72 : 0.8, dark ? 0.62 : 0.55); warmC = mix(vivid(rgb(c ? c.accent2 : COLOR_B), 0.8, 0.6), [255, 200, 60], dark ? 0 : 0.55); pinkC = vivid(rgb(c ? c.accent3 : COLOR_C), 0.72, 0.62);

	lines = [];
	relief(W, H); temple();
	if (big) {
	cliff(); column();
	// The tree on the cliff, and the branch for the macaws
	tube([[LX(112), 292 * s], [LX(116), 200 * s], [LX(110), 120 * s], [LX(116), 50 * s], [LX(112), -12 * s]], 6.5 * s, 5 * s, BARK, 46 * s);
	tube([[LX(112), 134 * s], [LX(130), 126 * s], [LX(152), 128 * s], [LX(172), 122 * s], [LX(190), 124 * s]], 3.4 * s, 1.3, BARK, 48 * s);
	tube([[LX(113), 268 * s], [LX(100), 284 * s], [LX(88), 300 * s]], 4 * s, 2 * s, BARK, 54 * s);
	}
	const over = plane(W, H);
	shade(over, true);
	// Inside the doorway: dark, and a golden seed that floats
	const sx = cx, sy = 232 * s, lights = plane(W, H);
	for (let y = floor(200 * s); y < 300 * s; y++) for (let x = floor(cx - 40 * s); x < min(W, cx + 40 * s); x++) {
		const i = y * W + x, d = hypot(x - sx, (y - sy) * 0.85) / s, hole = M[i] === HOLE;
		if (hole) put(over, x, y, mix(dark ? [16, 12, 40] : [54, 24, 50], warmC, clamp(floor((0.75 - d / 30) * 6 + grain(x, y)) / 6, 0, 1) * 0.8));
		const a = clamp(floor((1 - d / (hole ? 22 : 36)) * 7 + grain(x, y)) / 7, 0, 1);
		if (a > 0 && (hole || M[i])) put(lights, x, y, mix(warmC, [255, 236, 150], hole ? a * 0.7 : 0), a * (hole ? 210 : dark ? 120 : 90));
		if (hole && d < 5.2) put(lights, x, y, d < 3.4 ? [255, 255, 236] : [255, 236, 160]);
	}
	door = done(lights);
	lines = lines.filter(([x, y, , z]) => Z[y * W + x] <= z + 0.3);
	// The grooves themselves, always there
	for (const [x, y] of lines) put(over, x, y, dark ? [14, 44, 74] : [92, 92, 104]);
	const white = dark ? [226, 255, 246] : [214, 255, 246];
	lit = [];
	for (let g = 0; g < 7; g++) lit[g] = glowOf(lines.filter((l) => l[2] === g), glowC, mix(glowC, white, dark ? 0.35 : 0.1));
	// The eyes under their lids
	const ec = [];
	for (let x = -0.24; x <= 0.24; x += 0.01) for (const m of [-1, 1]) for (let y = 0.02; y < 0.13 * sqrt(1 - (x / 0.25) ** 2); y += 0.01) ec.push([round(cx + m * (0.44 + x) * 43 * s), round((142 + (-0.13 - x * 0.16 + y) * 54) * s)]);
	eyes = glowOf(ec, warmC, mix(warmC, [255, 255, 225], 0.4));

	let p = plane(W, H);
	forest(p);
	water(p, over);
	// The pool also holds the moon's path and the light of the door
	calmDown(p, 1); calmDown(over);
	if (dark && big) moon(p);
	back = done(p); stone = done(over);

	// Falling water, one tile for each step, taller than the fall by one turn
	falls = FALLS.map(([a, b, y0, y1], n) => {
		const fw = ceil((b - a + 8) * s), fh = ceil((y1 - y0) * s), p = plane(fw, fh + TILE);
		for (let x = 0; x < fw; x++) for (let y = 0; y < p.H; y++) {
			const u = y / TILE * 2 * PI, a = wave(x / 2.3, n + 97) * 19, edge = min(x, fw - x) / fw;
			put(p, x, y, pick(pal.water, 2.3 + sin(u + a) * 0.9 + sin(u * 3 + a * 2.3) * 0.7 + (hash(x, n + 99) - 0.5) * 1.8 - exp(-edge * 14) * 1.3, x, y));
		}
		return { c: done(p), x: round(LX(a - 4)), y: round(y0 * s), h: fh };
	});
	p = plane(25, 17);
	for (let y = 0; y < 17; y++) for (let x = 0; x < 25; x++) { const a = 1 - hypot((x - 12) / 12, (y - 8) / 8); if (a > grain(x, y) * 0.5) put(p, x, y, pal.water[dark ? 3 : 4], a > 0.45 ? 210 : 120); }
	puff = done(p);

	// Leaves: the canopy, ferns on the stones, and the large ones close by
	p = plane(W, H);
	const q = pal.leaf, L = LX;
	const wide = big, CL = (x, y, rx, ry, sd, z, lo, hi) => clump(p, x, y * s, rx * s, ry * s, q, sd, z * max(0.75, s), lo, hi);
	const R = (v) => cx + thin(v) * s;
	if (wide) {
		[[-40, 14, 34, 16], [-62, 2, 30, 14], [70, 30, 34, 26], [44, 8, 40, 20], [0, 4, 40, 18], [-20, 26, 20, 11], [88, 64, 22, 20]].forEach(([x, y, a, b], i) => CL(R(x), y, a, b, 200 + i * 9, 6, 0, 5.6));
		[[14, 8, 40, 22], [60, 0, 42, 18], [100, 12, 30, 15], [134, 0, 30, 12], [6, 42, 20, 16], [92, 34, 18, 9]].forEach(([x, y, a, b], i) => CL(L(x), y, a, b, 300 + i * 9, 6, 0, 5.6));
	}
	// Plants on the ledges
	[[-76, 250, 8], [-74, 216, 7], [-60, 184, 7], [62, 184, 9], [76, 216, 9], [-36, 84, 7], [92, 250, 10], [-50, 148, 5], [50, 112, 7]].forEach(([x, y, r], i) => { CL(R(x), y, r * 1.5, r * 0.7, 400 + i * 7, 4, 0.6, 5.6); if (i % 2) orchid(p, R(x) + 2, y * s - 2, 1); });
	[[44, 31, 13], [102, 262, 9], [88, 50, 10], [102, 120, 9], [118, 200, 10], [24, 110, 10], [20, 190, 12], [110, 205, 7]].forEach(([x, y, r], i) => big && CL(LX(x), y, r * 1.5, r * 0.8, 500 + i * 7, 4, 0.5, 5.6));
	// Lianas with leaves
	const vine = (x0, y0, x1, y1, sag, n) => path([[x0, y0 * s], [x0 * 0.7 + x1 * 0.3, (y0 * 0.7 + y1 * 0.3 + sag * 0.85) * s], [x0 * 0.3 + x1 * 0.7, (y0 * 0.3 + y1 * 0.7 + sag * 0.85) * s], [x1, y1 * s]], (x, y, t) => {
		put(p, x, y, q[2]); put(p, x + 1, y, q[3]);
		if (hash(floor(y * 3 + x), n) > 0.72) leaf(p, x, y, hash(floor(x + y), n + 1) * 3.1, 3.4, 0.3, q, 2.4 + hash(floor(y), n) * 2.4);
	});
	if (wide) {
		vine(L(116), 20, L(182), -4, 62, 3); vine(L(60), 10, L(114), 62, 40, 4); vine(R(-66), -4, R(-10), 30, 46, 5); vine(R(-78), -4, R(-76), 96, 0, 6); vine(R(-60), 0, R(-62), 62, 0, 7); vine(L(140), -4, L(141), 92, 0, 8); vine(L(128), -4, L(127), 66, 0, 9); vine(R(74), 40, R(76), 130, 0, 10);
		for (let i = 0; i < 5; i++) orchid(p, L(122 + i * 11) + hash(i, 5) * 4, (122 + hash(i, 6) * 5) * s + 3, 1);
	}
	// Crystals at the foot of the temple and by the falls
	const spots = [[R(-76), 300], [R(-34), 290], [R(66), 288], [LX(122), 282]], halos = plane(W, H);
	if (big) spots.forEach(([x, y], i) => {
		for (const [j, t] of [[-1, 11], [1, 9], [0.25, 18], [-2, 6], [2.1, 7]]) crystal(p, x + j * 4 * s, y * s, -PI / 2 + j * 0.3, t * (0.85 + hash(i, j * 9) * 0.3) * s, 2.7 * s);
		for (let j = -28; j < 28; j++) for (let l = -28; l < 28; l++) { const a = floor((1 - hypot(l, j * 1.2) / 27) * 6 + grain(l + 32, j + 32)) / 6; if (a > 0) put(halos, x + l, y * s - 6 + j, glowC, a * (dark ? 130 : 40)); }
	});
	calmDown(halos); gems = done(halos);
	// The near bank, high at the edges and open behind the text
	if (wide) for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 26; i++) {
		const right = i & 1, e = (i >> 1) / 12, d = (e + hash(i, 101 + pass) * 0.06) * (right ? 148 : 184) * s, x = right ? W - d : d + k0 * 0.5, up = 1 - e, y = (330 - up * (pass ? 8 : 26)) * s;
		const len = (20 + up * 26 + hash(i, 102) * 10) * s * (pass ? 0.8 : 1);
		if (i % 5 < 2) for (let j = -1; j < 2; j++) blade(p, x + j * 3, y + 6, -PI / 2 + j * 0.55 + (right ? -0.2 : 0.2), len * (1 - abs(j) * 0.2), 0.16, 1.1, q, pass ? 2.9 : 1.6, i * 7 + j);
		else for (let j = -3; j < 4; j++) frond(p, x, y + 4, -PI / 2 + j * 0.42, len * (0.95 - abs(j) * 0.07), 1.5, q, pass ? 2.6 : 1.2, 0.17);
		if (pass && i % 3 === 0) for (let j = 0; j < 4; j++) orchid(p, x + (hash(i, j + 5) - 0.5) * 22, y - len * 0.5 - hash(i, j) * 12, 1);
	}
	if (wide) for (let i = 0; i < 10; i++) for (const m of [0, 1]) blade(p, m ? W + 4 - i * 2 : i * 2 - 4, 334 * s, -PI / 2 + (m ? -1 : 1) * (i % 5 * 0.27 - 0.1), (i < 5 ? 84 - i * 6 : 56 - i * 2) * s, 0.15, 0.9, q, i < 5 ? 0.9 : 2.2, i * 9 + m);
	calmDown(p);
	leaves = done(p);

	// Beams from the upper left, through the leaves
	p = plane(W, H);
	const bx = LX(138), by = -40 * s;
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const a = Math.atan2(x - bx, y - by), d = hypot(x - bx, y - by) / H, b = smooth(0.46, 0.6, wave(a * 7 + 20, 103)) * smooth(1.5, 0.3, d) * (0.4 + 0.6 * open(x));
		const t = a < -0.3 ? 0 : floor(b * 5 + grain(x, y)) / 5;
		if (t > 0) put(p, x, y, dark ? [150, 226, 222] : [255, 242, 158], t * (dark ? 44 : 40 + 130 * open(x)));
	}
	beams = done(p);
	animals();
}

function animals() {
	// The jaguar on its side of the column, from asleep to awake
	const head = '..000... .031100. .0310444 .0044404 .0440444 04444440 04400443 04350333 04445331 03455511 .0455550 ..045500 ..003555 ....0000'.split(' ');
	cats = [0, 1, 2, 3].map((n) => {
		const t = n / 3, hx = 48 - t * 3, hy = 20 - t * 12;
		relief(64, 36);
		ball(25, 20, 18, 7.6, 0, 7, CAT); ball(11, 20, 9.6, 8.4, 2, 7, CAT); ball(37, 18.5, 7.5, 8.6, 2, 7, CAT);
		tube([[10, 26], [16, 27], [24, 26.6]], 2.4, 1.9, CAT, 8); tube([[35, 24], [44, 26.5], [58, 26.6]], 3, 2.2, CAT, 7);
		tube([[36, 15.5], [hx - 1, hy]], 7, 5, CAT, 4);
		const p = plane(64, 36);
		T.fill(-0.12);
		// Rosettes: open rings in rows, and a pale belly
		for (let y = 0; y < 30; y++) for (let x = 0; x < 64; x++) {
			const i = y * 64 + x, j = floor(y / 5), u = (x + (j & 1) * 3.3) / 6.6, fx = (u - floor(u) - 0.5) * 6.6, fy = (y / 5 - j - 0.5) * 5, d = hypot(fx, fy);
			if (M[i] !== CAT) continue;
			if (y > 24 && x < 42) M[i] = CREAM;
			else if (y > 23 ? d < 1 : d > 1.1 && d < 2.3 && fx + fy < 1.8) M[i] = SPOT;
		}
		shade(p, false);
		const X = round(hx) - 7, Y = round(hy) - 6;
		head.forEach((l, y) => { for (let x = 0; x < 15; x++) { const m = l[x > 7 ? 14 - x : x]; if (m !== '.') put(p, X + x, Y + y, pal.cat[max(0, m - (x > 10 && m < 5 ? 1 : 0))]); } });
		return { c: done(p), x: X, y: Y + 6 };
	});
	const art = [
		'...rrrr..../..rrrrrr.../..rrwwwkk../.rrrwewkkk./.rrrwwwk.k./.rrrrrr..k./.rrrrrrr.../Rrrrrrrrr../Ryyrrrrrr../Rbyyrrrrr../bbbyyrrrr../bbbbyrrrr../bbbbbrrrr../.bBbbrrr.../.bBbbrrr.../.BBbbkkkk../..Bbbr...../..Rbrr...../..Rrr....../..Rrr....../..Rr......./..Rr......./.Rrr......./.Rr......../.Rr......../.R.........',
		'......bb............/.....bbby.........../......bbyr........../.......byyr........./........yyrr...rrr../RRrrrrrrrrrrrrrrwwk./..RRRrrrrrrrrrrrrk.k/...........rrrr.....',
		'................rrr./RRrrrrrrrrrrrrrrwwk./..RRRrrrrrrrrrrrrk.k/........yyrrrrr....../.......byyr........./......bbyr........../.....bbby.........../......bb............'];
	const reds = { r: 'e8323c', R: '9c1c44', y: 'ffc83c', b: '2f7cf0', B: '1c48ac', w: 'fff4e4', k: '2a2038', e: '181020' }, blues = { r: '2492ee', R: '1a58b8', y: '46c8f0', b: '1f6ae0', B: '163c9c', w: 'fffbe6', k: '221c34', e: '181020' };
	birds = [reds, blues].map((c, n) => art.map((t) => {
		const row = t.split('/'), p = plane(row[0].length, row.length);
		row.forEach((l, y) => [...l].forEach((m, x) => { if (m !== '.') { let a = rgb('#' + (n && m === 'r' && x > 5 && y > 6 && row.length > 20 ? 'ffc434' : c[m])); if (dark) a = mix(a, [14, 40, 90], x < 3 ? 0.45 : 0.24); put(p, x, y, a); } }));
		return done(p);
	}));
	perch = [[LX(146), 128 * s, 0], [LX(160), 126 * s, 1]];
}

/* Every frame */
function draw(c, x, y, a) { const q = P * dpr; ctx.globalAlpha = a; ctx.drawImage(c, round(x) * q, round(y) * q, c.width * q, c.height * q); }
function dot(x, y, c, a, n, m) { const q = P * dpr; ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(round(x) * q, round(y) * q, (n || 1) * q, (m || 1) * q); }

const FLYC = ['', '', ''];
function butterfly(x, y, n, a) {
	const wide = sin(time * (6 + n % 3) + n) > -0.1, c = FLYC[n % 3];
	x = round(x); y = round(y);
	if (wide) { dot(x - 3, y - 2, c, a, 2); dot(x + 2, y - 2, c, a, 2); dot(x - 3, y - 1, c, a, 7); dot(x - 2, y, c, a, 5); dot(x - 2, y + 1, c, a * 0.8); dot(x + 2, y + 1, c, a * 0.8); } else { dot(x - 1, y - 3, c, a, 3, 3); dot(x - 1, y, c, a * 0.8, 3); }
	dot(x, y - 1, dark ? '#16324a' : '#3a2440', a, 1, 3);
}

function act(dt) {
	const busy = state !== 'idle', writing = state === 'writing';
	awake += ((busy ? 1 : 0) - awake) * (1 - exp(-dt * (busy ? 2.2 : 0.7)));
	if (writing) climb = min(7.5, climb + dt / LINE_SECONDS);
	else if (!busy && finale <= 0) climb = 0;
	if (finale > 0) finale -= dt;
	for (let g = 0; g < 7; g++) {
		const want = climb > g ? 1 : 0;
		level[g] += (want - level[g]) * (1 - exp(-dt * (want ? 2.4 : 3 / FADE_SECONDS)));
	}
	const e = finale > 0 ? smooth(7, 5.6, finale) * smooth(1, 4, finale) : 0;
	eyeGlow += (e - eyeGlow) * min(1, dt * 4);
	if (flutter >= 0 && (flutter += dt) > 14) flutter = -1;
	if (reduced) { flight = -1; return; }
	if (flight < 0) { if (FLIGHT_EVERY > 0 && big && (flightWait -= dt) <= 0) { flight = 0; flightWait = FLIGHT_EVERY * (0.6 + Math.random() * 0.8); } } else if ((flight += dt / 9) > 1) flight = -1;
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!back || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0, q = P * dpr;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.2 : 1)) % 62832;
	act(dt);
	ctx.imageSmoothingEnabled = false;
	draw(back, 0, 0, 1);
	// The waterfall, and its spray
	const run = floor(time * 30 * WATER_SPEED) % TILE;
	if (big) for (const f of falls) ctx.drawImage(f.c, 0, TILE - run, f.c.width, f.h, f.x * q, f.y * q, f.c.width * q, f.h * q);
	draw(stone, 0, 0, 1);
	if (big) falls.forEach((f, n) => {
		for (let i = 0; i < 4 + n * 2; i++) {
			const t = (time * 0.16 + hash(i, n + 7)) % 1;
			draw(puff, f.x + (i + 0.5) / (4 + n * 2) * f.c.width - 12 + sin(time * 0.5 + i) * 2, f.y + f.h - 10 - t * 9 * s, 0.75 * sin(t * PI));
		}
	});
	// Glints on the pool
	for (let i = 0; i < 90; i++) {
		const x = hash(i, 11) * W, v = hash(i, 12), a = sin(time * (0.5 + hash(i, 13) * 0.7) + i * 2.4), e = side(x);
		if (a > 0.35) dot(x + sin(time * 0.2 + i) * 2, pool + 2 + v * (H - pool - 4), css0, (a - 0.35) * (0.12 + 0.75 * e), 2 + floor(v * 5));
	}
	// The carved lines, the door and the eyes
	const base = dark ? REST_LINES : REST_LINES * 0.35, soft = big ? 1 : 0.3;
	for (let g = 0; g < 7; g++) {
		const a = base * (0.85 + 0.15 * sin(time * 0.5 - g * 0.7)) + (1 - base) * level[g] * (0.92 + 0.08 * sin(time * 1.3 - g));
		if (a > 0.01) draw(lit[g], 0, 0, a * soft);
	}
	draw(door, 0, 0, DOOR_GLOW * soft * (0.82 + 0.1 * sin(time * 0.9) + 0.06 * sin(time * 2.3)));
	if (eyeGlow > 0.01) draw(eyes, 0, 0, eyeGlow * soft);
	if (big) for (let i = 0; i < 2; i++) draw(birds[i][0], perch[i][0] - 5, perch[i][1] - 17 + (sin(time * 0.37 + i * 2) > 0.93 ? 1 : 0), 1);
	if (JAGUAR && big) {
		// Tail first, then the cat, then its eyes
		const [x, y] = jag, cat = cats[round(awake * 3)], c = cssCat;
		for (let i = 0; i < 17; i++) { const t = i / 16, a = sin(time * 0.9 - t * 2) * t * t * (3 + awake * 2); dot(x + 2 - sin(t * 2.6) * 4 + a, y + 20 + i, i % 4 === 3 || i > 14 ? c[0] : c[2], 1, 2); }
		draw(cat.c, x, y, 1);
		if (awake > 0.4 && sin(time * 0.7) < 0.97) for (const i of [3, 10]) {
			const a = smooth(0.4, 0.9, awake);
			dot(x + cat.x + i - 1, y + cat.y - 1, c[6], a * 0.3, 4, 3); dot(x + cat.x + i, y + cat.y, c[6], a, 2); dot(x + cat.x + i + (i > 5 ? 0 : 1), y + cat.y, '#fffff0', a);
		}
	}
	draw(leaves, 0, 0, 1);
	draw(gems, 0, 0, 0.7 + 0.3 * sin(time * 0.6));
	if (BEAMS > 0) draw(beams, 0, 0, BEAMS * (0.8 + 0.2 * sin(time * 0.23)));
	if (flight >= 0) for (let i = 0; i < 2; i++) {
		const t = flight - i * 0.06;
		if (t < 0) continue;
		const x = LX(-30 + t * 260 - t * t * 40), y = (250 - t * 150 - t * t * 130) * s + sin(time * 2 + i) * 2 + i * 9;
		draw(birds[i][sin(time * 8 + i) > 0 ? 1 : 2], x, y, side(x) > 0.02 ? 1 : 0);
	}
	if (dark) for (let i = 0; i < FIREFLIES; i++) {
		const right = i % 2, d = (0.06 + hash(i, 21) * 0.9) * (right ? 165 : 195) * s, x = (right ? W - d : d + k0) + sin(time * 0.21 + i * 1.7) * 9 + sin(time * 0.5 + i) * 3, y = (150 + hash(i, 22) * 150) * s + sin(time * 0.33 + i * 2.1) * 8, a = max(0, sin(time * (0.7 + hash(i, 23) * 0.5) + i * 3)) * side(x);
		if (a < 0.05) continue;
		dot(x - 1, y - 2, '#ffae40', a * 0.2, 3, 5); dot(x - 2, y - 1, '#ffae40', a * 0.2, 5, 3); dot(x - 1, y, '#ffc45a', a * 0.6, 3); dot(x, y - 1, '#ffc45a', a * 0.6, 1, 3); dot(x, y, '#fff6c0', a);
	} else if (big) for (let i = 0; i < 4; i++) butterfly((i & 1 ? W - (40 + i * 26) * s : LX(130 + i * 22)) + sin(time * 0.3 + i * 2) * 14 * s, (176 + i * 9) * s + sin(time * 0.43 + i) * 16 * s, i, 1);
	if (flutter >= 0) for (let i = 0; i < min(FLY, BUTTERFLIES); i++) {
		const t = flutter - hash(i, 31) * 3.5, right = i % 3 > 0;
		if (t < 0) continue;
		const x = (right ? cx + (hash(i, 32) - 0.5) * 130 * s : LX(110 + hash(i, 32) * 80)) + sin(t * 1.1 + i) * 9 * s, y = (262 - hash(i, 34) * 60 - t * (19 + hash(i, 33) * 9)) * s + sin(t * 2.3 + i) * 4;
		butterfly(x, y, i, smooth(0, 0.8, t) * smooth(10, 7.5, t) * side(x));
	}
	ctx.globalAlpha = 1;
}
let css0 = '#fff', cssCat = [];

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	paint();
}
function paint() {
	build();
	if (!pal) return;
	css0 = css(pal.water[dark ? 3 : 4]);
	cssCat = pal.cat.map(css); cssCat[6] = dark ? '#8dffb0' : '#3fe06a';
	[glowC, warmC, pinkC].forEach((c, i) => FLYC[i] = css(dark ? mix(c, [255, 255, 255], 0.2) : c));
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
			paint();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'activity':
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done') {
				finale = 7;
				if (!reduced) flutter = 0;
			}
			if (d.state !== 'idle' && state === 'idle') { finale = 0; climb = 0; }
			state = d.state;
			break;
		case 'mousedown':
			// A tap on the temple lights the row under it for a moment
			if (big && abs(d.x / P - cx) < 90 * s) for (let g = 0; g < 7; g++) if (abs(d.y / P / s - [272, 235, 202, 168, 132, 170, 105][g]) < 18) level[g] = max(level[g], 0.8);
			break;
	}
};
