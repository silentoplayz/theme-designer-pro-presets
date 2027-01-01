/**
 * Title: ASCII Honu Lagoon
 * Description: A Hawaiian lagoon painted in character tiles beside the chat: green sea turtles glide past stroking their flippers, little yellow fish dart in schools, sea grass sways over sand and rocks under a rippling surface, fish scatter from the cursor, a tap sends up a burst of bubbles, and now and then a pod of spinner dolphins races by.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const TURTLES       = 3;      // turtles in the lagoon at once (0-6)
const SWIM_SPEED    = 1;      // how fast everything swims (0.2-3)
const FISH          = 1;      // how often schools of little fish pass (0-3)
const SEAGRASS      = 1;      // how much sea grass grows along the sand (0-2)
const SWAY          = 1;      // how far the sea grass sways (0-2)
const BUBBLES       = 1;      // how many bubbles rise (0-3)
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const DOLPHIN_EVERY = 90;     // average seconds between dolphin pods; 0 turns them off (0-400)
const CURSOR_SCARE  = 1;      // how sharply the fish dart from the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_SHELL   = '#4cb07e';  // turtle shells and sea grass when not following the theme
const COLOR_GOLD    = '#f0c04a';  // shell scutes and the little fish
const COLOR_CORAL   = '#ff7a66';  // coral on the rocks
const COLOR_SILVER  = '#d6e7ee';  // dolphins, bubbles and the surface
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Center calm says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const GL = 't%:;$SX#+';
const HONU = [
	['......mmmmmm........', '....mmpmmmmpmm......', '...mpmmpmmpmmpm..hh.', '..mmmmmmpmmmmmmmhhhe', '.rmmpmmmmmmpmmmmhhh.', 'rr.cccccccccccc.....', '..........fffffff...', '.............ffff...'],
	['......mmmmmm........', '....mmpmmmmpmm......', '...mpmmpmmpmmpm..hh.', '..mmmmmmpmmmmmmmhhhe', '..mmpmmmmmmpmmmmhhh.', '.r.cccccccccccc.....', 'rr...fffffff........', '..ffff..............']
];
const TANG = [['y.yyy.', 'yyyyye', 'y.yyy.'], ['..yyy.', 'yyyyye', '..yyy.']];
const DOLPHIN = [
	['........d.......', '.......dd.......', 't..ddddddddddd..', 'ttdddddddddddedd', 't..uuuuuuuuuuu..', '......uu........'],
	['................', 't......dd.......', 'tt.ddddddddddd..', '.tdddddddddddedd', '...uuuuuuuuuuu..', '......uu........']
];
const ROCK = [['..x.x...', '..www...', '.wwWwww.', 'wwwwwWww'], ['.ww.', 'wWww'], ['....x....', '...wwww..', '.wwwwWwww', 'wwWwwwwww', 'wwwwwwwWw']];
const SAND_ROWS = 2;

const TURTLE_CAP = 6;
const tx = new Float32Array(TURTLE_CAP), ty = new Float32Array(TURTLE_CAP), tdir = new Float32Array(TURTLE_CAP);
const tsp = new Float32Array(TURTLE_CAP), tph = new Float32Array(TURTLE_CAP), tvy = new Float32Array(TURTLE_CAP), twait = new Float32Array(TURTLE_CAP);
const ton = new Uint8Array(TURTLE_CAP);
const FISH_CAP = 40;
const fx = new Float32Array(FISH_CAP), fy = new Float32Array(FISH_CAP), fdir = new Float32Array(FISH_CAP), fsp = new Float32Array(FISH_CAP);
const fph = new Float32Array(FISH_CAP), fvx = new Float32Array(FISH_CAP), fvy = new Float32Array(FISH_CAP), fon = new Uint8Array(FISH_CAP);
const BUB_CAP = 90;
const bx = new Float32Array(BUB_CAP), by = new Float32Array(BUB_CAP), bph = new Float32Array(BUB_CAP), bsp = new Float32Array(BUB_CAP);
const bon = new Uint8Array(BUB_CAP), bsz = new Uint8Array(BUB_CAP);
const POD = 3;
const dx0 = new Float32Array(POD), dy0 = new Float32Array(POD), dph = new Float32Array(POD);
const GRASS_CAP = 140;
const gx = new Float32Array(GRASS_CAP), gh = new Uint8Array(GRASS_CAP), gph = new Float32Array(GRASS_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, sandY = 0, blades = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let schoolWait = 1, bubbleWait = 0, podOn = false, podX = 0, podDir = 1, podWait = DOLPHIN_EVERY * 0.5;
let spr = {}, floor = [], grassG = [], wave = [], bubO = null, bubDot = null;
const mouse = { x: -10000, y: -10000, amount: 0, target: 0 };

function hexToRgb(hex) {
	const n = parseInt(String(hex).slice(1, 7), 16) || 0;
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a.toFixed(3) + ')'; }
function shade(c) {
	const L = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
	return L > 0.55 ? mix(c, [0, 0, 0], 0.38) : mix(c, [255, 255, 255], 0.4);
}

// The chat column's center and the calm band's half-width, and the chat area's edges
function colX() { return column ? column.x : w * 0.5; }
function colHalf() { return column ? column.width * 0.5 + 56 : BAND_WIDTH; }
function areaLo() { return column ? column.left : 0; }
function areaHi() { return column ? column.right : w; }
function band(x) {
	const d = Math.abs(x - colX()) / colHalf();
	const s = Math.min(1, Math.max(0, (d - 0.8) / 0.4));
	return 1 - s * s * (3 - 2 * s);
}
function calm(x) { return 1 - (CALM_CHAT ? CENTER_CALM : 0) * band(x); }
// Filled tiles show through text more than lines do, so swimmers fade further behind the column
function swimCalm(x) { const c = calm(x); return c * (0.6 + 0.4 * c); }
function snap(v) { return Math.round(v * dpr) / dpr; }

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#0d2630' : '#eaf7f5'));
	const shell = hexToRgb(c ? c.accent3 : COLOR_SHELL), gold = hexToRgb(c ? c.accent : COLOR_GOLD), coral = hexToRgb(c ? c.accent2 : COLOR_CORAL);
	const silver = c ? (dark ? mix(hexToRgb(c.text), bg, 0.18) : mix(hexToRgb(c.muted), bg, 0.3)) : (dark ? hexToRgb(COLOR_SILVER) : [118, 140, 150]);
	const muted = c ? hexToRgb(c.muted) : [96, 124, 132];
	const skin = mix(shell, silver, dark ? 0.35 : 0.2);
	return {
		m: mix(shell, gold, 0.25), p: mix(gold, shell, 0.3), h: skin, f: mix(skin, bg, 0.1), r: mix(skin, bg, 0.1),
		c: dark ? mix(gold, [255, 255, 255], 0.45) : mix(gold, bg, 0.3), e: mix(bg, [0, 0, 0], 0.5),
		y: gold, d: dark ? mix(muted, silver, 0.45) : mix(muted, bg, 0.15), u: dark ? mix(silver, bg, 0.1) : mix(muted, bg, 0.45),
		t: dark ? mix(muted, silver, 0.45) : mix(muted, bg, 0.15),
		s: mix(muted, gold, 0.3), w: mix(muted, bg, dark ? 0.3 : 0.1), W: mix(muted, bg, dark ? 0.5 : 0.3), x: coral,
		k: shell, j: mix(shell, gold, 0.35), bub: silver
	};
}

// One sprite from a tile map: each tile a filled square with a character inside
function sprite(map, pal, flip) {
	let wd = 0;
	for (let r = 0; r < map.length; r++) wd = Math.max(wd, map[r].length);
	const s = new OffscreenCanvas(Math.max(1, Math.ceil(wd * TILE * dpr)), Math.max(1, Math.ceil(map.length * TILE * dpr)));
	const g = s.getContext('2d');
	g.setTransform(dpr, 0, 0, dpr, 0, 0);
	g.font = '600 ' + (TILE * 0.78).toFixed(1) + 'px ui-monospace, Menlo, Consolas, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	for (let r = 0; r < map.length; r++) {
		for (let c = 0; c < wd; c++) {
			const col = pal[map[r][flip ? wd - 1 - c : c]];
			if (!col) continue;
			const x = c * TILE, y = r * TILE;
			g.fillStyle = rgba(col, 1);
			g.fillRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
			g.fillStyle = rgba(shade(col), 1);
			g.fillText(GL[(Math.random() * GL.length) | 0], x + TILE / 2, y + TILE / 2 + 0.5);
		}
	}
	s.cols = wd;
	s.rows = map.length;
	return s;
}
function glyphSprite(ch, col, px) {
	const n = Math.ceil(px * 1.4 * dpr), s = new OffscreenCanvas(n, n), g = s.getContext('2d');
	g.font = '600 ' + (px * dpr).toFixed(1) + 'px ui-monospace, Menlo, Consolas, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	g.fillStyle = rgba(col, 1);
	g.fillText(ch, n / 2, n / 2);
	return s;
}
// [frame][facing right 0, left 1][shimmer variant]
function swimmer(frames, p) { return frames.map((m) => [[sprite(m, p), sprite(m, p)], [sprite(m, p, true), sprite(m, p, true)]]); }

function buildSprites() {
	const p = palette();
	spr.honu = swimmer(HONU, p);
	spr.tang = swimmer(TANG, p);
	spr.dolphin = swimmer(DOLPHIN, p);
	grassG = [];
	for (const col of [p.k, p.j]) grassG.push(['|', '/', '\\'].map((ch) => glyphSprite(ch, col, TILE)));
	wave = [glyphSprite('~', p.bub, TILE), glyphSprite('-', p.bub, TILE), glyphSprite('*', p.y, TILE)];
	bubO = glyphSprite('o', p.bub, TILE * 0.9);
	bubDot = glyphSprite('°', p.bub, TILE * 0.9);
	buildFloor(p);
}

// Sand, rocks and where the sea grass grows, across the chat area, faded by where each piece sits
function buildFloor(p) {
	if (!w) return;
	sandY = h - SAND_ROWS * TILE;
	const lo = areaLo() + 4, hi = areaHi() - 4, rows = 7;
	const rocks = [];
	for (let x = lo + Math.random() * 4 * TILE; x < hi - 9 * TILE; x += TILE * (9 + Math.random() * 14)) rocks.push([ROCK[(Math.random() * ROCK.length) | 0], x]);
	blades = 0;
	const step = TILE * 1.1 / Math.max(0.2, SEAGRASS);
	for (let x = lo + Math.random() * step; x < hi - TILE && blades < GRASS_CAP && SEAGRASS > 0; x += step * (0.5 + Math.random())) {
		gx[blades] = x; gh[blades] = 2 + ((Math.random() * 6) | 0); gph[blades] = Math.random() * 6.28; blades++;
	}
	const sand = [];
	for (let r = 0; r < SAND_ROWS; r++) sand.push('ssss');
	floor = [];
	for (let v = 0; v < 2; v++) {
		const layer = new OffscreenCanvas(Math.max(1, Math.ceil(w * dpr)), Math.ceil(rows * TILE * dpr));
		const g = layer.getContext('2d');
		for (const r of rocks) {
			const s = sprite(r[0], p);
			g.globalAlpha = calm(r[1] + s.cols * TILE / 2);
			g.drawImage(s, Math.round(r[1] * dpr), Math.round((rows - SAND_ROWS - s.rows) * TILE * dpr));
		}
		const s = sprite(sand, p);
		for (let x = lo; x + 4 * TILE <= hi; x += 4 * TILE) {
			g.globalAlpha = calm(x + 2 * TILE);
			g.drawImage(s, Math.round(x * dpr), Math.round((rows - SAND_ROWS) * TILE * dpr));
		}
		floor.push(layer);
	}
	floor.top = h - rows * TILE;
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	buildSprites();
}

function turtle(i, x) {
	ton[i] = 1;
	tdir[i] = Math.random() < 0.5 ? 1 : -1;
	tsp[i] = 16 + Math.random() * 10;
	tph[i] = Math.random() * 6.28;
	ty[i] = h * (0.14 + Math.random() * 0.5);
	tvy[i] = 0;
	tx[i] = x === undefined ? (tdir[i] > 0 ? areaLo() - 20 * TILE : areaHi()) : x;
}

// A school of little fish swimming in a loose cluster
function school() {
	const n = 5 + ((Math.random() * 5) | 0), dir = Math.random() < 0.5 ? 1 : -1, y0 = h * (0.2 + Math.random() * 0.55), sp = 48 + Math.random() * 18;
	for (let k = 0; k < n; k++) {
		for (let i = 0; i < FISH_CAP; i++) {
			if (fon[i]) continue;
			fon[i] = 1; fdir[i] = dir; fsp[i] = sp * (0.94 + Math.random() * 0.12); fph[i] = Math.random() * 6.28; fvx[i] = 0; fvy[i] = 0;
			fx[i] = (dir > 0 ? areaLo() - 7 * TILE : areaHi() + TILE) - dir * Math.random() * 14 * TILE;
			fy[i] = y0 + (Math.random() - 0.5) * TILE * 7;
			break;
		}
	}
}

function bubble(x, y) {
	for (let i = 0; i < BUB_CAP; i++) if (!bon[i]) { bon[i] = 1; bx[i] = x; by[i] = y; bph[i] = Math.random() * 6.28; bsz[i] = Math.random() < 0.5 ? 1 : 0; bsp[i] = 22 + Math.random() * 16; return; }
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!ctx || !w) return;
	const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
	last = now;
	const pace = reduced ? REDUCED_SPEED : 1;
	time = (time + dt * pace) % 100000;
	mouse.target = Math.max(0, mouse.target - dt * 0.7);
	mouse.amount += (mouse.target - mouse.amount) * Math.min(1, dt * 4);
	const v = SHIMMER > 0 ? ((time * SHIMMER) | 0) & 1 : 0;
	const lo = areaLo(), hi = areaHi(), sp = SWIM_SPEED * pace;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// The surface: two rows of ripples sliding against each other, with glints of sun
	for (let r = 0; r < 2; r++) {
		const shift = ((time * (r ? -10 : 14)) % TILE + TILE) % TILE, y = TILE * (0.7 + r);
		for (let x = lo - TILE + shift; x < hi; x += TILE) {
			const a = calm(x) * (dark ? 0.55 : 0.6) * (r ? 0.6 : 1);
			if (a < 0.03) continue;
			const k = ((x - shift) / TILE + r * 3) | 0;
			const glint = r === 0 && Math.sin(k * 12.9898 + ((time * 0.7) | 0) * 78.233) > 0.985;
			ctx.globalAlpha = glint ? Math.min(1, a * 1.6) : a;
			ctx.drawImage(glint ? wave[2] : k % 4 === 0 ? wave[1] : wave[0], x, y - TILE * 0.7, TILE * 1.4, TILE * 1.4);
		}
	}

	// Dolphins racing by near the surface now and then
	if (DOLPHIN_EVERY > 0 && !reduced) {
		if (!podOn) {
			podWait -= dt;
			if (podWait <= 0) {
				podOn = true; podDir = Math.random() < 0.5 ? 1 : -1; podX = podDir > 0 ? lo - 20 * TILE : hi + 4 * TILE;
				for (let k = 0; k < POD; k++) { dx0[k] = -podDir * k * TILE * (9 + Math.random() * 6); dy0[k] = h * 0.08 + k * TILE * 2.2; dph[k] = Math.random() * 6.28; }
			}
		} else {
			podX += podDir * 120 * dt;
			if ((podDir > 0 && podX > hi + 50 * TILE) || (podDir < 0 && podX < lo - 50 * TILE)) { podOn = false; podWait = DOLPHIN_EVERY * (0.6 + Math.random() * 0.8); }
			for (let k = 0; k < POD; k++) {
				const x = podX + dx0[k], y = dy0[k] + Math.sin(time * 2.4 + dph[k]) * 14;
				const a = swimCalm(x + 8 * TILE) * (dark ? 0.75 : 0.65);
				if (a < 0.03) continue;
				ctx.globalAlpha = a;
				ctx.drawImage(spr.dolphin[((time * 3 + dph[k]) | 0) & 1][podDir > 0 ? 0 : 1][v], snap(x), snap(y), 16 * TILE, 6 * TILE);
			}
		}
	}

	// Sea grass, a column of characters per blade that bends with the swell
	for (let k = 0; k < blades; k++) {
		const a = calm(gx[k]) * (dark ? 0.85 : 0.8);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		for (let j = 0; j < gh[k]; j++) {
			const lean = Math.sin(time * 0.8 + gph[k] - j * 0.3) * SWAY, off = lean * j * 1.8;
			const g = grassG[(j + k) & 1][lean > 0.45 ? 1 : lean < -0.45 ? 2 : 0];
			ctx.drawImage(g, snap(gx[k] + off - TILE * 0.2), snap(sandY - (j + 1) * TILE - TILE * 0.2), TILE * 1.4, TILE * 1.4);
		}
	}

	// Turtles: a slow glide with a gentle rise and fall, a stroke of the flippers every second or so
	const scare = mouse.amount * CURSOR_SCARE;
	for (let i = 0; i < Math.min(TURTLE_CAP, TURTLES); i++) {
		if (!ton[i]) {
			twait[i] -= dt * pace;
			if (twait[i] <= 0) turtle(i);
			continue;
		}
		tx[i] += tdir[i] * tsp[i] * sp * dt;
		if (scare > 0.01) {
			const ddx = tx[i] + 10 * TILE - mouse.x, ddy = ty[i] + 4 * TILE - mouse.y, d2 = ddx * ddx + ddy * ddy;
			if (d2 < 40000) tvy[i] += (ddy >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 200) * 60 * scare * dt;
		}
		tvy[i] *= Math.max(0, 1 - dt * 0.8);
		ty[i] += (tvy[i] + Math.sin(time * 0.35 + tph[i]) * 7) * pace * dt;
		ty[i] = Math.max(3 * TILE, Math.min(sandY - 11 * TILE, ty[i]));
		if ((tdir[i] > 0 && tx[i] > hi + TILE) || (tdir[i] < 0 && tx[i] < lo - 21 * TILE)) { ton[i] = 0; twait[i] = 3 + Math.random() * 8; continue; }
		const a = swimCalm(tx[i] + 10 * TILE) * (dark ? 1 : 0.9);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(spr.honu[((time * 0.9 + tph[i]) | 0) & 1][tdir[i] > 0 ? 0 : 1][v], snap(tx[i]), snap(ty[i]), 20 * TILE, 8 * TILE);
		if (BUBBLES > 0 && Math.random() < dt * 0.12 * BUBBLES) bubble(tx[i] + (tdir[i] > 0 ? 19 : 1) * TILE, ty[i] + 2 * TILE);
	}

	// Little fish, darting from the cursor
	schoolWait -= dt * pace * FISH;
	if (FISH > 0 && schoolWait <= 0) { school(); schoolWait = 4 + Math.random() * 6; }
	for (let i = 0; i < FISH_CAP; i++) {
		if (!fon[i]) continue;
		if (scare > 0.01) {
			const ddx = fx[i] + 3 * TILE - mouse.x, ddy = fy[i] + TILE - mouse.y, d2 = ddx * ddx + ddy * ddy;
			if (d2 < 19600) { const f = (1 - Math.sqrt(d2) / 140) * 420 * scare * dt; fvx[i] += (ddx >= 0 ? 1 : -1) * f * 0.5; fvy[i] += (ddy >= 0 ? 1 : -1) * f; }
		}
		fvx[i] *= Math.max(0, 1 - dt * 2.5);
		fvy[i] *= Math.max(0, 1 - dt * 2.5);
		fx[i] += (fdir[i] * fsp[i] * SWIM_SPEED + fvx[i]) * pace * dt;
		fy[i] += (fvy[i] + Math.sin(time * 2 + fph[i]) * 8) * pace * dt;
		fy[i] = Math.max(3 * TILE, Math.min(sandY - 4 * TILE, fy[i]));
		if (fx[i] > hi + 12 * TILE || fx[i] < lo - 18 * TILE) { fon[i] = 0; continue; }
		const a = swimCalm(fx[i] + 3 * TILE) * (dark ? 1 : 0.9);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(spr.tang[((time * 6 + fph[i]) | 0) & 1][fdir[i] > 0 ? 0 : 1][v], snap(fx[i]), snap(fy[i]), 6 * TILE, 3 * TILE);
	}

	// Sand and rocks
	if (floor.length) { ctx.globalAlpha = 1; ctx.drawImage(floor[v], 0, floor.top, w, 7 * TILE); }

	// Bubbles from the grass and the turtles, rising and wobbling
	bubbleWait -= dt * pace * BUBBLES;
	if (BUBBLES > 0 && bubbleWait <= 0 && blades) { const k = (Math.random() * blades) | 0; bubble(gx[k], sandY - gh[k] * TILE); bubbleWait = 0.5 + Math.random() * 0.9; }
	for (let i = 0; i < BUB_CAP; i++) {
		if (!bon[i]) continue;
		by[i] -= bsp[i] * pace * dt;
		if (by[i] < 2 * TILE) { bon[i] = 0; continue; }
		const x = bx[i] + Math.sin(time * 2 + bph[i]) * 3;
		ctx.globalAlpha = calm(x) * (dark ? 0.7 : 0.6);
		const s = bsz[i] ? bubO : bubDot, sz = s.width / dpr;
		ctx.drawImage(s, x - sz / 2, by[i] - sz / 2, sz, sz);
	}
	ctx.restore();
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			reduced = !!d.reducedMotion;
			column = d.column || null;
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			size(d.width, d.height, d.dpr);
			for (let i = 0; i < Math.min(TURTLE_CAP, TURTLES); i++) turtle(i, areaLo() + Math.random() * (areaHi() - areaLo() - 20 * TILE));
			school();
			for (let i = 0; i < FISH_CAP; i++) if (fon[i]) fx[i] += fdir[i] * (areaHi() - areaLo()) * 0.4;
			requestAnimationFrame(frame);
			break;
		case 'resize':
			if (ctx) size(d.width, d.height, d.dpr);
			break;
		case 'theme':
			theme = d;
			dark = d.dark !== false;
			if (ctx) buildSprites();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'layout':
			column = d.column || null;
			if (ctx) buildFloor(palette());
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// A burst of bubbles from the tap, and the little fish nearby scatter
			if (reduced || !ctx) break;
			for (let k = 0; k < 12; k++) bubble(d.x + (Math.random() - 0.5) * 36, d.y + (Math.random() - 0.5) * 24);
			for (let i = 0; i < FISH_CAP; i++) {
				if (!fon[i]) continue;
				const ddx = fx[i] + 3 * TILE - d.x, ddy = fy[i] + TILE - d.y, dist = Math.sqrt(ddx * ddx + ddy * ddy);
				if (dist < 220) { const f = (1 - dist / 220) * 160; fvx[i] += (ddx >= 0 ? 1 : -1) * f; fvy[i] += (ddy >= 0 ? 1 : -1) * f * 0.7; }
			}
			break;
		}
	}
};
