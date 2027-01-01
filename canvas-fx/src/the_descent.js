/**
 * Title: The Descent
 * Description: A yellow submarine dives as the conversation gets longer, from a sunlit reef to glowing vents. It reacts to the AI with its searchlight, bubbles and sonar.
 */

/* ─── CONFIGURABLE VARIABLES ─── */
const BOTTOM_TOKENS = 80000;  // tokens in the chat at the bottom (4000-1000000)
const PREVIEW_DEPTH = 0;      // fixed depth; 0 follows the chat (0-1)
const DIVE_SPEED    = 1;      // speed up and down (0.2-4)
const PIXEL         = 4;      // size of a pixel, more on large screens (3-8)
const SPEED         = 1;      // speed of all else that moves (0-2)
const SUB_SIZE      = 1;      // size of the submarine (0.6-1.5)
const SEARCHLIGHT   = 0.8;    // its brightness (0-1)
const SUNLIGHT      = 0.8;    // strength of the light shafts (0-1)
const FISH          = 16;     // fish per shoal (0-30)
const JELLYFISH     = 6;      // how many jellyfish (0-8)
const SNOW          = 70;     // specks in the water (0-160)
const BUBBLES       = 1;      // bubbles while the AI writes (0-2)
const TEXT_HAZE     = 0.84;   // haze behind the text, with Calm Chat on (0.5-1)
const SUB_COLOR     = '#ffcb2e';  // the submarine
const FIN_COLOR     = '#f0553a';  // its fins and propeller
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text haze says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ──────────── */

const { abs, ceil, cos, floor, hypot, max, min, PI, round, sin, sqrt } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (s) => { const n = parseInt(s.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => '#' + c.map((v) => round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const pack = (c, a = 255) => (a << 24 | round(c[2]) << 16 | round(c[1]) << 8 | round(c[0])) >>> 0;
const list = (s) => s.split(' ').map(rgb);
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i; return hash(i, s) + (hash(i + 1, s) - hash(i, s)) * f * f * (3 - 2 * f); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const dither = (x, y) => BAYER[(x & 3) + (y & 3) * 4];
const row = (n) => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

let canvas, ctx, stage, g, w = 0, h = 0, dpr = 1, P = 4, W = 0, V = 0, column = null, reduced = false, dark = true;
let lo = 0, hi = 0, mid = 0, half = 0, mL = 0, mR = 0, time = 0, last = 0, ready = false;
let depth = 0, want = 0, cam = 0, think = 0, write = 0, busy = '', stream = 0, ring = -1, ringX = 0, ringY = 0, ringCam = 0;
let sea, veil, far, near, shafts, ripples, beams, sub, whale, turtle, angler, boat, jellies, kelp, puffs, lures, dots, rings;
const fishes = [], shoals = [], jelly = [], kelps = [], vents = [], lamps = [];

/* ── Colors: the water at the surface, in the blue, in the dark and at the bottom ── */
const SEA = {
	dark: { mid: '#0b4d63 #0a4560 #083357 #081f47 #0b1338 #130e2e', side: '#1fb0b0 #148ca6 #1264a8 #1846a0 #2a2f86 #5a2468', sun: '#c9fff0', snow: '#a8f0e6', beam: '#fff0a0' },
	light: { mid: '#ddf9f1 #cff4ee #c0ecee #b3e2ee #abd9ec #b0d6ec', side: '#62dfd6 #3ccbd2 #38b2d6 #4a9fd2 #5f93cc #8b94cc', sun: '#fffdf0', snow: '#ffffff', beam: '#fffbd2' },
};
// Rock, five tones from shadow to light, at the same four depths
const ROCK = {
	dark: ['#0b2b45 #114a61 #1b6f78 #3fa08b #a9e39a', '#0a1e4a #10346c #1d5490 #3a83b4 #86cfdc', '#0c1238 #182053 #283674 #46559a #8795cf', '#120b2c #26154a #47225f #82336a #e0685a'],
	light: ['#4a93a6 #71b5b4 #a6d3b8 #ead9a0 #fff6d2', '#4787c0 #66a5d0 #8fc6dd #c0e2e0 #f2faea', '#5c80ba #7a9ccb #a0bcd9 #c8d8e6 #eef3f2', '#6b70b0 #8c8cc6 #b4a8d2 #e2bccb #ffdfc4'],
};
const CORAL = ['#7a2450 #d84a62 #ff8a78 #ffd0b0', '#7a3a1e #e07a2c #ffae45 #ffe49a', '#4c2476 #9a4fc8 #d284ea #ffd0f4', '#1c5a50 #2fa57e #7bdc86 #e4f7a0', '#7c1f5c #d83c8e #ff7cb4 #ffcfe0', '#17507c #2b93c4 #66d2e0 #d6fbf0'].map(list);

// The water's color at a height, in screens from the surface
const STOPS = [0, 0.5, 1.2, 2, 3, 4];
const ramp = (c, y) => { let k = 0; while (k < 4 && y > STOPS[k + 1]) k++; return mix(c[k], c[k + 1], clamp((y - STOPS[k]) / (STOPS[k + 1] - STOPS[k]), 0, 1)); };

/* ── Drawing tools ── */
function sheet(a, b, read) { const s = new OffscreenCanvas(max(1, ceil(a)), max(1, ceil(b))); return [s, s.getContext('2d', { willReadFrequently: !!read })]; }
const dot = (c, color, x, y, a = 1, b = 1) => { c.fillStyle = color; c.fillRect(round(x), round(y), a, b); };
// A picture from a function that gives each pixel's packed color, or 0
function paint(a, b, fn) {
	const [s, c] = sheet(a, b, true), im = c.createImageData(s.width, s.height), d = new Uint32Array(im.data.buffer);
	for (let y = 0, i = 0; y < s.height; y++) for (let x = 0; x < s.width; x++, i++) d[i] = fn(x, y);
	c.putImageData(im, 0, 0);
	return s;
}
// A picture from paths, brought down to hard pixels in the paths' own colors
function figure(a, b, k, parts, turn = 0) {
	const [s, c] = sheet(a * k, b * k, true), pal = [];
	c.translate(s.width / 2, s.height / 2); c.rotate(turn); c.scale(k, k); c.translate(-a / 2, -b / 2);
	c.lineCap = c.lineJoin = 'round';
	for (const [color, path, line] of parts) {
		const p = new Path2D(path);
		pal.push(rgb(color));
		if (line) { c.strokeStyle = color; c.lineWidth = max(line, 0.9 / k); c.stroke(p); } else { c.fillStyle = color; c.fill(p); }
	}
	const im = c.getImageData(0, 0, s.width, s.height), d = im.data;
	for (let i = 0; i < d.length; i += 4) {
		if (d[i + 3] < 120) { d[i + 3] = 0; continue; }
		let best = 1e9, to = pal[0];
		for (const q of pal) { const e = abs(q[0] - d[i]) + abs(q[1] - d[i + 1]) + abs(q[2] - d[i + 2]); if (e < best) { best = e; to = q; } }
		d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; d[i + 3] = 255;
	}
	c.putImageData(im, 0, 0);
	return s;
}
// A picture from letters: each digit is a color
const letters = (art, colors) => { const r = art.split('/'); return paint(r[0].length, r.length, (x, y) => { const k = +r[y][x]; return k ? colors[k - 1] : 0; }); };
function flipped(s) { const [o, c] = sheet(s.width, s.height); c.scale(-1, 1); c.drawImage(s, -s.width, 0); return o; }
const both = (s) => [flipped(s), s];
// A soft light in hard pixels
const glow = (r, color, a) => { const c = rgb(color); return paint(r * 2, r * 2, (x, y) => { const q = floor(pow2(max(0, 1 - hypot(x - r + 0.5, y - r + 0.5) / r)) * 6 + dither(x, y)) / 6; return q > 0 ? pack(c, round(255 * a * q)) : 0; }); };
const pow2 = (v) => v * v;
// A round thing lit from above
function ball(c, x, y, rx, ry, tones, top, fn) {
	for (let j = -ry; j <= (top ? 0 : ry); j++) for (let i = -rx; i <= rx; i++) {
		const u = i / (rx + 0.3), v = j / (ry + 0.3), r = u * u + v * v;
		if (r > 1) continue;
		const lit = 0.52 - v * 0.55 - u * 0.15 - r * 0.25 + (dither(x + i, y + j) - 0.5) * 0.22 + (fn ? fn(i, j, r) : 0);
		dot(c, tones[clamp(floor(lit * tones.length), 0, tones.length - 1)], x + i, y + j);
	}
}

/* ── Life on the ledges. Each is drawn upward from x, y ── */
const GROW = [
	function branch(c, x, y, s, t, rand) {
		const arm = (px, py, a, len, th) => {
			for (let i = 0; i < len; i++) { px += cos(a); py += sin(a); dot(c, t[i > len - 3 && th < 3 ? 3 : 1 + (i & 1 && th < 3 ? 1 : 0)], px, py, th, th); if (th > 2) dot(c, t[0], px + th - 1, py, 1, th); }
			if (len > 4) for (const k of [-0.55, 0.5]) arm(px, py, a + k * (0.7 + rand() * 0.6), len * (0.6 + rand() * 0.15), max(1, th - 1));
		};
		arm(x, y + 1, -1.57, s * 0.42, 3);
	},
	function brain(c, x, y, s, t) { ball(c, x, y + 1, round(s * 0.62), round(s * 0.55), t, true, (i, j) => sin(i * 0.9 + sin(j * 0.8) * 1.6) > 0.35 ? -0.22 : 0.06); },
	function table(c, x, y, s, t) {
		for (let k = 0; k < 2; k++) {
			const r = round(s * (0.95 - k * 0.35)), py = round(y - s * (0.42 + k * 0.32)), px = x + k * 3;
			dot(c, t[0], px - 2, py, 4, y - py + 2);
			for (let i = -r; i <= r; i++) { const d = round((1 - pow2(i / r)) * 3); dot(c, t[3], px + i, py - 1); dot(c, t[2], px + i, py); dot(c, t[i & 1 ? 1 : 0], px + i, py + 1, 1, d); }
		}
	},
	function tubes(c, x, y, s, t, rand) {
		for (let k = 0; k < 5; k++) {
			const px = round(x + (k - 2) * s * 0.25), tall = s * (0.5 + rand() * 0.7), r = max(2, round(s * 0.11));
			for (let i = 0; i < r * 2; i++) dot(c, t[i === 0 ? 3 : i < r ? 2 : i < r * 2 - 1 ? 1 : 0], px + i, y - tall, 1, tall + 2);
			dot(c, t[3], px, y - tall - 1, r * 2, 1); dot(c, t[0], px + 1, y - tall, r * 2 - 2, 2);
		}
	},
	function fan(c, x, y, s, t) {
		const r = s * 1.05;
		for (let j = 0; j < r; j++) for (let i = -ceil(r); i <= r; i++) {
			const d = hypot(i, j * 0.95), a = Math.atan2(i, j);
			if (d > r * (0.88 + 0.12 * sin(a * 9)) || abs(a) > 1.35) continue;
			if (abs(sin(a * 7)) < 2.2 / (d + 3) + 0.12 || (d + (floor(a * 7) & 1) * 2) % 5 < 1.1) dot(c, t[d > r * 0.82 ? 3 : d > r * 0.45 ? 2 : 1], x + i, y - j);
		}
		dot(c, t[0], x - 1, y - 3, 2, 5);
	},
];

/* ── Rock: walls on both sides with ledges, all the way down ── */
// Ledges of the near wall: side, height in screens from the surface, reach, thickness
const LEDGES = [[0, 0.72, 0.98, 0.34], [0, 1.3, 0.62, 0.26], [0, 1.84, 0.9, 0.3], [0, 2.56, 0.7, 0.28], [0, 3.3, 0.6, 0.2], [1, 0.79, 0.92, 0.3], [1, 1.16, 0.5, 0.18], [1, 1.7, 0.72, 0.26], [1, 2.79, 1.06, 0.4], [1, 3.36, 0.55, 0.2]];
const FAR_LEDGES = [[0, 0.5, 1.25, 0.3], [1, 0.6, 1.3, 0.34], [0, 1.1, 1.2, 0.3], [1, 1.3, 1.1, 0.3], [0, 1.75, 1.3, 0.3], [1, 1.95, 1.3, 0.3]];

function wall(f, seed, width, ledges, floorAt, haze, fine) {
	const H = ceil(V + 3 * V * f), solid = new Uint8Array(W * H), edge = [new Float32Array(H), new Float32Array(H)];
	for (let y = 0; y < H; y++) for (let s = 0; s < 2; s++) {
		const m = s ? mR : mL;
		edge[s][y] = m * width * (0.55 + 0.9 * wave(y / 37, seed + s)) + (wave(y / 8, seed + 5 + s) - 0.4) * m * 0.09 + wave(y / 2.5, seed + 9 + s) * 2;
	}
	const bumps = [], floors = [], rough = [];
	for (let x = 0; x < W; x++) {
		bumps[x] = (wave(x / 9, seed + 3) - 0.5) * 7 + (wave(x / 2.6, seed + 4) - 0.5) * 2;
		floors[x] = H - V * floorAt * (0.45 + 1.1 * smooth(0.1, 0.5, abs(x - mid) / (hi - lo))) - wave(x / 14, seed + 8) * V * 0.05 - wave(x / 3, seed + 2) * 2;
	}
	for (let y = 0; y < H; y++) rough[y] = (wave(y / 4, seed + 6) - 0.5) * 8;
	const at = (x, y) => {
		for (let s = 0; s < 2; s++) {
			const d = s ? hi - 1 - x : x - lo, m = s ? mR : mL;
			if (d < edge[s][y]) return true;
			for (const [side, top, reach, thick] of ledges) {
				const k = (y - top * V - bumps[x]) / (thick * V);
				if (side === s && k >= 0 && k < 1 && d < edge[s][y] * (1 - k) + reach * m * min(1, 1.15 * Math.pow(1 - k, 1.7)) + rough[y] * k) return true;
			}
		}
		return y > floors[x];
	};
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) solid[y * W + x] = at(x, y) ? 1 : 0;
	const tones = ROCK[dark ? 'dark' : 'light'].map(list), water = list(SEA[dark ? 'dark' : 'light'].side), up = new Uint8Array(W);
	let now = [], rowY = -1;
	const pic = paint(W, H, (x, y) => {
		const i = y * W + x;
		if (rowY !== y) {
			rowY = y;
			const z = clamp((y - V * 0.62) / (V * f || 1), 0, 2.999), k = floor(z), b = ramp(water, z + 0.5);
			now = tones[k].map((c, n) => pack(mix(mix(c, tones[k + 1][n], smooth(0.25, 0.85, z - k)), b, haze)));
		}
		if (!solid[i]) { up[x] = 0; return 0; }
		const u = up[x] = min(60, up[x] + 1);
		let t = 1.55;
		if (fine) {  // facets with dark cracks between them
			const a = x / 19 + wave(y / 9, 31) * 0.5, b = y / 12 + wave(x / 13, 32) * 0.6, ca = floor(a), cb = floor(b);
			let one = 9, two = 9, id = 0, lift = 0;
			for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
				const q = hash(ca + k, cb + j), v = cb + j + hash(cb + j, ca + k + 7) - b, d = pow2(ca + k + q - a) + v * v;
				if (d < one) { two = one; one = d; id = q; lift = v; } else if (d < two) two = d;
			}
			t += id * 0.7 - 0.3 + lift * 1.5 - (sqrt(two) - sqrt(one) < 0.07 ? 0.8 : 0);
		} else t += wave(x / 7 + y / 9, 4) * 0.8 - 0.4;
		t += u < 3 ? 2.6 : u < 6 ? 1.5 : u < 11 ? 0.6 : -u / 70;
		if (x > 1 && x < W - 2 && !(solid[i - 2] && solid[i + 2])) t += 0.5;
		if (y < H - 3 && !solid[i + W * 3]) t -= 0.9;
		return now[clamp(floor(t + dither(x, y) * 0.5), 0, 4)];
	});
	// The first rock below a place, or 0 inside the wall
	const top = (x, y) => { let j = clamp(round(y) - 9, 0, H - 1); const i = clamp(round(x), 0, W - 1); if (solid[j * W + i]) return 0; while (j < H - 1 && !solid[j * W + i]) j++; return j; };
	return { pic, top, H, f };
}

/* ── The whole picture ── */
function build() {
	ready = false;
	if (!ctx || !w || !h) return;
	P = max(2, round(PIXEL * (min(w / 2200, h / 1100) >= 1 ? 1.25 : 1)));
	W = ceil(w / P); V = ceil(h / P);
	[stage, g] = sheet(W, V);
	canvas.width = max(1, round(w * dpr)); canvas.height = max(1, round(h * dpr));
	lo = column ? column.left / P : 0; hi = column ? column.right / P : W; mid = column ? column.x / P : W / 2;
	// Half the width of the text: in a narrow window the column is said to be narrower than it is
	let text = column ? column.width / 2 : min(480, w * 0.34);
	if (column) { const area = column.right - column.left, room = min(column.x - column.left, column.right - column.x), said = 2 * ((room - max(56, area * 0.08)) / 1.2 - 56); text = min(room, abs(column.width - said) < 2 || column.width === 320 ? 464 : text); }
	half = text / P;
	mL = max(36, mid - half - lo); mR = max(36, hi - mid - half);
	const C = SEA[dark ? 'dark' : 'light'], rand = row(77), big = clamp(mR / 150, 0.5, 1.15);
	// How open the water is beside the text. The border wanders and leans like the shafts of light, so that no edge shows
	const openAt = (x, y, near, wide) => {
		const s = abs(x - mid) - half, m = x < mid ? mL : mR, lean = (y + s * 1.1) / V;
		if (m < 70) return x < mid || hi - lo < 220 ? (dark ? 0.16 : 0.26) * smooth(-40, 9, s) : smooth(-2, 9 + 16 * wave(lean * 7, 5), s);
		const k = wave(lean * 3.1, x < mid ? 51 : 57) * 0.65 + wave(lean * 9, 53) * 0.35;
		return smooth(-4, m * (near + wide * k), s);
	};

	// Water, in dithered steps, with the sun above the wider margin
	const mids = list(C.mid), sides = list(C.side), sun = rgb(C.sun), sunX = hi - mR * 0.42;
	const water = (x, y) => {
		const b = dither(x, y), open = openAt(x, y, 0.42, 0.6), t = floor(y / V * 14 + b) / 14, q = floor(open * (0.72 + 0.28 * sin(y / V * 2 + x * 0.01)) * 7 + b) / 7;
		const s = floor(pow2(max(0, 1 - hypot((x - sunX) / (V * 0.62), (y + V * 0.04) / (V * 0.56)))) * open * 9 + b) / 9;
		return mix(mix(ramp(mids, t), ramp(sides, t), q), sun, min(1, s * 1.15));
	};
	const kept = new Uint32Array(W * V * 4);  // for the haze, which is water again
	sea = paint(W, V * 4, (x, y) => kept[y * W + x] = pack(water(x, y)));
	veil = paint(W, V * 4, (x, y) => { const a = (CALM_CHAT ? TEXT_HAZE : 0) * (1 - floor(openAt(x, y, 0.08, 0.5) * 6 + dither(x, y)) / 6); return a > 0.01 ? (kept[y * W + x] & 0xffffff | round(a * 255) << 24) >>> 0 : 0; });
	shafts = [0, 1, 2].map((n) => paint(W, V * 1.5, (x, y) => {
		const a = Math.atan2(x - sunX, y + V * 0.25);
		let v = 0;
		for (let k = 0; k < 4; k++) v = max(v, 1 - abs(a + 1.15 - (k * 3 + n) * 0.155 - hash(k, n) * 0.07) / (0.03 + 0.035 * hash(n, k + 5)));
		v = floor(min(1, v * 1.6) * (1 - y / V / 1.5) * 4 + dither(x, y)) / 4;
		return v > 0 ? pack(sun, round(v * (dark ? 62 : 120))) : 0;
	}));
	ripples = Array.from({ length: 16 }, (_, n) => paint(W, 15, (x, y) => {
		const t = n / 16 * 6.283, v = sin(x * 0.09 + t + y * 0.8) + sin(x * 0.047 - t + y * 1.5) + sin(x * 0.17 + t * 2 - y * 0.5) * 0.6;
		const a = v - y * 0.17 > 0.1 ? 1 - y / 17 : y < 2 ? 0.6 : 0;
		return a > 0 ? pack(sun, round(a * 235 * (dark ? 0.14 + 0.86 * openAt(x, y, 0.4, 0.8) : 1))) : 0;
	}));

	far = [wall(0.6, 210, 0.5, FAR_LEDGES, 0.16, dark ? 0.72 : 0.7, false), wall(0.8, 340, 0.32, FAR_LEDGES.map(([s, y, r, t]) => [1 - s, y * 1.25 + 0.16, r * 0.62, t]), 0.13, dark ? 0.42 : 0.45, false)];
	near = wall(1, 130, 0.17, LEDGES, 0.1, 0, true);
	plant(near, C, rand, big);

	const size = clamp(mR * 0.56, 34, 96) * SUB_SIZE / 100;
	makeSub(size);
	makeLife(C, big);
	const L = round(clamp(mR * 0.95, 44, 170)), beam = rgb(C.beam);
	if (lit !== L + C.beam) beams = Array.from({ length: 28 }, (_, n) => { const a = -0.2 + n * 0.05; return paint(L, L * 2, (x, y) => {
		const r = hypot(x, y - L), d = abs(Math.atan2(y - L, x + 0.01) - a) / 0.2;
		if (r > L || d > 1) return 0;
		const v = floor((1 - r / L) * (1 - d * d * 0.7) * 6 + dither(x, y)) / 6;
		return v > 0 ? pack(beam, round(255 * min(1, v * 0.85) * SEARCHLIGHT)) : 0;
	}); });
	lit = L + C.beam;
	settle();
	ready = true;
}

function plant(wallOf, C, rand, big) {
	const c = wallOf.pic.getContext('2d'), tint = list(C.side);
	vents.length = lamps.length = kelps.length = 0;
	for (const [side, top, reach] of LEDGES) {
		const m = side ? mR : mL, z = top - 0.7, span = reach * m;
		if (side && top === 2.79) { wreck(c, hi - m * 0.55, wallOf.top(hi - m * 0.5, top * V) + 5, clamp(m / 165, 0.36, 1.05)); }
		let turn = floor(rand() * 6), from = side && top === 2.79 ? span * 0.9 : 5;
		for (let d = from; d < span * 0.97;) {
			const s = (13 + rand() * 15) * big * (top > 3 ? 0.8 : 1), x = side ? hi - d - s * 0.4 : lo + d + s * 0.4, y = wallOf.top(x, top * V);
			const t = CORAL[(turn * 2 + floor(rand() * 3)) % 6].map((v) => css(mix(v, tint[min(5, 2 + floor(z))], clamp(z * 0.24, 0, 0.58) + (dark ? 0 : 0.06))));
			if (y) GROW[top > 3 ? 3 : turn++ % 5](c, round(x), y + 1, round(s), t, rand);
			d += s * (0.95 + rand() * 0.4);
		}
	}
	// Chimneys at the bottom, with cracks that glow
	const hot = dark ? ['#1c0d2c', '#3a1a44', '#6b2b56', '#ff7a36', '#ffd36a'] : ['#6a5f9c', '#9a86b8', '#d0aec4', '#f4703a', '#ffc45c'];
	for (const [side, u, tall, r] of [[0, 0.44, 0.3, 7], [0, 0.66, 0.19, 5], [1, 0.38, 0.33, 8], [1, 0.62, 0.22, 6]]) {
		const x = round(side ? hi - mR * u : lo + mL * u), y = wallOf.top(x, V * 3.66), H = round(tall * V), k = clamp(big, 0.6, 1.1);
		if (!y) continue;
		for (let j = 0; j < H + 7; j++) {
			const wd = (r * 0.6 + j * 0.09 + wave(j / 5, x) * 4) * k, off = (wave(j / 11, x + 3) - 0.5) * 6;
			for (let i = -round(wd); i <= wd; i++) {
				const crack = abs(i - sin(j * 0.23 + x) * wd * 0.5) < 0.8 && wave(j / 6, x + 9) > 0.42, lit = (i / wd + 1) * 1.2 + dither(i + 64, j) * 0.8 - 0.3;
				if (j > 2 || abs(i) < wd - 2 + j) dot(c, hot[crack ? (hash(j, 2) > 0.5 ? 3 : 4) : j < 2 ? 3 : clamp(floor(2.6 - lit), 0, 2)], x + i + off, y - H + j);
			}
		}
		vents.push([x + (wave(0, x + 3) - 0.5) * 6, y - H, k]);
	}
	// Kelp on the upper ledges
	for (const [side, u, tall, f] of [[0, 0.24, 0.68, 0], [0, 0.4, 0.5, 1], [1, 0.2, 0.7, 2], [1, 0.34, 0.44, 0]]) {
		const x = side ? hi - mR * u : lo + mL * u;
		const y = wallOf.top(x, V * (side ? 0.79 : 0.72));
		if (y) kelps.push([round(x), y + 3, tall, f]);
	}
}

function wreck(c, x, y, k) {
	const wood = dark ? ['#0d1030', '#232650', '#3d3a66', '#62557e', '#9a86a0'] : ['#4a568c', '#6a73a4', '#8f8fb6', '#b9adc4', '#e6d6d2'], sail = dark ? ['#4b6396', '#7f9cc4'] : ['#d3e0ec', '#f7f9f4'], lit = dark ? '#ffd978' : '#ffb648';
	const s = figure(180, 124, k, [
		[wood[2], 'M62 84L53 18M104 84L108 6', 4], [wood[3], 'M61 84L52 18M103 84L107 6M34 38L82 30M84 24L134 24', 1.8],
		[sail[0], 'M36 39L80 32L79 56L72 50L68 64L60 56L52 68L47 54L40 58Z'], [sail[1], 'M37 40L64 35L62 52L55 48L50 58L46 47L41 51Z'],
		[sail[0], 'M86 26L132 26L131 54L122 46L116 62L107 50L98 66L92 48Z'], [sail[1], 'M87 27L112 27L108 46L102 42L97 54L92 42Z'],
		[wood[1], 'M52 18L16 70M108 6L60 80M108 6L158 52M53 18L100 78', 0.7],
		[wood[3], 'M22 72L0 56', 3], [wood[1], 'M10 72L26 68L36 80C64 86 100 84 122 72L124 54L160 48L168 54L160 100C136 114 70 116 42 106C24 98 14 86 10 72Z'],
		[wood[2], 'M12 73L26 69L36 81C64 88 100 86 122 75L124 56L160 50L164 54L160 74C130 92 60 98 24 86Z'],
		[wood[0], 'M20 84C60 98 124 92 161 72M28 94C66 106 124 102 159 84M124 62L164 58', 1.2],
		[wood[4], 'M10 72L26 68L36 80C64 86 100 84 122 72L124 54L160 48L168 54', 2],
		[wood[0], 'M54 88L63 84L76 87L88 83L98 90L92 101L76 105L60 101Z'], [wood[3], 'M64 86L66 102M74 87L75 104M85 85L84 102', 1.6],
		[lit, 'M130 62h6v7h-6zM141 60h6v7h-6zM152 58h6v7h-6zM112 82h4v4h-4zM44 88h4v4h-4z'],
		[wood[2], 'M128 54L128 44M138 52L138 43M148 51L148 41M158 49L158 40M126 45L160 40', 1.4],
	], -0.09);
	c.drawImage(s, round(x - s.width / 2), round(y - s.height * 0.86));
	lamps.push([round(x + 48 * k), round(y - s.height * 0.86 + 54 * k), k]);
}

function makeSub(k) {
	const y = rgb(SUB_COLOR), f = rgb(FIN_COLOR), deep = rgb(dark ? '#5a1f3c' : '#8a3a3c'), pale = rgb('#fffbe0');
	const t = [mix(y, deep, 0.78), mix(y, rgb('#d85a1c'), 0.62), y, mix(y, pale, 0.5), pale].map(css), r = [mix(f, deep, 0.6), f, mix(f, pale, 0.4)].map(css), edge = css(mix(deep, [20, 16, 60], 0.35));
	const ringC = ['#7c4a3a', '#d9a066', '#fff0c0'], pane = dark ? ['#ffb347', '#ffe9a0', '#fffdf0'] : ['#3a8fb8', '#9be4ea', '#ffffff'];
	const hull = 'M14 42C18 28 36 22 60 22C86 22 100 31 100 43C100 55 86 64 60 64C36 64 18 57 14 42Z';
	sub = [0, 1, 2, 3].map((n) => {
		const b = [13, 8, 2, 8][n];
		return figure(108, 74, k, [
			[r[0], `M5 ${43 - b}C9 ${43 - b} 9 42 7 43C9 44 9 ${43 + b} 5 ${43 + b}C1 ${43 + b} 2 45 4 43C2 41 1 ${43 - b} 5 ${43 - b}Z`], [r[2], `M4 ${44 - b}L5 42`, 1.6],
			[edge, 'M5 43H18', 4], [ringC[1], 'M5 42H16', 1.6],
			[edge, 'M58 12V4H70', 4.6], [t[2], 'M58 12V4H70', 2.4], [pane[1], 'M70 2V6', 2],
			[edge, 'M32 30L20 14L10 16L16 38ZM32 56L20 71L10 69L16 48Z', 2], [r[1], 'M32 30L20 14L10 16L16 38Z'], [r[0], 'M32 56L20 71L10 69L16 48Z'], [r[2], 'M20 15L11 17L13 24', 1.6],
			[edge, 'M42 25L46 11H70L75 25Z', 2.6], [t[2], 'M42 25L46 11H70L75 25Z'], [t[1], 'M64 11H70L75 25H66Z'], [t[4], 'M46 12H66', 2.2], [pane[0], 'M52 16h5v5h-5zM61 16h5v5h-5z'],
			[edge, hull, 2.8], [t[2], hull], [t[1], 'M15 46C40 54 78 54 100 44C99 55 86 64 60 64C36 64 19 57 15 46Z'], [t[0], 'M24 55C44 60 76 60 93 53C86 61 74 64 60 64C44 64 31 61 24 55Z'],
			[t[3], 'M20 35C27 26 42 24 60 24C78 24 90 29 95 36C84 30 74 29 60 29C44 29 30 31 20 35Z'], [t[4], 'M34 27C42 25 52 25 64 25', 1.8],
			[r[1], 'M17 46C24 51 40 54 56 54', 2.6],
			[edge, 'M41 42a7 7 0 1 0 14 0a7 7 0 1 0-14 0'], [ringC[1], 'M42 42a6 6 0 1 0 12 0a6 6 0 1 0-12 0'], [pane[0], 'M44 42a4 4 0 1 0 8 0a4 4 0 1 0-8 0'], [pane[2], 'M46 40.6h1', 2],
			[edge, 'M62 41a14 14 0 1 0 28 0a14 14 0 1 0-28 0'], [ringC[1], 'M63 41a13 13 0 1 0 26 0a13 13 0 1 0-26 0'], [ringC[2], 'M65 35A12.3 12.3 0 0 1 82 30.5', 1.8], [ringC[0], 'M66 41a10 10 0 1 0 20 0a10 10 0 1 0-20 0'],
			[pane[0], 'M67 41a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], [pane[1], 'M68 38a8 7 0 1 0 16 0a8 7 0 1 0-16 0'], ['#2c4f8c', 'M69 48C70 44.5 73 44 76.5 44C80 44 83 45 83 48C80 51 72 51 69 48Z'], ['#e8a77c', 'M72.4 37H81V44H72.4Z'], [edge, 'M79 39.6h.1', 1.5], ['#2c4f8c', 'M70 31H82V36H70Z'], [pane[2], 'M71 36.5H83', 1.8], [pane[2], 'M68.5 38L71 34', 1.8],
			[r[0], 'M44 55L62 55L54 66L38 66Z'], [r[1], 'M45 55L62 55L58 60L42 60Z'],
			[edge, 'M88 57L96 55L101 62L93 67Z', 2.4], [ringC[1], 'M88 57L96 55L101 62L93 67Z'], [pane[2], 'M98 58L100 63', 3],
		]);
	});
	sub.k = k;
}

function makeLife(C, big) {
	const ink = pack(rgb(dark ? '#06182c' : '#173a50')), c = (s) => list(s).map((v) => pack(v));
	const small = '1..22.../.122224./.111112./1..11...', KINDS = [
		[small, c(dark ? '#3fb4b8 #c8fff0' : '#2a8fa8 #e8ffff')],
		[small, c('#e0642c #ffbc50')],
		[small, c(dark ? '#2f5fc0 #8fc4ff' : '#2f6cc0 #a8dcff')],
		['1..1113../.1111114./.1131132./1..111...', c(dark ? '#27357e #7ff5ff #7ff5ff' : '#5468b4 #ffffff #ffe27a')],
		['....1221..../1..12112211./11.121121441/.11121121111/11.121121111/1..12112211./....1221....', c('#ff7a2c #fff6e0')],
		['......3...../.....33...../....3113..../...314113.../3.11411413../3314114114413/3314114114111/3.11411413../...314113.../....3113..../.....33...../......3.....', c('#ffd93c #fff6b0 #f0a020')],
		['....333333..../...11111111.../3..1222111111./331122221114411/.3112222211111./331122222111111/3..1222211111./...111111111../....33333.....', c('#347af0 #182a80 #ffd23c')],
	];
	fishes.length = 0;
	for (const [art, colors] of KINDS) fishes.push(both(letters(art, [colors[0], colors[1], colors[2] || colors[1], ink])));

	// A humpback, far away in the blue
	const wh = dark ? ['#0f3c78', '#2068a8', '#4596c4', '#7cc4dc'] : ['#5d9fcb', '#73b2d6', '#a4d2e6', '#d8f0f2'];
	whale = Array.from({ length: 8 }, (_, n) => { const t = sin(n / 8 * 6.283) * 5; return figure(190, 76, clamp(big * 0.75, 0.45, 0.9), [
		[wh[1], `M186 34C180 20 152 10 122 12C96 12 78 20 66 19C48 22 32 ${26 + t / 2} 22 ${26 + t}C14 ${20 + t * 1.5} 8 ${14 + t * 2} 1 ${14 + t * 2}C4 ${22 + t * 2} 9 ${27 + t} 15 ${30 + t}C9 ${33 + t} 5 ${37 + t * 1.5} 4 ${43 + t * 1.5}C12 ${42 + t * 1.5} 20 ${37 + t} 25 ${34 + t}C50 ${40 + t / 3} 78 54 118 56C156 58 182 48 186 34Z`],
		[wh[2], 'M184 38C160 44 132 42 104 46C94 48 90 49 84 48C100 55 112 56 122 56C156 57 180 49 184 38Z'], [wh[3], 'M178 43C156 48 130 46 104 50', 1.1],
		[wh[0], 'M140 44C132 54 118 66 100 72C104 60 112 50 126 43Z'], [wh[3], 'M138 46C130 55 118 65 103 70', 1.2], [wh[0], 'M66 19L74 12L80 17Z'], [wh[3], 'M150 31h1', 2],
	]); });
	const tu = dark ? ['#15524c', '#2c9a72', '#8ddc7c', '#e2f2a0', '#7a5a2c', '#c99a4a'] : ['#2b7468', '#4fb07c', '#a8dc84', '#f4f6b8', '#8a5c34', '#dda658'];
	turtle = Array.from({ length: 6 }, (_, n) => { const t = sin(n / 6 * 6.283) * 11; return figure(84, 64, clamp(big * 0.85, 0.42, 0.95), [
		[tu[0], `M50 30C48 ${20 - t / 2} 40 ${10 - t} 28 ${8 - t}C36 20 38 28 42 34Z`], [tu[1], 'M14 36L1 32L6 42L16 42Z'],
		[tu[1], 'M60 30C66 22 78 22 82 28C82 34 74 38 62 38Z'], [tu[2], 'M64 28C70 24 77 24 80 27', 2], [tu[0], 'M76 28h1', 2.4],
		[tu[4], 'M10 38C14 22 30 16 44 18C56 20 64 28 65 37C50 44 26 45 10 38Z'], [tu[5], 'M14 35C18 24 31 19 43 20C53 22 60 28 62 34C48 39 28 40 14 35Z'],
		[tu[4], 'M26 22L30 38M42 20L44 38M54 24L54 36M18 30C32 32 48 31 60 29', 1.3], [tu[3], 'M12 39C28 45 50 44 65 38', 2.2],
		[tu[1], `M54 38C52 ${48 + t / 2} 42 ${54 + t} 28 ${56 + t}C32 ${48 + t / 2} 38 42 42 40Z`], [tu[2], `M51 41C48 ${48 + t / 2} 40 ${52 + t} 31 ${55 + t}`, 1.8],
	]); });
	const an = dark ? ['#1a0d30', '#3a1b4c', '#663060', '#a84f6a', '#fff2c8', '#8dfff0'] : ['#54508c', '#7c6ea6', '#a890bc', '#e0b6c4', '#ffffff', '#1aa9b4'];
	angler = figure(96, 78, clamp(big * 0.95, 0.5, 1), [
		[an[2], 'M18 50L2 36L5 51L1 66L18 57Z'], [an[2], 'M34 30L42 16L50 20L56 14L60 28Z'], [an[1], 'M14 53C18 34 38 24 58 27C70 29 78 35 80 42L62 50L82 62C74 72 52 76 36 71C22 67 16 61 14 53Z'],
		[an[2], 'M20 46C28 34 42 28 58 30C68 32 75 36 77 41L66 46C50 40 34 42 20 46Z'], [an[3], 'M30 36C40 30 52 29 64 32', 1.8], [an[0], 'M62 50L80 42L78 50L82 62Z'],
		[an[4], 'M79 42L77 49L74 44L72 51L69 46L66 52L65 48ZM81 62L78 53L75 59L72 52L69 56L66 50L65 52Z'], [an[4], 'M58 38a4 4 0 1 0 8 0a4 4 0 1 0-8 0'], [an[0], 'M63 38h1', 3],
		[an[2], 'M36 54L24 62L40 64Z'], [an[2], 'M60 28C58 10 74 2 86 14', 1.6], [an[5], 'M86 15v2', 5], [an[5], 'M34 48h1M42 58h1M28 54h1', 1.6],
	]);
	const hullC = dark ? ['#06303f', '#0e5566'] : ['#a35a3c', '#d98a54'];
	boat = figure(70, 22, clamp(big, 0.6, 1), [[hullC[0], 'M2 0C6 12 24 18 40 17C56 16 66 8 68 0ZM30 16L34 21L40 16M10 10L8 17H3L5 8Z'], [hullC[1], 'M4 3C10 12 24 15 40 14C54 13 62 8 66 2', 1.8]]);

	const JC = [['#a82f86', '#ee66b0', '#ffb0d4', '#fff0f4'], ['#5340c0', '#8f7cf0', '#c4b8ff', '#f4f0ff'], ['#1a7fb0', '#48c4e0', '#a4f0ee', '#f0ffff']];
	jellies = JC.map((t) => [0.55, 0.8, 1.1].map((s) => Array.from({ length: 8 }, (_, n) => {
		const k = s * big, p = sin(n / 8 * 6.283), rx = round((15 + p * 2) * k), ry = round((14 - p * 2.4) * k), [o, q] = sheet(44 * k, 74 * k), x = round(22 * k), y = round(18 * k);
		for (let a = -4; a <= 4; a++) for (let j = 0; j < (a & 1 ? 50 : 34) * k; j++) if (a & 1 || j % 5 < 3) dot(q, t[j < 9 * k ? 1 : a & 1 ? 2 : 0], x + a * rx / 5 + sin(j * 0.17 / k - n / 8 * 6.283 + a) * (1 + j * 0.06), y + j);
		for (let a = -1; a <= 1; a++) for (let j = 0; j < 24 * k; j++) dot(q, t[(j >> 1 & 1) + 1], x + a * 4 * k + sin(j * 0.3 - n / 8 * 6.283 + a * 2) * 2 - 1, y + j, 3, 1);
		ball(q, x, y, rx, ry, t, true, (i, j, r) => r > 0.8 ? 0.24 : abs(i) % 6 < 1 ? 0.12 : -0.08);
		for (let i = -rx; i <= rx; i++) dot(q, t[i % 4 ? 1 : 3], x + i, y + 1, 1, i % 4 ? 2 : 1);
		return o;
	})));
	// Kelp, swaying, in eight steps
	const KC = dark ? ['#0c4a48', '#1c7a58', '#4fae5c', '#b4dc6a'] : ['#2c8a78', '#4cb07a', '#8ccf6c', '#d8ec8c'];
	kelp = [0, 1, 2].map((v) => Array.from({ length: 12 }, (_, n) => {
		const [o, q] = sheet(52, V * 0.72), a = n / 12 * 6.283;
		for (let s = 0; s < 3; s++) {
			const tall = o.height * [1, 0.78, 0.6][(s + v) % 3];
			for (let j = 0; j < tall; j++) {
				const x = 26 + (s - 1) * 7 + sin(j * 0.05 - a + s * 2 + v) * (1 + j * 0.045), y = o.height - j;
				dot(q, KC[s ? 1 : 0], x, y, 2, 1);
				if (j % 9 === 4) { const d = (j / 9 + s & 1) * 2 - 1, r = min(8 + hash(j, s + v) * 6, 3 + (tall - j) * 0.16); for (let i = 1; i < r; i++) { const X = x + (d > 0 ? 1 : 0) + d * i, Y = y - i * 0.3 - sin(i * 0.5 + j) * 0.8; dot(q, KC[(i < r - 3 ? 1 : 2) + (j > tall * 0.72 ? 1 : 0)], X, Y, 1, i < r * 0.3 || i > r * 0.75 ? 2 : 3); dot(q, KC[s ? 1 : 0], X, Y + 2); } }
			}
		}
		return o;
	}));
	const smoke = dark ? ['#8a3a50', '#563064', '#302452'] : ['#f0b8b0', '#c8b4d4', '#b4bce0'];
	puffs = [4, 6, 9, 12].map((r, i) => paint(r * 2, r * 2, (x, y) => hypot(x - r + 0.5, y - r + 0.5) < r - 0.5 && dither(x, y) < [1, 0.85, 0.6, 0.34][i] ? pack(rgb(smoke[min(2, (i + (y > r ? 0 : 1)) >> 1)])) : 0));
	lures = [glow(20, dark ? '#7dfff0' : '#ffffff', dark ? 0.85 : 0.9), glow(26, dark ? '#ffb84c' : '#ffdf9a', 0.75), glow(30, dark ? '#ff6a3a' : '#ffb070', 0.7)];
	rings = [1, 1, 2, 3, 4, 5].map((z) => paint(z, z, (x, y) => z < 3 || (x % (z - 1) < 1) !== (y % (z - 1) < 1) ? pack([224, 255, 248]) : 0));
	dots = dark ? ['#7dfff0', '#ff7ad0', '#b4a0ff'] : ['#1a9fc0', '#d8589c', '#7a68c8'];
}

// Where the fish and the jellyfish start
function settle() {
	const rand = row(4242);
	shoals.length = jelly.length = 0;
	// kind, side, height in screens, place, how far it swims, count, spread
	for (const [kind, side, y, u, reach, count, spread] of [[0, 0, 0.42, 0.62, 0.3, 1, 1], [1, 1, 0.66, 0.55, 0.3, 0.7, 0.7], [0, 1, 0.2, 0.3, 0.2, 0.5, 0.6], [5, 0, 0.6, 0.68, 0.18, 0.13, 0.9], [6, 0, 0.55, 0.36, 0.3, 0.13, 0.8], [6, 1, 0.58, 0.4, 0.3, 0.07, 0.5], [4, 1, 0.7, 0.72, 0.12, 0.13, 0.5], [4, 0, 0.64, 0.82, 0.1, 0.07, 0.4],
		[2, 0, 1.2, 0.5, 0.3, 1, 1], [2, 1, 1.56, 0.5, 0.25, 0.8, 0.8], [5, 1, 1.1, 0.4, 0.3, 0.13, 0.6], [3, 0, 2.36, 0.5, 0.25, 0.7, 1], [3, 1, 2.2, 0.5, 0.2, 0.6, 0.9], [3, 1, 3.1, 0.4, 0.25, 0.5, 0.8]]) {
		const m = side ? mR : mL, n = ceil(FISH * count * min(1, m / 110)), s = { kind, x: side ? hi - m * u : lo + m * u, y: y * V, at: (rand() - 0.5) * m * reach, reach: m * reach, dir: rand() < 0.5 ? -1 : 1, v: 0, n, px: new Float32Array(n), py: new Float32Array(n), hit: false };
		s.v = s.dir;
		for (let i = 0; i < n; i++) { const a = i * 2.4, r = sqrt((i + 0.3) / n); s.px[i] = cos(a) * r * spread * clamp(m * 0.24, 12, 40); s.py[i] = sin(a) * r * spread * V * 0.07; }
		shoals.push(s);
	}
	const spots = [[1, 0.42, 1.84, 0, 2], [0, 0.78, 1.1, 1, 1], [0, 0.34, 1.68, 2, 1], [0, 0.62, 2.16, 2, 2], [1, 0.14, 1.4, 1, 0], [1, 0.2, 2.06, 0, 0], [1, 0.8, 1.2, 2, 0], [0, 0.72, 2.75, 0, 0]];
	for (const [side, u, y, color, size] of spots.slice(0, JELLYFISH)) jelly.push([side ? hi - mR * u : lo + mL * u, y * V, color, size, rand() * 6]);
}

/* ── Bubbles ── */
const MAXB = 120, bx = new Float32Array(MAXB), by = new Float32Array(MAXB), bv = new Float32Array(MAXB), bs = new Uint8Array(MAXB), bl = new Float32Array(MAXB);
let nextB = 0, owed = 0, lit = '', stale = false;
function bubble(x, y, v, s) { const i = nextB++ % MAXB; bx[i] = x; by[i] = y; bv[i] = v; bs[i] = s; bl[i] = 5; }

const alpha = (v) => { g.globalAlpha = v; };
const put = (s, x, y) => g.drawImage(s, round(x), round(y));
const seen = (y, r) => y > -r && y < V + r;

function frame(now) {
	requestAnimationFrame(frame);
	if (stale) { stale = false; build(); }
	if (!ready || now - last < 38) return;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	const d = dt * SPEED * (reduced ? 0.25 : 1);
	time = (time + d) % 62831.85;
	// Down with the chat, slowly, and up again for a new one
	const go = (PREVIEW_DEPTH > 0 ? PREVIEW_DEPTH : want) - depth;
	depth += clamp(go * 0.5, -0.09, 0.07) * dt * DIVE_SPEED;
	if (abs(go) < 0.0004) depth += go;
	cam = depth * 3 * V;
	const on = busy !== '' && !reduced;
	think += ((on && busy !== 'writing' ? 1 : 0) - think) * min(1, dt * 1.6);
	write += ((on && busy === 'writing' ? 1 : 0) - write) * min(1, dt * 1.1);
	scene(d, dt);
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(stage, 0, 0, W * P * dpr, V * P * dpr);
}

function scene(d, dt) {
	const top = round(cam), C = dark ? SEA.dark : SEA.light;
	alpha(1);
	g.drawImage(sea, 0, -top);
	put(far[0].pic, 0, -cam * 0.6);
	put(far[1].pic, 0, -cam * 0.8);
	// The whale crosses slowly behind everything near
	const wy = V * 0.42 - (cam - V * 1.02) * 0.9, ww = whale[0].width, span = W + ww * 2;
	if (seen(wy, 80)) put(whale[floor(time * 2.2) & 7], (lo + mL * 0.08 + ww + time * 1.5) % span - ww, wy + sin(time * 0.4) * 3);
	// Strange lights far down: a long chain of them that winds
	if (cam > V * 2.1) for (let s = 0; s < 2; s++) for (let i = 0; i < 34; i++) {
		const a = time * 0.25 + i * 0.16 + s * 3, x = (s ? hi - mR * 0.5 : lo + mL * 0.52) + sin(a) * mL * 0.3 + i * 0.5, y = V * (3.14 + s * 0.06) + i * 1.5 + cos(a * 1.3) * 12 - cam;
		alpha(0.45 + 0.55 * max(0, sin(time * 1.4 - i * 0.35 + s)));
		dot(g, dots[i % 7 ? s : 2], x, y, i % 7 ? 1 : 3, i % 7 ? 2 : 3);
	}
	alpha(1);
	if (cam < V * 1.5) {
		if (dark) g.globalCompositeOperation = 'lighter';
		for (let n = 0; n < 3; n++) { alpha(SUNLIGHT * (0.62 + 0.38 * sin(time * (0.23 + n * 0.07) + n * 2.2))); g.drawImage(shafts[n], 0, -top); }
		g.globalCompositeOperation = 'source-over';
		alpha(1);
	}
	if (cam < 20) {
		const bp = (time * 5 + 40) % (W * 2.6);  // now and then a boat above
		if (bp < W + 80) put(boat, W - bp, -2 - cam + sin(time) * 1);
	}
	// The smoke of the vents rises behind them
	for (const [x, y, k] of vents) {
		if (!seen(y - cam, 120)) continue;
		for (let i = 9; i >= 0; i--) { const p = (time * 0.07 + i / 10) % 1, q = puffs[min(3, floor(p * 4))], a = p * 9 + x; put(q, x + sin(a) * (1 + p * 8) + p * 12 - q.width / 2, y - cam - p * 74 * k - q.height / 2 + 2); }
	}
	put(near.pic, 0, -top);
	for (const [x, y, k] of vents) if (seen(y - cam, 40)) { alpha(0.75 + 0.25 * sin(time * 1.7 + x)); put(lures[2], x - 30, y - cam - 30); }
	for (const [x, y] of lamps) if (seen(y - cam, 60)) { alpha(0.7 + 0.2 * sin(time * 0.9) + 0.1 * sin(time * 3.7)); put(lures[1], x - 26, y - cam - 26); }
	alpha(1);
	for (const [x, y, tall, v] of kelps) {
		const s = kelp[v][floor(time * 2.4 + x * 0.3) % 12], a = round(tall * V);
		if (seen(y - cam - a / 2, a)) { const cut = clamp(a, 1, s.height); g.drawImage(s, 0, s.height - cut, 52, cut, x - 26, round(y - cam - cut), 52, cut); }
	}
	if (cam < 20) {
		g.drawImage(ripples[floor(time * 5) & 15], 0, -top);
	}
	const ty = V * 0.13 + sin(time * 0.3) * 8 - cam;
	if (seen(ty, 60)) put(turtle[floor(time * 2.6) % 6], (lo + mL * 0.42 + time * 5) % (W + 120) - 60, ty);

	for (const [x, y, c, s, ph] of jelly) {
		const sy = y + sin(time * 0.16 + ph) * 16 - cam;
		if (!seen(sy, 80)) continue;
		const f = jellies[c][s][floor(time * 3 + ph) & 7];
		if (dark) { alpha(0.4); put(lures[0], x - 20, sy - 22); alpha(1); }
		put(f, x + sin(time * 0.11 + ph * 2) * 7 - f.width / 2, sy - f.height * 0.25);
	}
	swim(d);
	const ay = V * 3.4 + sin(time * 0.5) * 5 - cam;
	if (seen(ay, 80)) {
		const a = angler, k = a.width / 96, x = lo + mL * 0.62 + sin(time * 0.13) * mL * 0.12;
		put(a, x - a.width / 2, ay);
		alpha(0.72 + 0.28 * sin(time * 1.3));
		put(lures[0], x - a.width / 2 + 86 * k - 20, ay + 16 * k - 20);
		alpha(1);
	}
	alpha(dark ? 0.55 : 0.8);
	g.fillStyle = C.snow;
	for (let i = 0; i < SNOW; i++) { const f = 0.7 + hash(i, 1) * 0.6; g.fillRect(round((hash(i, 2) * W + sin(time * 0.2 + i) * 6 + W) % W), round((((hash(i, 3) * V + time * (1 + f * 2) - cam * f) % V) + V) % V), i % 9 ? 1 : 2, 1); }
	alpha(1);
	const clear = mR > 70;  // beside the text it needs no haze
	if (!clear) submarine(d);
	g.drawImage(veil, 0, -top);
	if (clear) submarine(d);
}

function swim(d) {
	for (const s of shoals) {
		s.at += s.v * d * (s.kind > 3 ? 4 : 7);
		if (s.at > s.reach) s.dir = -1; else if (s.at < -s.reach) s.dir = 1;
		s.v += (s.dir - s.v) * min(1, d * 1.8);
		const y = s.y - cam + sin(time * 0.35 + s.x) * 4;
		if (!seen(y, 40)) continue;
		for (let i = 0; i < s.n; i++) {
			// Each turns a little later than the one before
			const late = (i % 7 - 3) * 0.16, q = fishes[s.kind][s.v + late > 0 ? 1 : 0], tail = s.v + late > 0;
			const x = round(s.x + s.at + s.px[i] + sin(time * 0.7 + i) * 2), fy = round(y + s.py[i] + sin(time * 0.9 + i * 1.7) * 1.6), cut = s.kind > 3 ? 3 : 2, sway = sin(time * 7 + i * 2) > 0.3 ? 1 : 0, b = q.width - cut;
			if (tail) { g.drawImage(q, 0, 0, cut, q.height, x, fy + sway, cut, q.height); g.drawImage(q, cut, 0, b, q.height, x + cut, fy, b, q.height); }
			else { g.drawImage(q, b, 0, cut, q.height, x + b, fy + sway, cut, q.height); g.drawImage(q, 0, 0, b, q.height, x, fy, b, q.height); }
		}
	}
}

let spin = 0;
function submarine(d) {
	const k = sub.k, sw = sub[0].width, sh = sub[0].height, room = max(0, mR - sw);
	spin += d * (2.2 + write * 9);
	const x = round(hi - mR + room * 0.24 + write * min(14, room * 0.2) + sin(time * 0.21) * 2.5), y = round(V * (mR > 70 ? 0.25 : 0.54) + sin(time * 0.55) * 3);
	// The searchlight looks down at the ledges, and sweeps while the AI thinks
	const a = 0.5 + sin(time * 0.17) * 0.1 + think * sin(time * 0.95) * 0.62, b = beams[clamp(round((a + 0.2) / 0.05), 0, 27)], lx = x + 99 * k, ly = y + 60 * k;
	alpha((dark ? 0.62 : 0.8) + 0.2 * think);
	put(b, lx, ly - b.height / 2);
	alpha(1);
	put(sub[floor(spin) & 3], x, y);
	// Bubbles: a stream while it writes, otherwise one now and then
	stream = max(0, stream - d * 0.5);
	owed += d * (reduced ? 0.2 : 0.5 + write * (9 + stream * 16) * BUBBLES);
	while (owed > 1) { owed--; const q = Math.random(); bubble(x + 2, y + sh * (0.45 + Math.random() * 0.26), -write * (8 + Math.random() * 18), q < 0.4 ? 1 : q < 0.72 ? 2 : q < 0.93 ? 4 : 5); }
	for (let i = 0; i < MAXB; i++) {
		if (bl[i] <= 0) continue;
		bl[i] -= d; bv[i] *= 1 - min(1, d * 0.9);
		bx[i] += (bv[i] + sin(bl[i] * 5 + i) * 4) * d; by[i] -= (10 + bs[i] * 3.4) * d;
		const r = bs[i], X = round(bx[i]), Y = round(by[i]);
		alpha(min(0.95, bl[i]));
		put(rings[r], X, Y);
	}
	// One sonar ring when the answer is done; the fish it reaches turn
	if (ring >= 0) {
		ring += d / 3.2;
		const R = ring * V * 0.62, cx = ringX, cy = ringY - (cam - ringCam);
		for (let q = 0; q < 2; q++) {
			const r = R - q * 7;
			alpha(clamp((1 - ring) * (q ? 0.35 : 0.85), 0, 1));
			if (r > 3) for (let i = 0, n = ceil(r * 5); i < n; i++) g.fillRect(round(cx + cos(i / n * 6.2832) * r), round(cy + sin(i / n * 6.2832) * r), 1, 1);
		}
		for (const s of shoals) if (!s.hit && hypot(s.x + s.at - cx, s.y - cam - cy) < R) { s.hit = true; s.dir = s.x + s.at > cx ? 1 : -1; if (s.v * s.dir > 0) s.dir = -s.dir; }
		if (ring >= 1) ring = -1;
	}
	alpha(1);
	submarine.x = x + 76 * k; submarine.y = y + 41 * k;
}

function follow(m) {
	if (m.state === 'idle') {
		if (busy && m.ended === 'done' && !reduced) { ring = 0; ringX = submarine.x; ringY = submarine.y; ringCam = cam; for (const s of shoals) s.hit = false; }
		busy = '';
		return;
	}
	busy = m.state;
	stream = min(1, stream + (m.chars || 0) / 120);
}

self.onmessage = (e) => {
	const m = e.data;
	switch (m.type) {
		case 'init':
			canvas = m.canvas;
			ctx = canvas.getContext('2d', { alpha: false });
			column = m.column || null;
			reduced = !!m.reducedMotion;
			dark = !m.theme || m.theme.dark !== false;
			w = m.width; h = m.height; dpr = min(2, m.dpr || 1);
			stale = true;
			requestAnimationFrame(frame);
			break;
		case 'resize': w = m.width; h = m.height; dpr = min(2, m.dpr || 1); stale = true; break;
		case 'layout': { const was = JSON.stringify(column); column = m.column || null; stale ||= was !== JSON.stringify(column); break; }
		case 'theme': if (dark === (m.dark === false)) { dark = !dark; stale = true; } break;
		case 'motion': reduced = !!m.reducedMotion; break;
		case 'activity': follow(m); break;
		case 'context': {
			const n = m.exactTokens ?? m.estimatedTokens;
			if (m.messages === 0) want = 0; else if (n >= 0) want = Math.pow(clamp(n / BOTTOM_TOKENS, 0, 1), 0.65);
			break;
		}
		case 'mousedown':  // a few bubbles from a tap beside the chat
			if (!reduced && abs(m.x / P - mid) > half) for (let i = 0; i < 5; i++) bubble(m.x / P + i * 2 - 4, m.y / P + i % 3 * 3, 0, 1 + i);
			break;
	}
};
