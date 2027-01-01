/**
 * Title: Glasshouse
 * Description: Inside a tall iron and glass palm house in pixel art, with giant plants and a lily pond: a rainy night in Dark, a sunny day in Light. Drops fall into the pond while the AI thinks, a vine climbs the iron and blooms while it writes, and a butterfly leaves it at the end.
 */

/* ────────── CONFIGURABLE VARIABLES ────────── */
const PIXEL        = 4;     // size of one pixel, in px (3-8)
const SPEED        = 1;     // how fast everything moves (0-3)
const PLANTS       = 1;     // size of the plants (0.6-1.3)
const SWAY         = 1;     // how far the leaves and baskets sway (0-3)
const RAIN         = 90;    // drops that run down the glass, in Dark (0-200)
const LIGHTNING    = 50;    // average seconds between soft glows of far lightning, in Dark; 0 for none (0-300)
const LAMPS        = 1;     // strength of the lamps, in Dark (0-1.5)
const BUTTERFLIES  = 5;     // butterflies, in Light (0-8)
const GOLDFISH     = 6;     // fish in the pond (0-10)
const DRIP_EVERY   = 12;    // average seconds between drops into the pond while the AI rests; 0 for none (0-120)
const VINE_LETTERS = 1500;  // letters of an answer until the vine is fully grown (200-8000)
const VINE_STAYS   = 15;    // seconds the vine stays in bloom after an answer (0-120)
const PARROTS      = true;  // the two parrots
const TEXT_CALM    = 1;     // how much the scene softens behind the text, with Calm Chat on (0-1)
const FOLLOW_THEME = true;  // take the flowers from the theme's accents
const COLOR_A      = '#ffb43c';  // the first flower color
const COLOR_B      = '#ff5c9a';  // the second
const COLOR_C      = '#b98cff';  // the third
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
const PI=Math.PI;const{floor:D,round:o,max:aj,min:az,abs:ac,sin:J,cos:aq,ceil:bo,hypot:T,pow:aA,exp:dg,atan2:bu}=Math;const cS=0,ao=1,aU=2,bj=3,bD=4,aV=5;
// The arch: where it starts to curve, its rise, the depth of the floor, the distance of the ribs
const aK=()=>Math.random(),S=.75,C=.73,G=.25,bP=.234;let aL,bc,bI,w,h,aY,P,W,H,cA=0,da=0,ay=0;let ak=false,aI=null,F=true,aw='idle';let cx,vy,K0,ae,U,M,lx,ly,bd;let cp,cI,dI,cJ,cK,O,aa,ab,bR,bS,bQ=[],aJ=[],cB=[],Z=[],aW=[],bW=[],am=[];let be=.1,aZ=.1,bE=-1,dc=0,aE=3,aD=-1,bk=14,af=-1;const bf=14,bF=new Float32Array(bf),bG=new Float32Array(bf),aX=new Float32Array(bf).fill(-1);
const ad=(v,a,b)=>aj(a,az(b,v));const aM=(a,b,x)=>{const k=ad((x-a)/(b-a),0,1);return k*k*(3-2*k)};const ba=(dN)=>{const n=parseInt(String(dN).slice(-6),16)||0;return[n>>16&255,n>>8&255,n&255]};const aN=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],ds=(c)=>`rgb(${c.map(o).join(',')})`,Q=(s)=>s.split(' ').map(ba);
const N=(x,y)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};const bJ=(x,s)=>{const i=D(x),f=x-i,k=f*f*(3-2*f);return N(i,s)*(1-k)+N(i+1,s)*k};const ap=(x,y,s)=>{const j=D(y),f=y-j,k=f*f*(3-2*f);return bJ(x,s+j*31)*(1-k)+bJ(x,s+j*31+31)*k};const aB=(x,y)=>((x^y)&1)/2+(y&1)/4+((x^y)&2)/16+(y&2)/32+.03;const bg={
sky:Q('06111c 081a27 0a2431 0d2e3b 123b46 1b4d55 2b686b 4d8d87 86baa8 c6e3c8 f6fbe4'),iron:Q('030a13 081722 122c38 28555b 72a89c'),floor:Q('06131d 091d28 0e2a34 163c44 285a5d'),green:[Q('05131f 08212c 0d343a 155048 257258 4b9c74 9ad6a6'),Q('0b1d1c 17351f 2f5722 5a8029 93ab38 d3cd58 fff3ae')],
deep:[Q('040f1d 071b2b 0b2c3c 11444c 1c625f 3a8a80 88c8b4'),Q('0a1a20 122e27 20502f 3e7636 76a044 b9c763 fbf0b0')],wood:[Q('0a1020 161a2c 28283a 43404e 6e6a70'),Q('22141a 43241c 724020 a8682c e6a850')],stone:[Q('0a1824 122834 1f3e48 356065 64938c'),Q('241d22 463428 78592f b38a44 f0cd7c')],water:Q('04121e 071e2a 0a2d38 10424b 206369 5a9f98 c4ead0'),night:ba('0d1a3c'),shine:ba('d8f4dc')};const aQ={
sky:Q('54b4e9 76c6f0 96d5f4 b4e2f6 cdedf7 e1f5f6 f0faf3 fbfdf0 fffbe2 ffffff ffffff'),iron:Q('4f8d92 86b9b6 bcdcd4 e6f5ee ffffff'),floor:Q('cdbb96 e4d2aa f3e5c4 fbf1d9 fffaea'),green:[Q('0f4a4a 16694a 278b47 4fae43 8bcc47 c4e560 f2f9a8')],deep:[Q('123f56 17605f 1f8263 3fa56a 74c67c aee29a e9f8c8')],wood:[Q('5a3340 84503f b27746 dca45c fbd68e')],stone:[Q('8a7f92 b0a39c d3c6ac eee2c6 fffbe8')],
water:Q('1f7f9a 3a9fb4 5fbccb 8cd5dc bae8ea e2f7f2 ffffff'),night:ba('6a2f86'),shine:ba('fff6dc')};
// Laid out from the window alone; an open sidebar moves the text to the right by 130
const bp=()=>w/2-594,bK=(px)=>aM(-60,aj(160,bp()*.3),ac(px-w/2)-(w<1100?9999:px<w/2?500:560));
function av(W,H){const c=new OffscreenCanvas(aj(1,W),aj(1,H)),g=c.getContext('2d'),img=g.createImageData(c.width,c.height);return bI={c,g,img,d:img.data,W:c.width,H:c.height,mark:new Int32Array(c.width*c.height)}}
function bb(x,y,c,a=255){const p=bI;x=o(x);y=o(y);if(x<0||y<0||x>=p.W||y>=p.H)return;const i=(y*p.W+x)*4,d=p.d;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a}
function bv(x,y,id,k){const p=bI;x=o(x);y=o(y);if(x<0||y<0||x>=p.W||y>=p.H)return;const j=y*p.W+x,i=j*4,d=p.d,n=F?[3,9,24]:[14,50,84];if(p.mark[j]==id||!d[i+3])return;p.mark[j]=id;for(let c=0;c<3;c++)d[i+c]+=(n[c]-d[i+c])*k}
function aO(){const p=bI;p.g.putImageData(p.img,0,0);p.mark=p.d=p.img=null;return p.c}
// Behind the text everything moves toward one quiet tone
function bq(){const p=bI,d=p.d,cP=F?50:222,to=F?[6,20,30]:[246,252,240];for(let x=0;x<p.W;x++){const k=(CALM_CHAT ? TEXT_CALM : 0)*(1-bK(x*P));if(k>0)for(let y=0;y<p.H;y++){const i=(y*p.W+x)*4;if(!d[i+3])continue;const l=(aj(d[i],d[i+1],d[i+2])+az(d[i],d[i+1],d[i+2]))/2,t=(F?(l>cP?1-cP/l:0):l<cP?(cP-l)/(248-l):0)*k;for(let c=0;c<3;c++)d[i+c]+=(to[c]-d[i+c])*t}}}
function bX(x,y){let k=0;if(F)for(const l of aJ)k+=LAMPS*aA(aj(0,1-T(x-l[0],y-l[1])/l[2]),1.6);return az(1,k)}
// A tone in moonlight or lamp light
function E(x,y,al,I){const p=bI;x=o(x);y=o(y);if(x<0||y<0||x>=p.W||y>=p.H)return;const k=I[1]?bX(x+(p.ox||0),y+(p.oy||0)):0,g=aB(x,y),r=I[k*1.5>aB(x+1,y+2)?1:0],n=r.length-1;bb(x,y,r[ad(D((al+k*.3)*n+g),0,n)])}
// A leaf or petal along a bent midrib, with veins, tears and holes
function aG(x,y,a,aF,cy,aC,V,I,aT,dB){const id=++bd,st=.5,n=bo(aF/st),dF=V==ao?aj(3,aF/30):V==aU?aF/7:aj(3,aF/8),dh=V==ao?.25:V==bj?3:.7,cC=N(id,3)*.12;for(let ah=0;ah<2;ah++){let X=x,Y=y;for(let i=0;i<n;i++){const t=(i+.5)/n,A=a+aC*t,ux=aq(A),uy=J(A);X+=ux*st;Y+=uy*st;const di=V==ao?aA(az(1,t*6),.6)*aA(1-aA(t,4),.75)*(1-t*.2)
:V==bj?aA(J(PI*aA(t,.55)),.6):V==aU||V==bD?aA(J(PI*aA(t,.52)),.75):aA(J(PI*aA(t,.8)),.8);const cT=V==aU||V==bD?aF*.24*aA(1-t,3):0;for(let q=-1;q<2;q+=2){const nx=-uy*q,ny=ux*q,cQ=ad((nx*(lx-X)+ny*(ly-Y))/T(lx-X,ly-Y)*1.6,-1,1),ax=cy*di*(q<0?dB:1);for(let v=0;v<=ax;v+=st){const f=v/aj(1,ax),r=(i*st-v*dh)/dF+40,k=D(r),bs=r-k;if(V==ao&&N(k,id+q)>.72&&f>.2+N(k,id+q+5)*.5&&bs<.12+f*.3)continue;
if(V==aU&&t<.9&&t>.1&&((f>.5&&bs<.34*aM(.45,.7,f)+.03)||(f>.2&&f<.38&&bs>.08&&bs<.34)))continue;const px=X+nx*v-ux*cT*f,py=Y+ny*v-uy*cT*f+(V==ao?f*f*cy*.25:0);if(!ah){if(V!=aV)bv(px+2,py+4,id,F?.5:.4);continue}let al=.38+aT+cC+cQ*.15+t*.1;if(V==aV)al=.45+aT+f*.1+t*.35-(v<.6&&t<.6?.25:0);else{al+=(bs-.5)*(V==ao?.1:.17)+(ap(px/9,py/9,7)-.5)*.2;if(bs*dF<1&&v>1&&V!=bj)al+=V==ao?.1:.17;
if(ax-v<1)al+=cQ>0?.24:-.06;if(v<.8)al+=t<.93?.36:0;else if(v<2)al-=.13}E(px,py,al,I)}}}}}const X0=(x,a,b,l)=>{for(let i=0;i<16;i++)x+=aq(a+b*(i+.5)/16)*l/16;return x};const Y0=(y,a,b,l)=>{for(let i=0;i<16;i++)y+=J(a+b*(i+.5)/16)*l/16;return y};
function bL(x,y,a,aF,aC,r0,r1,I,aT){for(let i=0;i<aF*2;i++){const t=i/aF/2,A=a+aC*t,r=r0+(r1-r0)*t,s=-J(A)*(lx-x)+aq(A)*(ly-y)>0?1:-1;x+=aq(A)/2;y+=J(A)/2;for(let v=-r;v<=r;v+=.5)E(x-J(A)*v,y+aq(A)*v,.42+aT+s*v/aj(1,r)*.28,I)}return[x,y]}
function cq(x,y,a,aF,aC,dm,dC,I,aT){const id=++bd,n=bo(aF);for(let ah=0;ah<2;ah++){let X=x,Y=y;for(let i=0;i<n;i++){const t=i/n,A=a+aC*t*(.5+t*.5);X+=aq(A);Y+=J(A);if(i%2==0&&t>.06)for(let q=-1;q<2;q+=2){const L=dm*aA(J(PI*aA(az(1,t*.94+.05),.65)),.8),B=A+q*(1.15-t*.5),cQ=-J(A)*q*(lx-X)+aq(A)*q*(ly-Y)>0;for(let v=0;v<L;v+=.7){const k=v/L,px=X+aq(B)*v,py=Y+J(B)*v+k*k*dC*L;
if(!ah){bv(px+2,py+4,id,.35);continue}const al=.34+aT+(cQ?.16:-.06)+k*.16+t*.12+(i%4?-.1:.06);E(px,py,al,I);if(L>9&&k<.7)E(px,py+1,al-.14,I)}}if(ah)E(X,Y,.6+aT,I)}}}
function bY(x,y,rx,ry,I,aT,bU){for(let b=-ry;b<=ry;b++)for(let a=-rx;a<=rx;a++){const q=T(a/rx,b/ry)+(bU?(N(o(a)+50,o(b)+o(x))-.5)*bU:0);if(q<=1)E(x+a,y+b,.5+aT+((lx>x?a:-a)/rx-b/ry)*.3+(bU?N(o(a),o(b)+9)-.5:0)*.4,I)}}
function bw(c){const ag=F?bg:aQ,cD=(c,n,s)=>[aN(c,n,.72),aN(c,n,.42),aN(c,n,.14),aN(c,s,.25),aN(c,s,.62)];return F?[cD(aN(c,[60,120,200],.22),ag.night,ag.shine),cD(aN(c,[255,190,90],.15),ba('3c1030'),ba('fff0b8'))]:[cD(c,ag.night,ag.shine)]}
function bZ(x,y,r,I,cz){const id=++bd;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(T(a,b)<r*1.02)bv(x+a+1,y+b+2,id,.5);for(let k=0;k<3;k++)aG(x,y,-PI/2+k*2.094,r,r*.26,0,aV,I,-.2,1);for(let k=-1;k<2;k+=2)aG(x,y,-PI/2+k*1.3,r*1.08,r*.52,0,aV,I,.05,1);bY(x,y+r*.28,aj(1,r*.2),aj(1,r*.3),cz,.15,0)}
function bz(x,y,a,aF,aC,n,r,I,cz){bL(x,y,a,aF,aC,.6,.5,O,0);for(let k=0;k<n;k++){const t=1-k/n*.74,X=X0(x,a,aC*t,aF*t),Y=Y0(y,a,aC*t,aF*t);if(k<2)bY(X,Y+2,1.4+k*.6,1.8+k*.6,I,0,0);else bZ(X+(k&1?-1:1)*r*.62,Y+r*.3,r*(.72+k/n*.34),I,cz)}}
// The building, traced pixel by pixel
function cl(){const ag=F?bg:aQ,bn=ag.sky,n=bn.length-1,g=av(W,H),p=av(W,H),cR=w>=1100;const cU=H*.06,cE=(x,y,t)=>{const q=bK(x*P),c=ag.iron[ad(D(t*4+aB(x,y)),0,4)];bb(x,y,q<1?aN(F?bn[3]:bn[4],c,(F?.34:.22)+(F?.66:.78)*q):c)};for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+.5-cx,dx=ac(X)||.01,up=(vy-y)/ae,dq=T(dx,up),au=bK(x*P),g1=aB(x,y);let k,u,cF=0;if(up<0&&-up/G>dx){k=-up/G;cF=1;u=0}
else if(up/dx<=S){k=dx;u=up/k}else{const a=dx*dx+up*up/C/C,b=up*S/C/C,q=(b+Math.sqrt(aj(0,b*b-a*(S*S/C/C-1))))/a;k=1/q;u=S+bu((up*q-S)/C,dx*q)*.86}const bA=T(x-lx,(y-ly)*1.1)/H,v=y/vy,aR=ap(x/42+y/60,y/13,400)*.65+ap(x/15,y/6,500)*.35;let t;if(F){t=1.3+au*2.1+v*1.3+dg(-bA*4.4)*5.6*(.45+aR)+(aR-.5)*(1.4+au*2.4);if(bA*H<cU&&cR)t=aj(t,(aR>.6?7.4:8.5)+ap(x/5,y/5,40)*1.7-(x<lx?.3:0)+(1-bA*H/cU)*.6);
t=az(t,4.2+au*6)}else{t=.6+(1-au)*3.3+v*3+dg(-bA*4.4)*7;if(aR>.54)t=aj(t,4.4+(aR-.54)*22*(.5+au*.5));t=az(t,5.4+au*4)}const du=vy-H*(.05+bJ(x/23,60)*.07+bJ(x/6,61)*.018),bM=y>du;if(bM)t=F?1.6+au*.8+bJ(x/3,y)*.4:1;const cV=(t)=>bM&&!F?aN(aN(bn[4],[122,190,122],.35+au*.3),[255,255,240],ad(.62-au*.3+(D((t-1)*3+ap(x/5,y/4,62)*3+g1)/3-.5)*.24,0,1)):bn[ad(D(t+g1),0,n)];if(k<K0){ // the far end
const ex=dx/K0,ey=up/K0,r=T(ex,(ey-S)/C),a=bu((ey-S)/C,ex);let bT=0;if(ey>S){const s=a/(PI/12);if(ac(s-o(s))*r*K0*PI/12<.55&&r>.3)bT=.5;if(ac(r-.3)*K0<1||ac(r-.66)*K0<.7)bT=.55}else{const s=ex*6;if(ac(s-o(s))*K0/6<.5)bT=.5;if(ey>0&&ac(ey*4-o(ey*4))*K0*ae/4<.5)bT=.5}if(ac(ey-S)*K0*ae<1.6)bT=.6;if(ey<-G+.09)bb(x,y,F?bn[3]:ag.floor[aB(x,y)>.5?3:4]);else if(bT)cE(x,y,bT);else bb(x,y,cV(t));continue}
const z=K0/k;if(cF){const tx=X/k,cD=z*13,dG=(D(tx*6+60.5)+D(cD))&1;let c=2.1+dG*.9+(ap(x/19,y/3,80)-.5)*(F?1.6:1)-(F?0:.2*(1-au));if(ac(tx)>.62)c=.9+ap(x/4,y/3,81)*1.4;if(ac(ac(tx)-.62)<.025)c=3.6;if(!F){c+=1-au;if(ap(x/11+y/5,y/4,90)>.58)c-=.9}else c=az(c,2.6+au*2);let cr=bX(x,y);
if(F)for(const l of aJ)if(y>l[3])cr+=.9*aj(0,1-ac(x-l[0]+J(y*1.3)*1.5)/(7*U))*(1-(y-l[3])/(H-l[3]))*(N(y,6)>.35?1:.2);const f=ag.floor[ad(D(c+g1),0,4)];bb(x,y,cr*1.1>aB(x+2,y+1)?aN(f,[236,160,70],az(.7,.22+cr*.3)):f);continue}const ca=k/K0,rz=(1-z)/bP,dz=(rz-o(rz))*bP*dq/z,cG=1.05*aA(ca,1.1)+.3,s=rz*4,cb=u<S?(u+G)*7:(u-S)*8.2,db=(cb-o(cb))/7.6*k*(u<S?dx/dq*ae:.9);if(u<-G+.16){
const sx=z*40,sy=(u+G)*25;E(x,y,.42+N(D(sx+(D(sy)&1)*.5),D(sy))*.2-(sy-D(sy)<.14?.2:0)+(u>-G+.14?.25:0),ag.stone);const i=(y*W+x)*4;if(au<1)for(let c=0;c<3;c++)p.d[i+c]+=((F?bn[3]:ag.floor[4])[c]-p.d[i+c])*(1-au)*.85}else if(ac(dz)<cG)cE(x,y,.42+dz/cG*.42*(X*(lx-cx)>0?1:-1)+(ac(dz)<cG*.3?.12:0));else if(ac(u-S)*k<1+ca*.9)cE(x,y,.62-(u-S)*k*.2);else if(ac(db)<.35+ca*.22)cE(x,y,.42-db*.2);
else if(ac(s-o(s))*bP/4*dq/z<.3+ca*.16)cE(x,y,.36);else{const a=D(s),b=D(cb),dd=N(a*7+(X>0?3:0),b);t+=(dd-.5)*(.3+au*.9)+(cb-b-.5)*.5*au;if(dd>.86)t+=.8*au;const dv=ap(x/7,y/7,300)*aM(.55,-.1,u)*au;if(dv>.42)t+=F?.9:1.3;if(F&&N(D(x),D(y/5))>.95)t+=au*1.3;bb(x,y,cV(t));
if(F){const q=dg(-aA(T((x-cx)/(W*.5)+.62,(y/H-.2)*1.3)*2.6,2))*(.3+aR)*au*1.3;if(q>.1){bI=g;bb(x,y,[150,205,205],D(q*6+g1)*26);bI=p}}}}cp=aO();bI=g;cI=aO()}const ar=()=>F?[Q('030a12 071824 10303b 33676b a4d6c2'),bg.wood[1]]:[Q('17484f 286a6c 489290 8ac4b8 e2f6ea')];
// The spiral staircase
function cL(x,bh,R,dD){const I=ar(),ci=aj(4,R*.21),cj=R>17,n=bo((bh-dD)/ci),bt=cj?.5:.7;for(let ah=0;ah<2;ah++){if(ah)for(let y=dD;y<bh+2;y++)for(let a=cj?-2:0;a<(cj?3:2);a++)E(x+a,y,.45+a*.16+(y%24<2?.25:0),I);for(let i=0;i<n;i++){const a0=i*bt+.6;if((J(a0+bt/2)>0)!=(ah==1))continue;const y=bh-i*ci;for(let r=2;r<=R;r+=.5)for(let a=0;a<=bt;a+=.5/R){
const X=x+aq(a0+a)*r,Y=y+J(a0+a)*r*.3,de=r>5&&r<R-2&&(D(r/2.4)+D(a*9))&1;E(X,Y+1,.12,I);E(X,Y,ah?(de?.34:.62):.28+(de?0:.14),I)}for(let j=0;j<(cj?2:1);j++){const a=a0+j*bt/2,X=x+aq(a)*R,Y=y+J(a)*R*.3-j*ci/2;for(let b=0;b<R*.62;b++)E(X,Y-b,(ah?.55:.3)+(b==o(R*.3)?.3:0),I)}for(let a=0;a<bt;a+=.02)for(let b=0;b<2;b++)E(x+aq(a0+a)*R,y-a/bt*ci+J(a0+a)*R*.3-R*.62-b,(ah?.66:.34)+b*.2,I)}}}
function cs(l){const[x,y,,bh]=l,I=ar(),r=l[4]&&aj(3.6,l[4]*U);for(let b=y+r;b<bh;b++){const ax=b>bh-7*U?3:b>bh-12*U||(b-y)%(26*U)<2?2:1;for(let a=-ax;a<=ax;a++)E(x+a,b,.4+a/ax*.25,I)}for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const q=T(a,b)/r;if(q<=1)bb(x+a,y+b,F?(q<.55?[255,250,214]:q<.82?[255,226,140]:[250,180,82]):aN([255,255,250],[150,205,210],ad((a+b)/r*.5+.2,0,1)))}
for(let a=-4;a<5;a++){E(x+a*U,y+r,.6,I);if(ac(a)<3){E(x+a*U,y-r,.7,I)}}for(let b=0;b<4*U;b++)E(x,y-r-b,.8,I)}
const cc='....RRRR|..RRRRRRR|.RWWRRRRRR|KWWKWRRRRR|KKWWWRRRRRr|KK.WWRRRRRr|K..RRRRRRRrr|...RRRRRRRRr|...RRRRRRRRrr|..RRRRRYYRRrr|..RRRRYYYYRrr|..RRRRYYYBBrr|..RRRRGYBBBBr|..rRRRGBBBBBb|...RRRRBBBBBb|...rRRRBBBBbb|....RRRRBBBbb|....kRkRRBBbb|.......RRRBbb|........RRBbb|........RRRBb|.........RRBb|.........rRRb|..........RRb|..........rRB|...........RR|...........rR|............r'.split('|');
function cd(cg,dE){av(13,cc.length);cc.forEach((line,y)=>[...line].forEach((m,x)=>m!='.'&&bb(dE?12-x:x,y,cg[m])));return aO()}
function dJ(x,y,I){const r=8*U;for(let b=0;b<r*1.5;b++)for(let a=-r;a<=r;a++)E(x+a,y-b,.45-a/r*(lx>x?-.3:.3)+(b>r*1.35||b<1||ac(b-r)<1?.2:0),I);for(let k=0;k<=1;k+=.03){for(let b=0;b<3*U;b++)E(x+r+k*r*1.5,y-r*.3-k*r*1.5+b,.5-b*.08,I);E(x-r-J(k*PI)*r*.8,y-r*.3-k*r,.6,I);E(x-r*aq(k*PI)*.8,y-r*1.5-J(k*PI)*r*.8,.7,I)}
for(let b=-3;b<4;b++)for(let a=0;a<3;a++)E(x+r*2.5+a*U+b*.5*U,y-r*1.9+b*U,.75-a*.1,I)}
function dj(x,y,ax,I){const t=15*U;for(let a=0;a<=ax;a++){for(let b=0;b<3;b++){const Y=y-t*.95+b*3*U;E(x+a,Y,.66,I);E(x+a,Y+1,.44,I);E(x+a,y-t*.38+b,.8-b*.22,I)}}const bN=ar();for(const e of[1,ax-1])for(let b=0;b<t;b++)for(let a=0;a<2;a++){E(x+e+a,y-b,.45,bN);if(b<t*.38)E(x+e+a+3,y-b+2,.5,bN)}}
// A hanging basket, which swings
function ce(x,y,r,I,id){const p=av(o(r*5),o(y+r*5)),m=p.W/2;p.ox=x-m;for(let b=0;b<y-r;b++)if(b%3)E(m,b,.55,ar());for(let k=0;k<=1;k+=.02)for(const q of[-1,0,1])E(m+q*k*r,y-r*1.5+k*r*1.5,.5,ar());for(let k=0;k<9;k++){const a=PI*(k+.5)/9;cq(m+aq(a)*r*.5,y,-a,r*1.5,a>PI/2?-2.3:2.3,r*.3,.4,aa,-.05)}
for(let b=0;b<r;b++)for(let a=-r;a<=r;a++)if(T(a/r,b/r)<=1)E(m+a,y+b,.4+(lx>x?a:-a)/r*.2+((o(a+b)%4==0||o(a-b)%4==0)?.22:-.08),F?bg.wood:aQ.wood);for(const k of[0,1,2,5,6,7]){let X=m-r+k*r/3.5,Y=y+2;for(let i=0;i<r*(.9+N(k,id)*2.2);i++){Y+=1;X+=J(i*.3+k)*.25;E(X,Y,.3,O);if((i+k*3)%7==4)aG(X,Y,i&1?.7:2.4,4.5*U+1,2*U,.3,bD,O,.05,1)}}
for(let k=0;k<9;k++)bZ(m+((k*.618)%1-.5)*r*2.2,y-r*(.75-k*.085),4.8*U+.8,k%4==2?am[0]:I,am[0]);return{c:aO(),x:o(x-m),id}}
function bB(){const{x,y,rx,ry}=ab,ag=F?bg:aQ;for(let b=-ry-4;b<ry+9*U;b++)for(let a=-rx-5;a<=rx+5;a++){const q=T(a/rx,b/ry),cz=T(a/(rx+5),b/(ry+3)),dH=T(a/(rx+5),(b-7*U)/(ry+3)),X=o(x+a),Y=o(y+b);if(q<1){let t=1.4+ap(X/13,Y/1.7,130)*2.4+(b/ry)*-.9+(q>.94&&b<0?-1:0);const l=F?aj(0,1-ac(X-aJ[1][0]+J(Y*1.1)*2)/(5*U))*(N(Y,3)>.3?1:0):0;if(F&&ac(a+rx*.28+J(Y)*2)<7*U&&N(Y,4)>.45)t+=1.8;
const c=ag.water[ad(D(t+aB(X,Y)),0,6)];bb(X,Y,l>aB(X,Y)?[250,190,96]:c)}else if(cz<=1)E(X,Y,.72+(N(D(bu(b*4,a)*9),5)-.5)*.2,ag.stone);else if(dH<=1&&b>0)E(X,Y,.34+(N(D(a/8+(D(b/4)&1)*.5),D(b/4))-.5)*.22-(ac(a%8)<1?.1:0),ag.stone)}}
function dK(x,y,r,ch){const ry=r*.3,dO=bw([214,74,92]);for(let b=-ry-1;b<=ry+3*U;b++)for(let a=-r;a<=r;a++){const q=T(a/r,b/ry),an=bu(b/ry,a/r);if(q<=1){const s=an*9/PI,v=ac(s-o(s))*q*r*.25<.28;E(x+a,y+b,q>.86?.84:.52+(v?.18:0)-(q>.72&&b<0?.2:0)+a/r*.08,O)}else if(b>0&&T(a/r,(b-2.4*U)/ry)<=1)E(x+a,y+b,.5,dO)}if(!ch)return;
for(let k=0;k<9;k++){const a=-PI*(.06+k*.11);aG(x,y-1,a,r*(.42+.14*J(-a)),r*.11+.5,0,aV,ch,k%2*.15,1)}bY(x,y-2*U,2*U,1.4*U,am[0],.3,0)}
function cM(){const ag=F?bg:aQ,bH=H*.8,R=(x)=>W-x,m=M,[gold,rose,lilac,coral]=am;av(W,H);const ct=(x,y,n,cY,to,aF,cy,V,I,aT,aC,cZ)=>{for(let i=0;i<n;i++){const a=cY+(to-cY)*((i*.618+.2)%1),b=(aq(a)<0?-1:1)*aC*(cZ?1:.6+ac(aq(a))),l=aF*(.8+N(i,o(x))*.32),al=aT+(i/n-.5)*.18;if(cZ)cq(x,y,a,l,b,cy,V,I,al);else aG(x,y,a,l,cy,b,V,I,al,.45+N(i,8)*.5)}};const aH=(...a)=>ct(...a,1);
aH(m*.66,H*.6,11,-3,-.1,52*U,12*U,.5,aa,-.2,1.5);bL(m*.66,H*.8,-PI/2,H*.2,0,2,2,ag.wood,-.1);ct(m*.9,H*.79,9,-2.9,-.2,32*U,6*U,cS,aa,-.16,1);aH(R(m*.2),H*.79,9,-2.9,-.4,62*U,13*U,.4,aa,-.2,1.3);ct(R(m*.78),H*.79,9,-2.9,-.3,30*U,6*U,cS,aa,-.14,1);cL(m*.68,H*.87,25*U,-10);cs(aJ[2]);cs(aJ[0]);const tx=R(m*.36),ty=H*.46;
for(let y=ty;y<bH;y++){const r=(3.4+2*aM(bH-30*U,bH,y))*U;for(let a=-r;a<=r;a++)E(tx+a+J(y/40)*3,y,.4+a/r*-.2+(N(o(a/2),D((y+ac(a))/3))-.5)*.5,ag.wood)}aH(tx,ty,17,-3.5,.36,74*U,15*U,.45,O,-.02,1.75);dj(R(m*.94),ab.y-H*.045,36*U,ag.wood);cs(aJ[1]);bB();bq();dI=aO();av(W,H);
[[-.5,-.1,15,1],[.38,.35,17,2],[-.02,-.5,11,0],[.62,-.28,12,0],[-.72,.42,10,0]].forEach(([a,b,r,f])=>dK(ab.x+a*ab.rx,ab.y+b*ab.ry,r*U,f?[0,rose,bw([255,236,220])][f]:0));
// The banana at the left
const bx=m*.17,by=H*.6;for(let y=by-6;y<H;y++){const r=(5+3.5*(y-by)/(H-by))*U;for(let a=-r;a<=r;a++)E(bx+a,y,.42+a/r*.25+((y+a*2)%23<2?-.2:0)+(ac(a-J(y/30)*r*.6)<.7?.15:0),O)}
[[-2.45,120,17,-.5,-.14],[-1.2,104,15,.9,-.16],[-2.75,92,15,-.9,-.12],[-.25,84,14,1.3,-.1],[-2.2,128,17,-.8,-.06],[-1.02,118,17,1.15,-.02],[-1.9,142,17,-.3,.02],[-1.42,150,18,.62,.05],[-.62,96,16,1.5,.1]].forEach(([a,l,wd,b,aT])=>{const e=bL(bx,by,a,12*U,0,1.6,1,O,.1);aG(e[0],e[1],a,l*U,wd*U,b,ao,O,aT,.55)});aH(m*.44,H*.95,11,-3,-.15,46*U,10*U,.4,O,0,1.6);
ct(m*.6,H*.99,8,-2.7,-.4,34*U,4*U,bj,aa,.04,1.2);bz(m*.58,H*.96,-1.9,52*U,1.7,8,7*U,rose,gold);bz(m*.62,H*.96,-1.5,38*U,1.5,7,6*U,lilac,gold);dJ(m*.84,H*.955,F?[Q('2a1426 57262e 8f4434 c87848 f4c48c'),Q('2c1a1c 643420 b06a2c eaa848 fff0b0')]:[Q('9c3c34 cf5a3c f0834a ffb468 ffe6b0')]);
[[.02,.8,-.7,40],[.24,.86,-1.9,36],[.02,.93,-.25,42],[.3,1,-1.2,36]].forEach(([x,y,a,l],i)=>{bL(m*x,H*y+20*U,-PI/2,20*U,0,1,1,aa,0);aG(m*x,H*y,a,l*U,l*.47*U,(i&1?-1:1)*.5,aU,aa,.05,.75)});
// The monstera at the right
bL(R(4),H,-PI/2,H*.62,-.1,2,1.4,ag.wood,0);[[.03,.42,-2.3,34],[.02,.52,2.9,42],[.05,.62,-2.6,40],[.03,.72,2.7,46],[.02,.86,3,44],[.16,.9,-2.2,40],[.1,1,-2.7,42]].slice(0,m>90?7:5).forEach(([x,y,a,l],i)=>aG(R(m*x),H*y,a,l*U,l*.48*U,i&1?-.5:.4,aU,i%3?O:aa,.02,.8));if(m>90){aH(R(m*.4),H*1.01,10,-3,-.2,36*U,9*U,.4,aa,.02,1.5);ct(R(m*.7),H*1,8,-2.8,-.3,30*U,4*U,bj,O,.02,1.3);
bz(R(m*.68),H*.98,-1.2,30*U,-1.8,6,6.6*U,gold,rose);bz(R(m*.24),H*.97,-1.7,32*U,-1.5,6,7*U,coral,gold)}
// Fronds from above
aH(-4,H*.1,3,-.5,.5,70*U,15*U,.5,O,-.06,.9);aH(R(-4),H*.02,4,2.2,3.5,74*U,15*U,.5,O,-.06,.7);bq();cJ=aO();bQ=[ce(R(m*.74),H*.25,13*U,rose,1),ce(m*.89,H*.15,12*U,coral,3)]}
// The way of the vine: up the second rib, on both sides
function cu(){const k=K0/(1-bP);Z=[];for(let i=0;i<400;i++){const u=-G+i/k,a=(u-S)/.86,x=u<S?k:aq(a)*k,y=vy-(u<S?u:S+J(a)*C)*k*ae;if(y*P<50||x*P<440)break;Z.push([x+J(i*.22)*2.2,y])}aW=[];bW=[];for(let q=0;q<2;q++)for(let z=0;z<3;z++){av(17,17);aG(8,8,q?2.5:.6,3+z*2,1.4+z,.4,bD,[ag().green[0]],.16,.9);aW.push(aO())}for(let c=0;c<3;c++)for(let z=0;z<4;z++){
av(21,21);const r=1.6+z*1.9,I=[am[[1,0,2][c]][0].map((v,i)=>i?v:aN(v,am[1][0][2],.3))];for(let k=0;k<(z?5:1);k++)aG(10,10,c*.5-1.6+k*1.2566,r,r*.56+.3,0,aV,I,.14,1);if(z>1)bY(10,10,z-.6,z-.6,[Q('c8641e f0a030 ffd65a fff0a0 fffbe0')],.2,0);bW.push(aO())}bE=-1;cK=new OffscreenCanvas(W,H)}const ag=()=>F?bg:aQ;
function cm(){const n=Z.length,at=D(be*n);if(at==bE)return;bE=at;const g=cK.getContext('2d'),c=ag().green[0];g.clearRect(0,0,W,H);for(let q=-1;q<2;q+=2){for(let i=0;i<at;i++){const[x,y]=Z[i],X=o(cx+q*x);g.fillStyle=i&2?dk[0]:dk[1];g.fillRect(X,o(y),i<at-14?2:1,2)}for(let i=5;i<at;i+=6){const[x,y]=Z[i],s=i/6&1,z=az(2,D((at-i)/7));g.drawImage(aW[s*3+z],o(cx+q*x)+(s?-9:-7),o(y)-8)}
for(let i=30,k=0;i<at-6;i+=8+D(N(k++,21)*20)){const[x,y]=Z[i],cR=N(k,22),z=az(cR>.45?3:cR>.15?2:1,D((at-i-6)/6));g.drawImage(bW[D(N(k,23)*3)*4+z],o(cx+q*x)-10+o((N(k,24)-.5)*13),o(y)-10);bm=i}}}let dk=['#000','#000'];
// Butterflies: open, half open, closed, the left half of each
const dl=['aaa..|abbaaK|aabbaK|.aaaaK|.bbbaK|.bab.|..b..','..aa.|..abaK|..abaK|..aaaK|...bbK|...b.','....a|....aK|....aK|....bK|....bK|'].map((s)=>s.split('|'));
function bC(){cB=[am[0],am[1],am[2],am[3]].map((I)=>dl.map((rows)=>{av(11,7);const c={a:I[0][3],b:I[0][1],K:F?[6,12,24]:[60,30,60]};rows.forEach((line,y)=>[...line].forEach((m,x)=>{if(m!='.'){bb(x,y,c[m]);bb(10-x,y,c[m])}}));return aO()}))}
function cv(){if(!bc||!w||!h)return;P=PIXEL;W=bo(w/P);H=bo(h/P);bd=0;const c=FOLLOW_THEME&&aI&&aI.colors,ax=bp()>90,dr=(k)=>{const a=aj(...k),b=az(...k);return k.map((v)=>255*ad((F?.62:.6)+((v-b)/(a-b||1)-.5)*.84,0,1))};am=[ba(c?c.accent:COLOR_A),ba(c?c.accent2:COLOR_B),ba(c?c.accent3:COLOR_C),[255,106,64]].map((k)=>bw(dr(k)));cx=W/2;vy=H*.64;K0=(w<1100?w*.36:aj(460,w*.205))/P;ae=H*.4/K0;
M=(ax?bp():w*.4)/P;U=H/325*ad(bp()/(h*.5),.66,1)*PLANTS;O=ag().green;aa=ag().deep;lx=W-M*.5;ly=H*.17;aJ=[[M*.42,H*.725,72*U+14,H*.87,5.5],[W-M*.66,H*.53,74*U+14,H*.81,6.5],[M*.87,H*.55,62*U+14,H*.83,6],[W-M*.1,H*.8,50*U,H,0]];ab={x:W-M*.5,y:H*(M>90?.86:.78),rx:M*.43,ry:19*U};dk=[ds(O[0][2]),ds(O[0][4])];cl();cM();cu();bC();
const aS=(m)=>{m.W='#fff6ea';m.K=m.k='#2a2438';for(const k in m)m[k]=F?aN(ba(m[k]),[20,40,80],.2):ba(m[k]);return m};bR=cd(aS({R:'#f0392f',r:'#a81f3c',Y:'#ffcf3a',G:'#4cc06a',B:'#2f8cf0',b:'#2450b4'}),true);bS=cd(aS({R:'#ffb52e',r:'#d8782a',Y:'#54c98a',G:'#3cb0c8',B:'#1f9be8',b:'#1f5cc0'}),false)}
function cW(d){w=d.width;h=d.height;aY=az(2,d.dpr||1);aL.width=aj(1,o(w*aY));aL.height=aj(1,o(h*aY));cv()}const ai=(v)=>{bc.globalAlpha=v},bi=(c,x,y)=>bc.drawImage(c,o(x)*P*aY,o(y)*P*aY,c.width*P*aY,c.height*P*aY),cn=(x,y,a,b)=>bc.fillRect(o(x)*P*aY,o(y)*P*aY,a*P*aY,b*P*aY);
// Drawn in strips that each lean a little further
function bO(c,x,bV,cN,br,dn,dp){const s=P*aY,n=bo(c.height/bV);for(let i=0;i<n;i++){const y=i*bV,k=br?y/c.height:1-y/c.height,hh=az(bV,c.height-y);if(!br)for(const e of[0,c.width-4])bc.drawImage(c,e,y,4,hh,e*s,y*s,4*s,hh*s);bc.drawImage(c,0,y,c.width,hh,o(x+J(ay*dn+dp+k*1.4)*cN*k)*s,y*s,c.width*s,hh*s)}}
function cX(x,y){for(let i=0;i<bf;i++)if(aX[i]<0){aX[i]=0;bF[i]=x;bG[i]=y;return}}
function co(dt){const{x,y,rx,ry}=ab,ck=bK(x*P)<.3?.35:1;for(let i=0;i<GOLDFISH;i++){const sp=(.1+N(i,71)*.08)*(i&1?-1:1),ph=N(i,72)*6.28,q=.45+N(i,73)*.38;for(let j=7;j>=0;j--){const a=ay*sp+ph-j*1.5/rx/q*(i&1?-1:1),px=x+aq(a)*rx*q+J(a*3)*3,py=y+J(a)*ry*q+(j>4?J(ay*4+i+j)*.7:0);ai(ck);bc.fillStyle=i%3==2&&j>1&&j<5?'#fff0dc':j<2?'#ffc060':'#ff7a2e';cn(px,py-(j>0&&j<4?1:0),2,j>0&&j<4?3:j<6?2:1)}}
bc.fillStyle=F?'#d4f4e0':'#ffffff';for(let i=0;i<bf;i++){if(aX[i]<0)continue;aX[i]+=dt;const t=aX[i],cH=1.1;if(t<cH){const Y=bG[i]*aA(t/cH,2);ai(ck);cn(bF[i],Y,1,3+o(t*9));continue}const a=t-cH,df=3.2;if(a>df){aX[i]=-1;continue}if(a<.35){ai(ck);for(let k=-1;k<2;k++)cn(bF[i]+k*(1+a*9),bG[i]-1-J(a/.35*PI)*(k?3:6),1,1)}for(let b=0;b<3;b++){const r=(a-b*.4)*rx*.19;if(r<1)continue;
ai(ck*aA(1-a/df,.7));const n=o(r*5)+6;for(let k=0;k<n;k++){const px=bF[i]+aq(k/n*2*PI)*r,py=bG[i]+J(k/n*2*PI)*r*.27;if(T((px-x)/rx,(py-y)/ry)<.97)cn(px,py,1,1)}}}ai(1)}
function dw(){for(let i=0;i<RAIN;i++){const sp=.05+N(i,31)*.1,t=(ay*sp+N(i,32))%1,k=K0/(1-bP*(.12+N(i,33)*2.6)),q=i&1?1:-1,dL=t+J(t*40+i)*.012,u=1.9-dL*2,a=(u-S)/.86,X=cx+q*(u<S?k:aq(a)*k),Y=vy-(u<S?u:S+J(a)*C)*k*ae,f=bK(X*P);if(Y<-5||u<-.08||f<.15)continue;bc.fillStyle='#a9dccb';ai(.24*f);cn(X,Y-7,1,7);ai(.85*f);cn(X,Y,1,2)}ai(1)}
function dy(c,x,y,i){bi(cB[c][[0,1,2,1][D(ay*(7+i%3)+i)%4]],x-5,y-3)}
function dM(dt){const cf=aw!='idle',bl=aw=='writing';if(cf&&!bl)aZ=.1;else if(bl){aZ=az(1,aZ+dt*.006);dc=VINE_STAYS}else if((dc-=dt)<0)aZ=.1;const v=(aZ-be)*(aZ>be?.9:cf?1.3:.16);be=ad(be+ad(v,-.3,.14)*dt,.1,1);if(aD>=0){aD+=dt/3.5;if(aD>1)aD=-1}else if(F&&LIGHTNING>0&&!ak&&(bk-=dt)<0){aD=0;bk=LIGHTNING*(.6+aK()*.8)}if(af>=0){af+=dt/11;if(af>1)af=-1}if(ak||(!cf&&!DRIP_EVERY))return;aE-=dt;
if(aE<0){const a=aK()*6.28,q=.25+aK()*.5;cX(ab.x+aq(a)*ab.rx*q,ab.y+J(a)*ab.ry*q);aE=cf&&!bl?.35+aK()*.4:DRIP_EVERY*(.5+aK())}}
function cw(cO){requestAnimationFrame(cw);if(!cp||cO-da<30)return;da=cO;const dt=cA?az((cO-cA)/1000,.1):0;cA=cO;ay=(ay+dt*SPEED*(ak?.25:1))%62832;dM(dt);bc.imageSmoothingEnabled=false;ai(1);bi(cp,0,0);if(aD>=0){ai(aA(J(aD*PI),2)*(.75+.25*J(aD*17)));bi(cI,0,0);ai(1)}if(F)dw();bi(dI,0,0);co(dt);cm();bi(cK,0,0);for(const b of bQ){ai(w<1100?.25:1);bO(b.c,b.x,6,SWAY*2.4,true,.7,b.id*2)}ai(1);
if(PARROTS&&bp()>90){const dA=J(ay*.43+2)>.9?1:0;bi(bS,W-M*.84,ab.y-H*.045-15*U-17+dA)}bO(cJ,0,5,SWAY*1.5,false,.55,0);if(PARROTS&&bp()>90)bi(bR,M*.68+25*U-8,H*.45+(J(ay*.6)>.93?1:0));if(!F)for(let i=0;i<BUTTERFLIES;i++){const q=i&1,X=M*(.5+.38*J(ay*(.11+i*.013)+i*2)),Y=H*(.5+.28*J(ay*(.17+i*.01)+i*1.7))+J(ay*2.3+i)*3;ai(w<1100?.4:1);dy(i%4,q?X:W-X,Y,i)}if(af>=0){
const t=aM(.12,1,af),i=az(Z.length-1,aP),[x,y]=Z[i];ai(1);for(let q=-1;q<2;q+=2)dy(q>0?0:3,cx+q*(x+4+t*M*.9+J(t*14)*9*t),y-t*(y+12)*.9-ac(J(t*19))*8*t*(1-t)*4-2,af<.12?0:1)}ai(1)}let aP=0,bm=0;
self.onmessage=(e)=>{const d=e.data;switch(d.type){case'init':
aL=d.canvas;bc=aL.getContext('2d');ak=!!d.reducedMotion;aI=d.theme||null;F=!aI||aI.dark!=false;cW(d);requestAnimationFrame(cw);break;case'resize':
if(bc)cW(d);break;case'theme':
aI=d;F=d.dark!=false;cv();break;case'motion':
ak=!!d.reducedMotion;break;case'activity':
if(d.state=='idle'&&aw!='idle'&&d.ended=='done'&&!ak&&bE>36){af=0;aP=bm}if(d.state!=aw)aE=0;aw=d.state;if(aw=='writing')aZ=az(1,aZ+(d.chars||0)/VINE_LETTERS);break;case'mousedown':
if(!ak&&ab&&T((d.x/P-ab.x)/ab.rx,(d.y/P-ab.y)/ab.ry)<.9)cX(d.x/P,d.y/P);break}};
