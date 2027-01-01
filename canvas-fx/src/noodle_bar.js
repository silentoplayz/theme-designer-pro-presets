/**
 * Title: Noodle Bar
 * Description: A noodle bar in a narrow street, rain by night and a clear morning in Light. Lanterns sway while the AI thinks, the cook works while it writes, and a bowl is served when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // overall speed (0-3)
const FPS          = 24;    // pictures a second (8-60)
const RAIN         = 0.6;   // how much it rains at night (0-1)
const STEAM        = 1;     // how much steam rises from the pots (0-2)
const LANTERN_GLOW = 1;     // strength of the warm light at night (0.3-1.5)
const REFLECTIONS  = 1;     // strength of the reflections on the ground (0-1.5)
const SWAY         = 1;     // how far lanterns, curtain and laundry move (0-2)
const RARE_EVERY   = 45;    // average seconds between passers-by and birds; 0 for none (0-300)
const ANSWER_BOWL  = true;  // the cook works while the AI writes and serves a bowl when it is done
const CENTER_CALM  = 0.8;   // how quiet rain and ripples are in the middle of the page, with Calm Chat on (0-1)
const TEXT_LIMIT   = 0.27;  // brightest light in the middle of the page at night, with Calm Chat on (0.1-0.6)
const FOLLOW_THEME = true;  // take the night's lights from the theme's accents
const COLOR_AMBER  = '#ffbe62';  // lamps and windows
const COLOR_RED    = '#f0604a';  // lanterns
const COLOR_CYAN   = '#62d5dc';  // the cool light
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

let canvas, ctx, w = 0, h = 0, dpr = 1, reduced = false, theme = null, dark = true;
let W = 0, H = 0, G = 0, VX = 0, VY = 0, SX = 0, LW = 0, cell = 4;  // the grid, the ground line, the vanishing point, the stall, the left house
let buf = null, b = null, scene = null, front = null, S = {}, last = 0, held = 0, time = 0;
let lights = [], laundry = [], T = null, amber, red, cyan;
const act = { think: 0, work: 0, bowl: 0, want: 0, state: 'idle', swing: 0, cook: 0 };
const rare = { t: -1, wait: 14 };
const STEAMS = 64, DROPS = 130, RINGS = 16;
const arr = (n) => new Float32Array(n);
const sx = arr(STEAMS), sy = arr(STEAMS), sa = arr(STEAMS), sl = arr(STEAMS), sp = arr(STEAMS);
const dx = arr(DROPS), dy = arr(DROPS), dv = arr(DROPS), rx = arr(RINGS), ry = arr(RINGS), ra = arr(RINGS);
let steamAt = 0, nextSteam = 0;

const clamp = (v, a, z) => v < a ? a : v > z ? z : v;
const smooth = (a, z, x) => { const k = clamp((x - a) / (z - a), 0, 1); return k * k * (3 - 2 * k); };
const hex = (s) => parseInt(String(s).slice(1, 7), 16) || 0;
const mix = (a, z, t) => { let o = 0; for (let s = 16; s >= 0; s -= 8) { const p = a >> s & 255, q = z >> s & 255; o |= clamp(Math.round(p + (q - p) * t), 0, 255) << s; } return o; };
const css = (c) => '#' + c.toString(16).padStart(6, '0');
const N = (night, day) => dark ? night : day;
const hash = (a, z) => { let n = Math.imul(a | 0, 374761393) ^ Math.imul(z | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16;
const band = (x) => 1 - smooth(0.8, 1.7, Math.abs(x - W / 2) * cell / Math.min(470, w * 0.34));

// Things close by stay bold until nearer the text
const close = (x) => {
	const d = Math.abs(x - W / 2) * cell / Math.min(470, w * 0.34);
	return W < 200 ? 0.5 : x < W / 2 && w < 2000 ? 1 - smooth(1.1, 1.4, d) : 1 - smooth(0.72, 0.86, d);
};
// Under the text: never brighter than the limit at night, never darker than paper by day
function hush(q, k) {
	if (!CALM_CHAT) return q;
	const l = ((q >> 16) * 0.3 + (q >> 8 & 255) * 0.59 + (q & 255) * 0.11) / 255, top = TEXT_LIMIT * (1 + (1 - k) * 2.2);
	if (k <= 0) return q;
	if (dark) return l > top * 0.6 ? mix(q, 0x06131a, clamp(1 - (top * 0.6 + (l - top * 0.6) * 0.35) / l, 0, 0.9) * Math.min(1, k * 2)) : q;
	return mix(q, 0xfdf7ea, k * clamp(0.3 + (0.9 - l) * 1.1, 0.3, 0.8));
}

/* Painting into a grid: a color per cell, and how light meets it (0 lit by lamps, 1 shines itself, 2 only the sky's light) */
function sheet(a, z) { return { w: a, h: z, c: new Int32Array(a * z).fill(-1), e: new Uint8Array(a * z) }; }
function R(c, x, y, a, z, e = 0) {
	x = Math.round(x); y = Math.round(y); a = Math.round(a); z = Math.round(z);
	for (let j = Math.max(0, y); j < Math.min(T.h, y + z); j++) for (let i = Math.max(0, x); i < Math.min(T.w, x + a); i++) { T.c[j * T.w + i] = c; T.e[j * T.w + i] = e; }
}
function line(c, x0, y0, x1, y1, t = 1, e = 0) {
	const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
	for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, e);
}
function disc(c, x, y, a, z, e = 0) { for (let j = -z; j <= z; j++) { const q = Math.round(a * Math.sqrt(Math.max(0, 1 - j * j / (z * z + z * 0.6)))); R(c, x - q, y + j, q * 2 + 1, 1, e); } }
function ring(c, x, y, r, e = 0) { for (let i = 0; i < r * 8; i++) R(c, x + Math.cos(i / r / 4 * Math.PI) * r, y + Math.sin(i / r / 4 * Math.PI) * r, 1, 1, e); }
// A dithered step between colors
function tone(list, v, x, y) { const k = clamp(v, 0, 0.999) * (list.length - 1), i = Math.floor(k); return list[k - i > bay(x, y) ? i + 1 : i]; }
function art(rows, x, y, map, e = 0) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (map[r[i]] !== undefined) R(map[r[i]], x + i, y + j, 1, 1, e); }); }
// A wire, paler the farther it is over the street
function rope(c, x0, y0, x1, y1, sag) { const n = Math.abs(x1 - x0) + 1; for (let i = 0; i <= n; i++) { const k = i / n; R(x1 > VX ? mix(c, N(0x0d2530, 0xdcebe6), N(0.55, 0.85) * Math.sqrt(Math.sin(k * 3.14))) : c, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k), 1, 1, 3); } }
// A small picture of its own, under one even light
function bake(a, z, paint, lit, k = 0) {
	const keep = T, t = T = sheet(a, z);
	paint();
	T = keep;
	return toCanvas(t, (i) => hush(t.e[i] === 1 ? t.c[i] : light(t.c[i], lit), k));
}
function light(c, l) { return !dark || !l ? c : clamp((c >> 16) * l[0], 0, 255) << 16 | clamp((c >> 8 & 255) * l[1], 0, 255) << 8 | clamp((c & 255) * l[2], 0, 255); }
function toCanvas(t, color) {
	const o = new OffscreenCanvas(t.w, t.h), g = o.getContext('2d'), m = g.createImageData(t.w, t.h);
	for (let i = 0; i < t.c.length; i++) {
		if (t.c[i] < 0) continue;
		const c = color(i);
		m.data[i * 4] = c >> 16; m.data[i * 4 + 1] = c >> 8 & 255; m.data[i * 4 + 2] = c & 255; m.data[i * 4 + 3] = 255;
	}
	g.putImageData(m, 0, 0);
	return o;
}

const WOOD = [0x4a2f26, 0x6b4530, 0x8f5f3c, 0xb98350, 0xdcae72];
const WALL = 0xf0e2c4, WALL2 = 0xd8c5a2, TILE = [0x3f4d5c, 0x566878, 0x74899a, 0x9db1bd], LEAF = [0x2f5f45, 0x4f8a4a, 0x86b85a], CLAY = 0xb5623c, CREAM = 0xf8ecd2;

/* ── The street behind, in perspective ── */
const SKYN = [0x0a1a26, 0x0d222e, 0x123039, 0x1b4046, 0x2c5050], SKYD = [0xb2dbe8, 0xc4e4ea, 0xd8ece8, 0xf0f2e4, 0xfbf3df];
function street() {
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) R(tone(N(SKYN, SKYD), y / VY, x, y), x, y, 1, 1, 3);
	// Roofs far away, in two rows
	for (let k = 0; k < 2; k++) {
		const c = N([0x16353d, 0x12303a][k], [0xdfe5dc, 0xe6ddcb][k]);
		for (let x = 0; x < W;) {
			const n = 9 + Math.floor(hash(x, 7 + k) * 12), t = VY - 12 + k * 7 - hash(x, 3 + k) * 20 * (1 - k * 0.4);
			for (let i = 0; i < n; i++) { const up = hash(x, 5) < 0.6 ? Math.min(i, n - 1 - i) * 0.6 : 0; R(c, x + i, t - up, 1, VY - t + up + 4, 1); }
			x += n;
		}
	}
	const edges = [1, 1.28, 1.62, 2.1, 2.8, 3.8, 5.4, 8, 30];
	for (let side = 0; side < 2; side++) {
		const near = side ? SX - 8 : LW, span = Math.abs(VX - near);
		for (let x = 0; x < W; x++) {
			const s = side ? (x - VX) / span : (VX - x) / span;
			if (s < 0.045 || s > 1) continue;
			const z = 1 / s;
			let i = 0;
			while (z > edges[i + 1]) i++;
			const q = i * 7 + side * 31, u = (z - edges[i]) / (edges[i + 1] - edges[i]), fog = clamp(1 - s * 0.95, 0.12, 0.93);
			const top = VY - (74 + hash(q, 1) * 56 - (i === 0 ? 8 : 0)) * s, bot = VY + (G - VY) * s;
			const wall = [N(0x28505a, 0xf3dfbd), N(0x3a4a58, 0xefd0b4), N(0x1f4a52, 0xdfe2cf), N(0x4a4650, 0xf1e3cf)][Math.floor(hash(q, 2) * 4)];
			const haze = N(0x17373f, 0xfbf3e2), dim = N(mix(wall, 0x07151c, 0.45), wall);
			const body = mix(dim, haze, fog * 0.8), dk = mix(N(0x091920, 0xb59478), haze, N(fog * 0.7, 0.25 + fog * 0.65)), lid = mix(N(0x14303a, 0x9fb0b4), haze, N(fog * 0.7, 0.2 + fog * 0.7));
			R(body, x, top, 1, bot - top, 1);
			const at = (up) => VY - (up - (G - VY)) * s;  // a height above the ground, here
			R(lid, x, top - 3 * s, 1, Math.max(1, 7 * s), 1); R(dk, x, top + 4 * s, 1, Math.max(1, 2 * s), 1);
			R(lid, x, at(62), 1, Math.max(1, 6 * s), 1); R(dk, x, at(56), 1, Math.max(1, 3 * s), 1);
			if (u < 0.05 || u > 0.97) R(dk, x, top + 4 * s, 1, bot - top - 4 * s, 1);
			// Windows, three along each house
			const cellW = u * 3, n = Math.floor(cellW), f = cellW - n;
			if (f > 0.2 && f < 0.82) for (let r = 0; r < 2; r++) {
				const a = at(r ? 100 : 44), d = (r ? 26 : 40) * s, on = hash(q + n, 9 + r) < 0.5, mid = Math.abs(f - 0.51) < 0.05;
				if (a < top + 5 * s) continue;
				const glow = on ? N(mix([amber, mix(amber, red, 0.4), mix(amber, 0xffffff, 0.2)][Math.floor(hash(q, n) * 3)], haze, 0.25 + fog * 0.5), mix(0x9cc4cc, haze, fog)) : mix(N(0x0c2028, 0xa3b5b4), haze, N(fog * 0.6, 0.2 + fog * 0.75));
				R(glow, x, a, 1, d, 1);
				if (mid) R(dk, x, a, 1, d, 1);
				R(dk, x, a + d * 0.45, 1, 1, 1);
			}
			R(dk, x, bot - 3 * s, 1, Math.max(1, 3 * s), 1);
		}
	}
	// Where the street ends: a gate with a light
	const gate = N(0x0e2830, 0xcdb79a);
	R(N(0x3f6660, 0xfdf8ea), VX - 5, VY - 11, 11, 13, 1);
	R(gate, VX - 6, VY - 12, 2, 14, 1); R(gate, VX + 5, VY - 12, 2, 14, 1); R(gate, VX - 9, VY - 14, 19, 2, 1); R(gate, VX - 7, VY - 10, 15, 1, 1);
}

/* ── The house on the left, with its machine, bicycle and plants ── */
function plant(x, y, n, seed) {
	R(CLAY, x - 4, y - 7, 9, 7); R(mix(CLAY, 0xffffff, 0.25), x - 5, y - 8, 11, 2); R(mix(CLAY, 0x402030, 0.4), x + 2, y - 6, 3, 6);
	for (let i = 0; i < n; i++) {
		const a = (i + 0.5) / n * 2.6 - 1.3, r = 8 + hash(seed, i) * 8, c = LEAF[i % 3];
		line(c, x, y - 8, x + Math.sin(a) * r, y - 8 - Math.cos(a) * r, 1);
		disc(c, x + Math.sin(a) * r, y - 8 - Math.cos(a) * r, 2, 1); R(LEAF[2], x + Math.sin(a) * r - 1, y - 9 - Math.cos(a) * r, 2, 1);
	}
}
function tiles(x, y, a, z, lean, e = 2) {
	for (let j = 0; j < z; j++) { const o = lean * (1 - j / z); for (let i = 0; i < a - o * 2; i++) { const X = Math.round(x + o + i), r = (X + 600) % 6; R(j % 5 === 4 ? TILE[0] : TILE[r === 0 ? 0 : r < 3 ? 3 : r < 5 ? 2 : 1], X, y + j, 1, 1, e); } }
	for (let i = 0; i < a; i++) R((i % 6) < 4 ? TILE[3] : TILE[0], x + i, y + z, 1, 2, e);
	R(TILE[0], x + 1, y + z + 2, a - 2, 1, e); R(WOOD[0], x + 2, y + z + 3, a - 4, 2);
	R(TILE[2], x + lean - 2, y - 2, a - lean * 2 + 4, 2, e); R(TILE[3], x + lean - 2, y - 3, a - lean * 2 + 4, 1, e);
}
function lattice(x, y, a, z, on, step = 7) {
	const list = on ? N([mix(amber, 0xffffff, 0.35), amber, mix(amber, red, 0.35)], [0xf4f6ea, 0xd5e4e0, 0xb0cdd0]) : N([0x2b5661, 0x1b3b47], [0xc5dcdc, 0x93b5ba]);
	R(WOOD[1], x - 2, y - 2, a + 4, z + 4); R(WOOD[3], x - 2, y - 2, a + 4, 1);
	for (let j = 0; j < z; j++) for (let i = 0; i < a; i++) R(tone(list, j / z, i, j), x + i, y + j, 1, 1, 1);
	const c = on ? N(0x7a3b22, WOOD[2]) : N(0x10262f, WOOD[2]);
	for (let i = step; i < a; i += step) R(c, x + i, y, 1, z, 1);
	for (let j = step; j < z; j += step) R(c, x, y + j, a, 1, 1);
	R(WOOD[2], x - 4, y + z + 2, a + 8, 2); R(WOOD[0], x - 3, y + z + 4, a + 6, 1);
	if (on) lights.push([x + a / 2, y + z / 2, a * 1.3, amber, 0.5, 0]);
}
// Glowing boxes with shapes on them, never letters
function sign(x, y, a, z, c, shapes, hue) {
	const on = N(mix(c, 0xffffff, 0.12), mix(c, 0xffffff, 0.1)), ink = N(0xfff6df, CREAM);
	R(N(0x0c1a22, 0x4a3b36), x - 1, y - 1, a + 2, z + 2); R(on, x, y, a, z, 1); R(N(mix(c, 0xffffff, 0.45), mix(c, 0xffffff, 0.35)), x, y, a, 1, 1); R(mix(c, 0x201028, 0.35), x, y + z - 1, a, 1, 1);
	const m = x + (a >> 1), n = shapes.length;
	for (let i = 0; i < n; i++) {
		const q = y + Math.round(z * (i + 0.5) / n), k = shapes[i];
		if (k === 'o') { disc(ink, m, q, 3, 3, 1); R(on, m - 1, q - 1, 3, 3, 1); }
		if (k === 'w') for (let t = -4; t < 5; t++) { R(ink, m + t, q - 2 + (t & 2 ? 1 : 0), 1, 1, 1); R(ink, m + t, q + 1 + (t & 2 ? 1 : 0), 1, 1, 1); }
		if (k === 'b') { R(ink, m - 4, q, 9, 1, 1); R(ink, m - 3, q + 1, 7, 2, 1); R(ink, m - 1, q + 3, 3, 1, 1); R(ink, m - 2, q - 4, 1, 3, 1); R(ink, m + 1, q - 4, 1, 3, 1); }
		if (k === 'v') for (let t = 0; t < 4; t++) R(ink, m - t, q - 2 + t, t * 2 + 1, 1, 1);
		if (k === 'd') disc(ink, m, q, 2, 2, 1);
	}
	lights.push([x + a / 2, y + z / 2, Math.max(a, z) * 1.4, hue, 0.65, 0]);
}
const WHEEL = 11;
function bicycle(x, y) {
	const f = 0xd9533f, k = 0x3b3f4c, g = 0xc9d2d2, q = y - WHEEL - 1;
	for (const c of [x + 11, x + 42]) { ring(k, c, q, WHEEL); ring(g, c, q, WHEEL - 1); for (let i = 0; i < 4; i++) line(0x8f9a9e, c - Math.cos(i * 0.785) * 9, q - Math.sin(i * 0.785) * 9, c + Math.cos(i * 0.785) * 9, q + Math.sin(i * 0.785) * 9); disc(k, c, q, 1, 1); }
	const line2 = (a, c, d, e) => line(f, x + a, q + c, x + d, q + e, 2);
	line2(11, 0, 18, -13); line2(18, -13, 24, 1); line2(11, 0, 24, 1); line2(24, 1, 37, -12); line2(19, -11, 37, -12); line2(42, 0, 36, -16);
	R(k, x + 13, q - 16, 9, 2); R(k, x + 12, q - 17, 5, 1); R(k, x + 17, q - 15, 2, 3);
	R(k, x + 32, q - 18, 7, 2); R(k, x + 31, q - 17, 2, 2); disc(k, x + 24, q + 1, 2, 2);
	R(WOOD[3], x + 39, q - 16, 11, 8); for (let i = 0; i < 11; i += 2) R(WOOD[1], x + 39 + i, q - 15, 1, 7); R(WOOD[4], x + 38, q - 17, 13, 1);
	R(k, x + 2, q - 13, 12, 1);
}
function machine(x, y) {
	const c = 0x4fb0b8, t = y - 56;
	R(0x2a5b66, x - 1, t - 1, 32, 57); R(c, x, t, 30, 55); R(0x8fdcdc, x, t, 1, 54); R(0xa9e8e4, x, t, 30, 1); R(0x2f7e8a, x + 27, t + 1, 3, 54);
	R(N(0xd2fbf4, 0xf4fbf4), x + 3, t + 4, 23, 31, 1);
	for (let r = 0; r < 3; r++) {
		for (let i = 0; i < 5; i++) { const k = [0xe0533f, 0xf0a63c, 0x3f8f6a, 0x3d6fae, 0xb9577f][(i * 2 + r * 3) % 5]; R(k, x + 5 + i * 4, t + 7 + r * 10, 3, 6, 1); R(mix(k, 0xffffff, 0.5), x + 5 + i * 4, t + 8 + r * 10, 1, 3, 1); R(0xf4f0e0, x + 6 + i * 4, t + 6 + r * 10, 1, 1, 1); }
		R(0x3d8a94, x + 3, t + 13 + r * 10, 23, 1, 1); for (let i = 0; i < 5; i++) R(i === 2 && r === 1 ? red : 0xffffff, x + 6 + i * 4, t + 13 + r * 10, 1, 1, 1);
	}
	R(0x1d4450, x + 4, t + 42, 17, 7); R(0x34707c, x + 4, t + 42, 17, 2); R(0x1d4450, x + 23, t + 38, 3, 8); R(amber, x + 23, t + 39, 3, 1, 1); R(0x22434c, x + 1, t + 53, 28, 3);
	lights.push([x + 14, t + 18, 46, cyan, 0.8, 0], [x + 14, y + 2, 34, cyan, 0.45, 0]);
}
function cracks(x, y, a) { for (let i = 0; i < 99; i++) R(mix(WALL, WALL2, 0.6), x + hash(i, 1) * a, y + hash(i, 2) * 80, 3 + hash(i, 3) * 5, 1); }
function leftHouse() {
	if (LW < 20) return;
	const top = G - 158, eave = G - 82;
	R(WALL, 0, top, LW, G - top); R(WALL2, 0, eave + 8, LW, 70);
	cracks(0, top, LW);
	tiles(-20, top - 18, LW + 28, 17, 12);
	for (const x of [LW - 4, LW - 62, LW - 120]) { R(WOOD[1], x, top + 5, 4, G - top); R(WOOD[2], x, top + 5, 1, G - top); }
	R(WOOD[1], 0, top + 4, LW, 3); R(WOOD[1], 0, eave - 22, LW, 3); R(WOOD[2], 0, eave - 22, LW, 1);
	lattice(LW - 50, top + 18, 36, 28, true); lattice(LW - 108, top + 18, 36, 28, false);
	// Somebody's plant behind the paper, and a balcony
	const p = N(0x9a4e24, 0x8fb39a); R(p, LW - 43, top + 40, 7, 6, 1); disc(p, LW - 40, top + 34, 5, 4, 1); disc(p, LW - 37, top + 29, 3, 3, 1);
	for (let x = LW - 58; x > -4; x -= 5) { R(WOOD[2], x, eave - 18, 2, 15); R(WOOD[0], x + 2, eave - 18, 1, 15); }
	for (const y of [eave - 20, eave - 5]) { R(WOOD[3], 0, y, LW - 56, 2); R(WOOD[0], 0, y + 2, LW - 56, 1); }
	tiles(-20, eave - 2, LW + 30, 11, 5);
	// Ground floor: boards, a sliding door with lit paper
	R(WOOD[1], 0, G - 26, LW, 26); for (let x = LW - 4; x > 0; x -= 7) { R(WOOD[0], x, G - 26, 1, 26); R(WOOD[2], x + 1, G - 26, 1, 26); } R(WOOD[3], 0, G - 27, LW, 1);
	lattice(LW - 100, G - 60, 50, 57, true, 10);
	R(0x8c8478, 0, G - 2, LW, 3);
	machine(LW - 38, G + 1); bicycle(LW - 97, G + 3);
	lights.push([LW - 72, G - 12, 46, amber, 0.75, 0]);
	plant(LW - 1, G + 2, 7, 3); plant(LW - 110, G + 2, 8, 5); plant(LW - 124, G + 3, 7, 9);
	sign(LW + 3, eave - 56, 15, 42, N(mix(red, 0xa01030, 0.2), 0xc4493a), 'obw', red);
	R(WOOD[0], LW - 2, eave - 52, 5, 2); R(WOOD[0], LW - 2, eave - 20, 5, 2);
}
function pole() {
	const x = LW + 27, c = 0x5d5a5c, t = G - 186;
	R(c, x, t, 4, G - t, 2); R(0x85817e, x, t, 1, G - t, 2); R(0x3c3b44, x + 3, t, 1, G - t, 2);
	for (const [y, a] of [[6, 26], [18, 20]]) { R(WOOD[1], x + 2 - a / 2, t + y, a, 2, 2); for (let i = 0; i < 4; i++) R(0xdde4e0, x + 2 - a / 2 + 1 + i * (a - 4) / 3, t + y - 3, 2, 3, 2); }
	R(0x7d8c90, x + 5, t + 28, 9, 14, 2); R(0xa9b8ba, x + 5, t + 28, 2, 14, 2); R(0x4a565e, x + 4, t + 27, 11, 2, 2);
	const k = N(0x06121a, w < 2000 ? 0xc6cfca : 0x8d8a86);
	for (let i = 0; i < 4; i++) { rope(k, x - 10 + i * 7, t + 3, W + 4, t - 8 + i * 7, 12 + i * 5); rope(k, x - 10 + i * 7, t + 3, -6, t - 4 + i * 6, 5 + i * 3); }
	rope(k, x, t + 16, SX + 4, G - 152, 20); rope(k, x + 6, t + 19, SX + 16, G - 128, 13); rope(k, x + 8, t + 40, LW + 2, G - 140, 7);
	for (let i = 0; i < 3; i++) ring(k, x + 1 - i, t + 24 + i, 4 + i, 1);
}

/* ── The stall ── */
const A = (c, x, y, a, z, e) => R(c, SX + x, G + y, a, z, e);
function bowl(x, y, c) { R(c, x - 5, y - 5, 11, 1); R(c, x - 5, y - 4, 11, 1); R(c, x - 4, y - 3, 9, 1); R(c, x - 3, y - 2, 7, 1); R(mix(c, 0x301830, 0.45), x - 2, y - 1, 5, 1); R(mix(c, 0xffffff, 0.5), x - 5, y - 5, 11, 1); }
function pot(x, a, z) {
	const y = -38 - z, m = [0x2f3a47, 0x465463, 0x6d7f8c, 0xa9bbc0];
	for (let i = 0; i < a; i++) { const k = i / a; for (let j = 0; j < z; j++) A(tone(N([0xffd28a, 0x9a6a50, 0x4b4a55, 0x353a48, 0x6a4a44], [m[3], m[3], m[2], m[1], m[0]]), k, i, j), x + i, y + j, 1, 1, 1); }
	A(N(0xffe6b0, 0xd9e4e2), x - 2, y - 1, a + 4, 2, 1); A(N(0x6a3a2c, 0x35414c), x - 1, y + 1, a + 2, 1, 1); A(N(0x2c3340, 0x35414c), x - 4, y + 5, 4, 2, 1); A(N(0x2c3340, 0x35414c), x + a, y + 5, 4, 2, 1);
	A(N(0xfff3cf, 0xf1e3bd), x + 1, y - 2, a - 2, 1, 1);
}
function stall() {
	// The house it leans on
	const wide = W - SX + 20, up = -214;
	A(WALL, -2, up, wide, 214);
	cracks(SX, G + up, 160);
	A(WALL2, -2, -132, wide, 12);
	for (const x of [-2, 26, 90, 156]) { A(WOOD[1], x, up, 4, 100); A(WOOD[2], x, up, 1, 100); }
	A(WOOD[1], -2, -137, wide, 3); A(WOOD[1], -2, -186, wide, 3);
	lattice(SX + 37, G - 178, 46, 34, true, 8); lattice(SX + 101, G - 178, 46, 34, false, 8);
	const c = N(0xa8541f, 0x9dbcb4);  // a neighbour
	disc(c, SX + 67, G - 148, 9, 8, 1); disc(c, SX + 67, G - 163, 4, 5, 1);
	// Balcony with pots
	for (let x = 30; x < 90; x += 4) A(WOOD[2], x, -142, 1, 14); A(WOOD[3], 28, -144, 64, 2); A(WOOD[1], 28, -129, 64, 3);
	for (const x of [36, 48, 80]) { A(CLAY, x, -148, 6, 4); disc(LEAF[1], SX + x + 2, G - 151, 4, 3); disc(LEAF[2], SX + x + 1, G - 153, 2, 1); }
	tiles(SX - 12, G - 208, wide + 30, 15, 6);
	sign(SX + 7, G - 180, 15, 50, N(mix(cyan, 0x104a70, 0.35), 0x2f8894), 'wovd', cyan);
	// Inside: warm light, shelves, ladles
	const I = N([mix(amber, 0xffffff, 0.45), mix(amber, 0xffffff, 0.12), mix(amber, 0xff8020, 0.3), 0xd0682f, 0x96402a], [0xe2c195, 0xd2ab7c, 0xbd9467, 0xa57b55, 0x8a6348]);
	for (let y = -98; y < -36; y++) for (let x = 8; x < 158; x++) A(tone(I, Math.hypot((x - 80) / 92, (y + 62) / 62), x, y), x, y, 1, 1, 1);
	const d = N(0x7a3520, 0x6b4a38), d2 = N(0xa8502a, 0x8c6448);
	for (const [x, a, y] of [[13, 46, -56], [126, 30, -58]]) {
		A(d, x, y, a, 2, 1); A(N(0xffe2a0, 0xe8cda0), x, y, a, 1, 1);
		for (let i = 0; i < a - 6; i += 7) { const k = hash(i, x); if (k < 0.5) { const q = [0xb8452f, 0x3f6f5a, 0x5a4a7c][i % 3]; A(q, x + 2 + i, y - 8, 4, 8, 1); A(q, x + 3 + i, y - 11, 2, 3, 1); A(mix(q, 0xffffff, 0.5), x + 2 + i, y - 7, 1, 4, 1); A(CREAM, x + 3 + i, y - 5, 2, 2, 1); } else for (let t = 0; t < 3; t++) { A(t & 1 ? CREAM : 0x6f9fb0, x + 1 + i, y - 2 - t * 2, 6, 2, 1); } }
	}
	A(d, 92, -73, 62, 1, 1); for (let x = 96; x < 126; x += 7) { A(d2, x, -72, 1, 7, 1); disc(d, SX + x, G - 64, 2, 1, 1); }
	pot(95, 22, 15); pot(122, 25, 19);
	if (!dark) {  // the shutters are half open
		for (let x = 116; x < 158; x++) A(x % 7 === 4 ? WOOD[1] : x % 7 === 5 ? WOOD[4] : mix(WOOD[3], WOOD[2], hash(x, 4) * 0.7), x, -98, 1, 62, 1);
		for (const y of [-88, -50]) A(WOOD[4], 116, y, 42, 2); A(WOOD[0], 115, -98, 1, 62); A(WOOD[0], 119, -68, 2, 7);
	}
	// Posts and counter
	for (const x of [4, 156]) { A(WOOD[2], x, -98, 5, 98); A(WOOD[3], x, -98, 1, 98); A(WOOD[0], x + 4, -98, 1, 98); }
	for (let x = 9; x < 156; x++) { const k = (x - 9) % 10; A(k === 0 ? WOOD[0] : k === 1 ? WOOD[3] : mix(WOOD[2], WOOD[1], hash(x, 8) * 0.8), x, -34, 1, 34); }
	A(WOOD[0], 9, -33, 147, 3); A(WOOD[1], 9, -11, 147, 3); A(WOOD[3], 9, -11, 147, 1); A(WOOD[0], 9, -3, 147, 3);
	for (let i = 0; i < 3; i++) { const x = 84 + i * 16; A(CREAM, x, -28, 9, 14); A(WALL2, x + 8, -28, 1, 14); disc([0xc8392e, 0x2d5a8c, 0xe09a3a][i], SX + x + 4, G - 21, 2, 2); }
	for (let x = 0; x < 164; x++) for (let y = -38; y < -36; y++) A(N(tone([0xffe9b4, 0xf5bd6e, 0xc87d42], Math.abs(x - 78) / 84, x, y), WOOD[4]), x, y, 1, 1, 1);
	A(WOOD[3], 0, -36, 164, 2); A(WOOD[1], 0, -34, 164, 1);
	// On the counter
	A(0x7c4a30, 15, -45, 6, 7); A(0xa86a42, 15, -45, 2, 7); line(WOOD[4], SX + 16, G - 46, SX + 14, G - 52); line(WOOD[4], SX + 18, G - 46, SX + 18, G - 53); line(WOOD[4], SX + 19, G - 46, SX + 21, G - 51);
	for (const [x, q] of [[24, 0x7c2f28], [29, 0x3c2a30]]) { A(q, x, -44, 4, 6); A(q, x + 1, -47, 2, 3); A(0xe8e0cc, x + 1, -48, 2, 1); A(mix(q, 0xffffff, 0.5), x, -43, 1, 4); }
	// The roof over it all
	tiles(SX - 14, G - 124, 200, 20, 14);
	A(WOOD[2], -12, -99, 190, 3); A(WOOD[3], -12, -99, 190, 1); A(WOOD[0], -12, -96, 190, 1);
	for (let x = -8; x < 170; x += 9) A(WOOD[1], x, -102, 3, 3);
	if (!dark) for (let y = -95; y < -78; y++) for (let x = 0; x < 166; x++) { const i = (G + y) * W + SX + x; if (SX + x < W && T.e[i] === 1 && bay(x, y) > (y + 95) / 20) T.c[i] = mix(T.c[i], 0x4a3a58, 0.25); }
	// Crates for the cat, a sign on the ground, plants
	for (const [x, y, a] of [[-19, -16, 21], [-17, -30, 18]]) { A(WOOD[2], x, y, a, y === -16 ? 16 : 14); for (let j = 0; j < 14; j += 5) { A(WOOD[3], x, y + j, a, 3); A(WOOD[4], x, y + j, a, 1); A(WOOD[0], x, y + j + 3, a, 1); } A(WOOD[1], x + 1, y, 2, 14); A(WOOD[1], x + a - 3, y, 2, 14); }
	plant(SX + 149, G + 3, 9, 21);
	for (const x of [-10, 39, 97, 154]) lights.push([SX + x, G - 80, 62, mix(red, amber, 0.55), 0.8, G - 99]);
	lights.push([SX - 9, G - 14, 34, amber, 0.7, 0], [SX + 80, G - 60, 105, amber, 0.95, G - 98], [SX + 70, G - 20, 70, amber, 0.3, G - 40]);
}
function shirt(c) { R(c, 2, 1, 11, 13); R(c, 0, 1, 15, 4); R(mix(c, 0x303060, 0.2), 10, 3, 3, 11); R(mix(c, 0xffffff, 0.4), 3, 2, 1, 10); R(mix(c, 0x303060, 0.3), 6, 1, 3, 1); }
function towel(c) { R(c, 0, 1, 10, 17); R(mix(c, 0xffffff, 0.6), 0, 12, 10, 2); R(mix(c, 0x303060, 0.2), 8, 1, 2, 17); }

/* Lanterns, cat and cook: small pictures of their own */
const HEAD = ['....hhhhh.....', '..hhhhhhhhh...', '..ccccccrccc..', 'ccccccccrccccS', 'cc.hhsssssssSS', 'c..hssssssssSS', '.c.hssskssskSS', '...SssskssskSS', '...SssssssssSS', '....ssssssssS.', '....sssmmmsSS.', '.....sssssSS..', '......sssss...', '......ssss....', '......ssss....'];
const CAT = ['.o.......o.....', '.oo.....oo.....', '.opo...opo.....', '.oodooodoo.....', '.ooodododo.....', '.okoooooko.....', '.oowwpwwoo.....', '..owwwwwo......', '..rrrrrrro.....', '..owwwwooood...', '.oowwwwoooood..', '.oowwwwooodooo.', '.oowwwwoooooood', '.oowwwwooodoooo', '.oowwwwooooooo.', '.oowwowwoooodo.', '.owwwowwwoooo..'];
function sprites() {
	const warm = [1.05, 0.85, 0.62], day = null, lit = N(warm, day);
	for (let n = 0; n < 2; n++) S['lantern' + n] = bake(17, 27, () => {
		const c = N([mix(amber, 0xffffff, 0.4), mix(red, amber, 0.55), red, mix(red, 0x701030, 0.45)], [0xf08868, 0xdb5542, 0xc23d33, 0x93303a]);
		R(0x2a1d22, 8, 0, 1, 4, 1); R(0x33232a, 5, 3, 7, 2, 1);
		for (let j = -8; j <= 8; j++) { const q = Math.round(7.4 * Math.sqrt(1 - j * j / 105)); for (let i = -q; i <= q; i++) R(tone(c, N(Math.hypot(i / 9.5, (j - 1) / 11), 0.15 + (i + 8) / 20), i, j), 8 + i, 13 + j, 1, 1, 1); if (j % 3 === 0) for (let i = -q; i <= q; i++) R(mix(tone(c, N(Math.hypot(i / 9, j / 10), 0.3 + (i + 8) / 20), i, j), 0x5a1020, 0.28), 8 + i, 13 + j, 1, 1, 1); }
		disc(N(0xfff2cc, CREAM), 8, 13, 3, 3, 1); disc(N(mix(red, amber, 0.3), 0xc23d33), 8, 13, 1, 1, 1);
		R(0x33232a, 5, 21, 7, 2, 1); R(N(amber, 0xd9a441), 8, 23, 1, 4, 1);
	}, null, n ? 0 : close(SX - 10));
	const cloth = N([0x2b6a8c, 0x1f4f74, 0x173c5c], [0x3f7fa8, 0x2f6890, 0x245275]);
	for (let n = 0; n < 2; n++) S['cloth' + n] = bake(29, 21, () => {
		for (let y = 0; y < 21; y++) for (let x = 0; x < 28; x++) { if (y > 18 + Math.sin(x * 0.45 + n) * 1.3) continue; R(tone(cloth, 0.5 + Math.sin(x * 0.7 + y * 0.06) * 0.42, x, y), x, y, 1, 1, 1); }
		R(N(0x4f98b4, 0x6ea5c2), 0, 0, 28, 1, 1);
		const k = N(0xffeecb, CREAM);
		if (n) for (let r = 0; r < 3; r++) for (let x = -6; x < 7; x++) R(k, 14 + x, 6 + r * 3 + Math.round(Math.sin(x * 0.9) * 1.2), 1, 1, 1);
		else { R(k, 8, 9, 13, 2, 1); R(k, 9, 11, 11, 2, 1); R(k, 11, 13, 7, 1, 1); R(k, 12, 14, 5, 1, 1); for (let i = 0; i < 3; i++) { R(k, 11 + i * 3, 3, 1, 2, 1); R(k, 12 + i * 3, 5, 1, 2, 1); } }
	});
	const cat = { o: 0xe98b3c, d: 0xb45a24, w: 0xfff1dc, p: 0xe0737a, k: 0x2b2a1c, r: 0xc2322f };
	S.cat = bake(15, 17, () => art(CAT, 0, 0, cat), lit, close(SX - 8));
	S.nap = bake(15, 17, () => { art(CAT, 0, 0, cat); for (const x of [2, 8]) { R(cat.o, x, 5, 2, 1); R(cat.d, x - (x > 5 ? 0 : 1), 6, 2, 1); } }, lit, close(SX - 8));
	// The cook: head with a tied cloth, jacket, apron. Dark against the light, with a bright edge toward it
	const sk = N(0xa85c3c, 0xd99a70), sk2 = N(0xf0a868, 0xefbd92), co = N(0x3a2532, 0x36506e), co2 = N(0x633638, 0x4f7090), edge = N(0xffc878, 0x8fb0c4), ap = N(0xc9905e, 0xf4ead4), hair = N(0x24151e, 0x3a2a2a), cl = N(0xffe9c4, 0xffffff);
	S.cook = bake(28, 40, () => {
		art(HEAD, 6, 1, { h: hair, c: cl, r: N(red, 0xc8392e), s: sk, S: sk2, k: hair, m: mix(sk, 0x601820, 0.5) }, 1);
		for (let y = 0; y < 24; y++) { const q = Math.min(5, 1 + y); R(co, 9 - q, 16 + y, 10 + q * 2, 1, 1); R(co2, 9 - q + 2, 16 + y, 2, 1, 1); R(edge, 18 + q, 16 + y, 1, 1, 1); R(edge, 9 - q, 16 + y, 1, 1, 1); }
		R(sk2, 12, 16, 4, 2, 1); R(cl, 11, 16, 1, 4, 1); R(cl, 16, 16, 1, 4, 1); R(ap, 9, 24, 12, 16, 1); R(mix(ap, co, 0.35), 9, 24, 3, 16, 1); R(mix(ap, 0xffffff, 0.35), 9, 24, 12, 1, 1);
	});
	S.sk = css(sk2); S.co = css(co2); S.edge = css(edge); S.noodle = css(N(0xffeba6, 0xf0d489)); S.grip = css(N(0x3b2228, 0x54453f));
	S.bowl = bake(17, 14, () => {
		const c = N(0xd8432f, 0xc8392e);
		R(0xffe9a8, 2, 4, 13, 2, 1); R(0xf7c65a, 4, 4, 3, 2, 1); R(LEAF[1], 8, 3, 2, 2, 1); R(0xfff8e8, 11, 3, 3, 2, 1); R(0xf09a3a, 12, 4, 1, 1, 1);
		R(c, 0, 6, 17, 2, 1); R(c, 1, 8, 15, 2, 1); R(c, 2, 10, 13, 1, 1); R(mix(c, 0x301028, 0.4), 4, 11, 9, 2, 1); R(mix(c, 0xffffff, 0.45), 0, 6, 17, 1, 1); R(0xfff0d0, 2, 8, 13, 1, 1); R(mix(c, 0xffffff, 0.3), 1, 7, 2, 2, 1);
		line(WOOD[4], 9, 3, 16, 0, 1, 1);
	});
	for (let n = 0; n < 4; n++) S['puff' + n] = bake(17, 17, () => { const r = 2.2 + n * 1.9; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (Math.hypot(x, y * 1.15) < r * (0.72 + bay(x + 8, y + 8) * 0.5)) R(N(0xffe9cf, 0xffffff), 8 + x, 8 + y, 1, 1, 1); });
	for (let n = 0; n < 2; n++) S['bird' + n] = bake(7, 5, () => { const k = 0x5c4a48; R(k, 1, 2, 4, 2, 1); R(k, 4, 1, 2, 2, 1); R(0xd8903c, 6, 2, 1, 1, 1); R(CREAM, 2, 4, 2, 1, 1); R(k, 0, 1, 1, 2, 1); if (n) { R(k, 2, 0, 2, 2, 1); } });
	for (let n = 0; n < 2; n++) S['walk' + n] = bake(13, 20, () => { const k = N(0x0c222a, 0x8d7f78), u = N(0x8c3a38, 0xd98a72); for (let j = 0; j < 5; j++) R(u, 6 - Math.min(6, 2 + j), 0 + j, Math.min(6, 2 + j) * 2 + 1, 1, 1); R(k, 6, 5, 1, 5, 1); R(k, 4, 6, 3, 3, 1); R(k, 3, 9, 5, 7, 1); R(k, n ? 3 : 4, 16, 1, 4, 1); R(k, n ? 7 : 5, 16, 1, 4, 1); });
	laundry = [];
	if (!dark) {
		const hang = (x, y, kind, c) => laundry.push({ x, y, s: bake(15, 19, () => (kind ? shirt : towel)(c)) });
		if (LW > 60) { [[1, 0xfdfaf0], [0, 0xe8836a], [1, 0x7fb3c8]].forEach((q, i) => hang(LW - 112 + i * 17, G - 131, q[0], q[1])); [[0, 0xf2c46a], [1, 0xf7f3ea]].forEach((q, i) => hang(LW - 58 + i * 15, G - 109, q[0], q[1])); }
		[[1, 0xf7f3ea], [0, 0xe07a66], [1, 0x6fa8bd], [0, 0xf2c46a]].forEach((q, i) => hang(SX + 94 + i * 15, G - 143, q[0], q[1]));
	}
}

const PUDDLES = [[0.16, 0.42, 42, 7], [0.045, 0.85, 26, 5], [0.27, 0.78, 20, 4], [0.45, 0.35, 34, 5], [0.57, 0.85, 40, 6], [0.72, 0.5, 30, 6], [0.91, 0.68, 46, 8], [0.52, -0.2, 20, 3]];

/* ── Light, air and wet ground, worked out once ── */
function build() {
	if (!ctx || !w || !h) return;
	cell = clamp(Math.round(h / 250), 4, 8);
	W = Math.ceil(w / cell); H = Math.ceil(h / cell);
	const c = FOLLOW_THEME && dark && theme && theme.colors;
	amber = hex(c ? c.accent : COLOR_AMBER); red = hex(c ? c.accent2 : COLOR_RED); cyan = hex(c ? c.accent3 : COLOR_CYAN);
	G = Math.round(H * 0.81); VY = G - 46; VX = Math.round(W * 0.5);
	SX = W < 200 ? Math.round(W * 0.5) - 56 : Math.max(W - 160, Math.round(W * 0.7));
	LW = W < 200 ? 0 : Math.round(W * 0.205);
	buf = new OffscreenCanvas(W, H); b = buf.getContext('2d');
	lights = [];
	T = sheet(W, H);
	street();
	const far = T.c.slice();
	leftHouse(); if (LW) pole(); stall(); sprites();
	const t = T, out = new Int32Array(W * H), air = N([0.15, 0.25, 0.32], [1, 1, 1]);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const i = y * W + x, q = t.e[i], col = t.c[i];
		if (!dark) { out[i] = col; continue; }
		let r = air[0], g = air[1], z = air[2], ar = 0, ag = 0, az = 0;
		for (const l of lights) {
			const d = 1 - Math.hypot(x - l[0], y - l[1]) / l[2];
			if (d <= 0) continue;
			const k = Math.floor(d * d * (3 - 2 * d) * l[4] * 12 + bay(x, y)) / 12 * LANTERN_GLOW, p = l[3] >> 16, m = l[3] >> 8 & 255, n = l[3] & 255;
			if (q === 0 && y >= l[5]) { r += p / 255 * k; g += m / 255 * k; z += n / 255 * k; }
			if (!(q & 1) || y < l[5]) { ar += p * k * 0.07; ag += m * k * 0.07; az += n * k * 0.07; }
		}
		if (q & 1) { r = g = z = 1; }
		out[i] = clamp((col >> 16) * r + ar, 0, 255) << 16 | clamp((col >> 8 & 255) * g + ag, 0, 255) << 8 | clamp((col & 255) * z + az, 0, 255);
	}
	// The ground mirrors what stands on it, column by column. By day only the puddles do
	const src = out.slice(), stamp = (s, x, y) => { const m = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; for (let j = 0; j < s.height; j++) for (let i = 0; i < s.width; i++) if (m[(j * s.width + i) * 4 + 3] && x + i < W && x + i >= 0) src[(y + j) * W + x + i] = m[(j * s.width + i) * 4] << 16 | m[(j * s.width + i) * 4 + 1] << 8 | m[(j * s.width + i) * 4 + 2]; };
	for (const x of [-10, 39, 97, 154]) stamp(x < 0 ? S.lantern0 : S.lantern1, SX + x - 8, G - 96);
	for (let x = 0; x < W; x++) {
		const s = x < LW || x >= SX - 8 ? 1 : x < VX ? (VX - x) / (VX - LW) : (x - VX) / (SX - 8 - VX), y0 = Math.round(VY + (G - VY) * Math.max(0.05, s)) ;
		for (let y = y0; y < H; y++) {
			const k = y - y0, v = (y - VY) / (H - VY), i = y * W + x;
			// Flagstones, in rows that widen toward the viewer
			const row = Math.floor(9 / Math.max(0.12, v)), seam = row !== Math.floor(9 / Math.max(0.12, (y - 1 - VY) / (H - VY))) || Math.abs(((x - VX) / Math.max(0.1, v) / 34 + (row & 1) * 0.5 + 100) % 1) < 0.035 / Math.max(0.3, v);
			let base = N(mix(0x10262e, 0x0a1820, v), mix(0xf3e8d2, 0xe0cdb0, smooth(0.3, 1, v)));
			base = mix(base, N(0x1d3a42, 0xfff6e4), hash(row, Math.floor(((x - VX) / Math.max(0.1, v) / 34 + (row & 1) * 0.5 + 100))) * 0.3);
			if (seam) base = N(mix(base, 0x050d14, 0.5), mix(base, 0xb89c80, 0.45));
			let r = 0, g = 0, z = 0, sum = 0;
			const jag = Math.round((hash(y >> 1, 3) - 0.5) * (1 + k * 0.03) * 2), n1 = dark ? 14 : 3;
			for (let n = 0; n < n1; n++) {
				const yy = Math.round(y0 - 2 - k * (dark ? 2.1 : 1.75) + (n1 / 2 - n) * (dark ? 0.5 + k * 0.05 : 0.7)), xx = clamp(x + jag, 0, W - 1);
				if (yy < 0 || yy >= y0) continue;
				const o = src[yy * W + xx], l = ((o >> 16) + (o >> 8 & 255)) / 120, a = dark ? 0.3 + l * l + ((o >> 16) - (o >> 8 & 255) > 105 ? 7 : 0) : 1;
				r += (o >> 16) * a; g += (o >> 8 & 255) * a; z += (o & 255) * a; sum += a;
			}
			const mean = (r + g + z) / 3, more = dark ? 1.55 : 1;  // wet stone deepens the colors
			r = mean + (r - mean) * more; g = (mean + (g - mean) * more) * (dark && r > g ? 0.84 : 1); z = mean + (z - mean) * more;
			const mir = sum ? clamp(r / sum, 0, 255) << 16 | clamp(g / sum, 0, 255) << 8 | clamp(z / sum, 0, 255) : base;
			let much;
			if (dark) much = clamp(REFLECTIONS * (0.9 - k / (H - G) * 0.45) * (hash(y, Math.floor(x / 11 + hash(y, 1))) < 0.05 + k * 0.004 ? 0.5 : 1) * (seam ? 0.66 : 1), 0, 0.95);
			else {
				let f = 9;
				for (const q of PUDDLES) f = Math.min(f, Math.hypot((x / W - q[0]) * W / q[2], ((y - G) / (H - G) - q[1]) * (H - G) / q[3]) + Math.sin(x * 0.31 + q[0] * 40) * 0.05 + Math.sin(x * 0.11) * 0.09);
				much = f < 1 ? 0.9 * REFLECTIONS : 0;
				if (f >= 1 && f < 1.16) base = mix(base, 0x9c8468, 0.4);
			}
			out[i] = mix(base, dark ? mir : mix(mir, 0x9fd2e6, 0.68), clamp(much, 0, 1));
		}
	}
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (y > G || t.e[i] !== 3) out[i] = hush(out[i], W < 200 ? 0.5 : y < G && t.c[i] !== far[i] ? close(x) : band(x)); }
	scene = toCanvas({ w: W, h: H, c: out }, (i) => out[i]);
	T = sheet(W, H);
	for (const x of [34, 62]) {  // two stools
		const y = G + 7;
		A(WOOD[1], x + 1, -12, 2, 19, 0); A(WOOD[1], x + 12, -12, 2, 19, 0); A(WOOD[0], x + 5, -12, 1, 15, 0); A(WOOD[0], x + 9, -12, 1, 15, 0); A(WOOD[2], x + 2, -3, 11, 1, 0);
		R(0xc23b30, SX + x - 1, y - 23, 17, 4); R(0xff8d60, SX + x, y - 24, 15, 1); R(0x6e2028, SX + x, y - 19, 15, 1);
	}
	const f = T;
	front = toCanvas(f, (i) => light(f.c[i], [0.95, 0.66, 0.5]));
	T = null;
	S.rain = css(N(0x8fc4cc, 0xffffff)); S.ink = css(N(0x06121a, 0x8d8a86)); S.orange = css(hush(light(0xe98b3c, [1.05, 0.85, 0.62]), close(SX))); S.tail = css(hush(light(0xfff1dc, [1.05, 0.85, 0.62]), close(SX))); S.tip = css(0xffffff);
	for (let i = 0; i < DROPS; i++) { dx[i] = hash(i, 51) * (W + 20); dy[i] = hash(i, 52) * H; dv[i] = 0.8 + hash(i, 53) * 0.5; }
	for (let i = 0; i < RINGS; i++) ra[i] = hash(i, 54);
	canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.imageSmoothingEnabled = false;
	held = 0;
}

const al = (v) => { b.globalAlpha = v; }, pic = (...q) => b.drawImage(...q), bar = (x, y, a, z) => b.fillRect(x, y, a, z);
const F = (c, x, y, a, z) => { b.fillStyle = c; bar(Math.round(x), Math.round(y), a, z); };
function arm(x0, y0, x1, y1) {
	for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10, y = y0 + (y1 - y0) * i / 10; F(i > 7 ? S.sk : S.co, x, y, 4, 4); F(S.edge, x, y - 1, 3, 1); }
}
function drawCook() {
	const k = act.work, t = act.cook, bob = Math.round(Math.sin(t * 2.1) * 0.8 * k + Math.sin(time * 0.9) * 0.5), x = SX + 62, y = G - 74 + bob;
	pic(S.cook, 0, 0, 28, 35 - bob, x, y, 28, 35 - bob);
	// The right arm lifts noodles out of the first pot, the left one holds a bowl
	const lift = k * (0.5 + 0.5 * Math.sin(t * 2.1)), hx = x + 33 + k * 7, hy = G - 50 - lift * 13 - k * 7;
	if (k > 0.05) { const long = Math.round(G - 54 - hy - 3); for (let i = 0; i < 5; i++) if (long > 0) F(S.noodle, hx + 1 + i * 2 + Math.round(Math.sin(t * 4 + i) * 0.6), hy + 3, 1, long); F(S.grip, hx - 1, hy + 1, 12, 1); F(S.grip, hx - 1, hy + 3, 12, 1); }
	arm(x + 20, y + 19, hx - 3, hy);
}
function drawBowl() {
	if (act.bowl <= 0.01) return;
	const k = smooth(0, 1, act.bowl), y = G - 51 - Math.round(Math.sin(k * Math.PI) * 5), x = SX + 62 - Math.round(k * 17);
	al(Math.min(1, act.bowl * 4));
	pic(S.bowl, x, y);
	if (act.bowl > 0.95) for (let n = 0; n < 2; n++) for (let i = 0; i < 15; i++) {  // a curl of steam
		const q = (i + time * 3) % 15;
		al(0.85 * (1 - q / 15));
		F(S.tip, x + 5 + n * 5 + Math.sin(q * 0.55 + time * 1.3) * (1 + q * 0.16), y - q, 2, 1);
	}
	al(1);
}
function drawCat() {
	const x = SX - 16, y = G - 47, blink = (time % 7.3) < 0.18 || (act.state === 'idle' && (time % 61) > 38);
	pic(blink ? S.nap : S.cat, x, y);
	const beat = act.think * 0.9 + 0.12, flick = Math.sin(act.swing * 2.3) * beat;
	for (let i = 0; i < 15; i++) {  // the tail hangs down over the crates
		const q = i / 14, tx = x + 13 + Math.sin(q * 2.4) * 3 + flick * q * q * 8, ty = y + 14 + i - Math.abs(flick) * q * q * 5;
		F(i > 11 ? S.tail : S.orange, tx, ty, 2, 2);
	}
}
function spawn(x, y, long) { const i = steamAt = (steamAt + 1) % STEAMS; sx[i] = x; sy[i] = y; sa[i] = 0; sl[i] = long; sp[i] = Math.random() * 6.28; }
function drawSteam(dt) {
	nextSteam -= dt * STEAM * (0.5 + act.work * 1.5);
	if (nextSteam <= 0 && STEAM > 0) { nextSteam = 0.2; const second = dark && Math.random() < 0.55; spawn(SX + (second ? 126 + Math.random() * 16 : 98 + Math.random() * 14), G - (second ? 60 : 56), 3.4 + Math.random() * 2 + act.work * 1.6); }
	for (let i = 0; i < STEAMS; i++) {
		if (sl[i] <= 0) continue;
		sa[i] += dt;
		const k = sa[i] / sl[i];
		if (k >= 1) { sl[i] = 0; continue; }
		sy[i] -= dt * (11 + act.work * 5);
		al((dark ? 0.5 : 0.6) * smooth(0, 0.12, k) * (1 - k) * (1 + act.work * 0.3));
		pic(S['puff' + Math.min(3, Math.floor(k * 4.5))], Math.round(sx[i] + Math.sin(sp[i] + k * 4) * (2 + k * 5) - k * 7) - 8, Math.round(sy[i]) - 8);
	}
	al(1);
}
function drawRain(dt) {
	const many = Math.round(DROPS * RAIN * Math.min(1, W / 400 + 0.2));
	b.fillStyle = S.rain;
	for (let i = 0; i < many; i++) {
		dy[i] += dt * 190 * dv[i]; dx[i] -= dt * 24 * dv[i];
		if (dy[i] > H) { dy[i] -= H + 10; dx[i] = Math.random() * (W + 24); }
		const x = Math.round(dx[i]), y = Math.round(dy[i]);
		if (x > SX - 12 && y > G - 102 && y < G) continue;  // dry under the roof
		al((0.16 + dv[i] * 0.12) * (1 - (CALM_CHAT ? CENTER_CALM : 0) * 0.85 * band(x)));
		bar(x, y, 1, 4); bar(x + 1, y - 3, 1, 3);
	}
	// Rings where drops land
	for (let i = 0; i < RINGS * RAIN; i++) {
		ra[i] += dt * 1.3;
		if (ra[i] >= 1 || !rx[i]) { ra[i] = ra[i] >= 1 ? 0 : ra[i]; rx[i] = 1 + Math.random() * W; ry[i] = G + 6 + Math.random() * (H - G - 8); }
		const q = Math.round(1 + ra[i] * 5), x = Math.round(rx[i]), y = Math.round(ry[i]);
		al(0.5 * (1 - ra[i]) * (1 - (CALM_CHAT ? CENTER_CALM : 0) * band(x)));
		bar(x - q + 1, y - 1, q * 2 - 1, 1); bar(x - q + 1, y + 1, q * 2 - 1, 1); bar(x - q, y, 1, 1); bar(x + q, y, 1, 1);
	}
	// Water drips from the edge of the roof
	for (let i = 0; i < 9; i++) { const q = (time * (0.5 + (i % 4) * 0.13) + i * 0.37) % 1.6; if (q < 1) { al(0.65); bar(SX - 11 + i * 19, G - 101 + Math.round(q * q * 100), 1, 2 + Math.round(q * 2)); } }
	al(1);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!scene || now - held < 1000 / FPS - 4) return;
	held = now;
	const real = last ? Math.min((now - last) / 1000, 0.1) : 0, dt = real * SPEED * (reduced ? 0.15 : 1);
	last = now;
	time = (time + dt) % 5026.5;
	const ease = 1 - Math.exp(-real * 1.8), busy = ANSWER_BOWL ? act.state : 'idle';
	act.think += ((busy === 'thinking' || busy === 'waiting' || busy === 'working' ? 1 : 0) - act.think) * ease;
	act.work += ((busy === 'writing' ? 1 : 0) - act.work) * ease;
	act.swing = (act.swing + dt * (0.7 + act.think * 1.5)) % 6283.2;
	act.cook = (act.cook + dt * (0.4 + act.work)) % 6283.2;
	act.bowl = clamp(act.bowl + (act.want ? real * 1.1 : -real * 1.6), 0, 1);

	al(1);
	pic(scene, 0, 0);
	// The reflections waver, a row at a time
	for (let y = G + 3; y < H; y++) {
		const o = Math.round(Math.sin(time * 0.9 + y * 1.3) * (0.35 + (y - G) * 0.012) * (dark ? 1 : 0));
		if (o) pic(scene, SX - 24, y, W - SX + 24, 1, SX - 24 + o, y, W - SX + 24, 1);
	}
	if (rare.t >= 0) {
		rare.t += dt;
		if (dark) {  // somebody with an umbrella crosses the street
			const x = W * 0.31 + rare.t * 5;
			al(0.9 * smooth(0, 3, rare.t) * (1 - smooth(W * 0.33 / 5 - 3, W * 0.33 / 5, rare.t)));
			pic(S['walk' + (Math.floor(rare.t * 2.6) & 1)], Math.round(x), VY + 3);
			al(1);
			if (x > W * 0.64) rare.t = -1;
		} else if (rare.t > 9) rare.t = -1;
	} else if (RARE_EVERY > 0 && !reduced && (rare.wait -= dt) < 0) { rare.t = 0; rare.wait = RARE_EVERY * (0.6 + Math.random() * 0.8); }
	if (!dark && LW) for (let i = 0; i < 3; i++) {  // sparrows on the pole; now and then one flies a round
		let x = LW + 15 + i * 11, y = G - 188 + 1;
		const q = rare.t - i * 0.7, fly = rare.t >= 0 && q > 0 && q < 7;
		if (fly) { const a = q / 7 * 6.283; x += Math.sin(a) * 46 - 0; y -= (1 - Math.cos(a)) * 9; }
		pic(S[fly && Math.floor(time * 9) & 1 ? 'bird1' : 'bird0'], Math.round(x), Math.round(y) + (!fly && Math.sin(time * 2 + i * 2.2) > 0.93 ? -1 : 0));
	}
	for (let i = 0; i < laundry.length; i++) {
		const q = laundry[i], o = Math.round(Math.sin(time * 1.1 + i * 0.5) * 1.2 * SWAY);
		if (i === 0 || q.y !== laundry[i - 1].y) { let n = 1; while (laundry[i + n] && laundry[i + n].y === q.y) n++; F(S.ink, q.x - 5, q.y, n * 16 + 8, 1); }
		pic(q.s, 0, 0, 15, 8, q.x, q.y, 15, 8); pic(q.s, 0, 8, 15, 11, q.x + o, q.y + 8, 15, 11);
	}
	drawCook();
	drawSteam(dt);
	drawBowl();
	for (let i = 0; i < (dark ? 5 : 4); i++) pic(S['cloth' + (i & 1)], SX + 10 + i * 29 + Math.round(Math.sin(time * 0.8 + i * 0.9) * 0.6 * SWAY), G - 95);
	for (let i = 0; i < 4; i++) {
		const a = Math.sin(act.swing * (1 + i * 0.07) + i * 1.3) * (0.55 + act.think * 3.2) * SWAY, x = SX + [-10, 39, 97, 154][i] - 8;
		for (let k = 0; k < 9; k++) pic(i ? S.lantern1 : S.lantern0, 0, k * 3, 17, 3, x + Math.round(a * k / 8), G - 96 + k * 3, 17, 3);
	}
	drawCat();
	pic(front, 0, 0);
	if (dark && RAIN > 0) drawRain(dt);
	if (W < 200) { al(N(0.5, 0.6)); F(N('#0b1a22', '#fcf7ec'), 0, 0, W, H); al(1); }  // on a phone the text is over everything
	ctx.globalAlpha = 1;
	ctx.drawImage(buf, 0, 0, W * cell * dpr, H * cell * dpr);
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas; ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			w = d.width; h = d.height; dpr = Math.min(2, d.dpr || 1);
			build();
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = Math.min(2, d.dpr || 1);
			build();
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
			if (d.state === 'idle' && act.state !== 'idle') act.want = ANSWER_BOWL && d.ended === 'done' ? 1 : 0;
			else if (d.state !== 'idle') act.want = 0;
			act.state = d.state;
			break;
	}
};
