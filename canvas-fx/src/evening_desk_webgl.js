/**
 * Title: Evening Desk (WebGL)
 * Description: An oil painting of a desk someone just left. The laptop breathes while the AI thinks, glowing cards rise while it writes, and a glass ship lights up at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED        = 1;    // speed (0-3)
const SCREEN       = 1;    // the screen's light (0-2)
const CARD_EVERY   = 1.1;  // seconds between cards (0.3-10)
const LINE_TIME    = 0.25; // seconds for a word (0.1-5)
const SHIP_TIME    = 7;    // seconds the ship shines (2-60)
const RELIEF       = 1;    // depth of the paint (0-2)
const CANVAS_WEAVE = 1;    // canvas that shows (0-2)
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

// The paints, each from deep to pale
// wall, hide, page, sky, cloth, wood, ember, teal, iron, glass, rind, gold
const NIGHT = [
	'040807 0a1513 11231f 1b322c 36452f 7a5a34 cc8646',
	'040b09 091b15 113025 1e4a37 47703f 989450 e4c478',
	'1a1210 442c1e 80583a b88c5c e2c088 f8e4b8 fffae8',
	'06151d 0b2833 174650 386862 a06e3a e88a3a ffd48c',
	'080605 20120d 46241a 7e4428 b87644 ecb880',
	'070404 180a08 34140e 5e2616 94461f cc7c38 f4bc74',
	'1e0804 541a08 9c3a0c d86c1e f8a446 ffd488 fff6d8',
	'04100f 0a2a2c 124a4c 1f7272 46a4a0 92d6cc e8fcf4',
	'040506 0b0f11 182024 2c383a 54645f 98a49a ece8d4',
	'061514 12383a 2c6a68 7ab0a4 d2e2c8 fff6dc ffffff',
	'240a04 6a1e06 b8420a ec7a1a fcb050 ffe0a0',
	'120a04 4a2c0c 8e5c1c c8963c f0cc78 fff2c4'
];
// By day the last six are the same ones in full light
const NOON = [
	'9fb0a4 b9c6b8 cfd8c8 dfe4d6 ebede0 f4f3e8 fbf9f0',
	'1e4636 34664e 548a6a 80ac86 aac8a2 cedebe eef2da',
	'46545e 8a9296 b6bab8 dcd6c8 f0e9d8 faf5e8 fffdf6',
	'86b4c4 a8cbd2 c8dedc e2ead8 f4eed6 fcf4e2 fffbf0',
	'a8a894 c4c2ac dad6c2 ebe7d6 f6f2e6 fffdf4',
	'3a1810 6c3420 9c5832 c48450 dcaa78 f0cfa4 fdeed2'
].concat(NIGHT.slice(6).map((l) => btoa(atob(l).replace(/[^]/g, (q) => String.fromCharCode(255 * (q.charCodeAt() / 255) ** 0.68)))));

const sign = Math.sign, many = (n, go) => [...Array(n).keys()].map(go);
let wall_, hide_, page_, sky_, cloth_, wood_, ember_, teal_, iron_, glass_, rind_, gold_, W, K, dark, c, f, sx, lx, BACK, list = [], ox = 0, oy = 0;
let EDGE, phone;
const begin = (x, y) => { ox = x; oy = y; list = []; };
const lay = (x, y, l, w, a, go, t, h = 0.8, b = 0) => list.push([ox + x * K, oy + y * K, max(2, l * K), max(1.5, w * K), a, (go.map ? go : tone(go, t)).map((v) => clamp(v, 0, 252)), h, b]);
const line = (x0, y0, x1, y1, w, ...t) => lay((x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.15 + min(14, w * 1.4 + 5), w, atan2(y1 - y0, x1 - x0), ...t);
const seam = (p, q, ...t) => line(...p, ...q, ...t);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t, 0, 1)));
const bell = (x, m, s) => exp(-(((x - m) / s) ** 2));
const slab = (s, fill, a, h = 0.6) => { shape(c, s, fill); shape(f, s, way(a, h)); };
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
const rect = (x0, y0, x1, y1, fill, a = 0, h) => slab([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, a, h);
// A soft curve through points, closed or open
function curve(p, open) {
	const o = [], n = p.length, g = (i) => p[open ? clamp(i, 0, n - 1) : (i + n) % n];
	for (let i = 0; i < n - !!open; i++) many(8, (j) => { const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], t = j / 8; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3))); });
	if (open) o.push(p[n - 1]);
	return o;
}
// Evenly spaced places along a curve: go(x, y, angle)
function along(s, step, go) {
	const p = curve(s, 1); let all = 0, d = 0;
	const L = p.map((q, i) => i ? all += hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0);
	for (let i = 1; i < p.length; i++) for (; d <= L[i]; d += step) { const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); go(lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t), atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])); }
}
// A rod or a wire: dark below, its color, and a long light on top
function rope(p, w, l, t = 0.6) {
	along(p, 13, (x, y, a) => lay(x, y, 30, w, a, l, t * 0.5, 0.6));
	along(p, 17, (x, y, a) => lay(x - w * 0.17, y - w * 0.25, 26, w * 0.4, a, l, t + 0.24 + near(0.1), 1.2));
}
const trim = (s) => { for (const q of [c, f]) { q.save(); q.beginPath(); s.forEach((p) => q.lineTo(...p)); q.clip(); } };
const open = () => { c.restore(); f.restore(); };
// A soft light, wider than high
function glow(x, y, rx, ry, l, list) { c.save(); c.translate(x, y); c.scale(1, ry / rx); puff(0, 0, rx, l, list); c.restore(); }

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
const stops = (g, l, list) => { list.forEach((s, i) => s.map ? g.addColorStop(s[0], ink(l, s[1], s[2])) : g.addColorStop(i / (list.length - 1), ink(l, s))); return g; };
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
c=vec4(clamp(o,0.,1.)*al,al);h=vec4(hi*ha,t*ha,ha*X.z,ha);}`;
/* A sheet laid on the picture, moved by the theme's own move() and colored by its tint() */
const SHEET_V = `#version 300 es
precision highp float;
uniform vec4 R,M,O,Y;out vec2 q;
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=q*R.zw-M.zw;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2((a*p.x-b*p.y)*M.y,b*p.x+a*p.y)*Y.z;gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
void main(){if(q.y*R.w>Y.w)discard;vec2 p=R.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=step(.5,O.w)*c.a;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;}`;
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
float k=K.w*smoothstep(p.x<K.x?N.w:150.,-40.,d);k*=1.-min(1.,h.z)*Y.z;
k=max(k,max(.5*smoothstep(360.,0.,p.x)*smoothstep(700.,100.,p.y),.5*smoothstep(190.,0.,p.y))*min(1.,K.w*1.2));
k=max(k,.85*smoothstep(1215.,1245.,p.y)*step(.42,K.y/Y.x*2.));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { at: [0, 0, 1], T: 0, state: 'idle', think: 0, write: 0, since: 99, Z: new Float32Array(16) };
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
		/*dev*/if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)));/*end*/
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
		put('X', s.px, 1, s.hero || 0, 0);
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
			const a = s.at, z = W < 900 ? 0.5 : 1;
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
				if (c.dabs) { begin(...a || [0, 0]); c.dabs(); for (let i = 0; i < list.length; i += 600) { into(s); dabs(s, list.slice(i, i + 600)); yield; } }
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
		job = build(want, W, W < 900 ? 0.26 : min(1, W / 2350));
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
	o.draw = (name, { x = 0, y = 0, turn = 0, alpha = 1, kind = 3, grow = 1, cut = 1e4 } = {}) => {
		const s = pic.by[name], u = progs.sheet, [a, b] = s.at || [0, 0], [m, n, z] = o.at;
		gl.useProgram(u.p);
		bind(0, s.a); bind(1, s.b);
		gl.uniform4f(u.R, s.x, s.y, s.w, s.h);
		gl.uniform4f(u.M, turn, 1, a - s.x, b - s.y);
		gl.uniform4f(u.O, (a + x) * z + m, (b + y) * z + n, alpha, kind);
		gl.uniform4f(u.Y, o.W, HI, grow * z, cut);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list, hero) => { const [a, b, z] = o.at; screen.hero = hero; dabs(screen, list.map((d) => [d[0] * z + a, d[1] * z + b, d[2] * z, d[3] * z, ...d.slice(4)])); };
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
		const S = h / HI, c = column, half = min(textHalf(), 375) / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, near0 = half - 130 * smooth(800, 300, hi - cx - half), goal = [cx, cx - lo - half < 60 ? cx - lo : near0, hi - cx - half < 60 ? hi - cx : near0];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		
		o.left = lo; o.lo = cx - half; o.hi = cx + half;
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
		gl.uniform4f(u.K, band[0], band[1], band[2], (CALM_CHAT ? TEXT_CALM : 0) * (o.W < 900 ? 0.8 : 1));
		gl.uniform4f(u.U, m.angle + 0.32 * sin(o.T * 0.11) + 0.16 * sin(o.T * 0.047), 1.7 * RELIEF * m.relief, CANVAS_WEAVE, old ? smooth(0, 1, fade) : 0);
		const q = pic.dark ? [0.84, 0.005, 0.4, 0.55] : [0.34, 0.64, 0.4, 0.55];
		gl.uniform4f(u.V, q[0], q[1], q[2], q[3]);
		gl.uniform4f(u.Y, o.W, HI, o.W > 900 && cx + textHalf() / S > o.W - 60 ? 0.6 : 0.9, 0);
		gl.uniform4f(u.N, ...xyz(pic.ground).map((v) => v / 255), 190);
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
				if (pic && !o.reduced) { if (d.state === 'idle' && o.state !== 'idle' && d.ended === 'done') o.since = 0; }
				o.state = d.state;
				break;
		}
	};
}
/* ══════════ end of OIL ══════════ */


/* ── Space ── centimeters: right, up, toward you. Nothing is where the edge of the desk is, in the middle of a group */
const see = (x, y, z) => { const p = 16.5 / (1 - (z * 0.9 + y * 0.44) / 260); return [x * p, (z * 0.44 - y * 0.9) * p]; };
const put = (px, pz, a, py = 0) => (x, y, z) => see(px + x * cos(a) + z * sin(a), y + py, pz - x * sin(a) + z * cos(a));
const DEEP = -see(0, 0, -62)[1];

/* ── The pile and the long sheet ── */
const PILE = put(0, -26, 0.38);
// The sheet leaves the pile and falls (A), and where the desk ends it falls again and rolls up (B)
const LEAN = 0.25, track = (s) => { const o = []; along(pts(s), 2.5, (x, y, a) => o.push([x / 10, y / 10, a])); return o; };
const A = track('-120,104 0,104 90,106 128,101 148,80 156,48 168,20 192,5 230,2 620,2'), B = track('-20,2 0,1 12,-5 17,-20 18,-50 20,-76 28,-104 52,-122 80,-114 92,-88 78,-66 58,-66');
const find = (l, q) => { const i = clamp(floor(q), 0, l.length - 2); return l[i].map((v, k) => lerp(v, l[i + 1][k], clamp(q - i, 0, 1))); };
// A place on the sheet: s along it, u across it
function sheet(s, u) {
	let [d, y, a] = find(A, (s + 12) * 4), z = -26 + cos(LEAN) * d - sin(LEAN) * u, x = sin(LEAN) * d + cos(LEAN) * u, q = (z + 2) * 4;
	if (q > B.length - 1) return null;
	if (q > 0) [z, y, a] = find(B, q);
	return { at: see(x, y, z), a, q };
}
const WIDE = 8.6;
function pile() {
	// The pile: its top, its left and its front side
	const q = (s, ...p) => slab(pts(s).map((v) => PILE(...v)), ...p);
	q('-12.5,10,-14 12.5,10,-14 12.5,10,14 -12.5,10,14', fade(-200, -420, 220, -240, page_, dark ? [0.95, 0.8, 0.5] : [0.72, 0.94]), 0.3, 0.5);
	q('-12.5,0,-14 -12.5,10,-14 -12.5,10,14 -12.5,0,14', fade(0, -350, 0, -120, page_, dark ? [0.62, 0.36] : [0.4, 0.26]), 1.2);
	q('-12.5,0,14 -12.5,10,14 12.5,10,14 12.5,0,14', fade(-200, 0, 200, 0, page_, dark ? [0.36, 0.14] : [0.5, 0.62]), -0.15);
}
function* papers() {
	for (let s = -12; s < 62; s += 0.4) {
		for (let u = -WIDE; u < WIDE - 0.1; u += WIDE / 9) {
			const a = sheet(s, u), b = sheet(s, u + WIDE / 9), e = sheet(s + 0.8, u + WIDE / 9), d = sheet(s + 0.8, u);
			if (!a || !b || !e || !d) continue;
			const n = sin(a.a), m = cos(a.a), l = max(0, (n * (dark ? 0.5 : 0.28) + m * 0.9) * sign(m * 0.44 - n * 0.9)), far = a.q > 0, v = u / WIDE;
			// Lit from above, or the light shines through
			let go = mix(tone(page_, (dark ? 0.26 : 0.5) + (dark ? 0.72 : 0.5) * l), mix(tone(ember_, dark ? 0.52 + 0.34 * smooth(64, 92, a.q) - 0.13 * far * smooth(10, 50, a.q) + 0.1 * sin(u * 0.9 + s * 0.25) : 0.72 + 0.16 * smooth(60, 90, a.q)), tone(page_, 0.4), dark ? 0.16 : 0.45), smooth(0.34, 0, l)), cool = smooth(0.1, 1, v) * (far ? 0.62 : 0.3) * (1 - l * 0.7);
			go = mix(mix(go, tone(teal_, dark ? 0.5 : 0.8), dark ? cool : cool * 0.3), tone(wood_, 0.16), 0.7 * bell(a.q, 58, 6));
			slab([a.at, b.at, e.at, d.at], css(go), atan2(d.at[1] - a.at[1], d.at[0] - a.at[0]), 0.3 + (dark ? 0.6 : 0.3) * l);
		}
		if (round(s * 10) % 40 == 0) yield;
	}
}
const WORDS = [];
function edges() {
	// The edges of the pages in the pile
	many(44, (i) => {
		const y = i / 4.4, j = near(0.5), k = near(0.5);
		many(3, (n) => { const L = (x, z, u, v, t) => seam(PILE(x + j, y, z + k), PILE(u + j, y + near(0.1), v + k), 3.6, page_, t + near(0.16), 0.8); L(n * 8.3 - 12.5, 14, n * 8.3 - 4.2, 14, dark ? 0.48 - n * 0.11 : 0.56 + n * 0.1); L(-12.5, 14 - n * 9.3, -12.5, 4.7 - n * 9.3, dark ? 0.62 : 0.42); });
	});
	// Light along the edges of the top page and the long sheet
	seam(PILE(-12.6, 10, -14), PILE(-12.6, 10, 14), 5, page_, 1, 1.3); seam(PILE(-12.5, 10, 14), PILE(0, 10, 14), 5, page_, 0.95, 1.3);
}
function leaves() {
	for (const e of [-1, 1]) for (let s = -11; s < 62; s += 1.2) {
		const a = sheet(s, e * WIDE), b = sheet(s + 1.2, e * WIDE);
		if (a && b && (e < 0 || a.q < 42 || a.q > 62)) seam(a.at, b.at, e < 0 ? 4.4 : 3.4, e > 0 && dark && a.q > 0 ? teal_ : page_, e < 0 ? 0.97 : dark ? a.q > 0 ? 0.74 : 0.86 : 0.55, 1.2);
	}
	many(24, (i) => { const u = lerp(-WIDE, WIDE, i / 24);  let p, n; for (let s = 40; s < 62; s += 0.1) { const a = sheet(s, u), b = sheet(s, u + WIDE / 12); if (a) p = a.at; if (b) n = b.at; } seam(p, n, 4.6, page_, 1, 1.3); });
	// Where the words will stand
	WORDS.length = 0; seed = 31;
	for (let s = 3.4; s < 46; s += 1.5) for (let u = -WIDE + 1.6; u < WIDE - 2;) {
		const l = 0.9 + rnd() * 2.2, a = sheet(s, u), b = sheet(s, min(WIDE - 1.4, u + l));
		if (!a || !b || a.q > 48) break;
		WORDS.push([...a.at, ...b.at]); u += l + 0.6; if (rnd() < 0.07) break;
	}
}

/* ── The lamp ── turned wood and a shade of parchment */
const LAMP_AT = see(-14, 0, -45);
const spot = (x, y, n, go, a, h) => { c.fillStyle = css(go); c.fillRect(x, y, n, n); f.fillStyle = way(a, h); f.fillRect(x, y, n, n); };
function lathe(y0, y1, r, go, h, dip = 0.4) {
	const o = []; for (let y = y0; y <= y1; y += 2) { o.unshift([-r(y), y]); o.push([r(y), y]); }
	many(15, (i) => { const a = (i + 1) / 16 * PI; o.push([r(y1) * cos(a), y1 + r(y1) * dip * sin(a)]); });
	trim(o);
	for (let y = y0 - r(y0) * dip; y < y1 + 1; y += 3) { const g = r(clamp(y, y0, y1)) + 3; for (let x = -g; x < g; x += 3) { const u = clamp(x / (g - 3), -1, 1), v = y + dip * g * sqrt(1 - u * u); spot(x, v, 5, go(u, y), -u * dip, h); } }
	open();
}
const TURNED = pts('-360,15 -330,17 -318,30 -306,30 -296,16 -270,20 -236,44 -196,54 -160,44 -138,22 -128,36 -114,36 -106,20 -76,26 -48,46 -34,66 -16,76 0,76');
const girth = (y) => { let i = 1; while (i < TURNED.length - 1 && TURNED[i][0] < y) i++; const [a, b] = [TURNED[i - 1], TURNED[i]]; return lerp(a[1], b[1], smooth(a[0], b[0], y)); };
const SHADE = [-560, -330], cone = (y) => lerp(98, 164, (y - SHADE[0]) / 230);
function* lamp() {
	lathe(-360, 0, girth, (u, y) => { const r = (girth(y + 5) - girth(y - 5)) / 10, t = dark ? 0.12 + (0.34 - 0.3 * r) * bell(u, -0.1, 0.6): 0.16 + 0.42 * bell(u, 0.45, 0.5); return tone(wood_, t * (dark ? smooth(40, -420, y) * 0.5 + 0.6 : 1.1)); }, 0.7);
	yield;
	lathe(...SHADE, cone, (u, y) => {
		const v = (y - SHADE[0]) / 230;
		return dark ? tone(ember_, 0.44 + 0.42 * bell(u, 0, 0.55) * (0.45 + 0.75 * v)) : mix(tone(ember_, 0.82 + 0.1 * u), tone(page_, 0.78 + 0.2 * u), 0.45);
	}, 0.7);
	// You look in from above
	blob(c, 0, SHADE[0], 98, 39, 0, ink(ember_, dark ? 0.96 : 0.78)); blob(c, 0, SHADE[0] + 7, 84, 28, 0, dark ? '#fff4d8' : '#a89a88'); blob(f, 0, SHADE[0], 98, 39, 0, way(0, 0));
}
function lamps() {
	const arc = (y, r, w, l, t, a = 0, b = PI, h = 1.1) => many(round(r / 4) + 6, (i) => { const n = round(r / 4) + 6, q = lerp(a, b, i / (n - 1)); lay(cos(q) * r, y + sin(q) * r * 0.4, r * (b - a) / n * 1.5 + 4, w, atan2(cos(q) * 0.4, -sin(q)), l, t(cos(q)), h, 0.1); });
	// Strokes down the shade, its two hems
	many(150, () => { const u = near(1), v = rnd(), y = lerp(...SHADE, 0.05 + v * 0.85), r = cone(y), a = atan2(230, u * 66); lay(u * r * 0.97, y + sqrt(1 - u * u) * r * 0.4, 50 + rnd() * 40, 5 + rnd() * 5, a, ember_, dark ? 0.5 + 0.4 * bell(u, 0, 0.55) * (0.5 + 0.7 * v) + near(0.07) : 0.8 + 0.12 * u + near(0.07), 0.9); });
	arc(SHADE[1], 165, 9, ember_, () => 0.4); arc(SHADE[1] - 9, 163, 4, ember_, (u) => dark ? 0.98 - abs(u) * 0.2 : 0.95, 0, PI, 1.3);
	arc(SHADE[0], 98, 7, ember_, () => 0.43, 0, TAU); arc(SHADE[0] - 3, 97, 4, ember_, (u) => 0.98, PI * 0.9, TAU * 1.02, 1.3);
	// Light on the turned wood
	for (const [y, r] of pts('-121,37 -12,78 -32,66')) arc(y, r - 2, 4, wood_, (u) => dark ? 0.94 - abs(u) * 0.5 : 0.7 + u * 0.3);
	const m = dark ? -14 : 18; lay(m, -214, 62, 17, 1.6, wood_, 0.84, 0.9, 0.2); lay(m, -62, 34, 8, 1.1, wood_, 0.9, 1.2);
}

/* ── The glass ship ── measured from the middle of its keel */
const SHIP = see(1.4, 10.5, -27);
const SAILS = ['-64,-96 -58,-150 -30,-158 -8,-152 -2,-98 -30,-88', '-52,-164 -46,-204 -28,-210 -12,-206 -8,-162 -30,-156', '8,-98 12,-166 42,-176 68,-166 74,-98 42,-88', '18,-180 22,-222 42,-230 60,-222 64,-178 42,-170', '82,-92 86,-180 106,-148 138,-84', '-108,-92 -104,-132 -72,-146 -74,-92'].map(pts);
const HULL = pts('-122,-82 -96,-76 -40,-68 30,-68 96,-78 150,-98 134,-66 112,-32 78,-10 -70,-10 -98,-30');
// Glass: what lies behind stands on its head, the dark desk above, the wall below, and the lamp on the far side. Thick at its edge
function glassy(s, sharp) {
	const p = sharp ? s : curve(s), y0 = min(...p.map((q) => q[1])), y1 = max(...p.map((q) => q[1]));
	trim(p);
	for (let y = y0; y < y1; y += 2) {
		const x = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] > y != b[1] > y) x.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); });
		const l = min(...x), r = max(...x), w = (y - y0) / (y1 - y0) * 2 - 1;
		for (let m = l; m < r; m += 2) {
			const u = (m - l) / (r - l) * 2 - 1, R = (u ** 4 + w ** 4) ** 0.25, hot = bell(u, dark ? 0.42 : -0.4, 0.34) * bell(w, 0.42, 0.42), lit = 0.5 - u * 0.35 - w * 0.25;
			let go = mix(tone(glass_, (dark ? 0.08 : 0.42) + 0.23 * smooth(-0.16, 0, w - 0.3 * u * u)), tone(ember_, 0.5 + 0.5 * hot), hot);
			go = mix(go, tone(glass_, dark ? 0.03 : 0.24), 0.85 * bell(R, 0.83, 0.07));
			go = mix(go, mix(tone(teal_, 0.7), tone(page_, 0.92), dark ? lit * 1.5 : 1), bell(R, 0.97, 0.06) * (0.35 + 0.5 * lit));
			spot(m, y, 3, go, 1.57 + u * 0.5, 0.3);
		}
	}
	open();
}
function ship() {
	// A stand of glass, masts, sails, hull
	glassy(pts('-60,-14 60,-14 74,4 -74,4'), 1);
	for (const s of SAILS) glassy(s);
	glassy(HULL, 1);
}
function ships() {
	// Rims only where the light strikes them
	for (const [s, w] of [...SAILS.map((q) => [curve(q), 2]), [[...HULL, HULL[0]], 3]]) for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], t = cos(atan2(b[1] - a[1], b[0] - a[0]) - PI / 2 - (dark ? 3.9 : 5.5)); if (t > 0.2 || w > 2) line(...a, ...b, w * (0.7 + t * 0.6), glass_, dark || t > 0 ? 0.7 + 0.3 * t : 0.2, 1.1); }
	for (const q of pts('-92,-32,50,-24 50,-24,112,-40 42,-248,140,-90 -30,-226,-114,-90 150,-98,176,-116 -30,-234,-30,-206 42,-256,42,-226')) line(...q, q[1] > -50 ? 5 : 2, q[1] > -50 ? ember_ : glass_, 0.8);
	for (const [x, y] of pts('-30,-232 42,-254')) lay(x + 11, y, 24, 7, 0.2, ember_, 0.7, 1, 0.5);
	// Few sharp lights
	for (const [x, y, l, a] of pts('-50,-138,24,1.5 24,-152,30,1.5 32,-208,18,1.5 104,-128,22,1 -84,-62,40,0')) lay(x, y, l, 6, a, glass_, 1, 1.5, 0.3);
}

/* ── Left on the desk ── glasses in front of the pile, a pen beside the sheet */
const SPECS = put(-15, -5.4, 0.22), loop = (e) => many(21, (i) => SPECS(e * 3.1 + cos(i * TAU / 20) * 2.5, 2.5 + sin(i * TAU / 20) * 2.4, 0));
function smalls() {
	for (const q of ['-5.5,3.5,0 -6,3,-6 -6,0,-13', '5.5,3.5,0 6,3,-6 6,0,-13', '-0.5,3,0 0,3.5,0 0.5,3,0']) rope(pts(q).map((v) => SPECS(...v)), 7, gold_, 0.53);
	for (const e of [-1, 1]) { rope(loop(e), 7, gold_); lay(...SPECS(e * 3.1 - 1, 3.6, 0), 30, 7, -0.8, glass_, 0.9, -0.6); }
}

/* ── The laptop ── */
const LAP = put(0, -31, -0.42), lid = (u, v) => LAP(u, 1.5 + v * 0.95, -12 - v * 0.31), face = (g, x0, y0, x1, y1) => [g(x0, y0), g(x1, y0), g(x1, y1), g(x0, y1)], flat = (x, z) => LAP(x, 1.6, z);
const KEYS = [];
many(5, (j) => many(13, (i) => { const x = -14.9 + i * 2.3, z = -8.4 + j * 2.15; if (j < 4 || i < 3 || i > 8) KEYS.push([x, z, 1.95]); else if (i == 3) KEYS.push([x, z, 13.4]); }));
function* laptop() {
	// The lid, seen from in front and a little from the side
	for (const i of [9, 0]) slab(face(lid, -17.3, -0.3, 17.3, 23.4).map(([x, y]) => [x + i, y - i / 9]), ink(iron_, 0.05 + i / 20), 1.5);
	const q = face(lid, -16.3, 1.4, 16.3, 22.3), top = face(flat, -17, -12, 17, 12);
	slab(q, ink(teal_, 0.6), -0.5, 0.7); trim(q);
	many(60, () => puff(...lid(near(17), 12 + near(11)), 20 + rnd() * 50, teal_, [[0, 0.62 + near(0.2), 0.5], [1, 0.6, 0]]));
	puff(...lid(1, 13), 170, teal_, [[0, 0.86, 0.8], [0.5, 0.74, 0.4], [1, 0.6, 0]]);
	// The room is mirrored in it
	if (dark) puff(...lid(-17, 3), 130, ember_, [[0, 0.6, 0.7], [1, 0.4, 0]]); else slab(face(lid, 4, 0, 13, 24).map(([x, y], i) => [x + (i > 1) * 50, y]), ink(teal_, 0.95, 0.35), 1);
	open();
	// Hinge, front, side, top
	slab(face((x, y) => LAP(x, y, 12), -17, 0.2, 17, 1.6), fade(-320, 0, 180, 0, iron_, dark ? [0.62, 0.2] : [0.5, 0.62]), 0.3, 0.8);
	slab(face((z, y) => LAP(17, y, z), -12, 0.2, 12, 1.6), ink(iron_, dark ? 0.12 : 0.74), -0.8, 0.6);
	slab(top, dark ? ink(teal_, 0.34) : ink(iron_, 0.8), 0.3, 0.8);
	trim(top); puff(...lid(-2, 0), 260, teal_, [[0, 0.84, 0.7], [0.5, 0.6, 0.3], [1, 0.4, 0]]); if (dark) puff(...flat(-17, 8), 120, ember_, [[0, 0.5, 0.5], [1, 0.3, 0]]); open();
	slab(face(flat, -15.9, -9.8, 15.9, 1.4), ink(iron_, 0.06), 0.3, 0.3);
	for (const [x, z, w] of KEYS) { const t = smooth(4, -14, z); slab(face(flat, x - 0.95, z - 0.9, x - 0.95 + w, z + 0.95), dark ? ink(teal_, 0.16 + 0.34 * t) : ink(iron_, 0.28 + 0.1 * t), 0.3, 0.7); }
	slab(face(flat, -5.4, 3.2, 5.4, 10.6), dark ? ink(teal_, 0.44) : ink(iron_, 0.92), 0.3, 0.6);
}
function lap2() {
	const E = (g, x0, y0, x1, y1, w, l, t, h = 1.2) => { const n = ceil(hypot(x1 - x0, y1 - y0) / 4); many(n, (i) => seam(g(lerp(x0, x1, i / n), lerp(y0, y1, i / n)), g(lerp(x0, x1, (i + 1) / n), lerp(y0, y1, (i + 1) / n)), w, l, t + near(0.13), h, near(0.4))); };
	// Edges of the lid: the lamp's light on the left, the window's on top
	E(lid, -17.3, 0, -17.3, 23.4, 4.4, dark ? ember_ : iron_, 0.68); E(lid, -17.3, 23.5, 17.3, 23.5, 4, iron_, dark ? 0.76 : 1);
	// Painted strokes on the screen: no letters
	seed = 12;
	many(8, (j) => { const v = 19.6 - j * 2.2; let u = -13 + (j % 3) * 1.4; const e = 13 - rnd() * 11; while (u < e) { const l = 1.4 + rnd() * 4, y = v + near(0.2), q = j % 4 == 1; E(lid, u, y, u + l, y, 5 + rnd() * 6, q ? ember_ : teal_, q ? 0.76 : rnd() < 0.6 ? 0.94 : dark ? 0.8 : 0.36, 1); u += l + 1; } });
	// Keys: light on their far edge. Base: light on its rims
	for (const [x, z, w] of KEYS) { const t = smooth(4, -14, z); seam(flat(x - 0.9, z - 0.85), flat(x - 1 + w, z - 0.85), 3, dark ? teal_ : iron_, dark ? 0.44 + 0.4 * t + near(0.08) : 0.66 + near(0.1), 1); }
	E(flat, -17, 12, 17, 12, 5, dark ? teal_ : iron_, 0.9); E(flat, -17, -12, -17, 12, 4.4, dark ? ember_ : iron_, dark ? 0.7 : 0.95);
}

/* ── A mandarin somebody began to peel ── */
const PEEL = (d) => many(61, (i) => { const a = i / 60 * TAU, r = 66 + (44 + 14 * sin(a * 2)) * abs(sin(a * 2.5 + 0.5)) ** 0.6; return [cos(a) * r, 30 + d + sin(a) * r * 0.44]; });
function fruit() {
	slab(PEEL(8), ink(rind_, 0.46), 0.1, 0.7); slab(PEEL(0), fade(-110, 0, 120, 0, page_, dark ? [0.9, 0.5, 0.66] : [0.7, 0.8, 1]), 0.2, 0.8);
	blob(c, 0, 0, 56, 52, 0, ink(rind_, 0.46)); blob(c, dark ? -9 : 9, -8, 44, 40, 0, ink(rind_, 0.62)); blob(f, 0, 0, 56, 52, 0, around(f, 0, -30, PI / 2, 0.8));
}
function fruits() {
	// Pieces of the ball meet at the top, with white threads
	for (const [k, l, t] of [[0, rind_, 0.2], [4, page_, 0.84]]) many(7, (i) => { const a = i * 0.58 - 0.18; along([[0, -30], [cos(a) * 36, sin(a) * 26 - 30], [cos(a) * 53, sin(a) * 42 - 4]], 13, (u, v, b) => lay(u + k, v, 16, 3, b, l, t, 0.8)); });
	many(50, () => { const a = rnd() * TAU, r = rnd() * 46; lay(cos(a) * r, sin(a) * r * 0.9, 14, 4, a, rind_, (dark ? 0.66 : 0.76) + 0.006 * r * cos(a + (dark ? 2.3 : 0.8)) + near(0.1), 0.9, 0.2); });
	lay(0, -31, 14, 9, 0, page_, 0.9, 1.1); lay(dark ? -24 : 24, -24, 20, 9, 0, rind_, 1, 1.4);
}

/* ── What rises from the screen ── */
// Where each one floats, across and down between the text and the edge: x, y, turn, when it comes, size
const CARDS = [[0.27, 148, -0.14, 0, 1.06], [0.76, 164, 0.16, 2, 0.98], [0.77, 345, -0.09, 3, 0.94]];
const card = (i) => ({
	paint(a, b) {
		c = a; f = b; const l = [page_, ember_, teal_][i], x = 104, y = 70;
		rect(-x, -y, x, y, fade(-x, -y, x, y, l, i ? [0.74, dark ? 0.6 : 0.5] : [1, 0.84]), 0.15 * i, 0.9);
		if (!i) { // A small landscape
			trim(pts('-90,-56 90,-56 90,56 -90,56')); rect(-90, -56, 90, 56, fade(0, -56, 0, 30, ember_, [0.56, 0.9]), 0, 0.9); blob(c, 34, -12, 22, 22, 0, ink(ember_, 1));
			shape(c, curve(pts('-120,80 -90,2 -46,-22 0,12 40,34 120,80')), ink(teal_, 0.5)); shape(c, curve(pts('-60,90 -10,38 50,8 100,20 130,90')), ink(teal_, 0.3)); open();
		}
	}, passes: [[30, 9, 4, 0.9, 0.12, 0.08], [16, 5, 4, 1, 0.14, 0.1]]
});
function marks(i) {
	const l = i ? page_ : ember_, e = (...p) => line(...p, 5, l, i ? 1 : 0.94, 1.3);
	for (const k of [-1, 1]) e(-104, k * 70, 104, k * 70), e(k * 104, -70, k * 104, 70);
	if (i == 1) { many(4, (j) => { let x = -82; while (x < 74 - j * 22) { const n = 14 + rnd() * 26; line(x, -39 + j * 26, x + n, -39 + j * 26, 11, page_, 1, 1.2); x += n + 11; } }); }
	if (i == 2) { many(40, (j) => { const a = j / 40 * TAU - 1.5; lay(-40 + cos(a) * 32, sin(a) * 32, 16, 19, a + 1.57, j < 25 ? page_ : ember_, j < 25 ? 1 : 0.62, 1, 0.2); }); many(3, (j) => { line(22, -30 + j * 30, 80 - j * 14, -30 + j * 30, 8, page_, 1, 1.2); }); }
}
const TALL = [80, 124, 104, 176, 246];
const bar = (i) => () => { const l = i == 2 ? teal_ : ember_, t = (dark ? 0.66 : 0.5) + i * 0.05, h = TALL[i]; rect(0, 9, 34, h, fade(0, 0, 0, h, l, [t + 0.2, t - 0.06]), 1.57, 0.9); slab([[34, 9], [44, 0], [44, h], [34, h]], ink(l, t - 0.3), 1.57, 0.5); slab([[0, 9], [10, 0], [44, 0], [34, 9]], ink(page_, 1), 0, 1); };
// Strokes of light that run outward
const halo = (l) => () => { many(300, () => { const a = rnd() * TAU, r = 30 + 200 * rnd() ** 1.1; lay(cos(a) * r, sin(a) * r * 0.8, 80 + rnd() * 60, 26 + rnd() * 14, a, l, dark ? 0.62 - r * 0.0014 : 0.62, (dark ? -0.2 : -0.24) * (1 - r / 250), near(0.2)); }); };

/* ── The room ── */
function* room() {
	const X = (300 + 190 * smooth(2560, 2311, W)) * K, Y = EDGE + (LAMP_AT[1] - 430) * K;
	rect(0, 0, W, HI, fade(0, 0, W, 0, wall_, dark ? [0.36, 0.26, 0.3] : [0.3, 0.62, 0.6]));
	f.fillStyle = around(f, X, Y, 0.2, 0.4); f.fillRect(0, 0, W, HI);
	many(150, () => puff(rnd() * W, rnd() * BACK, 50 + rnd() * 150, wall_, [[0, (dark ? 0.3 : 0.6) + near(0.26), 0.24], [1, 0.3, 0]]));
	yield;
	if (dark) puff(X, Y, 760 * K, wall_, [[0, 1, 1], [0.5, 0.66, 0.5], [1, 0.4, 0]]);
	else puff(X + 60 * K, 300, 620 * K, wall_, [[0, 1, 0.6], [1, 0.7, 0]]);
}
// Evening behind the window
function pane() {
	const x0 = sx - 350 * K, y1 = BACK - 84 * K, h = (v) => y1 - v * K, wood = (a, b, p, q, t, w) => rect(a, b, p, q, ink(wood_, t), w, 0.8);
	rect(x0, -20, W + 20, y1, fade(0, 0, 0, y1, sky_, dark ? [[0, 0.02], [0.3, 0.26], [0.52, 0.5], [0.66, 0.8], [0.78, 1]] : [0.1, 0.36, 0.86]), 0.05, 0.6);
	// Long clouds
	many(26, (i) => { const u = rnd(), y = h(230 + 360 * u); blob(c, x0 + (230 + rnd() * 600) * K, y, (90 + rnd() * 150) * K, (7 + rnd() * 12) * K, -0.05, ink(sky_, dark ? 0.95 - 0.8 * u : 0.95, dark ? 0.3 : 0.6)); });
	// Hills, one behind the other, with trees
	many(2, (j) => { const s = [[x0, y1]]; for (let x = x0; x < W + 20; x += 7) { const u = (x - x0) / K; s.push([x, h(190 - j * 62 + 36 * sin(u / 170 + j * 2.1) + 9 * noise(u / 30, j))]); } s.push([W + 20, y1]); slab(s, dark ? ink(sky_, 0.34 - j * 0.14) : ink(hide_, 0.72 - j * 0.18), -0.1, 0.6); });
	// Crowns: heaps of heaps, each with a lit and a shaded side
	for (const [x, y, r] of pts('75,52,62 205,70,60 120,120,84 166,92,70 300,196,70 380,180,52 455,214,80 530,180,60 620,200,90')) many(90, (i) => { const a = rnd() * TAU, e = i > 29, d = sqrt(rnd()) * (e ? 1 : 0.8), u = cos(a) * d, v = sin(a) * d, X = x0 + (x + u * r) * K, Y = h(y - v * r * 0.7), q = r * (e ? 0.1 + rnd() * 0.14 : 0.42) * K, t = (dark ? 0.27 : 0.38) - u * 0.13 + (e ? (dark ? 0.36 : 0.2) * max(-0.3, -v - u * 0.3) : -0.1) + near(0.07); blob(f, X, Y, q, q, 0, around(f, X, Y, 0, 0.9)); puff(X - q * 0.1, Y, q, hide_, [[0, t + 0.06, 1], [0.6, t, 0.9], [1, t - 0.12, 0]]); });
	// Bars, frame and sill
	const t = dark ? 0.3 : 0.94;
	for (const x of [372, 0]) wood(x0 + x * K, -20, x0 + (x + 24) * K, y1, t, 1.57);
	wood(x0, h(330), W + 20, h(312), t, 0);
	wood(x0 - 30 * K, h(26), W + 20, h(0), dark ? 0.26 : 0.9, 0); wood(x0 - 44 * K, h(4), W + 20, h(-26), dark ? 0.5 : 1, 0);
}
function* desk() {
	const at = (x, y) => dark ? 0.16 + 0.5 * bell(x, lx - 60 * K, 520 * K) : 0.54 + 0.12 * bell(x, sx, 700 * K) + 0.3 * bell(x, (lx + sx) / 2, 560 * K), row = (k, b = 0) => many(10, (i) => at(i / 9 * W) * k + b), go = (y0, y1, l, k, b, a = 0.01, h = 0.8) => rect(0, y0, W, y1, fade(0, 0, W, 0, l, row(k, b)), a, h), g = (v) => EDGE - DEEP * K + v * K;
	go(BACK, EDGE, wood_, 1);
	// Green leather, held by a line of gold
	go(g(30), EDGE - 46 * K, hide_, 1.06);
	if (dark) glow(lx - 90 * K, g(150), 620 * K, 190 * K, hide_, [[0, 1, 0.6], [0.4, 0.8, 0.4], [1, 0.5, 0]]);
	else for (const u of [-250, 190]) { const p = (x, y) => [sx + (x - y * 0.9) * K, g(30 + y)]; slab([p(u, 0), p(u + 360, 0), p(u + 300, 300), p(u - 60, 300)], ink(hide_, 1, 0.6), 0.1, 0.9); }
	yield;
	go(g(42), g(46), gold_, 0.9, 0.06); go(EDGE - 64 * K, EDGE - 58 * K, gold_, 1, 0.1);
	go(EDGE - 12, EDGE + 5, wood_, 1.5, 0.02, 0, 1); go(EDGE + 5, EDGE + 32, wood_, 0.9); go(EDGE + 32, EDGE + 42, wood_, 0.1, 0, 0, 0.3);
	// Its front, with two drawers
	go(EDGE + 42, HI, wood_, dark ? 0.46 : 0.74, 0, 0, 0.5);
	for (let y = EDGE + 65; y < HI; y += 300) for (const x of phone ? [26] : [lx - 380 * K, sx - 330 * K]) { const e = x + (phone ? 548 : 683 * K); rect(x - 7, y, e + 7, y + 280, ink(wood_, dark ? 0.03 : 0.3)); rect(x, y + 8, e, y + 272, fade(0, 0, W, 0, wood_, row(dark ? 0.66 : 0.88)), 0, 0.8); }
}
// The curtain is tied back: wide above, narrow at its band, and it opens again below
const TIE = -560, girdle = (y) => 46 + (y < TIE ? 200 * smooth(0, 420, TIE - y) ** 1.3 : 80 * smooth(0, 160, y - TIE));
function* cloth() {
	for (let y = -EDGE / K - 20; y < -DEEP + 2; y += 12) {
		const w = girdle(y), e = girdle(y + 12), b = y < TIE ? 0.08 : -0.03;
		for (let i = 0; i < 46; i++) { const u = i / 46, l = 0.5 + 0.5 * sin(u * 34 + 2.4 * sin(u * 7) + y / 420), t = (dark ? 0.06 + 0.78 * l * (1 - 0.62 * u) : 0.2 + 0.76 * l) - 0.3 * bell(y, TIE + 12, 26); shape(c, [[u * w, y], [u * w + w / 46 + 1, y], [u * e + e / 46 + 1, y + 13], [u * e, y + 13]], ink(cloth_, t)); f.fillStyle = way(1.57 - u * b * (e - w), 0.2 + 0.8 * l); f.fillRect(u * w, y, w / 46 + 1, 13); }
		yield;
	}
}
const band = () => many(10, (i) => lay(i * 6 - 4, TIE + 4 + 12 * sin(i / 3), 24, 15, 1.5, gold_, 0.66 - i * 0.03, 1.1));

const START = 34;
let clock = 0, words = START, kept = 0, up = [0, 0, 0, 0], keyed = 0;
oil({
	picture(d, w, k) {
		[wall_, hide_, page_, sky_, cloth_, wood_, ember_, teal_, iron_, glass_, rind_, gold_] = d ? NIGHT : NOON; W = w; K = k; dark = d; EDGE = W < 900 ? 230 : 1040; BACK = EDGE - DEEP * k;
		sx = W - 350 * K; lx = 500 * K;
		phone = W < 900; const fine = [[22, 7, 3, 0.5, 0.12, 0.08], [13, 4.4, 4, 0.9, 0.16, 0.11], [9, 3, 2, 1, 0.16, 0.08, { fine: 1 }]], clear = [[16, 5, 4, 0.3, 0.1, 0.05], [9, 3, 4, 0.6, 0.1, 0.06]], art = (go, passes = fine) => ({ paint(a, b) { c = a; f = b; return go(); }, passes }), S = (name, at, x, y, w, h, coats, sprite) => ({ name, sprite, at, x, y, w, h, coats }), L = [lx, EDGE], R = [sx, EDGE], P = [lx + SHIP[0] * k, EDGE + SHIP[1] * k], M = [lx + LAMP_AT[0] * k, EDGE + LAMP_AT[1] * k], O = [0, 0];
		return {
			ground: d ? '33241a' : 'c2c4ac',
			light: { angle: d ? 0.6 : 2.45, relief: d ? 1 : 0.6, bare: d ? 0.7 : 0.35 },
			sheets: [
				{ name: 'a', solid: true, coats: [art(room, [[140, 40, 3, 0.3, 0.3, 0.1], [80, 20, 2.6, 0.5, 0.35, 0.11], [44, 9, 1.8, 0.6, 0.4, 0.13]]), art(pane, [[60, 14, 3, 0.4, 0.12, 0.1], [30, 7, 4, 0.8, 0.14, 0.13], [16, 4.5, 2, 1, 0.14, 0.1, { fine: 1 }]]), art(desk, [[90, 12, 4, 0.4, 0.04, 0.1], [46, 6, 4, 0.8, 0.07, 0.14]])] },
				S('b', [sx - 440 * k, EDGE], -20, -EDGE / k - 10, 290, EDGE / k - DEEP + 10, [art(cloth, [[50, 8, 4, 0.5, 0.06, 0.08], [30, 4.4, 4, 0.9, 0.08, 0.12]]), { dabs: band }], true),
				S('d', M, -190, -620, 380, 700, [art(lamp), { dabs: lamps }]),
				S('e', L, -400, -470, 780, 760, [{ dabs: smalls }, art(pile), { dabs: edges }, art(papers), { dabs: leaves }]),
				S('g', P, -150, -275, 350, 320, [art(ship, clear), { dabs: ships }], true),
				S('i', R, -600, -710, 980, 720, [art(laptop, [[36, 11, 3, 0.8, 0.3, 0.16], ...clear]), { dabs: lap2 }]),
				S('j', [sx + 228 * k, EDGE - 92 * k], -130, -70, 270, 170, [art(fruit), { dabs: fruits }]),
				...TALL.map((h, i) => S('b' + i, O, 0, 0, 46, h, [art(bar(i), card(0).passes)], true)),
				...many(3, (i) => S('c' + i, O, -125, -90, 250, 180, [card(i), { dabs: () => marks(i) }], true)),
				S('o', O, -300, -260, 600, 520, [{ dabs: halo(ember_) }], true),
				S('q', O, -300, -260, 600, 520, [{ dabs: halo(teal_) }], true)
			]
		};
	},
	// Kind -1 is the curtain. Everything from 1 on stays bright beside the text
	move: 'if(k==-1.){float y=max(p.y,0.)/700.;return vec2(y*y*(6.*sin(T*.5+p.x*.01)+3.*sin(T*.83)),0)*Z[3].y;}return vec2(0);',
	// Light: where, how far, how much. Z[0] the lamp, Z[1] the screen, Z[2] the ship. Kind 5 shines by itself
	tint: `if(abs(k)>4.)return c*(1.+Z[3].z)+(abs(k)-5.)*vec3(.34,.2,.02);vec2 a=(p-Z[0].xy)/Z[0].z,b=(p-Z[1].xy)/Z[1].z,s=(p-Z[2].xy)/Z[2].z;float B=Z[1].w*exp(-dot(b,b))*(k==1.?.45:1.),C=Z[2].w*exp(-dot(s,s))+Z[0].w*exp(-dot(a,a));
// Under the things on the desk it's dark. Measured from the lamp and from the screen
if(k==0.){vec2 n=(p-Z[1].xy)/Z[3].w;float g=max(smoothstep(1.,.3,length((a*620.-vec2(210,560))/vec2(390,140))),max(smoothstep(1.,.3,length((n-vec2(-50,280))/vec2(400,140))),smoothstep(1.,.3,length((n-vec2(120,410))/vec2(190,50)))));c*=1.-g*(Z[3].x>.5?.8:.34);c+=vec3(.36,.15,.03)*exp(-5.*dot(a,a))*Z[3].x;}
return Z[3].x>.5?c+c*vec3(1.3,.9,.45)*C*(1.-c*.6)+(c*vec3(.1,1.1,1.1)+vec3(0,.07,.075))*B*(1.-c*.8):mix(mix(c,c*vec3(.42,.95,.95)+vec3(0,.05,.05),min(.85,B)),c*vec3(1.04,.8,.5)+.03,min(.8,C));`,
	frame(o) {
		// Both groups fit beside the text: smaller in a narrow window, and out from under the sidebar
		const gap = (o.lo - o.left) / K, fit = (v) => phone ? 1 : clamp(v, 0.6, 1), zl = fit(gap / 650), zr = fit((W - o.hi) / K / 505), Lx = phone ? 88 : o.left + (395 * zl + (gap - 600 * zl) / 3) * K, Rx = W - 350 * zr * K,
			left = [Lx - lx * zl, EDGE * (1 - zl), zl], right = [Rx - sx * zr, EDGE * (1 - zr), zr], lampz = phone ? 0.64 : zl, lampx = phone ? 40 : Lx + LAMP_AT[0] * K * zl, all = [0, 0, 1];
		const T = o.T, t = o.think, w = o.write, end = smooth(0, 0.7, o.since) * smooth(SHIP_TIME + 1.5, SHIP_TIME, o.since), breath = 0.6 + 0.4 * sin(T * 2.3), ps = [Rx + lid(0, 12)[0] * K * zr, EDGE + lid(0, 12)[1] * K * zr], P = [Lx + SHIP[0] * K * zl, EDGE + (SHIP[1] - 110) * K * zl];
		o.Z.set([lampx, EDGE + (LAMP_AT[1] - 400) * K * lampz, 620 * K * lampz, 0.07 * sin(T * 1.3),
			...ps, (430 + 260 * max(t * breath, w * 0.5)) * K * (0.4 + 0.6 * SCREEN), SCREEN * (dark ? 0.34 + t * 1.5 * breath + 0.4 * w : 0.06 + t * 1.4 * breath + 0.26 * w),
			...P, (230 + 120 * end) * K, end * (1 + 0.16 * sin(T * 3)), +dark, K, end * 0.25, K * zr]);
		const live = o.state === 'writing';
		if (live && !clock && words > WORDS.length - 12) words = START;
		o.draw('a', { kind: 0 }); o.draw('b', { kind: -1 }); 
		o.at = [lampx - (lx + LAMP_AT[0] * K) * lampz, (EDGE + LAMP_AT[1] * K) * (1 - lampz), lampz]; o.draw('d'); o.at = left; o.draw('e');
		// Words on the long sheet: wet and bright first, then dry
		begin(lx, EDGE);
		if (live) words = min(WORDS.length, words + o.dt / LINE_TIME), kept = 0; else kept += o.real;
		WORDS.forEach(([x, y, u, v], i) => { const q = clamp(words - i, 0, 1), wet = i < START ? 0 : smooth(14, 2, words - i) * smooth(6, 0, kept); if (q) line(x, y, lerp(x, u, q), lerp(y, v, q), 4.6 + wet * 4, mix(tone(page_, 0.06), tone(ember_, dark ? 0.52 : 0.34), wet), 0, 0.9); });
		o.dabs(list, 1);
		o.draw('g', { alpha: 0.88 });
		o.at = all;
		const ring = (x, y, alpha, grow, n = 'o') => o.draw(n, { x, y, grow, alpha, kind: -5 });
		// Light breaks out of the ship
		if (end > 0.01) { ring(...P, end, 1.3 * zl); o.at = left; o.draw('g', { kind: 6, alpha: end * 0.8 }); o.at = all; }
		if (t > 0.01) ring(...ps, t * breath, 2.4, 'q');
		o.at = right;
		o.draw('i', { kind: 1 });
		// Keys that light up by themselves, a brush of light on the screen
		begin(sx, EDGE); keyed = max(t, w * 0.7);
		KEYS.forEach(([x, z, n], i) => { const s = smooth(0.35, 1, sin(x * 0.34 + z * 0.3 - T * 4)) * keyed; seam(flat(x - 0.6, z), flat(x - 1.3 + n, z), 20, teal_, 0.87, -0.01 - 0.84 * s); });
		o.dabs(list, 1);
		o.draw('j'); o.at = all;
		// The bars and the cards
		if (live) clock += o.dt; else if (up[0] < 0.1) clock = 0;
		const rise = (n) => up[n] += (+(live ? clock > 0.4 + n * CARD_EVERY : o.since < SHIP_TIME * 0.6) - up[n]) * min(1, o.real * 1.4), sway = (n, a) => a * sin(T * (0.6 + n * 0.11) + n * 2.2);
		// Two columns between the text and the edge
		const g = phone ? 190 : W - o.hi, cz = phone ? 1.3 : clamp(g / 500, 0.6, 1), place = (u, v) => phone ? [205 + u * g, 56 + v * 0.36] : [o.hi + u * g + 8, v];
		{ // Bars grow one after another
			const u = rise(1), [X, y] = place(0.27, 448), Y = y + (30 * (1 - u) + sway(7, 7)) * K;
			if (u > 0.02) {
				ring(X, Y - 90 * K, u, cz); o.at = [X, Y, cz]; begin(0, 0);
				many(5, (i) => { const h = TALL[i] * smooth(0.1 + i * 0.13, 0.48 + i * 0.13, u); o.draw('b' + i, { x: (-122 + i * 50) * K, y: -h * K, cut: h * K, alpha: smooth(0, 0.5, u), kind: 5 }); });
				many(6, (i) => line(-126 + i * 42, 5, -84 + i * 42, 5, 7, dark ? page_ : ember_, dark ? 0.94 : 0.1, 1.1)); o.dabs(list, 1); o.at = all;
			}
		}
		CARDS.forEach(([x, y, a, n, g], i) => {
			const u = rise(n), e = live ? 1 - (1 - u) ** 2 : 1, [X0, Y0] = place(x, y), X = lerp(ps[0], X0 + sway(n, 8) * K, e), Y = lerp(ps[1], Y0 + (sway(n + 3, 11) - 50 + 50 * u) * K, e), z = g * cz * (0.25 + 0.75 * e);
			ring(X, Y, u, z);
			o.draw('c' + i, { x: X, y: Y, grow: z, turn: a + sway(n + 1, 0.05) + (1 - u) * 0.5, alpha: u, kind: 5 });
		});
	}
});
