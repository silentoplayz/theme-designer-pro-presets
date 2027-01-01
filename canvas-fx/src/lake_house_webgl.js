/**
 * Title: House in the Lake (WebGL)
 * Description: An oil painting of an old house in a misty lake. Rings spread over the water while the AI thinks, a boat is rowed while it writes, and a fish leaps at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED = 1; // speed (0-3)
const MIST = 1; // mist over the lake (0-2)
const RIPPLES = 1; // how much the water moves (0-2)
const RINGS = 1; // rings on the water (0-2)
const FISH_EVERY = 75; // seconds between fish, 0 for none (0-600)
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
// A closed shape from points, 'x,y x,y' or [[x, y], ...]
function shape(c, pts, fill) {
	c.beginPath();
	for (const q of pts.map ? pts : pts.split(' ').map((q) => q.split(','))) c.lineTo(...q);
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
uniform vec4 R,K,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*M.y;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2(a*p.x-b*p.y,b*p.x+a*p.y);p=p*K.z+K.xy;gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,K,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move || 'return vec2(0);'}}
vec3 tint(vec2 p,vec3 c,float k){${tint || 'return c;'}}
void main(){vec2 p=O.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d);h=texture(B,d);h.z=O.z*c.a;if(c.a>.003)c.xyz=tint(p*K.z+K.xy,c.xyz/c.a,O.w)*c.a;}`;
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
float k=K.w*smoothstep(p.x<K.x?N.w:300.,-40.,d);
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
	const o = { at: [0, 0, 1], hero: 0, W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, lo: 0, left: 0, Z: new Float32Array(16) };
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more };
		use(u);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, 0, q.fine || 0, turn);
		put('Y', o.w2, HI, 0, 0);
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
					if (it && it.next) while (!it.next().done) { cc.getImageData(0, 0, 1, 1); yield; }
					if (!s.sprite) calm.drawImage(kit[0], s.x / W * 96, s.y / HI * 48, s.w / W * 96, s.h / HI * 48);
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
		const now = performance.now(), until = now + (pic ? 9 : 22);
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
	o.draw = (name, kind = 0, x = 0, y = 0, turn = 0, size = 1, px = 0, py = 0) => {
		const s = pic.by[name], u = progs.sheet;
		use(u);
		bind(0, s.a); bind(1, s.b);
		put('R', s.x, s.y, s.w, s.h);
		put('M', turn, size, px, py);
		put('O', s.x + x, s.y + y, o.hero, kind);
		put('K', ...o.at, 0);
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
		o.left = lo; o.lo = band[0] - band[1];
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		use(u);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		put('X', canvas.width, canvas.height, pic.dark ? 1.9 : 0, 0);
		put('K', band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0) * (HI > 2e3 ? 0.9 : 1));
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


// The paints, each from deep to pale: sky, rock, sea, leaf, wall, gray, rust, roof, lamp, wood, cloth, door
const EVENING = [
	'04101a 08202e 0e3646 1c5664 438288 92bdae e8e8c4', '04121a 0a222c 143a46 2a5a64 548488 92b4ac', '020c10 04191f 072c34 0d444d 1c676c 4e9a94 a8d4c2 eef4d8',
	'02090a 06161a 0e2a28 1e4a3e 467254 8ca474', '141824 2e303c 565452 857a64 bca882 ead8ac', '120c16 2c1a26 54302e 84483a b06e50 d8a880',
	'54200c ae5016 f09a34 ffd480 fff6d0', '0c0a10 241a1e 48302a 785038 b0845a e4c894', '16242e 3e5458 84948a c8c6a8 f6ecca', '06181c 103438 24585a 4c8682 88b4a6'
];
const MORNING = [
	'74b0bc 92c4ca b4d8d8 d2e6de eaeedc f9f0da fff8e8', '407a84 6c9fa4 9fc2bf c9dad1 e8ecdc', '043d49 0b6870 2a9694 8bc6ba bbddcc e2eedc fffbee',
	'0a2622 163e2e 305c36 5e7e44 9ca85a dcd68e', '4c5c7a 7c869a b4a890 dcc492 f4e2b4 fffae2', '541f22 86352a b65236 d87a4e f0a878 fcd6ac',
	'3c2018 8c5428 dca04c ffdc94 fffae0', '2a1a1a 6d432c b28052 e4c08d fbe6bc', '6c7e8a b8beb7 f0e9d4 fffcf0', '124247 2f7071 619e98 9dc6ba'
];

let phone, Z, X0, SKYS, ROCKS, SEAS, LEAFS, WALLS, ROOFS, GLOWS, WOODS, CLOTHS, DOORS, W, HZ, BY, dark, sunx, c, f, mir, bits = [], marks = [], lamps = [], top, mistRun = 0, sway = 0, row = 0, going = 0, lean = 0, drift = 0, lit = 0, jump = 9, rest = 40;
// The eye is at the height of HZ. x right from the near corner of the house, h above the water, z away
// The paints of the evening or the morning
const use = (d) => { dark = d; [SKYS, ROCKS, SEAS, LEAFS, WALLS, ROOFS, GLOWS, WOODS, CLOTHS, DOORS] = d ? EVENING : MORNING; };
// The house is painted at full size and laid smaller, Z, in a narrow window. This is where its points end up
const at2 = () => [W * (1 - Z) + X0, HZ * (1 - Z), Z];
const P = (x, h, z) => { const s = 2000 / (2000 + z); return [W - 540 + x * s, HZ + (225 - h) * s]; };
// On the front of the house: u from its near corner to the right, h up, q into the house
const G = (u, h, q = 0) => P(0.9 * u - 0.436 * q, h, 0.436 * u + 0.9 * q);
// On the side that looks up the lake
const S = (q, h, u = 0) => G(u, h, q);
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
const set = (u, v) => { c = u; f = v; };
const both = (p, fill, a, th) => { shape(c, p, fill); shape(f, p, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
const across = (x0, x1, l, t) => fade(c, x0, 0, x1, 0, l, t.map((v, i) => [i / (t.length - 1), v]));
const clip = (p, go) => { for (const q of [c, f]) { q.save(); shape(q, p, '#0000'); q.clip(); } go(); c.restore(); f.restore(); };
const quad = (M, u0, u1, h0, h1, fill, a = 1.57, th = 0.8) => both([M(u0, h0), M(u1, h0), M(u1, h1), M(u0, h1)], fill, a, th);
// Single strokes: marks go on at once, bits when the coat below them is done
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0, l = marks) => l.push([x, y, max(2, a), max(1.7, b), q, tone(p, t), th, bend]);
const bit = (p, t, x, y, a, b, q, th, bend) => hit(p, t, x, y, a, b, q, th, bend, bits);
const take = () => { const l = marks; marks = []; return l; };
const gone = () => { const l = bits; bits = []; return l; };
const lay = () => marks.push(...gone());
// A pen that measures from a point of its own
const pen = (x, y, k = 1) => (p, t, a, b, l, w, q, e) => hit(p, t, x + a * k, y + b * k, l * k, w * k, q, 1, e);

// A heap of leaves, lit from the upper left. Cypresses stand upright
function leaves(x, y, rx, ry, t, much, tall = 0) {
	many(9, (i) => { const a = i * 0.7, v = tall ? i / 4 - 1 : sin(a) * 0.3, u = tall ? 0 : cos(a) * 0.3; spot(x + u * rx, y + v * 0.78 * ry, rx * (tall ? 0.72 - abs(v - 0.3) * 0.42 : 0.3 + rnd() * 0.1), ry * 0.3, 0, ink(LEAFS, 0.1 + rnd() * 0.06), tall ? 1.57 : 0.8, 0.4); });
	many(much * 8, (i) => {
		const rim = i % 4 < 1, a = rnd() * TAU, d = rim ? 0.72 + rnd() * 0.3 : rnd() ** 0.4 * 0.85, v = sin(a) * d, u = cos(a) * d * (tall ? min(1, 0.85 + v * 0.5) : 1), q = clamp((-u * 0.85 - v * (tall ? 0.15 : 1) + 0.45) * 0.55, 0, 1), z = (5 + rnd() * 9) * min(0.85, 0.45 + min(rx, ry) / 150);
		bit(LEAFS, t * q * (1 - rim * 0.2) * (0.5 + 0.9 * noise(x / 9 + u * 5, v * 5)) + 0.06 + rnd() ** 2 * 0.3, x + u * rx, y + v * ry, z * (1.5 + rim * 0.4), z * 0.6, tall ? 1.57 + near(0.4) : rim ? a + near(1.1) : rnd() * 3, 0.3 + q * 0.5, near(0.9));
	});
}

/* ── The lake's shores ── */
// A wall of rock. Its top runs through p (part of W, height over HZ), and its foot dissolves in the mist. t: how pale, k: how clear, m: how much mist
function* cliff(p, t, k, foot, n, m = 1) {
	const e = [], up = HZ / 720;
	p = pts(p); p.forEach(([x, y], i) => { const b = p[i + 1]; if (b) many(12, (j) => { const q = j / 12; e.push([lerp(x, b[0], q) * W + near(3), HZ + foot - lerp(y, b[1], smooth(0, 1, q)) * up - 26 * k * noise(i * 4 + j / 2.2, t * 9) - near(3)]); }); });
	const all = [...e, [e[e.length - 1][0], HZ + foot], [e[0][0], HZ + foot]], peak = min(...e.map((q) => q[1]));
	both(all, fade(c, 0, peak, 0, HZ + foot, ROCKS, [[0, t], [0.6, t + 0.12], [1, t + 0.3]]), 1.4, 0.4);
	clip(all, () => {
		// Steep faces: one side in the light, one in the shade
		many(n, (i) => {
			const q = e[floor(rnd() * e.length)], r = (1 - i / n) ** 2 * 260 + 26, x = q[0] + near(30), y = q[1] + rnd() ** 1.3 * (HZ - q[1]), a = near(0.25);
			both([[x, y - r], [x - r * 0.3, y + r * 0.9], [x + r * 0.05, y + r * 1.1]], ink(ROCKS, t + (dark ? 0.24 : 0.34) + near(0.14), 0.42 * k), 1.9 + a, 0.9);
			both([[x, y - r], [x + r * 0.05, y + r * 1.1], [x + r * 0.34, y + r * 0.7]], ink(ROCKS, t - 0.3, 0.46 * k), 1.2 + a, 0.3);
			// Ledges with bushes on them
			if (i % 3 < 1) many(7, () => spot(x + near(r * 0.5), y + near(r * 0.16), 5 + rnd() * 13, 4 + rnd() * 6, near(0.5), ink(LEAFS, 0.2 + t * 0.5 + rnd() * 0.3, 0.5 * k), rnd() * 3, 0.6));
		});
	});
	yield;
	// Dark firs along the top and on the ledges
	many(n / 3, () => { const q = e[floor(rnd() * (e.length - 8)) + 4], d = rnd() ** 2 * 190, h = (16 + rnd() * 34) * (0.5 + k * 0.6), x = q[0] + near(14); if (q[1] + d < HZ + foot - 60) both([[x, q[1] + d - h], [x - h * 0.2, q[1] + d + 7], [x + h * 0.2, q[1] + d + 7]], ink(LEAFS, 0.12 + t * 0.55, 0.8 * k), 1.57, 0.5); });
	// The mist climbs out of the lake
	clip(all, () => { const l = HZ + foot; c.fillStyle = fade(c, 0, lerp(peak, l, 0.16), 0, l, SKYS, [[0, 0.7, 0], [0.55, dark ? 0.64 : 0.72, 0.5 * m], [1, dark ? 0.74 : 0.8, 0.94 * m]]); c.fillRect(0, peak - 50, W, HI); f.fillStyle = way(0, 0.15, 0.2 * m); many(12, (i) => f.fillRect(0, lerp(peak, l, 0.15 + i * 0.06), W, HI)); });
	yield;
}
function* sky() {
	const T = (q) => dark ? 0.02 + q ** 1.7 * 0.72 : 0.1 + q * 0.74;
	c.fillStyle = fade(c, 0, 0, W * 0.05, HZ, SKYS, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	many(170, () => { const x = rnd() * W, y = rnd(), r = 50 + rnd() * 150, t = T(max(0, y + near(0.14))); puff(c, x, y * HZ, r, SKYS, [[0, t, 0.26], [1, t, 0]]); blob(f, x, y * HZ, r, r * 0.4, near(0.4), way(near(0.7), 0.25 + rnd() * 0.5)); });
	yield;
	// Long torn clouds
	many(20, () => { const d = rnd(), x = rnd() * W; many(24, () => { const e = near(1), v = near(1); spot(x + e * 300, HZ * (0.1 + d * 0.6) + v * 24 * (1 - abs(e)) - e * 30, 60, 8, -0.1, ink(SKYS, T(d * 0.7) + 0.18 - v * 0.12, 0.3), -0.1, 0.9); }); });
	yield;
	yield* cliff('0.28,0 0.34,130 0.42,370 0.5,290 0.62,430 0.72,520 0.9,420', 0.46, 0.5, 8, 60);
	yield* cliff('0.58,30 0.6,130 0.64,340 0.68,480 0.75,560 0.82,690 0.9,740 1.02,800', 0.2, 0.75, 14, 130);
	const far = () => cliff(dark ? '-0.1,620 0.08,540 0.12,450 0.15,270 0.18,180 0.21,0' : '-0.1,650 0.12,560 0.17,500 0.2,310 0.22,230 0.25,50 0.26,0', dark ? 0.1 : 0.18, 0.8, 14, 110, dark ? 0.55 : 1);
	if (!dark) yield* far();
	// The last light lies on the mist, and there the paint is smooth
	many(5, (i) => puff(c, sunx, HZ - 30, 200 + i * 130, SKYS, [[0, 1, 0.5], [0.5, 0.9, 0.26], [1, 0.7, 0]]));
	blob(f, sunx, HZ, 400, 330, 0, way(0, 0.15));
	if (dark) yield* far();
}
// What stands nearer: a wooded point on the left, the garden behind the house on the right
function* shore() {
	yield* cliff('-0.02,360 0.04,330 0.08,240 0.12,190 0.16,90 0.2,20 0.215,0', 0.06, 1, 52, 70, dark ? 0.2 : 0.4);
	many(44, (i) => { const x = i / 44 * W * 0.2, r = 13 + rnd() * 22; leaves(x + W * 0.014, HZ + 50 - r * 0.6 - (i % 3 ? rnd() * (W * 0.19 - x) * 0.45 : 0), r * 1.5, r, dark ? 0.5 : 0.7, 11); });
	yield;
	for (const [x, h, w] of [[-58, 420, 36], [-112, 330, 30], [-16, 500, 42]]) { leaves(W + x * Z, HZ + (150 - h / 2) * Z, w * Z, h / 2 * Z, 0.9, 90, 1); yield; }
	many(16, (i) => { const r = (40 + rnd() * 34) * Z; leaves(W - (190 - i * 14) * Z, HZ + (130 - (i % 4) * 44) * Z, r * 1.3, r, 0.75, 22); });
	yield;
}

/* ── The house ── */
// Old plaster on a wall: patches, bare brick, rain that ran down, weed at the water line
function* plaster(M, w, h0, h1, t) {
	const H = h1 - h0, k = w * H / 9000, p = [M(0, h0), M(w, h0), M(w, h1), M(0, h1)];
	both(p, ink(WALLS, t), 1.5, 0.9);
	clip(p, () => many(k * 16, (i) => { const u = rnd() * w, h = h0 + rnd() * H, r = 6 + rnd() * 24, v = noise(u / 60, h / 60); spot(...M(u, h), r, r * (0.6 + rnd()), 0, ink(i % 9 ? WALLS : ROOFS, t + (v - 0.5) * 0.44 + near(0.09), 0.5), rnd() * 3, 0.6 + rnd() * 0.5); }));
	yield;

	// Thick paint where the light falls
	many(k * 20, () => { const u = 8 + rnd() * (w - 16), h = h0 + rnd() * H, v = noise(u / 60, h / 60); if (v > 0.45) bit(WALLS, t + v * 0.16 + near(0.06), ...M(u, h), 9 + rnd() * 15, 4 + rnd() * 4, rnd() * 3, 0.4 + t * 0.7, near(0.6)); });
	if (h0 < 1) many(w * 1.5, () => { const u = 6 + rnd() * (w - 12), d = rnd() ** 1.4, h = d * (40 + 34 * noise(u / 30, 3)); bit(h > 34 ? WALLS : LEAFS, h > 34 ? t + 0.08 : t * (0.16 + d * 0.5) + near(0.05), ...M(u, h), 10 + rnd() * 18, 5, near(0.12), 0.6, near(0.3)); });
	if (h0 < 1) many(w * 0.6, () => bit(WALLS, t * (0.3 + rnd() * 0.2), ...M(8 + rnd() * (w - 16), h1 - 4 - rnd() * 32), 22, 8, 0.05, 0.3));
	lay();
	yield;
}
// A roof of old tiles between its eaves a-b and its ridge d-e
function tiles(a, b, d, e, n, m, t) {
	const R = (p, q) => { const i = a.map((v, k) => lerp(v, b[k], p)), j = d.map((v, k) => lerp(v, e[k], p)); return [lerp(i[0], j[0], q), lerp(i[1], j[1], q) + 5 * sin(p * PI) + 2.5 * noise(p * n / 3, q * 3)]; };
	both([a, b, e, d], ink(ROOFS, t - 0.1), 1.57, 0.8);
	for (let j = m; j--;) for (let i = 0; i <= n; i++) {
		const p = clamp((i + near(0.14)) / n, 0, 1), q = (j + 0.5) / m, A = R(p, q - 0.55 / m), B = R(p, min(1, q + 0.55 / m)), an = atan2(B[1] - A[1], B[0] - A[0]), l = hypot(B[0] - A[0], B[1] - A[1]), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2, r = rnd(), v = t + near(0.12) - (r < 0.08 ? 0.2 : 0) - 0.16 * smooth(0.5, 0.6, noise(p * 5, q * 2 + 5)), w = abs(R(p + 1 / n, q)[0] - x), L = r > 0.88 ? WALLS : ROOFS;
		if (w < 2) continue;
		bit(ROOFS, 0.05, x + w * 0.45, y, l * 1.1, w * 0.4, an, 0.3); bit(L, v, x, y, l * 1.15, w * 0.8, an, 1); bit(L, v + 0.18, x - w * 0.18, y, l * 0.9, w * 0.26, an, 1);
		if (!j) { bit(ROOFS, 0, A[0], A[1] + 6, w, 7, 0, 0.3); bit(L, v + 0.12, ...A, w * 0.9, 7, 0, 1, -0.8); }

	}
	many(n * 0.8, (i) => { const q = R((i + 0.5) / n / 0.8, 1), an = atan2(e[1] - d[1], e[0] - d[0]); bit(ROOFS, 0.05, q[0], q[1] + 5, 20, 5, an, 0.4); bit(ROOFS, t + 0.14 + near(0.1), ...q, 22, 10, an, 1, -0.3); });
}
// Strokes that lie where an opening comes are taken away
const open = (M, u0, u1, h0, h1) => { const a = M(u0, h0), b = M(u1, h1); marks = marks.filter((q) => q[0] < a[0] || q[0] > b[0] || q[1] > a[1] || q[1] < b[1]); };
// A deep window in the wall M. on: a lamp behind it. s: 1 shutters, 2 a balcony as well
function pane(M, u, h, w, H, t, on, s) {
	const z = s ? w * 2 : w; open(M, u - z - 9, u + z + 9, h - 8, h + H + 8);
	const x = (M(u + w, h)[0] - M(u - w, h)[0]) / 2 / w, g = on ? GLOWS : DOORS;
	quad(M, u - w - 7, u + w + 7, h - 4, h + H + 9, ink(WALLS, t + 0.14), 1.57, 1);
	quad(M, u - w, u + w, h, h + H, ink(WALLS, t * 0.3), 1.57, 0.3);
	both([M(u - w + 5, h + 3), M(u + w, h + 3), M(u + w, h + H - 6), M(u - w + 5, h + H - 6)], fade(c, ...M(u, h + H), ...M(u, h), g, on ? [[0, 0.44], [0.5, 0.74], [1, 0.6]] : [[0, 0], [0.5, 0.06], [1, 0.3]]), 1.3, 0.5);
	const [X, Y] = M(u + 2, h + H / 2);
	if (on) lamps.push([X, Y, w, H, h]);
	for (const [b, k] of [[0.5, 0], [0.32, 1], [0.66, 1]]) hit(on ? WOODS : DOORS, on ? 0.15 : 0.5, ...M(u + 2, h + b * H), k ? w * 1.7 * x : H * 0.9, 3, k ? 0.05 : 1.57, 0.8);
	// The sill, and its shadow
	hit(WALLS, t + 0.24, ...M(u, h - 4), (w + 10) * 2 * x, 7, 0.06, 1);
	if (s) for (const e of [-1, 1]) {
		const a = u + e * (w * 1.5 + 6);

		quad(M, a - w / 2, a + w / 2, h - 2, h + H + 2, ink(DOORS, t - 0.06), 1.57, 0.8);
		many(floor(H / 7), (i) => hit(DOORS, t + 0.06 + near(0.12) - (i % 2) * 0.24, ...M(a, h + 2 + i * 7), w * 0.9 * x, 4, 0.06, 0.8));

	}
	if (s > 1) {
		const a = w * 2.4, F = (v, i, q = -24) => [M(u + v, h + i)[0] - 3, M(u + v, h + i)[1] - q * 0.3];
		both([M(u - a, h - 6), M(u + a, h - 6), F(a, -6), F(-a, -6)], ink(WALLS, t + 0.2), 0.05, 1); both([F(-a, -6), F(a, -6), F(a, -16), F(-a, -16)], ink(WALLS, t - 0.1), 0.05, 0.7);

		for (let v = -a; v <= a + 1; v += a / 7) hit(WOODS, 0.08, ...F(v, 12), 38, 2.4, 1.57, 0.7);

	}
}
// A dark arch where the lake runs into the house
function arch(M, u, w, H, t, on) {
	open(M, u - w - 14, u + w + 14, -9, H + w);
	const go = (r, q = 0) => { const p = [M(u - w - r, -12, q), M(u - w - r, H)]; many(13, (i) => p.push(M(u - cos(i / 12 * PI) * (w + r), H + sin(i / 12 * PI) * (w + r) * 0.8))); p.push(M(u + w + r, -12)); return p; };
	both(go(15), ink(WALLS, t + 0.12), 1.57, 1);
	both(go(0), fade(c, ...M(u, H + w), ...M(u, 0), on ? GLOWS : DOORS, on ? [[0, 0.1], [0.5, 0.3], [1, 0.5]] : [[0, 0], [1, 0.12]]), 1.57, 0.4);
	for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * PI; hit(WALLS, t + 0.16 + near(0.12), ...M(u - cos(a) * (w + 9), H + sin(a) * (w * 0.8 + 9)), 15, (w + 9) * 0.25, 1.57 + (a - 1.57) * 0.9, 1); }
	if (on) lamps.push([...M(u, H * 0.7), w * 0.6, H * 0.7, 30]);
}
function* house() {
	lamps = [];
	const F = dark ? 0.44 : 0.8, L = dark ? 0.62 : 0.26, r = dark ? 0.44 : 0.62, l = dark ? 0.56 : 0.34, lower = (M, h) => (u, q) => M(u, q + h);
	// A small tower stands on the roof. Someone lives up there
	const t = (u, h, q = 0) => G(226 + u, h, 130 + q), s = (q, h) => t(0, h, q);
	yield* plaster(s, 110, 590, 790, L); yield* plaster(t, 120, 590, 790, F);
	pane(s, 55, 690, 15, 54, L, 0, 0); pane(t, 60, 690, 20, 58, F, 0, 0); top = t(62, 719);
	const peak = t(60, 860, 55);
	tiles(s(128, 786), t(-18, 786, -18), peak, peak, 9, 5, l); lay(); tiles(t(-18, 786, -18), t(138, 786, -18), peak, peak, 10, 5, r); lay();

	yield;
	// Two chimneys
	for (const [u, q] of [[90, 190], [392, 170]]) { const k = (a, h) => G(u + a, h, q), j = (a, h) => G(u, h, q + a); quad(j, 0, 30, 600, 740, ink(WALLS, L), 1.57, 0.6); quad(k, 0, 34, 600, 740, ink(WALLS, F), 1.57, 1); hit(ROOFS, r + 0.1, ...k(10, 742), 54, 17, 0.02, 1); }
	// Two walls of the great house
	yield* plaster(S, 300, 0, 560, L);
	yield* plaster(G, 430, 0, 560, F);
	quad(G, 0, 430, 206, 214, ink(WALLS, F + 0.16), 0, 1);
	// Big stones hold the corner
	for (let h = 4, i = 0; h < 510; i++) { const H = 24 + rnd() * 10, a = i % 2 ? 34 : 20; quad(G, 0, a, h, h + H - 3, ink(WALLS, F + 0.12 + near(0.08)), 0, 1); quad(S, 0, 54 - a, h, h + H - 3, ink(WALLS, L + 0.12 + near(0.06)), 0, 0.9); h += H; }
	yield;
	for (const [u, h, w, H, on, k] of [[74, 446, 16, 46, 0, 0], [166, 446, 16, 46, 0, 0], [262, 446, 16, 46, 1, 0], [358, 446, 16, 46, 0, 0], [84, 258, 22, 104, 0, 1], [202, 250, 25, 124, 1, 2], [330, 258, 22, 104, 1, 1], [330, 104, 18, 62, 0, 0]]) pane(G, u, h, w, H, F, on && dark, k);
	yield;
	for (const [q, h, H, on] of [[90, 446, 46, 0], [210, 446, 46, 1], [90, 268, 92, 1], [210, 268, 92, 0]]) pane(S, q, h, 18, H, L, on && dark, h < 300);
	// The water gate, with steps that lead down into the lake
	arch(G, 216, 40, 92, F, dark);
	yield;
	many(4, (i) => { const a = 62 + i * 9, h = 24 - i * 9, M = (u, h) => G(216 + u, h, -14 - i * 12); quad(M, -a, a, h - 6, h, ink(i > 2 ? LEAFS : WALLS, F * (0.6 - i * 0.1)), 0, 0.5); quad(M, -a, a, h, h + 4, ink(WALLS, F + 0.16 - i * 0.07), 0, 1); });
	const A = G(-26, 556, -26), X = G(120, 700, 150);
	tiles(S(326, 556, -26), A, X, X, 19, 8, l); lay(); yield; tiles(A, G(456, 556, -26), X, G(320, 700, 150), 30, 8, r); lay();
	yield;
	if (!phone) {
	// The boat house leans on the side, low and crooked
	const Q = (u, h, q = 0) => G(u - 330, h, 60 + q), low = 178;
	marks = marks.filter((q) => q[0] > Q(326, 0)[0] || q[1] < Q(300, 268)[1]);
	yield* plaster(Q, 330, 0, low, F - 0.03);
	arch(Q, 104, 50, 62, F, 0); pane(Q, 236, 74, 20, 58, F, dark, 1);
	tiles(Q(-18, low, -24), Q(336, low, -24), Q(0, low + 96, 90), Q(330, low + 96, 90), 24, 6, r);
	lay(); }
	mir.drawImage(c.canvas, 0, 0, 450, 440);
}
// What grows and hangs on it
function home() {
	// A vine climbs the corner and runs along under the balcony
	many(22, (i) => { const t = i / 21, [x, y] = G(-6 + 34 * sin(t * 5) * t + near(8), 24 + 330 * t, -6); leaves(x, y, 15 + rnd() * 9, 13 + rnd() * 8, dark ? 0.6 : 0.85, 7); });

	lay();
}

/* ── The lake ── */
const AX = () => HZ + 222;
function* sea() {
	const D = HI - HZ, y0 = AX();
	both([[0, HZ - 6], [W, HZ - 6], [W, HI], [0, HI]], fade(c, 0, HZ, 0, HI, SEAS, [[0, 0.62], [0.1, 0.48], [0.35, 0.3], [1, 0.08]]), 0, 0.5);
	// The glow between the cliffs lies on the water, and the cliffs are dark in it
	c.save(); c.translate(sunx, HZ); c.scale(1, 0.5); many(3, (i) => puff(c, 0, 0, 260 + i * 260, SEAS, [[0, 0.92, 0.3], [1, 0.7, 0]])); c.restore(); yield;
	for (const [x0, x1] of [[0, W * 0.24], [W, W - 980]]) { c.fillStyle = fade(c, x0, 0, x1, 0, SEAS, [[0, 0.1, 0.8], [0.6, 0.14, 0.5], [1, 0.2, 0]]); c.fillRect(0, HZ + 40, W, D); }
	yield;
	c.save(); c.translate(...at2()); c.scale(Z, Z);
	// The house once more, upside down, in strips that the ripples push aside
	for (let y = 0; y < 430;) {
		const s = 3 + y * 0.014, sy = (y0 - y / 0.86 - BY - 120) / 2, o = (noise(y / 7, 5) * 2 - 1 + near(0.7)) * (3 + y * 0.05);
		c.globalAlpha = 1 - y / 430 * 0.5;
		c.drawImage(mir.canvas, 0, sy - s / 1.72, 450, s / 1.72, W - 900 + o, y0 + y, 900, s + 0.7);
		y += s;
	}
	c.globalAlpha = 1;
	c.fillStyle = fade(c, 0, y0, 0, y0 + 360, SEAS, [[0, 0.3, 0.2], [1, 0.12, 0.6]]); c.fillRect(W - 1000, y0, 1000, D); c.restore();
	yield;
	// Ripples: flat strokes, small and pale far away, long and deep close by
	many(900, (i) => {
		const d = rnd() ** 1.4, x = rnd() * W, y = HZ + 2 + d * D, g = exp(-(((x - sunx) / (200 + d * 260)) ** 2)), h = x > W - 880 * Z && y > HZ + 222 * Z ? 0.35 : 1;
		spot(x, y, (18 + rnd() * 40 + d * 90) * (h < 1 ? 0.5 : 1), 1.4 + d * 7 * rnd(), near(0.03), ink(SEAS, 0.44 - d * 0.34 + near(0.13) + g * 0.2, 0.55 * h), near(0.14), 0.4 + rnd() * 0.5);
	});
	// The mist lies on the far water
	c.fillStyle = fade(c, 0, HZ - 6, 0, HZ + 120, SKYS, [[0, dark ? 0.66 : 0.8, 0.94], [0.4, dark ? 0.6 : 0.76, 0.5], [1, 0.6, 0]]); c.fillRect(0, HZ - 6, W, 130);
}
function glints() {
	const y0 = AX();
	// Lit windows draw long broken paths
	for (const [x, y, w, H, h] of lamps) many(60, () => {
		const e = rnd(), r = e * 2 - 1, d = (h * 0.86 + H * 0.43) * 0.72 + r * abs(r) * (70 + h * 0.3), Y = y0 + d;
		if (d < 3 || Y > HI) return;
		hit(GLOWS, 0.78 - abs(r) * 0.55 + near(0.14), x + near(1) * (w * 0.7 + d * 0.05), Y, 9 + rnd() * (w + d * 0.07), 2.4 + rnd() * 2.6 + d * 0.006, near(0.05), 0.9, near(0.3));
	});
	// Where the walls stand in the water
	many(150, () => { const u = rnd() * 790 - 340, [x, y] = G(u, 0, u < 0 ? 60 : 0); hit(SEAS, rnd() < 0.7 ? 0.03 : 0.7, x, y + 3 + rnd() * 9, 20 + rnd() * 36, 2.5 + rnd() * 2, near(0.05), 0.8); });
	marks.forEach((q) => { q[0] = W + (q[0] - W) * Z + X0; q[1] = HZ + (q[1] - HZ) * Z; q[2] *= Z; q[3] *= Z; });
	// Light from the sky
	many(420, () => { const d = rnd() ** 1.5, g = near(1) * rnd(); hit(SEAS, 0.9 - d * 0.34 - rnd() * 0.16, sunx + g * (260 + d * 700), HZ + 26 + d * 440, 10 + d * 34 + rnd() ** 3 * 60, 1.8 + d * 2.6, near(0.05), 0.9, near(0.3)); });
}

/* ── The boat ── */
// Points are measured from the middle of the boat at the water line. v = -1 paints them upside down
const at = (s, v = 1, k = 170) => pts(s).map(([x, y]) => [x + 230, y * v + k]);
const HULL = '-196,-46 -176,-34 -120,-24 -40,-18 50,-20 130,-31 186,-54 214,-84 220,-82 204,-44 174,-12 122,6 20,13 -90,12 -160,0 -186,-20', RIM = at(HULL).map(([x, y]) => [x - 230, y - 170]);
function inner() {
	both(at('-196,-46 -120,-38 -30,-34 60,-36 140,-46 214,-84 186,-50 130,-28 50,-16 -40,-14 -120,-20 -176,-30'), ink(WOODS, 0.16), 0, 0.6);
}
const seats = () => {
	const b = pen(230, 170);
	many(20, (i) => { const u = i / 19 * 2 - 1, x = u * 196 + 8; b(WOODS, 0.42, x, -35 - max(0, u) ** 3 * 46 - u * u * 8, 26, 4, -0.5 * max(0, u) ** 2 + 0.06); });
	for (const x of [-120, 96]) b(WOODS, 0.5, x, -31, 42, 9, 0.04);
};
function side() { both(at(HULL), fade(c, 0, 120, 0, 184, WOODS, [[0, 0.4], [1, 0.1]]), 0, 0.9); }
// Planks, worn edges, a rope at the bow
const planks = () => {
	for (const [k, t] of [[0.2, 0.36], [0.5, 0.3], [0.78, 0.2], [0.12, 0], [0.36, 0], [0.64, 0], [0, 0.66]]) many(21, (i) => {
		const r = (q) => { const n = min(6, floor(q / 3)), [a, b, c, d] = [RIM[n], RIM[n + 1], RIM[15 - n], RIM[14 - n]]; return [0, 1].map((v) => lerp(lerp(a[v], b[v], q / 3 - n), lerp(c[v], d[v], q / 3 - n), k)); }, a = r(i), b = r(i + 0.9);
		hit(WOODS, t + near(0.06), 230 + (a[0] + b[0]) / 2, 170 + (a[1] + b[1]) / 2, hypot(b[0] - a[0], b[1] - a[1]) * 1.8, t ? k ? 8 : 6.5 : 2.6, atan2(b[1] - a[1], b[0] - a[0]), k ? 0.8 : 1);
	});
	hit(WOODS, 0.7, 443, 96, 30, 8, -1.2);
};
function man() {
	both(at('-20,8 -24,-20 -22,-48 -12,-62 10,-65 25,-54 31,-28 27,8', 1, 150), across(206, 262, CLOTHS, [0.72, 0.6, 0.4]), 1.5, 1);
}
const straw = () => {
	const b = pen(230, 150);
	// Folds of the shirt, the braces, the band of the hat, straw
	const S = [ROOFS, 0.8];
	b(CLOTHS, 0.8, -15, -30, 50, 9, 1.5, 0.3);
	// His waistcoat, darker down the back
	many(5, (i) => b(DOORS, 0.34 - i * 0.07, i * 6 - 3, -29 + abs(i - 2) * 2, 66 - abs(i - 2) * 5, 9, 1.52 + i * 0.03, 0.15));  b(WOODS, 0.1, 4, 2, 48, 7, 0);
	// Neck, head, ear, beard, dark hair
	b(...S, 0, -68, 22, 15, 1.4); b(...S, -5, -80, 28, 23, 1.3); b(S[0], S[1] + 0.14, -14, -80, 18, 7, 1.5); b(ROOFS, 0.14, 5, -79, 24, 12, 1.35, -0.3); b(ROOFS, 0.2, -12, -70, 15, 9, 0.5);
	// The hat: the shade below its brim, crown, band, straw
	b(WOODS, 0.06, -4, -87, 66, 6, 0.04); many(5, (i) => b(WOODS, 0.9 - i * 0.07, -14 + i * 5.5, -103, 24, 8, 1.45 + i * 0.05)); b(ROOFS, 0.16, -3, -96, 32, 7, 0.02);
	many(13, (i) => b(WOODS, 0.94 - i * 0.02, -42 + i * 6.5, -90 - sin(i / 12 * PI) * 3, 19, 5.5, -0.2 + i * 0.05, -0.3));
};
// The boat and its rower in the water
function under() {
	both(at(HULL, -0.8, 10), ink(SEAS, dark ? 0.04 : 0.1, 0.9), 0, 0.5);
	both(at('-22,-10 -34,-46 -24,-96 -8,-126 14,-126 30,-92 32,-40 24,-10', -0.8, 10), fade(c, 0, 20, 0, 110, CLOTHS, [[0, 0.1], [0.5, 0.3], [1, 0.2]]), 0, 0.5);
	spot(228, 116, 50, 8, 0, ink(WOODS, 0.6), 0, 0.5);
}


// Poles to tie a boat to, and a heron that fishes
const poles = () => {
	for (const [x, h, a] of [[104, 250, 0.03], [146, 200, -0.05], [40, 180, 0.06]]) {
		const X = W - x, Y = BY + 1130 + (x % 7) * 6;
		many(h / 9, (i) => { const y = i * 9, t = 0.36, d = y < 34; for (const e of [-1, 0, 1]) hit(d ? LEAFS : WOODS, (d ? 0.3 : t) - e * 0.26 + near(0.09), X + e * 5.5 + a * y, Y - y, 24, 7, 1.57 + a + near(0.05), 0.9); });
		many(26, () => { const d = rnd(); hit(rnd() < 0.7 ? SEAS : WOODS, rnd() < 0.7 ? 0.04 : 0.3, X + near(5 + d * 8) - a * d * 120, Y + 4 + d * h * 0.55, 13 + rnd() * 16, 3 + rnd() * 2, near(0.05), 0.7); });
		if (x === 104) { const b = pen(X + a * h, Y - h, 1.25), m = dark ? -0.16 : 0;
			b(WOODS, 0.1, 2, -18, 40, 5, 1.55);
			b(ROCKS, 0.5 + m, 6, -52, 62, 30, 1.0, -0.4); b(ROCKS, 0.66 + m, -2, -58, 46, 15, 1.1, -0.4); b(CLOTHS, 0.8 + m, -12, -60, 34, 11, 1.3, 0.3);
			b(CLOTHS, 0.84 + m, -12, -92, 40, 9, 1.75, -0.9); b(CLOTHS, 0.84 + m, -8, -114, 24, 10, 1.25, 0.9); b(CLOTHS, 0.95 + m, -18, -124, 22, 11, -0.1); b(WOODS, 0, -6, -127, 30, 4, 0.3); b(GLOWS, 0.4, -40, -121, 34, 4.5, -0.1); }
	}
};
// Reeds in the corner, close to us
const reeds = () => many(120, (i) => {
	const t = 0.13 + i / 120 * (dark ? 0.34 : 0.5), x = rnd() ** 1.5 * 330 - 20, h = (150 + rnd() * 230) * (1 - x / 520), a = -1.57 + near(0.16) + x / 1600, b = (p, t, d, l, w, q) => hit(p, t, x + cos(a) * h * d, HI + 20 + sin(a) * h * d, l, w, a, 1, q);
	b(LEAFS, t + near(0.1), 0.25, h * 0.56, 8); b(LEAFS, t + 0.12 + near(0.1), 0.72, h * 0.64, 6, near(0.5));
	if (i % 9 < 1) { b(WOODS, 0.24, 1.06, 46, 13); b(WOODS, 0.5, 1.06, 36, 4); }
});
const fish = () => {
	const b = pen(80, 40);
	b(DOORS, 0.4, 0, -4, 96, 26, 0, 0.25); b(DOORS, 0.1, 2, -11, 74, 9, 0.02, 0.3); b(CLOTHS, 0.9, 2, 5, 84, 13, 0, 0.25); for (const e of [-1, 1]) b(DOORS, 0.4, -56, e * 9, 34, 11, e * -0.7); b(DOORS, 0.2, -2, -18, 30, 9, 0.35); b(WOODS, 0, 36, -4, 6, 6, 0);
};

const ROUGH = [[50, 15, 3, 0.6, 0.3, 0.2, { mask: 1 }], [26, 8, 2.6, 0.9, 0.3, 0.22]], FIT = [[20, 7, 3, 0.5, 0.15, 0.12, { mask: 1 }], [12, 4.5, 3, 0.8, 0.3, 0.16], [9, 3, 3, 0.9, 0.1, 0.12, { fine: 1 }]], FINE = [[22, 6, 5, 0.7, 0.1, 0.16, { mask: 1 }], [13, 3.4, 4, 0.9, 0.1, 0.16, { mask: 1 }]];
oil({
	picture(d, w) {
		use(d); W = w; phone = HI > 2e3; const n = 1 - smooth(2350, 2540, W);
		Z = phone ? 0.58 : 1 - 0.27 * n; X0 = 70 * n; HZ = phone ? 520 : 720 + (HI - 1300) * 0.12; BY = HZ - 720; sunx = W * 0.26;
		mir = new OffscreenCanvas(450, 440).getContext('2d');
		const boat = { sprite: 1, w: 460, h: 200 };
		return {
			ground: d ? '1c3a3c' : 'b9ab86',
			light: { angle: d ? 0.5 : 0.7, relief: d ? 0.95 : 0.6, reach: d ? 460 : 540 },
			sheets: [
				{ name: 'sky', solid: true, h: HZ + 60, coats: [{ detail: 0.5, paint: sky, passes: [[150, 40, 3, 0.4, 0.4, 0.1], [70, 16, 3, 0.7, 0.4, 0.1], [36, 8, 3, 1, 0.3, 0.1]] }] },
				{ name: 'house', x: W - 900, y: BY + 120, w: 900, h: 880, coats: [{ paint: house, passes: FIT }, { dabs: home }] },
				{ name: 'sea', y: HZ - 6, h: HI - HZ + 6, coats: [{ detail: 0.5, paint: sea, passes: [[110, 13, 3, 0.5, 0.05, 0.12, { mask: 1 }], [56, 6, 3, 0.8, 0.06, 0.14], [26, 3.6, 3, 0.9, 0.07, 0.14, { fine: 1 }]] }, { dabs: glints }] },
				{ name: 'shore', y: HZ - 420, h: 620, coats: [{ detail: 0.5, paint: shore, passes: ROUGH }] },
				{ name: 'poles', x: W - 320, y: BY + 680, w: 320, h: 620, coats: [{ dabs: poles }] },
				{ name: 'reeds', y: HI - 460, w: 420, h: 460, coats: [{ dabs: reeds }] },
				{ name: 'under', ...boat, coats: [{ paint: under, passes: [[40, 5, 4, 0.5, 0.05, 0.14], [20, 4, 3, 0.7, 0.05, 0.14]] }] },
				{ name: 'inner', ...boat, coats: [{ paint: inner, passes: FINE }, { dabs: seats }] },
				{ name: 'hull', ...boat, coats: [{ paint: side, passes: FINE }, { dabs: planks }] },
				{ name: 'man', ...boat, coats: [{ paint: man, passes: FINE }, { dabs: straw }] },
				{ name: 'fish', sprite: 1, w: 160, h: 80, coats: [{ dabs: fish }] }
			]
		};
	},
	// Z[0]: 1 in Dark, run of the mist, its strength, run of the ripples. Z[1]: strength of the ripples, rings, wake, the horizon
	// Z[2]: stern of the boat x, y, its size. T: the time
	// Kinds: 1 sky, 2 lake, 3 house, 4 shores, 5 reeds, 6 what lies on the water
	move: `if(k==5.){float u=clamp((Y.y-p.y)/400.,0.,1.);return u*u*vec2(9.*sin(Z[0].w*.8+p.x*.01)+4.*sin(Z[0].w*1.9+p.x*.03),0);}
if(k!=2.&&k!=6.)return vec2(0);float u=clamp((p.y-Z[1].w)/420.,0.,1.);return Z[1].x*u*vec2(16.*ns(vec2(p.x*.006,p.y*.07-Z[0].w*.8))+9.*ns(vec2(p.x*.01,p.y*.19+Z[0].w*1.3))-12.,0);`,
	tint: `float D=Z[0].x,l=dot(c,vec3(.3,.6,.1)),H=p.y-Z[1].w;
if(k==2.||k==6.){
float s=ns(vec2(p.x*.011+Z[0].w*.12,p.y*.09-Z[0].w*.3))*.6+ns(vec2(p.x*.03-Z[0].w*.2,p.y*.2))*.4;
c*=1.+Z[1].x*(smoothstep(.52,.78,s)*mix(.14,.5,smoothstep(.25,.6,l)*D)-.12*smoothstep(.45,.2,s));
// Rings: a drop, then wide circles that run out
float w=0.,n=ns(p*.03)*.5+.6;
for(int i=0;i<7;i++){float j=float(i),t=fract(T*.27+j*.3),g=floor(T*.27+j*.3),A=Z[1].y;
vec2 o=j<3.?vec2(Z[2].x+(hs(vec2(g,j))-.35)*420.*Z[2].z,Z[2].y+20.+hs(vec2(j,g))*190.):vec2(Y.x-90.-hs(vec2(g,j))*560.,Z[1].w+330.+hs(vec2(j,g))*200.);
float r=length((p-o)*vec2(1.,3.1)),R=20.+t*520.;w+=A*sin((r-R)*.12)*exp(-pow((r-R+30.)/(46.+t*40.),2.))*(1.-t)*smoothstep(0.,.05,t)*(1.-.4*t);}
// The wake: two lines that open behind the boat
vec2 q=(p-Z[2].xy)/Z[2].z;float e=-q.x,v=e*.17+8.,a=Z[1].z*smoothstep(0.,40.,e)*exp(-e/620.);
w+=a*1.5*(exp(-pow((abs(q.y-4.)-v)/(6.+e*.03),2.))-.35*exp(-pow((abs(q.y-4.)-v+12.)/(6.+e*.02),2.)));
w*=n;c=w>0.?mix(c,vec3(1.-D*.4,1.-D*.12,.93-D*.1),min(.8,w*mix(.95,.8,D))):c*(1.+w*.6);}
// The mist drifts in long banks over the far water, thin before the house
if(k>0.&&k<5.){float b=k==2.?smoothstep(210.,0.,H):k==3.?.08:k==4.?.3*smoothstep(-230.,40.,H):smoothstep(-560.,-20.,H),m=ns(vec2(p.x*.0024-Z[0].y,p.y*.011+Z[0].y*.3))*.62+ns(vec2(p.x*.007-Z[0].y*1.9,p.y*.028))*.38;
c=mix(c,mix(vec3(.97,.965,.9),mix(vec3(.3,.5,.53),vec3(.84,.9,.72),exp(-pow((p.x/Y.x-.25)/.13,2.))),D)+(l-.4)*.12,min(.9,Z[0].z*b*smoothstep(.34,.74,m)));}
return c;`,
	change(o, state, ended) { if (ended === 'done') { jump = -0.5; rest = FISH_EVERY; } },
	frame(o) {
		// The next picture may be half painted: its strokes wait
		const dt = o.dt, own = take(), next = dark, D = smooth(0, 1.5, o.since) * (1 - smooth(14, 20, o.since)), wr = o.write;
		use(o.dark);
		mistRun += dt * (0.02 + o.think * 0.05); sway += dt * (0.8 + o.write * 0.9);
		// The boat is rowed up the lake and drifts back when nobody rows
		row += dt * 2.1 * (wr > 0.15 ? 1 : 0); going = clamp(going + dt * (o.write > 0.3 ? 0.03 : -0.012), 0, 1);
		const room = o.lo - o.left, wide = room > 250, s = wide ? clamp(room / 790, 0.72, 1.15) : phone ? 0.6 : 0.9, x = wide ? min(o.left + room * (0.51 + going * 0.2), o.lo - 215 * s) : W * (phone ? 0.125 : 0.27), bob = sin(o.T * 0.9), y = HZ + (wide ? 292 : phone ? 150 : 330) + bob * 2, st = [x - 196 * s, y];
		if (FISH_EVERY > 0 && !o.reduced && (rest -= o.real) < 0) { jump = 0; rest = FISH_EVERY; }
		o.Z.set([+dark, mistRun, MIST * (0.64 + o.think * 0.55), sway, RIPPLES * (0.8 + o.write * 0.7), RINGS * (0.1 + o.think * 1.15 + (jump < 3 ? 1.1 * smooth(0, 0.3, jump) * smooth(3, 2, jump) : 0)), wr, HZ, ...st, s]);
		o.draw('sky', 1); o.draw('sea', 2); o.draw('shore', 4); o.hero = 1; o.at = at2(); o.draw('house', 3);
		light(o, D); o.hero = 0; o.at = [W * (1 - Z), (phone ? HZ : HI) * (1 - Z), Z]; o.draw('poles'); o.at = [0, 0, 1]; o.hero = 1;
		boat(o, x, y, s, 0.012 * bob + 0.01 * wr * sin(row), wr);
		o.hero = 0; leap(o, wide ? o.left + room * 0.88 : W * 0.4);
		o.draw('reeds', 5);
		marks = own; use(next);
	}
});
// A light comes on at the top of the house, and its path on the water
function light(o, D) {
	if (D > 0.02) {
		const [x, y] = top; 
		[top, ...[358, 166, 74].map((u) => G(u, 470))].forEach(([x, y], j) => { for (const i of [0.3, 0.7, 1]) hit(GLOWS, i, x, y, 86 - i * 46, 56 * clamp(D * 3 - j * 0.6, 0, 1) - i * 32, 1.57); });
		many(24, (i) => { const e = hash(i, 4), h = hash(i, 9); hit(GLOWS, (0.95 - e * 0.5) * D, x + sin(o.T * 1.4 + i * 2) * (5 + e * 12), AX() + 200 + e * 250, (16 + h * 34) * D, 3.5 + h * 4, 0, 1); });
	}
	o.dabs(take());
}
// The boat, its rower, the oars
function boat(o, x, y, s, turn, wr) {
	const at = (a, b) => [x + (a * cos(turn) - b * sin(turn)) * s, y + (a * sin(turn) + b * cos(turn)) * s], line = (p, t, A, B, w, bend = 0) => { const a = at(...A), b = at(...B); hit(p, t, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hypot(b[0] - a[0], b[1] - a[1]) * 1.12 + 2, w * s, atan2(b[1] - a[1], b[0] - a[0]), 1, bend); };
	// Hands run a flat circle: forward over the water, back through it
	const ease = smooth(0, 0.5, wr), hx = lerp(-4, 27 * cos(row), ease), hy = lerp(2, -6 * sin(row), ease), goal = lerp(0.03, cos(row) * 0.22 + 0.02, ease);
	lean += (goal - lean) * min(1, o.dt * 6);
	const oar = (lx, ly, far) => { const B = [lx - hx * 3 - 26, ly + (far ? 0 : 62) + hy * 4], e = [B[0] - hx * 0.7 - 12, B[1] + (far ? 4 : 30)]; line(WOODS, 0.5, [lx + hx + 12, ly - 14 + hy], B, 5); line(WOODS, 0.64, B, e, far ? 8 : 14); };
	o.draw('under', 6, x - 230 * s, y - 8 * s, 0, s);
	oar(-62, -40, 1); o.dabs(take());
	const put = (n, k = 0, a = turn) => o.draw(n, k, x, y, a, s, 230, 170);
	put('inner');
	o.draw('man', 0, ...at(-2, -28), turn + lean, s * 1.16, 230, 158);
	put('hull');
	oar(-66, -20, 0);
	// Two sleeves, two brown hands
	const sh = [-3 + sin(lean) * 64, -28 - 62 * cos(lean)], H = [-54 + hx, -34 + hy];
	for (const i of [1, 0]) { const E = [(sh[0] + H[0]) / 2 + 9 - i * 4, (sh[1] + H[1]) / 2 + 13 - i * 8]; line(CLOTHS, 0.62 - i * 0.3, [sh[0] - i * 6, sh[1]], E, 15, 0.2); line(CLOTHS, 0.72 - i * 0.3, E, H, 11); line(ROOFS, 0.8, H, [H[0] + 5, H[1] + 2], 9); }
	// Evening: a lantern at the bow, and its light in the lake
	if (dark) {
		const [a, b] = at(196, -104); hit(WOODS, 0.1, a - 3 * s, b + 22 * s, 60 * s, 4, 1.5); for (const i of [0.38, 0.62, 1]) hit(GLOWS, i, a, b, (40 - i * 24) * s, (30 - i * 19) * s, 1.57);
		many(20, (i) => { const e = i / 20, h = hash(i, 5); hit(GLOWS, 0.9 - e * 0.7, a + sin(o.T * 1.5 + i * 2.3) * (4 + e * 13), y + (6 + e * 190) * s, (16 + h * 30) * s, (3.5 + h * 3) * s, 0, 1); });
	}
	o.dabs(take());
}
// A fish leaps in a bow and falls back
function leap(o, x) {
	if (jump > 3) return;
	jump += o.dt;
	const t = jump / 1.25, y = HZ + 470, X = x + (t - 0.5) * 210, Y = y + 20 - 190 * 4 * t * (1 - t);
	for (const [at, d] of [[0, -105], [1.25, 105]]) {	const e = (jump - at) / 0.9; if (e > 0 && e < 1) many(22, (i) => { const h = hash(i, at), q = hash(i, 2) - 0.5; hit(SEAS, 0.84 + h * 0.16, x + d + q * 170 * e, y - (60 + h * 110) * 4 * e * (1 - e) * 0.8, 15 * (1 - e) + 4, 7 * (1 - e) + 2, 1.57 + q * 2, 1); }); }
	if (t > 0 && t < 1) o.draw('fish', 0, X, Y, atan2(-4 * 190 * (1 - 2 * t), 210) * 0.9, 1.5, 80, 40);
	o.dabs(take());
}
