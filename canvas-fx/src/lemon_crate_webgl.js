/**
 * Title: Lemon Crate (WebGL)
 * Description: An oil painting of a crate of lemons. The light sways while the AI thinks, lemons fill the crate while it writes, and one rolls out at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const FLICKER      = 1;    // how much the candle flickers (0-3)
const SWAY         = 1;    // how much leaves stir (0-3)
const LEMON_EVERY  = 3.5;  // seconds between new lemons (1-20)
const KEEP_LEMONS  = 40;   // seconds they stay afterward (5-600)
const ROLL_OUT     = 1;    // a lemon rolls out at the end: 1 yes, 0 no (0-1)
const DRAUGHT      = 1;    // a breath of air now and then (0-3)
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
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = s.match(/.{4}/g).map((q) => [...atob(q)].map((v) => v.charCodeAt()))), f = clamp(t, 0, 1) * (l.length - 1), i = min(max(0, l.length - 2), floor(f)); return l[i].map((v, k) => lerp(v, (l[i + 1] || l[i])[k], f - i)); };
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
const puff = (c, x, y, r, l, list) => blob(c, x, y, r, r, 0, stops(c.createRadialGradient(x, y, 0, x, y, r), l, list));
// Colors that run from one point to another, as a fill
const fade = (c, x0, y0, x1, y1, l, list) => stops(c.createLinearGradient(x0, y0, x1, y1), l, list);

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
float t=s.z,hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(.25+.5*min(1.,t*1.5));
vec3 o=mix(a,b,smoothstep(.4,.75,ns(vec2(v*2.6+S,u*1.6-S)))*.8)*(.95+.1*hair);
// Wet in wet: the paint takes on what lies under it
if(N.x>0.){vec4 l=texture(C,px/X.x/R.zw);if(a.r<0.){al*=l.a;ha=al*.5;hi=0.;}o=mix(o,l.xyz/max(l.a,.01),a.r<0.?1.:N.x*smoothstep(.5,.9,l.a));}
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,ha*X.z,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*Y.z;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2(a*p.x-b*p.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=step(.5,O.w)*c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
float k=K.w*smoothstep(p.x<K.x?N.w:Y.w,-40.,d);k*=1.-min(1.,h.z)*Y.z;k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(130.,50.,Y.y-p.y));
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { at: [0, 0, 1], W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16) };
	let canvas, gl, w, h, dpr = 1, px = 1, column = null, progs = null, job = null, pic = null, all = null, old = null, fade = 0, last = 0, held = 0, band = null, calmTex = null;
	const kit = [];  // the small canvases, kept for the next coat
	const F4 = new Float32Array(512), made = [];

	function program(v, f) {
		const p = gl.createProgram();
		for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
		gl.linkProgram(p);
		return p;
	}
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more }, put = (k, ...v) => gl.uniform4f(u[k], ...v);
		gl.useProgram(u.p);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, 0, q.fine || 0, turn);
		put('X', s.px, 1, s.hero || 0, 0);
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
			const a = s.at, z = a ? max(0.6, K) : 1;
			if (a) { s.x = a[0] + s.x * K; s.y = a[1] + s.y * K; s.w *= K; s.h *= K; }
			Object.assign(s, pair(ceil(s.w * s.px), ceil(s.h * s.px))); P.by[s.name] = s; made.push(s);
			into(s);
			const g = s.solid ? rgb(P.ground) : null;
			gl.clearBufferfv(gl.COLOR, 0, g ? [g[0] / 255, g[1] / 255, g[2] / 255, 1] : [0, 0, 0, 0]);
			gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, g ? 1 : 0]);
			yield 1;
			for (const c of s.coats) {
				if (c.paint) {
					const q = (a ? 1 : 0.5) * px, tw = ceil(s.w * q), th = ceil(s.h * q), cc = small(0, tw, th), cf = small(1, tw, th);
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
				if (c.dabs) { begin(...a); c.dabs(); for (let i = 0; i < list.length; i += 600) { into(s); dabs(s, list.slice(i, i + 600)); yield; } }
			}
			gl.deleteTexture(s.c); gl.deleteTexture(s.g); s.c = s.g = null;
		}
		// What the calm ground is made of: the picture, as soft as fog
		small(0, 20, 10).drawImage(kit[2], 0, 0, 20, 10);
		const tex = texture(0, 0, kit[0]);
		made.length = 0;
		return () => {
			if (pic) { drop(old); old = all; all = null; fade = 1; pic.sheets.forEach(drop); gl.deleteTexture(calmTex); }
			calmTex = tex; pic = P; o.W = W;
		};
	}
	function start() {
		if (!gl || !w || !h || gl.isContextLost()) return;
		made.forEach(drop); made.length = 0;
		const W = w / (h / HI);
		job = build(want, W, clamp(W / 2350, 0.42, 1));
	}
	let want = true;
	function work() {
		// The first picture has nothing to hold up
		const now = performance.now(), until = now + (pic ? 9 : 50);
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
	o.draw = (name, { x = 0, y = 0, turn = 0, alpha = 1, kind = 0, pivot = null } = {}) => {
		const s = pic.by[name], u = progs.sheet, [a, b, z] = o.at;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, 0, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		gl.uniform4f(u.O, (pivot ? x : s.x + x) * z + a, (pivot ? y : s.y + y) * z + b, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, z, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list, hero) => { const [a, b, z] = o.at; screen.hero = hero; if (list.length) dabs(screen, list.map((d) => [d[0] * z + a, d[1] * z + b, d[2] * z, d[3] * z, ...d.slice(4)])); };
	let screen;

	// Half the width of the text. In a narrow window the column is said to be narrower than it is
	function textHalf() {
		if (!column) return min(w / 2, 464);
		const area = column.right - column.left, room = min(column.x - column.left, column.right - column.x), said = 2 * ((room - max(56, area * 0.08)) / 1.2 - 56);
		return min(room, abs(column.width - said) < 2 || column.width === 320 ? 464 : column.width / 2);
	}
	function frame(now) {
		requestAnimationFrame(frame);
		if (gl.isContextLost()) return;
		if (job) try { work(); } catch (x) { console.error(x.message); job = null; }
		if (!pic || now - held < 1000 / MAX_FPS - 4) return;
		held = now;
		const real = last ? min((now - last) / 1000, 0.1) : 0;
		last = now;
		o.real = real; o.dt = real * SPEED * (o.reduced ? 0.25 : 1); o.T += o.dt;
		const s = o.reduced ? 'idle' : o.state, ease = (v, to, k) => v + (to - v) * min(1, real * k);
		o.write = ease(o.write, s === 'writing' ? 1 : 0, 0.9);
		o.think = ease(o.think, s !== 'writing' && s !== 'idle' ? 1 : 0, 0.9);
		o.since += real;
		const S = h / HI, c = column, half = textHalf() / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, near0 = half - 130 * smooth(800, 300, hi - cx - half), goal = [cx, cx - lo - half < 60 ? cx - lo : near0, hi - cx - half < 60 ? hi - cx : near0];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
o.left = lo; o.hi = band[0] + half; o.room = o.W - band[0] - 464 / S;
		if (!all) all = pair(canvas.width, canvas.height);
		screen = { x: 0, y: 0, w: o.W, h: HI, px: canvas.width / o.W };
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		gl.useProgram(u.p);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		gl.uniform4f(u.X, canvas.width, canvas.height, pic.dark ? 1.9 : 0, m.bare);
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		const q = pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55];
		gl.uniform4f(u.V, q[0], q[1], q[2], q[3]);
		gl.uniform4f(u.Y, o.W, HI, o.W > 1000 && o.W - o.hi < 60 ? 0.66 : 0.92, clamp((o.W - o.hi) * 0.6, 290, 430));
		gl.uniform4f(u.N, ...xyz(pic.ground).map((v) => v / 255), m.reach);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		if (fade > 0 && (fade -= real * 1.8) <= 0) { drop(old); old = null; }
	}

	self.onmessage = (e) => {
		const d = e.data;
		switch (d.type) {
			case 'init':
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
				break;
			case 'resize':
				w = d.width; h = d.height; dpr = d.dpr || 1; band = null;
				if (gl) { size(); start(); }
				break;
			case 'theme':
				if (want !== (d.dark !== false)) { want = !want; if (gl) start(); }
				break;
			case 'motion':
				o.reduced = !!d.reducedMotion;
				break;
			case 'layout':
				if (d.column) column = d.column;
				break;
			case 'activity':
				if (pic && !o.reduced) { if (d.state === 'idle' && o.state !== 'idle' && d.ended === 'done') o.since = 0; if (d.state !== o.state && theme.change) theme.change(o, d.state, d.ended); }
				o.state = d.state;
				break;
		}
	};
}
/* ══════════ end of OIL ══════════ */


// The paints, each from deep to pale
const NIGHT = {
	wall: '020a08 05160f 0a2519 123a27 20553a 3f7a4e 86a25a', glow: '143a22 4e6a2c b89a3c f2cf70', stone: '060b0c 101a1c 223032 415150 7d8068 bfa870 f0d898', lemon: '0e1206 302e08 68540a aa7c0a dea610 f8ce2c ffe566 fff6c4',
	wood: '0c0704 26140a 4a2810 7a4a1e ae7634 dca658 f8d898', green: '04100a 0c2414 1c4420 3a6a2a 6e9638 aec45c e8eca0', glaze: '081214 182a30 3a5054 768680 b6b496 e8dcb0 fff6d8', blue: '081024 122850 2a5090 6a94c0', linen: '14140e 3a3826 72694a ac9c70 dccb9a fbefcc'
};
const NOON = {
	...NIGHT,
	wall: '8ea096 a9b9ac c0ccbe d3dccc e2e8d9 eef1e4 fbfaee', glow: 'd6dcc4 f2eccc fff8e0 fffdf0', stone: '5c6a6a 84908c a8b0a8 c6cabc dfdfcd f0ebd8 fffaea', lemon: '4a4c0c 7e720e b48e10 dcb014 f2cc24 fbe14c ffef8c fffad4',
	wood: '3a2414 643e20 926030 b98648 d8ac6c eecd94 fdebc4', green: '10281a 1e4424 356a2c 5a8c34 8cb048 c0d474 eef4bc', glaze: '5c7078 8aa0a4 b4c4c2 d4ddd4 ebeee0 f9f8ec fffef8', blue: '142c5c 24509a 4a7cc0 9cbce0', linen: '7c7c68 a4a28a c6c2a6 e0dcc2 f2eeda fffcf0'
};

const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
let phone, TOP, C, W, K, dark, gx, lx, list = [], ox = 0, oy = 0, L;
const BASE = 1172, EDGE = 1226;  // foot of the crate, back and front edge of the stone table
// A list of strokes, measured from a place in the picture's scale. lay() adds one
const begin = (x, y) => { ox = x; oy = y; list = []; };
const lay = (x, y, l, w, a, t, h = 0.8, b = 0) => list.push([ox + x * K, oy + y * K, max(2, l * K), max(1.6, w * K), a, t.map((c) => min(c, 252)), h, b]);
const pool = (c, x, y, w, h, a = 0.3) => many(6, (i) => blob(c, x, y, w * (1 - i * 0.09), h * (1 - i * 0.1), 0.02, ink(C.green, 0, a)));
// Strokes in a ring. go() gives length, width, color and the rest
const ring = (x, y, rx, ry, n, go) => many(n, (i) => { const a = i / n * TAU, [l, w, t, h, b] = go(a, i); lay(x + cos(a) * rx, y + sin(a) * ry, l, w, atan2(cos(a) * ry, -sin(a) * rx), t, h, b); });
const slab = (c, f, s, fill, a, th) => { shape(c, s, fill); shape(f, s, a.map ? a[0] : way(a, th)); };
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/* Lemons. Each: place, size, where the tip points, how long it looks (under 1: we look at its end), green */
const RIM = -292;
const make = (s, k) => leaves(s).map(([x, y, r, a, s, g = 0], i) => ({ x, y: y + RIM, r, a, s, g, k: i * 1.7 + k, o: [] }));
let more, pile, front, lone, roll, hang;
// How far out a place on a lemon is (1 = its outline), and the place along its axis
function spot(q, x, y) {
	const d = x - q.x, e = y - q.y, a = cos(q.a), b = sin(q.a), u = (d * a + e * b) / q.r, v = (e * a - d * b) / q.r;
	return [hypot(u, v) / edge(q, atan2(v, u)), u, v];
}
const edge = (q, p) => (1 + 0.27 * exp(-((p / 0.2) ** 2)) + 0.055 * exp(-(((PI - abs(p)) / 0.24) ** 2)) + 0.014 * sin(p * 3 + q.k)) / hypot(cos(p) / q.s, sin(p) / 0.86);
// The light on it: 0 deep shade, 1 the brightest. Lemons in front throw soft shade on it, and lit ones give some back
function shine(q, x, y) {
	const [p, u, v] = spot(q, x, y), z = sqrt(max(0, 1 - p * p)), d = (x - q.x) / q.r, e = (y - q.y) / q.r, m = p / max(0.01, hypot(d, e)), N = q.l || L, l = d * m * N[0] + e * m * N[1] + z * N[2];
	let s = 0;
	for (const n of q.o) s = max(s, smooth(1.55, 0.92, hypot(x - n.x - n.r * 0.16, y - n.y - n.r * 0.1) / n.r));
	if (q.in) s = max(s, smooth(RIM - 34, RIM + 4, y) * 0.8);
	const lit = smooth(-0.34, 0.98, l);
	let t = (dark ? 0.1 : 0.2) + (dark ? 0.79 : 0.64) * lit * (1 - s * 0.62) - s * (dark ? 0.07 : 0.1);
	// Yellow light from the neighbors, low on the shaded side
	t += 0.17 * smooth(0.55, 0.9, p) * smooth(0.1, -0.7, l) * (1 - s * 0.5);
	// The ring around the tip, and the tip itself
	t += -0.15 * exp(-(((u - q.s * 0.86) / 0.09) ** 2)) * smooth(0.5, 0.1, abs(v)) + 0.02 * sin(u * 9 + v * 5 + q.k);
	return [t * (dark ? 1 - 0.22 * smooth(0, 800, q.x) : 1), p, u, v, lit * (1 - s), q.a + atan2(-v * u, 1.15 - min(1, u * u))];
}
const peel = (q, t, u) => { const g = tone(C.green, t), k = q.g * smooth(0.5, -0.9, u * (q.k % 2 > 1 ? 1 : -1)) + 0.16 * smooth(0.5, 0.15, t); return tone(C.lemon, t).map((c, i) => lerp(c, g[i], k)); };
function outline(q, k = 1) { const s = []; many(60, (i) => { const p = i / 60 * TAU - PI, r = edge(q, p) * q.r * k; s.push([q.x + r * cos(p + q.a), q.y + r * sin(p + q.a)]); }); return s; }
function fruit(c, f, q) {
	const s = outline(q), R = q.r * 1.4;
	// Soft shade around it, on what lies behind
	shape(f, s, way(q.a, 0.8));
	shape(c, s, css(peel(q, 0.3, 0)));
	c.save(); c.clip();
	for (let x = q.x - R; x < q.x + R; x += 3.5) for (let y = q.y - R; y < q.y + R; y += 3.5) {
		const [t, p, u, , l, a] = shine(q, x, y);
		if (p > 1.08) continue;
		c.fillStyle = css(peel(q, t, u)); c.fillRect(x, y, 4, 4);
		f.fillStyle = way(a, 0.16 + 0.7 * l); f.fillRect(x, y, 4, 4);
	}
	c.restore();
}
// The skin: thick dabs with a small dark pit beside them where the light falls, the highlight, the two ends
function pebbles(q) {
	const gone = (x, y) => q.in && y > RIM - 3 || q.o.some((n) => spot(n, x, y)[0] < 1.03);
	for (let i = 0; i < 150; i++) {
		const p = rnd() * TAU, m = sqrt(rnd()) * 0.93 * q.r, x = q.x + cos(p) * m * q.s, y = q.y + sin(p) * m, [t, e, u, , l, a] = shine(q, x, y);
		if (e > 0.94 || gone(x, y) || rnd() > 0.25 + l) continue;
		const b = near(0.06);
		if (l > 0.35) lay(x + 3.2, y + 3, 6 + rnd() * 4, 4, a + near(0.8), peel(q, t - 0.13, u), 0.4);
		lay(x, y, 8 + rnd() * 10, 5 + rnd() * 2.6, a + near(0.5), peel(q, t + b + (l > 0.5 ? 0.05 : 0), u), 0.3 + l * 1.1, near(0.7));
	}
	const N = q.l || L;
	many(16, (i) => { const x = q.x + (N[0] * 0.62 + near(0.2)) * q.r, y = q.y + (N[1] * 0.62 + near(0.17)) * q.r, [t, e, , , l, a] = shine(q, x, y); if (e < 0.9 && !gone(x, y)) lay(x, y, 7 + rnd() * 9, 4.5 + rnd() * 2, a + near(0.5), tone(C.lemon, min(1, t + 0.1 + 0.15 * rnd() * l)), 1.4, near(0.6)); });
	// The stem end: a small green star in a dent. On a lemon that looks at us, the tip
	const inner = q.s < 0.96, e = inner ? 0.42 : -q.s * 0.9, x = q.x + cos(q.a) * e * q.r, y = q.y + sin(q.a) * e * q.r;
	if (!gone(x, y)) {
		const [t] = shine(q, x, y);
		const w = inner ? 14 : 8; ring(x, y, w, w, 9, (p) => [13, 5, peel(q, t - 0.08 - 0.1 * cos(p - 0.7) * (inner ? -1 : 1), 0), 0.9, 0.7]);
		if (inner) many(5, (i) => lay(x + near(5), y + near(5), 10, 6, near(1.5), peel(q, t + 0.13, 0), 1.3, 0.5));
		else many(6, (i) => lay(x + near(3), y + near(3), 9, 4, i * 1.05, tone(i % 2 ? C.wood : C.green, t * 0.7), 0.3));
	}
}
// Everything that lies over a lemon is known to it
function heap(rows) { const all = [].concat(...rows); all.forEach((q, i) => { q.o = all.slice(i + 1).filter((n) => hypot(n.x - q.x, n.y - q.y) < (n.r + q.r) * 1.5); }); }

/* Leaves: broad, folded along the midrib, one half in the light. [x, y, long, wide, angle, bend, light] */
const rib = ([x, y, l, , a, b]) => { const s = [[x, y, a - b]]; for (let i = 1; i < 13; i++) { const d = a + b * (i / 6 - 1); x += cos(d) * l / 12; y += sin(d) * l / 12; s.push([x, y, d]); } return s; };
const wide = (q, i) => q[3] * 0.5 * sin(PI * (i / 12) ** 0.78) ** 0.85;
const facing = (q, e) => -sin(q[4]) * e * L[0] + cos(q[4]) * e * L[1] > 0 ? 1 : 0;
function leaf(c, f, q) {
	const m = rib(q);
	for (const e of [-1, 1]) {
		const h = facing(q, e), s = m.map(([x, y]) => [x, y]).concat(m.map(([x, y, d], i) => [x - sin(d) * e * wide(q, i), y + cos(d) * e * wide(q, i)]).reverse()), t = q[6] * (h ? 0.8 : 0.42) + (dark ? 0.02 : 0.1);
		slab(c, f, s, fade(c, q[0], q[1], m[12][0], m[12][1], C.green, [[0, t * 0.7], [0.45, t * 1.1], [1, t * 0.85]]), q[4] + e * 0.75, h ? 0.9 : 0.45);
	}
}
function veins(q) {
	const m = rib(q);
	for (const e of [-1, 1]) {
		const h = facing(q, e), t = q[6] * (h ? 0.84 : 0.4) + (dark ? 0.02 : 0.1);
		for (let i = 1; i < 11; i++) {
			const [x, y, d] = m[i], w = wide(q, i), a = d + e * 0.8, u = x - sin(d) * e * w * 0.48 + cos(d) * w * 0.3, v = y + cos(d) * e * w * 0.48 + sin(d) * w * 0.3;
			lay(u, v, w * 0.92, q[2] * 0.07, a, tone(C.green, t + near(0.07) + (h ? 0.1 * sin(i * 0.5) : 0)), h ? 1 : 0.5, -e * 0.3);
			if (i % 2) lay(u, v, w * 0.85, 2.2, a, tone(C.green, t + (h ? 0.16 : 0.1)), 0.6, -e * 0.3);
			// The rim catches the light
			if (h) lay(x - sin(d) * e * w * 0.93, y + cos(d) * e * w * 0.93, q[2] * 0.2, 3, d + e * (0.5 - i / 11) * 0.7, tone(C.green, min(1, t + 0.15)), 0.8);
		}
	}
	many(12, (i) => { const [x, y, d] = m[i]; lay(x, y, q[2] * 0.2, 4.8 - i * 0.28, d, tone(C.green, q[6] * 0.95 + 0.06), 1); });
}
const leaves = (s) => s.split(' ').map((q) => q.split(',').map(Number));
// Leaves of the heap, and the sprig that hangs over the boards
const SPRIG = leaves('118,-384,150,66,-2.75,0.3,0.8 556,-376,150,64,-0.5,0.35,0.66 236,-300,150,70,2.3,-0.4,0.75 262,-296,172,76,1.32,0.3,0.86 286,-302,140,62,0.5,0.45,0.6');
const TWIGS = [[0, -330, -36, -560, -130, -700], [10, -330, 30, -600, 20, -830], [20, -330, 90, -520, 200, -640], [0, -330, -70, -450, -190, -500]];
const bow = (q, t) => [0, 1].map((i) => lerp(lerp(q[i], q[i + 2], t), lerp(q[i + 2], q[i + 4], t), t));
let bush;
function grow() {
	bush = [];
	TWIGS.forEach((q, j) => { many(6, (i) => { const t = 0.36 + i * 0.128, [x, y] = bow(q, t), [u, v] = bow(q, t + 0.02), a = atan2(v - y, u - x), e = i == 5 ? 0 : i % 2 ? 1 : -1, d = a + e * (0.85 + near(0.2)), l = 146 + near(26); bush.push([x, y, l, l * 0.44, d, near(0.45), clamp((dark ? 1.02 - hypot(x - FLAME[0], y - FLAME[1]) / 620 : 0.68 - cos(d - 0.8) * 0.16) + near(0.12), 0.2, 0.95)]); }); });
}
function stems() {
	for (const q of TWIGS) many(26, (i) => { const t = i / 25, [x, y] = bow(q, t), [u, v] = bow(q, t + 0.02), a = atan2(v - y, u - x); lay(x, y, 50, 8 - t * 4, a, tone(C.wood, 0.3), 0.8); });
}
function bushes() {
	bush.forEach(veins);
	// Blossoms: five thick white petals and a yellow heart
	for (const [x, y, r] of [[-96, -628, 1], [-128, -606, 0.8], [118, -574, 1.1], [34, -742, 0.9]]) {
		many(5, (i) => { const a = i * 1.257 + x; for (const e of [0, 1]) lay(x + cos(a) * 15 * r, y + sin(a) * 14 * r, 27 * r, (e ? 8 : 14) * r, a, tone(C.linen, (e ? 0.9 : 0.66) - 0.12 * sin(a)), 1.1, 0.3); });
		many(5, (i) => lay(x + near(4), y + near(4), 7, 4, i, tone(C.lemon, 0.75), 1.3));
	}
}

/* The room */
function* room(c, f) {
	c.fillStyle = fade(c, 0, 0, W, 0, C.wall, dark ? [[0, 0.3], [0.3, 0.34], [0.55, 0.2], [0.8, 0.24], [1, 0.1]] : [[0, 0.42], [0.35, 0.72], [0.7, 0.7], [1, 0.56]]); c.fillRect(0, 0, W, HI);
	c.fillStyle = fade(c, 0, 0, 0, 700, C.wall, [[0, dark ? 0 : 0.4, 0.7], [1, 0.3, 0]]); c.fillRect(0, 0, W, HI);
	f.fillStyle = way(0.7, 0.3); f.fillRect(0, 0, W, HI);
	if (dark) {
		// The candle's round glow on the wall, and a faint green one behind the lemons
		puff(c, gx + 420 * K, 620, 620 * K, C.wall, [[0, 0.74, 0.7], [0.5, 0.6, 0.35], [1, 0.4, 0]]);
		const x = lx + FLAME[0] * K, y = 1122 + FLAME[1] * K;
		puff(c, x, y, 640 * K, C.glow, [[0, 0.72, 0.9], [0.12, 0.56, 0.75], [0.35, 0.34, 0.5], [0.7, 0.1, 0.2], [1, 0, 0]]);
	}
	yield;
	many(130, (i) => { const x = rnd() * W, y = rnd() * TOP, r = 40 + rnd() * 150; puff(c, x, y, r, C.wall, [[0, (dark ? 0.28 : 0.68) + near(dark ? 0.26 : 0.24), 0.15], [1, 0.3, 0]]); if (!dark || rnd() < 0.5) blob(f, x, y, r, r * 0.5, rnd() * 3, way(0.7 + near(1), 0.15 + rnd() * 0.4)); });
}
// The sun through an arched window, slanting over the wall
function sun(c) {
	c.transform(K, 0.18, 0.2 * K, 0.92, gx + 230 * K, 30);
	many(5, (q) => { const r = 290 - q * 5; c.beginPath(); c.arc(0, 300, r, PI, 0); c.lineTo(r, 980); c.lineTo(-r, 980); c.fillStyle = ink(C.glow, 0.84, 0.5); c.fill(); });
	c.fillStyle = ink(C.wall, 0.56); c.fillRect(-8, 0, 15, 990); c.fillRect(-300, 420, 600, 15);
}
function ledge(c, f) {
	// A table of stone, with a worn front edge
	slab(c, f, box(0, TOP, W, HI), fade(c, 0, 0, W, 0, C.stone, dark ? [[0, 0.36], [(lx + 330 * K) / W, 0.74], [(lx + 900 * K) / W, 0.36], [0.8, 0.5], [1, 0.3]] : [[0, 0.56], [0.3, 0.74], [1, 0.72]]), 0, 0.6);
	shape(c, box(0, TOP, W, TOP + 40), fade(c, 0, TOP, 0, TOP + 40, C.stone, [[0, dark ? 0.1 : 0.36, 0.8], [1, 0.3, 0]]));
	many(170, (i) => { const x = rnd() * W, y = TOP + 10 + rnd() * (1212 - TOP); blob(c, x, y, 20 + rnd() * 90, 3 + rnd() * 9, near(0.06), ink(C.stone, (dark ? 0.4 : 0.68) + near(0.22), 0.3)); blob(f, x, y, 60, 9, 0, way(near(0.3), 0.3 + rnd() * 0.7)); });
	slab(c, f, box(0, EDGE, W, HI), fade(c, 0, EDGE, 0, HI, C.stone, dark ? [[0, 0.3], [0.3, 0.2], [1, 0.05]] : [[0, 0.5], [0.3, 0.4], [1, 0.22]]), 0.1, 0.5);
	shape(c, box(0, EDGE - 9, W, EDGE + 3), fade(c, 0, 0, W, 0, C.stone, dark ? [[0, 0.5], [(lx + 330 * K) / W, 0.95], [0.5, 0.5], [0.8, 0.68], [1, 0.4]] : [[0, 0.9], [1, 1]]));
}
// Shadows of leaves on the wall. They stir
function shade(c) {
	if (dark) c.scale(1.55, 1.4); else { c.translate(330, 20); c.scale(1.25, -1.13); c.rotate(0.35); c.translate(0, 360); }
	for (const q of bush) { const m = rib(q); shape(c, m.map(([x, y, d], i) => [x - sin(d) * wide(q, i), y + cos(d) * wide(q, i)]).concat(m.map(([x, y, d], i) => [x + sin(d) * wide(q, i), y - cos(d) * wide(q, i)]).reverse()), ink(C.wall, (dark ? 0.1 : 0.5) + near(0.05))); }
	c.strokeStyle = ink(C.wall, dark ? 0.1 : 0.5); c.lineWidth = 9;
	for (const q of TWIGS) { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); }
}

/* The left side: cloth, jug, candle, half a lemon. Measured from the jug's foot at lx, 1122 */
const FLAME = [330, -332];
const JUG = [[-336, 62], [-318, 60], [-290, 56], [-250, 66], [-205, 100], [-150, 126], [-100, 130], [-50, 108], [-12, 78], [0, 80], [8, 76]];
const girth = (y) => { let i = 0; while (i < 9 && JUG[i + 1][0] < y) i++; const [a, b] = JUG[i], [c, d] = JUG[i + 1]; return lerp(b, d, smooth(0, 1, clamp((y - a) / (c - a), 0, 1)) * 0.5 + clamp((y - a) / (c - a), 0, 1) * 0.5); };
// The light on the jug: from the candle at its right, or from the window
const gleam = (u, y) => { const z = sqrt(max(0, 1 - min(1, u * u))), s = (girth(y - 6) - girth(y + 6)) / 12, l = dark ? u * 0.86 + z * 0.3 - s * 0.1 : -u * 0.55 + z * 0.6 + s * 0.35; return (dark ? 0.1 : 0.36) + (dark ? 0.7 : 0.56) * smooth(-0.15, 1, l) + 0.1 * smooth(0.6, 1, dark ? -u : u); };
// The cloth: folds run over the table and down its edge. Gives the light, and 1 on a stripe
function linen(x, y) {
	const d = smooth(70, 110, y), u = x + (y - 40) * 0.25 * (1 - d), h = (x) => sin(x * 0.047 + 1.2 * noise(x * 0.012, 3)) + 0.5 * sin(x * 0.11 + 2), s = h(u + 4) - h(u - 4), k = noise(x * 0.02, y * 0.05) - 0.5;
	return [clamp(0.62 + (dark ? -1 : 0.7) * s * lerp(0.35, 0.95, d) + k * 0.3 - d * (dark ? 0.16 : 0.08), 0.05, 1) * (dark ? 0.45 + 0.5 * smooth(-200, 330, x) : 1), abs((u + 400) % 124 - 62) < 9 ? 1 : 0];
}
function* still(c, f) {
	pool(c, dark ? -150 : 110, 0, 210, 28, 0.1); pool(c, 410, -4, 130, 16, 0.1);
	// Cloth
	const E = leaves('-168,22 -140,6 -60,-1 70,3 170,-6 226,-1 256,12 268,40 262,72 252,104 262,140 270,190 -222,190 -208,140 -184,84');
	
	c.save(); shape(c, E, ink(C.linen, 0.5)); c.clip();
	for (let x = -210; x < 272; x += 4) { for (let y = -10; y < 190; y += 4) { const [t, s] = linen(x, y); c.fillStyle = ink(s ? C.green : C.linen, s ? t * 0.72 : t); c.fillRect(x - y * 0.22 * (x < 0 ? 1 : 0), y, 5, 5); f.fillStyle = way(1.57 + 0.3 * smooth(110, 70, y), 0.2 + t * 0.6); f.fillRect(x - y * 0.22 * (x < 0 ? 1 : 0), y, 5, 5); } }
	c.restore();
	pool(c, dark ? -40 : 40, 6, 110, 15, 0.26);
	yield;
	// The jug's handle, then the jug in small steps around its axis
	for (const [w, t] of [[30, 0.2], [14, 0.45]]) { c.lineWidth = f.lineWidth = w; for (const [q, s] of [[c, ink(C.glaze, dark ? t : t + 0.3)], [f, way(1.2, 0.7)]]) { q.strokeStyle = s; q.beginPath(); q.moveTo(-58, -304); q.bezierCurveTo(-150, -330, -172, -210, -112, -150); q.stroke(); } }
	const J = [];
	for (let y = -336; y < 9; y += 4) { const g = girth(y); J.unshift([-g, y]); J.push([g + smooth(-292, -336, y) * 34, y]); }
	c.save(); shape(c, J, ink(C.glaze, 0.4)); c.clip();
	for (let y = -336; y < 8; y += 4) { const g = girth(y), e = y < -300 ? smooth(-296, -336, y) * 34 : 0; for (let x = -g - 3; x < g + e + 3; x += 4) { const u = x < 0 ? x / g : x / (g + e); c.fillStyle = ink(C.glaze, gleam(u, y) + near(0.015)); c.fillRect(x, y, 5, 5); f.fillStyle = way(1.57 + u * 0.5 * (y > -130 ? 1 : -1), 0.28); f.fillRect(x, y, 5, 5); } }
	c.restore();
	blob(c, 6, -336, 74, 13, -0.03, ink(C.glaze, 0.85)); blob(c, 4, -334, 62, 9, -0.03, ink(C.green, 0));
	yield;
	// A brass candlestick with a dish and a ring, and the candle
	const [x, y] = FLAME;
	blob(c, x, -4, 86, 17, 0, ink(C.wood, 0.14)); blob(c, x, -12, 88, 17, 0, fade(c, x - 88, 0, x + 88, 0, C.wood, [[0, 0.34], [0.5, 0.86], [1, 0.44]])); blob(c, x, -13, 74, 12, 0, fade(c, x - 74, 0, x + 74, 0, C.wood, [[0, 0.72], [0.45, 0.42], [1, 0.66]])); blob(f, x, -12, 88, 17, 0, around(f, x, -12, 0, 0.8));
	slab(c, f, [[x - 25, -72], [x + 25, -72], [x + 20, -14], [x - 20, -14]], fade(c, x - 25, 0, x + 25, 0, C.wood, [[0, 0.3], [0.3, 0.9], [0.55, 0.5], [1, 0.2]]), 1.57, 0.8);
	blob(c, x, -72, 33, 8, 0, ink(C.wood, 0.9));
	slab(c, f, box(x - 18, y + 42, x + 18, -72), fade(c, x - 18, 0, x + 18, 0, dark ? C.wood : C.linen, [[0, 0.74], [0.35, 1], [1, 0.6]]), 1.57, 0.35);
	if (dark) shape(c, box(x - 18, y + 42, x + 18, y + 150), fade(c, 0, y + 42, 0, y + 150, C.glow, [[0, 1, 1], [1, 0.8, 0]]));
	blob(c, x, y + 42, 18, 5, 0, ink(C.linen, 0.95));
	yield;
	// Half a lemon lies on the cloth and shows its face
	const [u, v, r] = HALF;
	pool(c, u + 12, v + r - 6, r * 1.15, 13);
	blob(c, u - 16, v + 1, r, r * 0.95, 0, fade(c, u - r, v, u, v + r, C.lemon, [[0, 0.6], [1, 0.2]]));
	blob(c, u, v, r, r * 0.97, 0, ink(C.lemon, 0.76)); blob(c, u, v, r * 0.91, r * 0.88, 0, ink(C.linen, 0.94)); blob(f, u, v, r, r, 0, around(f, u, v, 0, 1));
	many(9, (i) => { const a = i / 9 * TAU + 0.2, p = (e, k) => [u + cos(a + e) * r * k, v + sin(a + e) * r * k * 0.97]; slab(c, f, [p(0, 0.12), p(-0.27, 0.66), p(-0.24, 0.76), p(0, 0.81), p(0.24, 0.76), p(0.27, 0.66)], ink(C.lemon, (dark ? 0.68 : 0.72) - 0.1 * sin(a) + near(0.05)), a, 0.8); });
}
const HALF = [178, 24, 62];
function touches() {
	// Painted leaves and bands of blue on the jug
	const on = (u, y, l, w, a, t) => { const g = girth(y); lay(g * sin(u), y, l * (abs(cos(a)) * cos(u) + abs(sin(a))), w, a, tone(C.blue, clamp(t * gleam(sin(u), y) * 1.15, 0, 1)), 0.6, 0.2); };
	for (const [y, w] of [[-284, 7], [-270, 3.5], [-26, 7], [-40, 3.5]]) many(26, (i) => on(-1.4 + i * 0.112, y + 5 * cos(-1.4 + i * 0.112), 20, w, -0.25 * sin(-1.4 + i * 0.112), 0.8));
	for (const e of [-1, 1]) many(9, (i) => { const u = e * (0.12 + i * 0.13), y = -106 - 52 * sin(i * 0.36), a = -e * 0.55 * cos(i * 0.36); on(u, y, 30, 5, a, 0.7); if (i % 2) for (const k of [-1, 1]) { on(u + e * 0.1, y + k * 21, 46, 18, e * (a * e + k * 0.9), 0.6); on(u + e * 0.11, y + k * 21 - 3, 36, 5, e * (a * e + k * 0.9), 0.95); } });
	many(5, (i) => { const a = i * 1.257 - 1.57; on(0.15 * cos(a), -196 + 17 * sin(a), 24, 13, a, 0.7); });
	// Lights on the glaze
	for (const [n, w, t] of [[9, 17, 0.84], [6, 8, 0.96]]) many(n, (i) => { const y = -204 + (i - n / 2) * 7, e = dark ? 1 : -1; lay(e * girth(y) * 0.66 + near(3), y, 17, w * (0.4 + 0.6 * sin((i + 0.5) / n * PI)), e * 1.05 + near(0.3), tone(C.glaze, t), 0.45); });
	ring(6, -336, 70, 11, 24, (a) => [22, 4, tone(C.glaze, 0.72 + 0.28 * cos(a)), 0.8]);
	// Wax that ran down, the wick, lights on the brass
	const [x, y] = FLAME;
	for (const [u, l] of [[-15, 90], [-6, 44], [9, 120], [15, 60]]) { lay(x + u, y + 42 + l / 2, l, 7, 1.57, tone(C.linen, 0.78), 1.3); lay(x + u, y + 42 + l, 13, 10, 1.57, tone(C.linen, 0.9), 1.4); }
	lay(x, y + 32, 22, 4, 1.5, tone(C.green, 0), 0.9, 0.5);
	ring(x, -12, 85, 16, 40, (a) => [18, 4, tone(C.wood, 0.7 + 0.3 * sin(a * 3)), 1]);
	// The juice: strokes from the middle out, and small lights
	const [u, v, r] = HALF;
	many(9, (i) => { const a = i / 9 * TAU + 0.2; many(12, (j) => { const b = a + near(0.2), k = r * (0.28 + rnd() * 0.42); lay(u + cos(b) * k, v + sin(b) * k * 0.97, 15 + rnd() * 10, 5, b, tone(C.lemon, (dark ? 0.7 : 0.76) + near(0.14) - 0.08 * sin(a)), 0.8); }); lay(u + cos(a - 0.35) * r * 0.44, v + sin(a - 0.35) * r * 0.43, r * 0.64, 3.4, a - 0.35, tone(C.linen, 0.95), 1); });
	ring(u, v, r * 0.97, r * 0.94, 40, (a) => [15, 5.5, tone(C.lemon, 0.7 - 0.24 * sin(a) + near(0.1)), 1, 0.2]);
}

/* The crate: rough boards nailed to its ends. Measured from the near left corner at gx, BASE */
const WIDE = 690, GO = 92;
const far = (y) => lerp(-54, RIM - 30, y / RIM);  // heights at the far end of the left side
const PLANKS = [[RIM, -200, 0.07], [-190, -98, -0.08], [-88, 0, 0.01]];
function inside(c, f) {
	// Its shade on the table
	pool(c, 740, -30, 270, 44, 0.1); pool(c, 340, 4, 420, 16, 0.1);
	slab(c, f, [[0, RIM], [-GO, far(RIM)], [WIDE - 60, far(RIM)], [WIDE, RIM], [WIDE, 0], [0, 0]], ink(C.wood, 0.06), 0, 0.3);
	slab(c, f, [[-GO, far(RIM) - 2], [WIDE - 60, far(RIM) - 2], [WIDE - 60, far(RIM) + 12], [-GO, far(RIM) + 12]], ink(C.wood, 0.5), 0, 0.8);
	// The left end looks at the light
	slab(c, f, [[0, RIM], [0, 0], [-GO, far(0)], [-GO, far(RIM)]], ink(C.wood, 0.04), 0, 0.2);
	for (const [a, b, e] of PLANKS) slab(c, f, [[0, a], [0, b], [-GO, far(b)], [-GO, far(a)]], fade(c, -GO, 0, 0, 0, C.wood, [[0, 0.62 + e], [0.6, 0.84 + e], [1, 0.78 + e]]), atan2(a - far(a), GO), 1);
}
const grain = (x, y) => 0.5 * noise(x * 0.006, y * 0.11) + 0.5 * noise(x * 0.02 + 9, y * 0.3);
const fall = (x) => dark ? 0.66 - 0.3 * smooth(0, WIDE, x) : 0.58 - 0.06 * x / WIDE;
function* boards(c, f) {
	slab(c, f, box(4, RIM + 12, WIDE - 4, -3), ink(C.green, 0), 0, 0.2);
	// Lemons shimmer through the gaps
	many(11, (i) => blob(c, 30 + rnd() * 630, i % 2 ? -195 : -93, 8 + rnd() * 26, 4, 0, ink(C.lemon, 0.25 + rnd() * 0.25)));
	for (const [a, b, e] of PLANKS) {
		const s = [], n = 24, j = a * 0.1;
		for (let i = 0; i <= n; i++) s.push([i / n * (WIDE + 5) - 4, a + 5 * (noise(i * 0.5, j) - 0.5)]);
		for (let i = n; i >= 0; i--) s.push([i / n * (WIDE + 3) - 3, b + 6 * (noise(i * 0.6, j + 4) - 0.5)]);
		slab(c, f, s, ink(C.wood, 0.5), 0, 0.9);
		c.save(); c.clip();
		for (let x = -6; x < WIDE + 6; x += 6) for (let y = a - 4; y < b + 4; y += 3) { const u = (y - a) / (b - a); c.fillStyle = ink(C.wood, clamp(fall(x) + e + (grain(x, y) - 0.5) * 0.46 + 0.12 * smooth(0.2, 0, u) - 0.2 * smooth(0.75, 1, u), 0.02, 1)); c.fillRect(x, y, 7, 4); }
		c.restore();
		yield;
	}
	// The sprig and the lemon throw their shade on the boards
	for (const q of SPRIG.slice(2)) { const m = rib(q)[7]; pool(c, m[0] + 22, m[1] + 24, 46, 50, dark ? 0.16 : 0.06); }
	pool(c, lone.x + 66, lone.y + 12, 78, 64, dark ? 0.2 : 0.07);
}
function* full(c, f) {
	for (const q of [...pile, ...front]) { fruit(c, f, q); yield; } yield* boards(c, f);
}
function nailed() {
	[...pile, ...front].forEach(pebbles);
	for (const [a, b, e] of PLANKS) {
		// Long grain, splinters along the edges
		for (let i = 0; i < 230; i++) { const x = rnd() * WIDE, y = lerp(a + 5, b - 5, rnd()), g = grain(x, y), l = 24 + rnd() * 90; if (x - l / 2 < -8 || x + l / 2 > WIDE + 6) continue; lay(x, y, l, 2.4 + rnd() * 3, near(0.025), tone(C.wood, fall(x) + e + (g - 0.5) * 0.7 + near(0.1)), 0.3 + fall(x), near(0.12)); }
		many(46, (i) => { const x = 14 + i * 14.6 + near(6); lay(x, a + 1 + near(1.6), 22 + rnd() * 20, 5.5, near(0.06), tone(C.wood, fall(x) + 0.26 + near(0.08)), 1.3, near(0.3)); lay(x, b - 1 + near(2), 26, 4, near(0.08), tone(C.wood, 0.08), 0.4); });
		// Two nails at each end, with a dent, a light and rust below
		for (const x of [26, WIDE - 28]) for (const t of [0.27, 0.73]) { const y = lerp(a, b, t) + near(5), u = x + near(5); many(3, (i) => lay(u + near(2), y + 13 + i * 5, 20, 5, 1.57, tone(C.wood, fall(x) * 0.5), 0.3)); for (const p of [0, 0.8, 1.6, 2.4]) lay(u, y, 13, 9, p, tone(C.green, 0), 0.7); lay(u - 1.6, y - 2, 7, 4, 2.5, tone(C.glaze, dark ? 0.62 : 0.7), 1.4); }
		// The near corner of the left side
		many(26, (i) => { const u = rnd(), y = lerp(a + 4, b - 4, rnd()); lay(-GO * (u * 0.64 + 0.18), lerp(y, far(y), u * 0.64 + 0.18), 22 + rnd() * 12, 4, atan2(y - far(y), GO), tone(C.wood, 0.76 + e + near(0.2)), 1.1); });
		lay(-2, (a + b) / 2, b - a - 8, 5, 1.57, tone(C.wood, 0.92), 1.2);
		lay(-GO + 4, far((a + b) / 2), (b - a) * 0.8, 4, 1.57, tone(C.wood, 0.9), 1);
	}
	// A hole for the hand
	many(5, (i) => lay(-46, -172 + i * 5, 44, 11, 0.38, tone(C.wood, 0), 0.2));
}
function sprigs() {
	for (const [x0, y0, x1, y1] of [[214, RIM - 60, 252, RIM - 4], [252, RIM - 4, 274, RIM + 16]]) many(6, (i) => lay(lerp(x0, x1, i / 5), lerp(y0, y1, i / 5), 22, 7, atan2(y1 - y0, x1 - x0), tone(C.wood, 0.5), 0.9));
	SPRIG.forEach(veins); pebbles(lone);
}

/* What moves */
let count = 3, step = 1, next = 0, stay = 0, shown = [], out = 99;
const SPOTS = 9;
function candle(o, r, v) {
	const T = o.T, h = 1 + 0.06 * sin(T * 7.3) * sin(T * 2.1) + v * 0.6, b = 0.05 * sin(T * 1.3) + (0.1 * r + 0.03) * sin(T * 5.1) * sin(T * 1.9);
	begin(lx, 1122);
	for (const [q, l, w, t, k, e] of [[4, 92, 34, 0.62, 0.5, 0.3], [4, 88, 32, 0.8, 0.6, -0.3], [0, 70, 22, 1, 1, 0.2], [-4, 46, 14, 1, 1.3, -0.2]]) lay(FLAME[0] + sin(b) * q, FLAME[1] - q, l * h, w, -1.57 + b, tone(C.glow, t).map((c) => c + (w < 15 ? 40 : 0)), k, e);
	lay(FLAME[0], FLAME[1] + 26, 16, 12, -1.57, [92, 120, 150], 0.3); lay(FLAME[0], FLAME[1] + 30, 15, 3.4, -1.5 + b, tone(C.wood, 0.1), 0.6, 0.6);
	o.dabs(list, !phone);
}
function rolling(o) {
	if (out > 50) return;
	out += o.dt;
	// Over the rim, down in front of the boards, a small bounce, and a roll to the left that slows down
	const r = roll.r, t = out, low = 40 - r * 0.86, fall = 0.62, go = 1 - (1 - smooth(0, 3.6, t) * 0.5 - clamp(t / 3.6, 0, 1) * 0.5) ** 2, x = 330 + 270 * go, y = t < fall ? lerp(RIM - 20, low, (t / fall) ** 2) - 30 * sin(t / fall * PI) : low - 46 * abs(sin(clamp((t - fall) / 0.42, 0, 1) * PI));
	const turn = 270 * go / r + 1.75 + 0.05 * sin(t * 5) * smooth(5, 3.2, t) * smooth(2.6, 3.4, t), g = (1 - smooth(28, 31, t)) * smooth(0, 0.12, t), h = (low - y) / 200;
	if (t > 31) { out = 99; return; }
	// Its shadow on the table
	begin(gx, BASE);
	if (h < 0.9) many(4, (i) => lay(x + 26 + h * 60, low + r * 0.8, (150 - i * 26) * g, (20 - i * 3) * (1 - h), 0, tone(C.stone, dark ? 0.06 : 0.34 - i * 0.05), 0.1));
	o.dabs(list);
	o.Z.set([turn, ...L, dark ? 0.2 : 0.5], 4);
	o.draw('roll', { pivot: [gx + roll.x * K, BASE + roll.y * K], x: gx + x * K, y: BASE + (y - r * 0.12 * sin(turn) ** 2) * K, turn, kind: 20 + min(0.999, g) });
}

oil({
	picture(d, w, k) {
		C = d ? NIGHT : NOON; W = w; K = k; dark = d; phone = k < 0.43; TOP = phone ? 190 : 1052;
		gx = W - 750 * K; lx = 255 * K;
		L = d ? [-0.72, -0.46, 0.52] : [-0.56, -0.66, 0.5];
		more = make('330,-338,66,-0.5,1.14 262,-284,67,3.9,1.12 398,-280,68,5.9,1.1 198,-214,68,3.5,1.14,0.3 466,-206,68,-0.55,1.14 330,-222,69,2,0.94 108,-160,66,3.6,1.1 566,-146,65,-0.3,1.12 262,-182,62,-0.9,1.1', 2);
		pile = make('150,-106,71,3.75,1.14 402,-138,72,-0.62,1.15 272,-138,73,3.9,1.12 530,-98,70,-0.2,1.13,0.35', 3);
		front = make('76,-40,66,3.3,1.12 612,-36,66,-0.45,1.1 388,-42,70,5.5,1.13 176,-28,70,3.45,1.15 508,-22,70,2.3,0.93 284,-26,70,1.1,0.92,0.2', 4);
		hang = make('150,-176,62,1.75,1.14,0.4', 6)[0];
		lone = make('236,284,67,2.85,1.16', 5)[0]; roll = make('200,100,63,0,1.12', 7)[0];
		for (const q of [...pile, ...front, ...more]) q.in = 1;
		heap([more, pile, front]); more.reverse(); grow();
		// at: a sheet measured from this place, in the picture's scale
		const fine = [[26, 8, 3, 0.5, 0.2, 0.1], [17, 5.5, 4, 0.9, 0.3, 0.14], [12, 3.6, 2, 1, 0.3, 0.12, { fine: 1 }]], leafy = [[24, 8, 3, 0.5, 0.12, 0.12], [15, 5, 3, 0.9, 0.15, 0.16]], jug = [lx, 1122], box = [gx, BASE];
		const one = (name, q) => ({ name, sprite: true, at: box, x: q.x - 100, y: q.y - 100, w: 200, h: 200, coats: [{ paint: (c, f) => fruit(c, f, q), passes: fine }, { dabs: () => pebbles(q) }] });
		roll.l = [0, 0, 1]; hang.l = d ? [0.55, 0.5, 0.55] : L;
		return {
			ground: d ? '4a3a1a' : 'b4b294',
			light: { angle: 0.6, relief: d ? 1 : 0.6, reach: d ? 240 : 360, bare: d ? 0.8 : 0.5 },
			sheets: [
				{ name: 'room', solid: true, coats: [{ paint: room, passes: [[140, 40, 3, 0.25, 0.5, 0.1], [76, 20, 2.4, 0.35, 0.6, 0.11], [40, 9, 1.4, 0.4, 0.7, 0.12]] }, ...(d ? [] : [{ paint: sun, passes: [[70, 20, 4, 0.4, 0.9, 0.05], [34, 9, 2, 0.8, 1.2, 0.06]] }]), { paint: ledge, passes: [[90, 16, 4, 0.5, 0.06, 0.12], [46, 9, 3, 0.9, 0.2, 0.18]] }] },
				{ name: 'shade', sprite: true, at: d ? jug : [gx, 0], x: d ? -255 : -200, y: d ? -1100 : 0, w: 1000, h: d ? 1040 : 900, coats: [{ paint: shade, passes: leafy }] },
				{ name: 'bush', sprite: true, at: jug, x: -340, y: -1010, w: 720, h: 740, coats: [{ dabs: stems }, { paint: (c, f) => fruit(c, f, hang), passes: fine }, { dabs: () => pebbles(hang) }, { paint(c, f) { for (const q of bush) leaf(c, f, q); }, passes: leafy }, { dabs: bushes }] },
				{ name: 'still', sprite: true, at: jug, x: -380, y: -360, w: 950, h: 560, coats: [{ paint: still, passes: fine }, { dabs: touches }] },
				{ name: 'crate', sprite: true, at: box, x: -110, y: -460, w: 1100, h: 480, coats: [{ paint: inside, passes: leafy }] },
				...more.map((q, i) => one('n' + i, q)),
				{ name: 'front', sprite: true, at: box, x: -110, y: -560, w: 820, h: 640, coats: [{ paint: full, passes: fine }, { dabs: nailed }, { paint(c, f) { for (const q of SPRIG) leaf(c, f, q); fruit(c, f, lone); }, passes: leafy }, { dabs: sprigs }] },
				one('roll', roll)
			]
		};
	},
	change(o, state, ended) {
		if (state === 'writing') { next = 0.3; stay = 0; if (out < 28) out = 28; }
		if (state === 'idle' && ended === 'done' && ROLL_OUT) out = 0;
	},
	// Kind 10 to 11 and 20 to 21: how much of a lemon is painted, in slanting strokes. Kind 1: leaves that stir
	move: `if(k>=10.){float g=fract(k);if(g>.995)return vec2(0);vec2 q=(p-R.xy)/R.zw;float m=.62*ns(vec2(q.x*3.+q.y*2.,(q.y-q.x*.7)*17.)+R.xy)+.38*(q.x*.6+q.y*.4);return m<g*.98?vec2(0):vec2(9e4);}
if(k==1.)return vec2(sin(T*.9+p.y*.008)+.6*sin(T*1.7+p.x*.02),.5*sin(T*1.1+p.x*.014))*Z[0].w*smoothstep(790.,420.,p.y);return vec2(0);`,
	// Z[0]: how the light trembles and where it comes from. Z[1]: the turn of the rolling lemon and the light on it
	tint: `if(k>=20.){vec2 d=(p-R.xy-R.zw*.5)/R.zw.x*3.1;float a=Z[1].x;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;float l=dot(vec3(d,sqrt(max(0.,1.-dot(d,d)))),Z[1].yzw),s=smoothstep(-.3,.95,l);c*=mix(vec3(Z[2].x),vec3(1.1),s);c+=vec3(.16,.13,.02)*smoothstep(.1,-.7,l);}
vec2 d=(p-Z[0].yz)/700.;return c*(1.+Z[0].x*exp(-dot(d,d))+Z[0].x*.5*smoothstep(1300.,2100.,p.x));`,
	frame(o) {
		const T = o.T, r = o.think + DRAUGHT * 0.8 * max(0, sin(T * 0.12)) ** 30, fx = lx + FLAME[0] * K, fy = 1122 + FLAME[1] * K, v = (sin(T * 2.3) * sin(T * 5.1 + 1) + 0.5 * sin(T * 11) * sin(T * 1.7)) * (0.05 + 0.13 * r) * FLICKER, slow = r * sin(T * 2.3);
		// Each group has a place of its own. In a narrow window both are smaller, and the left one moves out from under the sidebar
		const n = (o.room + 90) / K, q = clamp(n / 625, 0.6, 1), z = phone ? 0.62 : clamp(n / 790, 0.5, 1), e = lx - 205 * K, left = [max(e, o.left + 6) - e * q, 1290 * (1 - q), q], right = [W * (1 - z), phone ? 225 - BASE * z : 1215 * (1 - z), z], big = phone ? 0 : 2;
		o.Z[0] = dark ? v + slow * 0.32 : 0.03 * sin(T * 0.3) + 0.1 * slow; o.Z[3] = (1.6 + 7 * r) * SWAY;
		o.at = [0, 0, 1]; o.Z[1] = dark ? fx * q + left[0] : gx + 330 * K; o.Z[2] = dark ? fy * q + left[1] : 560;
		// New lemons while the AI writes, up to the top, then the upper ones come and go
		if (o.state === 'writing') { if ((next -= o.dt) < 0) { next = LEMON_EVERY; count += step; if (count >= SPOTS) step = -1; if (count <= SPOTS - 4) step = 1; } stay = 0; }
		else if (count > 3 && (stay += o.dt) > KEEP_LEMONS) { stay = KEEP_LEMONS - 4; count--; step = 1; }
		o.draw('room');
		if (dark) { o.at = left; o.Z[1] = fx; o.Z[2] = fy; }
		const at = dark ? [lx, 1122] : [gx + 330 * K, 0];
		o.draw('shade', { pivot: at, x: at[0], y: at[1], turn: (0.008 * sin(T * 0.7) + (dark ? v * 0.16 + slow * 0.03 : 0.05 * slow)) * SWAY, alpha: phone ? 0 : 0.55 + 0.3 * r });
		o.at = left;
		o.draw('bush', { kind: phone ? 0 : 1 }); o.draw('still', { kind: big });
		if (dark) candle(o, r, v + slow * 0.5);
		o.at = right;
		o.draw('crate', { kind: 2 });
		for (let i = SPOTS; i--;) { const g = shown[i] || 0, to = i < count ? 1 : 0; shown[i] = clamp(g + o.dt / 2.6 * (to ? 1 : -1), 0, 1); if (shown[i] > 0) o.draw('n' + i, { kind: 10 + min(0.999, shown[i]) }); }
		o.draw('front', { kind: 2 });
		rolling(o);
	}
});
