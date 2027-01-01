/**
 * Title: Corner Bookshop
 * Description: The inside of an old bookshop in pixel art: a snowy evening by the fire in Dark, a spring morning in Light. The cat twitches while the AI thinks, the typewriter works while it writes, and a book slides out when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED        = 1;     // speed of everything that moves (0-3)
const FIRE         = 0.7;   // height of the fire while nothing happens, in Dark (0.3-1)
const FIRE_WRITING = 0.92;    // height of the fire while the AI writes, in Dark (0.3-1.3)
const FIRELIGHT    = 0.7;   // how much the light of the fire moves on the walls (0-1)
const LAMPS        = 1;     // brightness of the lamps, in Dark (0.4-1.4)
const SNOW         = 70;    // snowflakes outside the window, in Dark (0-150)
const DUST         = 36;    // glints of dust in the sunbeam, in Light (0-80)
const SUNBEAM      = 1;     // strength of the beam of sun, in Light (0-1.5)
const WALKER_EVERY = 45;    // average seconds between people who pass the window; 0 for none (0-300)
const MOUSE_EVERY  = 60;    // average seconds between visits of the mouse; 0 for none (0-300)
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the lamps, the chair and the typewriter from the theme's accents
const COLOR_A      = '#ffb550';  // light of the lamps
const COLOR_B      = '#f0785a';  // the book that slides out, and the rug
const COLOR_C      = '#7fbdf5';  // light of the window
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = true;  // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const { floor, round, max, min, abs, sin, cos, ceil, hypot, pow, exp, PI } = Math;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let canvas, ctx, w = 0, h = 0, dpr = 1, P = 4, W = 0, H = 0, S = 4, last = 0, held = 0, time = 0;
let reduced = false, theme = null, dark = true, state = 'idle', ready = false;
let B, M = {}, O = {}, lamps = [], base, glow, fireC, fireG, fireI, cats = [], body, roll, paper, book, sheet, mouse, walker, pend;
let heat = 0.7, fireWait = 0, twitch = 0, twitchWait = 1, tail = 0, ear = 0, slide = 0, page = 5, key = -1, keyWait = 0, bell = 0, shine = -1, fall = -1, walk = -1, walkWait = 14, peek = -1, peekWait = 22, piled = 0;

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (s) => { const n = parseInt(String(s).slice(-6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s) * (1 - k) + hash(i + 1, s) * k; };
const field = (x, y, s) => { const j = floor(y), f = y - j, k = f * f * (3 - 2 * f); return wave(x, s + j * 31) * (1 - k) + wave(x, s + j * 31 + 31) * k; };
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
// Five tones of one color, from a violet shadow to a warm light
const tones = (c) => { const s = dark ? [26, 10, 54] : [142, 70, 84], t = [255, 240, 196]; return [mix(c, s, dark ? 0.62 : 0.54), mix(c, s, dark ? 0.32 : 0.26), c, mix(c, t, 0.26), mix(c, t, 0.55)]; };

// Everything is laid out from the window alone, so the picture is the same on every page.
// The text needs 464 px on both sides of its center, and an open sidebar moves that to the right by 130
const side = (px, soft) => smooth(0, soft || 44, abs(px - w / 2) - (w < 1100 ? 9999 : px < w / 2 ? 460 : O.wide ? 478 : O.mid ? 440 : 505));

// The drawing board: colors without light. `a` is 0 for nothing, 1 for a surface, 2 for something that shines by itself
const board = (x, y, W, H) => (H = max(1, H), { x, y, W, H, c: new Float32Array(W * H * 3), a: new Uint8Array(W * H) }); // a low window leaves no room for some
function dot(x, y, c, a) {
	x = round(x) - B.x; y = round(y) - B.y;
	if (x < 0 || y < 0 || x >= B.W || y >= B.H) return;
	const i = y * B.W + x;
	B.c[i * 3] = c[0]; B.c[i * 3 + 1] = c[1]; B.c[i * 3 + 2] = c[2]; B.a[i] = a || 1;
}
function box(x, y, ww, hh, c, a) { x = round(x); y = round(y); for (let j = 0; j < round(hh); j++) for (let i = 0; i < round(ww); i++) dot(x + i, y + j, c, a); }
// A ball or an oval, shaded from the lit side (1 right, -1 left)
function ball(x, y, rx, ry, m, lit, a) {
	for (let j = -ceil(ry); j <= ry; j++) for (let i = -ceil(rx); i <= rx; i++) {
		const u = i / rx, v = j / ry;
		if (u * u + v * v > 1.02) continue;
		const X = round(x + i), Y = round(y + j);
		dot(X, Y, m.length === 5 ? m[clamp(floor(2.1 + u * (lit || 0) * 1.5 - v * 1.7 + grain(X, Y) * 0.8), 0, 4)] : m, a);
	}
}
function line(x0, y0, x1, y1, c, t, a) { const n = ceil(max(abs(x1 - x0), abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t || 1, t || 1, c, a); }
// Something with a silhouette: drawn on its own, then given a lit edge on one side and a dark one on the other
function thing(x, y, ww, hh, lit, draw) {
	const to = B, o = B = board(round(x), round(y), round(ww), round(hh));
	draw(o.x, o.y);
	B = to;
	const full = (i, j) => i >= 0 && j >= 0 && i < o.W && j < o.H && o.a[j * o.W + i];
	for (let j = 0; j < o.H; j++) for (let i = 0; i < o.W; i++) {
		const k = j * o.W + i;
		if (!o.a[k]) continue;
		let c = [o.c[k * 3], o.c[k * 3 + 1], o.c[k * 3 + 2]];
		if (o.a[k] === 1) {
			if (!full(i + lit, j) || !full(i, j - 1)) c = mix(c, dark ? [255, 196, 120] : [255, 250, 226], 0.42);
			else if (!full(i - lit, j) || !full(i, j + 1)) c = mix(c, dark ? [16, 8, 40] : [92, 54, 88], 0.45);
		}
		dot(o.x + i, o.y + j, c, o.a[k]);
	}
}
// A shadow on what is already there
function shade(x, y, rx, ry, k) {
	for (let j = -ceil(ry); j <= ry; j++) for (let i = -ceil(rx); i <= rx; i++) {
		const X = round(x + i), Y = round(y + j), q = (1 - hypot(i / rx, j / ry)) * 2.4;
		if (q > grain(X, Y) && X >= 0 && Y >= 0 && X < B.W && Y < B.H) { const n = (Y * B.W + X) * 3; for (let c = 0; c < 3; c++) B.c[n + c] += ((dark ? [12, 10, 36] : [150, 104, 112])[c] - B.c[n + c]) * k; }
	}
}

// Light falls on the board. Lamps are [x, y, reach, r, g, b, share that moves]
function expose(o, moving) {
	const c = new OffscreenCanvas(o.W, o.H), g = c.getContext('2d'), img = g.createImageData(o.W, o.H), d = img.data;
	for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) {
		const i = y * o.W + x, X = x + o.x, Y = y + o.y, q = grain(X, Y);
		if (!o.a[i]) continue;
		let r = moving ? 0 : dark ? 0.23 : 0.98, v = moving ? 0 : dark ? 0.28 : 0.975, b = moving ? 0 : dark ? 0.46 : 0.985;
		if (o.a[i] === 2) { r = v = b = moving ? 0 : 1; } else {
			for (const l of lamps) {
				const part = moving ? l[6] : 1 - l[6] * 0.5;
				if (!part) continue;
				let k = 1 - hypot(X - l[0], (Y - l[1]) * 0.9) / l[2];
				if (k <= 0) continue;
				k = floor(k * k * 13 + q) / 13 * part;
				r += l[3] * k; v += l[4] * k; b += l[5] * k;
			}
			if (!moving) {
				const k = beam(X, Y);
				if (k > 0) { const s = floor(k * 7 + q) / 7; r += s * 0.1; v += s * (dark ? 0.3 : 0.07); b += s * (dark ? 0.75 : -0.02); }
			}
		}
		let R = min(255, o.c[i * 3] * r), G = min(255, o.c[i * 3 + 1] * v), A = min(255, o.c[i * 3 + 2] * b);
		const calm = (CALM_CHAT ? TEXT_CALM : 0) * (1 - side(X * P, X < W / 2 ? 44 : Y > O.F + 2 ? 190 : O.mid && dark ? 150 : 44));
		if (calm > 0) {
			const l = (max(R, G, A) + min(R, G, A)) / 2, cap = dark ? 62 : 222;
			const k = (dark ? (l > cap ? 1 - cap / l : 0) : l < cap ? (cap - l) / (250 - l) : 0) * calm, t = dark ? 0 : 250;
			R += (t - R) * k; G += ((dark ? 0 : 246) - G) * k; A += ((dark ? 0 : 232) - A) * k;
		}
		d[i * 4] = R; d[i * 4 + 1] = G; d[i * 4 + 2] = A; d[i * 4 + 3] = 255;
	}
	g.putImageData(img, 0, 0);
	return c;
}
// Where the window's light lies: a slanted beam in the air in Light, and panes on the floor in both
function beam(x, y) {
	const v = O;
	let k = 0;
	if (y >= v.F) {
		const t = (y - v.F) / (H - v.F), u = (x - (v.wx - v.ww * (1.5 + t * 1.1))) / (v.ww * (1.25 + t * 0.35)) * 5, n = t * 3.6 - 0.3;
		if (u > 0 && u < 5 && n > 0 && n < 3 && u % 1 > 0.1 && n % 1 > 0.14) k = dark ? 0.55 : 1;
	}
	if (!dark && x < v.wx + v.ww) {
		const far = v.wx + v.ww / 2 - x, at = y - far * 0.62 - v.wy;
		if (at > 0 && at < v.wh && far > -v.ww) k = max(k, (at % 50 < 7 ? 0.3 : 0.9) * smooth(-v.ww / 2, v.ww, far) * (1 - far / (W * 0.72)));
	}
	return k * (dark ? 1 : SUNBEAM);
}

// One standing book
function spine(x, y, ww, hh, m, s) {
	for (let i = 0; i < ww; i++) box(x + i, y - hh, 1, hh, m[i === 0 ? 3 : i >= ww - 1 ? 1 : i === 1 && ww > 4 ? 3 : 2]);
	box(x, y - hh, ww - 1, 1, m[4]);
	if (ww > 3 && s > 0.35) { box(x, y - hh + 3, ww, 1, M.gold[s > 0.7 ? 3 : 2]); box(x, y - 5, ww, 1, M.gold[2]); if (s > 0.6) box(x, y - 7, ww, 1, M.gold[1]); }
	if (ww > 5 && s > 0.5) box(x + 1, y - hh + 6, ww - 2, 5, s > 0.75 ? M.cream[3] : m[0]);
}
function pile(x, y, n, wide, seed) {
	for (let i = 0; i < n; i++) {
		const t = 3 + floor(hash(i, seed) * 3), ww = wide - floor(hash(i, seed + 1) * wide * 0.3), X = x + floor(hash(i, seed + 2) * (wide - ww)), m = M.books[floor(hash(i, seed + 3) * 12)];
		y -= t;
		box(X, y, ww, t, m[2]); box(X, y, ww, 1, m[4]); box(X, y + t - 1, ww, 1, m[1]); box(X + 3, y, 1, t, M.gold[2]);
		if (i & 1) box(X + ww - 2, y + 1, 2, t - 2, M.cream[3]); else box(X, y + 1, 2, t - 2, M.cream[2]);
	}
	return y;
}
function shelves(x0, y0, ww, hh, seed, faint) {
	const wood = M.wood, pitch = 34;
	box(x0, y0, ww, hh, M.back);
	for (let r = 0, y = y0 + hh - 9; y > y0; r++, y -= pitch) {
		for (let x = x0 + 4; x < x0 + ww - 5;) {
			const q = hash(x, r + seed), z = hash(x, r + seed + 50), m = M.books[floor(hash(x, r + seed + 90) * 12)], room = x0 + ww - 4 - x;
			if (q < 0.07 && room > 18) { pile(x + 1, y, 3 + floor(z * 3), 16, x + r); x += 18; }
			else if (q < 0.1 && room > 16) { ball(x + 7, y - 6, 5, 6, M.pot, 1); box(x + 5, y - 15, 5, 4, M.pot[3]); x += 15; }
			else if (q < 0.13 && room > 18) { box(x + 1, y - 19, 15, 19, M.gold[2]); box(x + 2, y - 18, 13, 17, M.cream[3]); ball(x + 8, y - 8, 4, 6, M.leaf, 1); x += 18; }
			else if (q < 0.17 && room > 16) { box(x + 5, y - 6, 6, 6, M.clay[2]); for (let k = 0; k < 9; k++) ball(x + 2 + hash(k, x) * 11, y - 8 - hash(k, x + 1) * 9, 2, 2, M.leaf, 1); x += 15; }
			else if (q < 0.22 && room > 14) { const t = 20 + z * 5; for (let k = 0; k < t; k++) { const X = round(x + 8 - k * 0.3); box(X, y - k - 1, 5, 1, m[2]); dot(X, y - k - 1, m[3]); dot(X + 4, y - k - 1, m[1]); } x += 14; }
			else { const t = min(room, 3 + floor(z * 5)); spine(x, y, t, 17 + floor(hash(x, r + seed + 7) * 10), m, hash(x, r + seed + 8)); x += t; }
		}
		box(x0, y, ww, 1, wood[4]); box(x0, y + 1, ww, 2, wood[2]); box(x0, y + 3, ww, 1, wood[1]);
	}
	for (let x = x0; x < x0 + ww; x += ww - 4) { box(x, y0, 4, hh, wood[2]); box(x, y0, 1, hh, wood[4]); box(x + 3, y0, 1, hh, wood[1]); }
	box(x0, y0 + hh - 5, ww, 5, wood[1]); box(x0, y0 + hh - 6, ww, 1, wood[3]);
}

function room() {
	const { F, left, near, foot, wx, wy, ww, wh, fx, desk, tx, top } = O, m = M, vy = H * 0.5;
	// The back wall: paint above, panels below, and the floor of long boards
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		if (y < F) { dot(x, y, m.wall[2]); continue; }
		const n = (x - W / 2) / (y - vy) * 7.5, k = floor(n), edge = n - k < 0.07 || hash(k, floor(pow((y - F + 8) / 11, 0.8) + hash(k, 3) * 3)) < 0;
		dot(x, y, mix(edge ? m.floor[1] : m.floor[2], m.floor[3], edge ? 0.3 : hash(k, 5) * 0.9));
	}
	const dado = F - 66;
	box(0, dado, W, F - dado, m.panel[2]); box(0, dado, W, 1, m.panel[4]); box(0, dado + 1, W, 2, m.panel[3]); box(0, dado + 3, W, 1, m.panel[1]);
	for (let x = W / 2 % 46 - 46; x < W; x += 46) { const a = x + 5, b = dado + 9, t = F - dado - 21; box(a, b, 36, 1, m.panel[1]); box(a, b, 1, t, m.panel[1]); box(a + 35, b, 1, t, m.panel[3]); box(a, b + t, 36, 1, m.panel[3]); }
	box(0, F - 7, W, 1, m.panel[4]); box(0, F - 6, W, 5, m.panel[3]); box(0, F - 1, W, 1, m.panel[0]);
	box(0, 0, W, 9, m.beam[dark ? 1 : 3]); box(0, 6, W, 1, m.beam[4]); box(0, 9, W, 1, m.beam[1]);
	// A quiet shelf high on that wall
	const sy = round(H * 0.17);
	for (let x = left + 3; x < fx - 38;) {
		const t = 3 + floor(hash(x, 61) * 5), tall = 14 + hash(x, 62) * 9;
		if (hash(x, 63) > 0.12) { const c = mix(m.wall[2], m.books[floor(hash(x, 64) * 12)][2], dark ? 0.34 : 0.2); box(x, sy - tall, t, tall, c); box(x + t - 1, sy - tall, 1, tall, mix(c, m.wall[1], 0.4)); }
		x += t;
	}
	box(left, sy, fx - left, 1, m.panel[4]); box(left, sy + 1, fx - left, 2, m.panel[1]);
	// The rug
	const rx = min(W * 0.27, 200), ry = (H - F) * 0.4, cy = F + (H - F) * 0.56;
	for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
		const q = hypot(x / rx, y / ry), a = Math.atan2(y / ry, x / rx) / PI * 24;
		if (q < 1) dot(W / 2 + x, cy + y, q > 0.95 ? m.rug[3] : q > 0.88 ? m.rug[1] : q > 0.74 ? (abs(a % 1) < 0.5 ? m.rug[3] : m.rug[2]) : q > 0.7 ? m.rug[3] : q > 0.34 && q < 0.37 ? m.rug[3] : m.rug[2]);
	}
	windowAt(wx, wy, ww, wh);
	if (fx < W - 70) fireplace(fx, F);
	// The long shelves: one runs to the back wall, the near one faces us
	const s1 = (F - vy) / (foot - vy), up = round(vy - (vy - 8) / s1), tall = foot - up, tw = round((left - near) * 1.7), to = B, t = B = board(0, 0, tw, tall);
	shelves(0, 0, tw, tall, 7);
	B = to;
	for (let x = near; x < left; x++) {
		const s = 1 + (s1 - 1) * (x - near) / (left - near), u = floor(clamp((1 / s - 1) / (1 / s1 - 1), 0, 0.999) * tw);
		for (let y = 0; y < H; y++) { const v = floor(vy + (y - vy) / s - up); if (v >= 0 && v < tall) { const i = (v * tw + u) * 3; dot(x, y, mix([t.c[i], t.c[i + 1], t.c[i + 2]], m.wood[0], dark ? 0.22 : 0.12)); } }
	}
	shade((near + left) / 2, foot - 4, (left - near) * 0.9, 9, 0.5);
	shelves(-3, up, near + 3, tall, 23);
	// A plain post at the edge, where the page has its icons
	box(0, 0, 12, foot, m.wood[dark ? 1 : 4]); box(11, 0, 1, foot, m.wood[dark ? 3 : 1]);
	shade(near / 2, foot + 2, near * 0.62, 6, 0.55);
	// The ladder on its brass rail
	const lx = round(near * 0.34), rail = round(H * 0.13);
	box(0, rail, near, 1, m.gold[4]); box(0, rail + 1, near, 1, m.gold[1]);
	thing(lx - 8, rail - 6, 36, foot + 12 - rail, 1, (x, y) => {
		const n = foot + 2 - rail;
		for (let j = 14; j < n; j += 13) { const k = j / n * 4; box(x + 6 - k, y + j, 20 + k * 2, 2, m.honey[3]); box(x + 6 - k, y + j + 2, 20 + k * 2, 1, m.honey[0]); }
		line(x + 5, y + 2, x + 1, y + n, m.honey[2], 3); line(x + 25, y + 2, x + 29, y + n, m.honey[2], 3);
		box(x + 4, y, 4, 7, m.gold[3]); box(x + 25, y, 4, 7, m.gold[3]);
		ball(x + 2, y + n + 3, 3, 3, m.iron); ball(x + 31, y + n + 3, 3, 3, m.iron);
	});
	if (near > 70) pile(lx, rail + 8 + 13 * 9 - 6, 3, 18, 5);
	// The lamp for reading, behind the chair
	const { lampX, chairX, chairY } = O, ly = chairY - 104;
	box(lampX, ly + 16, 2, 84, m.gold[1]); box(lampX, ly + 16, 1, 84, m.gold[3]); ball(lampX + 1, ly + 101, 9, 2.6, m.gold, 1);
	thing(lampX - 20, ly - 2, 42, 26, 1, (x, y) => {
		for (let j = 0; j < 21; j++) { const k = 8 + j * 0.55; for (let i = -floor(k); i <= k; i++) dot(x + 21 + i, y + 1 + j, dark ? mix(m.shade[abs(i) > k * 0.72 ? 1 : 2], [255, 250, 214], clamp(1 - hypot(i / k, (j - 14) / 16), 0, 1) * 0.85) : m.shade[clamp(floor(2.4 + i / k * 1.6), 1, 4)], dark ? 2 : 1); }
		box(x + 2, y + 21, 39, 1, m.gold[3]); box(x + 13, y + 1, 17, 1, m.gold[3]);
	});
	// The globe
	if (near > 70) {
		const gx = round(near * 0.74), gy = foot - 18;
		shade(gx, foot + 15, 22, 5, 0.6);
		thing(gx - 21, gy - 19, 42, 54, 1, (x, y) => {
			line(x + 20, y + 34, x + 9, y + 51, m.honey[1], 3); line(x + 20, y + 34, x + 31, y + 51, m.honey[2], 3); box(x + 20, y + 32, 3, 17, m.honey[2]);
			box(x + 6, y + 32, 31, 3, m.honey[3]); box(x + 6, y + 35, 31, 1, m.honey[1]);
			for (let a = 0; a < 90; a++) { const k = a / 90 * 5.2 - 1.2; box(x + 20 + cos(k) * 18.5, y + 18 + sin(k) * 18, 2, 2, m.gold[3]); }
			ball(x + 21, y + 18, 15.5, 15.5, m.sea, 1);
			for (let j = -15; j < 16; j++) for (let i = -15; i < 16; i++) if (i * i + j * j < 232 && field((i + 50 + j * 0.3) / 7, (j + 40) / 6, 12) > 0.55) dot(x + 21 + i, y + 18 + j, m.leaf[clamp(floor(2.3 + i / 8 - j / 14 + grain(i + 32, j + 32) * 0.6), 0, 4)]);
		});
	}
	armchair(chairX, chairY);
	deskAt(desk, tx, top);
}

function windowAt(x, y, ww, wh) {
	const m = M, n = dark ? ['#101f52', '#16306f', '#1f458f', '#2d61ae', '#4582cb', '#74a9e4', '#a9d0f6'].map(rgb) : ['#6cc0ee', '#86cef3', '#a3dcf6', '#bfe8f8', '#d7f1f6', '#eaf7ee', '#fbf8dc'].map(rgb), low = y + wh;
	for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) dot(x + i, y + j, n[clamp(floor(j / wh * 6.4 + grain(x + i, y + j) - 0.3 + (field((x + i) / 12, (y + j) / 4, 31) > 0.63 ? 1.3 : 0)), 0, 6)], 2);
	// Houses across the street, in two rows
	const clip = B;
	B = board(x, y, ww, wh); B.c.set(grab(clip, x, y, ww, wh)); B.a.fill(2);
	for (let r = 0; r < 2; r++) for (let i = 0, a = x - 9 - r * 12; a < x + ww; i++) {
		const t = 25 + floor(hash(i, r + 70) * 9), tall = floor(wh * (r ? 0.3 : 0.47) + hash(i, r + 72) * wh * 0.08), c = rgb(dark ? (r ? ['#1b2b62', '#25387a', '#182656'][i % 3] : ['#2f51a0', '#3a5fb2'][i % 2]) : (r ? ['#f7cf8e', '#f2a893', '#a8d3c2'][i % 3] : ['#dcc8dc', '#cfd6ea'][i % 2])), roof = rgb(dark ? (r ? '#d4e6ff' : '#86aee8') : (r ? '#cf6650' : '#c98a8c')), hy = low - tall;
		box(a + t - 9, hy - 15, 4, 9, mix(c, roof, 0.4), 2);
		// A gable, or a long roof
		for (let k = 0; k < (i % 3 ? 10 : t / 2 + 1); k++) { const n = i % 3 ? k * 0.7 : k; box(a + n - 1, hy - k, t - n * 2 + 2, 1, k > 1 && !(i % 3) && n < t / 2 - 3 ? c : roof, 2); if (!(i % 3)) { box(a + n - 1, hy - k, 3, 1, roof, 2); box(a + t - n - 2, hy - k, 3, 1, roof, 2); } }
		box(a, hy, t, tall, c, 2); box(a + t - 1, hy, 1, tall, mix(c, [20, 20, 70], 0.3), 2);
		for (let b = 0; b < tall / 15 - 1; b++) for (let k = 0; k < 2; k++) { const on = hash(i * 7 + k, b + r * 9) < 0.62, X = a + 5 + k * (t - 16), Y = hy + 5 + b * 15; box(X, Y, 6, 8, dark ? (on ? rgb(r ? '#ffc963' : '#e0a468') : mix(c, [10, 16, 50], 0.5)) : mix(c, [70, 110, 150], 0.55), 2); box(X, Y + 8, 6, 1, roof, 2); }
		a += t;
	}
	box(x, low - 15, ww, 15, dark ? rgb('#b8d4f6') : rgb('#cfe0a8'), 2); box(x, low - 15, ww, 2, dark ? rgb('#e6f2ff') : rgb('#a5c878'), 2);
	const sx = x + 28;
	if (dark) { ball(sx, low - 62, 11, 11, [92, 100, 168], 0, 2); ball(sx, low - 62, 7, 7, [190, 150, 130], 0, 2); box(sx - 1, low - 58, 2, 48, rgb('#0e1638'), 2); box(sx - 3, low - 66, 6, 8, rgb('#ffe6a0'), 2); box(sx - 4, low - 68, 8, 2, rgb('#0e1638'), 2); } else {
		box(sx, low - 46, 3, 38, rgb('#8a5a50'), 2);
		for (let i = 0; i < 26; i++) { const k = hash(i, 88); ball(sx + 1 + (hash(i, 86) - 0.5) * 34, low - 68 + hash(i, 87) * 28, 5, 5, rgb(k < 0.3 ? '#f08fb0' : k < 0.7 ? '#f9b4c9' : '#ffdbe6'), 0, 2); }
	}
	const view = B; B = clip;
	// An arch of stone at the top, glazing bars, snow in the corners of the panes
	for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) {
		const out = j < ww / 2 && hypot(i + 0.5 - ww / 2, j - ww / 2) > ww / 2, bar = i % 19 < 2 || j % 25 < 2, k = (j * ww + i) * 3;
		O.pane[j * ww + i] = out || bar ? 0 : 1;
		if (out) { dot(x + i, y + j, m.wall[2]); continue; }
		const piled = dark && !bar && hash(floor(i / 19), floor(j / 25) + 7) > 0.35 && j % 25 > 23 - max(0, 5 - i % 19) * 0.8;
		dot(x + i, y + j, bar ? m.frame[i % 19 === 0 || j % 25 === 0 ? 4 : 1] : piled ? [236, 246, 255] : [view.c[k], view.c[k + 1], view.c[k + 2]], bar ? 1 : 2);
	}
	for (let a = 0; a <= 1; a += 0.004) { const k = PI * (1 + a), X = x + ww / 2 + cos(k) * (ww / 2 + 2), Y = y + ww / 2 + sin(k) * (ww / 2 + 2); box(X - 2, Y - 2, 4, 4, m.frame[2]); }
	box(x - 4, y + ww / 2, 4, wh - ww / 2, m.frame[2]); box(x + ww, y + ww / 2, 4, wh - ww / 2, m.frame[2]); box(x - 4, y + ww / 2, 1, wh - ww / 2, m.frame[4]); box(x + ww, y + ww / 2, 1, wh - ww / 2, m.frame[4]);
	box(x - 9, low, ww + 18, 2, m.frame[4]); box(x - 9, low + 2, ww + 18, 3, m.frame[2]); box(x - 7, low + 5, ww + 14, 1, m.frame[0]);
	// Curtains, tied back
	const rod = y - 8;
	for (let s = -1; s < 2; s += 2) for (let j = rod; j < low + 16; j++) {
		const v = (j - rod) / (low + 16 - rod), wide = v < 0.62 ? 17 - pow(v / 0.62, 2) * 9 : 8 + pow((v - 0.62) / 0.38, 0.6) * 5, edge = s < 0 ? x - 11 : x + ww + 10;
		for (let i = 0; i < wide; i++) { const f = sin(i * 1.25 + v * 2) * 1.6 + 2; dot(edge - s * i, j, abs(v - 0.62) < 0.012 ? m.gold[3] : m.cloth[clamp(round(f), 0, 3)]); }
	}
	box(x - 15, rod - 2, ww + 30, 2, m.gold[3]); box(x - 15, rod, ww + 30, 1, m.gold[1]); ball(x - 16, rod - 1, 2, 2, m.gold); ball(x + ww + 15, rod - 1, 2, 2, m.gold);
}
function grab(b, x, y, ww, hh) { const o = new Float32Array(ww * hh * 3); for (let j = 0; j < hh; j++) for (let i = 0; i < ww * 3; i++) o[j * ww * 3 + i] = b.c[(j + y) * b.W * 3 + x * 3 + i] || 0; return o; }

function fireplace(x, F) {
	const m = M, top = F - 68;
	// The chimney of brick
	for (let y = 10; y < top; y++) for (let i = -35; i < 35; i++) { const r = floor(y / 5), b = i + 70 + (r & 1) * 5; dot(x + i, y, y % 5 === 0 || b % 10 === 0 ? m.brick[1] : m.brick[hash(floor(b / 10), r) > 0.6 ? 3 : 2]); }
	box(x - 35, 10, 1, top - 10, m.brick[4]); box(x + 34, 10, 1, top - 10, m.brick[0]);
	// A picture of the sea in a gold frame
	const py = max(22, top - 76);
	thing(x - 25, py, 50, 40, -1, (a, b) => {
		box(a, b, 50, 40, m.gold[2]); box(a + 2, b + 2, 46, 36, m.gold[0]); box(a + 3, b + 3, 44, 34, m.gold[3]);
		for (let j = 4; j < 36; j++) for (let i = 4; i < 46; i++) dot(a + i, b + j, j < 21 ? mix(rgb('#f4b27a'), rgb('#7f9cc4'), floor((1 - j / 21) * 4 + grain(i, j)) / 4) : rgb(hash(floor(i / 4), j) > 0.72 ? '#a9d6d4' : '#2f7f92'));
		ball(a + 33, b + 18, 4, 4, rgb('#fff0b8')); box(a + 28, b + 21, 11, 1, rgb('#ffe0a0'));
		for (let k = 0; k < 12; k++) { box(a + 17, b + 10 + k, k * 0.8, 1, rgb('#fff6e2')); box(a + 15 - k * 0.5, b + 10 + k, k * 0.5 + 1, 1, rgb('#e6cdb8')); }
		box(a + 9, b + 23, 18, 1, rgb('#6a3030')); box(a + 11, b + 24, 14, 2, rgb('#8c4038'));
	});
	// Tiles around the fire, each with a small flower
	box(x - 38, top + 6, 76, 62, m.tile[1]);
	for (let b = 0; b < 6; b++) for (let a = 0; a < 7; a++) {
		const X = x - 37 + a * 11 - (a > 3 ? 1 : 0), Y = top + 7 + b * 10, k = (a + b) & 1;
		box(X, Y, 9, 9, m.tile[k ? 3 : 2]); box(X, Y, 9, 1, m.tile[4]); dot(X + 4, Y + 4, m.gold[3]);
		for (const [i, j] of [[4, 2], [4, 6], [2, 4], [6, 4], [3, 3], [5, 5], [5, 3], [3, 5]]) dot(X + i, Y + j, m.ink[2]);
	}
	// The opening, arched, with sooty bricks inside
	for (let j = 0; j < 46; j++) for (let i = -23; i < 24; i++) {
		if (j < 14 && hypot(i, (j - 14) * 1.6) > 23.4) continue;
		const r = floor(j / 4), rim = abs(i) > 21 || (j < 14 && hypot(i, (j - 14) * 1.6) > 21);
		dot(x + i, F - 45 + j, rim ? m.iron[3] : j % 4 === 0 || (i + 60 + (r & 1) * 4) % 8 === 0 ? m.soot[0] : m.soot[1]);
	}
	box(x - 43, top, 86, 2, m.honey[4]); box(x - 43, top + 2, 86, 3, m.honey[2]); box(x - 40, top + 5, 80, 2, m.honey[1]); box(x - 38, top + 7, 76, 1, m.honey[0]);
	box(x - 44, F, 88, 2, m.stone[4]); box(x - 46, F + 2, 92, 4, m.stone[3]); box(x - 46, F + 6, 92, 3, m.stone[1]);
	if (dark) { for (const s of [-1, 1]) { box(x + s * 15 - 1, F - 12, 2, 12, m.iron[2]); ball(x + s * 15, F - 13, 2, 2, m.gold); } box(x - 17, F - 5, 34, 1, m.iron[3]); }
	else {
		// Spring: a big jug of flowers where the fire was
		for (let k = 0; k < 34; k++) { const a = hash(k, 130) * PI, r = 7 + hash(k, 131) * 13, X = x + cos(a) * r, Y = F - 15 - sin(a) * r * 0.95; line(x, F - 14, X, Y, m.leaf[1]); if (k & 1) ball(X, Y, 2.6, 2.6, m.leaf, 1); }
		for (let k = 0; k < 17; k++) { const a = hash(k, 133) * PI, r = 6 + hash(k, 134) * 14, X = x + cos(a) * r, Y = F - 16 - sin(a) * r, c = rgb(['#ff8a5c', '#ffd34f', '#f46f97', '#fff3e4', '#8d7be0'][k % 5]); ball(X, Y, 3, 3, c); dot(X, Y, k % 5 === 1 ? [190, 90, 30] : [255, 214, 80]); dot(X, Y + 1, mix(c, [120, 40, 90], 0.3)); }
		thing(x - 9, F - 17, 19, 17, 1, (a, b) => { ball(a + 9, b + 9, 8, 7.5, m.sea, 1); box(a + 4, b, 11, 3, m.sea[3]); });
	}
	// On the mantel: a clock, candles, a jug, books
	O.clock = [x, top - 9];
	thing(x - 9, top - 22, 18, 22, -1, (a, b) => { ball(a + 9, b + 9, 8.6, 8.8, m.honey, -1); box(a + 1, b + 9, 16, 11, m.honey[2]); box(a, b + 20, 18, 2, m.honey[3]); ball(a + 9, b + 8, 5.4, 5.4, m.cream[4]); line(a + 9, b + 8, a + 9, b + 4, m.ink[0]); line(a + 9, b + 8, a + 11, b + 9, m.ink[0]); box(a + 5, b + 14, 8, 6, m.wood[0]); });
	for (const s of [-1, 1]) { const X = x + s * 19; box(X - 2, top - 2, 5, 2, m.gold[3]); box(X, top - 7, 1, 5, m.gold[2]); box(X - 1, top - 15, 3, 8, m.cream[4]); if (dark) { box(X, top - 19, 1, 3, [255, 226, 130], 2); dot(X, top - 20, [255, 170, 70], 2); } }
	for (let k = 0; k < 4; k++) spine(x + 26 + k * 4, top, 4, 14 + hash(k, 9) * 7, m.books[(k * 5 + 1) % 12], 0.5);
	thing(x - 38, top - 17, 14, 17, 1, (a, b) => { ball(a + 6, b + 10, 5.5, 6.5, m.tile, 1); box(a + 4, b + 1, 5, 5, m.tile[3]); box(a + 2, b + 9, 9, 2, m.ink[2]); });
}

function armchair(x, y) {
	const m = M.velvet;
	shade(x, y + 1, 44, 7, 0.65);
	thing(x - 38, y - 78, 76, 80, 1, (a, b) => {
		const X = a + 38;
		for (const s of [-1, 1]) { box(X + s * 25 - 2, b + 71, 5, 8, M.honey[1]); }
		// The back with its wings
		ball(X, b + 20, 27, 20, m, 1); box(X - 27, b + 20, 54, 34, m[2]);
		for (let j = 0; j < 42; j++) for (let i = -27; i < 28; i++) { if (j < 20 && hypot(i / 27, (20 - j) / 20) > 1) continue; const wing = abs(i) > 20; dot(X + i, b + j, m[clamp(floor((wing ? (i > 0 ? 2.9 : 1.2) : 1.9 + cos(i * 0.16) * 0.5 - j * 0.02) + grain(a + i + 64, b + j) * 0.7), 0, 4)]); if (abs(abs(i) - 20) < 0.5) dot(X + i, b + j, m[0]); }
		for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) { const i = k * 9 + (r & 1) * 4.5, j = 9 + r * 8; if (abs(i) < 17) { dot(X + i, b + j, M.gold[3]); dot(X + i - 1, b + j - 1, m[0]); dot(X + i + 1, b + j - 1, m[0]); } }
		// Seat, cushion, arms that roll outward
		box(X - 26, b + 56, 52, 17, m[1]); box(X - 24, b + 47, 48, 10, m[3]); box(X - 24, b + 47, 48, 2, m[4]); box(X - 24, b + 56, 48, 1, m[0]); box(X - 26, b + 71, 52, 2, M.gold[1]);
		for (const s of [-1, 1]) { const c = X + s * 30; box(c - 6, b + 42, 13, 31, m[s > 0 ? 2 : 1]); for (let j = 46; j < 73; j++) { dot(c - 6, b + j, m[0]); dot(c + 5, b + j, m[s > 0 ? 3 : 2]); } ball(c, b + 41, 7.5, 6.5, m, 1); ball(c, b + 41, 3, 2.6, m[1]); dot(c, b + 41, M.gold[3]); }
	});
	// A blanket over one arm
	for (let j = 0; j < 26; j++) for (let i = 0; i < 13; i++) { const c = (i >> 1 & 1) + (j >> 2 & 1); if (j < 24 || i & 1) dot(x + 25 + i, y - 43 + j, c === 2 ? M.cream[3] : c ? M.cloth[3] : M.cloth[2]); }
	pile(x - 62, y + 7, 4, 20, 77);
	// Tea on the pile
	O.cup = [x - 52, pile(x - 62, y + 7, 4, 20, 77)];
	box(O.cup[0] - 4, O.cup[1] - 6, 8, 6, M.cream[4]); box(O.cup[0] - 4, O.cup[1] - 6, 2, 6, M.cream[2]); box(O.cup[0] + 4, O.cup[1] - 5, 2, 3, M.cream[3]);
}

// The cat, curled up: breath, ear and tail as steps
function cat(breath, up, swing) {
	const x = O.chairX - 21, y = O.chairY - 48, m = M.fur;
	return sprite(x, y, 46, 40, (a, b) => {
		const t = 2 - breath;
		ball(a + 23, b + 12 + t / 2, 15, 9.5 - t / 2, m, 1); ball(a + 31, b + 13, 9.5, 8, m, 1);
		for (let k = 0; k < 5; k++) { const X = a + 17 + k * 4.6; line(X, b + 4 + t + abs(k - 1.6), X + 2, b + 10 + t, m[0]); }
		line(a + 27, b + 19, a + 36, b + 19, m[1]);
		// Tail: over the edge of the seat
		for (let k = 0; k < 20; k++) { const v = k / 20; box(a + 37 + sin(v * 3) * 3 + swing * v * v * 5, b + 15 + k, 4, 2, k % 6 > 3 ? m[0] : k > 16 ? M.cream[3] : m[2]); }
		ball(a + 9, b + 13, 8.6, 7.6, m[0]);
		['.2.........2.', '.22.......22.', '.2p2.....2p2.', '.2pp22022pp2.', '.22202020222.', '3222202022223', '3222222222222', '3022202220221', '2200022200021', '222ccc0ccc221', '22cccc0cccc21', '.2ccccccccc1.', '...1111111...'].forEach((l, j) => [...l].forEach((q, i) => { const e = up && j < 3 && i > 7; if (q !== '.') dot(a + 3 + i + (e ? 2 - (j >> 1) : 0), b + 5 + j + (e ? 1 : 0), q === 'p' ? M.nose : q === 'c' ? M.cream[3] : m[q]); }));
		ball(a + 18, b + 19, 5, 2, M.cream[3]);
	}, 1);
}

function deskAt(x0, tx, top) {
	const m = M.honey, wide = O.wide, end = W - 2, ww = end - x0, H1 = H - 12;
	shade(x0 + ww / 2, H1, ww * 0.6, 6, 0.6);
	thing(x0, top, ww + 4, H1 - top, -1, (x, y) => {
		box(x + 4, y + 5, ww, 17, m[1]); box(x + 4, y + 5, ww, 2, m[0]);
		const n = wide ? 3 : 2, t = floor((ww - 18) / n); for (let k = 0; k < n; k++) { const X = x + 14 + k * t; box(X, y + 9, t - 4, 11, m[2]); box(X, y + 9, t - 4, 1, m[3]); box(X, y + 19, t - 4, 1, m[0]); box(X + t / 2 - 5, y + 14, 6, 2, M.gold[4]); }
		for (let j = 22; j < H1 - top; j++) { const k = j > H1 - top - 5 ? 7 : 5 + sin(j * 0.35) * 0.9; for (const X of [x + 7, x + ww - 3]) { box(X - k / 2, y + j, k, 1, m[2]); box(X - k / 2, y + j, 1, 1, m[3]); box(X + k / 2 - 1, y + j, 1, 1, m[1]); } }
		box(x, y, ww + 4, 2, m[4]); box(x, y + 2, ww + 4, 3, m[2]);
	});
	// The lamp with a green shade, paper, and books
	const lx = x0 + (wide ? 14 : 8);
	box(lx - 6, top - 2, 13, 2, M.gold[2]); box(lx, top - 21, 2, 19, M.gold[3]);
	thing(lx - 11, top - 31, 25, 13, 1, (x, y) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 25; i++) if (j > 4 || abs(i - 12) < 8 + j * 1.1) dot(x + i, y + j, M.glass[clamp(floor(4 - j / 3 + (abs(i - 7) < 3 ? 0.8 : 0)), 1, 4)]); box(x + 1, y + 9, 23, 2, dark ? [255, 240, 176] : M.cream[3], dark ? 2 : 1); });
	if (wide) pile(W - 24, top, 6, 20, 31);
	// The plant in its big pot, and one that hangs
	if (!wide) return;
	const px = x0 - 9, py = H - 7;
	shade(px, py, 20, 5, 0.6);
	thing(px - 34, py - 76, 68, 76, -1, (x, y) => {
		for (let k = 0; k < 15; k++) {
			// Long leaves that arch outward, the short ones in front
			const a = PI * (0.1 + 0.8 * ((k * 0.618 + 0.3) % 1)), r = 54 - k * 1.7, ca = cos(a) * 0.72, sa = sin(a), g = M.leaf;
			for (let t = 0; t < 1; t += 0.012) {
				const X = x + 34 + ca * r * t, Y = y + 58 - sa * r * t + t * t * t * abs(ca) * 30, wd = t < 0.25 ? 0.6 : 5 * pow(sin((t - 0.25) / 0.75 * PI), 0.7);
				for (let q = -wd; q <= wd; q += 0.5) dot(X + sa * q, Y + ca * q + abs(q) * 0.3, abs(q) < 0.5 ? g[4] : g[(q < 0 ? 3 : 2) - (k < 6) - (floor(t * 22 + abs(q) * 0.5) % 4 === 0 && abs(q) > 1)]);
			}
		}
		for (let j = 0; j < 20; j++) { const k = 12 - j * 0.22 + (j < 4 ? 1.5 : 0); for (let i = -floor(k); i <= k; i++) dot(x + 34 + i, y + 55 + j, M.clay[clamp(floor(2.2 - i / k * 1.5 - (j === 4) + grain(x + i + 60, y + j) * 0.5), 0, 4)]); }
	});
}

// A small picture that moves, in the light of its place
function sprite(x, y, ww, hh, draw, lit) {
	const o = B = board(round(x), round(y), round(ww), round(hh));
	if (lit) thing(x, y, ww, hh, lit, draw); else draw(o.x, o.y);
	return { c: expose(o), x: o.x, y: o.y };
}

function build() {
	if (!ctx || !w || !h) return;
	P = PIXEL * max(1, round(h / 1300)); W = ceil(w / P); H = ceil(h / P); S = P * dpr;
	const th = FOLLOW_THEME && theme && theme.colors, a = rgb(dark && th ? th.accent : COLOR_A), b = rgb(dark && th ? th.accent2 : COLOR_B), c = rgb(dark && th ? th.accent3 : COLOR_C);
	const two = (s, l) => tones(rgb(dark ? s : l));
	M = { wall: two('#3c7a70', '#fdf4e0'), panel: two('#2f6660', '#f4ead0'), floor: two('#8a5644', '#f9e8c8'), beam: two('#6a3c30', '#f6e6ca'), wood: two('#8c4a30', '#d39a5e'), honey: two('#a8623a', '#c98a4e'), gold: two('#d99a3c', '#e0a63c'), cream: two('#dcc8a4', '#f6e6c4'),
		pot: two('#4a86a8', '#5fa9c0'), clay: two('#bc5f40', '#dd7f58'), leaf: two('#3f8f52', '#5aa84c'), iron: two('#4c4a5c', '#6c6676'), sea: two('#3b86b0', '#58b3cf'), shade: tones(mix(a, [255, 170, 70], 0.3)), rug: dark ? tones(mix(b, [120, 30, 60], 0.55)) : two('', '#f6cdb8'),
		frame: two('#8a7a78', '#fffaf0'), cloth: two('#b03a44', '#e8836c'), brick: two('#96503f', '#f0cdb0'), tile: two('#a8bcc0', '#f4f4ea'), ink: two('#2c5c94', '#3f7fb8'), soot: two('#3a2630', '#a88a86'), stone: two('#8c8290', '#e4d8c8'), velvet: two('#1f8a84', '#3fa596'), fur: two('#e08a3c', '#ee9a48'), glass: two('#2f9a5c', '#3fae74'), type: two('#c8483e', '#e0574a'), nose: rgb('#e88a86') };
	M.back = dark ? M.wood[0] : rgb('#a86a52');
	M.books = (dark ? '#b23c3c #2f6f9c #d08a38 #3f8a5c #7a4a94 #d9b878 #a8503a #2c8c8c #c25a78 #50609c #8a9a48 #e0a24c' : '#d9534a #3f8cc0 #f0a840 #55a86c #9468b4 #f3dca4 #c8683e #37a8a0 #e87c94 #6a7cc4 #a4b450 #f6c258').split(' ').map((k) => tones(rgb(k)));
	// The places of things, in pixels of the picture
	const L = floor((w / 2 - 464) / P), R = floor((w / 2 - 594) / P), phone = w < 1100, F = H - round(clamp(H * 0.2, 42, 72)), wide = R > 140, mid = !wide && R > 76;
	const ww = (wide ? 4 : 2) * 19 + 2, wy = round(H * 0.13) + 6, low = F - 34, wh = max(1, floor((low - wy) / 25)) * 25 + 2, wx = W - ww - (mid ? 7 : 14);
	const left = phone ? 26 : clamp(L - 12, 40, 196), near = round(left * 0.64), chairX = phone ? 14 : left - 40, chairY = H - 15;
	O = { F, wide, mid, phone, left, near, foot: F + round((H - F) * 0.42), ww, wy: low - wh, wh, wx, fx: wide ? wx - 55 : mid ? wx - 45 : W - 20, desk: W - (wide ? 104 : mid ? 58 : 66), tx: W - (wide ? 74 : 53), top: H - 72, chairX, chairY, lampX: chairX - 42, pane: new Uint8Array(ww * wh) };
	const on = LAMPS;
	lamps = !dark ? [[wx, wy + wh / 2, 230, 0.1, 0.09, 0.03, 0]] : [
		[O.lampX, chairY - 88, 150, 1.5 * on, 0.95 * on, 0.42 * on, 0.06], [O.lampX, chairY - 88, 46, 0.5 * on, 0.4 * on, 0.2 * on, 0], [chairX - 22, chairY - 62, 74, 0.75 * on, 0.48 * on, 0.2 * on, 0], [near * 0.5, H * 0.34, 150, 0.62 * on, 0.34 * on, 0.13 * on, 0.5],
		[O.desk + 12, O.top - 20, 100, 1.25 * on, 0.92 * on, 0.42 * on, 0], [wx + ww / 2, wy + wh * 0.6, 130, 0.2, 0.42, 0.95, 0]];
	if (dark && (wide || mid)) lamps.push([O.fx, F - 14, 165, 1.55, 0.72, 0.22, 0.45], [O.fx, F - 84, 40, 0.5, 0.34, 0.14, 0.2]);
	B = board(0, 0, W, H);
	const all = B;
	room();
	B = all;
	base = expose(all);
	glow = dark ? expose(all, true) : null;
	// What moves
	cats = [];
	for (let k = 0; k < 12; k++) cats.push(cat(k & 1, k >> 1 & 1, floor(k / 4) - 1));
	typewriter();
	const X = O.bookX = round(near * 0.8) - 2, Y = O.bookY = F - 9 - 34 * 3 + round((H - F) * 0.42);
	book = sprite(X, Y - 27, 11, 28, (x, y) => spine(x, y + 27, 10, 27, tones(mix(b, [226, 40, 60], 0.4)), 0.9));
	mouse = sprite(0, 0, 12, 8, (x, y) => { const g = two('#9a8c98', '#a89a9c'); ball(x + 6, y + 5, 4.5, 2.6, g, 1); ball(x + 3, y + 2, 1.6, 1.6, M.nose); ball(x + 7, y + 2, 1.6, 1.6, M.nose); dot(x + 9, y + 4, [10, 6, 20]); dot(x + 11, y + 5, M.nose); });
	fireC = new OffscreenCanvas(41, 44); fireG = fireC.getContext('2d'); fireI = fireG.createImageData(41, 44);
	page = 13; fireWait = 0; ready = true;
}

function typewriter() {
	const { tx, top } = O, m = M.type;
	body = sprite(tx - 1, top - 23, 44, 24, (x, y) => {
		for (let j = 0; j < 22; j++) { const k = j < 9 ? 15.5 : 15.5 + (j - 9) * 0.38; for (let i = -floor(k); i <= k; i++) dot(x + 21 + i, y + 1 + j, m[j < 2 ? 4 : i < -k * 0.7 ? 3 : i > k * 0.75 ? 1 : 2]); }
		box(x + 13, y + 3, 17, 5, M.iron[0]); for (let k = 0; k < 8; k++) line(x + 14 + k * 2, y + 4, x + 18 + k * 0.9, y + 7, M.iron[3]);
		ball(x + 9, y + 4, 3, 2, M.gold); ball(x + 33, y + 4, 3, 2, M.gold);
		box(x + 5, y + 10, 33, 11, M.iron[0]);
		for (let r = 0; r < 3; r++) for (let k = 0; k < 8 - (r > 1); k++) keyAt(x + 6 + k * 4 + r, y + 11 + r * 3, 0);
		box(x + 4, y + 22, 35, 2, m[1]);
	}, -1);
	roll = sprite(tx - 3, top - 31, 48, 10, (x, y) => { for (let j = 0; j < 7; j++) box(x + 4, y + 2 + j, 40, 1, M.iron[j < 1 ? 4 : j < 3 ? 3 : j < 5 ? 2 : 1]); box(x, y + 3, 4, 5, M.gold[3]); box(x + 44, y + 3, 4, 5, M.gold[2]); line(x + 3, y + 3, x + 1, y, M.iron[4]); });
	paper = sprite(tx + 10, top - 62, 22, 40, (x, y) => { box(x, y, 22, 40, dark ? [255, 236, 196] : [255, 255, 250], dark ? 0 : 2); for (let j = 3; j < 40; j += 3) { let a = 2; while (a < 19) { const k = 2 + floor(hash(a, j) * 4); box(x + a, y + j, min(k, 20 - a), 1, M.ink[1]); a += k + 1; } } });
	sheet = sprite(O.desk + (O.wide ? 24 : 2), top - 3, 20, 3, (x, y) => { box(x, y + 1, 20, 1, M.cream[4]); box(x + 1, y + 2, 19, 1, M.cream[1]); });
}
function keyAt(x, y, down) { box(x, y + down, 3, 2, M.cream[down ? 1 : 4]); if (!down) box(x, y + 2, 3, 1, M.iron[1]); }

function size() {
	canvas.width = max(1, round(w * dpr));
	canvas.height = max(1, round(h * dpr));
	build();
}

// Pictures and single pixels on the grid
const fade = (v) => { ctx.globalAlpha = v; }, ink = (c) => { ctx.fillStyle = c; };
function put(o, dx, dy) { draw(o.c, o.x + dx, o.y + dy, o.c.width, o.c.height); }
function bit(x, y, ww, hh) { ctx.fillRect(round(x) * S, round(y) * S, ww * S, hh * S); }
const draw = (c, x, y, ww, hh) => ctx.drawImage(c, x * S, y * S, ww * S, hh * S);

// Flames: soft noise that climbs, cut into five colors
const FLAME = ['#8e1f2e', '#d9431e', '#ff8a24', '#ffc246', '#fff2b0'].map(rgb);
function burn() {
	const d = fireI.data;
	for (let y = 0; y < 44; y++) for (let x = 0; x < 41; x++) {
		const i = (y * 41 + x) * 4, u = (x - 20) / 18, v = (43 - y) / (36 * heat), tongue = field(x / 6.5, y / 12 + time * 1.5, 5) * 0.75 + field(x / 3, y / 5 + time * 2.4, 9) * 0.25;
		const q = 1.05 - u * u * 0.95 - v * (0.72 + abs(u) * 0.5) + (tongue - 0.5) * (0.5 + v * 1.7) - 0.12, n = v < 0 || abs(u) > 1 ? -1 : min(4, floor(q * 5.4 + (grain(x, y) - 0.5) * 0.35));
		let c = n >= 0 ? FLAME[n] : null;
		// Logs across the iron
		const log = y > 37 && y < 42 && abs(x - 20) < 16 - (y > 39 ? 0 : 4);
		if (log && (q < 0.72 || y > 39)) c = hash(x >> 1, y + floor(time * 0.7)) > 0.72 ? FLAME[1] : y === 38 || y === 40 ? [124, 62, 44] : [66, 30, 38];
		d[i + 3] = c ? 255 : 0;
		if (c) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
	}
	fireG.putImageData(fireI, 0, 0);
}

function outside(dt) {
	const { wx, wy, ww, wh, pane } = O, open = (x, y) => x >= 0 && y >= 0 && x < ww && y < wh && pane[y * ww + x];
	if (walk < 0) { if (WALKER_EVERY > 0 && !reduced && (walkWait -= dt) < 0) { walk = 0; walkWait = WALKER_EVERY * (0.6 + Math.random() * 0.8); } } else {
		// Someone under an umbrella
		walk += dt * 5;
		const at = floor(walk) - 14, step = floor(walk / 3) & 1;
		for (let j = 0; j < 30; j++) for (let i = 0; i < 15; i++) {
			const roof = j < 7 && hypot((i - 7) / 7.5, (7 - j) / 7) < 1, man = (j > 8 && j < 13 && abs(i - 7) < 2) || (j > 12 && j < 24 && abs(i - 7) < 2.5 + (j - 12) * 0.12), legs = j > 23 && (i === 5 + step || i === 9 - step);
			if (!(roof || man || legs || (i === 10 && j > 6 && j < 16)) || !open(at + i, wh - 38 + j)) continue;
			ink(roof ? (i % 5 < 3 ? '#e0524a' : '#b83444') : j < 11 && man ? '#f0b890' : legs ? '#1a1838' : dark ? '#3a2c5c' : '#4c78a8');
			bit(wx + at + i, wy + wh - 38 + j, 1, 1);
		}
		if (walk > ww + 16) walk = -1;
	}
	if (!dark) return;
	ink('#f2f8ff');
	for (let i = 0; i < SNOW; i++) {
		const big = i % 5 === 0, y = (hash(i, 41) * wh + time * (big ? 9 : 5 + hash(i, 42) * 3)) % wh, x = (hash(i, 43) * ww + sin(time * 0.5 + i) * 4 - time * 1.2) % ww, X = floor((x + ww) % ww), Y = floor(y);
		if (!open(X, Y)) continue;
		fade((big ? 1 : 0.75) * (O.phone ? 0.35 : 1));
		bit(wx + X, wy + Y, big && open(X + 1, Y) ? 2 : 1, big && open(X, Y + 1) ? 2 : 1);
	}
	fade(1);
}

function writer(dt) {
	const { tx, top, desk, wide } = O, on = state === 'writing' && !reduced;
	if (on) {
		if ((keyWait -= dt) < 0) { key = key < 0 ? floor(Math.random() * 23) : -1; keyWait = key < 0 ? 0.06 : 0.09 + Math.random() * 0.08; if (key >= 0 && bell <= 0) slide += 0.5; }
		if (slide >= 9) bell = 0.5;
		if (bell > 0) { bell -= dt; slide = max(-9, slide - dt * 50); if (bell <= 0) { page += 3; if (page > 33) { page = 13; fall = 0; } } }
	} else { key = -1; slide += (0 - slide) * min(1, dt * 2); }
	const dx = round(-slide), rows = round(page);
	ctx.drawImage(paper.c, 0, 0, 22, rows + 2, (paper.x + dx) * S, (top - 29 - rows) * S, 22 * S, (rows + 2) * S);
	put(roll, dx, 0);
	put(body, 0, 0);
	if (key >= 0) {
		const r = floor(key / 8), x = tx - 1 + 6 + key % 8 * 4 + r, y = top - 23 + 11 + r * 3;
		ink('#1c1628'); bit(x, y, 3, 2); ink('#ffe9b8'); bit(x, y + 1, 3, 1);
		ink('#e8e0e8'); bit(tx + 20, top - 25, 1, 5);
	}
	// The pile of pages, and the one that lands on it
	for (let k = 0; k < 3 + min(5, piled); k++) put(sheet, k % 3 - 1, -k);
	if (fall >= 0) {
		fall += dt * 0.55;
		if (fall >= 1) { fall = -1; piled = piled > 4 ? 0 : piled + 1; } else {
			const v = smooth(0, 1, fall), x = tx + 12 + (sheet.x - tx - 12) * v, y = top - 46 + (40 - piled) * v * v - sin(v * PI) * 16, tilt = round(sin(fall * 9) * 3 * (1 - v));
			ink('#fff4d6');
			for (let k = 0; k < 20; k++) bit(x + k, y + tilt * (k - 10) / 10, 1, 2 + round((1 - v) * 6));
		}
	}
}

function shelf(dt) {
	// The book that was found
	if (shine >= 0) {
		shine += dt;
		const k = smooth(0, 0.9, shine) * (1 - smooth(5.2, 6.4, shine)), n = round(k * 5), { bookX: x, bookY: y } = O;
		if (k > 0.02) {
			ink(dark ? '#ffcf70' : '#ffe9a0');
			for (let g = 3; g > 0; g--) { fade(0.16 * k); bit(x - g * 2, y - 28 - g * 2 + n, 11 + g * 4, 29 + g * 4); }
			fade(0.5 * k); ink('#140a20'); bit(x + 10, y - 24 + n, 2, 25); bit(x, y + n, 12, 2);
			fade(1);
			put(book, 0, n);
			ink('#fff6cc');
			for (let i = 0; i < 6; i++) {
				const v = (shine * 0.5 + i / 6) % 1, r = v < 0.5 ? round(v * 4) : round((1 - v) * 4), X = x + 5 + cos(i * 2.1) * (9 + i * 1.3), Y = y - 15 + n + sin(i * 2.1) * (15 + i) - v * 4;
				fade(k); bit(X - r, Y, r * 2 + 1, 1); bit(X, Y - r, 1, r * 2 + 1);
			}
			fade(1);
		}
		if (shine > 6.5) shine = -1;
	}
	if (peek < 0) { if (MOUSE_EVERY > 0 && !reduced && (peekWait -= dt) < 0) { peek = 0; peekWait = MOUSE_EVERY * (0.6 + Math.random() * 0.8); } } else {
		// A mouse runs along the foot of the wall, and stops to listen
		peek += dt;
		const run = peek < 2 ? peek / 2 * 0.5 : peek < 4.5 ? 0.5 : 0.5 + (peek - 4.5) / 2 * 0.5;
		mouse.x = round(O.near * (0.2 + run * 0.7)); mouse.y = O.foot - 7 + (peek < 2 || peek > 4.5 ? floor(peek * 8) & 1 : 0);
		put(mouse, 0, 0);
		ink('#e88a86'); bit(mouse.x - 4, mouse.y + 5, 5, 1);
		if (peek > 6.5) peek = -1;
	}
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!ready || now - held < 30) return;
	held = now;
	const dt = last ? min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * SPEED * (reduced ? 0.15 : 1)) % 20000;
	ctx.imageSmoothingEnabled = false;
	fade(1);
	draw(base, 0, 0, W, H);
	outside(dt);
	const { fx, F, chairX, cup } = O, writing = state === 'writing';
	if (dark) {
		heat += ((writing ? FIRE_WRITING : FIRE) - heat) * min(1, dt * 0.8);
		if (fx < W - 70) {
			if ((fireWait -= dt) < 0) { fireWait = reduced ? 0.5 : 0.085; burn(); }
			draw(fireC, fx - 20, F - 45, 41, 44);
			ink('#ffb347');
			for (let i = 0; i < 4; i++) { const v = (time * 0.35 + i / 4) % 1; fade(1 - v); bit(fx + sin(i * 2.4 + v * 5) * 10, F - 12 - v * 28, 1, 1); }
		}
		ctx.globalCompositeOperation = 'lighter';
		fade(clamp(0.5 + FIRELIGHT * (sin(time * 1.7) * 0.16 + sin(time * 2.9 + 1) * 0.1 + sin(time * 0.6) * 0.12) + (heat - FIRE) * 0.9, 0, 1));
		draw(glow, 0, 0, W, H);
		ctx.globalCompositeOperation = 'source-over';
		fade(1);
	} else {
		// Dust that glints in the beam
		ink('#fff3b8');
		for (let i = 0; i < DUST; i++) {
			const far = (hash(i, 51) * 0.9 + time * 0.002) % 0.9 * W * 0.4, x = O.wx - far + sin(time * 0.2 + i) * 5, y = O.wy + far * 0.62 + hash(i, 52) * O.wh + sin(time * 0.3 + i * 2) * 6, a = sin(time * 0.9 + i * 2.3);
			if (a > 0 && y < H) { fade(a); bit(x, y, 1, 1); if (a > 0.9) { bit(x - 1, y, 3, 1); bit(x, y - 1, 1, 3); } }
		}
		fade(1);
	}
	if (O.clock) { ink('#f0c060'); const s = round(sin(time * 3.1) * 2); bit(O.clock[0] + s, O.clock[1] + 3, 1, 3); bit(O.clock[0] - 1 + s, O.clock[1] + 5, 3, 2); }
	// The cat breathes; ear and tail move while the AI thinks, and now and then in its sleep
	const busy = state !== 'idle' && !writing;
	if (!reduced && (twitchWait -= dt) < 0) { twitch = busy ? 1.3 : 0.7; twitchWait = busy ? 1.5 + Math.random() : 11 + Math.random() * 14; }
	twitch = max(0, twitch - dt);
	ear = twitch > 0 && floor(twitch * 7) % 3 === 0 ? 1 : 0;
	tail = twitch > 0 ? round(sin(twitch * 8)) : 0;
	put(cats[(tail + 1) * 4 + ear * 2 + (sin(time * 1.5) > 0 ? 1 : 0)], 0, 0);
	// Steam from the tea
	ink(dark ? '#ffe2bc' : '#ffffff');
	for (let i = 0; i < 7; i++) { const v = (time * 0.16 + i / 7) % 1; fade(0.5 * sin(v * PI)); bit(cup[0] - 1 + sin(v * 7 + i) * 1.6, cup[1] - 8 - v * 15, 1, 2); }
	fade(1);
	writer(dt);
	shelf(dt);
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
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) { shine = 0; fall = 0; page = 13; }
			if (d.state !== state) twitchWait = 0;
			state = d.state;
			break;
		case 'mousedown':
			// A tap on the cat wakes an ear
			if (hypot(d.x / P - O.chairX, d.y / P - O.chairY + 36) < 26) twitch = 1.3;
			break;
	}
};
