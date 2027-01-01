/**
 * Title: The Old Library (WebGL)
 * Description: An oil painting of a deep library by lamplight, with a cat asleep. A book glows while the AI thinks, and floats open while it writes.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const FLICKER      = 1;    // how much the lamp flickers (0-3)
const BREATH       = 1;    // how deep the cat breathes (0-3)
const TWITCH_EVERY = 14;   // seconds between twitches of an ear or the tail, 0 for none (0-120)
const DUST         = 26;   // specks of dust in the light (0-60)
const BOOK_LIGHT   = 1;    // how bright the magic book shines (0-2)
const PAGE_EVERY   = 2.4;  // seconds between turned pages while the AI writes (1-20)
const RELIEF       = 1;    // how thick the paint looks (0-2)
const CANVAS_WEAVE = 1;    // how much canvas shows (0-2)
const TEXT_CALM    = 0.9;  // calm behind the text, with Calm Chat on (0-1)
const MAX_FPS      = 30;   // pictures a second (10-60)
const RENDER_SCALE = 1;    // sharpness (0.5-1)
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = true;  // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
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
	for (const q of pts.map ? pts : pts.split(' ').map((q) => q.split(','))) c.lineTo(...q);
	c.fillStyle = fill; c.fill();
}
// An ellipse, turned. And a soft round one: [place, tone, alpha] from the middle out, hx and hy say where its light sits
const blob = (c, x, y, rx, ry, turn, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fillStyle = fill; c.fill(); };
const stops = (g, l, list) => { list.forEach((s) => g.addColorStop(s[0], ink(l, s[1], s[2]))); return g; };
const puff = (c, x, y, r, l, list, hx = 0, hy = 0) => blob(c, x, y, r, r, 0, stops(c.createRadialGradient(x + hx * r, y + hy * r, 0, x, y, r), l, list));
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
uniform vec4 R,P,Q,Y,N,D[128];uniform ivec4 G;
out vec2 q;flat out vec3 a,b;flat out vec4 s;flat out float e;
uint H;
float r(){H=H*747796405u+2891336453u;uint w=((H>>((H>>28u)+4u))^H)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec4 C4(vec2 p){vec4 c=texture(C,p/R.zw);return vec4(c.xyz/max(c.a,.01),c.a);}
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
float ed(vec2 p){vec4 c=texture(C,p/R.zw);return lu(c.xyz)+c.a*.6;}
void main(){
vec2 o=vec2(gl_VertexID>>1,gl_VertexID&1),p,t;float an,ln,wd,th,bd;
gl_Position=vec4(2,2,2,1);
if(G.w<0){q=vec2(o.x,o.y*2.-1.);a=vec3(-1);e=2.;s=vec4(R.zw,0,100.5);gl_Position=vec4(o*2.-1.,0,1);return;}
if(G.w>0){vec4 A=D[gl_InstanceID*2],B=D[gl_InstanceID*2+1];p=A.xy-R.xy;ln=A.z;wd=A.w;an=B.x;th=B.z;bd=fract(B.w)*4.-2.;
H=uint(gl_InstanceID)*977u+uint(G.z);int k=int(B.y);a=vec3(k>>16,(k>>8)&255,k&255)/255.;b=mix(a,a*1.25+.03,r());e=2.;}
else{
int i=gl_InstanceID+G.z,n=G.x*G.y;vec2 j;e=2.;
{H=uint(i)*7919u+1u;r();int m=int(uint(i)*7919u%uint(n));j=(vec2(m%G.x,m/G.x)+vec2(r(),r())*1.3-.15)/vec2(G.xy);}
p=j*R.zw;vec2 sp=p;
vec4 c=C4(sp);if(c.a<.5)return;
vec4 f=texture(F,sp/R.zw);f.xyz/=max(f.a,.01);
float E=2.5+P.y*.3;vec2 g=vec2(ed(sp+vec2(E,0))-ed(sp-vec2(E,0)),ed(sp+vec2(0,E))-ed(sp-vec2(0,E)));
float m=length(g),l=lu(c.xyz),lit=smoothstep(Y.z,Y.w,l);
if(r()>mix(1.,smoothstep(.03,.2,m),Q.z)*mix(1.,lit*smoothstep(.35,.7,f.z),Q.y))return;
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
b=C4(sp+(vec2(r(),r())-.5)*P.y*3.).xyz*(1.+(r()-.5)*v*1.6)+w*(r()-.5)*v*.2;
th=Q.x*f.z*(.45+.9*l);
}
t=vec2(cos(an),sin(an));
q=vec2(o.x,(o.y*2.-1.)*1.35);p+=t*(o.x-.5)*ln+vec2(-t.y,t.x)*q.y*wd*.5;
s=vec4(ln,wd,th,r()+bd*4.);s.w=floor(bd*50.+100.)+r()*.99;
gl_Position=vec4(p/R.zw*2.-1.,0,1);}`;
const STROKE_F = `#version 300 es
precision highp float;precision highp int;
in vec2 q;flat in vec3 a,b;flat in vec4 s;flat in float e;
uniform sampler2D C;uniform vec4 R,Y,X;
uniform vec4 N;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
void main(){
float u=q.x,S=fract(s.w)*97.,bd=(floor(s.w)-100.)/50.,v=q.y+bd*(u-.5)*(u-.5)*min(1.5,s.x/s.y*.25)-bd*.06,w=abs(v);
if(u>e)discard;
float k=v*s.y*.5*X.x,L=u*s.x*X.x;
float hair=ns(vec2(k/1.5+S*7.,L/38.+S)),broad=ns(vec2(k/4.6+S*3.,L/60.-S)),B=hair*.5+broad*.5,G=smoothstep(.2,.8,hair)*.6+broad*.4;
vec2 px=gl_FragCoord.xy;
w/=(.5+.5*smoothstep(0.,.3,u))*(1.-.5*smoothstep(.4,1.,u));
float al=1.-smoothstep(.6,1.05,w+(B-.5)*.8);
al*=smoothstep(0.,2.+.3*s.y,L/X.x-s.y*.25*B)*smoothstep(-.02,.2,1.-u-.34*B);
if(a.r<0.)al=1.;
if(X.y>0.)al*=smoothstep(.35,.65,texture(C,px/X.x/R.zw).a);
float t=s.z,hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(.25+.5*min(1.,t*1.5));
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
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=step(1.5,O.w)*c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
k*=1.-min(1.,h.z*1.4)*.94*max(Y.z,smoothstep(-130.,10.,d));k=max(k,.9*step(Y.x-K.x,1050.)*smoothstep(190.,45.,Y.y-p.y));
k=max(k,X.z>0.?max(smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),smoothstep(190.,0.,p.y))*.5:max(smoothstep(90.,40.,p.y),smoothstep(110.,40.,p.x)*smoothstep(500.,280.,p.y))*.85);
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16), lo: 0 };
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
		if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw (gl.getProgramInfoLog(p)/*dev*/ + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))/*end*/);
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more }, l = q.light || [0.4, 0.75], put = (k, ...v) => gl.uniform4f(u[k], ...v);
		gl.useProgram(u.p);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, q.light ? 1 : 0, q.fine || 0, turn);
		put('Y', o.w2, HI, l[0], l[1]);
		put('X', s.px, q.mask || 0, 0, 0);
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
	function* build(dark, W, K, w2) {
		if (!progs) {
			const p = { stroke: program(STROKE_V, STROKE_F), sheet: program(SHEET_V, sheetF(theme.move, theme.tint)), light: program(FULL_V, LIGHT_F) };
			yield 1;
			for (const k in p) {  p[k] = checked(p[k]); }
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
			Object.assign(s, pair(ceil(s.w * s.px), ceil(s.h * s.px))); P.by[s.name] = s; made.push(s);
			into(s);
			const g = s.solid ? rgb(P.ground) : null;
			gl.clearBufferfv(gl.COLOR, 0, g ? [g[0] / 255, g[1] / 255, g[2] / 255, 1] : [0, 0, 0, 0]);
			gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, g ? 1 : 0]);
			yield 1;
			for (const c of s.coats) {
				if (c.paint) {
					const q = (c.detail || 0.5) * px, tw = ceil(s.w * q), th = ceil(s.h * q), cc = small(0, tw, th), cf = small(1, tw, th);
					for (const x of [cc, cf]) x.setTransform(tw / s.w, 0, 0, th / s.h, -s.x * tw / s.w, -s.y * th / s.h);
					cf.fillStyle = way(0, 0.4); cf.fillRect(s.x, s.y, s.w, s.h);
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
					if (!s.sprite) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
				}
				for (const p of c.passes || []) {
					const [long, wide, cover] = p, n = s.w * s.h * cover / (long * wide), nx = max(1, round(sqrt(n * s.w / s.h))), ny = max(1, round(n / nx)), part = max(200, floor(4e6 / (long * wide * s.px * s.px)));
					for (let i = 0; i < nx * ny; i += part) {
						into(s);
						const u = brush(s, p, s.c, s.g);
						gl.uniform4i(u.G, nx, ny, i, 0);
						gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, min(part, nx * ny - i));
						yield 2;
					}
				}
				if (c.dabs) { const list = c.dabs(); for (let i = 0; i < list.length; i += 600) { into(s); dabs(s, list.slice(i, i + 600)); yield; } }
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
		o.w2 = W;
		job = build(want, W, clamp(W / 2350, 0.42, 1));
	}
	let want = true;
	function work() {
		// The first picture has nothing to hold up
		const now = performance.now(), until = now + (pic ? 9 : 50);
		let s, heavy = 0;
		do { s = job.next(); if (s.value === 2) heavy++; } while (!s.done && (!pic || s.value !== 1) && heavy < (pic ? 3 : 24) && performance.now() < until);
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
	o.draw = (name, { x = 0, y = 0, turn = 0, flat = 1, kind = 0, pivot = null, size = 1 } = {}) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		gl.uniform4f(u.O, pivot ? x : s.x + x, pivot ? y : s.y + y, 1, kind);
		gl.uniform4f(u.Y, o.W, HI, size, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list) => { if (list.length) dabs(screen, list); };
	let screen, calmness = 1;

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
		o.gap = cx - lo - 464 / S; o.edge = lo; o.full = full; calmness = ease(calmness, full ? 0.8 : 1, 3);
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		o.lo = band[0] - half; o.hi = band[0] + half;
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
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0) * calmness);
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		const q = pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55];
		gl.uniform4f(u.V, q[0], q[1], q[2], q[3]);
		gl.uniform4f(u.Y, o.W, HI, o.full * 0.9, clamp((hi - o.hi) * 0.6, 270, 430));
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
				if (pic && !o.reduced) if (d.state === 'idle' && o.state !== 'idle' && d.ended === 'done') o.since = 0;
				o.state = d.state;
				break;
		}
	};
}
/* ══════════ end of OIL ══════════ */


// The paints, each from deep to pale
const LAMPLIGHT = {
	wood: '070504 150c07 2c190c 502d14 86501f c4843c f2c47c', air: '04090b 08141a 0e2229 1a3a40 3a5f60', wine: '0c0405 260a0d 4c1219 7e2226 b4483a e29468', teal: '03090b 08191d 0e3138 1b545a 4b8c86 a6ccb0', tan: '0b0603 281506 56300e 905820 c98e42 f4cf88',
	 navy: '04060b 0b1320 182842 30486a 687f98 b4bcb8', rust: '0c0502 2c0f05 622209 a04416 d47a34 f6bc7a', bone: '120d08 372a1a 6c5738 a98f60 dcc693 fff0cc', gilt: '140b03 4a2c0c 8a5a1c c9963c ffdc8c fff4cc',
	page: '1e130a 5a4226 a98a58 e6cb92 fff0c8 fffbe8', fur: '160803 451c08 8c4012 cc6f26 f0a456 ffdba0', glass: '04181c 0a3a40 127074 2b9c8c b4d08c ffe29a', lamp: 'e07a20 ffbe58 ffe6a0 fffbe4'
};
const DAYLIGHT = {
	air: 'a3b8b0 c4d0c6 dcdfcc efead2 faf4e0', lamp: 'f2dcae faecca fff8e8 ffffff'
};
// By day all other paints are the same ones, seen in full light
for (const k in LAMPLIGHT) if (!DAYLIGHT[k]) { tone(LAMPLIGHT[k], 0); LISTS[DAYLIGHT[k] = k] = LISTS[LAMPLIGHT[k]].map((q) => q.map((v, i) => 255 * (v / 255) ** [0.56, 0.6, 0.68][i])); }
let COLORS, C, W, K, dark, F, vx, lx, ty, cx, cy, S, slot, marks = [], pick, list = [], ox = 0, oy = 0, os = 1, c, f;
const vy = 455, WALL = 1.22, DEEP = 4.7;
// From the room, in metres from the eye, to the picture
const at = (x, y, z) => [vx + x * F / z, vy + y * F / z];
// All tones are meant for the lamp. By day they are lifted
const up = (t) => dark ? t : 0.12 + 0.8 * min(t, 1.1), pale = (l, t) => tone(l, up(t)), wash = (l, t, a) => ink(l, up(t), a);
// Evenly spaced tones from left to right, or from above to below
const run = (x0, y0, x1, y1, l, s, a) => fade(c, x0, y0, x1, y1, l, s.map((t, i) => [i / (s.length - 1), up(t), a])), across = (x0, x1, l, s, a) => run(x0, 0, x1, 0, l, s, a), under = (y0, y1, l, s, a) => run(0, y0, 0, y1, l, s, a);
// How much light reaches a place
function light(x, y, z) {
	if (!dark) return 0.44 + 0.2 * smooth(1.3, 4, z) + 0.16 * smooth(0.8, -1, y);
	const r = (x - 0.98) ** 2 + (y - 0.24) ** 2 + (z - 1.02) ** 2;
	return 1.12 / (1 + r / 2.1) * (1 - 0.72 * smooth(0.15, 1.1, 0.1 - y)) * (1 - 0.45 * smooth(1.6, 3.4, z));
}
// Paints a shape: its color, the direction of the strokes, the thickness
const both = (s, fill, a = PI / 2, th = 0.8) => { shape(c, s, fill); shape(f, s, way(a, th)); };
const quad = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// A soft closed curve through points
function bend(p) {
	const o = [], n = p.length;
	for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) {
		const [a, b, c, d] = [-1, 0, 1, 2].map((k) => p[(i + k + n) % n]), t = j / 8;
		o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
	}
	return o;
}
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number)), soft = (s) => bend(pts(s));
// Strokes measured from a place and in its scale
const begin = (x, y, s) => { ox = x; oy = y; os = s; return list = []; };
const lay = (x, y, l, w, a, t, h = 0.8, b = 0) => { list.push([ox + x * os, oy + y * os, l * os, max(1.5, w * os), a, t.map((c) => min(c, 252)), h, b]); };
// A stroke from one point to another
const line = (l, [x0, y0], [x1, y1], w, t, h = 1) => l.push([(x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.1, max(1.5, w), atan2(y1 - y0, x1 - x0), t, h, 0]);

// One book on the wall: e is the side, -1 left; z from the near edge to the far one; y down. lean moves its top, out pulls it forward
// The same books by day and by night
function book(...a) { const k = rnd() * 2e9 | 1; volume(...a); seed = k; }
function volume(e, z0, z1, y0, y1, lean, out, p, flat) {
	const X = e * (WALL - out), B = e * (WALL + 0.19), s = F / z0, t = light(X, (y0 + y1) / 2, z0) * (0.86 + rnd() * 0.3),
		a = at(X, y0, z0), b = at(X, y0, z1), d = at(X, y1, z1 + lean), g = at(X, y1, z0 + lean);
	// The cover that looks at us, where a lower book stands before it, and the pages on top, seen from above
	both([a, at(B, y0, z0), at(B, y1, z0 + lean), g], across(a[0], a[0] + e * 0.13 * s, p, [t * 0.46, t * 0.1]), PI / 2, 0.5);
	if (y1 > 0.02) both([g, d, at(B, y1, z1 + lean), at(B, y1, z0 + lean)], wash(flat ? p : C.page, t * 0.72), 0, 0.6);
	// The round spine, its lit side toward the lamp, or toward the window by day
	const k = (dark ? [0.5, 1, 0.8, 0.4, 0.1] : [0.3, 0.7, 1, 0.8, 0.2]).map((v) => v * t);
	both([a, b, d, g], flat ? under(g[1], a[1], p, k) : across(a[0], b[0], p, k), flat ? 0 : PI / 2, 0.35 + t * 0.6);
	// What the last, small brush adds: raised bands, gilding, a label, worn edges
	const q = (u, v) => flat ? [v, 1 - u] : [u, v], P = (u, v) => ([u, v] = q(u, v), [0, 1].map((i) => lerp(lerp(a[i], b[i], u), lerp(g[i], d[i], u), v))), wide = flat ? a[1] - g[1] : abs(b[0] - a[0]);
	if (s < 330 * K || wide < 9 * K || t < 0.13) return;
	const r = s / 620 * clamp(wide / (26 * K), 0.5, 1.3), cross = (v, w, l, t, u = 0.8) => line(marks, P(0.1, v), P(u, v), w, pale(l, t)), kind = rnd(), v0 = 0.1 + rnd() * 0.06;
	for (let i = 0; i < 5; i++) { const v = rnd() * 0.7 + 0.15, u = (dark ? 0.08 : 0.35) + rnd() * 0.5; line(marks, P(u, v - 0.16), P(u, v + 0.16), 4.5 * r, pale(p, t * (0.92 + near(0.32))), 0.5 + t * 0.7); }
	if (kind < 0.62) {
		const n = 3 + floor(rnd() * 3), gilt = rnd() < 0.5, h = (0.9 - v0) / (n - 1), w = v0 + h * (n - 2) + 0.03, o = p === C.wine ? C.teal : C.wine;
		for (let i = 0; i < n; i++) {
			const v = v0 + h * i;
			cross(v - 0.018, 5 * r, p, 0.02, 0.9); cross(v, 6 * r, p, t * 1.12);
			if (gilt) cross(v + 0.03, 2.2 * r, C.gilt, t * (0.8 + near(0.3)), 0.72);
		}
		if (kind < 0.3 && !flat) {
			both([P(0.06, w), P(0.94, w), P(0.94, w + h - 0.06), P(0.06, w + h - 0.06)], across(a[0], b[0], o, k), 0);
			for (let i = 1; i < 4; i++) cross(w + (h - 0.06) * i / 4, 2.6 * r, C.gilt, t * (0.95 + near(0.2)), 0.56 + rnd() * 0.2);
		}
	} else if (kind < 0.85) for (const v of [0.08, 0.13, 0.84, 0.9]) cross(v, 2.6 * r, C.gilt, t * (0.75 + near(0.25)));
	if (!flat) cross(0.985, 4 * r, p, t * 1.15, 0.9);
}
const STEP = 0.4, LOW = 1.18;
// A wall of shelves, from far to near
function* shelves(e) {
	const ups = e < 0 ? [4.2, 3.1, 2.24, 1.34] : [3.7, 2.72, 1.68], over = (z, w) => ups.find((u) => z > u && z - w < u + 0.085), end = WALL * F / (e < 0 ? vx : W - vx) - 0.12, L = (x, y, z) => at(e * x, y, z), any = () => COLORS[floor(rnd() * 13)];
	both([L(WALL, -3, DEEP), L(WALL, LOW, DEEP), L(WALL, LOW, end), L(WALL, -3, end)], ink(C.wood, dark ? 0 : 0.2), PI / 2, 0.2);
	for (let i = 0; i < 9; i++) {
		const y0 = LOW - 0.1 - i * STEP, here = e < 0 && i === 3;
		let z = DEEP, mood = 2, far;
		while (z > end) {
			mood -= 1;
			const g = rnd(), mine = here && z > slot.z0 && z - 0.1 < slot.z1;
			if (here && z > slot.z1 && z - 0.13 < slot.z1) { if (z - slot.z1 > 0.02) book(e, slot.z1, z, y0, y0 - 0.27, 0, 0.01, C.teal); z = slot.z0; continue; }
			if (g < 0.035) { z -= 0.06 + rnd() * 0.14; z = over(z, 0) || z; continue; }
			if (g < 0.075 && z - 0.3 > end && !mine && !over(z, 0.3)) {
				// Some lie on their sides
				let y = y0; const w = 0.24 + rnd() * 0.05;
				for (let j = 0; j < 2 + rnd() * 3; j++) { const h = 0.035 + rnd() * 0.035, o = near(0.02); book(e, z - w + o, z + o * 0.5, y, y - h, 0, 0.01 + rnd() * 0.03, any(), 1); y -= h; }
				z -= w + 0.02; continue;
			}
			// Runs of the same kind, then a change
			if (mood < 0) mood = rnd() < 0.3 ? 4 + rnd() * 5 : rnd() * 2, far = any();
			const row = mood > 2.5 && far, w = row ? 0.05 : 0.026 + rnd() ** 1.6 * 0.062, h = row ? 0.27 + near(0.006) : 0.19 + rnd() * 0.155, l = row || any(), tilt = g > 0.94 ? 0.04 + rnd() * 0.04 : 0;
			if (over(z, w + 0.005)) { z = over(z, w + 0.005); continue; }
			z -= tilt;
			book(e, z - w, z, y0, y0 - h, tilt, near(0.018) + 0.006, l);
			z -= w + 0.002 + tilt * 0.3;
		}
		// The board they stand on, its edge worn bright
		for (let q = DEEP; q > end; q *= 0.9) {
			const z1 = q * 0.9, w = WALL - 0.03, y1 = y0 + 0.034, t = light(e * WALL, y0, q) * 0.72 + near(0.03), n = L(w, y0, q), m = L(w, y0, z1), a = atan2(m[1] - n[1], m[0] - n[0]);
			both([n, m, L(w, y1, z1), L(w, y1, q)], wash(C.wood, t), a);
			if (y0 < 0) both([L(w, y1, q), L(w, y1, z1), L(WALL + 0.1, y1, z1), L(WALL + 0.1, y1, q)], ink(C.wood, dark ? 0 : 0.14), a, 0.1);
			if (F / q > 300 * K) line(marks, n, m, 4.5 * F / q / 620, pale(C.wood, t * 1.3));
		}
		yield;
	}
	// Uprights between the cases
	for (const z of ups) if (z > end) {
		const w = WALL - 0.05, T = (k) => under(vy - 1.2 * F / z, vy + F / z, C.wood, [-1.2, 0, 1].map((y) => light(e * w, y, z) * k));
		both([L(w, -3, z), L(WALL + 0.01, -3, z), L(WALL + 0.01, LOW, z), L(w, LOW, z)], T(0.55));
		both([L(w, -3, z), L(w, -3, z + 0.085), L(w, LOW, z + 0.085), L(w, LOW, z)], T(0.8));
		if (F / z > 300 * K) for (let v = -1.2; v < 1; v += 0.2) line(marks, L(w, v, z), L(w, v + 0.22, z), 4, pale(C.wood, light(e * w, v, z) * 1.15 + near(0.06)));
	}
}
function* room(c0, f0) {
	c = c0; f = f0; marks = []; seed = 5;
	COLORS = [C.wine, C.teal, C.tan, C.tan, C.wood, C.navy, C.rust, C.rust, C.bone, C.wine, C.teal, C.wood, C.wood];
	// The far end: a tall window, night or a bright morning behind it
	const P = (x, y) => at(x, y, DEEP), w = 0.74, arch = [P(-w, 0.5)], air = dark ? C.air : C.lamp, low = vy + LOW * F / DEEP, rug = dark ? C.wine : C.navy;
	both(quad(0, 0, W, HI), ink(C.air, dark ? 0.16 : 0.5), PI / 2, 0.3);
	for (let i = 0; i < 13; i++) arch.push(P(-w * cos(i / 12 * PI), -1.5 - 0.7 * sin(i / 12 * PI)));
	arch.push(P(w, 0.5));
	both(arch, fade(c, 0, 0, 0, vy, air, [[0, 0.4], [1, dark ? 0.8 : 0.9]]), 0.9);
	for (let i = -1; i < 2; i++) both(quad(...P(i * 0.37 - 0.02, -2.2), ...P(i * 0.37 + 0.02, 0.5)), ink(C.wood, dark ? 0.1 : 0.95));
	for (let i = 0; i < 6; i++) both(quad(...P(-w, -1.5 + i * 0.4), ...P(w, -1.46 + i * 0.4)), ink(C.wood, dark ? 0.1 : 0.95), 0);
	// The floor, and a long runner on it
	const G = (x, z) => at(x, LOW, z), strip = (x0, x1, z, fill, a) => both([G(x0, z), G(x1, z), G(x1, z * 0.93), G(x0, z * 0.93)], fill, a);
	both(quad(0, low, W, HI), wash(C.wood, 0.2));
	for (let z = DEEP; z > 1; z *= 0.93) {
		for (let i = -10; i < 11; i++) strip(i * 0.2, i * 0.2 + 0.2, z, wash(C.wood, (dark ? light(i * 0.2, LOW, z) * 0.74 : 0.92) + near(0.07)), atan2(1, -i * 0.16));
		const t = dark ? light(0, LOW, z) : 1;
		strip(-0.64, 0.64, z, wash(rug, t * 0.9), 0); strip(-0.58, 0.58, z, wash(C.gilt, t * 0.6), 0); strip(-0.54, 0.54, z, wash(rug, t * 0.72), 0);
	}
	yield;
	yield* shelves(-1);
	yield* shelves(1);
	if (dark) {
		// The lamp warms what it reaches, and the air
		c.globalCompositeOperation = 'soft-light';
		puff(c, lx, ty - 300 * K, 900 * K, C.lamp, [[0, 0.2, 0.9], [0.5, 0, 0.5], [1, 0, 0]]);
		c.globalCompositeOperation = 'source-over';
		puff(c, lx, ty - 400 * K, 560 * K, C.lamp, [[0, 0.5, 0.3], [0.3, 0.2, 0.12], [1, 0, 0]]);
		return;
	}
	// The sun falls through another window, over the books on the right
	c.globalCompositeOperation = 'color-dodge';
	for (let i = 0; i < 12; i++) {
		const z = 0.84 + (i >> 2) * 0.25, y = -1.05 + i % 4 * 0.42 + z * 0.36, q = (a, b) => at(WALL - 0.02, b, a);
		for (let n = 0; n < 4; n++) { const m = n * 0.008; shape(c, [q(z + m, y + m), q(z + 0.22 - m, y + 0.08 + m), q(z + 0.22 - m, y + 0.46 - m), q(z + m, y + 0.38 - m)], 'rgba(138,104,74,.22)'); }
	}
	c.globalCompositeOperation = 'source-over';
	for (const x of [0, 260]) shape(c, [[W - 620 * K + x, 0], [W - 480 * K + x, 0], [W - 130 * K + x, 1000], [W - 330 * K + x, 1000]], fade(c, W - 480 * K + x, 500, W - 300 * K + x, 440, C.lamp, [[0, 0.5, 0], [0.5, 0.6, 0.26], [1, 0.5, 0]]));
}
// A ladder leans on the right wall, where the lamp still finds it
function ladder() {
	const P = (v, z) => at(lerp(0.86, WALL - 0.04, v), lerp(LOW, -1.75, v), z), o = marks, t = (v, z) => light(0.9, lerp(LOW, -1.75, v), z) * 1.25 + 0.05;
	const rail = (z, w) => { for (let i = 0; i < 26; i++) { const a = P(i / 26, z), b = P((i + 1.5) / 26, z), u = t(i / 26, z), m = ([x, y]) => [x + w * 0.28, y]; line(o, a, b, w, pale(C.wood, u * 0.42)); line(o, m(a), m(b), w * 0.4, pale(C.wood, u * 1.1 + near(0.08))); } };
	rail(2.3, 15 * K);
	for (let i = 1; i < 12; i++) { const v = i / 12, a = P(v, 1.86), b = P(v, 2.3); line(o, a, b, 7 * K, pale(C.wood, t(v, 1.86) * 1.15)); }
	rail(1.86, 19 * K);
	return o;
}

// Everything in front is measured from a place of its own
const into = (c0, f0, x, y, s) => { c = c0; f = f0; for (const q of [c, f]) { q.translate(x, y); q.scale(s, s); } };
const ring = (x, y, rx, ry, a = 0, b = TAU) => Array.from({ length: 33 }, (_, i) => { const t = lerp(a, b, i / 32); return [x + cos(t) * rx, y + sin(t) * ry]; });
// The table with the lamp and an open book
function* table(c, f) {
	into(c, f, lx, ty, K);
	for (let i = 0; i < 6; i++) blob(c, 70, 190 - i * 8, 560 - i * 40, 150 - i * 12, 0, ink(C.wood, 0, dark ? 0.3 : 0.12));
	both(pts('-10,150 -34,400 190,400 160,150'), across(-30, 190, C.wood, [0.04, 0.2, 0.3, 0.08]));
	both([...ring(70, 62, 500, 92, PI, 0), ...ring(70, 40, 500, 92, 0, PI)], across(-430, 570, C.wood, [0.25, 0.7, 0.8, 0.6, 0.4]), 0);
	both(ring(70, 40, 500, 92), across(-430, 570, C.wood, [0.34, 0.7, 0.95, 0.8, 0.5]), 0);
	for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = sqrt(rnd()), x = 70 + cos(a) * r * 440; blob(c, x, 40 + sin(a) * r * 78, 50, 3.5, 0, wash(C.wood, 0.9 - abs(x) / 560 + near(0.16), 0.45)); }
	blob(c, 20, 22, 130, 22, 0, ink(C.wood, 0, dark ? 0.7 : 0.4));
	yield;
	// The open book on the left, its pages full of light
	both(pts('-404,60 -352,12 -150,10 -128,64 -258,82'), wash(C.wine, 0.4), 0);
	both(soft('-394,52 -346,4 -300,-6 -254,10 -262,70 -320,46'), across(-394, -254, C.page, [0.62, 0.8, 0.8, 0.34]), 0.1, 1);
	both(soft('-262,70 -254,10 -208,-8 -158,2 -138,54 -200,46'), across(-262, -138, C.page, [0.5, 0.9, 0.95, 1]), -0.1, 1);
	yield;
	// The lamp: a turned brass foot, the oil, a glass shade
	for (const [s, r] of [['-84,8 -80,-8 -40,-20 -20,-34 20,-34 40,-20 80,-8 84,8 0,22', 84], ['-15,-28 -24,-52 -12,-74 -13,-108 -22,-122 -12,-134 12,-134 22,-122 13,-108 12,-74 24,-52 15,-28', 24], ['-20,-130 -62,-152 -72,-182 -52,-208 -22,-218 22,-218 52,-208 72,-182 62,-152 20,-130', 74]])
		both(soft(s), across(-r, r, C.gilt, [0.08, 0.2, 0.4, 0.28, 0.7, 0.86, 0.4, 0.16]), 0, 0.35);
	both(pts('-22,-212 -24,-262 24,-262 22,-212'), ink(C.lamp, 0.8));
	// The chimney stands out above
	both(pts('-26,-400 -22,-476 22,-476 26,-400'), under(-476, -400, C.lamp, [0.3, 0.8, 1]));
	const shade = [...ring(0, -252, 176, 30, PI, 0), ...soft('176,-252 168,-300 130,-360 62,-402 54,-414 0,-418 -54,-414 -62,-402 -130,-360 -168,-300 -176,-252 0,-240').slice(0, 82)];
	both(shade, under(-416, -222, C.glass, [0.36, 0.5, 0.62, 0.78, 0.96, 1])); shape(f, shade, around(f, 0, -460, PI / 2, 0.5));
	puff(c, 0, -280, 160, C.lamp, [[0, 0.9, 0.95], [0.4, 0.6, 0.6], [1, 0.4, 0]]);
	shape(c, shade, fade(c, -176, 0, 176, 0, C.glass, [[0, 0, 0.4], [0.35, 0.1, 0], [0.7, 0.2, 0], [1, 0, 0.3]]));
	both([...ring(0, -254, 178, 31, PI, 0), ...ring(0, -262, 176, 30, 0, PI)], across(-176, 176, C.gilt, [0.4, 0.95, 0.5]), 0, 1);
}
function glints() {
	begin(lx, ty, K);
	// The ribs and lights of the shade
	for (let i = -5; i < 6; i++) { const u = i / 5.6, P = (v) => [lx + u * (56 + 120 * sqrt(v)) * K, ty + (-410 + 160 * v ** 1.25 + 28 * sqrt(1 - u * u) * v) * K]; for (let j = 0; j < 4; j++) line(list, P(j / 4), P((j + 1) / 4), 5 * K, pale(C.glass, (0.3 + 0.13 * j) * (1 - 0.5 * u * u) + (i % 2 ? 0.1 : -0.12))); }
	for (let i = 0; i < 6; i++) lay(70 + i * 11, -372 + i * 11, 30, 7, 0.75 + i * 0.05, tone(C.page, 0.95), 1.3, 0.2);
	for (const [x, y, l, w, a] of [[30, -182, 40, 9, 1.4], [8, -122, 26, 5, 0], [34, -14, 50, 5, 0.2], [0, 14, 120, 4, 0], [0, -478, 40, 4, 0]]) lay(x, y, l, w, a, tone(C.gilt, 1), 1.3);
	// Lines on the open pages, and the light along their edges
	for (let j = 0; j < 7; j++) for (const e of [0, 1]) for (let i = 0; i < 4; i++) lay((e ? -232 : -352) + i * 24 + j * (e ? 1.5 : -4.5), 11 + j * 6 - (i % 3 ? 4 : 0), 17 + rnd() * 7, 2, e ? -0.06 : 0.08, tone(C.page, 0.34 + near(0.1)), 0.3);
	for (let i = 0; i < 26; i++) lay(-390 + i * 9.6, i < 14 ? 54 + max(0, i - 6) * 2 : 83 - i * 1.2, 20, 3, near(0.1), pale(C.page, 0.6 + near(0.3)));
	return list;
}

// The stool, in worn velvet, with a cushion
function stool(c, f) {
	into(c, f, cx, cy, S);
	const v = [0.1, 0.22, 0.38, 0.58, 0.64, 0.34];
	both(soft('-214,8 -204,70 -206,150 -110,172 0,178 110,172 206,150 204,70 214,8 0,30'), across(-210, 210, C.wine, v));
	for (let i = 0; i < 15; i++) { const u = -0.94 + i * 0.134, x = 212 * sin(u * 1.5), k = 6 - 5 * abs(u); both([[x - k, 46], [x + k, 46], [x + 2, 170], [x - 2, 170]], wash(C.wine, 0.03, 0.6), PI / 2, 0.3); }
	both(soft('-226,4 -216,-22 -120,-36 0,-40 120,-36 216,-22 228,4 214,32 110,48 0,54 -110,48 -214,32'), across(-226, 226, C.wine, v.map((b) => b * 1.16)), 0);
	blob(c, 0, -10, 200, 24, 0, across(-200, 200, C.wine, v.map((b) => b * 1.35)));
	blob(c, -6, 4, 168, 18, 0, ink(C.wood, 0, 0.6));
}
function velvet() {
	begin(cx, cy, S);
	for (let i = 0; i < 300; i++) { const u = near(1), y = 62 + rnd() * 96, r = 0.5 + 0.5 * sin(u * 47); lay(204 * sin(u * 1.5), y, 30 + rnd() * 30, 4.5, PI / 2 + near(0.08), pale(C.wine, (0.1 + 0.55 * smooth(-0.9, 0.7, u) * r) * (1.1 - y / 420) + near(0.05)), 0.4 + 0.5 * r); }
	// A cord around the cushion
	for (let i = 0; i < 74; i++) { const u = i / 73 * 2 - 1, x = 222 * sin(u * 1.5), q = sqrt(1 - (x / 226) ** 2), t = 0.6 * smooth(-1, 0.7, u) + near(0.1); lay(x, 26 + 30 * q, 11, 5, 0.9, pale(C.gilt, 0.18 + t), 1.1); }
	return list;
}
// The cat, curled up. Measured from the cushion under it
const BODY = soft('-172,-26 -182,-72 -164,-116 -122,-146 -66,-160 -8,-158 46,-144 90,-116 112,-70 104,-20 60,2 -60,8 -136,4'), SKULL = soft('54,-60 60,-92 84,-108 112,-112 142,-104 162,-82 166,-54 150,-28 120,-14 88,-18 62,-34');
const LIE = [[-170, -60, 1.9], [-120, -130, 2.6], [-40, -152, 3.1], [50, -134, 3.6], [-96, -66, 2.2], [-50, -60, 2.9], [0, -100, 2.9], [60, -80, 3.3], [-120, -10, 3.1], [20, -20, 3.1], [110, -98, 4.7], [84, -60, 3.6], [140, -60, 5.8], [112, -26, 1.6], [90, -2, 0], [140, -2, 0]];
function lie(x, y) { let u = 0, v = 0; for (const [a, b, c] of LIE) { const w = 1 / ((x - a) ** 2 + (y - b) ** 2 + 120) ** 1.5; u += cos(c) * w; v += sin(c) * w; } return atan2(v, u); }
function memory(c) { const m = c.getTransform(), { width, height, data } = c.getImageData(0, 0, c.canvas.width, c.canvas.height); return (x, y) => { const i = (clamp(round(y * m.d + m.f), 0, height - 1) * width + clamp(round(x * m.a + m.e), 0, width - 1)) * 4; return data[i + 3] > 200 ? [data[i], data[i + 1], data[i + 2]] : null; }; }
function cat(c, f) {
	into(c, f, cx, cy, S);
	for (let x = -210; x < 190; x += 9) for (let y = -190; y < 30; y += 9) { f.fillStyle = way(lie(x, y), 0.6); f.fillRect(x, y, 10, 10); }
	const clip = (s, t) => { c.save(); shape(c, s, wash(C.fur, t)); c.clip(); }, ball = (x, y, r, l, a, b, hx, hy) => puff(c, x, y, r, l, [[0, up(a), 1], [0.55, up((a + b) / 2), 0.8], [1, up(b), 0]], hx, hy);
	clip(BODY, 0.34);
	// The round of the back and of the thigh, lit from the right and above
	ball(10, -120, 130, C.fur, 0.82, 0.4);
	ball(-60, 10, 90, C.fur, 0.06, 0.1);
	blob(c, -92, -52, 86, 74, -0.2, wash(C.fur, 0.1, 0.5));
	puff(c, -90, -58, 80, C.fur, [[0, up(0.7), 1], [0.55, up(0.5), 1], [0.94, up(0.26), 0.9], [1, 0.2, 0]], 0.3, -0.4);
	ball(76, -40, 62, C.fur, 0.06, 0.1);
	shape(c, BODY, fade(c, -180, 0, 60, -60, C.wood, [[0, 0, dark ? 0.74 : 0.3], [1, 0, 0]]));
	c.restore();
	for (const s of ['60,-80 58,-144 74,-140 104,-106', '126,-110 156,-140 164,-130 162,-80']) both(soft(s), wash(C.fur, 0.74));
	both(pts('68,-98 66,-130 90,-108'), wash(C.rust, 0.66)); both(pts('138,-106 155,-126 156,-92'), wash(C.rust, 0.9));
	clip(SKULL, 0.5);
	ball(132, -80, 62, C.fur, 0.94, 0.5);
	ball(62, -40, 40, C.fur, 0.16, 0.3);
	for (const x of [104, 130]) ball(x, -38, 22, C.page, 0.84, 0.6);
	c.restore();
	shape(c, soft('62,-22 110,-16 160,-20 150,-8 108,-6 66,-8'), ink(C.fur, 0.04, 0.9)); blob(c, 112, -3, 62, 12, 0, wash(C.fur, 0.56)); blob(c, 150, -3, 24, 11, 0, wash(C.page, 0.7)); blob(f, 112, -3, 62, 12, 0, way(0, 0.8));
	pick = memory(c);
}
function fur() {
	begin(cx, cy, S);
	const hair = (many, size, x0, x1, y0, y1) => { while (many--) { const x = lerp(x0, x1, rnd()), y = lerp(y0, y1, rnd()), k = pick(x, y); if (!k) continue; const l = (k[0] + k[1]) / 400, m = 1 + near(0.08 + 0.16 * l); lay(x, y, size * (2.4 + rnd() * 1.6), size * (0.8 - l * 0.25), lie(x, y) + near(0.3), k.map((v) => v * m), 0.3 + l * 0.9, near(0.5)); } };
	hair(1500, 8, -185, 115, -165, 8);
	// Darker bands over the back and the thigh
	for (const [x, y, a, l] of [[-142, -112, 1, 50], [-106, -128, 1.15, 62], [-66, -132, 1.35, 70], [-24, -130, 1.55, 74], [18, -120, 1.75, 66], [54, -106, 1.95, 50], [-130, -62, 1.3, 46], [-100, -72, 1.5, 46], [-68, -66, 1.75, 42], [-150, -40, 1.3, 30]]) for (let i = 0; i < 26; i++) { const u = near(0.6), X = x + cos(a) * u * l + near(6) * (0.6 - u) + 14 * u * u, Y = y + sin(a) * u * l, k = pick(X, Y); if (k) lay(X, Y, 17, 4.6, lerp(a, lie(X, Y), 0.35) + near(0.5), k.map((v, j) => v * [0.6, 0.47, 0.42][j]), 0.5, near(0.5)); }
	// The light along the back
	for (let i = 24; i < 58; i++) for (let j = 0; j < 3; j++) { const [x, y] = BODY[i], [u, v] = BODY[i + 1]; lay(x + near(4), y + 4 + near(3), 20, 3.6, atan2(v - y, u - x) + near(0.45), pale(C.fur, 0.5 + i * 0.008 + near(0.12)), 1.2, near(0.5)); }
	// The tail comes around in front
	for (let i = 0; i < 260; i++) { const u = rnd(), w = near(1), b = u % 0.17 < 0.06 && u < 0.85; lay(lerp(-164, 62, u), -14 + 17 * sin(u * 3) + w * 15 * (1 - 0.35 * u), 24, 5.5, 0.28 * cos(u * 3.1) + near(0.25), pale(C.fur, (0.2 + 0.42 * u - w * 0.18 + (u > 0.88 ? 0.2 : 0)) * (b ? 0.55 : 1) + near(0.07)), 0.5 + u * 0.5, near(0.4)); }
	hair(760, 5.4, 50, 168, -146, 6);
	const D = tone(C.fur, 0.06), A = lay;
	// Closed eyes, nose, mouth and whiskers
	for (const [x, y, a] of [[90, -62, 0.18], [140, -62, -0.12]]) { A(x, y - 5, 27, 6, a, pale(C.fur, 0.96), 1, -0.9); A(x, y, 28, 5.4, a, D, 0.7, -1); A(x + (x < 100 ? -12 : 12), y - 2, 9, 3, x < 100 ? 2.6 : -0.5, D); }
	A(117, -47, 13, 8, 0, pale(C.wine, 0.84), 1, 0.4); A(117, -40, 9, 2.2, PI / 2, D, 0.5);
	for (const e of [-1, 1]) { A(117 + e * 7, -35, 14, 2.4, e * -0.1, D, 0.5, -0.9); for (const a of [-0.18, 0.04, 0.26]) A(117 + e * 40, -38 + a * 46, 52, 1.5, e * a, tone(C.page, 0.9), 0.8, e * 0.4); }
	return list;
}

// The book with a light in it: closed, seen from its spine and its front
function tome(c0, f0) {
	c = c0; f = f0;
	const { x0, x1, y0, y1, w } = slot, t = 0.62, p = C.teal;
	both(quad(x0 - w, y0, x0 + 1, y1), across(x0 - w, x0, p, [0.4, t]));
	both(quad(x0 - w * 0.9, y0 + w * 0.1, x0 - w * 0.1, y1 - w * 0.1), wash(C.gilt, t)); both(quad(x0 - w * 0.86, y0 + w * 0.14, x0 - w * 0.14, y1 - w * 0.14), wash(p, t));
	both([[x0, y0], [x1, y0 + 6 * K], [x1, y1 - 3 * K], [x0, y1]], across(x0, x1, p, [t, 0.72, 0.5, 0.1]));
}
function tooling() {
	const { x0, x1, y0, y1 } = slot, o = [];
	for (const [v, d, l, t, w] of [0.1, 0.27, 0.35, 0.44, 0.74, 0.91].flatMap((v) => [[v, 5, C.teal, 0.05, 4], [v, 0, C.teal, 0.9, 5], [v, -6, C.gilt, 0.95, 2.4]])) { const y = lerp(y0, y1, v) + d * K; line(o, [x0 + 2, y], [x1 - 4, y], w * K, tone(l, t)); }
	return o;
}
// The same book open, from its middle
const LEAF = pts('0,-104 40,-122 100,-122 168,-104 170,106 100,92 40,94 0,116');
function open(c, f) {
	into(c, f, 300, 300, 1.2 * K);
	for (const e of [-1, 1]) {
		const m = (s, k, d) => s.map(([x, y]) => [x * e * k, y + d]);
		both(m(pts('0,-106 180,-114 184,120 0,124'), 1, 0), wash(C.teal, 0.5));
		for (let i = 0; i < 3; i++) both(m(LEAF, 1.03 - i * 0.012, 7 - i * 3), wash(C.page, 0.5 + i * 0.12));
		both(m(LEAF, 1, 0), across(0, e * 170, C.page, [0.5, 0.84, 0.94, 1, 1, 0.96, 0.9]), e * -0.06, 0.6);
	}
}
function script() {
	begin(300, 300, 1.2 * K);
	for (const e of [-1, 1]) for (let j = 0; j < 11; j++) for (let i = 0; i < 5; i++) {
		if (j % 5 < 4 || i < 3) lay(e * (30 + i * 27) + 4, -88 + j * 16.4 - 14 * sin((30 + i * 27) / 57), 20 + rnd() * 7, 2.6, e * (i < 2 ? -0.1 : 0.08), tone(C.tan, 0.38 + near(0.14)), 0.4);
	}
	return list;
}

// The picture is built while this moves, so the moving has its own chance
const chance = Math.random;
let glow = 0, out = 0, wide = 0, leaf = 9, wait = 0, twitch = 6, motes = [], phone, seat = 1, spot = 1;
// Light from the page, turning: strips of a leaf that lifts, bends and falls
function turning(o, x, y, tilt, K) {
	const u = leaf, a = u * PI, l = [];
	for (let i = 0; i < 15; i++) {
		const r = (i + 0.5) / 15, b = a + 0.5 * sin(a) * (r - 0.5) * 2, X = cos(b) * r * 198, Y = -sin(b) * r * 74, t = 0.62 + 0.34 * abs(cos(b * 0.9 - 0.3)) - 0.16 * (i === 0);
		const py = Y - 4 - 12 * sin(r * 3);
		l.push([x + (X - py * tilt) * K, y + (X * tilt + py) * K, 266 * K, 23 * K * (0.4 + 0.7 * abs(cos(b))), PI / 2 + tilt, tone(C.page, t - 0.14), 0.8]);
	}
	o.dabs(l);
}

oil({
	picture(d, w, k) {
		C = d ? LAMPLIGHT : DAYLIGHT; W = w; K = k; dark = d; F = 1000 * K; S = 1.2 * K;
		vx = W * 0.475; lx = W - 330 * K; ty = 1078; cx = 560 * K; cy = 1106;
		// Where the magic book stands: on the left, at the height of the eye
		phone = W < 1000;
		const z0 = phone ? 1.5 : WALL * F / (vx - 470 * K), z1 = z0 + 0.075, y0 = LOW - 0.1 - 3 * STEP, a = at(-WALL + 0.03, y0 - 0.34, z0), b = at(-WALL + 0.03, y0, z1);
		slot = { z0, z1, x0: a[0], x1: b[0], y0: a[1], y1: at(0, y0, z0)[1], w: 0.25 * F / z0 };
		const z = max(0.55, K), T = slot.y1 - slot.y0, fine = [[24 * z, 7 * z, 3, 0.7, 0.1, 0.14, { mask: 1 }], [14 * z, 3.8 * z, 4, 0.9, 0.12, 0.16]];
		motes = Array.from({ length: DUST }, () => [rnd(), rnd(), rnd() * 9, 0.5 + rnd()]);
		return {
			ground: d ? '4a2c14' : 'b99a6a',
			light: { angle: d ? PI - 0.5 : 0.7, relief: d ? 1 : 0.62, bare: d ? 0.8 : 0.3, reach: d ? 270 : 330 },
			sheets: [
				{ name: 'room', solid: true, coats: [{ detail: 1, paint: room, passes: [[52 * z, 13 * z, 3, 0.45, 0.06, 0.2, { mask: 0 }], [30 * z, 6.5 * z, 3, 0.8, 0.06, 0.26], [18 * z, 4 * z, 3, 1, 0.05, 0.2, { fine: 1 }], [26 * z, 5 * z, 1.5, 1.2, 0.05, 0.34, { light: d ? [0.22, 0.5] : [0.6, 0.85] }]] }, { dabs: ladder }] },
				{ name: 'table', x: lx - 520 * K, y: ty - 500 * K, w: 1110 * K, h: HI - ty + 500 * K, coats: [{ detail: 1, paint: table, passes: [[44 * z, 12 * z, 4, 0.6, 0.08, 0.14, { mask: 1 }], [24 * z, 6 * z, 4, 1, 0.1, 0.18, { mask: 1 }], [13 * z, 3.6 * z, 3, 1, 0.1, 0.14, { fine: 1, mask: 1 }]] }, { dabs: glints }] },
				{ name: 'stool', x: cx - 300 * S, y: cy - 60 * S, w: 600 * S, h: 290 * S, coats: [{ detail: 1, paint: stool, passes: [[40 * z, 11 * z, 4, 0.6, 0.1, 0.14, { mask: 1 }], [22 * z, 5.5 * z, 3, 0.9, 0.12, 0.18, { mask: 1 }]] }, { dabs: velvet }] },
				{ name: 'cat', sprite: true, x: cx - 230 * S, y: cy - 190 * S, w: 460 * S, h: 230 * S, coats: [{ detail: 1, paint: cat, passes: fine }, { dabs: fur }] },
				{ name: 'tome', sprite: true, x: slot.x0 - slot.w - 20, y: slot.y0 - 20, w: slot.w + slot.x1 - slot.x0 + 40, h: T + 40, coats: [{ detail: 1, paint: tome, passes: fine }, { dabs: tooling }] },
				{ name: 'open', sprite: true, w: 600, h: 600, coats: [{ detail: 1, paint: open, passes: fine }, { dabs: script }] }
			]
		};
	},
	// Z[0]: how far the book is out, its place on the shelf, its light, the lamp's flicker. Z[1]: where its light is, breath, twitch. Z[2]: lamp, cat. Z[3]: gain, scale
	move: `if(k==2.)return p.x+Z[0].x<Z[0].y+2.*ns(p*.2)?vec2(9999.):vec2(0);
if(k==3.){vec2 q=(p-Z[2].zw)/Z[3].y;float b=smoothstep(0.,-120.,q.y)*smoothstep(120.,20.,q.x);vec2 r=vec2(-q.x*.012,-5.)*Z[1].z*b;
r.x+=Z[1].w*9.*smoothstep(-108.,-140.,q.y)*smoothstep(120.,140.,q.x);return r*Z[3].y;}
return vec2(0);`,
	tint: `if(k==2.)return c*((Z[3].x>1.?.62:.95)+Z[0].z*(Z[3].x>1.?1.3:.6))+vec3(.1,.07,.03)*Z[0].z;if(k==4.)return c*mix(vec3(1),vec3(1.22,1.1,.9),Z[0].z);
vec2 a=(p-Z[1].xy)/Z[3].y,b=(p-Z[2].xy)/Z[3].y;
if(k==5.)c*=1.+Z[3].x*vec3(.12,.07,.02)*smoothstep(210.,30.,length(b*vec2(1.,1.3)));
float g=Z[0].z/(1.+dot(a,a)/52000.)*smoothstep(1000.,300.,length(a)),f=Z[0].w/(1.+dot(b,b)/90000.);
c*=1.+f;
return c+(c*Z[3].x+Z[3].z)*vec3(1.,.8,.48)*g*(1.-c*.8);`,
	frame(o) {
		const dt = o.dt, Z = o.Z, T = o.T, go = o.write > 0.15 && o.state === 'writing', step = (v, to, r) => v < to ? min(to, v + dt * r) : max(to, v - dt * r), ease = (v) => v * v * (3 - 2 * v);
		// Out of the shelf, then open; closed, then back. While the AI thinks it pushes out a little, again and again
		if (go) { out = step(out, 1, 0.62); if (out > 0.98) wide = step(wide, 1, 0.75); } else { wide = step(wide, 0, 0.6); if (wide < 0.02) out = step(out, o.think > 0.1 ? 0.28 + 0.22 * sin(T * 1.9) : 0, 0.5); }
		// In a narrow window the cat and the lamp are smaller and keep to the sides of the text. Where the text takes all the room, the book opens on the right.
		// On a phone the cat and the book have a shelf at the top
		const follow = (v, to) => v + (to - v) * min(1, o.real * 4);
		seat = follow(seat, phone ? 1.1 : clamp((o.gap + 110) / 560 / K, 0.7, 1)); spot = follow(spot, clamp((o.gap + 330) / 760 / K, 0.84, 1));
		const full = o.full, size = clamp((o.gap + 70) / 470 / K, phone ? 1 : 0.8, 1), q = phone ? 1 : ease(out), v = ease(wide), sx = q * slot.w * 1.12, mx = phone ? W * 0.8 : slot.x0 - slot.w / 2, my = phone ? 168 : (slot.y0 + slot.y1) / 2, tx = phone ? mx : full ? W - 300 * K : min(625 * K, o.edge + o.gap / 2 + 30 * K),
			hx = full ? wide < 0.5 ? mx + sx : tx : lerp(mx + sx, tx, v), hy = lerp(my, phone ? 130 : my + 30 * K, v) + 7 * sin(T * 0.9) * K * v, tilt = 0.05 * sin(T * 0.6) * v - 0.04 * v, cat = phone ? W * 0.2 : lerp(o.edge + 244 * S * seat, cx, smooth(0.85, 1, seat)), lamp = W - lerp(212, 330, smooth(0.84, 1, spot)) * K;
		const pulse = 0.5 + 0.5 * sin(T * 1.9), done = smooth(0, 0.8, o.since) * (1 - smooth(2, 5, o.since)), want = BOOK_LIGHT * max(o.think * (0.55 + 0.6 * pulse), 0.3 * ease(out), v * (0.92 + 0.08 * sin(T * 1.7)), 1.3 * done);
		glow += (want - glow) * min(1, dt * 3);
		if (o.since < 0.1) twitch = 0;
		if (TWITCH_EVERY > 0 && (twitch -= dt) < -0.9) twitch = TWITCH_EVERY * (0.5 + chance());
		Z[0] = sx; Z[1] = slot.x0; Z[2] = glow; Z[3] = (dark ? (0.05 * sin(T * 1.3) + 0.04 * sin(T * 7.9)) * FLICKER : 0) + 0.22 * o.think * (pulse - 0.3) + 0.5 * done;
		Z[4] = lerp(slot.x1 + sx * 0.5, hx, v); Z[5] = hy; Z[6] = sin(T * 1.5) * BREATH; Z[7] = twitch < 0 ? sin(twitch * 21) * sin(-twitch * 3.4) : 0;
		Z[8] = lamp; Z[9] = ty - 300 * K; Z[10] = cx; Z[11] = cy; Z[12] = dark ? 6 : 1.1; Z[13] = K; Z[14] = dark ? 0.06 : 0.16;
		o.draw('room');
		if (wide < 0.5) o.draw('tome', { pivot: [slot.x0 - slot.w / 2, (slot.y0 + slot.y1) / 2], x: full ? mx + sx * !phone : lerp(mx + sx, hx, v), y: hy, flat: max(0.06, 1 - wide * 2), kind: 2 });
		o.draw('table', { pivot: [lx, HI], x: lamp, y: HI, size: spot, kind: 5 }); o.draw('stool', { pivot: [cx, HI], x: phone ? cx : cat, y: HI, size: phone ? 1 : seat });
		if (phone) o.dabs([[W / 2, 217, W * 1.4, 26, 0, tone(C.wood, dark ? 0.3 : 0.4), 1]]);
		o.draw('cat', { pivot: [cx, phone ? cy : HI], x: cat, y: phone ? 203 : HI, size: seat, kind: 3 });
		if (wide >= 0.5) {
			o.draw('open', { pivot: [300, 300], x: hx, y: hy, turn: tilt, flat: max(0.06, wide * 2 - 1), size, kind: 4 });
			if (wide > 0.99) { if (leaf < 1) { leaf += dt * 0.9; if (leaf < 1) turning(o, hx, hy, tilt, K * size); wait = PAGE_EVERY * (0.5 + chance() * 0.7); } else if ((wait -= dt) < 0) leaf = 0; }
		}
		air(o);
	}
});
// Dust in the light
function air(o) {
	const l = [], T = o.T;
	for (const [a, b, p, s] of motes) {
		const u = (a + T * 0.004 * s) % 1, r = (b + 1 - T * 0.006 * s % 1) % 1, x = dark ? lx + (u - 0.5) * 760 * K : W - 760 * K + u * 700 * K, y = dark ? ty - 760 * K + r * 640 * K : 120 + r * 800, k = sin(u * PI) * sin(r * PI);
		if (k > 0.15) l.push([x + 20 * sin(T * 0.3 + p), y, (5 + 5 * k) * s, (3 + 3 * k) * s, p + T * 0.2, tone(C.gilt, 0.3 + 0.5 * k), 0.5]);
	}
	// Sparks of gold rise from the magic book
	for (const [a, b, p, s] of motes) {
		const u = (b + T * 0.16 * s) % 1, k = sin(u * PI) * min(1, o.Z[2]), g = phone ? 0.4 : K;
		if (k > 0.1) l.push([o.Z[4] + ((a - 0.5) * 420 * (0.4 + u) + 22 * sin(T * s + p)) * g, o.Z[5] + (120 - 330 * u) * g, (9 + 9 * k) * g, (7 + 7 * k) * g, p + T, tone(C.gilt, 0.7 + 0.3 * k), 1]);
	}
	o.dabs(l);
}
