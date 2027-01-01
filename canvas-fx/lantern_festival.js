/**
 * Title: Lantern Festival
 * Description: Paper lanterns flicker-lit from inside rise in the margins beside the chat over still water that reflects their glow, drifting from the cursor; now and then a cluster is released together, and a tap sends up one more.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const LANTERN_COUNT  = 18;     // lanterns in the sky at once (6-40)
const RISE_SPEED     = 1;      // how fast they rise (0.2-3)
const LANTERN_SIZE   = 1;      // size of the lanterns (0.5-2)
const FLICKER        = 0.6;    // how much the flames inside flicker (0-1)
const GLOW           = 1;      // strength of the glow around each lantern (0-2)
const SWAY           = 1;      // how far they sway as they rise (0-2)
const WATER_LINE     = 0.84;   // where the water begins, as a share of the height (0.7-0.95)
const REFLECTIONS    = 1;      // strength of the reflections on the water (0-1)
const STARS          = 70;     // faint stars above, dark themes only (0-150)
const RELEASE_EVERY  = 90;     // average seconds between clusters released together; 0 turns them off (0-300)
const CURSOR_DRIFT   = 1;      // how far lanterns drift from the cursor (0-2)
const CENTER_CALM    = 0.85;   // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH     = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED  = 0.25;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME   = true;   // take the colors from the theme's palette
const COLOR_GLOW     = '#ffb347';  // flame and glow when not following the theme
const COLOR_PAPER    = '#e2452f';  // lantern paper
const COLOR_WATER    = '#3fb8a0';  // water shimmer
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

const CAP = 56;
const SPRITE = 128;
const lx = new Float32Array(CAP), ly = new Float32Array(CAP), lz = new Float32Array(CAP);
const lph = new Float32Array(CAP), lsw = new Float32Array(CAP), lvar = new Uint8Array(CAP);
const lage = new Float32Array(CAP), alive = new Uint8Array(CAP);
const NS = 40;
const sx = new Float32Array(NS), sy = new Float32Array(NS), slen = new Float32Array(NS), sph = new Float32Array(NS);
const MAXSTARS = 150;
const tx = new Float32Array(MAXSTARS), ty = new Float32Array(MAXSTARS), tph = new Float32Array(MAXSTARS), tcalm = new Float32Array(MAXSTARS);

let canvas, ctx, w = 0, h = 0, dpr = 1, waterY = 0;
let last = 0, time = 0, reduced = false, column = null, theme = null, dark = true;
let releaseWait = RELEASE_EVERY * 0.6, tapWait = 0;
const mouse = { x: -10000, y: -10000, amount: 0, target: 0 };
const bodies = [], halos = [];
let waterGrad = null, calmMask = null, starColor = '#fff', shimmerColor = '#fff';

function hexToRgb(hex) {
	const n = parseInt(String(hex).slice(1, 7), 16) || 0;
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a.toFixed(3) + ')'; }

// The chat column's center and the calm band's half-width, and the chat area's edges
function colX() { return column ? column.x : w * 0.5; }
function colHalf() { return column ? column.width * 0.5 + 56 : BAND_WIDTH; }
function areaLo() { return column ? column.left : 0; }
function areaHi() { return column ? column.right : w; }
// 1 over the column, falling to 0 just beyond its edges
function band(x) {
	const d = Math.abs(x - colX()) / colHalf();
	const s = Math.min(1, Math.max(0, (d - 0.8) / 0.4));
	return 1 - s * s * (3 - 2 * s);
}
function calm(x) { return 1 - (CALM_CHAT ? CENTER_CALM : 0) * band(x); }

// A spot in the margins beside the column, inside the chat area, spilling a little into the band
function marginX() {
	const lo = areaLo() + 40, hi = areaHi() - 40, c = colX(), half = colHalf();
	const left = Math.max(0, c - half - lo) + 50, right = Math.max(0, hi - c - half) + 50;
	if (left + right < 140) return lo + Math.random() * (hi - lo);
	const r = Math.random() * (left + right);
	return r < left ? lo + r : c + half - 50 + (r - left);
}

// Lanterns over the column or outside the chat area move beside the column
function relocate() {
	const lo = areaLo() + 16, hi = areaHi() - 16;
	for (let i = 0; i < CAP; i++) if (alive[i] && (band(lx[i]) > 0.5 || lx[i] < lo || lx[i] > hi)) lx[i] = marginX();
}

function palette() {
	const c = FOLLOW_THEME && theme && theme.colors ? theme.colors : null;
	const glow = hexToRgb(c ? c.accent : COLOR_GLOW);
	const paper = hexToRgb(c ? c.accent2 : COLOR_PAPER);
	const water = hexToRgb(c ? c.accent3 : COLOR_WATER);
	const bg = hexToRgb(c ? c.background : (dark ? '#141424' : '#f4f6f9'));
	const text = hexToRgb(c ? c.text : (dark ? '#e8e8f0' : '#1c222b'));
	return { glow, paper, water, bg, text };
}

// Three lantern sprites, from warm to deep, and a glow sprite for each
function buildSprites(p) {
	const rim = mix(p.paper, [20, 12, 10], dark ? 0.7 : 0.55);
	for (let v = 0; v < 3; v++) {
		const paperTone = mix(p.paper, p.glow, v * 0.22);
		const s = new OffscreenCanvas(SPRITE, SPRITE);
		const g = s.getContext('2d');
		const cx = SPRITE / 2, cy = SPRITE * 0.52, rx = SPRITE * 0.27, ry = SPRITE * 0.33;
		const body = g.createRadialGradient(cx, cy + ry * 0.15, 2, cx, cy, ry * 1.05);
		body.addColorStop(0, rgba(mix(p.glow, [255, 255, 255], dark ? 0.45 : 0.25), 1));
		body.addColorStop(0.35, rgba(p.glow, 1));
		body.addColorStop(0.8, rgba(paperTone, 1));
		body.addColorStop(1, rgba(mix(paperTone, rim, 0.45), 1));
		g.fillStyle = body;
		g.beginPath();
		g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
		g.fill();
		g.strokeStyle = rgba(rim, 0.28);
		g.lineWidth = 1.4;
		for (let k = 1; k <= 3; k++) {
			g.beginPath();
			g.ellipse(cx, cy, rx * (k / 4), ry, 0, 0, Math.PI * 2);
			g.stroke();
		}
		g.fillStyle = rgba(rim, 0.95);
		g.fillRect(cx - rx * 0.45, cy - ry - 3, rx * 0.9, 6);
		g.fillRect(cx - rx * 0.5, cy + ry - 3, rx, 7);
		g.fillStyle = rgba(mix(p.glow, [255, 255, 255], 0.5), 0.9);
		g.beginPath();
		g.ellipse(cx, cy + ry - 1, rx * 0.28, 2.5, 0, 0, Math.PI * 2);
		g.fill();
		bodies[v] = s;

		const hs = new OffscreenCanvas(SPRITE, SPRITE);
		const hg = hs.getContext('2d');
		const halo = hg.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
		const hc = mix(p.glow, paperTone, 0.25);
		halo.addColorStop(0, rgba(hc, dark ? 0.55 : 0.4));
		halo.addColorStop(0.4, rgba(hc, dark ? 0.18 : 0.08));
		halo.addColorStop(dark ? 1 : 0.75, rgba(hc, 0));
		hg.fillStyle = halo;
		hg.fillRect(0, 0, SPRITE, SPRITE);
		halos[v] = hs;
	}
}

// Everything cached from the size, the column and the colors
function build() {
	if (!ctx || !w) return;
	const p = palette();
	buildSprites(p);
	waterY = Math.round(h * WATER_LINE);
	waterGrad = ctx.createLinearGradient(0, waterY, 0, h);
	waterGrad.addColorStop(0, rgba(p.water, 0));
	waterGrad.addColorStop(0.25, rgba(p.water, dark ? 0.06 : 0.08));
	waterGrad.addColorStop(1, rgba(mix(p.water, p.bg, 0.3), dark ? 0.14 : 0.16));
	calmMask = ctx.createLinearGradient(0, 0, w, 0);
	for (let s = 0; s <= 48; s++) calmMask.addColorStop(s / 48, 'rgba(0,0,0,' + ((CALM_CHAT ? CENTER_CALM : 0) * band((s / 48) * w)).toFixed(3) + ')');
	starColor = rgba(p.text, 1);
	shimmerColor = rgba(mix(p.water, [255, 255, 255], dark ? 0.35 : 0), 1);
	for (let i = 0; i < MAXSTARS; i++) tcalm[i] = calm(tx[i]);
}

function spawn(x, y, z) {
	for (let i = 0; i < CAP; i++) {
		if (alive[i]) continue;
		alive[i] = 1;
		lx[i] = x; ly[i] = y; lz[i] = z;
		lph[i] = Math.random() * 6.283;
		lsw[i] = 0.4 + Math.random() * 0.8;
		lvar[i] = (Math.random() * 3) | 0;
		lage[i] = 0;
		return i;
	}
	return -1;
}

function size(nw, nh, ndpr) {
	const first = !w;
	w = nw; h = nh; dpr = Math.min(2, ndpr || 1);
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	for (let i = 0; i < MAXSTARS; i++) { tx[i] = Math.random() * w; ty[i] = Math.random() * h * 0.72; tph[i] = Math.random() * 6.283; }
	for (let i = 0; i < NS; i++) { sx[i] = Math.random() * w; sph[i] = Math.random() * 6.283; slen[i] = 8 + Math.random() * 28; }
	build();
	for (let i = 0; i < NS; i++) sy[i] = waterY + 4 + Math.random() * (h - waterY - 6);
	if (first) {
		for (let k = 0; k < LANTERN_COUNT; k++) spawn(marginX(), h * 0.06 + Math.random() * (waterY - h * 0.06), 0.3 + Math.random() * 0.7);
	} else {
		relocate();
	}
}

function release() {
	const c = colX(), half = colHalf();
	const left = Math.max(0, c - half - areaLo()), right = Math.max(0, areaHi() - c - half);
	if (left + right < 80) return;
	const onLeft = left >= right;
	const base = onLeft ? areaLo() + left * 0.5 : c + half + right * 0.5;
	const spread = Math.min(70, (onLeft ? left : right) * 0.4);
	for (let k = 0; k < 6; k++) spawn(base + (Math.random() - 0.5) * spread * 2, waterY + 8 + k * 26, 0.6 + Math.random() * 0.4);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!ctx || !w) return;
	const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
	last = now;
	const pace = reduced ? REDUCED_SPEED : 1;
	time += dt * pace;
	mouse.target = Math.max(0, mouse.target - dt * 0.6);
	mouse.amount += (mouse.target - mouse.amount) * Math.min(1, dt * 3);
	tapWait = Math.max(0, tapWait - dt);
	if (RELEASE_EVERY > 0 && !reduced) {
		releaseWait -= dt;
		if (releaseWait <= 0) { release(); releaseWait = RELEASE_EVERY * (0.6 + Math.random() * 0.8); }
	}

	// ── Lanterns rise, sway and drift from the cursor ──
	let count = 0;
	for (let i = 0; i < CAP; i++) if (alive[i]) count++;
	const scale = Math.max(0.6, h / 900);
	for (let i = 0; i < CAP; i++) {
		if (!alive[i]) continue;
		const z = lz[i];
		lage[i] += dt;
		ly[i] -= (12 + 24 * z) * RISE_SPEED * pace * scale * dt;
		lx[i] += Math.sin(time * 0.5 * lsw[i] + lph[i]) * 6 * SWAY * z * pace * dt;
		if (mouse.amount > 0.01 && CURSOR_DRIFT > 0) {
			const dx = lx[i] - mouse.x, dy = ly[i] - mouse.y, d2 = dx * dx + dy * dy;
			if (d2 < 32400) lx[i] += (dx >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 180) * 40 * CURSOR_DRIFT * mouse.amount * dt;
		}
		if (ly[i] < -60 * LANTERN_SIZE) {
			if (count > LANTERN_COUNT) { alive[i] = 0; count--; }
			else { lx[i] = marginX(); ly[i] = waterY + 10 + Math.random() * 30; lz[i] = 0.3 + Math.random() * 0.7; lage[i] = 0; }
		}
	}

	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1;
	ctx.clearRect(0, 0, w, h);

	// ── Stars ──
	if (dark && STARS > 0) {
		ctx.fillStyle = starColor;
		const n = Math.min(MAXSTARS, STARS);
		for (let i = 0; i < n; i++) {
			const a = (0.25 + 0.35 * Math.sin(time * 0.8 + tph[i])) * tcalm[i];
			if (a <= 0.02) continue;
			ctx.globalAlpha = a;
			ctx.fillRect(tx[i], ty[i], 1.4, 1.4);
		}
		ctx.globalAlpha = 1;
	}

	// ── Water, reflections and shimmer, then faded over the column in one pass ──
	ctx.fillStyle = waterGrad;
	ctx.fillRect(0, waterY, w, h - waterY);
	const glowOp = dark ? 'lighter' : 'source-over';
	ctx.globalCompositeOperation = glowOp;
	if (REFLECTIONS > 0) {
		for (let i = 0; i < CAP; i++) {
			if (!alive[i] || ly[i] > waterY) continue;
			const yr = waterY + (waterY - ly[i]) * 0.2;
			if (yr > h) continue;
			const bh = (26 + 38 * lz[i]) * LANTERN_SIZE;
			const fade = 1 - (yr - waterY) / Math.max(1, h - waterY);
			ctx.globalAlpha = Math.min(1, REFLECTIONS * 0.55 * fade * GLOW);
			const wob = Math.sin(time * 2.2 + lph[i]) * 3;
			ctx.drawImage(halos[lvar[i]], lx[i] - bh * 0.9 + wob, yr - bh * 0.18, bh * 1.8, bh * 0.36);
		}
	}
	ctx.fillStyle = shimmerColor;
	for (let i = 0; i < NS; i++) {
		sx[i] += (6 + slen[i] * 0.2) * pace * dt;
		if (sx[i] > w + 40) sx[i] = -40;
		const a = (0.06 + 0.08 * Math.sin(time * 1.6 + sph[i])) * (dark ? 1 : 1.4);
		if (a <= 0.01) continue;
		ctx.globalAlpha = a;
		ctx.fillRect(sx[i], sy[i], slen[i], 1);
	}
	ctx.globalAlpha = 1;
	if ((CALM_CHAT ? CENTER_CALM : 0) > 0) {
		ctx.globalCompositeOperation = 'destination-out';
		ctx.fillStyle = calmMask;
		ctx.fillRect(0, waterY - 2, w, h - waterY + 2);
	}

	// ── Lanterns, far ones first ──
	for (let pass = 0; pass < 3; pass++) {
		const zlo = 0.3 + pass * 0.2333, zhi = zlo + 0.2334;
		for (let i = 0; i < CAP; i++) {
			if (!alive[i] || lz[i] < zlo || lz[i] >= zhi) continue;
			const x = lx[i], y = ly[i], z = lz[i];
			if (y > waterY + 4) continue;
			const bh = (26 + 38 * z) * LANTERN_SIZE;
			const rise = Math.min(1, (waterY + 4 - y) / 40, lage[i] / 1.2);
			const top = Math.min(1, (y + 20) / (h * 0.2));
			const base = calm(x) * rise * Math.max(0, top) * (0.55 + 0.45 * z);
			if (base <= 0.01) continue;
			const fl = reduced ? 1 : 1 - FLICKER * 0.3 * (0.5 + 0.5 * Math.sin(time * 7.3 + lph[i]) * Math.sin(time * 3.1 + lph[i] * 2));
			ctx.globalCompositeOperation = glowOp;
			ctx.globalAlpha = Math.min(1, base * fl * GLOW * (dark ? 0.9 : 0.6));
			const hr = bh * 1.6;
			ctx.drawImage(halos[lvar[i]], x - hr, y - hr, hr * 2, hr * 2);
			ctx.globalCompositeOperation = 'source-over';
			ctx.globalAlpha = Math.min(1, base * (dark ? 0.95 : 0.9) * (0.85 + 0.15 * fl));
			ctx.drawImage(bodies[lvar[i]], x - bh * 0.5, y - bh * 0.52, bh, bh);
		}
	}
	ctx.globalAlpha = 1;
	ctx.globalCompositeOperation = 'source-over';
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
			requestAnimationFrame(frame);
			break;
		case 'resize':
			if (ctx) size(d.width, d.height, d.dpr);
			break;
		case 'theme':
			theme = d;
			dark = d.dark !== false;
			build();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'layout':
			column = d.column || null;
			if (ctx) { build(); relocate(); }
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.target = 1;
			break;
		case 'mousedown': {
			// One more lantern, from the water beside the column, never under the tap if that's the chat
			if (reduced || tapWait > 0 || !ctx) break;
			tapWait = 0.6;
			let x = d.x;
			const c = colX(), half = colHalf();
			if (Math.abs(x - c) < half) x = x < c ? Math.max(areaLo() + 20, c - half - 20) : Math.min(areaHi() - 20, c + half + 20);
			spawn(x, waterY + 6, 0.85 + Math.random() * 0.15);
			break;
		}
	}
};
