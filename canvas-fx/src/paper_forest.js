/**
 * Title: Paper Forest
 * Description: A forest of cut paper, lit from deep inside the box. While the AI thinks the owl looks around, while it writes the fox walks and fireflies light up, and when it is done the stag lifts its head.
 */

/* ─── CONFIGURABLE VARIABLES ─── */
const DEPTH = 9;   // shift of the front layer with the pointer (0-24)
const WIND = 1;   // strength of the wind (0-3)
const SPEED = 1;   // overall speed (0.2-2)
const SHADOWS = 1;   // strength of the shadows (0-1.5)
const GRAIN = 0.8; // strength of the paper grain (0-2)
const EDGE = 1;   // brightness of the lit cut edge (0-1.5)
const MOON_SIZE = 1;   // size of the moon and its rings (0.6-1.4)
const TREES = 1;   // height of the trees (0.5-1.5)
const ANIMALS = 1;   // size of the fox, the stag and the owl (0.6-1.5)
const FIREFLIES = 22;  // fireflies while the AI writes (0-40)
const STARS = 46;  // little holes in the night sky (0-90)
const BIRDS_EVERY = 55;  // seconds between birds before the moon, 0 for none (0-300)
const LEAF_EVERY = 22;  // seconds between falling leaves, 0 for none (0-200)
const TEXT_CALM = 1;   // how quiet the forest gets behind the chat, with Calm Chat on (0-1)
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = true;  // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ─── */

// r0 to r3: the rings round the moon. far to fern: the sheets
const NAMES = 'sky r0 r1 r2 r3 moon crater far mid grove hill near front fern blush lit shade calm stag stag2 fox fox2 sock cream owl owl2 face eye pupil cap stem leaf fly wing bird'.split` `;
const NIGHT = '25285a 47306b 8a3a62 d45d4a f2a24c ffe3a3 fbd48c 2c4579 203e6b 1f5682 12506e 0f3b50 0a2638 071b28 b8508c ffc98a 050a20 1a2a4e 131c40 1f2852 e0702f a84a28 2b1a2c f8dfba a06a48 744a3e ecc592 ffc94f 1c1430 d9503f e9c9a0 d9853f ffd970 fff3cf 3a2350'.split` `;
const DAY = 'cbe5ee f6e9da fbd6b8 fbbf97 ffdc94 fffaea fff1cf cfe3e6 dcecd9 97cfbb a6d29a 7db677 70aaa1 4c8c6b ffeaa6 ffffff 3a5a66 eef5ee a5673f 8a5436 e67a3c bb5a2c 5b3a35 fff4e0 b98258 966344 fbe6c6 ffc53d 3a2a2a e2604c fff0d8 ef9a5e ffb52a fff8e4 6d8fa0'.split` `;
const { sin, cos, pow, min, max, abs, random, exp, atan2, hypot, round, ceil, floor, sqrt, acos, sign, PI } = Math;
const BLEND = 'globalCompositeOperation', PAD = 26, MAXFLY = 40, TAU = 6.2832, arr = () => new Float32Array(MAXFLY), fx = arr(), fy = arr(), fp = arr(), fa = arr();

let canvas, ctx, w = 0, h = 0, dpr = 1, res = 1, u = 1, last = 0, held = 0, time = 0, reduced = false, column = null, dark = true, C = {};
let sheets = [], holes = [], grain, ridge, dim = 0, px = 0, py = 0, aimX = 0, aimY = 0, state = 'idle', doneFor = 99, lit = 0, burst = 0;
const moon = { x: 0, y: 0, r: 0, side: 1 }, stag = { x: 0, y: 0, s: 1, down: 0.16 }, owl = { x: 0, y: 0, s: 1, turn: 0, aim: 0, next: 4, blink: 0, wait: 3, tilt: 0 };
const fox = { x: 0, s: 1, lo: 0, hi: 0, dir: 1, face: 1, pace: 0, step: 0 }, birds = { on: false, k: 0, wait: 16 }, leaf = { on: false, x: 0, y: 0, k: 0, wait: 7 };

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const q = rgb(b); return '#' + rgb(a).map((v, i) => round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const css = (c, a) => `rgba(${rgb(c)},${clamp(a, 0, 1).toFixed(3)})`;
const jit = (r, k) => (r() - 0.5) * k;
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// Measured from the window and the sidebar only, so the forest is the same on every page
const lo = () => column ? column.left : 0, hi = () => column ? column.right : w, colX = () => column ? column.x : w / 2;
const half = () => min(480, (hi() - lo()) / 2), band = (x) => (CALM_CHAT ? TEXT_CALM : 0) * (1 - smooth(0.84, 1.45, abs(x - colX()) / half()));

// Cutting: every outline runs clockwise, so that overlapping shapes join
function horn(p, x0, y0, cx, cy, x1, y1, w0, w1) {  // a curved, tapering branch
	const back = [], n = 9;
	for (let i = 0; i <= n; i++) {
		const t = i / n, q = 1 - t, x = q * q * x0 + 2 * q * t * cx + t * t * x1, y = q * q * y0 + 2 * q * t * cy + t * t * y1;
		const dx = q * (cx - x0) + t * (x1 - cx), dy = q * (cy - y0) + t * (y1 - cy), r = (w0 + (w1 - w0) * t) / 2 / (hypot(dx, dy) || 1);
		p[i ? 'lineTo' : 'moveTo'](x + dy * r, y - dx * r);
		back.unshift([x - dy * r, y + dx * r]);
	}
	for (const k of back) p.lineTo(...k);
	p.closePath();
}
function blade(p, x, y, a, len, wide, b = 0) {  // one leaf
	const c = cos(a), s = sin(a), at = (i, j) => [x + c * i - s * j, y + s * i + c * j];
	p.moveTo(x, y);
	p.bezierCurveTo(...at(len * 0.3, -wide), ...at(len * 0.7, b - wide * 0.8), ...at(len, b));
	p.bezierCurveTo(...at(len * 0.7, b + wide * 0.6), ...at(len * 0.3, wide), x, y);
}
function spruce(p, x, y, tall, rand) {
	const n = round(clamp(tall / 12, 9, 24)), wide = tall * (0.14 + rand() * 0.06) + 9 * u, lean = (rand() - 0.5) * tall * 0.05, sides = [[], []];
	sides.forEach((S, k) => {
		for (let i = 1; i <= n; i++) {
			const t = i / n, X = x + lean * (1 - t), Y = y - tall * (1 - 0.84 * pow(t, 0.93)), len = (k ? -wide : wide) * pow(t, 0.8) * (0.62 + rand() * 0.55), drop = abs(len) * (0.24 + 0.24 * t);
			S.push([X + len * 0.55, Y + drop * 0.25, X + len, Y + drop, X + len * 0.72, Y + drop * 0.92, X + len * 0.34, Y + drop * 0.72 + tall * 0.006]);
		}
	});
	const curve = (k, i, o, j) => p.quadraticCurveTo(k[i], k[i + 1], o[j], o[j + 1]);
	p.moveTo(x + lean, y - tall * 1.03);
	for (const k of sides[0]) { curve(k, 0, k, 2); curve(k, 4, k, 6); }
	for (const [a, b] of [[0.018, -0.06], [0.024, 0], [-0.024, 0], [-0.018, -0.06]]) p.lineTo(x + tall * a, y + tall * b + 6);
	for (let i = n - 1; i >= 0; i--) { const k = sides[1][i], o = sides[1][i - 1] || [0, 0, 0, 0, 0, 0, x + lean, y - tall * 1.03]; p.lineTo(k[6], k[7]); curve(k, 4, k, 2); curve(k, 0, o, 6); }
	p.closePath();
}
function grow(p, x, y, a, len, wide, depth, rand, size) {  // a branch that forks, with leaves at its ends
	const bend = jit(rand, 0.7), X = cos(a) * len, Y = sin(a) * len;
	horn(p, x, y, x + cos(a + bend) * len * 0.5, y + sin(a + bend) * len * 0.5, x + X, y + Y, wide, wide * 0.62);
	if (depth < 2) for (let i = 0; i < 7; i++) { const t = 0.25 + i / 8; blade(p, x + X * t, y + Y * t, a + (i % 2 ? 0.85 : -0.85) * (1.2 - t * 0.9) + jit(rand, 0.4), size * (0.8 + rand() * 0.5), size * 0.24); }
	if (!depth) return;
	grow(p, x + X, y + Y, a - bend * 0.6 + jit(rand, 0.3), len * 0.76, wide * 0.62, depth - 1, rand, size);
	for (const s of [-1, 1]) { const t = 0.5 + rand() * 0.4; grow(p, x + X * t, y + Y * t, a + s * (0.5 + rand() * 0.45), len * (0.5 + rand() * 0.2), wide * 0.45, depth - 1, rand, size); }
}
function oak(p, x, y, tall, rand) {  // limbs, and a crown of small rounded cuts with gaps of light
	const top = y - tall * 0.46, r = tall * 0.3;
	horn(p, x, y + 10, x + tall * 0.02, y - tall * 0.2, x, top, tall * 0.075, tall * 0.035);
	for (let i = 0; i < 7; i++) {
		const a = -1.57 + (i - 3) * 0.44, d = r * (0.72 + rand() * 0.42), X = x + cos(a) * d * 1.15, Y = top - r * 0.3 + sin(a) * d * 1.1;
		horn(p, x, top + tall * 0.06 * (i % 3), x + (X - x) * 0.4, (Y + top) / 2, X, Y, tall * 0.026, tall * 0.008);
		for (let j = 0; j < 9; j++) { const q = r * 0.34 * sqrt(j / 8), c = r * (0.1 + rand() * 0.07), ox = X + cos(j * 2.4) * q * 1.3, oy = Y + sin(j * 2.4) * q * 0.85; p.moveTo(ox + c, oy); p.arc(ox, oy, c, 0, TAU); }
	}
}
function fern(p, x, y, size, rand, many) {
	for (let f = 0; f < many; f++) {
		const k = f / (many - 1) * 2 - 1, a = -1.57 + k * 1.05 + jit(rand, 0.2), len = size * (1 - abs(k) * 0.2) * (0.8 + rand() * 0.35), C = cos(a) * len, S = sin(a) * len;
		const X = x + C, Y = y + S + (abs(k) + 0.25) * len * 0.34, cx = x + C * 0.5, cy = y + S * 0.8 - len * 0.12, n = 14;
		horn(p, x, y, cx, cy, X, Y, len * 0.022, 1);
		for (let i = 2; i <= n; i++) {
			const t = i / n, q = 1 - t, d = atan2(q * (cy - y) + t * (Y - cy), q * (cx - x) + t * (X - cx)), l = len * 0.26 * pow(sin(3.05 * (0.12 + t * 0.88)), 0.8) * (1.1 - t * 0.5) + 2;
			for (const s of [-1, 1]) blade(p, q * q * x + 2 * q * t * cx + t * t * X, q * q * y + 2 * q * t * cy + t * t * Y, d + s * (1.12 - t * 0.35), l, l * 0.14 + 0.8, -s * l * 0.1);
		}
	}
}
function land(p, top, size, rand) {  // a hill with grass on it
	p.moveTo(-PAD, h + PAD);
	for (let x = -PAD; x <= w + PAD; x += 8) p.lineTo(x, top(x));
	p.lineTo(w + PAD, h + PAD);
	p.closePath();
	if (size) for (let x = -PAD; x < w + PAD; x += size * (0.2 + rand())) blade(p, x, top(x) + 4, -1.57 + jit(rand, 0.9), size * (0.5 + rand()) * (1 - 0.5 * band(x)), size * 0.08, (rand() - 0.5) * size * 0.4);
}

// The sheets
const ink = (g, c, p) => { g.fillStyle = c; g.fill(p); };
const sketch = (W, H) => { const s = new OffscreenCanvas(ceil(W), ceil(H)); return [s, s.getContext('2d')]; };
function makeGrain() {
	const [s, g] = sketch(256, 256), d = g.createImageData(256, 256), r = seeded(99);
	for (let i = 0; i < 262144; i += 4) { d.data.fill(r() < 0.5 ? 0 : 255, i, i + 3); d.data[i + 3] = r() * 15 * GRAIN; }
	g.putImageData(d, 0, 0);
	g.lineWidth = 0.7;
	for (let i = 0; i < 260; i++) {  // fibers
		const x = r() * 256, y = r() * 256, a = r() * TAU;
		g.strokeStyle = css(i % 2 ? '#ffffff' : '#000000', 0.07 * GRAIN);
		g.beginPath(); g.arc(x, y, 9, a, a + 0.9); g.stroke();
	}
	return s;
}
const cast = (g, blur, a, x, y, c) => { g.shadowColor = css(c || C.shade, a * SHADOWS); g.shadowBlur = blur * u * res; g.shadowOffsetX = x * u * res * moon.side; g.shadowOffsetY = y * u * res; };
function sheet(top, color, depth, sway, cut, extra, rim = 1) {
	const p = new Path2D(), W = w + PAD * 2, H = h + PAD - top, [t, g] = sketch(W * res, H * res), [img, o] = sketch(W * res, H * res);
	const wash = (fill) => { g.fillStyle = fill; g.fillRect(-PAD, top, W, H); };
	if (sheets.length) color = mix(color, C.calm, dim * 0.62);
	cut(p);
	g.setTransform(res, 0, 0, res, PAD * res, -top * res);
	// The lit edge: the same shape a hair farther from the light leaves a thin bright line
	ink(g, mix(color, C.lit, min(1, C.rim * rim)), p);
	g[BLEND] = 'source-atop';
	g.save();
	g.translate(-moon.x * 0.0013, 0.9 - moon.y * 0.0013);
	g.scale(1.0013, 1.0013);
	ink(g, color, p);
	g.restore();
	// Light from inside the box
	const light = g.createRadialGradient(moon.x, moon.y, moon.r, moon.x, moon.y, moon.r * 5.2);
	light.addColorStop(0, css(C.blush, 0.42 * (1 - depth)));
	light.addColorStop(1, css(C.blush, 0));
	if (top > 0) wash(light);
	if (extra) { g[BLEND] = 'source-over'; extra(g); g[BLEND] = 'source-atop'; }
	wash(g.createPattern(grain, 'repeat'));
	for (const k of [0, 1]) { cast(o, k ? 7 : 30, dark ? 0.55 : 0.25, k ? -2 : -5, k ? 1 : 3); o.drawImage(t, 0, 0); }
	sheets.push({ img, top, W, H, depth, sway, lean: 0 });
}
function hole(r, under, rim, i) {  // a hole in a sheet and what shows through it
	const m = r * 1.15 + 20, [img, g] = sketch(m * 2 * res, m * 2 * res), p = new Path2D(), q = new Path2D();
	for (let j = 0; j < 120; j++) { const a = j / 120 * TAU, k = r * (1 + (0.09 - i * 0.012) * (0.5 * sin(a * 3 + i * 1.3) + 0.32 * sin(a * 5 + i * 2.9) + 0.2 * sin(a * 8 + i))); p.lineTo(cos(a) * k, sin(a) * k); }
	p.closePath();
	q.addPath(p); q.rect(-m * 2, -m * 2, m * 4, m * 4);
	g.setTransform(res, 0, 0, res, m * res, m * res);
	ink(g, under, p);
	g[BLEND] = 'source-atop';
	g.fillStyle = g.createPattern(grain, 'repeat');
	g.fillRect(-m, -m, m * 2, m * 2);
	g.fillStyle = rim;
	for (const k of [34, 8]) { cast(g, k, dark ? 0.5 : 0.24, 0, 5, mix(C.shade, C.sock, 0.6)); g.fill(q, 'evenodd'); }
	g[BLEND] = 'source-over';
	g.shadowColor = 'transparent';
	g.strokeStyle = mix(rim, C.lit, min(1, C.rim));
	g.lineWidth = 1.5;
	g.stroke(p);
	holes.push({ img, m, x: moon.x + moon.side * (r - moon.r) * 0.24 - m, y: moon.y - m, depth: 0.14 - 0.02 * i });
}
const dot = (g, c, x, y, a, b = a, turn = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, TAU); g.fill(); };
function mushroom(g, x, y, z) {
	const p = new Path2D();
	horn(p, 0, 4, 3, -18, 0, -38, 15, 9);
	g.save();
	g.translate(x, y); g.scale(z, z);
	cast(g, 8, 0.5, 0, 2);
	ink(g, C.stem, p);
	for (const c of [mix(C.cap, C.lit, 0.55), C.cap]) { ink(g, c, CAP); g.shadowColor = 'transparent'; g.translate(0, 1.1); }
	for (const [a, b, r] of [[-15, -44, 4], [0, -52, 5], [14, -43, 3.4], [3, -39, 2.4]]) dot(g, C.cream, a, b, r * 1.15, r);
	g.restore();
}

function build() {
	if (!ctx || !w || !h) return;
	sheets = []; holes = [];
	const pal = dark ? NIGHT : DAY;
	NAMES.forEach((k, i) => { C[k] = '#' + pal[i]; });
	C.rim = (dark ? 0.45 : 0.8) * EDGE;
	u = clamp(h / 1250, 0.6, 1.4);
	res = min(dpr, sqrt(5.5e6 / (w * h)));
	grain = makeGrain();
	// The moon goes to the wider side; the owl and the fox live on the other
	const L = colX() - half() - lo(), R = hi() - colX() - half(), right = R >= L - 60, side = right ? 1 : -1, room = max(right ? R : L, 0), other = max(right ? L : R, 0);
	const narrow = room < 130, snug = room < 420, edge = right ? hi() : lo(), e = right ? lo() : hi(), big = narrow ? 120 : room;
	dim = 1 - smooth(110, 420, room);
	moon.side = side; moon.x = edge - side * big * 0.47; moon.y = h * (narrow ? 0.4 : snug ? 0.37 : 0.35); moon.r = min(big * (snug ? 0.3 : 0.215), h * 0.15) * MOON_SIZE;
	// Under text the bright things are cut from calmer paper
	'r1 r2 r3 moon crater stag stag2 fox fox2 cream owl owl2 face eye cap stem'.split` `.forEach((k) => { C[k] = mix(C[k], dark ? (k === 'stag' ? C.stag : '#5a2b3c') : C.calm, dim * (dark ? 0.68 : 0.5)); });

	sheet(-PAD, C.sky, 0.05, 0, (p) => p.rect(-PAD, -PAD, w + PAD * 2, h + PAD * 2), dark && ((g) => {
		const r = seeded(5);
		for (let i = 0; i < STARS; i++) {
			const x = r() * w, y = pow(r(), 1.3) * h * 0.62, s = (1 + r() * 2.2) * (1 - 0.35 * band(x)), many = r() < 0.25 ? 8 : 0;
			dot(g, css(C.fly, 1 - 0.72 * band(x)), x, y, s * 0.8);
			g.beginPath();
			for (let k = 0; k < many; k++) { const d = k % 2 ? s * 0.8 : s * 3; g.lineTo(x + cos(k * 0.7854) * d, y + sin(k * 0.7854) * d); }
			g.fill();
		}
	}));
	[3.5, 2.75, 2.1, 1.5].forEach((k, i) => hole(moon.r * k, C['r' + i], i ? C['r' + (i - 1)] : C.sky, i));

	// The nearer sheets slope away beside the chat and leave a clearing
	const bank = (x) => (CALM_CHAT ? TEXT_CALM : 0) * (1 - dim) * (1 - smooth(0.93, 1.5, abs(x - colX()) / half()));
	const wave = (base, amp, len, seed, drop = 0) => (x) => { const q = x / (len * u); return h * base - amp * u * (0.55 * sin(q + seed) + 0.3 * sin(q * 2.3 + seed * 2.1) + 0.15 * sin(q * 5.1 + seed)) + band(x) * 46 * u + bank(x) * drop * h; };
	const far = wave(0.68, 60, 260, 1), mid = wave(0.76, 54, 330, 4), grove = wave(0.79, 40, 300, 2, 0.3), low = wave(0.87, 30, 400, 2.4, 0.24), floor = wave(0.985, 18, 300, 3, 0.1), near = ridge = wave(0.875, 40, 380, 5.2, 0.22), broad = min((hi() - lo()) * 0.33, max(moon.r * 2.3, 360 * u));
	stag.x = moon.x - side * moon.r * 0.2;
	stag.s = max(0.3, moon.r / 176) * 1.42 * ANIMALS;
	stag.y = min(h * 0.74, moon.y + moon.r * 2.25);
	const bump = (x) => exp(-pow((x - stag.x) / broad, 2)), crest = (x) => min(low(x), low(x) + (stag.y - low(x)) * bump(x));
	const forest = (top, seed, tall, gap, leafy, most = 2) => (p) => {
		const r = seeded(seed);
		land(p, top);
		for (let x = -PAD; x < w + PAD; x += gap * u * (0.35 + r() * 1.3) * (1 - 0.3 * band(x))) {
			const t = tall * u * TREES * (0.55 + r() * 0.75) * (1 - 0.66 * band(x)) * (1 - 0.7 * bump(x)), q = r();
			if (band(x) > most) continue;
			if (q < leafy) oak(p, x, top(x) + 4, t * 0.9, r); else spruce(p, x, top(x) + 4, t, r);
		}
	};
	sheet(h * 0.28, C.far, 0.2, 0.2, forest(far, 17, 210, 52, 0), 0, 0.6);
	sheet(h * 0.28, C.mid, 0.3, 0.3, forest(mid, 29, 250, 90, 0), 0, 0.7);
	sheet(h * 0.2, C.grove, 0.4, 0.45, forest(grove, 23, 350, 120, 0.4, 0.3));
	sheet(h * 0.36, C.hill, 0.48, 0.3, (p) => land(p, crest, 18 * u, seeded(3)));
	const plant = (p, r, list) => { for (const [s, at, tall, many] of list) { const M = s ? other : room, x = s ? e + side * M * at : edge - side * M * at; if (M > 130) many ? fern(p, x, near(x) + 8, tall * u * clamp(M / 800, 0.4, 1.1), r, many) : spruce(p, x, near(x) + 6, tall * u * TREES * clamp(M / 500, 0.5, 1), r); } };
	sheet(h * 0.2, C.near, 0.64, 0.6, (p) => { const r = seeded(41); land(p, near, 20 * u, r); plant(p, r, [[1, 0.3, 600], [1, 0.47, 330], [0, 0.1, 480], [0, 0.25, 290], [1, 0.66, 120, 5], [0, 0.5, 110, 5]]); });

	// The big trees that frame the box, and the owl's branch
	const s = side, k = clamp(other / 800, 0.28, 1.1), q = clamp(room / 800, 0.2, 1.1), thick = clamp(other * 0.14, 16, 120);
	owl.s = clamp(other / 800, 0.42, 1.1) * 1.75 * ANIMALS;
	owl.x = e + s * max(other * 0.5, 52);
	owl.y = h * 0.43;
	sheet(-PAD, C.front, 0.82, 0.5, (p) => {
		const f = seeded(77), x0 = e + s * thick * 0.45, x1 = edge + s * 6 * q, by = owl.y + 7 * k, reach = owl.x - x0, dir = s > 0 ? 0 : PI, back = PI - dir, at = (x, y, a, len, wide, d, z = k) => grow(p, x, y, (x === x1 ? back - s * a : dir + s * a), len * z, wide * z, d, f, 35 * z);
		const T = s * thick, z = s * k;
		horn(p, x0 - T * 0.1, h + 30, x0 + T * 0.5, h * 0.6, x0, h * 0.3, thick * 1.5, thick * 0.9);
		horn(p, x0, h * 0.32, x0 - T * 0.2, h * 0.1, x0 + T * 0.5, -40, thick * 0.93, thick * 0.6);
		horn(p, x0 + T * 0.1, h * 0.5, x0 + reach * 0.5, by + 8 * k, owl.x, by, 46 * k, 20 * k);
		horn(p, owl.x - s, by, owl.x + z * 70, by - 2 * k, owl.x + z * 150, by - 34 * k, 20 * k, 8 * k);
		at(owl.x + z * 148, by - 33 * k, -0.25, 70, 8, 1);
		at(owl.x + z * 62, by - 2, 0.6, 60, 7, 1);
		at(x0 + reach * 0.42, by + 14 * k, 0.75, 74, 9, 1);
		at(x0, h * 0.2, -0.5, 190, 40, 3);
		at(x0, h * 0.09, 0.05, 220, 34, 3);
		horn(p, x1, h + 30, x1 - s * 30 * q, h * 0.6, x1 + s * 4, -30, 120 * q, 60 * q);
		at(x1, h * 0.05, 0.3, 140, 32, 3, q);
		at(x1, h * 0.52, 0.45, 90, 20, 2, q);
	});
	const beds = [[e, s, other], [edge, -s, room]].filter((b) => b[2] > 60);
	sheet(h * 0.62, C.fern, 1, 0.9, (p) => {
		const f = seeded(123);
		land(p, floor, 24 * u, f);
		for (const [E, S, M] of beds) for (const [at, len, many] of [[0.04, 320, 6], [0.25, 190, 5], [0.45, 130, 5], [0.72, 160, 5], [0.88, 90, 5]]) fern(p, E + S * M * at, h + 8, len * clamp(M / 760, 0.3, 1.15) * u, f, many);
	}, (g) => { for (const [E, S, M] of beds) if (M > 150) for (const [at, z] of [[0.33, 1.3], [0.37, 0.8], [0.58, 0.95], [0.61, 0.6]]) mushroom(g, E + S * M * at, floor(E + S * M * at) + 8, z * clamp(M / 800, 0.35, 1.1) * u); }, 0.55);

	fox.s = clamp(other / 800, 0.4, 1.1) * 1.75 * ANIMALS;
	const span = max(other * 0.28, 50), start = max(other * 0.36, 90 * fox.s);
	fox.lo = right ? lo() + start : hi() - start - span;
	fox.hi = fox.lo + span;
	fox.x = clamp(fox.x || fox.lo + span * 0.4, fox.lo, fox.hi);
	for (const n of ['fox', 'stag', 'owl']) C[n + 'Edge'] = mix(C[n], C.lit, 0.6);
	C.halo = css(C.moon, dark ? 0.3 : 0.5); C.shadow = css(C.shade, (dark ? 0.24 : 0.11) * SHADOWS);
	const r = seeded(8);
	for (let i = 0; i < MAXFLY; i++) { const t = (0.08 + 0.86 * r()) * max(i % 2 ? R : L, 30); fx[i] = i % 2 ? hi() - t : lo() + t; fy[i] = h * (0.67 + 0.26 * r()); fp[i] = r() * TAU; }
}

// The animals, jointed like paper puppets
const path = (d) => new Path2D(d), CAP = path('M-31-34C-28-66 28-66 31-34Q0-26-31-34Z'),
STAG = path('M-22-107C-8-103 8-101 22-103C34-106 46-105 53-97C57-92 58-86 57-80C61-83 62-90 59-95C64-89 64-80 59-74C60-65 55-56 56-46C57-43 57-40 56-37L51-7L53 0H44L46-7L48-35C48-41 43-46 38-52C34-56 30-60 27-64C14-59-6-58-22-62C-24-53-25-45-25-37C-24-34-24-31-26-29L-28-7L-26 0H-35L-33-7L-33-31C-35-44-41-54-46-66C-50-76-49-90-43-99C-38-106-30-109-22-107Z'),
STAG2 = path('M34-66C36-56 40-48 41-42C42-39 41-36 40-33L35-7L37 0H28L30-7L33-34C31-44 24-54 20-64ZM-38-66C-35-54-33-46-34-38C-35-33-39-28-42-23L-45-8L-43-1L-51-2L-50-9L-49-25C-46-34-44-40-46-50C-48-58-46-64-38-66Z'),
NECK = path('M14-10C6-20-2-32-7-46C-8-51-9-54-10-57C-4-57 3-60 7-66C0-69-8-68-13-63C-20-65-26-61-31-55L-46-42C-49-39-49-35-46-34C-40-32-33-34-27-36C-25-33-24-29-24-24C-25-12-24 0-16 14C-8 22 8 18 16 6C20 0 18-5 14-10Z');
for (const m of [1, -0.8]) for (const [a, b, c, d, x, y, i, j] of [[0, 2, 24, -10, 27, -38, 4.6, 3.4], [27, -36, 29, -58, 17, -78, 3.4, 0.9], [9, -5, 3, -14, 6, -30, 3, 0.8], [23, -20, 13, -30, 14, -48, 3, 0.8], [27, -38, 38, -46, 41, -62, 3, 0.8], [27, -50, 20, -54, 8, -68, 2.6, 0.8]]) horn(NECK, a * m - 15, b - 62, c * m - 15, d - 62, x * m - 15, y - 62, i, j);
const FOX = path('M-30-41C-18-47 8-44 22-47C31-49 36-54 40-60C41-66 41-71 42-77C46-74 49-70 51-66C52-69 53-73 55-76C58-72 59-67 59-63C64-59 70-56 76-52C77-51 76-49 74-48C68-47 62-46 57-44C51-40 47-35 42-29C36-22 26-21 16-23C4-25-8-28-18-25C-24-20-32-20-36-26C-40-32-37-38-30-41Z'),
BIB = path('M75-50C68-51 62-53 57-51C51-50 48-46 46-42C43-35 38-29 32-22C38-23 42-28 46-33C50-38 54-42 58-44C64-46 70-47 74-48Z'),
TAIL = path('M3-5C-8-11-20-8-32-7C-46-6-58-1-68 10C-58 17-42 18-28 13C-16 9-6 8 3 7Z'), TIP = path('M-44-5C-54-2-62 3-68 10C-61 15-52 17-43 16L-47 11L-41 8L-47 4L-41 0Z'),
OWL = path('M0-74C-22-74-31-54-30-36C-29-16-18 0 0 2C18 0 29-16 30-36C31-54 22-74 0-74Z'), RUMP = path('M-11-6L-8 20Q0 24 8 20L11-6Z'),
FOLD = path('M-20-60C-33-52-37-30-31-12C-29-5-25 1-20 5C-19-4-15-12-14-24C-13-38-15-50-20-60Z'), BELLY = path('M0-58C-13-56-17-42-16-28C-15-14-9-5 0-3C9-5 15-14 16-28C17-42 13-56 0-58Z'),
HEAD = path('M0-100C-9-101-16-103-28-112C-29-104-31-98-32-90C-34-72-22-58 0-57C22-58 34-72 32-90C31-98 29-104 28-112C16-103 9-101 0-100Z'), FACE = path('M0-93C-8-101-26-98-27-82C-27-69-12-63 0-61C12-63 27-69 27-82C26-98 8-101 0-93Z'), BEAK = path('M-4-76Q0-79 4-76Q2-69 0-66Q-2-69-4-76Z');
const [FLECKS, LEG, SHIN, LEAF, WING] = [0, 0, 0, 0, 0].map(() => new Path2D());
for (let i = 0; i < 14; i++) blade(FLECKS, [-11, -4, 4, 11, -7, 0, 7][i % 7], -46 + floor(i / 7) * 20 + (i % 7 > 3 ? 10 : 0), 1.57, 6.5, 2.4);
horn(LEG, 0, -3, 0, 6, 0, 17.5, 11, 5.2); horn(SHIN, 0, -1, 0, 6, 0, 17, 5, 3.6); blade(LEAF, -9, 0, 0, 18, 5, 2); blade(WING, 0, 0, 0, 15, 3, 0);

let bx = 0, by = 0, bk = 0;  // how the sheet under the next things leans and shifts
function on(i) { const s = sheets[i]; bx = s ? px * s.depth : 0; by = s ? py * s.depth : 0; bk = s ? s.lean : 0; }
function place(x, y, sx, sy, turn = 0) { ctx.setTransform(dpr, 0, 0, dpr, (bx + bk * (h - y)) * dpr, by * dpr); ctx.translate(x, y); ctx.scale(sx, sy); ctx.rotate(turn); }
const alpha = (a) => { ctx.globalAlpha = a; };
const fill = (p, c) => ink(ctx, c, p);
function paper(p, c, edge) { fill(p, edge); ctx.translate(0, 0.8); fill(p, c); ctx.translate(0, -0.8); }

function drawStag() {
	on(4);
	const s = stag.s, k = s * moon.side;
	const both = (x, y, c) => { place(stag.x + x * k, stag.y + (4 + y) * s, k, s); fill(STAG, c); ctx.translate(-28, -86); ctx.rotate(sin(time * 0.9) * 0.008 - stag.down); fill(NECK, c); };
	both(-4, 3, C.shadow); both(-2, 1.5, C.shadow);
	place(stag.x, stag.y + 4 * s, k, s); fill(STAG2, C.stag2);
	both(0, 0, C.stagEdge); both(0.4, 0.8, C.stag);
}
// A leg of two parts that reaches for its foot; `way` is where the joint bends to
function drawLeg(x, phase, c, way) {
	const t = (fox.step + phase) % 1, up = t < 0.4, f = up ? 2 * smooth(0, 0.4, t) - 1 : 1 - (t - 0.4) / 0.3, dx = f * 10 * fox.pace - way * 0.5, dy = 33 - (up ? sin(t / 0.4 * PI) * 5 * fox.pace : 0);
	const a = atan2(dy, dx), b = acos(min(1, hypot(dx, dy) / 34)) * way;
	ctx.save();
	ctx.translate(x, -33.5); ctx.rotate(a - b - 1.571); fill(LEG, c);
	ctx.translate(0, 17); ctx.rotate(b * 2); fill(SHIN, C.sock);
	ctx.translate(0, 17); ctx.rotate(1.571 - a - b); dot(ctx, C.sock, 1.6, -0.4, 3.9, 2);
	ctx.restore();
}
function drawFox() {
	on(5);
	const s = fox.s, z = 30 * s, face = abs(fox.face) < 0.06 ? 0.06 : fox.face, slope = clamp((ridge(fox.x + z) - ridge(fox.x - z)) / z * 0.2, -0.2, 0.2) * sign(face), walk = sin(fox.step * TAU) * fox.pace;
	const set = (d) => { place(fox.x - 4 * s * moon.side * d, ridge(fox.x) + (3 + 3 * d) * s, face * s, s, slope); ctx.translate(0, -abs(walk) * 0.9 - 7); }, tail = (d) => { set(d); ctx.translate(-31, -33); ctx.rotate(sin(time * 1.1) * 0.07 + walk * 0.05 + fox.pace * 0.1 - 0.14); };
	for (const d of [1, 0.5]) { set(d); fill(FOX, C.shadow); tail(d); fill(TAIL, C.shadow); }
	set(0); ctx.translate(0, 7); drawLeg(23, 0.32, C.fox2, -1); drawLeg(-20, 0.07, C.fox2, 1);
	tail(0); paper(TAIL, C.fox, C.foxEdge); fill(TIP, C.cream);
	set(0); ctx.translate(0, 7); drawLeg(-28, 0.57, C.fox, 1); drawLeg(29, 0.82, C.fox, -1);
	ctx.translate(0, -7); paper(FOX, C.fox, C.foxEdge); fill(BIB, C.cream);
	dot(ctx, C.sock, 75, -51, 2.3, 1.9); dot(ctx, C.sock, 59.5, -56, 2.3, 1.5, 0.35);
}
function drawOwl() {
	on(6);
	const s = owl.s, k = owl.turn, { x, y } = owl, open = 1 - owl.blink, puff = s * (1 + sin(time * 0.8) * 0.008);
	const head = (dx, dy) => { place(x + dx * s, y + dy * s, s, s); ctx.translate(k * 3, -66); ctx.rotate(owl.tilt + k * 0.06); ctx.translate(0, 66); };
	for (const d of [-4, -2]) { place(x + d * s * moon.side, y - d * 0.7 * s, s, s); fill(OWL, C.shadow); head(d * moon.side, -d * 0.7); fill(HEAD, C.shadow); }
	place(x, y, puff, puff); fill(RUMP, C.owl2); paper(OWL, C.owl, C.owlEdge); fill(BELLY, C.face); fill(FLECKS, C.owl);
	for (let i = 0; i < 2; i++) { paper(FOLD, C.owl2, C.owlEdge); ctx.scale(-1, 1); }
	for (let i = 0; i < 6; i++) dot(ctx, C.eye, (i < 3 ? -19.4 : 5.6) + i % 3 * 3.4 + (i < 3 ? 7 : 0), 2.5, 1.9, 4);
	head(-1.2, 2.5); fill(HEAD, C.shadow); head(0, 0); paper(HEAD, C.owl, C.owlEdge);
	// The face slides round the head as it turns
	ctx.translate(k * 9, 0); ctx.scale(1 - abs(k) * 0.2, 1);
	fill(FACE, C.face);
	for (let i = -1; i < 2; i += 2) {
		const ex = i * 12.5 + k * 2, r = 9.4 - max(0, i * k) * 1.3, ey = -77 - open * 4;
		dot(ctx, C.owl2, ex, -81, r + 1.5, 10.9);
		if (open < 0.1) { dot(ctx, C.face, ex, -79, r * 0.8, 1); continue; }
		dot(ctx, C.eye, ex, ey, r, 9.4 * open); dot(ctx, C.pupil, ex + k * 2.6, ey, 5.2, 5.2 * open); dot(ctx, C.cream, ex + k * 2.6 + 1.8, ey - 2, 1.5, 1.5 * open);
	}
	ctx.translate(k * 3, 0); fill(BEAK, C.eye);
}

const CRATERS = [-0.36, -0.3, 0.27, 0.19, -0.02, -0.34, 0.2, 0.15, 0.38, 0.12, 0.2, 0.25, 0.3, 0.34, 0.13, 0.13, -0.15, 0.42, 0.16, 0.1, 0.25, -0.55, 0.16, 0.1];
function drawMoon() {
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	for (const o of holes) ctx.drawImage(o.img, o.x + px * o.depth, o.y + py * o.depth, o.m * 2, o.m * 2);
	on(-1);
	place(moon.x, moon.y, moon.r, moon.r);
	dot(ctx, C.halo, 0, 0, 1.12 + 0.012 * sin(time * 0.5)); dot(ctx, C.moon, 0, 0, 1);
	for (let i = 0; i < CRATERS.length; i += 4) dot(ctx, C.crater, CRATERS[i], CRATERS[i + 1], CRATERS[i + 2], CRATERS[i + 3], i);
}
// Rare guests wait their turn
function due(g, dt, every) { if (!g.on && every > 0 && !reduced && (g.wait -= dt) < 0) { g.on = true; g.k = 0; g.wait = every * (0.5 + random()); g.x = 0; } return g.on; }
function drawBirds(dt) {
	if (!due(birds, dt, BIRDS_EVERY)) return;
	const k = birds.k += dt / 24, z = u * 1.1;
	birds.on = k < 1;
	alpha(smooth(0, 0.1, k) * (1 - smooth(0.88, 1, k)));
	for (let i = 0; i < 5; i++) {
		const row = i < 3 ? i : i - 2, x = moon.x + moon.side * (moon.r * (2 - 4 * k) + row * 30 * u), y = moon.y - moon.r * (0.1 + k * 0.5) + (i < 3 ? 15 : -15) * row * u + sin(time + i) * 2;
		for (const s of [-z, z]) { place(x, y, s, z, -0.25 - sin(time * 4.2 + i * 1.3) * 0.5); fill(WING, C.bird); }
	}
	alpha(1);
}
function drawLeaf(dt) {
	if (!due(leaf, dt, LEAF_EVERY)) return;
	if (!leaf.x) { const i = floor(random() * MAXFLY); leaf.x = fx[i]; leaf.y = h * (0.1 + random() * 0.15); }
	const k = leaf.k += dt, y = leaf.y + k * 46 * u, z = 1.5 * u;
	leaf.on = y < h * 0.97;
	on(6);
	place(leaf.x + sin(k * 1.1) * 34 * u, y, z, z * (0.55 + 0.45 * cos(k * 1.7)), cos(k * 1.1) * 0.7);
	alpha(smooth(0, 1.5, k) * (1 - smooth(h * 0.86, h * 0.97, y)) * (1 - dim * 0.5));
	paper(LEAF, C.leaf, C.foxEdge);
	alpha(1);
}
function drawFlies(dt) {
	on(5);
	for (let i = 0; i < min(FIREFLIES, MAXFLY); i++) {
		fa[i] += ((i < 3 ? 0.85 : clamp(lit - i, 0, 1)) - fa[i]) * min(1, dt * 1.6);
		if (fa[i] < 0.01) continue;
		const x = fx[i] + sin(time * 0.31 + fp[i]) * 26 * u, y = fy[i] + sin(time * 0.43 + fp[i] * 2) * 16 * u, a = fa[i] * (0.8 + 0.2 * sin(time * 1.3 + fp[i])) * (1 - dim * 0.45), s = u * 1.3;
		place(x, y, s, s);
		for (const k of [20, 11]) { alpha(a * 0.26); dot(ctx, C.fly, 0, 0, k); }
		alpha(a);
		for (const k of [-s, s]) { place(x, y - 1.5 * s, k * 0.75, s * 0.75, -0.75 - sin(time * 7 + i) * 0.25); fill(WING, C.wing); }
		place(x, y, s, s); dot(ctx, C.fly, 0, 1, 3, 4.8);
	}
	alpha(1);
}
// The wind leans each sheet a little, from its foot up
function drawSheet(i) { const s = sheets[i]; ctx.setTransform(dpr, 0, -s.lean * dpr, dpr, (px * s.depth + s.lean * h) * dpr, py * s.depth * dpr); ctx.drawImage(s.img, -PAD, s.top, s.W, s.H); }

function live(dt) {
	const writing = state === 'writing', thinking = !writing && state !== 'idle', still = reduced ? 0 : 1, to = (v, goal, rate) => v + (goal - v) * min(1, dt * rate);
	doneFor += dt;
	// The owl looks about, and seldom at rest
	if ((owl.next -= dt) < 0) { owl.aim = thinking ? (owl.aim > 0 ? -1 : 1) * (0.65 + random() * 0.35) : random() < 0.6 ? 0 : random() * 1.3 - 0.65; owl.next = thinking ? 1.8 + random() * 1.4 : 7 + random() * 12; }
	if ((owl.wait -= dt) < -0.34) owl.wait = (thinking ? 1.1 : 4) + random() * (thinking ? 1.6 : 6);
	owl.blink = owl.wait < 0 ? sin(-owl.wait / 0.34 * PI) : 0;
	owl.turn = to(owl.turn, owl.aim * still, 3.2);
	owl.tilt = to(owl.tilt, thinking ? owl.aim * 0.13 * still : 0, 2.4);
	// The fox turns over like a sheet of paper at the end of its path
	fox.pace = to(fox.pace, writing ? still : 0, 1.8);
	const v = fox.pace > 0.02 ? 30 * fox.pace * (abs(fox.face) > 0.9 ? 1 : 0.2) * dt : 0;
	fox.x += fox.dir * v * fox.s; fox.step = (fox.step + v / 33) % 1;
	if (fox.x > fox.hi) fox.dir = -1; else if (fox.x < fox.lo) fox.dir = 1;
	fox.face = to(fox.face, fox.dir, 3);
	if (writing) lit = min(MAXFLY, max(lit, 3) + dt * (0.9 + burst * 0.5)); else if (!thinking && doneFor > 8) lit = max(0, lit - dt * 1.6);
	burst = to(burst, 0, 2);
	// The stag grazes until the answer is done
	stag.down = to(stag.down, doneFor < 14 ? -0.1 : state === 'idle' ? 0.16 : 1.2, doneFor < 14 ? 1.5 : 0.8);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!sheets.length || (abs(aimX - px) + abs(aimY - py) < 0.06 && now - held < (state === 'idle' && doneFor > 15 ? 40 : 24))) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.25 : 1)) % 62832;
	px += (aimX - px) * min(1, dt * 2.6); py += (aimY - py) * min(1, dt * 2.6);
	live(dt * SPEED);
	for (let i = 0; i < sheets.length; i++) sheets[i].lean = WIND * sheets[i].sway * (reduced ? 0.0012 : 0.0042) * (sin(time * 0.55 - i * 0.5) + 0.4 * sin(time * 1.27 + i));
	drawSheet(0); drawMoon(); drawBirds(dt);
	for (let i = 1; i < 5; i++) drawSheet(i);
	drawStag();
	drawSheet(5); drawFox(); drawFlies(dt);
	drawSheet(6); drawOwl(); drawLeaf(dt); drawSheet(7);
}

function size(d) {
	w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
	canvas.width = max(1, round(w * dpr)); canvas.height = max(1, round(h * dpr));
	build();
}
self.onmessage = (e) => {
	const d = e.data, c = d.column;
	switch (d.type) {
		case 'init':
			ctx = (canvas = d.canvas).getContext('2d', { alpha: false });
			reduced = !!d.reducedMotion; column = c || null; dark = !d.theme || d.theme.dark !== false;
			size(d);
			requestAnimationFrame(frame);
			break;
		case 'resize': if (ctx) size(d); break;
		case 'theme': if (dark !== (d.dark !== false)) { dark = !dark; build(); } break;
		case 'motion': reduced = !!d.reducedMotion; aimX = aimY = 0; break;
		case 'layout': if (c && !(column && abs(column.x - c.x) + abs(column.left - c.left) + abs(column.right - c.right) < 2)) { column = c; fox.x = 0; build(); } break;
		case 'mousemove': if (!reduced) { aimX = (1 - 2 * d.x / w) * DEPTH; aimY = (0.5 - d.y / h) * DEPTH; } break;
		case 'activity':
			if (d.state !== state) { doneFor = d.state === 'idle' && d.ended === 'done' && !reduced ? 0 : 99; state = d.state; owl.next = min(owl.next, 0.4); }
			burst = min(6, burst + (d.chars || 0) / 30);
			break;
	}
};
