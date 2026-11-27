// @ts-nocheck
// Long (narrated) version of tank-80-8.html's engine. Scene 1 runs 0..S1 s in real time,
// synced to narration files 04-06; scenes 2-3 reuse the original timeline via t2 = t - (S1 - 10).
export function createEngine(S1=46){
const SH=S1-10;

const T=30, TI=21.6, IGX=980, IGY=795;
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const hash=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
const win=(t,a,b,f)=>clamp((t-a)/f)*clamp((b-t)/f);
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s;};

const stage=$('stage'), cv=$('fx'), ctx=cv.getContext('2d'), camG=$('cam');
let K=1;
function resize(){const r=stage.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));K=cv.width/1920;}
cv.width=1920;cv.height=1080;K=1;

/* soft particle sprites, rendered once */
function sprite(stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,128,128);return c;}
const SP={
  cyan:sprite([[0,'rgba(186,230,253,1)'],[.25,'rgba(56,189,248,.8)'],[1,'rgba(56,189,248,0)']]),
  vapor:sprite([[0,'rgba(253,224,150,.9)'],[.5,'rgba(245,190,90,.45)'],[1,'rgba(245,158,11,0)']]),
  smoke:sprite([[0,'rgba(74,80,92,.9)'],[.55,'rgba(52,58,70,.5)'],[1,'rgba(40,46,58,0)']]),
  core:sprite([[0,'rgba(255,251,235,1)'],[.3,'rgba(254,215,140,.9)'],[1,'rgba(251,146,60,0)']]),
  mid:sprite([[0,'rgba(253,186,116,1)'],[.4,'rgba(249,115,22,.75)'],[1,'rgba(239,68,68,0)']]),
  outer:sprite([[0,'rgba(239,68,68,.85)'],[.5,'rgba(185,28,28,.4)'],[1,'rgba(127,29,29,0)']]),
  glow:sprite([[0,'rgba(251,146,60,.9)'],[.4,'rgba(239,68,68,.35)'],[1,'rgba(239,68,68,0)']]),
  amber:sprite([[0,'rgba(245,158,11,.8)'],[1,'rgba(245,158,11,0)']])
};
function spr(img,x,y,r,a){if(a<=.004||r<=0)return;ctx.globalAlpha=a>1?1:a;ctx.drawImage(img,x-r,y-r,r*2,r*2);}

/* camera keyframes: [time, centerX, centerY, scale] in world units */
const KEYS=[[0,760,560,1.15],[10,784,556,1.15],[12.4,445,762,4.2],[20,447,756,4.4],[23,850,470,.55],[30,880,462,.53]];
const KEYS1=[[0,900,470,1.6],[13,860,520,1.35],[16.5,560,700,2.0],[28.5,600,690,1.9],[32.5,770,556,1.15],[S1,784,556,1.15]];
function camera(t){let k=0;while(k<KEYS1.length-2&&t>KEYS1[k+1][0])k++;const a=KEYS1[k],b=KEYS1[k+1];const u=ease(clamp((t-a[0])/(b[0]-a[0])));
  return {cx:lerp(a[1],b[1],u),cy:lerp(a[2],b[2],u),s:Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),u)),shx:0,shy:0};}
function camera2(t){let k=0;while(k<KEYS.length-2&&t>KEYS[k+1][0])k++;const a=KEYS[k],b=KEYS[k+1];let u=clamp((t-a[0])/(b[0]-a[0]));if(k===1||k===3)u=ease(u);
  const c={cx:lerp(a[1],b[1],u),cy:lerp(a[2],b[2],u),s:Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),u)),shx:0,shy:0};
  if(t>TI&&t<TI+1.2){const m=7*Math.pow(1-(t-TI)/1.2,2);c.shx=Math.sin(t*93)*m;c.shy=Math.cos(t*71)*m;}
  return c;}
const w2s=(c,x,y)=>[(x-c.cx)*c.s+960+c.shx,(y-c.cy)*c.s+540+c.shy];

/* circulation loop path: tank → suction → pump → discharge → tank */
const FP=[[780,770],[700,762],[508,762],[470,762],[470,716],[470,610],[700,610],[800,610],[940,566],[1046,650],[1004,742],[866,770],[780,770]];
const FL=[0];for(let i=1;i<FP.length;i++)FL.push(FL[i-1]+Math.hypot(FP[i][0]-FP[i-1][0],FP[i][1]-FP[i-1][1]));
const LEN=FL[FL.length-1];
function along(d){let i=1;while(i<FL.length-1&&FL[i]<d)i++;const u=(d-FL[i-1])/(FL[i]-FL[i-1]||1);return [lerp(FP[i-1][0],FP[i][0],u),lerp(FP[i-1][1],FP[i][1],u)];}
function flowD(t){if(t<13)return 150*t;if(t<22)return 1950+95*(t-13);return 2805+95*(1-Math.exp(-(t-22)*.9))/.9;}

/* illustrative telemetry */
const press=t=>{const n=.5*Math.sin(1.3*t)+.25*Math.sin(4.1*t);if(t<13)return 58.2+n;const p=24+34.2*Math.exp(-(Math.min(t,TI)-13)*.6)+n*1.4;return t<TI?p:p*Math.exp(-(t-TI)*.9);};
const temp=t=>t<22?74.1+.15*Math.sin(.7*t):74.1+Math.pow(t-22,1.6)*14;
const level=t=>82-Math.max(0,t-13)*.12;
const impAngle=t=>t<22?792*t:792*22+792*(1-Math.exp(-(t-22)*.8))/.8;

const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,u)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],u))).join(',')})`;};
const heatCol=u=>u<.5?mix('#F1F5F9','#F59E0B',u*2):mix('#F59E0B','#EF4444',(u-.5)*2);

/* vapor puff j spawned at s, state at time t */
function vap(j,s,t){const a=t-s;if(a<0)return null;const vx=(hash(j,3)*2-1)*(22+hash(j,4)*72);const x=436+(hash(j,6)-.5)*30+vx*a/(1+a*.09);const r=Math.min(90,7+24*Math.sqrt(a))*(.7+hash(j,5)*.6);const y=lerp(756,800-r*.42,clamp(a/1.4))-Math.min(16,a*1.2);return {x,y,r,a:.12*clamp(a/.7)};}

function drawFX(t,c){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,cv.width,cv.height);
  const S=c.s*K;ctx.setTransform(S,0,0,S,K*(960+c.shx-c.cx*c.s),K*(540+c.shy-c.cy*c.s));
  const px=1/c.s;
  const fr=ease(clamp((t-21.75)/2.4));

  /* 1. naphtha circulation */
  ctx.globalCompositeOperation='lighter';
  const D=flowD(t),N=84,fade=1-.6*clamp((t-22)/2);
  for(let i=0;i<N;i++){const [x,y]=along(((D+i*LEN/N)%LEN+LEN)%LEN);const a=(x>703?.3:.9)*fade;spr(SP.cyan,x,y,11*px,a*.55);spr(SP.cyan,x,y,3.2*px,a);}

  /* 2. vapor cloud, ignites as a flash front from the ignition point */
  ctx.globalCompositeOperation='source-over';
  const burning=[];
  if(t>13.4){const jm=Math.floor((Math.min(t,TI)-13.4)/.05);
    for(let j=0;j<=jm;j++){const s=13.4+j*.05;const p=vap(j,s,t);if(!p)continue;
      if(t>TI){const q=vap(j,s,TI);if(q){const tb=TI+Math.hypot(q.x-IGX,q.y-IGY)/700;if(t>=tb){const u=(t-tb)/.7;if(u<1)burning.push([q.x,q.y-u*30,q.r*(1.2+u*.6),1-u]);continue;}}}
      spr(SP.vapor,p.x,p.y,p.r,p.a);}}

  /* 3. smoke column */
  if(t>22.2){const rate=.024,life=8.5;const i0=Math.max(0,Math.ceil((t-life-22.2)/rate)),i1=Math.floor((t-22.2)/rate);
    for(let i=i0;i<=i1;i++){const s=22.2+i*rate,a=t-s;if(a<0||a>life)continue;const ramp=ease(clamp((s-22.2)/2));if(hash(i,20)>ramp*.85+.15)continue;
      const low=hash(i,26)<.28;const x0=low?300+hash(i,21)*1000:720+hash(i,21)*360;const y0=low?740:200-hash(i,23)*50;
      const x=x0+(22+hash(i,22)*30)*a+Math.sin(a*.8+i)*18;const y=y0-(60+hash(i,24)*70)*a;const r=50+a*(26+hash(i,25)*22);
      spr(SP.smoke,x,y,r,clamp(a/.9)*(1-a/life)*.6);}}

  /* 4. pressurized spray from the seal */
  if(t>13){const rate=.008,life=1.05;const i0=Math.max(0,Math.ceil((t-life-13)/rate)),i1=Math.floor((t-13)/rate);
    ctx.globalCompositeOperation=t>TI?'lighter':'source-over';ctx.lineCap='round';ctx.strokeStyle='#FCD34D';ctx.lineWidth=2*px;
    for(let i=i0;i<=i1;i++){const s=13+i*rate,a=t-s;if(a<0||a>life)continue;const ramp=clamp((s-13)/1.4);if(hash(i,7)>ramp*.9+.1)continue;
      const low=hash(i,11)<.3;const ang=low?(Math.PI/2+(hash(i,8)-.5)*2.6):(-Math.PI/2+(hash(i,8)-.5)*2.4);const sp=(50+hash(i,9)*130)*(.55+.45*ramp);
      const vx=Math.cos(ang)*sp,vy=Math.sin(ang)*sp*(low?.5:1);const ox=427+(hash(i,10)-.5)*5,oy=low?780:744;
      const x=ox+vx*a,y=oy+vy*a+130*a*a;if(y>800)continue;const al=1-a/life;
      if(t>TI)spr(SP.mid,x,y,(5+a*10)*1.4,al*.8);
      else{ctx.globalAlpha=al*.85;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-vx*.035,y-(vy+260*a)*.035);ctx.stroke();}}}

  /* 5. fire */
  ctx.globalCompositeOperation='lighter';
  if(fr>0){spr(SP.glow,900,700,1200,.35*fr);spr(SP.glow,900,520,700,.35*fr);}
  const heatT=clamp((t-23)/5);
  if(heatT>0){spr(SP.amber,1575,560,260,.3*heatT);spr(SP.amber,-290,560,240,.18*heatT);}
  for(const b of burning)spr(SP.core,b[0],b[1],b[2],b[3]*.7);
  if(t>21.75){const rate=.003;const i0=Math.max(0,Math.ceil((t-1.8-21.75)/rate)),i1=Math.floor((t-21.75)/rate);
    for(let i=i0;i<=i1;i++){const s=21.75+i*rate,a=t-s;const life=.9+hash(i,30)*.9;if(a<0||a>life)continue;
      const g=ease(clamp((s-21.75)/2.2));const z=hash(i,31);let x,y0,sz,vy;
      if(z<.42){if(hash(i,32)>g)continue;x=696+hash(i,33)*408;y0=240+hash(i,34)*560;sz=34+hash(i,35)*50;vy=170+hash(i,36)*200;}
      else if(z<.68){if(hash(i,32)>g)continue;x=700+hash(i,33)*400;y0=196+hash(i,34)*40;sz=46+hash(i,35)*60;vy=220+hash(i,36)*220;}
      else{if(hash(i,32)>clamp((s-21.75)/.8))continue;x=290+hash(i,33)*1040;y0=798;sz=26+hash(i,35)*40;vy=120+hash(i,36)*160;}
      const u=a/life;const r=sz*1.5*(1-.35*u);const al=(u<.12?u/.12:1-(u-.12)/.88)*.4;
      spr(u<.3?SP.core:u<.62?SP.mid:SP.outer,x+Math.sin(a*5+i)*14*u+18*a,y0-vy*a,r,al);}}

  /* 6. ignition spark */
  if(t>21.3&&t<21.95){const f=hash(Math.floor(t*50),40);spr(SP.core,IGX,IGY-6,(10+f*18)*(t<TI?1:1.8),.95);
    ctx.strokeStyle='#FFF7E0';ctx.lineWidth=1.6*px;
    for(let k=0;k<6;k++){const an=hash(Math.floor(t*50)+k,41)*Math.PI*2,l=(10+hash(k,42)*22);ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(IGX,IGY-6);ctx.lineTo(IGX+Math.cos(an)*l,IGY-6+Math.sin(an)*l);ctx.stroke();}}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}

/* world SVG refs */
const imp=$('imp'),pumpG=$('pumpG'),frac=$('frac'),sealH=$('sealH'),liq=$('liq8'),liqTop=$('liqTop'),pool=$('pool'),heat=$('heat'),heatArcs=[...heat.querySelectorAll('path')],nbS=[$('nb0'),$('nb1'),$('nb2')];
function renderWorld(t,c,tr){
  camG.setAttribute('transform',`translate(${960+c.shx} ${540+c.shy}) scale(${c.s}) translate(${-c.cx} ${-c.cy})`);
  camG.setAttribute('opacity',.25+.75*clamp(tr/.8));
  imp.setAttribute('transform',`rotate(${impAngle(t)%360} 470 762)`);
  const amp=clamp((t-13.8)/2)*1.1*(1-.6*clamp((t-24)/3));
  pumpG.setAttribute('transform',`translate(${(amp*Math.sin(t*88)).toFixed(2)} ${(amp*.6*Math.cos(t*67)).toFixed(2)})`);
  frac.setAttribute('stroke-dashoffset',40*(1-clamp((t-13)/.9)));
  sealH.setAttribute('stroke',t<12.4?'#F1F5F9':t<13?mix('#F1F5F9','#F59E0B',(t-12.4)/.6):mix('#F59E0B','#EF4444',clamp((t-13)/.4)));
  const ly=800-570*level(t)/100;liq.setAttribute('y',ly);liq.setAttribute('height',800-ly);liqTop.setAttribute('y1',ly);liqTop.setAttribute('y2',ly);
  const rx=clamp((t-13.6)/7)*260;pool.setAttribute('rx',rx);pool.setAttribute('ry',rx*.07);pool.setAttribute('cx',455+rx*.25);
  const h=clamp((t-23)/1.5);heat.setAttribute('opacity',h);
  if(h>0)heatArcs.forEach((p,k)=>{const ph=(((t*.9-(k%3)*.33)%1)+1)%1;p.setAttribute('stroke-opacity',.25+.75*(1-ph));p.setAttribute('stroke-dashoffset',-t*40);});
  const hT=clamp((t-23)/5);[.7,1,.45].forEach((f,i)=>nbS[i].setAttribute('stroke',heatCol(hT*f)));
}

/* callouts: world anchor → screen label */
const CO=[
  {r:1,ax:712,ay:300,lx:520,ly:330,t0:2.0,t1:12.8,c:'#F1F5F9',a:'TANK 80-8',b:'NAPHTHA SERVICE'},
  {r:1,ax:1135,ay:515,lx:1380,ly:700,t0:5.4,t1:12.8,c:'#F1F5F9',a:'48 FT TALL',b:'SHELL HEIGHT'},
  {r:1,ax:900,ay:600,lx:1200,ly:880,t0:7.2,t1:12.8,c:'#38BDF8',a:'NAPHTHA',b:'HIGHLY FLAMMABLE HYDROCARBON'},
  {r:1,ax:470,ay:728,lx:560,ly:420,t0:16.8,t1:28.3,c:'#F1F5F9',a:'CIRCULATION PUMP',b:'CENTRIFUGAL · 24 H A DAY'},
  {r:1,ax:620,ay:762,lx:1150,ly:860,t0:21.2,t1:28.3,c:'#38BDF8',a:'SUCTION',b:'FROM TANK BOTTOM'},
  {r:1,ax:585,ay:610,lx:1100,ly:300,t0:23.8,t1:28.3,c:'#38BDF8',a:'DISCHARGE',b:'PRESSURIZED · BACK INTO TANK'},
  {r:1,ax:520,ay:785,lx:480,ly:905,t0:37.9,t1:45.6,c:'#EF4444',a:'NO GAS DETECTORS',b:'A LEAK WOULD GO UNSEEN'},
  {r:1,ax:470,ay:728,lx:420,ly:640,t0:39.9,t1:45.6,c:'#EF4444',a:'NO VIBRATION SENSOR',b:'PUMP HEALTH UNMONITORED'},
  {ax:425,ay:744,lx:720,ly:330,t0:12.6,t1:19.6,c:'#F1F5F9',a:'MECHANICAL SEAL',b:'ROTATING + STATIONARY FACE'},
  {ax:428,ay:768,lx:700,ly:820,t0:13.6,t1:19.6,c:'#EF4444',a:'STRESS FRACTURE',b:'SEAL FACE CRACK'},
  {ax:427,ay:722,lx:1060,ly:250,t0:14.6,t1:19.6,c:'#F59E0B',a:'NAPHTHA RELEASE',b:'PRESSURIZED LIQUID → VAPOR'},
  {ax:492,ay:790,lx:1280,ly:820,t0:15.4,t1:19.6,c:'#F59E0B',a:'PUMP VIBRATION',b:'NO MONITOR INSTALLED'},
  {ax:IGX,ay:IGY,lx:820,ly:880,t0:21.7,t1:25.3,c:'#FCD34D',a:'IGNITION',b:'LOCATION ILLUSTRATIVE'},
  {ax:900,ay:230,lx:800,ly:300,t0:23.2,t1:25.3,c:'#EF4444',a:'TANK 80-8',b:'FULLY INVOLVED'},
  {ax:1600,ay:700,lx:1480,ly:860,t0:23.8,t1:25.3,c:'#F59E0B',a:'ADJACENT TANKS',b:'RADIANT HEAT EXPOSURE'}
];
const NS='http://www.w3.org/2000/svg';
const mk=(tag,at,parent)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);parent.appendChild(e);return e;};
$('callouts').innerHTML='';CO.forEach(c=>{const g=mk('g',{display:'none'},$('callouts'));c.g=g;
  c.bg=mk('rect',{fill:'#07111E','fill-opacity':.8},g);
  c.ln=mk('path',{fill:'none',stroke:c.c,'stroke-width':1.6,pathLength:1,'stroke-dasharray':1},g);
  c.dot=mk('circle',{r:4.5,fill:'#07111E',stroke:c.c,'stroke-width':2},g);
  c.ta=mk('text',{class:'m','font-size':17,'font-weight':600,fill:c.c,'letter-spacing':2},g);c.ta.textContent=c.a;
  c.tb=mk('text',{class:'m','font-size':13,fill:'#94A3B8','letter-spacing':1.5},g);c.tb.textContent=c.b;});
function renderCallouts(t2,cam,tr){
  for(const c of CO){const t=c.r?tr:t2;const o=win(t,c.t0,c.t1,.45);if(o<=0){c.g.setAttribute('display','none');continue;}
    c.g.removeAttribute('display');c.g.setAttribute('opacity',o);
    const [x,y]=w2s(cam,c.ax,c.ay);const r=c.lx>x;const ex=c.lx+(r?26:-26);
    c.ln.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}L${c.lx} ${c.ly}L${ex} ${c.ly}`);
    c.ln.setAttribute('stroke-dashoffset',1-clamp((t-c.t0)/.6));
    c.dot.setAttribute('cx',x);c.dot.setAttribute('cy',y);
    const tx=ex+(r?10:-10),anc=r?'start':'end';
    c.ta.setAttribute('x',tx);c.ta.setAttribute('y',c.ly-3);c.ta.setAttribute('text-anchor',anc);
    c.tb.setAttribute('x',tx);c.tb.setAttribute('y',c.ly+17);c.tb.setAttribute('text-anchor',anc);
    const b1=c.ta.getBBox(),b2=c.tb.getBBox();const x0=Math.min(b1.x,b2.x)-8,x1=Math.max(b1.x+b1.width,b2.x+b2.width)+8;
    c.bg.setAttribute('x',x0);c.bg.setAttribute('y',b1.y-6);c.bg.setAttribute('width',x1-x0);c.bg.setAttribute('height',b2.y+b2.height+6-(b1.y-6));}
}

/* HUD */
const SC=[{a:0,b:10,t:'01 — NORMAL OPERATION',s:'TANK 80-8 CIRCULATION LOOP · NAPHTHA SERVICE'},
          {a:10,b:20,t:'02 — MECHANICAL SEAL FAILURE',s:'CIRCULATION PUMP · SEAL ASSEMBLY DETAIL'},
          {a:20,b:25.4,t:'03 — IGNITION & ESCALATION',s:'TANK FARM ROW · FIRE SPREAD'}];
const H={sLabel:$('sLabel'),sTitle:$('sTitle'),sSub:$('sSub'),hudP:$('hudP'),dot:$('dot'),st:$('vStatus'),pr:$('vPress'),tp:$('vTemp'),lv:$('vLevel'),bar:$('lvlBar'),spark:$('spark'),gas:$('vGas'),vib:$('vVib'),clock:$('vClock'),b1:$('ban1'),b2:$('ban2'),flash:$('flash'),card:$('card'),cardIn:$('cardIn'),sheet:$('sheet')};
const HP=H.hudP;
const hiRow=(y,h,col)=>mk('rect',{x:6,y,width:396,height:h,fill:col,'fill-opacity':.12,stroke:col,'stroke-width':2,opacity:0},HP);
HP.querySelectorAll('[data-hi]').forEach(e=>e.remove());
const HI={st:hiRow(64,36,'#38BDF8'),gas:hiRow(382,36,'#EF4444'),vib:hiRow(422,36,'#EF4444')};
Object.values(HI).forEach(e=>e.setAttribute('data-hi','1'));
function renderHUD(t,tr){
  const si=t<10?0:t<20?1:2,sc=SC[si];
  setText(H.sTitle,sc.t);setText(H.sSub,sc.s);H.sLabel.setAttribute('opacity',si===0?win(tr,0,S1,.5):win(t,sc.a,sc.b,.5));
  setText(H.sheet,`FB-DWG-0808 · SHEET ${si+1} OF 3 · NOT TO SCALE`);H.sheet.setAttribute('opacity',1-clamp((t-25.4)/.6));
  H.hudP.setAttribute('opacity',clamp((tr-.3)/.5)*clamp((25.4-t)/.5));
  const pulse=.55+.45*Math.sin(tr*6);
  HI.st.setAttribute('opacity',win(tr,29.6,36.6,.4)*pulse);
  const gH=win(tr,37.9,45.6,.4),vH=win(tr,39.9,45.6,.4);
  HI.gas.setAttribute('opacity',gH*pulse);HI.vib.setAttribute('opacity',vH*pulse);
  const blink=((t*2.5)%1)<.62;
  let stT,stC;if(t<13){stT='NORMAL';stC='#38BDF8';}else if(t<TI){stT='SEAL FAILURE';stC='#EF4444';}else{stT='FIRE';stC='#EF4444';}
  setText(H.st,stT);H.st.setAttribute('fill',stC);H.dot.setAttribute('fill',stC);H.dot.setAttribute('opacity',t>=13&&t<TI&&!blink?.25:1);
  const p=press(t);setText(H.pr,`${p.toFixed(1)} PSIG`);H.pr.setAttribute('fill',t<13?'#F1F5F9':t<TI?'#F59E0B':'#EF4444');
  if(t>24.5){setText(H.tp,'SIGNAL LOST');H.tp.setAttribute('fill','#EF4444');}else{setText(H.tp,`${temp(t).toFixed(1)} °F`);H.tp.setAttribute('fill',t<22?'#F1F5F9':'#EF4444');}
  const L=level(t);setText(H.lv,`${L.toFixed(1)} %`);H.bar.setAttribute('width',372*L/100);
  let d='';for(let k=0;k<50;k++){const tau=t-10+k*10/49;const v=press(tau);d+=(k?'L':'M')+(18+k*372/49).toFixed(1)+' '+(354-clamp(v/70)*86).toFixed(1);}
  H.spark.setAttribute('d',d);H.spark.setAttribute('stroke',t<13?'#38BDF8':t<TI?'#F59E0B':'#EF4444');
  const alarmGas=t>=13.5&&t<TI,alarmVib=t>=14&&t<TI;
  setText(H.gas,alarmGas?'NONE · NO ALARM':'NONE');H.gas.setAttribute('fill',alarmGas||gH>.05?'#EF4444':'#F59E0B');H.gas.setAttribute('opacity',alarmGas&&!blink?.45:1);
  setText(H.vib,alarmVib?'NONE · NO ALARM':'NONE');H.vib.setAttribute('fill',alarmVib||vH>.05?'#EF4444':'#F59E0B');H.vib.setAttribute('opacity',alarmVib&&!blink?.45:1);
  const mm=Math.floor(t/60),ss=(t%60).toFixed(1).padStart(4,'0');{const m2=Math.floor(tr/60),s2=(tr%60).toFixed(1).padStart(4,'0');setText(H.clock,`T+ ${String(m2).padStart(2,'0')}:${s2}`);}void mm;void ss;
  H.b1.setAttribute('opacity',win(t,13.4,20.2,.3)*(blink?1:.4));
  H.b2.setAttribute('opacity',win(t,14.6,20.2,.3));
  H.flash.setAttribute('opacity',t>TI&&t<TI+.8?.35*Math.pow(1-(t-TI)/.8,2):0);
  const co=ease(clamp((t-25.6)/.9));H.card.setAttribute('opacity',co);H.cardIn.setAttribute('transform',`translate(0 ${((1-co)*24).toFixed(1)})`);
}

function render(t){const t2=t-SH;const c=t<S1?camera(t):camera2(t2);renderWorld(t2,c,t);drawFX(t2,c);renderHUD(t2,t);renderCallouts(t2,c,t);}


return render;
}
