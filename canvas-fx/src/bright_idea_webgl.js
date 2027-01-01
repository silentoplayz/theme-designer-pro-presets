/**
 * Title: Bright Idea (WebGL)
 * Description: An oil painting of a big old light bulb over an inventor's desk. It flickers while the AI thinks, the things around it light up one by one while it writes, and at the end all glow once.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const SWING        = 1;    // how much things swing (0-3)
const FLICKER      = 1;    // how much the bulb flickers (0-2)
const GLOW         = 1;    // how bright the bulb is (0.3-1.5)
const LIGHT_EVERY  = 1.8;  // seconds between things lighting up (0.5-10)
const KEEP_LIGHT   = 12;   // seconds they stay lit after (2-300)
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
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = atob(s).match(/[^]{3}/g).map((q) => [0, 1, 2].map((i) => q.charCodeAt(i)))), f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)); return l[i].map((v, k) => lerp(v, l[i + 1][k], f - i)); };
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
float t=s.z;if(t<0.){al*=-t;t=.12;}float hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(.25+.5*min(1.,t*1.5));
vec3 o=mix(a,b,smoothstep(.4,.75,ns(vec2(v*2.6+S,u*1.6-S)))*.8)*(.95+.1*hair);
// Wet in wet: the paint takes on what lies under it
if(N.x>0.){vec4 l=texture(C,px/X.x/R.zw);if(a.r<0.){al*=l.a;ha=al*.5;hi=0.;}o=mix(o,l.xyz/max(l.a,.01),a.r<0.?1.:N.x*smoothstep(.5,.9,l.a));}
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,ha,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*M.y;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2(a*p.x-b*p.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=O.w>0.?c.a:0.;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
float k=K.w*smoothstep(p.x<K.x?N.w:Y.w,-40.,d);
k=max(k,.5*max(smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),smoothstep(190.,0.,p.y)));k*=1.-min(1.,h.z*1.4)*.94*max(Y.z*smoothstep(260.,220.,p.y),smoothstep(-130.,10.,d));k=max(k,.8*step(Y.x-K.x,1050.)*smoothstep(80.,50.,Y.y-p.y));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16) };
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
		/*dev*/if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s));/*end*/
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
		put('P', long, wide, vary, 1);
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
		return x;
	}
	// The whole picture, in steps. The old one stays until this one is complete
	function* build(dark, W, K) {
		if (!progs) {
			const p = { stroke: program(STROKE_V, STROKE_F), sheet: program(SHEET_V, sheetF(theme.move, theme.tint)), light: program(FULL_V, LIGHT_F) };
			yield 1;
			for (const k in p) p[k] = checked(p[k]);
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
			gl.clearBufferfv(gl.COLOR, 0, g ? [...g.map((v) => v / 255), 1] : [0, 0, 0, 0]);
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
					if (!s.sprite) { calm.drawImage(kit[0], s.x / W * 96, s.y / HI * 48, s.w / W * 96, s.h / HI * 48); }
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
			calmTex = tex; pic = P; o.dark = dark; o.W = W;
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
		const now = performance.now(), until = now + (pic ? 12 : 50);
		let s, heavy = 0;
		do { s = job.next(); if (s.value) heavy++; } while (!s.done && heavy < (pic ? 6 : 40) && performance.now() < until);
		if (s.done) { s.value(); job = null; }
	}
	function size() {
		dpr = min(dpr, 1.5);
		px = min(h * dpr, 1700) / h * RENDER_SCALE;
		canvas.width = max(1, round(w * px)); canvas.height = max(1, round(h * px));
		px *= h / HI;
		drop(all); drop(old); all = old = null;
	}

	/* What a theme may call in frame() */
	// Lays a sheet: x, y is where its pivot goes, turn in radians, flat squeezes it sideways, kind is told to move() and tint()
	o.draw = (name, { x = 0, y = 0, turn = 0, alpha = 1, kind = 0, pivot = [0, 0], size = 1 } = {}) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, size, pivot[0] - s.x, pivot[1] - s.y);
		gl.uniform4f(u.O, x, y, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, 0, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list) => { if (list.length) dabs(screen, list); };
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
		if (job) try { work(); } catch (x) { console.error(x); job = null; }
		if (!pic || now - held < 1000 / MAX_FPS - 4) return;
		held = now;
		const real = last ? min((now - last) / 1000, 0.1) : 0;
		last = now;
		o.real = real; o.dt = real * SPEED * (o.reduced ? 0.25 : 1); o.T += o.dt;
		const s = o.reduced ? 'idle' : o.state, ease = (v, to, k) => v + (to - v) * min(1, real * k);
		o.write = ease(o.write, s === 'writing' ? 1 : 0, 0.9);
		o.think = ease(o.think, s !== 'writing' && s !== 'idle' ? 1 : 0, 0.9);
		o.since += real;
		const S = h / HI, c = column, half = textHalf() / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, near0 = half - 70 * smooth(800, 300, hi - cx - half), full = cx > 0 && cx - lo - half < 60, goal = [cx, full ? cx - lo : near0, full ? hi - cx : near0];
		o.gap = cx - lo - 464 / S; o.edge = lo;
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		
		if (!all) all = pair(canvas.width, canvas.height);
		screen = { x: 0, y: 0, w: o.W, h: HI, px: canvas.width / o.W };
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		gl.useProgram(u.p);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		const was = old || all; bind(2, was.a); bind(3, was.b);
		gl.uniform4f(u.X, canvas.width, canvas.height, pic.dark ? 1.9 : 0, m.bare);
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		gl.uniform4f(u.V, pic.dark ? 0.84 : 0.34, pic.dark ? 0.005 : 0.64, 0.4, 0.55);
		gl.uniform4f(u.Y, o.W, HI, full, clamp((hi - cx - half) * 0.6, 270, 430));
		gl.uniform4f(u.N, ...xyz(pic.ground).map((v) => v / 255), min(m.reach, max(330, o.gap)));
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
				gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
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
	wall: '05050e 0a0c1e 121733 1c2649 32375e 5d4a5e 9a6a58', ember: '1a0e1c 3e1a1c 7c3414 bc5e1a ee9a34 ffcb68 ffecb0 fffbe6', wood: '090610 1b0f16 3a1c18 683620 a25e2c d8964c f8d292', brass: '0c0508 32120e 6a2a14 a8521e da8a3c f6c27a ffeec6',
	paper: '12122a 2c2842 5c4a5a a27c66 dcb482 f8deac fff7dc', enamel: '0c0e22 242848 4c4c6c 8a7c84 ccb092 f4dcae fffae2', navy: '04061a 0e1a44 22407c 5a7cb0 b4cce0', rust: '1a0608 5a1610 a8321a dc6432 f8ac6a', cool: '1c2848 46628e 8cb0d2 d2e8f4 ffffff'
};
const NOON = {
	...NIGHT,
	wall: '9a92ac b6acbe cfc4cc e3d8d6 f0e6dd f8f1e6 fffaf0', ember: '8a4a2c b4683a d88c4e f0b070 fccb8c ffe0ae fff0d0 fffaf0', wood: '4a2c26 74452f a06a44 c8946a e2b88e f2d6b4 fff0da', brass: '2a1210 5c2a1a 96481f c8743a e8a466 f8d2a0 fff4de',
	paper: '77708c 9f97aa c6bcc0 e2d8d0 f3eade fcf6ea fffef8', enamel: '5c5874 8a86a0 b8b2bc dcd4d0 f0e8de fbf6ec fffef8', cool: '5e5a76 8c88a2 c0bcc8 e4e0e0 fffefa'
};

const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
let C, W, K, dark, bx, slim, left2 = 0.7, right2 = 0.8, edge = 0, list = [], ox = 0, oy = 0;
const FIRE = 600;  // how deep the filament hangs
const begin = (x, y) => { ox = x; oy = y; list = []; };
const lay = (x, y, l, w, a, t, h = 0.8, b = 0) => list.push([ox + x * K, oy + y * K, max(2, l * K), max(1.5, w * K), a, t.map((c) => clamp(c, 0, 252)), h, b]);
const line = (x0, y0, x1, y1, w, t, h, b) => lay((x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.2 + min(16, w * 1.6 + 7), w, atan2(y1 - y0, x1 - x0), t, h, b);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t, 0, 1)));
const bell = (x, m, s) => exp(-(((x - m) / s) ** 2));
const slab = (c, f, s, fill, a, h) => { shape(c, s, fill); shape(f, s, way(a, h)); };
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const ring = (x, y, rx, ry, n, go) => many(n, (i) => { const a = i / n * TAU, [l, w, t, h, b] = go(a, i); lay(x + cos(a) * rx, y + sin(a) * ry, l, w, atan2(cos(a) * ry, -sin(a) * rx), t, h, b); });
const inside = (s, x, y) => { let k = false; for (let i = 0, j = s.length - 1; i < s.length; j = i++) { const [a, b] = s[i], [c, d] = s[j]; if (b > y != d > y && x < (c - a) * (y - b) / (d - b) + a) k = !k; } return k; };
const pool = (c, x, y, w, h, t, a) => many(6, (i) => blob(c, x, y, w * (1 - i * 0.1), h * (1 - i * 0.1), 0, ink(C.wood, t, a)));
const turned = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];

/* A round thing on an upright axis, painted in small steps. go(u, y) gives its color, u runs from -1 to 1 */
function lathe(c, f, y0, y1, r, go, h = 0.5, dip = 0) {
	const o = []; for (let y = y0; y <= y1; y += 2) { o.unshift([-r(y), y]); o.push([r(y), y]); }
	if (dip) many(15, (i) => { const a = (i + 1) / 16 * PI; o.push([r(y1) * cos(a), y1 + dip * sin(a)]); });
	trim(c, f, o);
	for (let y = y0; y < y1; y += 3) { const g = r(y) + 4, s = (r(y + 3) - r(y - 3)) / 6; for (let x = -g; x < g; x += 3) { const u = clamp(x / (g - 4), -1, 1), v = y + dip * sqrt(1 - u * u); c.fillStyle = css(go(u, y)); c.fillRect(x, v, 4, 4); f.fillStyle = way(dip ? -u * 0.3 : atan2(1, u * s), h); f.fillRect(x, v, 4, 4); } }
	c.restore(); f.restore();
}
const trim = (c, f, s) => { for (const q of [c, f]) { q.save(); q.beginPath(); s.forEach((p) => q.lineTo(...p)); q.clip(); } };
// Light on a brass tube: a broad one at the right, a narrow one at the left, a glimmer along the edge
const tube = (u) => 0.13 + 0.72 * bell(u, 0.42, 0.26) + 0.34 * bell(u, -0.5, 0.15) + 0.26 * bell(u, -0.97, 0.1);

/* ── The bulb ── its glass begins at NECK and is LONG deep. Measured from the ceiling above it */
const NECK = 346, LONG = 540, FAT = 192;
const girth = (y) => y > 370 ? FAT * sqrt(max(0, 1 - ((y - 370) / 170) ** 2)) : 55 + (FAT - 55) * smooth(0, 1, max(0, y - 14) / 356);
const rimmed = (x, y) => y > 370 ? hypot(x / FAT, (y - 370) / 170) : abs(x) / girth(y);
function glassy(x, y) {
	const e = rimmed(x, y), d = hypot(x * 0.92, y - 262), low = smooth(150, 520, y), t = exp(-((d / (dark ? 124 : 110)) ** 1.25)), near = bell(e, 0.9, 0.055), line = smooth(0.945, 0.97, e) * smooth(1.01, 0.985, e);
	if (dark) return mix(mix(tone(C.ember, clamp(0.13 + 0.8 * t + 0.12 * low * smooth(0.3, 0.85, e) - 0.15 * near, 0.03, 1)), tone(C.wall, 0.3), 0.62 * smooth(0.3, 0.9, e) * (1 - low * 0.5)), tone(C.ember, 0.5 + 0.35 * low), line * (x > 0 ? 0.9 : 0.6));
	return mix(mix(tone(C.cool, clamp(0.72 + 0.2 * bell(e, 0.72, 0.13) - 0.6 * near - 0.12 * low * e - 0.0007 * x, 0, 1)), tone(C.ember, 0.5), 0.75 * t), tone(C.cool, x > 0 ? 0.9 : 0.5), line * 0.6);
}
// The filament hangs in two loops
const WIRE = [];
{ let x = -76, y = 222, d = 0; many(3000, (i) => { const u = -76 + i * 152 / 3000, v = 222 + 104 * sin(PI * (i / 1500 % 1)) ** 0.75, m = hypot(u - x, v - y); if ((d += m) > 5.2) { d = 0; WIRE.push([u, v, atan2(v - y, u - x)]); } x = u; y = v; }); }
function bulb(c, f) {
	// Cloth cord, socket, threaded cap
	slab(c, f, box(-8, -20, 8, 140), ink(C.rust, 0.2), 1.57, 0.6);
	const warm = (y) => dark ? 0.5 + 0.5 * smooth(120, 350, y) : 0.95;
	lathe(c, f, 126, 236, (y) => y < 146 ? 17 : 24 + 36 * sin(clamp((y - 146) / 34, 0, 1) * PI / 2), (u, y) => tone(C.brass, (tube(u) - 0.1 * bell(y, 184, 4)) * warm(y)), 0.6);
	lathe(c, f, 226, 256, () => 67, (u, y) => tone(C.brass, (tube(u) * 0.8 + 0.25 * bell(y, 232, 5) - 0.2 * bell(y, 254, 5)) * warm(y)), 0.9);
	lathe(c, f, 254, NECK + 8, (y) => 54 + 4 * sin(y / 22 * TAU), (u, y) => { const s = sin((y + u * 5) / 22 * TAU); return tone(C.brass, clamp((tube(u) * (0.64 + 0.42 * s) + 0.1 * s) * warm(y), 0.02, 1)); }, 1);
	// Glass
	c.save(); f.save(); c.translate(0, NECK); f.translate(0, NECK);
	lathe(c, f, 0, LONG, girth, (u, y) => glassy(u * girth(y), y), 0.22);
	// A window mirrors in it: four panes, and again small and upside down on the other side
	for (const [a, b] of [[0.4, 0.55], [0.585, 0.73]]) { pane(c, a, b, 190, 262, dark ? 0.66 : 1); pane(c, a, b, 274, 352, dark ? 0.5 : 0.96, 0.75); pane(c, -a, -b, 412, 436, dark ? 0.36 : 0.94, 0.6); pane(c, -a, -b, 442, 470, dark ? 0.44 : 0.98, 0.7); }
	// The small tip where the air was drawn out
	blob(c, 0, LONG + 3, 15, 11, 0, css(tone(C.q, dark ? 0.5 : 0.45))); blob(c, 4, LONG + 1, 7, 5, 0, css(tone(C.q, 0.8)));
	// The glass foot inside that holds the wires
	slab(c, f, pts('-36,0 36,0 24,60 17,128 22,156 -22,156 -17,128 -24,60'), fade(c, -34, 0, 34, 0, C.q, dark ? [[0, 0.5], [0.25, 0.26], [0.65, 0.36], [0.85, 0.72], [1, 0.4]] : [[0, 0.2], [0.3, 0.75], [0.7, 0.85], [1, 0.3]]), 1.57, 0.3);
	c.restore(); f.restore();
}
// A bent pane of light on the glass
function pane(c, u0, u1, y0, y1, t, a = 0.9) { const s = []; many(9, (i) => { const y = lerp(y0, y1, i / 8); s.unshift([u0 * girth(y), y]); s.push([u1 * girth(y), y]); }); shape(c, s, fade(c, 0, y0, 0, y1, C.cool, [[0, t, a], [1, t - 0.25, a * 0.7]])); }
function gleams() {
	// The twist of the cord
	many(26, (i) => { lay(0, -10 + i * 6, 19, 5.5, 0.62, tone(i % 2 ? C.rust : C.paper, (i % 2 ? 0.5 : 0.62) * (dark ? 0.55 + i * 0.016 : 1)), 1, 0.3); });
	// Worn light on the brass
	const B = (x, y, l, t, w = 4, a = 0.04) => lay(x, y, l, w, a, tone(C.brass, t), 1.2, 0.2);
	many(5, (j) => { const y = 261 + j * 22; many(13, (i) => { const u = -0.9 + i * 0.15, t = tube(u); B(u * 57, y - u * 5 + near(1), 15 + rnd() * 6, clamp(t * 1.15 + near(0.1) + (dark ? j * 0.03 : 0.1), 0, 1), 3 + t * 3, -0.09); if (j < 4) lay(u * 53, y + 10 - u * 5, 16, 4, -0.09, tone(C.brass, 0.04 + 0.16 * t), 0.3); }); B(24, y - 2, 22, 1, 4.5, -0.09); });
	many(24, (i) => { const u = sin(-1.45 + i * 0.126); lay(u * 66, 241, 24, 4, 1.57, tone(C.brass, tube(u) + (i % 2 ? 0.14 : -0.1)), 1); });
	line(25, 186, 27, 222, 8, tone(C.brass, 0.97), 1.3); B(18, 158, 22, 0.86, 6, 0.5);
	// Wires in the bulb
	const wire = (s, w, t) => { const q = pts(s); for (let i = 1; i < q.length; i++) line(q[i - 1][0], NECK + q[i - 1][1], q[i][0], NECK + q[i][1], w, t, 0.7); }, W = tone(C.brass, dark ? 0.28 : 0.3);
	for (const e of [-1, 1]) { wire(`${e * 9},120 ${e * 13},158 ${e * 44},196 ${e * 76},222`, 4, W); wire(`0,338 ${e * 18},344 ${e * 36},326`, 3, W); wire(`0,206 ${e * 3},222 0,230`, 3, W); }
	wire('0,156 0,250', 5, tone(C.q, dark ? 0.86 : 0.4)); wire('0,250 0,340', 5, tone(C.q, dark ? 0.8 : 0.4));
	lay(0, NECK + 340, 10, 8, 0, tone(C.q, 0.9), 1.2);
	line(-19, NECK + 20, -12, NECK + 130, 3, tone(C.cool, dark ? 0.55 : 0.95), 0.8); line(25, NECK + 16, 15, NECK + 130, 3.5, tone(C.q, 0.92), 0.9);
	// Sharp light along the edges
	const arc = (u, a, b, w, t, go) => { const n = ceil((b - a) / 20); many(n, (i) => { const y = lerp(a, b, i / n), z = lerp(a, b, (i + 1) / n); line(u * girth(y), NECK + y, u * girth(z), NECK + z, w * sin((i + 0.6) / (n + 0.2) * PI) + 1, tone(go, t), 1, 0.06); }); };
	arc(-0.86, 130, 440, 6, dark ? 0.62 : 1, C.cool); arc(-0.97, 60, 535, 3.4, dark ? 0.6 : 0.16, C.q); arc(0.97, 60, 535, 4, dark ? 0.82 : 0.2, C.q); arc(0.86, 380, 500, 6, dark ? 0.9 : 1, C.q); arc(0.7, 30, 130, 5, 0.95, C.cool);
	many(9, (i) => { const a = 0.75 + i * 0.2; lay(cos(a) * FAT * 0.9, NECK + 370 + sin(a) * 152, 66, 5, a + 1.57, tone(C.ember, dark ? 0.72 : 0.9), 0.7, 0.2); });
}

/* ── Small things on threads ── each hangs from the ceiling. x, y say where its middle is */
const lit = (a) => 0.5 + 0.42 * cos(a + 0.55);  // how much light an edge gets that looks toward a
function cog(c, f) {
	const s = [], R = 84;
	many(13, (i) => { for (const [d, r] of [[-0.13, 0.82], [-0.085, 1], [0.085, 1], [0.13, 0.82]]) { const a = i / 13 * TAU + d; s.push([cos(a) * R * r, sin(a) * R * r]); } });
	many(5, (i) => slab(c, f, s.map(([x, y]) => [x - 10 + i * 2, y + 6 - i * 1.2]), ink(C.brass, 0.08 + i * 0.02), 0.8, 0.4));
	shape(c, s, fade(c, R, -R, -R, R, C.brass, [[0, 0.84], [0.5, 0.56], [1, 0.3]])); shape(f, s, around(f, 0, 0, 0, 0.9));
	blob(c, 0, 0, 58, 58, 0, ink(C.brass, 0.2)); blob(c, 1, -1, 54, 54, 0, fade(c, 50, -50, -50, 50, C.brass, [[0, 0.4], [1, 0.6]]));
	// Five openings between its spokes
	for (const q of [c, f]) { q.globalCompositeOperation = 'destination-out'; many(5, (i) => { const a = i * TAU / 5 + 0.3; blob(q, cos(a) * 37, sin(a) * 37, 15.5, 15.5, 0, '#000'); }); q.globalCompositeOperation = 'source-over'; }
	blob(c, 0, 0, 19, 19, 0, ink(C.brass, 0.74)); blob(c, 0, 0, 8, 8, 0, ink(C.brass, 0.02));
}
function cogs() {
	const at = (r, n, w, t, e) => ring(0, 0, r, r, n, (a) => [r * 10 / n, w, tone(C.brass, clamp(t + e * (lit(a) - 0.5) + near(0.1), 0, 1)), 1.1, 0.2]);
	at(67, 30, 8, 0.56, 0.7); at(56, 24, 3.5, 0.5, -0.9); at(18, 9, 5, 0.66, 0.6);
	many(13, (i) => { const a = i / 13 * TAU, t = lit(a); lay(cos(a) * 80, sin(a) * 80, 18, 6, a + 1.57, tone(C.brass, 0.26 + 0.74 * t), 1.2); lay(cos(a + 0.1) * 76, sin(a + 0.1) * 76, 15, 3.5, a, tone(C.brass, lit(a + 1.5) * 1.05), 1); });
	many(5, (i) => { const a = i * TAU / 5 + 0.3; ring(cos(a) * 37, sin(a) * 37, 17, 17, 10, (b) => [16, 3, tone(C.brass, 0.95 - 0.85 * lit(b)), 0.9, 0.3]); });
}
function key(c, f) {
	const t = (x0, y0, x1, y1) => slab(c, f, box(x0, y0, x1, y1), fade(c, x0, 0, x1, 0, C.brass, [[0, 0.14], [0.2, 0.38], [0.45, 0.3], [0.72, 0.96], [1, 0.4]]), 1.57, 0.9);
	t(-8, -34, 8, 118); t(-15, -28, 15, -10); t(-12, 62, 12, 70); t(-10, 112, 10, 122);
	slab(c, f, pts('8,76 52,74 52,84 41,84 41,91 54,91 54,112 42,112 42,102 30,102 30,112 8,112'), fade(c, 8, 74, 54, 112, C.brass, [[0, 0.44], [1, 0.72]]), 0, 0.9);
}
function keys() {
	for (const [x, y, r] of [[0, -82, 23], [-27, -46, 20], [27, -46, 20]]) { ring(x, y, r, r, 16, (a) => [r * 0.9, 15, tone(C.brass, 0.2 + 0.4 * lit(a)), 0.7, 0.3]); ring(x, y, r + 4, r + 4, 18, (a) => [r * 0.62, 5, tone(C.brass, 0.1 + 0.95 * lit(a)), 1.2, 0.3]); ring(x, y, r - 5, r - 5, 14, (a) => [r * 0.5, 3, tone(C.brass, 0.95 - 0.9 * lit(a)), 0.7, 0.3]); }
	line(3.5, -14, 3.5, 108, 3.6, tone(C.brass, 1), 1.3); for (const y of [-26, 65, 116]) lay(4, y, 16, 4, 0, tone(C.brass, 0.95), 1.3);
	line(10, 76, 50, 75, 3.5, tone(C.brass, 0.95), 1.2);
}
function many2(n, r) { const s = []; many(n, (i) => s.push([cos(i / n * TAU) * r, sin(i / n * TAU) * r])); return s; }
const STAR = []; many(10, (i) => STAR.push([cos(i * PI / 5 - PI / 2), sin(i * PI / 5 - PI / 2)].map((v) => v * (i % 2 ? 36 : 86))));
const tip = (i) => { const a = (i + 0.5) * PI / 5 - PI / 2 + (i % 2 ? 0.75 : -0.75); return lit(a); };
function star(c, f) { many(10, (i) => { const [x, y] = STAR[i], [u, v] = STAR[(i + 1) % 10]; slab(c, f, [[0, 0], [x, y], [u, v]], fade(c, 0, 0, i % 2 ? u : x, i % 2 ? v : y, C.paper, [[0, tip(i) * 0.95], [1, 0.14 + tip(i) * 0.9]]), atan2(i % 2 ? v : y, i % 2 ? u : x), 0.7); }); }
function stars() { many(10, (i) => { const [x, y] = STAR[i], [u, v] = STAR[(i + 1) % 10]; line(0, 0, x * 0.96, y * 0.96, i % 2 ? 2.4 : 4, tone(C.paper, 0.4 + 0.5 * tip(i)), 1); line(x, y, u, v, 3, tone(C.paper, 0.2 + 0.85 * lit((i + 0.5) * PI / 5 - 1.57)), 0.9); }); }
// A folded paper plane on its way to the light
const PLANE = ['200,-92 -206,-64 -92,2', '200,-92 -92,2 -66,86 -40,28', '200,-92 -40,28 48,128'].map(pts);
function plane(c, f) {
	slab(c, f, PLANE[0], fade(c, -200, -40, 200, -90, C.paper, [[0, 0.46], [0.6, 0.72], [1, 0.92]]), -0.1, 0.8);
	slab(c, f, PLANE[1], fade(c, -80, 60, 200, -92, C.paper, [[0, 0.12], [1, 0.4]]), -0.4, 0.4);
	slab(c, f, PLANE[2], fade(c, 0, 90, 200, -92, C.paper, [[0, 0.76], [1, 1]]), -0.75, 0.9);
}
function planes() {
	const L = (x, y, u, v, w, t) => line(x, y, u, v, w, tone(C.paper, t), 1.1), t = dark ? 0.78 : 1;
	L(180, -91, -190, -65, 4, t); L(-200, -62, -96, 0, 4, 0.64); L(182, -86, -84, 0, 4, 0.98); L(176, -88, -140, -30, 2.6, 0.86);
	L(184, -83, -34, 25, 4, 1); L(190, -78, 52, 120, 5, 1); L(-38, 30, 44, 122, 4, 0.9); L(174, -72, 12, 80, 2.6, 0.5); L(180, -78, -60, 80, 3, 0.34);
	// Ruled lines of the page it was folded from
	many(5, (i) => { const k = 0.28 + i * 0.13, x = lerp(200, -206, k), u = lerp(200, -92, k); L(x + 6, lerp(-92, -64, k) + 2, u + 4, lerp(-92, 2, k) - 4, 2, dark ? 0.42 : 0.5); });
}
const THINGS = { cog: [cog, cogs, 84, many2(18, 78)], key: [key, keys, 118, pts('0,-106 48,-46 12,-24 12,74 52,74 52,112 -10,120 -12,-24 -48,-46')], star: [star, stars, 86, STAR] };
// Glow around a thing: thin strokes that run outward
function halo() { many(260, () => { const a = rnd() * TAU, r = 40 + 190 * rnd() ** 1.2; lay(cos(a) * r, sin(a) * r, 80 + rnd() * 60, 26 + rnd() * 14, a, tone(C.ember, dark ? 0.66 - r * 0.0014 : 0.4), (dark ? -0.2 : -0.3) * (1 - r / 240), near(0.2)); }); }

/* ── On the desk ── measured from the desk's near edge, below the bulb or from the left side */
// A pencil from its end at x, y: direction, length, paint
function pencil(c, f, x, y, a, l, go, t, w = 9) {
	const q = (s, fill, h) => slab(c, f, s.map(([u, v]) => { const [p, r] = turned(u, v, a); return [x + p, y + r]; }), fill, a, h);
	many(3, (i) => q(box(0, -w + i * w * 0.67, l - 32, -w + (i + 1) * w * 0.67 + 1), ink(go, clamp(t * [0.5, 0.78, 1.1][sin(a) > -0.7 && cos(a) > 0 ? 2 - i : i], 0, 1)), 0.6));
	q([[l - 34, -w], [l - 34, w], [l - 4, 2.4], [l - 4, -2.4]], ink(C.paper, t * 0.92), 0.8); q([[l - 11, -3.6], [l, 0], [l - 11, 3.6]], ink(C.navy, 0.02), 0.3);
}
// A crumpled page: flat bits that look every way
function crumple(c, f, x, y, r, L) {
	seed = 977 + x; const s = [], o = []; many(24, (i) => { const a = i * TAU / 24, k = r * (0.9 + near(0.1)); o.push([x + cos(a) * k, y + sin(a) * k]); });
	many(40, () => { const a = rnd() * TAU, p = sqrt(rnd()) * 1.02, u = cos(a) * p, v = sin(a) * p; s.push([u, v, u * 0.75 + near(0.75), v * 0.75 + near(0.75), sqrt(max(0.05, 1 - p * p))]); });
	pool(c, x - L[0] * r * 0.5, y + r * 0.82, r * 1.25, r * 0.24, dark ? 0.02 : 0.24, 0.2);
	trim(c, f, o);
	for (let j = -r; j < r; j += 1.5) for (let i = -r; i < r; i += 1.5) {
		// The two folds nearest to this place. Where they meet the paper has a soft ridge
		let b, e, m = 9, n = 9; for (const q of s) { const d = hypot(i / r - q[0], j / r - q[1]); if (d < m) { n = m; e = b; m = d; b = q; } else if (d < n) { n = d; e = q; } }
		const g = (q) => 0.34 + 0.6 * (q[2] * L[0] + q[3] * L[1] + q[4] * L[2]), k = smooth(0.06, 0, n - m), t = clamp(lerp(g(b), g(e), k / 2) + 0.25 * k + m * 0.3, 0.12, 1);
		c.fillStyle = ink(C.paper, t); c.fillRect(x + i, y + j, 2, 2); f.fillStyle = way(b[2] * 3, 0.3 + t * 0.3); f.fillRect(x + i, y + j, 2, 2);
	}
	c.restore(); f.restore();
}
const RIGHT = [0.72, -0.56, 0.42], ABOVE = [0.1, -0.9, 0.42];
const BRUSHES = [[-16, -1.52, 318], [40, -0.84, 262]];
const WALL = 88, FOOT = 192;  // the mug, measured from the middle of its rim
const handle = () => { for (const [w, k] of [[25, 0.2], [11, 0.55]]) ring(-90, 90, 58, 52, 40, () => [22, w, tone(C.enamel, k + (dark ? 0 : 0.2)), 0.5, 0.2]); };
function* left(c, f) {
	const t = dark ? 0.8 : 1;
	pool(c, -90, 202, 200, 26, dark ? 0 : 0.3, dark ? 0.25 : 0.14);
	// What stands in the mug: a ruler, pencils, brushes
	slab(c, f, pts('-44,30 -110,-232 -70,-242 -6,30'), fade(c, -110, 0, -10, 0, C.wood, [[0, 0.42 * t], [1, 0.82 * t]]), 1.33, 0.7);
	pencil(c, f, 2, 40, -1.72, 236, C.navy, 0.72 * t); pencil(c, f, 52, 36, -1.05, 226, C.rust, 0.78 * t); pencil(c, f, 16, 40, -1.3, 280, C.brass, 0.7 * t);
	for (const [u, a, l] of BRUSHES) {
		const q = (s, go, k) => slab(c, f, s.map(([m, n]) => { const [p, e] = turned(m, n, a); return [u + p, 40 + e]; }), ink(go, k * t), a, 0.8);
		q(box(0, -6, l - 84, 6), C.wood, 0.5); q(box(0, 0, l - 84, 5), C.wood, 0.78); q(box(l - 88, -8, l - 48, 8), C.cool, 0.4); q(box(l - 88, 0, l - 48, 5), C.cool, 0.85); q([[l - 50, -9], [l - 30, -14], [l, 1], [l - 30, 13], [l - 50, 9]], C.brass, 0.4);
	}
	yield;
	blob(c, 0, 0, WALL, 20, 0, ink(C.navy, 0.3)); blob(c, 0, 3, WALL - 8, 15, 0, ink(C.navy, 0));
	lathe(c, f, 0, FOOT, (v) => WALL - 5 * smooth(0, FOOT, v), (u, v) => { const l = (dark ? 0.12 : 0.24) + (dark ? 0.78 : 0.74) * smooth(-0.55, 0.72, u) - 0.12 * smooth(0.8, 1, u) + 0.12 * bell(u, -0.96, 0.1); return v < 13 || v > 187 ? tone(C.navy, 0.1 + l * 0.5) : tone(C.enamel, l); }, 0.4, 19);
	yield;
	crumple(c, f, 256, 192, 54, RIGHT); crumple(c, f, 360, 220, 36, RIGHT);
}
function lefts() {
	const t = dark ? 0.85 : 1;
	// Marks on the ruler
	many(20, (i) => lay(-100 + i * 3.05, -222 + i * 11.8, i % 5 ? 10 : 20, 2.2, -0.2, tone(C.wood, 0.08), 0.5));
	line(-71, -240, -12, 6, 3.4, tone(C.wood, 0.95 * t), 1.1);
	// Light along the pencils
	for (const [u, a, l, go] of [[2, -1.72, 200, C.navy], [52, -1.05, 190, C.rust], [16, -1.3, 244, C.brass]]) { const [p, e] = turned(84, 4, a), [m, n] = turned(l, 4, a); line(u + p, 40 + e, u + m, 40 + n, 3, tone(go, 0.95 * t), 1.1); }
	// Bristles
	for (const [u, a, l] of BRUSHES) many(26, () => { const v = near(1), [p, e] = turned(l - 26 + near(10), v * 9, a); lay(u + p, 40 + e, 30, 3, a - v * 0.25, tone(C.brass, (0.5 + v * 0.34) * t + near(0.08)), 0.9, v * 0.5); });
	// The rim, a long light on the enamel, chips
	many(30, (i) => { const a = i / 30 * PI, u = cos(a), y = sin(a) * 19; lay(u * 87, y, 20, 7, -u * 0.3, tone(C.navy, 0.16 + 0.5 * smooth(-0.6, 0.7, u)), 1); if (u > 0.1 && u < 0.75) lay(u * 87, y - 2, 16, 3, -u * 0.3, tone(C.cool, 0.95 * t), 1.3); });
	many(8, (i) => lay(51 + near(2), 42 + i * 15, 28, 12 - abs(i - 3) * 1.6, 1.58, tone(C.enamel, 1), 0.9));
	for (const [u, v, s] of [[-9, 70, 9], [-5, 78, 6], [30, 176, 8]]) { lay(u, v, s * 1.7, s, 0.4, tone(C.navy, 0.05), 0.3); lay(u + 5, v - 4, s, 2.4, 0.9, tone(C.enamel, 0.9), 1.2); }
}
const BOOK = ['-262,-176 -12,-190 8,-46 -322,-34', '-12,-190 218,-178 300,-36 8,-46'].map(pts);
// A place on a page: u across, v down
const page = (i, u, v) => { const [a, b, c, d] = BOOK[i], p = [0, 1].map((n) => lerp(lerp(a[n], b[n], u), lerp(d[n], c[n], u), v)); p[1] -= 15 * sin(PI * (i ? u : 1 - u) ** 0.6) * (0.6 + 0.4 * v); return p; };
function right(c, f) {
	pool(c, -10, -12, 360, 30, dark ? 0.08 : 0.3, 0.14);
	// The cover, the pile of pages, and the two pages on top
	slab(c, f, pts('-274,-176 -12,-182 228,-178 318,-20 -340,-18'), ink(C.rust, dark ? 0.42 : 0.5), 0, 0.7);
	many(5, (k) => { for (const i of [0, 1]) { const s = []; many(13, (n) => s.push(page(i, n / 12, 0))); many(13, (n) => s.push(page(i, 1 - n / 12, 1))); slab(c, f, s.map(([x, y]) => [x, y + 13 - k * 3.2]), k < 4 ? ink(C.paper, k % 2 ? 0.34 : 0.62) : fade(c, 0, 0, i ? 290 : -310, 0, C.paper, [[0, dark ? 0.34 : 0.56], [0.16, 0.78], [0.42, 0.97], [1, dark ? 0.62 : 0.86]]), i ? 0.1 : -0.1, 0.3); } });
	crumple(c, f, -430, -50, 44, ABOVE);
	pencil(c, f, 356, -34, -2.84, 236, C.rust, 0.84, 9);
}
function rights() {
	const d = (i, s, w = 2.4, t = 0.2) => { const q = pts(s); for (let n = 1; n < q.length; n++) line(...page(i, ...q[n - 1]), ...page(i, ...q[n]), w, tone(C.navy, t), 0.5); };
	const round = (i, x, y, r, e, n = 18, a = 0, b = TAU) => { const s = []; many(n + 1, (k) => s.push((x + cos(a + (b - a) * k / n) * r) + ',' + (y + sin(a + (b - a) * k / n) * e))); return s.join(' '); };
	// On the left page: a plan of a bulb. On the right one: a wheel, a curve and notes in quick strokes
	d(0, '.5,.12 .5,.92', 2, 0.5); d(0, round(0, 0.5, 0.56, 0.17, 0.25, 16, -0.95, PI + 0.95)); d(0, '.4,.36 .43,.2 .57,.2 .6,.36'); d(0, '.43,.14 .57,.14'); d(0, '.44,.07 .56,.07'); d(0, '.44,.6 .47,.45 .5,.6 .53,.45 .56,.6', 2.6, 0.2);
	for (const y of [0.3, 0.4, 0.5]) d(0, `.08,${y} ${0.2 + near(0.03)},${y + 0.01}`, 2.4, 0.3);
	d(1, round(1, 0.28, 0.4, 0.13, 0.24)); d(1, round(1, 0.28, 0.4, 0.04, 0.07, 9)); many(6, (i) => { const a = i * 1.05; d(1, `${0.28 + cos(a) * 0.045},${0.4 + sin(a) * 0.08} ${0.28 + cos(a) * 0.12},${0.4 + sin(a) * 0.22}`, 2.4, 0.2); });
	many(5, (i) => { const y = 0.14 + i * 0.12; many(5 - i % 3, (j) => { const x = 0.52 + j * 0.08; d(1, `${x},${y} ${x + 0.04 + rnd() * 0.03},${y}`, 2.6, 0.3); }); });
	d(1, '.14,.88 .24,.8 .34,.86 .44,.72 .52,.76', 3, 0.16);
	// Edges that catch the light
	for (const [a, b] of [[[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]]]) many(9, (i) => line(...page(a[0], i / 9, 1), ...page(a[0], (i + 1) / 9, 1), 3.5, tone(C.paper, 1), 1.2));
	line(...page(0, 1, 0.1), ...page(0, 1, 0.92), 3, tone(C.wood, 0.14), 0.4);
	// The pencil's light and its brass end
	line(330, -50, 166, -101, 3, tone(C.rust, 1), 1.2); many(4, (i) => lay(350 - i * 5, -36 - i * 1.6, 18, 5, -1.27, tone(i % 2 ? C.brass : C.cool, 0.85), 1.1));
}

/* ── The room ── */
function* room(c, f) {
	const x = bx, y = FIRE * K * (slim ? 0.62 : 1);
	c.fillStyle = fade(c, 0, 0, W, 0, C.wall, dark ? [[0, 0.3], [0.35, 0.22], [0.7, 0.3], [1, 0.3]] : [[0, 0.36], [0.3, 0.7], [0.7, 0.74], [1, 0.5]]); c.fillRect(0, 0, W, HI);
	c.fillStyle = fade(c, 0, 0, 0, 800, C.wall, [[0, dark ? 0 : 0.3, 0.6], [1, 0.3, 0]]); c.fillRect(0, 0, W, HI);
	f.fillStyle = around(f, x, y, 0, 0.35); f.fillRect(0, 0, W, HI);
	// A cooler light on the left, so that things stand out from it
	puff(c, 430 * K, 520, 720 * K, C.wall, [[0, dark ? 0.62 : 0.95, 0.75], [0.5, dark ? 0.48 : 0.85, 0.4], [1, 0.4, 0]]);
	many(150, () => { const x = rnd() * W, y = rnd() * HI, r = 50 + rnd() * 150; puff(c, x, y, r, C.wall, [[0, (dark ? 0.3 : 0.66) + near(0.36), 0.24], [1, 0.3, 0]]); });
	yield;
	// The bulb's light goes out in rings
	puff(c, x, y, 1150 * K, C.wall, dark ? [[0, 1, 0.95], [0.25, 0.78, 0.8], [0.5, 0.62, 0.5], [1, 0.4, 0]] : [[0, 1, 0.8], [0.5, 0.9, 0.3], [1, 0.8, 0]]);
	puff(c, x, y, 560 * K, C.ember, dark ? [[0, 0.62, 0.9], [0.35, 0.44, 0.8], [0.65, 0.28, 0.45], [1, 0.1, 0]] : [[0, 0.66, 0.8], [0.4, 0.72, 0.5], [1, 0.9, 0]]);
}
function desk(c, f) {
	const x = bx, D = HI - 200 * max(0.7, K);
	slab(c, f, box(0, D, W, HI), fade(c, 0, 0, W, 0, C.wood, dark ? [[0, 0.3], [0.2, 0.36], [0.5, 0.16], [(x - 420 * K) / W, 0.34], [x / W, 0.74], [1, 0.5]] : [[0, 0.56], [0.5, 0.66], [x / W, 0.8], [1, 0.7]]), 0.02, 0.7);
	many(190, () => { const x = rnd() * W, v = D + 6 + rnd() * 200; blob(c, x, v, 40 + rnd() * 150, 2 + rnd() * 6, near(0.03), ink(C.wood, (dark ? 0.1 + 0.6 * exp(-(((x - bx) / 460 / K) ** 2)) : 0.62) + near(0.2), 0.26)); });
	shape(c, box(0, D - 3, W, D + 5), fade(c, 0, 0, W, 0, C.wood, dark ? [[0, 0.48], [0.5, 0.22], [x / W, 0.95], [1, 0.7]] : [[0, 0.8], [1, 0.96]]));
}
// Plans someone drew on the wall, and in daylight hatched shadows of what hangs there
const chalk = () => tone(dark ? C.paper : C.cool, dark ? 0.5 : 0.18);
function plan() {
	const a = dark ? -0.3 : -0.4, L = (x, y, u, v, w = 3) => { const n = max(1, round(hypot(u - x, v - y) / 60)); many(n, (i) => line(lerp(x, u, i / n), lerp(y, v, i / n), lerp(x, u, (i + 1) / n), lerp(y, v, (i + 1) / n), w, chalk(), a + near(0.1))); };
	const O = (x, y, r, w = 3) => ring(x, y, r, r, 10 + ceil(r / 5), () => [r * 11 / (10 + r / 5), w, chalk(), a, 0.2]);
	// A wheel driven by a smaller one
	const [x, y] = [420, 868]; O(x, y, 128); O(x, y, 112, 2.4); O(x, y, 26); many(8, (i) => { const d = i * PI / 4 + 0.2; L(x + cos(d) * 28, y + sin(d) * 28, x + cos(d) * 110, y + sin(d) * 110, 2.6); });
	O(x + 168, y - 92, 58); L(x - 160, y, x + 160, y, 2); L(x, y - 160, x, y + 160, 2); L(x + 10, y - 128, x + 140, y - 142, 2.6);
}
// A shadow on the wall, drawn in slanting strokes
function hatch(s, w, h, n, x = -40, y = 46) { for (let i = 0; i < n; i++) { const u = near(w), v = near(h), l = 12; if (inside(s, u, v) && inside(s, u - l, v + l) && inside(s, u + l, v - l)) lay(u + x, v + y, 46 + rnd() * 34, 6 + rnd() * 3, -0.8 + near(0.08), dark ? tone(C.wall, 0) : tone(C.cool, 0.1 + rnd() * 0.16), dark ? -0.2 : -0.2 - rnd() * 0.16, near(0.15)); } }
function shades() {
	const s = [];
	for (let y = -50; y < NECK + LONG; y += 12) { const g = y < 130 ? 9 : y < NECK ? 60 : girth(y - NECK); s.push([-g, y - 470]); s.unshift([g, y - 470]); }
	hatch(s, 200, 480, 5600, -236, 560);
}

/* ── What moves ── */
// What lights up, in this order: mug, star, cog, book, plane, key. And what is joined, 6 is the bulb
let hung, glow = [0, 0, 0, 0, 0, 0], clock = 0, lamp = 1;
const LINKS = [[0, 2], [2, 4], [4, 5], [6, 1], [1, 3]];

oil({
	picture(d, w, k) {
		C = d ? NIGHT : NOON; C.q = d ? C.ember : C.cool; W = w; K = k; dark = d; bx = W - lerp(200, 326, smooth(2320, 2540, W)) * K; slim = W < 1300;
		hung = { cog: [176 * K, 520, 1.3], plane: [420 * K, 300, 2.1], key: [590 * K, 560, 3.2], star: [bx - 350 * K, 300, 4.4] };
		const fine = [[22, 7, 3, 0.5, 0.15, 0.1], [14, 4.6, 4, 0.9, 0.2, 0.13], [10, 3.2, 2, 1, 0.2, 0.1, { fine: 1 }]], clear = [[30, 8, 3, 0.3, 0.1, 0.06], [18, 5, 4, 0.5, 0.12, 0.08], [12, 3.4, 3, 0.7, 0.12, 0.08, { fine: 1 }]], rim = [196 * K, HI - 254 * K], below = [bx, HI], top = [bx, 0];
		return {
			ground: d ? '3a2420' : 'c8b4a8',
			light: { angle: 2.5, relief: d ? 1 : 0.6, reach: d ? 240 : 330, bare: d ? 0.7 : 0.4 },
			sheets: [
				{ name: 'room', solid: true, coats: [{ paint: room, passes: [[140, 40, 3, 0.25, 0.3, 0.1], [80, 20, 2.6, 0.4, 0.35, 0.11], [44, 9, 1.8, 0.5, 0.4, 0.13]] }, { paint: desk, passes: [[90, 14, 4, 0.5, 0.04, 0.12], [50, 7, 4, 0.9, 0.06, 0.16]] }] },
				{ name: 'plan', at: [0, 0], x: 200, y: 660, w: 480, h: 420, coats: [{ dabs: plan }] },
				...(d ? [] : [{ name: 'shade', sprite: true, at: top, x: -520, y: -20, w: 560, h: 1040, coats: [{ dabs: shades }] }]),
				...Object.entries(THINGS).map(([n, [paint, go, h, s]]) => { const [x, y] = hung[n]; return { name: n, sprite: true, at: [x, y * K], x: -150, y: -y - 10, w: 260, h: y + 210, coats: [{ dabs() { hatch(s, 90, 124, 620); many(ceil(y / 30), (i) => lay(0, -h - i * 30, 44, 2.4, 1.57, tone(C.paper, d ? 0.42 : 0.24), 0.6)); } }, { paint, passes: fine }, { dabs: go }] }; }),
				{ name: 'plane', sprite: true, at: [hung.plane[0], 300 * K], x: -280, y: -130, w: 500, h: 340, coats: [{ dabs: () => hatch(pts('200,-92 -206,-64 -92,2 -66,86 -40,28 48,128'), 210, 130, 1100, -46, 60) }, { paint: plane, passes: fine }, { dabs: planes }] },
				{ name: 'halo', sprite: true, at: [0, 0], x: -300, y: -300, w: 600, h: 600, coats: [{ dabs: halo }] },
				{ name: 'left', at: rim, x: -256, y: -366, w: 720, h: 622, coats: [{ dabs: handle }, { paint: left, passes: fine }, { dabs: lefts }] },
				{ name: 'right', at: below, x: -490, y: -230, w: 880, h: 232, coats: [{ paint: right, passes: fine }, { dabs: rights }] },
				{ name: 'bulb', sprite: true, at: top, x: -210, y: -20, w: 420, h: 940, coats: [{ paint: bulb, passes: clear }, { dabs: gleams }] }
			]
		};
	},
	change(o, state) { if (state === 'writing') clock = 0; },
	move: 'return vec2(0);',
	// Z[0]: how much brighter the bulb is than painted, where it hangs, how far it reaches. Kind 10 to 11: a thing that lights up
	tint: `vec2 d=(p-Z[0].yz)/Z[0].w;float g=exp(-dot(d,d)),a=Z[0].x,l=dot(c,vec3(.33));if(k==3.)g=1.;
vec3 w=vec3(.5,.2,-.1)-l*vec3(.2,.38,.3);c*=1.+a*g*Z[1].x;c+=w*max(a,0.)*g*.5;if(k>=10.)c+=(w*.6+c*.25)*fract(k);return c;`,
	frame(o) {
		const T = o.T, t = o.think, live = o.state === 'writing';
		// The bulb: steady at rest, restless while the AI thinks, bright at the end
		const end = smooth(0, 0.9, o.since) * smooth(4.5, 1.6, o.since), wild = smooth(0.4, 0.6, ns1(T * 2)) + ns1(T * 6) * 0.25;
		lamp += (GLOW * (1 - t * FLICKER * (0.85 - 1.2 * wild)) + 0.12 * o.write + 0.5 * end + 0.03 * sin(T * 0.7) - lamp) * min(1, o.real * 9);
		const ease = (v, to) => v + (to - v) * min(1, o.real * 4);
		left2 = ease(left2, slim ? 0.8 : clamp(0.46 + o.gap * 0.00077, 0.7, 1)); right2 = ease(right2, slim ? 0.62 : clamp(0.5 + o.gap * 0.00097, 0.8, 1)); edge = ease(edge, o.edge);
		const fire = FIRE * K * right2, spark = (i, x, y, size = 1) => { if (shine[i] > 0.01) o.draw('halo', { x, y, size, alpha: shine[i] }); };
		o.Z.set([lamp - 1, bx, fire, (dark ? 760 : 560) * K, dark ? 0.9 : lamp < 1 ? 0.4 : 0.08]);
		// One after another they light up, then light runs from one to the next
		if (live) clock += o.dt;
		glow = glow.map((g, i) => { const s = clock / LIGHT_EVERY - i, on = s > 0 ? 0.72 + 0.28 * sin(s * 1.6) : 0; return live ? g + (on - g) * min(1, o.real * 2.5) : max(0, g - o.real / KEEP_LIGHT); });
		const shine = glow.map((g) => max(g, end));
		o.draw('room'); const desk = { pivot: [0, HI], x: edge, y: HI, size: left2 }; o.draw('plan', desk);
		const top = [bx, 0], sway = (0.006 * sin(T * 0.62) + 0.003 * sin(T * 1.07)) * SWING * (1 + t);
		if (!o.dark) o.draw('shade', { pivot: top, x: bx, turn: sway * 1.3, alpha: 0.9, size: right2 });
		// Where everything hangs just now
		const spots = [[edge + 200 * K * left2, HI - 430 * K * left2]], put = (n, i) => {
			const [x, h, s] = hung[n], far = n === 'star', size = far ? right2 : left2, y = h * size, e = far ? x + (1 - size) * 600 * K : edge + x * (slim ? 1 : size ** 1.5), a = (0.03 * sin(T * (0.5 + s * 0.06) + s * 3) + 0.016 * sin(T * 1.3 + s)) * SWING * (1 + shine[i]), fly = n === 'plane', p = fly ? [e + 16 * K * sin(T * 0.31), y * K + 20 * K * sin(T * 0.47)] : [e - sin(a) * y * K, y * K * cos(a)];
			spots[i] = p;
			spark(i, ...p, size);
			return () => o.draw(n, { pivot: [x, h * K], x: p[0], y: p[1], size, turn: fly ? a * 1.4 : a, kind: 10 + min(0.99, shine[i]) });
		};
		const go = [put('star', 1), put('cog', 2), put('key', 5), put('plane', 4)];
		spots[3] = [bx - 130 * K, HI - 130 * K]; spots[6] = [bx - 150 * K * right2, fire];
		spark(0, ...spots[0]); spark(3, ...spots[3]);
		// Thin strokes join them
		begin(0, 0); const z = K; K = 1;
		for (const [a, b] of LINKS) { const g = a > 5 ? shine[b] : min(shine[a], shine[b]); if (g < 0.02) continue; const [x, y] = spots[a], [u, v] = spots[b], n = ceil(hypot(u - x, v - y) / (22 * z)), m = smooth(0, 0.6, g) * n; for (let i = 2; i < min(m, n - 1); i++) { const q = (k) => [lerp(x, u, k) + 26 * z * sin(k * PI) * (a % 4 ? -1 : 1), lerp(y, v, k) + 34 * z * sin(k * PI)], p = bell(i / n, T * 0.5 % 1.6 - 0.3, 0.12); line(...q(i / n), ...q((i + 0.72) / n), (5 + 5 * p) * z, tone(C.ember, dark ? 0.55 + 0.25 * g + 0.2 * p : 0.26 + 0.2 * p), 1); } }
		K = z; o.dabs(list);
		go.forEach((g) => g());
		o.draw('left', { ...desk, kind: 10 + 0.5 * min(0.99, shine[0]) }); o.draw('right', { kind: 10 + 0.5 * min(0.99, shine[3]) });
		o.draw('bulb', { pivot: top, x: bx, turn: sway, kind: 3, size: right2 });
		filament(o, sway);
	}
});
const ns1 = (x) => noise(x, 7.3);
function filament(o, turn) {
	begin(bx, 0);
	const h = clamp(lamp, 0, 1.6), add = (x, y, l, w, a, t, k, b) => { const [u, v] = turned(x * right2, y * right2, turn); lay(u, v, l * right2, w * right2, a + turn, t, k, b); };
	// The glare, a few long thin strokes
	many(26, (i) => { const a = i / 26 * TAU + 0.1 * sin(o.T * 0.3 + i), r = 62 + 26 * (i % 3); add(cos(a) * r, NECK + 268 + sin(a) * r, 130, 30, a, tone(C.ember, dark ? 0.78 : 0.42), (dark ? -0.13 : -0.22) * h * h); });
	WIRE.forEach(([x, y, a], i) => {
		const hot = (k) => tone(C.ember, clamp(k * (dark ? 0.3 + 0.7 * h : 0.6 * h - 0.06), 0, 1));
		if (i % 4 == 2) add(x, NECK + y, 84, 34, a, tone(C.ember, dark ? 0.72 : 0.44), (dark ? -0.42 : -0.44 * h) * h);
		add(x, NECK + y, 12, 7, a, hot(0.74), 0.4); add(x, NECK + y, 12, 4, a + 1.1, hot(i % 2 ? 1 : 0.9), 0.9, 0.4);
	});
	o.dabs(list);
}
