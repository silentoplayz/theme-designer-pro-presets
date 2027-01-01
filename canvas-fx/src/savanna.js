/**
 * Title: Savanna
 * Description: Elephants and giraffes at a waterhole. A herd passes while the AI writes, and the calf sprays water when done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // overall speed (0.2-2)
const EAR_FAN      = 1;    // how far the ears fan (0-1.5)
const WIND         = 1;    // how far the grass bends (0-2)
const GRASS        = 1;    // how much tall grass (0-1.5)
const GRAIN        = 1;    // strength of the printed grain (0-1)
const TEXT_CALM    = 1;    // how quiet it is behind the text, with Calm Chat on (0-1)
const STARS        = 46;   // stars, in Dark only (0-120)
const EGRETS_EVERY = 38;   // seconds between flights of egrets; 0 for none (0-300)
const CHEW_EVERY   = 11;   // seconds between chewing (5-60)
const SPRAY        = true; // the calf sprays water after an answer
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

const { max, min, sin, cos, abs, round, floor, hypot, exp, pow, random, PI, imul } = Math;
let screen, w = 0, h = 0, dpr = 1, k = 1, VW = 0, UP = 0, RX = 0, last = 0, held = 0, time = 0;
let reduced = false, night = true, C = null, mood = 'idle';
let back, mid, front, veil, mum, calf, gir, drink, herd, puff, blades = [], stalks = [];
let T, U, g, sz = 1, LX = -0.7, LY = -0.7;
let think = 0, write = 0, look = 0, lift = 0, spray = 0, rise = 99, herdX = 0;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rgb = (x) => { const n = parseInt(x.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const fade = (x, a) => `rgba(${rgb(x)},${a})`;
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const hash = (x, y) => { let n = imul(x | 0, 374761393) ^ imul(y | 0, 668265263); n = imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// Points are written as numbers here; pack.py writes them shorter, two signs each
const lists = (s) => s.map ? s : s[0] === '!' ? s.slice(1).split('!').map((l) => l.match(/../g).map((q) => (q.charCodeAt(0) * 87 + q.charCodeAt(1) - 5419) / 2)) : s.split('/').map((l) => l.trim().split(' ').map(Number));
const nums = (s) => s.map ? s : lists(s)[0];
// The same points somewhere else, in another size
const moved = (s, x, y, a = 1, b = a) => nums(s).map((v, i) => i % 2 ? y + v * b : x + v * a);

const DARK = {
	sky: '#150d2c #1f1138 #311543 #4d1a4a #75204a #a52c45 #d64a38 #f57a34 #ffab4e'.split(' '),
	sunA: '#ffd873', sunB: '#ff5a32', glow: '#ff6a34', cloud: '#5a1c48', calm: '#1d1030', low: '#4a1a42',
	far: '#4a1d4c', far2: '#67264c', ground: '#4b1e45 #351741 #241238 #180d2b'.split(' '), strip: '#f0743a',
	water: '#ff9650 #a8434a #3c1c48'.split(' '),
	el: '#26346e', elB: '#10163c', deep: '#080a22', lit: '#4a62a8', rim: '#ff9440', rim2: '#ffd08a', ear: '#8e3050', tusk: '#f3c9a0', tuskB: '#7c5a80',
	giD: '#080a22', gi: '#3e4a88', giB: '#1d2556', patch: '#141a46', patchB: '#0b0f2e',
	zb: '#5d67a4', zs: '#0c1030', leaf: '#16224a', leafB: '#0a0e2a', wood: '#0f1232', nest: '#5c3350',
	grass: '#0d0b26 #1d1740 #6e2c4c #ff9a4a'.split(' '), herd: '#1b1134', dust: '#ffab5c', bird: '#f8d9c8', shadow: '#0b0720'
};
const LIGHT = {
	sky: '#f8d8ac #fbe0ba #fdeaca #ffe5c0 #ffd8a8 #ffc892 #ffb57e #ffa36e #ff9466'.split(' '),
	sunA: '#ff8f5e', sunB: '#ec4f45', glow: '#ff9d6a', cloud: '#fff1dc', calm: '#fff6e6', low: '#ffecd2',
	far: '#e3b7ae', far2: '#efcbb4', ground: '#fbdba6 #f6cb85 #efb863 #dd9a48'.split(' '), strip: '#fff0cf',
	water: '#fff6e2 #b9d6dc #7fb0c4'.split(' '),
	el: '#8499b8', elB: '#4d6088', deep: '#33426a', lit: '#b9c6d6', rim: '#ffd2a0', rim2: '#fff3da', ear: '#d98a78', tusk: '#fffaf0', tuskB: '#d9b9a0',
	giD: '#94505e', gi: '#fbe3b8', giB: '#e9b98c', patch: '#cf6a3c', patchB: '#a04a3c',
	zb: '#fff4e2', zs: '#3d4468', leaf: '#7d8f5a', leafB: '#4c6660', wood: '#6a4a58', nest: '#c98a44',
	grass: '#b8763a #d99a42 #efbb58 #fff0c0'.split(' '), herd: '#a8747c', dust: '#ffd18a', bird: '#ffffff', shadow: '#8d6a86'
};

/* ── Shapes ── */
// A closed smooth curve through points; a point given twice is a sharp corner
function shape(s, open) {
	const p = nums(s), n = p.length / 2, c = new Path2D(), at = (i) => open ? clamp(i, 0, n - 1) : (i + n) % n;
	c.moveTo(p[0], p[1]);
	for (let i = 0; i < n - (open ? 1 : 0); i++) {
		const a = at(i - 1) * 2, b = i * 2, d = at(i + 1) * 2, e = at(i + 2) * 2, f = 1 / 6;
		c.bezierCurveTo(p[b] + (p[d] - p[a]) * f, p[b + 1] + (p[d + 1] - p[a + 1]) * f, p[d] - (p[e] - p[b]) * f, p[d + 1] - (p[e + 1] - p[b + 1]) * f, p[d], p[d + 1]);
	}
	if (!open) c.closePath();
	return c;
}
// A leg, a neck, a trunk or a branch: a line of points, each with its half width
function limb(s) {
	const p = nums(s), n = p.length / 3, a = [], b = [];
	for (let i = 0; i < n; i++) {
		const q = max(0, i - 1) * 3, r = min(n - 1, i + 1) * 3, x = p[r] - p[q], y = p[r + 1] - p[q + 1], d = hypot(x, y) || 1, v = p[i * 3 + 2];
		a.push(p[i * 3] + y / d * v, p[i * 3 + 1] - x / d * v);
		b.unshift(p[i * 3] - y / d * v, p[i * 3 + 1] + x / d * v);
	}
	return shape(a.concat(b));
}

// Several shapes as one silhouette
function union(...a) { const p = new Path2D(); for (const q of a) p.addPath(q); return p; }
const sheet = (W, H, o) => new OffscreenCanvas(W, H).getContext('2d', o), plain = (c) => c.setTransform(1, 0, 0, 1, 0, 0);

// Building the picture takes a while, so it is only written down first, and then done in slices between the frames
let todo = [], next, want = [0, 0, 1, true], pen, old, ghost = 0;
const pencil = (c) => new Proxy({}, {
	get: (o, m) => m === 'real' ? c : (...a) => { todo.push(() => c[m](...a)); },
	set: (o, m, v) => todo.push(() => { c[m] = v; })
});
const later = (f) => { const s = [g, T, U]; todo.push(() => { [g, T, U] = s; f(); }); };

// A prerendered piece: drawn in its own units, kept with the place of its corner
function sprite(x, y, W, H, draw) {
	const was = [g, T, U], a = W * sz + 1, b = H * sz + 1;
	g = pencil(sheet(a, b));
	T = sheet(a, b, { willReadFrequently: true });
	U = sheet(a, b, { willReadFrequently: true });
	g.setTransform(sz, 0, 0, sz, -x * sz, -y * sz);
	draw();
	const c = g.real.canvas;
	[g, T, U] = was;
	return { c: c, x: x, y: y, W: c.width / sz, H: c.height / sz };
}
// Soft shading printed as grain: every pixel of the layer is either ink or nothing
function print(alpha, y0 = 0, y1 = 1e4) {
	const W = T.canvas.width, a = max(0, floor(y0 * sz)), b = min(T.canvas.height, y1 * sz), step = Math.ceil(15e4 / W);
	for (let r = a; r < b; r += step) later(() => {
		const img = T.getImageData(0, r, W, step), d = img.data, cell = round(dpr) || 1;
		for (let y = r, i = 3; i < d.length; y++) for (let x = 0; x < W; x++, i += 4) {
			if (!d[i]) continue;
			const v = d[i] / 255, n = hash(x / cell, y / cell);
			d[i] = 255 * (v + (clamp((v - n) * 3 + min(0.5, v * 2), 0, 1) - v) * GRAIN * 0.72);
		}
		T.putImageData(img, 0, r);
	});
	blit(T.canvas, alpha);
}
function blit(c, alpha) {
	g.save();
	plain(g);
	g.globalAlpha = alpha;
	g.drawImage(c, 0, 0);
	g.restore();
}
function layer(draw) {
	later(() => {
		plain(T);
		T.clearRect(0, 0, 9e4, 9e4);
		T.setTransform(g.real.getTransform());
		T.save();
		draw(T);
		T.restore();
	});
}
// Soft light or shadow that comes in over the edge of a shape
function edge(p, color, dx, dy, blur, alpha, y0, y1) {
	layer((t) => {
		U.globalCompositeOperation = 'copy';
		U.fillRect(-4000, -4000, 9e4, 9e4);
		U.globalCompositeOperation = 'destination-out';
		U.setTransform(t.getTransform());
		U.fill(p);
		t.clip(p);
		if (y1) { t.beginPath(); t.rect(0, y0, VW, y1 - y0); t.clip(); }
		shade(t, color, blur, dx + 9000, dy);
		plain(t);
		t.drawImage(U.canvas, -9000 * sz, 0);
	});
	print(alpha, y1 && y0 + UP, y1 && y1 + UP);
}
function shade(t, color, blur, dx, dy) {
	t.fillStyle = t.shadowColor = color;
	t.shadowBlur = blur * sz;
	t.shadowOffsetX = dx * sz;
	t.shadowOffsetY = dy * sz;
}
// A soft patch of light or shadow inside a shape
function soft(p, list, color, blur, alpha) {
	layer((t) => {
		t.clip(p);
		shade(t, color, blur, 9000, 0);
		t.translate(-9000, 0);
		for (const q of lists(list)) t.fill(shape(q));
	});
	print(alpha);
}
// One solid form under the low sun: color, pattern, shadow side, light side, and a crisp rim
function form(p, y0, y1, a, b, o = {}) {
	const s = o.s || 1;
	g.fillStyle = gradient(0, y0, 0, y1, a, b);
	g.fill(p);
	if (o.skin) { g.save(); g.clip(p); o.skin(); g.restore(); }
	if (o.dim !== 0) edge(p, o.deep || C.deep, LX * 26 * s, LY * 22 * s, 46 * s, (o.dim || 0.75));
	if (o.lit !== 0) edge(p, o.litC || C.lit, -LX * 12 * s, -LY * 12 * s, 26 * s, (o.lit || 0.6));
	if (o.rim !== 0) rim(p, o.rim || 4 * s, 1);
}
function rim(p, r, alpha) {
	const x = -LX * r, y = -LY * r;
	layer((t) => {
		t.fillStyle = C.rim;
		t.fill(p);
		t.globalCompositeOperation = 'destination-out';
		t.translate(x, y);
		t.fill(p);
	});
	blit(T.canvas, alpha);
}
function line(s, wide, color, alpha = 1) {
	g.save();
	g.globalAlpha = alpha;
	g.lineWidth = wide;
	g.lineCap = 'round';
	g.strokeStyle = color;
	for (const q of lists(s)) g.stroke(shape(q, true));
	g.restore();
}
const dot = (x, y, r, color, ry, turn) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, r, ry || r, turn || 0, 0, 7); g.fill(); };

/* ── Elephants ── */
function elephant() {
	const wr = C.deep, leg = (s, a, b, o) => form(limb(s), 480, 900, a, b, o);
	const body = sprite(90, 20, 850, 910, () => {
		const far = mix(C.elB, C.deep, 0.5);
		leg('690 480 105 705 640 66 690 770 50 694 850 54 696 866 50', far, C.deep, { rim: 3 });
		leg('560 520 60 556 660 48 548 770 40 548 835 46 550 850 42', far, C.deep, { rim: 3 });
		const p = union(shape('190 300 240 150 330 84 450 50 590 52 730 92 850 190 910 350 900 520 820 620 660 640 500 640 380 640 260 650 170 590 158 440'), limb('420 520 74 424 620 66 416 720 54 412 810 54 412 868 62 412 888 58'), limb('240 440 88 232 590 74 226 720 57 220 830 58 218 890 68 218 908 62'));
		form(p, 40, 900, C.el, C.elB, { rim: 7 });
		// The chest in the shadow of the head, and the far leg behind the near one
		soft(p, '220 420 300 380 390 420 420 560 380 720 310 740 250 640 214 540/400 900 480 900 480 860 400 860', wr, 60, 0.8);
		soft(p, '186 560 216 556 210 840 180 840/384 680 400 676 396 840 378 840', C.lit, 30, 0.5);
		line('172 700 220 714 276 702/168 722 222 738 278 724/176 742 224 754 274 744/366 706 416 718 466 706/364 726 416 740 466 726/184 596 214 606 250 600/170 850 218 864 272 850', 3.4, wr, 0.5);
	});
	// The ears: thin enough for the sun to shine through
	const ear = (right, x, W) => sprite(x, 20, W, 510, () => {
		const m = (v) => lists(v).map((a) => right ? moved(a, 624, 0, -1.08, 1.03) : a), p = shape(m('222 104 150 58 66 56 -4 98 -44 182 -42 276 -8 356 40 424 92 484 120 486 142 436 176 384 222 356')[0]);
		form(p, 50, 500, mix(C.el, C.ear, night ? 0.25 : 0.4), mix(C.elB, C.ear, night ? 0.3 : 0.5), { lit: 0, dim: 0.3, rim: 0 });
		edge(p, C.ear, LX * -8, 14, 88, 0.95);
		edge(p, C.rim, 0, 0, 26, 0.5);
		line(m('150 200 90 170 30 176/138 250 70 250 0 282/138 300 84 330 40 372/90 170 60 130 40 112/70 250 30 230 -10 226'), 3.5, mix(C.ear, C.rim, 0.45), 0.5);
		line(m('196 150 150 190 132 260 146 340/170 330 130 390 108 450'), 9, wr, 0.32);
		rim(p, 6, 1);
	});
	const earL = ear(0, -70, 310);
	const earR = ear(1, 370, 330);
	const head = sprite(130, 30, 330, 480, () => {
		const p = shape('342 60 384 80 410 130 412 186 432 240 430 304 404 362 388 412 364 458 300 480 236 458 212 412 196 362 170 304 168 240 188 186 190 130 216 80 258 60 300 70');
		const q = union(p, limb('218 320 44 226 390 38 222 424 32 218 444 26'), limb('382 320 44 374 390 38 378 424 32 382 444 26'));
		form(q, 60, 480, mix(C.el, C.lit, 0.12), C.el, { rim: 6, dim: 0.65 });
		// The hollows at the temples, the cheeks, the brow
		soft(q, '220 150 238 140 242 180 228 206/380 150 362 140 358 180 372 206/260 400 300 380 340 400 340 470 260 470/204 330 222 322 226 350 210 360/396 330 378 322 374 350 390 360', wr, 34, 0.8);
		soft(q, '272 96 300 112 328 96 330 180 312 300 288 300 270 180/196 268 214 276 218 300 202 304/404 268 386 276 382 300 398 304/214 380 228 376 226 420 214 418/370 380 382 376 384 420 372 418', C.lit, 36, 0.75);
		line('262 210 300 222 338 210/258 236 300 250 342 236/256 268 300 284 344 268', 3, wr, 0.4);
		for (const q of [-1, 1]) {
			// Small eyes at the sides of the head, under heavy lids
			const x = 300 + q * 105, m = (v) => lists(v).map((a) => moved(a, x, 0, q, 1));
			line(m('-26 216 -6 218 16 230/-22 226 -4 226 13 238/-20 268 0 272 15 260/-16 280 2 284 16 270/-26 250 -30 262 -26 280'), 3.2, wr, 0.55);
			g.fillStyle = wr;
			g.fill(shape(m('-15 249 -4 241 8 243 15 251 4 256 -8 255')[0]));
			dot(x + q, 249, 6, '#05051a', 5.5);
			dot(x - 2, 246.5, 1.8, C.rim2);
			line(m('-17 249 -5 239 9 241 17 251'), 4.5, mix(C.el, wr, 0.45), 1);
		}
	});
	const trunk = sprite(170, 290, 230, 600, () => {
		const p = limb('300 310 78 300 400 66 298 490 53 297 580 45 296 670 38 290 750 33 272 812 29 244 846 25 218 850 22');
		form(p, 300, 860, mix(C.el, C.lit, 0.1), C.el, { rim: 5, lit: 0.8 });
		g.save();
		g.clip(p);
		for (let i = 0, y = 330; y < 800; i++, y += 15 - i * 0.14) {
			const r = 66 - (y - 330) * 0.07, o = hash(i, 3) * 10;
			line([[300 - r, y - 9 + o * 0.4, 300 - r * 0.4, y + 3, 300 + r * 0.4, y + 4, 300 + r, y - 9]], 2.6, wr, (0.3 + hash(i, 8) * 0.3) * smooth(0, 7, i));
		}
		g.restore();
		// It grows out of the face without an edge
		g.globalCompositeOperation = 'destination-in';
		g.fillStyle = gradient(0, 340, 0, 450, '#0000', '#000');
		g.fillRect(0, 0, 900, 900);
	});
	// The tusks: out of their sheaths, down and forward in a long curve
	const tusk = sprite(110, 340, 380, 330, () => {
		for (const s of ['236 384 25 222 440 20 192 510 16 160 560 11 134 588 2', '364 384 25 380 440 20 412 510 16 444 552 11 468 576 2']) form(limb(s), 380, 590, C.tuskB, C.tusk, { litC: C.rim2, deep: C.tuskB, s: 0.5, rim: 3.5, lit: 0.9 });
	});
	return { body: body, earL: earL, earR: earR, head: head, trunk: trunk, tusk: tusk };
}
function makeCalf() {
	const wr = C.deep, s = 0.62, leg = (q, a, b) => form(limb(q), 260, 400, a, b, { s, rim: 3 });
	const far = mix(C.elB, C.deep, 0.4);
	const body = sprite(50, 20, 440, 400, () => {
		leg('380 240 50 372 320 31 364 380 31 364 396 30', far, C.deep);
		leg('250 250 40 262 320 28 270 378 28 268 394 27', far, C.deep);
		form(union(shape('112 120 130 74 166 48 204 52 236 72 300 50 370 58 430 96 462 160 462 230 430 282 350 300 270 304 196 292 160 250 138 222 112 218 88 200 84 160'), limb('418 220 46 426 290 38 424 345 31 424 384 33 424 398 31'), limb('214 240 40 210 310 33 208 360 29 206 388 32 206 399 30')), 40, 400, mix(C.el, C.lit, 0.15), C.elB, { s, rim: 5 });
		line('460 130 478 170 474 226', 6, C.elB);
		line('474 222 470 244 478 256/474 222 480 244 484 252', 4, wr);
		// The mouth, the little tusk, and the down on its back
		line('92 196 116 206 138 196', 3, wr, 0.6);
		for (let i = 0; i < 27; i++) { const x = 130 + i * 9.4, y = 50 + (x < 240 ? pow2(x - 180) * 0.006 : pow2(x - 320) * 0.0024); line([[x, y + 6, x + 3, y - 7]], 1.6, C.rim, 0.75); }
		dot(127, 140, 8.5, wr, 7.5); dot(126, 140, 5, '#05051a'); dot(124, 137, 2, C.rim2);
		line('114 134 127 129 140 138/118 152 128 156 138 151', 2.6, wr, 0.7);
	});
	const ear = sprite(150, 60, 160, 210, () => {
		const p = shape('176 88 214 72 262 92 290 142 282 196 250 236 226 250 208 222 186 176');
		form(p, 70, 250, mix(C.el, C.ear, 0.2), mix(C.elB, C.ear, 0.35), { s, lit: 0, dim: 0.35, rim: 0 });
		edge(p, C.ear, 0, 6, 34, 0.9);
		rim(p, 4, 1);
	});
	return { body: body, ear: ear };
}
// Another of the family, farther off, on the way to the water
function aunt() {
	const a = mix(C.el, C.far2, 0.35), b = mix(C.elB, C.far2, 0.3), f = (p, c, o) => form(p, 20, 190, c, mix(c, b, 0.7), { s: 0.3, rim: 2.4, dim: 0.5, lit: 0.4, ...o });
	return sprite(-10, 0, 230, 200, () => {
		f(union(limb('98 100 16 104 150 11 106 188 11'), limb('150 100 16 146 150 11 148 188 11')), mix(b, C.deep, 0.3));
		f(union(shape('34 62 42 36 62 22 84 31 102 24 136 31 174 35 196 66 194 100 168 116 120 120 84 116 58 98 44 84'), limb('76 96 18 78 150 12 74 188 13'), limb('178 86 18 170 140 12 176 188 13'), limb('42 58 15 28 98 10 24 138 7 14 166 5 6 170 4')), a);
		f(shape('70 36 92 33 112 54 110 84 94 110 84 96 72 70'), mix(a, C.ear, 0.45));
		f(limb('44 84 4 26 101 3 8 101 1'), C.tusk, { lit: 0, dim: 0.2 });
		dot(46, 58, 2.4, '#05051a');
	});
}
const pow2 = (v) => v * v;

/* ── Giraffes ── */
// Patches like cracked earth, each with its own corner cut, smaller toward the legs
function patches(y0, y1, cell, fadeY) {
	const W = 640 * sz | 0, H = (y1 - y0) * sz | 0, q = sheet(W, H), A = rgb(C.patch), B = rgb(C.patchB);
	for (let r = 0; r < H; r += 50) later(() => {
		const img = q.createImageData(W, 50), d = img.data;
		for (let o = 0; o < d.length; o += 4) {
			const y = (r + floor(o / 4 / W)) / sz + y0, u = o / 4 % W / sz / cell, v = y / cell, a = floor(u), b = floor(v);
			let f = 9, s = 9, id = 0;
			for (let j = b - 1; j < b + 2; j++) for (let i = a - 1; i < a + 2; i++) {
				const e = hypot(i + 0.12 + hash(i, j) * 0.76 - u, j + 0.12 + hash(j, i + 57) * 0.76 - v);
				if (e < f) { s = f; f = e; id = hash(i * 3, j * 7); } else if (e < s) s = e;
			}
			const gap = 0.1 + smooth(fadeY - 90, fadeY + 90, y) * 0.5, t = clamp(f * 0.9 + id * 0.3, 0, 1);
			for (let i = 0; i < 3; i++) d[o + i] = B[i] + (A[i] - B[i]) * t;
			d[o + 3] = 255 * clamp((s - f - gap) * cell * sz / 1.6, 0, 1);
		}
		q.putImageData(img, 0, r);
	});
	g.drawImage(q.canvas, 0, y0, W / sz, H / sz);
}
const GI = { s: 0.7, rim: 4.5, lit: 0.5 };
function hoofLeg(s, x, y) {
	form(limb(s), 540, 960, mix(C.giB, C.patchB, 0.45), mix(C.giB, C.patchB, 0.6), { ...GI, deep: C.giD, s: 0.35, rim: 3, lit: 0 });
	hoof(x, y);
}
// A wide dashed line: the hair of a mane, the stripes of a zebra, the weave of a nest
function dash(s, wide, color, a, b = a) {
	g.setLineDash([a, b]);
	g.lineWidth = wide;
	g.strokeStyle = color;
	g.stroke(shape(s, true));
	g.setLineDash([]);
}
const mane = (s) => { line(s, 30, C.patchB); dash(s, 34, C.patch, 6, 3); };
const furry = (p, y0, y1, o) => form(p, y0, y1, C.gi, C.giB, { deep: C.giD, ...o });
// A giraffe's body, near legs and neck in one silhouette
function coat(p, y0, y1, cell, legs) { furry(p, y0, y1, { ...GI, litC: C.rim2, skin: () => patches(y0 - 20, y1, cell, legs) }); }
function hoof(x, y) { g.fillStyle = C.patchB; g.fill(shape(moved('-13 -20 11 -20 21 0 21 0 -16 0 -16 0', x, y))); }
function giraffeHead() {
	const horn = (s, x, y) => { furry(limb(s), -60, 0, { s: 0.2, rim: 2 }); dot(x, y, 9, C.patchB, 8); };
	const H = { s: 0.35, rim: 3, dim: 0.45, lit: 0.5, litC: C.rim2 };
	const leafEar = (s, t) => { furry(shape(s), -30, 30, H); line(t, 5, C.patchB, 0.45); };
	const side = sprite(-90, -80, 250, 200, () => {
		leafEar('-4 14 -26 -12 -58 -24 -84 -20 -84 -20 -66 2 -38 20 -10 28', '-14 14 -40 -2 -66 -13');
		horn('12 2 9 4 -28 6 0 -50 7', -1, -54);
		const p = shape('-22 20 -4 -6 26 -14 50 -4 66 8 92 26 118 44 136 58 140 72 128 80 108 78 84 82 56 78 28 72 0 68 -22 60');
		furry(p, -20, 90, { ...H, skin: () => { for (const q of ['-10 26 8 12 24 26 14 44 -8 44', '18 48 36 42 44 58 28 66', '56 34 70 30 78 44 62 50', '20 2 34 0 32 12 20 12', '-20 52 0 52 4 66 -14 66', '60 58 78 58 74 70 60 70']) { g.fillStyle = C.patch; g.fill(shape(q)); } g.fillStyle = fade(C.patchB, 0.35); g.fill(shape('112 36 140 50 150 80 120 84 108 62')); } });
		horn('24 -2 10 20 -32 7 18 -56 8', 17, -60);
		dot(45, 18, 11, C.patchB, 9.5); dot(46, 18, 8, '#0a0718', 7.5); dot(49, 15, 2.6, '#fff4e0');
		line('32 14 44 6 58 14/56 12 64 10/52 8 60 4', 2.6, '#0a0718');
		line('126 54 132 58', 4, C.patchB);
		line('136 74 116 72 98 66', 2.6, C.patchB, 0.9);
	});
	const jaw = sprite(40, 50, 110, 60, () => form(shape('58 72 90 76 120 76 126 84 112 94 84 92 58 84'), 60, 96, C.giB, mix(C.giB, C.patchB, 0.25), { s: 0.25, rim: 0, lit: 0 }));
	const face = sprite(-110, -90, 220, 250, () => {
		let q;
		const m = (s) => moved(s, 0, 0, q, 1);
		for (q of [-1, 1]) {
			furry(shape(m('26 6 50 -18 80 -28 104 -24 104 -24 86 0 58 16 30 24')), -30, 30, H);
			g.fillStyle = fade(C.patchB, 0.4);
			g.fill(shape(m('40 8 60 -10 88 -18 70 2 50 12')));
			furry(limb([17 * q, 0, 11, 20 * q, -34, 7, 21 * q, -58, 8]), -60, 0, { s: 0.2, rim: 2 });
			dot(21 * q, -62, 10, C.patchB, 9);
		}
		furry(shape('0 -20 26 -14 38 6 44 26 34 52 25 78 27 100 24 120 0 130 -24 120 -27 100 -25 78 -34 52 -44 26 -38 6 -26 -14'), -20, 130, { ...H, skin: () => {
			g.fillStyle = C.patch;
			for (const o of ['-10 -14 10 -14 14 2 0 12 -14 2', '-8 20 8 20 11 40 0 54 -11 40', '-30 44 -18 48 -16 66 -26 66', '30 44 18 48 16 66 26 66']) g.fill(shape(o));
			g.fillStyle = fade(C.patchB, 0.32);
			g.fill(shape('-34 92 0 84 34 92 34 140 -34 140'));
		} });
		for (q of [-1, 1]) {
			dot(36 * q, 25, 10, C.patchB, 11); dot(37 * q, 25, 7.5, '#0a0718', 9); dot(36 * q + 2, 21, 2.4, '#fff4e0');
			line([m('26 17 37 11 47 20'), m('44 15 52 12')], 2.8, '#0a0718');
			line([m('8 97 13 103')], 4.5, C.patchB);
		}
		line('-17 114 0 118 17 114', 2.6, C.patchB, 0.9);
	});
	return { side: side, jaw: jaw, face: face };
}
const tail = (len) => sprite(-30, -10, 60, len + 90, () => {
		furry(limb([0, 0, 9, -4, len * 0.5, 5, 0, len, 4]), 0, len, { s: 0.2, rim: 2 });
		form(shape(moved('-4 -8 5 -8 15 36 3 74 3 74 -11 38', 0, len)), len, len + 70, C.patchB, C.patchB, { s: 0.3, rim: 2.5, lit: 0 });
	});
function makeGiraffe() {
	const neck = '292 500 74 328 420 70 366 310 50 402 200 38 430 100 31 446 40 28 452 22 24';
	return { ...giraffeHead(), tail: tail(150), body: sprite(0, -40, 560, 1010, () => {
		hoofLeg('100 600 42 118 690 27 104 776 20 112 860 12 112 924 13 114 944 14', 116, 952);
		hoofLeg('288 560 44 268 680 27 262 778 20 258 866 12 256 926 13 258 944 14', 262, 952);
		hoof(76, 960);
		hoof(326, 960);
		mane('266 404 284 366 320 292 367 186 402 88 420 30 428 12');
		coat(union(shape('52 508 90 476 160 446 226 404 268 372 340 420 378 490 368 570 318 628 236 652 160 652 104 664 54 640 32 578'), limb(neck), limb('84 580 50 88 650 41 66 770 23 74 862 13 72 926 14 74 944 15'), limb('320 560 48 320 660 34 322 776 23 320 864 13 320 928 14 322 944 15')), 0, 950, 54, 740);
	}) };
}
function makeDrinker() {
	const neck = '306 286 84 376 314 62 446 374 46 504 450 37 546 530 30 566 580 27 572 596 24';
	return { tail: tail(130), body: sprite(0, 130, 640, 590, () => {
		hoofLeg('120 330 40 134 430 27 118 520 20 128 620 12 126 676 13 128 692 14', 130, 708);
		hoofLeg('300 320 48 262 440 28 232 530 19 204 630 12 188 680 13 184 694 14', 186, 708);
		hoof(86, 708);
		hoof(440, 708);
		mane('346 226 380 240 412 262 478 340 536 431 575 519 592 572');
		coat(union(shape('56 232 96 190 170 184 250 196 310 200 372 250 384 320 346 384 262 398 176 394 110 400 58 376 38 300'), limb(neck), limb('88 320 48 96 400 40 76 520 23 84 616 13 82 676 14 84 694 15'), limb('326 330 46 352 440 32 380 536 21 410 630 13 428 680 14 434 694 15')), 180, 700, 50, 500);
	}) };
}

/* ── Zebras, the herd and the birds ── */
// Stripes across a limb: a wide dashed line along its middle
function bars(s, step) {
	const n = nums(s), p = [];
	for (let i = 0; i < n.length; i += 3) p.push(n[i], n[i + 1]);
	dash(p, 74, C.zs, step * 0.5);
}
const zebra = (down) => sprite(-30, -20, 250, 180, () => {
		const o = { s: 0.28, rim: 2.2, dim: 0.5, lit: 0, deep: C.zs }, part = (s, step) => form(limb(s), 0, 150, C.zb, mix(C.zb, C.zs, 0.2), { ...o, skin: () => bars(s, step) });
		const far = (s) => form(limb(s), 90, 150, mix(C.zb, C.zs, 0.55), C.zs, { ...o, skin: () => bars(s, 7) });
		far('76 92 11 80 120 6 78 138 4 76 147 5'); far('160 92 13 164 116 7 158 132 5 159 147 5');
		line('186 62 197 84 196 120', 5, C.zs);
		part('172 84 20 181 112 8 174 130 5.5 176 142 5 175 148 6', 7.5);
		part('66 86 15 62 116 8 62 132 5 61 142 5 59 148 6', 7.5);
		const body = shape('44 62 70 50 104 52 140 46 172 46 191 66 188 92 166 104 132 110 96 108 62 104 44 86');
		form(body, 40, 112, C.zb, mix(C.zb, C.zs, 0.15), { ...o, skin: () => bars('44 76 32 110 80 32 150 76 34 196 92 40', 11) });
		const neck = down ? '66 74 25 36 92 17 16 112 12' : '66 74 26 44 44 17 28 20 12', head = down ? '18 108 12 4 126 10 -8 142 6.5 -11 147 5' : '32 15 12 14 26 10 -3 37 7 -8 41 5';
		line(down ? '66 48 34 74 8 100' : '74 48 54 26 36 4', 9, C.zs, 1);
		part(neck, 9);
		for (const q of down ? ['18 100 24 84 30 80 29 96', '8 102 8 86 14 80 18 96'] : ['34 6 36 -10 42 -14 44 2', '24 6 22 -9 27 -15 33 2']) form(shape(q), -14, 10, C.zb, C.zb, { ...o, rim: 1.5 });
		form(limb(head), 0, 150, C.zb, C.zb, { ...o, skin: () => { bars(head, 5.5); dot(down ? -11 : -8, down ? 146 : 40, 8, C.zs); } });
		dot(down ? 6 : 17, down ? 116 : 21, 2.4, '#06061a');
	});
// Six steps of a walking gnu or zebra, small and far away
function makeHerd() {
	const all = [];
	for (let z = 0; z < 2; z++) for (let f = 0; f < 6; f++) all.push(sprite(-8, -6, 74, 52, () => {
		const a = f / 6 * PI * 2, c = C.herd, leg = (x, y, p) => { const t = sin(a + p) * 7, u = max(0, cos(a + p)) * 5; line([[x, y, x + t * 0.5 + (x > 30 ? 2 : -1), y + 10, x + t, 42 - u]], 2.6, c); };
		leg(20, 24, 0); leg(23, 24, PI); leg(47, 22, 1.6); leg(50, 22, PI + 1.6);
		g.fillStyle = c;
		g.fill(shape(z ? '14 16 30 13 48 12 54 18 53 26 40 29 24 29 15 26' : '12 12 22 7 36 11 50 13 54 19 52 26 38 27 24 30 13 27'));
		g.fill(limb(z ? '18 20 8 9 11 5 4 7 4 -2 14 2.5' : '16 18 9 8 17 6 3 20 4.5 -3 29 3'));
		if (!z) { line('4 15 -2 12 0 7/5 15 9 11 7 6', 1.6, c); }
		line('54 16 58 24 57 31', 2, c);
	}));
	return all;
}
// A bird in the air: the body with its trailing legs, and two wings that go up and down
function bird(x, y, s, flap, color) {
	const a = s / 20, b = a * (sin(flap) * 0.9 + 0.15);
	g.fillStyle = color;
	g.fill(union(shape(moved('-12 -2 -6 -2 0 -3 8 -1 14 1 8 2 -2 2 -8 1', x, y, a)), shape(moved('-3 0 1 -12 11 -22 11 -22 8 -7 6 0', x, y, a, b))));
}

/* ── The land ── */
function gradient(x0, y0, x1, y1, ...s) {
	const f = pen.createLinearGradient(x0, y0, x1, y1);
	s.forEach((v, i) => f.addColorStop(i / (s.length - 1), v));
	return f;
}
// 0 behind the text, 1 at the sides
const open = (x, wide = 0) => { const a = abs(x * k - w / 2), i = 390 - wide * 70 + 70 * smooth(2300, 1500, w); return w < 1100 ? 0 : smooth(i, i + max(230, (w / 2 - 390) * (0.38 + wide * 0.3)), a); };
// Mix the finished layer toward one color, with a little noise so that no steps show
function wash(color, strength, wavy) {
	const c = g.real, W = c.canvas.width, H = c.canvas.height, from = rgb(color), to = rgb(wavy ? C.low : color), row = [], far = round(260 * sz);
	for (let x = -far; x < W + far; x++) row.push(strength * (CALM_CHAT ? TEXT_CALM : 0) * pow(1 - open(x / sz, wavy), wavy ? 1 : 1.5));
	for (let r = 0; r < H; r += 50) later(() => {
		const img = c.getImageData(0, r, W, 50), d = img.data;
		for (let y = r, i = 0; i < d.length; y++) for (let x = 0, v = y / sz, m = min(1, pow2(y / H) * 2.2), s = far + round(wavy * sz * (120 * sin(v / 92) + 60 * sin(v / 37 + 1))); x < W; x++, i += 4) {
			const a = row[x + (x * 2 < W ? s : 2 * far - s)], n = hash(x, y) - 0.5, e = d[i + 3];
			for (let j = 0; j < 3; j++) d[i + j] = e ? d[i + j] + (from[j] + (to[j] - from[j]) * m - d[i + j]) * a + n : from[j];
			if (!e) d[i + 3] = a && a * 255 + n * 9;
		}
		c.putImageData(img, 0, r);
	});
}
function glow(x, y, r, color, alpha, sy = 1) {
	layer((t) => {
		const f = t.createRadialGradient(0, 0, 0, 0, 0, r);
		for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, fade(color, pow2(1 - i / 8).toFixed(3)));
		t.translate(x, y);
		t.scale(1, sy);
		t.fillStyle = f;
		t.fillRect(-r, -r, r * 2, r * 2);
	});
	print(alpha);
}
function paintBack() {
	const top = -UP, n = C.sky.length, sx = 2075 + RX;
	g.fillStyle = C.sky[0];
	g.fillRect(0, top, VW, 1300 + UP);
	// The sky: long bands that swing up and around the sun
	for (let i = 0; i < n; i++) {
		const p = new Path2D(), y0 = i ? i * (137 - i * 3.5) : top - 200;
		p.moveTo(0, 1300);
		for (let x = 0; x <= VW + 40; x += 40) {
			const a = x / 2560, d = (x - sx) / 620;
			p.lineTo(x, y0 + sin(a * 5.2 + i * 0.75) * (34 - i * 2.4) + sin(a * 11 + i * 2) * 8 - exp(-d * d) * (i * 9) + (1 - i / 9) * 20);
		}
		p.lineTo(VW + 40, 1300);
		g.fillStyle = gradient(0, y0 - 30, 0, y0 + 190, mix(C.sky[i], C.sky[min(n - 1, i + 1)], night ? 0.34 : 0.5), C.sky[i]);
		g.fill(p);
		if (i) edge(p, C.sky[i - 1], 0, 26, 60, 0.35, y0 - 90, y0 + 190);
	}
	wash(C.calm, night ? 0.86 : 0.72, 1);
	glow(sx, 730, 820, C.sky[night ? 5 : 8], 0.9, 0.9);
	glow(sx, 700, 600, C.glow, night ? 0.85 : 0.6, 0.9);
	glow(120, 860, 700, C.glow, night ? 0.55 : 0.3, 0.55);
	if (night) for (let i = 0; i < STARS; i++) {
		const x = hash(i, 11) * VW, y = top + pow2(hash(i, 12)) * (430 + UP), r = 1 + pow2(hash(i, 13)) * 1.7;
		dot(x, y, r, fade('#ffe9d2', (0.35 + 0.6 * open(x)) * (0.4 + hash(i, 14) * 0.6)));
	}
	// The sun
	const sun = new Path2D();
	sun.arc(sx, 640, 318, 0, 7);
	g.fillStyle = gradient(0, 322, 0, 926, C.sunA, mix(C.sunA, C.sunB, 0.45), C.sunB);
	g.fill(sun);
	edge(sun, C.sunA, 20, 30, 90, 0.5);
	// Thin clouds across it
	g.save();
	for (const [x, y, W, H] of lists('1830 742 420 15/2190 806 560 20/1900 850 380 12/2330 452 360 13/1690 596 230 9/420 700 420 14/90 600 330 15')) {
		const X = x + (x > 1280 ? RX : 0);
		g.globalAlpha = W / 420;
		g.fillStyle = gradient(0, y - H, 0, y + H, mix(C.cloud, C.rim2, night ? 0.25 : 0.6), C.cloud);
		g.fill(shape(moved('-50 10 -50 10 -30 -50 -5 -100 20 -35 50 -10 50 -10 24 70 -10 50 -34 90', X, y, W / 100, H / 100)));
	}
	g.restore();
	// The far table mountain, and a nearer ridge
	const table = shape(moved('-340 960 -180 880 -60 836 10 760 26 742 26 742 200 735 380 741 540 737 556 740 556 740 590 790 680 838 860 890 1060 960', VW / 2 - 640, 0));
	form(table, 735, 920, C.far, mix(C.far, C.far2, 0.8), { litC: C.glow, deep: mix(C.far, C.calm, night ? 0.6 : 0), rim: 0, lit: 0.25, dim: 0.5 });
	g.fillStyle = gradient(0, 850, 0, 920, C.far2, mix(C.far2, C.strip, 0.35));
	g.fill(union(shape('-60 940 -60 860 130 846 300 872 520 888 800 893 800 940'), shape(moved('-900 893 -560 880 -300 866 -120 870 60 856 60 940 -900 940', VW, 0))));
	g.fillRect(700, 891, VW - 1500, 20);
	g.fillStyle = C.ground[0];
	g.fillRect(0, 905, VW, 400);
	// The last strip of light
	g.fillStyle = gradient(0, 0, VW, 0, ...[...Array(31)].map((v, i) => fade(C.strip, 0.04 + 0.96 * open(i / 30 * VW))));
	g.fillRect(0, 901, VW, 6);
}
// The long shadow of an animal on the ground: its own shape, tipped over, fainter the farther
function shadow(s, x, y, sc, lean, foot) {
	const t = s.c, q = pencil(sheet(t.width, t.height));
	q.drawImage(s.c, 0, 0);
	q.globalCompositeOperation = 'source-in';
	q.fillStyle = gradient(0, 0, 0, t.height, fade(C.shadow, 0), fade(C.shadow, 0.2), fade(C.shadow, night ? 0.7 : 0.5));
	q.fillRect(0, 0, t.width, t.height);
	g.save();
	g.transform(sc, 0, -lean * sc, -0.42 * sc, x + lean * foot * sc, y + foot * 1.42 * sc);
	g.drawImage(q.real.canvas, s.x, s.y, s.W, s.H);
	g.restore();
}
function paintMid() {
	// The plain in long low swells
	const hill = (y, a, f, ph, i) => {
		const p = new Path2D();
		p.moveTo(-20, 1320);
		for (let x = -20; x <= VW + 40; x += 30) p.lineTo(x, y + sin(x / f + ph) * a + sin(x / f * 2.3 + ph * 3) * a * 0.3);
		p.lineTo(VW + 40, 1320);
		g.fillStyle = gradient(0, y - a, 0, y + 190, mix(C.ground[i - 1], C.ground[i], 0.4), C.ground[i]);
		g.fill(p);
		edge(p, mix(C.strip, C.ground[i], 0.45), 0, 5, 24, 0.5, y - 40, y + 50);
	};
	hill(958, 9, 420, 0.6, 1);
	hill(1030, 14, 520, 2.4, 2);
	// The waterhole
	const x0 = 720, x1 = VW - 840;
	const pool = shape(moved('0 1118 12 1086 30 1078 50 1086 72 1076 92 1090 103 1122 90 1158 66 1170 42 1186 16 1172', x0, 0, (x1 - x0) / 100, 1));
	if (w >= 1100) {
		g.save();
		g.translate(0, 7);
		g.fillStyle = mix(C.ground[2], C.shadow, 0.4);
		g.fill(pool);
		g.translate(0, -7);
		const [a, b, c] = C.water, d = night ? c : mix(c, C.calm, 0.55);
		g.fillStyle = gradient(x0, 0, x1, 0, a, b, d, d, b, a);
		g.fill(pool);
		edge(pool, C.water[2], 0, 16, 30, 0.7, 1060, 1200);
		g.restore();
	}
	hill(1196, 12, 610, 4.4, 3);
}
	// Seen behind the mother: a trunk that forks wide, and flat plates of leaves
const makeAcacia = () => sprite(1640, -60, 1000, 720, () => {
		const wood = (s) => form(limb(s), 100, 600, C.wood, mix(C.wood, C.deep, 0.4), { s: 0.4, rim: 3.5, lit: 0.2 });
		wood('2500 660 44 2486 520 34 2462 420 30 2420 340 22 2340 270 15 2240 222 10 2130 196 6');
		wood('2470 440 26 2500 340 19 2560 240 13 2620 180 8');
		wood('2300 246 10 2200 250 7 2080 226 5 1960 204 3');
		wood('2496 350 13 2470 260 9 2490 180 6');
		for (const [x, y, W, H, sd] of lists('2010 200 420 46 1/2440 196 560 58 2/2200 136 620 60 3/2520 104 460 56 4/1840 214 190 22 6/2330 72 420 40 5')) {
			const p = shape(moved('-50 0 -36 -55 -10 -85 16 -80 40 -50 50 0 30 20 0 10 -30 22', x, y, W / 100, H / 100));
			for (let i = 0; i < W * 0.62; i++) {
				const t = hash(i, sd) * 2 - 1, under = hash(sd, i) < 0.38, e = (1 - t * t) ** 0.6, yy = under ? y + H * 0.18 + hash(i, sd + 9) * 12 : y - H * 0.9 * e + (hash(i, sd + 5) - 0.6) * 15, r = 3.5 + hash(i, sd + 3) * 6.5;
				const q = new Path2D();
				q.ellipse(x + t * W * 0.53, yy, r * 1.5, r * 0.62, (hash(i, 77) - 0.5) * 1.1, 0, 7);
				p.addPath(q);
			}
			form(p, y - H, y + H * 0.3, C.leaf, C.leafB, { s: 0.45, rim: 3, dim: 0.5, lit: 0.55, deep: C.leafB });
		}
		// The weaver birds' nests
		for (const [x, y, l, d] of lists('1982 212 56 115/2094 232 34 85/1888 222 26 72')) {
			line([[x, y, x + 3, y + l * 0.5, x, y + l]], 2.4, C.wood);
			const s = d / 100, p = shape(moved('0 -8 15 8 26 32 24 58 12 72 10 96 -6 98 -9 76 -25 60 -26 32 -14 8', x, y + l, s));
			form(p, y + l, y + l + 90 * s, C.nest, mix(C.nest, C.deep, 0.35), { s: 0.4, rim: 3, litC: C.rim });
			g.save();
			g.clip(p);
			dash([x, y + l - 9 * s, x + 9, y + l + 50 * s, x, y + l + 99 * s], 70, mix(C.nest, C.deep, 0.6), 2, 4);
			g.restore();
			dot(x + 2 * s, y + l + 95 * s, 7 * s, C.deep, 3.4 * s);
		}
	});
function makeBlades() {
	blades = [0, 1, 2, 3, 4, 5].map((v) => sprite(-110, -250, 220, 262, () => {
		const [a, b, c, d] = C.grass;
		for (let i = 0; i < 24; i++) {
			const x = (hash(i, v) - 0.5) * 84, tall = (0.35 + hash(i, v + 20) * 0.65) * (v % 2 ? 236 : 170), lean = (hash(i, v + 40) - 0.45) * 84, r = 2.2 + hash(i, v + 60) * 2.4, t = i / 24, seed = v % 2 && i % 4 === 0;
			g.fillStyle = gradient(0, 0, 0, -tall, mix(a, b, t * 0.5), mix(b, c, t * 0.8), mix(c, d, 0.25 + t * 0.6));
			g.fill(limb([x, 10, r, x + lean * 0.2, -tall * 0.45, r * 0.8, x + lean * 0.9, -tall * (seed ? 0.96 : 0.92), seed ? 0.9 : 0.3]));
			if (seed) for (let j = 0; j < 12; j++) { const q = j / 12; dot(x + lean * (0.94 - q * 0.3) + (j % 2 ? 1 : -1) * (1 + q * 4), -tall * (0.99 - q * 0.26), 1.5, mix(c, d, 0.75 - q * 0.4), 6.5, lean * 0.008 + (j % 2 ? 0.55 : -0.45)); }
		}
	}));
	stalks = [];
	const n = round(VW / 27 * GRASS);
	for (let i = 0; i < n; i++) {
		const x = (i + hash(i, 5)) / n * VW, o = w < 1100 ? 0.15 : open(x), y = 1302 + hash(i, 6) * 16 - (i % 3 === 0 ? 34 * o : 0);
		stalks.push({ x, y, v: floor(hash(i, 9) * 6), s: (0.28 + 0.62 * o) * (0.75 + hash(i, 7) * 0.5), f: hash(i, 8) < 0.5 ? -1 : 1 });
	}
	stalks.sort((a, b) => a.y - b.y);
}

/* ── Putting it together ── */
// Everything that belongs to one finished picture, so that the old one can stay while the next is made
const hold = () => [w, h, dpr, night, C, k, VW, UP, RX, sz, mum, calf, gir, drink, herd, back, mid, blades, stalks, puff, veil];
const keep = (a) => { [w, h, dpr, night, C, k, VW, UP, RX, sz, mum, calf, gir, drink, herd, back, mid, blades, stalks, puff, veil] = a; };
function build() {
	const was = hold();
	todo = [];
	[w, h, dpr, night] = want;
	C = night ? DARK : LIGHT;
	k = min(h / 1300, 0.1 + w / 2100);
	VW = w / k;
	UP = h / k - 1300;
	RX = VW - 2560;
	sz = k * dpr;
	LX = -0.72; LY = -0.69;
	mum = elephant();
	calf = makeCalf();
	LX = 0.78; LY = -0.62;
	gir = makeGiraffe();
	drink = makeDrinker();
	herd = makeHerd();
	const z1 = zebra(true), z2 = zebra(false);
	LX = -0.6; LY = -0.8;
	const tree = makeAcacia();
	back = sprite(0, -UP, VW, 1300 + UP, paintBack);
	mid = sprite(0, -UP, VW, 1300 + UP, () => {
		paintMid();
		g.drawImage(tree.c, tree.x + RX, tree.y, tree.W, tree.H);
		shadow(gir.body, 44, 118, 1.06, 0.7, 956);
		shadow(drink.body, 372, 634, 0.76, 0.1, 704);
		const zeb = (s, x, y, c, foot = 148) => { x += RX; shadow(s, x, y, c, -0.3, foot); g.drawImage(s.c, x + s.x * c, y + s.y * c, s.W * c, s.H * c); };
		zeb(aunt(), 1842, 776, 0.98, 190);
		if (w >= 1100) { zeb(z2, 1586, 984, 0.86); zeb(z1, 1512, 1008, 0.92); }
	});
	makeBlades();
	puff = sprite(-64, -64, 128, 128, () => glow(0, 0, 64, C.dust, 1));
	// Behind the text, everything sinks toward one quiet tone
	veil = sprite(0, -UP, VW, 1300 + UP, () => {
		const narrow = smooth(2300, 1300, w);
		wash(C.calm, (night ? 0.4 : 0.48) + narrow * (w < 1100 ? 0.25 : 0.4), 0);
	});
	next = hold();
	keep(was);
}
// A slice of the work; when all is done, the new picture fades in over the old one
function work() {
	const was = hold(), t = performance.now();
	keep(next);
	while (todo.length && performance.now() - t < 9) todo.shift()();
	g = pen;
	if (todo.length) return keep(was);
	if (was[15]) {
		old = sheet(screen.width, screen.height).canvas;
		old.getContext('2d').drawImage(screen, 0, 0);
		ghost = 1;
	}
	screen.width = w * dpr;
	screen.height = h * dpr;
}
const put = (s, x = 0, y = 0) => g.drawImage(s.c, s.x + x, s.y + y, s.W, s.H);
const base = (x, y, s) => g.setTransform(sz * s, 0, 0, sz * s, x * sz, (y + UP) * sz);
// A piece that turns or leans around a point
function hinge(s, x, y, sx, skew, lean = 0) {
	g.save();
	g.translate(x, y);
	g.transform(sx, skew, lean, 1, 0, 0);
	g.translate(-x, -y);
	put(s);
	g.restore();
}
function drawElephant() {
	const e = mum, beat = EAR_FAN * (0.05 + 0.1 * smooth(0.1, 0.9, sin(time * 0.23)) + 0.17 * think), a = 1 - beat * (0.5 + 0.5 * sin(earT)), nod = sin(time * 0.5) * 3;
	base(1985 + RX, 284, 1);
	put(e.body);
	g.translate(0, nod);
	hinge(e.earL, 214, 220, a, (1 - a) * 0.22);
	hinge(e.earR, 388, 220, 1 - (1 - a) * 0.92, -(1 - a) * 0.2);
	put(e.tusk);
	put(e.head);
	hinge(e.trunk, 300, 400, 1, 0, sin(time * 0.6) * 0.045);
}
let earT = 0;
const drops = [];
function drawCalf(dt) {
	const n = 13, p = [], top = [], rings = [];
	base(1752 + RX, 882, 0.79);
	put(calf.body);
	// The trunk, from hanging with a curl at its end to held up high
	let a = PI * 0.62 - lift * 0.55, px = 121, py = 158;
	for (let i = 0; i < n; i++) {
		const q = i / (n - 1), v = i ? 27 - 18 * pow(q, 0.8) : 20, r = v - 1.5;
		p.push(px, py, v);
		a += sin(time * 0.9) * 0.05 * (1 - lift) + (1 - lift) * (q < 0.45 ? -0.05 : 0.13 + 0.07 * sin(time * 0.35)) + lift * (q < 0.65 ? 0.4 : 0);
		const X = px - sin(a) * r, Y = py + cos(a) * r;
		if (i > 1) { top.push(X, Y); rings.push([X, Y, px + sin(a) * r, py - cos(a) * r]); }
		px += cos(a) * 15.5; py += sin(a) * 15.5;
	}
	g.fillStyle = C.el;
	g.fill(limb(p));
	line(rings, 2, C.deep, 0.35);
	line([top], 3.4, C.rim);
	const a2 = 1 - (0.06 + 0.1 * think) * EAR_FAN * (1 + sin(earT * 1.3 + 1));
	hinge(calf.ear, 184, 140, a2, (1 - a2) * 0.3);
	// The water it sprays
	if (spray > 0 && lift > 0.8) {
		spray -= dt;
		for (let i = 0; i < 4 && drops.length < 190; i++) { const v = a + (random() - 0.5) * 0.75, f = 240 + random() * 260; drops.push({ x: px, y: py, u: cos(v) * f, v: sin(v) * f, t: 0, r: 1.6 + random() * 3.6 }); }
	}
	for (let i = drops.length - 1; i >= 0; i--) {
		const p = drops[i];
		p.t += dt; p.v += 420 * dt; p.x += p.u * dt; p.y += p.v * dt;
		if (p.y > 400 || p.t > 2.6) { drops[i] = drops[drops.length - 1]; drops.pop(); continue; }
		g.globalAlpha = min(1, 2.6 - p.t) * (0.6 + 0.4 * sin(p.t * 14 + i));
		dot(p.x, p.y, p.r, i % 3 ? (night ? C.rim2 : '#8cc4d8') : '#fff', p.r * 1.25);
	}
	g.globalAlpha = 1;
}
function drawHead(o, t) {
	const blink = time % 4.7 < 0.16, ch = time % CHEW_EVERY < 4 ? sin(time * 7) : -1;
	if (t < 0.5) {
		g.save();
		g.scale(1 - t, 1);
		g.save(); g.translate(ch * 2, 1 + ch * 3); put(gir.jaw); g.restore();
		put(gir.side);
		if (blink && o) dot(45, 18, 11, C.patch, 9.5);
		g.restore();
		return;
	}
	g.save();
	g.translate(18, 0);
	g.scale(0.3 + t * 0.7, 1);
	g.rotate(ch * 0.012);
	put(gir.face);
	if (blink) for (const q of [-37, 37]) dot(q, 25, 10.5, C.patch, 11);
	g.restore();
}
function drawGiraffes() {
	base(44, 118, 1.06);
	// It leans a little from its feet
	const lean = sin(time * 0.27) * 0.012;
	g.transform(1, 0, -lean, 1, 950 * lean, 0);
	wag(44, 520, gir.tail, 0);
	put(gir.body);
	g.translate(452, 14); g.rotate(0.06 + sin(time * 0.4) * 0.03);
	drawHead(1, look);
	base(372, 634, 0.76);
	wag(50, 246, drink.tail, 2);
	put(drink.body);
	g.translate(560, 584); g.rotate(0.78 + sin(time * 0.35) * 0.02);
	drawHead(0, 0);
}
function wag(x, y, s, p) {
	g.save(); g.translate(x, y); g.rotate(0.1 + sin(time * 1.2 + p) * 0.15 * smooth(-0.3, 0.7, sin(time * 0.27 + p))); put(s); g.restore();
}
function drawHerd(dt) {
	if (write < 0.01) return;
	herdX += dt * 34;
	const span = VW + 400, step = span / 26;
	for (let i = 0; i < 26; i++) {
		const x = span - 200 - ((i * step + hash(i, 91) * step * 0.9 + herdX) % span), y = 846 + hash(i, 92) * 16, s = herd[(hash(i, 93) < 0.32 ? 6 : 0) + (floor(time * 7 + i * 1.7) % 6)], c = 1.45 + (y - 846) * 0.03;
		const o = open(x);
		base(x, y, c);
		g.globalAlpha = write * (0.15 + 0.85 * o);
		put(s);
		if (i % 2) { g.globalAlpha = write * (night ? 0.7 : 0.9) * (0.15 + 0.88 * o) * (0.7 + 0.3 * sin(time + i)); g.drawImage(puff.c, 10, -16 - sin(time * 0.7 + i) * 7, 150, 66); }
	}
	g.globalAlpha = 1;
}
function drawAir(dt) {
	// Dust in the light around the sun
	base(0, 0, 1);
		for (let i = 0; i < 46; i++) {
			const q = (hash(i, 72) + time * 0.006) % 1, x = VW - 860 + hash(i, 71) * 820 + sin(time * 0.2 + i) * 30, y = 1180 - q * 620;
			g.globalAlpha = open(x) * sin(q * PI) * (0.35 + 0.35 * sin(time * 0.8 + i));
			dot(x, y, 1 + hash(i, 73) * 2.2, C.rim2);
		}
	const flight = (time + EGRETS_EVERY * 0.75) % (34 + EGRETS_EVERY) / 34;
	if (EGRETS_EVERY && flight < 1 && !reduced) {
		for (let i = 0; i < 7; i++) {
			const row = i + 1 >> 1, x = VW + 150 - flight * (VW + 500) + row * 58, y = 350 - UP * 0.5 - sin(flight * 2.6) * 190 + row * (i & 1 ? 30 : -22) + sin(time * 0.8 + i) * 6;
			g.globalAlpha = 0.25 + 0.75 * open(x);
			bird(x, y, 30, time * 4.4 + i * 0.7, C.bird);
		}
	}
	if (rise < 9) {
		rise += dt;
		for (let i = 0; i < 15; i++) {
			const t = rise - hash(i, 51) * 0.9;
			if (t < 0) continue;
			const x = RX + 1950 + hash(i, 52) * 560 - t * (46 + hash(i, 53) * 60), y = 130 + hash(i, 54) * 80 - t * (34 + hash(i, 55) * 34) + 6 * sin(t * 2 + i);
			g.globalAlpha = min(1, t * 3) * (0.2 + 0.8 * open(x));
			bird(x, y, 15 + hash(i, 56) * 7, t * 15 + i, C.bird);
		}
	}
	g.globalAlpha = 1;
}
function drawGrass() {
	for (const s of stalks) {
		const wind = WIND * (0.05 * sin(time * 1.5 + s.x * 0.02) + 0.17 * smooth(0.1, 1, sin(time * 0.9 - s.x * 0.0042)));
		g.setTransform(sz * s.s * s.f, 0, wind * sz * s.s, sz * s.s, s.x * sz, (s.y + UP) * sz);
		put(blades[s.v]);
	}
}
function shimmer() {
	if (w < 1100) return;
	base(0, 0, 1);
	const x0 = 760, W = VW - 840 - x0;
	for (let i = 0; i < 26; i++) {
		const y = 1096 + hash(i, 61) * 66, e = 0.1 + abs(y - 1128) / 300, x = x0 + W * (e + hash(i, 62) * (1 - 2 * e)), l = 16 + hash(i, 63) * 52;
		g.globalAlpha = max(0, sin(time * (0.5 + hash(i, 64) * 0.6) + i * 2)) * (0.1 + 0.6 * open(x));
		dot(x, y, l, C.rim2, 1.5);
	}
	g.globalAlpha = 1;
}
function act(dt) {
	const ease = (v, to, r) => v + (to - v) * (1 - exp(-dt * r)), busy = mood !== 'idle' && mood !== 'writing';
	think = ease(think, busy ? 1 : 0, 1.6);
	write = ease(write, mood === 'writing' ? 1 : 0, mood === 'writing' ? 0.9 : 0.35);
	earT += dt * (1 + think * 1.5) * (reduced ? 0.3 : 1);
	// The giraffe looks at us while the AI thinks, and now and then by itself
	look = ease(look, busy || time % 47 > 42 ? 1 : 0, 3);
	lift = ease(lift, spray > 0 ? 1 : 0, spray > 0 ? 2.4 : 1.3);
}
function frame(now) {
	requestAnimationFrame(frame);
	if (todo.length) work();
	if (!back || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time += dt * SPEED * (reduced ? 0.25 : 1);
	act(dt);
	plain(g);
	g.globalAlpha = 1;
	g.drawImage(back.c, 0, 0);
	drawHerd(dt);
	plain(g);
	g.drawImage(mid.c, 0, 0);
	shimmer();
	drawGiraffes();
	drawElephant();
	drawCalf(dt);
	drawAir(dt);
	drawGrass();
	plain(g);
	g.drawImage(veil.c, 0, 0);
	if (ghost > 0) {
		g.globalAlpha = ghost;
		g.drawImage(old, 0, 0, screen.width, screen.height);
		ghost -= dt * 1.5;
	}
}

self.onmessage = (e) => {
	const d = e.data, is = (...a) => a.includes(d.type);
	if (is('init', 'resize')) {
		if (d.canvas) {
			screen = d.canvas;
			pen = g = screen.getContext('2d');
			want[3] = !d.theme || d.theme.dark !== false;
			requestAnimationFrame(frame);
		}
		want = [d.width || 1, d.height || 1, min(1.5, d.dpr || 1), want[3]];
		build();
	}
	if (is('init', 'motion')) reduced = !!d.reducedMotion;
	if (is('theme') && want[3] !== (d.dark !== false)) { want[3] = !want[3]; build(); }
	if (is('activity')) {
		if (d.state === 'idle' && mood !== 'idle' && d.ended === 'done' && !reduced) {
			rise = 0;
			if (SPRAY) spray = 2.6;
		}
		mood = d.state;
	}
};
