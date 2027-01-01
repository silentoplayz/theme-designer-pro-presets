/**
 * Title: New Year's Eve
 * Description: A city at night over still water. On December 31 a sign on a roof counts down to midnight, and on January 1 fireworks go up all day; the rest of the year one goes up now and then. A rocket climbs while the AI answers and bursts when it is done. In Light it is the morning after, with confetti.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const COUNTDOWN     = true;   // the sign beside a chat: it counts down on December 31 and shows the year on January 1
const PARTY         = false;  // midnight's fireworks now, whatever the date
const ROCKET_EVERY  = 40;     // average seconds between rockets on other days; 0 for none (0-300)
const PARTY_EVERY   = 1.1;    // average seconds between rockets in the first ten minutes of the year (0.4-10)
const ANSWER_ROCKET = true;   // a rocket that climbs while the AI answers, and bursts when it is done
const BURST_SIZE    = 1;      // size of the bursts (0.4-2)
const BRIGHTNESS    = 0.9;    // brightness of the bursts (0-1)
const SKYLINE       = 1;      // height of the city (0.4-2)
const WINDOWS       = 0.8;    // brightness of the lit windows (0-1)
const WATERLINE     = 0.88;   // where the water starts, as a share of the height (0.7-0.95)
const REFLECTIONS   = 0.7;    // strength of the reflections on the water (0-1)
const STARS         = 80;     // faint stars, at night only (0-160)
const CENTER_CALM   = 0.8;    // how much everything fades behind the chat column, with Calm Chat on (0-1)
const BAND_WIDTH    = 480;    // half-width of the calm band when the page has no chat column, in px (300-900)
const FOLLOW_THEME  = true;   // take the colors from the theme's palette
const COLOR_GOLD    = '#f5cf7c';  // the windows, the sign and the first color of the fireworks
const COLOR_ROSE    = '#ee6f9f';  // the second color
const COLOR_BLUE    = '#6cc3f2';  // the third color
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

const SHELLS = 26, SPARKS = 84, MAXSTARS = 160, GLOW = 128, DAY = 86400000;
const arr = (n) => new Float32Array(n);
// One rocket or burst each: where it bursts, its size, age, how long it climbs and lasts, its turn
const bx = arr(SHELLS), by = arr(SHELLS), br = arr(SHELLS), bage = arr(SHELLS), bup = arr(SHELLS), blast = arr(SHELLS), bturn = arr(SHELLS), bfrom = arr(SHELLS);
const bhue = new Uint8Array(SHELLS), bkind = new Uint8Array(SHELLS), live = new Uint8Array(SHELLS);
const dirX = arr(SPARKS), dirY = arr(SPARKS), dirV = arr(SPARKS), flutter = arr(SPARKS);
const tx = arr(MAXSTARS), ty = arr(MAXSTARS), tph = arr(MAXSTARS), ta = arr(MAXSTARS);
const PEONY = 0, WILLOW = 1, RING = 2;
// Which of a digit's seven strokes are lit: top, upper right, lower right, bottom, lower left, upper left, middle
const DIGITS = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];

let canvas, ctx, w = 0, h = 0, dpr = 1, waterY = 0, last = 0, time = 0, held = 0;
let reduced = false, column = null, theme = null, dark = true, wait = 3, volley = 0;
let city = null, water = null, mask = null, tints = [], cores = [], glows = [], starColor = '#fff', signColor = '#fff', signOff = '#333', signBack = '#000', signPost = '#000';
let thisYear = 0, nextYear = 0, year = 0;
const sign = { x: 0, y: 0, size: 0 };
const answer = { on: false, x: 0, climb: 0, want: 0, age: 0, hue: 0 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const css = (c, a) => `rgba(${c.map(Math.round).join(',')},${a})`;

// Sparks evenly over a ball, seen from the side
for (let i = 0; i < SPARKS; i++) {
	const z = 1 - 2 * (i + 0.5) / SPARKS, r = Math.sqrt(1 - z * z), a = i * 2.39996;
	dirX[i] = Math.cos(a) * r;
	dirY[i] = Math.sin(a) * r;
	dirV[i] = 0.86 + 0.28 * ((i * 0.618) % 1);
	flutter[i] = (i * 1.7) % 6.283;
}

// The chat column's center and the calm band's half-width, and the chat area's edges
function colX() { return column ? column.x : w * 0.5; }
function colHalf() { return column ? column.width * 0.5 + 56 : Math.min(BAND_WIDTH, w * 0.36); }
// Half the width of the text. In a narrow window the column is said to be narrower than it is, to leave the margins some life
function textHalf() {
	if (!column) return colHalf();
	const area = column.right - column.left;
	const room = Math.min(column.x - column.left, column.right - column.x), said = 2 * ((room - Math.max(56, area * 0.08)) / 1.2 - 56);
	return Math.min(room, Math.abs(column.width - said) < 2 || column.width === 320 ? 464 : column.width / 2);
}
function areaLo() { return column ? column.left : 0; }
function areaHi() { return column ? column.right : w; }
const band = (x) => 1 - smooth(0.8, 1.15, Math.abs(x - colX()) / colHalf());
const leftRoom = () => Math.max(0, colX() - colHalf() - areaLo());
const rightRoom = () => Math.max(0, areaHi() - colX() - colHalf());

// A place in the wider margin, as a share of its width counted from the chat
function beside(share) {
	const right = rightRoom() >= leftRoom(), room = right ? rightRoom() : leftRoom();
	return right ? areaHi() - Math.max(24, room * (1 - share)) : areaLo() + Math.max(24, room * (1 - share));
}

// A place in the margins beside the chat
function marginX() {
	const l = leftRoom(), r = rightRoom();
	if (l + r < 60) return areaLo() + (Math.random() < 0.5 ? 0.06 + Math.random() * 0.14 : 0.8 + Math.random() * 0.14) * (areaHi() - areaLo());
	// Nearer the edge than the chat, so that a burst stays clear of the text
	const at = Math.random() * (l + r);
	return at < l ? areaLo() + at * 0.62 : areaHi() - (at - l) * 0.62;
}

function readClock() {
	const now = new Date();
	year = now.getFullYear();
	thisYear = new Date(year, 0, 1).getTime();
	nextYear = new Date(year + 1, 0, 1).getTime();
}

function sprite(color, strength) {
	const s = new OffscreenCanvas(GLOW, GLOW), c = s.getContext('2d'), m = GLOW / 2;
	const g = c.createRadialGradient(m, m, 0, m, m, m);
	g.addColorStop(0, css(color, strength));
	g.addColorStop(0.3, css(color, strength * 0.38));
	g.addColorStop(0.65, css(color, strength * 0.09));
	g.addColorStop(1, css(color, 0));
	c.fillStyle = g;
	c.fillRect(0, 0, GLOW, GLOW);
	return s;
}

// The city is the same every time: its houses come from a fixed row of numbers
function seeded(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function build() {
	if (!ctx || !w || !h) return;
	const c = FOLLOW_THEME && theme && theme.colors;
	const gold = rgb(c ? c.accent : COLOR_GOLD), rose = rgb(c ? c.accent2 : COLOR_ROSE), blue = rgb(c ? c.accent3 : COLOR_BLUE);
	const page = rgb(c ? c.background : dark ? '#0d1227' : '#fbf6ee'), white = [255, 255, 255], ink = dark ? [2, 4, 14] : rgb(c ? c.muted : '#7d7486');
	const colors = [gold, rose, blue, dark ? mix(gold, white, 0.65) : mix(gold, [255, 176, 60], 0.7)];
	tints = colors.map((k) => css(k, 1));
	cores = colors.map((k) => css(mix(k, white, dark ? 0.6 : 0.35), 1));
	glows = colors.map((k) => sprite(k, dark ? 0.6 : 0.3));
	starColor = css(rgb(c ? c.text : '#e9ecf8'), 1);
	signColor = css(dark ? mix(gold, white, 0.25) : gold, 1);
	signOff = css(gold, dark ? 0.09 : 0.1);
	signBack = css(dark ? mix(page, ink, 0.75) : mix(page, white, 0.6), 1);
	signPost = dark ? signBack : css(mix(page, ink, 0.6), 1);
	waterY = Math.round(h * WATERLINE);

	mask = ctx.createLinearGradient(0, 0, w, 0);
	for (let i = 0; i <= 48; i++) mask.addColorStop(i / 48, `rgba(0,0,0,${((CALM_CHAT ? CENTER_CALM : 0) * band(i / 48 * w)).toFixed(3)})`);

	const W = Math.ceil(w), H = waterY;
	city = new OffscreenCanvas(Math.round(W * dpr), Math.round(H * dpr));
	const g = city.getContext('2d');
	g.scale(dpr, dpr);
	// The glow of the city low in the sky
	const haze = g.createLinearGradient(0, H * 0.45, 0, H);
	haze.addColorStop(0, css(rose, 0));
	haze.addColorStop(0.6, css(rose, dark ? 0.07 : 0.09));
	haze.addColorStop(1, css(mix(rose, gold, 0.6), dark ? 0.24 : 0.3));
	g.fillStyle = haze;
	g.fillRect(0, H * 0.45, W, H);

	// Where the sign stands: on a tower in the wider margin
	const right = rightRoom() * 1.1 >= leftRoom(), half = textHalf();
	const room = right ? areaHi() - colX() - half : colX() - half - areaLo();
	sign.size = room >= 84 ? clamp(room / 10.5, 8, 30) : 0;
	sign.x = Math.round(right ? areaHi() - room / 2 : areaLo() + room / 2);
	const tower = Math.min(H * 0.6, h * 0.25 * SKYLINE);
	sign.y = H - tower - sign.size * 2.3;

	const unit = clamp(h / 900, 0.7, 1.7);
	for (let layer = 0; layer < 3; layer++) {
		const row = seeded(71 + layer * 977);
		const tall = h * [0.24, 0.17, 0.1][layer] * SKYLINE;
		const wall = dark ? mix(mix(page, rose, [0.17, 0.08, 0][layer]), ink, [0.06, 0.38, 0.66][layer]) : mix(page, mix(ink, layer ? blue : rose, [0.35, 0.12, 0.3][layer]), [0.2, 0.36, 0.56][layer]);
		const house = (x, wide, top, towerly, seed) => {
			const rand = seeded(seed);
			g.fillStyle = css(wall, 1);
			g.fillRect(x, top, wide + 0.6, H - top);
			const shape = rand();
			if (!towerly && layer < 2) {
				if (shape < 0.22) { g.fillRect(x + wide * 0.2, top - 9 * unit, wide * 0.6, 10 * unit); g.fillRect(x + wide * 0.49, top - 34 * unit, 1.6 * unit, 26 * unit); }
				else if (shape < 0.38) { g.beginPath(); g.moveTo(x, top + 0.5); g.lineTo(x + wide * 0.5, top - wide * 0.55); g.lineTo(x + wide, top + 0.5); g.fill(); }
				else if (shape < 0.52) { g.beginPath(); g.moveTo(x, top + 0.5); g.lineTo(x + wide, top - wide * 0.4); g.lineTo(x + wide, top + 0.5); g.fill(); }
			}
			const pw = 2.7 * unit, ph = 3.6 * unit, stepX = 7 * unit, stepY = 9 * unit, share = [0.2, 0.34, 0.36][layer];
			const cols = Math.floor((wide - 5 * unit) / stepX), pad = (wide - (cols - 1) * stepX - pw) / 2;
			for (let a = 0; a < cols; a++) for (let b = 0; top + (b + 1.2) * stepY < H - 4 * unit; b++) {
				const lit = rand(), tone = rand();
				if (lit > share) continue;
				const quiet = 1 - band(x + wide / 2) * 0.55;
				g.fillStyle = css(dark ? (tone < 0.88 ? mix(gold, white, tone * 0.2) : mix(blue, white, 0.3)) : mix(white, gold, 0.25), (WINDOWS * [0.42, 0.8, 1][layer] * (0.4 + tone * 0.6) * quiet).toFixed(3));
				g.fillRect(x + pad + a * stepX, top + (b + 0.8) * stepY, pw, ph);
			}
		};
		for (let x = -10; x < W + 10;) {
			const wide = (22 + row() * 40) * unit * (layer === 2 ? 1.25 : 1), mid = x + wide / 2;
			// Low behind the chat, high at the sides
			const top = H - tall * (0.32 + 0.68 * row()) * (1 - 0.62 * band(mid));
			house(x, wide, top, false, 1 + Math.floor(row() * 2e9));
			x += wide + (row() < 0.2 ? 5 * unit : 0);
		}
		if (layer === 1 && sign.size) {
			const wide = sign.size * 6.6;
			house(sign.x - wide / 2, wide, H - tower, true, 4711);
			g.fillStyle = css(wall, 1);
			g.fillRect(sign.x - wide * 0.42, H - tower - 7 * unit, wide * 0.84, 8 * unit);
		}
	}

	// The water: the city upside down, dimmer the deeper
	const deep = Math.max(1, Math.ceil(h - waterY));
	water = new OffscreenCanvas(Math.max(1, Math.round(W / 2)), deep);
	const m = water.getContext('2d'), reach = Math.min(H, deep * 2.4);
	m.save();
	m.scale(1, -1);
	m.globalAlpha = REFLECTIONS;
	m.drawImage(city, 0, (H - reach) * dpr, city.width, reach * dpr, 0, -deep, water.width, deep);
	m.restore();
	m.globalAlpha = 1;
	const fade = m.createLinearGradient(0, 0, 0, deep);
	fade.addColorStop(0, 'rgba(0,0,0,0.1)');
	fade.addColorStop(1, 'rgba(0,0,0,0.85)');
	m.globalCompositeOperation = 'destination-out';
	m.fillStyle = fade;
	m.fillRect(0, 0, water.width, deep);

	for (let i = 0; i < MAXSTARS; i++) {
		tx[i] = ((i * 0.754877) % 1) * w;
		ty[i] = Math.pow((i * 0.56984) % 1, 1.3) * H * 0.66;
		tph[i] = i * 2.1;
		ta[i] = (0.25 + 0.5 * ((i * 0.381) % 1)) * (1 - (CALM_CHAT ? CENTER_CALM : 0) * band(tx[i]));
	}
}

function size() {
	canvas.width = Math.max(1, Math.round(w * dpr));
	canvas.height = Math.max(1, Math.round(h * dpr));
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	ctx.lineCap = 'round';
	live.fill(0);
	build();
}

// A rocket that will burst at x, y. `scale` is the size of its burst, `up` how long it climbs
function launch(x, y, scale, up, from, hue) {
	for (let i = 0; i < SHELLS; i++) {
		if (live[i]) continue;
		const kind = Math.random();
		live[i] = 1;
		bkind[i] = kind < 0.55 ? PEONY : kind < 0.8 ? WILLOW : RING;
		bhue[i] = hue >= 0 ? hue : bkind[i] === WILLOW ? 0 : turnHue++ % 4;
		bx[i] = x;
		by[i] = y;
		br[i] = clamp(Math.min(w, h) * 0.2, 80, 290) * BURST_SIZE * scale;
		const clear = Math.abs(x - colX()) - textHalf();
		if (column && clear > 60) br[i] = Math.min(br[i], clear * 1.05);
		bup[i] = up;
		bage[i] = 0;
		bfrom[i] = from;
		blast[i] = !dark ? 6.5 : bkind[i] === WILLOW ? 4.2 : 2.7;
		bturn[i] = Math.random() * 6.283;
		return;
	}
}

function anyRocket() {
	const high = leftRoom() + rightRoom() < 60 ? 0.2 : 0.34;  // on a phone above the greeting
	launch(marginX(), h * (0.1 + Math.random() * high), 0.7 + Math.random() * 0.5, 1.1 + Math.random() * 0.5, waterY - h * 0.06, -1);
}

function drawShell(i, dt) {
	bage[i] += dt;
	const t = bage[i] - bup[i];
	const x = bx[i], y = by[i], r = br[i], hue = bhue[i], kind = bkind[i];
	if (t < 0) {  // still on its way up, slower and slower
		const k = bage[i] / bup[i], at = 1 - (1 - k) * (1 - k), tail = Math.max(0, k - 0.1), was = 1 - (1 - tail) * (1 - tail);
		const sway = Math.sin(bturn[i]) * 26, py = bfrom[i] + (y - bfrom[i]) * at, qy = bfrom[i] + (y - bfrom[i]) * was;
		ctx.globalAlpha = BRIGHTNESS * 0.75 * (1 - k * 0.6);
		ctx.strokeStyle = tints[0];
		ctx.lineWidth = 1.8;
		ctx.beginPath();
		ctx.moveTo(x + sway * (1 - was), qy);
		ctx.lineTo(x + sway * (1 - at), py);
		ctx.stroke();
		ctx.drawImage(glows[0], x + sway * (1 - at) - 16, py - 16, 32, 32);
		return;
	}
	const age = t / blast[i];
	if (age >= 1) { live[i] = 0; return; }
	if (!dark) { drawConfetti(x, y, r, t, age, hue, bturn[i]); return; }
	// The light in the sky and on the water comes up softly, it never flashes
	const shine = smooth(0, 0.22, t) * Math.pow(1 - age, 1.6);
	ctx.globalAlpha = BRIGHTNESS * 0.5 * shine;
	ctx.drawImage(glows[hue], x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4);
	if (REFLECTIONS > 0) {
		ctx.globalAlpha = Math.min(1, REFLECTIONS * BRIGHTNESS * 1.1 * shine);
		ctx.drawImage(glows[hue], x - r * 0.55, waterY - (h - waterY) * 0.9, r * 1.1, (h - waterY) * 1.8);
	}
	const drag = kind === WILLOW ? 1.7 : 2.6, fall = r * (kind === WILLOW ? 0.115 : 0.085), trail = kind === WILLOW ? 0.6 : 0.2 + age * 0.3;
	const far = r * (1 - Math.exp(-drag * t)), b = Math.max(0, t - trail), near = r * (1 - Math.exp(-drag * b));
	const drop = fall * t * t, dropB = fall * b * b, ca = Math.cos(bturn[i]), sa = Math.sin(bturn[i]);
	const fade = Math.pow(1 - age, kind === WILLOW ? 0.9 : 1.25);
	const count = kind === RING ? 44 : SPARKS, grow = 0.2 + 0.8 * smooth(0, 0.16, t);
	ctx.beginPath();
	for (let s = 0; s < count; s++) {
		if (age > 0.45 && Math.sin(time * 23 + s * 5.3) < (age - 0.45) * 2.2 - 1) continue;  // sparks go out one by one
		let ox, oy;
		if (kind === RING) { const a = s * 0.1428; ox = Math.cos(a); oy = Math.sin(a) * 0.42; }
		else { ox = dirX[s] * dirV[s]; oy = dirY[s] * dirV[s]; }
		const ux = ox * ca - oy * sa, uy = ox * sa + oy * ca;
		ctx.moveTo(x + ux * near, y + uy * near + dropB);
		ctx.lineTo(x + ux * far, y + uy * far + drop);
	}
	ctx.strokeStyle = tints[hue];
	ctx.globalAlpha = BRIGHTNESS * fade * 0.38;
	ctx.lineWidth = 4 * grow;
	ctx.stroke();
	ctx.strokeStyle = age < 0.4 ? cores[hue] : tints[hue];
	ctx.globalAlpha = BRIGHTNESS * fade;
	ctx.lineWidth = 1.9 * grow;
	ctx.stroke();
}

// By day: paper that is thrown up and floats down, turning
function drawConfetti(x, y, r, t, age, hue, turn) {
	const far = r * (1 - Math.exp(-3 * t)), fade = smooth(0, 0.08, age) * (1 - smooth(0.65, 1, age));
	for (let color = 0; color < 3; color++) {
		ctx.fillStyle = tints[(hue + color) % 4];
		ctx.globalAlpha = BRIGHTNESS * 0.85 * fade;
		ctx.beginPath();
		for (let s = color; s < 66; s += 3) {
			const a = flutter[s] + turn, spin = t * (2 + dirV[s] * 2) + a;
			const px = x + dirX[s] * dirV[s] * far * 1.1 + Math.sin(t * 1.3 + a) * 14, py = y + dirY[s] * dirV[s] * far + (26 + 16 * dirV[s]) * t * smooth(0, 1.2, t);
			const lx = Math.cos(a) * 6.2, ly = Math.sin(a) * 6.2, thin = Math.cos(spin) * 0.62;
			ctx.moveTo(px - lx - ly * thin, py - ly + lx * thin);
			ctx.lineTo(px + lx - ly * thin, py + ly + lx * thin);
			ctx.lineTo(px + lx + ly * thin, py + ly - lx * thin);
			ctx.lineTo(px - lx + ly * thin, py - ly - lx * thin);
		}
		ctx.fill();
	}
}

// The strokes of a digit, from the top one round to the middle one, as from and to, in heights of the sign
const STROKES = [0.12, 0, 0.78, 0, 0.9, 0.12, 0.9, 0.78, 0.9, 1.02, 0.9, 1.68, 0.12, 1.8, 0.78, 1.8, 0, 1.02, 0, 1.68, 0, 0.12, 0, 0.78, 0.12, 0.9, 0.78, 0.9];
function strokeDigit(d, x, y, s, lit) {
	if (d === 10) {  // the colon
		for (let k = 0.6; lit && k < 1.3; k += 0.6) { ctx.moveTo(x, y + s * k); ctx.lineTo(x, y + s * (k + 0.02)); }
		return;
	}
	for (let k = 0; k < 7; k++) {
		if ((DIGITS[d] >> k & 1) !== (lit ? 1 : 0)) continue;
		ctx.moveTo(x + STROKES[k * 4] * s, y + STROKES[k * 4 + 1] * s);
		ctx.lineTo(x + STROKES[k * 4 + 2] * s, y + STROKES[k * 4 + 3] * s);
	}
}

const shown = new Uint8Array(8);
let digits = 0, turnHue = 1;
function put(n, pad) {
	for (let k = 1000; k >= 1; k /= 10) if (n >= k || k === 1 || (pad && k === 10)) shown[digits++] = Math.floor(n / k) % 10;
}

function drawSign(left, newYear) {
	digits = 0;
	let s = sign.size;
	if (newYear) { put(year, false); s *= 1.35; } else {
		const sec = Math.ceil(left / 1000), hours = Math.floor(sec / 3600), minutes = Math.floor(sec / 60) % 60;
		if (sec <= 10) { put(sec, false); s *= 1.9; } else {
			if (hours) { put(hours, false); shown[digits++] = 10; }
			put(minutes, hours > 0);
			shown[digits++] = 10;
			put(sec % 60, true);
		}
	}
	let wide = -s * 0.42;
	for (let i = 0; i < digits; i++) wide += shown[i] === 10 ? s * 0.45 : s * 1.32;
	const roof = sign.y + sign.size * 2.3 - 7, top = roof - s * 1.8 - s * 1.15, x0 = sign.x - wide / 2, pad = s * 0.62;
	ctx.globalAlpha = 1;
	ctx.fillStyle = signPost;
	for (let k = -0.3; k < 0.4; k += 0.6) ctx.fillRect(sign.x + wide * k, top + s * 1.8, s * 0.16, roof - top - s * 1.8 + 2);
	ctx.globalAlpha = dark ? 0.5 : 0.35;
	ctx.drawImage(glows[0], sign.x - wide * 1.1, top + s * 0.9 - s * 3.4, wide * 2.2, s * 6.8);
	ctx.globalAlpha = 1;
	ctx.fillStyle = signBack;
	ctx.fillRect(x0 - pad, top - pad, wide + pad * 2, s * 1.8 + pad * 2);
	ctx.strokeStyle = signColor;
	ctx.globalAlpha = 0.45;
	ctx.lineWidth = 1;
	ctx.strokeRect(x0 - pad, top - pad, wide + pad * 2, s * 1.8 + pad * 2);
	for (let pass = 0; pass < 2; pass++) {
		ctx.globalAlpha = 1;
		ctx.strokeStyle = pass ? signColor : signOff;
		ctx.lineWidth = s * 0.2;
		ctx.beginPath();
		let x = x0;
		for (let i = 0; i < digits; i++) {
			strokeDigit(shown[i], shown[i] === 10 ? x + s * 0.02 : x, top, s, pass === 1);
			x += shown[i] === 10 ? s * 0.45 : s * 1.32;
		}
		ctx.stroke();
	}
}

// The rocket of the answer: it climbs with the letters, and waits high up until the answer is done
function drawAnswer(dt) {
	if (!answer.on) return;
	answer.age += dt;
	answer.want = Math.min(0.96, answer.want + dt * 0.012);
	answer.climb += (answer.want - answer.climb) * Math.min(1, dt * 0.9);
	const x = answer.x + Math.sin(answer.age * 0.8) * 5, y = waterY - h * 0.05 - (waterY - h * 0.2) * answer.climb;
	const a = Math.min(1, answer.age * 1.5) * BRIGHTNESS, long = 30 + answer.climb * 90;
	ctx.strokeStyle = tints[answer.hue];
	ctx.lineWidth = 2;
	for (let k = 0; k < 5; k++) {
		ctx.globalAlpha = a * 0.5 * (1 - k / 5);
		ctx.beginPath();
		ctx.moveTo(x, y + long * k / 5);
		ctx.lineTo(x, y + long * (k + 1) / 5);
		ctx.stroke();
	}
	ctx.fillStyle = tints[0];
	for (let k = 0; k < 9; k++) {  // sparks that drop from it
		const p = (answer.age * 0.9 + k / 9) % 1;
		ctx.globalAlpha = a * 0.7 * (1 - p);
		ctx.fillRect(x + Math.sin(k * 7.1) * 11 * p - 1, y + 8 + p * (long + 24), 2, 2);
	}
	ctx.globalAlpha = a * (0.8 + 0.2 * Math.sin(answer.age * 5));
	ctx.drawImage(glows[answer.hue], x - 26, y - 26, 52, 52);
	ctx.globalAlpha = a;
	ctx.fillStyle = cores[answer.hue];
	ctx.beginPath();
	ctx.arc(x, y, 2.6, 0, 6.2832);
	ctx.fill();
}

function follow(d) {
	if (!ANSWER_ROCKET || reduced) { answer.on = false; return; }
	if (d.state === 'idle') {
		if (answer.on && d.ended === 'done') {
			const y = waterY - h * 0.05 - (waterY - h * 0.2) * answer.climb;
			launch(answer.x, Math.min(y, h * 0.5) - 20, 1.1, 0.35, y, answer.hue);
		}
		answer.on = false;
		return;
	}
	if (!answer.on) {
		answer.on = true;
		answer.x = beside(0.28);
		answer.climb = 0;
		answer.want = 0.16;
		answer.age = 0;
		answer.hue = Math.floor(Math.random() * 3);
	}
	answer.want += (0.96 - answer.want) * (1 - Math.exp(-d.chars / 900));
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!city) return;
	let busy = answer.on;
	for (let i = 0; i < SHELLS && !busy; i++) busy = live[i] === 1;
	// A quiet city needs few pictures a second
	if (!busy && now - held < 48) return;
	held = now;
	const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
	last = now;
	time = (time + dt * (reduced ? 0.3 : 1)) % 6283.2;

	const clock = Date.now();
	if (clock >= nextYear || clock < thisYear) {
		const midnight = nextYear > 0 && clock >= nextYear && clock - nextYear < 60000;
		readClock();
		if (midnight) { volley = 9; wait = 0; }
	}
	const left = nextYear - clock, since = clock - thisYear, newYear = since < DAY;
	const party = PARTY || since < 600000;
	const every = party ? PARTY_EVERY : newYear ? (ROCKET_EVERY > 0 ? Math.min(7, ROCKET_EVERY) : 0) : left < 3600000 && ROCKET_EVERY > 0 ? Math.min(15, ROCKET_EVERY) : ROCKET_EVERY;
	if (every > 0 && !reduced) {
		wait -= dt;
		if (wait <= 0) {
			anyRocket();
			if (volley > 0) { volley--; wait = 0.28; } else wait = every * (0.5 + Math.random());
		}
	}

	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1;
	ctx.clearRect(0, 0, w, h);
	if (dark && STARS > 0) {
		ctx.fillStyle = starColor;
		for (let i = 0; i < Math.min(STARS, MAXSTARS); i++) {
			ctx.globalAlpha = ta[i] * (0.75 + 0.25 * Math.sin(time * 0.9 + tph[i]));
			ctx.fillRect(tx[i], ty[i], 1.4, 1.4);
		}
	}
	if (dark) ctx.globalCompositeOperation = 'lighter';
	for (let i = 0; i < SHELLS; i++) if (live[i]) drawShell(i, reduced ? 9 : dt);
	drawAnswer(dt);
	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1;
	ctx.drawImage(city, 0, 0, w, waterY);
	// The water, in strips that sway a little, wider toward the viewer
	const deep = water.height, strips = 22;
	for (let k = 0; k < strips; k++) {
		const a = (k / strips) * (k / strips) * deep, b = ((k + 1) / strips) * ((k + 1) / strips) * deep;
		const sway = Math.sin(time * 0.9 + k * 1.1) * (0.6 + k * 0.28);
		ctx.drawImage(water, 0, a, water.width, Math.max(0.5, b - a), sway, waterY + a, w, b - a + 0.5);
	}
	if ((CALM_CHAT ? CENTER_CALM : 0) > 0) {
		ctx.globalCompositeOperation = 'destination-out';
		ctx.globalAlpha = 1;
		ctx.fillStyle = mask;
		ctx.fillRect(0, 0, w, h);
		ctx.globalCompositeOperation = 'source-over';
	}
	if (COUNTDOWN && column && sign.size > 0 && (left <= DAY || newYear)) drawSign(left, newYear);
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
			theme = d.theme || null;
			dark = !theme || theme.dark !== false;
			readClock();
			size();
			requestAnimationFrame(frame);
			break;
		case 'resize':
			w = d.width;
			h = d.height;
			dpr = Math.min(2, d.dpr || 1);
			if (ctx) size();
			break;
		case 'theme':
			theme = d;
			dark = d.dark !== false;
			build();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			if (reduced) answer.on = false;
			break;
		case 'layout':
			column = d.column || null;
			build();
			break;
		case 'activity':
			follow(d);
			break;
		case 'mousedown':
			// A small one from the roofs, for a tap beside the chat
			if (!reduced && band(d.x) < 0.5 && d.y < h * 0.8) launch(d.x, d.y, 0.55, 0.7, waterY - h * 0.06, -1);
			break;
	}
};
