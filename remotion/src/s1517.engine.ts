// @ts-nocheck
// Generated from scenes-15-17.html by extract_s1517.mjs. Edit the HTML, then regenerate.
export function createEngine(SCENE){

const T=16;
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const hash=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
const win=(t,a,b,f)=>clamp((t-a)/f)*clamp((b-t)/f);
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
const setA=(el,o)=>{for(const k in o)el.setAttribute(k,o[k]);};
const NS='http://www.w3.org/2000/svg';
const mk=(tag,at,parent)=>{const e=document.createElementNS(NS,tag);setA(e,at||{});if(parent)parent.appendChild(e);return e;};
const RED='#EF4444',EM='#10B981',AMB='#F59E0B',INK='#F1F5F9',MUTE='#94A3B8',STEEL='#38BDF8';

const stage=$('stage'),cv=$('fx'),ctx=cv.getContext('2d'),camG=$('cam'),camBg=$('camBg');
let K=1;
function resize(){const r=stage.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));K=cv.width/1920;}
cv.width=1920;cv.height=1080;K=1;

function sprite(stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,128,128);return c;}
const SP={
  cyan:sprite([[0,'rgba(186,230,253,1)'],[.25,'rgba(56,189,248,.8)'],[1,'rgba(56,189,248,0)']]),
  fuel:sprite([[0,'rgba(254,243,199,1)'],[.25,'rgba(245,158,11,.85)'],[1,'rgba(245,158,11,0)']]),
  vapor:sprite([[0,'rgba(253,224,150,.9)'],[.5,'rgba(245,190,90,.45)'],[1,'rgba(245,158,11,0)']])
};
function spr(img,x,y,r,a){if(a<=.004||r<=0)return;ctx.globalAlpha=a>1?1:a;ctx.drawImage(img,x-r,y-r,r*2,r*2);}

/* ================= Scene 15 ================= */
const KEYS=[[0,780,600,1.15],[.8,780,600,1.15],[2,450,745,2.6],[4.6,452,745,2.65],[5.8,790,640,1.2],[9.6,800,640,1.2],[10.8,665,745,2.6],[14.2,668,745,2.65],[15.4,780,600,1.15],[16,785,600,1.15]];
function camera(t){let k=0;while(k<KEYS.length-2&&t>KEYS[k+1][0])k++;const a=KEYS[k],b=KEYS[k+1];const u=ease(clamp((t-a[0])/(b[0]-a[0])));
  return {cx:lerp(a[1],b[1],u),cy:lerp(a[2],b[2],u),s:Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),u))};}
const w2s=(c,x,y)=>[(x-c.cx)*c.s+960,(y-c.cy)*c.s+540];
const FP=[[780,770],[700,762],[508,762],[470,762],[470,716],[470,610],[700,610],[800,610],[940,566],[1046,650],[1004,742],[866,770],[780,770]];
const FL=[0];for(let i=1;i<FP.length;i++)FL.push(FL[i-1]+Math.hypot(FP[i][0]-FP[i-1][0],FP[i][1]-FP[i-1][1]));const LEN=FL[FL.length-1];
function along(d){let i=1;while(i<FL.length-1&&FL[i]<d)i++;const u=(d-FL[i-1])/(FL[i]-FL[i-1]||1);return [lerp(FP[i-1][0],FP[i][0],u),lerp(FP[i-1][1],FP[i][1],u)];}

$('gaps').innerHTML='';$('slots').innerHTML='';$('callouts').innerHTML='';$('split').innerHTML='';
const GAPS=[
  {n:'01',r:[392,738,444,786],t0:1.9,t1:5.2,lab:{ax:418,ay:738,lx:760,ly:330},a:'GAP 01: NO VIBRATION MONITORS',b:'PUMP BEARING · FAILURE WOULD GO UNNOTICED',row:'VIBRATION MONITORS'},
  {n:'02',r:[285,700,1335,800],t0:5.9,t1:10.2,lab:{ax:520,ay:700,lx:700,ly:905},a:'GAP 02: NO FLAMMABLE GAS DETECTORS',b:'CONTAINMENT DIKE · A LEAK WOULD SET OFF NO ALARM',row:'FLAMMABLE GAS DETECTORS'},
  {n:'03',r:[643,738,692,786],t0:10.9,t1:14.3,lab:{ax:667,ay:738,lx:820,ly:330},a:'GAP 03: NO REMOTE ISOLATION VALVE',b:'TANK SUCTION LINE · NO WAY TO STOP FUEL FROM THE CONTROL ROOM',row:'REMOTE ISOLATION VALVE'}
];
GAPS.forEach((g,i)=>{
  const G=mk('g',{opacity:0},$('gaps'));g.el=G;
  g.box=mk('rect',{fill:RED,'fill-opacity':.08,stroke:RED,'stroke-width':3,'stroke-dasharray':'12 8'},G);
  g.badge=mk('g',{},G);mk('circle',{r:15,fill:'#450A0A',stroke:RED,'stroke-width':2.5},g.badge);mk('path',{d:'M-6 -6L6 6M6 -6L-6 6',stroke:'#FECACA','stroke-width':3,'stroke-linecap':'round'},g.badge);
  g.tagBg=mk('rect',{fill:'#07111E','fill-opacity':.9,stroke:RED,'stroke-opacity':.6},G);
  g.tag=mk('text',{class:'m','font-size':14,'font-weight':600,fill:RED,'letter-spacing':2,'text-anchor':'middle'},G);g.tag.textContent='GAP '+g.n;
  const S=mk('g',{transform:`translate(18 ${118+i*48})`},$('slots'));
  g.slotBox=mk('rect',{x:0,y:0,width:372,height:38,fill:'none',stroke:MUTE,'stroke-opacity':.35,'stroke-dasharray':'5 5'},S);
  g.slotLab=mk('text',{class:'m',x:12,y:24,'font-size':13,fill:MUTE,'letter-spacing':1.5},S);g.slotLab.textContent=g.row;
  g.slotVal=mk('text',{class:'m',x:360,y:25,'font-size':16,'font-weight':600,fill:'#64748B','text-anchor':'end'},S);g.slotVal.textContent='—';
});

/* generic callout */
function makeCallout(parent,o){const g=mk('g',{display:'none'},parent);o.g=g;
  o.bg=mk('rect',{fill:'#07111E','fill-opacity':.86},g);
  o.ln=mk('path',{fill:'none',stroke:o.c,'stroke-width':1.8,pathLength:1,'stroke-dasharray':1},g);
  o.dot=mk('circle',{r:5,fill:'#07111E',stroke:o.c,'stroke-width':2.2},g);
  o.ta=mk('text',{class:'m','font-size':19,'font-weight':600,fill:o.c,'letter-spacing':2},g);o.ta.textContent=o.a;
  o.tb=mk('text',{class:'m','font-size':14,fill:'#CBD5E1','letter-spacing':1.5},g);o.tb.textContent=o.b;return o;}
function drawCallout(o,x,y,t){const op=win(t,o.t0,o.t1,.45);if(op<=0){o.g.setAttribute('display','none');return;}
  o.g.removeAttribute('display');o.g.setAttribute('opacity',op);
  const r=o.lx>x;const ex=o.lx+(r?26:-26);
  o.ln.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}L${o.lx} ${o.ly}L${ex} ${o.ly}`);o.ln.setAttribute('stroke-dashoffset',1-clamp((t-o.t0)/.6));
  setA(o.dot,{cx:x,cy:y});const tx=ex+(r?10:-10),anc=r?'start':'end';
  setA(o.ta,{x:tx,y:o.ly-3,'text-anchor':anc});setA(o.tb,{x:tx,y:o.ly+19,'text-anchor':anc});
  const b1=o.ta.getBBox(),b2=o.tb.getBBox();const x0=Math.min(b1.x,b2.x)-9,x1=Math.max(b1.x+b1.width,b2.x+b2.width)+9;
  setA(o.bg,{x:x0,y:b1.y-7,width:x1-x0,height:b2.y+b2.height+7-(b1.y-7)});}
GAPS.forEach(g=>{g.co=makeCallout($('callouts'),{c:RED,a:g.a,b:g.b,t0:g.t0+.3,t1:g.t1,lx:g.lab.lx,ly:g.lab.ly});});

function render15(t){
  const c=camera(t);const tf=`translate(960 540) scale(${c.s}) translate(${-c.cx} ${-c.cy})`;camG.setAttribute('transform',tf);camBg.setAttribute('transform',tf);
  $('imp').setAttribute('transform',`rotate(${(t*792)%360} 470 762)`);
  $('ghostSensors').setAttribute('opacity',win(t,6.2,10.2,.4)*.9);
  /* flow */
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  const S=c.s*K;ctx.setTransform(S,0,0,S,K*(960-c.cx*c.s),K*(540-c.cy*c.s));ctx.globalCompositeOperation='lighter';
  const px=1/c.s;for(let i=0;i<84;i++){const [x,y]=along((t*150+i*LEN/84)%LEN);const a=x>703?.3:.9;spr(SP.cyan,x,y,11*px,a*.55);spr(SP.cyan,x,y,3.2*px,a);}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  /* gaps */
  const pulse=.55+.45*Math.sin(t*6.5),blink=((t*2.5)%1)<.62,fin=clamp((t-14.6)/.7);
  let revealed=0;
  GAPS.forEach(g=>{
    const on=win(t,g.t0,g.t1,.35),seen=t>=g.t0;if(seen)revealed++;
    const op=Math.max(on*(blink?1:.45),seen?Math.max(.0,fin*.85):0);
    g.el.setAttribute('opacity',op);
    const [x0,y0]=w2s(c,g.r[0],g.r[1]),[x1,y1]=w2s(c,g.r[2],g.r[3]);
    setA(g.box,{x:x0,y:y0,width:x1-x0,height:y1-y0,'stroke-dashoffset':-t*30,'fill-opacity':.05+.06*pulse});
    g.badge.setAttribute('transform',`translate(${x1} ${y0}) scale(${(.9+.15*pulse).toFixed(3)})`);
    setA(g.tag,{x:x1,y:y0-28});g.tag.setAttribute('opacity',fin);
    setA(g.tagBg,{x:x1-38,y:y0-45,width:76,height:24,opacity:fin});
    const [ax,ay]=w2s(c,g.lab.ax,g.lab.ay);drawCallout(g.co,ax,ay,t);
    if(seen){setText(g.slotVal,'MISSING ×');g.slotVal.setAttribute('fill',RED);setA(g.slotBox,{stroke:RED,'stroke-opacity':on>0?.9*(blink?1:.4):.6,'stroke-dasharray':'5 5'});}
    else{setText(g.slotVal,'—');g.slotVal.setAttribute('fill','#64748B');setA(g.slotBox,{stroke:MUTE,'stroke-opacity':.35});}
  });
  $('vCount').setAttribute('opacity',revealed?(blink?1:.55):1);
  $('hud15').setAttribute('opacity',clamp((t-.2)/.5));
  const beat=t<5.5?0:t<10.5?1:t<14.6?2:3;
  setText($('sSub'),['GAP 01 · PUMP BEARING','GAP 02 · CONTAINMENT DIKE','GAP 03 · TANK SUCTION LINE','0 OF 3 SAFETY LAYERS IN PLACE'][beat]);
}

/* ================= Scene 17 ================= */
const SPL=$('split');
const SIDES=[{key:'L',ox:50,oy:250,legacy:true},{key:'R',ox:1010,oy:250,legacy:false}];
function eqMarkup(p,legacy){
  const col=legacy?RED:EM;
  return `
  <rect x="-12" y="-62" width="884" height="732" fill="${col}" fill-opacity="${legacy?.05:.04}" stroke="${col}" stroke-opacity=".35"/>
  <text class="m" x="0" y="-26" font-size="20" font-weight="600" fill="${legacy?'#FCA5A5':'#6EE7B7'}" letter-spacing="3">${legacy?'2019 ITC TANK 80-8 (LEGACY)':'MODERN SAFETY STANDARD'}</text>
  <rect x="0" y="470" width="860" height="2" fill="${INK}" opacity=".5"/>
  <rect x="0" y="472" width="860" height="40" fill="url(#earth)"/>
  <rect x="20" y="440" width="8" height="30" fill="url(#hatch)" stroke="${INK}" stroke-opacity=".6"/>
  <rect x="708" y="180" width="152" height="290" fill="url(#liq)"/>
  <rect x="700" y="110" width="8" height="360" fill="url(#hatch)" stroke="${INK}" stroke-width="1.5"/>
  <path d="M700 110H860" stroke="${INK}" stroke-width="1.5"/>
  <path d="M860 100l-8 20 8 20-8 20 8 20" fill="none" stroke="${MUTE}" stroke-width="1.2"/>
  <text class="m" x="784" y="150" text-anchor="middle" font-size="14" fill="${INK}" letter-spacing="3">TK 80-8</text>
  <path d="M700 420H306" stroke="${INK}" stroke-opacity=".75" stroke-width="18" fill="none"/>
  <path d="M701 420H305" stroke="#0B192C" stroke-opacity=".6" stroke-width="13" fill="none"/>
  <g id="${p}pump">
    <rect x="80" y="462" width="250" height="8" fill="#0B192C" stroke="${INK}" stroke-width="1.5"/>
    <rect x="90" y="388" width="100" height="70" rx="6" fill="#0B192C" stroke="${INK}" stroke-width="1.8"/>
    <path d="M104 396V450M118 396V450M132 396V450M146 396V450M160 396V450M174 396V450" stroke="${INK}" stroke-opacity=".25"/>
    <rect id="${p}brg" x="192" y="402" width="24" height="36" rx="3" fill="#0B192C" stroke="${INK}" stroke-width="1.6"/>
    <rect x="218" y="400" width="12" height="40" rx="2" fill="#0B192C" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="270" cy="420" r="40" fill="#0B192C" stroke="${INK}" stroke-width="2"/>
    <circle cx="270" cy="420" r="34" fill="none" stroke="${INK}" stroke-opacity=".25"/>
    <path d="M270 400Q284 392 298 396M270 440Q256 448 242 444M250 420Q242 406 246 394M290 420Q298 434 294 446" stroke="${STEEL}" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </g>`;
}
function legacyMarkup(p){return `
  <g stroke="${INK}" stroke-width="1.6" fill="#0B192C">
    <path d="M586 406L600 420L586 434ZM614 406L600 420L614 434Z"/>
    <path d="M600 406V388M588 388H612" fill="none"/>
  </g>
  <rect x="40" y="170" width="360" height="110" fill="${RED}" fill-opacity=".05" stroke="${RED}" stroke-width="2" stroke-dasharray="10 7"/>
  <text class="m" x="220" y="220" text-anchor="middle" font-size="17" font-weight="600" fill="${RED}" letter-spacing="2">NO VIBRATION MONITORING</text>
  <text class="m" x="220" y="246" text-anchor="middle" font-size="13" fill="${MUTE}" letter-spacing="1.5">BEARING CONDITION UNKNOWN</text>
  <path d="M204 400V284" stroke="${RED}" stroke-width="1.5" stroke-dasharray="4 4"/>
  <rect id="${p}brgBox" x="186" y="396" width="36" height="48" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/>
  <g fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="4 4" opacity=".8">
    <circle cx="120" cy="462" r="7"/><circle cx="380" cy="462" r="7"/><circle cx="520" cy="462" r="7"/>
  </g>
  <text class="m" x="20" y="536" font-size="17" font-weight="600" fill="${RED}" letter-spacing="2">NO GAS DETECTION</text>
  <text id="${p}gasSub" class="m" x="20" y="558" font-size="13" fill="${MUTE}" letter-spacing="1.5">LEAK WOULD GO UNSEEN</text>
  <path d="M600 440V512" stroke="${RED}" stroke-width="1.5"/>
  <text class="m" x="600" y="536" text-anchor="middle" font-size="17" font-weight="600" fill="${RED}" letter-spacing="2">MANUAL VALVE ONLY</text>
  <text class="m" x="600" y="558" text-anchor="middle" font-size="13" fill="${MUTE}" letter-spacing="1.5">SOMEONE MUST REACH IT</text>
  <rect id="${p}status" x="0" y="600" width="860" height="52" fill="#450A0A" fill-opacity=".8" stroke="${RED}" stroke-width="2" opacity="0"/>
  <text id="${p}statusT" class="m" x="430" y="633" text-anchor="middle" font-size="20" font-weight="600" fill="#FECACA" letter-spacing="3" opacity="0">NO ALARM · FUEL KEEPS FLOWING</text>`;}
function modernMarkup(p){return `
  <g id="${p}L1">
    <rect id="${p}gate" x="596" y="384" width="8" height="20" fill="${EM}"/>
    <g stroke="${EM}" stroke-width="1.8" fill="#0B192C">
      <path id="${p}rov" d="M586 406L600 420L586 434ZM614 406L600 420L614 434Z"/>
      <path d="M600 406V390" fill="none"/>
      <rect x="584" y="358" width="32" height="30" rx="3"/>
    </g>
    <text class="m" x="600" y="378" text-anchor="middle" font-size="11" font-weight="600" fill="${EM}">ROV</text>
    <path d="M600 440V512" stroke="${EM}" stroke-width="1.5"/>
    <text class="m" x="600" y="536" text-anchor="middle" font-size="16" font-weight="600" fill="${EM}" letter-spacing="1.5">1 · AUTOMATED REMOTE SHUTOFF VALVE (ROV)</text>
    <text id="${p}rovSub" class="m" x="600" y="558" text-anchor="middle" font-size="13" fill="${MUTE}" letter-spacing="1.5">ARMED · OPEN</text>
  </g>
  <g id="${p}L2">
    <rect x="40" y="170" width="360" height="110" fill="${EM}" fill-opacity=".06" stroke="${EM}" stroke-width="2"/>
    <path d="M40 225H400M130 170V280M220 170V280M310 170V280" stroke="${EM}" stroke-opacity=".15"/>
    <text class="m" x="40" y="156" font-size="16" font-weight="600" fill="${EM}" letter-spacing="1.5">2 · CONTINUOUS PUMP DIAGNOSTICS</text>
    <path id="${p}wave" fill="none" stroke="${EM}" stroke-width="2.4" stroke-linejoin="round"/>
    <rect id="${p}chip" x="252" y="178" width="140" height="24" fill="#07111E" stroke="${EM}"/>
    <text id="${p}chipT" class="m" x="322" y="195" text-anchor="middle" font-size="12" font-weight="600" fill="${EM}" letter-spacing="1.5">BEARING · NORMAL</text>
    <path d="M204 400V282" stroke="${EM}" stroke-width="1.5"/>
    <rect x="186" y="396" width="36" height="48" fill="none" stroke="${EM}" stroke-width="2"/>
  </g>
  <g id="${p}L3">
    <g id="${p}rings" fill="none" stroke-width="2"></g>
    <g fill="${EM}"><circle cx="120" cy="462" r="7"/><circle cx="380" cy="462" r="7"/><circle cx="520" cy="462" r="7"/></g>
    <text class="m" x="20" y="536" font-size="16" font-weight="600" fill="${EM}" letter-spacing="1.5">3 · LAYERED GAS DETECTION</text>
    <text id="${p}gasSub" class="m" x="20" y="558" font-size="13" fill="${MUTE}" letter-spacing="1.5">MONITORING THE DIKE</text>
  </g>
  <rect id="${p}status" x="0" y="600" width="860" height="52" fill="#022C22" fill-opacity=".85" stroke="${EM}" stroke-width="2" opacity="0"/>
  <text id="${p}statusT" class="m" x="430" y="633" text-anchor="middle" font-size="20" font-weight="600" fill="#A7F3D0" letter-spacing="3" opacity="0">✓ FAILURE CONTAINED BEFORE IGNITION</text>`;}
SIDES.forEach(s=>{const g=mk('g',{transform:`translate(${s.ox} ${s.oy})`},SPL);g.innerHTML=eqMarkup(s.key,s.legacy)+(s.legacy?legacyMarkup(s.key):modernMarkup(s.key));s.g=g;});
mk('line',{x1:960,y1:200,x2:960,y2:930,stroke:'#38BDF8','stroke-opacity':.35,'stroke-width':2,'stroke-dasharray':'6 8'},SPL);
const RINGS=[];[120,380,520].forEach((x,i)=>{for(let k=0;k<3;k++){RINGS.push({x,ph:k/3+i*.17,el:mk('circle',{cx:x,cy:462},$('Rrings'))});}});
const CLOSE0=10.4,CLOSE1=11.2,LEAK=9.0,VIB=6.0;
function L2S(s,x,y){return [s.ox+x,s.oy+y];}

function render17(t){
  const blink=((t*2.5)%1)<.62;
  camBg.setAttribute('transform','');
  /* pump vibration on both sides */
  const amp=clamp((t-VIB)/2)*2.2;
  SIDES.forEach(s=>{const dx=amp*Math.sin(t*88+(s.legacy?0:1)),dy=amp*.6*Math.cos(t*67);$(s.key+'pump').setAttribute('transform',`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);});
  $('LbrgBox').setAttribute('opacity',t>VIB?(blink?1:.35):.6);
  /* legacy status */
  const ls=clamp((t-12.6)/.5);$('Lstatus').setAttribute('opacity',ls);$('LstatusT').setAttribute('opacity',ls*(blink?1:.6));
  setText($('LgasSub'),t>LEAK+.5?'LEAK SPREADING · NO ALARM':'LEAK WOULD GO UNSEEN');
  /* modern layers light up in order */
  const L1=clamp((t-1.2)/.6),L2=clamp((t-4.2)/.6),L3=clamp((t-7.2)/.6);
  $('RL1').setAttribute('opacity',.12+.88*L1);$('RL2').setAttribute('opacity',.12+.88*L2);$('RL3').setAttribute('opacity',.12+.88*L3);
  /* diagnostics waveform */
  let d='';const alarm=t>VIB+1;
  for(let k=0;k<=72;k++){const x=40+k*5;const tt=t-(72-k)*.03;const va=.12+clamp((tt-VIB)/2)*.85;
    const v=Math.sin(tt*14+k*.9)*.55+Math.sin(tt*31+k*2.1)*.3*va+(hash(Math.floor(tt*60)+k,9)-.5)*va*.9;
    d+=(k?'L':'M')+x+' '+(225-v*42*Math.max(.25,va)).toFixed(1);}
  $('Rwave').setAttribute('d',d);$('Rwave').setAttribute('stroke',alarm?AMB:EM);
  setText($('RchipT'),alarm?'BEARING · ALARM':'BEARING · NORMAL');
  [$('Rchip'),$('RchipT')].forEach(e=>e.setAttribute(e.tagName==='rect'?'stroke':'fill',alarm?AMB:EM));
  $('RchipT').setAttribute('opacity',alarm&&!blink?.5:1);
  /* gas rings */
  const detect=t>LEAK+.4;
  RINGS.forEach(r=>{const u=((t*.6+r.ph)%1+1)%1;setA(r.el,{r:10+u*90,stroke:detect?AMB:EM,'stroke-opacity':(1-u)*.7*L3});});
  setText($('RgasSub'),detect?(t>CLOSE0?'GAS DETECTED · ROV TRIGGERED':'GAS DETECTED'):'MONITORING THE DIKE');
  $('RgasSub').setAttribute('fill',detect?AMB:MUTE);
  /* ROV closes */
  const cl=ease(clamp((t-CLOSE0)/(CLOSE1-CLOSE0)));
  setA($('Rgate'),{y:384+cl*27,height:20+cl*4});
  setText($('RrovSub'),t<CLOSE0?'ARMED · OPEN':t<CLOSE1?'CLOSING…':'CLOSED · FUEL ISOLATED');
  $('RrovSub').setAttribute('fill',t<CLOSE0?MUTE:EM);
  const ms=clamp((t-12.6)/.5);$('Rstatus').setAttribute('opacity',ms);$('RstatusT').setAttribute('opacity',ms);

  /* canvas: flow, leak, vapor (screen space) */
  ctx.setTransform(K,0,0,K,0,0);ctx.clearRect(0,0,1920,1080);
  SIDES.forEach(s=>{
    const modern=!s.legacy;
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<22;i++){
      const ph=i/22*390;let tt=t;let x=700-((tt*120+ph)%390);let a=.95;
      if(modern&&t>CLOSE0){const xu=700-((CLOSE0*120+ph)%390);
        if(xu>600){x=xu+ (t>CLOSE1?0:0);a=.95;} else {x=700-((t*120+ph)%390);a=x<600?clamp(1-(t-CLOSE0)/.9):0;}}
      const [sx,sy]=L2S(s,x,420);spr(SP.fuel,sx,sy,9,a*.45);spr(SP.fuel,sx,sy,3,a);}
    /* seal leak */
    if(t>LEAK){const stop=modern?clamp(1-(t-(CLOSE1+.3))/.8):1;const rate=.012,life=.9;
      for(let i=Math.max(0,Math.ceil((t-life-LEAK)/rate));i<=Math.floor((t-LEAK)/rate);i++){const sp=LEAK+i*rate,a=t-sp;if(a<0||a>life)continue;
        if(modern&&sp>CLOSE1+.3)continue;
        const ang=-Math.PI/2+(hash(i,8)-.5)*2.2,v=40+hash(i,9)*70;const x=224+Math.cos(ang)*v*a,y=400+Math.sin(ang)*v*a+90*a*a;if(y>470)continue;
        const [sx,sy]=L2S(s,x,y);spr(SP.fuel,sx,sy,3.5,(1-a/life)*stop);}
      ctx.globalCompositeOperation='source-over';
      const grow=clamp((t-LEAK)/6);const vfade=modern?clamp(1-(t-CLOSE1)/2.5):1;
      for(let j=0;j<26;j++){const sp=LEAK+.3+j*.22;if(t<sp)continue;if(modern&&sp>CLOSE1)continue;const a=t-sp;
        const x=224+(hash(j,3)*2-1)*(30+a*28),r=Math.min(70,10+a*16)*(.7+hash(j,5)*.5);const [sx,sy]=L2S(s,x,468-r*.4);
        spr(SP.vapor,sx,sy,r*(modern?1:1.25),(modern?.13:.2)*clamp(a/.6)*vfade*(modern?1:.6+.4*grow));}}
  });
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  setText($('sSub'),t<12.6?'SAME FAILURE · TWO DESIGNS':'SAME FAILURE · TWO OUTCOMES');
}

/* ================= shared ================= */
let scene=SCENE;
function render(t){
  const s15=scene===15;
  $('worldFg').style.display=s15?'':'none';SPL.style.display=s15?'none':'';
  $('gaps').style.display=s15?'':'none';$('callouts').style.display=s15?'':'none';$('hud15').style.display=s15?'':'none';
  $('groundBg').style.display=s15?'':'none';
  setText($('sTitle'),s15?'15 — THREE CRITICAL SAFETY GAPS':'17 — LEGACY VS. MODERN SAFETY');
  setText($('sheet'),`FB-DWG-0808 · SCENE ${scene} · NOT TO SCALE`);
  $('sLabel').setAttribute('opacity',clamp(t/.5));
  const mm=Math.floor(t/60),ss=(t%60).toFixed(1).padStart(4,'0');setText($('vClock'),`T+ ${String(mm).padStart(2,'0')}:${ss}`);
  if(s15)render15(t);else render17(t);
}


return render;
}
