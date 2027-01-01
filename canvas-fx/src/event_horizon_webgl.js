/**
 * Title: Event Horizon (WebGL)
 * Description: A black hole bends the light of its disk, with a ringed planet and a small ship; an engraved chart in Light. The disk speeds up while the AI thinks, a stream feeds it while it writes, and a ring of light runs outward when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const HOLE_SIZE    = 1;     // size of the black hole (0.5-1.5)
const TILT         = 9;     // how far above its disk we look from, in degrees (4-30)
const ROLL         = 13;    // how far the disk leans to one side, in degrees (-30-30)
const SPEED        = 1;     // how fast the disk turns (0-3)
const DISK_LIGHT   = 1;     // brightness of the disk (0.4-1.5)
const GLOW         = 1;     // soft light around the disk, in Dark only (0-2)
const STARS        = 1;     // amount of stars (0-1)
const NEBULA       = 1;     // strength of the gas between the stars, in Dark only (0-2)
const PLANET       = true;  // the ringed planet and its moon
const SHIP         = true;  // the little ship with lit windows
const STREAM       = 1;     // strength of the matter that streams in while the AI writes (0-1.5)
const FLARE_EVERY  = 45;    // average seconds between bright clumps that circle the hole; 0 for none (0-300)
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const SHARPNESS    = 1.5;   // sharpest pixel ratio drawn; lower is lighter work (0.5-2)
const MAX_FPS      = 40;    // pictures a second at most (15-60)
const FOLLOW_THEME = true;  // take the colors of the disk from the theme's accents
const COLOR_A      = '#ffbf66';  // the hot part of the disk
const COLOR_B      = '#f2622c';  // the cooler part
const COLOR_C      = '#56c3c6';  // the planet and the far gas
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

const { min, max, sin, cos, exp, sqrt, PI } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const T2 = 3553, FB = 36160, LW = 512, LH = 384, EDGE = 5.19615, FEED = 32;

const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

// Lengths are in masses of the hole; its shadow has a radius of 5.2
const COMMON = `#version 300 es
precision highp float;
#define S smoothstep
#define V vec3
uniform sampler2D u_noise, u_bands, u_bend, u_back, u_bloom, u_ship;
uniform vec2 u_size, u_hole, u_planet;
uniform vec4 u_pulse, u_spot, u_shipAt;
uniform vec3 u_a, u_b, u_c;
uniform float u_px, u_m, u_r, u_dark, u_time, u_turn, u_light;
uniform float u_feed[${FEED + 1}];
uniform int u_pass;
out vec4 o;
const float PI = 3.14159265, EDGE = ${EDGE.toFixed(5)}, RIN = 5.6, ROUT = 19.;
const float CI = ${sin(TILT * PI / 180).toFixed(5)}, SI = ${cos(TILT * PI / 180).toFixed(5)};
const mat2 LEAN = mat2(${[cos, (x) => -sin(x), sin, cos].map((f) => f(ROLL * PI / 180).toFixed(5)).join(',')});
float hash(vec2 p) { vec3 q = fract(V(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = p - i; return textureLod(u_noise, (i + f * f * (3. - 2. * f) + .5) / 256., 0.).r; }
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return v; }
// 1 beside the text, 0 behind it
float aside(float x) {
	float room = u_size.x * .5 - 594.;
	return u_size.x < 1100. ? 0. : S(-30., max(170., room * .5), abs(x - u_size.x * .5) - (x < u_size.x * .5 ? 500. : 594.));
}
vec3 over(vec3 c, vec3 ink, float a) { return mix(c, ink, clamp(a, 0., 1.)); }
// A line on every step of v, wide as a share of the step
float line(float v, float wide) { float f = fwidth(v), d = abs(fract(v) - .5); return S(f, -f, d - wide * .5) * S(.9, .35, f); }
float hair(float v) { float f = fwidth(v); return f > .4 ? 0. : S(1.2, .2, abs(fract(v) - .5) / max(f, 1e-5)); }
`;

// The still part: sky, stars, planet. Painted once
const BACK = COMMON + `
vec3 L = normalize(V(1., -.22, .3));
float ringAt(float r) {
	float d = S(1.28, 1.34, r) * S(2.3, 2.24, r);
	d *= .45 + .55 * noise(vec2(r * 26., 3.5)) + .25 * noise(vec2(r * 75., 9.5));
	d *= 1. - .93 * S(.035, .02, abs(r - 1.93));
	d *= mix(.45, 1., S(1.48, 1.54, r));
	return clamp(d, 0., 1.);
}
vec3 stars(vec2 q, vec3 c, float keep, out float tw) {
	tw = 0.;
	for (int k = 0; k < 3; k++) {
		float cell = k == 0 ? 34. : k == 1 ? 78. : 210.;
		vec2 g = q / cell, id = floor(g) + float(k) * 71.;
		vec2 at = .25 + .5 * vec2(hash(id + 3.1), hash(id + 8.7));
		float have = step(hash(id + 1.3), ${(STARS * 0.62).toFixed(3)});
		vec2 d = (fract(g) - at) * cell;
		float l = length(d), hue = hash(id + 5.9), size = (k == 0 ? .75 : k == 1 ? 1.15 : 1.7) * (.7 + .6 * hash(id + 2.2));
		if (u_dark > .5) {
			vec3 tint = hue < .3 ? V(1., .78, .55) : hue < .65 ? V(.72, .88, 1.) : V(1., .97, .92);
			float s = exp(-l * l / (size * size)) + (k == 2 ? .28 * exp(-l / 5.) + .5 * (exp(-abs(d.x) * 1.6 - abs(d.y) * .22) + exp(-abs(d.y) * 1.6 - abs(d.x) * .22)) : 0.);
			s *= have * (k == 0 ? .5 : k == 1 ? .85 : 1.) * keep;
			c += tint * s; tw = max(tw, s);
		} else {
			float s = k == 0 ? S(1., .2, l) * .5 : k == 1 ? S(1.7, 1., l) * .75
				: hue < .5 ? max(S(1., .3, abs(d.x)) * step(abs(d.y), 7.), S(1., .3, abs(d.y)) * step(abs(d.x), 7.)) : S(1., .2, abs(l - 5.)) + S(1.8, 1., l);
			c = over(c, hue < .25 ? u_b : u_c * .8, s * have * keep * .8);
		}
	}
	return c;
}
vec3 planet(vec2 px, vec3 c) {
	vec2 p = (px - u_planet) / u_r; p.y = -p.y;
	float t = -.38; p = mat2(cos(t), -sin(t), sin(t), cos(t)) * p;
	vec3 sun = L; sun.xy = mat2(cos(t), -sin(t), sin(t), cos(t)) * vec2(L.x, L.y);
	float e = .3, w = 1.5 / (u_r * u_px), l = length(p);
	vec3 axis = V(0., sqrt(1. - e * e), e);
	if (l > 2.5) return c;
	vec2 q = vec2(p.x, p.y / e); float rr = length(q), ring = ringAt(rr);
	vec3 at = V(p.x, p.y, -p.y / e * axis.y);
	float ahead = dot(at, sun), shade = ahead < 0. ? S(.93, 1.05, length(at - sun * ahead)) : 1.;
	float front = step(p.y, 0.), ball = S(w, -w, l - 1.);
	vec3 warm = mix(u_a, V(1.), .55);
	vec3 rc = u_dark > .5 ? mix(u_a, V(1., .86, .72), .5 + .3 * noise(vec2(rr * 9., 1.))) * mix(.06, .78 + .25 * S(-2., 2., p.x), shade) : mix(u_b, u_a, .5 + .5 * sin(rr * 9.));
	float ra = ring * (u_dark > .5 ? .9 : 1.);
	if (u_dark < .5) { float s = shade < .5 ? .85 : .32; ra = step(1.28, rr) * (1. - S(.04, .03, abs(rr - 1.93))) * S(2.3, 2.29, rr); rc = mix(V(1., .94, .80), mix(u_c, rc, shade), max(line(rr * 17., s), .12)); }
	if (front < .5) c = over(c, rc, ra);
	if (ball > 0.) {
		vec3 n = V(p, sqrt(max(0., 1. - l * l)));
		float lat = dot(n, axis), lon = atan(n.x, n.z * axis.y - n.y * e);
		float wob = (fbm(vec2(lon * 2.6 + 20., lat * 9.)) - .5);
		float y = lat * 1. + wob * .16 * (1. - lat * lat);
		float band = noise(vec2(y * 7. + 40., 2.5)) * .65 + noise(vec2(y * 21. + 9., 7.5)) * .35;
		float light = dot(n, sun), lit = S(-.12, .75, light);
		float k = -lat / dot(sun, axis); vec3 hit = n + sun * k;
		float veil = k > 0. ? 1. - .8 * ringAt(length(hit)) : 1.;
		if (u_dark > .5) {
			vec3 body = mix(u_c * V(.28, .5, .62), mix(u_c, V(.9, .93, 1.), .5), S(.25, .75, band));
			body = mix(body, mix(u_b, V(.75, .35, .4), .5), S(.55, .8, noise(vec2(y * 5. + 70., 4.))) * .75);
			vec3 s = body * warm * lit * veil * 1.15;
			s += body * V(.03, .07, .11) * (1. + 2.5 * pow(1. - n.z, 2.));
			s += mix(u_a, V(1.), .4) * pow(1. - n.z, 3.) * S(.1, .9, light) * .7;
			c = over(c, s, ball);
		} else {
			float dark = 1. - lit * mix(.25, 1., veil);
			vec3 wash = mix(mix(u_c, V(1.), .62), mix(u_a, V(1., .9, .7), .6), S(.3, .7, band));
			wash = mix(wash, mix(u_b, V(1.), .35), S(.6, .8, noise(vec2(y * 5. + 70., 4.))) * .85);
			vec3 s = mix(wash, mix(u_c, V(1.), .45), dark * .45);
			s = over(s, u_c * .75, line(y * 24., .08 + dark * .42) * .95);
			s = over(s, u_c * .5, S(.015 + w, .015, abs(l - .99)));
			c = over(c, s, ball);
		}
	}
	return front > .5 ? over(c, rc, ra) : c;
}
void main() {
	vec2 px = vec2(gl_FragCoord.x / u_px, u_size.y - gl_FragCoord.y / u_px), p = px - u_hole;
	float calm = aside(px.x), b = length(p) / u_m;
	// Where the light of this point comes from: the hole moves the sky outward
	vec2 q = p * (1. - 90. / max(b * b, 4.)) + u_hole;
	vec3 c; float tw = 0.;
	if (u_dark > .5) {
		vec2 s = q / 1300., d = vec2(s.x * .9 + s.y * .45, s.y * .9 - s.x * .45);
		float warp = fbm(d * 2.2 + 3.), way = exp(-pow((d.y - .02 + (warp - .5) * .5) * 2.4, 2.));
		float gas = S(.3, .78, fbm(d * vec2(2.4, 4.) + warp * 1.6 + 11.)), dust = S(.42, .66, fbm(d * vec2(3., 6.5) + warp * 2. + 31.));
		c = mix(V(.016, .030, .060), V(.022, .045, .078), px.y / u_size.y);
		float n = ${NEBULA.toFixed(2)} * mix(.4, 1., calm);
		c += n * gas * (way * .8 + .25) * mix(u_c * V(.16, .26, .36), V(.42, .10, .20), S(.38, .62, fbm(d * 1.7 + 50.)));
		c += n * way * gas * gas * V(.16, .11, .10);
		c *= 1. - .62 * dust * way * n;
		c = stars(q, c, mix(.4, 1., calm), tw);
	} else {
		float grain = fbm(px / 190.), fine = noise(px * .8);
		c = V(.992, .966, .906) - V(.02, .03, .05) * S(.3, .8, grain) - .012 * fine;
		float far = S(.2, 1., length((px / u_size - .5) * vec2(1.1, 1.)));
		c = mix(c, V(.965, .90, .775), far * .6 * calm);
		float keep = mix(.2, 1., calm);
		vec2 g = (q - u_hole) / 64.;
		c = over(c, u_c, max(hair(g.x), hair(g.y)) * .2 * keep);
		c = over(c, u_c, max(hair(g.x / 4. + .125), hair(g.y / 4. + .125)) * .3 * keep);
		c = stars(q, c, keep, tw);
	}
	${PLANET ? 'vec3 k = planet(px, c); if (k != c) tw = 0.; c = k;' : ''}
	o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., tw);
}`;

// The moving part: the disk with its bent light, the stream, the moon and the ship
const MAIN = COMMON + `
float band(float r, float turns, float a, float f, float n, float fw) {
	vec2 v = vec2(a * n / (2. * PI) + turns, r * f), i = floor(v), t = v - i;
	float s = textureLod(u_bands, (i + t * t * (3. - 2. * t) + .5) / vec2(8., 512.), 0.).r;
	return mix(.5, s, S(1., .35, fw * f));
}
// The bands of gas. Inner gas is faster, so two pictures take turns before they wind up
float gas(float r, float th, float fw) {
	float v = 0.;
	for (int k = 0; k < 2; k++) {
		float t = u_turn + float(k) * .5, p = fract(t), id = floor(t) * .37 + float(k) * 3.;
		float a = th + 66. * pow(r, -1.5) * (p - .5) + log(r) * 1.6;
		float s = .44 * band(r, id, a, 1.3, 8., fw) + .32 * band(r + 90., id, a, 3.7, 16., fw) + .24 * band(r + 40., id, a, 10.5, 24., fw);
		v += s * (1. - abs(2. * p - 1.));
	}
	return v;
}
vec3 heat(float t) {
	vec3 c = mix(u_b * V(.16, .05, .10), u_b * V(.72, .42, .5), S(0., .28, t));
	c = mix(c, u_b * 1.05, S(.2, .46, t));
	c = mix(c, u_a, S(.42, .74, t));
	return mix(c, V(1., .97, .90), S(.72, 1.15, t));
}
float bend(float b, float ph) {
	float x = b < EDGE ? -sqrt((EDGE - b) / EDGE) : sqrt((b - EDGE) / 55.);
	return b > 59. ? sin(min(ph, 3.3)) / b : textureLod(u_bend, vec2((.5 + .5 * x) * ${(1 - 1 / LW).toFixed(6)} + ${(0.5 / LW).toFixed(6)}, ph / (3. * PI)), 0.).r;
}
// The disk seen directly (0), or by light that went round the hole first (1, 2)
vec3 disk(vec3 c, vec2 p, float b, int order, float calm) {
	vec2 e = p / b;
	float ph = atan(CI, -SI * e.y) + float(order) * PI, u = bend(b, ph);
	float r = 1. / max(u, .004), fw = fwidth(r);
	if (u < .004 || u > .24) return c;
	float sp = sin(ph), cp = cos(ph);
	vec2 at = vec2(sp * e.x, cp * SI - sp * e.y * CI);
	float th = atan(at.y, at.x);
	if (order == 0 && r > ROUT * .75) {
		float a = th < -PI + .5 ? th + 2. * PI : th, s = (PI + .5 - a) / (PI + 1.1);
		if (u_dark < .5) {
			for (int k = 0; k < 3; k++) {
				float R = k == 0 ? 23. : k == 1 ? 31. : 46., near = abs(r - R), t = th / (2. * PI);
				float mark = k == 1 ? 0. : max(hair(t * 72.) * step(near, R * .005), hair(t * 12.) * step(near, R * .011));
				c = over(c, k == 1 ? u_b : u_c, max(S(1.2, .3, near / fw) * (k == 1 ? step(.4, fract(t * 90.)) : 1.), mark) * .6 * calm * S(EDGE, 7., b));
			}
		}
		float f = clamp(s, 0., 1.) * ${FEED}., i = floor(f), on = mix(u_feed[int(i)], u_feed[min(int(i) + 1, ${FEED})], f - i) * step(0., s) * step(s, 1.);
		if (on > .004) {
			float d = log(r / (16.5 * exp(.37 * (a + .6)))) + .07 * (noise(vec2(s * 9. - u_time * .25, 3.)) - .5), wide = mix(.12, .055, s);
			float fl = noise(vec2(d * 38., s * 13. - u_time * 1.3)) * .55 + noise(vec2(d * 110. + 30., s * 30. - u_time * 3.)) * .45;
			float body = exp(-d * d / (wide * wide)) * on, g = body * S(.3, .8, fl);
			float knot = S(.74, .95, noise(vec2(s * 52. - u_time * 4.4, d * 60. + 9.))) * body;
			if (u_dark > .5) c += (heat(.14 + .62 * g * mix(.55, 1., calm)) * (.14 * body + .95 * g) + u_a * knot * .8) * mix(.45, 1., calm);
			else { c = over(c, mix(u_a, V(1., .8, .4), .5), body * .35); c = over(c, mix(u_b, mix(u_a, V(1., .62, .1), .55), fl), max(line(d * 44., .15 + .6 * fl) * body, knot)); }
		}
	}
	if (r < RIN - 1.2 || r > ROUT * 1.2) return c;
	float n = gas(r, th, fw), rag = (n - .5) * 7.;
	float in0 = S(RIN - .9, RIN + .5, r + rag * .12), out0 = 1. - S(ROUT * .6, ROUT, r + rag);
	float g = sqrt(1. - 3. / r) / (1. + pow(r, -1.5) * b * e.x * SI);
	float fall = pow(RIN / r, .62), near = mix(1., g * g * 1.2, order == 0 && at.y > 0. ? .5 : .66);
	float da = th - u_spot.x; da -= 2. * PI * floor(da / (2. * PI) + .5);
	float spot = u_spot.z * exp(-pow((r - u_spot.y) / .9, 2.) - pow(da * (da > 0. ? 1.6 : 4.5), 2.));
	float pulse = u_pulse.y * exp(-pow((r - u_pulse.x) / 1.5, 2.));
	float v = S(.24, .76, n);
	if (u_dark > .5) {
		float t = (fall * near * (.42 + .86 * v) * u_light + spot * .7 + pulse * .5) * mix(.42, 1., calm);
		t = t < .8 ? t : .8 + .4 * (1. - exp(-(t - .8) * 2.));
		float a = in0 * out0 * clamp(.5 + .8 * v, 0., 1.);
		vec3 k = heat(t) * (.35 + t) * mix(V(1., .68, .45), V(1.), calm);
		return mix(c, k, a * (order == 0 ? .95 : .9));
	}
	float a = in0 * out0, tone = clamp(.12 + .78 * v + (1. - near) * .25 - .1, .08, .86);
	vec3 wash = mix(V(1., .80, .36), mix(u_b, V(1., .62, .42), .45), S(.95, .45, fall * (.65 + .35 * near)));
	wash = mix(wash, mix(u_c, V(.86, .84, .95), .6), S(10.5, 17., r + (1. - near) * 4.));
	c = mix(c, wash, a * (mix(.55 + .4 * v, .95, order == 0 ? S(7.5, 5., b) : 0.)));
	// Engraved lines along the orbits, as close together as the eye can still tell apart
	float f = log2(max(fw, 1e-4) * 5.2), lo = floor(f), m = f - lo, k1 = exp2(-lo), k2 = k1 * .5;
	float ink = mix(line(r * k1, tone * .8), line(r * k2, tone * .8), S(.25, .85, m));
	vec3 pen = mix(mix(u_b, u_a, .25 * v), u_c * .8, S(8., 14.5, r + (1. - near) * 5. - 1.5));
	c = over(c, pen, ink * a * .95);
	c = over(c, V(1., .86, .45), clamp(pulse + spot, 0., .85) * a);
	return over(c, u_b, line(r * k1, .5) * a * clamp(pulse + spot, 0., 1.) * .8);
}
void main() {
	vec2 px = vec2(gl_FragCoord.x / u_px, u_size.y - gl_FragCoord.y / u_px), p = (px - u_hole) / u_m;
	p.y = -p.y; p = LEAN * p;
	float b = max(length(p), .001), calm = aside(px.x), w = .75 / (u_m * u_px);
	// The hole itself stays whole, also where it comes close to the text
	if (u_size.x > 1099.) calm = max(calm, S(8., 5.5, b));
	vec4 back = u_pass == 1 ? vec4(0.) : textureLod(u_back, gl_FragCoord.xy / vec2(textureSize(u_back, 0)), 0.);
	vec3 c = back.rgb;
	if (u_dark > .5) c *= 1. + .35 * back.a * sin(u_time * 1.1 + px.x * .043 + px.y * .071);
	float hole = S(EDGE + w, EDGE - w, b);
	c = mix(c, u_dark > .5 ? V(0.) : u_c * V(.28, .24, .36), hole);
	if (b < 12.) { c = disk(c, p, b, 2, calm); c = disk(c, p, b, 1, calm); }
	// The thin ring of light that has circled the hole
	float side = .75 - .25 * p.x / b, thin = abs(b - EDGE - .07);
	if (u_dark > .5) c += mix(u_a, V(1., .97, .92), .6) * side * (S(.085 + w, .02, thin) * 1.1 + .42 * exp(-thin * 3.2) * (b < EDGE ? .35 : 1.)) * u_light;
	else { c = over(c, V(1., .93, .72), S(.17 + w, .17 - w, thin)); c = over(c, u_b, S(.045 + w, .045 - w, abs(thin - .17))); }
	c = disk(c, p, b, 0, calm);
	if (u_pass == 1) { o = vec4(sqrt(c * .5), 1.); return; }
	if (u_dark > .5) { vec3 g = texture(u_bloom, gl_FragCoord.xy / (u_size * u_px)).rgb; c += g * g * (b < EDGE ? .25 : 1.) * ${(GLOW * 2).toFixed(2)}; }
	${PLANET ? `{
		float a = u_time * .05 + .6, R = u_r * .13;
		vec2 m = vec2(cos(a) * 2.75, sin(a) * .62); m = mat2(cos(.38), sin(.38), -sin(.38), cos(.38)) * m;
		vec2 d = (px - u_planet - vec2(m.x, m.y) * u_r) / R; float l = length(d), z = sqrt(max(0., 1. - l * l)), aa = 1.3 / (R * u_px);
		if (l < 1.3 && (sin(a) > 0. || length(px - u_planet) > u_r)) {
			float lit = S(-.1, .8, dot(V(d, z), normalize(V(1., .2, .3)))), t = fbm(d * 2.5 + 7.);
			vec3 k = u_dark > .5 ? mix(u_a, V(.9, .86, .84), .6) * (.55 + .7 * t) * lit + V(.02, .04, .06) : over(over(V(.98, .92, .80), u_c, .25 * (1. - lit)), u_c * .6, max(line(d.y * R / 4.2, .1 + .75 * (1. - lit)), S(aa * 1.6, 0., abs(l - .97))));
			c = over(c, k, S(aa, -aa, l - 1.));
		}
	}` : ''}
	${SHIP ? `{
		vec2 s = (px - u_shipAt.xy) / u_shipAt.zw + .5;
		if (s.x > 0. && s.y > 0. && s.x < 1. && s.y < 1.) {
			vec4 k = texture(u_ship, s); c = c * (1. - k.a) + k.rgb;
			float blink = S(.93, 1., sin(u_time * 1.7)), d = length((s - vec2(.60, .125)) * u_shipAt.zw);
			c = over(c, u_dark > .5 ? V(1., .45, .4) : u_b, blink * exp(-d * d / 7.));
		}
	}` : ''}
	float q = (1. - calm) * ${(CALM_CHAT ? TEXT_CALM : 0).toFixed(2)};
	if (u_dark > .5) {
		float m = max(c.r, max(c.g, c.b)); if (m > 1.) c = min(c / pow(m, .4), 1.);
		float l = .5 * (max(c.r, max(c.g, c.b)) + min(c.r, min(c.g, c.b)));
		c *= mix(V(1.), 1. / (1. + l * V(2.9, 4.1, 4.6)), q);
	} else c = mix(c, V(.988, .962, .905), q * q * .8);
	o = vec4(c + (hash(gl_FragCoord.xy + 7.) - .5) / 255., 1.);
}`;

const BLUR = `#version 300 es
precision highp float; uniform sampler2D u_back; uniform vec2 u_size; out vec4 o;
void main() { vec2 s = vec2(textureSize(u_back, 0)); vec3 c = vec3(0.); float n = 0.;
	for (int i = -14; i <= 14; i++) { float w = exp(-float(i * i) / 60.); n += w; c += w * textureLod(u_back, (gl_FragCoord.xy + u_size * float(i)) / s, 0.).rgb; }
	o = vec4(c / n, 1.); }`;

let canvas, gl = null, progs = null, tex = {}, w = 0, h = 0, dpr = 1, px = 1, last = 0, time = 0, turn = 0;
let reduced = false, theme = null, dark = true, state = 'idle', rush = 1, inflow = 0, shift = 0, chars = 0;
let spotWait = 14, spotAge = -1, spotTurn = 0, pulseAt = -1;
const feed = new Float32Array(FEED + 1), hole = [0, 0, 1], planetAt = [0, 0, 1], shipAt = [0, 0, 1, 1];

const rgb = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16) || 0; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const colors = () => { const c = FOLLOW_THEME && theme && theme.colors; return [c ? c.accent : COLOR_A, c ? c.accent2 : COLOR_B, c ? c.accent3 : COLOR_C].map(rgb); };

// Laid out from the window alone, so the picture is the same on every page
function place() {
	const room = w / 2 - 594;
	if (w < 1100) { hole[0] = w * 0.8; hole[1] = h * 0.2; hole[2] = min(w * 0.2, h * 0.16); } else { hole[2] = min(h * 0.185, 130 + room * 0.2); hole[0] = w / 2 + 594 + max(room * 0.52, hole[2] * HOLE_SIZE); hole[1] = h * 0.43; }
	hole[2] *= HOLE_SIZE / EDGE;
	// In a narrow window everything is behind the text, so the small things stay away
	planetAt[2] = min(h * 0.125, 70 + max(room, 0) * 0.14);
	planetAt[0] = shipAt[0] = w < 1100 ? -9999 : max(room * 0.47, 90);
	planetAt[1] = h * 0.3;
	shipAt[2] = clamp(h * 0.24, 110, 330);
	shipAt[3] = shipAt[2] * 0.4;
}

// The ship, drawn once
function drawShip() {
	const c = new OffscreenCanvas(900, 360), g = c.getContext('2d'), [a, b, k] = colors();
	const s = (v, m, al = 1) => `rgba(${v.map((x) => Math.round(clamp(x * m, 0, 1) * 255)).join(',')},${al})`;
	const ink = s(k, 0.5), lit = dark ? s([1, 0.86, 0.68], 1) : '#fffaf0', mid = dark ? '#5d6a7e' : '#efe2c6', low = dark ? '#1b2638' : s(k, 1.25), glow = dark ? '#ffd98a' : s(b, 1);
	const box = (x, y, ww, hh, r) => {
		const f = g.createLinearGradient(0, y, 0, y + hh);
		f.addColorStop(0, mid); f.addColorStop(0.28, lit); f.addColorStop(0.5, mid); f.addColorStop(1, low);
		g.fillStyle = f; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill();
		if (!dark) { g.strokeStyle = ink; g.lineWidth = 4; g.stroke(); }
	};
	g.lineCap = 'round';
	const fire = g.createLinearGradient(0, 0, 190, 0);
	fire.addColorStop(0, s(k, 1, 0)); fire.addColorStop(1, s(dark ? [0.7, 1, 1] : b, 1, 0.9));
	g.fillStyle = fire;
	for (const y of [150, 210]) { g.beginPath(); g.moveTo(190, y - 13); g.quadraticCurveTo(90, y - 9, 10, y); g.quadraticCurveTo(90, y + 9, 190, y + 13); g.fill(); }
	// Radiators, engines and tanks
	g.strokeStyle = dark ? '#aab4c4' : ink; g.lineWidth = 6;
	g.beginPath(); g.moveTo(282, 90); g.lineTo(282, 270); g.stroke();
	box(240, 80, 84, 14, 3); box(240, 266, 84, 14, 3);
	for (const y of [150, 210]) { g.fillStyle = dark ? '#33415a' : mid; g.beginPath(); g.moveTo(186, y - 22); g.lineTo(226, y - 11); g.lineTo(226, y + 11); g.lineTo(186, y + 22); g.fill(); if (!dark) { g.strokeStyle = ink; g.lineWidth = 4; g.stroke(); } box(222, y - 21, 128, 42, 18); }
	g.strokeStyle = dark ? '#8794a8' : ink; g.lineWidth = 4;
	g.beginPath(); g.moveTo(340, 166); g.lineTo(700, 166); g.moveTo(340, 194); g.lineTo(700, 194);
	for (let x = 345; x < 690; x += 26) { g.moveTo(x, 166); g.lineTo(x + 13, 194); g.lineTo(x + 26, 166); }
	g.stroke();
	// The far half of the wheel, the spokes, the near half
	const wheel = (from, to, back) => {
		g.beginPath(); g.ellipse(500, 180, 52, 132, 0.1, from, to);
		if (!dark) { g.strokeStyle = ink; g.lineWidth = 32; g.stroke(); }
		g.strokeStyle = back ? low : mid; g.lineWidth = 24; g.stroke();
		if (!back) { g.beginPath(); g.ellipse(506, 180, 52, 132, 0.1, from, to); g.strokeStyle = lit; g.lineWidth = 6; g.stroke(); }
	};
	wheel(PI / 2, PI * 1.5, true);
	g.strokeStyle = dark ? '#6f7d93' : ink; g.lineWidth = 7;
	g.beginPath(); g.moveTo(486, 60); g.lineTo(514, 300); g.moveTo(449, 160); g.lineTo(551, 200); g.stroke();
	box(440, 150, 120, 60, 14);
	wheel(-PI / 2, PI / 2, false);
	g.fillStyle = glow;
	for (let t = -1.35; t < 1.4; t += 0.19) { const x = 52 * cos(t), y = 132 * sin(t); g.beginPath(); g.arc(497 + x * 0.995 - y * 0.1, 180 + y * 0.995 + x * 0.1, 4.6, 0, 7); g.fill(); }
	// The cabin with its windows, and the mast with a dish
	box(610, 146, 90, 68, 12); box(692, 132, 150, 96, 42);
	g.fillStyle = glow;
	for (let x = 712; x < 800; x += 19) for (const y of [158, 184]) g.fillRect(x, y, 11, 11);
	for (let x = 622; x < 690; x += 18) g.fillRect(x, 172, 10, 10);
	g.beginPath(); g.ellipse(822, 180, 9, 22, 0, 0, 7); g.fill();
	g.strokeStyle = dark ? '#aab4c4' : ink; g.lineWidth = 5;
	g.beginPath(); g.moveTo(640, 146); g.lineTo(640, 88); g.stroke();
	g.beginPath(); g.ellipse(652, 84, 14, 34, 0.5, PI / 2, PI * 1.5); g.closePath(); g.fillStyle = lit; g.fill(); g.stroke();
	return c;
}

function compile(src) {
	const p = gl.createProgram();
	for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, src]]) {
		const s = gl.createShader(type);
		gl.shaderSource(s, text); gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
		gl.attachShader(p, s);
	}
	gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
	const at = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
	for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); at[name] = gl.getUniformLocation(p, name); }
	return { p, at };
}

const UNIT = { noise: 0, bands: 1, bend: 2, back: 3, bloom: 4, ship: 5, tmp: 6 };
function texture(name, wrap, filter, fill) {
	if (tex[name]) gl.deleteTexture(tex[name]);
	gl.activeTexture(gl.TEXTURE0 + UNIT[name]);
	gl.bindTexture(T2, tex[name] = gl.createTexture());
	for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(T2, k, v);
	fill();
}

// For each ray and each angle it has swept round the hole, 1 / its distance to the hole
function bendTable() {
	const t = new Float32Array(LW * LH), sub = 6, d = 3 * PI / ((LH - 1) * sub);
	for (let i = 0; i < LW; i++) {
		const x = i / (LW - 1) * 2 - 1, b = max(0.02, x < 0 ? EDGE - x * x * EDGE : EDGE + x * x * 55);
		let u = 0, v = 1 / b;
		for (let j = 0; j < LH; j++) {
			t[j * LW + i] = clamp(u, -0.3, 1);
			for (let k = 0; k < sub && u < 1 && u > -0.3; k++) {
				const vm = v + d / 2 * (3 * u * u - u), um = u + d / 2 * v;
				u += d * vm; v += d * (3 * um * um - um);
			}
		}
	}
	return t;
}

function setup() {
	progs = null; tex = {};
	const p = { back: compile(BACK), main: compile(MAIN), blur: compile(BLUR) };
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
	gl.disable(gl.BLEND);
	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
	let seed = 4711;
	const bytes = (n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (seed = seed * 16807 % 2147483647) >> 8 & 255; return a; };
	const plain = (ww, hh) => gl.texImage2D(T2, 0, gl.R8, ww, hh, 0, gl.RED, gl.UNSIGNED_BYTE, bytes(ww * hh));
	texture('noise', gl.REPEAT, gl.LINEAR, () => plain(256, 256));
	texture('bands', gl.REPEAT, gl.LINEAR, () => plain(8, 512));
	texture('bend', gl.CLAMP_TO_EDGE, gl.LINEAR, () => gl.texImage2D(T2, 0, gl.R16F, LW, LH, 0, gl.RED, gl.FLOAT, bendTable()));
	p.fbo = gl.createFramebuffer();
	progs = p;
	size();
}

function use(p) {
	const u = p.at, [a, b, c] = colors();
	gl.useProgram(p.p);
	for (const n in UNIT) if (u['u_' + n]) gl.uniform1i(u['u_' + n], UNIT[n]);
	gl.uniform2f(u.u_size, w, h); gl.uniform2f(u.u_hole, hole[0], hole[1]); gl.uniform1f(u.u_m, hole[2]);
	gl.uniform2f(u.u_planet, planetAt[0], planetAt[1]); gl.uniform1f(u.u_r, planetAt[2]);
	gl.uniform3fv(u.u_a, a); gl.uniform3fv(u.u_b, b); gl.uniform3fv(u.u_c, c);
	gl.uniform1f(u.u_dark, dark ? 1 : 0); gl.uniform1f(u.u_px, px); gl.uniform1f(u.u_light, DISK_LIGHT); gl.uniform1i(u.u_pass, 0);
}

function into(name, ww, hh, draw) {
	texture(name, gl.CLAMP_TO_EDGE, gl.LINEAR, () => gl.texImage2D(T2, 0, gl.RGBA8, ww, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
	gl.bindFramebuffer(FB, progs.fbo);
	gl.framebufferTexture2D(FB, gl.COLOR_ATTACHMENT0, T2, tex[name], 0);
	gl.viewport(0, 0, ww, hh);
	draw();
	gl.drawArrays(gl.TRIANGLES, 0, 3);
	gl.bindFramebuffer(FB, null);
}

// What stays the same until the window or the colors change
function paint() {
	if (!progs || gl.isContextLost()) return;
	place();
	texture('ship', gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_LINEAR, () => {
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
		gl.texImage2D(T2, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawShip());
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		gl.generateMipmap(T2);
	});
	into('back', canvas.width, canvas.height, () => use(progs.back));
	const gw = max(1, Math.round(w / 8)), gh = max(1, Math.round(h / 8));
	const main = progs.main, blur = progs.blur, pass = (from, x, y) => () => { gl.useProgram(blur.p); gl.uniform1i(blur.at.u_back, UNIT[from]); gl.uniform2f(blur.at.u_size, x, y); };
	into('tmp', gw, gh, () => { use(main); gl.uniform1i(main.at.u_back, 0); gl.uniform1i(main.at.u_bloom, 0); gl.uniform1f(main.at.u_px, 1 / 8); gl.uniform1i(main.at.u_pass, 1); gl.uniform1f(main.at.u_turn, 0.3); });
	for (const k of [1, 2]) { into('bloom', gw, gh, pass('tmp', k, 0)); into('tmp', gw, gh, pass('bloom', 0, k)); }
	into('bloom', gw, gh, pass('tmp', 0, 0));
	use(main);
	gl.viewport(0, 0, canvas.width, canvas.height);
}

function size() {
	px = min(dpr, SHARPNESS);
	canvas.width = max(1, Math.round(w * px));
	canvas.height = max(1, Math.round(h * px));
	paint();
}

// What the AI writes travels along the stream, step by step
function flow(dt) {
	const want = state === 'writing' ? 0.75 + 0.35 * min(1, chars / 14) : 0;
	chars *= exp(-dt * 1.6);
	inflow += (want - inflow) * min(1, dt * 2.2);
	shift += dt * 8;
	while (shift >= 1) { shift--; for (let i = FEED; i > 0; i--) feed[i] = feed[i - 1]; }
	feed[0] = reduced ? 0 : inflow * STREAM;
}

function frame(now) {
	requestAnimationFrame(frame);
	if (!progs || gl.isContextLost() || (last && now - last < 1000 / MAX_FPS - 3)) return;
	const dt = last ? min((now - last) / 1000, 0.1) : 0, slow = reduced ? 0.15 : 1, u = progs.main.at;
	last = now;
	const want = reduced || state === 'idle' ? 1 : state === 'writing' ? 1.5 : 2.3;
	rush += (want - rush) * min(1, dt * 0.9);
	time = (time + dt * slow) % 2513.274;
	turn = (turn + dt * slow * SPEED * rush / 15) % 800;
	flow(dt);
	// Now and then a bright clump circles the hole and falls in
	if (spotAge < 0 && FLARE_EVERY > 0 && !reduced && (spotWait -= dt) < 0) { spotAge = 0; spotTurn = 3.6; spotWait = FLARE_EVERY * (0.5 + Math.random()); }
	let spotR = 12, spotS = 0;
	if (spotAge >= 0) {
		spotAge += dt / 22;
		spotR = 12.5 - 6.3 * spotAge * spotAge;
		spotTurn -= dt * 9 * SPEED * Math.pow(spotR, -1.5) * rush;
		spotS = sin(PI * clamp(spotAge, 0, 1)) ** 0.7;
		if (spotAge >= 1) { spotAge = -1; spotS = 0; }
	}
	if (pulseAt >= 0) { pulseAt += dt / 3.4; if (pulseAt > 1) pulseAt = -1; }
	gl.uniform1f(u.u_time, time); gl.uniform1f(u.u_turn, turn);
	gl.uniform4f(u.u_spot, spotTurn, spotR, spotS, 0);
	gl.uniform4f(u.u_pulse, 4 + pulseAt * 17, pulseAt < 0 ? 0 : min(1, pulseAt * 6) * (1 - pulseAt * pulseAt), 0, 0);
	gl.uniform1fv(u.u_feed, feed);
	gl.uniform4f(u.u_shipAt, shipAt[0] + sin(time * 0.0375) * 16, h * 0.68 + sin(time * 0.17) * 5, shipAt[2], shipAt[3]);
	gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function start() {
	gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
	if (!gl) { console.warn('Event Horizon: WebGL 2 is not available, so the scene is not drawn.'); return; }
	const go = () => { try { setup(); } catch (err) { console.error('Event Horizon:', err.message); } };
	canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); progs = null; });
	canvas.addEventListener('webglcontextrestored', go);
	go();
	requestAnimationFrame(frame);
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas; w = d.width; h = d.height; dpr = d.dpr || 1;
			reduced = !!d.reducedMotion; theme = d.theme || null; dark = !theme || theme.dark !== false;
			start();
			break;
		case 'resize':
			w = d.width; h = d.height; dpr = d.dpr || 1;
			if (gl) size();
			break;
		case 'theme':
			theme = d; dark = d.dark !== false;
			if (gl) paint();
			break;
		case 'motion':
			reduced = !!d.reducedMotion;
			if (reduced) { spotAge = pulseAt = -1; feed.fill(0); }
			break;
		case 'activity':
			state = d.state;
			chars += d.chars || 0;
			if (d.state === 'idle' && d.ended === 'done' && !reduced) pulseAt = 0;
			break;
		case 'mousedown':
			// A tap beside the text lets a clump fall in
			if (!reduced && spotAge < 0 && w >= 1100 && Math.abs(d.x - w / 2) > 680) { spotAge = 0; spotTurn = 3.6; }
			break;
	}
};
