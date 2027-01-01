/**
 * Title: Robot Workshop
 * Description: A friendly robot at its workbench, a rainy evening in Dark and a sunny day in Light. It thinks with the AI, builds a robot bird while the AI writes, and the bird takes off when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // speed (0-3)
const SCENE_SIZE   = 1;     // size of the scene (0.6-1.3)
const LOOK         = 1;     // how far the eyes follow you (0-1)
const BLINK_EVERY  = 6;     // seconds between blinks (2-30)
const SHELF_BLINK  = 9;     // the same for the shelf (2-60)
const EAR_EVERY    = 26;    // seconds between twitches of the dog's ear (5-120)
const GLOW         = 1;     // strength of the glow (0-1.5)
const RAIN         = 46;    // drops of rain, in Dark only (0-90)
const DUST         = 34;    // specks of dust (0-80)
const SPARKS       = 1;     // sparks at work (0-2)
const PARTS_AFTER  = 160;   // letters per part of the bird (40-800)
const TEXT_CALM    = 1;     // fade behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // use the theme's accents
const COLOR_A      = '#ffa04a';  // stripes and warm light
const COLOR_B      = '#5fdfe4';  // cool eyes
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

const { max, min, abs, sin, cos, round, ceil, PI, hypot, floor, exp, random } = Math, TAU = PI * 2, now_ = () => performance.now();
let canvas, ctx, last = 0, held = 0, time = 0, reduced = false, theme = null, dark = true, goal = null;
// What a picture needs. The one on screen and the one in the making each have their own set
let w = 0, h = 0, dpr = 1, u = 1, S = 1, g, LX = 1, OX = 0, OY = 0, LM = null, M, narrow = false, night = true, R = {};
const keep = () => [w, h, dpr, u, S, g, LX, OX, OY, LM, M, narrow, night, R];
const use = (a) => { [w, h, dpr, u, S, g, LX, OX, OY, LM, M, narrow, night, R] = a; };
let making = null, made = null, ready = false, old = null, oldA = 0, open = false;
let state = 'idle', think = 0, work = 0, joy = 0, joyFor = 0, chars = 0, blink = 9, blinkIn = 3, earAge = 9, earIn = 8, mx = -1e4, my = 0, seen = 9, gx = 0, gy = 0, shelfIn = 4, wave = -1, jab = 0, sparkIn = 0;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (s) => { const n = parseInt(String(s).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
const seeded = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
const W = [255, 255, 255];
function vivid(c, s, l) { const a = max(...c), b = min(...c), k = a - b || 1; return c.map((v) => 255 * clamp(l + ((v - b) / k - 0.5) * s, 0, 1)); }

// A new sheet to draw on, and a path from its text
const sheet = (w, h) => new OffscreenCanvas(max(1, ceil(w)), max(1, ceil(h))).getContext('2d');
const way = (d) => d instanceof Path2D ? d : new Path2D(d);

// Shapes: a path with its box
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return { p, x, y, w, h }; };
const el = (x, y, a, b = a) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, TAU); return { p, x: x - a, y: y - b, w: a * 2, h: b * 2 }; };
const pa = (d, x, y, w, h) => ({ p: new Path2D(d), x, y, w, h });
const fill = (s, c, a) => { g.fillStyle = css(c, a); g.fill(s.p || s); };

// A round gradient around x, y, from a list of places, colors and strengths
function radial(q, x, y, r, list, r0 = 0, x0 = x, y0 = y) { const f = q.createRadialGradient(x0, y0, r0, x, y, r); list.forEach((e) => f.addColorStop(e[0], css(e[1], e[2]))); q.fillStyle = f; return f; }

// Only the shadow of a path: a soft shape. With `hole` it is the light or dark that creeps in over the edge
function soft(s, c, blur, dx = 0, dy = 0, hole) {
	g.save();
	if (hole) g.clip(s.p);
	g.shadowColor = c; g.shadowBlur = blur * S; g.shadowOffsetX = 9000 + dx * S; g.shadowOffsetY = dy * S;
	const t = g.getTransform(); t.e -= 9000; g.setTransform(t);
	const p = new Path2D(s.p);
	if (hole) p.rect(s.x - 99, s.y - 99, s.w + 198, s.h + 198);
	g.fillStyle = '#000'; g.fill(p, 'evenodd');
	g.restore();
}

// One solid thing of painted metal, wood or rubber. kind: b ball, c standing cylinder, t lying tube, f flat
function solid(s, c, kind = 'f', o = {}) {
	const m = min(s.w, s.h), hi = mix(c, M.key, 0.45), lo = mix(c, M.shade, 0.55), deep = mix(c, M.shade, 0.8), cast = o.cast === undefined ? 16 : o.cast;
	let f;
	if (kind === 'b') {
		f = radial(g, s.x + s.w * (0.5 + LX * 0.05), s.y + s.h * 0.45, max(s.w, s.h) * 0.68, [[0, hi], [0.38, c], [0.78, lo], [1, deep]], m * 0.03, s.x + s.w * (0.5 + LX * 0.22), s.y + s.h * 0.24);
	} else if (kind === 'c' || kind === 't') {
		f = kind === 't' ? g.createLinearGradient(0, s.y, 0, s.y + s.h) : LX > 0 ? g.createLinearGradient(s.x + s.w, 0, s.x, 0) : g.createLinearGradient(s.x, 0, s.x + s.w, 0);
		[[0, mix(c, lo, 0.5)], [0.1, c], [0.24, hi], [0.42, c], [0.8, lo], [0.94, deep], [1, lo]].forEach((k) => f.addColorStop(k[0], css(k[1])));
	} else {
		f = g.createLinearGradient(s.x + (LX > 0 ? s.w : 0), s.y, s.x + (LX > 0 ? s.w * 0.3 : s.w * 0.7), s.y + s.h);
		f.addColorStop(0, css(mix(c, hi, 0.6))); f.addColorStop(0.45, css(c)); f.addColorStop(1, css(mix(c, lo, 0.8)));
	}
	if (cast) soft(s, css(M.cast, night ? 0.6 : 0.34), cast, -LX * cast * 0.6, cast * 0.8);
	g.fillStyle = f; g.fill(s.p);
	if (o.tx) wear(s, c, o.tx);
	soft(s, css(deep, 0.75), m * 0.22, LX * m * 0.05, -m * 0.07, 1);
	soft(s, css(mix(hi, W, 0.3), 0.6), min(10, m * 0.1), -LX * min(5, m * 0.045), min(6, m * 0.05), 1);
	if (m > 14) soft(s, css(mix(hi, W, 0.55), 0.85), 1.2, -LX * 1.3, 1.5, 1);
	if (m > 40) soft(s, css(M.rim, 0.5), 3, LX * 2.2, -1.6, 1);
}

// Chipped paint, scratches and dents
function wear(s, c, n) {
	const r = seeded(floor(s.x * 7 + s.y * 3 + 11));
	g.save(); g.clip(s.p);
	for (let i = 0; i < n; i++) {
		const x = s.x + r() * s.w, y = s.y + r() * s.h, k = r();
		if (k < 0.5) {
			g.strokeStyle = css(mix(c, k < 0.25 ? W : M.shade, 0.5), 0.35); g.lineWidth = 1 + r();
			g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 34, y + (r() - 0.3) * 16); g.stroke();
		} else if (k < 0.8) {
			g.fillStyle = css(mix(M.rust, c, 0.25), 0.75); g.beginPath();
			for (let a = 0; a < 7; a++) { const q = (2 + r() * 4) * (k < 0.6 ? 1.3 : 0.7); g.lineTo(x + cos(a / 7 * TAU) * q * 1.3, y + sin(a / 7 * TAU) * q); }
			g.fill();
		} else {
			const q = 9 + r() * 12;
			for (const d of [1, -1]) { radial(g, x, y, q, [[0, d > 0 ? M.shade : M.key, 0.3], [1, M.shade, 0]], 0, x + LX * d * q * 0.3, y - d * q * 0.3); g.fillRect(x - q, y - q, q * 2, q * 2); }
		}
	}
	g.restore();
}

// A round bar or hose along a path
function tube(d, wide, c, ribs, k = g) {
	const p = way(d);
	k.save(); k.lineCap = ribs ? 'butt' : 'round'; k.lineJoin = 'round';
	const t = k.getTransform(), line = (col, a, off) => { k.setTransform(t); k.translate(LX * off * wide, -off * wide); k.strokeStyle = col; k.lineWidth = wide * a; k.stroke(p); };
	line(css(mix(c, M.shade, 0.75)), 1, 0);
	line(css(mix(c, M.shade, 0.35)), 0.8, 0.05);
	line(css(c), 0.58, 0.1);
	line(css(mix(c, M.key, 0.5)), 0.26, 0.17);
	if (ribs) { k.setLineDash([ribs * 0.34, ribs * 0.66]); line(css(M.shade, 0.55), 1.02, 0); k.lineDashOffset = -ribs * 0.34; k.setLineDash([ribs * 0.16, ribs * 0.84]); line(css(mix(c, W, 0.5), 0.22), 0.8, 0.06); }
	k.restore();
}
const line = (d, c, a, t) => { g.strokeStyle = css(c, a); g.lineWidth = t; g.lineCap = g.lineJoin = 'round'; g.stroke(way(d)); };
const seam = (d) => { line(d, M.shade, 0.6, 3); g.save(); g.translate(-LX, 2.2); line(d, W, 0.3, 1.2); g.restore(); };
const rivets = (...q) => { for (let i = 0; i < q.length; i += 2) { fill(el(q[i] - LX * 2, q[i + 1] + 2.5, 6.5), M.shade, 0.5); fill(el(q[i], q[i + 1], 5.5), mix(M.steel, M.shade, 0.3)); fill(el(q[i] + LX * 1.2, q[i + 1] - 1.4, 3.4), mix(M.steel, M.key, 0.6)); } };
function gloss(x, y, a, b, r, k) {
	g.save(); g.translate(x, y); g.rotate(r); g.scale(1, b / a);
	radial(g, 0, 0, a, [[0, W, k], [0.5, W, k * 0.45], [1, W, 0]]); g.fillRect(-a, -a, a * 2, a * 2); g.restore();
}
const within = (s, f) => { g.save(); g.clip(s.p); f(); g.restore(); };
const knob = (x, y, r, c, cast = 6) => solid(el(x, y, r), c, 'b', { cast });

// A picture of one thing, lit by the light of the room
function* sprite(x, y, sw, sh, f, lit = 1) {
	const was = g; g = sheet(sw * S, sh * S); const c = g.canvas; g.setTransform(S, 0, 0, S, -x * S, -y * S);
	const it = f(); if (it && it.next) yield* it;
	if (lit) { yield; shine(OX + x * u, OY + y * u); }
	yield; g = was; return { c, x, y, w: sw, h: sh };
}
function shine(sx, sy) {
	const c = g.canvas, k = sheet(c.width, c.height); k.drawImage(c, 0, 0);
	g.setTransform(1, 0, 0, 1, 0, 0);
	// Drawn over itself it is solid up to its soft edges, or the light would show in them
	for (let i = 0; i < 5; i++) g.drawImage(c, 0, 0);
	g.globalCompositeOperation = 'multiply'; g.drawImage(LM, -sx * dpr, -sy * dpr, w * dpr, h * dpr);
	g.globalCompositeOperation = 'destination-in'; g.drawImage(k.canvas, 0, 0); g.globalCompositeOperation = 'source-over';
}
const left = () => { LX = 1; OX = narrow ? -470 * u : 0; OY = h - 1300 * u; };
const right = () => { LX = -1; OX = w - 2560 * u; OY = h - 1300 * u; };
const at = (c) => c.setTransform(S, 0, 0, S, OX * dpr, OY * dpr);

function glowOf(c) {
	const q = sheet(128, 128);
	radial(q, 64, 64, 64, [[0, c, 0.75], [0.2, c, 0.42], [0.5, c, 0.12], [1, c, 0]]); q.fillRect(0, 0, 128, 128); return q.canvas;
}

const TONES = 'teal,3fa8a4,56bdb2 cream,f3e2bf,fff0d2 steel,a9b9c4,c3d0d6 brass,dca650,eebc62 wood,b5744a,d99f68 pale,cf9560,ecc08a plum,8a4a78,b9769c red,dc5648,f0705a sky,5d9fd0,7cc4ec mint,86cfae,a5e0c4 yellow,f2bd4c,ffcf5e leaf,63b565,74c76c rubber,3c4560,5f6a85 rust,8a4a34,b87350 key,ffe9c0,fffdf0 shade,140f38,5c5590 cast,04041a,6a5a8c rim,7fd6f0,d6f0ff print,3f8cc0,5aa6e6 wall,4d7f88,fff4de floor,8a5a50,e9c296 peg,4f9a94,a9dcc8';
function colors() {
	const t = FOLLOW_THEME && theme && theme.colors, A = rgb(t ? t.accent : COLOR_A), B = rgb(t ? t.accent2 : COLOR_B);
	M = {
		orange: vivid(A, 0.8, night ? 0.56 : 0.6), glow: vivid(B, 0.62, 0.66), amber: mix(vivid(A, 0.84, 0.58), [255, 214, 120], 0.45), glass: rgb('#0b2230')
	};
	// Each color by its name, in Dark and in Light
	for (const t of TONES.split(' ')) { const [k, d, l] = t.split(','); M[k] = rgb('#' + (night ? d : l)); }
	M.cGlow = css(mix(M.glow, W, 0.15)); M.cAmber = css(M.amber); M.cHot = css(mix(M.amber, W, 0.5)); 
}

// The light of the room, small and soft; everything is multiplied by it
function lights() {
	const q = sheet(w / 4, h / 4); LM = q.canvas;
	q.fillStyle = night ? '#3d4870' : '#f3eefa'; q.fillRect(0, 0, w, h);
	const spot = (x, y, r, c, a) => { const X = (OX + x * u) / 4, Y = (OY + y * u) / 4, R = r * u / 4; radial(q, X, Y, R, [[0, 1], [0.25, 0.72], [0.55, 0.27], [0.8, 0.07], [1, 0]].map((e) => [e[0], rgb(c), a * e[1]])); q.fillRect(0, 0, w, h); };
	q.globalCompositeOperation = 'lighter'; right();
	if (night) {
		spot(1920, 800, 900, '#ffb060', 0.85); spot(1890, 860, 360, '#ffd090', 0.9); spot(2205, 430, 420, '#9cacac', 0.62); spot(2500, 300, 420, '#d06a70', 0.3);
		left(); spot(700, 330, 520, '#5f90b8', 0.5); spot(250, 980, 460, '#c8b098', 0.85); spot(300, 440, 480, '#f09c58', 0.95); spot(740, 1120, 380, '#f0a070', 0.85);
	} else {
		spot(1900, 760, 900, '#fff0cc', 0.24); left(); spot(760, 380, 1400, '#fff0c0', 0.3);
		q.globalCompositeOperation = 'multiply'; spot(0, 1250, 760, '#a79fdc', 0.45); right(); spot(2640, 1200, 800, '#a79fdc', 0.45);
	}
}

/* ── The room ── */
function* room() {
	const H = h / u, WW = w / u, y0 = 1300 - H, r = seeded(5);
	g.setTransform(S, 0, 0, S, 0, OY * dpr);
	fill(rr(0, y0, WW, H, 0), M.wall);
	// By day the sun falls through the window across the wall
	if (!night && !narrow) for (const a of [0, 112]) { g.globalAlpha = 0.55; soft(pa(`M${580 + a} 420L${676 + a} 300L${1500 + a * 2.6} 1166H${1120 + a * 2.6}Z`), '#fffdf2', 34); }
	g.globalAlpha = 1;
	// The floor
	LX = 1; fill(rr(0, 1196, WW, 110, 0), M.floor);
	for (let k = 0; k < 4; k++) { const y = 1206 + k * k * 9 + k * 12; fill(rr(0, y, WW, 2.5, 0), M.shade, 0.22); fill(rr(0, y + 2.5, WW, 1.5, 0), W, 0.16); for (let x = r() * 200; x < WW; x += 260 + r() * 260) fill(rr(x, y, 2.5, 21 + k * 18, 0), M.shade, 0.2); }
	solid(rr(-20, 1166, WW + 40, 32, 5), mix(M.wall, night ? M.teal : M.pale, 0.35), 't', { cast: 8 });
	yield;
}

/* ── Left: the shelf, the window, the television, the dog ── */
const EYES = [[170, 262, 27, 1], [306, 214, 23, 0], [442, 236, 27, 1], [170, 474, 27, 0], [314, 456, 34, 1], [450, 434, 22, 0], [160, 668, 30, 1], [446, 656, 25, 0]];
function socket(x, y, r) { knob(x, y, r + 8, M.brass); fill(el(x, y, r), M.glass); }
function* shelf() {
	solid(rr(84, 128, 440, 622, 10), mix(M.wood, M.shade, 0.42), 'f', { cast: 34 }); yield;
	for (let x = 156; x < 520; x += 62) seam(`M${x} 140V740`);
	const foot = (x, y, n = 2, k = 20) => { for (let i = 0; i < n; i++) solid(rr(x + (i - (n - 1) / 2) * k * 1.7 - k / 2, y - 16, k, 16, 5), M.rubber, 'f', { cast: 5 }); }, bar = (d, c = M.steel, t = 11) => tube(d, t, c), band = (s, y, t, c = M.cream) => within(s, () => { fill(rr(s.x, y, s.w, t, 0), c, 0.92); fill(rr(s.x, y + t, s.w, 2.5, 0), M.shade, 0.3); });
	let s;
	// Top row: a ball, a bottle on a wheel, a box on a spring
	bar('M218 262Q246 262 240 222'); knob(240, 216, 12, M.orange); foot(170, 332, 2, 26); solid(el(170, 262, 60), M.mint, 'b', { tx: 16 }); bar('M112 262Q100 290 116 306', M.red, 5); seam('M115 284Q170 312 225 284'); socket(170, 262, 27); yield;
	solid(el(306, 316, 20, 16), M.rubber, 'b'); s = pa('M258 292V216Q258 170 306 170Q354 170 354 216V292Q306 312 258 292Z', 258, 170, 96, 130); solid(s, M.orange, 'c', { tx: 12 }); band(s, 262, 15); socket(306, 214, 23); yield;
	solid(rr(410, 318, 64, 14, 6), M.plum); tube('M442 318V274', 30, M.steel, 9); solid(rr(394, 196, 96, 82, 20), M.cream, 'f', { tx: 12 }); bar('M442 196V174', M.steel, 6); knob(442, 168, 9, M.red); socket(442, 236, 27); yield;
	// Middle row: a dome with a rotor, a big head without its lid, a tin can
	foot(170, 537, 3, 20); solid(pa('M108 520Q104 420 170 418Q236 420 232 520Q170 534 108 520Z', 106, 418, 128, 112), M.sky, 'b', { tx: 14 }); bar('M170 418V398', M.steel, 7); solid(el(146, 394, 30, 7), M.orange, 't'); solid(el(194, 396, 30, 7), M.orange, 't'); socket(170, 474, 27); yield;
	tube('M296 408V384', 15, M.steel, 6); bar('M330 410Q336 380 356 388', M.red, 5); bar('M316 406Q314 372 328 372', M.glow, 5); solid(rr(276, 518, 76, 18, 7), M.wood); solid(pa('M252 446Q262 400 270 404Q314 416 358 404Q374 420 376 456Q374 522 314 522Q252 520 252 446Z', 252, 400, 124, 122), M.yellow, 'b', { tx: 14 }); socket(314, 456, 34); yield;
	bar('M412 470Q390 460 394 430'); knob(394, 424, 10, M.steel); bar('M490 480Q510 490 504 512'); foot(450, 537); s = rr(410, 396, 80, 128, 12); solid(s, M.red, 'c', { tx: 12 }); band(s, 484, 9); band(s, 500, 9); solid(rr(404, 390, 92, 15, 7), M.steel, 't'); socket(450, 434, 22); yield;
	// Bottom row: a cube, a crate of parts, an egg
	foot(160, 734, 2, 24); s = rr(106, 612, 108, 108, 24); solid(s, M.teal, 'f', { tx: 16 }); band(s, 624, 10, M.orange); solid(el(108, 668, 11, 20), M.steel, 'b'); rivets(124, 704, 196, 704); socket(160, 668, 30); yield;
	gear(284, 646, 30, M.brass); gear(336, 654, 22, M.steel); tube('M352 668Q372 620 346 612', 12, M.teal); solid(rr(240, 666, 130, 68, 6), M.pale); seam('M242 690H368M242 712H368'); yield;
	foot(446, 734); s = el(446, 664, 46, 60); solid(s, M.cream, 'b', { tx: 10 }); band(s, 600, 24, M.orange); gloss(462, 622, 16, 9, 0.3, 0.6); socket(446, 656, 25); yield;
	for (const y of [332, 537, 734]) solid(rr(78, y, 452, 19, 5), M.pale, 't', { cast: 14 });
	solid(rr(72, 116, 464, 20, 7), M.pale, 't', { cast: 12 }); yield;
	for (const x of [76, 512]) solid(rr(x, 130, 20, 628, 6), M.wood, 'f', { cast: 10 });
	yield;
}
function gear(x, y, r, c) {
	let d = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = i % 4 < 2 ? r : r * 0.78; d += (i ? 'L' : 'M') + (x + cos(a) * q) + ' ' + (y + sin(a) * q); }
	solid(pa(d + 'Z', x - r, y - r, r * 2, r * 2), c, 'f', { cast: 6 }); fill(el(x, y, r * 0.28), M.shade, 0.75);
}
function view() {
	fill(rr(540, 190, 300, 280, 0), rgb('#6fc4f4')); soft(rr(520, 300, 340, 300, 0), css(rgb('#aee2fb')), 44); soft(rr(520, 380, 340, 300, 0), css(rgb('#eefaf2')), 44);
	for (const [x, y, q] of [[620, 290, 1], [740, 250, 0.8]]) for (const [a, b, e] of [[0, 0, 26], [26, -12, 30], [56, 0, 24], [28, 8, 30]]) fill(el(x + a * q, y + b * q, e * q), W);
	fill(new Path2D('M540 400Q620 350 700 392Q780 428 850 372V470H540Z'), rgb('#a5dcb4')); fill(new Path2D('M540 430Q640 388 740 424Q800 444 850 410V470H540Z'), rgb('#73c48c'));
	for (const [x, y] of [[640, 402], [664, 398], [744, 412]]) { fill(rr(x - 9, y, 20, 18, 1), rgb('#fff6e0')); fill(new Path2D(`M${x - 13} ${y}L${x + 1} ${y - 12}L${x + 15} ${y}Z`), rgb('#f08a5c')); fill(rr(x - 3, y + 5, 7, 7, 1), rgb('#7cc4ec')); }
}
function* windowPane() {
	const s = el(690, 330, 128);
	solid(el(690, 330, 152), M.pale, 'b', { cast: 26, tx: 10 }); yield;
	g.save(); g.clip(s.p); yield* view(); if (night) fill(rr(540, 190, 300, 280, 0), rgb('#101c66'), 0.76); g.restore();
	soft(s, css(M.shade, 0.7), 20, -6, 12, 1); yield;
	tube('M690 204V456M564 330H816', 13, M.pale);
	for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; rivets(690 + cos(a) * 140, 330 + sin(a) * 140); }
	yield;
}
function* papers() {
	const paper = (x, y, a, c, f) => { g.save(); g.translate(x, y); g.rotate(a); const s = rr(-76, -58, 152, 116, 3); soft(s, css(M.cast, 0.45), 10, -4, 6); fill(s, c); f(); g.restore(); knob(x + sin(a) * 48, y - 48, 7, M.red, 4); };
	paper(632, 620, -0.06, M.print, () => line('M-40 -4a26 26 0 1 0 52 0a26 26 0 1 0 -52 0M-24 -8a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M12 -10L26 -4L12 2M-24 20L-30 38M-4 20L2 38M-40 -4L-62 -18L-58 6ZM40 20a14 14 0 1 0 28 0a14 14 0 1 0 -28 0', W, 0.85, 2));
	paper(762, 668, 0.07, M.cream, () => line('M-50 24V-20H-10V24ZM-30 -20V-36M12 24V-6H52V24ZM22 -6V-22H42V-6', rgb('#b0603c'), 0.75, 2.4)); yield;
}
function* tv() {
	for (const y of [1092, 1134, 1176]) solid(rr(112, y, 320, 38, 5), M.pale, 'f', { cast: 8, tx: 6 });
	yield;
	for (const x of [118, 402]) solid(rr(x, 1088, 24, 130, 4), M.wood, 'f', { cast: 6 });
	tube('M262 880L196 800M282 880L352 790', 6, M.steel); knob(196, 800, 7, M.steel); knob(352, 790, 7, M.steel); solid(el(272, 882, 34, 14), M.rubber, 'b');
	solid(rr(160, 1072, 24, 24, 5), M.rubber); solid(rr(362, 1072, 24, 24, 5), M.rubber); yield;
	solid(rr(126, 878, 292, 202, 34), M.orange, 'f', { tx: 20, cast: 26 }); yield; solid(rr(146, 898, 196, 162, 32), M.cream, 'f', { cast: 0 });
	const s = rr(160, 910, 168, 138, 34), q = ['#f6ead0', '#f4c65c', '#6fd0cc', '#8fd08c', '#e78aa4', '#ec7a5c', '#5f8fd0'].map(rgb);
	within(s, () => {
		q.forEach((c, i) => fill(rr(160 + i * 24, 905, 25, 145, 0), c)); fill(rr(160, 1012, 168, 40, 0), M.glass, 0.5);
		const e = el(244, 975, 40); fill(e, M.glass, 0.9); line(e.p, W, 0.9, 4); fill(el(244, 975, 17), M.yellow); line('M204 975H226M262 975H284M244 935V957M244 993V1015', W, 0.7, 3);
	});
	soft(s, css(M.glass, 0.9), 26, 0, 0, 1); gloss(286, 934, 40, 16, 0.4, 0.5); yield;
	knob(380, 926, 17, M.steel); knob(380, 972, 17, M.steel); line('M380 926L388 914M380 972L370 964', M.shade, 0.8, 4); seam('M364 1010H396M364 1028H396M364 1046H396'); yield;
}
function* drum() {
	solid(el(530, 1208, 98, 20), M.wood, 't', { cast: 18 }); solid(rr(432, 1186, 196, 20, 8), M.pale, 't');
	const s = rr(462, 1092, 136, 104, 20); solid(s, M.orange, 'c'); within(s, () => { for (let y = 1106; y < 1200; y += 16) seam(`M458 ${y}Q530 ${y + 13} 602 ${y}`); }); yield;
	tube('M592 1168Q650 1186 628 1224T692 1240', 11, M.orange); solid(rr(432, 1078, 196, 20, 8), M.pale, 't'); solid(el(530, 1079, 98, 15), M.pale, 't', { cast: 0 }); yield;
	tube('M488 1000V972Q488 962 498 962H562Q572 962 572 972V1000', 12, M.steel); solid(rr(450, 1018, 160, 60, 9), M.sky, 'f', { tx: 14 }); solid(pa('M450 1026L462 992Q464 988 470 988H590Q596 988 598 992L610 1026Z', 450, 988, 160, 38), M.sky, 'f', { tx: 6 }); for (const x of [480, 564]) solid(rr(x, 1016, 18, 24, 4), M.brass);
	yield;
	// The cushion
	solid(pa('M596 1202Q590 1164 640 1166H850Q906 1164 900 1202Q902 1240 850 1240H646Q592 1240 596 1202Z', 594, 1164, 308, 76), M.plum, 'f', { cast: 22 }); seam('M606 1206Q750 1232 892 1206'); for (const x of [612, 886]) knob(x, 1196, 8, M.yellow);
	yield;
}
function* dogBody() {
	tube('M640 1142Q604 1130 612 1096', 15, M.steel, 7); knob(612, 1090, 12, M.orange);
	const s = pa('M632 1194Q620 1102 700 1094Q790 1086 812 1140L820 1194Z', 628, 1092, 192, 102); solid(s, M.mint, 'b', { tx: 16 }); seam('M724 1094Q742 1140 730 1192'); within(s, () => fill(new Path2D('M676 1090Q692 1140 682 1200H700Q710 1140 694 1090Z'), M.orange)); yield;
	solid(pa('M640 1194Q636 1142 680 1144Q722 1146 720 1194Z', 638, 1144, 84, 50), M.mint, 'b'); solid(rr(652, 1176, 84, 24, 12), M.steel, 't'); solid(rr(790, 1180, 92, 22, 11), M.steel, 't'); rivets(680, 1160); tube('M772 1130L796 1142', 34, M.steel, 9); yield;
	solid(pa('M784 1138Q784 1094 826 1094Q862 1094 868 1126Q902 1128 902 1156Q902 1182 872 1182H818Q784 1182 784 1138Z', 784, 1094, 118, 88), M.mint, 'b', { tx: 10 }); solid(el(896, 1142, 12, 10), M.rubber, 'b', { cast: 4 }); line('M868 1166Q884 1170 894 1162', M.shade, 0.7, 3); line('M838 1132Q848 1142 860 1133', M.shade, 0.95, 4.5); yield;
}
function dogEar() {
	solid(pa('M800 1102Q820 1094 830 1110Q832 1150 812 1162Q790 1160 790 1130Q790 1108 800 1102Z', 790, 1098, 42, 64), M.orange, 'b', { cast: 8 });
}

/* ── Right: the wall of tools, the robot, the bench ── */
function* pegs() {
	// The boards have no edge: their color and their holes come up slowly beside the text
	radial(g, 2330, 330, 640, [[0.2, M.peg, 0.95], [0.6, M.peg, 0.7], [0.84, M.peg, 0.2], [1, M.peg, 0]]); g.fillRect(1650, -400, 920, 1500);
	for (let y = -98; y < 760; y += 30) for (let x = 1770; x < 2560; x += 30) { const a = 1 - smooth(260, 600, hypot(x - 2330, (y - 330) * 1.15)); if (a < 0.02) continue; fill(el(x, y, 3.6), M.shade, 0.5 * a); fill(el(x - LX, y + 2.6, 2.4), W, 0.22 * a); }
	yield; yield* tools();
}
function* tools() {
	// A spanner, a hammer, pliers
	solid(pa('M1818 138C1802 150 1800 180 1822 190V330C1804 342 1804 372 1822 382L1824 360H1846L1848 382C1866 372 1866 342 1848 330V190C1870 180 1868 150 1852 138L1850 166H1820Z', 1804, 138, 62, 244), M.steel, 'f', { tx: 10 });
	solid(rr(1908, 176, 20, 196, 9), M.red, 'c'); solid(rr(1910, 150, 16, 60, 4), M.pale, 'c'); solid(pa('M1880 142Q1910 128 1948 138L1956 146V170L1948 178H1900Q1888 156 1872 166Q1870 150 1880 142Z', 1870, 132, 86, 46), M.steel, 'f', { tx: 6 }); yield;
	tube('M1920 424Q1900 470 1908 540M1938 424Q1958 470 1950 540', 15, M.yellow); solid(pa('M1912 430L1922 394H1936L1946 430Q1929 444 1912 430Z', 1912, 394, 34, 46), M.steel); knob(1929, 426, 8, M.brass);
	// A coil of cable, a brush, a screwdriver, and a shelf with the radio
	for (const r of [50, 40, 30]) tube(el(2492, 176, r).p, 12, M.red);
	solid(rr(2486, 110, 12, 24, 4), M.steel); tube('M2466 250V330', 11, M.orange); solid(rr(2452, 326, 28, 18, 4), M.steel); solid(rr(2453, 344, 26, 34, 6), M.cream); tube('M2530 250V318', 13, M.sky); tube('M2530 318V376', 6, M.steel); yield;
	tube('M2456 468L2436 404', 5, M.steel); tube('M2456 468Q2456 444 2480 444H2570', 10, M.brass); solid(rr(2438, 462, 176, 94, 22), M.red, 'f', { tx: 12 }); solid(el(2486, 510, 33), M.cream, 'b', { cast: 0 }); for (const r of [7, 15, 23]) line(el(2486, 510, r).p, M.shade, 0.5, 3);
	fill(rr(2528, 484, 60, 18, 5), M.amber); line('M2546 484V502', M.red, 1, 3); knob(2544, 526, 12, M.brass, 4); solid(rr(2424, 556, 190, 18, 5), M.pale, 't', { cast: 16 }); yield;
}
function* bodyParts() {
	tube('M2205 570V660', 128, M.steel, 17);
	const s = pa('M2034 650Q2205 606 2376 650C2440 720 2446 910 2416 1070H1994C1964 910 1970 720 2034 650Z', 1976, 622, 458, 448);
	for (const x of [1990, 2420]) solid(el(x, 738, 52, 60), M.steel, 'b');
	yield; solid(s, M.teal, 'c', { tx: 60, cast: 26 }); yield;
	within(s, () => { for (const [y, t] of [[950, 26], [990, 12]]) solid(pa(`M1960 ${y}Q2205 ${y + 44} 2450 ${y}V${y + t}Q2205 ${y + 44 + t} 1960 ${y + t}Z`, 1976, y, 458, 60), M.orange, 'c', { cast: 0, tx: 16 }); });
	seam('M2010 690Q2205 650 2400 690'); gloss(2050, 790, 22, 90, 0.05, 0.4); for (const x of [2026, 2384]) rivets(x, 722, x - 2, 806, x, 890);
	yield;
	// The plate on its chest with a dial
	solid(rr(2096, 704, 218, 176, 30), M.cream, 'f', { cast: 12, tx: 22 }); rivets(2114, 722, 2296, 722, 2114, 862, 2296, 862);
	knob(2170, 788, 50, M.brass, 8); fill(el(2170, 788, 39), M.glass); for (let i = 0; i < 7; i++) { const a = PI * (0.85 + i * 0.217), c = cos(a), d = sin(a); line(`M${2170 + c * 32} ${788 + d * 32}L${2170 + c * 25} ${788 + d * 25}`, i > 4 ? M.orange : M.glow, 1, 4); } gloss(2156, 768, 24, 12, -0.6, 0.35);
	seam('M2242 816H2290M2242 838H2290'); knob(2266, 762, 19, M.brass); fill(el(2266, 762, 13), M.glass);
}
function* headParts() {
	tube('M2205 262V150', 9, M.steel); tube('M2205 250V206', 24, M.steel, 9); solid(pa('M2164 262Q2166 226 2205 226Q2244 226 2246 262Z', 2164, 226, 82, 36), M.brass, 'b'); knob(2205, 128, 22, M.orange);
	for (const d of [-1, 1]) { const x = 2205 + d * 214; solid(el(x, 428, 32, 68), M.orange, 'b', { tx: 8 }); solid(el(x + d * 10, 428, 17, 40), M.steel, 'b'); }
	yield;
	const s = pa('M1996 436C1990 300 2060 250 2205 250C2350 250 2420 300 2414 436C2418 556 2356 592 2205 592C2054 592 1992 556 1996 436Z', 1994, 250, 422, 342); solid(s, M.teal, 'b', { tx: 54, cast: 24 }); yield;
	within(s, () => { solid(pa('M2166 240Q2172 300 2176 350H2234Q2238 300 2244 240Z', 2160, 240, 90, 110), M.orange, 'f', { cast: 0, tx: 12 }); solid(pa('M2132 240Q2140 300 2146 350H2160Q2154 300 2148 240Z', 2132, 240, 30, 110), M.cream, 'f', { cast: 0, tx: 3 }); solid(pa('M2278 240Q2270 300 2264 350H2250Q2256 300 2262 240Z', 2250, 240, 30, 110), M.cream, 'f', { cast: 0, tx: 3 }); });
	seam('M2000 486Q2205 560 2410 486'); gloss(2076, 300, 62, 20, -0.5, 0.6); rivets(2030, 364, 2380, 364, 2026, 478, 2384, 478, 2060, 540, 2350, 540);
	// A smile
	solid(pa('M2142 534Q2205 552 2268 534Q2250 578 2205 578Q2160 578 2142 534Z', 2142, 534, 126, 44), M.glass, 'f', { cast: 0 }); line('M2160 549Q2205 560 2250 549', M.amber, 0.9, 6); line('M2134 528Q2205 556 2276 528', M.shade, 0.9, 6); yield;
	for (const x of [2106, 2304]) { solid(el(x, 424, 101), M.steel, 'b', { cast: 14, tx: 12 }); knob(x, 424, 89, M.brass, 0); fill(el(x, 424, 79), M.shade); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; rivets(x + cos(a) * 95, 424 + sin(a) * 95); } yield; }
}
// An eye, 79 px in radius, around 0, 0: glass with a glowing iris. The pupil moves in it
function eyeParts() {
	radial(g, 0, 0, 79, [[0, mix(M.glass, M.glow, 0.4)], [1, M.glass]]); g.fill(el(0, 0, 79).p);
}
function irisParts() {
	radial(g, 0, 0, 50, [[0.5, M.glow], [0.8, mix(M.glow, [30, 120, 190], 0.45)], [0.96, mix(M.glow, M.glass, 0.72)]]); g.fill(el(0, 0, 49).p); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; line(`M${cos(a) * 27} ${sin(a) * 27}L${cos(a) * 45} ${sin(a) * 45}`, W, 0.2, 2); }
}
function* arm() {
	tube('M1986 752C1916 800 1930 940 2030 958', 56, M.rubber, 17);
	const s = pa('M2050 922L1970 918Q1956 950 1966 984L2044 1000Z', 1958, 918, 92, 82); solid(s, M.teal, 't', { tx: 10 }); within(s, () => fill(new Path2D('M1998 910L1992 1000H2010L2016 910Z'), M.orange)); yield;
	tube('M1940 948Q1880 972 1838 940L1832 912', 27, M.steel);
	solid(pa('M1984 934Q1986 986 1930 990Q1868 992 1842 958Q1858 942 1880 946Q1940 952 1984 934Z', 1842, 934, 144, 56), M.steel, 't', { tx: 8 });
	tube('M1936 976Q1874 992 1822 958L1812 930', 25, M.steel); tube('M1950 978Q1970 950 1956 926', 24, M.steel); for (const [x, y] of [[1822, 956], [1840, 941], [1962, 950]]) knob(x, y, 9, M.brass, 3);
}
function* bench() {
	tube('M2530 1046L2546 1236M1764 1046L1728 1236', 26, M.wood); tube('M1746 1150H2560', 15, M.wood);
	solid(pa('M1776 1040H2580V1140H1830Q1786 1138 1776 1040Z', 1776, 1040, 804, 100), M.wood, 'f', { cast: 30 }); yield;
	for (const [x, n] of [[1830, 220], [2070, 220], [2310, 220]]) { solid(rr(x, 1062, n, 62, 9), M.pale, 'f', { cast: 8, tx: 8 }); knob(x + n / 2, 1092, 13, M.brass, 8); } yield;
	// Under the bench: two boxes and a big wheel
	solid(rr(1880, 1160, 190, 82, 10), M.red, 'f', { tx: 14 }); solid(rr(1872, 1152, 206, 20, 8), M.red, 't'); solid(rr(1955, 1176, 40, 14, 6), M.brass); yield; solid(rr(2290, 1170, 190, 72, 8), M.sky, 'f', { tx: 14 }); gear(2172, 1194, 50, M.brass); yield;
	const s = rr(1690, 1004, 900, 44, 12), r = seeded(9); solid(s, M.pale, 't', { cast: 20 }); within(s, () => { for (let i = 0; i < 5; i++) line(`M${1690 + r() * 800} ${1010 + r() * 34}q60 ${r() * 6 - 3} ${90 + r() * 140} 0`, M.rust, 0.3, 1.6); }); yield;
	// The lamp
	solid(pa('M1772 1004Q1774 968 1822 968Q1870 968 1872 1004Z', 1772, 968, 100, 36), M.red, 'b'); tube('M1822 972L1768 790', 13, M.steel); tube('M1768 790L1806 590', 13, M.steel); knob(1768, 790, 17, M.brass); tube('M1790 800L1822 606', 3, M.brass);
	g.save(); g.translate(1822, 602); g.rotate(-0.34); const hot = mix(M.amber, W, 0.6);
	fill(el(0, 56, 88, 20), hot); solid(rr(-25, -78, 50, 38, 12), M.steel, 'c'); solid(pa('M-34 -46C-40 -14 -86 6 -92 54Q0 76 92 54C86 6 40 -14 34 -46Q0 -58 -34 -46Z', -92, -52, 184, 118), M.red, 'c', { tx: 12 }); fill(el(0, 58, 84, 13), hot); g.restore(); yield;
	// Loose parts, and the tin of the plant
	gear(2046, 992, 15, M.brass); gear(2078, 996, 11, M.steel);
	const t = rr(1700, 914, 76, 92, 6); solid(t, M.sky, 'c', { tx: 10 }); within(t, () => { fill(rr(1700, 942, 76, 36, 0), M.cream, 0.92); fill(el(1732, 960, 12), M.red); fill(rr(1752, 914, 24, 92, 0), M.shade, 0.28); }); solid(rr(1696, 908, 84, 12, 6), M.steel, 't', { cast: 5 });
}
function leafs(list) { for (const [d, x, y, a, k] of list) { tube(d, 5, mix(M.leaf, M.shade, 0.2)); for (const s of [1, -1]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k * s); solid(pa('M0 0C14 -30 48 -26 66 0Z', 0, -24, 66, 24), s > 0 ? M.leaf : mix(M.leaf, M.shade, 0.25), 'f', { cast: s > 0 ? 5 : 0 }); g.restore(); } } }
function cap1() {
	solid(el(1996, 738, 46, 52), M.orange, 'b', { tx: 8 }); knob(1996, 738, 18, M.steel);
}
function cap2() {
	solid(el(2414, 738, 46, 52), M.orange, 'b', { tx: 8 }); knob(2414, 738, 18, M.steel);
}
function leaf1() {
	leafs([['M1724 914Q1720 870 1712 846', 1713, 850, -1.95, 0.75], ['M1724 914Q1716 892 1704 886', 1706, 888, -2.5, 0.5]]);
}
function leaf2() {
	leafs([['M1738 914Q1742 840 1736 770', 1736, 776, -1.7, 1.05], ['M1738 914V850', 1739, 846, -0.7, 0.8], ['M1738 914V870', 1738, 860, -2.5, 0.7]]);
}
function leaf3() {
	leafs([['M1752 914Q1760 870 1784 846', 1782, 848, -0.6, 0.85]]);
}
function jar(x, y, t, H, c, col) {
	const s = rr(x, y, t, H, 13), r = seeded(x); fill(s, M.rim, 0.16);
	within(s, () => { for (let i = 0; i < 40; i++) { const q = r() * PI; tube(`M${x + 4 + r() * (t - 8)} ${y + H - 4 - r() * H * 0.6}l${cos(q) * 8} ${sin(q) * 8}`, 6, mix(col, W, r() * 0.3)); } });
	soft(s, css(M.rim, 0.75), 8, 0, 0, 1); soft(s, css(W, 0.7), 1.5, 2, 2, 1); gloss(x + t * 0.2, y + H * 0.45, 7, H * 0.36, 0, 0.75); solid(rr(x - 3, y - 15, t + 6, 20, 6), c, 'c', { cast: 6 });
}
function* handParts() {
	// The screwdriver points at the bird
	tube('M2090 905L1986 878', 9, M.steel); tube('M1994 880L1978 876', 13, M.steel); tube('M2184 930L2094 906', 30, M.red); tube('M2180 920L2100 899', 5, mix(M.red, W, 0.5));
	const s = pa('M2200 886L2296 896Q2310 940 2296 984L2200 968Z', 2200, 886, 106, 98); solid(s, M.teal, 't', { tx: 12 }); within(s, () => fill(new Path2D('M2246 880H2266L2262 990H2242Z'), M.orange)); yield;
	solid(el(2176, 930, 42, 44), M.steel, 'b', { tx: 8 }); for (let i = 0; i < 3; i++) { tube(`M${2112 + i * 27} ${884 + i * 7}q-7 24 3 48`, 25, M.steel); knob(2109 + i * 27, 905 + i * 7, 7, M.brass, 3); } tube('M2190 964Q2160 976 2128 958', 24, M.steel);
}

/* ── The bird: parts in their places around 1892, 872 ── */
const on = [1, 1, 1, 1, 1, 1, 1], want = [...on];
const SPOT = [[298, 62], [350, 138], [445, 122], [338, 82], [248, 110], [335, 122], [218, 182]];
function wing(x, k) {
	g.save(); g.translate(x, 868); g.rotate(0); g.scale(k, 1); solid(pa('M0 -12Q-40 -34 -66 -8Q-54 -4 -56 6Q-42 6 -42 18Q-26 14 -22 26Q0 24 4 4Z', -66, -28, 70, 54), M.orange, 'f', { tx: 5, cast: 5 }); rivets(-6, 0); g.restore();
}
function birdWing() {
	wing(1852, 1);
}
function birdWing2() {
	wing(1932, -1);
}
function birdLegs() {
	tube('M1878 918V936M1870 938H1886M1908 918V936M1900 938H1916', 6, M.orange);
}
function birdTail() {
	tube('M1846 872L1806 836M1846 876L1796 858M1848 866L1822 822', 9, M.sky);
}
function birdBelly() {
	solid(pa('M1864 896Q1892 908 1920 896Q1914 920 1892 921Q1870 920 1864 896Z', 1864, 896, 56, 26), M.cream, 'b', { cast: 0 });
}
function birdBeak() {
	solid(pa('M1880 874Q1893 866 1906 874L1893 892Z', 1880, 870, 26, 22), M.red, 'f', { cast: 4 });
}
function birdCrest() {
	tube('M1892 824Q1890 804 1900 796', 5, M.steel); knob(1902, 792, 9, M.red, 3);
}
function birdBall() {
	solid(el(1892, 872, 53, 51), M.yellow, 'b', { tx: 12, cast: 8 }); seam('M1842 886Q1892 912 1942 886'); for (const x of [1872, 1914]) { knob(x, 862, 20, M.steel, 4); fill(el(x, 862, 15), M.glass); }
}
function birdLid() {
	knob(1892, 862, 15.5, M.yellow, 0); line('M1879 866Q1892 874 1905 866', M.shade, 0.9, 3);
}
// Every picture with its place and size
const BOXES = [
	['dog', 590, 1060, 330, 150, dogBody], ['ear', 776, 1086, 70, 90, dogEar], ['body', 1900, 550, 620, 530, bodyParts], ['head', 1930, 90, 550, 530, headParts], ['palm', 1780, 690, 310, 340, arm], ['front', 1660, 480, 920, 800, bench], ['hand', 1950, 850, 380, 160, handParts],
	['leaf0', 1610, 680, 260, 240, leaf1], ['leaf1', 1610, 680, 260, 240, leaf2], ['leaf2', 1610, 680, 260, 240, leaf3],
	// The bird: legs, tail, wing, belly, beak, wing, crest
	['bird0', 1850, 900, 90, 50, birdLegs], ['bird1', 1770, 800, 90, 90, birdTail], ['bird2', 1770, 830, 90, 76, birdWing], ['bird3', 1860, 880, 70, 44, birdBelly], ['bird4', 1876, 866, 34, 30, birdBeak], ['bird5', 1926, 830, 90, 76, birdWing2], ['bird6', 1860, 776, 64, 54, birdCrest],
	['ball', 1820, 800, 144, 144, birdBall], ['lids', 1872, 842, 42, 42, birdLid], ['cap0', 1926, 660, 140, 160, cap1], ['cap1', 2344, 660, 140, 160, cap2]
];

// The same wall again, over the things that stand where the text needs room. With the sidebar open that starts further left
function calm() {
	const q = sheet(w * dpr, h * dpr), f = q.createLinearGradient(0, 0, w * dpr, 0), a = w > 2200 ? w / 2 - 330 : open ? 400 : max(w / 2 - 330, w / 4), b = w / 2 + 350;
	q.drawImage(R.plain, 0, 0); q.globalCompositeOperation = 'destination-in';
	for (let i = 0; i <= 64; i++) { const x = i / 64 * w; f.addColorStop(i / 64, css(W, (CALM_CHAT ? TEXT_CALM : 0) * (narrow ? 0.87 : smooth(a - 110, a, x) * (1 - smooth(b, b + 110, x))))); }
	q.fillStyle = f; q.fillRect(0, 0, w * dpr, h * dpr); R.veil = q.canvas;
}

// The whole picture, in small steps
function* make() {
	narrow = w < 900; u = (narrow ? clamp(w / 860, 0.42, 0.7) : min(h / 1300, w / 2560)) * SCENE_SIZE; S = u * dpr; R = {};
	colors(); lights(); yield;
	const full = () => (g = sheet(w * dpr, h * dpr)).canvas;
	left(); R.plain = full(); yield* room(); shine(0, 0); yield; grain(); yield;
	R.back = full(); yield* room(); left(); at(g); yield* windowPane();
	if (!narrow) { yield* shelf(); yield* papers(); yield* tv(); yield* drum(); }
	right(); at(g); yield* pegs(); shine(0, 0); yield; grain(); yield;
	for (const [k, x, y, a, b, f] of BOXES) { k === 'dog' || k === 'ear' ? left() : right(); R[k] = yield* sprite(x, y, a, b, f); }
	R.jars = yield* sprite(2310, 870, 250, 150, function* () { jar(2322, 924, 62, 82, M.red, M.brass); yield; jar(2400, 900, 72, 106, M.orange, M.steel); yield; jar(2488, 918, 66, 88, M.sky, M.yellow); });
	R.lens = [yield* sprite(-82, -82, 164, 164, eyeParts, 0), yield* sprite(-52, -52, 104, 104, irisParts, 0), yield* sprite(-82, -82, 164, 164, () => { gloss(-30, -36, 26, 17, -0.6, 0.95); gloss(28, 34, 15, 8, -0.6, 0.5); soft(el(0, 0, 79), css([0, 8, 24], 0.85), 16, 4, 12, 1); line('M-52 44A68 68 0 0 0 30 61', M.rim, 0.4, 4); }, 0)];
	OX += 2205 * u; OY += 424 * u; R.lid = yield* sprite(-90, -90, 180, 180, () => { solid(rr(-88, -170, 176, 170, 0), M.teal, 'f', { cast: 0, tx: 20 }); solid(rr(-88, -13, 176, 13, 4), M.brass, 't', { cast: 6 }); }); right();
	R.warm = glowOf(mix(M.orange, M.amber, 0.4)); R.cool = glowOf(M.glow); R.white = glowOf(mix(M.orange, W, 0.55));
	// The cone of the lamp
	R.cone = yield* sprite(1640, 600, 560, 440, () => { const f = g.createLinearGradient(1840, 640, 1910, 1000); const c = mix(M.orange, W, 0.3); f.addColorStop(0, css(c, 0.55)); f.addColorStop(0.6, css(c, 0.2)); f.addColorStop(1, css(c, 0.03)); g.fillStyle = f; for (let k = 0; k < 40; k += 4) { g.globalAlpha = 0.13; g.fill(way(`M${1752 + k} 672L${1914 - k * 0.7} 620L${2100 - k * 3} 1004H${1730 + k * 2.4}Z`)); } }, 0);
	calm();
}
function grain() {
	const q = sheet(128, 128), d = q.createImageData(128, 128), r = seeded(77);
	for (let i = 0; i < 65536; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() < 0.5 ? 0 : 255; d.data[i + 3] = r() * 9; } q.putImageData(d, 0, 0);
	g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(q.canvas, 'repeat'); g.fillRect(0, 0, g.canvas.width, g.canvas.height);
}

// The one on screen stays until the new one is complete
function build() { if (goal) { making = make(); made = null; } }
function fade() { const q = sheet(canvas.width, canvas.height); q.drawImage(canvas, 0, 0); old = q.canvas; oldA = 1; }
function work_() {
	const shown = keep();
	if (made) use(made); else { ({ w, h, dpr } = goal); night = dark; }
	const t = now_(); let end = false;
	while (!end && now_() - t < (ready ? 9 : 50)) end = making.next().done;
	made = keep();
	if (!end) { use(shown); return; }
	// Complete: the old picture fades away over the new one
	if (ready) fade();
	canvas.width = R.veil.width; canvas.height = R.veil.height; making = made = null; ready = true;
}

/* ── Every frame ── */
const put = (s, x = 0, y = 0) => ctx.drawImage(s.c, s.x + x, s.y + y, s.w, s.h);
// Turned around px, py, and stretched
function spin(s, px, py, a, x = 0, y = 0, kx = 1, ky = 1) { ctx.save(); ctx.translate(px + x, py + y); ctx.rotate(a); ctx.scale(kx, ky); ctx.translate(-px, -py); put(s); ctx.restore(); }
function glow(s, x, y, r, a) { light(1); ctx.globalAlpha = clamp(a * GLOW * (night ? 1 : 0.55), 0, 1); ctx.drawImage(s, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; light(0); }
const light = (on) => { ctx.globalCompositeOperation = on && night ? 'lighter' : 'source-over'; };
const eyeAge = new Float32Array(8).fill(9), sparks = [];
const disc = (x, y, r, c, ry = r) => { ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); if (c) { ctx.fillStyle = c; ctx.fill(); } };
const shut = (age) => age < 0.34 ? sin(age / 0.34 * PI) : 0, INK = '#07121f';

function drawLeft(dt) {
	left(); at(ctx);
	if (night && RAIN) {
		ctx.save(); disc(690, 330, 126); ctx.clip(); glow(R.white, 752, 262, 130, 0.5); disc(752, 262, 27, '#ffefc4'); disc(744, 256, 6, '#e6d3a4'); for (const [x, y] of [[642, 409], [666, 405], [746, 419]]) disc(x, y, 4, M.cAmber); ctx.strokeStyle = 'rgba(190,225,255,.5)'; ctx.lineWidth = 1.7; ctx.beginPath();
		for (let i = 0; i < RAIN; i++) { const q = (time * (0.75 + i % 5 * 0.1) + i * 0.618) % 1, x = 560 + i * 73.7 % 290 - q * 24, y = 180 + q * 300; ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 20); } ctx.stroke(); ctx.restore();
	}
	if (narrow) return;
	glow(R.cool, 244, 978, 210, 0.3 + 0.05 * sin(time * 1.7) + 0.03 * sin(time * 5.3));
	ctx.globalAlpha = 0.14; ctx.fillStyle = '#fff'; ctx.fillRect(164, 914 + time * 11 % 118, 160, 9); ctx.globalAlpha = 1;
	for (let i = 0; i < 8; i++) {
		const [x, y, r, k] = EYES[i]; eyeAge[i] += dt; const a = 1 - shut(eyeAge[i]), o = clamp(gx * 0.5 + sin(time * 0.21 + i * 2) * 0.4, -1, 1) * r * 0.22;
		disc(x + o, y, r * 0.66, k ? M.cGlow : M.cAmber, r * 0.66 * max(0.07, a)); disc(x + o * 1.3, y, r * 0.3, INK, r * 0.3 * a); disc(x + r * 0.3, y - r * 0.34, r * 0.16, '#fff', r * 0.16 * a);
		glow(k ? R.cool : R.warm, x, y, r * (3 + joy * 0.6), 0.5 * a + 0.08 * sin(time * 0.8 + i));
	}
	const b = sin(time * 0.9) * 0.5 + 0.5; spin(R.dog, 740, 1196, 0, 0, 0, 1, 1 + b * 0.018);
	earAge += dt; spin(R.ear, 812, 1106, earAge < 0.9 ? sin(earAge * 21) * (0.9 - earAge) * 0.34 : 0, 0, -b * 1.6);
}

function drawBird() {
	const t = joyFor > 0 ? 9 - joyFor : 99, fly = smooth(0.9, 2, t) * (1 - smooth(5.6, 7, t)), flap = fly > 0.02 || (t > 0.3 && t < 0.9) ? sin(time * 24) * 0.55 * max(fly, 0.6) : sin(time * 1.1) * 0.03;
	const y = -fly * 92 + sin(time * 3.1) * 7 * fly, x = sin(time * 1.3) * 12 * fly + work * jab * sin(time * 31) * 0.8, open = smooth(0.1, 0.6, t) * (1 - smooth(8.2, 8.9, t));
	// A part that is still missing lies on the bench and flies to its place
	const part = (i, px, py, a) => { const k = on[i], q = 1 - k * k * (3 - 2 * k); spin(R['bird' + i], px, py, a * k + q * 1.9, x + SPOT[i][0] * q, y + SPOT[i][1] * q - sin(k * PI) * 62); };
	part(1, 1846, 872, flap * 0.2); part(0, 1892, 920, 0); part(2, 1850, 868, flap + fly * 0.5); part(5, 1934, 868, -flap - fly * 0.5); put(R.ball, x, y); part(3, 1892, 908, 0);
	for (let d = 0; d < 2; d++) {
		const ex = 1872 + d * 42 + x, ey = 862 + y, k = open * (1 - shut(blink));
		disc(ex, ey, 11, M.cGlow); disc(ex + gx * 3, ey - 1, 5.5, INK); disc(ex - 4, ey - 5, 3, '#fff');
		if (k < 0.98) { ctx.save(); ctx.beginPath(); ctx.rect(ex - 18, ey - 17, 36, 34 * (1 - k)); ctx.clip(); put(R.lids, ex - 1892, ey - 862); ctx.restore(); }
		if (k > 0.1) glow(R.cool, ex, ey, 46, 0.5 * k);
	}
	part(4, 1893, 878, 0); part(6, 1892, 824, sin(time * 1.4) * 0.08);
}

function drawRobot(dt, calm) {
	right(); at(ctx);
	const br = sin(time * 1.05) * calm, tilt = think * (-0.085 + sin(time * 0.7) * 0.018) + work * 0.035 + sin(time * 0.37) * 0.012 * calm - joy * 0.03 * sin(time * 4);
	spin(R.body, 2205, 1060, 0, 0, 0, 1 - br * 0.0025, 1 + br * 0.006);
	// The dial and the light on its chest
	ctx.save(); ctx.translate(2170, 790 - br * 1.6); ctx.rotate(-1.1 + think + work * (1.3 + sin(time * 2.3) * 0.25) + joy * 0.5 + sin(time * 0.6) * 0.07); ctx.fillStyle = M.cAmber; ctx.fillRect(-2.5, -30, 5, 34); disc(0, 0, 6, M.cAmber); ctx.restore();
	ctx.globalAlpha = 0.6 + 0.4 * sin(time * 1.05); disc(2266, 762 - br * 1.6, 11, M.cAmber); glow(R.warm, 2266, 762, 54, 0.4 + 0.25 * sin(time * 1.05));
	// The head, with its eyes
	ctx.save(); ctx.translate(2205, 610 - br * 3); ctx.rotate(tilt); ctx.translate(-2205, -610 - think * 4); put(R.head);
	const lids = clamp(max(shut(blink), 0.1 + work * 0.13 - think * 0.07 - joy * 0.1), 0, 1);
	for (let d = 0; d < 2; d++) {
		const ix = gx * 21 + (d ? -2 : 2), iy = gy * 19, k = 1 + think * 0.08 + joy * 0.14;
		ctx.save(); ctx.translate(2106 + d * 198, 424); disc(0, 0, 78); ctx.clip(); put(R.lens[0]); spin(R.lens[1], 0, 0, 0, ix, iy, k, k); glow(R.cool, ix, iy, 92, 0.55); disc(ix * 1.12, iy * 1.12, 26 * k, INK); disc(ix * 1.12 + 13, iy + 13, 5, M.cGlow); put(R.lens[2]);
		ctx.save(); ctx.rotate((d ? 1 : -1) * (0.1 + think * (d ? 0.12 : -0.06))); put(R.lid, 0, -80 + lids * 158); ctx.restore();
		ctx.scale(1, -1); put(R.lid, 0, -72 + joy * 36);
		ctx.restore(); glow(R.cool, 2106 + d * 198 + ix, 424 + iy, 190, (0.2 + think * 0.1 + joy * 0.12) * (1 - lids * 0.8));
	}
	const pulse = think * (0.65 + 0.35 * sin(time * 3.4)) + joy * 0.6 + work * 0.25;
	ctx.globalAlpha = clamp(0.25 + pulse, 0, 1); disc(2205, 128, 15 + pulse * 3, M.cHot); glow(R.warm, 2205, 128, 60 + pulse * 95, 0.3 + pulse * 0.7);
	ctx.restore();
	put(R.palm, 0, br * 1.2); put(R.cap0, 0, -br * 2); put(R.front);
	light(1); ctx.globalAlpha = min(1, GLOW * (night ? 1 : 0.25)); put(R.cone); ctx.globalAlpha = 1; light(0); if (night) { glow(R.white, 1842, 656, 150, 0.75); glow(R.warm, 1842, 690, 420, 0.3); }
	for (let i = 0; i < 3; i++) spin(R['leaf' + i], 1738, 914, sin(time * (0.5 + i * 0.13) + i * 2) * 0.03 + sin(time * 1.3 + i) * 0.008);
	ctx.save(); ctx.translate(0, br * 1.2); drawBird(); ctx.restore();
	// The other arm: it works in short turns
	jab += ((work > 0.5 && sin(time * 0.9) > -0.45 ? 1 : 0) - jab) * min(1, dt * 5);
	const hx = -34 * work * (0.55 + jab * 0.45) + sin(time * 0.8) * 3 + joy * 46, hy = 4 * sin(time * 0.63) - 16 * (1 - work) - joy * 20 + work * jab * sin(time * 13) * 2.4, ha = 0.16 * (1 - work) + sin(time * 13) * 0.02 * work * jab + joy * 0.1, p = new Path2D();
	p.moveTo(2420, 748); p.bezierCurveTo(2506, 850, 2440, 990 + hy, 2284 + hx, 940 + hy - ha * 40); tube(p, 58, M.rubber, 17, ctx); put(R.cap1, 0, -br * 2);
	spin(R.hand, 2250, 940, ha, hx, hy); put(R.jars);
	// Sparks at the tip
	sparkIn -= dt; if (work > 0.7 && jab > 0.7 && sparkIn < 0 && SPARKS > 0 && !reduced) { sparkIn = (0.03 + random() * 0.12) / SPARKS; sparks.push([1948, 866, random() * 190 - 60, -70 - random() * 150, 1]); }
	for (const q of sparks) { q[4] -= dt * 1.15; q[3] += dt * 300; q[0] += q[2] * dt; q[1] += q[3] * dt; if (q[1] > 1000) { q[1] = 1000; q[3] *= -0.35; } glow(R.warm, q[0], q[1], 30, q[4]); ctx.globalAlpha = clamp(q[4] * 1.6, 0, 1); disc(q[0], q[1], 3, M.cHot); }
	if (sparks[0] && sparks[0][4] <= 0) sparks.shift();
	ctx.globalAlpha = 1;
}

function drawDust() {
	night ? right() : left(); at(ctx); light(1);
	for (let i = 0; i < DUST; i++) {
		const q = (i * 0.618 + time * 0.006 * (1 + i % 3)) % 1, s = i * 0.377 % 1, a = sin(q * PI) * (0.4 + 0.4 * sin(time * 0.7 + i * 2.4)), o = sin(time * 0.3 + i) * 16;
		ctx.globalAlpha = max(0, a) * (night ? 0.6 : 0.9); disc(night ? 1770 + s * 260 * (0.5 + q * 0.5) + o : 560 + s * 300 + q * 160 + o, night ? 690 + q * 300 : 480 + q * 560, 1.3 + i % 3 * 0.6, night ? M.cAmber : '#fff');
	}
	light(0); ctx.globalAlpha = 1;
}

function step(dt) {
	const ease = (v, to, k) => v + (to - v) * (1 - exp(-dt * k)), rnd = () => 0.5 + random();
	think = ease(think, state === 'thinking' ? 1 : 0, 2.6); work = ease(work, state === 'writing' ? 1 : 0, 2.8); joyFor = max(0, joyFor - dt); joy = ease(joy, joyFor > 4.5 ? 1 : 0, 3.5);
	blink += dt; blinkIn -= dt; if (blinkIn < 0) { blink = 0; blinkIn = random() < 0.18 ? 0.45 : BLINK_EVERY * rnd(); }
	earIn -= dt; if (earIn < 0) { earAge = 0; earIn = EAR_EVERY * rnd(); }
	shelfIn -= dt; if (shelfIn < 0) { eyeAge[floor(random() * 8)] = 0; shelfIn = SHELF_BLINK * rnd(); }
	if (wave >= 0) { const a = floor(wave); wave += dt * 3.2; if (floor(wave) > a && a < 8) eyeAge[a] = 0; if (wave > 9) wave = -1; }
	// The eyes: to the bird at work, up while thinking, else to the pointer
	seen += dt; const near = seen < 5 ? LOOK : 0, px = (mx - OX) / u - 2205, py = (my - OY) / u - 424, n = max(260, hypot(px, py)), ix = sin(time * 0.23) * 0.5 - 0.35, iy = 0.25 + sin(time * 0.31) * 0.3;
	let tx = ix + (px / n - ix) * near, ty = iy + (py / n - iy) * near;
	if (joyFor > 0) { tx = -0.7; ty = joyFor > 3 && joyFor < 8 ? 0.3 : 0.7; } tx += (-0.72 - tx) * work; ty += (0.9 - ty) * work; tx += (0.45 - tx) * think; ty += (-0.75 - ty) * think;
	gx = ease(gx, tx, 5); gy = ease(gy, ty, 5);
	for (let i = 0; i < 7; i++) { if (state === 'writing') want[i] = chars > (i + 1) * PARTS_AFTER ? 1 : 0; on[i] = want[i] ? min(1, on[i] + dt * 0.9) : max(0, on[i] - dt * 1.3); }
}

function frame(now) {
	requestAnimationFrame(frame);
	if (making) work_();
	if (!ready || (oldA <= 0 && now - held < (reduced ? 90 : state === 'idle' && joyFor <= 0 && seen > 1 ? 30 : 14))) return;
	held = now; const real = last ? min((now - last) / 1000, 0.1) : 0, dt = real * SPEED * (reduced ? 0.35 : 1); last = now; time = (time + dt) % 6283.185;
	right(); step(dt);
	ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(R.back, 0, 0);
	drawLeft(dt); drawRobot(dt, reduced ? 0.4 : 1); drawDust();
	ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(R.veil, 0, 0);
	if (oldA > 0) { oldA -= real * 2.2; ctx.globalAlpha = smooth(0, 1, oldA); ctx.drawImage(old, 0, 0, canvas.width, canvas.height); if (oldA <= 0) old = null; }
}
function side(c) { const was = open; open = !!c && c.left > 200; return was !== open; }
function size(d) { goal = { w: d.width, h: d.height, dpr: min(2, d.dpr || 1) }; build(); }
function setTheme(t) { theme = t || null; dark = !t || t.dark !== false; }

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init': canvas = d.canvas; ctx = canvas.getContext('2d'); reduced = !!d.reducedMotion; setTheme(d.theme); side(d.column); size(d); requestAnimationFrame(frame); break;
		case 'resize': size(d); break;
		case 'theme': setTheme(d); build(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'mousemove': mx = d.x; my = d.y; seen = 0; break;
		case 'layout': if (side(d.column) && ready) { fade(); calm(); } break;
		case 'activity': {
			const s = d.state === 'idle' || d.state === 'writing' ? d.state : 'thinking';
			if (s === 'writing') { if (state !== s) { chars = 0; joyFor = 0; } chars += d.chars || 0; }
			if (s === 'idle' && state !== s) { want.fill(1); if (d.ended === 'done' && !reduced) { joyFor = 9; wave = 0; } }
			state = s; break;
		}
	}
};
