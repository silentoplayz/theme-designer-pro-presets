/**
 * Title: Red Balloon (WebGL)
 * Description: An oil painting of one red balloon in a wide evening sky. It sways while the AI thinks, climbs while it writes, and its burner glows at the end as it sinks back.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED = 1; // speed (0-3)
const BALLOON_SIZE = 1; // size of the balloon (0.5-1.2)
const SWAY = 1; // how far it swings (0-2)
const CLIMB = 1; // how high it climbs while the AI writes (0-1.5)
const GLOW = 1; // light inside the balloon (0-2)
const MIST = 1; // mist over the meadow (0-2)
const WISPS = 1; // clouds that pass while it climbs (0-2)
const BIRDS_EVERY = 70; // seconds between birds, 0 for none (0-600)
const RELIEF = 1; // how thick the paint is (0-2)
const CANVAS_WEAVE = 1; // canvas that shows (0-2)
const TEXT_CALM = 0.9; // calm behind the text, with Calm Chat on (0-1)
const MAX_FPS = 30; // pictures a second (10-60)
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
vec4 u=C4(sp+(vec2(r(),r())-.5)*min(P.y*3.,26.));b=(u.a<.5?c:u).xyz*(1.+(r()-.5)*v*1.6)+w*(r()-.5)*v*.2;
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
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*M.y;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2(a*p.x-b*p.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
float G=0.;
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
void main(){vec2 p=O.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;h.z=O.w>8.?c.a:G*c.a;}`;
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
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(110.,60.,Y.y-p.y));k*=1.-min(1.,h.z)*Y.z;
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16), lo: 0, hi: 2000 };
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
					const q = (c.detail || 0.5) * px, tw = ceil(s.w * q), th = ceil(s.h * q), cc = small(0, tw, th), cf = small(1, tw, th);
					for (const x of [cc, cf]) x.setTransform(tw / s.w, 0, 0, th / s.h, -s.x * tw / s.w, -s.y * th / s.h);
					cf.fillStyle = way(0, 0.4); cf.fillRect(s.x, s.y, s.w, s.h);
					set(cc, cf);
					const it = c.paint();
					if (it && it.next) while (!it.next().done) { cc.getImageData(0, 0, 1, 1); yield; }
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
				{ if (c.dabs) c.dabs(); const list = take(); for (let i = 0; i < list.length; i += 600) { into(s); dabs(s, list.slice(i, i + 600)); yield; } }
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
	// Lays a sheet: x, y is where its pivot (px, py on the sheet) goes, turn in radians, size. kind is told to move() and tint()
	o.draw = (name, kind = 0, x = 0, y = 0, turn = 0, size = 1, px = 0, py = 0, alpha = 1) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, size, px, py);
		gl.uniform4f(u.O, s.x + x, s.y + y, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, 0, 0);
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
		const S = h / HI, c = column, half = textHalf() / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, T = half - 68 / S, goal = [cx, cx - lo - T < 200 ? cx - lo : T, T - 50];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		o.left = lo; o.lo = band[0] - half; o.hi = band[0] + band[2] + 50;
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
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0) * (HI > 2e3 ? 0.9 : 1));
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		const q = m.calm || (pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55]);
		gl.uniform4f(u.V, q[0], q[1], q[2], q[3]);
		gl.uniform4f(u.Y, o.W, HI, HI > 2e3 ? 0.3 : 0.94, clamp((hi - o.hi) * 0.85, 160, 720));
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


// The paints, each from deep to pale: sky, cloud, grass, tree, red, cool light on the red, fire, wicker, far hills
const DUSK = [
	'0f1c40 1a3264 2f5089 5579aa 8c9abd c6a5b2 eeb298 fbd8a6', '343c66 515583 847093 b98a94 e2a68f f7c9a0 ffe8c6', '08151d 10262b 1b393a 2f5046 57694e 8f8560 d0ac7c f6d6a4',
	'050d16 0a1922 142a2f 27413b 4d5d48 957f58 e0aa78', '1c0614 3d0a1c 680e1d 981620 c8291f ea5034 fa8f62 ffd2a8', '28356a 5668a6 8f9cc8',
	'b83410 f27a1c ffbe48 fff0b4', '120b0c 2e1c17 5a3922 946234 cf9a58 f8d9a0', '20345e 3c5180 6c749c b0929e'
];
const DAY = [
	'4b7ccb 6c9fe0 94bdea bcd7ef dbe6ec f2e9dc fbeedd fff6e6', '8794c6 aeb4d6 d2cedd ece0dc faf0e2 fffaf0', '1c4632 2c643c 4b8648 79a853 abc96a d6de8c f4efbe',
	'12301f 1d482c 32663a 58884a 90b05a ccd686', '480a18 780f1c aa191e d42920 ee4834 fb8064 ffc6a8', '5a5698 9c94cc d0c8e4',
	'd04a14 f98a20 ffc850 fff4c0', '2a1a14 553820 8c6234 bf9050 e4c486 fbecc4', '6f8fb8 92abc8 b6c6d6 dcdcdc'
];

let SKYS, CLOUDS, GRASS, TREES, REDS, COOLS, FIRE, WOODS, HILLS, W, HZ, CX, CY, dark, c, f, marks = [], swing = 0, lift = 0, drift = 0, glow = 0, shade = 0, wisp = 0, rest = 20, birds = [];
const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
const set = (u, v) => { c = u; f = v; };
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const both = (p, fill, a, th) => { shape(c, p, fill); shape(f, p, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
// Single strokes, kept until the sheet or the frame takes them. p: a list of paints, or a color
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0) => marks.push([x, y, max(2, a), max(1.6, b), q, p.map ? p : tone(p, t), th, bend]);
const take = () => { const l = marks; marks = []; return l; };

/* ── The sky ── */
// The heads of the great cloud: place from the middle of its foot, size
const PUFFS = [[-380, -90, 110], [-300, -190, 130], [-190, -300, 120], [-130, -180, 170], [-70, -420, 130], [30, -540, 120], [-60, -560, 70], [120, -610, 84], [150, -480, 130], [60, -360, 180], [230, -350, 120], [200, -210, 180], [330, -200, 110], [300, -90, 130], [420, -70, 76], [40, -130, 190], [-220, -60, 150], [150, -50, 130]];
function* sky() {
	const T = (q) => dark ? q ** 1.25 * 0.94 : q ** 0.9 * 0.86;
	c.fillStyle = fade(c, 0, 0, W * 0.08, HZ, SKYS, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	// Broad fields of warmer and cooler blue, brushed every way
	many(230, () => {
		const x = rnd() * W, y = rnd(), r = 50 + rnd() * 190, t = T(clamp(y + near(0.13), 0, 1));
		puff(c, x, y * HZ, r, SKYS, [[0, t, 0.3], [1, t, 0]]);
		blob(f, x, y * HZ, r, r * 0.5, near(0.6), way(-0.35 + near(1) * (1.1 - y), 0.2 + rnd() * 0.3));
	});
	yield;
	// The sun has just gone on the right: there the sky is warmest
	many(4, (i) => puff(c, W * 1.02, HZ + 20, 260 + i * 230, SKYS, [[0, 1, 0.4], [0.5, 0.9, 0.2], [1, 0.75, 0]]));
	// High thin cloud, combed by the wind
	for (const [x, y, l, k] of [[0.66, 0.1, 330, 1], [0.95, 0.5, 300, 1.3], [0.4, 0.3, 380, 0.7], [0.04, 0.13, 260, 1], [0.84, 0.74, 420, 1.2], [0.5, 0.63, 420, 0.7]]) many(34, () => {
		const e = near(1), v = near(1), q = 1 - e * e;
		spot(x * W + e * l, y * HZ + v * 22 * q - e * l * 0.1 + 14 * sin(e * 5), 30 + rnd() * 70, 3 + rnd() * 7, -0.1 + 0.2 * e, ink(CLOUDS, (dark ? 0.5 + y * 0.35 : 0.8) - v * 0.14, 0.24 * k * q), -0.1 + 0.2 * e, 0.9);
	});
	yield;
	yield* cloud();
	// Haze toward the ground
	c.fillStyle = fade(c, 0, HZ - 300, 0, HZ, SKYS, [[0, 0.86, 0], [1, dark ? 0.87 : 0.9, 0.72]]); c.fillRect(0, HZ - 300, W, 400);
}
// Every head is round, bright toward the sun on the right, and melts into the lilac shade below
function* cloud() {
	const light = (x, y) => (smooth(-330, 300, x - (y + 300) * 0.1) * 0.5 + smooth(0, -560, y) * 0.5 - 0.58) * (dark ? 0.84 : 0.8);
	const one = (x, y, r) => {
		// Torn and thin on the far left and along the foot
		const b = light(x, y) + near(0.05), m = smooth(-480, -200, x) * smooth(60, -70, y) * 0.8 + 0.2, k = smooth(-0.42, 0.06, b), a = (i) => lerp(dark ? 0.4 : 0.34, (dark ? [0.96, 0.78, 0.46, 0.26] : [1, 0.84, 0.46, 0.16])[i] + b, 0.3 + 0.7 * k);
		// In the shade the heads run into each other
		puff(c, CX + x, CY + y, r * (1.25 - 0.25 * k), CLOUDS, [[0, a(0), m], [0.42, a(1), m * (0.6 + 0.4 * k)], [0.76, a(2), (0.3 + 0.6 * k) * m], [0.9, a(3), (0.1 + 0.4 * k) * m], [1, a(3), 0]], 0.46, -0.42);
		blob(f, CX + x, CY + y, r * 0.68, r * 0.68, 0, around(f, CX + x - r * 0.9, CY + y + r * 1.1, 0.1, 0.8));
	};
	// Large heads first. Then smaller ones well out over them, the lowest last, as they stand before the others
	const small = [];
	for (let [x, y, r] of PUFFS) {
		x *= 0.9; y *= 0.94; r *= 0.92;
		one(x, y, r);
		many(6, (i) => { const e = i * 0.5 - 2.1 + near(0.3), d = r * (0.5 + rnd() * 0.36), q = r * (0.24 + rnd() ** 2 * 0.34); if (light(x + cos(e) * d, y + sin(e) * d) > -0.3 && y + sin(e) * d - q > -646) small.push([x + cos(e) * d, y + sin(e) * d, q]); });
		if (rnd() < 0.5) yield;
	}
	small.sort((a, b) => a[1] + a[2] - b[1] - b[2]);
	for (const q of small) one(...q);
	yield;
	for (const [x, y, r] of small) if (r > 30 && y > -470 && light(x, y) > -0.16) many(4, () => { const e = near(0.9) - 0.6; one(x + cos(e) * r * 0.75, y + sin(e) * r * 0.75, r * (0.2 + rnd() * 0.2)); });
	yield;
	// Its foot is flat and dissolves, and small rags drift off
	for (const [x, y, l] of [[-120, 10, 420], [200, 34, 330], [-430, -40, 210], [470, -150, 120], [-420, -330, 90]]) many(26, () => {
		const e = near(1), v = near(1), q = 1 - e * e;
		spot(CX + x + e * l, CY + y + v * 20 * q, 26 + rnd() * 60, 5 + rnd() * 9, near(0.06), ink(CLOUDS, (dark ? 0.36 : 0.5) - v * 0.14 + e * 0.1, 0.34 * q), near(0.1), 0.6);
	});
}
const stars = () => { if (dark) many(46, () => { const y = rnd() ** 1.6 * HZ * 0.42, r = rnd(); hit(CLOUDS, 0.7 + rnd() * 0.3, rnd() * W, y, 3 + r * 3, 2.4 + r * 2, rnd() * 3, 0.8); }); };

/* ── The ground ── */
// A heap of leaves, lit from the right
function leaves(x, y, rx, ry, t, n) {
	many(8, (i) => { const a = i * 0.8; spot(x + cos(a) * rx * 0.34, y + sin(a) * ry * 0.34, rx * 0.5, ry * 0.5, 0, ink(TREES, 0.1 + rnd() * 0.07), 0.8, 0.4); });
	many(n, (i) => {
		const rim = i % 3 < 1, a = rnd() * TAU, d = rim ? 0.75 + rnd() * 0.3 : rnd() ** 0.5 * 0.9, u = cos(a) * d, v = sin(a) * d, q = clamp((u * 0.75 - v * 0.75 + 0.35) * 0.62, 0, 1), z = 4 + rnd() * 6 + min(rx, ry) * 0.05;
		hit(TREES, t * q * (0.4 + 0.9 * noise(x / 9 + u * 5, v * 5)) + 0.07 + rnd() * 0.14, x + u * rx, y + v * ry, z * (rim ? 1.9 : 1.4), z * 0.66, rim ? a + near(1.1) : rnd() * 3, 0.3 + q * 0.6, near(0.9));
	});
}
// A round tree on its trunk. x, y: its foot
function tree(x, y, h, t, wd) {
	const k = h / 200;
	for (const e of [-1, 0, 1]) many(7, (i) => hit(TREES, e > 0 ? 0.5 * t : 0.1, x + e * 4 * k + sin(i) * 2 + e * max(0, i - 4) * 5 * k, y - i * 13 * k, 26 * k, 6 * k, 1.57 - e * 0.1 * i / 5, 0.7));
	many(9, (i) => { const a = i * 2.4, d = i ? 0.3 + rnd() * 0.3 : 0; leaves(x + cos(a) * d * h * 0.46 * wd, y - h * 0.62 + sin(a) * d * h * 0.44, h * (0.16 + rnd() * 0.08) * wd, h * (0.14 + rnd() * 0.06), t, 60 + h * 0.5); });
}
const mid = (t) => W * (0.28 - 0.05 * t) + sin(t * 6.2 + 1.2) * (70 + 170 * t), width = (t) => 4 + t * 96 + 16 * t * sin(t * 21);
const bank = (x) => HI - 62 - 46 * smooth(W * 0.34, 0, x) - 34 * smooth(W * 0.7, W, x) + 22 * noise(x / 120, 4);
function* land() {
	const D = HI - HZ;
	// Hills in the haze, then a far wood, each row a little darker
	many(3, (i) => {
		const p = [[-20, HZ + 20]];
		for (let x = -20; x <= W + 20; x += 7) p.push([x, HZ + 4 - (i ? 10 + 26 * (2 - i) + 26 * noise(x / 60, i * 5) * (1.4 - 0.5 * i) + 15 * noise(x / 13, i) : 50 + 74 * noise(x / 420, 8))]);
		both([...p, [W + 20, HZ + 20]], fade(c, 0, HZ - 110, 0, HZ, HILLS, [[0, (dark ? [0.5, 0.3, 0.06] : [0.7, 0.4, 0.1])[i], 1], [1, 1, 1]]), i ? 1.5 : 0.1, 0.3);
	});
	yield;
	both([[0, HZ], [W, HZ], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HI, GRASS, dark ? [[0, 0.5], [0.3, 0.36], [1, 0.1]] : [[0, 0.74], [0.35, 0.56], [1, 0.26]]), 0, 0.5);
	// Swells of the meadow: the low light skims their tops and leaves their hollows in the shade
	many(1500, (i) => {
		const t = (i / 1500) ** 1.5, x = rnd() * W, y = HZ + 3 + t * D, s = sin(t * 15 + noise(x / 330, t * 3) * 7), z = 12 + t * 66;
		spot(x, y, z, 1.6 + t * 8, near(0.05), ink(GRASS, (dark ? 0.5 : 0.66) - t * 0.3 + s * (dark ? 0.24 : 0.16) + near(0.07), 0.7), near(0.25), 0.4 + rnd() * 0.5);
	});
	yield;
	// A brook winds through the meadow and carries the color of the sky
	many(420, (i) => {
		const t = (i % 210 / 210) ** 1.6, e = i > 209, y = HZ + 10 + t * D, w = width(t);
		spot(mid(t) + near(w * 0.3), y - (e ? 0 : 4), w * (e ? 0.8 + rnd() * 0.3 : 1.25), 1.6 + t * 5, 0, e ? ink(SKYS, (dark ? 0.94 - t * 0.66 : 0.7 - t * 0.66) + near(0.09), 0.9) : ink(GRASS, 0.05, 0.5), 0, e ? 0.5 : 0.3);
	});
	yield;
}
function* wood() {
	// Trees in small groups, larger toward both sides. The balloon has the sky above the right ones to itself
	for (const [x, n, l] of [[0.33, 16, 0.07], [0.47, 9, 0.05], [0.6, 15, 0.08], [0.74, 17, 0.07]]) many(n, (i) => { const e = near(1), r = (12 + rnd() * 24) * (1.1 - e * e * 0.7); leaves(W * (x + e * l), HZ + 14 - r * 0.8, r * (0.9 + rnd() * 0.7), r, dark ? 0.6 : 0.75, 46); });
	yield;
	for (const [x, d, h, k] of [[6, 26, 272, 1], [112, 20, 150, 1.25], [196, 30, 236, 0.86], [282, 24, 132, 1.3], [352, 22, 78, 1.1]]) { tree(x, HZ + d, h, 0.95, k); yield; }
	for (const [x, d, h, k] of [[396, 18, 70, 1.3], [318, 20, 118, 1.2], [226, 24, 176, 0.9], [128, 26, 150, 1.25], [24, 32, 250, 1]]) { tree(W - x, HZ + d, h, dark ? 0.8 : 0.9, k); yield; }
	for (const [a, n] of [[-20, 330], [W - 360, 380]]) many(24, () => { const r = 12 + rnd() * 18; leaves(a + rnd() * n, HZ + 30 - r * 0.5, r * 2, r * 0.8, dark ? 0.6 : 0.8, 50); });
}
// Grass: fine far away, in tufts close by, with pale seed heads along the edge
function turf() {
	const D = HI - HZ;
	many(3600, (i) => {
		const t = (i / 3600) ** 1.3, x = rnd() * W, s = sin(t * 15 + noise(x / 330, t * 3) * 7), z = 5 + t * 24;
		if (abs(x - W * 0.25) < 330 && t < 0.9 && rnd() < 0.55) return;
		hit(GRASS, (dark ? 0.5 : 0.68) - t * 0.3 + s * 0.24 + near(0.13), x, HZ + 6 + t * D, z * (0.7 + rnd() * 0.6), 1.8 + t * 2.6, -1.57 + near(0.6), 0.6, near(0.8));
	});
	// Glints on the brook, and grass that hangs over its banks
	many(150, () => { const t = rnd() ** 1.4, w = width(t); hit(SKYS, (dark ? 1 : 0.95) - t * 0.25, mid(t) + near(w * 0.8), HZ + 10 + t * D, 8 + t * 50 * rnd(), 1.8 + t * 1.6, near(0.04), 0.9); });
	many(520, (i) => { const t = (i / 520) ** 1.3, e = i % 2 ? 1 : -1; hit(GRASS, (dark ? 0.24 : 0.4) + rnd() * 0.3 - t * 0.14, mid(t) + e * width(t) * (1 + near(0.16)), HZ + 8 + t * D, 7 + t * 40 * (0.5 + rnd()), 2 + t * 3, -1.57 + near(0.6), 0.7, near(0.8)); });
}
function edge() {
	many(W * 0.8, (i) => {
		const d = i / W / 0.8, x = rnd() * W, y = bank(x) + d * 90, s = 0.7 + d * 0.5;
		hit(GRASS, (dark ? 0.44 : 0.56) - d * 0.36 + (noise(x / 40, d * 4) - 0.5) * 0.5 + x / W * 0.12 + near(0.1), x, y, (44 + rnd() * 50) * s, (3.4 + rnd() * 2.6) * s, -1.57 + near(0.5), 0.75, near(0.9));
	});
	// Meadow flowers: a stalk, and a flat head of small pale dabs
	many(54, (i) => {
		const e = rnd() ** 1.3 * 0.3, x = i % 2 ? W * e : W * (1 - e), h = 50 + rnd() * 90, y = bank(x) - h * 0.6, q = near(0.2), s = 0.7 + rnd() * 0.5;
		hit(GRASS, dark ? 0.5 : 0.3, x - q * h * 0.4, y + h * 0.5, h, 2.4, 1.57 + q, 0.7, q);
		many(13, () => { const u = near(1), l = 19 * s; hit(i % 5 ? CLOUDS : REDS, (i % 5 ? dark ? 0.6 : 0.9 : 0.6) + u * 0.2 + near(0.1), x + u * l, y - (1 - u * u) * 9 * s + near(4), 7 * s, 5 * s, near(1), 1); });
	});
}

/* ── The balloon ── */
// The envelope, measured on its own sheet: BX its middle, BT its top, BR its radius, BH its height
const BX = 290, BT = 40, BR = 240, BH = 560, GORE = TAU / 24;
const wide = (v) => { const t = (v - 0.42) / 0.58; return t < 0 ? sqrt(max(0, 1 - (t * 1.381) ** 2)) : 0.19 + 0.81 * (1 - t ** 1.75) * (1 - 0.09 * sin(PI * t) ** 2); };
// A point on it: v from the top (0) to the mouth (1), a around it. We look up at it, so its rings bow upward
const on = (v, a) => { const r = wide(v) * BR; return [BX + r * sin(a), BT + BH * v - 0.13 * r * cos(a)]; };
const along = (v, a) => { const p = on(v - 0.01, a), q = on(v + 0.01, a); return atan2(q[1] - p[1], q[0] - p[0]); };
// The color there: every gore swells between its seams
function silk(v, a) {
	const u = a / GORE + 40.3, i = floor(u), g = u - i - 0.5, e = a + g * 0.62, ny = clamp((0.4 - v) * 2.2, -0.66, 0.97), nh = sqrt(1 - ny * ny);
	const l = max(0, dark ? nh * sin(e) * 0.8 + ny * 0.24 + nh * cos(e) * 0.5 : nh * sin(e) * 0.66 + ny * 0.56 + nh * cos(e) * 0.5);
	// Folds run up from the mouth, and the cloth pulls between the seams
	const fold = 0.15 * smooth(0.66, 0.98, v) * sin(a * 31 + 3 * noise(v * 9, i)) + (noise(v * 24 + i * 7.3, g * 2.6 + i) - 0.5) * 0.15 * smooth(0.25, 0.75, v);
	const t = (dark ? 0.2 + 0.56 * l : 0.27 + 0.5 * l) + 0.24 * l ** 7 + fold + (hash(i, 3) - 0.5) * 0.06 - 0.2 * smooth(0.36, 0.5, abs(g)) * (0.5 + l * 0.5);
	// The shaded side takes the blue of the sky, the foot the light of the burner
	const cool = smooth(0.15, 1, -sin(a)) * 0.5 + smooth(0.3, -0.66, ny) * 0.16 * smooth(0.4, -0.4, sin(a)), warm = (dark ? 0.62 : 0.2) * exp((v - 1) * 4.2) * (0.5 + 0.5 * cos(a));
	return mix(mix(tone(REDS, t), tone(COOLS, 0.25 + fold), clamp(cool * (1 - l) * 0.8, 0, 0.5)), tone(FIRE, 0.25 + 0.5 * v + fold), warm);
}
function envelope() {
	const N = 40, M = 84;
	// The open mouth first, seen from below
	const [x, y] = on(1, 1.57); spot(x - BR * 0.19, y, BR * 0.19, BR * 0.05, 0, ink(dark ? FIRE : REDS, dark ? 0.5 : 0.06), 0, 0.3);
	many(N, (j) => many(M, (k) => {
		const v = j / N, a = (k / M - 0.5) * PI, w = v + 1.3 / N, b = a + 1.3 * PI / M;
		both([on(v, a), on(v, b), on(min(1, w), b), on(min(1, w), a)], css(silk(v + 0.5 / N, a + 0.02)), along(max(0.02, v), a), 0.6 + 0.3 * sin(a));
	}));
}
function seams() {
	many(2600, () => { const v = 0.01 + rnd() * 0.98, a = asin_(near(0.99)), p = silk(v, a), l = (p[0] + p[1]) / 400, k = 1 + near(0.1); hit(p.map((q) => q * k), 0, ...on(v, a), 20 + rnd() * 40 * wide(v), 4 + rnd() * 6 * wide(v), along(v, a) + near(0.06), 0.1 + l * 0.5, near(0.2)); });
	// Seams: a dark thread, and the light that catches on it
	for (let i = -7; i < 8; i++) {
		const a = (i - 0.3) * GORE;
		if (abs(a) < 1.54) many(34, (j) => { const v = (j + 0.5) / 34, p = silk(v, a + 0.1 * GORE), q = along(v, a), n = on(v, a), s = BH / 34 * 1.5; hit(mix(p, tone(REDS, 0), 0.55), 0, ...n, s, 2.4, q, 0.25); hit(mix(p, tone(REDS, 0.86), 0.2 + 0.2 * sin(a)), 0, n[0] + 2.6, n[1], s, 1.8, q, 0.4); });
	}
	// Tapes around it, hardly to be seen
	for (const v of [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84]) many(64, (k) => { const a = ((k + 0.5) / 64 - 0.5) * 3.1, p = on(v, a), q = on(v, a + 0.05); hit(mix(silk(v, a), tone(REDS, 0.1), 0.24), 0, ...p, 18 * wide(v) * max(0.2, cos(a)), 2, atan2(q[1] - p[1], q[0] - p[0]), 0.4); });
	// Light along the right rim, blue along the left one
	many(70, (i) => { const v = 0.05 + i / 70 * 0.9, r = on(v, 1.53), l = on(v, -1.53); hit(REDS, (dark ? 0.9 : 0.86) - abs(v - 0.34) * 0.5 + near(0.06), r[0] - 2, r[1], 20, 4.5, along(v, 1.53), 1); hit(mix(tone(COOLS, 0.4), tone(REDS, 0.3), 0.4), 0, l[0] + 3, l[1], 22, 3, along(v, -1.53), 0.2); });
	// The mouth has a hem
	many(30, (k) => { const a = (k / 29 - 0.5) * 3, p = on(1, a); hit(REDS, 0.3 + 0.4 * max(0, sin(a)), p[0], p[1] + 2, 8, 6, 0.13 * a, 1); });
}
const asin_ = (v) => atan2(v, sqrt(1 - v * v));
// Ropes, burner, basket and the one who flies it. Its sheet hangs from the mouth at 90, 10
function car() {
	const b = (p, t, x, y, l, w, q = 0, e = 0) => hit(p, t, 90 + x, y, l, w, q, 1, e), rope = (x0, y0, x1, y1, t, w = 2) => b(WOODS, t, (x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.1, w, atan2(y1 - y0, x1 - x0));
	for (const [a, z, t] of [[-44, -31, 0.2], [-20, -13, 0.16], [20, 13, 0.3], [44, 31, 0.6]]) { rope(a, 8, z * 1.1, 62, t); rope(z * 1.1, 62, z * 1.15, 130, t, 2.4); }
	// The burner in its frame
	for (const x of [-9, 9]) { b(WOODS, 0.1, x, 52, 20, 7, 1.57); b(WOODS, 0.9, x + 2, 52, 16, 2, 1.57); } rope(-35, 62, 35, 62, 0.3, 4); rope(-35, 60, 35, 60, 0.8, 1.6);
	// Coat, scarf, head, hat; one hand at the rope
	many(5, (i) => b(COOLS, i * 0.06, -12 + i * 4, 122, 30, 7, 1.5)); b(COOLS, 0.16, 3, 108, 22, 9, -0.5); b(WOODS, 0.8, 12, 101, 7, 6);
	b(WOODS, 0.66, -4, 98, 13, 11, 1.5); b(WOODS, 0.9, 0, 98, 9, 4, 1.5); b(FIRE, 0.6, -4, 107, 17, 5, 0.1); b(FIRE, 0.5, -13, 112, 15, 4, 0.9); b(WOODS, 0.06, -5, 92, 25, 4, 0.05); b(WOODS, 0.14, -5, 88, 14, 9);
	for (let y = 134; y < 192; y += 7) b(WOODS, 0.14, 0, y + 3, 72 - (y - 134) * 0.12, 10);
	// Wicker: rows that go over and under, round to both sides
	many(11, (j) => many(13, (i) => { const u = i / 6 - 1, y = 134 + j * 5.2, w = 38 - j * 0.5; b(WOODS, (dark ? 0.34 : 0.44) + u * 0.27 + ((i + j) % 2 ? 0.15 : -0.13) + near(0.05), u * w, y + (1 - u * u) * 5, 8.5, 4.6, 0.12 * -u, 0.5); }));
	for (const [y, w, t] of [[130, 41, 0.5], [194, 34, 0.2]]) many(11, (i) => { const u = i / 5 - 1; b(WOODS, t + u * 0.3, u * w, y + (1 - u * u) * 5, 13, 7.5, -0.14 * u); });
	// Bags of sand
	for (const x of [-36, -12, 15, 35]) { b(WOODS, 0.3 + x / 160, x, 152, 20, 11, 1.57); b(WOODS, 0.62 + x / 160, x + 3, 151, 13, 4, 1.57); b(WOODS, 0.1, x, 141, 8, 3); }
}
// A torn scrap of cloud, soft all around
const scrap = () => many(190, () => { const e = near(1), v = near(1), q = (1 - e * e) * (1 - v * v); spot(260 + e * 200, 88 + v * 30 - e * 12 - 52 * noise(e * 3.4 + 9, 2) * (1 - e * e), 24 + rnd() * 60 * q, 5 + rnd() * 16 * q, -0.06, ink(CLOUDS, (dark ? 0.72 : 0.9) - v * 0.26, 0.5 * q), -0.06 + near(0.3), 0.8); });

const SOFT = (d) => [40, 14, 4, 0.9, 0.2, 0.06, { boil: 0, soft: 0.35, light: d ? [0.42, 0.7] : [0.8, 0.95], wet: 0.5 }];
oil({
	picture(d, w) {
		[SKYS, CLOUDS, GRASS, TREES, REDS, COOLS, FIRE, WOODS, HILLS] = d ? DUSK : DAY; W = w; dark = d;
		HZ = HI - 250 - (HI - 1300) * 0.1; CX = HI > 2e3 ? W * 0.3 : W * 0.178; CY = HZ - 165;
		return {
			ground: d ? '3a3450' : 'c0b694',
			light: { angle: d ? 2.65 : 2.4, relief: d ? 0.95 : 0.6, reach: d ? 420 : 760 },
			sheets: [
				{ name: 'sky', solid: true, live: true, h: HZ + 40, coats: [{ paint: sky, passes: [[170, 44, 3, 0.4, 0.45, 0.09], [96, 22, 2.6, 0.7, 0.45, 0.09], [48, 9, 1.8, 0.9, 0.45, 0.09], [64, 24, 5, 0.5, 0.15, 0.05, { soft: 0.5, wet: 0.5, light: d ? [0.42, 0.72] : [0.8, 0.96] }], SOFT(d)] }, { dabs: stars }] },
				{ name: 'land', y: HZ - 150, h: HI - HZ + 150, coats: [{ detail: 1, paint: land, passes: [[70, 11, 3, 0.5, 0.06, 0.14, { mask: 1 }], [34, 5, 2.6, 0.9, 0.12, 0.2], [18, 3.6, 2, 1, 0.2, 0.16, { fine: 1 }]] }, { dabs: turf }] },
				{ name: 'wood', y: HZ - 270, h: 330, coats: [{ detail: 1, paint: wood, passes: [[20, 8, 3, 0.5, 0.5, 0.2, { mask: 1 }]] }] },
				{ name: 'edge', y: HI - 260, h: 260, coats: [{ dabs: edge }] },
				{ name: 'wisp', sprite: true, w: 520, h: 140, coats: [{ paint: scrap, passes: [[60, 14, 4, 0.8, 0.15, 0.06, { mask: 1 }]] }] },
				{ name: 'car', sprite: true, w: 180, h: 220, coats: [{ dabs: car }] },
				{ name: 'ball', sprite: true, w: 580, h: 640, coats: [{ detail: 1, paint: envelope, passes: [[40, 9, 4, 0.5, 0.05, 0.1, { mask: 1 }], [26, 5, 3, 0.8, 0.07, 0.12, { mask: 1 }]] }, { dabs: seams }] }
			]
		};
	},
	// Z[0]: 1 in Dark, run of the mist, its strength, height of the horizon. Z[1]: light in the balloon, its shadow x, y, strength. Z[2]: wind
	// Kinds: 1 sky, 2 ground, 3 trees, 4 grass close by, 9 the balloon
	move: `if(k==4.){float u=clamp((Y.y-p.y)/150.,0.,1.2);return u*u*vec2(8.*sin(Z[2].x*.9+p.x*.009)+4.*sin(Z[2].x*2.+p.x*.03),0);}
if(k>8.){float v=clamp(q.y*1.14-.07,0.,1.);return vec2(1.6*sin(v*17.-Z[2].x*3.)*v*v,0);}return vec2(0);`,
	tint: `float D=Z[0].x,l=dot(c,vec3(.3,.6,.1));
if(k>8.){float v=clamp(q.y*1.14-.07,0.,1.),g=Z[1].x*exp((v-1.)*mix(4.5,1.5,min(1.,Z[1].x)))*(1.-.55*pow(abs(q.x*2.-1.),2.));
return mix(c*(1.+g*vec3(1.3,1.1,.5))+g*vec3(.34,.13,.01),vec3(1.,.8,.4),.45*g*g*v);}
if(k==2.||k==4.){vec2 e=(p-Z[1].yz)/vec2(330.,62.);float s=Z[1].w*smoothstep(1.15,.5,length(e)+.35*(ns(p*.02)-.5));
c=mix(c*(1.-.55*s)+vec3(.01,.05,.07)*s,c*(1.+vec3(1.5,.8,.4)*s)+vec3(.27,.07,.03)*s,D);G=.65*s;}
if(k>1.&&k<5.){float H=p.y-Z[0].w,b=k==3.?.75*smoothstep(-110.,20.,H):exp(-pow((H-20.)/mix(60.,120.,smoothstep(0.,90.,H)),2.)),m=ns(vec2(p.x*.0026-Z[0].y,p.y*.014+Z[0].y*.3))*.6+ns(vec2(p.x*.008-Z[0].y*1.8,p.y*.034))*.4;
c=mix(c,mix(vec3(.98,.96,.9),mix(vec3(.47,.48,.64),vec3(.95,.72,.58),smoothstep(.1,1.,p.x/Y.x)*.8),D)+(l-.4)*.14,min(.92,Z[0].z*b*smoothstep(.24,.66,m)));}
return c;`,
	change(o, state, ended) { if (state === 'writing') shade = 0; if (ended === 'done') many(7, (i) => birds.push([W * 0.05 + i * 34, HZ - 190 - hash(i, 1) * 50, i * 1.3, -i * 0.25])); },
	frame(o) {
		const dt = o.dt, Z = o.Z, own = take(), phone = HI > 2e3, done = smooth(0.1, 0.9, o.since) * (1 - smooth(6.5, 9, o.since));
		// Thinking: it swings like a slow bell. Writing: it climbs. Then the burner flares and it comes down again
		swing += dt * (0.5 + o.think * 0.75); drift += dt * (0.014 + o.think * 0.02);
		lift += (o.write - lift) * min(1, dt * (o.write > lift ? 0.3 : 0.24));
		glow += ((dark ? 0.24 + 0.05 * sin(o.T * 0.9) : 0.02) + o.think * 0.16 * (1 + sin(o.T * 1.5)) + done * (0.86 + 0.14 * sin(o.T * 5)) - glow) * min(1, dt * 2.4);
		const room = W - o.hi, s = BALLOON_SIZE * (phone ? 0.72 : room < 250 ? 0.8 : min((room - 20) / 540, 0.98)), sway = SWAY * (0.012 + o.think * 0.085) * sin(swing * 1.35);
		const x = (phone ? W * 0.86 : min(o.hi + room * 0.52, W - 256 * s)) + 9 * sin(o.T * 0.23) + SWAY * o.think * 26 * sin(swing * 1.35 + 0.5), y = (phone ? 100 : HZ * 0.43 - 350 * s) + 8 * sin(o.T * 0.37) - CLIMB * lift * (phone ? 50 : 84) + 46;
		shade = (shade + dt * (0.03 + o.write * 0.055)) % 1;
		const sx = W * (1.15 - shade * 1.3);
		Z.set([+dark, drift, MIST * (0.8 + o.think * 0.3), HZ, glow * GLOW, sx, HZ + 120 + 20 * sin(shade * 9), smooth(0.05, 0.9, o.write) * (dark ? 0.8 : 1), o.T]);
		o.repaint('sky', SOFT(dark), 7);
		o.draw('sky', 1);
		fly(o);
		o.draw('land', 2); o.draw('wood', 3); people(o, done);
		pass(o, x, y, s, 0);
		// Where the mouth is, once the whole swings around its middle
		const m = BH * 0.5 * s, at = (a, b) => [x + (a * cos(sway) - b * sin(sway)) * s, y + m + (a * sin(sway) + b * cos(sway)) * s], foot = at(0, BH * 0.5);
		const hang = sway * 1.5 + 0.02 * sin(o.T * 0.8);
		o.draw('car', 0, ...foot, hang, s, 90, 10);
		o.draw('ball', 9, x, y + m, sway, s, BX, BT + BH * 0.5);
		flame(o, foot, hang, s, max(done, o.think * smooth(0.55, 0.9, sin(o.T * 1.5)) * 0.7));
		pass(o, x, y, s, 1);
		o.draw('edge', 4);
		marks = own;
	}
});
// The burner's flame, up into the mouth
function flame(o, [x, y], a, s, k) {
	if (k < 0.03) return;
	for (const e of [-1, 1]) many(5, (i) => { const h = 52 - i * 7, w = 15 - i * 2.4, n = sin(o.T * 17 + i * 2 + e) * 2; hit(FIRE, 0.3 + i * 0.17, x - sin(a) * 26 * s + (e * 8 + n) * s, y + (36 - h * 0.5 * k) * s, h * k * s, w * s, -1.57 + a, 1, n * 0.1); });
	o.dabs(take());
}
// Scraps of cloud sink past while it climbs
function pass(o, x, y, s, front) {
	wisp += o.dt * 0.5 * (0.01 + o.write * 0.085);
	const a = WISPS * smooth(0.1, 0.8, o.write);
	if (a > 0.02) many(5, (i) => {
		const t = (wisp + i * 0.2) % 1, k = i % 2;
		if (k === front) o.draw('wisp', 0, i === 2 || i === 3 ? o.left + (o.lo - o.left) * (i === 2 ? 0.4 : 0.62) : x + (i - 2) * 125 * s, -80 + t * HZ * 0.95, 0.03, s * (0.8 + hash(i, 1) * 0.3), 260, 70, a * smooth(0, 0.15, t) * smooth(1, 0.7, t) * (front ? 0.66 : 0.9));
	});
}
// Two on the meadow look up: a grown-up and a child, and a dog. They wave when it comes down
function people(o, done) {
	const x = HI > 2e3 ? W * 0.3 : clamp(o.left + (o.lo - o.left) * 0.62, 480, 700), y = HZ + 74, b = (p, t, a, h, l, w, q = 1.57, e = 0) => hit(p, t, x + a, y - h, l, w, q, 0.9, e);
	const arm = (p, a, h, l, up) => { const q = lerp(1.4, -1.05 + 0.4 * sin(o.T * 7 + a), up); b(p, 0.16, a + cos(q) * l * 0.5, h - sin(q) * l * 0.5, l, 4, q); b(WOODS, 0.8, a + cos(q) * l, h - sin(q) * l, 4, 4); };
	// Long shadows to the left
	many(6, (i) => b(GRASS, 0.05, -12 - i * 11, -i * 0.9 - 1, 30, 6 - i * 0.6, -0.08)); many(4, (i) => b(GRASS, 0.05, 24 - i * 8, -2 - i, 20, 4, -0.08));
	// A long coat and a hat with a brim, seen from behind
	for (const e of [-3, 3]) b(WOODS, 0.04, e, 8, 18, 5); many(5, (i) => b(WOODS, 0.06 + i * 0.09, -6 + i * 3, 33 - abs(i - 2), 38 - abs(i - 2) * 3, 4.6, 1.57 + (i - 2) * -0.05)); arm(WOODS, 6, 48, 22, done); b(WOODS, 0.05, -8, 38, 22, 4.4, 1.66);
	b(WOODS, 0.5, 0, 55, 7, 7); b(WOODS, 0.14, 0, 59, 9, 8); b(WOODS, 0.75, 0, 61, 19, 3.4, -0.1); b(WOODS, 0.62, 0, 64, 10, 6, -0.1);
	// The child in a red jacket
	for (const e of [32, 36]) b(WOODS, 0.06, e, 6, 14, 4); many(3, (i) => b(REDS, 0.3 + i * 0.16, 31 + i * 3, 20, 18, 4.4)); b(WOODS, 0.2, 34, 33, 8, 7.5); b(WOODS, 0.5, 36, 34, 5, 3); arm(REDS, 37, 26, 14, max(done, o.write * 0.9));
	// The dog sits
	b(WOODS, 0.34, 64, 10, 22, 10, 1.25); b(WOODS, 0.7, 67, 12, 16, 4, 1.25); b(WOODS, 0.3, 68, 24, 13, 8, -0.3); b(WOODS, 0.12, 63, 26, 8, 4, 1.2); b(WOODS, 0.3, 54, 3, 14, 4, 0.3 + 0.3 * sin(o.T * (3 + done * 9)));
	o.dabs(take());
}
// Birds rise from the trees when an answer is done, and now and then a few cross the sky
function fly(o) {
	if (BIRDS_EVERY > 0 && !o.reduced && (rest -= o.real) < 0) { many(4, (i) => birds.push([-40 - i * 50, HZ * 0.55 + hash(i, 1) * 70, i * 2, 0])); rest = BIRDS_EVERY; }
	birds = birds.filter((b) => {
		if ((b[3] += o.dt) < 0) return true;
		b[0] += o.dt * 74; b[1] -= o.dt * (24 + 14 * sin(b[3] * 0.5 + b[2]));
		const w = sin(b[3] * 8 + b[2]) * (sin(b[3] * 0.9 + b[2]) > -0.4 ? 1 : 0.2);
		for (const e of [-1, 1]) hit(TREES, 0.02, b[0] + e * 11, b[1] - w * 6, 27, 6.5, e * (-0.3 - w * 0.55) + (e < 0 ? PI : 0), 0.8, e * 0.6);
		hit(TREES, 0, b[0], b[1] + 1, 19, 6, -0.15);
		return b[1] > -40 && b[0] < W + 60;
	});
	o.dabs(take());
}
