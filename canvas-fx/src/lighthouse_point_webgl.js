/**
 * Title: Lighthouse Point (WebGL)
 * Description: An oil painting of a lighthouse above the sea. Its lamp pulses while the AI thinks, its beam sweeps while it writes, and then it rests on a boat.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const BEAM         = 1;    // how bright the beam is (0-2)
const BEAM_TURN    = 1;    // how fast the beam turns (0-3)
const SWELL        = 1;    // glitter of the sea, rocking of the boat (0-2)
const WIND         = 1;    // wind in the grass and the washing (0-2)
const RELIEF       = 1;    // how thick the paint looks (0-2)
const CANVAS_WEAVE = 1;    // canvas that shows (0-2)
const TEXT_CALM    = 0.9;  // calm behind the text, with Calm Chat on (0-1)
const GULLS        = 6;    // gulls on the rocks (0-9)
const GULLS_EVERY  = 45;   // seconds between flights, 0 for none (0-300)
const FLOWERS      = 90;   // sea pinks in the grass (0-200)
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
uniform vec4 M;
void main(){vec2 p=(M.z>0.?R.xy:O.xy)+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=O.w>7.?c.a:0.;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
	sky: '0a1230 111d48 1e2f68 3a4080 6c5688 b06c88 ea9482', cloud: '1a2149 2f3464 4d4875 7a5a80 b07684 dc9686 f4ba98 ffe0c0', sea: '081530 0e2548 173c5e 32587a 6f6a8c b77e88 f0b090',
	green: '070f14 0e1c1e 1b3029 35452f 6b6840 b0925c', rock: '0f0e1e 231d36 44344c 7c5258 c48468 f6bc8c', wall: '12173a 2c3160 585884 a8828e f0b48c ffe6c0', red: '300e20 6a1e2a a83a34 e07050', slate: '0e1228 1e2544 384060 6c688a b8949c', iron: '090a18 181a30 34344e 94748a',
	lamp: 'f0902e ffc860 fff2c4', pink: '4a2048 8c4274 cc7498 f4b0b8'
};
const NOON = {
	sky: '2c78bc 468fcb 6aaad8 92c3e0 b8d8e4 d8e6e2 f5edd8', cloud: '7490bc 90a8cc b0c0d8 d0d2da ecdccc faecd2 fff8e8', sea: '0c4c70 14688a 2c8aa2 5caab6 94cacc c8e4de f6f6e6',
	green: '1a321e 2f5026 527432 84963e bab656 e6da88', rock: '443e50 6e6470 9a8a86 c6b098 f0dfbe', wall: '3c548c 6c82b0 b0bace f8e4be fff8e4', red: '7c2020 b43c2a dc6444 f09870', slate: '34425c 52647c 7c8ea0 b8c2c6', iron: '1e2636 38445a 64748a c8d0d4',
	lamp: '5c88a4 a8ccd8 fffdf0', pink: '9c3c6c d0648e ec98b0 fcd0d4'
};

let HZ, off = 0, phone, trail, C, W, K, J, dark, tx, ty, lamp, boat, rocks, sunx, theta = 0.5, flap = 0, run = 0, glow = 0, aim = [1, 0.1], rest = 14, tufts = [];
const birds = [];
// The headland is measured from the left edge, and keeps its place on the horizon
const X = (u) => u * K, Yy = (v) => HZ + (v - 862) * J, XY = (s) => s.split(' ').map((q) => { const [u, v] = q.split(',').map(Number); return [X(u), Yy(v)]; });
const TOP = [[-60, 800], [90, 782], [260, 772], [520, 768], [610, 782], [700, 818], [770, 862], [822, 896]];
const along = (l, x) => { for (let i = 1; i < l.length; i++) if (x < l[i][0]) return lerp(l[i - 1][1], l[i][1], smooth(l[i - 1][0], l[i][0], x) * 0.5 + 0.5 * (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l[l.length - 1][1]; };
const top = (x) => Yy(along(TOP, x / K) + 5 * noise(x / 40));
const BANK = [[-60, 1082], [200, 1108], [480, 1150], [760, 1212], [960, 1262], [1160, 1330]];
const bankTop = (x) => along(BANK, x / K) + 12 * noise(x / 50, 4);
// Paints go on color (c) and form (f) at once. A tone can be a list: from x, to x, then the tones between
let c, f;
const both = (pts, fill, a, th) => { shape(c, pts, fill); shape(f, pts, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
const poly = (s, l, t, a, th) => both(s, t.map ? fade(c, t[0], 0, t[1], 0, l, t.slice(2).map((v, i) => [i / (t.length - 3), v])) : ink(l, t), a, th);
const at = (x, y) => { for (const q of [c, f]) { q.save(); q.translate(x, y); q.scale(K, K); } };
let marks = [];
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0, l = marks) => l.push([x, y, a, b, q, tone(p, t), th, bend]);
const take = () => { const l = marks; marks = []; return l; };
const back = () => { c.restore(); f.restore(); };
// A broken step of stone: shaded side, face, lit top
function facet(x, y, k, t) {
	poly([[x - k * 0.5, y + k], [x - k * 0.35, y - k * 0.9], [x + k * 0.5, y - k * 0.6], [x + k * 0.45, y + k * 1.2]], C.rock, t, 1.35 + near(0.4), 0.4 + t * 0.6);
	poly([[x - k * 0.7, y + k], [x - k * 0.4, y - k * 0.8], [x - k * 0.15, y + k * 1.1]], C.rock, t * 0.3, 1.5, 0.2);
	poly([[x - k * 0.35, y - k * 0.9], [x + k * 0.5, y - k * 0.6], [x + k * 0.4, y - k * 0.35], [x - k * 0.3, y - k * 0.6]], C.rock, t + 0.2, 0.2, 1);
}

// The cloud over the sea, from back to front: x and y from its foot, radius
const PUFFS = [[190, -620, 120], [90, -560, 130], [290, -520, 170], [-20, -470, 130], [150, -440, 190], [380, -330, 200], [-140, -360, 140], [40, -310, 190], [-290, -250, 130], [230, -230, 210], [-130, -210, 180], [-440, -160, 110], [-310, -110, 150], [60, -110, 190], [-590, -80, 90], [330, -90, 170], [-470, -50, 110]];
function* sky(u, v) {
	c = u; f = v;
	const T = (q) => dark ? q ** 2.6 * 0.9 + q * 0.07 : q * 0.9;
	c.fillStyle = fade(c, 0, 0, W * 0.06, HZ + 20, C.sky, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	// The glow where the sun is, and patches of warmer and cooler blue
	for (let i = 0; i < 4; i++) puff(c, sunx, HZ + 20, (220 + i * 130) * sqrt(K), C.sky, [[0, 1, 0.4], [0.5, 0.88, 0.2], [1, 0.72, 0]]);
	if (!dark) puff(c, W - 660 * K, 90, 460 * K, C.sky, [[0, 0.66, 0.9], [1, 0.5, 0]]);
	for (let i = 0; i < 110; i++) {
		const x = rnd() * W, y = rnd() * HZ, r = 50 + rnd() * 150, t = T(max(0, y / HZ * 0.96 + near(0.2)));
		puff(c, x, y, r, C.sky, [[0, t, 0.3], [1, t, 0]]);
		blob(f, x, y, r, r * 0.5, 0.3 + near(0.4), way(0.42 + near(0.7), 0.25 + rnd() * 0.35));
	}
	yield;
	const cx = W - 350 * K, cy = HZ + 10, a = dark ? [0.84, 0.54, 0.34, 0.22] : [0.9, 0.62, 0.3, 0.1];
	// Every puff: bright toward the sun on the right, blue in the shade on its left
	const heap = (x, y, r, t, s = 0) => {
		const m = smooth(cx - 760 * K, cx - 260 * K, x) * 0.7 + 0.3;
		puff(c, x, y, r, C.cloud, [[0, a[0] + t, m], [0.45, a[1] + t, 0.9 * m], [0.78, a[2] + t + s, 0.6 * m], [1, a[3] + t + s * 1.6, 0]], 0.42, -0.36);
		blob(f, x, y, r * 0.86, r * 0.86, 0, around(f, x - r * 0.2, y + r * 0.3, -0.25, 0.75));
	};
	const all = PUFFS.map(([x, y, r]) => [cx + x * K, cy + y * K, r * K]);
	for (const [x, y, r] of all) {
		const base = (smooth(cy, cy - 640 * K, y) * 0.4 + smooth(cx - 420 * K, cx + 300 * K, x) * 0.4 - 0.42) * (dark ? 0.6 : 0.5);
		heap(x, y, r, base);
		for (let i = 0; i < 9; i++) {
			const e = near(1.2), d = r * (0.5 + rnd() * 0.34);
			heap(x + cos(e - 0.8) * d, y + sin(e - 0.8) * d, r * (0.22 + rnd() * 0.3), base + 0.1 * (1 - abs(e)) + near(0.05), 0.16);
		}
		yield;
	}
	// Haze over the sea, long thin clouds
	shape(c, [[0, HZ - 162], [W, HZ - 162], [W, HI], [0, HI]], fade(c, 0, HZ - 162, 0, HZ, C.sky, [[0, 0.9, 0], [1, 0.95, 0.6]]));
	for (const [x, y, l] of [[0.06, 590, 240], [0.36, 690, 330], [0.73, 170, 340], [0.52, 770, 420]]) for (let i = 0; i < 20; i++) {
		const d = near(l), q = 12 + rnd() * 26, yy = y * HZ / 862 + near(16) - d * 0.05;
		spot(x * W + d, yy, q * 3.4, q * 0.5, -0.05, ink(C.cloud, (dark ? 0.5 : 0.8) + near(0.16), 0.17), -0.05, 0.7);
	}
	// A far cape
	both([[0.42, -4], [0.47, 9], [0.51, 26], [0.56, 34], [0.6, 24], [0.65, 16], [0.72, -4]].map(([u, v]) => [u * W, HZ - v]), ink(C.cloud, 0.3, 0.85), 0.1, 0.4);
}
const stars = () => dark ? Array.from({ length: 46 }, () => { const y = rnd() ** 1.5 * 520 + 40; return [rnd() * W * 0.72, y, 5 + rnd() * 4, 4, rnd() * 3, tone(C.cloud, 0.8 - y / 900 + rnd() * 0.15), 1]; }) : [];

// The sea: long flat strokes, longer and darker toward the front
function sea(u, v) {
	c = u; f = v;
	both([[0, HZ], [W, HZ], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HI, C.sea, [[0, 0.66], [0.14, 0.46], [0.45, 0.27], [1, 0.05]]), 0, 0.5);
	for (let i = 0; i < 620; i++) {
		const d = rnd() ** 1.35, y = HZ + 5 + d * (HI - HZ), x = rnd() * W, g = exp(-(((x - sunx) / (110 + d * 260) / sqrt(K)) ** 2)), t = (dark ? 0.52 : 0.5) - d * (dark ? 0.44 : 0.38) + near(0.17) + g * (dark ? 0.24 : 0.3);
		spot(x, y, 26 + rnd() * 50 + d * 110, 1.8 + d * 11, near(0.05), ink(C.sea, t, 0.55), near(0.25), 0.4 + rnd() * 0.5);
	}
}
// The path of light on the water
function glints() {
	for (let i = 0; i < 560; i++) { const d = rnd() ** 1.5, x = sunx + near(1) * rnd() * (70 + d * 400) * sqrt(K), q = rnd() ** 3; hit(C.sea, (dark ? 0.96 : 1) - rnd() * 0.24 - d * 0.16, x, HZ + 4 + d * (HI - HZ), 9 + d * 16 + q * 90 * (0.3 + d), 2 + d * 3.5 + q * 4, near(0.1), 1, near(0.6)); }
	return take();
}
// A rock: dark mass, facets in the light on the right, cracks
function rock(x, y, w, h, t = 1) {
	const p = [[x - w, y + 8]];
	for (let i = 0; i <= 9; i++) { const u = i / 9 * 2 - 1; p.push([x + u * w, y - h * (1 - abs(u - 0.15) ** 1.7) * (0.84 + rnd() * 0.22)]); }
	p.push([x + w * 1.04, y + 8]);
	both(p, fade(c, x - w, y, x + w, y - h * 0.5, C.rock, [[0, 0.04], [0.5, 0.2], [1, 0.5 * t]]), 1.2, 0.6);
	c.save(); c.clip(); f.save(); f.clip();
	for (let i = 0; i < w * h / 130; i++) {
		const a = x + near(w), b = y - rnd() * h, s = (0.12 + rnd() * 0.16) * min(w, h) + 5, u = (a - x) / w, l = clamp(0.3 + u * 0.34 + (y - b) / h * 0.25 + near(0.28), 0, 1) * t;
		facet(a, b, s * 0.8, l);
	}
	back();
}
// A heap of leaves, its right side in the light
function leaves(x, y, rx, ry, t, many) {
	spot(x, y, rx * 0.85, ry * 0.85, 0, ink(C.green, 0.05), 0.8, 0.4);
	for (let i = 0; i < many * 8; i++) {
		const rim = i % 2, a = rnd() * TAU, d = rim ? 0.8 + rnd() * 0.24 : rnd() ** 0.5 * 0.85, u = cos(a) * d, v = sin(a) * d, up = clamp((u * 0.8 - v + 0.1) * 0.65, 0, 1), z = (6 + rnd() * 9) * (0.5 + min(rx, ry) / 160);
		if (v < 0.6) tufts.push([x + u * rx, y + v * ry, z * (1.1 + rim * 0.9), z * 0.6, rim ? a + near(1.1) : rnd() * 3, tone(C.green, t * up * (0.25 + 1.1 * noise(x / 9 + u * 5, v * 5)) + 0.04 + rnd() * 0.12), 0.3 + up * 0.5, near(0.9)]);
	}
}
function* land(u, v) {
	c = u; f = v;
	// The body of the headland, grass above and rock toward the sea
	const p = [[-20, HI], [-20, top(-20)]];
	for (let u = 0; u <= 822; u += 12) p.push([X(u), top(X(u))]);
	const cliff = XY('838,930 826,962 858,990 850,1030 884,1060 892,1100 930,1136 936,1172 700,1200');
	both([...p, ...cliff, [X(420), HI]], fade(c, 0, 0, X(840), 0, C.green, [[0, 0.1], [0.5, 0.3], [0.8, 0.62], [1, 0.8]]), 0.15, 0.5);
	c.save(); c.clip(); f.save(); f.clip();
	yield;
	// Bands of light and shade that follow the slope
	for (let i = 0; i < 420; i++) {
		const u = rnd() * 860, d = rnd() ** 1.2, x = X(u), y = top(x) + d * 340 * J, a = atan2(top(x + 12) - top(x - 12), 24) + d * 0.5, t = 0.2 + smooth(150, 760, u) * 0.66 + (noise(u / 90, d * 7) - 0.5) * 0.8 - d * 0.2;
		spot(x, y, (20 + rnd() * 50) * K, (4 + rnd() * 9) * K, a, ink(C.green, t, 0.6), a + near(0.5), 0.4 + t * 0.6);
	}
	// The tower's long shadow
	both(XY('410,782 540,778 300,842 60,900 -20,916 -20,872 120,842'), ink(C.green, 0.06, 0.62), 0.3, 0.2);
	// The path winds down from the door
	trail = Array.from({ length: 90 }, (_, i) => { const t = i / 89, s = 1 - t, z = (a, b, c, d) => s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; return [X(z(514, 800, 170, 480)), Yy(z(778, 830, 900, 1170)), (5 + t * 19) * K]; });
	for (const [x, y, r] of trail) for (let i = 0; i < 4; i++) { const e = near(0.9); spot(x + e * r, y + near(r * 0.4), r * (0.4 + rnd() * 0.5), r * 0.3, near(0.3), ink(C.rock, 0.5 + e * 0.15 + 0.3 * smooth(280, 640, x / K) + near(0.15), 0.8), near(0.4), 0.8); }
	yield;
	// The cliff: broken steps of stone, lit from the sea
	both(XY('822,893 770,905 742,960 716,1010 690,1080 640,1200 960,1220 940,1150 880,1040 850,960 850,900'), fade(c, X(700), 0, X(900), 0, C.rock, [[0, 0.12], [0.5, 0.3], [1, 0.55]]), 1.3, 0.6);
	for (let i = 0; i < 210; i++) {
		const d = rnd(), v = 900 + d * 280, l = lerp(770, 655, d), r = lerp(840, 940, d), u = lerp(l, r, rnd()), s = 12 + rnd() ** 2 * 44, e = (u - l) / (r - l), t = clamp(0.14 + e * 0.72 + near(0.26), 0, 1);
		facet(X(u), Yy(v), s * K, t);
	}
	back();
	yield;
	rock(...rocks[0]); rock(...rocks[1]);
	yield;
	// Wind-bent thorn bushes
	for (const [u, v, a, b] of [[20, 738, 92, 74], [-20, 690, 80, 70], [92, 772, 54, 34], [600, 790, 34, 15], [352, 782, 40, 16], [705, 838, 42, 20], [640, 930, 70, 30], [150, 985, 110, 44], [30, 1010, 90, 60]]) leaves(X(u), Yy(v), a * K, b * K, u > 400 ? 1 : 0.75, 60);
}
function grass() {
	marks = tufts; tufts = [];
	for (let i = 0; i < 3600; i++) {
		const u = rnd() * 840, d = rnd() ** 1.3, x = X(u), y = top(x) + d * 330 * J - 2, v = (y - HZ) / J + 862;
		if (u > 770 - (v - 905) * 0.45 && v > 900) continue;
		if (rnd() < 0.85 && trail.some((q) => abs(q[0] - x) < q[2] * 0.95 && abs(q[1] - y) < 8)) continue;
		const s = (0.6 + d * 0.8) * J, t = 0.2 + smooth(100, 760, u) * 0.72 + (noise(u / 70, d * 9) - 0.5) * 0.5 - d * 0.1;
		if (noise(u / 70, d * 9) > 0.25) hit(C.green, t + near(0.1), x, y, (13 + rnd() * 12) * s, 3.2, -PI / 2 + near(0.5) - 0.5, 0.5, near(0.9));
	}
	// A white fence along the edge
	for (let u = 574; u < 800; u += 15) { const y = top(X(u)), t = 0.72 + near(0.16); hit(C.wall, t, X(u), y - 11 * K, 30 * K, 5.5 * K, -PI / 2 + near(0.1), 1); if (u < 785) for (const h of [8, 19]) hit(C.wall, t - 0.12, X(u + 7), (y + top(X(u + 15))) / 2 - h * K, 23 * K, 3.4 * K, atan2(top(X(u + 15)) - y, X(15)), 0.9); }
	return take();
}

// The lighthouse and the keeper's house, measured from the tower's foot
function tower(u, v) {
	c = u; f = v;
	at(tx, ty);
	const box = (x, y, a, b, l, t, d = 1.57) => poly([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], l, t, d, 0.9);
	const pane = (x, y, a, b, on = 1) => { box(x - 4, y - 4, a + 8, b + 8, C.wall, dark ? 0.3 : 0.9); box(x, y, a, b, dark && on ? C.lamp : C.slate, dark ? (on ? 0.45 : 0.1) : 0.12); if (dark && on) box(x + 2, y + b * 0.3, a - 4, b * 0.5, C.lamp, 0.95); };
	// The house: long side in the shade, gable toward the sun
	poly('-352,10 -352,-88 -158,-88 -158,10', C.wall, [-352, -158, ...(dark ? [0.14, 0.26, 0.34] : [0.16, 0.34, 0.46])], 0.05, 0.5);
	poly('-158,10 -158,-88 -112,-166 -66,-86 -66,8', C.wall, [-158, -66, ...(dark ? [0.62, 0.78, 0.86] : [0.84, 0.95, 1])], 1.5, 0.95);
	for (const x of [-312, -140]) { box(x, -206, 26, 56, C.red, 0.34); box(x + 16, -206, 10, 50, C.red, 0.75); box(x - 3, -211, 32, 8, C.red, 0.6, 0); }
	poly('-366,-80 -326,-166 -110,-172 -154,-80', C.slate, [-340, -120, 0.25, 0.55], 1.15, 0.7);
	for (let i = 1; i < 6; i++) poly([[-326 - i * 7, -166 + i * 15], [-112 - i * 7, -171 + i * 15.5], [-113 - i * 7, -168 + i * 15.5], [-327 - i * 7, -163 + i * 15]], C.slate, 0.08, 0, 0.4);
	poly('-110,-176 -58,-82 -66,-78 -114,-164 -152,-76 -160,-80', C.slate, 0.9, 1, 1);
	for (const x of [-330, -286, -204]) pane(x, -60, 20, 32);
	box(-246, -62, 24, 70, C.red, 0.3); box(-240, -56, 12, 20, C.lamp, dark ? 0.3 : 0.1);
	pane(-122, -56, 20, 34); pane(-118, -116, 13, 18, 0);
	// The tower: round, so the light fades around it to the left and comes back a little at the edge
	const ramp = dark ? [0.14, 0.02, 0.05, 0.14, 0.34, 0.66, 0.92, 0.86] : [0.2, 0.02, 0.1, 0.3, 0.6, 0.88, 1, 0.96];
	poly('-76,8 -50,-436 50,-436 76,8 40,16 -40,16', C.wall, [-72, 72, ...ramp], 1.57, 0.9);
	poly('-88,14 -86,-30 -76,-40 76,-40 86,-30 88,14 40,24 -40,24', C.wall, [-88, 88, ...ramp], 1.57, 0.8);
	// Three windows climb the stairs, each in a deep niche
	for (const [x, y] of [[-16, -124], [2, -252], [-14, -384]]) { box(x - 5, y - 7, 24, 44, C.wall, dark ? 0.2 : 0.35); box(x, y, 14, 32, dark ? C.lamp : C.slate, dark ? 0.35 : 0.05); if (dark) box(x + 2, y + 8, 10, 18, C.lamp, 0.9); box(x - 6, y + 34, 27, 5, C.wall, 0.9, 0); }
	// The door, painted red, with a hood
	box(12, -64, 38, 84, C.wall, dark ? 0.42 : 0.55); box(18, -56, 26, 76, C.red, 0.4); box(36, -56, 8, 76, C.red, 0.7); poly('8,-66 30,-82 56,-66 54,-60 10,-60', C.slate, 0.55, 0.3, 1);
	// Gallery: a flaring collar, brackets, the deck
	poly('-50,-430 -54,-448 -74,-470 74,-470 54,-448 50,-430', C.wall, [-74, 74, ...ramp.map((t) => t * 0.84)], 1.57, 0.8);
	for (let i = 0; i < 7; i++) { const u = sin((i - 3) / 3 * 1.35); poly([[u * 52 - 3, -438], [u * 52 + 3, -438], [u * 72 + 4, -470], [u * 72 - 4, -470]], C.iron, 0.3 + max(0, u) * 0.4, 1.57, 0.8); }
	poly('-84,-468 84,-468 86,-480 -86,-480', C.iron, [-86, 86, 0.1, 0.25, 0.6, 1], 0, 1);
	// The watch room, the lantern with its lens, the red dome
	poly('-44,-478 -44,-514 44,-514 44,-478', C.wall, [-44, 44, ...ramp], 1.57, 0.8);
	both('-40,-514 -40,-584 40,-584 40,-514', fade(c, 0, -584, 0, -514, C.lamp, [[0, 0.2], [0.5, 0.9], [1, 0.3]]), 1.57, 1);
	spot(0, -549, 19, 27, 0, ink(C.lamp, 1), 0, 1);
	poly('-54,-582 54,-582 46,-600 34,-618 15,-632 -15,-632 -34,-618 -46,-600', C.red, [-54, 54, 0.06, 0.12, 0.3, 0.6, 1, 0.8], 1.2, 0.9);
	spot(0, -640, 11, 12, 0, ink(C.iron, 0.5), 0, 1);
	back();
}
function iron() {
	const put = (x, y, a, b, q, p, t, th = 0.9, bend = 0) => hit(p, t, tx + x * K, ty + y * K, a * K, max(2, b * K), q, th, bend);
	// Glazing bars, a diamond lattice
	for (const u of [-1, -0.62, 0, 0.62, 1]) put(u * 39, -549, 78, 4, 1.57, C.iron, u > 0.5 ? 0.75 : 0.2);
	put(0, -549, 84, 3.5, 0, C.iron, 0.3);
	// Railing around the gallery
	for (let i = 0; i < 15; i++) { const u = sin((i - 7) / 7 * 1.5); put(u * 82, -499, 42, 3.6, 1.57, C.iron, 0.3 + max(0, u) * 0.65); }
	for (const [y, b] of [[-518, 5], [-504, 3]]) { put(-42, y, 92, b, 0, C.iron, 0.25); put(42, y, 92, b, 0, C.iron, 0.8); }
	// The rod, its vane, ribs and lights on the dome
	put(0, -664, 52, 4, 1.57, C.iron, 0.3); put(9, -676, 26, 5, 0, C.iron, 0.5);
	for (const u of [-0.5, 0, 0.5]) put(u * 42, -604, 34, 3, 1.57 + u * 0.5, C.red, 0.3);
	// Panes of the house and drips of thick white on the lit side
	for (const x of [-320, -276, -194, -112]) { put(x, -44, 34, 3, 1.57, C.wall, dark ? 0.2 : 0.8); put(x, -45, 22, 3, 0, C.wall, dark ? 0.2 : 0.8); }
	for (let i = 0; i < 70; i++) { const y = -20 - rnd() * 400, q = 76 + y * 0.0585; put(q * (0.5 + rnd() * 0.44), y, 24 + rnd() * 34, 5 + rnd() * 4, 1.57 + near(0.12), C.wall, 0.86 + rnd() * 0.14, 1, near(0.4)); }
	for (let i = 0; i < 90; i++) put(lerp(-370, 110, rnd()), 9 + near(7), 12 + rnd() * 20, 4, -PI / 2 + near(0.8), C.green, 0.12 + rnd() * 0.3 + i / 500);
	return take();
}

// A small cutter that sails home, on a sheet of its own. Its pivot is at the waterline
const BX = 130, BY = 250;
function cutter(u, v) {
	c = u; f = v;
	at(BX * K, BY * K);
	poly('10,-34 14,-206 78,-226 96,-36', C.red, [0, 96, 0.3, 0.85], 1.35, 0.95);
	poly('14,-210 20,-242 72,-230', C.wall, [10, 72, 0.5, 0.95], 1, 0.9);
	poly('4,-208 -58,-34 -2,-40', C.wall, [-58, 4, 0.42, 0.9], 1.2, 0.95);
	poly('-30,-172 -108,-28 -68,-34', C.wall, [-106, -30, 0.3, 0.72], 1.1, 0.9);
	poly('-98,-26 98,-32 84,2 -70,4', C.slate, [-98, 98, 0.02, 0.4], 0, 0.8);
	poly('-100,-28 99,-34 98,-27 -98,-21', C.wall, 0.85, 0, 1);
	poly('-70,4 84,2 82,-4 -74,-3', C.red, 0.5, 0, 0.9);
	back();
}
function rig() {
	const put = (x, y, a, b, q, p, t, bend = 0) => hit(p, t, (BX + x) * K, (BY + y) * K, a * K, max(2, b * K), q, 1, bend);
	put(8, -136, 226, 6, 1.58, C.rock, 0.3); put(54, -35, 104, 5, -0.02, C.rock, 0.6); put(46, -217, 72, 5, -0.31, C.rock, 0.5); put(-104, -30, 44, 5, 0.1, C.rock, 0.5);
	for (const t of [0.28, 0.52, 0.76]) put(14 + 32 * 1, -36 - t * 180, 66 - t * 10, 2.6, -0.14, C.red, 0.15);
	for (let i = 0; i < 16; i++) put(40 + rnd() * 42, -50 - rnd() * 140, 34, 6, 1.4 + near(0.1), C.red, 0.7 + rnd() * 0.3, 0.3);
	put(82, -44, 24, 12, 1.5, C.slate, 0.1); put(81, -59, 10, 9, 0, C.rock, 0.7); put(81, -64, 15, 4, 0, C.red, 0.5);
	return take();
}

// The bank close by: blades, sea pinks, a few daisies
function bank(u, v) {
	c = u; f = v;
	const p = [[-20, HI + 20]];
	for (let x = -20; x <= X(1160); x += 8) p.push([x, bankTop(x) + near(6)]);
	both([...p, [X(1160), HI + 20]], fade(c, 0, 1090, X(260), HI + 40, C.green, [[0, 0.5], [0.5, 0.28], [1, 0.03]]), -1.3, 0.6);
}
function blades() {
	const n = 1500 * K;
	for (let i = 0; i < n; i++) {
		const d = i / n, u = rnd() * 1150, x = X(u), y = bankTop(x) + d * 190 + near(12), s = (0.7 + d * 0.6) * (0.6 + 0.4 * K), t = 0.66 - d * 0.5 + smooth(200, 900, u) * 0.24 + (noise(u / 60, d * 5) - 0.5) * 0.6;
		if (y < HI + 30) hit(C.green, t + near(0.12), x, y - 14 * s, (34 + rnd() * 34) * s, (3.4 + rnd() * 2) * s, -PI / 2 - 0.3 + near(0.5), 0.7, near(0.9));
	}
	for (let i = 0; i < FLOWERS; i++) {
		const g = noise(i * 0.37) * 1.3, u = clamp(g * 1000 + near(110), 0, 1120), x = X(u), d = rnd(), y = bankTop(x) + d * 110 - 16, s = (0.8 + d * 0.8) * (0.55 + 0.45 * K), a = -PI / 2 - 0.2 + near(0.2);
		hit(C.green, 0.55, x + 4 * s, y + 20 * s, 42 * s, 2.8 * s, a, 0.6, 0.3);
		const white = i % 9 < 1;
		for (let j = 0; j < 9; j++) { const e = near(1.5), r = rnd() * 9 * s; hit(white ? C.wall : C.pink, 0.3 + sin(e) * 0.35 + rnd() * 0.25 + cos(e) * (white ? 0.4 : 0.2), x + sin(e) * r, y - cos(e) * r * 0.9 + 2, 9 * s, 5.6 * s, e - PI / 2, 1, near(0.6)); }
	}
	return take();
}

let REPAINT;
const ROUGH = [[50, 15, 3, 0.6, 0.2, 0.2, { mask: 1 }], [26, 8, 2.6, 0.9, 0.3, 0.26], [16, 4.5, 2.2, 1, 0.2, 0.16, { fine: 1 }]];
const FIT = [[40, 11, 4, 0.5, 0.08, 0.12, { mask: 1 }], [24, 6, 3, 0.9, 0.1, 0.14], [16, 3.6, 4, 1, 0.06, 0.12, { fine: 1 }]];
oil({
	picture(d, w, k) {
		C = d ? DUSK : NOON; W = w; phone = k < 0.43; K = phone ? 0.33 : k; J = phone ? 0.5 : 0.4 + 0.6 * k; HZ = phone ? 340 : 862; dark = d;
		tx = X(470); ty = Yy(770); lamp = [tx, ty - 549 * K]; boat = phone ? [W - 110, 980] : [W - 290 * K, 1010]; sunx = W - 560 * K;
		rocks = [[X(1000), Yy(1176), 62 * K, 54 * K], [X(1110), Yy(1206), 40 * K, 26 * K], [W - 120 * K, 1236, 150 * K, 92 * K], [W - 330 * K, 1262, 66 * K, 36 * K]];
		birds.length = 0;
		for (let i = 0; i < GULLS; i++) { const r = rocks[[2, 0, 2, 3, 2, 1][i % 6]], e = [-0.55, 0.1, 0.1, 0, -0.2, 0.2][i % 6]; birds.push({ u: r[0] + e * r[2], l: r[0] < X(1111), y: r[1] - r[3] * (1 - abs(e - 0.15) ** 1.7) * 0.9 - 8 * K, q: -1, p: i * 1.7, d: 0 }); }
		REPAINT = [56, 15, 4, 1.2, 0.18, 0.07, { soft: 0.35, light: d ? [0.3, 0.58] : [0.76, 0.93], wet: 0.5 }];
		return {
			ground: d ? '3c2430' : 'b8ae94',
			light: { angle: d ? 2.6 : 2.35, relief: d ? 1 : 0.6, calm: d ? null : [0.3, 0.69, 0.4, 0.6] },
			sheets: [
				{ name: 'sky', solid: true, live: true, h: HZ + 38, coats: [{ paint: sky, passes: [
					[150, 40, 3, 0.4, 0.4, 0.1], [84, 20, 2.6, 0.6, 0.4, 0.1], [44, 9, 1.6, 0.8, 0.45, 0.1],
					[110, 34, 5, 0.5, 0.12, 0.05, { soft: 0.5, wet: 0.5, light: d ? [0.32, 0.62] : [0.76, 0.95] }], REPAINT] }, { dabs: stars }] },
				{ name: 'sea', live: true, y: HZ - 8, h: HI - HZ + 8, coats: [{ paint: sea, passes: [[120, 14, 3, 0.5, 0.06, 0.14, { mask: 1 }], [70, 7, 3, 0.9, 0.08, 0.2], [34, 4, 1.6, 1, 0.1, 0.2, { fine: 1 }]] }, { dabs: glints }] },
				{ name: 'land', y: HZ - 302, h: HI - HZ + 302, coats: [{ paint: land, passes: ROUGH }, { dabs: grass }] },
				{ name: 'stone', x: W - 420 * K, y: 1100, w: 420 * K, h: 200, coats: [{ paint(u, v) { c = u; f = v; rock(...rocks[2]); rock(...rocks[3]); }, passes: ROUGH }] },
				{ name: 'tower', x: tx - 400 * K, y: ty - 700 * K, w: 530 * K, h: 740 * K, coats: [{ detail: 1, paint: tower, passes: FIT }, { dabs: iron }] },
				{ name: 'boat', sprite: true, w: 250 * K, h: 270 * K, coats: [{ detail: 1, paint: cutter, passes: FIT }, { dabs: rig }] },
				{ name: 'bank', y: 1060, w: X(1180), h: 240, coats: [{ paint: bank, passes: ROUGH }, { dabs: blades }] }
			]
		};
	},
	// Z[0]: the lamp's place, the beam's direction and length. Z[1]: strength, halo, light on the boat, run of the waves
	// Z[2]: 1 in Dark, glitter, wind. Kinds: 1 land, 2 sea, 3 sky, 4 boat, 5 tower, 6 bank
	move: `if(k!=6.)return vec2(0);float u=clamp((1300.-p.y)/210.,0.,1.);return vec2((6.*sin(p.x*.012-T*1.1)+4.*sin(p.x*.031-T*1.9))*u*u*Z[2].w,0);`,
	tint: `vec2 d=p-Z[0].xy;float r=length(d),l=dot(c,vec3(.3,.6,.1)),D=Z[2].x,h=exp(-r/110.)*.75+exp(-r/330.)*.3;
vec3 w=vec3(1.,.8,.5);
if(k==2.||k==3.){vec2 e=normalize(Z[0].zw);float L=length(Z[0].zw)*1500.,a=dot(d,e),b=abs(d.x*e.y-d.y*e.x),q=8.+abs(a)*.075,
m=exp(-b*b/(q*q))*exp(-abs(a)/L)*smoothstep(0.,40.,abs(a))*(a>0.?1.:.5)*(.75+.4*ns(p*.009-vec2(T*.12,T*.03)))*Z[1].x;
c+=mix((vec3(1.,.93,.7)-c)*.95,w*(.42+c*.7),D)*m;}
if(k==2.){float s=sin(p.x*.011+p.y*.09-Z[1].w)*.5+ns(vec2(p.x*.012+Z[1].w*.2,p.y*.05-Z[1].w*.35))*1.3-.55;
s=Z[2].y*(smoothstep(.1,.7,s)*mix(.1,.6,smoothstep(.3,.7,l)*D)-.1*smoothstep(0.,-.5,s));c*=1.+s;
c+=w*D*Z[1].z*.22*exp(-pow((p.x-Z[3].x)/170.,2.)-pow((p.y-Z[3].y-18.)/46.,2.))*(.4+l*2.);}
if(k>8.)c=c*(1.+Z[1].z*mix(.14,.75,D))+w*Z[1].z*.06*D;
if(k==8.)h*=smoothstep(-90.,-30.,-abs(d.x))*.5+.1;
if(k<9.)c+=w*h*Z[1].y*(k==1.||k==6.?.25:1.)*mix(.4,.8,D)*(.35+c);
return c;`,
	change(o, state, ended) {
		if (ended === 'done') birds.forEach((b, i) => { if (b.q < 0) { b.q = 0; b.d = 0.8 + i * 0.45; } });
	},
	frame(o) {
		const dt = o.dt, Z = o.Z, R = o.since < 11 && o.state === 'idle';
		// Beside an open sidebar the headland moves to the right, so that the tower stays in full view
		off = phone ? -88 : max(0, o.left - 90) * 0.4; lamp[0] = tx + off;
		const bx = boat[0] + 46 * K * sin(o.T * 0.021), by = boat[1] + 3 * sin(o.T * 0.7) * SWELL;
		// The beam goes around the tower. Seen from here it grows short when it points at us
		theta += dt * BEAM_TURN * (0.1 + 0.1 * o.think + 0.3 * o.write);
		let to = [cos(theta), sin(theta) * 0.14 - 0.02];
		if (R) { const a = bx - lamp[0], b = by - 90 * K - lamp[1], h = hypot(a, b); to = [a / h * 1.3, b / h * 1.3]; theta = 0.3; }
		aim = aim.map((v, i) => v + (to[i] - v) * min(1, dt * (R ? 1.1 : 2)));
		glow += ((R ? 1.15 : 0.62 + o.think * 0.3 + o.write * 0.5) - glow) * min(1, dt * 0.9);
		run += dt * (0.7 + o.write * 0.4) * SWELL;
		Z[0] = lamp[0]; Z[1] = lamp[1]; Z[2] = aim[0]; Z[3] = aim[1] + 0.0001;
		Z[4] = glow * BEAM * (dark ? 1.05 : 1); Z[5] = (0.75 + o.think * (1 + 0.8 * sin(o.T * 2.1)) + o.write * 0.3 + 0.6 * exp(-(aim[0] ** 2) * 18)) * BEAM;
		Z[6] = smooth(0.8, 2.8, o.since) * (1 - smooth(8.5, 11, o.since)); Z[7] = run * 1.3;
		Z[8] = dark ? 1 : 0; Z[9] = SWELL; Z[11] = WIND; Z[12] = bx; Z[13] = by;
		o.repaint('sky', REPAINT, 9 + o.write * 9);
		o.draw('sky', { kind: 3 });
		o.draw('sea', { kind: 2 });
		// The boat's broken reflection, then the boat
		const k = K;
		for (let i = 0; i < 44; i++) { const d = i / 44, s = sin(o.T * 1.3 + i * 2.4), t = i % 3, h = hash(i, 3); hit(t === 1 ? C.red : t ? C.cloud : C.sea, t ? 0.5 : 0.05, bx + (t === 1 ? 46 : t ? -24 : 4) * k + (s * (4 + d * 12) + (h - 0.5) * 40) * k, by + (5 + d * 130) * k, (t ? 20 + h * 46 : 120) * (1 - d * 0.6) * k, (3 + h * 4) * k, 0.05 * s, 0.7); }
		o.dabs(take());
		o.draw('boat', { kind: phone ? 4 : 9, pivot: [BX * K, BY * K], x: bx, y: by, turn: 0.022 * SWELL * sin(o.T * 0.83) - 0.02 });
		if (dark) { hit(C.lamp, 0.8, bx + 88 * k, by - 42 * k, 9 * k, 8 * k, 0); o.dabs(take()); }
		o.draw('land', { kind: 1, x: off });
		o.draw('stone', { kind: 1 });
		surf(o);
		o.draw('tower', { kind: 8, x: off });
		if (!phone) wash(o);
		gulls(o);
		o.draw('bank', { kind: 6, x: off });
	}
});
// White water climbs the rocks and slides back: a band of foam with a shaded foot, and a thinner one further out
function surf(o) {
	[[X(900), Yy(1172), 70 * K], ...rocks].forEach(([x, y, w], n) => {
		if (n < 3) x += off;
		for (let j = 0; j < 34; j++) {
			const e = (j % 17) / 8 - 1, s = sin(o.T * 0.75 + x + e * 2), q = hash(x, j), m = 1.2 - e * e, b = y + (7 + 7 * m - (s + 1) * 6 * (0.4 + q)) * K, a = (q - 0.5) * 0.5, l = (0.1 + q * 0.26) * w + 8, z = (4 + q * 6 + s * 2) * sqrt(m * w / 90), u = x + e * w * 1.06 + q * 9;
			if (j > 16) hit(C.cloud, 0.62 + q * 0.26 + s * 0.08, u, b, l, z, a, 1, q - 0.7);
			else { hit(C.sea, 0.5, u + q * 30 * K, b + (12 + s * 5) * K, l * 1.3, z * 0.5, 0, 0.7, q - 0.5); hit(C.cloud, 0.26, u, b + 5 * K, l * 1.2, z, a, 0.7); }
		}
	});
	o.dabs(take());
}
// Washing on a line beside the tower
function wash(o) {
	flap += o.dt * (1.5 + o.write * 0.5);
	const a = X(566), b = X(704), ya = top(a) - 76 * K, yb = top(b) - 74 * K;
	for (const [x, y] of [[a, ya], [b, yb]]) hit(C.rock, 0.5, x, y + 36 * K, 84 * K, 5 * K, 1.57, 0.9);
	hit(C.rock, 0.4, (a + b) / 2, (ya + yb) / 2 + 5 * K, hypot(b - a, yb - ya), 2.2, atan2(yb - ya, b - a), 0.6, 0.3);
	for (const [u, n, h, p, t] of [[0.08, 5, 50, C.wall, 0.8], [0.4, 3, 34, C.red, 0.6], [0.62, 5, 46, C.wall, 0.9]]) for (let j = 0; j < n; j++) {
		const s = WIND * (0.28 + 0.16 * sin(flap + j * 0.8 + u * 9)), x = lerp(a, b, u) + j * 7.5 * K, y = lerp(ya, yb, u + j * 0.05) + 6 * K;
		hit(p, t - 0.22 * sin(flap + j * 0.8 + u * 9), x - sin(s) * h * K / 2, y + cos(s) * h * K / 2, h * K, 14 * K, 1.57 + s, 0.9, 0.3);
	}
	o.dabs(take().map((d) => (d[0] += off, d)));
}
function gulls(o) {
	if (GULLS_EVERY > 0 && !o.reduced && birds.length && (rest -= o.real) < 0) { const b = birds[floor(rnd() * birds.length)]; if (b.q < 0) b.q = b.d = 0; rest = GULLS_EVERY * (0.6 + rnd() * 0.8); }
	const put = (x, y, a, b, q, t, bend = 0) => hit(C.wall, t, x, y, a, b, q, 1, bend);
	for (const b of birds) {
		b.x = b.u + (b.l ? off : 0);
		let s = 1.1 * sqrt(K);
		if (b.q >= 0 && (b.d -= o.dt) < 0) b.q += o.dt / 17;
		if (b.q > 1) b.q = -1;
		if (b.q <= 0) { // At rest: a body, a gray wing, a head that turns
			const e = sin(o.T * 0.23 + b.p * 3) > 0 ? 1 : -1, x = b.x, y = b.y;
			put(x + e * 9 * s, y - 7 * s, 20 * s, 9 * s, -e * 1, 0.95); put(x, y, 34 * s, 14 * s, -e * 0.25, 0.9); put(x - e * 7 * s, y - 2 * s, 30 * s, 8 * s, -e * 0.16, 0.35); put(x + e * 14 * s, y - 13 * s, 13 * s, 10 * s, 0.1, 1);
			hit(C.red, 0.9, x + e * 21 * s, y - 12 * s, 10 * s, 3.5 * s, e * 0.2, 1);
			continue;
		}
		// A wide loop over the sea, and back to the rock
		const way2 = (q) => { const r = sin(q * PI) ** 0.8, a = q * 9 + b.p; return [b.x + (cos(a) * 150 - 130 + b.p * 12) * r * K, b.y + (sin(a) * 70 - 560 + b.p * 26) * r * K]; };
		const [x, y] = way2(b.q), [u, v] = way2(min(1, b.q + 0.004)), e = u > x ? 1 : -1, a = atan2(v - y, abs(u - x) + 1) * 0.5, w = sin(o.T * 7 + b.p * 2) * (b.q < 0.25 || sin(o.T * 0.9 + b.p) > 0 ? 0.55 : 0.12) + 0.2;
		s *= 1.15;
		for (const z of [-1, 1]) {
			const q = -PI / 2 + z * (1.15 - w * 0.5), L = 30 * s, mx = x + cos(q) * L, my = y + sin(q) * L, q2 = q + z * (0.35 + w * 0.5);
			put(x + cos(q) * L / 2, y + sin(q) * L / 2, L * 1.25, 9 * s, q, z * e > 0 ? 0.95 : 0.6, z * 0.4);
			put(mx + cos(q2) * 15 * s, my + sin(q2) * 15 * s, 34 * s, 6.5 * s, q2, z * e > 0 ? 0.8 : 0.45, z * 0.3);
			put(mx + cos(q2) * 27 * s, my + sin(q2) * 27 * s, 12 * s, 4.5 * s, q2, 0);
		}
		put(x, y + 1, 34 * s, 10 * s, e * a, 0.95, 0.2); put(x + e * 16 * s, y - 2 * s + e * a * 6, 11 * s, 8 * s, 0, 1);
	}
	o.dabs(take());
}
