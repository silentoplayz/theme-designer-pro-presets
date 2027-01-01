/**
 * Title: Hay Meadow (WebGL)
 * Description: An oil painting of hay bales at the edge of a wood. The poppies nod while the AI thinks, sunlight travels over the meadow and a hare looks out while it writes, and larks rise at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const WIND         = 1;    // how far flowers and grass lean (0-2)
const SUNBEAMS     = 1;    // light that falls through the trees (0-2)
const SUN_PATCHES  = 1;    // sunlight that travels while the AI writes (0-2)
const MIST         = 1;    // mist at the edge of the wood (0-2)
const HARE         = 1;    // a hare looks out: 1 yes, 0 no (0-1)
const LARKS        = 5;    // larks that rise after an answer (0-8)
const BIRDS_EVERY  = 55;   // seconds between birds over the wood, 0 for none (0-300)
const BUTTERFLIES  = 3;    // butterflies over the flowers (0-8)
const POPPIES      = 46;   // poppies in front (0-90)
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
const tone = (s, t) => { const l = LISTS[s] || (LISTS[s] = atob(s).match(/[^]{3}/g).map((q) => [0, 1, 2].map((i) => q.charCodeAt(i)))), f = clamp(t, 0, 1) * (l.length - 1), i = min(max(0, l.length - 2), floor(f)); return l[i].map((v, k) => lerp(v, (l[i + 1] || l[i])[k], f - i)); };
const ink = (s, t = 0, a = 1) => css(tone(s, t), a);
// The same chance each time
let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const near = (v) => (rnd() - 0.5) * 2 * v;
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const noise = (x, y = 0) => { const i = floor(x), j = floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
// The form canvas: the direction of the strokes (radians) and how thick the paint is (0-1), as a color
const way = (a, thick, alpha = 1) => css([cos(a * 2) * 127 + 128, sin(a * 2) * 127 + 128, thick * 255], alpha);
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
out vec2 q;flat out vec3 a,b;flat out vec4 s;flat out float e;
uint H;
float r(){H=H*747796405u+2891336453u;uint w=((H>>((H>>28u)+4u))^H)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec4 C4(vec2 p){vec4 c=texture(C,p/R.zw);return vec4(c.xyz/max(c.a,.01),c.a);}
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
float ed(vec2 p){vec4 c=texture(C,p/R.zw);return lu(c.xyz)+c.a*.6;}
void main(){
vec2 o=vec2(float(gl_VertexID>>1)/N.y,gl_VertexID&1),p,t;float an,ln,wd,th,bd;
gl_Position=vec4(2,2,2,1);
if(G.w<0){q=vec2(o.x,o.y*2.-1.);a=vec3(-1);e=2.;s=vec4(R.zw,0,100.5);gl_Position=vec4(o*2.-1.,0,1);return;}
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
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,ha*X.z,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=q*R.zw-M.zw;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2((a*p.x-b*p.y)*M.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
void main(){vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=Y.w*c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(130.,60.,Y.y-p.y));
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k*=1.-min(1.,h.z)*Y.z;
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { hero: 0, W: 2000, K: 1, T: 0, dark: true, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16), hi: 0 };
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { boil: 1, wet: 0.4, ...more }, l = q.light || [0.4, 0.75], put = (k, ...v) => gl.uniform4f(u[k], ...v);
		gl.useProgram(u.p);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, q.boil);
		put('Q', thick, q.light ? 1 : 0, q.fine || 0, turn);
		put('V', 0, 0, 0, 1);
		put('Y', o.w2, HI, l[0], l[1]);
		put('X', s.px, q.mask || 0, s === screen ? o.hero : 0, 0);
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
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		gl.uniform4f(u.O, pivot ? x : s.x + x, pivot ? y : s.y + y, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, 0, o.hero);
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
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, slots);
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
		o.hi = band[0] + half;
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
		gl.uniform4f(u.Y, o.W, HI, 0.9, clamp((o.W - o.hi) * 0.6, 290, 430));
		gl.uniform4f(u.N, ...xyz(pic.ground || '6b4423').map((v) => v / 255), pic.dark ? 460 : 560);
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
	sky: '160c1a 27121f 46192a 742a2f ae4a30 e2803e ffc878', cloud: '2a1526 4a2030 7c3034 b44c36 e47e42 ffb35a ffd98a', tree: '05090b 0a1213 141f19 262c1b 4c4020 8c5c28 d8923e', far: '2c1c2a 412833 5e3a3a 8c5440 c47e4c',
	grass: '0b0f0c 181d12 2f2f1a 57491f 8c6a2b c8943e f4c86e', hay: '180d0c 30170f 56290f 86461a ba7028 e2a044 f9cd76 ffeeb8', cool: '17162c 332d4c 5a4a66', red: '260708 560e0c 981a12 d2371d f5683a ffab78', daisy: '3e3044 80666c cea690 ffe9cb', blue: '1c2050 4450a0 8c90d8', fur: '170e0c 38200f 6c4220 aa7238 eeb868'
};
const NOON = {
	sky: '86b6c8 a3c8ce bed8d2 d6e4d3 e9ecd2 f7f0d2 fff9e4', cloud: '9fbac2 bccec9 d6ddce eae7d1 f8efd5 fffae8', tree: '14301f 224428 395d2e 5c8038 8fa84a c5cd72 f0eaac', far: '6c9896 88aea4 a6c3b0 c3d6bb dfe7c8',
	grass: '2c4622 506630 7c8c40 a8b058 cccb7a e8e29e fcf5ca', hay: '4a2c1e 714322 9e682c c8923c e5b853 f5d57c feebb0 fffae2', cool: '4c5470 7480a0 a4b0c4', red: '641210 9c1c14 d02e1b ee4e2e fb8058 ffc4a4', daisy: '98a8b0 ccd6d4 f4f2e6 ffffff', blue: '2c3c90 5470c8 a0b4ec', fur: '3a2418 644024 966638 c89a5c f4dcaa'
};

let HZ = 830;  // the edge of the wood. Everything on the meadow is measured from there: twice as near, twice as far below
let phone, P, C, W, K, J, dark, sunx, vx, M, hero, two, far, hare, drift = 0, breeze = 0, glow = 0, rest = 9;
const larks = [], rooks = [];
const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
// Paints go on color (c) and form (f) at once
let c, f;
const both = (pts, fill, a, th) => { shape(c, pts, fill); shape(f, pts, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
const line = (x0, y0, x1, y1, wd, col, th) => { for (const q of [c, f]) { q.lineWidth = wd; q.strokeStyle = q === c ? col : way(atan2(y1 - y0, x1 - x0), th); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); } };
let marks = [], tufts = [];
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0) => marks.push([x, y, max(2, a), max(1.7, b), q, p.map ? p : tone(p, t), th, bend]);
const take = () => { const l = marks; marks = []; return l; };
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// The sky: rows of small clouds that run toward the sun, lit from below in the evening
function* sky(u, v) {
	c = u; f = v;
	const T = (q) => dark ? q ** 1.5 * 0.86 : q;
	c.fillStyle = fade(c, 0, 0, 0, HZ, C.sky, [0, 0.25, 0.5, 0.75, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	for (let i = 0; i < 5; i++) puff(c, sunx, HZ - 40, (200 + i * 190) * sqrt(K), C.sky, [[0, 1, 0.34], [0.5, 0.86, 0.18], [1, 0.66, 0]]);
	many(90, () => {
		const x = rnd() * W, y = rnd() * 860, r = 50 + rnd() * 150, t = T(max(0, y / 860 + near(0.18)));
		puff(c, x, y, r, C.sky, [[0, t, 0.26], [1, t, 0]]);
		blob(f, x, y, r, r * 0.5, 0, way(atan2(y - HZ, x - sunx) + near(0.5), 0.25 + rnd() * 0.3));
	});
	yield;
	for (let i = 0; i < 760; i++) {
		const q = (i / 760) ** 1.2, y = HZ - 100 - (1 - q) * 780, d = 1 / (1.1 - q), x = rnd() * W, g = (x - sunx) / W, z = noise((x - sunx) / 250 * d + 40, d * 5) * 0.65 + noise(x / 90 + d * 9, y / 46) * 0.35;
		if (z < 0.47) continue;
		const r = (16 + 62 * (1 - q)) * (0.5 + z) * sqrt(K), e = exp(-((g * 2.1) ** 2) - (1 - q) * 0.9), a = atan2(y - HZ, x - sunx) * 0.35 + near(0.2), s = smooth(0.47, 0.66, z);
		// Its shaded body, then the side that faces the sun
		spot(x, y, r * 1.9, r * 0.62, a, ink(C.cloud, dark ? 0.06 + e * 0.5 : 0.14 + 0.3 * q, 0.5 * s), a, 0.6);
		const t = dark ? 0.24 + e * 0.95 + near(0.1) : 0.72 + e * 0.3 + near(0.1), up = dark ? 0.34 : -0.3;
		many(6, () => { const e = near(1.5), v = near(0.4); spot(x + e * r, y + r * (up + v) + e * r * a, r * (0.3 + rnd() * 0.5) * (1.3 - abs(e) * 0.5), r * (0.1 + rnd() * 0.14), a + near(0.25), ink(C.cloud, t + near(0.12) + (dark ? v : -v) * 0.5, 0.7 * s), a + near(0.5), 0.95); });
		if (i % 90 === 0) yield;
	}
	puff(c, sunx, HZ - 66, 190 * sqrt(K), C.cloud, [[0, 1, 0.95], [0.3, 1, 0.7], [0.6, 0.84, 0.3], [1, 0.7, 0]]);
	
}

// A heap of leaves. The side toward the sun is lit, and the less the farther it is
function leaves(x, y, rx, ry, t, n, far = 0) {
	const l = far > 0.5 ? C.far : C.tree, dx = sunx - x, dy = HZ - 200 - y, h = hypot(dx, dy) + 1, lx = dx / h, ly = dy / h, air = tone(C.far, 0.3);
	many(9, (i) => { const a = i * 0.7 + near(0.4), d = i ? 0.24 + rnd() * 0.24 : 0; spot(x + cos(a) * d * rx, y + sin(a) * d * ry, rx * (0.2 + rnd() * 0.12), ry * (0.2 + rnd() * 0.12), rnd() * 3, css(mix(tone(l, 0.07), air, far)), 0.8, 0.4); });
	many(n * 0.2, () => { const a = rnd() * TAU, d = rnd() ** 0.5 * 0.56, q = (0.12 + rnd() * 0.14) * min(rx, ry), up = clamp((cos(a) * lx + sin(a) * (ly - 0.5)) * d + 0.1, 0, 1); spot(x + cos(a) * d * rx, y + sin(a) * d * ry, q * 1.4, q, rnd() * 3, css(mix(tone(l, 0.06 + up * t * 0.6 + rnd() ** 2 * 0.16), air, far)), rnd() * 3, 0.4); });
	many(n, (i) => {
		const rim = i % 2, a = rnd() * TAU, d = rim ? 0.62 + rnd() * 0.44 : rnd() ** 0.5 * 0.88, u = cos(a) * d, v = sin(a) * d, up = clamp((u * lx + v * (ly - 0.55)) * 0.8 + 0.12, 0, 1), z = (6 + rnd() * 8) * (0.55 + min(rx, ry) / 260);
		tufts.push([x + u * rx, y + v * ry, z * (rim ? 1.7 : 1.1), z * 0.62, rim ? a + near(1.1) : rnd() * 3, mix(tone(l, t * up * (0.15 + 1.5 * noise(x / 9 + u * 3, v * 3 + y / 9) ** 1.4) + 0.03 + rnd() ** 2 * 0.4), air, max(far, rnd() * (0.3 - v * 0.3))), 0.3 + up * 0.6, near(0.9)]);
	});
}
// A crown: a few dark heaps, and lighter ones around them, with gaps
function crown(x, y, rx, ry, t, far) {
	leaves(x, y, rx * 0.8, ry * 0.8, t * 0.7, 520, far);
	many(11, (i) => { const a = i * 2.4 + near(0.5), d = 0.4 + rnd() * 0.34, z = 0.24 + rnd() * 0.24; leaves(x + cos(a) * rx * d, y + sin(a) * ry * d, rx * z * 1.15, ry * z * 0.9, t * (0.75 + rnd() * 0.45), 300, far); });
}
// A trunk from its foot to its crown, and the thin light along its edge
function trunk(x, y, w, h, lean) {
	const s = x < sunx ? 1 : -1, top = x + lean * h;
	both([[x - w * 0.9, y + 6], [x - w * 0.45, y - h * 0.3], [top - w * 0.3, y - h], [top + w * 0.3, y - h], [x + w * 0.45, y - h * 0.3], [x + w * 0.9, y + 6]], ink(C.tree, dark ? 0.06 : 0.1), 1.57, 0.6);
	many(h / 9, () => { const q = rnd(), e = near(0.5); hit(C.tree, 0.1 + max(0, e * s) * 1.1 * (dark ? 1 : 0.8) + rnd() * 0.1, x + lean * h * q + e * w * (1 - q * 0.4), y - q * h, 22 + rnd() * 24, 3 + w * 0.12, -1.57 + lean + near(0.1), 0.8, near(0.3)); });
	tufts.unshift(...take());
}
function* wood(u, v) {
	c = u; f = v;
	tufts = [];
	const R = (x) => W - x * K, L = (x) => x * K, air = C.far;
	// Far away, one behind the other in the mist
	for (let i = 0; i < 3; i++) {
		const p = [[-20, HZ + 20]];
		for (let x = -20; x <= W + 20; x += 9) { const m = (x / W - 0.43) * 2.1; p.push([x, HZ - (46 + 36 * (2 - i) * 0.5 + 70 * m * m * (i + 1) * 0.6 + 44 * noise(x / 76 / sqrt(K), i * 7) + 16 * noise(x / 15, i)) * (0.5 + J * 0.5)]); }
		both([...p, [W + 20, HZ + 20]], ink(air, (dark ? [0.62, 0.36, 0.14] : [0.86, 0.6, 0.36])[i], 0.9), 1.3, 0.3);
		shape(c, [...p, [W + 20, HZ + 20]], fade(c, 0, HZ - 110, 0, HZ, air, [[0, 0.7, 0], [1, dark ? 0.8 : 1, 0.6]]));
		yield;
	}
	puff(c, sunx, HZ - 66, 330 * sqrt(K), C.cloud, dark ? [[0, 1, 1], [0.13, 0.96, 1], [0.17, 0.84, 0.85], [0.5, 0.68, 0.4], [1, 0.5, 0]] : [[0, 1, 0.9], [0.3, 0.9, 0.5], [1, 0.8, 0]]);
	blob(f, sunx, HZ - 66, 90 * K, 90 * K, 0, way(0.2, dark ? 0.8 : 0.2));
	const T = dark ? 1.02 : 0.95;
	// On the right a dark wood stands behind the big bale
	for (const [x, y, a, b, q] of [[700, 752, 80, 70, 0.55], [590, 706, 110, 110, 0.35], [450, 620, 150, 170, 0.18], [262, 500, 190, 230, 0.05], [30, 400, 220, 280, 0]]) { crown(R(x), HZ + (y - 830) * J, a * K, b * J, T * 0.72, q); yield; }
	for (const [x, w, h] of [[500, 13, 190], [352, 20, 260], [212, 24, 300], [90, 28, 330]]) trunk(R(x), HZ + 12, w * K, h * J, near(0.1));
	// On the left tall trees, and the sun between their trunks
	const sun = sunx / K;
	for (const [x, w, h, l] of [[40, 34, 420, 0.03], [132, 20, 380, -0.05], [sun - 78, 30, 450, 0.07], [sun + 64, 22, 420, -0.06], [sun + 150, 15, 330, 0.08], [sun + 222, 18, 300, -0.03]]) trunk(L(x), HZ + 14, w * K, h * J, l);
	for (const [x, y, a, b] of [[0, 500, 130, 130], [225, 262, 165, 175], [sun - 20, 360, 190, 170], [130, 510, 160, 120], [sun + 130, 470, 150, 130], [sun - 60, 540, 110, 80], [sun + 220, 590, 110, 100], [sun + 300, 690, 70, 66]]) { crown(L(x), HZ + (y - 830) * J, a * K, b * J, T, 0); yield; }
	many(150, () => { const a = rnd() * TAU, d = rnd() * 330, x = sunx + (cos(a) * d * 1.1 + 20) * K, y = HZ + (-330 + sin(a) * d * 0.6) * J, e = 3 + rnd() * 5; tufts.splice(tufts.length * (0.5 + rnd() * 0.45), 0, [x, y, e * 2, e, rnd() * 3, tone(C.sky, dark ? 1 - d / 600 : 0.7), 0.6, near(0.8)]); });
	for (const [x, y, a, b] of [[40, 800, 110, 56], [170, 812, 90, 40], [sun + 118, 818, 60, 26], [sun + 250, 800, 90, 44], [W / K - 640, 806, 90, 40], [W / K - 760, 818, 70, 24]]) leaves(L(x), HZ + (y - 830) * J, a * K, b * J, T * 0.8, 260, x > 900 ? 0.3 : 0);
}

// How light the ground is: swaths of mown grass, and the long shadows of trees and bales
function ground(x, y) {
	const t = (y - HZ) / (HI - HZ), s = (x - vx) / (210 * t + 1), q = s - floor(s), a = atan2(y - HZ, x - sunx), d = hypot(x - sunx, y - HZ), fine = smooth(0.02, 0.12, t);
	let l = 0.66 - t * 0.2 + (smooth(0, 0.35, q) - smooth(0.5, 0.62, q) * 1.1 + 0.05) * 0.26 * fine;
	// Light falls between the trunks in long fans
	l -= 0.4 * smooth(0.42, 0.62, noise(a * 7 + 3, 2)) * smooth(W * 0.75, W * 0.2, d) * smooth(0.02, 0.1, t);
	for (const b of [hero, two, ...far]) {
		const m = b.h * 0.56, a0 = atan2(b.y + b.h * 0.02 - HZ, b.x - b.h * 0.3 - sunx), a1 = atan2(b.y - b.h * 0.1 - HZ, b.x + b.h * 0.5 - sunx), lo = min(a0, a1), hi = max(a0, a1), r = hypot(b.x - sunx, b.y - HZ);
		l -= 0.5 * smooth(lo - 0.02, lo + 0.03, a) * smooth(hi + 0.05, hi - 0.01, a) * smooth(r - m * 0.3, r, d) * smooth(r + m * 4.5, r + m * 1.5, d);
	}
	return l;
}
function* meadow(u, v) {
	c = u; f = v;
	both([[0, HZ], [W, HZ], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HI, C.grass, [[0, 0.72], [0.3, 0.5], [1, 0.2]]), 0, 0.5);
	for (let i = 0; i < 2600; i++) {
		const t = (i / 2600) ** 1.5, y = HZ + 3 + t * (HI - HZ - 3), x = rnd() * W, a = atan2(y - HZ, x - vx), z = 9 + t * 62;
		spot(x, y, z, 1.6 + t * 11 * abs(sin(a)) + t * 3, a, ink(C.grass, ground(x, y) + near(0.09), 0.72), a + near(0.35), 0.4 + rnd() * 0.5);
		if (i % 500 === 499) yield;
	}
	for (const b of far) bale(b);
}
function stubble() {
	many(5200, (i) => {
		const t = (i / 5200) ** 1.35, y = HZ + 4 + t * (HI - HZ - 4), x = rnd() * W, g = ground(x, y), a = atan2(y - HZ, x - vx), z = 5 + t * 30;
		// Cut stalks stand up, loose hay lies along the rows
		if (i % 5) hit(C.grass, max(0.2, g + 0.05 + near(0.16)), x, y, z * (0.7 + rnd() * 0.5), 1.7 + t * 3, -1.57 + near(0.5), 0.5 + g * 0.5, near(0.7));
		else hit(C.hay, g * 0.86 + near(0.07), x, y, z * 1.6, 1.7 + t * 2.6, a + near(0.7), 0.5 + g * 0.5, near(0.9));
	});
	many(W / 2.6, () => { const x = rnd() * W, e = rnd(); hit(C.grass, 0.3 + rnd() * 0.5, x, HZ + 2 - e * 7 * noise(x / 40, 8), 8 + e * 16 * noise(x / 60), 2.4, -1.57 + near(0.6), 0.6, near(0.8)); });
	for (const b of far) straw(b);
	return take();
}

/* A round bale. x, y: the foot of its round end, h: its height, q: how much haze lies before it.
   The round end faces the sun and is one long spiral. The barrel goes off to the right, into the shade */
const at = (b, u, a, r = 1) => [b.x + u * b.h * 0.5 + cos(a) * b.h * 0.385 * (1 - 0.1 * u) * r, b.y - b.h * (0.466 + 0.02 * u) + min(sin(a) * r, 0.92) * b.h * 0.5 * (1 - 0.07 * u)];
const turns = (b) => b.h > 300 ? 11 : b.h > 150 ? 8 : 4;
const paint = (b, t) => mix(tone(C.hay, t), tone(C.far, 0.7), b.q);
// The roll is uneven: some turns lie tight, others gape
const endTone = (b, a, r) => { const w = (r + 0.05 * (noise(a * 1.1, r * 3) - 0.5)) * turns(b) - a / TAU, p = w - floor(w), gap = noise(a * 1.7 + 5, floor(w) * 2.3); return (dark ? 0.66 : 0.65) - cos(a) * r * 0.17 - sin(a) * r * 0.16 - 0.34 * smooth(0.3, 1.05, sin(a) * r + cos(a) * r * 0.3) + (noise(a * 2.2 + 9, floor(w) * 3.1) - 0.5) * 0.22 + 0.09 * sin(p * TAU) - 0.66 * gap * gap * smooth(0.6, 0.86, p) * smooth(1.02, 0.95, p) - 0.3 * smooth(0.13, 0.03, r); };
const sideTone = (b, a, u) => (dark ? 0.13 : 0.3) + (dark ? 0.72 : 0.62) * smooth(-0.55, -1.5, a) * (1 - 0.3 * u) + (dark ? 0.16 : 0.14) * smooth(0.5, 1.3, a) + (noise(u * 15, a * 1.5 + 7) - 0.5) * 0.24 - 0.1 * smooth(0.4, 0.5, abs((u * 4.3) % 1 - 0.5));
const turnOf = (b, a) => atan2(cos(a) * 0.5, -sin(a) * 0.385);
function bale(b) {
	const P = [], h = b.h;
	for (let i = 0; i <= 20; i++) P.push(at(b, 1, -1.57 + i * 0.157));
	for (let i = 0; i <= 20; i++) P.push(at(b, 0, 1.57 + i * 0.157));
	both(P, css(paint(b, 0.25)), 1.57, 0.6);
	many(h * 2.4, () => {
		const u = rnd() ** 0.9, a = -1.6 + rnd() * 3.15, p = at(b, u, a), q = at(b, u, a + 0.24), t = sideTone(b, a, u);
		line(...p, ...q, h * 0.026, css(mix(paint(b, t), tone(C.cool, 0.5), 0.42 * smooth(-1, -0.4, a) * smooth(0.9, 0.1, a))), 0.35 + t * 0.6);
	});
	const end = Array.from({ length: 40 }, (_, i) => at(b, 0, i * TAU / 40));
	both(end, css(paint(b, 0.3)), 0, 0.7);
	// The spiral: one broad roll of hay, and the dark gap beside it
	const N = turns(b), step = 0.13;
	for (let e = 0; e < N * TAU; e += step) {
		const r = (e / TAU + 0.4) / N, r1 = ((e + step * 1.6) / TAU + 0.4) / N;
		if (r1 > 1) break;
		const k = 1 + (noise(e * 0.7, 4) - 0.5) * 0.24 / N;
		line(...at(b, 0, e, r * k), ...at(b, 0, e + step * 1.6, r1 * k), h * 0.37 / N, css(paint(b, endTone(b, e, r - 0.1 / N))), 1);
	}
}
function straw(b) {
	const h = b.h, s = h / 520, n = 300 + h * 4.6, z = sqrt(s);
	many(n, () => {
		const u = rnd() ** 0.85, a = -1.62 + rnd() * 3.1, [x, y] = at(b, u, a), t = sideTone(b, a, u);
		hit(mix(paint(b, t + near(0.12)), tone(C.cool, 0.6), 0.36 * smooth(-1, -0.4, a) * smooth(0.9, 0.1, a) * rnd() * 1.6), 0, x, y, (16 + rnd() * 34) * s, (2.6 + rnd() * 2) * z, turnOf(b, a) + near(0.3), 0.3 + t, near(0.5));
	});
	many(n * 1.15, () => {
		const r = rnd() ** 0.5 * 0.99, a = rnd() * TAU, [x, y] = at(b, 0, a, r), t = endTone(b, a, r);
		hit(paint(b, t + near(0.13) + 0.03), 0, x, y, (10 + rnd() * 26 * min(1, r + 0.3)) * s, (2.2 + rnd() * 2.2) * z, turnOf(b, a) + near(0.24), 0.9, near(0.6));
	});
	// Loose ends: a shaggy rim that catches the light, and hairs along the top
	many(h * 0.7, (i) => {
		const top = i % 3 < 1, a = top ? -1.66 + near(0.2) : 1.2 + rnd() * 3.6, [x, y] = at(b, top ? rnd() : rnd() * 0.05, a, 0.99 + rnd() * 0.02), q = atan2(sin(a) * 0.5, cos(a) * 0.385) + near(1.2), l = (12 + rnd() * 26) * s;
		hit(paint(b, (dark ? 0.62 : 0.66) - sin(a) * 0.2 - cos(a) * 0.1 + near(0.2)), 0, x + cos(q) * l * 0.3, y + sin(q) * l * 0.3, l, (1.9 + rnd() * 1.4) * z, q, 1, near(0.9));
	});
	many(h * 0.22, () => { const a = near(1.5), [x, y] = at(b, rnd() * 0.06, a, 1), q = turnOf(b, a) + near(0.55); hit(paint(b, (dark ? 0.6 : 0.74) - sin(a) * 0.25 + near(0.2)), 0, x, y, (16 + rnd() * 30) * s, 2.3 * z, q, 1, near(0.9)); });
	// It sits in the grass
	many(h * 0.8, () => { const u = rnd() * 1.4 - 0.45, g = rnd(); hit(rnd() < 0.3 ? C.hay : C.grass, (u < 0.05 ? 0.5 : 0.16) + near(0.16), b.x + u * h * 0.62, b.y - h * 0.035 * max(0, u) + near(6 * s) + 4 * s, (14 + g * 26) * s, (2.4 + g * 1.6) * z, -1.57 + near(0.9), 0.6, near(0.8)); });
}

// A hare that sits up. Its foot is at 110, 300
function wild(u, v) {
	c = u; f = v;
	const fur = (x, y, a, b, q, t, d = q) => spot(x * M, y * M, a * M, b * M, q, ink(C.fur, t), d, 0.8), S = (s) => s.split(' ').map((q) => q.split(',').map((e) => e * M));
	fur(128, 236, 62, 76, 0.2, 0.3, 1.3); fur(94, 220, 40, 76, 0.1, 0.6, 1.5); fur(74, 222, 19, 62, 0.08, 0.95, 1.5);
	both(S('98,112 104,60 120,16 138,2 146,34 138,76 122,116'), ink(C.fur, 0.26), 1.5, 0.8); both(S('78,112 64,66 62,24 76,2 96,24 104,66 104,112'), ink(C.fur, 0.74), 1.6, 0.9); both(S('84,104 74,66 72,30 80,20 90,34 94,70 94,104'), ink(C.red, 0.55, 0.4), 1.6, 0.7);
	both(S('62,26 76,2 94,22 80,30'), ink(C.fur, 0), 1.57, 0.5); both(S('118,22 138,2 145,32 130,30'), ink(C.fur, 0), 1.57, 0.5);
	fur(98, 132, 42, 36, 0.35, 0.55); fur(66, 148, 26, 19, 0.5, 0.86); fur(112, 148, 24, 22, 0.2, 0.34);
	fur(47, 143, 7, 5, 0.3, 0);
}
function whiskers() {
	const put = (p, t, x, y, a, b, q, d = 0) => hit(p, t, x * M, y * M, a * M, b * M, q, 1, d);
	put(C.fur, 1, 86, 127, 30, 24, 0.2); put(C.fur, 0, 85, 128, 20, 16, 0.2); put(C.daisy, 1, 81, 124, 7, 6, 0);
	many(70, () => { const y = 150 + rnd() * 130, e = rnd(); put(C.fur, 0.95 - e * 0.75, lerp(54, 170, e) + near(6), y + e * 14, 22, 4.5, 1.5 + near(0.4), near(0.6)); });
	many(26, () => { const e = rnd(); put(C.fur, 0.9 - e * 0.5, 60 + e * 60, 108 + e * 8 + rnd() * 36, 14, 4, 0.5 + near(0.5)); });
	for (const q of [-0.15, 0.1, 0.35]) put(C.daisy, 0.7, 40, 146 + q * 26, 36, 2, q * -1);
	return take();
}

// The uncut edge close by
const bank = (x) => 1236 + 26 * noise(x / 90, 5) - 104 * smooth(W * 0.27, 0, x) ** 1.3 * (0.5 + J * 0.5) - 62 * smooth(W - 520 * K, W, x) + 14 * smooth(0.2, 0.5, x / W);
function edge(u, v) {
	c = u; f = v;
	const p = [[-20, HI + 20]];
	for (let x = -20; x <= W + 20; x += 8) p.push([x, bank(x) + near(8)]);
	both([...p, [W + 20, HI + 20]], fade(c, 0, 1130, 0, HI, C.grass, [[0, 0.5], [0.5, 0.26], [1, 0.03]]), -1.4, 0.6);
}
function blades(front) {
	many((front ? 420 : 2300) * (W / 2560), (i) => {
		const d = front ? 0.7 + rnd() * 0.5 : i / 2300 / (W / 2560), x = rnd() * W, y = bank(x) + d * 130 + near(12), s = (0.75 + d * 0.6) * (0.6 + 0.4 * K), g = noise(x / 50, d * 4), l = 1 - smooth(0, W, x) * 0.25;
		hit(C.grass, (0.56 - d * 0.36 + (g - 0.5) * 0.5) * l + near(0.13), x, y - 12 * s, (36 + rnd() * 44) * s, (3.4 + rnd() * 2.4) * s, -1.57 + near(0.55), 0.75, near(0.9));
	});
	if (front) return;
	// Seed heads stand above it
	many(70 * W / 2560, () => { const x = rnd() < 0.6 ? rnd() * W * 0.3 : W - rnd() * 560 * K, s = 0.7 + 0.3 * K, h = 60 + rnd() * 60, y = bank(x) + 20, q = -1.57 + near(0.3), a = x + cos(q) * h * s, b = y + sin(q) * h * s; hit(C.grass, 0.7, (x + a) / 2, (y + b) / 2, h * s * 1.1, 2.2, q, 0.7, 0.2); many(9, (j) => hit(C.hay, 0.6 + rnd() * 0.3, a - cos(q) * j * 3 * s + near(3), b - sin(q) * j * 3 * s, 10 * s, 3 * s, q + (j % 2 ? 0.5 : -0.5), 0.9)); });
	return take();
}
// Where the flowers stand: [x, y, size, kind, lean]
let bed;
function plant() {
	bed = [];
	// Each finds a free place, most of them toward the sides
	const put = (i, k, s0) => many(16, () => {
		if (bed.length > i) return;
		const m = i % 9 === 8, e = rnd() ** 1.25, x = m ? W * (0.3 + rnd() * 0.4) : i % 5 < 3 ? e * W * 0.27 + 12 : W - e * 640 * K - 8, d = rnd(), s = s0 * (0.7 + d * 0.6) * (0.55 + 0.45 * K), y = bank(x) + d * 74 - (44 + rnd() * 92) * (0.5 + 0.5 * K) * (m ? 0.3 : 1);
		if (bed.every((b) => hypot(b[0] - x, b[1] - y) > (b[2] + s) * 0.95)) bed.push([x, y, s, k, near(0.35)]);
	});
	many(POPPIES, (i) => put(i, i % 3 === 2 ? 1 : 0, 25)); many(42, (i) => put(POPPIES + i, 2, 15)); many(18, (i) => put(POPPIES + 42 + i, 3, 11));
	bed.sort((a, b) => a[1] - b[1]);
}
function stems() {
	plant();
	for (const [x, y, s, , q] of bed) { const h = bank(x) + 60 - y; hit(C.grass, 0.62, x - q * 14, y + h * 0.5, h * 1.05, 2.6 + s * 0.04, 1.57 + q * 0.4, 0.8, q); hit(C.grass, 0.24, x - q * 14 + 2.4, y + h * 0.5, h, 2, 1.57 + q * 0.4, 0.6, q); }
	return take();
}
// Poppies as cups of silk: petals behind, the dark heart, petals in front with the light on their left
function heads(u, v) {
	c = u; f = v;
	c.clearRect(0, 0, W, HI);
	for (const [x, y, s, k, q] of bed) {
		for (const g of [c, f]) { g.save(); g.translate(x, y); g.rotate(q); }
		const P = (l, fill, a) => both(l.split(' ').map((q) => q.split(',').map((e) => e * s)), fill, a, 0.9), F = (a, b) => fade(c, -s, -s * 0.3, s, s * 0.4, C.red, [[0, a], [0.5, (a + b) / 2], [1, b]]);
		if (k === 0) { // From the side: a cup with a ruffled rim
			P('-0.2,0.5 -0.95,-0.1 -1,-0.62 -0.72,-0.98 -0.4,-0.86 -0.12,-1.04 0.1,-0.5', F(0.62, 0.36), 1.9); P('0.2,0.5 0.9,-0.1 1.06,-0.5 0.8,-0.9 0.46,-0.8 0.16,-1 -0.1,-0.5', F(0.56, 0.24), 1.2);
			spot(s * 0.06, -s * 0.34, s * 0.34, s * 0.17, 0, ink(C.red, 0), 0, 0.3);
			P('0,0.66 0.5,0.5 0.94,0.04 1.1,-0.34 0.74,-0.24 0.5,-0.42 0.2,-0.2 -0.1,0.2', F(0.5, 0.22), 1.1); P('0.06,0.68 -0.5,0.56 -0.92,0.1 -1.1,-0.3 -0.8,-0.26 -0.56,-0.46 -0.2,-0.26 0.1,-0.36 0.36,-0.1', F(0.82, 0.38), 1.9);
		} else if (k === 1) { // Open, seen from the front
			P('0,0 -0.9,-0.2 -1.1,-0.62 -0.7,-0.84 -0.3,-1 0.24,-0.9 0.3,-0.4', F(0.72, 0.5), 1.2); P('0,0 0.3,-0.8 0.72,-0.9 1.04,-0.5 1.02,0 0.7,0.34', F(0.5, 0.34), 0); P('0,0 0.9,0.1 0.9,0.5 0.5,0.8 0,0.74 -0.2,0.4', F(0.5, 0.2), 1.4); P('0,0 0.2,0.66 -0.3,0.84 -0.8,0.6 -1.08,0.16 -0.86,-0.14', F(0.84, 0.44), 2.6);
			spot(0, 0, s * 0.3, s * 0.24, 0, ink(C.red, 0), 0, 0.5); spot(-s * 0.03, -s * 0.04, s * 0.13, s * 0.11, 0, ink(C.grass, 0.6), 0, 1);
		}
		c.restore(); f.restore();
	}
}
function petals() {
	for (const [x, y, s, k, q] of bed) {
		if (k < 2) {
			const put = (a, b, l, w, r, t, d) => hit(C.red, t, x + (a * cos(q) - b * sin(q)) * s, y + (a * sin(q) + b * cos(q)) * s, l * s, w * s, r + q, 1, d);
			if (k) many(8, (i) => { const a = i * 0.785 + near(0.2); put(cos(a) * 0.62, sin(a) * 0.5, 0.5, 0.08, a + near(0.3), (i % 2 ? 0.44 : 0.84) - cos(a) * 0.2 - sin(a) * 0.15, 0.7); put(cos(a) * 0.3, sin(a) * 0.25, 0.2, 0.06, a, 0, 0); });
			else { put(-0.82, -0.3, 0.55, 0.1, 0.2, 1, -0.6); put(-0.38, -0.36, 0.45, 0.09, 0.3, 0.92, -0.8); put(0.74, -0.24, 0.5, 0.08, -0.3, 0.6, -0.7); put(-0.7, -0.92, 0.5, 0.1, -0.4, 0.94, -0.6); put(0.5, -0.86, 0.5, 0.08, 0.3, 0.6, 0.5); many(6, (i) => put(-0.7 + i * 0.28, 0.12, 0.56, 0.07, 1.57 + (i - 2.5) * 0.25, (i % 2 ? 0.28 : 0.86) - i * 0.07, near(0.4))); put(0.05, 0.62, 0.36, 0.12, 0, 0.06, 0); }
		} else if (k === 2) { // A daisy, seen from the side a little
			many(13, (i) => { const a = i * TAU / 13, t = 0.72 - cos(a) * 0.2 - sin(a) * 0.12 + near(0.08); hit(C.daisy, t, x + cos(a) * s * 0.66, y + sin(a) * s * 0.42, s * 0.8, s * 0.3, atan2(sin(a) * 0.62, cos(a)), 1); });
			hit(C.hay, 0.66, x, y - 1, s * 0.56, s * 0.42, 0, 1); hit(C.hay, 0.9, x - s * 0.1, y - s * 0.12, s * 0.3, s * 0.18, 0, 1);
		} else many(9, (i) => { const a = -2.9 + i * 0.33; hit(C.blue, 0.5 - cos(a) * 0.35 + near(0.15), x + cos(a) * s * 0.5, y + sin(a) * s * 0.45, s * 0.9, s * 0.34, a + near(0.2), 1); });
	}
	blades(1);
	return take();
}

const FIT = [[38, 10, 4, 0.5, 0.1, 0.14, { mask: 1 }], [24, 5.5, 3, 0.9, 0.12, 0.2], [15, 3.6, 4, 1, 0.08, 0.14, { fine: 1 }]];
const SKY = [64, 15, 3, 0.95, 0.2, 0.1, { wet: 0.5 }];
oil({
	picture(d, w, k) {
		C = d ? DUSK : NOON; W = w; K = k; J = k < 0.43 ? 0.3 : 0.45 + 0.55 * k; dark = d;
		sunx = W * 0.15; vx = W * 0.36;
		const put = (x, s, q) => ({ x, y: HZ + 292 * s * J, h: 540 * s * (k < 0.9 ? J * 0.85 : 1), q });
		// In a narrower window the big bale goes farther out, so that the text leaves its round end free
		phone = k < 0.43; HZ = phone ? 190 : 830;
		hero = phone ? { x: W - 142, y: 240, h: 165, q: 0 } : put(W - lerp(238, 452, smooth(2300, 2560, W)) * (k < 0.9 ? k : 1), 1, 0);
		two = put(W * 0.222, 0.47, 0.05);
		far = [put(W * 0.345, 0.24, 0.2), put(W * 0.69, 0.2, 0.26), put(W * 0.43, 0.13, 0.4), put(W * 0.53, 0.085, 0.5)];
		hare = [W * 0.178, 1158 - 60 * (1 - J)]; M = K * 0.78;
		const crop = (b) => ({ x: b.x - b.h * 0.47, y: b.y - b.h * 1.1, w: b.h * 1.46, h: b.h * 1.2, coats: [{ detail: 1, paint: () => bale(b), passes: FIT }, { dabs: () => { straw(b); return take(); } }] }), own = (s, b) => { const q = crop(b); q.coats[0].paint = (u, v) => { c = u; f = v; bale(b); }; return { name: s, ...q }; };
		return {
			ground: d ? '3a1e18' : 'b4b48c',
			light: { angle: d ? 0.3 : 0.5, relief: d ? 1 : 0.62, calm: d ? null : [0.32, 0.67, 0.4, 0.6] },
			sheets: [
				{ name: 'sky', solid: true, live: true, h: 900, coats: [{ paint: sky, passes: [[150, 40, 3, 0.4, 0.3, 0.1], [84, 20, 2.6, 0.7, 0.3, 0.12], [44, 9, 2, 1, 0.3, 0.12, { light: d ? [0.2, 0.5] : [0.7, 0.9] }], [30, 6, 2, 0.9, 0.2, 0.1, { fine: 1 }]] }] },
				{ name: 'wood', h: HZ + 50, coats: [{ paint: wood, passes: [[46, 14, 3, 0.5, 0.3, 0.2, { mask: 1 }], [24, 8, 2.2, 0.8, 0.5, 0.26]] }, { dabs: () => tufts }] },
				{ name: 'meadow', y: HZ - 60, h: HI - HZ + 60, coats: [{ paint: meadow, passes: [[70, 11, 3, 0.5, 0.1, 0.16, { mask: 1 }], [34, 6, 2.4, 0.9, 0.25, 0.26], [18, 3.8, 2, 1, 0.3, 0.2, { fine: 1 }]] }, { dabs: stubble }] },
				own('two', two), own('hero', hero),
				{ name: 'hare', sprite: true, w: 210 * M, h: 330 * M, coats: [{ detail: 1, paint: wild, passes: [[22, 7, 4, 0.6, 0.2, 0.2, { mask: 1 }], [14, 3.6, 4, 1, 0.2, 0.2]] }, { dabs: whiskers }] },
				{ name: 'edge', y: 1000, h: 300, coats: [{ paint: edge, passes: [[50, 15, 3, 0.6, 0.2, 0.2, { mask: 1 }], [26, 8, 2.6, 0.9, 0.3, 0.26]] }, { dabs: () => blades(0) }, { dabs: stems }, { detail: 1, paint: heads, passes: [[13, 4, 3, 0.8, 0.12, 0.14, { mask: 1 }]] }, { dabs: petals }] }
			]
		};
	},
	// Z[0]: the sun, strength of the beams, 1 in Dark. Z[1]: run and strength of the patches, glow, mist. Z[2]: wind. Kinds: 1 sky, 2 wood, 3 meadow, 4 bales, 5 flowers, 6 hare
	move: `if(k!=5.)return vec2(0);float u=clamp((1310.-p.y)/190.,0.,1.3);
return vec2(Z[2].x*(sin(p.x*.006-Z[2].y)+.5*sin(p.x*.011-Z[2].y*1.7)),Z[2].x*.3*sin(p.x*.05-Z[2].y*2.))*u*u;`,
	tint: `vec2 s=p-Z[0].xy;float r=length(s),D=Z[0].w,l=dot(c,vec3(.3,.6,.1)),a=atan(s.y,s.x);
vec3 w=mix(vec3(1.,.97,.78),vec3(1.,.5,.2),D);
if(k==2.||k==3.){float m=exp(-pow((p.y-Z[0].y-60.)/mix(58.,46.,D),2.))*(.45+.9*ns(vec2(p.x*.0035-T*.03,p.y*.016+T*.02)))*Z[1].w;
c=mix(c,mix(vec3(.9,.95,.84),mix(vec3(.3,.17,.19),vec3(.95,.5,.24),exp(-r/420.)),D),clamp(m*.62,0.,.8));}
float q=ns(vec2(a*13.,T*.06))*.6+ns(vec2(a*31.,4.-T*.05))*.4;
q=smoothstep(.42,.74,q)*exp(-r/820.)*smoothstep(20.,190.,r)*Z[0].z;
c+=(k==1.?.35:k==5.?.5:1.)*w*q*mix(.3,.34,D)*(D>.5?(.55+c)*(1.-.8*l):1.-c);
c+=w*exp(-r/120.)*.3*Z[1].z*(k==1.?.5:1.)*(1.-l*.9);
if(k>2.){float g=ns(vec2(p.x*.0026-Z[1].x,p.y*.0098+p.x*.0012))*.75+ns(vec2(p.x*.009-Z[1].x*1.6,p.y*.011))*.25;
g=smoothstep(.42,.66,k==4.?g*.5+.3:g);c*=1.+Z[1].y*(g*mix(.42,1.05-l,D)-.2)*(k==6.?.4:1.);c+=w*g*Z[1].y*mix(.02,.05,D);}
c*=1.+max(Z[1].z-1.,0.)*mix(.2,.62-l*.7,D)*smoothstep(.05,.3,l);
return c;`,
	change(o, state, ended) {
		if (ended === 'done') many(LARKS, (i) => larks.push({ x: [0.25, 0.83, 0.13, 0.94, 0.19][i % 5] * W + (i > 4 ? 60 : 0), t: -i * 0.6, p: i * 2.1 }));
	},
	frame(o) {
		P = o.dark ? DUSK : NOON;
		const dt = o.dt, Z = o.Z, R = smooth(0, 2, o.since) * (1 - smooth(5, 10, o.since));
		breeze += dt * (0.9 + o.think * 1.9 + o.write * 0.4);
		drift += dt * (0.05 + o.write * 0.2);
		glow += ((1 + o.think * (0.35 + 0.35 * sin(o.T * 1.9)) + R * 0.9) - glow) * min(1, dt * 2);
		Z[0] = sunx; Z[1] = HZ - 66; Z[2] = SUNBEAMS * (0.5 + o.write * 0.5 + o.think * 0.3 + R * 0.5); Z[3] = o.dark ? 1 : 0;
		Z[4] = drift; Z[5] = SUN_PATCHES * (0.16 + o.write * 0.84); Z[6] = glow; Z[7] = MIST;
		Z[8] = WIND * (5 + o.think * 27 + o.write * 4); Z[9] = breeze;
		o.repaint('sky', SKY, 8 + o.write * 6);
		o.draw('sky', { kind: 1 });
		flock(o);
		o.draw('wood', { kind: 2 });
		o.draw('meadow', { kind: 3 });
		o.hero = 1;
		o.draw('two', { kind: 4 });
		o.draw('hero', { kind: 4 });
		o.hero = 0;
		// The hare comes up out of the grass, looks around and goes down again
		const up = HARE * smooth(0.25, 0.95, o.write);
		if (up > 0.01) o.draw('hare', { kind: 6, pivot: [110 * M, 300 * M], x: hare[0], y: hare[1] + (1 - up) * 260 * M, turn: 0.035 * sin(o.T * 0.9) * smooth(-0.2, 0.5, sin(o.T * 0.37)) });
		o.draw('edge', { kind: 5 });
		flutter(o);
		rise(o);
	}
});
// A lark that hovers: a fanned tail, a far and a near wing with their feathers, the pale breast, the crest. e: where it looks, w: its wings from -1 to 1
function bird(x, y, s, e, w, p, t) {
	const put = (q, a, b, l, d, r, z = 0) => hit(p, q, x + e * a * s, y + b * s, l * s, d * s, e * r, 1, e * z);
	const wing = (q, g, a) => { for (let i = 6; i--;) { const r = g - i * 0.21, l = 40 - i * 4 - abs(i - 1) * 2; put(q - i * 0.05 + (i % 2) * 0.1, a + cos(r) * l * 0.6, sin(r) * l * 0.6 - 3, l, 9, r, 0.5); } put(q + 0.2, a - 3, -4, 16, 9, g - 0.5); };
	wing(t * 0.55, -1.15 + w * 0.75, 6);
	for (const r of [-0.1, 0.12, 0.34]) put(t * 0.6 + r, -24, 11 - r * 14, 26, 6, r - 0.75);
	put(t * 0.75, -3, 2, 36, 17, -0.45, -0.3); put(t + 0.25, 5, 4, 26, 11, -0.5, -0.5);
	put(t * 0.9, 15, -9, 16, 13, -0.2); put(t * 0.5, 11, -16, 11, 4, 0.5); put(t * 0.3, 22, -9, 10, 4, 0.1); put(0, 18, -10, 3.4, 3.4, 0);
	wing(t, -1.95 + w * 0.95, -3);
}
// Larks climb singing out of the meadow
function rise(o) {
	o.hero = 1;
	for (let i = larks.length; i--;) {
		const b = larks[i], q = (b.t += o.dt) / 11;
		if (q > 1) { larks.splice(i, 1); continue; }
		if (q < 0) continue;
		const s = (1.7 - q * 0.75) * (0.4 + K * 0.6), a = b.t * 0.8 + b.p;
		bird(b.x + sin(a) * 70 * K + q * 40, HZ + 180 - smooth(0, 1, q * 0.9 + 0.1) * (HZ + 100) - sin(b.t * 2.1) * 8, s, cos(a) > 0 ? 1 : -1, sin(b.t * 15), o.dark ? P.hay : P.fur, o.dark ? 0.66 : 0.56);
	}
	o.dabs(take());
	o.hero = 0;
}
// Rooks go home over the wood
function flock(o) {
	if (BIRDS_EVERY > 0 && !o.reduced && (rest -= o.real) < 0) { many(6, (i) => rooks.push({ x: W + 40 + i * 46 + hash(i) * 40, y: HZ * (0.3 + hash(i, 2) * 0.16), p: i * 1.9 })); rest = BIRDS_EVERY * (0.6 + rnd() * 0.8); }
	for (let i = rooks.length; i--;) {
		const b = rooks[i];
		b.x -= o.dt * 62; b.y -= o.dt * 2;
		if (b.x < -60) { rooks.splice(i, 1); continue; }
		const w = sin(o.T * 5.5 + b.p) * (sin(o.T * 0.8 + b.p) > -0.3 ? 1 : 0.2), y = b.y + sin(o.T * 0.7 + b.p) * 9, s = 0.6 + K * 0.2;
		for (const z of [-1, 1]) hit(P.tree, o.dark ? 0.02 : 0.2, b.x + z * 10 * s, y - w * 5 * s, 25 * s, 6 * s, z * (-0.35 - w * 0.5) + (z < 0 ? PI : 0), 0.8, z * 0.6);
		hit(P.tree, 0, b.x, y + 1, 18 * s, 6 * s, 0.1, 0.8);
	}
	o.dabs(take());
}
// Butterflies over the flowers
function flutter(o) {
	many(BUTTERFLIES, (i) => {
		const t = o.T * 0.16 + i * 2.4, l = i % 2, x = (l ? W - 330 * K : W * 0.14) + sin(t * 1.3 + i) * 230 * K + sin(t * 5) * 22, y = 1110 - 50 * i % 90 + sin(t * 2.3) * 46 + sin(t * 9) * 12, w = abs(sin(o.T * 8 + i)) * 0.8 + 0.2, s = 0.75 + K * 0.25, p = i % 3 === 1 ? P.hay : P.daisy;
		for (const z of [-1, 1]) { hit(p, z < 0 ? 0.95 : 0.66, x + z * 7 * w * s, y - 5 * s, 17 * s, 12 * w * s + 2, -1.57 + z * 0.7 * w, 1); hit(p, z < 0 ? 0.8 : 0.5, x + z * 5 * w * s, y + 4 * s, 11 * s, 9 * w * s + 2, 1.57 - z * 0.6 * w, 1); }
		hit(P.tree, 0.1, x, y, 15 * s, 2.6 * s, 1.5, 0.6);
	});
	o.dabs(take());
}
