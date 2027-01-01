/**
 * Title: Village by the Sea (WebGL)
 * Description: An oil painting of a village by the sea. Smoke rises while the AI thinks, windows wake while it writes, and a boat comes home at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED = 1;        // speed (0-3)
const SMOKE = 1;        // smoke from the chimney (0-2)
const AWAKE = 0.3;      // windows awake at rest (0-1)
const SWELL = 1;        // waves and boats (0-2)
const WIND = 1;         // wind (0-2)
const BOAT_EVERY = 90;  // seconds between boats, 0 for none (0-600)
const FLOWERS = 1;      // flowers on the terrace (0-2)
const RELIEF = 1;       // how thick the paint looks (0-2)
const CANVAS_WEAVE = 1; // canvas that shows (0-2)
const TEXT_CALM = 0.9;  // calm behind the text, with Calm Chat on (0-1)
const MAX_FPS = 30;     // pictures a second (10-60)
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
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = s.match(/.{4}/g).map((q) => [...atob(q)].map((v) => v.charCodeAt()))), f = clamp(t, 0, 1) * (l.length - 1), i = min(l.length - 2, floor(f)); return l[i].map((v, k) => lerp(v, l[i + 1][k], f - i)); };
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
p=j*R.zw;vec2 sp=p;r();r();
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
vec4 u=C4(sp+(vec2(r(),r())-.5)*P.y*3.);b=(u.a<.5?c:u).xyz*(1.+(r()-.5)*v*1.6)+w*(r()-.5)*v*.2;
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
{vec4 l=texture(C,px/X.x/R.zw);if(a.r<0.){al*=l.a;ha=al*.5;hi=0.;}o=mix(o,l.xyz/max(l.a,.01),a.r<0.?1.:N.x*smoothstep(.5,.9,l.a));}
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
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=abs(O.w-2.5)<1.?0.:c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
float k=K.w*smoothstep(p.x<K.x?N.w:Y.w,-40.,d);
k*=1.-min(1.,h.z*1.4)*.94*max(Y.z*smoothstep(.195,.17,p.y/Y.y),smoothstep(-120.,40.,d));
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(190.,45.,Y.y-p.y));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16), gap: 0 };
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
				{ if (c.dabs) c.dabs(); const list = [...gone(), ...(c.dabs ? take() : [])]; for (let i = 0; i < list.length; i += 600) { into(s); dabs(s, list.slice(i, i + 600)); yield; } }
			}
			if (!s.live) { gl.deleteTexture(s.c); gl.deleteTexture(s.g); s.c = s.g = null; }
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
		job = build(want, W, o.K);
	}
	let want = true;
	function work() {
		// The first picture has nothing to hold up
		const now = performance.now(), until = now + (pic ? 14 : 50);
		let s, heavy = 0;
		do { s = job.next(); if (s.value) heavy++; } while (!s.done && heavy < (pic ? 8 : 40) && performance.now() < until);
		if (s.done) { s.value(); job = null; }
	}
	function size() {
		// In a narrow window everything is smaller, so the picture is higher
		o.K = clamp(w / h * 1300 / 2350, 0.42, 1); HI = 1300 / o.K;
		dpr = min(dpr, 1.5);
		px = min(h * dpr, 1700) / h * RENDER_SCALE;
		canvas.width = max(1, round(w * px)); canvas.height = max(1, round(h * px));
		px *= h / HI;
		drop(all); drop(old); all = old = null;
	}

	/* What a theme may call in frame() */
	// Lays a sheet: x, y is where its pivot goes, turn in radians, flat squeezes it sideways, kind is told to move() and tint()
	o.draw = (name, { x = 0, y = 0, turn = 0, kind = 0, pivot = null, size = 1 } = {}) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, size, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		gl.uniform4f(u.O, pivot ? x : s.x + x, pivot ? y : s.y + y, 1, kind);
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
		o.gap = cx - lo - 464 / S; o.edge = lo; o.full = full;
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
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		gl.uniform4f(u.V, pic.dark ? 0.84 : 0.34, pic.dark ? 0.005 : 0.64, 0.4, 0.55);
		gl.uniform4f(u.Y, o.W, HI, o.full, clamp((hi - cx - half) * 0.6, 270, 430));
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
const DUSK = {
	sky: '150e22 25162f 46233c 7c3540 bd573f ea9150 fccb86', cloud: '2a1a36 4a2842 7e3a48 b9573f e88a4c ffc27a', far: '2c1a34 4a2940 6e3a48 96504c', sea: '081118 0d1e28 17343c 3a4448 7c4c48 c86c44 f6b070',
	leaf: '070a0e 0d1615 1a2a20 364026 6e5a2c c08a44', rock: '140c1c 2a1a2e 52303c 8e4c40 cc7646 f6ae6c', roof: '2a0e1c 54192a 8e2f26 c9502a f0854a ffb878', stone: '1a1224 38243a 6a4248 a86c50 e2a06a',
	lamp: '8a3a1e e07a2c ffb648 ffe9a8', iron: '0a0810 1c1420 3c2a34', bloom: '3a0c2c 861c48 cc3c50 f4806c', cloth: '5a4058 a87a78 e8b890 ffe4bc', door: '101c28 1c3a44 3c6058',
	walls: ['241a34 4c344c 8c5c5c dc9a68 ffdca6', '24162c 52303c 92563a d98c40 fcc468', '2a142e 58223e 983f42 dc6c4c f8a678', '220e22 4c1c2c 88342a c2562e ec8c50', '121a28 2e3844 5e6450 b09c60 ecd290', '1a1c3a 3c3c60 766680 d0a088 fce0ba']
};
const NOON = {
	sky: '86aecb a0c0d2 bcd2d8 d5dfd8 e8e5d2 f3ead0 f9f0d8', cloud: 'a8bcc8 c2ccd0 dcdad0 f0e6d0 fbf1dc fffaec', far: '8eaebc a4bfc4 bccfca d2dccc', sea: '0e5560 1a7178 3a9492 6cb4aa 9ccdc0 c8e2d2 f6f4e0',
	leaf: '16301c 2a4a24 4a6a2c 7c8c3c b4b058 e6d888', rock: '4e4a58 7c7472 a89a88 d0bd9c f2e2be', roof: '7a3428 a84a30 cc6a42 e48a5c f4b084 fdd4a8', stone: '5c5864 8e8684 bcae9a dfd0b2 f8ecd0',
	lamp: '1e2a34 34444c 5c6c70', iron: '1c2228 343c42 687074', bloom: '84204c c0306a e2588a f8a0b4', cloth: '9caabc d4d4d4 f4ecdc fffaf0', door: '1e5058 2e7478 60a09a',
	walls: ['545c8a 868aa8 d2c4b2 f2e0bc fff6de', '6a4848 9a6c48 d2a256 ecc470 fbe4a4', '68425a 98606a d29078 ecb492 fadcc0', '5a2a36 8a4038 c26a48 e09060 f2b88a', '3c5a62 6a8a80 acb890 d2d4a8 f0eccc', '486294 7a94b6 bccad0 e8e6d8 fff6e8']
};

// G: how large the village is. In a narrow window it is smaller, and on a phone it stands at the top
let C, W, HZ, BY, G, stacks = [], left = 1, edge = 0, dark, sunx, c, f, mir, bits = [], marks = [], wins = [], run = 0, up = 0, puffs = 0, trip = 1, rest = 30, sway = 0;
// A point of the village (right, down from our eyes, away) on the picture
const P = (x, y, z) => { const s = G * 2400 / (2400 + z); return [W - 900 * G + x * s, HZ + y * s]; };
// Paints go on color (c) and form (f) at once
const set = (u, v) => { c = u; f = v; };
const both = (p, fill, a, th) => { shape(c, p, fill); shape(f, p, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
const across = (x0, x1, l, t) => fade(c, x0, 0, x1, 0, l, t.map((v, i) => [i / (t.length - 1), v]));
const inside = (n, paint) => { for (const q of [c, f]) { q.save(); q.clip(); } for (let i = 0; i < n; i++) paint(i); c.restore(); f.restore(); };
const atop = (fill, a) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = fill; c.fillRect(0, 0, W, HI); c.restore(); };
// Single strokes: marks go on at once, bits when the coat below them is done
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0, l = marks) => l.push([x, y, a, b, q, tone(p, t), th, bend]);
const take = () => { const l = marks; marks = []; return l; };
const gone = () => { const l = bits; bits = []; return l; };
// The haze takes a part of a stroke's color. i is the row it belongs to
const HAZE = (i) => (dark ? 0.34 : 0.4) * max(0, 1 - i / 5) ** 1.3;
const veil = (q, i) => { const h = tone(C.far, dark ? 0.35 : 0.9); q[5] = q[5].map((v, k) => lerp(v, h[k], HAZE(i))); };
// What a nearer thing hides is taken from the lists
const hide = (x0, x1, y0) => { const t = (q) => q[0] < x0 || q[0] > x1 || q[1] < y0; bits = bits.filter(t); wins = wins.filter(t); };

// A heap of leaves, lit from the side e. Cypresses stand upright
function leaves(x, y, rx, ry, t, many, e = -1, tall = 0) {
	spot(x, y, rx * 0.78, ry * 0.78, 0, ink(C.leaf, 0.13), tall ? 1.57 : 0.8, 0.4);
	for (let i = 0; i < many * 8; i++) {
		const rim = i % 2, a = rnd() * TAU, d = rim ? 0.76 + rnd() * 0.28 : rnd() ** 0.5 * 0.85, v = sin(a) * d, u = cos(a) * d * (tall ? min(1, 0.95 + v * 0.5) : 1), l = clamp((u * 0.85 * e - v * (tall ? 0.15 : 1) + 0.45) * 0.55, 0.24, 1), z = (5 + rnd() * 9) * (0.45 + min(rx, ry) / 150);
		hit(C.leaf, t * l * (0.25 + 1.2 * noise(x / 9 + u * 5, v * 5)) + rnd() * 0.4, x + u * rx, y + v * ry, z * 2, z * 0.7, tall ? 1.57 + near(0.4) : rim ? a + near(1.1) : rnd() * 3, 0.3 + l * 0.5, near(0.9), bits);
	}
}
// A broken step of stone: face, shaded side, lit top
function facet(x, y, k, t, l = C.rock) {
	both([[x - k * 0.5, y + k], [x - k * 0.45, y - k * 0.6], [x + k * 0.35, y - k * 0.9], [x + k * 0.5, y + k * 1.2]], ink(l, t), 1.35 + near(0.4), 0.4 + t * 0.6);
	both([[x + k * 0.15, y + k * 1.1], [x + k * 0.35, y - k * 0.8], [x + k * 0.7, y + k]], ink(l, t * 0.3), 1.5, 0.2);
	both([[x - k * 0.5, y - k * 0.6], [x + k * 0.35, y - k * 0.9], [x - k * 0.4, y - k * 0.35]], ink(l, t + 0.2), 0.2, 1);
}

function* sky() {
	const T = (q) => dark ? q ** 1.7 * 0.66 : 0.12 + q * 0.7;
	c.fillStyle = fade(c, 0, 0, W * 0.05, HZ + 10, C.sky, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	for (let i = 0; i < (dark ? 5 : 2); i++) puff(c, sunx, dark ? HZ : 230, (dark ? 170 : 500) + i * 170, C.sky, [[0, 1, 0.55], [0.5, 0.9, 0.24], [1, 0.75, 0]]);
	for (let i = 0; i < 120; i++) {
		const x = rnd() * W, y = rnd(), r = 50 + rnd() * 150, t = T(max(0, y + near(0.16)));
		puff(c, x, y * HZ, r, C.sky, [[0, t, 0.26], [1, t, 0]]);
		blob(f, x, y * HZ, r, r * 0.4, near(0.3), way(near(0.6), 0.25 + rnd() * 0.3));
	}
	yield;
	// Long evening clouds, lit from below where the sun went down. At noon they are a white haze
	for (let n = 0; n < 24; n++) {
		const d = rnd(), x = rnd() * W, l = 200 + rnd() * 320, h = (26 - d * 15) * (0.5 + rnd());
		for (let i = 0; i < 30; i++) {
			const e = near(1), r = near(1), q = h * (0.3 + rnd() * 0.8) * (1 - e * e * 0.8), px = x + e * l, g = exp(-(((px - sunx) / 700) ** 2)) * d;
			spot(px, HZ * (0.16 + d * 0.75) + r * h * (1 - abs(e)) - e * l * 0.06, q * 4, q * 0.5, -0.06, ink(C.cloud, dark ? 0.2 + g * 0.8 + r * 0.2 * (0.3 + g) + near(0.08) : 0.74 - r * 0.25 + near(0.1), 0.34), -0.06 + near(0.16), 0.9);
		}
	}
	yield;
	// Capes behind capes, each one deeper in the haze
	for (const [x0, w, h, t] of [[0.3, 900, 74, 1], [-0.02, 760, 150, 0.72], [0.62, 1000, 180, 0.66]]) {
		const p = [];
		for (let i = -20; i < 21; i++) { const u = i / 20; p.push([x0 * W + u * w, HZ + 2 - h * (1 - abs(u) ** 1.3) * (0.72 + 0.5 * noise(u * 5 + x0 * 30))]); }
		both(p, fade(c, 0, HZ - h, 0, HZ, C.far, [[0, t - 0.12], [1, t + 0.25]]), 0.7, 0.4);
	}
}

// The mountain behind the village: bare rock above, woods below
const RIDGE = [[-1420, 2], [-1250, -38], [-1120, -150], [-1010, -198], [-920, -340], [-800, -390], [-720, -528], [-600, -614], [-500, -576], [-390, -670], [-270, -728], [-130, -670], [40, -730]];
function* land() {
	const p = [];
	RIDGE.forEach(([x, y], i) => { const n = RIDGE[i + 1]; if (n) for (let j = 0; j < 8; j++) p.push([W + lerp(x, n[0], j / 8) * G, HZ + lerp(y, n[1], j / 8) * G - 22 * noise(i * 3 + j / 2, 4)]); });
	both([...p, [W, HI], [W - 900, HI], [W - 1420 * G, HZ + 16]], fade(c, W - 1300, 0, W, 0, C.far, dark ? [[0, 0.75], [0.4, 0.4], [1, 0]] : [[0, 0.6], [0.5, 0.25], [1, 0]]), 1, 0.4);
	yield;
	inside(620, (i) => {
		// First the great planes: every summit has a side in the light and one in the shade
		if (i < 24) {
			const [x, y] = RIDGE[i % 6 * 2 + 1], r = (0.4 + i / 24) * 420, X = W + x * G + near(70), Y = HZ + y * G + near(40);
			both([[X, Y], [X - r * 0.5, Y + r], [X + r * 0.05, Y + r]], ink(C.rock, dark ? 0.5 : 0.8, 0.2), 1.9, 0.7);
			return both([[X, Y], [X + r * 0.05, Y + r], [X + r * 0.5, Y + r * 0.9]], ink(C.rock, 0, dark ? 0.3 : 0.2), 1.2, 0.3);
		}
		const q = p[floor(rnd() * p.length)], d = rnd() ** 1.3, x = q[0] + d * 130 + near(20), y = q[1] + d * 560, e = smooth(W - 1250, W - 250, x), s = 16 + rnd() * 46;
		if (noise(x / 90, y / 120) + near(0.15) > 0.3 + d * 0.5) {
			// Steep ribs of rock that catch the light on their left
			both([[x, y - s * 1.5], [x - s * 0.5, y + s * 0.8], [x + s * 0.1, y + s]], ink(C.rock, (dark ? 0.5 : 0.78) - e * 0.08 + near(0.1), 0.4 + e * 0.25), 1.9, 0.9);
			both([[x, y - s * 1.5], [x + s * 0.1, y + s], [x + s * 0.7, y + s * 0.7]], ink(C.far, 0.05, 0.5), 1.2, 0.3);
		} else for (let j = 0; j < 14; j++) spot(x + near(s) * 1.3, y + near(s), s * 0.22, s * 0.13, near(0.7), ink(C.leaf, (dark ? 0.1 : 0.2) + rnd() * 0.3, 0.3 + e * 0.5), rnd() * 3, 0.6);
	});
	// The sea haze lies at its foot
	atop(fade(c, W - 1400, 0, W - 300, 0, C.sky, [[0, 0.7, 0.6], [1, 0.5, 0]]), 1);
}

// One house. x, z: its near corner; w along the shaded side, d along the lit side, n floors, a its turn, o its paint, r its roof, i its row
function house(z, y, x, w, d, n, a, o, r, i) {
	const l = C.walls[o], ca = cos(a), sa = sin(a), H = n * 56 + 8, m = min(w, d) / 2, rise = m * 0.7, j = near(0.05), hero = i > 3;
	const g = (p, q, h) => P(x + ca * p - sa * q, y - h, z + sa * p + ca * q), T = (p, q) => g(p, q, H + rise), E = (p, q) => g(p, q, H - 2);
	const A = (s, h) => g(0, s, h), D = (s, h) => g(s, 0, h), lit = (dark ? 0.5 + i * 0.065 : 0.76) + j, sh = (dark ? 0.26 : 0.2) + j;
	const quad = (G, u0, u1, h0, h1, l, t, an = 1.5, th = 1) => both([G(u0, h0), G(u1, h0), G(u1, h1), G(u0, h1)], ink(l, t), an, th);
	const x0 = A(d, 0)[0], x1 = D(w, 0)[0], top = A(0, H)[1], foot = A(0, 0);
	hide(x0 - 7, x1 + 7, top - 5); if (r < 3) hide(lerp(x0, x1, 0.2), lerp(x0, x1, 0.8), top - rise);
	// The lit side, warmer toward the ground, and the shaded side with light thrown back from the lane
	both([A(0, -70), A(d, -70), A(d, H), ...(r === 1 ? [T(0, d / 2)] : []), A(0, H)], fade(c, x0, top, ...foot, l, [[0, lit + 0.12], [0.6, lit], [1, lit - 0.14]]), 1.5, 0.95);
	both([D(0, -70), D(w, -70), D(w, H), ...(r === 2 ? [T(w / 2, 0)] : []), D(0, H)], fade(c, 0, top, 0, foot[1], l, [[0, sh - 0.06], [0.55, sh], [1, sh + 0.16]]), 1.5, 0.4);
	// Patches of old plaster
	for (let i = 0; i < 20; i++) for (const [q, t, th] of [[A(rnd() * d, rnd() * H), lit, 0.8], [D(rnd() * w, rnd() * H), sh, 0.3]]) { const s = 6 + rnd() * 12; spot(...q, s, s * 1.3, 0, ink(l, t + near(0.15), 0.45), rnd() * 3, th + near(0.2)); }
	// The next house throws its shadow over the foot of the wall
	const k = rnd() * 0.5 * H;
	both([A(0, -70), A(d, -70), A(d, k), A(d * 0.55, k * 0.8), A(0, k * 0.15)], ink(l, sh + 0.06, 0.72), 1.5, 0.4);
	// Roofs of old tiles, with a shadow under the eaves
	const R = (pts, t, an) => both(pts, fade(c, ...pts[0], ...pts[2], C.roof, [[0, t - 0.08], [1, t + 0.1]]), an, 0.95), rl = (dark ? lit * 0.85 : 0.66) + near(0.07), rs = 0.33 + near(0.05);
	if (r !== 1) quad(A, 0, d, H - 12, H - 1, l, sh * 0.3); if (r !== 2) quad(D, 0, w, H - 12, H - 1, l, sh * 0.3);
	if (!r) {
		const t0 = T(m, m), t1 = w > d ? T(w - m, m) : T(m, d - m);
		R([E(-8, -8), E(w + 8, -8), w > d ? t1 : t0, t0], rs, 1);
		R([E(-8, -8), E(-8, d + 8), w > d ? t0 : t1, t0], rl, 2.1);
	} else if (r === 1) {
		R([E(-8, -8), E(w + 8, -8), T(w + 8, d / 2), T(-8, d / 2)], rs + 0.06, 2.1);
		both([E(-8, d + 8), T(-8, d / 2), E(-8, -8), E(0, -6), T(2, d / 2), E(4, d + 8)], ink(C.roof, 0.75), 0.8, 1);
	} else if (r === 2) {
		R([E(-8, -8), E(-8, d + 8), T(w / 2, d + 8), T(w / 2, -8)], rl, 1.1);
		both([E(-8, -8), T(w / 2, -8), E(w + 8, -8), E(w + 8, 2), T(w / 2, 3), E(-8, 2)], ink(C.roof, 0.6), 0.8, 1);
	} else { quad(A, -3, d, H, H + 9, l, lit + 0.16, 0); quad(D, -3, w, H, H + 9, l, sh + 0.16, 0); }
	// A chimney. That of the hero smokes
	if (i > 5 || r < 3 && n > 1 && rnd() < 0.5) {
		const p = w * (0.3 + rnd() * 0.5), h = H + rise * 0.3;
		quad((u, h) => g(p, d * 0.4 + u, h), 0, 16, h, h + 46, l, lit); quad((u, h) => g(p + u, d * 0.4, h), 0, 12, h, h + 46, l, sh);
		const q = g(p + 2, d * 0.4, h + 48); spot(...q, 10, 3.5, 0, ink(C.roof, 0.5), 0, 1);
		if (i > 2) stacks = [q, ...stacks];
	}
	// Windows: a pale frame, a deep pane, shutters. Along the quay doors and deep arches
	const col = [C.door, C.leaf, C.roof][(o + n) % 3];
	for (const [G, s, t] of [[A, d, 1], [D, w, 0]]) for (let b = 0, m = max(1, round(s / 46)); b < n; b++) for (let q = 0; q < m; q++) {
		const u = (q + 0.5) / m * s, h = b * 56 + 17;
		if (!b && i > 4) {
			if ((q + o) % 2) { for (const [b, l, p] of [[13, C.walls[o], t ? 1 : 0.5], [9, t ? C.door : C.iron, 0.2]]) both([G(u - b, 0), G(u - b, 23 + b), G(u, 34 + b), G(u + b, 23 + b), G(u + b, 0)], ink(l, p), 1.5, 0.7); continue; }
		} else if (rnd() < 0.12) continue;
		quad(G, u - 10.5, u + 10.5, h - 3, h + 33, l, t ? 1 : dark ? 0.42 : 0.55);
		quad(G, u - 7.5, u + 7.5, h, h + 29, dark ? C.iron : col, dark ? 0.2 : t ? 0.5 : 0.28);
		if (dark) for (const b of [-16.5, 8.5]) quad(G, u + b, u + b + 8, h, h + 29, col, t ? 0.62 : 0.2);
		quad(G, u - 12, u + 12, h - 6, h - 2, l, t ? 1 : 0.6, 0);
		const M = G(u, h + 14), N = G(u - 7.5, h + 14);
		wins.push([...M, abs(M[0] - N[0]) * 2, G(u, h)[1] - G(u, h + 29)[1], (M[1] - N[1]) / (M[0] - N[0]), t, col, rnd(), i]);
		// Flower boxes, here and there
		if (hero && b && (q * 3 + b * 5 + o) % 4 === 0) for (let b = 0; b < 16; b++) hit(b % 3 ? C.bloom : C.leaf, (t ? 0.5 : 0.25) + rnd() * 0.5, ...G(u + near(13), h - 3 - rnd() * 9), 7, 5, rnd() * 3, 1, near(0.9), bits);
	}
	// Single tiles and drips of thick paint
	if (hero) for (let i = 0; i < 46; i++) {
		const h = rnd() * H, b = rnd(), t = rnd(), e = r ? 0 : m * t;
		if (h > k && i < 30) hit(l, lit + 0.06 + rnd() * 0.16, ...A(rnd() * d, h), 9 + rnd() * 16, 4 + rnd() * 3, 1.57 + near(0.3), 1, near(0.5), i < 12 ? bits : []);
		if (r < 3) hit(C.roof, (r === 1 ? rs : rl) + near(0.22), ...(r === 1 ? g(w * b, d / 2 * t, H + rise * t) : g(m * t, lerp(e, d - e, b), H + rise * t)), 12 + rnd() * 10, 5, (r === 1 ? 2.1 : 1) + near(0.2), 1, near(0.4), bits);
	}
}
// The rows of houses from far to near: [away, height, [x, w, d, floors, turn, paint, roof], ...]
const ROWS = [
	[740, -372, [590, 90, 80, 1, 0.8, 5, 1], [1010, 120, 100, 2, 0.9, 1, 0]],
	[610, -262, [540, 110, 70, 1, 0.7, 0, 1], [690, 80, 100, 3, 1, 2, 2], [880, 130, 90, 2, 0.8, 5, 0], [1050, 120, 110, 3, 0.95, 3, 1]],
	[470, -138, [410, 84, 76, 2, 0.95, 1, 1], [540, 74, 90, 3, 1.1, 5, 0], [690, 150, 100, 2, 0.6, 3, 1], [850, 90, 120, 4, 1, 0, 3], [1010, 120, 90, 2, 0.8, 2, 2]],
	[335, -12, [290, 120, 74, 1, 0.7, 0, 1], [425, 76, 84, 3, 1, 2, 2], [590, 120, 120, 2, 0.85, 4, 0], [750, 96, 110, 4, 1.05, 1, 1], [940, 150, 110, 3, 0.7, 5, 0]],
	[195, 120, [180, 88, 70, 1, 0.8, 5, 2], [315, 84, 92, 3, 1, 1, 0], [455, 130, 80, 2, 0.65, 0, 1], [655, 100, 130, 5, 1, 2, 3], [835, 140, 110, 3, 0.75, 3, 0], [1010, 120, 110, 4, 0.9, 0, 0]],
	[55, 248, [85, 96, 60, 1, 0.65, 0, 1], [218, 84, 84, 3, 1.05, 3, 0], [362, 128, 80, 2, 0.75, 5, 1], [560, 124, 160, 4, 0.95, 1, 0], [715, 130, 84, 1, 0.7, 4, 1], [885, 150, 140, 5, 0.95, 2, 0]]
];
function church() {
	// A tiled dome beside a slim bell tower
	const [x, b] = P(800, -610, 880);
	spot(x, b, 44, 53, 0, across(x - 44, x + 44, C.door, [1, 0.6, 0.05]), 1.2, 0.8);
	both([[x - 48, b], [x + 48, b], [x + 44, b + 90], [x - 44, b + 90]], across(x - 44, x + 44, C.walls[0], [0.8, 0.15]), 1.5, 0.9);
	house(820, -450, 790, 150, 100, 1, 0.8, 0, 1, 0);
	house(790, -450, 925, 40, 40, 5, 0.8, 5, 0, 0);
}
// The ground falls away at the left end of a row. Trees stand there and in the gaps
const fall = (x, y, x0) => min(256, y + 160 * smooth(x0 + 50, x0 - 270, x));
function grove(z, y, x0, n, t) {
	for (let i = 0; i < n; i++) {
		const x = x0 - 230 + i * 74 + near(36), q = P(x, fall(x, y, x0) - 12, z), r = (25 + rnd() * 25) * G;
		if ((i * 7 + z) % 3 < 1) leaves(q[0] + 20, q[1] - (42 + rnd() * 22) * G, 14 * G, 82 * G, t, 20, -1, 1);
		leaves(...q, r * 1.3, r, t, 20);
	}
}
const BOX = [[-660, 660], [-470, 650], [-230, 550]];
const rows = (k) => function* () {
	bits = [];
	if (!k) { mir = new OffscreenCanvas(560, 560).getContext('2d'); wins = []; }
	for (let i = k * 2; i < k * 2 + 2; i++) {
		const [z, y, ...list] = ROWS[i], x0 = list[0][0] + (i > 4 ? 110 : 0), p = [P(1300, 268, z), P(x0 - 290, 268, z)];
		if (!i) { grove(900, -450, 760, 8, 0.5); church(); }
		for (let x = x0 - 280; x < 1300; x += 30) p.push(P(x, fall(x, y, x0) - 10 * noise(x / 40, z), z));
		both(p, across(P(x0 - 100, 0, z)[0], W, C.leaf, dark ? [0.5, 0.3, 0.1, 0.1] : [0.7, 0.5, 0.4, 0.26]), 0.3, 0.5);
		// Dry stone walls hold the terraces
		for (let j = 0; j < 70; j++) { const x = x0 - 200 + rnd() * 1000; facet(...P(x, fall(x, y + 14 + rnd() * 40, x0), z), 6 + rnd() * 6, (dark ? 0.3 : 0.5) + near(0.18), C.stone); }
		grove(z + 50, y, x0, 13, 0.5 + i * 0.07);
		yield;
		for (let j = list.length; j--;) { house(z, y, ...list[j], i > 4 && j === 4 ? 6 : i); yield; }
		if (i < 5) for (let j = 1; j < list.length; j += 2) leaves(...P(list[j][0] + list[j][1] * 0.62 + 14, y + 6, z - 40), 30 * G, 24 * G, 0.7, 12);
		// Every row nearer stands a little clearer of the haze
		atop(ink(C.far, dark ? 0.35 : 0.9), HAZE(i));
		bits.forEach((q) => veil(q, i));
	}
	if (k > 1) {
		// The quay, and rocks where it ends
		for (const [y0, y1, z, t] of [[247, 256, 60, dark ? 0.7 : 0.86], [256, 280, 0, dark ? 0.28 : 0.42]]) both([P(-30, y0, z), P(1000, y0, z), P(1000, y1, 0), P(-30, y1, 0)], ink(C.stone, t), 0, 0.9);
		for (let i = 0; i < 46; i++) { const u = rnd(); facet(...P(-150 + u * 170, 268 - rnd() * 60 * u, 20), 8 + rnd() * 15, 0.5 + near(0.25)); }
	}
	mir.drawImage(c.canvas, 0, BOX[k][0] / 2 + 345, 560, BOX[k][1] / 2);
};
// People on the quay and a striped awning
function life() {
	for (const [x, p] of [[150, C.cloth], [172, C.bloom], [655, C.cloth], [674, C.roof]]) {
		const [a, b] = P(x, 246, 10);
		hit(C.iron, 0.3, a, b - 10, 21, 8, 1.57); hit(p, 0.6, a, b - 27, 21, 11, 1.5); hit(C.walls[2], 0.6, a, b - 41, 9, 8, 0);
	}
	for (let i = 0; i < 11; i++) hit(i % 2 ? C.cloth : C.roof, i % 2 ? 0.8 : 0.55, ...P(584 + i * 7, 190, 30 + i * 9), 26, 8, 1.2);
}

// The sea, and what stands above it once more, broken into flat strokes
function* sea() {
	both([[0, HZ], [W, HZ], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HZ + 510, C.sea, dark ? [[0, 0.74], [0.16, 0.5], [0.5, 0.25], [1, 0.05]] : [[0, 0.86], [0.2, 0.68], [0.55, 0.45], [1, 0.16]]), 0, 0.5);
	for (let i = 0; i < 560; i++) {
		const d = rnd() ** 1.35, x = rnd() * W;
		spot(x, HZ + 4 + d * (HI - HZ), 26 + rnd() * 50 + d * 110, 1.8 + d * 11, near(0.04), ink(C.sea, (dark ? 0.5 : 0.76) - d * (dark ? 0.42 : 0.54) + near(0.13) + exp(-(((x - sunx) / (120 + d * 300)) ** 2)) * 0.24, 0.5), near(0.2), 0.4 + rnd() * 0.4);
	}
	yield;
	const y0 = HZ + 270 * G;
	c.save(); c.beginPath(); c.rect(0, y0 - 6, W, HI); c.clip();
	c.globalAlpha = 0.85; c.translate(0, y0 * 1.9); c.scale(1, -0.9); c.drawImage(mir.canvas, W - 1120, HZ - 690, 1120, 1120);
	c.restore();
	c.fillStyle = fade(c, 0, y0, 0, y0 + 300, C.sea, [[0, 0.2, 0.12], [1, dark ? 0.1 : 0.3, 0.7]]); c.fillRect(W - 1060 * G, y0, 1100, HI);
	for (let i = 0; i < 330; i++) { const d = rnd(); spot(W - rnd() * 1010 * G, y0 + 4 + d * 250, 16 + rnd() * 60, 1.5 + d * 4, near(0.04), ink(C.sea, (dark ? 0.16 : 0.42) + near(0.14) - d * 0.06, 0.55), near(0.15), 0.5); }
}
function glints() {
	for (let i = 0; i < 520; i++) { const d = rnd() ** 1.6, q = rnd() ** 3; hit(C.sea, 1 - rnd() * 0.3 - d * 0.25, sunx + near(1) * rnd() * (70 + d * 420), HZ + 4 + d * 420, 12 + d * 34 + q * 110 * (0.3 + d), 2 + d * 2 + q * 3, near(0.06), 1, near(0.4)); }
}
// Two rocks in the sea on the left: the boat comes from behind them
function rocks() {
	for (const [x, w, h] of [[706, 70, 156], [610, 42, 84], [792, 34, 36]]) {
		const y = HZ + 76, p = [[x + w, y + 5], [x - w, y + 5]];
		for (let i = -8; i < 9; i++) { const a = i / 8; p.push([x + a * w, y - h * (1 - abs(a + 0.1) ** 2.2) * (0.92 + 0.16 * noise(i * 0.8))]); }
		both(p, across(x - w, x + w, C.rock, [0.75, 0.15]), 1.4, 0.7);
		inside(82, (i) => { const a = near(1); if (i < 60) facet(x + a * w, y - rnd() * h, 6 + rnd() * 14, clamp(0.42 - a * 0.3 + near(0.2), 0, 1)); else spot(x + a * w, y - h * (0.8 + rnd() * 0.3), 10, 4, near(0.5), ink(C.leaf, 0.3 + near(0.2)), 0.3, 0.7); });
		for (let i = 0; i < 34; i++) { const d = rnd(); hit(i % 3 ? C.rock : C.sea, i % 3 ? 0.3 : 0.9 - d * 0.5, x + near(1.1 - d * 0.4) * w, y + d * d * 70, 14 + rnd() * 26, 3, 0, 1, 0, bits); }
	}
}

// Boats, from the side and a little from above. Their pivot is at the waterline
const hull = (l, l2, by) => () => {
	const poly = (s, l, t, a, th) => both(s.split(' ').map((q) => { const [x, y] = q.split(','); return [+x + 130, +y + by]; }), t.map ? across(38, 232, l, t) : ink(l, t), a, th);
	if (by > 99 && !dark) { poly('-62,-34 -40,-118 62,-204 48,-120 66,-34 0,-26', C.cloth, [1, 0.9, 0.45], 1.1, 0.95); }
	poly('-92,-24 -50,-35 20,-36 102,-34 60,-19 0,-13 -64,-14', C.rock, 0.2, 0, 0.5);
	poly('-92,-25 -62,-14 0,-11 60,-17 102,-35 84,-5 52,7 -44,9 -78,-2', l, [1, 0.6, 0.2], 0, 0.9);
	poly('-90,-21 -62,-10 0,-7 60,-13 97,-29 95,-25 60,-7 0,-1 -62,-4 -86,-14', l2, 0.6, 0, 1);
};
const trim = (i) => () => {
	const put = (p, t, x, y, a, b, q) => hit(p, t, 130 + x, (i > 2 ? 220 : 60) + y, a, b, q);
	for (let j = 0; j < 12; j++) { const a = j / 11; put(C.cloth, 0.95 - a * 0.6, -88 + a * 184, -24 + sin(a * PI) * 13 - a * 9, 22, 4.5, 0.35 - a * 0.9); }
	put(C.rock, 0.8, 20, -34, 130, 4, -0.1);
	if (i > 2) { // The one that comes home: a fisher, a lantern at the bow, by day a sail
		put(C.iron, 0.3, 34, -46, 40, 17, 1.7); put(C.cloth, dark ? 0.3 : 0.7, 31, -52, 24, 12, 1.5); put(C.walls[2], 0.6, 28, -70, 11, 10, 0);
		if (dark) put(C.iron, 0.6, -84, -52, 92, 4, 1.5); else { put(C.rock, 0.3, 2, -126, 200, 5, -0.9); }
	}
};

// Close by: the terrace we stand on, pots, a stone pine against the light
function* pine() {
	const e = dark ? 1 : -1;
	for (const [a, b, g, h, i, j, w0, w1] of [[150, 1200, 270, 900, 250, 620, 30, 18], [256, 720, 290, 560, 430, 440, 14, 6], [250, 660, 210, 520, 100, 430, 13, 6], [252, 640, 260, 520, 290, 400, 12, 6]]) for (let n = 0; n < 50; n++) {
		const t = n / 49, s = 1 - t, x = s * s * a + 2 * s * t * g + t * t * i, y = BY + s * s * b + 2 * s * t * h + t * t * j, r = lerp(w0, w1, t), q = atan2(j - b, i - a);
		spot(x, y, r, r, 0, across(x - r * e, x + r * e, C.rock, [0.02, 0.22, 0.75]), q, 0.9);
		// Plates of bark
		for (let k = 0; k < 3; k++) { const d = near(0.9); hit(C.rock, 0.34 + d * e * 0.34 + near(0.12), x + d * r, y, 10 + rnd() * 16, r * 0.3, q + near(0.3), 1, near(0.5), bits); }
	}
	yield;
	// Flat clouds of needles, lighter on top
	for (let i = 0; i < 26; i++) {
		const a = near(1), b = rnd(), r = 44 + rnd() * 46;
		leaves(255 + a * 285, BY + 440 - b * 150 * (1 - a * a) - 10 * b, r * 1.35, r * 0.5, 0.5 + b * 0.6, 42, e);
		yield;
	}
}
const wy = (x) => BY + 1048 + x * (0.06 + x * 0.00026);
function* terrace() {
	const e = dark ? 1 : -1, p = [], q = [];
	for (let x = -40; x < 960; x += 50) { p.push([x, wy(x)]); q.unshift([x - 30, wy(x) + 46]); }
	both([...p, [0, HI + 400]], fade(c, 0, BY + 1060, 0, HI, C.stone, dark ? [[0, 0.34], [1, 0.04]] : [[0, 0.56], [1, 0.3]]), 0.2, 0.6);
	for (let i = 0; i < 150; i++) { const x = rnd() * 860, d = rnd(); facet(x, wy(x) + 50 + d * 210, 12 + rnd() * 16, clamp((dark ? 0.22 : 0.48) - d * 0.2 + near(0.14), 0, 1), C.stone); }
	both([...p, ...q], across(0, 860, C.stone, dark ? [0.42, 0.72, 0.9] : [0.92, 0.8]), 0.25, 1);
	for (let x = 76; x < 900; x += 76) both([[x, wy(x)], [x + 4, wy(x)], [x - 26, wy(x) + 46], [x - 30, wy(x) + 46]], ink(C.stone, 0.15), 2, 0.3);
	yield;
	// Terracotta pots
	for (const [x, k] of [[330, 1.15], [505, 0.9]]) {
		const y = wy(x) + 26, l = across(x - 44 * k * e, x + 44 * k * e, C.roof, [0.08, 0.3, 0.88]);
		both([[x - 24 * k, y + 6 * k], [x - 38 * k, y - 56 * k], [x + 38 * k, y - 56 * k], [x + 24 * k, y + 6 * k]], l, 1.5, 0.9);
		both([[x - 44 * k, y - 56 * k], [x - 43 * k, y - 72 * k], [x + 43 * k, y - 72 * k], [x + 44 * k, y - 56 * k]], l, 0, 1);
		bloom(x, y - 108 * k, 58 * k, 42 * k, 20, C.roof, e);
	}
	// A bougainvillea tumbles over the wall
	for (const q of [[40, 1040, 130, 76], [130, 1110, 120, 60], [20, 1180, 130, 90], [170, 1210, 110, 64]]) { q[1] += BY; bloom(...q, 46, C.bloom, e); yield; }
}
// Leaves with flowers: clusters with a light and a shaded side
function bloom(x, y, rx, ry, n, l, e) {
	leaves(x, y, rx, ry, 0.8, 38, e);
	for (let i = 0; i < n * FLOWERS; i++) { const a = rnd() * TAU, d = sqrt(rnd()), u = cos(a) * d, v = sin(a) * d * 0.9 - 0.1; for (let j = 0; j < 7; j++) { const q = rnd() * TAU, r = rnd() * 9; hit(l, clamp(0.45 + u * e * 0.25 - v * 0.2 + cos(q) * e * 0.2 - sin(q) * 0.2, 0.1, 1), x + u * rx + cos(q) * r, y + v * ry + sin(q) * r, 10, 7, q + 1.57, 1, near(0.8), bits); } }
}

const ROUGH = [[50, 15, 3, 0.6, 0.2, 0.2, { mask: 1 }], [26, 8, 2.6, 0.9, 0.3, 0.26], [16, 4.5, 2.2, 1, 0.2, 0.16, { fine: 1 }]];
const FIT = [[34, 11, 4, 0.5, 0.1, 0.14, { mask: 1 }], [20, 6, 3, 0.9, 0.12, 0.16], [13, 3.4, 4, 1, 0.06, 0.12, { fine: 1 }]];
oil({
	picture(d, w) {
		C = d ? DUSK : NOON; W = w; dark = d; G = W < 1700 ? 0.5 : lerp(0.8, 1, smooth(2330, 2500, W)); HZ = G < 0.6 ? 440 : HI * 0.608; BY = HI - 1300; sunx = W * 0.19;
		return {
			ground: d ? '4a2420' : 'c0ab86',
			light: { angle: d ? 0.35 : 0.7, relief: d ? 1 : 0.6, reach: d ? 520 : 600 },
			sheets: [
				{ name: 'sky', solid: true, h: HZ + 40, coats: [{ detail: 0.5, paint: sky, passes: [[150, 40, 3, 0.4, 0.4, 0.1], [84, 20, 2.6, 0.6, 0.4, 0.1], [44, 9, 2, 0.9, 0.3, 0.1], [56, 8, 2, 1, 0.2, 0.08, { light: d ? [0.3, 0.6] : [0.8, 0.95] }]] }] },
				{ name: 'land', x: W - 1440, y: HZ - 770, w: 1440, h: 900, coats: [{ detail: 0.5, paint: land, passes: ROUGH }] },
				...BOX.map(([y, h], i) => ({ name: 'r' + i, x: W - 1120, y: HZ + y, w: 1120, h, coats: [{ paint: rows(i), passes: FIT.slice(0, i ? 3 : 2).map(([a, b, ...q]) => [a * G, b * G, ...q]) }, ...(i > 1 ? [{ dabs: life }] : [])] })),
				{ name: 'sea', y: HZ - 6, h: HI - HZ + 6, coats: [{ detail: 0.5, paint: sea, passes: [[110, 13, 3, 0.5, 0.05, 0.12, { mask: 1 }], [60, 6, 3, 0.9, 0.06, 0.16], [30, 4, 2, 1, 0.08, 0.16, { fine: 1 }]] }, { dabs: glints }] },
				{ name: 'rocks', x: 560, y: HZ - 110, w: 290, h: 270, coats: [{ paint: rocks, passes: [FIT[0], [16, 5, 4, 0.9, 0.1, 0.15, { mask: 1 }]] }] },
				...[[C.walls[5], C.door], [C.door, C.cloth], [C.roof, C.cloth], [C.door, C.cloth]].map(([a, b], i) => ({ name: 'b' + i, sprite: true, w: 260, h: i > 2 ? 240 : 80, coats: [{ paint: hull(a, b, i > 2 ? 220 : 60), passes: FIT }, { dabs: trim(i) }] })),
				{ name: 'pine', y: BY + 200, w: 660, h: 1050, coats: [{ detail: 0.5, paint: pine, passes: ROUGH }] },
				{ name: 'wall', y: BY + 920, w: 960, h: 380, coats: [{ detail: 0.5, paint: terrace, passes: ROUGH }] }
			]
		};
	},
	// Z[0]: chimney x, y, how much it smokes, time. Z[1]: 1 in Dark, glitter, run of the waves, height the waking has reached
	// Z[2]: strength of the waking, left end of the village, wind. Kinds: 1 houses and land, 2 sea, 3 sky, 6 pine
	move: `if(k!=6.)return vec2(0);float u=clamp((Z[2].y-p.y)/500.,0.,1.);return vec2(4.*sin(p.x*.008-T*.6),2.*sin(p.x*.02-T*.9))*u*Z[2].z;`,
	tint: `float D=Z[1].x,l=dot(c,vec3(.3,.6,.1));
if(k==2.){float s=sin(p.x*.011+p.y*.09-Z[1].z)*.5+ns(vec2(p.x*.012+Z[1].z*.2,p.y*.05-Z[1].z*.35))*1.3-.55;
c*=1.+(smoothstep(.1,.7,s)*mix(.1,.5,smoothstep(.2,.6,l)*D)-.1*smoothstep(0.,-.5,s));}
if(k==1.){float a=Z[2].x*smoothstep(Z[1].w-40.,Z[1].w+60.,p.y);c+=(c*(1.-c)*.3+vec3(.09,.03,0)*D)*a;}
if(k!=2.)for(int i=0;i<3;i++){vec2 s=i<1?Z[0].xy:i<2?Z[3].xy:Z[3].zw;float g=Z[1].y,h=(s.y-p.y)/(700.-float(i)*120.)/g;if(h>0.&&h<1.){
float x=(p.x-s.x)/g+h*60.+float(i)*9.*h-46.*h*sin(h*7.-Z[0].w*.9)-70.*(ns(vec2(h*5.-Z[0].w*.55,3.))-.5)*sqrt(h),w=9.+(60.+90.*min(1.,Z[0].z))*h;
float n=ns(vec2(x/(16.+h*50.),h*13.-Z[0].w*1.3))*.65+ns(vec2(x/(7.+h*20.)+9.,h*30.-Z[0].w*2.2))*.35;
c=mix(c,mix(vec3(.98,.97,.95),vec3(.86,.58,.48),D)-vec3(.46,.37,.28)*smoothstep(-w,w,x),min(.9,1.3*exp(-x*x/w/w*1.4)*smoothstep(.1,.6,n+.2*(1.-h))*smoothstep(0.,.03,h)*pow(1.-h,.7)*Z[0].z));}}
return c;`,
	change(o, state, ended) { if (ended === 'done') { trip = 0; rest = BOAT_EVERY; } },
	frame(o) {
		const dt = o.dt, Z = o.Z, busy = o.state === 'writing';
		run += dt * (0.7 + o.write * 0.4) * SWELL; sway += dt * (1.3 + o.write * 0.5);
		// Windows wake from the quay upward and stay awake for a while after the answer
		up = clamp(up + dt * (busy ? 0.11 : o.since < 14 ? 0 : -0.07), 0, 1.1);
		puffs += ((0.25 + o.think * 1.6 + o.write * 0.4) * SMOKE - puffs) * min(1, dt * 1.6);
		const reach = HZ + 250 - 740 * up;
		const [d, b, a] = stacks, ease = (v, to) => v + (to - v) * min(1, o.real * 4);
		Z.set([...a, puffs, o.T, +dark, G, run * 1.3, reach, min(1, up * 4), BY + 900, WIND, 0, ...b, ...d]);
		left = ease(left, clamp((o.gap + 120) / 560, 0.78, 1)); edge = ease(edge, max(0, o.edge - 60));
		const near = { kind: 6, pivot: [0, HI], x: edge, y: HI, size: left };
		o.draw('sky', { kind: 3 });
		o.draw('land', { kind: 3 });
		o.draw('sea', { kind: 2 });
		sail(o);
		o.draw('rocks');
		for (const n of ['r0', 'r1', 'r2']) o.draw(n, { kind: 1 });
		windows(o, reach);
		wash(o);
		// Boats at the quay
		for (const [i, x, y] of [[1, 700, 306], [0, 430, 328], [2, 250, 396]]) {
			const s = sin(o.T * 0.8 + i * 2) * SWELL, a = W - x * G, b = HZ + y * G + s * 2;
			for (let j = 0; j < 16; j++) { const e = j / 16, q = hash(i, j); hit(j % 3 ? C.sea : [C.walls[5], C.door, C.roof][i], j % 3 ? 0.1 : 0.4, a + q * 50 - 25 + 6 * sin(o.T * 1.4 + j * 2), b + 5 + e * 34 * G, (150 - e * 100) * (0.5 + q * 0.5) * G, 5 + q * 4, 0, 0.6); }
			o.dabs(take());
			o.draw('b' + i, { pivot: [130, 60], x: a, y: b, turn: 0.025 * s, size: G });
		}
		o.draw('pine', near);
		o.draw('wall', near);
		gulls(o);
	}
});
// Lamps are lit, or by day shutters swing open and linen is hung out
function windows(o, reach) {
	let n = 0;
	for (const w of wins) {
		const [x, y, a, b, q, t, col, r, i] = w, on = y > reach, want = on || r < AWAKE ? 1 : 0, v = w[9] = w[9] === undefined ? want : w[9] + (want - w[9]) * min(1, o.dt * 1.6), from = marks.length;
		if (v < 0.04) continue;
		if (dark) {
			const g = (on ? 1 : 0.77) * v;
			hit(C.lamp, g * 0.62, x, y, b * 1.05, a * 1.1, 1.57, 0.9); hit(C.lamp, g, x, y + b * 0.1, b * 0.7, a * 0.6, 1.57);
			// Lamplight on the water, a broken path below each bright window
			if (i > 4 && t && n++ < 15) for (let j = 0; j < 10; j++) { const e = j / 10, h = hash(r * 9, j); hit(C.lamp, g * (0.75 - e * 0.6), x + sin(o.T * 1.5 + j * 2 + r * 9) * (2 + e * 7), HZ + 278 * G + (e + h * 0.06) * 170, (14 + h * 18) * v, 3.5 + h * 3, 0); }
		} else {
			hit(C.lamp, 0.1, x, y, b * 1.05, a * 1.15, 1.57, 0.5);
			for (const e of [-1, 1]) hit(col, (t ? 0.7 : 0.4) + e * 0.08, x + e * a * (0.3 + 0.66 * v), y + e * a * 0.9 * v * q, b * 1.1, a * 0.62, 1.57);
			if (i > 2 && on && r * 97 % 1 < 0.6) hit([C.cloth, C.bloom, C.roof][floor(r * 31) % 3], 0.7, x, y + b * (0.5 + 0.35 * v), b * v, a * 1.4, 1.57);
			for (const m of marks.slice(from)) veil(m, i);
		}
	}
	o.dabs(take());
}
// Gulls wheel over the sea while the AI thinks, and when the answer is done
let air = 0;
function gulls(o) {
	air += ((o.think > 0.1 || o.since < 5) - air) * min(1, o.dt);
	if (air > 0.02) for (let i = 0; i < 7; i++) {
		const a = o.T * (0.5 + i * 0.05) + i * 2.4, r = 1 + i % 3 * 0.3, x = edge + 210 + cos(a) * (140 + i * 9), y = (G < 0.6 ? 330 : HI - 1060 * left) - i * 20 + sin(a) * 50, b = 0.35 + 0.3 * sin(o.T * 5 + i * 2);
		for (const e of [-1, 1]) hit(dark ? C.cloth : C.iron, dark ? 0.9 : 0.8, x + e * 17 * r, y - 17 * r * b, 48 * r * air, 9 * r, -e * b, 1, e * 0.5);
	}
	o.dabs(take());
}
// Washing between the houses
function wash(o) {
	const a = P(250, 92, 60), b = P(452, 74, 60);
	if (G > 0.6) for (let j = 0; j < 25; j++) {
		const t = j / 24, q = j >> 2, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) + sin(t * PI) * 12, u = sin(sway + j * 0.9), s = WIND * (0.14 + 0.14 * u), h = 24 + q * 5 % 3 * 6;
		hit(C.stone, 0.3, x, y, 20, 2, cos(t * PI) * 0.15 - 0.09, 0.5);
		if (j % 4) hit(q % 2 ? [C.roof, C.door][q >> 1 & 1] : C.cloth, (q % 2 ? 0.6 : 0.85) - 0.15 * u, x - sin(s) * h / 2, y + cos(s) * h / 2 + 2, h, 10, 1.57 + s, 1, 0.3);
	}
	o.dabs(take());
}
// The boat comes round the rocks, lies there for a while and goes on behind the pine
function sail(o) {
	if (BOAT_EVERY > 0 && !o.reduced && trip >= 1 && (rest -= o.real) < 0) { trip = 0; rest = BOAT_EVERY; }
	if (trip >= 1) return;
	trip += o.dt / (trip < 0.3 ? 24 : 60);
	const t = trip, r = sin(o.T * 0.9) * SWELL, x = t < 0.3 ? lerp(720, 470, 1 - (1 - t / 0.3) ** 2) : 470 - ((t - 0.3) / 0.7) ** 2 * 640, y = HZ + 84 + 34 * smooth(0, 0.3, t) + 2 * r;
	for (let i = 0; i < 40; i++) {
		const e = i / 40, h = hash(i, 5), s = sin(o.T * 1.4 + i * 2.3);
		if (i % 2) hit(dark ? C.lamp : C.cloth, 1 - e * 0.7, x - (dark ? 90 : 0) + s * (4 + e * 14), y + 4 + e * (dark ? 170 : 120), 18 + h * 36, 4 + h * 4, 0.04 * s);
		else hit(C.sea, 0.1, x - 10 + s * 12, y + 4 + e * 40, 130 * (1 - e * 0.6), 3 + h * 4, 0, 0.8);
	}
	o.dabs(take());
	o.draw('b3', { pivot: [130, 220], x, y, turn: 0.02 * r, size: 1.25 });
	if (dark) for (const i of [0.4, 0.7, 1]) hit(C.lamp, i, x - 112, y - 115, 46 - i * 30, 38 - i * 24, 1.57);
	o.dabs(take());
}
