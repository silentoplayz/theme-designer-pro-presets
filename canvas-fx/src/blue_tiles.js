/**
 * Title: Blue Tiles
 * Description: Old hand-painted tiles: a ship among waves, a whale and a sea serpent, a windmill by a frozen canal and small pictures. Birds hop while the AI thinks, empty tiles get painted while it writes, and a gleam runs over the glaze at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // how fast the painted things move (0-3)
const PICTURES     = 8;     // painted pictures a second (4-16)
const PAINT        = 1;     // strength of the paint (0.4-1.2)
const WIND         = 1;     // how far the sails fill (0-1.5)
const MILL_SPEED   = 1;     // how fast the windmill turns (0-3)
const SKATERS      = 5;     // number of skaters on the ice (0-7)
const JOINTS       = 0.8;   // how visible the joints are (0-1)
const CRACKLE      = 0.6;   // how many tiles have fine cracks (0-1)
const UNEVEN       = 1;     // how uneven the tiles sit (0-2)
const REFLECTION   = 0.8;   // strength of the mirrored window (0-1)
const CANDLE       = 0.9;   // strength of the candle (0-1)
const NEW_PICTURES = 30;    // seconds the new pictures stay (2-120)
const TEXT_CALM    = 0.8;   // how much fades behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the paints from the theme
const COLOR_COBALT = '#2149a8';  // the blue paint
const COLOR_PURPLE = '#7b4a8f';  // the purple paint
const COLOR_YELLOW = '#c98a1a';  // the yellow paint
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const { floor, round, max, min, abs, sin, cos, ceil, sqrt, PI } = Math;
let canvas, ctx, w = 0, h = 0, dpr = 1, last = 0, held = 0, time = 7, column = null, theme = null, dark = true, reduced = false;
let T = 100, cols = 0, rows = 0, gx = 0, gy = 0, seed = 1, tiles = [];
let grain, calmX = 0, calmHalf = 0, moving = true, mask;
let wall, master, glaze, live, L, pic, P, small, Q, win, shine, glow;
let ship = null, mill = null, singles = [], empty = [], fresh = [], lastTick = -1, turn = 0;
// The wall is made in short pieces; the old picture stays until the new one is complete
let job = null, ready = false, old = null, fade = 0;
let state = 'idle', think = 0, owed = 0, gleam = -1, spout = 0, spoutAt = 14, rest = 0;
// The paints: five strengths each, from bare glaze to the deepest; the fine line on the glaze and on a painted thing
let paints = [], inkOn = [], inkIn = [], ground = [0, 0, 0];
// What the brush works on. `strokes` is how many strokes may still be painted
let G, tt = 0, strokes = 1e9;

const WHITE = [255, 255, 255];
const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const css = (c, a = 1) => `rgba(${round(c[0])},${round(c[1])},${round(c[2])},${a.toFixed(3)})`;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// Colors for a gradient: place, color, strength
const stops = (m, l) => { for (const [s, c, a] of l) m.addColorStop(s, css(c, a)); return m; };
const hash = (n) => { const v = sin(n * 127.1 + 31.7) * 43758.5453; return v - floor(v); };
const surface = (a, b) => new OffscreenCanvas(ceil(a), ceil(b));

/* ── The brush ── */
// Every point of a list a corner
const sharp = (l) => l.flatMap((v, i) => i % 2 ? [l[i - 1], v, l[i - 1], v] : []);
// A soft closed curve through the points
function trace(p) {
	const n = p.length / 2, at = (i) => 2 * ((i + n) % n);
	G.beginPath();
	G.moveTo(p[0], p[1]);
	for (let i = 0; i < n; i++) {
		const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
		G.bezierCurveTo(p[b] + (p[c] - p[a]) / 6, p[b + 1] + (p[c + 1] - p[a + 1]) / 6, p[c] - (p[d] - p[b]) / 6, p[c + 1] - (p[d + 1] - p[b + 1]) / 6, p[c], p[c + 1]);
	}
}
const next = () => { const f = clamp(strokes, 0, 1); strokes -= 1; return f; };
function tone(v, hue = 0) {
	const l = paints[hue], f = clamp(v, 0, 1) * 4, i = min(3, floor(f));
	return mix(l[i], l[i + 1], f - i);
}
function fill(s, c, a, edge, b) {
	const f = next();
	if (!f) return;
	trace(s);
	G.fillStyle = css(c, a * f);
	G.fill();
	G.fillStyle = grain;
	G.fill();
	// the paint gathers at the edge
	G.strokeStyle = css(edge, b * f);
	G.lineWidth = 2;
	G.stroke();
}
// A thing painted solid: v from bare glaze (0) to deep blue (1); 1.2 is snow, pale by day and blue at night
const body = (s, v, hue = 0, a = 0.95) => { if (v > 1) v = dark ? 0.5 : 0.1; fill(s, tone(v, hue), a, tone(v + 0.22, hue), 0.3); };
// Thin paint on the bare glaze
const wash = (s, a, hue = 0) => fill(s, tone(dark ? 0.42 : 0.5, hue), a, tone(dark ? 0.4 : 0.62, hue), a * 0.5);
// A stroke of the fine brush: thin where it starts, full in the middle, thin where it leaves. `on` is 1 on a painted thing, 2 for bare glaze, 3 on a painted thing only by day, 4 only at night, 5 for bare glaze by day
const sx = new Float32Array(400), sy = new Float32Array(400);
function line(p, wide = 1.6, a = 0.9, on = 0, hue = 0) {
	const f = next();
	if (!f) return;
	const n = p.length / 2, per = n > 9 ? 4 : 6;
	let m = 0;
	for (let i = 0; i < n - 1; i++) {
		const i0 = 2 * max(0, i - 1), i1 = 2 * i, i2 = i1 + 2, i3 = 2 * min(n - 1, i + 2);
		for (let k = 0; k < per + (i === n - 2 ? 1 : 0); k++) {
			const t = k / per, u = 1 - t, a0 = -0.5 * t * u * u, a1 = 1 + t * t * (1.5 * t - 2.5), a2 = t * (0.5 + t * (2 - 1.5 * t)), a3 = -0.5 * t * t * u;
			sx[m] = p[i0] * a0 + p[i1] * a1 + p[i2] * a2 + p[i3] * a3;
			sy[m++] = p[i0 + 1] * a0 + p[i1 + 1] * a1 + p[i2 + 1] * a2 + p[i3 + 1] * a3;
		}
	}
	const end = max(2, ceil(m * f));
	G.beginPath();
	for (let side = 1; side > -2; side -= 2) for (let q = 0; q < end; q++) {
		const i = side > 0 ? q : end - 1 - q, j = max(0, i - 1), k = min(m - 1, i + 1);
		const dx = sx[k] - sx[j], dy = sy[k] - sy[j], l = sqrt(dx * dx + dy * dy) || 1, t = i / (m - 1);
		const half = side * wide * 0.5 * (0.3 + 0.7 * sqrt(sin(PI * clamp(t * 0.94 + 0.04, 0, 1)))) * (1 + 0.16 * sin(i * 0.8 + wide * 9));
		G.lineTo(sx[i] - dy / l * half, sy[i] + dx / l * half);
	}
	G.fillStyle = css(on === 2 || (on > 4 && !dark) ? tone(0.03, hue) : ((on === 3 ? !dark : on === 4 ? dark : on === 1) ? inkIn : inkOn)[hue], a);
	G.fill();
}
const both = (p, v, hue = 0, wide = 1.5) => { body(p, v, hue); line([...p, p[0], p[1]], wide, 0.9, 0, hue); };
const oval = (x, y, a, b = a) => { const p = []; for (let i = 0; i < 8; i++) p.push(x + cos(i * PI / 4) * a, y + sin(i * PI / 4) * b); return p; };
const dot = (x, y, r, on = 0, a = 0.9, hue = 0) => { const f = next(); if (!f) return; G.beginPath(); G.arc(x, y, r, 0, 7); G.fillStyle = css((on ? inkIn : inkOn)[hue], a * f); G.fill(); };
// Paint something at a place, turned and sized
function put(x, y, s, r, draw, flip = 1) { G.save(); G.translate(x, y); if (r) G.rotate(r); G.scale(s * flip, s); draw(); G.restore(); }

// Strokes kept as text. pack.js makes it: every at() block below, and every stroke with fixed points, becomes play(text, x, y, width, height, bend). In this file
// the points stand as "x,y x,y*", a star makes a corner. In the text stand a letter for the kind and the paint, two settings, then the steps from point to point.
// `bend` blows the points to the left, as wind does a sail
const known = new Map();
function play(s, X = 0, Y = 0, kx = 1, ky = kx, bend = 0) {
	let l = known.get(s);
	if (!l) {
		let x = 0, y = 0;
		known.set(s, l = s.split(' ').map((q) => {
			let i = 3; const p = [], n = (k) => (q.charCodeAt(k) - 35) % 91 || (q[k] === '~' ? 57 : 0), step = () => { const v = n(i++); return v === -2 ? (i += 2, n(i - 2) * 90 + n(i - 1) - 1000) : v - 44; };
			while (i < q.length) { const c = q[i] === '|' && ++i; x += step(); y += step(); p.push(x, y); if (c) p.push(x, y); }
			return [n(0), n(1), n(2), p];
		}));
	}
	for (const [code, a, b, o] of l) {
		const p = o.map((v, i) => i % 2 ? Y + v * ky : X + v * kx - (bend && bend * sin(o[i + 1] * 0.024))), k = floor(code / 18), on = floor(code % 18 / 3), hue = code % 3;
		k ? k > 2 ? k > 3 ? dot(p[0], p[1], a / 10, on, b / 50, hue) : wash(p, a / 50, hue) : k > 1 ? both(p, a / 50, hue, b / 10) : body(p, a / 50, hue, b / 50) : line(p, a / 10, b / 50, on, hue);
	}
}

/* ── Things that are painted ── */
// Somebody, 44 tall, feet at 0,0, looking right. `go` is the step, `glide` for skaters
function person(go, hue, v, hat, glide = 0, lean = 0) {
	const s = sin(go), c = cos(go), kx = 7 * s;
	if (glide) {
		line([0, -17, 3, -8, 1, 0], 4); line([0, -17, -6 - 3 * s, -9, -13 - 5 * s, -3 - 3 * max(0, s)], 3.8);
		line('-3,1 2,1.6 7,0', 1.4); line([-17 - 5 * s, -3 - 4 * max(0, s), -10 - 5 * s, -1 - 3 * max(0, s)], 1.3);
	} else {
		line([0, -17, kx * 0.4 + 2, -8, kx, -1], 3.8); line([0, -17, 1 - kx * 0.3, -8, -kx, -1 - abs(c)], 3.8);
		line([kx - 2, -0.5, kx + 4, 0], 2.4); line([-kx - 2, -0.5 - abs(c), -kx + 4, -abs(c)], 2.4);
	}
	G.save(); G.rotate(lean);
	both([-5, -15, -5, -15, -4, -27, -3, -33, -3, -33, 4, -33, 4, -33, 6, -26, 7, -15, 7, -15], v, hue, 1.2);
	if (glide) line([0, -31, -6, -25, -9, -19], 3, 1); else line([2, -31, 8, -27 + s, 14, -28 + 2 * s], 2.8, 1);
	line('-3,-22 1,-21 6,-22', 1, 0.8, 1);
	both('2,-42 6,-38 2,-34 -2,-38', 0.02, 0, 1);
	if (hat) { both('-3,-40* -2,-47* 5,-47* 6,-40*', 0.85, 0, 0.8); line('-7,-40 1,-41 10,-40', 2.2); } else body('-3,-37 -3,-43 4,-44 7,-39 2,-40', 0.5, 2);
	if (glide) line([-1, -33, -9, -33 + c * 2, -16, -31 - c * 3], 2.4, 1, 0, 2);
	G.restore();
}
const wavelet = (y) => at(0, y, 1, 1, 0, () => { line('22,0 30,-4 36,0 43,-4 50,0 57,-4 64,0 71,-4 78,0', 1.6, 0.8); line('32,7 42,4 52,7 62,4 70,7', 1.2, 0.56); });
const mound = () => { wash('18,84 32,77 50,79 68,76 84,84 66,88 34,88', 0.28); line('16,84 34,78 52,81 70,77 86,84', 1.5); line('30,87 44,85 60,88 72,86', 1, 0.6); };
const grass = (x, y) => at(x, y, 1, 1, 0, () => { line('0,0 -3,-6 -6,-8', 1.2); line('0,0 1,-9', 1.2); line('0,0 4,-5 7,-7', 1.2); });
const gull = (x, y, k) => at(x, y, k, k, 0, () => { line('-12,-4 -5,-7 0,0 6,-7 13,-3', 1.8); });


// The small pictures, each in a tile of 100 x 100. m is 0 to 1 while a bird hops
const MOTIFS = [
	() => {  // a tulip
		mound();
		body('50,82* 37,74 30,58 27,46* 40,58 49,76', 0.55); line('28,48 36,64 49,81', 1.2, 0.9, 1);
		body('51,80* 62,72 70,58 72,50* 60,60 52,74', 0.4); line('71,52 62,66 52,79', 1.2, 0.9, 1);
		line('50,83 52,66 50,47', 2.6);
		both('50,48* 39,45 34,32 37,17* 44,25 50,12* 56,25 63,17* 66,32 61,45', 0.2, 1, 1.7);
		body('50,47* 43,38 44,26 50,13* 56,26 57,38', 0.5, 1);
		line('50,16 49,30 50,44', 1.3, 0.9, 1, 1); line('39,22 40,34 46,45', 1.2, 0.8, 1, 1); line('61,22 60,34 54,45', 1.2, 0.8, 1, 1);
	},
	(m) => {  // a bird
		mound(); grass(24, 82); grass(77, 81);
		const b = tt * 1.5, up = m * abs(sin(b * PI)) * 11, x = m * (hash(floor(b)) - 0.5) * 9 * sin(b % 1 * PI), nod = sin(tt * 0.7) > 0.8 ? 3 : 0;
		put(x, -up, 1, 0, () => {
			line('46,64 45,72 43,79', 1.6); line('53,64 53,72 54,79', 1.6); line('39,79 46,79', 1.3); line('50,79 58,79', 1.3);
			both('32,54 22,56 11,50 13,58 26,64 38,64', 0.7);
			both('28,54 38,42 54,37 68,40 70,50 62,62 46,67 34,63', 0.12);
			wash('40,64 56,62 68,52 66,60 52,68', 0.5, 2);
			at(0, nod, 1, 1, 0, () => { both('62,46 61,33 68,27 77,29 79,37 73,44 68,49', 0.3); body('78,31 88,35 79,37', 0.55, 2); dot(73, 33, 1.7, 1); });
			both([30, 53, 42, 43 - up * 0.7, 57, 45, 54, 55, 42, 60], 0.62); line('34,54 44,49 55,48', 1.2, 0.9, 1); line('38,57 46,53 54,52', 1.2, 0.9, 1);
		});
	},
	() => {  // a fish
		const s = sin(tt * 2.2) * 5;
		wavelet(24); wavelet(80);
		both([72, 52, 80, 44 + s * 0.6, 90, 36 + s, 86, 52 + s, 91, 66 + s, 80, 60 + s * 0.6], 0.55);
		both('42,40* 52,29 64,34 66,43*', 0.45, 1); both('46,64* 52,73 60,69 60,61*', 0.45, 1);
		both('12,52 24,41 42,37 60,42 76,52 60,62 42,67 24,63', 0.16);
		wash('18,54 40,58 74,53 58,63 40,67 24,63', 0.45);
		for (let i = 0; i < 9; i++) { const x = 38 + (i % 3) * 10 + (i > 5 ? 4 : 0), y = 46 + floor(i / 3) * 6; line([x - 3, y - 3, x + 2, y, x - 3, y + 3], 1.2, 0.85); }
		line('30,42 34,52 29,62', 1.6); dot(21, 50, 2.3); line('12,54 16,55 20,57', 1.3);
		dot(10, 40 - (tt * 3 % 9), 1.5, 0, 0.5); dot(14, 33 - (tt * 2.3 % 7), 1.1, 0, 0.5);
	},
	() => {  // a boat
		const r = sin(tt * 0.9) * 0.05;
		wash('12,30 24,22 38,26 46,32 28,34', 0.16); gull(78, 19, 0.6);
		put(50, 70, 1, r, () => {
			line('2,-4 3,-34 2,-58', 2);
			both('4,-56 20,-38 27,-12 5,-10', 0.08); wash('8,-14 20,-30 26,-13', 0.35); both('0,-52 -14,-32 -20,-10 0,-11', 0.25, 2); line('2,-58 9,-61 15,-57', 2.6, 1, 0, 1);
			both('-30,-7* -12,-3 12,-3 32,-9* 24,7 -20,7', 0.75); line('-26,-3 0,1 28,-4', 1.2, 0.9, 1);
		});
		wavelet(77);
	},
	() => {  // a child with a hoop
		mound(); grass(22, 83);
		put(38, 80, 1.15, 0, () => person(tt * 5, 1, 0.5, 1));
		both(oval(70, 66, 12.5), 0, 0, 2);
		for (let i = 0; i < 3; i++) { const r = tt * 2 + i * 1.05, a = cos(r) * 12, b = sin(r) * 12; line([70 - a, 66 - b, 70 + a, 66 + b], 0.9, 0.7); }
		line('55,50 60,54 63,58', 1.5);
	},
	() => {  // a child with a kite
		const a = sin(tt * 1.1) * 3, b = cos(tt * 0.8) * 2;
		mound(); put(30, 80, 1.1, 0, () => person(0.6, 0, 0.6, 0));
		line([45, 50, 58, 46, 70 + a, 28 + b], 0.9, 0.8);
		at(a, b, 1, 1, 0, () => { both('70,10* 82,20* 72,36* 60,22*', 0.4, 2); line('70,10 72,36', 1.1, 0.9, 1); line('60,22 82,20', 1.1, 0.9, 1); line('72,36 78,43 73,49 80,56', 1.5, 1, 0, 1); });
	},
	() => {  // a swan
		line('80,40 79,60 80,76', 1.5); line('86,48 85,62 86,76', 1.3); body(oval(80, 38, 2.4, 6), 0.8);
		put(0, sin(tt * 0.8) * 1.2, 1, 0, () => {
			both('24,66 32,56 46,58 58,50 76,52 80,58 70,72 44,75 30,73', 0.04);
			both('27,65 20,54 21,44 27,37 30,31 27,27 24,24 25,19 31,17 37,23 36,33 30,41 29,48 36,58', 0.04);
			body('25,20 15,26 25,27', 0.6, 2); dot(27, 22, 1.4);
			wash('44,60 60,54 76,56 66,68 48,70', 0.35); line('44,61 58,62 75,55', 1.4); line('47,66 60,66 73,60', 1.3); line('52,70 62,70 70,65', 1.1);
		});
		wavelet(79);
	},
	() => {  // a hare
		mound(); grass(80, 81); grass(22, 82);
		both('30,78 24,66 30,54 44,48 58,52 62,62 60,78', 0.34); both('32,79 30,68 40,62 50,68 50,79', 0.46);
		both('60,36 54,24 50,10 58,14 64,30', 0.3); both('66,34 66,22 70,9 74,20 71,34', 0.16);
		both('52,54 56,40 66,33 76,38 79,45 70,51 64,62', 0.28); dot(70, 41, 1.7, 1); dot(79, 44.5, 1.4);
		line('58,62 62,72 60,79', 3); line('60,80 68,80', 2); both('25,67 29,72 25,77 20,72', 0.02);
	},
	() => {  // a butterfly
		const f = 0.62 + 0.38 * abs(sin(tt * 1.3));
		line('30,86 40,70 38,58', 1.5); body('38,74 28,70 22,62 34,64', 0.45);
		for (const s of [-1, 1]) put(52, 46, 1, 0.3, () => {
			both('2,-2 12,-24 30,-30 36,-16 24,-2 6,3', 0.3, 1); both('2,3 18,2 28,12 20,24 8,18', 0.3, 2);
			line('4,-2 16,-16 30,-22', 1.1, 0.8, 1, 1); line('6,0 18,-7 30,-12', 1.1, 0.8, 1, 1); dot(27, -18, 2.6, 1); dot(18, 12, 2.4, 1);
		}, s * f);
		line('47,62 52,48 57,32', 4); line('56,34 58,24 54,18', 1); line('57,34 65,27 66,20', 1);
	}
];

// The ornament in the corners of a single tile
function corners(kind) {
	for (let i = 0; i < 4; i++) {
		G.save(); G.translate(50, 50); G.rotate(i * PI / 2); G.translate(-50, -50);
		if (kind) { body('3,3* 15,5 11,11 5,15', 0.7); line('10,5 21,4 23,11 17,11', 1.6); line('5,10 4,21 11,23 11,17', 1.6); dot(17, 17, 1.7); }
		else { body('2,2* 9,4 20,20* 4,9', 0.72); body('3,3* 15,2 23,5 14,8', 0.5); body('3,3* 2,15 5,23 8,14', 0.5); dot(24, 24, 1.3); }
		G.restore();
	}
}

// Clouds: round tops, flat undersides
function cloud(x, y, k) {
	at(x, y, k, k, 0, () => { wash('-60,4 -46,-10 -30,-12 -18,-28 4,-30 18,-18 36,-20 52,-6 66,4 20,9 -30,9', 0.18); line('-58,3 -50,-10 -34,-11 -28,-26 -8,-32 8,-27 14,-17 28,-22 42,-17 46,-7 62,2', 1.5, 0.56); line('-22,-12 -14,-20 -4,-18', 1.1, 0.4); line('18,-8 28,-13 36,-9', 1.1, 0.4); for (let i = 0; i < 4; i++) line([-50 + i * 14, 11 + i * 4, i * 6, 9 + i * 4, 52 - i * 7, 12 + i * 4], 1.6, 0.3); });
}

// One sail under its yard. The points are shares of its width and height
function sail(x, y, a, t, k, ph) {
	at(x, y, a / 100, t / 100, WIND * k * (0.78 + 0.22 * sin(tt * 0.9 + ph)) + 3, () => {
		body('-50,8* 50,-8* 54,50 59,92* 50,88 0,86 -50,98 -59,108* -54,52', 0.02, 0, 1);
		// shade on the lee side, under the yard and in the belly
		body('50,-8* 54,50 59,92* 28,87 26,50 30,-2*', 0.36, 0, 0.74); body('-50,8* 50,-8* 51,14 0,20 -51,24', 0.3, 0, 0.56); body('-59,108* 0,86 59,92* 0,74 -56,78', 0.2, 0, 0.6);
		for (let i = 1; i < 5; i++) { const u = i / 5 - 0.5; line([u * 100, -u * 16, u * 108, 50 - u * 8, u * 118, 87 - u * 16 + u * u * 40], 0.9, 0.5, 1); }
		line('-52,35 0,30 52,17', 1, 0.6, 1);
		line('-50,8 -54,52 -59,108', 1.9); line('-59,108 -50,98 0,86 50,88 59,92', 1.9); line('50,-8 54,50 59,92', 1.7);
	});
	line([x - a * 0.56, y + a * 0.07, x, y - 1, x + a * 0.56, y - a * 0.07], 4.2, 1);
}
function flag(x, y, l, hue, fat, v = 0.5) {
	const p = [], q = [];
	for (let i = 0; i < 6; i++) { const u = i / 5, yy = y + sin(tt * 4.4 - i * 1.3) * 5 * u + u * 4; p.push(x - l * u, yy); q.unshift(x - l * u, yy + fat * (1 - u * 0.55)); }
	both([...p, ...q], v, hue, 1.2);
}

// The great ship, 600 x 800, sailing to the left
function greatShip() {
	// ropes behind the sails
	at(0, 0, 1, 1, 0, () => { for (const s of ['318,58 250,200 212,352', '318,58 380,230 440,470', '205,118 130,300 44,432', '205,118 110,330 20,424', '205,190 150,340 84,458', '434,160 380,300 326,470', '434,160 500,320 530,452']) line(s, 0.9, 0.7); });
	// masts
	line('205,112 207,300 210,520', 7, 1); line('318,48 319,300 320,525', 8, 1); line('434,150 435,320 436,490', 6.5, 1);
	line('134,508 80,466 14,420', 7, 1);
	const f = WIND * (8 + 3 * sin(tt * 1.1));
	at(196, 200, 1, 2.36, f, () => { body('0,0* -85,47 -170,95* -90,98 -20,100*', 0.03, 0, 1); body('0,0* -20,100* -50,99 -40,50', 0.34, 0, 0.7); line('0,0 -85,47 -170,95', 1.8); line('-170,95 -90,98 -20,100', 1.7); line('0,0 -12,50 -20,100', 1.5); });
	at(200, 262, 1, 2, f, () => { body('0,0* -62,49 -124,98* -60,101 -10,100*', 0.03, 0, 1); body('0,0* -10,100* -44,101 -30,55', 0.34, 0, 0.7); line('0,0 -62,49 -124,98', 1.8); line('-124,98 -60,101 -10,100', 1.7); line('0,0 -6,50 -10,100', 1.5); });
	// the driver at the last mast
	body('438,348* 538,306* 524,380 548,440* 440,446*', 0.05); body('500,322 538,306* 530,380 548,440* 500,443 508,380', 0.38, 0, 0.75);
	at(0, 0, 1, 1, 0, () => { for (let i = 1; i < 4; i++) line([438 + i * 25, 348 - i * 10, 434 + i * 26, 400, 440 + i * 27, 444], 0.9, 0.5, 1); });
	line('436,350 490,326 548,302', 4.4, 1); line('436,447 500,444 558,440', 4.2, 1); line('538,306 530,380 548,440', 1.6);
	sail(436, 262, 88, 78, 15, 2.4); sail(435, 196, 62, 60, 12, 2.2);
	sail(319, 352, 142, 108, 22, 0.9); sail(319, 226, 116, 118, 22, 0.6); sail(319, 142, 82, 78, 17, 0.4); sail(318, 88, 50, 48, 11, 0.2);
	sail(207, 372, 124, 94, 21, 1.9); sail(206, 264, 102, 100, 20, 1.6); sail(205, 186, 72, 72, 15, 1.4); sail(205, 142, 44, 40, 9, 1.2);
	for (const [x, y] of [[320, 344], [207, 364], [435, 340]]) at(x, y, 1, 1, 0, () => { body(box(-14, -10, 28, 10, 22), 0.8); });
	// hull
	body('112,500* 150,512 200,520 290,530 380,522* 384,500* 450,490* 454,466* 536,440* 542,468 530,540 520,640 180,650 146,600 126,548', 0.8);
	body('112,500* 150,512 200,520 290,530 380,522 524,490 536,520 380,556 290,564 200,554 126,538', 0.1);
	body('118,520 200,538 290,547 380,540 532,508 530,516 380,550 290,557 200,548 122,528', 0.45, 2);
	body('384,500* 450,490* 454,466* 536,440* 540,486 384,521*', 0.42); body('456,470* 532,446* 534,458 456,480*', 0.35, 2);
	for (let i = 0; i < 9; i++) { const x = 160 + i * 41, y = 528 + 13 * sin((i + 1) * 0.42) - max(0, i - 5) * 8.5; at(x, y, 1, 1, 0, () => { body(box(0, 0, 13, 12), 1); line('-2,-3 15,-2', 2, 0.9, 0, 1); dot(6, 7, 2.4, 0, 0.9, 2); }); }
	at(0, 0, 1, 1, 0, () => { for (let i = 0; i < 4; i++) { line([134 + i * 7, 566 + i * 17, 210, 582 + i * 16, 340, 590 + i * 15, 528 - i * 2, 548 + i * 22], 1.3, 0.76, 5); body(box(462 + i * 18, 486 - i * 5, 12, 12), 0.22, 2); } });
	line('112,500 150,512 200,520 290,530 381,521', 2.6); line('384,499 452,489', 2.4); line('454,466 537,440', 2.6); line('537,440 543,470 530,540 521,630', 2.4); line('112,500 126,548 146,600 172,640', 2.4);
	for (let i = 0; i < 15; i++) { const y = 521 + 9 * sin(i * 0.21); line([208 + i * 12, y, 208 + i * 12, y - 11], 1.2); } line('200,508 290,519 380,510', 1.5);
	// beak and figurehead, stern lantern
	both('134,512 108,506 84,488 74,494 92,518 130,536', 0.45, 2); both('76,494 66,484 66,474 76,474 84,486', 0.3, 2);
	line('538,440 546,420', 2.4); both('540,420* 552,420* 556,404 546,396 538,404', 0.24, 2); line('546,396 546,390', 2);
	// shrouds with their steps
	for (const [x, y, b] of [[320, 350, 514], [207, 370, 508], [435, 344, 482]]) at(x, y, 1, (b - y) / 100, 0, () => { for (let i = 0; i < 4; i++) line([3, 0, 14 + i * 14, 100], 1.1, 0.8); for (let i = 1; i < 8; i++) line([3 + 1.4 * i, i * 12.5, 3 + 6.6 * i, i * 12.5 - 1], 0.9, 0.7); });
	flag(318, 44, 92, 1, 11); flag(205, 108, 66, 2, 8); flag(434, 146, 60, 1, 8);
	// the big flag at the stern
	line('552,444 566,390 572,352', 2.4);
	flag(571, 352, 64, 1, 18); flag(569, 364, 64, 0, 18, 0.03); flag(566, 376, 62, 0, 18, 0.62);
}

// A row of curling waves. The crests roll to the left, and the row runs out into thin strokes toward the text
const CREST = [0.02, -0.04, 0.16, -0.14, 0.25, -0.38, 0.22, -0.6, 0.12, -0.58, 0.05, -0.68, 0.06, -0.86, 0.18, -1, 0.34, -0.96, 0.55, -0.62, 0.8, -0.2];
function waves(y, per, amp, speed, v, id, from) {
	const off = -((tt * speed) % (per * 400)), p = [], list = [], first = floor((from - off) / per), low = (x) => smooth(from, from + 190, x);
	for (let k = first; off + k * per < 620; k++) {
		const x = off + k * per, a = amp * (0.72 + 0.42 * hash(k + id * 17) + 0.1 * sin(tt * 1.1 + k * 2)) * low(x);
		if (a < 1.5) continue;
		list.push([x, a, k]);
		for (let j = 0; j < 22; j += 2) p.push(x + CREST[j] * per, y + CREST[j + 1] * a);
	}
	// its underside rises toward the end
	for (let x = 660; x > from; x -= 55) p.push(x, y + 3 + amp * 2 * low(x) * (0.85 + 0.15 * sin(x)));
	body(p, dark ? v + 0.55 : v);
	for (const [x, a, k] of list) {
		at(x, y, per / 100, a / 100, 0, () => {
			body('3,0 16,-12 25,-38 22,-60 31,-70 40,-46 38,-14 20,10', 0.8, 0, 0.9); body('30,-84 50,-55 78,-12 62,0 46,-30', 0.4, 0, 0.7);
			line('27,-86 46,-50 74,-4', 1.5, 0.8, 1); line('33,-66 44,-36 58,0', 1.3, 0.7, 3); line('10,16 34,10 60,20', 1.4, 0.56, 3); line('44,34 66,26 92,36', 1.3, 0.46, 3);
			line('2,-4 16,-14 25,-38 22,-60 12,-58 5,-68 6,-86 18,-100 34,-96 55,-62 80,-20 102,-2', 2.3);
		});
		// foam
		for (let j = 0; j < 5; j++) { const X = x + [0.04, 0, 0.03, 0.1, 0.17][j] * per, Y = y - [0.6, 0.74, 0.9, 1.02, 1.08][j] * a; body(oval(X, Y, a * (0.085 + 0.02 * (j % 2))), 0); line(oval(X, Y, a * 0.1).slice(4, 14), 1.1, 0.8); }
		dot(x - 0.06 * per, y - (0.5 + 0.2 * sin(tt * 2 + k)) * a, a * 0.035); dot(x - 0.02 * per, y - 0.4 * a, a * 0.03);
	}
}
function whale() {
	both('176,40 190,20 186,2 204,-14 212,4 228,-2 236,12 216,20 204,40 190,62', 0.6);
	both('2,64 0,36 22,10 62,0 108,8 150,30 180,42 194,62 150,100 40,104 8,90', 0.5);
	body('4,66 30,64 60,70 100,84 150,82 120,108 40,108 8,92', 0.08);
	at(0, 0, 1, 1, 0, () => { for (let i = 0; i < 6; i++) line([16 + i * 13, 74 + i, 30 + i * 15, 88 + i, 52 + i * 15, 98], 1.2, 0.8, 1); for (let i = 0; i < 4; i++) body([14 + i * 11, 61, 18 + i * 11, 54, 22 + i * 11, 62], 0); body(oval(56, 46, 7, 6), 0.02); });
	line('2,62 28,60 52,66 66,58', 2.4, 1, 1); dot(55, 47, 3.2, 1, 1); line('46,38 56,34 66,39', 2, 1, 1);
	both('92,70 110,76 122,98 104,100 92,86', 0.72); line('78,8 110,18 146,40', 1.5, 0.8, 1); line('92,20 120,30 148,50', 1.2, 0.6, 1);
	const s = 0.34 + 0.66 * smooth(0, 0.3, spout), l = 92 * s, z = 0.6 + s * 0.5;
	for (const d of [-1, 1]) {
		at(58, 2, d * z, l / 100, 0, () => { for (let i = 0; i < 3; i++) { const q = [0, 0, 7 + i * 5, -80 + i * 12, 20 + i * 12, -86 + i * 20, 30 + i * 15, -42 + i * 14]; line(q, 8 - i, 1, 2); line(q, 2.6 - i * 0.5, 0.86); } });
		for (let i = 0; i < 6; i++) { const k = (tt * 0.9 + i / 6) % 1; dot(58 + d * (22 + k * 34) * z, -l * (0.9 - k * k * 0.9) - i, 2.2 * s, 0, 0.8 * (1 - k)); }
	}
}
function serpent() {
	const b = sin(tt) * 4;
	// two humps of its back
	for (const [x, y, k] of [[106, 62 - b, 0.26], [160, 74 + b, 0.19]]) at(x, y, k, k, 0, () => {
		const ray = (a, m) => [cos(a) * m, sin(a) * m];
		for (let i = 0; i < 5; i++) { const a = PI + 0.5 + i * 0.52; body([...ray(a - 0.22, 100), ...ray(a, 134), ...ray(a + 0.22, 100)], 0.56, 1); }
		both('-100,170 -100,0 -70,-72 0,-100 70,-72 100,0 100,170 45,170 42,0 0,-40 -42,0 -45,170', 0.5);
		for (let i = 0; i < 6; i++) { const a = PI + 0.3 + i * 0.5; line([...ray(a, 92), ...ray(a + 0.14, 70), ...ray(a, 50)], 1.2, 0.8, 1); }
	});
	at(0, b, 1, 1, 0, () => { line('190,78 198,50 208,42', 5); both('204,44 208,28 222,26 216,38 224,50', 0.5, 1); });
	// neck and head
	at(0, 0, 1, 1, 0, () => {
		for (let i = 0; i < 5; i++) body([58 + i * 3, 2 + i * 14, 76 + i * 2, -6 + i * 15, 62 + i * 3, 14 + i * 14], 0.56, 1);
		both('26,112 34,54 30,30 22,12 30,-4 50,-6 62,8 66,40 64,112', 0.5); body('28,110 36,54 32,30 26,14 34,20 42,34 44,60 40,110', 0.08);
		for (let i = 0; i < 6; i++) line([31 + (i > 1 ? 2 : 0), 28 + i * 10, 38, 30 + i * 10, 44, 28 + i * 10], 1.2, 0.8, 1);
	});
	at(0, b, 1, 1, 0, () => {
		both('40,-16 20,-24 0,-14 -14,-12 -16,-4 0,0 16,0 -6,8 -8,14 14,16 34,14 52,4', 0.5);
		for (let i = 0; i < 3; i++) body([-8 + i * 9, -2, -5 + i * 9, 5, -2 + i * 9, -1], 0);
		body('22,-18 27,-12 22,-7 17,-12', 0.24, 2); dot(21, -12, 2.3, 1, 1); line('14,-19 23,-21 31,-16', 2, 1, 1); dot(-10, -9, 1.5, 1);
		both('36,-14 42,-34 54,-38 50,-24 66,-24 54,-10', 0.5, 1); line('-4,6 -18,6 -26,1', 2, 1, 0, 1); line('-18,6 -27,10', 1.6, 1, 0, 1);
	});
}

// Behind the ship: what never moves
function sky() {
	if (dark) { both('86,74 64,82 56,106 68,130 94,134 78,120 74,98', 0.14, 2, 1.8); for (let i = 0; i < 16; i++) { const x = 24 + hash(i) * 560, y = 24 + hash(i + 40) * 300; at(x, y, 1, 1, 0, () => { line('-5,0 5,0', 1.4, 0.7); line('0,-5 0,5', 1.4, 0.7); }); } }
	else {
		at(0, 0, 1, 1, 0, () => { for (let i = 0; i < 16; i++) { const a = i * PI / 8, r = i % 2 ? 50 : 60; body([86 + cos(a - 0.12) * 34, 100 + sin(a - 0.12) * 34, 86 + cos(a) * r, 100 + sin(a) * r, 86 + cos(a + 0.12) * 34, 100 + sin(a + 0.12) * 34], 0.36, 2); } both(oval(86, 100, 30), 0.24, 2, 1.8); });
		line('74,94 79,91 84,94', 1.6); line('90,94 95,91 99,94', 1.6); line('76,108 87,116 98,107', 1.8); line('87,96 85,104 89,105', 1.2);
	}
	cloud(508, 86, 1.25); cloud(74, 262, 0.9); cloud(548, 232, 0.8);
	gull(120, 190, 1); gull(146, 176, 0.8); gull(520, 168, 0.9); gull(548, 178, 0.7);
	// far coast and far ship
	wash('20,556 60,544 96,536 130,547 190,554 110,560', 0.3); wash('500,556 560,540 620,534 620,560', 0.3);
	put(62, 546, 0.42, 0, () => { line('0,0 0,-60', 3); line('-22,0 -22,-46', 3); line('20,0 20,-44', 3); at(0, 0, 1, 1, 0, () => { for (const [x, y, k] of [[0, -58, 1], [0, -32, 1.3], [-22, -44, 0.8], [-22, -24, 1], [20, -42, 0.8], [20, -22, 1]]) both([x - 10 * k, y, x + 10 * k, y, x + 9 * k, y + 20, x - 13 * k, y + 20], 0.1); }); both('-44,-4* 38,-6* 30,10 -34,10', 0.75); });
	for (let i = 0; i < 9; i++) { const x = 24 + i * 66, y = 562 + (i % 3) * 5; at(x, y, 1, 1, 0, () => { line('0,0 30,-3 64,1', 1.5, 0.5); }); }
}

// The windmill, 600 x 600: what never moves
function house(x, y, a) {
	const e = y - a * 1.3, n = a > 46 ? 3 : 2;
	for (let i = 0; i < n * 2; i++) { const X = x + a * (i % n + 0.5) / n - 4.5, Y = e + 6 + floor(i / n) * 25; if (hash(x + i) < (dark ? 0.6 : 0.3)) at(X, Y, 1, 1, 0, () => { body(box(0, 0, 9, 13), 0.3, 2); line('0,6 9,6', 0.8, 0.8, 1); }); else at(X, Y, 1, 1, 0, () => { body(box(0, 0, 9, 13), 0.8); }); }
	at(x + a / 2 - 4, e - a * 0.3, 1, 1, 0, () => { body(box(0, 0, 8, 11), 0.8); });
}
function branch(x, y, a, l, t, d) {
	const X = x + cos(a) * l, Y = y + sin(a) * l, b = a + (rnd() - 0.5) * 0.5;
	line([x, y, (x + X) / 2 + (rnd() - 0.5) * l * 0.2, (y + Y) / 2, X, Y], t, 0.95);
	if (d < 1) return;
	for (const s of [-1, 1]) branch(X, Y, b + s * (0.3 + rnd() * 0.3), l * (0.66 + rnd() * 0.16), t * 0.64, d - 1);
	if (rnd() < 0.5) branch((x + X) / 2, (y + Y) / 2, a + (rnd() < 0.5 ? -0.7 : 0.7), l * 0.5, t * 0.5, d - 2);
}
function town() {
	cloud(190, 62, 1.1); cloud(516, 70, 0.95); cloud(64, 130, 0.7);
	gull(250, 128, 1); gull(276, 118, 0.8);
	// far bank
	wash('6,440 90,420 220,426 330,418 480,424 560,428 592,438 480,446 100,448', 0.3);
	for (let i = 0; i < 7; i++) { const x = 486 + i * 14, r = 7 + hash(i) * 7; line([x, 426, x, 410 - r], 1.6, 0.7); wash(oval(x, 404 - r, r * 0.8, r * 1.4), 0.36); }
	// church
	both('112,420* 112,300* 142,300* 142,420*', 0.24); both('108,300* 127,210* 146,300*', 0.66, 1); line('127,212 127,192', 2); line('121,199 133,199', 1.8); at(0, 0, 1, 1, 0, () => { both(oval(127, 324, 8), 0.04, 0, 1.3); }); line('127,324 127,318', 1.3); body('121,350 127,340 133,350 133,368 121,368', 0.8);
}
function houses() {
	// three kinds of gable: stepped, curved and pointed
	at(66, 430, 0.48, 0.48, 0, () => { both('0,0* 0,-130* 0,-148* 13,-148* 13,-167* 25,-167* 25,-186* 75,-186* 75,-167* 87,-167* 87,-148* 100,-148* 100,-130* 100,0*', 0.34, 1); });
	at(236, 428, 0.5, 0.5, 0, () => { both('0,0* 0,-130* 0,-148* 13,-148* 13,-167* 25,-167* 25,-186* 75,-186* 75,-167* 87,-167* 87,-148* 100,-148* 100,-130* 100,0*', 0.08); });
	at(150, 428, 0.5, 0.5, 0, () => { both('0,0* 0,-130* 12,-155 30,-162 33,-192 50,-210 67,-192 70,-162 88,-155 100,-130* 100,0*', 0.12); });
	at(18, 432, 0.52, 0.52, 0, () => { both('0,0* 0,-130* 12,-155 30,-162 33,-192 50,-210 67,-192 70,-162 88,-155 100,-130* 100,0*', 0.3); });
	at(196, 428, 0.44, 0.44, 0, () => { both('0,0* 0,-130* 50,-192* 100,-130* 100,0*', 0.24, 2); });
	house(66, 430, 48); house(236, 428, 50); house(150, 428, 50); house(18, 432, 52); house(196, 428, 44);
	// snow on the bank, the canal's edge
	wash('4,446 120,430 300,436 440,430 560,436 594,446 420,452 240,460 90,457', 0.22); line('6,440 100,430 220,434 300,430', 2); line('4,455 120,454 260,461 420,453 592,455', 1.7);
}
function windmill() {
	body('282,446 320,424 400,414 470,424 510,446 400,456', 0.16); line('280,446 322,424 400,415 468,424 512,447', 2);
	both('352,212* 412,212* 440,426* 324,426*', 0.14); body('384,212* 412,212* 440,426* 392,426*', 0.5, 0, 0.9); body('352,212* 364,212* 346,426* 324,426*', 0.03);
	for (let i = 0; i < 11; i++) { const y = 230 + i * 18, k = (y - 212) / 214; line([352 - 28 * k, y, 382, y + 3, 412 + 28 * k, y], 1, 0.5, 1); } line('366,214 356,320 350,426', 1.2, 0.6, 1); line('394,214 402,320 408,426', 1.4, 0.7, 1);
	both('344,214* 348,188 368,168 396,168 416,188 420,214*', 0.7, 1, 2); for (let i = 0; i < 5; i++) line([356 + i * 13, 210, 360 + i * 11, 190, 370 + i * 6, 172], 1, 0.7, 1, 1);
	// its stage
	at(0, 0, 1, 1, 0, () => { body(box(306, 338, 152, 8), 0.86); }); line('306,320 382,318 458,320', 2); for (let i = 0; i < 13; i++) line([308 + i * 12.4, 320, 308 + i * 12.4, 340], 1.3); at(0, 0, 1, 1, 0, () => { for (const s of ['312,346 334,372', '332,346 340,376', '452,346 428,372', '432,346 424,376', '382,346 382,366']) line(s, 2); });
	body('368,426* 368,392 380,384 392,392 392,426*', 0.9); for (const [x, y] of [[372, 288], [371, 240], [346, 392], [412, 392]]) at(x, y, 1, 1, 0, () => { body(box(0, 0, 14, 17), 0.28, 2); line('7,0 7,17', 1.2, 0.9, 1); line('0,8 14,8', 1.2, 0.9, 1); });
	// a boat held by the ice
	put(528, 480, 0.92, 0.03, () => { line('0,-6 1,-60 0,-108', 3); line('0,-100 26,-50 42,-14', 1); line('0,-100 -30,-50 -46,-12', 1); line('2,-96 9,-60 7,-22', 8, 0.95); both('-58,-16* -20,-8 20,-8 56,-20* 48,10 -46,10', 0.6); line('-54,-9 0,-1 52,-11', 1.6, 0.9, 1); line('-50,-2 0,5 50,-3', 1.3, 0.8, 1); both('10,-9* 12,-26* 40,-26* 42,-13*', 0.3, 2); });
	// ice: long flat strokes
	for (let i = 0; i < 26; i++) { const y = 470 + i * 5 + hash(i) * 4, l = 40 + hash(i + 3) * 120, x = 8 + hash(i + 9) * (570 - l); line([x, y, x + l / 2, y - 2 + hash(i + 5) * 3, x + l, y], 1.3 + hash(i) * 1.4, 0.26 + 0.2 * hash(i + 2)); }
	wash('330,470 420,464 470,474 440,540 380,560 340,520', 0.14);
}
function bank() {
	body('2,580 60,556 130,566 190,584 300,590 420,586 520,572 590,568 560,592 300,606 60,602', 1.2); line('2,580 60,556 130,566 190,584 300,590 420,586 520,572 592,567', 2.4);
	wash('6,584 90,574 170,592 320,599 480,592 588,572 540,598 300,604 60,600', 0.36);
	seed = 77; branch(44, 572, -1.5, 96, 11, 5); line('28,576 40,560 42,520', 6); line('64,574 50,560 48,530', 5);
	for (let i = 0; i < 9; i++) { const x = 490 + i * 10, l = 40 + hash(i) * 40; line([x, 580, x + 3, 580 - l * 0.6, x + 6 * (hash(i + 4) - 0.3) * 3, 580 - l], 1.8); if (i % 2) body(oval(x + 5, 574 - l, 3, 9), 0.8, 1); }
	for (const x of [120, 170, 240, 330, 430]) grass(x, 586);
}
function wings(a) {
	line('382,196 372,192', 8);
	for (let i = 0; i < 4; i++) put(376, 196, 1, a + i * PI / 2, () => {
		body('4,26* 30,26* 32,172* 4,172*', 0.1, 0, 0.9); body('4,26* 12,26* 12,172* 4,172*', 0.4, 0, 0.7);
		at(0, 0, 1, 1, 0, () => { for (let j = 0; j < 10; j++) line([-7, 30 + j * 15.6, 31, 30 + j * 15.6], 1.2, 0.86, 4); line('17,26 18,173', 1.1, 0.8, 4); }); line('30,26 32,100 32,173', 1.5); line('-7,28 -7,172', 1.2);
		line('0,0 1,90 0,178', 5, 1);
	});
	both(oval(376, 196, 8), 0.4, 2, 2);
}
// Skaters go to and fro over the ice, each at its own pace
function skaters() {
	for (let i = 0; i < SKATERS; i++) {
		const u = (tt * (0.016 + 0.006 * hash(i + 2)) + hash(i * 3 + 1)) % 1, back = u > 0.5, k = back ? 2 - u * 2 : u * 2, e = k * k * (3 - 2 * k);
		G.globalAlpha = smooth(0, 0.03, min(u, abs(u - 0.5), 1 - u));
		put(70 + 430 * e, 482 + i * 17 + sin(tt * 0.5 + i) * 3, 0.84 + i * 0.13, 0, () => { line('-12,3 0,5 12,3', 2, 0.35); person(tt * 2.6 + i * 2, [1, 0, 2][i % 3], 0.5, i % 2 < 1, 1, 0.2); }, back ? -1 : 1);
		G.globalAlpha = 1;
	}
}

/* ── The wall ── */
const colX = () => column ? column.x : w / 2;
// Half the width of the text. A wide chat is said to be narrower than it is, by this formula; then the text may reach from edge to edge
function textHalf() {
	if (!column) return min(464, w * 0.36);
	const room = min(column.x - column.left, column.right - column.x);
	return abs(column.width - 2 * ((room - max(56, (column.right - column.left) * 0.08)) / 1.2 - 56)) < 2 || column.width === 320 ? room - 26 : column.width / 2;
}
// How much of the large pictures shows: all of it beside the text, little behind it
function shows(x) {
	const narrow = calmHalf > 480 || w < 700, d = abs(x - calmX) - calmHalf - (narrow && x < calmX ? T * 0.9 : 0);
	return 1 - (CALM_CHAT ? TEXT_CALM : 0) * (1 - smooth(-2.4 * T, 0.3 * T, d) * (w < 700 ? 0.3 : 1));
}
// Where the text is, the large pictures fade, the small ones go, and the joints get fainter. Nothing is painted again for it
function calm(now) {
	const x0 = colX(), half = textHalf(), g = glaze.getContext('2d'), s = T * dpr;
	moving = true;
	if (now) { calmX = x0; calmHalf = half; ease(); }
	g.clearRect(0, 0, glaze.width, glaze.height);
	for (const t of tiles) {
		const d = abs(t.x + T / 2 - x0) - half;
		t.text = d < 0;
		g.globalAlpha = 0.3 + 0.7 * smooth(-1.5 * T, 1.2 * T, d);
		g.drawImage(master, t.x * dpr, t.y * dpr, s, s, t.x * dpr, t.y * dpr, s, s);
	}
}
// The calm area glides to its new place
function ease() {
	const dx = colX() - calmX, dh = textHalf() - calmHalf, lo = column ? column.left : 0, hi = column ? column.right : w;
	moving = abs(dx) + abs(dh) > 1;
	calmX += moving ? dx * 0.4 : dx; calmHalf += moving ? dh * 0.4 : dh;
	mask = L.createLinearGradient(0, 0, w * dpr, 0);
	for (let i = 0; i <= 64; i++) mask.addColorStop(i / 64, css(ground, 1 - shows(i / 64 * w)));
	for (const t of tiles) {
		const a = t.a;
		// the tabs and buttons along the top edge keep plain tiles behind them
		t.a = t.part ? 1 : t.r === 0 && gy > -T * 0.5 && (t.x < lo + 190 || t.x > hi - T * 1.2) || (t.r === rows - 1 && calmHalf > 464 && t.x > hi - T * 1.2) ? 0 : smooth(0.5, 0.9, shows(t.x + T / 2));
		if (a !== t.a) t.moved = true;
	}
}

function mixPaints() {
	const c = FOLLOW_THEME && theme && theme.colors, white = dark ? [246, 250, 255] : [253, 254, 253], deep = [6, 16, 60];
	ground = dark ? rgb(c ? c.background : '#18243f') : mix(rgb(c ? c.background : '#f7f9f9'), [214, 226, 236], 0.22);
	const three = c ? [c.accent, c.accent2, c.accent3].map(rgb) : [COLOR_COBALT, COLOR_PURPLE, COLOR_YELLOW].map((k) => dark ? mix(rgb(k), white, 0.5) : rgb(k));
	const pale = [[196, 218, 248], [232, 214, 236], [255, 238, 176]];
	if (!dark) three[2] = mix(three[2], [240, 170, 30], 0.55);
	paints = three.map((k, i) => dark ? [mix(k, white, 0.84), mix(k, white, 0.4), mix(k, ground, 0.08), mix(k, mix(ground, [30, 60, 160], 0.4), 0.56), mix(k, ground, 0.82)] : [white, mix(pale[i], k, 0.14), mix(pale[i], k, 0.62), k, mix(k, deep, 0.5)]);
	inkOn = three.map((k) => dark ? mix(k, white, 0.5) : mix(k, deep, 0.42));
	inkIn = three.map((k) => dark ? mix(mix(k, ground, 0.8), [10, 24, 80], 0.4) : mix(k, deep, 0.5));
}
// Brush on a surface, in units of 1/100 tile, from a corner
function begin(g, x, y) { G = g; G.setTransform(dpr * T / 100, 0, 0, dpr * T / 100, dpr * x, dpr * y); G.globalAlpha = 1; G.lineCap = G.lineJoin = 'round'; strokes = 1e9; }

// What lies over the paint on one tile: thin places in the glaze, joints, edges, cracks and chips
function overTile(z, t) {
	const { x, y } = t, e = T * 0.012 + 0.6, painted = t.part || t.motif !== undefined;
	if (painted) for (let i = 0; i < 3; i++) {
		const px = x + rnd() * T, py = y + rnd() * T, pr = T * (0.14 + rnd() * 0.3), m = z.createRadialGradient(px, py, 0, px, py, pr);
		z.fillStyle = stops(m, [[0, ground, (dark ? 0.1 : 0.24) * rnd()], [1, ground, 0]]); z.fillRect(x, y, T, T);
	}
	const q = [0, 0, 1, 0, 1, 1, 0, 1].map((k, i) => (i % 2 ? y : x) + (k ? T - e : e) + (rnd() - 0.5) * e * 1.5 * UNEVEN), s = T * 0.03;
	const edge = () => { z.moveTo(q[0] + s, q[1]); for (let i = 2; i < 10; i += 2) z.arcTo(q[i % 8], q[i % 8 + 1], q[(i + 2) % 8], q[(i + 2) % 8 + 1], s); z.closePath(); };
	z.beginPath(); z.rect(x - 0.5, y - 0.5, T + 1, T + 1); edge(); z.fillStyle = css(dark ? [7, 12, 26] : [176, 180, 178], JOINTS * 0.85); z.fill('evenodd');
	// light catches the upper edge, the lower one lies in shade
	z.lineWidth = max(1, T * 0.013);
	for (const [i, d, c, k] of dark ? [[6, 1.5, [150, 186, 250], 0.26], [2, -1.5, [0, 3, 14], 0.5]] : [[6, 1.5, WHITE, 0.95], [2, -1.5, [96, 116, 150], 0.3]]) { z.beginPath(); z.moveTo(q[i] + d, q[i + 1] - d * 2); z.lineTo(q[(i + 2) % 8] + d, q[(i + 3) % 8] + d); z.lineTo(q[(i + 4) % 8] - d * 2, q[(i + 5) % 8] + d); z.strokeStyle = css(c, JOINTS * k); z.stroke(); }
	if (rnd() < (painted ? CRACKLE : CRACKLE * 0.3)) {
		z.save(); z.beginPath(); edge(); z.clip(); z.beginPath();
		const crack = (X, Y, a, n) => { z.moveTo(X, Y); for (let i = 0; i < n; i++) { a += (rnd() - 0.5) * 1.1; X += cos(a) * T * 0.07; Y += sin(a) * T * 0.07; z.lineTo(X, Y); if (rnd() < 0.24 && n > 3) { crack(X, Y, a + (rnd() < 0.5 ? 1.3 : -1.3), n - 3); z.moveTo(X, Y); } } };
		for (let i = 0; i < 4; i++) { const k = floor(rnd() * 4), u = rnd() * T; crack(x + [u, T, u, 0][k], y + [0, u, T, u][k], PI / 2 * (k + 1), 11); }
		z.lineWidth = 0.8; z.strokeStyle = css(dark ? [168, 196, 240] : [92, 84, 84], dark ? 0.13 : 0.2); z.stroke(); z.restore();
	}
	if (painted && rnd() < 0.12) {  // a chipped corner shows the clay
		const i = floor(rnd() * 4) * 2, X = q[i], Y = q[i + 1], dx = X < x + T / 2 ? 1 : -1, dy = Y < y + T / 2 ? 1 : -1, r = T * (0.07 + rnd() * 0.08);
		const chip = (k, c, a) => { z.fillStyle = css(c, a); z.beginPath(); z.moveTo(X, Y); for (const [u, v] of [[1.3, 0], [0.9, 0.35], [0.55, 0.5], [0.3, 1.1], [0, 1.2]]) z.lineTo(X + dx * r * u * k, Y + dy * r * v * k); z.fill(); };
		chip(1.14, paints[0][0], 0.9); chip(1, dark ? [92, 62, 58] : [205, 158, 122], 1);
	}
}

// Everything that stands still. Each `yield` is a place to stop until the next frame
function* make() {
	mixPaints();
	seed = 4711;
	T = w < 700 ? w / 6 : clamp(h / 10, 74, 150);
	cols = ceil(w / T); rows = max(10, ceil(h / T - 0.02)); gx = w - cols * T; gy = h - rows * T;
	const W = w * dpr, H = h * dpr, c0 = gx < -T * 0.1 ? 1 : 0;
	wall = surface(W, H); master = surface(W, H); glaze = surface(W, H); live = surface(W, H); L = live.getContext('2d');
	pic = surface(6 * T * dpr, 8 * T * dpr); P = pic.getContext('2d'); small = surface(pic.width / 5, pic.height / 5); Q = small.getContext('2d');
	const g = wall.getContext('2d'), z = master.getContext('2d');
	g.scale(dpr, dpr); z.scale(dpr, dpr);
	ship = { c: cols - 6, r: rows - 9, cw: 6, rh: 8, parts: [sky] };
	mill = cols >= 13 ? { c: c0, r: rows - 7, cw: 6, rh: 6, parts: [town, houses, windmill, bank] } : null;
	// The paint is never even: streaks of the brush and grains of cobalt
	const even = surface(256, 256), o = even.getContext('2d');
	for (let i = 0; i < 260; i++) { const x = rnd() * 256, y = rnd() * 256, l = 14 + rnd() * 60, thin = i % 3; o.strokeStyle = css(paints[0][thin && !dark || !thin && dark ? 0 : 3], 0.05 + rnd() * (thin ? 0.2 : 0.1)); o.lineWidth = 1 + rnd() * 6; o.beginPath(); o.moveTo(x, y); o.quadraticCurveTo(x + l / 2, y - 6 + rnd() * 8, x + l, y + rnd() * 6 - 3); o.stroke(); }
	grain = o.createPattern(even, 'repeat');
	const inside = (p, c, r) => p && c >= p.c && c < p.c + p.cw && r >= p.r && r < p.r + p.rh;
	tiles = []; singles = []; empty = []; fresh = [];
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const x = gx + c * T, y = gy + r * T, j = UNEVEN * T / 100, t = { c, r, x, y, ox: (rnd() - 0.5) * 2.6 * j, oy: (rnd() - 0.5) * 2.6 * j, k: 0.86 + rnd() * 0.14, tx: (rnd() - 0.5) * 16 * j, ty: (rnd() - 0.5) * 12 * j, part: inside(ship, c, r) || inside(mill, c, r) };
			tiles.push(t);
			// its own shade of white, a little lighter where the glaze lies thick
			const s = (rnd() - 0.5) * (dark ? 9 : 8), q = (rnd() - 0.5) * 5;
			g.fillStyle = css([ground[0] + s + q, ground[1] + s, ground[2] + s - q]); g.fillRect(x, y, T + 1, T + 1);
			const m = g.createRadialGradient(x + T * (0.3 + rnd() * 0.4), y + T * (0.3 + rnd() * 0.3), T * 0.1, x + T / 2, y + T / 2, T * 0.8);
			g.fillStyle = stops(m, dark ? [[0, [120, 160, 230], 0.06], [1, [0, 4, 20], 0.2]] : [[0, WHITE, 0.4], [1, [150, 172, 200], 0.1]]); g.fillRect(x, y, T + 1, T + 1);
			if (!t.part && c >= c0 && abs(x + T / 2 - w / 2) > min(464, w * 0.36) + T * 0.3) {
				const k = (c * 5 + r * 3) % 7;
				if (k === 2 || k === 5 || (r === 0 && k === 0)) empty.push(t); else { t.motif = [1, 0, 3, 4, 2, 8, 1, 7, 6, 5, 0, 2, 1][singles.length % 13]; singles.push(t); }
			}
		}
		yield;
	}
	for (let i = 0; i < tiles.length; i++) { overTile(z, tiles[i]); if (i % 6 === 5) yield; }

	// The window that mirrors in the glaze: two by three panes, seen from aside
	win = surface(T * 4, T * 5.4); let v = win.getContext('2d');
	v.setTransform(1, 0.16, -0.22, 1, T * 1.1, T * 0.1);
	for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const X = i * T * 1.34, Y = j * T * 1.46; v.fillStyle = stops(v.createLinearGradient(X, Y, X + T, Y + T * 1.3), [[0, WHITE, 0.95], [1, WHITE, 0.5]]); v.shadowColor = '#fff'; v.shadowBlur = T * 0.09; v.fillRect(X + T * 0.1, Y + T * 0.1, T * 1.2, T * 1.3); }
	// A shine on one tile
	shine = surface(T, T); v = shine.getContext('2d'); v.fillStyle = stops(v.createLinearGradient(0, 0, T, T), [[0, WHITE, 0.1], [0.5, WHITE, 1], [0.64, WHITE, 0.3], [1, WHITE, 0]]); v.fillRect(0, 0, T, T);
	yield;
	// The candle: warm light from the left, and its flame once in every tile that faces it
	glow = null;
	if (dark && CANDLE > 0) {
		const R = T * 8, cy = h * 0.64; glow = surface(R, h); v = glow.getContext('2d');
		for (let i = 0; i < tiles.length; i++) {
			if (i % 20 === 19) yield;
			const t = tiles[i], X = t.x, cx = -T * 0.4 + t.tx * 2, yy = cy + t.ty * 4, d = sqrt((X + T / 2) ** 2 + ((t.y + T / 2 - cy) * 1.1) ** 2) / R;
			if (d > 1.1) continue;
			const e = T * 0.022; v.save(); v.beginPath(); v.rect(X + e, t.y + e, T - e * 2, T - e * 2); v.clip();
			v.fillStyle = stops(v.createRadialGradient(cx, yy, 0, cx, yy, R), [[0, [255, 138, 30], 0.62], [0.3, [240, 92, 16], 0.34], [0.65, [200, 52, 20], 0.12], [1, [170, 30, 30], 0]]); v.fillRect(X, t.y, T, T);
			const s = T * 0.27 * (1 - d * 0.5), k = min(1, max(0, 0.9 - d) * 1.5);
			v.translate(X + T * 0.34 + t.tx * 1.4, t.y + T * (0.5 + clamp((cy - t.y - T / 2) / h, -0.3, 0.3)) + t.ty * 1.2); v.scale(0.36, 1); v.fillStyle = stops(v.createRadialGradient(0, s * 0.3, 0, 0, 0, s), [[0, [255, 236, 180], k], [0.3, [255, 180, 84], k * 0.7], [1, [255, 120, 40], 0]]); v.beginPath(); v.arc(0, 0, s, 0, 7); v.fill(); v.restore();
		}
	}
	// The still parts of the two large pictures
	for (const p of [ship, mill]) if (p) {
		p.rear = surface(p.cw * T * dpr, p.rh * T * dpr); p.front = surface(p.rear.width, p.rear.height);
		for (const draw of p.parts) { begin((draw === bank ? p.front : p.rear).getContext('2d'), 0, 0); draw(); yield; }
	}
	calm(1); yield;
	tt = floor(time * PICTURES) / PICTURES;
	lay(ship); yield;
	if (mill) lay(mill);
	yield;
	for (const t of singles) { single(t, t.motif, 1e9, t.a); yield; }
}
function build() {
	if (ready) { old = surface(canvas.width, canvas.height); old.getContext('2d').drawImage(canvas, 0, 0); }
	ready = false;
	job = make();
}

// A large picture, painted whole and then laid on the wall tile by tile, each a little off and fired a little differently
function lay(p) {
	P.setTransform(1, 0, 0, 1, 0, 0); P.globalAlpha = 1; P.clearRect(0, 0, pic.width, pic.height); P.drawImage(p.rear, 0, 0);
	begin(P, 0, 0);
	if (p === ship) {
		waves(590, 86, 24, 4, 0.14, 1, 40);
		const roll = sin(tt * 0.62) * 0.022, up = sin(tt * 0.8 + 1) * 4;
		put(320, 600 + up, 1, roll, () => { G.translate(-320, -600); greatShip(); });
		waves(640, 118, 42, 7, 0.18, 2, 30);
		put(62, 604 + sin(tt * 0.5) * 5, 1, 0, serpent);
		put(338, 602 + sin(tt * 0.55 + 2) * 5, 1.1, sin(tt * 0.5) * 0.03, whale);
		waves(714, 150, 50, 10, 0.22, 3, 4); waves(778, 190, 60, 14, 0.28, 4, 24);
	} else { skaters(); wings(turn); }
	P.setTransform(1, 0, 0, 1, 0, 0); P.drawImage(p.front, 0, 0);
	Q.clearRect(0, 0, small.width, small.height); Q.drawImage(pic, 0, 0, small.width, small.height);
	const s = T * dpr;
	L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect((gx + p.c * T) * dpr - 1, (gy + p.r * T) * dpr - 1, p.cw * s + 2, p.rh * s + 2);
	for (const t of tiles) {
		if (t.c < p.c || t.c >= p.c + p.cw || t.r < p.r || t.r >= p.r + p.rh) continue;
		const X = (t.c - p.c) * s, Y = (t.r - p.r) * s, a = min(1, (1 - (1 - t.k) * 0.9) * PAINT);
		// the paint has bled a little into the glaze
		L.globalAlpha = a * 0.5; L.drawImage(small, X / 5, Y / 5, s / 5, s / 5, t.x * dpr, t.y * dpr, s, s);
		L.globalAlpha = a; L.drawImage(pic, max(0, X + t.ox * dpr), max(0, Y + t.oy * dpr), s, s, t.x * dpr, t.y * dpr, s, s);
	}
	L.globalAlpha = 1; L.globalCompositeOperation = 'destination-out'; L.fillStyle = mask;
	L.fillRect((gx + p.c * T) * dpr - 1, (gy + p.r * T) * dpr - 1, p.cw * s + 2, p.rh * s + 2);
	L.globalCompositeOperation = 'source-over';
}
function single(t, motif, count, alpha) {
	L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(t.x * dpr, t.y * dpr, T * dpr, T * dpr);
	if (alpha < 0.02) return;
	begin(L, t.x, t.y); L.save(); L.beginPath(); L.rect(0, 0, 100, 100); L.clip(); L.globalAlpha = t.k * alpha * min(1, PAINT);
	strokes = count; corners((t.c + t.r) % 2); if (hash(t.c * 3 + t.r) > 0.5) { G.translate(100, 0); G.scale(-1, 1); } MOTIFS[motif](t.hop || 0);
	L.restore(); strokes = 1e9;
}

/* ── Time ── */
function paintNew(dt) {
	if (state === 'writing' && empty.length) {
		owed = min(60, owed + dt * 5);
		let f = fresh[fresh.length - 1];
		if (!f || f.n > 90) {
			// The next empty tile beside the text. When none is left, the oldest picture goes
			const free = empty.filter((t) => t.a > 0.6 && !fresh.some((q) => q.t === t));
			if (free.length) fresh.push(f = { t: free[(fresh.length * 5) % free.length], m: (5 + fresh.length * 4) % 9, n: 0, a: 1 });
			else { if (fresh[0]) fresh[0].go = true; f = null; }
		}
		if (f) { const s = min(owed, dt * 26); f.n += s; owed -= s; }
		rest = NEW_PICTURES;
	} else if (fresh.length) {
		// finish the picture that was begun, then let them stay a while
		const f = fresh[fresh.length - 1]; if (f.n <= 90) f.n += dt * 24;
		rest -= dt;
	}
	for (let i = fresh.length - 1; i >= 0; i--) {
		const f = fresh[i];
		if (f.go || rest <= 0) f.a -= dt / (4 + i * 1.5);
		if (!f.dry || f.a < 1) { single(f.t, f.m, f.n, f.a * f.t.a); f.dry = f.n > 90; }
		if (f.a <= 0) fresh.splice(i, 1);
	}
}

let DB = 0; const DBG = (j) => { const a = performance.now(), v = j.next(), b = performance.now() - a; if (b > DB) { DB = b; } if (v.done) console.error('longest', DB.toFixed(1)); return v; };
function frame(now) {
	requestAnimationFrame(frame);
	if (job) {
		const from = performance.now();
		while (job && performance.now() - from < (old ? 10 : 50)) if (DBG(job).done) { job = null; ready = true; fade = 1; calm(); lastTick = floor(time * PICTURES); }
		if (old && !ready) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(old, 0, 0, canvas.width, canvas.height); }
		last = now;
		return;
	}
	if (!ready || now - held < (gleam >= 0 || fade > 0 ? 15 : 60)) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0, slow = reduced ? 0.15 : SPEED;
	last = now;
	time = (time + dt * slow) % 36000;
	turn = (turn + dt * slow * MILL_SPEED * 0.34) % (PI * 2);
	think += ((state === 'thinking' && !reduced ? 1 : 0) - think) * min(1, dt * 2.5);
	spoutAt -= dt;
	if (spoutAt < 0 && !reduced) { spoutAt = 45; spout = 1; }
	spout = max(state === 'writing' && !reduced ? 0.15 : 0, spout - dt / 6);
	// The paintings move in pictures, as a flip book does. The large ones take turns
	const tick = floor(time * PICTURES);
	if (tick !== lastTick) {
		lastTick = tick; tt = tick / PICTURES;
		if (moving) ease();
		lay(tick & 1 && mill ? mill : ship);
		singles.forEach((t, i) => {
			const bird = t.motif === 1;
			if (t.moved || (t.a > 0.02 && t.motif && ((bird && think > 0.02) || (i + tick) % 4 === 0))) { t.hop = bird ? think * (0.75 + 0.25 * (i % 2)) : 0; const k = tt; tt += i * 1.37; single(t, t.motif, 1e9, t.a); tt = k; t.moved = false; }
		});
	}
	paintNew(dt);

	ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.drawImage(wall, 0, 0); ctx.drawImage(live, 0, 0); ctx.drawImage(glaze, 0, 0);
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	if (dark) ctx.globalCompositeOperation = 'lighter';
	// The window wanders with the day; every tile mirrors it at its own angle
	const wx = w * (0.5 + 0.44 * sin(time * 0.021 + 2.1)) - T * 2, wy = h * (0.3 + 0.16 * sin(time * 0.017)) - T * 1.6, e = T * 0.02, s = T - e * 2;
	{
		ctx.globalAlpha = REFLECTION * (dark ? 0.09 : 0.62);
		for (const t of tiles) {
			const X = t.x - wx + t.tx + e, Y = t.y - wy + t.ty + e;
			if (X > -T && Y > -T && X < T * 4 && Y < T * 5.4) ctx.drawImage(win, X, Y, s, s, t.x + e, t.y + e, s, s);
		}
	}
	if (glow) { ctx.globalAlpha = CANDLE * (w < 700 ? 0.5 : 1) * (0.86 + (reduced ? 0 : 0.07 * sin(time * 2.3) + 0.05 * sin(time * 5.1 + 1))); ctx.drawImage(glow, 0, 0, glow.width, h); }
	if (gleam >= 0) {
		gleam += dt / 2.8;
		const front = -0.3 + gleam * 1.6;
		for (const t of tiles) {
			const d = (t.x / w * 0.8 + t.y / h * 0.3 + t.tx * 0.002 - front) / 0.13, a = Math.exp(-d * d) * (dark ? 0.2 : 0.85) * (t.text ? 0.5 : 1);
			if (a > 0.01) { ctx.globalAlpha = a; ctx.drawImage(shine, t.x + e, t.y + e, s, s); }
		}
		if (gleam > 1.1) gleam = -1;
	}
	if (fade > 0) {
		ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = smooth(0, 1, fade);
		if (old) ctx.drawImage(old, 0, 0, w, h); else { ctx.fillStyle = css(ground); ctx.fillRect(0, 0, w, h); }
		fade -= dt / 0.5;
		if (fade <= 0) old = null;
	}
}

function size(d) {
	build();
	w = d.width; h = d.height;
	dpr = clamp(min(2, d.dpr || 1, sqrt(7e6 / (w * h))), 1, 2);
	canvas.width = ceil(w * dpr); canvas.height = ceil(h * dpr);
	if (old) ctx.drawImage(old, 0, 0, canvas.width, canvas.height);
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas; ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion; column = d.column || null; theme = d.theme || null; dark = !theme || theme.dark !== false;
			size(d);
			requestAnimationFrame(frame);
			break;
		case 'resize': if (ctx) size(d); break;
		case 'theme': theme = d; dark = d.dark !== false; build(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'layout': column = d.column || null; if (ready) calm(); break;
		case 'activity':
			if (state !== 'idle' && d.ended === 'done' && !reduced) { gleam = 0; spout = 1; }
			state = d.state;
			if (state === 'writing') owed = min(60, owed + d.chars * 0.25);
			break;
	}
};
