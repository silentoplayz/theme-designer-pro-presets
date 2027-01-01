/**
 * Title: ASCII Reef
 * Description: A reef painted in character tiles beside the chat: kelp sways over coral and sand, schools of fish flick their tails as they swim past and veer from the cursor, bubbles rise, a tap sends out a ring of bubbles, and now and then a whale glides by far behind.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const FISH_COUNT    = 14;     // fish swimming at once (0-30)
const SWIM_SPEED    = 1;      // how fast the fish swim (0.2-3)
const KELP          = 1;      // how much kelp grows along the sand (0-2)
const SWAY          = 1;      // how far the kelp sways (0-2)
const BUBBLES       = 1;      // how many bubbles rise (0-3)
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const WHALE_EVERY   = 90;     // average seconds between whales passing; 0 turns them off (0-400)
const CURSOR_SCARE  = 1;      // how sharply fish veer away from the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_FISH    = '#ffb340';  // small fish when not following the theme
const COLOR_CORAL   = '#ef6f8e';  // coral and the stripes of the large fish
const COLOR_KELP    = '#3fae6a';  // kelp
const COLOR_SILVER  = '#d8e6f0';  // large fish and bubbles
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
const FISH_A = [['....aaa..', 'a..abbaa.', 'aaaaabaea', 'a..abbaa.', '....aaa..'], ['....aaa..', '.a.abbaa.', '.aaaabaea', '.a.abbaa.', '....aaa..']];
const FISH_B = [['.......c.....', '......ccc....', 'c...cdcccc...', 'cc.cdcccdcec.', 'c...cdcccc...', '......ccc....', '.......c.....'],
	['.......c.....', '......ccc....', '.c..cdcccc...', '.c.cdcccdcec.', '.c..cdcccc...', '......ccc....', '.......c.....']];
const WHALE = ['........wwwwwwww', '....wwwwwwwwwwwwwww', '..wwwwwwwwwwwwwwwwwwww..ww', '.wwewwwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwwwwww', 'uuuuuuuuuuuwwwwwwwwww', '.uuuuuuuuuuuuwwwww', '...uuuuuuuu'];
const CORAL = [['.p...p...', '.pp.pp.p.', '..ppp.pp.', '...ppppp.', '..ppppp..'], ['..q.q..', '.qqqqq.', 'qqqqqqq', '.qqqqq.'], ['p.p', 'ppp', '.p.']];
const SAND_ROWS = 2;

const FISH_CAP = 30;
const fx = new Float32Array(FISH_CAP), fy = new Float32Array(FISH_CAP), fdir = new Float32Array(FISH_CAP);
const fsp = new Float32Array(FISH_CAP), fph = new Float32Array(FISH_CAP), fvy = new Float32Array(FISH_CAP);
const fkind = new Uint8Array(FISH_CAP), fon = new Uint8Array(FISH_CAP);
const BUB_CAP = 80;
const bx = new Float32Array(BUB_CAP), by = new Float32Array(BUB_CAP), bph = new Float32Array(BUB_CAP), bon = new Uint8Array(BUB_CAP), bsz = new Uint8Array(BUB_CAP);
const RING_CAP = 4;
const rx = new Float32Array(RING_CAP), ry = new Float32Array(RING_CAP), rage = new Float32Array(RING_CAP), ron = new Uint8Array(RING_CAP);
const KELP_CAP = 60;
const kx = new Float32Array(KELP_CAP), kh = new Uint8Array(KELP_CAP), kph = new Float32Array(KELP_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, sandY = 0, kelps = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let schoolWait = 0, bubbleWait = 0, whaleOn = false, whaleX = 0, whaleY = 0, whaleDir = 1, whaleWait = WHALE_EVERY * 0.5;
let spr = {}, floor = [], kelpTiles = [], bubO = null, bubDot = null;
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
	const bg = hexToRgb(c ? c.background : (dark ? '#0f1c2a' : '#eef6f8'));
	const fish = hexToRgb(c ? c.accent : COLOR_FISH);
	const coral = hexToRgb(c ? c.accent2 : COLOR_CORAL);
	const kelp = hexToRgb(c ? c.accent3 : COLOR_KELP);
	const silver = c ? (dark ? mix(hexToRgb(c.text), bg, 0.15) : mix(hexToRgb(c.muted), bg, 0.35)) : (dark ? hexToRgb(COLOR_SILVER) : [120, 140, 158]);
	const muted = c ? hexToRgb(c.muted) : [96, 118, 140];
	return {
		a: fish, b: mix(fish, coral, 0.55), e: mix(bg, [0, 0, 0], 0.5), c: silver, d: coral,
		w: mix(muted, bg, dark ? 0.45 : 0.25), u: mix(muted, silver, 0.4),
		p: coral, q: mix(coral, fish, 0.45), s: mix(muted, fish, 0.25), k: kelp, j: mix(kelp, bg, 0.3), bub: silver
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

function buildSprites() {
	const p = palette();
	// [kind][frame][facing right 0, left 1][shimmer variant]
	spr.fish = [FISH_A, FISH_B].map((frames) => frames.map((m) => [[sprite(m, p), sprite(m, p)], [sprite(m, p, true), sprite(m, p, true)]]));
	spr.whaleL = sprite(WHALE, p);
	spr.whaleR = sprite(WHALE, p, true);
	kelpTiles = [];
	for (let v = 0; v < 2; v++) kelpTiles.push([sprite(['k'], p), sprite(['j'], p), sprite(['k'], p)]);
	bubO = glyphSprite('o', p.bub, TILE * 0.9);
	bubDot = glyphSprite('°', p.bub, TILE * 0.9);
	buildFloor(p);
}

// Sand, coral and where the kelp grows, across the chat area, faded by where each piece sits
function buildFloor(p) {
	if (!w) return;
	sandY = h - SAND_ROWS * TILE;
	const lo = areaLo() + 4, hi = areaHi() - 4;
	const corals = [];
	for (let x = lo + Math.random() * 3 * TILE; x < hi - 9 * TILE; x += TILE * (6 + Math.random() * 10)) corals.push([CORAL[(Math.random() * CORAL.length) | 0], x]);
	kelps = 0;
	const step = TILE * 3.2 / Math.max(0.2, KELP);
	for (let x = lo + Math.random() * step; x < hi - TILE && kelps < KELP_CAP && KELP > 0; x += step * (0.6 + Math.random() * 0.8)) {
		kx[kelps] = x; kh[kelps] = 5 + ((Math.random() * 10) | 0); kph[kelps] = Math.random() * 6.28; kelps++;
	}
	const sand = [];
	for (let r = 0; r < SAND_ROWS; r++) sand.push('ssss');
	floor = [];
	const rows = 7;
	for (let v = 0; v < 2; v++) {
		const layer = new OffscreenCanvas(Math.max(1, Math.ceil(w * dpr)), Math.ceil(rows * TILE * dpr));
		const g = layer.getContext('2d');
		for (const c of corals) {
			const s = sprite(c[0], p);
			g.globalAlpha = calm(c[1] + s.cols * TILE / 2);
			g.drawImage(s, Math.round(c[1] * dpr), Math.round((rows - SAND_ROWS - s.rows) * TILE * dpr));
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

// A school of one kind enters from a side and swims across
function school() {
	const kind = Math.random() < 0.65 ? 0 : 1, n = kind ? 1 + ((Math.random() * 2) | 0) : 3 + ((Math.random() * 4) | 0);
	const dir = Math.random() < 0.5 ? 1 : -1, y0 = h * (0.12 + Math.random() * 0.6), sp = (kind ? 34 : 52) * (0.8 + Math.random() * 0.4);
	let alive = 0;
	for (let i = 0; i < FISH_CAP; i++) alive += fon[i];
	for (let k = 0; k < n && alive < FISH_COUNT; k++) {
		for (let i = 0; i < FISH_CAP; i++) {
			if (fon[i]) continue;
			fon[i] = 1; fkind[i] = kind; fdir[i] = dir; fsp[i] = sp * (0.92 + Math.random() * 0.16);
			fx[i] = (dir > 0 ? areaLo() - 14 * TILE : areaHi() + TILE) - dir * k * TILE * (kind ? 16 : 8) * (0.7 + Math.random() * 0.6);
			fy[i] = y0 + (Math.random() - 0.5) * TILE * 8; fph[i] = Math.random() * 6.28; fvy[i] = 0;
			alive++;
			break;
		}
	}
}

function bubble(x, y) {
	for (let i = 0; i < BUB_CAP; i++) if (!bon[i]) { bon[i] = 1; bx[i] = x; by[i] = y; bph[i] = Math.random() * 6.28; bsz[i] = Math.random() < 0.5 ? 1 : 0; return; }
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

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(areaLo(), 0, areaHi() - areaLo(), h);
	ctx.clip();

	// Whale, far behind everything
	if (WHALE_EVERY > 0 && !reduced) {
		if (!whaleOn) {
			whaleWait -= dt;
			if (whaleWait <= 0) { whaleOn = true; whaleDir = Math.random() < 0.5 ? 1 : -1; whaleX = whaleDir > 0 ? -26 * TILE : w; whaleY = h * (0.08 + Math.random() * 0.15); }
		} else {
			whaleX += whaleDir * 16 * dt;
			if (whaleX < -28 * TILE || whaleX > w + 2 * TILE) { whaleOn = false; whaleWait = WHALE_EVERY * (0.6 + Math.random() * 0.8); }
			ctx.globalAlpha = swimCalm(whaleX + 13 * TILE) * (dark ? 0.5 : 0.4);
			ctx.drawImage(whaleDir > 0 ? spr.whaleR : spr.whaleL, snap(whaleX), snap(whaleY + Math.sin(time * 0.5) * 4), 26 * TILE, 8 * TILE);
		}
	}

	// Kelp, swaying tile by tile from the sand
	for (let k = 0; k < kelps; k++) {
		const a = calm(kx[k]) * (dark ? 0.9 : 0.8);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		for (let j = 0; j < kh[k]; j++) {
			const off = Math.sin(time * 0.9 + kph[k] - j * 0.35) * j * 1.6 * SWAY;
			ctx.drawImage(kelpTiles[v][(j + k) % 3], snap(kx[k] + off), snap(sandY - (j + 1) * TILE), TILE, TILE);
		}
	}

	// Fish
	schoolWait -= dt * pace;
	if (schoolWait <= 0) { school(); schoolWait = 2 + Math.random() * 5; }
	const scare = mouse.amount * CURSOR_SCARE;
	for (let i = 0; i < FISH_CAP; i++) {
		if (!fon[i]) continue;
		const fw = (fkind[i] ? 13 : 9) * TILE, fh = (fkind[i] ? 7 : 5) * TILE;
		fx[i] += fdir[i] * fsp[i] * SWIM_SPEED * pace * dt;
		if (scare > 0.01) {
			const dx = fx[i] + fw / 2 - mouse.x, dy = fy[i] + fh / 2 - mouse.y, d2 = dx * dx + dy * dy;
			if (d2 < 22500) fvy[i] += (dy >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 150) * 260 * scare * dt;
		}
		fvy[i] *= Math.max(0, 1 - dt * 2);
		fy[i] += (fvy[i] + Math.sin(time * 1.2 + fph[i]) * 6) * pace * dt;
		fy[i] = Math.max(TILE, Math.min(sandY - fh - 2 * TILE, fy[i]));
		if ((fdir[i] > 0 && fx[i] > areaHi() + TILE) || (fdir[i] < 0 && fx[i] < areaLo() - fw - TILE)) { fon[i] = 0; continue; }
		const a = swimCalm(fx[i] + fw / 2) * (dark ? 1 : 0.85);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		const f = ((time * 4 + fph[i]) | 0) & 1;
		ctx.drawImage(spr.fish[fkind[i]][f][fdir[i] > 0 ? 0 : 1][v], snap(fx[i]), snap(fy[i]), fw, fh);
		if (BUBBLES > 0 && Math.random() < dt * 0.15 * BUBBLES) bubble(fx[i] + (fdir[i] > 0 ? fw : 0), fy[i] + fh / 2);
	}

	// Sand and coral
	if (floor.length) { ctx.globalAlpha = 1; ctx.drawImage(floor[v], 0, floor.top, w, 7 * TILE); }

	// Bubbles from the kelp, rising and wobbling
	bubbleWait -= dt * pace * BUBBLES;
	if (BUBBLES > 0 && bubbleWait <= 0 && kelps) { const k = (Math.random() * kelps) | 0; bubble(kx[k], sandY - kh[k] * TILE); bubbleWait = 0.25 + Math.random() * 0.5; }
	for (let i = 0; i < BUB_CAP; i++) {
		if (!bon[i]) continue;
		by[i] -= 28 * pace * dt;
		if (by[i] < -TILE) { bon[i] = 0; continue; }
		const x = bx[i] + Math.sin(time * 2 + bph[i]) * 3;
		ctx.globalAlpha = calm(x) * (dark ? 0.75 : 0.65);
		const s = bsz[i] ? bubO : bubDot, sz = s.width / dpr;
		ctx.drawImage(s, x - sz / 2, by[i] - sz / 2, sz, sz);
	}

	// Rings of bubbles from taps
	for (let r = 0; r < RING_CAP; r++) {
		if (!ron[r]) continue;
		rage[r] += dt;
		if (rage[r] > 1.6) { ron[r] = 0; continue; }
		const rad = 12 + rage[r] * 70, n = 10 + ((rad / 9) | 0), sz = bubO.width / dpr;
		ctx.globalAlpha = (1 - rage[r] / 1.6) * 0.8 * calm(rx[r]);
		for (let k = 0; k < n; k++) {
			const t = k / n * 6.2832;
			ctx.drawImage(bubO, rx[r] + Math.cos(t) * rad - sz / 2, ry[r] + Math.sin(t) * rad - sz / 2, sz, sz);
		}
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
			for (let k = 0; k < 3; k++) { school(); for (let i = 0; i < FISH_CAP; i++) if (fon[i]) fx[i] = areaLo() + Math.random() * (areaHi() - areaLo()); }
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
			// A ring of bubbles spreading from the tap
			if (reduced || !ctx) break;
			let k = 0;
			for (let r = 0; r < RING_CAP; r++) { if (!ron[r]) { k = r; break; } if (rage[r] > rage[k]) k = r; }
			ron[k] = 1; rx[k] = d.x; ry[k] = d.y; rage[k] = 0;
			break;
		}
	}
};
