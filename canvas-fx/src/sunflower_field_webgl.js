/**
 * Title: Sunflower Field
 * Description: A moving oil painting: giant sunflowers, a farmhouse and a sky whose strokes flow around the sun or the moon. The swirls speed up while the AI thinks, birds and new strokes come while it writes, and a gust ends the answer.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // overall speed (0-3)
const SKY_FLOW     = 1;     // how fast the strokes of the sky flow (0-3)
const WIND         = 1;     // how far the flowers sway (0-2)
const RELIEF       = 1;     // how thick the paint looks (0-2)
const STROKE_SIZE  = 1;     // size of the strokes in the sky and the fields (0.7-1.6)
const SWIRLS       = 1;     // how strongly the sky curls (0-1.5)
const STARS        = 11;    // number of stars, in the dark (0-11)
const TEXT_CALM    = 0.89;  // how calm the picture is behind the text, with Calm Chat on (0-1)
const BIRDS        = 14;    // birds that fly up when the AI writes (0-20)
const BIRDS_EVERY  = 55;    // seconds between birds passing by, 0 for none (0-300)
const PETALS       = 70;    // petals in the gust at the end of an answer (0-90)
const BUMBLEBEE    = true;  // a bumblebee visits the flowers
const MAX_FPS      = 30;    // most pictures a second (10-60)
const RENDER_SCALE = 1;     // sharpness; lower costs less (0.5-1)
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

const { floor, round, max, min, abs, sin, cos, hypot, atan2, sqrt, exp, PI } = Math;
// The picture is 1300 units high; HZ is the horizon. SLICE: most milliseconds of painting in one go
const WORDS = 18, MAXS = 90000, HZ = 800, TAU = PI * 2, SLICE = 9;
let canvas, gl, w = 0, h = 0, dpr = 1, S = 1, W = 1, K = 1, column = null, dark = true, reduced = false, pal, seed = 1, ready = false;
let last = 0, held = 0, skyAt = 0, T = 5, Q = 5, flow = 5, turn = 0, paint = 0, paintFade = 0, gust = -1e4, gustS = 0, state = 'idle', think = 0, rest = 20, bandX = -1, bandL = 0, bandR = 0;
let progs, brush, fbo = {}, bufs = {}, mx = -1e4, my = -1e4, mk = 0, job = null, fade = 0;
const birds = [], petals = [], bee = { x: 0, y: 0, to: 0, wait: 0 };
let perch = [];

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const v = parseInt(hex, 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
const list = (s) => s.split(' ').map(rgb);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const tone = (l, t) => { const f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)); return mix(l[i], l[i + 1], f - i); };
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const near = (v) => (rnd() - 0.5) * 2 * v;
const pack = (c, a) => (clamp(round(c[0]), 0, 255) | clamp(round(c[1]), 0, 255) << 8 | clamp(round(c[2]), 0, 255) << 16 | clamp(round(a * 255), 0, 255) << 24) >>> 0;
// Soft noise, the same each time
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const noise = (x, y) => { const i = floor(x), j = floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j), p = hash(i, j), q = hash(i, j + 1); return (p + (hash(i + 1, j) - p) * a) * (1 - b) + (q + (hash(i + 1, j + 1) - q) * a) * b; };

// The paints, each from deep to pale
const DARK = {
	sky: list('0a1440 12246a 1c3f9a 2763b8 3d93c4 7cc8c4'), glow: list('1f5ea8 3fa0b4 a8cf9a f6dc78 fff3bc'), orb: list('e89a1c ffc93c ffe682 fff8d0'),
	hill: list('0c1a4c 16327a 245a9c 3a86b0'), grass: list('0a1838 12304e 1c5458 3f7c58 86a050'), crop: list('0e1640 23305a 4a4a4c 8a6c34 c09a48'),
	path: list('2a2f74 4a5aa8 7c94c8 c4d0cc'), wall: list('2c3684 5468ac 8fa6cc d6dcc4'), roof: list('2a1650 5c2450 9a3c44 d06a48'), blue: list('0a2a78 1c58b8 4a9ce0'), lamp: list('e8641c ffa02c ffe07a'),
	tree: list('04101e 08263a 0e4448 2a6a50 6c9a58'), straw: list('2c1e54 6a3e44 a8702c dca83c ffe28a'),
	petal: list('4a1830 8a3a14 c4700e eaa01c ffd04a ffeb9a'), rim: list('ffe89a d8f4e0'), disc: list('12061e 30102a 5c2620 a04c1c e08a2c'), eye: list('20301c 54602a 9a9a3c'),
	leaf: list('06182e 0c3a44 1c6450 4a9454 a4cc6c'), bird: list('081030 14285c a8d4e4'), ink: '050a2c', shine: 'fff0c8', wing: list('9cc8e8 e8f4ff'), calm: list('10205a 173a6c 151f44')
};
const LIGHT = {
	sky: list('3fa4c4 6cc4d2 9adcdc c4ecdf e8f5dc fdf6d8'), glow: list('8ad8d8 d2eecb f8efaa ffe272 fff6bc'), orb: list('ffb81c ffd83c fff08c fffbdc'),
	hill: list('5668b8 6f92cc 8cbad6 bcdcdc'), grass: list('54589a 5c8a5c 8fae4a c4cc58 eee48c'), crop: list('7a62a0 b0884c dcae3c f4d45c fff0a0'),
	path: list('a08cc8 d0b4cc f2d8bc fff2d8'), wall: list('9c90cc d4c4d8 faead0 fffbee'), roof: list('7c3a68 b84c40 e47848 ffae74'), blue: list('1c4ca0 2f7cd0 74b8ec'), lamp: list('3c4880 5874a8 a8c8dc'),
	tree: list('20385c 1e5450 3c7844 7c9c3c c0c458'), straw: list('7e5c9c b87c44 e8ac34 ffd75c fff3a8'),
	petal: list('a04a24 d8780c f8a80c ffcc1c ffe548 fff8a4'), rim: list('fff6a0 fffde0'), disc: list('36163c 5a2428 8c4218 c87820 f4b440'), eye: list('5c6424 949c30 d4cc50'),
	leaf: list('2c4870 2c6c50 589444 9cbc44 e0e478'), bird: list('1c2450 34407c 7080b4'), ink: '4a3a86', shine: 'fffbe8', wing: list('d8ecf4 ffffff'), calm: list('e2f4ea fbf5d8 fbeebc')
};

/* ── Strokes: each is one row of numbers for the graphics card ── */
const stage = new ArrayBuffer(MAXS * WORDS * 4), SF = new Float32Array(stage), SU = new Uint32Array(stage);
const few = new ArrayBuffer(400 * WORDS * 4), LF = new Float32Array(few), LU = new Uint32Array(few);
let F = SF, U = SU, n = 0;
// The plant a stroke belongs to: its pivot, sway, row, turn to the side and down, and how much it joins in
const grp = [0, 0, 0, 0, 0, 0, 0, 0];
const group = (x, y, amp, row, yaw = 0, pitch = 0, tn = 0, nod = 0) => { grp[0] = x; grp[1] = y; grp[2] = amp; grp[3] = row; grp[4] = yaw; grp[5] = pitch; grp[6] = tn; grp[7] = nod; };
function raw(x, y, len, wid, a, bend, c1, c2, z, dz) {
	const o = n * WORDS;
	if (o >= F.length) return;
	n++;
	F[o] = x; F[o + 1] = y; F[o + 2] = len; F[o + 3] = wid; F[o + 4] = a; F[o + 5] = abs(bend) < 0.01 ? 0.01 : bend; F[o + 6] = z; F[o + 7] = dz;
	for (let i = 0; i < 8; i++) F[o + 8 + i] = grp[i];
	U[o + 16] = c1; U[o + 17] = c2;
}
// A stroke from x, y in the direction a. t picks the paint from the list l, tip is how pointed it ends
function st(x, y, len, wid, a, bend, l, t, tip = 0, z = 0, dz = 0) {
	t += near(0.07);
	raw(x, y, len, wid, a, bend, pack(tone(l, t), tip), pack(tone(l, t + (rnd() < 0.6 ? 0.2 : -0.18)), rnd()), z, dz);
}
const dab = (x, y, len, wid, a, l, t, tip, z) => st(x - cos(a) * len / 2, y - sin(a) * len / 2, len, wid, a, 0, l, t, tip, z);
// The same in the measure of the house and its garden, which shrinks in a narrow window
const put = (x, y, len, wid, a, l, t) => dab(x * K, HZ + (y - HZ) * K, len * K, wid * K, a, l, t);
// Strokes all over an area, from a loose grid
function* fill(x0, y0, x1, y1, gx, gy, fn) {
	for (let y = y0; y <= y1; y += gy) { for (let x = x0 - rnd() * gx; x <= x1; x += gx) fn(x + near(gx * 0.45), y + near(gy * 0.5)); yield; }
}
// A smooth line through points: x, y and direction
const at = (p, t) => {
	const g = (i) => p[clamp(i, 0, p.length - 1)], f = clamp(t, 0, 1) * (p.length - 1), i = min(p.length - 2, floor(f)), k = f - i, o = [];
	for (let d = 0; d < 2; d++) { const a = g(i - 1)[d], b = g(i)[d], c = g(i + 1)[d], e = g(i + 2)[d], q = 2 * a - 5 * b + 4 * c - e, r = 3 * (b - c) + e - a; o[d] = b + 0.5 * k * (c - a + k * (q + k * r)); o[d + 2] = c - a + k * (2 * q + k * 3 * r); }
	o[2] = atan2(o[3], o[2]);
	return o;
};

/* ── The sky ── */
let curls = [];
const orb = { x: 0, y: 0, r: 0 };
function wayAt(x, y) {
	let dx = 1, dy = 0.34 * sin(x * 0.0042 + y * 0.006) + 0.2 * sin(x * 0.0016 - y * 0.003 + 1);
	for (const c of curls) {
		const ax = x - c[0], ay = y - c[1], q = ax * ax + ay * ay, s = c[2] * c[2];
		if (q > s * 6) continue;
		const d = sqrt(q) + 0.01, f = exp(-q / s) * 3.4 * SWIRLS * c[3];
		dx += (-ay / d - ax / d * 0.16) * f; dy += (ax / d - ay / d * 0.16) * f;
	}
	return atan2(dy, dx);
}
// A stroke that travels from one point to another along a curve. late: when the brush paints it, 0 for always
function flowing(x0, y0, x1, y1, a0, a1, len, wid, part, rate, weight, late, c1, c2) {
	const o = n++ * WORDS;
	F.set([x0, y0, x1, y1, cos(a0) * len, sin(a0) * len, cos(a1) * len, sin(a1) * len, wid, part, rnd(), rate, weight, late, 0, 0], o);
	U[o + 16] = pack(c1, 0.25); U[o + 17] = pack(c2, rnd());
}
function drift(x, y, len, wid, weight, late, c1, c2) {
	let px = x, py = y, a = wayAt(x, y);
	const a0 = a, far = len * 2.3;
	for (let i = 0; i < 9; i++) { px += cos(a) * far / 9; py += sin(a) * far / 9; a = wayAt(px, py); }
	flowing(x, y, px, py, a0, a, far, wid, 1 / 2.3, (0.035 + rnd() * 0.02) * 90 / far, weight, late, c1, c2);
}
function ring(x, y, r, len, wid, weight, c1, c2, a) {
	const by = min(2, len * 2 / r), b = a + by, far = by * r;
	flowing(x + cos(a) * r, y + sin(a) * r, x + cos(b) * r, y + sin(b) * r, a + PI / 2, b + PI / 2, far, wid, 0.5, (0.05 + rnd() * 0.02) * min(1.4, 120 / far), weight, 0, c1, c2);
}
function skyColor(x, y) {
	let t = (dark ? 0.1 + 0.62 * smooth(60, HZ, y) : 0.12 + 0.72 * smooth(-40, HZ * 0.9, y)) + (noise(x / 190, y / 46) - 0.5) * 0.5, g = 0;
	for (const c of curls) {
		const d = hypot(x - c[0], y - c[1]);
		if (c[4]) g = 1 - smooth(orb.r, c[2] * 1.35, d); else if (d < c[2] * 1.5) t += 0.3 * sin(d / c[2] * 9 - atan2(y - c[1], x - c[0])) * (1 - smooth(c[2] * 0.5, c[2] * 1.5, d));
	}
	const s = tone(pal.sky, t + near(0.13));
	return g > 0.02 ? mix(s, tone(pal.glow, g * 0.95 + near(0.16) + 0.12 * sin(hypot(x - orb.x, y - orb.y) / 13)), smooth(0.02, 0.5, g + near(0.12))) : s;
}
const STARMAP = [[84, 138, 22], [735, 84, 30], [690, 440, 20], [-760, 250, 32], [-560, 84, 27], [-52, 84, 24], [-430, 58, 15], [560, 560, 14], [64, 425, 15], [640, 270, 13], [225, 70, 13]];
function* paintSky(to) {
	const z = STROKE_SIZE, stars = [];
	orb.x = 430 * K; orb.y = HZ - 545 * K; orb.r = (dark ? 84 : 74) * K;
	curls = [[orb.x, orb.y, 300 * K, 1.5, 1], [W - 640 * K, 190, 170 * K, 1, 0], [W - 60 * K, 60, 120 * K, -1, 0], [810 * K, 560, 120 * K, -0.6, 0], [30 * K, 560, 130 * K, -0.5, 0]];
	if (dark) for (const s of STARMAP.slice(0, STARS)) { const c = [s[0] < 0 ? W + s[0] * K : s[0] * K, s[1], s[2] * sqrt(K)]; stars.push(c); curls.push([c[0], c[1], c[2] * 1.5, 1.2, 0]); }
	// Wide strokes first, then smaller ones
	for (let pass = -1; pass < 3; pass++) {
		const still = pass < 0, len = [120, 88, 64][max(0, pass)] * z, wid = [30, 20, 14][max(0, pass)] * z;
		yield* fill(-160, -20, W + 30, HZ + 20, len * 0.56, wid * 0.62, (x, y) => {
			const d = hypot(x - orb.x, y - orb.y), c = skyColor(x, y);
			if (pass === 2 && rnd() < 0.3) return;
			drift(x, y, len * (0.7 + rnd() * 0.6) * (d < 160 * K ? 0.6 : 1), wid * (0.75 + rnd() * 0.5), 1 - smooth(200 * K, 420 * K, d), 0, c, mix(c, skyColor(x + 30, y + 24), 0.7));
			if (still) { const o = n * WORDS - WORDS; F[o + 10] = 0.5; F[o + 11] = 0; }
		});
	}
	// Rings of strokes around the light
	for (let r = orb.r * 3.6; r > 4; r -= r > orb.r ? 11 * K : 8 * K) {
		const g = r / orb.r, many = max(4, r * TAU / 30 / K * (g > 1 ? 0.95 : 1.6));
		for (let i = 0; i < many; i++) {
			if (g > 2 && rnd() < (g - 2) * 0.5) continue;
			const c = g < 1 ? tone(pal.orb, 1.05 - g * 0.8 + near(0.22)) : tone(pal.glow, (g < 1.28 ? (dark ? 0.02 : 0.3) : 0.98 - (g - 1.2) * 0.38 + 0.2 * sin(r / K / 7)) + near(0.1));
			ring(orb.x + near(2), orb.y + near(2), r + near(4), (g < 1 ? 30 : 46) * K, (g < 1 ? 14 : 13) * K, 1, c, mix(c, g < 1 ? pal.orb[3] : pal.glow[floor(rnd() * 5)], g < 1.28 ? 0.15 : 0.4), i / many * TAU + near(0.2));
		}
		yield;
	}
	for (const s of stars) for (let r = s[2] * 1.9; r > 1; r -= 5.5) for (let i = 0, k = max(3, r * 0.55); i < k; i++) {
		const g = r / s[2] / 1.9, c = tone(g < 0.4 ? pal.orb : pal.glow, g < 0.4 ? 1.1 - g + near(0.15) : 1 - g * 0.95 + near(0.14));
		if (rnd() > (g - 0.55) * 1.6) ring(s[0], s[1], r + near(2), min(30, 7 + r * 0.7), 9, 0.5, c, mix(c, pal.orb[2], 0.25), i / k * TAU + near(0.3));
	}
	to.sky = upload();
	yield 1;
	// What the invisible brush adds while the AI writes: bright ribbons through the sky beside the text
	const lanes = [[W - 1000 * K, 90], [20, 90], [W - 950 * K, 330], [600 * K, 200], [W - 860 * K, 170], [60 * K, 640]], each = 46;
	for (let k = 0; k < 6; k++) {
		let [x, y] = lanes[k];
		for (let i = 0; i < each; i++) {
			const a = wayAt(x, y), c = tone(pal.glow, (dark ? 0.35 : 0.25) + rnd() * 0.6);
			for (let j = -1; j < 2; j++) drift(x - sin(a) * (j * 11 + near(4)), y + cos(a) * (j * 11 + near(4)), 62, 12, 0.3, (k + (i + 1) / each) / 6, mix(c, tone(pal.sky, 0.5), abs(j) * 0.3), tone(pal.sky, 0.3 + rnd() * 0.7));
			x += cos(a) * 21; y += sin(a) * 21;
		}
		yield;
	}
	to.add = upload();
	yield 1;
}

/* ── The land ── */
const lx = (x) => x * K, ly = (y) => HZ + (y - HZ) * K;
const PATH = [[505, 898], [560, 935], [668, 975], [690, 1025], [590, 1080], [560, 1150], [680, 1230], [860, 1330]];
const pathX = (y) => { for (let i = 1; i < PATH.length; i++) if (y < PATH[i][1]) { const a = PATH[i - 1], b = PATH[i]; return a[0] + (b[0] - a[0]) * smooth(a[1], b[1], y); } return 860; };
const ridge = (i, x) => HZ - [92, 58, 26][i] * (0.55 + 0.75 * noise(x / [420, 300, 240][i] + i * 7, i * 3.3)) - [36, 14, 4][i] * sin(x / 260 + i * 2);
function* land() {
	const z = STROKE_SIZE;
	group(0, 0, 0, 0);
	for (let i = 0; i < 3; i++) for (let pass = 0; pass < 2; pass++) for (let d = pass * 5; d < 130; d += 9) {
		for (let x = -40 - rnd() * 30; x < W + 20; x += 27) {
			const y = ridge(i, x) + d + 5, a = atan2(ridge(i, x + 20) - ridge(i, x), 20);
			if (y < HZ + 12) st(x, y, 50, 12, a + near(0.16) + (d > 20 ? 0.35 * sin(x / 60) : 0), near(0.3), pal.hill, [0.72, 0.45, 0.2][i] + (noise(x / 70, d / 20 + i * 9) - 0.5) * 0.55 + (d < 9 ? 0.16 : 0));
		}
		yield;
	}
	// Ground: toward the vanishing point in the field, across in the meadow
	const vx = W * 0.47;
	for (let pass = 0; pass < 2; pass++) for (let y = HZ + 2; y < 1330;) {
		const p = (y - HZ) / 500, wid = (7 + 17 * p) * z, len = (34 + 60 * p) * z;
		for (let x = -60 - rnd() * 40; x < W + 30; x += len * 0.55) {
			const meadow = x < lx(pathX(y)) + 60 + 200 * (1 - p), a = meadow ? near(0.16) + 0.12 * sin(x / 130) : atan2(y - HZ + 4, x - vx), furrow = sin((x - vx) / (y - HZ + 14) * 7.4);
			if (meadow) st(x, y, len, wid, a, near(0.25), noise(x / 150, y / 34) < 0.47 ? pal.grass : pal.crop, 0.5 + noise(x / 90 + 9, y / 22) * 0.5 - p * 0.14);
			else st(x, y, len, wid, a, near(0.1), pal.grass, 0.34 + 0.2 * furrow + near(0.12));
		}
		y += wid * 0.56;
		yield;
	}
	// The way to the house
	for (let i = 0; i < 620; i++) {
		const t = (i / 620) ** 0.72, p = at(PATH, t), wd = 9 + 62 * t * t + 22 * t, v = near(1);
		st(lx(p[0] - sin(p[2]) * v * wd), ly(p[1] + cos(p[2]) * v * wd * 0.55), (22 + 40 * t) * K, (7 + 9 * t) * K, p[2] + near(0.15), near(0.2), pal.path, 0.72 - max(0, abs(v) - 0.6) * 1.5 + near(0.2) - (noise(i / 14, 2) > 0.7 ? 0.35 : 0));
	}
	yield;
	yield* house();
	stack(372, 1002, 60); stack(775, 985, 78);
	yield;
}
// A flat face of the house, filled with strokes inside its outline
function face(s, l, t, a, len, wid, vary = 0.13) {
	const P = s.split(' ').map((p) => p.split(',').map(Number)), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
	const inside = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((ys[i] > y) !== (ys[j] > y) && x < (xs[j] - xs[i]) * (y - ys[i]) / (ys[j] - ys[i]) + xs[i]) c = !c; return c; };
	const ex = cos(a) * len * 0.42, ey = sin(a) * len * 0.42;
	for (let pass = 0; pass < 2; pass++) for (const _ of fill(min(...xs), min(...ys), max(...xs), max(...ys), min(len, abs(ex) * 2 + wid) * 0.5, min(len, abs(ey) * 2 + wid) * 0.5, (x, y) => {
		if (inside(x - ex, y - ey) && inside(x + ex, y + ey)) put(x, y, len, wid, a + near(0.08), l, t + near(vary));
	}));
}
function* house() {
	const line = (x0, y0, x1, y1, wid, l, t) => st(lx(x0), ly(y0), hypot(x1 - x0, y1 - y0) * K, wid * K, atan2(y1 - y0, x1 - x0), 0, l, t);
	// Its shadow on the grass
	for (let i = 0; i < 70; i++) put(560 + rnd() * 260, 894 + rnd() * 26, 44, 11, 0.06, pal.path, near(0.1) + 0.02);
	face('238,790 322,790 322,896 238,896', pal.wall, 0.62, 1.57, 24, 9);
	face('226,798 330,790 330,742 262,750', pal.roof, 0.55, 2.2, 24, 9);
	yield;
	face('316,700 622,700 622,898 316,898', pal.wall, 0.85, 0.05, 30, 10);
	face('622,700 666,604 714,704 714,890 622,898', pal.wall, 0.2, 1.5, 24, 9, 0.1);
	yield;
	face('396,554 440,554 440,620 396,620', pal.roof, 0.3, 1.57, 18, 9);
	face('298,712 352,598 668,598 632,712', pal.roof, 0.62, 2.02, 30, 10, 0.2);
	for (let i = 0; i < 9; i++) line(352 + i * 35, 600, 388 + i * 35, 599, 9, pal.roof, 0.95);
	line(664, 596, 722, 706, 11, pal.roof, 0.25); line(300, 713, 634, 712, 8, pal.roof, 0.1);
	line(390, 552, 446, 552, 10, pal.roof, 0.75);
	const pane = (x, y, ww, hh) => {
		for (let i = 0; i < 4; i++) line(x - ww / 2 + (i + 0.5) * ww / 4, y, x - ww / 2 + (i + 0.5) * ww / 4, y + hh, ww / 3.1, pal.lamp, 0.35 + rnd() * 0.5);
		for (const e of [-1, 1]) for (let i = 0; i < 3; i++) line(x + e * (ww / 2 + 4 + i * 6), y - 3, x + e * (ww / 2 + 4 + i * 6), y + hh + 3, 8.5, pal.blue, 0.5 + near(0.3) - e * 0.15);
		line(x - ww / 2, y + hh / 2, x + ww / 2, y + hh / 2, 4, pal.wall, 0.7); line(x, y, x, y + hh, 4, pal.wall, 0.7); line(x - ww / 2 - 4, y + hh + 5, x + ww / 2 + 4, y + hh + 5, 6, pal.wall, 1);
	};
	for (const x of [372, 470, 568]) pane(x, 732, 25, 42);
	pane(372, 812, 27, 52); pane(576, 812, 27, 52); pane(668, 756, 15, 34); pane(280, 824, 20, 32);
	for (let i = 0; i < 5; i++) line(484 + i * 9, 812, 484 + i * 9, 898, 11, pal.blue, 0.25 + rnd() * 0.4);
	line(480, 806, 528, 806, 9, pal.wall, 1);
	// Vines and flowers by the wall
	for (let i = 0; i < 70; i++) { const t = rnd(); put(330 + near(16) * (1.2 - t) + t * 60, 890 - t * 190 + near(7), 13, 8, rnd() * 3, pal.leaf, 0.3 + rnd() * 0.55); }
	for (let i = 0; i < 46; i++) put(rnd() < 0.5 ? 350 + rnd() * 120 : 538 + rnd() * 84, 893 - rnd() * 15, 10, 9, rnd() * 3, i % 3 ? pal.roof : pal.petal, 0.6 + rnd() * 0.4);
	yield;
}
function stack(x, y, r) {
	for (let i = 0; i < 46; i++) put(x + r * 0.3 + rnd() * r * 1.7, y + near(r * 0.14), r * 0.5, 11, 0.05, pal.path, near(0.1));
	for (let j = 0; j < 9; j++) for (let i = 0; i < 24; i++) {
		const v = near(1), u = (j + rnd()) / 9, half = r * (0.18 + 0.86 * u ** 0.5);
		st(lx(x + v * half), ly(y - r * 1.45 * (1 - u) - r * 0.1 + r * 0.16 * (1 - v * v) * u), r * 0.34 * K, max(6, r * 0.13) * K, 1.57 - v * 0.75 * (1.1 - u * 0.6) + near(0.14), 0, pal.straw, 0.58 - v * 0.42 - u * 0.1 + near(0.12));
	}
	for (let i = 0; i < 8; i++) put(x + near(r * 0.16), y - r * 1.5 + near(5), r * 0.3, 8, -1.5 + near(0.6), pal.straw, 0.8);
}
// A cypress like a dark flame
function cypress(x, y, tall, wide) {
	for (let j = 0; j < 46; j++) for (let i = 0; i < 9; i++) {
		const u = (j + rnd()) / 46, v = near(1), half = wide * sin(PI * min(1, u * 0.86 + 0.12)) ** 0.8 * (1 - u * 0.45) * (1 + 0.2 * sin(u * 17 + v));
		group(lx(x), ly(y), 20 * u * u, 0.5);
		st(lx(x + v * half + sin(u * 5) * 7), ly(y - u * tall), (34 + 26 * (1 - u)) * K, 11 * K, -1.57 - v * 0.34 + 0.4 * sin(u * 11 + v * 2), near(0.9), pal.tree, 0.34 - v * 0.34 + near(0.16), 0.7);
	}
}

/* ── Sunflowers ── */
// A big head: petals and seeds lie on a dome, so that it can turn
function head(x, y, R, row, yaw, pitch, amp) {
	group(x, y, amp, row, yaw, pitch, 1, 0.05);
	const r0 = R * 0.4;
	for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + near(0.1); st(x + cos(a) * r0, y + sin(a) * r0, R * (0.42 + rnd() * 0.16), R * 0.14, a, near(0.5), pal.leaf, 0.3 - sin(a + 0.8) * 0.3, 1, -R * 0.1, -R * 0.1); }
	for (let layer = 0; layer < 3; layer++) {
		const m = [21, 19, 15][layer];
		for (let i = 0; i < m; i++) {
			const a = (i + layer * 0.5) / m * TAU + near(0.1), len = R * [0.64, 0.58, 0.44][layer] * (0.84 + rnd() * 0.26), wd = R * [0.2, 0.19, 0.16][layer], bend = near(0.55), lit = -sin(a + 0.8), z = R * (0.02 + layer * 0.04), dz = R * (-0.16 + layer * 0.13 + near(0.08));
			const t = 0.5 + lit * 0.2 + layer * 0.05, sx = x + cos(a) * r0 * 0.86, sy = y + sin(a) * r0 * 0.86, px = -sin(a), py = cos(a);
			// The dark ground of the petal, its body from deep to pale, and a stroke of light on its edge
			st(sx + 3, sy + 4, len * 1.05, wd * 1.18, a, bend, pal.petal, t - 0.42, 1, z, dz);
			for (let j = -1; j < 2; j++) st(sx + px * j * wd * 0.2, sy + py * j * wd * 0.2, len * (j ? 0.92 : 1.02), wd * 0.56, a + j * 0.07, bend - j * 0.14, pal.petal, t + 0.1 + j * (px + py > 0 ? -0.12 : 0.12), 0.9, z, dz);
			st(sx, sy, len * 0.5, wd * 0.34, a + near(0.08), bend * 0.5, pal.petal, 0.2, 1, z, dz / 2);
			st(sx + cos(a) * len * 0.34, sy + sin(a) * len * 0.34, len * 0.58, wd * 0.3, a + bend * 0.36, bend * 0.6, lit > 0.25 ? pal.rim : pal.petal, lit > 0.25 ? rnd() : t + 0.34, 1, z, dz);
		}
	}
	// Seeds in spirals, from the rim to the eye
	const m = clamp(R * 1.75, 60, 380) | 0, d0 = R * 0.43;
	for (let i = 0; i < 30; i++) dab(x + near(d0 * 0.7), y + near(d0 * 0.7), d0 * 0.5, d0 * 0.3, rnd() * 6, pal.disc, 0.08, 0, R * 0.08);
	for (let i = m; i > 0; i--) {
		const f = sqrt(i / m), a = i * 2.39996, px = cos(a) * d0 * f, py = sin(a) * d0 * f, z = R * 0.19 * (1 - f * f) + R * 0.07, lit = -(cos(a) + sin(a)) * 0.5 * f, s = R * 0.052 * (0.75 + f * 0.5);
		const green = f + near(0.07) < 0.33, l = green ? pal.eye : pal.disc, t = green ? 0.3 + f * 0.7 : f > 0.84 ? 0.72 : f > 0.68 ? 0.4 : 0.16;
		dab(x + px, y + py, s * 1.9, s * 1.25, a + 0.5, l, t + lit * 0.34 + near(0.1), 0.3, z);
		if (rnd() < 0.5) dab(x + px - s * 0.25, y + py - s * 0.3, s * 1.1, s * 0.6, a + 0.5, l, t + 0.3 + lit * 0.3, 0.5, z + 1);
	}
}
// A crooked leaf: strokes from the rib to both edges
function leaf(x, y, a, len, wide, amp, row, bend) {
	group(x, y, amp, row, 0, 0, 0, 0.09);
	for (const e of [-1, 1]) for (let i = 0; i < 13; i++) {
		const u = i / 13, b = a + bend * u, px = x + (sin(b) - sin(a)) / bend * len, py = y + (cos(a) - cos(b)) / bend * len, half = wide * sin(PI * (0.1 + 0.9 * u) ** 0.72) + 3, lit = -(cos(b + e * 1.57) + sin(b + e * 1.57)) * 0.5;
		for (let k = 0; k < 2; k++) st(px, py, half * (1.15 - k * 0.3) + len * 0.06, len * 0.13, b + e * (0.95 - u * 0.45) + near(0.1), -e * 0.5, pal.leaf, 0.42 + lit * 0.4 + k * 0.12 + near(0.1), 0.6);
	}
	st(x, y, len, 7, a, bend, pal.leaf, 0.95, 0.9);
}
function plant(x, y, R, row, yaw, pitch, lean, leaves) {
	const foot = 1400, amp = R * 0.085, go = foot - y, x1 = x - sin(yaw) * R * 0.15, sx = x + lean, P = [[sx, foot], [sx + (x1 - sx) * 0.25 - 14, foot - go * 0.45], [x1, y + R * 0.1]], wd = R * 0.17;
	for (let i = 0; i < 15; i++) for (let j = 0; j < 4; j++) { const u = i / 15, p = at(P, u), v = (j - 1.5) / 1.9; group(x, y, amp * u * u, row); st(p[0] + v * wd * 0.5, p[1], go / 7, wd * 0.5, p[2] + near(0.05), 0, pal.leaf, 0.44 - v * 0.42); }
	for (let i = 0; i < leaves.length; i += 3) { const u = leaves[i], side = leaves[i + 1], len = leaves[i + 2] * K; leaf(at(P, u)[0], foot - go * u, side > 0 ? -0.5 + near(0.25) : -2.6 + near(0.25), len, len * 0.34, amp * u * u, row, side * (0.9 + rnd() * 0.5)); }
	head(x, y, R, row, yaw, pitch, amp);
	perch.push([x, y, R]);
}
// The rows of the field, from far to near. Far ones are a few dabs, close ones have petals
function* rows(from, to) {
	const vx = W * 0.47;
	for (let z = from; z > to; z /= 1.085) {
		const gap = 205 / z, y = HZ + 470 / z, r = 52 / z * (1 + 0.35 * smooth(1.5, 6, z)), close = z < 2.6, mid = z < 5;
		for (let i = floor(-vx / gap) - 1; i < (W - vx) / gap + 1; i++) {
			const x = vx + (i + 0.5) * gap + near(gap * 0.13), yy = y + near(gap * 0.1) - r * 0.5;
			if (x < lx(pathX(yy)) + 42 + 200 / z || x < 900 * K && z > 3.4) continue;
			group(x, yy, 13 / z, z * 1.6, -0.45, 0.25, 1, 0.03);
			for (let k = 0; k < (z < 4 ? 5 : 2); k++) dab(x + near(r * 1.1), yy + r * (0.9 + rnd()), r * 1.5, r * 0.7, near(1.4) + 1.57, pal.leaf, 0.32 + near(0.28), 0.6);
			const m = close ? 15 : mid ? 9 : 5;
			for (let k = 0; k < m; k++) { const a = k / m * TAU + near(0.15), lit = -sin(a + 0.8); st(x + cos(a) * r * 0.3, yy + sin(a) * r * 0.3, r * (0.72 + rnd() * 0.25), r * (close ? 0.36 : mid ? 0.5 : 0.8), a, near(0.4), pal.petal, 0.55 + lit * 0.2 + near(0.1), 0.75); if (close) st(x + cos(a + 0.2) * r * 0.3, yy + sin(a + 0.2) * r * 0.3, r * 0.62, r * 0.2, a + 0.2, 0, pal.petal, 0.72 + lit * 0.2, 1); }
			for (let k = 0; k < (close ? 12 : mid ? 3 : 1); k++) { const a = k * 2.4, d = mid ? r * 0.1 * sqrt(k) : 0; dab(x + cos(a) * d, yy + sin(a) * d, r * (close ? 0.3 : 0.62), r * (close ? 0.2 : 0.5), a, pal.disc, 0.25 - (cos(a) + sin(a)) * 0.14 + (k > 8 ? 0.3 : 0), 0.3, r * 0.2); }
		}
		yield;
	}
}
// The giants: distance from the right edge (or, negative, from the left), height, size, row, turn, tilt, lean, leaves (height, side, length)
const GIANTS = [
	[610, 560, 150, 1, -0.5, 0.3, 40, [0.62, -1, 170, 0.5, 1, 170, 0.34, -1, 170]], [262, 318, 205, 2, -0.35, 0.12, 30, [0.72, -1, 210, 0.6, 1, 230, 0.5, -1, 220]], [765, 905, 112, 3, -0.45, 0.35, 30, [0.5, -1, 130, 0.35, 1, 130]],
	[30, 690, 215, 4, -0.3, 0.1, 20, [0.5, -1, 220]], [405, 800, 185, 5, -0.3, 0.2, 36, [0.5, -1, 220, 0.42, 1, 200]], [640, 1130, 140, 6, -0.4, 0.1, 30, [0.3, -1, 190]], [170, 1085, 205, 7, -0.25, 0.1, 30, [0.4, -1, 210, 0.34, 1, 200]], [415, 1235, 130, 8, -0.35, 0, 20, []],
	[-300, 1150, 74, 6, 0.3, 0.2, -10, [0.5, 1, 100, 0.4, -1, 100]], [-112, 1095, 100, 7, 0.35, 0.15, -16, [0.55, 1, 130, 0.45, -1, 120]], [-430, 1245, 62, 8, 0.25, 0.1, -10, [0.3, 1, 90]], [-205, 1255, 84, 9, 0.3, 0.1, -10, []]
];
function* flowers() {
	cypress(128, 905, 385, 36); cypress(208, 912, 500, 46); yield; cypress(796, 905, 300, 30);
	yield* rows(3.9, 0.98);
	for (const [d, y, r, row, yaw, pitch, lean, leaves] of GIANTS) { plant(d > 0 ? W - d * K : -d * K, 1300 - (1300 - y) * K, r * K, row, yaw, pitch, lean * K, leaves); yield; }
}

/* ── The graphics card ── */
const VERT = `#version 300 es
precision highp float;
#define L(n) layout(location=n) in vec4
L(0) A;L(1) B;L(2) C;L(3) D;L(4) E;L(5) G;
uniform vec4 R,T,V;uniform vec3 M;
out vec2 q;out vec3 g,m;flat out vec3 c,d;
void main(){
float u=float(gl_VertexID>>1)/7.,v=float(gl_VertexID&1)*2.-1.,wd,len,k=0.;vec2 p,t;
#ifdef SKY
float f=fract(C.z+mix(T.x,T.y,D.x)*C.w),s=f*(1.-C.y)+u*C.y,s2=s*s,s3=s2*s;
p=A.xy*(2.*s3-3.*s2+1.)+B.xy*(s3-2.*s2+s)+A.zw*(3.*s2-2.*s3)+B.zw*(s3-s2);
t=normalize(A.xy*(6.*s2-6.*s)+B.xy*(3.*s2-4.*s+1.)+A.zw*(6.*s-6.*s2)+B.zw*(3.*s2-2.*s));
wd=C.x*smoothstep(0.,.2,f)*smoothstep(1.,.8,f);len=length(B.xy)*C.y;
if(D.y>0.)wd*=smoothstep(D.y-.01,D.y+.006,V.z)*V.w;
#else
float a=B.x+B.y*u;p=A.xy+A.z*vec2(sin(a)-sin(B.x),cos(B.x)-cos(a))/B.y;t=vec2(cos(a),sin(a));wd=A.w;len=A.z;
#endif
float w2=max(wd,.01);wd*=mix(1.,min(1.,2.6*sqrt(u+.02)*(1.02-u*u)),E.a);p+=vec2(-t.y,t.x)*v*wd*.5;
#ifndef SKY
if(C.z!=0.||D.z!=0.){
float x=C.x,W=(sin(T.x*1.1-x*.0042+C.w*.5)*.62+sin(T.x*.47-x*.0017+C.w*1.3)*.5)*T.z,h=(x-V.x)/300.;
W+=exp(-h*h)*V.y;k=W*.07;
vec2 o=C.xy-M.xy;W+=M.z*sign(o.x)*exp(-dot(o,o)/24000.);
float y=D.x+D.z*(T.w*sin(T.x*.9-C.w*.75)+W*.06),i=D.y+W*.05*D.z,z=B.z+B.w*u,r=D.w*W,z1;
p-=C.xy;z1=z*cos(y)-p.x*sin(y);p.x=p.x*cos(y)+z*sin(y);p.y=p.y*cos(i)+z1*sin(i);
p=mat2(cos(r),sin(r),-sin(r),cos(r))*p+C.xy+vec2(W,abs(W)*.12)*C.z;}
#endif
gl_Position=vec4(p.x*R.x-1.,1.-p.y*R.y,0,1);
q=vec2(u,v*.5+.5);m=vec3(t,k);g=vec3(len,w2,floor(G.a*3.99));c=E.rgb;d=G.rgb;}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 q;in vec3 g,m;flat in vec3 c,d;
uniform sampler2D X;uniform vec4 I;uniform vec3 N;
out vec4 o;
void main(){
vec4 k=texture(X,vec2(q.x,(g.z+q.y)*.25));
vec2 t=normalize(m.xy),n=vec2(-t.y,t.x),l=vec2(-.62,-.78),s=(k.gb-.5)*2.,j=clamp(q+vec2(dot(l,t)/g.x,dot(l,n)/g.y)*(1.5+g.y*.09),0.,1.);
float b=-dot(n*s.x+t*s.y,l)*I.w,a=k.r,h=texture(X,vec2(j.x,(g.z+j.y)*.25)).r*(1.-a)*.42*min(1.,I.w);
vec3 r=mix(c,d,k.a*.85)*(1.+m.z);
r=mix(r,I.rgb,clamp(-b*.62,0.,.6));r=r*(1.+max(b,0.)*.42)+N*pow(max(b,0.),2.)*.26;
o=vec4(r*a+I.rgb*h,a+h);}`;
const FULL = `#version 300 es
out vec2 q;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;q=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const COPY = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D X;uniform float P;out vec4 o;void main(){o=texture(X,q)*P;}`;
// The last step: behind the text everything moves toward one quiet color, gradually
const LAST = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D X;uniform vec4 B;uniform vec3 a,b,c,P;out vec4 o;
void main(){vec3 s=texture(X,q).rgb;float x=q.x*P.x,y=(1.-q.y)*P.y,d=x<B.x?B.x-x-B.y:x-B.x-B.z;
d+=46.*sin(y*.0075+x*.004)+30.*sin(y*.019-x*.006+2.);
float k=B.w*smoothstep(420.,-20.,d),v=1.-q.y;
k=max(k,max(.6*smoothstep(230.,0.,x)*smoothstep(560.,200.,y),.55*smoothstep(64.,16.,y)));
vec3 m=v<.6?mix(a,b,smoothstep(.1,.6,v)):mix(b,c,smoothstep(.6,.85,v));
o=vec4(mix(s,m,k),1);}`;

function program(v, f) {
	const p = gl.createProgram();
	for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
	gl.linkProgram(p);
	return { p };
}
function checked(P) {
	const p = P.p;
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
	P.u = {};
	for (const k of 'RTVMXINBabcP') P.u[k] = gl.getUniformLocation(p, k);
}
function upload(b, data) {
	if (!b) {
		b = { vao: gl.createVertexArray(), buf: gl.createBuffer(), n: 0 };
		gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
		for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, i < 4 ? gl.FLOAT : gl.UNSIGNED_BYTE, i > 3, WORDS * 4, i < 4 ? i * 16 : 64 + (i - 4) * 4); gl.vertexAttribDivisor(i, 1); }
	}
	gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
	gl.bufferData(gl.ARRAY_BUFFER, data || SF.subarray(0, n * WORDS), data ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
	b.n = n; n = 0;
	return b;
}
// Four brush marks: where there is paint, which way its surface leans, and how the two colors mix
function* makeBrush() {
	const X = 256, Z = 64, H = new Float32Array(X * Z), A = new Float32Array(X * Z), D = new Uint8Array(X * Z * 16);
	for (let k = 0; k < 4; k++) {
		for (let j = 0; j < Z; j++) {
			for (let i = 0; i < X; i++) {
				const u = i / X, v = j / Z * 2 - 1, y = v + (noise(u * 3 + k * 9, 1.5) - 0.5) * 0.12, r = abs(y) / 0.8, hair = noise((y + 1) * 9 + k * 31, u * 2.2), fine = noise((y + 1) * 21 + k * 17, u * 5);
				const from = 0.02 + 0.05 * noise(j / 5, k * 7) + 0.07 * r * r, to = 0.97 - 0.13 * noise(j / 4, k * 5 + 3) - 0.1 * r * r, o = j * X + i;
				A[o] = (1 - smooth(0.9, 1.02, r + (fine - 0.5) * 0.16)) * smooth(from - 0.015, from + 0.015, u) * (1 - smooth(to - 0.015, to + 0.02, u)) * (u > 0.72 ? smooth(0.06, 0.2, hair + (1 - u) * 1.1) : 1);
				H[o] = (0.55 * hair + 0.25 * fine + 0.5 * exp(-((r - 0.82) ** 2) * 40) + 0.35 * exp(-((u - to + 0.05) ** 2) * 500)) * A[o];
			}
			yield;
		}
		for (let j = 0; j < Z; j++) for (let i = 0; i < X; i++) {
			const o = ((k * Z + j) * X + i) * 4, get = (a, b) => H[clamp(b, 0, Z - 1) * X + clamp(a, 0, X - 1)];
			D[o] = A[j * X + i] * 255;
			D[o + 1] = clamp(128 + (get(i, j + 2) - get(i, j - 2)) * 250, 0, 255);
			D[o + 2] = clamp(128 + (get(i + 2, j) - get(i - 2, j)) * 250, 0, 255);
			D[o + 3] = smooth(0.35, 0.75, noise(j / 6 + k * 3, i / 120 + k)) * 255;
		}
		yield;
	}
	brush = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, brush);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, X, Z * 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, D);
	gl.generateMipmap(gl.TEXTURE_2D);
	plain(gl.LINEAR_MIPMAP_LINEAR);
	yield 1;
}
function plain(small) {
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}
function target(key) {
	const t = fbo[key] || (fbo[key] = { f: gl.createFramebuffer(), t: gl.createTexture() });
	gl.bindTexture(gl.TEXTURE_2D, t.t);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
	plain(gl.LINEAR);
	gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0);
}
let ink = [0, 0, 0], shine = [1, 1, 1], calm = [], kit = null;
const unit = (c) => c.map((v) => v / 255);
function strokes(P, b) {
	if (!b || !b.n) return;
	const u = P.u;
	gl.useProgram(P.p);
	gl.bindTexture(gl.TEXTURE_2D, brush);
	gl.uniform4f(u.R, 2 / W, 2 / 1300, 0, 0);
	gl.uniform4f(u.T, P === progs.sky ? flow : T, Q, WIND * (reduced ? 0.4 : 1), turn);
	gl.uniform4f(u.V, gust, gustS, paint, paintFade);
	gl.uniform3f(u.M, mx, my, mk);
	gl.uniform4f(u.I, ink[0], ink[1], ink[2], RELIEF);
	gl.uniform3f(u.N, shine[0], shine[1], shine[2]);
	gl.bindVertexArray(b.vao);
	gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 16, b.n);
}
function copy(t, a) { gl.useProgram(progs.copy.p); gl.uniform1f(progs.copy.u.P, a); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLES, 0, 3); }
const into = (key) => { gl.bindFramebuffer(gl.FRAMEBUFFER, key ? fbo[key].f : null); gl.viewport(0, 0, canvas.width, canvas.height); };
function bakeLand() { into('land'); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); strokes(progs.land, bufs.land); skyAt = 0; }

/* ── Painting, in slices between the frames. The old picture stays until the new one is complete ── */
function* build() {
	if (!progs) {
		const fast = gl.getExtension('KHR_parallel_shader_compile'), p = { sky: program(VERT.replace('\n', '\n#define SKY\n'), FRAG), land: program(VERT, FRAG), copy: program(FULL, COPY), last: program(FULL, LAST) };
		yield 1;
		for (const k in p) { while (fast && !gl.getProgramParameter(p[k].p, 37297)) yield 1; checked(p[k]); yield 1; }
		progs = p;
		gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		yield* makeBrush();
	}
	const to = { live: bufs.live }, old = bufs;
	yield* paintSky(to);
	yield* land(); yield* rows(11, 3.9);
	to.land = upload();
	yield 1;
	yield* flowers();
	to.near = upload();
	yield 1;
	return () => {  // the new picture takes over
		if (ready) { into('old'); copy(fbo.all.t, 1); fade = 1; } else fade = 0;
		bufs = to;
		for (const k in old) if (k !== 'live') { gl.deleteBuffer(old[k].buf); gl.deleteVertexArray(old[k].vao); }
		const c = (l, t, tip) => pack(tone(l, t), tip);
		ink = unit(rgb(pal.ink)); shine = unit(rgb(pal.shine)); calm = pal.calm.map(unit);
		kit = { body: c(pal.bird, 0.1, 0.5), edge: c(pal.bird, dark ? 0.9 : 0.6, 0), wings: c(pal.bird, 0.6, 1), gold: [0.5, 0.7, 0.85, 1].map((t) => c(pal.petal, t, 1)), fur: c(pal.disc, 0, 0.3), stripe: c(pal.petal, 0.72, 0.3), tail: c(pal.wing, 1, 0.3), wing: c(pal.wing, 0.3, 1), smoke: [0.5, 0.8, 1].map((t) => c(pal.path, t, 0.5)) };
		if (!bee.x) { bee.x = W - 480 * K; bee.y = 560; }
		bakeLand();
		ready = true;
	};
}
function start() {
	if (!gl || !w || !h || gl.isContextLost()) return;
	const wide = w / (h / 1300);
	job = { it: build(), W: wide, K: clamp(wide / 2150, 0.42, 1), pal: dark ? DARK : LIGHT, n: 0, seed: 4711, perch: [], dark };
}
// The brush and the running picture share these, so they change places for a slice
function swap() { const j = job; [W, K, pal, perch, n, j.W, j.K, j.pal, j.perch, j.n] = [j.W, j.K, j.pal, j.perch, j.n, W, K, pal, perch, n]; }
function work() {
	const until = performance.now() + (ready ? SLICE : 40);
	let s, j = job;
	swap(); seed = j.seed; F = SF; U = SU;
	do s = j.it.next(); while (!s.done && !s.value && performance.now() < until);
	j.seed = seed;
	if (s.done) { s.value(); job = null; n = 0; } else swap();
}
function size() {
	const r = dpr * RENDER_SCALE;
	canvas.width = max(1, round(w * r)); canvas.height = max(1, round(h * r));
	S = h / 1300;
	for (const k of ['sky', 'land', 'all', 'old']) target(k);
	fade = 0;
	if (ready) bakeLand();
}

/* ── What lives: birds, a bumblebee, petals, smoke ── */
const any = Math.random;
function flock(many, up) {
	for (let i = 0; i < many && birds.length < 40; i++) {
		const left = up && i % 2;
		birds.push({ x: up ? (left ? 560 * K + any() * 240 * K : W - (980 - any() * 160) * K) : -60 - any() * 260, y: up ? 860 + any() * 60 : 150 + any() * 130, vx: up ? (left ? -1 : 1) * (26 + any() * 60) : 62 + any() * 14, vy: up ? -70 - any() * 50 : 0, s: (up ? 0.75 : 0.62) + any() * 0.45, t: any() * 6, d: up ? i * 0.55 + any() * 0.4 : 0 });
	}
}
function drawBirds(dt) {
	group(0, 0, 0, 0);
	for (let i = birds.length; i--;) {
		const b = birds[i];
		if ((b.d -= dt) > 0) continue;
		b.t += dt * (b.vy < -20 ? 9 : 6);
		if (b.vy) b.vy += (-16 - b.vy) * dt * 0.22;
		b.x += b.vx * dt; b.y += b.vy * dt + sin(b.t * 0.3) * 0.2;
		if (b.x > W + 90 || b.x < -400 || b.y < -60) { birds.splice(i, 1); continue; }
		const s = 29 * b.s * sqrt(K), e = 0.35 + 0.75 * sin(b.t), a = atan2(b.vy * 0.4, b.vx), edge = kit.edge & 0xffffff;
		// Both wings from the shoulder, then the body and the tail
		raw(b.x, b.y, s * 1.9, s * 0.5, PI + e, -e - 0.4, kit.wings, 0x40000000 + edge, 0, 0);
		raw(b.x, b.y, s * 1.9, s * 0.5, -e, e + 0.4, kit.wings, 0x80000000 + edge, 0, 0);
		raw(b.x - cos(a) * s * 0.8, b.y - sin(a) * s * 0.8, s * 1.5, s * 0.42, a, 0, kit.wings, kit.body & 0xffffff, 0, 0);
		raw(b.x - cos(a) * s * 0.4, b.y - sin(a) * s * 0.4, s * 0.75, s * 0.34, a + PI, 0.3, kit.body, kit.body & 0xffffff, 0, 0);
	}
}
const ROUND = [15, 25, 31, 31, 26, 17];
function drawBee(dt) {
	if (!BUMBLEBEE || !perch.length) return;
	const p = perch[bee.to % 8], tx = p[0] - p[2] * 0.25, ty = p[1] - p[2] * 0.35, d = hypot(tx - bee.x, ty - bee.y);
	if (d < 14) { if ((bee.wait -= dt) < 0) { bee.to = floor(any() * 7); bee.wait = 5 + any() * 9; } }
	else { const k = min(1, 70 * dt / d); bee.x += (tx - bee.x) * k; bee.y += (ty - bee.y) * k; }
	const f = tx < bee.x - 2 ? -1 : 1, s = 1.25 * K, fly = d > 14 ? 1 : 0.15, x = bee.x + sin(T * 2.3) * 9 * fly, y = bee.y + sin(T * 3.7) * 7 * fly, buzz = sin(T * 31) * 0.3 * fly;
	const a = f > 0 ? 0.25 : PI - 0.25, b = 1.57 + 0.25 * f;
	for (let i = 0; i < 6; i++) { const l = ROUND[i] * s, o = (i * 7.6 - 19) * s, c = i ? i % 2 ? kit.fur : kit.stripe : kit.tail; raw(x + cos(a) * o - cos(b) * l / 2, y + sin(a) * o - sin(b) * l / 2, l, 14 * s, b, -0.3 * f, c, c & 0xffffff, 0, 0); }
	raw(x + 2 * f, y - 9 * s, 34 * s, 17 * s, -1.57 - f * (0.75 + buzz), 0.3 * f, kit.wing, kit.tail, 0, 0);
	raw(x + 5 * f, y - 9 * s, 30 * s, 14 * s, -1.57 - f * (0.1 - buzz), 0.3 * f, kit.wing, kit.tail, 0, 0);
}
function drawPetals(dt) {
	for (let i = petals.length; i--;) {
		const p = petals[i];
		if ((p.d -= dt) > 0) continue;
		p.t += dt;
		const k = p.t / p.l;
		if (k > 1 || p.x > W + 60) { petals.splice(i, 1); continue; }
		p.vy += dt * 22; p.x += p.vx * dt; p.y += (p.vy + 46 * sin(p.t * 2.4 + p.a)) * dt; p.vx *= 1 - dt * 0.12;
		const g = min(1, p.t * 4, (1 - k) * 5) * p.s;
		raw(p.x, p.y, 44 * g, (8 + 14 * abs(sin(p.t * 2.7 + p.a))) * g, p.a + p.t * 1.7, 0.7, kit.gold[i % 4], kit.gold[(i + 1) % 4] & 0xffffff, 0, 0);
	}
	// Smoke from the chimney
	for (let i = 0; i < 9; i++) {
		const t = (T * 0.055 + i / 9) % 1, s = (0.5 + t) * sin(PI * t) * K;
		raw(lx(418 + 70 * t * t + sin(t * 9 + T * 0.3) * 9), ly(540 - 150 * t), 32 * s, 19 * s, -1.2 + sin(t * 7 + i) * 0.7, 1, kit.smoke[i % 3], kit.smoke[(i + 1) % 3] & 0xffffff, 0, 0);
	}
}
function blow(x, y, many, wide) {
	for (let i = 0; i < many && petals.length < 110; i++) petals.push({ x: x + any() * wide, y: y + (any() - 0.5) * 380 * min(1, wide / 200), vx: 130 + any() * 190, vy: -60 - any() * 60, a: any() * 6, t: 0, l: 5 + any() * 5, s: (0.6 + any() * 0.7) * K, d: wide > 200 ? any() * 3.4 : 0 });
}

// Half the width of the text. In a narrow window the column is said to be narrower than it is
function textHalf() {
	if (!column) return min(w / 2, 464);
	const area = column.right - column.left, room = min(column.x - column.left, column.right - column.x), said = 2 * ((room - max(56, area * 0.08)) / 1.2 - 56);
	return min(room, abs(column.width - said) < 2 || column.width === 320 ? 464 : column.width / 2);
}
function frame(now) {
	requestAnimationFrame(frame);
	if (gl.isContextLost()) return;
	if (job) try { work(); } catch (x) { console.error(x.message); job = null; }
	if (!ready || now - held < 1000 / MAX_FPS - 4) return;
	held = now;
	const real = last ? min((now - last) / 1000, 0.1) : 0, dt = real * SPEED * (reduced ? 0.3 : 1);
	last = now;
	const writes = state === 'writing' && !reduced;
	think += ((writes ? 0.35 : state === 'idle' ? 0 : 1) - think) * min(1, real * 1.2);
	T += dt; flow += dt * SKY_FLOW; Q += dt * SKY_FLOW * (1 + think * 3.2);
	turn += ((writes ? 0.55 : 0) - turn) * min(1, real * 0.8);
	if (writes) { if (paintFade < 0.02) paint = 0; paint = min(1.01, paint + real * 0.035); paintFade = min(1, paintFade + real * 2); if ((rest -= real) < 0) { flock(4, true); rest = 7 + any() * 5; } }
	else { paintFade = max(0, paintFade - real * 0.06); if (BIRDS_EVERY > 0 && !reduced && (rest -= real) < 0) { flock(5, false); rest = BIRDS_EVERY * (0.5 + any()); } }
	if (gustS > 0) { gust += dt * 620; if (gust > W + 900) gustS = 0; }
	mk *= exp(-real * 1.4);
	// The quiet part follows the text, without a jump and without painting anew
	const c = column, cx = (c ? c.x : w / 2) / S, lo = c ? c.left : 0, hi = c ? c.right : w, half = textHalf() / S, k = bandX < 0 ? 1 : min(1, real * 5);
	// Where the margin is narrow the text may fill it
	const l = cx - lo / S - half < 330 ? cx - lo / S : half;
	bandX += (cx - bandX) * k; bandL += (l - bandL) * k; bandR += (half - bandR) * k;

	// The sky moves slowly, so it's drawn anew only now and then
	if (now - skyAt > 62) { skyAt = now; into('sky'); const b = pal.sky[dark ? 1 : 3]; gl.clearColor(b[0] / 255, b[1] / 255, b[2] / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT); strokes(progs.sky, bufs.sky); if (paintFade > 0.01) strokes(progs.sky, bufs.add); }
	F = LF; U = LU; n = 0;
	drawBirds(dt); drawPetals(dt); drawBee(dt);
	bufs.live = upload(bufs.live, LF);
	into('all');
	copy(fbo.sky.t, 1); copy(fbo.land.t, 1);
	strokes(progs.land, bufs.near);
	strokes(progs.land, bufs.live);
	if (fade > 0) { copy(fbo.old.t, smooth(0, 1, fade)); fade -= real * 1.6; }
	into();
	const u = progs.last.u;
	gl.useProgram(progs.last.p);
	gl.uniform4f(u.B, bandX, bandL, bandR, (CALM_CHAT ? TEXT_CALM : 0));
	gl.uniform3fv(u.a, calm[0]); gl.uniform3fv(u.b, calm[1]); gl.uniform3fv(u.c, calm[2]);
	gl.uniform3f(u.P, w / S, 1300, 0);
	gl.bindTexture(gl.TEXTURE_2D, fbo.all.t);
	gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function follow(d) {
	if (ready && !reduced) {
		if (d.state === 'writing' && state !== 'writing') { flock(BIRDS, true); rest = 9; }
		if (d.state === 'idle' && state !== 'idle' && d.ended === 'done') { gust = -500; gustS = 2.6 * WIND; blow(W * 0.5 - 1250 * K, 960, PETALS * 0.45, 700 * K); blow(W - 1000 * K, 760, PETALS * 0.55, 800 * K); }
	}
	state = d.state;
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			w = d.width; h = d.height; dpr = min(1.5, d.dpr || 1);
			reduced = !!d.reducedMotion; column = d.column || null;
			dark = !d.theme || d.theme.dark !== false;
			gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' });
			if (!gl) { console.warn('No WebGL 2'); return; }
			canvas.addEventListener('webglcontextlost', (x) => { x.preventDefault(); ready = false; job = progs = null; });
			canvas.addEventListener('webglcontextrestored', () => { fbo = {}; bufs = {}; size(); start(); });
			size(); start();
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = min(1.5, d.dpr || 1);
			if (gl) { bandX = -1; size(); start(); }
			break;
		case 'theme':
			if (dark !== (d.dark !== false)) { dark = d.dark !== false; if (gl) start(); }
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'layout':
			if (d.column) column = d.column;
			break;
		case 'activity':
			follow(d);
			break;
		case 'mousemove':
			mx = d.x / S; my = d.y / S; mk = min(1.1, mk + 0.12);
			break;
		case 'mousedown':
			if (ready && !reduced && abs(d.x / S - bandX) > max(bandL, bandR) + 100) blow(d.x / S, d.y / S, 7, 40);
			break;
	}
};
