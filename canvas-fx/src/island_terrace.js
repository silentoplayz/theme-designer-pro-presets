/**
 * Title: Island Terrace
 * Description: A white village above the sea, in the morning or after sunset. Cat and windmill stir while the AI thinks, a boat comes in while it writes, the bell rings when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel, in px (3-8)
const SPEED        = 1;     // speed of everything that moves (0-3)
const VILLAGE      = 1;     // size of the village (0.6-1.3)
const HORIZON      = 0.47;  // where the sea meets the sky (0.35-0.6)
const GLITTER      = 170;   // glints on the water (0-400)
const STARS        = 130;   // stars, in Dark only (0-250)
const BIRDS_EVERY  = 50;    // seconds between gulls; 0 for none (0-300)
const TEXT_CALM    = 1;     // how much it softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // flowers and domes in the theme's accents
const FLOWERS      = '#e0207e';  // the bougainvillea
const DOMES        = '#1c5fd0';  // domes, doors and shutters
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

const WHITE = [255, 255, 255];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], FAR = 1e9;
const { sign, atan2, random, floor, round, ceil, max, min, abs, sin, cos, sqrt, hypot, pow, exp, PI } = Math;
// How depth shows: every step into the picture moves a point right and up
const KX = 0.34, KY = 0.4;
// Toward the sun, and toward the open sky for the softer shade
const SUN = [-0.6, 0.62, -0.5], OPEN = [0.5, 0.75, -0.45];
let canvas, ctx, w = 0, h = 0, dpr = 1, P = 4, W = 0, H = 0, S = 1, hor = 0, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, back = null, front = null, state = 'idle', ready = false;
let mill = [], millTurn = 0, millFast = 0, tail = 0, tailFast = 0, boatIn = 0, boatRest = 0, wave1 = 0, walk = 0, bell = 0, bellT = 9, dove = 99, rare = -1, rareWait = 18, petalOn = 0;
let lights = [], halo = null, boatPic = null, spots = {}, glints = new Float32Array(1600), glintCount = 0, lamps = [], bulbs = [], mirrors = [];

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a, b) => [a[0] * b[0] / 255, a[1] * b[1] / 255, a[2] * b[2] / 255];
// A color at dusk, with some lamp light on it
const dusk = (c, k) => mix(mul(c, [94, 106, 192]), mul(c, [255, 184, 108]), k);
const css = (c) => 'rgb(' + c.map(round).join(',') + ')';
const list = (s) => s.split(' ').map((c) => rgb('#' + c));
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const pick = (ramp, t, x, y) => ramp[clamp(floor(t + grain(x, y)), 0, ramp.length - 1)];

// Skies and seas from far to near light; the white of the walls from shade to sun; what dusk and a lamp make of white
const SKY_L = list('2c8ae0 469fe8 69b5ef 92ccf5 b8e0f9 d5eefb e8f6fb f5faf4 fdf8e9'), SEA_L = list('1049a2 1460b6 187ac5 2198cf 3fb6d6 74d0df a8e4ea cdf0f2 e3f8f6 f3fcf6');
const SKY_D = list('0a0f36 0f184a 162360 223076 393c89 5b4992 8d588f c86c7c f29263 ffbe74'), SEA_D = list('081034 0c1946 11265c 183872 27498a 4b5596 8c6490 dd8670 ffb878');
const WALL = list('5577bd 7594d2 98b3e4 b9cdf0 d8e0f2 f3e8dc fff3e0 fffcf4'), DUSK = list('10164a 18215c 232f72 323f88 46509c 6263ae 8878ba b08fc0'), AMBER = list('6a4484 a8566c dd7c4c fba64c ffcb74 ffebae');
const ROCK = list('6a5488 92688e bb8288 dda588 f2c9a0'), LEAF = list('173f45 22634a 3f8a4c 7fb455 c3d873');
let BLUE, PINK;

const room = () => w / 2 - 594;
// 1 beside the text, 0 behind it, from the window alone, so the picture is the same on every page
const side = (px) => smooth(-40, max(110, room() * 0.17), abs(px - w / 2) - (w < 1100 ? 9999 : px < w / 2 ? 520 : 594));

const near = (x) => side(x * P);

function plane(W, H) {
	const c = new OffscreenCanvas(max(1, W), max(1, H)), g = c.getContext('2d');
	return { c, g, img: g.createImageData(c.width, c.height), W: c.width, H: c.height };
}
function put(p, x, y, c, a) {
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const i = (y * p.W + x) * 4, d = p.img.data;
	d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a;
}
const done = (p) => { p.g.putImageData(p.img, 0, 0); return p.c; };

// Behind the text everything moves toward one quiet tone: darker in Dark, lighter in Light
function calmDown(p, k0) {
	const d = p.img.data, cap = dark ? 70 : 222, to = dark ? [6, 9, 34] : [255, 255, 250], quiet = dark ? [18, 26, 66] : [240, 249, 249];
	for (let x = 0; x < p.W; x++) {
		if (side(x * P - 100) * side(x * P + 100) >= 1) continue;
		for (let y = 0; y < p.H; y++) {
			const i = (y * p.W + x) * 4;
			if (!d[i + 3]) continue;
			const k = floor((CALM_CHAT ? TEXT_CALM : 0) * (1 - side(x * P + (field(x / 30, y / 3, 55) - 0.5) * (k0 > 0.4 ? 40 : 130))) * 12 + grain(x, y)) / 12;
			const l = (max(d[i], d[i + 1], d[i + 2]) + min(d[i], d[i + 1], d[i + 2])) / 2;
			const t = (dark ? (l > cap ? 1 - cap / l : 0) : l < cap ? (cap - l) / (254 - l) : 0) * k;
			for (let c = 0; c < 3; c++) { d[i + c] += (to[c] - d[i + c]) * t; d[i + c] += (quiet[c] - d[i + c]) * k * k0; }
		}
	}
}

/* ── The village: boxes, domes and round towers, lit by rays ── */
let solids = [], hn = [0, 0, 0], hk = 0, hh = null;
// A box by the lower left corner of its front on the picture. o: holes [x, y, half width, height, arch, depth, kind], v: round roof
function box(x, y, wide, tall, d, deep, holes, o) {
	const s = { t: 0, m: 1, x0: x - KX * d, y0: y - KY * d, d0: d, holes, ...o };
	s.x1 = s.x0 + wide; s.y1 = s.y0 + tall; s.d1 = d + deep; s.r = wide / 2;
	if (s.v) s.y1 += s.r * s.v;
	s.y0 -= s.down || 0;
	if (s.holes) s.holes = s.holes.map((q) => [s.x0 + q[0], y - KY * d + q[1], q[2], q[3], q[4] || 0, q[5] || 2, q[6] === undefined ? 1 : q[6]]);
	solids.push(s);
}
function ball(x, y, r, d, m = 1) { solids.push({ t: 1, cx: x - KX * d, cy: y - KY * d, cd: d, r, m, x0: x - KX * d - r * 1.3, x1: x - KX * d + r * 1.3, y0: y - KY * d - r * 1.3, y1: y - KY * d + r * 1.3, d0: d - r, d1: d + r }); }
function tower(x, y, r0, r1, tall, d, m = 1) { const X = x - KX * d, Y = y - KY * d; solids.push({ t: 2, cx: X, cd: d, ra: r0, rb: r1, m, x0: X - r0 * 1.3, x1: X + r0 * 1.3, y0: Y, y1: Y + tall, d0: d - r0, d1: d + r0 }); }

const inHole = (q, x, y) => {
	const u = abs(x - q[0]), v = y - q[1];
	if (u >= q[2] || v < 0 || v >= q[3]) return false;
	const up = v - (q[3] - q[2]);
	return !q[4] || up <= 0 || u * u + up * up < q[2] * q[2];
};
// Is this point of a box's bounds solid? If not because of a hole, hh says which
function solid(s, x, y, d) {
	if (s.v) { const u = (x - (s.x0 + s.x1) / 2) / s.r, yy = s.y1 - s.r * s.v; if (y > yy && u * u + pow((y - yy) / (s.r * s.v), 2) > 1) return false; }
	if (s.holes) for (const q of s.holes) if (d < s.d0 + q[5] && inHole(q, x, y)) { hh = q; return false; }
	return true;
}
// Where the ray from (x,y,d) meets the solid: the distance, with its normal in hn and what it is in hk
function meet(s, x, y, d, a, b, c, full) {
	let t0 = 0.02, t1 = FAR, ax = -1, k;
	if (full) t0 = -FAR;
	for (let i = 0; i < 3; i++) {
		const o = i === 0 ? x : i === 1 ? y : d, v = i === 0 ? a : i === 1 ? b : c, lo = i === 0 ? s.x0 : i === 1 ? s.y0 : s.d0, hi = i === 0 ? s.x1 : i === 1 ? s.y1 : s.d1;
		let p = (lo - o) / v, q = (hi - o) / v;
		if (p > q) { k = p; p = q; q = k; }
		if (p > t0) { t0 = p; ax = i; }
		if (q < t1) t1 = q;
		if (t0 > t1) return FAR;
	}
	hk = s.m;
	if (s.t === 0) {
		hn[0] = ax === 0 ? -sign(a) : 0; hn[1] = ax === 1 ? -sign(b) : 0; hn[2] = ax === 2 ? -sign(c) : 0;
		if (!s.holes && !s.v) return t0;
		hh = null;
		let t = t0 + 0.01;
		if (solid(s, x + a * t, y + b * t, d + c * t)) return t0;
		for (; t < t1; t += 0.35) {
			const X = x + a * t, Y = y + b * t, D = d + c * t, was = hh;
			if (!solid(s, X, Y, D)) continue;
			hn[0] = hn[1] = hn[2] = 0;
			if (was) {
				const up = Y - (was[1] + was[3] - was[2]);
				if (D >= s.d0 + was[5] - 0.4) { hn[2] = -1; hk = 20 + was[6]; hh = was; } else if (Y < was[1] + 0.5) hn[1] = 1;
				else if (was[4] && up > 0) { hn[0] = (was[0] - X) / was[2]; hn[1] = -up / was[2]; } else if (abs(X - was[0]) > was[2] - 0.6) hn[0] = X > was[0] ? -1 : 1; else hn[1] = -1;
			} else { hn[0] = (X - (s.x0 + s.x1) / 2) / s.r; hn[1] = sqrt(max(0, 1 - hn[0] * hn[0])); }
			return t;
		}
		return FAR;
	}
	const D = d - s.cd, X = x - s.cx + KX * D;
	a += KX * c;
	let A, B, C, slope = 0, rr;
	if (s.t === 1) {
		const Y = (y - s.cy + KY * D), bb = b + KY * c;
		A = a * a + bb * bb + c * c; B = X * a + Y * bb + D * c; C = X * X + Y * Y + D * D - s.r * s.r;
	} else {
		slope = (s.rb - s.ra) / (s.y1 - s.y0); rr = s.ra + slope * (y - s.y0);
		A = a * a + c * c - slope * slope * b * b; B = X * a + D * c - slope * b * rr; C = X * X + D * D - rr * rr;
	}
	const q = B * B - A * C;
	if (q < 0) return FAR;
	let t = (-B - sqrt(q)) / A, Y = y + b * t;
	if (Y < s.y0 || Y > s.y1 || t < t0 - 0.5) {
		if (s.t === 2 && ax === 1 && hypot(X + a * t0, D + c * t0) < (b < 0 ? s.rb : s.ra)) { hn[0] = hn[2] = 0; hn[1] = -sign(b); return t0; }
		return FAR;
	}
	if (full === undefined && t < 0.02) return FAR;
	hn[0] = (X + a * t) / s.r; hn[1] = s.t === 1 ? (Y - s.cy + KY * (D + c * t)) / s.r : -slope; hn[2] = (D + c * t) / s.r;
	if (s.t === 2) { k = s.ra + slope * (Y - s.y0); hn[0] = (X + a * t) / k; hn[2] = (D + c * t) / k; }
	// Leaves have ragged edges
	if (s.m === 4 || s.m === 5) {
		const rim = abs(hn[0] * a + hn[1] * (b + KY * c) + hn[2] * c) / sqrt(a * a + pow(b + KY * c, 2) + c * c);
		if (hash(floor((X + a * t) / 2 + 40), floor((Y + KY * (D + c * t)) / 2) + s.cd) < (rim < 0.5 ? 0.6 : 0.05)) return FAR;
	}
	return t;
}
// Something outside the picture that only throws its shadow
const ghost = (f) => { const n = solids.length; f(); solids.slice(n).forEach((s) => { s.g = 1; }); };
function blocked(x, y, d, v, far, me) {
	for (const s of solids) {
		if (s === me && s.t) continue;
		if (meet(s, x, y, d, v[0], v[1], v[2]) < far) return true;
	}
	return false;
}

// What the eye sees of a solid at a pixel: how deep, and the point in space
let sx = 0, sy = 0;
const look = (s, X, Y, ox) => {
	const a = (X + 0.5 - ox) / S, b = (H - Y - 0.5) / S, t = meet(s, a, b, 0, -KX, -KY, 1, true);
	sx = a - KX * t; sy = b - KY * t;
	return t;
};
// How much of a lamp of size z at a, b, c arrives here
const lampLight = (a, b, c, z, px, py, pd, s, soft, off) => {
	a -= px; b -= py; c -= pd;
	const r = hypot(a, b, c), f = ((a * hn[0] + b * hn[1] + c * hn[2]) / r * (1 - soft) + soft) / (1 + pow(r / z, 2)) * 1.35 * smooth(z * 4, z * 2, r) - 0.03;
	return f > 0.02 && !blocked(px, py, pd, [a / r, b / r, c / r], r - off, s.t ? s : null) ? f : 0;
};

// The village on a plane. ox: where its x = 0 sits on the picture
function shine(p, ox, x0, x1) {
	const n = (x1 - x0) * H, near = new Float32Array(n).fill(FAR), who = new Int16Array(n).fill(-1), ww = x1 - x0;
	const at = (X, Y) => (Y * ww + X - x0);
	solids.forEach((s, i) => {
		if (s.g) return;
		const a = max(x0, floor(ox + (s.x0 + KX * s.d0) * S) - 1), b = min(x1 - 1, ceil(ox + (s.x1 + KX * s.d1) * S) + 1);
		const c = max(0, floor(H - (s.y1 + KY * s.d1) * S) - 1), e = min(H - 1, ceil(H - (s.y0 + KY * s.d0) * S) + 1);
		for (let Y = c; Y <= e; Y++) for (let X = a; X <= b; X++) {
			const t = look(s, X, Y, ox);
			if (t < near[at(X, Y)]) { near[at(X, Y)] = t; who[at(X, Y)] = i; }
		}
	});
	for (let Y = 0; Y < H; Y++) for (let X = x0; X < x1; X++) {
		const j = at(X, Y);
		if (who[j] < 0) continue;
		const s = solids[who[j]], t = look(s, X, Y, ox);
		const x = sx, y = sy, nx = hn[0], ny = hn[1], nz = hn[2], kind = hk, hole = hh;
		const px = x + nx * 0.3, py = y + ny * 0.3, pd = t + nz * 0.3, g = grain(X, Y), leafy = kind === 4 || kind === 5;
		const u = hole ? x - hole[0] : 0, v = hole ? y - hole[1] : 0;
		// What it is made of
		let c = s.c || WHITE, ramp = null, tone, glow = 0;
		if (kind === 2) ramp = BLUE; else if (kind === 4) ramp = field(X / 4.5 + 90, Y / 3.5, 87) + hash(X >> 1, Y >> 1) * 0.3 > 0.86 ? LEAF : PINK; else if (kind === 5) ramp = LEAF; else if (kind === 6) c = [150, 104, 84]; else if (kind === 7) c = [200, 158, 104];
		if (kind === 1 && ny > 0.9 && s.top) {
			// Flagstones with white painted joints
			const row = floor(t / 7), q = x / 9 + hash(row, 5) * 3 + row * 0.5, f = q - floor(q), fd = t / 7 - row;
			c = f < 0.13 || fd < 0.2 ? [255, 252, 244] : mix([176, 186, 204], [214, 206, 204], hash(floor(q), row));
		}
		if (kind === 1 && nz < -0.9 && s.holes) for (const q of s.holes) if (q[6] === 1 || q[6] === 5) {
			// Shutters beside the windows, a sill below
			const a = abs(x - q[0]) - q[2], b = y - q[1];
			if (a > 0 && a < 4 && b >= 0 && b < q[3]) { ramp = BLUE; if (a > 1 && a < 3 && (b * 0.5) % 1 < 0.4) glow = -1.2; }
			if (b < 0 && b > -1.6 && a < 1) glow = 1;
		}
		if (kind === 1 && s.c && ny < 0.5 && y > s.y1 - 2.2 && !s.v) c = WHITE;
		if (kind === 20) { ramp = BLUE; if (abs(u % 3) < 0.7) glow = -1; }
		const pane = kind === 21 || kind === 25, lit = kind === 21 || kind === 22;
		if (pane && (abs(u) < 0.6 || abs(v - hole[3] * 0.5) < 0.6 || abs(u) > hole[2] - 1 || v > hole[3] - 1 || v < 1)) { hk = 1; ramp = BLUE; } else if (pane || kind === 22) {
			let q = dark ? (lit ? pick(AMBER, 3.4 + v / hole[3] * 1.4 - abs(u) / hole[2] * 1.6, X, Y) : DUSK[1]) : kind === 22 ? pick(WALL, 0.2 + v / hole[3], X, Y) : pick(BLUE, v > hole[3] * 0.6 ? 2.6 : 0.4, X, Y);
			if (!dark && kind === 22) q = mix(q, [60, 60, 130], 0.45);
			put(p, X, Y, q);
			continue;
		}
		const sunny = nx * SUN[0] + ny * SUN[1] + nz * SUN[2];
		const open = blocked(px, py, pd, OPEN, 60, s.t ? s : null) ? 0 : 1, rough = leafy ? (hash(floor((X + (Y >> 1)) / 3), Y >> 1) * 0.6 + hash(X, Y) * 0.4 - 0.5) : (field(x / 9, y / 5, 31) - 0.5);
		// A dark line where one thing stands before another
		let edge = 0;
		for (let k = 0; k < 4; k++) { const a = X + (k === 0) - (k === 1), b = Y + (k === 2) - (k === 3); if (a >= x0 && a < x1 && b >= 0 && b < H && near[at(a, b)] < t - 7) edge = 1; }
		if (dark) {
			tone = 2.1 + ny * 1.9 + nx * 1.1 + open * 0.9 + rough * (leafy ? 3 : 0.5) - edge + glow * 0.6 + (ny > 0.9 ? 0.3 : 0);
			let warm = 0;
			for (const q of lamps) {
				hn[0] = nx; hn[1] = ny; hn[2] = nz;
				warm += lampLight(...q, px, py, pd, s, leafy ? 0.5 : 0.15, 1);
			}
			const base = ramp ? mix(ramp[min(4, ramp.length - 1)], WHITE, 0.12) : c;
			let out = mul(base, pick(DUSK, tone, X, Y));
			if (leafy) out = mul(pick(ramp, tone * 0.9 - 0.4, X, Y), [150, 124, 214]); else if (kind === 2) {
				// Domes hold the last light of the sky along their rim
				out = mul(pick(ramp, 1.2 - nx * 1.3 + ny * 1.1 - edge, X, Y), [128, 136, 222]);
				if (nz > -0.42 && ny > 0) out = mix(out, [206, 122, 150], floor((nz + 0.42) * 3 + g) ? 0.6 : 0);
			} else if (ramp) out = mix(out, mul(ramp[2], [70, 96, 190]), 0.4);
			const k = floor(min(1, warm * (1 + rough * 0.25)) * 6 + g * 0.9);
			if (k > 0) out = mix(out, mul(base, AMBER[min(5, k - 1)]), k > 1 ? 0.94 : 0.55);
			put(p, X, Y, out);
			continue;
		}
		const sun = sunny > 0.02 && !blocked(px, py, pd, SUN, FAR, s.t ? s : null);
		if (ramp) {
			tone = (sun ? 2 + sunny * 2.6 : 0.5 + open * 0.8 + ny * 0.5) + rough * (leafy ? 2.6 : 0.5) + glow - edge * 0.5;
			if (kind === 2 && sun) tone += pow(max(0, sunny), 16) * 3.2 - 0.5;
			put(p, X, Y, pick(ramp, tone, X, Y));
			continue;
		}
		// White: warm in the sun, blue in the shade, with light from the ground below
		const low = smooth(26, 0, y - s.y0);
		tone = sun ? 4.9 + sunny * 2.8 + rough * 0.7 + glow - edge * 1.3 : 0.9 + open * 1.15 + ny * 0.5 - nx * 0.15 + low * 0.7 + rough * 0.6 - edge * 0.8 + glow;
		let q = pick(WALL, tone, X, Y);
		if (c[0] + c[1] + c[2] < 760) q = mul(c, mix(q, WHITE, 0.1));
		if (kind === 6 || kind === 7) q = mix(q, mul(c, [235, 190, 190]), hash(floor(x * 1.3), floor(y / 4)) * 0.4);
		put(p, X, Y, q);
	}
	// The light of each lantern on the wall, kept apart so it can grow and fade
	if (dark) for (const q of lights.filter((q) => q.o === ox)) {
		const R = 44, a = floor(q.X - R * S), b = floor(q.Y - R * S), z = ceil(R * 2 * S), pp = plane(z, z);
		for (let Y = b; Y < b + z; Y++) for (let X = a; X < a + z; X++) {
			if (X < x0 || X >= x1 || Y < 0 || Y >= H || who[at(X, Y)] < 0) continue;
			const s = solids[who[at(X, Y)]], t = look(s, X, Y, ox);
			const face = lampLight(q.x, q.y, q.d, 16, sx + hn[0] * 0.3, sy + hn[1] * 0.3, t + hn[2] * 0.3, s, 0.2, 2.5);
			const k = floor(min(1, face) * 6 + grain(X, Y));
			if (k > 0) put(pp, X - a, Y - b, mul(s.m === 4 ? PINK[3] : s.m === 2 ? BLUE[4] : WHITE, AMBER[min(5, k)]), min(235, 60 + k * 40));
		}
		q.pic = done(pp); q.px = a; q.py = b;
	}
}

// Small things are lists of boxes: x, y up from the ground, width, height, color letter
const INK = {};
list('fffcf4 bcc8e2 ecbe6e c45c3a 963e34 ffd62e eca818 96e2e2 d63642 422e4a 261e3a 3e8a4c 225c42 7e4e3e ffe296').forEach((c, i) => { INK['wgstTyYcrdklLna'[i]] = c; });
function prop(p, x, y, text, warm, flip) {
	for (const part of text.split(' ')) {
		const q = part.split(','), a = +q[0], b = +q[1], wide = +q[2], tall = +q[3];
		let c = INK[q[4]];
		if (dark && q[4] !== 'a') c = dusk(c, warm);
		for (let i = 0; i < wide; i++) for (let j = 0; j < tall; j++) put(p, round(x + (flip ? -a - i : a + i)), round(y - b - j), c);
	}
}
const CHAIR = '0,0,2,24,b 1,23,1,2,B 8,0,2,11,b 2,20,5,2,b 2,15,5,2,b 0,10,11,2,s 2,4,6,1,B 7,10,4,1,Y', TABLE = '2,0,2,15,n 19,0,2,15,n 0,15,23,2,w 0,11,23,4,w 1,12,3,2,b 7,12,3,2,b 13,12,3,2,b 21,11,2,4,g 6,17,4,5,c 7,22,2,3,c 6,17,4,2,r 6,25,4,1,w 13,17,8,1,b 14,18,2,2,y 16,18,3,3,y 19,18,2,1,Y 18,18,1,2,Y';
const POT = '1,0,6,1,T 0,1,8,4,t 0,5,8,1,T 6,1,2,4,T 1,6,6,2,L 0,7,3,3,l 4,8,4,3,l 2,10,3,2,L 0,10,2,2,m 3,12,2,2,m 6,11,2,2,m 7,8,1,1,m', POT2 = '1,0,5,5,b 0,4,7,2,B 3,6,1,9,L 1,8,2,6,l 4,9,2,6,l 0,12,1,3,l 6,12,1,3,l 2,14,3,3,L';
const CAT = '...k....k|...kk..kk|...kkkkkk|..kkekkek|..kkkkkkk|...kkkkk|....kkkkk|....kkkkkkk|...rkkkkkkkk|...rkkkkkkkkk|...rkkkkkkkkkk|...rkkkkkkkkkkk|...rk.kkkkkkkkk|...rk.kkkkkkkkk|...rk.kkkkkkkkk|..rkk.kkkkkkkk';

// Where a point of the village is on the picture
const X_ = (o, x) => round(o + x * S), Y_ = (y) => round(H - y * S);

function village() {
	const fr = plane(W, H), R = W, wide = min(174, max(60, room() / P / S + 2)), phone = w < 1100, rose = [255, 214, 200], sand = [255, 232, 186];
	const light = (o, x, y, d) => lights.push({ o, x: x - KX * d, y: y - KY * d, d, X: X_(o, x), Y: Y_(y), a: 0 }), lamp = (x, y, d, r) => lamps.push([x - KX * d, y - KY * d, d, r]);
	lights = []; bulbs = []; spots = {}; mirrors = [];

	// ── Left: the windmill on the ridge and the houses down to the harbor
	if (!phone) {
		solids = []; lamps = [];
		const lw = (w / 2 - 520) / P / S, big = lw > 150, k = big ? 0 : max(-60, lw - 185);
		rocks(fr, 0, (x) => 192 - 14 * smooth(60, 110 + k, x) - 190 * smooth(100 + k, 160 + k, x), 156 + k);
		tower(52, 184, 29, 29, 7, 150);
		tower(52, 190, 21, 16, 52, 150);
		tower(52, 241, 19, 1, 20, 150, 7);
		box(-20, 148, 54, 30, 112, 30, [[32, 9, 3.5, 10], [46, 0, 4, 17, 1, 2, 0]]);
		ball(20, 184, 14, 128, 2); tower(20, 180, 14.6, 14.6, 4, 128); ball(20, 199, 2, 128);
		if (big) box(92, 152, 36, 17, 112, 34, [[18, 0, 5, 18, 1, 2, 0], [7.5, 9, 2.5, 7, 1, 2, 1], [28.5, 9, 2.5, 7, 1, 2, 1], [18, 23, 2.5, 5, 1, 2, 2]], { v: 0.9 });
		if (big) box(129, 140, 24, 24, 104, 24, [[12, 9, 3.5, 9]], { c: rose });
		box(-20, 90, 64, 50, 70, 40, [[32, 21, 4.5, 14], [52, 21, 4.5, 14, 0, 2, 5]]);
		box(44, 96, 52, 42, 74, 36, [[9, 12, 6, 21, 1, 9, 2], [25, 12, 6, 21, 1, 9, 2], [41, 12, 6, 21, 1, 9, 2]]);
		box(43, 138, 54, 2.5, 73, 38);
		if (big) box(102, 96, 44, 34, 72, 30, [[10, 12, 4, 12], [30, 0, 5, 21, 1, 2, 0]], { c: sand });
		box(-20, 34, 78, 46, 32, 38, [[38, 0, 7, 28, 1, 3, 0], [62, 15, 4.5, 14]], { top: 1 });
		for (let i = 0; i < 9; i++) box(59 + i * 5, 34, 5.2, 46 - i * 5, 44, 15);
		if (big) box(100, 34, 44, 40, 34, 34, [[12, 14, 4.5, 13], [33, 0, 6.5, 24, 1, 2, 0]]);
		if (big) { tower(128, 81, 18.5, 18.5, 5, 51); ball(128, 86, 18, 51, 2); tower(128, 102, 3, 3, 5, 51); ball(128, 107, 3, 51, 2); }
		ghost(() => { ball(-50, 46, 21, -40); tower(-50, 0, 21, 21, 46, -40); });
		// In front: a terrace with a wall, and the quay
		box(-20, -20, 106, 50, 0, 30, [[38, 20, 8, 22, 1, 9, 2], [66, 20, 8, 22, 1, 9, 2], [92, 20, 5, 15]], { top: 1 });
		box(-20, 30, 106, 7, 0, 3);
		if (big) box(86, -20, 88, 32, -2, 26, 0, { top: 1, c: [226, 214, 206] });
		ball(88, 42, 9, 6, 4); ball(95, 34, 8, 2, 4); ball(99, 25, 6, -1, 4); ball(80, 41, 7, 5, 5); ball(92, 47, 6, 9, 5); ball(103, 17, 5, -3, 4);
		for (const q of [[18, 62, 20, 9], [36, 132, 66, 8], [76, 50, 28, 8], [110, 170, 106, 8], [133, 64, 28, 9], [122, 116, 66, 8], [53, 117, 79, 7], [69, 117, 79, 7], [85, 117, 79, 7], [26, 168, 106, 7], [18, 8, 5, 7], [46, 8, 5, 7], [128, 36, 6, 10]]) if (big || q[0] < 90) lamp(...q);
		[14, 42, 70].forEach((x) => light(0, x, 42, 1));
		shine(fr, 0, 0, min(W, ceil(215 * S)));
		fixtures(fr, 0);
		if (lw > 125) spots.sea = [X_(0, min(150, lw - 35)), Y_(32)];
		spots.mill = [X_(0, 47), Y_(232)];
		spots.line = [X_(0, 3), Y_(112), round(40 * S)];
		[[6, 37, POT], [28, 37, POT2], [56, 37, POT], [65, 80, POT], [112, 17, POT2]].forEach(([x, y, t]) => (big || x < 99) && prop(fr, X_(0, x), Y_(y), t, 0.3));
		if (big) prop(fr, X_(0, 146), Y_(17), POT, 0.4);
		if (big) {
			prop(fr, X_(0, 128), Y_(18), '0,0,1,20,d -1,20,3,1,d -1,21,3,3,a -1,24,3,1,d', 0);
			
			bulbs.push([X_(0, 128), Y_(41), 1.2]);
			mirrors.push([X_(0, 164), Y_(78), 12], [X_(0, 172), Y_(64), 16], [X_(0, 182), Y_(48), 20]);
		}
	}

	// ── Right: the church, the pergola and the terrace
	solids = []; lamps = [];
	
	const L = -wide;
	if (wide > 104) tower(-100, 148, 5.5, 1, 52, 150, 5); if (wide > 117) tower(-113, 146, 4.5, 1, 38, 146, 5);
	// The church with its dome, and the bell tower
	box(-94, 150, 70, 28, 118, 64, [[14, 9, 3.5, 11, 1, 2, 1], [56, 9, 3.5, 11, 1, 2, 1]]);
	box(-96, 177, 74, 2.5, 117, 66);
	tower(-52, 189, 28, 28, 10, 146); ball(-52, 199, 27, 146, 2); tower(-52, 224, 4, 4, 7, 146); ball(-52, 231, 4, 146, 2); ball(-52, 236, 1.3, 146, 7);
	box(-30, 144, 27, 76, 100, 11, [[13.5, 42, 8, 27, 1, 99, 9], [13.5, 8, 4, 15, 1, 3, 0]], { v: 0.75 });
	box(-32, 179, 31, 3, 98, 15); box(-32, 217, 31, 2.5, 98, 15);
	if (wide > 130) {
		box(-138, 138, 38, 24, 122, 30, [[11, 7, 3.5, 10], [27, 7, 3.5, 10, 0, 2, 5]], { c: sand });
		box(-164, 88, 46, 24, 92, 34, [[23, 0, 6.5, 26, 1, 2, 0], [8.5, 11, 3, 9, 1, 2, 1], [37.5, 11, 3, 9, 1, 2, 1]], { down: 6, v: 0.9, c: rose });
	}
	// The house behind the terrace
	const e = max(-118, L - 8);
	box(e, 88, 160, 54, 88, 60, [[-101 - e, 15, 5, 17], [-76 - e, 0, 8, 32, 1, 3, 0], [-18 - e, 32, 4.5, 13]], { down: 6 });
	box(e - 1, 142, 162, 3, 87, 4);
	for (let i = 0; i < 11; i++) box(-50 + i * 5, 84, 60, 4.6 * (i + 1), 76, 12);
	// The terrace itself and its front wall
	box(L, -20, wide + 40, 72, 0, 88, [[wide - 118, 20, 10, 36, 1, 9, 2], [wide - 88, 20, 10, 36, 1, 9, 2], [wide - 52, 30, 5, 16], [wide - 24, 20, 8, 32, 1, 3, 0]].filter((q) => q[0] > 14), { top: 1 });
	box(L, 52, wide + 40, 8, 0, 4); box(L, 52, 4, 8, 0, 88);
	// The pergola, its flowers, and those that fall over the wall
	const pd = 34, py = 52 + KY * pd;
	for (const x of [-116, -60]) if (x > L) box(x, py, 3, 42, pd, 3, 0, { m: 6 });
	for (let i = 0; i < 9; i++) if (i * 8.2 - 122 > L) box(-122 + i * 8.2, py + 42, 2, 2, pd - 5, 60, 0, { m: 6 });
	box(max(L, -124), py + 40, -50 - max(L, -124), 2.5, pd, 3, 0, { m: 6 });
	[[-112, 113, 11, 36], [-99, 120, 13, 46], [-84, 121, 14, 48], [-69, 119, 13, 44], [-58, 113, 12, 36], [-92, 110, 9, 31], [-74, 110, 9, 31, 5], [-105, 127, 9, 56, 5], [-90, 133, 11, 62], [-72, 133, 12, 64], [-57, 126, 12, 54], [-46, 118, 11, 60], [-50, 104, 9, 40], [-51, 92, 7, 38], [-64, 104, 7, 33, 5], [-49, 82, 5, 36, 5], [-118, 106, 7, 32], [-120, 97, 5, 32], [-40, 131, 8, 70, 5], [-61, 138, 8, 74, 5]].forEach(([x, y, r, d, m = 4]) => x > L - 6 && ball(x, y, r, d, m));
	[[-9, 62, 10, 4, 4], [1, 66, 12, 8, 4], [-15, 54, 8, 1, 4], [-5, 50, 9, -1, 4], [3, 42, 10, -2, 4], [-10, 41, 6, -2, 5], [-20, 60, 5, 3, 5], [-4, 32, 6, -2, 4]].forEach(([x, y, r, d, m]) => ball(x, y, r, d, m));
	ghost(() => { ball(-174, 52, 22, -40); tower(-174, 0, 22, 22, 52, -40); });
	for (const q of [[-76, 118, 82, 11], [-90, 96, 40, 21], [-18, 168, 94, 9], [-18, 122, 82, 7], [-16, 198, 105, 7], [-80, 161, 112, 7], [-38, 161, 112, 7], [-141, 112, 84, 9], [-127, 149, 116, 6], [-118, 20, 5, 11], [-88, 20, 5, 11], [-24, 34, -4, 10]]) lamp(...q);
	[-164, -140, -102, -76, -33].forEach((x) => x > L + 4 && light(R, x, 66, 2));
	shine(fr, R, max(0, floor(R - max(wide + 4, 132) * S)), W);
	fixtures(fr, R);
	const at = (x, y, t, a = 0.3) => x > L + 8 && prop(fr, X_(R, x), Y_(y), t, a);
	if (wide > 130) {
		// Their shade on the floor, then the table with the lemons and its chairs
		const fx = X_(R, -101), fy = Y_(66);
		prop(fr, fx, fy, CHAIR, 0.5); prop(fr, fx + 10, fy + 1, TABLE, 0.75); prop(fr, fx + 43, fy, CHAIR, 0.5, 1);
	}
	at(-158, 71, POT2); at(-148, 69, POT); at(-132, 82, POT); at(-128, 60.5, POT); at(-22, 140, POT); at(-112, 146, POT, 0.1); at(-98, 146, POT2, 0.1);
	spots.cat = [X_(R, -57), Y_(60)]; spots.bell = [X_(R, -14), Y_(208)];
	CAT.split('|').forEach((l, y) => [...l].forEach((m, x) => m !== '.' && put(fr, spots.cat[0] - 7 + x, spots.cat[1] - 15 + y, m === 'e' ? [255, 206, 84] : m === 'r' ? (dark ? [214, 128, 88] : [112, 88, 128]) : dark ? [14, 12, 36] : [40, 30, 58])));
	// Strings of little lamps over the terrace
	const wire = dark ? [34, 30, 74] : [120, 116, 150], string = (o, a, b, c, d, sag) => { for (let i = 0, n = round(abs(c - a) * S / 2); i <= n; i++) { const k = i / n, x = X_(o, a + (c - a) * k), y = Y_(b + (d - b) * k - sag * 4 * k * (1 - k)); put(fr, x, y, wire); put(fr, x + 1, y, wire); if (i % 4 === 2) { put(fr, x, y + 1, dark ? [255, 222, 140] : [255, 236, 170]); put(fr, x, y + 2, dark ? [255, 236, 180] : [250, 196, 96]); if (dark) bulbs.push([x, y + 1, 0.4]); } } };
	if (wide > 130) { string(R, -170, 112, -122, 110, 9); prop(fr, X_(R, -171), Y_(60), '0,0,1,' + round(53 * S) + ',d', 0.4); }
	string(R, -52, 112, 4, 128, 10);
	for (const q of lights) if (near(q.X) > 0.3) prop(fr, q.X - 2, q.Y + round(5 * S), '0,0,5,1,d 0,1,1,4,d 4,1,1,4,d 1,1,3,4,' + (dark ? 'a' : 'c') + ' 0,5,5,1,d 1,6,3,1,d 2,7,1,1,d', 0.5);
	calmDown(fr, dark ? 0.45 : 0.5);
	front = done(fr);
}

// A small lamp on the wall wherever one shines
const fixtures = (p, o) => lamps.forEach((q) => { if ((q[3] === 8 || q[3] === 9) && p.img.data[(Y_(q[1] + KY * q[2]) * W + X_(o, q[0] + KX * q[2])) * 4 + 3]) prop(p, X_(o, q[0] + KX * q[2]) - 1, Y_(q[1] + KY * q[2]) + 2, '0,0,3,3,' + (dark ? 'a' : 'y') + ' -1,3,5,1,d 1,4,1,1,d', 0); });

// The bare rock behind the houses, up to a ridge line
function rocks(p, o, ridge, end) {
	for (let X = max(0, floor(min(o, o + end * S))); X < min(W, o + max(0, end * S)); X++) {
		const x = (X - o) / S, top = Y_(ridge(x) + (wave(x / 7, 3) - 0.5) * 12 + (wave(x / 2.5, 4) - 0.5) * 5);
		for (let Y = top; Y < H; Y++) {
			const y = (H - Y) / S, q = wave(x / 6 + y / 40, 8) * 2.4 + field(x / 5, y / 3, 12) * 2 + (Y - top < 2 ? 1.5 : 0) + hash(floor(x / 3), floor(y / 7)) * 0.9 - 0.9;
			const green = field(x / 8, y / 5, 77) > 0.68;
			const c = pick(green ? LEAF : ROCK, q - (green ? 0.8 : 0), X, Y);
			put(p, X, Y, dark ? dusk(c, 0) : c);
		}
	}
}

function seaAndSky() {
	const p = plane(W, H), sky = dark ? SKY_D : SKY_L, sea = dark ? SEA_D : SEA_L, sunX = W * 0.315;
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const off = w < 1100 ? -999 : abs(x * P - w / 2) - (x < W / 2 ? 520 : 594), out = smooth(-30, max(270, room() * 1.05), off + 30 - y / hor * 60), near = smooth(-70, 180, off + (field(x / 34, y / 2.5, 88) - 0.5) * 120), warm = exp(-pow((x - sunX) / (W * 0.17), 2)) + 0.75 * exp(-pow((x - W * 0.74) / (W * 0.12), 2));
		if (y < hor) {
			const v = y / hor;
			let t;
			if (dark) t = pow(v, 2.1) * 4.2 + pow(v, 6) * (1.5 + warm * 4);
			else {
				t = 0.2 + v * 3.9 + (1 - out) * 4.6;
			}
			if (dark) { const a = field(x / 40, y / 2.6, 320) * smooth(0.5, 0.75, v) * smooth(1.02, 0.9, v); if (a > 0.6) t += 1; }
			put(p, x, y, pick(sky, t, x, y));
		} else {
			const v = (y - hor) / max(1, H - hor), swell = field(x / (7 + v * 22), (y - hor) / (1 + v * 2.2), 600) - 0.5, t = dark
				? 0.7 + swell * 1.9 + pow(1 - v, 7) * (2.2 + warm * 3.4) + pow(1 - v, 2) * 1.2 
				: 0.5 + v * 3 + swell * 1.7 + (1 - near) * 6.6 + smooth(0.06, 0, v) * 0.9;
			put(p, x, y, pick(sea, t, x, y));
		}
	}
	if (dark) for (let i = 0; i < STARS; i++) {
		const x = floor(hash(i, 1) * W), y = floor(pow(hash(i, 2), 1.4) * hor * 0.72), b = hash(i, 3), c = mix(SKY_D[3], [236, 236, 255], 0.25 + b * 0.7);
		put(p, x, y, c);
		if (b > 0.9) for (let k = 0; k < 4; k++) put(p, x + (k % 2) * (k - 2), y + ((k + 1) % 2) * (k - 1), mix(c, SKY_D[1], 0.6));
	}
	// Clouds of fair weather: heaps of round puffs on a flat foot, warm in the sun and blue below
	if (!dark) [[0.262, 0.66, 1], [0.02, 0.5, 1.25], [0.79, 0.52, 1.2], [0.975, 0.3, 0.9]].forEach(([cx, cy, z], i) => {
		if (side(cx * w) < 0.9) return;
		for (let y = -24; y < 1; y++) for (let x = -46; x < 46; x++) {
			let best = -9, lit = 0;
			for (let k = 0; k < 8; k++) { const r = (8 + hash(i, k) * 9) * (1.05 - abs(k - 3.5) / 5.5), dx = x / z - (k - 3.5) * 9 - hash(k, i) * 5, dy = y / z + r * 0.45, q = r - hypot(dx, dy); if (q > best) { best = q; lit = (-dx * 0.5 - dy * 0.9) / r; } }
			if (best > 0) put(p, round(cx * W + x), round(cy * hor + y), pick(list('9cc4f0 bcd8f6 dbe9fa f6f6fa fffaf0'), 2.3 + lit * 2.1 + y / 16 + 0.6, x + 64, y + 64));
		}
	});
	// Islands far out, three ranks of them
	for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) {
		const q = x / S + 2000, tall = (pow(max(0, wave(q / [90, 62, 44][k], 40 + k) - [0.3, 0.46, 0.56][k]), 0.8) * [34, 30, 26][k] + (wave(q / 9, 50 + k) - 0.5) * 2.4) * S;
		for (let y = 0; y < tall; y++) {
			const a = y / tall + (wave(x / 4, 61) - 0.5) * 0.8;
			const c = dark ? [62 - k * 17, 58 - k * 12, 132 - k * 19] : mix([168 - k * 28, 200 - k * 29, 234 - k * 15], [238, 214, 214], a > 0.45 && grain(x, hor - y) < 0.55 ? 0.4 : 0);
			put(p, x, hor - 1 - y, c);
		}
	}
	calmDown(p, dark ? 0.2 : 0);
	back = done(p);
}

// The windmill's sails: eight arms with cloth, in the steps of an eighth of a turn
function sails() {
	const r = 38 * S, z = ceil(r) * 2 + 5, m = (z - 1) / 2;
	mill = [];
	for (let f = 0; f < 10; f++) {
		const p = plane(z, z);
		for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) {
			const dx = x - m, dy = y - m, q = hypot(dx, dy);
			const a = (atan2(dy, dx) / (PI / 4) - f / 10 + 16) % 1, arc = a * PI / 4 * q;
			if (q > r + 0.6) continue;
			let c = null;
			if (q > r * 0.2 && q < r * 0.97 && arc < (q - r * 0.14) * 0.4) { const t = arc / max(1, q * 0.33); c = dark ? pick(DUSK, 6.4 - t * 2.6, x, y) : pick(WALL, 7.2 - t * 3.4, x, y); if (q > r * 0.9) c = dark ? [120, 70, 120] : BLUE[3]; }
			if (min(a, 1 - a) * PI / 4 * q < 0.62 || q < 2.6) c = dark ? [40, 30, 70] : [122, 80, 76];
			if (c) put(p, x, y, c);
		}
		mill.push(done(p));
	}
}

// A wooden fishing boat
function boat(look) {
	const p = plane(30, 27), q = (look ? 'e8f4f4 d8343f f4c33c' : '1f9fc8 fff6e6 e2483c'), [body, band, rail] = list(q);
	const lit = (c) => dark ? dusk(c, 0.16) : c;
	for (let x = 0; x < 28; x++) {
		const u = (x - 14) / 14, top = round(19 - 5 * pow(abs(u), 2.4) - max(0, -u)), low = round(25 - 6 * pow(abs(u), 5));
		for (let y = top; y <= low; y++) put(p, x + 1, y, lit(y === top ? rail : y < top + 2 ? band : y > 23 ? [150, 46, 60] : mix(body, [30, 50, 130], u > 0.1 ? 0.3 : 0)));
	}
	const r = (x, y, a, b, c) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) put(p, x + i, y + j, lit(c)); };
	r(15, 12, 7, 7, [255, 250, 240]); r(20, 12, 2, 7, [176, 192, 228]); r(14, 10, 9, 2, BLUE[2]); r(10, 1, 1, 18, [122, 80, 66]);
	for (let i = 1; i < 9; i++) { r(10 - i, 1 + i * 1.5 | 0, 1, 1, [150, 120, 120]); r(11, 2 + i, 1 + i * 0.6 | 0, 1, look ? [255, 236, 200] : [244, 128, 84]); }
	for (let i = 0; i < 6; i++) put(p, 16 + i % 3, 14 + (i > 2), dark ? [255, 222, 140] : [70, 130, 190]);
	if (dark) put(p, 10, 0, [255, 240, 190]);
	return done(p);
}

function build() {
	if (!ctx || !w || !h) return;
	P = PIXEL; W = ceil(w / P); H = ceil(h / P);
	S = H / 325 * VILLAGE * (w < 1100 ? min(0.8, w / 620 + 0.1) : room() < 400 ? 0.92 : 1);
	hor = round(H - S / VILLAGE * 325 * (1 - HORIZON));
	const c = FOLLOW_THEME && theme && theme.colors, pure = (q, k) => { const a = max(...q), b = min(...q); return q.map((v) => 255 * clamp((v - b) / (a - b || 1) * (1 - k) + k, 0, 1)); };
	const bl = rgb(DOMES), pk = pure(rgb(c ? c.accent2 : FLOWERS), 0.1), ac = c && !dark ? pure(rgb(c.accent), 0.06) : bl, b = mix(ac, bl, 0.5);
	BLUE = [mix(b, [14, 16, 92], 0.72), mix(b, [14, 20, 110], 0.42), b, mix(b, [70, 170, 255], 0.38), mix(b, [140, 210, 255], 0.66), [226, 244, 255]];
	PINK = [mix(pk, [70, 6, 96], 0.72), mix(pk, [110, 8, 110], 0.45), mix(pk, [190, 10, 110], 0.3), pk, mix(pk, [255, 150, 205], 0.5), mix(pk, [255, 214, 232], 0.75)];
	INK.b = BLUE[2]; INK.B = BLUE[1]; INK.m = PINK[3];
	seaAndSky();
	village();
	sails();
	boatPic = [boat(0), boat(1)];
	birds = wings();
	// A soft glow in steps, for lamps
	const z = 31, p = plane(z, z);
	for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) { const a = floor(pow(max(0, 1 - hypot(x - 15, y - 15) / 15.5), 1.7) * 8 + grain(x, y)) / 8; if (a > 0) put(p, x, y, [255, 170, 84], a * 190); }
	halo = done(p);
	// Glints: more of them where the water is open beside the text
	glintCount = 0;
	for (let i = 0; i < 1600 && glintCount < GLITTER; i++) {
		const x = hash(i, 71) * W, v = pow(hash(i, 72), 1.3), y = hor + 2 + v * (H - hor - 4);
		if (near(x) < 0.25 && hash(i, 73) > 0.12) continue;
		const k = glintCount++ * 4; glints[k] = floor(x); glints[k + 1] = floor(y); glints[k + 2] = 1 + floor(v * 4 * hash(i, 74) + hash(i, 75) * 2); glints[k + 3] = near(x) * 0.9 + 0.06;
	}
	tones = dark ? { glint: css(SEA_D[5]), gold: '#ffc27a', cat: '#0e0c24' } : { glint: '#f4feff', gold: '#86d4e6', cat: '#281e3a' };
	tones.petal = [css(PINK[3]), css(PINK[4]), css(PINK[2])];
	const cloth = [[88, 200, 204], BLUE[3], [255, 206, 84], PINK[3], [240, 112, 84]];
	tones.cloth = cloth.map((q) => css(dark ? dusk(q, 0.22) : q));
	ready = true;
}
let tones = {};

function size(d) {
	w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

const ink = (c) => { ctx.fillStyle = c; }, fade = (a) => ctx.globalAlpha = a, blend = (m) => { ctx.globalCompositeOperation = m; };
const dot = (x, y, a, b) => { const s = P * dpr; ctx.fillRect(round(x) * s, round(y) * s, a * s, b * s); };
const pic = (c, x, y) => { const s = P * dpr; ctx.drawImage(c, round(x) * s, round(y) * s, c.width * s, c.height * s); };

function drawSea(dt) {
	// Glints that come and go
	for (let i = 0; i < glintCount; i++) {
		const k = i * 4, a = sin(time * (0.5 + (i % 7) * 0.09) + i * 2.4);
		if (a < 0.35) continue;
		fade(glints[k + 3] * (a > 0.7 ? 1 : 0.5));
		ink(dark && i % 9 === 0 ? tones.gold : tones.glint);
		dot(glints[k] + sin(time * 0.2 + i) * 2, glints[k + 1], glints[k + 2] + (a > 0.8 ? 1 : 0), 1);
	}
	// Sailing boats far out, and a slow ferry that is only seen beside the text
	for (let i = 0; i < 2; i++) {
		const x = (w / 2 + (i ? 660 : -592)) / P + sin(time * 0.02 + i * 2) * 5, n = [10, 14][i] * S, y = hor + [6, 15][i] * S;
		const a = near(x);
		if (a < 0.05) continue;
		fade(a);
		for (let r = 0; r < n; r++) {
			ink(dark ? '#c9a0c0' : '#ffffff'); dot(x, y - n - 1 + r, r * 0.52 + 1 | 0, 1);
			ink(dark ? '#5a5aa6' : '#b4cdf0'); if (r > n * 0.2) dot(x - 1 - (r * 0.34 | 0), y - n - 1 + r, r * 0.34 + 0.6 | 0, 1);
		}
		ink(dark ? '#141a48' : '#24509c'); dot(x - n * 0.38, y, n * 0.9 + 1 | 0, 1);
	}
	const fx = (time * 1.1 + W * 0.66) % (W * 1.2) - W * 0.1, fa = near(fx) * near(fx + 24);
	if (fa > 0.03) {
		fade(fa);
		ink(dark ? '#5d63ae' : '#ffffff'); dot(fx, hor - 2, 25, 3); dot(fx + 3, hor - 5, 17, 3); dot(fx + 6, hor - 7, 10, 2);
		ink(dark ? '#262c70' : '#2456ae'); dot(fx + 1, hor + 1, 23, 2); ink(dark ? '#a24a70' : '#e2483c'); dot(fx + 8, hor - 10, 3, 3);
		ink(dark ? '#ffdc94' : '#7f9fd0'); for (let i = 0; i < 8; i++) dot(fx + 3 + i * 2, hor - 4, 1, 1);
	}
}

function drawHarbor() {
	if (!spots.sea) return;
	const [sx, sy] = spots.sea;
	if (dark) {
		// Lamps mirrored in the harbor
		for (const m of mirrors) for (let r = 0; r < m[2]; r += 1) {
			fade(0.75 * (1 - r / m[2])); ink(r < 4 ? '#ffd68c' : '#f0965a');
			const a = sin(time * 1.3 + r * 1.9 + m[0]); if (a > -0.5) dot(m[0] + sin(time + r * 0.9) * 1.5 - 1, m[1] + r, 2 + (a > 0.5 ? 2 : 0), 1);
		}
	}
	const b = sin(time * 0.9) > 0.3 ? 1 : 0;
	fade(1);
	if (mirrors[0] && fade(near(X_(0, 168))) > 0.3) pic(boatPic[1], X_(0, 156), Y_(70) - 20 + b);
	// The one that comes in, with the wake behind it
	if (boatIn > 0.005) {
		const e = 1 - pow(1 - boatIn, 1.7), x = sx + (1 - e) * 72 * S, y = sy - (1 - e) * 9 * S - 22 + (sin(time * 1.1 + 2) > 0 ? 1 : 0), a = smooth(0, 0.12, boatIn), go = state === 'writing' ? smooth(1, 0.8, boatIn) : 0;
		wave1 += (go - wave1) * 0.04;
		ink(tones.gold);
		for (let i = 0; i < 46; i++) {
			const q = x + 28 + i * 1.7, k = (1 - i / 46) * wave1 * a; if (k < 0.03) continue;
			fade(k * (sin(time * 3 + i * 1.7) > -0.3 ? 0.95 : 0.4) * max(0.3, near(q)));
			dot(q, y + 23 + i * 0.06, 2 + (i & 1), 1); dot(q, y + 23 - i * 0.26, 2, 1);
		}
		fade(a * max(0.25, near(x + 14)));
		pic(boatPic[0], x, y);
	}
}

function drawLine() {
	if (!spots.line) return;
	const [x, y, len] = spots.line, n = 5;
	fade(1);
	ink(dark ? '#3a3c80' : '#8c90b8');
	for (let i = 0; i < len; i++) dot(x + i, y + round(3 * 4 * (i / len) * (1 - i / len)), 1, 1);
	for (let k = 0; k < n; k++) {
		const wd = [8, 6, 5, 7, 6][k] * max(0.7, S) | 0, tall = [11, 8, 12, 10, 7][k] * max(0.7, S) | 0, a = x + 2 + round(k * (len - 8) / n), m = (k + 0.5) / n, y0 = y + 1 + round(12 * m * (1 - m));
		for (let r = 0; r < tall; r++) {
			const o = round(sin(time * 1.3 + k * 1.1 - r * 0.22) * r * 0.16 + r * 0.05);
			ink(tones.cloth[k]); dot(a + o, y0 + r, wd, 1);
			ink('#1c2c7e50'); dot(a + o + wd - 2, y0 + r, 2, 1);
		}
	}
}

function drawVillage(dt) {
	fade(1);
	if (spots.mill) {
		const f = floor(millTurn * 10) % 10, c = mill[f];
		pic(c, spots.mill[0] - (c.width - 1) / 2, spots.mill[1] - (c.width - 1) / 2);
	}
	// The bell
	const [bx, by] = spots.bell, sw = bell * sin(bellT * 4.2), calm = max(0.12, near(bx)), bh = max(5, round(10 * S));
	fade(calm);
	for (let r = -3; r < bh; r++) {
		const k = r / bh, half = r < 0 ? 0 : r < 2 ? 1 : round((1.6 + k * k * 3.4) * S + 0.3), o = round(sw * (r + 3) * 0.62);
		ink(dark ? '#8a5436' : '#a8702c'); dot(bx - half + o, by + r, half * 2 + 1, 1);
		if (half) { ink(dark ? '#ffc86e' : '#ffd766'); dot(bx - half + o + 1, by + r, max(1, half - 1), 1); }
	}
	ink(dark ? '#5a3040' : '#6a4030'); dot(bx + round(sw * (bh + 5) * 0.75), by + bh, 1, 2);
	// The cat's tail hangs over the wall
	const [cx, cy] = spots.cat;
	fade(max(0.06, near(cx)));
	ink(tones.cat);
	for (let i = 0; i < 17; i++) {
		const k = i / 16, lift = smooth(0.45, 1, k);
		dot(cx + 7 + sin(k * 1.9) * 2 + sin(tail - k * 2.6) * 4.5 * k + lift * 4, cy - 1 + i * 0.9 - lift * lift * 5, 2, 2);
	}
}

function drawLights(dt) {
	const n = lights.length, writing = state === 'writing' && !reduced;
	if (!dark) return;
	for (let i = 0; i < n; i++) {
		const q = lights[i];
		// One after the other along the wall, then the round begins again
		const want = writing ? 0.12 + 1.1 * pow(max(0, cos((walk - i) / 4 * 2 * PI)), 3) : bellT < 6 ? 0.9 : 0.4;
		q.a += (want - q.a) * min(1, dt * 2.2);
		const a = clamp(q.a, 0, 1) * max(0.18, near(q.X));
		fade(a); if (q.pic) pic(q.pic, q.px, q.py);
		blend('lighter'); fade(a * 0.9); pic(halo, q.X - 15, q.Y - 16); blend('source-over');
	}
	blend('lighter');
	const s = P * dpr;
	for (let i = 0; i < bulbs.length; i++) {
		const b = bulbs[i], z = 31 * b[2];
		fade((0.62 + 0.14 * sin(time * 0.7 + i * 1.3)) * max(0.1, near(b[0])));
		ctx.drawImage(halo, round(b[0] - z / 2 + 0.5) * s, round(b[1] - z / 2 + 0.5) * s, round(z) * s, round(z) * s);
	}
	blend('source-over');
}

function drawPetals() {
	if (dark || petalOn < 0.02) return;
	// They leave the flowers and go along the terrace, and along the wall at the left
	for (let i = 0; i < 26; i++) {
		const q = (time * 0.055 * (0.8 + hash(i, 5) * 0.5) + hash(i, 6)) % 1, left = spots.sea && i % 3 === 0;
		const x = left ? X_(0, 100 - q * 105) : X_(W, 4 - q * 176), y = Y_((left ? 50 : 84) + 26 * (1 - q) * hash(i, 7) - q * 26 + sin(time * 1.1 + i * 2.1) * 5);
		fade(petalOn * smooth(0, 0.06, q) * smooth(1, 0.9, q) * near(x));
		ink(tones.petal[i % 3]);
		dot(x, y, sin(time * 2.3 + i) > 0 ? 3 : 2, 2);
	}
}

// A bird from the side with its wings up, then down; the same pair flies to the left
const wings = () => [0, 1, 2, 3].map((f) => {
	const p = plane(9, 6);
	(f & 1 ? '|ss..www|.wwwwwwwo|...wwww|..sss|..s' : '...w|...ww|ss.www|.wwwwwwwo|..ssss').split('|').forEach((l, y) => [...l].forEach((m, x) => m !== '.' && put(p, f > 1 ? 8 - x : x, y, m === 'o' ? [240, 150, 70] : m === 's' ? (dark ? [140, 146, 214] : [150, 178, 222]) : dark ? [222, 224, 250] : WHITE)));
	return done(p);
});
let birds = [];

function drawBirds(dt) {
	if (dove < 9) {
		dove += dt;
		const [bx, by] = spots.bell;
		for (let i = 0; i < 7; i++) {
			const t = dove - 0.3 - i * 0.16; if (t < 0) continue;
			const dir = i % 3 === 0 ? 0.35 : -1, x = bx + dir * (t * (7 + hash(i, 81) * 9) + t * t * 0.9) + sin(t * 1.4 + i) * 3, y = by - 6 - t * (13 + hash(i, 82) * 9) + t * t * 0.55;
			fade(smooth(8, 6, t) * smooth(0, 0.3, t) * near(x));
			pic(birds[(dir < 0 ? 2 : 0) + (sin(t * 15 + i * 2) > 0)], x, y);
		}
	}
	if (rare < 0) {
		if (BIRDS_EVERY > 0 && !reduced && (rareWait -= dt) <= 0) { rare = 0; rareWait = BIRDS_EVERY * (0.6 + random() * 0.8); }
		return;
	}
	rare += dt * 0.035;
	for (let i = 0; i < 4; i++) { const x = W * (1.05 - rare * 1.15) + i * 9; fade(near(x)); pic(birds[2 + (sin(time * 4 + i * 1.5) > 0)], x, hor * (0.5 - rare * 0.25) + (i % 2) * 6 + sin(time * 0.6 + i) * 2); }
	if (rare > 1) rare = -1;
}

function act(dt) {
	const ease = (v, to, k) => v + (to - v) * (1 - exp(-dt * k)), busy = state !== 'idle', writing = state === 'writing', slow = reduced ? 0.2 : 1;
	millFast = ease(millFast, busy && !writing ? 1 : writing ? 0.4 : 0, 0.8);
	millTurn = (millTurn + dt * slow * SPEED * (0.28 + millFast * 0.75)) % 100;
	tailFast = ease(tailFast, busy && !writing ? 1 : 0, 1.5);
	tail = (tail + dt * slow * SPEED * (0.5 + tailFast * 2.6)) % (PI * 200);
	petalOn = ease(petalOn, writing && !reduced ? 1 : 0, 0.9);
	if (writing) { walk += dt * 1.5; boatRest = 14; if (!reduced) boatIn = min(1, boatIn + dt * 0.06); } else if ((boatRest -= dt) < 0) boatIn = max(0, boatIn - dt * 0.03);
	bellT += dt;
	bell = bellT < 7 ? exp(-bellT * 0.55) * 1.05 : 0;
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!ready || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.25 : 1)) % 62832;
	act(dt);
	ctx.imageSmoothingEnabled = false;
	fade(1);
	pic(back, 0, 0);
	drawSea(dt);
	fade(1);
	pic(front, 0, 0);
	drawHarbor();
	drawLights(dt);
	drawLine();
	drawVillage(dt);
	drawPetals();
	drawBirds(dt);
	fade(1);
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
		case 'resize':
			if (ctx) size(d);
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
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) bellT = dove = 0;
			state = d.state;
			break;
	}
};
