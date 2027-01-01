/**
 * Title: Robin's Song (WebGL)
 * Description: An oil painting of a robin on old books. It hops while the AI thinks, sings while it writes, and leaves fly at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const LIVELY       = 1;    // how often the robin looks around (0-3)
const HOP_EVERY    = 26;   // seconds between hops, 0 for none (0-300)
const BLINK_EVERY  = 5;    // seconds between blinks, 0 for none (0-60)
const BREATH       = 1;    // how deep it breathes (0-3)
const SONG         = 1;    // leaves and notes while the AI writes (0-2)
const FLICKER      = 1;    // how much the lamp flickers (0-3)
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
uniform vec4 R,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*Y.z;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2((a*p.x-b*p.y)*M.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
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
float k=K.w*smoothstep(p.x<K.x?N.w:Y.w,-40.,d);
k=max(k,K.w*.8*step(Y.x-K.x,1050.)*smoothstep(190.,40.,Y.y-p.y));k*=1.-min(1.,h.z)*Y.z;
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { at: [0, 0, 1], W: 2000, K: 1, T: 0, dark: true, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16), lo: 0, hi: 2000 };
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more }, l = q.light || [0.4, 0.75], put = (k, ...v) => gl.uniform4f(u[k], ...v);
		gl.useProgram(u.p);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, q.light ? 1 : 0, q.fine || 0, turn);
		put('Y', o.w2, HI, l[0], l[1]);
		put('X', s.px, q.mask || 0, s.hero || 0, 0);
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
			const g = s.solid ? rgb(P.ground || '6b4423') : null;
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
					if (!s.sprite) { calm.globalAlpha = 1; calm.drawImage(kit[0], s.x / W * 96, s.y / HI * 48, s.w / W * 96, s.h / HI * 48); }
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
			if (!s.live) { gl.deleteTexture(s.c); gl.deleteTexture(s.g); s.c = s.g = null; }
		}
		// What the calm ground is made of: the picture, as soft as fog
		small(0, 20, 10).drawImage(kit[2], 0, 0, 20, 10);
		const tex = texture(0, 0, kit[0]);
		made.length = 0;
		return () => {
			if (pic) { drop(old); old = all; all = null; fade = 1; pic.sheets.forEach(drop); gl.deleteTexture(calmTex); }
			calmTex = tex; pic = P; o.by = P.by; o.dark = dark; o.W = W; o.K = K;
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
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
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
		const u = progs.light, m = pic.light || {};
		gl.useProgram(u.p);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		gl.uniform4f(u.X, canvas.width, canvas.height, pic.dark ? 1.9 : 0, m.bare || 0);
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		gl.uniform4f(u.U, (m.angle || 0.7) + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * (m.relief || 1), CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		const q = m.calm || (pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55]);
		gl.uniform4f(u.V, q[0], q[1], q[2], q[3]);
		gl.uniform4f(u.Y, o.W, HI, o.W > 1000 && o.W - o.hi < 60 ? 0.66 : 0.92, clamp((o.W - o.hi) * 0.6, 290, 430));
		gl.uniform4f(u.N, ...xyz(pic.ground || '6b4423').map((v) => v / 255), (m.reach || (pic.dark ? 520 : 800)));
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
				if (!gl) { console.warn('No WebGL 2'); return; }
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
const LAMPLIGHT = {
	wall: '060c0a 0a1613 10221c 193229 29473a 46634c 7a8258', glow: '1c2a1c 5a4e26 b08440', table: '100a07 24140b 452813 744521 ae763a dca763 f6d498', back: '120e0a 2a2015 4a3820 75572f a98750 dcbd84', robin: '3c1408 7a2c0e b84a14 e4722a f79a4c ffc98a',
	belly: '3a3424 6e644a aa9c76 dccda4 f8ecce fffaea', ash: '202824 445048 78847a aeb6a4', ebon: '060504 1a120c 3a281a', leather: '1c0a08 40140f 6e2618 a1452a d2845a', moss: '08100c 13231a 24402e 46664a 88a078', tan: '1c0f06 4a2a10 8a5422 c48a42 ecc47e fbe6b4',
	leaf: '6e3a10 b0641c ec943c ffd48a', quill: '3c4038 7c7c68 bcb496 eadfbe fffae6', berry: '2c0806 7a160e c4301a f06a3c ffc49a', gilt: '5a3c12 b88a36 ffdc84', clay: '060a0c 10201f 1f3c3a 4a6e66 a8c4b0', green: '0a120a 1e2c14 3e4e20 74803a b4b468'
};
const MORNING = {
	...LAMPLIGHT,
	wall: '8c8f7c a9a88f c2bda3 d6ceb4 e6dec6 f2ead4 fdf5e0', glow: 'e0cc9c f4e2b8 fff4d8', table: '4a2e18 7a5230 a87a4c caa070 e2c294 f2dcb4 fff2d4', back: '2c2014 4e3a22 755a36 9c7e50 c4a878 ead4a8',
	belly: '847a66 b0a68c d2c8ac ece2c8 faf3e0 fffdf4', ash: '59645e 7f8c86 a5afa6 ccd1c4', moss: '1c2c20 34503a 55765a 84a080 bccab0', tan: '5a3616 8c5c28 ba8644 dcb070 f2d6a0 fff0cc',
	leaf: '5a5a20 8a7a2a c8742a e89a4c', quill: '5c4a36 8c7656 b8a280 dccba8 faf0d8', green: '26341a 44582a 6a7e3c 98a45a ccd092'
};

let ruff = [], phone, TT, IB, C, W, K, S, dark, sx, bx, by, ix, kin = [];
const BASE = 1165;  // where the things stand on the table
// A soft closed curve through points
function bend(p) {
	const out = [], n = p.length;
	for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) {
		const [a, b, c, d] = [-1, 0, 1, 2].map((k) => p[(i + k + n) % n]), t = j / 8;
		out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
	}
	return out;
}
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
// The direction and thickness of the feathers at a place, between a few given ones
function lie(x, y) {
	let u = 0, v = 0, t = 0, n = 0;
	for (const [a, b, c, d] of DOWN) { const w = 1 / ((x - a) ** 2 + (y - b) ** 2 + 200) ** 1.5; u += cos(c) * w; v += sin(c) * w; t += d * w; n += w; }
	return [atan2(v, u), t / n];
}
function flow(f, x0, y0, x1, y1) { for (let x = x0; x < x1; x += 9) for (let y = y0; y < y1; y += 9) { f.fillStyle = way(...lie(x, y)); f.fillRect(x, y, 10, 10); } }
// Remembers the painted colors, for the single feathers on top
function memory(c) { const m = c.getTransform(), { width, height, data } = c.getImageData(0, 0, c.canvas.width, c.canvas.height); return (x, y) => { const i = (clamp(round(y * m.d + m.f), 0, height - 1) * width + clamp(round(x * m.a + m.e), 0, width - 1)) * 4; return data[i + 3] > 200 ? [data[i], data[i + 1], data[i + 2]] : null; }; }
let pick, list = [], ox = 0, oy = 0, os = 1;
// Starts a list of strokes, measured from a place and in its scale. lay() adds one
const begin = (x, y, s) => { ox = x; oy = y; os = s; return list = []; };
const lay = (x, y, l, w, a, t, h = 0.8, b = 0) => { list.push([ox + x * os, oy + y * os, l * os, max(1.5, w * os), a, t.map((c) => min(c, 252)), h, b]); };
// Feathers over a form: even and soft in the shade, thick and loose in the light
function down(s, many, size, free) {
	const xs = s.map((p) => p[0]), ys = s.map((p) => p[1]), a = min(...xs), b = min(...ys), w = max(...xs) - a, h = max(...ys) - b;
	for (let i = 0; i < many; i++) {
		const x = a + rnd() * w, y = b + rnd() * h, k = pick(x, y), lit = smooth(-60, 150, x * 0.8 - (y + 250) * 0.45), v = 0.07 + 0.13 * lit;
		if (!k || free && free(x, y)) continue;
		const m = 1 + near(v) + (rnd() < 0.3 * lit ? 0.22 : 0), q = near(8);
		lay(x, y, size * (3 + rnd() * 1.6), size * (1.1 - 0.3 * lit), lie(x, y)[0] + near(0.28), k.map((c, j) => c * m + q * (1 - j)), 0.35 + lit * 0.9, near(0.6));
	}
}

function* room(c, f) {
	c.fillStyle = fade(c, 0, 0, W, 300, C.wall, dark ? [[0, 0.34], [0.25, 0.24], [0.55, 0.14], [1, 0.3]] : [[0, 0.36], [0.3, 0.56], [1, 0.9]]); c.fillRect(0, 0, W, HI);
	f.fillStyle = way(-0.7, 0.3); f.fillRect(0, 0, W, HI);
	// A quiet light on the wall behind the robin's back, and the lamp's glow from the right
	if (dark) {
		puff(c, sx - 270 * K, 640, 640 * K, C.wall, [[0, 0.95, 0.85], [0.3, 0.8, 0.6], [0.65, 0.55, 0.2], [1, 0.4, 0]]);
		puff(c, W + 60 * K, 330, 760 * K, C.glow, [[0, 1, 0.8], [0.4, 0.6, 0.45], [1, 0, 0]]);
	} else {
		// The morning sun through a window, out of the picture
		puff(c, W, 200, 900 * K, C.glow, [[0, 1, 0.8], [1, 0.5, 0]]);
		for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
			const x = sx - 330 * K + i * 300 * K, y = 130 + j * 236 + i * 42, w = 270 * K;
			for (let q = 0; q < 5; q++) shape(c, [[x + q * 4 - 30, y + q * 4], [x + w - q * 4 - 30, y + 38 + q * 4], [x + w - q * 4 - 52, y + 250 - q * 4], [x + q * 4 - 52, y + 212 - q * 4]], ink(C.glow, 0.95, 0.34));
		}
	}
	yield;
	for (let i = 0; i < 110; i++) {
		const x = rnd() * W, y = rnd() * 1050, r = 50 + rnd() * 170;
		puff(c, x, y, r, C.wall, [[0, (dark ? 0.3 : 0.7) + near(dark ? 0.3 : 0.28), 0.17], [1, 0.3, 0]]);
		blob(f, x, y, r, r * 0.6, rnd() * 3, way(-0.7 + near(0.9), 0.15 + rnd() * 0.35));
	}
}
function table(c, f) {
	// The table, and its front edge
	const top = TT, deep = 1217 - top;
	shape(c, [[0, top], [W, top], [W, HI], [0, HI]], fade(c, 0, 0, W, 0, C.table, dark ? [[0, 0.16], [0.3, 0.4], [0.6, 0.42], [0.85, 0.72], [1, 0.6]] : [[0, 0.52], [0.3, 0.8], [1, 0.9]]));
	shape(f, [[0, top], [W, top], [W, HI], [0, HI]], way(0, 0.75));
	shape(c, [[0, top], [W, top], [W, top + 30], [0, top + 30]], fade(c, 0, top, 0, top + 30, C.table, [[0, dark ? 0.06 : 0.3, 0.75], [1, 0.3, 0]]));
	for (let i = 0; i < 260; i++) {
		const x = rnd() * W, y = top + 12 + rnd() * deep, u = x / W;
		blob(c, x, y, 60 + rnd() * 130, 2 + rnd() * 5, near(0.02), ink(C.table, (dark ? 0.2 + u * 0.5 : 0.62 + u * 0.25) + near(0.24), 0.4));
		blob(f, x, y, 90, 7, 0, way(near(0.06), 0.4 + rnd() * 0.6));
	}
	shape(c, [[0, 1246], [W, 1246], [W, HI], [0, HI]], fade(c, 0, 1246, 0, HI, C.table, dark ? [[0, 0.3], [0.3, 0.16], [1, 0.02]] : [[0, 0.5], [0.3, 0.36], [1, 0.2]]));
	shape(c, [[0, 1238], [W, 1238], [W, 1248], [0, 1248]], fade(c, 0, 0, W, 0, C.table, dark ? [[0, 0.3], [0.4, 0.55], [0.85, 0.92], [1, 0.8]] : [[0, 0.8], [1, 1]]));
	// Long shadows, away from the lamp
	const cast = (x, y, l, h, a) => { for (let i = 0; i < 6; i++) blob(c, x - l * (0.5 - i * 0.03), y, l * (0.62 - i * 0.05), h * (1 - i * 0.1), -0.03, ink(C.table, dark ? 0 : 0.18, a)); };
	if (!phone) cast(sx - 120 * K, BASE - 8, 620 * K, 36 * K + 8, 0.3);
	cast(ix, IB - 4, 260 * K, 20 * K + 4, 0.26);
}

// The books: left, right, foot, height, depth to the right, paint, 1 when its pages look at us
const BOOKS = [[-310, 196, 0, 98, 112, (q) => q.leather, 0], [-262, 206, -106, 60, 92, (q) => q.moss, 1], [-292, 160, -176, 80, 104, (q) => q.tan, 0]];
const TOP = -256, RISE = 0.3;
const slab = (c, f, s, fill, a, th) => { shape(c, s, fill); shape(f, s, way(a, th)); };
function books(c, f) {
	for (const x of [c, f]) { x.save(); x.translate(sx, BASE); x.scale(K, K); }
	for (const [x0, x1, y, h, e, l, open] of BOOKS) {
		const p = l(C), t = y - h, r = e * RISE, back = -atan2(r, e), d = dark ? 0 : 0.12;
		// The cover on top, the end that looks at the lamp
		slab(c, f, [[x0, t + 6], [x1, t + 6], [x1 + e, t - r], [x0 + e * 0.9, t - r]], fade(c, x0, 0, x1 + e, 0, p, [[0, 0.3 + d], [0.5, 0.72 + d], [1, 0.95]]), 0, 1);
		slab(c, f, [[x1 - 6, t], [x1 + e, t - r], [x1 + e, y - r], [x1 - 6, y]], fade(c, x1, 0, x1 + e, 0, C.tan, [[0, 0.66], [0.4, 0.94], [1, 0.8]]), back, 1);
		for (const [a, b, q] of [[0, 9, 0.9], [h - 9, h, 0.45]]) slab(c, f, [[x1 - 4, t + a], [x1 + e + 6, t + a - r], [x1 + e + 6, t + b - r], [x1 - 4, t + b]], ink(p, q), back, 1);
		if (open) {
			slab(c, f, [[x0, t], [x1, t], [x1, y], [x0, y]], fade(c, x0, 0, x1, 0, C.belly, [[0, 0.12 + d * 2], [0.5, 0.42 + d * 2], [1, 0.66 + d]]), 0, 0.8);
			slab(c, f, [[x0 - 5, t], [x1, t], [x1, t + 9], [x0 - 5, t + 9]], fade(c, x0, 0, x1, 0, p, [[0, 0.3], [1, 0.9]]), 0, 0.9);
			slab(c, f, [[x0 - 5, y - 9], [x1, y - 9], [x1, y], [x0 - 5, y]], fade(c, x0, 0, x1, 0, p, [[0, 0.1], [1, 0.45]]), 0, 0.5);
		} else {
			// A round spine: bright above, deep below, with raised bands and a label
			slab(c, f, bend([[x0, t + 2], [x0 + 60, t], [x1 - 60, t], [x1 + 2, t + 2], [x1 + 7, t + h / 2], [x1 + 2, y], [x1 - 60, y], [x0 + 60, y], [x0, y], [x0 - 6, t + h / 2]]), fade(c, 0, t, 0, y, p, [[0, 0.62 + d], [0.16, 0.86], [0.42, 0.58 + d / 2], [0.78, 0.26 + d], [1, 0.06 + d]]), 1.57, 0.8);
			const w = x1 - x0;
			for (const q of [0.13, 0.34, 0.55, 0.9]) {
				const x = x0 + w * q;
				slab(c, f, [[x, t], [x + 13, t], [x + 14, y], [x, y]], fade(c, 0, t, 0, y, p, [[0, 0.8], [0.25, 1], [0.6, 0.66], [1, 0.14]]), 1.57, 1);
				slab(c, f, [[x - 8, t + 2], [x, t], [x, y], [x - 7, y]], ink(p, 0, 0.6), 1.57, 0.3);
			}
			slab(c, f, [[x0 + w * 0.6, t + 8], [x0 + w * 0.85, t + 8], [x0 + w * 0.85, y - 12], [x0 + w * 0.6, y - 12]], fade(c, 0, t, 0, y, y < -150 ? C.leather : C.moss, [[0, 0.5 + d], [0.3, 0.7], [1, 0.12]]), 0, 0.6);
			// The far end sinks into the shade
			shape(c, [[x0 + 1, t + 2], [x1, t + 2], [x1, y], [x0 + 1, y]], fade(c, x0, 0, x1, 0, C.ebon, [[0, 0.3, dark ? 0.72 : 0.36], [0.55, 0.3, 0.14], [1, 0.3, 0]]));
		}
		// The shade under each book
		slab(c, f, [[x0, y - 5], [x1, y - 5], [x1, y + 6], [x0, y + 6]], ink(C.ebon, 0.1, 0.6), 0, 0.2);
	}
	c.restore(); f.restore();
}
function bindings() {
	begin(sx, BASE, K);
	for (const [x0, x1, y, h, e, l, open] of BOOKS) {
		const t = y - h, r = e * RISE, w = x1 - x0, back = -atan2(r, e);
		// Pages at the end, and along the front of the open one
		for (let i = 0; i < 90; i++) { const u = lerp(0.22, 0.8, rnd()), v = rnd(); lay(x1 + u * e, t + 13 + v * (h - 27) - u * r, e * (0.34 + rnd() * 0.1), 2.6, back, tone(rnd() < 0.5 ? C.tan : C.belly, (dark ? 0.56 : 0.66) + 0.24 * u - v * 0.14 + near(0.26)), 0.9, near(0.2)); }
		if (open) for (let i = 0; i < 260; i++) { const u = lerp(0.1, 0.9, rnd()), v = rnd(); lay(x0 + u * w, t + 14 + v * (h - 26), 40 + rnd() * 90, 2.6, near(0.02), tone(C.belly, (dark ? 0.14 : 0.36) + 0.5 * u - 0.1 * v + near(0.2)), 0.4 + u * 0.6, near(0.15)); }
		else {
			// Gilt lines beside the bands, strokes for a title
			for (const q of [0.13, 0.34, 0.55, 0.9]) for (const k of [-13, 26]) for (let i = 0; i < 4; i++) lay(x0 + w * q + k, t + 12 + i * h * 0.2, h * 0.24, 2.8, 1.57, tone(C.gilt, (0.95 - i * 0.26) * (0.35 + q * 0.7) + near(0.1)), 0.9);
			for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) lay(x0 + w * 0.645 + i * w * 0.033, t + 18 + j * h * 0.19, w * 0.026, 3, near(0.2), tone(C.gilt, 0.8 - j * 0.22 + near(0.15)), 1);
		}
		for (let i = 0; i < 80; i++) { const u = rnd() ** 0.7; lay(x0 + 14 + u * (w - 26), t + 2 + near(1.5), 20 + rnd() * 34, 4, near(0.05), tone(l(C), 0.35 + u * 0.55 + near(0.12)), 0.5 + u * 0.6, near(0.3)); }
		if (y < -150) for (let i = 0; i < 70; i++) { const u = rnd(), v = rnd(); lay(x0 + 20 + v * r * 3 + u * (w - 30), t - v * r, 30 + rnd() * 50, 5, near(0.06), tone(l(C), 0.4 + u * 0.5 + near(0.16)), 0.9, near(0.3)); }
	}
	return list;
}

// The robin looks to the right. It is measured from its feet, up is minus
const SKULL = bend(pts('148,-412 137,-446 106,-474 62,-483 17,-467 -16,-428 -34,-382 -18,-340 32,-316 92,-312 146,-330 156,-366 151,-392'));
const BODY = bend(pts('40,-425 -8,-392 -56,-344 -96,-286 -124,-220 -142,-160 -130,-126 -78,-102 -18,-90 50,-98 116,-136 160,-196 177,-262 172,-326 156,-372 95,-420'));
const WING = bend(pts('-34,-340 2,-316 14,-272 -2,-216 -52,-160 -112,-116 -176,-78 -152,-130 -128,-200 -94,-276'));
// The seam between head and body, covered with loose feathers
const SEAM = bend(pts('-26,-366 -18,-334 30,-304 94,-300 152,-318 94,-300 30,-304 -18,-334'));
const DOWN = [[140, -440, 3.5, 0.6], [95, -485, 3.2, 0.5], [40, -490, 2.9, 0.5], [-5, -450, 2.2, 0.45], [60, -420, 2.6, 0.7], [110, -390, 2.1, 0.9], [-50, -350, 2.15, 0.4], [-100, -250, 2, 0.35], [-130, -160, 2.3, 0.3], [150, -330, 1.75, 1], [155, -260, 1.5, 1], [120, -180, 2.2, 1], [90, -290, 1.8, 1], [40, -330, 2, 0.7], [50, -210, 2.1, 0.9], [30, -120, 2.9, 0.6], [-60, -130, 2.8, 0.4], [-30, -230, 2.2, 0.4]];
const at = (c, f) => { for (const x of [c, f]) { x.save(); x.translate(bx, by); x.scale(S, S); } };
const over = (c, f) => { c.restore(); f.restore(); };
const within = (c, s) => { c.beginPath(); for (const q of s) c.lineTo(...q); c.clip(); };
// The light comes from the upper right, and the back sinks into the shade
function shade(c, a) {
	c.globalCompositeOperation = 'multiply';
	const g = c.createLinearGradient(150, -360, -110, -170), h = c.createLinearGradient(10, -165, 10, -88), d = dark ? [168, 138, 108] : [216, 202, 176], e = dark ? [74, 64, 56] : [162, 150, 130];
	g.addColorStop(0.16, '#fff'); g.addColorStop(0.56, css(d)); g.addColorStop(1, css(e)); c.fillStyle = g; c.fillRect(-300, -520, 600, 520);
	if (a) { h.addColorStop(0, '#fff'); h.addColorStop(1, css(d)); c.fillStyle = h; c.fillRect(-300, -520, 600, 520); }
	c.globalCompositeOperation = 'source-over';
}
// The orange, with a soft gray edge
function edged(c, s) { for (const w of [40, 24]) { c.lineWidth = w; shape(c, s, c.strokeStyle = ink(C.ash, 0.7, 0.36)); c.stroke(); } shape(c, s, ink(C.robin, 0.58)); }
function body(c, f) {
	at(c, f);
	flow(f, -190, -460, 190, -70);
	c.save(); shape(c, BODY, ink(C.back, 0.5)); within(c, BODY);
	puff(c, 70, -180, 190, C.belly, [[0, 0.9, 1], [0.62, 0.8, 1], [1, 0.6, 0]]);
	// A gray edge, then the orange breast
	edged(c, bend(pts('70,-460 24,-390 20,-330 32,-280 60,-240 104,-214 190,-226 190,-440')));
	puff(c, 122, -318, 92, C.robin, [[0, 0.86, 1], [0.5, 0.74, 0.8], [1, 0.6, 0]]);
	puff(c, 108, -172, 100, C.belly, [[0, 1, 1], [1, 0.9, 0]]);
	shade(c, 1);
	c.restore();
	shape(c, WING, fade(c, 10, -300, -160, -90, C.back, dark ? [[0, 0.5], [0.5, 0.26], [1, 0.14]] : [[0, 0.56], [1, 0.26]])); shape(f, WING, way(2.16, 0.5));
	pick = memory(c);
	over(c, f);
}
// Single feathers: [x, y, long, wide, angle, color, thick, bend]
function plumage() {
	begin(bx, by, S);
	down(BODY, 900, 7.5);
	const d = dark ? 0 : 0.1;
	// Thick light where the lamp meets the breast
	for (let i = 0; i < 70; i++) { const y = -lerp(372, 168, rnd()), x = 168 - abs(y + 262) * 0.22 - rnd() ** 2 * 60, l = y > -218; lay(x - 8, y, 20 + rnd() * 16, 6, lie(x, y)[0] + near(0.3), tone(l ? C.belly : C.robin, l ? 0.96 : 0.82 + near(0.14)), 1.4, near(0.6)); }
	// The wing: long quills first, each dark with a pale edge, then rows of coverts over them
	for (let i = 8; i >= 0; i--) {
		const u = i / 8, x0 = lerp(-12, -88, u), y0 = lerp(-236, -262, u), x1 = lerp(-60, -186, sqrt(u)), y1 = lerp(-150, -66, sqrt(u)), a = atan2(y1 - y0, x1 - x0), l = hypot(x1 - x0, y1 - y0), m = [(x0 + x1) / 2, (y0 + y1) / 2];
		lay(m[0], m[1], l * 1.1, 17, a, tone(C.back, 0.1 + d + near(0.04)), 0.6, 0.25);
		lay(m[0] + 5, m[1] + 5, l, 4, a, tone(C.back, (dark ? 0.62 : 0.8) - u * 0.24), 0.9, 0.25);
	}
	for (let r = 0; r < 5; r++) for (let i = 0; i < 9 - r; i++) {
		const u = i / (8 - r), x = lerp(10, -92, u) - (4 - r) * 9 * (1 - u), y = lerp(-232, -266, u) - r * 21 + near(3);
		if (!pick(x - 12, y - 8)) continue;
		lay(x, y, 36 - r * 3, 15 - r, 2.1 + near(0.12) + u * 0.06, tone(C.back, 0.24 + d + r * 0.05 - u * 0.12 + near(0.05)), 0.7, 0.3);
		lay(x + 1, y + 7, 25 - r * 2, 4.4, 2.02 + near(0.1), tone(C.back, (r ? 0.54 : 0.7) + d - u * 0.3 + near(0.08)), 0.9, 0.3);
	}
	// Flank feathers lie over the wing's lower edge
	for (let i = 0; i < 60; i++) { const u = rnd(), x = lerp(6, -100, u) + near(7), y = lerp(-224, -122, u) + near(9), k = pick(x + 26, y + 14), m = 1 + near(0.1); if (k) lay(x, y, 27, 8, 2.35 + near(0.35), k.map((c) => c * m), 0.6, near(0.6)); }
	return list;
}
function face(c, f) {
	at(c, f);
	flow(f, -60, -520, 180, -290);
	c.save(); shape(c, SKULL, ink(C.back, 0.56)); within(c, SKULL);
	edged(c, bend(pts('165,-462 120,-458 84,-446 58,-408 44,-366 34,-290 210,-280 200,-440')));
	puff(c, 118, -378, 78, C.robin, [[0, 0.85, 1], [0.5, 0.72, 0.8], [1, 0.6, 0]]);
	puff(c, 76, -486, 50, C.back, [[0, 0.86, 0.8], [1, 0.6, 0]]);
	shade(c, 0);
	c.restore();
	pick = memory(c);
	over(c, f);
}
function look() {
	begin(bx, by, S);
	down(SKULL, 620, 5.4, (x, y) => hypot(x - 104, y + 420) < 22);
	// The eye: large, dark, with a fine pale ring and one light
	for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; lay(104 + cos(a) * 16, -420 + sin(a) * 15, 9, 2.8, a + 1.57, tone(C.robin, 0.42 + 0.34 * max(0, sin(a + 2))), 0.7, 0.9); }
	for (const [a, l, w] of [[0, 30, 22], [1.57, 30, 22], [0.8, 29, 22], [2.35, 29, 22]]) lay(104, -420, l, w, a, tone(C.ebon, 0), 0.5);
	// The loose feathers at the neck keep their place in the robin's own measure
	ruff = [];
	for (let i = 0; i < 110; i++) { const [x, y] = SEAM[i % 32], u = x + near(9), v = y - 8 + near(15), k = pick(u, v - 6) || pick(u, v - 20), m = 1 + near(0.1); if (k) ruff.push([u, v, (22 + rnd() * 12) * S, 8 * S, lie(u, v)[0] + near(0.3), k.map((c) => min(252, c * m)), 0.5 + 0.5 * smooth(0, 150, x), near(0.6), 0.5 - (v - y) / 60]); }
	lay(110, -427, 10, 8, 0.4, [255, 250, 232], 1.3);
	return list;
}
function tail() {
	begin(bx, by, S);
	for (let i = 0; i < 7; i++) {
		const u = i / 6, a = 2.5 + (u - 0.5) * 0.17, x = -170 + u * 14, y = -112 + (u - 0.5) * 20;
		lay(x, y, 200, 17, a, tone(C.back, (dark ? 0.08 : 0.2) + near(0.05)), 0.7, 0.1);
		lay(x + 2, y + 5, 190, 4, a, tone(C.back, (dark ? 0.3 : 0.5) + u * 0.25), 0.9, 0.1);
	}
	return list;
}

// The inkwell and the sprig of berries, measured from the inkwell's foot
function* things(c, f) {
	for (const x of [c, f]) { x.save(); x.translate(ix, IB); x.scale(K, K); }
	const pot = bend(pts('-64,2 -78,-30 -70,-66 -34,-88 -28,-108 28,-108 34,-88 70,-66 78,-30 64,2 0,10'));
	shape(c, pot, fade(c, -80, 0, 80, 0, C.clay, dark ? [[0, 0.05], [0.4, 0.26], [0.72, 0.62], [0.9, 0.5], [1, 0.3]] : [[0, 0.16], [0.45, 0.4], [0.75, 0.7], [1, 0.45]])); shape(f, pot, around(f, 0, -40, 0, 0.8));
	shape(c, pot, fade(c, 0, -60, 0, 10, C.ebon, [[0, 0, 0], [1, 0, 0.6]]));
	blob(c, 0, -110, 40, 11, 0, ink(C.clay, 0.7)); blob(f, 0, -110, 40, 11, 0, way(0, 1)); blob(c, 0, -110, 28, 6, 0, ink(C.ebon, 0));
	yield;
	for (const [x, y, r] of kin) { blob(c, x, y, r, r, 0, ink(C.berry, 0.3)); puff(c, x, y, r, C.berry, [[0, 0.72, 1], [0.45, 0.48, 1], [1, 0.06, 0.95]], 0.35, -0.4); blob(f, x, y, r, r, 0, around(f, x, y, 0, 0.3)); }
	over(c, f);
}
function sprig() {
	begin(ix, IB, K);
	for (const [x, y, r] of kin) { lay(x + r * 0.36, y - r * 0.42, r * 0.62, r * 0.4, 0.5, tone(C.berry, 1), 1.3); lay(x - r * 0.5, y + r * 0.55, 5, 4, 0.6, tone(C.ebon, 0), 0.5); }
	// A light on the glaze
	for (let i = 0; i < 7; i++) lay(46 + i * 2.4, -66 + i * 5, 22, 7, 0.95 + i * 0.1, i < 4 ? tone(C.belly, 0.95 - i * 0.12) : tone(C.clay, 0.8), 1.2, -0.4);
	return list;
}
function twig() {
	begin(ix, IB, K);
	for (let i = 0; i < 16; i++) lay(-140 - i * 26, 22 - 15 * sin(i / 5), 42, 7 - i * 0.2, -0.1 + cos(i / 5) * 0.12 + near(0.05), tone(C.table, dark ? 0.36 : 0.2), 0.9);
	// Leaves of a rowan: pairs along their own stalks, each from two halves
	for (const [x, y, a, n] of [[-190, 18, -2.5, 6], [-330, 8, -2.75, 7], [-420, 12, -3.35, 7], [-240, 24, 2.85, 4]]) for (let i = 0; i < n; i++) {
		const u = x + cos(a) * i * 31, v = y + sin(a) * i * 31 + i * i * 0.9;
		lay(u, v, 34, 3.5, a, tone(C.green, 0.3), 0.7);
		for (const e of i == n - 1 ? [0] : [-1, 1]) { const b = a + e * 1.05, l = 76 - abs(i - n / 2) * 6, m = u + cos(b) * l * 0.55, w = v + sin(b) * l * 0.5; lay(m - 2, w + 3, l, 23, b, tone(C.green, (e > 0 ? 0.25 : 0.4) + near(0.1)), 0.7, 0.15); lay(m + 2, w - 3, l * 0.9, 13, b, tone(C.green, (e > 0 ? 0.5 : 0.8) + near(0.14)), 1, 0.2); lay(m, w, l * 0.8, 1.8, b, tone(C.green, 1), 0.8, 0.15); }
	}
	return list;
}

// The quill, from its point upward
function quill() {
	begin(ix + 6 * K, IB - 104 * K, K);
	const P = (t) => [lerp(0, 150, t) + 46 * sin(t * 3.1) - 70 * t * t * t, -lerp(0, 610, t)];
	for (let i = 0; i < 300; i++) {
		const t = lerp(0.24, 1, i / 300), [x, y] = P(t), [u, v] = P(t + 0.01), a = atan2(v - y, u - x), e = i % 2 ? 1 : -1, l = (e > 0 ? 56 : 98) * smooth(0.2, 0.36, t) * (1 - 0.62 * smooth(0.6, 1, t)) * (0.9 + near(0.14)), b = a + e * lerp(0.75, 0.3, t * t);
		if (abs(t - 0.52) < 0.012 && e < 0) continue;
		lay(x + cos(b) * l * 0.48, y + sin(b) * l * 0.48, l * 1.1, 6, b, tone(C.quill, (e > 0 ? 0.76 : 0.36) + 0.12 * sin(t * 40) + near(0.14) - (1 - t) * 0.12), 0.9, -e * 0.5);
	}
	for (let i = 0; i < 30; i++) { const t = i / 30, [x, y] = P(t), [u, v] = P(t + 0.01), a = atan2(v - y, u - x); lay(x, y, 66, 7.5 - t * 5, a, tone(C.quill, 0.3), 0.8); lay(x + 2, y, 62, 3.4 - t * 1.6, a, tone(C.quill, 0.95), 1); }
	return list;
}

// How the robin holds itself: heights, turns and what comes next
const pose = { x: 0, from: 0, to: 0, hop: 9, rest: 12, turn: 0, goal: 0, look: 2, flat: 1, side: 1, eye: 3, tail: 0, beak: 0, fluff: 0, wide: 1 };
const notes = [];
let drop = 0, burst = 0;
function robin(o) {
	const p = pose, dt = o.dt, T = o.T, k = (v, to, r) => v + (to - v) * min(1, dt * r), calm = o.state === 'idle' && o.since > 5;
	// It looks around in small quick turns
	if ((p.look -= dt * LIVELY * (1 + o.think)) < 0) {
		p.look = 1.4 + rnd() * 3.6; p.side = -p.side;
		p.goal = o.think > 0.4 ? p.side * 0.5 : near(0.16); p.flat = o.think > 0.4 ? 0.84 : 1 - rnd() * 0.07;
		p.tail = 1;
	}
	const s = o.write, song = s * (0.55 + 0.45 * sin(T * 1.1)) , trill = smooth(0.2, 0.5, song) * (0.55 + 0.45 * sin(T * 13) * sin(T * 2.3));
	p.turn = k(p.turn, lerp(p.goal, -0.3 - 0.08 * song, s), 11);
	p.wide = k(p.wide, p.flat, 11);
	p.beak = k(p.beak, trill * 0.72, 22);
	p.tail = k(p.tail, 0, 5);
	p.fluff = k(p.fluff, o.since > 0.3 && o.since < 4.5 && calm === false && o.state === 'idle' ? 1 : 0, 3.2);
	// A hop, with bent legs before and after
	if (HOP_EVERY > 0 && !o.reduced && (p.rest -= dt * (1 + o.think * 9)) < 0 && s < 0.1 && p.fluff < 0.1) { p.rest = HOP_EVERY * (0.6 + rnd() * 0.8); p.hop = 0; p.from = p.x; p.to = p.x > 0 ? -34 : 30; p.tail = 1; }
	p.hop += dt;
	const h = clamp((p.hop - 0.16) / 0.26, 0, 1), up = sin(h * PI) * 36, sink = 13 * (smooth(0, 0.14, p.hop) * (1 - smooth(0.16, 0.24, p.hop)) + smooth(0.38, 0.46, p.hop) * (1 - smooth(0.5, 0.8, p.hop)));
	p.x = lerp(p.from, p.to, h);
	const shiver = p.fluff * sin(T * 34) * 0.024 * (1 - smooth(1.2, 2.2, o.since)), br = sin(T * 2.1) * (1 + s * 0.4) * BREATH, tilt = -0.07 * s + 0.05 * o.think * p.goal * 3 + shiver - 0.05 * sin(h * PI) + 0.004 * br;
	// Where things are now: the body turns about the hip, the head about the neck
	const X = bx + p.x * S, Y = by - up * S, hip = [bx - 4 * S, by - 120 * S], hx = X - 4 * S, hy = Y + (sink - 93 + br * 0.9) * S;
	const on = (x, y, a, c, d, px, py, q = 1) => { const u = (x - px) * S * q, v = (y - py) * S; return [c + u * cos(a) - v * sin(a), d + u * sin(a) + v * cos(a)]; };
	const neck = on(38, -343, tilt, hx, hy, -4, -120), nod = tilt + p.turn;
	const Z = o.Z;
	Z[0] = 0.011 * br + 0.1 * p.fluff; Z[1] = bx + 20 * S; Z[2] = by - 230 * S; Z[3] = p.fluff;
	Z[4] = X - 20 * S; Z[5] = by; Z[6] = (1 - up / 60) * (dark ? 0.72 : 0.45); Z[7] = S;
	const list = [], st = (x0, y0, x1, y1, w, t, h = 0.9, b = 0) => list.push([(x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.16, max(1.6, w * S), atan2(y1 - y0, x1 - x0), t, h, b]);
	o.draw('tail', { pivot: [bx - 110 * S, by - 150 * S], ...xy(on(-110, -150, tilt, hx, hy, -4, -120)), turn: tilt + p.tail * 0.3 * sin(p.tail * 9) + 0.02 * sin(T * 0.9) });
	// Thin legs: a feathered thigh, a bare shin, three toes ahead and one behind
	for (const e of [0, 1]) {
		const [jx, jy] = on(e ? 42 : -4, -124, tilt, hx, hy, -4, -120), fx = X + (e ? 60 : 10) * S, fy = Y + (e ? 5 : -4) * S, l = (fy - jy) / S, ax = lerp(fx, jx, 0.66) - (20 + max(0, 92 - l) * 0.8) * S, ay = lerp(fy, jy, 0.6), dk = tone(C.ebon, 0.62), lt = tone(C.back, 0.5 + e * 0.3);
		for (let i = -2; i < 3; i++) st(jx + i * 7 * S, jy, ax + i * 2 * S, ay, 9, tone(C.back, (dark ? 0.3 : 0.5) + e * 0.16 + i * 0.05), 0.7, 0.2);
		st(ax, ay, fx, fy, 9.5, dk); st(ax + 2.5 * S, ay, fx + 2.5 * S, fy, 3.2, lt);
		for (const [u, v] of [[46, -3], [40, 8], [24, 15], [-30, 4]]) { const x = fx + u * S, y = fy + (v + up * 0.4) * S; st(fx, fy - 2 * S, x, y, 6.5, dk, 0.9, u > 0 ? 0.5 : -0.5); st(fx + u * 0.2 * S, fy - 3 * S, lerp(fx, x, 0.8), lerp(fy, y, 0.7) - 2 * S, 2.2, lt, 0.9, u > 0 ? 0.5 : -0.5); }
	}
	o.dabs(list, 1); list.length = 0;
	o.draw('body', { pivot: hip, x: hx, y: hy, turn: tilt, kind: 1 });
	// The beak, under the feathers of the face
	const H = (x, y) => on(x + (x - 20) * Z[0], y + (y + 230) * Z[0], nod, ...neck, 34, -362, p.wide), B = (x0, y0, x1, y1, a, w, t, h, b) => { const q = (x, y) => { const u = x - 140, v = y + 403; return H(140 + u * cos(a) - v * sin(a), -403 + u * sin(a) + v * cos(a)); }; st(...q(x0, y0), ...q(x1, y1), w, t, h, b); };
	const g = p.beak, D = (t) => tone(C.ebon, t);
	if (g > 0.05) B(138, -405, 172, -402, g * 0.25, 7 + g * 13, tone(C.robin, 0.2), 0.3);
	B(134, -399, 194, -395, g * 0.95, 11, D(0.75), 0.9, -0.2); B(144, -396, 188, -394, g * 0.95, 3.6, tone(C.back, 0.6), 0.9);
	B(132, -410, 208, -398, -g * 0.5, 16, D(0.5), 0.9, 0.35); B(146, -416, 200, -406, -g * 0.5, 4.6, tone(C.belly, dark ? 0.6 : 0.7), 1.2, 0.35);
	o.dabs(list, 1); list.length = 0;
	o.draw('face', { pivot: [bx + 34 * S, by - 362 * S], x: neck[0], y: neck[1], turn: nod, flat: p.wide, kind: 1 });
	o.dabs(ruff.map(([x, y, l, w, a, t, h, b, q]) => { const [u, v] = H(x - 4, y - 19), [m, n] = on(x, y, tilt, hx, hy, -4, -120); return [lerp(m, u, q), lerp(n, v, q), l, w, a + tilt + p.turn * q, t, h, b]; }), 1);
	// A blink
	if (BLINK_EVERY > 0 && (p.eye -= dt) < 0) { const shut = p.eye > -0.16; if (!shut) p.eye = rnd() < 0.2 ? 0.2 : BLINK_EVERY * (0.5 + rnd()); for (let i = -2; i < 3; i++) { const w = 15 - i * i * 1.8; st(...H(104 - w, -420 + i * 6), ...H(104 + w, -420 + i * 6), 9, tone(C.robin, 0.56 - i * 0.05), 0.8, -0.5); } }
	o.dabs(list, 1);
	sing(o, H(216, -400), trill);
}
const xy = ([x, y]) => ({ x, y });
// The song: painted leaves, and now and then a note, rise from the beak and curl back over the robin
function sing(o, [x, y], trill) {
	const add = (a, v) => notes.push({ x, y, a, v: v + rnd() * 70, c: -0.3 - rnd() * 0.2, t: 0, l: 6.5 + rnd() * 2.5, k: rnd() < 0.25, q: rnd(), w: rnd() * 6 });
	if (o.write > 0.3 && !o.reduced && trill > 0.1 && (drop -= o.dt * SONG) < 0 && notes.length < 40) { drop = 0.13 + rnd() * 0.16; add(-0.75 + near(0.55), 60); }
	// At the end a last bunch of leaves flies up all around
	if (burst) for (x = bx - 20 * S, y = by - 330 * S, drop = 18, burst = 0; drop > 0; drop--) add(-0.1 - drop * 0.17, 90);
	const list = [];
	for (let i = notes.length; i--;) {
		const n = notes[i], u = (n.t += o.dt) / n.l;
		if (u > 1) { notes.splice(i, 1); continue; }
		n.a += n.c * o.dt * (1 + 0.6 * sin(n.t * 1.7 + n.w)); n.x += cos(n.a) * n.v * K * o.dt; n.y += sin(n.a) * n.v * K * o.dt;
		const s = S * smooth(0, 0.1, u) * (1 - smooth(0.7, 1, u)) * (1.6 + n.q * 0.8), h = tone(C.wall, dark ? 0.4 : 0.8), t = (v) => tone(C.leaf, v).map((c, j) => lerp(c, h[j], smooth(0.6, 1, u) * 0.7)), a = n.a + 0.7 * sin(n.t * 1.6 + n.w), d = (x, y, l, w, b, c, e = 0) => list.push([n.x + x * s, n.y + y * s, max(1, l * s), max(1, w * s), b, c, 1, e]);
		if (s < 0.05) continue;
		if (n.k) { const r = 0.14 * sin(n.t * 2); d(0, 0, 19, 13, -0.35, t(0.85)); d(8, -20, 42, 3.4, -1.5 + r, t(0.7)); d(15, -36, 22, 6, 0.8 + r, t(0.9), 0.7); }
		else { d(0, 0, 38, 11, a, t(0.2 + n.q * 0.3), 0.9); d(0, 0, 38, 11, a, t(0.65 + n.q * 0.35), -0.9); d(-cos(a) * 20, -sin(a) * 20, 14, 2.4, a + 0.3, t(0.2)); }
	}
	o.dabs(list);
}

oil({
	picture(d, w, k) {
		C = d ? LAMPLIGHT : MORNING; W = w; K = k; dark = d; S = 1.16 * K; phone = k < 0.43; TT = phone ? 292 : 1072; IB = phone ? 1020 : BASE;
		sx = 400 * K; bx = sx - 26 * K; by = BASE + (TOP - 12) * K; ix = W - 330 * K;
		// The berries hang together at the end of the sprig
		kin = [];
		for (let i = 0; i < 400 && kin.length < 21; i++) { const a = rnd() * TAU, d = sqrt(rnd()), x = -158 + cos(a) * d * 76, y = -12 + sin(a) * d * 46, r = 14 + rnd() * 4; if (!kin.some((q) => hypot(q[0] - x, q[1] - y) < 21)) kin.push([x, y + 10, r]); }
		kin.push([-262, 46, 16]); kin.sort((a, b) => a[1] - b[1]);
		const z = max(0.55, K), box = (x, y, w, h) => ({ x: bx + x * S, y: by + y * S, w: w * S, h: h * S }), fine = [[30 * z, 8 * z, 3, 0.6, 0.15, 0.16, { mask: 1 }], [20 * z, 4.6 * z, 4, 0.9, 0.22, 0.22], [13 * z, 3.4 * z, 3, 1, 0.25, 0.2, { fine: 1 }]];
		return {
			ground: d ? '5a3a1c' : 'c2a77c',
			light: { angle: PI - 0.55, relief: d ? 1 : 0.62, reach: d ? 235 : 350, bare: d ? 1 : 0.6 },
			sheets: [
				{ name: 'room', solid: true, coats: [{ paint: room, passes: [[150, 42, 3, 0.22, 0.5, 0.1], [80, 20, 2.4, 0.3, 0.6, 0.1], [44, 9, 1.2, 0.3, 0.7, 0.11]] }, { paint: table, passes: [[120, 14, 4, 0.5, 0.03, 0.14, { mask: 1 }], [70, 8, 2.4, 0.9, 0.05, 0.2, { mask: 1, light: d ? [0.2, 0.5] : [0.6, 0.9] }], [40, 4, 1, 0.8, 0.05, 0.24, { mask: 1 }]] }] },
				{ name: 'things', x: ix - 720 * K, y: IB - 260 * K, w: 840 * K, h: 260 * K + 134, coats: [{ dabs: twig }, { detail: 1, paint: things, passes: [[24 * z, 8 * z, 4, 0.5, 0.2, 0.14, { mask: 1 }], [14 * z, 4 * z, 4, 0.9, 0.2, 0.16]] }, { dabs: sprig }] },
				{ name: 'quill', sprite: true, x: ix - 130 * K, y: IB - 790 * K, w: 400 * K, h: 720 * K, coats: [{ dabs: quill }] },
				{ name: 'books', x: sx - 340 * K, y: BASE - 330 * K, w: 700 * K, h: 370 * K, coats: [{ detail: 1, paint: books, passes: [[46 * z, 13 * z, 3, 0.6, 0.1, 0.16, { mask: 1 }], [26 * z, 6 * z, 3, 1, 0.14, 0.24], [16 * z, 4 * z, 3, 1.1, 0.1, 0.18, { fine: 1 }]] }, { dabs: bindings }] },
				{ name: 'tail', sprite: true, ...box(-330, -240, 300, 260), coats: [{ dabs: tail }] },
				{ name: 'body', sprite: true, ...box(-240, -510, 470, 460), coats: [{ detail: 1, paint: body, passes: fine }, { dabs: plumage }] },
				{ name: 'face', sprite: true, ...box(-90, -550, 300, 290), coats: [{ detail: 1, paint: face, passes: fine }, { dabs: look }] }
			]
		};
	},
	// Z[0]: how far the feathers swell, around Z[1], Z[2]. Z[3]: fluffed up. Z[4] to Z[7]: the robin's shadow. Z[8]: the lamp
	move: `if(k!=1.)return vec2(0);vec2 d=p-Z[0].yz;return d*Z[0].x*(1.+Z[0].w*.5*(ns(p*.05)-.5));`,
	tint: `if(k==2.){vec2 d=(p-Z[1].xy)/Z[1].w/vec2(110.,13.);d.x+=.4*d.y;c*=1.-Z[1].z*smoothstep(1.2,.2,length(d));}
return c*(1.+Z[2].x*(.4+dot(c,vec3(.5))));`,
	change(o, state, ended) { if (ended === 'done') burst = 1; },
	frame(o) {
		const T = o.T;
		const flame = (sin(T * 2.3) * sin(T * 5.1 + 1) + 0.5 * sin(T * 11) * sin(T * 1.7)) * 0.045;
		o.Z[8] = (dark ? flame * FLICKER : 0.02 * sin(T * 0.2)) + o.think * (dark ? 0.22 : 0.1) * sin(T * 1.9) + pose.fluff * (dark ? 0.15 : 0.06);
		// In a narrow window both groups are smaller, and the robin moves out from under the sidebar
		const z = phone ? 0.5 : clamp((o.room + 85) / 625 / K, 0.6, 1), e = sx - 315 * K, right = [(ix + 60 * K) * (1 - z), IB * (1 - z), z];
		o.at = [0, 0, 1];
		o.draw('room');
		if (!phone) o.at = right;
		o.draw('quill', { kind: phone ? 0 : 3, pivot: [ix + 6 * K, IB - 104 * K], x: ix + 6 * K, y: IB - 104 * K, turn: 0.012 * sin(T * 0.7) + 0.02 * o.write * sin(T * 1.9) });
		o.draw('things');
		o.at = [(phone ? W - 131 : max(e, o.left + 10)) - e * z, (phone ? 302 : BASE) - BASE * z, z];
		o.draw('books', { kind: 2 });
		robin(o);
	}
});
