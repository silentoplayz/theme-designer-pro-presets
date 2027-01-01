/**
 * Title: Mushroom Hollow
 * Description: Animals in mushroom houses and a hollow oak, in watercolor. Pages turn while the AI thinks, windows light up while it writes.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;  // how fast everything moves (0-3)
const SCENE_SIZE   = 1;  // size of houses and animals (0.6-1.4)
const TEXT_CALM    = 1;  // how much the picture softens behind the text, with Calm Chat on (0-1)
const PIGMENT      = 1;  // how strongly color runs (0-2)
const WINDOW_LIGHT = 1;  // brightness of windows and lamps (0-1)
const TRAVELERS    = 30;  // glowworms or seeds on the path while the AI writes (0-60)
const STARS        = 90;  // stars, in Dark only (0-160)
const PAGE_EVERY   = 24;  // seconds between two pages; 0 for none (0-120)
const FOLLOW_THEME = true;  // take the colors from the theme's accents
const COLOR_CAP    = '#d23f2c';  // the big mushroom
const COLOR_LAMP   = '#ffc862';  // the lamplight, in Dark
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ──────────────────── */

const { min, max, sin, cos, PI, floor, round, abs, ceil, sqrt, exp, random } = Math;
const TAU = PI * 2, INKS = '#46301f', WHITE = [255, 255, 255];
let shown, ctx, w = 0, h = 0, dpr = 1, q = 1, u = 1, reduced = false, theme = null, gloom = true;
let job = null, pic = null, old = null, oldFade = 0, last = 0, held = 0, time = 0, moon = false, wide = 1, tall = 1;
let g = null, rand = null, cloud = null, ripple = null, grit = null, side = 1, tx = 0, ty = 0, fresh = null, blueC, capC, lampC;
let state = 'idle', think = 0, write = 0, wave = 0, page = 1, pageWait = 9, lit = 0, flow = 0;
const MAXT = 80, ts = [], ta = [], tl = Array(MAXT).fill(0), sprouts = [];

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (c) => { if (c.map) return c; const n = parseInt(c[4] ? c.slice(1, 7) : c.replace(/\w/g, '$&$&').slice(1), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };
const css = (c, a = 1) => `rgba(${rgb(c).map(round).join()},${a})`;
const seeded = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
const sheet = (a, b, o) => new OffscreenCanvas(max(1, ceil(a)), max(1, ceil(b))).getContext('2d', o);
// A round gradient: a position and a color by turns
const radial = (k, x, y, r, list) => { const f = k.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i < list.length; i += 2) f.addColorStop(list[i], list[i + 1]); k.fillStyle = f; };
const fit = (k, s, x, y) => k.setTransform(s, 0, 0, s, x * s, y * s);
const between = (a, b) => a + rand() * (b - a);

// ── The brush ──

// Path data. pack.js writes long ones as text, one sign for each step from number to number; this turns them back
function path(d) {
	if (d[0] === 'M' || !d) return d;
	let o = '', i = 0, n = 0, c = 0;
	const l = [0, 0], sign = () => (c = d.charCodeAt(n++)) === 33 ? 92 : c;
	while (n < d.length) {
		c = sign();
		if (c > 112 && c < 118) o += 'MLCQZ'[c - 113];
		else { l[i] += c > 117 ? (sign() - 40) * 87 + sign() - 3740 : c - 76; o += l[i] + ' '; i ^= 1; }
	}
	return o;
}

const trace = (d) => new Path2D(path(d));
const nums = (d) => path(d).match(/-?\d+/g).map(Number);
// Shapes are drawn in hundredths; `place` puts one at x, y with a half width and a height
const place = (d, x, y, a, b = a) => { let i = 0; return path(d).replace(/-?[\d.]+/g, (n) => (i++ % 2 ? y + n / 100 * b : x + n / 100 * a).toFixed(1) + ' '); };
const round4 = (x, y, a, b) => place('M-100 0C-100 -55 -55 -100 0 -100C55 -100 100 -55 100 0C100 55 55 100 0 100C-55 100 -100 55 -100 0Z', x, y, a, b);
const box = (x, y, a, b) => `M${x} ${y}L${x + a} ${y}L${x + a} ${y + b}L${x} ${y + b}Z`;
// A round-topped door or window: center, bottom, width, height
const arch = (x, y, a, b) => { const r = a / 2; return `M${x - r} ${y}L${x - r} ${y - b + r}C${x - r} ${y - b - r * 0.3} ${x + r} ${y - b - r * 0.3} ${x + r} ${y - b + r}L${x + r} ${y}Z`; };

function stroke(p, wide, color, a = 1) { g.strokeStyle = css(color, a); g.lineWidth = wide; g.stroke(p); }
// A pen line: two strokes with gaps, so that it swells and is not everywhere
function pen(d, wide = 1.6, color = INKS, a = 0.85) {
	const p = trace(d);
	g.lineCap = g.lineJoin = 'round';
	g.setLineDash([between(50, 120), between(2, 9), between(20, 60), between(1, 5)]);
	g.lineDashOffset = between(0, 90);
	stroke(p, wide, color, a);
	g.setLineDash([between(12, 30), between(30, 70)]);
	stroke(p, wide * 1.7, color, a);
	g.setLineDash([]);
}
function line(d, wide, color, a = 1) {
	g.lineCap = g.lineJoin = 'round';
	stroke(trace(d), wide, color, a);
}
const seg = (x, y, a, b, wide, color, al) => line(`M${x} ${y}L${a} ${b}`, wide, color, al);
function spot(x, y, r, c, a) {
	radial(g, x, y, r, [0, css(c, a), 0.5, css(c, a * 0.6), 1, css(c, 0)]);
	g.fillRect(x - r, y - r, r * 2, r * 2);
}
// A drop of water or color that dried with a ragged, darker rim
function bloom(x, y, r, c, a) {
	let d = '', px = 0, py = 0;
	for (let i = 0; i <= 15; i++) {
		const t = i / 14 * TAU, k = r * between(0.66, 1.08), nx = x + cos(t) * k * 1.15, ny = y + sin(t) * k * 0.85;
		d += i ? `Q${px} ${py} ${(px + nx) / 2} ${(py + ny) / 2}` : `M${nx} ${ny}`;
		px = nx; py = ny;
	}
	const p = trace(d);
	g.fillStyle = css(c, a * 0.5); g.fill(p);
	stroke(p, r * 0.035 + 1, mix(c, '#35506a', 0.25), a * 0.45);
	spot(x, y, r * 0.9, WHITE, a * 0.3);
}
// One wash: thin color, a second one that runs into it, shade away from the light, pigment that gathers at the edge, a pen line
function wash(d, c, run, o = {}) {
	c = rgb(c); d = path(d).replace(/-900/g, min(-900, -ty | 0));
	const p = trace(d), n = d.match(/-?[\d.]+/g).map(Number);
	let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
	for (let i = 0; i < n.length; i += 2) { x0 = min(x0, n[i]); x1 = max(x1, n[i]); y0 = min(y0, n[i + 1]); y1 = max(y1, n[i + 1]); }
	const W = x1 - x0, H = y1 - y0, s = sqrt(W * H), deep = mix([c[0] * 0.5, c[1] * 0.42, c[2] * 0.6], '#3a2f6e', 0.22);
	g.save();
	g.clip(p);
	g.globalAlpha = o.a || 1;
	g.fillStyle = css(mix(c, WHITE, o.thin ?? 0.2));
	g.fillRect(x0, y0, W, H);
	for (let i = 0, m = o.n ?? (s > 45 ? 7 : 3); i < m; i++) {
		const t = i % 3, r = s * between(0.25, 0.6);
		(t === 1 && s > 60 ? bloom : spot)(between(x0, x1), between(y0, y1), r, t === 0 ? run || mix(c, deep, 0.35) : t === 1 ? mix(c, WHITE, 0.6) : c, 0.6);
	}
	// Sunlight falls in the middle of the page, so the sides of things away from it lie in shade
	const f = g.createLinearGradient(side > 0 ? x0 : x1, y0, side > 0 ? x1 : x0, y0 + H * 0.7);
	f.addColorStop(0, css(WHITE, 0.25)); f.addColorStop(0.35, css(deep, 0)); f.addColorStop(1, css(deep, o.s ?? 0.55));
	g.fillStyle = f;
	g.fillRect(x0, y0, W, H);
	const e = clamp(s * 0.06, 1.2, 9);
	stroke(p, e * 3, deep, 0.15); stroke(p, e * 1.5, deep, 0.18); stroke(p, e * 0.5, deep, 0.4);
	if (o.after) o.after();
	g.restore();
	if (o.ink !== 0) pen(d, o.ink || clamp(s * 0.016, 1, 2.3));
}

// Plain strokes and washes one after another. pack.js writes them as text: kind, colors, width and outline
function sketch(t) {
	for (const o of t.split('#')) {
		const n = (i) => (o.charCodeAt(i) === 33 ? 92 : o.charCodeAt(i)) - 40, hue = (i) => '#' + HUES.substr(n(i) * 3, 3), d = path(o.slice(4)), v = n(3) / 5;
		if (o[0] === '1') line(d, v, hue(1), n(2) / 10);
		else if (o[0] === '2') pen(d, v);
		else if (o[0] === '4') spot(...d.split(' ', 3).map(Number), hue(1), n(2) / 10);
		else wash(o[0] > 2 ? round4(...d.split(' ', 4).map(Number)) : d, hue(1), n(2) < 86 && hue(2), { ink: v > 13 ? 0 : v || undefined });
	}
}

// ── Plants and small things ──

const OAK = 'M0 0C-3 -5 -9 -5 -9 -10C-14 -12 -12 -18 -8 -19C-13 -23 -9 -30 -5 -29C-6 -35 0 -39 2 -37C7 -36 8 -31 6 -28C12 -28 12 -21 9 -19C14 -17 13 -10 8 -10C8 -5 3 -5 0 0Z';
function leaf(x, y, s, a, c, al, ink) {
	g.save();
	g.translate(x, y); g.rotate(a); g.scale(s, s);
	const p = trace(OAK);
	g.fillStyle = css(c, al); g.fill(p);
	line(OAK, 2, mix(c, '#1d3a3a', 0.5), al * 0.45);
	if (ink) { line(OAK, 0.9 / s, '#33452a', 0.7); seg(0, 5, 1, -28, 0.9 / s, '#33452a', 0.7); }
	g.restore();
}
const GREENS = ['#9cc04a', '#6fa544', '#4f8b4a', '#c3d35a', '#3f7a58', '#86b85c'];
function* leaves(x0, list) {
	fit(g, fresh.s, x0, 0);
	list = nums(list);
	for (let k = 0; k < list.length; k += 4) {
		const x = list[k], y = list[k + 1], r = list[k + 2], n = list[k + 3];
		for (let i = 0; i < 5; i++) (i % 2 ? spot : bloom)(x + between(-r, r) * 0.7, y + between(-r, r) * 0.5, r * between(0.5, 0.9), GREENS[i], 0.3);
		for (let i = 0; i < n; i++) {
			const a = rand() * TAU, d = sqrt(rand()) * r, far = i < n * 0.5;
			leaf(x + cos(a) * d * 1.25, y + sin(a) * d * 0.72, between(0.8, 1.5), between(1.6, 4.6), GREENS[floor(rand() * 6)], far ? 0.4 : 0.85, !far && rand() < 0.6);
		}
		yield;
	}
}
function fern(x, y, a, len) {
	const bend = (a > -PI / 2 ? 1 : -1) * 0.07;
	for (let i = 0; i < 18; i++) {
		const nx = x + cos(a) * len / 18, ny = y + sin(a) * len / 18, l = len * 0.27 * sin(PI * (0.16 + i / 18 * 0.84));
		seg(x, y, nx, ny, 2.4 - i * 0.1, '#3c6238');
		for (const s of [-1, 1]) {
			const b = a + s * 1.15, v = len * 0.035;
			line(`M${nx} ${ny}Q${nx + cos(b) * l * 0.5 + cos(a) * v} ${ny + sin(b) * l * 0.5 + sin(a) * v} ${nx + cos(b) * l} ${ny + sin(b) * l + l * 0.1}`, v, s > 0 ? '#4a8a4c' : '#8cb450', 0.9);
		}
		x = nx; y = ny; a += bend;
	}
}
function grass(x, y, n, tall) {
	for (let i = 0; i < n; i++) {
		const a = x + between(-n, n) * 1.6, b = between(-16, 16), t = tall * between(0.5, 1);
		line(`M${a} ${y}Q${a + b * 0.2} ${y - t * 0.6} ${a + b} ${y - t}`, between(1.4, 3), GREENS[floor(rand() * 6)], 0.9);
	}
}
function bluebell(x, y, t, d) {
	line(`M${x} ${y}C${x} ${y - t * 0.6} ${x + d * 6} ${y - t} ${x + d * 34} ${y - t * 0.93}`, 2.4, '#4f7d45');
	line(`M${x - d * 3} ${y}Q${x - d * 14} ${y - t * 0.4} ${x - d * 24} ${y - t * 0.52}`, 5, '#6da552', 0.9);
	for (let i = 0; i < 5; i++) {
		const k = i / 4, bx = x + d * (4 + 32 * k), by = y - t * (0.76 + 0.2 * sin(k * 2.2)) + 3, s = 1.15 - k * 0.35;
		wash(place('M-40 0C-70 80 -60 120 -100 170L-30 150L0 190L30 150L100 170C60 120 70 80 40 0Z', bx, by, 10 * s), blueC, 0, { thin: 0.1, ink: 1 });
	}
}
function snail(x, y, s, d) {
	g.save();
	g.translate(x, y); g.scale(s * d, s);
	wash('M-34 0C-26 -8 -10 -8 6 -10C14 -12 16 -30 26 -31C38 -31 38 -16 34 -8C32 -2 28 0 22 0Z', '#d9b48a');
	line('M24 -30L20 -43M32 -30L36 -42', 1.6, INKS); line('M20 -43L20 -43M36 -42L36 -42', 4, INKS);
	wash(round4(-6, -25, 21, 20), '#c9784a', '#8d4a6a');
	pen('M-6 -24C-2 -27 -9 -31 -13 -26C-17 -18 -6 -12 1 -17C9 -24 2 -38 -9 -37C-20 -35 -24 -24 -20 -14', 1.5);
	pen('M28 -16Q32 -13 35 -17', 1);
	g.restore();
}
// A plain small mushroom
function toadstool(x, y, r, t, c, dots) {
	stem(x, y - t, y, r * 0.36);
	cap(x, y - t + r * 0.1, r, r * 0.8, c, dots);
}
// A cap with gills below it: center and height of the rim, half width, height
function cap(x, y, r, t, c, dots, k) {
	wash(place('M-93 2C-60 22 60 22 93 2C70 40 35 50 0 50C-35 50 -70 40 -93 2Z', x, y, r, t), '#e6cba4', '#b98a72', { after: () => {
		for (let i = -14; i <= 14; i++) line(`M${x + i * r * 0.018} ${y + t * 0.52}Q${x + i * r * 0.05} ${y + t * 0.32} ${x + i * r * 0.075} ${y}`, r * 0.008 + 0.4, '#8a5f4c', 0.55);
	} });
	wash(place('M-100 0C-99 -48 -62 -98 -6 -100C52 -101 97 -52 100 -2C101 15 60 23 0 23C-60 23 -101 15 -100 0Z', x, y, r, t), c, k, { n: 11, thin: 0.06, s: 0.75, after: () => {
		// The wet shine where the sky lies on it
		spot(x - side * r * 0.42, y - t * 0.66, r * 0.34, WHITE, 0.4);
		for (let i = 0; i < dots.length - 2; i += 3) {
			const a = dots[i] / 100, px = x + a * r, py = y - dots[i + 1] / 100 * t, f = sqrt(max(0.2, 1 - a * a)), m = dots[i + 2] / 100 * r;
			wash(place('M-100 0C-104 -66 -40 -98 8 -84C78 -82 104 -34 98 12C92 74 30 84 -10 76C-70 72 -98 40 -100 0Z', px, py, m * f, m), '#fbf0da', '#eec6a8', { s: 0.3, ink: 1.1 });
		}
	} });
}

// ── Houses ──

// Anything that gives light: `glass` shines, `bars` lie before it, `rest` is how bright it is while nothing happens, `more` how much is added while the AI writes, 0 for a window that waits for its turn
function lamp(x, y, r, rest, glass = '', bars = '', more = 0) {
	if (!gloom) rest *= 0.35;
	fresh.lights.push({ x: x + tx, y, r, rest, glass: trace(glass), bars: trace(bars), more, level: rest, gx: tx });
}
function windowAt(x, y, r, rest, frame = '#8a5a38', tall = 0) {
	const d = tall ? arch(x, y, r * 2, tall) : round4(x, y, r), a = tall ? y - tall : y - r, b = tall ? y : y + r;
	const bars = `M${x} ${a}L${x} ${b}M${x - r} ${(a + b) / 2}L${x + r} ${(a + b) / 2}`;
	wash(tall ? arch(x, y + 5, r * 2 + 15, tall + 12) : round4(x, y, r + 8), frame);
	wash(d, '#7d9bb0', '#b9d3d2', { s: 0.5 });
	line(bars, 3.6, frame);
	pen(d, 1.5);
	lamp(x, (a + b) / 2, r * 7, rest, d, bars);
}
const DOTS = nums('M-60 30L10 -25L68 12L5 30L10 40L72 10L64 30L11 0');
const awning = (x, y, a, c) => wash(place('M-100 30C-70 -38 70 -38 100 30C45 2 -45 2 -100 30Z', x, y, a, a * 0.8), c, '#c98a5a');
function door(x, y, a, b, c) {
	wash(arch(x, y + 2, a + 20, b + 11), '#a57a52');
	wash(arch(x, y, a, b), c, 0, { after: () => { for (let i = -2; i < 3; i++) seg(x + i * a * 0.2, y, x + i * a * 0.2, y - b, 1.3, '#2b2a3a', 0.45); } });
	line(`M${x - a / 2} ${y - b * 0.24}L${x + a * 0.12} ${y - b * 0.24}M${x - a / 2} ${y - b * 0.6}L${x + a * 0.05} ${y - b * 0.6}`, 3, '#4c3a33');
	seg(x + a * 0.34, y - b * 0.42, x + a * 0.34, y - b * 0.42, 7, '#e3b24c');
	const r = a * 0.17;
	wash(round4(x, y - b * 0.72, r), '#86a3ae');
	lamp(x, y - b * 0.72, r * 8, 0.9, round4(x, y - b * 0.72, r));
	wash(`M${x - a * 0.75} ${y + 2}L${x + a * 0.75} ${y + 2}L${x + a * 0.85} ${y + 13}L${x - a * 0.85} ${y + 13}Z`, '#b7aa98');
}
function stem(x, top, y, b, c = '#f1e3c8') {
	const t = y - top, a = b * 0.6;
	wash(place('M-60 0C-52 35 -58 60 -80 86C-88 93 -98 97 -104 100C-40 103 40 103 104 100C98 97 88 93 80 86C58 60 52 35 60 0Z', x, top, b, t), c, '#d9b694', { s: 0.6, after: () => {
		for (let i = 0; i < 16; i++) { const k = between(-0.9, 0.9), v = between(0, 0.7); line(`M${x + k * a} ${top + t * v}Q${x + k * a * 0.9} ${top + t * (v + 0.1)} ${x + k * (a + (b - a) * v * 0.5)} ${top + t * (v + 0.22)}`, 1.1, '#8f6a52', 0.35); }
		spot(x, y, b, '#7d9a55', 0.45);
	} });
}


// Steps that wind around the stem. `front` draws the ones before it, the others lie behind
function stairs(front) {
	let rail = '', under = '';
	for (let i = 0; i < 27; i++) {
		const a = -0.1 - i / 26 * 5.9, z = sin(a), r = 166 - i * 0.9, x = 2226 + cos(a) * r, y = 1160 - i * 11.4 + z * 24, b = 6 + 17 * abs(z);
		if (z > 0 !== front) continue;
		wash(`M${x - b} ${y}L${x + b} ${y - 3}L${x + b} ${y + 9}L${x - b} ${y + 12}Z`, front ? '#c9965c' : '#9a744e', 0, { ink: 1.3, s: 0.2 });
		if (i % 2) seg(x, y, x, y - 44, 3.2, '#8a5c38');
		if (front) { rail += (rail ? 'L' : 'M') + `${x} ${y - 44}`; under += (under ? 'L' : 'M') + `${x} ${y + 13}`; }
	}
	if (front) { line(under, 6, '#7a5236'); line(rail, 5, '#a06c42'); pen(rail, 1.2); }
}


// ── The animals, each with its feet at 0, 0 ──

function mouse() {
	line('M22 -16C60 -2 78 -30 62 -46C54 -54 46 -44 54 -38', 4.5, '#d99a92');
	for (const x of [-16, 14]) wash(round4(x, -3, 14, 6), '#e0a49a');
	wash('M-18 -84C-34 -54 -42 -26 -42 -8C-14 2 18 2 42 -8C42 -32 34 -60 18 -84Z', '#5f86b8', '#8d79b8');
	wash('M-16 -72C-28 -50 -32 -28 -32 -14C-16 -6 2 -6 14 -12C16 -34 10 -54 2 -72Z', '#fdf4e4', 0, { s: 0.25 });
	pen('M-26 -36C-20 -32 -12 -32 -8 -36L-10 -24L-24 -24Z', 1.2);
	wash(round4(32, -140, 23, 24), '#a58a7c'); wash(round4(31, -138, 14, 15), '#eeb4a6', 0, { ink: 0 });
	wash('M30 -104C32 -130 8 -142 -12 -136C-32 -130 -50 -112 -60 -101C-62 -94 -54 -90 -44 -87C-30 -82 6 -76 22 -86C28 -90 30 -96 30 -104Z', '#b59a88', '#d9c0a4');
	spot(-36, -95, 15, '#f6e6d0', 0.9);
	wash(round4(0, -144, 24, 25), '#b59a88'); wash(round4(-1, -142, 15, 16), '#f2bdae', 0, { ink: 0 });
	spot(-12, -98, 9, '#e88a7a', 0.6);
	line('M-24 -112L-24 -111', 8.5, '#241a1c'); line('M-25.5 -113.5L-25.5 -113.5', 2.6, WHITE);
	line('M-61 -99L-60 -98', 8, '#c9605a');
	line('M-46 -95L-70 -86M-44 -92L-64 -78M-48 -98L-74 -98', 1, INKS, 0.6); pen('M-54 -90Q-46 -86 -40 -89', 1.3);
}
function sweep() {
	line('M8 -106L-54 -10', 5, '#9a6c42'); pen('M8 -106L-54 -10', 1.2);
	wash('M-60 -22L-44 -12C-40 2 -46 12 -52 20L-90 2C-80 -6 -68 -12 -60 -22Z', '#e0b458', 0, { after: () => { for (let i = 0; i < 6; i++) seg(-54 + i, -18, -84 + i * 7, 4 + i * 3, 1.2, '#8a5f2c', 0.7); } });
	line('M-58 -19L-46 -11', 4, capC);
	wash('M-4 -80C-16 -78 -28 -66 -36 -56L-26 -46C-14 -54 2 -60 6 -70Z', '#5f86b8');
	wash(round4(-31, -50, 7), '#e0a49a');
}
function waving() {
	wash('M2 -80C22 -76 40 -88 52 -104L64 -96C52 -74 30 -58 6 -60Z', '#5f86b8');
	wash('M52 -104C48 -116 54 -128 64 -130C74 -128 78 -112 68 -98Z', '#e0a49a');
}
function hedgehog() {
	let d = '';
	for (let i = 0; i <= 52; i++) {
		const a = -2.25 + i / 52 * 4.0, r = i % 2 ? 1 : 1.2;
		d += (i ? 'L' : 'M') + `${14 + cos(a) * 52 * r} ${-62 + sin(a) * 58 * r}`;
	}
	wash(d + 'L-20 -8L-16 -90Z', '#8a6244', '#57405a', { after: () => {
		for (let i = 0; i < 90; i++) { const a = between(-2.2, 1.7), r = between(0.25, 1), x = 14 + cos(a) * 50 * r, y = -62 + sin(a) * 56 * r; seg(x, y, x + cos(a - 0.2) * 12, y + sin(a - 0.2) * 12, 1.8, i % 3 ? '#4a3030' : '#e8c89a', 0.8); }
	} });
	for (const x of [-22, 12]) wash(round4(x, -4, 15, 7), '#a8785a');
	wash('M2 -74C-24 -80 -42 -60 -42 -36C-42 -16 -28 -6 -8 -6C10 -6 14 -60 2 -74Z', '#f0d8b4', '#d8a77c');
	wash('M4 -118C-16 -124 -36 -110 -48 -96C-56 -90 -66 -88 -74 -86C-74 -78 -62 -74 -48 -72C-28 -66 0 -66 8 -82C14 -96 14 -112 4 -118Z', '#efd2a8', '#d09a6c');
	wash(round4(0, -108, 11, 12), '#b98662');
	spot(-22, -84, 10, '#e88a6a', 0.6);
	line('M-36 -98L-36 -97', 8, '#241a1c'); line('M-37.5 -99.5L-37.5 -99.5', 2.5, WHITE);
	line('M-74 -84L-73 -83', 10, '#33232a');
	pen('M-62 -76Q-52 -70 -44 -75', 1.4);
	// Scarf
	wash('M-38 -72C-20 -62 4 -62 16 -76L20 -64C6 -50 -20 -50 -40 -60Z', '#4f8a6a');
	wash('M4 -62L18 -66L26 -30L10 -28Z', '#4f8a6a', 0, { after: () => line('M6 -40L26 -44M6 -34L26 -38', 2.5, '#f3e2b4') });
	line('M-36 -22L-96 -132', 5, '#7a5236'); pen('M-36 -22L-96 -132', 1.2);
	wash('M-10 -52C-26 -54 -42 -50 -56 -44L-52 -34C-36 -36 -20 -36 -8 -40Z', '#d8ab80');
	wash(round4(-52, -40, 8), '#c08a68');
}
// The lantern hangs from 0, 0
function lantern() {
	line('M0 0L0 8M-9 16C-9 6 9 6 9 16', 2.2, '#5c4030');
	wash('M-10 13L10 13L17 24L-17 24Z', '#7a4a34');
	wash('M-14 24L14 24L12 54L-12 54Z', gloom ? '#ffe9a8' : '#fbe6a6', '#ffc44a', { s: 0.1 });
	line('M0 24L0 54', 1.8, '#7a4a34');
	wash('M-15 54L15 54L13 61L-13 61Z', '#7a4a34');
}
function acorn() {
	line('M0 -4L0 6', 2.4, '#5c4030');
	wash('M-13 16C-14 32 -6 42 0 47C6 42 14 32 13 16Z', gloom ? '#ffd98a' : '#e7bb62', '#fff0b8', { s: 0.2 });
	wash('M-17 18C-18 4 18 4 17 18C8 22 -8 22 -17 18Z', '#8f6238');
}
function badger() {
	line('M-34 2C-58 6 -60 -8 -52 -16', 12, '#8d8a90');
	wash('M-38 8C-58 -30 -52 -92 -20 -120C6 -130 34 -118 40 -88C46 -52 42 -20 34 8Z', '#8a5f4a', '#b5503e', { after: () => { for (let i = 0; i < 7; i++) seg(-60 + i * 18, -130, -50 + i * 18, 10, 2, '#e8b46a', 0.35); } });
	wash('M-34 -18C0 -30 52 -30 66 -14C74 6 74 34 74 52L48 52C48 34 48 20 40 14C18 18 -8 16 -32 12Z', '#56688a');
	wash('M46 50C64 44 92 52 96 66L46 66Z', '#4c3a3c');
	// Head
	wash('M-20 -128C-26 -164 0 -184 28 -178C54 -172 78 -150 98 -132C104 -122 98 -112 84 -112C60 -108 40 -98 12 -100C-8 -104 -18 -114 -20 -128Z', '#f6efe2', '#d5d2d4', { s: 0.35 });
	g.fillStyle = css('#34303c', 0.93);
	g.fill(trace('M-16 -152C2 -170 28 -168 46 -158C64 -148 78 -136 90 -127C72 -128 52 -132 36 -137C16 -142 -4 -136 -18 -128C-22 -138 -20 -146 -16 -152Z'));
	g.fill(trace('M-14 -112C8 -98 44 -102 66 -110C50 -98 26 -92 6 -94C-4 -98 -12 -104 -14 -112Z'));
	wash(round4(-4, -172, 14, 13), '#3a3540'); line('M-14 -178C-8 -187 2 -186 7 -179', 4, '#fbf4e6');
	line('M97 -126L98 -125', 14, '#2a242c'); line('M95 -130L96 -130', 3, WHITE, 0.8);
	line('M44 -146L44 -145', 6, '#120e14'); line('M42.5 -147.5L42.5 -147.5', 2.4, WHITE);
	line(round4(46, -144, 13), 2.4, '#e9b84e'); line('M33 -146L0 -154', 2, '#e9b84e');
	pen('M88 -113Q74 -108 62 -114', 1.4);
	wash('M-16 -106C4 -96 26 -96 36 -104L40 -92C26 -82 -2 -84 -22 -94Z', '#d9a53e');
	wash('M76 -30C62 -44 44 -46 26 -38L38 -82C54 -90 74 -86 86 -74C102 -86 122 -86 138 -76L132 -32C112 -42 92 -42 76 -30Z', '#a8362f');
	wash('M78 -36C66 -48 50 -50 33 -43L43 -80C58 -87 74 -84 87 -72Z', '#fbf3df', 0, { s: 0.2 });
	wash('M78 -36C92 -47 110 -47 126 -40L131 -75C118 -84 102 -84 87 -72Z', '#fbf3df', 0, { s: 0.2 });
	for (let i = 0; i < 4; i++) line(`M${44 + i * 2} ${-54 - i * 7}Q${60 + i * 2} ${-60 - i * 7} ${74 + i * 2} ${-50 - i * 7}M${90 + i * 2} ${-52 - i * 7}Q${106 + i} ${-60 - i * 7} ${121 + i} ${-52 - i * 7}`, 1.4, '#8f7c6c', 0.7);
	wash('M-8 -94C-22 -80 -12 -60 6 -52C22 -46 34 -46 44 -48L44 -62C30 -62 22 -68 16 -84C10 -96 0 -100 -8 -94Z', '#8a5f4a', '#b5503e');
	wash(round4(48, -54, 11, 9), '#3a3540');
}
function frog() {
	wash('M-18 -60C-38 -44 -48 -18 -36 0L28 0C44 -18 40 -48 24 -62Z', '#7fae4a', '#4f8b5a');
	wash('M8 -54C0 -36 2 -14 10 0L28 0C42 -18 38 -44 24 -58Z', '#ecebb0', 0, { s: 0.3 });
	wash('M-16 -4C-52 4 -62 -22 -46 -38C-30 -50 -8 -36 -6 -18C-6 -10 -8 -6 -16 -4Z', '#6fa048', '#3f7a58');
	wash('M-48 0C-34 -12 2 -12 12 -2C12 4 -40 6 -48 0Z', '#86b85c'); wash('M18 2C26 -6 44 -6 52 0C50 5 24 6 18 2Z', '#86b85c');
	wash('M-22 -66C-22 -88 0 -98 24 -96C48 -94 62 -82 60 -68C56 -52 -12 -48 -22 -66Z', '#86b64e', '#5a9450');
	for (const x of [-2, 34]) {
		wash(round4(x, -98, 14, 14), '#86b64e'); wash(round4(x + 2, -99, 9), '#fbeeb4', 0, { ink: 1 });
		seg(x + 4, -102, x + 4, -97, 5, '#1e1a1c');
	}
	pen('M-10 -70C8 -60 40 -60 54 -72', 2.2); spot(-6, -74, 8, '#e88a6a', 0.5); spot(48, -76, 7, '#e88a6a', 0.5);
	wash('M-16 -60C6 -50 34 -50 46 -60L42 -48C26 -40 0 -40 -14 -48Z', capC);
	wash('M14 -44C26 -42 40 -38 50 -34L46 -24C34 -26 20 -28 10 -32Z', '#6fa048');
}
const CLOTHES = [
	'M0 0L44 0L58 16L48 26L40 20L40 58L4 58L4 20L-4 26L-14 16Z', '#5f9ab0', 'M0 0L32 0L36 24L46 66L-14 66L-4 24Z', '#d9624e',
	'M0 0L20 0L20 34C32 36 34 48 26 50L4 50C0 44 0 36 0 30Z', '#e6b94c', 'M0 0L40 0L40 50L0 50Z', '#fbf3e2'
];

// ── The land ──

// The sides keep their size, the middle stretches with the window
const mapX = (x) => { const W = w / u, a = 900, b = W - 860; return x < 900 ? x : x > 1700 ? W - 2560 + x : a + (b - a) * (x - 900) / 800; };
const WAY = nums('M282 1190L430 1216L640 1212L800 1186L900 1152L990 1136L1080 1152L1240 1196L1450 1232L1660 1222L1850 1222L2050 1236L2214 1186L2400 1120L2420 990L2240 950L2070 840L1900 690L1850 480L1960 250L2180 130L2420 170L2520 60');
// A point on the path. `k` runs from 0 to 1 over the whole way, the houses at the end of it
function way(k, o) {
	const n = 22, i = min(n - 1, floor(k * n)), t = k * n - i, p = (j, c) => WAY[clamp(j, 0, n) * 2 + c];
	for (let c = 0; c < 2; c++) {
		const a = p(i - 1, c), b = p(i, c), d = p(i + 1, c), e = p(i + 2, c);
		o[c] = b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)));
	}
	o[0] = mapX(o[0]);
}

// ── From paint to picture ──

// Soft noise that repeats, as a square of `n` pixels
function* noise(n, cells, octaves) {
	const out = new Float32Array(n * n), r = seeded(77 + cells);
	for (let o = 0, amp = 0.5; o < octaves; o++, amp *= 0.5, cells *= 2) {
		const v = Float32Array.from({ length: cells * cells }, r), s = cells / n;
		for (let y = 0; y < n; y++) {
			const j = floor(y * s), f = y * s - j, fy = f * f * (3 - 2 * f), a = j * cells, b = (j + 1) % cells * cells;
			for (let x = 0; x < n; x++) {
				const i = floor(x * s), e = x * s - i, k = e * e * (3 - 2 * e), m = (i + 1) % cells;
				out[y * n + x] += amp * ((v[a + i] * (1 - k) + v[a + m] * k) * (1 - fy) + (v[b + i] * (1 - k) + v[b + m] * k) * fy);
			}
			if (y % 64 === 63) yield;
		}
	}
	return out;
}
// Lays the flat painting on paper: edges wobble, pigment pools in blooms with a sharp tide line and settles in the grain
function* paper(from, to, sprite) {
	const W = to.canvas.width, H = to.canvas.height, amp = 5 * clamp(q * u, 0.5, 2) * (sprite ? 0.55 : 1), M = ceil(amp / 2) + 2;
	for (let y0 = 0; y0 < H; y0 += 16) {
		const rows = min(16, H - y0), src = from.getImageData(0, y0 - M, W, rows + M * 2 + 1), s = src.data, img = to.createImageData(W, rows), d = img.data;
		for (let y = 0; y < rows; y++) for (let x = 0, i = y * W * 4, Y = y + y0; x < W; x++, i += 4) {
			const sx = clamp(x + (ripple[(Y & 255) << 8 | x & 255] - 0.5) * amp, 0, W - 1.01), sy = y + M + (ripple[(Y + 97 & 255) << 8 | x + 31 & 255] - 0.5) * amp;
			const ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, p = (iy * W + ix) * 4, r = p + W * 4;
			const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, e = fx * fy;
			const al = s[p + 3] * a + s[p + 7] * b + s[r + 3] * c + s[r + 7] * e;
			if (al < 1) continue;
			const f = cloud[(Y & 1023) << 10 | x & 1023], tide = f * 7 % 1, gr = grit[(Y & 255) << 8 | x & 255] - 0.5;
			const more = PIGMENT * ((f - 0.48) * 0.7 + tide * tide * tide * tide * 0.16 + gr * 0.3), pale = 1 - gr * 0.05;
			for (let n = 0; n < 3; n++) {
				let v = s[p + n] * a + s[p + 4 + n] * b + s[r + n] * c + s[r + 4 + n] * e;
				v += (v - 255) * more;
				d[i + n] = v * pale * (n === 2 ? 0.945 : n ? 0.984 : 0.994);
			}
			d[i + 3] = al;
		}
		to.putImageData(img, 0, y0);
		yield;
	}
}
// The light at night, a quarter of the size: moonlight, and the glow of every lamp at rest
function* sprite(name, draw, x, y, a, b, c, d, glows, px = 0, py = 0) {
	const s = q * u, W = (c - a) * s, H = (d - b) * s, src = sheet(W, H, { willReadFrequently: true }), to = sheet(W, H), keep = g;
	g = src;
	fit(g, s, -a, -b);
	draw();
	g = keep;
	yield* paper(src, to, true);
	if (gloom && !glows) {
		const copy = sheet(W, H);
		copy.drawImage(to.canvas, 0, 0);
		to.globalCompositeOperation = 'multiply';
		const k = s / 4, X = (x + a) * k, Y = (y + b + ty) * k;
		to.drawImage(fresh.night, X, Y, W / 4, H / 4, 0, 0, W, H);
		to.globalCompositeOperation = 'destination-in';
		to.drawImage(copy.canvas, 0, 0);
	}
	fresh.parts[name] = { c: to.canvas, x: x + px, y: y + py, a: a - px, b: b - py, w: c - a, h: d - b };
}
// The quiet area behind the text, with an edge like a bloom of water, and the strips under the page tabs and the sidebar's icons

// The whole build, in small steps, so that the old picture keeps moving meanwhile
function* paint() {
	const c = FOLLOW_THEME && theme?.colors;
	capC = mix(c ? c.accent2 : COLOR_CAP, '#e03a1c', gloom ? 0.5 : 0.25); blueC = mix(c ? c.accent3 : '#5a6cc4', '#7f94ea', 0.6); lampC = rgb(c && gloom ? c.accent : COLOR_LAMP);
	q = min(dpr, 2, sqrt(4.4e6 / (w * h)));
	u = max(min(h / 1300, w / 2300), 0.24) * SCENE_SIZE;
	tx = 0; ty = h / u - 1300;
	rand = seeded(4242);
	if (!cloud) { cloud = yield* noise(1024, 5, 6); ripple = yield* noise(256, 9, 3); grit = yield* noise(256, 128, 2); }
	fresh = { q, s: q * u, ty, lights: [], parts: {}, right: w / u - 2560 };
	const s = q * u, W = w * q, H = h * q, o = fresh.right, flat = sheet(W, H, { willReadFrequently: true });
	g = flat;
	g.fillStyle = '#fff';
	g.fillRect(0, 0, W, H);
	const group = (x) => { tx = x; fit(g, s, x, ty); };
	group(0);
	{
	const W = w / u, pt = [0, 0], right = W - 2560, top = -ty;
	// Wet paper: color that runs in from the corners and leaves the middle white
	const mist = gloom ? ['#9fd0c0', '#8fb4e0', '#c4dca0', '#a9a0dc'] : ['#dbe8a4', '#bfe0c4', '#f3ecb0', '#c6e2dc'];
	for (let i = 0; i < 34; i++) {
		const s = i % 2, x = between(-60, 720), r = between(160, 430);
		spot(s ? W - x : x, between(top, 1150), r, mist[i % 4], between(0.25, 0.55));
		if (i % 6 === 5) yield;
	}
	// Far trees and bushes, each farther one paler
	for (let l = 0; l < 2; l++) {
		for (let i = 0; i < 12; i++) {
			const s = i % 2, v = (i + 1 + rand()) / 13 * 660, k = between(-0.02, -0.2) * (s ? -1 : 1);
			g.save();
			g.transform(1, 0, k, 1, (s ? W - v : v) - k * 900, 0);
			wash(place('M-170 1140C-30 1000 -100 760 -70 560C-110 300 -60 100 -50 -900L50 -900C60 100 50 330 60 560C50 760 130 1000 200 1140Z', 0, 0, between(12, 30) * (1 + l * 0.6), 100), l ? '#93b89c' : '#b9d3b4', 0, { ink: 0, s: 0.2, thin: 0.25, a: 0.55 + l * 0.2 });
			g.restore();
		}
		yield;
		for (let i = 0; i < 20; i++) { const x = between(-20, 760), r = between(50, 130); bloom(i % 2 ? W - x : x, 1130 - r * between(0.3, 1.6) * (1 - x / 1100), r, ['#a9cf9a', '#86b88c', '#c6d98a'][i % 3], 0.75); }
		yield;
	}
	// The meadow: high at the sides, low and pale in the middle
	for (let l = 0; l < 2; l++) {
		let d = `M-40 1400L-40 ${1090 + l * 76}`;
		for (let i = 0; i <= 24; i++) { const x = i / 24 * W, m = sin(i / 24 * PI); d += `L${x} ${1096 + l * 78 + m * 46 + sin(i * 1.9 + l) * 7}`; }
		wash(d + `L${W + 40} ${1090 + l * 76}L${W + 40} 1400Z`, l ? '#a8c763' : '#c3dba0', l ? '#6f9f52' : '#9cc79a', { n: 22, ink: 0, s: 0.1, thin: 0.3 });
		yield;
	}
	// The brook
	wash('M1000 1132C990 1146 980 1154 946 1164C866 1196 812 1222 790 1420L976 1420C968 1250 1010 1214 1056 1184C1076 1170 1060 1150 1030 1132Z', '#7fb9d4', '#4f8fc0', { n: 10, thin: 0.3, ink: 1.4, after: () => { for (let i = 0; i < 14; i++) { const y = between(1160, 1300), x = 990 - (y - 1100) * 0.6 + between(-60, 40); line(`M${x} ${y}q16 -5 34 0`, 2.4, WHITE, 0.7); } } });
	// The path
	let a = '', b = '';
	for (let i = 0; i <= 60; i++) { way(i / 60 * 12 / 22, pt); const t = (17 + 9 * sin(i / 60 * PI)) * sqrt(1 - (i / 30 - 1) ** 24); a += (i ? 'L' : 'M') + `${pt[0]} ${pt[1] - t * 0.6}`; b = `L${pt[0]} ${pt[1] + t}` + b; }
	wash(a + b + 'Z', '#ecd6a6', '#cfa66e', { n: 14, ink: 1.3, s: 0.15 });
	for (let i = 0; i < 46; i++) { way(rand() * 12 / 22, pt); wash(round4(pt[0] + between(-20, 20), pt[1] + between(-8, 20), between(4, 10), 4), '#c9b496'); }
	yield;
	// The bridge
	wash('M886 1172C930 1106 1050 1106 1094 1172L1074 1178C1040 1136 940 1136 906 1178Z', '#b07a4c', 0, { after: () => { for (let i = 0; i < 13; i++) seg(892 + i * 16, 1180, 900 + i * 15, 1100, 1.4, INKS, 0.6); } });
	for (let i = 0; i < 6; i++) { const x = 904 + i * 34, y = 1160 - sin((i + 0.3) / 5.6 * PI) * 34; seg(x, y, x, y - 36, 4.5, '#8a5c38'); }
	line('M900 1120C950 1076 1030 1076 1078 1120', 5, '#a06c42'); pen('M900 1120C950 1076 1030 1076 1078 1120', 1.3);
	// The bench
	g.save(); g.translate(600, 1150);
	side = -1;
	wash('M-76 -102L66 -102L66 -88L-76 -88Z', '#a8754a'); wash('M-76 -78L66 -78L66 -64L-76 -64Z', '#a8754a');
	line('M-64 -104L-64 52M56 -104L56 52', 8, '#7a5236');
	wash('M-88 -40L100 -40L108 -24L-94 -24Z', '#b98652');
	line('M-80 -24L-80 52M92 -24L92 52', 9, '#7a5236');
	g.restore();
	wash(round4(792, 1246, 50, 20), '#a9a59a', '#7f9a78');
	}
	yield* leaves(0, 'M60 250L90 22L170 70L130 50');
	group(0);
	{
	side = -1;
	wash('M380 260C540 236 640 190 752 176C800 170 846 178 884 196C840 190 800 190 760 200C660 224 560 310 400 360Z', '#b08a62', 0, { s: 0.5 });
	wash('M122 1180C172 1090 130 980 128 880C126 780 168 720 150 610C136 520 96 470 116 350C130 250 96 120 60 -40L-10 -900L540 -900L486 -40C466 100 436 170 446 290C456 380 486 420 470 520C456 610 428 660 446 770C462 880 462 960 498 1030C530 1096 610 1130 716 1178C650 1190 590 1184 548 1174C560 1194 580 1206 606 1218C530 1218 480 1200 436 1184C380 1202 250 1206 196 1186C160 1208 90 1216 14 1216C66 1202 100 1198 122 1180Z', '#c09468', '#8c8a5c', { n: 24, s: 0.5, after: () => {
		for (let i = 0; i < 90; i++) {
			const x = between(90, 490), y = between(-300, 1060), l = between(40, 170), b = between(-12, 12);
			line(`M${x} ${y}C${x + b} ${y + l * 0.3} ${x - b} ${y + l * 0.7} ${x + b * 0.6} ${y + l}`, between(1, 4.5), i % 3 ? '#5e4032' : '#f0d6a8', between(0.25, 0.65));
		}
		for (let i = 0; i < 20; i++) bloom(between(110, 640), between(1100, 1210), between(20, 50), GREENS[i % 6], 0.8);
		for (let i = 0; i < 9; i++) bloom(between(440, 480), between(150, 700), between(10, 26), GREENS[i % 6], 0.8);
	} });
	yield;
	pen('M486 1000C470 1080 490 1130 548 1170M196 1184C214 1120 210 1060 204 1010', 2.2);
	// The library
	wash(arch(292, 905, 236, 320), '#8a5a38', '#b98652');
	wash(arch(292, 892, 204, 290), '#e7b877', '#b8743e', { s: 0.3, ink: 0, after: () => {
		for (let r = 0; r < 4; r++) {
			const y = 690 + r * 58;
			for (let x = 192; x < 392;) {
				const b = between(8, 16), t = between(30, 46);
				if (rand() < 0.1) { x += b; continue; }
				wash(box(x, y - t, b, t), ['#b8433a', '#3f6e8a', '#d69a36', '#5c8a52', '#7c4a78', '#e8d5b0', '#2f4f74'][floor(rand() * 7)], 0, { thin: 0, ink: 1 });
				seg(x + 2, y - t * 0.7, x + b - 2, y - t * 0.7, 1.5, '#f6dfa4', 0.8);
				x += b + 1;
			}
			seg(186, y + 3, 398, y + 3, 7, '#7d4c2c');
		}
		// A ladder, a round table with a globe, and a hanging lamp
		line('M232 892L262 600M264 892L288 600', 5, '#6a4026');
		for (let i = 0; i < 9; i++) seg(235 + i * 3.1, 868 - i * 30, 266 + i * 2.6, 868 - i * 30, 4, '#8f5b36');
		wash(round4(346, 838, 21), '#6ba3a8', '#c9b35c');
		line('M346 860L346 892M318 866L374 866', 6, '#5d3822');
		line('M330 590L330 640', 2, INKS);
		wash('M310 660L318 640L342 640L350 660Z', '#3f7a58');
	} });
	line('M292 604L292 892M190 742L394 742', 5, '#8a5a38');
	pen(arch(292, 892, 204, 290), 2.2);
	wash('M168 900L418 900L410 920L176 920Z', '#96633e');
	// Flowers on the sill
	for (let i = 0; i < 16; i++) { leaf(between(184, 400), 906, 0.6, between(-1.5, 1.5), GREENS[i % 6], 0.9); }
	for (let i = 0; i < 11; i++) spot(190 + i * 20, between(880, 900), 7, [capC, '#f3c65a', '#fff3e2'][i % 3], 1);
	lamp(292, 760, 330, 0.85, '', '', 0.15);
	yield;
	windowAt(290, 455, 40, 0.15);
	awning(291, 404, 60, '#7f9c4a');
	door(282, 1172, 104, 176, '#4f8272');
	awning(283, 984, 76, '#7f9c4a');
	yield;
	}
	yield* leaves(0, 'M330 96L150 64L560 110L130 54L740 130L100 36L870 176L54 16');
	side = 1;
	yield* leaves(o, 'M2500 90L120 44L2330 50L110 30L2130 60L110 30L1970 90L80 22');
	group(o);
	{
	side = 1;
	stairs(false);
	// Chimney
	wash('M2362 330L2356 128L2404 122L2420 340Z', '#a9988c', '#8a7088', { after: () => { line('M2340 150L2420 146M2340 176L2420 172M2340 204L2420 200M2340 232L2420 228M2340 260L2420 256M2380 150L2380 174M2366 176L2366 202M2390 204L2390 230M2372 232L2372 258', 1.5, '#5d4a50', 0.6); } });
	wash('M2344 132L2342 116L2410 110L2410 126Z', '#8f6a58');
	yield;
	stem(2226, 560, 1172, 168);
	yield;
	wash('M2128 694C2160 712 2292 712 2324 694C2344 716 2350 738 2338 748C2320 738 2310 752 2292 746C2270 760 2250 748 2226 758C2200 748 2180 760 2160 746C2140 752 2130 738 2112 748C2104 738 2110 716 2128 694Z', '#f4e6cb', '#d9ae8c');
	cap(2222, 540, 322, 326, capC, nums('M-86 16L10 -66L52 13L-44 7L8 -30L80 12L8 50L15 16L86 10L-2 10L11 36L20 8L66 24L13 74L60 9L-64 -3L6 93L8 6L42 76L6 0'), '#f0813a');
	yield;
	windowAt(2142, 430, 38, 0.9); awning(2142, 384, 62, '#e8c48a');
	windowAt(2372, 378, 24, 0.12);
	// The balcony with its door
	windowAt(2222, 872, 33, 0.9, '#8a5a38', 104);
	wash('M2126 874C2160 892 2290 892 2326 874L2318 892C2290 908 2160 908 2134 892Z', '#a8754a');
	line('M2150 896L2176 930M2300 896L2276 930', 6, '#7a5236');
	let rail = '';
	for (let i = 0; i <= 10; i++) { const x = 2130 + i * 19.2, y = 880 + sin(i / 10 * PI) * 10; if (i < 9) seg(x, y, x, y - 42, 3.4, '#96633e'); rail += (i ? 'L' : 'M') + `${x} ${y - 42}`; }
	line(rail, 5, '#a8754a'); pen(rail, 1.2);
	for (let i = 0; i < 9; i++) { spot(2146 + i * 16, 846 + between(-5, 5), 8, [capC, '#f6cf66', WHITE][i % 3], 1); }
	yield;
	door(2226, 1172, 98, 168, '#3f7488');
	windowAt(2322, 1072, 19, 0.12);
	stairs(true);
	yield;
	// The washing line, from the stem to a post
	side = 1; wash('M2538 1000L2532 668L2544 666L2552 1000Z', '#8f6a4c');
	pen('M2312 700Q2420 742 2540 684', 1.8);
	// The blue mushroom at the edge
	stem(2474, 930, 1186, 76);
	cap(2474, 942, 134, 140, blueC, DOTS, '#8d5cae');
	windowAt(2474, 1030, 19, 0.12);
	door(2472, 1184, 54, 92, '#b8633e');
	yield;
	// The mouse's house
	stem(1936, 880, 1180, 98);
	cap(1936, 894, 172, 166, '#dfa04a', DOTS, '#c2603a');
	windowAt(1936, 996, 22, 0.9);
	door(1944, 1178, 68, 112, '#a8483c');
	yield;
	toadstool(2388, 1240, 32, 42, capC, DOTS);
	}
	group(0);
	{
	const W = w / u, o = W - 2560;
	// Ferns, bluebells and grass along the lower edge
	for (const [x, n] of [[40, 5], [505, 3], [700, 2], [o + 2530, 5], [o + 2390, 3], [o + 1760, 2]]) {
		for (let i = 0; i < n; i++) { fern(x + between(-10, 10), n > 3 ? 1290 : 1202, -PI / 2 + (i - (n - 1) / 2) * 0.5 + between(-0.1, 0.1), between(110, 170) * (n > 3 ? 1.35 : 0.62)); }
		yield;
	}
	for (let i = 0; i < 50; i++) {
		const v = between(0, 1100), x = i % 2 ? W - v : v, y = between(1236, 1306);
		if (v < 780 || v > 1020) {
			grass(x, y, 9, 44);
			for (let j = 0; j < 6; j++) seg(x + 30, y - 6, x + 30 + cos(j) * 6, y - 6 + sin(j) * 4, 4, WHITE);
			seg(x + 30, y - 6, x + 30, y - 6, 4.5, '#f0b93a');
		}
		if (i % 8 === 7) yield;
	}
	const bells = nums('M150 1290L130 1L190 1300L104 1L118 1300L88 -1L236 1296L90 1L660 1300L96 -1L700 1304L76 1L2440 1300L124 -1L2400 1306L96 -1L2342 1302L84 -1L2476 1308L100 1');
	for (let i = 0; i < 40; i += 4) bluebell(bells[i] + (bells[i] > 900 ? o : 0), bells[i + 1], bells[i + 2], bells[i + 3]);
	yield;
	side = -1; snail(392, 1274, 1.15, 1);
	toadstool(330, 1288, 27, 40, '#d9893f', DOTS);
	side = 1; snail(o + 2268, 1276, 1, -1);
	yield;
	}
	// The string of acorn lamps
	pen('M446 560C560 640 740 560 850 190', 1.8);
	fresh.string = [[500, 590], [574, 592], [652, 556], [728, 486], [792, 384]];
	for (const [x, y] of fresh.string) lamp(x, y + 30, 130, 0.55, '', '', 0.2);
	const bg = sheet(W, H);
	yield* paper(flat, bg);
	// The glow of every lamp
	const halo = sheet(128, 128), lc = mix(lampC, [255, 150, 60], 0.3);
	radial(halo, 64, 64, 64, [0, css(lampC, 0.9), 0.25, css(lc, 0.6), 0.6, css(lc, 0.2), 1, css(lc, 0)]);
	halo.fillRect(0, 0, 128, 128);
	fresh.halo = halo.canvas;
	if (gloom) { 
	const m = sheet(w * q / 4, h * q / 4), s = q * u / 4, f = m.createLinearGradient(0, 0, 0, m.canvas.height);
	f.addColorStop(0, '#2f3f80'); f.addColorStop(0.5, '#3a5f94'); f.addColorStop(0.85, '#34707e'); f.addColorStop(1, '#2d5a62');
	m.fillStyle = f;
	m.fillRect(0, 0, 9999, 9999);
	m.globalCompositeOperation = 'lighter';
	const glow = (x, y, r, a) => { m.globalAlpha = a; m.drawImage(fresh.halo, (x - r) * s, (y + ty - r) * s, r * 2 * s, r * 2 * s); };
	for (const l of fresh.lights) glow(l.x, l.y, l.r * 1.35, 0.95 * l.rest * WINDOW_LIGHT);
	// The lantern and the lamps light the caps from below
	const o = w / u - 2560;
	const far = nums('M1960 1130L460 55L2150 700L460 50L2190 360L400 36L2440 1000L260 35');
	for (let i = 0; i < 16; i += 4) glow(o + far[i], far[i + 1], far[i + 2], far[i + 3] / 100);
	glow(620, 1000, 420, 0.42);
	fresh.night = m.canvas;
	 bg.globalCompositeOperation = 'multiply'; bg.drawImage(fresh.night, 0, 0, W, H); }
	yield;
	side = 1;
	const mx = o + 1862, hx = o + 2052;
	for (const a of [
		['mouse', mouse, mx, 1196, -80, -174, 84, 10],
		['sweep', sweep, mx, 1196, -98, -112, 20, 28, 0, 0, -76],
		['wave', waving, mx, 1196, -8, -142, 88, -50, 0, 8, -72],
		['hedgehog', hedgehog, hx, 1254, -106, -142, 90, 8],
		['lantern', lantern, hx - 96, 1122, -22, -4, 22, 66, 1]
	]) yield* sprite(...a);
	side = -1;
	yield* sprite('badger', badger, 600, 1136, -70, -192, 144, 72);
	yield* sprite('frog', frog, 790, 1240, -66, -118, 66, 10);
	yield* sprite('acorn', acorn, 640, 560, -22, -8, 22, 52, 1);
	side = 1;
	for (let i = 0; i < 4; i++) yield* sprite('cloth' + i, () => { wash(CLOTHES[i * 2], CLOTHES[i * 2 + 1]); if (i > 2) line('M6 12L34 12M6 24L34 24M6 36L34 36', 3, '#d9624e', 0.7); }, o + 2334 + i * 50, 714 - i * i * 1.8, -18, -4, 62, 72, 0, 18);
	for (let i = 0; i < 3; i++) yield* sprite('sprout' + i, () => toadstool(0, 0, 30 - i * 4, 38, [capC, '#dfa04a', blueC][i], DOTS), 0, 0, -36, -72, 36, 6);
	yield* sprite('smoke', () => { for (let i = 0; i < 7; i++) bloom(between(-20, 20), between(-16, 16), between(18, 36), gloom ? '#8e9ac4' : '#aeb4c4', 0.5); }, o + 2380, 60, -60, -60, 60, 60, 1);
	{
	const k = max(s, 0.7), n = sheet(64 * k, 64 * k);
	fit(n, k, 32, 32);
	g = n;
	if (gloom) { spot(0, 0, 32, '#b8e84a', 0.5); spot(0, 0, 14, '#dcff7a', 0.8); spot(0, 0, 6, '#fbffd8', 1); }
	else {
	line('M0 20L0 -2', 2, '#7a5a3c'); line('M0 20L0 25', 4, '#7a5236');
	for (let i = 0; i < 11; i++) { const a = -PI / 2 + (i - 5) * 0.27; seg(0, -2, cos(a) * 21, -2 + sin(a) * 21, 1.3, '#857c62', 1); spot(cos(a) * 21, -2 + sin(a) * 21, 6, '#b8ab82', 1); }
	}
	fresh.parts.bug = n.canvas;
	}
	fresh.bg = bg.canvas;
	{
	const s = 8, m = sheet(w / s, h / s), img = m.createImageData(m.canvas.width, m.canvas.height), d = img.data, W = m.canvas.width, c = gloom ? [15, 23, 52] : [253, 250, 240];
	const reach = w < 1100 ? 9 : w < 2000 ? 1.22 : max(1, w / 2560);
	for (let y = 0; y < m.canvas.height; y++) for (let x = 0; x < W; x++) {
		const i = (y * W + x) * 4, X = x * s, Y = y * s, n = cloud[((y * 5 & 1023) << 10) | x * 5 & 1023] - 0.48, e = X - w / 2;
		let k = smooth(740 * reach, (w > 2000 ? 200 : e < 0 ? 410 : 340) * reach, abs(e - 30) + n * 260) * (w < 1100 ? 0.8 : gloom ? 0.72 : 0.88);
		// Below the text it opens again in a large window
		if (w > 2000) k *= 1 - 0.8 * smooth(0.79, 0.88, Y / h + n * 0.1);
		k = max(k, smooth(74, 20, Y + n * 50) * 0.68, smooth(120, 20, X + n * 130) * 0.6, smooth(h - 70, h - 10, Y + n * 50) * 0.5);
		d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
		d[i + 3] = k * 255 * (CALM_CHAT ? TEXT_CALM : 0);
	}
	m.putImageData(img, 0, 0);
	fresh.mask = m.canvas;
	}
	return fresh;
}

// ── What moves ──

const at = [0, 0];
function part(name, turn = 0, sx = 1, sy = 1, dx = 0, dy = 0, skew = 0) {
	const p = pic.parts[name], s = pic.s, c = cos(turn), n = sin(turn);
	ctx.setTransform(c * s * sx, n * s * sx, (skew - n) * s * sy, c * s * sy, (p.x + dx) * s, (p.y + dy + pic.ty) * s);
	ctx.drawImage(p.c, p.a, p.b, p.w, p.h);
}
function still() { fit(ctx, pic.s, 0, pic.ty); }

function travelers(dt) {
	flow -= dt;
	const i = tl.findIndex((v, i) => v <= 0 && i < (reduced ? 4 : 7 + (TRAVELERS - 7) * write));
	if (i >= 0 && flow <= 0) { flow = write > 0.3 ? 0.22 : 1.2; tl[i] = 9 + random() * 7; ta[i] = 0; ts[i] = random() * 0.9; }
	for (let i = 0; i < MAXT; i++) {
		if (tl[i] <= 0) continue;
		ta[i] += dt;
		ts[i] += dt * (0.006 + 0.014 * write) * (0.7 + i % 5 * 0.15);
		if (ta[i] > tl[i] || ts[i] > 1) { tl[i] = 0; continue; }
		way(ts[i], at);
		const t = time + i * 1.9, x = at[0] + sin(t * 0.7) * 24, y = at[1] - 26 - i % 7 * 15 + sin(t * 1.1) * 15, z = (moon ? 44 : 54) * (0.75 + i % 4 * 0.15);
		ctx.globalAlpha = smooth(0, 1.4, ta[i]) * smooth(0, 1.6, tl[i] - ta[i]) * (moon ? 0.72 + 0.28 * sin(t * 1.7) : 1);
		const s = pic.s, a = moon ? 0 : sin(t * 0.6) * 0.35 + 0.25;
		ctx.setTransform(cos(a) * s, sin(a) * s, -sin(a) * s, cos(a) * s, x * s, (y + pic.ty) * s);
		ctx.drawImage(pic.parts.bug, -z / 2, -z / 2, z, z);
		still();
		}
	ctx.globalAlpha = 1;
}

function glow(x, y, r, a) { ctx.globalAlpha = a * WINDOW_LIGHT; ctx.drawImage(pic.halo, x - r, y - r, r * 2, r * 2); }

function draw(dt) {
	const s = pic.s, o = pic.right, t = time;
	fit(ctx, 1, 0, 0);
	ctx.globalAlpha = 1;
	ctx.globalCompositeOperation = 'source-over';
	ctx.drawImage(pic.bg, 0, 0);
	if (moon) {
		fit(ctx, pic.q, 0, 0);
		ctx.fillStyle = '#fdf3cf';
		for (let i = 0; i < STARS; i++) {
			const x = (0.35 + i * 0.7548 % 1 * 0.39) * w, y = (i * 0.5698 % 1) ** 1.5 * h * 0.6, r = 0.8 + i % 4 * 0.4;
			ctx.globalAlpha = (0.45 + i % 3 * 0.2) * (0.7 + 0.3 * sin(t * 0.8 + i * 2.4));
			ctx.fillRect(x, y, r * 1.6, r * 1.6);
		}
		ctx.globalAlpha = 1;
	}
	// Windows and lamps, and the light they throw when they are brighter than at rest
	for (const l of pic.lights) {
		fit(ctx, s, l.gx, pic.ty);
		ctx.globalAlpha = l.level * WINDOW_LIGHT;
		ctx.fillStyle = '#ffc860'; ctx.fill(l.glass);
		ctx.strokeStyle = '#7a4c2c'; ctx.lineWidth = 3.6; ctx.stroke(l.bars);
		still();
		if (moon) { ctx.globalCompositeOperation = 'lighter'; glow(l.x, l.y, l.r * 0.28, l.level * 0.35); glow(l.x, l.y, l.r, (l.level - l.rest) * 0.7); ctx.globalCompositeOperation = 'source-over'; }
	}
	// Smoke
	for (let i = 0; i < 6; i++) {
		const k = (t * 0.045 + i / 6) % 1;
		ctx.globalAlpha = (moon ? 0.55 : 0.9) * smooth(0, 0.12, k) * (1 - k);
		part('smoke', i + k, 0.3 + k * 1.15, 0.3 + k * 1.15, -k * 190 + sin(t * 0.4 + i) * 9 * k, 46 - k * 190);
	}
	ctx.globalAlpha = 1;
	for (let i = 0; i < 4; i++) part('cloth' + i, 0, 1, 1, 0, 0, sin(t * 0.9 + i * 0.7) * 0.07 + sin(t * 0.37) * 0.06);
	for (let i = 0; i < 5; i++) part('acorn', sin(t * 0.8 + i * 1.3) * 0.09, 1, 1, pic.string[i][0] - 640, pic.string[i][1] - 560);
	// The badger reads; a page goes over when `page` runs from 0 to 1
	part('badger');
	still();
	const keep = g;
	g = ctx;
	if (page < 1) {
		const k = cos(smooth(0, 1, page) * PI) * 48, l = sin(page * PI) * 20;
		const d = `M678 1100Q${682 + k * 0.5} ${1088 - l} ${682 + k} ${1093 - l}L${687 + k} ${1060 - l}Q${687 + k * 0.5} ${1052 - l} 687 1064Z`;
		ctx.fillStyle = moon ? '#d9b98c' : '#fffaf0'; ctx.fill(trace(d)); line(d, 1.3, INKS);
	}
	// The frog and its rod; the float bobs on rings
	const dip = 1116 + sin(t * 0.7) * 3, fy = 1262 + sin(t * 1.3) * 2;
	for (let i = 0; i < 2; i++) { const k = (t * 0.22 + i / 2) % 1; line(round4(936, fy + 4, 6 + k * 26, 2 + k * 8), 1.6, '#c4d6ec', 0.8 * (1 - k)); }
	line(`M826 1222Q880 1150 934 ${dip}`, 3.4, '#96744e');
	line(`M934 ${dip}Q942 1190 936 ${fy}`, 1, '#8a8a94');
	seg(936, fy, 936, fy, 10, '#f5ead2'); seg(933, fy - 3, 939, fy - 3, 4, capC);
	g = keep;
	part('frog');
	// The mouse
	if (wave > 0) part('wave', sin(t * 7) * 0.2 * smooth(0, 0.5, wave) + 0.08);
	part('mouse', 0, 1, 1 + sin(t * 1.5) * 0.006);
	if (!wave) part('sweep', sin(t * 1.5) * 0.13);
	// The hedgehog's lantern sways, wider while the AI thinks
	part('hedgehog', 0, 1, 1 + sin(t * 1.1) * 0.006);
	const sway = sin(t * 1.9) * (0.05 + 0.34 * think);
	part('lantern', sway);
	// Mushrooms that came up
	for (let i = 0; i < sprouts.length; i++) {
		const a = sprouts[i] += dt, k = (a > 3 ? 1 : 1 - exp(-4 * a) * cos(a * 7)) * (0.9 + i % 2 * 0.25);
		part('sprout' + i % 3, 0, k, k, mapX(PLACES[i * 2]), PLACES[i * 2 + 1]);
	}
	// The lantern's own light moves with it
	still();
	if (moon) {
		ctx.globalCompositeOperation = 'lighter';
		glow(o + 1956 - sin(sway) * 40, 1122 + cos(sway) * 38, 120 + sin(t * 3.1) * 3, 0.6);
		for (const [x, y] of pic.string) glow(x, y + 30, 62, 0.34);
	}
	travelers(dt);
	ctx.globalCompositeOperation = 'source-over';
	fit(ctx, 1, 0, 0);
	ctx.globalAlpha = 1;
	ctx.drawImage(pic.mask, 0, 0, wide, tall);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (job) {
		const end = performance.now() + (pic ? 6 : 50);
		let r;
		do r = job.next(); while (!r.done && performance.now() < end);
		if (r.done) { job = null; old = sheet(wide, tall);
	old.fillStyle = gloom ? '#101833' : '#fdfaf0';
	if (!pic) old.fillRect(0, 0, w * 2, h * 2);
	old.drawImage(shown, 0, 0);
	oldFade = 1;
	pic = r.value; moon = gloom;
	wide = shown.width = pic.bg.width; tall = shown.height = pic.bg.height; }
	}
	if (!pic || now - held < 24) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0, v = dt * SPEED * (reduced ? 0.25 : 1);
	last = now;
	time = (time + v) % 62831.8;
	think += (/kin|ait/.test(state) ? dt : -dt) * 1.2; think = clamp(think, 0, 1);
	write = clamp(write + (state === 'writing' ? dt : -dt) * 0.6, 0, 1);
	wave = max(0, wave - dt);
	// Pages turn slowly, one after another while the AI thinks
	if (page < 1) page = min(1, page + v / 1.5);
	else if ((pageWait -= dt * (think > 0.3 ? PAGE_EVERY / 2 || 1 : 1)) <= 0 && !reduced && PAGE_EVERY > 0) { page = 0; pageWait = PAGE_EVERY * (0.6 + random() * 0.8); }
	// One window after another comes on while it writes, and they go back to rest slowly
	lit = clamp(lit + (state === 'writing' ? dt * 0.9 : -dt * 0.5), 0, 14);
	let i = 0;
	for (const l of pic.lights) l.level += (l.rest + (l.more ? l.more * write : (1 - l.rest) * smooth(0, 1, lit - i++)) - l.level) * min(1, dt * 3);
	draw(dt);
	if (oldFade > 0) {
		ctx.globalAlpha = oldFade = max(0, oldFade - dt * 1.6);
		ctx.drawImage(old.canvas, 0, 0, wide, tall);
		ctx.globalAlpha = 1;
	}
}

const PLACES = nums('M1752 1262L482 1262L1600 1196L1690 1180L1150 1236L560 1246L1800 1276');
let placeAt = 0;
self.onmessage = (e) => {
	const d = e.data, k = d.type;
	if (k === 'init') { shown = d.canvas; ctx = shown.getContext('2d'); requestAnimationFrame(frame); }
	if ('reducedMotion' in d) reduced = d.reducedMotion;
	if (d.width) { w = d.width; h = d.height; dpr = d.dpr || 1; }
	if (d.theme || d.colors) { theme = d.theme || d; gloom = theme.dark !== false; }
	// Anything that changes the picture paints it anew, in steps, while the old one stays
	if (k === 'resize' || /init|theme/.test(k)) job = paint();
	if (k === 'activity') {
		state = d.state;
		if (d.ended === 'done') {
			const i = placeAt++ % 7;
			wave = reduced ? 0 : 5;
			sprouts[i] = reduced ? 9 : 0;
		}
	}
};
