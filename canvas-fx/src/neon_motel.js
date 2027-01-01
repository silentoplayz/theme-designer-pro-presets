/**
 * Title: Neon Motel
 * Description: A desert motel about 1960 with its neon, at night after rain in Dark and on a bright morning in Light. The arrow's bulbs run while the AI thinks, the swimmer dives while it writes, the star lights up when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // overall speed (0-3)
const DIVE_TIME    = 4.6;   // seconds for one dive while the AI writes (2.5-12)
const REST_DIVE    = 13;    // seconds for one dive while the AI rests (6-60)
const REST_LIGHT   = 0.3;   // brightness of the swimmer's other phases (0-1)
const DIP_EVERY    = 26;    // average seconds until a tube dips softly; 0 for never (0-180)
const REFLECTIONS  = 1;     // reflections on the wet ground, in Dark (0-1)
const STARS        = 130;   // stars, in Dark only (0-240)
const TEXT_CALM    = 1;     // softening behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the tubes' colors from the theme's accents
const COLOR_A      = '#ff9d3c';  // orange tubes: the palm trunks, the board
const COLOR_B      = '#ff4fa3';  // magenta tubes: the flamingo, the swimsuit
const COLOR_C      = '#38dcdc';  // turquoise tubes: the water, the eaves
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

const { PI, sin, cos, min, max, hypot, round, floor, random, ceil } = Math;
const TAU = PI * 2, GROUND = 905, ROAD = 1112;
let canvas, ctx, g, sc, w = 0, h = 0, dpr = 1, S = 1, k = 1, dark = true, theme = null, reduced = false;
let scene = null, job = null, snap = null, fade = 0, last = 0, held = 0, time = 0;
let state = 'idle', bulbs = 0, run = 0, dive = 0, swim = 0, finale = -1, dipWait = 9, dip = -1, dipWho = 0, splash = -1, wasPhase = 0;
const level = new Float32Array(3);

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rgb = (s) => { if (s.length < 6) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]; const n = parseInt(s.slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
const mix = (a, b, t, o) => { a = rgb(a); b = rgb(b); return o === undefined ? '#' + a.map((v, i) => round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('') : css(a.map((v, i) => v + (b[i] - v) * t), o); };
const al = (c, a) => css(rgb(c), a);
const pick = (a, b) => dark ? a : b;
// Two colors of the same length behind each other: for Dark and for Light
const two = (s) => '#' + (dark ? s.slice(0, s.length / 2) : s.slice(s.length / 2));
const seeded = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const P = (s) => typeof s === 'object' ? s : new Path2D(s);
const times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const nums = (s) => s.split(/[ ,]+/).map(Number);

/* ── drawing with g, in the picture's own units: 2560 x 1300 ── */
// A color, or a short text for one: '*' and two colors, or four places and the stops for Dark and for Light
const ink = (v) => v[0] === '*' ? two(v.slice(1)) : v.includes && v.includes('/') ? ((q) => grad(...q[0].split(' '), q[2] ? q[dark ? 1 : 2] : CHROME))(v.split('/')) : v;
const fill = (p, c) => { g.fillStyle = ink(c); g.fill(P(p)); };
const line = (p, c, t) => { g.strokeStyle = ink(c); g.lineWidth = t; g.stroke(P(p)); };
const box = (x, y, a, b, c, r) => { g.fillStyle = ink(c); if (r) { g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); } else g.fillRect(x, y, a, b); };
const oval = (x, y, a, b, c, turn) => { g.fillStyle = ink(c); g.beginPath(); g.ellipse(x, y, a, b, turn || 0, 0, TAU); g.fill(); };
// A gradient from stops like '0 #fff 1 #000'; down when only y changes
const grad = (x, y, x2, y2, s) => { if (s === CHROME) s = s[dark ? 0 : 1]; const q = g.createLinearGradient(x, y, x2, y2), a = s.split(' '); for (let i = 0; i < a.length; i += 2) q.addColorStop(+a[i], '#' + a[i + 1]); return q; };
const halo = (x, y, r, c, a, flat = 1) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, al(c, a)); q.addColorStop(0.35, al(c, a * 0.42)); q.addColorStop(0.7, al(c, a * 0.09)); q.addColorStop(1, al(c, 0)); g.save(); g.translate(x, y); g.scale(1, flat); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const within = (p, f) => { g.save(); g.clip(P(p)); f(); g.restore(); };
const cast = (p, c, blur = 14) => { g.save(); g.shadowColor = pick('#06021eb8', '#604a7866'); g.shadowBlur = blur * S; g.shadowOffsetY = blur * 0.75 * S; g.shadowOffsetX = -blur * 0.55 * S; fill(p, c); g.restore(); };
const placed = (x, y, turn, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(sx, sy); f(); g.restore(); };

// Plain shapes written as one text; pack.js turns rows of calls with fixed numbers into it
const art = (s) => { for (const t of s.split(';')) ({ b: box, o: oval, l: line, f: fill, h: halo })[t[0]](...t.slice(1).split(',').map((v) => isNaN(v) ? v : +v)); };

// A soft curve through points, as a list of points close together. `n` numbers a point
function curve(pts, n, step) {
	const out = [], m = pts.length / n, at = (i, j) => pts[clamp(i, 0, m - 1) * n + j];
	for (let i = 0; i < m - 1; i++) {
		const len = ceil(hypot(at(i + 1, 0) - at(i, 0), at(i + 1, 1) - at(i, 1)) / step);
		times(len, (s) => {
			const t = s / len;
			times(n, (j) => {
				const a = at(i - 1, j), b = at(i, j), c = at(i + 1, j), d = at(i + 2, j);
				out.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))));
			});
		});
	}
	times(n, (j) => out.push(at(m - 1, j)));
	return out;
}
// Limbs: lists of x, y, radius. The shape is all the circles along them
function body(limbs, grow) {
	const p = P();
	for (const l of limbs) { const c = l.length > 3 ? curve(l, 3, 2.5) : l; for (let i = 0; i < c.length; i += 3) { const r = max(0.1, c[i + 2] + grow); p.moveTo(c[i] + r, c[i + 1]); p.arc(c[i], c[i + 1], r, 0, TAU); } }
	return p;
}

// One glass tube or a figure made of them. p: paths, l: limbs to go around, x: parts to leave out, g: where the glass is painted black
function tube(spec, color, t, lit) {
	const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, k0 = S * (spec.k || 1);
	const draw = (f, c, holes) => {
		sc.setTransform(1, 0, 0, 1, 0, 0);
		sc.clearRect(0, 0, W, H);
		sc.setTransform(m);
		sc.lineCap = sc.lineJoin = 'round';
		sc.strokeStyle = sc.fillStyle = c;
		if (spec.l) {
			sc.fill(body(spec.l, t * f / 2));
			sc.globalCompositeOperation = 'destination-out';
			sc.fill(body(spec.l, -t * f / 2));
			sc.globalCompositeOperation = 'source-over';
		}
		sc.lineWidth = t * f;
		for (const p of spec.p || []) sc.stroke(P(p));
		sc.globalCompositeOperation = 'destination-out';
		if (spec.x) sc.fill(body(spec.x, t * 0.9));
		if (holes && spec.g) for (let i = 0; i < spec.g.length; i += 2) { sc.beginPath(); sc.arc(spec.g[i], spec.g[i + 1], t * 0.95, 0, TAU); sc.fill(); }
		sc.globalCompositeOperation = 'source-over';
	};
	const stamp = (c, blur, x, y) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (c) { g.shadowColor = c; g.shadowBlur = blur * k0; g.shadowOffsetX = (x || 0) * S; g.shadowOffsetY = (y || 0) * S; } g.drawImage(sc.canvas, 0, 0, W, H, 0, 0, W, H); g.restore(); };
	const white = (v, a) => mix(color, '#ffffff', v, a);
	// How wide, which color, with the black parts left out or not, its shadow or halo
	for (const [f, c, holes, ...glow] of lit ? [[1, color, 1, al(color, 0.85), 95], [1, color, 1, al(color, 0.8), 42], [1, color, 1, color, 15], [0.74, white(0.5), 1], [0.42, white(0.94), 1, white(0.5), 3]]
		: dark ? [[1, '#0c0a20', 0, '#040214cc', 5, 3, 6], [0.84, mix(color, '#1a1440', 0.55), 1], [0.24, white(0.25, 0.55), 1]]
			: [[1, '#5b4a5e', 0, '#5c4a8266', 1.5, -8, 10], [1, mix(color, '#7a3050', 0.14), 1], [0.68, white(0.3), 1], [0.24, '#ffffff', 1]]) { draw(f, c, holes); stamp(...glow); }
}
/* ── the figures ── */
const SWAN = { l: ['-134,12,3.5 -98,3,8 -60,1,10 -22,2,16 6,0,18', '6,0,18 36,-5,13.5 64,-17,18 80,-26,14', '80,-26,9 74,-62,7 52,-98,6 34,-124,4', '82,-22,9 118,-22,7 152,-32,6 180,-46,4', '86,-32,9 98,-46,9', '106,-54,17'], cap: ['90,-50,6 92,-64,8 104,-72,8 114,-70,5'], g: '-60,-10 140,-36 62,-94' };
const PIKE = { l: ['-118,96,3.5 -100,62,8 -80,32,10 -46,-16,16 -14,-56,20', '-14,-56,20 22,-38,14 50,-8,18 60,14,13', '60,12,9 78,54,7 90,92,6 96,122,4', '62,8,9 80,22,9', '84,30,17'], cap: ['94,12,6 104,20,8 104,34,8 98,44,5'], g: '-90,28 92,76 -52,-38' };
const DIVE = { l: ['-150,3,3.5 -110,0,8 -72,-1,10 -30,-3,16 2,-4,18', '2,-4,18 34,0,13.5 66,-3,18 84,-4,14', '86,-6,9 122,-10,7 158,-8,6 190,-4,4', '108,10,17'], cap: ['98,26,6 112,28,8 124,20,8 126,10,5'], g: '-72,-11 150,-15 -72,9' };
for (const f of [SWAN, PIKE, DIVE]) { for (const q of ['l', 'cap']) f[q] = f[q].map((v) => nums(v).map((n, i) => i % 3 > 1 ? n * 1.16 : n)); f.suit = [f.l[1].slice(0, -3)]; f.g = nums(f.g); }
const PHASES = [[SWAN, 2322, 372, 0.12, -1, 1], [PIKE, 2178, 524, -0.1, -1, 1], [DIVE, 2000, 554, PI / 2, 0.92, 0.92]];
function swimmer(i, lit) {
	const [f, x, y, turn, a, b] = PHASES[i];
	placed(x, y, turn, a, b, () => {
		if (!lit) {  // painted on the metal under the tubes
			fill(body(f.l, 0), pick('#5f3a78', '#ffe3cd'));
			fill(body(f.suit, 0), pick('#5a1656', '#f0685f'));
			fill(body(f.cap, 0), pick('#1f6d84', '#3fb3b6'));
		}
		tube({ l: f.l, x: f.suit, g: f.g }, tint.peach, 7, lit);
		tube({ l: f.suit }, tint.rose, 7, lit);
		tube({ l: f.cap }, tint.aqua, 6.5, lit);
	});
}

const BIRD = ['-112,30,4 -84,10,17 -46,0,38 0,2,50 40,-4,42 66,-20,26', '62,-22,24 102,-56,16 106,-106,13 72,-148,12 50,-194,12 64,-238,13 92,-254,15', '96,-252,18'].map(nums);
const BEAK = ['112,-250,11 138,-240,9 148,-218,7 142,-198,3'].map(nums);
function flamingo(lit) {
	placed(182, 598, 0, 1, 1, () => {
		if (!lit) { fill(body(BIRD, 0), pick('#5c1a5c', '#ffb3bd')); fill(body(BEAK, 0), pick('#8f7a98', '#fff3e2')); fill('M150 -222 Q154 -204 141 -194 Q134 -206 134 -216Z', '#2a1a36'); }
		tube({ l: BIRD, x: BEAK, g: nums('-20,-37 20,52 88,-62 44,-170 -60,39') }, tint.rose, 9, lit);
		tube({ p: ['M-84 16 Q-40 -20 26 -14 Q48 -10 44 8 Q20 30 -24 22', 'M-62 22 Q-26 2 22 4', 'M8 53 L16 138 L6 246 M6 246 L36 250 M6 246 L-16 252', 'M-16 51 L-36 142 L42 116'], g: [16, 138, -36, 142, 6, 232] }, tint.rose, 7, lit);
		tube({ l: BEAK, g: [150, -214] }, tint.gold, 7, lit);
		oval(99, -257, 4.5, 4.5, lit ? '#ffffff' : '#2a1a36');
	});
}
function palm(x, y, s, lit) {
	placed(x, y, 0, s, s, () => {
		const trunk = ['M-15 0 C-10 -130 -4 -210 14 -318', 'M17 0 C14 -130 20 -210 32 -318'], bars = P(), leaves = [], spine = [];
		times(8, (i) => { const t = i / 8, a = -14 + 20 * t * t + 5 * t, b = -24 - i * 37; bars.moveTo(a + 4, b); bars.lineTo(a + 15, b + 9); bars.lineTo(a + 27, b); });
		for (const [a, b, c, d] of [[-30, -78, -112, -40], [-52, -28, -126, 48], [-38, 10, -78, 112], [20, -96, 46, -122], [56, -74, 124, -42], [64, -26, 134, 44], [44, 12, 84, 108]]) {
			const q = P(), e = P(), X = (t, u) => 2 * t * (1 - t) * a + t * t * c + u, Y = (t, u) => -328 + 2 * t * (1 - t) * b + t * t * d + u;
			q.moveTo(24, -328); q.quadraticCurveTo(24 + a, -328 + b, 24 + c, -328 + d);
			for (let t = 0.3; t < 1; t += 0.17) { const side = c < 0 ? 1 : -1; e.moveTo(24 + X(t, 0), Y(t, 9)); e.lineTo(24 + X(t, side * 9), Y(t, 32 - t * 14)); }
			spine.push(q); leaves.push(e);
		}
		tube({ p: trunk, g: [-10, -96, 16, -190] }, tint.orange, 7, lit);
		tube({ p: [bars] }, tint.orange, 4.5, lit);
		tube({ p: spine, g: [24, -328] }, tint.mint, 7, lit);
		tube({ p: leaves }, tint.mint, 4.5, lit);
	});
}

const ARROW = curve(nums('2506,792 2526,640 2524,470 2484,300 2392,178 2250,118 2094,122 1966,186 1890,300 1860,420 1856,520'), 2, 3);
const bulbX = [], bulbY = [];
{ let far = 30; for (let i = 2; i < ARROW.length; i += 2) { far += hypot(ARROW[i] - ARROW[i - 2], ARROW[i + 1] - ARROW[i - 1]); if (far > 37) { far = 0; bulbX.push(ARROW[i]); bulbY.push(ARROW[i + 1]); } } bulbX.push(1856, 1856); bulbY.push(560, 600); }
const arrowPath = () => {
	const p = P(), n = ARROW.length, side = (i, o) => { const a = clamp(i, 2, n - 4), dx = ARROW[a + 2] - ARROW[a - 2], dy = ARROW[a + 3] - ARROW[a - 1], l = o / hypot(dx, dy); p.lineTo(ARROW[i] - dy * l, ARROW[i + 1] + dx * l); };
	for (let i = 0; i < n; i += 2) side(i, 34);
	p.lineTo(1772, 508); p.lineTo(1856, 664); p.lineTo(1940, 508);
	for (let i = n - 2; i >= 0; i -= 2) side(i, -34);
	p.closePath();
	return p;
};

// The star: rays from the middle out, in three rings that light up one after another
function star(part, lit) {
	placed(2418, 182, 0, 1, 1, () => {
		const a = P(), b = P();
		times(16, (i) => {
			const t = i * PI / 8 + 0.02, c = cos(t), s = sin(t), r = i % 4 === 0 ? 128 : i % 2 ? 78 : 104;
			if (part === 1) { a.moveTo(c * 34, s * 34); a.lineTo(c * r * 0.62, s * r * 0.62); } else { a.moveTo(c * r * 0.7, s * r * 0.7); a.lineTo(c * (r - 12), s * (r - 12)); b.moveTo(c * r + 5, s * r); b.arc(c * r, s * r, 5, 0, TAU); }
		});
		if (!part) { tube({ l: [[0, 0, 19]] }, tint.rose, 7, lit); oval(0, 0, 9, 9, lit ? '#fff2f8' : pick('#7c2266', '#fff')); return; }
		tube({ p: [a] }, part === 1 ? tint.gold : tint.orange, 6.5, lit);
		if (part === 2) tube({ p: [b] }, tint.aqua, 6, lit);
	});
}

let tint = {};
function colors() {
	const c = FOLLOW_THEME && theme && theme.colors || { accent: COLOR_A, accent2: COLOR_B, accent3: COLOR_C }, t = pick(0, 0.68);
	tint = { orange: mix(c.accent, '#ff9a50', t), rose: mix(c.accent2, '#ff74a2', t), aqua: mix(c.accent3, '#42c6d0', t), mint: pick('#63f5a8', '#4fbf94'), gold: pick('#ffd968', '#f6b93b'), peach: pick('#ffc9a8', '#f2a184'), red: pick('#ff5a4d', '#e8574a') };
}

/* ── the picture, painted in slices ── */
const POOL = 'M1800 1014 C1806 956 1960 938 2110 942 C2290 948 2400 934 2600 944 L2600 1118 C2440 1136 2330 1100 2180 1116 C2000 1134 1794 1092 1800 1014Z';
const PUDDLES = 'M60 1236 C140 1196 300 1214 420 1200 C560 1186 700 1196 760 1222 C820 1250 660 1262 560 1266 C400 1290 230 1262 150 1268 C80 1270 20 1256 60 1236Z M560 1150 C640 1134 800 1140 900 1150 C980 1160 900 1176 800 1176 C700 1182 520 1172 560 1150Z';
const CAR = 'M4 -158 C70 -152 150 -139 215 -125 L455 -123 C560 -122 664 -116 708 -104 C724 -99 726 -84 722 -70 L716 -40 C714 -30 700 -27 690 -27 L606 -27 A46 46 0 1 0 514 -27 L212 -27 A46 46 0 1 0 120 -27 L40 -30 C16 -32 8 -44 8 -56 L22 -84 C30 -104 24 -134 4 -158Z';
const CABIN = 'M226 -124 C250 -162 274 -184 312 -187 L398 -187 C428 -184 448 -152 466 -121Z';
const WALL = 'M-10 176 L612 138 L612 905 L-10 905Z';

function surface(a, b) { const c = new OffscreenCanvas(max(1, ceil(a)), max(1, ceil(b))); return c.getContext('2d'); }
// side 1: from the right edge, 0: from the left one (on a phone it has no room), none: the background
const shift = (side) => side ? w * dpr - 2560 * S : side === 0 && w < 900 ? -1e3 * S : 0;
function aim(c, side, x = 0, y = 0) { g = c; g.setTransform(S, 0, 0, S, shift(side) - x, h * dpr - 1300 * S - y); g.lineCap = g.lineJoin = 'round'; }
// What is drawn so far upside down on the wet ground, smeared downward
function mirror(y, strength, region, ks) {
	const W = g.canvas.width, H = g.canvas.height, m = g.getTransform();
	sc.setTransform(1, 0, 0, 1, 0, 0);
	sc.clearRect(0, 0, W, H);
	sc.drawImage(g.canvas, 0, 0);
	g.save();
	g.clip(P(region));
	g.globalAlpha = strength * REFLECTIONS;
	const line0 = m.f + y * S;
	for (const q of ks) { g.setTransform(1, 0, 0, -q, 0, line0 * (1 + q)); g.drawImage(sc.canvas, 0, 0, W, line0, 0, 0, W, line0); }
	g.restore();
}
const SMEAR = [0.4, 0.418, 0.437, 0.457, 0.478, 0.5, 0.523, 0.547, 0.572, 0.6];

// A real palm's crown, as one flat color; also used for the shadows
function crown(x, y, r, c, c2) {
	times(15, (i) => {
		const q = (i * 4) % 15, a = -PI / 2 + (q - 7) * 0.36, len = r * (0.92 + 0.2 * sin(q * 5)), u = cos(a), v = sin(a), fall = r * 0.62 * Math.abs(u) ** 1.3;
		const ex = x + u * len, ey = y + v * len * 0.72 + fall, mx = x + u * len * 0.62, my = y + v * len * 0.9 - r * 0.2;
		g.strokeStyle = g.fillStyle = q % 2 ? c : c2;
		g.lineWidth = r * 0.022;
		g.beginPath();
		g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey);
		for (let t = 0.1; t < 1.01; t += 0.042) {
			const X = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * mx + t * t * ex, Y = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * my + t * t * ey, d = r * (0.3 * sin(PI * t ** 0.7) + 0.05);
			for (const e of [-0.45, 0.62]) { g.moveTo(X, Y); g.lineTo(X + u * d * 0.55 + e * d * (1 - Math.abs(u) * 0.6), Y + d * (0.72 + e * 0.3)); }
		}
		g.stroke();
	});
}

function* paint() {
	const W = round(w * dpr), H = round(h * dpr), rnd = seeded(77), next = { lit: [] };
	sc = surface(W, H);
	colors();
	/* the sky, the mesas and the ground over the whole width */
	const back = next.back = surface(W, H), wide = W / S, top = 1300 - H / S;
	aim(back);
	box(0, top, wide, 840 - top, grad(0, top, 0, 836, pick('0 #0E0C34 .3 #1F1A58 .55 #43297A .74 #8A3A86 .87 #DC5A72 .95 #FF9458 1 #FFC983', '0 #86CBEC .35 #ABDCF0 .65 #D2ECEF .86 #F6EFDF 1 #FFE3C8')));
	if (dark) times(STARS, (i) => { const y = rnd(); oval(rnd() * wide, top + 20 + y * y * 520, 0.8 + rnd() * 1.2, 0.8 + rnd() * 1.2, al('#dcd8ff', (0.85 - y * 0.6).toFixed(2))); });
	// What is left of the rain clouds, lit from below; by day a few small ones
	times(15, (i) => {
		const x = i * 0.618 % 1 * wide, y = pick(330 + i % 6 * 72, 190 + i % 5 * 92), l = pick(170 + rnd() * 330, 60 + rnd() * 90), warm = y > 560;
		times(7, (j) => {
			const a = x + (rnd() - 0.5) * l * 1.5, b = y + (rnd() - 0.5) * 14, m = l * (0.3 + rnd() * 0.4), t = 6 + rnd() * 9;
			oval(a, b + 4, m, t * 0.8, pick(warm ? '#ff8a6a4c' : '#c2508e4c', '#b9d5e88c'));
			oval(a - 3, b - 3, m, t, pick(warm ? '#6b3279a0' : '#2c2160a0', '#ffffffb3'));
		});
	});
	yield;
	halo(wide * 0.3, 830, 460, pick('#ffa860', '#fff4d8'), pick(1, 0.6), 0.55);
	// Mesas: center as a share of the width, half the top, height, half the foot
	const mesas = (list, c, lightC, darkC) => { for (const [x, a, t, b] of list) {
		const X = x * wide, y = 838 - t, n = 838 - t * 0.42;
		fill(`M${X - b} 840 L${X - a - 14} ${n} L${X - a} ${y + 5} L${X - a * 0.5} ${y} L${X - a * 0.4} ${y + 6} L${X + a * 0.6} ${y + 4} L${X + a} ${y + 9} L${X + a + 12} ${n} L${X + b} 840Z`, grad(0, y, 0, 840, c));
		const deep = P(), r = seeded(round(x * 9999));
		for (let u = -a; u < a; u += 10 + r() * 20) deep.rect(X + u, y + 8 + r() * 8, 2 + r() * 6, t * (0.3 + r() * 0.22));
		fill(deep, darkC);
		line(`M${X - a + 2} ${y + 6} L${X - a - 12} ${n} L${X - b} 839`, lightC, 2.5);
		box(X - a - 4, y + t * 0.2, a * 2 + 8, 3, darkC);
	} };
	mesas([[0.25, 60, 120, 150], [0.36, 90, 92, 170], [0.45, 44, 74, 120], [0.53, 110, 60, 190], [0.64, 50, 116, 130], [0.7, 90, 84, 190]], pick('0 #7c3a86 1 #b8506f', '0 #efc4bb 1 #fbe3cf'), pick('#e8746e88', '#fff1dfaa'), pick('#5c2c7466', '#dba9b066'));
	mesas([[0.29, 74, 196, 170], [0.335, 20, 168, 62], [0.415, 60, 66, 170], [0.59, 64, 62, 150], [0.665, 62, 178, 160], [0.72, 24, 130, 70]], pick('0 #3c2160 1 #6e2e66', '0 #dc9a8c 1 #f3c6a8'), pick('#ff8a5c99', '#ffe0c4cc'), pick('#2818508c', '#b9788a77'));
	yield;
	// The wet road; by day pale and dusty
	box(0, 836, wide, 470, grad(0, 836, 0, 1300, pick('0 #7D3A66 .05 #4B2A62 .2 #2F2256 .6 #1C173F 1 #131030', '0 #F7DCC2 .1 #F5E2D2 .5 #EFDCD2 1 #E6D2CC')));
	times(90, () => { const x = rnd() * wide, y = 841 + rnd() * rnd() * 40, r = 7 + rnd() * 16; oval(x, y, r, r * 0.34, pick('#261a4acc', '#b5b48c99')); oval(x - r * 0.2, y - r * 0.16, r * 0.7, r * 0.22, pick('#5a3268aa', '#d3cfa3aa')); });
	times(420, () => { const y = 900 + rnd() * 400; oval(rnd() * wide, y, 2 + rnd() * (y - 850) * 0.05, 1, pick('#a98fe018', '#a5868a28')); });
	if (dark) times(64, (i) => oval(((i >> 2) * 0.618 % 1 + (rnd() - 0.5) * 0.06) * wide, 905 + (i >> 2) * 21 + rnd() * 8, (50 + i * 3) * (0.4 + rnd() * 0.5), 3.5 + i * 0.1, mix('#c4527c', '#3c3480', i / 64, 0.5)));
	yield;

	/* the right side: the pool, the motel and the sign */
	const front = next.front = surface(W, H);
	aim(front, 1);
	const wet = 'M1600 912 H3000 V1400 H1600Z', damp = 'M-500 912 H820 C760 1000 690 1120 600 1180 Q560 1400 -500 1400Z';
	// The deck around the pool, its border in the picture's own curve
	fill('M1690 905 C1740 990 1640 1060 1700 1140 C1760 1230 1900 1250 2060 1262 C2260 1276 2400 1290 2600 1300 L2600 905Z', grad(0, 905, 0, 1290, pick('0 #4a2f70 .5 #33265e 1 #1e1842', '0 #fdeedd .5 #f9e3d4 1 #efd2c8')));
	times(9, (i) => line(`M${1750 + i * 110} 905 L${1560 + i * 165} 1300`, pick('#1c153c66', '#d9b5a955'), 2));
	line('M1690 1150 H2600 M1790 1225 H2600', pick('#1c153c66', '#d9b5a955'), 2);
	line(POOL, pick('#120e2e', '#c89d9a'), 34); line(POOL, pick('#8f7fc4', '#fffaf0'), 25); line(POOL, pick('#3d8fa8', '#8fd0d0'), 5);
	within(POOL, () => {
		box(1780, 930, 820, 210, grad(0, 935, 0, 1120, pick('0 #0b5f86 .25 #0e8fa9 .65 #19bcc2 1 #4be0d2', '0 #1aa2b8 .2 #2fbfcb .7 #62d8d8 1 #a1ece2')));
		line('M1790 944 H2600', pick('#083a62', '#138093'), 26);
		if (dark) { halo(1905, 1030, 230, '#a8fff0', 0.75, 0.42); halo(2200, 1040, 250, '#a8fff0', 0.8, 0.36); halo(2510, 1036, 200, '#a8fff0', 0.6, 0.4); }
	});
	yield;
	// The motel, in perspective: z tells how far
	const X = (z) => 1250 + 1350 / z, Y = (z, y) => 812 + y / z, quad = (a, b, y1, y2, c) => fill(`M${X(a)} ${Y(a, y1)} L${X(b)} ${Y(b, y1)} L${X(b)} ${Y(b, y2)} L${X(a)} ${Y(a, y2)}Z`, c);
	quad(0.9, 3, -150, 93, grad(1700, 0, 2560, 0, pick('0 #7b3d7c 1 #5b3580', '0 #ffdcd2 1 #ffcfc8')));
	quad(0.9, 3, -150, -96, pick('#2a1a50aa', '#b88aa488'));
	quad(0.9, 3, 62, 93, pick('#2f2058', '#8fd0c0'));
	const doors = ['#f4877a', '#fad070', '#76dab8', '#bf9ef0', '#7bcaf2', '#f99abf'];
	times(6, (i) => {
		const z = 1.02 + i * 0.33, v = (t) => z + 0.33 * t;
		quad(v(0.06), v(0.4), -92, 93, pick('#241646', '#fff6ea'));
		quad(v(0.09), v(0.37), -86, 93, pick(mix(doors[i], '#3a1a5c', 0.34), doors[i]));
		quad(v(0.14), v(0.32), -74, 30, '#ffffff33');
		quad(v(0.48), v(0.92), -84, 24, pick('#241646', '#fff6ea'));
		quad(v(0.51), v(0.89), -78, 18, i % 4 === 2 && dark ? '#2c2a66' : grad(0, 750, 0, 830, pick('0 #ffc670 1 #ff8f4e', '0 #6fb3c6 1 #b6dfe2')));
		for (const t of [0.51, 0.55, 0.59, 0.77, 0.81, 0.85]) quad(v(t), v(t + 0.022), -78, 18, pick('#ffe7b0aa', '#fff8eecc'));
		if (dark) { const a = X(v(0.43)), b = Y(v(0.43), -70); halo(a, b, 95 / z, '#ffd08a', 0.9); oval(a, b, 7 / z, 9 / z, '#fff6d8'); } else oval(X(v(0.43)), Y(v(0.43), -66), 7 / z, 9 / z, '#fffaf0');
		line(`M${X(v(0))} ${Y(v(0), -150)} V${Y(v(0), 96)}`, pick('#a98fe0', '#ffffff'), 8 / z);
	});
	// Its flat roof, with a tube along the edge
	fill(`M2640 ${Y(0.97, -196)} L${X(3.1)} ${Y(3.1, -176)} L${X(3.1)} ${Y(3.1, -146)} L2640 ${Y(0.97, -148)}Z`, grad(0, 640, 0, 770, pick('0 #4a3486 1 #2b1f5c', '0 #ffffff 1 #f0dcd8')));
	tube({ p: [`M2640 ${Y(0.97, -160)} L${X(3.06)} ${Y(3.06, -156)}`] }, tint.aqua, 6, 0);
	if (dark) tube({ p: [`M2640 ${Y(0.97, -160)} L${X(3.06)} ${Y(3.06, -156)}`], k: 0.6 }, tint.aqua, 6, 1);
	yield;
	// Two steel posts
	for (const x of [2062, 2374]) { box(x, 120, 30, 788, grad(x, 0, x + 30, 0, pick('0 #6a58a8 .3 #3c2f74 .75 #1d1644 1 #c0487e', '0 #b79fb4 .4 #e9dcdf .7 #fff 1 #cdb8c4'))); box(x - 12, 892, 54, 16, pick('#2b2154', '#cbb6c0'), 4); }
	// The sheet metal behind the swimmer
	const panel = P('M1912 330 C1940 196 2070 136 2210 138 C2400 142 2500 290 2506 500 L2490 764 Q2486 806 2444 806 L1968 806 Q1920 806 1918 760 L1926 660Z');
	cast(panel, grad(0, 140, 0, 806, pick('0 #1b1a5c .5 #14306e .8 #0e4a7c 1 #0c5a80', '0 #bdeee6 .55 #8fdcd8 1 #58c0c8')), 22);
	within(panel, () => {
		times(15, (i) => line(`M1900 ${190 + i * 44} H2520`, pick('#0a0c3455', '#4fa9b244'), 2));
		fill('M1900 742 Q1942 712 1984 742 t84 0 84 0 84 0 84 0 84 0 84 0 84 0 V820 H1900Z', pick('#0c6c94', '#2ba6ba'));
	});
	line(panel, pick('#5a4cae', '#fff8ec'), 7);
	yield;
	// The diving board
	const board = { p: ['M2496 528 L2300 516', 'M2440 536 V730 M2472 538 V730', 'M2440 580 H2472 M2440 622 H2472 M2440 664 H2472 M2440 706 H2472'], g: [2456, 526] };
	const waves = [0, 1, 2].map((i) => ({ p: [`M${1944 + i * 26} ${744 + i * 21} q20 -22 40 0 ${'t40 0'.repeat(i ? 10 : 11)}`], g: [2104 + i * 66, 744 + i * 21, 2344 + i * 26, 744 + i * 21] }));
	for (let lit = 0; lit <= (dark ? 1 : 0); lit++) { tube(board, tint.orange, 6.5, lit); waves.forEach((v, i) => tube(v, i === 1 ? tint.mint : tint.aqua, 6.5, lit)); }
	for (let i = 0; i < 3; i++) { swimmer(i, 0); yield; }
	// The arrow
	const edge = arrowPath();
	cast(edge, grad(1800, 200, 2540, 600, pick('0 #a42a5c .5 #7c1f5e 1 #561a58', '0 #f27a62 .5 #e9604f 1 #d84e4c')));
	line(edge, pick('#3a1048', '#fff4e2'), pick(13, 12));
	tube({ p: [edge] }, tint.red, 7, 0);
	if (dark) tube({ p: [edge], g: [1772, 508, 1940, 508, 2250, 84, 2526, 560] }, tint.red, 7, 1);
	times(bulbX.length, (i) => { oval(bulbX[i], bulbY[i], 12, 12, pick('#3a1048', '#b23f40')); oval(bulbX[i], bulbY[i], 8.5, 8.5, pick('#c98a58', '#ffe9b0')); });
	yield;
	// The star's metal
	{ const p = P(); times(32, (i) => { const a = i * PI / 16 + 0.02, r = i % 2 ? 24 : i % 8 === 0 ? 118 : i % 4 ? 68 : 94; p.lineTo(2418 + cos(a) * r, 182 + sin(a) * r); }); p.closePath(); cast(p, pick('#4a3a90', '#fff6e4')); }
	times(3, (i) => star(i, 0));
	yield;
	if (dark) { mirror(GROUND, 0.1, wet, SMEAR); } else {
		g.save(); g.clip(P(wet)); fill('M2062 905 L1700 985 L1716 990 L2092 905Z M2374 905 L2010 985 L2026 990 L2404 905Z', '#a48ab455'); g.restore();
		within(POOL, () => { box(1780, 930, 820, 24, '#0c7c9455'); });
	}
	yield;
	// The ladder, the loungers and the parasol stand before the pool, on a canvas of their own
	const fore = next.fore = surface(W, 420 * S);
	aim(fore, 1, 0, H - 420 * S);
	line('M2236 984 V918 Q2236 900 2220 902 L2214 916 M2276 984 V918 Q2276 900 2260 902 L2254 916', pick('#2a2260', '#9aa6b8'), 8); line('M2236 984 V918 Q2236 900 2220 902 L2214 916 M2276 984 V918 Q2276 900 2260 902 L2254 916', pick('#d9d2ff', '#ffffff'), 3.5);
	const lounger = (x, y, s, c, flip) => placed(x, y, 0, s * flip, s, () => {
		oval(70, 36, 120, 9, pick('#0a072088', '#a48ab466'));
		line('M4 2 L-4 34 M104 2 L112 34 M-20 2 L112 2 L172 -62', pick('#a99fe0', '#ffffff'), 5);
		const cushion = 'M-20 -14 L108 -14 L164 -76 Q176 -84 182 -72 L120 2 L-20 2 Q-30 -6 -20 -14Z';
		fill(cushion, c); within(cushion, () => { times(6, (i) => fill(`M${-8 + i * 34} -90 h14 l-10 100 h-14Z`, pick('#ffe6d8bb', '#fffaf0'))); box(-40, -4, 240, 8, '#30185030'); });
		line('M-18 -14 L108 -14 L164 -76', pick('#ffc2dc', '#ffffff'), 2.5);
	});
	lounger(1858, 1184, 0.9, pick('#d8467c', '#f27a84'), 1);
	lounger(2226, 1222, 1, pick('#2b9fb0', '#4fbfc0'), 1);
	oval(2424, 1258, 190, 15, pick('#0a072077', '#a48ab455'));
	line('M2424 1040 V1254', pick('#8d80d0', '#ffffff'), 8); line('M2427 1060 V1250', pick('#4a3a90', '#cdb8c4'), 3);
	times(8, (i) => {
		const a = -cos(i * PI / 8) * 172, b = -cos((i + 1) * PI / 8) * 172, c = 1082 + sin(i * PI / 8) * 20, d = 1082 + sin((i + 1) * PI / 8) * 20;
		fill(`M2424 1004 Q${2424 + a * 0.8} 1018 ${2424 + a} ${c} Q${2424 + (a + b) / 2} ${(c + d) / 2 - 10} ${2424 + b} ${d} Q${2424 + b * 0.8} 1018 2424 1004Z`, i % 2 ? pick('#cfc3f0', '#fffaf0') : pick('#e2507e', '#f58a8a'));
	});
	oval(2424, 1001, 6, 8, tint.gold);
	yield;

	/* the left side: a palm, the wall with its neon, the soda machine, the cactus and the car */
	aim(front, 0);
	const trunk = 'M652 905 C664 700 690 520 742 306 L754 308 C714 520 694 700 690 905Z';
	fill(trunk, grad(650, 0, 760, 0, pick('0 #c4487a .25 #3c2160 1 #1c133c', '0 #a8795f .5 #d6a67e 1 #f2d2a6')));
	within(trunk, () => { for (let y = 320; y < 900; y += 15) line(`M640 ${y} q50 12 130 -4`, pick('#150e3466', '#8c5a5566'), 2.5); });
	crown(748, 308, 168, pick('#2a2068', '#4e8f70'), pick('#4f3a98', '#86b878'));
	yield;
	if (!dark) { fill('M0 905 H640 L560 985 H0Z', '#a48ab455'); }
	fill(WALL, grad(0, 140, 612, 905, pick('0 #2a1c58 .5 #38225f 1 #472864', '0 #ffd9d2 .6 #ffccc6 1 #fbc0bc')));
	within(WALL, () => {
		const a = P(), b = P();
		for (let r = 0, y = 140; y < 905; y += 17, r++) for (let x = r % 2 ? -22 : -44; x < 612; x += 44) { const q = rnd(); if (q < 0.2) a.rect(x + 1, y + 1, 42, 15); else if (q > 0.84) b.rect(x + 1, y + 1, 42, 15); }
		fill(a, pick('#1f154a88', '#f2b0ac66')); fill(b, pick('#54307588', '#fff0e677'));
		for (let r = 0, y = 140; y < 905; y += 17, r++) { let s = `M0 ${y} H612`; for (let x = r % 2 ? 22 : 0; x < 612; x += 44) s += ` M${x} ${y} v17`; line(s, pick('#170f3a', '#e8a8a4aa'), 1.8); }
		box(-10, 832, 640, 80, pick('#1d4466', '#86cdbd')); box(-10, 828, 640, 6, pick('#7fd8e0', '#fffaf0'));
		if (!dark) {  // the shadow of the eaves and of a palm that stands outside the picture
			fill('M-10 150 L612 120 L612 196 L-10 262Z', '#9a78ac66');
			g.globalAlpha = 0.5; crown(470, 330, 230, '#b28abf', '#b28abf'); line('M474 330 C440 540 400 720 392 905', '#b28abf', 24); g.globalAlpha = 1;
		} else box(0, 130, 612, 200, grad(0, 130, 0, 330, '0 #0e0a2ccc 1 #0e0a2c00'));
	});
	// The wall's edge of field stone
	const pier = 'M560 96 L640 84 L640 905 L560 905Z';
	fill(pier, pick('#3a2a66', '#f4dcc4'));
	within(pier, () => { for (let y = 90; y < 905;) { const t = 20 + rnd() * 20; for (let x = 556; x < 640;) { const l = 26 + rnd() * 34, q = rnd(); box(x + 2, y + 2, l - 4, t - 4, q < 0.33 ? pick('#4c3a80', '#e2b8a0') : q < 0.66 ? pick('#33265c', '#f9ead2') : pick('#6a3c78', '#eecbb0'), 5); x += l; } y += t; } });
	yield;
	// The roof that rises to the right
	fill('M-10 164 L690 84 L690 116 L-10 206Z', grad(0, 90, 0, 200, pick('0 #54429a 1 #2a1f5c', '0 #ffffff 1 #f2e0da'))); fill('M-10 150 L690 76 L690 88 L-10 166Z', grad(40, 0, 190, 0, pick('0 #2a2f6c 1 #3bb6bc', '0 #a6ddd6 1 #6cc6be')));
	const eaves = { p: ['M60 190 L680 108'], g: [360, 150], k: 0.7 };
	tube(eaves, tint.aqua, 6, 0); if (dark) tube(eaves, tint.aqua, 6, 1);
	yield;
	line('M182 650 V700 Q182 712 200 712 H344 M445 820 V846 H344 V712', pick('#0b0820', '#6d5a6c'), 2.6);
	box(326, 836, 60, 32, pick('#15102f', '#9a8a9a'), 4); box(330, 840, 52, 6, pick('#4a3f80', '#c9bcc6'), 2);
	palm(452, 822, 1.34, 0); yield;
	palm(338, 800, 0.72, 0); yield;
	flamingo(0);
	yield;
	// The soda machine
	placed(526, 905, 0, 1, 1, () => {
		const shell = 'M-52 0 V-206 Q-52 -236 -22 -236 H22 Q52 -236 52 -206 V0Z';
		fill(shell, grad(-52, 0, 52, 0, pick('0 #7c1f4e .2 #d8405c .6 #a82a54 1 #5c1a4c', '0 #c8484a .2 #f4746a .6 #ea5f58 1 #c9484c')));
		box(-52, -150, 104, 26, pick('#e8c8d8', '#fff8ea')); line('M-44 -202 Q-42 -227 -18 -228 H16', '#ffffffaa', 4);
		box(-40, -218, 80, 58, pick('#fff0d0', '#fffdf6'), 12); if (dark) halo(0, -188, 130, '#ffd9a0', 0.55);
		times(3, (i) => { fill(`M${-24 + i * 24 - 6} -166 v-22 q0 -6 3 -10 v-12 h6 v12 q3 4 3 10 v22Z`, ['#e8574a', '#f6a13b', '#38a89c'][i]); });
		box(-36, -112, 30, 92, pick('#16324e', '#3c7c8c'), 4); times(5, (i) => { oval(-21, -102 + i * 18, 8, 6.5, pick('#8adbe0', '#c8f0ea')); oval(-21, -102 + i * 18, 4, 3.3, '#e8574a'); });
		box(6, -112, 32, 40, pick('#cabfe6', '#f0e6e2'), 4); box(18, -104, 8, 3, '#2a1a36'); box(10, -58, 26, 32, pick('#1a0e30', '#7c2f3c'), 4); line('M30 -90 v10', pick('#4a3f80', '#8f7f90'), 4);
		
	});
	// The cactus
	placed(712, 912, 0, 1, 1, () => {
		const c = ['0,0,24 0,-120,27 2,-236,22 2,-262,16', '0,-96,15 -46,-98,15 -62,-120,15 -62,-184,12', '4,-132,14 44,-134,14 60,-156,14 60,-214,11'].map(nums);
		oval(-10, 2, 70, 8, pick('#0a072099', '#a48ab477'));
		g.beginPath(); g.rect(-200, -400, 400, 403); g.clip();
		fill(body(c, 0), pick('#1d4a5c', '#4f9a74'));
		within(body(c, 0), () => {
			fill(body(c.map((l) => l.map((v, i) => i % 3 ? v : v + 9)), -4), pick('#163450', '#79b981'));
			for (const o of [-16, -6, 5, 15]) line(`M${o} 0 C${o * 1.1} -100 ${o} -200 ${o * 0.5} -270`, pick('#0e2240', '#35785f'), 2.5);

		});
		line('M-24 -10 C-29 -100 -26 -200 -14 -268 M-76 -124 V-184 M47 -160 V-212', pick('#ff6fae', '#dff0b8'), 3);
		for (const [x, y] of [[2, -280], [-62, -198], [60, -227]]) times(5, (i) => oval(x + cos(i * 1.26) * 5, y + 2 + sin(i * 1.26) * 4, 4.5, 4.5, pick('#ff8cc0', '#ff7f9c')));
	});
	yield;
	// The ground in front: parking lines and puddles
	times(4, (i) => fill(`M${150 + i * 200} 940 h12 L${60 + i * 230} 1290 h-18Z`, pick('#b9a6e63c', '#ffffffcc')));
	const puddles = P(PUDDLES);
	if (dark) { fill(puddles, grad(0, 1130, 0, 1290, '0 #8a4a90 .4 #4b3a90 1 #2a2c78')); mirror(GROUND, 0.06, damp, SMEAR); mirror(GROUND, 0.1, puddles, SMEAR); }
	else { fill('M60 1106 C200 1096 640 1096 772 1108 C700 1136 60 1150 20 1130Z', '#8f78ac77'); }
	yield;
	aim(fore, 0, 0, H - 420 * S);
	car();
	if (dark) { mirror(ROAD, 0.07, 'M-10 1116 H980 V1300 H-10Z', [0.7, 0.76, 0.82]); mirror(ROAD, 0.2, puddles, [0.72, 0.78, 0.84]); }
	yield;

	/* what can change by itself, each on a layer of its own */
	const layer = (side, x, y, a, b, f, wetToo) => {
		const ox = shift(side) + x * S, oy = H - 1300 * S + y * S;
		const c = surface(a * S, b * S);
		aim(c, side, ox, oy);
		f();
		if (wetToo && dark) {
			mirror(GROUND, 0.085, side ? wet : damp, SMEAR);
			if (!side) mirror(GROUND, 0.11, puddles, SMEAR);
		}
		next.lit.push({ c: c.canvas, x: ox / dpr, y: oy / dpr, w: c.canvas.width / dpr, h: c.canvas.height / dpr });
	};
	if (dark) {
		for (let i = 0; i < 3; i++) { layer(1, [2040, 1930, 1830][i], 110, [520, 470, 350][i], 1190, () => swimmer(i, 1), 1); yield; }
		layer(0, -10, 200, 520, 1100, () => flamingo(1), 1); yield;
		layer(0, 140, 80, 720, 1220, () => palm(452, 822, 1.34, 1), 1); yield;
		layer(0, 130, 360, 420, 940, () => palm(338, 800, 0.72, 1), 1); yield;
	} else times(6, (i) => next.lit.push(null));
	for (let i = 0; i < 3; i++) { layer(1, 2230, 0, 330, 380, () => star(i, 1)); yield; }
	layer(0, 560, 940, 700, 280, () => {
		halo(770, 1020, 90, '#fff0c0', 1); oval(774, 1019, 11, 16, '#fffdf0');
		fill('M780 1012 C900 1010 1100 1040 1240 1090 C1240 1150 1000 1160 880 1130 C820 1110 790 1060 780 1030Z', grad(780, 0, 1230, 0, pick('0 #ffe9b080 1 #ffe9b000', '0 #ffe9b05c 1 #ffe9b000')));
		if (dark) halo(900, 1118, 260, '#ffe0a0', 0.6, 0.2);
	}); yield;
	layer(1, 0, 0, 90, 90, () => { halo(45, 45, 44, pick('#ffb44a', '#ffd34a'), 1); oval(45, 45, 9, 9, pick('#fff6dc', '#fffbe0')); });  // one bulb
	// The pool's net of light
	layer(1, 1700, 880, 960, 300, () => {
		const r = seeded(5); g.strokeStyle = pick('#d8fffa', '#ffffff');
		for (let y = 890; y < 1170; y += 7 + (y - 890) * 0.06) for (let x = 1690 + r() * 40; x < 2660;) { const l = 26 + r() * 44, t = (y - 870) * 0.03; g.globalAlpha = 0.15 + r() * 0.5; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + t * 2 * (r() < 0.5 ? 1 : -1), x + l, y + (r() - 0.5) * t); g.stroke(); x += l + r() * 34; }
		g.globalAlpha = 1;
	}); yield;

	/* the calm behind the text, from the window alone: nothing of it ends in a line */
	next.calm = [pick(0.6, 0.5), pick(0.7, 0.78)].map((a, n) => {
		g = surface(w / 4, h / 4); g.scale(0.25, 0.25);
		const lo = w / 2 - 464 - clamp((2000 - w) * 0.38, 0, 150), hi = w / 2 + 464 + clamp((w - 1050) / 2, 0, 125), soft = clamp(w * 0.16, 130, 420), q = g.createLinearGradient(0, 0, w, 0);
		times(65, (i) => { const x = i / 64 * w; q.addColorStop(i / 64, al('#000000', (CALM_CHAT ? TEXT_CALM : 0) * a * (w < 900 ? 1 : smooth(lo - soft * 0.75, lo + soft * 0.8, x) * (1 - smooth(hi - soft * 0.85, hi + soft * (0.9 - n * 0.3), x))))); });
		box(0, 0, w + 9, h + 9, q);
		g.globalCompositeOperation = 'source-in';
		box(0, 0, w + 9, h + 9, grad(0, 0, 0, h, pick('0 #14113C .45 #251B50 .64 #33204F .75 #241B48 1 #151233', '0 #B2DDF1 .3 #CDEAF3 .5 #E6F3F0 .64 #FDF3E4 1 #F8E9DF')));
		return g.canvas;
	});
	next.back = back.canvas; next.front = front.canvas; next.fore = fore.canvas;
	next.pool = P();
	const sx = (v) => w - (2560 - v) * S / dpr; next.X = sx; next.Y = (v) => h - (1300 - v) * S / dpr;
	next.pool.addPath(P(POOL), new DOMMatrix([S / dpr, 0, 0, S / dpr, sx(0), next.Y(0)]));
	next.dark = dark;
	return next;
}

const CHROME = ['0 #ffe6f4 .28 #b9a8f0 .46 #2a1c58 .56 #ff6fb4 .8 #ffb07a 1 #43307c', '0 #ffffff .3 #cfe9f4 .48 #7f8ba6 .56 #f6dccb .8 #fff 1 #a497ac'];
// The car, seen from its side, parked nose to the right
function car() {
	placed(60, ROAD, 0, 1, 1, () => {
		oval(362, 2, 372, 13, pick('#06041ccc', '#6d588866'));
		box(60, -60, 600, 40, '#120c2a', 10);
		// Through the windows
		fill(CABIN, pick('#171340', '#a9d9e2'));
		within(CABIN, () => { box(368, -152, 40, 40, pick('#3a1f58', '#e88a86'), 10); line('M424 -122 L412 -150 M402 -142 L422 -156', pick('#8d80d0', '#ffffff'), 4); fill('M250 -124 L296 -190 H322 L276 -124Z M384 -124 L420 -190 H432 L398 -124Z', pick('#ff6fb444', '#ffffff99')); });
		line('M345 -184 V-124', grad(0, -184, 0, -124, CHROME), 5);
		line('M214 -126 C246 -168 270 -190 310 -192 L402 -192 C434 -188 454 -152 470 -122', pick('#c9b4e6', '#fff8ea'), 11); line('M246 -160 C268 -184 284 -195 312 -196 L402 -196', pick('#ff9ccc', '#ffffff'), 3);
		// The body
		const paint0 = pick('0 #7ff0ea .1 #27a5b4 .34 #15728e .6 #0e4a70 .8 #1b3a72 1 #7c2c72', '0 #d8fbf2 .14 #7fdccf .5 #55c3bd .8 #3fa3a8 1 #6fb0ae');
		fill(CAR, grad(0, -158, 0, -24, paint0));
		within(CAR, () => {
			fill('M10 -104 C160 -112 330 -100 530 -88 L730 -84 L730 -76 L530 -74 C330 -66 150 -62 10 -60Z', pick('#d8c2ea', '#fffaf0'));
			if (dark) { halo(150, -130, 120, '#ff4fa3', 0.55, 0.4); halo(390, -116, 90, '#63f5a8', 0.35, 0.3); halo(640, -112, 90, '#ff9458', 0.55, 0.3); }
			fill('M8 -156 C70 -148 150 -130 214 -112 L200 -104 C130 -120 60 -128 20 -124Z', pick('#06304e88', '#2f8f9466'));
			line('M345 -122 V-34 M236 -122 C230 -90 232 -60 240 -34 M458 -122 C466 -90 466 -60 458 -34', pick('#0a2a4a', '#2f7f86'), 2);
		});
		line('M12 -105 C160 -113 330 -101 530 -89 L724 -85', grad(0, -112, 0, -84, CHROME), 5); line('M12 -60 C150 -62 330 -66 530 -74 L722 -77', grad(0, -78, 0, -58, CHROME), 4);
		line('M4 -158 C70 -152 150 -139 215 -125 L455 -123 C560 -122 664 -116 708 -104', pick('#d6fffb', '#ffffff'), 3.5);
		line('M474 -122 L486 -136', grad(0, -140, 0, -120, CHROME), 4); oval(488, -139, 8, 6, grad(0, -146, 0, -132, CHROME));
		// The tail lights, bullets in the fin
		for (const y of [-118, -101]) { oval(18, y, 15, 7.5, grad(0, y - 8, 0, y + 8, CHROME)); oval(9, y, 12, 6, '#ff3b46'); if (dark) halo(6, y, 60, '#ff3b46', 0.5); }
		// The headlight under its hood, and the bumpers
		oval(708, -93, 13, 15, grad(0, -108, 0, -78, CHROME)); oval(713, -92, 9, 12, pick('#fff0c8', '#fffdf0')); line('M690 -108 Q716 -110 724 -96', grad(0, -112, 0, -94, CHROME), 5);
		for (const [a, b] of [[-6, 74], [640, 92]]) { box(a, -58, b, 24, grad(0, -58, 0, -34, CHROME), 12); }
		oval(726, -46, 12, 10, grad(0, -56, 0, -36, CHROME));
		line('M214 -30 H512', grad(0, -34, 0, -24, CHROME), 7);
		for (const x of [166, 560]) {
			oval(x, -36, 38, 38, '#17102e'); oval(x, -36, 29, 29, pick('#dccff2', '#fffdf6')); oval(x, -36, 20, 20, '#2a1c40'); oval(x, -36, 18, 18, grad(0, -54, 0, -18, CHROME)); oval(x, -36, 7, 7, pick('#ff6fa8', '#f0685f'));
			line(`M${x - 46} -30 A46 46 0 1 1 ${x + 46} -30`, grad(0, -84, 0, -24, CHROME), 3.5);
		}
	});
}

/* ── every frame ── */
function put(i, a) { const l = scene.lit[i]; if (l && a > 0.004) { ctx.globalAlpha = min(1, a); ctx.drawImage(l.c, l.x, l.y, l.w, l.h); } }

function animate(dt) {
	const busy = state !== 'idle', writing = state === 'writing', ease = (v, to, t) => v + (to - v) * min(1, dt / t);
	run = ease(run, busy && !writing ? 1 : 0, 0.8);
	swim = ease(swim, writing ? 1 : 0, 0.9);
	bulbs = (bulbs + dt * (1.1 + 4.4 * run)) % 5040;
	dive = (dive + dt / (REST_DIVE + (DIVE_TIME - REST_DIVE) * swim)) % 1;
	const phase = floor(dive * 4);
	times(3, (i) => level[i] = ease(level[i], reduced ? 0.8 : phase === i ? 1 : REST_LIGHT, 0.35));
	if (phase === 3 && wasPhase !== 3 && !reduced && (dark || writing || random() < 0.3)) splash = 0;
	wasPhase = phase;
	if (splash >= 0 && (splash += dt) > 4) splash = -1;
	if (finale >= 0 && (finale += dt) > 6) finale = -1;
	if (dip >= 0 && (dip += dt) > 1.9) dip = -1;
	if (DIP_EVERY && !reduced && (dipWait -= dt) < 0) { dip = 0; dipWho = floor(random() * 3); dipWait = DIP_EVERY * (0.6 + random() * 0.8); }
}

function drawPool(z) {
	const { X, Y } = scene;
	ctx.save();
	ctx.clip(scene.pool);
	// Two nets of light that drift over each other
	{
		const a = scene.dark ? 0.34 : 0.62, l = scene.lit[11];
		times(2, (i) => { ctx.globalAlpha = a * (0.75 + 0.25 * sin(time * 0.7 + i * 2)); ctx.drawImage(l.c, l.x + sin(time * (0.23 + i * 0.09) + i * 2) * 26 * z, l.y + cos(time * 0.31 + i * 3) * 5 * z - i * 6 * z, l.w, l.h); });
	}
	ctx.strokeStyle = '#ffffff';
	const at = X(2003), deep = Y(1030);
	for (let i = 0; i < 4; i++) {
		const age = splash >= 0 ? splash - i * 0.45 : -1;
		if (age <= 0 || age > 2.6) continue;
		const t = age / 2.6, r = (20 + 190 * t) * z;
		ctx.globalAlpha = 0.85 * (1 - t) ** 1.4; ctx.lineWidth = (4 - 2.6 * t) * z;
		ctx.beginPath(); ctx.ellipse(at, deep, r, r * 0.24, 0, 0, TAU); ctx.stroke();
	}
	ctx.restore();
	if (splash >= 0 && splash < 1.3) {  // the drops
		const t = splash;
		for (let i = 0; i < 26; i++) {
			const u = i * 0.618 % 1 - 0.5, v = (120 + i * 0.755 % 1 * 220) * (1 - u * u * 2), x = u * (30 + 230 * t), y = v * t - 230 * t * t;
			if (y < -4) continue;
			ctx.globalAlpha = 0.95 * (1 - t / 1.3);
			oval(at + x * z, deep - y * z, (3.6 - i % 3) * z, (5 - i % 3) * z, '#e0fffb');
		}
	}
}

function draw() {
	const z = S / dpr, { X, Y } = scene, night = scene.dark;
	g = ctx;
	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1;
	ctx.drawImage(scene.back, 0, 0, w, h);
	ctx.drawImage(scene.calm[0], 0, 0, w, h);
	ctx.drawImage(scene.front, 0, 0, w, h);
	drawPool(z);
	if (night) ctx.globalCompositeOperation = 'lighter';
	const low = dip >= 0 ? 1 - 0.62 * sin(PI * clamp(dip / 1.9, 0, 1)) ** 2 : 1;
	times(3, (i) => { put(i, level[i]); put(3 + i, (dipWho === i ? low : 1) * (0.95 + 0.05 * sin(time * 0.9 + i * 2))); });
	// The star: quiet at rest, from the middle out at the end
	times(3, (i) => {
		const f = finale < 0 ? 0 : smooth(i * 0.5, i * 0.5 + 0.6, finale) * (1 - smooth(3.6 + i * 0.3, 5.3 + i * 0.3, finale)), rest = night ? 0.34 + 0.07 * sin(time * 0.6 - i) : 0;
		put(6 + i, (rest + (1 - rest) * f));
	});
	if (finale >= 0) put(9, 0.95 * (sin(PI * clamp(finale / 1.1, 0, 1)) ** 2 + sin(PI * clamp((finale - 1.3) / 1.1, 0, 1)) ** 2));
	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1;
	ctx.drawImage(scene.fore, 0, h - 420 * z, w, 420 * z);
	if (night) ctx.globalCompositeOperation = 'lighter';
	// The bulbs: every third one shines and the light walks toward the arrow's tip
	const l = scene.lit[10], n = bulbX.length;
	for (let i = 0; i < n; i++) {
		const wave = 0.5 + 0.5 * cos((i - bulbs) * TAU / 6), a = night ? 0.5 + 0.1 * wave + run * (wave * 0.85 - 0.45) : run * wave;
		if (a < 0.02) continue;
		const r = (34 + 12 * run * wave) * z;
		ctx.globalAlpha = a;
		ctx.drawImage(l.c, X(bulbX[i]) - r, Y(bulbY[i]) - r, r * 2, r * 2);
	}
	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1;
	ctx.drawImage(scene.calm[1], 0, 0, w, h);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (job) {  // a few steps of the new picture, while the old one stays
		const t = performance.now();
		let r;
		do r = job.next(); while (!r.done && performance.now() - t < (scene ? 7 : 50));
		if (r.done) { snap = scene || snap ? copy() : null; fade = snap ? 1 : 0; scene = r.value; job = null; sc = null; held = 0; }
	}
	if (!scene) return;
	const live = !reduced && (state !== 'idle' || finale >= 0 || splash >= 0 || fade > 0);
	if (!live && now - held < 46) return;
	held = now;
	const dt = min((now - last) / 1000, 0.1);
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.25 : 1)) % 6283;
	animate(dt * SPEED);
	const pen = g;
	draw();
	g = pen;
	if (fade > 0) { ctx.globalAlpha = smooth(0, 1, fade); ctx.drawImage(snap, 0, 0, w, h); fade -= dt / 0.6; if (fade <= 0) snap = null; }
}
function copy() { const c = surface(canvas.width, canvas.height); c.drawImage(canvas, 0, 0); return c.canvas; }

function size(d) {
	const old = scene || snap ? copy() : null;
	w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
	canvas.width = max(1, round(w * dpr)); canvas.height = max(1, round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	if (old) { ctx.drawImage(old, 0, 0, w, h); snap = old; }
	S = clamp(min(h / 1300, w / 2320), 0.4, 3) * dpr;
	scene = null;
	job = paint();
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			size(d);
			requestAnimationFrame(frame);
			break;
		case 'resize': if (ctx) size(d); break;
		case 'theme': theme = d; dark = d.dark !== false; if (w) job = paint(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'activity':
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) finale = 0;
			if (d.state === 'writing' && state !== 'writing') dive = 0;
			state = d.state;
			break;
	}
};
