/**
 * Title: ASCII Moonlit
 * Description: A quiet late-night scene painted in character tiles beside the chat, kept dim for low strain: a full moon with a faint halo, thin clouds crossing it, sparse twinkling stars, dark hills and a still lake that breaks the moon's reflection into flickering strokes; stars brighten near the cursor, a tap spreads a soft ring, and now and then a shooting star slips past.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE           = 12;     // size of one character tile, in px (8-20)
const INTENSITY      = 0.7;    // how strongly the whole scene shows (0.2-1)
const STARS          = 1;      // how many stars fill the sky (0-3)
const CLOUDS         = 1;      // how many thin clouds drift by (0-2)
const DRIFT_SPEED    = 1;      // how fast the clouds drift (0.2-3)
const SHOW_LAKE      = true;   // a lake below the hills holding the moon's reflection
const SHIMMER        = 1;      // how often the characters inside the tiles change, per second (0-6)
const SHOOTING_EVERY = 45;     // average seconds between shooting stars; 0 turns them off (0-400)
const CURSOR_GLOW    = 1;      // how much stars brighten near the cursor (0-2)
const CENTER_CALM    = 0.9;    // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH     = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED  = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME   = true;   // take the colors from the theme's palette
const COLOR_MOON     = '#e6e0cf';  // moon when not following the theme
const COLOR_STAR     = '#c3cadc';  // stars
const COLOR_HILL     = '#3a4459';  // hills
const COLOR_CLOUD    = '#8e98ad';  // clouds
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
const MOON = ['....mmmmm....', '..mmmmmmmmm..', '.mmmmcmmmmmm.', '.mmmccmmmmmm.', 'mmmmmmmmmcmmm', 'mmmmmmmmccmmm', 'mmcmmmmmmmmmm',
	'mmmmmmmmmmmmm', 'mmmmmmcmmmmmm', '.mmmmmccmmmm.', '.mmmmmmmmmmm.', '..mmmmmmmmm..', '....mmmmm....'];
const LAKE_ROWS = 4;

const STAR_CAP = 140;
const stx = new Float32Array(STAR_CAP), sty = new Float32Array(STAR_CAP), stph = new Float32Array(STAR_CAP), stfl = new Float32Array(STAR_CAP), stk = new Uint8Array(STAR_CAP);
const CLOUD_CAP = 10;
const cx = new Float32Array(CLOUD_CAP), cy = new Float32Array(CLOUD_CAP), csp = new Float32Array(CLOUD_CAP), cshape = new Uint8Array(CLOUD_CAP);
const TRAIL = 12;
const RING_CAP = 3;
const rx = new Float32Array(RING_CAP), ry = new Float32Array(RING_CAP), rage = new Float32Array(RING_CAP), ron = new Uint8Array(RING_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, stars = 0, clouds = 0, lakeTop = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let shotOn = false, shotX = 0, shotY = 0, shotVX = 0, shotVY = 0, shotAge = 0, shotWait = SHOOTING_EVERY * 0.5;
const seed = [Math.random() * 9, Math.random() * 9, Math.random() * 9, Math.random() * 9];
let shapes = [], spr = {}, hills = [], starG = [], halo = null, waveG = [], refl = [];
const mouse = { x: -10000, y: -10000, amount: 0, target: 0 };

function hexToRgb(hex) {
	const n = parseInt(String(hex).slice(1, 7), 16) || 0;
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a.toFixed(3) + ')'; }
function shade(c) {
	const L = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
	return L > 0.55 ? mix(c, [0, 0, 0], 0.3) : mix(c, [255, 255, 255], 0.3);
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
// Filled tiles show through text more than lines do, so they fade further behind the column
function swimCalm(x) { const c = calm(x); return c * (0.6 + 0.4 * c); }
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
	const bg = hexToRgb(c ? c.background : (dark ? '#0f121b' : '#eceef3'));
	const muted = c ? hexToRgb(c.muted) : [104, 112, 130];
	const moon = c ? (dark ? mix(mix(hexToRgb(c.text), hexToRgb(c.accent), 0.4), bg, 0.2) : mix(hexToRgb(c.accent), bg, 0.25)) : (dark ? hexToRgb(COLOR_MOON) : [150, 144, 124]);
	const star = c ? (dark ? mix(hexToRgb(c.text), bg, 0.25) : mix(muted, bg, 0.15)) : hexToRgb(COLOR_STAR);
	const hill = c ? mix(mix(muted, hexToRgb(c.accent2), 0.25), bg, dark ? 0.62 : 0.45) : hexToRgb(COLOR_HILL);
	const cloud = c ? (dark ? mix(muted, bg, 0.35) : mix(muted, bg, 0.5)) : hexToRgb(COLOR_CLOUD);
	const water = c ? mix(mix(muted, hexToRgb(c.accent3), 0.3), bg, dark ? 0.2 : 0.1) : [110, 126, 140];
	return {
		bg, moon, star, water,
		m: moon, c: mix(moon, bg, 0.28),
		H: hill, h: mix(hill, bg, 0.35), J: mix(hill, [0, 0, 0], dark ? 0.15 : 0.1),
		e: mix(cloud, bg, 0.15), o: cloud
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

// A thin wisp of cloud: a long low band with a few soft rises
function makeWisp(cols, rows) {
	const map = [];
	const a = Math.random() * 6, b = Math.random() * 6;
	for (let r = 0; r < rows; r++) {
		let s = '';
		for (let c = 0; c < cols; c++) {
			const edge = Math.min(c, cols - 1 - c) / cols, top = rows - 1 - (Math.sin(c * 0.45 + a) + Math.sin(c * 0.21 + b) + 1.2) * 0.6;
			s += r >= top && edge * 6 + Math.random() * 0.4 > 0.35 ? (r === rows - 1 ? 'o' : 'e') : '.';
		}
		map.push(s);
	}
	return map;
}

function buildSprites() {
	const p = palette();
	spr.moon = [sprite(MOON, p), sprite(MOON, p)];
	spr.cloud = shapes.map((m) => [sprite(m, p), sprite(m, p)]);
	starG = [glyphSprite('.', p.star, TILE), glyphSprite('+', p.star, TILE * 0.85), glyphSprite('*', p.star, TILE * 0.85)];
	halo = glyphSprite('·', p.moon, TILE);
	waveG = [glyphSprite('~', p.water, TILE), glyphSprite('-', p.water, TILE)];
	refl = [glyphSprite('-', p.moon, TILE), glyphSprite('=', p.moon, TILE), glyphSprite('~', p.moon, TILE)];
	buildHills(p);
}

// Two ranges of hills along the bottom, drawn once into two layers with the calm band baked in
function buildHills(p) {
	if (!w) return;
	lakeTop = h - (SHOW_LAKE ? LAKE_ROWS * TILE : 0);
	const lo = areaLo(), hi = areaHi(), rows = 9;
	hills = [];
	for (let v = 0; v < 2; v++) {
		const layer = new OffscreenCanvas(Math.max(1, Math.ceil(w * dpr)), Math.ceil(rows * TILE * dpr));
		const g = layer.getContext('2d');
		const far = sprite(['h'], p), near = sprite(['H'], p), deep = sprite(['J'], p);
		for (let x = lo, c = 0; x < hi; x += TILE, c++) {
			const a = swimCalm(x);
			const hf = Math.round(4 + 2.5 * Math.sin(c * 0.09 + seed[0]) + 1.5 * Math.sin(c * 0.23 + seed[1]));
			const hn = Math.round(2 + 1.5 * Math.sin(c * 0.13 + seed[2]) + Math.sin(c * 0.37 + seed[3]));
			for (let r = 0; r < hf; r++) { g.globalAlpha = a * 0.8; g.drawImage(far, Math.round(x * dpr), Math.round((rows - 1 - r) * TILE * dpr)); }
			for (let r = 0; r < hn; r++) { g.globalAlpha = a; g.drawImage(r === 0 ? deep : near, Math.round(x * dpr), Math.round((rows - 1 - r) * TILE * dpr)); }
		}
		hills.push(layer);
	}
	hills.top = lakeTop - rows * TILE;
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	buildSprites();
	scatter();
}

function scatter() {
	const lo = areaLo(), hi = areaHi();
	stars = Math.min(STAR_CAP, Math.round(45 * STARS));
	for (let i = 0; i < stars; i++) { stx[i] = lo + Math.random() * (hi - lo); sty[i] = Math.random() * h * 0.62; stph[i] = Math.random() * 6.28; stk[i] = Math.random() < 0.12 ? (Math.random() < 0.3 ? 2 : 1) : 0; stfl[i] = 0; }
}
function cloud(i, x) {
	cshape[i] = (Math.random() * shapes.length) | 0;
	cy[i] = h * (0.05 + Math.random() * 0.35);
	csp[i] = 3 + Math.random() * 4;
	cx[i] = x === undefined ? areaLo() - spr.cloud[cshape[i]][0].cols * TILE - Math.random() * 20 * TILE : x;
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
	const lo = areaLo(), hi = areaHi(), I = INTENSITY, glowAmt = mouse.amount * CURSOR_GLOW;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// Stars, slow to twinkle, brighter near the cursor and after a tap
	const ssz = starG[0].width / dpr;
	for (let i = 0; i < stars; i++) {
		stfl[i] = Math.max(0, stfl[i] - dt * 0.8);
		let a = 0.3 + 0.25 * Math.sin(time * 0.7 + stph[i] * 3);
		if (glowAmt > 0.02) {
			const dx = stx[i] - mouse.x, dy = sty[i] - mouse.y, d2 = dx * dx + dy * dy;
			if (d2 < 25600) a += (1 - Math.sqrt(d2) / 160) * 0.5 * glowAmt;
		}
		a = Math.min(1, a + stfl[i] * 0.6) * calm(stx[i]) * I * (dark ? 1 : 0.6);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(starG[stk[i]], stx[i] - ssz / 2, sty[i] - ssz / 2, ssz, ssz);
	}

	// The moon and its halo, a ring of dots turning very slowly
	const mx = sideX(widerSide(), 13), my = h * 0.08, mcx = mx + 6.5 * TILE, mcy = my + 6.5 * TILE, mc = calm(mcx);
	const hsz = halo.width / dpr;
	ctx.globalAlpha = mc * I * 0.3;
	for (let k = 0; k < 40; k++) {
		const t = k / 40 * 6.2832 + time * 0.02, rad = 10 * TILE + Math.sin(k * 2.3 + time * 0.4) * 2;
		ctx.drawImage(halo, mcx + Math.cos(t) * rad - hsz / 2, mcy + Math.sin(t) * rad - hsz / 2, hsz, hsz);
	}
	ctx.globalAlpha = swimCalm(mcx) * I * (dark ? 0.95 : 0.85);
	ctx.drawImage(spr.moon[v], snap(mx), snap(my), 13 * TILE, 13 * TILE);

	// Thin clouds crossing slowly, in front of the moon
	for (let i = 0; i < clouds; i++) {
		const s = spr.cloud[cshape[i]][v], cw = s.cols * TILE;
		cx[i] += csp[i] * DRIFT_SPEED * pace * dt;
		if (cx[i] > hi + TILE) { cloud(i); continue; }
		const a = swimCalm(cx[i] + cw / 2) * I * (dark ? 0.45 : 0.4);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		ctx.drawImage(s, snap(cx[i]), snap(cy[i]), cw, s.rows * TILE);
	}

	// A shooting star slipping outward from the margin now and then
	if (SHOOTING_EVERY > 0 && !reduced) {
		if (!shotOn) {
			shotWait -= dt;
			if (shotWait <= 0) {
				const side = widerSide(), x0 = sideX(side, 16);
				shotOn = true; shotAge = 0; shotX = x0 + Math.random() * 16 * TILE; shotY = h * (0.05 + Math.random() * 0.25);
				shotVX = side * 380; shotVY = 170;
			}
		} else {
			shotAge += dt;
			shotX += shotVX * dt; shotY += shotVY * dt;
			if (shotAge > 0.9) { shotOn = false; shotWait = SHOOTING_EVERY * (0.6 + Math.random() * 0.8); }
			const fade = Math.min(1, shotAge * 6) * Math.min(1, (0.9 - shotAge) * 5) * I;
			for (let k = TRAIL - 1; k >= 0; k--) {
				const x = shotX - shotVX * k * 0.018, y = shotY - shotVY * k * 0.018;
				ctx.globalAlpha = Math.max(0, fade * (1 - k / TRAIL) * calm(x));
				const g = k === 0 ? starG[2] : starG[0];
				ctx.drawImage(g, x - ssz / 2, y - ssz / 2, ssz, ssz);
			}
		}
	}

	// Hills, then the lake with the moon broken into strokes on it
	if (hills.length) { ctx.globalAlpha = I; ctx.drawImage(hills[v], 0, hills.top, w, 9 * TILE); }
	if (SHOW_LAKE) {
		const wsz = TILE * 1.4;
		for (let r = 0; r < LAKE_ROWS; r++) {
			const y = lakeTop + (r + 0.5) * TILE, shift = ((time * (r & 1 ? -4 : 5)) % (TILE * 2) + TILE * 2) % (TILE * 2);
			for (let x = lo - TILE * 2 + shift; x < hi; x += TILE * 2) {
				const a = calm(x) * I * 0.3;
				if (a < 0.03) continue;
				ctx.globalAlpha = a;
				ctx.drawImage(waveG[((x - shift) / (TILE * 2) + r) & 1], x - wsz / 2, y - wsz / 2, wsz, wsz);
			}
			const span = 2 + r + Math.round(Math.sin(time * 1.1 + r * 1.7) * 1.2);
			for (let k = -span; k <= span; k++) {
				const x = mcx + k * TILE * 0.8 + Math.sin(time * 0.9 + r * 2 + k) * 2;
				const flick = 0.55 + 0.45 * Math.sin(time * 2.1 + k * 1.9 + r * 3.1);
				ctx.globalAlpha = calm(x) * I * 0.6 * flick * (1 - Math.abs(k) / (span + 1)) * (1 - r * 0.15);
				ctx.drawImage(refl[((k + r + ((time * 1.5) | 0)) % 3 + 3) % 3], x - wsz / 2, y - wsz / 2, wsz, wsz);
			}
		}
	}

	// Soft rings from taps
	for (let r = 0; r < RING_CAP; r++) {
		if (!ron[r]) continue;
		rage[r] += dt;
		if (rage[r] > 2) { ron[r] = 0; continue; }
		const rad = 8 + rage[r] * 50, n = 10 + ((rad / 9) | 0);
		ctx.globalAlpha = (1 - rage[r] / 2) * 0.5 * calm(rx[r]) * I;
		for (let k = 0; k < n; k++) {
			const t = k / n * 6.2832;
			ctx.drawImage(halo, rx[r] + Math.cos(t) * rad - hsz / 2, ry[r] + Math.sin(t) * rad * (ry[r] > lakeTop ? 0.35 : 1) - hsz / 2, hsz, hsz);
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
			for (let k = 0; k < 4; k++) shapes.push(makeWisp(12 + ((Math.random() * 12) | 0), 2 + (Math.random() < 0.5 ? 0 : 1)));
			size(d.width, d.height, d.dpr);
			clouds = Math.min(CLOUD_CAP, Math.round(4 * CLOUDS));
			for (let i = 0; i < clouds; i++) cloud(i, areaLo() + Math.random() * (areaHi() - areaLo()));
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
			if (ctx) { buildHills(palette()); scatter(); }
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// A soft ring from the tap, flattened on the lake, and the stars nearby flare
			if (!ctx) break;
			let k = 0;
			for (let r = 0; r < RING_CAP; r++) { if (!ron[r]) { k = r; break; } if (rage[r] > rage[k]) k = r; }
			ron[k] = 1; rx[k] = d.x; ry[k] = d.y; rage[k] = 0;
			for (let i = 0; i < stars; i++) { const dx = stx[i] - d.x, dy = sty[i] - d.y; if (dx * dx + dy * dy < 40000) stfl[i] = 1; }
			break;
		}
	}
};
