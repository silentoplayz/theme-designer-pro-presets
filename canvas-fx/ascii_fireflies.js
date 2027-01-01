/**
 * Title: ASCII Fireflies
 * Description: A night meadow painted in characters beside the chat: fireflies wander and blink over swaying grass and wildflowers under a tree and a sky of twinkling stars; they drift toward the cursor, a tap sets off a wave of flashes spreading outward, and now and then the whole meadow blinks in sync.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const FIREFLY_COUNT = 40;     // fireflies in the meadow (0-80)
const WANDER        = 1;      // how fast the fireflies wander (0.2-3)
const BLINK         = 1;      // how often each firefly flashes (0.3-3)
const GLOW          = 1;      // how brightly a flash glows (0-2)
const GRASS         = 1;      // how thick the grass grows (0-2)
const STARS         = 1;      // how many stars fill the sky (0-3)
const SHOW_TREE     = true;   // a tree in the wider margin
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const SYNC_EVERY    = 60;     // average seconds between meadow-wide synchronized flashes; 0 turns them off (0-400)
const CURSOR_LURE   = 1;      // how keenly fireflies drift toward the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_FLY     = '#d6ff5c';  // firefly light when not following the theme
const COLOR_FLOWER  = '#c48cff';  // wildflowers
const COLOR_GRASS   = '#3fa060';  // grass and the tree
const COLOR_STAR    = '#cfd8ee';  // stars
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
const TREE = ['.....TTTTT.....', '...TTTTTTTTT...', '..TTTTTTTTTTT..', '.TTTTTTTTTTTTT.', 'TTTTTTTTTTTTTTT', 'TTTTTTTTTTTTTTT', '.TTTTTTTTTTTTT.',
	'..TTTTTTTTTTT..', '...TTTTKTTTT...', '......KKK......', '......KKK......', '......KKK......', '.....KKKKK.....'];

const FCAP = 80;
const fx = new Float32Array(FCAP), fy = new Float32Array(FCAP), fvx = new Float32Array(FCAP), fvy = new Float32Array(FCAP);
const fp = new Float32Array(FCAP), fper = new Float32Array(FCAP), fseed = new Float32Array(FCAP), fz = new Float32Array(FCAP);
const STAR_CAP = 120;
const stx = new Float32Array(STAR_CAP), sty = new Float32Array(STAR_CAP), stph = new Float32Array(STAR_CAP), stk = new Uint8Array(STAR_CAP);
const GRASS_CAP = 220;
const gx = new Float32Array(GRASS_CAP), gh = new Uint8Array(GRASS_CAP), gph = new Float32Array(GRASS_CAP), gflower = new Uint8Array(GRASS_CAP);
const WAVE_CAP = 4;
const wx = new Float32Array(WAVE_CAP), wy = new Float32Array(WAVE_CAP), wr = new Float32Array(WAVE_CAP), wsp = new Float32Array(WAVE_CAP);
const wmax = new Float32Array(WAVE_CAP), won = new Uint8Array(WAVE_CAP), wtap = new Uint8Array(WAVE_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, flies = 0, stars = 0, blades = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let syncWait = SYNC_EVERY * 0.5;
let tree = [], grassG = [], starG = [], glow = null, flyTile = [], flyDim = null, flower = [], ringDot = null;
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
function snap(v) { return Math.round(v * dpr) / dpr; }
// Where a piece `cols` tiles wide sits in the wider margin, or at the area's edge when both margins are narrow
function widerSide() { return areaHi() - colX() >= colX() - areaLo() ? 1 : -1; }
function sideX(side, cols) {
	const half = colHalf() * 0.9, wpx = cols * TILE;
	const room = side > 0 ? areaHi() - colX() - half : colX() - half - areaLo();
	if (room > wpx + 2 * TILE) return side > 0 ? colX() + half + (room - wpx) / 2 : areaLo() + (room - wpx) / 2;
	return side > 0 ? areaHi() - wpx - TILE : areaLo() + TILE;
}

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#0c1612' : '#f1f3ea'));
	const muted = c ? hexToRgb(c.muted) : [100, 116, 108];
	const fly = hexToRgb(c ? c.accent : COLOR_FLY), flowerCol = hexToRgb(c ? c.accent2 : COLOR_FLOWER), grass = hexToRgb(c ? c.accent3 : COLOR_GRASS);
	const star = c ? (dark ? mix(hexToRgb(c.text), bg, 0.2) : mix(muted, bg, 0.2)) : hexToRgb(COLOR_STAR);
	return {
		bg, fly, flower: flowerCol, star, k: grass, j: mix(grass, bg, 0.35),
		T: mix(grass, bg, dark ? 0.72 : 0.5), t: mix(grass, bg, dark ? 0.8 : 0.62), K: mix(muted, bg, dark ? 0.65 : 0.35)
	};
}

// One sprite from a tile map: each tile a filled square with a character inside
function sprite(map, pal) {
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
			const col = pal[map[r][c]];
			if (!col) continue;
			const x = c * TILE, y = r * TILE;
			g.fillStyle = rgba(col, 1);
			g.fillRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
			g.fillStyle = rgba(shade(col), 1);
			g.fillText(GL[(Math.random() * GL.length) | 0], x + TILE / 2, y + TILE / 2 + 0.5);
		}
	}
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
	// The canopy gets a scatter of darker leaves
	const map = TREE.map((row) => row.replace(/T/g, () => (Math.random() < 0.3 ? 't' : 'T')));
	tree = [sprite(map, p), sprite(map, p)];
	grassG = [];
	for (const col of [p.k, p.j]) grassG.push(['|', '/', '\\', ','].map((ch) => glyphSprite(ch, col, TILE)));
	starG = [glyphSprite('.', p.star, TILE), glyphSprite('+', p.star, TILE * 0.9), glyphSprite('*', p.star, TILE * 0.9)];
	const n = Math.ceil(TILE * 8 * dpr), s = new OffscreenCanvas(n, n), g = s.getContext('2d');
	const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
	gr.addColorStop(0, rgba(p.fly, 0.7));
	gr.addColorStop(0.3, rgba(p.fly, 0.2));
	gr.addColorStop(1, rgba(p.fly, 0));
	g.fillStyle = gr;
	g.fillRect(0, 0, n, n);
	glow = s;
	flyTile = [sprite(['f'], { f: p.fly }), sprite(['f'], { f: p.fly })];
	flyDim = glyphSprite('·', mix(p.fly, p.bg, dark ? 0.45 : 0.3), TILE);
	flower = [sprite(['f'], { f: p.flower }), sprite(['f'], { f: p.flower })];
	ringDot = glyphSprite('·', p.fly, TILE);
	plant();
}

// Grass blades and stars across the chat area
function plant() {
	if (!w) return;
	const lo = areaLo(), hi = areaHi(), step = TILE * 0.9 / Math.max(0.2, GRASS);
	blades = 0;
	for (let x = lo + Math.random() * step; x < hi && blades < GRASS_CAP && GRASS > 0; x += step * (0.5 + Math.random())) {
		gx[blades] = x; gh[blades] = 2 + ((Math.random() * 5) | 0); gph[blades] = Math.random() * 6.28; gflower[blades] = Math.random() < 0.12 ? 1 : 0; blades++;
	}
	stars = Math.min(STAR_CAP, Math.round(40 * STARS));
	for (let i = 0; i < stars; i++) { stx[i] = lo + Math.random() * (hi - lo); sty[i] = Math.random() * h * 0.5; stph[i] = Math.random() * 6.28; stk[i] = Math.random() < 0.15 ? (Math.random() < 0.3 ? 2 : 1) : 0; }
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	buildSprites();
}

function firefly(i) {
	fx[i] = areaLo() + Math.random() * (areaHi() - areaLo());
	fy[i] = h * (0.35 + Math.random() * 0.6);
	fvx[i] = 0; fvy[i] = 0; fp[i] = Math.random(); fper[i] = 3 + Math.random() * 4; fseed[i] = Math.random() * 100; fz[i] = Math.random();
}
function syncWave(x, y, speed, max, tap) {
	let k = 0;
	for (let r = 0; r < WAVE_CAP; r++) { if (!won[r]) { k = r; break; } if (wr[r] > wr[k]) k = r; }
	won[k] = 1; wx[k] = x; wy[k] = y; wr[k] = 0; wsp[k] = speed; wmax[k] = max; wtap[k] = tap;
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
	const lo = areaLo(), hi = areaHi(), lure = mouse.amount * CURSOR_LURE;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// Stars, twinkling
	const ssz = starG[0].width / dpr;
	for (let i = 0; i < stars; i++) {
		const a = calm(stx[i]) * (0.35 + 0.35 * Math.sin(time * 1.3 + stph[i] * 3)) * (dark ? 1 : 0.5);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(starG[stk[i]], stx[i] - ssz / 2, sty[i] - ssz / 2, ssz, ssz);
	}

	// The tree, rooted in the wider margin
	if (SHOW_TREE) {
		const tx = sideX(widerSide(), 15);
		ctx.globalAlpha = calm(tx + 7.5 * TILE) * 0.95;
		ctx.drawImage(tree[v], snap(tx), snap(h - 14 * TILE), 15 * TILE, 13 * TILE);
	}

	// Grass, a column of characters per blade leaning with the breeze, a flower on some
	for (let k = 0; k < blades; k++) {
		const a = calm(gx[k]) * (dark ? 0.85 : 0.8);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		let top = 0;
		for (let j = 0; j < gh[k]; j++) {
			const lean = Math.sin(time * 0.8 + gx[k] * 0.008 + gph[k] * 0.3 - j * 0.2), off = lean * j * 1.5;
			const g = grassG[(j + k) & 1][j === 0 && (k & 3) === 0 ? 3 : lean > 0.5 ? 1 : lean < -0.5 ? 2 : 0];
			top = gx[k] + off;
			ctx.drawImage(g, snap(top - TILE * 0.7), snap(h - (j + 1) * TILE - TILE * 0.2), TILE * 1.4, TILE * 1.4);
		}
		if (gflower[k]) ctx.drawImage(flower[(k + v) & 1], snap(top - TILE / 2), snap(h - (gh[k] + 1) * TILE), TILE, TILE);
	}

	// A meadow-wide wave of flashes now and then, from a corner of the wider margin
	if (SYNC_EVERY > 0 && !reduced) {
		syncWait -= dt;
		if (syncWait <= 0) { syncWait = SYNC_EVERY * (0.6 + Math.random() * 0.8); syncWave(widerSide() > 0 ? hi - 4 * TILE : lo + 4 * TILE, h * 0.8, 240, Math.max(w, h) * 1.3, 0); }
	}
	for (let r = 0; r < WAVE_CAP; r++) {
		if (!won[r]) continue;
		const prev = wr[r];
		wr[r] += wsp[r] * dt;
		if (wr[r] > wmax[r]) { won[r] = 0; continue; }
		for (let i = 0; i < flies; i++) {
			const dx = fx[i] - wx[r], dy = fy[i] - wy[r], d = Math.sqrt(dx * dx + dy * dy);
			if (d > prev && d <= wr[r]) fp[i] = 0;
		}
		if (wtap[r]) {
			const n = 10 + ((wr[r] / 9) | 0), s = ringDot.width / dpr;
			ctx.globalAlpha = (1 - wr[r] / wmax[r]) * 0.5 * calm(wx[r]);
			for (let k = 0; k < n; k++) { const t = k / n * 6.2832; ctx.drawImage(ringDot, wx[r] + Math.cos(t) * wr[r] - s / 2, wy[r] + Math.sin(t) * wr[r] - s / 2, s, s); }
		}
	}

	// Fireflies: a slow wander, a short flash with a glow, then dark again
	const gs = TILE * 8, dsz = flyDim.width / dpr;
	for (let i = 0; i < flies; i++) {
		const tvx = Math.cos(time * 0.4 * WANDER + fseed[i]) * 18 * WANDER, tvy = Math.sin(time * 0.53 * WANDER + fseed[i] * 1.3) * 12 * WANDER;
		fvx[i] += (tvx - fvx[i]) * Math.min(1, dt);
		fvy[i] += (tvy - fvy[i]) * Math.min(1, dt);
		if (lure > 0.02) {
			const dx = mouse.x - fx[i], dy = mouse.y - fy[i], d = Math.sqrt(dx * dx + dy * dy) || 1;
			if (d < 260 && d > 40) { fvx[i] += dx / d * 40 * lure * dt; fvy[i] += dy / d * 40 * lure * dt; }
		}
		if (fy[i] < h * 0.3) fvy[i] += 20 * dt;
		if (fy[i] > h - 2 * TILE) fvy[i] -= 30 * dt;
		if (fx[i] < lo + 10) fvx[i] += 30 * dt;
		if (fx[i] > hi - 10) fvx[i] -= 30 * dt;
		const b = band(fx[i]);
		if (b > 0.5) fvx[i] += (fx[i] < colX() ? -1 : 1) * 8 * b * dt;
		fx[i] += fvx[i] * pace * dt;
		fy[i] += fvy[i] * pace * dt;
		fp[i] += dt * pace * BLINK / fper[i];
		if (fp[i] >= 1) fp[i] -= 1;
		const c = calm(fx[i]), lit = fp[i] < 0.14 ? Math.sin(fp[i] / 0.14 * Math.PI) : 0;
		if (c < 0.03) continue;
		if (lit > 0.02) {
			if (GLOW > 0) {
				if (dark) ctx.globalCompositeOperation = 'lighter';
				ctx.globalAlpha = c * lit * GLOW * (dark ? 0.6 : 0.3) * (0.6 + 0.4 * fz[i]);
				ctx.drawImage(glow, fx[i] - gs / 2, fy[i] - gs / 2, gs, gs);
				ctx.globalCompositeOperation = 'source-over';
			}
			const ts = TILE * (0.6 + 0.4 * fz[i]);
			ctx.globalAlpha = c * lit;
			ctx.drawImage(flyTile[v], snap(fx[i] - ts / 2), snap(fy[i] - ts / 2), ts, ts);
		} else {
			ctx.globalAlpha = c * (dark ? 0.35 : 0.5);
			ctx.drawImage(flyDim, fx[i] - dsz / 2, fy[i] - dsz / 2, dsz, dsz);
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
			flies = Math.min(FCAP, Math.max(0, FIREFLY_COUNT | 0));
			for (let i = 0; i < flies; i++) firefly(i);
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
			if (ctx) plant();
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown':
			// A wave of flashes spreading from the tap
			if (reduced || !ctx) break;
			syncWave(d.x, d.y, 260, 320, 1);
			break;
	}
};
