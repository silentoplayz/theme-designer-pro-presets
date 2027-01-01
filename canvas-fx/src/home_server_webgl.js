/**
 * Title: Home Server (WebGL)
 * Description: An oil painting of an old server with a cat asleep on top. Its lights flicker while the AI thinks, run in waves while it writes and turn green at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const LIGHTS       = 1;    // how bright the small lights are (0.3-1.5)
const GLOW         = 1;    // how far their color spreads (0-2)
const WAVE_SPEED   = 1;    // how fast the waves run (0.2-3)
const FAN_SPEED    = 1;    // how fast the fan turns (0-2)
const GREEN_TIME   = 6;    // seconds of green at the end (1-30)
const TAIL         = 1;    // how much the tail swings (0-2)
const MOUSE_EVERY  = 40;   // seconds between the mouse's visits, 0 = none (0-300)
const RELIEF       = 1;    // how thick the paint looks (0-2)
const CANVAS_WEAVE = 1;    // how much canvas shows (0-2)
const TEXT_CALM    = 0.9;  // calm behind the text, with Calm Chat on (0-1)
const MAX_FPS      = 30;   // pictures a second (10-60)
const RENDER_SCALE = 1;    // sharpness (0.5-1)
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = false; // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = false; // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = false; // dim the scene while Settings are open
const HOME_PANELS  = false; // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = false; // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */

/* ══════════ OIL: the painter shared by the oil painting themes (lab/_oil/README.md) ══════════
   A theme draws plain shapes on two small canvases, color and form. The graphics card lays bristle strokes over them,
   into a sheet of color and a sheet of height, and lights that height. Sheets can move, and the light stays right. */
const { floor, round, ceil, max, min, abs, sin, cos, hypot, atan2, sqrt, exp, PI } = Math;
const TAU = PI * 2, HI = 1300;  // the picture is 1300 units high, and o.W units wide
const clamp = (v, a, b) => min(b, max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (s) => [0, 2, 4].map((i) => parseInt(s.substr(i, 2), 16));
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
// A color between the paints of a list such as '0a1440 12246a 1c3f9a', t from 0 to 1
const LISTS = {};
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = atob(s).match(/[^]{3}/g).map((q) => [0, 1, 2].map((i) => q.charCodeAt(i)))), f = clamp(t, 0, 1) * (l.length - 1), i = min(max(0, l.length - 2), floor(f)); return l[i].map((v, k) => lerp(v, (l[i + 1] || l[i])[k], f - i)); };
const ink = (s, t = 0, a = 1) => css(tone(s, t), a);
// The same chance each time
let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const near = (v) => (rnd() - 0.5) * 2 * v;
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const noise = (x, y = 0) => { const i = floor(x), j = floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
// The form canvas: the direction of the strokes (radians) and how thick the paint is (0-1), as a color
const way = (a, thick, alpha = 1) => css([cos(a * 2) * 127 + 128, sin(a * 2) * 127 + 128, thick * 255], alpha);
// Strokes around a point (turn 0) or outward from it (turn PI / 2)
function around(f, x, y, turn, thick, alpha = 1) { const g = f.createConicGradient(0, x, y); for (let i = 0; i < 33; i++) g.addColorStop(i / 32, way(i / 32 * TAU + PI / 2 + turn, thick, alpha)); return g; }
// A closed shape from points, 'x,y x,y' or [[x, y], ...]
function shape(c, pts, fill) {
	c.beginPath();
	for (const q of pts) c.lineTo(...q);
	c.fillStyle = fill; c.fill();
}
// An ellipse, turned. And a soft round one: [place, tone, alpha] from the middle out, hx and hy say where its light sits
const blob = (c, x, y, rx, ry, turn, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fillStyle = fill; c.fill(); };
const stops = (g, l, list) => { list.forEach((s) => g.addColorStop(s[0], ink(l, s[1], s[2]))); return g; };
const puff = (x, y, r, l, list) => blob(c, x, y, r, r, 0, stops(c.createRadialGradient(x, y, 0, x, y, r), l, list));
// Colors that run from one point to another, as a fill
const fade = (x0, y0, x1, y1, l, list) => stops(c.createLinearGradient(x0, y0, x1, y1), l, list);

const NOISE = `
float hs(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float weave(vec2 p){p*=1.3;p+=vec2(ns(p*vec2(.02,.3)),ns(p*vec2(.3,.02)))*1.6;vec2 s=sin(p);return .5+.17*(s.x+s.y)+.1*s.x*s.y+.5*(ns(p*vec2(.06,.9))+ns(p*vec2(.9,.06))-1.);}`;
/* A stroke. Without a list (G.w = 0) the card finds its place, color, direction and size itself */
const STROKE_V = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D C,F;
uniform vec4 R,P,Q,D[128];uniform ivec4 G;
out vec2 q;flat out vec3 a,b;flat out vec4 s;
uint H;
float r(){H=H*747796405u+2891336453u;uint w=((H>>((H>>28u)+4u))^H)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec4 C4(vec2 p){vec4 c=texture(C,p/R.zw);return vec4(c.xyz/max(c.a,.01),c.a);}
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
float ed(vec2 p){vec4 c=texture(C,p/R.zw);return lu(c.xyz)+c.a*.6;}
void main(){
vec2 o=vec2(gl_VertexID>>1,gl_VertexID&1),p,t;float an,ln,wd,th,bd;
gl_Position=vec4(2,2,2,1);
if(G.w<0){q=vec2(o.x,o.y*2.-1.);a=vec3(-1);s=vec4(R.zw,0,100.5);gl_Position=vec4(o*2.-1.,0,1);return;}
if(G.w>0){vec4 A=D[gl_InstanceID*2],B=D[gl_InstanceID*2+1];p=A.xy-R.xy;ln=A.z;wd=A.w;an=B.x;th=B.z;bd=fract(B.w)*4.-2.;
H=uint(gl_InstanceID)*977u+uint(G.z);int k=int(B.y);a=vec3(k>>16,(k>>8)&255,k&255)/255.;b=mix(a,a*1.25+.03,r());}
else{
int i=gl_InstanceID+G.z,n=G.x*G.y;vec2 j;
{H=uint(i)*7919u+1u;r();int m=int(uint(i)*7919u%uint(n));j=(vec2(m%G.x,m/G.x)+vec2(r(),r())*1.3-.15)/vec2(G.xy);}
p=j*R.zw;vec2 sp=p;r();r();
vec4 c=C4(sp);if(c.a<.5)return;
vec4 f=texture(F,sp/R.zw);f.xyz/=max(f.a,.01);
float E=2.5+P.y*.3;vec2 g=vec2(ed(sp+vec2(E,0))-ed(sp-vec2(E,0)),ed(sp+vec2(0,E))-ed(sp-vec2(0,E)));
float m=length(g),l=lu(c.xyz);
if(r()>mix(1.,smoothstep(.03,.2,m),Q.z))return;
vec2 d2=f.xy*2.-1.,g2=vec2(g.y*g.y-g.x*g.x,-2.*g.x*g.y)/max(m*m,1e-5);
d2=mix(d2,g2,smoothstep(.06,.3,m)*.9);
an=.5*atan(d2.y,d2.x)+(r()-.5)*2.*Q.w;if(r()<.5)an+=3.1416;
ln=P.x*(.55+r()*.9);wd=P.y*(.65+r()*.7);bd=(r()-.5)*1.5;
t=vec2(cos(an),sin(an));vec2 n2=vec2(-t.y,t.x);
// Shorter and narrower where it would run over an edge
float x=max(distance(C4(sp+t*ln*.45),c),distance(C4(sp-t*ln*.45),c)),y=max(distance(C4(sp+n2*wd*.5),c),distance(C4(sp-n2*wd*.5),c));
ln*=1.-.72*smoothstep(.1,.34,x);wd*=1.-.6*smoothstep(.1,.34,y);ln=max(ln,wd*1.3);
float v=P.z;vec3 w=vec3(1,.1,-1.1);
a=c.xyz*(1.+(r()-.5)*v)+w*(r()-.5)*v*.16;
vec4 B=C4(sp+(vec2(r(),r())-.5)*P.y*3.);b=(B.a<.6?c:B).xyz*(1.+(r()-.5)*v*1.6)+w*(r()-.5)*v*.2;
th=Q.x*f.z*(.45+.9*l);
}
t=vec2(cos(an),sin(an));
q=vec2(o.x,(o.y*2.-1.)*1.35);p+=t*(o.x-.5)*ln+vec2(-t.y,t.x)*q.y*wd*.5;
s=vec4(ln,wd,th,r()+bd*4.);s.w=floor(bd*50.+100.)+r()*.99;
gl_Position=vec4(p/R.zw*2.-1.,0,1);}`;
const STROKE_F = `#version 300 es
precision highp float;precision highp int;
in vec2 q;flat in vec3 a,b;flat in vec4 s;
uniform sampler2D C;uniform vec4 R,X,N;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
void main(){
float u=q.x,S=fract(s.w)*97.,bd=(floor(s.w)-100.)/50.,v=q.y+bd*(u-.5)*(u-.5)*min(1.5,s.x/s.y*.25)-bd*.06,w=abs(v);
float k=v*s.y*.5*X.x,L=u*s.x*X.x;
float hair=ns(vec2(k/1.5+S*7.,L/38.+S)),broad=ns(vec2(k/4.6+S*3.,L/60.-S)),B=hair*.5+broad*.5,G=smoothstep(.2,.8,hair)*.6+broad*.4;
vec2 px=gl_FragCoord.xy;
w/=(.5+.5*smoothstep(0.,.3,u))*(1.-.5*smoothstep(.4,1.,u));
float al=1.-smoothstep(.6,1.05,w+(B-.5)*.8);
al*=smoothstep(0.,2.+.3*s.y,L/X.x-s.y*.25*B)*smoothstep(-.02,.2,1.-u-.34*B);
if(a.r<0.)al=1.;
al*=smoothstep(.35,.65,texture(C,px/X.x/R.zw).a);
float t=s.z;if(t<0.){al*=-t;t=.12;}float hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(.25+.5*min(1.,t*1.5));
vec3 o=mix(a,b,smoothstep(.4,.75,ns(vec2(v*2.6+S,u*1.6-S)))*.8)*(.95+.1*hair);
// Wet in wet: the paint takes on what lies under it
if(N.x>0.){vec4 l=texture(C,px/X.x/R.zw);if(a.r<0.){al*=l.a;ha=al*.5;hi=0.;}o=mix(o,l.xyz/max(l.a,.01),a.r<0.?1.:N.x*smoothstep(.5,.9,l.a));}
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,0,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*Y.z;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2((a*p.x-b*p.y)*M.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=Y.w*c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
const FULL_V = `#version 300 es
precision highp float;out vec2 q;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;q=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0,1);}`;
/* The light over the ridges, the weave of the canvas and the calm ground behind the text */
const LIGHT_F = `#version 300 es
precision highp float;precision highp int;
in vec2 q;uniform sampler2D A,B,C,F,L;uniform vec4 X,K,U,V,Y,N;out vec4 o;${NOISE}
vec4 hc(ivec2 i){vec4 h=texelFetch(B,clamp(i,ivec2(0),ivec2(X.xy)-1),0);return U.w>0.?mix(h,texelFetch(F,clamp(i,ivec2(0),ivec2(X.xy)-1),0),U.w):h;}
void main(){
ivec2 i=ivec2(q*X.xy);vec2 px=vec2(i),p=q*Y.xy;
vec3 c=texelFetch(A,i,0).xyz;if(U.w>0.)c=mix(c,texelFetch(C,i,0).xyz,U.w);
vec4 h=hc(i);
// Toward the sides and the foot the paint wears thin, and the ground shows between the threads
float w=weave(px),E=smoothstep(1.,0.,min(min(p.x,Y.x-p.x),Y.y-p.y)/(16.+130.*ns(p/130.)+30.*ns(p/17.)))*smoothstep(60.,300.,p.y);
float e0=E;E=max(E,X.w*smoothstep(.34,.12,h.g)*(.25+.6*smoothstep(.1,.9,ns(p/390.)*.8+ns(p/60.)*.2)));
c=mix(c,mix(N.xyz*min(1.,.3+X.w*.25+dot(c,vec3(.4))),c,.35),E*smoothstep(.95,.3,w+.25-E*.3)*.75);h.g*=1.-e0*.6;
float wa=.13*(1.-.8*min(1.,h.g*2.2))*U.z;
vec2 g=vec2(hc(i+ivec2(1,0)).r-hc(i-ivec2(1,0)).r,hc(i+ivec2(0,1)).r-hc(i-ivec2(0,1)).r)*1.1+vec2(weave(px+vec2(1,0))-w,weave(px+vec2(0,1))-w)*wa*1.5;
// The quiet part follows the text. Its border is long and uneven, so no edge shows
float d=p.x<K.x?K.x-p.x-K.y:p.x-K.x-K.z;
d+=60.*sin(p.y*.0061+p.x*.003)+80.*(ns(p/170.)-.5);
float k=K.w*smoothstep(p.x<K.x?N.w:220.,-40.,d)*(1.-min(1.,h.z)*.9);
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k=max(k,.85*smoothstep(1215.,1245.,p.y)*step(.42,K.y/Y.x*2.));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { at: [0, 0, 1], hero: 0, W: 2000, K: 1, T: 0, dark: true, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16) };
	let canvas, gl, w, h, dpr = 1, px = 1, column = null, progs = null, job = null, pic = null, all = null, old = null, fade = 0, last = 0, held = 0, band = null, calmTex = null;
	const kit = [];  // the small canvases, kept for the next coat
	const F4 = new Float32Array(512), made = [];

	function program(v, f) {
		const p = gl.createProgram();
		for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
		gl.linkProgram(p);
		return p;
	}
	let lens;
	const use = (u) => { gl.useProgram(u.p); lens = u; }, put = (k, ...v) => gl.uniform4f(lens[k], ...v);
	function checked(p) {
		if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)/*dev*/ + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))/*end*/);
		const u = { p };
		gl.useProgram(p);
		for (const k of 'CFRPQVYDGXABMOZTLKUN') u[k] = gl.getUniformLocation(p, k);
		'ABCFL'.split('').forEach((k, i) => gl.uniform1i(u[k], i));
		return u;
	}
	const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
	function texture(tw, th, src) {
		const t = gl.createTexture();
		bind(7, t);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
		if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, tw, th);
		for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
		for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
		return t;
	}
	// A pair of textures: color and height
	function pair(tw, th) {
		const s = { f: gl.createFramebuffer(), a: texture(tw, th), b: texture(tw, th), tw, th };
		gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.a, 0);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + 1, gl.TEXTURE_2D, s.b, 0);
		gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT0 + 1]);
		return s;
	}
	function drop(s) { if (s) { gl.deleteFramebuffer(s.f); for (const t of [s.a, s.b, s.c, s.g]) if (t) gl.deleteTexture(t); } }
	const into = (s) => { gl.bindFramebuffer(gl.FRAMEBUFFER, s ? s.f : null); gl.viewport(0, 0, s ? s.tw : canvas.width, s ? s.th : canvas.height); };

	// One kind of stroke over the whole sheet: its settings as the card wants them
	function brush(s, p, C, F) {
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more };
		use(u);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, 0, q.fine || 0, turn);
		put('X', s.px, 1, 0, 0);
		put('N', q.wet, 1, 0, 0);
		return u;
	}
	// Single strokes from the theme: [x, y, length, width, angle, [r, g, b], thickness 0-1, bend -1 to 1], from the middle
	function dabs(s, list) {
		const u = brush(s, [1, 1, 1, 1, 0, 0, { wet: 0 }]);
		for (let i = 0; i < list.length; i += 60) {
			const m = min(60, list.length - i);
			for (let j = 0; j < m; j++) { const d = list[i + j], [r, g, b] = d[5]; F4.set([...d.slice(0, 5), r << 16 | g << 8 | b, d[6], (d[7] || 0) * 0.49 + 0.5], j * 8); }
			gl.uniform4fv(u.D, F4, 0, m * 8);
			gl.uniform4i(u.G, 1, 1, i, m);
			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
		}
	}
	function small(i, tw, th) {
		const c = kit[i] || (kit[i] = new OffscreenCanvas(1, 1));
		c.width = tw; c.height = th;
		const x = c.getContext('2d', { willReadFrequently: true });
		x.lineCap = x.lineJoin = 'round';
		return x;
	}
	// The whole picture, in steps. The old one stays until this one is complete
	function* build(dark, W, K) {
		if (!progs) {
			const p = { stroke: program(STROKE_V, STROKE_F), sheet: program(SHEET_V, sheetF(theme.move, theme.tint)), light: program(FULL_V, LIGHT_F) };
			yield 1;
			for (const k in p) { p[k] = checked(p[k]); }
			progs = p;
			gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
			yield;
		}
		seed = 4711;
		const P = theme.picture(dark, W, K), calm = small(2, 96, 48);
		P.by = {}; P.dark = dark;
		made.length = 0;
		for (const s of P.sheets) {
			s.px = px;
			Object.assign(s, { x: 0, y: 0, w: W, h: HI, ...s });
			// A sheet with a place of its own (at) is measured from there, in the picture's scale
			const a = s.at, z = K < 0.3 ? 0.35 : a ? max(0.6, K) : 1;
			if (a) { s.x = a[0] + s.x * K; s.y = a[1] + s.y * K; s.w *= K; s.h *= K; }
			Object.assign(s, pair(ceil(s.w * s.px), ceil(s.h * s.px))); P.by[s.name] = s; made.push(s);
			into(s);
			const g = s.solid ? rgb(P.ground) : null;
			gl.clearBufferfv(gl.COLOR, 0, g ? [g[0] / 255, g[1] / 255, g[2] / 255, 1] : [0, 0, 0, 0]);
			gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, g ? 1 : 0]);
			yield 1;
			for (const c of s.coats) {
				if (c.paint) {
					const q = (s.solid ? 0.6 : 1) * px, tw = ceil(s.w * q), th = ceil(s.h * q), cc = small(0, tw, th), cf = small(1, tw, th);
					for (const x of [cc, cf]) x.setTransform(tw / s.w, 0, 0, th / s.h, -s.x * tw / s.w, -s.y * th / s.h);
					cf.fillStyle = way(0, 0.4); cf.fillRect(s.x, s.y, s.w, s.h);
					if (a) for (const x of [cc, cf]) { x.translate(...a); x.scale(K, K); }
					const it = c.paint(cc, cf);
					if (it && it.next) while (!it.next().done) yield;
					if (!s.sprite) { calm.globalAlpha = 1; calm.drawImage(kit[0], s.x / W * 96, s.y / HI * 48, s.w / W * 96, s.h / HI * 48); }
					yield;
					if (s.c) { gl.deleteTexture(s.c); gl.deleteTexture(s.g); }
					s.c = texture(0, 0, kit[0]); s.g = texture(0, 0, kit[1]);
					yield 1;
					// First a thin wash of the shapes, so that no gap shows
					into(s);
					gl.uniform4i(brush(s, [1, 1], s.c, s.g).G, 1, 1, 0, -1);
					gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
				}
				for (const q of c.passes || []) {
					const p = [q[0] * z, q[1] * z, ...q.slice(2)], [long, wide, cover] = p, n = s.w * s.h * cover / (long * wide), nx = max(1, round(sqrt(n * s.w / s.h))), ny = max(1, round(n / nx)), part = max(200, floor(4e6 / (long * wide * s.px * s.px)));
					for (let i = 0; i < nx * ny; i += part) {
						into(s);
						const u = brush(s, p, s.c, s.g);
						gl.uniform4i(u.G, nx, ny, i, 0);
						gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, min(part, nx * ny - i));
						yield 2;
					}
				}
				if (c.dabs) { begin(...a); c.dabs(); const m = list; for (let i = 0; i < m.length; i += 600) { into(s); dabs(s, m.slice(i, i + 600)); yield; } }
			}
			gl.deleteTexture(s.c); gl.deleteTexture(s.g); s.c = s.g = null;
		}
		// What the calm ground is made of: the picture, as soft as fog
		small(0, 20, 10).drawImage(kit[2], 0, 0, 20, 10);
		const tex = texture(0, 0, kit[0]);
		made.length = 0;
		return () => {
			if (pic) { drop(old); old = all; all = null; fade = 1; pic.sheets.forEach(drop); gl.deleteTexture(calmTex); }
			calmTex = tex; pic = P; o.W = W; o.dark = dark;
		};
	}
	function start() {
		if (!gl || !w || !h || gl.isContextLost()) return;
		made.forEach(drop); made.length = 0;
		const W = w / (h / HI);
		job = build(want, W, W < 760 ? 0.245 : clamp(W / 2350, 0.56, 1));
	}
	let want = true;
	function work() {
		// The first picture has nothing to hold up
		const now = performance.now(), until = now + (pic ? 9 : 36);
		let s, heavy = 0;
		do { s = job.next(); if (s.value === 2) heavy++; } while (!s.done && s.value !== 1 && heavy < (pic ? 3 : 12) && performance.now() < until);
		if (s.done) { s.value(); job = null; }
	}
	function size() {
		dpr = min(dpr, 1.5);
		px = min(h * dpr, 1700) / h * RENDER_SCALE;
		canvas.width = max(1, round(w * px)); canvas.height = max(1, round(h * px));
		px *= h / HI;
		drop(all); drop(old); all = old = null; fade = 0;
	}

	/* What a theme may call in frame() */
	// Lays a sheet: x, y is where its pivot goes, turn in radians, flat squeezes it sideways, kind is told to move() and tint()
	o.draw = (name, { x = 0, y = 0, turn = 0, flat = 1, alpha = 1, kind = 0, pivot = null } = {}) => {
		const s = pic.by[name], u = progs.sheet, [a, b, z] = o.at;
		use(u);
		bind(0, s.a); bind(1, s.b);
		put('R', s.x, s.y, s.w, s.h);
		put('M', turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		put('O', (pivot ? x : s.x + x) * z + a, (pivot ? y : s.y + y) * z + b, alpha, kind);
		put('Y', o.W, HI, z, o.hero);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list) => { const [a, b, z] = o.at; dabs({ x: -a / z, y: -b / z, w: o.W / z, h: HI / z, px: canvas.width / o.W * z }, list); };

	// Half the width of the text. In a narrow window the column is said to be narrower than it is
	function textHalf() {
		if (!column) return min(w / 2, 464);
		const area = column.right - column.left, room = min(column.x - column.left, column.right - column.x), said = 2 * ((room - max(56, area * 0.08)) / 1.2 - 56);
		return min(room, abs(column.width - said) < 2 || column.width === 320 ? 464 : column.width / 2);
	}
	function frame(now) {
		requestAnimationFrame(frame);
		if (gl.isContextLost()) return;
		if (job) try { work(); } catch (x) { console.error(x.message/*dev*/ + x.stack/*end*/); job = null; }
		if (!pic || now - held < 1000 / MAX_FPS - 4) return;
		held = now;
		const real = last ? min((now - last) / 1000, 0.1) : 0;
		last = now;
		o.real = real; o.dt = real * SPEED * (o.reduced ? 0.25 : 1); o.T += o.dt;
		const s = o.reduced ? 'idle' : o.state, ease = (v, to, k) => v + (to - v) * min(1, real * k);
		o.write = ease(o.write, s === 'writing' ? 1 : 0, 0.9);
		o.think = ease(o.think, s !== 'writing' && s !== 'idle' ? 1 : 0, 0.9);
		o.since += real;
		const S = h / HI, c = column, half = min(textHalf(), 375) / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, goal = [cx, cx - lo - half < 200 ? cx - lo : half, hi - cx - half < 200 ? hi - cx : half];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		
		if (!all) all = pair(canvas.width, canvas.height);
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		use(u);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		put('X', canvas.width, canvas.height, pic.dark ? 1.9 : 0, m.bare);
		put('K', band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		put('U', m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		put('V', ...(pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55]));
		put('Y', o.W, HI, 0, 0);
		put('N', ...xyz(pic.ground).map((v) => v / 255), m.reach);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		if (fade > 0 && (fade -= real * 1.8) <= 0) { drop(old); old = null; }
	}

	self.onmessage = (e) => {
		const d = e.data;
		({
			init() {
				canvas = d.canvas;
				w = d.width; h = d.height; dpr = d.dpr || 1;
				o.reduced = !!d.reducedMotion; column = d.column || null;
				want = !d.theme || d.theme.dark !== false;
				gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' });
				if (!gl) return;
				canvas.addEventListener('webglcontextlost', (x) => { x.preventDefault(); pic = progs = job = all = old = null; made.length = 0; });
				canvas.addEventListener('webglcontextrestored', () => { size(); start(); });
				size(); start();
				requestAnimationFrame(frame);
},
			resize() {
				w = d.width; h = d.height; dpr = d.dpr || 1; band = null;
				if (gl) { size(); start(); }
},
			theme() {
				if (want !== (d.dark !== false)) { want = !want; if (gl) start(); }
},
			motion() {
				o.reduced = !!d.reducedMotion;
},
			layout() {
				if (d.column) column = d.column;
},
			activity() {
				if (pic && !o.reduced) { if (d.state === 'idle' && o.state !== 'idle' && d.ended === 'done') o.since = 0; }
				o.state = d.state;
},
})[d.type]?.();
	};
}
/* ══════════ end of OIL ══════════ */


// The paints, each from deep to pale
// wall, wood, mint, lamp, iron, fur, coral, cream, leaf, gold, blue, pink
const NIGHT = [
	'08040e 140a1c 24132e 3a1f42 5c3050 965058 d88a66',
	'0a0508 1c0d10 3a1a18 6a3420 a8622e dc9c54 fbd898',
	'050c10 0e2226 1c3e40 356460 629080 a8c8a0 eef0c8',
	'd8641c ffa84a ffdc90 fffae0',
	'04050a 0e1018 1e222e 383e4c 646a74 a8a69c f4e6c8',
	'0a0812 1c1a28 383648 62606e 989096 d0c2b4 fff0d8',
	'1a0508 4a1014 8e2420 cc4a30 f08a58 ffd0a0',
	'1a1018 463038 84645c c49c78 ecd0a0 fff4d4',
	'04100c 0c2a1c 1e4c28 46763a 88a854 d8dc98',
	'180a04 4a2408 8e5410 cc8c24 f2c45c fff0b4',
	'060a1c 102452 24509c 5c8cd0 b8d8f4',
	'4a2028 a85c5c e8a890'
];
// By day the others are the same ones in full light
const NOON = [
	'a87c84 c6a09c dcbdb2 ead3c6 f3e3d6 f9eee2 fffaf0',
	'3a1c18 6a3a26 9c6238 c89058 e2b680 f3d8ae fff2d8',
	'12302e 24524c 42807a 72aa9a a4ccb8 d0e6d2 fafced',
	'c49a7c e8ccac fbeedc ffffff'
].concat(NIGHT.slice(4).map((l) => btoa(atob(l).replace(/[^]/g, (q) => String.fromCharCode(255 * (q.charCodeAt() / 255) ** 0.66)))));
// The small lights, each from deep to hot: red, amber, blue, green
const LAMPS = ['3c0408 b81818 ff4a34 ffc8a8', '442004 c86c08 ffb02c fff0b4', '06184a 1c50c8 4c98ff d8f0ff', '04301a 0c9448 34ec7c dcffd8'];

const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
let PAINT, wall_, wood_, mint_, lamp_, iron_, fur_, coral_, cream_, leaf_, gold_, blue_, pink_, W, K, dark, c, f, sx, list = [], ox = 0, oy = 0;
let BACK, EDGE, BASE, SHELF;  // the desk's far and near edge, where things stand on it, the shelf
const begin = (x, y) => { ox = x; oy = y; list = []; };
const lay = (x, y, l, w, a, go, t, h = 0.8, b = 0) => list.push([ox + x * K, oy + y * K, max(2, l * K), max(1.5, w * K), a, (go.map ? go : tone(go, t)).map((v) => clamp(v, 0, 252)), h, b]);
const line = (x0, y0, x1, y1, w, ...t) => lay((x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.15 + min(14, w * 1.4 + 5), w, atan2(y1 - y0, x1 - x0), ...t);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t, 0, 1)));
const bell = (x, m, s) => exp(-(((x - m) / s) ** 2));
const slab = (s, fill, a, h = 0.6) => { shape(c, s, fill); shape(f, s, way(a, h)); };
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
// A box with its corners taken off
const box = (x0, y0, x1, y1, r = 0) => [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
const rect = (x0, y0, x1, y1, r, fill, a = 0, h) => slab(box(x0, y0, x1, y1, r), fill, a, h);
const ring = (x, y, rx, ry, n, go) => many(n, (i) => { const a = i / n * TAU, [l, w, ...t] = go(a, i); lay(x + cos(a) * rx, y + sin(a) * ry, l, w, atan2(cos(a) * ry, -sin(a) * rx), ...t); });
// A soft curve through points, closed or open
function curve(p, open) {
	const o = [], n = p.length, g = (i) => p[open ? clamp(i, 0, n - 1) : (i + n) % n];
	for (let i = 0; i < n - !!open; i++) many(8, (j) => { const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], t = j / 8; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3))); });
	if (open) o.push(p[n - 1]);
	return o;
}
// Evenly spaced places along a curve: go(x, y, angle, 0-1)
function along(s, step, go) {
	const p = curve(s, 1); let all = 0, d = 0;
	const L = p.map((q, i) => i ? all += hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0);
	for (let i = 1; i < p.length; i++) for (; d <= L[i]; d += step) { const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); go(lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t), atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]), d / all); }
}
// A cable: dark below, its color, and a long light on top
function rope(s, w, l, t = 0.6, shade = 1) {
	const p = pts(s);
	if (shade) along(p, 16, (x, y, a, u) => lay(x + w * 0.9, y + w * 1.1, 40, w * 1.5, a, wood_, dark ? 0 : 0.1, -0.28));
	along(p, 13, (x, y, a) => lay(x, y, 36, w, a, l, t * 0.38 + near(0.04), 0.7));
	along(p, 15, (x, y, a) => lay(x - w * 0.1, y - w * 0.16, 36, w * 0.62, a, l, t + near(0.07), 1));
	along(p, 21, (x, y, a) => lay(x - w * 0.17, y - w * 0.25, 30, w * 0.24, a, l, min(1, t + 0.34 + near(0.12)), 1.2));
}
/* A round thing on an upright axis, painted in small steps. go(u, y) gives its color, u runs from -1 to 1. turn: how far the canvas is turned */
function lathe(y0, y1, r, go, h = 0.5, dip = 0, turn = 0) {
	const o = []; for (let y = y0; y <= y1; y += 2) { o.unshift([-r(y), y]); o.push([r(y), y]); }
	if (dip) many(15, (i) => { const a = (i + 1) / 16 * PI; o.push([r(y1) * cos(a), y1 + dip * sin(a)]); });
	trim(o);
	for (let y = y0; y < y1 + 1; y += 3) { const g = max(r(y), r(y + 3)) + 4; for (let x = -g; x < g; x += 3) { const u = clamp(x / (g - 4), -1, 1), v = y + dip * sqrt(1 - u * u); c.fillStyle = css(go(u, y)); c.fillRect(x, v, 4, 4); f.fillStyle = way((dip ? -u * 0.3 : 0) + turn, h); f.fillRect(x, v, 4, 4); } }
	c.restore(); f.restore();
}
const trim = (s) => { for (const q of [c, f]) { q.save(); q.beginPath(); s.forEach((p) => q.lineTo(...p)); q.clip(); } };
const shift = (x, y, a, go) => { for (const q of [c, f]) { q.save(); q.translate(x, y); q.rotate(a); } go(); c.restore(); f.restore(); };
const pool = (x, y, w, h, t, a) => many(6, (i) => blob(c, x, y, w * (1 - i * 0.1), h * (1 - i * 0.1), 0, ink(wood_, t, a)));
const lit = (a) => 0.5 + 0.5 * cos(a + 2.3);  // how much light an edge gets that looks toward a

/* ── The server ── measured from the desk below the middle of its front */
const L = -270, R = 190, TOP = -600, FX = 56, FY = -146, FAN = 114, LED = [];  // LED: [x, y, kind, row, where: 0 server, 1 shelf]
const bay = (i) => -570 + i * 56;
function* server() {
	pool(60, -8, 330, 40, dark ? 0 : 0.1, dark ? 0.24 : 0.13);
	for (const x of [-236, 130]) rect(x, -6, x + 44, 12, 4, ink(iron_, 0.05), 0);
	// Top, side, front
	slab(pts('-270,-598 190,-598 292,-636 -150,-636'), fade(-270, 0, 290, 0, mint_, [[0, 0.95], [1, dark ? 0.55 : 0.85]]), 0, 0.9);
	slab(pts('190,-600 292,-636 292,-56 190,0'), fade(190, 0, 292, 0, mint_, dark ? [[0, 0.24], [1, 0.1]] : [[0, 0.34], [1, 0.2]]), 1.57, 0.4);
	rect(L, TOP, R, 0, 9, fade(L, TOP, R, 0, mint_, dark ? [[0, 0.82], [0.4, 0.6], [1, 0.36]] : [[0, 0.86], [0.5, 0.7], [1, 0.54]]), 1.57, 0.7);
	// Slots in the side you can see into
	many(9, (i) => { const y = -530 + i * 24; slab([[212, y - 8], [272, y - 27], [272, y - 15], [212, y + 4]], ink(iron_, 0), -0.3, 0.3); });
	yield;
	// Drive bays
	rect(-248, -580, 168, -286, 8, ink(iron_, 0.03), 0, 0.3);
	many(5, (i) => {
		const y = bay(i);
		if (i == 4) { rect(-240, y, 160, y + 50, 0, fade(0, y, 0, y + 50, iron_, [[0, 0], [0.7, 0.06], [0.72, 0.34], [1, 0.2]]), 0, 0.3); }
		else {
			rect(-240, y, 160, y + 50, 4, fade(-240, y, 160, y + 30, iron_, dark ? [[0, 0.72], [0.5, 0.48], [1, 0.3]] : [[0, 0.78], [0.5, 0.6], [1, 0.44]]), 0, 0.6);
			rect(-230, y + 9, -166, y + 41, 6, ink(iron_, 0.1), 0, 0.5); rect(-226, y + 11, -170, y + 33, 5, ink(iron_, dark ? 0.84 : 0.9), 0, 0.9);
		}
		rect(-36, y + 7, 155, y + 43, 5, ink(iron_, 0.02), 0, 0.2);
	});
	yield;
	// The fan's round mouth
	blob(c, FX, FY, FAN + 15, FAN + 15, 0, fade(FX - 90, FY - 90, FX + 90, FY + 90, iron_, [[0, 0.8], [1, 0.14]])); blob(f, FX, FY, FAN + 15, FAN + 15, 0, around(f, FX, FY, 0, 0.8));
	blob(c, FX, FY, FAN, FAN, 0, ink(iron_, 0)); puff(FX, FY, FAN, mint_, [[0, 0.3, 0.8], [0.7, 0.14, 0.7], [1, 0, 0]]);
	// Button, slats, sockets
	blob(c, -172, -238, 28, 28, 0, ink(iron_, 0.06)); blob(c, -172, -238, 20, 20, 0, fade(-190, -256, -156, -220, iron_, [[0, 0.9], [1, 0.34]]));
	many(5, (i) => { const y = -192 + i * 20; rect(-240, y, -96, y + 14, 3, ink(iron_, 0), 0, 0.3); });
	rect(-246, -84, -92, -26, 6, ink(iron_, dark ? 0.3 : 0.4), 0, 0.5);
	many(4, (i) => rect(-239 + i * 37, -72, -211 + i * 37, -40, 0, ink(iron_, 0), 0, 0.3));
}
function wear() {
	const m = (x0, y0, x1, y1, w, t, h = 1.1, l = mint_) => { const n = max(1, round(hypot(x1 - x0, y1 - y0) / 34)); many(n, (i) => line(lerp(x0, x1, i / n), lerp(y0, y1, i / n) + near(1), lerp(x0, x1, (i + 0.9) / n), lerp(y0, y1, (i + 0.9) / n) + near(1), w * (0.8 + rnd() * 0.5), l, t + near(0.1), h)); };
	const d = dark ? 1 : 1.05;
	// Light on the edges
	m(L + 4, TOP + 6, L + 4, -8, 6, 0.95 * d, 1.3); m(L + 8, TOP + 3, R - 4, TOP + 3, 7, 0.98 * d, 1.4); m(R, TOP + 8, R, -8, 4, 0.56); m(L + 8, -4, R - 4, -4, 5, 0.1, 0.5);
	// Worn through to the metal, and a little rust
	for (const [x, y, n, l] of [[L + 21, TOP + 20, 20, iron_], [L + 21, -22, 20, iron_], [R - 15, -18, 20, wood_], [R - 14, TOP + 16, 14, wood_], [-110, -14, 14, wood_]]) many(n, () => lay(x + near(10), y + near(x > L + 20 && x < R - 20 ? 8 : 20), 7 + rnd() * 11, 4 + rnd() * 3, near(1.5), l, l == iron_ ? 0.35 + rnd() * 0.55 : 0.1 + rnd() * 0.24, 0.6));
	// Drives: a grille of small holes, a lever, light along the top
	many(4, (i) => {
		const y = bay(i), q = (k) => 1 - k * 0.5;
		m(-238, y + 2, 158, y + 2, 3.4, 0.9, 1.2, iron_); m(-238, y + 48, 158, y + 48, 3, 0.06, 0.4, iron_);
		many(7, (j) => many(3, (k) => { const x = -148 + j * 15 + k % 2 * 7, v = y + 13 + k * 12; lay(x, v, 11, 7, 1.57, iron_, 0, 0.3); lay(x + 1, v + 5, 8, 2.2, 0, iron_, (dark ? 0.78 : 0.95) * q(j / 9), 1); }));
		lay(-198, y + 15, 50, 4, 0, iron_, 1, 1.3);
	});
	// Slats
	many(5, (i) => { const y = -192 + i * 20; m(-240, y + 15, -96, y + 15, 4.4, 0.92, 1.2); });
	many(9, (i) => { const y = -530 + i * 24; line(212, y + 5, 272, y - 14, 3.4, mint_, dark ? 0.44 : 0.6, 1); });
	// The fan's rim, screws
	ring(FX, FY, FAN + 8, FAN + 8, 44, (a) => [26, 9, iron_, 0.14 + 0.84 * lit(a) + near(0.07), 1.1, 0.2]);
	ring(-172, -238, 24, 24, 16, (a) => [14, 5, iron_, 0.9 - 0.85 * lit(a), 0.9, 0.3]);
	for (const [x, y] of pts('-258,-588 178,-588 -258,-12 178,-12 -68,-262 176,-262 -68,-32 176,-32')) { lay(x, y, 12, 9, 0.7, iron_, 0.8, 1); }
}
// Cables out of the sockets, over the desk and down its edge
const CORDS = ['-225,-52 -246,-6 -330,24 -440,18 -470,46 -474,230', '-188,-52 -196,10 -262,36 -352,-14 -410,-22 -412,14 -336,34 -290,48 -284,230', '-151,-52 -148,0 -172,32 -208,50 -222,92 -206,230', '-114,-52 -100,0 -30,34 60,26 92,48 96,96 84,230'];
function cords() {
	const A = [coral_, gold_, blue_, cream_];
	if (K > 0.3) CORDS.forEach((q, i) => rope(q, 15, A[i], 0.65));
	many(4, (i) => { const x = -225 + i * 37; lay(x, -54, 38, 23, 1.57, A[i], 0.36, 0.8); lay(x - 4, -55, 32, 8, 1.57, A[i], 0.86, 1.2); });
}
function blades() {
	many(7, (i) => shift(0, 0, i * TAU / 7, () => { const s = [[24, -0.3], [56, -0.42], [88, -0.34], [109, -0.12], [109, 0.34], [84, 0.26], [52, 0.3], [24, 0.5]].map(([r, a]) => [r * cos(a), r * sin(a)]); shape(c, curve(s), fade(20, -34, 60, 40, iron_, [[0, 0.84], [0.5, 0.5], [1, 0.16]])); shape(f, curve(s), way(i * TAU / 7 + 1.3, 0.8)); }));
	blob(c, 0, 0, 31, 31, 0, ink(iron_, 0.5));
}
function guard() {
	for (const r of [44, 68, 92]) ring(FX, FY, r, r, round(r / 1.9), (a) => [20, 5, iron_, 0.3 + 0.66 * lit(a), 1.2, 0.3]);
	many(4, (i) => { const a = i * PI / 2 + 0.78; line(FX + cos(a) * 22, FY + sin(a) * 22, FX + cos(a) * FAN, FY + sin(a) * FAN, 6, iron_, 0.34 + 0.5 * lit(a), 1.2); });
	ring(FX, FY, 15, 15, 12, (a) => [16, 12, iron_, 0.3 + 0.6 * lit(a), 1, 0.3]);
}

/* ── The cat ── asleep on the warm top. Measured from the front edge there */
const BODY = curve(pts('-212,8 -236,-40 -226,-98 -184,-146 -120,-170 -50,-168 20,-146 70,-110 96,-60 84,-6 20,6 -100,10')), SKULL = curve(pts('36,-34 30,-72 48,-106 82,-124 118,-126 152,-112 174,-82 172,-46 152,-18 118,-2 84,-4 54,-14'));
const LIE = pts('-210,-60,1.9 -180,-130,2.5 -100,-160,3 0,-146,3.4 -110,-80,2.5 -40,-90,3 30,-90,3.5 -160,-10,3.1 0,-10,3.1 102,-112,4.7 56,-70,3.5 104,-76,4.7 160,-70,5.9 100,-30,1.6 64,-26,2.4 146,-26,0.7');
function lie(x, y) { let u = 0, v = 0; for (const [a, b, d] of LIE) { const w = 1 / ((x - a) ** 2 + (y - b) ** 2 + 120) ** 1.5; u += cos(d) * w; v += sin(d) * w; } return atan2(v, u); }
let pick;
function memory() { const m = c.getTransform(), { width, height, data } = c.getImageData(0, 0, c.canvas.width, c.canvas.height); return (x, y) => { const i = (clamp(round(y * m.d + m.f), 0, height - 1) * width + clamp(round(x * m.a + m.e), 0, width - 1)) * 4; return data[i + 3] > 200 ? [data[i], data[i + 1], data[i + 2]] : null; }; }
function cat() {
	for (let x = -250; x < 200; x += 9) for (let y = -190; y < 90; y += 9) { f.fillStyle = way(lie(x, y), 0.6); f.fillRect(x, y, 10, 10); }
	const up = dark ? 0 : 0.1, clip = (s, t) => { c.save(); shape(c, s, ink(fur_, t + up)); c.clip(); }, ball = (x, y, r, a, b) => puff(x, y, r, fur_, [[0, a + up, 1], [0.6, (a + b) / 2 + up, 0.7], [1, b, 0]]);
	clip(BODY, 0.36);
	ball(-150, -130, 130, 0.74, 0.4); ball(-60, 20, 100, 0.04, 0.2); ball(-140, -56, 80, 0.62, 0.36); ball(40, -40, 70, 0.02, 0.2); ball(10, -150, 70, 0.6, 0.4);
	c.restore();
	// Ears, head, white muzzle and blaze
	for (const s of ['38,-84 32,-134 42,-152 62,-138 88,-116', '120,-122 148,-146 168,-154 174,-132 168,-84']) shape(c, curve(pts(s)), ink(fur_, 0.5 + up));
	shape(c, pts('46,-98 42,-136 70,-118'), ink(pink_, 0.45)); shape(c, pts('138,-118 163,-140 162,-100'), ink(pink_, 0.6));
	clip(SKULL, 0.5);
	ball(66, -92, 74, 0.72, 0.5); ball(164, -50, 46, 0.24, 0.4);
	shape(c, curve(pts('104,-118 110,-76 132,-46 138,-18 104,2 68,-16 74,-46 96,-76')), ink(fur_, 0.94));
	c.restore();
	// One paw under the chin, one hangs down over the edge
	shape(c, curve(pts('20,-18 60,-20 74,-4 66,10 26,12 8,0')), ink(fur_, 0.9));
	shape(c, curve(pts('128,-16 158,-22 172,0 172,44 166,68 148,74 134,64 134,30')), fade(130, 0, 174, 0, fur_, [[0, 0.95], [1, 0.62]])); shape(f, box(126, -10, 176, 80), way(1.57, 0.8));
	pick = memory();
}
function fur() {
	const hair = (n, size, x0, x1, y0, y1) => { while (n--) { const x = lerp(x0, x1, rnd()), y = lerp(y0, y1, rnd()), k = pick(x, y); if (!k) continue; const l = (k[0] + k[1]) / 400, m = 1 + near(0.1 + 0.14 * l); lay(x, y, size * (2.4 + rnd() * 1.6), size * (0.8 - l * 0.25), (y > -4 && x > 126 ? 1.57 : lie(x, y)) + near(0.3), k.map((v) => v * m), 0, 0.3 + l * 0.9, near(0.5)); } };
	hair(1700, 8, -240, 100, -175, 12);
	// Dark bands over the back
	for (const [x, y, a, l] of pts('-196,-104,1,56 -160,-124,1,70 -118,-132,1.5,78 -74,-134,1.5,78 -30,-130,1.5,70 12,-116,2,54 -180,-48,1,44 -146,-50,1.5,40')) many(30, () => { const u = near(0.6), X = x + cos(a) * u * l + near(7) * (0.7 - abs(u)) + 16 * u * u, Y = y + sin(a) * u * l, k = pick(X, Y); if (k) lay(X, Y, 18, 5, lerp(a, lie(X, Y), 0.4) + near(0.5), k.map((v) => v * 0.5), 0, 0.5, near(0.5)); });
	// The lamp's light along the back
	for (let i = 12; i < 58; i++) many(3, () => { const [x, y] = BODY[i], [u, v] = BODY[i + 1]; lay(x + near(4), y + 4 + near(4), 20, 3.8, atan2(v - y, u - x) + near(0.45), fur_, 1 - abs(i - 30) * 0.014 + near(0.1), 1.2, near(0.5)); });
	hair(1100, 5.6, 10, 180, -156, 80);
	const P = (x, y, l, w, a, t, b) => lay(x, y, l, w, a, fur_, t, 0.7, b);
	// Stripes on the forehead and cheeks
	for (const [x, y, a] of pts('82,-110,1.5 94,-112,1.5 116,-113,1.5 128,-110,2 44,-60,0 48,-46,0 166,-64,3 164,-50,3')) { P(x, y, 24, 5, a, 0.14, 0.2); }
	// Edges of the ears
	for (const s of ['35,-92 34,-134 42,-150 62,-136 84,-120', '126,-122 148,-144 167,-152 172,-132 168,-96']) along(pts(s), 9, (x, y, a) => P(x + near(1), y + near(1), 15, 4, a + near(0.3), 0.84 + near(0.14)));
	// Closed eyes, nose, mouth, toes and whiskers
	for (const [x, y] of pts('70,-66 138,-62')) along([[x - 17, y - 6], [x - 9, y + 3], [x, y + 6], [x + 9, y + 3], [x + 17, y - 6]], 5, (u, v, b) => lay(u, v, 11, 5.4, b, fur_, 0.03, 0.7));
	lay(106, -44, 16, 10, 0, pink_, 0.7, 1.1, 0.4); lay(106, -35, 11, 2.6, 1.57, fur_, 0.03, 0.5);
	for (const e of [-1, 1]) { along([[106, -32], [106 + e * 5, -25], [106 + e * 13, -24], [106 + e * 20, -31]], 4, (u, v, b) => lay(u, v, 8, 3, b, fur_, 0.03, 0.5)); for (const a of [-0.2, 0.04, 0.28]) lay(106 + e * 48, -34 + a * 52, 62, 1.7, e * a, fur_, 1, 0.9, e * 0.4); }
}
// Its tail hangs down in front
function tail() { many(1100, (i) => { const u = i / 1100, w = near(1), a = 1.57 - 0.5 * sin(u * 5.2), r = 23 - 6 * u, b = u * 7 % 1 < 0.42 || u > 0.9; lay(-214 + 26 * sin(u * 4.4) + w * r, -6 + 236 * u, 24, 5.6, a + near(0.25) - w * 0.15, fur_, ((dark ? 0.52 : 0.62) - w * 0.3) * (b ? 0.5 : 1.1) + near(0.07), 0.7, near(0.4)); }); }
// It opens one eye
function eye() { lay(138, -66, 32, 19, -0.1, fur_, 0.02, 0.5); lay(138, -65, 25, 15, -0.1, LAMPS[3], 0.56, 1); lay(137, -65, 16, 6, 1.5, fur_, 0, 0.4); lay(133, -70, 6, 5, 0, fur_, 1, 1.4); }
// The mouse who lives in the empty bay
function mouse() {
	const B = (x, y, a, b, l, t) => blob(c, x, y, a, b, 0, ink(l, t));
	for (const x of [-17, 17]) { B(x, -36, 14, 14, cream_, 0.44); B(x, -35, 9, 9, pink_, 0.55); }
	B(0, -16, 24, 19, cream_, 0.46); B(0, -6, 14, 9, cream_, 0.84);
}
function mice() {
	for (const x of [-10, 11]) { lay(x, -20, 11, 11, 1.5, iron_, 0, 0.5); lay(x - 2, -23, 6, 5, 0, iron_, 1, 1.2); }
	lay(0, -9, 11, 9, 0, pink_, 0.8, 1);
}

/* ── The left side ── measured from the shelf and from the desk, both at the left */
// Small machines: x, width, height, paint, lights across and down, first light x, y, steps
const GEAR = pts('96,104,152,4,2,6,64,26,20,19,0 212,54,222,7,1,9,27,34,0,19,0 280,226,62,2,9,2,36,22,19,20,0 296,150,56,6,5,1,50,29,18,0,62 520,62,128,10,2,4,20,34,22,20,0');
for (const [i, [x, , h, , nx, ny, u, v, du, dv, on]] of GEAR.entries()) many(ny, (j) => many(nx, (k) => LED.push([x + u + k * du, v + j * dv - h - on, (i * 2 + k * 3 + j * 5 + k * j) % 7, j + i, 1])));
function* shelf() {
	for (const [x, w, h, l, , , , , , , on] of GEAR) {
		const y = -on, t = dark ? 0.52 : 0.66;
		slab([[x, y - h], [x + 16, y - h - 14], [x + w + 14, y - h - 14], [x + w, y - h]], ink(PAINT[l], t + 0.3), 0, 0.9);
		slab([[x + w, y - h], [x + w + 14, y - h - 14], [x + w + 14, y - 8], [x + w, y]], ink(PAINT[l], 0.14), 1.57, 0.4);
		rect(x, y - h, x + w, y, 4, fade(x, y, x + w, y - h * 0.6, PAINT[l], [[0, t + 0.14], [1, t - 0.16]]), h > w ? 1.57 : 0, 0.7);
		rect(x + 12, y - h + 10, x + w - 10, y - 10, 5, ink(iron_, 0.04), 0, 0.2);
	}
	// The board and its brackets
	rect(60, 0, 800, 30, 0, fade(0, 0, 0, 30, wood_, dark ? [[0, 0.66], [0.3, 0.5], [1, 0.24]] : [[0, 0.8], [0.3, 0.62], [1, 0.42]]), 0, 0.8);
	yield;
	// A clay pot
	shift(668, -96, 0, () => { lathe(22, 96, (y) => 60 - (y - 22) * 0.22, (u) => tone(coral_, 0.1 + (dark ? 0.52 : 0.62) * bell(u, -0.4, 0.55)), 0.7); lathe(0, 24, () => 67, (u) => tone(coral_, 0.16 + (dark ? 0.6 : 0.66) * bell(u, -0.4, 0.55)), 0.9); });
}
function shelves() {
	for (const [x, w, h, l, , , , , , , on] of GEAR) { const y = -on; line(x + 2, y - h + 3, x + 2, y - 4, 4, PAINT[l], 0.96, 1.2); line(x + 3, y - h, x + w - 2, y - h, 4.5, PAINT[l], 0.98, 1.3); }
	// Two feelers of the small red box
	rope('320,-124 304,-226', 7, iron_, 0.6, 0); rope('424,-124 442,-226', 7, iron_, 0.6, 0);
	many(60, () => lay(70 + rnd() * 720, 5 + rnd() * 22, 50 + rnd() * 60, 3.6, near(0.03), wood_, (dark ? 0.44 : 0.66) + near(0.2), 0.8));
	many(20, (i) => lay(78 + i * 37, 2, 46, 4.5, near(0.03), wood_, 0.92 + near(0.08), 1.3));
	// Cables that leave the shelf and hang along the wall
	rope('120,-6 84,30 78,200 104,420 90,668', 10, blue_, 0.5, 0); rope('246,-6 262,60 330,112 430,96 500,30 530,-4', 11, gold_, 0.6, 0);
}
// A heart-shaped leaf: a light and a shaded half, and a rib
function leaf(x, y, r, a, t) {
	const at = (u, v) => [x + (u * cos(a) - v * sin(a)) * r, y + (u * sin(a) + v * cos(a)) * r], half = (e) => curve([[-0.06, 0], [-0.2, e * 0.3], [0, e * 0.56], [0.4, e * 0.52], [0.8, e * 0.24], [1.14, 0], [0.5, e * -0.03]].map((q) => at(...q))), s = sin(a) * 0.3 + 0.1, g = cos(a) > 0 ? 1 : -1;
	for (const e of [-1, 1]) { shape(c, half(e), ink(leaf_, t + (e * g < 0 ? 0.17 : -0.14))); shape(f, half(e), way(a + e * 0.7, 0.8)); }
	RIB.push([...at(0, 0), ...at(1, 0), t, r, a]);
}
const RIB = [], VINES = ['690,-98 750,-106 786,-40 776,90 796,230 774,360 792,470', '650,-98 606,-150 560,-154', '660,-100 596,-70 588,60 604,160 590,230', '676,-104 690,-170 730,-200'];
function vines() {
	RIB.length = 0; seed = 99; VINES.forEach((v, n) => along(pts(v), 34, (x, y, a, u) => { const e = rnd() < 0.5 ? -1 : 1, r = (34 + rnd() * 16) * (1 - 0.4 * u), b = a + e * (0.9 + near(0.4)); leaf(x + cos(b) * 7, y + sin(b) * 7, r, lerp(b, 1.57, 0.3), (dark ? 0.5 : 0.56) + near(0.17) - (x > 740 ? 0.06 : 0)); })); }
function ribs() { for (const v of VINES) along(pts(v), 20, (x, y, a) => lay(x, y, 28, 4, a, leaf_, 0.3, 0.7)); for (const [x, y, u, v, t, r, a] of RIB) { line(x, y, u, v, 2.2, leaf_, t + 0.34, 1); lay(lerp(x, u, 0.45) - 3, lerp(y, v, 0.45) - r * 0.2, r * 0.5, 4, a - 0.4, leaf_, t + 0.28, 1.1, 0.3); } }

// On the desk: a lamp that bends, a mug, a screwdriver. y 0 is where they stand
const NECK = [330, -520], BEAM = 0.62;
function* things() {
	pool(190, 4, 150, 18, 0, 0.16); pool(660, 2, 120, 16, 0, dark ? 0.12 : 0.09);
	blob(c, 170, -8, 98, 18, 0, fade(74, 0, 266, 0, coral_, [[0, 0.24], [0.5, 0.8], [1, 0.14]]));
	yield;
	// The shade
	shift(...NECK, BEAM - 1.57, () => {
		lathe(-96, -58, (y) => 26, (u) => tone(coral_, 0.14 + 0.5 * bell(u, 0.3, 0.5)), 0.7, 0, BEAM - 1.57);
		lathe(-60, 66, (y) => 30 + 76 * sin(clamp((y + 60) / 126, 0, 1) * 1.5) ** 1.25, (u, y) => tone(coral_, 0.14 + (dark ? 0.5 : 0.62) * bell(u, 0.42, 0.42) + 0.26 * bell(u, 0.5, 0.1) + 0.12 * bell(u, -0.95, 0.12)), 0.8, 0, BEAM - 1.57);
		blob(c, 0, 66, 107, 40, 0, ink(coral_, 0.9)); blob(c, 0, 68, 98, 34, 0, ink(dark ? lamp_ : cream_, dark ? 0.35 : 0.5)); blob(f, 0, 68, 100, 36, 0, way(BEAM - 1.57, 0.4));
		if (dark) puff(0, 70, 76, lamp_, [[0, 1, 1], [0.4, 0.8, 0.9], [1, 0.5, 0]]);
		blob(c, 0, 76, 30, 26, 0, ink(lamp_, dark ? 1 : 0.7));
	});
	yield;
	// The mug
	shift(660, -128, 0, () => {
		blob(c, 0, 0, 66, 17, 0, ink(cream_, 0.9)); blob(c, 0, 3, 58, 12, 0, ink(wood_, 0.14)); blob(c, -12, 5, 30, 5, 0, ink(wood_, 0.5));
		lathe(0, 116, (y) => 66 - 7 * smooth(40, 116, y), (u, y) => { const g = 40 + 13 * sin(u * 7) + 8 * sin(u * 17), t = 0.1 + (dark ? 0.72 : 0.78) * bell(u, -0.4, 0.62) + 0.14 * bell(u, 0.96, 0.1); return tone(y < g ? cream_ : gold_, t * (y < g ? 1.05 : 0.86) - 0.2 * bell(y, g + 3, 4)); }, 0.5, 15);
	});
}
function thing() {
	// Springs, joints, light on the lamp
	rope('180,-40 104,-300', 12, iron_, 0.3, 0); rope('104,-300 262,-560', 12, iron_, 0.3, 0); rope('162,-40 84,-300', 13, iron_, 0.55, 0); rope('84,-300 244,-566', 13, iron_, 0.55, 0);
	along(pts('172,-80 104,-290 116,-340 210,-500'), 7, (x, y, a) => lay(x + 7, y, 15, 3.4, a + 1.2, iron_, 0.86, 1.1));
	for (const [x, y] of pts('170,-44 92,-300 252,-566')) { ring(x, y, 9, 9, 10, (a) => [18, 13, coral_, 0.3 + 0.5 * lit(a), 1, 0.3]); }
	const a = BEAM - 1.57, T = (x, y) => [NECK[0] + x * cos(a) - y * sin(a), NECK[1] + x * sin(a) + y * cos(a)];
	many(44, (i) => { const b = i / 44 * TAU, [x, y] = T(cos(b) * 105, 66 + sin(b) * 38); lay(x, y, 20, 6, atan2(cos(b) * 38, -sin(b) * 105) + a, coral_, dark ? 0.76 + 0.24 * sin(b) : 0.86, 1.2, 0.2); });
	many(9, (i) => { const [x, y] = T(44 + i * 3.4, -28 + i * 9); lay(x, y, 30, 8, a + 1.35, coral_, 0.97, 1.2); });
	rope('476,10 616,-6', 8, iron_, 0.7); rope('396,20 474,10', 30, coral_, 0.6);
	// The mug's ear, and light on it
	rope('722,-92 754,-96 770,-66 752,-36 718,-28', 21, gold_, 0.55, 0);
	many(6, (i) => lay(660 - 30 + near(1), -112 + i * 16, 24, 9 - i * 0.8, 1.57, i < 3 ? cream_ : gold_, 1, 1.1)); ring(660, -127, 64, 16, 26, (b) => [20, 5, cream_, 0.55 + 0.45 * lit(b), 1.2, 0.2]);
}

/* ── The room ── */
function* room() {
	const fill = (s) => { c.fillStyle = s; c.fillRect(0, 0, W, HI); };
	fill(fade(0, 0, W, 0, wall_, dark ? [[0, 0.4], [0.35, 0.28], [0.65, 0.3], [1, 0.2]] : [[0, 0.46], [0.3, 0.66], [0.7, 0.72], [1, 0.5]]));
	fill(fade(0, 0, 0, 700, wall_, [[0, dark ? 0.02 : 0.3, 0.6], [1, 0.3, 0]]));
	f.fillStyle = around(f, 430 * K, 660, 0.3, 0.4); f.fillRect(0, 0, W, HI);
	many(170, () => { const x = rnd() * W, y = rnd() * BACK, r = 50 + rnd() * 150; puff(x, y, r, wall_, [[0, (dark ? 0.34 : 0.66) + near(0.3), 0.22], [1, 0.3, 0]]); });
	yield;
	if (dark) {
		// The lamp's light on the wall, and a softer one behind the server
		puff(480 * K, BASE - 350 * K, 760 * K, wall_, [[0, 0.98, 0.8], [0.25, 0.8, 0.66], [0.55, 0.62, 0.36], [1, 0.4, 0]]);
		puff(sx - 60 * K, BASE - 590 * K, 720 * K, wall_, [[0, 0.74, 0.8], [0.5, 0.6, 0.45], [1, 0.4, 0]]);
	} else {
		// Morning sun through a window we do not see: panes of light on the plaster
		const panes = (X, Y, w, h, q) => many(9, (n) => { const i = n % 3, j = n / 3 | 0, p = (u, v) => [X + (u * w + v * h * 0.37) * K, Y + (v * h + u * w * 0.28) * K]; if (i < q) for (const e of [0, 0.03]) slab([p(i + e, j + e), p(i + 0.9 - e, j + e), p(i + 0.9 - e, j + 0.9 - e), p(i + e, j + 0.9 - e)], ink(wall_, 1, 0.5), 0.7, 0.9); });
		panes(sx - 360 * K, BASE - 1110 * K, 250, 250, 3); panes(250 * K, BASE - 670 * K, 200, 190, 2);
	}
}
function desk() {
	const near1 = (x) => dark ? 0.2 + 0.56 * bell(x, 620 * K, 420 * K) + 0.34 * bell(x, sx - 180 * K, 420 * K) : 0.66 + 0.1 * bell(x, sx - 300 * K, 400 * K), go = (k) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [i / 9, near1(i / 9 * W) * k]);
	rect(0, BACK, W, EDGE, 0, fade(0, 0, W, 0, wood_, go(1)), 0.02, 0.8);
	many(230, () => { const x = rnd() * W, y = lerp(BACK + 4, EDGE - 4, rnd()); blob(c, x, y, 40 + rnd() * 150, 2 + rnd() * 5, near(0.02), ink(wood_, near1(x) + near(0.22), 0.3)); });
	// Its front, with drawers
	rect(0, EDGE, W, HI, 0, fade(0, 0, W, 0, wood_, go(dark ? 0.34 : 0.96)), 0, 0.5);
	rect(0, EDGE, W, EDGE + 26, 0, fade(0, 0, W, 0, wood_, go(dark ? 0.62 : 1.06)), 0, 0.8);
	rect(0, EDGE + 26, W, EDGE + 36, 0, ink(wood_, dark ? 0 : 0.52), 0, 0.3);
	rect(0, EDGE - 4, W, EDGE + 4, 0, fade(0, 0, W, 0, wood_, go(1.35)), 0, 1);
	for (const x of [130 * K, sx - 590 * K]) { rect(x, EDGE + 48, x + 600 * K, HI + 40, 0, fade(0, 0, W, 0, wood_, go(dark ? 0.5 : 1.04)), 0, 0.7); rect(x + 250 * K, EDGE + 72, x + 350 * K, EDGE + 86, 5, ink(gold_, dark ? 0.5 : 0.6), 0, 1); }
}

let spin = 0, visit = 12, peek = 0, run = 0, hue = [0, 0, 0], lights = [], wake = 0;
oil({
	picture(d, w, k) {
		[wall_, wood_, mint_, lamp_, iron_, fur_, coral_, cream_, leaf_, gold_, blue_, pink_] = PAINT = d ? NIGHT : NOON; W = w; K = k; dark = d;
		// On a phone the whole scene is a small one beside the title
		BASE = k < 0.3 ? 288 : 1150; BACK = BASE - 72 * k; EDGE = BASE + 42 * k; SHELF = BASE - 740 * k; sx = W - lerp(312, 420, smooth(2320, 2540, W)) * K;
		const fine = [[22, 7, 3, 0.5, 0.15, 0.1], [14, 4.6, 4, 0.9, 0.2, 0.13], [10, 3.2, 2, 1, 0.2, 0.1, { fine: 1 }]], art = (go, passes = fine) => ({ paint(a, b) { c = a; f = b; return go(); }, passes }), S = (name, at, x, y, w, h, coats, sprite) => ({ name, sprite, at, x, y, w, h, coats }), foot = [sx, BASE], up = [sx, BASE + (TOP - 8) * k], board = [0, SHELF], left = [0, BASE];
		return {
			ground: d ? '3a1c26' : 'd2aea0',
			light: { angle: 0.6, relief: d ? 1 : 0.6, reach: 240, bare: d ? 0.7 : 0.4 },
			sheets: [
				{ name: 'a', solid: true, coats: [art(room, [[140, 40, 3, 0.3, 0.3, 0.1], [80, 20, 2.6, 0.5, 0.35, 0.11], [44, 9, 1.8, 0.6, 0.4, 0.13]]), art(desk, [[90, 12, 4, 0.5, 0.04, 0.12], [50, 6, 5, 0.9, 0.06, 0.16]])] },
				S('b', board, 50, -260, 770, 930, [art(shelf), { dabs: shelves }]),
				S('c', board, 520, -260, 360, 780, [art(vines), { dabs: ribs }], true),
				S('d', left, 40, -680, 780, 730, [art(things), { dabs: thing }]),
				S('e', foot, -500, -650, 840, 880, [art(server), { dabs: wear }, { dabs: cords }]),
				S('f', [0, 0], -114, -114, 228, 228, [art(blades)], true),
				S('g', foot, FX - 130, FY - 130, 260, 260, [{ dabs: guard }], true),
				S('h', [0, 0], -50, -60, 100, 70, [art(mouse), { dabs: mice }], true),
				S('i', up, -260, -190, 470, 280, [art(cat), { dabs: fur }], true),
				S('j', up, 110, -90, 60, 50, [{ dabs: eye }], true),
				S('k', up, -280, -30, 130, 290, [{ dabs: tail }], true)
			]
		};
	},
	// Kind 3 breathes, kind 4 swings like a tail. Z[3]: where the cat lies, breath, swing
	move: `vec2 q=(p-Z[3].xy)/Z[2].w;if(k==3.)return vec2(-q.x*.01,-5.)*Z[3].z*smoothstep(0.,-120.,q.y)*smoothstep(70.,-40.,q.x)*Z[2].w;
if(k==4.){float y=max(q.y,0.)/230.;return vec2(y*y*Z[3].w*Z[2].w,0);}return vec2(0);`,
	// Z[0]: the server's glow: where, how far, how much. Z[1]: its color, and how much the shelf glows. Z[2]: where the shelf is, by day or night, scale
	tint: `vec2 a=(p-Z[0].xy)/Z[0].z,b=(p-Z[2].xy)/(Z[0].z*.8);float g=Z[0].w*exp(-dot(a,a))+Z[1].w*exp(-dot(b,b));
return Z[2].z>.5?c+(c*1.1+.05)*Z[1].xyz*g*(1.-c*.7):mix(c,c*(.52+.66*Z[1].xyz),min(.8,g*.8));`,
	frame(o) {
		// During a switch the picture that is shown keeps its light
		const next = dark, z = K < 0.3 ? 1 : lerp(0.72, 1, smooth(2320, 2540, W)); dark = o.dark;
		const T = o.T, t = o.think, w = o.write, end = smooth(0, 0.8, o.since) * smooth(GREEN_TIME + 1.6, GREEN_TIME, o.since);
		run += o.dt * WAVE_SPEED;
		spin += o.dt * FAN_SPEED * (0.5 + 1.2 * t + 4.6 * w + end);
		// Every light has a beat of its own, flickers, runs in a wave, or is green
		LED.forEach(([x, y, kind, row, where], i) => {
			const own = hash(i, 3), rest = 0.42 + 0.3 * sin(T * (0.3 + own * 0.9) + own * 40), wild = hash(i, floor(T * 5 + own * 9)) > 0.5 ? 1.25 : 0.1, u = (where ? x / 330 + y / 520 : row / 3.4 + x / 330) - run * 0.62, wave = 0.05 + 1.75 * smooth(0.1, 0.9, cos(u * TAU));
			let b = lerp(lerp(rest, wild, t), wave, w);
			const g = end * smooth(0, 0.5, o.since - (where ? x / 700 : (4 - row) * 0.12));
			b = lerp(b, 1.2, g);
			lights[i] = (lights[i] || 0) + (b - (lights[i] || 0)) * min(1, o.real * 14);
			const k = g > 0.4 ? 3 : [3, 1, 2, 3, 0, 1, 2][kind];
			LED[i].k = k;
		});
		const busy = max(t * 0.7, w, end), fk = end > 0.3 ? 3 : w > 0.4 ? floor(T * 0.5) % 4 : 1, S = [sx + 40 * K, BASE - 330 * K];
		hue = hue.map((h, j) => h + (tone(LAMPS[fk], 0.66)[j] / 255 - h) * min(1, o.real * 2.5));
		const glow = GLOW * (0.06 + (0.46 * busy + 0.3 * w) * (1 + (0.1 + 0.2 * w) * sin(T * 3)) + 0.34 * end);
		const swing = (9 * sin(T * 0.8) + 5 * sin(T * 0.37)) * TAIL * (1 + 0.8 * w), cy = BASE + (TOP - 8) * K;
		o.Z.set([...S, (440 + 120 * end) * K, glow, ...hue, glow, 340 * K, SHELF - 90 * K, +dark, K, sx, cy, (0.5 + 0.5 * sin(T * 1.25)), swing]);
		o.draw('a'); o.draw('b'); o.draw('d');
		const lamp = (x, y, k, b, s) => { b *= LIGHTS; s *= 0.8 + 0.42 * b; lay(x, y, s * 9, s * 7, 0.5, LAMPS[k], 0.5, -0.24 * min(1.3, b)); lay(x, y, s * 3.4, s * 2.8, -0.4, LAMPS[k], 0.56, -0.5 * min(1.3, b)); lay(x, y, s * 1.5, s * 1.1, 0, LAMPS[k], 0.1 + 0.62 * min(b, 1.1), 0.9); if (b > 0.45) lay(x - 1, y - 1, s * 0.8, s * 0.55, 0.3, LAMPS[k], 0.6 + 0.34 * b, 1.3); };
		begin(0, SHELF);
		LED.forEach((q, i) => { if (q[4]) lamp(q[0], q[1], q.k, lights[i], 11); });
		// Steam
		many(16, (i) => { const u = (i / 16 + T * 0.05) % 1, x = 655 + sin(u * 7 + T * 0.4) * 26 * u, y = (BASE - SHELF) / K - 140 - u * 210; lay(x, y, 70, 26 + 22 * u, -1.57 + 0.6 * cos(u * 7 + T * 0.4), cream_, dark ? 0.94 : 0.55, -0.17 * sin(u * PI)); });
		o.dabs(list);
		o.draw('c', { pivot: [670 * K, SHELF - 90 * K], x: 670 * K, y: SHELF - 90 * K, turn: 0.008 * sin(T * 0.5) });
		// The server, smaller in a narrow window
		o.at = [W * (1 - z), BASE * (1 - z), z]; o.hero = 1;
		// The mouse comes out now and then, and when the AI thinks
		if (MOUSE_EVERY > 0) { if ((visit -= o.dt) < -7) visit = MOUSE_EVERY * (0.6 + hash(T, 1)); peek += ((visit < 0 || t > 0.5 ? 1 : 0) - peek) * min(1, o.dt * 1.6); }
		o.draw('e');
		if (peek > 0.02) o.draw('h', { pivot: [0, 0], x: sx + (-120 + 22 * sin(T * 0.5) - 60 * (1 - peek)) * K, y: BASE + (bay(4) + 46) * K, alpha: smooth(0.1, 0.7, peek), turn: 0.06 * sin(T * 2.3) });
		begin(...[sx + FX * K, BASE + FY * K]);
		// Light behind the fan
		const fb = (0.3 + 1.1 * busy) * LIGHTS * (1 + 0.16 * sin(T * 2));
		ring(0, 0, 74, 74, 16, () => [96, 62, LAMPS[fk], 0.5, -0.24 * fb]);
		o.dabs(list);
		o.draw('f', { pivot: [0, 0], x: sx + FX * K, y: BASE + FY * K, turn: spin });
		o.draw('g');
		begin(sx, BASE);
		LED.forEach((q, i) => { if (!q[4]) lamp(q[0], q[1], q.k, lights[i], 17); });
		if (w > 0.05 && K > 0.3) CORDS.forEach((q, i) => { const p = curve(pts(q), 1); many(4, (j) => { const u = (run * 0.5 + j / 4 + i * 0.37) % 1 * (p.length - 2), n = floor(u), [x, y] = p[n], [X, Y] = p[n + 1], g = (...a) => lay(lerp(x, X, u - n), lerp(y, Y, u - n), a[0], a[1], atan2(Y - y, X - x), LAMPS[i], ...a.slice(2)); g(120, 62, 0.5, -0.4 * w); g(64, 19, 0.6, -w); g(40, 10, 0.95, w); }); });
		ring(-172, -238, 25, 25, 12, () => [16, 5, LAMPS[3], 0.45 + 0.35 * busy, 0.9]); lay(-172, -238, 36, 32, 0, LAMPS[3], 0.4 + 0.2 * busy, 0.8);
		o.dabs(list);
		o.draw('i', { kind: 3 });
		// At the end it opens one eye
		wake = smooth(0.8, 1.3, o.since) * smooth(5.2, 4.6, o.since);
		if (wake > 0) o.draw('j', { alpha: wake });
		o.draw('k', { kind: 4 });
		o.at = [0, 0, 1]; o.hero = 0; dark = next;
	}
});
many(5, (i) => many(i < 4 ? 6 : 3, (j) => LED.push([-17 + j * 31 + (i > 3) * 93, bay(i) + 25, (i * 3 + j * 2 + i * j) % 7, i, 0])));
