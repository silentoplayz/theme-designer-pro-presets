/**
 * Title: Reading above the Lake (WebGL)
 * Description: An oil painting of someone reading above a lake. Wind rises while the AI thinks, petals fly and pages turn while it writes, and a bell rings at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED = 1; // speed (0-3)
const WIND = 1; // wind in the leaves (0-2)
const PETALS = 90; // flying petals (0-150)
const PAGE_EVERY = 24; // seconds a page, 0 for never (0-300)
const SAILS = 5; // sails on the lake (0-9)
const LANTERN = 1; // the lantern in Dark (0-2)
const BIRDS = 26; // birds of the bell tower (0-50)
const RELIEF = 1; // thick paint (0-2)
const CANVAS_WEAVE = 1; // weave of the canvas (0-2)
const TEXT_CALM = 0.9; // quiet behind the text, with Calm Chat on (0-1)
const MAX_FPS = 30; // frame rate (10-60)
const RENDER_SCALE = 1; // sharpness (0.5-1)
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
const TAU = PI * 2;
let HI = 1300;  // the picture is 1300 units high, and o.W units wide
const clamp = (v, a, b) => min(b, max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (s) => [0, 2, 4].map((i) => parseInt(s.substr(i, 2), 16));
const css = (c, a = 1) => `rgba(${c.map(round)},${a})`;
// A color between the paints of a list such as '0a1440 12246a 1c3f9a', t from 0 to 1
const LISTS = {};
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = s.match(/.../g).map((q) => [...q].map((v) => v.charCodeAt() * 4 - 172))), f = clamp(t, 0, 1) * (l.length - 1), i = min(max(0, l.length - 2), floor(f)); return l[i].map((v, k) => lerp(v, (l[i + 1] || l[i])[k], f - i)); };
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
float m=length(g),l=lu(c.xyz);r();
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
vec4 u=C4(sp+(vec2(r(),r())-.5)*P.y*3.);b=(u.a<.5?c:u).xyz*(1.+(r()-.5)*v*1.6)+w*(r()-.5)*v*.2;
th=Q.x*f.z*(.45+.9*l);
}
t=vec2(cos(an),sin(an));
q=vec2(o.x,(o.y*2.-1.)*1.35);p+=t*(o.x-.5)*ln+vec2(-t.y,t.x)*q.y*wd*.5;
s=vec4(ln,wd,th,r()+bd*4.);s.w=floor(bd*50.+100.)+r()*.99;
gl_Position=vec4(p/R.zw*2.-1.,0,1);}`;
const STROKE_F = `#version 300 es
precision highp float;precision highp int;
in vec2 q;flat in vec3 a,b;flat in vec4 s;
uniform sampler2D C;uniform vec4 R,Y,X;
uniform vec4 N;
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
if(X.y>0.)al*=smoothstep(.35,.65,texture(C,px/X.x/R.zw).a);
float t=s.z,hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(.25+.5*min(1.,t*1.5));
vec3 o=mix(a,b,smoothstep(.4,.75,ns(vec2(v*2.6+S,u*1.6-S)))*.8)*(.95+.1*hair);
// Wet in wet: the paint takes on what lies under it
if(N.x>0.){vec4 l=texture(C,px/X.x/R.zw);if(a.r<0.){al*=l.a;ha=al*.5;hi=0.;}o=mix(o,l.xyz/max(l.a,.01),a.r<0.?1.:N.x*smoothstep(.5,.9,l.a));}
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,ha*X.z,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=q*R.zw+R.xy;p.y-=Y.z;gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=O.w==5.?c.a:0.;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
c=mix(c,mix(N.xyz*min(1.,.3+dot(c,vec3(.4))),c,.35),E*smoothstep(.95,.3,w+.25-E*.3)*.75);h.g*=1.-E*.6;
float wa=.13*(1.-.8*min(1.,h.g*2.2))*U.z;
vec2 g=vec2(hc(i+ivec2(1,0)).r-hc(i-ivec2(1,0)).r,hc(i+ivec2(0,1)).r-hc(i-ivec2(0,1)).r)*1.1+vec2(weave(px+vec2(1,0))-w,weave(px+vec2(0,1))-w)*wa*1.5;
// The quiet part follows the text. Its border is long and uneven, so no edge shows
float d=p.x<K.x?K.x-p.x-K.y:p.x-K.x-K.z;
d+=60.*sin(p.y*.0061+p.x*.003)+80.*(ns(p/170.)-.5);
float k=K.w*smoothstep(p.x<K.x?N.w:340.,-40.,d);
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.85*smoothstep(130.,46.,p.y)*max(.6,smoothstep(Y.x-330.,Y.x-170.,p.x))));
k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(110.,60.,(Y.y-p.y)*1300./Y.y));k*=1.-min(1.,h.z)*.92;
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, lo: 0, hi: 0, Z: new Float32Array(16) };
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
		if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)/*dev*/ + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))/*end*/);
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
		put('Q', thick, 0, 0, turn);
		
		put('X', s.px, q.mask || 0, s.hero || 0, 0);
		put('N', q.wet, 0, 0, 0);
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
	function* build(dark, W, K, w2) {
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
			Object.assign(s, pair(ceil(s.w * s.px), ceil(s.h * s.px))); P.by[s.name] = s; made.push(s);
			into(s);
			const g = s.solid ? rgb(P.ground) : null;
			gl.clearBufferfv(gl.COLOR, 0, g ? [g[0] / 255, g[1] / 255, g[2] / 255, 1] : [0, 0, 0, 0]);
			gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, g ? 1 : 0]);
			yield 1;
			for (const c of s.coats) {
				if (c.paint) {
					const q = (c.detail || 1) * px, tw = ceil(s.w * q), th = ceil(s.h * q), cc = small(0, tw, th), cf = small(1, tw, th);
					for (const x of [cc, cf]) x.setTransform(tw / s.w, 0, 0, th / s.h, -s.x * tw / s.w, -s.y * th / s.h);
					cf.fillStyle = way(0, 0.4); cf.fillRect(s.x, s.y, s.w, s.h);
					set(cc, cf);
					const it = c.paint();
					if (it && it.next) while (!it.next().done) yield;
					calm.drawImage(kit[0], s.x / W * 96, (s.y - (s.up || 0)) / HI * 48, s.w / W * 96, s.h / HI * 48);
					yield;
					if (s.c) { gl.deleteTexture(s.c); gl.deleteTexture(s.g); }
					s.c = texture(0, 0, kit[0]); s.g = texture(0, 0, kit[1]);
					yield 1;
					// First a thin wash of the shapes, so that no gap shows
					into(s);
					gl.uniform4i(brush(s, [1, 1], s.c, s.g).G, 1, 1, 0, -1);
					gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
				{ if (c.dabs) c.dabs(); const list = [...gone(), ...take()]; for (let i = 0; i < list.length; i += 600) { into(s); dabs(s, list.slice(i, i + 600)); yield; } }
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
		job = build(want, W, o.K);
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
		// In a narrow window everything is smaller, so the picture is higher
		o.K = clamp(w / h * 1300 / 2350, 0.42, 1); HI = 1300 / o.K;
		dpr = min(dpr, 1.5);
		px = min(h * dpr, 1700) / h * RENDER_SCALE;
		canvas.width = max(1, round(w * px)); canvas.height = max(1, round(h * px));
		px *= h / HI;
		drop(all); drop(old); all = old = null; fade = 0;
	}

	/* What a theme may call in frame() */
	// Lays a sheet. kind is told to move() and tint()
	o.draw = (name, kind = 0) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.O, 0, 0, 1, kind);
		gl.uniform4f(u.Y, o.W, HI, s.up || 0, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list, up) => { screen.hero = up >= 0; dabs(screen, list.map(([x, y, ...d]) => [x, y - (up || 0), ...d])); };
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
		const S = h / HI, c = column, half = textHalf() / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, goal = [cx, cx - lo - half < 130 ? cx - lo : half - 60, hi - cx < 900 ? hi - cx : min(half - 60, hi - cx - 470)];
		o.lo = cx - half; o.hi = cx + half;
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		if (!all) all = pair(canvas.width, canvas.height);
		screen = { x: 0, y: 0, w: o.W, h: HI, px: canvas.width / o.W };
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		gl.useProgram(u.p);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		gl.uniform4f(u.X, canvas.width, canvas.height, pic.dark ? 1.9 : 0, 0);
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) , 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		gl.uniform4f(u.V, pic.dark ? 0.84 : 0.34, pic.dark ? 0.005 : 0.64, 0.4, 0.55);
		gl.uniform4f(u.Y, o.W, HI, 0, 0);
		gl.uniform4f(u.N, ...xyz(pic.ground).map((v) => v / 255), 300);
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
				if (pic && !o.reduced) { if (d.state === 'idle' && o.state !== 'idle' && d.ended === 'done') o.since = 0; }
				o.state = d.state;
				break;
		}
	};
}
/* ══════════ end of OIL ══════════ */


// The paints, each from deep to pale: sky, hill, sea, leaf, bark, cloth, skin, straw, wall, roof, glow, lilac, red, blue, pink, earth
const NIGHT = [
	'0b0d20 151a36 262d52 434a78 7378a2 b0b0cc f4ecd6', '12142c 1e2344 333a62 545b86 8287ac a6a9c4', '0a1024 141d3a 28365a 4d5f86 8592b4 c3cade f8f6ea', '04090f 0a1519 14282a 24443c 45694f 86a077 c4cf9c',
	'0d0c1c 24233c 514f6e 8a88a4 c1bfcf ecebee', '1c1b3a 3a3860 66648e 9d98b8 d8cfd6 fff3da', '2a1420 5c3030 9c5f48 d69a70 f8d2a2', '231a24 4f3a38 8a683f c99e58 f4d794',
	'14142c 2c2c4c 56547a 8a86a2 bdb6bc ece2cc', '180f22 3a1f34 6b3644 9c5850 c98d70', '5c2410 b0561c f09a3c ffd07a fff6d0', '1e1440 443080 7d62b8 b49be0 e6d8fa', '2c0a1c 6c1630 b02c3c e2604c ffae8c',
	'0c1a4a 1f3c8c 4c78c8 9cc0ec', '3a1238 842c62 c8609a f0aac8', '0c0f18 1c2428 384038 66684a a09a66 d8c98c'
];
const NOON = [
	'7ea6cc a5c1d8 c8d6da e6e1d4 f7e5c4 fdedc8 fff8e2', '6a74a8 8a92bc a8aecb c3c3d4 dcd6d8 ece4da', '4f7a94 7299ae 98b6c2 bccdd0 dfe2d4 f8e8c0 fff8dc', '12251c 24411f 42652a 708c36 a9b64c e4da84 fbf3b8',
	'3a3048 6e6378 a79fa6 d6ccc4 f4ebdc fffdf4', '5a5490 8c86bc bab2d4 e2d8e0 fbf2e2 fffef6', '5a2a2a 99583c d08a5c f0b688 ffe0b8', '5a3c28 96692f cf9c46 f0cc78 fff0b8',
	'6a5a80 9c8494 c8ac9c ecd0a8 fdeac6 fffbe6', '5a2634 93402f c4643c e48e54 f8bf84', '7a4a10 d08c14 f8c030 ffe070 fff8c8', '3c2878 6a4eb0 9a80d4 c6b0ec efe4fc', '7a1020 b81f24 e2402c f87850 ffc09c',
	'1c3288 3a62c4 6c98e4 b4d0f4', '8a2660 cc4f8c ee8ab4 fccada', '3c3a20 6c682e a39a44 d2c268 f2e4a0'
];

let SKYS, HILLS, SEAS, LEAFS, BARKS, CLOTHS, SKINS, STRAWS, WALLS, ROOFS, GLOWS, LILACS, REDS, BLUES, PINKS, EARTHS, W, HZ, BY, SX, SY, dark, UP, sunx, suny, c, f, bits = [], marks = [], bell, wind = 0, page = 1, rest = 9, sail = 0, blow = 0;
const pts = (s) => s[0] == '!' ? s.match(/[^!]{4}/g).map((q) => [0, 2].map((i) => q.charCodeAt(i) * 52 + q.charCodeAt(i + 1) - 2920)) : s.split(' ').map((q) => q.split(',').map(Number));
const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
// Paints go on color (c) and form (f) at once
const set = (u, v) => { c = u; f = v; };
const both = (p, fill, a, th) => { shape(c, p, fill); shape(f, p, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
const clip = (p, go) => { for (const q of [c, f]) { q.save(); shape(q, p, '#0000'); q.clip(); } go(); c.restore(); f.restore(); };
// Single strokes: marks go on at once, bits when the coat below them is done
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0, l = marks) => l.push([x, y, max(2, a), max(1.7, b), q, tone(p, t), th, bend]);
const bit = (p, t, x, y, a, b, q, th, bend) => hit(p, t, x, y, a, b, q, th, bend, bits);
const line = (p, t, A, B, w, bend = 0, l = marks) => hit(p, t, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, hypot(B[0] - A[0], B[1] - A[1]) * 1.12 + 2, w, atan2(B[1] - A[1], B[0] - A[0]), 1, bend, l);
const take = () => marks.splice(0);
const gone = () => bits.splice(0);
const lay = () => marks.push(...gone());

// A heap of leaves, lit from the upper left. Cypresses stand upright. lo lifts its shade, for what is far away
function leaves(x, y, rx, ry, t, much, tall = 0, lo = 0.08, l = LEAFS) {
	many(9, (i) => { const a = i * 0.7, v = tall ? i / 4 - 1 : sin(a) * 0.3, u = tall ? 0 : cos(a) * 0.3; spot(x + u * rx, y + v * 0.78 * ry, rx * (tall ? 0.72 - abs(v - 0.3) * 0.42 : 0.26 + rnd() * 0.1), ry * (tall ? 0.3 : 0.27), 0, ink(l, lo + rnd() * 0.06), tall ? 1.57 : 0.8, 0.4); });
	many(much * 8, (i) => {
		const rim = i % 4 < 1, a = rnd() * TAU, d = rim ? 0.72 + rnd() * 0.3 : rnd() ** 0.4 * 0.85, v = sin(a) * d, u = cos(a) * d * (tall ? min(1, 0.85 + v * 0.5) : 1), q = clamp((-u * 0.85 - v * (tall ? 0.15 : 1) + 0.45) * 0.55, 0, 1), z = (5 + rnd() * 9) * min(0.85, 0.4 + min(rx, ry) / 150);
		bit(l, t * q * (1 - rim * 0.2) * (0.5 + 0.9 * noise(x / 9 + u * 5, v * 5)) + lo + rnd() ** 2 * 0.28, x + u * rx, y + v * ry, z * (1.5 + rim * 0.4), z * 0.6, tall ? 1.57 + near(0.4) : rim ? a + near(1.1) : rnd() * 3, 0.3 + q * 0.5, near(0.9));
	});
}

/* ── Sky and mountains ── */
// A mountain range through p (part of W, height over the far shore). t: how pale, n: how many faces, foot: how far its shore comes toward us
function* range(p, t, n, mist, foot) {
	const e = []; p = pts(p); foot += HZ;
	p.forEach(([x, y], i) => { const b = p[i + 1]; if (b) many(14, (j) => { const q = j / 14; e.push([lerp(x, b[0], q) * W, foot - lerp(y, b[1], smooth(0, 1, q)) - y * 0.16 * noise(i * 4 + j / 2.4, t * 9)]); }); });
	const all = [...e, [e[e.length - 1][0], foot], [e[0][0], foot]], peak = min(...e.map((q) => q[1]));
	both(all, fade(c, 0, peak, 0, foot, HILLS, [[0, t], [1, t + 0.2]]), 0.9, 0.3);
	clip(all, () => {
		many(n, (i) => {
			const q = e[floor(rnd() * e.length)], r = (1 - i / n) ** 1.5 * 170 + 24, x = q[0], y = q[1] + rnd() ** 1.6 * (foot - q[1]), a = near(0.2);
			both([[x, y - 6], [x - r * 1.2, y + r * 0.8], [x + near(r * 0.3), y + r]], ink(dark ? HILLS : SKYS, dark ? t + 0.22 + near(0.1) : 0.66 + near(0.14), 0.3), 2.5 + a, 0.4);
			both([[x, y - 6], [x + near(r * 0.3), y + r], [x + r * 1.1, y + r * 0.8]], ink(HILLS, t - 0.16 + near(0.1), 0.4), 0.65 + a, 0.2);
			if (i % 2) many(6, () => spot(x + near(r), y + r * rnd(), 20, 6, 0.5, ink(LEAFS, (dark ? 0.2 : 0.5) + rnd() * 0.2, 0.5 - t * 0.5), 1, 0.5));
		});
		// Haze lies over the water at their foot
		c.fillStyle = fade(c, 0, lerp(peak, foot, 0.2), 0, foot, SKYS, [[0, 0.7, 0], [1, 0.68, mist]]); c.fillRect(0, 0, W, HI);
	});
	yield;
}
function* sky() {
	const T = (q) => dark ? 0.06 + q ** 1.5 * 0.6 : 0.06 + q * 0.72;
	c.fillStyle = fade(c, 0, 0, W * 0.04, HZ, SKYS, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	many(150, () => { const x = rnd() * W, y = rnd(), r = 50 + rnd() * 150, t = T(max(0, y + near(0.16))); puff(c, x, y * HZ, r, SKYS, [[0, t, 0.3], [1, t, 0]]); blob(f, x, y * HZ, r, r * 0.4, near(0.5), way(near(0.8), 0.25 + rnd() * 0.4)); });
	yield;
	for (const r of [560, 360, 210, 120]) puff(c, sunx, suny, r, SKYS, [[0, 0.98, 0.36], [0.4, 0.8, 0.22], [1, 0.6, 0]]);
	// Clouds drawn out by the wind
	many(26, () => { const d = rnd(), x = rnd() * W; many(26, () => { const e = near(1), v = near(1); spot(x + e * 260, BY - 60 + d * 330 + v * 26 * (1 - e * e) - e * 24, 20 + rnd() * 50, 5 + rnd() * 8, -0.12, ink(SKYS, T(0.22 + d * 0.5) + 0.26 - v * 0.16, 0.34), -0.12, 0.95); }); });
	yield;
	if (dark) blob(c, sunx, suny, 48, 48, 0, ink(SKYS, 1));
	yield* range('-0.02,210 0.1,300 0.2,220 0.33,330 0.42,230 0.55,300 0.66,210 0.78,330 0.9,250 1.02,350', 0.56, 90, 0.9, 12);
	yield* range('-0.02,90 0.14,190 0.3,120 0.46,210 0.6,110 0.74,230 0.9,130 1.02,200', 0.42, 90, 0.8, 12);
}
// Two capes reach into the lake, nearer and deeper in color
function* capes() {
	yield* range('-0.02,190 0.1,290 0.24,230 0.32,120 0.39,40 0.43,0', 0.25, 90, 0.5, 44);
	yield* range('0.64,0 0.69,80 0.77,150 0.86,290 0.94,330 1.02,400', 0.13, 130, 0.5, 92);
}
const moon = () => {
	if (!dark) return;
	many(420, () => { const a = rnd() * TAU, d = sqrt(rnd()) * 46, x = cos(a) * d, y = sin(a) * d; hit(SKYS, 1 - 0.16 * noise(x / 20 + 7, y / 20), sunx + x, suny + y, 14, 12, a + 1.57, 0.4, 0.4); });
	many(46, () => hit(SKYS, 0.9, rnd() * W, rnd() * (BY + 190), 6, 4, rnd() * 3));
};

/* ── The lake ── */
function* sea() {
	const D = HI - HZ;
	both([[0, HZ - 4], [W, HZ - 4], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HZ + 760, SEAS, [[0, 0.74], [0.2, 0.6], [0.6, 0.39], [1, 0.18]]), 0, 0.5);
	// Light below the moon
	many(5, (i) => { puff(c, sunx, HZ + 120 + i * 110, 130 + i * 50, SEAS, [[0, 0.96, 0.3], [1, 0.7, 0]]); });
	// Long bands where a breath of wind touches it
	many(34, () => { const d = rnd() ** 1.3, x = rnd() * W, t = rnd() < 0.5 ? 0.86 : 0.3; many(16, (i) => { const e = i / 8 - 1; spot(x + e * 320, HZ + 20 + d * 560 + sin(e * 2.5 + x) * (4 + d * 12), 44, 2 + d * 6 * (1 - e * e), 0, ink(SEAS, t - d * 0.2, 0.3), 0, 0.6); }); });
	yield;
	many(1100, () => { const d = rnd() ** 1.3, x = rnd() * W, y = HZ + 2 + d * D, g = exp(-(((x - sunx) / (130 + d * 260)) ** 2)); spot(x, y, 12 + rnd() * 30 + d * 50, 1.3 + d * 5 * rnd(), near(0.04), ink(SEAS, (dark ? 0.6 : 0.64) - d * 0.42 + near(0.14) + g * 0.3, 0.5), near(0.14), 0.4 + rnd() * 0.5); });
	c.fillStyle = fade(c, 0, HZ - 6, 0, HZ + 90, SKYS, [[0, 0.72, 0.8], [1, 0.7, 0]]); c.fillRect(0, HZ - 6, W, 100);
}
const glints = () => many(560, () => { const d = rnd() ** 1.3, g = near(1) * rnd(); hit(SEAS, 1 - d * 0.16 - abs(g) * 0.3 - rnd() * 0.1, sunx + g * (150 + d * 420), HZ + 16 + d * 600, 8 + d * 20 + rnd() ** 3 * 40, 1.8 + d * 2.6, near(0.05), 0.9, near(0.3)); });

/* ── The hill town ── */
// The ground of its hill, seen from here
const rise = (x) => { const u = x / W; return BY + lerp(lerp(560, 500, smooth(0, 0.2, u)), 940, smooth(0.21, 0.44, u) ** 0.9); };
// A house: front of width w, its right side of depth d, a hipped roof. Lit from the left
const flat = (l, t, a, th, ...n) => { const p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); both(p, ink(l, t), a, th); };
function hut(x, y, w, h, d, t, r, l = WALLS) {
	const b = y - h, e = w * 0.1 + 3, p = h * 0.3 + w * 0.16, X = x + w, g = X + d * 0.3, k = X + d, v = b - d * 0.12, n = max(1, round(w / 19));
	flat(l, t, 1.5, 0.9, x, y, X, y, X, b, x, b); flat(l, t - 0.28, 1.5, 0.4, X, y, k, y - d * 0.3, k, v, X, b);
	flat(ROOFS, r, 1.2, 0.9, x - e, b + 3, X + 2, b + 3, g, b - p, x + w * 0.24, b - p); flat(ROOFS, r - 0.3, 1.8, 0.5, X + 1, b + 3, k + e, v + 2, g, b - p);
	for (let j = 3; j < p; j += 6) { const q = j / p; for (let i = x - e * (1 - q) + q * w * 0.24; i < X + q * d * 0.3; i += 7) bit(ROOFS, r + near(0.16) + 0.04, i + 3, b + 3 - j, 8, 4.4, 1.2, 1); }
	bit(WALLS, 0.02, x + w / 2, b + 5, w + e, 3, 0);
	// Windows
	many(n * round(h / 27), (i) => { const u = x + w * ((i % n) + 0.5) / n, z = b + 15 + (i / n | 0) * 25, on = dark && rnd() < 0.5; if (z < y - 8) { bit(on ? GLOWS : BLUES, on ? 0.75 : 0.1, u, z, 12, 6.5, 1.57); bit(BLUES, dark ? 0.3 : 0.5, u - 5, z, 12, 3, 1.57); } });
}
function* town() {
	const p = [], foot = (x) => BY + 1075 - 120 * smooth(0.26, 0.47, x / W); for (let x = -20; x < W * 0.46; x += 12) { p.push([x, rise(x)]); p.unshift([x, foot(x)]); }
	both(p, ink(LEAFS, dark ? 0.18 : 0.3), 0.7, 0.6);
	const A = bell[0], wood = (n, u0, u1, go, r) => many(n, (i) => { const x = W * lerp(u0, u1, i / n), z = r * (0.7 + rnd() * 0.6); leaves(x, go(x) - z * 0.3, z * 1.4, z, 0.6, 8 + z / 4, 0, 0.16); });
	// What grows behind the houses
	for (const [u, h, w] of pts('-250,190,22 -214,150,19 98,150,18 -150,120,16 128,120,15')) leaves(A + u, rise(A + u) + 20 - h / 2, w, h / 2, 0.8, 46, 1, 0.14);
	wood(26, 0, 0.42, rise, 24); lay(); yield;
	const T = dark ? 0.6 : 0.84, R = dark ? 0.56 : 0.58;
	// Houses on the crest, the church, then those that step down to the lake, close together
	for (let j = -1; j < 6; j++) {
		for (let u = -330 + max(0, j) * 44; u < (j < 0 ? 190 : 400); u += 48 + rnd() * 22) { const x = A + u, y = rise(x) + 46 + j * 38 + near(7); if (x < 50 || rnd() < j * 0.06 || y > foot(x) - 30 || j < 0 && abs(u + 30) < 110) continue; hut(x, y, 36 + rnd() * 22, 42 + rnd() * 26, 14 + rnd() * 12, T + near(0.12), R + near(0.1), [WALLS, WALLS, WALLS, ROOFS, WALLS, SKINS][rnd() * 6 | 0]); if (rnd() < 0.5) leaves(x + 62, y - 2, 17, 13, 0.7, 6); if (rnd() < 0.16) leaves(x - 8, y - 28, 9, 40, 0.8, 16, 1, 0.1); }
		yield; if (j < 0) nave(A, T, R);
	}
	// Pasture and woods lead down to the shore
	many(1100, () => { const x = rnd() * W * 0.45, y = lerp(rise(x) + 8, foot(x), rnd()), g = noise(x / 90, y / 22); if (x < A - 300 + (y - BY - 540) * 0.9) spot(x, y, 16 + rnd() * 40, 4 + rnd() * 8, 0.16, ink(g > 0.5 ? EARTHS : LEAFS, (dark ? 0.4 : 0.6) + near(0.12), 0.5), 0.16 + near(0.3), 0.8); });
	for (const q of [0.2, 0.42, 0.62, 0.8, 1]) { wood(24, -0.01, lerp(0.08, 0.47, q ** 0.6), (x) => lerp(rise(x) + 20, foot(x), q) + 10 * sin(x / 40), 30 + q * 12); yield; }
}
// The church and its bell tower. bell is where the bell hangs
function nave(A, T, R) {
	const N = (s, l, t, a, th) => both(pts(s).map(([x, y]) => [A + x, BY + y]), ink(l, t), a, th), G = dark ? GLOWS : WALLS, g = dark ? 0.66 : 0.02, b = (l, t, x, y, ...q) => bit(l, t, A + x, BY + y, ...q);
	N('30,560 92,560 92,464 61,428 30,464', WALLS, T, 1.5, 1); N('92,560 190,550 190,468 92,464', WALLS, T - 0.3, 1.5, 0.4); N('58,426 98,470 200,472 160,434', ROOFS, R - 0.2, 0.8, 0.7);
	many(90, () => { const u = rnd(), v = rnd(); b(ROOFS, R - 0.18 + near(0.16), 62 + v * 36 + u * 100, 430 + v * 38 + u * 4, 9, 4.6, 0.84); });
	many(3, (i) => b(G, g, 114 + i * 26, 506, 26, 8, 1.57));
	// Tower: two faces, an open belfry, a tall tiled spire
	N('-36,570 22,570 22,268 -36,268', WALLS, T + 0.04, 1.5, 1); N('22,570 42,560 42,271 22,268', WALLS, T - 0.34, 1.5, 0.5);
	many(130, () => { const s = rnd() < 0.24, y = 280 + rnd() * 280; if (y > 350) b(WALLS, (s ? T - 0.34 : T) + near(0.12), s ? 32 : -7 + near(24), y, 12, 5, near(0.2)); });
	for (const y of [270, 360, 458]) { b(WALLS, T + 0.16, -9, y, 68, 7, 0); }
	N('-26,352 -26,304 -18,288 -7,283 4,288 12,304 12,352', G, dark ? 0.4 : 0.02, 1.57, 0.3); N('27,352 27,304 32,292 37,304 37,352', WALLS, 0.02, 1.57, 0.3);
	b(BLUES, 0, -7, 410, 30, 13, 1.57);
	N('-44,268 -7,164 24,268', ROOFS, R, 1.3, 1); N('-7,164 24,268 49,270', ROOFS, R - 0.32, 1.1, 0.5);
	many(110, () => { const v = rnd(), u = rnd(), e = u > 0.74; b(ROOFS, R - (e ? 0.3 : 0) + near(0.14), -7 + lerp(-36, 54, u) * v, 166 + v * 100, 9, 4.6, e ? 1.1 : 1.7 - u * 0.5); });
	b(GLOWS, 0.6, -7, 156, 24, 3, 1.57);
}

/* ── The slope ── */
const crest = (x) => BY + 1135 + (UP ? 150 * smooth(W - 420, W - 800, x) : -120 * smooth(W * 0.44, 0, x)) - 70 * smooth(W - 820, W - 340, x) + 14 * noise(x / 90, 4);
function* slope() {
	// Shrubs along the edge, in the shade of the birch
	for (const [u, v, r] of pts('-690,20,34 -600,10,46 -510,10,52 -70,-100,140 -210,-4,74 -300,2,60 -400,14,50')) leaves(W + u, crest(W + u) + v, r * 1.3, r, 0.7, 20 + r / 2, 0, 0.06);
	lay(); yield;
	const p = [[-20, (HI + UP) + 20]]; for (let x = -20; x < W + 30; x += 12) p.push([x, crest(x) + near(3)]); p.push([W + 20, (HI + UP) + 20]);
	both(p, fade(c, 0, BY + 1020, 0, BY + 1330, LEAFS, [[0, dark ? 0.46 : 0.72], [1, dark ? 0.14 : 0.3]]), 0.1, 0.6);
	yield;
	// Grass, blade by blade, and flowers in drifts
	many(5400, (i) => { const x = rnd() * W, y = crest(x) + (i / 5400) ** 1.1 * ((HI + UP) + 10 - crest(x)), t = clamp((y - BY - 1010) / 300, 0, 1.3), g = noise(x / 110, y / 36); bit(g > 0.5 ? EARTHS : LEAFS, (dark ? 0.52 : 0.78) - t * 0.2 + near(0.2), x, y, 11 + t * 24 * (0.5 + rnd()), 2.2 + t * 2.6, -1.57 + near(0.6) + 0.12, 0.85, near(0.9)); });
	yield;
	many(1500, (i) => {
		const x = rnd() * W, y = crest(x) + 4 + (i / 1500) * ((HI + UP) - crest(x)), t = clamp((y - BY - 1000) / 300, 0, 1.2), z = 3.5 + t * 6, k = floor(noise(x / 150 + 3, y / 50) * 9 + near(0.8)), P = [LILACS, REDS, CLOTHS, PINKS, GLOWS, BLUES][(k + 6) % 6];
		if (noise(x / 70, y / 26 + 9) < 0.42 || (x > SX - 250 && x < SX + 90 && y < SY + 26)) return;
		many(4, (j) => bit(P, (dark ? 0.5 : 0.56) + near(0.14) - (j % 2) * 0.16 + 0.12 * (j < 1), x + near(z), y + near(z * 0.7), z * 1.7, z * 1.05, rnd() * 3, 1, near(0.7)));
	});
	yield;
}

/* ── The birch ── */
// The middle of a trunk and half its width, q from foot to top
const stem = (q, a) => [W - a[0] + a[1] * sin(q * 2.9) + a[2] * q, lerp(BY + 1204, BY - 260, q), a[3] * (1 - q * 0.56) + 16 * smooth(0.07, 0, q)];
const BIG = [98, 22, 30, 44], THIN = [8, -14, -50, 24];
function trunk(a) {
	const l = [], r = [], n = a[3] * 26;
	many(41, (i) => { const [x, y, w] = stem(i / 40, a); l.push([x - w, y]); r.unshift([x + w, y]); });
	const [x, , w] = stem(0.3, a); both([...l, ...r], fade(c, x - w, 0, x + w, 0, BARKS, [[0, 0.73], [0.3, 0.92], [1, 0.35]]), 0, 0.9);
	// Bark runs around the stem: bright on the left, violet on the right
	many(n, () => { const q = rnd(), [x, y, w] = stem(q, a), e = near(0.8); bit(BARKS, (dark ? 0.76 : 0.96) - max(0, e + 0.2) * 0.5 - 0.26 * smooth(0.5, 0.58, noise(e * 1.5 + 4, q * 17)) + near(0.1), x + e * w, y, w * (0.3 + rnd() * 0.4), 4 + rnd() * 5, e * 0.3, 0.9, 0.5); });
	// Dark slits, a foot that is old and torn, black scars where branches were
	many(n / 3, (i) => { const q = i % 2 ? rnd() : rnd() ** 1.6 * 0.12, [x, y, w] = stem(q, a), e = near(0.8), z = rnd() ** 2, v = i % 2 ? e * 0.34 : 1.57 + near(0.4); bit(BARKS, 0.06 + rnd() * (i % 2 ? 0.2 : 0.46), x + e * w * 0.9, y, 7 + z * w * 0.8, 2 + z * 5, v, 0.6, 0.5); });
	many(11, (i) => { const [x, y, w] = stem(0.07 + i * 0.07 + rnd() * 0.05, a), e = near(0.5), z = w * (0.3 + rnd() * 0.25); many(9, (j) => bit(BARKS, 0.08, x + e * w + (j - 4) * z * 0.22, y + abs(j - 4) * z * 0.2, z * 0.6, 8 - abs(j - 4), (j - 4) * 0.2, 0.6)); });
}
function* limbs() {
	trunk(THIN); trunk(BIG);
	// Branches climb, then bend down
	for (let [q, l, a, w] of pts('.55,30,-2.5,15 .63,40,-2.8,17 .7,42,-2.5,15 .58,15,-.7,11')) { let [x, y] = stem(q, BIG); many(11, () => { bit(BARKS, 0.14, x, y, l * 1.7, w, a); bit(BARKS, dark ? 0.56 : 0.8, x, y - w * 0.24, l * 1.7, w * 0.45, a); x += cos(a) * l; y += sin(a) * l; w *= 0.86; a += a < -1.57 ? -0.07 : 0.07; }); }
}
// The crown: heaps of leaves with the sky between them, and twigs that hang
function crown(back) {
	const H = pts('-320,-50,170,80 -130,-60,190,100 -440,30,100,54 -235,110,130,66 -20,30,110,110 -400,140,84,44 -60,190,100,62 -270,225,96,50 -170,320,76,42 0,400,70,60 -345,300,50,28');
	for (let [x, y, rx, ry] of H) {
		if (back) { x += 50; y += 50; }
		many(7, (i) => { const a = i * 2.4, d = sqrt(i / 7), r = 0.36 + rnd() * 0.2; leaves(W + x + cos(a) * d * rx, BY + y + sin(a) * d * ry, rx * r * 1.2, max(ry * r, 24), back ? 0.5 : dark ? 0.86 : 1, back ? 14 : 24, 0, 0.11); });
		if (!back) many(rx / 4, () => { const e = near(1), l = 16 + rnd() ** 2 * 74, k = near(0.2); many(l / 3, (i) => { const q = i * 3 / l, s = i % 2 ? 1 : -1; bit(LEAFS, 0.2 + rnd() * 0.36 + (s < 0 ? 0.24 : 0), W + x + e * rx + k * l * q + s * 5, BY + y + ry * (0.3 + 0.6 * (1 - e * e)) + q * l, 13 - q * 5, 7 - q * 3, 1.57 - s * (0.5 + rnd() * 0.5), 0.9, s * 0.5); }); });
	}
}

/* ── The reader ── */
const Z = 1.25;
// Points are measured from where she sits. Turned by a around (10, -160) for the head
const at = (s, a = 0) => pts(s).map(([x, y]) => { const u = x - 10, v = y + 160; return [SX + (10 + u * cos(a) - v * sin(a)) * Z, SY + (-160 + u * sin(a) + v * cos(a)) * Z]; });
// A shape of hers, paint l, from tone t on the left to t2 on the right
const NOD = -0.34, cut = (s, l, t, a, th, turn, t2 = t) => { const p = at(s, turn), x = p.map((q) => q[0]), k = dark ? 0.08 : 0; both(p, fade(c, min(...x), 0, max(...x), 0, l, [[0, t - k], [1, t2 - k]]), a, th); };
// Strokes from a list: paint, tone, x, y, long, wide, angle, bend
const pen = (s, a = 0) => { for (const [p, t, x, y, l, w, q, e] of pts(s)) hit([CLOTHS, SKINS, ROOFS, STRAWS, LILACS, REDS, BARKS, dark ? GLOWS : CLOTHS][p], t - (dark && !p ? 0.06 : 0), ...at(x + ',' + y, a)[0], l * Z, w * Z, q + a, 1, e); };
// The shade she sits in
const shade = () => many(150, () => { const e = near(1); hit(LEAFS, 0.1 + e * e * 0.3, SX - 70 + e * 190, SY + 8 + near(13), 30, 6, near(0.6), 0.4); });
function figure() {
	// Her shoe, the skirt over her knees
	cut('-142,-16 -150,-12 -170,-4 -178,2 -172,7 -146,7 -136,2', ROOFS, 0.5, 0.2, 0.9);
	cut('34,7 42,-28 36,-62 0,-72 -28,-86 -66,-110 -90,-124 -104,-125 -115,-114 -122,-90 -132,-54 -145,-20 -154,2 -130,9 -90,10 -40,13 10,12', CLOTHS, 0.96, 2.1, 0.8, 0, 0.42);
	cut('-106,-118 -120,-88 -131,-50 -148,-8 -118,4 -104,-50 -94,-98', CLOTHS, 0.98, 1.9, 1);
	cut('-86,-90 -96,-60 -106,6 -36,10 -18,-14 -44,-56', CLOTHS, 0.4, 1, 0.6);
	// Her back rests against the birch
	cut('-4,-58 -12,-82 -14,-108 -8,-134 2,-150 14,-157 28,-154 42,-142 50,-118 49,-88 41,-54 16,-48', CLOTHS, 0.98, 1.5, 0.9, 0, 0.42);
}
const folds = () => {
	// Folds run from the knee and from the hip, and the upper edge of her legs catches the light
	pen('0,.96,-126,-58,110,10,1.86,.2 0,.5,-114,-60,104,5,1.8,.2 0,.34,-106,-50,110,7,1.72,.2 0,.64,-96,-50,100,8,1.6,.1 0,.3,-85,-42,92,7,1.45,-.1 0,.6,-74,-40,86,8,1.3,-.3 0,.32,-60,-34,80,7,1.1,-.3 0,.56,-46,-32,74,8,.95,-.3 0,.4,-32,-24,66,6,.8,-.3 0,.34,10,-22,50,6,.9,.3 0,1,-76,-113,50,10,.52,-.2 0,1,-46,-95,54,10,.55,-.1 0,.96,-16,-78,44,9,.45,.1 0,1,-101,-121,26,10,-.1,-.3');
	// Blouse, and a lilac sash with a bow
	pen('0,.36,44,-98,80,10,1.55,-.3 0,.5,34,-100,84,10,1.55,-.2 0,.98,-7,-100,60,10,1.56,.2 0,.96,-1,-130,40,9,1.9,.3 4,.3,16,-58,54,15,.1,.1 4,.5,40,-34,46,10,1.4,.4 4,.72,46,-34,40,6,1.2,.5 4,.75,43,-60,18,13,.5,1');
};
// Book, arm, head
function bust() {
	// The book: its cover, then two leaves that bow up from the spine
	cut('-40,-104 -101,-137 -115,-158 -113,-181 -50,-147 -44,-126', REDS, 0.28, 0.5, 0.8);
	cut('-52,-126 -109,-156 -112,-172 -108,-180 -51,-149 -54,-140', CLOTHS, 0.98, 0.5, 0.9); cut('-52,-126 -109,-156 -108,-147 -101,-139 -42,-108 -48,-116', STRAWS, 0.96, 0.5, 0.9);
	// Neck and face, turned down to the page
	cut('8,-170 6,-154 12,-148 24,-150 24,-176', SKINS, 0.42, 1.5, 0.8);
	cut('-15,-210 -18,-201 -17,-197 -25,-189 -20,-186 -21,-181 -18,-178 -18,-171 -10,-167 2,-169 12,-176 20,-210', SKINS, 0.96, 1.4, 0.7, NOD, 0.6);
	cut('4,-214 3,-196 7,-180 16,-170 28,-172 37,-188 34,-214', ROOFS, 0.34, 1.4, 0.8, NOD);
	// A wide sleeve
	cut('4,-144 20,-146 32,-130 32,-106 20,-88 -4,-86 -30,-92 -36,-102 -32,-114 -10,-112 0,-120', CLOTHS, 0.86, 1.2, 1);
	// Her hat
	const [X, Y] = at('6,-211', NOD)[0];
	spot(X - 8, Y + 6, 50 * Z, 11 * Z, NOD, ink(STRAWS, 0.1), NOD, 0.4);
	spot(X, Y, 54 * Z, 12 * Z, NOD, ink(STRAWS, dark ? 0.76 : 0.82), NOD, 1);
	cut('-20,-213 -18,-230 -9,-240 8,-243 23,-239 31,-228 33,-211 8,-207', STRAWS, 0.96, NOD, 1, NOD, 0.44);
}
const face = () => {
	pen('3,.5,-81,-157,58,1.8,.52,0 2,.3,-80,-141,66,2.4,.5,0 1,.75,-114,-160,14,8,1.2,.3'
	// The sleeve's folds, lower arm and hand
	+ ' 0,.4,24,-112,46,8,1.5,-.4 0,1,2,-128,34,8,2,.2 0,.5,12,-112,40,5,1.8,.3 0,.36,4,-91,52,7,.02,-.3 0,1,-16,-110,38,7,.12,.1 1,.55,-48,-106,38,9,.52,0 1,.85,-47,-110,36,6,.52,0 1,.9,-65,-119,15,9,.5,.2 1,.4,8,-158,20,6,1.2,.2');
	// Her hat shades the eyes; light lies on nose and cheek
	pen('1,.4,-7,-199,24,9,.1,0 1,.2,-12,-191,9,2.4,.25,.4 1,1,-21,-190,8,3.6,1.1,0 1,.95,-8,-182,14,9,1.2,.3'
	// A strand fell out of the knot; the ribbon
	+ ' 2,.7,1,-182,26,2.4,1.5,.6 4,.5,45,-200,30,7,.7,.5 4,.7,49,-194,26,4,.9,.5 4,.4,8,-215,52,8,.03,.25 4,.75,-6,-217,26,7,-.02,.1 3,.95,-10,-234,22,5,-.5,-.5', NOD);
	many(10, (i) => { pen([2, 0.3 + near(0.16), 9 + i * 3, -188, 30 - i, 5, 1.5 - i * 0.07, 0.5] + ' ' + [2, 0.5 - i * 0.04, 33 + cos(i * 0.7) * 8, -175 + sin(i * 0.7) * 8, 15, 5, i * 0.7 + 1.57, 0.8], NOD); });
	pen('0,1,3,-149,22,6,.4,.4 0,.6,24,-149,22,6,.1,.4');
	many(34, (i) => { const a = i / 34 * TAU; pen([3, 0.72 - cos(a) * 0.2 + near(0.1), 6 + cos(a) * 45, -211 + sin(a) * 9, 20, 4.4, atan2(cos(a) * 9, -sin(a) * 45), 0.3] + '', NOD); });
};
// A lantern stands by the book. By day it is off
const LX = () => SX - 200 * Z, lantern = () => {
	many(90, () => { const x = SX - 76 + near(170), q = near(0.6); hit(LEAFS, (dark ? 0.44 : 0.62) + near(0.16), x, SY + 15 - rnd() * 6, 12 + rnd() * 16, 3, q - 1.57, 1, q); });
	pen('6,.1,-200,-26,42,30,1.57,0'); pen('7,.6,-200,-24,37,23,1.57,0 7,.85,-200,-23,29,15,1.57,0 7,1,-200,-21,19,8,1.57,0');
	pen('6,.2,-212,-24,40,3,1.57,0 6,.2,-188,-24,40,3,1.57,0 6,.36,-200,-4,36,7,0,0 6,.3,-200,-46,34,7,0,0 6,.24,-200,-53,18,8,0,0 6,.3,-200,-70,26,2.6,0,-1');
};

/* ── Flowers close to us ── */
// s: size of the head, h: how high it stands. Each kind has its own petals
function bloom(k, x, y, h, s) {
	const a = near(0.22), X = x + sin(a) * h, Y = y - h, b = (p, t, u, v, l, w, q = 0, e = 0) => bit(p, t + near(0.07) - (dark ? 0.1 : 0), X + u * s, Y + v * s, l * s, w * s, q, 1, e);
	// n petals around the middle, outward or across
	const ring = (p, n, r, t, l, w, e = 0) => many(n, (i) => { const q = i / n * TAU + a * 4, u = cos(q) * r, v = sin(q) * r * 0.72; b(p, 0.72 + t - cos(q) * 0.14 - sin(q) * 0.24, u, v, l, w, e ? q + 1.57 : atan2(v, u), e); });
	line(LEAFS, 0.3, [x, y], [X, Y], 3 + s * 0.05, near(0.5), bits);
	// Poppy, daisy, lupin, cornflower, cow parsley, cosmos, buttercup
	if (k < 1) { ring(REDS, 6, 0.42, -0.25, 0.95, 0.8, 0.9); ring(REDS, 5, 0.5, -0.12, 0.8, 0.3, 0.9); b(LEAFS, 0.1, 0, 0, 0.42, 0.36); }
	else if (k < 2) { ring(CLOTHS, 13, 0.52, 0.2, 0.66, 0.24, 0); b(GLOWS, 0.6, 0, 0, 0.44, 0.34); }
	else if (k < 3) many(60, (i) => { const q = i / 60, e = [-1, -0.3, 0.5, 1][i % 4]; b(LILACS, 0.62 - e * 0.22 + q * 0.16, e * (0.45 - q * 0.38), 0.9 - q * 3.4, 0.5 - q * 0.25, 0.42 - q * 0.17, e * 0.7 - 0.5, 0.8); });
	else if (k < 4) { ring(BLUES, 11, 0.44, 0, 0.66, 0.24); ring(BLUES, 13, 0.64, 0.2, 0.26, 0.2); ring(LILACS, 5, 0.14, -0.4, 0.34, 0.12); }
	else if (k < 5) many(9, (i) => { const e = i / 4 - 1, v = e * e * 0.5 - 0.8; line(LEAFS, 0.5, [X, Y + s * 0.5], [X + e * s * 1.2, Y + v * s * 0.6], 2, 0, bits); many(12, () => b(CLOTHS, 0.8 + near(0.2), e * 1.2 + near(0.2), v + near(0.14), 0.17, 0.13)); });
	else if (k < 6) { ring(PINKS, 8, 0.5, 0, 0.74, 0.48); ring(PINKS, 8, 0.6, 0.24, 0.5, 0.14); b(GLOWS, 0.5, 0, 0, 0.3, 0.26); }
	else ring(GLOWS, 6, 0.3, 0, 0.5, 0.42, 0.9);
}
function plants() {
	const G = [], V = HI + UP - BY - 1300, go = (n, x0, x1, low, high) => many(n, (i) => { const x = lerp(x0, x1, rnd()), t = i / n; G.push([x, max(BY + 1235 + t * (90 + V), abs(x - SX + 90) < 190 && BY + 1296 - near(8)), lerp(high, low, abs(x - x0) / abs(x1 - x0)) * (0.7 + rnd() * 0.4)]); });
	go(74, 30, W * 0.34, 50, 210); go(34, W * 0.3, W - 470, 36, 60); go(26, W, W - 480, 20, 60);
	G.sort((a, b) => a[1] - b[1]);
	G.forEach(([x, y, h], i) => {
		many(20, () => { const a = near(0.4), l = h * (0.4 + rnd() * 0.5) + 24; bit(rnd() < 0.3 ? EARTHS : LEAFS, (dark ? 0.26 : 0.42) + near(0.22), x + near(44) + a * l * 0.4, y - l * 0.4, l, 4 + rnd() * 3.5, a - 1.57, 0.75, near(0.7)); });
		const k = clamp(noise(x / 120 + 5, y / 200) * 8 - 0.6 + near(1.6), 0, 6.9), s = (24 + rnd() * 12) * (k >= 1 && k < 2 ? 1 : k >= 6 ? 0.8 : k >= 3 && k < 4 ? 0.9 : 1.05);
		bloom(k, x, y, h, s); if (rnd() < 0.5) bloom(k, x + near(50), y - 4, h * (0.5 + rnd() * 0.3), s * 0.75);
	});
}

const ROUGH = [[50, 15, 3, 0.6, 0.3, 0.2, { mask: 1 }], [26, 8, 2.6, 0.9, 0.3, 0.24]], FIT = [[20, 7, 3, 0.5, 0.15, 0.12, { mask: 1 }], [12, 4.5, 3, 0.8, 0.3, 0.16]], FINE = [[18, 5, 5, 0.6, 0.14, 0.12, { mask: 1 }], [10, 3, 4, 0.8, 0.14, 0.14, { mask: 1 }]];
oil({
	picture(d, w) {
		[SKYS, HILLS, SEAS, LEAFS, BARKS, CLOTHS, SKINS, STRAWS, WALLS, ROOFS, GLOWS, LILACS, REDS, BLUES, PINKS, EARTHS] = d ? NIGHT : NOON;
		W = w; dark = d; UP = HI > 2e3 ? 690 : 0; BY = UP ? 60 : (HI - 1300) * 0.76; HZ = BY + 430; SX = W - (UP ? 165 : 190); SY = BY + 1186; sunx = W - 590; suny = BY + 190; bell = [W * 0.215, BY + 300];
		return {
			ground: d ? '2a2744' : 'c4ad86',
			light: { angle: 0.6, relief: d ? 0.95 : 0.6 },
			sheets: [
				{ name: 'sky', solid: true, h: HZ + 40, coats: [{ detail: 0.5, paint: sky, passes: [[150, 40, 3, 0.4, 0.4, 0.1], [70, 16, 3, 0.7, 0.4, 0.1], [34, 8, 3, 1, 0.3, 0.1]] }, { dabs: moon }] },
				{ name: 'sea', y: HZ - 4, h: 760, coats: [{ detail: 0.5, paint: sea, passes: [[110, 13, 3, 0.5, 0.05, 0.12, { mask: 1 }], [56, 6, 3, 0.8, 0.06, 0.14]] }, { dabs: glints }] },
				{ name: 'capes', y: HZ - 400, h: 500, coats: [{ detail: 0.5, paint: capes, passes: ROUGH }] },
				{ name: 'town', y: BY + 120, w: W * 0.49, h: 980, coats: [{ paint: town, passes: FIT }] },
				{ name: 'slope', up: UP, y: BY + 760, h: HI + UP - BY - 760, coats: [{ detail: 0.5, paint: slope, passes: ROUGH }] },
				{ name: 'birch', up: UP, x: W - 680, w: 680, h: BY + 1240, coats: [{ detail: 0.5, paint: () => crown(1), passes: ROUGH }, { paint: limbs, passes: FINE }] },
				{ name: 'crown', up: UP * 0.6, x: W - 680, w: 680, h: BY + 640, coats: [{ detail: 0.5, paint: () => crown(0), passes: ROUGH }] },
				{ name: 'reader', up: UP, x: SX - 340, y: SY - 340, w: 480, h: 380, coats: [{ dabs: shade }, { paint: figure, passes: FINE }, { dabs: folds }, { paint: bust, passes: FINE }, { dabs: face }, { dabs: lantern }] },
				{ name: 'plants', up: UP, y: BY + 920, h: HI + UP - BY - 920, coats: [{ detail: 0.1, paint: plants }] }
			]
		};
	},
	// Z[0]: 1 in Dark, run of the wind, its strength, the horizon. Z[1]: lantern x, y, its light, gusts. Z[2]: bell x, y, how it rings, foot of the picture. Z[3].x: where the slope begins
	// Kinds: 1 sky, 2 lake, 3 town, 4 slope and trunk, 5 reader, 6 crown, 7 flowers
	move: `float t=Z[0].y;if(k==2.)return min(1.,(p.y-Z[0].w)/420.)*vec2(18.*ns(vec2(p.x*.008,p.y*.1-t))-9.,0);
float n=ns(vec2(p.x*.005-t*.5,p.y*.004))-.4;
if(k==6.)return Z[0].z*vec2(9.*n+3.*sin(t*1.9+p.y*.012)+1.6*sin(t*4.1+p.x*.05),2.5*sin(t*1.3+p.x*.014));
if(k==7.)return Z[0].z*(Z[2].w-p.y)/330.*vec2(20.*n+5.*sin(t*2.1-p.x*.012)+1.5*sin(t*4.3+p.x*.04),0);return vec2(0);`,
	tint: `float D=Z[0].x,t=Z[0].y,l=dot(c,vec3(.3,.6,.1)),G=Z[1].w;
if(k==2.){float s=ns(vec2(p.x*.016+t*.1,p.y*.12-t*.3));c*=.94+smoothstep(.5,.9,s)*mix(.12,.5*smoothstep(.3,.6,l),D);}
// Light that falls through the leaves wanders with the wind
if(k>3.){float s=ns(p*.021+vec2(sin(t*.6)*.6,0))*.65+ns(p*.05+vec2(0,t*.12))*.35,m=k==6.?1.:smoothstep(Z[3].x-620.,Z[3].x-360.,p.x);c*=mix(vec3(1),mix(vec3(.72,.74,.86),vec3(1.16,1.1,.98),smoothstep(.4,.58,s)),m*(.7-.28*D));
// A gust: bright waves over leaves and flowers
if(k>5.){float w=smoothstep(.52,.74,ns(vec2(p.x*.0042-t*.8,p.y*.005+p.x*.001)));c+=c*w*G*(1.-l*.8)*(.9+D*.5);}}
if(D>.5&&k>3.){vec2 q=p-Z[1].xy;float r=length(q);c+=vec3(1.,.5,.15)*(c+.05)*(1.15-l)*Z[1].z*(exp(-r/60.)*1.5+exp(-r/260.)*1.5);}
if(k==3.){c+=vec3(1.,.62,.22)*Z[2].z*(mix(.14,.55,D)*exp(-length(p-Z[2].xy)/90.)+D*smoothstep(.25,.6,c.r-c.b)*.5);c=mix(c,mix(vec3(.93,.87,.84),vec3(.2,.22,.38),D),.2);}
if(k>2.)c*=mix(vec3(1.05,1.,.92),vec3(1),D);
return c;`,
	frame(o) {
		// The next picture may be half painted: its strokes wait
		const dt = o.dt, own = take(), R = smooth(0, 0.8, o.since) * smooth(10, 6, o.since), a = R * sin(o.since * 4.2), [x, y] = bell;
		wind += dt * (0.7 + o.think * 1.5 + o.write * 0.5); sail += dt * (1 + o.write * 5); blow += dt;
		o.Z.set([+dark, wind, WIND * (0.55 + o.think * 1.7 + o.write * 0.7), HZ, LX(), SY - 24, LANTERN * (0.95 + 0.05 * sin(o.T * 3) + o.think * 0.35 + R * 0.3), o.think + o.write * 0.25, ...bell, R, HI + UP, W]);
		o.draw('sky', 1); o.draw('sea', 2); o.draw('capes', 1); sails(o); o.draw('town', 3);
		// The bell
		const B = (p, t, d, l, w, q = 0) => hit(p, t, x - 7 - sin(a) * d, y + cos(a) * d - 12, l, w, a + q);
		B(GLOWS, 0.2, 14, 14, 15, 1.57); B(GLOWS, 0.3, 22, 24, 9); B(ROOFS, 0, 29, 7, 6);
		o.dabs(take());
		o.draw('slope', 4); o.draw('birch', 4);
		flock(o);
		o.draw('reader', 5); leaf(o); o.draw('crown', 6); o.draw('plants', 7);
		petals(o);
		marks = own;
	}
});
// Small boats: near ones are larger
function sails(o) {
	many(SAILS, (i) => {
		const d = (0.3 + i * 0.32) % 0.83, x0 = W - 800, e = 8 + (i * 271 + sail * (1 + d * 3)) % 420, y = HZ + 64 + d * 400, s = 0.35 + d * 1.1, b = (p, t, a, h, l, w, q, k) => hit(p, t, x0 + e + a * s, y + h * s, l * s * smooth(0, 40, e), w * s, q, 1, k);
		many(5, (j) => b(CLOTHS, 0.7 - j * 0.08, 2 + 3 * sin(o.T * 1.6 + j * 2 + i), 9 + j * 9, 20 - j * 2, 4, 0));
		many(4, (j) => b(SEAS, 1, -30 - j * 20, 5 + j, 24, 2.6, 0.03));
		b(ROOFS, 0, 0, 2, 42, 8, 0.04, -0.3); b(ROOFS, 0, 2, -26, 58, 2, 1.57); b(CLOTHS, 1, -7, -26, 52, 16, 1.75, 0.3); b([CLOTHS, REDS][i % 2], 0.6, 10, -20, 38, 11, 1.3, -0.3);
	});
}
// A page is lifted and laid over
function leaf(o) {
	if (o.write > 0.3) rest = min(rest, 2.6);
	if (!o.reduced && (rest -= o.dt) < 0) { page = 0; rest = PAGE_EVERY || 1e9; }
	if (page < 1) {
		page = min(1, page + o.dt / 1.1);
		const a = smooth(0, 1, page) * PI, u = lerp(6, -2, page), v = lerp(14, -32, page) - sin(a) * 26;
		many(7, (i) => { const q = (i + 0.5) / 7, k = sin(q * 1.6); line(STRAWS, 1 - q * 0.12 - 0.3 * sin(a) * (1 - q), ...at(`${-50 + u * q},${-124 + v * k} ${-110 + u * q},${-157 + v * k}`), 8); });
	}
	o.dabs(take(), UP);
}
// Over the text what flies is tiny
const thin = (o, x) => 1 - 0.7 * smooth(-60, 60, x - o.lo) * smooth(60, -60, x - o.hi);
function petals(o) {
	const n = PETALS * (o.reduced ? 0 : 0.05 + 0.95 * o.write);
	many(n, (i) => {
		const e = hash(i, 1), r = hash(i, 2), v = min(1, n - i), t = blow * (0.05 + e * 0.05) * (1 + o.write * 0.3) + r * 9, u = t % 1, x = -60 + u * (W + 120), y = BY + 1210 - UP - e * 560 * (0.35 + u * 0.65) + sin(t * 23 + i) * 46, s = (1.3 + r * 1.2) * v * thin(o, x), a = blow * (1.5 + r * 2) + i, w = abs(sin(a * 0.9)) * 0.75 + 0.25, P = [PINKS, CLOTHS, LILACS, REDS, PINKS][i % 5];
		hit(P, dark ? 0.7 : 0.6, x, y, 24 * s, 14 * w * s, a * 0.5, 0.9, 0.9); hit(P, 0.95, x - 2, y - 3 * s, 15 * s, 6 * w * s, a * 0.5, 1, 0.9);
	});
	o.dabs(take());
}
// The bell wakes the birds: they pour out of the tower, circle and fly off over the lake
function flock(o) {
	many(BIRDS, (i) => {
		const h = hash(i, 5), k = hash(i, 8), t = o.since - 0.4 - i * 0.08 - h * 0.4; if (t < 0 || t > 15) return;
		const q = t * (1.1 + k * 0.3) + h * 0.8 - 1.8, r = (60 + t * 42) * (0.6 + h * 0.6), far = i % 2 && smooth(4, 14, t), x = bell[0] + cos(q) * r * 1.3 + far * W * 0.85, y = bell[1] - 20 * min(1, t) - t * (10 + k * 9) + sin(q) * r * 0.42 - far * 20, s = (1.15 + k * 0.7) * (1 + sin(q) * 0.25) * smooth(0, 0.6, t) * smooth(15, 12, t) * thin(o, x), P = dark ? SKYS : BARKS, L = dark ? 0.9 : 0;
		for (const z of [-1, 1]) { const a = -1.57 + z * (0.9 - sin(o.T * 13 + i * 2) * 0.7); hit(P, L + z * 0.06, x + cos(a) * 14 * s, y + sin(a) * 14 * s, 32 * s, 9 * s, a, 1, z * 0.6); }
		hit(P, L, x, y, 26 * s, 8 * s, 0);
	});
	o.dabs(take());
}
