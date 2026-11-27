// @ts-nocheck
// Generated from scene-10.html by extract_scene.mjs. Edit the HTML, then regenerate.
export function createEngine(){

const T=15;
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const hash=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
const win=(t,a,b,f)=>clamp((t-a)/f)*clamp((b-t)/f);
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
const setA=(el,o)=>{for(const k in o)el.setAttribute(k,o[k]);};

const stage=$('stage'), cv=$('fx'), ctx=cv.getContext('2d'), camG=$('cam'), camBg=$('camBg');
let K=1;
function resize(){const r=stage.getBoundingClientRect();const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));K=cv.width/1920;}
cv.width=1920;cv.height=1080;K=1;

function sprite(stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,128,128);return c;}
const SP={
  fuel:sprite([[0,'rgba(254,243,199,1)'],[.25,'rgba(245,158,11,.85)'],[1,'rgba(245,158,11,0)']]),
  smoke:sprite([[0,'rgba(74,80,92,.9)'],[.55,'rgba(52,58,70,.5)'],[1,'rgba(40,46,58,0)']]),
  core:sprite([[0,'rgba(255,251,235,1)'],[.3,'rgba(254,215,140,.9)'],[1,'rgba(251,146,60,0)']]),
  mid:sprite([[0,'rgba(253,186,116,1)'],[.4,'rgba(249,115,22,.75)'],[1,'rgba(239,68,68,0)']]),
  outer:sprite([[0,'rgba(239,68,68,.85)'],[.5,'rgba(185,28,28,.4)'],[1,'rgba(127,29,29,0)']]),
  glow:sprite([[0,'rgba(251,146,60,.9)'],[.4,'rgba(239,68,68,.35)'],[1,'rgba(239,68,68,0)']])
};
function spr(img,x,y,r,a){if(a<=.004||r<=0)return;ctx.globalAlpha=a>1?1:a;ctx.drawImage(img,x-r,y-r,r*2,r*2);}

/* camera: [time, centerX, centerY, scale]; segments 1 and 3 are the moves */
const KEYS=[[0,720,560,1.15],[4.6,740,560,1.2],[6.2,665,745,2.6],[9.6,670,745,2.7],[11.2,560,742,3.0],[15,555,742,3.1]];
function camera(t){let k=0;while(k<KEYS.length-2&&t>KEYS[k+1][0])k++;const a=KEYS[k],b=KEYS[k+1];let u=clamp((t-a[0])/(b[0]-a[0]));if(k===1||k===3)u=ease(u);
  return {cx:lerp(a[1],b[1],u),cy:lerp(a[2],b[2],u),s:Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),u))};}
const w2s=(c,x,y)=>[(x-c.cx)*c.s+960,(y-c.cy)*c.s+540];

/* gravity streams: tank body → outlet → suction line → pump */
const STREAMS=[760,830,900,970,1040].map(x=>{const P=[[x,370],[x,690],[730,758],[700,762],[512,762],[478,762]];const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return {P,L,len:L[L.length-1]};});
function along(s,d){let i=1;while(i<s.L.length-1&&s.L[i]<d)i++;const u=(d-s.L[i-1])/(s.L[i]-s.L[i-1]||1);return [lerp(s.P[i-1][0],s.P[i][0],u),lerp(s.P[i-1][1],s.P[i][1],u)];}

function drawFX(t,c){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,cv.width,cv.height);
  const S=c.s*K;ctx.setTransform(S,0,0,S,K*(960-c.cx*c.s),K*(540-c.cy*c.s));
  const px=1/c.s;

  /* smoke from the pump fire */
  {const rate=.03,life=7;const i0=Math.ceil((t-life)/rate),i1=Math.floor(t/rate);
    for(let i=i0;i<=i1;i++){const s=i*rate,a=t-s;if(a<0||a>life)continue;
      const x=350+hash(i,21)*280+(15+hash(i,22)*22)*a+Math.sin(a*.8+i)*16;const y=700-(60+hash(i,24)*55)*a;const r=40+a*(24+hash(i,25)*18);
      spr(SP.smoke,x,y,r,clamp(a/.9)*(1-a/life)*.55);}}

  /* fuel still arriving by gravity */
  ctx.globalCompositeOperation='lighter';
  const V=150,N=14;
  STREAMS.forEach((st,si)=>{for(let i=0;i<N;i++){const d=((t*V+i*st.len/N+si*37)%st.len+st.len)%st.len;const [x,y]=along(st,d);
    const inTank=x>702;const end=clamp((st.len-d)/30);const a=(inTank?.5:1)*end;
    spr(SP.fuel,x,y,10*px,a*.5);spr(SP.fuel,x,y,3*px,a);}});

  /* fire at the pump: ground pool, pump body, seal jet */
  /* close-ups shrink and dim the flames so the valves stay readable */
  const zf=Math.pow(1.15/c.s,.75),za=lerp(1,.6,clamp((c.s-1.2)/1.8));
  spr(SP.glow,480,760,620,.5*za);
  {const rate=.004;const i0=Math.ceil((t-1.7)/rate),i1=Math.floor(t/rate);
    for(let i=i0;i<=i1;i++){const s=i*rate,a=t-s;const life=.8+hash(i,30)*.8;if(a<0||a>life)continue;
      const z=hash(i,31);let x,y0,sz,vy,vx=10;
      if(z<.55){x=380+hash(i,33)*220;y0=740+hash(i,34)*60;sz=30+hash(i,35)*40;vy=120+hash(i,36)*140;}
      else if(z<.85){x=300+hash(i,33)*360;y0=798;sz=22+hash(i,35)*28;vy=90+hash(i,36)*90;}
      else{x=428;y0=748;sz=10+hash(i,35)*14;vy=60+hash(i,36)*90;vx=-(80+hash(i,37)*120);}
      const u=a/life;const r=sz*1.4*(1-.35*u)*zf;const al=(u<.12?u/.12:1-(u-.12)/.88)*.42*za;
      spr(u<.3?SP.core:u<.62?SP.mid:SP.outer,x+Math.sin(a*5+i)*12*u+vx*a,y0-vy*a*Math.sqrt(zf),r,al);}}
  /* embers */
  {const rate=.025,life=2.6;const i0=Math.ceil((t-life)/rate),i1=Math.floor(t/rate);
    for(let i=i0;i<=i1;i++){const s=i*rate,a=t-s;if(a<0||a>life)continue;
      const x=360+hash(i,50)*280+Math.sin(a*3+i)*20+20*a;const y=760-(90+hash(i,51)*120)*a;
      spr(SP.core,x,y,3.2*px,(1-a/life)*.9);}}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}

/* callouts: world anchor → screen label */
const CO=[
  {ax:650,ay:762,lx:900,ly:905,t0:.8,t1:4.8,c:'#F59E0B',a:'GRAVITY-FED FUEL FLOW (UNSTOPPABLE)',b:'TANK 80-8 → SUCTION LINE → BURNING PUMP'},
  {ax:667,ay:736,lx:820,ly:330,t0:5.6,t1:9.8,c:'#EF4444',a:'REMOTE EMERGENCY ISOLATION VALVE',b:'NOT INSTALLED'},
  {ax:610,ay:734,lx:1200,ly:880,t0:10.6,t1:14.85,c:'#EF4444',a:'MANUAL SHUTOFF VALVE',b:'TRAPPED IN FIRE ZONE (INACCESSIBLE)'}
];
const NS='http://www.w3.org/2000/svg';
const mk=(tag,at,parent)=>{const e=document.createElementNS(NS,tag);setA(e,at);parent.appendChild(e);return e;};
$('callouts').innerHTML='';CO.forEach(c=>{const g=mk('g',{display:'none'},$('callouts'));c.g=g;
  c.bg=mk('rect',{fill:'#07111E','fill-opacity':.84},g);
  c.ln=mk('path',{fill:'none',stroke:c.c,'stroke-width':1.8,pathLength:1,'stroke-dasharray':1},g);
  c.dot=mk('circle',{r:5,fill:'#07111E',stroke:c.c,'stroke-width':2.2},g);
  c.ta=mk('text',{class:'m','font-size':18,'font-weight':600,fill:c.c,'letter-spacing':2},g);c.ta.textContent=c.a;
  c.tb=mk('text',{class:'m','font-size':14,fill:'#CBD5E1','letter-spacing':1.5},g);c.tb.textContent=c.b;});
function renderCallouts(t,cam){
  for(const c of CO){const o=win(t,c.t0,c.t1,.45);if(o<=0){c.g.setAttribute('display','none');continue;}
    c.g.removeAttribute('display');c.g.setAttribute('opacity',o);
    const [x,y]=w2s(cam,c.ax,c.ay);const r=c.lx>x;const ex=c.lx+(r?26:-26);
    c.ln.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}L${c.lx} ${c.ly}L${ex} ${c.ly}`);
    c.ln.setAttribute('stroke-dashoffset',1-clamp((t-c.t0)/.6));
    setA(c.dot,{cx:x,cy:y});
    const tx=ex+(r?10:-10),anc=r?'start':'end';
    setA(c.ta,{x:tx,y:c.ly-3,'text-anchor':anc});setA(c.tb,{x:tx,y:c.ly+19,'text-anchor':anc});
    const b1=c.ta.getBBox(),b2=c.tb.getBBox();const x0=Math.min(b1.x,b2.x)-9,x1=Math.max(b1.x+b1.width,b2.x+b2.width)+9;
    setA(c.bg,{x:x0,y:b1.y-7,width:x1-x0,height:b2.y+b2.height+7-(b1.y-7)});}
}

const H={sLabel:$('sLabel'),sSub:$('sSub'),hudP:$('hudP'),dot:$('dot'),lv:$('vLevel'),rem:$('vRemote'),shut:$('vShut'),man:$('vMan'),hiShut:$('hiShut'),hiMan:$('hiMan'),clock:$('vClock'),zone:$('zone'),ghost:$('ghost'),gBox:$('gBox'),gValve:$('gValve'),ring:$('ring'),arrow:$('gArrow'),liq:$('liq8'),liqTop:$('liqTop')};
const SUBS=['GRAVITY FEED · TANK 80-8 → PUMP','NO REMOTE ISOLATION AT THE TANK','MANUAL VALVE INSIDE THE FIRE ZONE'];
function renderHUD(t,c){
  const beat=t<5?0:t<10?1:2;const blink=((t*2.5)%1)<.62;const pulse=.55+.45*Math.sin(t*6.5);
  setText(H.sSub,SUBS[beat]);
  H.sLabel.setAttribute('opacity',clamp(t/.5));
  H.sSub.setAttribute('opacity',Math.min(clamp(Math.abs(t-5)/.25),clamp(Math.abs(t-10)/.25)));
  H.hudP.setAttribute('opacity',clamp((t-.2)/.5));
  H.dot.setAttribute('opacity',blink?1:.3);
  const lvl=78-t*.06;setText(H.lv,`${lvl.toFixed(1)} %`);
  const ly=800-570*lvl/100;H.liq.setAttribute('y',ly);H.liq.setAttribute('height',800-ly);H.liqTop.setAttribute('y1',ly);H.liqTop.setAttribute('y2',ly);
  if(t>=5){setText(H.rem,'NOT INSTALLED');H.rem.setAttribute('fill','#EF4444');}else{setText(H.rem,'—');H.rem.setAttribute('fill','#64748B');}
  if(t>=5){setText(H.shut,'IMPOSSIBLE');H.shut.setAttribute('fill','#EF4444');H.shut.setAttribute('opacity',t<10&&!blink?.35:1);}else{setText(H.shut,'—');H.shut.setAttribute('fill','#64748B');}
  H.hiShut.setAttribute('opacity',t<5?0:t<10?(blink?1:.25):.35);
  if(t>=10){setText(H.man,'INACCESSIBLE');H.man.setAttribute('fill','#EF4444');H.man.setAttribute('opacity',!blink?.35:1);}else{setText(H.man,'—');H.man.setAttribute('fill','#64748B');}
  H.hiMan.setAttribute('opacity',t<10?0:(blink?1:.25));
  const mm=Math.floor(t/60),ss=(t%60).toFixed(1).padStart(4,'0');setText(H.clock,`T+ ${String(mm).padStart(2,'0')}:${ss}`);
  H.arrow.setAttribute('opacity',.55+.45*Math.sin(t*4));
  H.arrow.querySelector('path').setAttribute('stroke-dashoffset',-t*30);

  /* missing remote valve: where it should sit, next to the tank nozzle */
  const [bx0,by0]=w2s(c,643,738),[bx1,by1]=w2s(c,692,786);
  setA(H.gBox,{x:bx0,y:by0,width:bx1-bx0,height:by1-by0});
  const P=(x,y)=>w2s(c,x,y).map(v=>v.toFixed(1)).join(' ');
  H.gValve.setAttribute('d',`M${P(655,752)}L${P(667,762)}L${P(655,772)}ZM${P(679,752)}L${P(667,762)}L${P(679,772)}ZM${P(667,752)}L${P(667,724)}M${P(656,712)}L${P(678,712)}L${P(678,724)}L${P(656,724)}Z`);
  H.ghost.setAttribute('opacity',t<5.2?0:t<10?(blink?1:.35):.45);
  /* fire zone around pump + manual valve */
  const [zx,zy]=w2s(c,500,770);setA(H.zone,{cx:zx,cy:zy,rx:185*c.s,ry:85*c.s,'stroke-dashoffset':-t*40,opacity:clamp((t-9.8)/.6)*(.6+.4*pulse)});
  const [rx,ry]=w2s(c,610,752);setA(H.ring,{cx:rx,cy:ry,r:(24+4*pulse)*c.s,opacity:win(t,10.2,15.5,.4)*(.5+.5*pulse)});
}

function render(t){const c=camera(t);const tf=`translate(960 540) scale(${c.s}) translate(${-c.cx} ${-c.cy})`;camG.setAttribute('transform',tf);camBg.setAttribute('transform',tf);drawFX(t,c);renderHUD(t,c);renderCallouts(t,c);}


return render;
}
