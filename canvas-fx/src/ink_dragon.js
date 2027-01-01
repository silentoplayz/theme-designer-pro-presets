/**
 * Title: Ink Dragon
 * Description: A dragon winds between steep misty peaks, in ink and mineral colors on rice paper, or in gold on indigo paper in Dark. Its eye follows a pearl while the AI thinks, its body flows and ink blooms open while it writes, and it breathes out a golden cloud when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED       = 1;     // overall speed (0-3)
const UNDULATION  = 1;     // how far the body sways along its path (0-2)
const WHISKERS    = 1;     // how lively the whiskers are (0-2)
const CLOUDS      = 7;     // drifting clouds (0-10)
const MINERAL     = 1;     // strength of the blue and green on the mountains (0.3-1)
const BLOOMS      = true;  // ink blooms that open in the mist while the AI writes
const GOLD_BREATH = true;  // the golden cloud and the birds when an answer is done
const BIRDS_EVERY = 70;    // average seconds between birds leaving the pines on their own; 0 for none (0-300)
const CENTER_CALM = 0.8;   // how much more the mist hides behind the chat column, with Calm Chat on (0-1)
const MAX_FPS     = 30;    // most pictures a second (15-60)
const FOLLOW_THEME = true; // take the paper from the theme's palette
const COLOR_AZURITE = '#1f66b0';  // the blue of the mountains
const COLOR_MALACHITE = '#23a287';  // the green of the mountains
const COLOR_GOLD  = '#e9b13c';  // the gold
const COLOR_RED   = '#d0402a';  // the vermilion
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

const { sin, cos, hypot, min, max, abs, floor, ceil, round, pow, random, atan2, PI } = Math;
const TAU = PI * 2, arr = (n = 520) => new Float32Array(n);
const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(hex.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
const tone = (c) => c.map ? css(c) : c;  // a color as numbers, or something the canvas already knows
// Random numbers from a seed, so the painting is the same each time
let seed = 7;
const rr = (a, b) => a + (b - a) * (seed = seed * 16807 % 2147483647) / 2147483647;
const hash = (x, y) => { const n = sin(x * 127.1 + y * 311.7) * 43758.5; return n - floor(n); };
// Smooth noise from 0 to 1
const noise = (x, y) => {
	const i = floor(x), j = floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j), at = (k) => hash(i, k) * (1 - u) + hash(i + 1, k) * u;
	return at(j) * (1 - v) + at(j + 1) * v;
};
const cloudy = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;

// `g` is the canvas in hand: a sheet while the painting is made, the screen afterwards
let g, ctx, canvas, w, h, dpr, last = 0, time = 0, reduced, column, theme, dark, U, lo, hi, V;
let back, mid, front, veil, rows, clouds, budSheets, puff, head, leg, pearlSheet, tuft, goldCloud, grainTile;
// The colors, filled in by build()
let PAPER, AZ, MA, PALE, OCHRE, MIST, INK, DEEP, PINE, BODY, BODYHI, BODYLO, OUT, RIM, BELLY, BELLYLO, MANE, MANEHI, FACE, CLOUD, CLOUDLINE, GOLD, RED;
let inkS, rimS, birdS, irisS, lidS;
// What the next painting is for, and the work on it while the old one still shows
let next = {}, work, kept;
const WHITE = [255, 250, 236];
// The body: its path at rest, its sideways direction, how thick it is, how far along, and which way its back is turned
let bx, by, nx, ny, br, bs, roll;
const px = arr(), py = arr(), pa = arr();
const BUDS = 12, buds = [...Array(BUDS)].map(() => ({ t: 1 }));
let segs, cutA, cutB, legs, wave = 0, think = 0, write = 0, state = 'idle', nextBud = 0, blink = 9, breath = 99, flock = 99, birdWait = 24, gaze = 2.6, pearlTurn = 2, mouthX, mouthY;

// Half the width of the text. In a narrow window the column is said to be narrower than it is
const colX = () => column ? column.x : w / 2;
function textHalf() {
	if (!column) return min(480, w * 0.36);
	const room = min(column.x - lo, hi - column.x), said = 2 * ((room - max(56, (hi - lo) * 0.08)) / 1.2 - 56);
	return min(room, abs(column.width - said) < 2 || column.width === 320 ? 464 : column.width / 2);
}

/* ── The brush ── */
const sheet = (a, b, s = 1) => { const c = new OffscreenCanvas(ceil(a * s) || 1, ceil(b * s) || 1); g = c.getContext('2d'); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; return c; };
// A smooth line through points given as x, y, x, y
function line(p) {
	const o = [], m = p.length / 2;
	for (let i = 0; i < m - 1; i++) for (let j = 0; j < 10; j++) {
		const t = j / 10;
		o.push([0, 1].map((k) => { const [a, b, c, d] = [-1, 0, 1, 2].map((q) => p[clamp(i + q, 0, m - 1) * 2 + k]); return b + ((c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t) / 2; }));
	}
	o.push(p.slice(-2));
	return o;
}
const fill = (c) => { g.fillStyle = tone(c); g.fill(); };
const pen = (c, l) => { g.strokeStyle = tone(c); g.lineWidth = l; g.stroke(); };
const poly = (p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
const disc = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); fill(c); };
const shape = (p, c) => { poly(line([...p, p[0], p[1]]).flat()); if (c) fill(c); };
// One stroke that swells over the share `a` of its length and tapers over `b`. `dry` is the share of its end where the hairs part
function brush(p, wid, color = OUT, a = 0.15, b = 0.45, dry = 0) {
	const o = line(p), n = o.length - 1, L = [], Q = [], s = p[0] * 0.13 + p[1] * 0.07, e = ceil(n * (1 - dry));
	o.forEach(([x, y], i) => {
		const t = i / n, [ux, uy] = o[max(0, i - 1)], [vx, vy] = o[min(n, i + 1)];
		const k = wid / 2 * min(1, 0.12 + t / a) * pow(min(1, (1 - t) / b), 0.8) * (0.72 + 0.56 * noise(s + i * 0.35, 3)) / (hypot(vx - ux, vy - uy) || 1);
		L.push([x + (uy - vy) * k, y + (vx - ux) * k]);
		Q.push([x - (uy - vy) * k, y - (vx - ux) * k]);
	});
	poly([...L.slice(0, e + 1), ...Q.slice(0, e + 1).reverse()].flat());
	fill(color);
	if (!dry) return;
	g.beginPath();
	for (let k = 0; k < 7; k++) for (let i = e; i < e + (n - e) * (0.3 + 0.7 * hash(k, s)); i++) {
		const q = mix(L[i], Q[i], (k + 0.5) / 7);
		if (i === e || hash(i, k + s) < 0.14) g.moveTo(...q); else g.lineTo(...q);
	}
	pen(color, max(0.5, wid * 0.09));
}
const ramp = (xa, ya, xb, yb, ...stops) => { const k = g.createLinearGradient(xa, ya, xb, yb); stops.forEach((s, i) => k.addColorStop(i / (stops.length - 1), tone(s))); return k; };
const blob = (x, y, r, c, a) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, css(c, a)); k.addColorStop(0.5, css(c, a * 0.45)); k.addColorStop(1, css(c, 0)); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); };
// A lock of hair, a flame or a tooth: it leaves x, y along an angle and ends in a hook as strong as `curl`
function lock(x, y, ang, len, wid, curl, colors, lw = 3.5, hairs = 2) {
	const up = [], dn = [], n = 18, hair = [...Array(hairs)].map(() => []);
	const X = x, Y = y;
	for (let i = 0; i <= n; i++) {
		const t = i / n, a = ang + curl * (7.5 * t * t * t - 2.6 * sin(PI * t)), k = wid / 2 * (t < 0.25 ? 0.25 + 0.75 * sin(t * TAU) : pow((1 - t) / 0.75, 0.85)), s = sin(a) * k, c = cos(a) * k;
		up.push(x + s, y - c);
		dn.unshift(x - s, y + c);
		hair.forEach((p, j) => { const f = (j + 1) / (hairs + 1) * 2 - 1; if (i % 3 === 1 && i < n - j % 3 * 2) p.push(x - s * f, y + c * f); });
		x += cos(a) * len / n;
		y += sin(a) * len / n;
	}
	poly([...up, ...dn]);
	fill(ramp(X, Y, x, y, ...colors));
	brush(up, lw, OUT, 0.3, 0.8);
	brush(dn, lw * 1.3, OUT, 0.8, 0.3);
	for (const p of hair) brush(p, lw * 0.75, OUT, 0.3, 0.8);
}
// Pigment never lies evenly: grains and pools of color in what is already painted
function grain(k = 0.6) {
	g.globalCompositeOperation = 'source-atop';
	g.globalAlpha = k;
	g.fillStyle = g.createPattern(grainTile, 'repeat');
	g.fillRect(-300, -300, 4e3, 4e3);
	g.globalAlpha = 1;
}
// A picture from a formula that gives how strong the color is at each place
function* mist(W, H, q, f, c) {
	const was = g, m = sheet(W / q, H / q), d = new ImageData(m.width, m.height), p = g;
	g = was;
	for (let i = 0; i < d.data.length; i += 4) { if (i % 4096 < 1) yield; const x = i / 4 % m.width, y = floor(i / 4 / m.width); d.data.set([...c, 255 * clamp(f(x * q, y * q) + (hash(x, y) - 0.5) / 128, 0, 1)], i); }
	p.putImageData(d, 0, 0);
	return m;
}

/* ── The mountains ── */
// One column of rock with steps in its sides: azurite at the top, malachite below, dissolving in mist at its foot
function* rock(x, top, base, wid, far) {
	const G = g, H = base - top, W = wid * 1.9, oy = wid * 0.4, cx = W / 2, near = 1 - far, L = [], Q = [], c = sheet(W, H + oy, dpr), m = (c) => mix(c, MIST, far), k = (v) => rr(-v, v) * wid;
	const peak = [cx + k(0.06), oy - wid * 0.16], flat = (c) => mix(mix(OCHRE, c, MINERAL), MIST, far);
	for (const [S, d] of [[L, -1], [Q, 1]]) {
		let y = oy + rr(0, 0.16) * wid, half = wid * rr(0.2, 0.3);
		S.push(...peak, cx + d * half * 0.7, oy - wid * rr(0.03, 0.14));
		while (y < H) {
			S.push(cx + d * half, y);
			y += wid * rr(0.18, 0.62);
			S.push(cx + d * half + k(0.02), y);
			half = min(wid * (0.56 + far / 2), half + wid * rr(0.015, 0.1 + far / 5));
			y += wid * rr(0.02, 0.08);
		}
		S.push(cx + d * half, H + wid);
	}
	const back = []; for (let i = L.length - 2; i >= 0; i -= 2) back.push(L[i], L[i + 1]);
	g.save();
	poly([...back, ...Q]);
	g.clip();
	g.fillStyle = ramp(0, 0, 0, H, flat(AZ), flat(mix(AZ, MA, 0.28)), flat(mix(AZ, MA, 0.85)), flat(mix(MA, PALE, 0.4)), flat(PALE));
	g.fillRect(0, 0, W, H * 1.2);
	// Facets: each catches the light at its left and falls into shade at its right
	for (let i = 0; i < 4; i++) {
		yield;
		const f = i / 4 - 0.5 + rr(-0.04, 0.04), a = cx + (f + 0.2) * wid * 0.6, b = cx + f * wid * 1.12, d = wid * rr(0.2, 0.34), y = oy + wid * rr(-0.1, 0.5);
		poly([a, y, a + d * 0.5, y + wid * 0.06, a + d * 0.8, y + wid * 0.3, b + d, H, b, H, a - wid * 0.03, y + wid * 0.34]);
		fill(ramp(a, y, a + d * 1.4, y + d * 0.3, css(m(PALE), 0.55), css(m(PALE), 0.04), css(DEEP, (dark ? 0.5 : 0.34) * near)));
		brush([a, y, a - wid * 0.03, y + wid * 0.34, (a + b) / 2, H * 0.45, b, H * 0.62], 4.5 * U, css(INK, 0.75 * near), 0.1, 0.9, 0.6);
	}
	g.fillStyle = ramp(cx - wid / 2, 0, cx + wid / 2, 0, css(PALE, 0.35), css(PALE, 0), css(DEEP, 0.1), css(DEEP, (dark ? 0.7 : 0.42) * near));
	g.fillRect(0, 0, W, H);
	// Axe cuts: short slanting strokes, thick where the brush lands
	for (let i = H * wid / U / U / 1500; i > 0; i--) {
		if (i % 20 < 1) yield;
		const y = oy + pow(rr(0, 1), 1.3) * H * 0.75, X = cx + k(0.5), l = rr(18, 60) * U;
		brush([X, y, X - l * 0.08, y + l * 0.5, X - l * rr(0, 0.3), y + l], rr(2.5, 8) * U, rr(0, 1) < 0.25 ? css(WHITE, 0.3 * near) : css(dark ? DEEP : INK, rr(0.25, 0.6) * near), 0.05, 1, 0.5);
	}
	g.restore();
	yield;
	const end = floor(L.length * 0.18) * 2 + 4;
	for (const [S, wd, o, c] of [[L, dark ? 4.5 : 8, 0, INK], [Q, dark ? 5 : 10, 0, INK], [L, dark ? 0 : 3.4, 9 * U, GOLD]]) {
		const p = [];
		for (let i = 0; i < end; i += 2) for (let j = 0; j < 3; j++) p.push(S[i] + (S[i + 2] - S[i]) * j / 3 + o, S[i + 1] + (S[i + 3] - S[i + 1]) * j / 3 + o);
		brush(p, wd * U * near, css(c, 0.9 * near), 0.05, 0.9, 0.45);
		// Bushes and moss on the steps
		if (!o) for (let i = 4; i < end; i += 2) if (rr(0, 1) < 0.42) for (let j = rr(5, 13); j > 0; j--) {
			g.beginPath();
			g.ellipse(S[i] + rr(-9, 9) * U, S[i + 1] - rr(0, 9) * U, rr(3, 6.5) * U, rr(2, 3.6) * U, rr(-0.5, 0.5), 0, TAU);
			fill(m(mix(PINE, rr(0, 1) < 0.3 ? PALE : DEEP, rr(0.1, 0.6))));
		}
	}
	grain(near);
	g.globalCompositeOperation = 'destination-out';
	g.fillStyle = ramp(0, H * 0.5, 0, H, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.6)', '#000');
	g.fillRect(0, H * 0.5, W, H);
	g = G;
	g.drawImage(c, x - cx, top - oy, W, H + oy);
}
// A pillar: a tall column with lower ones leaning on it
function* pillar(x, top, wid, n, far = 0, base = h * 1.05) {
	x = at(x); top *= V; wid *= U;
	for (let i = 0; i < n; i++) {
		yield;
		const k = ceil(i / 2) / ceil(n / 2);
		yield* rock(x + (i % 2 ? k : -k) * wid * 0.5, top + (base - top) * (k * 0.42 + (i ? rr(-0.04, 0.09) : 0)), base, wid * (i ? rr(0.38, 0.62) : 0.72), far);
	}
}
// Far mountains in plain ink: a wet wash that is dark along the ridge and bleeds away below
function wash(x, top, wid, a) {
	x = at(x); top *= V; wid *= U;
	const p = [], base = h * 0.85, c = mix(dark ? PALE : INK, AZ, 0.4);
	for (let f = -1; f <= 1; f += 0.166) p.push(x + f * wid, top + (base - top) * pow(abs(f), 1.25) * 0.85 + rr(-0.05, 0.05) * wid);
	for (let k = 0; k < 4; k++) shape(p.map((v) => v + rr(-7, 7) * U * k), ramp(0, top, 0, base, css(c, a), css(c, a * 0.4), css(c, 0), css(c, 0)));
	brush(p.slice(6, 18), 7 * U, css(c, a * 1.5));
}
// A twisted pine, its boughs in flat clouds of needles
function tree(x, y, s, way) {
	x = at(x); y *= V; s *= U;
	const P = (...p) => p.map((v, i) => i % 2 ? y + v * s : x + v * s * way), c = dark ? mix(INK, BODYLO, 0.45) : [40, 30, 42];
	brush(P(0, 8, 8, -22, -4, -46, 16, -72, 40, -86, 58, -104), 13 * s, c, 0.05, 1.3);
	brush(P(3, -40, -22, -56, -40, -60), 6 * s, c, 0.1, 1);
	brush(P(14, -70, 48, -66, 74, -74), 7 * s, c, 0.1, 1);
	for (const [a, b, r] of [[-44, -64, 26], [80, -78, 30], [26, -76, 20], [22, -106, 30], [62, -112, 34]]) for (let i = 0; i < 26; i++) {
		const f = i % 13 / 6 - 1, [X, Y] = P(a + f * r * way, b - (1 - f * f) * r * 0.34 + (i < 13 ? 7 : 3));
		g.beginPath();
		for (let k = -3; k <= 3; k++) { const t = -PI / 2 + k * 0.38 + f * 0.5; g.moveTo(X, Y); g.lineTo(X + cos(t) * 12 * s, Y + sin(t) * 11 * s); }
		pen(mix(PINE, i < 13 ? DEEP : PALE, i < 13 ? 0.5 : rr(0, 0.5)), 1.5 * s);
	}
}
// A pavilion with two roofs
function pavilion(x, y, s) {
	x = at(x); y *= V; s *= U;
	const line = dark ? RIM : INK, wall = dark ? GOLD : WHITE;
	const q = (c, ...p) => { g.fillStyle = tone(c); for (let i = 0; i < p.length; i += 4) g.fillRect(x + p[i] * s, y + p[i + 1] * s, p[i + 2] * s, p[i + 3] * s); };
	q(wall, -50, -6, 100, 10, -34, -46, 68, 40, -22, -96, 44, 26);
	q(line, -50, -6, 100, 2.4);
	q(RED, -36, -46, 5, 41, -14, -46, 5, 41, 9, -46, 5, 41, 31, -46, 5, 41, -23, -96, 5, 28, -2.5, -96, 5, 28, 18, -96, 5, 28, -46, -18, 92, 2.6, -46, -18, 2.6, 13, 43, -18, 2.6, 13);
	for (const [b, r, t] of [[-44, 62, 30], [-94, 48, 40]]) {
		const P = [-r, b - 9, r * -0.62, b - 3, 0, b - 1, r * 0.62, b - 3, r, b - 9, r * 0.5, b - 14, r * 0.1, b - t, r * -0.1, b - t, r * -0.5, b - 14].map((v, i) => i % 2 ? y + v * s : x + v * s);
		shape(P, ramp(0, y + (b - t) * s, 0, y + b * s, dark ? GOLD : AZ, dark ? BODYLO : DEEP));
		for (let k = -3; k <= 3; k++) brush([x + k * r * 0.03 * s, y + (b - t + 2) * s, x + k * r * 0.13 * s, y + (b - 13) * s, x + k * r * 0.25 * s, y + (b - 4) * s], 1.6 * s, dark ? OUT : PALE);
		brush(P.slice(0, 10), 4.4 * s, line, 0.1, 0.1);
	}
	disc(x, y - 134 * s, 4 * s, GOLD);
}
// The bridge and its traveler
function bridge(x, y) {
	x = at(x); y *= V;
	const P = (...p) => p.map((v, i) => i % 2 ? y + v * U : x + v * U), line = dark ? RIM : INK;
	for (const [o, t, c] of [[0, 11, RED], [6, 3.4, line], [-21, 3.6, RED]]) brush(P(-88, 30 + o, -45, 10 + o, 0, 3 + o, 45, 10 + o, 88, 22 + o), t * U, c, 0.02, 0.02);
	for (let i = -4; i < 5; i++) brush(P(i * 21, 4 + i * i * 1.4, i * 21, -18 + i * i * 1.4), 3 * U, RED, 0.01, 0.01);
	shape(P(7, 0, 9, -22, 14, -33, 21, -32, 25, -18, 28, 0), dark ? WHITE : DEEP);
	brush(P(1, 2, 2, -24, 4, -46), 2.4 * U, line);
	shape(P(4, -33, 17, -47, 30, -33, 17, -31), GOLD);
}

/* ── The dragon ── */
// One row of scales across the body, for each way the back can be turned, in two rows that interlock.
// The head is to the right, and each row lies over the one behind it
const ROLLS = 11, SZ = 64;
function* makeRows() {
	const r = SZ;
	rows = [];
	for (let q = 0; q < ROLLS * 2; q++) {
		yield;
		const odd = q % 2, phi = (floor(q / 2) / (ROLLS - 1) * 2 - 1) * 1.36, side = sin(phi) * r, out = side * (odd ? 0.62 : 0.47), across = (v) => sin(clamp(v, -1.57, 1.57)) * r;
		rows.push(sheet(r * 2, r * 3.4, clamp(74 * U * dpr / r, 0.5, 2)));
		g.translate(r, r * 1.7);
		// The flame of the spine
		const spine = () => {
			shape([r * 0.5, side * 0.9, 0, side + out * 0.5, r * -0.66, side + out * 1.1, r * -0.34, side + out * 0.3, r * -0.28, side * 0.8], ramp(0, side, r * -0.5, side + out, RED, mix(RED, GOLD, 0.75)));
			pen(OUT, 3);
		};
		if (abs(phi) > 0.8) spine();
		g.save();
		const edge = [];
		for (let i = -8; i <= 8; i++) { const v = i / 16; edge.push(v * r, (1 - v * v * 0.42) * r); }
		poly([...edge, ...edge.map((v) => -v)]);
		g.clip();
		g.fillStyle = css(BODYLO);
		g.fillRect(r * -0.1, -r, r, r * 2);
		// The scales, those at the edge first
		for (let n = 9.5; n >= 0; n -= 0.5) for (const s of [-1, 1]) {
			const j = n * s, a = (j * 2 + odd) * 0.185, th = a + phi;
			if (n % 1 || abs(a) > 1.75 || abs(th) > 1.6) continue;
			const ya = across(th - 0.21), yb = across(th + 0.21), m = (ya + yb) / 2, lit = clamp(cos(th - 0.35 * (phi < 0 ? -1 : 1)), 0, 1), base = mix(BODYLO, mix(BODY, BODYHI, smooth(0.7, 1, lit) * 0.6), min(1, 0.15 + lit));
			const arc = (x, y, t) => { g.beginPath(); g.moveTo(x, m + (ya - m) * y); g.bezierCurveTo(r * -0.12 - t, m + (ya - m) * y, r * -0.34, m + (ya - m) * y / 2, r * -0.42 + t, m); g.bezierCurveTo(r * -0.34, m + (yb - m) * y / 2, r * -0.12 - t, m + (yb - m) * y, x, m + (yb - m) * y); };
			arc(r * 0.45, 1, 0);
			fill(ramp(r * 0.12, 0, r * -0.42, 0, mix(base, BODYLO, 0.75), base, mix(base, BODYHI, 0.45 * lit)));
			pen(OUT, 3.2);
			arc(r * -0.08, 0.72, 4);
			pen(css(RIM, 0.25 + lit * 0.75), 2.6);
		}
		// The belly: broad plates
		const s = phi > 0 ? -r : r, e = across(1.62 - abs(phi)) * s / r;
		if (abs(phi) > 0.2) {
			g.beginPath();
			g.moveTo(r * 0.5, e);
			g.bezierCurveTo(r * -0.5, e, r * -0.5, s, r * 0.5, s);
			fill(ramp(r * 0.1, 0, r * -0.34, 0, BELLYLO, BELLY, mix(BELLY, WHITE, 0.5)));
			pen(OUT, 3);
		}
		// Darker toward both edges
		g.fillStyle = ramp(0, -r, 0, r, css(OUT, 0.9), css(OUT, 0.18), css(OUT, 0), css(OUT, 0), css(OUT, 0), css(OUT, 0.2), css(OUT, 0.95));
		g.fillRect(-r, -r, r * 2, r * 2);
		g.restore();
		if (abs(phi) <= 0.8) spine();
		grain(0.45);
	}
}
// A leg with four claws. It hangs from 0, 0
function* makeLeg(fire, ivory) {
	leg = sheet(360, 420, U * dpr);
	g.translate(200, 70);
	const skin = mix(BODY, BODYHI, 0.3), arm = [-52, -20, -38, 52, -58, 110, -86, 168, -60, 190, -22, 172, 6, 118, 46, 74, 58, 0, 10, -44];
	for (let i = 0; i < 5; i++) lock(40 - i * 5, 70 + i * 15, -0.5 + i * 0.28, 110 - i * 9, 26, i % 2 ? 0.16 : -0.16, fire, 2.4);
	yield;
	shape(arm, ramp(-60, 0, 50, 60, BODYHI, skin, BODYLO));
	g.save();
	g.clip();
	scales(-90, 70, -40, 180, 15, 18, 10, 0.3, () => 0.8);
	g.restore();
	brush(arm.slice(0, 8), 6);
	brush([58, 0, 46, 74, 6, 118, -22, 172], 7);
	shape([-84, 160, -52, 146, -14, 158, -6, 184, -40, 206, -80, 196], skin);
	for (const [a, b, c, d, e, f] of [[-52, 176, -4, 168, 30, 204], [-60, 184, -36, 212, -18, 250], [-72, 184, -84, 220, -84, 262], [-82, 174, -124, 186, -146, 226]]) {
		const t = atan2(f - d, e - c);
		yield;
		brush([a, b, c, d, e, f], 36, OUT, 0.02, 0.5);
		brush([a, b, c, d, e - 2, f - 4], 28, skin, 0.02, 0.6);
		brush([a, b - 5, c, d - 6, e - 4, f - 12], 8, BODYHI, 0.1, 0.6);
		lock(e - cos(t) * 12, f - sin(t) * 12, t, 56, 17, e < c ? 0.24 : -0.24, ivory, 3, 0);
	}
	for (let i = 0; i < 6; i++) lock(-46 + i * 20, -22 - sin(i * 0.6) * 18, 1.9 - i * 0.16, 66, 30, i % 2 ? 0.14 : -0.14, fire, 2.6, 1);
	grain();
}
// Rows of small scales, open to one side: dark line, then a light one inside
function scales(xa, xb, ya, yb, dy, dx, r, from, strong) {
	for (let y = ya, k = 0; y < yb; y += dy, k++) for (let x = xa + k % 2 * dx / 2; x < xb; x += dx) for (const [c, q] of [[OUT, 0], [RIM, r * 0.2]]) { g.beginPath(); g.arc(x, y, r - q, from, from + 2.6); pen(css(c, strong(x)), q ? 1.8 : 2.6); }
}

// The head, looking left, in units of its own: 700 from the nose to the back of the skull
function* makeHead(fire, ivory) {
	head = [];
	const make = () => { head.push(sheet(1240, 1000, U * 0.9 * dpr)); g.translate(160, 250); };
	const hair = [mix(MANE, DEEP, 0.35), MANE, MANEHI], dusk = [mix(MANE, DEEP, 0.8), mix(MANE, DEEP, 0.45), MANE], blood = mix(RED, OUT, 0.6), rose = mix(RED, WHITE, 0.4), cream = mix(BELLY, GOLD, 0.3);
	// A lip or a gum: ink under vermilion
	const lip = (p, wd) => { brush(p, wd); brush(p, wd * 0.56, RED); brush(p.map((v, i) => v - i % 2 * 4), wd * 0.16, rose); };
	// The mane, in two parts that sway on their own
	for (const pass of [0, 1]) {
		const n = pass ? 17 : 21;
		make();
		seed = 40 + pass * 3;
		for (let j = 0; j < n; j++) {
			if (j % 3 < 1) yield;
			const f = j * 8 % n / (n - 1), a = pass ? 1.25 - f * 1.95 : 1.7 - f * 2.45;
			lock(500 + cos(a) * 40 - pass * 14, 296 + sin(a) * 118, a * 0.72 - 0.1, (pass ? 270 : 440) * rr(0.75, 1.15) * (0.7 + 0.3 * cos(a * 1.1)), (pass ? 46 : 58) * rr(0.8, 1.2), (a < 0.5 && j % 3 < 1 ? 1 : -1) * rr(0.1, 0.24), j % 5 === 2 ? fire : pass ? hair : dusk, 3.6, 3);
		}
		grain();
	}
	// The beard, the inside of the mouth, the tongue and the lower jaw
	make();
	for (let j = 0; j < 13; j++) { if (j % 3 < 1) yield; const i = j * 5 % 13; lock(140 + i * 27, 486, 1.85 - i * 0.085, (i < 4 ? 190 : 130) * rr(0.8, 1.15), 32, -rr(0.1, 0.22), i % 4 === 1 ? fire : hair, 3.2); }
	yield;
	shape([110, 346, 250, 326, 430, 350, 490, 408, 420, 440, 240, 456, 130, 452], ramp(110, 0, 470, 0, blood, mix(RED, OUT, 0.8), OUT));
	shape([430, 424, 330, 406, 236, 400, 180, 378, 128, 352, 96, 356, 118, 384, 164, 414, 240, 436, 330, 444, 420, 446], ramp(100, 0, 420, 0, rose, RED, blood));
	brush([112, 362, 170, 392, 250, 418, 360, 430], 5, blood);
	for (const [x, l] of [[130, 78], [176, 30], [208, 27], [240, 26], [272, 26], [306, 44], [342, 24]]) lock(x, 460 - x * 0.03, -1.7, l, l > 40 ? 25 : 20, 0.06, ivory, 3, 0);
	yield;
	const jaw = [104, 440, 140, 452, 220, 454, 310, 446, 392, 424, 470, 384, 560, 350, 572, 420, 520, 478, 420, 508, 310, 514, 200, 514, 126, 502, 90, 470];
	shape(jaw, ramp(0, 400, 0, 515, FACE, cream, BELLY, BELLYLO));
	for (let i = 0; i < 9; i++) brush([146 + i * 38, 474 - i * i / 2, 160 + i * 38, 494 - i * i / 3, 156 + i * 39, 513], 6, css(OUT, 0.6));
	yield;
	lip([108, 446, 150, 456, 226, 458, 312, 450, 392, 428, 460, 392], 22);
	brush([560, 452, ...[8, 9, 10, 11, 12, 13, 0].flatMap((i) => [jaw[i * 2], jaw[i * 2 + 1]])], 13);
	grain();

	make();
	// The antlers: the far one first
	const horn = (x, y, z, c, d) => {
		const P = (p) => p.map((v, i) => i % 2 ? y + v * z : x + v * z), tint = ramp(x, y, x + 260 * z, y - 180 * z, c, d);
		for (const b of [11, 0]) for (const [wd, ...p] of [[40, 0, 0, 40, -84, 118, -132, 206, -150, 290, -204], [26, 74, -108, 84, -170, 128, -226], [20, 168, -142, 222, -128, 270, -138]]) brush(P(p), (wd + b) * z, b ? OUT : tint, 0.02, 1.1);
		for (let i = 0; i < 44; i += 11) brush(P([i - 7, -24 - i * 1.8, i + 8, -15 - i * 1.8, i + 25, -25 - i * 1.8]), 5 * z, blood);
	};
	yield;
	horn(392, 172, 0.86, mix(GOLD, OUT, 0.6), mix(GOLD, OUT, 0.3));
	// The frill behind the cheek, and the ear
	for (let j = 0; j < 9; j++) { if (j % 3 < 1) yield; const i = j * 2 % 9; lock(506 + sin(i * 2.1) * 20, 226 + i * 29, -0.55 + i * 0.22, 190 - abs(i - 4) * 14, 50, i > 4 ? -0.13 : 0.1, fire, 4); }
	lock(462, 206, -0.42, 190, 72, -0.14, [BODYLO, FACE, MANEHI], 5, 0);
	lock(486, 200, -0.42, 128, 30, -0.14, [RED, rose], 2, 0);
	yield;
	const top = [40, 326, 34, 286, 50, 250, 84, 226, 122, 222, 156, 238, 196, 232, 238, 214, 280, 190, 322, 158, 384, 138, 452, 140, 512, 172, 554, 232, 574, 310, 550, 384, 502, 416, 454, 410, 420, 382, 370, 350, 300, 334, 222, 340, 150, 354, 86, 358];
	shape(top, ramp(220, 150, 290, 400, mix(FACE, BODYHI, 0.6), FACE, mix(FACE, BODYLO, 0.6)));
	g.save();
	g.clip();
	blob(200, 322, 130, cream, 0.9);
	blob(70, 300, 90, BELLY, 0.8);
	blob(470, 380, 130, cream, 0.8);
	blob(300, 262, 90, BODYLO, 0.8);
	yield;
	scales(360, 600, 132, 430, 18, 24, 14, -1.3, (x) => smooth(385, 450, x) * 0.8);
	g.restore();
	// Bosses along the bridge of the nose, and folds that run down from them
	for (const [x, y, r] of [[172, 244, 20], [206, 236, 23], [244, 220, 26], [284, 200, 28]]) {
		yield;
		const p = [x - r, y + 8, x - r * 0.7, y - r * 0.7, x + r * 0.1, y - r, x + r * 0.9, y - r * 0.5, x + r, y + r * 0.5];
		shape([...p, x, y + r * 0.9], ramp(x - r, y - r, x + r, y + r, BODYHI, FACE, BODYLO));
		brush(p, 8);
		for (const [o, l, c] of [[0, 8, OUT], [6, 4, RIM]]) brush([x + r * 0.5 + o, y + r * 0.7, x + r * 1.1 + o, y + r * 1.7, x + r * 0.6 + o, y + r * 2.8], l, c, 0.2, 0.9);
	}
	// Teeth of the upper jaw, the fang largest
	for (const [x, y, l] of [[92, 356, 92], [146, 352, 32], [178, 346, 30], [210, 340, 28], [242, 336, 28], [278, 334, 62], [318, 338, 30], [350, 346, 28], [382, 360, 26]]) lock(x, y, l > 40 ? 1.76 : 1.6, l, 16 + l * 0.18, l > 40 ? -0.1 : 0, ivory, 3.4, 0);
	yield;
	// The lip, curled up at its corner
	lip([44, 330, 74, 358, 130, 360, 200, 346, 268, 332, 340, 342, 404, 374, 446, 410, 500, 420, 534, 396, 524, 366, 498, 372], 28);
	yield;
	// The outline, and the flared wing of the nose, a curl like a wave
	brush([44, 334, ...top.slice(0, 12)], 14);
	brush(top.slice(18, 30), 13);
	shape([66, 300, 70, 262, 102, 240, 144, 250, 164, 284, 144, 314, 104, 320], ramp(70, 240, 150, 320, mix(FACE, WHITE, 0.45), FACE, BODYLO));
	shape([66, 304, 74, 280, 100, 272, 118, 284, 100, 298, 84, 310], OUT);
	brush([64, 304, 78, 274, 108, 268, 126, 286, 112, 304, 96, 298], 7, mix(RED, OUT, 0.3));
	brush([60, 310, 62, 262, 102, 234, 150, 246, 172, 286, 148, 320, 106, 326], 12);
	brush([72, 262, 104, 244, 144, 256, 160, 286], 4.5, RIM);
	for (let i = 0; i < 6; i++) disc(186 + i * 17, 318 - i % 2 * 11 - i * 2, 3.6, OUT);
	yield;
	// Around the eye: a deep socket, then the white under a slanting lid
	shape([290, 282, 322, 240, 392, 206, 442, 226, 420, 276, 372, 306, 322, 306], OUT);
	shape([308, 278, 338, 250, 392, 226, 422, 236, 402, 268, 364, 288, 328, 290], ramp(0, 226, 0, 290, mix(GOLD, OUT, 0.3), mix(WHITE, GOLD, 0.35), WHITE));
	grain();

	// Over the eye: the lid, the near antler, the brow in flames
	make();
	brush([452, 214, 404, 212, 350, 234, 308, 264, 282, 294], 26);
	brush([300, 292, 340, 308, 392, 292, 432, 256], 11);
	brush([306, 314, 356, 330, 412, 308, 446, 268], 6, RIM);
	yield;
	horn(440, 166, 1.08, mix(GOLD, BODYLO, 0.25), mix(GOLD, WHITE, 0.5));
	yield;
	for (let i = 0; i < 9; i++) lock(290 + i * 19, 250 - i * 9 + max(0, i - 5) * 7, -1.75 + i * 0.16, 76 + i * 13, 40, i % 3 ? 0.17 : -0.12, fire, 3.8);
	grain();
}

/* ── Clouds and blooms ── */
function makeCloud(k, body, edge) {
	const c = sheet(560, 210, U * 1.15 * dpr);
	seed = 90 + k * 7;
	for (const [x, y, l, t] of [[40, 148, 400, 9], [190, 166, 330, 7]]) { const p = [x, y, x + l / 2, y - t, x + l, y - 1]; shape([...p, x + l / 2, y + t], ramp(x, 0, x + l, 0, css(body, 0), body, body, css(body, 0))); brush(p, 2.6, edge, 0.5, 0.5); }
	for (let [x, y, r, c] of [[236, 84, 56, 1], [326, 94, 44, 0], [170, 108, 38, 0], [390, 118, 30, 1], [286, 124, 42, 1], [212, 134, 32, 0], [350, 136, 24, 0]]) {
		x *= rr(0.84, 1.14); y *= rr(0.84, 1.14); r *= rr(0.84, 1.14);
		disc(x, y, r, ramp(0, y - r, 0, y + r, mix(body, dark ? PALE : WHITE, 0.24), body, css(body, 0), css(body, 0)));
		// Some lobes curl in, the others are three arches
		for (const q of c ? [1] : [1, 0.74, 0.48]) {
			const p = [];
			for (let t = 0; t <= 1; t += 0.06) { const a = (c ? t * 8.6 : t * 3) + 3.1, z = r * q * (c ? 1 - pow(t, 0.9) * 0.88 : 1); p.push(x + cos(a) * z * (k % 2 ? 1 : -1), y + sin(a) * z + (1 - q) * r / 4); }
			brush(p, 5.4 * (0.5 + q / 2), css(edge, 0.55 + q * 0.35), 0.2, 0.7);
		}
	}
	grain(dark ? 0.4 : 0.15);
	return c;
}
// Ink that has opened in wet paper: many thin petals with a darker rim
function makeBud(c, k) {
	const s = sheet(256, 256), n = 7 + k % 3;
	g.translate(128, 128);
	blob(0, 0, 90, c, 0.25);
	for (let i = 0; i < n * 5; i++) {
		const q = floor(i / n), a = i / n * TAU + q * 0.31, l = (112 - q * 19) * rr(0.8, 1);
		shape([0, 0, 0.42, -0.2, 0.8, -0.3, 1, -0.06, 0.94, 0.1, 0.8, 0.3, 0.4, 0.2].map((v, j, p) => j % 2 ? (sin(a) * p[j - 1] + cos(a) * v) * l : (cos(a) * v - sin(a) * p[j + 1]) * l), css(mix(c, WHITE, q * 0.1), 0.2));
		pen(css(c, 0.45), 1.3);
	}
	for (let i = 0; i < 14; i++) disc(cos(i * 2.4) * (8 + i), sin(i * 2.4) * (8 + i), 2, GOLD);
	return s;
}

/* ── The whole painting ── */
// A place from the left edge of the chat area, or from the right one when negative
const at = (v) => (v < 0 ? hi : lo) + v * U;
function* build() {
	lo = column ? column.left : 0;
	hi = column ? column.right : w;
	V = h / 1300;
	U = clamp(min(V, (hi - lo) / 2300), 0.4, 1.5);
	GOLD = rgb(COLOR_GOLD); RED = rgb(COLOR_RED); AZ = rgb(COLOR_AZURITE); MA = rgb(COLOR_MALACHITE);
	PAPER = rgb(FOLLOW_THEME && theme ? theme.colors.background : dark ? '#121c42' : '#f9f1df');
	[PALE, OCHRE, MIST, INK, DEEP, PINE, BODY, BODYHI, BODYLO, OUT, RIM, BELLY, BELLYLO, MANE, MANEHI, FACE, CLOUD, CLOUDLINE] = dark
		? [[130, 205, 205], [44, 74, 118], mix(PAPER, [96, 130, 190], 0.22), [232, 205, 138], [8, 14, 44], [70, 150, 140], [224, 160, 46], [255, 222, 128], [110, 56, 20], [54, 22, 18], [255, 238, 180], [176, 226, 220], [52, 124, 140], [38, 130, 150], [158, 232, 222], [240, 184, 66], [44, 68, 128], [214, 196, 140]]
		: [[150, 214, 184], [226, 180, 116], mix(PAPER, WHITE, 0.6), [26, 36, 66], [26, 40, 78], [24, 92, 80], [52, 76, 122], [122, 158, 190], [20, 28, 58], [16, 22, 46], [236, 184, 74], [250, 222, 160], [216, 128, 70], [34, 110, 124], [126, 206, 186], [84, 116, 158], WHITE, [58, 98, 150]];
	if (dark) { MA = mix(MA, [60, 180, 190], 0.45); RED = mix(RED, [255, 130, 70], 0.3); }
	inkS = css(OUT); lidS = css(FACE); rimS = css(RIM); birdS = css(dark ? [206, 218, 236] : INK); irisS = css(mix(RED, GOLD, 0.35));
	const fire = [mix(RED, OUT, 0.25), RED, mix(RED, GOLD, 0.7)], ivory = [mix(WHITE, GOLD, 0.5), WHITE, WHITE], cx = colX(), half = textHalf();
	const lay = function* (f, c) { g.drawImage(yield* mist(w, h, 10, f, c), 0, 0, w, h); };
	grainTile = yield* mist(256, 256, 1, (x, y) => abs(cloudy(abs(x - 128) / 9, abs(y - 128) / 9) - 0.5 + (hash(x, y) - 0.5) / 2) * 0.47, dark ? DEEP : mix(DEEP, WHITE, 0.3));

	/* paper, with uneven dye and its fibers */
	back = sheet(w, h, dpr);
	g.fillStyle = css(PAPER);
	g.fillRect(0, 0, w, h);
	yield* lay((x, y) => smooth(0.35, 0.8, cloudy(x / 420 + 3, y / 300)) / 2, dark ? mix(PAPER, AZ, 0.3) : [236, 212, 166]);
	blob(at(-520), V * 430, 760 * U, dark ? [64, 112, 190] : [255, 214, 140], 0.6);
	blob(at(380), V * 520, 700 * U, dark ? [50, 100, 170] : [184, 222, 206], 0.5);
	seed = 11;
	for (let i = w * h / 2600; i > 0; i--) {
		if (i % 60 < 1) yield;
		const x = rr(0, w), y = rr(0, h), k = () => rr(-30, 30), a = k(), b = k();
		g.beginPath();
		g.moveTo(x, y);
		g.quadraticCurveTo(x + a, y + b, x + a + k(), y + b + k());
		pen(rr(0, 1) < 0.3 ? css(WHITE, dark ? 0.1 : 0.5) : css(dark ? PALE : BELLYLO, 0.1), rr(0.5, 1.2));
	}
	/* wide sweeps of a dry brush behind the dragon, then far peaks in wet ink, then nearer ones in the mist */
	for (const [a, b, c, d, e, f, q] of [[-860, 150, -480, 70, 40, 250, 190], [-900, 700, -480, 800, 60, 480, 230]]) for (let i = 0; i < 70; i++) {
		if (i % 15 < 1) yield;
		const k = rr(0, 0.16), m = rr(0.5, 1), p = [];
		for (let j = 0; j < 4; j++) { const t = k + (m - k) * j / 3, u = 1 - t; p.push(hi + (u * u * a + 2 * t * u * c + t * t * e) * U, (u * u * b + 2 * t * u * d + t * t * f) * V + (i / 70 - 0.5) * q * U * (0.55 + 1.8 * t * u)); }
		brush(p, rr(2, 8) * U, css(dark ? PALE : INK, rr(0.02, 0.085)), 0.3, 1.1);
	}
	for (const p of [[240, 130, 330, 0.17], [700, 380, 300, 0.12], [-800, 560, 300, 0.13], [-520, 260, 330, 0.13], [-90, 120, 300, 0.2]]) { yield; wash(...p); }
	for (const p of [[760, 700, 130, 5, 0.62, h * 0.85], [205, 260, 190, 5, 0.42], [-690, 770, 120, 5, 0.62, h * 0.85], [-560, 640, 130, 5, 0.5, h * 0.85]]) yield* pillar(...p);
	yield* lay((x, y) => smooth(0.45, 0.95, y / h) * smooth(0.3, 0.65, cloudy(x / 300, y / 110 + 7)) * 0.8, MIST);
	yield* pillar(-70, 330, 300, 7, 0.14);

	/* the peaks the tail winds behind */
	mid = sheet(w, h, dpr);
	seed = 67;
	yield* pillar(345, 225, 260, 7, 0.04);
	yield* pillar(655, 628, 230, 6, 0.02);
	yield;
	tree(365, 226, 1.3, 1);
	yield;
	tree(290, 390, 0.8, -1);
	yield;
	pavilion(655, 614, 1.15);
	yield* pillar(85, 490, 330, 7);
	yield;
	tree(80, 478, 1.5, 1);
	yield;
	bridge(512, 800);

	/* before the dragon: the peak its body goes behind */
	front = sheet(w, h, dpr);
	yield* pillar(-520, 900, 300, 7, 0, h * 1.35);
	yield;
	tree(-530, 908, 0.85, -1);
	yield* lay((x, y) => smooth(0.9, 1.02, y / h + (cloudy(x / 260, 2) - 0.5) * 0.2) * 0.9, MIST);

	/* mist behind the text. Its edge is a ragged bank of cloud, never an upright line. Where the text runs to the edges, it thins everything */
	const thin = smooth(330, 190, hi - cx - half);
	veil = yield* mist(w, h, 10, (x, y) => max(hi - lo < 700 ? 0.84 : 0, thin * (x < cx ? smooth(lo - 60, lo + 50, x) * (dark ? 0.68 : 0.78) : smooth(hi + 60, hi - 200, x) * (dark ? 0.5 : 0.6)), smooth(190, -130, abs(x - cx) - half + (cloudy(x / 330 + 20, y / 190) - 0.5) * 320) * (0.8 + 0.16 * (CALM_CHAT ? CENTER_CALM : 0))), dark ? mix(PAPER, [80, 120, 190], 0.05) : mix(PAPER, WHITE, 0.5));

	yield;
	path();
	yield* makeRows();
	yield* makeLeg(fire, ivory);
	yield;
	tuft = sheet(280, 180, U * dpr);
	for (let j = 0; j < 9; j++) { const i = j * 4 % 9 - 4; lock(250, 90 + i * 1.5, PI + i * 0.2, 210 - abs(i) * 22, 24, i < 0 ? 0.16 : -0.16, fire, 2.6); }
	yield* makeHead(fire, ivory);
	clouds = [];
	for (let k = 0; k < 3; k++) { yield; clouds.push(makeCloud(k, CLOUD, CLOUDLINE)); }
	yield;
	goldCloud = makeCloud(1, mix(GOLD, WHITE, 0.3), mix(GOLD, OUT, 0.5));
	budSheets = [];
	for (const c of [AZ, RED, MA, dark ? PALE : INK]) { yield; budSheets.push(makeBud(c, budSheets.length)); }
	yield;
	puff = sheet(128, 128);
	blob(64, 64, 64, GOLD, 0.55);
	pearlSheet = sheet(200, 200);
	blob(100, 100, 100, GOLD, 0.6);
	for (let i = 0; i < 9; i++) { const a = i * 0.7 - 2.9; lock(100 + cos(a) * 24, 102 + sin(a) * 24, a * 0.55 - 0.72, 54 + i % 3 * 13, 17, i % 2 ? 0.16 : -0.14, fire, 1.4, 0); }
	disc(100, 100, 31, ramp(82, 76, 114, 128, WHITE, mix(GOLD, WHITE, 0.5), mix(GOLD, RED, 0.35)));
}

// Everything that belongs to one painting. Two can exist: the one on show and the one in the making
const NAMES = () => [w, h, dpr, column, dark, g, U, lo, hi, V, back, mid, front, veil, rows, clouds, budSheets, puff, head, leg, pearlSheet, tuft, goldCloud, inkS, rimS, birdS, irisS, lidS, bx, by, nx, ny, br, bs, roll, segs, cutA, cutB, legs];
const use = (a) => { [w, h, dpr, column, dark, g, U, lo, hi, V, back, mid, front, veil, rows, clouds, budSheets, puff, head, leg, pearlSheet, tuft, goldCloud, inkS, rimS, birdS, irisS, lidS, bx, by, nx, ny, br, bs, roll, segs, cutA, cutB, legs] = a; };
// A few milliseconds of work on the new painting, then the page gets its turn. The first one is made in one go
function slice() {
	if (!work) return;
	const shown = NAMES(), t = performance.now();
	let r;
	use(kept);
	do r = work.next(); while (!r.done && (!shown[10] || performance.now() - t < 5));
	kept = NAMES();
	if (r.done) work = null;
	else { use(shown); setTimeout(slice); }
}
function renew() {
	if (!next.w || !next.h) return;
	const busy = work;
	kept = NAMES();
	[kept[0], kept[1], kept[2], kept[3], kept[4]] = [next.w, next.h, next.dpr, next.column, !theme || theme.dark !== false];
	work = build();
	if (!busy) setTimeout(slice);
}

// The dragon's path from its tail to its neck: x, y, thickness in %, and how its back is turned (-9 up when it goes right, 9 up when it goes left)
function path() {
	[bx, by, nx, ny, br, bs, roll] = [0, 0, 0, 0, 0, 0, 0].map(() => arr());
	const P = [800, 300, 7, 2, 700, 215, 14, 7, 590, 250, 22, 9, 520, 360, 30, 9, 380, 420, 38, 8, 215, 440, 45, 5, 200, 590, 52, 0, 350, 680, 58, -6, 540, 690, 64, -9, 715, 745, 70, -7, 785, 870, 76, -1, 700, 985, 82, 3, 590, 1075, 86, 0, 620, 1195, 90, -6, 780, 1240, 94, -9];
	const q = at(780), z = at(-760), n = max(1, round((z - q) / 420 / U)), xy = [], rest = [];
	for (let i = 1; i <= n; i++) P.push(780 + (z - q) / U * i / n, i % 2 ? 1262 : 1218, 97, -9);
	P.push(-560, 1190, 99, -9, -330, 1150, 99, -7, -120, 1030, 99, -3, -105, 870, 99, 0, -250, 770, 98, 3, -300, 690, 97, 2, -170, 610, 97, 0, -90, 500, 96, 4, -150, 400, 94, 8, -270, 390, 90, 9);
	for (let i = 0; i < P.length; i += 4) { xy.push(at(P[i]), P[i + 1] * V); rest.push(P[i + 2], P[i + 3]); }
	// Finer points first, then one row of scales each time it has gone far enough
	const fine = (p) => line(line(p).flat()), a = fine(xy), b = fine(rest);
	let gone = 0, want = 0, far = 0;
	segs = 0;
	for (let i = 1; i < a.length && segs < 520; i++) {
		const dx = a[i][0] - a[i - 1][0], dy = a[i][1] - a[i - 1][1], l = hypot(dx, dy) || 1, c = i / 100;
		gone += l; far += l;
		if (gone < want) continue;
		bx[segs] = a[i][0]; by[segs] = a[i][1]; nx[segs] = -dy / l; ny[segs] = dx / l;
		br[segs] = max(5, b[i][0] * 0.74) * U; bs[segs] = far / 330 / U;
		roll[segs] = round(clamp(b[i][1] / 18 + 0.5, 0, 1) * (ROLLS - 1)) * 2 + segs % 2;
		if (c < 9.72) cutA = segs;
		if (c < P.length / 4 - 8.2) cutB = segs;
		want = br[segs++] * 0.37; gone = 0;
	}
	const find = (x, y) => { let k = 0, d = 1e9; for (let i = cutA; i < segs; i++) { const e = hypot(bx[i] - at(x), by[i] - y * V); if (e < d) { d = e; k = i; } } return k; };
	legs = [[find(-250, 770), 0], [find(640, 1060), 0.25]];
}

/* ── Every picture ── */
const flat = () => { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; };
// Draws a sheet around a place, turned and scaled
function put(s, x, y, a, k, ox, oy, W, H) {
	const c = cos(a) * k * dpr, n = sin(a) * k * dpr;
	g.setTransform(c, n, -n, c, x * dpr, y * dpr);
	g.drawImage(s, ox, oy, W, H);
}
function body(from, to) {
	for (let i = from; i < to; i++) put(rows[roll[i]], px[i], py[i], pa[i], br[i] / SZ, -SZ, -SZ * 1.7, SZ * 2, SZ * 3.4);
	for (const [i, a] of legs) if (i >= from && i < to) put(leg, px[i], py[i], a + sin(time * 0.4 + i) * 0.04, U, -200, -70, 360, 420);
	flat();
}
const CX = [70, -420, 330, -80, 110, -690, 690, -560, 560, -60], CY = [640, 1090, 1010, 1190, 1190, 800, 1080, 1230, 480, 1000];
function drawClouds(i) {
	for (; i < min(10, CLOUDS); i += 2) put(clouds[i % 3], at(CX[i]) + sin(time * (0.03 + i % 4 * 0.008) + i * 2.3) * 120 * U, CY[i] * V + sin(time * 0.17 + i) * 6 * U, 0, U * (1.3 - i % 5 * 0.12), -280, -105, 560, 210);
	flat();
}
// A whisker: a long line that tapers and drifts, ink with a light core
function whisker(x, y, ang, len, k, wid, bend) {
	const live = WHISKERS * (1 + think * 1.1 + write * 0.4);
	for (const c of [inkS, rimS]) for (let i = 0, a = ang, X = x, Y = y; i < 26; i++) {
		const t = i / 25;
		a += sin(t * 5.2 - time * 0.9 + k) * 0.085 * live * (0.3 + t) + bend * (0.4 + t * t * 2.4);
		g.beginPath();
		g.moveTo(X, Y);
		g.lineTo(X += cos(a) * len / 25, Y += sin(a) * len / 25);
		g.strokeStyle = c;
		g.lineWidth = max(0.8, wid * (c === inkS ? 1 : 0.5) * (0.3 + 0.7 * min(1, t * 5)) * (1 - t * 0.92));
		g.stroke();
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!back || now - last < 1000 / MAX_FPS - 4) return;
	const dt = min((now - last) / 1000, 0.1), go = dt * SPEED * (reduced ? 0.15 : 1), ease = min(1, dt * 1.4);
	last = now;
	time = (time + go) % 62832;
	think += ((state !== 'idle' && state !== 'writing') - think) * ease;
	write += ((state === 'writing') - write) * ease;
	wave += go * (0.42 + write * 1.5);
	if (canvas.width !== round(w * dpr) || canvas.height !== round(h * dpr)) {
		canvas.width = round(w * dpr);
		canvas.height = round(h * dpr);
		ctx.lineCap = 'round';
	}
	g = ctx;
	flat();
	const all = (s) => g.drawImage(s, 0, 0, w, h);
	all(back);

	// The body sways in a wave that runs from the head to the tail
	for (let i = 0; i < segs; i++) {
		const o = 15 * U * UNDULATION * (1 + write * 0.35) * (sin(bs[i] * 2.1 + wave) + 0.5 * sin(bs[i] * 1.1 + wave * 0.63 + 2)) * (0.35 + 0.65 * smooth(segs, segs - 50, i));
		px[i] = bx[i] + nx[i] * o;
		py[i] = by[i] + ny[i] * o;
	}
	for (let i = 0; i < segs; i++) { const a = max(0, i - 2), b = min(segs - 1, i + 2); pa[i] = atan2(py[b] - py[a], px[b] - px[a]); }
	body(0, cutA);
	put(tuft, px[0], py[0], pa[0] + sin(time * 0.7) * 0.08, U, -250, -90, 280, 180);
	flat();
	all(mid);
	// The waterfall
	g.strokeStyle = '#fffaec';
	for (let i = 0; i < 45; i++) {
		const t = (i * 0.237 + time * 0.09) % 1, x = at(228 + (i % 9 - 4) * 3.2);
		g.globalAlpha = 0.85 * smooth(0, 0.06, t) * (1 - t);
		g.lineWidth = (1 + i % 3) * U;
		g.beginPath(); g.moveTo(x, (590 + t * 520) * V); g.lineTo(x, (590 + min(1, t + 0.15) * 520) * V); g.stroke();
	}
	flat();
	drawClouds(0);
	body(cutA, cutB);
	all(front);
	bloom(dt);
	body(cutB, segs);
	drawHead(dt);
	drawClouds(1);
	all(veil);
	gold(dt);
	birds(dt);
}

function drawHead(dt) {
	const e = segs - 1, s = U * 0.9, a = -0.07 + sin(wave * 0.55 + 1) * 0.018, ox = px[e], oy = py[e] + sin(wave * 0.8) * 7 * U;
	const c = cos(a) * s, n = sin(a) * s, sx = (x, y) => ox + (x - 545) * c - (y - 330) * n, sy = (x, y) => oy + (x - 545) * n + (y - 330) * c;
	// A part of the head, turned a little around its own joint
	const part = (k, t, x, y) => put(head[k], sx(x, y), sy(x, y), a + t, s, -160 - x, -250 - y, 1240, 1000);
	const own = () => g.setTransform(c * dpr, n * dpr, -n * dpr, c * dpr, sx(0, 0) * dpr, sy(0, 0) * dpr);
	part(0, sin(time * 0.5) * 0.022 * (1 + write), 500, 300);
	part(1, sin(time * 0.63 + 1.4) * 0.03 * (1 + write), 500, 300);
	part(2, sin(time * 0.35) * 0.012 - (breath < 3 ? 0.09 * sin(breath * 1.05) : 0), 480, 400);
	part(3, 0, 0, 0);
	// The eye follows the pearl
	blink -= dt;
	if (blink < -0.22) blink = 5 + random() * 9;
	own();
	const ex = 366 + cos(gaze) * 19, ey = 260 + sin(gaze) * 9;
	disc(ex, ey, 24, inkS);
	disc(ex, ey, 20.5, irisS);
	disc(ex, ey + 3, 13, rimS);
	g.beginPath();
	if (blink > 0) g.ellipse(ex, ey, 6, 17, 0, 0, TAU);
	else g.ellipse(364, 258, 62, 27, -0.35, 0, TAU);
	g.fillStyle = blink < 0 ? lidS : inkS; g.fill();
	if (blink < 0) { g.strokeStyle = inkS; g.lineWidth = 7; g.stroke(); } else disc(ex - 8, ey - 7, 5, '#fff');
	part(4, 0, 0, 0);
	own();
	whisker(104, 322, 2.6, 560, 2, 20, 0.15);
	whisker(150, 372, 2.1, 420, 5, 15, -0.09);
	flat();
	mouthX = sx(110, 400);
	mouthY = sy(110, 400);
	// The pearl floats below the chin, and wanders while the AI thinks
	pearlTurn += dt * (0.25 + think * 0.9) * (reduced ? 0.15 : 1);
	const r = (36 + think * 150) * U, X = ox - 470 * s + cos(pearlTurn) * r, Y = oy + 330 * s + sin(pearlTurn * 1.3) * r * 0.75, size = (100 + 6 * sin(time * 1.7)) * U;
	gaze += (atan2(Y - sy(366, 260), X - sx(366, 260)) - gaze) * min(1, dt * 4);
	g.drawImage(pearlSheet, X - size, Y - size, size * 2, size * 2);
}

// Ink blooms: they open slowly and dry up
function bloom(dt) {
	nextBud -= dt;
	if (BLOOMS && state === 'writing' && !reduced && nextBud < 0) {
		const b = buds.find((q) => q.t >= 1), right = random() < 0.5, m = max(90, right ? hi - colX() - textHalf() : colX() - textHalf() - lo) * (0.3 + random() * 0.65);
		nextBud = 0.65;
		if (b) { b.t = 0; b.k = floor(random() * 4); b.r = (0.7 + 0.8 * random()) * U; b.x = right ? hi - m : lo + m; b.y = h * (0.35 + random() * 0.6); }
	}
	for (const b of buds) if (b.t < 1) {
		b.t += dt / 8;
		g.globalAlpha = smooth(0, 0.08, b.t) * smooth(1, 0.55, b.t);
		put(budSheets[b.k], b.x, b.y, b.t / 2 + b.k, b.r * (1.1 - 0.95 * pow(max(0, 1 - b.t), 3)), -128, -128, 256, 256);
	}
	flat();
}
// The golden breath: a cloud that curls as it leaves the mouth, then dissolves
function gold(dt) {
	breath += dt;
	if (breath > 9) return;
	const reach = clamp(hi - colX() - textHalf(), 120, 400 * U);
	for (let i = 0; i < 26; i++) {
		const t = (breath - i * 0.07) / 6.4;
		if (t <= 0 || t >= 1) continue;
		const k = 1 - pow(1 - t, 2.4), a = i * 0.33 + t * 1.6, q = (1 - i * 0.033) * 105 * U * k, r = (44 - i + 40 * t) * U;
		g.globalAlpha = smooth(0, 0.08, t) * smooth(1, 0.45, t) * 0.5;
		g.drawImage(puff, mouthX - k * reach * 0.22 + cos(a) * q - r, mouthY + k * 110 * U + sin(a) * q * 0.8 - r, r * 2, r * 2);
	}
	const t = breath / 9, k = smooth(0, 0.6, t);
	g.globalAlpha = smooth(0.03, 0.2, t) * smooth(0.95, 0.45, t);
	put(goldCloud, mouthX - reach * 0.2 * k, mouthY + 110 * U * k, 0, U * (1.15 - 0.9 * pow(1 - t, 3)), -280, -105, 560, 210);
	flat();
}
// Birds that leave the pines
function birds(dt) {
	if (BIRDS_EVERY && !reduced && flock > 15 && (birdWait -= dt) < 0) { flock = 0; birdWait = BIRDS_EVERY * (0.6 + random() * 0.8); }
	flock += dt;
	if (flock > 15) return;
	g.strokeStyle = birdS;
	g.lineWidth = 3.4 * U;
	for (let i = 0; i < 13; i++) {
		const t = (flock - i * 0.22) / 11;
		if (t <= 0 || t >= 1) continue;
		const s = (13 + i % 4 * 3) * U * (1 - t * 0.45), x = at(400) + t * max(160, colX() - textHalf() - lo) * (0.7 + i * 0.37 % 1 * 0.6) + sin(t * 9 + i) * 12 * U, y = 130 * V + (40 - t * (200 + i * 53 % 130) + sin(t * 7 + i * 2) * 16 + i * 29 % 60) * U, f = sin(flock * (7 + i % 3) + i * 1.7) * 0.75 * s;
		g.globalAlpha = smooth(0, 0.05, t) * smooth(1, 0.6, t);
		g.beginPath();
		g.moveTo(x - s * 1.3, y - f);
		g.quadraticCurveTo(x - s * 0.5, y - s * 0.55 - f * 0.3, x, y);
		g.quadraticCurveTo(x + s * 0.5, y - s * 0.55 - f * 0.3, x + s * 1.3, y - f);
		g.stroke();
	}
	flat();
}

self.onmessage = (e) => {
	const d = e.data, t = d.type;
	if (t === 'activity') {
		state = d.state;
		if (d.ended === 'done' && GOLD_BREATH && !reduced) breath = flock = 0;
		return;
	}
	if ('reducedMotion' in d) reduced = d.reducedMotion;
	if ('column' in d) next.column = d.column;
	if (t === 'init') {
		canvas = d.canvas;
		ctx = canvas.getContext('2d');
		theme = d.theme;
		requestAnimationFrame(frame);
	}
	if (t === 'theme') theme = d;
	if (t === 'init' || t === 'resize') {
		next.w = d.width;
		next.h = d.height;
		next.dpr = min(2, d.dpr || 1, max(1, Math.sqrt(6e6 / d.width / d.height)));
	}
	if (/^(init|resize|theme|layout)$/.test(t)) renew();
};
