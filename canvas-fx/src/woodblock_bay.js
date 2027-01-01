/**
 * Title: Woodblock Bay
 * Description: A living woodblock print: curling waves with claws of foam, a snowy mountain, a pine, boats. Plovers circle while the AI thinks, the great wave swells while it writes, and a fish leaps when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;     // how fast the sea moves (0-3)
const PICTURES     = 10;    // pictures a second, like prints pulled one after another (4-30)
const WAVE_SIZE    = 1;     // size of the great waves (0.5-1.3)
const SWELL        = 1;     // how far the great wave rises while the AI writes (0-1.5)
const BREATH       = 1;     // how much the key lines tremble from print to print (0-3)
const LINE         = 1;     // width of the key lines (0.4-2)
const OFFSET       = 3;     // how far the colors are printed beside their lines, in px (0-8)
const GRAIN        = 1;     // strength of the wood grain and the paper (0-2)
const SPRAY        = 1;     // amount of spray from the claws while the AI writes (0-2)
const BIRDS        = 11;    // plovers in the flock (0-24)
const FISH_EVERY   = 75;    // average seconds between leaping fish while the AI rests; 0 for none (0-300)
const LANTERNS     = 1;     // light of the lanterns on the boats, in Dark (0-1.5)
const TEXT_CALM    = 0.8;   // how much the sea fades behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the lantern and fish colors from the theme's accents
const COLOR_LAMP   = '#ffb65c';  // the lanterns
const COLOR_FISH   = '#ee7a63';  // the fish
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

const { floor, round, max, min, abs, sin, cos, ceil, hypot, atan2, sqrt, PI, random, imul } = Math;
const TAU = 6.2832, N = 30, DROPS = 70;
let canvas, ctx, g, w = 0, h = 0, dpr = 1, s = 1, S = 1, last = 0, held = 0, time = 0, tick = 0;
let reduced = false, theme, dark = true, back, grain, wash, ink, C, hollow, glow, boat, sail, fish, state = 'idle', think = 0, write = 0;
let flow = 0, fall = 0, circle = 0, leap = -1, leapWait = 30, puff = 0;
const plovers = [];
const row = (n) => new Float32Array(n), [dx, dy, vx, vy, dr, da] = [1,2,3,4,5,6].map(() => row(DROPS).fill(-1));

const clamp = (v, a, b) => max(a, min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a)/(b - a), 0, 1); return k*k*(3 - 2*k); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const list = (s) => s.split(' ').map((v) => '#' + v);
const css = (hex, a) => `rgba(${rgb(hex).join(',')},${a})`;
const hash = (x, y) => { let n = imul(x | 0, 374761393) ^ imul(y | 0, 668265263); n = imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0)/4294967296; };
const noise = (x, k) => { const i = floor(x), f = x - i, q = f*f*(3 - 2*f); return hash(i, k)*(1 - q) + hash(i + 1, k)*q; };
const field = (x, y, k) => { const j = floor(y), f = y - j, q = f*f*(3 - 2*f); return noise(x, k + j*31)*(1 - q) + noise(x, k + j*31 + 31)*q; };

// The colors by name, of the night print and of the day
const NAMES = 'key orb orb2 halo cloud hill hill2 snow snow2 deep mid pale foam shade rock rock2 rock3 bark bark2 pine pine2 needle wood wood2 coat hat sail calm'.split(' ');
const DARK = list('040a1e f9efd4 e9d3a4 7ba0c6 2f5890 4470ac 1a3766 f0f5f4 9dbcd8 0c2a62 1f5aa0 62a6d2 f5f7ee 9cc6e0 39406e 1f2750 757cab 46334f 7e5f78 123f4e 34807c 06182a a8704a 5c3a3c 2f62a2 dcb878 e3e6dd 0b1836');
const LIGHT = list('14284f e8553f f2906a fbd5b2 f4b39a 3a70a8 a9c9d6 fffaec b6d2de 1a437e 377bb4 a2d0de fffaec aed6e2 d39c52 8a5a48 efcf8e 8a5540 c98f60 285f50 82ad66 14384a e0a458 a8683c 2b5e98 f2d493 fffaec fbf3e0');
const SKY = ['050c24 0a1738 10244e 183566 24497c 3f6a98', '9cc8de c6dfe0 f4ebd2 fbf0d6 fcdcc0 f6b9a0'], SEA = ['1f4680 1a3d76 143364 0f2a56 0b1d42', 'bcdcdf a6d0da 8ac0d4 97c9d6 d6e8e2'];

// Both parts hang on their edge of the window, drawn for 2560 by 1300
function left() { g.setTransform(dpr*s, 0, 0, dpr*s, w > 1900 ? 0 : -70*dpr, (h - 1300*s)*dpr); }
function right() { g.setTransform(dpr*s, 0, 0, dpr*s, (w - 2560*s)*dpr, (h - 1300*s)*dpr); }

function whole() { g.setTransform(dpr, 0, 0, dpr, 0, 0); }

// A soft curve through the points x, y, x, y...
function trace(p, closed) {
	const n = p.length/2, at = (i, k) => p[((i + n) % n)*2 + k];
	g.beginPath();
	g.moveTo(p[0], p[1]);
	for (let i = 0; i < n - (closed ? 0 : 1); i++) {
		const q = (j) => closed ? j : clamp(j, 0, n - 1), a = q(i - 1), b = i, d = q(i + 1), e = q(i + 2);
		g.bezierCurveTo(at(b, 0) + (at(d, 0) - at(a, 0))/6, at(b, 1) + (at(d, 1) - at(a, 1))/6, at(d, 0) - (at(e, 0) - at(b, 0))/6, at(d, 1) - (at(e, 1) - at(b, 1))/6, at(d, 0), at(d, 1));
	}
}
// A closed shape, its color a little beside its line
function shape(p, color, wide) {
	trace(p, true); g.save(); g.translate(OFFSET*.7, -OFFSET*.5); fill(color); g.restore();
	if (wide) { trace(p, true); line(ink, wide*LINE); }
}
function clipTo(p) { g.save(); trace(p, true); g.clip(); }
function ring(x, y, r) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU, true); }
function dot(x, y, size, color) { g.beginPath(); g.arc(x, y, size, 0, 7); fill(color); }
// A gradient with its colors: place, color...
function stops(f, ...list) { for (let i = 0; i < list.length; i += 2) f.addColorStop(list[i], list[i + 1]); return f; }
function fill(color) { g.fillStyle = color; g.fill(); }
function line(color, wide) { g.strokeStyle = color; g.lineWidth = wide; g.stroke(); }
// A brush line: thin, thick, thin
function brush(x0, y0, x1, y1, bend, wide, color) {
	const a = atan2(y1 - y0, x1 - x0), nx = -sin(a), ny = cos(a), mx = (x0 + x1)/2 + nx*bend, my = (y0 + y1)/2 + ny*bend, t = wide*LINE;
	g.fillStyle = color;
	g.beginPath();
	g.moveTo(x0, y0);
	g.quadraticCurveTo(mx + nx*t, my + ny*t, x1, y1);
	g.quadraticCurveTo(mx - nx*t, my - ny*t, x0, y0);
	g.fill();
}

/* The still part: sky, sun or moon, mountain, rock and pine */
function paintBack() {
	back = new OffscreenCanvas(max(1, round(w*dpr)), max(1, round(h*dpr)));
	g = back.getContext('2d');
	const sea = h - 400*s;
	g.lineJoin = g.lineCap = 'round';
	g.scale(dpr, dpr);
	let f = g.createLinearGradient(0, 0, 0, sea);
	[0,.16,.42,.62,.84,1].forEach((t, i) => f.addColorStop(t, C.sky[i]));
	g.fillStyle = f;
	g.fillRect(0, 0, w, h);

	veil(.8, 0);
	paintFar();

	// Sun or moon, and the light around it
	right();
	f = stops(g.createRadialGradient(2080, 290, 150, 2080, 290, 620), 0, css(C.halo, dark ? .75 : .9), .45, css(C.halo, dark ? .26 : .45), 1, css(C.halo, 0));
	g.fillStyle = f;
	g.fillRect(1400, -400, 1300, 1300);
	f = stops(g.createLinearGradient(0, 110, 0, 470), 0, C.orb, 1, C.orb2);
	dot(2080, 290, 178, f);

	left();
	paintShore();
}

// Behind the text the picture moves toward the page
function veil(a, x) { g.globalAlpha = a; g.drawImage(wash, x, 0, w, h); g.globalAlpha = 1; }

function paintFar() {
	let f;
	right();
	// Long clouds with round ends
	const cloud = (x, y, wide, t, a) => {
		const q = stops(g.createLinearGradient(x, 0, x + wide, 0), 0, css(C.cloud, 0), .35, css(C.cloud, a), .65, css(C.cloud, a), 1, css(C.cloud, a*.5));
		g.fillStyle = q;
		g.beginPath();
		for (let i = 0; i < 3; i++) g.roundRect(x + wide * [0, .2, .34][i], y + i*t*.98, wide * [.8, .8, .5][i], t, t/2);
		g.fill();
	};
	cloud(2260, 130, 420, 20, .7);
	left();
	cloud(400, 150, 430, 22, .8);

	// The mountain
	const hill = [70,905,290,840,440,725,556,580,612,500,640,486,672,489,700,508,766,612,880,745,1040,845,1290,905];
	f = stops(g.createLinearGradient(0, 490, 0, 905), 0, C.hill, .55, C.hill, 1, C.hill2);
	trace(hill); g.closePath(); fill(f);
	g.save();
	g.clip();
	const cap = [526,458,538,648,562,613,574,678,594,626,610,700,630,634,648,728,670,638,690,693,708,630,732,682,748,622,788,658,766,458];
	const snow = (ox, color) => { g.beginPath(); for (let i = 0; i < cap.length; i += 2) g.lineTo(cap[i] + ox, cap[i + 1]); fill(color); };
	snow(0, C.snow2);
	snow(dark ? 14 : -14, C.snow);
	for (let i = 0; i < 26; i++) { const x = 300 + i*27 + hash(i, 3)*20, y = 760 + hash(i, 4)*80 + abs(x - 656)*.1; brush(x, y, x + (x - 656)*.16, y + 50, 0, 1.6, css(ink, .35)); }
	trace(hill); line(ink, 7*LINE);
	whole();
	veil(.85, w > 1900 ? 200*s : 0);
	g.restore();
}

function pad(x, y, r, k) {  // one cushion of needles
	const p = [], n = 9;
	for (let i = 0; i <= n; i++) { const a = PI + PI*i/n, q = r*(1 + .12*sin(i*2.3 + k)); p.push(x + cos(a)*q, y + sin(a)*q*.46); if (i < n) { const m = a + PI/n/2; p.push(x + cos(m)*q*1.12, y + sin(m)*q*.56); } }
	p.push(x + r*.5, y + r*.16, x, y + r*.1, x - r*.55, y + r*.17);
	shape(p, C.pine, 3.4);
	clipTo(p);
	const f = stops(g.createLinearGradient(0, y - r*.55, 0, y), 0, css(C.pine2, 1), 1, css(C.pine2, 0));
	g.fillStyle = f;
	g.fillRect(x - r*1.3, y - r, r*2.6, r*1.3);
	g.restore();
	for (let row = 0; row < 2; row++) for (let i = 0; i < 6 - row; i++) {  // fans of needles
		const fx = x + (i - 2.5 + row*.5)*r*.31, fy = y - r*(row ? .22 : .02) - r*.12*(1 - abs(i - 2.5)/3);
		for (let j = -3; j <= 3; j++) { const a = -PI/2 + j*.36; brush(fx, fy, fx + cos(a)*r*.2, fy + sin(a)*r*.2, 0, 1.1, C.needle); }
	}
}

function paintShore() {
	// The rock, in three tones of cut planes
	const rock = [-40,560,40,540,90,552,128,520,190,530,236,572,262,640,300,668,318,760,366,820,392,930,440,1000,460,1330,-40,1330];
	const cut = (p, color) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); if (color) fill(color); };
	g.save(); g.translate(OFFSET, -OFFSET); cut(rock, C.rock); g.restore();
	g.save();
	cut(rock); g.clip();
	cut([-40,620,60,600,84,700,40,800,90,900,40,1330,-40,1330], C.rock2);
	cut([150,590,210,640,190,740,240,800,220,930,280,1010,250,1330,130,1330,170,1000,110,900,160,780,120,690], C.rock2);
	cut([40,545,128,524,196,536,226,580,170,566,100,590], C.rock3);
	cut([262,650,300,676,312,760,280,740], C.rock3);
	for (let i = 0; i < 46; i++) { const x = hash(i, 21)*420, y = 580 + hash(i, 22)*560, l = 30 + hash(i, 23)*70; brush(x, y, x + l*.35, y + l, 5, 2.6, css(ink, .8)); }
	g.restore();
	cut(rock); line(ink, 4.5*LINE);

	// The pine leans out over the water
	const trunk = [84,560,128,500,122,440,160,384,226,350,262,300,330,262,420,250,424,262,344,290,292,330,268,384,200,420,176,466,186,520,172,566];
	const limb = (p, k) => { g.lineCap = 'round'; for (let q = 0; q < 2; q++) { trace(p); line(q ? C.bark : ink, q ? k : k + 7*LINE); } };
	limb([250,350,320,372,400,366,480,392], 11);
	limb([190,400,250,440,330,452], 10);
	limb([170,390,140,330,150,290], 10);
	limb([300,290,300,230,340,190], 9);
	shape(trunk, C.bark, 4);
	clipTo(trunk);
	trace([112,560,146,500,140,446,176,396,240,364,280,308,400,254]); line(C.bark2, 11);
	for (let i = 0; i < 22; i++) { const t = i/22, x = 120 + t*260, y = 540 - 300*sqrt(t); brush(x - 16, y, x + 14, y + 8, 7, 1.8, ink); }
	g.restore();
	[[345, 196, 74, 1], [152, 292, 76, 2], [440, 262, 92, 3], [262, 266, 62, 4], [486, 398, 86, 5], [372, 376, 70, 6], [336, 462, 80, 7]].forEach((p) => pad(...p));
}

/* Small things that are stamped: boats, sails, a fish */
function stamp(W, H, draw) {
	const o = new OffscreenCanvas(ceil(W*S), ceil(H*S));
	g = o.getContext('2d');
	g.scale(S, S); g.lineJoin = g.lineCap = 'round';
	draw();
	return o;
}
function paintStamps() {
	const c0 = FOLLOW_THEME && theme && theme.colors, lamp = dark ? (c0 ? c0.accent : COLOR_LAMP) : '#f2c26a', red = c0 && dark ? c0.accent2 : COLOR_FISH;
	boat = stamp(300, 150, () => {
		// Three rowers in straw hats
		for (let i = 0; i < 3; i++) {
			const x = 104 + i*42;
			shape([x - 15, 112, x - 12, 84, x + 2, 74, x + 15, 86, x + 19, 112], i === 1 ? red : C.coat, 2.6);
			shape([x - 15, 78, x + 3, 60, x + 21, 79, x + 3, 82], C.hat, 2.4);
			brush(x + 10, 92, x - 26, 136, 0, 2.4, ink);
		}
		// The hull with its tall prow
		const hull = [6,62,30,92,80,106,160,110,226,104,262,86,292,42,286,84,262,118,220,134,130,138,66,130,26,104];
		shape(hull, C.wood, 3.6);
		clipTo(hull);
		trace([0,84,40,114,130,128,230,122,300,70]); g.lineTo(300, 150); g.lineTo(0, 150); fill(C.wood2);
		g.restore();
		trace([22,92,70,115,150,120,226,114,276,84]); line(ink, 2*LINE);
		// The lantern on its pole
		trace([250,104,254,50,244,24,228,20]); g.lineWidth = 3*LINE; g.stroke();
		shape([228,24,240,32,241,50,228,58,215,50,216,32], lamp, 2.4);
		for (let k = 34; k < 54; k += 7) brush(216, k, 240, k, 2, .9, ink);
	});
	sail = stamp(70, 90, () => {
		shape([16,8,50,8,54,36,48,64,18,64,12,36], C.sail, 2.2);
		shape([4,66,34,72,66,64,58,80,34,84,12,80], C.wood2, 2.2);
	});
	fish = stamp(190, 110, () => {
		shape([46,54,12,22,26,54,8,88], red, 3);
		shape([74,36,96,10,132,16,142,34], red, 2.6);
		const body = [34,54,70,32,116,24,158,38,180,58,156,76,112,84,68,74];
		shape(body, red, 3.4);
		clipTo(body);
		trace([30,64,80,64,130,66,190,62]); g.lineTo(190, 100); g.lineTo(30, 100); fill(C.foam);
		g.strokeStyle = css(ink, .75); g.lineWidth = 1.5;
		for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(62 + i*12 + (j & 1)*6, 40 + j*10, 6.5, -1.3, 1.3); g.stroke(); }
		g.restore();
		g.beginPath(); g.arc(140, 55, 20, -1.1, 1.2); line(ink, 2.4);
		dot(160, 49, 6, C.foam); g.stroke();
		dot(161, 49, 2.6, ink);
		shape([112,70,98,94,84,92,96,70], red, 2.4);
	});
	// A plover, in six positions of its wings
	for (let i = 0; i < 6; i++) plovers[i] = stamp(100, 120, () => {
		const up = 1 - i*.34, y = (v) => 60 - v*up;
		shape([57, 55, 66, y(26), 60, y(50), 52, y(30), 42, 57], C.shade, 2.4);
		shape([84,57,76,50,66,48,52,54,30,57,4,52,14,59,4,64,32,66,54,68,70,62], C.foam, 2.4);
		shape([77,51,66,48,52,54,30,57,12,56,34,61,56,60,68,55], C.mid);
		shape([58, 58, 54, y(28), 30, y(54), 35, y(24), 36, 61], C.foam, 2.4);
		shape([52, y(26), 31, y(52), 42, y(26)], C.mid);
		dot(74, 54, 1.9, ink);
	});
	glow = stamp(200, 200, () => {
		const f = stops(g.createRadialGradient(100, 100, 0, 100, 100, 100), 0, css(lamp, .85), .25, css(lamp, .36), .6, css(lamp, .09), 1, css(lamp, 0));
		g.fillStyle = f; g.fillRect(0, 0, 200, 200);
	});
}

// The wood of the block and the fibers of the paper
function paintGrain() {
	const W = max(1, ceil(w/1.5)), H = max(1, ceil(h/1.5));
	grain = new OffscreenCanvas(W, H);
	g = grain.getContext('2d');
	const img = g.createImageData(W, H), d = img.data, tone = dark ? [150, 190, 225] : [255, 246, 222];
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const i = (y*W + x)*4, bow = field(x/170, y/90, 5)*26, v = y + bow;
		let a = max(0, noise(v*.62, 11) - .5)*.34*(.4 + noise(x/60 + floor(v*.62)*7, 12)) + max(0, hash(x, y) - .72)*.34;
		a *= GRAIN*(dark ? .42 : .9);
		d[i] = tone[0]; d[i + 1] = tone[1]; d[i + 2] = tone[2]; d[i + 3] = min(150, a*255);
	}
	g.putImageData(img, 0, 0);
	g.lineWidth = .7;
	for (let i = 0; i < W*H/3000; i++) {
		const x = hash(i, 31)*W, y = hash(i, 32)*H, a = hash(i, 33)*6.3, l = 3 + hash(i, 34)*7;
		g.strokeStyle = dark ? 'rgba(170,200,230,.07)' : i % 3 ? 'rgba(255,252,240,.35)' : 'rgba(150,112,70,.16)';
		g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a)*l, y + sin(a)*l, x + cos(a + .6)*l*1.6, y + sin(a + .6)*l*1.6); g.stroke();
	}
}

// 0 behind the text, 1 well beside it, also when an open sidebar moves the text
const side = (x) => w < 1100 ? 0 : smooth(-60, max(130, (w/2 - 464)*.56), abs(x - w/2) - (x > w/2 ? 530 : w < 1900 ? 570 : 464));

function build() {
	if (!ctx || !w || !h) return;
	C = {};
	NAMES.forEach((n, i) => C[n] = (dark ? DARK : LIGHT)[i]);
	C.sky = list(SKY[dark ? 0 : 1]);
	C.far = list(SEA[dark ? 0 : 1]);
	C.stripes = [C.deep, C.mid, C.pale, C.foam];
	ink = C.key;
	s = min(h/1300, max((w/2 - 420)/760, .62*min(1, w/900) + .02))*WAVE_SIZE;
	S = s*dpr;
	const W = ceil(w/10), H = ceil(h/10), tone = rgb(C.calm);
	wash = new OffscreenCanvas(W, H);
	g = wash.getContext('2d');
	const img = g.createImageData(W, H);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const i = (y*W + x)*4;
		for (let k = 0; k < 3; k++) img.data[i + k] = tone[k];
		img.data[i + 3] = (dark ? 255 : 130 + 125*smooth(0, .3, y/H))*(1 - side(x*10 + (field(x/50, y/1.7, 55) + field(x/30, y/9, 56) - 1)*190));
	}
	g.putImageData(img, 0, 0);
	hollow = stops(ctx.createLinearGradient(1900, 560, 2300, 900), 0, css(ink, dark ? .75 : .5), 1, css(ink, 0));
	paintBack();
	paintStamps();
	paintGrain();
}

/* The great wave: a family of curves from the trough to the lip */
const FACE = [1420,1340,1740,1262,1990,1150,2130,1000,2180,830,2140,670,2052,566,1944,530,1856,590];
const LOW = [3420,1340,3160,1220,2920,1040,2700,780,2500,520,2290,365,2100,352,1940,430,1856,590];
const BACK = [2720,1340,2760,1060,2720,800,2620,580,2470,420,2290,350,2100,352,1940,430,1856,590];
const fp = row(18), bp = row(18), [FX, FY, BX, BY, GAP] = [1,2,3,4,5].map(() => row(N + 1));
const STRIPES = [0,1,2,1,0,2,1,3], WIDTHS = [1.5,.8,.5,.6,1.2,.35,.9,.3], TOTAL = 6.15;

function spline(p, X, Y) {
	for (let i = 0; i <= N; i++) {
		const t = i/N*8, a = min(7, floor(t)), f = t - a;
		for (let k = 0; k < 2; k++) {
			const q = p[a*2 + k], v = p[a*2 + 2 + k], m = (v - p[max(0, a - 1)*2 + k])/2, n = (p[min(8, a + 2)*2 + k] - q)/2;
			(k ? Y : X)[i] = q + f*(m + f*(3*(v - q) - 2*m - n + f*(2*(q - v) + m + n)));
		}
	}
}
const px = (i, k) => FX[i] + (BX[i] - FX[i])*k, py = (i, k) => FY[i] + (BY[i] - FY[i])*k;
// The area between two curves of the family
function strip(a, more, b, more2) {
	edge(a, more, 0, 1);
	edge(b, more2, N, -1);
	g.closePath();
}
function edge(k, more, from, by) {
	let lx = 0, ly = 0;
	for (let n = 0, i = from; n <= N; n++, i += by) {
		const q = k + more*sin(PI*i/N)/GAP[i], x = px(i, q), y = py(i, q);
		if (n) g.quadraticCurveTo(lx, ly, (lx + x)/2, (ly + y)/2); else if (by > 0) g.moveTo(x, y); else g.lineTo(x, y);
		lx = x; ly = y;
	}
	g.lineTo(lx, ly);
}

function band(a, more, b, more2, color) { g.beginPath(); strip(a, more, b, more2); fill(color); }

// One hooked finger of foam, added to the path
function finger(x, y, a, len, wide, curl) {
	const st = 5, far = len/st;
	let lx = x - sin(a)*wide, ly = y + cos(a)*wide, cx = x, cy = y, q = a;
	g.moveTo(lx, ly);
	const e = finger.e;
	for (let i = 1; i <= st; i++) {
		q += curl/st*(.5 + i*.2);
		cx += cos(q)*far; cy += sin(q)*far;
		const k = wide*sqrt(1 - i/st)*(1 - .15*i/st);
		e[i*2] = cx + sin(q)*k; e[i*2 + 1] = cy - cos(q)*k;
		g.quadraticCurveTo(lx + cos(q)*far*.5, ly + sin(q)*far*.5, cx - sin(q)*k, cy + cos(q)*k);
		lx = cx - sin(q)*k; ly = cy + cos(q)*k;
	}
	for (let i = st - 1; i > 0; i--) g.lineTo(e[i*2], e[i*2 + 1]);
	g.lineTo(x + sin(a)*wide, y - cos(a)*wide);
	g.closePath();
}
finger.e = row(16);

// A claw: a long finger with smaller ones on it
function claw(x, y, a, len, curl, i) {
	const wide = len*.15;
	finger(x, y, a, len, wide, curl);
	for (let j = 0; j < 3; j++) {
		const k = .22 + j*.2, q = a + curl*k*.45, sideways = j & 1 ? -1 : 1;
		finger(x + cos(q)*len*k, y + sin(q)*len*k, q - sideways*.75, len*(.5 - j*.09), wide*.62, curl*(.9 + .3*hash(i, j))*(sideways > 0 ? 1 : .5));
	}
}

const step = (t) => min(N - 1, floor(t*N)), way = (X, Y, i) => atan2(Y[i + 1] - Y[i], X[i + 1] - X[i]);
// How deep the foam reaches into the wave at t
const foamK = (t) => 1 - .5*smooth(.24, .8, t) - .5*smooth(.86, 1, t);
const root = (t, n) => 1 - (1 - foamK(t))*(.3 + .3*(n & 1));
function foamPath(u, seed) {
	// The white mass along the crest
	g.moveTo(BX[9], BY[9]);
	for (let i = 9; i <= N; i++) g.lineTo(BX[i], BY[i]);
	for (let i = N; i >= 9; i--) g.lineTo(px(i, foamK(i/N)), py(i, foamK(i/N)));
	g.closePath();
	for (let i = 13; i <= N; i++) {
		const t = i/N, q = foamK(t), r = (9 + 20*smooth(.35, .8, t))*(.75 + .5*hash(i, seed)), x = px(i, q), y = py(i, q);
		ring(x, y, r);
		ring(BX[i], BY[i], r*.8);
	}
	// Claws along the crest, and from under the lip
	for (let n = 0; n < 12; n++) {
		const t = .5 + .5*n/11, i = step(t);
		claw(BX[i], BY[i], way(BX, BY, i) + 1.15 - .75*t, (70 + 84*smooth(.5, .9, t))*(.8 + .4*hash(n, seed + 1))*(1 + .3*u), -1.9 - .5*u + .12*sin(time*.9 + n*1.7), n + seed);
	}
	for (let n = 0; n < 7; n++) {
		const t = .6 + .06*n, i = step(t), q = foamK(t);
		claw(px(i, q), py(i, q), way(FX, FY, i) - .9 + .55*t, (62 + 54*hash(n, seed + 2))*(1 + .2*u), -1.1 - .25*sin(time*.7 + n*2.1), n + seed + 40);
	}
}

function greatWave(u, seed, phase, shore) {
	const jolt = reduced ? 0 : BREATH*1.1;
	for (let i = 0; i < 18; i += 2) for (let k = 0; k < 2; k++) {
		const from = k ? shore : FACE, to = k ? bp : fp, up = (1340 - from[i + 1])/1000, lip = (i/16)**3;
		to[i] = from[i] - u*(50*up*up + 16*lip) + jolt*(hash(tick, i + k*40) - .5);
		to[i + 1] = from[i + 1] - u*(110*up - 96*lip) + jolt*(hash(tick, i + 20 + k*40) - .5);
	}
	spline(fp, FX, FY);
	spline(bp, BX, BY);
	for (let i = 0; i <= N; i++) GAP[i] = max(14, hypot(BX[i] - FX[i], BY[i] - FY[i]));

	band(0, 0, 1, 0, C.mid);
	// The stripes are drawn up the face by the water
	g.save();
	g.translate(OFFSET, -OFFSET);
	const go = (phase % TOTAL + TOTAL) % TOTAL;
	for (let pass = 0; pass < 2; pass++) {
		let at = go - TOTAL;
		for (let r = 0; r < 2; r++) for (let j = 0; j < STRIPES.length; j++) {
			const a = clamp(at/TOTAL, 0, 1), b = clamp((at + WIDTHS[j])/TOTAL, 0, 1);
			at += WIDTHS[j];
			if (b <= a) continue;
			if (!pass) band(a, 0, b, 0, C.stripes[STRIPES[j]]);
			else { band(a, 0, a, 7*LINE, ink); if (!STRIPES[j]) { g.beginPath(); for (let q = 1; q < 4; q++) { const m = a + (b - a)*q/4; strip(m, 0, m, 2.6); } fill(C.mid); } }
		}
		if (!pass) { band(0, 0, .5, 0, hollow); g.restore(); }
	}
	band(0, -3*LINE, 0, 6*LINE, ink);
	band(1, -6*LINE, 1, 3*LINE, ink);

	g.beginPath();
	foamPath(u, seed);
	line(ink, 7*LINE);
	fill(C.foam);
	// Pale blue inside the foam, and a row of claws over it
	g.beginPath();
	for (let n = 0; n < 17; n++) {
		const t = .5 + .48*n/16, i = step(t), q = (1 + foamK(t))/2 - .1, a = way(BX, BY, i);
		finger(px(i, q), py(i, q), a + .2, 34 + 40*t*(.6 + hash(n, seed + 7)), 4 + 7*t, -1.5);
	}
	fill(C.shade);
	g.beginPath();
	for (let n = 0; n < 12; n++) {
		const t = .44 + .5*n/11, i = step(t), q = root(t, n), a = way(BX, BY, i);
		claw(px(i, q), py(i, q), a - .15, (34 + 62*t)*(.8 + .4*hash(n, seed + 5)), -1.9 + .1*sin(time*.8 + n), n + seed + 70);
	}
	line(ink, 4*LINE); fill(C.foam);
	g.beginPath();
	for (let n = 0; n < 12; n++) { const t = .44 + .5*n/11, i = step(t), q = root(t, n), x = px(i, q), y = py(i, q), r = 12 + 14*t; ring(x, y, r); }
	g.fill();
}

// A smaller wave with its zero at x; turned around when k is negative
function waveAt(k, x, y, u, seed, beat, shore) {
	const q = k*s*dpr, a = abs(q);
	g.setTransform(q, 0, 0, a, (k < 0 ? x*s - (w > 1900 ? 0 : 70) : w - (2560 - x)*s)*dpr, (h - (1300 - y)*s)*dpr - 1300*a);
	greatWave(u, seed, -time*.09 - beat, shore);
}

/* The open sea */
function swellY(x, y0, amp, long, t, k) {
	const a = x/long + t, q = sin(a + .55*sin(a + .6));
	return y0 - amp*(q*.75 + .35*sin(a*.43 + k));
}
function seaLayer(i, y0, amp, long, t) {
	g.beginPath();
	for (let x = -20; x <= w + 20; x += 14) g.lineTo(x, swellY(x, y0, amp, long, t, i));
	g.lineTo(w + 20, h + 9); g.lineTo(-20, h + 9); g.closePath();
	fill(C.far[i]);
	line(ink, (1.4 + i*.5)*LINE*min(1, s*1.2));
	if (i > 3 && w < 1900) return;  // text lies there
	// Lines that follow the swell, thinner with depth
	g.beginPath();
	for (let j = 1; j < 3; j++) for (let x = -20 - j*70; x < w; x += long*3.3) {
		for (let k = 0; k < 9; k++) { const X = x + k*long*.2, y = swellY(X, y0, amp*(1 - j*.22), long, t, i) + j*(8 + i*5)*s; if (k) g.lineTo(X, y); else g.moveTo(X, y); }
	}
	g.lineWidth = (1 + i*.35)*LINE*s; g.stroke();
}

function drawSail(x, y, size, t) {
	g.save(); g.translate(x, y + 2*sin(t)); g.rotate(.04*sin(t + 1)); g.scale(size, size);
	g.drawImage(sail, -35, -45, 70, 90);
	g.restore();
}
function drawBoat(x, y, size, flip, t) {
	g.save(); g.translate(x, y + 9*sin(t + 1)); g.scale(flip*size, size); g.rotate(.07*sin(t) - .03);
	g.drawImage(boat, -150, -118, 300, 150);
	if (dark && LANTERNS > 0) {
		const a = LANTERNS*(.82 + .12*sin(time*2.3 + x) + .06*sin(time*5.1));
		g.globalCompositeOperation = 'lighter';
		g.globalAlpha = min(1, a); g.drawImage(glow, -42, -198, 240, 240);
		g.globalAlpha = min(1, a*.7); g.drawImage(glow, 34, 0, 88, 150);
		g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
	}
	g.restore();
}

function drawBirds() {
	const n = reduced ? min(BIRDS, 7) : BIRDS;
	for (let i = 0; i < n; i++) {
		const r1 = hash(i, 71), r2 = hash(i, 72), t = time*.5 + i*2.1;
		// At rest: a loose string across the moon, hanging in the wind
		const rx = 1830 + i*58 + r1*30 + 16*sin(t), ry = 250 - 150*sin(i/max(1, n - 1)*2.6) + r2*70 + 10*sin(t*1.3);
		const a = circle + i/n*TAU, lane = .86 + .28*r1;
		const cx = 2085 + cos(a)*315*lane, cy = 240 + sin(a)*120*lane + 8*sin(t*1.7);
		const k = smooth(i/n*.5, i/n*.5 + .5, think), x = rx + (cx - rx)*k, y = ry + (cy - ry)*k;
		const head = k > .5 ? atan2(cos(a)*120, -sin(a)*315) : PI + .3*sin(t);
		const near = 1 + (k > .5 ? .22*sin(a) : .2*(r2 - .5));
		const flap = round(2.5 + 2.5*sin(time*(5 + 3*think)*(.8 + r1*.4) + i*1.9));
		g.save(); g.translate(x, y); g.scale(cos(head) < 0 ? -near : near, near); g.rotate(.35*sin(head));
		g.drawImage(plovers[flap], -50, -60, 100, 120);
		g.restore();
	}
}

function throwSpray() {
	for (let i = 0; i < DROPS; i++) if (da[i] < 0) {
		const j = N - 1 - floor(random()*12);
		dx[i] = BX[j] - 30; dy[i] = BY[j];
		vx[i] = 30 - random()*130; vy[i] = -70 - random()*190;
		dr[i] = 3 + random()*7; da[i] = 0;
		return;
	}
}
function drawSpray(dt) {
	g.beginPath();
	for (let n = w > 1900 ? 0 : 16; n < 16; n++) {  // a few drops always hang before the lip
		const a = n*2.4, q = 50 + 120*hash(n, 81), x = FX[N] + 10 + cos(a)*q*.8, y = FY[N] + 20 + sin(a)*q*.8 + 6*sin(time*.8 + n), r = 3 + 5*hash(n, 82);
		ring(x, y, r);
	}
	for (let i = 0; i < DROPS; i++) {
		if (da[i] < 0) continue;
		da[i] += dt/1.9;
		if (da[i] >= 1) { da[i] = -1; continue; }
		vy[i] += 170*dt; dx[i] += vx[i]*dt; dy[i] += vy[i]*dt;
		const r = dr[i]*(1 - da[i]*da[i])*smooth(1750, 1850, dx[i]);  // none over the text
		ring(dx[i], dy[i], r);
	}
	line(ink, 4*LINE);
	fill(C.foam);
}

function drawFish(dt) {
	if (leap < 0) return;
	leap += dt/1.9;
	if (leap >= 1) { leap = -1; return; }
	right();
	const turn = atan2(-1500*(1 - 2*leap), 270);
	g.translate(2010 - 270*leap, 1120 - 1500*leap*(1 - leap)); g.scale(-.9, .9); g.rotate(turn);
	g.drawImage(fish, -95, -55, 190, 110);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!back || now - held < 1000/PICTURES - 4) return;
	held = now;
	const dt = last ? min((now - last)/1000, .15) : 0;
	last = now;
	const go = reduced ? .15 : SPEED;
	time = (time + dt*go) % 62831.853;
	tick = floor(time*8) % 5;
	think += ((state === 'idle' || state === 'writing' ? 0 : 1) - think)*min(1, dt*1.1);
	write += ((state === 'writing' && !reduced ? 1 : 0) - write)*min(1, dt*(state === 'writing' ? .7 : 1.5));
	fall = max(0, fall - dt/3.5);
	flow = (flow + dt*go*(.1 + .16*write)) % TOTAL;
	circle = (circle + dt*go*(.25 + .55*think)) % TAU;
	if (FISH_EVERY > 0 && !reduced && state === 'idle') { leapWait -= dt; if (leapWait < 0) { leap = 0; leapWait = FISH_EVERY*(.5 + random()); } }
	const u = (.16 + .12*sin(time*.42)) + write*SWELL*(.85 + .1*sin(time*1.1)) - .35*sin(PI*fall)*fall;

	g = ctx;
	whole();
	g.globalCompositeOperation = 'source-over';
	g.globalAlpha = 1;
	g.lineJoin = g.lineCap = 'round';
	g.drawImage(back, 0, 0, w, h);
	for (let i = 0; i < 4; i++) {
		seaLayer(i, h - [392, 340, 268, 176][i]*s, [3, 9, 17, 26][i]*s, [46, 84, 128, 176][i]*s, time * [.12, -.16, .2, -.24][i]);
		if (!i && w > 1900) { right(); drawSail(1990, 900, 1, time*.6); left(); drawSail(520, 896, .9, time*.5); whole(); }
	}
	g.globalAlpha = (CALM_CHAT ? TEXT_CALM : 0);
	const top = h - 393*s;
	g.drawImage(wash, 0, top/10, wash.width, (h - top)/10, 0, top, w, h - top);
	g.globalAlpha = 1;
	drawFish(dt);
	if (w > 1900) {  // else under the text
		left();
		drawBoat(w < 2200 ? 590 : 690, 1060, 1, 1, time*.7);
		right();
		drawBoat(w < 2200 ? 1950 : 1790, 1130, .9, -1, time*.6 + 2);
	}

	waveAt(-.6, 1554, 1300, .1 + .14*sin(time*.5 + 2) + write*.3, 5, 2, BACK);
	waveAt(-.17, 850 + 12*sin(time*.3), 1288, .5*sin(time*.6 + 4), 9, 4, LOW);
	right();
	drawBirds();
	greatWave(u, 0, -flow, BACK);
	if (write > .25 && SPRAY > 0) { puff += dt*20*SPRAY*write; while (puff > 1) { puff--; throwSpray(); } }
	drawSpray(dt);
	if (w > 1900) waveAt(.2, 1810 + 14*sin(time*.27), 1302, .5*sin(time*.55), 3, 1, LOW);

	whole();
	seaLayer(4, h - max(46*s, 50), 16*s, 150*s, time*.3);
	if (w < 1900) veil((CALM_CHAT ? TEXT_CALM : 0)*.85, 0);
	g.drawImage(grain, 0, 0, w, h);
}

function size() {
	canvas.width = max(1, round(w*dpr));
	canvas.height = max(1, round(h*dpr));
	build();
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
			requestAnimationFrame(frame);
			// and on to the size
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
			if (d.state === 'idle' && state !== 'idle' && d.ended === 'done' && !reduced) { fall = 1; leap = 0; }
			state = d.state;
			break;
	}
};
