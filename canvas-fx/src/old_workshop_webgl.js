/**
 * Title: The Old Workshop (WebGL)
 * Description: An oil painting of a workshop with a steam engine and someone at the bench. It gets up steam while the AI thinks, runs while it writes, and a bell rings at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const ENGINE_SPEED = 1;    // engine speed while the AI writes (0.2-3)
const ROCKING      = 1;    // how far the wheel rocks while the AI thinks (0-2)
const STEAM        = 1;    // how much steam rises (0-2)
const DUST         = 46;   // specks of dust in the light (0-90)
const SUNBEAMS     = 1;    // how much the light comes and goes (0-2)
const WORK_SPEED   = 1;    // how fast the man works (0.2-3)
const BELL         = 1;    // how far the bell swings at the end (0-2)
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
	for (const q of pts) c.lineTo(...q);
	c.fillStyle = fill; c.fill();
}
// An ellipse, turned. And a soft round one: [place, tone, alpha] from the middle out, hx and hy say where its light sits
const blob = (c, x, y, rx, ry, turn, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fillStyle = fill; c.fill(); };
const stops = (g, l, list) => { list.forEach((s) => g.addColorStop(s[0], ink(l, s[1], s[2]))); return g; };
const puff = (x, y, r, l, list) => blob(c, x, y, r, r, 0, stops(c.createRadialGradient(x, y, 0, x, y, r), l, list));
// Colors that run from one point to another, as a fill
const fade = (x0, y0, x1, y1, l, list) => stops(c.createLinearGradient(x0, y0, x1, y1), l, list);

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
vec2 px=gl_FragCoord.xy,W=px/X.x;W=(W+X.z*(vec2(ns(W/19.),ns(W/19.+70.))-.5))/R.zw;
w/=(.5+.5*smoothstep(0.,.3,u))*(1.-.5*smoothstep(.4,1.,u));
float al=1.-smoothstep(.6,1.05,w+(B-.5)*.8);
al*=smoothstep(0.,2.+.3*s.y,L/X.x-s.y*.25*B)*smoothstep(-.02,.2,1.-u-.34*B);
if(a.r<0.)al=1.;
al*=max(smoothstep(.35,.65,texture(C,W).a),step(.5,fract(s.w))*X.y);
float t=s.z;if(t<0.){al*=-t;t=.12;}float hi=t*(.25+.75*G)*(1.-.3*w*w),ha=al*(.25+.5*min(1.,t*1.5));
vec3 o=mix(a,b,smoothstep(.4,.75,ns(vec2(v*2.6+S,u*1.6-S)))*.8)*(.95+.1*hair);
// Wet in wet: the paint takes on what lies under it
if(N.x>0.){vec4 l=texture(C,W);if(a.r<0.){al*=l.a;ha=al*.5;hi=0.;}o=mix(o,l.xyz/max(l.a,.01),a.r<0.?1.:N.x*smoothstep(.5,.9,l.a));}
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
float k=K.w*smoothstep(p.x<K.x?N.w:250.,-40.,d);
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k=max(k,max(.8*smoothstep(1222.,1250.,p.y),p.x<K.x?.5:0.)*step(.42,(K.y+K.z)/Y.x));
k*=1.-min(1.,h.z)*.9;
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { at: [0, 0, 1], hero: 0, W: 2000, K: 1, T: 0, dark: true, reduced: false, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16) };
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
		const u = progs.stroke, [long, wide, , thick = 1, turn = 0.2, vary = 0.14, more] = p, q = { wet: 0.4, ...more };
		use(u);
		bind(2, C || null); bind(3, F || null);
		put('R', s.x, s.y, s.w, s.h);
		put('P', long, wide, vary, 0);
		put('Q', thick, 0, q.fine || 0, turn);
		put('X', s.px, q.fine || 0, s.k, 0);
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
			const a = s.at, z = max(K < 0.3 ? 0.35 : 0.6, K); s.k = K * 4.5;
			if (a) { s.x = a[0] + s.x * K; s.y = a[1] + s.y * K; s.w *= K; s.h *= K; }
			Object.assign(s, pair(ceil(s.w * s.px), ceil(s.h * s.px))); P.by[s.name] = s; made.push(s);
			into(s);
			const g = s.solid ? rgb(P.ground) : null;
			gl.clearBufferfv(gl.COLOR, 0, g ? [g[0] / 255, g[1] / 255, g[2] / 255, 1] : [0, 0, 0, 0]);
			gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, g ? 1 : 0]);
			yield 1;
			for (const c of s.coats) {
				if (c.paint) {
					const q = (s.solid ? 0.6 : 1) * px, tw = ceil(s.w * q), th = ceil(s.h * q), cc = small(0, tw, th), cf = small(1, tw, th);
					for (const x of [cc, cf]) x.setTransform(tw / s.w, 0, 0, th / s.h, -s.x * tw / s.w, -s.y * th / s.h);
					cf.fillStyle = way(0, 0.4); cf.fillRect(s.x, s.y, s.w, s.h);
					if (a) for (const x of [cc, cf]) { x.translate(...a); x.scale(K, K); }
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
				if (c.dabs) { begin(...a); c.dabs(); const m = list; for (let i = 0; i < m.length; i += 600) { into(s); dabs(s, m.slice(i, i + 600)); yield; } }
			}
			gl.deleteTexture(s.c); gl.deleteTexture(s.g); s.c = s.g = null;
		}
		// What the calm ground is made of: the picture, as soft as fog
		small(0, 20, 10).drawImage(kit[2], 0, 0, 20, 10);
		const tex = texture(0, 0, kit[0]);
		made.length = 0;
		return () => {
			if (pic) { drop(old); old = all; all = null; fade = 1; pic.sheets.forEach(drop); gl.deleteTexture(calmTex); }
			calmTex = tex; pic = P; o.dark = dark; o.W = W; o.K = K;
		};
	}
	function start() {
		if (!gl || !w || !h || gl.isContextLost()) return;
		made.forEach(drop); made.length = 0;
		const W = w / (h / HI);
		job = build(want, W, W < 760 ? 0.217 : clamp(W / 2350, 0.42, 1));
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
		use(u);
		bind(0, s.a); bind(1, s.b);
		put('R', s.x, s.y, s.w, s.h);
		put('M', turn, flat, pivot ? pivot[0] - s.x : 0, pivot ? pivot[1] - s.y : 0);
		put('O', (pivot ? x : s.x + x) * z + a, (pivot ? y : s.y + y) * z + b, alpha, kind);
		put('Y', o.W, HI, z, o.hero);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list) => { const [a, b, z] = o.at; dabs({ x: -a / z, y: -b / z, w: o.W / z, h: HI / z, px: canvas.width / o.W * z }, list); };

	// Half the width of the text. In a narrow window the column is said to be narrower than it is
	function textHalf() {
		if (!column) return min(w / 2, 464);
		const area = column.right - column.left, room = min(column.x - column.left, column.right - column.x), said = 2 * ((room - max(56, area * 0.08)) / 1.2 - 56);
		return min(room, abs(column.width - said) < 2 || column.width === 320 ? 464 : column.width / 2);
	}
	function frame(now) {
		requestAnimationFrame(frame);
		if (gl.isContextLost()) return;
		if (job) try { work(); } catch (x) { console.error(x.message/*dev*/ + x.stack/*end*/); job = null; }
		if (!pic || now - held < 1000 / MAX_FPS - 4) return;
		held = now;
		const real = last ? min((now - last) / 1000, 0.1) : 0;
		last = now;
		o.real = real; o.dt = real * SPEED * (o.reduced ? 0.25 : 1); o.T += o.dt;
		const s = o.reduced ? 'idle' : o.state, ease = (v, to, k) => v + (to - v) * min(1, real * k);
		o.write = ease(o.write, s === 'writing' ? 1 : 0, 0.9);
		o.think = ease(o.think, s !== 'writing' && s !== 'idle' ? 1 : 0, 0.9);
		o.since += real;
		const S = h / HI, c = column, half = min(textHalf(), 395) / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, goal = [cx, cx - lo - half < 200 ? cx - lo : half, hi - cx - half < 200 ? hi - cx : half];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		
		if (!all) all = pair(canvas.width, canvas.height);
		into(all);
		theme.frame(o);
		into();
		const u = progs.light, m = pic.light;
		use(u);
		bind(0, all.a); bind(1, all.b); bind(4, calmTex);
		if (fade > 0 && old) { bind(2, old.a); bind(3, old.b); } else { bind(2, all.a); bind(3, all.b); }
		put('X', canvas.width, canvas.height, pic.dark ? 1.9 : 0, m.bare);
		put('K', band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0));
		put('U', m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		put('V', ...(pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55]));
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


// The paints, each from deep to pale
const EVENING = {
	wall: '04090c 0a151a 12252b 1f3b42 35565a 627a72 a09a7c d8c08c', sun: '3a2a16 7a5424 bb8436 e8b860 f8dc98 fff2cc fffbea', glass: '12292c 244648 4a7470 8fa88c d9b868 f6d88c fff0c0', wood: '060504 130d09 2b1b10 51321a 875628 c08644 ecc07c fce6b4',
	brass: '0c0604 2e1c0a 67420f a8741e dca844 f8dc8c fffbdc', iron: '04080b 0a151b 142a35 24465a 42697c 86a8b2 dce8e0', steel: '05080a 121b20 2c3a40 566a70 90a4a6 ccd8d0 fffdf0', rust: '0c0403 2c0c08 5c1c10 963420 c8603a f0a878',
	cloth: '080a0c 1a1f22 3c4444 7a7c70 b8b094 ecdcb4 fff6dc', coat: '04070a 0c141a 18262e 2c3e46 5c7074', skin: '0e0604 351a0f 6c3a1f a8663a dc9c66 f8d0a0'
};
const MORNING = {
	...EVENING,
	wall: '8fa3ac aabac0 c3cfd0 d9e0dc e8ebe3 f3f2ea fbf9f1 fffdf6', sun: 'e8cf9c f2dfb6 f8ecd0 fcf4e0 fffaec fffcf4 ffffff', glass: '6c9478 8fb48c b4cfa4 c4dedb cfe6ef e4f1f3', wood: '744d2c 96693e b58655 cfa574 e1c094 efd8b4 f9ead1 fff6e4',
	brass: '2a1606 5e3c0e 966618 c4922e e6bc5c fae49c fffce4', iron: '172d3a 244459 38617a 58859c 86adbe bbd5db eef6f4', steel: '28353c 495a61 73858a 9bacae c1cecc e4ece8 ffffff',
	rust: '541d12 7e321e a54b2e c86c48 e2966e f6c4a0', skin: '4c2819 7c4a31 ac724c d2996d edc097 fce2c4',
	cloth: '5c6c76 8698a0 aebbbd d0d6d0 e8e8dc f8f4e6 fffdf4', coat: '182733 283d4f 3e586c 5f7b8c 8ca4b0'
};

const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
let c, f, C, W, K, dark, bx, top, w, vt, fl, list = [], ox = 0, oy = 0;
const AXIS = 830, SUN = 0.88;  // the engine's axle, and how flat the sunbeams fall
const begin = (x, y) => { ox = x; oy = y; list = []; };
const lay = (x, y, l, w, a, p, t, h = 1.2, b = 0) => list.push([ox + x * K, oy + y * K, max(2, l * K), max(1.5, w * K), a, tone(p, t).map((c) => min(c, 252)), h, b]);
const L = (x0, y0, x1, y1, w, l, t, h = 1.2, b = 0) => lay((x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.1 + min(12, w * 1.6), w, atan2(y1 - y0, x1 - x0), l, t, h, b);
const bell = (x, m, s) => exp(-(((x - m) / s) ** 2));
const slab = (s, fill, a = 0, h = 0.9) => { if (!s.map) s = pts(s); shape(c, s, fill); shape(f, s, way(a, h)); };
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const rect = (x0, y0, x1, y1, l, t, a, h) => slab(box(x0, y0, x1, y1), ink(l, t), a, h);
// Evenly spaced tones from left to right
const across = (x0, x1, l, ...t) => fade(x0, 0, x1, 0, l, t.map((v, i) => [i / (t.length - 1), v]));
const ring = (x, y, rx, ry, n, go) => many(n, (i) => { const a = i / n * TAU, [l, w, p, t, h, b] = go(a, i); lay(x + cos(a) * rx, y + sin(a) * ry, l, w, atan2(cos(a) * ry, -sin(a) * rx), p, t, h, b); });
// Round metal seen from the front, lit from the upper right
const knob = (x, y, r, n, l, w, p) => ring(x, y, r, r, n, (a) => [l, w, p, 0.5 + 0.45 * cos(a + 0.8), 1.2, 0.3]);
const turned = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
// A smooth line through points, closed or not. They may hold a width too
function bend(p, open) {
	const o = [], n = p.length, g = (i) => p[open ? clamp(i, 0, n - 1) : (i + n) % n];
	for (let i = 0; i < n - !!open; i++) many(8, (j) => { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), t = j / 8; o.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); });
	if (open) o.push(p[n - 1]);
	return o;
}
const soft = (s) => bend(pts(s));
// A round bar along a line of [x, y, half width]. go(u, t) gives its color: u across (1 is right of a line that goes up, above one that goes left), t along
function bar(s, go, h = 0.6, n = 10) {
	const p = s.map ? s : bend(pts(s), 1), m = p.length, e = p.map((_, i) => { const a = p[max(0, i - 1)], b = p[min(m - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]); return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]; });
	many(n, (j) => many(m - 1, (i) => { const q = (k, u) => [p[k][0] + e[k][0] * p[k][2] * u, p[k][1] + e[k][1] * p[k][2] * u], u = j / n * 2 - 1, v = min(1, u + 2.5 / n), k = i + 1; slab([q(i, u), q(k, u), q(k, v), q(i, v)], css(go(u + 1 / n, i / m)), atan2(p[k][1] - p[i][1], p[k][0] - p[i][0]), h); }));
}
const trim = (s) => { for (const q of [c, f]) { q.save(); q.beginPath(); s.forEach((p) => q.lineTo(...p)); q.clip(); } };
/* A round thing on an upright axis, painted in small steps. go(u, y) gives its color, u runs from -1 to 1 */
function lathe(x0, y0, y1, r, go, h = 0.5, dip = 0) {
	const o = []; for (let y = y0; y <= y1; y += 2) { o.unshift([x0 - r(y), y]); o.push([x0 + r(y), y]); }
	if (dip) many(15, (i) => { const a = (i + 1) / 16 * PI; o.push([x0 + r(y1) * cos(a), y1 + dip * sin(a)]); });
	trim(o);
	for (let y = y0; y < y1; y += 3) { const g = r(y) + 4; for (let x = -g; x < g; x += 3) { const u = clamp(x / (g - 4), -1, 1), v = y + dip * sqrt(1 - u * u); c.fillStyle = css(go(u, y)); c.fillRect(x0 + x, v, 4, 4); f.fillStyle = way(dip ? -u * 0.3 : PI / 2, h); f.fillRect(x0 + x, v, 4, 4); } }
	c.restore(); f.restore();
}
// Light on round metal: a broad one toward the window, a narrow one on the other side, a glimmer along both edges
const tube = (u) => 0.1 + 0.7 * bell(u, 0.5, 0.22) + 0.3 * bell(u, -0.45, 0.16) + 0.34 * bell(u, 0.98, 0.09) + 0.24 * bell(u, -0.98, 0.09);
const metal = (l, k = 1, a = 0) => (u) => tone(l, a + tube(u) * k);

/* ── The room ── */
const LEFT = [430, 165, 90, 770], BAYS = () => [LEFT, [w - 300, 205, 64, 905]];
function* room() {
	const V = dark ? 0 : 1;
	c.fillStyle = across(0, w, C.wall, ...(V ? [0.16, 0.5, 0.64, 0.5, 0.2] : [0.1, 0.36, 0.2, 0.24, 0.42, 0.2])); c.fillRect(0, vt, w, 1300 - vt);
	c.fillStyle = fade(0, vt, 0, 620, C.wall, [[0, V ? 0.16 : 0, 0.7], [1, 0.3, 0]]); c.fillRect(0, vt, w, 1300 - vt);
	f.fillStyle = way(1.2, 0.35); f.fillRect(0, vt, w, 1300 - vt);
	// Old plaster: patches of its own tone and direction
	many(190, () => { const x = rnd() * w, y = lerp(vt, 1000, rnd()), r = 40 + rnd() * 130; puff(x, y, r, C.wall, [[0, (V ? 0.55 : 0.26) + near(0.24), 0.26], [1, 0.3, 0]]); blob(f, x, y, r, r * 0.7, 0, way(rnd() * 3, 0.3, 0.5)); });
	yield;
	// The floor: long boards that run away from us
	rect(0, 1010, w, fl, C.wood, V ? 0.4 : 0.16, 0, 0.5);
	many(64, (i) => { const x = (k) => w * 0.5 + (i - 32 + k) * 74, y = (k) => w * 0.5 + (i - 32 + k) * (74 + (fl - 1012) * 0.4); slab([[x(0), 1012], [x(1), 1012], [y(1), fl], [y(0), fl]], ink(C.wood, (V ? 0.44 : 0.18) + near(0.07)), atan2(fl - 1012, y(0.5) - x(0.5)), 0.6); });
	rect(0, 984, w, 1013, V ? C.wall : C.wood, V ? 0.12 : 0.1, 0, 0.5);
	c.fillStyle = fade(0, 1180, 0, fl, C.wood, [[0, 0.1, 0], [1, 0.1, 0.6]]); c.fillRect(0, 1180, w, fl - 1180);
	for (const [x, y, r] of [[300, 1262, 560], [w - 400, 1222, 420], [w - 260, 1222, 420]]) { c.save(); c.translate(x, y); c.scale(1, 0.14); puff(0, 0, r, V ? C.coat : C.wood, [[0, V ? 0.4 : 0, V ? 0.6 : 0.95], [0.6, V ? 0.4 : 0, 0.5], [1, 0, 0]]); c.restore(); }
	yield;
	for (const [x, a, t, b] of BAYS()) {
		const y = t + min(0, vt + 20), R = (g, m = 0) => { const s = [[x + g, b + m], [x - g, b + m]]; many(13, (i) => s.push([x - g * cos(i / 12 * PI), y + 60 - (60 + m) * sin(i / 12 * PI)])); return s; };
		// Its glow on the wall, the deep opening with a sunlit side, the glass
		puff(x - 30, 430, a * 2.9, C.sun, [[0, V ? 0.6 : 0.34, V ? 0.7 : 0.62], [0.5, V ? 0.5 : 0.16, 0.24], [1, 0.1, 0]]);
		slab(R(a + 44, 22), across(x - a - 44, x + a + 44, V ? C.wall : C.sun, ...(V ? [1, 0.8, 0.6, 0.3] : [0.76, 0.4, 0.2, 0.06])), 1.57);
		slab([[x - a - 52, b + 26], [x - a, b - 6], [x + a, b - 6], [x + a + 50, b + 26]], ink(V ? C.wall : C.sun, V ? 0.96 : 0.68));
		const s = R(a); slab(s, ink(C.glass, 0.7), 0.8);
		trim(s);
		const n = a > 180 ? 4 : 3, h = a * 2 / n * 1.24, m = ceil((b - y) / h);
		many(m, (j) => many(n, (i) => {
			const u = x - a + i * a * 2 / n, v = y + j * h, k = (v - t) / (b - t);
			rect(u, v, u + a * 2 / n, v + h, C.glass, 1 - 0.4 * k - (x < 900) * 0.12 + near(0.1), 0.9 + near(0.9));
			many(16, () => { const X = u + rnd() * a * 0.6, Y = v + rnd() * h, e = (Y - t) / (b - t) - 0.84 + 0.62 * noise(X / 74, Y / 110); puff(X, Y, 14 + rnd() * 20, C.glass, [[0, e > 0 ? (V ? 0.3 : 0.5) - e * 0.7 + near(0.1) : 0.95 - 0.34 * k - (x < 900) * 0.14 + near(0.12), 0.75], [1, 0.5, 0]]); });
		}));
		// Glazing bars, their left edges eaten by the light
		const g = 0.18;
		for (let i = 1; i < n; i++) { const u = x - a + i * a * 2 / n; rect(u - 5, y, u + 6, b, C.wood, g + 0.3, 1.57); rect(u, y, u + 6, b, C.wood, g, 1.57, 0.6); }
		for (let j = 1; j < m; j++) { const v = y + j * h, e = j % 3 == 2 ? 10 : 5; rect(x - a, v - e, x + a, v + e, C.wood, g, 0, 0.6); rect(x - a, v - e, x + a, v - e + 4, C.wood, g + 0.42); }
		c.restore(); f.restore();
		yield;
	}
	// The sun falls in, in broad slanting strokes
	for (const [x, a, t, b] of BAYS()) many(16, (i) => {
		const u = x - a + (i % 4) / 4 * a * 2, e = a * (0.3 + rnd() * 0.3), v = t + 60 + (i >> 2) / 4 * (b - t - 60), L = 720, s = [[u, v], [u + e, v], [u + e - L * SUN, v + L], [u - L * SUN, v + L]];
		shape(c, s, fade(u, v, u - L * SUN * 0.9, v + L * 0.9, C.sun, [[0, V ? 0.6 : 0.5, 0], [0.16, V ? 0.6 : 0.46, V ? 0.28 : 0.17], [0.5, V ? 0.5 : 0.34, V ? 0.2 : 0.12], [1, 0.2, 0]]));
		shape(f, s, way(atan2(1, -SUN), 0.4, 0.6));
	});
	// Where it lies on the floor, cut by the bars
	many(5, (i) => many(2, (j) => { const x = (v) => w - 960 + i * 84 - (v - 1060) * 1.2, v = 1058 + j * 92, e = v + 80; slab([[x(v), v], [x(v) + 74, v], [x(e) + 80, e], [x(e), e]], ink(C.sun, (V ? 0.5 : 0.5) + near(0.1), V ? 0.8 : 0.85)); }));
}
// Light and wear on window frames, sills and boards
function glints() {
	for (const [x, a, t, b] of BAYS()) {
		many(26, () => { const y = lerp(t + 60, b, rnd()); lay(x - a - 24 + near(17), y, 50 + rnd() * 40, 12, 1.57 + near(0.1), dark ? C.sun : C.wall, (dark ? 0.66 : 0.95) + near(0.16)); });
		many(14, () => lay(x + near(a), b + 8 + near(9), 60, 9, near(0.06), dark ? C.sun : C.wall, (dark ? 0.74 : 0.96) + near(0.16)));
	}
	many(120, () => { const v = 1030 + rnd() * 250, x = rnd() * w; if (x < w - 1180 || x > w - 560) lay(x, v, 50 + rnd() * 60, 3, atan2(v - 828, x - w / 2), C.wood, (dark ? 0.06 : 0.2) + rnd() * 0.4, 0.8); });
}

/* ── The steam engine ── its axle is at 0, AXIS. Painted iron, a wooden jacket with brass bands, copper pipe */
const IRON = (u) => tone(C.iron, 0.16 + 0.1 * u + 0.24 * bell(u, 0.5, 0.2) + 0.5 * bell(u, 0.9, 0.12) + 0.2 * bell(u, -0.9, 0.1));
const hoop = (r, b, fill) => { for (const q of [c, f]) { q.beginPath(); q.arc(0, 0, r, 0, TAU); q.lineWidth = b; q.strokeStyle = q === c ? fill : way(0, 0.9); q.stroke(); } };
const R = 236, ARMS = 6, THROW = 70, ROD = 205;
function wheel() {
	const arm = bend(pts('36,0,19 90,13,15 150,12,13 214,0,16'), 1);
	many(ARMS, (i) => { const a = (i + 0.5) / ARMS * TAU; bar(arm.map(([x, y, q]) => [...turned(x, y, a), q]), (u) => tone(C.rust, 0.26 + 0.34 * bell(u, 0, 0.3) + 0.24 * bell(u, -0.9, 0.2)), 0.8, 8); });
	hoop(R - 19, 34, ink(C.rust, 0.3)); hoop(R - 5, 11, ink(C.steel, 0.5));
	blob(c, 0, 0, 48, 48, 0, ink(C.rust, 0.3)); blob(f, 0, 0, 48, 48, 0, way(0, 0.9));
	// The crank
	bar([[0, 46, 34], [0, 0, 33], [0, -THROW, 21], [0, -THROW - 20, 14]], metal(C.steel, 0.66, 0.06), 0.9);
	blob(c, 0, 0, 24, 24, 0, ink(C.steel, 0.66)); blob(c, 0, 0, 13, 13, 0, ink(C.steel, 0.2));
}
function wheels() {
	ring(0, 0, R - 19, R - 19, 60, () => [34, 12, C.rust, 0.3 + near(0.14), 1]);
	ring(0, 0, R - 4, R - 4, 64, () => [30, 5, C.steel, 0.5 + near(0.2), 1]);
	many(ARMS, (i) => { const a = (i + 0.5) / ARMS * TAU; for (const r of [64, 190]) lay(...turned(r, 5, a), 13, 11, a, C.steel, 0.6); });
}
function rod() { bar('0,0,15 0,-60,10 0,-150,9 0,-205,12', metal(C.steel, 0.92, 0.04), 0.9); blob(c, 0, 0, 25, 27, 0, ink(C.brass, 0.5)); blob(c, 0, 0, 13, 13, 0, ink(C.steel, 0.24)); blob(c, 0, -ROD, 16, 17, 0, ink(C.brass, 0.56)); }
function rods() { knob(0, 0, 20, 14, 14, 6, C.brass); knob(0, -ROD, 12, 10, 10, 5, C.brass); L(5, -40, 4, -180, 3.4, C.steel, 1); }
function piston() { bar([[0, 0, 9], [0, -230, 9]], metal(C.steel, 1.05), 0.8); slab(box(-36, -20, 36, 20), across(-36, 36, C.iron, 0.3, 0.4, 0.7)); }
function* engine() {
	// Steam pipe up through the roof
	bar(bend([...pts('70,352,13 150,352,13 196,330,13 200,270,13'), [200, -375, 13]], 1), metal(C.brass, 0.72, 0.04), 0.8);
	for (const y of [90, 250]) slab(box(178, y, 222, y + 17), across(178, 222, C.brass, 0.2, 0.5, 0.9, 0.4));
	// Foundation and bed
	slab('-286,1134 286,1134 300,1226 -300,1226', across(-300, 300, dark ? C.wood : C.wall, 0.34, 0.1));
	slab('-262,1078 262,1078 274,1136 -274,1136', fade(0, 1078, 0, 1136, C.iron, [[0, 0.4], [1, 0.1]]));
	rect(-266, 1070, 266, 1082, C.iron, 0.66);
	yield;
	// Two columns carry the cylinder
	for (const e of [-1, 1]) { slab([[e * 128, 1074], [e * 146, 1050], [e * 192, 1050], [e * 212, 1074]], ink(C.iron, 0.3)); bar([[e * 168, 1060, 24], [e * 120, 790, 20], [e * 82, 570, 19], [e * 78, 500, 26]], IRON, 0.8); }
	bar('-92,560,14 -50,528,12 0,520,12 50,528,12 92,560,14', (u) => IRON(-u), 0.8);
	for (const e of [-1, 1]) bar([[e * 42, 740, 6], [e * 42, 510, 6]], metal(C.steel, 0.9, 0.05), 0.8);
	rect(-56, 734, 56, 746, C.iron, 0.4);
	yield;
	// The cylinder
	const E = (y0, y1, r, l, k = 1, a = 0, h = 0.8) => lathe(0, y0, y1, r.call ? r : () => r, metal(l, k, a), h, 6);
	lathe(0, 260, 484, () => 84, (u, y) => { const s = asin(u) * 5.2, q = s - floor(s); return tone(C.wood, (0.16 + 0.62 * bell(u, 0.56, 0.3) + 0.3 * bell(u, -0.5, 0.2) + 0.2 * bell(u, 0.98, 0.1)) * (q < 0.14 ? 0.4 : 1)); }, 0.7, 8);
	for (const y of [294, 372, 450]) E(y, y + 13, 86, C.brass, 1, 0.03, 1);
	E(482, 504, 102, C.iron, 0.85, 0.04); E(252, 272, 102, C.iron, 0.85, 0.04); lathe(0, 232, 256, (y) => 82 * sqrt(max(0, 1 - ((256 - y) / 25) ** 2)), metal(C.steel, 0.8, 0.04), 0.8);
	E(504, 528, 24, C.brass, 0.9);
	// Oil cup
	E(214, 236, 8, C.brass); E(178, 214, (y) => 9 + 13 * sin(clamp((y - 176) / 30, 0, 1) * PI / 2), C.brass); E(170, 180, 15, C.brass, 0.9);
	yield;
	// Valve chest and the post of the governor
	slab(box(88, 300, 152, 404), across(88, 152, C.iron, 0.1, 0.2, 0.3, 0.7), 1.57);
	rect(82, 292, 158, 304, C.iron, 0.66);
	bar([[122, 294, 6], [122, 128, 5]], metal(C.brass), 0.8); blob(c, 122, 122, 11, 11, 0, ink(C.brass, 0.7));
	rect(106, 282, 138, 294, C.brass, 0.5);
}
const asin = Math.asin;
function engines() {
	// Few sharp lights, where the window reaches the iron
	for (const e of [-1, 1]) { const x = (v) => e * lerp(82, 166, (v - 540) / 500) + 15 + 3 * (e < 0); for (let v = 560; v < 1020; v += 74) L(x(v), v, x(v + 60), v + 60, 4.6, dark ? C.sun : C.iron, (dark ? 0.6 : 0.9) + near(0.12)); }
	many(9, (i) => { lay(-248 + i * 62, 1104, 13, 10, -0.5, C.iron, 0.72 + near(0.1)); });
	many(16, () => lay(near(250), 1075, 50 + rnd() * 30, 5, 0, dark ? C.sun : C.iron, 0.6 + near(0.2)));
	many(9, (i) => { const u = -0.92 + i * 0.23; for (const y of [262, 492]) { lay(u * 98, y + 4, 9, 6, 0, C.steel, 0.3 + 0.7 * tube(u)); } });
	for (const y of [300, 378, 456]) { lay(44, y + 5, 34, 7, -0.06, C.brass, 1); lay(-38, y + 6, 18, 4, 0.05, C.brass, 0.72); }
	many(13, (i) => { const u = sin(-1.3 + i * 0.217); L(u * 82, 312, u * 82, 366, 3, C.wood, 0.2 + 0.7 * tube(u) + near(0.1), 0.8); L(u * 82, 392, u * 82, 444, 3, C.wood, 0.2 + 0.7 * tube(u) + near(0.1), 0.8); });
	for (let v = -355; v < 250; v += 80) L(207, v, 207, v + 66, 4, C.brass, 0.92);
	L(64, 243, 30, 236, 5, C.steel, 1); L(10, 190, 11, 208, 5, C.brass, 1); L(148, 310, 148, 396, 4, C.sun, 0.7);
	// Joints of the foundation
	many(5, (i) => { const x = -240 + i * 116; L(x, 1142, x - 3, 1178, 3, C.wood, 0.02, 0.4); L(x + 58, 1186, x + 56, 1220, 3, C.wood, 0.02, 0.4); L(x - 20, 1182, x + 90, 1182, 3, C.wood, 0.02, 0.4); });
}

/* ── The bench ── from the left side */
function* bench() {
	
	// Under it: darkness, a shelf, a chest of drawers
	rect(-20, 1000, 760, 1240, C.wood, 0.03, 0, 0.2);
	rect(-20, 1180, 750, 1204, C.wood, 0.2, 0, 0.7);
	rect(10, 1004, 350, 1262, C.wood, 0.2, 1.57, 0.6);
	many(2, (i) => many(3, (j) => { const x = 24 + i * 162, y = 1014 + j * 80; rect(x, y, x + 152, y + 72, C.wood, 0.06, 0, 0.5); slab(box(x + 3, y + 3, x + 150, y + 66), fade(x, y, x + 150, y + 66, C.wood, [[0, 0.4 - j * 0.1 - i * 0.05], [1, 0.24 - j * 0.07]])); }));
	for (const x of [742, 396]) bar([[x, 1262, 30], [x, 990, 28]], (u) => tone(C.wood, 0.2 + 0.26 * smooth(-0.3, 0.9, u) + 0.2 * bell(u, 0.95, 0.12)), 0.7);
	yield;
	// Apron and top, hollowed by decades of work
	slab(box(-20, 944, 836, 1006), fade(0, 944, 0, 1006, C.wood, [[0, 0.56], [1, 0.16]]));
	slab('-20,900 812,900 850,946 -20,948', across(0, 850, C.wood, 0.5, 0.88, 0.92, 0.66, 0.5));
	many(60, () => { const x = rnd() * 810; blob(c, x, 904 + rnd() * 38, 20 + rnd() * 70, 2 + rnd() * 3, 0, ink(C.wood, 0.66 + near(0.3), 0.4)); });
	// The board he works on
	slab('556,880 812,880 812,904 556,904', ink(C.wood, 0.7)); slab('566,870 804,870 812,882 556,882', ink(C.wood, 0.94));
	yield;
	// A brass telescope on its tripod
	const T = metal(C.brass, 0.95, 0.04), up = (u) => T(-u);
	for (const s of ['176,800,8 150,826,7 112,862,6 92,906,8', '184,800,8 214,826,7 250,864,6 268,908,8', '180,800,8 184,840,7 180,880,6 190,924,8']) bar(s, T, 0.9);
	bar([[180, 812, 13], [180, 776, 9], [180, 742, 13]], T, 0.9);
	const t = (a, b, r, q = r) => bar([[...A(a), r], [...A(b), q]], up, 0.9, 12);
	t(-128, -104, 12); t(-106, -52, 8); t(-54, 46, 17, 19); t(44, 54, 24); t(52, 150, 22, 25); t(148, 192, 31, 32);
	blob(c, ...A(192), 9, 32, TILT, ink(C.glass, dark ? 0.5 : 0.8));
	// An oil can
	bar('332,868,5 352,838,4.5 384,806,3.5 420,790,2.5', T, 0.8);
	lathe(318, 862, 920, (y) => 12 + 30 * smooth(858, 912, y), metal(C.rust, 0.9, 0.06), 0.8, 7);
	lathe(318, 850, 864, () => 13, T, 0.8);
	yield;
	// The vise: a thick wooden jaw on an iron screw
	slab('588,930 728,930 722,1062 594,1062', across(588, 728, C.wood, 0.4, 0.56, 0.3), 1.57); slab('582,920 734,920 728,934 588,934', ink(C.wood, 0.86));
	blob(c, 658, 1004, 27, 27, 0, ink(C.steel, 0.2)); blob(f, 658, 1004, 27, 27, 0, way(0, 0.9)); blob(c, 660, 1002, 17, 17, 0, ink(C.steel, 0.5));
	bar([[640, 1086, 6], [680, 916, 6]], metal(C.steel), 0.9);
}
const TILT = -0.5, A = (x) => [180 + x * cos(TILT), 730 + x * sin(TILT)];
function curl(x, y, r, t, a = 0) { const g = 5 + r * 0.4; many(g, (i) => { const b = a + i * 0.8, q = r * (1 - i * 0.09); lay(x + cos(b) * q, y + sin(b) * q * 0.8, r * 1.05, r * 0.46, b + 1.57, C.wood, t * (0.72 + 0.28 * sin(b * 1 + 2.4)), 1, 0.5); }); }
function benches() {
	
	// The edge of the top, nicked and worn bright; cuts in its surface
	many(36, (i) => { const x = i * 23; lay(x + 8, 946 + near(1.5), 34, 6, near(0.05), C.wood, (x < 520 ? 0.94 : 0.7) + near(0.14)); });
	// Brass handles of the drawers
	many(2, (i) => many(3, (j) => { const x = 100 + i * 162, y = 1052 + j * 80; lay(x, y + 2, 36, 7, 0, C.brass, 0.4, 1.2, 0.8); lay(x + 6, y, 16, 3, 0, C.brass, 1 - j * 0.2); L(x - 74, y - 34, x + 70, y - 35, 3, C.wood, 0.56 - j * 0.1); }));
	// Telescope: long lights and rings
	const S = (a, b, o, w, t) => { const [x, y] = A(a), [u, v] = A(b); L(x - o / 2, y + o, u - o / 2, v + o, w, C.brass, t); };
	S(-50, 40, -8, 5, 1); S(56, 146, -11, 6, 1); S(152, 188, -15, 7, 1);
	for (const [a, r] of [[49, 22], [150, 29], [190, 30], [-106, 11], [-53, 15]]) lay(...A(a), r * 2, 5, TILT + 1.57, C.brass, 0.72, 1.2, -0.2);
	knob(180, 742, 11, 9, 9, 6, C.brass);
	
	L(334, 880, 342, 912, 6, C.rust, 0.95);
	// The vise and its board
	L(586, 922, 730, 922, 4, C.wood, 0.97); L(724, 940, 719, 1054, 4, C.wood, 0.8); L(646, 1076, 683, 920, 3, C.steel, 1); for (const [x, y] of [[639, 1090], [681, 912]]) { lay(x, y, 19, 18, 0, C.steel, 0.5); lay(x + 3, y - 3, 9, 6, -0.6, C.steel, 1); } knob(659, 1003, 20, 12, 13, 6, C.steel);
	many(14, () => lay(570 + rnd() * 230, 874 + near(4), 60, 3, 0, C.wood, 0.95 + near(0.15), 1));
	// Shavings, on the bench and below it
	seed = 99;
	const chips = (n, x, e, y, q, t) => many(n, () => { const u = x + e * (rnd() + rnd() - 1), v = y + near(q), r = 6 + rnd() ** 2 * 15; if (rnd() < 0.5) lay(u, v, r * 3.4, r * 0.7, near(0.7), C.wood, t * (0.6 + rnd() * 0.4), 1.1, near(1)); else curl(u, v, r, t, rnd() * 6); });
	chips(20, 640, 210, 924, 9, 0.97); chips(74, 630, 230, 1256, 26, dark ? 0.66 : 0.95);
}

/* ── The man ── from his hip at the bench. He bends over his work, his face in the shade of the cap */
const HIP = [452, 912];
function man() {
	bar('66,-196,20 88,-222,17 100,-240,16', (u) => tone(C.skin, 0.2 + 0.3 * smooth(0, -1, u)), 0.5);
	slab(soft('-74,20 -86,-50 -74,-130 -40,-194 14,-222 66,-212 88,-172 74,-96 62,-30 62,20'), across(-84, 84, C.coat, 0.7, 0.36, 0.26, 0.2, 0.36), 1.4, 0.6);
	slab(soft('30,-214 70,-220 88,-196 78,-186 50,-198'), ink(C.cloth, 0.62), 0.3);
	slab(soft('90,-278 130,-278 138,-258 151,-242 140,-236 138,-222 118,-208 98,-214 84,-240'), across(84, 150, C.skin, 0.44, 0.26), 1.2, 0.5);
	slab(soft('76,-262 80,-240 90,-238 96,-258 94,-274'), ink(C.brass, 0.1), 1.4, 0.6);
	slab(soft('70,-266 78,-296 108,-310 138,-298 150,-274 146,-264 110,-268 84,-258'), across(70, 150, C.coat, 0.8, 0.5, 0.3), -0.2);
	slab(soft('128,-276 152,-274 168,-256 160,-250 136,-262'), ink(C.coat, 0.3), 0.5);
}
function mans() {
	const e = pts('-72,0 -84,-50 -74,-124 -46,-184 -4,-216 30,-222');
	// The window's light along his back and his cap
	for (let i = 1; i < e.length; i++) L(e[i - 1][0] + 2, e[i - 1][1], e[i][0] + 2, e[i][1] + 2, 6, C.sun, 0.56);
	L(74, -276, 84, -296, 5, C.sun, 0.55); L(86, -300, 128, -305, 5, C.sun, 0.6);
	many(20, () => { const x = -50 + rnd() * 100, y = -20 - rnd() * 160; lay(x, y, 46, 7, 1.5 + x * 0.003, C.coat, 0.34 + near(0.16), 0.8, 0.2); });
	L(-46, 6, -40, -96, 7, C.wood, 0.45); L(-40, -96, 20, -206, 7, C.wood, 0.5);
	lay(98, -248, 12, 9, 1.2, C.skin, 0.62);
	// His beard
	many(34, () => { const a = rnd(); lay(lerp(98, 138, a), -222 + near(8) + 14 * sin(a * 3) - 6 * a, 20, 5, 1.1 - a * 0.9 + near(0.3), C.brass, 0.08 + rnd() * 0.14, 0.9, 0.4); });
}
// His arm in two parts, each lying along the x axis
function upper() { bar('-6,0,29 30,2,30 70,0,25 108,0,22', (u) => tone(C.cloth, 0.56 - 0.36 * u), 0.9, 12); blob(c, 0, 0, 28, 29, 0, ink(C.cloth, 0.62)); }
function uppers() { many(15, (i) => { const x = i * 7.6; lay(x, near(16), 34, 7, 1.1 + near(0.5), C.cloth, 0.6 + near(0.24), 1.1, near(0.6)); }); L(4, -25, 96, -19, 7, C.cloth, 1); }
function fore() { bar('20,0,15 60,0,14 92,0,10 108,0,12', (u) => tone(C.skin, 0.46 - 0.36 * u), 0.7); bar('-10,0,22 10,0,25 30,0,22', (u) => tone(C.cloth, 0.6 - 0.34 * u), 1); blob(c, 114, 4, 17, 14, 0.5, ink(C.skin, 0.5)); }
function fores() { for (const x of [2, 16, 28]) lay(x, 0, 44, 6, 1.5, C.cloth, 0.7, 1.2, 0.3); L(34, -11, 96, -8, 5, C.skin, 0.95); many(4, (i) => lay(118 + i * 2, -6 + i * 6, 19, 6, 0.35, C.skin, 0.8 - i * 0.14, 1, 0.3)); }
// A wooden jack plane
function plane() {
	bar('30,-30,8 26,-50,8 34,-66,7 44,-72,5', (u) => tone(C.wood, 0.46 + 0.3 * u), 0.9);
	slab('0,0 0,-32 140,-28 146,-20 146,0', fade(0, -32, 0, 0, C.wood, [[0, 0.7], [1, 0.3]]));
	slab('82,-28 100,-28 84,-58 70,-56', ink(C.wood, 0.3), 1.1); blob(c, 124, -38, 11, 12, 0, ink(C.wood, 0.56));
}
function planes() { L(4, -31, 138, -27, 4, C.wood, 0.98); lay(127, -42, 10, 5, 0.4, C.wood, 1); }

/* ── On the wall ── tools, and the bell */
function* tools() {
	// A hand saw that hangs from its handle, and its shadow
	slab('44,360 90,352 112,446 86,720 70,720', ink(C.wall, dark ? 0 : 0.06, 0.7), 1.5, 0.3);
	slab('84,420 142,410 122,690 106,690', across(84, 140, C.steel, 0.2, 0.4, 0.72), 1.5);
	const s = soft('78,424 74,380 84,338 108,324 134,334 142,360 150,412 116,424'); slab(s, across(74, 150, C.wood, 0.3, 0.64), 1.5); blob(c, 110, 376, 15, 25, -0.1, ink(C.wall, dark ? 0.1 : 0.34));
	// The bell's iron arm
	bar('636,330,7 650,262,7 690,236,7', IRON, 0.8); rect(626, 220, 642, 350, C.iron, 0.3, 1.57); bar([[634, 238, 7], [764, 238, 7]], (u) => IRON(-u), 0.9);
}
function hangs() {
	L(140, 424, 122, 680, 3.4, C.steel, 0.9); many(22, (i) => lay(86 + i * 0.95, 436 + i * 11.4, 7, 4, 0.5, C.steel, 0.5, 0.9)); for (const [x, y] of [[92, 404], [128, 400], [110, 412]]) lay(x, y, 8, 8, 0, C.brass, 0.9);
	L(640, 234, 760, 234, 4, C.iron, 0.9); 
}
const gong = (y) => y < 26 ? 8 + 26 * sqrt(y / 26) : 34 + 12 * smooth(26, 96, y) + 30 * smooth(84, 134, y) ** 1.6;
function ringer() {
	bar([[0, 0, 5], [0, 24, 6]], metal(C.steel), 0.8);
	bar([[2, 120, 4], [0, 176, 9]], metal(C.steel, 0.8), 0.8);
	c.save(); f.save(); c.translate(0, 20); f.translate(0, 20);
	lathe(0, 0, 134, gong, (u, y) => tone(C.brass, (tube(u) * 1.02 + 0.06) * (1 - 0.3 * bell(y, 112, 5))), 0.9, 8);
	c.restore(); f.restore();
}
function ringers() { many(9, (i) => { const y = 24 + i * 12; L(gong(y - 20) * 0.48, y, gong(y - 8) * 0.48, y + 12, 7 - abs(i - 3) * 0.6, C.brass, 1); }); for (const [y, k] of [[46, 0.75], [122, 0.9], [150, 0.8]]) many(11, (i) => { const u = -0.94 + i * 0.188, r = gong(y - 20); lay(u * r, y + 8 * sqrt(1 - u * u), r * 0.24, 4, -u * 0.25, C.brass, tube(u) * k + 0.12); }); knob(0, 12, 10, 10, 9, 5, C.brass); }

/* ── What moves ── */
let angle = 0.5, spin = 0, work = 0, lean = 0, motes = [], ring0 = 0;
const ns1 = (x) => noise(x, 7.3);
oil({
	picture(d, w0, k) {
		C = d ? EVENING : MORNING; W = w0; K = k; dark = d; bx = W - 300 * K; top = K < 0.3 ? 14 : HI - 1300 * K; fl = (HI - top) / K; w = W / K; vt = -top / K;
		const z = [0, top], e = [bx, top], hub = [bx, top + AXIS * K], fine = [[24, 7.5, 3, 0.5, 0.14, 0.12], [14, 4.6, 4, 0.9, 0.18, 0.15], [10, 3.2, 2, 1, 0.18, 0.12, { fine: 1 }]];
		motes = Array.from({ length: DUST }, () => [rnd(), rnd(), rnd() * 9, 0.5 + rnd()]);
		const on = (go) => (a, b) => { c = a; f = b; return go(); }, S = (name, at, x, y, w, h, paint, dabs, sprite = true) => ({ name, sprite, at, x, y, w, h, coats: [{ paint: on(paint), passes: fine }, { dabs }] }), hip = [HIP[0] * K, top + HIP[1] * K];
		return {
			ground: d ? '3c2a1a' : 'b9ae98',
			light: { angle: 2.5, relief: d ? 1 : 0.6, reach: d ? 240 : 330, bare: d ? 0.7 : 0.35 },
			sheets: [
				{ name: 'room', solid: true, at: z, x: 0, y: vt, w, h: fl - vt, coats: [{ paint: on(room), passes: [[120, 34, 3, 0.3, 0.3, 0.1], [66, 17, 2.6, 0.5, 0.3, 0.12], [34, 8.5, 2.4, 0.8, 0.3, 0.14], [20, 5, 1.6, 0.9, 0.1, 0.1, { fine: 1 }]] }, { dabs: glints }] },
				S('tools', z, 60, 200, 720, 510, tools, hangs, false),
				S('wheel', hub, -250, -250, 500, 500, wheel, wheels), S('rod', hub, -34, -240, 68, 280, rod, rods), S('piston', hub, -40, -236, 80, 262, piston, () => { L(6, -24, 6, -220, 3, C.steel, 1); }),
				S('engine', e, -310, -365, 620, 1605, engine, engines, false),
				S('bench', z, -20, 560, 890, 730, bench, benches, false),
				S('man', hip, -110, -330, 300, 360, man, mans), S('upper', hip, -44, -44, 170, 88, upper, uppers), S('fore', hip, -44, -44, 190, 88, fore, fores), S('plane', hip, -10, -84, 166, 90, plane, planes),
				S('bell', [716 * K, top + 240 * K], -90, -6, 180, 200, ringer, ringers)
			]
		};
	},
	move: 'return vec2(0);',
	// Z[0]: the sunbeams' strength, the engine's place, the picture's top and scale. They come and go in streaks
	tint: `if(k!=1.)return c;vec2 q=vec2(p.x,p.y-Z[0].z)/Z[0].w;float e=q.x<900.?430.:Z[0].y/Z[0].w,a=q.x-e+q.y*.88,n=ns(vec2(a*.017+T*.11,T*.13));
n=Z[0].x*smoothstep(-90.,120.,a)*smoothstep(950.,700.,a)*smoothstep(260.,110.,q.x-e)*(.25+n*1.1);return c+c*(1.-c)*n*1.7;`,
	frame(o) {
		const keep = [C, dark], z = K < 0.3 ? 1 : lerp(0.8, 1, smooth(2320, 2540, W));
		dark = o.dark; C = dark ? EVENING : MORNING;
		const T = o.T, dt = o.dt, t = o.think, r = o.write, end = smooth(0, 0.6, o.since) * smooth(6, 2, o.since);
		// The engine: the wheel rocks as the steam builds up, then runs, and comes to rest
		const go = r * 1.9 * ENGINE_SPEED + t * (1 - r) * 1.15 * ROCKING * sin(T * 1.5) + 0.05 * sin(T * 0.4);
		spin += (go - spin) * min(1, dt * 1.8); angle += spin * dt;
		const beam = SUNBEAMS * (0.16 * sin(T * 0.21) + t * (0.4 + 0.5 * sin(T * 1.1)) + 0.25 * r + 0.4 * end);
		o.Z.set([dark ? beam : beam / 2, bx, top, K]);
		o.draw('room', { kind: 1 }); o.draw('tools');
		const swing = o.since < 9 ? 0.62 * BELL * sin(o.since * 4.2) * exp(-o.since * 0.42) * smooth(0, 0.3, o.since) : 0.012 * sin(T * 0.8), b = [716 * K, top + 240 * K];
		o.hero = 1; o.draw('bell', { pivot: b, x: b[0], y: b[1], turn: swing });
		o.at = [(W - 130) * (1 - z), (top + 1226 * K) * (1 - z), z];
		const hub = [bx, top + AXIS * K], sx = THROW * sin(angle), sy = -THROW * cos(angle), cy = sy - sqrt(ROD * ROD - sx * sx);
		o.draw('wheel', { pivot: hub, x: hub[0], y: hub[1], turn: angle });
		begin(...hub);
		// Light stays on the rim while the wheel turns
		many(30, (i) => { const a = -2.5 + i * 0.1, k = sin((i + 0.5) / 30 * PI); lay(cos(a) * (R + 1), sin(a) * (R + 1), 30, 4 + 3 * k, a + 1.57, dark ? C.sun : C.steel, 0.5 + 0.5 * k); const b = a + 3.3; lay(cos(b) * (R - 36), sin(b) * (R - 36), 26, 3, b + 1.57, C.rust, 0.5 + 0.34 * k, 1); lay(cos(a + 4.4) * (R - 18), sin(a + 4.4) * (R - 18), 60, 42, a + 5.97, C.iron, 0.05, -0.3 * k); });
		o.dabs(list);
		o.draw('piston', { pivot: hub, x: hub[0], y: hub[1] + cy * K });
		o.draw('rod', { pivot: hub, x: hub[0] + sx * K, y: hub[1] + sy * K, turn: atan2(-sx, sy - cy) });
		o.draw('engine');
		governor(o); steam(o, t, r, end);
		o.at = [0, 0, 1];
		worker(o, r, dt);
		o.hero = 0;
		dust(o, t);
		[C, dark] = keep;
	}
});
function governor(o) {
	begin(bx, top);
	const q = smooth(0, 2, abs(spin)), a = angle * 2.3 - 0.7, w = 40 + 36 * q, h = sqrt(92 * 92 - w * w), y = 134;
	for (const e of [0, PI]) { const x = cos(a + e) * w, u = 122 + x; L(122, y, u, y + h, 5, C.brass, 0.5, 1); lay(u, y + h, 34, 34, 0, C.brass, 0.4, 0.7); lay(u + 1, y + h - 1, 25, 23, 0.4, C.brass, 0.62, 0.9); lay(u + 5, y + h - 6, 13, 9, -0.5, C.brass, 1); }
	o.dabs(list);
}
// Steam from the cylinder: soft strokes that grow, turn and thin out
let puffs = [], next = 0;
function steam(o, t, r, end) {
	const k = STEAM * max(0.1, t, r * 0.8, end);
	if ((next -= o.dt * (1 + 9 * k)) < 0) { next = 1; puffs.push([-104, 262, 0, hash(o.T, 1), hash(o.T, 2), k]); }
	begin(bx, top); puffs = puffs.filter((p) => p[2] < 1);
	for (const p of puffs) { p[2] += o.dt * 0.17; const [x, y, g, a, b, s] = p; const u = x - 190 * g + 60 * g * sin(g * 5 + a * 6), v = y - 250 * g ** 0.7; many(6, (i) => { const e = i < 2 && !dark; lay(u + (i % 4 - 1.5) * 60 * g - e * 30 * g, v + 50 * g * sin(i * 2 + b * 6) + e * 34 * g, 50 + 170 * g, 34 + 100 * g, b * 3 + i + g, C.wall, e ? 0.1 : dark ? 0.84 + 0.1 * a : 1, (e ? -0.5 : -0.75) * s ** 0.5 * (1 - g) * smooth(0, 0.08, g), a - 0.5); }); }
	o.dabs(list);
}
function worker(o, r, dt) {
	// Push, draw back, push again. At rest he only breathes
	work += dt * 2.6 * WORK_SPEED * r; lean += ((0.5 - 0.5 * cos(work)) * r - lean) * min(1, o.real * 8);
	const hip = [HIP[0] * K, top + HIP[1] * K], turn = -0.05 + 0.13 * lean + 0.008 * sin(o.T * 0.9), px = 116 + 92 * lean, P = (x, y) => [hip[0] + x * K, hip[1] + y * K], at = { pivot: hip };
	const [x, y] = turned(44, -168, turn), hx = px + 32, hy = -96, a = atan2(hy - y, hx - x), q = Math.acos(min(0.98, hypot(hx - x, hy - y) / 212)), ex = x + 106 * cos(a + q), ey = y + 106 * sin(a + q);
	o.draw('man', { ...at, x: hip[0], y: hip[1], turn });
	o.hero = 0; o.draw('bench'); o.hero = 1;
	o.draw('plane', { ...at, x: P(px)[0], y: P(0, -42)[1] });
	o.draw('fore', { ...at, x: P(ex)[0], y: P(0, ey)[1], turn: a - q });
	o.draw('upper', { ...at, x: P(x)[0], y: P(0, y)[1], turn: a + q });
	// The shaving that curls out of the plane
	begin(...hip); if (lean > 0.05) { const n = 4 + lean * 12; many(n, (i) => { const b = 2.4 + i * 0.55, g = 7 + 11 * lean * (1 - i / n * 0.6); lay(px + 84 - 10 * lean + cos(b) * g, -84 - 16 * lean + sin(b) * g, 13, 8, b + 1.57, C.wood, 0.84 + 0.16 * sin(b + 2), 1, 0.4); }); o.dabs(list); }
}
function dust(o, t) {
	begin(0, top);
	motes.forEach(([a, b, p, s], i) => {
		const e = i % 3, u = (a + o.T * 0.006 * s * (1 + 3 * t)) % 1, x0 = e ? w - 480 + b * 380 : 290 + b * 280, L = u * 760, k = sin(u * PI) * (0.5 + 0.5 * sin(o.T * 0.8 * s + p)) * (0.55 + t * 0.9);
		if (k > 0.1) lay(x0 - L * SUN + 16 * sin(o.T * 0.4 + p), 240 + L * 0.95, (5 + 6 * k) * s, (3 + 2 * k) * s, p + o.T * 0.3, C.sun, dark ? 0.5 + 0.5 * k : 0.1, 0.6);
	});
	o.dabs(list);
}
