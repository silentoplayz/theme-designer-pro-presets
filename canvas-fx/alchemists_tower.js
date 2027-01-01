/**
 * Title: Alchemist's Tower
 * Description: A laboratory in an old tower, in pixel art: night in Dark, morning in Light. A brass sphere turns faster and a small dragon tilts its head while the AI thinks, a flask fills drop by drop while it writes, and shines when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel of the picture, in px (3-8)
const SPEED        = 1;     // how fast everything moves (0-3)
const FIRE         = 1;     // height of the flames (0.3-1.6)
const BUBBLES      = 7;     // bubbles in each flask (0-12)
const SPHERE_TURN  = 1.5;   // turns of the brass sphere in a minute, at rest (0-10)
const FILL_TIME    = 45;    // seconds of writing until the last flask is full (10-180)
const DRAIN_TIME   = 25;    // seconds until it is empty again (5-120)
const SHIFT_TIME   = 30;    // seconds for its liquid to take on all colors (6-120)
const RARE_EVERY   = 45;    // seconds between a shooting star and a smoke ring; 0 for none (0-300)
const DUST         = 26;    // specks of dust in the light of the window (0-60)
const GLOW         = 1;     // strength of the colored light on the walls (0.4-1.5)
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the liquids from the theme's accents
const COLOR_A      = '#ffb44a';  // the liquid in the retort
const COLOR_B      = '#ff5f7e';  // the second liquid
const COLOR_C      = '#35d69a';  // the third liquid
const COLOR_D      = '#a86bff';  // the fourth liquid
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

const{floor,round,max,min,abs,sin,cos,ceil,hypot,exp,sqrt,atan2,PI}=Math;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
let ctx,w,h,dpr,W,H,S,z,held=0,time=0,reduced,theme,dark,state='idle',back,front,warm,halo;
let pl,ox,oy,sc,lampX=0,lampY=0,amb,lamps,st,tub,pipe,heads,shifts,LX,sphereX,END,rHalf,rTop,lively;
let fill=.3,shine=0,puff=-1,turn=.6,turning=1,tilt=2,tiltTo=2,tiltWait=0,heat=0,drip=0,rareWait=20,rare=2,kind=0;
let clamp=(v,a,b)=>max(a,min(b,v));
let smooth=(a,b,x)=>{let k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
let rgb=s=>{let n=parseInt(s.replace('#',''),16);return[n>>16&255,n>>8&255,n&255]};
let short=s=>[...s].map(v=>parseInt(v,16)*17);
// One color for Dark, one for Light
let duo=s=>short(dark?s.slice(0,3):s.slice(3));
let mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
let css=c=>`rgb(${c.map(round)})`;
let hash=(x,y)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
let wave=(x,s)=>{let i=floor(x),k=smooth(0,1,x-i);return hash(i,s)*(1-k)+hash(i+1,s)*k};
let field=(x,y,s)=>{let j=floor(y),k=smooth(0,1,y-j);return wave(x,s+j*31)*(1-k)+wave(x,s+j*31+31)*k};
// Dither
let grain=(x,y)=>(BAYER[(y&3)*4+(x&3)]+.5)/16;
let nap=(v,x,y,n)=>floor(v*n+grain(x,y))/n;

// What things are made of, from shadow to shine
const[WOOD,BRASS,IRON,BRICK,LEAF,SCALE,PAPER,BLUE,RED,TEAL,VIOLET,STONE,,NIGHT,DAY,HILL,MEADOW]='323533843a64c95ec8,423743a73da4fd7ffd,224335556879bbc,523744a54c75ea7,2433545848a4bc7,513923c33e63f95fd8,a88cb9edbfed,23635847b8ad,513824b45d87,2443665988c9,536849a7bcad,65777898abaaccbedc,,11312423724836a58c8bd,5ae8beadedeefecfd9fd8,0121141252483599ce,3554756a58b89bdfff'.split(',').map(s=>(s.match(/.../g)||[]).map(short));

const LIME='bfa49c d8c2ac e8d7ba f4e6cc fbf1de fffaee'.split(' ').map(rgb);

// How far a place is from the text, with the sidebar open or closed
let side=x=>w<1100?0:smooth(-110,30,abs(x*PIXEL-w/2)-(x*2<W?474:594));
function plane(a,b){
	let c=new OffscreenCanvas(a,b),g=c.getContext('2d');return{c,g,img:g.createImageData(a,b),W:a,H:b};
}
let done=()=>{pl.g.putImageData(pl.img,0,0);return pl.c};
function put(x,y,c,a=1){
	if(!a||x<0||y<0||x>=pl.W||y>=pl.H)return;let i=(y*pl.W+x)*4,d=pl.img.data;if(d[i+3]<255){d.set(c,i);d[i+3]=a*255}else for(let k=0;k<3;k++)d[i+k]+=(c[k]-d[i+k])*a;
}
// A pixel in the light of this room, on a surface that faces nx, ny
let tone=(ramp,t,x,y)=>ramp[clamp(floor(t*ramp.length+grain(x,y)*.9-.45),0,ramp.length-1)];
function paint(x,y,ramp,t,nx,ny){
	let o=[...amb];for(let q of lamps){
		let dx=q[0]-x-lampX,dy=q[1]-y-lampY,d=hypot(dx,dy)+.01;if(d>q[2])continue;let f=nap((1-d/q[2])**2*(nx===undefined?1:clamp(.3+1.2*(nx*dx+ny*dy)/d,0,1.5)),x,y,9);
		for(let k=0;k<3;k++)o[k]+=q[3+k]*f;
	}
	put(x,y,tone(ramp,t,x+2,y).map((v,k)=>v*max(.1,o[k]>1.1?.9+o[k]*.18:o[k])));
}
// Calls fn for every pixel of a box
function area(x,y,a,b,fn){
	for(let j=ceil(oy+y*sc-.5);j<oy+(y+b)*sc-.5;j++)for(let i=ceil(ox+x*sc-.5);i<ox+(x+a)*sc-.5;i++)fn((i+.5-ox)/sc,(j+.5-oy)/sc,i,j);
}
// A block; grainy for wood that lies (1) or stands (2)
let box=(x,y,a,b,ramp,t,wood)=>area(x,y,a,b,(u,v,i,j)=>paint(i,j,ramp,t+(wood?(field(u/(wood>1?2:14),v/(wood>1?14:1.8),y|0)-.5)*.36:0)+((v-y)*sc<1?.24:(y+b-v)*sc<1?-.24:0)));
let ball=(x,y,a,b,ramp,t)=>area(x-a,y-b,a*2,b*2,(u,v,i,j)=>{
	let nx=(u-x)/a,ny=(v-y)/b,q=nx*nx+ny*ny;if(q<1)paint(i,j,ramp,t-nx*.16-ny*.3+(1-q)*.14,nx,ny);
});
// Rounds the corners of a line
function bend(p){
	for(let n=3;n--;)p=[p[0],...p.slice(1).flatMap((b,i)=>[mix(p[i],b,.25),mix(p[i],b,.75)]),p[p.length-1]];return p;
}
let bounds=(p,r,fn)=>{const[x,X,y,Y]=[0,1].flatMap(k=>[min,max].map(f=>f(...p.map(q=>q[k]))));area(x-r,y-r,X-x+r*2,Y-y+r*2,fn)};
// A line that gets thinner from r0 to r1
function along(p,r0,r1,fn){
	let n=p.length-1;bounds(p,max(r0,r1)+1,(u,v,i,j)=>{
		let best=1,o;for(let k=0;k<n;k++){
			const[ax,ay]=p[k],dx=p[k+1][0]-ax,dy=p[k+1][1]-ay,t=clamp(((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy||1),0,1);
			let r=max(.55/sc,r0+(r1-r0)*(k+t)/n),ex=(u-ax-dx*t)/r,ey=(v-ay-dy*t)/r,q=hypot(ex,ey);if(q<best){best=q;o=[ex,ey,r]}
		}
		if(o)fn(i,j,best,...o);
	});
}
let limb=(p,r0,r1,ramp,t)=>along(p,r0,r1,(i,j,q,nx,ny)=>paint(i,j,ramp,t-nx*.15-ny*.28,nx,ny));
let shape=(p,ramp,t,fn)=>bounds(p,0,(u,v,i,j)=>{
	let on=false,a=p[p.length-1];for(let b of p){if(a[1]>v!==b[1]>v&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])on=!on;a=b}
	if(on)fn?fn(i,j,u,v):paint(i,j,ramp,t);
});
// A turned thing, half(v) wide on each side
let lathe=(x,y0,y1,half,fn)=>area(x-27,y0,54,y1-y0,(u,v,i,j)=>{
	let m=half(v),d=abs(u-x),e=1/sc;if(d<m)fn(i,j,(u-x)/m,v,d+e>=m||d>=half(v-e)||d>=half(v+e)||v+e>y1);
});
let turned=(x,y0,y1,half,ramp,t)=>lathe(x,y0,y1,half,(i,j,n)=>paint(i,j,ramp,t-abs(n+.35)*.45+.16,n,0));
let round2=(r,v)=>sqrt(max(0,r*r-v*v));

// Glass: the wall shows through, the window is mirrored in it
let rim=(i,j,a=1)=>put(i,j,duo('adf579'),a*.8);
function glass(x,y0,y1,half,level,col){
	lathe(x,y0,y1,half,(i,j,n,v,edge)=>{
		let t=nap(clamp(1.15-hypot(n*.95,((v-level)/(y1-level)-.62)*1.25),0,1),i,j,5),pale=[255,250,215];
		if(v>level)put(i,j,(v-level)*sc<1.2?mix(col,pale,.6):mix(mix(col,duo('204515'),(1-min(1,t*1.5))*(dark?.62:.36)),pale,t>.75?.42:0),dark?.95:.88);else put(i,j,duo('79ddef'),dark?.13:.42);
		if(edge)rim(i,j,dark&&n>0?.7:1);
	});if(level<y1)tub.push([ox+x*sc,oy+level*sc,oy+y1*sc,half((level+y1)/2)*sc,css(mix(col,[255,255,236],.72))]);
}
let gloss=(x,y0,y1,half,a,b)=>lathe(x,y0,y1,half,(i,j,n,v,edge)=>{
	let m=(v-a)/(b-a),s=abs(m-.5);if(!edge)put(i,j,n>0?duo('fb7eff'):[240,248,255],s<.5&&s>.06&&n>-.72+s*.2&&n<-.4?.8:m>.9&&m<1.9&&n>.66&&n<.84?.5:v<a-2&&n<-.2&&n>-.66?.35:0);
});
// A round flask, a pointed one (1) or a jar (2)
let flaskOf=(y,r,nw,top,k)=>v=>k>1?r:v<top+2.5?nw+1.8:k?max(nw,nw+(r-nw)*((v-top)/(y-top)-.36)*1.6):max(v<y-r?nw:v>y-1.3?r/2:0,round2(r,v-y+r));
function flask(x,y,r,nw,top,level,col,k){
	let half=flaskOf(y,r,nw,top,k);glass(x,top,y,half,level,col);gloss(x,top,y,half,y-r*(k?1.2:1.6),y-r*(k?.3:.85));if(k>1)box(x-r+1,top-3,r*2-2,3.5,WOOD,.55);
}
function books(x,y,s){
	for(const[a,tall,ramp]of s){box(x,y-tall,a,tall,ramp,.5,2);for(let b of[3-tall,-5])box(x+.8,y+b,a-1.6,1.4,BRASS,.6);x+=a}
}
function shelf(x,y,a){
	box(x,y,a,4,WOOD,.62,1);for(let b of[x+6,x+a-10])shape([[b,y+4],[b+4,y+4],[b+4,y+13]],WOOD,.35);
}

// A pointed arch: below 0 inside
let arch=(u,v,x,half,top)=>v>top?abs(u-x)-half:max(hypot(u-x+half,v-top),hypot(u-x-half,v-top))-half*2;
function valley(u,v,i,j){
	let d=hypot(u-LX-17,v-(dark?84:112)),land=dark?NIGHT:DAY,hill=dark?HILL:MEADOW,c=tone(land,(v-40)/150+max(0,1-d/46)*.3+(field(u/15,v/2.6,5)>.62?.13:0),i,j);
	if(dark&&hash(i,j)>.988)c=[226,236,255];if(d<13)c=dark?field(u/5,v/5,8)>.6?[198,212,240]:[244,248,255]:[255,252,226];for(let k=0;k<3;k++){
		let tall=34-k*11,step=24-k*3,top=166+k*14-tall*abs(wave(u/step,12+k*17)*2-1)-wave(u/step*4,k)*tall*.3,m=v-top;
		if(m>0)c=tone(hill,(k?.66-k*.12:m<7+wave(u,3)*5?1:.8)-m/150+(wave((u+v*(k?-.5:.6))/5,9)-.5)*.2,i,j);
	}
	if(v>190&&abs(u-LX-12-sin(v/7.5)*(v-180)*.4)<1+(v-190)*.16)c=duo('9bfdef');if(v>184&&hash(i,j+5)>.97)c=duo('fc6e65');
	let q=u/7.5-floor(u/7.5),m=v-208+15*(1-abs(q*2-1))*(.5+hash(u/7.5,61));return m>0?hill[m<1.5?1:0]:c;
}
function masonry(){
	let fl=floor(H*.872),deep=y=>1/(.22+(y-fl)/(H-fl));for(let y=0;y<H;y++)for(let x=0;x<W;x++){
		let q=x/W*2-1,u=(x-ox)/sc,v=(y-oy)/sc,d=arch(u,v,LX,42,112),soft=.35+side(x)*.65,low=(15-8*q*q)*S,t;
		if(y<low){paint(x,y,dark?WOOD:LIME,(dark?.34:.8)+(field(x/22,y/1.6,4)-.5)*(dark?.4:.16)-(low-y<1.5?.25:0));continue}
		if(d<-5&&v<219){put(x,y,valley(u,v,x,y));continue}
		if(d<0&&v<226){
			let k=(u>LX||v>219?1:.3)-(v%13<1?.15:0);put(x,y,dark?[150*k,184*k,250*k]:mix([176,146,146],[255,244,214],k));continue;
		}
		if(y>=fl){
			let k=deep(y),row=floor(k*2.4),r=(x-W/2)*k/S/62+row/2;
			t=(dark?.34:.74)+(hash(floor(r),row)-.5)*.22*soft+(field(x/9,y/2,3)-.5)*.14-(r-floor(r)<.02*k||floor(deep(y-1)*2.4)!==row?.18*soft:0)-(y<fl+3?.2:0);
		}else if(d<10&&v<228){
			let ring=e=>v<112?floor(atan2(v-112-e,u-LX)*5.4):floor((v-e)/14);t=.66+(hash(ring(0),u>LX)-.5)*.3-(d>9?.4:0)-(ring(0)!==ring(1)?.35:0);
		}else{
			let a=(H*.6+(y-H*.6)/(1+.14*q*q))/S/13,row=floor(a),r=x/S/(26+hash(row,2)*8)+hash(row,3)*9,cell=floor(r),fx=(r-cell)*30,fy=(a-row)*13;
			t=.52+(dark?0:.28-soft*.18)+soft*((hash(cell,row)-.5)*.3+(field(x/6,y/4,11)-.5)*.24-(fx<1.1||fy<1.05?.32:fy<2.3?-.12:0));
		}
		paint(x,y,st,t-(v>0&&y<low+4?.2:0));
		// The light of the window, in the air and on the floor
		let k=abs(v-150-(u-LX)*.72)/62,far=(u-LX)/230,m=(y-fl)/(H-fl),e=abs(u-LX-88-m*44)/40;if(far>.09&&(1-far)*(1-k)*1.3>grain(x,y))put(x,y,duo('69ffec'),dark?.1:.4);
		if(m>.1&&m<.94&&e<.8+m*.2&&e>.07&&abs(m-.5)>.05)put(x,y,duo('69ffeb'),nap(dark?.4:.7,x,y,6));
	}
}

// A cloth behind the text, its pattern hardly lighter than its ground
function tapestry(){
	let half=floor(min(128*S,W*.44)),x0=floor(W/2),y0=round(25*S),tall=round(231*S);const C=(dark?'281a40 32204a 3a264e 483050':'fdf2e2 f8e7d4 f3dcc2 edd0b0').split(' ').map(rgb);
	for(let y=0;y<tall+9*S;y++)for(let x=-half;x<=half;x++){
		let e=min(half-abs(x),y,tall-y)/S,b=y-tall/2,q=hypot(x,b)/half,a=atan2(x,b),ray=abs(cos(a*8));if(y>tall&&x&2)continue;
		let c=e<2||e>12&&e<14?2:e<12?abs(((x+(half-abs(x)<12*S?y:0))/S/12+99)%1-.5)*12+abs(e-7)<4?3:0:abs(q-.8)<.012||abs(q-.3)<.015||q<.72-ray*.34&&q>.36||q<.24-ray*.08||hypot(cos(a*12),(q-.74)*20)<.3?1:0;
		put(x0+x,y0+y,mix(C[c],duo('102dba'),nap(sin(x/11/S+sin(y/60)*.7)/2+.5,x+half,y,3)*(dark?.3:.1)));
	}
	for(let x=-half-6;x<half+6;x++)for(let y=0;y<4;y++)put(x0+x,y0+y-2,mix(BRASS[3-y||1],C[0],dark?.6:.75));
}
function herbs(x,y,tall,ramp,tip){
	limb([[x,8],[x,y]],.5,.5,PAPER,.3);for(let n=0;n<9;n++){
		let a=sin((n-4)*.105+(hash(n,x)-.5)*.12),len=tall*(.72+hash(n,x+1)*.3);limb([[x,y-5],[x+a*len,y+len]],.6,.5,ramp,.35);
		for(let k=2;k<9;k++){let t=k/8,end=tip&&k>4,r=end?1.9:2.2-t;ball(x+a*len*t+(k&1?1.6:-1.6),y+len*t,r,r*1.25,end?tip:ramp,.35+hash(n*9+k,x)*.4)}
	}
	box(x-3,y-2,6,3,BRICK,.55);
}
function dragon(){
	let go=(...p)=>p.map(([a,b])=>[a+LX-24,b]),D=SCALE;limb(bend(go([-8,216],[-18,222],[-18,236],[-10,250],[6,250],[8,240],[3,235])),4,1,D,.5);shape(go([-1,238],[3,228],[9,237]),D,.75);
	shape(go([4,190],[14,158],[18,176],[13,184],[12,196]),D,.2);for(const[a,b]of[[-12,205],[-9,196],[-4,188],[1,180],[3,172]])shape(go([a-4,b-4],[a+4,b-2],[a+2,b+4]),BRASS,.7);
	let spine=bend(go([-3,212],[0,200],[9,189],[8,180],[6,172],[11,165]));limb(spine,11,3.6,D,.5);
	along(spine.map(([a,b],k)=>[a+6.4-k*.08,b]),4,1.6,(i,j,q,nx)=>paint(i,j,BRASS,floor((j-oy)/sc/2.6)&1?.5:.75,nx,0));ball(LX-27,213,11,9.5,D,.55);limb(go([-4,219],[8,220.5]),2.5,2,D,.6);
	limb(bend(go([7,199],[9,210],[11,220],[15,220.5])),3,1.6,D,.58);let top=[-15,166],tips=[[-29,192],[-26,207],[-17,214],[-3,203]];
	tips.forEach((a,k)=>{let b=tips[k+1];if(b)shape(go(top,a,[(a[0]+b[0])/2+2,(a[1]+b[1])/2-5],b),D,.42+k*.1)});for(let a of[...tips,[2,193]])limb(go(top,a),1.3,.8,D,.8);
	// Its head, in seven positions
	let keep=[pl,ox,oy],n=ceil(56*sc);heads=[];lampX=round(ox+(LX-13)*sc-n/2);lampY=round(oy+165*sc-n/2);for(let k=0;k<7;k++){
		pl=plane(n,n);ox=oy=n/2;let a=.16-k*.11,at=(...p)=>p.map(([p,q])=>[p*cos(a)-q*sin(a),p*sin(a)+q*cos(a)]),[e]=at([7,-6]);limb(at([-2,-7],[-9,-10],[-15,-16]),2.1,.7,BRASS,.5);
		limb(at([0,0],[4,-4]),4.5,5.6,D,.5);shape(at([-1,-3],[-10,-2],[-6,2],[-9,6],[1,2]),D,.8);limb(at([6,0],[15,2.5]),2.6,1.6,D,.35);limb(at([5,-4],[12,-2.4],[19,-1.6]),5,2.7,D,.62);
		limb(at([3,-8],[-5,-13],[-9,-20]),2.1,.7,BRASS,.75);ball(...e,2.6,2.4,D,0);area(e[0]-1.8,e[1]-1.5,3.4,3,(u,v,i,j)=>put(i,j,abs(u-e[0]-.4)<.7&&sc>.8?[40,10,30]:[255,226,90]));
		heads.push([done(),lampX,lampY]);
	}
	lampX=lampY=0;[pl,ox,oy]=keep;
}
function leftSide(c){
	area(0,196,50,120,(u,v,i,j)=>{
		let d=arch(u,v,18,24,250),n=min(9,ceil((306-v)/9)),k=smooth(310,215,v),c=dark?mix([34,22,62],[232,128,66],k*.85):mix([172,140,150],[255,236,190],k),edge=v-306+n*9;if(d>6)return;
		if(d>0)paint(i,j,st,d>5?.2:.5+hash(v<250?atan2(v-250,u-18)*4-9:v/12,77)*.3);
		else put(i,j,n<9&&u>n*n*.55-12?mix(c,edge<2.5?[255,214,150]:[20,8,40],edge<2.5?.35:.1+edge*.03):mix(c,[20,10,50],.3));
	});if(LX>66){
		books(0,122,[[6,24,RED],[5,20,BLUE],[7,26,TEAL]]);flask(26,122,6.5,0,103,110,c[2],2);
		box(16,168,24,4,VIOLET,.5);box(19,164,18,4,RED,.55);flask(28,164,5.5,0,149,154,c[0],2);ball(7,165,6,7,BRASS,.55);shelf(-2,122,LX-56);shelf(-2,172,LX-56);
	}
	for(const[a,b,c,d]of[[LX-1.5,40,3,180],[LX-40,110,80,2.2],[LX-40,164,80,2]])area(a,b,c,d,(u,v,i,j)=>arch(u,v,LX,42,112)<-4&&put(i,j,c<9&&u-a>2?duo('9bfed9'):duo('224866')));
	box(LX-52,222,104,4,st,.95);box(LX-50,226,100,5,st,.35);turned(LX+30,208,222,v=>v<211?8:50-v*.2,BRICK,.6);
	for(let k=0;k<15;k++)ball(LX+21+hash(k,31)*18,207-hash(k,32)*13,2.6,2.2,LEAF,.4+hash(k,33)*.4);dragon();if(!sphereX)return;let x=sphereX;
	for(let k of[-1,1])limb(bend([[x,288],[x+k*9,298],[x+k*22,306],[x+k*25,315]]),3.4,2.4,WOOD,.6);turned(x,270,302,v=>2.6+3.2*sin((v-270)/32*PI*2)**2,BRASS,.62);
	limb(bend([[x-37,232],[x-34,262],[x,276],[x+34,262],[x+37,232]]),2.2,2.2,BRASS,.55);
}
function rightSide(c){
	let e=END,full=e<-150,x=-88,y=167,cx=-28;area(e+6,250,-e,64,(u,v,i,j)=>put(i,j,duo('102756'),dark?.62:.3));box(e+8,300,-e,5,WOOD,.45,1);
	turned(-30,274,300,v=>v<277?16:round2(18,v-287),IRON,.5);books(full?-128:-96,300,[[7,30,BLUE],[6,26,RED],[8,32,VIOLET],[6,27,TEAL],[9,24,BRICK]]);
	for(let a of[e+6,-60,-8])box(a,250,8,68,WOOD,.5,2);box(e+4,248,-e,15,WOOD,.42,1);
	for(let a=-50;a>e;a-=52){area(a,250,40,11,(u,v,i,j)=>min(u-a,a+40-u,v-250,261-v)<1&&paint(i,j,WOOD,.12));ball(a+20,255.5,2.6,2.6,BRASS,.7)}
	box(e+3,228,-e,14,WOOD,.62,1);box(e,242,-e,6,WOOD,.74,1);shelf(-48,74,60);books(-44,74,[[6,22,TEAL],[7,27,RED],[5,21,BLUE]]);flask(-14,74,7,0,54,61,c[3],2);if(full){
		shelf(-170,104,68);flask(-154,104,12,3.4,66,88,c[1]);flask(-113,104,10,3,74,93,c[3]);
		// The sun throws colors on the wall
		if(!dark)for(let k=0;k<3;k++){let a=k*15-162;shape([[a,114],[a+12,114],[a+23,150],[a+11,150]],0,0,(i,j,u,v)=>put(i,j,c[[1,0,3][k]],nap((156-v)/75,i,j,6)))}
		let hg=v=>1.2+7.3*(abs(v-87)/14)**.7;glass(-133,73,101,hg,999);lathe(-133,78,101,hg,(i,j,n,v)=>(v<87&&v>80||v>94+abs(n)*4)&&paint(i,j,BRASS,.75-n*.2));
		for(let k of[0,1]){box(-142.5,70.5+k*30.5,19,3,WOOD,.7);box(-141.5+k*15,73,1.6,28,BRASS,.6)}
		turned(-148,156,232,v=>v<160||abs(v-190)<3?2.8:1.6,BRASS,.62);limb(bend([[-170,162],[-156,158],[-148,163],[-140,161],[-126,167]]),1.6,1.6,BRASS,.72);
		for(const[a,b]of[[-169,162],[-126,167]]){
			for(let k of[-10,10])limb([[a,b],[a+k,b+27]],.5,.5,BRASS,.7);ball(a+1,b+25,4,4,b>165?TEAL:VIOLET,.7);turned(a,b+27,b+33,v=>round2(6,v-b-27)*2,BRASS,.72);
		}
	}
	area(x-27,184,54,52,(u,v,i,j)=>{
		let d=arch(u,v,x,12,219),row=floor((v-184)/6.5),q=(u+(row&1)*5)/10.5;if(d<0)put(i,j,mix([60,10,20],duo('f72e63'),smooth(206,234,v)));
		else paint(i,j,BRICK,d<3.4?.85:.5+(hash(floor(q),row)-.5)*.3-((v-184)%6.5<1||q-floor(q)<.1?.34:0));
	});box(x-29,181,58,4.5,IRON,.6);limb([[x-20,182],[x-17,166],[x,171],[x+17,166],[x+20,182]],1.6,1.6,IRON,.55);
	// The retort, the coil and the last flask
	let tube=(p,r0,r1,dim=1)=>along(p,r0,r1,(i,j,q,nx,ny,r)=>{
		let s=ny<-.15&&ny>-.65;if((1-q)*r*sc<1)rim(i,j,dim);else put(i,j,s?[245,250,255]:duo('68ccde'),s?.6:dim*.45);
	});let neck=bend([[x-7,122],[x-8,104],[x+10,101],[x+32,105],[x+49,109]]),coil=[],half=v=>round2(27,v-140);tube(neck,9,3.2);glass(x,113,y,half,139,c[0]);gloss(x,113,y,half,121,136);
	for(let k=0;k<=150;k++){let a=k/150*PI*9.5-PI*.9;coil.push([cx+cos(a)*12*min(1,(150-k)/9),110+k/150*41+sin(a)*3.4,sin(a)>0?1:.5])}
	for(let near of[.5,1])coil.forEach((p,k)=>p[2]===near&&k<150&&along([p,coil[k+1]],2.6,2.6,(i,j,q,nx,ny)=>put(i,j,near<1?duo('337abc'):ny<-.2&&ny>-.7?[232,246,255]:mix(duo('47c9cd'),[50,60,130],max(0,ny)*.5))));
	tube([[cx,150],[cx,166]],2.4,1.8);pipe=[...neck,...coil,[cx,156],[cx,164]].map(([a,b,d])=>[round(ox+a*sc),round(oy+b*sc),d||1]);
	box(-9,98,2.6,136,IRON,.6);box(-16,231,16,3.6,IRON,.6);box(-16,128,8,2.2,IRON,.7);ball(-7.7,97,2.6,2.6,BRASS,.7);
	// Its liquid moves, so its glass lies on top
	rHalf=flaskOf(234,25,6,160);rTop=pipe[pipe.length-1][1];let keep=pl;pl=plane(W,H);glass(cx,160,234,rHalf,999);gloss(cx,160,234,rHalf,192,210);front=done();pl=keep;
	if(e<-140)flask(-128,236,14,3.6,188,216,c[2],1);if(full){
		// The book
		let bx=-155;shape([[bx-20,244],[bx+20,244],[bx+16,212],[bx-16,212]],WOOD,.3);for(let k of[-1,1])area(k<0?bx-19:bx,207,19,37,(u,v,i,j)=>{
			let n=abs(u-bx)/19,m=(v-215+5*sin(n*2.5)-n*3)/25,s=abs(n-.5),ink=k<0?m<.4&&hypot(s,m-.26)<.15?RED:m>.3&&m<.88&&(s<.04||abs(s*1.2-(.85-m)*.5)<.06)?LEAF:0:n>.2&&n<.86&&m>.14&&m<.9&&floor(m*12)&1?VIOLET:0;
			if(m>0&&m<1.06)paint(i,j,ink||PAPER,ink?ink===VIOLET?.85:.45:m>1?.2:n<.1?.5:.9);
		});
	}
	for(const[a,tall,r,s,k]of[[-57,19,3.6,3,VIOLET],[-63,12,3,-4,VIOLET],[-51,13,3,5,BLUE]])shape([[a-r,243],[a-r+s*.6,243-tall*.7],[a+s,243-tall],[a+r+s*.6,243-tall*.7],[a+r,243]],0,0,(i,j,u,v)=>{let n=(u-a-(243-v)*s/tall)/r;put(i,j,mix(k[n<-.3?3:n<.4?2:1],k===BLUE?[90,220,255]:c[3],.4))});
}

// Behind the text it gets darker in Dark, lighter in Light
function calmDown(){
	let d=pl.img.data,cap=dark?62:222;for(let i=0;i<d.length;i+=4){
		let x=i/4%W,y=i/4/W|0,k=nap((CALM_CHAT ? TEXT_CALM : 0)*(1-side(x)),x,y,8),l=(max(d[i],d[i+1],d[i+2])+min(d[i],d[i+1],d[i+2]))/2;
		if(k>0)put(x,y,duo('102ffe'),k*(dark?max(0,1-cap/l):max(0,(cap-l)/(246-l))));
	}
}
function build(){
	if(!ctx||!w||!h)return;W=ceil(w/PIXEL);H=ceil(h/PIXEL);z=PIXEL*dpr;S=H/325;
	let room=w/2-594,k=clamp(room/h*2,0,1),th=FOLLOW_THEME&&theme&&theme.colors||{accent:COLOR_A,accent2:COLOR_B,accent3:COLOR_C};sc=S*clamp(.6+.4*k,.72,1);lively=w<1100?.3:1;
	let c=[th.accent,th.accent2,th.accent3,COLOR_D].map(v=>{let q=rgb(v),a=min(...q),b=max(...q)-a||1;return q.map(m=>255*clamp(.1+(m-a)/b*.92,0,1))});
	LX=k>.6?min(103,(w/2-444)/PIXEL/sc-95):w<1100?-99:48;sphereX=k>.6&&LX+62;END=clamp(-(room+20)/PIXEL/sc,-176,-120);tub=[];st=dark?STONE:LIME;amb=dark?[.31,.27,.54]:[.94,.91,.93];
	let lit=(x,y,r,m)=>[x,y,x>END?r:0,...c[m].map(v=>v/200)];
	lamps=(dark?[[LX+14,120,190,.33,.68,1.4],[-88,196,185,2.2,.9,.14],[18,215,60,1.1,.5,.16],[LX+10,190,70,.9,.4,.2],lit(-128,226,50,2),lit(-154,94,60,1),lit(-113,96,50,3),lit(-14,64,44,3)]
		:[[LX+10,130,230,.16,.1,-.06],[-88,200,70,.25,.02,-.16],...[-1,0,-1,0].map((x,k)=>[x,k*104,140,-.3,-.32,-.18])])
		.map(([x,y,r,...q])=>[(x<0?W:0)+x*sc,H-(325-y)*sc,r*sc,...q.map(v=>v*GLOW)]);
	pl=plane(W,H);ox=0;oy=H-325*sc;masonry();tapestry();if(LX>0)leftSide(c);let n=tub.length,keep=[sc,oy];ox=W;rightSide(c);oy=0;sc=S;
	for(let q of[[-157,22,32,LEAF,VIOLET],[-134,24,30,BRASS],[-108,20,42,LEAF],[-82,24,46,LEAF,RED],[-58,18,34,BRASS]])if(q[0]>END)herbs(...q);ox=0;
	if(sphereX){herbs(22,20,36,LEAF,VIOLET);herbs(44,16,26,BRASS,BRICK)}
	[sc,oy]=keep;calmDown();back=done();tub=tub.slice(n);
	let glowOf=(r,col,a)=>{r=round(r*sc);pl=plane(r*2,r*2);for(let y=0;y<r*2;y++)for(let x=0;x<r*2;x++)put(x,y,col,nap(max(0,1-hypot(x-r,y-r)/r)**1.6,x,y,8)*a);return done()};
	let ring=[c[2],[60,170,255],c[3],c[1],c[0]];warm=glowOf(100,[255,140,50],.5);halo=ring.map(q=>glowOf(62,q,.8));
	shifts=[...Array(60)].map((q,i)=>{let a=mix(ring[i/12|0],ring[((i/12|0)+1)%5],i/12%1);return[mix(a,[40,0,80],.25),a,mix(a,[255,255,236],.55)].map(css)});
}
let fade=a=>{ctx.globalAlpha=a*lively},ink=c=>{ctx.fillStyle=c};
let dot=(x,y,a,b)=>ctx.fillRect(round(x)*z,round(y)*z,a*z,b*z);
let show=(img,x,y,a)=>{fade(a);ctx.drawImage(img,x*z,y*z,img.width*z,img.height*z)};
let disc=(x,y,r)=>{for(let j=-floor(r);j<=r;j++){let m=round(round2(r,j));dot(x-m,y+j,m*2,1)}};
let near=(to,v,dt)=>(to-v)*(1-exp(-dt));

// The brass sphere: hoops that turn around a leaning axis, far side first
const SHINE=BRASS.map(css),DIM=BRASS.map(q=>css(mix(q,[50,34,100],.5)));
function sphere(){
	let x0=sphereX*sc,y0=oy+232*sc,r=33*sc,n=ceil(r*7);for(let pass=0;pass<2;pass++){
		for(let m=0;m<4;m++)for(let k=0;k<n;k++){
			let a=k/n*PI*2,s=turn+m*PI/2,q=m<2?cos(a)*sin(s):sin(a),u=m<2?cos(a)*cos(s):cos(a),v=(m<2?sin(a):m<3?cos(a-turn)*.42:0)+q*.25;if(q<0===!pass){
				let x=m<3?u*.92-v*.39:u*1.1,y=m<3?u*.39+v*.92:v;ink((pass?SHINE:DIM)[clamp(floor(2.7-y*1.3-x*.8+sin(a*2+turn)*.7),pass,4)]);dot(x0+x*r,y0+y*r,1,m<2?2:sc>.7?3:2);
			}
		}
		if(pass)continue;ink(SHINE[1]);for(let k=-r;k<r;k++)dot(x0+k*.39,y0+k*.92,1,1);ink('#2a4ea8');disc(x0,y0,7*sc);ink('#4aa8ea');disc(x0-1,y0-1,5*sc);
	}
	ink('#fff2b0');disc(x0+cos(turn)*r*.7,y0+sin(turn)*r*.3,2.9*sc);
}
function flames(y,half,tall,t){
	for(let k=0;k<3;k++){
		ink(['#ff6a24','#ffb02e','#fff3b0'][k]);let m=half*sc*(1-k*.27);
		for(let i=-floor(m);i<=m;i++){let up=max(1,round(tall*sc*FIRE*(1-k*.3)*(1-(i/(m+1))**2)*(.45+.75*wave(i*.42+40+k,t*7)*(.8+.3*sin(t*3.1+i)))));dot(W-88*sc+i,round(oy+y*sc)-up,1,up)}
	}
}
function receiver(dt){
	let writing=state==='writing',x=pipe[pipe.length-1][0],at=time/SHIFT_TIME%1,s=shifts[floor(at*60)],low=floor(oy+233*sc),n=halo[0].width/2,hue=floor(at*5);
	if(writing)fill=min(1,fill+dt/FILL_TIME);else if(state==='idle'&&!shine)fill=max(.3,fill-dt/DRAIN_TIME);shine=max(0,shine-dt/4.5);
	let level=round(low-43*sc*fill),g=dark?.25+fill*.35+sin(shine**1.6*PI):.1+sin(shine**1.6*PI)*.6;
	show(halo[hue],x-n,oy+208*sc-n|0,g*(1-at*5%1));show(halo[(hue+1)%5],x-n,oy+208*sc-n|0,g*(at*5%1));
		for(let y=low;y>=level;y--){
		let m=round(rHalf((y+.5-oy)/sc)*sc)-1,v=(y-level)/(low-level);for(let k=0;k<6;k++){
			let a=k?round(round2(1.1-k*.13,v*1.5-.95)*m+sin(y*.8+time*(k&1?2:-1.4))*.8+(y&1)):m;fade(k?.5:1);ink(s[v?k>4?2:k?1:0:2]);if(a>0)dot(x-a,y,a*2+1,1);
		}
	}
	// The drops on their way through the tubes
	let len=pipe.length,many=writing?9:3;for(let k=0;k<many;k++){
		let i=floor((drip+k/many)%1*(len+24)),f=(i-len)/24;ink(s[1+k%2]);if(f<0){
			fade(pipe[i][2]);for(let b=0;b<3;b++){let q=pipe[max(0,i-b*2)];dot(q[0]-1,q[1]-1,3-b,3-b)}
			ink('#fff');dot(pipe[i][0],pipe[i][1]-1,1,1);
		}else{dot(x,rTop+f*f*(level-rTop),2,3);if(f>.9)dot(x-4,level-1,9,1)}
	}
	show(front,0,0,1);if(puff<0)return;puff+=dt/6;for(let k=0;k<22;k++){
		let n=k%11,up=k>10?1.6*sc:0,q=puff*1.6-n*.06;if(q<=0||q>=1)continue;fade(.8);ink(s[up?2:1]);
		disc(x+(sin(q*6+2.6)*20*q-12+hash(n,4)*14*q)*sc-up,rTop-(4+q*88)*sc-up,(1+hash(n,3))*4*sin(q*3.1)*sc-up);
	}
	if(puff>1)puff=-1;
}

// A falling star, or a ring of smoke from the dragon
function rareThing(dt){
	if(rare>1){
		if(RARE_EVERY>0&&!reduced&&(rareWait-=dt)<0){rare=0;kind=dark&&!kind;rareWait=RARE_EVERY*(.5+Math.random())}
		return;
	}
	rare+=dt/(kind?1.1:4);ink('#eef6ff');fade(max(0,1-rare));if(kind)for(let k=0;k<9;k++){let q=rare-k*.03;if(q>0&&q<.45)dot((LX-24+q*46)*sc,oy+(82+q*25)*sc,1,1)}
	else for(let k=0;k<20;k++)dot((LX+8+rare*22+cos(k)*(1+rare*3))*sc,oy+(164-rare*16+sin(k)*(2+rare*6))*sc,1,1);
}
function frame(now){
	requestAnimationFrame(frame);if(!back||now-held<30)return;let dt=min((now-held)/1000,.1),writing=state==='writing',thinks=state!=='idle'&&!writing&&!reduced,step=dt*SPEED*(reduced?.25:1);
	held=now;time=(time+step)%72000;heat+=near(thinks||writing?1:0,heat,dt*.8);turning+=near(thinks?11:writing?2.4:1,turning,dt*.9);
	turn=(turn+step*SPHERE_TURN/9.55*turning)%(PI*2);drip=(drip+step*(writing?.16:.03))%1;ctx.imageSmoothingEnabled=false;show(back,0,0,1/lively);let n=warm.width/2;
	show(warm,W-88*sc-n|0,oy+192*sc-n|0,(dark?.25+heat*.15:.15)*(.86+.1*sin(time*2.3)+.05*sin(time*5.9)));fade(1);flames(235,9.5,19,time*.8);flames(182,14,15+heat*6,time+40);
	tub.forEach(([x,top,low,half,pale],i)=>{
		ink(pale);for(let k=0;k<BUBBLES;k++){
			let q=(time*(.16+hash(k,i)*.2)+hash(k,i+50))%1;fade(.85*min(1,q*5));dot(x+(hash(k,i+90)-.5)*1.1*half+sin(q*14+k),low-3-(low-3-top)*q,k%3?1:2,k%3?1:2);
		}
	});receiver(dt);rareThing(dt);
	// The dragon's head
	if((tiltWait-=dt)<0){tiltTo=thinks?tiltTo>3?0:6:Math.random()<.3?3:2;tiltWait=thinks?2.5:4+Math.random()*7}
	tilt+=near(tiltTo,tilt,dt*3.2);if(LX>0)show(...heads[round(tilt)],1);if(sphereX)sphere();ink(dark?'#a8c8ff':'#fffbe0');for(let k=0;k<DUST;k++){
		let q=(hash(k,200)+time*.005)%1,x=(LX+20+q*130)*sc;fade(side(x)*sin(q*PI)*(.4+.3*sin(time*.7+k*2)));dot(x,oy+(165+q*94+(hash(k,202)-.5)*90+sin(time*.3+k)*5)*sc,1,1);
	}
}

self.onmessage=({data:d})=>{
	switch(d.type){
		case 'init':
			ctx=d.canvas.getContext('2d');reduced=d.reducedMotion;theme=d.theme;dark=!theme||theme.dark!==false;requestAnimationFrame(frame);
		case 'resize':
			w=d.width;h=d.height;dpr=min(2,d.dpr||1);if(!ctx)break;ctx.canvas.width=round(w*dpr);ctx.canvas.height=round(h*dpr);build();break;
		case 'theme':
			theme=d;dark=d.dark!==false;build();break;
		case 'motion':
			reduced=d.reducedMotion;break;
		case 'activity':
			if(d.state==='idle'&&state!=='idle'&&d.ended==='done'&&!reduced){shine=1;puff=0}
			if(d.state!==state)tiltWait=0;state=d.state;
	}
};
