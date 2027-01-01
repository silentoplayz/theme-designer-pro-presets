/**
 * Title: Mill on the Hill (WebGL)
 * Description: An oil painting of a windmill above ripe wheat. The wind rises while the AI thinks, swallows fly while it writes, and the cloud lights up at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const SAILS        = 1;    // how fast the sails turn (0-3)
const WIND         = 1;    // how far the wheat leans (0-2)
const RELIEF       = 1;    // how thick the paint looks (0-2)
const CANVAS_WEAVE = 1;    // how much canvas shows (0-2)
const TEXT_CALM    = 0.9;  // calm behind the text, with Calm Chat on (0-1)
const SWALLOWS     = 5;    // swallows while the AI writes (0-8)
const BIRDS_EVERY  = 50;   // seconds between birds, 0 for none (0-300)
const POPPIES      = 40;   // poppies in the wheat (0-90)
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
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = s.match(/\w{6}/g).map(rgb)), f = clamp(t, 0, 1) * (l.length - 1), i = min(max(0, l.length - 2), floor(f)); return l[i].map((v, k) => lerp(v, (l[i + 1] || l[i])[k], f - i)); };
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
uniform vec4 R,P,Q,V,Y,N,D[128];uniform ivec4 G;
out vec2 q;flat out vec3 a,b;flat out vec4 s;flat out float e,k2;
uint H;
float r(){H=H*747796405u+2891336453u;uint w=((H>>((H>>28u)+4u))^H)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec4 C4(vec2 p){vec4 c=texture(C,p/R.zw);return vec4(c.xyz/max(c.a,.01),c.a);}
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
float ed(vec2 p){vec4 c=texture(C,p/R.zw);return lu(c.xyz)+c.a*.6;}
void main(){
vec2 o=vec2(float(gl_VertexID>>1)/N.y,gl_VertexID&1),p,t;float an,ln,wd,th,bd,cv=0.,sl=1.;
gl_Position=vec4(2,2,2,1);
if(G.w<0){q=vec2(o.x,o.y*2.-1.);a=vec3(-1);e=2.;k2=1.;s=vec4(R.zw,0,100.5);gl_Position=vec4(o*2.-1.,0,1);return;}
if(G.w>0){vec4 A=D[gl_InstanceID*2],B=D[gl_InstanceID*2+1];p=A.xy-R.xy;ln=A.z;wd=A.w;an=B.x;th=B.z;bd=fract(B.w)*4.-2.;
H=uint(gl_InstanceID)*977u+uint(G.z);int k=int(B.y);a=vec3(k>>16,(k>>8)&255,k&255)/255.;b=mix(a,a*1.25+.03,r());e=2.;}
else{
int i=gl_InstanceID+G.z,n=G.x*G.y;vec2 j;e=2.;
if(V.y>0.){float f=V.x+float(i)/V.y;e=fract(f)*1.9;H=uint(i)*7919u+uint(floor(f))*104729u;r();j=vec2(r(),r());if(e>1.5)return;}
else{H=uint(i)*7919u+uint(V.w);r();int m=int(uint(i)*7919u%uint(n));j=(vec2(m%G.x,m/G.x)+vec2(r(),r())*1.3-.15)/vec2(G.xy);}
p=j*R.zw;vec2 sp=p+V.z*(vec2(r(),r())-.5);
if(V.y>0.)sp+=vec2(sin(V.x*.31+p.y*.011),cos(V.x*.23+p.x*.009))*P.w*18.;
vec4 c=C4(sp);if(c.a<.5)return;
vec4 f=texture(F,sp/R.zw);f.xyz/=max(f.a,.01);
float E=2.5+P.y*.3;vec2 g=vec2(ed(sp+vec2(E,0))-ed(sp-vec2(E,0)),ed(sp+vec2(0,E))-ed(sp-vec2(0,E)));
float m=length(g),l=lu(c.xyz),lit=smoothstep(Y.z,Y.w,l);
if(r()>mix(1.,smoothstep(.03,.2,m),Q.z)*mix(1.,lit*smoothstep(.35,.7,f.z),Q.y)*(N.z>0.?smoothstep(.5,.66,f.z):1.))return;
vec2 d2=f.xy*2.-1.,g2=vec2(g.y*g.y-g.x*g.x,-2.*g.x*g.y)/max(m*m,1e-5);
d2=mix(d2,g2,smoothstep(.06,.3,m)*.9);
an=.5*atan(d2.y,d2.x)+(r()-.5)*2.*Q.w;if(r()<.5)an+=3.1416;
ln=P.x*(.55+r()*.9);if(N.z>0.)ln*=.4+r()*1.1;wd=P.y*(.65+r()*.7);bd=(r()-.5)*1.5;
t=vec2(cos(an),sin(an));vec2 n2=vec2(-t.y,t.x);
// Shorter and narrower where it would run over an edge
float x=max(distance(C4(sp+t*ln*.45),c),distance(C4(sp-t*ln*.45),c)),y=max(distance(C4(sp+n2*wd*.5),c),distance(C4(sp-n2*wd*.5),c));
ln*=1.-.72*smoothstep(.1,.34,x);wd*=1.-.6*smoothstep(.1,.34,y);ln=max(ln,wd*1.3);
float v=P.z;vec3 w=vec3(1,.1,-1.1);
a=c.xyz*(1.+(r()-.5)*v)+w*(r()-.5)*v*.16;
b=C4(sp+(vec2(r(),r())-.5)*P.y*3.).xyz*(1.+(r()-.5)*v*1.6)+w*(r()-.5)*v*.2;
th=Q.x*f.z*(.45+.9*l);
// A soft mass: arcs along the form, thin and smooth in the shade, thick only in the light
if(N.z>0.){vec2 A=texture(F,(sp+t*ln*.4)/R.zw).xy*2.-1.,B=texture(F,(sp-t*ln*.4)/R.zw).xy*2.-1.;cv=clamp(.6*atan(A.y*B.x-A.x*B.y,dot(A,B)),-1.2,1.2);bd*=.3;th*=lit*lit;sl=mix(N.z,1.,lit);}}
t=vec2(cos(an),sin(an));
q=vec2(o.x,(o.y*2.-1.)*1.35);float ux=o.x-.5,z=cv*ux;vec2 n1=vec2(-t.y,t.x);p+=t*ux*ln+n1*cv*ln*.5*(ux*ux-.08)+(n1*cos(z)-t*sin(z))*q.y*wd*.5;k2=sl;
s=vec4(ln,wd,th,r()+bd*4.);s.w=floor(bd*50.+100.)+r()*.99;
gl_Position=vec4(p/R.zw*2.-1.,0,1);}`;
const STROKE_F = `#version 300 es
precision highp float;precision highp int;
in vec2 q;flat in vec3 a,b;flat in vec4 s;flat in float e,k2;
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
al*=k2;if(a.r<0.)al=1.;
if(X.y>0.)al*=smoothstep(.35,.65,texture(C,px/X.x/R.zw).a);
float t=s.z,hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(N.z>0.?.7:.25+.5*min(1.,t*1.5));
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
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=O.w>7.?c.a:0.;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
	const o = { W: 2000, K: 1, T: 0, dark: true, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16), lo: 0, hi: 2000 };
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { boil: 1, loose: 0, soft: 0, wet: 0.4, ...more }, l = q.light || [0.4, 0.75], put = (k, ...v) => gl.uniform4f(u[k], ...v);
		gl.useProgram(u.p);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, q.boil);
		put('Q', thick, q.light && !q.soft ? 1 : 0, q.fine || 0, turn);
		put('V', 0, 0, q.loose, 1);
		put('Y', o.w2, HI, l[0], l[1]);
		put('X', s.px, q.mask || 0, 0, 0);
		put('N', q.wet, q.soft ? 6 : 1, q.soft, 0);
		u.n = q.soft ? 14 : 4;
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
			const fast = gl.getExtension('KHR_parallel_shader_compile'), p = { stroke: program(STROKE_V, STROKE_F), sheet: program(SHEET_V, sheetF(theme.move, theme.tint)), light: program(FULL_V, LIGHT_F) };
			yield 1;
			for (const k in p) { while (fast && !gl.getProgramParameter(p[k], 37297)) yield 1; p[k] = checked(p[k]); }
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
						gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, u.n, min(part, nx * ny - i));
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
	o.draw = (name, { x = 0, y = 0, turn = 0, flat = 1, alpha = 1, kind = 0, pivot = null, size = 1 } = {}) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		gl.uniform4f(u.O, pivot ? x : s.x + x, pivot ? y : s.y + y, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, size, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list) => { if (list.length) dabs(screen, list); };
	// An invisible painter goes on painting a live sheet: rate strokes a second, each drawn from its start to its end
	o.repaint = (name, pass, rate) => {
		const s = pic.by[name], slots = 48;
		if (!s.c || rate <= 0) return;
		s.clock = (s.clock || 0) + o.dt * rate / slots;
		into(s);
		const u = brush(s, pass, s.c, s.g);
		gl.uniform4f(u.V, s.clock, slots, 6, 1);
		gl.uniform4i(u.G, 1, 1, 0, 0);
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, u.n, slots);
		into(all);
	};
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
		o.left = lo; o.lo = band[0] - half; o.hi = band[0] + half; o.room = o.W - band[0] - 464 / S;
		if (!all) all = pair(canvas.width, canvas.height);
		screen = { x: 0, y: 0, w: o.W, h: HI, px: canvas.width / o.W };
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light || {};
		gl.useProgram(u.p);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		gl.uniform4f(u.X, canvas.width, canvas.height, pic.dark ? 1.9 : 0, 0);
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		gl.uniform4f(u.U, (m.angle || 0.7) + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * (m.relief || 1), CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		const q = m.calm || (pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55]);
		gl.uniform4f(u.V, q[0], q[1], q[2], q[3]);
		gl.uniform4f(u.Y, o.W, HI, 0.92, clamp((o.W - o.hi) * 0.6, 290, 430));
		gl.uniform4f(u.N, ...xyz(pic.ground || '6b4423').map((v) => v / 255), min(pic.dark ? 520 : 800, max(460, o.lo - lo)));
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
const DUSK = {
	sky: '0a2029 0d2b35 143f48 2a5a5c 5d7f74 a8946c dc9c5e', cloud: '182c38 263f4a 42565c 6c6a68 a87c68 e0a070 f8cb94 ffe8c4', far: '132c34 1d3c40 33504a', wheat: '1c1610 42270f 704316 9f6b28 c89546 ecca7e',
	green: '0b1612 16231a 2c3a20 50552c 877a3c', bush: '080d0b 11190f 232a16 42421f 77642c', wood: '110c0a 22150f 3c2416 64391f 9a5f34 dc9a58', wall: '1f2224 3a3732 6b5942 a8835a e6b87e', red: '3c1610 7c2c1a b4492a', lamp: 'f08a28 ffc45a fff0b0', bird: '0a171c 4e5a58'
};
const NOON = {
	sky: '5292bc 689fc4 84b3d0 9fc5d6 bfd8dc dbe3d4 f2e9ce', cloud: '8a9fae a4b2ba bdc2c0 d6ccb8 ebdabb f8e9cb fff6e2', far: '6f9aae 90b0b0 b0c2a4', wheat: '6e3a14 a0611e c88a30 e2b050 f2d080 ffedb8',
	green: '26381a 44561f 6b7a2e 9c9a46 d0be6c', bush: '18280f 2a3e17 46591f 74782c ada047', wood: '2a1810 482a1a 6e4026 9c6238 c88e58 f0c890', wall: '948a78 bcaa8a e0cca2 f8e8c4 fff8e4', red: '8a2c18 b84a28 dc7a48', lamp: '26323a 44545c 78888e', bird: '1c2838 3c4c60'
};

let C, W, K, M, HZ, phone, dark, mx, my, sails = 0.5, spin = 0.16, gust = 0, run = 0, lit = 0, rest = 12;
const birds = [];
// The ground: it rises from the left toward the mill
const hill = (x) => { const t = x / W; if (phone) return 346 - 62 * smooth(0.5, 0.86, t) + 5 * noise(x / 60); return 1062 - 30 * sin(t * 5 + 0.6) - 170 * smooth(0.3, 1 - 260 * K / W, t) * (0.6 + 0.4 * K) + 26 * smooth(W - 250 * K, W, x) + 5 * noise(x / 60); };

// The cloud, from back to front: x and y from the mill's foot, radius
const PUFFS = [[330, -520, 190], [150, -640, 170], [-40, -720, 150], [60, -560, 200], [-190, -560, 150], [-330, -430, 150], [-60, -390, 220], [-480, -300, 130], [-260, -270, 190], [60, -230, 230], [-620, -190, 120], [-430, -150, 160], [330, -190, 210], [-200, -110, 190]
];
function* sky(c, f) {
	const T = (t) => dark ? t * t * 0.95 : t;
	c.fillStyle = fade(c, 0, 0, W * 0.1, HZ, C.sky, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	// Patches of warmer and cooler blue, and strokes that cross in every direction
	for (let i = 0; i < 90; i++) {
		const x = rnd() * W, y = rnd() * 900, r = 60 + rnd() * 170, t = T(max(0, y / HZ + near(0.28)));
		puff(c, x, y, r, C.sky, [[0, t, 0.3], [1, t, 0]]);
		blob(f, x, y, r, r * 0.6, rnd() * 3, way(-0.5 + near(0.9) * (1 - y / 1100), 0.3 + rnd() * 0.3));
	}
	yield;
	// Every puff: bright toward the light, melting into the shade below
	const a = dark ? [0.5, 0.36, 0.22, 0.12] : [0.84, 0.6, 0.3, 0.05];
	const heap = (x, y, r, t) => {
		// Toward the left it dissolves in the haze
		const m = smooth(mx - 820 * K, mx - 380 * K, x) * 0.75 + 0.25;
		puff(c, x, y, r, C.cloud, [[0, a[0] + t, m], [0.45, a[1] + t, 0.9 * m], [0.78, a[2] + t, 0.62 * m], [1, a[3] + t, 0]], -0.38, -0.45);
		blob(f, x, y, r * 0.86, r * 0.86, 0, around(f, x + r * 0.2, y + r * 0.3, 0.25, 0.75));
	};
	const all = PUFFS.map(([x, y, r]) => [mx + x * K, my + 20 + y * K, r * K]);
	for (const [x, y, r] of all) {
		const base = (smooth(my, my - 700 * K, y) * 0.5 + smooth(mx + 300 * K, mx - 300 * K, x) * 0.35 - 0.45) * (dark ? 0.62 : 0.45);
		heap(x, y, r, base);
		// Smaller heads along the lit rim
		for (let i = 0; i < 9; i++) {
			const e = near(1.25), d = r * (0.62 + rnd() * 0.3);
			heap(x + cos(e - 2.5) * d, y + sin(e - 2.5) * d, r * (0.16 + rnd() * 0.26), base + 0.15 * (1 - abs(e)) + near(0.06));
		}
		yield;
	}
	// The light catches the upper left rims
	for (const [x, y, r] of all) for (let i = 0; i < 26; i++) {
		const e = near(0.95), px = x + cos(e - 2.45) * r * 0.93, py = y + sin(e - 2.45) * r * 0.93, q = r * (0.08 + rnd() * 0.18), t = (0.98 - abs(e) * 0.34) * (smooth(mx + 420 * K, mx - 200 * K, x) * 0.6 + 0.4);
		if (!all.some((o) => o[2] !== r && hypot(o[0] - px, o[1] - py) < o[2] * 0.86)) puff(c, px, py, q, C.cloud, [[0, t, dark ? 0.95 : 0.7], [1, t - 0.22, 0]], -0.2, -0.2);
	}
	// Haze at the horizon, and a few torn wisps to the left
	shape(c, [[0, HZ - 200], [W, HZ - 200], [W, HI], [0, HI]], fade(c, 0, HZ - 200, 0, HZ, C.sky, [[0, 0.95, 0], [1, 0.97, 0.55]]));
	for (const [x, y, l] of [[0.06, 560, 260], [0.15, 690, 330], [0.3, 300, 240]]) for (let i = 0; i < 16; i++) {
		const d = near(l), q = 16 + rnd() * 34;
		blob(c, x * W + d, y * HZ / 1060 + near(26) - d * 0.08, q * 2.6, q * 0.6, -0.1, ink(C.cloud, (dark ? 0.55 : 0.85) + near(0.15), 0.16));
		blob(f, x * W + d, y * HZ / 1060 + near(26) - d * 0.08, q * 2, q * 0.4, -0.1, way(-0.1, 0.7));
	}
}
// A heap of leaves: dark below, its upper left in the light
let tufts = [];
function leaves(c, f, x, y, rx, ry, l, t, many) {
	blob(c, x, y, rx * 0.85, ry * 0.85, 0, ink(l, 0.06));
	for (let i = 0; i < many; i++) {
		const a = rnd() * TAU, d = sqrt(rnd()), px = x + cos(a) * d * rx * 0.75, py = y + sin(a) * d * ry * 0.75, q = (0.12 + rnd() * 0.2) * min(rx, ry), up = clamp((-(cos(a) * 0.65 + sin(a)) * d + 0.25) * 0.55, 0, 1);
		blob(c, px, py, q * 1.3, q * 0.85, rnd() * 3, ink(l, t * (i / many * 0.6 + 0.4) * up + 0.04 + rnd() * 0.07));
		blob(f, px, py, q, q, 0, way(rnd() * 3, 0.25 + up * 0.5));
	}
	for (let i = 0; i < many * 8; i++) {
		// Every other stroke crosses the outline. In the shade it takes on the haze behind, so that the edge melts
		const rim = i % 2, a = rnd() * TAU, d = rim ? 0.82 + rnd() * 0.22 : rnd() ** 0.5 * 0.85, u = cos(a) * d, v = sin(a) * d, up = clamp((-(u * 0.8 + v) + 0.1) * 0.7, 0, 1), z = (7 + rnd() * 9) * (0.5 + min(rx, ry) / 160), haze = tone(C.far, 0), m = d > 0.99 && up < 0.1 ? 0.3 : 0;
		if (v < 0.6) tufts.push([x + u * rx, y + v * ry, z * (1.1 + rim * 0.9), z * 0.6, rim ? a + near(1.1) : rnd() * 3, tone(l, t * up * (0.25 + 1.1 * noise(x / 9 + u * 5, v * 5)) + 0.06 + rnd() * 0.12).map((v, k) => lerp(v, haze[k], m)), 0.3 + up * 0.5, near(0.9)]);
	}
}
function* land(c, f) {
	// Far hills and a village with trees
	for (let i = 0; i < 2; i++) {
		const p = [[-20, HI]];
		for (let x = -20; x <= W + 20; x += 24) p.push([x, HZ - 75 + i * 26 - 46 * noise(x / 330 + i * 9, 3) - 12 * noise(x / 60, i) ]);
		shape(c, [...p, [W + 20, HI]], ink(C.far, 0.25 + i * 0.35)); shape(f, [...p, [W + 20, HI]], way(0.05, 0.3));
	}
	yield;
	const vx = phone ? 150 : 300 * K, vy = phone ? 900 : hill(300 * K) + 14, k = M * 1.12;
	const grove = (list, x, y, k) => { for (const [a, b, rx, ry] of list) leaves(c, f, x + a * k, y + b * k, rx * k, ry * k, C.bush, 0.9, 90); };
	const R = (x, y) => [vx + x * k, vy + y * k];
	const poly = (s, l, t, a, th) => { const p = s.split(' ').map((q) => R(...q.split(',').map(Number))); shape(c, p, ink(l, t)); shape(f, p, way(a, th)); };
	grove([[-185, -120, 118, 130], [-265, -66, 90, 80], [-118, -52, 60, 54]], vx, vy, k);
	yield;
	// The cottage: lit gable to the left, roof, chimney
	poly('-52,-10 -52,-72 -18,-112 16,-72 16,-10', C.wall, dark ? 0.62 : 0.95, 1.5, 0.8);
	poly('16,-10 16,-72 132,-72 132,-10', C.wall, dark ? 0.3 : 0.4, 0.05, 0.4);
	poly('-18,-116 20,-68 142,-68 108,-116', C.red, dark ? 0.32 : 0.5, 0.95, 0.7);
	poly('66,-112 66,-142 86,-142 86,-112', C.wall, 0.5, 1.5, 1);
	for (const x of [-26, 34, 76, 112]) poly(`${x},-32 ${x},-55 ${x + 13},-55 ${x + 13},-32`, C.lamp, dark ? 0.6 : 0.2, 1.57, 0.7);
	grove([[178, -38, 62, 60], [240, -10, 50, 32]], vx, vy, k);
	yield;
	// The field and the mound
	const top = [[W + 20, HI], [-20, HI]];
	for (let x = -20; x <= W + 20; x += 16) top.push([x, hill(x)]);
	const d0 = dark ? 0 : 0.1, deep = phone ? 900 : 330;
	shape(c, top, fade(c, 0, HZ - 200, 0, HI, C.wheat, [[0, 0.72 + d0], [0.55, 0.5 + d0], [1, 0.12]])); shape(f, top, way(-0.12, 0.85));
	c.save(); c.clip(); f.save(); f.clip();
	// Light and shade lie across the field in long bands
	for (let i = 0; i < 260; i++) {
		const x = rnd() * W, y = hill(x) + rnd() ** 1.4 * deep, d = (y - hill(x)) / deep;
		blob(c, x, y, 30 + rnd() * 90, 4 + d * 12 + rnd() * 6, atan2(hill(x + 20) - hill(x), 20), ink(C.wheat, 0.78 + d0 - d * 0.62 + near(0.2), 0.55));
		blob(f, x, y, 40, 9, 0, way(-0.25 + near(0.7), 0.5 + rnd() * 0.5));
	}
	yield;
	// Green grows around the mill
	const green = [[-560, 46], [-470, 26], [-330, 6], [-60, -18], [400, -10], [400, 420], [190, 420], [110, 320], [20, 255], [-80, 200], [-190, 155], [-380, 96]].map(([x, y]) => [mx + x * K, my + y * K]);
	shape(c, green, fade(c, mx - 400 * K, my, mx + 300 * K, my + 260, C.green, [[0, 0.95], [0.35, 0.62], [0.7, 0.3], [1, 0.08]])); shape(f, green, way(0.28, 0.45));
	for (let i = 0; i < 200; i++) {
		const u = rnd(), x = mx + lerp(-430, 420, u) * K;
		blob(c, x, hill(x) + rnd() * (60 + 260 * u), 20 + rnd() * 40, 4 + rnd() * 8, 0.1 + near(0.3), ink(rnd() < 0.3 ? C.wheat : C.green, 0.85 - u * 0.7 + near(0.25), 0.5));
	}
	c.restore(); f.restore();
	yield;
	grove([[250, -36, 90, 76], [350, -20, 90, 90], [180, 4, 60, 40], [-120, 18, 46, 18]], mx, my, K);
}
// The mill, seen from its left front. Its parts are measured from the foot
function mill(c, f) {
	c.save(); f.save();
	for (const x of [c, f]) { x.translate(mx, my); x.scale(M, M); }
	const poly = (s, l, t, a, th) => { shape(c, s, ink(l, t)); shape(f, s, way(a, th)); };
	const across = (x0, x1, l, t) => fade(c, x0, 0, x1, 0, l, t.map((v, i) => [i / (t.length - 1), v]));
	// The round house below, white plaster
	const house = '-92,-4 -84,-136 88,-136 98,2 50,12 -40,12';
	shape(c, house, across(-92, 98, C.wall, dark ? [0.95, 0.8, 0.5, 0.3, 0.16, 0.1] : [0.98, 1, 0.8, 0.5, 0.3, 0.2])); shape(f, house, way(1.5, 0.95));
	poly('-30,10 -30,-64 -6,-70 8,-62 8,11', C.wood, 0.14, 1.57, 0.4);
	// Roof of the round house
	poly('-112,-126 -70,-164 78,-164 116,-124 60,-116 -60,-116', C.wood, dark ? 0.34 : 0.4, 0.05, 0.6);
	// Stairs and the tail pole, to the right
	const line = (x0, y0, x1, y1, wd, t) => { for (const x of [c, f]) { x.lineWidth = wd; x.strokeStyle = x === c ? ink(C.wood, t) : way(atan2(y1 - y0, x1 - x0), 0.6); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); } };
	for (const d of [0, 30]) line(120, -196 + d, 292 - d, -6 + d / 5, 11, 0.3);
	for (let i = 0; i < 9; i++) line(136 + i * 16, -176 + i * 18, 138 + i * 15, -148 + i * 18, 5, 0.5);
	// The body: the front in the light, the side in the shade
	const front = '-118,-168 -126,-450 -74,-540 -22,-462 -22,-152', side = '-22,-152 -22,-462 148,-448 142,-160';
	shape(c, front, across(-126, -22, C.wood, dark ? [0.98, 0.82, 0.66, 0.5] : [1, 0.94, 0.8, 0.66])); shape(f, front, way(1.57, 0.9));
	shape(c, side, across(-22, 148, C.wood, dark ? [0.2, 0.16, 0.1, 0.05] : [0.42, 0.32, 0.22, 0.14])); shape(f, side, way(1.57, 0.45));
	// Boards
	for (let i = 0; i < 9; i++) { line(i * 17, -455, i * 17, -162, 3, dark ? 0.05 : 0.12); line(4 + i * 17, -452, 4 + i * 17, -164, 2.5, dark ? 0.26 : 0.48); }
	for (let i = 1; i < 6; i++) line(-118 + i * 16, -466 - min(i, 6 - i) * 20, -116 + i * 16, -162, 2.5, dark ? 0.55 : 0.6);
	// The roof: its left edge burns in the light
	poly('-74,-546 102,-532 158,-440 -18,-456', C.wood, dark ? 0.3 : 0.5, 1.05, 0.7);
	for (let i = 0; i < 5; i++) line(-62 + i * 11, -526 + i * 17, 116 + i * 9, -512 + i * 15, 4, dark ? 0.12 : 0.3);
	poly('-74,-552 104,-538 106,-526 -72,-540', C.wood, dark ? 0.75 : 0.9, 0.08, 1);
	poly('-136,-440 -78,-552 -66,-546 -122,-434', C.wood, 0.96, -1.1, 1);
	poly('-76,-552 -62,-546 -12,-452 -24,-448', C.wood, dark ? 0.55 : 0.7, 1.05, 0.8);
	poly('-124,-170 -22,-154 146,-162 146,-146 -22,-136 -124,-156', C.wood, dark ? 0.16 : 0.24, 0.02, 0.6);
	// Windows
	const box = (x, y, a, b, l, t) => poly([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], l, t, 1.57, 1);
	const pane = (x, y, a, b) => { box(x - 5, y - 5, a + 10, b + 11, C.wood, dark ? 0.5 : 0.9); box(x, y, a, b, C.lamp, dark ? 0.5 : 0.1); if (dark) box(x + a * 0.2, y + b * 0.3, a * 0.6, b * 0.55, C.lamp, 1); line(x + a / 2, y, x + a / 2, y + b, 3, 0.2); line(x, y + b / 2, x + a, y + b / 2, 3, 0.2); };
	pane(46, -350, 30, 40); pane(-86, -262, 24, 36);
	c.restore(); f.restore();
}
// Four sails on a sheet of their own, so that they can turn
const SAIL = 425;
function cross(c, f) {
	for (let i = 0; i < 4; i++) for (const x of [c, f]) {
		x.save(); x.translate(SAIL, SAIL); x.scale(M, M); x.rotate(i * PI / 2);
		for (let j = 0; j < 10; j++) { x.fillStyle = x === c ? ink(C.wall, (dark ? 0.66 : 0.9) + near(0.1)) : way(i * PI / 2 + 1.57, 0.8); x.fillRect(97 + j * 29.5, 2, 30, 68); }
		x.restore();
	}
}
function lattice() {
	const list = [];
	for (let i = 0; i < 4; i++) {
		const a = i * PI / 2, put = (x, y, l, wd, across, t) => list.push([SAIL + (x * cos(a) - y * sin(a)) * M, SAIL + (x * sin(a) + y * cos(a)) * M, l * M, wd * M, a + across * PI / 2, tone(C.wood, t + near(0.08)), 0.9]);
		for (let j = 0; j < 11; j++) put(96 + j * 29.5, 24, 108, 6.5, 1, 0.5);
		for (let j = 0; j < 7; j++) { put(118 + j * 42, 70, 62, 6, 0, 0.55); put(118 + j * 42, 46, 56, 4, 0, 0.4); put(118 + j * 42, -24, 62, 6, 0, 0.66); }
		for (let j = 0; j < 14; j++) { put(20 + j * 28, 0, 60, 17 - j * 0.5, 0, 0.3); put(20 + j * 28, -5, 50, 6, 0, dark ? 0.94 : 0.85); }
	}
	for (let i = 0; i < 14; i++) list.push([SAIL + cos(i) * 13 * M, SAIL + sin(i) * 13 * M, 24 * M, 11 * M, i + 1.57, tone(C.wood, 0.3 - sin(i + 0.8) * 0.3), 1, 0.9]);
	return list;
}
// The wheat close by
const ROW = 1085;
const edge = (x, i) => ROW + 62 + i * 54 + 20 * sin(x / 210 + i * 2) + 24 * noise(x / 46, i) + 70 * smooth(mx - 380 * K, mx + 120 * K, x);
function wheat(c, f) {
	for (let i = 0; i < 2; i++) {
		const p = [[-20, HI + 20]];
		for (let x = -20; x <= W + 20; x += 8) p.push([x, edge(x, i) + near(9)]);
		shape(c, [...p, [W + 20, HI + 20]], fade(c, 0, ROW + 40 + i * 54, 0, HI, C.wheat, [[0, 0.74 - i * 0.1], [0.35, 0.52], [0.7, 0.27], [1, 0.08]])); shape(f, [...p, [W + 20, HI + 20]], way(-1.42, 0.7));
	}
}
function ears() {
	const list = [], many = W / 5.2;
	for (let i = 0; i < many; i++) {
		const d = i / many, x = rnd() * W, y = edge(x, d * 1.3) - 20 + near(26) + d * 30, s = (0.75 + d * 0.5) * (0.85 + rnd() * 0.3), lean = 0.35 + near(0.4), a = -PI / 2 + lean, l = 58 * s, t = (dark ? 0.66 : 0.64) + near(0.2);
		// Stalk, then grains left and right of the tip, then the beard
		list.push([x - sin(lean) * 50 * s - 4, y + l * 1.15, 120 * s, 3.6 * s, a - 0.15, tone(C.wheat, t - 0.24), 0.5, 0.5]);
		const u = cos(a), v = sin(a);
		for (let j = 0; j < 5; j++) for (const e of [-1, 1]) list.push([x + u * j * 8 * s - v * e * 3.4 * s, y + v * j * 8 * s + u * e * 3.4 * s, 15 * s, 5.4 * s, a + e * 0.36, tone(C.wheat, t + (e < 0 ? 0.16 : -0.1) + near(0.08)), 0.9]);
		for (const e of [-0.2, 0.05, 0.3]) list.push([x + u * 58 * s + e * 14, y + v * 58 * s, 36 * s, 1.9 * s, a + e, tone(C.wheat, t + 0.1), 0.4]);
	}
	for (let i = 0; i < POPPIES; i++) {
		const x = rnd() < 0.5 ? rnd() * W * 0.24 : W * (0.72 + rnd() * 0.28), y = edge(x, rnd()) + near(40) + 14, s = 0.8 + rnd() * 0.7;
		for (let j = 0; j < 5; j++) list.push([x + near(7) * s, y + near(5) * s, 15 * s, 11 * s, rnd() * 3, tone(C.red, (dark ? 0.3 : 0.45) + rnd() * 0.5), 1, near(0.9)]);
		list.push([x, y + 2, 6 * s, 5 * s, 0, tone(C.bush, 0), 0.5]);
	}
	return list;
}
const foot = () => Array.from({ length: 46 }, () => [mx + near(112) * M, my + 14 * M + near(6), 24 * M, 5, -PI / 2 + near(0.9), tone(C.green, 0.4 + near(0.3)), 0.7]);
// Long grass and lights on the ground around the mill, and leaves in front of its foot
function grass() {
	const list = tufts;
	tufts = [];
	for (let i = 0; i < 2600; i++) {
		const u = rnd(), x = mx + lerp(-520, 430, u) * K, y = hill(x) + rnd() ** 1.5 * 260 + 4, s = 0.5 + (y - HZ + 180) / 400, t = 0.95 - u * 0.8 + (noise(x / 70, y / 22) - 0.5) * 0.7;
		if (abs(x - mx) < 90 * K && y < my + 14) continue;
		list.push([x, y, 16 * s + 6, 3.2, -PI / 2 + near(0.7) + 0.3, tone(u < 0.4 && rnd() < 0.5 - u ? C.wheat : C.green, t + near(0.1)), 0.5, near(0.9)]);
	}
	return list;
}

let REPAINT;
oil({
	picture(d, w, k) {
		C = d ? DUSK : NOON; W = w; M = k; dark = d; phone = k < 0.43; K = phone ? 0.25 : k; HZ = phone ? 380 : 1060;
		mx = W - (phone ? 64 : 375 * K); my = hill(mx) + 6;
		REPAINT = [56, 15, 4, 1.2, 0.18, 0.07, { soft: 0.35, light: d ? [0.27, 0.56] : [0.76, 0.93], wet: 0.5 }];
		return {
			ground: d ? '4a2e1a' : 'b9a27c',
			light: { angle: d ? 0.55 : 0.8, relief: d ? 1 : 0.62 },
			sheets: [
				{ name: 'sky', solid: true, live: true, h: 1130, coats: [{ paint: sky, passes: [
					[150, 42, 3, 0.4, 0.5, 0.1], [84, 20, 2.6, 0.65, 0.45, 0.1],
					[44, 9, 1.6, 0.85, 0.5, 0.1], [110, 34, 5, 0.5, 0.12, 0.05, { soft: 0.5, wet: 0.5, light: d ? [0.3, 0.6] : [0.76, 0.95] }], REPAINT] }] },
				{ name: 'land', y: phone ? 120 : 330, h: phone ? 1180 : 970, coats: [
					{ paint: land, passes: [[60, 18, 3, 0.6, 0.2, 0.2, { mask: 1 }], [30, 9, 2.6, 0.9, 0.4, 0.3], [18, 5, 2, 1.1, 0.5, 0.4, { light: d ? [0.25, 0.6] : [0.5, 0.85] }], [14, 4, 2.4, 1, 0.2, 0.14, { fine: 1 }]] },
					{ dabs: grass }] },
				{ name: 'mill', x: mx - 200 * M, y: my - 600 * M, w: 540 * M, h: 640 * M, coats: [{ detail: 1, paint: mill, passes: [[46, 14, 4, 0.6, 0.08, 0.2, { mask: 1 }], [30, 7, 3, 1, 0.1, 0.24], [18, 4, 4, 1.1, 0.06, 0.2, { fine: 1 }]] },
					{ dabs: () => foot() }] },
				{ name: 'sails', sprite: true, w: SAIL * 2, h: SAIL * 2, coats: [{ detail: 1, paint: cross, passes: [[26, 8, 4, 0.8, 0.2, 0.3, { mask: 1 }], [20, 4.5, 5, 1, 0.05, 0.25]] }, { dabs: lattice }] },
				{ name: 'wheat', y: ROW - 20, h: HI - ROW + 20, coats: [{ paint: wheat, passes: [[70, 10, 3, 0.6, 0.2, 0.35], [50, 5, 2.4, 0.9, 0.25, 0.45]] }, { dabs: ears }] }
			]
		};
	},
	// Z[0]: run of the waves, lean, strength of the waves, light in the cloud. Kind 1 the field, 2 the wheat close by, 3 the sky
	move: `if(k<1.5||k>2.5)return vec2(0);float u=clamp((1300.-p.y)/215.,0.,1.2);u*=u;
return vec2((7.+Z[0].y*34.+(11.+20.*Z[0].z)*sin(p.x*.0052-Z[0].x*1.3)+4.*sin(p.x*.021-Z[0].x*2.3+p.y*.02))*u,abs(Z[0].y)*5.*u);`,
	tint: `float l=dot(c,vec3(.3,.6,.1));
if(k==3.)return c+(c*.42+vec3(.14,.06,.02))*Z[0].w*smoothstep(Z[1].x,Z[1].x+.27,l)*smoothstep(950.,750.,p.y);
float f=smoothstep(.02,.16,c.r-c.b)*smoothstep(Z[1].x*.5,Z[1].x+.27,l),v=sin(p.x*.0052-Z[0].x*1.3+(k==2.?0.:p.y*.012)+ns(p*.006)*2.5);
if(k>0.&&k<7.)c*=1.+f*smoothstep(.1,1.,v)*(.1+.3*Z[0].z)-f*smoothstep(.2,1.,-v)*.1*(1.+Z[0].z);
if(k>0.&&k<7.)c+=c*(1.-c)*vec3(1.3,.85,.1)*Z[1].y*smoothstep(.05,.3,l)*(.7+.3*v);
return c;`,
	change(o, state, ended) { if (state === 'writing') { flock(SWALLOWS, o); rest = 7; } if (ended === 'done') flock(7, o, 1); },
	frame(o) {
		const dt = o.dt, Z = o.Z;
		gust += ((o.think + o.write * 0.45) * WIND - gust) * min(1, dt * 0.7);
		// The sails ease out when the answer is done, then go on slowly
		spin += ((o.since < 9 && o.state === 'idle' ? 0.03 : 0.15) + o.think * 1.1 + o.write * 0.35 - spin) * min(1, dt * 0.45);
		sails += spin * SAILS * dt; run += dt * (0.55 + gust * 1.1 + o.write * 0.5);
		lit = smooth(0, 3, o.since) * (1 - smooth(5, 14, o.since));
		Z[0] = run; Z[1] = gust * 0.8 * WIND; Z[2] = (0.15 + o.write * 0.85 + o.think * 0.4) * WIND; Z[3] = lit * (dark ? 1.25 : 0.4); Z[5] = lit;
		Z[4] = dark ? 0.34 : 0.7;
		o.repaint('sky', REPAINT, 10 * (1 + o.write * 1.5 + o.think + lit * 2));
		o.draw('sky', { kind: 3 });
		o.draw('land', { kind: 1 });
		fly(o, false);
		// Where there is little room beside the text, the mill is smaller and stands further out
		const size = phone ? 0.5 : clamp((o.room + 190) / 770, 0.6, 1), x = mx + (phone ? 0 : 557 * K * (1 - size)), y = hill(x) + 6;
		o.draw('mill', { pivot: [mx, my], x, y, size, kind: 8 });
		o.draw('sails', { pivot: [SAIL, SAIL], x: x - 96 * M * size, y: y - 452 * M * size, turn: sails, flat: 0.84, size, kind: 8 });
		chaff(o);
		o.draw('wheat', { kind: 2 });
	}
});
// Leaves and petals in the wind while the AI thinks
let blow = 0;
function chaff(o) {
	blow += o.dt * (0.06 + o.think * 0.11);
	const list = [];
	if (o.think > 0.02) for (let i = 0; i < 46; i++) {
		const s = smooth(0, 0.5, o.think * 1.5 - i / 46) * (1 + hash(i, 3)) * (phone ? 0.7 : 1), t = (hash(i, 1) + blow * (1 + hash(i, 2) * 0.7)) % 1, a = o.T * (1.5 + hash(i, 5) * 2) + i;
		if (s > 0) list.push([t * (W + 160) - 80, HZ * (0.3 + hash(i, 4) * 0.68) + 46 * sin(t * 14 + i), 30 * s, 14 * s * (0.35 + 0.65 * abs(sin(a * 1.3))), 0.3 + 0.9 * sin(a), tone(i % 3 ? C.wheat : C.red, (i % 3 ? dark ? 0.72 : 0.3 : 0.55) + hash(i, 6) * 0.2), 0.9, sin(a)]);
	}
	o.dabs(list);
}
function flock(many, o, home) {
	for (let i = 0; i < many && birds.length < 16; i++) birds.push({ x: home ? mx - 60 + i * 18 : i % 2 ? -60 : o.hi + 100 * K, y: HZ * (0.58 + i * 0.042), t: rnd() * 9, v: 120 + rnd() * 50, p: rnd() * 6, d: i * 0.6 });
}
function fly(o) {
	if (BIRDS_EVERY > 0 && !o.reduced && (rest -= o.real) < 0) { flock(3, o); rest = o.write > 0.5 ? 6 : BIRDS_EVERY * (0.6 + rnd() * 0.8); }
	const list = [];
	for (let i = birds.length; i--;) {
		const b = birds[i];
		if ((b.d -= o.dt) > 0) continue;
		b.t += o.dt;
		const a = -0.16 + 0.55 * sin(b.t * 0.55 + b.p), s = 1.5 * sqrt(K) * (0.9 + 0.3 * sin(b.t * 0.3)), x = b.x += cos(a) * b.v * o.dt, y = b.y += sin(a) * b.v * o.dt * 0.8;
		if (x > W + 80 || y < -60) { birds.splice(i, 1); continue; }
		const flap = 0.5 + 0.45 * sin(b.t * 11) * (sin(b.t * 1.3) > -0.2 ? 1 : 0.15), u = cos(a), v = sin(a), dk = tone(C.bird, 0), md = tone(C.bird, 1);
		// Two long wings swept back, a body, a forked tail
		for (const e of [-1, 1]) { const q = a + PI - e * (0.5 + flap * 0.75), l = 46 * s; list.push([x + cos(q) * l * 0.5, y + sin(q) * l * 0.5, l, 10 * s, q, e < 0 ? dk : md, 0.8, e * 0.8]); list.push([x - u * 30 * s, y - v * 30 * s + e * 3 * s, 30 * s, 3.6 * s, a + PI + e * 0.16, dk, 0.6]); }
		list.push([x - u * 4 * s, y - v * 4 * s, 34 * s, 11 * s, a, dk, 0.9]);
	}
	o.dabs(list);
}
