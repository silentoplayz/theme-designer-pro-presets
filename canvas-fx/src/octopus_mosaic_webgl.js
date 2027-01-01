/**
 * Title: Octopus Mosaic
 * Description: The mosaic floor of a sea villa under clear water, with an octopus, dolphins, fish and shells. Night in Dark, noon in Light. The eye moves and the arms shimmer while the AI thinks, color runs along them stone by stone while it writes, and a drop sends a ring over the floor when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // how fast the water moves (0-3)
const STONE        = 1;     // size of the stones (0.7-1.6)
const GAPS         = 1;     // width of the gaps between the stones (0.4-2)
const UNEVEN       = 1;     // how much each stone differs from its neighbor (0-2)
const REFRACTION   = 1;     // how far the water bends the picture (0-3)
const CAUSTICS     = 1;     // strength of the light that the water throws on the floor (0-2)
const GOLD         = 1;     // how strongly the gold stones glint (0-2)
const SHIMMER      = 1;     // strength of the shimmer on the arms while the AI thinks (0-1.5)
const COLOR_WAVE   = 1;     // strength of the color that runs along the arms while the AI writes (0-1)
const RING         = 1;     // strength of the ring that a drop makes (0-2)
const DROP_EVERY   = 50;    // average seconds between small drops on their own; 0 for none (0-300)
const TEXT_CALM    = 1;     // how much the picture softens behind the text, with Calm Chat on (0-1)
const MAX_FPS      = 40;    // most pictures per second (15-60)
const FOLLOW_THEME = true;  // shift the colors with the theme's accents
const COLOR_GOLD   = '#f6c15a';  // the gold glass
const COLOR_CORAL  = '#f4775f';  // the octopus
const COLOR_SEA    = '#45cdc6';  // the dolphins and the waves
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

const { floor, round, max, min, abs, sin, cos, hypot, atan2, pow, exp, random, PI } = Math;
const MAX = 130000, F32 = Float32Array, ARM = 64, FISH = 128, EYE = 192, GLASS = 32, FIG = 16;
let canvas, gl, w = 0, h = 0, dpr = 1, U = 1, X = 0, Y = 0, last = 0, time = 0;
let reduced = false, theme = null, dark = true, state = 'idle', think = 0, write = 0, run = 0;
let ring = -1, ringX = 0, ringY = 0, ringPower = 0, dropWait = 20;
let gazeX = -0.2, gazeY = 0.1, goalX = -0.2, goalY = 0.1, gazeWait = 3;
let pal, seed = 1, count = 0, tag = 0, along = 0, rnd2 = -1;
const corners = new F32(MAX * 8), paints = new Uint8Array(MAX * 8);

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (s) => { const n = parseInt(String(s).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const list = (s) => s.split(' ').map(rgb);
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// A stone from a row of shades, never quite the same one twice
const pick = (l, t) => l[clamp(floor(t * l.length + (rnd() - 0.5) * 0.9), 0, l.length - 1)];
const any = (l) => pick(l, rnd());
// A value from a list of evenly spaced ones
const along1 = (l, t) => { const f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)); return l[i] + (l[i + 1] - l[i]) * smooth(0, 1, f - i); };

// Shades from shadow to light
const DARK = {
	page: '#101c3e', gold: '#f6c15a', coral: '#f4775f', sea: '#45cdc6',
	ground: list('#14244e #172a58 #1a2f60 #162951 #1c3466'), halo: list('#1c3f74 #1f4880 #1b3a6c'), deep: list('#0c1533 #0e1a3c #0b1230'),
	octo: list('#4a1747 #6d1d50 #98274f #c43c4b #e65c4a #f7855a #ffb47c #ffd9a4'), line: list('#1d0c30 #260f38'), suck: list('#ffe6c4 #ffd3ae #f6bfa6'), pit: list('#7a2450 #5c1b4c'),
	back: list('#0f5a86 #1274a0 #1792b4'), side: list('#1ba3ac #35c6c0 #6be0d0'), belly: list('#d9f2e4 #f4f2dc #b9e4dc'),
	gold4: list('#a8661e #d4912e #f2b944 #ffdc7c'), green: list('#0c4f50 #12705e #2a9568 #5cb877'), rose: list('#7d2a6e #b8407e #ea6c8c #ffa7a0'), orange: list('#a03a2c #d9602f #f58d3c #ffc062'),
	white: list('#f6eed8 #e4ddd0 #cfd6da'), sand: list('#8d7a86 #b79c93 #dcc0a0')
};
const LIGHT = {
	page: '#fdf8ec', gold: '#8f5208', coral: '#b03a26', sea: '#0c6c70',
	ground: list('#fbf0da #fdf4e2 #f8ead0 #fff8ea #faedd6'), halo: list('#fffaf0 #fdf5e6 #fffdf6'), deep: list('#dcebe2 #cfe3dc #e9f0e2'),
	octo: list('#7c2440 #a43042 #c8433c #df5f40 #ee7f50 #f6a06c #fcc491 #ffe2bc'), line: list('#541c34 #66243a'), suck: list('#fff3dc #ffe8cc #fbdabd'), pit: list('#b2443f #96353f'),
	back: list('#0e5d74 #127489 #1a8c9c'), side: list('#2ea6ae #57bfbf #8bd6cd'), belly: list('#fffaf0 #f6efdd #e2ece0'),
	gold4: list('#b06f14 #d3901f #ecb03a #fbd06a'), green: list('#2c6b55 #3f8763 #63a272 #94bf88'), rose: list('#94345c #c04f70 #e27c86 #f6aea2'), orange: list('#b04a20 #d86a2a #f08e3c #f9b968'),
	white: list('#fffdf4 #f4ecdc #e8e2d4'), sand: list('#b48a68 #cfa680 #e6c6a0')
};

// ── Stones ──
// One stone: its four corners in order, and its color. Each gets a shade of its own
function stone(ax, ay, bx, by, cx, cy, dx, dy, c, kind = tag, at = along, two = rnd2) {
	if (count >= MAX) return;
	const i = count * 8, mx = (ax + cx) / 2 * U, my = (ay + cy) / 2 * U;
	if (mx < -20 || my < -20 || mx > w + 20 || my > h + 20) return;
	const j = min(hypot(bx - ax, by - ay), hypot(dx - ax, dy - ay)) * 0.14 * UNEVEN, e = () => (rnd() - 0.5) * j;
	[ax, ay, bx, by, cx, cy, dx, dy].forEach((v, k) => corners[i + k] = (v + e()) * U);
	const quiet = kind & 48 ? 1 : 0.45, l = 1 + (rnd() - 0.5) * (dark ? 0.26 : 0.13) * UNEVEN * quiet, t = (rnd() - 0.5) * 16 * UNEVEN * quiet;
	paints[i] = clamp(c[0] * l + t, 0, 255); paints[i + 1] = clamp(c[1] * l, 0, 255); paints[i + 2] = clamp(c[2] * l - t, 0, 255); paints[i + 3] = rnd() * 255;
	paints[i + 4] = clamp(at, 0, 1) * 255; paints[i + 5] = (two < 0 ? rnd() : two) * 255; paints[i + 6] = kind; paints[i + 7] = 255;
	count++;
}

// A smooth line through points, then a curl that tightens: [turn left -1 or right 1, first radius, last radius, turns]
function path(pts, curl, closed) {
	const x = [], y = [], n = pts.length, at = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
	for (let i = 0; i < (closed ? n : n - 1); i++) {
		const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = max(2, round(hypot(c[0] - b[0], c[1] - b[1]) / 2));
		for (let k = 0; k < m; k++) {
			const t = k / m, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
			x.push(f(0)); y.push(f(1));
		}
	}
	if (!closed) { x.push(pts[n - 1][0]); y.push(pts[n - 1][1]); }
	if (curl) {
		let m = x.length - 1, a = atan2(y[m] - y[m - 2], x[m] - x[m - 2]), left = curl[3] * 2 * PI;
		const all = left;
		while (left > 0) { const r = curl[2] + (curl[1] - curl[2]) * pow(left / all, 0.8); a += curl[0] * 2 / r; left -= 2 / r; x.push(x[m] + cos(a) * 2); y.push(y[m] + sin(a) * 2); m++; }
	}
	const N = x.length;
	for (let pass = 0; pass < 12 && !closed; pass++) for (let i = 1; i < N - 1; i++) { x[i] = (x[i - 1] + 2 * x[i] + x[i + 1]) / 4; y[i] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4; }
	if (closed) { x.push(x[0]); y.push(y[0]); }
	const P = { x, y, n: x.length, nx: [], ny: [], hw: new F32(x.length).fill(0) };
	for (let i = 0; i < P.n; i++) {
		const a = closed ? (i - 1 + N) % N : max(0, i - 1), b = closed ? (i + 1) % N : min(N - 1, i + 1), l = hypot(x[b] - x[a], y[b] - y[a]) || 1;
		P.nx.push(-(y[b] - y[a]) / l); P.ny.push((x[b] - x[a]) / l);
	}
	return P;
}

// One row of stones beside a line, between two distances from it: a share of its half-width plus a number each
function row(P, a, b, fa, oa, fb, ob, size, paint) {
	const { x, y, nx, ny, hw } = P, fm = (fa + fb) / 2, om = (oa + ob) / 2, step = new F32(b - a + 1);
	let all = 0;
	for (let i = a + 1; i <= b; i++) {
		const v = fm * hw[i] + om, u = fm * hw[i - 1] + om, k = (x[i] + nx[i] * v - x[i - 1] - nx[i - 1] * u) * ny[i] - (y[i] + ny[i] * v - y[i - 1] - ny[i - 1] * u) * nx[i];
		all += step[i - a] = k > 0.25 ? k : 0;
	}
	const m = max(1, round(all / size));
	let sum = 0, from = a, cut = 1, goal = all / m;
	for (let i = a + 1; i <= b; i++) {
		sum += step[i - a];
		if (sum < goal && i < b) continue;
		const mid = (from + i) >> 1, va = fa * hw[from] + oa, vb = fa * hw[i] + oa, vc = fb * hw[i] + ob, vd = fb * hw[from] + ob;
		if (all > 1 && step[mid - a + (mid === a ? 1 : 0)] > 0) {
			const c = paint(mid, fm * hw[mid] + om);
			if (c) stone(x[from] + nx[from] * va, y[from] + ny[from] * va, x[i] + nx[i] * vb, y[i] + ny[i] * vb, x[i] + nx[i] * vc, y[i] + ny[i] * vc, x[from] + nx[from] * vd, y[from] + ny[from] * vd, c);
		}
		from = i; cut++;
		goal = all * (cut + (cut < m ? (rnd() - 0.5) * 0.36 : 0)) / m;
	}
}

// A body around a line, in rows that run along it. `wide` gives its half-width; paint(share, across -1 to 1, row, rows, i) the color
function tube(P, wide, size, paint) {
	size = max(size * STONE, 5.2 / U);
	const N = P.n - 1;
	for (let i = 0; i <= N; i++) P.hw[i] = typeof wide === 'number' ? wide : wide(i / N);
	const rows = (i) => max(1, round(2 * P.hw[i] / size));
	for (let a = 0; a < N;) {
		const n = rows(a);
		let b = a + 1;
		while (b < N && (rows(b) === n || (b - a) * 2 < size * 1.3)) b++;
		if ((N - b) * 2 < size) b = N;
		for (let r = 0; r < n; r++) row(P, a, b, -1 + 2 * r / n, 0, -1 + 2 * (r + 1) / n, 0, size, (i, v) => paint(i / N, v / (P.hw[i] || 1), r, n, i));
		a = b;
	}
}
// The rows of ground that follow the outline of a body
function echo(P, rows, size, shades) {
	size = max(size * STONE, 5.2 / U);
	const was = tag; tag = 0;
	for (let k = rows; k > 0; k--) for (const s of [-1, 1]) row(P, 0, P.n - 1, s, (s > 0 ? k - 1 : -k) * size, s, (s > 0 ? k : 1 - k) * size, size, () => pick(shades, rnd()));
	tag = was;
}
// A closed shape in rows that follow its outline inward; paint(x, y, row, i) gives the color
function blob(pts, size, paint) {
	size = max(size * STONE, 5.2 / U);
	const P = path(pts, 0, true), far = (x, y) => { let d = 1e9; for (let i = 0; i < P.n; i += 2) d = min(d, hypot(P.x[i] - x, P.y[i] - y)); return d; };
	let turn = 0;
	for (let i = 1; i < P.n; i++) turn += P.x[i - 1] * P.y[i] - P.x[i] * P.y[i - 1];
	const s = turn > 0 ? 1 : -1, inside = (x, y) => { let c = false; for (let i = 1; i < P.n; i++) if ((P.y[i] > y) !== (P.y[i - 1] > y) && x < (P.x[i - 1] - P.x[i]) * (y - P.y[i]) / (P.y[i - 1] - P.y[i]) + P.x[i]) c = !c; return c; };
	const x0 = min(...P.x), x1 = max(...P.x), y0 = min(...P.y), y1 = max(...P.y);
	for (let y = y0; y < y1; y += size) for (let x = x0 + rnd() * size; x < x1; x += size) if (inside(x + size / 2, y + size / 2) && far(x + size / 2, y + size / 2) > size) stone(x, y, x + size, y, x + size, y + size, x, y + size, paint(x, y, 9, 0));
	for (let k = 30; k >= 0; k--) {
		const a = s * k * size, b = a + s * size;
		row(P, 0, P.n - 1, 0, min(a, b), 0, max(a, b), size, (i, v) => {
			const x = P.x[i] + P.nx[i] * v, y = P.y[i] + P.ny[i] * v;
			return far(x, y) > (k + 0.5) * size * 0.86 && (k < 1 || inside(x, y)) ? paint(x, y, k, i) : null;
		});
	}
	return P;
}
// Rings of stones around a point, from the outside in; paint(row, share of the way around, x, y)
function disc(x, y, r, size, paint, from = 0, to = 2 * PI) {
	size = max(size, 4 / U);
	const n = max(1, round(r / size)), t = r / n;
	for (let k = 0; k < n; k++) {
		const a = r - k * t, b = max(0.1, a - t), m = k === n - 1 ? max(1, round((to - from) / 1.6)) : max(3, round((a - t / 2) * (to - from) / size)), o = to - from > 6 ? rnd() * 6 : from;
		for (let i = 0; i < m; i++) {
			const p = o + i * (to - from) / m, q = o + (i + 1) * (to - from) / m, c = (p + q) / 2, l = (a + b) / 2;
			const C = paint(k, (i + 0.5) / m, l * cos(c), l * sin(c));
			if (C) stone(x + a * cos(p), y + a * sin(p), x + a * cos(q), y + a * sin(q), x + b * cos(q), y + b * sin(q), x + b * cos(p), y + b * sin(p), C);
		}
	}
}

// ── The picture ──
// Light falls from the upper left: how lit a side of a body is, from -1 to 1
const lit = (P, i, v) => -v * (P.nx[i] * 0.42 + P.ny[i] * 0.9);

function ground() {
	const s = max(12 * STONE, 6 / U), bend = (x, y) => y + 9 * sin(x * 0.0042 + y * 0.003) + 5 * sin(x * 0.011 - y * 0.006);
	tag = 0;
	for (let y = -24; y < Y + 24; y += s) for (let x = -20 - rnd() * s; x < X + 20;) {
		const l = s * (0.75 + rnd() * 0.6), e = x + l, patch = 0.5 + 0.3 * sin(x * 0.005 + y * 0.009) + 0.2 * sin(y * 0.021 - x * 0.003);
		stone(x, bend(x, y), e, bend(e, y), e, bend(e, y + s), x, bend(x, y + s), pick(pal.ground, patch * 0.7 + rnd() * 0.3));
		x = e;
	}
	// Short lines of water, as the old floors have them
	tag = FIG;
	for (let i = 0; i < 46; i++) {
		const side = i % 2, x = side ? X - 130 - rnd() * 660 : 130 + rnd() * 620, y = 170 + rnd() * (Y - 420), l = 50 + rnd() * 90;
		const P = path([[x, y], [x + l * 0.25, y - 5], [x + l * 0.5, y + 4], [x + l * 0.75, y - 4], [x + l, y + 3]]);
		tube(P, 4, 8, (t) => mix(pick(pal.halo, 1), pal.side[1], 0.35 + 0.3 * sin(t * 3)));
	}
}

function border() {
	const q = 45 / U, s = 7, band = 30, mid = q + 8 + band, L = 62;
	tag = FIG;
	const sides = [[q, mid, X - q, mid], [X - q, Y - mid, q, Y - mid], [mid, Y - q, mid, q], [X - mid, q, X - mid, Y - q]];
	for (const [x0, y0, x1, y1] of sides) {
		const P = path([[x0, y0], [x1, y1]]);
		tube(P, band + 8, 8, (t, v) => abs(v) > 0.8 ? pick(pal.gold4, 0.45 + rnd() * 0.4) : any(pal.deep));
		const len = hypot(x1 - x0, y1 - y0) - 2 * (band + 8) - 20, n = round(len / L), d = len / n, ux = (x1 - x0) / hypot(x1 - x0, y1 - y0), uy = (y1 - y0) / hypot(x1 - x0, y1 - y0);
		for (let i = 0; i < n; i++) {
			const o = band + 18 + i * d, A = 15, at = (t, v) => [x0 + ux * (o + t * d) - uy * v, y0 + uy * (o + t * d) + ux * v];
			for (let k = 0; k < 2; k++) {
				const f = (i + k) % 2 ? 1 : -1, c = [pal.orange, pal.side][(i + k) % 2];
				tube(path([at(0, -A * f), at(0.2, -A * f * 0.8), at(0.5, 0), at(0.8, A * f * 0.8), at(1, A * f)]), 10.5, s, (t, v, r, m) => r === 0 ? any(pal.line) : r === m - 1 ? any(pal.white) : c[1]);
			}
			disc(...at(0, 0), 5, 5, () => pal.gold4[3]);
		}
	}
	for (const x of [mid, X - mid]) for (const y of [mid, Y - mid]) disc(x, y, band + 8, 8, (k, t) => k < 1 ? pick(pal.gold4, 0.6) : k < 2 ? any(pal.line) : k < 4 ? (floor(t * 8) % 2 ? pick(pal.orange, 0.6) : any(pal.belly)) : pal.gold4[3]);
	// A row of breaking waves along the bottom
	const n = round((X - 2 * mid - 2 * band - 30) / 104), d = (X - 2 * mid - 2 * band - 30) / n;
	for (let i = n - 1; i >= 0; i--) {
		const x = mid + band + 15 + i * d, b = Y - mid - band - 8, p = (a, c) => [x + a * d, b - c];
		tube(path([p(-0.25, 4), p(0.2, 8), p(0.55, 20), p(0.78, 42)], [-1, 19, 5, 0.95]), (t) => along1([4, 10, 15, 14, 11, 8, 6, 5, 3], t), s, (t, v, r, m) => r === m - 1 && m > 1 ? any(pal.belly) : r === 0 && m > 2 ? any(pal.back) : pick(pal.side, 0.5 + v * 0.5));
	}
}

function weed(x, y, size, shades, lean) {
	for (let i = 0; i < 5; i++) {
		const a = lean + (i - 2) * 0.34, l = size * (1 - abs(i - 2) * 0.16) * (0.9 + rnd() * 0.2), c = sin(a), e = -cos(a), b = (i % 2 ? 1 : -1) * 16;
		const P = path([[x + (i - 2) * 7, y], [x + c * l * 0.35 + b, y + e * l * 0.35], [x + c * l * 0.7 - b, y + e * l * 0.7], [x + c * l * 1.1 + b, y + e * l]]);
		tube(P, (t) => along1([6, 9, 11, 8, 2], t), 7, (t, v, r, n) => r === 0 ? pick(shades, 0) : pick(shades, 0.3 + 0.6 * t + 0.2 * v));
	}
}

// A dolphin along a line from its nose to its tail
function dolphin(pts, k) {
	const P = path(pts), size = 8.5, N = P.n - 1, on = (t, v) => { const i = round(t * N); return [P.x[i] + P.nx[i] * v * k, P.y[i] + P.ny[i] * v * k]; };
	const fin = (a, b, c, wide, shades) => tube(path([a, b, c]), (t) => along1(wide, t) * k, 7, (t, v, r, n) => r === 0 || r === n - 1 ? any(pal.line) : pick(shades, 0.3 + rnd() * 0.5));
	tag = FIG;
	for (let i = 0; i <= N; i++) P.hw[i] = along1([9, 13, 44, 56, 59, 55, 47, 36, 24, 14, 8], i / N) * k;
	echo(P, 2, 11, pal.halo);
	fin(on(0.97, 0), on(1, -36), [on(1, -74)[0] - 26 * k, on(1, -74)[1]], [10, 17, 15, 3], pal.back);
	fin(on(0.97, 0), on(1, 30), [on(1, 62)[0] - 20 * k, on(1, 62)[1] + 14 * k], [10, 17, 15, 3], pal.back);
	fin(on(0.4, 40), on(0.45, 84), on(0.54, 112), [38, 25, 13, 3], pal.back);
	tube(P, (t) => along1([9, 13, 44, 56, 59, 55, 47, 36, 24, 14, 8], t) * k, size, (t, v, r, n) => {
		if (t < 0.17 && abs(v + 0.12) < 1 / n) return pal.line[1];
		if ((r === 0 || r === n - 1) && t > 0.09) return any(pal.line);
		const b = -v + 0.16 * sin(t * 9 + 1);
		return b < -0.3 ? pick(pal.back, (b + 1) * 1.1) : b < 0.3 ? pick(pal.side, (b + 0.3) * 1.5) : any(pal.belly);
	});
	fin(on(0.3, -22), on(0.35, -66), on(0.43, -104), [17, 20, 14, 3], pal.back);
	disc(...on(0.19, 10), 12 * k, 5, (r) => r ? pal.line[0] : pal.white[0]);
}

// A fish that looks along `a`. `no` and `of` say where it swims in its row
function fish(x, y, l, a, tall, shades, stripe, size, no = 0, of = 1, kind = FIG) {
	const c = cos(a), s = sin(a), at = (u, v) => [x - c * l * (u - 0.5) - s * v * l, y - s * l * (u - 0.5) + c * v * l];
	const P = path([at(0, 0.02), at(0.25, 0), at(0.5, -0.02), at(0.75, 0), at(0.86, 0.01)]), f = (A, B, C, wide, t) => tube(path([A, B, C]), (u) => along1(wide, u) * l, size, (u, v, r, n) => r === 0 ? pick(pal.line, 1) : pick(t, 0.2 + u * 0.7));
	tag = kind; along = no / of;
	for (let i = 0; i < P.n; i++) P.hw[i] = along1([0.1, 0.62, 0.95, 1, 0.84, 0.55, 0.3, 0.16], i / P.n) * tall * l;
	if (size > 6) echo(P, 1, 9, pal.halo);
	f(at(0.84, 0), at(0.94, -0.09), at(1.02, -0.2), [0.04, 0.07, 0.02], stripe);
	f(at(0.84, 0), at(0.94, 0.1), at(1.02, 0.2), [0.04, 0.07, 0.02], stripe);
	f(at(0.3, -tall), at(0.5, -tall - 0.05), at(0.68, -tall * 0.7), [0.02, 0.06, 0.02], stripe);
	f(at(0.45, tall * 0.9), at(0.55, tall + 0.03), at(0.66, tall * 0.8), [0.02, 0.05, 0.02], stripe);
	tube(P, (t) => along1([0.1, 0.62, 0.95, 1, 0.84, 0.55, 0.3, 0.16], t) * tall * l, size, (t, v, r, n) => {
		along = (no + t) / of;
		// Seen from the nose the back is on the left, so `v` counts from the belly up or down with the direction
		if (r === 0 || (r === n - 1 && n > 3)) return any(pal.line);
		if (t > 0.25 && t < 0.31) return pick(stripe, 0.2);
		return t > 0.34 && sin(t * 24) > 0.55 ? pick(stripe, 0.5) : pick(shades, 0.5 + lit(P, round(t * (P.n - 1)), v) * 0.55);
	});
	disc(...at(0.16, -tall * 0.24), max(size * 1.1, l * 0.045), max(3.6, l * 0.024), (r) => r ? pal.line[0] : pal.white[0]);
}

function starfish(x, y, r, a) {
	tag = FIG;
	for (const pass of [0, 1]) for (let i = 0; i < 5; i++) {
		const b = a + i * 1.2566, P = path([[x, y], [x + cos(b) * r * 0.5, y + sin(b) * r * 0.5], [x + cos(b + 0.14) * r, y + sin(b + 0.14) * r]]), wide = (t) => along1([0.31, 0.27, 0.19, 0.11, 0.03], t) * r;
		if (!pass) { for (let k = 0; k < P.n; k++) P.hw[k] = wide(k / P.n); echo(P, 2, 10, pal.halo); continue; }
		tube(P, wide, 7.5, (t, v, k, n, j) => (k === 0 || k === n - 1) && t > 0.3 ? any(pal.line) : abs(v) < 0.24 ? pick(pal.gold4, 0.8) : pick(pal.orange, 0.5 + 0.5 * lit(P, j, v)));
	}
	disc(x, y, r * 0.24, 7, (k) => k % 2 ? pick(pal.gold4, 0.8) : pick(pal.orange, 0.6));
}
function scallop(x, y, r, a, shades) {
	tag = FIG;
	disc(x, y, r + 20, 10, (k) => k < 2 ? any(pal.halo) : null, a - 1.25, a + 1.25);
	disc(x, y, r, 8, (k, t) => k < 1 ? any(pal.line) : pick(floor(t * 9) % 2 ? pal.white : shades, 0.95 - k * 0.07 - rnd() * 0.2), a - 1.1, a + 1.1);
	disc(x - cos(a) * 6, y - sin(a) * 6, 15, 7, (k) => k ? pick(shades, 0.9) : pick(pal.line, 1));
}
function snail(x, y, r, a, shades) {
	tag = FIG;
	const P = path([[x + cos(a) * r * 2.1, y + sin(a) * r * 2.1], [x + cos(a) * r * 1.3 + sin(a) * r * 0.5, y + sin(a) * r * 1.3 - cos(a) * r * 0.5], [x + sin(a) * r, y - cos(a) * r]], [-1, r * 0.95, r * 0.2, 1.7]), wide = (t) => along1([0.06, 0.34, 0.5, 0.42, 0.32, 0.24, 0.16], t) * r;
	for (let k = 0; k < P.n; k++) P.hw[k] = wide(k / P.n);
	echo(P, 2, 10, pal.halo);
	tube(P, wide, 7, (t, v, k, n, j) => k === 0 || (k === n - 1 && t < 0.35) ? any(pal.line) : sin(t * 60) > 0.6 ? pick(shades, 0.15) : pick(shades, 0.6 + 0.4 * lit(P, j, v)));
}

// The arms: points from the head outward, the curl at the end, the side of the suckers and the half-width at the root
const ARMS = [
	[[[-60, 600], [-190, 715], [-310, 765], [-385, 715]], [1, 46, 10, 1.45], 1, 36],
	[[[60, 590], [200, 690], [300, 700]], [1, 58, 11, 1.5], 1, 34],
	[[[-10, 620], [20, 800], [-10, 960], [50, 1105], [180, 1150]], [-1, 62, 11, 1.5], -1, 40],
	[[[-40, 600], [-120, 760], [-290, 915], [-520, 1055], [-760, 1118], [-960, 1108]], [1, 58, 10, 1.6], 1, 46],
	[[[50, 600], [120, 770], [250, 850], [300, 960]], [1, 60, 11, 1.5], 1, 40],
	[[[-30, 620], [-50, 790], [-180, 900], [-225, 1010]], [-1, 62, 11, 1.5], -1, 42],
	[[[-50, 560], [-170, 610], [-275, 540], [-300, 420]], [1, 60, 11, 1.5], 1, 42],
	[[[50, 560], [170, 620], [285, 550], [318, 420]], [-1, 56, 11, 1.5], -1, 40]
];

function octopus() {
	const cx = X - 405, dy = Y - 1300, size = 9.5;
	const arms = ARMS.map(([pts, curl, side, root]) => {
		const P = path(pts.map(([x, y]) => [cx + x, y + dy]), curl), wide = (t) => root * pow(1 - t, 0.72) + 4.5 + 13 * exp(-t * 16);
		for (let i = 0; i < P.n; i++) P.hw[i] = wide(i / P.n);
		return [P, wide, side];
	});
	const M = [[-96, 455], [-118, 330], [-92, 200], [0, 112], [118, 108], [205, 190], [212, 310], [150, 420], [112, 470], [122, 540], [70, 610], [0, 632], [-72, 608], [-124, 535]].map(([x, y]) => [cx + x, y + dy]);
	const head = path(M, 0, true);
	for (const [P] of arms) echo(P, 3, 11, pal.halo);
	echo(head, 3, 11, pal.halo);
	for (const [P, wide, side] of arms) {
		tag = ARM + FIG;
		tube(P, wide, size, (t, v, r, n, i) => {
			along = t;
			tag = ARM + FIG;
			if ((r === 0 || r === n - 1) && n > 2) return any(pal.line);
			if (t > 0.03 && rnd() < 0.045) { tag |= GLASS; return pick(pal.gold4, 0.9); }
			// Darker bands across the back, and the light from the upper left
			const spot = sin(t * 46 + sin(t * 17) * 2) > 0.5 && v * side < -0.05 ? 0.17 : 0;
			return pick(pal.octo, 0.52 + 0.5 * lit(P, i, v) - spot);
		});
		tag = ARM + FIG;
		for (let i = 46; i < P.n - 10;) {
			const hw = P.hw[i], r = max(5, hw * 0.36), v = side * (hw - r * 0.86), x = P.x[i] + P.nx[i] * v, y = P.y[i] + P.ny[i] * v;
			along = i / P.n;
			if (r > 7.5) { disc(x, y, r + 2.5, r + 2.5, () => pal.line[1]); disc(x, y, r, r * 0.58, (k) => k ? any(pal.pit) : any(pal.suck)); } else disc(x, y, r, 9, () => any(pal.suck));
			// Closer together on the inside of a curl
			const j = min(P.n - 1, i + 4), turn = abs(atan2(P.nx[i] * P.ny[j] - P.ny[i] * P.nx[j], P.nx[i] * P.nx[j] + P.ny[i] * P.ny[j])) / 8;
			i += max(3, round(r * 2.15 / max(0.35, 1 - turn * hw * 0.7) / 2));
		}
	}
	tag = ARM + FIG; along = 0;
	blob(M, size, (x, y, k, i) => {
		const a = (x - cx - 50) / 165, b = (y - dy - 300) / 220, low = smooth(560, 620, y - dy);
		tag = ARM + FIG; along = clamp((620 - y + dy) / 950, 0, 0.55);
		if (k === 0 && low < 0.4) return any(pal.line);
		const neck = 0.16 * exp(-pow((x - cx) / 95, 2) - pow((y - dy - 470) / 40, 2)), l = 0.6 - a * 0.3 - b * 0.34 - neck + (y - dy > 440 ? 0.3 : 0);
		// Spots on the mantle, in gold glass
		const u = a * 3.1 + b * 0.8, q = b * 3.3 - a * 0.7, du = u - round(u), dq = q - round(q), d = hypot(du, dq);
		if (y - dy < 420 && k > 1) { if (d < 0.17) { tag |= GLASS; return pick(pal.gold4, 0.9); } if (d < 0.32) return pick(pal.octo, l - 0.3); }
		return pick(pal.octo, l);
	});
	// The eyes: gold around a field of small stones on which the pupil moves
	for (const [x, y, r] of [[-74, 492, 47], [78, 498, 47]]) {
		const ex = cx + x, ey = y + dy, s = max(7, 4.6 / U);
		tag = ARM + FIG; along = 0;
		disc(ex, ey, r + 9, 9, (k) => k > 1 ? null : pick(k ? pal.line : pal.octo, k ? rnd() : 0.85));
		tag = FIG + GLASS;
		disc(ex, ey, r - 7, 8, () => pick(pal.gold4, 0.6 + rnd() * 0.3));
		tag = EYE + FIG;
		const e = r - 15;
		disc(ex, ey, e + 1, s, (k, t, a, b) => { along = 0.5 + a / e / 2; rnd2 = 0.5 + b / e / 2; return k ? pick(pal.white, rnd() * 0.6) : pick(pal.orange, 0.95); });
		rnd2 = -1;
	}
}

function lay() {
	const got = FOLLOW_THEME ? theme && theme.colors : { accent: COLOR_GOLD, accent2: COLOR_CORAL, accent3: COLOR_SEA }, P = dark ? DARK : LIGHT, ref = FOLLOW_THEME ? P : DARK;
	// The palette moves as far as the theme's colors are from this theme's own
	const to = (names, c, own, k) => { for (const n of names.split(' ')) pal[n] = c ? P[n].map((v) => mix(v, v.map((z, i) => z + rgb(c)[i] - rgb(own)[i]), k)) : P[n]; };
	pal = Object.assign({}, P);
	if (got) { to('gold4', got.accent, ref.gold, 0.6); to('octo pit', got.accent2, ref.coral, 0.6); to('back side green', got.accent3, ref.sea, 0.6); to('ground halo deep', got.background, P.page, 0.9); }
	U = clamp(min(h / 1300, w / 1750), 0.34, 3); X = w / U; Y = h / U;
	seed = 4711; count = 0; along = 0; rnd2 = -1;
	ground(); border();
	tag = FIG; weed(150, Y - 150, 210, pal.green, 0.16); weed(268, Y - 142, 130, pal.rose, 0.1); weed(700, Y - 142, 120, pal.green, -0.1);
	dolphin([[690, 400], [610, 310], [480, 236], [340, 246], [230, 330], [170, 440], [176, 540]], 1);
	dolphin([[560, 590], [500, 516], [412, 462], [318, 478], [250, 545], [222, 622]], 0.72);
	for (let i = 0; i < 6; i++) fish(188 + i * 104, 742 + 26 * sin(i * 1.3), 92, 0.16 * cos(i * 1.3), 0.2, [pal.orange, pal.side, pal.rose][i % 3], [pal.white, pal.gold4, pal.gold4][i % 3], 6, i, 6, FISH + FIG);
	fish(330, 890, 220, 0.06, 0.25, pal.gold4, pal.rose, 7.5);
	starfish(560, 985, 86, -0.5);
	scallop(372, Y - 158, 62, -1.5, pal.rose);
	snail(700, 890, 34, 0.5, pal.sand);
	octopus();
}

// ── WebGL ──
const LAY_V = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; layout(location=3) in vec4 k;
uniform vec2 R; out vec2 p; flat out vec3 e0,e1,e2,e3; flat out vec4 C,K; flat out vec2 m;
vec3 edge(vec2 u,vec2 v,vec2 m){ vec2 n=normalize(vec2(u.y-v.y,v.x-u.x)+1e-5); if(dot(n,m-u)<0.)n=-n; return vec3(n,-dot(n,u)); }
void main(){ m=(a.xy+a.zw+b.xy+b.zw)*.25; e0=edge(a.xy,a.zw,m); e1=edge(a.zw,b.xy,m); e2=edge(b.xy,b.zw,m); e3=edge(b.zw,a.xy,m); C=c; K=k;
 vec2 q=gl_VertexID==0?a.xy:gl_VertexID==1?a.zw:gl_VertexID==2?b.zw:b.xy; p=q+normalize(q-m+1e-4)*1.5; gl_Position=vec4(p.x/R.x*2.-1.,p.y/R.y*2.-1.,0,1); }`;
const LAY_F = `#version 300 es
precision highp float; in vec2 p; flat in vec3 e0,e1,e2,e3; flat in vec4 C,K; flat in vec2 m; uniform float S,G,D; uniform vec3 J; layout(location=0) out vec4 o; layout(location=1) out vec4 q;
float h(vec2 v){ return fract(sin(dot(v,vec2(12.99,78.23)))*43758.5); }
void main(){ vec4 d=vec4(dot(e0.xy,p)+e0.z,dot(e1.xy,p)+e1.z,dot(e2.xy,p)+e2.z,dot(e3.xy,p)+e3.z); float l=min(min(d.x,d.y),min(d.z,d.w));
 float s=-log(dot(exp(-d*1.6),vec4(1)))/1.6, px=.55/S; if(l<-.9) discard;
 vec2 n=l==d.x?e0.xy:l==d.y?e1.xy:l==d.z?e2.xy:e3.xy;
 int kind=int(K.b*255.+.5); bool fig=(kind&48)>0;
 float face=smoothstep(G*.55-px,G*.55+px,s), rim=1.-smoothstep(G*.55+.2,G*.55+1.7,s), li=dot(n,vec2(.45,.89));
 vec3 c=C.rgb; float a=C.a*6.28; c*=1.+(fig?.022:.01)*dot(p-m,vec2(cos(a),sin(a)))+(h(floor(p*1.2))-.5)*(fig?.09:.05);
 c+=rim*(li>0.?vec3(1.,.95,.85)*li*(fig?.2:.07)*(D>.5?.6+c:vec3(.7)):c*li*(fig?.34:.13));
 vec3 g=D>.5?mix(c*.3,J,.5):mix(c*.8,J,fig?.45:.42); if(!fig) g=mix(g,c,D>.5?.25:.4);
 o=vec4(mix(g,c,face),smoothstep(-.8,.0,l)); q=vec4(K.rgb,1); }`;
const SEE_V = `#version 300 es
void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1); }`;
const SEE_F = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D A,B,W; uniform vec2 R; uniform vec4 T,Q,E,N; uniform vec3 M,V1,V2; uniform float S,D,U;
// T: time, thinking, writing, run. Q: the ring. E: the gaze, refraction, caustics. N: calm, gold, half-height of the row of fish, its place
float side(float x){ float d=x-R.x*.5; if(R.x<1100.) return 0.; return smoothstep(-70.,max(110.,(R.x*.5-560.)*.32),abs(d)-(d<0.?500.:560.)); }
void main(){ vec2 p=vec2(gl_FragCoord.x,R.y*S-gl_FragCoord.y)/S, u=p/U; float t=T.x;
 float wide=side(p.x+34.*sin(p.y*.007+1.)*sin(p.y*.0023)), low=smoothstep(.83,.9,p.y/R.y)*.55, calm=N.x*(1.-wide)*(R.x<1100.?1.:1.-low);
 vec2 d=vec2(sin(u.y*.021+t*.9)+.6*sin(u.x*.013+u.y*.034-t*1.27),cos(u.x*.018-t*.83)+.6*sin(u.y*.027+u.x*.009+t*1.1))*.95*E.z;
 float row=exp(-pow((u.y-N.w)/N.z,2.))*smoothstep(760.,640.,u.x); d.y+=row*T.z*3.4*sin(u.x*.045+T.w*5.); d.x+=row*T.z*2.5*sin(T.w*1.9);
 vec2 v=p-Q.xy; float r=length(v), z=(r-Q.z)/38., ring=exp(-z*z)*Q.w*(1.-.6*calm), wake=exp(-max(0.,Q.z-r)/190.)*step(r,Q.z+20.)*Q.w;
 d+=v/max(r,1.)*ring*sin(z*2.6)*7.;
 vec2 s=(p+d)/R; vec3 c=texture(A,s).rgb; vec4 k=texture(B,s); int kind=int(k.b*255.+.5), type=kind>>6; bool fig=(kind&48)>0;
 if(type==3){ vec2 e=(k.rg-.5)*2.-E.xy; e.y*=2.1; c*=mix(vec3(.13,.08,.2),vec3(1),smoothstep(.5,.66,length(e))); }
 float y=dot(c,vec3(.3,.59,.11));
 if(type==1){ float q=fract(k.r*1.5-t*.2+(k.g-.5)*.22), b=exp(-pow((q-.5)*8.,2.)); c*=1.+T.y*b*(D>.5?.9:.35)*step(.25,k.g); c+=T.y*b*step(.72,k.g)*vec3(1.,.85,.6)*.35;
  q=fract(k.r*1.25-T.w*.3+(k.g-.5)*.07); b=smoothstep(0.,.1,q)*smoothstep(.62,.3,q); vec3 n=mix(V1,V2,smoothstep(.12,.42,q))*(D>.5?.06+y*1.95:.2+y*1.2); c=mix(c,n,T.z*b*.9); }
 if(type==2){ float q=fract(k.r*1.-T.w*.35+(k.g-.5)*.1); c*=1.+T.z*(D>.5?.9:.3)*smoothstep(.0,.25,q)*smoothstep(.55,.25,q); }
 if((kind&32)>0){ float g=pow(.5+.5*sin(k.g*40.+t*(.5+k.g*.6)+u.x*.01),18.); c+=vec3(1.,.82,.45)*N.y*(D>.5?1.:.6)*(g*.55+wake*1.1); }
 float a=.5*(texture(W,u/640.+vec2(t*.011,t*.007)+d*.004).r+texture(W,mat2(.8,.6,-.6,.8)*u/820.-vec2(t*.009,-t*.006)).g);
 a=smoothstep(.3,.9,a)*E.w; float still=1.-.72*calm;
 float pool=D>.5?mix(.86,1.14,smoothstep(1500.,200.,length(u-vec2(R.x/U-700.,150.)))):1.;
 if(D>.5){ c*=pool*(.8+a*1.5*still*vec3(.72,.92,1.)); c+=a*still*vec3(.03,.085,.1); } else { c*=mix(vec3(1.),vec3(1.,.99,.965),still); c+=a*still*vec3(.3,.26,.17)*(fig?.9:.55); }
 c+=ring*(D>.5?vec3(.24,.42,.5)*(.5+.5*cos(z*3.)):vec3(.2,.13,.07)*sin(z*3.)*1.6);
 float f=calm*((fig?.79:D>.5?.4:.66)+(R.x<1100.?.09:0.)); c=mix(c,M,f); if(D>.5){ float m=max(c.r,max(c.g,c.b)); c*=mix(1.,min(1.,.36/m),calm*calm); }
 o=vec4(c,1); }`;

let layP, seeP, vao, frameBuf, texA, texB, texW;
function program(v, f) {
	const p = gl.createProgram();
	for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
		const o = gl.createShader(t);
		gl.shaderSource(o, s); gl.compileShader(o);
		if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
		gl.attachShader(p, o);
	}
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
	const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
	for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i).name; p[u] = gl.getUniformLocation(p, u); }
	return p;
}
function texture(wd, hg, data, filter, wrap) {
	const t = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, t);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wd, hg, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
	for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
	return t;
}

// Light through moving water: rays bent by small waves and counted where they land. It tiles
function caustics() {
	const n = 256, data = new Uint8Array(n * n * 4), sine = new F32(1024).map((_, i) => sin(i * PI / 512)), rays = 620;
	seed = 99;
	for (let map = 0; map < 2; map++) {
		const hit = new F32(n * n), waves = [];
		for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, f = 2.6 + i * 0.55, kx = round(cos(a) * f), ky = round(sin(a) * f), l = hypot(kx, ky) || 1; waves.push([kx, ky, rnd() * 1024, 4.6 / l * kx / 2, 4.6 / l * ky / 2]); }
		for (let j = 0; j < rays; j++) for (let i = 0; i < rays; i++) {
			let x = i / rays * n, y = j / rays * n;
			for (const [kx, ky, ph, ax, ay] of waves) { const s = sine[(kx * i + ky * j) / rays * 1024 + ph & 1023]; x += ax * s; y += ay * s; }
			hit[(floor(y) & 255) * n + (floor(x) & 255)]++;
		}
		for (let i = 0; i < n * n; i++) {
			let s = 0;
			for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += hit[((i >> 8) + b & 255) * n + (i + a & 255)] * (a || b ? 1 : 2);
			data[i * 4 + map] = min(255, s / 10 * 15);
		}
	}
	return texture(n, n, data, gl.LINEAR, gl.REPEAT);
}

function start() {
	layP = program(LAY_V, LAY_F); seeP = program(SEE_V, SEE_F);
	texW = caustics(); texA = texB = null; frameBuf = gl.createFramebuffer();
	vao = gl.createVertexArray();
}

function build() {
	if (!w || !h) return;
	canvas.width = max(1, round(w * dpr)); canvas.height = max(1, round(h * dpr));
	lay();
	if (!gl || gl.isContextLost()) return;
	const W = canvas.width, H = canvas.height;
	if (texA) { gl.deleteTexture(texA); gl.deleteTexture(texB); }
	texA = texture(W, H, null, gl.LINEAR, gl.MIRRORED_REPEAT); texB = texture(W, H, null, gl.NEAREST, gl.MIRRORED_REPEAT);
	gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuf);
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texA, 0);
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, texB, 0);
	gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
	gl.viewport(0, 0, W, H);
	gl.clearColor(...pal.ground[1].map((v) => v / 255), 1); gl.clear(gl.COLOR_BUFFER_BIT);
	gl.bindVertexArray(vao);
	const made = [corners.subarray(0, count * 8), paints.subarray(0, count * 8)].map((d, n) => {
		const b = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
		for (let i = 0; i < 2; i++) { const at = n * 2 + i; gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, n ? gl.UNSIGNED_BYTE : gl.FLOAT, !!n, n ? 8 : 32, i * (n ? 4 : 16)); gl.vertexAttribDivisor(at, 1); }
		return b;
	});
	gl.useProgram(layP);
	gl.uniform2f(layP.R, w, h); gl.uniform1f(layP.S, dpr); gl.uniform1f(layP.G, GAPS * clamp(U * 1.35, 0.8, 1.6)); gl.uniform1f(layP.D, dark ? 1 : 0);
	gl.uniform3fv(layP.J, rgb(dark ? '#060b20' : '#d2ba94').map((v) => v / 255));
	gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
	gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
	gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
	for (const b of made) gl.deleteBuffer(b);
}

function drop(x, y, power) { if (reduced) return; ring = 0; ringX = x; ringY = y; ringPower = power; }

function look(dt) {
	gazeWait -= dt;
	if (gazeWait < 0) {
		const a = random() * 6.28, r = think > 0.5 ? 0.42 : 0.3;
		goalX = state === 'writing' ? -0.38 + random() * 0.2 : cos(a) * r; goalY = state === 'writing' ? 0.16 : sin(a) * r * 0.7;
		gazeWait = think > 0.5 ? 0.7 + random() : 3 + random() * 6;
	}
	const k = reduced ? 0 : 1 - exp(-dt * 5);
	gazeX += (goalX - gazeX) * k; gazeY += (goalY - gazeY) * k;
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!gl || !texA || gl.isContextLost() || now - last < 1000 / MAX_FPS - 4) return;
	const dt = min((now - last) / 1000, 0.1), ease = 1 - exp(-dt * 1.8);
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.15 : 1)) % 6000;
	run = (run + dt * (reduced ? 0.2 : 1)) % 6000;
	think += ((state !== 'idle' && state !== 'writing' ? 1 : 0) - think) * ease;
	write += ((state === 'writing' ? 1 : 0) - write) * ease;
	look(dt);
	if (DROP_EVERY > 0 && (dropWait -= dt) < 0) { dropWait = DROP_EVERY * (0.5 + random()); if (ring < 0) drop(random() < 0.5 ? w * 0.12 : w * 0.8, h * (0.3 + random() * 0.4), 0.45); }
	const reach = hypot(w, h) * (ringPower < 0.7 ? 0.35 : 1);
	if (ring >= 0 && (ring += dt * max(380, w * 0.27)) > reach) ring = -1;
	const p = seeP;
	gl.viewport(0, 0, canvas.width, canvas.height);
	gl.useProgram(p); gl.bindVertexArray(null);
	gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA); gl.uniform1i(p.A, 0);
	gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB); gl.uniform1i(p.B, 1);
	gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texW); gl.uniform1i(p.W, 2);
	gl.activeTexture(gl.TEXTURE0);
	gl.uniform2f(p.R, w, h); gl.uniform1f(p.S, dpr); gl.uniform1f(p.U, U); gl.uniform1f(p.D, dark ? 1 : 0);
	gl.uniform4f(p.T, time, think * SHIMMER, write * COLOR_WAVE, run);
	gl.uniform4f(p.Q, ringX, ringY, max(0, ring), ring < 0 ? 0 : ringPower * RING * smooth(0, 60, ring) * (1 - smooth(reach * 0.55, reach, ring)));
	gl.uniform4f(p.E, gazeX, gazeY, REFRACTION, CAUSTICS);
	gl.uniform4f(p.N, (CALM_CHAT ? TEXT_CALM : 0), GOLD, 60, 742);
	const g = pal.ground[1], a = pal.side[2], b = pal.gold4[3];
	gl.uniform3f(p.M, g[0] / 255, g[1] / 255, g[2] / 255); gl.uniform3f(p.V1, a[0] / 255, a[1] / 255, a[2] / 255); gl.uniform3f(p.V2, b[0] / 255, b[1] / 255, b[2] / 255);
	gl.drawArrays(gl.TRIANGLES, 0, 3);
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1); reduced = !!d.reducedMotion;
			theme = d.theme || null; dark = !theme || theme.dark !== false;
			if (gl) {
				canvas.addEventListener('webglcontextlost', (v) => v.preventDefault());
				canvas.addEventListener('webglcontextrestored', () => { start(); build(); });
				try { start(); } catch (x) { console.error('Octopus Mosaic: ' + x.message); gl = null; return; }
			} else {
				console.warn('Octopus Mosaic: this browser has no WebGL 2, so there is no picture.');
				return;
			}
			build();
			requestAnimationFrame(frame);
			break;
		case 'resize': w = d.width; h = d.height; dpr = min(2, d.dpr || 1); if (canvas) build(); break;
		case 'theme': theme = d; dark = d.dark !== false; if (canvas) build(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'activity':
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done') drop(w - 640 * U, h * 0.62, 1);
			if (d.state !== state) gazeWait = 0;
			state = d.state;
			break;
		case 'mousedown': if (w > 1100 && abs(d.x - w / 2) > 540) drop(d.x, d.y, 0.5); break;
	}
};
