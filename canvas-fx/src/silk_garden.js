/**
 * Title: Silk Garden
 * Description: Hand embroidery on silk: two cranes among peonies, a plum tree with birds, a rock with bamboo, and waves. A slow light wanders over it. Butterflies beat while the AI thinks, a needle stitches a vine while it writes, and the sheen runs over the cloth at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // how fast the light wanders (0-3)
const SHEEN        = 0.85;  // how strongly the threads shine (0-1)
const SHEEN_SIZE   = 1;     // size of the patch of light (0.5-2)
const THREAD       = 2;     // width of a thread, in px (1.4-4)
const LOOSENESS    = 0.5;   // how uneven the stitches are (0-1)
const RELIEF       = 0.8;   // how raised the embroidery looks (0-1)
const GOLD_WIDTH   = 1;     // width of the gold thread (0-2)
const WEAVE        = 0.5;   // how visible the weave is (0-1)
const BUTTERFLIES  = 5;     // number of butterflies (0-5)
const NEEDLE       = true;  // a needle stitches while the AI writes
const NEW_STITCHES = 20;    // seconds the new stitches stay after the answer (2-120)
const TEXT_CALM    = 0.8;   // how much it fades behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the gold and the large peony from the theme
const COLOR_GOLD   = '#f0bd55';  // the gold thread
const COLOR_PEONY  = '#f2637e';  // the large peony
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

const { floor, round, max, min, abs, sin, cos, ceil, hypot, atan2, PI } = Math;
const N = 32, LAYERS = 3, TONES = 14, SHADES = 6, RAD = PI / 180;
let canvas, ctx, w = 0, h = 0, dpr = 1, S = 1, oy = 0, last = 0, held = 0, time = 3, reduced = false, theme = null, dark = true, pal, seed = 1;
let base, sheets = [], tmp, tctx, spot, beam, gold, goldDark, goldPale, flies = [], vines = [], sewn, sewnCtx;
let state = 'idle', flap = 0, sew = 0, vine = 0, item = 0, rest = -1, finale = -1, want = 0, sway = 30, swayAt = 9;
let G, L = [], flat = 1;  // where stitches go: the picture, and the sheets of shine
const needle = { x: 0, y: 0, a: 0 };

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c, a = 1) => `rgba(${round(clamp(c[0], 0, 255))},${round(clamp(c[1], 0, 255))},${round(clamp(c[2], 0, 255))},${a})`;
const list = (s) => s.split(' ').map(rgb);
const pt = (s) => s.split(' ').map((p) => p.split(',').map(Number));
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const WHITE = [255, 255, 255];
// A smooth value between the entries of a list
const at = (l, t) => {
	const f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)), k = f - i;
	const a = l[max(0, i - 1)], b = l[i], c = l[i + 1], d = l[min(l.length - 1, i + 2)];
	return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
};
const tone = (l, t) => { const f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)); return mix(l[i], l[i + 1], f - i); };

// From deep to pale, as the silks lie in the sewing box
const DARK = {
	silk: list('#173a66 #10304f #0b3340 #0a2c33'), low: '#05101f', shadow: '#01040c',
	rose: list('#6e0a34 #b81f50 #ee5c78 #ffa9a6 #ffe6da'), coral: list('#7c1420 #cf3a2c #ff7d52 #ffbe8c #ffeccb'), blush: list('#a02c58 #e8788f #ffc3bf #fff1e4'),
	violet: list('#2f1a72 #6238ba #a07cf0 #dfcaff'), amber: list('#7d3204 #d07a10 #ffbf38 #fff0a8'), sky: list('#123f9a #2f86e0 #84cdf8 #e2f7ff'),
	leaf: list('#053a36 #0f6c54 #3ca86a #b4de78'), jade: list('#073a50 #12788a #4fc0ae #c8f2d2'), feather: list('#45639f #86a5d2 #c9daf2 #f4f8ff'), ink: list('#04060f #0d1434 #23326e #5b78c4'),
	bark: list('#2c1226 #5e2c36 #9a5a3e #d8a262'), rock: list('#0d2468 #1a55a8 #2f9cc0 #98e0cc #eefbe0'), wave: list('#0a2560 #145a9e #2b9dbe #8adbd2 #effff4'), red: list('#a00c1c #e8242c #ff7a5c')
};
const LIGHT = {
	silk: list('#fbf3e2 #f9efdc #f6ead6 #f3e6d2'), low: '#ead6b8', shadow: '#8a6a48',
	rose: list('#b8244e #e2506e #f88a94 #ffc2b8 #fff0e4'), coral: list('#c03428 #ec6444 #ff966c #ffc8a0 #fff2da'), blush: list('#d8607c #f29aa4 #ffd0c6 #fffaf0'),
	violet: list('#5a48b0 #8a74d8 #baa6f2 #ece0ff'), amber: list('#b06008 #e69a1e #fcc850 #fff2b4'), sky: list('#2f74b8 #5aa9e0 #a0d6f4 #eefaff'),
	leaf: list('#1c6a54 #3f9a70 #7cc488 #d2e69a'), jade: list('#1a6a78 #3c9c9c #86ceb8 #dcf4d8'), feather: list('#8aa6cc #c0d2ea #f2f6fc #ffffff'), ink: list('#141a38 #28356a #465a9c #8ca4dc'),
	bark: list('#5c3038 #8c5448 #b8805a #e6ba80'), rock: list('#2a5c9c #4c94c4 #7cc4cc #bce8d2 #fbfae0'), wave: list('#3a7cb8 #62aed6 #94d2e0 #c8eee2 #fdfff4'), red: list('#c01c24 #ee4038 #ff9070')
};

const sx = new Float32Array(N + 1), sy = new Float32Array(N + 1), nx = new Float32Array(N + 1), ny = new Float32Array(N + 1), sw = new Float32Array(N + 1);
let mx = 0, my = 0;
// The line a shape follows, with its half-width along the way
function spine(P, W) {
	const X = P.map((p) => p[0]), Y = P.map((p) => p[1]);
	let len = 0;
	for (let i = 0; i <= N; i++) { sx[i] = at(X, i / N); sy[i] = at(Y, i / N); sw[i] = max(0, at(W, i / N)); if (i) len += hypot(sx[i] - sx[i - 1], sy[i] - sy[i - 1]); }
	for (let i = 0; i <= N; i++) {
		const a = max(0, i - 1), b = min(N, i + 1), dx = sx[b] - sx[a], dy = sy[b] - sy[a], d = hypot(dx, dy) || 1;
		nx[i] = -dy / d; ny[i] = dx / d;
	}
	return len;
}
// The place u along the shape and v across it
function spotAt(u, v) {
	const f = clamp(u, 0, 1) * N, i = min(N - 1, floor(f)), k = f - i, wd = (sw[i] + (sw[i + 1] - sw[i]) * k) * v;
	mx = sx[i] + (sx[i + 1] - sx[i]) * k + (nx[i] + (nx[i + 1] - nx[i]) * k) * wd;
	my = sy[i] + (sy[i + 1] - sy[i]) * k + (ny[i] + (ny[i + 1] - ny[i]) * k) * wd;
}
const bins = [], shine = [];
for (let i = 0; i < TONES * SHADES; i++) bins.push([]);
for (let i = 0; i < LAYERS * 4; i++) shine.push([]);
function trace(g, q, close) { g.beginPath(); for (let i = 0; i < q.length; i += 2) i ? g.lineTo(q[i], q[i + 1]) : g.moveTo(q[0], q[1]); if (close) g.closePath(); }
function strokes(g, b) {
	g.beginPath();
	for (let i = 0; i < b.length; i += 6) { g.moveTo(b[i], b[i + 1]); g.quadraticCurveTo(b[i + 2], b[i + 3], b[i + 4], b[i + 5]); }
	g.stroke();
	b.length = 0;
}
// How a thread in this direction shines on each sheet
function lightUp(x0, y0, cx, cy, x1, y1, gloss) {
	const a = atan2(y1 - y0, x1 - x0);
	for (let k = 0; k < LAYERS; k++) {
		const c = cos(a - (k * 60 + 20) * RAD) ** 2, p = c * c * c * gloss, q = min(3, floor(p * 4 + rnd() * 0.7 - 0.35));
		if (q >= 0 && p > 0.12) shine[k * 4 + max(0, q)].push(x0, y0, cx, cy, x1, y1);
	}
}
function flush(color, wide) {
	for (let k = 0; k < LAYERS; k++) {
		const g = L[k];
		if (!g) { for (let q = 0; q < 4; q++) shine[k * 4 + q].length = 0; continue; }
		g.strokeStyle = color;
		g.lineWidth = wide;
		for (let q = 0; q < 4; q++) if (shine[k * 4 + q].length) { g.globalAlpha = (q + 1) / 4 * flat; strokes(g, shine[k * 4 + q]); }
		g.globalAlpha = 1;
	}
}
// Couched gold: a twisted thread, held down by small stitches
function couch(q, wide, close, color) {
	const t = wide * GOLD_WIDTH / S;
	if (t <= 0) return;
	G.lineJoin = 'round';
	trace(G, q, close);
	G.strokeStyle = goldDark; G.lineWidth = t * 1.9; G.stroke();
	G.strokeStyle = color || gold; G.lineWidth = t * 1.15; G.stroke();
	G.strokeStyle = goldPale; G.lineWidth = t * 0.6; G.setLineDash([2.6 / S, 2.4 / S]); G.stroke(); G.setLineDash([]);
	for (let i = 2; i < q.length; i += 2) lightUp(q[i - 2], q[i - 1], q[i], q[i + 1], q[i], q[i + 1], 1);
	flush(css(tone([rgb(goldHex), WHITE], 0.6)), t * 1.2);
}
function knot(x, y, r, c) {
	const dot = (k, d, f) => { G.fillStyle = f; G.beginPath(); G.arc(x + d, y + d, r * k, 0, 7); G.fill(); };
	dot(1.35, r * 0.3, css(rgb(pal.shadow), 0.45)); dot(1, 0, css(tone(c, 0.3))); dot(0.72, -r * 0.16, css(tone(c, 0.68))); dot(0.34, -r * 0.3, css(tone(c, 1)));
}

/* One embroidered shape along the line P with the half-widths W. o: c colors, m 0 threads along it, 1 across it, 2 from the middle to both edges,
   s slant, t where the colors start and end, tip the shape of its end, g width of the gold edge, h height, part which share of the threads, y how glossy */
function patch(P, W, o) {
	const len = spine(P, W), c = o.c, m = o.m || 0, T = THREAD / S * (o.w || 1), t0 = o.t ? o.t[0] : 0, t1 = o.t ? o.t[1] : 1, tip = o.tip || ONE, high = o.h === undefined ? 1 : o.h;
	let wide = 0;
	for (let i = 0; i <= N; i++) wide = max(wide, sw[i]);
	const q = [], put = (u, v) => { spotAt(u, v); q.push(mx, my); }, steps = len > 150 ? 30 : 12, fine = o.tip ? 14 : 3;
	for (let i = 0; i <= steps; i++) put(i / steps * tip(-1), -1);
	for (let i = 1; i < fine; i++) { const v = i / fine * 2 - 1; put(tip(v), v); }
	for (let i = steps; i >= 0; i--) put(i / steps * tip(1), 1);
	if (!o.part) {
		// The soft shadow it throws, and the padding under the threads
		G.strokeStyle = G.fillStyle = pal.shadow;
		G.lineJoin = 'round';
		G.save();
		G.translate(3.5 * high, 5 * high);
		trace(G, q, 1);
		for (let k = 3; k--;) { G.globalAlpha = (dark ? 0.16 : 0.06) * RELIEF * flat; G.lineWidth = (2 + k * 5) * high; G.stroke(); }
		G.restore();
		trace(G, q, 1);
		G.globalAlpha = flat;
		G.fillStyle = css(mix(tone(c, t0 + (t1 - t0) * 0.35), rgb(dark ? pal.shadow : '#5a3a4a'), dark ? 0.5 : 0.22));
		G.fill();
		for (const g of L) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; trace(g, q, 1); g.fill(); g.globalCompositeOperation = 'source-over'; }
	}
	const gloss = (o.y || 1) * (c === pal.ink ? 0.55 : 1), side = (nx[N >> 1] * 0.55 + ny[N >> 1] * 0.83) > 0 ? 1 : -1;
	let id = 0, total = 1;
	const thread = (u0, v0, u1, v1, hue, lift) => {
		id++;
		if (o.part && (id / total < o.part[0] || id / total >= o.part[1])) { rnd(); rnd(); return; }
		if (m) { u0 *= tip(v0); u1 *= tip(v1); }
		spotAt(u0, v0); const ax = mx, ay = my;
		spotAt((u0 + u1) / 2, (v0 + v1) / 2); const cx = mx, cy = my;
		spotAt(u1, v1);
		const j = (rnd() - 0.5) * LOOSENESS, n = clamp(round((t0 + (t1 - t0) * hue + j * 0.22) * (TONES - 1)), 0, TONES - 1), b = clamp(round(3 + lift * RELIEF * 2.2 + j * 2.4), 0, SHADES - 1);
		bins[n * SHADES + b].push(ax, ay, cx * 2 - (ax + mx) / 2, cy * 2 - (ay + my) / 2, mx, my);
		if (L.length) lightUp(ax, ay, cx, cy, mx, my, gloss * (0.75 + rnd() * 0.35)); else rnd();
		if (o.part) { needle.x = mx; needle.y = my; }
	};
	if (m === 0) {
		const n = max(2, ceil(wide * 2 / T)), step = (o.l || 26) / S / len;
		total = n * (1 / step + 1);
		for (let i = 0; i < n; i++) {
			const v = clamp(-1 + 2 * (i + 0.5 + (rnd() - 0.5) * LOOSENESS) / n, -0.97, 0.97), end = tip(v);
			for (let u = -rnd() * step; u < end;) {
				const a = max(0, u), b = min(end, u + step * (0.75 + rnd() * 0.5)), k = (a + b) / 2, room = sw[min(N, round(k * N))] / wide;
				u = b + 0.001;
				if (rnd() > room * 1.7 + 0.1) { id++; continue; }
				thread(a, v, min(end, b + step * 0.12), v, o.x ? 0.5 - v / 2 : k / end, -v * side * 0.75);
			}
		}
	} else {
		const rows = max(3, ceil(len / T * (m === 2 ? 0.9 : 1))), s = o.s || 0;
		total = rows * (m === 2 ? 2 : 1);
		for (let i = 0; i < rows; i++) {
			const u = (i + 0.5) / rows, wd = sw[round(u * N)], lean = s * wd / len;
			if (m === 2) for (let e = -1; e < 2; e += 2) thread(u, e * 0.02, min(1, u + lean), e, o.r ? rnd() : u, e === side ? -0.9 : 0.55);
			else {
				const parts = max(1, round(wd * 2 * S / 44)), off = parts > 1 ? (rnd() - 0.5) * 0.9 / parts : 0;
				for (let p = 0; p < parts; p++) {
					const a = p ? -1 + 2 * p / parts + off : -1, b = p < parts - 1 ? -1 + 2 * (p + 1) / parts + off : 1;
					thread(u + lean * (a + 1) / 2, a, u + lean * (b + 1) / 2, b, o.v ? 0.5 - 0.5 * cos((u * o.v + 0.3 * (a + b) * (a + b)) * 2 * PI) : u, -(a + b) / 2 * side);
				}
			}
		}
	}
	G.globalAlpha = flat;
	G.lineCap = 'butt';
	G.lineWidth = T * 0.84;
	const dye = c.dye || (c.dye = []);
	for (let i = 0; i < TONES * SHADES; i++) if (bins[i].length) {
		if (!dye[i]) { const b = i % SHADES - 3, k = tone(c, floor(i / SHADES) / (TONES - 1)); dye[i] = css(b < 0 ? mix(k, mix(k, rgb(dark ? '#06082a' : '#7a4a6a'), 0.75), -b * (dark ? 0.27 : 0.17)) : mix(k, WHITE, b * 0.13)); }
		G.strokeStyle = dye[i];
		strokes(G, bins[i]);
	}
	flush(css(mix(tone(c, dark ? 0.66 : 0.8), dark ? [255, 240, 214] : WHITE, dark ? 0.34 : 0.7)), T * 0.9);
	if (!o.part) {
		// Satin is round: the side away from the light falls off
		G.fillStyle = css(rgb(dark ? '#03061c' : '#6a3c50'), (dark ? 0.24 : 0.1) * RELIEF);
		for (const from of [0.5, 0.78]) {
			const e = [];
			for (let i = 0; i <= 10; i++) { const v = side * from; spotAt(i / 10 * tip(v), v); e.push(mx, my); }
			for (let i = 10; i >= 0; i--) { spotAt(i / 10 * tip(side), side); e.push(mx, my); }
			trace(G, e, 1); G.fill();
		}
	}
	G.globalAlpha = flat;
	if (o.g && !o.part) couch(q, o.g, 1);
	G.globalAlpha = 1;
	return q;
}
const ONE = () => 1;
// A patch that starts at x, y and runs in the direction a, bent by b
const bent = (x, y, a, len, b) => { const P = []; for (let i = 0; i < 5; i++) { const k = i / 4; P.push([x, y]); const d = a + b * k; x += cos(d) * len / 4; y += sin(d) * len / 4; } return P; };
const LEAF = [0.02, 0.62, 1, 0.9, 0.55, 0.02], PLUME = [0.35, 0.8, 1, 1, 0.92, 0.62, 0.05], DROP = [0.3, 0.55, 0.85, 1, 0.8, 0.1];
const sizes = (l, k) => l.map((v) => v * k);
function leaf(x, y, a, len, wide, c, b = 0.3, more) {
	patch(bent(x, y, a * RAD, len, b), sizes(LEAF, wide), { c, m: 2, s: 1.3, g: 0.8, h: 0.8, ...more });
	if (!more || !more.part) { const q = []; for (let i = 0; i <= 10; i++) { spotAt(i / 11, 0); q.push(mx, my); } couch(q, 0.7); }
}

// A peony: rings of ruffled petals, deep at the heart and pale at the rim
function peony(x, y, r, c, turn = 0) {
	for (let ring = 0; ring < 4; ring++) {
		const n = [9, 8, 7, 5][ring], len = r * [1, 0.78, 0.56, 0.36][ring], petals = [];
		for (let i = 0; i < n; i++) petals.push((i + (ring % 2) * 0.5 + rnd() * 0.25) / n * 360 + turn);
		petals.sort((a, b) => sin(a * RAD) - sin(b * RAD));
		for (const a of petals) {
			const down = sin(a * RAD), l = len * (0.94 + rnd() * 0.14) * (down > 0 ? 1 - down * 0.24 : 1), f = rnd() * 6, lobes = 5 + rnd() * 3, cx = x + cos(a * RAD) * r * 0.06, cy = y - r * ring * 0.035 + down * r * 0.06;
			patch(bent(cx, cy, a * RAD, l, (rnd() - 0.5) * 0.7), sizes([0.26, 0.62, 0.95, 1.06, 0.86], len * (ring === 3 ? 0.5 : 0.45)),
				{ c, t: [[0, 0.9], [0, 0.84], [0, 0.74], [0.05, 0.9]][ring], tip: (v) => 0.97 - 0.15 * v * v - 0.055 * cos(v * lobes + f), g: 1.1, l: 24 });
		}
	}
	for (let i = 0; i < 16; i++) { const a = i * 2.4, d = r * 0.032 * Math.sqrt(i + 0.4) * 1.3; knot(x + cos(a) * d * 1.25, y - r * 0.1 + sin(a) * d, r * 0.026 + 1, pal.amber); }
}
// A chrysanthemum: many narrow petals that curl inward
function mum(x, y, r, c) {
	for (let ring = 0; ring < 4; ring++) {
		const n = [27, 23, 18, 12][ring], len = r * [1, 0.78, 0.56, 0.34][ring];
		for (let i = 0; i < n; i++) {
			const a = ((i * 5 % n) + ring * 0.5) / n * 360, d = sin(a * RAD);
			patch(bent(x, y - ring * r * 0.03, a * RAD, len * (0.93 + rnd() * 0.12) * (1 - 0.14 * abs(d)), (i % 2 ? 1 : -1) * 0.35 + 0.25), sizes(DROP, r * (0.082 - ring * 0.006)), { c, m: 1, s: 0.9, t: [0.02 + ring * 0.05, 0.86 + ring * 0.05], g: 0.65, h: 0.5 });
		}
	}
	for (let i = 0; i < 7; i++) knot(x + cos(i * 2.4) * r * 0.05 * Math.sqrt(i), y - r * 0.1 + sin(i * 2.4) * r * 0.05 * Math.sqrt(i), r * 0.035, pal.amber);
}
function blossom(x, y, r, c, a0, more) {
	for (let i = 0; i < 5; i++) { const a = (a0 + i * 72) * RAD; patch(bent(x, y, a, r, 0), sizes([0.2, 0.72, 1, 0.94, 0.5], r * 0.56), { c, tip: (v) => 1 - 0.1 * v * v, g: 0.8, l: 12, h: 0.6, ...more }); }
	if (more && more.part) return;
	const many = r > 24 ? 9 : 5;
	for (let i = 0; i < many; i++) { const a = (a0 + i * 360 / many + 20) * RAD, d = r * (i % 2 ? 0.42 : 0.56); if (many > 5) couch([x, y, x + cos(a) * d, y + sin(a) * d], 0.5); knot(x + cos(a) * d, y + sin(a) * d, r * 0.05 + 0.7, pal.amber); }
	knot(x, y, r * 0.1, pal.leaf);
}
const bud = (x, y, r, a, c) => { patch(bent(x, y, a * RAD, r * 1.5, 0.2), sizes(DROP, r * 0.62), { c, g: 0.8, h: 0.6, l: 10 }); patch(bent(x, y, a * RAD, r * 0.7, 0), sizes([0.3, 0.9, 0.4], r * 0.5), { c: pal.bark, m: 1, h: 0.3, g: 0.5 }); };

// A wing: feathers along the arm A, from its tip to the shoulder; D their directions, R their lengths
function wing(A, D, R, flip) {
	const X = A.map((p) => p[0]), Y = A.map((p) => p[1]);
	const row = (n, k, wide, from, c, o) => {
		for (let i = 0; i < n; i++) {
			const t = from + (1 - from) * i / (n - 1), a = at(D, t) * RAD, l = at(R, t) * k;
			patch(bent(at(X, t), at(Y, t), a - flip * 0.1, l, flip * 0.24), sizes(PLUME, wide), { c: c(t), m: 2, s: 1.7, g: 0.75, h: 0.7, ...o });
			const q = []; for (let j = 0; j <= 8; j++) { spotAt(j / 8.6, 0); q.push(mx, my); } couch(q, 0.6);
		}
	};
	row(25, 1, 17.5, 0, (t) => t > 0.47 ? pal.ink : pal.feather, { t: [0.02, 0.9] });
	row(21, 0.56, 15, 0.02, () => pal.feather, { t: [0, 0.95] });
	row(19, 0.37, 13, 0.03, () => pal.feather, { t: [0.05, 1] });
	row(18, 0.2, 11, 0.04, () => pal.feather, { t: [0.1, 1] });
	patch(A, [3, 7, 9, 9, 9], { c: pal.feather, l: 14, g: 1, t: [0.4, 1] });
	row(22, 0.1, 8, 0, () => pal.feather, { t: [0.25, 1] });
}
// Small feathers over a body, in rows from the tail to the breast
function plumage(P, W, c) {
	patch(P, W, { c, g: 1.1, t: [1, 0.3] });
	const marks = [];
	for (let i = 11; i >= 1; i--) for (let j = -3; j <= 3; j++) { const u = i / 12.5, v = (j + (i % 2) * 0.5) / 3.9; if (abs(v) > 0.86) continue; spotAt(u, v); const x = mx, y = my; spotAt(u + 0.06, v); marks.push([x, y, atan2(my - y, mx - x), u]); }
	for (const k of marks) patch(bent(k[0], k[1], k[2], 30, 0), sizes([0.5, 0.95, 1, 0.1], 10.5), { c, m: 2, s: 1, t: [0.1, 1], g: 0.45, h: 0.35 });
}
function head(x, y, a, k, f) {  // f: 1 when it looks right
	const go = (d, e) => [x + (cos(a) * d - sin(a) * e * f) * k, y + (sin(a) * d + cos(a) * e * f) * k];
	patch([go(14, 0), go(44, 2), go(80, 5)], [6.5 * k, 3.6 * k, 0.5], { c: pal.amber, t: [0.1, 0.75], m: 0, g: 0.7, l: 18 });
	patch([go(-20, 5), go(-4, 0), go(20, 1)], [8 * k, 13.5 * k, 5 * k], { c: pal.ink, g: 0.8, l: 12 });
	patch([go(-22, 3), go(-10, 1), go(-1, 2)], [7 * k, 7 * k, 2 * k], { c: pal.feather, h: 0.2, l: 9, t: [0.4, 1] });
	patch([go(-13, -9), go(0, -13), go(15, -6)], [2 * k, 6.5 * k, 2.5 * k], { c: pal.red, m: 1, g: 0.7, h: 0.6, t: [0.2, 1] });
	const e = go(6, -2); knot(e[0], e[1], 3.1 * k, pal.amber); G.fillStyle = '#05060c'; G.beginPath(); G.arc(e[0], e[1], 1.5 * k, 0, 7); G.fill();
}
function neck(P, W, front) {
	patch(P, W, { c: pal.feather, g: 1, t: [0.55, 1], l: 20 });
	// The black throat lies on the front half
	const Q = [], V = [];
	for (let i = 0; i <= 5; i++) { spotAt(0.34 + 0.66 * i / 5, front * 0.3); Q.push([mx, my]); V.push(sw[round((0.34 + 0.66 * i / 5) * N)] * (i ? 0.74 : 0.05)); }
	patch(Q, V, { c: pal.ink, h: 0.2, l: 18, t: [0.2, 0.9] });
}
const leg = (P) => { patch(P, [6.5, 4.8, 4.3, 4.3, 5.8, 4.2, 4, 4], { c: pal.ink, m: 1, s: 0.6, g: 0.7, h: 0.8, t: [0.5, 1] }); };
function plumes(x, y, a0, a1, n, len) { for (let i = 0; i < n; i++) { const t = i / (n - 1), a = a0 + (a1 - a0) * t; patch(bent(x + t * 14, y + t * 10, a * RAD, len * (0.8 + 0.3 * sin(t * 3)), 0.75), sizes(PLUME, 14), { c: pal.ink, m: 2, s: 1.8, g: 0.8, h: 0.8 }); } }

function cranes() {
	// The one that dances
	leg(pt('2150,770 2160,840 2150,905 2140,985 2130,1100'));
	wing(pt('1912,330 1932,388 2010,525 2110,610'), [266, 222, 192, 160, 128, 104], [262, 262, 252, 236, 220, 170], -1);
	wing(pt('2352,318 2330,372 2262,505 2165,605'), [278, 314, 344, 378, 408, 438], [250, 246, 226, 218, 214, 170], 1);
	plumes(2205, 760, 20, 88, 6, 130);
	leg(pt('2190,775 2222,850 2262,900 2226,938 2180,968'));
	neck(pt('2124,640 2092,570 2098,490 2134,420 2128,352 2104,318'), [36, 27, 18, 14, 12, 11], -1);
	plumage(pt('2106,582 2128,660 2170,730 2236,800'), [4, 50, 62, 46, 8], pal.feather);
	head(2096, 306, -142 * RAD, 1.12, -1);
	// The one that looks up at it
	leg(pt('1880,985 1876,1060 1884,1110 1878,1230'));
	leg(pt('1920,990 1930,1060 1922,1110 1928,1230'));
	plumes(1948, 925, 8, 66, 8, 142);
	neck(pt('1846,915 1796,872 1772,800 1800,730 1812,690 1826,664'), [34, 26, 17, 13, 12, 11], -1);
	plumage(pt('1806,866 1846,926 1910,965 2000,985'), [4, 50, 62, 42, 8], pal.feather);
	head(1836, 654, -24 * RAD, 1.05, 1);
}

function bird(x, y, k, f, a, c, belly) {
	const go = (d, e) => [x + (cos(a) * d - sin(a) * e) * k * f, y + (sin(a) * d + cos(a) * e) * k], dir = (d) => f > 0 ? (a / RAD + d) : 180 - (a / RAD + d);
	const plume = (d, e, t, l, wd, col, r) => { const p = go(d, e); patch(bent(p[0], p[1], dir(t) * RAD, l * k, 0.1 * f), sizes(PLUME, wd * k), { c: col, m: 2, s: 1.6, g: 0.6, h: 0.5, t: r || [0, 0.9] }); };
	for (let i = 0; i < 4; i++) plume(-26, 2 + i * 2, 170 + i * 7, 62 - i * 5, 5.5, i % 2 ? pal.ink : c);
	for (const d of [-4, 8]) { const p = go(d, 20), q = go(d + 3, 36); couch([p[0], p[1], q[0], q[1]], 1.3); }
	patch([go(-34, -2), go(-14, 2), go(12, 0), go(30, -14)], sizes([4, 17, 22, 19, 12], k), { c, g: 1, l: 14, t: [0, 0.85] });
	patch([go(-20, 10), go(0, 13), go(18, 6), go(30, -6)], sizes([2, 9, 12, 8, 3], k), { c: belly, h: 0.2, l: 12, t: [0.1, 1] });
	patch([go(18, -22), go(30, -24), go(44, -20)], sizes([8, 15, 7], k), { c, g: 0.8, h: 0.4, l: 11, t: [0.2, 0.9] });
	patch([go(24, -17), go(33, -16), go(42, -16)], sizes([2, 6, 3], k), { c: pal.feather, h: 0.1, l: 8 });
	patch([go(43, -21), go(50, -19), go(58, -16)], sizes([4.4, 3, 0.3], k), { c: pal.amber, m: 1, g: 0.6, h: 0.4, t: [0, 0.7] });
	for (let i = 0; i < 5; i++) plume(6 - i * 3, -8 + i * 3.4, 176 - i * 9, 46 - i * 5, 6, i < 2 ? pal.ink : c, [0.05, 1]);
	const e = go(35, -25); knot(e[0], e[1], 3.1 * k, pal.amber); G.fillStyle = '#05060c'; G.beginPath(); G.arc(e[0], e[1], 1.9 * k, 0, 7); G.fill();
}

function garden() {
	// Bamboo, behind the rock
	const cane = (x, y0, y1, lean, wd, c) => {
		const n = round((y0 - y1) / 112);
		for (let i = 0; i < n; i++) { const t = i / n, a = x + lean * t * t, b = x + lean * ((i + 1) / n) ** 2, y = y0 + (y1 - y0) * t, z = y0 + (y1 - y0) * (i + 1) / n + 5; patch([[a, y], [(a + b) / 2, (y + z) / 2], [b, z]], sizes([1.15, 0.9, 0.88, 0.95, 1.2], wd * (1 - t * 0.35)), { c, m: 1, t: [0.15, 0.85], g: 0.9 }); }
	};
	const spray = (x, y, a, k, c) => { for (const d of [[0, 1], [-34, 0.8], [30, 0.86], [62, 0.6]]) leaf(x, y, a + d[0], 105 * k * d[1], 10.5 * k, c, 0.25); };
	cane(92, 1180, 90, 46, 11, pal.jade); cane(196, 1180, 250, -34, 9, pal.leaf); cane(52, 1180, 560, 18, 7, pal.leaf);
	spray(138, 130, 30, 1.1, pal.jade); spray(122, 240, 118, 1, pal.leaf); spray(168, 330, 20, 1, pal.leaf); spray(110, 420, 60, 1.05, pal.jade); spray(172, 520, 130, 0.9, pal.jade); spray(70, 640, 70, 0.9, pal.leaf); spray(186, 660, 36, 1, pal.leaf);
	// The plum tree
	const bark = (P, W) => patch(P, W, { c: pal.bark, g: 1.1, l: 30, t: [0, 1] });
	const twig = (P, wd) => patch(P, [wd, wd * 0.7, wd * 0.3], { c: pal.bark, m: 0, g: 0.8, h: 0.7, t: [0.3, 1] });
	twig(pt('560,556 600,640 690,690'), 6); twig(pt('420,440 330,380 300,290'), 7); twig(pt('520,330 560,230 640,170'), 6); twig(pt('710,486 790,530 834,594'), 5); twig(pt('360,560 280,590 250,660'), 6); twig(pt('680,262 760,290 812,282'), 4);
	bark(pt('410,700 350,590 372,470 470,362 590,290 730,232'), [25, 21, 17, 13, 9, 3]);
	bark(pt('420,1230 456,1060 396,920 452,800 420,690 520,580 670,500 780,440 842,362'), [48, 40, 33, 31, 28, 20, 13, 8, 3]);
	const F = pt('690,690,30,1 610,632,26,0 300,292,32,0 336,372,27,1 640,170,31,1 572,218,26,0 832,592,30,0 792,524,27,1 252,660,31,1 286,588,25,0 812,284,27,1 742,222,33,0 470,350,36,0 388,452,29,1 842,356,32,0 788,432,35,1 520,572,37,0 452,650,29,1 430,800,35,1 470,950,31,0 352,545,31,0 706,440,26,0 396,890,25,0');
	for (const [x, y, a] of pt('660,712,60 310,262,-70 668,150,-30 856,618,50 236,690,110 840,270,-20 866,328,-50 762,206,-50 420,410,-100 748,462,70 600,268,-90 500,930,10')) bud(x, y, 15, a, pal.rose);
	for (const [x, y, r, k] of F) blossom(x, y, r * 1.08, k ? pal.rose : pal.blush, rnd() * 72, { t: k ? [0, 0.84] : [0, 0.94] });
	bird(628, 462, 1.2, 1, 0.12, pal.sky, pal.coral);
	bird(612, 246, 0.95, -1, 0.2, pal.amber, pal.blush);
	// The garden rock
	const stone = (P, W, t) => patch(P, W, { c: pal.rock, m: 1, s: 0.5, v: 2.6, g: 1.5, t });
	stone(pt('120,1260 88,1130 112,1030 104,950 130,890'), [66, 58, 40, 44, 33, 22, 3], [0, 0.95]);
	stone(pt('300,1260 322,1120 290,1030 318,940 300,880'), [70, 62, 44, 46, 33, 20, 3], [0, 0.9]);
	stone(pt('208,1260 196,1100 222,970 186,860 214,770'), [78, 74, 50, 58, 46, 30, 3], [0, 1]);
	stone(pt('378,1270 392,1190 376,1130 388,1080'), [46, 44, 36, 22, 3], [0.05, 0.9]);
	stone(pt('150,1280 140,1210 158,1150 148,1100'), [60, 52, 40, 24, 3], [0.05, 1]);
	for (const [x, y, a, b] of [[206, 1000, 13, 30], [200, 868, 10, 20], [306, 1060, 11, 24], [102, 1066, 9, 22]]) patch([[x, y - b], [x + 5, y], [x - 2, y + b]], [3, a, a, 3], { c: pal.ink, m: 1, g: 1.2, h: 0, t: [0, 0.6] });
}
const bush = (x, y, l) => { for (const [a, n, k] of l) for (const d of [-32, 30, 0]) leaf(x + cos(a * RAD) * n * 0.45, y + sin(a * RAD) * n * 0.45, a + d, n * (d ? 0.72 : 1), n * 0.17, k ? pal.jade : pal.leaf, 0.3); };
function flowers() {
	bush(560, 1120, [[200, 150, 0], [-120, 150, 1], [-60, 140, 0], [-15, 170, 1]]);
	mum(700, 1150, 76, pal.amber);
	peony(560, 1110, 112, pal.coral, 20);
}
function flowersRight() {
	bush(2330, 1030, pt('170,190,1 -135,200,0 -95,180,1 -50,200,0 -10,190,1 215,210,0'));
	bush(2080, 1140, [[190, 150, 1], [-130, 140, 0], [-60, 130, 1]]);
	bush(1760, 1160, [[200, 130, 0], [-130, 120, 1], [-40, 130, 0]]);
	peony(2476, 850, 92, pal.violet, 10);
	mum(2470, 1140, 104, pal.amber);
	peony(2090, 1130, 100, pal.blush, 33);
	peony(2300, 1030, 158, pal.big, 5);
	mum(1752, 1150, 80, pal.violet);
}

// The sea: scales of thread in bands, higher at the sides, and waves that break
function sea(wide, top, j0, j1) {
	const r = 47;
	for (let j = j0; j < j1; j++) for (let i = -1; i < wide / (r * 2) + 1; i++) {
		const x = (i + (j % 2) * 0.5) * r * 2, side = abs(x / wide - 0.5) * 2, y = top + j * r * 0.52 + r - 46 * smooth(0.35, 1, side) + 12 * sin(x * 0.011);
		for (let b = 0; b < 4; b++) {
			const out = r * (1 - b * 0.25), mid = out - r * 0.125, P = [];
			for (let k = 0; k <= 8; k++) { const a = (180 + 180 * k / 8) * RAD; P.push([x + cos(a) * mid, y + sin(a) * mid]); }
			patch(P, [r * 0.13, r * 0.13], { c: pal.wave, m: 1, s: 0.3, t: [[0.74, 0.9], [0.46, 0.58], [0.24, 0.34], [0.04, 0.14]][b], h: b ? 0 : 0.7, g: b ? 0 : 1, y: 0.9 });
		}
	}
}
function breaker(x, y, k, f) {
	const way = pt('-230,110 -150,52 -84,-24 -18,-78 50,-76 84,-30 68,12 34,12 32,-14'), outer = way.map(([a, b]) => [x + a * k * f, y + b * k]);
	// Fingers of foam along the crest
	spine(outer, [1, 1]);
	const foam = [];
	for (let i = 0; i < 10; i++) { spotAt(0.3 + i * 0.045, 0); const a = mx, b = my; spotAt(0.3 + i * 0.045, -f); foam.push([a, b, atan2(my - b, mx - a)]); }
	foam.forEach(([a, b, d], i) => patch(bent(a, b, d, (44 + i % 3 * 12) * k, f * 1.2), sizes([0.7, 0.8, 1, 0.6], 10 * k), { c: pal.feather, g: 0.9, h: 0.6, l: 10, t: [0.3, 1], tip: (v) => 1 - 0.3 * v * v }));
	for (let b = 0; b < 4; b++) patch(way.map(([a, c]) => [x + (44 + (a - 44) * (1 - b * 0.2) - b * 6) * k * f, y + (-16 + (c + 16) * (1 - b * 0.2) + b * 4) * k]), sizes([13, 12, 10, 9, 8, 6.5, 5, 3.5, 1.5], k * (1 - b * 0.08)), { c: pal.wave, m: 1, s: 0.7, t: [0.9 - b * 0.24, 1 - b * 0.24], g: 1, h: 0.5 });
}
// A cloud: satin in soft blue under scrolls of couched gold
function cloud(x, y, k, f) {
	const line = (fn, n, wd) => { const q = []; for (let i = 0; i <= n; i++) { const p = fn(i / n); q.push(x + p[0] * k * f, y + p[1] * k); } couch(q, wd); };
	const puff = (P, W, t) => patch(P.map((p) => [x + p[0] * k * f, y + p[1] * k]), sizes(W, k), { c: pal.sky, t, x: 1, g: 1.1, l: 30, h: 0.6 });
	puff(pt('-176,46 -96,24 0,36 90,26 150,42 222,16'), [1, 7, 13, 11, 7, 1], [0.1, 0.9]);
	puff(pt('-70,52 20,62 104,47 190,60 266,38'), [1, 7, 9, 6, 1], [0, 0.8]);
	for (const [cx, cy, r, turns, a0] of [[-52, 6, 27, 1.4, 90], [54, 4, 29, 1.4, 80], [0, -14, 39, 1.6, 100]]) {
		puff([[cx - r, cy], [cx, cy], [cx + r, cy]], [0, r * 0.8, r, r * 0.8, 0], [0.1, 1]);
		for (let e = 0; e < 2; e++) line((t) => { const a = (a0 + 360 * turns * t) * RAD, d = (r - 3 - e * 3.6) * (1 - t * 0.88); return [cx + cos(a) * d, cy + sin(a) * d]; }, 40, 1.1);
	}
}

/* ── What moves: butterflies, the needle and its vine ── */
const FLIES = pt('596,806,-24,1.05,0 716,598,28,0.72,1 300,812,30,0.8,2 2030,812,-30,0.95,1 2356,742,24,0.85,0');
function butterfly(c, c2) {
	const s = sheetOf(96 * S * dpr, 130 * S * dpr), one = (a, len, wd) => {
		patch(bent(4, 60, a * RAD, len, a < 0 ? -0.25 : 0.3), sizes([0.14, 0.5, 0.9, 1.05, 0.8], wd), { c: pal.ink, m: 0, g: 1, h: 0.8, l: 14, t: [0.1, 0.8], tip: (v) => 0.98 - 0.16 * v * v - 0.04 * cos(v * 9) });
		patch(bent(6, 60, a * RAD, len * 0.78, a < 0 ? -0.25 : 0.3), sizes([0.1, 0.45, 0.85, 0.95, 0.7], wd * 0.84), { c, m: 0, g: 0.7, h: 0.1, l: 13, t: [0.1, 1], tip: (v) => 0.96 - 0.16 * v * v });
		patch(bent(4 + cos(a * RAD) * len * 0.36, 60 + sin(a * RAD) * len * 0.36, a * RAD, len * 0.24, 0), sizes(DROP, wd * 0.34), { c: c2, g: 0.7, h: 0.1, l: 8 });
		for (let i = -2; i < 3; i++) { const d = (a + i * 15 - (a < 0 ? 7 : -8)) * RAD; knot(4 + cos(d) * len * 0.89, 60 + sin(d) * len * 0.89, 1.9, pal.feather); }
	};
	G = s.getContext('2d'); G.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
	one(40, 54, 23); one(-42, 74, 26);
	return s;
}
function fliesBody() {
	const s = sheetOf(60 * S * dpr, 130 * S * dpr);
	G = s.getContext('2d'); G.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
	couch([29, 44, 24, 28, 14, 16], 0.8); couch([31, 44, 36, 28, 46, 16], 0.8); knot(14, 16, 1.8, pal.amber); knot(46, 16, 1.8, pal.amber);
	patch(pt('30,40 30,58 30,92'), [4, 5.4, 4.6, 1.5], { c: pal.ink, m: 1, g: 0.9, t: [0.5, 1], h: 0.6 });
	return s;
}

const VINES = [pt('640,1020 764,962 744,870 800,806 872,786 868,700'), pt('2392,800 2352,742 2402,690 2476,716 2532,668 2494,604 2536,546')];
// Where leaves and blossoms will sit along each vine
function plan() {
	vines = VINES.map((P) => {
		const len = spine(P, [1, 1]), n = round(len / 32), v = [];
		for (let i = 1; i <= n; i++) {
			const u = i / n, e = i % 2 ? 1 : -1; spotAt(u, 0); const x = mx, y = my; spotAt(u, e); const a = atan2(my - y, mx - x) / RAD, stem = [];
			for (let j = 0; j <= 6; j++) { spotAt((i - 1 + j / 6) / n, 0); stem.push(mx, my); }
			v.push({ x, y, a: a - e * 38, e, stem, kind: i % 3 === 0 || i === n ? 1 : 0, seed: 77 + i * 991 });
		}
		return v;
	});
}
const order = () => w > 1900 ? [0, 1] : [1];
function sewItem(v, part) {
	G = sewnCtx; L = []; flat = 1;
	G.setTransform(S * dpr, 0, 0, S * dpr, v.right ? (w - 2560 * S) * dpr : 0, oy * S * dpr);
	seed = v.seed;
	const o = part ? { part } : {};
	if (v.kind) { const k = v.a * RAD; blossom(v.x + cos(k) * 19, v.y + sin(k) * 19, 21, v.e > 0 ? pal.coral : pal.blush, v.a, o); }
	else leaf(v.x, v.y, v.a, 52, 12, v.e > 0 ? pal.leaf : pal.jade, 0.35 * v.e, { part });
}
function clearSewn() { sewnCtx.setTransform(1, 0, 0, 1, 0, 0); sewnCtx.clearRect(0, 0, sewn.width, sewn.height); vine = item = sew = 0; rest = -1; }
function stitch(dt) {
	const o = order();
	if (vine >= o.length) return false;
	const v = vines[o[vine]][item], was = sew;
	v.right = o[vine] === 1;
	sew = min(1, sew + dt * want);
	if (!was) { sewItem(v, [2, 3]); couch(v.stem, 1.5); }
	sewItem(v, [was, sew]);
	if (sew >= 1) { sewItem(v); sew = 0; item++; if (item >= vines[o[vine]].length) { item = 0; vine++; } }
	return true;
}

// A gradient that swells and falls softly n times, in the color c up to the strength a
const swell = (f, c, a, n, turn = 0) => { for (let i = 0; i <= 10; i++) f.addColorStop(i / 10, css(c, (a * (0.5 - 0.5 * cos((i / 10 * n + turn) * PI))).toFixed(3))); return f; };
const sheetOf = (a, b) => { const c = new OffscreenCanvas(max(1, round(a)), max(1, round(b))); return c; };
// How calm it must be at x: full behind the text, nothing at the sides
function calmAt(x) {
	const big = smooth(1750, 2350, w), k = x / w, l = (a, b) => a + (b - a) * big;
	const side = k < 0.5 ? smooth(l(0.03, 0.31), l(0.17, 0.38), k) : 1 - smooth(l(0.68, 0.62), l(0.92, 0.69), k);
	return min(1, (CALM_CHAT ? TEXT_CALM : 0) * l(1.1, 1)) * max(side, 0.86 * (1 - smooth(600, 900, w)));
}
let goldHex = COLOR_GOLD;
function build() {
	if (!ctx || !w || !h) return;
	const c = FOLLOW_THEME && theme && theme.colors;
	pal = dark ? DARK : LIGHT;
	goldHex = c ? c.accent : COLOR_GOLD;
	const au = rgb(goldHex), pe = rgb(c ? c.accent2 : COLOR_PEONY);
	gold = css(au); goldPale = css(mix(au, [255, 250, 220], dark ? 0.62 : 0.55)); goldDark = css(mix(au, [50, 18, 10], dark ? 0.72 : 0.5));
	pal.big = [mix(pe, rgb(dark ? '#4a0030' : '#a0103c'), 0.7), mix(pe, rgb(dark ? '#6a0030' : '#c02048'), 0.25), pe, mix(pe, rgb('#ffe0c8'), 0.5), rgb('#fff0e2')];
	S = max(min(h / 1300, w / 2000), 0.42);
	oy = h / S - 1300;
	seed = 20261;
	const pw = canvas.width, ph = canvas.height, k = dpr;
	base = sheetOf(pw, ph); G = base.getContext('2d');
	sheets = []; L = [];
	for (let i = 0; i < LAYERS; i++) { sheets.push(sheetOf(pw, ph)); L.push(sheets[i].getContext('2d')); }
	ground(k);
	const cloth = G, art = sheetOf(pw, ph); G = art.getContext('2d');
	const all = [G, ...L], to = (x, y) => all.forEach((g) => g.setTransform(S * k, 0, 0, S * k, x * k, y * k));
	flat = 1;
	to(0, 0);
	const W = w / S;
	for (const [x, y, z, f] of W > 1500 ? [[0.158, 128, 0.95, 1], [0.312, 84, 0.66, -1], [0.838, 118, 1.05, 1]] : []) cloud(W * x, y, z, f);
	to(0, oy * S); if (W > 1300) { garden(); flowers(); }
	to(w - 2560 * S, oy * S); cranes(); flowersRight();
	to(0, oy * S);
	sea(W, 1204, 0, 2);
	breaker(290, 1196, 1.2, 1); breaker(W - 575, 1204, 0.95, -1); breaker(W - 110, 1190, 1, -1);
	sea(W, 1204, 2, 5);
	// The cloth comes through behind the text, more and more toward the middle
	const fade = (g, color, a) => { const f = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 40; i++) f.addColorStop(i / 40, css(color, (calmAt(i / 40 * w) * a).toFixed(3))); return f; };
	all.forEach((g) => g.setTransform(k, 0, 0, k, 0, 0));
	for (const g of all) {
		g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade(g, WHITE, 1); g.fillRect(0, 0, w, h);
		// The sea sinks into the cloth at the very bottom, where the line under the message box is
		const f = g.createLinearGradient(0, h - 84, 0, h - 30); f.addColorStop(0, css(WHITE, 0)); f.addColorStop(1, css(WHITE, 0.74)); g.fillStyle = f; g.fillRect(0, h - 84, w, 84);
		 g.globalCompositeOperation = 'source-over'; }
	cloth.setTransform(1, 0, 0, 1, 0, 0); cloth.drawImage(art, 0, 0);
	L = [];
	flies = [butterfly(pal.amber, pal.coral), butterfly(pal.sky, pal.blush), butterfly(pal.coral, pal.amber), fliesBody()];
	sewn = sheetOf(pw, ph); sewnCtx = sewn.getContext('2d');
	plan(); clearSewn();
	tmp = sheetOf(pw, ph); tctx = tmp.getContext('2d');
	spot = sheetOf(128, 128); let g = spot.getContext('2d');
	g.fillStyle = swell(g.createRadialGradient(64, 64, 0, 64, 64, 64), WHITE, 1, 1, 1); g.fillRect(0, 0, 128, 128);
	beam = sheetOf(128, 1); g = beam.getContext('2d');
	g.fillStyle = swell(g.createLinearGradient(0, 0, 128, 0), WHITE, 1, 2); g.fillRect(0, 0, 128, 1);
}

// The silk: a wide fall of color, soft folds and its weave
function ground(k) {
	G.setTransform(k, 0, 0, k, 0, 0);
	let f = G.createLinearGradient(0, 0, w, h);
	pal.silk.forEach((c, i) => f.addColorStop(i / 3, css(c)));
	G.fillStyle = f; G.fillRect(0, 0, w, h);
	for (let i = 0; i < 9; i++) {
		const x = (i + 0.2 + rnd() * 0.5) / 8 * w * 1.2 - w * 0.1, wd = w * (0.05 + rnd() * 0.07), up = i % 2, c = up ? (dark ? [70, 130, 190] : [255, 253, 244]) : rgb(pal.low);
		G.fillStyle = swell(G.createLinearGradient(x - wd, 0, x + wd, wd * 0.5), c, dark ? (up ? 0.13 : 0.3) : (up ? 0.3 : 0.34), 2); G.fillRect(0, 0, w, h);
	}
	f = G.createRadialGradient(w / 2, h * 0.45, h * 0.4, w / 2, h * 0.5, w * 0.68);
	f.addColorStop(0, css(rgb(pal.low), 0)); f.addColorStop(1, css(rgb(pal.low), dark ? 0.6 : 0.55));
	G.fillStyle = f; G.fillRect(0, 0, w, h);
	const t = sheetOf(96, 96), g = t.getContext('2d');
	for (let y = 0; y < 96; y += 2) for (let x = 0; x < 96; x += 2) {
		const a = (x + y) % 4 ? 1 : 0;
		g.fillStyle = a ? css(WHITE, (0.05 + rnd() * 0.06) * (dark ? 0.7 : 2.4)) : css(rgb(pal.shadow), (0.07 + rnd() * 0.07) * (dark ? 1.5 : 0.7));
		g.fillRect(x, y, a ? 2 : 1, a ? 1 : 2);
	}
	G.globalAlpha = WEAVE; G.fillStyle = G.createPattern(t, 'repeat'); G.fillRect(0, 0, w, h); G.globalAlpha = 1;
	// A pattern woven into it, tone on tone, that shows when the light passes
	const keep = [G, L], tiles = [0, 1, 2, 3].map(() => sheetOf(300, 260).getContext('2d')), c = [tone(pal.silk, 0.2), mix(tone(pal.silk, 0.2), dark ? [120, 180, 220] : rgb(pal.low), 0.5)];
	G = tiles[0]; L = tiles.slice(1);
	for (const [x, y] of [[75, 65], [225, 195]]) for (let i = 0; i < 12; i++) { const a = i * 30 * RAD, long = i % 3 === 0; patch(bent(x + cos(a) * 12, y + sin(a) * 12, a, long ? 54 : 34, long ? 0.9 : 0.2), sizes(DROP, long ? 9 : 8), { c, m: i % 2, h: 0 }); }
	[G, L] = keep;
	[G, ...L].forEach((g, i) => { g.globalAlpha = WEAVE * (i ? (dark ? 0.2 : 0.5) : (dark ? 0.16 : 0.22)); g.fillStyle = g.createPattern(tiles[i].canvas, 'repeat'); g.fillRect(0, 0, w * k, h * k); g.globalAlpha = 1; });
}

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!base || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.15 : 1)) % 100000;
	const active = state !== 'idle' && !reduced, writing = active && state === 'writing';
	flap += ((active && !writing ? 1 : 0) - flap) * min(1, dt * 1.6);
	if (finale >= 0 && (finale += dt / 4) > 1) finale = -1;
	sway -= dt;
	if (sway <= 0) { sway = 35 + 45 * Math.random(); if (!reduced) swayAt = 0; }
	if (swayAt <= 1) swayAt += dt / 9;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.globalAlpha = 1;
	ctx.drawImage(base, 0, 0);
	const W = canvas.width, H = canvas.height, r = W * 0.27 * SHEEN_SIZE;
	for (let k = 0; k < LAYERS; k++) {
		const g = tctx;
		g.globalCompositeOperation = 'copy'; g.globalAlpha = 1;
		g.drawImage(spot, (0.5 + 0.55 * sin(time * 0.083 + k * 2.1)) * W - r, (0.5 + 0.4 * sin(time * 0.061 + k * 1.3)) * H - r, r * 2, r * 2);
		g.globalCompositeOperation = 'source-over';
		g.globalAlpha = 0.7; g.drawImage(spot, (0.5 - 0.5 * sin(time * 0.067 + k * 1.7 + 1)) * W - r, H * 0.6 - r * 0.9, r * 2, r * 1.8);
		g.globalAlpha = 0.1; g.fillRect(0, 0, W, H);
		if (finale >= 0 || swayAt <= 1) {  // a fold of light that runs over the cloth
			const p = finale >= 0 ? finale : 1 - swayAt, wide = W * (finale >= 0 ? 0.3 : 0.4);
			g.setTransform(1, 0, -0.35, 1, 0, 0);
			g.globalAlpha = finale >= 0 ? 0.85 : 0.5; g.drawImage(beam, -wide + p * (W + wide + H * 0.35), 0, wide, H);
			g.setTransform(1, 0, 0, 1, 0, 0);
			if (finale > 0.45) { g.globalAlpha = 0.7 * sin((finale - 0.45) / 0.55 * PI); const q = 420 * S * dpr; g.drawImage(spot, W - 620 * S * dpr - q, (400 + oy) * S * dpr - q, q * 2, q * 2); }
		}
		g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.drawImage(sheets[k], 0, 0);
		if (dark) ctx.globalCompositeOperation = 'lighter';
		ctx.globalAlpha = min(1, SHEEN * (dark ? 0.52 : 0.8) * (finale > 0 ? 1 + 0.12 * sin(finale * PI) : 1));
		ctx.drawImage(tmp, 0, 0);
	}
	ctx.globalCompositeOperation = 'source-over';
	// The vine: new stitches, later they fade for the next time
	let sewing = false;
	if (writing && NEEDLE) { if (rest >= 0) clearSewn(); sewing = stitch(dt); want = max(0.5, want - dt * 0.5); }
	if (rest >= 0 && (rest += dt) > NEW_STITCHES + 5) clearSewn();
	if (vine || item || sew) { ctx.globalAlpha = rest > NEW_STITCHES ? max(0, 1 - (rest - NEW_STITCHES) / 5) : 1; ctx.drawImage(sewn, 0, 0); }
	drawFlies();
	needle.a += ((sewing ? 1 : 0) - needle.a) * min(1, dt * 4);
	if (needle.a > 0.02) drawNeedle(dt);
	ctx.globalAlpha = 1;
}
function drawFlies() {
	const k = S * dpr;
	for (let i = 0; i < min(BUTTERFLIES, FLIES.length); i++) {
		const f = FLIES[i], right = f[0] > 1280;
		if (!right && w / S < 1300) continue;
		const x = (f[0] + (right ? w / S - 2560 : 0)) * k, y = (f[1] + oy) * k, a = f[2] * RAD, z = f[3];
		// Mostly still; now and then one opens and closes its wings on its own
		const own = reduced ? 0 : smooth(0.93, 1, sin(time * 0.21 + i * 1.9)), beat = 0.5 - 0.5 * cos(time * (2.6 + i * 0.34) + i * 2);
		const open = 1 - 0.74 * beat * max(flap, own), ca = cos(a) * z, sa = sin(a) * z;
		ctx.globalAlpha = 1 - calmAt(x / dpr);
		for (let e = -1; e < 2; e += 2) { ctx.setTransform(ca * e * open, sa * e * open, -sa, ca, x, y); ctx.drawImage(flies[f[4]], -2 * k, -60 * k); }
		ctx.setTransform(ca, sa, -sa, ca, x, y); ctx.drawImage(flies[3], -30 * k, -60 * k);
	}
	ctx.setTransform(1, 0, 0, 1, 0, 0);
}
// The needle dips through the cloth at the newest stitch and pulls its gold thread along
let atX = 0, atY = 0;
function drawNeedle(dt) {
	const o = order(), v = vines[o[min(vine, o.length - 1)]][item] || vines[o[0]][0], k = S * dpr, shift = v.right || o[0] ? w / S - 2560 : 0, e = min(1, dt * 9), f = shift || v.right ? -1 : 1;
	if (!atX || needle.a < 0.1) { atX = needle.x; atY = needle.y; }
	atX += (needle.x - atX) * e; atY += (needle.y - atY) * e;
	const dip = abs(sin(time * 5.5)) * 18, ex = atX + (84 + dip * 0.8) * f, ey = atY - 80 - dip;
	ctx.setTransform(k, 0, 0, k, shift * k, oy * k);
	ctx.globalAlpha = needle.a; ctx.lineCap = 'round';
	ctx.strokeStyle = gold; ctx.lineWidth = 2.4;
	ctx.beginPath(); ctx.moveTo(ex - 3 * f, ey + 3); ctx.bezierCurveTo(ex + 46 * f, ey - 26, ex + 44 * f, atY + 24 + dip, v.x, v.y); ctx.stroke();
	ctx.beginPath(); ctx.moveTo(atX + dip * 0.8 * f, atY - dip); ctx.lineTo(ex, ey);
	ctx.strokeStyle = '#2a3350'; ctx.lineWidth = 6.6; ctx.stroke();
	ctx.strokeStyle = '#c9d6e8'; ctx.lineWidth = 4.4; ctx.stroke();
	ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
	ctx.strokeStyle = '#2a3350'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(ex - 11 * f, ey + 11); ctx.lineTo(ex - 2 * f, ey + 2); ctx.stroke();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function follow(d) {
	state = d.state;
	if (d.state === 'writing') want = min(1.4, max(want, 0.5) + d.chars / 400);
	if (d.state === 'idle') { if (d.ended === 'done' && !reduced) finale = 0; if (vine || item || sew) rest = 0; }
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas; ctx = canvas.getContext('2d');
			w = d.width; h = d.height; dpr = min(1.5, d.dpr || 1);
			reduced = !!d.reducedMotion; theme = d.theme || null; dark = !theme || theme.dark !== false;
			size();
			requestAnimationFrame(frame);
			break;
		case 'resize': w = d.width; h = d.height; dpr = min(1.5, d.dpr || 1); if (ctx) size(); break;
		case 'theme': theme = d; dark = d.dark !== false; build(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'activity': follow(d); break;
	}
};
