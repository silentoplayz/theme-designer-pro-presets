/**
 * Title: ASCII Jellyfish
 * Description: The deep sea painted in character tiles beside the chat: jellyfish rise on slow pulses of their bells, trailing swaying tentacles and a soft glow, while marine snow drifts down; jellies ease away from the cursor, a tap sends out a ring of light that makes the nearest ones pulse, and now and then a bloom of tiny jellies rises together.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const TILE          = 12;     // size of one character tile, in px (8-20)
const JELLY_COUNT   = 7;      // jellyfish drifting at once (0-14)
const DRIFT_SPEED   = 1;      // how fast the jellies rise (0.2-3)
const PULSE         = 1;      // how often the bells pulse (0.3-2)
const TENTACLES     = 1;      // how long the tentacles trail (0-2)
const GLOW          = 1;      // how brightly the bells glow in the dark (0-2)
const MARINE_SNOW   = 1;      // how much marine snow drifts down (0-3)
const SHIMMER       = 1.5;    // how often the characters inside the tiles change, per second (0-6)
const BLOOM_EVERY   = 90;     // average seconds between blooms of tiny jellies; 0 turns them off (0-400)
const CURSOR_PUSH   = 1;      // how far jellies ease away from the cursor (0-2)
const CENTER_CALM   = 0.88;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_A       = '#6fd8ff';  // first jelly color when not following the theme
const COLOR_B       = '#c48cff';  // second jelly color
const COLOR_C       = '#ff8fbf';  // third jelly color
const COLOR_SNOW    = '#9fb4d0';  // marine snow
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
// Bells by size, large, small and tiny: open, then squeezed for the stroke
const BELL = [
	[['...bbbbb...', '.bbccbccbb.', 'bbbbbbbbbbb', 'r.r.r.r.r.r'], ['....bbb....', '..bbcbcbb..', '..bbbbbbb..', '..bbbbbbb..', '..r.r.r.r..']],
	[['..bbb..', '.bcbcb.', 'bbbbbbb', 'r.r.r.r'], ['...b...', '..bbb..', '.bbcbb.', '.bbbbb.', '.r.r.r.']],
	[['.b.', 'bbb', 'r.r'], ['.b.', 'bbb', '.r.']]
];
const COLS = [11, 7, 3], ARMS = [4, 3, 2], SPREAD = [[4.5, 3], [2.5, 1.8], [1, 0.5]], REACH = [9, 6, 3];

const JCAP = 28;
const jx = new Float32Array(JCAP), jy = new Float32Array(JCAP), jvx = new Float32Array(JCAP), jvy = new Float32Array(JCAP);
const jph = new Float32Array(JCAP), jper = new Float32Array(JCAP), jseed = new Float32Array(JCAP);
const jcol = new Uint8Array(JCAP), jsize = new Uint8Array(JCAP), jon = new Uint8Array(JCAP);
const SNOW_CAP = 160;
const sx = new Float32Array(SNOW_CAP), sy = new Float32Array(SNOW_CAP), sz = new Float32Array(SNOW_CAP), sph = new Float32Array(SNOW_CAP);
const RING_CAP = 4;
const rx = new Float32Array(RING_CAP), ry = new Float32Array(RING_CAP), rage = new Float32Array(RING_CAP), ron = new Uint8Array(RING_CAP);

let canvas, ctx;
let w = 0, h = 0, dpr = 1, snowN = 0;
let last = 0, time = 0, reduced = false, dark = true, column = null, theme = null;
let bloomWait = BLOOM_EVERY * 0.5;
let bells = [], tent = [], arm = [], glow = [], flake = [], spark = null;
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

function colors() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const bg = hexToRgb(c ? c.background : (dark ? '#0a1024' : '#eef4fa'));
	const list = c ? [c.accent, c.accent2, c.accent3] : [COLOR_A, COLOR_B, COLOR_C];
	const snow = c ? (dark ? mix(hexToRgb(c.text), bg, 0.45) : mix(hexToRgb(c.muted), bg, 0.2)) : hexToRgb(COLOR_SNOW);
	return { bg, jelly: list.map(hexToRgb), snow };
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
function glowSprite(col) {
	const n = Math.ceil(TILE * 14 * dpr), s = new OffscreenCanvas(n, n), g = s.getContext('2d');
	const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
	gr.addColorStop(0, rgba(col, 0.55));
	gr.addColorStop(0.4, rgba(col, 0.16));
	gr.addColorStop(1, rgba(col, 0));
	g.fillStyle = gr;
	g.fillRect(0, 0, n, n);
	return s;
}

function buildSprites() {
	const { bg, jelly, snow } = colors();
	// [size][open 0, squeezed 1][color][shimmer variant]
	bells = BELL.map((frames) => frames.map((m) => jelly.map((col) => {
		const pal = { b: col, c: mix(col, [255, 255, 255], 0.45), r: mix(col, bg, 0.25) };
		return [sprite(m, pal), sprite(m, pal)];
	})));
	tent = jelly.map((col) => [':', '|', '.'].map((ch) => glyphSprite(ch, mix(col, bg, 0.2), TILE)));
	arm = jelly.map((col) => { const pal = { a: mix(col, [255, 255, 255], 0.25) }; return [sprite(['a'], pal), sprite(['a'], pal)]; });
	glow = jelly.map(glowSprite);
	flake = [glyphSprite('.', snow, TILE), glyphSprite('·', snow, TILE)];
	spark = glyphSprite('*', mix(jelly[0], [255, 255, 255], 0.3), TILE);
}

function size(nw, nh, ndpr) {
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	buildSprites();
}

// A spot to start from, preferring the margins over the chat column
function marginX() {
	let best = 0, bb = 2;
	for (let t = 0; t < 6; t++) { const x = areaLo() + Math.random() * (areaHi() - areaLo()); if (band(x) < bb) { bb = band(x); best = x; } }
	return best;
}
function jelly(i, kind, x, y) {
	jon[i] = 1; jsize[i] = kind; jcol[i] = (Math.random() * 3) | 0;
	jx[i] = x; jy[i] = y; jvx[i] = 0; jvy[i] = 0;
	jph[i] = Math.random(); jper[i] = (kind === 2 ? 1.8 : 2.6) + Math.random() * 1.6; jseed[i] = Math.random() * 6.28;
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
	const lo = areaLo(), hi = areaHi(), push = mouse.amount * CURSOR_PUSH;

	ctx.clearRect(0, 0, w, h);
	// Nothing drawn under the sidebar, where its glass would blur it
	ctx.save();
	ctx.beginPath();
	ctx.rect(lo, 0, hi - lo, h);
	ctx.clip();

	// Marine snow, drifting down at its own depth
	for (let i = 0; i < snowN; i++) {
		sy[i] += (5 + 10 * sz[i]) * pace * dt;
		if (sy[i] > h + TILE) { sy[i] = -TILE; sx[i] = lo + Math.random() * (hi - lo); }
		const x = sx[i] + Math.sin(time * 0.5 + sph[i]) * 6;
		const a = calm(x) * (0.2 + 0.5 * sz[i]) * (dark ? 1 : 0.8);
		if (a < 0.03) continue;
		ctx.globalAlpha = a;
		const f = flake[sz[i] > 0.6 ? 1 : 0], s = f.width / dpr;
		ctx.drawImage(f, x - s / 2, sy[i] - s / 2, s, s);
	}

	// A bloom of tiny jellies rising together through the wider margin
	if (BLOOM_EVERY > 0 && !reduced) {
		bloomWait -= dt;
		if (bloomWait <= 0) {
			bloomWait = BLOOM_EVERY * (0.6 + Math.random() * 0.8);
			const side = hi - colX() >= colX() - lo ? 1 : -1, edge = side > 0 ? colX() + colHalf() * 0.9 : colX() - colHalf() * 0.9;
			const room = side > 0 ? hi - edge : edge - lo, x0 = room > 10 * TILE ? (side > 0 ? edge + room / 2 : lo + room / 2) : (side > 0 ? hi - 6 * TILE : lo + 6 * TILE);
			let n = 0;
			for (let i = JELLY_COUNT; i < JCAP && n < 10; i++) {
				if (jon[i]) continue;
				jelly(i, 2, x0 + (Math.random() - 0.5) * Math.max(6 * TILE, Math.min(room, 20 * TILE)), h + TILE * (2 + n * 2.5));
				n++;
			}
		}
	}

	// Jellies: a squeeze of the bell pushes them up, then they coast and sink a little
	for (let i = 0; i < JCAP; i++) {
		if (!jon[i]) continue;
		const k = jsize[i];
		jph[i] += dt * pace * PULSE / jper[i];
		if (jph[i] >= 1) jph[i] -= 1;
		const p = jph[i], squeeze = p < 0.25 ? Math.sin(p / 0.25 * Math.PI) : 0;
		jvy[i] += (8 - squeeze * (k === 2 ? 150 : 120) * DRIFT_SPEED) * pace * dt;
		jvy[i] *= Math.max(0, 1 - dt * 1.2);
		if (push > 0.01) {
			const dx = jx[i] - mouse.x, dy = jy[i] - mouse.y, d2 = dx * dx + dy * dy;
			if (d2 < 32400) jvx[i] += (dx >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 180) * 40 * push * dt;
		}
		jvx[i] *= Math.max(0, 1 - dt * 0.6);
		jx[i] += (jvx[i] + Math.sin(time * 0.2 + jseed[i]) * 4) * pace * dt;
		jy[i] += jvy[i] * pace * dt;
		const reach = REACH[k] * TENTACLES * TILE;
		if (jy[i] < -reach - 6 * TILE) {
			if (i < JELLY_COUNT) jelly(i, Math.random() < 0.45 ? 0 : 1, marginX(), h + 6 * TILE);
			else jon[i] = 0;
			continue;
		}
		const a = swimCalm(jx[i]) * (dark ? 0.9 : 0.85);
		if (a < 0.03) continue;
		const c = jcol[i], cols = COLS[k], open = squeeze > 0.5 ? 1 : 0, bell = bells[k][open][c][v], bh = bell.rows * TILE;
		// Glow behind the bell, brighter on the stroke
		if (dark && GLOW > 0) {
			ctx.globalCompositeOperation = 'lighter';
			ctx.globalAlpha = a * GLOW * (0.25 + 0.35 * squeeze) * (k === 2 ? 0.5 : 1);
			const gs = (k === 0 ? 14 : k === 1 ? 10 : 5) * TILE;
			ctx.drawImage(glow[c], jx[i] - gs / 2, jy[i] - bh / 2 - gs / 2, gs, gs);
			ctx.globalCompositeOperation = 'source-over';
		}
		// Tentacles: characters hanging from the rim, swaying and trailing behind the stroke
		const spread = (SPREAD[k][0] + (SPREAD[k][1] - SPREAD[k][0]) * squeeze) * TILE, n = ARMS[k], len = Math.round(REACH[k] * TENTACLES);
		ctx.globalAlpha = a * 0.75;
		for (let t = 0; t < n; t++) {
			const ax = jx[i] + (n > 1 ? (t / (n - 1) * 2 - 1) * spread : 0);
			for (let j = 0; j < len; j++) {
				const off = Math.sin(time * 1.6 + jseed[i] + t * 1.3 - j * 0.45) * j * 0.9 - jvx[i] * j * 0.05;
				const g = tent[c][j === len - 1 ? 2 : (j + t) % 3 === 0 ? 1 : 0];
				ctx.drawImage(g, snap(ax + off - TILE * 0.7), snap(jy[i] + j * TILE * (0.85 + 0.15 * (1 - squeeze)) - TILE * 0.2), TILE * 1.4, TILE * 1.4);
			}
		}
		// Frilled arms down the middle, then the bell over them
		if (k < 2) {
			ctx.globalAlpha = a * 0.85;
			const al = Math.round(len * 0.55);
			for (let j = 0; j < al; j++) {
				const off = Math.sin(time * 1.2 + jseed[i] - j * 0.6) * (1 + j * 0.6);
				ctx.drawImage(arm[c][(j + v) & 1], snap(jx[i] - TILE + off), snap(jy[i] + j * TILE), TILE, TILE);
				if (j < al - 1) ctx.drawImage(arm[c][(j + v + 1) & 1], snap(jx[i] + off), snap(jy[i] + j * TILE), TILE, TILE);
			}
		}
		ctx.globalAlpha = a;
		ctx.drawImage(bell, snap(jx[i] - cols * TILE / 2), snap(jy[i] - bh + TILE), cols * TILE, bh);
	}

	// Rings of light from taps
	for (let r = 0; r < RING_CAP; r++) {
		if (!ron[r]) continue;
		rage[r] += dt;
		if (rage[r] > 1.8) { ron[r] = 0; continue; }
		const rad = 10 + rage[r] * 80, n = 10 + ((rad / 9) | 0), s = spark.width / dpr;
		ctx.globalAlpha = (1 - rage[r] / 1.8) * 0.8 * calm(rx[r]);
		if (dark) ctx.globalCompositeOperation = 'lighter';
		for (let k = 0; k < n; k++) {
			const t = k / n * 6.2832 + rage[r] * 0.6;
			ctx.drawImage(spark, rx[r] + Math.cos(t) * rad - s / 2, ry[r] + Math.sin(t) * rad - s / 2, s, s);
		}
		ctx.globalCompositeOperation = 'source-over';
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
			for (let i = 0; i < Math.min(JELLY_COUNT, JCAP); i++) jelly(i, Math.random() < 0.45 ? 0 : 1, marginX(), h * (0.15 + Math.random() * 0.85));
			snowN = Math.min(SNOW_CAP, Math.round(50 * MARINE_SNOW));
			for (let i = 0; i < snowN; i++) { sx[i] = areaLo() + Math.random() * (areaHi() - areaLo()); sy[i] = Math.random() * h; sz[i] = Math.random(); sph[i] = Math.random() * 6.28; }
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
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// A ring of light from the tap, and the jellies it reaches pulse at once
			if (reduced || !ctx) break;
			let k = 0;
			for (let r = 0; r < RING_CAP; r++) { if (!ron[r]) { k = r; break; } if (rage[r] > rage[k]) k = r; }
			ron[k] = 1; rx[k] = d.x; ry[k] = d.y; rage[k] = 0;
			for (let i = 0; i < JCAP; i++) {
				if (!jon[i]) continue;
				const dx = jx[i] - d.x, dy = jy[i] - d.y;
				if (dx * dx + dy * dy < 67600 && jph[i] > 0.3) jph[i] = 0;
			}
			break;
		}
	}
};
