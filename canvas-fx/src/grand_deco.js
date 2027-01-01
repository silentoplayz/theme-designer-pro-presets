/**
 * Title: Grand Deco
 * Description: A travel poster from about 1930: stepped towers with sunray crowns, two leaping gazelles in gold, and a streamlined train on a viaduct. Searchlights sweep while the AI thinks; while it writes the windows light up floor by floor and the train goes by; when it is done the crowns gleam from the middle outward.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // speed of everything that moves (0-3)
const BEAMS        = 0.8;   // strength of the searchlights (0-1)
const SWEEP        = 15;    // how far the searchlights sweep while the AI thinks, in degrees (0-30)
const TRAIN_SPEED  = 1;     // how fast the train goes (0.3-3)
const TRAIN_EVERY  = 75;    // average seconds between trains while the AI rests; 0 for none (0-300)
const TOWERS       = 1;     // height of the towers (0.5-1.2)
const LIT_WINDOWS  = 0.3;   // share of the windows with light while nothing happens (0-1)
const FLOORS       = 3.5;   // floors that light up in a second while the AI writes (0.5-12)
const GLINT_EVERY  = 11;    // seconds between two glints over the gold; 0 for none (0-60)
const GRAIN        = 0.6;   // grain of the print (0-1)
const STARS        = 34;    // stars, in Dark only (0-80)
const AIRSHIP      = true;  // an airship that crosses the sky now and then
const TEXT_CALM    = 1;     // how much the picture softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take gold and red from the theme's accents
const COLOR_GOLD   = '#e9bd63';  // the gold when not following the theme
const COLOR_RED    = '#f0603a';  // the red when not following the theme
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

const { floor, round, max, min, abs, sin, cos, ceil, exp, sqrt, PI, hypot } = Math;
const RAYS = 6, BAND = 340, GLEAM = 3.6, FAR = 10, LONG = 5.6, REST = 1.1;

let canvas, ctx, w = 0, h = 0, dpr = 1, last = 0, held = 0, time = 0, reduced = false, theme = null, dark = true;
let back = null, city = null, lit = null, gold = null, veil = null, scratch = null, sg = null, ship = null, lamp = null;
let state = 'idle', sweep = 0, floors = 0, gleam = -1, glint = 2, train = REST, pace = 0, trainWait = 40, shipWait = 14, shipAt = -1;
let pal, tone, beamFill, bandFill, bodyFill, metal, vx = 0, vy = 0, R = 1, deck = 0, tall = 0, floorH = 13;
const crowns = [], beams = [];

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (c) => { const n = parseInt(String(c).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const css = (c, a = 1) => { const k = typeof c === 'string' ? rgb(c) : c; return `rgba(${round(k[0])},${round(k[1])},${round(k[2])},${a})`; };
const mix = (a, b, t) => { a = typeof a === 'string' ? rgb(a) : a; b = typeof b === 'string' ? rgb(b) : b; return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };
const seeded = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
// The hue of a theme color, as strong and as light as the print needs it
const vivid = (c, s, l) => { const a = max(...c), b = min(...c), k = a - b || 1; return c.map((v) => 255 * clamp(l + ((v - b) / k - 0.5) * s, 0, 1)); };

// Planes of a tower: lit face top and bottom, shaded face top and bottom, window slots
const DARK = {
	sky: ['#2f8480', '#031d23', '#0f4549'], glow: '#1a6468', moon: ['#fff3d2', '#e6b765'], haze: '#0f444a', far: ['#0d3c42', '#0a3238'], calm: ['#06201f', '#0a3034'], ink: '#021012',
	walls: [['#1d6566', '#124a50', '#0a3439', '#0e3f45', '#072a2e'], ['#3f9a92', '#12494d', '#06282c', '#0b363b', '#041d20'], ['#f2cb80', '#2c6158', '#072c2f', '#0a3337', '#06292b'], ['#62b5a6', '#0f4246', '#031a1d', '#082a2e', '#02171a']],
	stone: ['#4fa198', '#1c5f60', '#0a3337'], jamb: '#031a1d', window: '#ffdc8c', plaque: ['#04191b', '#0c3c40'], frieze: ['#04191b', '#07282a'], beam: '#b9f0d8', edge: '#fff0c4'
};
const LIGHT = {
	sky: ['#ffe2b4', '#7fc2e0', '#fdf6e4'], glow: '#e07a4c', moon: ['#ff9a70', '#ee6446'], haze: '#fbe3c6', far: ['#f3dcc4', '#faeeda'], calm: ['#f3f4ea', '#fdf0dc'], ink: '#123f47',
	walls: [['#fbe6c6', '#fbe9d0', '#a9cdd0', '#d6e2d6', '#8fbcc2'], ['#fff0cf', '#fbdcb6', '#e5906a', '#f3bd94', '#c96d4b'], ['#fff6df', '#fbe0b4', '#2b7f88', '#6fb0ae', '#1b626c'], ['#fbe2b4', '#f4c48f', '#c2492d', '#dd7c52', '#96341f']],
	stone: ['#fff1d2', '#f3cf9c', '#dfa071'], jamb: '#a9522f', window: '#ffd873', plaque: ['#12555f', '#2b838a'], frieze: ['#fdf0d6', '#f9dcb8'], beam: '#ffffff', edge: '#ffffff'
};

// Laid out from the window alone, so it is the same on every page. An open sidebar moves the text 130 px right
const sideOf = (x) => { const left = x < w / 2, k = left ? 516 : 594, m = w / 2 - k; return w < 1100 ? 0 : smooth(left ? 0 : -min(130, m * 0.4), min(130, m * 0.5), abs(x - w / 2) - k); };

function layer() {
	const c = new OffscreenCanvas(canvas.width, canvas.height), g = c.getContext('2d');
	g.scale(dpr, dpr);
	return [c, g];
}
const trace = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const shape = (g, p) => { g.beginPath(); trace(g, p); };
function fade(g, x0, y0, x1, y1, a, b, aa = 1, ba = 1) { return stops(g.createLinearGradient(x0, y0, x1, y1), [[0, a, aa], [1, b, ba]]); }

const over = (g, how) => { g.globalCompositeOperation = how; };
// Color stops from rows of place, color and strength
const stops = (g, l) => { for (const [s, c, a] of l) g.addColorStop(s, css(c, a)); return g; };

let C, L, G;  // the city, its lit windows, and everything of gold, while they are drawn
// A solid plane hides the windows and the gold behind it
function plane(p, fill) { shape(C, p); C.fillStyle = fill; C.fill(); for (const g of [L, G]) { over(g, 'destination-out'); shape(g, p); g.fill(); over(g, 'source-over'); } }
function goldLine(path, width) { for (const g of [C, G]) { g.strokeStyle = g.fillStyle = metal; g.lineWidth = width; g.beginPath(); path(g); g.stroke(); } }

// One ray of a crown in two facets; part 0 is the left facet, 1 the right one, 2 both
function ray(g, c, i, part, from) {
	const a = i * 0.236, u = sin(a), v = -cos(a), l = c.r * (0.5 + 0.86 * Math.pow(cos(a), 2.4)), r0 = c.r * from, m = l * 0.74, t = m * 0.088;
	g.moveTo(c.x + u * r0, c.y + v * r0);
	if (part !== 1) g.lineTo(c.x + u * m + v * t, c.y + v * m - u * t);
	g.lineTo(c.x + u * l, c.y + v * l);
	if (part !== 0) g.lineTo(c.x + u * m - v * t, c.y + v * m + u * t);
	g.closePath();
}

function crown(c) {
	const g = C, r = c.r;
	for (const k of [C, G]) { k.fillStyle = metal; shape(k, [c.x - r * 0.05, c.y - r, c.x, c.y - r * 2.05, c.x + r * 0.05, c.y - r]); k.fill(); }
	for (let part = 0; part < 2; part++) {
		const left = (part === 0) !== c.left;
		g.fillStyle = fade(g, c.x, c.y - r * 1.4, c.x, c.y, left ? tone.pale : tone.mid, left ? tone.gold : tone.deep);
		g.beginPath();
		for (let i = -RAYS; i <= RAYS; i++) ray(g, c, i, part, 0.2);
		g.fill();
	}
	G.beginPath(); G.fillStyle = '#fff';
	for (let i = -RAYS; i <= RAYS; i++) ray(G, c, i, 2, 0.5);
	G.fill();
	[[0.5, tone.deep], [0.46, pal.ink], [0.41, tone.gold], [0.37, pal.ink], [0.31, tone.pale], [0.27, tone.red]].forEach(([k, color]) => { g.beginPath(); g.arc(c.x, c.y, r * k, PI, 0); g.fillStyle = css(color); g.fill(); });
	c.fill = stops(ctx.createRadialGradient(c.x, c.y, r * 0.4, c.x, c.y, r * 4.2), [[0, tone.pale, 0.75], [1, tone.pale, 0]]);
	crowns.push(c);
}

// A tower seen from below over its corner: each step is two planes, and all level edges fall away from the corner
function tower(x, half, top, steps, k, look, crownR, seed, litLeft, U) {
	const rand = seeded(seed), wall = pal.walls[look], H = vy - top, foot = h;
	const slope = (y) => max(0, (vy - y) / (h * 1.9));
	if (crownR) crown({ x, y: top + crownR * 0.1, r: crownR, left: litLeft });
	for (let i = 0; i < steps; i++) {
		const v = steps > 1 ? i / (steps - 1) : 1, hw = half * (0.36 + 0.64 * Math.pow(v, 0.85)), y = top + H * (0.5 * Math.pow(v, 1.5) + (i ? 0.045 : 0)), s = slope(y);
		for (let face = 0; face < 2; face++) {
			const dir = face ? 1 : -1, wide = hw * (1 + k * dir), bright = (face === 0) === litLeft, e = x + dir * wide;
			plane([x, y, e, y + wide * s, e, foot, x, foot], fade(C, 0, y, 0, min(vy, y + H * 0.85), wall[bright ? 0 : 2], wall[bright ? 1 : 3]));
			// The airbrush: a soft shade from the far edge, or light along the corner
			C.fillStyle = bright ? fade(C, x, 0, e, 0, pal.walls[look][1], pal.walls[look][1], 0, 0.55) : fade(C, x, 0, e, 0, pal.ink, pal.walls[look][3], dark ? 0.5 : 0.16, 0.25);
			C.fill();
			// Slots with windows between the piers
			const bays = max(2, round(wide / ((look ? 21 : 17) * U))), cap = 25 * U;
			const warm = [], all = [];
			C.fillStyle = css(wall[4], bright ? 0.8 : 1);
			for (let b = 0; b < bays; b++) {
				const a0 = wide * (b + 0.3) / bays, a1 = wide * (b + 0.74) / bays, rise = (1 - abs((b + 0.5) / bays * 2 - 1)) * 16 * U, yy = y + cap + 14 * U - rise;
				shape(C, [x + dir * a0, yy + a0 * s + 4 * U, x + dir * (a0 + a1) / 2, yy + (a0 + a1) / 2 * s - 3 * U, x + dir * a1, yy + a1 * s + 4 * U, x + dir * a1, foot, x + dir * a0, foot]);
				C.fill();
				for (let f = yy + 9 * U; f < vy + 40 * U; f += floorH) {
					const q = slope(f), q2 = slope(f + floorH * 0.55), p = [x + dir * a0, f + a0 * q, x + dir * a1, f + a1 * q, x + dir * a1, f + floorH * 0.55 + a1 * q2, x + dir * a0, f + floorH * 0.55 + a0 * q2];
					(rand() < LIT_WINDOWS ? warm : all).push(p);
				}
			}
			for (const [g, l] of [[C, warm], [L, all]]) { g.fillStyle = css(pal.window, look ? 0.92 : 0.5); g.beginPath(); for (const p of l) trace(g, p); g.fill(); }
			// Gold along the parapet, and rim light on the lit side
			if (look) {
				for (let n = 0; n < (look > 1 ? 3 : 1); n++) goldLine((g) => { g.moveTo(x, y + (4 + n * 5) * U); g.lineTo(e, y + (4 + n * 5) * U + wide * s); }, (n ? 1.3 : 3) * U);
			}
			if (bright) { C.fillStyle = css(pal.edge, look ? 0.75 : 0.3); shape(C, [x, y, e, y + wide * s, e, y + wide * s + 1.6 * U, x, y + 2 * U]); C.fill(); C.fillRect(x - (face ? 0 : 1.6 * U), y, 1.6 * U, vy - y); }
		}
	}
}


// A leaping gazelle: limbs as rows of x, y and half a width, drawn as one smooth tapering shape each. The far ones first
const DEER = [
	[14, 50, 11, -4, 55, 7, -22, 54, 3.8, -42, 66, 2.3, -62, 71, 1.7, -70, 74, 2], [82, 44, 8, 104, 46, 4.6, 124, 38, 3, 142, 44, 2, 156, 51, 1.7, 162, 54, 2], [105, -20, 2.3, 102, -35, 2.1, 91, -49, 1.7, 75, -57, 1.1, 58, -57, 0.2],
	[5, 46, 3, -7, 38, 3, -12, 27, 0.3], [7, 52, 6, 18, 49, 13.5, 40, 42, 10, 64, 42, 14.5, 83, 31, 12, 93, 13, 7.4, 98, -3, 5.6, 102, -14, 6, 108, -14, 5.2, 117, -8, 3.5, 127, -3, 2.4, 130, -2, 1.4],
	[17, 53, 12.5, 2, 66, 8.4, -13, 71, 4.3, -31, 86, 2.5, -49, 95, 1.8, -56, 99, 2.1], [75, 49, 9, 94, 57, 5.4, 111, 54, 3.5, 106, 66, 2.3, 96, 77, 1.8, 90, 81, 2.2], [99, -14, 2, 90, -15, 3.8, 77, -21, 0.3], [101, -18, 2.5, 96, -32, 2.2, 83, -43, 1.8, 67, -48, 1.1, 51, -45, 0.2]];
function limb(p) {
	const up = [], dn = [], n = p.length / 3, at = (i, k) => p[clamp(i, 0, n - 1) * 3 + k];
	const q = (i, t, k) => { const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k); return b + t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d))) / 2; };
	for (let i = 0; i < n - 1; i++) for (let t = 0; t < 1; t += 0.125) {
		const x = q(i, t, 0), y = q(i, t, 1), dx = q(i, t + 0.02, 0) - x, dy = q(i, t + 0.02, 1) - y, m = max(0.1, q(i, t, 2)) / hypot(dx, dy);
		up.push(x + dy * m, y - dx * m); dn.unshift(x - dy * m, y + dx * m);
	}
	return up.concat(dn);
}
function gazelle(x, y, s) {
	for (const g of [C, G]) {
		g.save();
		g.transform(s, 0, 0, s, x, y);
		g.rotate(-0.13);
		g.lineJoin = 'round';
		const all = DEER.map(limb);
		if (g === C) { g.lineWidth = 6; g.strokeStyle = css(pal.plaque[0]); for (const p of all) { shape(g, p); g.stroke(); } }
		all.forEach((p, i) => {
			const f = g.createLinearGradient(40, -50, 64, 96), a = i < 3 ? 0.5 : 0;
			[tone.pale, tone.gold, tone.pale, tone.gold, tone.mid, tone.deep].forEach((c, k) => f.addColorStop([0, 0.3, 0.56, 0.66, 0.76, 1][k], css(mix(c, tone.deep, a))));
			shape(g, p); g.fillStyle = f; g.fill();
		});
		if (g === C) {
			g.strokeStyle = css(tone.deep, 0.8); g.lineWidth = 1.3; g.beginPath();
			for (const k of [0, 4, 8]) { g.moveTo(22 + k, 52 + k * 0.5); g.bezierCurveTo(44, 42 + k, 62, 54 + k * 0.4, 84 - k * 0.3, 38 + k * 0.3); g.quadraticCurveTo(94 - k * 0.2, 24, 97 - k * 0.3, 4 + k * 2); }
			g.stroke();
			g.fillStyle = css(pal.ink); g.beginPath(); g.arc(109, -14.5, 1.3, 0, 7); g.fill();
		}
		g.restore();
	}
}

// A place on the viaduct's side: how far away, and how high above the eye
const px = (z) => vx + R / z, py = (z, y) => vy - y / z;

function viaduct(U) {
	const bay = 0.3, near = 0.8, low = -h * 0.2, shift = 1.07;
	const wall = C.createConicGradient(-1.2, vx, vy), at = (y) => (1.2 - Math.atan(y / R)) / 6.2832;
	[[deck, 0], [deck * 0.8, 1], [deck * 0.3, 1], [-h * 0.05, 2]].forEach(([y, c]) => wall.addColorStop(at(y), css(pal.stone[c])));
	const open = (z, k) => {
		const a = z + bay * 0.14, b = z + bay * 0.86, p = [vx + R * k / a, py(a, low)];
		for (let i = 0; i <= 18; i++) { const t = PI * i / 18, zz = (a + b) / 2 - cos(t) * (b - a) / 2; p.push(vx + R * k / zz, py(zz, deck * (0.5 + 0.27 * sin(t)))); }
		p.push(vx + R * k / b, py(b, low));
		return p;
	};
	const holes = [];
	for (let z = near - bay; z < 16; z += bay) if (z + bay * 0.14 > 0.3) holes.push(z);
	// The depth of the arches
	for (const z of holes) for (const g of [C, L, G]) {
		g.save();
		g.beginPath(); trace(g, open(z, 1)); g.clip();
		g.beginPath(); g.rect(-9, -9, w * 9, h * 9); trace(g, open(z, shift));
		over(g, g === C ? 'source-over' : 'destination-out');
		g.fillStyle = css(pal.jamb); g.fill('evenodd');
		g.restore();
	}
	for (const g of [C, L, G]) {
		over(g, g === C ? 'source-over' : 'destination-out');
		g.beginPath(); trace(g, [px(0.5), py(0.5, deck), px(60), py(60, deck), px(60), py(60, low), px(0.5), py(0.5, low)]);
		for (const z of holes) trace(g, open(z, 1));
		g.fillStyle = wall; g.fill('evenodd');
		over(g, 'source-over');
	}
	for (const g of [C, G]) { g.fillStyle = metal; for (const [y, e] of [[1, 0.975], [0.945, 0.937], [0.905, 0.897]]) { shape(g, [px(0.7), py(0.7, deck * y), px(0.7), py(0.7, deck * e), px(40), py(40, deck * e), px(40), py(40, deck * y)]); g.fill(); } }
	goldLine((g) => { for (const z of holes) if (z < 2.4) { const p = open(z, 1); for (let i = 2; i < p.length - 2; i += 2) i === 2 ? g.moveTo(p[i], p[i + 1]) : g.lineTo(p[i], p[i + 1]); } }, 1.6 * U);
}

function fan(x, y, r, n) {
	plane([x - r, y, ...Array.from({ length: 19 }, (_, i) => [x - r * cos(PI * i / 18), y - r * sin(PI * i / 18)]).flat()], fade(C, 0, y - r, 0, y, pal.frieze[1], pal.frieze[0]));
	goldLine((g) => {
		for (const k of [0.97, 0.86, 0.38]) { g.moveTo(x - r * k, y); g.arc(x, y, r * k, PI, 0); }
		for (let i = 1; i < n; i++) { const a = PI * i / n; g.moveTo(x - cos(a) * r * 0.38, y - sin(a) * r * 0.38); g.lineTo(x - cos(a) * r * 0.86, y - sin(a) * r * 0.86); }
	}, max(1, r * 0.022));
}

function build() {
	if (!ctx || !w || !h) return;
	pal = dark ? DARK : LIGHT;
	const c = FOLLOW_THEME && theme && theme.colors, g0 = vivid(rgb(c ? c.accent : COLOR_GOLD), dark ? 0.56 : 0.6, dark ? 0.62 : 0.52), red = vivid(rgb(c ? c.accent2 : COLOR_RED), dark ? 0.78 : 0.68, dark ? 0.53 : 0.57);
	tone = { gold: g0, pale: mix(g0, '#fffbe6', dark ? 0.72 : 0.74), mid: mix(g0, dark ? '#4a2c10' : '#8a4a18', 0.36), deep: mix(g0, dark ? '#24200f' : '#6b3a14', 0.66), red };
	tone.inkCss = css(mix(pal.ink, tone.red, 0.08)); tone.winCss = css(dark ? '#ffe7a8' : '#fff3cf'); tone.gleamCss = css(dark ? '#fffbe8' : '#ffffff');
	const U = h / 1300, mL = max(0, w / 2 - 464), mR = max(0, w / 2 - 594), sL = clamp(mL / 800, 0.5 * U, U), sR = clamp(mR / 660, 0.46 * U, U);
	floorH = 13 * max(U, 0.7); crowns.length = 0;
	vx = w * 0.5; vy = h * 0.875; R = w - vx; deck = h * 0.19; tall = h * 0.155;
	if (w < 1100) { deck *= 0.7; tall *= 0.7; }
	const fy = min(h * 0.915, h - 100), rnd = seeded(77);

	// Sky: rings of airbrush around the moon, or the sun
	let g, B;
	[back, B] = layer();
	const mx = w - 455 * sR, my = h * 0.25, mr = 178 * sR, step = h * 0.15, rings = ceil(hypot(w, h) / step);
	const ramp = (t) => t < 0.5 ? mix(pal.sky[0], pal.sky[2], t * 2) : mix(pal.sky[2], pal.sky[1], t * 2 - 1);
	for (let i = rings; i >= 0; i--) {
		const r0 = mr + i * step - step * 0.3, r1 = r0 + step, t = Math.pow(min(1, i / (dark ? 9 : 13)), 0.72), a = ramp(t), b = ramp(min(1, t + (dark ? 0.34 : 0.3)));
		g = B.createRadialGradient(mx, my, max(0, r0), mx, my, r1);
		stops(g, [[0, a], [1, b]]);
		B.fillStyle = g; B.beginPath(); B.arc(mx, my, i === rings ? r1 * 2 : r1, 0, 7); B.fill();
	}
	over(B, dark ? 'source-over' : 'screen');
	B.fillStyle = fade(B, 0, h * 0.3, 0, vy, pal.glow, pal.glow, 0, dark ? 0.6 : 0.95); B.fillRect(0, 0, w, h);
	over(B, 'source-over');
	if (dark) for (let i = 0; i < STARS; i++) {
		const x = rnd() * w, y = Math.pow(rnd(), 1.4) * h * 0.5, r = (1.6 + rnd() * rnd() * 9) * U * (0.3 + 0.7 * sideOf(x));
		if (hypot(x - mx, y - my) < mr * 1.5) continue;
		B.fillStyle = css(tone.pale, 0.35 + 0.5 * sideOf(x)); B.beginPath();
		for (let k = 0; k < 8; k++) { const q = k & 1 ? r * 0.16 : r; B.lineTo(x + cos(k * PI / 4) * q, y + sin(k * PI / 4) * q); }
		B.fill();
	}
	B.fillStyle = fade(B, mx - mr * 0.6, my - mr, mx + mr * 0.4, my + mr, pal.moon[0], pal.moon[1]); B.beginPath(); B.arc(mx, my, mr, 0, 7); B.fill();
	// Far skyline over the whole width
	for (let n = 0; n < 2; n++) for (let x = -20; x < w + 20;) {
		const q = (34 + rnd() * 50) * U, hi = (n ? 60 : 110) * U * (0.5 + rnd()) * (0.7 + 0.6 * sideOf(x)), y = vy - hi;
		B.fillStyle = fade(B, 0, y, 0, vy, pal.far[n], pal.far[1]);
		for (let k = 0; k < 3; k++) B.fillRect(x + q * k * 0.17, y - k * q * 0.3, q * (1 - k * 0.34) + 0.6, h);
		x += q * (n ? 1 : 1.5);
	}
	B.fillStyle = fade(B, 0, vy - h * 0.14, 0, vy + h * 0.02, pal.haze, pal.haze, 0, 0.9); B.fillRect(0, 0, w, h);

	// Gold that looks like metal: dark and bright in turn along the picture
	[city, C] = layer(); [lit, L] = layer(); [gold, G] = layer();
	metal = C.createLinearGradient(0, 0, w, h * 0.35);
	const turns = max(3, round(w / 300));
	for (let i = 0; i < turns; i++) [tone.mid, tone.gold, tone.pale, tone.gold].forEach((k, j) => metal.addColorStop((i + [0, 0.34, 0.5, 0.62][j]) / turns, css(k)));
	metal.addColorStop(1, css(tone.mid));

	const T = (left, x, half, top, steps, k, look, cr, seed) => { const s = left ? sL : sR; tower(left ? x * s : w - x * s, half * s, vy - (vy - h * top) * TOWERS, steps, k, look, cr * s, seed, !left, s); };
	// Left side, from far to near, then the right side
	T(1, 715, 66, 0.5, 3, 0.2, 0, 0, 11);
	T(1, 90, 120, 0.2, 3, -0.2, 0, 0, 12);
	T(1, 560, 104, 0.33, 3, 0.15, 1, 62, 13);
	T(1, 310, 165, 0.235, 4, 0.1, 2, 128, 14);
	T(1, 60, 140, 0.5, 2, 0.1, 3, 0, 15);
	T(0, 610, 74, 0.47, 3, -0.2, 0, 0, 21);
	T(0, 20, 130, 0.18, 3, 0.1, 1, 0, 22);
	T(0, 400, 90, 0.4, 3, 0, 1, 58, 23);
	T(0, 205, 132, 0.25, 4, -0.1, 2, 108, 24);
	viaduct(sR);

	// The plaque with the gazelles
	const gx = 395 * sL, gr = 262 * sL, arcs = (k) => Array.from({ length: 41 }, (_, i) => [gx - gr * k * cos(PI * i / 40), fy - gr * k * sin(PI * i / 40)]).flat();
	plane(arcs(1.05), css(pal.ink));
	goldLine((k) => { for (const q of [1.03, 1.0, 0.975]) { k.moveTo(gx - gr * q, fy); k.arc(gx, fy, gr * q, PI, 0); } }, 2.2 * sL);
	plane(arcs(0.95), fade(C, 0, fy - gr, 0, fy, pal.plaque[1], pal.plaque[0]));
	for (const k of [C, G]) { k.beginPath(); k.fillStyle = fade(k, 0, fy - gr, 0, fy, tone.mid, tone.deep); for (let i = 0; i < 15; i++) { const a = PI * (i + 0.28) / 15, b = PI * (i + 0.72) / 15; k.moveTo(gx, fy); k.lineTo(gx - cos(a) * gr * 0.93, fy - sin(a) * gr * 0.93); k.lineTo(gx - cos(b) * gr * 0.93, fy - sin(b) * gr * 0.93); } k.globalAlpha = 0.55; k.fill(); k.globalAlpha = 1; }
	plane(arcs(0.6), css(pal.plaque[0]));
	plane(arcs(0.57), fade(C, 0, fy - gr * 0.57, 0, fy, tone.red, mix(tone.red, dark ? '#3a0f12' : '#9c2f1c', 0.55)));
	gazelle(gx - gr * 0.5, fy - gr * 0.66, gr * 0.0062);
	gazelle(gx - gr * 0.1, fy - gr * 0.84, gr * 0.0074);

	// The frieze along the lower edge: fans between fine lines
	plane([0, fy, w, fy, w, h, 0, h], css(pal.frieze[0]));
	const foot = h - 42, fr = foot - fy - 27 * U, half = ceil(w / 4 / fr);
	for (const q of [0.5, 0]) for (let i = -half - 1; i <= half; i++) fan(w / 2 + (i + q) * fr * 2, foot, fr, 9);
	goldLine((k) => { for (const q of [0, 5]) { k.moveTo(0, foot + q); k.lineTo(w, foot + q); } }, 1.6);
	plane([0, fy, w, fy, w, fy + 23 * U, 0, fy + 23 * U], css(pal.plaque[0]));
	goldLine((k) => { k.moveTo(0, fy); k.lineTo(w, fy); }, 4 * U);
	goldLine((k) => { for (const q of [8, 13, 18]) { k.moveTo(0, fy + q * U); k.lineTo(w, fy + q * U); } }, 1.4 * U);

	// Grain of the stone, on all that is printed
	if (GRAIN > 0) {
		const n = new OffscreenCanvas(256, 256), k = n.getContext('2d'), d = k.createImageData(256, 256);
		for (let i = 0; i < d.data.length; i += 4) { const v = rnd(), up = rnd() > 0.5; d.data[i] = d.data[i + 1] = up ? 255 : 0; d.data[i + 2] = up ? 225 : 20; d.data[i + 3] = v * v * v * (up ? 60 : dark ? 84 : 46) * GRAIN; }
		k.putImageData(d, 0, 0);
		for (const q of [B, C]) { q.setTransform(1, 0, 0, 1, 0, 0); over(q, 'source-atop'); q.fillStyle = q.createPattern(n, 'repeat'); q.fillRect(0, 0, canvas.width, canvas.height); }
	}

	// Behind the text the picture moves toward the tone of the sky there
	let V;
	[veil, V] = layer();
	V.fillStyle = fade(V, 0, 0, 0, vy, pal.calm[0], pal.calm[1]); V.fillRect(0, 0, w, h);
	const mask = V.createLinearGradient(0, 0, w, 0), most = (CALM_CHAT ? TEXT_CALM : 0) * (w < 1100 ? 0.85 : w < 1900 ? 0.8 : dark ? 0.42 : 0.6);
	for (let i = 0; i <= 64; i++) mask.addColorStop(i / 64, css('#000000', most * (1 - sideOf(i / 64 * w))));
	over(V, 'destination-in'); V.fillStyle = mask; V.fillRect(0, 0, w, h);
	if (w >= 1100) V.clearRect(0, fy - 2 * U, w, 25 * U);

	// What moves: searchlights, the glint, the train's paint, the airship
	beams.length = 0;
	const far = h * 1.25;
	beamFill = ctx.createLinearGradient(0, 0, 0, -far);
	stops(beamFill, [[0, 0.62], [0.35, 0.3], [1, 0]].map(([s, a]) => [s, pal.beam, a * BEAMS * (dark ? 1.1 : 0.9)]));
	for (const [x, a, s, l] of [[470 * sL, 0.5, 0.05, 1], [200 * sL, 0.16, 0.16, 0.8], [w - 300 * sR, -0.62, -0.05, 1], [w - 520 * sR, -0.18, 0.1, 0.75]]) beams.push({ x, a, s, l });
	scratch = new OffscreenCanvas(ceil(BAND * dpr), canvas.height); sg = scratch.getContext('2d');
	bandFill = sg.createLinearGradient(0, h, BAND * 0.52, h + BAND * 0.14);
	[[0, 0], [0.42, 0.25], [0.5, 1], [0.58, 0.25], [1, 0]].forEach(([s, a]) => bandFill.addColorStop(s, css(mix(tone.pale, '#ffffff', 0.5), a)));
	const at = (v) => (1.2 - Math.atan((deck + tall * v) / R)) / 6.2832;
	bodyFill = ctx.createConicGradient(-1.2, vx, vy);
	const shade = mix(tone.red, dark ? '#1c0a14' : '#7c2418', 0.66), shine = mix(tone.red, '#ffe2b4', 0.62);
	[[1, mix(tone.red, '#ffe2b4', 0.2)], [0.9, shine], [0.78, tone.red], [0.48, mix(tone.red, shade, 0.25)], [0.3, tone.red], [0.14, shade], [0, mix(shade, pal.ink, 0.6)]].forEach(([v, k]) => bodyFill.addColorStop(at(v), css(k)));
	lamp = new OffscreenCanvas(128, 128); g = lamp.getContext('2d');
	const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops(q, [[0, '#fff6d0'], [0.14, '#ffeeb4', 0.75], [0.4, '#ffdc8c', 0.2], [1, '#ffdc8c', 0]]); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
	drawShip(U);
}

function drawShip(U) {
	const s = max(0.7, U) * dpr;
	ship = new OffscreenCanvas(ceil(190 * s), ceil(70 * s));
	const g = ship.getContext('2d');
	g.scale(s, s);
	const f = g.createLinearGradient(0, 8, 0, 54), hull = dark ? ['#f2e2b4', '#6aa79c', '#0b3a40'] : ['#fffaf0', '#f2c9a0', '#c2603f'];
	hull.forEach((k, i) => f.addColorStop(i / 2, k)); g.fillStyle = f;
	shape(g, [150, 30, 178, 10, 186, 10, 180, 30, 186, 52, 178, 52]); g.fill();
	g.beginPath(); g.moveTo(4, 31); g.bezierCurveTo(14, 8, 70, 4, 100, 8); g.bezierCurveTo(140, 13, 160, 24, 176, 31); g.bezierCurveTo(160, 38, 140, 49, 100, 54); g.bezierCurveTo(70, 58, 14, 54, 4, 31); g.fill();
	g.fillStyle = css(pal.ink, 0.7); shape(g, [60, 55, 102, 54, 96, 62, 68, 62]); g.fill();
	g.strokeStyle = css(pal.ink, 0.3); g.lineWidth = 1; g.beginPath(); for (const y of [20, 31, 42]) { g.moveTo(y === 31 ? 4 : 16, y === 31 ? 31 : 31 + (y - 31) * 0.5); g.quadraticCurveTo(80, 31 + (y - 31) * 1.9, 172, 31); } g.stroke();
}

function size() {
	dpr = min(dpr, 2, max(1, sqrt(9e6 / max(1, w * h))));
	canvas.width = max(1, round(w * dpr)); canvas.height = max(1, round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	build();
}

// The train: flat bands that run to the vanishing point. `p` is how far away its nose is
const NOSE = [0.1, 0, 0.03, 0.06, 0.004, 0.16, 0, 0.27, 0.012, 0.38, 0.04, 0.5, 0.09, 0.63, 0.16, 0.75, 0.25, 0.86, 0.37, 0.95, 0.52, 1];
const CUT = 0.72;
// A level strip of its side, from a and b (below and above) to z
function strip(a, b, z, v0, v1) {
	const l = deck + tall * v0, u = deck + tall * v1;
	ctx.moveTo(px(a), py(a, l)); ctx.lineTo(px(b), py(b, u)); ctx.lineTo(px(z), py(z, u)); ctx.lineTo(px(z), py(z, l)); ctx.closePath();
}
function band(p, v0, v1, lead0, lead1) {
	strip(max(CUT, p + lead0), max(CUT, p + lead1), p + LONG, v0, v1);
}
function drawTrain(p) {
	if (p + LONG < CUT) return;
	const z = p + LONG;
	ctx.globalAlpha = smooth(FAR, FAR * 0.55, p);
	ctx.fillStyle = bodyFill;
	ctx.beginPath();
	for (let i = 0; i < NOSE.length; i += 2) { const q = max(CUT, p + NOSE[i]); ctx.lineTo(px(q), py(q, deck + tall * NOSE[i + 1])); }
	ctx.lineTo(px(z), py(z, deck + tall)); ctx.lineTo(px(z), py(z, deck)); ctx.fill();
	// Glass all along, windows, and three lines of gold
	ctx.fillStyle = tone.inkCss; ctx.beginPath(); band(p, 0.55, 0.77, 0.13, 0.22); ctx.fill();
	ctx.fillStyle = tone.winCss; ctx.beginPath();
	for (let q = p + 0.46, n = 0; q < z - 0.05; q += 0.085, n++) {
		if (n % 11 === 9 || q < CUT) continue;
		strip(q, q, q + 0.06, 0.58, 0.74);
	}
	ctx.fill();
	ctx.fillStyle = metal; ctx.beginPath();
	band(p, 0.41, 0.445, 0.03, 0.04); band(p, 0.35, 0.37, 0.06, 0.065); band(p, 0.3, 0.315, 0.1, 0.105); band(p, 0.1, 0.13, 0.02, 0.02);
	ctx.fill();
	// The joints between the cars
	ctx.fillStyle = tone.inkCss; ctx.beginPath();
	for (let q = p + 1.37; q < z; q += 0.935) if (q > CUT) strip(q, q, q + 0.01, 0, 0.985);
	ctx.fill();
	if (p > CUT) {
		const q = p + 0.035, r = tall / q, x = px(q), y = py(q, deck + tall * 0.27);
		ctx.globalAlpha *= dark ? 0.95 : 0.7;
		ctx.drawImage(lamp, x - r * 0.55, y - r * 0.55, r * 1.1, r * 1.1);
	}
	ctx.globalAlpha = 1;
}

function act(dt) {
	const writing = state === 'writing' && !reduced, thinking = !reduced && state !== 'idle' && !writing;
	sweep += ((thinking ? 1 : writing ? 0.3 : 0) - sweep) * (1 - exp(-dt * 0.7));
	const most = (vy + 40) / floorH;
	floors = clamp(floors + dt * (writing ? FLOORS : -FLOORS * 1.6), 0, most);
	// The train leaves while the AI writes, and comes to a stop in its place afterwards
	trainWait -= dt;
	if (trainWait < 0 && !reduced && TRAIN_EVERY > 0 && state === 'idle' && train === REST) { train -= 0.001; trainWait = TRAIN_EVERY * (0.7 + Math.random() * 0.6); }
	const go = writing || train < REST;
	const want = reduced ? 0 : go ? 0.42 : min(0.42, (train - REST) * 0.55 + 0.012);
	pace += (want - pace) * (1 - exp(-dt * (go ? 0.8 : 4)));
	if (reduced) train = REST;
	if (go || train > REST) {
		const was = train;
		train -= pace * dt * TRAIN_SPEED * SPEED;
		if (train < CUT - LONG) train = FAR;
		if (!writing && was > REST && train <= REST) { train = REST; pace = 0; }
	}
	if (gleam >= 0 && (gleam += dt) > GLEAM) gleam = -1;
	if (GLINT_EVERY > 0) { glint += dt * 190 * (w / 1800) * (reduced ? 0.4 : 1); if (glint > w + BAND + GLINT_EVERY * 100) glint = -BAND; }
	if (AIRSHIP && !reduced) {
		if (shipAt < 0) { if ((shipWait -= dt) < 0) shipAt = 0; } else if ((shipAt += dt * 11 / w) > 1) { shipAt = -1; shipWait = 60; }
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!city) return;
	if (state === 'idle' && gleam < 0 && train === REST && floors <= 0 && now - held < 40) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.3 : 1)) % 6283.2;
	act(dt);
	over(ctx, 'source-over'); ctx.globalAlpha = 1;
	ctx.drawImage(back, 0, 0, w, h);
	if (shipAt >= 0) { const s = max(0.7, h / 1300); ctx.drawImage(ship, w - shipAt * (w + 200 * s), h * 0.1 + sin(time * 0.2) * 4, 190 * s, 70 * s); }
	// Searchlights, with edges as sharp as cut paper
	if (BEAMS > 0) {
		ctx.fillStyle = beamFill;
		for (let i = 0; i < beams.length; i++) {
			const b = beams[i], a = b.a + sin(time * 0.11 + i * 1.9) * 0.035 + sweep * SWEEP / 57.3 * sin(time * (0.42 + i * 0.05) + i * 2.1), u = sin(a), v = cos(a), far = h * 1.25 * b.l;
			ctx.save();
			ctx.translate(b.x, vy);
			ctx.transform(v, u, -u, v, 0, 0);
			ctx.globalAlpha = (dark ? 0.62 : 0.7) + sweep * 0.3;
			ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-far * 0.075, -far); ctx.lineTo(far * 0.075, -far); ctx.lineTo(5, 0); ctx.fill();
			ctx.restore();
		}
		ctx.globalAlpha = 1;
	}
	if (gleam >= 0) for (const c of crowns) halo(c);
	ctx.drawImage(city, 0, 0, w, h);
	// Windows floor by floor, from the ground up
	if (floors > 0) {
		const y = max(0, vy + 40 - floor(floors) * floorH), Y = round(y * dpr), part = floors % 1;
		if (Y < canvas.height) ctx.drawImage(lit, 0, Y, canvas.width, canvas.height - Y, 0, Y / dpr, w, h - Y / dpr);
		const n = min(Y, round(floorH * dpr));
		if (n > 0) { ctx.globalAlpha = part; ctx.drawImage(lit, 0, Y - n, canvas.width, n, 0, (Y - n) / dpr, w, n / dpr); ctx.globalAlpha = 1; }
	}
	drawTrain(train);
	if (gleam >= 0) for (const c of crowns) for (let i = -RAYS; i <= RAYS; i++) {
		const t = gleam - abs(i) * 0.2, a = smooth(0, 0.35, t) * (1 - smooth(0.5, 1.5, t));
		if (a <= 0) continue;
		ctx.globalAlpha = a; ctx.fillStyle = tone.gleamCss; ctx.beginPath(); ray(ctx, c, i, 2, 0.5); ctx.fill();
	}
	// The glint: a slanted band of light, only where there is gold
	if (GLINT_EVERY > 0 && glint < w + BAND) {
		const x = round(glint * dpr) / dpr - BAND;
		sg.setTransform(1, 0, 0, 1, 0, 0);
		over(sg, 'copy');
		sg.drawImage(gold, -round(x * dpr), 0);
		over(sg, 'source-in');
		sg.setTransform(dpr, 0, 0, dpr, 0, 0);
		sg.fillStyle = bandFill; sg.fillRect(0, 0, BAND, h);
		ctx.globalAlpha = dark ? 0.85 : 0.9;
		ctx.drawImage(scratch, x, 0, scratch.width / dpr, h);
	}
	ctx.globalAlpha = 1;
	ctx.drawImage(veil, 0, 0, w, h);
}

// Long rays into the sky behind a crown, once, when the answer is done
function halo(c) {
	ctx.fillStyle = c.fill;
	for (let i = -RAYS; i <= RAYS; i++) {
		const t = gleam - abs(i) * 0.2, a = i * 0.236, l = c.r * 4.2;
		ctx.globalAlpha = smooth(0, 0.6, t) * (1 - smooth(0.6, 2, t));
		ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + sin(a - 0.05) * l, c.y - cos(a - 0.05) * l); ctx.lineTo(c.x + sin(a + 0.05) * l, c.y - cos(a + 0.05) * l); ctx.fill();
	}
	ctx.globalAlpha = 1;
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas; ctx = canvas.getContext('2d');
			w = d.width; h = d.height; dpr = d.dpr || 1;
			reduced = !!d.reducedMotion; theme = d.theme || null; dark = !theme || theme.dark !== false;
			size();
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = d.dpr || 1;
			if (ctx) size();
			break;
		case 'theme': theme = d; dark = d.dark !== false; build(); break;
		case 'motion': reduced = !!d.reducedMotion; break;
		case 'activity':
			state = d.state;
			if (d.state === 'idle' && d.ended === 'done' && !reduced) gleam = 0;
			break;
	}
};
