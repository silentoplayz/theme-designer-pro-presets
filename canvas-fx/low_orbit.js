/**
 * Title: Low Orbit
 * Description: The view from a space station in crisp pixels: city lights, storms, an aurora and the line before sunrise; in Light the day side. The dish turns while the AI thinks, lights climb from a city while it writes, and a satellite glints when it is done.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const GRID         = 4;      // size of one pixel of the picture, in px (3-8)
const TURN         = 1;      // how fast Earth turns; 0 holds it still (0-6)
const CITIES       = 1;      // brightness of the city lights (0-1.6)
const CLOUDS       = 1;      // how much cloud there is (0-1.6)
const AURORA       = 1;      // strength of the aurora, at night only (0-1.5)
const STORMS       = 9;      // average seconds between lightning in the far storms; 0 for none (0-60)
const METEORS      = 50;     // average seconds between meteors below the station; 0 for none (0-300)
const STARS        = 260;    // how many stars (0-600)
const STATION      = 1;      // size of the station (0.5-1.4)
const TEXT_CALM    = 1;      // how much the picture is quieted where the text is, with Calm Chat on (0-1)
const ANSWER       = true;   // dish, lights and glint follow the AI's answer
const FOLLOW_THEME = true;   // take the lights, the aurora and the air from the theme's accents
const COLOR_LIGHTS = '#ffb84a';  // the city lights
const COLOR_AURORA = '#e0569f';  // the upper edge of the aurora
const COLOR_AIR    = '#3f9fe8';  // the line of air on the horizon
// ── Easier reading, with the theme of the same name ──
const CALM_CHAT    = false; // the scene fades behind the chat, as strongly as Text calm says
const TEXT_EDGE    = true;  // letters over the scene have a thin edge, and gray ones are clearer
const ANSWER_BAND  = false; // a tinted band behind each answer in Widescreen Mode
const DIM_PAGES    = true;  // dim the scene on channels, lists and other full pages
const DIM_SETTINGS = true;  // dim the scene while Settings are open
const HOME_PANELS  = true;  // panels behind what is on the start page
const MENU_FADE    = false; // a soft fade behind the closed sidebar and the tabs
const SOLID_FIELDS = true;  // solid plates behind fields, tags and boxes
/* ──────────────────────────────────────────── */
const {sin,cos,asin,acos,atan,atan2,abs,min,max,hypot,floor,ceil,round,exp,log,log2,pow,sqrt,random}=Math;
const floats=(n)=>new Float32Array(n);
const TW=2048,TH=1024,SPAN=.8,DISHES=36,DS=30,MAXP=40;
let canvas,ctx,w=0,h=0,dpr=1,W=0,H=0,last=0,time=0,due=0,tick=0;
let reduced=false,theme=null,dark=true,turned=1040;
let lo,lc,img,out,base,limb,maps=null,lut=new Uint32Array(131072);
let n=0,pos,eu,ev,em,ed,eb,step;
let ship=null,dish=[],shipX=0,shipY=0,unit=1,dishX=0,dishY=0;
let stars=[],auroraRamp=[],ink={};
const storm={x: 0,y: 0,r: 1,age: 9,wait: 3},meteor={x: 0,y: 0,age: 9,wait: 20};
const ai={state: 'idle',think: 0,write: 0,turn: 4,glint: 9,want: 0,cx: 0,cy: 0,from: 0,rate: 1};
const pt=floats(MAXP).fill(-1),pv=floats(MAXP),pb=floats(MAXP);
const clamp=(v,a,b)=>max(a,min(b,v));
const level=(v,n)=>clamp(floor(v),0,n);
const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);};
const rgb=(x)=>{const v=parseInt(x.slice(1,7),16)||0;return [v>>16&255,v>>8&255,v&255];};
const ramp=(s)=>s.split(' ').map((x)=>rgb('#'+x));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const pack=(c)=>(255<<24|clamp(c[2],0,255)<<16|clamp(c[1],0,255)<<8|clamp(c[0],0,255))>>>0;
const css=(c)=>`rgb(${c.map(Math.round).join(',')})`;
const lum=(c)=>c[0]*.3+c[1]*.59+c[2]*.11;
const seeded=(s)=>()=>(s=(s*16807)%2147483647)/2147483647;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map((v)=>(v+.5)/16);
const bayer=(x,y)=>BAYER[(y&3)*4+(x&3)];
// A color of a ramp, dithered between its steps
const pick=(r,v,b)=>r[level(v*(r.length-1)+b,r.length-1)];
// How much a column of pixels belongs to the text, from the window alone: the same on every page
function calmAt(x,shift=0){
	const off=abs((x+.5)*GRID-w/2)+shift;
	return (CALM_CHAT ? TEXT_CALM : 0)*max(1-smooth(480,860,off),.6*(1-smooth(1400,2100,w)));
}
function quiet(c,k){
	if(k<=0) return c;
	if(!dark) return mix(c,[247,253,255],k*.72);
	const l=max(1,lum(c)),to=l/(1+k*max(0,l-24)/60);
	return mix(c.map((v)=>v*to/l),[to*.66,to,to*1.75],k*(c[2]>c[0]?.5:.14));
}

/* ── Earth: made once, as a strip that repeats ── */
function noise(cx,cy,octaves,seed,gain){
	const f=floats(TW*TH),rnd=seeded(seed),ix=new Int32Array(TW),tx=floats(TW);
	let amp=1,sum=0;
	for(let o=0;o<octaves;o++){
		const gw=cx<<o,gh=(cy<<o)+2,g=floats(gw*gh),row=floats(gw+1);for(let i=0;i<g.length;i++) g[i]=rnd();
		for(let x=0;x<TW;x++){const p=x/TW*gw;ix[x]=p;const t=p-ix[x];tx[x]=t*t*(3-2*t);}
		for(let y=0,k=0;y<TH;y++){
			const p=y/TH*(cy<<o),j=floor(p),t=(p-j)*(p-j)*(3-2*(p-j));for(let i=0;i<gw;i++) row[i]=amp*(g[j*gw+i]+(g[(j+1)*gw+i]-g[j*gw+i])*t);row[gw]=row[0];
			for(let x=0;x<TW;x++,k++) f[k]+=row[ix[x]]+(row[ix[x]+1]-row[ix[x]])*tx[x];
		}
		sum+=amp;amp*=gain;
	}
	for(let i=0;i<f.length;i++) f[i]=(f[i]/sum-.5)*2;
	return f;
}
// Cyclones: place and size on the strip
const CYCLONES=[[420,420,130],[1330,560,150]];
const ISLES=[[1690,640,70],[1800,840,90],[1905,700,46],[1990,560,60],[90,560,64]];
function makeMaps(){
	const wide=noise(4,2,8,77,.55),fine=noise(16,8,5,991,.6),air=noise(6,6,7,4242,.56),N=TW*TH,M=TW-1,
	land=floats(N),city=floats(N),cloud=floats(N);
	for(let i=0;i<N;i++) land[i]=wide[i]+fine[i]*.12+.03;
	for(const [x,y,r] of ISLES) for(let Y=-2*r;Y<min(2*r,TH-y);Y++) for(let X=-2*r;X<2*r;X++){const i=(y+Y)*TW+(x+X&M);land[i]+=exp(-(X*X+Y*Y)/r/r)*(.55+fine[i]*.5);}
	const at=(x,y)=>(clamp(y|0,0,TH-1)*TW)+((x|0)&M);
	// Towns: most of them on the coast, joined by roads
	const rnd=seeded(20261231),towns=[];
	for(let i=0;i<26000&&towns.length<1500;i++){
		const x=rnd()*TW,y=rnd()*TH,l=land[at(x,y)];if(l>.004&&(l<.05||rnd()<.09)) towns.push([x,y,pow(rnd(),5)]);
	}
	const put=(x,y,v)=>{const k=at(x,y);if(land[k]>0) city[k]+=v;};
	for(const a of towns){
		const big=a[2],r=2+big*17,count=7+big*430;
		for(let i=0;i<count;i++){
			// Streets run out from the middle in a few directions
			const arm=floor(rnd()*7)*.9+a[0],t=rnd(),d=r*t*t*(1+.9*rnd()),j=(rnd()-.5)*(.4+1.2*rnd());put(a[0]+cos(arm+j)*d,a[1]+sin(arm+j)*d*.9,.3+.9*(1-t)*(.4+big));
		}
		const near=towns.filter((b)=>b!==a&&abs(b[0]-a[0])<90&&abs(b[1]-a[1])<90).map((b)=>[hypot(b[0]-a[0],b[1]-a[1]),b]).sort((p,q)=>p[0]-q[0]);
		for(const [d,b] of near.slice(0,3)){
			const bend=(rnd()-.5)*d*.3;
			for(let t=0;t<1;t+=.7/d){
				const s=sin(t*3.14)*bend;if(rnd()<.62) put(a[0]+(b[0]-a[0])*t+s*(b[1]-a[1])/d,a[1]+(b[1]-a[1])*t-s*(b[0]-a[0])/d,.16+.3*rnd());
			}
		}
	}
	for(let y=0,k=0;y<TH;y++) for(let x=0;x<TW;x++,k++){
		const l=land[k];if(l>0&&l<.012&&fine[k]>-.25&&rnd()<.5) city[k]+=.25+.5*rnd();
		// Streaks of cloud, bent by the wind
		const wx=x+wide[k]*90,wy=y+fine[(k+400)%N]*26+wide[(k+9000)%N]*60;cloud[k]=smooth(.06,.62,air[at(wx,wy)]+fine[k]*.16+(CLOUDS-1)*.3);
	}
	for(const [cx,cy,R] of CYCLONES) for(let y=cy-R*1.3|0;y<cy+R*1.3;y++) for(let x=cx-R*1.3|0;x<cx+R*1.3;x++){
		if(y<0||y>=TH) continue;
		const k=at(x,y),r=hypot(x-cx,y-cy)/R+.001,a=atan2(y-cy,x-cx)+fine[k]*.5,
		arms=.5+.5*cos(2*a+7*log(r+.06)),thin=.5+.5*cos(5*a+12*log(r+.06)+1),
		body=smooth(1.15,.15,r+fine[k]*.16)*(.3+.55*arms+.25*thin)+smooth(.34,.1,r)*.5;
		cloud[k]=cloud[k]*smooth(.6,1.25,r)+min(1,body*1.1)*smooth(1.28,.8,r)*smooth(.025,.06,r)*min(1,CLOUDS);
	}
	const surf=new Uint8Array(N),lit=new Uint8Array(N),web=new Uint8Array(N),soft=floats(N);
	// The glow around towns: the lights, blurred
	let src=city;
	for(let pass=0;pass<2;pass++){
		const t=floats(N),R=pass?7:5;
		for(let y=0;y<TH;y++){let s=0;const o=y*TW;for(let x=-R;x<=R;x++) s+=src[o+(x&M)];for(let x=0;x<TW;x++){t[o+x]=s;s+=src[o+((x+R+1)&M)]-src[o+((x-R)&M)];}}
		const col=floats(TW);
		for(let y=-R;y<TH;y++) for(let x=0;x<TW;x++){if(y+R<TH) col[x]+=t[(y+R)*TW+x];if(y-R>0) col[x]-=t[(y-R-1)*TW+x];if(y>=0) soft[y*TW+x]=col[x]/((2*R+1)*(2*R+1));}
		src=soft.slice();
	}
	for(let y=0,k=0;y<TH;y++) for(let x=0;x<TW;x++,k++){
		const c=cloud[k],l=land[k],east=cloud[at(x-5,y-2)],shade=cloud[at(x-7,y+5)];lit[k]=clamp(c*.66+(c-east)*1.5*c+c*c*.26,0,1)*255;
		const s=l>0?146+l*190+fine[k]*46:106+l*230+fine[k]*34+air[k]*40;surf[k]=clamp(s-(shade>c?(shade-c)*46:0),l>0?132:0,l>0?255:108);
		web[k]=clamp(city[k]*150+min(70,soft[k]*190),0,255)*(1-.8*c);
	}
	const chain=(m,boost)=>{
		const all=[m];
		for(let q=1;q<4;q++){
			const a=all[q-1],sw=TW>>q-1,dw=TW>>q,dh=TH>>q,b=new Uint8Array(dw*dh);
			for(let y=0;y<dh;y++) for(let x=0;x<dw;x++){const k=y*2*sw+x*2;b[y*dw+x]=min(255,(a[k]+a[k+1]+a[k+sw]+a[k+sw+1])*.25*boost);}
			all.push(b);
		}
		return all;
	};
	maps=[chain(surf,1),chain(lit,1.04),chain(web,1.28)];
}

/* ── The view: what every pixel sees ── */
const ALT=.1,LIMB=.615,ROLL=.06;
function build(){
	if(!ctx||!w||!h) return;
	if(!maps) makeMaps();
	W=ceil(w/GRID);
	H=ceil(h/GRID);
	lo=new OffscreenCanvas(W,H);
	lc=lo.getContext('2d');
	img=lc.createImageData(W,H);
	out=new Uint32Array(img.data.buffer);
	base=new Uint32Array(W*H);
	limb=floats(W).fill(H);
	const t=FOLLOW_THEME&&theme&&theme.colors,
	gold=rgb(t?t.accent:COLOR_LIGHTS),rose=rgb(t?t.accent2:COLOR_AURORA),blue=rgb(t?t.accent3:COLOR_AIR),
	white=[255,255,255],calm=floats(W);
	for(let x=0;x<W;x++) calm[x]=calmAt(x);
	// Every color Earth can have: surface, cloud, lights, air, sun and calm
	const ground=ramp(dark?'050a1d 071029 0a1938 0d2547 151a2f 1f2238 2b2a3e 3a3644':'1b7cae 2791bd 42aecb 7dd1d4 b5c582 dcc88a d9b170 bd8a50'),
	vapor=ramp(dark?'050a1d 14284a 1e3960 2c5180 426f9f 6391bd 93b9d8 c8e0ee':'ffffff a9d3e4 bbdeeb d0e8f1 e3f2f7 f1f9fb fdfefe ffffff'),
	veil=[0,.4,.66,.82,.92,1,1,1],
	lamps=dark?[white,mix(gold,[70,20,10],.72),mix(gold,[110,30,10],.55),mix(gold,[170,60,10],.4),mix(gold,[240,120,20],.25),gold,mix(gold,white,.45),mix(gold,white,.8)]
		: [white,[242,228,190],[250,242,218],[255,250,236],[246,190,84],[236,158,44],[222,122,34],[206,92,40]];
	const glow=[0,.3,.52,.78,.94,1,1,1],
	far=dark?mix(blue,[8,30,80],.66):[168,217,237],dawn=dark?mix(blue,[120,200,245],.45):[240,251,251];
	for(let i=0;i<131072;i++){
		const s=i&7,c=i>>3&7,l=i>>6&7,a=(i>>9&7)/7,sun=(i>>12&3)/3,k=(i>>14)/7;let q=ground[s];if(!dark&&s<4) q=mix(q,[255,250,214],sun*.85);let v=vapor[c];
		if(dark&&c) v=mix(v,[255,176,138],sun*(.15+c*.09));q=mix(mix(q,v,veil[c]),lamps[l],glow[l]);q=mix(q,mix(far,dawn,sun),a*a*.55+a*.37);lut[i]=pack(quiet(q,k));
	}
	const f=max(W,H*1.05)*.66,D=1+ALT,dip=acos(1/D),cr=cos(ROLL),sr=sin(ROLL),
	pitch=dip-atan((LIMB-.5)*H/f),cp=cos(pitch),sp=sin(pitch),
	ray=(x,y)=>{
		const a=(x+.5-W/2)/f,b=-(y+.5-H/2)/f,X=a*cr-b*sr,Y=a*sr+b*cr,d=sqrt(1+X*X+Y*Y);return [X/d,(cp+Y*sp)/d,(Y*cp-sp)/d];
	};
	// Where the sun will rise: on the horizon, left of the text
	let sunY=H*.5;
	const sunX=W*(.24-.09*smooth(1500,2200,w));
	while(sunY<H&&asin(-ray(sunX,sunY)[2])<dip) sunY++;
	const sun=ray(sunX,sunY),all=W*H;
	pos=new Int32Array(all);eu=new Int16Array(all);ev=new Int16Array(all);em=new Uint8Array(all);ed=new Uint32Array(all);eb=new Uint8Array(all);step=floats(H);
	n=0;
	const night=ramp('060b1b 080f24 0b1630 0f2144 15325f'),air=[...night,mix(blue,[18,60,130],.6),mix(blue,[24,90,180],.25),blue,mix(blue,[150,225,255],.5),[190,236,252],white],
	day=ramp('fbfefe f1fafd e3f4fb d2edf8 bde4f4 a4d9ef 88cbe8 6bbbdf'),
	fire=ramp('c8483c f47a3e ffab54 ffd588 fff2cc'),
	milk=(x,y)=>{const g=(y-H*.42+(x-W*.5)*.52)/(H*.17);return exp(-g*g);};
	for(let y=0;y<H;y++) for(let x=0;x<W;x++){
		const r=ray(x,y),B=D*r[2],disc=B*B-D*D+1,b=bayer(x,y),i=y*W+x;
		// By day the calm part ends in drifts, not in an upright edge
		const k=dark?calm[x]:calmAt(x,120*sin(y*.075+1.4*sin(x*.021+1))+80*sin(x*.05-y*.17)-70),
		away=acos(clamp(r[0]*sun[0]+r[1]*sun[1]+r[2]*sun[2],-1,1));
		if(B<0&&disc>0){
			if(limb[x]===H) limb[x]=y;
			const q=-B-sqrt(disc),px=q*r[0],py=q*r[1],pz=D+q*r[2],
			mu=-(px*r[0]+py*r[1]+pz*r[2]);pos[n]=i;eu[n]=round(atan2(px,pz)/SPAN*TW)&(TW-1);ev[n]=clamp(round(TH-1-(asin(py)/SPAN*TW-60)),0,TH-1);
			const cell=q/f/SPAN*TW;  // texels in a pixel
			em[n]=clamp(round(log2(cell/sqrt(max(mu,.02)))-.8),0,3);step[y]=1/cell;const haze=clamp(exp(-mu*(dark?9:12))*1.08,0,1);let shine=dark?exp(-away*5.5)*1.25:0;
			if(!dark){const gx=(x-W*.15)/(W*.085),gy=(y-H*.92)/(H*.17);shine=exp(-gx*gx-gy*gy)*(.75+.5*sin(y*1.9+sin(x*.21+y*.6)*2.2)+.3*sin(x*.5+y*2.7));}
			ed[n]=(level(haze*7+b,7)<<9)|(level(shine*3+b,3)<<12)|(level(k*7+b,7)<<14);eb[n++]=b*255;continue;
		}
		const up=(dip-asin(-r[2]))*f*640/max(W,320);let c;
		if(dark){
			const near=exp(-away*3.4),v=(.62+.5*near)*exp(-up/(1.6+9*near*near))+.62*near*exp(-up/(14+30*near))+.2*exp(-up/70)+.24*milk(x,y)*(.6+.4*sin(x*.045+2.2*sin(y*.06+x*.013)));
			c=pick(air,v,b);const warm=up/(9*pow(near,1.7)+.01);if(near>.3&&warm<1) c=pick(fire,warm,b);const star=hypot((x-sunX)*.8,y-sunY)/9;
			if(star<.7+b*.5) c=star<.8?white:fire[4];
		} else {
			const side=abs(x/W-.5)*2,sx=x-W*.15,sy=y-H*.2,d=hypot(sx,sy)*640/max(W,320);c=pick(day,.9*exp(-up/46)+.52*pow(side,1.8),b);const halo=exp(-max(0,d-15)/15);
			if(halo+b*.34>.5) c=[255,246,214];if(halo+b*.3>.84) c=[255,231,158];if(d<15) c=hypot(sx+3,sy+3)*640/max(W,320)+b*4<13?[255,232,142]:[255,212,96];
			if(up*max(W,320)<830) c=[255,255,255];
		}
		base[i]=pack(quiet(c,dark?k:k+(calm[x]*.8-k)*smooth(.13,.05,hypot(x-W*.15,y-H*.2)/W)));
	}
	stars=[];
	if(dark){
		const rnd=seeded(4711);
		for(let i=0;i<STARS*4;i++){
			const x=floor(rnd()*W),y=floor(rnd()*H*.84),m=rnd(),hue=rnd();if(y>limb[x]-10||rnd()>.3+.7*milk(x,y)) continue;
			const c=hue<.6?[190,214,246]:hue<.85?[255,224,178]:[255,178,160],
			e=m>.93?1:.28+m*.55;
			for(const [dx,dy,a] of m>.975?[[0,0,1],[1,0,.45],[-1,0,.45],[0,1,.45],[0,-1,.45]]:[[0,0,e]]){
				const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W) base[Y*W+X]=pack(quiet(mix(night[0],c,a),calm[X]));
			}
			if(m>.8) stars.push(y*W+x,pack(quiet(mix(night[1],c,e*.45),calm[x])),rnd()*6.3);
		}
		// The thin moon that goes ahead of the sun
		const mx=round(W*.095),my=round(H*(W<220?.08:.24)),R=11;
		for(let y=-R;y<=R;y++) for(let x=-R;x<=R;x++){
			if(x*x+y*y>R*R+4||mx+x<0) continue;const lit=hypot(x-4.5,y+5)>R+.5,sea=sin(x*.9+2)*sin(y*.8+x*.3)>.35;
			base[(my+y)*W+mx+x]=pack(quiet(lit?(hypot(x-3,y+3.4)>R+1?[255,246,222]:[232,196,168]):sea?[20,32,62]:[27,42,76],calm[mx+x]));
		}
	}
	auroraRamp=[[90,255,176],[64,240,160],[44,214,160],[40,160,170],mix(rose,[60,110,190],.4),rose,mix(rose,[120,40,130],.3)];
	ink={spark:css(dark?mix(gold,white,.6):[226,134,16]),tail:css(dark?gold:[244,178,66]),glint:css(dark?white:[255,214,92]),ray:css(dark?mix(blue,white,.55):[220,124,12]),red:css([255,92,84]),green:css([92,240,160]),sat:dark?['#8fa6cc','#f2d9b4','#3a5596']:['#7f93ab','#9aa9ba','#c8912f']};
	buildShip(gold,calm);
}

/* ── The station: solid shapes, lit and drawn pixel by pixel ── */
let mat=0,best=0;
const box=(x,y,z,a,b,c)=>{const X=abs(x)-a,Y=abs(y)-b,Z=abs(z)-c;return hypot(max(X,0),max(Y,0),max(Z,0))+min(max(X,Y,Z),0);};
const can=(along,p,q,half,r)=>{const a=abs(along)-half,b=hypot(p,q)-r;return hypot(max(a,0),max(b,0))+min(max(a,b),0);};
const see=(d,m)=>{if(d<best){best=d;mat=m;}};
const HULL=0,CELLS=1,TRUSS=2,FOIL=3,PLATE=4;
function station(x,y,z){
	best=999;
	see(box(x-50,y,z,112,2.6,2.6),TRUSS);
	// Wings, in pairs above and below the truss
	const near=x<32?-44:92,wx=abs(x-near)-11.5,wy=abs(y);
	see(box(wx,wy-37,z,7.4,29,.4),CELLS);
	see(box(wx,wy-35,z+.9,.7,32,.7),FOIL);
	see(can(x-near,y,z,15,3.6),HULL);
	// The laboratory, a node and the capsule
	see(can(x-21,y+14,z-7,21,8.6)-.6,HULL);
	see(hypot(x+3,y+14,z-7)-8,HULL);
	see(can(z-14,x-42,y+14,15,6.6)-.5,HULL);
	see(can(y+27,x+3,z-7,8,5.4),FOIL);
	see(can(y+36.5,x+3,z-7,1.6,3.4),HULL);
	// Radiators
	see(box(x-62,y+22,z+2,9,18,.5),PLATE);
	// The mast of the dish
	see(can(y-8,x-8,z,7,.9),FOIL);
	return best;
}
function bowl(x,y,z){
	best=999;
	const r=hypot(x,y,z-7),s=max(abs(r-10.5)-.55,z-2.2);
	see(s,HULL);
	see(can(z-1.5,x,y,5,.55),FOIL);
	see(hypot(x,y,z-6.6)-1.5,FOIL);
	return best;
}
function turnTo(yaw,pitch,roll){ // from the view into the object
	const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
	return (x,y,z)=>{const X=x*e+y*f,Y=-x*f+y*e,Y2=Y*c+z*d,Z=-Y*d+z*c;return [X*a-Z*b,Y2,X*b+Z*a];};
}
const YAW=.5,PITCH=.3,TILT=.3;
function render(shape,turn,size,wide,high,ox,oy,paint){
	const depth=floats(wide*high).fill(1e4),dir=turn(0,0,-1),e=.25;
	for(let y=0;y<high;y++) for(let x=0;x<wide;x++){
		const p=turn((x+.5-ox)/size,(oy-y-.5)/size,130);let t=0,d=9;
		for(let i=0;i<70&&t<270;i++){d=shape(p[0]+dir[0]*t,p[1]+dir[1]*t,p[2]+dir[2]*t);if(d<.12) break;t+=d;}
		if(d>.5) continue;
		const X=p[0]+dir[0]*t,Y=p[1]+dir[1]*t,Z=p[2]+dir[2]*t,m=(shape(X,Y,Z),mat),o=best,
		nx=shape(X+e,Y,Z)-o,ny=shape(X,Y+e,Z)-o,nz=shape(X,Y,Z+e)-o,l=hypot(nx,ny,nz)||1,
		cut=max(depth[y*wide+x-1]||0,y?depth[(y-1)*wide+x]:0);depth[y*wide+x]=t;paint(x,y,m,X,Y,Z,nx/l,ny/l,nz/l,cut<9e3&&abs(cut-t)>7);
	}
}
function buildShip(gold,calm){
	unit=clamp(W/640,.62,1.15)*1.12*STATION;
	const wide=ceil(190*unit),high=ceil(230*unit),turn=turnTo(YAW,PITCH,TILT);
	shipX=W-round(158*unit);
	shipY=round(H*.385-high/2);
	const ox=84*unit,oy=high*.5,
	metal=ramp(dark?'0a1228 131e3c 1f2f56 334876 50699a 8b86a0 e09a62 ffc888 fff0d0':'7d97ba 9db4cf bccddf d6e1ea eaf0f3 f8f8f2 fffdf4 ffffff'),
	cells=dark?ramp('0a1034 121b4c 1c2a68 2c3c86 5a4a7c b06a4c f0a04c ffd680'):ramp('96682c b27f2e cd9a36 e3b34a f3ca68 fbdd8c ffebb0'),
	foil=ramp(dark?'1a1626 3a2a34 6a4636 a86c38 eaa648 ffdc8c':'8c6430 b5842f d9a93e f2ca66 ffe69c fff4cc'),
	plate=dark?ramp('101a36 1b2a50 2c4272 48649a 8ba0c4 f0b888 ffe2bc'):ramp('a9bdd3 c3d3e2 dbe6ee edf3f6 fafcfc ffffff'),
	toView=(v,X,Y,Z)=>v[0]*X+v[1]*Y+v[2]*Z,
	shade=(turnBy,sprite,sw,sx,sy)=>{
		const sun=turnBy(-.83,dark?-.34:.5,dark?.28:.55),earth=turnBy(0,-1,.1),eye=turnBy(0,0,1);
		return (x,y,m,X,Y,Z,nx,ny,nz,edge)=>{
			const b=bayer(x+sx,y+sy)*.8+.1,key=max(0,toView(sun,nx,ny,nz)),low=max(0,toView(earth,nx,ny,nz)),face=max(0,toView(eye,nx,ny,nz));
			let v=dark?.1+low*.24+face*.14+pow(key,1.4)*.95:.2+key*.72+low*.1+face*.12,r=metal,c=null;
			if(m===CELLS){
				r=cells;const gx=abs(abs(X-(X<32?-44:92))-11.5),gy=abs(Y)-8;
				// Sunlight slides along the wing
				v=(dark?.16:.4)+.5*smooth(70,0,hypot(Y+(dark?62:-62),(X+60)*.8))+.1*sin(Y*.09);if(gy%5.8<1) v-=.16;if(gx>6.5) v+=.22;
			} else if(m===TRUSS){
				const k=(X+200)%8,q=(Y+Z+5.2)*.9;if(abs(k-q)<1.1||k<1.2) v+=.24;else v-=.12;
			} else if(m===FOIL){r=foil;v+=.12;} else if(m===PLATE){r=plate;if((Y+90)%4.2<.9) v-=.2;} else if(turnBy===turn){
				const q=(X+99)%7.5;if(X>5&&X<33&&Z>9&&abs(Y+14.5)<2.2&&q>2.2&&q<5.8) c=dark?(q>4.6?[255,240,190]:gold):[52,104,146];else if(X<2?abs(X)<1:q<.9&&X<34) v-=.14;
				if(Z>27&&hypot(X-42,Y+14)<3.6) c=dark?[255,226,160]:[58,104,142];
			}
			if(edge) v-=.3;c=quiet(c||pick(r,clamp(v,0,1),b),calm[clamp(x+sx,0,W-1)]**(w>1900?2.5:1));sprite[y*sw+x]=pack(c);
		};
	};
	const picture=(sw,sh,draw)=>{
		const s=new OffscreenCanvas(sw,sh),g=s.getContext('2d'),d=g.createImageData(sw,sh);draw(new Uint32Array(d.data.buffer));g.putImageData(d,0,0);return s;
	};
	ship=picture(wide,high,(px)=>render(station,turn,unit,wide,high,ox,oy,shade(turn,px,wide,shipX,shipY)));
	// A point of the station in the picture
	const spot=(X,Y,Z)=>{const ax=turn(1,0,0),ay=turn(0,1,0);return [shipX+ox+toView(ax,X,Y,Z)*unit,shipY+oy-toView(ay,X,Y,Z)*unit];};
	const top=spot(8,19,0),size=ceil(DS*unit);
	dishX=round(top[0]-size/2);
	dishY=round(top[1]-size/2);
	ink.lamp=[spot(-62,66,0),spot(-62,-66,0)].map((p)=>p.map(round));
	dish=[];
	for(let i=0;i<DISHES;i++){
		const t=turnTo(i/DISHES*6.2832,.5,0);dish.push(picture(size,size,(px)=>render(bowl,t,unit,size,size,size/2,size/2,shade(t,px,size,dishX,dishY))));
	}
}

/* ── Every picture ── */
function drawEarth(){
	const [S,C,L]=maps,shift=floor(turned),M=TW-1,lamp=(dark?1:.4)*CITIES,wave=ai.write>.02,cx=ai.cx,cy=ai.cy;
	for(let k=0;k<n;k++){
		const m=em[k],i=(ev[k]>>m)*(TW>>m)+((eu[k]+shift&M)>>m),b=eb[k],p=pos[k];let l=L[m][i];
		if(l){
			if(wave){ // the web pulses outward from the town that sends
				const dx=p%W-cx,dy=(p/W|0)-cy,d=sqrt(dx*dx+dy*dy*3);l*=lamp*(1+ai.write*(dark?.75:1.9)*(.5+.5*sin(d*.11-time*2.6))*max(0,1-d/190));
			} else l*=lamp;l=l*7+b>>8;if(l>7) l=7;
		}
		out[p]=lut[ed[k]|(S[m][i]*7+b>>8)|(C[m][i]*7+b>>8)<<3|l<<6];
	}
}
// Adds light to a pixel
function add(p,r,g,b,a){
	const c=out[p],R=(c&255)+r*a,G=(c>>8&255)+g*a,B=(c>>16&255)+b*a;
	out[p]=(255<<24|(B>255?255:B)<<16|(G>255?255:G)<<8|(R>255?255:R))>>>0;
}
function drawAurora(){
	const t=time*.16,from=floor(W*.5),scale=max(W,320)/640;
	for(let x=from;x<W;x++){
		const u=(x-from)/(W-from),X=x/scale,room=smooth(0,.3,u),soft=.2*(1-.72*calmAt(x));
		for(let band=0;band<2;band++){
			const fold=sin(X*.024+t*1.1+band*2.4)+.6*sin(X*.057-t*.9+band),
			rays=.78+.1*sin(X*.61+fold*4+t*2)+.12*sin(X*.27-fold*7-t*1.4),
			a=AURORA*room*rays*clamp(.62+.42*sin(X*.019-t*.8+band*2.9),.1,1)*(band?.7:1),
			foot=limb[x]-(4+band*9+fold*3.4)*scale,tall=(52+9*fold+14*(rays-.78))*scale;
			for(let k=-2;k<tall;k++){
				const y=floor(foot-k),v=k<0?.5:1-k/tall;if(y<0||y>=limb[x]) continue;const q=floor(a*(k<0?.4:.3+.7*v*v)*smooth(0,.4,v)*4.6+bayer(x,y));
				if(q>0){const c=auroraRamp[level((1-v)*8.5+bayer(x+2,y)-.4,6)];add(y*W+x,c[0],c[1],c[2],min(q,4)*soft);}
			}
		}
	}
}
function drawStorm(dt){
	storm.age+=dt;
	if(STORMS>0&&(storm.wait-=dt)<0){
		storm.wait=STORMS*(.4+random()*1.2);
		// In far cloud beside the text
		for(let i=0;i<60;i++){
			const left=random()<.5,x=floor((left?random()*.3:.7+random()*.3)*W),y=floor(limb[x]+H*(.03+random()*.13));if(y>=H||(out[y*W+x]>>8&255)<62) continue;
			storm.x=x;storm.y=y;storm.r=(7+random()*9)*max(.6,W/640);storm.age=0;break;
		}
	}
	const a=storm.age;
	if(a>1.5) return;
	const light=smooth(0,.12,a)*(1-smooth(.2,.5,a))+.8*smooth(.45,.6,a)*(1-smooth(.7,1.5,a)),r=storm.r,k=1-.7*calmAt(storm.x);
	for(let y=floor(-r*.6);y<r*.6;y++) for(let x=floor(-r*1.5);x<r*1.5;x++){
		const X=storm.x+x,Y=storm.y+y,d=1-hypot(x/1.5,y/.6)/r;if(d<=0||X<0||X>=W||Y>=H||Y<limb[X]) continue;
		const p=Y*W+X,q=floor(light*d*((out[p]>>8&255)/50)*4+bayer(X,Y));if(q>0) add(p,190,196,255,min(q,5)*.13*k);
	}
}
const fade=(a)=>{lc.globalAlpha=a;};
const dot=(x,y,a,b)=>lc.fillRect(round(x),round(y),a||1,b||1);
function drawMeteor(dt){
	meteor.age+=dt;
	if(METEORS>0&&(meteor.wait-=dt)<0){
		meteor.wait=METEORS*(.5+random());meteor.age=0;meteor.x=W*(random()<.5?.02+random()*.12:.76+random()*.1);meteor.y=H*(.84+random()*.04);
	}
	const t=meteor.age/1.3;
	if(t>1) return;
	for(let i=0;i<14;i++){
		fade(sin(t*3.14)*(1-i/14)*.9);lc.fillStyle=i<3?ink.glint:ink.ray;dot(meteor.x+t*46-i,meteor.y+(t*46-i)*.34);
	}
}
function drawSatellite(dt){
	ai.glint+=dt;
	const slim=W<220,x=round(W*(slim?.5:.235)+sin(time*.021)*W*.03),y=round(H*(slim?.11:.4)-sin(time*.021+.4)*H*.04),c=ink.sat,k=1-.5*calmAt(x);
	fade(k);
	lc.fillStyle=c[2];dot(x-6,y-1,4,3);dot(x+3,y-1,4,3);
	lc.fillStyle=c[0];dot(x-2,y,5,1);dot(x-4,y-1,1,3);dot(x+5,y-1,1,3);
	lc.fillStyle=c[1];dot(x-1,y-1,3,3);dot(x,y-3,1,2);
	const t=ai.glint/2.2;
	if(t>1) return;
	const s=sin(min(1,t)*3.1416),r=round(s*15);
	for(let i=0;i<=r;i++){
		fade(k*min(1,s*1.3)*(1-i/(r+1)));lc.fillStyle=i<5?ink.glint:ink.ray;dot(x-i,y);dot(x+i,y);dot(x,y-i);dot(x,y+i);
		if(i<r*.4){dot(x-i,y-i);dot(x+i,y-i);dot(x-i,y+i);dot(x+i,y+i);}
	}
}
// The brightest town below the station
function findTown(){
	let top=-1;
	for(let k=0;k<n;k++){
		const x=pos[k]%W,y=pos[k]/W|0;if(x<W*.78||x>W*.95||y<limb[x]+H*.06||y>H*.95) continue;const m=em[k],row=(ev[k]>>m)*(TW>>m),u=eu[k]+floor(turned)&(TW-1);let s=0;
		for(let i=-3;i<4;i++) s+=maps[2][m][row+((u+i&(TW-1))>>m)];
		if(s>top){top=s;ai.cx=x;ai.cy=y;}
	}
	ai.from=turned;
}
function drawLights(dt){
	ai.want=min(10,ai.want);
	ai.rate-=dt;
	if(ai.state==='writing'&&ai.rate<0&&ai.want>=1){
		for(let i=0;i<MAXP;i++) if(pt[i]<0){pt[i]=0;pv[i]=.24+random()*.1;pb[i]=random()*2-1;ai.want--;ai.rate=.13;break;}
	}
	const ex=dishX+DS*unit/2,ey=dishY+DS*unit/2,sx=ai.cx-(turned-ai.from)*step[clamp(ai.cy,0,H-1)],sy=ai.cy;
	for(let i=0;i<MAXP;i++){
		if(pt[i]<0) continue;pt[i]+=dt*pv[i];
		if(pt[i]>=1){pt[i]=-1;continue;}
		for(let k=6;k>=0;k--){
			const q=pt[i]-k*.0065;if(q<0) continue;const e=q*q*(1.6-.6*q),mx=max(sx,ex)+(26+pb[i]*9)*unit,my=(sy*2+ey)/3,r=1-e;
			lc.fillStyle=k?ink.tail:ink.spark;
			const X=r*r*sx+2*r*e*mx+e*e*ex,Y=r*r*sy+2*r*e*my+e*e*ey;fade((1-k*.14)*smooth(0,.06,q)*(1-smooth(.93,1,q))*(1-.45*calmAt(X)));dot(X,Y,k?1:2,k?1:2);
		}
	}
	fade(1);
}
function frame(now){
	requestAnimationFrame(frame);
	if(!ship) return;
	// 12 pictures a second at rest, 24 while the AI works
	const busy=ai.state!=='idle'||ai.write>.02||ai.glint<2.3;
	if(now<due) return;
	due=now+(busy?38:80);
	const dt=last?min((now-last)/1000,.1):0;
	last=now;
	time=(time+dt*(reduced?.15:1))%62831.8;
	turned=(turned+dt*TURN*(reduced?.15:.75))%TW;
	const working=ai.state!=='idle'&&ai.state!=='writing';
	ai.think+=((working?1:0)-ai.think)*min(1,dt*2);
	ai.write+=((ai.state==='writing'?1:0)-ai.write)*min(1,dt*1.4);
	if(!reduced) ai.turn=(ai.turn+dt*ai.think*7.5)%DISHES;
	out.set(base);
	if(dark&&!reduced) for(let i=0;i<stars.length;i+=3) if(sin(time*.7+stars[i+2])>.55) out[stars[i]]=stars[i+1];
	drawEarth();
	if(dark){if(AURORA>0) drawAurora();if(!reduced) drawStorm(dt);}
	lc.putImageData(img,0,0);
	if(dark&&!reduced) drawMeteor(dt);
	drawSatellite(dt);
	fade(1);
	lc.drawImage(ship,shipX,shipY);
	lc.drawImage(dish[floor(ai.turn)%DISHES],dishX,dishY);
	if(dark) for(let i=0;i<2;i++){
		fade((.35+.65*smooth(.2,.9,sin(time*1.3+i*2)))*(1-.7*calmAt(ink.lamp[i][0])));lc.fillStyle=i?ink.green:ink.red;dot(ink.lamp[i][0],ink.lamp[i][1],2,2);
	}
	fade(1);
	if(!reduced) drawLights(dt);
	ctx.drawImage(lo,0,0,W*GRID,H*GRID);
}
function size(d){
	w=d.width;
	h=d.height;
	dpr=min(2,d.dpr||1);
	if(!ctx) return;
	canvas.width=max(1,round(w*dpr));
	canvas.height=max(1,round(h*dpr));
	ctx.setTransform(dpr,0,0,dpr,0,0);
	ctx.imageSmoothingEnabled=false;
	build();
}
self.onmessage=(e)=>{
	const d=e.data;
	switch (d.type){
		case 'init':canvas=d.canvas;
			ctx=canvas.getContext('2d');reduced=!!d.reducedMotion;theme=d.theme||null;dark=!theme||theme.dark!==false;if(!dark) turned=1690;size(d);
			requestAnimationFrame(frame);break;
		case 'resize':size(d);
			break;
		case 'theme':theme=d;
			dark=d.dark!==false;build();break;
		case 'motion':reduced=!!d.reducedMotion;
			break;
		case 'activity':if(!ANSWER||!ship) break;
			if(d.state==='writing'){
				if(ai.state!=='writing'){findTown();ai.want=2;}
				ai.want+=(d.chars||0)/14;
			}
			if(d.state==='idle'&&d.ended==='done'&&!reduced) ai.glint=0;ai.state=d.state;break;
	}
};
