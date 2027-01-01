/**
 * Title: Sun and Moon
 * Description: A celestial chart, engraved and gilded. The moon wakes while the AI thinks, a comet circles while it writes, and both smile when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // overall speed (0-3)
const SUN_SIZE     = 1;     // size of the sun (0.6-1.3)
const MOON_SIZE    = 1;     // size of the moon (0.6-1.3)
const BREATH       = 1;     // breathing of the rays (0-3)
const SHINE        = 0.8;   // wandering light (0-1)
const GLINT_EVERY  = 16;    // seconds between glints; 0 for none (0-120)
const BLINK_EVERY  = 38;    // seconds between blinks; 0 for none (0-300)
const ENGRAVING    = 1;     // strength of the hatching (0-1.5)
const RINGS        = 0.85;  // strength of the rings (0-1)
const STARS        = 1;     // how many stars (0-2)
const CLOUDS       = 1;     // height of the clouds (0.5-1.6)
const ANIMALS      = 0.8;   // strength of the animals (0-1)
const TEXT_CALM    = 0.94;  // calm behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the gold from the theme
const COLOR_GOLD   = '#f2c566';  // gold, without the theme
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

const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, min, max, sqrt, floor, round, hypot, atan2, pow, exp, ceil, random } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), fract = (v) => v - floor(v);
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const hex = (s) => { const n = parseInt(s.slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sheet = (W, H) => new OffscreenCanvas(max(1, round(W)), max(1, round(H)));
const floats = (n) => new Float32Array(n);
const pen = (s) => s.getContext('2d');
// Chance from a fixed table, 64 numbers wide, that repeats without a seam
const dice = seeded(99), TABLE = floats(4096).map(dice), hash = (x, y) => TABLE[(x & 63) + (y & 63) * 64];
const noise = (x, y) => {
	const a = floor(x), b = floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
	const p = hash(a, b), q = hash(a, b + 1);
	return (p + (hash(a + 1, b) - p) * s) * (1 - t) + (q + (hash(a + 1, b + 1) - q) * s) * t;
};
// A soft bump: `h` high, as wide as rx and ry
const bump = (x, y, cx, cy, rx, ry, h) => { const a = (x - cx) / rx, b = (y - cy) / ry, q = 1 - a * a - b * b; return q > 0 ? h * q * q : 0; };

let board, ctx, w = 0, h = 0, dpr = 1, col = null, look = null, night = true, reduced = false;
let S = null, job = null, old = null, fade = 0, last = 0, time = 0, moonX = 0, moonTo = 0;
let doing = 'idle', think = 0, write = 0, smile = 0, smiling = 0, burst = 9, glint = 5, blink = 9, lid = 0, spin = 0, orbit = 0, trail = 0, phase = 0, cost = 0, touch = null;

/* ── The engraver: a relief becomes metal or paper, lit and hatched along its form ── */
// What a shape says about one point: its height, how far inside it is (px), the coordinate its lines follow, and its tint
let shapes = {}, Z = 0, E = 0, U = 0, T = 0;
// Paints W x H px of `o.at`, from x0, y0, into the sheets of `o`; three more sheets hold the light from three sides
function* engrave(o, x0, y0, W, H) {
	// The relief is the same in both modes, so a whole one is kept for the next switch
	const w2 = W + 2, n = w2 * (H + 2), kept = o.key && shapes[o.key], [z, u, e, t] = kept || [floats(n), floats(n), new Int8Array(n), new Uint8Array(n)];
	for (let y = 0, i = 0; y < H + 2 && !kept; y++) {
		for (let x = 0; x < w2; x++, i++) { Z = U = T = 0; E = -2; o.at(x + x0 - 1, y + y0 - 1); z[i] = Z; u[i] = U; e[i] = clamp(E, -2, 3) * 40; t[i] = T * 255; }
		if (y % 3 === 0) yield;
	}
	if (o.key) { shapes[o.key] = [z, u, e, t]; o.key = 0; }
	const img = image(W, H), d = img.data, W2 = W >> 1, H2 = H >> 1, shine = [0, 1, 2].map(() => image(max(1, W2), max(1, H2)));
	const { ramp, ink, tint, metal } = o.pal, P = o.line, c = [0, 0, 0], tone = o.pal.shine || [255, 253, 242];
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const i = (y + 1) * w2 + x + 1, edge = e[i] / 40;
			if (edge <= -0.5) continue;
			const X = x + x0, Y = y + y0;
			const gx = (z[i + 1] - z[i - 1]) / 2, gy = (z[i + w2] - z[i - w2]) / 2;
			const rough = metal ? (noise(X * 0.07 + Y * 0.02, Y * 0.06) + noise(X * 0.33, Y * 0.3) - 1) * 0.07 : 0;
			const inv = 1 / sqrt(gx * gx + gy * gy + 1), nx = (rough - gx) * inv, ny = (rough - gy) * inv;
			let s = 0.06 + 0.92 * max(0, nx * -0.5 + ny * -0.6 + inv * 0.62);
			if (metal) s += 0.11 * sin(nx * 5 + ny * 8 + 1) + (noise(X * 0.02, Y * 0.02) - 0.5) * 0.1;
			// The lines: thin in the light, broad in the shadow, crossed in the deepest
			const ux = (u[i + 1] - u[i - 1]) / 2, uy = (u[i + w2] - u[i - w2]) / 2, g = max(0.3, hypot(ux, uy)), D = 1 - s;
			const f = abs(fract(u[i] / P) - 0.5) * 2, wide = clamp((D - (metal ? 0.24 : 0.16)) * 1.25, 0, 0.86), fine = clamp(1.6 - g * 2.4 / P, 0, 1);
			let line = clamp((wide - f) * P * 0.5 / g + 0.5, 0, 1) * fine * (wide > 0.02 ? 1 : 0);
			const v = abs(fract((X * 0.75 - Y * 0.62 + z[i] * 0.7) / P) - 0.5) * 2, deep = clamp((D - 0.56) * 1.7, 0, 0.7);
			if (deep > 0) line = max(line, clamp((deep - v) * P * 0.5 + 0.5, 0, 1));
			line *= (metal ? 0.72 : 0.85) * ENGRAVING;
			const rim = clamp(1.9 * o.q - edge, 0, 1) * (metal ? 0.8 : 0.9);
			line = clamp(max(line, rim), 0, 1);
			const k = clamp(s, 0, 1) * (ramp.length - 1), a = min(ramp.length - 2, floor(k)), m = k - a, tt = t[i] / 255;
			for (let j = 0; j < 3; j++) {
				c[j] = ramp[a][j] + (ramp[a + 1][j] - ramp[a][j]) * m;
				if (tt) c[j] += (tint[j] * (metal ? 0.35 + s * 0.8 : 1) - c[j]) * tt;
			}
			// Leaf is laid in squares: faint seams
			if (metal) {
				const lx = (X * 0.97 + Y * 0.24) / (58 * o.q), ly = (Y * 0.97 - X * 0.24) / (58 * o.q), q = (hash(floor(lx), floor(ly)) - 0.5) * 20 - (min(fract(lx), fract(ly)) < 0.03 ? 13 : 0);
				c[0] += q; c[1] += q; c[2] += q * 0.7;
			}
			const al = clamp(edge + 0.5, 0, 1) * 255, p = (y * W + x) * 4;
			for (let j = 0; j < 3; j++) d[p + j] = c[j] + (ink[j] - c[j]) * line;
			d[p + 3] = al;
			if (x & 1 || y & 1 || x >> 1 >= W2 || y >> 1 >= H2) continue;
			const r = ((y >> 1) * W2 + (x >> 1)) * 4, grain = 0.55 + 0.9 * random();
			for (let j = 0; j < 3; j++) {
				const b = max(0, nx * LIGHTS[j][0] + ny * LIGHTS[j][1] + inv * 0.8), q = shine[j].data;
				q[r] = tone[0]; q[r + 1] = tone[1]; q[r + 2] = tone[2];
				q[r + 3] = al * (1 - line * 0.8) * min(1, pow(b, 14) * grain * 1.1);
			}
		}
		if (y % 3 === 0) yield;
	}
	const put = (to, im, k) => { const g = pen(to); g.putImageData(im, (x0 - o.x0) / k, (y0 - o.y0) / k); if (o.ink) { g.save(); g.beginPath(); g.rect((x0 - o.x0) / k, (y0 - o.y0) / k, W / k, H / k); g.clip(); if (k > 1) { g.globalCompositeOperation = 'destination-out'; g.scale(0.5, 0.5); } g.translate(-o.x0, -o.y0); o.ink(g); g.restore(); } };
	put(o.base, img, 1);
	yield;
	for (let j = 0; j < 3; j++) { put(o.glow[j], shine[j], 2); yield; }
}
const OVER = 'source-over', ADD = 'lighter', LIGHTS = [[-0.58, -0.15], [-0.05, -0.6], [0.55, -0.22]];
function* relief(x0, y0, W, H, o) {
	W = ceil2(W); H = ceil2(H); x0 = round(x0); y0 = round(y0);
	Object.assign(o, { x0, y0, W, H, q: S2.q, base: sheet(W, H), glow: [0, 1, 2].map(() => sheet(W / 2, H / 2)) });
	yield* engrave(o, x0, y0, W, H);
	return o;
}
const image = (W, H) => new ImageData(W, H);
const clock = () => performance.now();
const ceil2 = (v) => ceil(v / 2) * 2;
// Repaints a part of a face, in units of its radius, after its look changed
const touchUp = (o, x, y, W, H) => engrave(o, round(x * o.R / 2) * 2, round(y * o.R / 2) * 2, ceil2(W * o.R), ceil2(H * o.R));

// A filled dot, and a line along half an ellipse
function dot(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function oval(x, y, a, b, rot, from, color, wide) { ctx.lineWidth = wide; ctx.strokeStyle = color; ctx.beginPath(); ctx.ellipse(x, y, a, b, rot, from, from + PI); ctx.stroke(); }
// Strokes of the graver: thin, swelling, thin again. Each has a start, a bend, an end and a width
function etch(g, ...p) {
	for (let i = 0; i < p.length; i += 7) {
		const [x0, y0, cx, cy, x1, y1, wide] = p.slice(i), a = atan2(y1 - y0, x1 - x0) + PI / 2, u = cos(a) * wide, v = sin(a) * wide;
		g.beginPath(); g.moveTo(x0, y0);
		g.quadraticCurveTo(cx + u, cy + v, x1, y1);
		g.quadraticCurveTo(cx - u, cy - v, x0, y0);
		g.fill();
	}
}

/* ── The sun ── */
const sun = { lid: 0, smile: 0 };
function sunAt(px, py) {
	const R = this.R, x = px / R, y = py / R, r = hypot(x, y), m = abs(x);
	E = (1 - r) * R;
	if (r > 1.01) return;
	if (r > 0.865) {  // the rim: a molding with beads
		const q = (r - 0.93) / 0.068, a = atan2(y, x), b = fract(a / TAU * 72) - 0.5;
		const k = sqrt(max(0, 1 - q * q));
		Z = R * (0.045 * k + 0.035 * sqrt(max(0, 1 - q * q * 1.6 - b * b * 5)));
		E = min(E, (r - 0.865) * R + 0.6);
		U = a * R * 0.9;
		return;
	}
	const s = sun.smile, c = 0.445 - s * 0.03, half = 0.215 + s * 0.035;
	let z = 0.5 * sqrt(max(0, 1 - r * r * 1.2)) + bump(x, y, 0, 0.06, 0.74, 0.86, 0.1);
	z += bump(m, y, 0.27, -0.31, 0.27, 0.1, 0.045) + bump(x, y, 0, -0.5, 0.45, 0.25, 0.035);  // brows, forehead
	z -= bump(m, y, 0.27, -0.12, 0.2, 0.15, 0.07);  // sockets
	z += bump(m, y, 0.275, -0.1, 0.15, 0.105, 0.085);  // eyes
	const nw = 0.06 + max(0, y + 0.2) * 0.16;
	if (y > -0.34 && y < 0.3) z += 0.115 * smooth(-0.34, 0.16, y) * (1 - smooth(0.2, 0.29, y)) * exp(-pow(m / nw, 2) * 1.5);
	z += bump(x, y, 0, 0.19, 0.1, 0.1, 0.06) + bump(m, y, 0.1, 0.21, 0.065, 0.065, 0.05);
	z += bump(m, y, 0.42, 0.19 - s * 0.03, 0.27, 0.24, 0.085 + s * 0.035);  // cheeks
	const my = c + 0.035 * (1 - pow(m / half, 2)) * (1.05 + s * 1.1), up = bump(m, y, 0.05, my - 0.045, 0.14, 0.055, 0.05), lo = bump(x, y, 0, my + 0.06, 0.15, 0.062, 0.062);
	z += up + lo - bump(x, y, 0, my, half * 1.1, 0.02, 0.03) - bump(m, y, half + 0.02, c, 0.06, 0.06, 0.016) - bump(x, y, 0, my + 0.15, 0.16, 0.05, 0.02);
	z += bump(x, y, 0, 0.7, 0.2, 0.15, 0.07);
	Z = z * R;
	U = y * R - Z * 0.95;
	E = min(E, (0.865 - r) * R + 0.6);
	T = bump(m, y, 0.44, 0.2, 0.27, 0.22, 0.75) + (up + lo > 0.006 && m < half ? 0.5 : 0);
}
function sunInk(g) {
	const R = this.R, s = sun.smile, c = 0.445 - s * 0.03, half = 0.215 + s * 0.035, L = sun.lid;
	g.scale(R, R);
	g.fillStyle = css(this.pal.ink);
	for (const d of [-1, 1]) {
		const top = -0.215 + L * 0.19, X = (v) => 0.275 * d + v * d;
		if (L < 0.85) {  // the eye, looking toward the chat
			g.save();
			g.beginPath();
			g.moveTo(X(-0.14), -0.08);
			g.quadraticCurveTo(X(0), top, X(0.15), -0.09);
			g.quadraticCurveTo(X(0), 0.0, X(-0.14), -0.08);
			g.globalAlpha = 0.9;
			g.fillStyle = css(this.pal.eye);
			g.fill();
			g.clip();
			g.globalAlpha = 1;
			const ex = 0.275 * d - 0.02, ink = css(this.pal.ink);
			dot(g, ex, -0.095, 0.063, ink); dot(g, ex, -0.095, 0.053, css(this.pal.iris)); dot(g, ex, -0.095, 0.03, ink); dot(g, ex - 0.02, -0.115, 0.013, '#fff');
			g.restore();
		}
		etch(g, X(-0.155), -0.075, X(0), top - 0.008, X(0.19), -0.085, 0.024,
			X(-0.13), -0.07, X(0), 0.008, X(0.15), -0.085, 0.008);
		etch(g, X(-0.13), -0.135, X(0.01), -0.255, X(0.19), -0.13, 0.009);
		for (let k = 0; k < 9; k++) { const u = k / 8, bx = 0.085 + u * 0.36, by = -0.285 - sin(u * PI * 0.85) * 0.075 + u * 0.05; etch(g, d * bx, by + 0.02, d * (bx + 0.03), by - 0.022, d * (bx + 0.1), by - 0.012 + u * 0.03, 0.012 * (1.15 - u * 0.6)); }
		etch(g, 0.1 * d, 0.262, 0.17 * d, 0.25, 0.155 * d, 0.165, 0.012,
			0.025 * d, 0.268, 0.06 * d, 0.24, 0.1 * d, 0.262, 0.014);
		etch(g, 0.2 * d, 0.22, (0.29 + s * 0.02) * d, 0.3, (half + 0.07) * d, c + 0.03, 0.007,
			(half + 0.005) * d, c - 0.035, (half + 0.035) * d, c, (half + 0.005) * d, c + 0.035, 0.009);
	}
	etch(g, -half, c, 0, c + 0.07 * (1.05 + s * 1.1) + 0.006, half, c, 0.015,
			-0.1, c + 0.125 + s * 0.03, 0, c + 0.155 + s * 0.03, 0.1, c + 0.125 + s * 0.03, 0.009);
}
// Rays: twelve straight ones with a ridge, twelve that wave like flames
function rayAt(px, py) {
	const R = this.R, r = hypot(px, py), n = 12, a = atan2(py, px) + (this.wavy ? PI / n : 0), i = round(a / TAU * n), th = a - i * TAU / n;
	const odd = i & 1, far = R * (this.wavy ? odd ? 1.98 : 1.78 : odd ? 2.1 : 1.84), k = (r - R * 0.93) / (far - R * 0.93);
	if (k < 0 || k > 1) return;
	let t = th * r, wide;
	if (this.wavy) { t -= R * 0.07 * sin(k * 10.5) * (0.35 + k); wide = R * 0.155 * pow(1 - k, 0.75) * (0.75 + 0.25 * cos(k * 3)); } else wide = R * 0.15 * (1 - k);
	const m = abs(t);
	E = (wide - m) * 0.95;
	if (E < -1) return;
	const c = m / max(1, wide);
	if (this.wavy) { Z = wide * 0.75 * sqrt(max(0, 1 - c * c)) - bump(t, 0, 0, 1e-6, R * 0.014, 1, R * 0.012); U = t * 1.05 + r * 0.16; T = 0.75 * smooth(0.0, 0.75, k); }
	else { Z = (wide - m) * 0.8; U = r * 0.72 + m * 1.1; if (m < 1.1 * this.q) E = min(E, m + 0.7); }
}

/* ── The moon: a crescent whose inner edge is a face in profile ── */
const moon = { eye: 0, smile: 0 };
const FACE = [0.545, -0.839, 0.2, -0.77, -0.04, -0.62, -0.15, -0.46, -0.155, -0.34, -0.118, -0.235, -0.135, -0.165, -0.155, -0.12, -0.09, -0.03, 0.02, 0.07, 0.062, 0.115, 0.035, 0.15, -0.055, 0.165, -0.068, 0.2, -0.022, 0.243, -0.03, 0.27, -0.085, 0.29, -0.035, 0.318, -0.04, 0.352, -0.095, 0.385, -0.082, 0.43, -0.045, 0.475, -0.06, 0.53, -0.13, 0.575, -0.16, 0.61, -0.05, 0.69, 0.2, 0.79, 0.545, 0.839];
// A smooth curve through points, cut into short pieces
function curve(p, closed, n = 6) {
	const q = [], N = p.length / 2, at = (i, j) => p[(closed ? (i + N) % N : clamp(i, 0, N - 1)) * 2 + j];
	for (let i = 0; i < N - (closed ? 0 : 1); i++) for (let k = 0; k < n; k++) {
		const t = k / n;
		for (let j = 0; j < 2; j++) { const a = at(i - 1, j), b = at(i, j), c = at(i + 1, j), d = at(i + 2, j); q.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); }
	}
	if (!closed) q.push(at(N - 1, 0), at(N - 1, 1));
	return q;
}
// How far each place is from the crescent's edge, on a coarse grid
function* crescent(R) {
	const p = curve(FACE, false, 7), from = atan2(0.839, 0.545);
	for (let i = 1; i < 60; i++) { const a = from + (TAU - from * 2) * i / 60; p.push(cos(a), sin(a)); }
	const n = p.length, step = 2.5 / R, W = ceil(1.7 / step), H = ceil(2.1 / step), d = floats(W * H);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const X = x * step - 1.04, Y = y * step - 1.05;
			let best = 9, inside = false;
			for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
				const ax = p[j], ay = p[j + 1], bx = p[i] - ax, by = p[i + 1] - ay, qx = X - ax, qy = Y - ay, k = clamp((qx * bx + qy * by) / (bx * bx + by * by), 0, 1), u = qx - bx * k, v = qy - by * k;
				best = min(best, u * u + v * v);
				if ((ay > Y) !== (p[i + 1] > Y) && X < bx * (Y - ay) / by + ax) inside = !inside;
			}
			d[y * W + x] = sqrt(best) * (inside ? 1 : -1);
		}
		if (y % 4 === 0) yield;
	}
	return (x, y) => {
		const a = (x + 1.04) / step, b = (y + 1.05) / step, i = floor(a), j = floor(b), u = a - i, v = b - j;
		if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return -1;
		const k = j * W + i;
		return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + W] * (1 - u) + d[k + W + 1] * u) * v;
	};
}
const CRATERS = [-0.52, -0.62, 0.1, -0.3, -0.8, 0.065, -0.78, -0.36, 0.055, -0.66, 0.5, 0.11, -0.36, 0.76, 0.08, -0.82, 0.2, 0.06, -0.46, 0.63, 0.045];
function moonAt(px, py) {
	const R = this.R, x = px / R, y = py / R, d = this.edge(x, y), s = moon.smile;
	E = d * R;
	if (d < -0.02) return;
	const k = 1 - clamp(d / 0.34, 0, 1), r = hypot(x, y);
	let z = 0.24 * sqrt(1 - k * k);
	if (r > 0.9) { const q = (r - 0.95) / 0.042; z += 0.03 * sqrt(max(0, 1 - q * q)); if (r > 0.905 && r < 0.912) E = min(E, 0.8); }
	z += bump(x, y, -0.25, -0.25, 0.2, 0.085, 0.05) - bump(x, y, -0.25, -0.1, 0.16, 0.13, 0.055) + bump(x, y, -0.27, -0.085, 0.13, 0.095, 0.06);
	z += bump(x, y, -0.36, 0.17 - s * 0.03, 0.24, 0.22, 0.07 + s * 0.03) + bump(x, y, -0.075, 0.115, 0.075, 0.06, 0.035) - bump(x, y, -0.13, 0.22, 0.1, 0.09, 0.02);
	z += bump(x, y, -0.1, 0.45, 0.13, 0.11, 0.03) - bump(x, y, -0.17 - s * 0.03, 0.29 - s * 0.03, 0.06, 0.05, 0.03);
	for (let i = 0; i < 21; i += 3) { const q = hypot(x - CRATERS[i], y - CRATERS[i + 1]) / CRATERS[i + 2]; if (q < 1.4) z += CRATERS[i + 2] * (q < 1 ? -0.3 * (1 - q * q) : 0) + CRATERS[i + 2] * 0.2 * max(0, 1 - pow((q - 1) / 0.35, 2)); }
	Z = z * R;
	U = atan2(y, 1 - x) * -R * 1.25 + Z * 0.7;
	T = bump(x, y, -0.36, 0.17, 0.24, 0.21, 0.5) + (y > 0.2 && y < 0.38 && x > -0.13 ? bump(x, y, -0.03, 0.29, 0.1, 0.09, 0.6) : 0);
}
function moonInk(g) {
	const R = this.R, s = moon.smile, e = moon.eye;
	g.scale(R, R);
	if (e > 0.06) {  // the open eye, seen from the side, looking at the sun
		const top = -0.03 - e * 0.15;
		g.save();
		g.beginPath(); g.moveTo(-0.4, -0.065); g.quadraticCurveTo(-0.29, top, -0.165, -0.085); g.quadraticCurveTo(-0.2, 0.0, -0.4, -0.065);
		g.fillStyle = css(this.pal.eye); g.fill(); g.clip();
		g.fillStyle = css(this.pal.iris); g.beginPath(); g.ellipse(-0.212, -0.085, 0.037, 0.053, 0, 0, 7); g.fill();
		g.fillStyle = css(this.pal.ink); g.beginPath(); g.ellipse(-0.204, -0.085, 0.019, 0.029, 0, 0, 7); g.fill();
		dot(g, -0.218, -0.103, 0.009, '#fff');
		g.restore();
	}
	g.fillStyle = css(this.pal.ink);
	const ly = 0.045 - e * 0.215;
	etch(g, -0.415, -0.065, -0.28, ly, -0.155, -0.085, 0.017,
			-0.4, -0.06, -0.27, 0.035 - e * 0.02, -0.16, -0.08, 0.007);
	etch(g, -0.41, -0.115, -0.28, -0.21, -0.165, -0.155, 0.008);
	for (let k = 0; k < 8; k++) { const u = k / 7, x = -0.385 + u * 0.21, q = 4 * u * (1 - u), y = -0.065 + (ly + 0.065) * 0.5 * q; etch(g, x, y, x + 0.004, y + 0.025 - e * 0.05, x + (u - 0.35) * 0.05, y + 0.045 - e * 0.085, 0.0055); }
	for (let k = 0; k < 9; k++) { const u = k / 8, x = -0.16 - u * 0.3, y = -0.245 - sin(u * PI * 0.8) * 0.055 + u * 0.05 - e * 0.02; etch(g, x, y + 0.016, x - 0.02, y - 0.02, x - 0.08, y - 0.004, 0.0105 * (1.2 - u * 0.6)); }
	etch(g, -0.1, 0.155, -0.145, 0.15, -0.125, 0.085, 0.01,
			-0.07, 0.152, -0.04, 0.128, -0.01, 0.148, 0.011);
	etch(g, -0.085, 0.29, -0.13, 0.3 + s * 0.015, -0.185 - s * 0.035, 0.283 - s * 0.045, 0.011,
			-0.195 - s * 0.035, 0.255 - s * 0.045, -0.22 - s * 0.035, 0.285 - s * 0.045, -0.19 - s * 0.03, 0.315 - s * 0.045, 0.008);
	etch(g, -0.15, 0.17, -0.235, 0.23, -0.245 - s * 0.02, 0.32, 0.006,
			-0.16, 0.56, -0.3, 0.55, -0.42, 0.43, 0.008);
}

/* ── Clouds: rows of volutes ── */
function* clouds(pal, seed, rows, H) {
	const q = S2.q, W = ceil2((w + 120) * q), u = clamp(h / 1300, 0.6, 1.3) * q, rand = seeded(seed), HH = ceil2(H), n = shapes[seed] ? 0 : W * HH;
	const z = floats(n), e = floats(n).fill(-9), l = floats(n), t = floats(n);
	const puff = function* (cx, cy, r, curl, dir, warm) {
		for (let py = max(0, floor(cy - r)); py < HH; py++) {
			for (let px = max(0, floor(cx - r)); px < min(W, cx + r); px++) {
				// A dome above, and below its middle it runs out into the cloud
				const dx = px - cx, dy = py - cy, low = max(0, dy), d = hypot(dx, min(0, dy));
				if (d > r - 0.2) continue;
				const i = py * W + px, k = d / r, out = 1 - smooth(0, r * 1.5, low), far = hypot(dx, dy) / r;
				e[i] = r - d + low * 0.3; z[i] = r * 0.66 * (sqrt(1 - k * k) * out + (1 - out) * 0.7 + low / r * 0.12); l[i] = hypot(dx, dy * 0.8); t[i] = warm * (1 - k * k) * smooth(-r, r * 0.5, dy);
				if (curl && far < 0.98) {  // a curl: one line that winds in from the rim
					const f = far * 1.7 - fract(atan2(dy, dx * dir) / TAU + 0.25), g = fract(f);
					if (far > 0.1) { e[i] = min(e[i], g * r / 1.7 + 0.4); z[i] += r * 0.2 * sqrt(max(0, 1 - pow(g * 2 - 1, 2))); }
				}
			}
			if (py % 9 === 0) yield;
		}
	};
	for (let row = 0; row < rows && n; row++) for (let x = (row % 2 ? -60 : 30) * u; x < W + 90 * u;) {
		// One cloud: a big dome, and smaller ones down to both sides
		const f = pow(abs(x / W - 0.5) * 2, 1.7), r = (44 + 46 * f + rand() * 26) * u * CLOUDS, top = HH - (10 + f * 135 + rand() * 34) * u * CLOUDS * (1 - row / rows * 0.75), warm = rand() < 0.4 ? 0.6 : 0.15, dir = rand() < 0.5 ? -1 : 1;
		for (const [a, b, c, curl] of [[0.15, -0.05, 0.92, 0], [0.95, 0.2, 0.62, 0], [1.6, 0.5, 0.42, 0], [-1.45, 0.5, 0.42, 0], [0.55, 0.5, 0.5, 0], [-0.1, 0.62, 0.42, 0], [-0.72, 0, 0.68, 1], [1.15, 0.45, 0.46, rand() < 0.5 ? 1 : 0]]) yield* puff(x + a * r * dir, top + b * r + r * 0.25, r * c, curl, dir * (a < 0 ? -1 : 1), warm);
		x += r * (2.1 + rand() * 0.7);
	}
	return yield* relief(0, 0, W, HH, { pal, key: seed, line: 4.2 * q, at(x, y) { if (x < 0 || y < 0 || x >= W || y >= HH) return; const i = y * W + x; Z = z[i]; E = e[i]; U = l[i]; T = t[i]; } });
}

/* ── Small things, drawn with the pen ── */
// A star cut in facets, each point half in light and half in shadow
function facet(g, x, y, r, n, turn, lit, shade) {
	for (let i = 0; i < n; i++) {
		const a = turn + i * TAU / n, R = r * (n > 4 && i % 2 ? 0.58 : 1), b = PI / n, c = r * (n > 4 ? 0.24 : 0.17);
		for (const s of [-1, 1]) {
			g.fillStyle = (s > 0) === (cos(a + 0.9) > 0) ? shade : lit;
			g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * R, y + sin(a) * R); g.lineTo(x + cos(a + b * s) * c, y + sin(a + b * s) * c); g.fill();
		}
	}
}
// A comet with a curling tail of ribbons
function comet(g, x, y, L, turn, C) {
	g.save(); g.translate(x, y); g.rotate(turn); g.lineCap = 'round';
	for (let k = 0; k < 7; k++) {
		const o = k - 3, len = L * (1 - abs(o) * 0.11), p = [];
		for (let i = 0; i <= 40; i++) {
			const t = i / 40, c = max(0, t - 0.72) / 0.28, a = c * 4.6 * (o < 0 ? -1 : 1), q = L * 0.075 * (1 - c * 0.62);
			let X = t * len, Y = o * L * 0.055 * pow(t, 0.8) + sin(t * 5 + o) * L * 0.018 * t;
			if (c > 0) { X = 0.72 * len + sin(abs(a)) * q; Y += (o < 0 ? -1 : 1) * (1 - cos(a)) * q; }
			p.push(X, Y, L * 0.02 * pow(1 - t, 0.7) + L * 0.0025);
		}
		for (const [grow, color] of [[1, C.ink], [0.62, k % 2 ? C.gold : C.rose]]) {
			g.fillStyle = color; g.beginPath();
			for (let s = 1; s > -2; s -= 2) for (let j = 0; j <= 40; j++) {
				const i = s > 0 ? j : 40 - j, a = max(0, i - 1) * 3, b = min(40, i + 1) * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], m = hypot(dx, dy) || 1, wd = p[i * 3 + 2] * grow * s;
				g.lineTo(p[i * 3] - dy / m * wd, p[i * 3 + 1] + dx / m * wd);
			}
			g.fill();
		}
	}
	dot(g, 0, 0, L * 0.045, C.ink);
	facet(g, 0, 0, L * 0.15, 8, 0.2, C.pale, C.gold);
	g.restore();
}
const HARE = [97, 40, 90, 31, 84, 27, 74, 12, 58, 2, 64, 16, 75, 29, 66, 33, 48, 27, 26, 30, 14, 25, 9, 31, 15, 40, 12, 54, 4, 66, -6, 76, 4, 75, 20, 62, 34, 55, 50, 56, 66, 54, 78, 66, 94, 76, 99, 72, 86, 60, 80, 50, 88, 47];
const WHALE = [2, 44, 10, 26, 30, 15, 54, 16, 76, 28, 92, 34, 100, 24, 98, 10, 108, 18, 122, 12, 114, 28, 104, 38, 94, 50, 74, 62, 56, 66, 50, 80, 38, 86, 38, 68, 18, 62, 4, 54];
const STAG = [4, 34, 14, 24, 22, 20, 30, 12, 32, 22, 36, 32, 46, 42, 66, 42, 82, 42, 90, 48, 86, 56, 90, 68, 100, 78, 108, 90, 102, 91, 92, 80, 80, 68, 64, 63, 48, 64, 34, 72, 20, 70, 14, 78, 10, 75, 18, 64, 34, 60, 30, 48, 22, 36, 12, 38];
const LINES = [
	[HARE, [0, 2, 4, 7, 9, 12, 15, 20, 22, 25], [[86, 34, 87, 36], [62, 8, 70, 18, 77, 28], [30, 34, 24, 44, 30, 54], [91, 44, 93, 43, 95, 43]]],
	[WHALE, [0, 2, 4, 7, 9, 12, 15, 17], [[16, 42, 17, 44], [3, 50, 14, 50, 24, 46], [24, 12, 22, 2, 12, -2], [24, 12, 27, 0, 38, -3], [20, 62, 40, 60, 62, 60], [14, 57, 36, 55, 66, 54], [54, 72, 48, 76, 42, 82]]],
	[STAG, [0, 2, 5, 7, 9, 12, 16, 20, 23], [[15, 28, 16, 30], [20, 20, 14, 8, 18, -4, 12, -14], [15, 9, 6, 6, 2, -2], [17, 0, 24, -6, 26, -14], [25, 18, 32, 6, 42, 0, 44, -10], [34, 4, 32, -4, 34, -10], [40, 1, 50, -2, 54, -8]]]
];
function animal(g, k, x, y, s, flip, C) {
	const [body, nodes, more] = LINES[k], X = (v) => x + (flip ? -v : v) * s, Y = (v) => y + v * s;
	const trace = (p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(X(p[i]), Y(p[i + 1])); };
	g.lineCap = 'round';
	trace(curve(body, true));
	g.globalAlpha = ANIMALS * 0.2; g.fillStyle = C.wash; g.fill();
	// Hatching inside, along the back
	g.save(); g.clip(); g.globalAlpha = ANIMALS * 0.45; g.strokeStyle = C.line; g.lineWidth = 0.8; g.beginPath();
	for (let i = -40; i < 130; i += 3) { g.moveTo(X(i), Y(44)); g.lineTo(X(i + 22), Y(96)); }
	g.stroke(); g.restore();
	g.globalAlpha = ANIMALS; g.strokeStyle = C.line; g.lineWidth = max(1, s * 0.5);
	trace(curve(body, true)); g.closePath(); g.stroke();
	for (const p of more) { trace(curve(p, false)); g.stroke(); }
	g.globalAlpha = ANIMALS;
	nodes.forEach((n, i) => facet(g, X(body[n * 2]), Y(body[n * 2 + 1]), s * (i % 3 ? 4 : 6), i % 3 ? 4 : 8, 0.2, C.pale, C.gold));
	g.globalAlpha = 1;
}

/* ── The picture ── */
let S2 = null;
const colX = () => col ? col.x : w / 2, areaLo = () => col ? col.left : 0;
function textHalf() {
	if (!col) return min(480, w * 0.36);
	const room = min(col.x - col.left, col.right - col.x), said = 2 * ((room - max(56, (col.right - col.left) * 0.08)) / 1.2 - 56);
	return min(room, abs(col.width - said) < 2 || col.width === 320 ? 464 : col.width / 2);
}
const moonPlace = () => { const lo = areaLo(), room = max(0, colX() - textHalf() - lo); return lo + clamp(room * 0.56, S2.Rm * 0.62, S2.Rm * 1.16); };

function* build() {
	const c = FOLLOW_THEME && look && look.colors, small = w < 700;
	const gold = hex(c ? c.accent : COLOR_GOLD);
	const q = min(dpr, max(1, min(1.5, 2600 / w))), page = hex(c ? c.background : night ? '#0d1640' : '#fbf3df');
	const s = S2 = { q, night, u: clamp(min(h / 1300, w / 2300), 0.5, 1.4) };
	s.Rt = min(h * 0.385, w * (small ? 0.42 : 0.182)) * SUN_SIZE;
	s.Rm = min(h * 0.335, w * (small ? 0.42 : 0.149)) * MOON_SIZE;
	s.sx = w - clamp(w * 0.168, s.Rt * 0.6, s.Rt * 1.1); s.sy = h * (small ? 0.2 : 0.43);
	s.my = h * (small ? 0.66 : 0.44);
	const R = round(s.Rt / 2.1 * q);
	// A palette: six steps from shadow to light, then the ink, the tint, the eye and its iris
	const P = (t, shine, metal) => { const c = t.split(' ').map((v) => hex('#' + v)); return { ramp: c.slice(0, -4), ink: c.at(-4), tint: c.at(-3), eye: c.at(-2), iris: c.at(-1), shine, metal }; };
	const [pGold, pFlame, pSilver, pCloud, pBack] = night ? [
		P('1d0b1c 55240f a35f17 e0a034 f9d672 fff5cc 2b0f14 ee7a4c fff3d0 3f6fb8', [255, 240, 196], 1),
		P('1f0a1c 641c14 b24a1a e58a34 fbc665 fff0c0 2b0b14 f0693f 0 0', [255, 226, 176], 1),
		P('0b0f33 27356f 5f76ad a6b9dc dde7f6 ffffff 0e1438 e7a7b4 fffdf2 e9ab3c', [236, 244, 255], 1),
		P('0d1440 22317a 4a62ac 8fa6d8 d3ddf3 fff6e2 0a1034 5f7fd0 0 0'),
		P('0c133c 18245f 2b3c86 4a5fab 7088c6 a3b2dd 0a1034 3c3f98 0 0')
	] : [
		P('d98f2a eab043 f6cf68 fbe08c fdecb0 fff6d6 4f260f ee8f74 fffaea 4b82bd'),
		P('cf5f3c e58050 f2a468 f8c486 fcdcae fff0d4 5a2015 ea7560 0 0'),
		P('6f9cc9 97bcdd bcd7ea d8e8f0 eef3ee fffcf0 232c5e f0a8a2 fffdf4 d8932c'),
		P('8db5d6 b3d0e4 d2e4ec ecf0ea fbf6e6 fffdf2 39406e f3b9ac 0 0'),
		P('a9c9df c0d9e6 d6e6ea e8eee6 f6f2e0 fbf7e8 7c88a8 f6d9b0 0 0')
	];
	s.C = night ? { gold: css(gold), deep: '#9a6420', pale: '#fff3cc', rose: '#e8935a', ink: '#120f38', line: '#b9c9ee', silver: '#dbe5f8', steel: '#6579b4', wash: '#8fa9ee' }
		: { gold: '#d99a2c', deep: '#96601a', pale: '#fbd873', rose: '#e9927a', ink: '#4a2a1c', line: '#3a4274', silver: '#bcd3e6', steel: '#46548a', wash: '#9cc3e2' };
	const C = s.C, line = clamp(R * 0.021, 3.3, 7 * q);

	// The ground: velvet with its sheen, or old paper with its stains and washes
	// It is painted small, since it is soft, and its grain is a tile laid over it
	const k = 300 / w, W = 300, HH = round(h * k), img = image(W, HH), d = img.data;
	const A = night ? [page, hex('#1b2c7c'), hex('#3a1d5e'), hex('#8a4a3a')] : [page, hex('#a9cff0'), hex('#f7c4b2'), hex('#fbdf92')];
	for (let y = 0; y < HH; y++) {
		for (let x = 0; x < W; x++) {
			const X = x / k, Y = y / k, n = noise(X * 0.004 + 3, Y * 0.004), m = noise(X * 0.011, Y * 0.008 + 9);
			const ds = hypot(X - s.sx, Y - s.sy) / s.Rt, dm = hypot(X - w * 0.15, Y - s.my) / s.Rm, side = smooth(0.14, 0.5, abs(X / w - 0.5));
			let p = mix(A[0], A[1], night ? side * (0.35 + 0.5 * n) * (0.75 + 0.25 * sin(X * 0.006 + Y * 0.0035 + n * 5)) : side * (0.35 + 0.65 * smooth(0.3, 0.8, n)) * (0.6 + 0.4 * exp(-dm)) * (1 - exp(-ds * ds * 0.35)));
			p = mix(p, A[2], (night ? 0.35 : 0.5) * smooth(0.35, 1, Y / h) * (0.35 + side * 0.65) * m);
			p = mix(p, A[3], (night ? 0.5 : 0.75) * exp(-ds * ds * (night ? 1.1 : 0.9)));
			const v = night ? 0 : 22 * exp(-min(X, Y, w - X, h - Y) / h * 15) * (0.5 + n);
			d.set([p[0] - v * 0.8, p[1] - v, p[2] - v * 1.45, 255], (y * W + x) * 4);
		}
		if (y % 16 === 0) yield;
	}
	const low = sheet(W, HH), raw = sheet(1400, h / w * 1400), tile = sheet(512, 512), grit = image(512, 512), rg = pen(raw);
	pen(low).putImageData(img, 0, 0);
	for (let y = 0, i = 0; y < 512; y++) {
		if (y % 64 === 0) yield;
		for (let x = 0; x < 512; x++, i += 4) {
		const g = random() - 0.5, v = night ? g * 7 + (noise(x * 0.875, y * 0.25) - 0.5) * 5 : g * 6 + (noise(x * 0.625, y * 0.125) + noise(x * 0.125, y * 0.625) - 1) * 6;
		grit.data.set(night ? v > 0 ? [137, 157, 255, v * 1.5] : [0, 0, 20, v * -4] : v > 0 ? [255, 255, 250, v * 7] : [90, 60, 10, v * -1.6], i);
	}
	}
	pen(tile).putImageData(grit, 0, 0);
	rg.drawImage(low, 0, 0, raw.width, raw.height);
	rg.fillStyle = rg.createPattern(tile, ''); rg.fillRect(0, 0, raw.width, raw.height);
	s.raw = raw;
	yield;
	const ground = s.ground = sheet(w * q, h * q), g = pen(ground);
	g.scale(q, q); g.drawImage(raw, 0, 0, w, h);
	// Great circles around the sun and the moon, with their degrees
	g.strokeStyle = night ? css(mix(gold, page, 0.35)) : C.ink;
	for (const [x, y, r0] of [[s.sx, s.sy, s.Rt], [w * 0.145, s.my, s.Rm]]) for (const r of [1.16, 1.2, 1.62, 1.97, 2.02, 2.5]) {
		g.globalAlpha = (night ? 0.34 : 0.26) * RINGS; g.lineWidth = 1;
		g.beginPath(); g.arc(x, y, r0 * r, 0, 7); g.stroke();
		if (r === 1.16 || r === 1.97) { g.lineWidth = r0 * 0.035; g.setLineDash([1, r0 * r * TAU / 180 - 1]); g.beginPath(); g.arc(x, y, r0 * (r + 0.022), 0, 7); g.stroke(); g.setLineDash([]); }
	}
	yield;
	// Stars: dust, dots and cut ones, thinner toward the text
	const rand = seeded(4242), us = s.u;
	s.tw = [];
	for (let i = 0; i < 520 * STARS * (small ? 0.3 : 1); i++) {
		const x = rand() * w, y = 40 + rand() * (h * 0.86), a = rand(), b = rand(), f = abs(x / w - 0.5) * 2, near = hypot(x - s.sx, y - s.sy) < s.Rt * 0.95 || hypot(x - w * 0.15, y - s.my) < s.Rm * 1.05;
		if (near || x < 48 || a > 0.25 + f) continue;
		const warm = b < 0.6;
		g.globalAlpha = 0.45 + 0.5 * rand();
		if (i % 7) dot(g, x, y, (0.6 + 1.3 * b * b) * (0.6 + us * 0.5), warm ? night ? C.gold : C.ink : night ? C.silver : C.steel);
		else if (f > 0.34 && s.tw.length < 34) s.tw.push({ x, y, r: (9 + 17 * b * b) * us, n: [0, 2, 1, 0][i % 4], warm, p: rand() * 7, v: 0.5 + rand() });
	}
	g.globalAlpha = 1;
	const sets = [C.pale, night ? C.gold : C.deep, C.silver, C.steel];
	s.star = [4, 6, 8].map((n) => [0, 1].map((warm) => { const a = sheet(96, 96), b = pen(a); if (!night) { b.fillStyle = C.ink; facet(b, 48, 48, 47, n, -PI / 2, C.ink, C.ink); } facet(b, 48, 48, night ? 47 : 42, n, -PI / 2, sets[warm ? 0 : 2], sets[warm ? 1 : 3]); return a; }));
	if (!small) {
		const a = s.u;
		animal(g, 2, w * 0.978, h * 0.075, 1.35 * a, true, C);
		animal(g, 1, w * 0.225, h * 0.745, 1.95 * a, false, C);
		animal(g, 0, w * 0.283, h * 0.07, 1.6 * a, false, C);
		yield;
		comet(g, w * 0.04, h * 0.81, 310 * a, -0.45, C);
		comet(g, w * 0.665, h * 0.855, 290 * a, -0.42, C);
	}
	yield;

	// The sun and its rays, the moon, the clouds
	const B = R * 2.14, size = '' + [w, h, q];
	if (shapes.size !== size) shapes = { size };
	s.straight = yield* relief(-B, -B, B + B, B + B, { R, pal: pGold, line, at: rayAt, key: 1 });
	s.wavy = yield* relief(-B, -B, B + B, B + B, { R, pal: pFlame, line, at: rayAt, key: 2, wavy: 1 });
	s.disc = yield* relief(-R * 1.01, -R * 1.01, R * 2.02, R * 2.02, { R, pal: pGold, line, at: sunAt, key: 3, ink: sunInk });
	const M = round(s.Rm * q);
	if (!shapes.edge) shapes.edge = yield* crescent(M);
	s.moon = yield* relief(-M * 1.02, -M * 1.02, M * 1.64, M * 2.04, { R: M, pal: pSilver, line: clamp(M * 0.0135, 3.3, 7 * q), at: moonAt, key: 4, ink: moonInk, edge: shapes.edge });
	const ch = h * 0.24 * CLOUDS;
	s.back = yield* clouds(pBack, 77, 2, ch * q);
	s.front = yield* clouds(pCloud, 1234, 3, ch * q);
	// Planets, each a small ball with bands
		const dye = night ? ['2a0c26 8c2a3c e0685a ffc09a', '08163c 1d4f9a 58a0e6 d4efff', '06282e 137a78 4fc7ae dbfbe2', '2c1408 a4641a f0b548 fff0b8', '1a0d3e 5b3a9e a684e0 eedcff']
		: ['c04a4a e67c6a f6ab94 fde0d0', '3f7dbb 6fa9d8 a5d0ea e6f4f6', '3f9488 74bba8 aedcc6 eef8e6', 'cf8a22 e8b144 f6d47c fff2c8', '7b64ae a48fcb cbbce2 f2eaf6'];
	s.ball = [];
	for (let i = 0; i < 5; i++) {
		const r = [30, 23, 26, 17, 20][i] * us * q + 3, pal = P(dye[i] + ' 1a2048 fff6de 0 0');
		s.ball.push(yield* relief(-r - 1, -r - 1, r * 2 + 2, r * 2 + 2, { R: r, pal, line: 3.4 * q, at(x, y) { const d = hypot(x, y); E = r - d; if (E < -1) return; Z = sqrt(max(0, r * r - d * d)) * 0.85; const l = y + x * 0.35 + Z * 0.3; U = l; T = [0.4 * (sin(l / r * 9) > 0.2), bump(x, y, -r * 0.2, r * 0.25, r * 0.5, r * 0.3, 0.7), 0.35 * (sin(l / r * 6 + sin(x / r * 5)) > 0), 0, 0.3 * (sin(l / r * 12) > 0.4)][i]; } }));
	}
	yield;
	s.spare = sheet(s.straight.W / 2, s.straight.H / 2);
	const soft = (H, stops) => {
		const a = sheet(256, H), b = pen(a), r = H > 9 ? b.createRadialGradient(128, 128, 0, 128, 128, 128) : b.createLinearGradient(0, 0, 256, 0);
		stops.forEach(([at, v]) => r.addColorStop(at, css([255, 233, 174], v)));
		b.fillStyle = r; b.fillRect(0, 0, 256, H);
		return a;
	};
	s.halo = soft(256, [[0, 0.95], [0.12, 0.6], [0.4, 0.15], [1, 0]]);
	s.wave = soft(256, [[0.5, 0], [0.78, 1], [0.9, 0.7], [1, 0]]);
	s.band = soft(4, [[0, 0], [0.4, 0.5], [0.5, 1], [0.6, 0.5], [1, 0]]);
	return s;
}

// The quiet ground behind the text: the bare ground again, with a wandering border
function calm(s) {
	const W = 160, H = 84, m = sheet(W, H), img = image(W, H), x0 = colX(), half = textHalf();
	// In a narrow window the text reaches the left edge, and only the right one stays free
	const room = (col ? col.right : w) - x0 - half, tight = 1 - smooth(240, 420, room), b = half + (tight ? max(90, room + 50) : min(290, room * 0.4)), a = b - (tight ? 430 : 360);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const X = (x + 0.5) / W * w, Y = (y + 0.5) / H, v = abs(X - x0) + (noise(x * 0.06 + 5, y * 0.07) - 0.5) * (tight ? 90 : 130) + 30 * sin(Y * 5), side = X < x0 || w < 700 ? tight * 0.88 : 0;
		img.data[(y * W + x) * 4 + 3] = 255 * max((CALM_CHAT ? TEXT_CALM : 0) * max(side, 1 - smooth(a, b, v)) * (1 - 0.3 * smooth(0.86, 0.94, Y)), 0.55 * (1 - smooth(20, 74, X - areaLo())), 0.6 * (1 - smooth(14, 60, Y * h)), 0.92 * smooth(h - 84, h - 28, Y * h));
	}
	pen(m).putImageData(img, 0, 0);
	s.calm = s.calm || sheet(w * s.q, h * s.q);
	const g = pen(s.calm);
	g.globalCompositeOperation = 'copy'; g.drawImage(s.raw, 0, 0, s.calm.width, s.calm.height);
	g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, s.calm.width, s.calm.height);
}

/* ── Every frame ── */
function put(o, x, y, turn, grow, light) {
	const q = S.q;
	ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); ctx.scale(grow / q, grow / q);
	ctx.globalAlpha = 1; ctx.drawImage(o.base, o.x0, o.y0);
	if (light) {
		if (S.night) ctx.globalCompositeOperation = ADD;
		for (let j = 0; j < 3; j++) { const a = max(0, cos(phase - j * TAU / 3 + x * 0.002)); if (a > 0.02) { ctx.globalAlpha = min(1, SHINE * light * a); ctx.drawImage(o.glow[j], o.x0, o.y0, o.W, o.H); } }
	}
	ctx.restore();
}
// Light in the shape of a mask, over the metal of some parts
function gleam(parts, x, y, mask, mx, mw, mh, turn, a) {
	const t = S.spare, g = pen(t), q = S.q;
	g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = OVER; g.clearRect(0, 0, t.width, t.height); g.translate(t.width / 2, t.height / 2);
	for (const o of parts) { g.globalAlpha = 0.35; g.drawImage(o.base, o.x0 / 2, o.y0 / 2, o.W / 2, o.H / 2); g.globalAlpha = 1; for (let j = 0; j < 3; j++) g.drawImage(o.glow[j], o.x0 / 2, o.y0 / 2); }
	g.globalCompositeOperation = 'destination-in'; g.rotate(turn); g.drawImage(mask, mx - mw / 2, -mh / 2, mw, mh);
	ctx.globalCompositeOperation = S.night ? ADD : OVER; ctx.globalAlpha = a;
	ctx.drawImage(t, x - t.width / q, y - t.height / q, t.width * 2 / q, t.height * 2 / q);
	ctx.globalCompositeOperation = OVER;
}
// Rings as an armillary sphere has them: [size, flatness, tilt, speed of the tilt, planets]
const SUN_RINGS = [[1.2, 0.66, -0.42, 1, [3]], [1.5, 0.62, 0.3, -0.7, [0, 2]], [1.86, 0.72, -0.12, 0.5, [4]]], MOON_RINGS = [[1.2, 0.5, 0.5, -1, [1]], [1.42, 0.6, -0.5, 0.8, []]];
function rings(list, x, y, R, front) {
	const C = S.C, t = spin;
	list.forEach(([a, b, turn, v, balls], i) => {
		const A = R * a, B = A * (b + 0.1 * sin(t * 0.13 * v + i * 2)), rot = turn + 0.22 * sin(t * 0.09 * v + i), from = front ? 0 : PI, c = cos(rot), s = sin(rot);
		const band = max(3, R * 0.019);
		ctx.globalAlpha = RINGS * (front ? 1 : 0.75);
		oval(x, y, A, B, rot, from, C.ink, band * 1.25);
		if (!S.night) oval(x, y, A, B, rot, from, front ? C.pale : '#e3c684', band * 0.85);
		else for (const k of [0.4, -0.4]) oval(x, y, A + band * k, B + band * k, rot, from, front ? C.gold : C.deep, band * 0.28);
		// The degrees move along the band as it turns
		ctx.globalAlpha *= 0.55; ctx.setLineDash([1.3, 7]); ctx.lineDashOffset = -t * v * 2.2;
		oval(x, y, A, B, rot, from, !S.night ? C.ink : front ? C.pale : C.gold, band * 0.5);
		ctx.setLineDash([]);
		balls.forEach((n, j) => {
			const g = orbit * (0.9 / a) * (v > 0 ? 1 : -1) + n * 1.9 + j * PI * 0.9 + 0.6, e = sin(g) > 0;
			if (e !== front) return;
			const px = x + cos(g) * A * c - sin(g) * B * s, py = y + cos(g) * A * s + sin(g) * B * c, o = S.ball[n], k = (0.9 + 0.16 * sin(g)) / S.q, r = o.R * k;
			ctx.globalAlpha = smooth(textHalf() + 10, textHalf() + 190, abs(px - colX()));
			if (n === 2) oval(px, py, r * 1.75, r * 0.5, -0.35, PI, C.gold, r * 0.22);
			ctx.drawImage(o.base, px + o.x0 * k, py + o.y0 * k, o.W * k, o.H * k);
			if (n === 2) oval(px, py, r * 1.75, r * 0.5, -0.35, 0, C.gold, r * 0.22);
		});
	});
}
// The comet of the answer, on an orbit of its own, with three golden threads behind it
function drawTrail(front) {
	if (trail < 0.01) return;
	const s = S, A = s.Rt * 1.36, B = s.Rt * 0.98, rot = -0.32, c = cos(rot), n = sin(rot), head = orbit2;
	for (let j = 0; j < 3; j++) {
		ctx.strokeStyle = j === 1 ? s.C.rose : s.night ? s.C.gold : s.C.deep;
		for (let i = 0; i < 46; i++) {
			const g = head - i * 0.07, e = sin(g) > 0;
			if (e !== front) continue;
			ctx.globalAlpha = trail * pow(1 - i / 46, 1.3) * 0.9; ctx.lineWidth = (1 - i / 50) * s.Rt * (j ? 0.014 : 0.024);
			ctx.beginPath();
			for (let k = 0; k < 2; k++) { const a = g - k * 0.07, o = 1 + (i + k) * 0.0021 * sin((i + k) * 0.32 + j * 2.1 + time * 1.5) * (j + 1) * 0.5, X = cos(a) * A * o, Y = sin(a) * B * o; ctx.lineTo(s.sx + X * c - Y * n, s.sy + X * n + Y * c); }
			ctx.stroke();
		}
	}
	if (sin(head) > 0 === front) {
		const X = cos(head) * A, Y = sin(head) * B, x = s.sx + X * c - Y * n, y = s.sy + X * n + Y * c, r = s.Rt * 0.1;
		ctx.globalAlpha = trail; ctx.drawImage(s.halo, x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
		ctx.save(); ctx.translate(x, y); ctx.rotate(head * 1.5); ctx.drawImage(s.star[2][1], -r, -r, r * 2, r * 2); ctx.restore();
	}
	ctx.globalAlpha = 1;
}
let orbit2 = 2.4;

function paint() {
	const s = S, q = s.q, C = s.C, live = reduced ? 0 : 1;
	ctx.globalAlpha = 1;
	ctx.drawImage(s.ground, 0, 0, w, h);
	for (const t of s.tw) {
		const a = 0.62 + 0.38 * sin(time * t.v + t.p), r = t.r * (0.86 + 0.14 * a);
		ctx.globalAlpha = a; ctx.drawImage(s.star[t.n][t.warm ? 1 : 0], t.x - r, t.y - r, r * 2, r * 2);
	}
	const x = s.sx, y = s.sy;
	rings(SUN_RINGS, x, y, s.Rt, false);
	drawTrail(false);
	const br = BREATH * live * (1 + think * 0.6);
	put(s.straight, x, y, 0.02 * sin(time * 0.11) * live, 1 + 0.016 * br * sin(time * 0.55), 1);
	put(s.wavy, x, y, 0.035 * sin(time * 0.17 + 1) * br, 1 + 0.022 * br * sin(time * 0.43 + 2), 1);
	put(s.disc, x, y, 0, 1, 0.9);
	const half = s.spare.width / 2;
	if (burst < 1.9) { const r = half * 2 * (0.5 + burst * 1.5); gleam([s.straight, s.wavy], x, y, s.wave, 0, r, r, 0, 1 - smooth(1.2, 1.9, burst)); }
	if (glint < 3.2) { const k = glint / 3.2, e = sin(k * PI); gleam([s.straight, s.wavy, s.disc], x, y, s.band, (k * 2.6 - 1.3) * half, half * 0.7, half * 4, 0.5, 0.75 * e); }
	rings(SUN_RINGS, x, y, s.Rt, true);
	drawTrail(true);

	const mx = moonX, my = s.my, ox = mx - s.Rm * 0.22;
	rings(MOON_RINGS, ox, my, s.Rm, false);
	put(s.moon, mx, my, 0.012 * sin(time * 0.2) * live, 1, 0.5);
	if (glint > 2.6 && glint < 5.4) { const k = (glint - 2.6) / 2.8; gleam([s.moon], mx, my, s.band, (k * 2.4 - 1.2) * s.Rm * q / 2, s.Rm * q * 0.35, half * 4, 0.5, 0.7 * sin(k * PI)); }
	// A star hangs from the upper horn
	const hx = mx + s.Rm * 0.53, hy = my - s.Rm * 0.83, sway = 0.09 * sin(time * 0.7) * live, L = s.Rm * 0.34, ex = hx + sin(sway) * L, ey = hy + cos(sway) * L, r = s.Rm * 0.105;
	ctx.globalAlpha = 1; ctx.strokeStyle = C.gold; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
	ctx.drawImage(s.star[2][1], ex - r, ey - r, r * 2, r * 2);
	rings(MOON_RINGS, ox, my, s.Rm, true);

	for (const [o, v, a, k] of [[s.back, 0.09, 26, 18], [s.front, 0.12, -20, -4]]) put(o, -60 + a * sin(time * v), h - k - o.H / q + 3 * sin(time * v * 2.3), 0, 1, 0);
	ctx.globalAlpha = 1;
	ctx.drawImage(s.calm, 0, 0, w, h);
}

const ease = (v, to, dt, rate) => abs(to - v) < 0.004 ? to : v + (to - v) * (1 - exp(-dt * rate));
function frame(now) {
	requestAnimationFrame(frame);
	const t0 = clock();
	if (job) {  // a new picture is made in slices, while the old one goes on; only the very first has the time to itself
		let r;
		do r = job.next(); while (!r.done && clock() - t0 < (S ? 18 : 110));
		if (r.done) swap(r.value);
	}
	if (!S) return;
	const busy = doing !== 'idle' || write > 0 || think > 0 || burst < 2 || glint < 5.5 || fade > 0 || job || moonX !== moonTo || lid || smile !== smiling;
	if (now - last < max(busy ? 0 : 30, cost * 1.4)) return;  // a slow browser gets fewer pictures, not a full processor
	const dt = last ? min((now - last) / 1000, 0.1) : 0, slow = reduced ? 0.15 : 1;
	last = now;
	const thinking = doing !== 'idle' && doing !== 'writing';
	think = ease(think, thinking ? 1 : 0, dt, 2.2); write = ease(write, doing === 'writing' ? 1 : 0, dt, 1.8);
	trail = ease(trail, doing === 'writing' ? 1 : 0, dt, 1.1);
	time += dt * slow * SPEED; phase = (phase + dt * slow * SPEED * (0.16 + think * 0.3)) % TAU;
	spin += dt * slow * SPEED * (0.5 + think * 5 + write * 1.6); orbit += dt * slow * SPEED * (0.02 + think * 0.1 + write * 0.28); orbit2 = (orbit2 + dt * slow * SPEED * 1.15 * max(trail, 0.1)) % TAU;
	burst += dt; if (GLINT_EVERY > 0 && !reduced) { glint += dt; if (glint > GLINT_EVERY) glint = 0; }
	moonX = ease(moonX, moonTo, dt, 3.5); if (abs(moonX - moonTo) < 0.5) moonX = moonTo;
	// Faces: an eye or a mouth is engraved anew when it moves
	smile = ease(smile, smiling, dt, 2); if (smiling && burst > 6) smiling = 0;
	blink -= dt; if (blink < 0) { blink = BLINK_EVERY > 0 && !reduced ? BLINK_EVERY * (0.5 + random()) : 1e9; lid = 0.001; }
	if (lid) { lid += dt / 1.1; if (lid > 1) lid = 0; }
	const lids = round(8 * (0.38 + 0.62 * sin(lid * PI))) / 8, sm = round(smile * 6) / 6, eye = round(max(think, write * 0.9) * 7) / 7;
	if (job) {} else if (touch) { do if (touch.next().done) touch = null; while (touch && clock() - t0 < 6); }
	else if (lids !== sun.lid) { sun.lid = lids; touch = touchUp(S.disc, -0.5, -0.24, 1, 0.26); }
	else if (sm !== sun.smile) { sun.smile = sm; touch = touchUp(S.disc, -0.72, -0.1, 1.44, 0.8); }
	else if (sm !== moon.smile) { moon.smile = sm; touch = touchUp(S.moon, -0.62, -0.08, 0.68, 0.52); }
	else if (eye !== moon.eye) { moon.eye = eye; touch = touchUp(S.moon, -0.58, -0.34, 0.5, 0.42); }
	paint();
	if (fade > 0) { fade = max(0, fade - dt / 0.7); ctx.globalAlpha = smooth(0, 1, fade); ctx.drawImage(old, 0, 0, w, h); ctx.globalAlpha = 1; if (!fade) old = null; }
	cost = job ? 0 : clock() - t0;
}

function swap(s) {
	if (S) { old = sheet(board.width, board.height); pen(old).drawImage(board, 0, 0); fade = 1; }
	job = null; S = s;
	board.width = round(w * dpr); board.height = round(h * dpr);
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	moonX = moonTo = moonPlace();
	calm(s);
}
function start() {
	if (!w || !h) return;
	// The faces rest meanwhile: the reliefs that are kept are those of the resting faces
	sun.lid = 0.375; sun.smile = moon.smile = moon.eye = 0; touch = null;
	job = build();
}

self.onmessage = ({ data: d }) => {
	const t = d.type, first = t === 'init';
	if (first || t === 'motion') reduced = !!d.reducedMotion;
	if (first || t === 'layout') {
		col = d.column || null;
		if (S && !job) { moonTo = moonPlace(); calm(S); }
	}
	if (first) { board = d.canvas; ctx = board.getContext('2d'); requestAnimationFrame(frame); }
	if (first || t === 'theme') { look = first ? d.theme : d; night = !look || look.dark !== false; }
	if (first || t === 'resize') { w = d.width; h = d.height; dpr = min(2, d.dpr || 1); }
	if (first || t === 'theme' || t === 'resize') start();
	if (t === 'activity') {
		if (d.state === 'idle' && doing !== 'idle' && d.ended === 'done') { smiling = 1; burst = reduced ? 2 : 0; }
		doing = d.state;
	}
};
