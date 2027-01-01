/**
 * Title: Balloon Morning
 * Description: Hot air balloons over a valley of tall rock towers, in pixel art: lanterns before sunrise in Dark, striped in the morning sun in Light. A burner flickers while the AI thinks, they fire in turn and the big one rises while it writes, and all glow once when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED        = 1;     // how fast the balloons drift and bob (0-3)
const BALLOON_SIZE = 1;     // size of the balloons (0.5-1.5)
const FAR_BALLOONS = 6;     // small balloons far away, beside the text (0-6)
const RISE         = 0.1;   // how far the big balloon rises while the AI writes, as a share of the height (0-0.25)
const REST_GLOW    = 0.68;   // how much the balloons glow while nothing happens, in Dark (0-1)
const BURN_EVERY   = 14;    // average seconds between burners while the AI rests; 0 for none (0-120)
const BIRDS_EVERY  = 55;    // average seconds between flocks of birds; 0 for none (0-300)
const HORIZON      = 0.76;  // where the valley floor starts, as a share of the height (0.6-0.9)
const ROCKS        = 1;     // height of the rock towers (0.5-1.5)
const MIST         = 0.6;   // strength of the mist between the towers (0-1)
const STARS        = 110;   // stars, in Dark only (0-200)
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const LOOKERS      = true;  // people with a lantern who watch from the rim
const FOLLOW_THEME = true;  // take the stripes of the balloons from the theme's accents
const COLOR_A      = '#ffa23e';  // stripes of the big balloon
const COLOR_B      = '#ee5470';  // the second color
const COLOR_C      = '#3fbdb8';  // the third color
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

const BIG = 4, MAX = 16, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const { floor, round, max, min, abs, sin, ceil, hypot, pow, exp } = Math;
const arr = () => new Float32Array(MAX);
const bx = arr(), by = arr(), bd = arr(), glow = arr(), burn = arr(), flame = arr(), phase = arr(), alpha = arr();
const cold = [], hot = [], halo = [];
let canvas, ctx, w = 0, h = 0, dpr = 1, P = 4, W = 0, H = 0, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, count = 0;
let back = null, front = null, mist = null, state = 'idle', lift = 0, turn = 0, turnWait = 0, restWait = 6, birdWait = 16, bird = -1, finale = 0;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// A color under colored light
const tint = (c, a, b, d, up) => [c[0] * a + up, c[1] * b, c[2] * d + up * 2];
const list = (s) => s.split(' ').map(rgb);
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// Soft noise along a line, and over a plane
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
// The threshold of the dither at a pixel, from 0 to 1
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// The palettes: sky from the top down to the sun, and the rocks from shadow to rim light
const DARK = {
	sky: list('#0c0a26 #120e33 #1a1342 #261850 #381d5c #502362 #702c62 #99395a #c64e48 #ec7438 #ffa04a #ffd07c'),
	far: list('#43275f #522c62 #6b3462 #94455c #d06c4c'),
	mid: list('#26194a #331f53 #48275a #6c3358 #a84b4c #f28c4a'),
	near: list('#110c2a #1a1237 #281846 #3f2150 #6b2f50 #b85044 #ffab5c'),
	floor: list('#7a3358 #54285a #3a1f52 #291848 #1c123a #120d2b'),
	haze: rgb('#5a2a62'), bush: list('#0c0a20 #171333 #2c2246'), calm: rgb('#22183e')
};
const LIGHT = {
	sky: list('#8fcdf2 #a2d6f4 #b5dff5 #c7e7f5 #d8eef3 #e6f2ec #f3f3e2 #fbf0d6 #ffeaC4 #ffe2b0 #ffd99c #fff3cf'),
	far: list('#d9bccb #e4c5c8 #f0d1c2 #f9dfc4 #fff0d6'),
	mid: list('#b98ba6 #cf9a9f #e4ab8c #f1c094 #fbd8ab #ffeecb'),
	near: list('#80567c #9f6583 #c67870 #df9062 #f0ae72 #fbd096 #ffedc4'),
	floor: list('#fdeed6 #fce5c4 #fbdcb4 #f9d3a8 #f4c8a0 #ebb89a'),
	haze: rgb('#fbe6d0'), bush: list('#4f6a5c #6f8a62 #a5b071'), calm: rgb('#fff6e6')
};

// Laid out from the window alone, so the picture is the same on every page.
// The text needs up to 464 px on both sides of its center, and an open sidebar moves that to the right by 130
const room = () => w / 2 - 594;
const side = (px) => smooth(-40, max(160, room() * 0.28), abs(px - w / 2) - (w < 1100 ? 9999 : px < w / 2 ? 520 : 594));

function vivid(c, s, l) {
	const a = max(...c), b = min(...c), k = a - b || 1;
	return c.map((v) => 255 * clamp(l + ((v - b) / k - 0.5) * s, 0, 1));
}

function plane(W, H) {
	const c = new OffscreenCanvas(max(1, W), max(1, H)), g = c.getContext('2d');
	return { c, g, img: g.createImageData(c.width, c.height), W: c.width, H: c.height };
}
function put(p, x, y, c, a) {
	if (x < 0 || y < 0 || x >= p.W || y >= p.H) return;
	const i = (y * p.W + x) * 4, d = p.img.data;
	d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a;
}
function done(p) { p.g.putImageData(p.img, 0, 0); return p.c; }

// Behind the text everything moves toward one quiet tone
function calmDown(p) {
	const pal = dark ? DARK : LIGHT, d = p.img.data, cap = dark ? 58 : 219;
	for (let x = 0; x < p.W; x++) {
		if (side(x * P - 100) * side(x * P + 100) >= 1) continue;
		for (let y = 0; y < p.H; y++) {
			const i = (y * p.W + x) * 4;
			if (!d[i + 3]) continue;
			// An uneven edge, in long flat shapes like mist on the ground
			const k = floor((CALM_CHAT ? TEXT_CALM : 0) * (1 - side(x * P + (field(x / 30, y / 3, 55) - 0.5) * 200)) * 10 + grain(x, y)) / 10;
			const l = (max(d[i], d[i + 1], d[i + 2]) + min(d[i], d[i + 1], d[i + 2])) / 2;
			const t = (dark ? (l > cap ? 1 - cap / l : 0) : l < cap ? (cap - l) / (250 - l) : 0) * k;
			const to = dark ? [26, 2, 46] : pal.calm;
			for (let c = 0; c < 3; c++) d[i + c] += (to[c] - d[i + c]) * t;
			for (let c = 0; c < 3; c++) d[i + c] += (pal.calm[c] - d[i + c]) * k * (dark ? 0.42 : 0.24) * smooth(0.3, 0.65, y / p.H);
		}
	}
}

// One rock: a cap, a cliff of buttresses with ledges, and a skirt of rubble. The sun is on the right
function rock(p, x0, top, half, cliff, ground, pal, seed, haze, hazeTo) {
	const n = pal.length - 1, cell = clamp(half * 0.34, 3, 9), reach = ceil(half + (ground - top) * 1.3);
	for (let x = floor(x0 - reach); x <= x0 + reach; x++) {
		if (x < 0 || x >= p.W) continue;
		const crown = floor(wave(floor(x / max(2, half * 0.2)) * 1.7, seed) * max(1.5, half * 0.16));
		for (let y = top + crown; y < ground; y++) {
			const d = y - top, low = d - cliff;
			const ledge = floor(clamp(d / cliff, 0, 1) * 3.99);
			let wide = half * (0.84 + ledge * 0.07) + (hash(floor(y / 3), seed) - 0.5) * min(3, half * 0.22);
			if (d < cliff * 0.07 + 1) wide = half * 0.9;
			if (low > 0) wide += low * 0.42 + low * low / (cliff * 1.5);
			const off = x - x0;
			if (abs(off) > wide) continue;
			const nx = off / wide, edge = wide - off;
			let tone;
			if (low <= 0) {
				const q = x / cell + wave(x / cell / 2.1, seed + 4) * 1.3 + (hash(floor(y / 7), seed + 5) - 0.5) * 0.24 + seed * 0.37, f = q - floor(q);
				tone = 0.3 + nx * 0.2 + (f - 0.4) * 0.42 * (0.6 + hash(floor(q), seed + 9) * 0.8);
				if (f < 0.14) tone -= 0.16;
				tone += (hash(floor((y + wave(x / 17, 3) * 4) / 3), 77) - 0.5) * 0.24;
				if (d < crown + 1.2) tone += 0.3;
				if (ledge !== floor(clamp((d - 1) / cliff, 0, 1) * 3.99)) tone += 0.16;
			} else {
				tone = 0.24 + nx * 0.26 + (field((x - nx * low * 0.7) / 3.5, y / 9, seed) - 0.5) * 0.34;
				if (hash(x, y * 7 + seed) > 0.94) tone += 0.15;
			}
			if (edge < 1.6) tone = low <= 0 ? 1 : tone + 0.3 * max(0, 1 - low / cliff * 2);
			else if (edge < 3.2 && low <= 0) tone += 0.24;
			const c = pal[clamp(floor(tone * n + grain(x, y)), 0, n)];
			const fog = floor(haze * smooth(0, 1, (y - top) / (ground - top)) * 6 + grain(x, y)) / 6;
			put(p, x, y, fog > 0 ? mix(c, hazeTo, min(1, fog)) : c);
		}
	}
}

function bush(p, x0, y0, r, pal, seed) {
	for (let y = -r; y <= 0; y++) for (let x = -r * 1.5; x <= r * 1.5; x++) {
		const q = hypot(x / 1.45, y * 1.15) + (hash(round(x + 50), y + seed) - 0.5) * 1.6;
		if (q < r) put(p, round(x0 + x), y0 + y, pal[clamp(floor((x / r - y / r) * 0.9 + 0.5 + grain(round(x0 + x), y0 + y)), 0, 2)]);
	}
}

function land() {
	const pal = dark ? DARK : LIGHT, hor = round(H * HORIZON), sunX = W * 0.9, sky = pal.sky, n = sky.length - 1;
	const s = clamp(room() / (h * 0.5), 0.42, 1);
	let p = plane(W, H);
	// Sky: bands from night to the burning horizon, hottest where the sun will come up
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const v = y / hor, near = exp(-pow((x - sunX) / (H * 0.95), 2)), far = hypot((x - sunX) / 1.7, y - hor) / H;
		const wide = 1 - smooth(0.16, 0.5, abs(x / W - 0.5));
		let t;
		if (dark) t = pow(v, 1.9) * (6.6 + 2.2 * side(x * P) + near) + near * pow(v, 5) * 2.2;
		else t = pow(v, 1.3) * 7.4 * (1 - wide * 0.3) + max(0, 1 - far / 0.5) * 3.2 + wide * 3.2;
		// Thin clouds, lit from below
		const streak = field(x / 46 + y / 30, y / 3.4, 400) * smooth(0.3, 0.6, v) * smooth(1.02, 0.86, v);
		if (streak > 0.6) t += dark ? (streak > 0.68 ? 1.5 : 0.7) : (streak > 0.68 ? 1.9 : 1);
		put(p, x, y, sky[clamp(floor(t + grain(x, y)), 0, n)]);
	}
	if (dark) for (let i = 0; i < STARS * min(1, w / 1100); i++) {
		const x = floor(hash(i, 1) * W), y = floor(pow(hash(i, 2), 1.5) * hor * 0.62), b = hash(i, 3), c = mix(sky[3], [255, 236, 214], 0.25 + b * 0.6 * (1 - y / hor));
		put(p, x, y, c);
		if (b > 0.93 && side(x * P) > 0.5) for (let k = -1; k < 2; k += 2) { put(p, x + k, y, mix(c, sky[2], 0.6)); put(p, x, y + k, mix(c, sky[2], 0.6)); }
	}
	const mids = [[0.03, 0.3, 0.06], [0.135, 0.2, 0.022], [0.215, 0.25, 0.045], [0.315, 0.12, 0.05], [0.44, 0.08, 0.03], [0.58, 0.09, 0.055], [0.69, 0.14, 0.03], [0.775, 0.27, 0.05], [0.94, 0.22, 0.04]];
	const order = hor + round(H * 0.045);
	// The valley floor
	for (let y = hor; y < H; y++) for (let x = 0; x < W; x++) {
		const v = (y - hor) / (H - hor), bump = field(x / 26, y / 2.5, 900) - 0.5;
		put(p, x, y, pal.floor[clamp(floor(pow(v, 0.7) * 4.6 + bump * 3 + 0.25 - exp(-pow((x - sunX) / H / 0.5, 2)) * (1 - v) * 1.4 + grain(x, y) * 0.5), 0, 5)]);
	}
	const shade = (x, tall, half) => {
		for (let y = order - 2; y < order + H * 0.05; y++) for (let k = half; k > -tall * 1.3; k--) {
			const X = round(x + k - (y - order) * 2.5), v = (y - order) / (H * 0.05), end = 1 + k / (tall * 1.3);
			if (abs(v - 0.35) < 0.36 * min(1, end * 1.2) && X >= 0 && X < W) put(p, X, y, pal.floor[dark ? 4 : 3 + (grain(X, y) < end * 0.7)]);
		}
	};
	// A river that winds through the valley and holds the light of the sky
	for (let y = hor + 1; y < H; y++) {
		const v = (y - hor) / (H - hor), mid = W * 0.73 + sin(v * 5.2 + 0.5) * W * 0.07 * (0.3 + v) + v * W * 0.02, wide = 1 + v * v * H * 0.055 + v * 4;
		for (let x = floor(mid - wide); x <= mid + wide; x++) {
			const rim = abs(x - mid) > wide - 1.2;
			put(p, x, y, rim ? pal.near[dark ? 1 : 2] : sky[clamp(floor((dark ? 9.6 - v * 3.4 : 1 + v * 2) + (hash(floor(x / 5), y) - 0.5) * 2 + grain(x, y)), 0, n)]);
		}
	}
	mids.forEach(([x, tall, half]) => shade(W * x, H * tall * ROCKS, H * half));
	// Far buttes along the whole horizon, then the middle ones, low behind the text
	for (let i = 0; i < 15; i++) {
		const x = W * (i + 0.2 + hash(i, 11) * 0.6) / 15, tall = H * (0.05 + hash(i, 12) * 0.075) * ROCKS, half = H * (0.012 + hash(i, 13) * 0.04);
		rock(p, x, round(hor - tall), half, tall * 0.55, hor + 1, pal.far, 20 + i, 0.5, pal.haze);
	}
	mids.forEach(([x, tall, half], i) => {
		const top = round(hor - H * tall * ROCKS), c = H * half * (0.6 + 0.4 * s);
		rock(p, W * x, top, c, (order - top) * 0.6, order + round(H * 0.012 * hash(i, 5)), pal.mid, 40 + i, 0.55, pal.haze);
	});
	calmDown(p);
	back = done(p);

	// The towers close by, at the edges, and the ground in front
	p = plane(W, H);
	const g1 = H + 2;
	const nears = [[0.43 * s, 0.6, 0.018, 1], [0.31 * s, 0.5, 0.04, 1], [0.1 * s, 0.4, 0.105, 1], [0.42 * s, 0.66, 0.03, 0], [0.3 * s, 0.56, 0.02, 0], [0.06 * s, 0.47, 0.1, 0]];
	nears.forEach(([x, top, half, left], i) => {
		if (s < 0.6 && i % 3 === 0) return;
		const t = round(H - H * (1 - top) * ROCKS);
		rock(p, left ? H * x : W - H * x, t, H * half * (0.5 + 0.5 * s), (g1 - t) * 0.62, g1, pal.near, 60 + i, 0.4, dark ? pal.near[1] : pal.haze);
	});
	let rim = 0;
	for (let x = 0; x < W; x++) {
		const e = min(x, W - x) / H, top = H * (w < 1100 ? 0.95 : 0.915 + 0.13 * smooth(0.12 * s, 0.62 * s, e)) + wave(x / 9, 8) * 4 - wave(x / 31, 9) * 5;
		if (x === round(W - H * 0.27 * s) + 6) rim = floor(top);
		for (let y = floor(top); y < H; y++) put(p, x, y, pal.near[clamp(floor((y - top < 1.5 ? (dark ? 3.6 : 5) : (dark ? 1.3 : 3.8) - (y - top) / H * 16 + field(x / 13, y / 2.2, 70) * 2.6 - 0.8) + 0.2 + grain(x, y) * 0.6), 0, 6)]);
		if (hash(x, 21) > 0.93) bush(p, x, floor(top) + 2, 2 + floor(hash(x, 22) * 4 * (1 - e * 0.5)), pal.bush, x);
	}
	if (LOOKERS) {
		// Two grown-ups, a child who points, and their lantern
		const x0 = round(W - H * 0.27 * s), paint = { h: [66, 34, 48], s: [230, 158, 116], a: [206, 62, 84], b: [48, 128, 150], c: [240, 170, 66], t: [66, 52, 88] };
		['.hh....hh', '.ss....ss', 'aaaa..bbbb.hh', 'aaaa..bbbb.ss.c', 'saas..sbbs.ccc', '.tt....tt..cc', '.tt....tt..tt', '.tt....tt..tt'].forEach((line, y) => [...line].forEach((m, x) => m !== '.' && put(p, x0 + x, rim - 7 + y, dark ? tint(paint[m], 0.7 + x * 0.02, 0.6, 0.75, 14) : paint[m])));
		for (let y = -4; y < 5; y++) for (let x = -5; x < 6; x++) {
			const q = hypot(x, y);
			if (q < 1.2 || (dark && q < 4 * grain(x + 8, y + 8))) put(p, x0 + 18 + x, rim - 1 + y, q < 1.2 ? [255, 232, 150] : [226, 120, 66]);
		}
	}
	calmDown(p);
	front = done(p);

	// Mist between the two, a strip that repeats
	p = plane(W, round(H * 0.16));
	for (let y = 0; y < p.H; y++) for (let x = 0; x < W; x++) {
		const v = y / p.H, ends = min(1, x / 40, (W - x) / 40);
		const m = sin(v * 3.14) * (wave(x / 34, 91) * 0.7 + field(x / 15, y / 4, 92) * 0.6) * ends;
		if (m * 1.25 - 0.4 > grain(x, y) * 0.5) put(p, x, y, dark ? mix(pal.haze, pal.sky[7], 0.35) : [255, 250, 238], 255);
	}
	calmDown(p);
	mist = done(p);
}

// The envelope's half-width at v, from the crown (0) to the mouth (1)
function girth(v) {
	if (v < 0.43) return Math.sqrt(max(0, 1 - pow((0.43 - v) / 0.43, 2)));
	const k = (v - 0.43) / 0.57;
	return 0.17 + 0.83 * pow(Math.cos(k * 1.5708), 0.86) * (1 - k * 0.12);
}

// A balloon of D pixels across, twice: as the sky lights it, and lit by its own burner
function sew(i, D, look, cols) {
	const R = D / 2, tall = round(D * 1.14), gap = max(2, round(D * 0.17)), bw = max(3, round(D * 0.085)), bh = max(2, round(D * 0.105));
	const full = tall + gap + bh + 2, size = ceil(D) + 4, mid = floor(size / 2);
	const gores = D < 26 ? 5 : D < 60 ? 8 : 12, cream = cols[3];
	for (let lit = 0; lit < 2; lit++) {
		const p = plane(size, full);
		for (let y = 0; y < tall; y++) {
			const v = (y + 0.5) / tall, r = R * girth(v);
			for (let x = -ceil(r); x <= r; x++) {
				const u = (x + 0.0) / max(1, r);
				if (abs(u) > 1) continue;
				const turnU = Math.asin(u) / Math.PI + 0.5, q = turnU * gores, g = floor(q), f = q - g;
				const zig = abs(f - 0.5) * 0.1;
				let c;
				if (look === 0) {  // gores with a zigzag belt
					c = cols[g & 1 ? 3 : 0];
					const b = v + zig;
					if (b > 0.4 && b < 0.62) c = b < 0.44 || b > 0.58 ? cream : b > 0.475 && b < 0.545 ? cols[2] : cols[1];
					if (v < 0.07) c = cols[1];
				} else if (look === 1) c = cols[[2, 3, 1, 0][((floor(q + v * 5.5) % 4) + 4) % 4]];  // a spiral
				else if (look === 2) c = cols[[1, 1, 0, 3][floor((v + zig * 1.4) * 13) % 4]];  // chevrons
				else c = g & 1 ? cols[2] : v > 0.34 && v < 0.5 ? cols[0] : cols[3];
				if (v > 0.93) c = cols[look === 1 ? 1 : 2];
				const light = u * 0.62 + (0.42 - v) * 0.5, limb = u * u, seam = D > 50 && look !== 1 && f < gores / (D * 1.5);
				let tone, to;
				if (lit) {
					const near = exp(-pow((1 - v) * (dark ? 1.3 : 1.55), 2)) * (1 - limb * 0.6);
					tone = floor((near * 0.92 + (dark ? 0.06 : 0.1)) * 6 + grain(x + 64, y)) / 6;
					to = mix(mix(c, [255, 196, 96], dark ? 0.12 : 0.05), dark ? (tone > 0.75 ? [255, 236, 158] : [255, 196, 84]) : [255, 240, 170], tone * 0.9);
					const dim = floor((limb * 0.5 + max(0, 0.55 - v) * 0.8) * 6 + grain(x + 64, y)) / 6;
					to = mix(to, dark ? tint(c, 0.72, 0.24, 0.3, 8) : mix(c, [120, 50, 110], 0.5), clamp(dim, 0, 1) * 0.85);
					if (seam) to = mix(to, [150, 50, 50], 0.28);
				} else {
					tone = floor((light * 0.5 + 0.5) * 5 + grain(x + 64, y)) / 5;
					if (dark) { to = mix(tint(c, 0.4, 0.2, 0.44, 12), c, clamp(tone, 0, 1) * 0.3); if (u > 0.8 && v > 0.15) to = mix(to, [255, 150, 84], 0.6); }
					else to = tone < 0.55 ? mix(c, [112, 62, 132], (0.55 - tone) * 0.95) : mix(c, [255, 250, 226], (tone - 0.55) * 0.6);
					if (seam) to = mix(to, dark ? [20, 12, 50] : [110, 50, 90], 0.25);
				}
				put(p, mid + x, y + 1, to);
			}
		}
		// Skirt, ropes, burner, basket and the people in it
		const mouth = max(1, round(R * 0.17)), y0 = tall + 1, yb = y0 + gap, rope = dark ? (lit ? [214, 130, 74] : [88, 58, 96]) : [122, 84, 84];
		const wood = dark ? (lit ? [list('#5c2c2c #94502e #d98a44')] : [list('#24183c #40264a #7c4450')])[0] : list('#7c4636 #aa6a40 #dca066');
		for (let y = 0; y < gap; y++) {
			const k = y / gap, half = round(mouth + (bw - 1 - mouth) * k);
			put(p, mid - half, y0 + y, rope); put(p, mid + half, y0 + y, rope);
			if (D > 40) { put(p, mid - round(half * 0.5), y0 + y, mix(rope, wood[0], 0.4)); put(p, mid + round(half * 0.5), y0 + y, mix(rope, wood[0], 0.4)); }
		}
		const folk = D < 26 ? 0 : D < 60 ? 2 : 4, hs = D < 60 ? 1 : 2;
		for (let k = 0; k < folk; k++) {
			const px = mid - bw + 2 + round((k + 0.25) * (bw * 2 - 2) / folk), up = k % 3 === 1 ? 1 : 0, skin = dark ? (lit ? [255, 188, 120] : [140, 84, 96]) : [214, 142, 104], coat = mix(cols[k % 3], [30, 16, 50], dark && !lit ? 0.6 : 0.2);
			for (let a = 0; a < hs; a++) {
				for (let b = 0; b < hs; b++) put(p, px + a, yb - hs - 1 - up + b, skin);
				for (let b = 0; b < 2 + up; b++) put(p, px + a, yb - 1 - up + b, coat);
				if (hs > 1) put(p, px + a, yb - hs - 2 - up, mix(coat, [20, 10, 30], 0.5));
			}
		}
		for (let y = 0; y < bh; y++) for (let x = -bw; x <= bw; x++) {
			if (y === bh - 1 && abs(x) === bw) continue;
			const weave = (x + (y >> 1)) & 1;
			put(p, mid + x, yb + y, y === 0 ? wood[2] : x > bw - 2 ? wood[2] : x < -bw * 0.4 ? wood[weave ? 0 : 1] : wood[weave ? 1 : y & 1 ? 2 : 1]);
		}
		(lit ? hot : cold)[i] = done(p);
	}
	const G = round(D * 1.9), p = plane(G, G);
	if (dark) for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
		const q = 1 - hypot(x - G / 2, y - G / 2) / (G / 2);
		const a = floor(max(0, q) * 7 + grain(x, y)) / 7;
		if (a > 0) put(p, x, y, [255, 128, 84], a * 120);
	}
	halo[i] = done(p);
}

function build() {
	if (!ctx || !w || !h) return;
	P = PIXEL; W = ceil(w / P); H = ceil(h / P);
	const c = FOLLOW_THEME && theme && theme.colors, s = dark ? 0.86 : 0.8, l = dark ? 0.6 : 0.56;
	const cols = [rgb(c ? c.accent : COLOR_A), rgb(c ? c.accent2 : COLOR_B), rgb(c ? c.accent3 : COLOR_C)].map((k) => vivid(k, s, l));
	cols.push(dark ? [255, 214, 150] : [255, 246, 226]);
	land();
	const m = room(), wide = m > 90, big = (wide ? min(h * 0.345, m * 0.86) : min(w * 0.4, h * 0.22)) * BALLOON_SIZE;
	const spots = wide
		? [[w - m * 0.49, 0.33, 1], [m * 0.44, 0.29, 0.72], [w - m * 0.86, 0.62, 0.4], [m * 0.86, 0.56, 0.3]]
		: [[w * 0.76, 0.2, 1], [w * 0.16, 0.34, 0.6], [w * 0.55, 0.68, 0.42], [w * 0.14, 0.7, 0.3]];
	count = BIG + min(wide ? m > 300 ? 6 : 3 : 0, FAR_BALLOONS);
	for (let i = 0; i < count; i++) {
		if (i < BIG) { bx[i] = spots[i][0]; by[i] = h * spots[i][1]; bd[i] = big * spots[i][2]; } else {
			// From the left edge, or from the right one when negative, in shares of the margin
			const k = i - BIG, a = [0.88, -0.93, -0.05, 0.2, -0.95, 0.7][k];
			bx[i] = a * m + (a < 0 ? w : 0); by[i] = h * [0.13, 0.12, 0.13, 0.09, 0.44, 0.46][k]; bd[i] = max(20, h * [0.05, 0.045, 0.04, 0.04, 0.03, 0.026][k] * (0.5 + m / h));
		}
		alpha[i] = wide ? 1 : i ? 0 : 0.27;
		phase[i] = hash(i, 51) * 6.28;
		sew(i, max(5, round(bd[i] / P)), i < BIG ? i : (i * 3) % 4, i < BIG ? cols : cols.map((k) => mix(k, dark ? DARK.haze : LIGHT.haze, 0.2)));
	}
}

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

function light(i, seconds) { burn[i] = max(burn[i], seconds); }

function drawBalloon(i, dt) {
	if (!alpha[i]) return;
	const big = i < BIG, slow = time * (big ? 1 : 0.7), s = P * dpr, c = cold[i];
	burn[i] = max(0, burn[i] - dt);
	flame[i] += ((burn[i] > 0 ? 1 : 0) - flame[i]) * min(1, dt * 7);
	const rest = dark ? REST_GLOW * (0.9 + 0.1 * sin(slow * 0.5 + phase[i])) : 0;
	const want = burn[i] > 0 ? 1 : rest;
	glow[i] += (want - glow[i]) * min(1, dt * (want > glow[i] ? 1.9 : 0.75));
	const x = bx[i] + sin(slow * 0.07 + phase[i]) * (big ? bd[i] * 0.07 : 26);
	const y = by[i] + sin(slow * 0.33 + phase[i] * 2) * (big ? 7 : 3) - glow[i] * (big ? 5 : 2) - (i === 0 ? lift * RISE * h : big ? lift * RISE * h * 0.22 : 0);
	const X = round(x * dpr - c.width * s / 2), Y = round(y * dpr - bd[i] * 0.57 * dpr), ww = c.width * s, hh = c.height * s;
	if (dark) {
		ctx.globalAlpha = alpha[i] * glow[i];
		const g = halo[i], z = g.width * s;
		ctx.drawImage(g, X + round((ww - z) / 2), Y + round((c.width * 0.6) * s - z / 2), z, z);
	}
	ctx.globalAlpha = alpha[i];
	ctx.drawImage(c, X, Y, ww, hh);
	ctx.globalAlpha = alpha[i] * glow[i];
	ctx.drawImage(hot[i], X, Y, ww, hh);
	if (flame[i] < 0.2) return;
	// The flame, a few pixels that lick up into the mouth
	const D = c.width - 4, mid = floor(c.width / 2), foot = round(D * 1.14) + 1 + round(D * 0.1), tall = max(2, D * 0.21 * flame[i] * (0.85 + 0.15 * sin(time * 9 + i)));
	ctx.globalAlpha = alpha[i];
	for (let k = 0; k < tall; k++) {
		const v = k / tall, half = round(D * 0.034 * pow(sin((v * 0.88 + 0.12) * 3.14), 1.6)), lean = v > 0.5 && D > 40 ? round(sin(time * 6 + k) * 0.6) : 0;
		ctx.fillStyle = v < 0.13 ? '#8fd0ff' : v < 0.55 ? '#fff6c8' : '#ffb347';
		ctx.fillRect(X + (mid - half + lean) * s, Y + (foot - k) * s, (half * 2 + 1) * s, s);
	}
}

function drawBirds(dt) {
	if (bird < 0) {
		if (BIRDS_EVERY > 0 && !reduced && (birdWait -= dt) <= 0) { bird = 0; birdWait = BIRDS_EVERY * (0.6 + Math.random() * 0.8); }
		return;
	}
	bird += dt * 0.03;
	if (bird > 1) { bird = -1; return; }
	const s = P * dpr;
	ctx.fillStyle = dark ? '#d596ac' : '#6a4a6c';
	for (let k = 0; k < 7; k++) {
		const row = k + 1 >> 1, sgn = k & 1 ? 1 : -1, x = w * (1.08 - bird * 1.16) + row * 26, y = h * (0.47 - bird * 0.13) + row * sgn * 11 + sin(time * 0.8 + k) * 3;
		ctx.globalAlpha = 0.85 * side(x);
		const X = round(x * dpr / s) * s, Y = round(y * dpr / s) * s, up = sin(time * 5 + k * 1.3) > 0 ? -s : s;
		ctx.fillRect(X, Y, s, s);
		ctx.fillRect(X - s, Y + (up < 0 ? up : 0), s, s);
		ctx.fillRect(X + s, Y + (up < 0 ? up : 0), s, s);
		if (up > 0) { ctx.fillRect(X - 2 * s, Y + s, s, s); ctx.fillRect(X + 2 * s, Y + s, s, s); }
	}
}

function act(dt) {
	const writing = state === 'writing', busy = state !== 'idle';
	lift += ((writing && !reduced ? 1 : 0) - lift) * (1 - exp(-dt * (writing ? 0.16 : 0.09)));
	if (finale > 0) finale -= dt;
	if (reduced) return;
	turnWait -= dt;
	if (writing && turnWait <= 0) {
		// One after the other, and two of the far ones along with it
		light([0, 1, 2, 3][turn % 4], 1.5);
		if (count > BIG) { light(BIG + turn % (count - BIG), 1.3); light(BIG + (turn * 2 + 3) % (count - BIG), 1.1); }
		turn++;
		turnWait = 1.25;
	} else if (busy && !writing && turnWait <= 0) {
		light(0, 0.2 + Math.random() * 0.45);
		turnWait = 0.7 + Math.random() * 0.7;
	} else if (!busy && finale <= 0 && BURN_EVERY > 0 && (restWait -= dt) <= 0) {
		light(floor(Math.random() * count), 1.6);
		restWait = BURN_EVERY * (0.5 + Math.random());
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!back || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.25 : 1)) % 62832;
	act(dt);
	const s = P * dpr;
	ctx.imageSmoothingEnabled = false;
	ctx.globalAlpha = 1;
	ctx.drawImage(back, 0, 0, W * s, H * s);
	for (let i = count - 1; i >= BIG; i--) drawBalloon(i, dt);
	if (MIST > 0) {
		const at = round((time * 3 % w) * dpr), y = round((HORIZON - 0.07) * H) * s;
		ctx.globalAlpha = MIST * (dark ? 0.42 : 0.8);
		ctx.drawImage(mist, at, y, W * s, mist.height * s);
		ctx.drawImage(mist, at - W * s, y, W * s, mist.height * s);
	}
	drawBirds(dt);
	ctx.globalAlpha = 1;
	ctx.drawImage(front, 0, 0, W * s, H * s);
	for (let i = BIG - 1; i >= 0; i--) drawBalloon(i, dt);
	ctx.globalAlpha = 1;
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
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
			size();
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = min(2, d.dpr || 1);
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
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) {
				for (let i = 0; i < count; i++) light(i, 2.2);
				finale = 8;
			}
			if (d.state !== state) turnWait = 0;
			state = d.state;
			break;
		case 'mousedown':
			// A tap on a balloon fires its burner
			for (let i = 0; i < count && !reduced; i++) if (hypot(d.x - bx[i], d.y - by[i]) < bd[i] * 0.6 + 12) { light(i, 1.4); break; }
			break;
	}
};
