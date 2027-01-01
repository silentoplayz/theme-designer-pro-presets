/**
 * Title: Northern Cabin
 * Description: A painted winter night with a cabin and an aurora; in Light a clear morning. The reindeer and the husky notice when the AI thinks, the aurora rolls while it writes (in Light ice crystals glitter), and a star falls when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const AURORA = 0.8;  // brightness of the aurora (0-1.2)
const AURORA_SPEED = 1;  // how fast the aurora moves (0-3)
const MIRROR = 0.8;  // the aurora on the ice (0-1)
const BRUSH = 1;  // size of the brush strokes (0.6-2)
const RELIEF = 0.8;  // how much the paint stands out (0-2)
const STARS = 46;  // stars that twinkle, in Dark (0-90)
const SNOW = 0.7;  // how much snow falls at a time (0-1)
const SNOW_EVERY = 75;  // seconds between snowfalls (20-300)
const SMOKE = 0.8;  // smoke from the chimney (0-1)
const SWAY = 1;  // how far the lantern swings (0-3)
const GLITTER = 0.8;  // ice crystals in the air, in Light (0-1)
const METEOR_EVERY = 70;  // seconds between shooting stars; 0 for none (0-300)
const TEXT_CALM = 1;  // how quiet it is behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the aurora's colors from the theme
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

const { floor, round, max, min, abs, sin, cos, ceil, hypot, pow, atan2, sqrt, PI } = Math, TAU = PI * 2;
let canvas, ctx, w = 0, h = 0, dpr = 1, R = 1, u = 1, last = 0, held = 0, time = 0, theme, reduced = false, dark = true, C;
let state = 'idle', wake = 0, write = 0, roll = 0, star = -1, starX, starY, starWait = 20, glowT = -1, slide = -1, swayT = 0, auroraT = -9, snowT = 52;
let seed = 1;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (s) => { if (s.map) return s; const n = parseInt(s.slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a) => `rgba(${c.map(round).join()},${a})`;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const hash = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
const make = (a, b) => { const c = new OffscreenCanvas(max(1, ceil(a)), max(1, ceil(b))); return [c, c.getContext('2d', { willReadFrequently: true })]; };

// The two palettes, by what they paint
// sky 6, far 4, mid 3, ice 3, snow 4, fir 3, load 3, log 4, wood 3, red 3, lit 3, deer 4, horn 1, dog 3, stone 2, ink 1 colors
const KINDS = 'sky6 far4 mid3 ice3 snow4 fir3 load3 log4 wood3 red3 lit3 deer4 horn1 dog3 stone2 ink1';
const NIGHT = '070a2c 0c164a 14296a 1d4684 2f6c9a 4a8fa8 1d3474 2a4c93 6fa3cf a5d8dc 1a3468 244a80 35659a 2c6a8e 173f70 0e2350 7ab2e0 426fb8 2a4a94 182c6a 0a1c3e 12345a 1d5068 3b62ac 6c9fda b4e0ee 3a2034 6e3c34 a8623a e09a54 33203c 5f3c44 946250 6e2340 b23a48 e2685a ff9a3c ffc862 fff2b8 33243c 5e4048 8a6258 c8b4b4 d8b08c 2a3050 5a6a90 c4d6ec 3a3c5c 6a6c8a 0c1030';
const DAY = '8cc6f0 a9d6f5 c9e6f7 e6eef4 fde3da ffe8c6 a3b4e6 c3cdf2 ffb89e ffdfa8 9dbbdc b4cfe8 cfe2f2 c4ecf4 a2daee 84c4e6 ffffff f0f6fe cfe0f7 a9c6ee 1f5a5a 2f7a68 4b9a78 a6c4ee e2edfb ffffff 7a4234 a8643c d08c50 f4bc78 7a5348 a87858 d2a070 b0303c dc4c48 f7846a ffb04c ffd27a fff4c8 6a4638 94664a bc8c64 f2e4d6 a07850 4c5874 8a9ab8 ffffff 8a8ca8 b6b6c8 2a2440';

// One stroke: hairs beside each other, each with its own length and load of paint
const hair = new Float32Array(4096);
function dab(D, T, W, H, x, y, ca, sa, la, lb, r, wide, cr, cg, cb, a0, j, hairs, h0) {
	const La = la + r * 1.1, Lb = lb + r * 0.6, ey = abs(sa) * max(La, Lb) + abs(ca) * wide, y1 = min(H - 1, ceil(y + ey)), is = abs(sa) > 0.01 ? 1 / sa : 0, ic = abs(ca) > 0.01 ? 1 / ca : 0, per = 1 / wide, soft = 2 / r;
	for (let py = max(0, floor(y - ey)); py <= y1; py++) {
		const dy = py - y; let lo = -1e4, hi = 1e4;  // the part of this row that the stroke covers
		if (is) { const m = dy * ca * is, d = abs(wide * is); lo = m - d; hi = m + d; }
		if (ic) { const a = (La - dy * sa) * ic, b = (-Lb - dy * sa) * ic; lo = max(lo, min(a, b)); hi = min(hi, max(a, b)); }
		const x1 = min(W - 1, x + hi | 0);
		for (let px = max(0, ceil(x + lo)), o = (py * W + px) * 4; px <= x1; px++, o += 4) {
			const dx = px - x, along = dx * ca + dy * sa, across = (dy * ca - dx * sa) * per, k = h0 + ((across + 1) * 0.5 * hairs | 0), tooth = hair[k];
			const left = along > 0 ? la + r * (0.2 + hair[k + 60] * 0.9) - along : lb + r * (0.1 + hair[k + 90] * 0.5) + along, b = (1 - (across < 0 ? -across : across)) * wide * 0.8;
			if (left <= 0 || b <= 0) continue;
			let a = left * soft + 0.2; a = (a > 1 ? 1 : a) * (b > 1 ? 1 : b) * (0.72 + 0.28 * tooth);
			const t = (tooth - 0.5) * 11 * j;
			D[o] += (cr + t - D[o]) * a; D[o + 1] += (cg + t - D[o + 1]) * a; D[o + 2] += (cb + t - D[o + 2]) * a; D[o + 3] += (a0 - D[o + 3]) * a;
			if (a > 0.3) T[o >> 2] = 70 + tooth * 60 + (across > 0.7 ? 34 : 0);
		}
	}
}

/* ── The brush: a flat picture is painted over in strokes, from broad to fine, each in the color it finds below it ── */
function* paint(src, brush, fine, flow, calm, passes = 3) {
	const W = src.width, H = src.height, S = new Uint8ClampedArray(W * H * 4), D = new Float32Array(S.length), T = new Uint8Array(W * H).fill(90), out = new OffscreenCanvas(W, H), to = out.getContext('2d'), from = src.getContext('2d');
	for (let y = 0; y < H; y += 32) {
		const o = y * W * 4, n = min(32, H - y); S.set(from.getImageData(0, y, W, n).data, o);
		for (let i = o; i < o + n * W * 4; i += 4) { const a = S[i + 3] / 255; if (a < 1) { S[i] *= a; S[i + 1] *= a; S[i + 2] *= a; } }
		if (late()) yield;
	}
	const at = (x, y) => (clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4;
	const lum = (i) => S[i] * 0.4 + S[i + 1] * 0.45 + S[i + 2] * 0.15 + S[i + 3] * 0.35;
	const off = (A, i, r, v, b, a) => abs(A[i] - r) + abs(A[i + 1] - v) + abs(A[i + 2] - b) + abs(A[i + 3] - a) * 0.7;
	seed = 77; for (let i = 0; i < 4096; i++) hair[i] = rnd();
	for (let pass = 0; pass < passes; pass++) {
		const r = max(1.1, brush * [1, 0.4, 0.125][pass] * (pass ? fine : 1)), step = r * [0.95, 1.05, 1.15][pass], nx = ceil(W / step), ny = ceil(H / step), n = nx * ny;
		// Every place once, in a mixed order
		let jump = floor(n * 0.618) | 1; const gcd = (a, b) => b ? gcd(b, a % b) : a; while (gcd(jump, n) > 1) jump += 2;
		for (let q = 0, c = 0; q < n; q++, c = (c + jump) % n) {
			if (!(q & 63) && late()) yield;
			const x = (c % nx + rnd()) * step, y = (floor(c / nx) + rnd()) * step, i = at(x, y), a0 = S[i + 3];
			if (x >= W || y >= H || (!a0 && !D[i + 3])) continue;
			let cr = S[i], cg = S[i + 1], cb = S[i + 2];
			if (pass && off(D, i, cr, cg, cb, a0) < [0, 30, 34][pass] && rnd() > [0, 0.07, 0.01][pass]) continue;
			const e = max(1, r * 0.7), gx = lum(at(x + e, y)) - lum(at(x - e, y)), gy = lum(at(x, y + e)) - lum(at(x, y - e));
			const an = hypot(gx, gy) > 14 ? atan2(gx, -gy) : flow(x, y) + (rnd() - 0.5) * 0.5, ca = cos(an), sa = sin(an);
			// As long as the color below stays the same
			const full = r * (pass ? 2.6 + rnd() * 3.4 : 1.7 + rnd() * 2), lim = pass ? 46 : 62; let la = 0, lb = 0;
			while (la < full && off(S, at(x + ca * la, y + sa * la), cr, cg, cb, a0) < lim) la += e;
			while (lb < full && off(S, at(x - ca * lb, y - sa * lb), cr, cg, cb, a0) < lim) lb += e;
			const wide = pass < 2 && la + lb < r * 1.6 ? r * 0.6 : r, quiet = 0.12 + 0.88 * calm(x, y), j = a0 / 255 * quiet * (pass === 0 ? 1 : 0.8), v = (rnd() - 0.5) * 30 * j;
			cr += v + (rnd() - 0.5) * 26 * j; cg += v + (rnd() - 0.5) * 18 * j; cb += v + (rnd() - 0.5) * 22 * j;
			const hairs = min(63, max(3, round(wide * 0.9)));
			const h0 = rnd() * 3900 | 0;
			dab(D, T, W, H, x, y, ca, sa, la, lb, r, wide, cr, cg, cb, a0, j, hairs, h0);
		}
	}
	// Light on the ridges of the paint and the weave of the canvas. Under the text nothing is brighter than a limit in Dark, or darker than one in Light
	const cap = dark ? 62 : 226, rest = dark ? [9, 20, 56] : [246, 250, 254];
	for (let y = 0, o = 0; y < H; y++) {
		for (let x = 0; x < W; x++, o += 4) {
		const a = D[o + 3]; if (!a) continue;
		const v = calm(x, y), p = o >> 2, k = 255 / a, s = RELIEF * (0.45 + 0.55 * v) * ((T[p] - T[max(0, p - W - 1)]) * 0.1 + ((x + (y >> 1 & 1)) % 3 - 1) * ((y % 3) - 1) * 2.2);
		for (let c = o; c < o + 3; c++) D[c] = clamp((D[c] * 0.84 + S[c] * 0.16) * k + s, 0, 255);
		const l = (max(D[o], D[o + 1], D[o + 2]) + min(D[o], D[o + 1], D[o + 2])) / 2, t = max(dark ? 1 - cap / l : (cap - l) / max(25, 251 - l), 0.2) * (CALM_CHAT ? TEXT_CALM : 0) * (1 - v);
		if (t > 0) for (let c = 0; c < 3; c++) D[o + c] += (rest[c] - D[o + c]) * t;
		if (a > 246) D[o + 3] = 255;
		}
		// A strip is ready
		if (y % 16 === 15 || y === H - 1) { const top = y & ~15, k = top * W * 4; to.putImageData(new ImageData(new Uint8ClampedArray(D.subarray(k, o)), W, y + 1 - top), 0, top); if (late()) yield; }
	}
	return out;
}

// Everything is laid out from the window alone, so the picture is the same on every page. The units are those of a window of 2560 by 1300
const X = (x) => { const l = min(1000 * u, w * (x < 1560 && w > 1000 && w < 1900 ? 0.3 : 0.39)); return x < 1000 ? x * l / 1000 : x > 1560 ? w - (2560 - x) * l / 1000 : l + (x - 1000) / 560 * (w - l - min(1000 * u, w * 0.39)); };
const Y = (y) => h - (1300 - y) * u;
const side = (x) => w < 1000 ? 0.25 : x < w / 2 ? smooth(-70, 260, (w / 2 - x - min(470, w * 0.28)) * max(1, 2100 / w)) : smooth(-40, 270, x - w / 2 - clamp(w * 0.2, 300, 500));

/* ── Drawing the flat picture ── */
let g;
const ramp = (q, list) => { list.forEach(([p, c, a]) => q.addColorStop(p, css(rgb(c), a))); return q; };
const fade = (c, a) => css(rgb(c), a);
const fill = (c, p) => { g.fillStyle = c; g.fill(new Path2D(p)); };
const line = (c, wide, p) => { g.strokeStyle = c; g.lineWidth = wide; g.stroke(new Path2D(p)); };
const oval = (c, x, y, a, b, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
const put = (x, y, s, f) => { g.save(); g.translate(X(x), Y(y)); g.scale(u * s, u * s); f(); g.restore(); };
const down = (y0, y1, cols) => { const q = g.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => q.addColorStop(i / (cols.length - 1), c)); return q; };
function shine(x, y, r, c, a, flat = 1, how = dark ? 'screen' : 'source-atop') {
	g.save(); g.translate(x, y); g.scale(1, flat); g.globalCompositeOperation = how;
	g.fillStyle = ramp(g.createRadialGradient(0, 0, 0, 0, 0, r), [[0, c, a], [0.4, c, a * 0.45], [1, c, 0]]); g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
}
// Many shapes from one text: color, line width if it is a line, and the path, or @ and an oval. In units of two, to be short
const art = (s) => { g.scale(2, 2); s.split('|').forEach((e) => { const [, k, i, n, p] = /(.)(.)([\d.]*)(.*)/.exec(e), c = C[k][i]; p[0] === '@' ? oval(c, ...p.slice(1).split(' ').map(Number)) : n ? line(c, n, p) : fill(c, p); }); g.scale(0.5, 0.5); };
const veil = (v) => { g.globalAlpha = v; };
const spot = (c, x, y, a, b) => oval(c, X(x), Y(y), a * u, b * u), beam = (x, y, r, c, a, flat) => shine(X(x), Y(y), r * u, c, a, flat);
// A curve through points, given in tens, closed at the bottom of the window or as it is
function land(c, pts, open) {
	const p = new Path2D(), n = pts.length, px = (i) => X(pts[i] * 10), py = (i) => Y(pts[i] * 10); p.moveTo(px(0), py(1));
	for (let i = 2; i < n - 2; i += 2) p.quadraticCurveTo(px(i), py(i + 1), (px(i) + px(i + 2)) / 2, (py(i + 1) + py(i + 3)) / 2);
	p.lineTo(px(n - 2), py(n - 1));
	if (!open) { p.lineTo(px(n - 2), h + 9); p.lineTo(px(0), h + 9); }
	fill(c, p);
}

// A mountain: a shaded body, a lit flank toward the light, and ribs of snow and rock
function peak(x, top, wl, wr, base, far) {
	const f = C.far, y0 = Y(top), y1 = Y(base), H = y1 - y0, cx = X(x), rib = [];
	const body = new Path2D(); body.moveTo(cx, y0);
	const edge = (i, side) => body.lineTo(cx + side * u * (i / 8 + (rnd() - 0.5) * 0.13), y0 + H * pow(i / 8, 0.9) + (rnd() - 0.5) * 42 * u * min(1, i / 3));
	for (let i = 1; i < 9; i++) edge(i, wr);
	body.lineTo(cx - wl * u, y1); for (let i = 8; i > 0; i--) edge(i, -wl);
	fill(down(y0, y1, [f[far ? 1 : 0], f[1], C.mid[2]]), body);
	g.save(); g.clip(body);
	rib.push([0, 0]); for (let i = 1; i < 9; i++) rib.push([(rnd() - 0.62) * 0.34 * wl * u * i / 8 * (i % 2 ? 1.4 : 0.5), H * i / 8]);
	const lit = new Path2D(); rib.forEach(([a, b]) => lit.lineTo(cx + a, y0 + b)); lit.lineTo(cx + wr * u * 1.1, y1); lit.lineTo(cx + wr * u * 1.1, y0); lit.lineTo(cx, y0 - 9);
	fill(ramp(g.createLinearGradient(0, y0, 0, y1), [[0, f[3], 1], [0.35, f[2], 1], [1, f[2], 0]]), lit);
	for (let i = 0; i < 24; i++) {  // gullies on the lit side, streaks of light on the other
		const s = i % 3 ? 1 : -1, t = 0.12 + rnd() * 0.6, a = cx + s * (s > 0 ? wr : wl) * u * t * (0.2 + rnd() * 0.6), b = y0 + H * (t * 0.9 + 0.06), l = H * (0.1 + rnd() * 0.2), k = s * l * 0.5;
		veil(0.75 - t * 0.6); fill(s > 0 ? f[0] : f[2], `M${a} ${b}L${a + k + 9 * u} ${b + l}L${a + k - 11 * u} ${b + l * 0.9}Z`);
	}
	g.restore();
}

// A fir under snow: boughs from the ground up, each with a load of snow that is lit on the side of the light
function fir(x, base, H, half, sd, pale = 0) {
	seed = sd; const bx = X(x), by = Y(base), n = round(H / 64) + 3, tier = H * u / n; H *= u; half *= u;
	const tone = (c) => css(mix(rgb(c), rgb(C.mid[2]), pale), 1);
	const [d0, d1, d2] = C.fir.map(tone), [s0, s1, s2] = C.load.map(tone);
	fill(tone(C.wood[0]), `M${bx - tier * 0.2} ${by}L${bx} ${by - H * 0.6}L${bx + tier * 0.2} ${by}Z`);
	for (let i = n; i > 0; i--) {
		const t = i / n, y = by - H + H * 0.94 * t - tier * 0.5, wide = half * pow(t, 1.1), m = 3 + round(t * 4);
		for (let k = 0; k <= m; k++) {
			const q = (k % 2 ? -1 : 1) * (1 - k / (m + 0.6)) + (rnd() - 0.5) * 0.12, len = max(tier * 0.26, wide * (0.5 + rnd() * 0.16)), th = tier * (0.5 + rnd() * 0.18);
			const a = q * 0.72 + (rnd() - 0.5) * 0.12, ex = bx + q * wide * 0.6, ey = y + abs(q) * wide * 0.3, tilt = (q < 0 ? -1 : 1) * min(0.75, abs(a)), rx = len * (0.62 + 0.2 * abs(q)), lx = q > -0.2 ? 1 : 0.55;
			oval(d0, ex, ey + th * 0.35, rx, th * 0.78, tilt);
			g.strokeStyle = k % 3 ? d1 : d2; g.lineWidth = max(1, tier * 0.075); g.beginPath();
			for (let e = -5; e <= 5; e++) { const px = ex + cos(tilt) * rx * e / 5.6, py = ey + sin(tilt) * rx * e / 5.6 + th * 0.35; g.moveTo(px, py); g.lineTo(px + e * th * 0.05 + q * th * 0.3, py + th * (0.75 + rnd() * 0.3) * sqrt(1 - e * e / 40)); }
			g.stroke();
			oval(s0, ex, ey - th * 0.1, rx * 0.9, th * 0.74, tilt);
			oval(s1, ex + rx * 0.06, ey - th * 0.28, rx * 0.8 * lx, th * 0.54, tilt);
			if (q > -0.45) oval(s2, ex + rx * 0.16, ey - th * 0.46, rx * 0.56 * lx, th * 0.3, tilt);
		}
	}
	fill(d0, `M${bx - tier * 0.3} ${by - H + tier * 1.1}L${bx} ${by - H - tier * 0.3}L${bx + tier * 0.3} ${by - H + tier * 1.1}Z`); oval(s1, bx, by - H + tier * 0.4, tier * 0.15, tier * 0.6); oval(s2, bx + tier * 0.05, by - H + tier * 0.3, tier * 0.07, tier * 0.4);
}

function pane(p, bars, deep) {  // a lit window, with its frame and cross
	fill(C.lit[0], p); fill(C.lit[2], deep);
	line(C.log[0], 9, p); line(C.log[3], 4, p); line(C.log[0], 4, bars);
}

function cabin() {
	const s = C.snow, l = C.log;
	const gable = 'M-230 0L40 18V-190L-95 -350L-230 -178Z', wall = 'M40 18L332 -8V-184L40 -190Z';
	// Chimney
	fill(C.stone[0], 'M170 -380V-506H232V-380Z'); fill(C.stone[1], 'M198 -380V-506H232V-380Z');
	// Logs on both walls
	for (const [p, x0, y0, x1, y1, k] of [[gable, -230, 0, 40, 18, 0], [wall, 40, 18, 332, -8, 1]]) {
		fill(l[1], p); g.save(); g.clip(new Path2D(p));
		for (let j = 0; j < 18; j++) {
			const a = y0 - j * (k ? 20.8 : 19.5), b = y1 - j * (k ? 17.6 : 20.8);
			line(l[k ? 2 : 1], 15, `M${x0} ${a - 9}L${x1} ${b - 9}`); line(l[k ? 3 : 2], 4, `M${x0} ${a - 14}L${x1} ${b - 13}`); line(l[0], 4, `M${x0} ${a}L${x1} ${b}`);
		}
		g.restore();
	}
	for (let j = 0; j < 10; j++) { oval(l[0], 41, 8 - j * 20.8, 13, 11); oval(l[2], 42, 7 - j * 20.8, 9, 8); oval(l[3], 42, 7 - j * 20.8, 4, 4); oval(l[0], -229, -9 - j * 19, 9, 10); oval(l[1], -229, -10 - j * 19, 6, 7); }
	// Shade of the roof on the walls
	veil(0.45); fill(C.ink[0], 'M40 -190L332 -184V-150L40 -154ZM-230 -178L-95 -350L40 -190V-150L-95 -306L-230 -140Z'); veil(1);
	// Windows and the door
	pane('M-206 -62V-128L-132 -128V-58Z', 'M-169 -128V-60M-206 -95L-132 -93', 'M-198 -66V-106Q-170 -130 -140 -106V-62Z');
	pane('M92 -52V-126L160 -127V-56Z', 'M126 -126V-54M92 -89L160 -91', 'M98 -56V-104Q126 -130 154 -104V-60Z');
	pane('M240 -62V-128L302 -128V-67Z', 'M271 -128V-64M240 -95L302 -97', 'M246 -66V-106Q270 -130 296 -106V-70Z');
	pane('M-117 -236A22 22 0 1 1 -73 -236A22 22 0 1 1 -117 -236Z', 'M-95 -258V-214M-117 -236H-73', 'M-110 -236A15 15 0 1 1 -80 -236Z');
	fill(l[0], 'M-88 10V-140L-14 -136V16Z'); fill(C.red[1], 'M-80 9V-132L-22 -129V14Z'); fill(C.red[0], 'M-80 9V-132L-72 -132V10Z');
	line(C.red[0], 2.5, 'M-64 10V-130M-50 10V-130M-36 10V-130');
	fill(C.lit[1], 'M-63 -72V-112L-38 -110V-71Z'); line(l[0], 4, 'M-63 -72V-112L-38 -110V-71ZM-50 -111V-72'); oval(C.lit[2], -30, -56, 4, 4);
	line(C.fir[1], 9, 'M-64 -50a13 13 0 1 0 26 0a13 13 0 1 0 -26 0');
	line(s[0], 11, 'M-212 -56L-126 -52M86 -46L166 -50M234 -56L308 -61'); line(s[2], 4, 'M-212 -50L-126 -46M86 -40L166 -44M234 -50L308 -55');
	// The skis and poles against the wall
	line(C.red[2], 9, 'M178 6L220 -128Q224 -142 234 -140'); line(C.lit[1], 9, 'M226 6L184 -128Q180 -142 170 -140'); line(l[0], 4, 'M196 -50h12M164 4L174 -104M240 2L232 -104');
	// The porch
	fill(C.wood[1], 'M-262 2L58 26V46L-276 20Z'); fill(C.wood[2], 'M-240 -4L44 16L60 27L-268 3Z');
	fill(C.wood[0], 'M-102 34L2 42V70L-106 62Z'); fill(C.wood[2], 'M-98 36L0 44L4 56L-108 48Z'); fill(s[1], 'M-98 36L-60 39L-66 50L-108 48Z');
	line(C.wood[0], 13, 'M-252 14V-160'); line(C.wood[2], 6, 'M-249 14V-160'); line(C.wood[1], 7, 'M-250 -44L-112 -36M-250 -18L-112 -10'); line(C.wood[0], 6, 'M-218 -42V6M-184 -40V8M-150 -38V10M-114 -40V14'); line(s[0], 7, 'M-250 -50L-112 -42');
	// The roof: thick snow with a round edge, and a board below it
	line(l[0], 15, 'M-274 -140L-95 -366L64 -166L352 -158'); line(l[3], 4, 'M-270 -136L-95 -356L62 -160');
	const top = 'M-98 -420Q80 -428 254 -408Q288 -400 306 -368L392 -196Q400 -160 366 -160L96 -164Q60 -164 44 -184L-96 -374L-262 -156Q-282 -132 -304 -150Q-314 -166 -296 -190L-132 -404Q-118 -420 -98 -420Z';
	fill(down(-424, -150, [s[0], s[0], s[1], s[1]]), top);
	g.save(); g.clip(new Path2D(top));
	line(s[2], 15, 'M396 -158L94 -162Q56 -160 40 -184L-96 -372L-264 -150Q-284 -126 -310 -150'); fill(fade(s[2], 0.7), 'M-96 -400L50 -206Q70 -184 100 -184L120 -184Q76 -196 60 -222L-70 -410Z');
	veil(0.6); for (const p of ['M-20 -380Q60 -330 130 -330Q60 -300 20 -320Z', 'M180 -372Q250 -330 300 -240Q240 -270 200 -330Z', 'M120 -240Q210 -220 330 -214Q220 -190 130 -206Z']) fill(s[1] === '#f0f6fe' ? s[2] : s[1], p); veil(1);
	g.restore();
	line(C.load[2], 4, 'M-128 -404Q-116 -418 -98 -418Q80 -426 254 -406');
	fill(s[0], 'M160 -502Q156 -534 200 -534Q246 -534 242 -502Q200 -490 160 -502Z'); fill(s[2], 'M160 -504Q200 -490 242 -504L238 -494Q200 -484 164 -494Z');
	seed = 5; for (let i = 0; i < 24; i++) { const x = 88 + i * 12; fill(C.load[2], `M${x} -162h7l-3 ${10 + rnd() * 26}Z`); }
	// Snow against the walls
	fill(s[1], 'M70 30Q100 -2 160 6Q220 -14 340 -22Q372 -6 376 30Z'); fill(s[0], 'M88 20Q116 -2 160 6Q220 -12 320 -18Q260 2 160 18Z');
}

function reindeer() {
	const d = C.deer;
	fill(d[0], 'M-56 -110Q-64 -70 -44 -58Q-46 -30 -46 0H-34Q-30 -34 -28 -58Q-18 -80 -12 -100ZM54 -106Q58 -60 60 0H71Q72 -50 78 -106Z');
	fill(d[1], 'M-84 -124Q-92 -82 -70 -60Q-74 -30 -75 0H-61Q-56 -34 -53 -58Q-38 -76 -28 -104ZM30 -104Q36 -60 35 0H48Q51 -50 60 -98Z');
	fill(C.ink[0], 'M-75 -9h13l2 9h-17ZM-47 -9h13l2 9h-17ZM35 -9h13l2 9h-17ZM59 -9h13l2 9h-17Z');
	const b = 'M-86 -126Q-82 -160 -42 -160Q8 -152 40 -168Q58 -180 68 -212L108 -204Q108 -150 84 -114Q66 -86 30 -88Q-10 -78 -50 -90Q-88 -94 -86 -126Z';
	fill(d[1], b); g.save(); g.clip(new Path2D(b));
	fill(d[2], 'M-90 -170H110V-140Q60 -128 30 -140Q-20 -138 -60 -128Q-80 -120 -90 -130Z'); fill(d[3], 'M66 -216L112 -206Q112 -140 74 -96Q44 -96 52 -122Q74 -150 66 -216Z'); fill(d[2], 'M66 -216L82 -212Q86 -160 60 -124Q72 -160 66 -216Z'); fill(d[3], 'M-92 -140Q-74 -132 -78 -96L-92 -96Z');
	g.restore();
	line(C.load[2], 4, 'M-82 -140Q-76 -159 -42 -159Q8 -151 40 -167');
	oval(d[3], -88, -132, 7, 12, 0.4);
}
function horns(p) { line(C.deer[0], 10, p); line(C.horn[0], 6.5, p); }
function headSide() {
	const d = C.deer;
	veil(0.75); line(C.deer[1], 7, 'M108 -234C92 -270 56 -292 62 -338C66 -368 96 -384 124 -388M66 -322C50 -346 34 -352 26 -356M78 -362C70 -384 58 -392 50 -398'); veil(1);
	horns('M94 -234C70 -270 28 -290 34 -342C38 -376 74 -396 104 -402M38 -326C26 -350 6 -360 -6 -364M46 -368C38 -392 22 -402 12 -408M72 -390C74 -408 66 -420 60 -426M90 -242C108 -262 126 -262 140 -276M122 -264C128 -274 128 -284 125 -290');
	fill(d[0], 'M88 -226Q62 -244 48 -232Q62 -214 88 -216Z');
	fill(d[1], 'M66 -206Q74 -240 104 -238Q126 -232 154 -210Q164 -198 156 -189Q140 -182 120 -188Q104 -182 96 -174Z'); fill(d[2], 'M80 -226Q96 -240 112 -234Q134 -226 150 -210Q120 -214 80 -214Z'); fill(d[3], 'M140 -206Q160 -208 158 -192Q148 -184 132 -188Z');
	oval(C.ink[0], 155, -200, 5, 5); oval(C.ink[0], 112, -217, 4.5, 4.5); oval('#fff', 113, -219, 1.5, 1.5);
}
function headFront() {
	const d = C.deer, half = (m) => {
		g.save(); g.translate(88, 0); g.scale(m, 1); g.translate(-88, 0);
		horns('M98 -240C118 -276 168 -286 164 -344C162 -374 140 -394 122 -406M162 -326C178 -344 192 -348 202 -350M160 -362C174 -380 186 -386 194 -388M146 -388C152 -404 152 -414 150 -422M102 -248C104 -268 118 -276 120 -292');
		fill(d[0], 'M104 -226Q128 -244 144 -230Q128 -212 104 -216Z'); g.restore();
	};
	half(-1); half(1);
	fill(d[1], 'M66 -236Q88 -252 110 -236Q114 -212 104 -186Q100 -170 88 -170Q76 -170 72 -186Q62 -212 66 -236Z'); fill(d[2], 'M76 -240Q88 -246 100 -240Q102 -210 96 -190H80Q74 -210 76 -240Z');
	oval(d[3], 88, -184, 14, 13); oval(C.ink[0], 88, -188, 9, 6.5); for (const x of [72, 104]) { oval(C.ink[0], x, -216, 4.5, 5); oval('#fff', x + 1, -218, 1.6, 1.6); }
}

function husky() {
	const d = C.dog;
	oval(fade(C.snow[3], 0.8), -4, 2, 108, 15); oval(d[0], 0, -42, 90, 46); oval(d[1], 2, -34, 86, 38); oval(d[0], -8, -62, 62, 24, -0.08);
	line(C.load[1], 4, 'M-70 -66Q-30 -92 30 -84');
	fill(d[2], 'M-84 -22Q-50 2 20 0Q84 0 86 -26Q40 -12 -10 -18Z');
	oval(d[0], 44, -40, 35, 30); fill(d[2], 'M16 -34Q24 -52 40 -42L44 -58L50 -42Q66 -54 74 -34Q74 -10 44 -8Q18 -10 16 -34Z');
	line(C.ink[0], 3.5, 'M24 -32q7 6 14 1M52 -31q7 5 14 -1'); oval(C.ink[0], 45, -20, 7, 5);
	// The tail comes round the front and lies over the nose
	const t = 'M-88 -44Q-98 -6 -52 2Q-4 10 34 -2Q58 -8 60 -20Q48 -30 30 -24Q-8 -16 -46 -24Q-66 -30 -88 -44Z';
	line(d[0], 6, t); fill(d[1], t); fill(d[2], 'M-50 -16Q-8 -10 32 -20Q50 -26 57 -19Q54 -8 32 -5Q-4 4 -44 -4Z');
}
const ear = () => { fill(C.dog[0], 'M-13 4Q-8 -22 2 -36Q13 -18 13 4Z'); fill('#c89098', 'M-6 2Q-3 -14 2 -24Q7 -12 7 2Z'); };

function sled() {
	line(C.wood[0], 8, 'M-108 0H62Q104 0 106 -40Q104 -62 84 -58'); line(C.wood[2], 3, 'M-108 -3H62Q100 -3 102 -40'); line(C.wood[1], 7, 'M-80 -2V-34M-10 -2V-34M56 -2V-34');
	line(C.red[0], 12, 'M-112 -36H88'); line(C.red[2], 5, 'M-112 -39H88');
	for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) oval(C.log[[0, 3, 2][k]], [-66, -36, -6, -52, -21][i], i < 3 ? -54 : -79, 16 - k * 5, 15 - k * 4.5);
	fill(C.red[1], 'M14 -42Q16 -78 44 -78Q74 -76 76 -42Z'); line(C.lit[1], 4, 'M30 -76V-42M58 -76V-42'); fill(C.snow[0], 'M-72 -90Q-38 -108 -4 -90Q-36 -84 -72 -90Z');
}

function boat() {
	const s = C.snow, r = C.red;
	oval(fade(s[3], 0.7), 0, 4, 128, 12); fill(r[0], 'M-122 -52Q0 -26 124 -60Q116 -22 86 2H-84Q-112 -16 -122 -52Z'); fill(r[1], 'M-120 -48Q0 -22 122 -56Q116 -36 108 -24Q0 2 -108 -22Z'); fill(C.deer[3], 'M-121 -52Q0 -26 124 -60L122 -50Q0 -16 -118 -42Z');
	line(r[0], 3, 'M-106 -22Q0 2 106 -24'); fill(s[1], 'M-116 -52Q-60 -76 -20 -50Q40 -76 110 -58Q0 -24 -116 -52Z'); fill(s[0], 'M-100 -54Q-60 -72 -24 -50Q40 -70 96 -58Q0 -38 -100 -54Z');
	line(C.wood[2], 6, 'M-40 -52L66 -94'); fill(C.wood[2], 'M60 -96L98 -112L100 -102L66 -88Z'); fill(s[0], 'M-104 6Q-60 -8 0 0Q60 -8 112 4Q60 16 0 12Q-60 16 -104 6Z');
}

function pier() {
	const s = C.snow, t = C.wood;
	for (const [x, y, k] of [[196, -42, 0.8], [110, -24, 0.9], [20, -4, 1]]) { line(t[0], 15 * k, `M${x} ${y - 20}V${y + 58 * k}`); oval(s[1], x, y + 58 * k, 17 * k, 5 * k); }
	fill(t[1], 'M-90 22L240 -52V-38L-90 42Z'); fill(s[1], 'M-90 22L-40 -22L244 -72L240 -50Z'); fill(s[0], 'M-90 18L-40 -24L244 -74L236 -62Z'); for (let i = 0; i < 9; i++) line(t[2], 4, `M${-70 + i * 33} ${19 - i * 7.4}v15`);
	for (const [x, y, k] of [[226, -76, 0.8], [66, -44, 1]]) { line(t[0], 17 * k, `M${x} ${y + 34}V${y - 26 * k}`); line(t[2], 6 * k, `M${x + 4} ${y + 32}V${y - 26 * k}`); oval(s[0], x, y - 28 * k, 14 * k, 9 * k); }
	line(t[2], 3, 'M66 -56Q150 -46 226 -86');
}

function* scene() {
	const s = C.snow, m = C.mid; seed = 31;
	peak(930, 590, 330, 420, 830, 1); peak(1400, 660, 360, 400, 830, 1); peak(760, 500, 260, 300, 830, 0); peak(210, 470, 320, 300, 830, 0); peak(500, 372, 380, 390, 840, 0);
	yield* rest();
	// Hills and a wood across the lake, in mist
	land(down(Y(700), Y(830), [m[1], m[2]]), [0, 74, 20, 76, 42, 79, 70, 77, 100, 79, 130, 78, 160, 76, 190, 70, 220, 69, 256, 66]);
	veil(0.8); for (let i = 0; i < 150; i++) { const x = i * 17.5 + rnd() * 12, t = 26 + rnd() * 50, q = 9 + t * 0.14; put(x, 812, 1, () => fill(m[i % 3 ? 0 : 1], `M0 ${-t}L${q} 0H${-q}Z`)); } veil(1);
	yield* rest();
	// The lake. In Dark it lets the mirrored aurora through
	g.clearRect(0, Y(808), w, h);
	g.fillStyle = down(Y(808), Y(1230), [0, 1, 1, 2].map((i) => fade(C.ice[i], dark ? [0.36, 0.12, 0.4][i] : 1))); g.fillRect(0, Y(808), w, h);
	for (const [x, q, n] of [[190, 230, 9], [500, 250, 14], [760, 190, 9], [930, 230, 6]]) for (let k = 0; k < n; k++) { veil((dark ? 0.26 : 0.4) * (1 - k / n)); spot(C.far[k % 3 ? 2 : 1], x + (rnd() - 0.5) * 50, 818 + k * 16, q * (1 - k / n * 0.75), 8 + k * 0.5); }  // the peaks upside down
	for (let i = 0; i < 26; i++) { const t = rnd(), y = 818 + t * t * 360; veil(0.35 + t * 0.4); spot(s[i % 2], rnd() * 2000, y, (40 + 190 * t), (2 + 9 * t)); } veil(1);
	seed = 9; for (let i = 0; i < 9; i++) { let x = X(420 + i * 150), y = Y(850 + rnd() * 240), p = `M${x} ${y}`; for (let k = 0; k < 5; k++) { x += (30 + rnd() * 60) * u; y += (rnd() - 0.5) * 34 * u; p += `L${x} ${y}`; } line(fade(C.load[2], 0.6), 2.4 * u, p); }
	line(fade(s[0], 0.5), 3 * u, `M0 ${Y(809)}H${w}`);

	// The far shore at the right, with the wood behind the cabin
	land(down(Y(780), Y(1020), [s[1], s[2]]), [156, 129, 160, 112, 153, 103, 160, 95, 174, 90, 165, 86, 178, 82, 192, 80, 205, 78, 256, 76]);
	fir(1775, 880, 330, 92, 11, 0.35); fir(1880, 900, 470, 128, 12, 0.2); yield* rest(); fir(2030, 890, 400, 120, 13, 0.3); fir(2330, 880, 560, 150, 14, 0.25); yield* rest(); fir(2210, 890, 470, 130, 17, 0.3); fir(2480, 900, 700, 170, 15, 0.12);
	yield* rest();
	land(down(Y(930), Y(1200), [s[0], s[1], s[2]]), [125, 129, 142, 122, 159, 114, 173, 103, 188, 98, 208, 99, 230, 97, 256, 94]);
	yield* rest(); put(2150, 1004, 1, cabin);

	yield* rest();
	// The left bank with the wood's edge
	land(down(Y(900), Y(1240), s), [0, 93, 16, 94, 33, 98, 52, 102, 64, 107, 74, 115, 98, 124]);
	fir(262, 1000, 520, 128, 21, 0.25); fir(150, 1020, 690, 168, 22, 0.1);
	yield* rest();
	put(694, 1000, 0.95, boat); put(560, 1106, 1, pier);
	spot(fade(s[3], 0.8), 430, 1032, 96, 9); put(430, 1034, 0.94, reindeer);

	yield* rest();
	// Drifts across the front
	land(down(Y(1080), Y(1300), s), [0, 106, 17, 108, 38, 113, 62, 118, 90, 123, 128, 124, 156, 121, 174, 113, 195, 109, 220, 110, 240, 107, 256, 105]);
	veil(0.75);
	land(s[2], [0, 115, 24, 116, 52, 123, 86, 127, 70, 128, 42, 125, 20, 121, 0, 120], 1); land(s[2], [156, 123, 174, 117, 194, 116, 212, 119, 200, 120, 180, 120, 164, 124], 1);
	veil(1); land(s[0], [170, 115, 186, 110, 204, 111, 196, 112, 182, 113], 1); land(s[0], [6, 108, 24, 109, 43, 115, 62, 118, 42, 117, 22, 112], 1);
	yield* rest();
	// The light from the windows on the snow
	const a = dark ? 0.8 : 0.2; beam(2040, 1084, 270, '#ff9a48', a, 0.28); beam(2330, 1058, 230, '#ff9a48', a, 0.28);
	put(2290, 1150, 1, sled); put(1990, 1164, 1.1, husky);
	yield* rest();
	fir(2600, 1290, 900, 260, 41); yield* rest(); fir(-10, 1296, 800, 240, 42);
	yield* rest();
	land(s[1], [233, 130, 242, 126, 256, 124]); land(s[1], [0, 126, 13, 127, 26, 130]);
	beam(2190, 910, 400, '#ff8a3c', dark ? 0.4 : 0.06);
}

function* skyPicture() {
	g.fillStyle = down(0, Y(840), C.sky); g.fillRect(0, 0, w, h); seed = 8;
	if (dark) {
		g.fillStyle = down(Y(800), h, ['#123a68', '#0b1c48']); g.fillRect(0, Y(808), w, h);
		for (let i = 0; i < 230; i++) { const x = rnd() * w, y = pow(rnd(), 1.2) * Y(660), r = (0.8 + pow(rnd(), 6) * 2.6) * max(0.7, u); oval(css([205, 226, 255], 0.35 + rnd() * 0.6), x, y, r, r); }
	} else {
		beam(1960, 270, 760, '#ffdcae', 1); spot('#fff3c4', 1960, 270, 62, 62); spot('#fffdf0', 1960, 270, 48, 48);
		for (const [x, y, q] of [[330, 250, 1], [150, 400, 0.7], [1560, 180, 0.6], [2260, 420, 0.9], [1000, 330, 0.6]]) for (let i = 0; i < 9; i++) { const b = (1 - pow((i - 4) / 5, 2)) * 26 * q; spot(i % 3 ? '#fffaf6bf' : '#ffd6ce99', x + (i - 4) * 46 * q, y - b * 0.5 + rnd() * 9, 64 * q, max(2, b * 0.7)); }
	}
}

function* sprite(ww, hh, ox, oy, s, draw, brush, at) {  // a painted piece that moves: its picture and where its zero lies
	const k = s * u, [c, q] = make(ww * k * R, hh * k * R); g = q; g.scale(k * R, k * R); g.translate(ox, oy); g.lineCap = g.lineJoin = 'round'; draw();
	yield* rest(); return { c: brush ? yield* paint(c, brush * u * R, 0.7, () => 0.3, () => at ? side(X(at)) : 1) : c, w: ww * k, h: hh * k, x: -ox * k, y: -oy * k };
}
const glow = (c, a) => sprite(128 / u, 128 / u, 64 / u, 64 / u, 1, () => shine(0, 0, 64 / u, c, a, 1, 'source-over'));

// The picture is built in short turns, and frames go on between them. Meanwhile the old one goes on, with its own size and colors, and then the new one fades in over it
let due = 0, job = null, next, aim = '', old, oldA = 0, live = false, fog = 0, edge = 0, screen;
const late = () => performance.now() > due;
function* rest() { g.getImageData(0, 0, 1, 1); yield; }
const take = () => [w, h, u, R, C, dark, seed, g];
const give = (a) => { [w, h, u, R, C, dark, seed, g] = a; };
function ask(a, b, d) {
	if (aim === (aim = [a, b, dpr, d].join())) return;
	next = take(); next[0] = a; next[1] = b; next[5] = d; if (!job) setTimeout(work); job = build();
}
function work() {
	const now = take(); due = performance.now() + (live ? 12 : 120); give(next);
	if (!job.next().done) { next = take(); give(now); setTimeout(work); return; }
	job = null; old = new OffscreenCanvas(canvas.width, canvas.height); const o = old.getContext('2d');
	if (live) o.drawImage(canvas, 0, 0); else { o.fillStyle = dark ? '#0a1638' : '#f8fbfe'; o.fillRect(0, 0, old.width, old.height); }
	oldA = live = 1; auroraT = -1;
}

function* build() {
	u = clamp(min(h / 1300, w / 1150), 0.36, 2); R = min(dpr, sqrt(3.5e6 / (w * h)));
	C = {}; const all = (dark ? NIGHT : DAY).split(' ').map((c) => '#' + c); KINDS.split(' ').forEach((k) => { C[k.slice(0, -1)] = all.splice(0, k.slice(-1)); });
	const calm = (x, y) => C.lull_[(y / R / 4 | 0) * C.LW_ + (x / R / 4 | 0)];
	C.LW_ = ceil(w / 4) + 1; C.lull_ = new Float32Array(C.LW_ * (ceil(h / 4) + 1));
	for (let i = 0; i < C.lull_.length; i++) { const x = i % C.LW_ * 4, y = floor(i / C.LW_) * 4; C.lull_[i] = side(x + (field(x / 300, y / 130, 6) - 0.5) * 220 * u); if (!(i & 2047) && late()) yield; }
	const full = function* (f, flow, fine, quiet, passes) { const [c, q] = make(w * R, h * R); g = q; g.scale(R, R); g.lineCap = g.lineJoin = 'round'; yield; yield* f(); yield* rest(); return yield* paint(c, 19 * BRUSH * max(0.6, u) * R, fine, flow, quiet, passes); };
	const R1 = R; R *= 0.7;  // the sky is soft, so it is painted smaller
	C.sky_ = yield* full(skyPicture, (x, y) => (field(x / 420 / R, y / 260 / R, 4) - 0.5) * 2.2, dark ? 0.5 : 0.8, (x) => w < 1000 ? 0.25 : smooth(-260, 560, abs(x / R - w / 2) - min(440, w * 0.27)), 2);
	R = R1; C.front_ = yield* full(scene, (x, y) => (field(x / 260 / R, y / 90 / R, 9) - 0.5) * 1.1, 0.85, calm);
	const head = (f) => sprite(240, 280, 120, 250, 0.94, () => { g.translate(-88, 190); f(); }, 5, 500); C.head1_ = yield* head(headSide); C.head2_ = yield* head(headFront);
	C.ear1_ = yield* sprite(40, 50, 20, 40, 1.15, ear, 4, 2030); 
	C.lamp_ = yield* sprite(50, 90, 25, 4, 1, () => { line(C.ink[0], 3, 'M0 0V26'); fill(C.ink[0], 'M-15 34L0 22L15 34Z'); fill(C.lit[1], 'M-12 34H12L10 66H-10Z'); oval(C.lit[2], 0, 50, 6, 11); line(C.ink[0], 3, 'M-12 34L-10 66M12 34L10 66M-15 68H15M0 34V40'); fill(C.snow[0], 'M-16 33Q0 12 16 33Q0 26 -16 33Z'); });
	C.puffs_ = []; for (const n of [1, 2, 3]) C.puffs_.push(yield* sprite(130, 110, 65, 55, 1, () => { seed = n * 99; for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = rnd() * 30, x = cos(a) * r, y = sin(a) * r * 0.7 - i * 0.6; shine(x, y, 30 - i, mix(rgb(dark ? '#7488c4' : '#b4c4e6'), rgb(dark ? '#d4dcf4' : '#ffffff'), i / 13), 0.75, 1, 'source-over'); } }, 11));
	C.warm_ = yield* glow('#ffa040', dark ? 0.75 : 0.5); C.mist_ = yield* glow(dark ? '#122a5c' : '#d4e8f6', 0.75); C.sparkle_ = yield* sprite(24, 24, 12, 12, 1, () => { const p = 'M0 -11L2 -2L11 0L2 2L0 11L-2 2L-11 0L-2 -2Z'; if (!dark) line('#78bef2', 1, p); fill('#f4fbff', p); });
	C.trail_ = yield* sprite(300, 12, 285, 6, 1, () => { fill(ramp(g.createLinearGradient(-280, 0, 0, 0), [[0, '#96dcff', 0], [1, '#f4fcff', 1]]), 'M-280 0L-4 -3L0 -6L2 -2L9 0L2 2L0 6L-4 3Z'); });
	C.halo_ = yield* sprite(620, 620, 310, 310, 1, () => { g.fillStyle = ramp(g.createRadialGradient(0, 0, 200, 0, 0, 300), [[0, '#ffffff', 0], [0.3, '#ff9c8c', 0.5], [0.5, '#ffe8a0', 0.7], [0.68, '#a8d8ff', 0.45], [1, '#ffffff', 0]]); g.fillRect(-310, -310, 620, 620); });
	if (dark) auroraSheet();
}

/* ── The aurora: a ribbon seen from below, drawn in narrow upright strips. Where it folds the strips pile up and it is brighter ── */
const AH = 128, TONES = 24;
function auroraSheet() {
	const th = FOLLOW_THEME && theme && theme.colors, low = rgb(th ? th.accent2 : '#3ff094'), high = rgb(th ? th.accent3 : '#a67cf8'), q = make(TONES * 4, AH); C.sheet_ = q[0];
	for (let t = 0; t < TONES; t++) {
		const k = t / (TONES - 1), a = mix(low, [20, 222, 170], smooth(0.35, 1, k) * 0.8), top = mix(high, [244, 110, 190], smooth(0.5, 1, k)), gr = ramp(q[1].createLinearGradient(0, 0, 0, AH), [[0, top, 0], [0.3, top, 0.3], [0.55, mix(top, a, 0.55), 0.5], [0.8, a, 0.8], [0.93, mix(a, [220, 255, 200], 0.25), 1], [1, a, 0]]);
		q[1].fillStyle = gr; q[1].fillRect(t * 4, 0, 4, AH);
	}
	C.airC_ = (C.air_ = new OffscreenCanvas(ceil(w / 3), max(1, ceil(Y(800) / 3)))).getContext('2d');
	C.calmAir_ = new Float32Array(C.air_.width + 1); for (let i = 0; i <= C.air_.width; i++) C.calmAir_[i] = w < 1000 ? 0.3 : (0.17 + 0.83 * side(i * 3)) * (0.4 + 0.6 * smooth(20, 120, i * 3));
}
// Each curtain: height of its foot at the left, the middle and the right, how tall, how bright, its own turn
const CURTAINS = [[0.42, 0.18, 0.4, 0.42, 0.6, 0.3], [0.8, 0.36, 0.72, 0.62, 1, 2.1], [0.6, 0.24, 0.54, 0.5, 0.75, 4.9]];
function drawAurora() {
	const W = C.air_.width, H = C.air_.height, t = time * 0.1 * AURORA_SPEED; C.airC_.globalCompositeOperation = 'source-over'; C.airC_.clearRect(0, 0, W, H); C.airC_.globalCompositeOperation = 'lighter';
	const gain = AURORA * (0.8 + write * 0.3), n = min(620, round(W * 0.76));
	for (let c = 0; c < 3; c++) {
		const [l, m, r, tall, bright, turn] = CURTAINS[c]; let was = -99;
		for (let i = 0; i < n; i++) {
			const s = i / n, f = s * 9 + turn, x = W * (-0.06 + 1.12 * s) + W * 0.078 * sin(f * 2.1 + t * 1.1) + W * 0.011 * sin(f * 4.7 - t * 1.7 + c), back = x < was ? 0.5 : 1, gap = abs(x - was); was = x;
			if (x < -4 || x > W) continue;
			const e = 2 * s - 1, foot = m + (e < 0 ? l - m : r - m) * pow(abs(e), 1.25), dip = 0.075 * cos(f * 2.1 + t * 1.1) + 0.02 * cos(f * 4.7 - t * 1.7 + c);
			const ray = 0.5 + 0.55 * wave(s * 190 + t * 2.2, c) * (0.5 + wave(s * 47 - t, c + 3)), band = 0.5 + 0.5 * (0.5 + 0.5 * sin(f * 1.3 - t * 1.4 + c * 2));
			// Where the cloth is folded the strips lie close: brighter, but not by all of it
			const surge = write * smooth(0.3, 1, sin(s * 15 - roll * 1.5 + c * 1.7)), a = gain * bright * ray * band * (1 + surge * 0.4) * C.calmAir_[max(0, x | 0)] * back * pow(min(gap, 2.6) * 0.42, 1.6);
			if (a < 0.012) continue;
			const high = H * tall * (0.75 + 0.5 * wave(s * 30 - t, c + 7) + surge * 0.2), tone = clamp((wave(s * 7 + t * 0.5, c + 20) * 1.1 + surge * 0.2) * TONES, 0, TONES - 1) | 0;
			C.airC_.globalAlpha = min(1, a); C.airC_.drawImage(C.sheet_, tone * 4 + 1, 0, 2, AH, x - 0.4, H * (foot + dip - surge * 0.03) - high, max(2.6, gap + 1.2), high);
		}
	}
}

/* ── What moves ── */
const pale = (v) => { ctx.globalAlpha = v; }, mode = (m) => { ctx.globalCompositeOperation = m; }, over = 'source-over';
const draw = (s, x, y, k = 1, kx = k) => ctx.drawImage(s.c, x + s.x * kx, y + s.y * k, s.w * kx, s.h * k);
const spin = (s, x, y, a, k = 1, kx = k) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); draw(s, 0, 0, k, kx); ctx.restore(); };

function frame(now) {
	requestAnimationFrame(frame);
	if (!live || now - held < 30) return;
	held = now; const cw = round(screen[0] * dpr), ch = round(screen[1] * dpr); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } ctx.setTransform(cw / w, 0, 0, ch / h, 0, 0);
	const dt = last ? min((now - last) / 1000, 0.1) : 0, calm = reduced ? 0.25 : 1; last = now; time = (time + dt * calm) % 62831.8;
	const writing = state === 'writing';
	wake += ((state !== 'idle' && !writing ? 1 : 0) - wake) * min(1, dt * 3.5); write += ((writing ? 1 : 0) - write) * min(1, dt * 1.1); roll += dt * calm * (0.5 + write * 1.2);
	pale(1); mode(over); ctx.drawImage(C.sky_, 0, 0, w, h);
	if (dark) {
		for (let i = 0; i < STARS; i++) { const x = hash(i, 3) * w, y = pow(hash(i, 4), 1.1) * Y(560) + 20; pale((0.2 + 0.8 * side(x)) * max(0, 0.45 + 0.55 * sin(time * (0.5 + hash(i, 5)) + i * 2.4)) * 0.9); draw(C.sparkle_, x, y, 0.35 + 0.6 * pow(hash(i, 6), 3)); }
		if (abs(time - auroraT) > 0.06) { drawAurora(); auroraT = time; }
		mode('screen'); pale(1); ctx.drawImage(C.air_, 0, 0, w, Y(800));
		pale(MIRROR); ctx.save(); ctx.translate(0, Y(806)); ctx.scale(1, -0.62); ctx.drawImage(C.air_, 0, -Y(800), w, Y(800)); ctx.restore();
	} else if (write > 0.01) { pale(write * 0.3); draw(C.halo_, X(1960), Y(270)); }
	meteor(dt);
	mode(over); pale(1); ctx.drawImage(C.front_, 0, 0, w, h);

	// The reindeer looks ahead, and toward the viewer while the AI thinks
	const look = smooth(0.15, 0.85, wake); spin(look < 0.5 ? C.head1_ : C.head2_, X(430) + 83 * u, Y(856), sin(time * 0.4) * 0.02, 1, look < 0.5 ? 1 - look * 1.1 : 0.45 + (look - 0.5) * 1.1);
	const dx = X(1990), dy = Y(1164), up = smooth(0, 1, wake) * (1 + 0.1 * sin(time * 9) * wake), k = 1.1 * u, breath = sin(time * 1.1) * 0.8 * u;
	spin(C.ear1_, dx + 24 * k, dy - 60 * k + breath, -0.75 + 0.2 * up, 0.9); spin(C.ear1_, dx + 64 * k, dy - 60 * k + breath, 1.15 - up * 1.05, 0.9 + up * 0.35);

	// With the sidebar open in a narrow window, text lies over the reindeer and the boat: mist comes up around them
	fog += ((edge > 99 && w > 1000 && w < 1900 ? 1 : 0) - fog) * min(1, dt * 2); pale(fog); for (let i = 0; fog > 0.01 && i < 5; i++) draw(C.mist_, edge + 30, Y(700 + i * 95), 3.3, 5.4);

	// Smoke, lantern, and the light that flickers a little
	for (let i = 0; i < 16; i++) { const p = (time * 0.04 + i / 16) % 1, r = p * p; pale(SMOKE * smooth(0, 0.08, p) * pow(1 - p, 1.3) * (dark ? 0.62 : 0.85)); spin(C.puffs_[i % 3], X(2150) + (204 + p * 60 + r * 190 + sin(p * 7 + i * 0.4 + time * 0.3) * 20 * p) * u, Y(470) - p * 400 * u, i + p * 1.5, 0.3 + p * 1.35); }
	swayT += dt * calm; const sw = (sin(swayT * 1.3) * 0.1 + sin(swayT * 0.37) * 0.06) * SWAY; pale(1); spin(C.lamp_, X(2150) - 214 * u, Y(832), sw);
	const fl = 0.78 + 0.1 * sin(time * 2.3) + 0.06 * sin(time * 5.1); mode(dark ? 'screen' : over);
	const lit = (x, y, r, a) => { pale(clamp(a * (dark ? 1 : 0.4) * (0.35 + 0.65 * side(X(x))), 0, 1)); draw(C.warm_, X(x), Y(y), r * u / 64); };
	lit(1936 - sin(sw) * 50, 882, 120, fl); lit(1981, 910, 130, fl * 0.5); lit(2340, 912, 170, fl * 0.5);
	if (glowT >= 0) { glowT += dt; const a = smooth(0, 0.7, glowT) * (1 - smooth(1.2, 3.4, glowT)); lit(2100, 930, 230, a * (dark ? 1 : 1.5)); lit(2100, 1075, 170, a * 0.9); if (glowT > 3.5) glowT = -1; }
	mode(over); snowfall(dt * calm); if (!dark) glitter(dt);
	if (oldA > 0) { pale(oldA); ctx.drawImage(old, 0, 0, w, h); oldA -= dt * 1.3; if (oldA <= 0) old = null; }
}

function meteor(dt) {
	if (!dark || reduced) return;
	if (star < 0 && METEOR_EVERY > 0 && (starWait -= dt) < 0) { fall(0); starWait = METEOR_EVERY * (0.5 + rnd()); }
	if (star < 0) return;
	const p = (star += dt) / 1.5; if (p > 1) { star = -1; return; }
	const go = 620 * u * (1 - pow(1 - p, 1.6)); pale(sin(p * PI)); spin(C.trail_, starX - go * 0.87, starY + go * 0.5, 2.62, 1.2);
}
function fall(k) { star = 0; starX = X(k || rnd() < 0.5 ? 2440 : 700); starY = Y(70 + rnd() * 90); }

// Snow that comes and goes
function snowfall(dt) {
	snowT = (snowT + dt) % SNOW_EVERY; const much = SNOW * smooth(0, 6, snowT) * (1 - smooth(22, 32, snowT)); if (much < 0.01) return;
	ctx.fillStyle = dark ? '#dcecff' : '#ffffff';
	for (let i = 0; i < 150; i++) { const z = 0.4 + 0.6 * hash(i, 11), y = (hash(i, 12) + time * 0.035 * z) % 1 * (h + 20) - 10, x = (hash(i, 13) * w + sin(time * 0.5 * z + i) * 26 + w) % w, r = z * z * 3.6 * max(0.7, u); pale(much * z * (0.12 + 0.88 * side(x))); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
}

// Ice crystals: a few at rest, and a slow band of them while the AI writes. Then the snow that slides off the fir
function glitter(dt) {
	const at = (roll * 0.16) % 1.5 - 0.25;
	for (let i = 0; i < 150; i++) {
		const x = hash(i, 21), y = hash(i, 22) * h * 0.94 + 30, near = Math.exp(-pow((x + y / h * 0.18 - at) * 6, 2)) * write, a = GLITTER * (0.16 + near * 2) * max(0, sin(time * (1.1 + hash(i, 23) * 1.6) + i * 3)) * side(x * w);
		pale(min(1, a)); draw(C.sparkle_, x * w, y, (0.4 + hash(i, 24) * 0.7) * (1 + near));
	}
	if (slide < 0 || (slide += dt) > 3.6) { slide = -1; return; }
	for (let i = 0; i < 60; i++) { const t = max(0, slide - hash(i, 31) * 0.5); const x = X(2405) + (hash(i, 32) - 0.5) * 130 * u - t * 14 * u, y = Y(905) + (min(t, 1.3) * 130 * t + (hash(i, 33) - 0.5) * 36) * u; pale(1 - smooth(0.9, 2.6, t)); draw(i % 2 ? C.puffs_[i % 3] : C.sparkle_, x + sin(i) * 20 * t * u, y, 0.3 + 0.5 * hash(i, 34)); }
}

function size(d) { dpr = min(1.5, d.dpr || 1); screen = [d.width, d.height]; ask(d.width, d.height, next ? next[5] : dark); }

const place = (d) => { if (d.column) edge = d.column.left; };

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init': canvas = d.canvas; ctx = canvas.getContext('2d'); reduced = !!d.reducedMotion; theme = d.theme || null; dark = !theme || theme.dark !== false; size(d); place(d); requestAnimationFrame(frame); break;
		case 'resize': if (ctx) size(d); break;
		case 'theme': theme = d; if (ctx) { ask(...screen, d.dark !== false); if (live && dark && d.dark) auroraSheet(); } break;
		case 'layout': place(d); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'activity':
			if (d.ended === 'done') { glowT = 0; if (!reduced) { if (dark) fall(1); else slide = 0; } }
			state = d.state; break;
	}
};
