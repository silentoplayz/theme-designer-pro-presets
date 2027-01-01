/**
 * Title: Word Rain
 * Description: A light drizzle over still water that rains with the AI: clouds glow while it thinks, the wind picks up while it searches, every few letters it writes fall as one bright drop, and the sky clears when it is done. Your cursor is an umbrella.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const DRIZZLE       = 1;      // rain while the AI rests; 0 keeps the sky dry (0-3)
const LETTERS_A_DROP = 2;     // letters the AI writes for one bright drop (1-20)
const DROP_LENGTH   = 1;      // length of the drops (0.3-3)
const FALL_SPEED    = 1;      // how fast the rain falls; 0 holds it still (0-2)
const WIND          = 0.12;   // slant of the rain (-0.6-0.6)
const SEARCH_WIND   = 0.35;   // how much more it slants while the AI searches or uses a tool (0-1)
const CLOUDS        = 0.8;    // strength of the clouds along the top (0-1)
const THINKING_GLOW = 0.9;    // how brightly the clouds glow while the AI thinks (0-1)
const RINGS         = 0.8;    // strength of the rings on the water (0-1)
const WATER         = 0.5;    // strength of the water's sheen at the bottom (0-1)
const WATERLINE     = 0.84;   // where the water starts, as a share of the height (0.6-0.95)
const UMBRELLA      = 60;     // size of the dry spot under the cursor, in px; 0 for none (0-160)
const INTENSITY     = 1;      // overall strength (0-1)
const CENTER_CALM   = 0.85;   // how much the rain keeps out of the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 520;    // half-width of the calm band when the page has no chat column, in px (300-900)
const REDUCED_SPEED = 0.35;   // share of the speed kept when the viewer asks to reduce motion (0-1)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_RAIN    = '#7f93b8';  // drizzle, when not following the theme
const COLOR_WORDS   = '#8fd3ff';  // the drops that are words
const COLOR_GLOW    = '#b8a4ff';  // the glow of the clouds
// ── Easier reading ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Center calm says
/* ──────────────────────────────────────────── */

const DROPS = 420, SPLASHES = 90, PUFFS = 11, GLOW = 128;
const WAITING_WORDS = 160;  // drops in the air for words yet to fall, at most

let canvas, ctx, w = 0, h = 0, dpr = 1, last = 0, time = 0, reduced = false, column = null, dark = true;
let state = 'idle', words = 0, drizzle = 0, owed = 0, wind = WIND, thinking = 0, clear = 0;
let rain = '', word = '', core = '', cloudSprite, glowSprite, dropSprite, sheen;
const mouse = { x: -10000, y: -10000, amount: 0 };

const arr = (n) => new Float32Array(n);
const dx = arr(DROPS), dy = arr(DROPS), dz = arr(DROPS), dend = arr(DROPS), dword = new Uint8Array(DROPS), dlive = new Uint8Array(DROPS);
const sx = arr(SPLASHES), sy = arr(SPLASHES), sage = arr(SPLASHES).fill(9), ssize = arr(SPLASHES), sword = new Uint8Array(SPLASHES);
const px = arr(PUFFS), py = arr(PUFFS), psize = arr(PUFFS), pdrift = arr(PUFFS);
let nextDrop = 0, nextSplash = 0;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => [16, 8, 0].map((s) => (parseInt(hex.slice(1), 16) >> s) & 255);
const rgba = (hex, a) => `rgba(${rgb(hex).join(',')},${a})`;

// The chat column's center, the calm band's half-width, and how calm it is at x
function colX() { return column ? column.x : w * 0.5; }
function colHalf() { return column ? column.width * 0.5 + 56 : BAND_WIDTH; }
const calm = (x) => (1 - smooth(0.62, 1.15, Math.abs(x - colX()) / colHalf())) * (CALM_CHAT ? CENTER_CALM : 0);

function soft(color, alpha, size) {
	const made = new OffscreenCanvas(size, size), c = made.getContext('2d');
	const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	g.addColorStop(0, rgba(color, alpha));
	g.addColorStop(0.45, rgba(color, alpha * 0.42));
	g.addColorStop(1, rgba(color, 0));
	c.fillStyle = g;
	c.fillRect(0, 0, size, size);
	return made;
}

function applyTheme(t) {
	dark = !(t && t.dark === false);
	const c = FOLLOW_THEME && t && t.colors;
	const muted = c ? c.muted : COLOR_RAIN, accent = c ? c.accent : COLOR_WORDS, glow = c ? c.accent2 : COLOR_GLOW;
	rain = muted;
	word = accent;
	core = dark ? '#ffffff' : accent;
	cloudSprite = soft(muted, dark ? 0.42 : 0.4, GLOW);
	glowSprite = soft(glow, dark ? 0.95 : 0.7, GLOW);
	dropSprite = soft(accent, dark ? 0.95 : 0.6, 48);
	paintSheen();
}

// The water: a wash that starts at the waterline, quiet behind the chat
function paintSheen() {
	if (!w || !h) return;
	const top = h * WATERLINE, tall = Math.max(1, Math.ceil(h - top));
	sheen = new OffscreenCanvas(Math.max(1, Math.ceil(w / 4)), tall);
	const c = sheen.getContext('2d');
	const down = c.createLinearGradient(0, 0, 0, tall);
	down.addColorStop(0, rgba(word, 0));
	down.addColorStop(0.3, rgba(word, dark ? 0.26 : 0.2));
	down.addColorStop(1, rgba(word, dark ? 0.55 : 0.42));
	c.fillStyle = down;
	c.fillRect(0, 0, sheen.width, tall);
	c.globalCompositeOperation = 'destination-out';
	const across = c.createLinearGradient(0, 0, sheen.width, 0);
	for (let i = 0; i <= 24; i++) across.addColorStop(i / 24, `rgba(0,0,0,${calm(i / 24 * w)})`);
	c.fillStyle = across;
	c.fillRect(0, 0, sheen.width, tall);
}

function size() {
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	ctx.lineCap = 'round';
	for (let i = 0; i < PUFFS; i++) {
		px[i] = (i + 0.5) / PUFFS * w;
		py[i] = h * (0.02 + 0.07 * ((i * 0.618) % 1));
		psize[i] = Math.max(w * 0.24, 320) * (0.75 + 0.5 * ((i * 0.377) % 1));
		pdrift[i] = i * 1.7;
	}
	paintSheen();
}

// A place to fall to. The calmer it is there, the more often it tries once more
function spot() {
	let x = 0;
	for (let k = 0; k < 6; k++) {
		x = Math.random() * w;
		if (Math.random() >= calm(x)) return x;
	}
	return x < colX() ? Math.random() * Math.max(20, colX() - colHalf()) : w - Math.random() * Math.max(20, w - colX() - colHalf());
}

function letFall(isWord, from) {
	for (let k = 0; k < DROPS; k++) {
		nextDrop = (nextDrop + 1) % DROPS;
		if (!dlive[nextDrop]) break;
	}
	const i = nextDrop;
	if (dlive[i]) return;
	const near = isWord ? 0.7 + Math.random() * 0.3 : Math.random();
	dz[i] = near;
	dend[i] = h * (WATERLINE + (1 - WATERLINE) * (0.12 + near * 0.8 * Math.random() + near * 0.08));
	dy[i] = from;
	dx[i] = spot() - wind * (dend[i] - from);  // it lands where it is calm enough, whatever the wind
	dword[i] = isWord ? 1 : 0;
	dlive[i] = 1;
}

function splash(x, y, big, isWord) {
	nextSplash = (nextSplash + 1) % SPLASHES;
	sx[nextSplash] = x;
	sy[nextSplash] = y;
	sage[nextSplash] = 0;
	ssize[nextSplash] = big;
	sword[nextSplash] = isWord ? 1 : 0;
}

function update(dt, sdt) {
	const speed = reduced ? REDUCED_SPEED : 1, ease = Math.min(1, dt * 1.2);
	const wantWind = WIND + (state === 'working' ? (WIND < 0 ? -SEARCH_WIND : SEARCH_WIND) : 0);
	wind += (wantWind - wind) * ease;
	thinking += ((state === 'thinking' ? 1 : state === 'waiting' ? 0.45 : 0) - thinking) * Math.min(1, dt * 1.6);
	clear = Math.max(0, clear - dt / 5);
	mouse.amount = Math.max(0, mouse.amount - dt * 0.35);

	// The drizzle rests while the sky clears, and is thicker while the AI is busy
	const busy = state === 'idle' ? 1 : state === 'writing' ? 0.7 : 1.8;
	drizzle += DRIZZLE * busy * (1 - clear) * (w / 1400) * 60 * sdt;
	while (drizzle >= 1) { drizzle--; letFall(false, -20 - Math.random() * 60); }
	// Words fall within about half a second, one after the other
	if (words > 0) {
		let fall = Math.min(words, Math.max(words * dt * 3.2, dt * 9));
		words -= fall;
		owed += fall;
		while (owed >= 1) { owed--; letFall(true, -10 - Math.random() * 40); }
	}

	for (let i = 0; i < DROPS; i++) {
		if (!dlive[i]) continue;
		const fall = (dword[i] ? 1050 : 520 + dz[i] * 460) * sdt;
		dy[i] += fall;
		dx[i] += wind * fall;
		if (UMBRELLA > 0 && mouse.amount > 0.05) {
			const ox = dx[i] - mouse.x, oy = dy[i] - mouse.y, reach = UMBRELLA * Math.min(1, mouse.amount * 2);
			if (oy < 0 && oy > -reach - fall && ox * ox + oy * oy < reach * reach) {
				dlive[i] = 0;
				if (calm(dx[i]) < 0.5) splash(dx[i], mouse.y - Math.sqrt(Math.max(0, reach * reach - ox * ox)), 0.25, dword[i]);
				continue;
			}
		}
		if (dy[i] >= dend[i]) {
			dlive[i] = 0;
			splash(dx[i], dend[i], dword[i] ? 1 : 0.35 + dz[i] * 0.3, dword[i]);
		}
	}
	for (let i = 0; i < SPLASHES; i++) if (sage[i] < 3) sage[i] += dt * (0.5 + speed * 0.5);
}

function drawDrops(words) {
	const long = (words ? 46 : 26) * DROP_LENGTH;
	ctx.strokeStyle = words ? word : rain;
	ctx.lineWidth = words ? 2.2 : 1.2;
	ctx.globalAlpha = INTENSITY * (words ? 0.9 : dark ? 0.6 : 0.62);
	ctx.beginPath();
	for (let i = 0; i < DROPS; i++) {
		if (!dlive[i] || !!dword[i] !== words) continue;
		const l = long * (0.6 + dz[i] * 0.6);
		ctx.moveTo(dx[i] - wind * l, dy[i] - l);
		ctx.lineTo(dx[i], dy[i]);
	}
	ctx.stroke();
}

function draw() {
	ctx.clearRect(0, 0, w, h);
	if (WATER > 0 && sheen) {
		ctx.globalAlpha = INTENSITY * WATER;
		ctx.drawImage(sheen, 0, h * WATERLINE, w, h * (1 - WATERLINE));
	}
	for (let i = 0; i < PUFFS; i++) {
		const x = px[i] + Math.sin(time * 0.05 + pdrift[i]) * 50, s = psize[i], quiet = 1 - calm(x) * 0.8;
		if (CLOUDS > 0) {
			ctx.globalAlpha = INTENSITY * CLOUDS * quiet * (1 - clear * 0.6);
			ctx.drawImage(cloudSprite, x - s / 2, py[i] - s * 0.3, s, s * 0.6);
		}
		// A slow glow that wanders from cloud to cloud, never a flash
		const lit = thinking * THINKING_GLOW * smooth(0.1, 1, Math.sin(time * 1.15 + i * 2.4) * 0.5 + 0.5);
		if (lit > 0.01) {
			ctx.globalAlpha = Math.min(1, INTENSITY * lit * quiet);
			ctx.drawImage(glowSprite, x - s * 0.42, py[i] - s * 0.24, s * 0.84, s * 0.48);
		}
	}
	drawDrops(false);
	drawDrops(true);
	for (let i = 0; i < DROPS; i++) {
		if (!dlive[i] || !dword[i]) continue;
		ctx.globalAlpha = INTENSITY * 0.8;
		ctx.drawImage(dropSprite, dx[i] - 17, dy[i] - 17, 34, 34);
		ctx.fillStyle = core;
		ctx.fillRect(dx[i] - 1.2, dy[i] - 4, 2.4, 5);
	}
	ctx.lineWidth = 1.5;
	for (let i = 0; i < SPLASHES; i++) {
		const size = ssize[i], lasts = 0.6 + size * 0.9, age = sage[i] / lasts;
		if (age >= 1) continue;
		const fade = (1 - age) * (1 - age), quiet = 1 - calm(sx[i]) * 0.85;
		ctx.strokeStyle = sword[i] ? word : rain;
		ctx.globalAlpha = Math.min(1, INTENSITY * RINGS * fade * quiet * (sword[i] ? 1 : 0.75));
		const r = 3 + age * 46 * size;
		ctx.beginPath();
		ctx.ellipse(sx[i], sy[i], r, r * 0.3, 0, 0, 6.2832);
		if (size > 0.8 && age > 0.2) { ctx.moveTo(sx[i] + r * 0.5, sy[i]); ctx.ellipse(sx[i], sy[i], r * 0.5, r * 0.15, 0, 0, 6.2832); }
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
}

function frame(now) {
	requestAnimationFrame(frame);
	const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
	last = now;
	const sdt = dt * FALL_SPEED * (reduced ? REDUCED_SPEED : 1);
	time = (time + sdt) % 2513.27;
	update(dt, sdt);
	draw();
}

// What the AI is doing. `chars` is how many letters it wrote since the last message
function follow(d) {
	const was = state;
	state = d.state;
	words = Math.min(WAITING_WORDS, words + d.chars / Math.max(1, LETTERS_A_DROP));
	if (state === 'idle' && was !== 'idle' && d.ended === 'done' && !reduced) {
		clear = 1;  // the sky clears, and a wide ring goes over the water on either side
		const lo = column ? column.left : 0, hi = column ? column.right : w;
		splash((lo + Math.max(lo, colX() - colHalf())) / 2, h * (WATERLINE + 0.07), 3.2, true);
		splash((hi + Math.min(hi, colX() + colHalf())) / 2, h * (WATERLINE + 0.07), 3.2, true);
	}
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d');
			w = d.width;
			h = d.height;
			dpr = Math.min(2, d.dpr || 1);
			reduced = !!d.reducedMotion;
			column = d.column || null;
			applyTheme(d.theme);
			size();
			for (let i = 0; i < 60 * DRIZZLE; i++) letFall(false, Math.random() * h * 0.8);
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width;
			h = d.height;
			dpr = Math.min(2, d.dpr || 1);
			dlive.fill(0);
			size();
			break;
		case 'theme':
			applyTheme(d);
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			break;
		case 'layout':
			column = d.column || null;
			paintSheen();
			break;
		case 'activity':
			follow(d);
			break;
		case 'mousemove':
			mouse.x = d.x;
			mouse.y = d.y;
			mouse.amount = 1;
			break;
		case 'mousedown':
			if (!reduced && calm(d.x) < 0.5) splash(d.x, d.y, 1.4, true);
			break;
	}
};
