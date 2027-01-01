/**
 * Title: Peacock Glass
 * Description: A leaded glass window in the Art Nouveau spirit: a peacock in front of a low moon, its tail along the water, irises, water lilies, wisteria and a dragonfly. The light behind it wanders from piece to piece. The dragonfly's wings shimmer while the AI thinks, light runs along the tail while it writes, and the whole tail glows once when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // how fast the light behind the glass wanders (0-3)
const WANDER       = 0.8;   // how much the pieces brighten and dim (0-1)
const LEAD         = 1;     // width of the lead lines (0.5-2)
const STREAKS      = 0.8;   // how streaky and rippled the glass is (0-1)
const COLOR_SHIFT  = 0.6;   // how much each piece differs from its neighbor (0-1)
const BEVEL        = 0.8;   // how bright the edges of the glass catch the light (0-1)
const BUBBLES      = 0.35;  // share of the larger pieces with small bubbles (0-1)
const WISTERIA     = 1;     // length of the hanging flowers (0.4-1.5)
const TAIL_LIGHT   = 0.9;   // strength of the light that runs along the tail (0-1)
const SHIMMER      = 0.9;   // strength of the shimmer on the dragonfly's wings (0-1)
const GLEAM_EVERY  = 45;    // average seconds between gleams on their own; 0 for none (0-300)
const TEXT_CALM    = 1;     // how smoky, or milky, the glass is behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the moon, the flowers and the bird from the theme's accents
const COLOR_MOON   = '#ffb640';  // the moon
const COLOR_FLOWER = '#b57bf0';  // the flowers
const COLOR_BIRD   = '#1fb6c9';  // the bird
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
const GROUPS = 6, TILE = 256, GCO = 'globalCompositeOperation';
let canvas, ctx, w = 0, h = 0, dpr = 1, u = 1, W = 0, H = 0, ox = 0, oy = 0, fx = 1;
let reduced = false, theme = null, dark = true, last = 0, held = 0, time = 0, run = 0, state = 'idle', think = 0, write = 0, finale = -1, gleam = 20, gleamAt = -1, gleamKind = 0;
let inner, glass, lead, lights = [], tiles = [], eyes = [], eyeLight, wings = [], fly, spot, pal, seed = 1, hush = 1;
const tap = { x: 0, y: 0, a: 0 };

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c, a = 1) => `rgba(${round(c[0])},${round(c[1])},${round(c[2])},${a})`;
const list = (s) => s.split(' ').map(rgb);
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// A place between the entries of a list, of colors or of numbers
const from = (l, t) => { const f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)); return l[i].length ? mix(l[i], l[i + 1], f - i) : l[i] + (l[i + 1] - l[i]) * smooth(0, 1, f - i); };
const WHITE = [255, 255, 255];

const DARK = {
	lead: '#0a0b12', shine: '#6f7f96', calm: rgb('#141d30'), deep: rgb('#04081a'),
	sky: list('#ffb347 #f5853c #d84c58 #a83a86 #6a38a4 #3a42ae #1c52a4 #12639a #0f6a86'),
	hills: list('#3d3f8e #27336e #173a5c'), water: list('#3c6fa8 #1f6e93 #15587c #113f68 #0e2c52'),
	blue: list('#123a9c #1a5fd0 #1491d6 #12b0b4 #0c8a76 #0a5c56'), green: list('#0d6b4e #17935a #5aa83c #b8b13a'),
	gold: rgb('#f6b536'), rust: list('#8c3a20 #c2622a #e59a3e'), cream: rgb('#ffe9b8'), navy: rgb('#1a1f86'),
	leaf: list('#0f5a44 #1f8650 #58a84a #a6bd4c'), bark: list('#4a2a3c #6e3f3c #94603f'),
	violet: list('#4a2aa0 #7442cc #a668ea #d9a4fb'), iris: list('#3a2fb4 #6a45d8 #a274f2 #e0b8ff'), rose: list('#b8336e #ec6a94 #ffb3bd #ffe6da'), wing: list('#2fb2c4 #6492e6 #a878dc #4cc8a0')
};
const LIGHT = {
	lead: '#47564f', shine: '#b9c8bd', calm: rgb('#fbfaf2'), deep: rgb('#8fb6b4'),
	sky: list('#ffdc6a #ffc47e #ffae9e #f8aacb #d3b2f5 #a9cdfb #86dcf2 #8ae6e2 #a8ecd2'),
	hills: list('#b3a5f0 #8fbdf0 #7fd6cc'), water: list('#b8f0f2 #86e4ec #62d2e6 #4fbce0 #4aa6d6'),
	blue: list('#2b62c8 #2f8ae2 #27b0e4 #3ccfd0 #37b89c #2f9a86'), green: list('#2f9a72 #4fbb74 #94cc5c #dcd45c'),
	gold: rgb('#ffc94a'), rust: list('#c9703e #e8965a #f8c27c'), cream: rgb('#fff3d2'), navy: rgb('#3a46b8'),
	leaf: list('#4a9c74 #6cba78 #9fd07c #cfe08a'), bark: list('#8a6a72 #a98376 #c8a482'),
	violet: list('#8a6cd8 #a98ae8 #c8aef4 #ecdcff'), iris: list('#6f62d8 #9480ea #bda6f6 #eadcff'), rose: list('#e0648e #f590ac #ffc4cc #fff0ea'), wing: list('#8fe6e6 #b4d4ff #e0c8fb #b0f4d8')
};

// Laid out from the window alone, so that the picture is the same on every page. The text needs up to
// 464 px on both sides of its center, and an open sidebar moves that to the right by 130
const side = (px) => w < 1100 ? 0 : px < w / 2 ? smooth(-10, 140, w / 2 - 500 - px) : smooth(-70, 170, px - w / 2 - 560);

// Streaks, ripples and mottles of the glass, as gray tiles without seams
function makeTiles() {
	const N = 32, net = new Float32Array(N * N);
	seed = 77;
	for (let i = 0; i < N * N; i++) net[i] = rnd();
	const noise = (x, y, p, q) => {  // repeats after p cells across and q down
		const i = floor(x), j = floor(y), a = x - i, b = y - j, k = a * a * (3 - 2 * a), m = b * b * (3 - 2 * b);
		const at = (c, d) => net[((d % q + q) % q) * N + (c % p + p) % p];
		return (at(i, j) * (1 - k) + at(i + 1, j) * k) * (1 - m) + (at(i, j + 1) * (1 - k) + at(i + 1, j + 1) * k) * m;
	};
	tiles = [0, 1, 2].map((kind) => {
		const c = new OffscreenCanvas(TILE, TILE), g = c.getContext('2d'), img = g.createImageData(TILE, TILE);
		for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
			const a = x / TILE, b = y / TILE, bend = noise(a * 4, b * 4, 4, 4);
			let v;
			if (kind === 0) v = noise(a * 3, b * 14 + bend * 5, 3, 14) * 0.6 + noise(a * 6, b * 30 + bend * 9, 6, 30) * 0.4;
			else if (kind === 1) v = 0.5 + 0.28 * sin((b * 11 + bend * 1.6) * 2 * PI) + (noise(a * 5, b * 20 + bend * 3, 5, 20) - 0.5) * 0.5;
			else v = noise(a * 7 + bend * 2, b * 7, 7, 7) * 0.55 + noise(a * 16, b * 16 + bend * 3, 16, 16) * 0.45;
			v = clamp(0.5 + (v - 0.5) * 1.7, 0, 1) * 255;
			const i = (y * TILE + x) * 4, d = img.data;
			d[i] = d[i + 1] = d[i + 2] = v;
			d[i + 3] = 255;
		}
		g.putImageData(img, 0, 0);
		return ctx.createPattern(c, 'repeat');
	});
}

// A round light that fades: colors at places from the center out
const fade = (g, x, y, r, stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); g.fillStyle = q; };

// A smooth line through points
function spline(p, closed, n = 7) {
	const out = [], m = p.length, at = (i) => closed ? p[(i + m) % m] : p[clamp(i, 0, m - 1)];
	for (let i = 0; i < (closed ? m : m - 1); i++) {
		const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
		for (let k = 0; k < n; k++) {
			const t = k / n, f = (q) => b[q] + 0.5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + t * (3 * (b[q] - c[q]) + d[q] - a[q])));
			out.push([f(0), f(1)]);
		}
	}
	if (!closed) out.push(p[m - 1]);
	return out;
}
const pairs = (s) => { const n = s.split(/[ ,]+/).map(Number), o = []; for (let i = 0; i < n.length; i += 2) o.push([n[i], n[i + 1]]); return o; };
// A shape moved into place: turned by `a`, scaled, and mirrored when sx is negative
const place = (p, x, y, a, sx, sy = abs(sx)) => { const c = cos(a), s = sin(a); return p.map(([m, n]) => [x + m * sx * c - n * sy * s, y + m * sx * s + n * sy * c]); };
const shape = (s) => spline(pairs(s), true);

function trace(g, p) {
	g.beginPath();
	for (let i = 0; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
	g.closePath();
}

// One piece of glass with its lead. o: w lead width, tex strength of the streaks, dots solder joints, lit its light, flat no shift
function piece(p, color, o = {}) {
	let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cx = 0, cy = 0;
	for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); cx += q[0] / p.length; cy += q[1] / p.length; }
	const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd();
	if (x1 < -5 || y1 < -5 || x0 > W + 5 || y0 > H + 5) return;
	const wide = x1 - x0, tall = y1 - y0, size = hypot(wide, tall), big = size > 70;
	// How close it is to the text: the whole piece turns calm, never a part of it
	const quiet = (CALM_CHAT ? TEXT_CALM : 0) * (1 - min(side((cx - wide * 0.3) * u), side((cx + wide * 0.3) * u))) * (1 - 0.35 * smooth(H - 190, H - 90, cy)) * (o.calm || 1) * hush;
	const shift = COLOR_SHIFT * (o.flat ? 0.3 : 1), l = 1 + (dark ? r1 * 0.5 - 0.25 : r1 * 0.2 - 0.09) * shift, warm = dark ? 0.24 : 0.16;
	let c = mix([color[0] * l * (1 + (r2 - 0.5) * warm * shift), color[1] * l, color[2] * l * (1 - (r2 - 0.5) * warm * shift)], dark ? WHITE : pal.calm, max(0, r3 - 0.7) * 0.5 * shift);
	const bright = max(...c) * 0.5 + min(...c) * 0.5;
	// Smoky in Dark, milky in Light, and nothing brighter or darker than reads well
	if (dark) c = mix(c, mix(pal.calm, mix(c, [0, 0, 0], clamp(1 - 50 / bright, 0, 1)), 0.68), quiet);
	else c = mix(c, mix(pal.calm, c, 0.3), quiet);
	const lw = (o.w || 5) * LEAD * (1 - quiet * (dark ? 0.55 : 0.7)), g = glass, a = r4 * 6.283;

	g.save();
	trace(g, p);
	g.clip();
	const dx = cos(a) * size * 0.45, dy = sin(a) * size * 0.45, f = g.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy), dif = 0.28 * (1 - quiet * (dark ? 0.6 : 0.8));
	f.addColorStop(0, css(mix(c, dark ? [255, 236, 200] : WHITE, dif)));
	f.addColorStop(0.5, css(c));
	f.addColorStop(1, css(dark ? mix(c, pal.deep, dif * 1.3) : c.map((v) => v * (1 - dif * 1.1 * (1 - v / 255)))));
	g.fillStyle = f;
	g.fillRect(x0, y0, wide, tall);
	if (STREAKS > 0) {
		const t = tiles[r3 < 0.55 ? 0 : r3 < 0.8 ? 1 : 2], s = (o.grain || 1) * (0.9 + r1 * 0.8);
		t.setTransform(new DOMMatrix().translate(r1 * 900, r2 * 900).rotate((o.turn === undefined ? r4 * 180 : o.turn * 57.3) + r2 * 24).scale(s * 1.3, s));
		g[GCO] = dark || quiet < 0.5 ? 'overlay' : 'soft-light';
		g.globalAlpha = STREAKS * (o.tex || 0.8) * (1 - quiet * 0.62);
		g.fillStyle = t;
		g.fillRect(x0, y0, wide, tall);
		g[GCO] = 'source-over';
	}
	// Darker toward the lead, then the bright bevel on the side of the light
	g.lineJoin = 'round';
	g.globalAlpha = 1;
	trace(g, p);
	g.strokeStyle = css(pal.deep, (dark ? 0.26 : 0.16) * (1 - quiet * (dark ? 0.5 : 0.85)));
	g.lineWidth = lw + min(18, size * 0.16);
	g.stroke();
	g.lineWidth = lw + min(8, size * 0.08);
	g.stroke();
	g.translate(lw * 0.3 + 0.9, lw * 0.3 + 1.2);
	g.strokeStyle = css(mix(c, WHITE, dark ? 0.6 : 0.9), BEVEL * (dark ? 0.6 : 0.85) * (1 - quiet * 0.72));
	g.lineWidth = lw * 0.5 + 1.1;
	trace(g, p);
	g.stroke();
	g.translate(-lw * 0.3 - 0.9, -lw * 0.3 - 1.2);
	if (big && !o.flat && r2 < BUBBLES) for (let i = 0; i < 4; i++) {
		const bx = x0 + wide * (0.2 + 0.6 * rnd()), by = y0 + tall * (0.2 + 0.6 * rnd()), br = 1.2 + rnd() * 2.6;
		g.fillStyle = css(pal.deep, 0.25 * (1 - quiet * 0.6));
		g.beginPath(); g.ellipse(bx, by, br * 1.5, br, a, 0, 7); g.fill();
		g.fillStyle = css(WHITE, 0.5 * (1 - quiet * 0.7));
		g.beginPath(); g.arc(bx - br * 0.4, by - br * 0.4, br * 0.42, 0, 7); g.fill();
	}
	g.restore();

	// The light behind it, in one of the groups that come and go one after another
	const mine = floor((cx * 0.0016 + cy * 0.0011 + r1 * 0.55) * GROUPS) % GROUPS;
	for (let i = 0; i < GROUPS; i++) {
		const m = lights[i];
		m[GCO] = 'destination-out';
		m.fillStyle = '#000';
		trace(m, p);
		m.fill();
		if (i !== mine) continue;
		m[GCO] = 'source-over';
		const e = (o.lit || 1) * (1 - quiet * 0.72), k = dark ? mix(c, [255, 220, 150], 0.12) : mix(c, WHITE, 0.72);
		fade(m, cx, cy, size * 0.6, [css(k, (dark ? 0.62 : 0.85) * e), css(k, (dark ? 0.2 : 0.3) * e)]);
		m.fill();
	}

	// The lead: a band of uneven width, with a soft shine along it
	const L = lead, n = p.length, b = r1 * 9;
	L[GCO] = 'destination-out';
	trace(L, p);
	L.fill();
	L[GCO] = 'source-over';
	L.globalAlpha = 1 - quiet * (dark ? 0.35 : 0.8);
	L.strokeStyle = L.fillStyle = pal.lead;
	L.lineWidth = lw * 0.62;
	L.stroke();
	L.beginPath();
	for (const turn of [1, -1]) {
		for (let i = 0; i <= n; i++) {
			const j = turn > 0 ? i % n : (n - i) % n, q = p[j], s = p[(j + n - 1) % n], t = p[(j + 1) % n], d = hypot(t[0] - s[0], t[1] - s[1]) || 1;
			const k = turn * lw * (0.5 + 0.22 * sin(q[0] * 0.045 + b) * sin(q[1] * 0.038 + b)), X = q[0] - (t[1] - s[1]) / d * k, Y = q[1] + (t[0] - s[0]) / d * k;
			if (i) L.lineTo(X, Y); else L.moveTo(X, Y);
		}
		L.closePath();
	}
	L.fill();
	if (o.dots && quiet < 0.6) for (const q of o.dots) { L.beginPath(); L.ellipse(q[0], q[1], lw * 1.05, lw * 0.85, a, 0, 7); L.fill(); }
	L.globalAlpha *= dark ? 0.5 : 0.75;
	L.strokeStyle = L.fillStyle = pal.shine;
	L.lineWidth = max(0.6, lw * 0.2);
	L.translate(-lw * 0.16, -lw * 0.2);
	trace(L, p);
	L.stroke();
	if (o.dots && quiet < 0.6) for (const q of o.dots) { L.beginPath(); L.arc(q[0], q[1], lw * 0.36, 0, 7); L.fill(); }
	L.translate(lw * 0.16, lw * 0.2);
	L.globalAlpha = 1;
}

// A band that follows a line: s from -1 to 1 across it, t from 0 to 1 along it
function along(points, half) {
	const q = spline(points, false, 12), n = q.length - 1, dir = (i) => { const a = q[max(0, i - 1)], b = q[min(n, i + 1)]; return [b[0] - a[0], b[1] - a[1]]; };
	return (s, t) => {
		const f = clamp(t, 0, 1) * n, i = min(n - 1, floor(f)), k = f - i, a = dir(i), b = dir(i + 1), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, r = from(half, t) * s / (hypot(x, y) || 1);
		return [q[i][0] + (q[i + 1][0] - q[i][0]) * k - y * r, q[i][1] + (q[i + 1][1] - q[i][1]) * k + x * r];
	};
}

// A surface cut into pieces: rows at the places in `cuts`, each with its own number of columns
function lattice(P, cuts, cols, color, o = {}) {
	for (let i = 0; i < cuts.length - 1; i++) {
		const n = cols(i), off = o.brick ? (i % 2) * (0.5 + rnd() * (o.brick - 1 || 0.16)) : 0, bow = o.bow || 0;
		for (let j = off ? -1 : 0; j < n; j++) {
			const a = max(-1, (j + off) / n * 2 - 1), b = min(1, (j + 1 + off) / n * 2 - 1);
			if (b - a < 0.003) continue;
			const p = [], t0 = cuts[i], t1 = cuts[i + 1], m = o.m || 6, Q = (s, t) => P(s + (o.slant || 0) * (t - t0) / (t1 - t0), t + bow * (1 - s * s) * (o.ends ? sin(PI * clamp(t, 0, 1)) : 1));
			for (let k = 0; k < m; k++) p.push(Q(a + (b - a) * k / m, t0));
			for (let k = 0; k < m; k++) p.push(Q(b, t0 + (t1 - t0) * k / m));
			for (let k = 0; k < m; k++) p.push(Q(b - (b - a) * k / m, t1));
			for (let k = 0; k < m; k++) p.push(Q(a, t1 - (t1 - t0) * k / m));
			const A = Q((a + b) / 2, t0), B = Q((a + b) / 2, t1);
			piece(p, color(i, (a + b) / 2, (t0 + t1) / 2, p[0]), { ...o, dots: o.w > 4 ? [p[0], p[m * 2]] : null, turn: o.radial ? atan2(B[1] - A[1], B[0] - A[0]) + PI / 2 : o.turn });
		}
	}
}

// Feathers that overlap like tiles, painted from the far end up
function scales(P, rows, n, color, o) {
	for (let i = rows - 1; i >= 0; i--) for (let j = -1; j < n; j++) {
		const c = (j + 0.5 + (i % 2) * 0.5) / n * 2 - 1, p = [];
		if (c < -1.2 || c > 1.2) continue;
		for (let k = 0; k <= 14; k++) { const a = k / 14 * PI; p.push(P(clamp(c + cos(a) * 1.06 / n, -1, 1), (i + sin(a) ** 0.8 * 1.75) / rows)); }
		piece(p, color(clamp(c, -1, 1), i / rows), o);
	}
}

const cutsOf = (n, pow = 1) => Array.from({ length: n + 1 }, (_, i) => (i / n) ** pow);
const PLUME = shape('0,0 30,-20 68,-38 104,-37 133,-18 146,0 133,18 104,37 68,38 30,20'), RING = shape('52,0 66,-21 96,-27 120,-15 127,0 120,15 96,27 66,21'), DISC = shape('66,0 78,-15 98,-18 114,-9 118,0 114,9 98,18 78,15'), HEART = shape('84,0 80,-9 92,-12 104,-8 109,0 104,8 92,12 80,9');
const PETAL = shape('0,0 -16,-28 -19,-60 -8,-88 0,-98 8,-88 19,-60 16,-28');

function plume(x, y, a, s, t) {
	const o = { w: 4.2, grain: 0.5, turn: a + PI / 2, calm: 0.72 };
	piece(place(PLUME, x, y, a, s), from(pal.green, 0.15 + rnd() * 0.75), o);
	// Barbs, painted on the glass
	glass.beginPath();
	for (let k = -7; k <= 7; k++) { const q = k / 7, e = place([[44 + 30 * (1 - q * q), q * 12], [84 + 50 * (1 - q * q) - abs(q) * 18, q * 33]], x, y, a, s); glass.moveTo(...e[0]); glass.lineTo(...e[1]); }
	glass.strokeStyle = css(pal.deep, 0.34);
	glass.lineWidth = 1.5;
	glass.stroke();
	piece(place(RING, x, y, a, s), mix(pal.gold, pal.rust[1], rnd() * 0.5), { ...o, w: 3 });
	piece(place(DISC, x, y, a, s), from(pal.blue, 0.5 + rnd() * 0.14), { ...o, w: 2.6, lit: 1.3 });
	piece(place(HEART, x, y, a, s), pal.navy, { ...o, w: 2, flat: 1 });
	// An eye that this one covers gets less light
	const X = x + cos(a) * 96 * s, Y = y + sin(a) * 96 * s;
	for (const e of eyes) if (hypot(e.X - X, e.Y - Y) < 62 * s) e.f = 0.15;
	eyes.push({ x, y, a, s, t, X, Y, f: 1 });
}

function wisteria(x, y, long, wide) {
	const rows = max(3, round(long / 21));
	for (let i = rows; i >= 0; i--) {
		const t = i / rows, half = wide * (1 - t * 0.93) ** 0.75 * 1.12 * (0.55 + 0.45 * smooth(0, 0.16, t)), n = t > 0.68 && i % 2 || t > 0.93 ? 1 : max(2, round(half * 2 / 25)), sway = sin(t * 2.6 + x) * 12 * t;
		for (let k = 0; k < n; k++) {
			const q = n > 1 ? k / (n - 1) * 2 - 1 : 0, r = 14 + rnd() * 5 - t * 4;
			const X = x + sway + q * half + (rnd() - 0.5) * 9, Y = y + t * long + (rnd() - 0.5) * 9 - abs(q) * 7;
			piece(place(shape('0,-9 9,-12 14,-3 9,8 0,13 -9,8 -14,-3 -9,-12'), X, Y, q * -0.5 + (rnd() - 0.5) * 0.7, r / 12), from(pal.violet, clamp(0.95 - t * 0.85 + (rnd() - 0.5) * 0.45, 0, 1)), { w: 3.2, grain: 0.35 });
		}
	}
}

function leaf(x, y, a, len, fat, color, w = 3.5) {
	for (const m of [-1, 1]) piece(place(spline(pairs('0,0 20,' + m * 15 + ' 55,' + m * 19 + ' 84,' + m * 8 + ' 100,0')).concat([[66, m * 2.5], [33, m * 2]]), x, y, a, len / 100, len / 100 * fat), mix(color, m < 0 ? pal.leaf[3] : pal.leaf[0], 0.3), { w, grain: 0.5, turn: a });
}

function iris(x, y, s, lean, tone) {
	const c = (t) => mix(from(pal.iris, t), pal.rose[1], tone), put = (d, m, t, q = 1, o = {}) => {
		piece(place(shape(d), x, y, lean, s * m * q, s * q), c(t), { w: 4.6, grain: 0.6, turn: lean + PI / 2 + m * 0.4, ...o });
	};
	put('-26,-40 -40,-96 -26,-146 0,-168 26,-146 40,-96 26,-40', 1, 0.45);
	put('-12,-50 -18,-100 0,-142 18,-100 12,-50', 1, 0.8, 1, { w: 3 });
	for (const m of [-1, 1]) {
		put('-4,-6 -48,-30 -104,-26 -140,14 -136,70 -106,92 -80,64 -58,30 -22,14', m, 0.2);
		put('-26,-6 -60,-14 -100,-6 -118,26 -112,58 -92,42 -66,14', m, 0.55, 1, { w: 3 });
		put('2,4 -32,-28 -66,-78 -64,-126 -34,-146 -6,-126 2,-84 6,-40', m, 0.62);
		put('-8,-22 -32,-56 -46,-96 -36,-122 -18,-104 -8,-62', m, 0.95, 1, { w: 3 });
	}
	put('-20,-6 -54,44 -52,104 -22,136 0,142 22,136 52,104 54,44 20,-6', 1, 0.3);
	put('-12,30 -32,62 -28,104 0,122 28,104 32,62 12,30', 1, 0.7, 1, { w: 3 });
	piece(place(shape('0,-14 -12,16 -8,56 0,74 8,56 12,16'), x, y, lean, s), pal.gold, { w: 3, grain: 0.4, lit: 1.3 });
}

function sword(x, y, tx, ty, half, bend, tone) {
	const P = along([[x, y], [x + (tx - x) * 0.2 - bend * 0.3, y + (ty - y) * 0.4], [x + (tx - x) * 0.55, y + (ty - y) * 0.75], [tx, ty]], [half * 0.8, half, half * 0.72, 0.5]);
	lattice(P, [0, 0.3, 0.56, 0.78, 1], () => 2, (i, s) => from(pal.leaf, clamp(tone + (s > 0 ? 0.28 : 0) + i * 0.08, 0, 1)), { w: 4, bow: 0.05, ends: 1, grain: 0.6, radial: 1 });
}

function lily(x, y, r, flower) {
	const P = (s, t) => { const a = 0.5 + (s + 1) * 2.83; return [x + cos(a) * r * t, y + sin(a) * r * 0.3 * t]; };
	lattice(P, [0.04, 1], () => 9, (i, s) => from(pal.leaf, 0.35 + 0.35 * sin(s * 5 + x)), { w: 3.6, grain: 0.6, radial: 1 });
	if (!flower) return;
	for (const [n, l, f, t] of [[7, 0.84, 1.5, 0.35], [6, 0.74, 1.25, 0.66], [3, 0.58, 1, 0.95]]) for (let k = 0; k < n; k++) {
		const q = ((k % 2 ? 1 : -1) * ceil((n - 1 - k) / 2)) / (n / 2);
		piece(place(PETAL, x, y - r * 0.02, q * 1.45, flower * l * f / 100, flower * l / 98), from(pal.rose, clamp(t - abs(q) * 0.2, 0, 1)), { w: 3.2, grain: 0.5, turn: q + PI / 2 });
	}
	piece(place(shape('-16,0 -9,-20 0,-25 9,-20 16,0 0,6'), x, y, 0, flower / 90), pal.gold, { w: 3, lit: 1.3 });
}

function blossom(x, y, r, turn) {
	for (let k = 0; k < 5; k++) piece(place(shape('0,0 -24,-22 -30,-54 -14,-76 0,-68 14,-76 30,-54 24,-22'), x, y, turn + k * 1.2566, r / 76), from(pal.rose, 0.5 + rnd() * 0.5), { w: 3.4, grain: 0.5 });
	piece(place(shape('-10,0 0,-10 10,0 0,10'), x, y, 0, r / 45), pal.gold, { w: 2.6 });
}

function dragonfly(x, y, a, s) {
	fly = { x, y, a, s };
	wings = [0, 1].map(() => { const c = new OffscreenCanvas(ceil(400 * s * u * dpr), ceil(400 * s * u * dpr)), g = c.getContext('2d'); g.scale(s * u * dpr, s * u * dpr); g.translate(200, 200); return g; });
	for (const [m, turn, len, fat] of [[-1, 0.3, 168, 1.15], [1, 0.3, 168, 1.15], [-1, -0.16, 182, 1], [1, -0.16, 182, 1]]) {
		const P0 = along([[4, 0], [60, -6], [120, -5], [len, 6]], [4, 15 * fat, 21 * fat, 15 * fat, 2]), c = cos(turn), d = sin(turn), P = (p, q) => { const [X, Y] = P0(p, q); return [m * (X * c - Y * d), X * d + Y * c - 18]; };
		lattice((p, q) => place([P(p, q)], x, y, a, s)[0], [0, 0.22, 0.42, 0.62, 0.82, 1], (i) => i < 4 ? 2 : 1, (i, p) => from(pal.wing, (i * 0.27 + (p > 0 ? 0.3 : 0) + (turn > 0 ? 0.4 : 0)) % 1), { w: 2.6, grain: 0.4, bow: 0.03, ends: 1, calm: fx < 0.9 ? 1 : 0.3, lit: 0.7 });
		for (let i = 0; i < 9; i++) for (const e of [-1, 1]) {  // the same cells once more, as light
			const g = wings[(i + (e > 0)) % 2], q = i / 9, p = [];
			for (const [k, l] of [[0, 0], [1, 0], [1, 1], [0, 1]]) p.push(P(k * e, q + l / 9));
			g.fillStyle = css(mix(from(pal.wing, (i * 0.37) % 1), WHITE, 0.45), 0.9);
			trace(g, p);
			g.fill();
		}
	}
	const body = along([[0, -34], [0, 0], [3, 70], [10, 150]].map((p) => place([p], x, y, a, s)[0]), [9, 14, 7, 6, 6, 6, 5].map((v) => v * s));
	lattice(body, [0, 0.17, 0.32, 0.45, 0.58, 0.7, 0.82, 1], () => 1, (i) => i < 2 ? pal.green[2] : i % 2 ? pal.blue[3] : pal.blue[1], { w: 2.8, calm: 0.6 });
	for (const m of [-1, 1]) piece(place(shape('0,-46 10,-50 13,-40 8,-32 0,-34'), x, y, a, s * m, s), pal.rust[2], { w: 2.4, calm: 0.6 });
}

function peacock() {
	const R = (s) => pairs(s).map(([x, y]) => [x + ox, y + oy]);
	// The branch, with flowers
	const bough = along(R('2620,640 2480,735 2330,770 2170,792 2020,778 1905,724 1850,650'), [34, 30, 25, 21, 15, 9, 3]);
	const twig = along(R('2040,783 1960,810 1890,870 1872,930'), [10, 7, 2]);
	lattice(twig, cutsOf(4), () => 1, (i) => from(pal.bark, 0.5 + i * 0.1), { w: 4.5 });
	lattice(bough, cutsOf(12), () => 2, (i, s) => from(pal.bark, s < 0 ? 0.85 - rnd() * 0.3 : rnd() * 0.3), { w: 5, brick: 1, grain: 0.6, radial: 1 });
	for (const [x, y, a, l] of [[1905, 724, -2.5, 82], [1868, 690, -0.9, 74], [1890, 868, 2.7, 80], [1960, 812, 2.2, 76], [2480, 735, -1.9, 95], [2400, 760, 0.8, 90], [2545, 690, 1.1, 90]]) leaf(x + ox, y + oy, a, l, 1, pal.leaf[1]);

	// The train: barbs first, then the eyes from the tip up to the back
	const half = [50, 76, 104, 120, 122, 116, 112, 104, 84, 46], T = along(R('2165,660 2270,760 2345,880 2340,1010 2240,1110 2060,1168 1840,1192 1600,1206 1360,1198 1120,1140'), half);
	lattice(T, cutsOf(17), () => 6, (i, s) => from(pal.green, clamp(0.1 + abs(s) * 0.35 + rnd() * 0.3, 0, 1)), { w: 3.6, bow: -0.07, ends: 1, grain: 0.5, calm: 0.72, radial: 1 });
	const aim = (s, t) => { const a = T(s, t - 0.012), b = T(s, t + 0.012); return atan2(b[1] - a[1], b[0] - a[0]) + s * 0.3; };
	for (const s of [-1, 1, -0.5, 0.5, 0]) { const p = T(s, 0.97 - abs(s) * 0.05), a = aim(0, 0.95) + s * 0.6; plume(p[0], p[1], a, 1.25 - abs(s) * 0.12, 1); }
	for (let i = 19; i >= 0; i--) {
		const t = 0.09 + i * 0.0425;
		for (const s of i % 2 ? [-0.84, 0.84, 0] : [-0.44, 0.44]) { const p = T(s, t - 0.02); plume(p[0], p[1], aim(s, t), from(half, t) / 128 * (s ? 1 : 1.08) + 0.12, t); }
	}

	// Breast and neck in small feathers, bright at the rim
	const line = R('2010,282 2046,326 2062,392 2052,462 2044,530 2062,606 2118,676 2200,742'), B = along(line, [25, 29, 34, 46, 68, 88, 90, 54]);
	lattice(B, [0, 1], () => 1, () => pal.blue[0], { w: 8, m: 30 });
	scales(B, 19, 4, (s, t) => mix(from(pal.blue, clamp(t * 0.95 + (rnd() - 0.5) * 0.12, 0, 1)), pal.wing[0], abs(s) > 0.6 ? 0.34 : 0), { w: 3.6, grain: 0.35, lit: 1.1 });
	// The folded wing: barred shoulder, then long rust feathers
	const long = (a, b, c, d, e, f, n, col) => lattice(along(R([a, b, c, d, e, f].join(' ')), [6, 19, 21, 15, 2]), cutsOf(n), () => 2, (i, s) => mix(col, s > 0 ? pal.rust[0] : pal.cream, 0.22), { w: 4, grain: 0.5, radial: 1, bow: 0.04, ends: 1 });
	long(2150, 650, 2250, 742, 2352, 800, 3, pal.rust[0]);
	long(2150, 630, 2262, 708, 2376, 756, 3, pal.rust[1]);
	long(2140, 604, 2256, 672, 2370, 706, 3, pal.rust[2]);
	long(2130, 585, 2236, 636, 2334, 658, 3, pal.blue[3]);
	scales(along(R('2078,560 2130,596 2190,650 2240,706'), [34, 62, 60, 22]), 7, 4, (s, t) => (round(t * 7) + round(s * 2)) % 2 ? mix(pal.cream, pal.gold, 0.35) : mix(pal.blue[4], pal.navy, 0.3), { w: 3.4, grain: 0.35 });
	// Feet
	for (const x of [2092, 2142]) lattice(along(R(`${x},700 ${x + 6},742 ${x - 4},776`), [13, 7, 6]), [0, 0.5, 1], () => 1, () => pal.rust[1], { w: 3.4 });
	for (const x of [2088, 2138]) for (const d of [-1, 0, 1]) piece(place(shape('0,-5 7,4 5,20 0,27 -5,20 -7,4'), x + d * 12 + ox, 775 + oy, -d * 0.5, 1), pal.rust[2], { w: 2.8 });

	// Crest, head and beak
	for (let i = 0; i < 6; i++) {
		const a = -1.95 + i * 0.25, len = 82 + sin(i / 5 * PI) * 12, x = 2016 + ox, y = 262 + oy;
		piece([[x - 1, y], [x + cos(a) * len, y + sin(a) * len], [x + 1, y + 2]], pal.blue[3], { w: 3.4 });
		piece(place(shape('0,0 12,-10 28,-13 38,0 28,13 12,10'), x + cos(a) * (len - 8), y + sin(a) * (len - 8), a, 0.9), from(pal.blue, 0.25 + i % 2 * 0.3), { w: 3.2, lit: 1.3 });
	}
	const put = (s, c, o) => piece(spline(R(s), true), c, o);
	put('1972,284 1984,262 2012,250 2036,262 2046,290 2034,318 2006,322 1982,308', pal.blue[1], { w: 5, grain: 0.4 });
	piece(R('1977,276 1955,283 1934,300 1958,300 1980,302'), mix(pal.gold, pal.cream, 0.4), { w: 4 });
	put('1980,276 1996,264 2018,262 2030,270 2010,272 1994,277', pal.cream, { w: 2.6, flat: 1 });
	put('1984,298 2000,295 2022,294 2030,304 2012,310 1994,308', pal.cream, { w: 2.6, flat: 1 });
	piece(place(shape('-7,0 0,-7 7,0 0,7'), 2003 + ox, 286 + oy, 0, 1.15), dark ? [18, 12, 20] : [40, 34, 52], { w: 2, flat: 1 });
	for (const [x, y, r, t] of [[1868, 648, 40, 0.3], [1938, 742, 34, 1], [1872, 934, 34, 0.7], [2452, 730, 46, 0.2], [2535, 775, 34, 0.9], [2540, 655, 38, 0.5]]) blossom(x + ox, y + oy, r, t);
}

function canvasOf(k) {
	const c = new OffscreenCanvas(max(1, ceil(w * dpr * k)), max(1, ceil(h * dpr * k))), g = c.getContext('2d');
	g.scale(u * dpr * k, u * dpr * k);
	return g;
}

function build() {
	if (!ctx || !w || !h) return;
	const c = FOLLOW_THEME && theme && theme.colors, moon = rgb(c ? c.accent : COLOR_MOON), flower = rgb(c ? c.accent2 : COLOR_FLOWER), bird = rgb(c ? c.accent3 : COLOR_BIRD);
	pal = { ...(dark ? DARK : LIGHT) };
	if (dark) { pal.gold = mix(pal.gold, moon, 0.5); pal.violet = pal.violet.map((v) => mix(v, flower, 0.15)); pal.blue = pal.blue.map((v) => mix(v, bird, 0.12)); }
	u = clamp(min(h / 1300, w / 2560), 0.42, 3);
	W = w / u;
	H = h / u;
	oy = H - 1300 - 26 / u;
	ox = W - 2560 + (w < 1100 ? 0 : clamp((w / 2 + 570) / u - 1930, 0, 230));
	fx = w < 1100 ? 0.8 : clamp((w / 2 - 470) / u / 800, 0.5, 1.15);
	if (!tiles.length) makeTiles();
	seed = 20261;
	eyes = [];
	glass = canvasOf(1);
	lead = canvasOf(1);
	lights = Array.from({ length: GROUPS }, () => canvasOf(0.5));
	lead.lineJoin = 'round';

	// The sky: rings of glass around the moon, larger and calmer with the distance
	const mx = 2150 + ox, my = 400 + oy, wob = (x, y) => [x + sin(y * 0.006 + x * 0.002) * 26, y + sin(x * 0.005 + 1) * 24];
	const radii = [236, 300, 385, 500, 650, 850, 1120, 1450, 1620, 1800, 2000, 2240, 2560, 3000];
	const sky = (s, r) => wob(mx + cos(s * PI + 0.4) * r, my + sin(s * PI + 0.4) * r);
	lattice(sky, radii, (i) => !dark && i > 3 && i < 7 ? 15 : [22, 20, 22, 20, 22, 22, 22, 42, 50, 46, 54, 50, 56, 50][i], (i, s, r) => mix(from(pal.sky, ((r - 236) / 1900) ** 0.52), pal.hills[2], max(0, sin(s * 9 + i) * 0.14)), { w: 5.5, brick: 1, grain: 1.1, radial: 1, m: 9 });
	const glow = dark ? mix(pal.sky[0], moon, 0.5) : pal.sky[0];
	lattice((s, t) => wob(mx + cos(s * PI) * 238 * t, my + sin(s * PI) * 238 * t), [0.5, 1], () => 11, () => mix(glow, WHITE, 0.16), { w: 5, grain: 1, lit: 1.2 });
	piece(Array.from({ length: 50 }, (_, i) => wob(mx + cos(i / 50 * 2 * PI) * 119, my + sin(i / 50 * 2 * PI) * 119)), mix(glow, WHITE, 0.45), { w: 5, grain: 1.2 });

	// Hills, then the water with the moon on it
	const shore = 985 + oy;
	[[150, 0.0031, 0, 15], [92, 0.0046, 2, 19]].forEach(([tall, f, at, n], k) => lattice((s, t) => {
		const x = (s + 1) / 2 * (W + 40) - 20, top = shore - tall * (0.55 + 0.45 * sin(x * f + at)) - 16;
		return [x, top + (shore + 6 - top) * t];
	}, k ? [0, 1] : [0, 0.5, 1], () => dark ? n : n - 6, (i) => mix(pal.hills[k], pal.hills[k + 1], i * 0.5 + rnd() * 0.4), { w: 5, brick: 1, grain: 1.2, turn: 0, slant: k ? 0.09 : -0.07 }));
	// The water: waves that swell and narrow, each piece one swell
	const many = round(W / (dark ? 190 : 250));
	lattice((s, t) => {
		const r = t * 7, d = 14 + r * 9.5;
		return [(s + 1) / 2 * (W + 80) - 40, shore + (r * 14 + r * r * 4.75) + (r < 0.5 ? 0 : d * 0.36 * cos((s + 1) * many * PI + r * PI + 0.5))];
	}, cutsOf(7), () => many, (i, s, t, p) => mix(from(pal.water, t), pal.sky[1], rnd() < 0.9 * smooth(430, 60, abs(p[0] + 90 - mx)) ? 0.85 : 0), { w: 5, brick: 1.06, grain: 1.3, turn: 0, m: 12 });

	// The left side: lilies on the water, irises, the dragonfly
	const X = (x) => x * fx;
	lily(X(650), 1085 + oy, 92, 0);
	lily(X(505), 1120 + oy, 120, 96);
	lily(X(770), 1175 + oy, 128, 104);
	lily(X(560), 1236 + oy, 150, 0);
	for (const [x, tx, ty, f, b, t] of [[60, -30, 640, 24, 30, 0.1], [150, 262, 590, 26, -40, 0.3], [260, 190, 690, 25, 30, 0.05], [345, 470, 800, 24, -40, 0.35], [30, 96, 800, 26, 20, 0.4], [400, 372, 850, 22, 30, 0.2]]) sword(X(x), 1320 + oy, X(tx), ty + oy, f, b, t);
	for (const [x, y, s, a, t, foot] of [[118, 560, 1, -0.06, 0, 130], [405, 720, 0.94, 0.07, 0.12, 330], [245, 905, 0.84, -0.04, 0.5, 225]]) {
		const S = along([[X(foot), 1320 + oy], [X(foot) + (x - foot) * 0.2, 1100 + oy], [X(x), y + 60 + oy]], [11, 10, 9]);
		lattice(S, cutsOf(5), () => 1, (i) => from(pal.leaf, 0.3 + i * 0.1), { w: 4.4 });
		leaf(X(x) + 4, y + 190 + oy, -1.2, 110, 0.9, pal.leaf[2]);
		iris(X(x), y + oy, s, a, t);
	}
	dragonfly(w < 700 ? W * 0.3 : X(618), 470 + oy * (w < 700 ? 0.25 : 0.6), 0.4, 1.12 * min(1, fx + 0.1));

	hush = w < 1100 ? 0.85 : 0.5;
	peacock();
	hush = 1;

	// Wisteria in the upper corners, hanging from a vine
	const grow = WISTERIA * (w < 1100 ? 0.6 : 1), far = W - 2560, top = 37 / u;
	for (const [x, l, r] of [[40, 300, 46], [150, 430, 54], [268, 300, 46], [372, 390, 50], [478, 230, 42], [575, 300, 42]]) wisteria(X(x), top + 26, l * grow * 0.86, r);
	for (const [x, l, r] of [[2535, 460, 54], [2428, 330, 50], [2322, 190, 44], [2225, 130, 36], [1950, 130, 34], [1865, 190, 38]]) wisteria(x + far, top + 22, l * grow * 0.86, r);
	for (const [a, b] of [[-20, X(690)], [W + 20, 1790 + far]]) {
		const q = (k) => a + (b - a) * k;
		lattice(along([[a, 54], [q(0.25), 14], [q(0.5), 32], [q(0.75), 6], [b, 20]].map(([x, y]) => [x, y + top + 14]), [19, 15, 13, 9, 3]), cutsOf(11), () => 1, (i) => from(pal.bark, rnd()), { w: 5, grain: 0.6, turn: 0 });
		for (let i = 0; i < 17; i++) leaf(q((i + 0.4) / 17), top + 24 + rnd() * 14, (i % 3 - 1) * 0.75 + PI / 2 + (rnd() - 0.5) * 0.5, 72 + rnd() * 34, 1, from(pal.leaf, rnd()));
	}

	// In Light a milky veil lies over the lead and the glass behind the text, and thins out slowly to both sides
	if (!dark) for (const [g, a] of [[lead, 0.62], [glass, 0.34]]) {
		const q = g.createLinearGradient((w / 2 - 800) / u, 0, (w / 2 + 700) / u, 0);
		for (let i = 0; i <= 20; i++) { const x = i * 75 - 800; q.addColorStop(i / 20, css(pal.calm, (CALM_CHAT ? TEXT_CALM : 0) * a * (w < 1100 ? 1 : smooth(-800, -470, x) * smooth(700, 430, x)))); }
		g[GCO] = g === lead ? 'destination-out' : 'source-over';
		g.fillStyle = q;
		g.fillRect(0, 0, W, H);
		g[GCO] = 'source-over';
	}

	// The frame: calm panes around the window, which Open WebUI's small icons sit on, and a thin line of gold
	const narrow = w < 1100, bar = (narrow ? 8 : 42) / u, thin = (narrow ? 8 : 24) / u, rim = 8 / u, pane = dark ? mix(pal.calm, pal.hills[2], 0.35) : mix(pal.calm, pal.sky[6], 0.22);
	for (const [a, b, c] of [[bar, rim, pal.gold], [0, bar, pane]]) for (const k of [0, 1, 2, 3]) {
		const long = k > 1, span = long ? W : H, at = [a, a ? W - thin - b : W - thin, a ? top + 1 / u : 0, H - top - (a && b)][k], thick = a ? b : [bar, thin, top, top][k];
		lattice((s, t) => { const m = (s + 1) / 2 * span, n = at + t * thick; return long ? [m, n] : [n, m]; }, [0, 1], () => round(span / (a ? 74 : 250)), () => mix(c, pal.rust[1], a ? rnd() * 0.4 : 0), { w: a ? 3 : 4, flat: 1, calm: 0.8, lit: a ? 1 : 0.25, tex: a ? 0.6 : 0.35, grain: a ? 0.5 : 1 });
	}

	inner = [bar, top, W - bar - thin, H - top * 2];

	// A lamp behind the glass: one pool of light around the moon, one behind the irises
	glass[GCO] = dark ? 'lighter' : 'soft-light';
	for (const [x, y, r, k, a] of [[mx, my, 760, moon, dark ? 0.2 : 0.4], [X(300), 690 + oy, 560, dark ? pal.iris[1] : WHITE, dark ? 0.14 : 0.35]]) {
		fade(glass, x, y, r, [css(k, a), css(k, a * 0.34), css(k, 0)]);
		glass.fillRect(0, 0, W, H);
	}

	// One eye of the tail, lit: its light is laid over each eye in turn
	eyeLight = new OffscreenCanvas(440, 260);
	const e = eyeLight.getContext('2d');
	e.scale(2, 2);
	e.translate(40, 65);
	fade(e, 92, 0, 64, [css(pal.gold, 0.6), css(pal.gold, 0)]);
	e.fillRect(-40, -65, 220, 130);
	for (const [p, k, a] of [[PLUME, pal.green[2], 0.55], [RING, mix(pal.gold, WHITE, 0.3), 0.95], [DISC, mix(pal.blue[3], WHITE, 0.45), 1], [HEART, mix(pal.navy, pal.blue[2], 0.5), 1]]) { e.fillStyle = css(k, a); trace(e, p); e.fill(); }
	spot = new OffscreenCanvas(128, 128);
	const s = spot.getContext('2d');
	fade(s, 64, 64, 64, [css(mix(moon, WHITE, 0.3), 0.6), css(moon, 0.2), css(moon, 0)]);
	s.fillRect(0, 0, 128, 128);
	held = 0;
}

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!glass) return;
	const busy = think > 0.01 || write > 0.01 || state !== 'idle' || finale >= 0 || gleamAt >= 0 || tap.a > 0.01;
	// Light that wanders this slowly needs few pictures a second
	if (now - held < (busy ? 30 : 64)) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.25 : 1)) % 6283.185;
	think += ((state === 'thinking' || state === 'waiting' || state === 'working' ? 1 : 0) - think) * min(1, dt * 1.6);
	write += ((state === 'writing' ? 1 : 0) - write) * min(1, dt * 1.4);
	run = (run + dt * 0.16) % 1;
	tap.a *= 1 - min(1, dt * 1.1);
	if (finale >= 0 && (finale += dt / 4.6) >= 1) finale = -1;
	if (GLEAM_EVERY > 0 && !reduced && !busy && (gleam -= dt) <= 0) { gleamAt = 0; gleamKind ^= 1; gleam = GLEAM_EVERY * (0.6 + Math.random() * 0.8); }
	if (gleamAt >= 0 && (gleamAt += dt / 5) >= 1) gleamAt = -1;

	const k = u * dpr;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx[GCO] = 'source-over';
	ctx.globalAlpha = 1;
	ctx.drawImage(glass.canvas, 0, 0);
	ctx.save();
	if (dark) ctx[GCO] = 'lighter';
	for (let i = 0; i < GROUPS; i++) {
		const a = 0.5 + 0.5 * sin(time * 0.21 - i * 2 * PI / GROUPS + 0.6 * sin(time * 0.083 + i));
		ctx.globalAlpha = WANDER * a * a;
		ctx.drawImage(lights[i].canvas, 0, 0, canvas.width, canvas.height);
	}
	// Nothing of this shines over the frame
	ctx.setTransform(k, 0, 0, k, 0, 0);
	ctx.beginPath();
	ctx.rect(...inner);
	ctx.clip();
	// The eyes of the tail: a light that runs from the bird to the tip, or a wave through all of them
	const swell = finale >= 0 ? sin(PI * finale) ** 1.5 : 0, alone = gleamAt >= 0 && gleamKind ? 0.55 : 0;
	if (write > 0.01 || swell > 0 || alone) for (let i = 0; i < eyes.length; i++) {
		const e = eyes[i], d = (run * 1.25 - e.t + 1.25) % 1.25, d2 = (run * 1.25 + 0.625 - e.t + 1.25) % 1.25;
		let a = reduced ? 0.25 * write : write * (0.16 + 0.84 * max(smooth(0.3, 0.02, d) * smooth(0, 0.03, d + 0.01), smooth(0.3, 0.02, d2)));
		if (swell > 0) a = max(a, smooth(0, 0.16, finale - e.t * 0.38) * smooth(1, 0.55, finale - e.t * 0.05));
		if (alone) a = max(a, alone * smooth(0.22, 0, abs(gleamAt * 1.4 - 0.2 - e.t)));
		if (a < 0.01) continue;
		const s = e.s * k, c = cos(e.a) * s, n = sin(e.a) * s;
		ctx.setTransform(c, n, -n, c, e.x * k, e.y * k);
		ctx.globalAlpha = min(1, a * TAIL_LIGHT * e.f * (dark ? 0.66 : 0.85));
		ctx.drawImage(eyeLight, -40, -65, 220, 130);
	}
	// The dragonfly's wings
	const flick = max(think, gleamAt >= 0 && !gleamKind ? sin(PI * gleamAt) * 0.7 : 0);
	if (flick > 0.01) {
		const c = cos(fly.a) * k * fly.s, n = sin(fly.a) * k * fly.s;
		ctx.setTransform(c, n, -n, c, fly.x * k, fly.y * k);
		for (let i = 0; i < 2; i++) {
			ctx.globalAlpha = flick * SHIMMER * (reduced ? 0.35 : 0.42 + 0.34 * sin(time * (i ? 4.3 : 3.4) + i * 2.6));
			ctx.drawImage(wings[i].canvas, -200, -200, 400, 400);
		}
	}
	ctx.setTransform(k, 0, 0, k, 0, 0);
	if (tap.a > 0.01) { ctx.globalAlpha = tap.a * 0.7; ctx.drawImage(spot, tap.x - 170, tap.y - 170, 340, 340); }
	ctx.restore();
	ctx.drawImage(lead.canvas, 0, 0);
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			requestAnimationFrame(frame);
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
		// falls through
		case 'resize':
			w = d.width;
			h = d.height;
			dpr = min(2, d.dpr || 1);
			if (ctx) size();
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
			if (d.state === 'writing' && state !== 'writing') run = 0;
			if (d.state === 'idle' && d.ended === 'done' && !reduced) finale = 0;
			state = d.state;
			break;
		case 'mousedown':
			if (!reduced && side(d.x) > 0.5) { tap.x = d.x / u; tap.y = d.y / u; tap.a = 1; }
			break;
	}
};
