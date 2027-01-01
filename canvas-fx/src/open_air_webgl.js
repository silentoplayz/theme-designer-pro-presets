/**
 * Title: Open-Air Cinema (WebGL)
 * Description: An oil painting of a cinema under old trees. Lamps glow in turn while the AI thinks, the screen is painted anew while it writes, and lanterns rise at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const SPEED = 1; // speed (0-3)
const SCENE_EVERY = 40; // seconds for each picture (10-600)
const SCREEN_LIGHT = 1; // light from the screen (0-2)
const BEAM = 1; // the beam in the haze (0-2)
const LAMPS = 1; // glow of the lamps (0-2)
const LANTERNS = 12; // paper lanterns at the end (0-24)
const RELIEF = 1; // depth of the paint (0-2)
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

// What is shown on the screen: s runs 0-1.6 and 0-1, n is the number of the picture
const FILM = `vec3 film(vec2 s,float n,float t,float D){vec3 c;float x=s.x,y=s.y;
if(n<.5){float a=.2*sin(t*.22);
c=mix(vec3(.96,.5,.42),vec3(1.,.83,.55),smoothstep(0.,.62,y));c=mix(c,vec3(1.,.93,.74),.5*step(abs(y-.2-.03*sin(x*6.+t*.2)-.06*x),.05));
float r=length(s-vec2(.86+a,.44));c=mix(c,vec3(1.,.9,.62),.6*smoothstep(.36,.2,r));c=mix(c,vec3(.93,.24,.3),step(r,.19));
c=mix(c,vec3(.72,.38,.52),step(.56+.07*sin(x*4.+.6),y));c=mix(c,vec3(.3,.42,.55),step(.7+.06*sin(x*5.+2.4),y));c=mix(c,vec3(.1,.33,.38),step(.84+.05*sin(x*3.4+4.),y));}
else if(n<1.5){c=mix(vec3(.16,.3,.56),vec3(.5,.74,.8),smoothstep(0.,.55,y));
float r=length(s-vec2(.42,.26));c=mix(c,vec3(.98,.94,.76),.35*smoothstep(.3,.12,r)+.65*step(r,.12));
float b=.3+mod(t*.045,1.5)*.9,h=.6+.02*sin(t*.7),u=(x-b)/.2,v=(h-y)/.42;
c=mix(c,vec3(.97,.9,.78),step(0.,v)*step(0.,u)*step(u+v,1.));c=mix(c,vec3(.93,.42,.44),step(.06,v)*step(u,-.06)*step(-u*1.5+v,.86));c=mix(c,vec3(.5,.22,.2),step(abs(y-h-.03),.04)*step(abs(u+.05),.95-(y-h)*5.));
for(float i=0.;i<4.;i++){float w=.66+i*.09+.022*sin(x*(13.-i*1.6)+t*(.9-.14*i)+i*2.);c=mix(c,mix(vec3(.36,.72,.74),vec3(.07,.25,.42),i/3.),step(w,y));c=mix(c,vec3(.85,.96,.9),step(w,y)*step(y,w+.014)*.7);}}
else{c=mix(vec3(.95,.78,.5),vec3(.93,.62,.43),y);
for(float i=0.;i<4.;i++){vec2 o=vec2(.24+i*.38,.34+.17*mod(i,2.)+.02*sin(t*.5+i)),d=s-o-vec2(.05*sin(t*.4+i*1.7),0.);float e=abs(s.x-o.x-.05*sin(t*.4+i*1.7)*smoothstep(1.,.4,y));
c=mix(c,vec3(.2,.43,.33),step(e,.016)*step(o.y,y));vec2 l=vec2(abs(d.x)-.09,d.y-.36+.5*abs(d.x));c=mix(c,vec3(.27,.53,.38),step(length(l*vec2(1.,2.6)),.085));
float a=atan(d.y,d.x)+.2*sin(t*.3+i),r=length(d),p=.13+.045*abs(cos(a*2.5+i));c=mix(c,mod(i,2.)>.5?vec3(.95,.93,.86):vec3(.88,.27,.37),step(r,p));c=mix(c,mod(i,2.)>.5?vec3(.95,.72,.7):vec3(.98,.52,.5),step(r,p*.66));c=mix(c,vec3(.98,.76,.26),step(r,.045));}
c=mix(c,vec3(.2,.4,.32),step(.9+.03*sin(x*9.),y));}
return c;}
`;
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
void main(){q=vec2(gl_VertexID>>1,gl_VertexID&1);vec2 p=(q*R.zw-M.zw)*M.y;float a=cos(M.x),b=sin(M.x);p=O.xy+vec2(a*p.x-b*p.y,b*p.x+a*p.y);p.y-=Y.z;gl_Position=vec4(p/Y.xy*2.-1.,0,1);}`;
const sheetF = (move, tint) => `#version 300 es
precision highp float;
in vec2 q;uniform sampler2D A,B;uniform vec4 R,O,Y,Z[4];uniform float T;
layout(location=0) out vec4 c;layout(location=1) out vec4 h;${NOISE}
${FILM}vec2 move(vec2 p,float k){${move}}
vec3 tint(vec2 p,vec3 c,float k){${tint}}
void main(){vec2 p=O.xy+q*R.zw,d=q-move(p,O.w)/R.zw;c=texture(A,d)*O.z;h=texture(B,d)*O.z;h.z=fract(O.w)>.1||O.w==5.||O.w==7.?c.a:0.;if(c.a>.003)c.xyz=tint(p,c.xyz/c.a,O.w)*c.a;if(O.w>7.5){h*=0.;if(O.w>8.5)c.a=0.;}}`;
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
float k=K.w*smoothstep(p.x<K.x?N.w:Y.w,-40.,d);k*=1.-min(1.,h.z)*.9;
k=max(k,.9*max(smoothstep(112.,52.,p.x)*smoothstep(420.,220.,p.y),smoothstep(122.,46.,p.y))*min(1.,K.w*1.2));
k=max(k,K.w*step(Y.x-K.x,1050.)*smoothstep(110.,60.,Y.y-p.y));
float l=dot(g,vec2(cos(U.x),sin(U.x)))*U.y*(1.-k*V.w);
l=l/(1.+abs(l)*.9)*(1.-.45*dot(c,vec3(.33)));
c=l>0.?c+c*(1.15-c*.9)*l*1.4:c*(1.+l*1.35);c+=vec3(1.,.9,.72)*pow(max(l,0.),2.)*(.1+dot(c,vec3(.5)))*.55;c=mix(c,c*vec3(.86,.95,1.1),clamp(-l,0.,.6));
vec2 e=q;vec3 s=vec3(0);for(int j=0;j<4;j++)s+=texture(L,e+(vec2(j&1,j>>1)-.5)/vec2(textureSize(L,0))).xyz*.25;
s=mix(s,c,V.z);c=mix(c,s*V.x/(1.+X.z*dot(s,vec3(.33)))+V.y*vec3(1.,.985,.94),k);
o=vec4(c+(hs(px)-.5)/255.,1);}`;

/* oil(theme): runs a theme. See the README for what theme holds */
function oil(theme) {
	const o = { W: 2000, T: 0, reduced: false, state: 'idle', think: 0, write: 0, since: 99, lo: 0, left: 0, Z: new Float32Array(16) };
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
		/*dev*/if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)));/*end*/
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
		put('Q', thick, 0, 0, turn);
		put('X', s.px, q.mask || 0, s.hero || 0, 0);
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
		gl.uniform4f(u.Y, o.W, HI, o.up, 0);
		gl.uniform4fv(u.Z, o.Z);
		gl.uniform1f(u.T, o.T);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
	// Single strokes over what has been laid so far, for this frame only
	o.dabs = (list, hero) => { screen.hero = hero; dabs(screen, list.map(([x, y, ...d]) => [x, y - o.up, ...d])); };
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
		const S = h / HI, c = column, half = textHalf() / S, cx = (c ? c.x : w / 2) / S, lo = (c ? c.left : 0) / S, hi = (c ? c.right : w) / S, goal = [cx, cx - lo - half < 130 ? cx - lo : half - 60, hi - cx < 900 ? hi - cx : min(half - 90, hi - cx - 420)];
		band = band ? band.map((v, i) => ease(v, goal[i], 5)) : goal;
		if (!all) all = pair(canvas.width, canvas.height);
		o.left = lo; o.lo = band[0] - band[1]; o.hi = band[0] + 375 / S;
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
				gl.uniform4f(u.V, pic.dark ? 0.84 : 0.34, pic.dark ? 0.005 : 0.64, 0.4, 0.55);
		gl.uniform4f(u.Y, o.W, HI, 0, clamp((hi - o.hi) * 0.5, 130, 300));
		gl.uniform4f(u.N, ...xyz(pic.ground).map((v) => v / 255), min(460, max(190, (o.lo - lo) * 0.6)));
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


// The paints, each from deep to pale: sky, leaf, grass, bark, rose, cream, blue, lamp, mustard
const EVENING = [
	'0c1233 1b2050 3a3168 6b4377 a9587c dd7f76 f5b184 fddcaa', '040c12 08191d 0f2a2b 1c4238 3b5f40 7c8648 cdb36a', '060f13 0b2122 15382f 28543a 527a42 95954f dcc27e',
	'09090f 1b1519 372620 5d402b 8d6440 c4965f ecc996', '26061a 561029 92203f cb425f ee7f8c ffc6bd', '262134 574a5b 92817b cbb297 f0dcb6 fff6dc',
	'0a1228 1a2b4c 365278 6687a5 a9c1cd e4eeee', '7a2c10 d06a1c ffb244 ffe194 fffbe0', '241608 553511 966222 d09a3c f0ca70 ffeab0'
];
const AFTERNOON = [
	'5f9fd6 8dbde4 b6d6ea d9e6e4 f3ead2 fbebca fff5de', '0f2c20 1c4a2e 356f36 628f3e 97b84c d0d470 f8f2b2', '1c4a2c 3a7636 649c42 97ba54 c6d476 ebe6a0 fbf4cc',
	'271817 4a3025 75513a a67a53 d2a97a f4dab0', '4a0e26 8a1f40 c93b58 ea6c7c f7a6a4 ffdcd0', '6d6272 a3938f d2bda2 f0dfba fdf3d8 fffcf0',
	'1a2a48 31507c 5b82ac 94b4cc c8dbe2 f0f6f4', 'b0481a ea8424 ffbe50 ffe59c fffbe2', '4a3014 86581f c08a34 e6b854 f7da8c fff2c4'
];

let SKYS, LEAFS, GRASS, BARKS, ROSES, CREAMS, BLUES, GLOWS, GOLDS, W, dark, c, f, bits = [], marks = [], swing = 0, run = 0, reel = 0, phone, z, clock = 0, now = 0, next = 0, turnTo = 1, stay = 0, light = [1, 0.7, 0.55];
const HZ = 800;
const many = (n, go) => { for (let i = 0; i < n; i++) go(i); };
const set = (u, v) => { c = u; f = v; };
const pts = (s) => s.split(' ').map((q) => q.split(',').map(Number));
const both = (p, fill, a, th) => { shape(c, p, fill); shape(f, p, way(a, th)); };
const spot = (x, y, rx, ry, turn, fill, a, th) => { blob(c, x, y, rx, ry, turn, fill); blob(f, x, y, rx, ry, turn, way(a, th)); };
// Single strokes: marks go on at once, bits when the coat below them is done
const hit = (p, t, x, y, a, b, q, th = 1, bend = 0, l = marks) => l.push([x, y, max(2, a), max(1.7, b), q, p.map ? p : tone(p, t), th, bend]);
const bit = (p, t, x, y, a, b, q, th, bend) => hit(p, t, x, y, a, b, q, th, bend, bits);
const line = (p, t, x0, y0, x1, y1, w, th = 1, bend = 0) => hit(p, t, (x0 + x1) / 2, (y0 + y1) / 2, hypot(x1 - x0, y1 - y0) * 1.12 + 2, w, atan2(y1 - y0, x1 - x0), th, bend);
// A round thing from a few crossing strokes
const ball = (p, t, x, y, a, b, l = marks) => many(6, (i) => { const q = i * 0.524, k = abs(cos(q)); hit(p, t, x, y, lerp(b, a, k) * 2.05, lerp(a, b, k) * 1.15, q, 0.7, 0, l); });
const take = () => marks.splice(0);
const gone = () => bits.splice(0);

/* ── Trees ── */
// A clump of leaves. lx, ly: where its light comes from. t: how much
function leaves(x, y, rx, ry, t, n, lx = -0.6, ly = -0.7, low = 0.06) {
	many(8, (i) => { const a = i * 0.8; spot(x + cos(a) * rx * 0.36, y + sin(a) * ry * 0.36, rx * 0.52, ry * 0.5, 0, ink(LEAFS, low + rnd() * 0.06), rnd() * 3, 0.5); });
	many(n, (i) => {
		const rim = i % 3 < 1, a = rnd() * TAU, d = rim ? 0.78 + rnd() * 0.3 : rnd() ** 0.5 * 0.92, u = cos(a) * d, v = sin(a) * d, q = clamp((u * lx + v * ly + 0.3) * 0.7, 0, 1), z = 6 + rnd() * 7 + min(rx, ry) * 0.05;
		bit(LEAFS, t * q * (0.45 + 0.9 * noise(x / 9 + u * 4, v * 4)) + low + rnd() * 0.13, x + u * rx, y + v * ry, z * (rim ? 2 : 1.6), z * 0.72, rim ? a + near(1.1) : rnd() * 3, 0.3 + q * 0.6, near(0.9));
	});
}
// A limb through points, thick at its start. Bark runs along it, lit on the side e
function limb(p, w0, w1, t, e) {
	p = pts(p); const n = p.length - 1, at = (q) => { q = clamp(q, 0, 0.999) * n; const i = floor(q), s = q - i; return [lerp(p[i][0], p[i + 1][0], s), lerp(p[i][1], p[i + 1][1], s)]; }, m = n * 9;
	many(m, (i) => {
		const q = i / m, a = at(q), b = at(q + 1 / m), w = lerp(w0, w1, q ** 0.7), an = atan2(b[1] - a[1], b[0] - a[0]), l = hypot(b[0] - a[0], b[1] - a[1]), nx = -sin(an), ny = cos(an);
		many(9, (j) => { const v = j / 4 - 1, r = v * (nx * e[0] + ny * e[1]); spot(a[0] + nx * v * w * 0.46, a[1] + ny * v * w * 0.46, l * 0.9, w * 0.09 + 1, an, ink(BARKS, t * (0.5 + 0.5 * r) + 0.05), an, 0.5 + 0.3 * r); });
		many(2 + w / 9, () => { const v = near(1), r = v * (nx * e[0] + ny * e[1]), g = rnd() < 0.3, d = near(l); bit(BARKS, g ? 0.02 : t * (0.55 + 0.75 * r) + near(0.1) + 0.06, a[0] + nx * v * w * 0.44 + cos(an) * d, a[1] + ny * v * w * 0.44 + sin(an) * d, 16 + rnd() * (18 + w * 0.3), g ? 3 : 3 + w * 0.035 + rnd() * 3, an + near(0.16), g ? 0.2 : 0.5 + max(0, r) * 0.5, near(0.5)); });
	});
}

/* ── Sky, woods and the lawn ── */
function* sky() {
	const T = (q) => dark ? q ** 1.25 * 0.9 : 0.08 + q ** 0.8 * 0.8, gx = W * 0.33;
	c.fillStyle = fade(c, 0, 0, 0, HZ, SKYS, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [t, T(t)])); c.fillRect(0, 0, W, HI);
	many(230, () => { const x = rnd() * W, y = rnd(), r = 50 + rnd() * 170, t = T(clamp(y + near(0.14), 0, 1)); puff(c, x, y * HZ, r, SKYS, [[0, t, 0.3], [1, t, 0]]); blob(f, x, y * HZ, r, r * 0.45, near(0.5), way(-0.2 + near(0.9), 0.25 + rnd() * 0.4)); });
	yield;
	// The last light, low between the trees on the left
	many(4, (i) => puff(c, gx, HZ - 120, 190 + i * 150, SKYS, [[0, dark ? 0.98 : 1, 0.42], [0.5, 0.86, 0.24], [1, 0.7, 0]]));
	// Clouds: long rags, lit from below
	for (const [x, y, l, k] of [[0.2, 0.3, 330, 1], [0.42, 0.42, 300, 1], [0.3, 0.54, 380, 1], [0.66, 0.33, 340, 0.8], [0.5, 0.2, 360, 0.7], [0.12, 0.62, 260, 1]]) many(56, () => {
		const e = near(1), v = near(1), q = 1 - e * e, h = 34 * q * (0.5 + noise(e * 4 + x * 30, y * 9));
		spot(x * W + e * l, y * HZ + v * h - e * l * 0.08, 24 + rnd() * 70, 5 + rnd() * 10, -0.08 + near(0.1), ink(SKYS, dark ? 0.4 + y * 0.5 + v * 0.22 : 0.86 - v * 0.2, 0.34 * k * q), -0.08 + near(0.4), 0.9);
	});
	yield;
	// Far woods, row behind row. They are low where the last light is
	for (let i = 0; i < 3; i++) {
		for (let x = -40; x < W + 40; x += 13) {
			const e = abs(x / W - 0.36), h = (64 + i * 22 + 420 * smooth(0.04, 0.6, e) * (0.62 + 0.2 * i)) * (0.5 + 0.42 * noise(x / 90, i * 7) + 0.4 * noise(x / 26, i * 3)), r = 16 + rnd() * 22, l = i < 2 && dark ? SKYS : LEAFS, t = (dark ? [0.36, 0.24, 0.16] : [0.94, 0.84, 0.66])[i];
			both([[x - r, HZ + 30], [x - r, HZ - h * 0.8], [x + r, HZ - h * 0.8], [x + r, HZ + 30]], ink(l, t), 1.5, 0.3);
			many(7, () => { const v = rnd() ** 1.6; spot(x + near(r * 1.3), HZ - h * (1 - v), 10 + rnd() * 18, 9 + rnd() * 12, 0, ink(l, t + (0.5 - v) * 0.12 + near(0.05), 0.7), rnd() * 3, 0.6); });
		}
		// Haze between the rows
		c.fillStyle = fade(c, 0, HZ - 260, 0, HZ + 10, SKYS, [[0, 0.5, 0], [1, dark ? 0.3 : 0.8, 0.36]]); c.fillRect(0, HZ - 260, W, 300);
		yield;
	}
}
// Old trees around the clearing, each with its own trunk and crown. x: its foot, h: its height
function* wood() {
	for (const [x, h, k] of [[W * 0.335, 430, 0.8], [W * 0.235, 560, 1], [W * 0.68, 620, 1], [W - 20, 760, 1.2], [W * 0.115, 690, 1.1]]) {
		const y = HZ + 34, w = h * 0.085 * k;
		limb(`${x - w},${y} ${x - w * 0.1},${y - h * 0.12} ${x + w * 0.2},${y - h * 0.5} ${x},${y - h * 0.9}`, w * 1.5, w * 0.5, dark ? 0.34 : 0.5, [0.9, 0]);
		yield;
		many(13, (i) => { const a = i * 2.4, d = i ? 0.24 + 0.3 * (i / 13) ** 0.5 : 0; leaves(x + cos(a) * d * h * 0.72 * k, y - h * 0.72 + sin(a) * d * h * 0.62, h * (0.13 + rnd() * 0.06) * k, h * (0.09 + rnd() * 0.04), dark ? 0.58 : 0.95, floor(60 + h * 0.13), x < W / 2 ? 0.7 : -0.7, dark ? 0.1 : -0.7, dark ? 0.07 : 0.14); });
		yield;
	}
	// Bushes close the clearing
	for (const [a, b] of [[-20, W * 0.37], [W * 0.63, W + 20]]) many(30, (i) => { const r = 20 + rnd() * 28; leaves(lerp(a, b, i / 29), HZ + 36 - r * 0.6, r * 1.5, r, dark ? 0.42 : 0.85, 46, a < 0 ? 0.8 : -0.8, -0.5, dark ? 0.06 : 0.16); });
	yield;
}
function* land() {
	const D = 560;
	both([[0, HZ + 12], [W, HZ + 12], [W, HI + 300], [0, HI + 300]], fade(c, 0, HZ, 0, 1300, GRASS, dark ? [[0, 0.36], [0.35, 0.3], [1, 0.1]] : [[0, 0.72], [0.35, 0.6], [1, 0.3]]), 0, 0.5);
	many(1500, (i) => {
		const t = (i / 1500) ** 1.4, x = rnd() * W, y = HZ + 14 + t * D, z = 14 + t * 60, s = noise(x / (60 + t * 160), t * 9);
		spot(x, y, z, 2 + t * 8, near(0.06), ink(GRASS, (dark ? 0.3 : 0.62) - t * (dark ? 0.16 : 0.24) + (s - 0.5) * (dark ? 0.2 : 0.44) + near(0.05), 0.55), near(0.3), 0.4 + rnd() * 0.4);
	});
	yield;
}
function turf() {
	many(3800, (i) => {
		const t = (i / 3800) ** 1.3, x = rnd() * W, y = HZ + 16 + t * 540, z = 7 + t * 26, g = exp(-(((x - W + 560) / 620) ** 2) - ((y - HZ - 120) / 190) ** 2), s = noise(x / (60 + t * 160), t * 9);
		hit(GRASS, (dark ? 0.24 + g * 0.4 : 0.64) - t * (dark ? 0.12 : 0.26) + (s - 0.5) * (dark ? 0.2 : 0.44) + near(0.12), x, y, z * (0.7 + rnd() * 0.6), 2 + t * 3, -1.57 + near(0.6), 0.6, near(0.8));
	});
}
function edge() {
	many(W * 0.7, (i) => {
		const d = i / W / 0.7, x = rnd() * W, y = HI - 40 - 44 * smooth(0.3, 0, x / W) - 30 * smooth(0.7, 1, x / W) + 20 * noise(x / 90, 4) + d * 70, s = 0.7 + d * 0.5;
		hit(GRASS, (dark ? 0.34 : 0.56) - d * 0.3 + (noise(x / 40, d * 4) - 0.5) * 0.4 + near(0.1), x, y, (40 + rnd() * 44) * s, (3.6 + rnd() * 3) * s, -1.57 + near(0.5), 0.75, near(0.9));
	});
	// Daisies and roses in the grass
	many(44, (i) => { const e = rnd() ** 1.3 * 0.3, x = W * (i % 2 ? e * 0.36 : 1 - e), y = HI - 70 - rnd() * 50, r = 5 + rnd() * 4, p = i % 3 ? CREAMS : ROSES; many(7, (j) => hit(p, (dark ? 0.55 : 0.8) + near(0.14), x + cos(j * 0.9) * r, y + sin(j * 0.9) * r * 0.6, r * 1.3, r * 0.7, j * 0.9, 1)); hit(GOLDS, 0.7, x, y, r, r * 0.8, 0); });
}
// The two nearest trees: a great trunk on the left, and boughs that hang over the whole clearing
function* near1() {
	limb('-30,1300 50,1150 74,900 60,560 96,250 60,-40', 250, 150, dark ? 0.4 : 0.56, [1, 0]); yield;
	limb('140,1180 190,1230 290,1262', 70, 16, dark ? 0.34 : 0.5, [0.3, -1]);
	limb('90,420 210,270 400,176 610,120', 84, 18, dark ? 0.4 : 0.56, [0.3, 0.9]); yield;
	limb(`${W + 46},1300 ${W + 14},1000 ${W + 22},600 ${W - 10},240 ${W + 10},-40`, 170, 110, dark ? 0.5 : 0.5, [1, 0]);
	limb(`${W},330 ${W - 130},190 ${W - 330},110 ${W - 560},70`, 66, 16, dark ? 0.44 : 0.5, [-0.3, 1]); yield;
	for (const [n, x0, x1, e] of [[40, -40, W * 0.31, 1], [36, W + 30, W * 0.7, -1]]) for (let i = 0; i < n; i++) {
		const q = rnd() ** 1.3, x = lerp(x0, x1, q), y = -10 + rnd() * 210 * (1 - q * 0.62) + (i % 5 ? 0 : 50), r = 42 + rnd() * 40;
		leaves(x, y, r * 1.4, r * 0.8, dark ? 0.55 : 0.9, 74, e * 0.7, dark ? 0.75 : -0.6, dark ? 0.04 : 0.1);
		if (i % 4 < 1) yield;
	}
}

/* ── The screen ── */
// Its corners from the right edge of the picture. It stands at an angle, its near side on the right
const SX = -690, SW = 580, top = (u) => lerp(400, 285, u), foot = (u) => lerp(735, 790, u);
const on = (u, v) => [W + SX + u * SW, lerp(top(u), foot(u), v)];
function frame_() {
	const L = dark ? 0.4 : 0.58;
	const q = (u0, v0, u1, v1, t, a = 0.07) => both([on(u0, v0), on(u1, v0), on(u1, v1), on(u0, v1)], ink(BARKS, t), a, 0.8);
	q(-0.11, 1.1, 1.12, 1.21, L - 0.18); q(-0.13, 1.2, 1.14, 1.27, L - 0.3);
	// A low stage, and the frame around the cloth
	q(-0.06, -0.085, 1.06, 1.08, L); q(-0.012, -0.018, 1.012, 1.018, 0.06);
}
function boards() {
	const L = dark ? 0.46 : 0.62;
	// Planks of the frame, lit on the edge toward the picture
	for (const [u0, v0, u1, v1, w, t] of [[-0.06, -0.055, 1.06, -0.05, 19, 0], [-0.06, 1.05, 1.06, 1.048, 22, 0.06], [-0.036, -0.05, -0.036, 1.05, 17, 0.04], [1.036, -0.05, 1.036, 1.05, 26, -0.1]]) many(26, (i) => {
		const a = on(lerp(u0, u1, i / 26), lerp(v0, v1, i / 26)), b = on(lerp(u0, u1, (i + 1) / 26), lerp(v0, v1, (i + 1) / 26));
		for (const e of [-1, 0, 1]) { const s = e * w * 0.3, h = u0 === u1; line(BARKS, L + t + near(0.09) - e * 0.1, a[0] + (h ? s : 0), a[1] + (h ? 0 : s), b[0] + (h ? s : 0), b[1] + (h ? 0 : s), w * 0.42, 0.9); }
	});
	many(60, (i) => { const u = -0.12 + i / 59 * 1.25; hit(BARKS, L - 0.06 + near(0.1), ...on(u, 1.15), 24, 7, 0.1, 0.8); hit(BARKS, 0.16, ...on(u, 1.24), 16, 12, 1.57, 0.4); });
	// Grass grows up at its foot
	many(300, () => { const u = -0.15 + rnd() * 1.32, [x, y] = on(u, 1.29); hit(GRASS, (dark ? 0.2 : 0.4) + rnd() * 0.3, x, y - 2 + rnd() * 14, 20 + rnd() * 18, 3.4, -1.57 + near(0.6), 0.6, near(0.8)); });
	// Rose cloth hangs in swags along the top and is gathered at both sides
	many(7, (i) => { const u0 = -0.05 + i * 1.1 / 7, u1 = u0 + 1.1 / 7; many(6, (j) => many(9, (k) => { const q = (k + 0.5) / 9, e = 4 * q * (1 - q), s = lerp(0.1, 0.17, u0), v = -0.09 + (j / 6) * s * (0.24 + e * 0.9); hit(ROSES, (dark ? 0.36 : 0.5) + 0.2 * sin(j * 2.4 + i) + (q - 0.5) * -0.24 + near(0.05), ...on(lerp(u0, u1, q), v), 24 + u0 * 9, 8 + u0 * 3, (0.5 - q) * 1.5 * (0.3 + j / 7) + 0.03, 1); })); hit(ROSES, dark ? 0.62 : 0.8, ...on(u0, -0.05), 22, 10, 1.57); });
	for (const [u, w, n] of [[-0.055, 30, 7], [1.045, 46, 9]]) many(n, (i) => many(18, (j) => {
		const e = i / (n - 1) * 2 - 1, v = j / 17 * 1.06, pin = 1 - 0.55 * exp(-(((v - 0.62) / 0.13) ** 2)), [x, y] = on(u, v - 0.04);
		hit(ROSES, (dark ? 0.34 : 0.48) + 0.22 * sin(i * 2.3) + (u < 0 ? e : -e) * 0.1 + near(0.04), x + e * w * pin * (0.8 + v * 0.3), y, 62 + u * 22, 9 + w * 0.06, 1.57 - e * 0.5 * (v - 0.62) * pin, 0.9, e * 0.2);
	}));
	for (const [u, w] of [[-0.055, 30], [1.045, 46]]) many(3, (i) => hit(GOLDS, 0.66 + i * 0.1, on(u, 0.585)[0], on(u, 0.585)[1] + i * 4, w * 1.1, 5, 0.05));
}
// The cloth itself: every stroke only remembers where it lies. Its color comes from the film
function cloth() { shape(c, [on(0, 0), on(1, 0), on(1, 1), on(0, 1)], '#888'); }
function dabsOfCloth() {
	many(4600, (i) => { const u = rnd(), v = rnd(), k = (i > 1700 ? 0.6 : 1) * (0.75 + 0.5 * u); if (u > 0.01 && u < 0.985) hit([rnd() * 255, rnd() * 255, rnd() * 255], 0, W + SX + clamp(u * SW, 17 * k, SW - 17 * k), lerp(top(u) + 6, foot(u) - 6, v), 34 * k, 10 * k, near(0.5) + 0.1, 0.55 + rnd() * 0.4, near(0.7)); });
}

/* ── People ── */
// Someone who sits on the ground, seen from behind. e: the side the light comes from, coat: a list of paints
function sit(x, y, k, coat, t, e, lean = 0) {
	const P = (s) => pts(s).map(([a, b]) => [x + (a + lean * b * -0.2) * k, y + b * k]), X = (a) => x + a * k, h = (p, v, a, b, l, w, q, n = 0) => bit(p, v, X(a + lean * b * -0.2), y + b * k, l * k, w * k, q, 1, n), d = (v) => fade(c, X(-44 * e), 0, X(44 * e), 0, coat, [[0, t * 0.3], [0.55, t * 0.7], [1, t * 1.15]]);
	// A shadow on the grass, away from the light
	spot(X(-e * 30), y + 5 * k, 74 * k, 9 * k, 0, ink(BLUES, 0, 0.4), 0, 0.3);
	// Knees to both sides, the seat, the back
	for (const s of [-1, 1]) both(P(`${s * 20},-20 ${s * 52},-30 ${s * 70},-16 ${s * 62},-2 ${s * 20},4`), ink(BLUES, s === e ? 0.34 : 0.12), 0.3 * s, 0.7);
	both(P('-38,4 -42,-14 -33,-36 -32,-62 -39,-82 -31,-96 -10,-103 10,-103 31,-96 39,-82 32,-62 33,-36 42,-14 38,4'), d(), 1.57, 0.8);
	// Arms, folds of the coat, a collar
	for (const s of [-1, 1]) both(P('26,-97 40,-88 52,-62 58,-38 50,-16 41,-18 42,-40 33,-66').map(([a, b]) => [x + (a - x) * s, b]), ink(coat, s === e ? t : t * 0.42), 1.57 - s * 0.2, 0.8);
	h(coat, t * 0.3, 3, -50, 80, 4, 1.5); for (const [a, b, q] of [[-16, -68, 1.1], [17, -64, 2], [-18, -28, 2.1], [20, -26, 1.1], [0, -12, 0.1]]) h(coat, t * 0.36, a, b, 32, 5, q, 0.5);
	h(coat, t * 1.2, 0, -100, 26, 7, 0.05);
	// The light runs along shoulder, arm and hip
	for (const [a, b, l, q] of [[22, -98, 28, 0.35], [37, -88, 22, 0.95], [46, -74, 30, 1.2], [54, -52, 34, 1.4], [55, -32, 24, 1.8]]) h(dark ? SKYS : coat, dark ? 0.88 : 0.92, e * a, b, l, 5, e < 0 ? PI - q : q);
}
// Where the heads are on each sheet: x, y, size, hair (a list and a tone), kind (0 short, 1 a knot, 2 long, 3 a straw hat, 4 a cap, 5 two plaits), to whom they turn
const HEADS = { two: [[-38, -128, 1, 'B', 0.1, 1, 1], [42, -136, 1.08, 'B', 0.02, 0, -1]], kin: [[-60, -134, 1.06, 'B', 0.04, 3, 1], [32, -92, 0.76, 'O', 0.5, 5, -1]], three: [[-84, -130, 1, 'B', 0.3, 2, 1], [4, -134, 1.04, 'B', 0.02, 4, 1], [92, -128, 1, 'O', 0.34, 1, -1]] };
function rug(a, b, t) {
	// A checked rug, flat on the grass. Nobody laid it straight
	const M = (u, v) => [260 + u * (176 + 9 * sin(v * 3)) + v * 26, 246 + v * (27 + 4 * sin(u * 5)) + 3 * sin(u * 4)], go = (u0, v0, u1, v1, l, q, al) => both([M(u0, v0), M((u0 + u1) / 2, v0), M(u1, v0), M(u1, v1), M((u0 + u1) / 2, v1), M(u0, v1)], ink(l, q, al), 0, 0.7);
	go(-1, -0.9, 1.01, 1.12, GRASS, 0.04, 0.8); go(-1, -1, 1, 1, a, t);
	for (let i = 0; i < 9; i += 2) go(i / 4.5 - 1, -1, i / 4.5 - 0.78, 1, b, t, 0.55);
	for (const v of [-0.8, 0, 0.72]) go(-1, v, 1, v + 0.3, b, t, 0.55);
}
// A basket with a cloth, a bottle, a loaf, two cups
function picnic(x, y, e) {
	const b = (p, t, a, h, l, w, q = 0, n = 0) => bit(p, t, x + a, y + h, l, w, q, 1, n);
	many(5, (j) => many(8, (i) => b(GOLDS, (dark ? 0.34 : 0.5) + e * (i / 7 - 0.5) * 0.4 + ((i + j) % 2 ? 0.1 : -0.12), -31 + i * 9 - (i - 3.5) * j * 0.3, -30 + j * 7, 11, 7, 0.1))); many(9, (i) => b(GOLDS, 0.6, -36 + i * 9, -35, 13, 7, 0.1)); many(11, (i) => { const a = i / 10 * PI; b(GOLDS, 0.4 + 0.3 * sin(a), cos(a) * 30, -36 - sin(a) * 30, 12, 5, a + 1.57); });
	b(CREAMS, 0.8, 8, -40, 34, 11, -0.2, 0.4);
	b(LEAFS, 0.3, 54, -20, 34, 15, 1.57); b(LEAFS, 0.36, 54, -44, 20, 7, 1.57); b(LEAFS, 0.9, 54 + e * 4, -22, 26, 3, 1.57); b(GOLDS, 0.56, 92, -5, 44, 15, -0.1);
}
// Two on a rug, leaning on each other. A parent and a child. Three friends. The dog
function two() { rug(ROSES, CREAMS, dark ? 0.5 : 0.66); sit(218, 246, 1, CREAMS, dark ? 0.5 : 0.72, 1, 0.3); sit(304, 246, 1.08, BLUES, dark ? 0.4 : 0.5, 1, -0.24); }
const twoMore = () => picnic(92, 258, 1);
function kin() { rug(BLUES, CREAMS, dark ? 0.46 : 0.66); sit(200, 246, 1.06, GOLDS, dark ? 0.52 : 0.66, -1); sit(292, 250, 0.66, ROSES, dark ? 0.6 : 0.64, -1);
	// The dog sits upright and watches too, its head turned to the picture
	both(pts('368,250 363,228 384,146 361,137 361,130 384,112 404,110 418,122 412,148 434,228 428,250'), ink(BARKS, 0.4), 1.5, 0.7); }
function kinMore() {
	// The fur of the dog runs down its back, its light side to the left. A collar, a nose, an ear
	const B = BARKS, b = (p, t, x, y, l, w, q, n = 0) => bit(p, t, 398 + x, 250 + y, l, w, q, 1, n);
	many(130, () => { const v = rnd(), u = near(1); b(B, 0.44 - u * 0.24 + near(0.08), u * (30 - 18 * v), -4 - v * 98, 17, 5, 1.57 - u * 0.4, u * 0.4); });
	many(18, (i) => { const e = i % 2 * 2 - 1; b(B, 0.5 - e * 0.14 - i * 0.015, e * (17 + i * 0.8), -28 + i * 1.5, 24, 5, e, e); });
	many(14, (i) => { b(B, 0.6 - i * 0.02, 8 - i * 2.8, -126 + near(6) + i * 0.7, 17, 6, -0.25); b(B, 0.2 + i * 0.01, 8 + i, -117 + i, 34, 6, 1.35, -0.3); });
	b(B, 0.9, -14, -133, 26, 4, -0.5); b(B, 0.9, -20, -70, 44, 4.5, 1.8); b(B, 0, -35, -116, 7, 6, 0); b(ROSES, 0.62, 0, -99, 30, 8, 0.1);
}
function three() { rug(GOLDS, ROSES, dark ? 0.44 : 0.6); sit(172, 244, 1, ROSES, dark ? 0.5 : 0.56, 1); sit(262, 246, 1.02, GRASS, dark ? 0.46 : 0.4, 1); sit(352, 244, 1, BLUES, dark ? 0.6 : 0.72, 1); }
// The projector on its box, and the one who turns it
function box() {
	const L = dark ? 0.3 : 0.5;
	// A table with crossed legs
	for (const [a, b] of [[60, 190], [200, 84]]) both([[a - 8, 400], [a + 8, 400], [b + 8, 250], [b - 8, 250]], ink(BARKS, L), 1, 0.7);
	both(pts('44,236 214,236 220,252 38,252'), ink(BARKS, L + 0.2), 0, 0.9);
	// The machine: a dark body with a shining edge, a lens
	both(pts('74,150 168,150 176,160 176,232 70,232 68,160'), fade(c, 70, 0, 176, 0, BLUES, [[0, 0.06], [0.7, 0.2], [1, 0.42]]), 1.57, 0.5);
	both(pts('176,166 214,160 218,164 218,196 214,200 176,194'), fade(c, 0, 160, 0, 200, GOLDS, [[0, 0.7], [0.5, 0.5], [1, 0.1]]), 0, 0.9);
}
function boxMore() {
	const b = (p, t, x, y, l, w, q = 0, n = 0) => bit(p, t, x, y, l, w, q, 1, n);
	b(GOLDS, 0.9, 217, 180, 38, 6, 1.57); b(GOLDS, 0.8, 120, 152, 96, 4); b(GOLDS, 0.7, 174, 192, 76, 3.5, 1.57); many(5, (i) => b(BLUES, 0.56, 122, 174 + i * 9, 46, 4));
	many(20, (i) => b(BARKS, (dark ? 0.44 : 0.66) + near(0.12), 46 + i * 9, 240 + near(3), 20, 6));
}
// A reel of film. Two of them turn on the machine
function reel_() {
	spot(60, 60, 52, 52, 0, ink(BLUES, dark ? 0.2 : 0.3), 0, 0.5); puff(c, 60, 60, 52, BLUES, [[0, 0.5, 0.7], [1, 0.1, 0]]);
	many(5, (i) => spot(60 + cos(i * 1.257) * 30, 60 + sin(i * 1.257) * 30, 11, 11, 0, ink(BARKS, 0.02), 0, 0.2)); spot(60, 60, 8, 8, 0, ink(GOLDS, 0.7), 0, 0.8);
	many(26, (i) => { const q = i / 26 * TAU; bit(BLUES, 0.66 + near(0.12), 60 + cos(q) * 50, 60 + sin(q) * 50, 20, 6, q + 1.57, 1, 0.3); });
}
// A paper lantern
function globe() {
	many(9, (j) => { const v = j / 4 - 1, r = 34 * sqrt(1 - v * v * 0.86); spot(60, 64 + v * 32, r, 7, 0, ink(ROSES, dark ? 0.72 : 0.68), 0, 0.8); });
	puff(c, 60, 72, 30, GLOWS, [[0, 0.9, 0.95], [0.5, 0.72, 0.7], [1, 0.5, 0]]);
}
function ribs() { many(8, (j) => { const v = j / 3.5 - 1, r = 34 * sqrt(1 - v * v * 0.86); many(5, (i) => { const u = i / 2 - 1; bit(ROSES, 0.56 + (1 - abs(u)) * 0.3, 60 + u * r * 0.8, 64 + v * 31 + (1 - u * u) * 3, r * 0.5, 2.6, -u * 0.16, 0.9); }); }); bit(BARKS, 0.2, 60, 31, 26, 6, 0, 1); bit(BARKS, 0.2, 60, 97, 24, 6, 0, 1); }
const halo = () => puff(c, 100, 100, 100, GLOWS, dark ? [[0, 0.62, 0.62], [0.16, 0.5, 0.34], [0.45, 0.36, 0.12], [1, 0.2, 0]] : [[0, 0.66, 0.8], [0.3, 0.55, 0.4], [1, 0.45, 0]]);

const FINE = [[18, 6, 4, 0.6, 0.12, 0.14, { mask: 1 }], [11, 3.6, 4, 0.9, 0.16, 0.16, { mask: 1 }]];
oil({
	picture(d, w) {
		[SKYS, LEAFS, GRASS, BARKS, ROSES, CREAMS, BLUES, GLOWS, GOLDS] = d ? EVENING : AFTERNOON; W = w; dark = d;
		const who = (name, paint, dabs) => ({ name, sprite: 1, w: 520, h: 300, coats: [{ paint, passes: FINE }, { dabs }] });
		return {
			ground: d ? '33263a' : 'bfae84',
			light: { angle: d ? 2.6 : 0.6, relief: d ? 0.95 : 0.6 },
			sheets: [
				{ name: 'sky', solid: true, h: HZ + 50, coats: [{ detail: 0.5, paint: sky, passes: [[130, 36, 3, 0.4, 0.4, 0.1], [64, 16, 3, 0.7, 0.4, 0.1], [34, 8, 3, 1, 0.4, 0.12]] }] },
				{ name: 'land', y: HZ - 10, h: HI - HZ + 310, coats: [{ detail: 0.5, paint: land, passes: [[70, 12, 3, 0.5, 0.08, 0.14, { mask: 1 }], [34, 6, 3, 0.9, 0.14, 0.2]] }, { dabs: turf }] },
				{ name: 'wood', h: HZ + 90, coats: [{ detail: 0.5, paint: wood, passes: [[26, 9, 3, 0.5, 0.5, 0.2, { mask: 1 }]] }] },
				{ name: 'screen', x: W - 800, y: 180, w: 800, h: 760, coats: [{ paint: frame_, passes: FINE }, { dabs: boards }] },
				{ name: 'cloth', sprite: 1, x: W + SX, y: 285, w: SW, h: 505, coats: [{ paint: cloth }, { dabs: dabsOfCloth }] },
				{ name: 'near', coats: [{ detail: 0.5, paint: near1, passes: [[30, 10, 3, 0.5, 0.3, 0.2, { mask: 1 }]] }] },
				{ name: 'edge', y: HI - 220, h: 220, coats: [{ dabs: edge }] },
				who('two', two, twoMore), who('kin', kin, kinMore), who('three', three),
				{ name: 'box', sprite: 1, w: 260, h: 410, coats: [{ paint: box, passes: FINE }, { dabs: boxMore }] },
				{ name: 'reel', sprite: 1, w: 120, h: 120, coats: [{ paint: reel_, passes: FINE }] },
				{ name: 'lamp', sprite: 1, w: 120, h: 130, coats: [{ paint: globe, passes: FINE }, { dabs: ribs }] },
				{ name: 'halo', sprite: 1, w: 200, h: 200, coats: [{ paint: halo }] }
			]
		};
	},
	// Z[0]: 1 in Dark, the film's two pictures, how far the second has come. Z[1]: its clock, its strength, the beam, run of the dust. Z[2]: the lens x, y, light of the screen, light of the lamps. Z[3]: color of that light
	// Kinds: 1 sky, 2 lawn, 3 trees and frame, 4 near trees, 5 people, 6 grass close by, 7 the cloth, 8 a lamp, 9 light only
	move: `if(k==6.){float u=clamp((Y.y-p.y)/150.,0.,1.2);return u*u*vec2(6.*sin(T*.9+p.x*.009)+3.*sin(T*2.+p.x*.03),0);}
if(k==4.){float u=smoothstep(420.,60.,p.y)*smoothstep(150.,420.,min(p.x,Y.x-p.x));return u*vec2(4.*sin(T*.5+p.x*.004),5.*sin(T*.7+p.x*.006));}return vec2(0);`,
	tint: `float D=Z[0].x,x=p.x-Y.x;vec3 F=Z[3].xyz;
if(k==7.){float u=(x+690.)/580.,a=mix(400.,285.,u),b=mix(735.,790.,u),v=(p.y-a)/(b-a);u=u*505./mix(335.,505.,u);
vec2 s=vec2(u*1.6,v)+(c.rg-.5)*vec2(.036,.028);vec3 g=film(s,c.b<Z[0].w*1.02-.01?Z[0].z:Z[0].y,Z[1].x,D);
float l=dot(g,vec3(.3,.6,.1)),q=Z[1].y;g=mix(mix(vec3(l),g,.8),g,q);
g*=.93+.14*c.g;
g=mix(mix(g,vec3(.98,.95,.86),.52-.44*q)*.98,g*(.98+.12*q)+.02,D);
vec2 e=min(vec2(u,v),1.-vec2(u,v));return g*mix(.84,1.,smoothstep(0.,.07,min(e.x*1.6,e.y)));}
if(k>7.5)return c;
vec2 e=(p-vec2(Y.x-(k==2.||k==5.?560.:430.),k==2.||k==5.||k==6.?930.:560.))/(k==2.?vec2(640.,210.):k>3.5?vec2(900.,430.):vec2(640.,430.));
float g=exp(-dot(e,e))*Z[2].z;
vec2 j=(p-vec2(Z[2].x+220.,430.))/vec2(430.,260.);float J=k<5.?exp(-dot(j,j))*Z[2].w:0.;
float l=dot(c,vec3(.3,.6,.1));
if(D>.5){float m=min(1.,g*(k==5.?.8:1.2));c=mix(c,(c*F*1.3+F*l*.8)*1.5+F*.02,m);c=mix(c*(1.+J),(c+l)*vec3(1.,.68,.4)*1.7,min(.7,J*.75));}else c=mix(c,c*(F*.7+.5)*1.1,min(.8,g*.9));
if(k<4.){vec2 A=Z[2].xy;float w=Z[3].w,t=(p.x-A.x)/(Y.x+50.-450.*w-A.x),h=mix(7.,215.*w,t),y=(p.y-mix(A.y,800.-240.*w,t))/h;
if(t>0.&&t<1.&&k<3.5){float n=ns(vec2(y*5.,t*3.-Z[1].w*.4))*.6+ns(vec2(p.x*.012-Z[1].w*2.,p.y*.012))*.6;
float b=Z[1].z*smoothstep(1.,.72,abs(y))*(.4+n)*mix(.6,.16,sqrt(t))*smoothstep(1.,.8,t);c=D>.5?c+b*mix(vec3(1.,.86,.66),F,.4):mix(c,vec3(1.,.97,.84),min(.8,b*1.3));}}
return c;`,
	frame(o) {
		const dt = o.dt, own = take(), wr = o.write, th = o.think, done = smooth(0, 0.8, o.since) * (1 - smooth(8, 11, o.since));
		phone = HI > 2e3;
		swing += dt * (0.7 + th * 0.9); run += dt * (0.3 + th * 0.5 + wr * 0.5); reel += dt * (0.5 + th * 2 + wr * 4); clock += dt * (0.7 + wr * 2.2);
		// The picture on the screen changes: now and then by itself, often while the AI writes. Stroke by stroke
		stay += dt * (o.state === 'writing' ? SCENE_EVERY / 5.5 : 1);
		if (turnTo >= 1 && stay > SCENE_EVERY) { now = next; next = (next + 1) % 3; turnTo = stay = 0; }
		turnTo = min(1, turnTo + dt * (0.22 + wr * 0.4));
		const C = [[1, 0.66, 0.5], [0.45, 0.78, 1], [1, 0.84, 0.48]];
		light = light.map((v, i) => v + (lerp(C[now][i], C[next][i], turnTo) - v) * min(1, dt * 1.6));
		z = phone ? 0.62 : min((W - o.hi + 50) / 804, 1);
		const room = o.lo - o.left, tight = room < 560, s = phone ? 0.9 : clamp(room / 800, 0.72, 1.06), bx = phone ? 40 : tight ? o.left + 14 : o.left + room * 0.27, by = phone ? 630 : tight ? 720 : 752, lens = [bx + 222 * s, by + 180 * s];
		o.Z.set([+dark, now, next, turnTo, clock, max(wr, done * 0.5), BEAM * (dark ? 0.3 + th * 0.5 + wr * 0.45 : 0.16 + th * 0.9 + wr * 0.7), run, ...lens, SCREEN_LIGHT * (0.72 + wr * 0.5 + 0.06 * sin(clock * 2.1)), 0.5 + th * (0.6 + 0.4 * sin(o.T * 2.6)) + done * 0.6, ...light, z]);
		// The screen grows smaller toward its tree until it stands free beside the text
		const k = 1 / z - 1, show = (n, kind, x, y) => o.draw(n, kind, 0, 0, 0, z, (x - W - 50) * k, (y - 800) * k);
		o.up = phone ? 300 : 0;
		o.draw('sky', 1); o.draw('land', 2); o.draw('wood', 3); show('screen', 3.2, W - 800, 180); show('cloth', 7, W + SX, 285);
		const put = (n, x, y, k) => { o.draw(n, 5, x, y, 0, k, 260, 250); heads(o, n, x, y, k, done); };
		// Far groups first
		if (!phone) put('three', W + 220 - 860 * z, 930 + 54 * z, 0.6 * z);
		if (!tight) put('three', o.left + room * 0.86, 950, 0.5);
		put('kin', ...phone ? [W - 165, 985, 0.52] : tight ? [W - 250, 1130, 0.86] : [W - 330, 1130, 1]);
		o.draw('near', 4);
		strings(o, room, th, done);
		o.draw('box', 5, bx, by, 0, s); for (const [a, b, k, d] of [[84, 114, 0.86, 1], [170, 96, 1.04, 0.9]]) o.draw('reel', 5, bx + a * s, by + b * s, reel * d, k * s, 60, 60);
		glow(o, ...lens, (0.5 + th * 0.35 + wr * 0.5) * s, 1);
		if (!phone) put('two', o.left + room * (tight ? 0.57 : 0.68), 1195, tight ? 0.9 : 1.2);
		rise(o, room);
		o.draw('edge', 6, 0, o.up);
		marks = own;
	}
});
const glow = (o, x, y, size, a) => a > 0.01 && o.draw('halo', dark ? 9 : 8, x, y, 0, size, 100, 100, min(1, a * LAMPS));
// Heads are painted anew each time, so that they can turn to each other. Arms go up at the end
function heads(o, n, x, y, k, done) {
	HEADS[n].forEach(([a, b, s, l, t, kind, to], i) => {
		const e = n === 'kin' ? -1 : 1, calm = smooth(0.75, 0.95, sin(o.T * 0.31 + i * 2 + a)) * 0.7, turn = to * max(calm, o.think * (0.6 + 0.4 * sin(o.T * 1.3 + i))), q = turn * 0.2 + 0.03 * sin(o.T * 0.8 + i * 2), X = x + a * k, Y = y + b * k - done * 6 * abs(sin(o.T * 4 + i)), z = s * k, H = l === 'B' ? BARKS : GOLDS;
		const h = (p, v, u, w, len, wd, r = 1.57, bend = 0) => hit(p, v, X + (u * cos(q) - w * sin(q)) * z, Y + (u * sin(q) + w * cos(q)) * z, len * z, wd * z, r + q, 0.9, bend), S = BARKS, lit = dark ? 0.66 : 0.8;
		if (done > 0.05 && i < 2) { const A = -1.57 + (i ? 0.5 : -0.5) + 0.25 * sin(o.T * 6 + i * 2), R = 50 * done, sx = X + (i ? 34 : -34) * z, sy = Y + 42 * z, px = sx + cos(A) * R * z, py = sy + sin(A) * R * z; const P = { two: [CREAMS, BLUES], kin: [GOLDS, ROSES], three: [ROSES, GRASS] }[n][i]; for (const v of [0, 1]) line(P, 0.56, v ? sx : px, v ? sy : py, v ? px : sx, v ? py : sy, 19 * z); line(P, 0.9, sx + e * 6 * z, sy, px + e * 6 * z, py, 4 * z); ball(S, lit + 0.06, px + cos(A) * 7 * z, py + sin(A) * 7 * z, 9 * z, 8 * z); }
		h(S, lit - 0.2, 0, 19, 24, 15); h(S, lit + 0.1, e * 7, 20, 18, 5);
		// A sliver of cheek shows when it turns
		if (abs(turn) > 0.2) h(S, lit + 0.08, turn * 12, 3, 25, 14);
		ball(H, t, X + (3 * sin(q) - turn * 3 * cos(q)) * z, Y - 3 * z, 16 * z, 19 * z); h(H, t + 0.14, e * 8, -5, 24, 7, 1.57, 0.4);
		if (kind === 1) { ball(H, t, X + (22 * sin(q) - turn * 6) * z, Y - 24 * z, 9 * z, 8 * z); h(H, t + 0.3, e * 5, -26, 11, 4, 0.4 * e); }
		if (kind === 2) { for (const u of [-9, 0, 9]) h(H, t + u * e * 0.014, u - turn * 3, 15, 48, 11, 1.57 - u * 0.01); }
		if (kind === 5) { for (const u of [-1, 1]) { h(H, t, u * 16, 17, 34, 9, 1.57 - u * 0.2); h(ROSES, 0.7, u * 19, 33, 8, 8); } }
		if (kind === 3) { h(GOLDS, 0.1, 0, -5, 62, 7, 0.03); h(GOLDS, 0.56, 0, -19, 36, 24, 0); h(ROSES, 0.55, 0, -12, 37, 6, 0.02); h(GOLDS, 0.72, 0, -8, 66, 7, 0.03); h(GOLDS, 0.94, -12, -11, 38, 3.4, -0.02); h(GOLDS, 0.9, -8, -28, 20, 5, -0.2); }
		if (kind === 4) { h(BLUES, 0.3, 0, -12, 35, 17, 0); h(BLUES, 0.7, e * 7, -19, 18, 4.5, 0.3 * e); }
		// Hair catches the light
		if (kind < 3) h(H, 0.94, e * 15, -5, 27, 4.4, 1.57 - e * 0.1, -0.5 * e);
	});
	if (n === 'kin') { const a = -0.5 + 0.5 * sin(o.T * (2 + done * 10 + o.think * 4)); hit(BARKS, 0.5, x + 178 * k, y - 14 * k, 40 * k, 9 * k, a, 1, 0.5); }
	o.dabs(take(), 1);
}
// Strings of lamps: a wire that sags, bulbs, and a paper lantern now and then
function strings(o, room, th, done) {
	const L = o.left, all = [[max(L + 20, 110), phone ? 500 : 330, max(L + room * 1.04, 700), phone ? 470 : 262, 120, 10], [W - 800 * z, phone ? 480 : 250, W - 20, 250, 74, 9]];
	if (room > 560) all.push([190, 300, L + room * 0.86, 520, 90, 9]);
	all.forEach(([x0, y0, x1, y1, sag, n], j) => {
		const P = (t) => [lerp(x0, x1, t) + 5 * sin(swing + t * 5 + j) * (1 + th * 2), lerp(y0, y1, t) + 4 * sag * t * (1 - t) + 4 * sin(swing * 1.3 + t * 7 + j * 2) * (1 + th * 2)];
		many(n * 3, (i) => { const a = P(i / n / 3), b = P((i + 1) / n / 3); line(BARKS, dark ? 0.2 : 0.1, ...a, ...b, 2.4, 0.5); }); o.dabs(take());
		const k = j > 1 ? 0.75 : 1.1;
		many(n, (i) => {
			// A wave of light runs along while the AI thinks
			const [x, y] = P((i + 0.5) / n), w = th * max(0, sin(o.T * 2.6 - i * 0.75 - j)) ** 2, v = clamp((dark ? 0.5 : 0.12) - th * 0.2 + w * 1.1 + o.write * 0.14 + done * 0.5 + 0.04 * sin(o.T * 2 + i * 3), 0, 1);
			if (i % 3 === 1) { const s = (0.76 + w * 0.5) * k; o.draw('lamp', 8, x, y, 0.06 * sin(swing * 1.4 + i), s, 60, 28); glow(o, x, y + 36 * s, (0.8 + v * 0.7) * k, v * 0.95); return; }
			hit(BARKS, 0.1, x, y + 4 * k, 13 * k, 8 * k, 1.57); for (const e of [1, 0.6]) hit(GLOWS, 1 - e * 0.64 + v * 0.45, x, y + 17 * k, 21 * k * e * (1 + w), 16 * k * e * (1 + w), 1.57); o.dabs(take());
			glow(o, x, y + 17 * k, (0.42 + v * 0.6) * k, v * 1.1);
		});
	});
}
// Paper lanterns rise on both sides when an answer is done
function rise(o, room) {
	if (o.since > 17) return;
	many(LANTERNS, (i) => {
		const t = (o.since - hash(i, 2) * 4) / 11; if (t < 0 || t > 1) return;
		const l = i % 2, u = hash(i, 5), s = 0.75 + hash(i, 7) * 0.75, x = (l ? o.left + room * (0.1 + u * 0.8) : lerp(min(W - 300, max(o.hi - 60, W * 0.72)), W - 60, u)) + 26 * sin(o.T * 0.6 + i * 2), y = 1080 - t * 1250 * (0.8 + hash(i, 9) * 0.3), a = smooth(0, 0.08, t) * smooth(1, 0.82, t);
		glow(o, x, y, s * 2, a * (dark ? 0.8 : 0.36)); o.draw('lamp', 8, x, y, 0.08 * sin(o.T + i), s, 60, 64, a);
	});
}
