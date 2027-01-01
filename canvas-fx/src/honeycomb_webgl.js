/**
 * Title: Honeycomb (WebGL)
 * Description: An oil painting of bees on a hanging honeycomb that glows from inside. Feelers and wings stir while the AI thinks, cells fill with honey while it writes, and at the end the comb gleams and a bee flies off.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const LIVELY       = 1;    // how much the bees stir (0-3)
const GLOW         = 1;    // how much the honey glows (0-2)
const DRIP_EVERY   = 14;   // seconds between drops of honey, 0 for none (0-120)
const FILL_EVERY   = 1.2;  // seconds between cells that fill while the AI writes (0.5-20)
const KEEP_HONEY   = 40;   // seconds the cells stay full afterward (5-600)
const FLY_OFF      = 1;    // a bee flies off after an answer: 1 yes, 0 no (0-1)
const AWAY         = 9;    // seconds until it comes back (3-120)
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
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*Y.z;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2((a*p.x-b*p.y)*M.y,b*p.x+a*p.y);gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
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
float e0=E;E=max(E,X.w*smoothstep(.34,.12,h.g)*(.25+.6*smoothstep(.1,.9,ns(p/390.)*.8+ns(p/60.)*.2)));
c=mix(c,mix(N.xyz*min(1.,.3+X.w*.25+dot(c,vec3(.4))),c,.35),E*smoothstep(.95,.3,w+.25-E*.3)*.75);h.g*=1.-e0*.6;
float wa=.13*(1.-.8*min(1.,h.g*2.2))*U.z;
vec2 g=vec2(hc(i+ivec2(1,0)).r-hc(i-ivec2(1,0)).r,hc(i+ivec2(0,1)).r-hc(i-ivec2(0,1)).r)*1.1+vec2(weave(px+vec2(1,0))-w,weave(px+vec2(0,1))-w)*wa*1.5;
// The quiet part follows the text. Its border is long and uneven, so no edge shows
float d=p.x<K.x?K.x-p.x-K.y:p.x-K.x-K.z;
d+=60.*sin(p.y*.0061+p.x*.003)+80.*(ns(p/170.)-.5);
float k=K.w*smoothstep(p.x<K.x?N.w:Y.w,-40.,d);
k*=1.-min(1.,h.z*1.4)*.94*max(Y.z*smoothstep(250.,210.,p.y),smoothstep(-130.,10.,d));k=max(k,.9*step(Y.x-K.x,1050.)*smoothstep(190.,45.,Y.y-p.y));
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more }, put = (k, ...v) => gl.uniform4f(u[k], ...v);
		gl.useProgram(u.p);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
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
		x.lineCap = x.lineJoin = 'round';
		return x;
	}
	// The whole picture, in steps. The old one stays until this one is complete
	function* build(dark, W, K) {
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
			// A sheet with a place of its own (at) is measured from there, in the picture's scale
			const a = s.at, z = a ? max(0.6, K) : 1;
			if (a) { s.x = a[0] + s.x * K; s.y = a[1] + s.y * K; s.w *= K; s.h *= K; }
			Object.assign(s, pair(ceil(s.w * s.px), ceil(s.h * s.px))); P.by[s.name] = s; made.push(s);
			into(s);
			const g = s.solid ? rgb(P.ground) : null;
			gl.clearBufferfv(gl.COLOR, 0, g ? [g[0] / 255, g[1] / 255, g[2] / 255, 1] : [0, 0, 0, 0]);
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
			calmTex = tex; pic = P; o.W = W;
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
		const now = performance.now(), until = now + (pic ? 14 : 50);
		let s, heavy = 0;
		do { s = job.next(); if (s.value) heavy++; } while (!s.done && heavy < (pic ? 8 : 40) && performance.now() < until);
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
	o.draw = (name, { x = 0, y = 0, turn = 0, flat = 1, alpha = 1, kind = 0, pivot = null, size = 1 } = {}) => {
		const s = pic.by[name], u = progs.sheet;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		gl.uniform4f(u.O, pivot ? x : s.x + x, pivot ? y : s.y + y, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, size, name === 'room' ? 0 : 1);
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
		gl.uniform4f(u.Y, o.W, HI, o.full * 0.9, clamp((hi - cx - half) * 0.6, 270, 430));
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


// The paints, each from deep to pale
const NIGHT = {
	wall: '020c0e 06191c 0b2a2e 124146 1c5d60 347e7c 6aa398', wax: '120804 30160a 5c2e10 96561e c98a38 ecbc62 fbe2a0 fff6d6', honey: '240a02 5c1e04 a03e04 dc7008 fa9e1c ffc84c ffe894',
	fur: '170b05 3e1f0a 7c4212 b87420 e6a440 fcd078 fff0c0', shell: '040304 140c0c 30201a 62442e a07c54 e0c08c', amber: '200c04 5a2408 a04a0e d87c1a f8b040 ffdc8c', veil: '1e3c40 5c8a88 a4cac2 dcf0e6 ffffff'
};
const NOON = {
	...NIGHT,
	wall: '62896e 88aa82 aec89a cfdcb0 e8e9cc f5f1de fffaec', wax: '4a2a16 7c4c24 ae7a3c d6a85c eccc88 f8e6b4 fff4d4 fffcee', honey: '5a2204 963e04 c86208 ec8c14 fcb030 ffd266 fff0b4',
	shell: '0c0808 20140f 42291c 785436 b28c60 ecd0a0', veil: '5c8484 8cb0aa bcd6cc e6f4ea ffffff'
};

const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
let C, W, K, dark, list = [], ox = 0, oy = 0;
// A list of strokes, measured from a place in the picture's scale. lay() adds one; thickness under 0 is a glaze
const begin = (x, y) => { ox = x; oy = y; list = []; };
const lay = (x, y, l, w, a, t, h = 0.8, b = 0) => list.push([ox + x * K, oy + y * K, max(2, l * K), max(1.5, w * K), a, t.map((c) => min(c, 252)), h, b]);
// Strokes taper, so a line is longer than its ends are apart. limb() is a round one of even width
const line = (x0, y0, x1, y1, w, t, h, b) => lay((x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.15 + w * 1.6, w, atan2(y1 - y0, x1 - x0), t, h, b);
const limb = (a, b, w0, w1, t, h = 0.8) => { const n = max(2, ceil(hypot(b[0] - a[0], b[1] - a[1]) / (w0 * 1.1))); many(n + 1, (i) => { const k = i / n, w = lerp(w0, w1, k); lay(lerp(a[0], b[0], k), lerp(a[1], b[1], k), w * 2.6, w, atan2(b[1] - a[1], b[0] - a[0]), t, h); }); };
const unit = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const bell = (x, y, u, v, r, s) => exp(-(((x - u) / r) ** 2) - ((y - v) / s) ** 2);
const LAMP = unit([-0.62, -0.66, 0.5]);

/* ── The comb ── a sheet of wax that bends away from us. Cells stand in rows on it, and each goes deep into it */
// g: x, y the place nearest to us, R, Q how round it is, r the size of a cell, o its outline, t how light it is at a place
function at(g, a, b, d = 0) {
	const u = a / g.R, v = b / g.Q, m = g.m / (g.m + g.R * (1 - cos(u)) + g.Q * (1 - cos(v)) + d * cos(u) * cos(v));
	return [g.x + (g.R * sin(u) - d * sin(u)) * m, g.y + (g.Q * sin(v) - d * sin(v)) * m, m];
}
const inside = (s, x, y) => { let k = false; for (let i = 0, j = s.length - 1; i < s.length; j = i++) { const [a, b] = s[i], [c, d] = s[j]; if (b > y != d > y && x < (c - a) * (y - b) / (d - b) + a) k = !k; } return k; };
// A smooth closed line through points
function bend(s) { const q = s.split(' ').map((p) => p.split(',').map(Number)), n = q.length, out = []; many(n, (i) => many(8, (j) => { const t = j / 8, [a, b, c, d] = [-1, 0, 1, 2].map((k) => q[(i + k + n) % n]); out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); })); return out; }
const SIDES = 18;
function cells(g) {
	g.c = [];
	for (let j = -12; j < 13; j++) for (let i = -14; i < 15; i++) {
		const r = g.r, a = (i + (j & 1) / 2) * r * 1.732 + 5 * (hash(i, j) - 0.5), b = j * r * 1.5 + 5 * (hash(j, i) - 0.5), [x, y, m] = at(g, a, b);
		if (abs(a / g.R) > 1.5 || abs(b / g.Q) > 1.5 || !inside(g.o, x, y)) continue;
		const ring = (k, d) => { const s = []; many(SIDES, (n) => { const p = n / SIDES * TAU, h = 0.866 / cos((p + PI / 6) % (PI / 3) - PI / 6), q = r * k * lerp(h, 0.93, 0.3 + 0.3 * (1 - k)); s.push(at(g, a + cos(p) * q, b + sin(p) * q, d)); }); return s; };
		const e = ring(0.98, 0), h = hash(i * 3 + 1, j * 7 + 2);
		// A cell on the border is only begun
		const rim = e.some(([x, y]) => !inside(g.o, x, y));
		g.c.push({ a, b, x, y, m, e, ring, i, j, h, kind: rim ? 3 : g.kind(x, y, h, i, j), t: g.t(x, y) });
	}
	return g;
}
const quad = (c, a, b, d, e, fill) => { shape(c, [a, b, d, e], fill); };
function cell(c, f, q, g) {
	const o = q.ring(0.75, 0), k = q.kind, r = g.r * q.m, t = q.t;
	shape(c, q.e, ink(C.wax, t * (dark ? 0.62 : 0.72))); shape(f, q.e, around(f, q.x, q.y, 0, 0.9));
	if (k === 2) return lid(c, f, q, g);
	const deep = k === 3 ? 0.3 : 1.5, lo = q.ring(0.66, g.r * deep), mi = q.ring(0.71, g.r * deep * 0.45);
	const mid = lo.reduce((a, p) => [a[0] + p[0] / SIDES, a[1] + p[1] / SIDES], [0, 0]);
	shape(c, o, ink(C.wax, t * 0.2)); shape(f, o, around(f, q.x, q.y, PI / 2, 0.35));
	c.save(); c.beginPath(); o.forEach((p) => c.lineTo(p[0], p[1])); c.clip();
	for (const [A, B, e] of [[o, mi, 0.14], [mi, lo, 0]]) many(SIDES, (n) => {
		const p = (n + 0.5) / SIDES * TAU, z = (n + 1) % SIDES, lit = max(0, cos(p) * 0.62 + sin(p) * 0.72);
		// The wax lets light through: the far wall glows
		quad(c, A[n], A[z], B[z], B[n], css(mix(tone(C.wax, t * (0.2 + e + 0.5 * lit)), tone(C.honey, t * (0.3 + 0.5 * lit)), dark ? 0.6 : 0.4)));
	});
	shape(c, lo, fade(c, 0, mid[1] - r * 0.7, 0, mid[1] + r * 0.7, k === 3 ? C.wax : C.honey, k === 3 ? [[0, t * 0.5], [1, t * 0.7]] : [[0, t * (dark ? 0.06 : 0.2)], [1, t * (dark ? 0.4 : 0.5)]]));
	c.restore();
	if (k === 1) honey(c, f, q, g);
}
// Honey stands in a cell: darkest under the upper rim, and a light from inside below
function honey(c, f, q, g) {
	const o = q.ring(0.745, g.r * 0.2), r = g.r * q.m, t = dark ? 0.34 + 0.72 * q.t : 0.62 + 0.38 * q.t, v = (q.h * 9 % 1 - 0.5) * 0.14, [x, y] = at(g, q.a, q.b, g.r * 0.2);
	shape(c, o, ink(C.honey, t * 0.4 + v)); shape(f, o, way(q.h * 3, 0.3));
	c.save(); c.beginPath(); o.forEach((p) => c.lineTo(p[0], p[1])); c.clip();
	puff(c, x + r * 0.12, y + r * 0.3, r * 0.95, C.honey, [[0, t * 0.94 + v, 1], [0.35, t * 0.76 + v, 0.95], [0.75, t * 0.5 + v, 0.6], [1, t * 0.3, 0]]);
	c.restore();
}
// A lid of wax, a little domed and dented
function lid(c, f, q, g) {
	const o = q.ring(0.86, -g.r * 0.06), r = g.r * q.m, t = q.t;
	shape(c, o, ink(C.wax, t * 0.66)); shape(f, o, way(0.8 + q.h, 0.8));
	c.save(); c.beginPath(); o.forEach((p) => c.lineTo(p[0], p[1])); c.clip();
	puff(c, q.x - r * 0.22, q.y - r * 0.26, r * 1.25, C.wax, [[0, t * 0.96, 1], [0.5, t * 0.76, 0.9], [1, t * 0.36, 0.9]]);
	c.restore();
}
// Thick wax on the rims, light on the side that faces the lamp
function rims(g) {
	for (const q of g.c) {
		const r = g.r * q.m, t = q.t, s = q.ring(0.87, 0);
		many(SIDES, (n) => {
			const [x, y] = s[n], [u, v] = s[(n + 1) % SIDES], p = (n + 0.5) / SIDES * TAU, l = cos(p) * 0.62 + sin(p) * 0.72, a = atan2(v - y, u - x), z = hypot(u - x, v - y) * 3.3, w = min(r, hypot(x - q.x, y - q.y) * 1.15);
			lay((x + u) / 2 + near(1.5), (y + v) / 2 + near(1.5), z * (0.46 + rnd() * 0.26), w * (0.19 + rnd() * 0.06), a + near(0.12), tone(C.wax, t * (0.72 + 0.28 * l + near(0.09))), 0.5 + 0.9 * max(0, l), 0.25);
			if (l > 0.25 && rnd() < 0.75) lay((x + u) / 2 - cos(p) * r * 0.06, (y + v) / 2 - sin(p) * r * 0.06, z * (0.26 + rnd() * 0.24), w * 0.1, a + near(0.15), tone(C.wax, min(1, t * 1.06 + near(0.06))), 1.4, 0.3);
			if (l < -0.3) lay((x + u) / 2 - cos(p) * r * 0.13, (y + v) / 2 - sin(p) * r * 0.13, z * 0.4, w * 0.07, a, tone(C.wax, t * 0.2), 0.3, 0.3);
		});
		if (q.kind === 2) many(9, () => { const a = rnd() * TAU, d = r * 0.6 * sqrt(rnd()), u = cos(a) * d, v = sin(a) * d; lay(q.x + u, q.y + v, r * (0.24 + rnd() * 0.3), r * 0.13, q.h * 3 + near(0.7), tone(C.wax, t * clamp(0.82 - (u + v) / r * 0.24 + near(0.12), 0, 1)), 1.1, near(0.6)); });
		if (q.kind === 1) shine(q, g);
	}
}
// The light on honey: a bent stroke along its lower edge, and a small window above
function shine(q, g) {
	const r = g.r * q.m, o = q.ring(0.55, g.r * 0.2), t = dark ? 0.55 + 0.45 * q.t : 1, [x, y] = o[11];
	if (abs(o[0][0] - o[9][0]) < r * 0.7) return;
	for (let i = 1; i < 6; i++) line(o[i][0], o[i][1], o[i + 1][0], o[i + 1][1], r * 0.085, tone(C.honey, t * (0.98 - abs(i - 3) * 0.07)), 1.2, 0.2);
	lay(x, y, r * 0.34, r * 0.11, -0.7, tone(C.honey, t), 1.3, 0.5);
	lay(x - 2, y - 2, r * 0.16, r * 0.06, -0.7, tone(C.wax, t), 1.4, 0.3);
}
function* comb(c, f, g) {
	// The sheet's own thickness, seen past its edge
	shape(c, g.o.map(([x, y]) => [x + 9, y + 10]), ink(C.wax, dark ? 0.12 : 0.3));
	shape(c, g.o, ink(C.wax, dark ? 0.3 : 0.6)); shape(f, g.o, way(1.2, 0.9));
	const n = g.o.length;
	c.lineWidth = g.r * 0.4;
	many(n, (i) => { const [x, y] = g.o[i], [u, v] = g.o[(i + 1) % n]; c.strokeStyle = ink(C.wax, g.t(x, y) * 0.66); c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); });
	let i = 0;
	for (const q of g.c) { cell(c, f, q, g); if (++i % 10 === 0) yield; }
}
// The border: new wax in lumps, the thickest paint of the picture
function border(g) {
	const n = g.o.length;
	many(n, (i) => { const [x, y] = g.o[i], [u, v] = g.o[(i + 1) % n], a = atan2(v - y, u - x), l = hypot(u - x, v - y), N = [sin(a) * g.turn, -cos(a) * g.turn], s = -N[0] * 0.5 - N[1] * 0.75; many(ceil(l / 4), () => { const k = rnd(), e = near(g.r * 0.2), p = lerp(x, u, k) + N[0] * e, q = lerp(y, v, k) + N[1] * e; lay(p, q, 16 + rnd() * 26, 9 + rnd() * 8, a + near(0.35), tone(C.wax, g.t(p, q) * clamp(0.66 + 0.3 * s * (0.6 + e / g.r) + near(0.13), 0.1, 1.05)), 0.6 + 0.8 * max(0, s), near(0.6)); }); });
}

/* ── The bees ── solid bodies, seen from any side. x ahead, y to its left, z up from its back; 1 is about a thorax wide
   q: x, y, s size, h where it heads, o how far it rolls, p how far it looks at us */
function see(q, [x, y, z], s = 1) {
	const a = cos(q.o), b = sin(q.o), v = y * a - z * b, w = y * b + z * a, c = cos(q.p), d = sin(q.p), u = x * c - w * d, e = cos(q.h), g = sin(q.h);
	return [(u * e - v * g) * s, -(u * g + v * e) * s, x * d + w * c];
}
const oval = (x, y, z, a, b, c) => (s, p) => [x + a * cos(s * PI), y + b * sin(s * PI) * sin(p), z + c * sin(s * PI) * cos(p)];
const CHEST = oval(0.22, 0, 0.04, 0.62, 0.56, 0.55), SKULL = oval(0.98, 0, -0.1, 0.28, 0.46, 0.43), EYES = [-1, 1].map((e) => oval(1.02, e * 0.34, -0.03, 0.17, 0.11, 0.27));
const TAIL = (q) => (s, p) => { const r = 0.61 * sin(PI * s ** 0.64) ** 0.72, x = -0.34 - 1.72 * s; return [x, r * sin(p), 0.02 - q.sag * s * s + r * 0.92 * cos(p)]; };
// A place on a body: where, which way it faces, and the way around it
function spot(q, go, s, p) {
	const a = go(s, p), b = go(s, p + PI), m = mix(a, b, 0.5), u = go(s + 0.01, p), v = go(s, p + 0.01), d = [0, 1, 2].map((i) => u[i] - a[i]), e = [0, 1, 2].map((i) => v[i] - a[i]);
	let n = unit([d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]);
	if (dot(n, [0, 1, 2].map((i) => a[i] - m[i])) < 0) n = n.map((x) => -x);
	return [see(q, a, q.s), see(q, n), see(q, e), n];
}
// The lamp from above, and warm light that the honey gives back from below
const glance = (n) => clamp((dark ? 0.1 : 0.2) + (dark ? 0.72 : 0.66) * smooth(-0.25, 1, dot(n, LAMP)) + 0.2 * smooth(0.2, 1, n[0] * 0.45 + n[1] * 0.8) + 0.1 * smooth(0.5, 0, n[2]), 0, 1);
function body(c, f, q, go, paint, h = 0.5) {
	for (let s = 0.01; s < 1; s += 0.03) for (let p = 0; p < TAU; p += 0.11) {
		const [a, n, e] = spot(q, go, s, p);
		if (n[2] < -0.12) continue;
		c.fillStyle = css(paint(s, p, glance(n))); c.fillRect(a[0] - 4, a[1] - 4, 8, 8);
		f.fillStyle = way(atan2(e[1], e[0]), h); f.fillRect(a[0] - 4, a[1] - 4, 8, 8);
	}
}
// Dark rings on an amber tail, the last ones darkest
const RINGS = 5.6;
const belt = (s, t) => { const k = s * RINGS % 1, d = clamp(smooth(0.42, 0.72, k) + smooth(0.62, 0.86, s) * 0.8 + smooth(0.07, 0, s), 0, 1); return mix(tone(C.amber, t * 1.05), tone(C.shell, t * 0.62), d); };
function* bug(c, f, q) {
	const parts = [() => body(c, f, q, TAIL(q), (s, p, t) => belt(s, t)), () => body(c, f, q, CHEST, (s, p, t) => tone(C.fur, t * 0.86), 0.9), () => { body(c, f, q, SKULL, (s, p, t) => mix(tone(C.shell, t * 0.8), tone(C.fur, t * 0.85), 0.9 * smooth(0.12, 0.34, s))); EYES.forEach((e) => body(c, f, q, e, (s, p, t) => tone(C.shell, t * t * 0.5), 0.3)); }];
	if (q.p < -0.2) parts.reverse();
	for (const p of parts) { p(); yield; }
}
// Hair: short strokes that lie backward and stand up at the outline
function hair(q, go, n, l, paint, up = 0.6) {
	many(n, () => {
		const s = 0.04 + rnd() * 0.92, p = rnd() * TAU, [a, m, , N] = spot(q, go, s, p);
		if (m[2] < -0.3) return;
		const d = see(q, [N[0] * up - 0.55, N[1] * up + near(0.25), N[2] * up + near(0.25)]), e = l * (0.7 + rnd() * 0.6) * q.s, t = glance(m);
		lay(a[0] + d[0] * e * 0.4, a[1] + d[1] * e * 0.4, e, 3.1, atan2(d[1], d[0]), paint(s, clamp(t + near(0.11) + 0.16 * smooth(0.45, 0, m[2]), 0, 1)), 0.3 + t * 0.7, near(0.6));
	});
}
// Six legs: thigh, shin, foot. [root, knee, ankle, toe] for front, middle and hind ones
const WALK = [[[0.5, 0.25, -0.35], [0.92, 0.72, -0.1], [1.3, 0.92, -0.62], [1.62, 0.95, -0.8]], [[0.2, 0.3, -0.4], [0.2, 0.98, -0.05], [0.05, 1.3, -0.62], [-0.08, 1.6, -0.82]], [[-0.1, 0.25, -0.4], [-0.6, 0.86, -0.02], [-1.02, 1.1, -0.6], [-1.42, 1.3, -0.82]]];
const HANG = [[[0.5, 0.25, -0.35], [0.95, 0.5, -0.5], [0.95, 0.55, -1], [1.16, 0.5, -1.25]], [[0.2, 0.3, -0.4], [0.3, 0.62, -0.72], [-0.05, 0.66, -1.24], [-0.02, 0.6, -1.6]], [[-0.1, 0.25, -0.4], [-0.35, 0.56, -0.72], [-0.86, 0.6, -1.14], [-1.24, 0.52, -1.5]]];
function legs(q, close) {
	for (const e of [-1, 1]) {
		if ((e * sin(q.o) > 0.3) !== close) continue;
		(q.fly ? HANG : WALK).forEach((g, j) => {
			const s = g.map(([x, y, z], i) => see(q, [x + (i > 1 ? 0.12 * sin(j * 2.1 + e + q.h * 3) : 0), y * e, z], q.s)), w = q.s * 0.115, k = close ? 0.14 : 0;
			many(3, (i) => {
				const [a, b] = [s[i], s[i + 1]], hind = j === 2 && i === 1, v = w * [1.3, hind ? 1.7 : 1.05, 0.66][i];
				const z = v * (i ? 0.72 : 0.9), d = atan2(b[1] - a[1], b[0] - a[0]), up = cos(d) > 0 ? 1 : -1;
				limb(a, b, v, z, tone(C.shell, 0.16 + k));
				limb([a[0] + sin(d) * v * 0.2 * up, a[1] - cos(d) * v * 0.2 * up], [b[0] + sin(d) * z * 0.2 * up, b[1] - cos(d) * z * 0.2 * up], v * 0.42, z * 0.36, tone(C.amber, 0.38 + k * 1.6), 0.9);
				many(3, (n) => { const t = 0.25 + n * 0.25; lay(lerp(a[0], b[0], t) - sin(d) * v * 0.5 * up, lerp(a[1], b[1], t) + cos(d) * v * 0.5 * up, v * 1.1, 2.2, d + 0.6 * up, tone(C.amber, 0.44 + k), 0.6); });
				if (i) lay(a[0], a[1], v * 1.6, v * 1.2, d + 0.8, tone(C.shell, 0.34 + k), 1, 0.4);
				// Pollen in the basket of the hind leg
				if (hind && q.load) many(16, () => { const r = w * 1.5 * sqrt(rnd()), d = rnd() * TAU, u = cos(d) * r, h = sin(d) * r; lay(lerp(a[0], b[0], 0.6) + u, lerp(a[1], b[1], 0.6) + h * 1.3, w * 1.3, w * 0.8, d, tone(C.honey, 0.68 - (u + h) / r * 0.12 + near(0.1)), 1.3, 0.5); });
			});
		});
	}
}
function coat(q) {
	const tail = TAIL(q);
	// Pale down at the hem of each ring, gloss on the amber
	hair(q, tail, 190, 0.16, (s, t) => belt(s, t * 1.06), 0.2);
	many(5, (i) => many(30, () => { const s = (i + 0.03 + rnd() * 0.1) / RINGS + 0.02, p = rnd() * TAU, [a, m] = spot(q, tail, s, p), d = see(q, [-1, 0, 0]); if (m[2] > -0.1) lay(a[0], a[1], q.s * 0.13, 3, atan2(d[1], d[0]) + near(0.4), tone(C.fur, glance(m) * 0.92 + 0.06), 1, near(0.4)); }));
	many(60, () => { const s = 0.1 + rnd() * 0.75, p = rnd() * TAU, [a, m, e] = spot(q, tail, s, p), g = dot(m, LAMP); if (g > 0.86) lay(a[0], a[1], q.s * 0.2, 4, atan2(e[1], e[0]), mix(belt(s, 1), [255, 250, 230], 0.55), 1.4, 0.4); });
	hair(q, CHEST, 850, 0.24, (s, t) => tone(C.fur, t));
	hair(q, SKULL, 260, 0.13, (s, t) => tone(C.fur, t * 0.92), 0.9);
	// Eyes: dark and smooth, with one clear light
	for (const e of EYES) { let best = -1, b; many(80, () => { const [a, m, v] = spot(q, e, 0.1 + rnd() * 0.8, rnd() * TAU), l = dot(m, LAMP); if (m[2] < 0.05) return; if (l > best) { best = l; b = [a, v]; } lay(a[0], a[1], q.s * 0.14, 4, atan2(v[1], v[0]), mix(tone(C.shell, 0.04 + 0.3 * max(0, l) ** 2), tone(C.amber, 0.5), 0.4 * smooth(0.1, -0.6, l)), 0.3); }); if (best > 0.3) { const [a, v] = b, t = atan2(v[1], v[0]); lay(a[0], a[1], q.s * 0.17, 6, t, tone(C.veil, 0.5), 0.9, 0.3); lay(a[0], a[1], q.s * 0.09, 3.6, t, tone(C.veil, 1), 1.4); } }
	legs(q, true);
}

/* Wings: a thin glaze with brown veins. u runs from the root to the tip, v across */
const lead = (u) => 0.1 * sin(PI * u ** 0.8), rear = (u) => -0.36 * sin(PI * u ** 1.15) ** 0.62 * (0.45 + 0.55 * smooth(0, 0.55, u));
function wing(q, e) {
	const w = q.w, sets = [[0.66, [-0.12, 0.22, 0.34], 0.2], [1, [0.2, 0.26, 0.42], 0]];
	for (const [k, [bx, by, bz], back] of sets) {
		// Folded over the tail, or raised in flight
		const A = q.fly ? unit([-0.42 - back * 1.8, e * 0.62, 0.8 - back * 0.9]) : unit([-cos(w + back), e * sin(w + back), 0.12]), B = q.fly ? unit([0.9, e * 0.1, 0.35]) : [sin(w + back), e * cos(w + back), 0.1];
		const L = 1.95 * k, P = (u, v) => see(q, [0, 1, 2].map((i) => [bx, by * e, bz][i] + A[i] * u * L + B[i] * v * L), q.s), bit = (u0, v0, u1, v1, wd, t, h, b) => { const [x, y] = P(u0, v0), [x1, y1] = P(u1, v1); line(x, y, x1, y1, wd, t, h, b); };
		const S = q.s / 100;
		many(70, (i) => { const u = 0.08 + 0.86 * rnd(), r = rnd(), v = lerp(rear(u) * 0.9, lead(u) * 0.8, r), d = 0.13 + rnd() * 0.08; bit(max(0, u - d), v * 0.94, min(0.97, u + d), v * (u > 0.7 ? 0.8 : 1), (14 + rnd() * 9) * S, tone(C.veil, 0.25 + 0.55 * rnd()), -(dark ? 0.13 : 0.15) - 0.08 * r, near(0.2)); });
		// Light that slides over it
		many(16, () => { const u = 0.42 + rnd() * 0.4, v = lerp(rear(u), lead(u), 0.5 + rnd() * 0.4); bit(u - 0.1, v, u + 0.1, v, 8 * S, tone(C.veil, 0.9), -0.38, 0.1); });
		const vein = (s, wd, t, h = 0.9) => { for (let i = 1; i < s.length; i++) bit(...s[i - 1], ...s[i], wd * S, t, h); }, brown = tone(C.amber, 0.34), pale = tone(C.veil, dark ? 0.78 : 0.3), run = (n, a, z, go) => { const s = []; many(n + 1, (i) => { const u = lerp(a, z, i / n); s.push([u, go(u)]); }); return s; };
		vein(run(12, 0.02, 1, rear), 2.6, pale, -0.75);
		vein(run(10, 0, 0.98, lead), 5, brown, 1); vein(run(10, 0.1, 0.9, (u) => lead(u) + 0.008), 2, tone(C.amber, 0.8), 1);
		for (const r of [0.74, 0.5, 0.26]) vein(run(7, 0.03, r > 0.6 ? 0.9 : 0.84 - (0.5 - r) * 0.5, (u) => lerp(rear(u), lead(u), r + 0.06 * sin(u * 9 + r * 20))), 2.6, brown, -0.8);
		for (const [u, a, b] of [[0.34, 0.28, 0.52], [0.5, 0.5, 0.76], [0.62, 0.24, 0.52], [0.7, 0.52, 0.76], [0.84, 0.76, 1]]) bit(u, lerp(rear(u), lead(u), a), u + 0.04, lerp(rear(u + 0.04), lead(u + 0.04), b), 2.4 * S, brown, -0.8);
	}
}
// Feelers are painted anew in each picture: a shaft, an elbow, and a whip that feels about
function feelers(q, T, k) {
	for (const e of [-1, 1]) {
		const a = (0.16 * sin(T * 1.9 + e + q.h) + 0.1 * sin(T * 3.7 + e * 2)) * (0.5 + k * 1.5), b = 0.14 * sin(T * 2.6 + e * 1.4 + q.h) * (0.5 + k * 1.6), s = [[1.2, e * 0.1, 0.12], [1.5 + b * 0.3, e * (0.3 + a * 0.4), 0.42], [1.82, e * (0.4 + a), 0.34 + b], [2.1, e * (0.44 + a * 1.9), 0.1 + b * 2]].map((p) => see(q, p, q.s).slice(0, 2)), w = q.s * 0.062;
		many(3, (i) => { const a = s[i], b = s[i + 1]; line(...a, ...b, w * 1.5, tone(C.shell, 0.16)); line((a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3, b[0], b[1], w * 1.5, tone(C.shell, 0.16)); line(a[0] - 1, a[1] - 1.5, b[0] - 1, b[1] - 1.5, w * 0.4, tone(C.amber, 0.46), 1); });
	}
}

/* ── The picture ── */
let gx, ly, big, low, far, bees, fills, hover;
// The shade a bee throws: many thin glazes, only where there is wax under it
const shadow = (q, g) => many(150, () => { const a = rnd() * TAU, r = sqrt(rnd()), u = (-0.45 + cos(a) * r * 1.6) * q.s, v = sin(a) * r * 0.95 * q.s, x = q.x + u * cos(q.h) + v * sin(q.h) + q.s * 0.24, y = q.y - u * sin(q.h) + v * cos(q.h) + q.s * 0.34; if (inside(g.o, x, y)) lay(x, y, q.s * 0.5, q.s * 0.3, -q.h + near(0.4), tone(C.wax, dark ? 0.03 : 0.1), dark ? -0.16 : -0.08); });
function* room(c, f) {
	c.fillStyle = fade(c, 0, 0, W, HI, C.wall, dark ? [[0, 0.34], [0.3, 0.56], [0.6, 0.3], [1, 0.12]] : [[0, 0.3], [0.3, 0.6], [0.6, 0.8], [1, 0.36]]); c.fillRect(0, 0, W, HI);
	f.fillStyle = way(0.8, 0.3); f.fillRect(0, 0, W, HI);
	// A soft light behind the flying bee, a warm one around the comb
	puff(c, 430 * K, 430, 620 * K, C.wall, [[0, dark ? 0.8 : 0.92, 0.75], [0.5, dark ? 0.6 : 0.8, 0.4], [1, 0.5, 0]]);
	puff(c, gx + 430 * K, 700 * K, 900 * K, C.honey, dark ? [[0, 0.5, 0.7], [0.5, 0.26, 0.45], [1, 0, 0]] : [[0, 1, 0]]);
	many(130, () => { const x = rnd() * W, y = rnd() * HI, r = 50 + rnd() * 160; puff(c, x, y, r, C.wall, [[0, (dark ? 0.42 : 0.66) + near(0.26), dark ? 0.16 : 0.22], [1, 0.4, 0]]); blob(f, x, y, r, r * 0.5, rnd() * 3, way(0.8 + near(0.9), 0.15 + rnd() * 0.4)); });
	yield;
	// Other combs hang farther back, in the haze
	for (const g of far) { for (const x of [c, f]) { x.save(); x.translate(g.at, 0); x.scale(K, K); } shape(c, g.o, ink(C.wall, g.k)); for (const q of g.c) { shape(c, q.e, ink(C.wall, g.k + 0.05)); shape(c, q.ring(0.82, 0), ink(C.wall, g.k - 0.06)); shape(f, q.e, around(f, q.x, q.y, 0, 0.5)); } c.restore(); f.restore(); yield; }
}
// Honey gathers at the tip, over the lowest rims
const RUN = [[478, 918, 9], [474, 936, 36], [470, 960, 44], [463, 984, 35], [456, 1010, 22], [451, 1034, 13], [448, 1060, 6]];
const flow = (t, u) => { const i = min(5, floor(t)), k = t - i, [a, b] = [RUN[i], RUN[i + 1]], e = smooth(0, 1, k), d = atan2(RUN[min(6, round(t) + 1)][0] - RUN[max(0, round(t) - 1)][0], 100); return [lerp(a[0], b[0], e) + u * lerp(a[2], b[2], k) * cos(d), lerp(a[1], b[1], k) - u * lerp(a[2], b[2], k) * sin(d) * 0.6, d]; };
// Clear in the middle, dark along its sides, with the lamp on its left shoulder
function stream(c, f) {
	for (let t = 0; t < 6; t += 0.05) for (let u = -1; u < 1; u += 0.08) { const [x, y, d] = flow(t, u); c.fillStyle = ink(C.honey, 0.34 + 0.6 * exp(-(((u - 0.34) / 0.36) ** 2)) * smooth(0, 3, t) + 0.12 * smooth(3, 6, t) - 0.2 * smooth(0.7, 1, abs(u))); c.fillRect(x - 3, y - 3, 7, 7); f.fillStyle = way(1.57 - d, 0.3); f.fillRect(x - 3, y - 3, 7, 7); }
}
function gloss() { for (const [a, b, u, w, h] of [[0.8, 2.4, -0.56, 11, 1], [2.7, 3.2, -0.5, 7, 1], [1.4, 4.4, 0.7, 5, 0.96], [0.5, 5.6, -0.9, 5, 0.2], [3.6, 5.4, -0.3, 4, 1]]) for (let t = a; t < b; t += 0.3) { const [x, y] = flow(t, u), [v, z] = flow(t + 0.35, u); line(x, y, v, z, w * sin((t - a + 0.2) / (b - a + 0.4) * PI), tone(h === 1 ? C.wax : C.honey, h), 1.2); } }
function bead(c, f) { const s = bend('0,-62 -8,-36 -22,-12 -25,8 -15,25 0,31 15,25 25,8 22,-12 8,-36'); shape(c, s, fade(c, 0, -60, 0, 30, C.honey, [[0, 0.66, 1], [0.5, 0.36, 1], [1, 0.26, 1]])); shape(f, s, way(1.4, 0.3)); puff(c, 7, 13, 23, C.honey, [[0, 1, 1], [0.4, 0.84, 0.95], [1, 0.4, 0]]); }

// In a narrow window the combs are smaller and keep to the sides: fit() says where a place on them lies, and how large they are
let right = 1, left = 1, edge = 0, air = 1;
const fit = (p, x, y) => p[1] ? [edge + x * left, HI - (HI - y) * left, left] : [W - (W - x) * right + (W > 1e3) * 500 * K * (1 - right), y * right, right];
let count = 0, next = 0, stay = 0, level = [], out = 99, drop = 5;
// How a bee and all its parts are laid
function lie(o, q, n, X, Y, turn, beat, k, size) {
	const p = [q.ax + q.x * K, q.ay + q.y * K], to = { pivot: p, x: X, y: Y, turn, size }, w = (e, more, alpha = 1) => o.draw(n + (e < 0 ? 'r' : 'l'), { ...to, turn: turn + more * e, alpha });
	// Which wing is behind the body
	const back = sin(q.o) > 0 ? -1 : 1, flap = (e) => { if (q.fly) { const b = sin(o.T * 31) * 0.16; w(e, b + 0.1, 0.62); w(e, b - 0.16, 0.5); } else w(e, beat); };
	if (q.fly) flap(back);
	o.draw(n, to);
	if (!q.fly) flap(back);
	begin(0, 0);
	feelers(q, o.T * LIVELY, k);
	const a = cos(turn), b = sin(turn);
	o.dabs(list.map(([x, y, l, w, d, ...r]) => [X + (x * a - y * b) * size, Y + (x * b + y * a) * size, l * size, w * size, d + turn, ...r]));
	flap(-back);
}

oil({
	picture(d, w, k) {
		C = d ? NIGHT : NOON; W = w; K = k; dark = d; gx = W - 800 * K;
		const pool = (x, y) => d ? clamp(0.26 + 0.82 * bell(x, y, 440, 560, 400, 420), 0, 1) : clamp(0.66 + 0.36 * bell(x, y, 400, 440, 420, 460) - 0.16 * smooth(600, 900, x), 0, 1);
		big = cells({ x: 590, y: 640, m: 1000, R: 900, Q: 1400, r: 86, turn: -1, t: pool, o: bend('330,-60 262,70 150,190 74,330 62,470 104,610 138,730 220,850 318,960 436,1030 540,1014 640,930 716,800 800,690 900,610 900,-60'),
			kind: (x, y, h) => y < 250 + 90 * sin(x * 0.013) ? (h < 0.8 ? 2 : 1) : h < 0.44 ? 1 : h < 0.52 ? 2 : 0 });
		low = cells({ m: 900, x: 400, y: 60, R: 900, Q: 560, r: 78, turn: 1, t: (x, y) => d ? clamp(0.16 + 0.8 * bell(x, y, 560, -250, 380, 190), 0, 1) : 0.8 + 0.16 * smooth(-60, -280, y), o: bend('-60,-170 60,-226 220,-282 390,-296 560,-248 690,-170 780,-74 830,60 400,90 -60,90'),
			kind: (x, y, h) => h < 0.42 ? 1 : h < 0.58 ? 2 : 0 });
		far = [[W - 1010 * K, 0.3, '40,-60 -10,120 40,330 150,490 290,560 420,480 500,300 540,-60'], [70 * K, d ? 0.5 : 0.24, '60,-60 50,60 110,200 220,290 340,270 430,160 480,40 490,-60']].map(([x, t, s]) => Object.assign(cells({ m: 1500, x: 250, y: 200, R: 500, Q: 500, r: 40, o: bend(s), kind: () => 0, t: () => 1 }), { at: x, k: d ? t - 0.06 : t + 0.16 }));
		const on = [gx, 0], foot = [0, HI];
		bees = { a: { x: 520, y: 430, s: 102, h: 2.35, o: 0.42, p: 0.18, w: 0.4 }, b: { x: 196, y: 330, s: 80, h: -1.9, o: -0.5, p: -0.15, w: 0.3 }, c: { x: 388, y: 872, s: 84, h: 0.5, o: -1, p: 0.25, w: 0.36, load: 1 }, d: { x: 520, y: -330, s: 88, h: 0.12, o: -1.3, p: 0.4, w: 0.34 }, e: { x: 0, y: 0, s: 112, h: 0.42, o: -1.02, p: 0.3, w: 0, fly: 1, load: 1 } };
		for (const n in bees) { const q = bees[n]; q.sag = q.fly ? 0.62 : 0.25; [q.ax, q.ay] = n === 'e' ? [440 * K, 430] : n === 'd' ? foot : on; }
		// Cells that are still empty, and no bee over them
		fills = [];
		for (const [g, p] of [[big, on], [low, foot]]) for (const q of g.c) if (q.kind === 0 && q.e[0][0] - q.e[9][0] > g.r * 1.25 && q.x > 60 && (g !== low || q.y < -20) && !Object.values(bees).some((b) => (b.ax === p[0] && b.ay === p[1]) && hypot(b.x - 0.5 * b.s * cos(b.h) - q.x, b.y + 0.5 * b.s * sin(b.h) - q.y) < b.s * 1.35)) fills.push({ q, g, p });
		fills.sort((a, b) => a.q.h * 7 % 1 - b.q.h * 7 % 1); fills.length = min(14, fills.length);
		const fine = [[24, 8, 3, 0.5, 0.2, 0.1], [15, 5, 4, 0.9, 0.25, 0.14], [11, 3.4, 2, 1, 0.25, 0.12, { fine: 1 }]], thick = [[30, 10, 3, 0.5, 0.2, 0.12], [18, 6, 4, 0.9, 0.25, 0.16], [12, 4, 2, 1, 0.25, 0.14, { fine: 1 }]];
		const sheets = [
			{ name: 'room', solid: true, coats: [{ paint: room, passes: [[140, 40, 3, 0.25, 0.5, 0.1], [76, 20, 2.4, 0.35, 0.6, 0.11], [40, 9, 1.4, 0.4, 0.7, 0.12]] }] },
			{ name: 'big', at: on, x: -20, y: -10, w: 860, h: 1080, coats: [{ paint: (c, f) => comb(c, f, big), passes: thick }, { dabs: () => rims(big) }, { dabs: () => border(big) }, { paint: stream, passes: fine }, { dabs: gloss }] },
			{ name: 'low', at: foot, x: -20, y: -350, w: 920, h: 360, coats: [{ paint: (c, f) => comb(c, f, low), passes: thick }, { dabs: () => rims(low) }, { dabs: () => border(low) }] },
			{ name: 'drop', sprite: true, at: on, x: -40, y: -80, w: 80, h: 130, coats: [{ paint: bead, passes: fine }, { dabs() { lay(-11, 0, 24, 7, 1.9, tone(C.wax, 1), 1.4, 0.4); lay(-12, 15, 7, 5, 1, tone(C.wax, 1), 1.4); lay(9, 21, 24, 4, -0.5, tone(C.honey, 1), 1, 0.5); } }] },
			...fills.map(({ q, g, p }, i) => ({ name: 'f' + i, sprite: true, at: p, x: q.x - g.r, y: q.y - g.r, w: g.r * 2, h: g.r * 2, coats: [{ paint: (c, f) => honey(c, f, { ...q, t: min(1, q.t * 1.3 + 0.15) }, g), passes: fine }, { dabs: () => shine({ ...q, t: 1 }, g) }] }))
		];
		for (const n in bees) {
			const q = bees[n], to = [q.ax + q.x * K, q.ay + q.y * K], b = 2.7 * q.s, one = (name, coats) => ({ name, sprite: true, at: to, x: -b, y: -b, w: 2 * b, h: 2 * b, coats });
			if (!q.fly) sheets.push({ ...one(n + 's', [{ dabs() { begin(q.ax, q.ay); shadow(q, n === 'd' ? low : big); } }]) });
			sheets.push(one(n, [{ dabs: () => legs(q, false) }, { paint: (c, f) => bug(c, f, q), passes: fine }, { dabs: () => coat(q) }]), one(n + 'r', [{ dabs: () => wing(q, -1) }]), one(n + 'l', [{ dabs: () => wing(q, 1) }]));
		}
		return { ground: d ? '4a2c12' : 'c8b084', light: { angle: 0.75, relief: d ? 1 : 0.6, reach: d ? 240 : 360, bare: d ? 0.8 : 0.5 }, sheets };
	},
	change(o, state, ended) {
		if (state === 'writing') next = 0.2;
		if (state === 'idle' && ended === 'done' && FLY_OFF && out > AWAY) out = 0;
	},
	// Kind 10 to 11: honey that rises in its cell
	move: 'if(k>=10.){vec2 q=(p-R.xy)/R.zw;return 1.-q.y+.03*sin(q.x*9.+T*1.5)<fract(k)*.9+.05?vec2(0):vec2(9e4);}return vec2(0);',
	// Z[0]: the glow, and a gleam that runs over the comb from Z[0].y, Z[0].z
	tint: 'if(k<3.)return c;float l=dot(c,vec3(.3,.6,.1)),s=smoothstep(.12,.5,c.r-c.b),d=distance(p,Z[0].yz)-Z[0].w;c*=1.+Z[0].x*s*vec3(1.,.72,.2);return mix(c,vec3(1.,.84,.5),exp(-d*d/16000.)*(.2+.5*s)*step(1.,Z[0].w));',
	frame(o) {
		const T = o.T, r = o.think, v = o.write, t = o.since;
		o.Z[0] = GLOW * ((dark ? 0.05 : 0.02) * sin(T * 0.6) + r * 0.2 * sin(T * 2.2) + 0.12 * v); o.Z[1] = gx + 420 * K; o.Z[2] = 1040 * K; o.Z[3] = t < 7 ? t * 480 : 0;
		// The combs and the flying bee find room beside the text
		const ease = (v, to) => v + (to - v) * min(1, o.real * 4), phone = W < 1000, put = (n, p, more) => { const [x, y, size] = fit(p, ...p); o.draw(n, { ...more, pivot: p, x, y, size }); }, R = [gx, 0], L = [0, HI];
		right = ease(right, phone ? 0.62 : clamp((o.gap + 330) / 880 / K, 0.74, 1)); left = ease(left, phone ? 1 : clamp((o.gap + 110) / 540 / K, 0.72, 1)); air = ease(air, phone ? 0.9 : clamp((o.gap + 110) / 470 / K, 0.72, 1)); edge = ease(edge, max(0, o.edge - 60) - 480 * K * (1 - left));
		o.draw('room'); put('low', L, { kind: 3 });
		// A drop comes out behind the tip of the comb, hangs on its thread and falls
		if (DRIP_EVERY > 0) {
			drop += o.dt * (1 + v); if (drop > DRIP_EVERY) drop = 0;
			const fall = max(0, drop - DRIP_EVERY * 0.8), y = 985 + 105 * smooth(0, DRIP_EVERY * 0.8, drop) + 500 * fall * fall, e = fall ? max(1040, y - 60 - fall * 200) : 1000;
			begin(gx, 0);
			if (y < 1400 / K) { if (fall < 0.5) { line(446, 1000, 446, fall ? 1040 : y - 30, 9, tone(C.honey, 0.5)); line(445, 1000, 445, fall ? 1040 : y - 30, 3.5, tone(C.honey, 0.92), 1); } o.dabs(list.map(([x, y, l, w, ...r]) => { const [X, Y, z] = fit(R, x, y); return [X, Y, l * z, w * z, ...r]; })); const [u, v, size] = fit(R, gx + 446 * K, y * K); o.draw('drop', { pivot: R, x: u, y: v, size }); }
		}
		put('big', R, { kind: 3 });
		// Cells fill while the AI writes. When all are full, they are emptied and filled again
		if (o.state === 'writing') { stay = 0; if ((next -= o.dt) < 0) { next = FILL_EVERY; count = count >= fills.length ? 2 : count + 1; } } else if (count && (stay += o.dt) > KEEP_HONEY) { stay -= 3; count--; }
		fills.forEach((q, i) => { level[i] = clamp((level[i] || 0) + o.dt / 2 * (i < count ? 1 : -1), 0, 0.995); if (level[i] > 0.01) put('f' + i, q.p, { kind: 10 + level[i] }); });
		for (const n in bees) {
			const q = bees[n];
			if (q.fly) continue;
			const x = q.ax + q.x * K, y = q.ay + q.y * K, p = q.h * 5, go = r * LIVELY, step = max(0, sin(T * 0.23 + p)) ** 12 * LIVELY;
			// A waggle while the AI thinks: the bee swings from side to side as in its dance
			const turn = 0.03 * sin(T * 0.5 + p) * LIVELY + go * 0.13 * sin(T * 9 + p) * (0.5 + 0.5 * sin(T * 1.3 + p)) + step * 0.14 * sin(T * 2 + p), ahead = (step * 12 + go * 9 * sin(T * 1.3 + p)) * K;
			const [X, Y, size] = fit(n === 'd' ? L : R, x + cos(q.h) * ahead, y - sin(q.h) * ahead);
			o.draw(n + 's', { pivot: [x, y], x: X, y: Y, size });
			lie(o, q, n, X, Y, turn, 0.015 * sin(T * 1.1 + p) + (go + step) * 0.13 * (0.7 + sin(T * 23 + p)), max(r, step, v * 0.3), size);
		}
		// The flying bee. At the end it climbs out of the picture and comes back later
		if (out < AWAY + 4) out += o.dt;
		const q = bees.e, gone = out < AWAY ? smooth(0.2, 3.2, out) ** 1.6 : 1 - smooth(AWAY, AWAY + 3.5, out), loop = sin(min(1, out / 3.2) * PI) * (out < AWAY ? 1 : 0), side = air < 1 && !phone ? o.edge + 205 * K * air : phone ? 165 : q.ax, x = side + (22 * sin(T * 0.7) + 12 * sin(T * 1.9) + 70 * r * sin(T * 1.6)) * K + (loop * 40 - gone * 160) * K, y = (phone ? 150 : q.ay) + (18 * sin(T * 0.9 + 1) + 8 * sin(T * 2.3) + 60 * r * sin(T * 3.2)) * K - gone * 860 + loop * 120;
		if (gone < 0.99) lie(o, q, 'e', x, y, 0.05 * sin(T * 0.8) - loop * 0.5 + 0.16 * r * cos(T * 1.6), 0, max(0.4, r), air);
	}
});
