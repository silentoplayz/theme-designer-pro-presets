/**
 * Title: Observatory
 * Description: An observatory above a sea of clouds, in pixel art: the Milky Way at night, early morning in Light. The dome turns while the AI thinks, a constellation is drawn while it writes, and a shooting star falls when it is done.
 */

/* ───── CONFIGURABLE VARIABLES ───── */
const PIXEL         = 5;      // size of one pixel of the picture on a large screen (4-6)
const SPEED         = 1;      // speed of the clouds, birds and lamps (0-3)
const STAR_TURN     = 50;     // minutes the stars take for one turn around the pole (5-240)
const STARS         = 1000;   // stars at night, those out of sight too (0-1400)
const MILKY_WAY     = 1;      // strength of the Milky Way (0-1.3)
const VILLAGE_GLOW  = 1;      // light of the hidden village in the clouds (0-1)
const METEOR_EVERY  = 55;     // average seconds between shooting stars; 0 for none (0-300)
const BIRDS         = 6;      // birds in the morning (0-9)
const FOLLOW_AI     = true;   // the dome and the constellation follow what the AI does
const FIGURE        = 0;      // which one: 0 a new one each time, 1 whale, 2 fox, 3 ship, 4 key, 5 cup (0-5)
const TEXT_SHADE    = 0.75;    // how much the picture is quieted behind the text, with Calm Chat on (0-0.9)
const CENTER_CALM   = 0.3;    // how much more it is quieted, with Calm Chat on (0-1)
const FOLLOW_THEME  = true;   // take the lamps and the constellation from the theme's accents
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text shade and Center calm say
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ──────────────────── */

const { round,max,min,abs,sin,cos,floor,hypot,sqrt,exp,random } = Math;
const MAXSTARS = 1400,clamp = (v,a,b) => max(a,min(b,v));
const smooth = (a,b,x) => { const k = clamp((x-a)/(b-a),0,1); return k*k*(3-2*k); };
const list = (s) => s.match(/.{6}/g).map((c) => '#' + c);
// Ramps go from shadow to light, and the light comes from the left
const NIGHT = {
	sky: list('0b10330d143c101a47132253172c601c386d2346792d56843c678d5177926d8597'),
	cool: list('142158193a76245a923586a856b2c49addd9effff4'),
	warm: list('1c1d563c2b755f3b889a5092d67a94f2b088ffe9bd'),
	ridges: [list('315082406292577ca68fb0c6'),list('21376b2c487b41649490aec6'),list('1726552033653451837c98ba')],
	clouds: [list('324d8840629350789f6e9ab592bdc9b9dcd8'),list('283d7a3450904966a5668abb8eb2cfb8d4de'),list('1c2a642638783850925169a67d90c6a9b9de'),list('1019461828592138702f4a864862997184b4')],
	hill: list('0e1538141d461c2956283a693b5480'),pine: list('090f2b0e183915264a1f3a5e32587a'),
	dome: list('2b35704150925f6eb28795d3b1c0ead8e4fbf7fbff'),tube: list('1c235037427e6c7bb8b9c6eaf3f7ff'),
	slit: list('a8482fd9743af7a548ffce6cffeeb4'),lens: list('1b4a783fa7bdc9fff4'),path: list('4a467277638ab98a86'),roof: list('232a5c37407a58639e'),brass: '#e0a050'
};
const MORNING = {
	sky: list('82b6e296c3e8a8cfecb9daf0c9e2f2d9e9f3e8eff0f4f0e9fbecdcfee4cdffdabaffcfab'),
	cool: [],warm: list('ffc987ffd89affe6b4fff9e0'),
	ridges: [list('a9c1deb9cde4d4dfebfff4ea'),list('8dabd0a2bbdac4d2e4fff0e2'),list('7596c08dabcdb0c4dbfbe6d8')],
	clouds: [list('cbd9ebdbe4f0ece9eefbeee6fff7eeffffff'),list('bdd1e9d2dff0e6e8f1f9ede7fff6ecffffff'),list('b0c8e6c8d9efdfe5f2f6ece9fff4e7ffffff'),list('a5c1e3c0d4eed9e3f3f3ecedfff3e6ffffff')],
	hill: list('3f6f805285906fa0989bbf9edcdba6'),pine: list('1f485f2d5f723f787c5f9487a8c69a'),
	dome: list('6585b485a2ccabc1dfcddbeeeaf1f9fffcf4ffffff'),tube: list('3c53785b759c8ea6c6d0dceaffffff'),
	slit: list('2f44683d557c4f6a926a84a88ba2c0'),lens: list('2f6f9869b6d0f0ffff'),path: list('b9a584d8c49cf6e5bd'),roof: list('9c4f50c4685cea9a7c'),brass: '#c98a3c'
};
const nums = (t) => t.split(' ').map((p) => p.split(',').map(Number));
// Each figure: lines through points on a field of 100 by 70
const FIGURES = [
	'2,12 14,26 20,6|14,26 34,27 60,17 84,23 97,38 84,51 58,55 34,44 14,26|58,55 48,68|84,36|78,21 78,9 70,3|78,9 87,3',
	'50,68 12,37 18,3 38,21 62,21 82,3 88,37 50,68|12,37 35,48 50,68 65,48 88,37|36,36|64,36',
	'6,48 94,48 78,65 22,65 6,48|48,48 48,2 82,40 48,40|48,10 16,40 48,40|48,2 60,6',
	'36,34 31,22 20,17 9,22 4,34 9,46 20,51 31,46 36,34 66,34 80,34 95,34 95,50|80,34 80,47|66,34 66,43',
	'16,24 70,24 64,55 24,55 16,24|69,29 88,30 85,46 66,48|6,64 82,64|32,16 37,9 32,2|52,16 57,9 52,2'
].map((s) => s.split('|').map(nums));

let canvas,ctx,buf,g,w = 0,h = 0,dpr = 1,cell = 5,W = 0,H = 0,last = 0,held = 0,time = 0,turn = 0;
let reduced = false,column = null,theme = null,dark = true,P = NIGHT,lamp,ink,inkStar;
const C = {};  // the same colors as numbers
let sky,land,front,shade,strips,glow,halo,scope;
let R = 50,cx = 0,cy = 0,base = 0,margin = 0,drawn = 0;
const arr = () => new Float32Array(MAXSTARS),sr = arr(),sx = arr(),sy = arr(),sk = new Uint8Array(MAXSTARS);
const STARCOLORS = list('6f86c4a9bdeaf3f6ffffd9a09fe6eeffb3c4');
const lamps = [],dome = { az: -.62,el: .8,open: 1 };
const fig = { at: -1,edges: [],n: 0,p: 0,want: 0,a: 0,shine: -1,x: 0,y: 0,s: 1,state: 'idle',tx: 0,ty: 0 };
const met = { on: false,x: 0,y: 0,t: 0,wait: 14 };
const alpha = (a) => { g.globalAlpha = a; },blend = (b) => { g.globalCompositeOperation = b; };
const dab = (x,y,a,b) => g.fillRect(x,y,a,b), put = (c,x,y) => g.drawImage(c,x,y);
const middle = () => column?column.x:w/2;

function seeded(n) { let s = n; return () => (s = (s*16807)%2147483647)/2147483647; }
const pack = (hex) => { const n = parseInt(hex.slice(1,7),16); return (255 << 24 | (n & 255) << 16 | (n>>8 & 255) << 8 | n>>16 & 255) >>> 0; };
const packs = (a) => a.map?a.map(packs):pack(a);
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map((v) => (v+.5)/16-.5);
const bayer = (x,y) => BAYER[(y&3)*4+(x&3)];
// A color of a ramp for v from 0 to 1, dithered
const pick = (ramp,v,x,y,soft) => ramp[clamp(round(v*(ramp.length-1)+bayer(x,y)*(soft===undefined?1:soft)),0,ramp.length-1)];
const hash = (x,y) => { let n = Math.imul(x,374761393)+Math.imul(y,668265263) | 0; n = Math.imul(n ^ n >>> 13,1274126177); return ((n ^ n >>> 16) >>> 0)/4294967296; };
function noise(x,y) {
	const i = floor(x),j = floor(y),u = smooth(0,1,x-i),v = smooth(0,1,y-j);
	const a = hash(i,j),b = hash(i+1,j),c = hash(i,j+1),d = hash(i+1,j+1);
	return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
const fbm = (x,y) => noise(x,y)*.5+noise(x*2.1+7,y*2.1)*.27+noise(x*4.3,y*4.3+3)*.15+noise(x*8.7,y*8.7)*.08;

function sheet(a,b) {
	const c = new OffscreenCanvas(max(1,a),max(1,b)),q = c.getContext('2d'),img = q.createImageData(c.width,c.height);
	return { c,q,img,w: c.width,h: c.height,px: new Uint32Array(img.data.buffer),done() { q.putImageData(img,0,0); return c; } };
}
const dot = (s,x,y,c) => { x = round(x); y = round(y); if (x>=0 && y>=0 && x<s.w && y<s.h) s.px[y*s.w+x] = c; };
// Paints a rectangle: `f` gives the color of a place, or 0 to leave it
const area = (s,x0,y0,x1,y1,f) => { for (let y = round(y0); y<=y1; y++) for (let x = round(x0); x<=x1; x++) { const c = f(x,y); if (c) dot(s,x,y,c); } };
const box = (s,x,y,a,b,c) => area(s,x,y,x+a-1,y+b-1,() => c);

// How much text lies over a place, 0 to 1: nearly everywhere in a narrow window
function band(x,mid,end = 690) {
	return max(.94-smooth(1560,1900,w),1-smooth(430,end,abs(x*cell/dpr-mid)));
}

function paintSky() {
	const s = sheet(W,H),{ cool,warm } = C,ramp = C.sky,hz = H*.75;
	const ax = W*.03,ay = H*.8,bx = W*.285,len = hypot(bx-ax,ay),ux = (bx-ax)/len,uy = -ay/len,wide = clamp(W*.055,14,32);
	const sunX = W*.13,sunY = H*.55,sunR = clamp(margin*.15,11,25);
	const calm = new Float32Array(W).map((v,x) => band(x,w/2));
	area(s,0,0,W-1,H-1,(x,y) => {
		const v = clamp(y/hz,0,1),b = bayer(y,x),q = calm[x];
		if (!dark) {
			const q = band(x+(fbm(x/50,y/14)-.5)*70,W*cell/dpr/2,1350);
			const d = hypot(x-sunX,y-sunY),ring = 1-(d-sunR)/(sunR*3.6);
			if (d<=sunR) return warm[3];
			if (ring>0 && ring+b*.5>.42) return warm[ring+b*.3>.84?2:ring+b*.3>.6?1:2];
			const wisp = smooth(.5,.72,fbm(x/60+y/30,y/8))*.3*(1-v);
			return pick(ramp,.05+q*.3+v*(.95-q*.3)+wisp,x,y);
		}
		const along = (x-ax)*ux+(y-ay)*uy,off = -(x-ax)*uy+(y-ay)*ux+(fbm(along/40,3)-.5)*26;
		const n = fbm(x/17,y/17),fine = fbm(x/7+40,y/7),core = exp(-off*off/(wide*wide*.35));
		let m = exp(-off*off/(wide*wide*1.7))*(.3+n*.62+(fine-.5)*.7)+core*.34;
		// The dark lane through its middle, with arms
		const lane = abs(off+4+(fbm(along/20+9,8)-.5)*36)/wide;
		m -= .55*(1-smooth(.04,.4,lane))*smooth(.28,.55,fine+n*.3)*core+.24;
		m *= 1.3*MILKY_WAY*(1-q*.72)*(.62+.38*smooth(hz,H*.4,y));
		const d = hash(x+11,y+5),rosy = fbm(x/30+5,y/30+2)+core*.2+b*.1>.56;
		if (d<(m+.1)*.05*(1-q) && m>0) return d<.012?cool[6]:d<.022?warm[5]:cool[4];
		return m>.02?pick(rosy?warm:cool,m,x,y):pick(ramp,v**1.5,x,y);
	});
	return s.done();
}

// Mountains: three rows of peaks with a lit and a shady side
function paintLand() {
	const s = sheet(W,H),rand = seeded(1234);
	for (let l = 0; l<3; l++) {
		const ramp = C.ridges[l],foot = H*.87,step = [44,34,24][l];
		for (let at = -10; at<W+30; at += step*(.6+rand()*.7)) {
			const px = round(at),side = smooth(.1,.9,abs(px/W-.5)*2),tall = H*[.2,.17,.12][l]*(.55+.35*rand()+.55*side*rand())+H*[.13,.1,.07][l];
			const top = foot-tall,left = .8+rand()*.3,right = .75+rand()*.3,k = px*.37;
			area(s,px-tall*1.2,top,px+tall*1.2,foot,(x,y) => {
				const d = y-top,rough = (fbm(y/7+k,x/15)-.5)*10*min(1,d/8),e = x-px+rough;
				if (e<-d*left || e>d*right) return 0;
				const spine = (fbm(y/10+k,5)-.5)*22*min(1,d/14)+d*.12,rib = (fbm((x+y*(x-px<spine?.8:-.8))/6+k,y/30)-.5)*1.1;
				const snow = d<tall*.24+fbm(x/4,k)*15-7 && l<2;
				if (x-px<spine+1) return snow?ramp[3]:pick(ramp,.5+rib*.5,x,y,.5);
				return snow?pick(ramp,.58+rib*.3,x,y,.5):pick(ramp,.06+rib*.4+d/tall*.15,x,y,.5);
			});
		}
	}
	return s.done();
}

// A row of clouds that meets itself at its ends: heaps of small puffs, lit at their tops
function paintClouds(l) {
	const tall = round(H*.34),long = W+90,s = sheet(long,tall),ramp = C.clouds[l],rand = seeded(311+l*977);
	const unit = [11,15,20,24][l]*clamp(H/260,.75,1.15),heaps = [];
	area(s,0,unit*2.6,long,tall,() => ramp[0]);
	for (let x = 0; x<long; x += unit*(.8+rand()*.9)) heaps.push([x,unit*(1.9+rand()*1.5),unit*(1.6+rand()*2.2),unit*(.7+rand()*.8)]);
	heaps.sort((a,b) => a[1]-b[1]);
	for (const [hx,hy,wide,high] of heaps) for (let i = 0; i<20; i++) {
		const t = (i*.618%1)*2-1,up = (1-t*t)*(1-i/20),r = high*(.3+rand()*.32)*(1.15-abs(t)*.5),px = round(hx+t*wide),py = round(hy-up*high+i/20*high*.5);
		area(s,px-r*1.3,py-r,px+r*1.3,py+r,(x,y) => {
			const a = (x-px)/r/1.3,b = (y-py)/r,d = a*a+b*b;
			if (d>1) return 0;
			const v = .64-(y-hy+high)/high*.34-a*.24-b*.42+(d>.72 && b<-.2?.1:0);
			if (y<tall && y>=0) s.px[y*long+((x%long)+long)%long] = pick(ramp,v,x+400,y,.8);
			return 0;
		});
	}
	return { c: s.done(),y: round(H*[.725,.77,.84,.965][l]-unit*1.2),v: [.5,.9,1.5,2.4][l],x: l*57 };
}

let rand;
function pine(s,x,foot,tall) {
	const ramp = C.pine;
	const tier = max(4,round(tall/8));
	box(s,x-(tall>40?1:0),foot-4,tall>40?3:2,8,ramp[0]);
	for (let y = 0; y<tall-3; y++) {
		const t = y/tall,ph = (y%tier)/tier,half = y<3?0:tall*.21*(.1+t*.95)*(.5+.5*ph)+rand()*1.4;
		for (let i = -round(half); i<=half; i++) dot(s,x+i,foot-tall+y,pick(ramp,.3-i/(half+1)*.42+ph*.25+rand()*.25,x+i,y,.5));
	}
}

// What stands in front: the ridge with the observatory, its path, and the pines
function paintFront() {
	const s = sheet(W,H),{ hill,path,roof,slit } = C,walls = C.dome;
	rand = seeded(90210);
	const gold = pack(lamp),lit = dark?gold:slit[1],dh = H-base;
	lamps.length = 0;
	const pane = (x,y,a,b,strength) => {
		box(s,x-1,y-1,a+2,b+2,walls[1]);
		box(s,x,y,a,b,lit);
		if (a>3) box(s,x+2,y,1,b,walls[1]);
		box(s,x,y+(b>>1),a,1,walls[1]);
		lamps.push([x+2,y+3,strength,lamps.length]);
	};
	const top = (x) => {
		const d = (cx-x)/R,n = (fbm(x/11,2)-.5)*7;
		return d<1.85?base+n*.3*smooth(1.1,1.3,abs(d)):base+Math.pow(d-1.85,1.25)*R*.46+n*smooth(1.85,2.3,d);
	};
	const ledge = (x) => H*.84+Math.pow(max(0,x)/(margin*.9+12),2.2)*H*.17+(fbm(x/10,7)-.5)*8;
	const ground = (f,from,to) => {
		for (let x = max(0,from); x<min(W,to); x++) {
			const t = round(f(x)),up = f(x+2)-f(x-2);
			area(s,x,t,x,H,(_,y) => {
				const k = y-t,crag = fbm((x+k*.7)/9,y/6+20);
				return pick(hill,k<2?.95-k*.2:.62-k/dh*.55+(crag-.48)*1.6-up*.05,x,y,.7);
			});
		}
	};
	for (const [d,t] of nums('1.78,.5 1.56,.72 1.1,.95 -1.1,.95')) pine(s,round(cx-d*R),base+3,round(R*t));
	ground(top,floor(cx-R*4.5),W);
	// The path, from the door down to the clouds, wider toward the viewer
	const pathX = (k) => cx-R*(.34+k*1.1+sin(k*5.6)*.3*(.4+k*.6));
	for (let y = base; y<H; y++) {
		const k = (y-base)/dh,x0 = pathX(k),half = 2.5+k*7;
		area(s,x0-half,y,x0+half,y,(x) => abs(x-x0)>half-1?path[0]:pick(path,.85-k*.5+(hash(x,y)-.5)*.5,x,y));
	}
	// The round wall under the dome, with its windows and its door
	const dw = round(R*.98),tall = base-cy,doorX = round(cx-R*.34),doorY = base-round(tall*.56);
	area(s,cx-dw,cy,cx+dw,base-1,(x,y) => {
		const n = (x-cx)/dw,j = y-cy;
		return pick(walls,.64-n*.44-max(0,abs(n)-.8)*1.2-((j>4 && j<7) || j>=tall-3?.25:0),x,y,.7);
	});
	box(s,cx-dw-2,cy,dw*2+5,2,walls[5]);
	box(s,cx-dw-2,cy+2,dw*2+5,1,walls[1]);
	for (const d of [-.74,.14,.48,.78]) pane(round(cx+d*R),cy+round(tall*.4),abs(d)>.7?3:5,7,.3);
	box(s,doorX-5,doorY-1,10,base-doorY+1,walls[1]);
	box(s,doorX-3,doorY-2,6,1,walls[1]);
	box(s,doorX-4,doorY,8,base-doorY,dark?slit[3]:roof[0]);
	box(s,doorX,doorY,1,base-doorY,dark?slit[1]:roof[1]);
	lamps.push([doorX,doorY+7,.7,0]);
	// The keeper's cottage
	const hw = round(R*.25),hx = round(cx-R*1.3),hy = base-round(R*.26);
	area(s,hx-hw,hy,hx+hw,base+1,(x,y) => pick(walls,.62-(x-hx)/hw*.22,x,y,.6));
	box(s,hx+4,hy-round(R*.32),3,9,roof[0]);
	for (let j = 0; j<=R*.24; j++) { const e = hw+3-floor(j*.75); area(s,hx-e,hy-j,hx+e,hy-j,(x,y) => pick(roof,.6-(x-hx)/e*.5-(j%3?0:.3),x,y,.5)); }
	pane(hx-7,hy+4,5,5,.6);
	pane(hx+3,hy+4,5,5,.5);
	// Lamps beside the path
	for (let i = 0; i<4; i++) {
		const k = .17+i*.16,y = round(base+k*dh),x = round(pathX(k)+(i%2?7+k*9:-6-k*9)),t = 6+round(k*5);
		box(s,x,y-t-4,1,t+4,hill[0]);
		box(s,x-1,y-t-4,3,4,hill[0]);
		box(s,x-1,y-t-3,3,3,gold);
		lamps.push([x,y-t-2,1,2+i]);
	}
	for (const [d,t,f] of nums('2.2,.5,.3 1.95,.42,.14 -.66,.5,.56 -.95,.78,.5')) pine(s,round(cx-d*R),round(max(top(cx-d*R),base+dh*f)+2),round(R*t));
	// The pines on the left, tall ones at the edge
	ground(ledge,0,floor(margin+20));
	const big = clamp(margin*.5,34,84);
	for (const [d,t,f] of nums('.3,.7,0 .47,.5,0 .13,.95,2 .62,.36,2 .03,.75,5 .22,.55,9 .4,.38,8 .54,.28,7')) pine(s,round(margin*d)+2,round(ledge(margin*d)+3+f),round(big*t));
	return s.done();
}

function paintVillage() {
	const c = P.roof,x = round(max(margin*.68,W*.15)),y = round(H*.825),wall = P.clouds[3],r = (a,b,d,e,f) => { g.fillStyle = f; dab(x+a,y+b,d,e); };
	for (let i = 0; i<14; i++) { const e = (i+3)>>2; r(-e,-35+i,e*2+1,1,c[i%4?1:0]); }
	r(-3,-21,7,32,wall[2]);
	r(-3,-21,2,32,wall[4]);
	r(0,-17,2,4,lamp);
	for (const [a,b] of [[-38,-3],[-22,-9],[11,-11],[26,-5]]) {
		for (let i = 0; i<7; i++) r(a+6-i,b+i,i*2+2,1,i?c[1]:c[2]);
		r(a+1,b+7,12,20,wall[2]);
		r(a+3,b+9,2,3,lamp);
		r(a+8,b+9,2,3,lamp);
	}
}

// A round light in steps
function light(rx,ry,colors,strength) {
	const s = sheet(rx*2,ry*2),ramp = colors.map((c) => pack(c) & 0xffffff);
	area(s,0,0,s.w,s.h,(x,y) => {
		const k = floor(5-5*hypot((x-rx+.5)/rx,(y-ry+.5)/ry)+bayer(x,y)*.9);
		return k>0?(ramp[min(ramp.length,k)-1] | round(255*min(1,strength*k/4)) << 24) >>> 0:0;
	});
	return s.done();
}

function build() {
	const c = FOLLOW_THEME && theme && theme.colors;
	P = dark?NIGHT:MORNING;
	for (const k in P) C[k] = packs(P[k]);
	lamp = !dark ? '#ffd98a' : c?c.accent : '#ffcf70';
	ink = c?c.accent3:dark ? '#6fd6dc' : '#1f6788';
	inkStar = dark ? '#fffbe6' : c?c.accent : '#9a5212';
	cell = max(1,round(clamp(w<700?3:h<1000?PIXEL-1:PIXEL,3,8)*dpr));
	W = Math.ceil(canvas.width/cell);
	H = Math.ceil(canvas.height/cell);
	// Placed by the window alone, so it stands still from page to page
	margin = max(24,(w/2-464)*dpr/cell);
	R = round(clamp(margin*.29+8,28,56));
	cx = round(W-max(R*1.08,margin*.41));
	base = round(H*.81);
	cy = base-round(R*.5);
	buf = new OffscreenCanvas(W,H);
	g = buf.getContext('2d');
	sky = paintSky();
	land = paintLand();
	front = paintFront();
	strips = [0,1,2,3].map(paintClouds);
	glow = light(round(W*.16),round(H*.13),dark?list('8a4a86c8627ef0925fffc86e'):list('ffe7c8fff0d8ffffff'),dark?.62:.5);
	halo = light(11,11,dark?['#a85a4a', '#e08a4a',lamp]:['#fff0c0', '#ffe6a0'],dark?.5:.25);
	paintShade();
	const rand = seeded(4242),far = hypot(W*.82,H);
	for (let i = 0; i<MAXSTARS; i++) {
		const a = rand()*6.2832,r = sqrt(rand())*far,k = rand();
		sx[i] = cos(a)*r; sy[i] = sin(a)*r; sr[i] = rand()*6.28;
		sk[i] = (k<.42?0:k<.74?1:k<.86?2:k<.91?3:k<.96?4:5)+(i%37===3?8:0);  // 8: a large one
	}
	scope = sheet(R*4,R*3);
	drawn = 0;
	dome.open = dark || fig.state !== 'idle' ? 1:0;
	const wide = clamp(margin*.74,62,128);
	fig.s = wide/100;
	fig.x = round(W-max(wide+5,margin*.5+wide/2));
	fig.y = round(max(13,(cy-R*1.3)*.5-wide*.35));
}

// Quiets the land behind the text. The sky is quiet there by itself
function paintShade() {
	const s = sheet(W,H),k = (CALM_CHAT ? TEXT_SHADE : 0)+(CALM_CHAT ? CENTER_CALM : 0)*(1-(CALM_CHAT ? TEXT_SHADE : 0)),tone = dark?0x5c160e:0xf7fafc,mid = middle();
	// Its border is ragged and dithered like the clouds, so that no edge shows
	area(s,0,H*.45,W-1,H-1,(x,y) => {
		const left = x*cell/dpr<mid,far = (fbm(x/34,y/13)-.5)*(left?110:36)*smooth(1560,2200,w);
		const v = 1.13*band(x+far,mid,left?900:690)*smooth(H*.45,H*.7,y);
		return (round(clamp(round(v*4+bayer(x,y)),0,4)*k*63.75)<<24|tone)>>>0;
	});
	shade = s.done();
}

// The dome and its telescope, only when they have moved
function drawScope() {
	const { az,el,open } = dome,key = 1e8+round(az*90)+round(el*90)*1000+round(open*30)*1e6;
	if (key===drawn) return;
	drawn = key;
	scope.px.fill(0);
	const oy = R*2.5 | 0,ca = cos(az),sa = sin(az),slot = .17*open;
	// The opening runs from the front over the top: how far beside it a place is, or 9 behind the top
	const beside = (nx,nz) => nx*sa+nz*ca>-.12?abs(nx*ca-nz*sa):9;
	area(scope,R,oy-R,R*3,oy,(x,y) => {
		const nx = x/R-2,ny = (oy-y)/R,z = 1-nx*nx-ny*ny,nz = sqrt(max(0,z)),e = beside(nx,nz),lit = clamp(.18+(ny*.5-nx*.55+nz*.42)*.9,0,1);
		if (z<=0) return 0;
		if (ny>.1 && e<.26) {
			if (e<max(slot,.018)) return open<.1?C.dome[0]:pick(C.slit,1.02-ny*.62-e/slot*.3,x,y,.8);
			return pick(C.dome,lit+(e>.225?-.3:e<slot+.03?.25:.1),x,y,.5);
		}
		const rib = ((Math.atan2(nx,nz)-az)/.3927%1+1)%1;
		return pick(C.dome,lit-(rib*.3927*R*nz<1.05?.14:0)-(oy-y===round(R*.09)?.2:0),x,y,.75);
	});
	const dx = sa*cos(el),dy = -sin(el),flat = hypot(dx,dy),ux = dx/flat,uy = dy/flat,out = R*(.95+.72*smooth(.3,1,open))*flat,hw = R*.115,hood = out-R*.3,deep = sqrt(max(0,1-flat*flat));
	if (open>.3) area(scope,0,0,R*4-1,oy-1,(px,py) => {
		const x = px-R*2,y = py-oy,s = x*ux+y*uy,t = y*ux-x*uy,k = s>hood?hw*1.32:hw,e = t/k,q = s+sqrt(max(0,1-e*e))*k*deep,n = (x*x+y*y)/R/R;
		if (abs(t)>k || s<R*.06) return 0;
		// Inside the dome it shows through the opening only
		if (s<R*flat && n<1 && beside(x/R,sqrt(1-n))>slot) return 0;
		const end = (s-out)/(hw*1.32*max(.25,deep)),r = end*end+e*e;
		if (r<1) return r>.62?C.tube[4]:pick(C.lens,.5-e*.4-end*.3,px,py,.5);
		return s>out?0:abs(q-hood)<1.3 || abs(q-R*flat*1.08)<1.1?C.brass:pick(C.tube,.6-e*.5,px,py,.6);
	});
	scope.done();
}

function newFigure() {
	fig.at = FIGURE>0?min(5,FIGURE)-1:(fig.at+1+floor(random()*(fig.at<0?5:4)))%5;
	fig.edges = [];
	for (const l of FIGURES[fig.at]) for (let i = 0; i<max(1,l.length-1); i++) fig.edges.push([l[i],l[i+1] || l[i]]);
	fig.n = fig.edges.length;
	fig.p = fig.want = 0;
	fig.a = 1;
	fig.shine = -1;
}

function star(x,y,size,color) {
	const a = g.globalAlpha;
	g.fillStyle = color;
	dab(x,y,1,1);
	for (let i = 1; i<=size; i++) {
		alpha(a*(i>1?.35:.7));
		dab(x-i,y,i*2+1,1);
		dab(x,y-i,1,i*2+1);
	}
	alpha(a);
}

function drawFigure(dt) {
	if (fig.a<=0) return;
	const done = fig.state === 'idle',s = fig.s;
	if (fig.state === 'writing') fig.want = min(1,fig.want+dt*.012);
	fig.p = min(fig.n,fig.p+min(fig.want*fig.n-fig.p,dt*(done?9:1.5)));
	let shine = 0;
	if (fig.shine>=0 && fig.p>=fig.n-.01) {
		const was = fig.shine;
		fig.shine += dt;
		shine = smooth(0,1,fig.shine)*(1-smooth(1.4,3.6,fig.shine));
		if (was<1.5 && fig.shine>=1.5 && !reduced) fall(fig.x+92*s,6);
		fig.a = 1-smooth(5,17,fig.shine);
	} else if (done && fig.shine<0) fig.a = max(0,fig.a-dt/4);
	g.fillStyle = ink;
	alpha(fig.a*(.76+shine*.24));
	for (let i = 0; i<fig.p; i++) {
		const [a,b] = fig.edges[i],k = min(1,fig.p-i),x = fig.x+a[0]*s,y = fig.y+a[1]*s,dx = (b[0]-a[0])*s,dy = (b[1]-a[1])*s,n = max(1,round(max(abs(dx),abs(dy))));
		for (let j = 3; j<=n*k-(k<1?0:3); j++) dab(round(x+dx*j/n),round(y+dy*j/n),1,1);
		fig.tx = x+dx*k;
		fig.ty = y+dy*k;
	}
	for (let i = 0; i<fig.p; i++) for (let e = 0; e<2; e++) {
		const q = fig.edges[i][e],tip = e && fig.p<i+1;
		alpha(fig.a*(.85+.15*sin(time*1.6+i*2)));
		star(round(tip?fig.tx:fig.x+q[0]*s),round(tip?fig.ty:fig.y+q[1]*s),tip?1:shine>.35?3:(i+e)%3?1:2,inkStar);
	}
	alpha(1);
}

function fall(x,y) { met.on = true; met.x = x; met.y = y; met.t = 0; }
function drawMeteor(dt) {
	if (!met.on) {
		if (METEOR_EVERY>0 && !reduced && dark && (met.wait -= dt)<=0) {
			met.wait = METEOR_EVERY*(.5+random());
			fall(random()<.5?margin*(.55+random()*.5):W-margin*random()*.5,4+random()*H*.15);
		}
		return;
	}
	met.t += dt;
	const k = met.t/1.5,head = (2-k)*k*84;
	if (k>=1) { met.on = false; return; }
	for (let i = 0; i<30 && i<head; i++) {
		alpha(smooth(0,.12,k)*(1-smooth(.55,1,k))*(1-i/30));
		g.fillStyle = i<12?inkStar:ink;
		dab(round(met.x-head+i),round(met.y+(head-i)*.55),2,i<5?2:1);
	}
	alpha(1);
}

function drawStars() {
	const px = W*.82,py = H*.2,ca = cos(turn),sa = sin(turn),mid = middle()*dpr/cell,near = (w<1900?w:500)*dpr/cell;
	for (let c = 0; c<6; c++) {
		g.fillStyle = STARCOLORS[c];
		for (let i = 0; i<min(STARS,MAXSTARS); i++) {
			if ((sk[i] & 7)!==c) continue;
			const x = floor(px+sx[i]*ca-sy[i]*sa),y = floor(py+sx[i]*sa+sy[i]*ca);
			if (x<0 || y<0 || x>=W || y>H*.68 || (abs(x-mid)<near && (c>1 || i%3 || sk[i]>7))) continue;  // few and dim behind the text
			if (sk[i]>7) { alpha(.8+.2*sin(time*1.1+sr[i])); star(x,y,2,STARCOLORS[c]); alpha(1); }
			else if (c<2 || sin(time*.7+sr[i])>-.9) dab(x,y,1,1);
		}
	}
}

function drawBirds() {
	g.fillStyle = '#4b6488';
	const lead = (time*3.2+W*.3)%(W+120)-40;
	for (let i = 0; i<(w<700?0:BIRDS); i++) {
		const x = round(lead-i*11-(i%3)*4),y = round(H*.3+(i%2?i*4:-i*3.4)+sin(time*.5+i)*3+sin(lead/60)*12),up = sin(time*.6+i)>.2?1:round(sin(time*3.4+i*1.9)*1.6);
		alpha(1-.65*band(x,middle()));
		dab(x,y,2,1);
		for (const a of [2,4]) { const b = a>2?up:Math.sign(up); dab(x-a,y-b,2,1); dab(x+a,y-b,2,1); }
	}
	alpha(1);
}

function moveDome(dt) {
	let az = -.62,el = .8,pace = .8;
	const busy = fig.state !== 'idle';
	if (busy && !reduced) {
		if (fig.state === 'writing' && fig.a>0 && fig.p>0) {  // it looks at the star being drawn
			const dx = fig.tx-cx,dy = cy-fig.ty,d = hypot(dx,dy) || 1;
			el = clamp(Math.asin(clamp(dy/d,0,1))*.88,.5,1.12);
			az = Math.asin(clamp(dx/d/cos(el)*.9,-.93,.78));
		} else { az = -.15+sin(time*.62)*.95; el = .82+sin(time*1.07)*.24; pace = 1.8; }
	}
	const k = 1-exp(-dt*pace);
	dome.az += (az-dome.az)*k;
	dome.el += (el-dome.el)*k;
	dome.open += ((dark || busy || fig.a>.5?1:0)-dome.open)*(1-exp(-dt*1.3));
}

function follow(d) {
	if (!FOLLOW_AI) return;
	const was = fig.state;
	fig.state = d.state === 'idle' || d.state === 'writing' ? d.state : 'thinking';
	if (fig.state === 'writing') {
		if (was === 'idle' || fig.a<=0 || fig.shine>=0) newFigure();
		fig.want += (1-fig.want)*(1-exp(-(d.chars || 0)/650));
		if (fig.want>.985) fig.want = 1;
	} else if (fig.state === 'idle' && was !== 'idle' && d.ended === 'done' && fig.a>0) { fig.want = 1; fig.shine = 0; }
}

function strip(l) {
	const s = strips[l],x = -floor((s.x+time*s.v*.7)%s.c.width);
	put(s.c,x,s.y);
	if (x+s.c.width<W) put(s.c,x+s.c.width,s.y);
}

function frame(now) {
	requestAnimationFrame(frame);
	if (now-held<(fig.state !== 'idle' || met.on?30:48)) return;
	held = now;
	const dt = last?min((now-last)/1000,.1):0;
	last = now;
	time = (time+dt*(reduced?.25:1)*SPEED)%62831.85;
	turn = (turn-dt*.10472/STAR_TURN*(reduced?.3:1))%6.2832;
	put(sky,0,0);
	if (dark) drawStars(); else drawBirds();
	drawMeteor(dt);
	drawFigure(dt);
	put(land,0,0);
	strip(0);
	strip(1);
	alpha(VILLAGE_GLOW*(.93+.07*sin(time*.35)));
	put(glow,round(max(margin*.68,W*.15)-glow.width/2),round(H*.82-glow.height/2));
	alpha(1);
	paintVillage();
	strip(2);
	moveDome(dt);
	drawScope();
	put(front,0,0);
	put(scope.c,cx-R*2,cy-(R*2.5 | 0));
	if (dark) blend('screen');
	for (const l of lamps) {
		alpha(l[2]*(.72+.1*sin(time*(1.1+l[3]*.23)+l[3]*2)));
		put(halo,l[0]-11,l[1]-11);
	}
	blend('source-over');
	alpha(1);
	strip(3);
	if (dark) blend('multiply');
	put(shade,0,0);
	blend('source-over');
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(buf,0,0,W*cell,H*cell);
}

function size(d) {
	w = d.width;
	h = d.height;
	dpr = min(2,d.dpr || 1);
	canvas.width = max(1,round(w*dpr));
	canvas.height = max(1,round(h*dpr));
	build();
}

self.onmessage = (e) => {
	const d = e.data;
	switch (d.type) {
		case 'init':
			canvas = d.canvas;
			ctx = canvas.getContext('2d',{ alpha: false });
			reduced = d.reducedMotion;
			column = d.column;
			theme = d.theme;
			dark = !theme || theme.dark;
			size(d);
			requestAnimationFrame(frame);
			break;
		case 'resize': if (ctx) size(d); break;
		case 'theme': theme = d; dark = d.dark; if (ctx) build(); break;
		case 'motion': reduced = d.reducedMotion; break;
		case 'layout':
			// A page without a chat keeps the last place
			if (d.column && ctx && d.column.x!==middle()) { column = d.column; paintShade(); }
			break;
		case 'activity': follow(d); break;
		case 'mousedown':
			if (ctx && !reduced && !met.on && abs(d.x-middle())>500 && d.y<h*.45) fall(d.x*dpr/cell,d.y*dpr/cell);
	}
};
