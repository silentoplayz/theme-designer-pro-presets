/**
 * Title: Stone Farmhouse (WebGL)
 * Description: An oil painting of a stone farmhouse in lavender. Smoke rises while the AI thinks, light and shade cross the field while it writes, and doves come home at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED = 1; // speed (0-3)
const WIND = 1; // wind in the lavender (0-2)
const SMOKE = 1; // smoke from the chimney (0-2)
const CLOUD_SHADE = 1; // light that crosses the field (0-2)
const SPARKS = 26; // fireflies, butterflies (0-60)
const LAMP = 1; // the lamp at the door (0-2)
const DOVES = 15; // doves that come home (0-30)
const RELIEF = 1; // how thick the paint is (0-2)
const CANVAS_WEAVE = 1; // canvas that shows (0-2)
const TEXT_CALM = 0.9; // calm behind the text, with Calm Chat on (0-1)
const MAX_FPS = 30; // pictures a second (10-60)
const RENDER_SCALE = 1; // sharpness (0.5-1)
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
const TAU = PI * 2;
let HI = 1300;  // the picture is 1300 units high, and o.W units wide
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
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,0,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,M,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw+R.xy)*M.z+M.xy;gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=O.y*c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(110.,60.,Y.y-p.y));k*=1.-min(1.,h.z)*.9;
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { at: [0, 0, 1], hero: 0, W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16) };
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more }, l = q.light || [0.4, 0.75];
		use(u);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, q.light ? 1 : 0, q.fine || 0, turn);
		put('Y', o.w2, HI, l[0], l[1]);
		put('X', s.px, q.mask || 0, 0, 0);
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
					calm.drawImage(kit[0], s.x / W * 96, s.y / HI * 48, s.w / W * 96, s.h / HI * 48);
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
			{ gl.deleteTexture(s.c); gl.deleteTexture(s.g); s.c = s.g = null; }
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
		o.w2 = W;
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
		use(u);
		bind(0, s.a); bind(1, s.b);
		put('R', s.x, s.y, s.w, s.h);
		put('M', ...o.at, 0);
		put('O', 0, o.hero, 1, kind);
		put('Y', o.W, HI, 0, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list) => { const [a, b, z] = o.at; if (list.length) dabs({ x: -a / z, y: -b / z, w: o.W / z, h: HI / z, px: canvas.width / o.W * z }, list); };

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
		const S = h / HI, c = column, half = textHalf() / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, goal = [cx, cx - lo - half < 130 ? cx - lo : half - 60, hi - cx < 900 ? hi - cx : min(half - 150, hi - cx - 420)];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		if (!all) all = pair(canvas.width, canvas.height);
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		use(u);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		put('X', canvas.width, canvas.height, pic.dark ? 1.9 : 0, 0);
		put('K', band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		put('U', m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		put('V', ...((pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55])));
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
				if (pic && !o.reduced) { if (d.state === 'idle' && o.state !== 'idle' && d.ended === 'done') o.since = 0; if (d.state !== o.state && theme.change) theme.change(o, d.state, d.ended); }
				o.state = d.state;
},
})[d.type]?.();
	};
}
/* ══════════ end of OIL ══════════ */


// The paints, each from deep to pale: sky, cloud, hill, lav, leaf, stone, gray, rust, roof, earth, blue, glow, rose, dove
const NIGHT = [
	'070b1e 0c1534 15254e 25406e 47698f 8fa8b6 efe6c6', '121c3e 1f2f58 384d80 6580a6 a5b8c6 eef0da', '0d1836 162748 23395e 3a5678',
	'0c0a22 1b1746 352c74 5a4da2 8f80cc ccc4ee', '04080f 07131b 0e222a 1c3a3c 3c6058 7c9e8e', '14142e 282b50 4a5078 7c87a4 b4bdc2 eceada', '10142c 20284c 3c4a70 66789a 9cb0bc', '1c1430 3c2a4c 68506a 9c8490 ccb8ac',
	'100d22 282042 48395c 706884 9c9eb2 dcdad0', '0c0e22 1a1d3a 343a5a 646c84 a4aaa8', '08142a 143050 2c5a80 6a9cb8', '4a1c16 9c4218 e6842a ffc25e fff2bc', '2a1034 642656 a8547e e4a8b8', '4a5684 98a6c4 e6eaec ffffff'
];
const NOON = [
	'3a80c2 5a9bd0 82b5da a9cde0 cbe0e2 e6eadc f7efd6', '8c98c2 aeb2d2 d0cadb ecdccf fbefd8 fffaea', '6c86b4 8ba2c4 a8bccf c4d2d6',
	'2c1c5c 4b3692 7055bc 967cd6 bea8e8 e8daf4', '10241e 203e26 3c5e2c 6a873c a4b45a e2dc9a', '5c4868 8a7484 ba9c84 dcbd8c f2dca8 fff4d0', '545272 7c7a92 a8a29e ccc4ac e8dfc4', '5e4454 8a5c50 b27c5a d8a876 f2d4a2',
	'5a2634 8c3c30 ba5c38 db874c f0b276 fddcaa', '6c5470 a08078 ccaa84 e6cb9c f8e8c0', '1e4674 3674a4 6ca4c4 b6d6dc', '1e1220 48281e 7c5030 b8864c', '86285c c44a7a ea8aa0 fccfc8', '8c98bc c4cade f4f2ee ffffff'
];

let phone, Z, A, SKYS, CLOUDS, HILLS, LAVS, LEAFS, STONES, GRAYS, RUSTS, ROOFS, EARTHS, BLUES, GLOWS, ROSES, PLUMES, W, HZ, dark, sunx, suny, c, f, bits = [], marks = [], stack, lamp, run = 0, pass = 0, puffs = 0, wind = 0, glow = 1;
const birds = [];
// The eye is at the height of HZ, a step to the left of the right edge. x right, h above the yard, z away
const P = (x, h, z) => { const s = 2000 / (2000 + z); return [W - 150 + x * s, HZ + (150 - h) * s]; };
// On the front of the house: u from its near corner to the left, h up, q into the house
const G = (u, h, q = 0) => P(-80 - 0.866 * u + 0.5 * q, h, 0.5 * u + 0.866 * q);
const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
// Paints go on color (c) and form (f) at once
const set = (u, v) => { c = u; f = v; };
const both = (p, fill, a, th) => { shape(c, p, fill); shape(f, p, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
const across = (x0, x1, l, t) => fade(c, x0, 0, x1, 0, l, t.map((v, i) => [i / (t.length - 1), v]));
const clip = (p, go) => { for (const q of [c, f]) { q.save(); shape(q, p, '#0000'); q.clip(); } go(); c.restore(); f.restore(); };
// Single strokes: marks go on at once, bits when the coat below them is done
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0, l = marks) => l.push([x, y, max(2, a), max(1.7, b), q, tone(p, t), th, bend]);
const bit = (p, t, x, y, a, b, q, th, bend) => hit(p, t, x, y, a, b, q, th, bend, bits);
const take = () => { const l = marks; marks = []; return l; };
const gone = () => { const l = bits; bits = []; return l; };

// A heap of leaves, lit from the left. Cypresses stand upright
function leaves(x, y, rx, ry, t, much, tall = 0, l = LEAFS) {
	many(9, (i) => { const a = i * 0.7, v = tall ? i / 4 - 1 : sin(a) * 0.3, u = tall ? 0 : cos(a) * 0.3; spot(x + u * rx, y + v * 0.78 * ry, rx * (tall ? 0.72 - abs(v - 0.3) * 0.42 : 0.24 + rnd() * 0.1), ry * (tall ? 0.3 : 0.25), 0, ink(l, 0.1 + rnd() * 0.06), tall ? 1.57 : 0.8, 0.4); });
	// Lighter and darker patches first, so that no dark one shows between the leaves
	if (!tall) many(much, () => { const a = rnd() * TAU, d = sqrt(rnd()) * 0.7, v = sin(a) * d, u = cos(a) * d; spot(x + u * rx, y + v * ry, rx * 0.15, ry * 0.11, near(1), ink(l, clamp(0.25 - u * 0.5 - v * 0.6, 0.06, 0.8) * t * 0.7 + rnd() * 0.14), rnd() * 3, 0.5); });
	for (let i = 0; i < much * 8; i++) {
		const rim = i % 4 < 1, a = rnd() * TAU, d = rim ? 0.72 + rnd() * 0.3 : rnd() ** 0.5 * 0.85, v = sin(a) * d, u = cos(a) * d * (tall ? min(1, 0.85 + v * 0.5) : 1), q = clamp((-u * 0.85 - v * (tall ? 0.15 : 1) + 0.45) * 0.55, 0, 1), z = (5 + rnd() * 9) * min(0.85, 0.45 + min(rx, ry) / 150);
		bit(l, t * q * (1 - rim * 0.2) * (0.5 + 0.9 * noise(x / 9 + u * 5, v * 5)) + 0.06 + rnd() ** 2 * 0.36, x + u * rx, y + v * ry, z * (1.5 + rim * 0.4), z * 0.6, tall ? 1.57 + near(0.4) : rim ? a + near(1.1) : rnd() * 3, 0.3 + q * 0.5, near(0.9));
	}
}
// Flowers in small clusters with a light and a shaded side
function bloom(x, y, rx, ry, n) {
	many(n, () => { const a = rnd() * TAU, d = sqrt(rnd()), u = cos(a) * d, v = sin(a) * d; many(6, () => { const q = rnd() * TAU, r = rnd() * 5; bit(ROSES, clamp(0.5 - u * 0.2 - v * 0.2 - cos(q) * 0.2 - sin(q) * 0.2, 0.1, 1), x + u * rx + cos(q) * r, y + v * ry + sin(q) * r, 7, 5, q + 1.57, 1, near(0.8)); }); });
}

// A cloud that towers up: round heads one before the other, each lit from the upper left
function tower(x, y, w, h, n) {
	many(9, (i) => puff(c, x + near(0.35) * w * (1 - i / 11) + w * i / 60, y - h * i / 9, w * (0.42 - i * 0.03), CLOUDS, [[0, dark ? 0.4 : 0.6, 1], [0.6, dark ? 0.34 : 0.5, 0.9], [1, 0.4, 0]]));
	for (let i = 0; i < n; i++) {
		const v = (1 - i / n) ** 0.8 * (0.8 + rnd() * 0.18), e = near(1), u = e * (1 - v * 0.7), r = (0.1 + rnd() ** 2 * 0.14) * w * (1.1 - v * 0.3), X = x + u * w + v * w * 0.15, Y = y - v * h * (1 - e * e * 0.35), L = (dark ? 0.3 : 0.62) + v * (dark ? 0.5 : 0.3) - u * 0.12;
		puff(c, X, Y, r, CLOUDS, [[0, L + 0.12, 1], [0.5, L, 1], [0.8, L - 0.26, 0.95], [1, L - 0.42, 0]], -0.45, -0.5);
		blob(f, X, Y, r, r, 0, way(-0.5 + near(0.9), 0.9));
		many(7, () => { const a = rnd() * TAU, q = r * (0.2 + rnd() * 0.25), t = L - sin(a + 0.6) * 0.1; puff(c, X + cos(a) * r * 0.85, Y + sin(a) * r * 0.8, q, CLOUDS, [[0, t + 0.06, 0.9], [0.6, t, 0.8], [1, t - 0.2, 0]], -0.4, -0.4); });
		if (v > 0.55) many(5, () => { const a = -2.3 + near(1.3), d = 0.5 + rnd() * 0.4; bit(CLOUDS, L + 0.06 + near(0.06), X + cos(a) * d * r, Y + sin(a) * d * r, r * (0.4 + rnd() * 0.5), r * (0.16 + rnd() * 0.14), a + 1.57 + near(0.3), 0.9, 0.9); });
	}
}
function* sky() {
	const T = (q) => dark ? 0.05 + q ** 1.6 * 0.62 : 0.05 + q * 0.8;
	c.fillStyle = fade(c, 0, 0, W * 0.04, HZ, SKYS, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	many(150, () => { const x = rnd() * W, y = rnd(), r = 50 + rnd() * 150, t = T(max(0, y + near(0.14))); puff(c, x, y * HZ, r, SKYS, [[0, t, 0.3], [1, t, 0]]); blob(f, x, y * HZ, r, r * 0.4, near(0.6), way(near(0.9), 0.25 + rnd() * 0.4)); });
	yield;
	// The moon, with its light in the haze
	if (dark) { for (const r of [620, 400, 230, 130]) puff(c, sunx, suny, r, SKYS, [[0, 0.95, 0.34], [0.4, 0.75, 0.2], [1, 0.5, 0]]); blob(c, sunx, suny, 62, 62, 0, ink(SKYS, 1)); }
	tower(W * (dark ? 0.1 : 0.07), HZ - 20, 300 * A, (dark ? 330 : 380) * A, 40); yield;
	tower(W * (dark ? 0.33 : 0.26), HZ - 20, (dark ? 300 : 360) * A, (dark ? 370 : 690) * A, dark ? 60 : 96); yield;
	c.fillStyle = fade(c, 0, HZ - 260, 0, HZ, SKYS, [[0, 0.6, 0], [1, dark ? 0.62 : 0.86, 0.75]]); c.fillRect(0, HZ - 260, W, 300);
	// Hills behind hills
	for (const [h, n, t] of [[150, 3, 1], [96, 7, 0.6], [46, 12, 0.2]]) {
		const p = [[-20, HZ + 40]];
		for (let x = -20; x <= W + 40; x += 14) p.push([x, HZ - h * (0.45 + 0.9 * noise(x / W * n + h, h)) - 5 * noise(x / 15, h)]);
		both([...p, [W + 40, HZ + 40]], fade(c, 0, HZ - h * 1.2, 0, HZ, HILLS, [[0, t], [1, t + 0.25]]), 0.2, 0.5);
	}
}
const moon = () => {
	if (!dark) return;
	many(150, () => { const a = rnd() * TAU, d = sqrt(rnd()), x = cos(a) * d, y = sin(a) * d, n = noise(x * 1.9 + 7, y * 1.9 + 3); hit(SKYS, 1 - 0.1 * smooth(0.42, 0.66, n) - max(0, x + y * 0.5) * 0.07 + near(0.03), sunx + x * 57, suny + y * 57, 13 + rnd() * 14, 9, n * 7 + near(0.5), 0.8, near(0.8)); });
	many(60, () => { const a = rnd() * TAU, x = rnd() * W, y = HZ * (0.04 + rnd() * 0.56); hit(SKYS, 0.72 + rnd() * 0.28, x, y, 5 + rnd() * 3, 4, a, 1); });
};

// The big tree behind the house. The doves live there
function* forest() {
	// Cypresses stand over the field
	for (const [x, h, w] of [[-74, 330, 34], [62, 300, 32], [0, 470, 44]]) { leaves(W * 0.17 + x * A, HZ + (26 - h / 2) * A, w * A, h / 2 * A, 0.85, 90, 1); yield; }
	const at = (x, y) => [W - x * Z, HZ - y * Z], [X, Y] = at(205, 520);
	both([at(60, -150), at(50, 330), at(140, 520), at(90, 530), at(14, 350), at(8, -150)], across(W - 60 * Z, W - 5, RUSTS, [0.42, 0.1]), 1.5, 0.8);
	many(60, () => bit(RUSTS, rnd() * 0.4, ...at(36 + near(24), 350 - rnd() * 480), 30 * Z, 7 * Z, 1.57 + near(0.2), 0.8, near(0.4)));
	for (let i = 0; i < 44; i++) { const a = i * 2.4, d = sqrt((i + 0.5) / 44), r = (54 + rnd() * 44) * Z; leaves(X + cos(a) * d * 275 * Z, Y + (sin(a) * d * 205 - 20) * Z, r * 1.25, r * 0.85, 0.84, 42); if (i % 4 > 2) yield; }
}

// The lane to the door, its middle and half its width
const lane = (y) => { const t = clamp(((y - HZ) / Z - 140) / 310, 0, 4); return [W - (388 + 430 * t ** 1.25 - 40 * sin(t * 3.1)) * Z, (40 + 190 * t) * Z]; };
function* ground() {
	both([[0, HZ], [W, HZ], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HI, LEAFS, dark ? [[0, 0.5], [0.2, 0.36], [1, 0.12]] : [[0, 0.74], [0.3, 0.66], [1, 0.42]]), 0, 0.5);
	many(1500, (i) => { const t = (i / 1500) ** 1.4, y = HZ + 3 + t * (HI - HZ), x = rnd() * W, g = noise(x / 90, y / 30); spot(x, y, 10 + t * 46, 2 + t * 9, near(0.2), ink(g > 0.52 ? EARTHS : LEAFS, (dark ? 0.44 : 0.7) - t * 0.24 + near(0.16), 0.6), near(0.5), 0.4 + rnd() * 0.5); });
	yield;
	// Hedges and far trees along the edge of the field
	many(90, (i) => { const x = i / 90 * W + near(30), r = 6 + rnd() ** 2 * 24; leaves(x, HZ + 4 - r * 0.4, r * 1.6, r, 0.7, 12); });
	// The lane: two ruts, grass between them, stones
	const a = [], b = [];
	for (let y = HZ + 135 * Z; y < HI + 20; y += 15) { const [x, w] = lane(y); a.push([x - w + near(9), y]); b.unshift([x + w + near(9), y]); }
	both([...a, ...b], fade(c, 0, HZ + 135 * Z, 0, HI, EARTHS, dark ? [[0, 0.72], [1, 0.42]] : [[0, 0.9], [1, 0.7]]), 1.9, 0.9);
	many(1100, () => {
		const y = HZ + 142 * Z + rnd() * (HI - HZ), [x, w] = lane(y), e = near(1), t = min(1, (y - HZ - 140 * Z) / 310), mid = smooth(0.34, 0.1, abs(e)) * t, sh = smooth(0.5, 0.62, noise(x / 70 + e * 2, y / 26)) * 0.28;
		if (rnd() < mid) return bit(LEAFS, (dark ? 0.5 : 0.7) - sh + near(0.16), x + e * w, y - 4, 10 + t * 18, 3 + t * 2, -1.57 + near(0.6), 0.8, near(0.8));
		bit(EARTHS, (dark ? 0.66 : 0.86) - sh * (dark ? 1 : 1.7) - abs(abs(e) - 0.5) * 0.14 + near(0.1), x + e * w, y, (16 + rnd() * 30) * (0.5 + t), (4 + rnd() * 4) * (0.6 + t), atan2(15, lane(y + 15)[0] - x) + near(0.4), 0.7, near(0.5));
	});
	many(80, () => { const y = HZ + (150 + rnd() * 300) * Z, [x, w] = lane(y), t = (y - HZ) / 450, s = 4 + t * 9 * rnd(), e = near(1.05); bit(STONES, dark ? 0.52 : 0.9, x + e * w, y, s * 1.7, s, near(0.4), 1); });
	// The grass of the yard
	many(1500, () => { const y = HZ + 135 * Z + rnd() ** 0.8 * (HI - HZ - 135 * Z), x = W - rnd() * 800 * Z, t = min(1, (y - HZ - 100) / 300), [m, w] = lane(y); if (x > m - w - 20 && x < m + w * 0.96) return; bit(rnd() < 0.2 ? EARTHS : LEAFS, (dark ? 0.5 : 0.66) + near(0.14) - 0.22 * smooth(0.45, 0.6, noise(x / 80, y / 30)), x, y, 10 + t * 20, 2.4 + t * 2.4, -1.57 + near(0.7), 0.8, near(0.9)); });
}

/* ── The house ── */
// Light on the front (0) and on the gable (1). Under the eaves (top) lies a shadow
let top;
const lit = (h, side) => side ? 0.24 + 0.12 * smooth(150, 0, h) : (dark ? 0.66 : 0.84) - 0.3 * smooth(-30, -6, h - top);
// One cut stone, its shadow below it. M puts (u, h) on the picture
function block(M, u0, u1, h0, h1, e = 0, t = lit(h0, e) + 0.1 + near(0.07), l = STONES) {
	const p = [M(u0, h0), M(u1, h0), M(u1, h1), M(u0, h1)], s = hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), v = h1 - h0 > s, q = v ? 1.57 : e ? 0.3 : -0.15;
	both(p.map(([x, y]) => [x + 1.5, y + 2.5]), ink(STONES, 0.12), 0, 0.3); both(p, ink(l, t), q, 1);
	hit(l, t + 0.08, ...M((u0 + u1) / 2, lerp(h0, h1, 0.6)), v ? h1 - h0 : s * 0.75, min(h1 - h0, 14) * 0.45, q, e ? 0.5 : 1);
}
// A wall of field stones: no two alike, with mortar between them. free says where there is wall
function* masonry(M, u0, u1, h1, free, side, k = 1) {
	const a = M(u0 + 1, 50), b = M(u0 + 20, 50), dir = atan2(b[1] - a[1], b[0] - a[0]);
	for (let h = -12, n = 0; h < h1; n++) {
		const H = (12 + rnd() * 15) * k;
		for (let u = u0 - rnd() * 20; u < u1;) {
			const w = (15 + rnd() ** 1.6 * 42) * k, x = u + w / 2, y = h + H / 2 + 9 * (noise(u / 70, n) - 0.5), tilt = near(0.16), r = rnd(), l = r < 0.62 ? STONES : r < 0.88 ? GRAYS : RUSTS, E = lit(y, side), t = E + near(0.13) - (r > 0.94 ? 0.16 : 0), p = [], a = w / 2 - 1.6, b = H / 2 - 0.6;
			u += w;
			if (!free(x, y) || x > u1 || x < u0) continue;
			many(8, (i) => { const q = i * 0.785 + 0.4 + near(0.2), m = 1.3 + near(0.14), dx = clamp(cos(q) * m, -1, 1) * a, dy = clamp(sin(q) * m, -1, 1) * b * (0.9 + rnd() * 0.25); p.push(M(x + dx - dy * tilt, y + dy + dx * tilt)); });
			// Its shadow in the joint, then the stone, then its lit upper edge
			both(p.map(([x, y]) => [x + 2, y + 2.4]), ink(STONES, side ? 0 : 0.16), dir, 0.2);
			both(p, ink(l, t), dir + near(0.5), 0.5 + E * 0.5);
			const s = abs(M(x + a, y)[0] - M(x - a, y)[0]);
			many(s > 22 ? 3 : 2, () => { const v = near(0.6); hit(l, t + v * 0.1 + near(0.07), ...M(x + near(0.3) * w, y + v * b), s * (0.45 + rnd() * 0.3), min(H * 0.36, 8), dir - tilt + near(0.3), 0.5 + E * 0.5, near(0.4)); });
			if (!side || r < 0.4) hit(side ? RUSTS : l, t + 0.16, ...M(x + w * 0.05, y + b * 0.6), s * 0.6, 3, dir - tilt, 1);
		}
		h += H;
		if (n % 4 === 3) yield;
	}
}
// A deep opening in cut stones: we look past its edge at the jamb on the left, and up or down at its head and sill
function hole(u, h, w, H, arch, go) {
	for (const s of [-1, 1]) for (let j = 0, y = h; y < h + H - 2; j++) { const b = min(h + H - y, 20 + rnd() * 12); block(G, u + s * w, u + s * (w + (j % 2 ? 11 : 20)), y, y + b - 1.5); y += b; }
	const arc = (i, r, q) => G(u + cos(i / 9 * PI) * (w + r), h + H + sin(i / 9 * PI) * (w * 0.62 + r), q);
	if (arch) many(9, (i) => both([arc(i, 0), arc(i + 0.9, 0), arc(i + 0.9, 20), arc(i, 20)], ink(STONES, lit(h, 0) + near(0.1) + 0.08), (i + 0.5) / 9 * PI + 1.57, 1));
	else block(G, u - w - 16, u + w + 16, h + H, h + H + 20);
	if (h > 20) block(G, u - w - 10, u + w + 10, h - 9, h - 1);
	const ring = (q) => { const p = [G(u - w, h, q), G(u + w, h, q)]; if (arch) many(10, (i) => p.push(arc(i, 0, q))); else p.push(G(u + w, h + H, q), G(u - w, h + H, q)); return p; };
	clip(ring(0), () => {
		both(ring(0), ink(STONES, dark ? 0.16 : 0.26), 1.57, 0.5);
		both([G(u + w, h), G(u + w, h + H + 30), G(u + w, h + H + 30, 24), G(u + w, h, 24)], ink(STONES, dark ? 0.3 : 0.4), 1.57, 0.7);
		both([G(u + w, h), G(u - w, h), G(u - w, h, 24), G(u + w, h, 24)], ink(STONES, dark ? 0.5 : 0.8), 0, 0.8);
		clip(ring(24), () => go(ring(24)));
	});
}
// A window with its bars and a pair of open shutters. on: a lamp behind it
function pane(u, h, w, H, on) {
	hole(u, h, w, H, 0, (p) => {
		both(p, fade(c, ...p[1], ...p[3], on ? GLOWS : BLUES, on ? [[0, 0.5], [0.45, 0.72], [1, 0.56]] : [[0, 0.3], [0.45, 0], [1, 0.1]]), 1.2, 0.6);
	});
	for (const [a, b] of [[0, 0.5], [-0.92, 0.5], [0.92, 0.5], [0, 0.34], [0, 0.68], [0, 0.98]]) { const s = b === 0.5; hit(on ? GLOWS : BLUES, on ? 0.12 : dark ? 0.55 : 0.8, ...G(u + a * w, h + b * H, 23), s ? H : w * 1.7, 3.6, s ? 1.57 : -0.16, 0.9); }
	for (const s of [-1, 1]) {
		const a = u + s * (w + 3), b = a + s * w, m = (a + b) / 2, t = lit(h + H / 2, 0) - 0.12;
		both([G(a + 4, h - 7), G(b + 4, h - 7), G(b + 4, h + H - 3), G(a + 4, h + H - 3)], ink(STONES, 0.12, 0.7), 1.57, 0.2);
		both([G(a, h - 3, -4), G(b, h - 3, -4), G(b, h + H + 3, -4), G(a, h + H + 3, -4)], ink(BLUES, t), 1.57, 0.8);
		many(5, (i) => { hit(BLUES, t + 0.06 + near(0.16), ...G(lerp(a, b, (i + 0.5) / 5), h + H / 2, -4), H * 0.96, 5, 1.57 + near(0.02), 0.9); if (i) hit(BLUES, 0.05, ...G(lerp(a, b, i / 5), h + H / 2, -4), H * 0.9, 1.8, 1.57, 0.4); });
		for (const v of [0.2, 0.8]) hit(BLUES, t + 0.2, ...G(m, h + H * v, -6), w * 0.85, 4.5, -0.17, 1);
	}
}
// The roof: rows of round tiles that run down to the eaves, worn, patched, a little sunk in the middle
function tiles(u0, u1, H, d, rise) {
	const R = (p, q) => G(p, H - 12 + (rise + 12) * q - 11 * sin((p - u0) / (u1 - u0) * PI) * (0.4 + q) + 3 * noise(p / 30, 3), lerp(-20, d / 2, q)), edge = [];
	for (let i = 0; i <= 20; i++) edge.push(R(lerp(u0, u1, i / 20), 0)); for (let i = 20; i >= 0; i--) edge.push(R(lerp(u0, u1, i / 20), 1));
	// Two rows of tile ends carry the eaves
	for (let p = u0 + 4; p < u1; p += 15) for (const [h, q, t] of [[H - 30, -5, 0.3], [H - 18, -12, 0.46]]) { const [x, y] = G(p + (q < -9 ? 7 : 0), h, q); hit(ROOFS, 0.05, x, y + 4, 12, 7, 0, 0.5); hit(ROOFS, dark ? t : t + 0.14, x, y - 1, 13, 5, 0, 1, -1); }
	both(edge, across(edge[20][0], edge[0][0], ROOFS, dark ? [0.34, 0.5] : [0.46, 0.6]), 1.1, 0.8);
	const n = round((u1 - u0) / 16), m = round(rise / 21);
	for (let j = m; j--;) for (let i = 0; i <= n; i++) {
		const p = lerp(u0, u1, (i + near(0.12)) / n), q = (j + 0.5) / m, a = R(p, q - 0.55 / m), b = R(p, min(1, q + 0.55 / m)), an = atan2(b[1] - a[1], b[0] - a[0]), l = hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, r = rnd(), t = (dark ? 0.56 : 0.64) + near(0.13) - (r < 0.08 ? 0.24 : 0) - 0.16 * smooth(0.5, 0.6, noise(p / 70, q * 2 + 5)), L = r > 0.86 ? STONES : r > 0.74 ? RUSTS : ROOFS;
		bit(ROOFS, 0.08, x + 7, y, l * 1.1, 5, an, 0.3);
		bit(L, t, x, y, l * 1.15, 11, an, 1); bit(L, t + 0.2, x - 3, y, l * 0.9, 3.6, an, 1);
		bit(ROOFS, 0.05, a[0] + 1, a[1] + 1.5, 10, 2.6, 0.1, 0.4, -0.6);
		if (!j) { bit(L, t + 0.12, a[0], a[1], 11, 7, 0, 1, -0.8); bit(ROOFS, 0, a[0], a[1] + 4, 7, 4, 0, 0.3); }
	}
	// Ridge tiles
	for (let p = u0; p < u1; p += 21) { const a = R(p + 10, 1.01); bit(ROOFS, 0.1, a[0], a[1] + 5, 22, 5, -0.14, 0.4); bit(ROOFS, 0.7 + near(0.14), ...a, 25, 11, -0.14, 1, -0.3); }
}
const DOOR = 196;
function* house() {
	// The low wing: a barn door, wood for the winter
	top = 205;
	both([G(425, -4), G(770, -4), G(770, 200), G(425, 200)], ink(STONES, dark ? 0.42 : 0.66), 1.5, 0.5);
	yield* masonry(G, 425, 770, 196, (u, h) => hypot((u - 640) / 62, max(0, h - 95) / 46) > 1 || h > 145, 0);
	hole(640, 0, 46, 92, 1, (p) => both(p, ink(RUSTS, 0.04), 1.57, 0.4));
	tiles(418, 782, 205, 300, 130);
	// Split logs, stacked
	many(64, (i) => { const r = i >> 3, [x, y] = G(456 + (i % 8) * 15 + (r % 2) * 7, 8 + r * 12.5, -22), t = lit(60, 0) + near(0.14); spot(x, y, 8, 7, 0, ink(RUSTS), 0, 0); bit(RUSTS, t, x - 1, y - 1, 12, 9, near(1), 1, 0.5); bit(STONES, t + 0.1, x - 2, y - 2, 6, 4, near(1), 1); });
	marks.push(...gone()); marks = marks.filter((q) => q[0] < G(434, 0)[0]); yield;
	// The gable, in the shade
	top = 400;
	const D = (q, h) => G(0, h, q), slope = (q) => 400 + 190 * (1 - abs(q - 200) / 200);
	both([D(0, -4), D(400, -4), D(400, 400), D(200, 590), D(0, 400)], fade(c, 0, HZ - 400, 0, HZ + 150, STONES, dark ? [[0, 0.16], [1, 0.34]] : [[0, 0.24], [1, 0.42]]), 1.5, 0.4);
	yield* masonry(D, 4, 400, 580, (q, h) => h < slope(q) - 12 && (abs(q - 190) > 42 || abs(h - 290) > 52), 1);
	const gw = [D(160, 250), D(220, 250), D(220, 330), D(160, 330)]; both(gw, ink(STONES, dark ? 0.3 : 0.5), 1.5, 0.6); both([D(168, 256), D(214, 256), D(214, 324), D(168, 324)], dark ? ink(GLOWS, 0.7) : ink(BLUES, 0.05), 1.5, 0.6);
	// The front
	both([G(0, -4), G(430, -4), G(430, 400), G(0, 400)], ink(STONES, dark ? 0.5 : 0.72), 1.5, 0.5);
	const open = [[84, 62, 27, 92, 0], [334, 62, 27, 92, 0], [84, 262, 24, 78, 0], [DOOR, 262, 24, 78, 1], [334, 262, 24, 78, 0]];
	yield* masonry(G, 0, 430, 388, (u, h) => open.every(([a, b, w, H]) => abs(u - a) > w + 14 || h < b - 12 || h > b + H + 16) && (abs(u - DOOR) > 54 || h > 190), 0);
	// Big stones at the corner hold the two walls together
	for (let h = -8, i = 0; h < 380; i++) { const H = 22 + rnd() * 12, a = i % 2 ? 44 : 26; block(G, 0, a, h, h + H - 2); block(D, 0, 70 - a, h, h + H - 2, 1); h += H; }
	yield;
	for (const q of open) pane(...q.slice(0, 4), dark && q[4] || dark && q[0] < 90 && q[1] < 90);
	// The door stands open. Behind it a warm room
	hole(DOOR, 0, 38, 138, 1, (p) => {
		both(p, fade(c, ...G(DOOR, 190, 24), ...G(DOOR, 0, 24), GLOWS, dark ? [[0, 0.3], [0.3, 0.62], [0.6, 0.44], [0.8, 0.3], [0.84, 0.5], [1, 0.72]] : [[0, 0.08], [0.6, 0.3], [0.86, 0.5], [1, 1]]), 1.57, 0.7);
	});
	both([G(DOOR + 42, 2, -7), G(DOOR + 78, 2, -7), G(DOOR + 76, 138, -7), G(DOOR + 58, 158, -7), G(DOOR + 42, 162, -7)], ink(BLUES, 0.1), 1.57, 0.8);
	many(5, (i) => { const u = DOOR + 46 + i * 7.3, t = lit(80, 0) - 0.1; hit(BLUES, t + near(0.1), ...G(u, 80 - i * i * 0.6, -8), 152 - i * i * 1.3, 6.4, 1.57, 0.9); if (i < 2) hit(BLUES, t + 0.16, ...G(DOOR + 60, 36 + i * 84, -9), 32, 6, -0.17, 1); });
	hit(GLOWS, dark ? 1 : 0.7, ...G(DOOR + 22, 126, 60), 34, 30, 0);
	// Its step
	both([G(DOOR - 54, 9, -30), G(DOOR + 54, 9, -30), G(DOOR + 54, 9, 4), G(DOOR - 54, 9, 4)], ink(dark ? GLOWS : STONES, dark ? 0.72 : 1), 0, 1); 
	yield;
	// The chimney stands on the gable, heavy and crooked
	top = 999;
	const K = (u, h, q) => G(u + 10, h, 150 + q); stack = K(30, 742, 40);
	for (const [M, e] of [[(u, h) => K(u, h + 520, 0), 0], [(q, h) => K(0, h + 520, q), 1]]) { const w = e ? 90 : 64; both([M(0, -10), M(w, -10), M(w, 200), M(0, 200)], ink(STONES, e ? 0.24 : dark ? 0.5 : 0.7), 1.5, 0.5); yield* masonry(M, 0, w, 196, () => 1, e, 0.8); }
	for (const [h, o, l, t] of [[716, 7, STONES, 0.9], [728, 2, ROOFS, 0.3], [738, 9, ROOFS, 0.7]]) { block((u, h) => K(u, h, -o), -o, 64 + o, h, h + 12, 0, t, l); block((q, h) => K(-o, h, q), -o, 90 + o, h, h + 12, 1, t * 0.4, l); }
	yield;
	tiles(-16, 436, 400, 400, 190);
	// The edge of the roof over the gable
	many(34, (i) => { const q = i / 33, a = q * 440 - 20, h = 590 - abs(a - 200) * 0.95, [x, y] = G(-16, h, a); bit(ROOFS, 0.06, x + 1, y + 8, 18, 7, a < 200 ? -1.2 : 0.95, 0.4); bit(ROOFS, (a < 200 ? 0.66 : 0.3) + near(0.1), x, y, 17, 10, a < 200 ? -1.2 : 0.95, 1, -0.3); });
	marks.push(...gone());
}
// Who lives here: roses over the door, pots, a bench, a lantern
function home() {
	// Ivy on the gable
	many(13, (i) => leaves(...G(0, 20 + i * 24, 340 - i * 8 + near(50)), 26 - i, 24 - i, dark ? 0.4 : 0.6, 7));
	// A climbing rose
	for (let i = 0; i < 34; i++) { const t = i / 33, u = DOOR + 92 - 160 * smooth(0.5, 1, t) + near(9), h = 400 * smooth(0, 0.62, t) * 0.56 + near(12), [x, y] = G(u, h, -8); leaves(x, y, 13 + rnd() * 9, 12 + rnd() * 7, 0.9, 7); if (i > 8) bloom(x, y, 17, 14, 3); }
	// Plants along the foot of the wall
	for (const [u, r] of [[26, 20], [292, 17], [334, 24], [376, 20], [408, 26], [700, 24], [740, 34], [780, 40]]) { const [x, y] = G(u, r * 0.7, -18); leaves(x, y, r * 1.5, r, 0.85, 14); if (r < 25) bloom(x, y - r * 0.3, r, r * 0.6, 6); }
	many(260, (i) => bit(LEAFS, (dark ? 0.4 : 0.62) + near(0.16), ...(i % 3 ? G((DOOR + 56 + rnd() * 670) % 780, 2, -8) : G(0, 2, rnd() * 410)), 10 + rnd() * 12, 3, -1.57 + near(0.7), 0.8, near(0.8)));
	marks.push(...gone());
	// Pots beside the step
	for (const [u, k] of [[138, 1], [252, 1.1]]) { const [x, y] = G(u, 0, -34); many(5, (i) => hit(ROOFS, (dark ? 0.6 : 0.8) - i * 0.14, x - 9 * k + i * 4.6 * k, y - 13 * k, 28 * k, 6 * k, 1.57 + (i - 2) * -0.07)); hit(ROOFS, dark ? 0.7 : 0.85, x, y - 27 * k, 32 * k, 6, 0, 1); leaves(x, y - 42 * k, 19 * k, 16 * k, 1, 10); bloom(x, y - 47 * k, 17 * k, 12 * k, 7); }
	marks.push(...gone());
	// The lantern on its iron arm
	const [x, y] = lamp; hit(BLUES, 0, x, y, 24, 15, 1.57); hit(GLOWS, dark ? 0.9 : 0.8, x, y + 1, 17, 9, 1.57); hit(BLUES, 0.1, x, y - 12, 16, 5, 0);
}

/* ── The lavender ── */
// One bush: a dark foot, then stalks that fan out, each with its flower, lit from the left
function bush(x, y, r) {
	const s = min(1.5, r / 60 + 0.1), n = min(150, 16 + r * 1.1);
	bit(LEAFS, 0.08, x + r * 0.2, y, r * 1.8, r * 0.3, 0, 0.3, -0.5);
	many(4, (i) => bit(LAVS, 0.12 + i * 0.04, x + (i - 1.5) * r * 0.42, y - r * 0.3, r * 1.05, r * 0.6, 1.57 + (i - 1.5) * 0.36, 0.3));
	many(n * 0.4, () => { const a = near(1.35), d = 0.3 + rnd() * 0.35; bit(LEAFS, (dark ? 0.3 : 0.45) - a * 0.16 + near(0.14), x + sin(a) * r * d * 1.3, y - cos(a) * r * d, r * 0.5, 2 + s * 1.6, a - 1.57, 0.5, near(0.5)); });
	many(n, (i) => { const a = near(1.42), d = lerp(0.62, 1.06, rnd() ** 0.7) * (i % 7 ? 1 : 1.12), h = clamp(d * cos(a), 0, 1), t = 0.16 + h * 0.46 - sin(a) * 0.24 + near(0.13); bit(LAVS, clamp(t + (dark ? -0.04 : 0.06), 0.05, 1), x + sin(a) * r * d * 1.12, y - h * r * 0.95 - r * 0.06, r * (0.16 + rnd() * 0.14) + 3, 2.4 + s * (2.2 + rnd() * 2.6), a * 0.8 - 1.57 + near(0.2), 0.95, near(0.5)); });
}
function* field() {
	const vx = W * 0.44;
	// Far away only stripes
	for (let Y = 9; Y < 44; Y += 3.4) for (let k = -70; k < 70; k++) { const x = vx + k * 0.85 * Y, y = HZ + Y; if (x < -20 || x > W - 780 * Z - Y * 2) continue; bit(LAVS, 0.22, x + Y * 0.3, y + 1, Y * 0.9, 5, 0, 0.5); bit(LAVS, (dark ? 0.38 : 0.6) - near(0.1), x, y, Y * 0.7 + 3, 5, near(0.15), 0.9); }
	yield;
	for (let Y = 44; HZ + Y < HI + 110; Y += min(Y / 8, 46)) {
		const s = phone ? min(Y, 300) : Y;
		for (let k = -28; k < 20; k++) {
			const x = vx + k * 0.85 * s + near(s * 0.04), y = HZ + Y + near(Y * 0.02), [m, w] = lane(y);
			if (x < -Y * 0.4 || x > W + 60 || x > (Y < 150 * Z ? W - 830 * Z - Y * 0.6 : m - w - s * 0.34) && (Y < 640 || x < m + w + s * 0.34)) continue;
			bush(x, y, s * 0.33);
		}
		yield;
	}
	// More of it beside the lane
	for (const [x, y, r] of [[306, 1030, 26], [250, 1046, 30], [340, 1062, 33], [180, 1070, 36], [90, 1060, 34], [20, 1066, 36], [318, 1112, 46], [392, 1176, 60]]) bush(W - x * Z, HZ + (y - 850) * Z, r * Z);
}
// A dry stone wall runs along the lane, with a cat on it
const wy = (e) => HZ + lerp(286, 412, e);
function* fence() {
	const X = (e) => W - 300 + e * 350, M = (u, h) => { const e = u / 400; return [X(e), wy(e) + 90 * (0.8 + e) - h * (0.8 + e * 0.75)]; };
	both([M(0, -30), M(0, 86), M(200, 90), M(400, 90), M(400, -60)], ink(STONES, dark ? 0.16 : 0.3), 0.3, 0.4);
	top = 999;
	yield* masonry(M, 0, 400, 78, () => true, 0, 1.25);
	many(11, (i) => { const u = i * 37 + 16, a = M(u - 19, 78), b = M(u + 18, 80), t = (dark ? 0.64 : 0.9) + near(0.1), an = atan2(b[1] - a[1], b[0] - a[0]); both([a, b, M(u + 17, 99 + near(4)), M(u - 17, 97 + near(4))], ink(STONES, t), an, 1); hit(STONES, t + 0.08, ...M(u, 92), 38, 11, an + near(0.1), 1); });
}
function cat() {
	const at = (p) => p.split(' ').map((q) => { const [a, b] = q.split(','); return [W - 178 + a * 1.35, wy(0.35) + 6 + b * 1.35]; });
	both(at('-18,0 -13,-14 -12,-32 -16,-43 -21,-50 -16,-61 -14,-75 -6,-66 2,-66 9,-75 11,-58 10,-46 20,-32 25,-14 22,0'), ink(LEAFS, 0), 1.5, 0.6);
	for (const [x, y] of at('-12,-8 -11,-16 -10,-25 -11,-34 -17,-52 -14,-58 -13,-66')) hit(GRAYS, dark ? 0.7 : 0.55, x, y, 24, 3, 1.5 + near(0.2), 0.8);
}
const ROUGH = [[50, 15, 3, 0.6, 0.3, 0.2, { mask: 1 }], [26, 8, 2.6, 0.9, 0.3, 0.26]];
oil({
	picture(d, w) {
		[SKYS, CLOUDS, HILLS, LAVS, LEAFS, STONES, GRAYS, RUSTS, ROOFS, EARTHS, BLUES, GLOWS, ROSES, PLUMES] = d ? NIGHT : NOON; W = w; dark = d; phone = HI > 2e3;
		// The house is smaller in a narrow window, and on a phone it stands beside the title
		Z = phone ? 0.58 : lerp(0.76, 1, smooth(2350, 2540, W)); A = phone ? 0.5 : 1;
		HZ = phone ? 455 : HI - 450; sunx = W * 0.25; suny = HZ - (phone ? 250 : 600);
		lamp = G(DOOR - 60, 196, -22);
		return {
			ground: d ? '2c2440' : 'c4ad86',
			light: { angle: d ? 0.5 : 0.7, relief: d ? 0.95 : 0.6, reach: d ? 520 : 600 },
			sheets: [
				{ name: 'sky', solid: true, h: HZ + 160, coats: [{ detail: 0.5, paint: sky, passes: [[150, 40, 3, 0.4, 0.4, 0.1], [84, 20, 2.6, 0.6, 0.4, 0.1], [40, 9, 2.4, 1, 0.3, 0.1], [34, 8, 2.5, 1.2, 0.3, 0.08, { light: d ? [0.3, 0.6] : [0.78, 0.94] }]] }, { dabs: moon }, { detail: 0.5, paint: forest, passes: ROUGH }] },
				{ name: 'land', y: HZ - 40, h: HI - HZ + 40, coats: [{ detail: 0.5, paint: ground, passes: ROUGH }] },
				{ name: 'house', x: W - 830, y: HZ - 600, w: 830, h: 810, coats: [{ paint: house, passes: [[20, 7, 3, 0.5, 0.15, 0.12, { mask: 1 }], [12, 4.5, 3, 0.8, 0.3, 0.16], [9, 3, 3, 0.9, 0.1, 0.12, { fine: 1 }]] }, { dabs: home }] },
				{ name: 'field', y: HZ - 10, h: HI - HZ + 10, coats: [{ detail: 0.1, paint: field }] },
				{ name: 'fence', x: W - 320, y: HZ + 190, w: 320, h: 400, coats: [{ paint: fence, passes: [[20, 7, 3, 0.5, 0.2, 0.12, { mask: 1 }], [12, 4, 3, 0.9, 0.3, 0.16]] }, { paint: cat, passes: [[12, 4, 4, 0.7, 0.2, 0.3, { mask: 1 }]] }] }
			]
		};
	},
	// Z[0]: chimney x, y, how much it smokes, time. Z[1]: 1 in Dark, run and strength of the shade, wind. Z[2]: lamp x, y, its light, wind's run. Z[3].x: the horizon
	// Kinds: 1 sky and tree, 2 land and house, 3 lavender
	move: `if(k!=3.)return vec2(0);float u=clamp((p.y-Z[3].x)/450.,0.,1.);return Z[1].w*u*vec2(7.*sin(p.x*.006+p.y*.01-Z[2].w)+3.*sin(p.x*.02-Z[2].w*1.7),0);`,
	tint: `float D=Z[1].x,l=dot(c,vec3(.3,.6,.1)),s=Z[3].z;
if(k<4.)p=vec2(Z[3].w,Z[3].x)+(p-vec2(Z[3].w,Z[3].x))/s;
if(k==4.&&p.x<Z[3].y){vec2 q=p+vec2(p.y*.5,0)+9.*vec2(sin(Z[2].w*.7),cos(Z[2].w*.5));float s=smoothstep(.49,.59,ns(q/72.)*.5+ns(q/25.)*.34+ns(q/11.)*.16+clamp((Z[3].y-p.x-250.)/1500.,-.1,.06));c*=1.-s*mix(vec3(.5,.43,.25),vec3(.52,.46,.34),D)*(1.-exp(-length(p-Z[2].xy-vec2(20.,60.))/130.)*D);}
if(k>1.){float s=ns(vec2(p.x*.0021-Z[1].y,(p.y-Z[3].x)*.006+p.x*.0006))*.8+ns(vec2(p.x*.008-Z[1].y*2.,p.y*.012))*.2,w=Z[1].z*(k==4.?.5:1.),g=smoothstep(.4,.58,s)*w;
c*=mix(1.+w*.14-g*vec3(.72,.62,.42),1.+(smoothstep(.45,.62,s)*vec3(.75,.85,.95)-.22)*w,D);
float r=length((p-Z[2].xy)*vec2(1.,p.y>Z[2].y?.7:1.));c+=vec3(1.,.5,.16)*(c+.06)*(1.-l)*Z[2].z*(exp(-r/50.)*1.1+exp(-r/170.)*.4+(k==2.?exp(-length((p-Z[2].xy-vec2(20.,238.))*vec2(1.,1.9))/75.):0.));}
if(k==1.){float h=(Z[0].y-p.y)/640.;if(h>0.&&h<1.){
float x=p.x-Z[0].x+h*190.*h-40.*h*sin(h*7.-Z[0].w*.9)-70.*(ns(vec2(h*5.-Z[0].w*.55,3.))-.5)*sqrt(h),w=(11.+84.*h)*(.7+Z[0].z*.5);
float n=ns(vec2(x/(16.+h*50.),h*13.-Z[0].w*1.3))*.65+ns(vec2(x/(7.+h*20.)+9.,h*30.-Z[0].w*2.2))*.35;
c=mix(c,mix(vec3(1.,.98,.94)-vec3(.34,.3,.2)*smoothstep(-w,w,x),vec3(.72,.78,.86)-vec3(.46,.44,.36)*smoothstep(-w*.7,w*.7,x),D),min(.92,1.4*exp(-x*x/w/w*1.4)*smoothstep(.05,.46,n+.22*(1.-h))*smoothstep(0.,.03,h)*pow(1.-h,.7)*Z[0].z));}}
return c;`,
	change(o, state, ended) { if (ended === 'done') fly(); },
	frame(o) {
		// The next picture may be half painted: its strokes wait
		const dt = o.dt, own = take(), paints = [LEAFS, GLOWS, PLUMES, dark], R = smooth(0, 2, o.since) * (1 - smooth(7, 13, o.since));
		[LEAFS, GLOWS, PLUMES, dark] = [4, 11, 13].map((i) => (o.dark ? NIGHT : NOON)[i]).concat(o.dark);
		run += dt * (0.014 + o.write * 0.09); wind += dt * (0.9 + o.write * 1.1);
		pass = CLOUD_SHADE * (0.3 + o.write * 0.7);
		puffs += ((0.3 + o.think * 1.7 + o.write * 0.3) * SMOKE - puffs) * min(1, dt * 0.8);
		glow = LAMP * (1 + 0.07 * sin(o.T * 3.1) * sin(o.T * 1.3) + o.think * (0.8 + sin(o.T * 2)) + R * 0.9) * (dark ? 1.3 : 0.2);
		o.Z.set([...stack, puffs, o.T, +dark, run, pass, WIND * (0.7 + o.write), ...lamp, glow, wind, HZ, W - 232, Z, W]);
		o.draw('sky', 1);
		doves(o);
		o.draw('land', 2);
		const at = (y) => [W * (1 - Z), y * (1 - Z), Z];
		o.at = at(HZ); o.hero = 1;
		o.draw('house', 4);
		o.at = [0, 0, 1]; o.hero = 0;
		o.draw('field', 3);
		sparks(o);
		o.at = at(phone ? HZ : HI);
		o.draw('fence', 5);
		const q = sin(o.T * 0.8) * 0.3 + (o.think + R) * 0.4 * sin(o.T * 2.3), x = W - 150, y = wy(0.35) - 4;
		for (const [a, b, l, r] of [[2, 4, 34, 0.4], [18, 16, 28, 1 + q * 0.3], [25 - q * 6, 34, 30, 1.45 + q * 0.8]]) hit(LEAFS, 0, x + a, y + b, l, 8, r, 0.7, 0.3);
		o.dabs(take());
		o.at = [0, 0, 1];
		marks = own; [LEAFS, GLOWS, PLUMES, dark] = paints;
	}
});
// Fireflies over the lavender, by day butterflies
function sparks(o) {
	const n = SPARKS * (o.reduced ? 0 : 0.2 + 0.8 * o.write);
	for (let i = 0; i < n; i++) {
		const e = hash(i, 1), r = hash(i, 2), t = o.T * (0.12 + e * 0.1) + i * 9, v = min(1, n - i), s = 0.5 + r, x = (i % 4 ? e * W * 0.33 : W - e * 480) + sin(t * 2 + i) * 90 + sin(t * 5) * 20, y = HZ + 60 + r * 300 - 70 * v + sin(t * 3.1) * 46 * s;
		if (dark) { const g = smooth(-0.3, 0.8, sin(o.T * 1.1 + i * 2.4)) * v; if (g < 0.05) continue; hit(GLOWS, 0.5, x, y, 21 * s * g, 17 * s * g, t, 0.3); hit(GLOWS, 0.75 + g * 0.25, x, y, 11 * s * g + 2, 9 * s * g + 2, t, 1); }
		else { const w = abs(sin(o.T * 8 + i)) * 0.8 + 0.2; for (const z of [-1, 1]) { hit(i % 3 ? PLUMES : GLOWS, i % 3 ? 1 - (z > 0) * 0.3 : 1, x + z * 7 * w * s, y - 4 * s, 18 * s * v, (13 * w + 2) * s, -1.57 + z * 0.8 * w, 1); } }
	}
	o.dabs(take());
}
// White doves come over the field, circle and settle in the tree. After a while they slip in among the leaves
const fly = () => { birds.length = 0; many(DOVES, (i) => birds.push({ t: -i * 0.22 - hash(i, 3), i, x: W - (205 - cos(i * 2.4) * 250 * sqrt((i + 1) / (DOVES + 1))) * Z, y: HZ - (560 - sin(i * 2.4) * 150 * sqrt((i + 1) / (DOVES + 1))) * Z })); };
function doves(o) {
	for (const b of birds) {
		b.t += o.dt;
		const q = b.t / 7, e = clamp(1 - q, 0, 1), v = 1 - smooth(20, 24, b.t);
		if (q < 0 || v <= 0) continue;
		const x = b.x - e ** 1.6 * 1100 + sin(e * 6) * 90 * e, y = b.y + e * (260 - 460 * (1 - e)) + sin(b.t * 2 + b.i) * 9 * e, w = sin(o.T * 15 + b.i * 2), s = 0.85 + hash(b.i, 7) * 0.4 + e * 0.3, go = smooth(0.02, 0.1, e), P = PLUMES;
		if (go > 0) for (const z of [-1, 1]) { const a = -1.57 + z * 0.35 - w * 1.0 * (z < 0 ? 1 : 0.8), l = 34 * s * (0.4 + 0.6 * go); hit(P, z < 0 ? 0.95 : 0.55, x + cos(a) * l * 0.5, y + sin(a) * l * 0.5, l, 13 * s, a, 1, z * 0.4); }
		const a = lerp(1.0, -0.12, go);
		hit(P, 0.8, x, y, 30 * s * v, 12 * s * v, a, 1, 0.2); hit(P, 1, x + 11 * s, y - lerp(11, 3, go) * s, 10 * s * v, 9 * s * v, 0, 1); hit(P, 0.35, x - lerp(6, 17, go) * s, y + lerp(15, 3, go) * s, 18 * s * v, 7 * s * v, a, 1);
	}
	o.dabs(take());
}
