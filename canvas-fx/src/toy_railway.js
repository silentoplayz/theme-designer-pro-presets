/**
 * Title: Toy Railway
 * Description: A toy train runs round a mountain and a town. The barrier goes down while the AI thinks, the train hurries and gains wagons while it writes, and stops at the station when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TRAIN_SPEED  = 62;    // the train at rest, px a second (0-200)
const WRITE_SPEED  = 165;   // its speed while the AI writes (20-300)
const WAGONS       = 3;     // wagons at rest (1-8)
const MORE_WAGONS  = 5;     // wagons it gains while the AI writes (0-6)
const STEAM        = 1;     // amount of steam (0-2)
const TRAFFIC      = 4;     // cars on the road (0-5)
const WIND         = 1;     // windmill (0-3)
const WINDOWS_LIT  = 0.8;   // share of lit windows, in Dark (0-1)
const LAMPS        = 1;     // lamps and headlights, in Dark (0-1.5)
const SOFT_CORNERS = 1;     // blur at the near and far edge (0-1)
const TEXT_CALM    = 1;     // how quiet it is behind the text, with Calm Chat on (0-1)
const BALLOON      = true;  // a small balloon rises when the AI is done
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ─── */

// The paints
const C = { red: 'e0443a', yel: 'f7bb36', blu: '3d84d6', tea: '49b0a6', cre: 'fbecd0', whi: 'fffaf0', cor: 'f28663', pin: 'f3a6b0', bro: '8e5a40', woo: 'dba468', sto: 'c3bac0', dst: '8d85a0', gre: '78bd62', dgr: '3c9168', lim: 'a9cf5c', sla: '56628f', nav: '37406f', ora: 'f09440', lak: '5cc0dc', roa: 'b8aeb6', gld: 'ffcf5a', rck: 'b89d98', sno: 'fbfaff', moo: '8cb877', blk: '3b3650' };
const { floor, round, max, min, abs, sin, cos, PI, hypot, exp, ceil } = Math;
const K = 0.866, Q = 1.2247, V = 0.7071, PUFFS = 60, LEN = 90;
const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
const pen = (c) => c.getContext('2d');
const mk = (a, b) => new OffscreenCanvas(max(1, round(a)), max(1, round(b)));
const times = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };
const pts = (s) => s.split(' ').map((p) => p.split(',').map(Number));
let canvas, ctx, last = 0, held = 0, time = 0, reduced, old, blend = 0, steps = [], next, size, night;
// What belongs to one picture. While the next one is being built, the two take turns here
let g, w, h, dpr, S, DW, DH, lx, rx, top, dark, memo, base, mid, lit, near, veil, glow, beam, puff, SH, ALL, seed, px, py, pz, pd, pe, n, L, sIn, sOut, sB0, sB1, sStop, sX1, sX2;
const swap = (v) => { const now = [g, w, h, dpr, S, DW, DH, lx, rx, top, dark, memo, base, mid, lit, near, veil, glow, beam, puff, SH, ALL, seed, px, py, pz, pd, pe, n, L, sIn, sOut, sB0, sB1, sStop, sX1, sX2]; [g, w, h, dpr, S, DW, DH, lx, rx, top, dark, memo, base, mid, lit, near, veil, glow, beam, puff, SH, ALL, seed, px, py, pz, pd, pe, n, L, sIn, sOut, sB0, sB1, sStop, sX1, sX2] = v; return now; };
let state = 'idle', speed = 0, stop = -1, halt = 0, shine = 0, rise = -1, gate = 0, steamWait = 0, more = 0, head = 900, puN = 0;
const carX = [1560, 2300, 1950, 1700, 2180], puffs = [];
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// A paint in the light: k from -1, deep shade, to 1, full light. At night all of it lies in blue moonlight
function T(name, k) {
	const key = name + round(k * 20);
	let s = memo.get(key), c;
	if (s) return s;
	c = parseInt(C[name], 16); c = [c >> 16, c >> 8 & 255, c & 255];
	if (dark) c = name === 'sno' ? [162, 172, 236] : mix(c, [0, 14, 84], 0.55);
	s = css(mix(c, k < 0 ? (dark ? [c[0] * 0.4, c[1] * 0.38, c[2] * 0.55] : [c[0] * 0.56, c[1] * 0.46, c[2] * 0.68 + 18]) : mix(c, dark ? [150, 166, 248] : [255, 251, 232], dark ? 0.5 : 0.7), min(1, abs(k))));
	memo.set(key, s);
	return s;
}
// From the ground plan to the screen: x goes down to the right, y down to the left, z up
const X = (x, y) => (x - y) * K, Y = (x, y, z) => (x + y) / 2 - z, flat = (p) => [X(p[0], p[1]), Y(...p)];
const gx = (a, b) => a / K / 2 + b, gy = (a, b) => b - a / K / 2;
function stops(f, ...s) { for (let i = 0; i < s.length; i += 2) f.addColorStop(s[i], s[i + 1]); return f; }
const lin = (a, b, c, d, ...s) => stops(g.createLinearGradient(a, b, c, d), ...s);
const rad = (x, y, r, a, b, c, ...s) => stops(g.createRadialGradient(x, y, r, a, b, c), ...s);
const fade = (y0, y1, c, a, b) => lin(0, y0, 0, y1, 0, T(c, a), 1, T(c, b));
function trace(l, fill) { g.beginPath(); l.map((p) => g.lineTo(p[0], p[1])); if (fill) { g.fillStyle = fill; g.fill(); } }
function paint(fill, r = 2) { g.closePath(); g.fillStyle = g.strokeStyle = fill; g.lineWidth = r; g.lineJoin = 'round'; g.fill(); g.stroke(); }
function poly(p, fill, r) { trace(p.map(flat)); paint(fill, r); }
function line(p, style, wide) { trace(p.map(flat)); g.strokeStyle = style; g.lineWidth = wide; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
function dot(x, y, a, b, fill) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = fill; g.fill(); }
const ring = (x, y, r, z) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [x + r * cos(i * 0.63), y + r * sin(i * 0.63), z]);
function skew(a, b, c, d, x, y, fn) { g.save(); g.transform(a, b, c, d, x, y); fn(); g.restore(); }
const at = (x, y, fn) => skew(1, 0, 0, 1, x, y, fn);
// The shadow of some points on the ground, away from the light at the left: their outline
function cast(p) {
	p = p.map(([x, y, z]) => flat([x + z * 0.86, y - z * 0.64, 0])).sort((a, b) => a[0] - b[0]);
	const out = [];
	for (let t = 0; t < 2; t++, p.reverse()) { const from = out.length; p.map((c) => { for (let i; (i = out.length) > from + 1 && (out[i - 1][0] - out[i - 2][0]) * (c[1] - out[i - 2][1]) <= (out[i - 1][1] - out[i - 2][1]) * (c[0] - out[i - 2][0]);) out.pop(); out.push(c); }); }
	trace(out, '#000');
}
// A standing block over the corners p: everything with straight walls is made of these
function prism(p, z, c, col, k = 0.4) {
	const up = (a, e) => [a[0], a[1], e], t = z + c, rim = [];
	if (SH) return cast(p.flatMap((a) => [up(a, z), up(a, t)]));
	p.map((a, i) => {
		const b = p[(i + 1) % p.length], x = b[1] - a[1], y = a[0] - b[0], l = hypot(x, y), e = (y - x) / l * 0.34 - 0.24;
		if (x + y <= 0.01 * l) return;
		poly([up(a, z), up(b, z), up(b, t), up(a, t)], g === ctx ? T(col, e) : fade(Y(...up(a, t)), Y(...up(b, z)), col, e + 0.15, e - 0.13), 1.6);
		rim.push([up(a, t), up(b, t)]);
	});
	poly(p.map((a) => up(a, t)), T(col, k), 1.6);
	rim.map((r) => line(r, T(col, 0.85), 1));
}
const box = (x, y, z, a, b, c, col, k) => prism([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], z, c, col, k);
// A cylinder, or a cone when the upper radius is 0
function cyl(x, y, z, r, c, col, r2 = r) {
	if (SH) return cast([...ring(x, y, r, z), ...ring(x, y, r2, z + c)]);
	const a = X(x, y), b = Y(x, y, z), f = lin(a - r * Q, 0, a + r * Q, 0, 0, T(col, 0.1), 0.28, T(col, 0.45), 0.62, T(col, -0.25), 1, T(col, -0.75));
	g.beginPath(); g.moveTo(a - r2 * Q, b - c); g.ellipse(a, b, r * Q, r * V, 0, PI, 0, true); g.lineTo(a + r2 * Q, b - c); paint(f, 1.6);
	if (r2 > 1) dot(a, b - c, r2 * Q, r2 * V, T(col, 0.42));
}
function ball(x, y, z, r, col) {
	if (SH) return cast(ring(x, y, r, z));
	const a = X(x, y), b = Y(x, y, z);
	dot(a, b, r, r, rad(a - r * 0.45, b - r * 0.5, 0, a, b, r * 1.05, 0, T(col, 0.8), 0.45, T(col, 0.05), 1, T(col, -0.75)));
}
// A roof with a ridge along x, or (turned) along y, over a gable in the wall's paint
function gable(x, y, z, a, b, c, col, wall, turned) {
	if (turned) { [x, y] = [y, x]; [a, b] = [b, a]; }
	const m = (p, r, s) => turned ? [r, p, s] : [p, r, s], low = z - 10 * c / b, half = y + b / 2, u = x + a, v = y + b, k = turned ? -0.3 : 0.3, t = z + c;
	if (SH) return cast([m(x, y, z), m(u, y, z), m(u, v, z), m(x, v, z), m(x, half, t), m(u, half, t)]);
	poly([m(u, y, z), m(u, v, z), m(u, half, t)], T(wall, turned ? 0.1 : -0.5));
	line([m(u + 5, y - 5, low), m(u + 5, half, t)], T(col, turned ? 0.2 : -0.6), 5);
	const A = m(x - 5, half, t), B = m(u + 5, v + 5, low);
	poly([A, m(u + 5, half, t), B, m(x - 5, v + 5, low)], fade(Y(...A), Y(...B), col, k + 0.15, k - 0.15), 4);
	times(5, (i) => { const e = i / 5, r = half + (b / 2 + 5) * e, s = t + 1 + (low - t) * e; line([m(x - 5, r, s), m(u + 5, r, s)], T(col, i ? k - 0.28 : 0.8), i ? 1.1 : 2.4); });
}
// Draws on a wall: u to the right, v down. The left walls catch the light
const wall = (right, x, y, z, fn) => SH || skew(K, right ? -0.5 : 0.5, 0, 1, X(x, y), Y(x, y, z), fn);
function rect(u, v, a, b, fill, r = 1.5) { g.beginPath(); g.roundRect(u, v, a, b, r); g.fillStyle = fill; g.fill(); }
function pane(u, v, a, b, right, on) {
	const yes = ALL || dark && (rnd() < WINDOWS_LIT || on), edge = T('whi', right ? -0.35 : 0.2), bar = yes ? '#b06a44' : edge;
	rect(u - 2, v - 2, a + 4, b + 4, edge, 2.5);
	if (yes) { g.shadowColor = '#ffa646'; g.shadowBlur = (ALL ? 26 : 14) * S * dpr; }
	rect(u, v, a, b, yes ? lin(0, v, 0, v + b, 0, ALL ? '#fff3b8' : '#ffe394', 1, ALL ? '#ffcf5e' : '#ffae4a') : fade(v, v + b, 'lak', right ? -0.5 : 0.1, right ? -0.3 : 0.55)); g.shadowBlur = 0;
	rect(u + a / 2 - 0.6, v, 1.2, b, bar); rect(u, v + b * 0.45, a, 1.2, bar);
}
function halo(x, y, r, a, flat = 1) { if (!dark || SH) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * min(1, LAMPS); g.drawImage(glow, x - r, y - r * flat, r * 2, r * 2 * flat); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }

// A house over its middle point, with an awning when it is a shop
function house(x0, y0, a, b, c, col, roof, turned, shop) {
	at(x0, y0, () => {
		const x = -a / 2, y = -b / 2, pitch = (turned ? a : b) * 0.62, rows = floor((c - 8) / 25);
		box(x - 2, y - 2, 0, a + 4, b + 4, 4, 'sto'); box(x, y, 3, a, b, c - 3, col);
		[0, 1].map((right) => wall(right, right ? x + a : x, -y, c, () => {
			const wide = right ? b : a, cols = floor((wide - 6) / 18), gap = wide / cols;
			times(cols, (i) => { times(rows, (j) => {
				const u = (i + 0.5) * gap - 5, v = 7 + j * 25, low = j > rows - 2 && !right;
				if (low && shop) { if (!i) { pane(6, v - 1, wide - 26, 17, 0, 1); rect(wide - 15, v - 1, 11, c - v - 3, T('bro', -0.1)); } }
				else if (low && i === cols >> 1) { rect(u - 1, v + 1, 12, c - v - 4, T(roof, -0.25), 3); }
				else { pane(u, v, 10, 13, right); if ((i + j) % 2) { rect(u - 2, v + 14, 14, 4, T(j ? 'red' : 'pin', right ? -0.3 : 0.2)); rect(u - 2, v + 17, 14, 2, T('dgr', -0.2)); } }
			}); });
		}));
		halo(0, 26, 82, 0.36, 0.6);
		if (!turned) box(x + a * 0.62, y + b * 0.16, c, 9, 9, pitch * 0.95 + 8, 'cor');
		gable(x, y, c, a, b, pitch, roof, col, turned);
		if (shop && !SH) times(7, (i) => { const u = x + i * a / 7, v = u + a / 7, r = -y, z = c - rows * 25 + 23, s = T(i % 2 ? 'whi' : shop, 0.2); poly([[u, r, z], [v, r, z], [v, r + 15, z - 9], [v, r + 15, z - 13], [u, r + 15, z - 13], [u, r + 15, z - 9]], s, 0.6); });
	});
}
const pine = (x, y, s, col = 'dgr') => at(x, y, () => { cyl(0, 0, 0, 3 * s, 9 * s, 'bro'); times(4, (i) => cyl(0, 0, (7 + i * 13) * s, (16 - i * 3.3) * s, (23 - i) * s, col, 0)); });
const tree = (x, y, s, col) => at(x, y, () => { cyl(0, 0, 0, 2.6 * s, 16 * s, 'bro'); [[4, 26, 12], [-4, 24, 11], [0, 35, 11]].map(([a, b, c]) => ball(a * s, -a * s, b * s, c * s, col)); });
// Trees in a row of places, every fourth one round
const wood = (l, s) => l.sort((a, b) => a[1] - b[1]).map(([x, y], i) => { const k = s * (0.8 + rnd() * 0.5); i % 4 ? pine(x, y, k, i % 3 ? 'dgr' : 'tea') : tree(x, y, k, ['ora', 'lim', 'gre'][i % 3]); });

// A soft round shape on the ground
function blob(x, y, a, b, s, wob = 0.05) {
	const p = new Path2D();
	for (let t = 0; t < 6.28; t += 0.07) { const r = 1 + wob * (sin(t * 3 + s) * 0.6 + sin(t * 5 + s * 2.3) * 0.4); p.lineTo(x + cos(t) * a * r, y + sin(t) * b * r); }
	p.closePath();
	return p;
}
// Draws models twice: first all their shadows, soft, then the models
function group(fn, clip) {
	const keep = g, m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, s = mk(W / 3, H / 3), t = mk(W / 7, H / 7), start = seed;
	g = pen(s); g.setTransform(m.a / 3, 0, 0, m.a / 3, m.e / 3, m.f / 3);
	SH = true; fn(); SH = false; seed = start;
	g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; rect(0, 0, W, H, dark ? '#05051f' : '#2d4f7c');
	pen(t).drawImage(s, 0, 0, t.width, t.height);
	g = keep; g.save(); if (clip) g.clip(clip);
	g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = dark ? 0.55 : 0.36; g.drawImage(t, 0, 0, W, H); g.globalAlpha *= 0.45; g.drawImage(s, 0, 0, W, H); g.restore();
	fn();
}

// The line: corners [x, y, radius, height], rounded, as points 4 px apart
function lay() {
	const l = (x, y, r, z = 0) => [x + lx, y + top, r, z], R = (x, y, r) => [x + rx, y + top, r, 0], raw = [];
	const c = [l(730, 1223, 150), R(1886, 1223, 150), R(2510, 863, 110), R(2510, 395, 80), R(2200, 216, 130), R(1795, 450, 110), R(1795, 1170, 110), l(1000, 1170, 1), l(775, 1170, 110, 24), l(775, 863, 110, 54), l(330, 606, 60, 54), l(108, 606, 60), l(84, 850, 90)], m = c.length;
	c.map((b, i) => {
		const a = c[(i + m - 1) % m], d = c[(i + 1) % m], cut = (e) => mix(b, e, min(b[2] / hypot(e[0] - b[0], e[1] - b[1]), 0.48)), A = cut(a), D = cut(d);
		for (let t = 0; t < 1.01; t += 0.06) raw.push(mix(mix(A, b, t), mix(b, D, t), t));
	});
	px = []; py = []; pz = []; pd = []; pe = [];
	let left = 0;
	raw.map((a, i) => { const b = raw[(i + 1) % raw.length], len = hypot(b[0] - a[0], b[1] - a[1]); for (; left < len; left += 4) { const p = mix(a, b, left / len); px.push(p[0]); py.push(p[1]); pz.push(p[3]); } left -= len; });
	n = px.length; L = n * 4;
	times(n, (i) => { const a = (i + n - 2) % n, b = (i + 2) % n, x = gx(px[b] - px[a], py[b] - py[a]), y = gy(px[b] - px[a], py[b] - py[a]), d = hypot(x, y); pd[i] = x / d; pe[i] = y / d; });
	const find = (x, y) => px.reduce((k, p, i) => hypot(p - x, py[i] - top - y) < hypot(px[k] - x, py[k] - top - y) ? i : k, 0) * 4;
	sIn = find(352 + lx, 619); sOut = find(100 + lx, 668); sB0 = find(2510 + rx, 700); sB1 = find(1795 + rx, 560); sStop = find(2345 + rx, 958); sX1 = find(2086 + rx, 1107); sX2 = find(1795 + rx, 939);
}
// A point beside the line: o px to its right, z above it
const side = (i, o, z) => [gx(px[i %= n], py[i]) - pe[i] * o, gy(px[i], py[i]) + pd[i] * o, pz[i] + z];
function rails() {
	const all = (o, z) => { const r = []; for (let i = 0; i <= n; i++) r.push(side(i, o, z)); return r; };
	[[23, -2, 'dst', -0.3], [21.5, 0, 'sto', 0.12]].map(([o, z, c, k]) => { trace([...all(o, z), ...all(-o, z).reverse()].map(flat)); g.fillStyle = T(c, k); g.fill('evenodd'); });
	for (let i = 0; i < n; i += 3) line([side(i, -15, 1), side(i, 15, 1)], T('bro', -0.1), 4.6);
	[-9, 9].map((o) => { line(all(o, 2), T('nav', -0.3), 3.4); line(all(o, 4), T('sto', 0.9), 1.5); });
}
const punch = (fn) => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; };
const arch = (r, y) => { const p = new Path2D(); p.moveTo(-r, 3); p.arc(0, -y, r, PI, 0); p.lineTo(r, 3); p.closePath(); return p; };
const layer = () => { const c = mk(w * dpr, h * dpr); g = pen(c); g.scale(S * dpr, S * dpr); return c; };
const sprite = (a, b, fn) => { const c = mk(a, b); g = pen(c); fn(); return c; };
function viaduct() {
	const keep = g, c = layer(), ids = [];
	pz.map((z, i) => { if (z > 1.5) ids.push(i); });
	for (const i of ids.sort((a, b) => py[a] - py[b])) for (const o of [-22, 22]) {
		const j = i + 1, e = (o < 0 ? 1 : -1) * 0.34; if ((pe[i] - pd[i]) * e < 0) continue;
		poly([side(i, o, -pz[i]), side(j, o, -pz[j % n]), side(j, o, 0), side(i, o, 0)], T('sto', (-pd[i] - pe[i]) * e - 0.2), 1.4);
	}
	// Arches: the stone of the vault, and the view through
	for (let x = 370; x < 720; x += 66) {
		const y = 863 - (775 - x) * 0.577 + top, p = arch(22, 20);
		wall(0, gx(x + lx, y), gy(x + lx, y) + 22, 0, () => {
			g.save(); g.clip(p); rect(-30, -60, 60, 70, T('dst', -0.55)); g.translate(15, -15); punch(() => g.fill(p)); g.restore();
			g.strokeStyle = T('whi', -0.1); g.lineWidth = 3; g.stroke(p);
		});
	}
	g = keep; g.drawImage(c, 0, 0, DW, DH);
}

function mountain() {
	if (SH) return trace(pts('-40,650 232,706 340,660 520,610 640,566 850,615 470,330 300,420'), '#000');
	const A = pts('245,112 185,222 128,305 82,400 18,490 -40,590 -40,650'), B = pts('245,112 212,236 172,320 168,430 118,530 124,610 110,672'), D = pts('245,112 256,206 226,300 252,410 220,520 246,610 232,706'), E = pts('245,112 296,206 322,282 336,380 322,480 330,570 340,660');
	const F = pts('418,206 372,282 322,345 318,430 306,520 318,590 340,660'), G = pts('418,206 424,290 392,385 420,480 398,550 424,600 440,634'), I = pts('418,206 470,305 528,396 578,462 626,520 660,556 640,566');
	[[A, B, 0.36, 0], [B, D, 0.08, 0], [D, E, -0.5, 0], [F, G, 0.16, 42], [G, I, -0.5, 42]].map(([a, b, k, low]) => times(6, (i) => { [[a[i], b[i], b[i + 1]], [a[i], a[i + 1], b[i + 1]]].map((t) => {
		const l = t.map((p) => p[1]), y = (l[0] + l[1] + l[2]) / 3, c = y < 218 + low ? 'sno' : y > 470 + rnd() * 60 ? 'moo' : 'rck', e = k + (rnd() - 0.5) * 0.3;
		trace(t); paint(fade(min(...l), max(...l), c, e + 0.1, e - 0.14), 1.6);
	}); }));
	// The two mouths of the tunnel: a ring of stone around a hole that is really open
	for (const r of [1, 0]) skew(r ? K : 1, r ? -0.5 : 0.06, 0, 1, r ? 349 : 99, r ? 563 : 660, () => {
		const a = arch(28, 42);
		g.lineJoin = 'round'; [[19, 'dst', -0.35], [15, 'sto', r ? -0.1 : 0.3]].map(([t, c, k]) => { g.strokeStyle = T(c, k); g.lineWidth = t; g.stroke(a); });
		times(9, (i) => { const t = PI + i * PI / 8; trace([[cos(t) * 29, -42 + sin(t) * 29], [cos(t) * 36, -42 + sin(t) * 36]]); paint(T('dst', -0.3), 1.2); });
		punch(() => g.fill(a));
	});
	// The viaduct begins here, so the rock makes room for it
	punch(() => trace(pts('377,548 720,746 720,900 430,900 388,600'), '#000'));
	pts('60,560 150,600 185,640 260,668 292,655 24,620 40,655 200,690 358,655 420,566 445,583').map((p) => pine(p[0], p[1], 0.7 + p[0] % 7 * 0.05));
	times(8, (i) => pine(470 + i * 26, 595 - i * 4 + i % 2 * 12, 0.9 + i % 3 * 0.1));
}

function ground() {
	const c = dark ? ['#1b1b44', '#1f2458', '#21456f', '#1a4268'] : ['#eef6df', '#d3eab6', '#a6d68a', '#86c67c'];
	rect(0, 0, DW, DH, rad(DW / 2, DH * 0.42, DW * 0.1, DW / 2, DH * 0.5, DW * 0.62, 0.35, c[0], 0.53, c[1], 0.76, c[2], 1, c[3]), 0);
	// Meadows, in soft patches, and the fibers of the felt
	times(46, (i) => { const a = 60 + rnd() * 150, x = rnd() * DW; g.globalAlpha = 0.11 * smooth(400, 900, abs(x - DW / 2)); g.fillStyle = dark ? (i % 2 ? '#3d8a86' : '#0e1338') : i % 2 ? '#f6f7b0' : '#4ea567'; g.fill(blob(x, rnd() * DH, a, a * 0.5, i, 0.14)); });
	const t = mk(180, 180), u = pen(t);
	times(2600, (i) => { const a = rnd() * 7, x = rnd() * 180, y = rnd() * 180; u.strokeStyle = i % 2 ? '#fff' : dark ? '#000' : '#4c8a50'; u.globalAlpha = 0.13; u.beginPath(); u.moveTo(x, y); u.lineTo(x + cos(a) * 5, y + sin(a) * 5); u.stroke(); });
	g.globalAlpha = dark ? 0.5 : 0.8; rect(0, 0, DW, DH, g.createPattern(t, 'repeat'), 0); g.globalAlpha = 1;
}
// Water with a sandy shore, let into the table
function pool(p, x, y, b) {
	g.strokeStyle = T('cre', 0.3); g.lineWidth = 15; g.lineJoin = 'round'; g.stroke(p);
	g.save(); g.clip(p); g.fillStyle = lin(0, y - b, 0, y + b, 0, T('blu', -0.15), 1, T('lak', 0.45)); g.fill(p);
	g.strokeStyle = T('nav', -0.2); g.globalAlpha = 0.4; g.lineWidth = 9; g.translate(0, -2); g.stroke(p); g.globalAlpha = 0.5;
	times(40, (i) => { const a = x + (rnd() - 0.5) * 460, e = y + (rnd() - 0.5) * b * 2, l = 4 + rnd() * 11; trace([[a - l, e], [a, e - 1.5], [a + l, e]]); paint(T('lak', 0.95), 1.4); });
	g.restore();
}
// The middle of the road at x
const road = (x) => 756 + (x - 1480) * 0.577;
const strip = (a, b, c, d, v, fill) => { const s = gx(a, b), y = gy(a, b), t = gx(c, d); poly([[s, y - v, 0], [t, y - v, 0], [t, y + v, 0], [s, y + v, 0]], fill, 1); };
const cow = (x, y, s) => at(x, y, () => {
	[-8, 7].map((a) => { [-4, 4].map((b) => box(a, b, 0, 3, 3, 8, 'whi')); });
	box(-10, -5, 7, 21, 12, 12, 'whi'); box(s ? 9 : -16, -3, 13, 8, 8, 9, 'whi');
	if (!SH) { dot(-9, -12, 4, 3.5, T('blk', 0)); dot(0, -6, 3.5, 3, T('blk', 0)); dot(s ? 10 : -14, s ? -7 : -19, 3, 2.4, T('pin', 0.1)); }
});
// A step of the building: fn with its origin in the left or the right part of the picture
const inL = (fn) => steps.push(() => at(lx, top, fn)), inR = (fn) => steps.push(() => at(rx, top, fn));
function left() {
	inL(() => {
		pool(blob(415, 798, 215, 98, 1.4, 0.07), 415, 798, 98);
		times(7, (i) => strip(360 + i * 13, 1156 - i * 7.5, 480 + i * 13, 1226 - i * 7.5, 4.5, T(i % 2 ? 'yel' : 'lim', 0.15)));
		group(() => SH && mountain());
	});
	inL(() => {
		const b = pts('30,880 180,800 165,850 690,905 720,960 690,1010 830,700 850,760 840,820'); times(46, () => b.push([520 + rnd() * 270, 520 + rnd() * 235]));
		group(() => wood(b.filter((p) => p[1] > 600 - (p[0] - 640) * 0.5 && hypot(p[0] - 725, p[1] - 655) > 46 && !(p[0] < 800 && p[0] > 180 && abs(p[1] - 863 + (775 - p[0]) * 0.577) < 62)), 1));
	});
	inL(() => group(() => {
		// The valley station of the cable car, and a camp on the shore
		house(725, 655, 46, 40, 34, 'cre', 'red', 1);
		[545, 612].map((x) => at(x, 935 + (x - 545) * 0.4, () => { gable(-22, -17, 0, 44, 34, 32, x > 600 ? 'yel' : 'ora', 'cre'); if (!SH) { poly([[22, -6, 1], [22, 6, 1], [22, 0, 20]], dark ? '#ffc46a' : T('bro', -0.5)); halo(20, 4, 50, 0.5); } }));
		at(560, 1005, () => { ring(0, 0, 11, 2).map((p) => ball(...p, 3.4, 'sto')); halo(0, 0, 140, 0.7, 0.55); });
		box(gx(470, 905) - 34, gy(470, 905) - 7, 0, 52, 14, 5, 'woo');
	}));
	steps.push(viaduct);
}
function farm() {
	// A fence along the line, the barn, a silo, hay and cows
	times(13, (i) => at(168 + i * 27, 952 + i * 15.6, () => { box(-1.5, -1.5, 0, 3, 3, 13, 'whi'); if (!SH && i < 12) line([[0, 2, 9], [31, 2, 9]], T('whi', 0), 2.4); }));
	at(215, 1120, () => {
		box(-52, -36, 0, 104, 72, 50, 'red');
		wall(0, -52, 36, 50, () => { rect(36, 17, 34, 33, T('red', -0.15)); [0, 34].map((s) => { trace([[36 + s, 17], [70 - s, 50]]); paint(T('whi', 0.3), 2); }); });
		wall(1, 52, 36, 50, () => { pane(12, 12, 13, 15, 1, 1); pane(45, 12, 13, 15, 1, 1); });
		gable(-52, -36, 50, 104, 72, 44, 'sla', 'red');
	});
	at(95, 1075, () => {cyl(0, 0, 0, 30, 10, 'sto'); cyl(0, 0, 10, 26, 84, 'whi', 17); if (!SH) { pane(-9, -60, 9, 13, 0, 1); rect(-10, -22, 14, 26, T('blu', -0.1), 6); } cyl(0, 0, 94, 20, 26, 'red', 2); });
	at(338, 1122, () => { cyl(0, 0, 0, 17, 70, 'sto'); cyl(0, 0, 70, 18, 20, 'blu', 2); });
	pts('300,1225,1 372,1258,0 436,1222,1 215,1262,0').map(([x, y, s]) => cow(x, y, s));
	pts('118,1200 92,1222 140,1214').map(([x, y]) => at(x, y, () => cyl(0, 0, 0, 11, 14, 'yel')));
	pts('20,1130 30,1190 46,1250 520,1290').map((p) => tree(p[0], p[1], 1.1, 'gre'));
}

// The steps of the hill: x, y, width, depth, thickness, shape, paint, and what stands on them
const STEPS = [[2150, 690, 306, 180, 46, 0.6, 'gre', [[1906, 686, 60, 52, 62, 'whi', 'cor', 1], [1972, 756, 62, 52, 64, 'pin', 'blu', 0, 'red'], [2054, 796, 64, 50, 66, 'yel', 'tea', 0, 'blu'], [2146, 812, 66, 50, 84, 'whi', 'red', 0, 'yel'], [2240, 798, 62, 52, 62, 'tea', 'cor', 0, 'red'], [2322, 758, 58, 52, 84, 'cre', 'sla', 0, 'tea'], [2392, 696, 56, 52, 60, 'cor', 'tea', 1], ...pts('1880,742 2420,760 2434,652 1900,790 2192,858 2380,800 2010,826')]],
	[2172, 590, 218, 112, 42, 2.1, 'lim', [[2022, 560, 58, 50, 62, 'yel', 'red', 0], [2092, 612, 56, 52, 84, 'cre', 'tea', 1], [2176, 634, 62, 50, 60, 'cor', 'sla', 0], [2256, 622, 54, 52, 88, 'lak', 'red', 1], [2326, 582, 56, 50, 62, 'whi', 'blu', 0], ...pts('1974,590 2136,668 2216,680 1990,620')]],
	[2188, 500, 142, 60, 36, 3.4, 'gre', [[2090, 502, 54, 48, 52, 'pin', 'sla', 1], [2282, 500, 52, 46, 46, 'cre', 'cor', 0], [2188, 498, 0], ...pts('2076,520 2140,536 2236,540')]]];
function tower() {
	box(-28, -28, 0, 56, 56, 8, 'sto'); box(-24, -24, 8, 48, 48, 118, 'cre');
	[0, 1].map((r) => wall(r, r ? 24 : -24, 24, 126, () => { times(3, (i) => pane(18, 14 + i * 32, 11, 17, r, 1)); }));
	box(-28, -28, 126, 56, 56, 7, 'cor'); box(-25, -25, 133, 50, 50, 50, 'cre');
	[0, 1].map((r) => wall(r, r ? 25 : -25, 25, 183, () => { if (dark || ALL) { g.shadowColor = '#ffb050'; g.shadowBlur = (ALL ? 34 : 18) * S * dpr; } dot(25, 25, 20, 20, T('gld', r ? -0.2 : 0.2)); dot(25, 25, 17, 17, dark || ALL ? '#ffeebb' : T('whi', r ? -0.1 : 0.7)); g.shadowBlur = 0; times(12, (i) => dot(25 + 14 * cos(i * PI / 6), 25 + 14 * sin(i * PI / 6), 1.1, 1.1, '#5a3b52')); }));
	box(-29, -29, 183, 58, 58, 7, 'cor');
	const p = [0, 0, 266], A = [-31, 31, 189], B = [31, 31, 189], D = [31, -31, 189];
	if (SH) return cast([p, A, B, D]);
	poly([A, B, p], fade(-266, -158, 'tea', 0.5, 0.05), 3); poly([B, D, p], fade(-266, -158, 'tea', -0.25, -0.6), 3); ball(0, 0, 268, 5, 'gld');
}
function level(i, clip) {
	const s = STEPS[i], next = STEPS[i + 1];
	if (!s) return;
	const [x, y, a, b, c, f, col, things] = s, p = blob(x, y, a, b, f);
	// One step: a thick rounded slab of wood, painted green on top
	inR(() => group(() => {
		if (SH) { for (let k = 0; k < 9; k++) at(k * c / 8, c - k * c / 10, () => g.fill(p)); return; }
		const e = lin(x - a, 0, x + a, 0, 0, T('woo', 0.1), 0.3, T('woo', 0.3), 0.62, T('woo', -0.35), 1, T('bro', -0.5));
		for (let k = c; k > 0; k -= 1.2) at(0, k, () => { g.fillStyle = k < 6 ? T(col, -0.5) : abs(k - c * 0.5) < 0.7 || abs(k - c * 0.78) < 0.7 ? T('bro', 0) : e; g.fill(p); });
		g.fillStyle = lin(x - a, y - b, x + a * 0.6, y + b, 0, T(col, 0.55), 1, T(col, -0.05)); g.fill(p); g.strokeStyle = T(col, 0.8); g.lineWidth = 1.6; g.stroke(p);
	}, clip));
	// What stands in front of the next step comes after it
	for (const front of [false, true]) {
		inR(() => group(() => things.filter((t) => (!!next && t[1] > next[1] + 30) === front).sort((t, u) => t[1] - u[1]).map((t) => t[3] ? house(...t) : t[2] === 0 ? at(t[0], t[1], tower) : t[0] % 3 ? tree(t[0], t[1], 0.8, ['dgr', 'lim', 'ora', 'gre'][t[0] % 4]) : pine(t[0], t[1], 0.8)), p));
		if (!front) level(i + 1, p);
	}
}
function town() {
	level(0);
	inR(() => group(() => {
		// Fire station, and the railway station with its platform
		at(1934, 925, () => {
			box(-62, -32, 0, 28, 30, 104, 'red'); box(-65, -35, 104, 34, 36, 6, 'whi'); box(-46, -32, 0, 96, 64, 50, 'red'); box(-49, -35, 50, 102, 70, 6, 'whi');
			wall(0, -46, 32, 50, () => { [8, 52].map((u) => { rect(u, 14, 36, 36, T('whi', 0.3)); times(4, (i) => rect(u + 3, 17 + i * 8.5, 30, 6.5, dark || ALL ? '#ffcb78' : T('lak', 0.35))); }); });
			wall(1, 50, 32, 50, () => pane(12, 12, 38, 14, 1, 1)); halo(-10, 40, 90, 0.4, 0.5);
		});
		at(2236, 984, () => {
			box(-17, -110, 0, 34, 220, 7, 'cre'); if (!SH) line([[14, 108, 8], [14, -108, 8]], T('yel', 0.3), 2.5);
			box(-62, -52, 0, 44, 104, 50, 'cre');
			wall(1, -18, 52, 50, () => { times(5, (i) => pane(8 + i * 19.5, 12, 12, 17, 1, 1)); }); wall(0, -62, 52, 50, () => { pane(8, 12, 11, 17, 0, 1); pane(26, 12, 11, 17, 0, 1); });
			gable(-62, -52, 50, 44, 104, 30, 'red', 'cre', 1); halo(30, 30, 150, 0.4, 0.55);
			if (!SH) for (const y of [-92, -46, 0, 46, 92]) line([[6, y, 7], [6, y, 42]], T('dgr', -0.2), 3);
			box(-16, -104, 42, 30, 208, 4, 'dgr', 0.15);
		});
		pts('2066,960 2040,1006 2110,980 2424,880 2446,846 1862,852 1850,1060 1900,1104 1950,1122').map((p) => tree(p[0], p[1], 0.9, 'gre'));
		for (const p of pts('1990,1078 2120,1052 1880,990 2400,912')) at(...p, () => { if (SH) return; line([[0, 0, 0], [0, 0, 40]], T('nav', -0.1), 2.6); dot(0, -43, 4.5, 4.5, dark ? '#fff0bd' : T('cre', 0.5)); halo(0, -43, 46, 0.75); halo(0, 0, 90, 0.4, 0.55); });
	}));
}
const bar = (a, b, wide, col, k = 0) => line([a, b], T(col, k), wide);
function crane() {
	[-22, 22].map((x) => { [-22, 22].map((y) => { box(x - 5, y - 5, 0, 10, 10, 6, 'nav'); SH || bar([x, y, 6], [x / 2, y / 2, 84], 7, 'yel', x > 0 ? -0.35 : 0.1); });
	box(-18, -18, 84, 36, 36, 8, 'nav'); }); box(-15, -15, 92, 30, 32, 30, 'yel'); wall(0, -15, 17, 122, () => pane(6, 6, 18, 13, 0, 1)); box(-17, -17, 122, 34, 36, 5, 'red');
}
function ship() {
	const f = (z, c, col, k) => prism(pts('-62,-17 40,-17 66,0 40,17 -62,17').map((p) => [p[0] * k, p[1] * k]), z, c, col);
	f(-4, 12, 'red', 0.94); f(8, 11, 'nav', 1); f(19, 3, 'woo', 0.96);
	box(-52, -12, 22, 30, 24, 24, 'whi'); wall(0, -52, 12, 46, () => { pane(4, 5, 7, 8, 0, 1); pane(17, 5, 7, 8, 0, 1); });
	box(-54, -14, 46, 34, 28, 3, 'blu'); cyl(-42, 0, 49, 7, 18, 'red');
	['yel', 'tea', 'cor'].map((c, i) => box(-14 + i * 18, -13, 22, 16, 26, 14, c));
}

const set = (v) => () => { ALL = v; seed = 9; if (v) lit = layer(); };
// Lists the steps of a new picture. The old one stays in motion until all of them are done
function build() {
	const [W, H, D] = size;
	if (!ctx || !W || !H) return;
	next = []; steps = [() => {
		w = W; h = H; dark = night !== false; dpr = min(D, 2, 3840 / w); memo = new Map(); seed = 77;
		S = clamp(min(h / 1300, w / 2050), 0.4, 3); DW = w / S; DH = h / S; top = DH - 1300; rx = DW - 2560; lx = min(0, DW - 1850);
		glow = sprite(128, 128, () => rect(0, 0, 128, 128, rad(64, 64, 0, 64, 64, 64, 0, '#ffbe60e6', 0.25, '#ffa0506b', 0.6, '#f078501f', 1, '#dc5a5a00')));
		// Steam like a ball of cotton, lit from the left
		puff = sprite(64, 64, () => dot(32, 32, 31, 31, rad(24, 20, 2, 32, 32, 31, 0, '#fff', 0.55, dark ? '#a79fd6' : '#fbf6f2', 0.9, dark ? '#6a62a6' : '#d3cbe0', 1, '#aaa0c800')));
		beam = sprite(200, 120, () => trace(pts('0,52 200,0 200,120 0,68'), rad(0, 60, 4, 0, 60, 200, 0, '#ffe296e6', 0.5, '#ffbe6e4d', 1, '#ffaa5a00')));
		lay();
	}, () => { base = layer(); ground(); }];
	inR(() => {
		strip(1480, 756, 2460, 1321, 23, T('roa', dark ? -0.1 : 0.25));
		for (let x = 1500; x < 2440; x += 30) if (abs(x - 1795) > 40 && abs(x - 2086) > 46) strip(x, road(x), x + 12, road(x + 12), 0.8, T('whi', 0.5));
		const sea = new Path2D(); pts('2640,1000 2392,1143 2400,1160 2660,1310 2760,1300').map((p) => sea.lineTo(...p)); sea.closePath(); pool(sea, 2530, 1150, 120);
	});
	left(); steps.push(rails);
	inL(() => { [346, 98].map((x) => dot(x, x > 99 ? 530 : 630, x > 99 ? 30 : 36, 54, dark ? '#0a0822' : '#33284a')); });
	inR(() => group(() => wood(pts('2240,120 2300,140 2360,176 2420,206 2480,250 2540,290 2190,118 1730,430 1745,500 1725,570 1742,640 1728,720 1746,800 2040,210 1980,250 1920,280 1860,320 1800,360 2556,420 2130,150'), 1.1)));
	inL(() => group(farm));
	steps.push(() => {
		// The far and the near edge, out of focus
		const soft = sprite(w / 6, h / 6, () => g.drawImage(base, 0, 0, w / 6, h / 6)), over = layer(), full = css([0, 0, 0], SOFT_CORNERS);
		g.drawImage(soft, 0, 0, DW, DH); g.globalCompositeOperation = 'destination-in';
		rect(0, 0, DW, DH, lin(0, 0, 0, DH, 0, full, 0.04, full, 0.12, '#0000', 0.95, '#0000', 1, full), 0);
		g = pen(base); g.drawImage(over, 0, 0, DW, DH);
		mid = layer(); seed = 40;
	});
	inL(mountain);
	steps.push(set(false)); town();
	steps.push(set(true)); town();
	steps.push(() => { ALL = false; near = layer(); at(rx + 2452, top + 1052, () => group(crane)); }, () => {
		// The quiet place behind the text. Its sides are soft and wavy
		veil = sprite(w / 4, h / 4, () => times(h / 4, (y) => {
			const v = y * 4 / h, sway = 36 * sin(v * 9), c = w / 2, most = (CALM_CHAT ? TEXT_CALM : 0) * (w < 1000 ? 0.75 : dark ? 0.84 : 0.88) * (0.45 + 0.55 * smooth(0, 0.18, v)) * (1 - 0.55 * smooth(0.8, 0.93, v)), s = [];
			times(14, (i) => { const k = i < 7 ? i / 6 : (13 - i) / 6, d = 705 + sway - 320 * k; s.push(clamp((i < 7 ? c - d : c + d + 15) / w, 0, 1), css(dark ? [27, 27, 68] : [240, 247, 226], most * smooth(0, 1, k))); });
			g.fillStyle = lin(0, 0, w / 4 + 1, 0, ...s); g.fillRect(0, y, w, 1);
		}));
	});
}
// Works on the steps for a few ms a frame, then fades from the old picture to the new one
function work() {
	const from = performance.now(), live = swap(next);
	while (steps[0] && performance.now() - from < 8) steps.shift()();
	if (steps[0]) { next = swap(live); return; }
	if (live[12]) { old = mk(canvas.width, canvas.height); pen(old).drawImage(canvas, 0, 0); blend = 1; }
	canvas.width = round(w * dpr); canvas.height = round(h * dpr); next = 0;
}

// What travels lies along its line (dx, dy), U times its size: f px ahead of the middle and o px beside it
let U = 1, cx = 0, cy = 0, cz = 0, dx = 1, dy = 0;
const spot = (f, o) => [cx + (dx * f - dy * o) * U, cy + (dy * f + dx * o) * U];
const along = (f, len, v, z, c, col, k, o = 0) => { const e = len / 2; v /= 2; prism([spot(f - e, o - v), spot(f + e, o - v), spot(f + e, o + v), spot(f - e, o + v)], cz + z * U, c * U, col, k); };
// Wheels, or lit windows with a height b, on the side we see
function row(f0, f1, step, o, z, a, b, col) {
	for (let f = f0; f <= f1; f += step) { const p = spot(f, dx > dy ? o : -o); skew((dx - dy) * K * U, (dx + dy) / 2 * U, 0, U, X(...p), Y(...p, cz + z * U), () => { if (b) { rect(-a / 2 - 1.2, -1.2, a + 2.4, b + 2.4, T('whi', 0.1), 2); rect(-a / 2, 0, a, b, dark || shine > 0.5 ? '#ffd27a' : T('lak', 0.3)); } else { dot(0, 0, a, a, T('blk', -0.1)); dot(0, 0, a * 0.62, a * 0.62, T(col, 0.1)); } }); }
}
// Draws fn flat on the ground, turned the way of travel
const lying = (x, y, a, b, fn) => skew((a - b) * K, (a + b) / 2, -(a + b) * K, (a - b) / 2, x, y, fn);
const shade = (x, y, a, b) => lying(x, y, dx, dy, () => { g.globalAlpha = dark ? 0.4 : 0.22; rect(-a / 2, -b / 2, a, b, dark ? '#04041c' : '#2d4f7c', 8); g.globalAlpha = 1; });
const shineAt = (x, y, a, b, k) => { if (dark) lying(x, y, a, b, () => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, 0.8 * LAMPS); g.drawImage(beam, 0, -60 * k, 200 * k, 120 * k); }); };
const wrap = (s) => (s % L + L) % L;
function wagon(i, s, drop) {
	const t = wrap(s) / 4, a = floor(t) % n, b = (a + 1) % n, k = t % 1, x = px[a] + (px[b] - px[a]) * k, y = py[a] + (py[b] - py[a]) * k, c = ['red', 'yel', 'blu', 'gre', 'cor', 'tea'][i % 6];
	cx = gx(x, y); cy = gy(x, y); dx = pd[a]; dy = pe[a]; cz = pz[a] + 4 + drop * 90;
	shade(x + 9, y - pz[a] + 3, 88, 42);
	g.globalAlpha = 1 - drop;
	row(-20, 20, i ? 40 : 20, 12, i ? 9 : 11, i ? 6.5 : 8, 0, i ? 'sto' : 'red');
	if (!i) {
		along(0, 62, 22, 7, 5, 'nav'); along(31, 5, 24, 4, 8, 'red');
		[[14, 12, 4, 0], [21, 15, 11, -0.1], [15, 26, 3.6, 0.3]].map(([v, z, c, e]) => along(8, 42, v, z, c, 'gre', e));
		along(28, 3, 17, 14, 13, 'gld'); along(6, 3, 21.6, 14.6, 12, 'gld'); along(-22, 20, 25, 12, 25, 'red'); row(-22, -22, 9, 12.6, 33, 11, 10); along(-22, 27, 29, 37, 3.6, 'nav', 0.2);
		[[20, 29, 3.6, 15, 'nav'], [20, 43, 5, 3, 'gld'], [4, 29, 4.6, 6, 'gld']].map(([f, z, r, c, col]) => cyl(...spot(f, 0), cz + z * U, r * U, c * U, col, r * 1.25 * U));
		const p = spot(31, 0), x = X(...p), y = Y(...p, cz + 27); dot(x, y, 4.4, 4.4, '#fff3c4'); halo(x, y, 56, 0.9);
	} else {
		along(0, 58, 22, 7, 4, 'nav'); along(0, 56, 24, 11, i % 3 ? i % 3 < 2 ? 21 : 10 : 13, c);
		if (i % 3 === 0) for (let j = -1; j < 2; j++) along(0, 48, 6.5, 24, j ? 3 : 8, 'woo', 0.3, j * 7);
		else if (i % 3 === 1) { row(-18, 18, 12, 12.4, 30, 8, 9); along(0, 61, 28, 32, 4, 'whi', 0.5); along(0, 50, 16, 36, 2.6, 'whi', 0.7); }
		else { along(-15, 15, 17, 20, 14, 'red'); along(2, 14, 16, 20, 9, 'yel'); along(18, 13, 16, 20, 16, 'blu'); }
	}
	g.globalAlpha = 1;
}
// The wagons behind the town and in the tunnel (hidden), or all others, the far ones first
function train(count, hidden) {
	const order = [], far = (i) => py[floor(wrap(head - i * LEN) / 4)];
	U = 1.32;
	times(count, (i) => { const s = wrap(head - i * LEN); if ((s > sB0 && s < sB1 || s > sIn && s < sOut) === hidden) order.push(i); });
	order.sort((a, b) => far(a) - far(b)).map((i) => wagon(i, head - i * LEN, i <= WAGONS ? 0 : (1 - clamp((more + WAGONS + 1 - i) * 1.6, 0, 1)) ** 2));
	U = 1;
}
const barrier = (x, y, s) => at(rx + x, top + y, () => { box(-4, -4, 0, 8, 8, 16, 'whi'); const e = (1 - gate) * 1.35, c = cos(e) * 11 * s, z = sin(e) * 11; times(5, (i) => bar([0, c * i, 14 + z * i], [0, c * i + c, 14 + z * i + z], 4.2, i % 2 ? 'whi' : 'red', 0.2)); dot(0, -20, 4, 4, '#ff7a5a'); halo(0, -20, 30, gate * (0.5 + 0.3 * sin(time * 4 + s))); });
const due = (s, before, after) => wrap(s - head) < before || wrap(head - s) < after;
function traffic(dt, tail) {
	times(TRAFFIC, (i) => {
		const dir = i % 2 ? -1 : 1, x = carX[i], ahead = (x2, a, b) => (x2 - x) * dir > a && (x2 - x) * dir < b;
		const wait = (due(sX1, 250, tail) || gate > 0.6) && ahead(2086, 54, 74) || due(sX2, 200, tail) && ahead(1795, 54, 74) || carX.some((o, j) => j < TRAFFIC && j !== i && (j - i) % 2 === 0 && ahead(o, 0, 54));
		if (!wait) carX[i] += dt * dir * (30 + i * 3); if (x > 2450) carX[i] = 1490; if (x < 1480) carX[i] = 2445;
		const y = road(x) + top, c = ['red', 'yel', 'blu', 'whi', 'tea'][i], big = i === 1, len = big ? 46 : 32;
		cx = gx(x + rx, y); cy = gy(x + rx, y) + dir * 11; cz = 0; dx = dir; dy = 0;
		shade(X(cx, cy) + 5, Y(cx, cy, 0) + 2, len + 6, 20); shineAt(...flat([cx + dir * 16, cy, 2]), dir, 0, 0.45);
		row(-len * 0.3, len * 0.31, len * 0.6, 7, 7, 4, 0, 'sto'); along(0, len, 15, 4, big ? 18 : 8, c);
		if (big) { row(-14, 16, 10, 7.8, 20, 7, 8); along(0, 46, 15.6, 22, 2, 'whi'); } else { along(-2, 17, 13, 12, 7, 'lak', 0); along(-2, 15, 12, 19, 1.6, c); }
	});
}

function frame(now) {
	requestAnimationFrame(frame);
	if (now - held < 30) return;
	held = now;
	if (next) work();
	if (!base) return;
	const dt = last ? min((now - last) / 1000, 0.1) : 0, calm = reduced ? 0.25 : 1; last = now; time = (time + dt) % 62832;
	// What the AI does: the signal, the speed, the wagons
	const busy = state !== 'idle', writing = state === 'writing';
	if (!reduced) more = clamp(more + (writing ? dt / 1.6 : busy || stop > 0 ? 0 : -dt / 3), 0, MORE_WAGONS);
	const count = 1 + WAGONS + ceil(more), tail = count * LEN;
	let want = (writing ? WRITE_SPEED : busy ? TRAIN_SPEED * 0.7 : TRAIN_SPEED) * calm;
	if (stop > 0) { const d = wrap(sStop - head); want = clamp(d * 0.9, 16, 210); if (halt > 0) { want = 0; if ((halt -= dt) <= 0) { stop = -1; head += 12; } } else if (d < 5) halt = 9; }
	speed += (want - speed) * (1 - exp(-dt * (want < speed ? 2.2 : 0.9))); head = wrap(head + speed * dt);
	gate += ((busy && !writing || due(sX1, 250, tail) ? 1 : 0) - gate) * (1 - exp(-dt * 2.4)); shine = max(0, shine - dt / 9);

	g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(base, 0, 0); g.scale(S * dpr, S * dpr);
	// The sailing boat, and the fire of the camp
	at(lx + 330 + sin(time * 0.05) * 46, top + 812 + cos(time * 0.05) * 16, () => { dot(6, 5, 30, 10, '#1a205544'); g.rotate(sin(time * 0.9) * 0.03); prism([[-22, -7], [12, -7], [26, 0], [12, 7], [-22, 7]], 0, 8, 'red', 0.1); bar([0, 0, 8], [0, 0, 62], 2.4, 'bro', 0.1); poly([[2, 0, 13], [24, 0, 15], [1, 0, 60]], T('whi', dark ? 0.9 : 0.6)); poly([[-3, 0, 13], [-19, 0, 15], [-1, 0, 54]], T('yel', 0.35)); });
	at(lx + 560, top + 1003, () => { const a = 1 + 0.12 * sin(time * 7); [7, 4].map((r) => { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(-r, -r * 1.3, 0, -r * 2.9 * a); g.quadraticCurveTo(r, -r * 1.3, r, 0); g.fillStyle = r > 5 ? '#ff8a3c' : '#ffe08a'; g.fill(); }); halo(0, -6, 60 * a, 0.5); });
	const e = floor(wrap(head + 44) / 4) % n, inside = e * 4 > sIn - 20 && e * 4 < sOut;
	if (!inside) shineAt(px[e], py[e] - pz[e] - 4, pd[e], pe[e], 1.2);
	train(count, true);
	g.drawImage(mid, 0, 0, DW, DH);
	if (shine > 0) { g.globalAlpha = smooth(0, 0.3, shine) * smooth(1, 0.9, shine); g.drawImage(lit, 0, 0, DW, DH); g.globalAlpha = 1; }
	// The right time on the tower
	const d = new Date(), m = d.getMinutes() * PI / 30;
	at(rx + 2188, top + 498, () => { [0, 1].map((r) => wall(r, r ? 25 : -25, 25, 183, () => { [[d.getHours() * PI / 6 + m / 12, 8.5, 2.6], [m, 13, 1.7]].map(([a, l, t]) => { trace([[25, 25], [25 + sin(a) * l, 25 - cos(a) * l]]); paint('#43284a', t); }); })); });
	// The balloon
	if (rise >= 0) { rise += dt; const k = rise / 22; if (k > 1) rise = -1; at(rx + 2400 + sin(rise * 0.5) * 18 - k * 60, top + 620 - k * 560, () => { g.globalAlpha = smooth(1, 0.85, k); box(-6, -6, -72, 12, 12, 11, 'woo'); [42, 34, 23, 9].map((r, i) => { const c = ['red', 'whi', 'blu', 'yel'][i]; g.beginPath(); g.ellipse(0, 0, r, 45, 0, PI, 0); g.quadraticCurveTo(r, 24, r * 0.2, 54); g.lineTo(-r * 0.2, 54); g.quadraticCurveTo(-r, 24, -r, 0); g.fillStyle = lin(-42, 0, 42, 0, 0, T(c, 0.5), 0.5, T(c, 0.2), 1, T(c, -0.5)); g.fill(); }); halo(0, 30, 60, g.globalAlpha); }); g.globalAlpha = 1; }
	barrier(2052, 1062, -1);
	at(rx + 1975, top + 1148, () => { bar([0, 0, 0], [0, 0, 92], 4.5, 'whi'); at(0, -86, () => { g.rotate(gate * 0.75 - 0.75); rect(-4, -5, 40, 10, T('red', 0.2), 3); }); dot(-7, -84, 5, 5, gate > 0.5 ? '#ff6a50' : '#7ff0a0'); halo(-7, -84, 26, 0.5); });
	traffic(dt * calm, tail); train(count, false); barrier(2122, 1150, 1);
	// The cable car
	for (const i of [0, 1]) { const ax = lx + 430 + i * 13, ay = top + 262, k0 = 0.5 - 0.5 * cos(time * 0.06 * calm + 1), k = i ? 1 - k0 : k0; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax + 146, ay + 191, ax + 292, ay + 330); g.strokeStyle = T('nav', -0.3); g.lineWidth = 1.6; g.stroke(); at(ax + 292 * k, ay + 330 * k + 52 * k * (1 - k), () => { bar([0, 0, 0], [0, 0, -14], 2, 'nav'); cx = cy = dy = 0; cz = -38; dx = 1; along(0, 24, 18, 0, 24, i ? 'yel' : 'red'); row(-5, 6, 11, 9.2, 19, 8, 9); along(0, 26, 20, 24, 3, 'whi'); halo(0, 22, 34, 0.5); }); }
	// Steam, in balls of cotton
	if (STEAM > 0 && !inside && (steamWait -= dt * (0.35 + speed / 75) * STEAM * calm) <= 0) { steamWait = 0.42; puffs[puN++ % PUFFS] = [px[e] - pd[e] * 9, py[e] - pz[e] - 66, 0, 12 + puN * 7 % 5 + speed * 0.04]; }
	puffs.map((p) => { if (p[2] < 1) { const a = p[2] += dt / 3.4, r = p[3] * (0.5 + 1.5 * a ** 0.5); p[1] -= dt * 26 * (1 - a * 0.6); p[0] += dt * 9; g.globalAlpha = max(0, 0.95 * (1 - a) * smooth(0, 0.05, a)); g.drawImage(puff, p[0] - r, p[1] - r, r * 2, r * 2); }
	g.globalAlpha = 1; });
	// In front: the ship, the crane with its load, the windmill
	at(rx + 2498, top + 1168 + sin(time * 0.7) * 1.5, () => { seed = 5; ship(); });
	g.drawImage(near, 0, 0, DW, DH);
	at(rx + 2452, top + 1052, () => { const f = 60 + 30 * sin(time * 0.16), y = 40 + 14 * sin(time * 0.11), z = 124; bar([0, 0, z], [0, 0, 172], 5, 'yel'); bar([-50, 0, z], [130, 0, z + 30], 5, 'yel', -0.1); bar([0, 0, 148], [130, 0, z + 34], 3, 'yel', 0.2); box(-58, -8, 104, 18, 16, 18, 'sto'); bar([f, 0, 142], [f, 0, 142 - y], 1.5, 'nav', -0.3); box(f - 10, -8, 128 - y, 20, 15, 13, 'ora'); });
	skew(1, 0.28, 0, 1, lx + 101, top + 971, () => { g.rotate(time * 0.45 * WIND * calm); times(4, (i) => { g.rotate(PI / 2); rect(-1.8, 0, 3.6, 72, T('bro', 0.1)); rect(2, 14, 15, 56, T('whi', dark ? 0.75 : 0.55), 2); rect(2, 58, 15, 7, T('red', 0.1)); times(5, (j) => rect(2, 21 + j * 10, 15, 1, T('sto', 0))); }); dot(0, 0, 5.5, 5.5, T('gld', 0.2)); });
	g.drawImage(veil, 0, 0, DW, DH);
	if ((blend -= dt * 1.6) > 0) { g.globalAlpha = blend; g.drawImage(old, 0, 0, DW, DH); }
}

self.onmessage = (ev) => {
	const d = ev.data;
	if ('reducedMotion' in d) reduced = d.reducedMotion;
	switch (d.type) {
		case 'init': canvas = d.canvas; ctx = pen(canvas); requestAnimationFrame(frame); night = !d.theme || d.theme.dark;
		case 'resize': size = [d.width, d.height, d.dpr || 1]; build(); break;
		case 'theme': night = d.dark; build(); break;
		case 'activity':
			if (d.state !== 'idle') stop = -1;
			else if (state !== 'idle' && d.ended === 'done') { stop = 1; halt = 0; if (!reduced) { shine = 1; if (BALLOON) rise = 0; } }
			state = d.state;
	}
};
